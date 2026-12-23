# Practical 02: Selection of Software Process Model, Activities, and Task Set

- **Course:** Software Engineering (315323)
- **Course Outcome:** CO1 — Select suitable software development process model
- **LLO 2.1:** Use appropriate process model and activities related to project

## 1. Aim
Evaluate standard software development process models and select the most suitable model for **QuickChat (Online Chat Application)**, defining its framework activities, engineering tasks, milestones, and deliverables.

## 2. Evaluation of Candidate Process Models

| Criterion | Waterfall Model | Prototyping Model | Spiral Model | Agile Scrum Model |
| :--- | :--- | :--- | :--- | :--- |
| Requirement Flexibility | Low (frozen upfront) | High | High | High (backlog-driven) |
| Risk Handling | Late discovery | Moderate | Very High (explicit per loop) | Continuous per sprint |
| Working Software Delivery | End of project only | Early throwaway/evolving UI | Iterative releases | Every 2-week sprint |
| Suitability for Small Team | Moderate | Good | Overly complex / costly | Excellent |
| Real-Time UI Feedback | Delayed | Fast | Moderate | Fast and continuous |

## 3. Selected Process Model: Agile Scrum (Iterative & Incremental)
**Agile Scrum** is selected for developing QuickChat because:
1. **Incremental feature delivery:** Core authentication, room messaging, direct messaging, WebSocket events, and search/moderation can be delivered and tested in discrete, working increments.
2. **Early validation of real-time UX:** Interactive chat features (typing indicators, live presence, responsive layout) benefit from early testing and rapid refinement.
3. **Continuous risk reduction:** Technical risks such as WebSocket state synchronization and rate-limiting bugs are surfaced in early sprints rather than at final integration.
4. **Clear semester alignment:** Four 2-week sprints plus 2 weeks for inception/documentation and final SQA fit cleanly into a 10-week schedule.

```mermaid
flowchart LR
    PB["Product Backlog"] --> SP["Sprint Planning"]
    SP --> SB["Sprint Backlog"]
    SB --> DEV["Sprint Execution (2 Weeks)<br/>Design, Code, Test"]
    DEV --> DS["Daily Stand-up / Check-in"]
    DS --> DEV
    DEV --> INC["Working Increment"]
    INC --> REV["Sprint Review"]
    REV --> RET["Sprint Retrospective"]
    RET --> PB
```

## 4. Generic Framework Activities and Task Set

### Activity 1: Communication (Inception & Elicitation)
- Define problem statement and bounded scope
- Identify user roles (Guest, Registered User, Room Creator)
- Elicit functional and non-functional requirements
- Draft initial Product Backlog with prioritized user stories

### Activity 2: Planning
- Estimate size (Function Points) and effort/cost (COCOMO)
- Identify technical and schedule risks (RMMM Plan)
- Build WBS, CPM/PERT schedule, and Gantt timeline
- Assign sprint goals and Definition of Done (DoD)

### Activity 3: Modeling (Analysis & Design)
- Prepare IEEE 830 Software Requirements Specification (SRS)
- Construct Use-Case diagrams and specifications
- Create Activity diagrams, DFDs (Level 0, 1, 2), and E-R diagram
- Design Class, Sequence, State Transition diagrams, and Decision Tables

### Activity 4: Construction (Coding & Testing)
- **Sprint 1:** Project scaffolding, validation utilities, JSON store, user registration/login/lockout
- **Sprint 2:** Public & private rooms, join/leave/invite APIs, room messaging & persistence
- **Sprint 3:** WebSocket real-time hub, 1-to-1 direct messaging, presence status, typing indicators
- **Sprint 4:** Message search, message deletion, rate limiting, responsive UI polish, automated tests

### Activity 5: Deployment & Quality Assurance
- Execute SRS validation tests and Black-Box ECP/BVA test suite
- Perform SQA process and product audits
- Package source code, documentation, and practical artifacts into version control (Git/GitHub)

## 5. Sprint Backlog Overview

| Sprint | Duration | Key Deliverables | Milestone |
| :--- | :--- | :--- | :--- |
| Sprint 0 | Weeks 1–2 | Problem statement, RE model, SRS, UML/DFD designs | M1: Design Freeze |
| Sprint 1 | Weeks 3–4 | Auth APIs, password hashing, lockout, validation module | M2: Auth Working |
| Sprint 2 | Weeks 5–6 | Room management, room chat APIs, persistent JSON store | M3: Group Chat Ready |
| Sprint 3 | Weeks 7–8 | WebSocket server, direct messages, live presence, typing indicator, Web UI | M4: Full Real-Time App |
| Sprint 4 | Weeks 9–10 | Search, delete moderation, rate limiting, automated tests, SQA sign-off | M5: Final Release |

## 6. Conclusion
Adopting **Agile Scrum** with a structured five-activity software engineering framework ensures disciplined documentation while delivering testable, working increments of QuickChat at the end of every sprint.
