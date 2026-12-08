---
title: "File and Batch Headers: Records 1 and 5"
level: 200
category: U.S. ACH
num: 708
summary: "Find the file envelope and the information shared by all entries in a batch."
minutes: 6
updated: 2026-12-06
tags: [ACH, payment rails]
related: [ach-read-first-file, ach-entry-addenda, ach-file-controls]
status: published
---

> **The problem first.** You receive a file with payroll credits and supplier credits. Both are credit batches. Why might the bank put them in separate batches?

## Read the file envelope first

Record **1** is the file header. It identifies where the file is going and who it comes from under the applicable input convention, along with the creation date and file identifiers. Those are **file** attributes. The file creation date does not set the payment’s settlement date.

Record **5** opens a batch. It carries the service class, company information, SEC code, entry description, effective entry date, and batch number. One batch has one SEC code. Payroll in **PPD** and supplier payments in **CCD** therefore belong in different batches in this example, even though both can be credits-only **220**.

| Field | Record | Columns |
| --- | --- | --- |
| Immediate destination | 1 | 4–13 |
| Service class code | 5 | 2–4 |
| SEC code | 5 | 51–53 |
| Effective entry date | 5 | 70–75 |
| Batch number | 5 | 88–94 |

Field positions are one-based and inclusive. Detailed layouts vary for specialized entry classes. For an actual submission, also consult the receiving bank or operator’s file instructions.

{{check:A file has one PPD payroll batch and one CCD supplier batch. Where do you check each one’s SEC code?|In that batch’s type 5 header.|In the shared type 1 header.|In the type 9 file control, once per payment.}}

[Source and further reading](https://achdevguide.nacha.org/ach-file-details)
