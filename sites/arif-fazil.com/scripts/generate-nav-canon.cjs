#!/usr/bin/env node
/**
 * generate-nav-canon.cjs — derive src/data/navCanon.ts and fed-nav.js copies
 * from canon/navigation.json.
 * DERIVED — never hand-edit navCanon.ts or fed-nav.js. Edit canon/navigation.json.
 * Resolver order: WEB_CANON_NAV -> repo canon/navigation.json -> /root/web-canon/canon/navigation.json.
 * Law: SOT → generator → page. Navbar MUST import primaryNav (no hardcoded lists).
 */
const fs = require('fs');
const path = require('path');

const REPO_CANON = path.resolve(__dirname, '../../../canon/navigation.json');
const SYSTEM_CANON = '/root/web-canon/canon/navigation.json';
const OUT = path.join(__dirname, '..', 'src/data/navCanon.ts');
const PUBLIC_FED_NAV = path.join(__dirname, '..', 'public/_shared/fed-nav.js');
const SHARED_FED_NAV = path.resolve(__dirname, '../../shared/fed-nav.js');

const DEFAULT_CTA = {
  label: 'Engage',
  href: '/engage/',
  mode: 'spa',
  external: false,
};

function resolveCanon() {
  const candidates = [
    process.env.WEB_CANON_NAV,
    REPO_CANON,
    SYSTEM_CANON,
  ].filter(Boolean);
  for (const cand of candidates) {
    if (fs.existsSync(cand)) return cand;
  }
  return null;
}

function mapItems(items) {
  return (items || []).map((it) => ({
    label: it.label,
    href: it.href,
    mode: it.mode || (String(it.href || '').startsWith('http') ? 'external' : 'spa'),
    external: it.mode === 'external' || String(it.href || '').startsWith('http'),
  }));
}

function slotSlug(item) {
  const href = String(item.href || '').toLowerCase();
  if (href.startsWith('/world/makcikgpt')) return 'makcikgpt';
  if (href.startsWith('/999')) return 'evidence';
  if (href.startsWith('/arifos')) return 'observatory';
  const cleaned = href.replace(/^\/+|\/+$/g, '');
  if (cleaned) return cleaned.split('/')[0];
  return String(item.label || '').toLowerCase().replace(/[^a-z0-9]+/g, '-');
}

function matchPrefix(href) {
  const cleaned = String(href || '').replace(/\/+$/, '');
  return cleaned || '/';
}

function buildFedNavJs(nav, primaryItems, secondaryItems) {
  const renderedPrimary = primaryItems.filter((it) => it.href !== '/');
  const slotPairs = [];
  const orderedForMatch = [...secondaryItems, ...renderedPrimary].sort(
    (a, b) => matchPrefix(b.href).length - matchPrefix(a.href).length,
  );
  const seenPrefixes = new Set();
  for (const it of orderedForMatch) {
    const prefix = matchPrefix(it.href);
    if (prefix === '/' || seenPrefixes.has(prefix)) continue;
    seenPrefixes.add(prefix);
    slotPairs.push([prefix, slotSlug(it)]);
  }

  const primaryLabels = renderedPrimary.map((it) => it.label).join(' · ');
  const secondaryLabels = secondaryItems.map((it) => it.label).join(' · ');
  const primaryLinksHtml = renderedPrimary
    .map((it) => `    <a href="${it.href}" data-slot="${slotSlug(it)}">${it.label}</a>`)
    .join('\n');
  const secondaryLinksHtml = secondaryItems
    .map((it) => `  <a href="${it.href}" data-slot="${slotSlug(it)}">${it.label}</a>`)
    .join('\n');
  const drawerPrimaryHtml = renderedPrimary
    .map((it) => `  <a href="${it.href}" data-slot="${slotSlug(it)}">${it.label}</a>`)
    .join('\n');
  const drawerSecondaryHtml = secondaryItems
    .map((it) => `  <a class="sec" href="${it.href}" data-slot="${slotSlug(it)}">${it.label}</a>`)
    .join('\n');
  const slotPairsJs = slotPairs
    .map(([prefix, slug]) => `      ['${prefix}', '${slug}'],`)
    .join('\n');

  return `/* fed-nav.js — ORTHOGONAL ZEN unified federation header (generated from canon/navigation.json v${nav.version || '?'})
   Primary (${renderedPrimary.length}): ${primaryLabels}
   Secondary (${secondaryItems.length}): ${secondaryLabels} */
(function () {
  var ACTIVE = (document.currentScript && document.currentScript.getAttribute('data-active')) || '';
  var p = location.pathname;
  if (!ACTIVE) {
    var slotPairs = [
${slotPairsJs}
    ];
    for (var i = 0; i < slotPairs.length; i++) {
      if (p.indexOf(slotPairs[i][0]) === 0) {
        ACTIVE = slotPairs[i][1];
        break;
      }
    }
  }
  var HTML = \`<header class="fed-navbar" aria-label="Site header">
  <a class="nav-brand" href="/">
    <span class="psi-badge" aria-hidden="true">Ψ</span>
    <span>ARIF FAZIL</span>
  </a>
  <nav class="nav-links" aria-label="Primary">
${primaryLinksHtml}
  </nav>
  <div class="nav-right">
    <div class="live-clock-badge" title="Device clock (MYT) — local browser time, no network">
      <span class="pulse-dot" aria-hidden="true"></span>
      <span id="fedNavClock">--:--:-- MYT</span>
    </div>
    <button type="button" class="nav-toggle" aria-expanded="false" aria-controls="house-nav" aria-label="Open menu">Menu</button>
  </div>
</header>
<nav class="fed-subnav" aria-label="Secondary">
${secondaryLinksHtml}
</nav>
<nav class="house-drawer" id="house-nav" hidden aria-label="Mobile menu">
${drawerPrimaryHtml}
${drawerSecondaryHtml}
</nav>\`;

  var root = document.getElementById('fed-nav-root');
  if (!root) {
    root = document.createElement('div');
    document.body.insertBefore(root, document.body.firstChild);
  }
  root.outerHTML = HTML;

  if (ACTIVE) {
    document.querySelectorAll('a[data-slot="' + ACTIVE + '"]').forEach(function (a) {
      a.classList.add('active');
      a.setAttribute('aria-current', 'page');
    });
  }

  var btn = document.querySelector('.nav-toggle');
  var drawer = document.getElementById('house-nav');
  if (btn && drawer) {
    function setDrawer(open) {
      btn.setAttribute('aria-expanded', String(open));
      btn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
      if (open) {
        drawer.removeAttribute('hidden');
        drawer.classList.add('open');
      } else {
        drawer.setAttribute('hidden', '');
        drawer.classList.remove('open');
      }
    }
    btn.addEventListener('click', function () {
      setDrawer(btn.getAttribute('aria-expanded') !== 'true');
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && btn.getAttribute('aria-expanded') === 'true') {
        setDrawer(false);
        btn.focus();
      }
    });
    document.addEventListener('click', function (e) {
      if (btn.getAttribute('aria-expanded') !== 'true') return;
      var header = btn.closest('.fed-navbar');
      if (drawer.contains(e.target) || (header && header.contains(e.target))) return;
      setDrawer(false);
    });
  }

  var clockEl = document.getElementById('fedNavClock');
  function tick() {
    if (!clockEl) return;
    try {
      var now = new Date();
      var utc = now.getTime() + now.getTimezoneOffset() * 60000;
      var myt = new Date(utc + 3600000 * 8);
      var pad = function (n) { return String(n).padStart(2, '0'); };
      clockEl.textContent = pad(myt.getHours()) + ':' + pad(myt.getMinutes()) + ':' + pad(myt.getSeconds()) + ' MYT';
    } catch (e) {}
  }
  tick();
  setInterval(tick, 1000);
})();
`;
}

