---
title: "ACH Reversals: Correct an Eligible Error"
level: 300
category: U.S. ACH
num: 717
summary: "Work through an erroneous payroll credit and identify who sends the correcting entry and in which direction."
minutes: 5
updated: 2026-12-06
tags: [ACH, payment rails]
related: [ach-returns, ach-codes, ach-zero-dollar]
status: published
---

> **The problem first.** Payroll meant to send Maya $120 but sent $1,200. The company finds the error after settlement. Is it the same situation as Maya’s bank returning an entry it can’t apply?

## Name the original direction and the reversing direction

- **Original credit → reversing debit.** In the payroll example, the reversing entry has the opposite effect on Maya’s account.
- **Original debit → reversing credit.** If a qualifying collection was made in error, its reversing entry goes in the opposite monetary direction.

The originator or ODFI initiates an eligible reversal through the originating side. In the example from the returns lesson, Maya’s RDFI sent a return. Both are separate entries, so the matching and communication around the original matter.

## Check eligibility before changing the file

Nacha allows reversals for defined errors, such as an incorrect amount, duplicate entry, or incorrect receiver. The reversing entry must be made available to the RDFI within **five banking days following the settlement date of the erroneous entry**. Follow the full rule and the ODFI’s procedures for notices, format, and any correcting entry. Reversal does not guarantee recovery.

{{think}}
Maya’s original payroll credit was $1,200. In this exercise the original is eligible for reversal. Is the $1,080 difference itself the reversing entry?
{{reveal}}
Use a reversing debit for the original erroneous credit and handle the intended $120 separately under the applicable process. The difference is useful for mental arithmetic, but it is not the amount of the reversing entry.
{{/think}}

{{check:The employer cannot fund its original credits. Is this the same situation as an eligible duplicate?|No. Verify a permitted correction reason. A funding shortage does not make the original credit an eligible erroneous entry.|Yes. Any inconvenient expense can be reversed in the banking window.|Yes, provided the reversing debit uses a different employee account.}}

[Source: Nacha’s reversal guidance](https://www.nacha.org/rules/reversals-and-enforcement)
