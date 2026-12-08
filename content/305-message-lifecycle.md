---
title: "The Message Lifecycle: How the Families Move One Payment Together"
level: 300
category: Message Deep Dives
summary: "Meet the message families by following one payment. The customer instructs, banks exchange transfer messages, and account reporting helps the receiver reconcile it."
minutes: 8
updated: 2026-12-06
tags: [message-lifecycle, pain, pacs, camt, head, end-to-end, EndToEndId, UETR]
related: [301-pain-family, 302-pacs-family, 303-camt-family, 304-head-admi]
earnedSkill: "Trace one payment end-to-end through pain, pacs, and camt inside their head envelopes, name which family owns each step, and explain how one reference threads the whole journey so a payment crossing many banks reads as one."
num: 301
status: published
---

> **The problem first.** Bob taps “Send” to pay Sweety ₹33,000 for Invoice 0042. One tap starts several conversations. Bob’s bank needs an instruction, the banks need to arrange the transfer, and Sweety needs a record of the credit to match it to her invoice.

Start with three roles: **pain** carries customer instructions and their status; **pacs** carries interbank payment instructions and status; **camt** includes account reporting and other cash-management messages. Think of the Business Application Header as an envelope used where the service requires it. You only need this map before reading the XML.

## Put the families in order

{{think}}
You've got four families: **pain** (a customer instructs their bank), **pacs** (banks move money between themselves), **camt** (reports what happened), and **head** (the business header used by some services). Bob taps send once.

Lay out the messages in the order they'd fire, and say who's talking to whom at each step.
{{reveal}}
1. **pain.001** — Bob's app instructs *his own bank*. The only step a customer touches. *(pain)*
2. **pain.002** — his bank validates and replies "accepted." A tick, no money moved yet. *(pain)*
3. **pacs.008** — his bank becomes the debtor agent and sends the interbank transfer toward Sweety's bank. *The handoff: pain ends, pacs begins.* *(pacs)*
4. **pacs.002** — Sweety's bank applies the funds and reports "settled" back up the chain. (Or a **pacs.004** return, if her account was closed.) *(pacs)*
5. **camt.054** — her bank fires "₹33,000 just arrived," which her ERP matches to Invoice 0042 on the spot. *(camt)*
6. **camt.053** — at day's end, the statement closes the books and reconciliation is done. *(camt)*

On a leg that requires a Business Application Header, the business `Document` is accompanied by `AppHdr` (`head.001`). The corporate channel and reporting service may package their messages differently.
{{/think}}

{{embed:explorer:PACS.008|Inspect the pacs.008 that carries the money}}

## What makes six messages one payment?

{{think}}
Six messages. Several banks. Two countries. Two message families that never speak to each other directly. And yet everyone agrees it's *one* payment, trackable and reconcilable as a single thing. What single mechanism makes that true?
{{reveal}}
A small set of references, set at the start and preserved to the end:

- **`EndToEndId`** — Bob's own reference (`BOB-INV0042`). Set in the pain.001, carried untouched by the pacs.008, surfacing again inside the camt.054 entry. It's why "Invoice 0042" is recognisable from the first tap to the final statement.
- **`UETR`** — the globally unique id stamped on the interbank leg, the engine behind "where is my payment right now?"

Lose the thread and you have six unrelated messages. Keep it and you have one payment. That preservation *is* the lifecycle's spine.
{{/think}}

## The map, one line per family

- **pain** — the customer's side of the glass: instruct (pain.001), get a receipt (pain.002).
- **pacs** — the interbank engine room: move the money (pacs.008), confirm or return (pacs.002 / pacs.004).
- **camt** — closing the loop: notify (camt.054), then state and reconcile (camt.053).
- **head & admi** — the business header and separate administrative messages, where the service uses them.

Read those four lines top to bottom and you've read the life of a payment.

{{aside:model|The mental model}}
**One configured flow.** A customer instructs using `pain`, banks exchange payment and status information using `pacs`, and account reporting uses `camt`. Which reports arrive, which identifiers they expose, and how they are packaged depend on the service.
{{/aside}}

{{aside:chair|From the engineer's chair}}
The two handoffs are where bugs live. pain → pacs happens when the bank builds the pacs.008 from the accepted pain.001 — carry `EndToEndId`/`UETR` across it or reconciliation dies downstream. And the pacs.002-vs-pacs.004 fork (confirmed vs returned) is the branch your processing has to handle explicitly; a returned payment isn't a failed one, it's money coming back that must be matched to the original via `Orgnl*` references.
{{/aside}}

{{aside:breaks|Where it breaks}}
- **Expecting one message to do it all.** No single message fits every leg — different speaker, listener, and job each time. A system that models a payment as one message can't represent its real life.
- **Losing the thread.** Drop or rewrite `EndToEndId`/`UETR` at a hop and the six messages stop being one trackable payment.
- **Assuming a fixed order without the fork.** Step 4 can be a confirmation *or* a return; treating "no pacs.002 yet" as failure (or a pacs.004 as success) both mislead.
{{/aside}}

{{aside:map|The map}}
Each leg's own deep dive:

- The customer side → {{link:article:301-pain-family|the pain family}}.
- The interbank side → {{link:article:302-pacs-family|the pacs family}}.
- The reporting side → {{link:article:303-camt-family|the camt family}}, wrapped by {{link:article:304-head-admi|head & admi}}.
{{/aside}}

{{aside:ref|Reference card}}
- **Order:** pain.001 → pain.002 → pacs.008 → pacs.002 (or pacs.004) → camt.054 → camt.053.
- **Who talks:** pain = customer↔bank; pacs = bank↔bank; camt = bank→customer; head wraps all.
- **The handoff:** pain → pacs when the bank builds the pacs.008.
- **The thread:** `EndToEndId` links the customer instruction and `UETR` identifies the tracked interbank transaction where the service uses it. Check which references each report provides.
- **admi** keeps the rails open underneath.
{{/aside}}

{{embed:playground|Take a live message into the Playground}}

## So what can you do now?

You can trace one payment end-to-end through pain, pacs, and camt, name which family owns each step and where one hands off to the next, identify the legs where the service uses a Business Application Header, and point to `EndToEndId` and `UETR` as the threads that let a payment crossing many banks still read as a single journey. Use this map as the starting point for the rest of Level 300.

{{check:Bob sends pain.001 and later sees a camt.053 entry. Where would you look for the interbank instruction in this worked flow?|The pacs.008 leg between financial institutions.|The customer’s pain.002 receipt, which itself executes the interbank transfer.|The statement, which sends a new interbank payment every time it reports a debit.}}

{{check:Why does one payment produce several different messages?|Each leg has a different speaker, listener, and job — no single message fits them all|Networks charge less for many small messages|Legacy rules require everything in triplicate}}
