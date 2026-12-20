"use strict";

const rules = {
  lanes: 10,
  laneSpacing: 37,
  homes: [106, 894],
  forts: [76, 925],
  directions: [1, -1],
  gap: 16,
  queueSpacing: 43,
  baseHealth: 620,
  initialCost: 450,
  costLimit: 720,
  income: 14,
  unitLimit: 15,
  step: 1 / 60,
  frontlineFirst: true,
};
const balance = {
  hp: [110, 147, 188, 232, 272],
  power: [21, 35, 38, 60, 155],
  range: [57, 87, 113, 206, 255],
  speed: [48, 62, 74, 84, 94, 108, 116, 124, 148, 174],
  recovery: [1.05, .78, .46, .27, .12],
  cost: [44, 79, 101, 118, 131],
  redeploy: [7, 5.8, 4.4, 3, 1.7],
  cover: .77,
  splash: 1,
  slow: .57,
  guard: .55,
  steady: true,
  closeShot: .58,
};
const traits = {
  m: {description: "低コストと短い再出撃で前線に増援を送る", hp: 116, cost: 56},
  w: {description: "高い体力とのけぞり耐性で前線を支える"},
  r: {description: "移動が速く、会敵やのけぞり後の復帰に強い"},
  s: {description: "短い攻撃間隔で2回打撃し、小さく押し戻す", power: 38, push: .46},
  l: {description: "長射程から単体を狙う。距離が近すぎると威力が落ちる", comfort: 75},
  a: {description: "主標的の周囲にいる最大3体へ90%の威力で巻き込む", power: 34, spread: 3, extra: 3, splash: .90},
  b: {description: "高い体力と重い近接攻撃で前列を押し戻す", spread: 1, splash: .33, push: 1.23, steady: true},
  h: {description: "長い溜めから大威力の範囲攻撃を撃つ", spread: 2, extra: 3, splash: .49, push: 1.25, steady: true},
  c: {description: "左右2レーンを巻き込み、主標的の移動と復帰を2.8秒遅らせる", cost: 85, range: 124, spread: 2, splash: .28, slow: 2.8},
  u: {description: "体力と威力を備え、前線の後ろからも攻撃する"},
};
const reactions = {
  .25: [10, .095],
  .5: [16, .135],
  1: [27, .18],
  2: [42, .24],
  4: [62, .32],
};
const sides = ["敵", "味方"];
const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
const levelGrowth = typeof LevelGrowth !== "undefined" ? LevelGrowth
  : typeof require === "function" ? require("../game/level-growth.js") : null;

function makeCard(card, level = 1, tuning = balance, growthMode = "curve") {
  const [stamina, power, range, speed, speedOfAttack, price, speedOfDeploy] = card.ratings.map(rank => rank - 1);
  const role = traits[card.role];
  const form = card.evolutions?.findLast(entry => level >= entry.fromLevel);
  const levelOneHp = role?.hp ?? tuning.hp[stamina];
  const levelOnePower = role?.power ?? tuning.power[power];
  const multipliers = levelGrowth ? levelGrowth.levelMultipliers(level, growthMode) : {hp: (9 + level) / 10, power: (9 + level) / 10};
  return {
    ...card, ...form, level,
    growthScale: Math.sqrt(multipliers.hp * multipliers.power),
    hp: Math.round(levelOneHp * multipliers.hp),
    levelOnePower,
    power: Math.round(levelOnePower * multipliers.power),
    range: role?.range ?? tuning.range[range],
    speed: tuning.speed[speed],
    recovery: tuning.recovery[speedOfAttack],
    cost: role?.cost ?? tuning.cost[price],
    redeploy: tuning.redeploy[speedOfDeploy],
  };
}

function createBattle(data, seed, options = {}) {
  const settings = {...rules, ...options.settings};
  const tuning = options.tuning ?? balance;
  const byId = new Map(data.cards.map(card => [card.id, card]));
  const decks = options.decks ?? data.opening;
  const waves = options.reserveCount ?? 0;
  const growthMode = options.levelGrowth ?? "curve";
  return {
    data, settings, tuning, trace: options.trace ?? true,
    reserves: waves ? {
      thresholds: Array.from({length: waves}, (_, i) => Math.round(settings.baseHealth * (waves - i) / (waves + 1))),
      sent: 0, carriedDamage: 0, pending: false,
    } : null,
    time: 0, serial: 0, front: null, winner: null, units: [], effects: [], events: [], lastHit: null,
    supers: options.superMoves ? {moves: options.superMoves, pending: 0, casts: [], seed: seed >>> 0} : null,
    teams: decks.map((deck, team) => {
      const cards = deck.map(id => makeCard(byId.get(id), options.levels?.[team]?.[id] ?? 1, tuning, growthMode));
      const mode = options.autoStrategy?.[team];
      return {
        cards, seed: (seed ^ (team ? 0x9e3779b9 : 0xc2b2ae35)) >>> 0,
        auto: options.auto?.[team] ?? true,
        autoStrategy: mode ? {
          mode, bias: mode === "high" ? "high" : "low", lastLine: null, recentCosts: [],
          prices: [...new Set(cards.map(card => card.cost))].sort((a, b) => a - b),
        } : null,
        health: settings.baseHealth, cost: settings.initialCost, nextBuy: 0, nextCard: null, assaultUntil: 0,
        ready: new Map(cards.map(card => [card.id, 0])),
        purchases: new Map(cards.map(card => [card.id, 0])),
        stats: {hits: 0, damage: 0, splash: 0, slowed: 0, rear: 0, strikes: new Map()},
      };
    }),
  };
}

