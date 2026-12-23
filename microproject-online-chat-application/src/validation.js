const USERNAME_REGEX = /^[a-zA-Z0-9_]{3,20}$/;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const ROOM_NAME_REGEX = /^[a-zA-Z0-9 _-]{2,40}$/;
const VALID_STATUSES = new Set(['online', 'away', 'busy', 'offline']);
const VALID_ROOM_TYPES = new Set(['public', 'private']);

function validateUsername(username) {
  if (typeof username !== 'string') {
    return { valid: false, error: 'Username must be a string' };
  }
  const trimmed = username.trim();
  if (trimmed.length < 3 || trimmed.length > 20) {
    return { valid: false, error: 'Username must be between 3 and 20 characters' };
  }
  if (!USERNAME_REGEX.test(trimmed)) {
    return { valid: false, error: 'Username can only contain letters, numbers, and underscores' };
  }
  return { valid: true, value: trimmed };
}

function validateDisplayName(displayName) {
  if (typeof displayName !== 'string') {
    return { valid: false, error: 'Display name must be a string' };
  }
  const trimmed = displayName.trim();
  if (trimmed.length < 2 || trimmed.length > 40) {
    return { valid: false, error: 'Display name must be between 2 and 40 characters' };
  }
  return { valid: true, value: trimmed };
}

function validateEmail(email) {
  if (typeof email !== 'string') {
    return { valid: false, error: 'Email must be a string' };
  }
  const trimmed = email.trim().toLowerCase();
  if (trimmed.length === 0 || trimmed.length > 100 || !EMAIL_REGEX.test(trimmed)) {
    return { valid: false, error: 'Valid email address is required' };
  }
  return { valid: true, value: trimmed };
}

function validatePassword(password) {
  if (typeof password !== 'string') {
    return { valid: false, error: 'Password must be a string' };
  }
  if (password.length < 8 || password.length > 64) {
    return { valid: false, error: 'Password must be between 8 and 64 characters' };
  }
  if (!/[A-Za-z]/.test(password) || !/[0-9]/.test(password)) {
    return { valid: false, error: 'Password must include at least one letter and one number' };
  }
  return { valid: true, value: password };
}

function validateRoomName(name) {
  if (typeof name !== 'string') {
    return { valid: false, error: 'Room name must be a string' };
  }
  const trimmed = name.trim();
  if (trimmed.length < 2 || trimmed.length > 40) {
    return { valid: false, error: 'Room name must be between 2 and 40 characters' };
  }
  if (!ROOM_NAME_REGEX.test(trimmed)) {
    return { valid: false, error: 'Room name contains invalid characters' };
  }
  return { valid: true, value: trimmed };
}

function validateRoomType(type) {
  const normalized = typeof type === 'string' ? type.trim().toLowerCase() : 'public';
  if (!VALID_ROOM_TYPES.has(normalized)) {
    return { valid: false, error: 'Room type must be public or private' };
  }
  return { valid: true, value: normalized };
}

function validateMessageContent(content) {
  if (typeof content !== 'string') {
    return { valid: false, error: 'Message content must be a string' };
  }
  const trimmed = content.trim();
  if (trimmed.length < 1) {
    return { valid: false, error: 'Message cannot be empty' };
  }
  if (trimmed.length > 1000) {
    return { valid: false, error: 'Message cannot exceed 1000 characters' };
  }
  return { valid: true, value: trimmed };
}

function validateStatus(status) {
  if (typeof status !== 'string' || !VALID_STATUSES.has(status)) {
    return { valid: false, error: 'Invalid presence status' };
  }
  return { valid: true, value: status };
}

module.exports = {
  validateUsername,
  validateDisplayName,
  validateEmail,
  validatePassword,
  validateRoomName,
  validateRoomType,
  validateMessageContent,
  validateStatus
};
