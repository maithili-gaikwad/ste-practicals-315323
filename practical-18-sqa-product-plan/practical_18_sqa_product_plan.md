# Practical 18: Software Quality Assurance (SQA) Plan — Quality of Product

- **Course:** Software Engineering (315323)
- **Course Outcome:** CO6 — Use quality assurance principles in software development
- **LLO 18.1:** Prepare SQA plan to ensure quality product

## 1. Aim
Prepare a **Product-Focused Software Quality Assurance (SQA) Plan** for **QuickChat (Online Chat Application)** that defines, measures, and verifies product quality attributes based on **ISO/IEC 25010** and **McCall's Software Quality Factors**.

---

## 2. Product Quality Attributes Matrix (ISO/IEC 25010 & McCall's Model)

| Quality Attribute | Definition for QuickChat | Verification Mechanism | Target Threshold | Measured Result |
| :--- | :--- | :--- | :---: | :---: |
| **Functional Suitability / Correctness** | Accurate execution of auth, rooms, DMs, search, delete, and live WebSocket push per SRS FR-1..FR-10 | Automated SRS Test Suite (`npm test`) | 100% pass rate | **100% Pass** |
| **Reliability** | Zero unhandled server crashes; safe recovery if `store.json` is missing or corrupted | Restart persistence test & corrupted-file fallback test | 0 crash defects | **0 Crashes** |
| **Performance Efficiency** | Low-latency REST responses and instant WebSocket broadcasts | Local HTTP & WS round-trip timing in test suite | REST < 200 ms; WS < 500 ms | **< 25 ms local** |
| **Security / Integrity** | Salted `scrypt` password hashing, lockout after 5 failed attempts, RBAC for private rooms/deletion, XSS escaping, rate limiting | Security test cases (TC-SRS-05, 10, 16, 18; TC-BB-24, 25) | 0 High/Critical vulnerabilities | **All Controls Verified** |
| **Usability** | Clear tabbed auth UI, intuitive channels/DMs sidebar, live presence dots, instant inline error messages | Manual UI walkthrough on desktop & narrow mobile view | First message in < 60s | **Verified (< 30s)** |
| **Maintainability** | Clear modular decomposition (`validation.js`, `store.js`, `server.js`, `public/`) with isolated test harness | Static code review & coupling inspection | Clean separation of concerns | **4 Focused Modules** |
| **Portability** | Runs cleanly across Windows, Linux, and macOS with standard Node.js | Cross-platform path handling (`path.join`, `os.tmpdir`) | Zero OS-hardcoded paths | **100% Portable** |

---

## 3. Defect Severity Classification & Release Criteria

| Severity | Description | Examples | Release Gate |
| :--- | :--- | :--- | :---: |
| **S1 – Critical** | Security bypass, server crash, data loss, broken auth | Private room readable by uninvited user; plaintext password | **0 Allowed** |
| **S2 – Major** | Core chat feature broken without workaround | WebSocket push fails; message search broken | **0 Allowed** |
| **S3 – Minor** | Non-blocking UI alignment or wording issue | Minor spacing mismatch on small screens | $\le 2$ Allowed |
| **S4 – Trivial** | Cosmetic enhancement suggestion | Alternate color theme preference | Deferred to v2.0 |

---

## 4. Product Verification & Validation Plan

1. **Unit Verification:**
   - Validate all input boundary rules in `src/validation.js` (username 3–20, password 8–64, room name 2–40, message 1–1000).
   - Verify password hashing (`hashPassword`, `verifyPassword`) and decision table rules.
2. **Integration Verification:**
   - Spin up ephemeral Express + WebSocket instance using isolated temp storage.
   - Verify REST API + WebSocket real-time synchronization across two concurrent users (`alice_01`, `bob_02`).
3. **Security & Abuse Validation:**
   - Confirm 401 on missing/invalid bearer token and WS close code `4001`.
   - Confirm 423 lockout after 5 wrong login attempts.
   - Confirm 403 on unauthorized private room join and message deletion.
   - Confirm 429 on exceeding 15 messages in 10 seconds.
4. **System / Usability Validation:**
   - Verify browser login, channel creation, real-time messaging, typing indicator, message search, status switching, and logout.

---

## 5. Product Quality Audit Summary (Release v1.0)

| Check Area | Evidence | Status |
| :--- | :--- | :---: |
| Functional Completeness | All 10 SRS functional requirements implemented & tested | **Approved** |
| Black-Box Boundary Coverage | 25 ECP/BVA/State/Security cases validated | **Approved** |
| Security Controls | `scrypt` hashing, lockout, RBAC, XSS escaping, rate limit active | **Approved** |
| Code Hygiene | Modular JS/HTML/CSS, zero syntax errors, clean `package.json` | **Approved** |
| Final Release Sign-off | Zero S1/S2 defects open; `npm test` passes 100% | **Ready for Release** |

## 6. Conclusion
The product-level SQA plan establishes measurable ISO/IEC 25010 quality benchmarks and release gates, confirming that **QuickChat v1.0** satisfies correctness, security, reliability, performance, and maintainability requirements.
