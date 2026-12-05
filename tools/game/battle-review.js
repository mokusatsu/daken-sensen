"use strict";

const roleCounters = {
  m: [["a", "h"], "は次々にやってくるよ。"],
  w: [["l", "h"], "は前に立って道をふさぐよ。"],
  r: [["w", "c"], "は足が速いよ。"],
  s: [["w", "l"], "は近くから何度もたたくよ。"],
  l: [["r", "m"], "は遠くからねらってくるよ。近づくと敵のこうげきは弱くなるよ。"],
  a: [["l", "b"], "は近くの仲間をまとめてたたくよ。"],
  b: [["c", "l"], "は近くで強い一撃を出すよ。"],
  h: [["r", "s"], "は大きな一撃を出すまでに時間がかかるよ。"],
  c: [["l", "u"], "は仲間の足をおそくするよ。"],
  u: [["w", "l"], "は少しはなれてたたくよ。"],
};

function pressureOrder(a, b) {
  return b.breaks - a.breaks || b.baseDamage - a.baseDamage || b.frontDefeats - a.frontDefeats || b.frontDamage - a.frontDamage;
}

function reviewBattle(fight) {
  const pairs = new Map();
  let contact = false;
  const enemyRecords = new Map(fight.teams[0].cards.map(card => [card.id, {
    card, breaks: 0, frontDefeats: 0, baseDamage: 0, frontDamage: 0, unitDamage: 0,
  }]));
  const totals = fight.teams.map((army, team) => {
    let defeats = 0;
    for (const strike of army.stats.strikes.values()) {
      defeats += strike.defeats;
      if (team === 0) {
        const enemy = enemyRecords.get(strike.attacker.id);
        enemy.breaks += strike.breaks;
        enemy.frontDefeats += strike.frontDefeats;
        enemy.frontDamage += strike.frontDamage;
        if (strike.defender) enemy.unitDamage += strike.damage;
        else enemy.baseDamage += strike.damage;
      }
      if (!strike.defender) continue;
      contact = true;
      if (strike.factor === 1) continue;
      const defense = [...strike.defender.type].sort();
      const key = [team, strike.type, ...defense].join("/");
      let pair = pairs.get(key);
      if (!pair) {
        pair = {team, type: strike.type, defense: strike.defender.type, factor: strike.factor,
          hits: 0, damage: 0, defeats: 0, breaks: 0, exampleHits: 0, enemy: null};
        pairs.set(key, pair);
      }
      pair.hits += strike.hits;
      pair.damage += strike.damage;
      pair.defeats += strike.defeats;
      pair.breaks += strike.breaks;
      if (strike.hits > pair.exampleHits) {
        pair.exampleHits = strike.hits;
        pair.enemy = team === 1 ? strike.defender : strike.attacker;
      }
    }
    const deployed = [...army.purchases.values()].reduce((sum, count) => sum + count, 0);
    return {deployed, defeats, damage: army.stats.damage};
  });
  const enemies = [...enemyRecords.values()].sort((a,b) => pressureOrder(a,b) || b.unitDamage - a.unitDamage);
  const roles = new Map();
  for (const enemy of enemies) {
    if (!enemy.baseDamage && !enemy.frontDamage) continue;
    const {role, roleName} = enemy.card;
    if (!roles.has(role)) roles.set(role, {role, roleName, breaks: 0, frontDefeats: 0, baseDamage: 0, frontDamage: 0});
    const entry = roles.get(role);
    entry.breaks += enemy.breaks;
    entry.frontDefeats += enemy.frontDefeats;
    entry.baseDamage += enemy.baseDamage;
    entry.frontDamage += enemy.frontDamage;
  }
  const sorted = [...pairs.values()].sort((a,b) => b.breaks - a.breaks || b.defeats - a.defeats || b.hits - a.hits || b.damage - a.damage);
  const favorable = pair => pair.team === 1 ? pair.factor > 1 : pair.factor < 1;
  return {totals, contact, enemies, roles: [...roles.values()].sort(pressureOrder),
    favorable: sorted.filter(favorable), adverse: sorted.filter(pair => !favorable(pair))};
}