function random(army) {
  army.seed = (Math.imul(army.seed, 1664525) + 1013904223) >>> 0;
  return army.seed / 4294967296;
}

function recordEvent(battle, text, team = null) {
  if (!battle.trace) return;
  battle.events.unshift({text, team, time: battle.time});
  if (battle.events.length > 7) battle.events.pop();
}

function enlist(battle, team, card, lane) {
  const unit = {
    id: ++battle.serial, team, card, lane, u: rules.homes[team],
    hp: card.hp, born: battle.time, readyAt: battle.time,
    attack: null, recoil: null, returnTo: null, slowedUntil: 0, moving: true,
  };
  battle.units.push(unit);
  battle.teams[team].onEnlist?.(unit);
  return unit;
}

function equipSupplies(battle, ids, score, fullCharge) {
  const army = battle.teams[1];
  battle.carried = ids;
  battle.guards = ids.includes("precision_sight") ? 3 : 0;
  battle.transport = ids.includes("apc");
  battle.attackBonus = ids.includes("regiment_flag") ? 1.5 : 1;
  battle.xpBonus = ids.includes("battle_report") ? 2 : 1;
  battle.wireUntil = ids.includes("barbed_wire") ? 30 : 0;
  if (ids.includes("tactical_radio")) score.charge = fullCharge;
  if (ids.includes("field_kitchen")) army.cost = battle.settings.costLimit;
  if (ids.includes("dispatch_bike")) army.cards = army.cards.map(card => ({...card, redeploy: card.redeploy / 2}));
}

function attackMultiplier(battle, team) {
  const assault = battle.time < battle.teams[team].assaultUntil ? 1.5 : 1;
  return assault * (team === 1 ? battle.attackBonus ?? 1 : 1);
}

function movementMultiplier(battle, team) {
  return team === 0 && battle.time < battle.wireUntil ? .5 : 1;
}

function deployTransport(battle) {
  if (!battle.transport) return 0;
  const cards = battle.teams[1].cards;
  const allies = battle.units.filter(unit => unit.team === 1);
  if (allies.length >= battle.settings.unitLimit) return 0;
  battle.transport = false;
  const strength = battle.units.reduce((n, unit) => n + (unit.team ? 0 : unit.hp < unit.card.hp / 2 ? .5 : 1), 0);
  const count = Math.min(battle.settings.unitLimit - allies.length, Math.max(cards.length, Math.min(9, Math.ceil(strength * .6))));
  const center = (rules.homes[0] + rules.homes[1]) / 2;
  const lanes = [4,6,2,8,0,5,3,7,1,9];
  // 敵が中央を突破しているときだけ前線を押し戻す。攻勢時の味方は後退させない。
  const enemies = battle.units.filter(unit => unit.team === 0).sort((a,b) => b.u - a.u);
  const enemyHead = enemies[0]?.u ?? rules.homes[0];
  const previous = battle.front ?? enemyHead + rules.gap;
  beginReserveMotion(battle, previous);
  if (previous > center && enemies.length) {
    battle.front = center;
    const stop = laneStop(battle, 0);
    const space = Array(rules.lanes).fill(stop);
    for (const enemy of enemies) {
      const u = Math.max(rules.forts[0], Math.min(enemy.u, space[enemy.lane]));
      if (u !== enemy.u || enemy.returnTo > stop || enemy.recoil?.from > stop) {
        positionForReserve(battle, enemy, u, enemy.lane);
      }
      space[enemy.lane] = u - rules.queueSpacing;
    }
  }
  // 会敵前は中央か先頭の味方まで、会敵後は現在の味方側の最前列まで進出する。
  const line = battle.front === null
    ? Math.max(enemyHead + 2 * rules.gap, allies.reduce((head, unit) => Math.min(head, unit.u), center))
    : laneStop(battle, 1);
  const room = Array(rules.lanes).fill(line);
  for (const unit of allies) {
    if (unit.u <= line) room[unit.lane] = Math.max(room[unit.lane], unit.u + rules.queueSpacing);
  }
  lanes.sort((a,b) => room[a] - room[b]);
  for (let i = 0; i < count; i++) {
    const unit = enlist(battle, 1, cards[i % cards.length], (rules.lanes - 1) / 2);
    positionForReserve(battle, unit, Math.min(rules.forts[1], room[lanes[i]]), lanes[i]);
    room[unit.lane] += rules.queueSpacing;
  }
  for (const unit of allies.sort((a,b) => a.u - b.u)) {
    if (unit.u <= line) continue;
    if (unit.u !== room[unit.lane]) {
      positionForReserve(battle, unit, Math.min(rules.forts[1], room[unit.lane]), unit.lane);
    }
    room[unit.lane] = Math.max(room[unit.lane], unit.u + rules.queueSpacing);
  }
  return count;
}

