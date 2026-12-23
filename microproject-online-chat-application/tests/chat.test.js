const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { WebSocket } = require('ws');
const { createApp } = require('../server');
const {
  validateUsername,
  validatePassword,
  validateMessageContent,
  validateRoomName
} = require('../src/validation');

function createTempStorePath() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'quickchat-test-'));
  return path.join(dir, 'store.json');
}

async function startTestServer() {
  const dataFilePath = createTempStorePath();
  const instance = createApp({ dataFilePath });
  await new Promise((resolve) => instance.server.listen(0, '127.0.0.1', resolve));
  const { port } = instance.server.address();
  const baseUrl = `http://127.0.0.1:${port}`;
  return { ...instance, baseUrl, port, dataFilePath };
}

async function stopTestServer(ctx) {
  ctx.wss.close();
  await new Promise((resolve) => ctx.server.close(resolve));
  fs.rmSync(path.dirname(ctx.dataFilePath), { recursive: true, force: true });
}

async function req(baseUrl, endpoint, method = 'GET', body = null, token = null) {
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;
  const res = await fetch(`${baseUrl}${endpoint}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined
  });
  const data = await res.json().catch(() => ({}));
  return { status: res.status, data };
}

test('Black-Box BVA & ECP: Username validation boundaries', () => {
  assert.equal(validateUsername('ab').valid, false);
  assert.equal(validateUsername('abc').valid, true);
  assert.equal(validateUsername('user_name_1234567890').valid, true);
  assert.equal(validateUsername('user_name_12345678901').valid, false);
  assert.equal(validateUsername('bad user!').valid, false);
});

test('Black-Box BVA & ECP: Password validation boundaries', () => {
  assert.equal(validatePassword('Pass123').valid, false);
  assert.equal(validatePassword('Pass1234').valid, true);
  assert.equal(validatePassword('abcdefgh').valid, false);
  assert.equal(validatePassword('12345678').valid, false);
  assert.equal(validatePassword(`${'a'.repeat(63)}1`).valid, true);
  assert.equal(validatePassword(`${'a'.repeat(64)}1`).valid, false);
});

test('Black-Box BVA & ECP: Message content boundaries', () => {
  assert.equal(validateMessageContent('').valid, false);
  assert.equal(validateMessageContent('   ').valid, false);
  assert.equal(validateMessageContent('A').valid, true);
  assert.equal(validateMessageContent('x'.repeat(1000)).valid, true);
  assert.equal(validateMessageContent('x'.repeat(1001)).valid, false);
});

test('Black-Box BVA & ECP: Room name boundaries', () => {
  assert.equal(validateRoomName('a').valid, false);
  assert.equal(validateRoomName('qa').valid, true);
  assert.equal(validateRoomName('r'.repeat(40)).valid, true);
  assert.equal(validateRoomName('r'.repeat(41)).valid, false);
  assert.equal(validateRoomName('room@invalid!').valid, false);
});

test('SRS Functional Validation: Registration, Login, Lockout, Rooms, Messaging, Search, Delete, WebSocket', async () => {
  const ctx = await startTestServer();
  try {
    const health = await req(ctx.baseUrl, '/api/health');
    assert.equal(health.status, 200);
    assert.equal(health.data.status, 'ok');

    const regAlice = await req(ctx.baseUrl, '/api/auth/register', 'POST', {
      username: 'alice_01',
      displayName: 'Alice Sharma',
      email: 'alice@example.com',
      password: 'Password1'
    });
    assert.equal(regAlice.status, 201);
    assert.ok(regAlice.data.token);

    const dupAlice = await req(ctx.baseUrl, '/api/auth/register', 'POST', {
      username: 'alice_01',
      displayName: 'Alice Duplicate',
      email: 'alice2@example.com',
      password: 'Password1'
    });
    assert.equal(dupAlice.status, 409);

    const regBob = await req(ctx.baseUrl, '/api/auth/register', 'POST', {
      username: 'bob_02',
      displayName: 'Bob Deshmukh',
      email: 'bob@example.com',
      password: 'Password2'
    });
    assert.equal(regBob.status, 201);

    const ws = new WebSocket(`ws://127.0.0.1:${ctx.port}/ws?token=${regBob.data.token}`);
    await new Promise((resolve, reject) => {
      ws.once('open', resolve);
      ws.once('error', reject);
    });

    const receivedPromise = new Promise((resolve) => {
      ws.on('message', (raw) => {
        const parsed = JSON.parse(raw.toString());
        if (parsed.type === 'message' && parsed.message.content === 'Hello team from Alice') {
          resolve(parsed.message);
        }
      });
    });

    const sendRoomMsg = await req(
      ctx.baseUrl,
      '/api/rooms/room_general/messages',
      'POST',
      { content: 'Hello team from Alice' },
      regAlice.data.token
    );
    assert.equal(sendRoomMsg.status, 201);

    const wsMsg = await receivedPromise;
    assert.equal(wsMsg.senderUsername, 'alice_01');
    ws.close();

    const searchRes = await req(
      ctx.baseUrl,
      '/api/rooms/room_general/messages?q=Alice',
      'GET',
      null,
      regBob.data.token
    );
    assert.equal(searchRes.status, 200);
    assert.equal(searchRes.data.messages.length, 1);

    const privRoom = await req(
      ctx.baseUrl,
      '/api/rooms',
      'POST',
      { name: 'core-team', description: 'Private group', type: 'private' },
      regAlice.data.token
    );
    assert.equal(privRoom.status, 201);

    const uninvitedJoin = await req(
      ctx.baseUrl,
      `/api/rooms/${privRoom.data.room.id}/join`,
      'POST',
      null,
      regBob.data.token
    );
    assert.equal(uninvitedJoin.status, 403);

    const inviteRes = await req(
      ctx.baseUrl,
      `/api/rooms/${privRoom.data.room.id}/invite`,
      'POST',
      { userId: regBob.data.user.id },
      regAlice.data.token
    );
    assert.equal(inviteRes.status, 200);

    const dmRes = await req(
      ctx.baseUrl,
      `/api/direct/${regBob.data.user.id}/messages`,
      'POST',
      { content: 'Private ping for Bob' },
      regAlice.data.token
    );
    assert.equal(dmRes.status, 201);

    const dmFetch = await req(
      ctx.baseUrl,
      `/api/direct/${regAlice.data.user.id}/messages`,
      'GET',
      null,
      regBob.data.token
    );
    assert.equal(dmFetch.status, 200);
    assert.equal(dmFetch.data.messages.length, 1);

    const unauthorizedDelete = await req(
      ctx.baseUrl,
      `/api/messages/${sendRoomMsg.data.message.id}`,
      'DELETE',
      null,
      regBob.data.token
    );
    assert.equal(unauthorizedDelete.status, 403);

    const ownerDelete = await req(
      ctx.baseUrl,
      `/api/messages/${sendRoomMsg.data.message.id}`,
      'DELETE',
      null,
      regAlice.data.token
    );
    assert.equal(ownerDelete.status, 200);

    for (let i = 0; i < 5; i += 1) {
      const badLogin = await req(ctx.baseUrl, '/api/auth/login', 'POST', {
        username: 'bob_02',
        password: 'WrongPassword9'
      });
      assert.equal(badLogin.status, 401);
    }
    const lockedLogin = await req(ctx.baseUrl, '/api/auth/login', 'POST', {
      username: 'bob_02',
      password: 'Password2'
    });
    assert.equal(lockedLogin.status, 423);
  } finally {
    await stopTestServer(ctx);
  }
});
