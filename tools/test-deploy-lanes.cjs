"use strict";

const assert = require("node:assert/strict");
const art = require("../game/battle-art.js");
const {createBattle, deploy, enlist, rules} = require("./battle-engine.cjs");

for (const team of [0, 1]) {
  const battle = createBattle(art, 1);
  const army = battle.teams[team];
  const opponent = 1 - team;
  const enemy = battle.teams[opponent].cards[0];
  enlist(battle, opponent, enemy, 8);

  army.seed = 0;
  assert(deploy(battle, team, army.cards[0].id));
  assert.equal(battle.units.at(-1).lane, 8);

  // The opposing lane now has a unit at our deployment point.
  army.seed = 0;
  assert(deploy(battle, team, army.cards[1].id));
  assert.equal(battle.units.at(-1).lane, 2);

  // Moving clear of the deployment point still leaves the lane occupied.
  battle.units[1].u += rules.directions[team] * rules.queueSpacing;
  army.seed = 0;
  assert(deploy(battle, team, army.cards[2].id));
  assert.equal(battle.units.at(-1).lane, 1);
}
