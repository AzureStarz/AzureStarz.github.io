# Hongbin Zhang / 张鸿斌 — Academic Homepage

A clean static GitHub Pages academic homepage for **Hongbin Zhang / 张鸿斌** (`azurestarz.github.io`). The design uses a concise scholar-homepage structure: profile sidebar, short bilingual introduction, research interests, news, publications, and contact.

## Live URL

The site is served from this repository (`AzureStarz/AzureStarz.github.io`) at:

```text
https://azurestarz.github.io/
```

## Project structure

```text
.
├── index.html                 # Main homepage
├── 404.html                   # Friendly GitHub Pages 404 page
├── .nojekyll                  # Disable Jekyll processing for raw static assets
├── .github/workflows/pages.yml# Optional GitHub Actions Pages deployment
├── assets/
│   ├── css/site.css           # Clean academic visual system and responsive layout
│   ├── js/site.js             # Publication rendering, email injection, footer year
│   └── img/                   # Profile image and favicon/monogram
└── data/
    ├── profile.json           # Editable profile, links, and Scholar metrics
    └── publications.json      # Editable publication metadata
```

## Local preview

Run a local static server from the repository root:

```bash
python3 -m http.server 8000
```

Then open:

```text
http://localhost:8000/
```

> Do not preview by double-clicking `index.html`; browser security rules may block `fetch()` from loading `data/publications.json`.

## Deploy to GitHub Pages

GitHub Pages serves the `main` branch root directly (**Settings → Pages → Deploy from a branch**), so pushing to `main` updates the site. `.github/workflows/pages.yml` is an alternative that only takes effect if the Pages source is switched to **GitHub Actions**.

## Updating content

- Edit `data/publications.json` to add papers, links, and citation counts. Papers render in file order; set `"underReview": true` to place a paper under **Under Review**, and `ratings` / `ratingScale` to show reviewer scores (`ratingTopPercent` / `ratingPool` add a rank badge). `badge` is the short venue label (e.g. `NeurIPS 2026`).
- Edit `data/profile.json` to update Scholar metrics, contact email, GitHub link, affiliation, and last-updated date.
- Replace `assets/img/profile.jpg` if you want a higher-resolution portrait.
- Refresh the metric note in `index.html` when Google Scholar metrics change.

## Content notes

Current seed metadata was curated from the Google Scholar profile:

```text
https://scholar.google.com/citations?user=SsQM9KcAAAAJ&hl=en
```

Metric snapshot used by the homepage:

- Citations: 83
- h-index: 6
- i10-index: 4
- Snapshot date: 2026-12-05

## Design notes

- No build step and no package dependencies.
- Clean left-profile/right-content scholar layout inspired by `https://izhx.github.io/`.
- Bilingual English/Chinese homepage copy.
- Minimal white/off-white visual system with restrained academic typography.
- Simple publication list rendered from JSON.
- Accessible semantic sections, skip link, and responsive layout.

## Cache busting

GitHub Pages lets browsers cache CSS/JS for 10 minutes. After changing `assets/css/site.css` or `assets/js/site.js`, bump the `?v=` query in `index.html`, `zh.html`, and `404.html`.
