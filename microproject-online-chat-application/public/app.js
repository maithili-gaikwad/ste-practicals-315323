const state = {
  token: localStorage.getItem('quickchat_token') || null,
  user: null,
  rooms: [],
  users: [],
  activeTarget: null,
  messages: [],
  ws: null,
  typingUsers: new Map(),
  typingTimer: null
};

const el = {
  authScreen: document.getElementById('auth-screen'),
  chatScreen: document.getElementById('chat-screen'),
  tabLogin: document.getElementById('tab-login'),
  tabRegister: document.getElementById('tab-register'),
  loginForm: document.getElementById('login-form'),
  registerForm: document.getElementById('register-form'),
  loginError: document.getElementById('login-error'),
  registerError: document.getElementById('register-error'),
  currentDisplayName: document.getElementById('current-display-name'),
  currentUsername: document.getElementById('current-username'),
  currentUserDot: document.getElementById('current-user-dot'),
  statusSelect: document.getElementById('status-select'),
  btnLogout: document.getElementById('btn-logout'),
  roomList: document.getElementById('room-list'),
  userList: document.getElementById('user-list'),
  activeTitle: document.getElementById('active-title'),
  activeSubtitle: document.getElementById('active-subtitle'),
  btnJoinRoom: document.getElementById('btn-join-room'),
  searchInput: document.getElementById('search-input'),
  messageList: document.getElementById('message-list'),
  typingIndicator: document.getElementById('typing-indicator'),
  messageForm: document.getElementById('message-form'),
  messageInput: document.getElementById('message-input'),
  btnNewRoom: document.getElementById('btn-new-room'),
  roomModal: document.getElementById('room-modal'),
  createRoomForm: document.getElementById('create-room-form'),
  btnCancelRoom: document.getElementById('btn-cancel-room'),
  roomError: document.getElementById('room-error')
};

async function apiRequest(path, options = {}) {
  const headers = { 'Content-Type': 'application/json', ...(options.headers || {}) };
  if (state.token) {
    headers.Authorization = `Bearer ${state.token}`;
  }
  const response = await fetch(path, { ...options, headers });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.error || 'Request failed');
  }
  return data;
}

function showError(node, message) {
  node.textContent = message;
  node.hidden = false;
}

function clearError(node) {
  node.textContent = '';
  node.hidden = true;
}

