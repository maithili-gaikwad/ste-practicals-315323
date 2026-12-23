# Practical 10: Test Cases to Validate Requirements from SRS Document

- **Course:** Software Engineering (315323)
- **Course Outcome:** CO3 — Construct different Software design models
- **LLO 10.1:** Design test cases by referring SRS document

## 1. Aim
Derive structured functional and non-functional validation test cases directly from the **QuickChat SRS Document (Practical 04)** and map them in a Requirement Traceability Matrix (RTM).

## 2. SRS Requirement Validation Test Cases

| TC ID | SRS Ref | Test Objective | Preconditions | Test Input | Expected Output | Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :---: |
| TC-SRS-01 | FR-1 | Register new valid user | Server running | `username: "alice_01"`, `displayName: "Alice Sharma"`, `email: "alice@example.com"`, `password: "Password1"` | HTTP `201`, sanitized user object, bearer token issued, auto-joined `#general` & `#projects` | Pass |
| TC-SRS-02 | FR-1 | Reject duplicate username | `alice_01` registered | `username: "alice_01"`, new email, valid password | HTTP `409`, `"Username already exists"` | Pass |
| TC-SRS-03 | FR-1 | Reject weak password (no digit) | Server running | `password: "PasswordOnly"` | HTTP `400`, `"Password must include at least one letter and one number"` | Pass |
| TC-SRS-04 | FR-2 | Login with valid email and password | `alice_01` registered | `username: "alice@example.com"`, `password: "Password1"` | HTTP `200`, bearer token returned, user status set `online` | Pass |
| TC-SRS-05 | FR-2 | Account lockout after 5 failed logins | `bob_02` registered | 5 wrong passwords followed by 1 correct password | First 5 return `401`; 6th returns `423 Account temporarily locked` | Pass |
| TC-SRS-06 | FR-3 | Logout invalidates session token | User logged in with token | `POST /api/auth/logout`, then `GET /api/auth/me` with same token | Logout returns `200`; subsequent `/api/auth/me` returns `401` | Pass |
| TC-SRS-07 | FR-4 | Update presence status to `busy` | User authenticated | `PATCH /api/users/status` `{ "status": "busy" }` | HTTP `200`, user status updated to `busy`, WS `presence` broadcast | Pass |
| TC-SRS-08 | FR-5 | Create new public channel | User authenticated | `POST /api/rooms` `{ "name": "se-lab", "type": "public" }` | HTTP `201`, room created with creator as member, `room_created` event broadcast | Pass |
| TC-SRS-09 | FR-5 | Reject duplicate room name | Room `general` exists | `POST /api/rooms` `{ "name": "general", "type": "public" }` | HTTP `409`, `"A room with this name already exists"` | Pass |
| TC-SRS-10 | FR-6 | Block uninvited user from private room | Alice created private room `core-team` | Bob calls `POST /api/rooms/:id/join` | HTTP `403`, `"Cannot join a private room without invitation"` | Pass |
| TC-SRS-11 | FR-6 | Allow creator to invite user to private room | Alice owns `core-team` | Alice calls `POST /api/rooms/:id/invite` with Bob's `userId` | HTTP `200`, Bob added to `room.members` and notified via WS | Pass |
| TC-SRS-12 | FR-7 | Send room message and verify WS push | Alice & Bob in `room_general`, Bob WS open | Alice posts `"Hello team from Alice"` | HTTP `201`; Bob receives WS `{ type: "message" }` within < 500 ms | Pass |
| TC-SRS-13 | FR-8 | Send and fetch 1-to-1 Direct Message | Alice & Bob registered | Alice posts DM `"Private ping for Bob"` to Bob | HTTP `201`; Bob fetches `GET /api/direct/:aliceId/messages` and sees message | Pass |
| TC-SRS-14 | FR-8 | Reject self-directed DM | Alice authenticated | Alice posts to `/api/direct/:aliceId/messages` | HTTP `400`, `"Cannot send direct message to yourself"` | Pass |
| TC-SRS-15 | FR-9 | Search room message history | Messages exist in `room_general` | `GET /api/rooms/room_general/messages?q=Alice` | HTTP `200`, returns only matching messages | Pass |
| TC-SRS-16 | FR-10 | Prevent non-owner from deleting message | Alice sent msg in `room_general` | Bob calls `DELETE /api/messages/:id` | HTTP `403`, `"Not authorized to delete this message"` | Pass |
| TC-SRS-17 | FR-10 | Allow sender to delete own message | Alice sent msg | Alice calls `DELETE /api/messages/:id` | HTTP `200`, message removed and `message_deleted` WS event emitted | Pass |
| TC-SRS-18 | NFR-2 | Reject unauthenticated WS connection | Server running | Connect `ws://localhost/ws?token=invalid` | WebSocket closed immediately with code `4001` | Pass |

## 3. Requirement Traceability Matrix (RTM)

| SRS Requirement | Module / File | Mapped Test Cases | Execution Automated? |
| :--- | :--- | :--- | :---: |
| FR-1 (Registration) | `src/validation.js`, `src/store.js`, `server.js` | TC-SRS-01, TC-SRS-02, TC-SRS-03 | Yes (`tests/chat.test.js`) |
| FR-2 (Login & Lockout) | `src/store.js`, `server.js` | TC-SRS-04, TC-SRS-05 | Yes (`tests/chat.test.js`) |
| FR-3 (Session Logout) | `src/store.js`, `server.js` | TC-SRS-06 | Yes |
| FR-4 (Presence) | `src/store.js`, `server.js` | TC-SRS-07 | Yes |
| FR-5 (Room Creation) | `src/validation.js`, `src/store.js`, `server.js` | TC-SRS-08, TC-SRS-09 | Yes (`tests/chat.test.js`) |
| FR-6 (Room Access & Invite) | `src/store.js`, `server.js` | TC-SRS-10, TC-SRS-11 | Yes (`tests/chat.test.js`) |
| FR-7 (Room Messaging) | `src/store.js`, `server.js` | TC-SRS-12 | Yes (`tests/chat.test.js`) |
| FR-8 (Direct Messaging) | `src/store.js`, `server.js` | TC-SRS-13, TC-SRS-14 | Yes (`tests/chat.test.js`) |
| FR-9 (Search History) | `src/store.js`, `server.js` | TC-SRS-15 | Yes (`tests/chat.test.js`) |
| FR-10 (Delete & Typing) | `src/store.js`, `server.js` | TC-SRS-16, TC-SRS-17 | Yes (`tests/chat.test.js`) |
| NFR-2 (Security) | `server.js`, `public/app.js` | TC-SRS-18 | Yes |

## 4. Conclusion
All 10 functional requirements and critical security non-functional requirements from the QuickChat SRS are covered by verifiable test cases, tracked in `srs_test_cases.csv`, and executed via the automated test suite.
