#!/usr/bin/env node
// Write dist/release.json after the site build.
// Public fields only: schema, source commit, entry asset name, asset digest.
// No host, no filesystem path, no deploy script name.

import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const siteRoot = join(dirname(fileURLToPath(import.meta.url)), "..");
const dist = join(siteRoot, "dist");
const html = readFileSync(join(dist, "index.html"), "utf8");
const match = html.match(/assets\/index-[A-Za-z0-9_-]+\.js/);
if (!match) {
  console.error("emit-release: index.html has no entry asset");
  process.exit(1);
}
const asset = match[0];
const bytes = readFileSync(join(dist, asset));
const asset_sha256 = createHash("sha256").update(bytes).digest("hex");

let source = "UNKNOWN";
try {
  const sha = execFileSync("git", ["rev-parse", "HEAD"], {
    cwd: siteRoot,
    encoding: "utf8",
  }).trim();
  if (/^[0-9a-f]{40}$/.test(sha)) source = sha;
} catch {
  source = "UNKNOWN";
}

const doc = {
  schema: "site-release/v1",
  source,
  asset,
  asset_sha256,
};
writeFileSync(join(dist, "release.json"), `${JSON.stringify(doc)}\n`);
process.stdout.write(`${JSON.stringify(doc)}\n`);
