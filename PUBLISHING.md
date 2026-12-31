# Writing and publishing

This repo is two things: the GitHub profile card (`README.md`) and the website **alwynvanwyk.co.za**, home of
*Tomorrow Takes Work*. The site is built with [Eleventy](https://www.11ty.dev/) from `src/` and deployed by GitHub
Actions on every push to `main`.

## Publish an essay

Essays are written in `long-game/posts/`, one markdown file each (see that folder's README).

1. **Import it as a draft:**

   ```bash
   npm run import -- "../long-game/posts/The Long Game Started in 2010.md" --date 2026-12-07
   ```

   This writes `src/essays/<date>-<slug>.md` with `draft: true`. It takes the title from the first `# Heading`,
   removes the `## Short posts` section and uses the first paragraph as the description. `--date` defaults to
   today. It never overwrites an essay that already exists.

2. **Read it as it will look:**

   ```bash
   DRAFTS=1 npm start
   ```

   Open http://localhost:8080. Edit the file in `src/essays/` if needed, for example a sharper `description`
   (it shows in link previews, the home page and the archive).

3. **Publish:** delete the `draft: true` line, then commit and push to `main`. The site updates a minute or two
   later.

4. **Share:** post the essay on LinkedIn and on Substack (below), each with a line linking to the original on
   alwynvanwyk.co.za.

## Send an essay by email (Substack)

Substack doesn't pick up new essays by itself, so each one is posted there after it is live on the site:

1. Open the essay on alwynvanwyk.co.za, select from the first paragraph to the last, and copy.
2. In Substack, create a new post, paste, and add the title. Check that headings, bold and links came across.
3. Make the first line "First published on alwynvanwyk.co.za", linked to the essay.
4. Publish to everyone, with email on.

To bring several older essays over at once, use Substack's **Settings → Import/Export → Import posts** and give it
`https://alwynvanwyk.co.za/feed.xml`. The feed carries every essay in full. Check the result before emailing
anyone, and don't repeat the import for essays that are already there.

> Anything pushed to GitHub is public, **drafts included**. A draft is hidden from the site, not from the repo.
> Keep a draft on your machine until it's ready.

## Essay frontmatter

```yaml
---
title: "The Long Game Started in 2010"   # required
date: 2026-12-07                          # required, YYYY-MM-DD
description: "One or two sentences."      # used for previews, home, the archive and the feed
draft: true                               # optional; remove to publish
---
```

The URL is `/essays/<slug>/`, where the slug is the file name without its date. Changing the `date` doesn't change
the URL; renaming the file does.

## Other things to edit

| What | Where |
|---|---|
| Home page bio | `src/_includes/bio.md` |
| Name, site description, profile links, Substack address | `src/_data/site.json` (set `substack`, such as `https://example.substack.com`, and the sign-up form and subscribe links appear; empty hides them) |
| Link to the learning journal in the header | `learning` in `src/_data/site.json` (empty hides it) |
| About page | `src/_includes/about.md`; for the photo, put the file in `src/img/` and set `photo` in `src/_data/site.json` (an empty `src` hides it) |
| "I steward …" line in the header | `steward` in `src/_data/site.json` (remove it to hide the line) |
| Latest learning note on the home page | Nothing: it is read from the journal's `feed.xml` whenever the site is built, and the site is rebuilt every morning |
| Look | `src/css/site.css` (dark and light palettes at the top) |
| Link-preview image | `scripts/og-card.html`, then `npm run og-image` to regenerate `src/img/og.png` |
| Home page greeting and links for new visitors | `greeting` and `waysIn` in `src/_data/site.json` |

## Commands

| Command | Does |
|---|---|
| `npm start` | Local preview with live reload (add `DRAFTS=1` to include drafts) |
| `npm run build` | Build the site into `_site/` |
| `npm test` | Build tests against fixture essays, plus tests for the import command |
| `npm run import -- <file>` | Import an essay as a draft |

## Planning

Changes are planned with OpenSpec in `openspec/`. The blog itself was built from the change `add-essay-blog`.
