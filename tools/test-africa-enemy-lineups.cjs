"use strict";

const assert = require("node:assert/strict");
const {units, typeCodes, multiplier} = require("../game/character-catalog.js");
const {campaignStages} = require("../game/campaign.js");
const assets = require("./stage-map/africa-assets.json");
const art = require("../game/battle-art.js");

const stages = art.stages.filter(stage => stage.country === "africa");
assert.equal(stages.length, 55);
assert.deepEqual(stages, campaignStages(assets, "africa"));
assert.equal(stages[0].averageEnemyLevel, 81);
assert.equal(stages.at(-1).averageEnemyLevel, 126.6);

const available = new Set([
  ...art.opening[1],
  ...art.stages.filter(stage => stage.country !== "africa" && stage.country !== "chiba").map(stage => stage.recruit),
]);
for (const stage of stages) {
  const ids = stage.enemies.map(enemy => enemy.id);
  const enemies = ids.map(id => units[id - 1]);
  const label = stage.name;
  available.add(stage.recruit);
  assert.equal(ids.length, 5, label);
  assert.equal(new Set(ids).size, 5, label);
  assert.equal(ids[0], stage.recruit, label);
  assert(ids.every(id => available.has(id)), label + " に未登場のキャラがいます");
  assert.equal(stage.enemies.reduce((sum, enemy) => sum + enemy.level, 0) / 5,
    stage.averageEnemyLevel, label);
  const weaknesses = typeCodes.filter(attack => {
    const factors = enemies.map(unit => unit.type.reduce((factor, type) =>
      factor * art.matchups[attack][type], 1));
    assert.deepEqual(factors, enemies.map(unit => multiplier(attack, unit.type)), label);
    return factors.every(factor => factor >= 1) && factors.filter(factor => factor >= 2).length >= 3;
  });
  assert(weaknesses.length, label + " の敵編成に共通の弱点がありません");
}

console.log("アフリカ55拠点の共通弱点、門番、登場順、敵レベル、地図と戦闘の編成一致を確認");
