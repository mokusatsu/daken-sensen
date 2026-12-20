"use strict";
const assert = require("node:assert/strict");
const {initialTicketGrant, victoryTickets, readExerciseDays} = require("../game/campaign.js");
const art = require("../game/battle-art.js");
const {createBattle, equipSupplies, deployTransport, enlist, advanceUnits, deploy, hitTarget, stepBattle, laneStop, holdsFront, rules} = require("./battle-engine.cjs");

const japan = art.stages.filter(stage => stage.country === "japan");
const usa = art.stages.filter(stage => stage.country === "usa");
const base = japan[0];
const boss = japan.find(stage => stage.boss);
const replay = [base.id];
assert.equal(victoryTickets(base, [], 47, "japan"), 2);
assert.equal(victoryTickets(boss, [], 47, "japan"), 5);
assert.equal(victoryTickets(boss, replay, 2, "japan"), 10);
assert.equal(victoryTickets(base, replay, 47, "japan", null, () => .9), 1);
for (const [roll, expected] of [[.499, 1], [.5, 0]]) {
  assert.equal(victoryTickets(base, replay, 47, "usa", null, () => roll), expected);
  assert.deepEqual([0,1,2,3].map(wins => victoryTickets(null, [], 0, null, {wins}, () => roll)), [2,1,expected,expected]);
}
const day = "2026-01-01";
for (const wins of [undefined, 2, 7]) {
  const saved = readExerciseDays({exerciseDays:{[day]:{won:true, wins, attempts:10}}});
  assert.equal(saved.exerciseDays[day].wins, wins ?? 1);
}
const prior = {cleared:japan.map(stage => stage.id), usa:{cleared:usa.slice(0,3).map(stage => stage.id)}};
assert.equal(initialTicketGrant(prior, art.stages), 39 * 2 + 7 * 5 + 10 + 3 * 2);

function battleWith(ids) {
  const battle = createBattle(art, 1, {auto:[false,false], decks:[[3], [1,2,3,4,5]]});
  equipSupplies(battle, ids, {}, 6);
  return battle;
}
const wire = battleWith(["barbed_wire","dispatch_bike"]);
const enemy = enlist(wire, 0, wire.teams[0].cards[0], 0);
for (const [time, factor] of [[0,.5],[29,.5],[30,1]]) {
  wire.time = time;
  const before = enemy.u;
  advanceUnits(wire, .1);
  assert.ok(Math.abs(enemy.u - before - enemy.card.speed * factor * .1) < 1e-7);
}
assert.ok(deploy(wire, 1, 1));
assert.equal(wire.teams[1].ready.get(1), wire.time + battleWith([]).teams[1].cards[0].redeploy / 2);
for (const [ids, assault, factor] of [[[],false,1],[["regiment_flag"],false,1.5],[["regiment_flag"],true,2.25]]) {
  const battle = battleWith(ids);
  const attacker = enlist(battle, 1, battle.teams[1].cards[0], 1);
  if (assault) battle.teams[1].assaultUntil = 6;
  const hp = battle.teams[0].health;
  attacker.card.impactFrames.forEach((_,i) => hitTarget(battle, attacker, {baseTeam:0, factor:1}, 1, i));
  assert.equal(hp - battle.teams[0].health, Math.round(attacker.card.levelOnePower * factor / 4));
}
for (const [enemies, allies, expected] of [[0,0,5],[15,0,9],[15,14,1],[15,15,0]]) {
  const battle = battleWith(["apc"]);
  for (const [team,count] of [enemies,allies].entries()) {
    for (let i=0; i<count; i++) enlist(battle, team, battle.teams[team].cards[0], i%10);
  }
  const cost = battle.teams[1].cost;
  assert.equal(deployTransport(battle),expected);
  assert.equal(deployTransport(battle),0);
  assert.equal(battle.teams[1].cost,cost);
  assert.equal(battle.units.length,enemies + allies + expected);
  if (allies === 15) {
    assert.equal(battle.transport,true);
    assert.equal(battle.reserveMotion,undefined);
    battle.units.pop();
    assert.equal(deployTransport(battle),1);
    assert.equal(battle.transport,false);
  }
}
// 敵に押し込まれた会敵中・自拠点攻撃中・上限直前のいずれでも中央を奪回する。
for (const [front, size] of [[730,1], [null,0], [730,14]]) {
  const battle = battleWith(["apc"]);
  battle.front = front;
  const foes = [0,1].map(i => {
    const unit = enlist(battle,0,battle.teams[0].cards[0],4);
    unit.u = (front ? laneStop(battle,0) : rules.homes[1]) - i * rules.queueSpacing;
    unit.attack = {start:0};
    return unit;
  });
  for(let i=0; i<size; i++) {
    const unit = enlist(battle,1,battle.teams[1].cards[0],i%10);
    unit.u = laneStop(battle,1) + Math.floor(i/10)*rules.queueSpacing;
  }
  deployTransport(battle);
  assert.equal(battle.front,500);
  assert.equal(foes[0].u,laneStop(battle,0));
  assert.equal(foes[0].attack,null);
  assert.equal(foes[0].u - foes[1].u,rules.queueSpacing);
  assert.ok(battle.reserveMotion.from > battle.front);
  assert.equal(battle.reserves,null);
  for(let i=0;i<10;i++)stepBattle(battle);
  assert.equal(battle.front,500);
  for(const team of [0,1]) assert.ok(battle.units.some(unit=>unit.team===team && holdsFront(battle,unit)));
}
const ahead = battleWith(["apc"]);
ahead.front = 260;
for(const team of [0,1]) enlist(ahead,team,ahead.teams[team].cards[0],0).u=laneStop(ahead,team);
deployTransport(ahead);
assert.equal(ahead.front,260);
assert.equal(ahead.units[1].u,laneStop(ahead,1));
for(const unit of ahead.units.slice(2)) {
  const offset = ahead.reserveMotion.offsets.get(unit.id);
  assert.equal(unit.u + offset.u, rules.homes[1]);
  assert.equal(unit.lane + offset.lane, (rules.lanes-1)/2);
  assert.equal(unit.u,laneStop(ahead,1));
}
console.log("軍票・既存データ配布・戦闘効果の確認完了");
