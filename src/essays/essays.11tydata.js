// Settings shared by every essay in this folder.
// Required frontmatter (title, date) and drafts are handled in eleventy.config.js.
export default {
  layout: "essay.njk",
  tags: ["essay"],
  // 2026-12-07-the-long-game.md -> /essays/the-long-game/ (Eleventy drops the date prefix from fileSlug)
  permalink: (data) => `/essays/${data.page.fileSlug}/`,
};
