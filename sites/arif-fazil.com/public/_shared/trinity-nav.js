// Trinity Navigation Loader — injects shared federation nav into all arifOS sites
// Served from /_shared/trinity-nav.js — ORTHOGONAL ZEN tokens (no purple, AA/AAA contrast)
// DITEMPA BUKAN DIBERI — Forged, Not Given
//
// 2026-07-26 (P1-HOME/S4): federation strip + market strip demoted behind a
// collapsed <details class="trinity-machine">. All links, IDs and classes are
// preserved inside the disclosure — nothing is removed, only demoted.

(function() {
  'use strict';
  if (document.querySelector('.trinity-nav')) return;

  // Federation topology: Trinity (SOUL·MIND·BODY) + Organs (GEOX·WEALTH·WELL) + Actuator (FORGE) + Gate (MCP)
  var links = [
    { href: 'https://arif-fazil.com',      label: 'SOUL',    cls: 'soul',   emoji: '&#936;' },
    { href: 'https://arifos.arif-fazil.com', label: 'MIND',    cls: 'mind',   emoji: '&#937;' },
    { href: 'https://aaa.arif-fazil.com',   label: 'BODY',    cls: 'body',   emoji: '&#916;' },
    { href: 'https://geox.arif-fazil.com',  label: 'GEOX',    cls: 'geox',   emoji: '&#934;' },
    { href: 'https://wealth.arif-fazil.com', label: 'WEALTH',  cls: 'wealth', emoji: '&#926;' },
    { href: 'https://well.arif-fazil.com',  label: 'WELL',    cls: 'well',   emoji: '&#937;&#9733;' },
    { href: 'https://forge.arif-fazil.com', label: 'FORGE',   cls: 'forge',  emoji: '&#9878;' },
    { href: 'https://mcp.arif-fazil.com',   label: 'MCP',     cls: 'gate',   emoji: '&#9675;' },
    { href: 'https://t.me/arifos',          label: 'HERMES',  cls: 'hermes', emoji: '&#9883;' },
  ];

  var html = '';
  for (var i = 0; i < links.length; i++) {
    if (i > 0) html += '<span class="sep">|</span>';
    html += '<a href="' + links[i].href + '" class="' + links[i].cls + '">' +
            links[i].emoji + ' ' + links[i].label + '</a>';
  }
  html += '<span class="motto">DITEMPA BUKAN DIBERI</span>';

  var nav = document.createElement('nav');
  nav.className = 'trinity-nav';
  nav.setAttribute('role', 'navigation');
  nav.setAttribute('aria-label', 'Federation Navigation');
  nav.innerHTML = html;

  var details = document.createElement('details');
  details.className = 'trinity-machine';
  var summary = document.createElement('summary');
  summary.textContent = 'Federation & market links';
  details.appendChild(summary);
  details.appendChild(nav);

  function insertDetails() {
    if (details.parentNode) return;
    if (document.body) {
      if (document.body.firstChild) {
        document.body.insertBefore(details, document.body.firstChild);
      } else {
        document.body.appendChild(details);
      }
    }
  }

  if (document.body) {
    insertDetails();
  } else {
    document.addEventListener('DOMContentLoaded', insertDetails);
  }

  var style = document.createElement('style');
  style.textContent =
    '.trinity-machine{background:var(--carbon,#0A0B0D);border-bottom:1px solid var(--structure,#30343B);' +
    'font-family:var(--mono,"IBM Plex Mono",ui-monospace,monospace)}' +
    '.trinity-machine>summary{cursor:pointer;list-style:none;padding:0.4rem 1rem;' +
    'color:var(--muted,#9AA0A8);font-size:0.65rem;letter-spacing:0.1em;text-transform:uppercase;' +
    'user-select:none}' +
    '.trinity-machine>summary::-webkit-details-marker{display:none}' +
    '.trinity-machine>summary::before{content:"\\25B8\\0020";color:var(--muted,#9AA0A8)}' +
    '.trinity-machine[open]>summary::before{content:"\\25BE\\0020"}' +
    '.trinity-machine>summary:hover{color:var(--bone,#E8E6DF)}' +
    '.trinity-machine>summary:focus-visible,.trinity-nav a:focus-visible,.trinity-markets a:focus-visible{' +
    'outline:2px solid var(--humanity,#FFD600);outline-offset:2px}' +
    '.trinity-nav{display:flex;gap:0;justify-content:center;align-items:center;' +
    'padding:0.5rem 1rem;background:var(--carbon,#0A0B0D);border-bottom:1px solid var(--structure,#30343B);' +
    'font-family:var(--mono,"IBM Plex Mono",ui-monospace,monospace);font-size:0.75rem;' +
    'letter-spacing:0.05em;flex-wrap:wrap}' +
    '.trinity-nav a{color:var(--bone-dim,#B8B6AE);text-decoration:none;padding:0.25rem 0.6rem;' +
    'border-radius:var(--radius,2px);transition:color 0.15s ease,background-color 0.15s ease}' +
    '.trinity-nav a:hover{color:var(--bone,#E8E6DF);background:rgba(232,230,223,0.06)}' +
    '.trinity-nav a.soul{color:var(--sovereign,#E63946)}' +
    '.trinity-nav a.soul:hover{background:rgba(230,57,70,0.12)}' +
    '.trinity-nav a.mind{color:#00D4AA}' +
    '.trinity-nav a.mind:hover{background:rgba(0,212,170,0.12)}' +
    '.trinity-nav a.body{color:#D4A853}' +
    '.trinity-nav a.body:hover{background:rgba(212,168,83,0.12)}' +
    '.trinity-nav a.geox{color:#C4791A}' +
    '.trinity-nav a.geox:hover{background:rgba(196,121,26,0.12)}' +
    '.trinity-nav a.wealth{color:#2EA96A}' +
    '.trinity-nav a.wealth:hover{background:rgba(46,169,106,0.12)}' +
    '.trinity-nav a.well{color:#38BEC9}' +
    '.trinity-nav a.well:hover{background:rgba(56,190,201,0.12)}' +
    '.trinity-nav a.forge{color:var(--humanity,#FFD600)}' +
    '.trinity-nav a.forge:hover{background:rgba(255,214,0,0.12)}' +
    '.trinity-nav a.gate{color:#58A6FF}' +
    '.trinity-nav a.gate:hover{background:rgba(88,166,255,0.14)}' +
    '.trinity-nav a.hermes{color:#D4A853}' +
    '.trinity-nav a.hermes:hover{background:rgba(212,168,83,0.12)}' +
    '.trinity-nav .sep{color:var(--structure,#30343B);margin:0 0.1rem;user-select:none}' +
    '.trinity-nav .motto{color:var(--muted,#9AA0A8);font-size:0.625rem;margin-left:auto;font-style:italic;padding-left:0.5rem}' +
    '.trinity-markets{display:flex;gap:0;justify-content:center;align-items:center;' +
    'padding:0.35rem 1rem;background:var(--carbon-2,#11141A);border-bottom:1px solid var(--structure,#30343B);' +
    'font-family:var(--mono,"IBM Plex Mono",ui-monospace,monospace);font-size:0.65rem;' +
    'letter-spacing:0.08em;flex-wrap:wrap}' +
    '.trinity-markets a{color:var(--bone-dim,#B8B6AE);text-decoration:none;padding:0.15rem 0.5rem;' +
    'border-radius:var(--radius,2px);transition:color 0.15s ease,background-color 0.15s ease}' +
    '.trinity-markets a:hover{color:var(--bone,#E8E6DF);background:rgba(232,230,223,0.06)}' +
    '.trinity-markets .m-label{color:var(--muted,#9AA0A8);margin-right:0.35rem;text-transform:uppercase}' +
    '@media (prefers-reduced-motion:reduce){.trinity-nav a,.trinity-markets a{transition:none!important}}';
  document.head.appendChild(style);

  // Market sub-nav — injects on arif-fazil.com and wealth.arif-fazil.com
  var host = window.location.hostname;
  if (host === 'arif-fazil.com' || host === 'wealth.arif-fazil.com' || host === 'www.arif-fazil.com') {
    var markets = [
      { href: '/vitals/', label: 'PETRONAS φ', host: 'wealth' },
      { href: '/malaysia/', label: 'MALAYSIA φ', host: 'wealth' },
      { href: '/oil/', label: 'OIL', host: 'main' },
      { href: '/gas/', label: 'GAS', host: 'main' },
      { href: '/gold/', label: 'GOLD', host: 'main' },
    ];
    var mhtml = '<span class="m-label">φ MARKETS</span>';
    for (var j = 0; j < markets.length; j++) {
      var m = markets[j];
      var mhref = m.host === 'wealth' ? 'https://wealth.arif-fazil.com' + m.href : 'https://arif-fazil.com' + m.href;
      if (j > 0) mhtml += '<span class="sep" style="color:var(--structure,#30343B)">|</span>';
      mhtml += '<a href="' + mhref + '">' + m.label + '</a>';
    }
    var mnav = document.createElement('nav');
    mnav.className = 'trinity-markets';
    mnav.setAttribute('role', 'navigation');
    mnav.setAttribute('aria-label', 'Market Surfaces');
    mnav.innerHTML = mhtml;
    if (document.body) {
      var tn = document.querySelector('.trinity-nav');
      if (tn && tn.parentNode) {
        if (tn.nextSibling) {
          tn.parentNode.insertBefore(mnav, tn.nextSibling);
        } else {
          tn.parentNode.appendChild(mnav);
        }
      } else {
        if (document.body.firstChild) {
          document.body.insertBefore(mnav, document.body.firstChild);
        } else {
          document.body.appendChild(mnav);
        }
      }
    }
  }
})();
