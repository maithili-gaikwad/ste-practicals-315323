# Practical 11: Black-Box Testing Test Cases

- **Course:** Software Engineering (315323)
- **Course Outcome:** CO3 — Construct different Software design models
- **LLO 11.1:** Write test cases for Blackbox testing

## 1. Aim
Design Black-Box test cases for **QuickChat** without referencing internal implementation logic, applying **Equivalence Class Partitioning (ECP)**, **Boundary Value Analysis (BVA)**, **Error Guessing**, and **State Transition Testing**.

---

## 2. Equivalence Class Partitioning (ECP) & Boundary Value Analysis (BVA)

### 2.1 Username Field (`3` to `20` chars, `[a-zA-Z0-9_]`)
- **Valid Equivalence Class:** Length `3..20`, only alphanumeric and underscore
- **Invalid Classes:** Length `< 3`, Length `> 20`, contains spaces or special characters (`@`, `!`, `-`)
- **Boundary Values Tested:** `2`, `3`, `4`, `19`, `20`, `21` characters

| TC ID | Technique | Test Input | Length | Expected Output | Status |
| :--- | :--- | :--- | :---: | :--- | :---: |
| TC-BB-01 | BVA (Min - 1) | `"ab"` | 2 | Invalid (`400`: must be 3–20 chars) | Pass |
| TC-BB-02 | BVA (Min) | `"abc"` | 3 | Valid | Pass |
| TC-BB-03 | BVA (Max) | `"user_name_1234567890"` | 20 | Valid | Pass |
| TC-BB-04 | BVA (Max + 1) | `"user_name_12345678901"` | 21 | Invalid (`400`: must be 3–20 chars) | Pass |
| TC-BB-05 | ECP (Invalid Chars) | `"bad user!"` | 9 | Invalid (`400`: invalid characters) | Pass |

### 2.2 Password Field (`8` to `64` chars, at least 1 letter & 1 digit)
- **Boundary Values Tested:** `7`, `8`, `64`, `65` characters

| TC ID | Technique | Test Input | Length | Expected Output | Status |
| :--- | :--- | :--- | :---: | :--- | :---: |
| TC-BB-06 | BVA (Min - 1) | `"Pass123"` | 7 | Invalid (`400`: must be 8–64 chars) | Pass |
| TC-BB-07 | BVA (Min) | `"Pass1234"` | 8 | Valid | Pass |
| TC-BB-08 | ECP (Letters Only) | `"abcdefgh"` | 8 | Invalid (`400`: needs letter & number) | Pass |
| TC-BB-09 | ECP (Digits Only) | `"12345678"` | 8 | Invalid (`400`: needs letter & number) | Pass |
| TC-BB-10 | BVA (Max) | `63 × 'a' + '1'` | 64 | Valid | Pass |
| TC-BB-11 | BVA (Max + 1) | `64 × 'a' + '1'` | 65 | Invalid (`400`: must be 8–64 chars) | Pass |

### 2.3 Message Content (`1` to `1000` trimmed chars)
- **Boundary Values Tested:** `0`, whitespace-only, `1`, `1000`, `1001` characters

| TC ID | Technique | Test Input | Length | Expected Output | Status |
| :--- | :--- | :--- | :---: | :--- | :---: |
| TC-BB-12 | BVA (Min - 1) | `""` | 0 | Invalid (`400`: Message cannot be empty) | Pass |
| TC-BB-13 | Error Guessing | `"     "` | 5 (0 trimmed) | Invalid (`400`: Message cannot be empty) | Pass |
| TC-BB-14 | BVA (Min) | `"A"` | 1 | Valid (`201`) | Pass |
| TC-BB-15 | BVA (Max) | `1000 × 'x'` | 1000 | Valid (`201`) | Pass |
| TC-BB-16 | BVA (Max + 1) | `1001 × 'x'` | 1001 | Invalid (`400`: cannot exceed 1000 chars) | Pass |

### 2.4 Room Name (`2` to `40` chars, `[a-zA-Z0-9 _-]`)
- **Boundary Values Tested:** `1`, `2`, `40`, `41` characters

| TC ID | Technique | Test Input | Length | Expected Output | Status |
| :--- | :--- | :--- | :---: | :--- | :---: |
| TC-BB-17 | BVA (Min - 1) | `"a"` | 1 | Invalid (`400`: must be 2–40 chars) | Pass |
| TC-BB-18 | BVA (Min) | `"qa"` | 2 | Valid | Pass |
| TC-BB-19 | BVA (Max) | `40 × 'r'` | 40 | Valid | Pass |
| TC-BB-20 | BVA (Max + 1) | `41 × 'r'` | 41 | Invalid (`400`: must be 2–40 chars) | Pass |
| TC-BB-21 | ECP (Invalid Chars) | `"room@invalid!"` | 13 | Invalid (`400`: invalid characters) | Pass |

---

## 3. State Transition & Security Error Guessing Cases

| TC ID | Technique | Scenario / Input | Expected Result | Status |
| :--- | :--- | :--- | :--- | :---: |
| TC-BB-22 | State Transition | 4 failed logins → 1 valid login | Login succeeds (`200`) and failure counter resets | Pass |
| TC-BB-23 | State Transition | 5 failed logins → 1 valid login within 15 min | Account locked (`423`) even with valid password | Pass |
| TC-BB-24 | Error Guessing (XSS) | Send `<script>alert(1)</script>` as message | Stored as plain text and rendered safely via `textContent` / HTML escaping without script execution | Pass |
| TC-BB-25 | Rate Limiting BVA | Send 15 messages within 10s, then 16th message | Messages 1–15 return `201`; 16th returns `429 Rate limit exceeded` | Pass |

## 4. Conclusion
Applying ECP, BVA, State Transition, and Error Guessing uncovered boundary constraints across all QuickChat input domains. All 25 black-box test cases are recorded in `blackbox_test_cases.csv` and verified programmatically in `microproject-online-chat-application/tests/chat.test.js`.
