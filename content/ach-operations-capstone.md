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

{{think}}
Write a two-sentence update to payroll. Say what happened to each employee and which action is pending. Avoid promising Jordan a second payment until the team verifies the account correction and follows its reissue process.
{{reveal}}
Maya and Sam posted, and the receiving bank’s correction for Sam will be handled for future runs. Jordan’s account-closed return is linked to his original entry, and payroll will verify corrected details before deciding how to reissue it.
{{/think}}

## Explain the outcome to payroll

The file receipt is evidence about the submission. These three reports describe distinct outcomes. Use the original instructions, individual references, and subsequent events to explain which salary was received, which came back, and which requires a data correction. If the journal and statement totals disagree, reconcile the events by date and source before issuing another file.

{{check:Maya posted, Jordan returned, and Sam posted with a NOC. Which payroll records should change right now?|Link Jordan’s return to his original, queue Sam’s approved data correction for future use, and leave Maya’s payment alone.|Resend the full batch with new trace numbers.|Mark all three payments returned because one exception occurred.}}

[Source and further reading](https://achdevguide.nacha.org/index.php/how-ach-works)

{{embed:workshop:ach-return-reversal-noc|Practice three exception decisions}}
