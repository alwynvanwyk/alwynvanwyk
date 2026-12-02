# Proposal

## Why

Alwyn is starting a weekly essay, *The Long Game*, and wants a home for it that he owns. alwynvanwyk.co.za is live
(GitHub Pages behind Cloudflare), but it is one hand-written `index.html` paragraph with no way to publish posts,
no archive and no feed. The first essay, *The Long Game Started in 2010*, is written and waiting.

The plan is to publish on the site first and then share copies elsewhere, an approach often called POSSE. The site
holds the original of every essay. LinkedIn and X link back to it. Substack is the newsletter: each essay is also
posted there so subscribers get it by email, and the site sends readers to Substack to subscribe.

## What Changes

- Turn the repo into a small static blog that builds from markdown. Each essay is one markdown file with frontmatter.
- Add a home page with a short bio and the latest essays, replacing the current single paragraph.
- Add an essay archive page and one page per essay at a stable URL.
- Add an Atom feed so readers can follow new essays in a feed reader.
- Add a "Subscribe" link to the Substack newsletter, shown once the Substack address is set.
- Add per-page metadata (title, description, canonical URL, Open Graph) so shared links render well on LinkedIn and X.
- Add a draft flag, so an essay can sit in the repo without going live.
- Add an import command that turns an essay from Alwyn's local `long-game/posts/` folder into a site draft. It
  strips the private `## Short posts` section.
- Change the GitHub Actions workflow to build the site and deploy the build output instead of the whole repo.
  **BREAKING** for the deploy only: the repo root is no longer served as-is. The live URL and domain stay the same.
- Publish *The Long Game Started in 2010* as the first essay, after Alwyn reviews it.

## Capabilities

### New Capabilities

- `essay-publishing`: how essays are stored, which ones are published (drafts excluded), and the pages built for them
  (one page per essay, the archive).
- `site-home`: the home page: bio, latest essays, the Substack subscribe link, and links to the feed and Alwyn's
  profiles.
- `site-feed`: the Atom feed of published essays.
- `site-metadata`: page titles, descriptions, canonical URLs and Open Graph tags for sharing.
- `essay-import`: turning a local `posts/` essay into a site draft, including removing the short-posts section.

### Modified Capabilities

None. The repo has no existing specs.

## Impact

- **Repo layout:** new `src/` (templates, essays, CSS), `package.json`, `eleventy.config.js`, `scripts/`, `tests/`.
  `index.html` at the root is replaced by the built home page. `README.md` stays as the GitHub profile card and is
  not published to the site.
- **Dependencies:** Node.js 20+ and npm, Eleventy and its RSS plugin. No client-side JavaScript.
- **Deploy:** `.github/workflows/static.yml` gains Node setup, `npm ci` and build steps, and uploads `_site/`.
- **Domain:** alwynvanwyk.co.za stays on GitHub Pages behind Cloudflare. No DNS change.
- **Public content:** essays committed here are public on GitHub as soon as they are pushed, even as drafts. Pushing
  stays Alwyn's step.
- **Substack:** not built or automated here. Substack doesn't send new posts from a feed, so each essay is pasted
  into Substack by hand after it goes live on the site, with a line linking to the original. The Substack
  publication itself still has to be set up (Alwyn's step).
- **Outside this repo:** `long-game/posts/platforms.md` and `routine.md` should list the site; Linktree and the
  GitHub profile README should link to it. These are follow-ups for Alwyn, not part of the build.
