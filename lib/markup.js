export function xmlEscape(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&apos;");
}

export function prefixedPath(path) {
  const prefix = process.env.ELEVENTY_PATH_PREFIX || "/";
  const normalizedPrefix = prefix.endsWith("/") ? prefix.slice(0, -1) : prefix;
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  if (!normalizedPrefix || normalizedPrefix === "/") return normalizedPath;
  if (normalizedPath === "/") return `${normalizedPrefix}/`;
  return `${normalizedPrefix}${normalizedPath}`;
}

export function absoluteUrl(origin, path) {
  const base = String(origin || "").replace(/\/$/, "");
  return `${base}${prefixedPath(path)}`;
}

export function isoDateTime(date) {
  const value = date instanceof Date ? date : new Date(date || Date.now());
  if (Number.isNaN(value.getTime())) return new Date().toISOString();
  return value.toISOString();
}

export function hasPostsForLang(posts, lang) {
  return (posts || []).some((post) => (post.data?.lang || post.lang || "sv") === lang);
}
