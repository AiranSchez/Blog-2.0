---
title: "De copiloto a agentes: lo que aprendí programando con IA en 2026"
description: "Cómo ha cambiado mi forma de trabajar con IA: planes, pruebas, decisiones de diseño y dos pequeños proyectos que me recordaron dónde está el trabajo de verdad."
slug: /es/de-copiloto-a-agentes
date: 2026-12-31T03:00:00.000Z
featuredImage: /assets/images/posts/de-copiloto-a-agentes.webp
tags: [IA, Codex, Testing, Aprendizaje]
category: craft
---

En abril escribí en LeanMind un artículo sobre [cómo hicimos un frontend en una semana utilizando la IA](https://leanmind.es/es/blog/como-la-ia-fue-mi-pair-programmer-y-donde-casi-me-la-juega). En aquel momento estaba descubriendo lo útil que era separar la planificación de la ejecución. También descubrí, de una forma bastante menos divertida, lo rápido que se puede consumir el presupuesto de un modelo.

Han pasado nueve meses. Ahora puedo dejar a un agente trabajando durante bastante más tiempo, pero me he dado cuenta de que eso no significa que deba desaparecer de la ecuación.

## El primer problema que ya no es escribir código

Al terminar el año he estado construyendo [LogLens](/loglens/?lang=es), un analizador de logs que funciona directamente en el navegador. Quería experimentar con Blood, un lenguaje que todavía estaba en una fase muy temprana, y utilizar WebAssembly para procesar los ficheros.

Antes de construir la interfaz, necesitaba resolver una duda: ¿podíamos ejecutar el motor desde un Web Worker y obtener resultados correctos? Dedicamos una fase inicial a comprobar precisamente eso. De nada habría servido tener un dashboard precioso si la integración que lo sostenía no funcionaba.

El primer MVP fue capaz de leer y resumir registros. Y, sin embargo, al utilizarlo me encontré pensando: «Bueno, ¿y qué ha pasado realmente?».

Había números, grupos y mensajes, pero seguía necesitando interpretar demasiada información por mi cuenta. Eso nos llevó a cambiar el objetivo: **reducir el ruido antes de mostrar el detalle**. La cronología, los errores agrupados y las gráficas debían ayudarme a entender lo ocurrido, y los logs originales seguir disponibles para investigar.

No era un problema de capacidad de la IA para generar código. Era un problema de haber definido el resultado de manera demasiado pobre.

## Planificar con cuidado y ejecutar con libertad

Una forma de trabajar que me ha resultado útil es utilizar un modelo para pensar el plan y otro para implementar las fases. El plan no es un listado de ficheros. Es una descripción de aquello que queremos comprobar.

Por ejemplo, una tarea para el motor de LogLens podría ser:

- Aceptar los formatos acordados y devolver un error comprensible cuando un fichero no sea válido.
- Procesar los registros en un Web Worker, sin bloquear la interfaz.
- Mantener los datos en el navegador y verificar que no se envían solicitudes con su contenido.
- Probar también entradas ambiguas, vacías o grandes con datos sintéticos.

En la demo pública hay 55.000 registros ficticios. Eso permite enseñar el producto y probar su comportamiento sin exponer información de un entorno de trabajo.

Una vez definidos esos requisitos, puedo permitir que el agente continúe sin preguntarme por cada cambio de código. Si algo no funciona, tiene margen para comprobarlo, corregirlo y volver a ejecutar las pruebas.

## Cuando una prueba verde no significa que el producto esté bien

Me pasó algo parecido con JaponesApp, otra aplicación personal en la que estoy trabajando para estudiar japonés.

Las tarjetas podían aparecer correctamente y el progreso se guardaba en el navegador. ¡Genial! Hasta que empecé a ver lecturas y significados que no encajaban. Las pruebas de la interfaz no detectaban un problema del catálogo educativo.

Tocó revisar la procedencia del vocabulario, distinguir las lecturas de los kanjis y utilizar palabras reales como contexto. El ejercicio debía comprobar cómo se lee una palabra, no exigir una lectura aislada de un carácter que puede tener varias.

La lección es bastante sencilla: si la prueba verifica únicamente que «aparece una tarjeta», puede pasar aunque la tarjeta enseñe algo incorrecto. Necesitamos comprobar el resultado que le interesa al usuario, no solo que el sistema se comporte como lo programamos.

## Lo que intento delegar y lo que prefiero decidir yo

Hoy no veo un problema en delegar implementaciones, pruebas repetitivas, refactors pequeños o incluso varias fases de un proyecto. Para mí, la pregunta importante es si tenemos alguna manera de comprobar el resultado.

Hay decisiones que prefiero seguir tomando explícitamente: qué problema merece la pena resolver, hasta dónde queremos llegar, qué complejidad estamos dispuestos a mantener y cuándo publicar algo. Además, intento evitar que una acción de producción o cambios que afectan a datos reales formen parte de una tarea autónoma sin límites claros.

Y aquello que aprendí sobre los tokens en abril sigue teniendo sentido. Reservar el esfuerzo de razonamiento para decisiones difíciles puede ser más interesante que utilizar el modelo más caro para cada modificación.

Tengo muchas ganas de ver qué será posible en 2027. Pero mi objetivo no es que la IA escriba el mayor número de líneas posible mientras estoy fuera. Es volver, leer lo que ha hecho y tener razones para confiar en que el producto es mejor.
