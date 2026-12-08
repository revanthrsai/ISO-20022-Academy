---
title: "Batch and File Controls: Records 8 and 9"
level: 200
category: U.S. ACH
num: 710
summary: "Recalculate an entry count, entry hash, and payment total from a small sample batch."
minutes: 6
updated: 2026-12-06
tags: [ACH, payment rails]
related: [ach-entry-addenda, ach-payroll-worked, ach-reconciliation]
status: published
---

> **The problem first.** A batch contains two credits and one payment addenda. The payment amounts add up, but the control record says the entry/addenda count is two. Would you release the file?

## Recalculate each control independently

Use these synthetic values to do the arithmetic. The receiving identifiers below are practice digits.

| Entry | Receiving DFI identification | Amount | Addenda |
| --- | --- | --- | --- |
| Maya | 01000001 | $1,200.00 | None |
| Jordan | 02000002 | $1,500.00 | One |
| Result | 03000003 before zero-padding | $2,700.00 | 3 entry/addenda records |

The batch control, record **8**, records **3** in the entry/addenda count, **0003000003** in the ten-position entry hash, and **270000 cents** in total credits, zero-padded to the field width. The entry hash adds the eight-digit receiving DFI identification values from the detail records and uses the low-order ten digits when needed. It checks a file control total and does not authenticate the file.

## Reconcile the outer envelope

Record **9** rolls up batch counts, entry/addenda counts, hash, and debit and credit totals. It also reports the block count. For a file with seven records through the file control, three all-9 padding records would complete one block of ten. The padding counts for blocks and does not inflate the entry/addenda count.

{{check:A batch has two entries, one addenda, and four padding records elsewhere in the file. What entry/addenda count belongs in the batch control?|3, because the two entries and one addenda count.|2, because the addenda carries no amount.|7, because the padding belongs to the same file.}}

[Source and further reading](https://achdevguide.nacha.org/ach-file-details)

{{embed:workshop:ach-fix-payroll|Recalculate the totals in Fix the Payroll File}}
