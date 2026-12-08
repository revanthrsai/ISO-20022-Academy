---
title: "ACH Returns: The Entry Comes Back"
level: 300
category: U.S. ACH
num: 715
summary: "Trace an insufficient-funds return and distinguish its reason from a file acknowledgment or a reversal."
minutes: 5
updated: 2026-12-06
tags: [ACH, payment rails]
related: [ach-settlement, ach-reversals, 407-the-r-transactions-map]
status: published
---

> **The problem first.** A utility sends an authorized $100 debit to Maya’s checking account. Her available funds are insufficient. The utility sees a return with reason **R01**. Where did that return come from?

## Follow the original, then follow the return

The original debit entry goes from the utility’s ODFI through the operator to Maya’s RDFI. For this example, the RDFI sends a separate return entry back through the operator to the ODFI. **R01** explains the return. The return references the original entry so the originating side can match it to the right collection.

{{flow:Track the entry back|Utility’s ODFI ~ originates the debit|-> original debit|Maya’s RDFI ~ cannot complete the debit in this scenario|-> return through the operator|Utility’s ODFI ~ matches the original and reports the return}}

A file acknowledgment and a returned entry answer different questions. The acknowledgment concerns file receipt or processing. The return tells the originating side what happened to a particular entry. Return deadlines and eligible reasons depend on the applicable rules, entry type, and circumstances.

## Choose what happens next

An insufficient-funds return tells the utility why this collection came back. It does not by itself authorize another attempt. Before any reinitiation, check the applicable rules, authorization, and the bank’s policy.

{{check:The original debit settled and the RDFI sent R01 referencing its original trace. Which tells the originating side what happened to that entry?|The return linked by the original trace, with the insufficient-funds reason.|The initial batch acknowledgment, which already proved the debit posted.|The original debit entry without its return evidence.}}

[Source: Nacha’s ACH Developer Guide](https://achdevguide.nacha.org/index.php/how-ach-works)
