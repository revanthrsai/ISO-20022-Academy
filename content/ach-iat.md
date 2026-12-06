---
title: "International ACH: Find the U.S. Leg"
level: 300
category: U.S. ACH
num: 722
summary: "Understand why an ACH entry can be part of an international payment even when its immediate destination is a U.S. bank."
minutes: 6
updated: 2026-12-06
tags: [ACH, payment rails]
related: [ach-codes, ach-iso-mapping, 503-cross-border-payment]
status: published
---

> **The problem first.** An operations analyst sees a U.S. routing number on an ACH entry. The payment instructions show that the overall transfer involves a financial agency outside the U.S. Is the routing number enough to decide the entry class?

## Look at the whole payment

An **International ACH Transaction**, or **IAT**, is the U.S. ACH network component of a qualifying international payment. The applicable definition looks at the overall path, including whether the transfer originates at, transits through, or is delivered to an account or facility of a financial agency outside the United States under the conditions in the rule.

An immediate U.S. bank address does not answer that question by itself. Neither does a foreign-sounding customer name. Understand the payment path and who provides each leg.

## Why the entry class matters

IAT has its own entry and addenda layouts, data requirements, and handling rules. Review the rulebook and the bank’s supported product and corridor. A domestic PPD or CCD example cannot be reused by simply changing three letters.

{{check:What should an analyst inspect when determining whether the domestic ACH leg is an IAT?|How the overall payment involves financial agencies inside and outside the U.S.|The spelling of the recipient’s name|The ACH trace number alone}}

[FedACH IAT FAQs](https://www.frbservices.org/resources/financial-services/fedach-services-resources/ach-faq/international-ach-transaction-iat-faq/)

[Source and further reading](https://www.nacha.org/rules/definition-iat-entries)
