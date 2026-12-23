import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { absoluteUrl, hasPostsForLang, isoDateTime, xmlEscape } from "../lib/markup.js";

const here = path.dirname(fileURLToPath(import.meta.url));
const copyPath = path.join(here, "_data", "copy.js");

export const data = {
  permalink: "/sitemap.xml",
  eleventyExcludeFromCollections: true,
};

function dayStamp(date) {
  return isoDateTime(date).slice(0, 10);
}

function copyLastmod() {
  try {
    return dayStamp(fs.statSync(copyPath).mtime);
  } catch {
    return "";
  }
}

export function render(data) {
  const entries = [];
  const routes = data.routes || {};
  const fixedLastmod = copyLastmod();

  for (const [key, page] of Object.entries(routes)) {
    if (key === "feed") continue;
    for (const [lang, url] of Object.entries(page)) {
      if (typeof url !== "string" || url.endsWith(".xml")) continue;
      if (key === "thoughts" && !hasPostsForLang(data.collections.posts, lang)) continue;
      entries.push({ url, lastmod: fixedLastmod });
    }
  }

  for (const post of data.collections.posts || []) {
    if (!post.url) continue;
    if (post.data.draft && process.env.ELEVENTY_RUN_MODE === "build") continue;
    entries.push({
      url: post.url,
      lastmod: post.date ? dayStamp(post.date) : "",
    });
  }

  const urls = entries
    .map((entry) => {
      const loc = xmlEscape(absoluteUrl(data.site.url, entry.url));
      const lastmod = entry.lastmod ? `<lastmod>${entry.lastmod}</lastmod>` : "";
      return `  <url><loc>${loc}</loc>${lastmod}</url>`;
    })
    .join("\n");

  return `<?xml version="1.0" encoding="utf-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>
`;
}
