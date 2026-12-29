import { lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useParams, useLocation } from 'react-router-dom';
import ArrowNavbar from '@/components/ArrowNavbar';
import ArrowFooter from '@/components/ArrowFooter';
import { ScrollToHashElement } from '@/components/ScrollToHashElement';

// ATLAS M1 (2026-11-14): routes mandated to render through an ATLAS shell own
// ALL their chrome — no global nav/footer beside the shell's HeaderCanon.
// Source of record: /root/web-canon/canon/shell-mandate.json (verify-design-canon
// enforces single-nav on these routes at prebuild).
const ATLAS_CHROME_ROUTES: RegExp[] = [
  /^\/words\/amodei-flight-recorder\/?$/,
  // WORDS hub ring — RootShell pages (M1.2)
  /^\/words\/?$/,
  /^\/words\/essays\/?$/,
  // MIND ring (blue) + BODY ring (yellow) — M1.3
  /^\/institution\/?$/,
  /^\/proof\/?$/,
  // M2 alias-drift fix (2026-11-15): /999 renders the same Proof component —
  // it must own its chrome like /proof, not stack legacy chrome on the shell.
  /^\/999\/?$/,
  /^\/human\/?$/,
  /^\/words\/doctrine\/?$/,
  /^\/doctrine\/?$/,
  // essay renderer (EssayPage → ArticleShell) — dynamic slugs
  /^\/words\/writing\/[^/]+\/?$/,
  /^\/words\/(?!essays|wiki|makcikgpt|writing)[^/]+\/?$/,
  /^\/essays\/[^/]+\/?$/,
  /^\/writing\/[^/]+\/?$/,
];

// Route-level code splitting (audit N4, 2026-09-24): setiap halaman = chunk lazy.
// Bundle monolitik 2.3MB dipecah — entry kini kecil, halaman dimuat atas permintaan.
// Semua pages guna named export → dipetakan ke default utk React.lazy.
const About = lazy(() => import('@/pages/About').then(m => ({ default: m.About })));
const Sovereign = lazy(() => import('@/pages/Sovereign').then(m => ({ default: m.Sovereign })));
const Sanctuary = lazy(() => import('@/pages/Sanctuary').then(m => ({ default: m.Sanctuary })));
const Human = lazy(() => import('@/pages/Human').then(m => ({ default: m.Human })));
const Home = lazy(() => import('@/pages/Home').then(m => ({ default: m.Home })));
const Federation = lazy(() => import('@/pages/Federation').then(m => ({ default: m.Federation })));
const MakcikGPTAlias = lazy(() => import('@/pages/MakcikGptAlias').then(m => ({ default: m.MakcikGPTAlias })));
const RealityReceiptPage = lazy(() => import('@/pages/RealityReceiptPage').then(m => ({ default: m.RealityReceiptPage })));
const MakcikGptArticle = lazy(() => import('@/pages/MakcikGptArticle').then(m => ({ default: m.MakcikGptArticle })));
const World = lazy(() => import('@/pages/WorldArrow').then(m => ({ default: m.World })));
const CommodityPage = lazy(() => import('@/pages/CommodityPage').then(m => ({ default: m.CommodityPage })));

