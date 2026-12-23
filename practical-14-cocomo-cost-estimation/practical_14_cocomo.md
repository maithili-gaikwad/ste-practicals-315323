# Practical 14: Cost and Effort Estimation Using COCOMO and COCOMO II

- **Course:** Software Engineering (315323)
- **Course Outcome:** CO4 — Apply different planning and cost estimation techniques for a software product
- **LLO 14.1:** Estimate size of project using COCOMO approach

## 1. Aim
Estimate development effort, schedule duration, staffing, and total project cost for **QuickChat (Online Chat Application)** using **Basic COCOMO**, **Intermediate COCOMO**, and **COCOMO II (Early Design Model)** based on the size estimated in Practical 13 (`3.25 KLOC`).

---

## 2. Project Classification
QuickChat is classified under the **Organic Mode** in COCOMO-81 because:
- Small, familiar academic/development team
- Well-understood browser-based messaging requirements
- Flexible development environment using standard Node.js/Express tooling

**Basic COCOMO Organic Constants:** $a_b = 2.4$, $b_b = 1.05$, $c_b = 2.5$, $d_b = 0.38$.
**Intermediate COCOMO Organic Constants:** $a_i = 3.2$, $b_i = 1.05$, $c_i = 2.5$, $d_i = 0.38$.

---

## 3. Basic COCOMO Estimation (Size = 3.25 KLOC)

1. **Effort ($E$):**
   $$E = a_b \times (\text{KLOC})^{b_b} = 2.4 \times (3.25)^{1.05} = 2.4 \times 3.4473 = 8.27\text{ Person-Months (PM)}$$

2. **Development Time ($D$):**
   $$D = c_b \times (E)^{d_b} = 2.5 \times (8.27)^{0.38} = 2.5 \times 2.2321 = 5.58\text{ Months}$$

3. **Average Staff Size ($P$):**
   $$P = \frac{E}{D} = \frac{8.27}{5.58} = 1.48 \approx 2\text{ Developers}$$

4. **Productivity:**
   $$\text{Productivity} = \frac{\text{KLOC}}{E} = \frac{3.25}{8.27} = 0.393\text{ KLOC/PM (393 LOC/PM)}$$

---

## 4. Intermediate COCOMO Estimation (15 Cost Drivers)

| Cost Driver | Category | Rating | Multiplier |
| :--- | :--- | :--- | :---: |
| RELY (Required Reliability) | Product | Nominal | 1.00 |
| DATA (Database Size) | Product | Low | 0.94 |
| CPLX (Product Complexity) | Product | Nominal | 1.00 |
| TIME (Execution Time Constraint) | Hardware | Nominal | 1.00 |
| STOR (Main Storage Constraint) | Hardware | Nominal | 1.00 |
| VIRT (Virtual Machine Volatility) | Hardware | Low | 0.87 |
| TURN (Computer Turnaround Time) | Hardware | Low | 0.87 |
| ACAP (Analyst Capability) | Personnel | High | 0.86 |
| AEXP (Applications Experience) | Personnel | Nominal | 1.00 |
| PCAP (Programmer Capability) | Personnel | High | 0.86 |
| VEXP (Virtual Machine Experience) | Personnel | Nominal | 1.00 |
| LEXP (Language Experience) | Personnel | High | 0.95 |
| MODP (Modern Programming Practices) | Project | High | 0.91 |
| TOOL (Use of Software Tools) | Project | High | 0.91 |
| SCED (Required Development Schedule) | Project | Nominal | 1.00 |

- **Effort Adjustment Factor ($\text{EAF}$):**
  $$\text{EAF} = \prod_{k=1}^{15} M_k = 0.94 \times 0.87 \times 0.87 \times 0.86 \times 0.86 \times 0.95 \times 0.91 \times 0.91 = 0.4140$$

- **Intermediate Effort ($E_{\text{int}}$):**
  $$E_{\text{int}} = 3.2 \times (3.25)^{1.05} \times 0.4140 = 11.0313 \times 0.4140 = 4.57\text{ PM}$$

- **Intermediate Development Time ($D_{\text{int}}$):**
  $$D_{\text{int}} = 2.5 \times (4.57)^{0.38} = 2.5 \times 1.7819 = 4.45\text{ Months}$$

- **Average Staff Size:** $4.57 / 4.45 = 1.03 \approx 1\text{–}2\text{ Developers}$.

---

## 5. COCOMO II (Early Design Model)

Using COCOMO II Early Design formula:
$$E = A \times (\text{Size})^B \times \prod \text{EM}_i$$
where $A = 2.94$, $\text{Size} = 3.25\text{ KSLOC}$, and scale exponent $B = 0.91 + 0.01 \times \sum \text{SF}_j$.

### Scale Factors ($\text{SF}_j$)
| Scale Factor | Rating | Value |
| :--- | :--- | :---: |
| PREC (Precedentedness) | High | 2.48 |
| FLEX (Development Flexibility) | High | 2.03 |
| RESL (Architecture / Risk Resolution) | High | 2.83 |
| TEAM (Team Cohesion) | Very High | 1.10 |
| PMAT (Process Maturity) | Nominal | 4.68 |
| **Total $\sum \text{SF}_j$** | | **13.12** |

- $B = 0.91 + 0.01 \times 13.12 = 1.0412$

### Early Design Effort Multipliers ($\text{EM}_i$)
| Multiplier | Rating | Value |
| :--- | :--- | :---: |
| RCPX (Reliability & Complexity) | Nominal | 1.00 |
| RUSE (Required Reusability) | Nominal | 1.00 |
| PDIF (Platform Difficulty) | Low | 0.87 |
| PERS (Personnel Capability) | High | 0.83 |
| PREX (Personnel Experience) | Nominal | 1.00 |
| FCIL (Facilities / Tools) | High | 0.87 |
| SCED (Schedule) | Nominal | 1.00 |
| **Product $\prod \text{EM}_i$** | | **0.6282** |

- **COCOMO II Effort:**
  $$E_{\text{II}} = 2.94 \times (3.25)^{1.0412} \times 0.6282 = 2.94 \times 3.4117 \times 0.6282 = 6.30\text{ PM}$$

- **COCOMO II Schedule:**
  $$D_{\text{II}} = 3.67 \times (E_{\text{II}})^{(0.28 + 0.2 \times (B - 0.91))} = 3.67 \times (6.30)^{0.3062} = 6.45\text{ Months}$$

---

## 6. Cost Summary (Assuming ₹35,000 / Person-Month)

| Estimation Model | Effort (PM) | Duration (Months) | Avg Staff | Estimated Cost (INR) |
| :--- | :---: | :---: | :---: | :---: |
| Basic COCOMO (Organic) | 8.27 | 5.58 | 1.48 | ₹2,89,572 |
| Intermediate COCOMO (Organic) | 4.57 | 4.45 | 1.03 | ₹1,59,833 |
| COCOMO II (Early Design) | 6.30 | 6.45 | 0.98 | ₹2,20,549 |

## 7. Programmatic Verification
Run the script to confirm all values:

```bash
node cocomo_calculator.js
```

## 8. Conclusion
Intermediate COCOMO (4.57 PM) and COCOMO II (6.30 PM) yield more realistic estimates than Basic COCOMO (8.27 PM) because they factor in modern JavaScript tooling, programmer capability, and small-team agility.
