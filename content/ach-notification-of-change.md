---
title: "Notification of Change: Fix the Next Entry"
level: 300
category: U.S. ACH
num: 719
summary: "Work through a correction from the receiving bank and separate it from a return."
minutes: 6
updated: 2026-12-06
tags: [ACH, payment rails]
related: [ach-zero-dollar, ach-return-codes, ach-reconciliation]
status: published
---

> **The problem first.** The receiving bank applies Maya’s payroll credit but sends a Notification of Change pointing to an account detail. The payroll team asks if it needs to pay Maya again.

## Identify the action requested

A Notification of Change, called **NOC**, reports corrected information about a previously originated ACH item. It can occur even when the associated payment posted. In this example the correction is for subsequent payroll runs, and the original credit remains recorded.

{{flow:Handle the correction|RDFI ~ identifies a detail that needs correction|-> NOC|ODFI ~ passes the change to the originator’s process|-> verify and update|Originator ~ applies the authorized change before future entries as required}}

A payroll ticket should link the NOC to the original trace, record the correction received and when it was processed, identify the approved update for future entries, and retain separate evidence of the original credit’s status.

## Keep a traceable update

Match the NOC to the original entry and confirm which field changed. Update the responsible source record through the applicable process and keep evidence of the change. Check the current rules and the bank’s instructions for required timing and handling. Avoid treating every zero-dollar record as a failed payment or automatically re-sending the associated amount.

{{check:A NOC supplies corrected account data and the matching credit already posted. What actions belong on the operations ticket?|Record the correction under the applicable process for future entries and retain the original posting evidence.|Reverse the original automatically and pay both account numbers.|Treat the correction as confirmation that the original credit returned.}}

[Source and further reading](https://www.frbservices.org/wp-content/uploads/agree-instructions-revised.pdf)

{{embed:workshop:ach-return-reversal-noc|Decide which action fits}}
