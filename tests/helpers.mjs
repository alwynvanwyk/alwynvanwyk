// Builds the real site templates against fixture essays in a temporary folder.
import { cp, mkdir, mkdtemp, readFile, readdir, rm, writeFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import Eleventy from "@11ty/eleventy";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
export const fixtures = path.join(root, "tests", "fixtures");

/**
 * @param {object} opts
 * @param {string[]} [opts.essays] fixture essay paths (relative to tests/fixtures) to use instead of the real ones
 * @param {Record<string, string>} [opts.generated] extra essays as { fileName: content }
 * @param {object} [opts.site] overrides merged into src/_data/site.json
 * @param {string} [opts.learningFeed] address of a learning journal feed; empty means none, so tests stay offline
 * @returns {Promise<{ out: string, read: (p: string) => Promise<string>, exists: (p: string) => boolean, files: () => Promise<string[]>, cleanup: () => Promise<void> }>}
 */
export async function buildSite({ essays = [], generated = {}, site, learningFeed = "" } = {}) {
  // Eleventy only finds folder data files (essays.11tydata.js) for input inside the project,
  // so each test build gets a git-ignored folder under .test-build/, passed as relative paths.
  await mkdir(path.join(root, ".test-build"), { recursive: true });
  const work = await mkdtemp(path.join(root, ".test-build", "run-"));
  const input = path.relative(root, path.join(work, "src"));
  const out = path.join(work, "_site");
  await cp(path.join(root, "src"), input, { recursive: true });

  // Replace the real essays with the fixtures, keeping the folder's settings file.
  const essayDir = path.join(input, "essays");
  for (const f of await readdir(essayDir)) {
    if (f.endsWith(".md")) await rm(path.join(essayDir, f));
  }
  for (const e of essays) await cp(path.join(fixtures, e), path.join(essayDir, path.basename(e)));
  for (const [name, content] of Object.entries(generated)) await writeFile(path.join(essayDir, name), content);

  if (site) {
    const sitePath = path.join(input, "_data", "site.json");
    const current = JSON.parse(await readFile(sitePath, "utf8"));
    await writeFile(sitePath, JSON.stringify({ ...current, ...site }));
  }

  process.env.LEARNING_FEED = learningFeed;
  process.env.SITE_INPUT = input;
  process.env.SITE_OUTPUT = path.relative(root, out);
  const elev = new Eleventy(input, path.relative(root, out), {
    configPath: path.join(root, "eleventy.config.js"),
    quietMode: true,
  });
  try {
    await elev.write();
  } catch (err) {
    await rm(work, { recursive: true, force: true });
    throw err;
  } finally {
    delete process.env.LEARNING_FEED;
    delete process.env.SITE_INPUT;
    delete process.env.SITE_OUTPUT;
  }

  return {
    out,
    read: (p) => readFile(path.join(out, p), "utf8"),
    exists: (p) => existsSync(path.join(out, p)),
    files: async () => (await readdir(out, { recursive: true })).map(String),
    cleanup: () => rm(work, { recursive: true, force: true }),
  };
}

export function essay(title, date, { draft = false, description = `About ${title}.` } = {}) {
  return `---\ntitle: ${title}\ndate: ${date}\ndescription: ${description}\n${draft ? "draft: true\n" : ""}---\nBody of ${title}.\n`;
}
