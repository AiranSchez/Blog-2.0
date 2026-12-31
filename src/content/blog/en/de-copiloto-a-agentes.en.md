---
title: "From copilot to agents: what I learned about coding with AI in 2026"
description: "How plans, tests, design decisions and two personal projects changed the way I work with AI."
slug: /en/de-copiloto-a-agentes
date: 2026-12-31T03:00:00.000Z
featuredImage: /assets/images/posts/de-copiloto-a-agentes.webp
tags: [AI, Codex, Testing, Learning]
category: craft
---

In April, I wrote an article for LeanMind about [building a frontend in a week using AI](https://leanmind.es/es/blog/como-la-ia-fue-mi-pair-programmer-y-donde-casi-me-la-juega). At the time, I was discovering how useful it was to separate planning from execution. I also discovered, in a considerably less enjoyable way, how quickly you can burn through a model's budget.

Nine months have passed. I can now leave an agent working for much longer, but I've realised that it doesn't mean I should disappear from the equation.

## The first problem is no longer writing code

Towards the end of the year, I've been building [LogLens](/loglens/?lang=en), a log analyser that runs directly in the browser. I wanted to experiment with Blood, a language that was still at a very early stage, and use WebAssembly to process files.

Before building the interface, I needed an answer to one question: could we run the engine in a Web Worker and produce correct results? We devoted the first phase to checking precisely that. There would have been little point in having a beautiful dashboard if the integration it depended on didn't work.

The first MVP could read and summarise log records. And yet, using it, I found myself thinking: “Okay, but what actually happened?”

There were numbers, groups and messages, but I still had too much information to interpret on my own. That led us to change the objective: **reduce the noise before showing the details**. A timeline, grouped errors and charts needed to help me understand what happened, while the original logs remained available for investigation.

It wasn't a problem with AI's ability to generate code. The outcome I'd specified was too limited.

## Plan carefully, execute with freedom

One approach I've found useful is to use one model to think through the plan and another to implement its phases. A plan isn't a list of files. It's a description of what we want to verify.

For example, a task for the LogLens engine might specify:

- Accept the agreed formats and return a useful error for an invalid file.
- Process the records in a Web Worker without blocking the interface.
- Keep data in the browser and verify that requests never carry its contents away.
- Test ambiguous, empty and large inputs with synthetic data as well.

The public demo contains 55,000 fictional records. That lets me show the product and test its behaviour without exposing information from a working environment.

Once those requirements are defined, I can let the agent continue without asking me about every change. If something doesn't work, it has room to investigate, fix it and run the tests again.

## A green test doesn't necessarily mean the product is right

Something similar happened with JaponesApp, another personal application I'm working on to study Japanese.

The flashcards appeared and progress was saved in the browser. Great! Until I started seeing readings and meanings that didn't fit. The interface tests weren't detecting a problem with the educational catalogue.

We had to review the vocabulary sources, distinguish the different kanji readings and use actual words as context. The exercise needed to check how a word is read, not demand an isolated reading of a character that can have several.

The lesson is simple: a test that only checks whether a flashcard appears can pass even when the card teaches something incorrect. We need to check the outcome the learner cares about, not just whether the system behaves as we programmed it.

## What I try to delegate, and what I prefer to decide

Today, I don't see a problem with delegating implementations, repetitive testing, small refactors or even several phases of a project. The important question for me is whether we have a way to check the outcome.

There are decisions I still prefer to make explicitly: which problems are worth solving, how far we want to go, how much complexity we're willing to maintain and when to publish. I also try not to put production actions or changes affecting real data into an autonomous task without clear limits.

And what I learned about tokens in April still makes sense. Reserving the reasoning effort for difficult decisions can be more useful than using the most expensive model for every modification.

I'm looking forward to seeing what will be possible in 2027. But my goal isn't for AI to write the greatest possible number of lines while I'm away. It's to come back, read what it has done and have reasons to trust that the product is better.
