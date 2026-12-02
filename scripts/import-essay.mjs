#!/usr/bin/env node
// Turn an essay from long-game/posts/ into a draft essay on the site.
//
//   npm run import -- "<path>/The Long Game Started in 2010.md" [--date 2026-12-07]
//
// The draft gets `draft: true`. Read it with `DRAFTS=1 npm start`, then remove the flag to publish.

import { existsSync } from "node:fs";
import { readFile, readdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ESSAYS_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "src", "essays");

/** The first `# Heading`, and the body with that heading removed. Falls back to the file name. */
export function extractTitle(markdown, fallbackName) {
  const match = /^#[ \t]+(.+?)[ \t]*#*[ \t]*$/m.exec(markdown);
  if (!match) return { title: fallbackName, body: markdown };
  const body = markdown.slice(0, match.index) + markdown.slice(match.index + match[0].length);
  return { title: match[1].trim(), body };
}

/** Remove the `## Short posts` section and everything after it (drafts for X, not part of the essay). */
export function stripShortPosts(markdown) {
  const match = /^##[ \t]+Short posts[ \t]*$/im.exec(markdown);
  return match ? markdown.slice(0, match.index) : markdown;
}

/** The first paragraph as plain text, cut to `max` characters at a word boundary. */
export function makeDescription(markdown, max = 160) {
  const paragraph = markdown
    .split(/\r?\n\s*\r?\n/)
    .map((p) => p.trim())
    .find((p) => p && !/^(#|>|[-*+] |\d+\. |```|<)/.test(p));
  if (!paragraph) return "";
  const text = paragraph
    .replace(/!\[[^\]]*\]\([^)]*\)/g, "")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/[*_`]/g, "")
    .replace(/\s+/g, " ")
    .trim();
  if (text.length <= max) return text;
  const cut = text.slice(0, max - 1);
  const atSpace = cut.lastIndexOf(" ");
  return `${(atSpace > 40 ? cut.slice(0, atSpace) : cut).replace(/[\s,;:.-]+$/, "")}…`;
}

/** "The Long Game Started in 2010" -> "the-long-game-started-in-2010" */
export function slugify(text) {
  return text
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function today() {
  const d = new Date();
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

/** Always double-quote: a bare `2010` or `true` would otherwise not be read back as a string. */
function yamlString(value) {
  return JSON.stringify(value);
}

/** Build the draft essay file (name and content) from a posts file's markdown. */
export function buildDraft(markdown, { sourceName, date = today() }) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) throw new Error(`Date must be YYYY-MM-DD, got "${date}"`);
  const withoutShortPosts = stripShortPosts(markdown.replace(/^﻿/, ""));
  const { title, body } = extractTitle(withoutShortPosts, sourceName);
  const slug = slugify(title);
  if (!slug) throw new Error(`Couldn't make a URL slug from the title "${title}"`);
  const description = makeDescription(body);
  const content = [
    "---",
    `title: ${yamlString(title)}`,
    `date: ${date}`,
    `description: ${yamlString(description)}`,
    "draft: true",
    "---",
    "",
    body.trim(),
    "",
  ].join("\n");
  return { slug, fileName: `${date}-${slug}.md`, title, description, content };
}

/** Find an existing essay with this slug, whatever its date. */
export async function findExisting(slug, dir = ESSAYS_DIR) {
  const files = existsSync(dir) ? await readdir(dir) : [];
  return files.find((f) => f.replace(/^\d{4}-\d{2}-\d{2}-/, "").replace(/\.md$/, "") === slug);
}

export async function importEssay(sourcePath, { date, dir = ESSAYS_DIR } = {}) {
  const markdown = await readFile(sourcePath, "utf8");
  const draft = buildDraft(markdown, { sourceName: path.basename(sourcePath, path.extname(sourcePath)), date });
  const existing = await findExisting(draft.slug, dir);
  if (existing) {
    throw new Error(`An essay with this slug already exists: ${path.join(dir, existing)}. Nothing was written.`);
  }
  const target = path.join(dir, draft.fileName);
  await writeFile(target, draft.content, { flag: "wx" });
  return { ...draft, path: target };
}

function parseArgs(argv) {
  const args = { source: undefined, date: undefined };
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === "--date") args.date = argv[++i];
    else if (argv[i].startsWith("--date=")) args.date = argv[i].slice(7);
    else args.source = argv[i];
  }
  return args;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  const { source, date } = parseArgs(process.argv.slice(2));
  if (!source) {
    console.error('Usage: npm run import -- "<path to essay.md>" [--date YYYY-MM-DD]');
    process.exit(1);
  }
  try {
    const result = await importEssay(source, { date });
    console.log(`Draft written: ${path.relative(process.cwd(), result.path)}`);
    console.log(`  title:       ${result.title}`);
    console.log(`  description: ${result.description}`);
    console.log(`  url:         /essays/${result.slug}/`);
    console.log("");
    console.log("Next: read it with `DRAFTS=1 npm start`, then remove `draft: true` to publish.");
    console.log("Remember: anything pushed to GitHub is public, drafts included.");
  } catch (err) {
    console.error(err.message);
    process.exit(1);
  }
}
