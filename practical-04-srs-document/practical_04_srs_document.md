# Practical 04: Software Requirements Specification (SRS) Document

- **Course:** Software Engineering (315323)
- **Course Outcome:** CO2 — Prepare software requirement specification
- **LLO 4.1:** Create SRS document for the project
- **Standard Followed:** IEEE Std 830 / ISO/IEC/IEEE 29148

---

## 1. Introduction

### 1.1 Purpose
This Software Requirements Specification (SRS) defines the complete functional and non-functional requirements for **QuickChat v1.0**, a browser-based real-time Online Chat Application. It serves as the authoritative contract for system design, implementation, testing, and quality assurance.

### 1.2 Scope
QuickChat enables registered users to communicate instantaneously through public channels, invite-only private channels, and direct 1-to-1 messaging. It supports secure authentication, account lockout, presence management, typing indicators, searchable chat history, rate limiting, and message deletion.

### 1.3 Definitions, Acronyms, and Abbreviations
- **API:** Application Programming Interface
- **DM:** Direct Message (1-to-1 private conversation)
- **JSON:** JavaScript Object Notation
- **REST:** Representational State Transfer
- **SRS:** Software Requirements Specification
- **WS / WSS:** WebSocket / WebSocket Secure Protocol
- **XSS:** Cross-Site Scripting

### 1.4 References
1. IEEE Std 830-1998, IEEE Recommended Practice for Software Requirements Specifications
2. Roger S. Pressman & Bruce R. Maxim, *Software Engineering: A Practitioner's Approach*, 9th Edition
3. RFC 6455 — The WebSocket Protocol

---

## 2. Overall Description

### 2.1 Product Perspective
QuickChat is a self-contained client-server web application. The backend runs on Node.js with Express (serving static assets and REST APIs) and a WebSocket server (`ws`) at `/ws` for low-latency event push. Persistent application state is stored in `data/store.json`.

### 2.2 Product Functions Summary
- User account registration, login, session management, and logout
- Brute-force protection (temporary 15-minute lockout after 5 failed logins)
- Presence status updates (`online`, `away`, `busy`, `offline`)
- Public and private chat room creation, membership management, and invitations
- Real-time group and 1-to-1 direct messaging over WebSockets
- Live typing indicators
- Keyword/sender message search and authorized message deletion
- Sliding-window rate limiting (15 messages per 10 seconds per user)

### 2.3 User Classes and Characteristics
| User Class | Technical Expertise | Access Rights |
| :--- | :--- | :--- |
| Guest | Basic web browser use | Register and log in only |
| Registered User | Basic web browser use | View/join public rooms, create rooms, send/search messages, send DMs, delete own messages, change presence |
| Room Creator | Basic web browser use | All Registered User rights plus invite users to own private room and delete any message in own room |

### 2.4 Operating Environment
- **Server:** Node.js v18+ on Windows, Linux, or macOS (minimum 4 GB RAM)
- **Client:** Chrome, Edge, Firefox, or Safari with ES6+ JavaScript and WebSocket support
- **Network:** Localhost, LAN, or HTTP/HTTPS internet connection

### 2.5 Design and Implementation Constraints
- Maximum HTTP JSON request body size: `100 KB`
- Maximum message length: `1000` characters
- Passwords must be hashed using `crypto.scryptSync` with per-user 16-byte random salt
- Unauthenticated WebSocket connections must be terminated with close code `4001`

---

## 3. External Interface Requirements

### 3.1 User Interfaces
- **Authentication Screen:** Tabbed Sign In and Create Account forms with inline validation error banners.
- **Chat Workspace:** Left sidebar containing user profile, presence selector, channels list, and direct message user list; main panel with active chat header, search input, scrollable message feed, typing indicator bar, and message composer.
- **Create Channel Modal:** Dialog for specifying channel name, optional description, and visibility (`public` or `private`).

### 3.2 Software & Communications Interfaces
- **HTTP/REST API (`/api/*`):** JSON payloads over HTTP/1.1 using `Authorization: Bearer <token>` header for protected endpoints.
- **WebSocket Interface (`/ws?token=<token>`):** Full-duplex JSON event frames for `message`, `message_deleted`, `presence`, `room_created`, `room_updated`, and `typing`.

---

## 4. Specific Functional Requirements

### FR-1: User Registration
- **Input:** `username`, `displayName`, `email`, `password`.
- **Rules:**
  - `username`: 3–20 chars, alphanumeric + underscore (`^[a-zA-Z0-9_]{3,20}$`), case-insensitive unique.
  - `displayName`: 2–40 chars.
  - `email`: valid format, max 100 chars, case-insensitive unique.
  - `password`: 8–64 chars, must include at least one letter and one digit.