const WordsEssays = lazy(() => import('@/pages/WordsEssays').then(m => ({ default: m.WordsEssays })));
const WordsWiki = lazy(() => import('@/pages/WordsWiki').then(m => ({ default: m.WordsWiki })));
const EssayPage = lazy(() => import('@/pages/EssayPage').then(m => ({ default: m.EssayPage })));
const DoctrinePage = lazy(() => import('@/pages/DoctrinePage').then(m => ({ default: m.DoctrinePage })));
const AmodeiFlightRecorder = lazy(() => import('@/pages/AmodeiFlightRecorder').then(m => ({ default: m.AmodeiFlightRecorder })));
const Work = lazy(() => import('@/pages/Work').then(m => ({ default: m.Work })));
const Missions = lazy(() => import('@/pages/Missions').then(m => ({ default: m.Missions })));
const Proof = lazy(() => import('@/pages/ProofArrow').then(m => ({ default: m.Proof })));
const Genesis = lazy(() => import('@/pages/Genesis').then(m => ({ default: m.Genesis })));
const AAA = lazy(() => import('@/pages/AAA').then(m => ({ default: m.AAA })));
const Economics = lazy(() => import('@/pages/EconomicsArrow').then(m => ({ default: m.Economics })));
const Wealth = lazy(() => import('@/pages/Wealth').then(m => ({ default: m.Wealth })));
const WealthArticle = lazy(() => import('@/pages/WealthArticle').then(m => ({ default: m.WealthArticle })));
const PoliticsHub = lazy(() => import('@/pages/PoliticsHub').then(m => ({ default: m.PoliticsHub })));
const NSElectionPage = lazy(() => import('@/pages/NSElectionPage').then(m => ({ default: m.NSElectionPage })));
const PlaybookPage = lazy(() => import('@/pages/PlaybookPage').then(m => ({ default: m.PlaybookPage })));
const ShadowPMs = lazy(() => import('@/pages/ShadowPMs').then(m => ({ default: m.ShadowPMs })));
const ShadowBoard = lazy(() => import('@/pages/ShadowBoard').then(m => ({ default: m.ShadowBoard })));
const DeritaMap = lazy(() => import('@/pages/DeritaMap').then(m => ({ default: m.DeritaMap })));
const InstitutionPage = lazy(() => import('@/pages/InstitutionPage').then(m => ({ default: m.InstitutionPage })));
const RealityGraphView = lazy(() => import('@/pages/RealityGraphView').then(m => ({ default: m.RealityGraphView })));
const EvidenceHub = lazy(() => import('@/pages/EvidenceHub').then(m => ({ default: m.EvidenceHub })));
const ExplorationPortfolio = lazy(() => import('@/pages/work/ExplorationPortfolio').then(m => ({ default: m.ExplorationPortfolio })));
const PortfolioEvidence = lazy(() => import('@/pages/work/PortfolioEvidence').then(m => ({ default: m.PortfolioEvidence })));
const RealityOverview = lazy(() => import('@/pages/RealityOverview').then(m => ({ default: m.RealityOverview })));
const Orchestration = lazy(() => import('@/pages/Orchestration').then(m => ({ default: m.Orchestration })));
const Facts = lazy(() => import('@/pages/Facts').then(m => ({ default: m.Facts })));
const Engage = lazy(() => import('@/pages/Engage').then(m => ({ default: m.Engage })));
const NotFound = lazy(() => import('@/pages/NotFound').then(m => ({ default: m.NotFound })));
const Privacy = lazy(() => import('@/pages/Legal').then(m => ({ default: m.Privacy })));
const Terms = lazy(() => import('@/pages/Legal').then(m => ({ default: m.Terms })));

export function App() {
  return (
    <BrowserRouter>
      <ScrollToHashElement />
      <FederationChrome />
    </BrowserRouter>
  );
}

