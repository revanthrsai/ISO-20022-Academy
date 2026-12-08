---
title: "ACH Return Codes: Decide What to Check Next"
level: 300
category: U.S. ACH
num: 716
summary: "Distinguish funding, account, and authorization returns using payment-desk scenarios."
minutes: 6
updated: 2026-12-06
tags: [ACH, payment rails]
related: [ach-returns, ach-authorization, ach-notification-of-change]
status: published
---

> **The problem first.** A utility sees several returned collections on the same morning. One was short of available funds. Another was sent to a closed account. A customer says they authorized autopay, but the amount was wrong. Should operations use the same response for all three?

| Situation | Code to investigate | First question |
| --- | --- | --- |
| Insufficient available funds | R01 | Did the original entry meet the conditions for any permitted reinitiation? |
| Account closed | R02 | Has the originator verified updated account details? |
| Consumer says the originator was not known or authorized | R10 | What evidence establishes the authorization? |
| Consumer says an existing authorization’s terms were not followed | R11 | What term differed, such as amount or timing? |

## Resolve the facts behind the code

First match the return to the original trace and the originating business event. Then confirm the account type, actual reason, and relevant dates. The reported code is a starting point for investigation. The rules for deadlines, documentation and any reinitiation depend on the entry and circumstances. A retry can make an unresolved authorization or account problem worse.

{{check:The consumer recognizes the merchant and authorized a $50 debit, but $500 was debited. Which evidence is needed?|Compare the entry to the agreed terms and investigate the applicable terms-of-authorization return category.|Treat it as an account-closed return because the amount differs.|Assume any amount is authorized because the merchant is recognized.}}

[Sources for originators](https://www.nacha.org/content/ach-risk-management)

[Source and further reading](https://www.nacha.org/rules/differentiating-unauthorized-return-reasons)