try {
  const CANON = resolveCanon();
  if (!CANON) {
    // CI runners without canon — the derived navCanon.ts is committed,
    // so regeneration skips cleanly in CI.
    if (process.env.CI) {
      console.log('ℹ generate-nav-canon: canon not present in CI — using committed navCanon.ts');
      process.exit(0);
    }
    throw new Error(`canon not found (checked WEB_CANON_NAV, ${REPO_CANON}, ${SYSTEM_CANON})`);
  }
  const nav = JSON.parse(fs.readFileSync(CANON, 'utf8'));
  const primary = mapItems(nav.primary_links?.items);
  const secondary = mapItems(nav.secondary_links?.items);
  const machine = mapItems(nav.machine_links?.items);
  const cta = nav.cta ? mapItems([nav.cta])[0] : DEFAULT_CTA;
  const brand = nav.brand || { label: 'ARIF FAZIL', href: '/', creed: 'Forged, not given.' };

  if (!primary.length) {
    console.error('✗ navigation.json has no primary_links.items');
    process.exit(1);
  }

  const trinityStatus = nav.trinity_nav?.status || 'UNKNOWN';
  if (trinityStatus !== 'DRAFT_FUTURE' && trinityStatus !== 'LIVE') {
    console.warn(`⚠ trinity_nav.status=${trinityStatus} — expected DRAFT_FUTURE or LIVE`);
  }

  const ts = `// AUTO-GENERATED from canon/navigation.json (generate-nav-canon.cjs)
// DERIVED — never hand-edit. Edit canon, regenerate.
// F2: this file must match canon exactly. Drift = entropy.
// canon version: ${nav.version || '?'} · as_of: ${nav.as_of || '?'} · trinity: ${trinityStatus}

export interface NavItem {
  label: string;
  href: string;
  mode?: 'spa' | 'static' | 'external';
  external?: boolean;
}

export const brand = ${JSON.stringify(
    {
      label: brand.label || 'ARIF FAZIL',
      href: brand.href || '/',
      creed: brand.creed || 'Forged, not given.',
    },
    null,
    2,
  )} as const;

export const ctaNav: NavItem = ${JSON.stringify(cta, null, 2)};

export const primaryNav: NavItem[] = ${JSON.stringify(primary, null, 2)};

export const secondaryNav: NavItem[] = ${JSON.stringify(secondary, null, 2)};

export const machineNav: NavItem[] = ${JSON.stringify(machine, null, 2)};

/** Trinity is DRAFT — do not render on public shell until status === LIVE */
export const trinityStatus = ${JSON.stringify(trinityStatus)} as const;
`;

  fs.writeFileSync(OUT, ts);

  const fedNavContent = buildFedNavJs(nav, primary, secondary);
  let fedNavSynced = 0;
  if (fs.existsSync(path.dirname(PUBLIC_FED_NAV))) {
    fs.writeFileSync(PUBLIC_FED_NAV, fedNavContent);
    fedNavSynced += 1;
  }
  if (fs.existsSync(path.dirname(SHARED_FED_NAV))) {
    fs.writeFileSync(SHARED_FED_NAV, fedNavContent);
    fedNavSynced += 1;
  }

  console.log(
    `✓ navCanon.ts generated from ${CANON} (primary=${primary.length} cta=${cta.label} secondary=${secondary.length} machine=${machine.length} fedNavSynced=${fedNavSynced} trinity=${trinityStatus})`,
  );
} catch (e) {
  console.error(`✗ generate-nav-canon: ${e.message}`);
  process.exit(1);
}
