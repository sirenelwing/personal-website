# Project structure

```
personal-website/
  .cursorRules                 # Agent/project rules
  .cursor/
    skills/
      human-writing/           # Anti-AI-tell writing skill (SKILL.md + reference.md)
  CODING_STYLE.md              # Naming and conventions
  PROJECT_STRUCTURE.md         # This file
  README.md                    # Site, stack, build, preview, Markdown post formatting, GitHub Pages + domain
  PROMPT.txt                   # Local agent instructions only (gitignored; not published)
  package.json
  eleventy.config.js
  docs/                        # Local strategy docs only (gitignored; not published)
  lib/
    markup.js                  # XML escape, absolute URLs, ISO dates, whether a language has public posts
  .github/
    workflows/
      deploy.yml               # Build + deploy to GitHub Pages
  src/
    _data/
      site.json                # Shared identity (name, links)
      locales.js               # ["sv", "en"]
      routes.json              # Public URLs per page and language
      copy.js                  # UI + page copy per language
    _includes/
      layouts/
        base.njk               # HTML shell, page links, language/theme controls, footer
        post.njk               # Post layout
      post-list-item.njk
    css/
      site.css                 # Responsive reading layout, light/dark accent palette, self-hosted Source Serif 4
    assets/
      og-image.png             # Open Graph / Twitter share image (1200×630); regenerate on name/title/domain change
    favicon.svg
    google*.html                 # Search Console verification file(s), copied to dist root
    CNAME                        # Custom domain, copied to dist/CNAME
    feed.11ty.js               # /feed.xml and /en/feed.xml
    sitemap.11ty.js            # /sitemap.xml
    robots.11ty.js             # /robots.txt (+ pointer to llms.txt)
    llms.11ty.js               # /llms.txt for AI agents; keep in sync with routes/identity
    404.njk / 404.11tydata.js  # Bilingual 404, noindex
    index.njk / index.11tydata.js    # Identity lede, current work, leadership, editorial note, CV/links/email; writing list when posts are public
    about.njk / about.11tydata.js    # CV page; public URLs /cv/ and /en/cv/
    now.njk / now.11tydata.js        # Current focus as short paragraphs; /nu/ and /en/now/
    links.njk / links.11tydata.js    # Public profiles directory; /lankar/ and /en/links/
    blog/
      index.njk / index.11tydata.js   # Public URLs: /tankar/ and /en/thoughts/; production removes the index when that language wrote no posts
      posts/
        posts.json             # Layout for every post
        *.md                   # lang, i18nKey, optional draft (the author’s writing only)
  dist/                        # Build output (Pages artifact)
```

## Languages
- Swedish at `/`, `/cv/`, `/nu/`, `/lankar/`, plus `/tankar/` when a Swedish post is public
- English at `/en/`, `/en/cv/`, `/en/now/`, `/en/links/`, plus `/en/thoughts/` when an English post is public
- Fixed pages take their URLs from `src/_data/routes.json` via `routeKey`
- Pair translated posts with the same `i18nKey` in front matter; language switch and hreflang only appear when both versions exist
- `draft: true` is included in `npm run serve` and omitted from `npm run build`
- A future post `date` is omitted from `npm run build`. Until that language has a public post, production also omits the thoughts index, hides Tankar/Thoughts and RSS in the chrome, and uses the copy that does not promise published writing
- Source Serif 4 is copied from `@fontsource-variable/source-serif-4` into `dist/fonts/` at build time
- `PROMPT.txt` and `docs/` (strategy) are gitignored and must not be committed

## Build flow
Source in `src/` → `npm run build` → static files in `dist/` → GitHub Pages via Actions.