function countDeployment(army, card, time) {
  army.ready.set(card.id, time + card.redeploy);
  army.purchases.set(card.id, army.purchases.get(card.id) + 1);
  if (army.nextCard === card.id) army.nextCard = null;
}

function deploy(battle, team, cardId) {
  const army = battle.teams[team];
  const card = army.cards.find(entry => entry.id === cardId);
  if (battle.winner !== null || !card || army.cost < card.cost || battle.time < army.ready.get(cardId)) return false;
  const counts = Array(rules.lanes).fill(0);
  const blocked = new Set();
  const opposingLanes = new Set();
  let size = 0;
  for (const unit of battle.units) {
    if (unit.team !== team) {
      opposingLanes.add(unit.lane);
      continue;
    }
    size++;
    counts[unit.lane]++;
    if (Math.abs(unit.u - rules.homes[team]) < rules.queueSpacing) blocked.add(unit.lane);
  }
  if (size >= battle.settings.unitLimit) return false;
  const open = counts.map((count, lane) => ({count, lane})).filter(slot => !blocked.has(slot.lane));
  if (!open.length) return false;
  const fewest = Math.min(...open.map(slot => slot.count));
  const lanes = open.filter(slot => slot.count === fewest);
  const unopposed = lanes.filter(slot => slot.count === 0 && opposingLanes.has(slot.lane));
  const candidates = unopposed.length ? unopposed : lanes;
  enlist(battle, team, card, candidates[Math.floor(random(army) * candidates.length)].lane);
  army.cost -= card.cost;
  countDeployment(army, card, battle.time);
  recordEvent(battle, sides[team] + "の " + card.name + " が出撃", team);
  return true;
}

function preferShortRange(battle, team, ready) {
  if (!battle.settings.frontlineFirst || battle.units.some(unit => unit.team === team && unit.card.ratings[2] <= 2)) return ready;
  const short = ready.filter(card => card.ratings[2] <= 2);
  return short.length ? short : ready;
}

function updateAutoBias(battle, team) {
  const army = battle.teams[team];
  const strategy = army.autoStrategy;
  const allies = battle.units.filter(unit => unit.team === team && unit.hp > 0);
  let bias = strategy.bias;
  if (battle.front !== null) {
    strategy.lastLine = laneStop(battle, team);
    const frontline = allies.filter(unit => holdsFront(battle, unit)).length;
    if (frontline >= 3) bias = "high";
    if (frontline <= 1) bias = "low";
  } else if (bias === "high" && strategy.lastLine !== null) {
    const direction = rules.directions[team];
    const advancing = allies.filter(unit => !unit.recoil && (unit.u - strategy.lastLine) * direction >= -.04).length;
    if (advancing < 2) bias = "low";
  } else {
    bias = "low";
  }
  if (strategy.bias !== bias) {
    strategy.bias = bias;
    army.nextCard = null;
  }
}

function setAutoStrategy(battle, team, mode) {
  const army = battle.teams[team];
  const strategy = army.autoStrategy;
  if (!strategy || strategy.mode === mode || !["low", "balanced", "high"].includes(mode)) return;
  strategy.mode = mode;
  strategy.bias = mode === "high" ? "high" : "low";
  strategy.lastLine = null;
  army.nextCard = null;
  if (mode === "balanced") updateAutoBias(battle, team);
}

function pickAutoCard(army, candidates) {
  const {bias, prices, recentCosts} = army.autoStrategy;
  const costs = new Set(candidates.map(card => card.cost));
  const blockedCost = costs.size > 1 && recentCosts.length === 2 && recentCosts[0] === recentCosts[1]
    ? recentCosts[1] : null;
  const pool = blockedCost === null ? candidates : candidates.filter(card => card.cost !== blockedCost);
  const avgGrowth = pool.reduce((sum, card) => sum + (card.growthScale ?? 1), 0) / pool.length || 1;
  const alpha = bias === "low" ? 0.35 : 0.65;
  const weighted = pool.map(card => {
    const rank = prices.indexOf(card.cost);
    const costWeight = bias === "high" ? rank + 1 : prices.length - rank;
    const levelWeight = clamp(Math.pow((card.growthScale ?? 1) / avgGrowth, alpha), 0.4, 2.5);
    return {card, weight: costWeight * levelWeight};
  });
  let roll = random(army) * weighted.reduce((total, entry) => total + entry.weight, 0);
  for (const {card, weight} of weighted) {
    if (roll < weight) return card;
    roll -= weight;
  }
  return weighted[weighted.length - 1].card;
}

function deployWithStrategy(battle, team, army) {
  const strategy = army.autoStrategy;
  if (strategy.mode === "balanced") updateAutoBias(battle, team);
  const ready = army.cards.filter(card => battle.time >= army.ready.get(card.id) && card.cost <= battle.settings.costLimit);
  const candidates = preferShortRange(battle, team, ready);
  if (!candidates.length) return;
  const card = candidates.find(entry => entry.id === army.nextCard) ?? pickAutoCard(army, candidates);
  army.nextCard = card.id;
  if (deploy(battle, team, card.id)) {
    strategy.recentCosts.push(card.cost);
    if (strategy.recentCosts.length > 2) strategy.recentCosts.shift();
  }
}

