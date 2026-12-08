---
title: "Accepted, Settled, or Posted?"
level: 100
category: U.S. ACH
num: 703
summary: "Find the evidence behind each stage of an ACH payment before telling someone it went through."
minutes: 5
updated: 2026-12-06
tags: [ACH, payment rails]
related: [ach-basics, ach-returns, 102-clearing-and-settlement]
status: published
---

> **The problem first.** Payroll’s portal says the file was accepted. Maya asks if she can spend the salary. What can the payroll team confirm?

## Three events with different evidence

| Event | What it can tell you |
| --- | --- |
| File acknowledgment | The receiver of the file acknowledged receipt or processing at the level described by that acknowledgment. |
| Interbank settlement | The banks’ settlement obligations were discharged for the relevant entries. |
| Customer posting | The receiving bank recorded an entry on the customer’s account. |

Read the report from the right participant. A file acknowledgment may not say anything about Maya’s individual entry. A bank may prepare internal ledger entries before posting them. In the worked example the records are separate, and the precise timing and accounting vary by institution and service.

{{think}}
The employer has a file receipt, but Maya’s bank shows no account credit. What would you check before sending another payment?
{{reveal}}
Find Maya’s individual entry, check the applicable processing window and reported status, and look for a return or confirmation. A second submission could duplicate a payment still in progress.
{{/think}}

## Back to the shared concepts

{{link:article:102-clearing-and-settlement|Clearing and settlement}} explains why agreeing obligations and discharging them are separate. In ACH, processing windows and effective dates help determine when entries are handled. The next lesson shows what information the file carries.

{{check:You have an accepted file receipt, a matching interbank settlement report, and no customer account evidence. What can you tell Maya?|The batch settled between banks. The account credit still needs separate confirmation.|The account credit necessarily posted, because the file report matched.|It was rejected because an account statement is not in evidence.}}

[Source: Nacha’s ACH Developer Guide](https://achdevguide.nacha.org/index.php/how-ach-works)
