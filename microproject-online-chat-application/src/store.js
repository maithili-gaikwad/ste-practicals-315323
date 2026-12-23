const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const MAX_FAILED_ATTEMPTS = 5;
const LOCKOUT_DURATION_MS = 15 * 60 * 1000;

function hashPassword(password, salt) {
  const usedSalt = salt || crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, usedSalt, 64).toString('hex');
  return `${usedSalt}:${derived}`;
}

function verifyPassword(password, storedHash) {
  const parts = storedHash.split(':');
  if (parts.length !== 2) {
    return false;
  }
  const [salt, key] = parts;
  const derived = crypto.scryptSync(password, salt, 64);
  const keyBuf = Buffer.from(key, 'hex');
  if (derived.length !== keyBuf.length) {
    return false;
  }
  return crypto.timingSafeEqual(derived, keyBuf);
}

function createId(prefix) {
  return `${prefix}_${crypto.randomBytes(6).toString('hex')}`;
}

class ChatStore {
  constructor(dataFilePath) {
    this.dataFilePath = dataFilePath || path.join(__dirname, '..', 'data', 'store.json');
    this.data = this.load();
    this.sessions = new Map();
    this.rateLimits = new Map();
  }

  getDefaultData() {
    const now = new Date().toISOString();
    return {
      users: [],
      rooms: [
        {
          id: 'room_general',
          name: 'general',
          description: 'General discussion for all members',
          type: 'public',
          createdBy: 'system',
          members: [],
          createdAt: now
        },
        {
          id: 'room_projects',
          name: 'projects',
          description: 'Project updates, collaboration, and discussions',
          type: 'public',
          createdBy: 'system',
          members: [],
          createdAt: now
        }
      ],
      messages: []
    };
  }

  load() {
    try {
      if (fs.existsSync(this.dataFilePath)) {
        const raw = fs.readFileSync(this.dataFilePath, 'utf8');
        const parsed = JSON.parse(raw);
        if (parsed && Array.isArray(parsed.users) && Array.isArray(parsed.rooms) && Array.isArray(parsed.messages)) {
          return parsed;
        }
      }
    } catch (err) {
      return this.getDefaultData();
    }
    return this.getDefaultData();
  }

