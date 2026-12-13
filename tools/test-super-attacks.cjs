"use strict";

const assert = require("node:assert/strict");
const art = require("../game/battle-art.js");
const orders = require("../game/orders.js");
const superMoves = require("../game/super-attacks.js");
const {createBattle, earnSuper, enlist, fight, stepBattle, bestTarget, hitTarget, holdsFront} = require("./battle-engine.cjs");

function fixture(enemy = 1, ally = 21, seed = 42) {
  const battle = createBattle(art, seed, {superMoves, decks: [[enemy], [ally]], auto: [false, false]});
  battle.front = 500;
  function add(team, lane = 4) {
    const unit = enlist(battle, team, battle.teams[team].cards[0], lane);
    Object.assign(unit, {u: team ? 516 : 484, readyAt: Infinity, hp: 10000});
    return unit;
  }
  return {battle, add};
}

{
  const {battle, add} = fixture();
  const score = orders.scorecard();
  for (const accepted of [true, true, false, true, ...Array(9).fill(true)]) {
    orders.strike(score, {accepted, completed: accepted});
    if (accepted) earnSuper(battle, score.chain);
  }
  fight(battle);
  assert.equal(score.longest, 9);
  assert.equal(score.charge, orders.fullCharge);
  assert.equal(battle.supers.pending, 7);
  orders.strike(score, {accepted: false});
  for (let i = 0; i < 3; i++) {
    orders.strike(score, {accepted: true, completed: true});
    earnSuper(battle, score.chain);
  }
  assert.equal(score.chain, 2);
  const actor = add(1);
  fight(battle);
  assert.equal(battle.supers.pending, 7);
  const enemy = add(0);
  actor.attack = {start: 0, next: 0};
  fight(battle);
  assert.equal(actor.attack, null);
  assert.equal(battle.supers.pending, 6);
  enemy.hp = 0;
  battle.time = .8;
  fight(battle);
  assert.equal(battle.supers.pending, 7);
  assert.equal(actor.superCast, null);
}

// 範囲攻撃の主標的は無敵のまま、隣の味方は通常どおり被弾する。
{
  const {battle, add} = fixture(12);
  const enemy = add(0), actor = add(1);
  enemy.attack = {start: -enemy.card.impactFrames[0] / art.fps, next: 0};
  earnSuper(battle, 3);
  fight(battle);
  const neighbor = add(1, 5);
  assert.equal(bestTarget(battle, enemy).unit, actor);
  assert(holdsFront(battle, actor));
  enemy.attack = {start: -1, next: 0};
  fight(battle);
  assert(neighbor.hp < 10000 && neighbor.slowedUntil > 0);
  assert.equal(battle.teams[0].stats.hits, 1);
  battle.time = .799;
  hitTarget(battle, enemy, bestTarget(battle, enemy), .28);
  assert.equal(actor.hp, 10000);
  assert.equal(actor.recoil, null);
  assert.equal(actor.slowedUntil, 0);
  battle.time = .8;
  fight(battle);
  hitTarget(battle, enemy, bestTarget(battle, enemy));
  assert(actor.hp < 10000);
}

// 発射後に離脱しても全段が命中し、範囲外には届かない。
{
  const {battle, add} = fixture();
  const actor = add(1), main = add(0), second = add(0, 6), far = add(0, 7), rear = add(0, 5);
  rear.u -= 53;
  rear.card = {...rear.card, speed: 0};
  battle.teams[1].assaultUntil = 1;
  earnSuper(battle, 3);
  fight(battle);
  for (let i = 0; i < 48; i++) stepBattle(battle);
  assert(actor.superCast.released);
  actor.hp = 0;
  for (let i = 0; i < 120; i++) stepBattle(battle);
  const normal = Math.round(actor.card.power * 1.5 / actor.card.impactFrames.length) * actor.card.impactFrames.length;
  assert.equal(10000 - main.hp, 2 * normal);
  assert.equal(10000 - second.hp, normal);
  assert.equal(far.hp, 10000);
  assert.equal(rear.hp, 10000);
  assert.equal(battle.teams[1].stats.damage, normal * 3);
  assert.equal(battle.teams[1].stats.splash, 3);
  assert.equal(battle.supers.casts.length, 0);
}

{
  const {battle, add} = fixture(1, 8);
  battle.front = null;
  const actor = add(1);
  actor.u = battle.settings.homes[0];
  earnSuper(battle, 3);
  fight(battle);
  for (let i = 0; i < 70; i++) stepBattle(battle);
  assert.equal(battle.settings.baseHealth - battle.teams[0].health, 2 * Math.round(actor.card.levelOnePower / 4));
}

// ほのおの3段攻撃。1段目で主対象が倒れ、残りは巻き込みだけが命中する。
{
  const {battle, add} = fixture();
  add(1);
  const main = add(0);
  main.hp = 1;
  add(0, 5);
  add(0, 6);
  earnSuper(battle, 4);
  fight(battle);
  for (let i = 0; i < 99; i++) stepBattle(battle);
  const sounds = battle.effects.filter(effect => effect.superSound);
  assert.deepEqual(sounds.map(hit => hit.strikeIndex), [0, 1, 2]);
  assert.deepEqual(sounds.map(hit => hit.splash), [false, true, true]);
  assert(sounds.every(hit => hit.type === "F" && hit.soundIndex === 0));
}

const selected = new Set();
for (const seed of [1, 1000, 2000]) {
  const {battle, add} = fixture(1, 1, seed);
  add(0); add(1); add(1);
  earnSuper(battle, 3);
  fight(battle);
  assert.equal(battle.supers.casts.length, 1);
  selected.add(battle.supers.casts[0].actor.id);
}
assert.equal(selected.size, 2);
console.log("スーパー攻撃の発動・タメ中の被弾・範囲・攻城・発射後の離脱を確認しました。");
