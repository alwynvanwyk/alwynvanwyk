# Tasks

## 1. Setup

- [x] 1.1 Add `package.json` (Node 20+, scripts `start`, `build`, `test`, `import`), install Eleventy 3, `@11ty/eleventy-plugin-rss` and dev dependency `fast-xml-parser`; add `_site/` and `node_modules/` to `.gitignore`. Verify `npm ci` succeeds from a clean clone.
- [x] 1.2 Add `eleventy.config.js` with input `src/`, output `_site/`, the RSS plugin, a passthrough copy for `src/css` and `src/img`, and an env var to override the essays folder. Verify `npm run build` on an empty `src/` succeeds and `README.md` and `openspec/` are not in `_site/`.

## 2. Essays and archive

- [x] 2.1 Add `src/essays/essays.11tydata.js` with layout, `/essays/<slug>/` permalink (date prefix removed), the draft rules and the required-frontmatter check; add `tests/fixtures/` with two published essays, one draft and one with no date. Verify with a build test that URLs are right, the draft leaves no trace in `_site/`, and the no-date fixture fails the build naming the file.
- [x] 2.2 Add `src/_includes/base.njk` and `essay.njk` (title, readable date, body, link home). Verify with a build test that the essay page shows title, "7 December 2026"-style date and body.
- [x] 2.3 Add `src/essays.njk` archive at `/essays/`, newest first, with title, date and description. Verify with a build test of the archive order.
- [x] 2.4 Add `src/404.njk` with links home and to the archive. Verify `_site/404.html` exists and has both links.
- [x] 2.5 Add `src/css/site.css`: system fonts, one column, light and dark palettes keeping the green identity. Verify in the browser at 375px and desktop widths, in light and dark mode, with no horizontal scroll, and check both palettes meet WCAG AA contrast.

## 3. Home page

- [x] 3.1 Add `src/_data/site.json` (name, url `https://alwynvanwyk.co.za`, description, LinkedIn, X, GitHub links) and `src/bio.md` with the short bio from `long-game/posts/bio.md`. Verify the values render in the built home page.
- [x] 3.2 Add `src/index.njk`: name, bio, five latest essays, link to the archive, the feed and the profiles; show no empty list when there are no essays. Delete the root `index.html`. Verify with build tests using seven fixture essays and zero essays.
- [x] 3.3 Add the `substack` field to `site.json` (empty for now) and a "Subscribe by email" link on the home page and essay pages, shown only when it is set. Verify with build tests with and without the field set.

## 4. Feed and metadata

- [x] 4.1 Add `src/feed.njk` Atom feed at `/feed.xml` with full content and absolute URLs. Verify with a build test that it parses, has the feed title, id, updated and author, lists published essays newest first, and rewrites a relative link to `https://alwynvanwyk.co.za/...`.
- [x] 4.2 Add head metadata to `base.njk`: title, description, canonical, Open Graph, Twitter card and the feed `<link rel="alternate">`. Add `src/img/og.png` (1200×630 text card). Verify with a build test that every page has these tags with absolute URLs.

## 5. Import command

- [x] 5.1 Write `scripts/import-essay.mjs` as pure functions (title from H1, strip `## Short posts` onwards, description from first paragraph cut at 160 characters, slug) plus a file-writing wrapper with `--date` and a no-overwrite check. Verify with unit tests covering every scenario in `specs/essay-import/spec.md`.
- [x] 5.2 Add a "Writing and publishing" section to `README.md` below the profile card content, or in a `PUBLISHING.md` if it would clutter the profile card. It covers the import command, draft flag, local preview, and that pushed drafts are public on GitHub. Verify by following the steps as written on a test essay.

## 6. Deploy

- [x] 6.1 Update `.github/workflows/static.yml` to set up Node 22 with npm cache, run `npm ci`, `npm test` and `npm run build`, and upload `_site/`. Verify the workflow YAML is valid (`actionlint` or a dry read) and that the build steps run locally in the same order.

## 7. First essay and launch

- [x] 7.1 Run `npm run import -- "<long-game>/posts/The Long Game Started in 2010.md"` and verify the draft has the right title, description, no duplicate heading, and a page that renders with `DRAFTS=1 npm start`.
- [ ] 7.2 Alwyn reviews the essay (including naming Dr Roger Graham and family), the bio and the share image, then sets `draft: false`. Verify `npm run build` now includes the essay on home, archive and feed.
- [ ] 7.3 Alwyn pushes to `main`. Verify the Actions run passes and https://alwynvanwyk.co.za, `/essays/`, the essay page and `/feed.xml` are live, and a LinkedIn post inspector preview shows title, description and image. Purge the Cloudflare cache if the old page still shows.

## Workflow follow-up

- Alwyn sets up the Substack publication, puts its address in `src/_data/site.json`, and posts each essay there
  after it is live on the site, with a line linking to the original.
- Update `long-game/posts/platforms.md` and `routine.md` to make the site the home of each essay.
- Add the site to Linktree and the GitHub profile `README.md` link.
- Archive this change with `openspec archive add-essay-blog` after launch.
