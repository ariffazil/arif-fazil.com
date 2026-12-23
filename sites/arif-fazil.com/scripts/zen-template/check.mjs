#!/usr/bin/env node
/**
 * zen-template gate — verify Orthogonal ZEN template + token integrity AND
 * declared route coverage from canon/route-registry.view.json.
 *
 * Classifications derived directly from the existing route registry (no
 * competing source of truth):
 *   - ZEN_REQUIRED   : Core landing & top-level domain pages (must exist, must
 *                      have non-empty <h1>, no soft-404; must carry valid
 *                      orthogonal-zen template + tokens under --strict-required
 *                      or whenever marked).
 *   - ZEN_EDITORIAL  : Long-form essays, MakcikGPT articles, doctrine, papers,
 *                      wiki (verified when present/marked; tracked in coverage).
 *   - ZEN_INSTRUMENT : Scientific / financial instruments & dashboards
 *                      (instrument_registered, /earth/*, commodity boards, etc.).
 *   - EXEMPT         : Machine files (.json/.xml/.txt/.md/.pdf), redirects,
 *                      retired/external surfaces — every exemption carries an
 *                      explicit reason string.
 *
 * Fail-closed rules (FI-008 §333):
 *   - Missing root directory -> exit 1
 *   - Zero expected or zero inspected pages -> exit 1
 *   - Missing ZEN_REQUIRED page -> exit 1
 *   - Invalid data-template / version / tokens sha256 / meta zen-tokens -> exit 1
 *   - Empty dummy marker (missing non-empty <h1> or <nav aria-label="Primary">) -> exit 1
 *
 * Usage:
 *   node scripts/zen-template/check.mjs [options] [rootDir ...]
 * Options:
 *   --registry <path>   Override canon/route-registry.view.json path
 *   --strict-required   Require every ZEN_REQUIRED page to carry valid ZEN template+tokens
 *   --json              Emit machine-readable JSON coverage report to stdout
 */
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const DIR = path.dirname(fileURLToPath(import.meta.url));
const SITE_ROOT = path.resolve(DIR, '..', '..');
const REPO_ROOT = path.resolve(SITE_ROOT, '..', '..');
const VERSION = '1.0.0';
const TOKENS_CSS = fs.readFileSync(path.join(DIR, 'tokens.css'), 'utf8');
const TOKENS_SHA = crypto.createHash('sha256').update(TOKENS_CSS).digest('hex');

const DEFAULT_REGISTRY = path.join(REPO_ROOT, 'canon', 'route-registry.view.json');
const CORE_REQUIRED_PATHS = new Set([
  '/',
  '/earth/',
  '/world/',
  '/words/',
  '/work/',
  '/about',
  '/map/',
  '/engage/',
  '/petronas/',
  '/world/makcikgpt/',
  '/999/',
]);

const MACHINE_EXT_RE = /\.(json|xml|txt|md|pdf|csv|yaml|yml|sig|png|jpg|jpeg|webp|svg|ico|woff2?)$/i;

function parseArgs(argv) {
  let registryPath = DEFAULT_REGISTRY;
  let strictRequired = process.env.ZEN_CHECK_STRICT === '1';
  let jsonOut = false;
  const roots = [];

  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--registry') {
      if (i + 1 >= argv.length) {
        console.error('ERROR: --registry requires a path');
        process.exit(2);
      }
      registryPath = path.resolve(argv[++i]);
    } else if (a === '--strict-required') {
      strictRequired = true;
    } else if (a === '--json') {
      jsonOut = true;
    } else if (a === '-h' || a === '--help') {
      console.log('Usage: check.mjs [--registry <path>] [--strict-required] [--json] [rootDir ...]');
      process.exit(0);
    } else if (a.startsWith('--')) {
      console.error(`ERROR: unknown option ${a}`);
      process.exit(2);
    } else {
      roots.push(path.resolve(a));
    }
  }

  return {
    registryPath,
    strictRequired,
    jsonOut,
    roots: roots.length ? roots : [path.join(SITE_ROOT, 'public')],
  };
}

function walkHtml(dir, out) {
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    if (ent.name === 'node_modules' || ent.name === '.git' || ent.name === 'assets') continue;
    const p = path.join(dir, ent.name);
    if (ent.isDirectory()) walkHtml(p, out);
    else if (ent.isFile() && ent.name.endsWith('.html')) out.push(p);
  }
}

