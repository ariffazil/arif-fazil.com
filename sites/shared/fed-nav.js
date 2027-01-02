/* fed-nav.js — ORTHOGONAL ZEN unified federation header (generated from canon/navigation.json v8.0.0)
   Primary (5): Earth · World · Words · Work · About
   Secondary (6): MakcikGPT · Evidence · Observatory · Institution · Site Map · Engage */
(function () {
  var ACTIVE = (document.currentScript && document.currentScript.getAttribute('data-active')) || '';
  var p = location.pathname;
  if (!ACTIVE) {
    var slotPairs = [
      ['/world/makcikgpt', 'makcikgpt'],
      ['/institution', 'institution'],
      ['/arifos', 'observatory'],
      ['/engage', 'engage'],
      ['/earth', 'earth'],
      ['/world', 'world'],
      ['/words', 'words'],
      ['/about', 'about'],
      ['/work', 'work'],
      ['/999', 'evidence'],
      ['/map', 'map'],
    ];
    for (var i = 0; i < slotPairs.length; i++) {
      if (p.indexOf(slotPairs[i][0]) === 0) {
        ACTIVE = slotPairs[i][1];
        break;
      }
    }
  }
  var ORIGIN = (location.hostname === 'arif-fazil.com' || location.hostname === 'www.arif-fazil.com') ? '' : 'https://arif-fazil.com';
  var HTML = `<header class="fed-navbar" aria-label="Site header">
  <a class="nav-brand" href="${ORIGIN}/">
    <span class="psi-badge" aria-hidden="true">Ψ</span>
    <span>ARIF FAZIL</span>
  </a>
  <nav class="nav-links" aria-label="Primary">
    <a href="${ORIGIN}/earth/" data-slot="earth">Earth</a>
    <a href="${ORIGIN}/world/" data-slot="world">World</a>
    <a href="${ORIGIN}/words/" data-slot="words">Words</a>
    <a href="${ORIGIN}/work/" data-slot="work">Work</a>
    <a href="${ORIGIN}/about" data-slot="about">About</a>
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
  <a href="${ORIGIN}/world/makcikgpt/" data-slot="makcikgpt">MakcikGPT</a>
  <a href="${ORIGIN}/999/" data-slot="evidence">Evidence</a>
  <a href="${ORIGIN}/arifos/" data-slot="observatory">Observatory</a>
  <a href="${ORIGIN}/institution/" data-slot="institution">Institution</a>
  <a href="${ORIGIN}/map/" data-slot="map">Site Map</a>
  <a href="${ORIGIN}/engage/" data-slot="engage">Engage</a>
</nav>
<nav class="house-drawer" id="house-nav" hidden aria-label="Mobile menu">
  <a href="${ORIGIN}/earth/" data-slot="earth">Earth</a>
  <a href="${ORIGIN}/world/" data-slot="world">World</a>
  <a href="${ORIGIN}/words/" data-slot="words">Words</a>
  <a href="${ORIGIN}/work/" data-slot="work">Work</a>
  <a href="${ORIGIN}/about" data-slot="about">About</a>
  <a class="sec" href="${ORIGIN}/world/makcikgpt/" data-slot="makcikgpt">MakcikGPT</a>
  <a class="sec" href="${ORIGIN}/999/" data-slot="evidence">Evidence</a>
  <a class="sec" href="${ORIGIN}/arifos/" data-slot="observatory">Observatory</a>
  <a class="sec" href="${ORIGIN}/institution/" data-slot="institution">Institution</a>
  <a class="sec" href="${ORIGIN}/map/" data-slot="map">Site Map</a>
  <a class="sec" href="${ORIGIN}/engage/" data-slot="engage">Engage</a>
</nav>`;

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
