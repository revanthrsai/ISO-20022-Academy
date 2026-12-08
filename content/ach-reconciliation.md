---
title: "Reconcile an ACH File from Submission to Settlement"
level: 300
category: U.S. ACH
num: 721
summary: "Match a file receipt, settlement totals, an individual return, and a customer statement."
minutes: 6
updated: 2026-12-06
tags: [ACH, payment rails]
related: [ach-file-controls, ach-bank-accounting, ach-debit-mapping]
status: published
---

> **The problem first.** Payroll sent three credits totaling $4,000. The forwarded file passed its controls, the bank reports a settlement total, and one entry later returns. What should the reconciliation show?

## Match at the level each record describes

| Evidence | What to match |
| --- | --- |
| Outbound file and acknowledgment | File identity, batch count, processing result and any exceptions reported |
| ACH operator or bank settlement reporting | Service, date, totals and the associated settlement position |
| Individual return | Original trace, amount, reason, and related originating instruction |
| Customer account record | The actual booking and the business reference needed to apply it |

Keep the $4,000 as the total of the forward instructions. Record a later return as a separate event linked to the affected entry. Reconciliation should explain how the forward entries and subsequent events reconcile with the applicable books and statements. Do not change the original file retroactively.

Try this evidence packet. The acknowledgment identifies file PR-0042; the operator report shows the matching settlement total; the account record contains Maya’s credit; a return cites Jordan’s original trace. There is no matching report or return for Sam. Match the records by their respective scope before checking the answer. Sam’s outcome is still unconfirmed at the customer level.

## Missing evidence is a useful result

A matching total can hide a duplicate and a missing entry of the same amount. Use item identifiers and the appropriate date, source, and amount to resolve differences before assuming the file or a later report provides the whole picture.

{{check:A file receipt and settlement total match. One employee has no matching posting evidence or return. What is that employee’s outcome?|Unconfirmed at the customer level. Keep the settled file evidence and investigate the missing item evidence.|Posted, because every settled file proves every credit is visible.|Returned, because lack of a posting is itself a return.}}

[Source and further reading](https://www.frbservices.org/resources/resource-centers/business-banking-toolbox/small-to-medium-business-customers/ach-services-small-medium-customers/)
