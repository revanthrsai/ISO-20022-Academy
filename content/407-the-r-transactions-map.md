---
title: "The R-transactions: One Map of Every Way a Payment Fails"
level: 400
category: Exceptions
num: 401
summary: "Reject, return, recall, reversal, refusal: five R-words that sound interchangeable and absolutely aren't. Two questions sort every failure into its place, and once you have the map, you'll never confuse them again."
minutes: 6
updated: 2026-12-06
tags: [r-transactions, reject, return, recall, reversal, exceptions]
related: [401-reject, 402-return, 403-recall, 404-reversal]
earnedSkill: "Classify any failed payment with two questions (settled yet? who acts?), name the message each R-transaction uses, and see the whole exceptions shelf as one system instead of five separate stories."
status: published
---

> **Five words, one angry customer.** A payment has gone wrong, and on the ops floor five words start flying: reject, return, recall, reversal, refusal. They sound like synonyms. They are not. Each names a different failure, at a different moment, by a different party, fixed by a different message — and the wrong word on a bank-to-bank call sends the other side hunting in the wrong system.

This shelf walked you through the exceptions one at a time. This is the map you'd tape to the wall. And you can derive it, because it needs only the smallest possible set of questions.

## Find the two questions

{{think}}
Five R-words, and memorising five definitions is how you mix them up under pressure. Instead, find the *fewest questions* that place any failed payment into exactly one bucket.

What are they? (Hint: think about what changes the *cost* of a fix, and about *who* is even allowed to act.)
{{reveal}}
Two questions do it:

1. **Has the payment settled yet?** Before settlement, no money moved — a failure is just *information*. After settlement, money sits in the wrong place — fixing it means *moving money again*.
2. **Who acts: the receiver, the sender, or the originator?** The party entitled to act determines which R-transaction fires and what it may assume.

Two questions, five residents. That's the whole map.
{{/think}}

### Same problem, two moments

Bob sends Invoice 0042 to Sweety’s old, closed account. Assume an interbank credit transfer on a rail that uses the messages below.

- **Caught before interbank settlement:** the receiving side rejects the instruction. Read the reason on the rejecting `pacs.002`. There are no settled interbank funds to send back.
- **Caught after interbank settlement:** the receiving bank has the funds but cannot credit the closed account. It initiates a return, illustrated here with `pacs.004`, referencing the original transfer.

The closed account is the same in both cases. Settlement is the fact that changes the response. If the sender spots a mistake and asks for the money back, that is a different action: a recall request.

## The five residents

- **Reject — before settlement, receiver refuses.** Any party says no before value moves (bad account, failed screening, no funds). A status (`RJCT` in a pacs.002/pain.002). Nothing to give back.
- **Refusal — before settlement, the debtor's side declines a pull.** The niche cousin of the reject, in the direct-debit world: the debtor (or their bank) declines a collection before it settles. Same "no money moved," different initiator.
- **Return — after settlement, receiver sends it back.** Funds arrived but can't be applied. The receiving bank acts on its own with a `pacs.004`. Nobody asked.
- **Recall — after settlement, sender asks.** The sender erred and the money landed correctly. It can only *request*: `camt.056` asks, `camt.029` answers, and only a yes produces the `pacs.004`.
- **Reversal:** the originating side sends a correcting entry when the rail permits it. Some ISO services use `pacs.007`. Nacha permits eligible reversals of ACH credits and debits, using ACH records.

{{flow:Choose the next action|Identify the payment and rail ~ find the original entry and applicable rules|-> status evidence|Confirm the event ~ accepted, settled, posted, or unknown|-> who acts?|Identify the actor ~ sender, receiver, or originating side|-> check eligibility|Choose an action ~ request, return, reversal, or investigation as the service allows}}

## The line that splits the map

Settlement matters because a return or reversal can be a new settlement event linked to the original. An in-flight cancellation or investigation can occur without moving any funds. First check the original status and then the action permitted by the rail.

## Why can a recall be refused but a return can't?

{{think}}
Return and recall both happen after settlement, and both can put money back. Yet a return just happens, while a recall is a request the other side can refuse. What deeper thing does question two ("who acts?") actually encode, that explains the difference?
{{reveal}}
**Authority comes from the applicable rules.** A receiving institution can initiate an eligible return. A sending institution can request cancellation or recovery. A reversal is an originating-side correction whose eligibility, timing, and handling depend on the rail.

"Who acts" is never arbitrary; it tracks *who is entitled to move the money without permission.* That's why recall is the only one where the answer can be "no."
{{/think}}

In the ISO service used here, a closed account discovered after settlement may lead to a `pacs.004` return. The same error discovered before settlement may lead to a reject. If the originating side made a duplicate, look up the permitted recovery or reversal mechanism before choosing a message.

{{aside:model|The mental model}}
**Ask what happened, who is acting, and which rail applies.** Settlement helps distinguish a reject from a funds-moving return in this example. A cancellation request can be made while a payment is in flight. A reversal needs a rule allowing the correcting entry.
{{/aside}}

{{aside:chair|From the engineer's chair}}
Everything right of the settlement line is *itself a payment*: a return (`pacs.004`) and a reversal (`pacs.007`) settle, carry `Orgnl*` references, and can themselves fail. So model R-transactions as payments with a back-reference, not as flags on the original — and remember a return can be returned (wrong account on the way home).
{{/aside}}

{{aside:breaks|Where it breaks}}
- **Recall treated as a right.** Booking incoming funds before the `camt.029` says yes — then the answer is no and the books are wrong twice.
- **A return without the original references.** A `pacs.004` with a missing `OrgnlUETR` arrives as an unidentifiable credit — money with no story, straight into an investigation.
- **Refusal and reject conflated in reporting.** Lumping them hides whether problems live debtor-side or in the chain.
- **Fixing the fix.** R-transactions are payments too; teams that forget get lost when a return itself bounces.
{{/aside}}

{{aside:map|The map}}
The whole shelf, on two axes:

- Region one, in full → {{link:article:401-reject|reject}}.
- The one that can be refused → {{link:article:403-recall|recall}}.
- The four letters that explain each → {{link:article:408-reason-codes|reason codes}}.
{{/aside}}

{{aside:ref|Reference card}}
- **Two questions:** settled yet? · who acts (receiver / sender / originator)?
- **Before settlement:** reject (receiver refuses) · refusal (debtor declines a pull). Information only.
- **After settlement in these examples:** a receiver may return funds, a sender may request recovery, or the originating side may send an eligible reversal.
- **The split is settlement;** the "who" is entitlement to move money without permission.
- **Funds movement:** a recall request or its response does not itself move funds. A return or reversal entry can settle separately.
{{/aside}}

{{embed:article:401-reject|Region one, in full: the reject}}
{{embed:article:403-recall|The one that can be refused: the recall}}

{{check:A sender requests recovery of a settled credit. A receiving institution separately has an unpostable entry. How do you distinguish the cases?|Use the actor, original status, and applicable rail rules. The first starts with a request; the second may qualify for a return.|Both are reversals because settlement has happened.|Both are rejects because neither customer can use the funds.}}
{{check:What does a successfully delivered cancellation request prove?|That the request reached the recipient. Check the decision and any separate funds movement.|That the original payment has already been reversed.|That the recipient’s bank has returned the money even if it has not decided the case.}}
{{check:Which R-transactions physically move money?|Return (pacs.004) and reversal (pacs.007), because they happen after settlement|Reject and refusal|All five of them}}
