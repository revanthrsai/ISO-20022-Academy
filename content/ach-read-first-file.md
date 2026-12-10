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
5  Batch header
   Payroll · PPD · 220
6  Entry · Maya
   Credit · $1,200.00
6  Entry · Jordan
   Credit · $1,500.00
8  Batch control
   2 entry/addenda records
   $2,700.00 in credits
9  File control
   1 batch
   2 entry/addenda records
   $2,700.00 in credits
```

The file header identifies the file. The batch header groups compatible entries. Each entry detail describes an individual transaction. A **type 7 addenda** record can carry extra information where allowed. The batch and file controls summarize counts and amounts, among other fields.

## Check counts and totals separately

In the example, there are two type 6 records and zero type 7 records. The entry/addenda count is **2**. If the applicable format allowed one addenda and the file included it, the count would be **3**, with two payments and the same total amount.

Real ACH records are fixed-width, **94 characters each**. Dollar amounts are represented in cents without a decimal point. Padding can fill the physical block after the file control. Padding records do not count as entries or addenda.

{{check:The sample has $1,200 and $1,500 credits and no addenda. Which pair should the control report?|2 entry/addenda records and 270000 credit cents.|2 entry/addenda records and 2700 credit cents.|4 entry/addenda records and 270000 credit cents because headers count.}}
{{check:After the file control there are four all-9 padding records. Which figure can those records affect?|The physical block count. They do not increase the entry and addenda count.|The employee credit total.|The number of payment batches.}}

{{embed:ach:explorer}}

{{embed:ach:payroll-journey|Follow the same file through settlement, posting, and return}}

[Source: Nacha’s ACH File Details](https://achdevguide.nacha.org/ach-file-details)

{{embed:workshop:ach-fix-payroll|Practice repairing a payroll file}}
