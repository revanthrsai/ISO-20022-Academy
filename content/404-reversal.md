---
title: "Reversal: When the Originating Side Can Correct an Error"
level: 400
category: Exceptions
num: 405
summary: "Compare an eligible reversing entry with a recall request and a return. Check the rail, original transaction, and permissible reason first."
minutes: 7
updated: 2026-12-08
tags: [reversal, pacs.007, pain.007, exceptions, ACH]
related: [403-recall, 402-return, ach-reversals]
earnedSkill: "Identify the originating side, check the rail’s reversal rules, and explain the direction of the correcting entry."
track: deep-dive
status: published
---

> **The problem first.** Sweety’s gym should collect ₹2,000 from Bob. An error causes it to collect ₹20,000 instead. The original collection has settled. What should her payment team check before sending anything else?

## Confirm the error and the authority to correct it

Find the original instruction, confirm the amount and direction, and establish whether the scheme allows a reversal for this error. Check the applicable time window, required references, and any notices. This exercise assumes the service permits the correction and the conditions are met.

In an ISO 20022 service that uses these messages, a customer may initiate a reversal request to its bank with **pain.007**. A bank can use **pacs.007** for an interbank reversal when the relevant profile supports it. The original references connect the two entries. Check the profile for whether a separate corrected collection is required and how recovery is confirmed.

| Original event | Direction of funds |
| --- | --- |
| Erroneous debit collection | From Bob’s side toward Sweety’s side |
| Eligible reversing entry | From Sweety’s side back toward Bob’s side |

The original settlement remains part of the history. Record the reversal as a new event, and confirm its outcome before telling Bob his account has been credited.

## Compare a credit reversal on another rail

A U.S. employer accidentally sends an eligible duplicate **ACH credit**. Under Nacha’s applicable rules, the originating side can send a **reversing debit** if the conditions and time window are met. The correction is an ACH entry. The gym’s example uses ISO 20022 message definitions through its own service. Both examples start with the originating side verifying the error and applicable authority.

{{check:An employer sent a duplicate ACH payroll credit. The bank confirms the reversal conditions are met. What correction fits?|A reversing debit for the duplicate credit under the applicable ACH rules|A pacs.007, because all rails use the same reversal message|A Notification of Change, because the original entry settled}}

{{check:A sender finds a mistaken credit on a service that only offers a recall for this case. What is the next step?|Send the permitted recall request and wait for the outcome before reporting recovery.|Send a reversing debit because another rail permits one.|Mark the original payment refunded as soon as the request is sent.}}

{{embed:article:ach-reversals|Compare the ACH payroll reversal}}

[ISO 20022 message definitions](https://www.iso20022.org/iso-20022-message-definitions) · [Nacha reversal guidance](https://www.nacha.org/news/second-chance-understanding-ach-reversals)
