# Personal website

Static bilingual site. Pages cover home, CV, writing, current work, and public links. Swedish is the default at `/`. English lives under `/en/`.

Built with [Eleventy](https://www.11ty.dev/). Source is HTML, CSS, JavaScript, Nunjucks templates, and Markdown. Production has no CMS, database, or server runtime. Source Serif 4 is copied from the npm package at build time. GitHub Actions publishes the site to GitHub Pages.

## Getting started

Node.js and npm are required. GitHub Actions builds with Node 22.

```bash
npm install
npm run serve
```

Open the local URL Eleventy prints (usually `http://localhost:8080`).

```bash
npm run build
```

Writes the finished files to `dist/`. `npm run serve` includes drafts and posts with a future `date`. `npm run build` omits them.

## Content

| What | Where |
|------|--------|
| Public URL and identity fields used by templates | [`src/_data/site.json`](src/_data/site.json) |
| UI and page copy (Swedish and English) | [`src/_data/copy.js`](src/_data/copy.js) |
| Fixed page URLs | [`src/_data/routes.json`](src/_data/routes.json) |
| Now page | `now` in [`src/_data/copy.js`](src/_data/copy.js), including the `updated` line |
| Blog posts | `src/blog/posts/*.md` with `title`, `description`, `date`, `lang`, a shared `i18nKey`, and a language-specific `permalink`. The layout comes from `posts.json` |
| Draft | `draft: true` in front matter |
| Scheduled post | Set `date` in the future, without `draft`. A daily GitHub Actions rebuild publishes it on that day |
| Feeds | `/feed.xml` (Swedish) and `/en/feed.xml` (English) |
| Sitemap, robots, and agent summary | `/sitemap.xml`, `/robots.txt`, `/llms.txt` |

Canonical links, feeds, and the sitemap use `url` in `src/_data/site.json`. If that value still contains `example.com`, the build warns.

Swedish pages: `/`, `/cv/`, `/nu/`, `/lankar/`, and `/tankar/` when Swedish writing is public. English pages: `/en/`, `/en/cv/`, `/en/now/`, `/en/links/`, and `/en/thoughts/` when English writing is public. The menu shows a language switch when a translation exists.

Until a language has a public post, production hides the Tankar/Thoughts menu item, the writing list, and the RSS link, and the home, Now, and meta copy do not say that writing is published here.

### Formatting a post

Use ordinary Markdown in either language. The layout already supplies the title. A blank line starts a new paragraph. Use `##` when a section needs a heading.

```markdown
A colleague wrote:

> The words you want to quote.

Your response continues here.

---

Back in the present, the story continues.
```

`>` sets the speaker's words apart without repeating them as a pull quote. In the body of the post, `---` on a line of its own with a blank line on either side makes a short, centred scene break. Posts do not need HTML, CSS classes, or tags in front matter.

## GitHub Pages

1. Create a GitHub repo and push `main`.
2. Under **Settings → Pages**: Source = **GitHub Actions**.
3. The workflow [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml) builds and deploys on every push to `main`, and again on a daily schedule.

### Custom domain

1. Create `src/CNAME` with one line, for example `www.example.com`.
2. At the registrar, point DNS as in [GitHub's guide](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site):
   - Apex (`example.com`): `A`/`AAAA` records to GitHub's addresses, or
   - Subdomain (`www...`): `CNAME` → `USERNAME.github.io`
3. In the repo settings under Pages: enter the same domain and turn on **Enforce HTTPS**.

Also set `url` in `src/_data/site.json` to the public address. Until then, canonical links, the feed, and the sitemap point at `https://example.com`, and the build warns about it.

### Project site without a custom domain

If the site is served at `https://USERNAME.github.io/REPO/` (not the user or organisation root), it needs a path prefix:

```bash
# Locally
set ELEVENTY_PATH_PREFIX=/REPO/
npm run build
```

In Actions, add an env var on the build step, for example `ELEVENTY_PATH_PREFIX: /personal-website/`.
With a custom domain the prefix should be `/` (the default).