function buyUnits(battle, dt) {
  const {costLimit, income, teamIncome} = battle.settings;
  for (const [team, army] of battle.teams.entries()) {
    army.cost = Math.min(costLimit, army.cost + dt * (teamIncome?.[team] ?? income));
    if (!army.auto || battle.time < army.nextBuy) continue;
    army.nextBuy = battle.time + .42 + random(army) * .34;
    if (army.autoStrategy) {
      deployWithStrategy(battle, team, army);
      continue;
    }
    if (army.nextCard === null) {
      const ready = army.cards.filter(card => battle.time >= army.ready.get(card.id));
      if (!ready.length) continue;
      const candidates = preferShortRange(battle, team, ready);
      army.nextCard = candidates[Math.floor(random(army) * candidates.length)].id;
    }
    deploy(battle, team, army.nextCard);
  }
}

function laneStop(battle, team) {
  return battle.front === null ? rules.homes[1 - team] : battle.front - rules.directions[team] * rules.gap;
}

function frontCardOrder(a, b) {
  return Number(b.ratings[2] <= 2) - Number(a.ratings[2] <= 2) || b.hp - a.hp || a.range - b.range;
}

function reserveDefenders(battle, target) {
  const enemy = battle.teams[0];
  const [gate, ...escorts] = enemy.cards;
  const front = [...escorts].sort(frontCardOrder)[0];
  const support = ["a", "c", "h", "l"].map(role => escorts.find(card => card !== front && card.role === role)).find(Boolean);
  const roster = [...new Set([gate, front, support, ...escorts].filter(Boolean))];
  const waiting = battle.units.filter(unit => unit.team === 0);
  let vacancies = Math.max(0, target - waiting.length);
  const defenders = [];
  const counts = new Map(roster.map(card => [card, 0]));
  let heavy = 0;
  while (defenders.length < target) {
    const eligible = roster.filter(card => counts.get(card) < (card === gate ? 1 : 2) &&
      (card.role !== "h" || heavy < 2) && (vacancies || waiting.some(unit => unit.card === card)));
    const card = eligible.sort((a, b) => counts.get(a) - counts.get(b))[0];
    if (!card) break;
    const index = waiting.findIndex(unit => unit.card === card);
    if (index >= 0) {
      defenders.push(waiting.splice(index, 1)[0]);
    } else {
      defenders.push(enlist(battle, 0, card, (rules.lanes - 1) / 2));
      countDeployment(enemy, card, battle.time);
      vacancies--;
    }
    counts.set(card, counts.get(card) + 1);
    if (card.role === "h") heavy++;
  }
  enemy.nextCard = counts.get(gate) ? null : gate.id;
  return defenders;
}

function reserveLabel(reserves) {
  const total = reserves.thresholds.length;
  return (reserves.sent === total ? "最終増援 " : "敵増援 ") + reserves.sent + "/" + total;
}

function beginReserveMotion(battle, from) {
  if (battle.trace) battle.reserveMotion = {from, startedAt: battle.time, offsets: new Map()};
}

function positionForReserve(battle, unit, u, lane) {
  if (battle.trace) battle.reserveMotion.offsets.set(unit.id, {u: unit.u - u, lane: unit.lane - lane});
  unit.u = u;
  unit.lane = lane;
  unit.attack = null;
  unit.recoil = null;
  unit.returnTo = null;
}

function sendReserves(battle) {
  const reserves = battle.reserves;
  reserves.sent++;
  reserves.pending = false;
  beginReserveMotion(battle, rules.homes[0]);
  battle.front = (rules.homes[0] + rules.homes[1]) / 2;
  const allies = battle.units.filter(unit => unit.team === 1).sort((a, b) => a.u - b.u);
  const strength = allies.reduce((sum, unit) => sum + (unit.hp < unit.card.hp / 2 ? .5 : 1), 0);
  const target = Math.min(battle.settings.unitLimit, 9, strength <= 2 ? 1 : Math.ceil(strength * .6));
  const defenders = reserveDefenders(battle, target);
  const depth = unit => Math.max(0, (unit.card.range - 75) * battle.tuning.cover);
  const allyStop = laneStop(battle, 1);
  const heads = allies.filter((unit, index) => unit.u <= allyStop && allies.findIndex(other => other.lane === unit.lane) === index);
  const anchor = heads.find(unit => unit.card.ratings[2] <= 2) ?? heads[0];
  const covered = allies.some(unit => unit.u <= allyStop && unit.card.ratings[2] <= 2);
  const room = Array(rules.lanes).fill(allyStop);
  for (const unit of allies) {
    const rear = unit.u < allyStop && covered && unit.card.ratings[2] >= 3 && unit !== anchor;
    const u = Math.min(rules.forts[1], Math.max(unit.u, room[unit.lane], allyStop + (rear ? depth(unit) : 0)));
    if (unit.u <= allyStop || unit.u !== u || unit.returnTo !== null) positionForReserve(battle, unit, u, unit.lane);
    room[unit.lane] = u + rules.queueSpacing;
  }
  const lanes = [4, 6, 2, 8, 0, 5, 3, 7, 1, 9];
  defenders.sort((a, b) => frontCardOrder(a.card, b.card) || b.hp - a.hp || a.id - b.id);
  defenders.forEach((unit, index) => {
    const front = index < (defenders.length >= 4 ? 2 : 1) || unit.card.ratings[2] <= 2;
    positionForReserve(battle, unit, laneStop(battle, 0) - (front ? 0 : depth(unit)), lanes[index]);
  });
  recordEvent(battle, reserveLabel(reserves) + "　守備隊が中央へ進出", 0);
}

