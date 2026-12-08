---
title: "ACH Debit Authorization: Who Gave Permission?"
level: 100
category: U.S. ACH
num: 704
summary: "Separate authorization, account validation, and transaction processing in an online bill collection."
minutes: 6
updated: 2026-12-06
tags: [ACH, payment rails]
related: [ach-participants, ach-debit-mapping, ach-return-codes]
status: published
---

> **The problem first.** Maya adds a new account to her utility’s online autopay. The routing and account fields look valid. Can the utility collect the first bill on that evidence alone?

## Three checks answer different questions

| Check | Question it answers |
| --- | --- |
| Authorization | Did Maya give permission for the debit under the applicable terms? |
| Account validation | Is the account valid for the intended use under the applicable rule? |
| Processing checks | Does this instruction meet the bank’s format, business, and fraud controls? |

For this illustrative online consumer collection, **WEB** is the relevant SEC context. Nacha’s WEB debit rule calls for account validation before first use of an account number and after a change, as part of commercially reasonable fraud detection. The evidence of authorization still matters on its own.

In the case file, the account-validation service marks Maya’s account valid, but the utility cannot find the authorization for the amount it intends to debit. Stop before origination and obtain or verify that authorization. The validation result remains useful as separate evidence about the account.

## What the payment team keeps

Record how permission was obtained, the terms it covered, the identifiers needed to find that evidence, and any changes or revocation. The exact authorization form, notices, retention, and permitted response to a dispute depend on the applicable rules and bank procedures.

{{check:A customer’s account validation passed, but the business has no record of permission for this collection. What should the team do?|Hold the debit while it obtains or verifies the applicable authorization.|Debit the account because validation proves consent.|Send a prenote in place of obtaining permission.}}

[WEB debit account-validation rule](https://www.nacha.org/rules/supplementing-fraud-detection-standards-web-debits)

[Source and further reading](https://achdevguide.nacha.org/index.php/how-ach-works)
