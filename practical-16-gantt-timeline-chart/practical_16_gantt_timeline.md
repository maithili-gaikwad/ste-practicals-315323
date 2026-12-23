# Practical 16: Project Progress Tracking Using Timeline & Gantt Charts

- **Course:** Software Engineering (315323)
- **Course Outcome:** CO5 — Apply project management techniques in software development
- **LLO 16.1:** Monitor the progress of project using timeline/Gantt chart

## 1. Aim
Construct a **Gantt Chart** and **Milestone Timeline** to plan and track the 10-week development of **QuickChat (Online Chat Application)**, and evaluate schedule and budget health using **Earned Value Analysis (EVA)**.

---

## 2. Project Gantt Chart (10-Week Schedule)

```mermaid
gantt
    title QuickChat Online Chat Application - 10-Week Project Schedule
    dateFormat YYYY-MM-DD
    axisFormat %b %d

    section Phase 1: Inception & Requirements
    A. Problem Statement & Scope           :done,    a1, 2026-07-06, 3d
    B. Requirements Gathering & SRS        :done,    a2, after a1, 6d
    Milestone 1 - SRS Approved             :milestone, m1, after a2, 0d

    section Phase 2: Architecture & Design
    C. UML, DFD, E-R & Decision Tables     :done,    a3, after a2, 7d
    Milestone 2 - Design Freeze            :milestone, m2, after a3, 0d

    section Phase 3: Core Implementation
    D. Backend Auth, Validation & Store    :done,    a4, after a3, 8d
    E. Frontend UI Layout & Auth Screens   :done,    a5, after a3, 5d
    F. Room APIs & WebSocket Server        :done,    a6, after a4, 9d
    G. Direct Messaging, Search & Delete   :done,    a7, after a6, 6d
    H. Frontend Workspace & WS Integration :done,    a8, after a6, 5d
    Milestone 3 - Feature Complete         :milestone, m3, after a7, 0d

    section Phase 4: Verification & Release
    I. SRS & Black-Box Automated Testing   :done,    a9, after a7, 6d
    J. SQA Audits, Docs & GitHub Release   :done,    a10, after a9, 5d
    Milestone 4 - Final Release v1.0       :milestone, m4, after a10, 0d
```

---

## 3. Timeline & Milestone Tracking Table

| Milestone ID | Milestone Name | Planned Completion | Actual Completion | Deliverable Verified | Status |
| :---: | :--- | :---: | :---: | :--- | :---: |
| M1 | Requirements & SRS Approved | End of Week 2 | End of Week 2 | `practical_01` – `practical_04` | Completed |
| M2 | System Design Freeze | Mid Week 4 | Mid Week 4 | `practical_05` – `practical_09` | Completed |
| M3 | Working Chat Application | End of Week 8 | End of Week 8 | Express API + WebSocket + Web UI | Completed |
| M4 | Testing, SQA & Final Release | End of Week 10 | End of Week 10 | Automated test suite + Practicals 10–18 | Completed |

---

## 4. Earned Value Analysis (EVA) — Status Check at End of Week 8

Assume a total planned budget (BAC) of **₹1,60,000** across 10 weeks (10 activities).

| Activity | Planned Value (PV) | % Planned (Wk 8) | % Actual (Wk 8) | Earned Value (EV) | Actual Cost (AC) |
| :--- | :---: | :---: | :---: | :---: | :---: |
| A. Scope | ₹8,000 | 100% | 100% | ₹8,000 | ₹7,500 |
| B. SRS | ₹16,000 | 100% | 100% | ₹16,000 | ₹15,500 |
| C. Design | ₹18,000 | 100% | 100% | ₹18,000 | ₹18,500 |
| D. Auth & Store | ₹22,000 | 100% | 100% | ₹22,000 | ₹21,000 |
| E. UI Layout | ₹12,000 | 100% | 100% | ₹12,000 | ₹11,500 |
| F. Rooms & WS | ₹26,000 | 100% | 100% | ₹26,000 | ₹27,000 |
| G. DM & Search | ₹16,000 | 100% | 100% | ₹16,000 | ₹15,000 |
| H. UI WS Sync | ₹14,000 | 100% | 100% | ₹14,000 | ₹13,500 |
| I. Testing | ₹16,000 | 0% | 25% | ₹4,000 | ₹3,500 |
| J. SQA & Release | ₹12,000 | 0% | 0% | ₹0 | ₹0 |
| **Totals (Week 8)** | **₹1,32,000 (PV to date)** | | | **₹1,36,000** | **₹1,33,000** |

### EVA Metrics Calculation
- **Schedule Variance (SV):** $\text{SV} = \text{EV} - \text{PV} = 1,36,000 - 1,32,000 = +₹4,000$ (Ahead of schedule)
- **Schedule Performance Index (SPI):** $\text{SPI} = \frac{\text{EV}}{\text{PV}} = \frac{1,36,000}{1,32,000} = 1.03$ ($> 1.0$, favorable)
- **Cost Variance (CV):** $\text{CV} = \text{EV} - \text{AC} = 1,36,000 - 1,33,000 = +₹3,000$ (Under budget)
- **Cost Performance Index (CPI):** $\text{CPI} = \frac{\text{EV}}{\text{AC}} = \frac{1,36,000}{1,33,000} = 1.02$ ($> 1.0$, favorable)
- **Estimate at Completion (EAC):** $\text{EAC} = \frac{\text{BAC}}{\text{CPI}} = \frac{1,60,000}{1.02} \approx ₹1,56,863$

## 5. Conclusion
The Gantt chart makes task concurrency (D/E and G/H) and milestone checkpoints visually explicit, while Earned Value Analysis confirms that QuickChat stayed slightly ahead of schedule (SPI = 1.03) and within budget (CPI = 1.02).
