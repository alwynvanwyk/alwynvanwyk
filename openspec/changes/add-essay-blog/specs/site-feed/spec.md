# Spec Delta

## Purpose

An Atom feed of published essays, so readers can follow the site and a newsletter tool can send each new essay.

## ADDED Requirements

### Requirement: Atom feed of published essays
The site SHALL serve a valid Atom feed at `/feed.xml` with every published essay, newest first. Each entry MUST have
the title, the absolute URL of the essay page, the publish date, the description and the full essay body as HTML.

#### Scenario: Feed contents
- **WHEN** two essays are published
- **THEN** `/feed.xml` has two entries, newest first, each with title, absolute link, date, summary and full content

#### Scenario: Feed validates
- **WHEN** the built `/feed.xml` is checked against the Atom format
- **THEN** it parses as well-formed XML with a feed title, feed id, updated date and author

### Requirement: Feed uses absolute URLs
Links and images in feed entries SHALL use absolute URLs on `https://alwynvanwyk.co.za`, so they work in feed readers
and email.

#### Scenario: Relative link in an essay
- **WHEN** an essay body links to `/essays/another-essay/`
- **THEN** the feed entry links to `https://alwynvanwyk.co.za/essays/another-essay/`

### Requirement: Feed is discoverable
Every page SHALL declare the feed in its HTML head, so browsers and feed readers find it from any page address.

#### Scenario: Pasting the site address into a feed reader
- **WHEN** a reader pastes `alwynvanwyk.co.za` into a feed reader
- **THEN** the reader finds `/feed.xml` from the page head
