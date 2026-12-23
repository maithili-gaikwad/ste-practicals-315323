# Practical 06: Activity Diagrams for Software Development and Application Workflows

- **Course:** Software Engineering (315323)
- **Course Outcome:** CO3 — Construct different Software design models
- **LLO 6.1:** Design activity diagram for the project

## 1. Aim
Draw Activity Diagrams to represent the control flow from one activity to another for (a) the overall **Software Development Lifecycle** of QuickChat, (b) **User Authentication & Lockout**, and (c) **Real-Time Message Sending & Delivery**.

## 2. Activity Diagram 1: Software Development Workflow

```mermaid
flowchart TD
    Start((Start)) --> A1["Define Problem Statement & Scope"]
    A1 --> A2["Select Agile Scrum Process Model"]
    A2 --> A3["Gather Requirements & Prepare SRS"]
    A3 --> A4["Design UML, DFD, E-R & Decision Tables"]
    A4 --> A5["Estimate Size (FP), Cost (COCOMO) & Schedule (CPM/Gantt)"]
    A5 --> Fork1[["Start Sprint Iteration"]]

    Fork1 --> B1["Implement Backend APIs & WebSocket Hub"]
    Fork1 --> B2["Implement Responsive Frontend UI"]

    B1 --> Join1[["Integrate Modules"]]
    B2 --> Join1

    Join1 --> T1["Execute SRS & Black-Box Tests"]
    T1 --> D1{"All Tests Pass?"}
    D1 -->|No| Fix["Log Defect & Fix Code"]
    Fix --> T1
    D1 -->|Yes| SQA["Conduct SQA Process & Product Audit"]
    SQA --> D2{"More Sprints Remaining?"}
    D2 -->|Yes| Fork1
    D2 -->|No| Deploy["Publish Final Repository & Release v1.0"]
    Deploy --> End(((End)))
```

## 3. Activity Diagram 2: User Registration and Login Flow

```mermaid
flowchart TD
    Start((Start)) --> Choice{"New User?"}
    Choice -->|Yes| RegInput["Enter Username, Display Name, Email, Password"]
    RegInput --> ValReg{"Inputs Valid & Unique?"}
    ValReg -->|No| RegErr["Show Validation / Conflict Error"]
    RegErr --> RegInput
    ValReg -->|Yes| CreateUser["Hash Password (scrypt) & Save User"]
    CreateUser --> AutoJoin["Auto-Join Default Public Channels"]
    AutoJoin --> IssueToken["Generate Bearer Session Token"]

    Choice -->|No| LogInput["Enter Username/Email & Password"]
    LogInput --> CheckLock{"Account Locked?"}
    CheckLock -->|Yes| LockErr["Return 423 Account Locked"]
    LockErr --> End1(((End)))
    CheckLock -->|No| VerifyPwd{"Password Hash Matches?"}
    VerifyPwd -->|No| IncFail["Increment Failed Attempts"]
    IncFail --> MaxFail{"Attempts >= 5?"}
    MaxFail -->|Yes| LockAcc["Set 15-Min Lockout Timer"]
    LockAcc --> AuthErr["Return 401 Invalid Credentials"]
    MaxFail -->|No| AuthErr
    AuthErr --> LogInput
    VerifyPwd -->|Yes| ResetFail["Reset Failed Attempts & Set Status Online"]
    ResetFail --> IssueToken

    IssueToken --> OpenWS["Connect WebSocket & Load Workspace"]
    OpenWS --> End2(((End)))
```

## 4. Activity Diagram 3: Real-Time Room Message Sending Flow

```mermaid
flowchart TD
    Start((Start)) --> Auth{"Valid Bearer Token?"}
    Auth -->|No| Err401["Return 401 Unauthorized"]
    Err401 --> End1(((End)))

    Auth -->|Yes| ValidateMsg{"Content 1..1000 Non-Empty Chars?"}
    ValidateMsg -->|No| Err400["Return 400 Invalid Message"]
    Err400 --> End1

    ValidateMsg -->|Yes| CheckMember{"User is Room Member?"}
    CheckMember -->|No| Err403["Return 403 Forbidden"]
    Err403 --> End1

    CheckMember -->|Yes| CheckRate{"Within Rate Limit (<= 15 / 10s)?"}
    CheckRate -->|No| Err429["Return 429 Too Many Requests"]
    Err429 --> End1

    CheckRate -->|Yes| Persist["Generate Message ID & Persist to store.json"]
    Persist --> Fork2[["Parallel Delivery"]]
    Fork2 --> Resp["Return 201 Created to Sender via HTTP"]
    Fork2 --> Push["Broadcast JSON Message Frame to Online Room Members via WebSocket"]
    Resp --> Join2[["Complete"]]
    Push --> Join2
    Join2 --> End2(((End)))
```

## 5. Conclusion
The Activity Diagrams clearly visualize sequential transitions, decision guards, error handling loops, and parallel execution paths across both the QuickChat development lifecycle and runtime messaging architecture.
