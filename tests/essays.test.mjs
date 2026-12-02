import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { buildSite } from "./helpers.mjs";

let site;
before(async () => {
  site = await buildSite({
    essays: [
      "essays/2026-12-07-first-essay.md",
      "essays/2026-12-14-second-essay.md",
      "essays/2026-12-20-secret-draft.md",
    ],
  });
});
after(() => site?.cleanup());

test("each published essay gets a page at /essays/<slug>/", () => {
  assert.ok(site.exists("essays/first-essay/index.html"));
  assert.ok(site.exists("essays/second-essay/index.html"));
});

test("essay page shows title, readable date, body and a link home", async () => {
  const html = await site.read("essays/first-essay/index.html");
  assert.match(html, /<h1>First Essay<\/h1>/);
  assert.match(html, /7 December 2026/);
  assert.match(html, /<h2[^>]*>A section<\/h2>/);
  assert.match(html, /href="\/"/);
});

test("a draft leaves no trace anywhere in the built site", async () => {
  assert.ok(!site.exists("essays/secret-draft/index.html"));
  for (const file of await site.files()) {
    if (!/\.(html|xml)$/.test(file)) continue;
    const text = await readFile(path.join(site.out, file), "utf8");
    assert.ok(!text.includes("Secret Draft"), `draft title found in ${file}`);
    assert.ok(!text.includes("SECRET-DRAFT-BODY"), `draft body found in ${file}`);
    assert.ok(!text.includes("secret-draft"), `draft link found in ${file}`);
  }
});

test("the archive lists published essays newest first with descriptions", async () => {
  const html = await site.read("essays/index.html");
  const second = html.indexOf("Second Essay");
  const first = html.indexOf("First Essay");
  assert.ok(second > -1 && first > -1, "both essays listed");
  assert.ok(second < first, "newest first");
  assert.match(html, /The first test essay\./);
});

test("a 404 page links home and to the archive", async () => {
  const html = await site.read("404.html");
  assert.match(html, /href="\/"/);
  assert.match(html, /href="\/essays\/"/);
});

test("README.md and openspec/ are never published", async () => {
  const files = await site.files();
  assert.ok(!files.some((f) => /readme/i.test(f)));
  assert.ok(!files.some((f) => f.startsWith("openspec")));
});

test("an essay without a date fails the build and names the file", async () => {
  await assert.rejects(
    buildSite({ essays: ["broken/2026-12-01-no-date.md"] }),
    (err) => {
      const text = [err.message, err.originalError?.message, err.cause?.message, String(err.stack)].join("\n");
      assert.match(text, /no-date\.md/);
      assert.match(text, /date/);
      return true;
    },
  );
});
