---
title: "CCD and CTX: Carry the Invoice Details"
level: 200
category: U.S. ACH
num: 714
summary: "Choose an ACH remittance approach for one invoice or a payment covering several invoices."
minutes: 6
updated: 2026-12-06
tags: [ACH, payment rails]
related: [ach-codes, ach-entry-addenda, ach-zero-dollar]
status: published
---

> **The problem first.** A business pays one supplier for Invoice 0042. A second payment covers five invoices and an adjustment. Why might the two payments call for different addenda approaches?

## Decide what the receiver needs to match

For an eligible ordinary **CCD** entry, a single type 05 addenda can carry a short reference such as **INV-0042**. The supplier’s receivables system uses that business reference to apply the payment. Whether it is displayed on a statement depends on the service.

**CTX** supports more extensive remittance through multiple addenda and is used in trading-partner arrangements that support the relevant format. When a payment covers many invoices, agree the required detail and the format the receiver can actually process with the bank and supplier.

## Preserve meaning through the mapping

A structured ISO 20022 remittance block may carry more information than the selected ACH representation can hold. Decide how the mapping handles field limits and whether to route the payment with a richer supported profile or share detailed advice through an agreed channel. Silent truncation can leave the supplier with a correct credit and no reliable way to match it.

{{check:Which item helps a supplier match an ACH credit to an invoice?|A preserved creditor or invoice reference in the agreed remittance data|The file creation time alone|The batch service class code alone}}

[Source and further reading](https://achdevguide.nacha.org/ach-file-details)
