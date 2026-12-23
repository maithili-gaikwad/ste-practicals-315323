function evaluateRoomPermissions({ authenticated, isPrivate, isMember, isCreator, isSender }) {
  if (!authenticated) {
    return { status: 401, canView: false, canSend: false, canInvite: false, canDelete: false };
  }
  if (isPrivate && !isMember && !isCreator) {
    return { status: 403, canView: false, canSend: false, canInvite: false, canDelete: false };
  }
  const canView = !isPrivate || isMember || isCreator;
  const canSend = isMember;
  const canInvite = isPrivate && isCreator;
  const canDelete = isSender || isCreator;
  return { status: 200, canView, canSend, canInvite, canDelete };
}

function evaluateLoginPolicy({ accountExists, isLocked, passwordValid, currentFailedAttempts }) {
  if (!accountExists) {
    return { status: 401, action: 'INVALID_CREDENTIALS', lockTriggered: false };
  }
  if (isLocked) {
    return { status: 423, action: 'ACCOUNT_LOCKED', lockTriggered: false };
  }
  if (passwordValid) {
    return { status: 200, action: 'LOGIN_SUCCESS_RESET_COUNTER', lockTriggered: false };
  }
  const nextCount = currentFailedAttempts + 1;
  const lockTriggered = nextCount >= 5;
  return {
    status: 401,
    action: lockTriggered ? 'INCREMENT_AND_LOCK_15M' : 'INCREMENT_FAILED_ATTEMPTS',
    lockTriggered
  };
}

const roomCases = [
  { rule: 'R1', input: { authenticated: false, isPrivate: false, isMember: false, isCreator: false, isSender: false } },
  { rule: 'R2', input: { authenticated: true, isPrivate: false, isMember: false, isCreator: false, isSender: false } },
  { rule: 'R3', input: { authenticated: true, isPrivate: false, isMember: true, isCreator: false, isSender: false } },
  { rule: 'R4', input: { authenticated: true, isPrivate: false, isMember: true, isCreator: false, isSender: true } },
  { rule: 'R5', input: { authenticated: true, isPrivate: false, isMember: true, isCreator: true, isSender: false } },
  { rule: 'R6', input: { authenticated: true, isPrivate: true, isMember: false, isCreator: false, isSender: false } },
  { rule: 'R7', input: { authenticated: true, isPrivate: true, isMember: true, isCreator: false, isSender: true } },
  { rule: 'R8', input: { authenticated: true, isPrivate: true, isMember: true, isCreator: true, isSender: false } }
];

console.log('Decision Table 1: Room Access & Moderation Permissions');
console.table(
  roomCases.map((c) => ({
    Rule: c.rule,
    ...c.input,
    ...evaluateRoomPermissions(c.input)
  }))
);

const loginCases = [
  { rule: 'R1', input: { accountExists: false, isLocked: false, passwordValid: false, currentFailedAttempts: 0 } },
  { rule: 'R2', input: { accountExists: true, isLocked: true, passwordValid: true, currentFailedAttempts: 5 } },
  { rule: 'R3', input: { accountExists: true, isLocked: false, passwordValid: true, currentFailedAttempts: 2 } },
  { rule: 'R4', input: { accountExists: true, isLocked: false, passwordValid: false, currentFailedAttempts: 3 } },
  { rule: 'R5', input: { accountExists: true, isLocked: false, passwordValid: false, currentFailedAttempts: 4 } }
];

console.log('Decision Table 2: Login & Lockout Policy');
console.table(
  loginCases.map((c) => ({
    Rule: c.rule,
    ...c.input,
    ...evaluateLoginPolicy(c.input)
  }))
);
