import { test } from "node:test";
import assert from "node:assert/strict";
import { buildSite, essay } from "./helpers.mjs";

const seven = Object.fromEntries(
  [1, 2, 3, 4, 5, 6, 7].map((n) => [`2026-12-0${n}-essay-${n}.md`, essay(`Essay ${n}`, `2026-12-0${n}`)]),
);

test("home shows the name and the bio", async () => {
  const site = await buildSite();
  try {
    const html = await site.read("index.html");
    assert.match(html, /<h1 class="visually-hidden">Alwyn van Wyk<\/h1>/);
    assert.match(html, /do right by people and the planet/);
    assert.match(html, /<em>The Long Game<\/em>/, "bio markdown is rendered");
  } finally {
    await site.cleanup();
  }
});

test("home lists the five newest essays and links to the archive", async () => {
  const site = await buildSite({ generated: seven });
  try {
    const html = await site.read("index.html");
    for (const n of [7, 6, 5, 4, 3]) assert.match(html, new RegExp(`Essay ${n}<`));
    for (const n of [2, 1]) assert.doesNotMatch(html, new RegExp(`Essay ${n}<`));
    assert.ok(html.indexOf("Essay 7<") < html.indexOf("Essay 3<"), "newest first");
    assert.match(html, /href="\/essays\/"/);
  } finally {
    await site.cleanup();
  }
});

test("home with no essays shows the bio and no empty list", async () => {
  const site = await buildSite();
  try {
    const html = await site.read("index.html");
    assert.doesNotMatch(html, /Latest essays/);
    assert.doesNotMatch(html, /<ol/);
  } finally {
    await site.cleanup();
  }
});

test("home links to the feed, LinkedIn, X and GitHub", async () => {
  const site = await buildSite();
  try {
    const html = await site.read("index.html");
    assert.match(html, /href="\/feed\.xml"/);
    assert.match(html, /href="https:\/\/www\.linkedin\.com\/in\/[^"]+"/);
    assert.match(html, /href="https:\/\/x\.com\/alwynvanwyk"/);
    assert.match(html, /href="https:\/\/github\.com\/alwynvanwyk"/);
  } finally {
    await site.cleanup();
  }
});

test("no subscribe link while Substack is not set up", async () => {
  const site = await buildSite({ essays: ["essays/2026-12-07-first-essay.md"], site: { substack: "" } });
  try {
    for (const page of ["index.html", "essays/first-essay/index.html"]) {
      assert.doesNotMatch(await site.read(page), /Subscribe|<iframe/, page);
    }
  } finally {
    await site.cleanup();
  }
});

test("home and essay pages show the Substack sign-up form and link once it is set", async () => {
  const substack = "https://thelonggame.substack.com/";
  const site = await buildSite({ essays: ["essays/2026-12-07-first-essay.md"], site: { substack } });
  try {
    for (const page of ["index.html", "essays/first-essay/index.html"]) {
      const html = await site.read(page);
      assert.match(html, /Subscribe by email/, page);
      assert.ok(html.includes('href="https://thelonggame.substack.com/subscribe"'), page);
      assert.ok(html.includes('<iframe src="https://thelonggame.substack.com/embed"'), page);
    }
  } finally {
    await site.cleanup();
  }
});

test("the header links to the learning journal only when it is set", async () => {
  for (const learning of ["https://learning.example.org/", ""]) {
    const site = await buildSite({ site: { learning } });
    try {
      const html = await site.read("index.html");
      if (learning) assert.ok(html.includes(`<a href="${learning}">Learning</a>`));
      else assert.doesNotMatch(html, />Learning</);
    } finally {
      await site.cleanup();
    }
  }
});
