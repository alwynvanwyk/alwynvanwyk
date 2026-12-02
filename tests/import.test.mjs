import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, readFile, readdir, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import {
  buildDraft,
  extractTitle,
  importEssay,
  makeDescription,
  slugify,
  stripShortPosts,
} from "../scripts/import-essay.mjs";

const source = `# The Long Game Started in 2010

In 2010, I was diagnosed with skin cancer.

A melanoma had appeared on my back.

## If I only had a few months

Until something like that happens, mortality is mostly theoretical.

## Short posts

- [ ] Mortality is mostly theoretical until it isn't.
- [x] One line already posted.
`;

test("title comes from the first H1, which is removed from the body", () => {
  const { title, body } = extractTitle(source, "fallback");
  assert.equal(title, "The Long Game Started in 2010");
  assert.doesNotMatch(body, /^# /m);
  assert.match(body.trim(), /^In 2010/);
});

test("title falls back to the file name when there is no H1", () => {
  const { title, body } = extractTitle("Just text.\n\n## A section\n", "My Untitled Essay");
  assert.equal(title, "My Untitled Essay");
  assert.equal(body, "Just text.\n\n## A section\n");
});

test("the Short posts section and everything after it is removed", () => {
  const out = stripShortPosts(source);
  assert.doesNotMatch(out, /Short posts/);
  assert.doesNotMatch(out, /\[ \]|\[x\]/);
  assert.match(out, /## If I only had a few months/);
});

test("an essay without Short posts keeps every section", () => {
  const text = "# T\n\nA.\n\n## One\n\nB.\n\n## Two\n\nC.\n";
  assert.equal(stripShortPosts(text), text);
});

test("description is the first paragraph", () => {
  assert.equal(makeDescription(extractTitle(source, "x").body), "In 2010, I was diagnosed with skin cancer.");
});

test("a long description is cut to 160 characters at a word boundary", () => {
  const long = Array.from({ length: 60 }, (_, i) => `word${i}`).join(" ");
  const d = makeDescription(long);
  assert.ok(d.length <= 160, `length ${d.length}`);
  assert.ok(d.endsWith("…"));
  assert.match(d, /word\d+…$/, "cut between words");
});

test("description drops markdown link and emphasis syntax", () => {
  assert.equal(makeDescription("A *bold* [link](https://x.y) here."), "A bold link here.");
});

test("slugify", () => {
  assert.equal(slugify("The Long Game Started in 2010"), "the-long-game-started-in-2010");
  assert.equal(slugify("Chloé & Liam’s day"), "chloe-and-liams-day");
});

test("draft has frontmatter with draft: true, the given date and the slug in its file name", () => {
  const d = buildDraft(source, { sourceName: "x", date: "2026-12-07" });
  assert.equal(d.fileName, "2026-12-07-the-long-game-started-in-2010.md");
  assert.match(d.content, /^---\ntitle: "The Long Game Started in 2010"\ndate: 2026-12-07\n/);
  assert.match(d.content, /\ndescription: "In 2010, I was diagnosed with skin cancer\."\n/);
  assert.match(d.content, /\ndraft: true\n---\n/);
  assert.doesNotMatch(d.content, /Short posts/);
});

test("a bad date is refused", () => {
  assert.throws(() => buildDraft(source, { sourceName: "x", date: "7 Dec" }), /YYYY-MM-DD/);
});

test("importing writes a draft file, and importing again never overwrites", async () => {
  const dir = await mkdtemp(path.join(tmpdir(), "import-test-"));
  try {
    const src = path.join(dir, "The Long Game Started in 2010.md");
    await writeFile(src, source);
    const essays = path.join(dir, "essays");
    await (await import("node:fs/promises")).mkdir(essays);

    const result = await importEssay(src, { date: "2026-12-07", dir: essays });
    assert.equal(path.basename(result.path), "2026-12-07-the-long-game-started-in-2010.md");
    const written = await readFile(result.path, "utf8");
    assert.match(written, /draft: true/);

    await assert.rejects(importEssay(src, { date: "2026-12-08", dir: essays }), (err) => {
      assert.match(err.message, /already exists/);
      assert.match(err.message, /2026-12-07-the-long-game-started-in-2010\.md/);
      return true;
    });
    assert.deepEqual(await readdir(essays), ["2026-12-07-the-long-game-started-in-2010.md"]);
    assert.equal(await readFile(result.path, "utf8"), written, "existing file unchanged");
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});
