# elloo-tools — ELLOO TOOLS official homepage

`https://ellootools.com` (KO) · `https://ellootools.com/en/` (EN) — official homepage of **ELLOO TOOLS (LTRIP CO., LTD. / 엘트립(주), 844-88-02027)**.

## Structure
- `index.html` — Korean homepage (build output)
- `en/index.html` — English homepage (build output)
- `assets/` — Elloo full-body & icon concept #4 images, OG card, emoji · `elloo-demo-gate.js` (golden-line free-preview gate injected into every demo)
- `/<slug>.html` — 79 free single-HTML program demos (63 KR + 16 Global); `cleanUrls` serves `/<slug>` and
  vercel.json rewrites serve the canonical `https://ellootools.com/<slug>/` URL
  (plus legacy `receipt2csv.html`, `safemargin.html`, `returncs.html` redirect and `<slug>-en.html` English subpages)
- `middleware.js` — geo language routing: KR → `/`, non-KR → `/en/`; `?lang=ko|en` cookie override; crawler exempt
- `sitemap.xml`, `robots.txt`, `llms.txt` — SEO / AEO
- `vercel.json`, `package.json` — Vercel static config (`cleanUrls` + rewrites + ESM for middleware)
- `_build/` — `build_hub.py`, `asset_prep.py`, `publish_hub.py` snapshot of the generator

## Rebuild (daily self-evolution)
Source of truth lives in the workspace:
`work/independent_ventures/marketing_20261220/hub_elloo_tools/build_hub.py`

```bash
python3 work/independent_ventures/marketing_20261220/data/build_catalog.py   # refresh catalog from ledger/mapping
python3 work/independent_ventures/marketing_20261220/hub_elloo_tools/build_hub.py
python3 work/independent_ventures/marketing_20261220/hub_elloo_tools/publish_hub.py   # sync to this repo + git push (Vercel auto-deploy)
```

Rules kept by the build:
- No phone numbers anywhere; contact is **ellootools@gmail.com** only.
- Company: **LTRIP CO., LTD.** / 엘트립(주) · 844-88-02027. No personal names, no other business names.
- Every free-demo link points to `https://ellootools.com/<slug>/` (no `lightpia74.github.io`).
- Demo pages keep their brand footer (ellootools.com + ellootools@gmail.com) and the 79 demos are all single-file HTML.
- Golden-line free preview (all 79 demos + `-en` subpages): typing, calculating and on-screen preview stay 100% free; print/PDF, Excel/CSV/TSV/JSON/TXT downloads, copy, save/load, 4th+ row/bulk paste and 4+ file uploads open the dark/mint upgrade modal with that product's real market links (from tools_catalog.json). `@media print` shows the ELLOO TOOLS free-preview notice instead of the screen. Config is embedded per demo as `window.ELLOO_GATE`; script is `assets/elloo-demo-gate.js`.
- Paid full-version ZIPs on Ctee/CodeMarket/Gumroad/Polar/Whop/Itch are NOT touched — only the ellootools.com free-preview web pages.
