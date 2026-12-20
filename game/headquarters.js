"use strict";

const hq = openCampaign(commandData.starters);
const profile = hq.state;
const node = id => document.getElementById(id);
const {country, stages, nextBase} = campaignFront(profile);
const front = savedFront(profile, country);
const lastStage = commandData.stages.find(stage => stage.country === hq.country && stage.id === hq.stageId);
const openPanel = CommandShell.bind(hq, {country: lastStage?.country ?? country, stageId: lastStage?.id ?? nextBase.id, onSettingsChange: syncLinks});
const squadCards = Array.from({length: 5}, (_, i) => commandData.roster.find(card => card.id === profile.slots[i]));

function element(tag, text) {
  const item = document.createElement(tag);
  if (text !== undefined) item.textContent = text;
  return item;
}
function linkTo(path, extra = {}) {
  return hq.href("game/" + path, nextBase.id, {country, ...extra});
}
function syncLinks() {
  node("launch").href = profile.slots.some(Boolean)
    ? linkTo(country + "-stage-map.html", {sortie: 1}) : linkTo("formation.html");
  node("request").href = linkTo("supply.html");
  node("team-link").href = linkTo("formation.html");
  node("drill-link").href = linkTo("battle.html", {exercise: "daily"});
}

function paintSquad() {
  const cap = allyLevelCap(profile);
  node("squad").replaceChildren(...squadCards.map(card => {
    const li = element("li");
    const portrait = element("div");
    portrait.className = "squad-portrait";
    const img = element("canvas");
    img.width = 85; img.height = 62;
    img.setAttribute("aria-hidden", "true");
    const level = card ? allyLevel(profile.levels[card.id], cap) : 1;
    const stage = card ? CharacterEvolution.stageAt(card.id, level) : 0;
    if (card) CharacterEvolution.paintPortrait(img, card.id, stage, evolutionPortraitBounds[card.id - 1][stage]);
    portrait.append(img);
    li.append(portrait, element("strong", card ? CharacterEvolution.nameAt(card, stage) : "空き枠"), element("small", card ? card.role + " Lv." + level : "未編成"));
    return li;
  }));
}
paintSquad();
const fronts = campaignCountries.map(key => savedFront(profile, key));
const records = fronts.flatMap(front => Object.values(front.records));
const medals = fronts.reduce((sum, front) => sum + front.cleared.length, 0) + records.filter(r => r.precision).length + records.filter(r => r.command).length;
const conquered = country === campaignCountries.at(-1) && front.cleared.length === stages.length;
if (country !== "japan") {
  document.body.classList.add("usa-front");
  node("front-name").textContent = nextBase.region;
  node("title").textContent = campaignLevels[country].name + "戦線";
  document.querySelector(".objective").textContent = "育てた部隊で" + nextBase.name + "の守備隊に挑め。";
  node("clear-label").textContent = "制圧した拠点";
}
node("target-index").textContent = (conquered ? "最終拠点" : "攻略目標") + "　" + String(nextBase.frontNumber).padStart(2, "0") + " / " + stages.length;
node("target-place").textContent = nextBase.name;
const targetLevel = node("target-enemy-level");
if (targetLevel && Number.isFinite(nextBase.averageEnemyLevel)) targetLevel.textContent = enemyLevelLabel(nextBase.averageEnemyLevel);
const targetField = country === "japan" && japanFieldIndex.find(entry => entry.id === nextBase.id);
node("target-landmark").textContent = targetField?.name ?? nextBase.landmark;
node("target-scenery").src = "game/media/" + nextBase.image;
if (conquered) {
  node("title").textContent = "全戦線制圧";
  document.querySelector(".objective").textContent = "全" + commandData.stages.length + "拠点を制圧。各戦線に再出撃して、残る勲章を獲得できます。";
  node("launch").firstChild.data = "最終拠点に再戦 ";
}
if (!profile.slots.some(Boolean)) node("launch").firstChild.data = "出撃部隊を編成 ";
node("clear-stat").replaceChildren(document.createTextNode(front.cleared.length + " "), element("small", "/ " + stages.length));
node("clear-meter").max = stages.length;
node("clear-meter").value = front.cleared.length;
node("medal-stat").textContent = medals;
node("unit-stat").textContent = profile.members.length;
let midnightTimer;
function showDaily() {
  const now = new Date();
  const day = FieldOrders.dayKey(now);
  node("drill-date").dateTime = day;
  node("drill-date").textContent = day.slice(5).replace("-", ".");
  const xp = exerciseRewardXp(profile, exerciseRewardMultiplier(profile, day));
  node("drill-title").textContent = xp ? FieldOrders.daily(day).name : "演習未開放";
  node("drill-footer").hidden = !xp;
  node("drill-reward-xp").textContent = "+" + xp.toLocaleString("ja-JP");
  const exercise = profile.exerciseDays[day];
  let brief = "貸与部隊で挑む、90秒の拠点戦。";
  if (!xp) brief = profile.experience >= maxCampaignExperience
    ? "経験値が上限に達しています。" : "拠点を1か所制圧すると挑戦できます。";
  else if (exercise?.best !== undefined) brief = "本日の自己ベスト　" + exercise.best.toLocaleString("ja-JP") + " 点";
  node("drill-brief").textContent = brief;
  clearTimeout(midnightTimer);
  const tomorrow = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
  midnightTimer = setTimeout(showDaily, tomorrow - now + 50);
}
syncLinks();
showDaily();
screenListen(window, "focus", () => {
  if (hq.sync()) GamePlayers.refresh();
  else showDaily();
});
function note(heading, body) {
  const item = element("div");
  item.append(element("strong", heading), element("p", body));
  return item;
}
function keyReference() {
  const list = element("dl");
  list.className = "records key-reference";
  for (const [label, keys] of [
    ["上部タブへ移動", ["1", "2", "3", "4", "5"]],
    ["ユーザー切替", ["U"]],
    ["次の項目", ["Tab"]],
    ["前の項目", ["Shift+Tab"]],
    ["左右・値の変更", ["F", "J"]],
    ["決定", ["S"]],
    ["戻る・閉じる", ["Esc"]],
  ]) {
    const caps = element("dd");
    caps.append(...keys.map(key => element("kbd", key)));
    list.append(element("dt", label), caps);
  }
  return list;
}
node("open-help").addEventListener("click", () => openPanel("briefing", "遊び方",
  keyReference(),
  note("敵拠点を制圧する", "お題をローマ字で打つと出撃コストが増えます。オート召喚で味方が進軍し、敵拠点のHPを0にすると勝利です。"),
  note("号令を選ぶ", "お題を打ち切ると指揮ゲージが1つ、ノーミスなら2つたまります。6つで「総攻撃」か「補給」を発令できます。"),
  note("空挺補給", "Bで補給要請を開きます。単発は軍票1枚、10連は10枚で最後の1枠が特級確定。育成アイテムは仲間の情報・育成、戦訓教範は補給物資一覧から使えます。戦闘アイテムは出撃準備で3種類まで選べ、勝利時だけ消費します。"),
  note("軍票の獲得", "初制圧は通常2枚、地方ボス5枚、戦区を制圧する最後の1拠点は10枚。故郷の特別ミッションと最前線戦区の再攻略は1枚、ほかの戦区の再攻略は50%で1枚。日替わり演習は当日初勝利で2枚、2勝目で1枚、以降は50%で1枚。"),
  note("部隊を育てる", "勝つと経験値を獲得し、初回制圧で門番が仲間になります。部隊編成で出撃枠と育成する仲間を選べます。")));
node("open-records").addEventListener("click", () => {
  const list = element("dl");
  list.className = "records";
  const unlocked = campaignCountries.filter(key => frontUnlocked(profile, key));
  for (const [label, value] of [...unlocked.map(key => [campaignLevels[key].name + "の制圧拠点", savedFront(profile, key).cleared.length + " / " + campaignLevels[key].count]),
    ["獲得勲章", medals + " / " + commandData.stages.length * 3], ["加入した仲間", profile.members.length + " / " + commandData.roster.length],
    ["勝利時の最高打鍵速度", Math.max(0, ...records.map(r => r.kpm)) + " 打/分"]]) {
    list.append(element("dt", label), element("dd", value));
  }
  openPanel("hq", "戦績", list, note("拠点ごとの勲章", "「制圧」は勝利、「精密」は3語以上を打ち切り正確率95%以上で勝利、「指揮」は号令を使って勝利すると獲得できます。"));
});
