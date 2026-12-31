---
title: "SOLID: one reason to change, not one class per method"
description: "Revisiting the Single Responsibility Principle five years later, with an invoicing example and a more practical way to decide when to separate code."
slug: /en/solid-una-razon-para-cambiar
date: 2026-12-31T02:57:00.000Z
featuredImage: /assets/images/posts/solid-una-razon-para-cambiar.webp
tags: [SOLID, TypeScript, Refactoring, TDD]
category: craft
---

I found an article I wrote on 3 February 2021 while learning the SOLID principles. At the time, I explained single responsibility using an example of a computer that could be switched on and off.

My explanation focused too much on how many things a class did. Today I'd start with a different question: **why might this code change?**

Robert C. Martin explains the [Single Responsibility Principle](https://blog.cleancoder.com/uncle-bob/2014/05/08/SingleReponsibilityPrinciple.html) in terms of the reasons that cause a module to change. What matters isn't counting methods, but identifying the interests and decisions represented by them.

## An invoice that does too much

Let's use a fictional example. We want to calculate an amount, generate a receipt and send it by email. We'll use integer cents for the calculation:

~~~typescript
type Line = { cents: number; quantity: number };
type Send = (to: string, body: string) => Promise<void>;

async function invoice(
  lines: Line[],
  email: string,
  send: Send,
) {
  const total = lines.reduce(
    (sum, line) => sum + line.cents * line.quantity, 0,
  );

  const receipt = `Total: €${(total / 100).toFixed(2)}`;
  await send(email, receipt);

  return total;
}
~~~

There are three possible reasons to modify this function:

- The rules for calculating the amount change.
- The presentation of the receipt changes.
- The way the receipt is delivered changes.

We don't need to predict who will own each of those parts in five years. It's enough to recognise that these are different problems and, in this example, we can verify them separately.

## A small separation

We can represent the two pure operations with functions and leave another function to coordinate the use case.

~~~typescript
export function totalCents(lines: Line[]): number {
  return lines.reduce(
    (sum, line) => sum + line.cents * line.quantity, 0,
  );
}

export function formatReceipt(cents: number): string {
  return `Total: €${(cents / 100).toFixed(2)}`;
}

export async function invoice(
  lines: Line[],
  email: string,
  send: Send,
) {
  const total = totalCents(lines);
  await send(email, formatReceipt(total));
  return total;
}
~~~

We haven't created a class hierarchy, three new interfaces or a framework for sending email. The coordinating function still makes several calls, but those calls now express its responsibility: coordinating the use case.

We can also check the amount and the receipt format independently. With Bun, for example:

~~~typescript
import { test, expect } from "bun:test";
import { totalCents, formatReceipt } from "./invoice";

test("calculates the total in cents", () => {
  const lines = [
    { cents: 499, quantity: 2 },
    { cents: 401, quantity: 1 },
  ];

  expect(totalCents(lines)).toBe(1399);
});

test("formats the receipt in euros", () => {
  expect(formatReceipt(1399)).toBe("Total: €13.99");
});
~~~

I'd also keep a test of the full flow that checks that the right receipt reaches the right recipient, and what happens if sending fails. Separating responsibilities doesn't remove the need to check their collaboration.

## The problem with dividing for the sake of dividing

Separating code has a cost. If understanding a simple operation means jumping between six files, perhaps we have shortened our classes while making the system more complex.

Some methods always change together because they express the same concept. I have no problem keeping them in the same class. There are also functions that belong in one file even though they can be tested independently.

When reviewing a change, I find it more useful to ask whether two operations have different reasons to change and whether we can separate them without complicating how the code is used.

I'm not interested in the SOLID principles as a checklist to tick off in a pull request. I'm interested in them if they let me change the system more confidently and understand it with less effort. That's the explanation of SRP I would have liked to read in 2021.
