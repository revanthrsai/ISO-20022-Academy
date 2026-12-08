---
title: "Credit or Debit? Follow the Receiver"
level: 100
category: U.S. ACH
num: 702
summary: "Use payroll and a utility bill to see why the same ACH roles apply when funds flow in opposite directions."
minutes: 5
updated: 2026-12-06
tags: [ACH, payment rails]
related: [ach-basics, ach-codes, 105-payment-participants]
status: published
---

> **The problem first.** Maya receives her salary. Next week a utility company collects an authorized bill from her account. She’s the receiver in both cases. How can she receive an entry that takes money out?

## Follow the entry, then follow the money

| Scenario | Originator | Receiver | What happens to Maya’s account |
| --- | --- | --- | --- |
| Payroll | Employer | Maya | Credit |
| Authorized utility collection | Utility company | Maya | Debit |

The **entry** goes from the originator’s side through the ODFI and operator to the RDFI in both scenarios. The **funds** follow the credit or debit direction. In the collection example, Maya’s bank receives the instruction and Maya’s account is debited. The utility was the originator, even though it receives the money.

{{think}}
An insurance company sends an authorized monthly collection. Its bank originated the entry. Which side is the RDFI?
{{reveal}}
The customer’s bank is the RDFI, because the ACH entry is directed there and affects the customer’s account.
{{/think}}

## Connect it to what you already know

In a general credit transfer, the payer typically starts the payment. An ACH direct debit reverses who requests it: the party collecting the funds originates the debit based on authorization. Keep the ACH role names anchored to the entry before translating them into generic payer and payee language.

{{check:The utility initiates an ACH debit on Maya’s account. Who is the Receiver and which direction do funds move?|Maya is the Receiver; funds move from her account toward the utility.|The utility is the Receiver because it receives the money.|Maya is the Originator because the debit draws on her account.}}

[Source: Nacha’s ACH Developer Guide](https://achdevguide.nacha.org/index.php/how-ach-works)
