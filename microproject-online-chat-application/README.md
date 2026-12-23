# QuickChat — Online Chat Application (Micro-Project)

Real-time web-based chat application developed for **Software Engineering (315323)**, MSBTE Semester 5 (K Scheme).

## Features
- User registration, login, session tokens, scrypt password hashing, and account lockout after 5 failed attempts
- Real-time message delivery over WebSockets (`ws`) with REST API fallback
- Public and private chat rooms with creation, join, leave, and invite support
- 1-to-1 direct messaging between registered users
- Real-time typing indicators and presence status updates (`online`, `away`, `busy`, `offline`)
- Message history search, own-message / room-admin deletion, and anti-spam rate limiting
- Persistent JSON storage (`data/store.json`)

## Tech Stack
- **Backend:** Node.js, Express, WebSockets (`ws`)
- **Frontend:** HTML5, CSS3, Vanilla JavaScript
- **Testing:** Node.js built-in test runner (`node:test`)

## Setup and Run

```bash
cd microproject-online-chat-application
npm install
npm start
```

Open `http://localhost:3000` in two browser windows to test live messaging between accounts.

## Run Automated Tests

```bash
npm test
```

## API Endpoints

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/health` | Service health check |
| `POST` | `/api/auth/register` | Register a new user account |
| `POST` | `/api/auth/login` | Authenticate user and receive bearer token |
| `POST` | `/api/auth/logout` | Invalidate active session |
| `GET` | `/api/auth/me` | Fetch authenticated user profile |
| `PATCH` | `/api/users/status` | Update online presence status |
| `GET` | `/api/users` | List registered users |
| `GET` | `/api/rooms` | List accessible public and private rooms |
| `POST` | `/api/rooms` | Create a new public or private room |
| `POST` | `/api/rooms/:roomId/join` | Join a public room |
| `POST` | `/api/rooms/:roomId/invite` | Invite a user to a private room (creator only) |
| `POST` | `/api/rooms/:roomId/leave` | Leave a room |
| `GET` | `/api/rooms/:roomId/messages` | Get room message history (supports `?q=` search) |
| `POST` | `/api/rooms/:roomId/messages` | Post message to a room |
| `GET` | `/api/direct/:peerId/messages` | Get direct messages with a user (supports `?q=` search) |
| `POST` | `/api/direct/:peerId/messages` | Send a direct message to a user |
| `DELETE` | `/api/messages/:messageId` | Delete a message (sender or room creator) |
| `WS` | `/ws?token=<token>` | Real-time events (`message`, `message_deleted`, `presence`, `typing`, `room_created`) |
