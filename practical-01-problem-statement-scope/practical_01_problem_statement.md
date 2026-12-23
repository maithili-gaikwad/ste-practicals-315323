# Practical 01: Problem Statement and Bounded Scope of the Project

- **Course:** Software Engineering (315323)
- **Course Outcome:** CO1 — Select suitable software development process model
- **LLO 1.1:** Use software tool to write problem statement and identify scope of the project

## 1. Project Title
**QuickChat: Real-Time Online Chat Application for Group and Direct Messaging**

## 2. Background and Need
Students, project groups, and small teams frequently rely on fragmented communication channels such as email threads or heavy enterprise platforms that require complex onboarding. Email introduces high latency and scattered discussions, while large suites add unnecessary overhead for focused academic or team collaboration. There is a need for a lightweight, browser-based real-time messaging application that supports instant group channels, private 1-to-1 conversations, online presence indicators, and searchable message history without requiring native installation.

## 3. Problem Statement
> Design and develop a lightweight, responsive, browser-based Online Chat Application (**QuickChat**) that enables registered users to authenticate securely, create and participate in public or private chat channels, exchange direct 1-to-1 messages in real time over WebSockets, view live user presence and typing indicators, search message history, and moderate messages under defined access rules.

## 4. Project Objectives
1. Provide secure user registration, login, session management, and brute-force lockout protection.
2. Enable instant, low-latency message delivery in group rooms and direct conversations using WebSockets and REST APIs.
3. Allow users to create public and private channels, join or leave rooms, and invite specific users to private channels.
4. Track and display real-time presence states (`online`, `away`, `busy`, `offline`) and live typing indicators.
5. Persist chat history cleanly with full-text message search and authorized message deletion.
6. Apply systematic software engineering practices including SRS documentation, UML/DFD modeling, cost estimation, scheduling, testing, and SQA.

## 5. Bounded Scope of the Project

### 5.1 In-Scope
| Module | Scope Description |
| :--- | :--- |
| User Authentication | Account registration, login via username or email, scrypt password hashing, bearer session tokens, logout, and 15-minute lockout after 5 consecutive failed logins. |
| Presence & Profile | Live status switching (`online`, `away`, `busy`, `offline`) broadcast to connected users. |
| Channel Management | Default public channels (`#general`, `#projects`), creating public/private channels, joining/leaving public rooms, and creator-only invitations for private rooms. |
| Real-Time Messaging | Group room messaging and 1-to-1 direct messaging with instant WebSocket delivery and typing indicators. |
| Message Management | Message length validation (1–1000 characters), rate limiting (max 15 messages per 10 seconds), message history search, and message deletion by sender or room creator. |
| Storage & Deployment | Local JSON file persistence (`data/store.json`) running on Node.js and Express with a responsive HTML5/CSS3/JS frontend. |

### 5.2 Out-of-Scope
- Voice and video calling (WebRTC audio/video streams)
- File, image, or multimedia attachment uploads
- End-to-end asymmetric key encryption (E2EE)
- Native Android/iOS mobile applications and push notifications
- Third-party OAuth / Single Sign-On (Google, GitHub login)
- Distributed multi-node clustering or external cloud database migration

## 6. Stakeholders and Target Users
- **Guest User:** Unauthenticated visitor who can view the sign-in and registration interface.
- **Registered User:** Authenticated participant who can join public channels, send room/direct messages, search messages, update presence, and delete own messages.
- **Room Creator (Admin):** User who created a specific channel and holds permission to invite members to private channels and delete inappropriate messages in that channel.
- **Developer / Maintainer:** Responsible for system maintenance, testing, and quality assurance.

## 7. Constraints and Assumptions
- **Technical Constraints:** Built with Node.js (Express + `ws`) on the backend and standard HTML/CSS/JavaScript on the frontend; supports modern evergreen web browsers.
- **Schedule Constraint:** Completed within a single academic semester (10 weeks).
- **Assumptions:** Users have an active internet or local network connection and a JavaScript-enabled web browser supporting the WebSocket protocol.

## 8. Conclusion
The problem statement and clearly bounded scope for **QuickChat** establish unambiguous functional boundaries, prevent scope creep, and serve as the baseline for process model selection, requirement engineering, design, estimation, and testing in subsequent practicals.