function pressureText(entry) {
  const facts = [];
  if (entry.breaks) facts.push("前列突破 " + entry.breaks + "回");
  if (entry.frontDefeats) facts.push("前列を" + entry.frontDefeats + "体撃破");
  if (entry.frontDamage) facts.push("前列に" + entry.frontDamage.toLocaleString("ja-JP") + "ダメージ");
  if (entry.baseDamage) facts.push("拠点に" + entry.baseDamage.toLocaleString("ja-JP") + "ダメージ");
  return facts.join(" ／ ");
}

function resultRow(title, detail) {
  const row = make("li");
  row.append(make("strong", title), make("small", detail));
  return row;
}

function showReviewList(id, rows, empty) {
  const list = get(id);
  list.replaceChildren(...(rows.length ? rows : [make("li", empty, "review-empty")]));
}

function typeNames(types) {
  return types.map(type => art.names[type][0]).join("・");
}

function matchupName(pair) {
  const from = sides[pair.team] + "の" + art.names[pair.type][0];
  const to = sides[1 - pair.team] + "の" + typeNames(pair.defense);
  return from + " → " + to;
}

function matchupRow(pair) {
  const defeats = pair.defeats ? " ／ " + (pair.team === 1 ? "敵" : "味方") + pair.defeats + "体撃破" : "";
  return resultRow(matchupName(pair), "×" + pair.factor + "　" + pair.hits + "打 ／ " + pair.damage.toLocaleString("ja-JP") + "ダメージ" + defeats);
}

function renderBattleReview(report) {
  const [enemy, ally] = report.totals;
  for (const key of ["deployed", "defeats", "damage"]) {
    get("result-" + key).textContent = ally[key].toLocaleString("ja-JP") + " / " + enemy[key].toLocaleString("ja-JP");
  }
  const empty = !report.contact ? "キャラ同士の交戦なし" : !report.favorable.length && !report.adverse.length
    ? "今回の交戦はすべて等倍" : "該当する打撃なし";
  showReviewList("review-favorable", report.favorable.map(matchupRow), empty);
  showReviewList("review-adverse", report.adverse.map(matchupRow), empty);
  showReviewList("review-pressure", report.roles.map(role => resultRow(role.roleName, pressureText(role))), "前列・拠点への有効打なし");
}

function bestStrategyPick(choices, counters, partnerRole) {
  const strongAndSafe = pick => pick.attack.factor > 1 && pick.incoming <= 1;
  const roleFit = ({card}) => counters.includes(card.role) ? 1 + Number(card.role !== partnerRole) : 0;
  return choices.sort((a, b) => Number(strongAndSafe(b)) - Number(strongAndSafe(a)) ||
    b.attack.factor - a.attack.factor || Number(a.incoming > 1) - Number(b.incoming > 1) ||
    roleFit(b) - roleFit(a) || a.incoming - b.incoming || b.card.level - a.card.level || a.card.id - b.card.id)[0];
}

function describeStrategyPick({card, attack}, partner) {
  const intro = strategyRoleText(card.role) + "だよ。";
  if (partner && attack.factor >= 1) {
    if (card.ratings[2] <= 2 && partner.ratings[2] > 2) return intro + partner.name + "が後ろからねらいやすくなるよ。";
    if (card.ratings[2] > 2 && partner.ratings[2] <= 2) return intro + partner.name + "の後ろから敵をねらえるよ。";
  }
  const effect = attack.factor > 1 ? attack.factor + "倍きくよ。" : attack.factor === 1 ? "いつもどおりきくよ。" :
    attack.factor === 0 ? "この敵にはきかないよ。" : "この敵にはききにくいよ。";
  return intro + art.names[attack.type][0] + "のこうげきは" + effect;
}

