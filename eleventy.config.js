import rssPlugin from "@11ty/eleventy-plugin-rss";
import markdownIt from "markdown-it";

const md = markdownIt({ html: true, typographer: true });

// Show drafts only when previewing locally with DRAFTS=1.
const showDrafts = process.env.DRAFTS === "1";

export default function (eleventyConfig) {
  // Tests build the real templates from a temporary copy, so the folders can be overridden.
  const input = process.env.SITE_INPUT || "src";
  const output = process.env.SITE_OUTPUT || "_site";

  // Input is only ever src/ (or a test copy under the git-ignored .test-build/), so .gitignore doesn't apply.
  eleventyConfig.setUseGitIgnore(false);

  eleventyConfig.addPlugin(rssPlugin);

  eleventyConfig.addPassthroughCopy({ [`${input}/css`]: "css", [`${input}/img`]: "img" });

  // A draft is dropped before it is rendered or added to any collection,
  // so it can't leak into the home page, the archive or the feed.
  // Essays must say their own title and date: without a `date`, Eleventy would quietly use the file's date.
  eleventyConfig.addPreprocessor("essays", "md", (data) => {
    if (!data.tags?.includes("essay")) return;
    const missing = ["title", "date"].filter((key) => !data[key]);
    if (missing.length) {
      throw new Error(`Essay ${data.page.inputPath} is missing frontmatter: ${missing.join(", ")}`);
    }
    if (data.draft && !showDrafts) return false;
  });

  // Every published essay, newest first.
  eleventyConfig.addCollection("posts", (api) =>
    api.getFilteredByTag("essay").sort((a, b) => b.date - a.date),
  );

  eleventyConfig.addFilter("readableDate", (date) =>
    new Date(date).toLocaleDateString("en-GB", {
      day: "numeric",
      month: "long",
      year: "numeric",
      timeZone: "UTC",
    }),
  );
  eleventyConfig.addFilter("isoDate", (date) => new Date(date).toISOString().slice(0, 10));
  eleventyConfig.addFilter("markdown", (text) => md.render(String(text ?? "")));
  eleventyConfig.addFilter("trimSlash", (url) => String(url ?? "").replace(/\/+$/, ""));
  eleventyConfig.addFilter("head", (arr, n) => (arr || []).slice(0, n));

  return {
    dir: { input, output, includes: "_includes", data: "_data" },
    templateFormats: ["md", "njk"],
    // Essays are plain markdown: never run them through a template engine.
    markdownTemplateEngine: false,
    htmlTemplateEngine: "njk",
  };
}
