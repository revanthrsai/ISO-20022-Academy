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

**Practice schedule.** On an illustrative Tuesday, the bank’s customer intake cutoff is 1:30 p.m. ET and its eligible operator window closes at 2:00 p.m. ET. A second operator window closes at 4:00 p.m. ET. The customer uploads at 1:45 p.m. ET with Tuesday as the effective date. Can the customer promise Tuesday settlement? No. The bank’s first customer cutoff was missed, and the second operator window helps only if the bank can still submit eligible entries into it.

## Read the schedule with a real question

Before promising a date, identify the bank’s intake cutoff, which operator and window apply, and the effective date and eligibility of the actual entry. Use the published schedule for the particular service and check the time zone and banking day. The [FedACH SameDay service](https://www.frbservices.org/financial-services/fedach-services/same-day-service/) lists the eligibility conditions separately from the schedule.

{{check:A file was accepted before the operator cutoff but has a future effective entry date. Can you infer same-day settlement?|No. Check the requested date, eligibility, and the applicable schedule.|Yes. Operator acceptance overrides the future date.|Yes, as long as all transactions are credits.}}

[Source and further reading](https://www.frbservices.org/resources/resource-centers/same-day-ach-resource-center/fedach-processing-schedule/)