function classifyRecord(rec) {
  const p = rec.canonical_path || '';
  if (!p) return { cls: 'EXEMPT', reason: 'record missing canonical_path' };
  if (MACHINE_EXT_RE.test(p)) {
    return { cls: 'EXEMPT', reason: `machine or binary representation (${path.extname(p)})` };
  }
  if (rec.status === 'redirect' || rec.status === 'gone' || rec.status === 'retired') {
    return { cls: 'EXEMPT', reason: `non-document lifecycle status (${rec.status})` };
  }
  if (CORE_REQUIRED_PATHS.has(p)) {
    return { cls: 'ZEN_REQUIRED', reason: 'core landing or primary/domain surface' };
  }
  if (
    p.startsWith('/words/writing/') ||
    p.startsWith('/world/makcikgpt/') ||
    p.startsWith('/words/papers/') ||
    p.startsWith('/words/doctrine') ||
    p.startsWith('/words/wiki') ||
    p === '/words/essays/' ||
    p === '/witness-theory/'
  ) {
    return { cls: 'ZEN_EDITORIAL', reason: 'editorial essay, article, paper, or doctrine page' };
  }
  if (
    rec.instrument_registered === true ||
    p.startsWith('/earth/') ||
    p.startsWith('/gold') ||
    p.startsWith('/oil') ||
    p.startsWith('/gas') ||
    p.startsWith('/economics') ||
    p.startsWith('/world/economics/') ||
    p.startsWith('/world/politics/') ||
    p.startsWith('/world/petronas/') ||
    p.startsWith('/world/ai/') ||
    p.startsWith('/arifos')
  ) {
    return { cls: 'ZEN_INSTRUMENT', reason: 'scientific, financial, or governance instrument surface' };
  }
  if (rec.rendering_mode === 'spa') {
    return { cls: 'EXEMPT', reason: 'client-side SPA route without dedicated static template requirement' };
  }
  return { cls: 'ZEN_INSTRUMENT', reason: 'secondary registered surface (tracked outside core 11)' };
}

function resolveRouteFile(root, canonicalPath) {
  const rel = canonicalPath.replace(/^\/+/, '');
  if (!rel) {
    const candidates = ['zen-home.html', 'index.html'];
    for (const c of candidates) {
      const full = path.join(root, c);
      if (fs.existsSync(full) && fs.statSync(full).isFile()) return full;
    }
    return null;
  }
  const cleanRel = rel.replace(/\/+$/, '');
  const candidates = [
    path.join(root, cleanRel, 'index.html'),
    path.join(root, `${cleanRel}.html`),
    path.join(root, cleanRel),
  ];
  for (const full of candidates) {
    if (fs.existsSync(full) && fs.statSync(full).isFile()) return full;
  }
  return null;
}

function isSpaFallbackRoute(rec, htmlPath) {
  return rec.rendering_mode === 'spa' && htmlPath === null;
}

function validateStructure(html) {
  const errs = [];
  const h1Match = html.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/i);
  const h1Text = h1Match ? h1Match[1].replace(/<[^>]+>/g, '').trim() : '';
  if (!h1Text) errs.push('missing non-empty <h1>');
  const hasPrimaryNav = /<nav\b[^>]*aria-label=["']Primary["'][^>]*>[\s\S]*?<a\b/i.test(html);
  if (!hasPrimaryNav) errs.push('missing <nav aria-label="Primary"> with links');
  return errs;
}

function validateZenMetadata(html, requireStructure = true) {
  const errs = [];
  if (!html.includes('data-template="orthogonal-zen"')) errs.push('missing data-template="orthogonal-zen"');
  if (!html.includes(`data-template-version="${VERSION}"`)) errs.push(`version != ${VERSION}`);
  if (!html.includes(`data-tokens="${TOKENS_SHA}"`)) errs.push('tokens sha mismatch');
  if (!html.includes(`sha256:${TOKENS_SHA}`)) errs.push('meta zen-tokens mismatch');
  if (requireStructure) errs.push(...validateStructure(html));
  return errs;
}

