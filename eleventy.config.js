import fs from "node:fs";
import { absoluteUrl, hasPostsForLang, isoDateTime } from "./lib/markup.js";

const fontFiles = [
  "source-serif-4-latin-wght-normal.woff2",
  "source-serif-4-latin-wght-italic.woff2",
  "source-serif-4-latin-ext-wght-normal.woff2",
  "source-serif-4-latin-ext-wght-italic.woff2",
];

export default function (eleventyConfig) {
  const fontSource = "node_modules/@fontsource-variable/source-serif-4";
  const fontCopy = {
    [`${fontSource}/LICENSE`]: "fonts/LICENSE",
  };
  for (const file of fontFiles) {
    fontCopy[`${fontSource}/files/${file}`] = `fonts/${file}`;
  }

  eleventyConfig.addPassthroughCopy("src/css");
  eleventyConfig.addPassthroughCopy("src/assets");
  eleventyConfig.addPassthroughCopy({ "src/favicon.svg": "favicon.svg" });
  eleventyConfig.addPassthroughCopy(fontCopy);

  if (fs.existsSync("src/CNAME")) {
    eleventyConfig.addPassthroughCopy({ "src/CNAME": "CNAME" });
  }

  // Google Search Console HTML-file verification (URL-prefix property).
  for (const name of fs.readdirSync("src")) {
    if (/^google[a-f0-9]+\.html$/i.test(name)) {
      eleventyConfig.addPassthroughCopy({ [`src/${name}`]: name });
    }
  }

  const site = JSON.parse(fs.readFileSync(new URL("./src/_data/site.json", import.meta.url), "utf8"));
  if (String(site.url).includes("example.com")) {
    console.warn(
      "src/_data/site.json: url är fortfarande example.com. Kanoniska länkar, flöde och sitemap pekar fel tills den publika adressen är satt."
    );
  }

  eleventyConfig.addPreprocessor("drafts", "md", (data) => {
    // Production only: omit drafts and posts dated in the future.
    // Local `serve` still shows them so you can preview scheduled writing.
    if (process.env.ELEVENTY_RUN_MODE !== "build") return;
    if (data.draft) return false;
    if (!data.date) return;
    const when = data.date instanceof Date ? new Date(data.date) : new Date(data.date);
    if (Number.isNaN(when.getTime())) return;
    const publishDay = new Date(when.getFullYear(), when.getMonth(), when.getDate());
    const today = new Date();
    const todayDay = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    if (publishDay > todayDay) return false;
  });

  eleventyConfig.amendLibrary("md", (mdLib) => {
    mdLib.renderer.rules.heading_open = (tokens, idx, options, env, self) => {
      const token = tokens[idx];
      const level = Number(token.tag.slice(1));
      if (level >= 2 && level <= 4 && !token.attrGet("id")) {
        const inline = tokens[idx + 1];
        const text = inline?.children?.length
          ? inline.children.map((child) => child.content || "").join("")
          : inline?.content || "";
        const base =
          text
            .trim()
            .toLowerCase()
            .replace(/[^\p{L}\p{N}]+/gu, "-")
            .replace(/^-|-$/g, "") || "avsnitt";
        env.headingIds ??= Object.create(null);
        const seen = env.headingIds[base] || 0;
        env.headingIds[base] = seen + 1;
        token.attrSet("id", seen === 0 ? base : `${base}-${seen + 1}`);
      }
      return self.renderToken(tokens, idx, options);
    };

    mdLib.renderer.rules.image = (tokens, idx, options, env, self) => {
      const token = tokens[idx];
      token.attrSet("loading", "lazy");
      token.attrSet("decoding", "async");
      return self.renderToken(tokens, idx, options);
    };

    const defaultLinkOpen =
      mdLib.renderer.rules.link_open ||
      ((tokens, idx, options, env, self) => self.renderToken(tokens, idx, options));

    mdLib.renderer.rules.link_open = (tokens, idx, options, env, self) => {
      const token = tokens[idx];
      const href = token.attrGet("href") || "";
      if (/^https?:\/\//i.test(href) && !token.attrGet("rel")) {
        token.attrSet("rel", "external noopener");
      }
      return defaultLinkOpen(tokens, idx, options, env, self);
    };
  });

  eleventyConfig.addTransform("responsive-tables", (content, outputPath) => {
    if (!outputPath?.endsWith?.(".html") || !content.includes("<table")) return content;
    return content.replaceAll("<table", '<div class="table-wrap"><table').replaceAll("</table>", "</table></div>");
  });

  // Pagination cannot see the posts collection early enough to skip a language.
  // After a production build, drop the thoughts index when that language wrote no posts.
  eleventyConfig.on("eleventy.after", () => {
    if (process.env.ELEVENTY_RUN_MODE !== "build") return;
    const indexes = [
      { dir: "dist/tankar", file: "dist/tankar/index.html" },
      { dir: "dist/en/thoughts", file: "dist/en/thoughts/index.html" },
    ];
    for (const target of indexes) {
      if (!fs.existsSync(target.dir)) continue;
      const hasPost = fs.readdirSync(target.dir, { withFileTypes: true }).some((entry) => entry.isDirectory());
      if (hasPost) continue;
      fs.rmSync(target.file, { force: true });
      if (fs.readdirSync(target.dir).length === 0) fs.rmSync(target.dir, { recursive: true, force: true });
    }
  });

  eleventyConfig.addFilter("groupByOrg", (items) => {
    const months = {
      jan: 1, feb: 2, mar: 3, apr: 4, maj: 5, may: 5, jun: 6,
      jul: 7, aug: 8, sep: 9, okt: 10, oct: 10, nov: 11, dec: 12,
    };

    function pointValue(text, isEnd) {
      const value = text.trim().toLowerCase();
      if (value === "nu" || value === "present") return { key: 9999 * 12 + 12, label: text.trim() };
      const monthYear = value.match(/^([a-zåäö]+)\s+(\d{4})$/);
      if (monthYear && months[monthYear[1]]) {
        return { key: Number(monthYear[2]) * 12 + months[monthYear[1]], label: text.trim() };
      }
      const yearOnly = value.match(/^(\d{4})$/);
      if (yearOnly) {
        const month = isEnd ? 12 : 1;
        return { key: Number(yearOnly[1]) * 12 + month, label: text.trim() };
      }
      return null;
    }

    function periodEdges(period) {
      const parts = String(period || "").split(/\s*[–—]\s*/);
      if (parts.length < 2) return null;
      const start = pointValue(parts[0], false);
      const end = pointValue(parts[1], true);
      if (!start || !end) return null;
      return { start, end };
    }

    const groups = [];
    for (const item of items || []) {
      const current = groups.at(-1);
      if (current && current.org === item.org) current.roles.push(item);
      else groups.push({ org: item.org, url: item.url || "", roles: [item] });
    }

    return groups.map((group) => {
      const roles = [...group.roles].sort((a, b) => {
        const aStart = periodEdges(a.period)?.start.key ?? -1;
        const bStart = periodEdges(b.period)?.start.key ?? -1;
        return bStart - aStart;
      });
      let span = "";
      if (roles.length > 1) {
        const edges = roles.map((role) => periodEdges(role.period)).filter(Boolean);
        if (edges.length === roles.length) {
          const earliest = edges.reduce((min, edge) => (edge.start.key < min.start.key ? edge : min));
          const latest = edges.reduce((max, edge) => (edge.end.key > max.end.key ? edge : max));
          span = `${earliest.start.label} – ${latest.end.label}`;
        }
      }
      return { ...group, roles, span };
    });
  });

  eleventyConfig.addCollection("posts", (collectionApi) =>
    collectionApi.getFilteredByGlob("src/blog/posts/**/*.md").sort((a, b) => b.date - a.date)
  );

  eleventyConfig.addShortcode("year", () => `${new Date().getFullYear()}`);

  eleventyConfig.addShortcode("structuredData", function () {
    const data = this.ctx || {};
    const site = data.site;
    const copy = data.copy;
    const page = data.page || this.page;
    if (!site || !copy || page?.url === "/404.html") return "";

    const lang = data.lang === "en" ? "en" : "sv";
    const t = copy[lang];
    const homePath = lang === "en" ? "/en/" : "/";
    const pageUrl = absoluteUrl(site.url, page?.url || homePath);
    const personId = `${absoluteUrl(site.url, "/")}#person`;
    const sameAs = [site.links.linkedin];
    if (site.links.github && site.links.github !== "https://github.com/") {
      sameAs.push(site.links.github);
    }

    const ogImage = absoluteUrl(site.url, "/assets/og-image.png");
    const person = {
      "@type": "Person",
      "@id": personId,
      name: site.name,
      jobTitle: t.site.title,
      email: site.email,
      url: absoluteUrl(site.url, homePath),
      image: ogImage,
      homeLocation: { "@type": "Place", name: t.site.location },
      knowsLanguage: ["sv", "en"],
      sameAs,
    };

    const websiteId = `${absoluteUrl(site.url, homePath)}#website`;
    const writingPublished = hasPostsForLang(data.collections?.posts, lang);
    const siteDescription = writingPublished ? t.site.descriptionWithWriting : t.site.description;
    const pageDescription = data.description || siteDescription;
    const graph = [
      person,
      {
        "@type": "WebSite",
        "@id": websiteId,
        name: site.name,
        description: siteDescription,
        url: absoluteUrl(site.url, homePath),
        image: ogImage,
        inLanguage: ["sv", "en"],
        author: { "@id": personId },
      },
    ];

    if (data.layout === "layouts/post.njk") {
      graph.push({
        "@type": "BlogPosting",
        headline: data.title,
        description: pageDescription,
        datePublished: page?.date ? isoDateTime(page.date) : undefined,
        inLanguage: lang,
        url: pageUrl,
        image: ogImage,
        mainEntityOfPage: pageUrl,
        isPartOf: { "@id": websiteId },
        author: { "@id": personId },
      });
    } else if (data.routeKey === "cv") {
      graph.push({
        "@type": "ProfilePage",
        name: data.title || t.about.documentTitle,
        description: pageDescription,
        url: pageUrl,
        inLanguage: lang,
        isPartOf: { "@id": websiteId },
        mainEntity: { "@id": personId },
      });
    } else if (data.routeKey !== "home") {
      graph.push({
        "@type": "WebPage",
        name: data.title || site.name,
        description: pageDescription,
        url: pageUrl,
        inLanguage: lang,
        isPartOf: { "@id": websiteId },
        author: { "@id": personId },
      });
    }

    const json = JSON.stringify({ "@context": "https://schema.org", "@graph": graph }).replaceAll("<", "\\u003c");
    return `<script type="application/ld+json">${json}</script>`;
  });

  eleventyConfig.addFilter("readableDate", (dateObj, lang = "sv") => {
    if (!dateObj) return "";
    const locale = lang === "en" ? "en-GB" : "sv-SE";
    return new Intl.DateTimeFormat(locale, {
      year: "numeric",
      month: "long",
      day: "numeric",
    }).format(dateObj);
  });

  eleventyConfig.addFilter("isoDate", (dateObj) => {
    if (!dateObj) return "";
    return isoDateTime(dateObj).slice(0, 10);
  });

  eleventyConfig.addFilter("isFutureDate", (dateObj) => {
    if (!dateObj) return false;
    const when = dateObj instanceof Date ? new Date(dateObj) : new Date(dateObj);
    if (Number.isNaN(when.getTime())) return false;
    const publishDay = new Date(when.getFullYear(), when.getMonth(), when.getDate());
    const today = new Date();
    const todayDay = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    return publishDay > todayDay;
  });

  eleventyConfig.addFilter("isoDateTime", (dateObj) => (dateObj ? isoDateTime(dateObj) : ""));

  eleventyConfig.addFilter("postsForLang", (posts, lang) =>
    (posts || []).filter((post) => (post.data.lang || "sv") === lang)
  );

  eleventyConfig.addFilter("hasPostsForLang", (posts, lang) => hasPostsForLang(posts, lang));

  eleventyConfig.addFilter("adjacentInLang", (posts, url, lang) => {
    const list = (posts || []).filter((post) => (post.data.lang || "sv") === lang);
    const index = list.findIndex((post) => post.url === url);
    if (index < 0) return { newer: null, older: null };
    return {
      newer: list[index - 1] || null,
      older: list[index + 1] || null,
    };
  });

  eleventyConfig.addFilter("postTranslations", (posts, i18nKey) => {
    const equivalents = {};
    if (!i18nKey) return equivalents;
    for (const post of posts || []) {
      if (post.data.i18nKey === i18nKey) {
        equivalents[post.data.lang || "sv"] = post.url;
      }
    }
    return equivalents;
  });

  return {
    pathPrefix: process.env.ELEVENTY_PATH_PREFIX || "/",
    dir: {
      input: "src",
      includes: "_includes",
      data: "_data",
      output: "dist",
    },
    htmlTemplateEngine: "njk",
    markdownTemplateEngine: "njk",
  };
}
