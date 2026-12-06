---
title: "From pain.008 to ACH: Follow a Bill Collection"
level: 200
category: U.S. ACH
num: 713
summary: "Read the customer’s direct debit instruction alongside an illustrative ACH debit entry."
minutes: 6
updated: 2026-12-06
tags: [ACH, payment rails]
related: [ach-authorization, ach-iso-mapping, ach-return-codes]
status: published
---

> **The problem first.** A utility’s treasury system sends its bank an ISO 20022 collection instruction. The bank transmits an ACH debit. Which data can it map directly, and what decisions still need to happen?

## Separate instruction from network entry

In this illustration, the utility supplies a **pain.008** instructing collection of $100 from Maya. Its ODFI uses an agreed profile to map the collection to the applicable ACH application. Assume the authorization was obtained online and the applicable WEB debit requirements are met.

| Business information | Illustrative ACH treatment |
| --- | --- |
| $100.00 to collect | Debit entry amount of 10000 cents |
| Account to debit | Receiver’s account, with routing and account data required by the profile |
| Online consumer debit context | WEB batch in this scenario |
| Receiver’s checking account | Transaction code 27 in this scenario |
| Customer’s collection reference | Retain a correlation to the ACH entry and its originating trace |

The bank still needs authorization and account-validation handling, suitable batch controls, and the correct routing information. Those decisions depend on the service agreement and the entry being originated.

## Read the result in the customer’s format

A return can travel back through ACH while the utility receives customer reporting in another format. Nacha publishes examples for mapping ACH reject and return data into **pain.002** and **camt.053**. Check the chosen bank profile before assuming which fields will appear in a particular report.

{{check:Does a pain.008 directly select the ACH Network format for every bank?|The agreed bank profile determines how to map the instruction|Yes, every pain.008 is automatically a WEB entry|Yes, all ACH operators receive pain.008 XML as the ACH file}}

[Source and further reading](https://www.nacha.org/content/iso-20022-ach-mapping-guide-tools)
