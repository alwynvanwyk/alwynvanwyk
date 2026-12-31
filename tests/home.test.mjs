import { test } from "node:test";
import assert from "node:assert/strict";
import { buildSite, essay } from "./helpers.mjs";

const seven = Object.fromEntries(
  [1, 2, 3, 4, 5, 6, 7].map((n) => [`2026-12-0${n}-essay-${n}.md`, essay(`Essay ${n}`, `2026-12-0${n}`)]),
);

test("home greets the visitor and shows the bio", async () => {
  const site = await buildSite();
  try {
    const html = await site.read("index.html");
    assert.match(html, /<h1>Hi, I’m Alwyn\.<\/h1>/);
    assert.match(html, /do right by people and the planet/);
    assert.match(html, /<em>Tomorrow Takes Work<\/em>/, "bio markdown is rendered");
  } finally {
    await site.cleanup();
  }
});

test("home offers the ways in, and leaves them out when there are none", async () => {
  const waysIn = [{ label: "Say hello", url: "https://example.org/hello", text: "any time." }];
  for (const ways of [waysIn, []]) {
    const site = await buildSite({ site: { waysIn: ways } });
    try {
      const html = await site.read("index.html");
      if (ways.length) assert.ok(html.includes('<a href="https://example.org/hello">Say hello</a> any time.'));
      else assert.doesNotMatch(html, /ways-in/);
    } finally {
      await site.cleanup();
    }
  }
});

test("home lists the five newest essays and links to the archive", async () => {
  const site = await buildSite({ generated: seven });
  try {
    const html = await site.read("index.html");
    for (const n of [7, 6, 5, 4, 3]) assert.match(html, new RegExp(`Essay ${n}<`));
    for (const n of [2, 1]) assert.doesNotMatch(html, new RegExp(`Essay ${n}<`));
    assert.match(html, /<p>About Essay 7\.<\/p>/, "each essay has its description");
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
  const substack = "https://example.substack.com/";
  const site = await buildSite({ essays: ["essays/2026-12-07-first-essay.md"], site: { substack } });
  try {
    for (const page of ["index.html", "essays/first-essay/index.html"]) {
      const html = await site.read(page);
      assert.match(html, /Subscribe by email/, page);
      assert.ok(html.includes('href="https://example.substack.com/subscribe"'), page);
      assert.ok(html.includes('<iframe src="https://example.substack.com/embed"'), page);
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

test("home shows the newest learning note", async () => {
  const entry = (n, title) =>
    `<entry><title>${title}</title><link href="https://learning.example.org/${n}.html"/><updated>2026-12-${n}T00:00:00Z</updated></entry>`;
  const feed = `<feed xmlns="http://www.w3.org/2005/Atom">${entry(10, "Older")}${entry(30, "Using &amp;&amp;")}</feed>`;
  const site = await buildSite({
    essays: ["essays/2026-12-07-first-essay.md"],
    learningFeed: `data:application/xml,${encodeURIComponent(feed)}`,
  });
  try {
    const html = await site.read("index.html");
    assert.ok(html.includes('<a href="https://learning.example.org/30.html">Using &amp;&amp;</a>'));
    assert.match(html, /30 December 2026/);
    assert.doesNotMatch(html, /Older/);
  } finally {
    await site.cleanup();
  }
});

test("the site still builds without a note when the journal can't be read", async () => {
  const site = await buildSite({
    essays: ["essays/2026-12-07-first-essay.md"],
    learningFeed: "http://127.0.0.1:1/feed.xml",
  });
  try {
    const html = await site.read("index.html");
    assert.match(html, /First/i);
    assert.doesNotMatch(html, /Latest learning note/);
  } finally {
    await site.cleanup();
  }
});

test("every page header links to Flourish Commons", async () => {
  const site = await buildSite({ essays: ["essays/2026-12-07-first-essay.md"] });
  try {
    for (const page of ["index.html", "essays/first-essay/index.html"]) {
      assert.ok((await site.read(page)).includes('I steward <a href="https://flourishcommons.africa/">Flourish Commons</a>'), page);
    }
  } finally {
    await site.cleanup();
  }
});

test("the About page is linked from the header, and shows a photo only when one is set", async () => {
  const photo = { src: "/img/me.jpg", alt: "Alwyn van Wyk", width: 960, height: 960 };
  for (const p of [photo, { ...photo, src: "" }]) {
    const site = await buildSite({ site: { photo: p } });
    try {
      assert.match(await site.read("index.html"), /<nav[^>]*>\s*<a href="\/about\/">About<\/a>/);
      const about = await site.read("about/index.html");
      assert.match(about, /<h2>What it will take<\/h2>/, "markdown is rendered");
      if (p.src) assert.match(about, /<img class="portrait" src="\/img\/me\.jpg" alt="Alwyn van Wyk"/);
      else assert.doesNotMatch(about, /<img/);
    } finally {
      await site.cleanup();
    }
  }
});
