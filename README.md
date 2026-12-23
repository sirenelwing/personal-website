# Personal website

Static site with a CV and thoughts. Built with [Eleventy](https://www.11ty.dev/) and published on **GitHub Pages**.

## Getting started

```bash
npm install
npm run serve
```

Open the local URL Eleventy prints (usually `http://localhost:8080`).

```bash
npm run build
```

Writes the finished files to `dist/`.

## Content

| What | Where |
|------|--------|
| Name, email, LinkedIn, GitHub | [`src/_data/site.json`](src/_data/site.json) |
| Copy (sv/en) | [`src/_data/copy.js`](src/_data/copy.js) |
| Fixed page URLs | [`src/_data/routes.json`](src/_data/routes.json) — `/`, `/cv/`, `/tankar/`, `/nu/`, `/lankar/` and their `/en/` counterparts. `/tankar/` and `/en/thoughts/` are published only when that language has at least one public post |
| Update “Now” | Edit `now` in [`src/_data/copy.js`](src/_data/copy.js) (sv + en), including the `updated` line |
| New blog post | `src/blog/posts/*.md` with `title`, `description`, `date`, `lang`, a shared `i18nKey`, and a language-specific `permalink`. The layout comes from `posts.json` |
| Draft | `draft: true` in front matter — shown by `npm run serve`, omitted from `npm run build` |
| Scheduled post | Set `date` in the future (no `draft`) — previewed locally; omitted from production until that day. A daily GitHub Actions rebuild publishes it without an extra push |
| Feed | `/feed.xml` (Swedish) and `/en/feed.xml` (English). Linked from the site only when that language has a public post |

Languages: Swedish at `/`, `/cv/`, `/nu/`, `/lankar/`, and `/tankar/` when Swedish posts are public; English under `/en/`, with `/en/thoughts/` when English posts are public. Switch with the link in the menu when a translation exists.

Until a language has a public post, production hides the Tankar/Thoughts menu item, the writing list, and the RSS link, and the home, Now, and meta copy do not say that writing is published here.

### After go-live (discoverability)

1. [Google Search Console](https://search.google.com/search-console): verify the domain or URL prefix, then submit `https://jimmy.sirenelwing.se/sitemap.xml`.
2. [Bing Webmaster Tools](https://www.bing.com/webmasters): add the site and submit the same sitemap.
3. Point LinkedIn, GitHub, and other public profiles at `https://jimmy.sirenelwing.se`.
4. Publish writing by removing `draft: true` from the post front matter, committing, and pushing `main`.

### Formatting a post

Use ordinary Markdown in either language. The layout already supplies the title. A blank line starts a new paragraph; use `##` when a section actually needs a heading.

```markdown
A colleague wrote:

> The words you want to quote.

Your response continues here.

---

Back in the present, the story continues.
```

`>` sets the speaker's words apart without repeating them as a pull quote. In the **body** of the post, `---` on a line of its own with a blank line on either side makes a short, centred scene break. No HTML, CSS classes or tags in front matter are needed.

## GitHub Pages

1. Create a GitHub repo and push `main`.
2. Under **Settings → Pages**: Source = **GitHub Actions**.
3. The workflow [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml) builds and deploys on every push to `main`.

### Custom domain

1. Create `src/CNAME` with one line, for example `www.example.com`.
2. At the registrar, point DNS as in [GitHub’s guide](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site):
   - Apex (`example.com`): `A`/`AAAA` records to GitHub’s addresses, or
   - Subdomain (`www…`): `CNAME` → `USERNAME.github.io`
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