- **Output:** HTTP `201` with sanitized user object and session token; auto-joins default public rooms; returns `400` on validation error or `409` on duplicate username/email.

### FR-2: User Login and Lockout
- **Input:** `username` (or email) and `password`.
- **Processing:** Verify salted `scrypt` hash using constant-time comparison. Reset failure counter on success; increment failure counter on mismatch. On 5th consecutive failure, lock account for 15 minutes (`HTTP 423`).
- **Output:** HTTP `200` with sanitized user and bearer token; broadcast `presence` event (`online`).

### FR-3: Session Logout
- **Input:** Valid bearer token.
- **Processing:** Remove session token; if no other active sessions remain for that user, set status to `offline` and broadcast `presence` event.
- **Output:** HTTP `200` `{ "success": true }`.

### FR-4: Presence Status Management
- **Input:** Status value in `{ online, away, busy, offline }`.
- **Output:** Persist new status, broadcast `presence` update to all connected WebSocket clients, return HTTP `200`.

### FR-5: Chat Room Creation
- **Input:** `name` (2–40 chars, `^[a-zA-Z0-9 _-]{2,40}$`), `description` (optional, max 200 chars), `type` (`public` or `private`).
- **Processing:** Reject duplicate names (`HTTP 409`). Set creator as first member and room admin.
- **Output:** HTTP `201` with room metadata; broadcast `room_created` to all users (if public) or creator only (if private).

### FR-6: Room Membership and Invitations
- **Join Public Room:** Any authenticated user can join a public room (`POST /api/rooms/:roomId/join`).
- **Private Room Protection:** Uninvited users attempting to join or read a private room receive `HTTP 403`.
- **Invite to Private Room:** Only `room.createdBy` may invite another registered user (`POST /api/rooms/:roomId/invite`); non-creators receive `HTTP 403`.
- **Leave Room:** Removes requesting user from `room.members`.

### FR-7: Real-Time Room Messaging
- **Input:** `content` (1–1000 trimmed chars) to `POST /api/rooms/:roomId/messages`.
- **Precondition:** Sender must be a member of the room (`403` otherwise) and within rate limit (`429` if exceeded).
- **Output:** Persist message, push WebSocket `message` frame to all online members of the room, return HTTP `201`.

### FR-8: Real-Time Direct Messaging (1-to-1)
- **Input:** `content` (1–1000 trimmed chars) to `POST /api/direct/:peerId/messages`.
- **Precondition:** `peerId !== senderId` (`400`), recipient must exist (`404`), within rate limit (`429`).
- **Output:** Persist message, push WebSocket `message` frame to sender and recipient, return HTTP `201`.

### FR-9: Message Search and History Retrieval
- **Input:** Optional query string `?q=<keyword>` on room or direct message GET endpoints.
- **Output:** Case-insensitive filtered list of messages matching content or sender username, ordered chronologically.

### FR-10: Message Deletion and Typing Indicators
- **Deletion:** `DELETE /api/messages/:messageId` succeeds (`200`) only if requester is the message sender or the room creator (`403` otherwise); broadcasts `message_deleted` event.
- **Typing:** Clients send `{ type: "typing", roomId|recipientId, isTyping }` over WebSocket; server relays to room members or peer.

---

## 5. Non-Functional Requirements

| ID | Attribute | Specification |
| :--- | :--- | :--- |
| NFR-1 | Performance | REST API response time < 200 ms; WebSocket push latency < 500 ms for up to 50 concurrent users. |
| NFR-2 | Security | Salted `scrypt` password hashing; timing-safe verification; bearer token auth on all protected routes; HTML escaping to prevent XSS. |
| NFR-3 | Reliability | Immediate synchronous persistence to `store.json`; graceful fallback to default data on corrupted storage. |
| NFR-4 | Usability | Intuitive two-pane layout; clear error alerts; responsive behavior for desktop and mobile widths. |
| NFR-5 | Maintainability | Modular separation of validation (`src/validation.js`), persistence (`src/store.js`), server/API (`server.js`), and frontend (`public/`). |
| NFR-6 | Portability | Cross-platform Node.js runtime requiring no OS-specific binaries. |

---

## 6. Conclusion
This SRS document provides an unambiguous, testable specification of QuickChat's interfaces, behaviors, and quality attributes, ready for architectural modeling and test-case derivation.