function formatTime(isoString) {
  const d = new Date(isoString);
  return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

function renderProfile() {
  if (!state.user) return;
  el.currentDisplayName.textContent = state.user.displayName;
  el.currentUsername.textContent = `@${state.user.username}`;
  el.currentUserDot.className = `status-dot ${state.user.status}`;
  el.statusSelect.value = state.user.status === 'offline' ? 'online' : state.user.status;
}

function renderRooms() {
  el.roomList.innerHTML = '';
  for (const room of state.rooms) {
    const li = document.createElement('li');
    const isActive = state.activeTarget && state.activeTarget.kind === 'room' && state.activeTarget.id === room.id;
    li.className = `nav-item${isActive ? ' active' : ''}`;
    const prefix = room.type === 'private' ? '🔒' : '#';
    li.innerHTML = `
      <span class="nav-item-left">
        <span>${prefix}</span>
        <span>${escapeHtml(room.name)}</span>
      </span>
      <span class="nav-badge">${room.memberCount}</span>
    `;
    li.addEventListener('click', () => selectRoom(room.id));
    el.roomList.appendChild(li);
  }
}

function renderUsers() {
  el.userList.innerHTML = '';
  const peers = state.users.filter((u) => !state.user || u.id !== state.user.id);
  for (const peer of peers) {
    const li = document.createElement('li');
    const isActive = state.activeTarget && state.activeTarget.kind === 'direct' && state.activeTarget.id === peer.id;
    li.className = `nav-item${isActive ? ' active' : ''}`;
    li.innerHTML = `
      <span class="nav-item-left">
        <span class="status-dot ${peer.status}"></span>
        <span>${escapeHtml(peer.displayName)}</span>
      </span>
    `;
    li.addEventListener('click', () => selectDirectUser(peer.id));
    el.userList.appendChild(li);
  }
}

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function renderMessages() {
  el.messageList.innerHTML = '';
  if (!state.activeTarget) {
    el.messageList.innerHTML = '<div class="empty-state">Select a channel or colleague to start chatting.</div>';
    return;
  }
  if (state.messages.length === 0) {
    el.messageList.innerHTML = '<div class="empty-state">No messages yet. Say hello!</div>';
    return;
  }

  for (const msg of state.messages) {
    const isOwn = state.user && msg.senderId === state.user.id;
    const item = document.createElement('div');
    item.className = `message-item${isOwn ? ' own' : ''}`;

    const meta = document.createElement('div');
    meta.className = 'message-meta';

    const left = document.createElement('span');
    left.innerHTML = `<span class="message-sender">${escapeHtml(msg.senderDisplayName)}</span> · ${formatTime(msg.createdAt)}`;
    meta.appendChild(left);

    if (isOwn) {
      const delBtn = document.createElement('button');
      delBtn.className = 'btn-delete-msg';
      delBtn.type = 'button';
      delBtn.textContent = 'Delete';
      delBtn.addEventListener('click', () => deleteMessage(msg.id));
      meta.appendChild(delBtn);
    }

    const body = document.createElement('div');
    body.className = 'message-body';
    body.textContent = msg.content;

    item.appendChild(meta);
    item.appendChild(body);
    el.messageList.appendChild(item);
  }

  el.messageList.scrollTop = el.messageList.scrollHeight;
}

function renderTyping() {
  const names = Array.from(state.typingUsers.values());
  if (names.length === 0) {
    el.typingIndicator.textContent = '';
  } else if (names.length === 1) {
    el.typingIndicator.textContent = `${names[0]} is typing...`;
  } else {
    el.typingIndicator.textContent = `${names.join(', ')} are typing...`;
  }
}

async function loadWorkspace() {
  const [roomsRes, usersRes] = await Promise.all([
    apiRequest('/api/rooms'),
    apiRequest('/api/users')
  ]);
  state.rooms = roomsRes.rooms;
  state.users = usersRes.users;
  renderProfile();
  renderRooms();
  renderUsers();

  if (!state.activeTarget && state.rooms.length > 0) {
    await selectRoom(state.rooms[0].id);
  }
}

async function selectRoom(roomId) {
  const room = state.rooms.find((r) => r.id === roomId);
  if (!room) return;
  state.activeTarget = { kind: 'room', id: room.id };
  state.typingUsers.clear();
  renderTyping();
  renderRooms();
  renderUsers();

  el.activeTitle.textContent = `${room.type === 'private' ? '🔒' : '#'} ${room.name}`;
  el.activeSubtitle.textContent = room.description || `${room.memberCount} member(s)`;
  el.btnJoinRoom.hidden = room.isMember;
  el.messageInput.disabled = !room.isMember;
  el.messageInput.placeholder = room.isMember ? `Message #${room.name}` : 'Join this channel to send messages';

  await fetchMessages();
}

async function selectDirectUser(peerId) {
  const peer = state.users.find((u) => u.id === peerId);
  if (!peer) return;
  state.activeTarget = { kind: 'direct', id: peer.id };
  state.typingUsers.clear();
  renderTyping();
  renderRooms();
  renderUsers();

  el.activeTitle.textContent = peer.displayName;
  el.activeSubtitle.textContent = `@${peer.username} · ${peer.status}`;
  el.btnJoinRoom.hidden = true;
  el.messageInput.disabled = false;
  el.messageInput.placeholder = `Message ${peer.displayName}`;

  await fetchMessages();
}

async function fetchMessages() {
  if (!state.activeTarget) return;
  const query = el.searchInput.value.trim();
  const suffix = query ? `?q=${encodeURIComponent(query)}` : '';
  const endpoint =
    state.activeTarget.kind === 'room'
      ? `/api/rooms/${state.activeTarget.id}/messages${suffix}`
      : `/api/direct/${state.activeTarget.id}/messages${suffix}`;

  try {
    const res = await apiRequest(endpoint);
    state.messages = res.messages;
    renderMessages();
  } catch (err) {
    state.messages = [];
    renderMessages();
  }
}

async function deleteMessage(messageId) {
  try {
    await apiRequest(`/api/messages/${messageId}`, { method: 'DELETE' });
    state.messages = state.messages.filter((m) => m.id !== messageId);
    renderMessages();
  } catch (err) {
    alert(err.message);
  }
}

function connectSocket() {
  if (state.ws) {
    state.ws.close();
  }
  const protocol = location.protocol === 'https:' ? 'wss:' : 'ws:';
  const ws = new WebSocket(`${protocol}//${location.host}/ws?token=${encodeURIComponent(state.token)}`);
  state.ws = ws;

  ws.addEventListener('message', (event) => {
    let data;
    try {
      data = JSON.parse(event.data);
    } catch (err) {
      return;
    }

    if (data.type === 'message') {
      const msg = data.message;
      const matchesRoom =
        state.activeTarget &&
        state.activeTarget.kind === 'room' &&
        msg.kind === 'room' &&
        msg.roomId === state.activeTarget.id;
      const matchesDirect =
        state.activeTarget &&
        state.activeTarget.kind === 'direct' &&
        msg.kind === 'direct' &&
        ((msg.senderId === state.activeTarget.id && msg.recipientId === state.user.id) ||
          (msg.senderId === state.user.id && msg.recipientId === state.activeTarget.id));

      if ((matchesRoom || matchesDirect) && !state.messages.some((m) => m.id === msg.id)) {
        state.messages.push(msg);
        renderMessages();
      }
    } else if (data.type === 'message_deleted') {
      state.messages = state.messages.filter((m) => m.id !== data.messageId);
      renderMessages();
    } else if (data.type === 'presence') {
      const idx = state.users.findIndex((u) => u.id === data.user.id);
      if (idx >= 0) {
        state.users[idx] = data.user;
      } else {
        state.users.push(data.user);
      }
      if (state.user && data.user.id === state.user.id) {
        state.user = data.user;
        renderProfile();
      }
      renderUsers();
    } else if (data.type === 'room_created' || data.type === 'room_updated') {
      apiRequest('/api/rooms').then((res) => {
        state.rooms = res.rooms;
        renderRooms();
      }).catch(() => {});
    } else if (data.type === 'typing') {
      if (state.user && data.userId === state.user.id) return;
      const isRelevant =
        state.activeTarget &&
        ((state.activeTarget.kind === 'room' && data.roomId === state.activeTarget.id) ||
          (state.activeTarget.kind === 'direct' && data.userId === state.activeTarget.id));
      if (!isRelevant) return;
      if (data.isTyping) {
        state.typingUsers.set(data.userId, data.displayName);
      } else {
        state.typingUsers.delete(data.userId);
      }
      renderTyping();
    }
  });
}

function enterApp(user, token) {
  state.user = user;
  state.token = token;
  localStorage.setItem('quickchat_token', token);
  el.authScreen.hidden = true;
  el.chatScreen.hidden = false;
  connectSocket();
  loadWorkspace();
}

function exitApp() {
  if (state.ws) {
    state.ws.close();
    state.ws = null;
  }
  state.token = null;
  state.user = null;
  state.activeTarget = null;
  state.messages = [];
  localStorage.removeItem('quickchat_token');
  el.chatScreen.hidden = true;
  el.authScreen.hidden = false;
}

el.tabLogin.addEventListener('click', () => {
  el.tabLogin.classList.add('active');
  el.tabRegister.classList.remove('active');
  el.loginForm.hidden = false;
  el.registerForm.hidden = true;
  clearError(el.loginError);
});

el.tabRegister.addEventListener('click', () => {
  el.tabRegister.classList.add('active');
  el.tabLogin.classList.remove('active');
  el.registerForm.hidden = false;
  el.loginForm.hidden = true;
  clearError(el.registerError);
});

el.loginForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  clearError(el.loginError);
  try {
    const res = await apiRequest('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({
        username: document.getElementById('login-username').value,
        password: document.getElementById('login-password').value
      })
    });
    enterApp(res.user, res.token);
  } catch (err) {
    showError(el.loginError, err.message);
  }
});

