---
title: "Effective Dates, Cutoffs, and Same Day ACH"
level: 100
category: U.S. ACH
num: 705
summary: "Work out why a file accepted today may settle on a different banking day."
minutes: 6
updated: 2026-12-06
tags: [ACH, payment rails]
related: [ach-settlement, ach-file-headers, ach-payroll-worked]
status: published
---

> **The problem first.** Two employers upload their payroll files on the same afternoon. One settles that day. The other was deliberately dated for a future banking day. What determines the difference?

## Put each date on the right clock

- **File creation date:** when the file was prepared.
- **Effective entry date:** the date the originator asks for the batch to be processed, subject to the applicable rules.
- **Transmission deadline:** when the relevant service must receive the file for a processing window.
- **Settlement date:** when the entries settle under that service’s schedule.
- **Customer posting and availability:** what the receiving institution does under the applicable rules.

The bank’s cutoff for its customer can be earlier than its operator’s cutoff. Same Day ACH has processing windows and eligibility conditions. A future-dated entry, a missed deadline, or an ineligible entry changes the result.

## Read the schedule with a real question

Before promising a date, identify the bank’s intake cutoff, which operator and window apply, and the effective date and eligibility of the actual entry. Use the published schedule for the particular service and check the time zone and banking day. The [FedACH SameDay service](https://www.frbservices.org/financial-services/fedach-services/same-day-service/) lists the eligibility conditions separately from the schedule.

{{check:Does a portal saying “file accepted today” establish same-day settlement?|No. Check effective date, eligibility, and the applicable window|Yes. Acceptance triggers real-time settlement|Yes, if the file has only one batch}}

[Source and further reading](https://www.frbservices.org/resources/resource-centers/same-day-ach-resource-center/fedach-processing-schedule/)
