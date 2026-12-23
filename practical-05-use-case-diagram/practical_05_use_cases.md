# Practical 05: Use-Cases and Use-Case Diagram

- **Course:** Software Engineering (315323)
- **Course Outcome:** CO3 — Construct different Software design models
- **LLO 5.1:** Construct use case diagram for software models

## 1. Aim
Identify all actors and use cases for **QuickChat (Online Chat Application)**, construct the Use-Case Diagram, and document detailed Use-Case Specifications.

## 2. Actors Identified
1. **Guest User:** Unauthenticated visitor accessing registration or login.
2. **Registered User:** Authenticated user participating in public channels, direct messages, search, and presence updates.
3. **Room Creator (Admin):** Specialized Registered User who created a channel and can invite users to private rooms or moderate room messages.
4. **Notification / WebSocket System (Secondary Actor):** Handles real-time event broadcasting to connected client sockets.

## 3. Use-Case Diagram

```mermaid
flowchart LR
    Guest(["Guest User"])
    User(["Registered User"])
    Admin(["Room Creator"])
    WS(["WebSocket Engine"])

    subgraph QuickChat["QuickChat Online Chat System"]
        UC1(("UC1: Register Account"))
        UC2(("UC2: Login / Logout"))
        UC3(("UC3: Update Presence Status"))
        UC4(("UC4: Create Chat Room"))
        UC5(("UC5: Join / Leave Public Room"))
        UC6(("UC6: Invite User to Private Room"))
        UC7(("UC7: Send Room Message"))
        UC8(("UC8: Send Direct Message"))
        UC9(("UC9: Search Message History"))
        UC10(("UC10: Delete Message"))
        UC11(("UC11: Validate Input & Rate Limit"))
        UC12(("UC12: Broadcast Real-Time Event"))
    end

    Guest --> UC1
    Guest --> UC2
    User --> UC2
    User --> UC3
    User --> UC4
    User --> UC5
    User --> UC7
    User --> UC8
    User --> UC9
    User --> UC10

    Admin -.->|inherits| User
    Admin --> UC6
    Admin --> UC10

    UC7 -.->|include| UC11
    UC8 -.->|include| UC11
    UC7 -.->|include| UC12
    UC8 -.->|include| UC12
    UC3 -.->|include| UC12
    UC10 -.->|extend| UC12

    UC12 --> WS
```

## 4. Detailed Use-Case Specifications

### UC1: Register Account
| Field | Details |
| :--- | :--- |
| **Actor** | Guest User |
| **Preconditions** | User is on the QuickChat authentication page and has no active session. |
| **Main Flow** | 1. Guest selects "Create Account" tab.<br>2. Guest enters username, display name, email, and password.<br>3. System validates all fields against format and length rules.<br>4. System verifies username and email uniqueness.<br>5. System hashes password with `scrypt`, creates user record, adds user to default public rooms, issues session token, and loads chat workspace. |
| **Alternate Flows** | **A1 (Invalid Input):** System returns `400` and displays field validation error.<br>**A2 (Duplicate Account):** System returns `409` indicating username or email already exists. |
| **Postconditions** | User account is persisted, user status is `online`, and WebSocket connection is established. |

### UC2: Login / Logout
| Field | Details |
| :--- | :--- |
| **Actor** | Guest User / Registered User |
| **Preconditions** | User has an existing registered account. |
| **Main Flow (Login)** | 1. User submits username/email and password.<br>2. System verifies account is not locked.<br>3. System validates password hash.<br>4. System resets failed attempt counter, sets status `online`, issues bearer token, and opens chat workspace. |
| **Alternate Flows** | **A1 (Wrong Password):** Increment failed attempts; on 5th consecutive failure, lock account for 15 minutes (`423`).<br>**A2 (Logout):** User clicks Logout; system invalidates token and sets status `offline` if no other session exists. |
| **Postconditions** | Session established on login or terminated cleanly on logout. |

### UC4: Create Chat Room
| Field | Details |
| :--- | :--- |
| **Actor** | Registered User |
| **Preconditions** | User is authenticated. |
| **Main Flow** | 1. User clicks `+` next to Channels.<br>2. User enters room name, optional description, and visibility (`public` or `private`).<br>3. System validates room name (2–40 chars) and checks uniqueness.<br>4. System creates room with requester as creator and initial member.<br>5. System broadcasts `room_created` event (globally if public, to creator if private). |
| **Alternate Flows** | **A1 (Duplicate Name):** System returns `409` error inside modal. |
| **Postconditions** | New channel is persisted and selectable in the sidebar. |

### UC6: Invite User to Private Room
| Field | Details |
| :--- | :--- |
| **Actor** | Room Creator |
| **Preconditions** | Private room exists and requester is `room.createdBy`. |
| **Main Flow** | 1. Room Creator sends invite request with target `userId`.<br>2. System verifies requester is room creator and target user exists.<br>3. System adds target user to `room.members` and notifies target user over WebSocket. |
| **Alternate Flows** | **A1 (Not Creator):** System rejects request with `403`.<br>**A2 (Unknown Target):** System rejects with `404`. |
| **Postconditions** | Invited user can view history and send messages in the private room. |

### UC7: Send Room Message
| Field | Details |
| :--- | :--- |
| **Actor** | Registered User |
| **Preconditions** | User is authenticated and is a member of the target room. |
| **Main Flow** | 1. User types text (1–1000 chars) and submits.<br>2. System validates content length and non-empty text.<br>3. System checks sliding-window rate limit (≤ 15 msgs / 10s).<br>4. System persists message with timestamp and broadcasts it to all online room members via WebSocket. |
| **Alternate Flows** | **A1 (Not a Member):** Returns `403`.<br>**A2 (Empty/Too Long):** Returns `400`.<br>**A3 (Rate Limit Exceeded):** Returns `429`. |
| **Postconditions** | Message is stored and visible to all room members in real time. |

### UC8: Send Direct Message
| Field | Details |
| :--- | :--- |
| **Actor** | Registered User |
| **Preconditions** | User is authenticated and selects another registered user. |
| **Main Flow** | 1. User submits message content to target peer.<br>2. System verifies peer exists and `peerId !== senderId`.<br>3. System validates content and rate limit, saves DM, and pushes real-time frame to sender and recipient. |
| **Alternate Flows** | **A1 (Self-DM):** Returns `400`.<br>**A2 (Peer Missing):** Returns `404`. |
| **Postconditions** | Private message appears in both users' direct chat view. |

### UC10: Delete Message
| Field | Details |
| :--- | :--- |
| **Actor** | Registered User / Room Creator |
| **Preconditions** | Message exists and user is authenticated. |
| **Main Flow** | 1. User clicks Delete on a message.<br>2. System checks if requester is message sender or room creator.<br>3. System deletes message from store and broadcasts `message_deleted` event. |
| **Alternate Flows** | **A1 (Unauthorized):** System rejects with `403`. |
| **Postconditions** | Message is permanently removed from storage and connected views. |

## 5. Conclusion
The Use-Case Diagram and detailed specifications capture all user-system interactions, boundary conditions, and include/extend relationships needed to guide structural and behavioral modeling.
