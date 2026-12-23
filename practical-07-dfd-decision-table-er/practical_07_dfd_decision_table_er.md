# Practical 07: Data Flow Diagrams (DFD), Decision Table, and E-R Diagram

- **Course:** Software Engineering (315323)
- **Course Outcome:** CO3 — Construct different Software design models
- **LLO 7.1:** Draw data flow diagram for the project
- **LLO 7.2:** Create Decision tables and E-R diagram

## 1. Aim
Construct Level 0, Level 1, and Level 2 Data Flow Diagrams (DFDs), a Message Delivery Decision Table, and an Entity-Relationship (E-R) Diagram for **QuickChat (Online Chat Application)**.

---

## 2. Data Flow Diagrams (DFD)

### 2.1 Level 0 DFD (Context Diagram)

```mermaid
flowchart LR
    Guest["Guest User"] -->|Registration / Login Data| Sys(("0.0<br/>QuickChat<br/>Online Chat System"))
    Sys -->|Auth Token / Error Message| Guest

    User["Registered User"] -->|Chat Messages, Room Requests, Search Query, Presence| Sys
    Sys -->|Real-Time Messages, Room List, Search Results, Presence Events| User

    Admin["Room Creator"] -->|Private Room Invites, Delete Request| Sys
    Sys -->|Updated Membership, Deletion Broadcast| Admin
```

### 2.2 Level 1 DFD (System Decomposition)

```mermaid
flowchart TD
    User["User / Client Browser"]

    P1(("1.0<br/>Authentication &<br/>Session Mgmt"))
    P2(("2.0<br/>Room & Membership<br/>Management"))
    P3(("3.0<br/>Message Processing<br/>& Rate Limiter"))
    P4(("4.0<br/>Real-Time WebSocket<br/>Broadcaster"))
    P5(("5.0<br/>Search & Moderation<br/>Engine"))

    D1[("D1: Users & Sessions")]
    D2[("D2: Chat Rooms")]
    D3[("D3: Messages Store")]

    User -->|Credentials / Register Info| P1
    P1 <-->|Read / Write User| D1
    P1 -->|Bearer Token / Lockout Status| User
    P1 -->|Presence Change| P4

    User -->|Create / Join / Invite / Leave| P2
    P2 <-->|Read / Update Rooms| D2
    P2 -->|Room Metadata| User
    P2 -->|Room Event| P4

    User -->|Room or Direct Message| P3
    P3 -->|Check Membership| D2
    P3 -->|Save Message| D3
    P3 -->|New Message Event| P4
    P3 -->|201 Created / Error| User

    P4 -->|Push Live Frames| User

    User -->|Search Query / Delete ID| P5
    P5 <-->|Query / Remove Message| D3
    P5 -->|Verify Room Creator| D2
    P5 -->|Filtered Results| User
    P5 -->|Delete Broadcast| P4
```

### 2.3 Level 2 DFD (Process 3.0 — Message Processing & Delivery)

```mermaid
flowchart LR
    User["Authenticated Sender"] -->|Message Payload| P31(("3.1<br/>Validate Content<br/>1..1000 Chars"))
    P31 -->|Invalid| Err1["400 Bad Request"]
    P31 -->|Valid Text| P32(("3.2<br/>Verify Access<br/>Room Member / Valid Peer"))
    D2[("D2: Chat Rooms")] --> P32
    D1[("D1: Users")] --> P32
    P32 -->|Unauthorized| Err2["403 / 404 Error"]
    P32 -->|Authorized| P33(("3.3<br/>Sliding Window<br/>Rate Limiter"))
    P33 -->|Exceeded| Err3["429 Rate Limit"]
    P33 -->|Allowed| P34(("3.4<br/>Assign ID, Timestamp<br/>& Persist"))
    P34 -->|Write Record| D3[("D3: Messages Store")]
    P34 -->|Message Record| P4(("4.0<br/>WebSocket<br/>Broadcaster"))
```

---

## 3. Decision Table: Real-Time Message Delivery & Notification

| Condition / Action | R1 | R2 | R3 | R4 | R5 |
| :--- | :---: | :---: | :---: | :---: | :---: |
| **C1: Sender Authenticated?** | N | Y | Y | Y | Y |
| **C2: Message Content Valid (1–1000 chars)?** | - | N | Y | Y | Y |
| **C3: Authorized Target (Room Member / Valid Peer)?** | - | - | N | Y | Y |
| **C4: Recipient Online via WebSocket?** | - | - | - | Y | N |
| **A1: Return HTTP 401 Unauthorized** | X | | | | |
| **A2: Return HTTP 400 Validation Error** | | X | | | |
| **A3: Return HTTP 403 / 404 Access Error** | | | X | | |
| **A4: Persist Message to `store.json`** | | | | X | X |
| **A5: Push Real-Time WebSocket Frame Immediately** | | | | X | |
| **A6: Store for Later History Retrieval** | | | | | X |

---

## 4. Entity-Relationship (E-R) Diagram

```mermaid
erDiagram
    USER {
        string user_id PK
        string username UK
        string display_name
        string email UK
        string password_hash
        string status
        int failed_attempts
        datetime locked_until
        datetime created_at
    }

    SESSION {
        string token PK
        string user_id FK
        datetime created_at
    }

    ROOM {
        string room_id PK
        string name UK
        string description
        string type
        string created_by FK
        datetime created_at
    }

    ROOM_MEMBERSHIP {
        string room_id PK, FK
        string user_id PK, FK
        datetime joined_at
    }

    MESSAGE {
        string message_id PK
        string kind
        string sender_id FK
        string room_id FK
        string recipient_id FK
        string content
        datetime created_at
    }

    USER ||--o{ SESSION : "holds"
    USER ||--o{ ROOM : "creates"
    USER ||--o{ ROOM_MEMBERSHIP : "joins"
    ROOM ||--o{ ROOM_MEMBERSHIP : "contains"
    USER ||--o{ MESSAGE : "sends"
    USER ||--o{ MESSAGE : "receives_dm"
    ROOM ||--o{ MESSAGE : "hosts"
```

## 5. Data Dictionary Summary

| Entity | Primary Key | Key Constraints |
| :--- | :--- | :--- |
| `USER` | `user_id` | `username` and `email` are case-insensitively unique; `status` ∈ `{online, away, busy, offline}` |
| `SESSION` | `token` | 48-char hex bearer token mapped to `user_id` |
| `ROOM` | `room_id` | `name` unique; `type` ∈ `{public, private}`; `created_by` references `USER.user_id` or `system` |
| `ROOM_MEMBERSHIP` | `(room_id, user_id)` | Many-to-many join between users and rooms |
| `MESSAGE` | `message_id` | `kind` ∈ `{room, direct}`; `content` length 1–1000 chars |

## 6. Conclusion
The multi-level DFDs trace data movement from user inputs to persistent storage and WebSocket delivery, the decision table formalizes message routing rules, and the E-R diagram defines the normalized data model for QuickChat.
