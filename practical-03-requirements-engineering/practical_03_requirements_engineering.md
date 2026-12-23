# Practical 03: Requirements Gathering and Requirements Engineering Model

- **Course:** Software Engineering (315323)
- **Course Outcome:** CO2 — Prepare software requirement specification
- **LLO 3.1:** Apply the principles of requirement engineering

## 1. Aim
Gather application-specific requirements for **QuickChat (Online Chat Application)** and assimilate them into a structured Requirements Engineering (RE) model covering inception, elicitation, elaboration, negotiation, specification, validation, and management.

## 2. Requirements Engineering Process Model

```mermaid
flowchart TD
    A["1. Inception<br/>Scope, Stakeholders, Goals"] --> B["2. Elicitation<br/>Interviews, User Stories, Competitor Analysis"]
    B --> C["3. Elaboration<br/>Use-Cases, Scenarios, Domain Entities"]
    C --> D["4. Negotiation<br/>Priority Ranking & Conflict Resolution"]
    D --> E["5. Specification<br/>Structured SRS & Acceptance Criteria"]
    E --> F["6. Validation<br/>Walkthroughs, Consistency & Feasibility Check"]
    F --> G["7. Requirements Management<br/>Traceability Matrix & Change Control"]
```

## 3. Elicitation Techniques Applied
1. **User Interviews:** Discussions with 10 diploma students regarding daily challenges during group project coordination.
2. **Observation & Existing Tool Review:** Analysis of workflows in Slack, Discord, and WhatsApp Web to identify essential features versus bloat.
3. **Scenario & User Story Workshops:** Capturing concrete end-to-end interactions for registration, joining channels, direct messaging, and message moderation.

## 4. Categorized Requirements

### 4.1 Functional Requirements
| Req ID | Category | Requirement Statement | Priority |
| :--- | :--- | :--- | :--- |
| REQ-F01 | Authentication | Users shall register with a unique username (3–20 chars), display name (2–40 chars), valid email, and password (8–64 chars with letters and numbers). | High |
| REQ-F02 | Authentication | Users shall log in using username or email and password; 5 consecutive failed attempts shall lock the account for 15 minutes. | High |
| REQ-F03 | Session | Authenticated users shall receive a session token and be able to log out to invalidate their session. | High |
| REQ-F04 | Presence | Users shall switch presence status among `online`, `away`, and `busy`, and view live status updates of other users. | Medium |
| REQ-F05 | Rooms | The system shall provide default public channels (`general`, `projects`) and allow users to create new public or private channels. | High |
| REQ-F06 | Room Access | Users shall join or leave public channels; only a private channel creator shall invite additional users to that private channel. | High |
| REQ-F07 | Group Chat | Channel members shall send and receive text messages (1–1000 chars) in real time via WebSocket broadcast. | High |
| REQ-F08 | Direct Chat | Registered users shall exchange real-time 1-to-1 direct messages with any other registered user (excluding self). | High |
| REQ-F09 | Typing Indicator | Active users typing in a room or direct chat shall broadcast real-time typing status to relevant recipients. | Low |
| REQ-F10 | History & Moderation | Users shall search message history by keyword/sender; message senders and room creators shall delete messages; anti-spam rate limiting shall enforce at most 15 messages per 10 seconds. | Medium |

### 4.2 Non-Functional Requirements

#### Product Requirements
- **REQ-P01 (Latency):** Real-time message delivery over local/broadband networks shall occur within 500 ms under 50 concurrent connections.
- **REQ-P02 (Security):** Passwords shall never be stored in plaintext; `scrypt` salted hashing and HTML escaping on rendered content shall prevent credential leakage and XSS.
- **REQ-P03 (Usability):** New users shall register and send their first message in under 60 seconds using a clean responsive web UI.
- **REQ-P04 (Reliability):** Messages and account data shall persist to disk (`store.json`) on every state change to survive server restarts.

#### Organizational Requirements
- **REQ-O01 (Tech Stack):** Backend shall use Node.js with Express and `ws`; frontend shall use vanilla HTML5, CSS3, and JavaScript without build-tool complexity.
- **REQ-O02 (Version Control):** All source code, tests, and SE documents shall be maintained in Git with structured directories.
- **REQ-O03 (Testing):** Automated verification scripts shall cover validation boundaries and end-to-end API/WebSocket flows.

#### External Requirements
- **REQ-E01 (Browser Standards):** The UI shall comply with W3C HTML5/CSS3 and RFC 6455 (WebSocket protocol).
- **REQ-E02 (Data Privacy):** User email addresses and password hashes shall not be leaked in public message payloads.

## 5. Requirement Negotiation & Conflict Resolution

| Conflict Identified | Trade-Off Discussion | Resolution |
| :--- | :--- | :--- |
| File uploads vs. 10-week schedule | Adding file uploads increases storage, validation, and security testing effort significantly. | Deferred file uploads out of scope for v1.0; prioritized text messaging reliability and search. |
| Unlimited messaging vs. spam control | Allowing unrestricted rapid sends can freeze connected browsers. | Enforced server-side rate limit of 15 messages per 10-second window per user. |
| SQL database vs. zero-config setup | Requiring PostgreSQL/MySQL setup complicates local evaluation on lab machines. | Used structured JSON file persistence (`store.json`) with clean repository abstraction. |

## 6. Requirements Validation Checklist
- **Completeness:** Every user role and core chat operation has defined inputs, outputs, and error handling.
- **Consistency:** Field limits (username 3–20, password 8–64, message 1–1000, room name 2–40) are uniform across requirements, validation code, and tests.
- **Verifiability:** Each requirement has measurable pass/fail criteria directly testable via REST API and WebSocket assertions.
- **Traceability:** Every requirement ID maps to SRS sections, UML use cases, and test cases.

## 7. Conclusion
Application-specific requirements for QuickChat were systematically gathered, categorized into functional and non-functional classes, negotiated against schedule constraints, and validated inside a complete Requirements Engineering model.
