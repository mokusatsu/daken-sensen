"use strict";

const assert = require("node:assert/strict");
const {stages} = require("../game/battle-art.js");
const {deck} = require("../game/orders.js");
const {RomajiEngine} = require("./typing/romaji-engine.cjs");

function prompts(stage, role, count, speeds = [0], seed = 42) {
  const {first, next} = deck(stage, role, seed, speeds[0]);
  return [first, ...Array.from({length: count - 1}, (_, index) => next(speeds[(index + 1) % speeds.length]))];
}

function checkTyping([word, reading]) {
  assert.match(reading, /^[ぁ-ゖー]+$/, word);
  const engine = new RomajiEngine(reading);
  for (const key of engine.guide) assert(engine.step(key).accepted, word);
  assert(engine.isCompleted, word);
}

const common = new Map();
for (const role of ["m", "w", "l", "c", "h"]) {
  const pool = new Map(prompts({number: 3, boss: true}, role, 300));
  assert.equal(pool.size, 300, role);
  for (const [word, reading] of pool) {
    if (common.has(word)) assert.equal(common.get(word), reading, word);
    common.set(word, reading);
  }
}
assert.equal(common.size, 500);
assert.equal(common.get("道を開け"), "みちをひらけ");
for (const pair of common) checkTyping(pair);

const forbiddenTemplates = [
  "へ進む", "からの便り", "への道を探す", "を地図に記す",
  "まではこの道", "を地図に記録", "を望む", "行きの便", "へはこの道", "にも寄ろう", "の写真を撮る",
  "に向かおう", "の案内板", "の方角へ", "に到着", "で合流しよう", "を目印に", "の写真が届いた",
  "で集合", "が見えた", "の向こうに雲", "で点呼", "の手前まで", "が見えてきた", "も地図で探そう",
  "を経由", "の周辺を確認", "に朝日が差す", "へ出発", "まであと少し", "を見に行こう", "の記録を取る",
  "で地図を広げる", "で石を磨く", "で土を掘る", "で地層を調べる", "で結晶を発見", "で標本を集める",
];

const local = new Set();
const isLocal = ([word]) => !common.has(word);
assert.equal(stages.filter(stage => stage.country === "japan").length, 47);
assert.equal(stages.filter(stage => stage.country === "usa").length, 50);
assert.equal(stages.filter(stage => stage.country === "eu").length, 45);
assert.equal(stages.filter(stage => stage.country === "asia").length, 46);
assert.equal(stages.filter(stage => stage.country === "africa").length, 55);
assert.equal(stages.filter(stage => stage.country === "chiba").length, 54);
assert.equal(stages.filter(stage => stage.country === "latam").length, 35);
for (const stage of stages) {
  const label = stage.name;
  const sequence = prompts(stage, "m", 140, [0, 75, 150, 225, 300]);
  if (stage.number === 1) assert.deepEqual(sequence[0], ["前へ", "まえへ"]);
  for (let i = 0; i < sequence.length; i += 10) {
    assert.equal(sequence.slice(i, i + 10).filter(isLocal).length, 3, label);
  }
  const localPrompts = sequence.filter(isLocal);
  const uniqueLocal = new Map(localPrompts.slice(0, 20));
  assert.equal(uniqueLocal.size, 20, label);
  assert.deepEqual(new Map(localPrompts.slice(20, 40)), uniqueLocal, label);
  assert.notEqual(localPrompts[19][0], localPrompts[20][0], label);
  assert.notEqual(localPrompts[39][0], localPrompts[40][0], label);
  assert(uniqueLocal.has(stage.country === "japan" ? label.replace(/[都府県]$/, "") : label), label);
  if (stage.country === "japan" && stage.id === 36) {
    for (const topic of ["鳴門", "すだち", "半田そうめん", "でこまわし", "そば米雑炊"]) {
      assert.equal([...uniqueLocal.keys()].filter(word => word.includes(topic)).length, 1, topic);
    }
  }
  for (const pair of uniqueLocal) {
    assert(!pair[0].startsWith("絵はがきの"), `${label}: ${pair[0]}`);
    assert(!/[A-Za-z0-9Ａ-Ｚａ-ｚ０-９]/.test(pair[0]), `${label}: ${pair[0]}`);
    assert(!forbiddenTemplates.some(tpl => pair[0].endsWith(tpl)), `${label}: ${pair[0]}`);
    assert(!local.has(pair[0]), pair[0]);
    local.add(pair[0]);
    checkTyping(pair);
  }
}
assert.equal(local.size, 6640);

const sampleStage = stages.find(stage => stage.country === "japan" && stage.id === 27);
const seeds = Array.from({length: 20}, (_, index) => Math.imul(index + 1, 2654435761));
const sampleStages = [
  sampleStage,
  stages.find(stage => stage.country === "usa" && stage.id === 6),
  stages.find(stage => stage.country === "eu" && stage.id === 5),
  stages.find(stage => stage.country === "asia" && stage.id === 33),
  stages.find(stage => stage.country === "africa" && stage.id === 55),
  stages.find(stage => stage.country === "chiba" && stage.id === 1),
  stages.find(stage => stage.country === "latam" && stage.id === 1),
  stages.find(stage => stage.country === "latam" && stage.id === 10),
];
for (const targetStage of sampleStages) {
  const averages = [0, 150, 300].map(tpm => {
    const sample = seeds.flatMap(seed => prompts(targetStage, "m", 30, [tpm], seed));
    return [sample.filter(pair => !isLocal(pair)), sample.filter(isLocal)].map(group =>
      group.reduce((sum, [, reading]) => sum + new RomajiEngine(reading).canonicalLength, 0) / group.length);
  });
  for (const index of [0, 1]) {
    assert(averages[0][index] < averages[1][index] && averages[1][index] < averages[2][index],
      `${targetStage.country}:${targetStage.id} (${index})`);
  }
}
assert.deepEqual(prompts(sampleStage, "m", 40, [300]), prompts(sampleStage, "m", 40, [600]));
assert.notDeepEqual(prompts(sampleStage, "m", 10, [150], seeds[0]).map(isLocal),
  prompts(sampleStage, "m", 10, [150], seeds[1]).map(isLocal));
const drillStage = {name: "日替わり演習", number: 12, boss: false};
assert(prompts(drillStage, "m", 70).every(([word]) => common.has(word)));
console.log("共通500題とご当地6,640題の入力、30%の種別抽選、TPM別の長さ、ご当地題の一巡までの重複防止を確認");
