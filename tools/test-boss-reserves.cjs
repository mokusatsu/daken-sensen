"use strict";

const assert = require("node:assert/strict");
const art = require("../game/battle-art.js");
const {bossWaveCount} = require("../game/campaign.js");
const {createBattle, enlist, hitTarget, holdsFront, rules, stepBattle} = require("./battle-engine.cjs");

function stageBattle(name) {
  const stage = art.stages.find(entry => entry.name === name);
  return createBattle(art, 43, {
    reserveCount: bossWaveCount(stage), decks: [stage.enemies.map(unit => unit.id), art.opening[1]],
    auto: [false, false], settings: {teamIncome: [0, 0]},
  });
}

function siege(battle, attacker, power) {
  attacker.u = rules.homes[0];
  attacker.card = {...attacker.card, levelOnePower: power * 4, impactFrames: [0]};
  attacker.attack = {start: battle.time, next: 0};
}

const bosses = country => art.stages.filter(stage => stage.country === country && stage.boss);
assert.deepEqual(bosses("japan").map(bossWaveCount), [1, 1, 2, 2, 3, 3, 2, 4]);
assert.deepEqual(bosses("usa").map(bossWaveCount), [1, 2, 2, 3, 2, 4]);
assert(art.stages.filter(stage => !stage.boss && stage.country !== "chiba").every(stage => bossWaveCount(stage) === 0));
assert.deepEqual(bosses("chiba").map(bossWaveCount), [4, 4, 4, 4, 4, 4]);
const normalChiba = art.stages.filter(stage => stage.country === "chiba" && !stage.boss);
assert.equal(normalChiba.length, 48);
assert(normalChiba.every(stage => bossWaveCount(stage) === 2));
assert.deepEqual(stageBattle("千葉市").reserves.thresholds, [413, 207]);
assert.deepEqual(stageBattle("市原市").reserves.thresholds, [496, 372, 248, 124]);
assert.equal(bossWaveCount(null), 0);
assert.equal(stageBattle("沖縄県").reserves, null);
assert.deepEqual(stageBattle("福岡県").reserves.thresholds, [310]);
assert.deepEqual(stageBattle("三重県").reserves.thresholds, [413, 207]);
assert.deepEqual(stageBattle("静岡県").reserves.thresholds, [465, 310, 155]);

const battle = stageBattle("北海道");
const [enemy, ally] = battle.teams;
const army = Array.from({length: 15}, (_, i) => enlist(battle, 1, ally.cards[i % 5], i % rules.lanes));
const rear = army[14];
const hp = army.map(unit => unit.hp);
assert.deepEqual(battle.reserves.thresholds, [496, 372, 248, 124]);
for (const unit of army.slice(0, -1)) unit.u = rules.homes[0] + (unit.id > 10 ? rules.queueSpacing : 0);
siege(battle, army[0], 150);
siege(battle, army[1], 150);
stepBattle(battle);
assert.equal(battle.reserves.sent, 1);
assert.equal(enemy.health, 373);
assert.equal(battle.reserves.carriedDamage, 53);
assert.equal(battle.front, 500);
assert.deepEqual(army.map(unit => unit.hp), hp);
assert.deepEqual(army.map(unit => unit.lane), army.map((_, index) => index % rules.lanes));
assert(army[10].u >= army[0].u + rules.queueSpacing);
assert(rear.u > 850);
assert(army.some(unit => holdsFront(battle, unit)));
const defenders = battle.units.filter(unit => unit.team === 0);
assert.equal(defenders.length, 9);
assert.equal(defenders.filter(unit => unit.card === enemy.cards[0]).length, 1);
assert(new Set(defenders.filter(unit => holdsFront(battle, unit)).map(unit => unit.lane)).size >= 2);
assert.equal(enemy.cost, rules.initialCost);
assert.equal([...enemy.purchases.values()].reduce((sum, n) => sum + n), 9);
assert.equal(battle.winner, null);

// 各中央戦を突破して次の一撃が届いた状態を作る。
for (const [power, sent, health] of [[40, 2, 280], [1000, 3, 125], [1000, 4, 1], [1, 4, 0]]) {
  battle.units = [army[0]];
  battle.front = null;
  siege(battle, army[0], power);
  stepBattle(battle);
  assert.equal(battle.reserves.sent, sent);
  assert.equal(enemy.health, health);
  assert.equal(battle.winner, health ? null : 1);
}
const baseDamage = [...ally.stats.strikes.values()].reduce((sum, strike) => sum + strike.damage, 0);
assert.equal(baseDamage, rules.baseHealth);

function defendersAfterHit(name, allyCount, wounded, survivors = 0) {
  const b = stageBattle(name);
  for (let i = 0; i < allyCount; i++) {
    const unit = enlist(b, 1, b.teams[1].cards[0], i % rules.lanes);
    if (i < wounded) unit.hp = 1;
    if (!i) siege(b, unit, 400);
  }
  // 守備兵がのけぞっている間に味方の一撃が拠点へ届く。
  for (let i = 0; i < survivors; i++) {
    const unit = enlist(b, 0, b.teams[0].cards[i % 5], i % rules.lanes);
    unit.hp = 7;
    unit.recoil = {from: unit.u, to: unit.u, start: b.time, duration: 1};
  }
  stepBattle(b);
  assert.equal(b.reserves.sent, 1);
  return b.units.filter(unit => unit.team === 0);
}
assert.equal(defendersAfterHit("福岡県", 4, 4).length, 1);
const reused = defendersAfterHit("福岡県", 6, 0, 1);
assert.equal(reused.length, 4);
assert.equal(reused[0].hp, 7);
assert.equal(defendersAfterHit("福岡県", 15, 0, 15).length, rules.unitLimit);
const texas = defendersAfterHit("テキサス州", 15, 0);
assert.equal(texas.length, 5);
assert.equal(texas.filter(unit => unit.card.role === "h").length, 2);
assert(texas.every(unit => texas.filter(other => other.card === unit.card).length <= 2));

function baseDamageByStrike(cardId, level, assault, team) {
  const battle = createBattle(art, 43, {decks:[[cardId], [cardId]], levels:[{[cardId]:level}, {[cardId]:level}]});
  const attacker = enlist(battle, team, battle.teams[team].cards[0], 0);
  const baseTeam = 1 - team;
  if (assault) battle.teams[team].assaultUntil = 6;
  return attacker.card.impactFrames.map((_, strikeIndex) => {
    const before = battle.teams[baseTeam].health;
    hitTarget(battle, attacker, {baseTeam, factor:1, type:attacker.card.type[0]}, 1, strikeIndex);
    return before - battle.teams[baseTeam].health;
  });
}

for (const team of [0, 1]) for (const level of [1, 30, 90]) for (const assault of [false, true]) {
  assert.deepEqual(baseDamageByStrike(1, level, assault, team), assault ? [8] : [5]);
  assert.deepEqual(baseDamageByStrike(8, level, assault, team), assault ? [7, 7] : [5, 5]);
}

console.log("地方ボス14拠点の配分、中央配置、増援の編成、同時攻撃とダメージ繰り越しを確認");
