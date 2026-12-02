import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { XMLParser, XMLValidator } from "fast-xml-parser";
import { buildSite } from "./helpers.mjs";

const SITE = "https://alwynvanwyk.co.za";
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

async function feed() {
  const xml = await site.read("feed.xml");
  assert.equal(XMLValidator.validate(xml), true, "feed is well-formed XML");
  return new XMLParser({ ignoreAttributes: false, attributeNamePrefix: "" }).parse(xml).feed;
}

test("feed has a title, id, updated date and author", async () => {
  const f = await feed();
  assert.ok(f.title);
  assert.equal(f.id, `${SITE}/`);
  assert.match(f.updated, /^\d{4}-\d{2}-\d{2}T/);
  assert.equal(f.author.name, "Alwyn van Wyk");
});

test("feed lists published essays newest first with full entries", async () => {
  const entries = [].concat((await feed()).entry);
  assert.deepEqual(entries.map((e) => e.title), ["Second Essay", "First Essay"]);
  for (const e of entries) {
    assert.match(e.link.href, /^https:\/\/alwynvanwyk\.co\.za\/essays\/[a-z-]+\/$/);
    assert.match(e.published, /^2026-12-\d{2}T/);
    assert.ok(e.summary);
    assert.ok(e.content["#text"].length > 10);
  }
});

test("feed rewrites relative links to absolute ones", async () => {
  const first = [].concat((await feed()).entry).find((e) => e.title === "First Essay");
  assert.ok(first.content["#text"].includes(`href="${SITE}/essays/second-essay/"`));
});

const pages = ["index.html", "essays/index.html", "essays/first-essay/index.html", "404.html"];

test("every page has title, description, canonical, feed link, Open Graph and Twitter tags", async () => {
  for (const p of pages) {
    const html = await site.read(p);
    assert.match(html, /<title>[^<]+<\/title>/, p);
    assert.match(html, /<meta name="description" content="[^"]+">/, p);
    assert.match(html, /<link rel="canonical" href="https:\/\/alwynvanwyk\.co\.za\/[^"]*">/, p);
    assert.match(html, /<link rel="alternate" type="application\/atom\+xml"[^>]+href="https:\/\/alwynvanwyk\.co\.za\/feed\.xml">/, p);
    for (const prop of ["og:title", "og:description", "og:url", "og:type"]) {
      assert.match(html, new RegExp(`<meta property="${prop}" content="[^"]+">`), `${p} ${prop}`);
    }
    assert.match(html, /<meta property="og:image" content="https:\/\/alwynvanwyk\.co\.za\/img\/og\.png">/, p);
    assert.match(html, /<meta name="twitter:card" content="summary_large_image">/, p);
  }
});

test("essay pages use the essay's own title, description and URL", async () => {
  const html = await site.read("essays/first-essay/index.html");
  assert.match(html, /<title>First Essay · Alwyn van Wyk<\/title>/);
  assert.match(html, /<meta name="description" content="The first test essay\.">/);
  assert.match(html, /<link rel="canonical" href="https:\/\/alwynvanwyk\.co\.za\/essays\/first-essay\/">/);
  assert.match(html, /<meta property="og:type" content="article">/);
});

test("the share image is copied to the site", () => {
  assert.ok(site.exists("img/og.png"));
});
