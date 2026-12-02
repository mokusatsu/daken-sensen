"use strict";

const assert = require("node:assert/strict");
const {exerciseDifficulty} = require("../game/orders.js");
const {exerciseRewardXp} = require("../game/campaign.js");
const {stages} = require("../game/battle-art.js");

function check(baseTpm, losses, initialCost, income) {
  const actual = exerciseDifficulty(baseTpm, losses);
  assert.equal(actual.initialCost, initialCost);
  assert(Math.abs(actual.income - income) < 1e-9, `${baseTpm} TPM、敗北${losses}回の敵補給量`);
}

check(0, 0, 0, 0);
check(40, 0, 14, 4.2);
check(60, 0, 21, 8.46);
check(80, 0, 28, 14.16);
check(160, 0, 56, 43.2);
check(180, 0, 63, 46.71);
check(200, 0, 70, 49.8);
check(400, 0, 82, 58.515);
check(400, 2, 67, 47.39715);
check(200, 3, 51, 36.3042);

assert.equal(exerciseRewardXp({cleared: []}, stages), 0);
assert.equal(exerciseRewardXp({cleared: [40]}, stages), 2600); // 福岡県の増援補正前EXP
assert.equal(exerciseRewardXp({cleared: [35, 40]}, stages), 2300); // 基本EXPより攻略順を優先
const last = stages.find(stage => stage.number === 188);
assert.equal(exerciseRewardXp({cleared: [40], asia: {cleared: [last.id]}}, stages), last.xp * 5);
console.log("日替わり演習の初期コスト・補給・難易度調整と報酬EXPを確認しました");
