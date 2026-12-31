---
title: "SOLID: una razón para cambiar, no una clase por método"
description: "Revisito el principio de responsabilidad única cinco años después, con un ejemplo de facturación y una forma más práctica de decidir cuándo separar código."
slug: /es/solid-una-razon-para-cambiar
date: 2026-12-31T02:57:00.000Z
featuredImage: /assets/images/posts/solid-una-razon-para-cambiar.webp
tags: [SOLID, TypeScript, Refactoring, TDD]
category: craft
---

He encontrado un artículo que escribí el 3 de febrero de 2021 mientras aprendía los principios SOLID. En aquel momento explicaba la responsabilidad única con un ejemplo de un ordenador que podía encenderse y apagarse.

Mi explicación se centraba demasiado en cuántas cosas hacía una clase. Hoy empezaría por otra pregunta: **¿por qué podría cambiar este código?**

Robert C. Martin explica el [Single Responsibility Principle](https://blog.cleancoder.com/uncle-bob/2014/05/08/SingleReponsibilityPrinciple.html) en términos de los motivos que provocan cambios en un módulo. Lo importante no es contar métodos, sino identificar qué intereses y decisiones están representados en él.

## Una factura que hace demasiadas cosas

Pongamos un ejemplo inventado. Queremos calcular un importe, generar un recibo y enviarlo por correo. Utilizaremos céntimos enteros para el cálculo:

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

Hay tres motivos posibles para modificar esta función:

- Cambian las reglas que calculan el importe.
- Cambia la presentación del recibo.
- Cambia la manera en que se entrega.

No necesitamos predecir quién será el encargado de cada una de esas partes dentro de cinco años. Basta con reconocer que son problemas diferentes y que, en este ejemplo, podemos comprobarlos por separado.

## Una separación pequeña

Podemos representar las dos operaciones puras con funciones y dejar que otra se encargue de coordinar el caso de uso.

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

No hemos creado una jerarquía de clases, ni tres interfaces nuevas, ni un framework para enviar correos. La función que coordina el proceso sigue haciendo varias llamadas, pero ahora esas llamadas representan su responsabilidad: coordinar el caso de uso.

Además, podemos comprobar el cálculo del importe y el formato del recibo de forma independiente. Con Bun, por ejemplo:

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

También mantendría un test del flujo completo para verificar que se entrega el recibo correcto al destinatario y qué ocurre si el envío falla. La división de responsabilidades no elimina la necesidad de comprobar la colaboración entre ellas.

## El problema de dividir por dividir

Separar código tiene un coste. Si para entender una operación sencilla necesitamos saltar entre seis ficheros, quizá hemos reducido la longitud de las clases a cambio de aumentar la complejidad del sistema.

Hay métodos que cambian siempre juntos porque expresan el mismo concepto. No tengo ningún problema en mantenerlos en una misma clase. También hay funciones que tienen sentido en un mismo fichero aunque puedan probarse de manera independiente.

Cuando reviso un cambio, me resulta más útil preguntar si dos operaciones tienen razones distintas para cambiar y si podemos separarlas sin complicar el uso del código.

Los principios SOLID no me interesan como una lista de casillas que marcar en una pull request. Me interesan si me permiten modificar el sistema con más confianza y entenderlo con menos esfuerzo. Esa es una explicación del SRP que me habría gustado leer en 2021.
