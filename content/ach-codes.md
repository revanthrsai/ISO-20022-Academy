---
title: "Three ACH Codes, Three Different Jobs"
level: 200
category: U.S. ACH
num: 707
summary: "Read a payroll batch and a supplier payment without confusing SEC, service class, and transaction codes."
minutes: 5
updated: 2026-12-06
tags: [ACH, payment rails]
related: [ach-read-first-file, ach-iso-mapping, ach-zero-dollar]
status: published
---

> **The problem first.** The payroll batch says PPD and 220. Maya’s entry starts with 622. Did we just learn three ways to say the same thing?

## Read the batch before the entry

| Field | In this example | What it tells you |
| --- | --- | --- |
| Standard Entry Class (SEC) | PPD | The ACH application and corresponding rule context. |
| Service class | 220 | This batch contains credits only. |
| Transaction code | 22 | Credit to the receiver’s checking account in this example. |

The **6** in a record prefix of **622** marks the entry detail record. The **22** that follows is the transaction code. A credit to Maya’s savings account would use **32** in this example. The payroll account’s type does not decide which of those two codes applies.

## Try it on a different payment

A supplier payment to a business checking account could use **CCD** in a credit-only **220** batch and transaction code **22**. Same credit behavior on the receiver’s checking account, different ACH application. If the receiving business needs more extensive remittance detail, compare CCD with CTX and confirm what the bank supports.

{{think}}
Maya changes her direct deposit from checking to savings. The batch is still payroll and credits only. Which code changes in this example?
{{reveal}}
The entry’s transaction code changes from 22 to 32. PPD and 220 still describe the batch.
{{/think}}

{{check:A batch is marked service class 220 and contains a live checking debit. What should the reviewer investigate?|The entry direction conflicts with the credits-only batch classification.|The SEC code always overrides the batch classification.|A checking debit is a credit because its account type is checking.}}

[Source: Nacha’s ACH File Details](https://achdevguide.nacha.org/ach-file-details)
