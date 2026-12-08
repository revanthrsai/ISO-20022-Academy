---
title: "How to Read a Usage Guideline"
level: 600
category: Field Guides
num: 601
summary: "Find the right rulebook, compare it with the base XML schema, and repair one field in Bob’s payment for Invoice 0042."
minutes: 6
updated: 2026-12-06
tags: [usage guidelines, schema, validation, cbpr+, postal address]
related: [207-cbpr-and-hvps, 301-pacs-008, 603-structured-addresses]
earnedSkill: "Read a field rule for a named message and release, then explain why an address can fit the base schema and still fail the usage rule."
status: published
---

> **The problem first.** Bob sends a cross-border payment for Invoice 0042. An engineer checks the XML structure and the address looks legal. The service still refuses it. Which rule did the engineer miss?

## Find the rule that applies

1. **Read the full message identifier.** This example uses `pacs.008.001.08`. The XML schema (XSD) defines elements, order, types and how often elements can appear.
2. **Identify the service and release.** Which network or market will carry this message? Use that service’s guideline for the relevant release. This exercise applies the structured-address criteria from Swift’s original CBPR+ SR2026 plan. Swift postponed its rollout. Use the guideline for the release in service when validating a live payment.
3. **Find the exact field path.** Read `CdtTrfTxInf → Dbtr → PstlAdr`, the postal address of the debtor. Check the field itself and any conditions that refer to its parent or sibling fields.

## Compare one address against both rules

Bob’s address arrives as a single line. The XML below shows only the address block, inside the message’s namespace in the actual payment.

```xml
<PstlAdr>
  <AdrLine>24 Karen Road, Nairobi, Kenya</AdrLine>
</PstlAdr>
```

**Base XSD result for the address block.** In `pacs.008.001.08`, the `PostalAddress24` type makes `TwnNm` and `Ctry` optional and permits up to seven `AdrLine` elements of at most 70 characters. This one short line fits that schema type.

**Structured-address rule in this exercise.** A supplied address for this in-scope debtor must be fully structured or hybrid. Both require town and country in their designated elements. This address fails that rule. The comparison covers this address only. A complete payment still has other fields and checks.

## Repair the field

Before revealing the repair, write the full field path and name the rule layer that rejects the free-text-only example. Reuse that checklist on another field or service.

{{think}}
The customer record confirms the town is Nairobi, the country is Kenya, and the street address is 24 Karen Road. How would you preserve the street text in a hybrid address?
{{reveal}}
Use `TwnNm` for Nairobi and `Ctry` for the country code `KE`. Keep the street in one `AdrLine`. Use verified customer data to make the repair.
{{/think}}

```xml
<PstlAdr>
  <TwnNm>Nairobi</TwnNm>
  <Ctry>KE</Ctry>
  <AdrLine>24 Karen Road</AdrLine>
</PstlAdr>
```

This satisfies the hybrid address shape for the example. Then check the rest of the message against the service’s guideline and confirm the underlying business data. The same method works for remittance references and purpose codes: find the field, identify the rule, and check the data.

## Sources

- [Base pacs.008.001.08 XSD, PostalAddress24 type (schema mirror)](https://github.com/moov-io/fedwire20022/blob/master/xsd/iso/pacs.008.001.08.xsd)
- [Swift’s revised CBPR+ roadmap](https://www.swift.com/sites/default/files/files/cbpr-phase2_roadmap_detailed.pdf#page=3)

{{check:Bob’s short AdrLine fits the base schema but has no TwnNm or Ctry. What fails for this CBPR+ example?|The structured-address usage rule applied in the exercise|XML tag matching|The base schema’s address line length limit}}
{{check:What should you identify before looking up the rule?|The full message identifier, applicable service and release, and exact field path|Only the first part of the message name|Only the currency of the transfer}}
