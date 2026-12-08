# ashutoshwahane.dev

My personal site: [ashutoshwahane.dev](https://ashutoshwahane.dev). I'm Ashutosh, a solo dev in Mumbai building small apps for iPhone, Mac and Android (GlassPad, Dialback and others).

The home page is a foldable card. It opens on a profile, and each tab drills into my apps, about page, and links. There are also pages for each app, a blog, and a link-in-bio page for Instagram.

## What's inside

- **Astro 5**, built to static HTML. No client framework.
- **Content as Markdown.** Apps live in `site/src/content/work/` and blog posts in `site/src/content/blog/`. Both are type-checked by the schema in `site/src/content.config.ts`.
- **Home card.** The layout is `site/src/layouts/Device.astro`, with its behaviour in `site/public/home/home.js` and its styles in `site/public/home/home.css`. It uses self-hosted fonts and has no tracking.
- **Pages.**
  - `/` — home card
  - `/work` — apps
  - `/blog` — posts, with an RSS feed at `/blog/rss.xml`
  - `/apps` — link-in-bio page
  - `/dialback/privacy` and `/dialback/support` — store-listing pages
- **SEO.** Sitemap, JSON-LD, Open Graph and Twitter cards, and `robots.txt`.
- **Deploy.** `.github/workflows/deploy.yml` builds `site/` and publishes it to GitHub Pages on every push to `master`.

## Run it locally

You need Node 22.

```bash
cd site
npm install
npm run dev
```

Open http://localhost:4321/. Entries with `draft: true` show only in dev, never in the built site.

```bash
npm run build     # static output in site/dist
npm run preview   # serve the build
```

## Add content

**An app:** create or edit `site/src/content/work/<slug>.md`. `featured: true` puts it in the big cards. To list it on `/apps`, add the `apps:` block (see an existing file for the shape).

**A blog post:** create `site/src/content/blog/<slug>.md`.

```md
---
title: Your title
description: One or two sentences for the list and link previews.
date: 2026-12-02
category: story   # story | ai | android
product: glasspad # optional: links to an app page
draft: true       # false to publish
---
Markdown body. `##` headings build the table of contents.
```

## Repo layout

```
.github/workflows/deploy.yml   build and deploy to GitHub Pages
site/                          the Astro site (everything live)
  src/content/                 apps and blog posts (Markdown)
  src/layouts/ src/components/ page shells and views
  src/lib/                     site data, SEO, app helpers
  public/                      images, fonts, home-card JS and CSS
index.html, assets/            the old pocket-console portfolio, kept for history
```

## Using this as a template

This repo is my own site, so it holds my name, apps, photos and links. The profile details are currently spread across the layouts and `src/lib/`, so it isn't a clean "fork and fill in your details" template yet. A standalone template version is planned. It will keep the design, the card transitions and the components, and move all personal details into one config file plus the content folders.

## License

No license file yet. My photos, app icons, screenshots, writing and name are not for reuse.

The earlier pocket-console version of the site was inspired by [martingauer.com](https://martingauer.com/). No code, artwork or audio was copied.
