---
title: "From pain.001 to ACH: Trace Invoice 0042"
level: 200
category: U.S. ACH
num: 712
summary: "Compare a corporate credit instruction with the data that appears in an illustrative ACH entry."
minutes: 5
updated: 2026-12-06
tags: [ACH, payment rails]
related: [302-pain-001, ach-read-first-file, ach-returns]
status: published
---

> **The problem first.** A U.S. company sends its bank a corporate ISO 20022 credit instruction for $400 against Invoice 0042. The supplier receives an ACH credit. Where did the XML go?

## Compare the two sides

The bank can receive a **pain.001** as the customer instruction and generate ACH records for the chosen route. The table is a teaching comparison; consult the agreed bank profile for exact mappings and requirements.

| In the customer instruction | On the ACH side |
| --- | --- |
| Instructed amount: USD 400.00 | Monetary entry amount: 40000 cents in this example. |
| Supplier and destination account | Receiver and account fields, formatted for the chosen ACH application. |
| Remittance: Invoice 0042 | Payment-related information in addenda when supported by the selected entry class and mapping. |
| Customer’s reference | Preserve correlation using the profile and bank records. An ACH trace number identifies the generated ACH entry. |
| Bank processing choices | The originating side determines batch grouping, supplies control totals, and assigns ACH entry references. |

An ACH entry carries fields suited to its network. A mapping needs to say what happens when the ACH field cannot carry the source detail. For example, the amount may fit exactly while remittance capacity depends on the SEC code and addenda format.

## What comes back?

A bank can provide customers with an ISO 20022 view of ACH outcomes. Nacha’s mapping guides cover debit initiation with **pain.008** and mappings from ACH reject/return information to **pain.002** and **camt.053**. The bank’s offered profile determines what the customer actually receives.

{{check:Who gives the generated ACH entry its ACH trace number?|The originating side as part of ACH file preparation|The original invoice itself|The supplier’s XML parser}}

{{embed:ach:iso-bridge}}

[Source: Nacha’s ISO 20022-to-ACH mapping guides](https://www.nacha.org/content/iso-20022-ach-mapping-guide-tools)
