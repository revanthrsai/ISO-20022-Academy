---
title: "Read Your First ACH File"
level: 200
category: U.S. ACH
num: 706
summary: "Open a simplified payroll file, identify the roles of each record, and reconcile the batch controls."
minutes: 5
updated: 2026-12-06
tags: [ACH, payment rails]
related: [ach-basics, ach-codes, ach-iso-mapping]
status: published
---

> **The problem first.** A payroll batch contains two credits, $1,200 and $1,500. The bank’s control record says it contains three entries. Where do you look first?

## Walk the records in order

This is a record diagram. It uses shortened labels for teaching and cannot be submitted as a file.

```text
1  File header
5  Batch header: payroll | PPD | 220
6  Entry: Maya   | Credit | $1,200.00
6  Entry: Jordan | Credit | $1,500.00
8  Batch control: 2 entry/addenda records | $2,700.00 credits
9  File control:  1 batch | 2 entry/addenda records | $2,700.00 credits
```

The file header identifies the file. The batch header groups compatible entries. Each entry detail describes an individual transaction. A **type 7 addenda** record can carry extra information where allowed. The batch and file controls summarize counts and amounts, among other fields.

## Check counts and totals separately

In the example, there are two type 6 records and zero type 7 records. The entry/addenda count is **2**. If the applicable format allowed one addenda and the file included it, the count would be **3**, with two payments and the same total amount.

Real ACH records are fixed-width, **94 characters each**. Dollar amounts are represented in cents without a decimal point. Padding can fill the physical block after the file control. Padding records do not count as entries or addenda.

{{check:Two entries have one addenda between them. What is the entry/addenda count?|3|2|1}}
{{check:What is the payroll credit total in cents?|270000|2700|27000}}

{{embed:ach:explorer}}

[Source: Nacha’s ACH File Details](https://achdevguide.nacha.org/ach-file-details)
