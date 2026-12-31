// The newest note from the learning journal's Atom feed, read each time the site is built.
// Without a journal, or when its feed can't be read, this is null and the home page leaves the note out.
import { readFile } from "node:fs/promises";
import { XMLParser } from "fast-xml-parser";

export default async function () {
  const site = JSON.parse(await readFile(new URL("./site.json", import.meta.url), "utf8"));
  if (!site.learning) return null;
  // Tests set LEARNING_FEED so they never depend on the live journal.
  const feedUrl = process.env.LEARNING_FEED ?? new URL("feed.xml", site.learning).href;
  if (!feedUrl) return null;
  try {
    const response = await fetch(feedUrl, { signal: AbortSignal.timeout(10_000) });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const parser = new XMLParser({
      ignoreAttributes: false,
      parseTagValue: false,
      isArray: (name) => name === "entry" || name === "link",
    });
    const notes = (parser.parse(await response.text()).feed?.entry ?? []).map((entry) => ({
      title: String(entry.title?.["#text"] ?? entry.title),
      url: new URL((entry.link.find((l) => (l["@_rel"] ?? "alternate") === "alternate") ?? entry.link[0])["@_href"], site.learning).href,
      date: new Date(entry.published ?? entry.updated),
    }));
    return notes.sort((a, b) => b.date - a.date)[0] ?? null;
  } catch (error) {
    console.warn(`Learning note left out: could not read ${feedUrl.slice(0, 80)} (${error.message})`);
    return null;
  }
}
