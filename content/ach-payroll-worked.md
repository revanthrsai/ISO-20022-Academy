---
title: "Worked Example: Payroll Across Two Banks"
level: 200
category: U.S. ACH
num: 711
summary: "Trace a payroll file with three employees and investigate one returned credit."
minutes: 6
updated: 2026-12-06
tags: [ACH, payment rails]
related: [ach-basics, ach-file-controls, ach-returns]
status: published
---

> **The problem first.** Payroll sends $1,200 to Maya, $1,500 to Jordan, and $1,300 to Sam. The file was accepted. Later, one employee reports missing pay and a return arrives. How do you identify the affected employee?

## Build the batch before investigating it

The company sends instructions to its ODFI. In this scenario, the ODFI creates one PPD credit-only batch. Maya and Sam use checking accounts and Jordan uses savings. Their transaction codes are **22**, **22**, and **32**, assigned to the relevant entries, and the forward credits total **$4,000**.

| Employee | Account type | Credit code | Synthetic trace suffix |
| --- | --- | --- | --- |
| Maya | Checking | 22 | 0000001 |
| Jordan | Savings | 32 | 0000002 |
| Sam | Checking | 22 | 0000003 |

The suffixes are shown for readability. A real operations team looks up the full original trace and verifies the context of the entry.

## Follow the return to source

The return identifies the original trace ending **0000002** and reports **R02**, account closed. Jordan is the affected employee. Match that return to the original entry and payroll record, verify the correct account information, and follow the employer’s and bank’s process for correcting the payment. The original batch total remains a valid description of the instructions sent.

{{check:Which evidence identifies the individual returned instruction?|The return’s original trace reference matched to the payroll entry|The total credits in the file|The employer’s file acceptance message}}

[Source and further reading](https://achdevguide.nacha.org/index.php/how-ach-works)
