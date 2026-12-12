import assert from "node:assert/strict";
import fs from "node:fs";
import Module from "node:module";
const filename = new URL("../sites/arif-fazil.com/public/earth/macrostrat-ingestion/jmg_normalize.js", import.meta.url).pathname;
const mod = new Module(filename);
mod.filename = filename;
mod.paths = Module._nodeModulePaths("/");
mod._compile(fs.readFileSync(filename, "utf8"), filename);
const { normalizeJmgToMacrostrat } = mod.exports;

const kinabalu = normalizeJmgToMacrostrat({
  OBJECTID: 1221, FNM: "Geological Lithodemic Unit", GLN: "Unknown lithodeme",
  GLL: "LMiPi", GAM: 222, GAX: 223, NAM: "Sabah",
  GFD: "Adamellite and granodiorite at G. Kinabalu"
}, 26);
assert.equal(kinabalu.strat_name, null);
assert.equal(kinabalu.unit_code, "LMiPi");
assert.equal(kinabalu.name_basis, "map_symbol");
assert.equal(kinabalu.age_basis, "coded_epoch_bounds");
assert.equal(kinabalu.age_precision, "epoch");
assert.equal(kinabalu.best_b_age, 23.03);
assert.equal(kinabalu.best_t_age, 2.58);
assert.ok(kinabalu.age_warning && kinabalu.age_warning.includes("UNKNOWN"));
assert.ok(kinabalu.literature_note && kinabalu.literature_note.includes("7"));
assert.notEqual(kinabalu.color, "#FFFF66");
assert.equal(kinabalu.color_role, "display colour, not source attribute");

const recent = normalizeJmgToMacrostrat({ GAM: 100, GAX: 100, GLN: "Marine clay", FNM: "Geological Lithostratigraphic Unit" }, 0);
assert.notEqual(recent.best_b_age, 100);
assert.notEqual(recent.best_t_age, 100);
assert.ok(recent.best_b_age < 1);

const named = normalizeJmgToMacrostrat({ GLN: "Kelabit formation", FNM: "Geological Lithostratigraphic Unit", GLL: "P6Kb", GAM: 225, GAX: 225 }, 28);
assert.equal(named.strat_name, "Kelabit formation");
assert.equal(named.name_basis, "formation");

const unknown = normalizeJmgToMacrostrat({ GLN: "Unknown lithodeme", FNM: "Geological Lithodemic Unit", GLL: "X1", GAM: 330, GAX: 330 }, 12);
assert.equal(unknown.strat_name, null);
assert.equal(unknown.name_basis, "map_symbol");
assert.equal(unknown.unit_code, "X1");

console.log("PASS jmg normalizer");
