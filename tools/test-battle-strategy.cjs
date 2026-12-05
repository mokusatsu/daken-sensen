"use strict";

const assert = require("node:assert/strict");
const {readFileSync} = require("node:fs");
const {resolve} = require("node:path");
const vm = require("node:vm");
const art = require("../game/battle-art.js");
const {allyLevel, allyLevelCap} = require("../game/campaign.js");
const LevelGrowth = require("../game/level-growth.js");
const scope = vm.createContext({art, allyLevel, allyLevelCap, LevelGrowth});
for (const file of ["battle-engine.cjs", "../game/strategy-text.js", "game/battle-review.js"]) {
  vm.runInContext(readFileSync(resolve(__dirname, file), "utf8"), scope, {filename: file});
}

const cards = Object.fromEntries(art.cards.map(card => [card.name, card.id]));
const target = cards["台所どら丸"], sniper = cards["網目こがし"], guard = cards["団子あぶり名人"];
const starters = art.opening[1];
function recommend(members, slots, drill = false) {
  scope.session = {state: {members, slots, levels: {}, cleared: []}};
  scope.drill = drill;
  scope.stage = art.stages[0];
  scope.battle = scope.createBattle(art, 1, {decks: [[target], slots.filter(Boolean)]});
  return scope.battleStrategy(scope.reviewBattle(scope.battle));
}

const members = [...starters, sniper, guard];
const first = recommend(members, [...starters.slice(0, 4), null]);
assert.match(first.types[1], /^敵の「台所どら丸」は/);
assert.match(first.roles[1], /^敵の「台所どら丸」は.*遠くから狙う仲間（狙撃）や前で踏ん張る仲間（重前衛）/);
assert.equal(first.picks.length, 1);
assert.equal(first.formation.unit, sniper);
assert.equal(first.formation.slot, 5);

const fullTeam = [sniper, ...starters.slice(0, 4)];
const second = recommend(members, fullTeam);
assert.match(second.picks[0][0], /網目こがし.*チームにいる/);
assert.match(second.picks[1][0], /もう1体.*団子あぶり名人/);
assert.equal(second.formation.unit, guard);
assert.notEqual(fullTeam[second.formation.slot - 1], sniper);

const lastOnBench = recommend(members, [sniper, guard, ...starters.slice(0, 3)]);
assert(starters.slice(3).includes(lastOnBench.formation.unit));
for (const advice of [recommend(fullTeam, fullTeam), recommend(members, fullTeam, true)]) {
  assert.equal(advice.picks.length, 1);
  assert.equal(advice.formation, undefined);
  assert.match(advice.action, /再挑戦/);
}
console.log("攻略のおすすめ：第1候補、未編成の第2候補、空き枠、全員編成済み、演習を確認");
