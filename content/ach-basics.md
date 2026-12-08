---
title: "ACH Basics: How One Payroll File Pays Many People"
level: 100
category: U.S. ACH
num: 701
summary: "Follow an employee’s pay from the employer’s payroll file to a deposit at another bank."
minutes: 5
updated: 2026-12-06
tags: [ACH, payment rails]
related: [ach-participants, ach-settlement, 502-payroll]
status: published
---

> **The problem first.** A company approves payroll for 200 employees. Some bank with the employer’s bank. Most do not. The employer wants to send one batch of instructions. How does one employee, Maya, end up with her own credit?

## One file, many entries

The employer is the **originator**. Its bank, the **ODFI** (Originating Depository Financial Institution), sends ACH entries to an **ACH operator**. The operator sorts and distributes the entries. Maya’s bank, the **RDFI** (Receiving Depository Financial Institution), receives her entry and can post her pay to her account. Maya is the **receiver**.

A file can contain more than one batch, and a batch can contain many entries. An entry is the piece that identifies one payment to or from one receiver’s account. Payroll is a common ACH **credit**, because the entry credits the employee’s account.

{{flow:Follow Maya’s payroll credit|Employer ~ approves the payroll|-> payroll instructions|ODFI ~ originates the entries|-> ACH file|ACH operator ~ sorts and distributes entries|-> Maya’s entry|RDFI ~ processes the credit to Maya’s account}}

## Who runs the network?

**Nacha administers the ACH Operating Rules.** FedACH, operated by the Federal Reserve Banks, and EPN, operated by The Clearing House, are the two ACH operators. A bank’s payroll portal and its internal payment engine are examples of how that bank offers access to ACH.

{{check:Two employees are paid from one payroll file. What will their banks receive?|An ACH entry for each employee’s account, delivered through the operator.|A copy of the employer’s full payroll file to post as one credit.|One pooled credit for the employees to divide themselves.}}

[Source: Nacha’s ACH Developer Guide](https://achdevguide.nacha.org/index.php/how-ach-works)
