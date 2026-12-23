# Practical 08: UML Class Diagram, Sequence Diagrams, and State Transition Diagrams

- **Course:** Software Engineering (315323)
- **Course Outcome:** CO3 — Construct different Software design models
- **LLO 8.1:** Represent software project by class diagrams

## 1. Aim
Represent the static structure and dynamic runtime behavior of **QuickChat (Online Chat Application)** using a UML Class Diagram, Sequence Diagrams, and State Transition Diagrams.

---

## 2. UML Class Diagram

```mermaid
classDiagram
    class User {
        +string id
        +string username
        +string displayName
        +string email
        -string passwordHash
        +string status
        +int failedAttempts
        +string lockedUntil
        +string createdAt
        +sanitize() Object
    }

    class Session {
        +string token
        +string userId
        +number createdAt
    }

    class ChatRoom {
        +string id
        +string name
        +string description
        +string type
        +string createdBy
        +string[] members
        +string createdAt
        +hasMember(userId) boolean
    }

    class Message {
        +string id
        +string kind
        +string roomId
        +string recipientId
        +string senderId
        +string senderUsername
        +string senderDisplayName
        +string content
        +string createdAt
    }

    class Validator {
        +validateUsername(username) Result
        +validateDisplayName(displayName) Result
        +validateEmail(email) Result
        +validatePassword(password) Result
        +validateRoomName(name) Result
        +validateRoomType(type) Result
        +validateMessageContent(content) Result
        +validateStatus(status) Result
    }

    class ChatStore {
        -string dataFilePath
        -Object data
        -Map sessions
        -Map rateLimits
        +registerUser(payload) Object
        +loginUser(payload) Object
        +logout(token) boolean
        +createRoom(payload) Object
        +joinRoom(roomId, userId) Object
        +addMemberToPrivateRoom(roomId, reqId, targetId) Object
        +createRoomMessage(payload) Object
        +createDirectMessage(payload) Object
        +getRoomMessages(roomId, userId, query) Object
        +deleteMessage(messageId, requesterId) Object
        +save() void
    }

    class QuickChatServer {
        +Express app
        +HttpServer server
        +WebSocketServer wss
        -Map clients
        +requireAuth(req, res, next) void
        +sendToUser(userId, payload) void
        +broadcastRoom(roomId, payload) void
        +broadcastAll(payload) void
    }

    QuickChatServer "1" --> "1" ChatStore : uses
    QuickChatServer "1" --> "1" Validator : validates with
    ChatStore "1" *-- "0..*" User : manages
    ChatStore "1" *-- "0..*" Session : tracks
    ChatStore "1" *-- "0..*" ChatRoom : manages
    ChatStore "1" *-- "0..*" Message : persists
    User "1" -- "0..*" ChatRoom : joins
    User "1" -- "0..*" Message : sends
    ChatRoom "1" -- "0..*" Message : contains
```

---

## 3. UML Sequence Diagrams

### 3.1 Sequence Diagram: User Login & WebSocket Handshake

```mermaid
sequenceDiagram
    actor User
    participant UI as Browser Client (app.js)
    participant API as Express Server (server.js)
    participant Store as ChatStore (store.js)
    participant WS as WebSocketServer (/ws)

    User->>UI: Enter username & password, click Sign In
    UI->>API: POST /api/auth/login
    API->>Store: loginUser(username, password)
    Store->>Store: Check lockout & verify scrypt hash
    alt Valid Credentials
        Store->>Store: Reset failedAttempts, set status = online, save()
        Store-->>API: { user, token }
        API->>WS: broadcastAll({ type: "presence", user })
        API-->>UI: 200 OK { user, token }
        UI->>WS: Upgrade ws://host/ws?token=<token>
        WS->>Store: getUserByToken(token)
        Store-->>WS: User record
        WS-->>UI: Connection Established
        UI->>API: GET /api/rooms & GET /api/users
        API-->>UI: Rooms & Users list
    else Invalid / Locked
        Store-->>API: { error, statusCode: 401 or 423 }
        API-->>UI: 401 / 423 JSON Error
        UI-->>User: Display error banner
    end
```

### 3.2 Sequence Diagram: Sending a Real-Time Room Message

```mermaid
sequenceDiagram
    actor Alice
    participant UI_A as Alice Browser
    participant API as Express Server
    participant Val as Validator
    participant Store as ChatStore
    participant WS as WebSocketServer
    participant UI_B as Bob Browser

    Alice->>UI_A: Type message & press Send
    UI_A->>API: POST /api/rooms/room_general/messages (Bearer token)
    API->>Store: getUserByToken(token)
    Store-->>API: Alice User
    API->>Val: validateMessageContent(content)
    Val-->>API: { valid: true, value }
    API->>Store: createRoomMessage(roomId, aliceId, content)
    Store->>Store: Verify room membership & rate limit
    Store->>Store: Persist message to store.json
    Store-->>API: { message }
    API->>WS: broadcastRoom(roomId, { type: "message", message })
    WS-->>UI_A: WS frame { type: "message", message }
    WS-->>UI_B: WS frame { type: "message", message }
    API-->>UI_A: 201 Created { message }
    UI_B->>UI_B: Render message immediately
```

---

## 4. State Transition Diagrams

### 4.1 User Account & Presence Lifecycle

```mermaid
stateDiagram-v2
    [*] --> Unregistered
    Unregistered --> Online : Register Success
    Offline --> Online : Login Success
    Offline --> Locked : 5 Consecutive Failed Logins
    Locked --> Offline : 15-Minute Lockout Expires
    Online --> Away : User Selects Away
    Online --> Busy : User Selects Busy
    Away --> Online : User Selects Online
    Busy --> Online : User Selects Online
    Away --> Busy : User Selects Busy
    Busy --> Away : User Selects Away
    Online --> Offline : Logout (Last Session Closed)
    Away --> Offline : Logout
    Busy --> Offline : Logout
```

### 4.2 Chat Message Lifecycle

```mermaid
stateDiagram-v2
    [*] --> Composing
    Composing --> Validating : Submit Message
    Validating --> Rejected : Empty / >1000 Chars / Rate Limit / Unauthorized
    Rejected --> Composing : User Edits Input
    Validating --> Persisted : Validation & Access Checks Pass
    Persisted --> Delivered : Broadcast via WebSocket
    Delivered --> Deleted : Sender or Room Creator Deletes
    Deleted --> [*]
```

## 5. Conclusion
The Class Diagram defines QuickChat's modular object architecture, the Sequence Diagrams verify exact API and WebSocket interactions across components, and the State Transition Diagrams model every valid account and message state transition.
