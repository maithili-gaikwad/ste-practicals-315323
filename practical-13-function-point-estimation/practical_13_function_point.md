# Practical 13: Project Size Estimation Using Function Point (FP) Metric

- **Course:** Software Engineering (315323)
- **Course Outcome:** CO4 — Apply different planning and cost estimation techniques for a software product
- **LLO 13.1:** Estimate size of project using function point matrix

## 1. Aim
Calculate the functional size of **QuickChat (Online Chat Application)** using the IFPUG **Function Point (FP)** metric, including Unadjusted Function Points (UFP), 14 General System Characteristics (GSC), Value Adjustment Factor (VAF), final Adjusted FP, and estimated Lines of Code (LOC).

---

## 2. Identification of Information Domain Components

| Component Type | Low Complexity | Average Complexity | High Complexity |
| :--- | :--- | :--- | :--- |
| **External Inputs (EI)** | Logout, Update Status, Join Room, Leave Room (4) | Register, Login, Create Room, Invite User, Send Room Msg, Send DM (6) | Delete Message with Role Auth & Broadcast (1) |
| **External Outputs (EO)** | Health Check JSON, Typing Indicator Frame (2) | Room/DM Message Push, Presence Broadcast, Room Event Broadcast, Delete Event Broadcast (4) | Validation / Lockout / Rate-Limit Alert Summary (1) |
| **External Inquiries (EQ)** | Get Active Profile (`/me`), List Users (2) | List Accessible Rooms, Search Room Messages, Search Direct Messages (3) | — (0) |
| **Internal Logical Files (ILF)** | Session & Rate-Limit State (1) | Users Store, Rooms Store, Messages Store (3) | — (0) |
| **External Interface Files (EIF)** | Browser `localStorage` Session Store (1) | WebSocket Client Socket Registry (1) | — (0) |

---

## 3. Unadjusted Function Points (UFP) Matrix

| Measurement Parameter | Low Count | Low Weight | Avg Count | Avg Weight | High Count | High Weight | Subtotal |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| External Inputs (EI) | 4 | 3 | 6 | 4 | 1 | 6 | **42** |
| External Outputs (EO) | 2 | 4 | 4 | 5 | 1 | 7 | **35** |
| External Inquiries (EQ) | 2 | 3 | 3 | 4 | 0 | 6 | **18** |
| Internal Logical Files (ILF) | 1 | 7 | 3 | 10 | 0 | 15 | **37** |
| External Interface Files (EIF) | 1 | 5 | 1 | 7 | 0 | 10 | **12** |
| **Total Unadjusted FP (UFP)** | | | | | | | **144** |

---

## 4. General System Characteristics (GSC / Complexity Adjustment Values)

Scale: `0` = No influence, `1` = Incidental, `2` = Moderate, `3` = Average, `4` = Significant, `5` = Essential.

| No. | General System Characteristic | Rating ($F_i$) | Justification for QuickChat |
| :---: | :--- | :---: | :--- |
| 1 | Data Communications | 5 | Full-duplex WebSockets + REST JSON over HTTP |
| 2 | Distributed Data Processing | 2 | Client-server separation with browser UI state |
| 3 | Performance | 4 | Sub-500 ms real-time message push required |
| 4 | Heavily Used Configuration | 2 | Standard Node.js single-process host |
| 5 | Transaction Rate | 4 | High burst rate of chat messages & typing events |
| 6 | Online Data Entry | 5 | 100% interactive real-time browser input |
| 7 | End-User Efficiency | 4 | Instant search, live presence, responsive interface |
| 8 | Online Update | 5 | Live updates to rooms, messages, and user status |
| 9 | Complex Processing | 2 | Moderate validation, scrypt hashing, and RBAC checks |
| 10 | Reusability | 3 | Reusable validation and store modules |
| 11 | Installation Ease | 4 | Single `npm install && npm start` setup |
| 12 | Operational Ease | 3 | Automatic JSON store creation and startup logging |
| 13 | Multiple Sites | 2 | Accessible across LAN/internet browsers |
| 14 | Facilitate Change | 3 | Modular Express routes and separated store layer |
| | **Total Degree of Influence ($\text{TDI} = \sum F_i$)** | **48** | |

---

## 5. Final Function Point & LOC Calculation

1. **Value Adjustment Factor (VAF):**
   $$\text{VAF} = 0.65 + (0.01 \times \text{TDI}) = 0.65 + (0.01 \times 48) = 1.13$$

2. **Adjusted Function Points (FP):**
   $$\text{FP} = \text{UFP} \times \text{VAF} = 144 \times 1.13 = 162.72 \approx 163\text{ FP}$$

3. **Estimated Size in KLOC (JavaScript / Web Stack):**
   Using a modern JavaScript/HTML/CSS average gearing factor of **20 LOC per FP**:
   $$\text{Estimated LOC} = 162.72 \times 20 = 3,254.4 \approx 3.25\text{ KLOC}$$

## 6. Programmatic Verification
Run the accompanying calculator script to verify every subtotal and final metric:

```bash
node fp_calculator.js
```

## 7. Conclusion
QuickChat measures **144 UFP** and **162.72 Adjusted Function Points** (VAF = 1.13), corresponding to an estimated **3.25 KLOC**, providing an objective size input for COCOMO cost estimation in Practical 14.
