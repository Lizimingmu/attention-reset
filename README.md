# 5-Minute Attention Reset

A quiet place to stop scrolling for five minutes.

When you catch yourself drifting through feeds, videos and tabs, open this
site and do nothing for a while. One soft light. No content, no goals, no
rewards.

## Why

The site is not a timer you endure. It is a low-stimulation space: a single
ambient orb that drifts and breathes almost imperceptibly for five minutes.
There is no countdown, no celebration, no streak — you can leave
at any moment.

## Run locally

```bash
npm install
npm run dev
```

Open the printed local URL (default `http://localhost:5173`).

## Build

```bash
npm run build
```

Produces a fully static site in `dist/` (HTML + CSS + JS + assets, relative
paths, no server needed).

Preview the build:

```bash
npm run preview
```

## Debug mode

Production sessions are 300 seconds. For development:

```
http://localhost:5173/?debug          → 30-second session
http://localhost:5173/?debug=120      → 120-second session
```

## Deploy

Any static host works. The build output is `dist/`.

### Vercel

Import the repo at https://vercel.com/new. Vercel auto-detects Vite
(build `npm run build`, output `dist`). Deploy.

### Cloudflare Pages

New project → connect the repo → build command `npm run build`, output
directory `dist`.

### GitHub Pages

Push to `main`; the included workflow (`.github/workflows/gh-pages.yml`)
builds and deploys automatically. Enable Pages → source "GitHub Actions" in
the repo settings.

## Tech stack

Vanilla HTML / CSS / JavaScript with Vite as a build tool. Canvas 2D for the
orb (pre-rendered blur sprites, drawImage per frame). No frameworks, no
backend, no analytics.

## Privacy

Nothing is tracked or stored.

## License

MIT
