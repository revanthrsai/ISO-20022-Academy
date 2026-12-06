---
title: "ACH Capstone: One Batch, Three Different Outcomes"
level: 300
category: U.S. ACH
num: 723
summary: "Investigate a cleared entry, a returned entry, and a correction without paying anyone twice."
minutes: 6
updated: 2026-12-06
tags: [ACH, payment rails]
related: [ach-payroll-worked, ach-notification-of-change, ach-reconciliation]
status: published
---

> **The problem first.** It’s payroll morning. The bank accepts one file with three salary instructions. Later, you receive a posting confirmation for Maya, an account-closed return for Jordan, and a Notification of Change for Sam, whose original posting is already confirmed.

## Build the case before choosing an action

| Employee | Evidence | Operational decision |
| --- | --- | --- |
| Maya | Matching credit on the account report | Recognize the payment as posted and close that inquiry. |
| Jordan | Return with a closed-account reason, matched to the original trace | Resolve the return and obtain verified details before arranging a permitted replacement. |
| Sam | Matching posting confirmation and a NOC | Handle the corrected detail for future instructions. |

## Explain the outcome to payroll

The file receipt is evidence about the submission. These three reports describe distinct outcomes. Use the original instructions, individual references, and subsequent events to explain which salary was received, which came back, and which requires a data correction. If the journal and statement totals disagree, reconcile the events by date and source before issuing another file.

{{check:Which employee’s case calls for correcting data for future runs while the original credit stays recorded?|Sam’s NOC case|Maya’s confirmed credit|Jordan’s returned entry}}

[Source and further reading](https://achdevguide.nacha.org/index.php/how-ach-works)
