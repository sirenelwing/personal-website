export default {
  pagination: {
    data: "locales",
    size: 1,
    alias: "lang",
  },
  routeKey: "home",
  permalink: (data) => data.routes[data.routeKey][data.lang],
  eleventyComputed: {
    description: (data) => {
      const site = data.copy[data.lang].site;
      const posts = data.collections?.posts || [];
      const hasWriting = posts.some((post) => (post.data.lang || "sv") === data.lang);
      return hasWriting ? site.descriptionWithWriting : site.description;
    },
  },
};
