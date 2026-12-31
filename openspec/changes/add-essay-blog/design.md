# Design

## Context

- The repo `alwynvanwyk/alwynvanwyk` does two jobs. Its `README.md` is the GitHub profile card. GitHub Pages serves
  the repo root to alwynvanwyk.co.za through `.github/workflows/static.yml`, which uploads `path: '.'` on every push
  to `main`. The custom domain is set in the Pages settings (`build_type: workflow`, cname `alwynvanwyk.co.za`).
  Cloudflare sits in front and handles HTTPS.
- The site today is one `index.html`: black background, green (`#008F00`) Avenir text, one paragraph.
- Essays are written outside this repo, in `~/Workspaces/alwynvanwyk/long-game/posts/`. That folder is not under git
  and also holds private planning (`routine.md`, `ideas.md`, short-post drafts). One file per essay, H1 title, `##`
  sections, and an optional `## Short posts` section at the end (see `posts/README.md`).
- Design taste on record (`people-vault/research/design-reference-community-circles.md`): a quiet system, system
  font, a small warm palette, one readable column.

## Goals / Non-Goals

**Goals:**
- Publishing an essay takes one import command, a read-through, flipping `draft`, and a push.
- Zero client-side JavaScript, fast pages, nothing to maintain between essays.
- Keep the domain, hosting and profile README exactly as they are.

**Non-Goals:**
- Sending email. Substack is the newsletter. Each essay is pasted into Substack by hand, because Substack doesn't send
  new posts from a feed. The site only links to Substack for subscribing.
- Comments, analytics, search, tags or categories.
- Cross-posting to LinkedIn or X automatically. Alwyn posts those by hand from the routine.
- Moving the site to its own repo. The layout below keeps that move easy if wanted later.

## Decisions

### Eleventy 3 as the static site generator
Eleventy turns a folder of markdown into HTML with very little config, ships no JavaScript to the browser, and has an
official RSS/Atom plugin.
- *Astro*: more capable, but its component model and island tooling are more than a text blog needs.
- *Hugo*: one fast binary, but Go templates are harder to change, and the rest of Alwyn's tooling is Node.
- *Hand-written script (marked + templates)*: fewest dependencies, but the feed, dates, permalinks and drafts would
  all be home-made code to maintain.

### Layout: source in `src/`, output in `_site/`
```
src/
  _data/site.json      name, url, description, profile links
  _includes/           base.njk (head, header, footer), essay.njk, subscribe.njk, bio.md (home page bio)
  essays/              YYYY-MM-DD-slug.md, plus essays.11tydata.js (layout, permalink, draft rules)
  index.njk            home
  essays.njk           archive at /essays/
  404.njk
  feed.njk             /feed.xml
  css/site.css
  img/og.png           1200×630 share image
scripts/import-essay.mjs
tests/
```
Using `src/` as Eleventy's input means `README.md`, `openspec/` and `.claude/` are never built, which covers the
"GitHub profile card stays separate" requirement with no ignore list. The root `index.html` is deleted, since
`src/index.njk` replaces it.

### Drafts are filtered in one place
An Eleventy preprocessor drops any essay with `draft: true` before it is rendered or collected. The same preprocessor fails the build when `title` or `date` is missing. Every
listing (home, archive, feed) reads the same `essays` collection, so there's no way to leak a draft into one listing
and not another. Drafts are left out of `npm start` previews too. A `DRAFTS=1 npm start` switch shows them locally
for proofreading.

### Slug and date
The slug is the file name with its `YYYY-MM-DD-` prefix removed. The permalink is `/essays/<slug>/`. `date` comes
from frontmatter, not the file name, so renaming a file to fix a typo never changes the date. A missing `title` or
`date` throws during the build, with the file path in the message.

### Feed
`@11ty/eleventy-plugin-rss` with an Atom template at `/feed.xml`. Its `htmlToAbsoluteUrls` filter rewrites links in
the content against `site.url`. Full content goes in each entry, so feed readers show the whole essay.