function FederationChrome() {
  const { pathname } = useLocation();
  const atlasOwned = ATLAS_CHROME_ROUTES.some((re) => re.test(pathname));
  return (
    <div className="flex min-h-screen flex-col bg-[#0A0B0D] text-[#EDEAE2]">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[100] focus:rounded-sm focus:bg-[#0A0B0D] focus:px-4 focus:py-2 focus:font-mono focus:text-xs focus:text-[#FFD600] focus:ring-2 focus:ring-[#FFD600]"
      >
        Skip to main content
      </a>
      {!atlasOwned && <ArrowNavbar />}
      <main id="main-content" tabIndex={-1} className="flex-1">
          <Suspense fallback={<RouteLoading />}>
          <Routes>
            {/* 0. /about — Human-readable bio & on-ramp */}
            <Route path="/arif" element={<Sovereign />} />
            <Route path="/arif/" element={<Sovereign />} />
            <Route path="/about" element={<About />} />
            <Route path="/about/" element={<About />} />
            <Route path="/bio" element={<Navigate to="/about" replace />} />
            <Route path="/bio/" element={<Navigate to="/about" replace />} />

            {/* 0b. /sanctuary — Human-facing introduction to arifOS */}
            <Route path="/sanctuary" element={<Sanctuary />} />
            <Route path="/sanctuary/" element={<Sanctuary />} />

            {/* 0c. /human — canonical agent start-here (public /agent is Caddy 404 HOLD) */}
            <Route path="/human" element={<Human />} />
            <Route path="/human/" element={<Human />} />

            {/* 1. /home & / */}
            <Route path="/" element={<Home />} />
            <Route path="/home" element={<Home />} />
            <Route path="/home/" element={<Navigate to="/home" replace />} />

            {/* Reality Atlas Core Nodes */}
            <Route path="/graph" element={<RealityGraphView />} />
            <Route path="/graph/" element={<RealityGraphView />} />
            <Route path="/evidence" element={<EvidenceHub />} />
            <Route path="/evidence/" element={<EvidenceHub />} />
            <Route path="/reality" element={<RealityOverview />} />
            <Route path="/reality/" element={<RealityOverview />} />
            <Route path="/orchestration" element={<Orchestration />} />
            <Route path="/orchestration/" element={<Orchestration />} />
            <Route path="/facts" element={<Facts />} />
            <Route path="/facts/" element={<Facts />} />
            <Route path="/engage" element={<Engage />} />
            <Route path="/engage/" element={<Engage />} />

            {/* 2. /earth */}
            <Route path="/earth" element={<EarthGlobeRedirect />} />
            <Route path="/earth/" element={<EarthGlobeRedirect />} />
            <Route path="/earth/*" element={<EarthGlobeRedirect />} />

            {/* 3. MakcikGPT Civic Intelligence — Subordinate to WORLD */}
            <Route path="/world/makcikgpt" element={<MakcikGPTAlias />} />
            <Route path="/world/makcikgpt/" element={<MakcikGPTAlias />} />
            <Route path="/world/makcikgpt/index" element={<Navigate to="/world/makcikgpt/" replace />} />
            <Route path="/world/makcikgpt/:slug/receipt" element={<RealityReceiptPage />} />
            <Route path="/world/makcikgpt/:slug" element={<MakcikGptArticle />} />

            {/* Aliases & Redirects to canonical /world/makcikgpt */}
            <Route path="/makcikgpt" element={<Navigate to="/world/makcikgpt/" replace />} />
            <Route path="/makcikgpt/" element={<Navigate to="/world/makcikgpt/" replace />} />
            <Route path="/makcikgpt/index" element={<Navigate to="/world/makcikgpt/" replace />} />
            <Route path="/makcikgpt/:slug" element={<MakcikGptRedirect />} />
            <Route path="/hermes/makcikgpt" element={<Navigate to="/world/makcikgpt/" replace />} />
            <Route path="/hermes/makcikgpt/" element={<Navigate to="/world/makcikgpt/" replace />} />
            <Route path="/hermes/makcikgpt/:slug" element={<MakcikGptRedirect />} />

            {/* 3b. /world — Situational Intelligence, Global Commodities, Palantir Atlas */}
            <Route path="/world" element={<World />} />
            <Route path="/world/" element={<World />} />
            <Route path="/worlds" element={<Navigate to="/world" replace />} />
            <Route path="/worlds/" element={<Navigate to="/world" replace />} />
            <Route path="/world/oil" element={<Navigate to="/oil" replace />} />
            <Route path="/world/oil/" element={<Navigate to="/oil" replace />} />
            <Route path="/world/gas" element={<Navigate to="/gas" replace />} />
            <Route path="/world/gas/" element={<Navigate to="/gas" replace />} />
            <Route path="/world/gold" element={<Navigate to="/gold" replace />} />
            <Route path="/world/gold/" element={<Navigate to="/gold" replace />} />
            <Route path="/world/klci" element={<Navigate to="/klci" replace />} />
            <Route path="/world/klci/" element={<Navigate to="/klci" replace />} />
            <Route path="/world/usdmyr" element={<Navigate to="/usdmyr" replace />} />
            <Route path="/world/usdmyr/" element={<Navigate to="/usdmyr" replace />} />
            <Route path="/world/economics/oil" element={<Navigate to="/oil" replace />} />
            <Route path="/world/economics/oil/" element={<Navigate to="/oil" replace />} />
            <Route path="/world/economics/gas" element={<Navigate to="/gas" replace />} />
            <Route path="/world/economics/gas/" element={<Navigate to="/gas" replace />} />
            <Route path="/world/economics/gold" element={<Navigate to="/gold" replace />} />
            <Route path="/world/economics/gold/" element={<Navigate to="/gold" replace />} />
            <Route path="/world/economics/klci" element={<Navigate to="/klci" replace />} />
            <Route path="/world/economics/klci/" element={<Navigate to="/klci" replace />} />
            <Route path="/world/economics/usdmyr" element={<Navigate to="/usdmyr" replace />} />
            <Route path="/world/economics/usdmyr/" element={<Navigate to="/usdmyr" replace />} />
            <Route path="/economics/oil" element={<Navigate to="/oil" replace />} />
            <Route path="/economics/oil/" element={<Navigate to="/oil" replace />} />
            <Route path="/economics/gas" element={<Navigate to="/gas" replace />} />
            <Route path="/economics/gas/" element={<Navigate to="/gas" replace />} />
            <Route path="/economics/gold" element={<Navigate to="/gold" replace />} />
            <Route path="/economics/gold/" element={<Navigate to="/gold" replace />} />
            <Route path="/economics/klci" element={<Navigate to="/klci" replace />} />
            <Route path="/economics/klci/" element={<Navigate to="/klci" replace />} />
            <Route path="/economics/usdmyr" element={<Navigate to="/usdmyr" replace />} />
            <Route path="/economics/usdmyr/" element={<Navigate to="/usdmyr" replace />} />

            {/* Root alias routes */}
            <Route path="/oil" element={<CommodityPage slug="oil" />} />
            <Route path="/oil/" element={<CommodityPage slug="oil" />} />
            <Route path="/gas" element={<CommodityPage slug="gas" />} />
            <Route path="/gas/" element={<CommodityPage slug="gas" />} />
            <Route path="/gold" element={<CommodityPage slug="gold" />} />
            <Route path="/gold/" element={<CommodityPage slug="gold" />} />
            <Route path="/klci" element={<CommodityPage slug="klci" />} />
            <Route path="/klci/" element={<CommodityPage slug="klci" />} />
            <Route path="/usdmyr" element={<CommodityPage slug="usdmyr" />} />
            <Route path="/usdmyr/" element={<CommodityPage slug="usdmyr" />} />

            {/* 3.1 Sub-routes for world */}
            <Route path="/world/vitals" element={<Navigate to="/vitals/" replace />} />
            <Route path="/world/vitals/" element={<Navigate to="/vitals/" replace />} />
            <Route path="/world/malaysia" element={<Navigate to="/wealth/malaysia/" replace />} />
            <Route path="/world/malaysia/" element={<Navigate to="/wealth/malaysia/" replace />} />
            <Route path="/world/propa" element={<Navigate to="/world" replace />} />
            <Route path="/world/propa/" element={<Navigate to="/world" replace />} />
            <Route path="/propa" element={<Navigate to="/vitals/" replace />} />
            <Route path="/propa/" element={<Navigate to="/vitals/" replace />} />
            <Route path="/malaysia" element={<Navigate to="/wealth/malaysia/" replace />} />
            <Route path="/malaysia/" element={<Navigate to="/wealth/malaysia/" replace />} />

            {/* 4. /words — Hub + Essays + Wiki + MakcikGPT (column) */}
            {/* Peer subpages (must come BEFORE the /:slug catch-all) */}
            <Route path="/words/doctrine" element={<DoctrinePage />} />
            <Route path="/words/doctrine/" element={<DoctrinePage />} />
            <Route path="/words" element={<WordsEssays />} />
            <Route path="/words/" element={<WordsEssays />} />
            {/* zen C 2026-11-23: /words/essays/ merged into /words/ — one URL per page */}
            <Route path="/words/essays" element={<Navigate to="/words/" replace />} />
            <Route path="/words/essays/" element={<Navigate to="/words/" replace />} />
            <Route path="/words/wiki" element={<WordsWiki />} />
            <Route path="/words/wiki/" element={<WordsWiki />} />
            {/* /words/makcikgpt removed 2026-11-23 (zen B): Caddy 301s it to the
                canonical /world/makcikgpt/ since 2026-10-04; the SPA page was a zombie. */}
            {/* Legacy aliases — keep on /words hub */}
            <Route path="/words/writing" element={<Navigate to="/words" replace />} />
            <Route path="/words/writing/" element={<Navigate to="/words" replace />} />
            <Route path="/words/writing/:slug" element={<EssayPage />} />
            <Route path="/words/writing/:slug/" element={<EssayPage />} />
            <Route path="/words/amodei-flight-recorder" element={<AmodeiFlightRecorder />} />
            <Route path="/words/:slug" element={<EssayPage />} />
            <Route path="/words/:slug/" element={<EssayPage />} />
            <Route path="/writing" element={<Navigate to="/words" replace />} />
            <Route path="/writing/" element={<Navigate to="/words" replace />} />
            <Route path="/writing/:slug" element={<EssayPage />} />
            <Route path="/writing/:slug/" element={<EssayPage />} />
            <Route path="/read" element={<Navigate to="/words" replace />} />
            <Route path="/read/" element={<Navigate to="/words" replace />} />
            <Route path="/essays" element={<Navigate to="/words" replace />} />
            <Route path="/essays/" element={<Navigate to="/words" replace />} />
            <Route path="/essays/:slug" element={<EssayPage />} />
            <Route path="/essays/:slug/" element={<EssayPage />} />
            <Route path="/wiki" element={<Navigate to="/words" replace />} />
            <Route path="/wiki/" element={<Navigate to="/words" replace />} />
            <Route path="/wiki/*" element={<Navigate to="/words" replace />} />

            {/* 5. /work — Systems, The Wells Record, Operations */}
            <Route path="/work" element={<Work />} />
            <Route path="/work/" element={<Work />} />
            <Route path="/work/exploration-2013-2026" element={<ExplorationPortfolio />} />
            <Route path="/work/exploration-2013-2026/" element={<ExplorationPortfolio />} />
            <Route path="/work/exploration-2013-2026/evidence" element={<PortfolioEvidence />} />
            <Route path="/work/exploration-2013-2026/evidence/" element={<PortfolioEvidence />} />
            <Route path="/missions" element={<Missions />} />
            <Route path="/missions/" element={<Missions />} />

            {/* 6. /999 — Proof & Immutable Seals */}
            <Route path="/999" element={<Proof />} />
            <Route path="/999/" element={<Proof />} />
            <Route path="/vault-999" element={<Navigate to="/999" replace />} />
            <Route path="/vault-999/" element={<Navigate to="/999" replace />} />
            <Route path="/proof" element={<Proof />} />
            <Route path="/proof/" element={<Proof />} />

            {/* 7. /000 — Genesis & Sovereign Origin */}
            <Route path="/000" element={<Genesis />} />
            <Route path="/000/" element={<Genesis />} />
            <Route path="/genesis" element={<Genesis />} />
            <Route path="/genesis/" element={<Genesis />} />

            {/* 8. /AAA — Unified Canon + Doctrine */}
            <Route path="/AAA" element={<AAA />} />
            <Route path="/AAA/" element={<AAA />} />
            <Route path="/aaa" element={<Navigate to="/AAA" replace />} />
            <Route path="/aaa/" element={<Navigate to="/AAA" replace />} />
            <Route path="/doctrine" element={<Navigate to="/words/doctrine" replace />} />
            <Route path="/doctrine/" element={<Navigate to="/words/doctrine" replace />} />
            <Route path="/canon" element={<Navigate to="/AAA" replace />} />
            <Route path="/canon/" element={<Navigate to="/AAA" replace />} />
            <Route path="/federation" element={<Federation />} />
            <Route path="/federation/" element={<Federation />} />

            {/* Economics & Capital */}
            <Route path="/economics" element={<Economics />} />
            <Route path="/economics/" element={<Economics />} />
            <Route path="/wealth" element={<Navigate to="/economics" replace />} />
            <Route path="/wealth/" element={<Navigate to="/economics" replace />} />
            {/* 2026-11-22 FI-008 · one door for the Economics domain.
                The daily briefing was served at /wealth-live/ — an orphan (no inbound
                links, absent from surfaces.json) whose own canonical pointed at
                /economics/. It now lives inside the domain tree at
                /economics/briefing/, and the legacy path converges on it.
                /economics/* is served by Caddy with try_files {path} {path}/index.html
                =404, so the route needs a built shell at dist/economics/briefing/ —
                that is what the SPA_ROUTES entry in scripts/copy-static-html.js does. */}
            <Route path="/economics/briefing" element={<Wealth />} />
            <Route path="/economics/briefing/" element={<Wealth />} />
            <Route path="/briefing" element={<Navigate to="/economics/briefing/" replace />} />
            <Route path="/briefing/" element={<Navigate to="/economics/briefing/" replace />} />
            <Route path="/wealth-live" element={<Navigate to="/economics/briefing/" replace />} />
            <Route path="/wealth-live/" element={<Navigate to="/economics/briefing/" replace />} />
            <Route path="/wealth/article/:slug" element={<WealthArticle />} />
            <Route path="/economics/article/:slug" element={<WealthArticle />} />
            <Route path="/wealth/makcikgpt" element={<Navigate to="/world/makcikgpt" replace />} />
            <Route path="/wealth/makcikgpt/" element={<Navigate to="/world/makcikgpt" replace />} />
            <Route path="/wealth/makcikgpt/:slug" element={<MakcikGptRedirect />} />
            <Route path="/economics/makcikgpt" element={<Navigate to="/world/makcikgpt" replace />} />
            <Route path="/economics/makcikgpt/" element={<Navigate to="/world/makcikgpt" replace />} />
            <Route path="/economics/makcikgpt/:slug" element={<MakcikGptRedirect />} />

            {/* Politics & Specialized Hubs */}
            <Route path="/politics" element={<PoliticsHub />} />
            <Route path="/politics/" element={<PoliticsHub />} />
            <Route path="/politics/ns-election" element={<NSElectionPage />} />
            <Route path="/politics/ns-election/" element={<NSElectionPage />} />
            <Route path="/politics/ns-election/playbook" element={<PlaybookPage />} />
            <Route path="/politics/ns-election/playbook/" element={<PlaybookPage />} />
            {/* 2026-11-22 FI-008 · category alignment. The canonical home of the Anwar
                dossier is /world/politics/shadow/anwar-ibrahim/ (static surface; see
                public/world/politics/shadow/anwar-ibrahim/index.html + llms.txt +
                sitemap.xml + surfaces.json). The legacy /politics/shadow/anwar-ibrahim
                path is an ALIAS and must converge on the canonical surface — it must
                never render a second, divergent article. The React "33 Tensions"
                editorial (src/data/anwarShadows33.ts) was a stale fork that was
                never live-served (the static page shadowed it); it is retired as a
                route. See src/pages/AnwarIbrahim33.tsx header. */}
            <Route path="/politics/shadow/anwar-ibrahim" element={<CanonicalRedirect to="/world/politics/shadow/anwar-ibrahim/" />} />
            <Route path="/politics/shadow/anwar-ibrahim/" element={<CanonicalRedirect to="/world/politics/shadow/anwar-ibrahim/" />} />
            <Route path="/politics/shadow" element={<ShadowPMs />} />
            <Route path="/politics/shadow/" element={<ShadowPMs />} />
            <Route path="/politics/shadow/board" element={<ShadowBoard />} />
            <Route path="/politics/shadow/board/" element={<ShadowBoard />} />
            <Route path="/politics/shadow/derita" element={<DeritaMap />} />
            <Route path="/politics/shadow/derita/" element={<DeritaMap />} />
            {/* 2026-09-25: canonical /world routes (alignment audit — canonical space is /world/*) */}
            <Route path="/world/politics/shadow" element={<ShadowPMs />} />
            <Route path="/world/politics/shadow/" element={<ShadowPMs />} />
            <Route path="/world/politics/shadow/board" element={<ShadowBoard />} />
            <Route path="/world/politics/shadow/board/" element={<ShadowBoard />} />
            <Route path="/world/politics/shadow/derita" element={<DeritaMap />} />
            <Route path="/world/politics/shadow/derita/" element={<DeritaMap />} />

            {/* Vitals, Institution, Discovery */}
            <Route path="/vitals" element={<Navigate to="/vitals/" replace />} />
            <Route path="/institution" element={<InstitutionPage />} />
            <Route path="/institution/" element={<InstitutionPage />} />
            <Route path="/verify" element={<Navigate to="/institution" replace />} />
            <Route path="/verify/" element={<Navigate to="/institution" replace />} />
            <Route path="/compliance" element={<Navigate to="/institution" replace />} />
            <Route path="/compliance/" element={<Navigate to="/institution" replace />} />
            <Route path="/discoveries" element={<Navigate to="/earth" replace />} />
            <Route path="/discoveries/" element={<Navigate to="/earth" replace />} />

            {/* Legal — plain-language, probed facts only */}
            <Route path="/privacy" element={<Privacy />} />
            <Route path="/privacy/" element={<Privacy />} />
            <Route path="/terms" element={<Terms />} />
            <Route path="/terms/" element={<Terms />} />

            {/* Feeds & 404 */}
            <Route path="/rss" element={<Navigate to="/feed.xml" replace />} />
            <Route path="/rss/" element={<Navigate to="/feed.xml" replace />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
          </Suspense>
        </main>
        {!atlasOwned && <ArrowFooter />}
      </div>
  );
}

function RouteLoading() {
  return (
    <div className="mx-auto min-h-screen max-w-[40rem] px-6 py-24 font-mono text-sm text-[#9AA0A8]" role="status" aria-label="Loading">
      Memuat…
    </div>
  );
}

function EarthGlobeRedirect() {
  if (typeof window !== 'undefined') {
    const path = window.location.pathname.startsWith('/earth')
      ? window.location.pathname + window.location.search + window.location.hash
      : '/earth/';
    window.location.replace(path.endsWith('/') || path.includes('.') ? path : path + '/');
  }
  return (
    <div className="mx-auto max-w-[40rem] px-6 py-24 font-mono text-sm text-[#9AA0A8]">
      Loading EARTH globe… <a className="text-[#E4572E] underline" href="/earth/">Continue →</a>
    </div>
  );
}

// 2026-11-22 FI-008 · category alignment.
// A legacy alias URL that must converge on its canonical surface. Uses a FULL page
// load (window.location.replace) rather than a client-side <Navigate>, because the
// canonical surface is a static HTML page: a client-side push would ask the SPA
// router to render it, and the SPA has no route for it (Caddy serves /world/politics/*
// statically with `=404`, so the SPA never sees that path). Guarded against the
// self-redirect loop: if we are already at the target we render the link only.
function CanonicalRedirect({ to }: { to: string }) {
  if (typeof window !== 'undefined' && window.location.pathname !== to) {
    window.location.replace(to);
  }
  return (
    <div className="mx-auto max-w-[40rem] px-6 py-24 font-mono text-sm text-[#9AA0A8]">
      Memindahkan ke <a className="text-[#E4572E] underline" href={to}>{to}</a>…
    </div>
  );
}

function MakcikGptRedirect() {
  const { slug } = useParams();
  return <Navigate to={`/world/makcikgpt/${slug ?? ''}`} replace />;
}

export default App;
