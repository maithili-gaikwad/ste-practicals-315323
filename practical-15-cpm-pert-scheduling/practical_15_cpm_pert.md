# Practical 15: Project Scheduling Charts Using CPM and PERT

- **Course:** Software Engineering (315323)
- **Course Outcome:** CO5 — Apply project management techniques in software development
- **LLO 15.1:** Prepare project schedule using CPM/PERT technique

## 1. Aim
Decompose the **QuickChat** project into a Work Breakdown Structure (WBS), construct an Activity Network Diagram, perform **CPM (Critical Path Method)** forward/backward passes to identify the Critical Path and Slack, and apply **PERT (Program Evaluation and Review Technique)** three-point estimation for schedule risk analysis.

---

## 2. PERT Formulas
- Expected Duration: $t_e = \frac{t_o + 4t_m + t_p}{6}$
- Standard Deviation: $\sigma = \frac{t_p - t_o}{6}$
- Variance: $\sigma^2 = \left(\frac{t_p - t_o}{6}\right)^2$

## 3. WBS Activity List & PERT Estimates (in Working Days)

| ID | Activity Name | Predecessor | $t_o$ | $t_m$ | $t_p$ | $t_e$ (Days) | $\sigma$ | $\sigma^2$ |
| :---: | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| A | Problem Statement & Bounded Scope | — | 2 | 3 | 4 | 3 | 0.333 | 0.111 |
| B | Requirements Gathering & SRS Document | A | 4 | 6 | 8 | 6 | 0.667 | 0.444 |
| C | UML, DFD, E-R & Decision Table Design | B | 5 | 7 | 9 | 7 | 0.667 | 0.444 |
| D | Backend Auth, Validation & JSON Store | C | 6 | 8 | 10 | 8 | 0.667 | 0.444 |
| E | Frontend UI Layout & Auth Screens | C | 4 | 5 | 6 | 5 | 0.333 | 0.111 |
| F | Room APIs & Real-Time WebSocket Server | D | 7 | 9 | 11 | 9 | 0.667 | 0.444 |
| G | Direct Messaging, Search & Moderation | F | 4 | 6 | 8 | 6 | 0.667 | 0.444 |
| H | Frontend Chat Workspace & WS Integration | E, F | 3 | 5 | 7 | 5 | 0.667 | 0.444 |
| I | Automated SRS & Black-Box Testing | G, H | 4 | 6 | 8 | 6 | 0.667 | 0.444 |
| J | SQA Audits, Final Docs & GitHub Release | I | 3 | 5 | 7 | 5 | 0.667 | 0.444 |

---

## 4. CPM Activity Network Diagram

```mermaid
flowchart LR
    Start(("Start")) --> A["A: Scope<br/>(3d)"]
    A --> B["B: SRS<br/>(6d)"]
    B --> C["C: Design<br/>(7d)"]
    C --> D["D: Auth & Store<br/>(8d)"]
    C --> E["E: UI Auth Layout<br/>(5d)"]
    D --> F["F: Rooms & WS<br/>(9d)"]
    F --> G["G: DM & Search<br/>(6d)"]
    E --> H["H: UI WS Sync<br/>(5d)"]
    F --> H
    G --> I["I: Testing<br/>(6d)"]
    H --> I
    I --> J["J: SQA & Release<br/>(5d)"]
    J --> Finish(("End<br/>50d"))

    style A stroke:#ef4444,stroke-width:3px
    style B stroke:#ef4444,stroke-width:3px
    style C stroke:#ef4444,stroke-width:3px
    style D stroke:#ef4444,stroke-width:3px
    style F stroke:#ef4444,stroke-width:3px
    style G stroke:#ef4444,stroke-width:3px
    style I stroke:#ef4444,stroke-width:3px
    style J stroke:#ef4444,stroke-width:3px
```

---

## 5. Forward Pass, Backward Pass, and Slack Table

| ID | Duration ($t_e$) | ES | EF | LS | LF | Slack (LS - ES) | Critical? |
| :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| A | 3 | 0 | 3 | 0 | 3 | 0 | **Yes** |
| B | 6 | 3 | 9 | 3 | 9 | 0 | **Yes** |
| C | 7 | 9 | 16 | 9 | 16 | 0 | **Yes** |
| D | 8 | 16 | 24 | 16 | 24 | 0 | **Yes** |
| E | 5 | 16 | 21 | 29 | 34 | 13 | No |
| F | 9 | 24 | 33 | 24 | 33 | 0 | **Yes** |
| G | 6 | 33 | 39 | 33 | 39 | 0 | **Yes** |
| H | 5 | 33 | 38 | 34 | 39 | 1 | No |
| I | 6 | 39 | 45 | 39 | 45 | 0 | **Yes** |
| J | 5 | 45 | 50 | 45 | 50 | 0 | **Yes** |

---

## 6. Critical Path & PERT Probability Analysis
- **Critical Path:** `A → B → C → D → F → G → I → J`
- **Minimum Project Duration:** **50 working days** (10 weeks at 5 working days/week)
- **Critical Path Variance ($\sigma_{CP}^2$):**
  $$\sigma_{CP}^2 = 0.111 + 7 \times 0.444 = 3.222$$
- **Critical Path Standard Deviation ($\sigma_{CP}$):**
  $$\sigma_{CP} = \sqrt{3.222} = 1.795\text{ days}$$
- **Probability of Completing Within 52 Working Days:**
  $$Z = \frac{52 - 50}{1.795} = +1.114 \implies P(T \le 52) \approx 86.7\%$$

## 7. Programmatic Verification
Run the script to compute the entire CPM/PERT table and verify the critical path:

```bash
node cpm_pert_calculator.js
```

## 8. Conclusion
CPM identifies `A → B → C → D → F → G → I → J` as the zero-slack critical path spanning 50 working days, while non-critical tasks E (13 days float) and H (1 day float) give scheduling flexibility without delaying project delivery.
