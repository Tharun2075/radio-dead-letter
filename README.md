# Radio Dead Letter, 404 kHz

A 404 page that is a radio receiver. When you land on an address that does not
exist, the page says so in plain words, then tunes a dial: the dead frequency of
your broken address sits in the middle, and the pages you most likely meant are
the nearest stations.

Built in 24 hours for the 404 Hackathon on haX.baby by team Dead Letter Office
(Dr. Tharun Reddy Kandukuri).

## Try it

- Live: https://radio-dead-letter.pages.dev/any-wrong-address
- Typos work: `/schedul`, `/archive/last-nite`, `/operater`, `/abuot`.

## What works without JavaScript

The 404 page is a real HTTP 404 with a plain-text layer: what happened, three
suggested links, Home, Back, Search, and a list of every page.

## Run locally

    npx wrangler pages dev public
    npm test                                  # guess unit tests (plain node)
    bash tests/status.sh https://radio-dead-letter.pages.dev   # live 404/200 check

## How it is made

Plain HTML, CSS and JavaScript modules, no build step, no dependencies, no
analytics or trackers. Hosted on Cloudflare Pages, which serves `404.html` with a
404 status for unknown paths.

## AI disclosure

This project was built with help from AI coding assistants (Anthropic Claude),
directed and reviewed by the team. All design decisions, copy and testing were
checked by a human.

## Licence

Code: MIT (see LICENSE). Fonts: SIL Open Font License 1.1 (see public/fonts/OFL.txt).
