"use strict";

const roleCounters = {
  m: [["a", "h"], "増援が集まったところを、複数の相手に届く攻撃でまとめて削ろう。"],
  w: [["l", "h"], "前列を補充しながら、後ろから射程や一撃の威力を生かそう。"],
  r: [["w", "c"], "先に前列を置き、速い敵を拠点に届く前に受け止めよう。"],
  s: [["w", "l"], "押し戻されにくい前衛で連続攻撃を受け、後列から攻撃しよう。"],
  l: [["r", "m"], "前列を切らさず距離を詰めよう。敵の狙撃は近距離で威力が下がる。"],
  a: [["l", "b"], "丈夫な前衛で攻撃を受け、離れた位置から援護して巻き込みを減らそう。"],
  b: [["c", "l"], "重前衛の接近を遅らせて、近接攻撃が届く前に削ろう。"],
  h: [["r", "s"], "大技が次の一撃を準備している間に、素早く接近して攻撃を重ねよう。"],
  c: [["l", "u"], "前衛が減速している間も、後列から援護を続けよう。"],
  u: [["w", "l"], "前衛で敵を止め、その後ろから敵の中衛に届く攻撃を重ねよう。"],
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
  list.tabIndex = rows.length > 1 ? 0 : -1;
  list.scrollTop = 0;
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

function renderStrategy(report) {
  const pressure = report.roles[0];
  const threat = report.enemies.find(enemy => enemy.card.role === pressure?.role)?.card;
  const adverse = report.adverse.find(pair => pair.team === 0 && pair.defeats) ?? report.adverse[0];
  const target = adverse?.enemy ?? threat ?? report.enemies.find(enemy => enemy.unitDamage ||
    battle.teams[0].purchases.get(enemy.card.id) > 0)?.card ?? battle.teams[0].cards[0];
  if (!target) {
    get("strategy-types").textContent = "敵との交戦記録がありません。";
    get("strategy-roles").textContent = "まず前列に仲間を出して進軍を受け止めよう。";
    get("strategy-pick").textContent = "再挑戦すると新しい戦績を確認できます。";
    return;
  }
  const weakness = Object.keys(art.names).map(type => ({type, factor: affinity(art.matchups, type, target.type)}))
    .sort((a,b) => b.factor - a.factor);
  const best = weakness[0].factor;
  const types = weakness.filter(entry => entry.factor === best).slice(0, 2).map(entry => entry.type);
  const observed = adverse ?? report.favorable[0];
  let reason = observed ? "今回の「" + matchupName(observed) + "」は×" + observed.factor + "（" + observed.hits + "打）。" : "";
  if (adverse?.team === 0) {
    const resist = Object.entries(art.matchups[adverse.type]).filter(([, factor]) => factor < 1)
      .sort((a,b) => a[1] - b[1])[0];
    if (resist) reason += "単タイプの「" + art.names[resist[0]][0] + "」なら、この攻撃を" +
      (resist[1] === 0 ? "無効にできる。" : "×" + resist[1] + "に抑えられる。");
  }
  get("strategy-types").textContent = reason + "敵の" + target.name + "（" + typeNames(target.type) + "）を攻めるには、" +
    types.map(type => "「" + art.names[type][0] + "」").join("か") + "が×" + best + "で有効。";

  const opponent = threat ?? target;
  const [counters, tactic] = roleCounters[opponent.role];
  const counterNames = counters.map(code => art.cards.find(card => card.role === code).roleName);
  get("strategy-roles").textContent = (pressure ? "敵の" + pressure.roleName + "（" + pressureText(pressure) + "）。" :
    "敵の" + opponent.name + "の役割は" + opponent.roleName + "。") +
    "対策の候補は" + counterNames.join("・") + "。" + tactic;

  const pool = session && !drill ? art.cards.filter(card => session.state.members.includes(card.id))
    .map(card => makeCard(card, allyLevel(session.state.levels[card.id], allyLevelCap(session.state)))) : battle.teams[1].cards;
  const choices = pool.map(card => ({card, attack: bestAttackType(art.matchups, card.type, target.type),
    incoming: bestAttackType(art.matchups, target.type, card.type).factor}));
  choices.sort((a,b) => b.attack.factor - a.attack.factor || a.incoming - b.incoming ||
    Number(counters.includes(b.card.role)) - Number(counters.includes(a.card.role)));
  const choice = choices.find(entry => entry.attack.factor > 1 && entry.incoming <= 1) ?? choices[0];
  const poolName = drill ? "貸与部隊" : session ? "手持ち" : "編成中の仲間";
  const pick = choice?.attack.factor ? poolName + "の" + choice.card.name + "（" + choice.card.roleName + "）は、" + target.name + "に" +
    art.names[choice.attack.type][0] + "で×" + choice.attack.factor + "。受ける攻撃は最大×" + choice.incoming + "。" :
    "今の" + poolName + "には、" + target.name + "に攻撃が通るタイプがいない。";
  const rolePick = choices.find(({card}) => counters.includes(card.role) &&
    bestAttackType(art.matchups, opponent.type, card.type).factor <= 1 && bestAttackType(art.matchups, card.type, opponent.type).factor > 0);
  const start = stage && !report.totals[1].deployed ? "今回は味方の出撃が0体。まず正しい打鍵でコストをためて出撃しよう。" : "";
  get("strategy-pick").textContent = start + pick + (rolePick && (rolePick !== choice || !choice?.attack.factor) ?
    "　" + rolePick.card.roleName + "の" + rolePick.card.name + "も役割対策に使える。" : "");
}

function renderResultSquad() {
  const squad = get("result-squad");
  squad.replaceChildren(...battle.teams[1].cards.map((card, index) => {
    const member = make("li");
    member.style.setProperty("--i", index);
    member.title = card.name;
    const sprite = make("span", undefined, "squad-sprite");
    const canvas = make("canvas");
    canvas.setAttribute("aria-hidden", "true");
    drawPortrait(canvas, card.frontPortrait);
    sprite.append(canvas);
    member.append(sprite, make("span", card.name, "squad-name"));
    return member;
  }));
  const particles = get("result-particles");
  particles.replaceChildren();
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  for (let index = 0; index < 32; index++) {
    const particle = make("i");
    particle.style.left = (index * 37 % 100) + "%";
    particle.style.setProperty("--delay", (index % 9 * .09) + "s");
    particle.style.setProperty("--drift", (index * 23 % 80 - 40) + "px");
    particles.append(particle);
  }
}