function activeUnit(unit) {
  return unit.hp > 0 && !unit.recoil && unit.returnTo === null;
}

function holdsFront(battle, unit) {
  return battle.front !== null && unit.hp > 0 && !unit.recoil &&
    Math.abs(unit.u - laneStop(battle, unit.team)) < .04;
}

function atLine(battle, unit) {
  return activeUnit(unit) && holdsFront(battle, unit);
}

function advanceUnits(battle, dt) {
  for (const unit of battle.units) {
    if (!unit.recoil) continue;
    const {from, to, start, duration} = unit.recoil;
    const offset = clamp((battle.time - start) / duration, 0, 1);
    const position = from + (to - from) * (1 - (1 - offset) ** 3);
    const direction = rules.directions[unit.team];
    unit.u = Math.min(position * direction, laneStop(battle, unit.team) * direction) * direction;
    unit.moving = false;
    if (offset === 1) unit.recoil = null;
  }
  for (const [team, direction] of rules.directions.entries()) {
    const order = battle.units.filter(unit => unit.team === team).sort((a, b) => (b.u - a.u) * direction);
    let forward = laneStop(battle, team) * direction;
    if (battle.front === null) {
      for (const unit of battle.units) {
        if (unit.team !== team && unit.hp > 0 && unit.returnTo !== null) {
          // 復帰中の相手をすり抜けず、押し戻した距離を詰める。
          forward = Math.min(forward, unit.u * direction - rules.gap * 2);
        }
      }
    }
    const room = Array(rules.lanes).fill(forward);
    const home = rules.forts[team] * direction;
    const covered = battle.front !== null && order.some(unit =>
      !unit.recoil && unit.card.ratings[2] <= 2 && forward - unit.u * direction <= 44);
    for (const unit of order) {
      if (!unit.recoil && !charging(unit)) {
        const position = unit.u * direction;
        const returning = unit.returnTo === null ? -Infinity : Math.min(forward, unit.returnTo * direction);
        const depth = covered && unit.card.ratings[2] >= 3 ? (unit.card.range - 75) * battle.tuning.cover : 0;
        const stop = Math.min(room[unit.lane], Math.max(forward - depth, position, returning));
        const speed = unit.card.speed * movementMultiplier(battle, unit.team) * (battle.time < unit.slowedUntil ? battle.tuning.slow : 1);
        unit.u = Math.max(home, Math.min(stop, position + speed * dt)) * direction;
        unit.moving = Math.abs(unit.u * direction - position) > .05;
        if (unit.u * direction >= returning - .04) {
          unit.returnTo = null;
          if (unit.attack?.pausedAt != null) {
            unit.attack.start += battle.time - unit.attack.pausedAt;
            unit.attack.pausedAt = null;
          }
        }
      }
      room[unit.lane] = Math.min(room[unit.lane], unit.u * direction - rules.queueSpacing);
    }
  }
}

function findFront(battle) {
  if (battle.front !== null) return;
  let enemy = -Infinity;
  let ally = Infinity;
  for (const unit of battle.units) {
    if (unit.hp <= 0 || unit.recoil) continue;
    if (unit.team === 0) enemy = Math.max(enemy, unit.u);
    else ally = Math.min(ally, unit.u);
  }
  if (enemy < rules.homes[0] || ally > rules.homes[1] || ally - enemy > rules.gap * 2) return;
  battle.front = clamp((ally + enemy) / 2, rules.homes[0] + rules.gap, rules.homes[1] - rules.gap);
  for (const unit of battle.units) {
    const stop = laneStop(battle, unit.team);
    unit.u = unit.team === 0 ? Math.min(unit.u, stop) : Math.max(unit.u, stop);
  }
  recordEvent(battle, "会敵ラインが固定された");
}

function affinity(matchups, type, defenseTypes) {
  return defenseTypes.reduce((value, defense) => value * matchups[type][defense], 1);
}

function bestAttackType(matchups, attackTypes, defenseTypes) {
  let best = null;
  for (const type of attackTypes) {
    const factor = affinity(matchups, type, defenseTypes);
    if (!best || factor > best.factor) best = {type, factor};
  }
  return best;
}

function inRange(attacker, unit) {
  return unit.team !== attacker.team && activeUnit(unit) && Math.abs(unit.u - attacker.u) <= attacker.card.range;
}