### Substack link
`site.json` has a `substack` field, empty until the publication exists. When it is set, the home page and the
footer of each essay show Substack's own sign-up form (its `/embed` page in a lazy-loaded frame) under a "Subscribe
by email" link to its `/subscribe` page. The link still works where the frame is blocked. On the home page this sits
below the latest essays, because the form is tall. When the field is empty, nothing is shown, so there is no dead
link before launch.

### Look
Plain CSS, about 100 lines. The system font stack, a 34–38em measure, generous line height. Two palettes chosen with
`prefers-color-scheme`. Dark keeps the current identity: near-black background, a softer green accent for links and
the name. Light uses an off-white background with dark text and the same green, darkened for contrast. Both pairs
must meet WCAG AA contrast. No web fonts, no images in the layout.

### Import script
`node scripts/import-essay.mjs <path> [--date YYYY-MM-DD]`, exposed as `npm run import -- <path>`. It is pure
functions (parse title, strip short posts, make description, make slug) plus a thin file-writing wrapper, so the
functions can be unit tested on strings. It slugifies with a small local function (lowercase, accents folded,
non-alphanumerics to `-`), so it doesn't need a dependency. It never overwrites.

### Tests
`node --test`, with no test framework.
- Unit tests for the import functions.
- Build tests run Eleventy programmatically against a fixtures folder (two published essays, one draft, one with no
  date). They then check the output: pages and URLs, archive order, no trace of the draft anywhere in `_site`, the
  feed parses (`fast-xml-parser`, dev dependency) and has absolute links, and canonical/OG tags are present.
  Each test build copies `src/` into a git-ignored `.test-build/` folder inside the repo (Eleventy only reads folder data files for input inside the project), swaps in the fixture essays, and points Eleventy at it with `SITE_INPUT` and `SITE_OUTPUT`.

### Deploy
`static.yml` keeps its trigger, permissions and concurrency. It adds `actions/setup-node` (Node 22, npm cache),
`npm ci`, `npm test` and `npm run build`, then uploads `_site/` instead of `.`. A failing test or build stops the
deploy, so a broken site never replaces the live one.

## Risks / Trade-offs

- [Drafts are public on GitHub once pushed, even though they're not on the site] → The import writes locally; Alwyn
  pushes only when an essay is ready. This is noted in the repo README section and in the import command's output.
- [The first essay names a real person (Dr Roger Graham) and family members] → Alwyn reviews the essay before it is
  published. That review is a task, not an assumption.
- [Changing the deploy can take the live site down] → Build and test in CI before upload. If the deploy is broken,
  revert the commit; the previous Pages artifact stays live until a new deploy succeeds.
- [GitHub Pages custom domain is held in settings, not a CNAME file] → Workflow deploys keep the setting. Check the
  domain still resolves after the first deploy.
- [Cloudflare caches old HTML after the switch] → Purge the Cloudflare cache once after the first deploy if the old
  page still shows.

## Migration Plan

1. Build and test locally (`npm test`, `npm run build`, `npm start`), with the first essay as a draft.
2. Alwyn reviews the essay and the bio and flips `draft` off.
3. Alwyn pushes to `main`. The workflow builds, tests and deploys.
4. Check https://alwynvanwyk.co.za, `/essays/`, the essay page, `/feed.xml` and a LinkedIn link preview.
5. Rollback: `git revert` the change and push. The old `index.html` deploy comes back.

## Open Questions

- **Bio text:** the home page uses a shortened version of the long draft bio in `posts/bio.md`, which is still
  marked "to review". It is one file (`src/_includes/bio.md`), so Alwyn can change it at any time without affecting the build.
- **Share image:** start with a plain text card (name and site title on the dark palette). It can be replaced with a
  photo later by swapping `src/img/og.png`.
