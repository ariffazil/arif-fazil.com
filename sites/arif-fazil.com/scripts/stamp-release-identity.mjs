#!/usr/bin/env node
/**
 * stamp-release-identity.mjs — last postbuild step for the flagship shell.
 *
 * Failure class (site audit, 2026-12-10): the shell served on 2026-12-07 was
 * produced by a bare `npm run build` from a dirty checkout. No deploy receipt,
 * no build-info.json, no marker — nothing that was served named its own release,
 * so the live source SHA could not be established from outside the host.
 *
 * Contract (dist/index.html, idempotent — a re-run replaces the previous stamp):
 *   <meta name="arif-release" content="commit=<40hex|unknown>;dirty=<true|false|unknown>;scope=shell[;dirty_count=N][;tree_dirty=N]">
 *   <meta name="arif-assets"  content="/assets/x.js=sha256:<hex> /assets/y.css=sha256:<hex>">
 *
 * Exit 0 stamped · 1 refused (no shell, no </head>, no entry script, or a file
 * the shell references is missing from dist).
 *
 * It never invents a commit: when git cannot vouch for the tree it says
 * `unknown`, and the external check (scripts/verify-release-identity.py) reads
 * that as UNKNOWN — never as a pass.
 *
 * `dirty` is judged on the inputs of the stamped artifacts only (SHELL_INPUTS):
 * the shell and its hashed bundle are what the marker vouches for. Pages and
 * data under public/ are copied, not compiled, and prebuild regenerates several
 * tracked files there on every run; those are counted in `tree_dirty` and
 * reported, not hidden, but they do not make the shell an unknown build.
 *
 * It emits only a public commit id and digests of public files: no hostname, no
 * filesystem path, no credential, no configuration.
 */
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const SITE = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const REPO = resolve(SITE, '..', '..');
const MAX_ASSETS = 24;

function arg(name, fallback) {
  const argv = process.argv.slice(2);
  const i = argv.indexOf(name);
  return i !== -1 && argv[i + 1] !== undefined ? argv[i + 1] : fallback;
}

const DIST = resolve(arg('--dist', process.env.ARIF_BUILD_DIST || resolve(SITE, 'dist')));

function git(args, cwd) {
  try {
    return execFileSync('git', args, { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
  } catch {
    return null;
  }
}

const SHELL_INPUTS = [
  'index.html',
  'src',
  'package.json',
  'package-lock.json',
  'pnpm-lock.yaml',
  'patches',
  'scripts',
  ':(glob)*.config.*',
  ':(glob)tsconfig*.json',
];

function gitStatus(pathspec) {
  const out = git(['status', '--porcelain', '--', ...pathspec], SITE);
  return out === null ? null : out === '' ? [] : out.split('\n');
}

function sourceIdentity() {
  // 1. A caller that materialised an exact commit (deploy-site.sh, CI) may name it.
  let commit = (process.env.ARIF_BUILD_COMMIT || arg('--commit', '')).trim().toLowerCase();
  let dirty = (process.env.ARIF_BUILD_DIRTY || arg('--dirty', '')).trim().toLowerCase();
  let dirtyCount = null;
  let treeDirty = null;
  // 2. Otherwise ask git — and trust the answer only when this tree IS the repo.
  const top = git(['rev-parse', '--show-toplevel'], SITE);
  const head = top && resolve(top) === REPO ? git(['rev-parse', 'HEAD'], REPO) : null;
  if (!commit) commit = head || '';
  if (!/^[0-9a-f]{40}$/.test(commit)) commit = '';
  if (dirty !== 'true' && dirty !== 'false') {
    if (!commit || commit !== head) {
      dirty = 'unknown';
    } else {
      const scoped = gitStatus(SHELL_INPUTS);
      if (scoped === null) {
        dirty = 'unknown';
      } else {
        dirty = scoped.length ? 'true' : 'false';
        dirtyCount = scoped.length;
        const all = gitStatus(['.', ':(exclude)dist']);
        treeDirty = all === null ? null : all.length;
      }
    }
  }
  return { commit, dirty, dirtyCount, treeDirty };
}

function refuse(message) {
  console.error(`release-identity: ${message} — shell left unstamped`);
  process.exit(1);
}

const shell = resolve(DIST, 'index.html');
let html;
try {
  html = readFileSync(shell, 'utf8');
} catch {
  refuse(`no dist/index.html (dist=${DIST})`);
}
if (!html.includes('</head>')) refuse('dist/index.html has no </head>');

const body = html.replace(/<meta\s+name="arif-(?:release|assets)"\s+content="[^"]*"\s*\/?>\n?/g, '');
const referenced = [...new Set([...body.matchAll(/(?:src|href)="(\/assets\/[^"?#]+\.(?:js|css))"/g)].map((m) => m[1]))];
if (!referenced.some((a) => a.endsWith('.js'))) refuse('shell references no /assets/*.js entry');

const listed = [];
for (const assetPath of referenced.slice(0, MAX_ASSETS)) {
  if (assetPath.split('/').includes('..')) refuse(`asset path escapes dist: ${assetPath}`);
  let digest;
  try {
    digest = createHash('sha256').update(readFileSync(resolve(DIST, `.${assetPath}`))).digest('hex');
  } catch {
    refuse(`${assetPath} is referenced by the shell but missing from dist`);
  }
  listed.push(`${assetPath}=sha256:${digest}`);
}

const { commit, dirty, dirtyCount, treeDirty } = sourceIdentity();
const release = [`commit=${commit || 'unknown'}`, `dirty=${dirty}`, 'scope=shell'];
if (dirty === 'true' && dirtyCount !== null) release.push(`dirty_count=${dirtyCount}`);
if (treeDirty !== null) release.push(`tree_dirty=${treeDirty}`);
const stamp = `<meta name="arif-release" content="${release.join(';')}">\n<meta name="arif-assets" content="${listed.join(' ')}">\n`;
const out = body.replace('</head>', `${stamp}</head>`);

if (out === html) {
  console.log('release-identity: already stamped, unchanged');
} else {
  writeFileSync(shell, out);
}
console.log(JSON.stringify({ stamped: true, commit: commit || null, dirty, tree_dirty: treeDirty, assets: listed.length, shell_bytes: out.length }));
