"use strict";

const assert = require("node:assert/strict");
const {exerciseDifficulty} = require("../game/orders.js");
const {exerciseRewardXp, exerciseRewardMultiplier, readExerciseDays} = require("../game/campaign.js");
const {stages} = require("../game/battle-art.js");

function check(baseTpm, losses, initialCost, income, enemy = "area") {
  const actual = exerciseDifficulty(baseTpm, losses, enemy);
  assert.equal(actual.initialCost, initialCost);
  assert(Math.abs(actual.income - income) < 1e-9, `${enemy}・${baseTpm} TPM、敗北${losses}回の敵補給量`);
}

check(0, 0, 0, 0);
check(20, 0, 7, 3.5);
check(100, 1, 31, 26.5 * 0.9);
check(120, 0, 42, 33.25);
for (const [enemy, amounts] of Object.entries({
  area: [7, 13.5, 20, 26.5, 40, 59, 77, 82],
  siege: [7.5, 12, 17, 22, 30, 44, 60, 73],
  guard: [6.5, 11.5, 16, 20.5, 29, 43, 54, 58],
  rush: [7.5, 13, 18, 23.5, 35, 52, 72, 75],
})) {
  [40, 60, 80, 100, 140, 200, 275, 400].forEach((baseTpm, index) =>
    check(baseTpm, 0, [14, 21, 28, 35, 49, 70, 82, 82][index], amounts[index], enemy));
}
check(400, 1, 74, 73 * 0.9, "siege");
check(400, 2, 67, 73 * 0.81, "siege");
check(600, 0, 82, 73, "siege");

assert.equal(exerciseRewardXp({cleared: []}, 5, stages), 0);
assert.equal(exerciseRewardXp({cleared: [40]}, 5, stages), 2600); // 福岡県の増援補正前EXP
assert.equal(exerciseRewardXp({cleared: [35, 40]}, 5, stages), 2300); // 基本EXPより攻略順を優先
const last = stages.find(stage => stage.number === 188);
assert.equal(exerciseRewardXp({cleared: [40], asia: {cleared: [last.id]}}, 5, stages), last.xp * 5);
assert.equal(exerciseRewardXp({cleared: [40], experience: 1e9}, 5, stages), 0);
assert.equal(exerciseRewardXp({cleared: [40], experience: 1e9 - 3}, 5, stages), 3);
const day = "2026-12-02";
const progress = {cleared: [40], exerciseDays: {[day]: {day, attempts: 0}}};
for (const xp of [2600, 2340, 2080, 1820, 1560, 1300, 1040, 780, 780]) {
  assert.equal(exerciseRewardXp(progress, exerciseRewardMultiplier(progress, day), stages), xp);
  progress.exerciseDays[day].attempts++;
}
const tomorrow = "2026-12-03";
assert.equal(exerciseRewardMultiplier(progress, tomorrow), 5);
progress.exerciseDays[tomorrow] = {day: tomorrow, attempts: 1};
assert.equal(exerciseRewardMultiplier(progress, day), 1.5);
assert.equal(exerciseRewardMultiplier(progress, tomorrow), 4.5);

const migrated = readExerciseDays({exercise: {day: tomorrow, best: 321, won: true, attempts: 2, losses: 1, baseTpm: 120}});
assert.equal(migrated.exerciseDays[tomorrow].best, 321);
assert.equal(migrated.exerciseDays[tomorrow].baseTpm, 120);
assert.equal(exerciseRewardMultiplier(migrated, tomorrow), 4);
assert.equal(exerciseRewardMultiplier(migrated, day), 1.5);
assert.equal(exerciseRewardMultiplier(migrated, "2026-12-04"), 5);
assert.equal(exerciseRewardMultiplier(readExerciseDays(migrated), day), 1.5);
console.log("日替わり演習の初期コスト・補給・難易度調整と報酬EXPを確認しました");
