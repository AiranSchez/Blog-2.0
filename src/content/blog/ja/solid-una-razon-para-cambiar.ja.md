---
title: "SOLID：メソッドごとにクラスを作るのではなく、変更理由を一つに"
description: "単一責任の原則を約5年ぶりに見直し、請求処理の例を通して、コードを分けるべきか判断する実践的な考え方を探る。"
slug: /ja/solid-una-razon-para-cambiar
date: 2026-12-31T02:57:00.000Z
featuredImage: /assets/images/posts/solid-una-razon-para-cambiar.webp
tags: [SOLID, TypeScript, リファクタリング, TDD]
category: craft
---

2021年2月3日、SOLID原則を学んでいた頃に書いた記事を見つけました。当時は、電源を入れたり切ったりできるコンピューターの例を使って単一責任の原則を説明していました。

その説明は、クラスがいくつのことをしているのかにこだわりすぎていたと思います。今なら別の問いから始めます。**このコードはどんな理由で変更される可能性があるのか？**

Robert C. Martinは[単一責任の原則（Single Responsibility Principle）](https://blog.cleancoder.com/uncle-bob/2014/05/08/SingleReponsibilityPrinciple.html)を、モジュールが変更される理由という観点から説明しています。重要なのはメソッドの数ではなく、そのメソッドがどんな関心や判断を表しているかを明らかにすることです。

## いろいろなことをする請求処理

架空の例を考えてみましょう。金額を計算し、領収書を生成し、メールで送信したいとします。金額の計算には整数のセントを使用します。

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

この関数を変更する理由は、三つ考えられます。

- 金額を計算するルールが変わる。
- 領収書の表示形式が変わる。
- 領収書の届け方が変わる。

5年後に誰がそれぞれの部分を担当するのか予測する必要はありません。異なる課題であること、この例では個別に検証できることを理解できれば十分です。

## 小さく分けてみる

二つの純粋な処理を関数で表現し、別の関数がユースケース全体を調整するようにできます。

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

クラス階層も、新しい三つのインターフェースも、メール送信用のフレームワークも作っていません。処理を調整する関数は今でも複数の関数を呼び出していますが、その呼び出しは「ユースケースを調整する」という責任を表しています。

また、金額の計算と領収書の形式を個別に検証できるようになります。例えばBunなら、次のようにテストできます。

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

さらに、正しい宛先へ正しい領収書が送られることや、送信に失敗した場合の動作を確認するフロー全体のテストも残しておきたいです。責任を分けることは、それぞれの連携を検証する必要がなくなるという意味ではありません。

## 分けるために分けることの問題

コードを分けることにはコストがあります。簡単な処理を理解するために6つのファイルを行き来しなければならないのなら、クラスは短くなっても、システムは複雑になった可能性があります。

同じ概念を表しているために、いつも一緒に変わるメソッドもあります。そうしたものを同じクラスに置くことに問題はないと思います。個別にテストできても、同じファイルに置くのが自然な関数もあります。

変更をレビューするときは、二つの処理に異なる変更理由があるかどうか、そしてコードの使い方を複雑にせずに分けられるかを考えるほうが、僕には役立ちます。

SOLID原則をプルリクエストのチェックリストとして消化することには興味がありません。より自信を持って変更でき、少ない労力でシステムを理解できるなら意味があります。2021年の自分が読みたかった単一責任の原則の説明は、こんな内容だったと思います。
