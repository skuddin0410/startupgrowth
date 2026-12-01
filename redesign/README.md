# Startup Growth — redesign demo (magazine + founder tools)

A clickable demo of the new startupgrowth.ca: homepage, mobile homepage, Founder tools hub,
Funding Finder, Founder Deadlines calendar, SR&ED and runway calculators, GST/HST and
Growth Incentive checkers, an Ontario hub and three demo articles.

Live (GitHub Pages): https://skuddin0410.github.io/startupgrowth/redesign/

## How it works

Each page is a `.dc.html` design file from the Claude Design canvas
"Startup Growth Canada Demo Designs". `support.js` renders them in any browser with no build step.
`index.html` redirects to `Main.dc.html`. Preview locally with `python3 -m http.server` in this folder.

## Look

Black `#111114` and red `#D7262E` (the existing brand), warm paper `#F6F4F0`.
Headlines in Archivo, body in Inter (Google Fonts).

## Before going live

- Replace `[EDITOR NAME]`, `[DATE]`, `[LIMIT]`, `[AUTHOR BIO]` and other bracketed placeholders.
- Re-check every rate and deadline against the official source on launch day.
- Budget 2026 measures (Canada Growth Incentive, SR&ED expansion) are proposals until legislated.
- Wire the newsletter and Funding Alerts forms to the mailing provider; the demo forms send nothing.
- "Coming soon" tools and the other province hubs have no pages yet.
- Replace typographic covers with real photography where wanted.
- Demo articles are temporary, for review.
