---
title: "Structured Addresses: What to Prepare for CBPR+"
level: 600
category: Field Guides
num: 603
summary: "Recognize fully structured and hybrid CBPR+ address formats and learn where the source data comes from. Swift postponed the original November 2026 cutover."
minutes: 6
updated: 2026-12-06
tags: [structured address, pstladr, cbpr+, postal address migration, screening]
related: [301-pacs-008, 208-the-end-of-mt, 601-remittance-information]
earnedSkill: "Recognize fully structured, hybrid and free-text-only postal addresses, and explain when the CBPR+ rule applies."
status: published
---

> **The problem first.** A sanctions screening system is checking a payment against a watchlist. The address field says `24 KAREN ROAD FLAT 3B NAIROBI KENYA REF INV 22`. Is `KAREN` a street, a town, a person's name, or a reference someone jammed into the wrong line? A human can guess. The machine screening forty payments a second cannot — so it flags a genuine invoice settlement, and it sits in a compliance queue for two days. Multiply by an industry.

The address is the last great free-text swamp in payments. Names got identifiers, banks got BICs, accounts got IBANs — but the humble postal address spent fifty years as whatever a clerk typed into four lines. The field where ISO 20022 fixes it is **`PstlAdr`**, and you can reason out the fix from that screening machine's problem.

## What does the machine actually need?

{{think}}
The screening system can't tell which word in `NAIROBI KENYA` is the town and which the country, or whether `KAREN` is a street or a name. So it over-flags and good payments queue.

What single change to how the address is *stored* removes the guessing — and which parts of an address matter most to that machine?
{{reveal}}
Give every part of the address its own **named element**: `StrtNm` (street), `BldgNb` (building number), `PstCd` (postcode), `TwnNm` (town), `Ctry` (country, as a two-letter code that can never be mistaken for a word in the street). Now a machine reading `<TwnNm>Nairobi</TwnNm><Ctry>KE</Ctry>` knows, with zero guessing, which part is the town and which the country.

The intelligence isn't in any single element — it's that the meaning is *labelled*. And the two labels screening cares about most are **town and country**: they turn "flag anything containing this word" into "flag this town in this country."
{{/think}}

## The address formats and Swift’s revised timetable

Swift postponed the planned November 2026 removal of fully unstructured postal addresses from FI-to-FI CBPR+ payment messages. Check the applicable release and usage guideline for the message you are sending. See [Swift’s revised CBPR+ roadmap](https://www.swift.com/sites/default/files/files/cbpr-phase2_roadmap_detailed.pdf#page=3).

For the structured-address design, a **fully structured** address uses named elements with no `AdrLine`. A **hybrid** address uses `TwnNm` and `Ctry` in named elements and may include up to two `AdrLine` elements of up to 70 characters each. Check the applicable usage guideline for agent identification by BIC and message-specific exceptions. For corporate instructions such as `pain.001`, check the receiving provider’s requirements.

{{flow:Where an address is born and judged|Customer record ~ the address lives in a bank's database|-> pain.001|Debtor's bank ~ carries it into the instruction|-> pacs.008|Screening systems ~ parse TwnNm and Ctry at every hop|-> verdict|Compliance ~ clean pass or a two-day queue}}

The payments community adopted the change to improve data quality and transparency. Separating town and country from the street text gives screening systems clearer inputs.

| Shape | Illustrative address fields |
| --- | --- |
| Free text | `AdrLine = 24 Karen Road, Nairobi, Kenya` |
| Hybrid | `TwnNm = Nairobi`, `Ctry = KE`, `AdrLine = 24 Karen Road` |
| Fully structured | `StrtNm = Karen Road`, `BldgNb = 24`, `TwnNm = Nairobi`, `Ctry = KE` |

Compare those shapes against the usage guideline for the release you are actually using.

## Why can the address still be wrong?

{{think}}
A bank's payment engine can emit flawless structured XML. Yet its customer records may still contain addresses stored as free text. If the message format supports structure, why is the data still a blob — and what does that tell you the real project is?
{{reveal}}
Because the message can only emit what the **customer database** holds. If the customer master stores addresses as three untyped lines captured in 1998, there is *nothing structured to emit* — the engine faithfully outputs the blob it was given.

So the deadline isn't really a message-formatting task; it's a **data-cleansing** project across millions of stored customer records. The XML is easy. Having the structured data behind it is the hard, unglamorous part — the deadline is about databases wearing XML clothes.
{{/think}}

{{aside:model|The mental model}}
**The data starts upstream.** When the applicable guideline requires either structured format, a supplied address arrives **fully structured** (no `AdrLine`) or **hybrid** (`TwnNm` + `Ctry` structured, plus ≤2 free-text lines). A structured address is easy to write and hard to *have* — the data has to exist upstream.
{{/aside}}

{{aside:chair|From the engineer's chair}}
`PstlAdr` elements: `StrtNm`, `BldgNb`, `PstCd`, `TwnNm`, `Ctry` (2-letter), with `AdrLine` as the legacy free-text escape. Check the service’s message scope and repair the data in the original instruction where possible. And validate that `Ctry` is a real ISO country code, not a word hiding in a line.
{{/aside}}

{{aside:breaks|Where it breaks}}
- **The database, not the message.** Perfect XML over a 1998 blob emits a blob. The real work is data cleansing.
- **Country hiding in a line.** `AdrLine` says "SINGAPORE" but `Ctry` is absent or wrong. In a profile that requires `Ctry`, an absent value can cause rejection and a wrong value can misdirect screening.
- **Structure faked, not made.** A converter shovels the whole blob into `StrtNm` to pass validation — now screening confidently parses garbage.
- **Corporates left behind.** Banks fix their own channels, but corporate `pain.001` files keep arriving with blob addresses — each a repair, a delay, or a rejection.
{{/aside}}

{{aside:map|The map}}
Follow the address across the payment flow.

- Where it rides → {{link:article:301-pacs-008|pacs.008}}.
- The previous deadline this follows → {{link:article:208-the-end-of-mt|the end of MT}}.
- Its sibling structured-data field → {{link:article:601-remittance-information|remittance information}}.
{{/aside}}

{{aside:ref|Reference card}}
- **`PstlAdr`** gives every address part a named element: `StrtNm`, `BldgNb`, `PstCd`, `TwnNm`, `Ctry`.
- **CBPR+ timing.** Swift postponed the original November 2026 cutover. Check the applicable release.
- **Two shapes:** fully structured (no `AdrLine`) or hybrid (`TwnNm`+`Ctry` structured + ≤2 lines).
- **Minimum for these structured formats:** town and country in designated fields.
- **The real project is data cleansing** upstream, not message formatting.
{{/aside}}

{{embed:explorer:PACS.008|See PstlAdr in a live pacs.008}}
{{embed:article:208-the-end-of-mt|How Swift’s payment instructions moved to ISO 20022}}

{{check:An address has TwnNm Nairobi, Ctry KE, and one AdrLine with the street. What format is this?|Hybrid in the illustrated profile, because it combines designated town and country with a free-text line.|Fully unstructured because any AdrLine makes all fields free text.|Fully structured because both town and country are present.}}
{{check:What distinguishes a hybrid address from a fully structured one?|Hybrid keeps up to two free-text AdrLine elements alongside structured town and country; fully structured has no AdrLine at all|Hybrid is only allowed for domestic payments|Hybrid addresses skip the country code}}
{{check:A converter stuffs an entire legacy address blob into StrtNm and the message validates. What's the problem?|Screening systems now parse wrong data with full confidence, defeating the purpose of the mandate|Nothing, validation passing means the address is fine|The message will be rejected by the schema}}
