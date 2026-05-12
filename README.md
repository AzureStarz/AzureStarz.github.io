# Hongbin Zhang / 张鸿斌 — Academic Homepage

A clean static GitHub Pages academic homepage for **Hongbin Zhang / 张鸿斌** (`azurezhang.github.io`). The design uses a concise scholar-homepage structure: profile sidebar, short bilingual introduction, research interests, news, publications, and contact.

## Live URL

After publishing the repository as `azurezhang.github.io`, the site will be available at:

```text
https://azurezhang.github.io/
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

### Recommended: user-site repository

1. Create a public GitHub repository named exactly:

   ```text
   azurezhang.github.io
   ```

2. Push this project to the `main` branch:

   ```bash
   git init
   git add .
   git commit -m "Launch academic homepage

   Constraint: GitHub Pages user site served from azurezhang.github.io
   Confidence: high
   Scope-risk: narrow
   Tested: local static server, JSON validation, link scan
   Not-tested: production GitHub Pages deployment before push"
   git branch -M main
   git remote add origin git@github.com:AzureStarz/azurezhang.github.io.git
   git push -u origin main
   ```

3. In GitHub, open **Settings → Pages** and choose one of these deployment modes:
   - **GitHub Actions**: use the included `.github/workflows/pages.yml` workflow.
   - **Deploy from a branch**: choose `main` / root if you prefer the simplest static-site mode.

4. Create the first release tag after the homepage is live:

   ```bash
   git tag -a v1.0.0 -m "Release academic homepage v1.0.0"
   git push origin v1.0.0
   ```

## Updating content

- Edit `data/publications.json` to add papers, links, summaries, and citation counts.
- Edit `data/profile.json` to update Scholar metrics, contact email, GitHub link, affiliation, and last-updated date.
- Replace `assets/img/profile.jpg` if you want a higher-resolution portrait.
- Refresh the metric note in `index.html` when Google Scholar metrics change.

## Content notes

Current seed metadata was curated from the Google Scholar profile:

```text
https://scholar.google.com/citations?user=SsQM9KcAAAAJ&hl=en
```

Metric snapshot used by the homepage:

- Citations: 38
- h-index: 3
- i10-index: 2
- Snapshot date: 2026-05-12

## Design notes

- No build step and no package dependencies.
- Clean left-profile/right-content scholar layout inspired by `https://izhx.github.io/`.
- Bilingual English/Chinese homepage copy.
- Minimal white/off-white visual system with restrained academic typography.
- Simple publication list rendered from JSON.
- Accessible semantic sections, skip link, and responsive layout.
