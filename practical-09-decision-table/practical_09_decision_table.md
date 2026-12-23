# Practical 09: Decision Tables for QuickChat

- **Course:** Software Engineering (315323)
- **Course Outcome:** CO3 — Construct different Software design models
- **LLO 9.1:** Prepare decision table for the project

## 1. Aim
Design complete and reduced Decision Tables capturing complex conditional business logic in **QuickChat**—specifically (1) Room Access & Message Moderation Permissions, and (2) User Login & Account Lockout Logic—and verify them programmatically using `decision_table_validator.js`.

---

## 2. Decision Table 1: Room Access & Message Deletion Permissions

### Conditions
- **C1:** User is Authenticated (`Y` / `N`)
- **C2:** Room Type is Private (`Y` = Private, `N` = Public)
- **C3:** User is a Member of the Room (`Y` / `N`)
- **C4:** User is the Room Creator (`Y` / `N`)
- **C5:** User is the Message Sender (`Y` / `N`)

### Actions
- **A1:** Reject with HTTP `401 Unauthorized`
- **A2:** Reject with HTTP `403 Forbidden`
- **A3:** Allow Viewing Room Messages
- **A4:** Allow Sending Room Messages
- **A5:** Allow Inviting Users to Room
- **A6:** Allow Deleting Target Message

### Reduced Decision Table (Consolidated Rules)

| Conditions / Actions | R1 | R2 | R3 | R4 | R5 | R6 | R7 | R8 |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **C1: Authenticated** | N | Y | Y | Y | Y | Y | Y | Y |
| **C2: Private Room** | - | N | N | N | N | Y | Y | Y |
| **C3: Room Member** | - | N | Y | Y | Y | N | Y | Y |
| **C4: Room Creator** | - | - | N | N | Y | N | N | Y |
| **C5: Message Sender** | - | - | N | Y | - | - | Y | - |
| **A1: Return 401 Unauthorized** | X | | | | | | | |
| **A2: Return 403 on Restricted Ops** | | X (send/del) | X (del/inv) | X (inv) | | X (all) | X (inv) | |
| **A3: View Room Messages** | | X | X | X | X | | X | X |
| **A4: Send Room Messages** | | | X | X | X | | X | X |
| **A5: Invite Users to Private Room** | | | | | | | | X |
| **A6: Delete Message** | | | | X | X | | X | X |

---

## 3. Decision Table 2: User Login & Brute-Force Lockout Policy

### Conditions
- **C1:** Account Exists (`Y` / `N`)
- **C2:** Account Currently Locked (`Y` / `N`)
- **C3:** Password Matches Stored Hash (`Y` / `N`)
- **C4:** Failed Attempts After Increment `>= 5` (`Y` / `N`)

### Actions
- **A1:** Return HTTP `401 Invalid Credentials`
- **A2:** Return HTTP `423 Account Temporarily Locked`
- **A3:** Increment `failedAttempts` Counter
- **A4:** Set `lockedUntil = now + 15 minutes`
- **A5:** Reset `failedAttempts = 0`, Set Status `online`, Issue Bearer Token (`200 OK`)

### Complete Decision Table

| Conditions / Actions | R1 | R2 | R3 | R4 | R5 |
| :--- | :---: | :---: | :---: | :---: | :---: |
| **C1: Account Exists** | N | Y | Y | Y | Y |
| **C2: Account Locked** | - | Y | N | N | N |
| **C3: Password Valid** | - | - | Y | N | N |
| **C4: New Failed Count >= 5** | - | - | - | N | Y |
| **A1: Return 401 Invalid Credentials** | X | | | X | X |
| **A2: Return 423 Account Locked** | | X | | | |
| **A3: Increment Failed Counter** | | | | X | X |
| **A4: Lock Account for 15 Minutes** | | | | | X |
| **A5: Login Success (200 OK + Token)** | | | X | | |

---

## 4. Programmatic Verification
Run the accompanying script to evaluate all rules in both decision tables:

```bash
node decision_table_validator.js
```

## 5. Conclusion
Decision tables eliminate ambiguity in QuickChat's security, authorization, and lockout logic, ensuring every condition combination maps deterministically to HTTP status codes and system actions.
