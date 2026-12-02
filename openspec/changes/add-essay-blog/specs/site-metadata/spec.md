# Spec Delta

## Purpose

Page metadata that makes the site the canonical home of each essay and makes shared links look right on LinkedIn,
X and messaging apps.

## ADDED Requirements

### Requirement: Every page has a title and description
Every page SHALL have an HTML title and a meta description. Essay pages MUST use the essay's title and description;
other pages MUST use the site name and a site description.

#### Scenario: Essay page head
- **WHEN** an essay titled "The Long Game Started in 2010" is published
- **THEN** its page title contains that title and the site name, and its meta description is the essay's description

### Requirement: Canonical URLs point to the site
Every page SHALL declare its own absolute `https://alwynvanwyk.co.za` URL as canonical, so copies posted elsewhere
can point back to the original.

#### Scenario: Essay canonical
- **WHEN** a search engine reads an essay page
- **THEN** it finds a canonical link to that essay's absolute URL on alwynvanwyk.co.za

### Requirement: Shared links show a preview card
Every page SHALL include Open Graph and Twitter card tags (title, description, URL, type, and a site image), so a
link shared on LinkedIn or X shows a title, description and image.

#### Scenario: Sharing an essay on LinkedIn
- **WHEN** an essay URL is pasted into LinkedIn's post inspector
- **THEN** it shows the essay title, its description and the site image
