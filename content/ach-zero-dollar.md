---
title: "Three Ways to Send a $0 ACH Entry"
level: 300
category: U.S. ACH
num: 718
summary: "Tell a prenote, zero-dollar remittance, and a Notification of Change apart by the job each one does."
minutes: 5
updated: 2026-12-06
tags: [ACH, payment rails]
related: [ach-codes, ach-iso-mapping, 601-remittance-information]
status: published
---

> **The problem first.** Three ACH entries show an amount of $0. One is sent before payday, one accompanies invoice information, and one comes back from the receiving bank. Do they do the same job?

| Entry | What it’s for | Example |
| --- | --- | --- |
| Prenotification | Check receiving account information before a live entry. | Payroll sends a savings-credit prenote before Maya’s first live salary. |
| Zero-dollar remittance | Carry payment-related information without transferring funds, where the entry class and rules permit. | A business sends eligible remittance detail to a trading partner. |
| Notification of Change (NOC) | Report corrected information for future entries. | The receiving side reports that the originator should update an account detail. |

Before reading the explanation, classify these three zero-dollar examples by their job.

| Clue | What to look for |
| --- | --- |
| A payroll test record sent before the first live salary | Whether its entry transaction code indicates a prenote |
| A trading-partner message with invoice data and no payment | Whether its eligible format supports zero-dollar remittance |
| A record from the receiving side with corrected account information | Whether it is a NOC and what correction the addenda specifies |

## Read the purpose before the amount

A savings-credit prenote uses transaction code **33** in this example. The later live savings credit uses **32**. A prenote can uncover an issue with receiving account information. It does not independently prove ownership, confirm available funds, or guarantee a future payment will post. Follow the applicable timing and handling rules before sending the live entry.

For a zero-dollar remittance or NOC, read the relevant entry and addenda type and check the scope of the applicable rules. These entries are about different actions. A NOC is a prompt to handle corrected information, while zero-dollar remittance conveys payment-related detail.

{{check:A zero-dollar record from the RDFI carries a correction for the next payroll. Which purpose fits?|Notification of Change.|Prenote sent ahead of the initial live payment.|Zero-dollar vendor remittance carrying invoice data.}}

[Sources: Nacha’s ACH Developer Guide](https://achdevguide.nacha.org/index.php/how-ach-works) and [Federal Reserve ACH services overview](https://www.frbservices.org/resources/resource-centers/business-banking-toolbox/small-to-medium-business-customers/ach-services-small-medium-customers/)
