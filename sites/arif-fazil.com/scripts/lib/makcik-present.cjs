/**
 * makcik-present.cjs — ONE presentation source for MakcikGPT (zen step 2, 2026-12-30).
 *
 * Metadata SOT stays src/data/essays.json (via makcik-source.cjs).
 * This file owns only how that metadata is SHOWN to a human: series labels,
 * seal wording, the start-here list, and the colour tokens.
 * Consumers: generate-agent-shells.cjs (live hub), generate-makcik-index.cjs
 * (agent index), and src/data/makcikgpt/present.generated.ts (React page).
 */

// Mirror of sites/shared/design-system/design-tokens.css (ORTHOGONAL ZEN).
// tests/makcik-present.test.cjs fails the build if these drift.
const ZEN = {
  carbon: "#0A0B0D", "carbon-2": "#11141A", "carbon-3": "#171B22",
  bone: "#E8E6DF", "bone-dim": "#B8B6AE", muted: "#9AA0A8",
  structure: "#30343B", "structure-hover": "#3F454F",
  sovereign: "#E63946", intelligence: "#326BFF", humanity: "#FFD600",
};

const SERIES = {
  GENESIS: { label: "Manusia & Makna", topic: "cinta, kesaksian, realiti, pilihan" },
  DOSSIER: { label: "Dosier Siasatan", topic: "satu isu, disiasat sampai habis" },
  M1: { label: "Tenaga", topic: "PETRONAS, minyak, gas, rightsizing" },
  M2: { label: "Tadbir Urus", topic: "gas Sarawak, SEARAH, Bernama, kedaulatan" },
  M3: { label: "Teknologi & Kedaulatan", topic: "YTL, ILMU, AI, monopoli" },
  M4: { label: "Ekonomi Rakyat", topic: "Johor, harga harian, rakyat" },
  M5: { label: "Politik", topic: "DAP, Anwar, Loke, Sam Altman" },
  M6: { label: "PETRONAS", topic: "Taufik, Kingtime, Sarawak, kontrak" },
};
const SERIES_ORDER = ["GENESIS", "M1", "M2", "M3", "M4", "M5", "M6", "DOSSIER"];

const START = [
  ["apa-lagi-manusia-mahu", "kalau hang ajak tadi, aku mai"],
  ["apa-yang-disaksikan", "kos sebenar sebuah kehadiran"],
  ["cerita-selepas-fakta", "kenapa hajat itu tersembunyi"],
  ["ada-apa-dengan-cinta", "kaedah yang sama, domain lain"],
];

// F2: only essays.json decides. null / "0" = draft. Never coerce to 999.
function isSealed(seal) { return String(seal) === "999"; }
const SEAL_TEXT = { sealed: "Dah disemak · Meterai 999", draft: "Draf · belum dimeterai" };
function sealLabel(p) { return isSealed(p && p.seal) ? SEAL_TEXT.sealed : SEAL_TEXT.draft; }

const CORRECTION_URL = "https://github.com/ariffazil/arif-fazil.com/issues/new?title=Pembetulan%20MakcikGPT";

module.exports = { ZEN, SERIES, SERIES_ORDER, START, SEAL_TEXT, isSealed, sealLabel, CORRECTION_URL };