function bestTarget(battle, attacker) {
  if (!activeUnit(attacker)) return null;
  if (battle.front === null) {
    const baseTeam = 1 - attacker.team;
    const home = rules.homes[baseTeam];
    const direction = rules.directions[attacker.team];
    const distance = (home - attacker.u) * direction;
    const atBase = Math.abs(distance) < .04;
    // 拠点前の会敵限界まで詰め、守備兵が拠点側へ押し込まれているなら攻城できる。
    const atSiegeLine = distance <= rules.gap * 2 + .04 && battle.units.some(unit =>
      unit.team === baseTeam && unit.hp > 0 && unit.returnTo !== null && (unit.u - home) * direction >= -.04);
    return atBase || atSiegeLine ? {baseTeam, type: attacker.card.type[0], factor: 1} : null;
  }
  let best = null;
  const comfort = traits[attacker.card.role].comfort ?? 0;
  for (const unit of battle.units) {
    if (!inRange(attacker, unit)) continue;
    const hit = bestAttackType(battle.data.matchups, attacker.card.type, unit.card.type);
    const strength = Math.abs(attacker.u - unit.u) < comfort ? battle.tuning.closeShot : 1;
    const score = hit.factor * strength;
    const laneDistance = Math.abs(attacker.lane - unit.lane);
    if (!best || score > best.score ||
        (score === best.score && (laneDistance < best.laneDistance ||
          (laneDistance === best.laneDistance && unit.hp < best.unit.hp)))) {
      best = {...hit, unit, laneDistance, strength, score};
    }
  }
  return best;
}

function recordStrike(battle, attacker, target, damage) {
  const {unit, type, factor, baseTeam} = target;
  const strikes = battle.teams[attacker.team].stats.strikes;
  const key = attacker.card.id + "/" + type + "/" + (unit?.card.id ?? "base");
  let entry = strikes.get(key);
  if (!entry) {
    entry = {attacker: attacker.card, defender: unit?.card ?? null, type, factor,
      hits: 0, damage: 0, defeats: 0, frontDamage: 0, frontDefeats: 0, breaks: 0};
    strikes.set(key, entry);
  }
  const carried = baseTeam === 0 ? battle.reserves?.carriedDamage ?? 0 : 0;
  const lost = Math.min(damage, unit ? unit.hp : battle.teams[baseTeam].health - carried);
  entry.hits++;
  entry.damage += lost;
  if (unit) {
    const defeated = damage >= unit.hp;
    if (defeated) entry.defeats++;
    if (holdsFront(battle, unit)) {
      entry.frontDamage += lost;
      if (defeated) {
        entry.frontDefeats++;
        if (!battle.units.some(other => other !== unit && other.team === unit.team && holdsFront(battle, other))) entry.breaks++;
      }
    }
  }
}

function charging(unit) {
  return !!unit?.superCast && !unit.superCast.released;
}

function hitTarget(battle, attacker, target, ratio = 1, strikeIndex = 0, special = null) {
  const {unit, baseTeam, factor, type} = target;
  // タメ中も標的や巻き込みの候補に残し、この個体の被弾だけを無効化する。
  if (charging(unit)) return;
  const card = attacker.card;
  const strength = attackMultiplier(battle, attacker.team);
  let damage;
  if (special) {
    const perHit = special.total / special.count;
    damage = Math.round(perHit * (strikeIndex + 1)) - Math.round(perHit * strikeIndex);
    if (!damage && special.total) return;
  } else if (baseTeam !== undefined) {
    const perStrike = card.levelOnePower * strength / (4 * card.impactFrames.length);
    // 多段攻撃は各打撃までの累計を丸め、合計をLv.1の威力の4分の1（総攻撃中は1.5倍）にそろえる。
    damage = Math.round(perStrike * (strikeIndex + 1)) - Math.round(perStrike * strikeIndex);
  } else {
    damage = factor ? Math.max(1, Math.round(card.power * strength * ratio * (target.strength ?? 1) * factor / card.impactFrames.length)) : 0;
  }
  const role = traits[card.role];
  const stats = battle.teams[attacker.team].stats;
  const splash = special ? special.splash : ratio !== 1;
  recordStrike(battle, attacker, target, damage);
  if (battle.trace) {
    const victim = unit ? unit.card.name : sides[baseTeam] + "拠点";
    battle.effects.push({
      time: battle.time, factor, damage, type, role: card.role, strikeIndex, splash,
      ...(special && {soundIndex: strikeIndex % card.impactFrames.length}),
      slow: !!unit && !!damage && !!role.slow,
      u: unit ? unit.u : rules.homes[baseTeam], lane: unit ? unit.lane : 4.5,
      fromU: attacker.u, fromLane: attacker.lane, team: attacker.team,
      seed: attacker.id * 71 + (unit?.id ?? 124),
    });
    if (!splash) battle.lastHit = {attacker: card.name, victim, factor, damage, type};
  }
  if (unit) {
    if (!damage) return;
    stats.hits++;
    stats.damage += Math.min(unit.hp, damage);
    if (splash) stats.splash++;
    if (Math.abs(attacker.u - laneStop(battle, attacker.team)) > rules.queueSpacing) stats.rear++;
    unit.hp -= damage;
    if (unit.hp <= 0) {
      if (battle.trace) recordEvent(battle, sides[unit.team] + "の " + unit.card.name + " が離脱", unit.team);
      return;
    }
    if (battle.tuning.steady && traits[unit.card.role].steady && factor <= 1 && unit.attack) {
      unit.attack.pausedAt ??= battle.time;
    } else {
      unit.attack = null;
    }
    const [distance, duration] = reactions[factor];
    const force = (role.push ?? 1) * (unit.card.role === "w" ? battle.tuning.guard : 1) * (splash ? .64 : 1);
    const recoil = {
      from: unit.u, to: clamp(unit.u - rules.directions[unit.team] * distance * force, ...rules.forts),
      start: battle.time, duration: Math.max(.055, duration * force),
    };
    unit.returnTo = unit.u;
    if (!unit.recoil || recoil.duration > unit.recoil.duration) unit.recoil = recoil;
    if (role.slow) {
      unit.slowedUntil = Math.max(unit.slowedUntil, battle.time + role.slow * (splash ? .65 : 1));
      stats.slowed++;
    }
    unit.moving = false;
    return;
  }
  const base = battle.teams[baseTeam];
  const reserves = baseTeam === 0 && battle.reserves;
  if (reserves && damage > 0) {
    const health = Math.max(0, base.health - damage - reserves.carriedDamage);
    reserves.carriedDamage = 0;
    if (reserves.sent < reserves.thresholds.length && health <= reserves.thresholds[reserves.sent]) {
      // 同じ打撃時刻の攻撃をすべて精算し、次の発動位置の直前で止める。
      const floor = (reserves.thresholds[reserves.sent + 1] ?? 0) + 1;
      reserves.carriedDamage = Math.max(0, floor - health);
      reserves.pending = true;
    }
    base.health = health + reserves.carriedDamage;
  } else {
    base.health = Math.max(0, base.health - damage);
  }
  if (!base.health) {
    battle.winner = attacker.team;
    recordEvent(battle, sides[attacker.team] + "の勝利", attacker.team);
  }
}