function battleStrategy(report) {
  const pressure = report.roles[0];
  const threat = report.enemies.find(enemy => enemy.card.role === pressure?.role)?.card;
  const adverse = report.adverse.find(pair => pair.team === 0 && pair.defeats) ?? report.adverse[0];
  const target = adverse?.enemy ?? threat ?? report.enemies.find(enemy => enemy.unitDamage ||
    battle.teams[0].purchases.get(enemy.card.id) > 0)?.card ?? battle.teams[0].cards[0];
  if (!target) return {types: [], roles: [], picks: [], action: "「再挑戦」で、もう一度いどんでみよう。"};

  const [counters, tactic] = roleCounters[target.role];
  const roster = session && !drill ? session.state : null;
  const team = battle.teams[1].cards;
  const slots = roster ? roster.slots : team.map(card => card.id);
  const cap = allyLevelCap(roster);
  const pool = roster ? art.cards.filter(card => roster.members.includes(card.id))
    .map(card => makeCard(card, allyLevel(roster.levels[card.id], cap), balance, roster.levelGrowth)) : team;
  const choices = pool.map(card => ({card, attack: bestAttackType(art.matchups, card.type, target.type),
    incoming: bestAttackType(art.matchups, target.type, card.type).factor}));
  const first = bestStrategyPick(choices, counters);
  const inTeam = first && slots.includes(first.card.id);
  const second = roster && inTeam ? bestStrategyPick(choices.filter(({card}) => !slots.includes(card.id)), counters, first.card.role) : null;
  const addition = inTeam ? second : first;
  const attack = first?.attack.factor > 1 ? first.attack : bestAttackType(art.matchups, Object.keys(art.names), target.type);
  const type = art.names[attack.type][0];
  const enemy = "敵の「" + target.name + "」";
  const types = [attack.factor > 1 ? type + "タイプが有利！" : "おすすめは" + type + "タイプ",
    enemy + "は、" + typeNames(target.type) + "タイプ。" + type + "のこうげきなら、" +
    (attack.factor > 1 ? "ダメージが" + attack.factor + "倍になるよ。" : "いつもどおりきくよ。")];
  const roles = ["おすすめの役割", enemy + tactic + counters.map(strategyRoleText).join("や") + "が役に立つよ。"];
  const picks = [];
  if (first) {
    const name = "「" + first.card.name + "」";
    const group = drill ? "今日のチーム" : roster ? "手持ち" : "このチーム";
    const title = roster && inTeam ? "おすすめの" + name + "は、もうチームにいるよ！" : group + "のおすすめは" + name + "！";
    picks.push([title, describeStrategyPick(first)]);
  }
  if (second) picks.push(["もう1体入れるなら「" + second.card.name + "」！", describeStrategyPick(second, first.card)]);

  let action = addition ? "「編成を見直す」で、" + addition.card.name + "をチームに入れよう！" : "このチームで「再挑戦」しよう！";
  if (roster && inTeam && !second) action = "手持ちの仲間はみんなチームにいるよ。" + action;
  if (stage && !report.totals[1].deployed) action += " 文字を正しく打つと、仲間を出すコストがたまるよ。";
  const advice = {types, roles, picks, action};
  if (addition) {
    const empty = slots.indexOf(null);
    const slot = empty >= 0 ? empty : slots.findIndex(id => id !== first.card.id);
    advice.formation = {unit: addition.card.id, slot: slot + 1};
  }
  return advice;
}

function renderResultSquad() {
  const squad = get("result-squad");
  squad.replaceChildren(...battle.teams[1].cards.map((card, index) => {
    const member = make("li");
    member.style.setProperty("--i", index);
    const sprite = make("span", undefined, "squad-sprite");
    const canvas = make("canvas");
    canvas.setAttribute("role", "img");
    canvas.setAttribute("aria-label", card.name);
    drawPortrait(canvas, card.frontPortrait);
    sprite.append(canvas);
    member.append(sprite);
    return member;
  }));
}