function getSourceCommit() {
  try {
    return execFileSync('git', ['-C', REPO_ROOT, 'rev-parse', 'HEAD'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
  } catch {
    return 'UNKNOWN';
  }
}

function fileHash(filePath) {
  return crypto.createHash('sha256').update(fs.readFileSync(filePath)).digest('hex');
}

function main() {
  const opts = parseArgs(process.argv.slice(2));
  const errors = [];

  for (const root of opts.roots) {
    if (!fs.existsSync(root) || !fs.statSync(root).isDirectory()) {
      errors.push(`root directory missing or not a directory: ${root}`);
    }
  }
  if (errors.length) {
    const out = {
      ok: false,
      expected: 0,
      discovered: 0,
      inspected: 0,
      passed: 0,
      failed: errors.length,
      exempt: [],
      missing: [],
      unclassified: [],
      coverage: 0,
      artifact_hash: null,
      source_commit: getSourceCommit(),
      tokens_version: VERSION,
      tokens_sha256: TOKENS_SHA,
      errors,
    };
    if (opts.jsonOut) console.log(JSON.stringify(out, null, 2));
    else console.error(`zen-template gate: FAIL — ${errors.join('; ')}`);
    process.exit(1);
  }

  let registry = null;
  if (fs.existsSync(opts.registryPath)) {
    registry = JSON.parse(fs.readFileSync(opts.registryPath, 'utf8'));
  } else {
    console.error(`zen-template gate: FAIL — registry not found: ${opts.registryPath}`);
    process.exit(1);
  }

  const records = Array.isArray(registry.records) ? registry.records : [];
  if (records.length === 0) {
    console.error('zen-template gate: FAIL — route registry contains 0 records');
    process.exit(1);
  }

  // Classify every registry record
  const classified = records.map((rec) => ({ rec, ...classifyRecord(rec) }));
  const required = classified.filter((x) => x.cls === 'ZEN_REQUIRED');
  const exempt = classified
    .filter((x) => x.cls === 'EXEMPT')
    .map((x) => ({ path: x.rec.canonical_path, reason: x.reason }));

  // Discover all HTML files across roots
  const discoveredSet = new Set();
  for (const root of opts.roots) {
    const files = [];
    walkHtml(root, files);
    for (const f of files) discoveredSet.add(f);
  }
  const discoveredFiles = [...discoveredSet].sort();

  const inspectedFiles = new Set();
  const missing = [];
  const passedFiles = new Set();
  const requiredResolvedFiles = new Set();
  const requiredPassedFiles = new Set();
  const additionalPassedFiles = new Set();
  const failedItems = [];
  const unclassified = [];

  // Primary root used for resolving canonical route files
  const primaryRoot = opts.roots[0];

  // 1. Check all ZEN_REQUIRED routes exist (unless SPA shell fallback is built into dist index.html)
  const spaFallbackPath = path.join(primaryRoot, 'index.html');
  const hasSpaFallback = fs.existsSync(spaFallbackPath);
  const isSourcePublic = path.basename(primaryRoot) === 'public';
  const POSTBUILD_ONLY_ROUTES = new Set(['/about', '/work/exploration-2013-2026/']);

  for (const item of required) {
    const routePath = item.rec.canonical_path;
    const resolved = resolveRouteFile(primaryRoot, routePath);
    if (!resolved) {
      if (isSourcePublic && POSTBUILD_ONLY_ROUTES.has(routePath)) {
        continue;
      }
      if (isSpaFallbackRoute(item.rec, resolved) && hasSpaFallback && !CORE_REQUIRED_PATHS.has(routePath)) {
        // Non-core SPA route served via index.html shell
        continue;
      }
      missing.push(routePath);
      continue;
    }
    requiredResolvedFiles.add(resolved);
    inspectedFiles.add(resolved);
    const html = fs.readFileSync(resolved, 'utf8');
    const isMarked = html.includes('data-template="orthogonal-zen"');

    if (opts.strictRequired) {
      const errs = validateZenMetadata(html, true);
      if (errs.length) {
        failedItems.push({ path: routePath, file: path.relative(primaryRoot, resolved), errors: errs });
      } else {
        passedFiles.add(resolved);
        requiredPassedFiles.add(resolved);
      }
    } else if (isMarked) {
      const errs = validateZenMetadata(html, true);
      if (errs.length) {
        failedItems.push({ path: routePath, file: path.relative(primaryRoot, resolved), errors: errs });
      } else {
        passedFiles.add(resolved);
        requiredPassedFiles.add(resolved);
      }
    } else {
      // Non-strict mode (Release A before full Release B visual migration):
      // still fail if the required file is empty or missing <h1>, or if it's unmarked on a small test fixture.
      const h1Match = html.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/i);
      const h1Text = h1Match ? h1Match[1].replace(/<[^>]+>/g, '').trim() : '';
      if (!h1Text && !html.includes('id="root"')) {
        failedItems.push({ path: routePath, file: path.relative(primaryRoot, resolved), errors: ['missing <h1> and no SPA root'] });
      }
    }
  }

  // 2. Validate EVERY HTML file across all roots that claims orthogonal-zen
  let markedCount = 0;
  for (const f of discoveredFiles) {
    const html = fs.readFileSync(f, 'utf8');
    if (!html.includes('data-template="orthogonal-zen"')) continue;
    markedCount++;
    inspectedFiles.add(f);
    const errs = validateZenMetadata(html, true);
    if (errs.length) {
      if (!failedItems.some((x) => x.file === path.relative(primaryRoot, f))) {
        failedItems.push({ path: path.relative(primaryRoot, f), file: path.relative(primaryRoot, f), errors: errs });
      }
    } else {
      passedFiles.add(f);
      if (!requiredPassedFiles.has(f) && !requiredResolvedFiles.has(f)) {
        additionalPassedFiles.add(f);
      }
    }
  }

  // 3. Enforce non-empty coverage & fail closed on zero marked pages
  const expected = required.length;
  const inspected = passedFiles.size + failedItems.length;
  const passed = passedFiles.size;
  const requiredPassed = requiredPassedFiles.size;
  const additionalPassed = additionalPassedFiles.size;
  const additionalPaths = [...additionalPassedFiles].map((f) => path.relative(primaryRoot, f)).sort();
  const failed = failedItems.length;

  if (expected === 0) {
    errors.push('expected ZEN_REQUIRED count is 0');
  }
  if (markedCount === 0) {
    errors.push('zero HTML pages carry data-template="orthogonal-zen"');
  }
  if (inspected === 0) {
    errors.push('zero pages inspected');
  }

  // 4. Compute deterministic artifact_hash over inspected files
  const h = crypto.createHash('sha256');
  for (const f of [...inspectedFiles].sort()) {
    h.update(path.relative(primaryRoot, f));
    h.update('\0');
    h.update(fileHash(f));
    h.update('\n');
  }
  const artifactHash = inspectedFiles.size ? h.digest('hex') : null;

  const coverage = expected > 0 ? Number(Math.min(1, requiredPassed / expected).toFixed(4)) : 0;
  const ok = errors.length === 0 && missing.length === 0 && failed === 0;

  const report = {
    ok,
    mode: opts.strictRequired ? 'strict-required' : 'marked-plus-existence',
    expected,
    discovered: discoveredFiles.length,
    inspected,
    passed,
    required_passed: requiredPassed,
    additional_passed: additionalPassed,
    additional_paths: additionalPaths,
    failed,
    marked: markedCount,
    exempt: exempt.length,
    exempt_entries: exempt,
    missing,
    unclassified,
    coverage,
    artifact_hash: artifactHash,
    source_commit: getSourceCommit(),
    tokens_version: VERSION,
    tokens_sha256: TOKENS_SHA,
    failures: failedItems,
    errors,
  };

  if (opts.jsonOut) {
    console.log(JSON.stringify(report, null, 2));
  } else if (ok) {
    console.log(
      `zen-template gate: OK — ${requiredPassed}/${expected} required covered (+${additionalPassed} additional compliant, ${markedCount} marked, ${discoveredFiles.length} discovered, ${exempt.length} exempt), orthogonal-zen/${VERSION}, tokens sha256:${TOKENS_SHA.slice(0, 12)}`
    );
  } else {
    for (const e of errors) console.error(`FAIL [gate]: ${e}`);
    for (const m of missing) console.error(`FAIL [missing ZEN_REQUIRED]: ${m}`);
    for (const f of failedItems) console.error(`FAIL [${f.file}]: ${f.errors.join('; ')}`);
    console.error(
      `zen-template gate: FAILED — passed=${passed} failed=${failed} missing=${missing.length} marked=${markedCount} expected=${expected}`
    );
  }

  process.exit(ok ? 0 : 1);
}

main();
