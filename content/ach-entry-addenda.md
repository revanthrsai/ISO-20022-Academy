---
title: "Entry Detail and Addenda: Records 6 and 7"
level: 200
category: U.S. ACH
num: 709
summary: "Find the amount, trace number, and remittance details inside one ACH entry."
minutes: 6
updated: 2026-12-06
tags: [ACH, payment rails]
related: [ach-file-headers, ach-file-controls, ach-remittance]
status: published
---

> **The problem first.** A supplier received $400. The finance team needs the invoice reference, and operations needs the ACH trace number. Where do they look?

## Read record 6

For an ordinary PPD or CCD detail record, columns **2–3** hold the transaction code. Columns **4–11** contain the receiving routing identification, with its check digit in column **12**. The amount is in **30–39**, the addenda indicator is in **79**, and the ACH trace number is in **80–94**.

A $400.00 entry amount appears as **0000040000** in that 10-character field. The trace number is assigned on the originating side. It helps match entry records in the ACH workflow. An invoice reference has a different purpose.

## Follow the type 7 record

A supported payment addenda can carry payment-related information such as **INV-0042**. In the ordinary type **05** layout shown in the developer guide, the final seven positions are the related entry’s detail sequence number. They match the last seven digits of the associated entry’s trace number.

A return or correction addenda can have a different layout. Read the addenda type before interpreting field positions.

{{check:In the standard PPD or CCD detail record, where is the ACH trace number?|Columns 80–94 of record 6|The first 15 characters of record 1|The payment-related text in record 7}}

[Source and further reading](https://achdevguide.nacha.org/ach-file-details)
