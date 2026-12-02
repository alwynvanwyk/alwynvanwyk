# Spec Delta

## Purpose

Defines how essays are stored in the repo, which of them go live on alwynvanwyk.co.za, and the pages that show them.

## ADDED Requirements

### Requirement: Essays are markdown files with frontmatter
Each essay SHALL be one markdown file in the essays folder, with frontmatter holding `title`, `date` (YYYY-MM-DD) and
`description`, plus an optional `draft` flag. A build with an essay missing `title` or `date` MUST fail with a
message naming the file.

#### Scenario: Valid essay builds
- **WHEN** an essay file has `title`, `date` and `description` in its frontmatter
- **THEN** the build succeeds and produces a page for it

#### Scenario: Missing date fails the build
- **WHEN** an essay file has no `date` in its frontmatter
- **THEN** the build fails and the error names that file

### Requirement: Drafts are never published
An essay with `draft: true` SHALL NOT appear anywhere in the built site: no page, no archive entry, no home page
entry and no feed entry.

#### Scenario: Draft essay is left out
- **WHEN** an essay has `draft: true` and the site is built
- **THEN** the built site contains no page for it and no link to it, and the feed has no entry for it

#### Scenario: Publishing a draft
- **WHEN** the essay's `draft` flag is removed or set to `false` and the site is rebuilt
- **THEN** its page, archive entry, home page entry and feed entry all appear

### Requirement: Each published essay has its own page at a stable URL
Each published essay SHALL be served at `/essays/<slug>/`, where the slug is the kebab-case form of the file name
without its date prefix. The page MUST show the title, the date in a readable form, and the essay body.

#### Scenario: Essay URL
- **WHEN** the file `2026-12-07-the-long-game-started-in-2010.md` is published
- **THEN** the essay is served at `/essays/the-long-game-started-in-2010/`

#### Scenario: Essay page content
- **WHEN** a reader opens a published essay's page
- **THEN** they see its title, its date (for example "7 December 2026") and the full body, with a link back to the home page

### Requirement: Archive lists every published essay
The site SHALL have an archive page at `/essays/` that lists every published essay, newest first, with its title,
date and description, each linking to its page.

#### Scenario: Archive order
- **WHEN** two essays are published, dated 2026-12-07 and 2026-12-14
- **THEN** the archive lists the 2026-12-14 essay first

### Requirement: Pages are readable without JavaScript on any screen
Every page SHALL render its full content with JavaScript turned off, in one readable column on phones and desktops,
and in both light and dark colour schemes.

#### Scenario: Phone width
- **WHEN** an essay page is viewed 375 pixels wide
- **THEN** the text fits the screen with no horizontal scrolling

#### Scenario: Dark mode
- **WHEN** the reader's system prefers a dark colour scheme
- **THEN** the site uses its dark palette and the text stays readable

### Requirement: Unknown URLs show a not-found page
The site SHALL serve a not-found page for unknown URLs, with links to the home page and the archive.

#### Scenario: Mistyped link
- **WHEN** a reader opens `/essays/does-not-exist/`
- **THEN** they see the not-found page with links to the home page and the archive
