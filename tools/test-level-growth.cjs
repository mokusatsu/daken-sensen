"use strict";

const assert = require("node:assert/strict");
const LevelGrowth = require("../game/level-growth.js");
const art = require("../game/battle-art.js");
const {balance, makeCard, createBattle, pickAutoCard} = require("./battle-engine.cjs");

const expected = [
  [1, 1.00000000, 1.00000000],
  [10, 1.85173023, 1.96786014],
  [20, 3.57853710, 4.12193857],
  [30, 6.07695110, 7.00438145],
  [40, 9.35834762, 10.40973822],
  [50, 13.85295880, 14.84830169],
  [60, 19.81401234, 20.47129881],
  [70, 26.57272777, 26.72432658],
  [80, 33.70872984, 33.47105387],
  [90, 41.61708118, 41.07678091],
  [99, 49.40793553, 48.67533601],
];

for (const [level, expectedHp, expectedPower] of expected) {
  const actual = LevelGrowth.levelMultipliers(level);
  assert(Math.abs(actual.hp - expectedHp) < 1e-8, `Lv.${level} hp mismatch: ${actual.hp}`);
  assert(Math.abs(actual.power - expectedPower) < 1e-8, `Lv.${level} power mismatch: ${actual.power}`);
}

for (const weird of [0, -5, 100, 999, NaN, Infinity, -Infinity, 10.4, undefined, null]) {
  assert.doesNotThrow(() => LevelGrowth.levelMultipliers(weird));
  assert.doesNotThrow(() => LevelGrowth.levelMultipliers(weird, "legacy"));
  assert.doesNotThrow(() => LevelGrowth.statAtLevel(116, weird, "hp"));
  assert.doesNotThrow(() => LevelGrowth.statsAtLevel(116, 21, weird));
}

assert.deepEqual(LevelGrowth.levelMultipliers(0), LevelGrowth.levelMultipliers(1));
assert.deepEqual(LevelGrowth.levelMultipliers(-5), LevelGrowth.levelMultipliers(1));
assert(LevelGrowth.levelMultipliers(100).hp > LevelGrowth.levelMultipliers(99).hp);
assert(LevelGrowth.levelMultipliers(130).power > LevelGrowth.levelMultipliers(126).power);
assert(LevelGrowth.levelMultipliers(160).hp > LevelGrowth.levelMultipliers(130).hp);
assert.deepEqual(LevelGrowth.levelMultipliers(999), LevelGrowth.levelMultipliers(160));
assert.deepEqual(LevelGrowth.levelMultipliers(10.4), LevelGrowth.levelMultipliers(10));

for (const level of [1, 10, 50, 99]) {
  assert.equal(LevelGrowth.statAtLevel(116, level, "hp", "legacy"), Math.round(116 * (level + 9) / 10));
  assert.equal(LevelGrowth.statAtLevel(21, level, "power", "legacy"), Math.round(21 * (level + 9) / 10));
}

const sampleCard = art.cards[0];
const baseCard = makeCard(sampleCard, 1);
const curve50 = makeCard(sampleCard, 50);
const legacy50 = makeCard(sampleCard, 50, balance, "legacy");
assert.equal(curve50.hp, LevelGrowth.statAtLevel(baseCard.hp, 50, "hp", "curve"));
assert.equal(curve50.power, LevelGrowth.statAtLevel(baseCard.levelOnePower, 50, "power", "curve"));
assert.equal(curve50.levelOnePower, baseCard.levelOnePower);
assert.equal(legacy50.hp, Math.round(baseCard.hp * (50 + 9) / 10));
assert.equal(legacy50.power, Math.round(baseCard.levelOnePower * (50 + 9) / 10));
assert.equal(legacy50.levelOnePower, baseCard.levelOnePower);

const battleCurve = createBattle(art, 1, {
  decks: [[sampleCard.id], [sampleCard.id]],
  levels: [{[sampleCard.id]: 50}, {[sampleCard.id]: 50}],
});
assert.equal(battleCurve.teams[0].cards[0].hp, curve50.hp);
assert.equal(battleCurve.teams[1].cards[0].power, curve50.power);

const battleLegacy = createBattle(art, 1, {
  decks: [[sampleCard.id], [sampleCard.id]],
  levels: [{[sampleCard.id]: 50}, {[sampleCard.id]: 50}],
  levelGrowth: "legacy",
});
assert.equal(battleLegacy.teams[0].cards[0].hp, legacy50.hp);
assert.equal(battleLegacy.teams[1].cards[0].power, legacy50.power);

const sameCostCards = [];
const byCost = new Map();
for (const card of art.cards) {
  const built = makeCard(card, 1);
  if (!byCost.has(built.cost)) byCost.set(built.cost, []);
  byCost.get(built.cost).push(built);
}
for (const group of byCost.values()) {
  if (group.length >= 2) {
    sameCostCards.push(group[0], group[1]);
    break;
  }
}
const otherCostCard = [...byCost.values()].find(group => group[0].cost !== sameCostCards[0].cost)[0];
assert.equal(sameCostCards.length, 2);
assert.ok(otherCostCard);

const [cardA, cardB] = sameCostCards;
function countAutoPicks(bias, draws = 1000) {
  const b = createBattle(art, 12345, {
    decks: [[otherCostCard.id], [cardA.id, cardB.id]],
    levels: [{}, {[cardA.id]: 50, [cardB.id]: 1}],
    autoStrategy: [null, bias],
  });
  const army = b.teams[1];
  const counts = {[cardA.id]: 0, [cardB.id]: 0};
  for (let i = 0; i < draws; i++) counts[pickAutoCard(army, army.cards).id]++;
  return counts;
}

const highCounts = countAutoPicks("high");
assert.ok(highCounts[cardA.id] > highCounts[cardB.id] * 2, `high bias should strongly prefer Lv.50: ${JSON.stringify(highCounts)}`);
assert.ok(highCounts[cardB.id] > 0, `Lv.1 should still be selected occasionally: ${JSON.stringify(highCounts)}`);

const lowCounts = countAutoPicks("low");
assert.ok(lowCounts[cardA.id] > lowCounts[cardB.id], `low bias should still prefer Lv.50: ${JSON.stringify(lowCounts)}`);
assert.ok(
  lowCounts[cardA.id] / lowCounts[cardB.id] < highCounts[cardA.id] / highCounts[cardB.id],
  `low bias should dampen level skew compared to high bias: low=${JSON.stringify(lowCounts)} high=${JSON.stringify(highCounts)}`,
);

const blockedBattle = createBattle(art, 99, {
  decks: [[otherCostCard.id], [cardA.id, cardB.id, otherCostCard.id]],
  levels: [{}, {[cardA.id]: 50, [cardB.id]: 1, [otherCostCard.id]: 1}],
  autoStrategy: [null, "high"],
});
blockedBattle.teams[1].autoStrategy.recentCosts = [cardA.cost, cardA.cost];
for (let i = 0; i < 20; i++) {
  const picked = pickAutoCard(blockedBattle.teams[1], blockedBattle.teams[1].cards);
  assert.equal(picked.cost, otherCostCard.cost);
}

console.log("レベルアップ補正（micro31_0.44 / 従来方式切替 / 範囲外安全処理 / レベル考慮自動出撃）を確認しました");
