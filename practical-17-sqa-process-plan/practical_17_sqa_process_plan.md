# Practical 17: Software Quality Assurance (SQA) Plan — Quality of Process

- **Course:** Software Engineering (315323)
- **Course Outcome:** CO6 — Use quality assurance principles in software development
- **LLO 17.1:** Prepare SQA plan to ensure various quality processes

## 1. Aim
Prepare a **Software Quality Assurance (SQA) Plan** focused on **Quality of Process** for developing **QuickChat (Online Chat Application)**, aligning engineering practices with IEEE Std 730, ISO 9001, CMMI, and Six Sigma DMAIC principles.

---

## 2. SQA vs. SQM Overview
- **Software Quality Management (SQM):** Organization-wide framework establishing quality culture, policies, standards, and continuous improvement.
- **Software Quality Assurance (SQA):** Systematic, planned set of process audits, reviews, standards enforcement, and metrics verifying that every development phase adheres to defined procedures.

---

## 3. Process Standards and Frameworks Adopted

| Standard / Model | Applied Practices in QuickChat |
| :--- | :--- |
| **IEEE Std 730** | Formal SQA plan structure covering documentation, reviews, configuration management, and audit logs. |
| **CMMI Level 2 & 3** | Requirements Management (REQM), Project Planning (PP), Configuration Management (CM), Process & Product QA (PPQA), Verification (VER), Validation (VAL). |
| **Six Sigma (DMAIC)** | **Define** quality goals → **Measure** defect counts & test pass rates → **Analyze** root causes → **Improve** validation/rate-limit rules → **Control** via automated regression tests. |
| **ISO 9001** | Documented, repeatable sprint procedures and traceable review sign-offs. |

---

## 4. SQA Process Phases

### 4.1 Planning
- Define Definition of Done (DoD) for every sprint increment.
- Establish naming conventions, folder layout, and zero-defect acceptance gates.

### 4.2 Process Activities & Formal Technical Reviews (FTR)
| Phase | Review Artifact | Review Type | Exit Criteria |
| :--- | :--- | :--- | :--- |
| Requirements | Problem Statement & SRS | Walkthrough & Inspection | Zero ambiguous requirements; all FR/NFRs have unique IDs |
| Design | Use-Case, DFD, E-R, UML, Decision Tables | Formal Technical Review | 100% traceability from SRS FR-1..FR-10 to design modules |
| Implementation | `server.js`, `src/store.js`, `src/validation.js`, `public/` | Peer Code Review | Input validation enforced, XSS prevented, clean modular code |
| Testing | `tests/chat.test.js`, CSV Test Sheets | Test Readiness & Execution Review | 100% automated tests passing (`npm test` exit code 0) |

### 4.3 Software Configuration Management (SCM)
- **Version Control:** Git repository (`main` branch) with atomic, descriptive commits.
- **Change Control:** Any requirement or API contract change updates SRS, implementation, and tests together.
- **Dependency Control:** Explicit `package.json` dependency constraints (`express`, `ws`) and `.gitignore` excluding runtime `data/` and `node_modules/`.

### 4.4 Process Audits
Conducted at the end of each sprint to verify:
1. All sprint deliverables exist in their designated folders.
2. RTM links every SRS requirement to code and test cases.
3. Risk log (RMMM) is updated after integration milestones.

---

## 5. Process Quality Metrics

| Metric | Formula | Target | QuickChat Actual |
| :--- | :--- | :---: | :---: |
| **Defect Removal Efficiency (DRE)** | $\frac{E}{E + D} \times 100\%$ | $\ge 90\%$ | **95%** (19 found pre-release, 1 minor post-check) |
| **Requirements Volatility** | $\frac{\text{Changed Reqs}}{\text{Total Reqs}} \times 100\%$ | $< 15\%$ | **0%** (Frozen after Sprint 0) |
| **Review Coverage** | $\frac{\text{Reviewed Artifacts}}{\text{Total Artifacts}} \times 100\%$ | $100\%$ | **100%** |
| **Schedule Performance Index (SPI)** | $\text{EV} / \text{PV}$ | $\ge 0.95$ | **1.03** |
| **Automated Test Pass Rate** | $\frac{\text{Passed Tests}}{\text{Total Tests}} \times 100\%$ | $100\%$ | **100%** |

---

## 6. Process Audit Checklist

- [x] Problem statement and bounded scope documented before coding
- [x] Agile Scrum process model and sprint plan followed consistently
- [x] IEEE 830 SRS created and reviewed prior to architecture design
- [x] UML, DFD, E-R, and Decision Tables align with implemented data structures
- [x] RMMM risk plan created and high-exposure mitigations coded
- [x] Automated test suite covers SRS functional requirements and Black-Box boundaries
- [x] Clean Git commit history maintained without uncommitted artifacts

## 7. Conclusion
Establishing a disciplined process-level SQA plan ensures that quality is built into every phase of QuickChat rather than inspected in only at the end.
