# Spec Delta

## Purpose

Turns an essay written in Alwyn's local `long-game/posts/` folder into a draft essay in this repo, so writing stays
where it is and publishing is one command plus a review.

## ADDED Requirements

### Requirement: Import creates a draft essay from a posts file
The import command SHALL take the path to a markdown essay and write a new essay file to the essays folder with
`draft: true`, so nothing goes live until Alwyn removes the flag.

#### Scenario: Importing the first essay
- **WHEN** the command is run on `posts/The Long Game Started in 2010.md`
- **THEN** a file `<today>-the-long-game-started-in-2010.md` appears in the essays folder with `draft: true`

### Requirement: Title comes from the first heading
The import SHALL use the file's first level-1 heading as the essay `title` and remove that heading from the body, so
the title is not shown twice. If there is no level-1 heading it MUST fall back to the file name.

#### Scenario: Heading becomes title
- **WHEN** the source file starts with `# The Long Game Started in 2010`
- **THEN** the draft's `title` is "The Long Game Started in 2010" and its body does not start with that heading

#### Scenario: No heading
- **WHEN** the source file has no level-1 heading
- **THEN** the draft's `title` is the file name without its extension

### Requirement: Short posts are stripped
The import SHALL remove the `## Short posts` section and everything after it, because those are drafts for X, not
part of the essay. Sections with other headings MUST be kept.

#### Scenario: Essay with short posts
- **WHEN** the source file ends with a `## Short posts` section of checkbox lines
- **THEN** the draft body ends before that heading and contains none of those lines

#### Scenario: Essay without short posts
- **WHEN** the source file has no `## Short posts` heading
- **THEN** the draft body has every section of the source

### Requirement: Date and description are pre-filled
The import SHALL set `date` to today (or to a date given with an option) and `description` to the first paragraph of
the body, cut to 160 characters at a word boundary.

#### Scenario: Description from first paragraph
- **WHEN** the body's first paragraph is "In 2010, I was diagnosed with skin cancer."
- **THEN** the draft's `description` is that sentence

#### Scenario: Given date
- **WHEN** the command is run with a date of 2026-12-07
- **THEN** the draft's `date` is 2026-12-07 and its file name starts with `2026-12-07-`

### Requirement: Import never overwrites
The import SHALL refuse to write when an essay with the same slug already exists, and MUST exit with an error that
names the existing file.

#### Scenario: Importing twice
- **WHEN** the same essay is imported a second time
- **THEN** no file is changed and the command reports the existing file