el.registerForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  clearError(el.registerError);
  try {
    const res = await apiRequest('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify({
        username: document.getElementById('reg-username').value,
        displayName: document.getElementById('reg-display-name').value,
        email: document.getElementById('reg-email').value,
        password: document.getElementById('reg-password').value
      })
    });
    enterApp(res.user, res.token);
  } catch (err) {
    showError(el.registerError, err.message);
  }
});

el.btnLogout.addEventListener('click', async () => {
  try {
    await apiRequest('/api/auth/logout', { method: 'POST' });
  } catch (err) {
    exitApp();
    return;
  }
  exitApp();
});

el.statusSelect.addEventListener('change', async () => {
  try {
    const res = await apiRequest('/api/users/status', {
      method: 'PATCH',
      body: JSON.stringify({ status: el.statusSelect.value })
    });
    state.user = res.user;
    renderProfile();
  } catch (err) {
    alert(err.message);
  }
});

el.btnJoinRoom.addEventListener('click', async () => {
  if (!state.activeTarget || state.activeTarget.kind !== 'room') return;
  try {
    await apiRequest(`/api/rooms/${state.activeTarget.id}/join`, { method: 'POST' });
    const res = await apiRequest('/api/rooms');
    state.rooms = res.rooms;
    await selectRoom(state.activeTarget.id);
  } catch (err) {
    alert(err.message);
  }
});