function strikeTargets(battle, attacker, target) {
  const role = traits[attacker.card.role];
  const primary = target.unit;
  const hits = [{target, ratio: 1}];
  if (!primary || !role.spread || !battle.tuning.splash) return hits;
  const nearby = battle.units.filter(unit => unit !== primary && inRange(attacker, unit) &&
    Math.abs(unit.u - primary.u) <= 52 && Math.abs(unit.lane - primary.lane) <= role.spread);
  nearby.sort((a, b) => Math.abs(a.lane - primary.lane) - Math.abs(b.lane - primary.lane) ||
    Math.abs(a.u - primary.u) - Math.abs(b.u - primary.u));
  for (const unit of nearby.slice(0, role.extra ?? 2)) {
    const factor = affinity(battle.data.matchups, target.type, unit.card.type);
    hits.push({target: {unit, type: target.type, factor}, ratio: role.splash * battle.tuning.splash});
  }
  return hits;
}

function stopAttack(battle, actor, attack) {
  if (actor.attack !== attack) return;
  actor.attack = null;
  if (attack.next > 0) actor.readyAt = battle.time + actor.card.recovery;
}

function earnSuper(battle, chain) {
  if (battle.supers && battle.winner === null && chain >= 3) {
    battle.supers.pending++;
  }
}

function beginSuper(battle) {
  const state = battle.supers;
  const candidates = [];
  for (const actor of battle.units) {
    if (actor.team !== 1 || actor.superCast || !activeUnit(actor)) continue;
    const target = bestTarget(battle, actor);
    if (target) candidates.push({actor, target});
  }
  if (!candidates.length) return;
  const {actor, target} = candidates[Math.floor(random(state) * candidates.length)];
  const move = state.moves.create(target.type);
  const cast = {actor, target, move, start: battle.time, next: 0, released: false};
  actor.attack = null;
  actor.moving = false;
  actor.superCast = cast;
  state.pending--;
  state.casts.push(cast);
  recordEvent(battle, actor.card.name + "　" + move.name + "！", 1);
}

// 発射時の威力と対象を固定する。通常の多段攻撃で生じる丸めも含めて一回分を求める。
function superTargets(battle, actor, primary, move) {
  const {card} = actor;
  const boost = attackMultiplier(battle, 1);
  const count = move.hits.length;
  function entry(target, splash) {
    const n = card.impactFrames.length;
    const power = card.power * boost * (target.strength ?? 1) * target.factor;
    const normal = target.baseTeam !== undefined ? Math.round(card.levelOnePower * boost / 4)
      : target.factor ? Math.max(1, Math.round(power / n)) * n : 0;
    return {target, special: {count, splash, total: normal * (splash ? 1 : 2)}};
  }
  const targets = [entry(primary, false)];
  if (!primary.unit) return targets;
  for (const unit of battle.units) {
    if (unit === primary.unit || unit.team === actor.team || unit.hp <= 0 ||
        Math.abs(unit.u - primary.unit.u) > 52 || Math.abs(unit.lane - primary.unit.lane) > 2) continue;
    const factor = affinity(battle.data.matchups, move.type, unit.card.type);
    const strength = Math.abs(actor.u - unit.u) < (traits[card.role].comfort ?? 0) ? battle.tuning.closeShot : 1;
    targets.push(entry({unit, type: move.type, factor, strength}, true));
  }
  return targets;
}

