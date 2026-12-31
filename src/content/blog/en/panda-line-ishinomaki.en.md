---
title: "A panda on LINE to watch Ishinomaki’s city website"
description: "How I automated municipal job alerts with Changedetection.io, n8n, Tailscale and a slightly stubborn panda."
slug: /en/panda-line-ishinomaki
date: 2026-12-31T02:33:00.000Z
featuredImage: /assets/images/posts/ishinomaki-hiyoriyama.webp
tags:
  - Automation
  - n8n
  - Homelab
  - LINE
  - Japan
category: web
---

*Ishinomaki and the Old Kitakami River, seen from Hiyoriyama. Photo: [石巻敎祖 / Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Northview_from_Mt.Hiyoriyama,_Ishinomaki,_Sep_2025,_ver.2.jpg), [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). Resized and converted to WebP.*

It all started with something considerably less interesting than a panda: I was tired of visiting the same website to check whether anything new had been published.

The website of Ishinomaki City, in Miyagi Prefecture, Japan, has a [page for job openings](https://www.city.ishinomaki.lg.jp/d0030/d0220/020/index.html). The idea was simple: whenever that page changes, send a notification to LINE. And not just to me, but to anyone who adds the bot and chooses to receive notifications.

What began as “watch this URL and send me a message” turned into a project with subscriptions, a public webhook, a Japanese menu and a panda that teases you if you change your mind four times in a row. Let's take it from the top.

## What exactly are we watching?

To detect changes, I used Changedetection.io. It checks the page periodically and notifies n8n whenever it finds a difference. From there, n8n looks up the subscribers and sends the message through LINE.

There was another option that initially looked better: the city publishes RSS feeds. RSS sounds a lot more convenient than monitoring HTML, doesn't it? The first feed I found, though, was [the one for business news](https://www.city.ishinomaki.lg.jp/d0020/news01.html). None of the 20 entries I checked contained the sort of recruitment notice I was looking for. The [municipal information feed](https://www.city.ishinomaki.lg.jp/d0030/news01.html) did contain one, but it also included other notices, and I couldn't establish whether it carried *every* job announcement.

So I stuck with the specific page. The bot doesn't try to guess which job is new, either. It tells people that **the page has been updated** and links to the official site. If that makes the notification a little less impressive, so be it. I'd rather have that than a panda making up vacancies.

## It works from home. What about outside?

Here's an easy misunderstanding to fall into. Being able to open n8n from home didn't mean LINE could send an event to it. Nor did my family need access to my network: when someone presses a button, LINE is the service that calls the bot's webhook.

I ended up using [Tailscale Funnel](https://tailscale.com/kb/1223/funnel) on my home server, with a dedicated entry point for the bot. I exposed only the route LINE needs. The n8n and Changedetection.io dashboards stayed private. The workflow checks LINE's signature before processing an event, so knowing the URL alone shouldn't let someone subscribe anyone else.

The setup looks roughly like this:

~~~text
City website → Changedetection.io → n8n → LINE
LINE button  → public webhook     → n8n
                                      ↳ Subscribe
                                      ↳ Unsubscribe
                                      ↳ Sample
~~~

I also didn't want a retry to turn into two notifications. To avoid that, I reuse [the same retry key](https://developers.line.biz/en/docs/messaging-api/retrying-api-request/) (`X-Line-Retry-Key`) for the same change and recipient, within the API's supported conditions. In a test, I triggered the same event twice and saw **only one message** in LINE.

That's what happened in that particular test, mind you. It isn't the same as waiting for the city to publish something and watching the entire process happen without intervening.

## The panda, or why I don't want anyone typing “notifications”

The first version had a word you could type to open the options. It worked. But why ask someone to remember a command when they're already in a chat that supports buttons?

There are now three fixed buttons in Japanese:

- **Receive notifications.** Turns the subscription on.
- **Stop receiving them.** Turns it off.
- **See a sample notification.** Shows the same card a real alert would use, marked `サンプル` (“sample”), with the official link. It doesn't subscribe you.

Adding the bot just makes the panda say hello. You don't have to wait for the website to change to find out what you'll receive, either.

![A giant panda eating bamboo](/assets/images/posts/panda-bambu.webp)

*Illustrative photo: [Chen Wu / Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Giant_Panda_Eating.jpg), [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/). Resized and converted to WebP.*

At first, the mascot was a shiba inu. It ended up being a panda with a blue bandana, a little bell and some bamboo. Subscribe again and it gets excited and goes looking for its bell. Switch notifications on and off four times in two minutes and it tells you even its bamboo is starting to wonder whether it wants to be eaten. Pressing the same button twice doesn't count as changing your mind.

And of course, when I rolled out the new menu, I kept seeing the two old buttons in Spanish. I closed the chat, closed LINE, and still nothing. It turned out that my account had a per-user menu left over from testing, and LINE [gives that menu precedence over the default one](https://developers.line.biz/en/docs/messaging-api/rich-menus-overview/). As soon as I unlinked the test menu, the correct one appeared. I could have saved myself a few attempts by checking what was assigned to my account first.

## What I'm taking away from this

If I were starting over, I'd build the sample button earlier. It shows what the bot does, takes you back to the official page and lets you test something visible without sending fake alerts to subscribers. I didn't think of it until the rest was already working.

I'd also separate the copy from the logic sooner. I now have a catalogue in n8n of 20 Japanese texts, each with a language and a key. Connecting that table to the production workflows is still a work in progress. When I want to add another language, I'll have somewhere to put it, but I'll still need to decide how each person chooses theirs. And the text drawn on the menu is still part of an image: changing a sentence in a table won't magically repaint the buttons.

In the end, what I like about this project isn't that it watches a URL. It's that someone can now open LINE, press a button and forget about checking the site again. If they change their mind, the stop button is right next to it.

The panda can go back to eating bamboo. That's it.