  save() {
    const dir = path.dirname(this.dataFilePath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    fs.writeFileSync(this.dataFilePath, JSON.stringify(this.data, null, 2), 'utf8');
  }

  sanitizeUser(user) {
    return {
      id: user.id,
      username: user.username,
      displayName: user.displayName,
      email: user.email,
      status: user.status,
      createdAt: user.createdAt
    };
  }

  registerUser({ username, displayName, email, password }) {
    const existingUsername = this.data.users.find(
      (u) => u.username.toLowerCase() === username.toLowerCase()
    );
    if (existingUsername) {
      return { error: 'Username already exists', statusCode: 409 };
    }
    const existingEmail = this.data.users.find(
      (u) => u.email.toLowerCase() === email.toLowerCase()
    );
    if (existingEmail) {
      return { error: 'Email already registered', statusCode: 409 };
    }

    const user = {
      id: createId('usr'),
      username,
      displayName,
      email,
      passwordHash: hashPassword(password),
      status: 'online',
      failedAttempts: 0,
      lockedUntil: null,
      createdAt: new Date().toISOString()
    };

    this.data.users.push(user);

    for (const room of this.data.rooms) {
      if (room.type === 'public' && !room.members.includes(user.id)) {
        room.members.push(user.id);
      }
    }

    this.save();
    const token = this.createSession(user.id);
    return { user: this.sanitizeUser(user), token };
  }

  loginUser({ username, password }) {
    const identifier = username.trim().toLowerCase();
    const user = this.data.users.find(
      (u) => u.username.toLowerCase() === identifier || u.email.toLowerCase() === identifier
    );
    if (!user) {
      return { error: 'Invalid credentials', statusCode: 401 };
    }

    if (user.lockedUntil && Date.now() < new Date(user.lockedUntil).getTime()) {
      return { error: 'Account temporarily locked due to failed login attempts', statusCode: 423 };
    }

    if (!verifyPassword(password, user.passwordHash)) {
      user.failedAttempts = (user.failedAttempts || 0) + 1;
      if (user.failedAttempts >= MAX_FAILED_ATTEMPTS) {
        user.lockedUntil = new Date(Date.now() + LOCKOUT_DURATION_MS).toISOString();
      }
      this.save();
      return { error: 'Invalid credentials', statusCode: 401 };
    }

    user.failedAttempts = 0;
    user.lockedUntil = null;
    user.status = 'online';
    this.save();

    const token = this.createSession(user.id);
    return { user: this.sanitizeUser(user), token };
  }

  createSession(userId) {
    const token = crypto.randomBytes(24).toString('hex');
    this.sessions.set(token, { userId, createdAt: Date.now() });
    return token;
  }

  getUserByToken(token) {
    if (!token) {
      return null;
    }
    const session = this.sessions.get(token);
    if (!session) {
      return null;
    }
    return this.data.users.find((u) => u.id === session.userId) || null;
  }

  logout(token) {
    const session = this.sessions.get(token);
    if (!session) {
      return false;
    }
    this.sessions.delete(token);
    const hasOtherSession = Array.from(this.sessions.values()).some(
      (s) => s.userId === session.userId
    );
    if (!hasOtherSession) {
      const user = this.data.users.find((u) => u.id === session.userId);
      if (user) {
        user.status = 'offline';
        this.save();
      }
    }
    return true;
  }

  updateUserStatus(userId, status) {
    const user = this.data.users.find((u) => u.id === userId);
    if (!user) {
      return null;
    }
    user.status = status;
    this.save();
    return this.sanitizeUser(user);
  }

  getUsers() {
    return this.data.users.map((u) => this.sanitizeUser(u));
  }

  getUserById(userId) {
    return this.data.users.find((u) => u.id === userId) || null;
  }

  getRoomsForUser(userId) {
    return this.data.rooms
      .filter((r) => r.type === 'public' || r.members.includes(userId))
      .map((r) => ({
        id: r.id,
        name: r.name,
        description: r.description,
        type: r.type,
        createdBy: r.createdBy,
        memberCount: r.members.length,
        isMember: r.members.includes(userId),
        createdAt: r.createdAt
      }));
  }

  createRoom({ name, description, type, createdBy }) {
    const duplicate = this.data.rooms.find(
      (r) => r.name.toLowerCase() === name.toLowerCase()
    );
    if (duplicate) {
      return { error: 'A room with this name already exists', statusCode: 409 };
    }

    const room = {
      id: createId('room'),
      name,
      description: typeof description === 'string' ? description.trim().slice(0, 200) : '',
      type,
      createdBy,
      members: [createdBy],
      createdAt: new Date().toISOString()
    };

    this.data.rooms.push(room);
    this.save();
    return { room };
  }

  joinRoom(roomId, userId) {
    const room = this.data.rooms.find((r) => r.id === roomId);
    if (!room) {
      return { error: 'Room not found', statusCode: 404 };
    }
    if (room.type === 'private' && !room.members.includes(userId) && room.createdBy !== userId) {
      return { error: 'Cannot join a private room without invitation', statusCode: 403 };
    }
    if (!room.members.includes(userId)) {
      room.members.push(userId);
      this.save();
    }
    return { room };
  }

  addMemberToPrivateRoom(roomId, requesterId, targetUserId) {
    const room = this.data.rooms.find((r) => r.id === roomId);
    if (!room) {
      return { error: 'Room not found', statusCode: 404 };
    }
    if (room.createdBy !== requesterId) {
      return { error: 'Only room creator can invite members', statusCode: 403 };
    }
    const target = this.getUserById(targetUserId);
    if (!target) {
      return { error: 'Target user not found', statusCode: 404 };
    }
    if (!room.members.includes(targetUserId)) {
      room.members.push(targetUserId);
      this.save();
    }
    return { room };
  }

  leaveRoom(roomId, userId) {
    const room = this.data.rooms.find((r) => r.id === roomId);
    if (!room) {
      return { error: 'Room not found', statusCode: 404 };
    }
    room.members = room.members.filter((id) => id !== userId);
    this.save();
    return { room };
  }

  getRoomById(roomId) {
    return this.data.rooms.find((r) => r.id === roomId) || null;
  }

  checkRateLimit(userId) {
    const now = Date.now();
    const windowMs = 10000;
    const maxMessages = 15;
    const timestamps = (this.rateLimits.get(userId) || []).filter((ts) => now - ts < windowMs);
    if (timestamps.length >= maxMessages) {
      return false;
    }
    timestamps.push(now);
    this.rateLimits.set(userId, timestamps);
    return true;
  }

  createRoomMessage({ roomId, senderId, content }) {
    const room = this.getRoomById(roomId);
    if (!room) {
      return { error: 'Room not found', statusCode: 404 };
    }
    if (!room.members.includes(senderId)) {
      return { error: 'You must join the room before sending messages', statusCode: 403 };
    }
    if (!this.checkRateLimit(senderId)) {
      return { error: 'Rate limit exceeded. Please wait a few seconds', statusCode: 429 };
    }
    const sender = this.getUserById(senderId);
    const message = {
      id: createId('msg'),
      kind: 'room',
      roomId,
      recipientId: null,
      senderId,
      senderUsername: sender ? sender.username : 'unknown',
      senderDisplayName: sender ? sender.displayName : 'Unknown',
      content,
      createdAt: new Date().toISOString()
    };
    this.data.messages.push(message);
    this.save();
    return { message };
  }

  createDirectMessage({ senderId, recipientId, content }) {
    if (senderId === recipientId) {
      return { error: 'Cannot send direct message to yourself', statusCode: 400 };
    }
    const recipient = this.getUserById(recipientId);
    if (!recipient) {
      return { error: 'Recipient not found', statusCode: 404 };
    }
    if (!this.checkRateLimit(senderId)) {
      return { error: 'Rate limit exceeded. Please wait a few seconds', statusCode: 429 };
    }
    const sender = this.getUserById(senderId);
    const message = {
      id: createId('msg'),
      kind: 'direct',
      roomId: null,
      recipientId,
      senderId,
      senderUsername: sender ? sender.username : 'unknown',
      senderDisplayName: sender ? sender.displayName : 'Unknown',
      content,
      createdAt: new Date().toISOString()
    };
    this.data.messages.push(message);
    this.save();
    return { message };
  }

  getRoomMessages(roomId, userId, query) {
    const room = this.getRoomById(roomId);
    if (!room) {
      return { error: 'Room not found', statusCode: 404 };
    }
    if (room.type === 'private' && !room.members.includes(userId)) {
      return { error: 'Access denied to private room', statusCode: 403 };
    }
    let list = this.data.messages.filter((m) => m.kind === 'room' && m.roomId === roomId);
    if (query && query.trim().length > 0) {
      const q = query.trim().toLowerCase();
      list = list.filter(
        (m) =>
          m.content.toLowerCase().includes(q) ||
          m.senderUsername.toLowerCase().includes(q)
      );
    }
    return { messages: list };
  }

  getDirectMessages(userId, peerId, query) {
    const peer = this.getUserById(peerId);
    if (!peer) {
      return { error: 'User not found', statusCode: 404 };
    }
    let list = this.data.messages.filter(
      (m) =>
        m.kind === 'direct' &&
        ((m.senderId === userId && m.recipientId === peerId) ||
          (m.senderId === peerId && m.recipientId === userId))
    );
    if (query && query.trim().length > 0) {
      const q = query.trim().toLowerCase();
      list = list.filter((m) => m.content.toLowerCase().includes(q));
    }
    return { messages: list };
  }

  deleteMessage(messageId, requesterId) {
    const index = this.data.messages.findIndex((m) => m.id === messageId);
    if (index === -1) {
      return { error: 'Message not found', statusCode: 404 };
    }
    const msg = this.data.messages[index];
    const room = msg.roomId ? this.getRoomById(msg.roomId) : null;
    const isSender = msg.senderId === requesterId;
    const isRoomAdmin = room && room.createdBy === requesterId;
    if (!isSender && !isRoomAdmin) {
      return { error: 'Not authorized to delete this message', statusCode: 403 };
    }
    this.data.messages.splice(index, 1);
    this.save();
    return { deleted: msg };
  }
}

module.exports = { ChatStore, hashPassword, verifyPassword };
