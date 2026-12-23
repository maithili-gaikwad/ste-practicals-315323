const http = require('http');
const path = require('path');
const express = require('express');
const { WebSocketServer } = require('ws');
const { ChatStore } = require('./src/store');
const {
  validateUsername,
  validateDisplayName,
  validateEmail,
  validatePassword,
  validateRoomName,
  validateRoomType,
  validateMessageContent,
  validateStatus
} = require('./src/validation');

function createApp(options = {}) {
  const app = express();
  const store = new ChatStore(options.dataFilePath);
  const server = http.createServer(app);
  const wss = new WebSocketServer({ server, path: '/ws' });
  const clients = new Map();

  app.use(express.json({ limit: '100kb' }));
  app.use(express.static(path.join(__dirname, 'public')));

  function extractToken(req) {
    const header = req.headers.authorization || '';
    if (header.startsWith('Bearer ')) {
      return header.slice(7).trim();
    }
    return null;
  }

  function requireAuth(req, res, next) {
    const token = extractToken(req);
    const user = store.getUserByToken(token);
    if (!user) {
      return res.status(401).json({ error: 'Authentication required' });
    }
    req.user = user;
    req.token = token;
    return next();
  }

  function sendToUser(userId, payload) {
    const sockets = clients.get(userId);
    if (!sockets) {
      return;
    }
    const encoded = JSON.stringify(payload);
    for (const ws of sockets) {
      if (ws.readyState === 1) {
        ws.send(encoded);
      }
    }
  }

  function broadcastAll(payload) {
    const encoded = JSON.stringify(payload);
    for (const sockets of clients.values()) {
      for (const ws of sockets) {
        if (ws.readyState === 1) {
          ws.send(encoded);
        }
      }
    }
  }

  function broadcastRoom(roomId, payload) {
    const room = store.getRoomById(roomId);
    if (!room) {
      return;
    }
    for (const memberId of room.members) {
      sendToUser(memberId, payload);
    }
  }

  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', service: 'quickchat', timestamp: new Date().toISOString() });
  });

  app.post('/api/auth/register', (req, res) => {
    const uCheck = validateUsername(req.body.username);
    if (!uCheck.valid) return res.status(400).json({ error: uCheck.error });

    const dCheck = validateDisplayName(req.body.displayName || req.body.username);
    if (!dCheck.valid) return res.status(400).json({ error: dCheck.error });

    const eCheck = validateEmail(req.body.email);
    if (!eCheck.valid) return res.status(400).json({ error: eCheck.error });

    const pCheck = validatePassword(req.body.password);
    if (!pCheck.valid) return res.status(400).json({ error: pCheck.error });

    const result = store.registerUser({
      username: uCheck.value,
      displayName: dCheck.value,
      email: eCheck.value,
      password: pCheck.value
    });

    if (result.error) {
      return res.status(result.statusCode || 400).json({ error: result.error });
    }

    broadcastAll({ type: 'presence', user: result.user });
    return res.status(201).json(result);
  });

  app.post('/api/auth/login', (req, res) => {
    if (typeof req.body.username !== 'string' || typeof req.body.password !== 'string') {
      return res.status(400).json({ error: 'Username and password are required' });
    }
    const result = store.loginUser({
      username: req.body.username,
      password: req.body.password
    });
    if (result.error) {
      return res.status(result.statusCode || 401).json({ error: result.error });
    }
    broadcastAll({ type: 'presence', user: result.user });
    return res.json(result);
  });

  app.post('/api/auth/logout', requireAuth, (req, res) => {
    const userId = req.user.id;
    store.logout(req.token);
    const updated = store.getUserById(userId);
    if (updated) {
      broadcastAll({ type: 'presence', user: store.sanitizeUser(updated) });
    }
    return res.json({ success: true });
  });

  app.get('/api/auth/me', requireAuth, (req, res) => {
    res.json({ user: store.sanitizeUser(req.user) });
  });

  app.patch('/api/users/status', requireAuth, (req, res) => {
    const sCheck = validateStatus(req.body.status);
    if (!sCheck.valid) return res.status(400).json({ error: sCheck.error });
    const updated = store.updateUserStatus(req.user.id, sCheck.value);
    broadcastAll({ type: 'presence', user: updated });
    return res.json({ user: updated });
  });

  app.get('/api/users', requireAuth, (req, res) => {
    res.json({ users: store.getUsers() });
  });

  app.get('/api/rooms', requireAuth, (req, res) => {
    res.json({ rooms: store.getRoomsForUser(req.user.id) });
  });

  app.post('/api/rooms', requireAuth, (req, res) => {
    const nCheck = validateRoomName(req.body.name);
    if (!nCheck.valid) return res.status(400).json({ error: nCheck.error });

    const tCheck = validateRoomType(req.body.type);
    if (!tCheck.valid) return res.status(400).json({ error: tCheck.error });

    const result = store.createRoom({
      name: nCheck.value,
      description: req.body.description,
      type: tCheck.value,
      createdBy: req.user.id
    });

    if (result.error) {
      return res.status(result.statusCode || 400).json({ error: result.error });
    }

    if (result.room.type === 'public') {
      broadcastAll({ type: 'room_created', room: result.room });
    } else {
      sendToUser(req.user.id, { type: 'room_created', room: result.room });
    }

    return res.status(201).json({ room: result.room });
  });

  app.post('/api/rooms/:roomId/join', requireAuth, (req, res) => {
    const result = store.joinRoom(req.params.roomId, req.user.id);
    if (result.error) {
      return res.status(result.statusCode || 400).json({ error: result.error });
    }
    broadcastRoom(result.room.id, {
      type: 'room_updated',
      roomId: result.room.id,
      memberCount: result.room.members.length
    });
    return res.json({ room: result.room });
  });

  app.post('/api/rooms/:roomId/invite', requireAuth, (req, res) => {
    const result = store.addMemberToPrivateRoom(
      req.params.roomId,
      req.user.id,
      req.body.userId
    );
    if (result.error) {
      return res.status(result.statusCode || 400).json({ error: result.error });
    }
    sendToUser(req.body.userId, { type: 'room_created', room: result.room });
    return res.json({ room: result.room });
  });

  app.post('/api/rooms/:roomId/leave', requireAuth, (req, res) => {
    const result = store.leaveRoom(req.params.roomId, req.user.id);
    if (result.error) {
      return res.status(result.statusCode || 400).json({ error: result.error });
    }
    return res.json({ room: result.room });
  });

  app.get('/api/rooms/:roomId/messages', requireAuth, (req, res) => {
    const result = store.getRoomMessages(req.params.roomId, req.user.id, req.query.q);
    if (result.error) {
      return res.status(result.statusCode || 400).json({ error: result.error });
    }
    return res.json(result);
  });

  app.post('/api/rooms/:roomId/messages', requireAuth, (req, res) => {
    const mCheck = validateMessageContent(req.body.content);
    if (!mCheck.valid) return res.status(400).json({ error: mCheck.error });

    const result = store.createRoomMessage({
      roomId: req.params.roomId,
      senderId: req.user.id,
      content: mCheck.value
    });
    if (result.error) {
      return res.status(result.statusCode || 400).json({ error: result.error });
    }
    broadcastRoom(req.params.roomId, { type: 'message', message: result.message });
    return res.status(201).json(result);
  });

  app.get('/api/direct/:peerId/messages', requireAuth, (req, res) => {
    const result = store.getDirectMessages(req.user.id, req.params.peerId, req.query.q);
    if (result.error) {
      return res.status(result.statusCode || 400).json({ error: result.error });
    }
    return res.json(result);
  });

  app.post('/api/direct/:peerId/messages', requireAuth, (req, res) => {
    const mCheck = validateMessageContent(req.body.content);
    if (!mCheck.valid) return res.status(400).json({ error: mCheck.error });

    const result = store.createDirectMessage({
      senderId: req.user.id,
      recipientId: req.params.peerId,
      content: mCheck.value
    });
    if (result.error) {
      return res.status(result.statusCode || 400).json({ error: result.error });
    }
    sendToUser(req.user.id, { type: 'message', message: result.message });
    sendToUser(req.params.peerId, { type: 'message', message: result.message });
    return res.status(201).json(result);
  });

  app.delete('/api/messages/:messageId', requireAuth, (req, res) => {
    const result = store.deleteMessage(req.params.messageId, req.user.id);
    if (result.error) {
      return res.status(result.statusCode || 400).json({ error: result.error });
    }
    const deleted = result.deleted;
    if (deleted.kind === 'room') {
      broadcastRoom(deleted.roomId, { type: 'message_deleted', messageId: deleted.id });
    } else {
      sendToUser(deleted.senderId, { type: 'message_deleted', messageId: deleted.id });
      sendToUser(deleted.recipientId, { type: 'message_deleted', messageId: deleted.id });
    }
    return res.json({ success: true, messageId: deleted.id });
  });

  wss.on('connection', (ws, req) => {
    const url = new URL(req.url, 'http://localhost');
    const token = url.searchParams.get('token');
    const user = store.getUserByToken(token);
    if (!user) {
      ws.close(4001, 'Unauthorized');
      return;
    }

    if (!clients.has(user.id)) {
      clients.set(user.id, new Set());
    }
    clients.get(user.id).add(ws);

    ws.on('message', (raw) => {
      let data;
      try {
        data = JSON.parse(raw.toString());
      } catch (err) {
        return;
      }

      if (data.type === 'typing') {
        const payload = {
          type: 'typing',
          userId: user.id,
          username: user.username,
          displayName: user.displayName,
          roomId: data.roomId || null,
          recipientId: data.recipientId || null,
          isTyping: Boolean(data.isTyping)
        };
        if (data.roomId) {
          broadcastRoom(data.roomId, payload);
        } else if (data.recipientId) {
          sendToUser(data.recipientId, payload);
        }
      }
    });

    ws.on('close', () => {
      const set = clients.get(user.id);
      if (set) {
        set.delete(ws);
        if (set.size === 0) {
          clients.delete(user.id);
        }
      }
    });
  });

  return { app, server, wss, store };
}

if (require.main === module) {
  const port = Number(process.env.PORT) || 3000;
  const { server } = createApp();
  server.listen(port, () => {
    console.log(`QuickChat server running at http://localhost:${port}`);
  });
}

module.exports = { createApp };