function advanceSupers(battle, attacks) {
  const state = battle.supers;
  if (state.pending) beginSuper(battle);
  if (!state.casts.length) return;
  state.casts = state.casts.filter(cast => {
    const {actor} = cast;
    const elapsed = battle.time - cast.start + 1e-9;
    if (!cast.released && elapsed >= cast.move.charge) {
      const target = battle.front !== null && cast.target.unit && inRange(actor, cast.target.unit)
        ? cast.target : bestTarget(battle, actor);
      if (!target) {
        actor.superCast = null;
        state.pending++;
        return false;
      }
      if (target.type !== cast.move.type) {
        cast.move = state.moves.create(target.type);
        cast.announceAt = battle.time;
      }
      cast.target = target;
      cast.released = true;
      cast.targets = superTargets(battle, actor, target, cast.move);
    }
    const {hits, duration} = cast.move;
    while (cast.released && cast.next < hits.length && elapsed >= hits[cast.next]) {
      attacks.push({attacker: actor, cast, strikeIndex: cast.next++});
    }
    if (cast.next === hits.length && actor.superCast === cast) {
      actor.superCast = null;
      actor.readyAt = battle.time + actor.card.recovery;
    }
    return elapsed < duration;
  });
}

function fight(battle) {
  const attacks = [];
  if (battle.supers) advanceSupers(battle, attacks);
  for (const actor of battle.units) {
    if (actor.superCast || !activeUnit(actor)) continue;
    if (!actor.attack) {
      if (battle.time >= actor.readyAt && bestTarget(battle, actor)) actor.attack = {start: battle.time, next: 0};
      continue;
    }
    const attack = actor.attack;
    const elapsed = battle.time - attack.start;
    const {impactFrames, frames} = actor.card;
    while (attack.next < impactFrames.length && elapsed >= impactFrames[attack.next] / battle.data.fps) {
      const target = bestTarget(battle, actor);
      if (!target) {
        stopAttack(battle, actor, attack);
        break;
      }
      attacks.push({attacker:actor, attack, hits:strikeTargets(battle, actor, target), strikeIndex:attack.next++});
    }
    if (elapsed >= frames / battle.data.fps) stopAttack(battle, actor, attack);
  }
  // 同じ時刻に命中した攻撃は、出撃順だけで片方が取り消されないようにする。
  for (const {attacker, attack, hits, strikeIndex, cast} of attacks) {
    if (battle.winner !== null) break;
    if (cast) {
      const first = battle.effects.length;
      for (const {target, special} of cast.targets) {
        if (target.unit?.hp <= 0) continue;
        hitTarget(battle, attacker, target, 1, strikeIndex, special);
      }
      // 主対象が離脱済みでも、巻き込みが当たった段には一度だけ打撃音を付ける。
      for (let i = first; i < battle.effects.length; i++) {
        if (battle.effects[i].damage > 0) {
          battle.effects[i].superSound = true;
          break;
        }
      }
      continue;
    }
    let targets = hits;
    if (hits[0].target.unit?.hp <= 0) {
      const target = bestTarget(battle, attacker);
      if (!target) {
        stopAttack(battle, attacker, attack);
        continue;
      }
      targets = strikeTargets(battle, attacker, target);
    }
    for (const {target, ratio} of targets) {
      if (target.unit?.hp <= 0) continue;
      hitTarget(battle, attacker, target, ratio, strikeIndex);
    }
  }
}

function stepBattle(battle, dt = rules.step) {
  if (battle.winner !== null) return;
  battle.time += dt;
  buyUnits(battle, dt);
  advanceUnits(battle, dt);
  findFront(battle);
  fight(battle);
  battle.units = battle.units.filter(unit => unit.hp > 0);
  if (battle.reserves?.pending && battle.winner === null) sendReserves(battle);
  if (battle.front !== null) {
    const holding = [false, false];
    for (const unit of battle.units) {
      if (holdsFront(battle, unit)) holding[unit.team] = true;
    }
    if (!holding[0] || !holding[1]) {
      const fallen = !holding[0] && !holding[1] ? "両陣営" : sides[holding[0] ? 1 : 0];
      battle.front = null;
      recordEvent(battle, fallen + "の前列が崩れ、会敵ラインが解除された");
    }
  }
  if (battle.trace) battle.effects = battle.effects.filter(effect => battle.time - effect.time < 1);
}

if (typeof module !== "undefined") {
  module.exports = {
    equipSupplies, deployTransport, attackMultiplier, rules, balance, traits, makeCard, createBattle, deploy, enlist, advanceUnits, stepBattle, setAutoStrategy,
    pickAutoCard, laneStop, activeUnit, holdsFront, bestTarget, hitTarget, fight, earnSuper,
  };
}
