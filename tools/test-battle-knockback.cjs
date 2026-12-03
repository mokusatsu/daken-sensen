"use strict";

const assert = require("node:assert/strict");
const art = require("../game/battle-art.js");
const {activeUnit, bestTarget, createBattle, enlist, fight, hitTarget, laneStop, rules, stepBattle} = require("./battle-engine.cjs");

function fixture(enemyCount = 1, allyCount = 1, front = 500) {
  const battle = createBattle(art, 1, {auto:[false, false], decks:[[3], [1]]});
  battle.front = front;
  const teams = [enemyCount, allyCount].map((count, team) => Array.from({length:count}, (_, lane) => {
    const unit = enlist(battle, team, battle.teams[team].cards[0], lane);
    unit.u = laneStop(battle, team);
    unit.readyAt = Infinity;
    return unit;
  }));
  return [battle, ...teams];
}

function strikeNow(battle, unit) {
  unit.attack = {start:battle.time - unit.card.impactFrames[0] / battle.data.fps, next:0};
}

for (const attackingTeam of [0, 1]) {
  const [battle, ...teams] = fixture();
  const [attacker] = teams[attackingTeam];
  const [defender] = teams[1-attackingTeam];
  const direction = rules.directions[attackingTeam];
  const oldFront = battle.front;
  const start = attacker.u;
  strikeNow(battle, attacker);
  hitTarget(battle, attacker, {unit:defender, type:attacker.card.type[0], factor:2});
  stepBattle(battle);
  assert.equal(battle.front, null);
  assert.equal(attacker.attack, null);
  assert.ok(defender.returnTo !== null);
  for (let frame = 0; frame < 180 && battle.front === null; frame++) {
    stepBattle(battle);
    assert.ok((defender.u - attacker.u) * direction >= rules.gap * 2 - .05);
  }
  assert.ok(battle.front !== null && (battle.front - oldFront) * direction > 5);
  assert.ok((attacker.u - start) * direction > 5);
  stepBattle(battle);
  assert.ok(activeUnit(defender));
}

{
  const [battle, [first, second], [ally]] = fixture(2);
  strikeNow(battle, ally);
  hitTarget(battle, ally, {unit:first, type:ally.card.type[0], factor:1});
  const hp = second.hp;
  fight(battle);
  assert.ok(second.hp < hp);
}

{
  const [battle, [first, second], allies] = fixture(2, 2);
  first.hp = 1;
  second.lane = 3;
  allies.forEach(unit=>strikeNow(battle, unit));
  const hp = second.hp;
  fight(battle);
  assert.ok(first.hp <= 0);
  assert.ok(second.hp < hp);
}

{
  const [battle, [enemy], allies] = fixture(1, 2);
  allies.forEach(unit=>strikeNow(battle, unit));
  fight(battle);
  assert.equal(battle.teams[1].stats.hits, 2);
  stepBattle(battle);
  assert.equal(battle.front, null);
}

{
  const [battle, enemies, [ally]] = fixture(2);
  hitTarget(battle, ally, {unit:enemies[0], type:ally.card.type[0], factor:1});
  stepBattle(battle);
  assert.equal(battle.front, 500);
}

for (const attackingTeam of [0, 1]) {
  const baseTeam = 1 - attackingTeam;
  const direction = rules.directions[attackingTeam];
  const [battle, ...teams] = fixture(1, 1, rules.homes[baseTeam] - direction * rules.gap);
  const [attacker] = teams[attackingTeam];
  const [defender] = teams[baseTeam];
  hitTarget(battle, attacker, {unit:defender, type:attacker.card.type[0], factor:4});
  attacker.readyAt = 0;
  let siegeTarget = false;
  for (let frame = 0; frame < 90 && defender.returnTo !== null; frame++) {
    stepBattle(battle);
    if (bestTarget(battle, attacker)?.baseTeam === baseTeam) siegeTarget = true;
    assert.ok((defender.u - attacker.u) * direction > 0);
    if (battle.teams[baseTeam].health < rules.baseHealth) break;
  }
  assert.equal(siegeTarget, true);
  assert.ok(defender.hp > 0 && defender.returnTo !== null);
  assert.ok(battle.teams[baseTeam].health < rules.baseHealth);
  attacker.attack = null;
  attacker.readyAt = Infinity;
  for (let frame = 0; frame < 90 && battle.front === null; frame++) stepBattle(battle);
  assert.ok(battle.front !== null);
  assert.equal(bestTarget(battle, attacker)?.unit, defender);
}

{
  const [battle, [enemy], [ally]] = fixture(1, 1, rules.homes[0] + rules.gap + 12);
  hitTarget(battle, ally, {unit:enemy, type:ally.card.type[0], factor:.25});
  ally.readyAt = 0;
  for (let frame = 0; frame < 60 && enemy.returnTo !== null; frame++) {
    stepBattle(battle);
    assert.notEqual(bestTarget(battle, ally)?.baseTeam, 0);
  }
  assert.equal(battle.teams[0].health, rules.baseHealth);
}

console.log("ノックバック後の前進・標的変更・同時打撃と、拠点前の限界からの攻城を確認しました");
