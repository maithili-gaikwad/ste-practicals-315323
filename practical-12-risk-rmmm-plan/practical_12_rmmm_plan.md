# Practical 12: Risk Identification and RMMM Plan

- **Course:** Software Engineering (315323)
- **Course Outcome:** CO4 — Apply different planning and cost estimation techniques for a software product
- **LLO 12.1:** Identify risk involved in the project
- **LLO 12.2:** Prepare RMMM Plan

## 1. Aim
Identify Project, Technical, and Security/Operational risks for **QuickChat (Online Chat Application)**, quantify Risk Exposure, and formulate a complete **Risk Mitigation, Monitoring, and Management (RMMM)** Plan.

---

## 2. Risk Identification and Assessment Table

Impact Scale: `1` = Catastrophic, `2` = Critical, `3` = Marginal, `4` = Negligible (for numeric exposure ranking, Cost Impact Weight `10 = Catastrophic`, `8 = Critical`, `5 = Marginal`, `2 = Negligible`; Risk Exposure $R_E = P \times I$).

| Risk ID | Risk Description | Category | Probability ($P$) | Impact Level | Impact Weight ($I$) | Risk Exposure ($R_E$) | Priority |
| :--- | :--- | :--- | :---: | :---: | :---: | :---: | :---: |
| RSK-01 | Unauthorized access to private chat rooms or message deletion | Security / Tech | 0.40 | Catastrophic (1) | 10 | **4.00** | High |
| RSK-02 | Cross-Site Scripting (XSS) injection via chat message content | Security / Tech | 0.40 | Catastrophic (1) | 10 | **4.00** | High |
| RSK-03 | WebSocket disconnection / stale client state causing missed messages | Technical | 0.50 | Critical (2) | 8 | **4.00** | High |
| RSK-04 | Message flooding / spam overwhelming server or connected clients | Operational | 0.45 | Critical (2) | 8 | **3.60** | High |
| RSK-05 | JSON storage file (`store.json`) corruption during concurrent writes | Technical | 0.35 | Critical (2) | 8 | **2.80** | Medium |
| RSK-06 | Brute-force credential guessing against user login endpoint | Security | 0.35 | Critical (2) | 8 | **2.80** | Medium |
| RSK-07 | Scope creep (requests for video calling or file attachments mid-semester) | Project | 0.50 | Marginal (3) | 5 | **2.50** | Medium |
| RSK-08 | Schedule slippage during integration and final testing week | Project | 0.40 | Marginal (3) | 5 | **2.00** | Medium |
| RSK-09 | Cross-browser CSS layout breakage on narrow mobile viewports | Technical | 0.30 | Marginal (3) | 5 | **1.50** | Low |
| RSK-10 | Node.js dependency version mismatch across lab machines | Operational | 0.25 | Negligible (4) | 2 | **0.50** | Low |

**Risk Cut-off Line:** All risks with $R_E \ge 2.50$ (RSK-01 through RSK-07) are actively tracked in the RMMM plan.

---

## 3. RMMM (Risk Mitigation, Monitoring, and Management) Plan

### RSK-01: Unauthorized Access to Private Rooms / Message Deletion
- **Mitigation:** Enforce server-side authorization checks in `ChatStore` (`createdBy`, `members.includes(userId)`, `senderId === requesterId`) on every API route—never rely solely on frontend UI hiding.
- **Monitoring:** Run automated negative authorization tests (`403` assertions) on every commit via `npm test`.
- **Management (Contingency):** Immediately revoke compromised bearer tokens, patch failing guard conditions, and audit `store.json` membership lists.

### RSK-02: Cross-Site Scripting (XSS) Injection via Chat Messages
- **Mitigation:** Render message bodies strictly via `textContent` and escape all dynamic HTML strings (`escapeHtml`) for room names and usernames in `public/app.js`.
- **Monitoring:** Include `<script>alert(1)</script>` payload checks in Black-Box testing (TC-BB-24) and code review checklists.
- **Management (Contingency):** Sanitize persisted message records and push an immediate hotfix replacing unsafe DOM sinks.

### RSK-03: WebSocket Disconnection / Stale Client State
- **Mitigation:** Persist every message via REST `POST` before broadcasting over WebSocket; deduplicate incoming WS messages by `message.id` on the client and allow instant reload from REST history (`GET /api/.../messages`).
- **Monitoring:** Track WebSocket `close` events and verify delivery latency in automated `ws` integration tests.
- **Management (Contingency):** Trigger client reconnect/re-fetch of active channel history on socket reconnection.

### RSK-04: Message Flooding / Spam
- **Mitigation:** Implement per-user sliding-window rate limiting (`15 messages / 10 seconds`) returning HTTP `429` and enforce `100 KB` Express JSON body size limit plus `1000`-character message cap.
- **Monitoring:** Log `429` rejections and verify rate-limit threshold in Black-Box testing.
- **Management (Contingency):** Tighten sliding window threshold temporarily and enable room creator deletion of spam bursts.

### RSK-05: JSON Storage Corruption on Write Failure
- **Mitigation:** Encapsulate file persistence in `ChatStore.save()` with defensive `try/catch` parsing in `load()` and clean fallback initialization.
- **Monitoring:** Maintain periodic backups of `data/store.json` during testing and verify valid JSON after restarts.
- **Management (Contingency):** Restore from last clean backup or migrate `ChatStore` implementation to SQLite without changing REST/WS routes.

### RSK-06: Brute-Force Login Attacks
- **Mitigation:** Hash passwords using salted `crypto.scryptSync` with `crypto.timingSafeEqual`, and lock accounts for 15 minutes (`HTTP 423`) after 5 consecutive failed logins.
- **Monitoring:** Monitor `failedAttempts` counters and test lockout transitions in `tests/chat.test.js`.
- **Management (Contingency):** Extend lockout duration or force password reset for affected accounts.

### RSK-07: Scope Creep
- **Mitigation:** Maintain strict adherence to the bounded scope defined in Practical 01 and freeze requirements after Sprint 0 SRS sign-off.
- **Monitoring:** Review any newly requested feature against Sprint Backlog capacity during Sprint Planning.
- **Management (Contingency):** Move non-essential requests (e.g., voice/video, attachments) to a v2.0 backlog rather than delaying v1.0 release.

---

## 4. Risk Information Sheet (Sample — RSK-03)

| Field | Details |
| :--- | :--- |
| **Risk ID** | RSK-03 |
| **Date Identified** | Week 2 |
| **Probability / Impact** | 50% / Critical |
| **Description** | Intermittent network drops disconnect WebSockets, causing users to miss real-time chat messages. |
| **Refinement / Context** | Real-time broadcasts are transient; if a socket drops before broadcast, the frame is not received. |
| **Mitigation** | Dual REST + WebSocket architecture: all messages persist via HTTP POST first, then broadcast; client deduplicates by message ID. |
| **Monitoring Trigger** | Client receives WebSocket `close` event or message count mismatch between tabs. |
| **Contingency Owner** | Backend & Frontend Developer |

## 5. Conclusion
Proactively quantifying risks and embedding concrete mitigation controls directly into QuickChat's code (lockout, rate limiting, `textContent` rendering, server-side RBAC, and REST-backed persistence) minimizes both technical failure probability and project delivery risk.
