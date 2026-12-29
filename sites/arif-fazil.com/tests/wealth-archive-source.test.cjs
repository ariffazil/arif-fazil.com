const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const {
  INDEX_PATH,
  SITE_ROOT,
  buildArchiveIndex,
  loadArchiveEntries,
  renderArchiveIndex,
} = require("../scripts/generate-wealth-archive-index.cjs");

const LATEST_PATH = path.join(SITE_ROOT, "public/data/wealth/latest.json");
const ARCHIVE_DIR = path.join(SITE_ROOT, "public/data/wealth/archive");

test("archive_index exactly matches source archive filenames", () => {
  const entries = loadArchiveEntries();
  const expected = buildArchiveIndex(entries);
  const actual = JSON.parse(fs.readFileSync(INDEX_PATH, "utf8"));

  assert.deepEqual(actual, expected);
  assert.deepEqual(
    actual.briefings,
    [...actual.briefings].sort((a, b) => b.localeCompare(a)),
    "briefings must be newest first",
  );
});

test("archive_index render is byte-stable", () => {
  const expected = renderArchiveIndex(buildArchiveIndex(loadArchiveEntries()));
  assert.equal(fs.readFileSync(INDEX_PATH, "utf8"), expected);
});

test("latest.json is valid and matches archive when same-date archive exists", () => {
  const [newest] = loadArchiveEntries();
  const latest = JSON.parse(fs.readFileSync(LATEST_PATH, "utf8"));
  const latestDate = latest && latest.meta && latest.meta.date;
  assert.match(String(latestDate || ""), /^\d{4}-\d{2}-\d{2}$/, "latest.json must have ISO meta.date");
  assert.ok(
    latestDate >= newest.date,
    `latest.json date (${latestDate}) must not be older than newest archived briefing (${newest.date})`,
  );
  const sameDateArchive = path.join(ARCHIVE_DIR, `${latestDate}.json`);
  if (fs.existsSync(sameDateArchive)) {
    assert.deepEqual(latest, JSON.parse(fs.readFileSync(sameDateArchive, "utf8")));
  }
});
