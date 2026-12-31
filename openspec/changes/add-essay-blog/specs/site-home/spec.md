# Spec Delta

## Purpose

The home page at alwynvanwyk.co.za: who Alwyn is, what he writes, and the way into the latest essays.

## ADDED Requirements

### Requirement: Home page greets visitors and offers ways in
The home page SHALL open with a greeting that includes Alwyn's name, and SHALL show the configured short list of links
for new visitors after the bio. When no links are configured, no empty list SHALL appear.

#### Scenario: First visit
- **WHEN** a visitor opens `/`
- **THEN** they see the greeting first, then the bio, then the links

### Requirement: Home page shows a short bio
The home page SHALL show Alwyn's name and a short bio, taken from a single editable source in the repo, so the bio
can change without editing templates.

#### Scenario: Bio is shown
- **WHEN** a visitor opens `/`
- **THEN** they see Alwyn's name and the current bio text

#### Scenario: Bio is updated
- **WHEN** the bio source is edited and the site is rebuilt
- **THEN** the home page shows the new text and no template was changed

### Requirement: Home page lists the latest essays
The home page SHALL list the five most recent published essays, newest first, each with title, date, description
and a link to its page, and SHALL link to the full archive.

#### Scenario: More than five essays
- **WHEN** seven essays are published
- **THEN** the home page lists the five newest and a link to `/essays/`

#### Scenario: No essays yet
- **WHEN** no essay is published
- **THEN** the home page still shows the bio and no empty list or broken heading appears

### Requirement: Home page shows the latest learning note
The home page SHALL show the title and date of the newest note in the learning journal's feed, linked to the note. The
site SHALL be rebuilt daily so a new note appears without a change in this repo. When the feed can't be read, the
site SHALL still build, without the note.

#### Scenario: New note
- **WHEN** a note is added to the learning journal and the site is next built
- **THEN** the home page shows that note

#### Scenario: Journal unreachable
- **WHEN** the journal's feed can't be read during a build
- **THEN** the build succeeds and the home page has no learning note section

### Requirement: About page
The site SHALL have an About page at `/about/`, linked from the header, with text from a single editable source. It
SHALL show a photo when one is configured, and no broken image when none is.

#### Scenario: No photo yet
- **WHEN** no photo is configured and the site is built
- **THEN** the About page shows its text and no image

### Requirement: Header links to Flourish Commons
Every page SHALL show an "I steward Flourish Commons" line in the header, linked to its site, while it is configured.

#### Scenario: Header line
- **WHEN** a visitor opens any page
- **THEN** the header shows the line and its link

### Requirement: Home page links to the feed and profiles
The home page SHALL link to the Atom feed and to Alwyn's public profiles (at least LinkedIn, X and GitHub).

#### Scenario: Profile links
- **WHEN** a visitor opens `/`
- **THEN** they find working links to the feed, LinkedIn, X and GitHub

### Requirement: Readers can subscribe through Substack
When a Substack address is configured, the home page and every essay page SHALL show Substack's
sign-up form and a "Subscribe by email" link to its subscribe page. When no address is configured, neither SHALL
appear.

#### Scenario: Substack configured
- **WHEN** the Substack address is set and the site is built
- **THEN** the home page and each essay page show the sign-up form and link to that Substack's subscribe page

#### Scenario: Substack not set up yet
- **WHEN** the Substack address is empty and the site is built
- **THEN** no page shows a subscribe link or form

### Requirement: GitHub profile card stays separate
The repo's `README.md` SHALL keep working as the GitHub profile card and SHALL NOT be published as a page on the site.

#### Scenario: README is not served
- **WHEN** the site is built
- **THEN** the built site has no page made from `README.md`, and the GitHub profile still shows the README
