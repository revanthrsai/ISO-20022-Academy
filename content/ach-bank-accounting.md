---
title: "ACH Credit and Debit from Both Banks’ Desks"
level: 300
category: U.S. ACH
num: 720
summary: "Compare outbound and inbound ACH entries and the effect each has on customers and interbank positions."
minutes: 6
updated: 2026-12-06
tags: [ACH, payment rails]
related: [ach-participants, ach-settlement, ach-reconciliation]
status: published
---

> **The problem first.** One operations team calls a payroll item an outbound credit. The employee’s bank calls it inbound. Which name describes the actual entry?

## Choose the viewpoint first

The terms **inbound** and **outbound** in the table describe the forward ACH entry from the named bank’s perspective. Credit and debit describe what the entry does to the receiver’s account. Assume each forward payment is funded, settled and posted successfully.

| Forward entry | Bank’s view | Customer-side effect | Interbank effect in this illustration |
| --- | --- | --- | --- |
| Payroll credit | Originating bank, credit OUT | Employer is charged | Originating side pays |
| Payroll credit | Receiving bank, credit IN | Employee is credited | Receiving side receives |
| Bill collection debit | Originating bank, debit OUT | Utility receives proceeds | Originating side receives |
| Bill collection debit | Receiving bank, debit IN | Account holder is debited | Receiving side pays |

| Example | Originating bank’s customer and settlement positions | Receiving bank’s customer and settlement positions |
| --- | --- | --- |
| Payroll credit of $120 | Employer’s account is debited. Settlement position falls by $120 for this entry. | Employee’s account is credited. Settlement position rises by $120 for this entry. |
| Utility debit of $50 | Utility’s account is credited. Settlement position rises by $50 for this entry. | Consumer’s account is debited. Settlement position falls by $50 for this entry. |

The table isolates one entry in each example. The actual interbank settlement can combine many obligations, and the bank may post customer and control accounts at different times.

## Keep processing separate from accounting

A bank might use a customer account, a temporary internal clearing or suspense account, and a settlement account to track transitions. This is an illustrative bookkeeping model. Ledgers, netting arrangements, accounting event names, and posting order depend on the institution and its settlement arrangements. The interbank arrows describe the economic direction after settlement and do not imply a separate settlement transfer for every retail entry.

{{check:The utility’s bank sends an ACH debit entry to Maya’s bank. When the debit settles, what happens to the funds?|They move from Maya’s bank’s side toward the utility’s bank’s side, opposite the entry direction.|They move outward from the utility’s bank because it originated the entry.|There is no funds movement because a debit only transmits an instruction.}}

[Source and further reading](https://achdevguide.nacha.org/index.php/how-ach-works)