el.searchInput.addEventListener('input', () => {
  fetchMessages();
});

el.messageInput.addEventListener('input', () => {
  if (!state.ws || state.ws.readyState !== 1 || !state.activeTarget) return;
  const targetPayload =
    state.activeTarget.kind === 'room'
      ? { roomId: state.activeTarget.id }
      : { recipientId: state.activeTarget.id };

  state.ws.send(JSON.stringify({ type: 'typing', ...targetPayload, isTyping: true }));
  clearTimeout(state.typingTimer);
  state.typingTimer = setTimeout(() => {
    if (state.ws && state.ws.readyState === 1) {
      state.ws.send(JSON.stringify({ type: 'typing', ...targetPayload, isTyping: false }));
    }
  }, 1500);
});

el.messageForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  if (!state.activeTarget) return;
  const content = el.messageInput.value.trim();
  if (!content) return;

  const endpoint =
    state.activeTarget.kind === 'room'
      ? `/api/rooms/${state.activeTarget.id}/messages`
      : `/api/direct/${state.activeTarget.id}/messages`;

  try {
    const res = await apiRequest(endpoint, {
      method: 'POST',
      body: JSON.stringify({ content })
    });
    el.messageInput.value = '';
    if (!state.messages.some((m) => m.id === res.message.id)) {
      state.messages.push(res.message);
      renderMessages();
    }
  } catch (err) {
    alert(err.message);
  }
});

el.btnNewRoom.addEventListener('click', () => {
  clearError(el.roomError);
  el.createRoomForm.reset();
  el.roomModal.hidden = false;
});

el.btnCancelRoom.addEventListener('click', () => {
  el.roomModal.hidden = true;
});

el.createRoomForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  clearError(el.roomError);
  try {
    const res = await apiRequest('/api/rooms', {
      method: 'POST',
      body: JSON.stringify({
        name: document.getElementById('room-name').value,
        description: document.getElementById('room-description').value,
        type: document.getElementById('room-type').value
      })
    });
    el.roomModal.hidden = true;
    const roomsRes = await apiRequest('/api/rooms');
    state.rooms = roomsRes.rooms;
    await selectRoom(res.room.id);
  } catch (err) {
    showError(el.roomError, err.message);
  }
});

async function bootstrap() {
  if (!state.token) return;
  try {
    const res = await apiRequest('/api/auth/me');
    enterApp(res.user, state.token);
  } catch (err) {
    exitApp();
  }
}

bootstrap();
