GameApp.register("game/formation.html", {"title":"部隊編成 | 打鍵戦線","styles":[{"href":"game/play-layout.css?v=444d240df6f1"},{"href":"game/command-shell.css?v=73562b1c4e7e"},{"href":"game/evolution-scene.css?v=d23252a10f4e"},{"href":"game/formation.css?v=57482307cda7"},{"href":"game/hometown-mission.css?v=2efb07ecfe0c"},{"href":"game/filter-picker.css?v=76255bdd7d9f"},{"href":"game/type-guide.css?v=fbdc3b01038d"},{"href":"game/players.css?v=85fbd2d5bc4d"},{"href":"game/keyboard.css?v=b2c2d7788fb1"},{"href":"game/chiba-formation.css?v=00372f64e52d"},{"href":"game/gacha-use.css?v=72a170ca8de8"}],"attributes":[{"name":"class","value":"play-page formation-page"}],"html":"\n<header class=\"mast\" data-screen=\"formation\"></header>\n\n<main id=\"main\" class=\"shell formation landscape-main\" aria-labelledby=\"screen-label\">\n  <section class=\"team\" aria-labelledby=\"team-title\">\n    <div class=\"section-head\">\n      <h2 id=\"team-title\">出撃部隊</h2>\n      <div class=\"team-actions\"><output class=\"count\" id=\"team-count\" aria-label=\"編成数\"></output><button id=\"sortie-guide-open\" class=\"button\" type=\"button\" aria-haspopup=\"dialog\" disabled=\"\">出撃ガイド</button><button id=\"formation-matchups\" class=\"button\" type=\"button\" data-type-guide=\"\" aria-haspopup=\"dialog\">タイプ相性</button></div>\n    </div>\n    <ol class=\"slots\" id=\"slots\" data-key-start=\"\"></ol>\n  </section>\n  <section class=\"roster\" aria-labelledby=\"roster-title\">\n    <div class=\"section-head\">\n      <div class=\"roster-title\"><h2 id=\"roster-title\">手持ちキャラ</h2><span class=\"count\" id=\"roster-count\"></span></div>\n      <button id=\"roster-sort\" class=\"button\" type=\"button\" aria-controls=\"cards\" aria-keyshortcuts=\"O\" title=\"並び順を切り替える\">図鑑順</button>\n      <div class=\"roster-filters\">\n        <button id=\"filter-type\" class=\"filter-trigger\" type=\"button\" value=\"\" aria-haspopup=\"dialog\" aria-keyshortcuts=\"T\">タイプ　すべて</button>\n        <button id=\"filter-role\" class=\"filter-trigger\" type=\"button\" value=\"\" aria-haspopup=\"dialog\" aria-keyshortcuts=\"R\">役割　すべて</button>\n      </div>\n      <div class=\"roster-size\" role=\"group\" aria-label=\"手持ちキャラの表示サイズ\">\n        <button id=\"roster-larger\" class=\"button\" type=\"button\" aria-controls=\"cards\" aria-label=\"キャラの枠を拡大\" aria-keyshortcuts=\"Plus\" disabled=\"\"><kbd>+</kbd></button>\n        <output id=\"roster-size-label\" aria-live=\"polite\">標準</output>\n        <button id=\"roster-smaller\" class=\"button\" type=\"button\" aria-controls=\"cards\" aria-label=\"キャラの枠を縮小\" aria-keyshortcuts=\"-\"><kbd>-</kbd></button>\n      </div>\n      <div class=\"pagination\" role=\"group\" aria-label=\"手持ちキャラのページ切り替え\">\n        <button id=\"previous-page\" aria-keyshortcuts=\"F\" class=\"button\" type=\"button\" aria-controls=\"cards\" aria-label=\"前のページ\">前へ</button>\n        <output id=\"roster-page\" class=\"count\" aria-label=\"ページ番号\"></output>\n        <button id=\"next-page\" aria-keyshortcuts=\"J\" class=\"button\" type=\"button\" aria-controls=\"cards\" aria-label=\"次のページ\">次へ</button>\n      </div>\n    </div>\n    <ul class=\"cards\" id=\"cards\" data-size=\"normal\"></ul>\n    <p id=\"roster-empty\" hidden=\"\">条件に合う手持ちキャラはいません。</p>\n  </section>\n  <section class=\"selection\" aria-label=\"育成と編成の操作\">\n    <div class=\"selection-group\">\n      <div>\n        <span class=\"selection-label\" id=\"inspect-source\"></span>\n        <strong id=\"inspect-character\"></strong>\n      </div>\n      <button class=\"button\" id=\"open-training\" aria-keyshortcuts=\"H\" type=\"button\" aria-haspopup=\"dialog\" aria-describedby=\"inspect-source inspect-character\">情報・育成</button>\n    </div>\n    <div class=\"selection-group\">\n      <div>\n        <span class=\"selection-label\">編成候補</span>\n        <strong id=\"selected-character\"></strong>\n        <p id=\"status\" role=\"status\"></p>\n      </div>\n      <div class=\"selection-actions\">\n        <button class=\"button\" id=\"unassign\" aria-keyshortcuts=\"G\" type=\"button\" aria-label=\"選んだ出撃枠から外す\">枠から外す</button>\n        <button class=\"button primary\" id=\"assign\" aria-keyshortcuts=\"S\" type=\"button\" aria-describedby=\"selected-character\">編成する</button>\n      </div>\n    </div>\n  </section>\n<dialog class=\"play-dialog sortie-guide\" id=\"sortie-guide\" data-bgm=\"briefing\" aria-labelledby=\"sortie-guide-title\">\n  <header class=\"play-dialog-head\"><h2 id=\"sortie-guide-title\">出撃ガイド</h2><form method=\"dialog\"><button class=\"button\" autofocus=\"\">閉じる</button></form></header>\n  <div class=\"play-dialog-body\">\n    <section><h3 id=\"sortie-enemy-title\"></h3><ul id=\"sortie-enemies\"></ul></section>\n    <section><h3>有利なタイプ</h3><p id=\"sortie-types\"></p></section>\n    <section><h3>おすすめの役割</h3><p id=\"sortie-roles\"></p></section>\n    <section><h3>前のバトルでおすすめされた仲間</h3><p id=\"sortie-pick\"></p></section>\n  </div>\n</dialog>\n<dialog class=\"detail\" id=\"character-detail\" data-bgm=\"training\" aria-labelledby=\"detail-title character-name\">\n  <div class=\"section-head\">\n    <h2 id=\"detail-title\">情報・育成</h2>\n    <span class=\"dialog-xp\" id=\"training-xp\"></span>\n    <form method=\"dialog\"><button class=\"button\" type=\"submit\" autofocus=\"\">閉じる</button></form>\n  </div>\n  <div class=\"detail-body\">\n    <div>\n      <div class=\"art detail-art\" id=\"portrait\" tabindex=\"0\" data-key-arrows=\"\" role=\"group\" aria-label=\"キャラの回転プレビュー\">\n        <canvas id=\"detail-stone\" width=\"192\" height=\"192\" hidden=\"\" tabindex=\"0\" data-key-arrows=\"\"></canvas>\n        <canvas id=\"detail-canvas\" width=\"1\" height=\"1\" aria-hidden=\"true\"></canvas>\n        <canvas id=\"detail-effect\" hidden=\"\" aria-hidden=\"true\" style=\"padding:0\"></canvas>\n      </div>\n      <div class=\"rotation-tools\" role=\"group\" aria-label=\"キャラの回転\">\n        <button class=\"button\" id=\"rotate-left\" aria-keyshortcuts=\"F\" type=\"button\">左回転</button>\n        <button class=\"button\" id=\"auto-rotate\" aria-keyshortcuts=\"G\" type=\"button\" aria-pressed=\"true\">自動回転</button>\n        <button class=\"button\" id=\"rotate-right\" aria-keyshortcuts=\"J\" type=\"button\">右回転</button>\n      </div>\n    </div>\n    <div class=\"detail-info\">\n      <h3 class=\"detail-title\" id=\"character-name\"></h3>\n      <p class=\"detail-role\"><span id=\"character-role\"></span> ／ <a id=\"training-evolution\" aria-keyshortcuts=\"5\" href=\"field-guide.html\">仲間図鑑</a> ／ <button type=\"button\" data-type-guide=\"\" aria-haspopup=\"dialog\">タイプ相性</button></p>\n      <div class=\"types\" id=\"character-types\"></div>\n      <p class=\"flavor\" id=\"flavor\"></p>\n      <dl class=\"stats\">\n        <div><dt>体力</dt><dd><span id=\"hp\"></span><span class=\"next\" id=\"next-hp\"></span></dd></div>\n        <div><dt>基礎威力</dt><dd><span id=\"power\"></span><span class=\"next\" id=\"next-power\"></span></dd></div>\n        <div><dt>出撃コスト</dt><dd id=\"deploy-cost\"></dd></div>\n      </dl>\n      <div class=\"upgrade\">\n        <div><p class=\"level-path\"><span id=\"level-path\"></span><small id=\"level-cap\"></small></p><p class=\"cost-note\" id=\"cost-note\"></p></div>\n        <button class=\"button\" type=\"button\" id=\"item-upgrade\" aria-keyshortcuts=\"I\" aria-haspopup=\"dialog\">アイテム使用</button>\n        <button class=\"button primary\" id=\"upgrade\" aria-keyshortcuts=\"S\" type=\"button\" aria-describedby=\"cost-note\">XPでレベルアップ</button>\n        <button class=\"button primary\" id=\"open-mission\" aria-keyshortcuts=\"S\" type=\"button\" aria-haspopup=\"dialog\" aria-controls=\"mission-confirm\" aria-describedby=\"cost-note\" hidden=\"\">特別ミッションへ出撃</button>\n      </div>\n      <section class=\"upgrade stone-info\" id=\"stone-info\" hidden=\"\" aria-label=\"チバストーン\">\n        <div><div class=\"stone-title\"><strong id=\"stone-name\"></strong><span id=\"stone-status\"></span></div>\n          <p>入手場所　千葉戦区 ／ <span id=\"stone-place\"></span></p></div>\n        <button type=\"button\" class=\"button primary\" id=\"take-stone\">チバストーンを入手</button>\n        <button type=\"button\" class=\"button\" id=\"switch-form\" hidden=\"\"></button>\n      </section>\n      <p class=\"status\" id=\"training-status\" role=\"status\"></p>\n    </div>\n  </div>\n</dialog>\n</main>\n<dialog class=\"play-dialog mission-confirm\" id=\"mission-confirm\" data-bgm=\"briefing\" aria-labelledby=\"mission-confirm-title\">\n  <div class=\"mission-briefing\">\n    <header><p id=\"mission-origin\"></p><h2 id=\"mission-confirm-title\">故郷の特別ミッション</h2></header>\n    <canvas id=\"mission-actor\" aria-hidden=\"true\"></canvas>\n  </div>\n  <div class=\"play-dialog-body\">\n    <p id=\"mission-instruction\"></p>\n    <p id=\"mission-reward\"></p>\n  </div>\n  <footer class=\"play-dialog-actions\">\n    <form method=\"dialog\"><button class=\"button\" autofocus=\"\">やめる</button></form>\n    <button class=\"button primary\" id=\"mission-sortie\" type=\"button\" aria-keyshortcuts=\"S\" aria-controls=\"mission-party\">出撃する</button>\n  </footer>\n</dialog>\n<dialog class=\"play-dialog mission-party\" id=\"mission-party\" aria-labelledby=\"mission-party-title\" aria-describedby=\"mission-party-question\">\n  <header class=\"play-dialog-head\"><h2 id=\"mission-party-title\">出撃部隊の入れ替え</h2></header>\n  <div class=\"play-dialog-body\">\n    <p id=\"mission-party-question\"></p>\n    <ol class=\"slots\" id=\"mission-slots\" aria-label=\"出撃枠\" data-key-start=\"\"></ol>\n    <div class=\"slots mission-reserve\">\n      <div class=\"mission-reserve-note\" role=\"status\">\n        <h3 id=\"mission-reserve-title\"></h3>\n        <p id=\"mission-swap-note\"></p>\n      </div>\n    </div>\n  </div>\n  <footer class=\"play-dialog-actions\">\n    <form method=\"dialog\"><button class=\"button\" autofocus=\"\">キャンセル</button></form>\n    <button class=\"button primary\" id=\"mission-party-sortie\" type=\"button\" aria-keyshortcuts=\"S\" disabled=\"\">出撃する</button>\n  </footer>\n</dialog>\n<dialog class=\"evolution-scene\" id=\"evolution-scene\" data-bgm=\"evolution\" aria-labelledby=\"evolution-title\" aria-describedby=\"evolution-caption\">\n  <div class=\"evolution-stage\">\n    <canvas aria-hidden=\"true\"></canvas>\n    <header><strong></strong><h1></h1></header>\n    <section aria-live=\"polite\" aria-atomic=\"true\">\n      <small></small>\n      <h2 class=\"evolution-name\" id=\"evolution-title\"></h2>\n      <p id=\"evolution-caption\"></p>\n    </section>\n  </div>\n  <button class=\"evolution-action\" type=\"button\" autofocus=\"\"></button>\n</dialog>\n<noscript><p class=\"wrap\">部隊編成の操作にはJavaScriptが必要です。</p></noscript>\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n<template id=\"campaign-screen\" data-players=\"formation\"></template>\n\n\n\n"}, function* (screenLife) {
"use strict";
const {location, history, requestAnimationFrame, cancelAnimationFrame, setTimeout, clearTimeout, ResizeObserver} = screenLife;
"use strict";

const africaLevels = {name: "アフリカ", count: 55, offset: 188, firstEnemy: 81, lastEnemy: 126.6};
const africaEnemyStep = (africaLevels.lastEnemy - africaLevels.firstEnemy) / (africaLevels.count - 1);
const campaignLevels = {
  japan: {name: "日本", count: 47, offset: 0, firstEnemy: 1, lastEnemy: 20},
  usa: {name: "アメリカ", count: 50, offset: 47, firstEnemy: 21, lastEnemy: 40},
  eu: {name: "ヨーロッパ", count: 45, offset: 97, firstEnemy: 41, lastEnemy: 60},
  asia: {name: "アジア", count: 46, offset: 142, firstEnemy: 61, lastEnemy: 80},
  africa: africaLevels,
  latam: {name: "中南米・カリブ海", count: 35, offset: 297, firstEnemy: africaLevels.lastEnemy + africaEnemyStep,
    lastEnemy: africaLevels.lastEnemy + africaEnemyStep * 35},
  chiba: {name: "千葉", count: 54, offset: 243, firstEnemy: 100, lastEnemy: 100},
};
const campaignCountries = Object.keys(campaignLevels);
const mainCampaignCountries = campaignCountries.filter(country => country !== "chiba");
const allyCaps = {japan: 30, usa: 50, eu: 70, asia: 90, africa: 130, latam: 160};
const maxCampaignExperience = 1e9;
function savedFront(progress, country) {
  return country === "japan" ? progress : progress?.[country];
}
function clearedFront(progress, country) {
  const cleared = new Set(savedFront(progress, country)?.cleared);
  if (cleared.size !== campaignLevels[country].count) return false;
  // US stages use the 50 state FIPS codes, with gaps for non-state entries.
  const limit = country === "usa" ? 56 : campaignLevels[country].count;
  for (const id of cleared) {
    if (!Number.isInteger(id) || id < 1 || id > limit) return false;
    if (country === "usa" && [3, 7, 11, 14, 43, 52].includes(id)) return false;
  }
  return true;
}
function activeCountry(progress) {
  return mainCampaignCountries.find(country => !clearedFront(progress, country)) ?? mainCampaignCountries.at(-1);
}
function frontUnlocked(progress, country) {
  if (country === "chiba") return !!progress?.cleared?.includes(12);
  const index = mainCampaignCountries.indexOf(country);
  return index >= 0 && index <= mainCampaignCountries.indexOf(activeCountry(progress));
}

// 地方ボスの拠点IDに増援回数を割り当てる。
const bossWavesByArea = {
  japan: {40: 1, 34: 1, 36: 2, 24: 2, 22: 3, 9: 3, 2: 2, 1: 4},
  usa: {42: 1, 38: 2, 48: 2, 53: 3, 2: 2, 15: 4},
  eu: {5: 1, 9: 2, 15: 2, 20: 2, 24: 3, 28: 3, 45: 4},
  asia: {10: 1, 17: 2, 22: 2, 31: 2, 36: 3, 42: 3, 46: 4},
  africa: {7: 1, 23: 2, 32: 2, 46: 3, 51: 3, 55: 4},
  latam: {5: 1, 8: 2, 10: 2, 14: 3, 27: 3, 35: 4},
};

function bossWaveCount(stage) {
  if (stage?.country === "chiba") return stage.boss ? 4 : 2;
  return stage?.boss ? bossWavesByArea[stage.country]?.[stage.id] ?? 1 : 0;
}

function stageVictoryXp(stage) {
  if (stage.country === "chiba") return stage.xp;
  const waves = bossWaveCount(stage);
  return waves ? Math.round(stage.xp * waves * 0.75) : stage.xp;
}

const validExerciseDay = day => typeof day === "string" && /^\d{4}-\d{2}-\d{2}$/.test(day);

function readExerciseDays(saved) {
  const exerciseDays = {};
  const integer = (value, max = Number.MAX_SAFE_INTEGER) => Number.isSafeInteger(value) && value >= 0 && value <= max ? value : 0;
  function saveDay(day, entry) {
    if (!validExerciseDay(day) || !entry || typeof entry !== "object") return;
    exerciseDays[day] = {
      day, best: entry.best === undefined ? undefined : integer(entry.best, 1e7), won: entry.won === true,
      baseTpm: Number.isFinite(entry.baseTpm) && entry.baseTpm >= 0 ? entry.baseTpm : undefined,
      wins: entry.won === true ? Math.max(1, integer(entry.wins)) : 0,
      losses: integer(entry.losses), attempts: integer(entry.attempts),
    };
  }
  const legacy = saved.exercise;
  saveDay(legacy?.day, legacy);
  for (const [day, entry] of Object.entries(saved.exerciseDays ?? {})) saveDay(day, entry);
  const exerciseLegacyDay = validExerciseDay(saved.exerciseLegacyDay) ? saved.exerciseLegacyDay
    : validExerciseDay(legacy?.day) ? legacy.day : undefined;
  return {exerciseDays, exerciseLegacyDay};
}

function exerciseProgressForDay(progress, day) {
  return progress.exerciseDays[day] ?? {day, won: false, wins: 0, losses: 0, attempts: 0};
}

function exerciseRewardMultiplier(progress, day) {
  const minimum = 1.5;
  if (day < progress.exerciseLegacyDay) return minimum;
  return Math.max(minimum, 5 - 0.5 * exerciseProgressForDay(progress, day).attempts);
}

function exerciseRewardXp(progress, multiplier, stages = commandData.stages) {
  let highest;
  for (const stage of stages) {
    if (stage.number > (highest?.number ?? 0) && savedFront(progress, stage.country)?.cleared?.includes(stage.id)) {
      highest = stage;
    }
  }
  return Math.min((highest?.xp ?? 0) * multiplier, maxCampaignExperience - (progress.experience ?? 0));
}

function allyLevelCap(progress) {
  return allyCaps[activeCountry(progress)];
}

function allyLevel(trainedLevel, cap) {
  return Number.isSafeInteger(trainedLevel) && trainedLevel > 0 ? Math.min(trainedLevel, cap) : 1;
}

function hometownMission(progress, unit) {
  if (!progress?.members.includes(unit)) return null;
  const origin = commandData.stages.find(stage => stage.recruit === unit);
  const nextLevel = CharacterEvolution.lines[unit - 1]?.levels[1];
  if (!origin || !nextLevel || !frontUnlocked(progress, origin.country) ||
      !savedFront(progress, origin.country)?.cleared.includes(origin.id) ||
      nextLevel > allyLevelCap(progress) || progress.levels[unit] >= nextLevel) return null;
  return {unit, origin, level: nextLevel - 1, nextLevel};
}

function claimHometownVictory(progress, unit, multiplier = 1) {
  const mission = hometownMission(progress, unit);
  if (!mission || progress.levels[unit] !== mission.level) return false;
  progress.levels[unit] = mission.nextLevel;
  progress.experience += stageVictoryXp(mission.origin) * multiplier;
  return true;
}

function enemyLevelLabel(average) {
  return "敵平均 Lv." + average.toLocaleString("ja-JP", {maximumFractionDigits: 1});
}

function campaignCountry() {
  const selected = document.body.dataset.country ?? new URLSearchParams(location.search).get("country");
  return campaignCountries.includes(selected) ? selected : "japan";
}

function campaignFront(progress) {
  const country = activeCountry(progress);
  const stages = commandData.stages.filter(stage => stage.country === country);
  const saved = savedFront(progress, country);
  const cleared = Array.isArray(saved?.cleared) ? saved.cleared : [];
  const nextBase = stages.find(stage => !cleared.includes(stage.id)) ?? stages.at(-1);
  return {country, stages, nextBase};
}

// アフリカでは直近の門番による編成を基本に、共通の弱点を成立させる。
// 以下は門番以外の4体を調整する拠点。先頭の門番は拠点の加入キャラを使う。
const africaEnemySupportOverrides = {
  1: [1, 3, 23, 198],
  3: [202, 201, 3, 191],
  6: [205, 204, 203, 201],
  7: [206, 204, 203, 201],
  8: [206, 205, 204, 203],
  9: [208, 207, 205, 204],
  10: [209, 208, 206, 202],
  11: [210, 209, 207, 204],
  12: [211, 210, 209, 203],
  13: [212, 211, 210, 207],
  14: [213, 212, 211, 206],
  15: [214, 213, 212, 206],
  17: [216, 215, 214, 210],
  23: [222, 221, 220, 209],
  28: [227, 226, 225, 211],
  34: [233, 232, 231, 219],
  36: [235, 234, 233, 224],
  38: [237, 235, 234, 218],
  39: [238, 237, 236, 207],
  43: [241, 240, 239, 208],
  44: [242, 241, 240, 205],
  45: [244, 243, 242, 230],
  46: [245, 244, 243, 230],
  47: [246, 244, 243, 242],
  48: [247, 246, 244, 235],
  49: [248, 247, 245, 243],
  52: [251, 250, 249, 241],
  53: [252, 251, 249, 245],
  54: [253, 252, 250, 232],
  55: [254, 253, 251, 242],
};

// enemies は本編ID、stones は図鑑の系統番号。配置はセーブ間・再読込後も共通。
// enemies は本編のキャラID、stones は全形態で共有する石の図鑑ID。
const chibaSites = {
  1: {enemies: [1, 33, 236, 54, 18], stones: [1, 3, 23]},
  2: {enemies: [3, 164, 232, 28, 160], stones: [54, 70]},
  3: {enemies: [256, 110, 115, 251, 122], stones: [16, 29, 126, 237, 241, 283]},
  4: {enemies: [257, 107, 226, 148, 246], stones: [76, 105, 147, 198, 270, 293]},
  5: {enemies: [258, 219, 227, 66, 56], stones: [25, 45, 71, 213, 227, 238]},
  6: {enemies: [259, 237, 258, 61, 21], stones: [12, 36, 56, 69, 202, 218]},
  7: {enemies: [260, 192, 65, 12, 29], stones: [80, 88, 187, 232, 233, 254]},
  8: {enemies: [261, 27, 131, 96, 200], stones: [28, 66, 158, 275, 277, 286]},
  9: {enemies: [262, 13, 129, 201, 4], stones: [95, 96, 101, 183, 209, 252]},
  10: {enemies: [263, 241, 172, 196, 190], stones: [161, 173, 199, 222, 244, 245]},
  11: {enemies: [264, 220, 111, 121, 60], stones: [74, 118, 123, 215, 264, 291]},
  12: {enemies: [265, 91, 42, 89, 185], stones: [124, 127, 201, 235, 281, 297]},
  13: {enemies: [19, 31, 212, 109, 3], stones: [31, 150, 208, 211, 242, 298]},
  14: {enemies: [266, 225, 171, 102, 175], stones: [10, 26, 32, 51, 174, 273]},
  15: {enemies: [267, 262, 250, 189, 204], stones: [65, 136, 155, 189, 256, 287]},
  16: {enemies: [97, 223, 152, 117, 161], stones: [119, 125, 170, 191, 259, 276]},
  17: {enemies: [268, 181, 252, 243, 71], stones: [110, 120, 151, 169, 226, 243]},
  18: {enemies: [36, 178, 39, 130, 266], stones: [52, 67, 97, 140, 149, 268]},
  19: {enemies: [269, 93, 235, 193, 149], stones: [2, 5, 113, 153, 197, 212]},
  20: {enemies: [270, 19, 11, 63, 2], stones: [152, 167, 181, 185, 194, 228]},
  21: {enemies: [271, 249, 133, 68, 44], stones: [35, 48, 82, 108, 274, 288]},
  22: {enemies: [272, 64, 233, 202, 8], stones: [92, 93, 103, 112, 141, 162]},
  23: {enemies: [125, 127, 166, 205, 209], stones: [21, 73, 115, 164, 219, 263]},
  24: {enemies: [273, 156, 20, 14, 23], stones: [63, 117, 166, 203, 260, 261]},
  25: {enemies: [274, 43, 211, 32, 271], stones: [130, 171, 176, 190, 196, 258]},
  26: {enemies: [275, 50, 159, 24, 105], stones: [131, 144, 145, 179, 285, 295]},
  27: {enemies: [276, 229, 155, 48, 118], stones: [14, 34, 146, 177, 239, 292]},
  28: {enemies: [277, 82, 46, 144, 37], stones: [100, 157, 165, 206, 246, 269]},
  29: {enemies: [55, 73, 114, 257, 135], stones: [18, 24, 43, 111, 207, 278]},
  30: {enemies: [278, 176, 173, 179, 253], stones: [78, 84, 87, 134, 172, 250]},
  31: {enemies: [279, 84, 247, 113, 197], stones: [8, 30, 40, 188, 224, 229]},
  32: {enemies: [280, 16, 87, 244, 158], stones: [13, 81, 137, 163, 225, 251]},
  33: {enemies: [281, 267, 279, 214, 70], stones: [77, 116, 122, 247, 266, 267]},
  34: {enemies: [282, 55, 187, 217, 215], stones: [20, 91, 182, 184, 200, 271]},
  35: {enemies: [283, 34, 41, 263, 207], stones: [42, 59, 107, 135, 186, 240]},
  36: {enemies: [284, 136, 177, 119, 183], stones: [49, 89, 104, 230, 257, 284]},
  37: {enemies: [285, 146, 282, 53, 218], stones: [27, 83, 129, 195, 217, 253]},
  38: {enemies: [286, 195, 141, 106, 213], stones: [143, 193, 205, 220, 299]},
  39: {enemies: [287, 222, 15, 230, 284], stones: [22, 62, 114, 139, 231]},
  40: {enemies: [288, 132, 137, 285, 147], stones: [17, 41, 90, 128, 255]},
  41: {enemies: [289, 76, 280, 170, 83], stones: [6, 44, 236, 265, 289]},
  42: {enemies: [290, 153, 151, 45, 260], stones: [19, 58, 94, 214, 300]},
  43: {enemies: [291, 242, 78, 57, 199], stones: [64, 98, 249, 290, 296]},
  44: {enemies: [292, 139, 59, 94, 1], stones: [46, 160, 204, 221, 248]},
  45: {enemies: [293, 74, 92, 277, 99], stones: [39, 61, 121, 156, 272]},
  46: {enemies: [294, 98, 286, 289, 9], stones: [15, 75, 106, 142, 280]},
  47: {enemies: [295, 174, 216, 182, 255], stones: [72, 86, 102, 133, 138]},
  48: {enemies: [296, 77, 67, 145, 206], stones: [7, 37, 109, 178, 223]},
  49: {enemies: [297, 245, 183, 234, 108], stones: [38, 132, 180, 192, 262]},
  50: {enemies: [298, 124, 221, 188, 143], stones: [55, 57, 68, 168, 234]},
  51: {enemies: [51, 165, 36, 35, 86], stones: [33, 85, 148, 154, 175]},
  52: {enemies: [299, 296, 75, 198, 51], stones: [11, 47, 50, 53, 99]},
  53: {enemies: [300, 157, 295, 269, 292], stones: [4, 210, 279, 282, 294]},
  54: {enemies: [169, 62, 275, 228, 294], stones: [9, 60, 79, 159, 216]},
};
// 随伴の役割は各拠点の舞台に合わせる。門番・加入先は地図のマスターで指定する。
const latamEnemySupports = {
  1: [18, 56, 54, 220], // 農園の水路を看守と水量の観測役が守る
  2: [205, 244, 251, 209], // 滝のしぶきを抜ける水辺の遊撃と川岸の前衛
  3: [61, 250, 75, 221], // 牧草地の草木と木の実を狙う前衛
  4: [60, 291, 56, 77], // スリナム川の船着き場と広場の植え込み
  5: [76, 110, 101, 67], // 発射設備の配線と気球、空に飛ぶ莢
  6: [119, 96, 117, 91], // 双塔の足場と気圧の観測、広場の石造り
  7: [87, 196, 82, 90], // 石門の重い前衛と段々畑をならす後衛
  8: [16, 121, 135, 81], // 塩袋と結晶、塩の平原から出る小石
  9: [238, 97, 207, 230], // 大広場の赤石を磨く遊撃と紅色の重い前衛
  10: [93, 100, 202, 249], // 議事堂の足場を支え、広い通りを回り込む
  11: [242, 209, 75, 250], // 牛のいる牧草地と飼い葉
  12: [98, 87, 188, 183], // 砂漠の工場を守る支柱・運搬車と街道の見張り
  13: [139, 127, 59, 106], // 岬の潮風を受ける足の速い隊と岩礁の守り
  14: [195, 123, 134, 131], // 氷河の水路、氷壁、展望路を別の役割で守る
  15: [74, 221, 150, 65], // 花木の公園に集まる木の実拾いと行楽客
  16: [233, 240, 203, 174], // カカオ干し場の香りと農園の作業台
  17: [231, 59, 205, 60], // 市場へ続く石のアーチを厚い前衛でふさぐ
  18: [228, 58, 291, 233], // 根が張るキビ畑と風車丘の水路
  19: [234, 79, 166, 48], // 双峰の鉱物と湿った丸太段の足止め
  20: [176, 211, 216, 203], // 滝つぼの飛び込みと木生シダの陰の攪乱
  21: [45, 44, 46, 60], // 帆船の錨と給排水、石柱の桟橋
  22: [109, 231, 142, 50], // 鉄道橋の電装・灯火と橋脚の守り
  23: [155, 74, 114, 143], // 広場の楽隊と風を受ける吊り飾り
  24: [218, 174, 244, 118], // 城塞の石畳を守る重装と斜面を越える空中役
  25: [151, 52, 159, 222], // 邸宅の室内楽と庭の手入れ
  26: [57, 54, 49, 177], // 港の伝令船を灯台の観測と信号旗が支える
  27: [104, 160, 145, 112], // カピトリオ前の広い通りを使う空中役と消灯信号
  28: [43, 224, 47, 52], // 閘門の金具と回転軸、水位の変わる船道
  29: [62, 228, 243, 215], // 雲霧林の木の根と吊り橋にひそむ待ち伏せ
  30: [21, 120, 37, 190], // 火口の火山灰と夜間の見張り
  31: [197, 201, 165, 89], // 球戯場の跳ねる球と刻文の階段を守る石工
  32: [25, 207, 91, 38], // 火山の割れ目と噴煙、庭の暖色の差し色
  33: [76, 148, 168, 97], // 時計アーチの記録役と、敷物に響く花の色
  34: [217, 239, 205, 299], // 穴の深みと海面、海鳥のいる視界を分けて守る
  35: [225, 145, 227, 27], // 宮殿の舞台灯と並木に舞う紙吹雪、舞台前の重い前衛
};
function chibaLevel(id, stones = []) {
  return (id <= 2 ? 50 : 100) + 10 * chibaSites[id].stones.filter(key => stones.includes(key)).length;
}
function campaignEncounter(stage, progress) {
  if (stage.country !== "chiba") return stage;
  const level = chibaLevel(stage.id, progress?.stones);
  return {...stage, averageEnemyLevel: level, enemies: stage.enemies.map(enemy => ({...enemy, level}))};
}
function earnChibaStone(progress, id, random = Math.random) {
  const pool = chibaSites[id].stones.filter(key => !progress.stones.includes(key));
  if (!pool.length) return null;
  const key = pool[Math.floor(random() * pool.length)];
  progress.stones.push(key);
  return key;
}
function validateEnemyLineup(ids, stageName) {
  const catalog = typeof module === "undefined" ? CharacterCatalog : require("./character-catalog.js");
  const enemies = ids.map(id => catalog.units[id - 1]);
  if (ids.length !== 5 || new Set(ids).size !== 5 || enemies.some(unit => !unit)) {
    throw new Error(stageName + "の敵編成は異なる5体で指定してください");
  }
  const hasConsistentWeakness = catalog.typeCodes.some(attack => {
    const factors = enemies.map(unit => catalog.multiplier(attack, unit.type));
    return factors.every(factor => factor >= 1) && factors.filter(factor => factor >= 2).length >= 3;
  });
  if (!hasConsistentWeakness) throw new Error(stageName + "の敵編成に共通の弱点がありません");
}

function campaignStages({prefectures, areas = prefectures, regions, gates, starters}, country = "japan") {
  const names = new Map(areas.map(({id, name}) => [id, name]));
  const recruits = new Map(gates.map(({id, guard}) => [id, guard.id]));
  const stages = regions.flatMap(({name: region, ids}) => ids.map((id, index) => ({
    id, name: names.get(id), region, boss: index === ids.length - 1, recruit: recruits.get(id),
  })));
  const {firstEnemy, lastEnemy} = campaignLevels[country];
  return stages.map((stage, index) => {
    const number = index + 1 + campaignLevels[country].offset;
    const guards = stages.slice(Math.max(0, index - 4), index + 1).map(entry => entry.recruit).reverse();
    const standardIds = country !== "japan" && guards.length < 5 ? guards.concat(starters.slice(0, 5 - guards.length).map(unit => unit.id)) : guards;
    const supports = country === "latam" ? latamEnemySupports[stage.id]
      : country === "africa" ? africaEnemySupportOverrides[stage.id] : undefined;
    const ids = country === "chiba" ? chibaSites[stage.id].enemies
      : supports ? [stage.recruit, ...supports] : country === "latam" ? [] : standardIds;
    if (country === "africa" || country === "chiba" || country === "latam") validateEnemyLineup(ids ?? [], stage.name);
    if (country === "chiba") stage.recruit = null;
    const target = country === "chiba" ? chibaLevel(stage.id) : firstEnemy + (lastEnemy - firstEnemy) * index / Math.max(1, stages.length - 1);
    const total = Math.round(target * ids.length);
    const base = Math.floor(total / ids.length);
    const extra = total % ids.length;
    return {
      ...stage, country, number, frontNumber: index + 1, averageEnemyLevel: total / ids.length,
      xp: country === "chiba" ? (stage.id <= 2 ? 3000 : 7000)
        : 220 + (number - 1) * 30 + (stage.boss ? 90 : 0),
      enemies: ids.map((id, slot) => ({id, level: base + (slot < extra ? 1 : 0)})),
    };
  });
}

function stageAvailable(stages, id, cleared) {
  if (stages[0]?.country === "chiba") return !!chibaSites[id] && (id <= 2 || (cleared.includes(1) && cleared.includes(2)));
  const index = stages.findIndex(stage => stage.id === id);
  return index === 0 || index > 0 && (cleared.includes(id) || cleared.includes(stages[index - 1].id));
}

const typingPaceMinSeconds = 15;
const typingPaceMinVariance = 9;
const typingPaceMaxVariance = 360;
const typingPaceMaxDrift = 10;

function readTypingPace(saved) {
  const validTpm = value => Number.isFinite(value) && value >= 0 && value <= Number.MAX_SAFE_INTEGER * 4;
  if (validTpm(saved?.tpm) && Number.isFinite(saved.variance) && Number.isFinite(saved.drift)) {
    return {tpm: saved.tpm,
      variance: Math.min(typingPaceMaxVariance, Math.max(typingPaceMinVariance, saved.variance)),
      drift: Math.min(typingPaceMaxDrift, Math.max(-typingPaceMaxDrift, saved.drift))};
  }
  if (Array.isArray(saved?.samples) && saved.samples.length <= 2 && saved.samples.every(validTpm)) {
    return {samples: saved.samples};
  }
}

function updateTypingPace(pace, correct, seconds) {
  if (!Number.isSafeInteger(correct) || correct < 0 || !Number.isFinite(seconds) || seconds < typingPaceMinSeconds) return pace;
  const observation = correct * 60 / seconds;
  if (pace?.tpm === undefined) {
    const samples = [...(pace?.samples ?? []), observation];
    if (samples.length < 3) return {samples};
    samples.sort((a, b) => a - b);
    return {tpm: samples[1], variance: 64, drift: 0};
  }

  const gate = 2.5;
  const residual = observation - pace.tpm;
  const drift = pace.drift * 0.8;
  const observationVariance = Math.max(36, 5400 / seconds);
  const adapting = Math.abs(drift) >= 5 && Math.sign(drift) === Math.sign(residual);
  const processVariance = adapting ? Math.max(900, (residual / gate) ** 2) : 9;
  const predictedVariance = pace.variance + processVariance;
  const totalVariance = predictedVariance + observationVariance;
  const standardized = residual / Math.sqrt(totalVariance);
  if (Math.abs(standardized) <= gate) {
    const gain = predictedVariance / totalVariance;
    const variance = (1 - gain) * predictedVariance;
    return {tpm: pace.tpm + gain * residual,
      variance: Math.min(typingPaceMaxVariance, Math.max(typingPaceMinVariance, variance)), drift};
  }

  const contribution = Math.sign(standardized) * Math.min(Math.abs(standardized), 3.5);
  return {...pace, drift: Math.min(typingPaceMaxDrift, Math.max(-typingPaceMaxDrift, drift + contribution))};
}

function victoryTickets(stage, cleared, total, frontline, drillProgress, random = Math.random) {
  if (drillProgress) {
    const wins = drillProgress.wins ?? Number(drillProgress.won);
    if (wins < 2) return 2 - wins;
  } else if (!cleared.includes(stage.id)) {
    if (cleared.length + 1 === total) return 10;
    return stage.boss ? 5 : 2;
  } else if (frontline === stage.country) return 1;
  return Number(random() < .5);
}

function initialTicketGrant(progress, stages) {
  let total = 0;
  for (const country of campaignCountries) {
    const cleared = savedFront(progress, country)?.cleared ?? [];
    const bases = stages.filter(stage => stage.country === country);
    const byId = new Map(bases.map(stage => [stage.id,stage]));
    const previous = [];
    for (const id of cleared) {
      if (!byId.has(id) || previous.includes(id)) continue;
      total += victoryTickets(byId.get(id), previous, bases.length);
      previous.push(id);
    }
  }
  return total;
}

function readSupplies(saved){
  const inventory={};
  for(const [id,n] of Object.entries(saved?.inventory??{})){
    if(/^[a-z][a-z0-9_]{0,39}$/.test(id)&&Number.isSafeInteger(n)&&n>0)inventory[id]=n;
  }
  return {ticketBackfill: !saved || saved.ticketBackfill === true, tickets:Number.isSafeInteger(saved?.tickets)&&saved.tickets>0?saved.tickets:0,inventory};
}

function openCampaign(starters = []) {
  const player = GamePlayers.active;
  if (!player) return null;
  const url = new URL(location.href);
  const country = campaignCountry();
  const stageId = Number(url.searchParams.get("stage"));
  const positive = (value, max) => Number.isSafeInteger(value) && value > 0 && value <= max;
  const list = (value, max) => Array.isArray(value) ? [...new Set(value.filter(id => positive(id, max)))] : [];
  const integer = (value, max) => positive(value, max) ? value : 0;

  function readFront(saved, ids) {
    const cleared = Array.isArray(saved?.cleared) ? [...new Set(saved.cleared.filter(id => ids.has(id)))] : [];
    const records = {};
    for (const id of cleared) {
      const record = saved.records?.[id];
      if (record) records[id] = {precision: record.precision === true, command: record.command === true,
        kpm: integer(record.kpm, 99999), accuracy: integer(record.accuracy, 100)};
    }
    return {cleared, records};
  }
  const frontIds = Object.fromEntries(campaignCountries.map(key => [key, new Set()]));
  for (const stage of commandData.stages) frontIds[stage.country].add(stage.id);
  function otherFronts(saved) {
    return Object.fromEntries(campaignCountries.slice(1).map(key => [key, readFront(saved?.[key], frontIds[key])]));
  }
  function parse(saved) {
    try {
      if (!saved || !Number.isSafeInteger(saved.revision) || saved.revision < 0) return null;
      const maxUnitId = Math.max(...commandData.roster.map(unit => unit.id));
      const members = [...new Set([...starters, ...list(saved.members, maxUnitId)])];
      const assigned = new Set();
      const slots = Array.from({length: 5}, (_, index) => {
        const id = saved.slots?.[index];
        if (!members.includes(id) || assigned.has(id)) return null;
        assigned.add(id);
        return id;
      });
      const guide = saved.sortieGuide;
      return {
        ...readSupplies(saved), revision: saved.revision, members, slots, stones: list(saved.stones, 300), ...readFront(saved, frontIds.japan), ...otherFronts(saved),
        sortieGuide: guide && frontIds[guide.country]?.has?.(guide.id) &&
          Array.isArray(guide.enemies) && guide.enemies.length > 0 && guide.enemies.every(text => typeof text === "string") &&
          ["types", "roles", "pick"].every(key => typeof guide[key] === "string") ? guide : null,
        seen: list(saved.seen, maxUnitId), experience: positive(saved.experience, maxCampaignExperience) ? saved.experience : 0,
        levels: Object.fromEntries(members.filter(id => positive(saved.levels?.[id], 999))
          .map(id => [id, saved.levels[id]])),
        mapGuide: saved.mapGuide === true, battleGuide: saved.battleGuide === true,
        volume: Number.isFinite(saved.volume) ? Math.min(1, Math.max(0, saved.volume)) : .6,
        touchKeys: typeof saved.touchKeys === "boolean" ? saved.touchKeys : null,
        guidePosition: saved.guidePosition === "side" ? "side" : "field",
        levelGrowth: saved.levelGrowth === "legacy" ? "legacy" : "curve",
        typingPace: readTypingPace(saved.typingPace),
        ...readExerciseDays(saved),
      };
    } catch {
      return null;
    }
  }

  const name = GamePlayers.get(player).name;
  function readStored() {
    return parse(GamePlayers.get(player)?.progress);
  }
  const stored = readStored();
  const state = stored ?? {
    ...readSupplies(), revision: 0, members: [...starters], slots: [...starters], cleared: [], seen: [], stones: [],
    levels: {}, experience: 0, mapGuide: false, battleGuide: false, records: {}, ...otherFronts(null),
    volume: .6, touchKeys: null, guidePosition: "field", levelGrowth: "curve", exerciseDays: {},
  };

  function syncChibaRoster() {
    if (typeof ChibaCache !== "undefined") ChibaCache.retain(player,state.slots);
  }
  syncChibaRoster();
  function persist() {
    syncChibaRoster();
    GamePlayers.put(player, {name, progress: state});
  }
  if (!stored && state.members.length) persist();
  if (!state.ticketBackfill) {
    state.tickets += initialTicketGrant(state, commandData.stages);
    state.ticketBackfill = true;
    save();
  }
  function sync() {
    const newest = readStored();
    if (!newest || newest.revision <= state.revision) return false;
    Object.assign(state, newest);
    syncChibaRoster();
    return true;
  }
  function save() {
    state.experience = Math.min(state.experience, maxCampaignExperience);
    state.revision++;
    persist();
    GamePlayers.tag(url.searchParams, player, {name, progress: state});
    try { history.replaceState(history.state, "", url); } catch { /* Links carry the new state. */ }
  }

  function href(target, id = stageId, extra = {}, hash = "") {
    const {country: destination = country, ...options} = extra;
    const params = new URLSearchParams({stage: id, ...options});
    if (destination !== "japan") params.set("country", destination);
    GamePlayers.tag(params, player, {name, progress: state});
    if (destination === country && !params.has("view") && id === stageId && url.searchParams.has("view")) params.set("view", url.searchParams.get("view"));
    return target + "?" + params + hash;
  }

  return {stageId, country, mapFile: country + "-stage-map.html", get front() { return savedFront(state, country); }, state, save, sync, href};
}

if (typeof module !== "undefined") module.exports = {initialTicketGrant, victoryTickets, stageVictoryXp, campaignCountries, mainCampaignCountries, campaignStages, stageAvailable, allyLevelCap, allyLevel, bossWaveCount, updateTypingPace, exerciseRewardXp, exerciseRewardMultiplier, readExerciseDays, chibaSites, campaignEncounter, earnChibaStone, frontUnlocked};

function screenListen(target, event, callback, options) {
  if (typeof screenLife !== "undefined") {
    options = {...(typeof options === "boolean" ? {capture: options} : options), signal: screenLife.signal};
  }
  target.addEventListener(event, callback, options);
}

;
"use strict";

const LevelGrowth = (() => {
  const curveId = "micro31_0.44";
  const maxLevel = 160;
  const curve = {
    hp: {
      h0: 14.40338798,
      slope: 0.04557889,
      steps: [
        [18, 3, 0.54861773],
        [31, 3, 0.22871967199999998],
        [59, 5, 0.92],
        [72, 4, 0.52482114],
      ],
    },
    power: {
      h0: 13.29499002,
      slope: 0,
      steps: [
        [18, 3, 0.83981392],
        [31, 3, 0.28348720000000005],
        [59, 5, 0.92],
        [70, 2, 0.44],
      ],
    },
  };

  function smoothIntegral(level, center, halfWidth) {
    const a = center - halfWidth;
    const b = center + halfWidth;
    if (level <= a) return 0;
    if (level >= b) return level - center;
    const u = (level - a) / (2 * halfWidth);
    return 2 * halfWidth * u * u * u * (1 - 0.5 * u);
  }

  function convexNoWaveGrowth(spec) {
    const {h0, slope, steps} = spec;
    let rate = slope;
    const changed = steps.map(([c, w, s]) => {
      const d = s - rate;
      rate = s;
      return [c, w, d];
    });
    const inv = x => 1 / (h0 + slope * (x - 1) + changed.reduce((z, [c, w, d]) => z + d * smoothIntegral(x, c, w), 0));
    const q = [0.861136311594053, 0.339981043584856];
    const weights = [0.347854845137454, 0.652145154862546];
    function integral(a, b) {
      const m = (a + b) / 2;
      const h = (b - a) / 2;
      return h * q.reduce((z, x, i) => z + weights[i] * (inv(m - h * x) + inv(m + h * x)), 0);
    }
    const xs = [...new Set([
      ...Array.from({length: 2 * maxLevel - 1}, (_, i) => 1 + 0.5 * i),
      ...steps.flatMap(([c, w]) => [c - w, c + w]),
    ])].sort((a, b) => a - b);
    const acc = [0];
    for (let j = 1; j < xs.length; j++) acc.push(acc[j - 1] + integral(xs[j - 1], xs[j]));
    return level => {
      const x = Math.min(maxLevel, Math.max(1, level));
      let a = 0;
      let b = xs.length - 1;
      while (a < b) {
        const m = (a + b + 1) >> 1;
        if (xs[m] <= x) a = m;
        else b = m - 1;
      }
      return Math.exp(acc[a] + integral(xs[a], x));
    };
  }

  const hp = convexNoWaveGrowth(curve.hp);
  const power = convexNoWaveGrowth(curve.power);
  const table = Object.freeze(Array.from({length: maxLevel}, (_, i) => Object.freeze({hp: hp(i + 1), power: power(i + 1)})));

  function normalizeMode(mode) {
    return mode === "legacy" ? "legacy" : "curve";
  }

  function levelMultipliers(level, mode = "curve") {
    const safe = Number.isFinite(level) ? Math.max(1, Math.round(level)) : 1;
    if (normalizeMode(mode) === "legacy") {
      const ratio = (safe + 9) / 10;
      return {hp: ratio, power: ratio};
    }
    return table[Math.min(maxLevel, safe) - 1];
  }

  function statAtLevel(base, level, stat = "hp", mode = "curve") {
    const g = levelMultipliers(level, mode);
    return Math.round(base * (stat === "power" ? g.power : g.hp));
  }

  function statsAtLevel(baseHp, basePower, level, mode = "curve") {
    const g = levelMultipliers(level, mode);
    return {hp: Math.round(baseHp * g.hp), power: Math.round(basePower * g.power)};
  }

  return {curveId, normalizeMode, levelMultipliers, statAtLevel, statsAtLevel};
})();
if (typeof module !== "undefined") module.exports = LevelGrowth;

;
"use strict";

// 地図の引きは遠ざかる風、寄りは近づく風。単独出撃には低い発進音を重ねる。
function sortieSweep(context, motion, duration) {
  const rate = 24000;
  const buffer = context.createBuffer(1, Math.ceil(rate * duration), rate);
  const samples = buffer.getChannelData(0);
  const outward = motion === "out";
  let air = 0, rumble = 0, phase = 0, seed = 71;
  for (let i = 0; i < samples.length; i++) {
    const t = i / (samples.length - 1);
    const near = outward ? 1 - t : t;
    const speed = near ** 1.55;
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    air += (.05 + .31 * speed) * (seed / 2147483648 - 1 - air);
    rumble += .03 * (air - rumble);
    phase += 2 * Math.PI * (80 + 135 * speed) / rate;
    const launch = motion === "solo" ? .18 * Math.sin(phase) * (1 - t) ** 3 : 0;
    const edge = Math.min(1, t / .06, (1 - t) / .12);
    samples[i] = edge * ((air - rumble) * (.28 + .72 * near) + launch);
  }
  return buffer;
}

function fieldRadio(volume, attacks, superSounds) {
  const listen = typeof screenListen === "function" ? screenListen : (target, ...args) => target.addEventListener(...args);
  let context, master, battlefield, hitLevel, collapseMix, resume;
  let generation = 0, sceneNumber = 0, warming = false;
  const buffers = typeof screenLife === "undefined" ? new Map() : screenLife.soundBuffers;
  const voices = new Set(), hitBuffers = new Map(), lastHit = new Map();
  const library = typeof fieldScenes === "undefined" ? fieldSounds : {...fieldSounds,...fieldScenes};
  const levels = {key:.38, word:.63, miss:.55, ready:.85, start:.8, deploy:.48, breach:.36, assault:.86, supply:.83,
    reinforce:.76, level:.65, victory:.86, defeat:.82, recruit:.88, joinMark:.64, evolve:.62, evolved:.78};
  const hitKey = hit => [hit.type,hit.role,hit.factor,hit.strikeIndex].join("/");
  let warmList = [];
  let resultScores = [], resultPlayback, currentResult, suspendedResult;

  function warmScores() {
    if (context && volume) for (const key of resultScores) ResultMusic.score(context, key).catch(() => {});
  }

  function soundBuffer(name, recording = library[name]) {
    if (!recording) return;
    if (!buffers.has(recording)) {
      const bytes = Uint8Array.from(atob(recording), ch => ch.charCodeAt(0));
      buffers.set(recording, context.decodeAudioData(bytes.buffer).catch(() => { buffers.delete(recording); return null; }));
    }
    return buffers.get(recording);
  }
  function hitBuffer(hit) {
    const key = hitKey(hit);
    let buffer = hitBuffers.get(key);
    if (!buffer) {
      const clip = attacks.compose(hit);
      buffer = context.createBuffer(2, clip.left.length, clip.rate);
      buffer.copyToChannel(clip.left, 0);
      buffer.copyToChannel(clip.right, 1);
      if (hitBuffers.size >= 72) hitBuffers.delete(hitBuffers.keys().next().value);
      hitBuffers.set(key, buffer);
    }
    return buffer;
  }
  function warm() {
    if (warming || !volume || !warmList.length || context?.state !== "running" || document.hidden) return;
    warming = true;
    const next = () => {
      warming = false;
      if (!volume || document.hidden || context?.state !== "running") return;
      const hit = warmList.shift();
      if (hit) hitBuffer(hit);
      warm();
    };
    if (window.requestIdleCallback) window.requestIdleCallback(next, {timeout:180});
    else setTimeout(next, 20);
  }
  function unlock(event) {
    const Audio = window.AudioContext || window.webkitAudioContext;
    if (!Audio || !volume || document.hidden || (typeof screenLife !== "undefined" && screenLife.signal.aborted)) return;
    try {
      if (!context) {
        context = typeof screenLife === "undefined" ? new Audio({latencyHint:"interactive"}) : screenLife.audioContext();
        master = context.createGain();
        master.gain.value = volume;
        master.connect(context.destination);
        if (attacks) {
          battlefield = context.createDynamicsCompressor();
          battlefield.threshold.value = -13;
          battlefield.knee.value = 8;
          battlefield.ratio.value = 4;
          hitLevel = context.createGain();
          battlefield.connect(hitLevel).connect(master);
        }
        for (const name of Object.keys(library)) soundBuffer(name);
        if (superSounds) for (const [type, data] of Object.entries(superSounds)) {
          soundBuffer(type, data).then(buffer => { if (buffer) superBuffers.set(type, buffer); });
        }
        warmScores();
      }
      if (context.state === "running") { warm(); return; }
      if (!resume || event?.isTrusted) resume = context.resume().then(warm).catch(() => {}).finally(() => { resume = null; });
      return resume;
    } catch { /* The game also runs when the browser has no audio output. */ }
  }
  function release(voice, fade = .018) {
    voices.delete(voice);
    const now = context.currentTime;
    voice.gain.gain.cancelScheduledValues(now);
    voice.gain.gain.setTargetAtTime(0, now, fade / 4);
    voice.source.stop(now + fade);
  }
  function stop(group, fade) {
    if (!group) generation++;
    if (!group || group === "scene") {
      sceneNumber++;
      resultPlayback?.stop(fade);
      resultPlayback = null;
      currentResult = suspendedResult = null;
    }
    for (const voice of voices) if (!group || voice.group === group) release(voice, fade);
    if (!group || group === "hit") lastHit.clear();
  }
  function start(buffer, group, level, when, {pan = 0, rate = 1, offset = 0, priority = 0, output, cast} = {}) {
    const source = context.createBufferSource(), gain = context.createGain();
    source.buffer = buffer;
    source.playbackRate.value = rate;
    gain.gain.value = level;
    source.connect(gain);
    const position = pan && context.createStereoPanner ? context.createStereoPanner() : null;
    if (position) { position.pan.value = pan; gain.connect(position); }
    (position || gain).connect(output ?? (group === "hit" ? battlefield : master));
    const voice = {source, gain, group, priority, when, cast, offset};
    voices.add(voice);
    source.onended = () => {
      voices.delete(voice);
      source.disconnect(); gain.disconnect(); position?.disconnect();
    };
    source.start(when, Math.min(offset, buffer.duration));
    return gain.gain;
  }
  async function play(name) {
    if (!volume || document.hidden) return;
    const id = generation, requested = performance.now();
    await unlock();
    if (context?.state !== "running") return;
    const buffer = await soundBuffer(name);
    if (!buffer || id !== generation || !volume || document.hidden || performance.now() - requested > 200) return;
    const when = context.currentTime;
    if (hitLevel && (name === "assault" || name === "supply")) {
      hitLevel.gain.cancelScheduledValues(when);
      hitLevel.gain.setTargetAtTime(.50, when, .012);
      hitLevel.gain.setTargetAtTime(1, when + .48, .075);
    }
    start(buffer, "cue", levels[name] ?? .85, when, {rate:name === "key" ? .95 + Math.random() * .1 : 1});
  }
  async function present(name, {follow, offset = 0, score, loop = true, musicOnly = false,
    scoreFromStart = false, collapse = false} = {}) {
    stop("scene");
    stop("hit", .09);
    stop("cue", .035);
    generation++;
    if (score) currentResult = {name, score, loop, offset, scoreFromStart};
    if (!volume || document.hidden) {
      suspendedResult = currentResult;
      return;
    }
    const id = sceneNumber, requested = performance.now();
    await unlock();
    if (context?.state !== "running") return;
    const [buffer, tag, music, rumble] = await Promise.all([
      soundBuffer(name), follow && soundBuffer(follow), score && ResultMusic.score(context, score).catch(() => null),
      collapse && soundBuffer("fortCollapse"),
    ]);
    if (id !== sceneNumber || !volume || document.hidden) return;
    const when = context.currentTime;
    if (collapse) {
      const elapsed = (performance.now() - requested) / 1000;
      if (elapsed >= (rumble?.duration ?? 5)) return;
      if (!collapseMix) {
        collapseMix = context.createDynamicsCompressor();
        collapseMix.threshold.value = -4;
        collapseMix.knee.value = 2;
        collapseMix.ratio.value = 12;
        collapseMix.attack.value = .001;
        collapseMix.release.value = .055;
        collapseMix.connect(master);
      }
      const fanfareDelay = .46;
      const fanfareEnd = fanfareDelay + (buffer?.duration ?? 0);
      const followAt = fanfareEnd + .04;
      if (rumble) {
        const accentEnd = tag ? followAt + tag.duration : fanfareEnd;
        const envelope = [[0, .97], [.32, .97], [fanfareDelay, .88], [accentEnd, .88], [accentEnd + .25, .96]];
        let level = .96;
        for (let i = 1; i < envelope.length; i++) {
          const [to, endLevel] = envelope[i];
          if (elapsed >= to) continue;
          const [from, startLevel] = envelope[i - 1];
          level = startLevel + (endLevel - startLevel) * (elapsed - from) / (to - from);
          break;
        }
        const gain = start(rumble, "scene", level, when, {offset: elapsed, output: collapseMix});
        gain.setValueAtTime(level, when);
        for (const [t, value] of envelope) {
          if (t > elapsed) gain.linearRampToValueAtTime(value, when + t - elapsed);
        }
      }
      if (buffer && elapsed < fanfareEnd) {
        start(buffer, "scene", .61, when + Math.max(0, fanfareDelay - elapsed),
          {offset: Math.max(0, elapsed - fanfareDelay), output: collapseMix});
      }
      if (tag && elapsed < followAt) start(tag, "scene", levels[follow], when + followAt - elapsed, {output: collapseMix});
      return;
    }
    if (!buffer || (!score && performance.now() - requested > 500)) return;
    if (music) {
      resultPlayback = ResultMusic.start(context, master, name, buffer, music,
        {loop, scoreOnly: scoreFromStart, offset: musicOnly && !scoreFromStart ? Math.max(buffer.duration, offset) : offset,
          ended() { resultPlayback = currentResult = null; }});
    } else if (!musicOnly) start(buffer, "scene", levels[name], when, {offset});
    if (tag && !musicOnly) start(tag, "scene", levels[follow], when + buffer.duration - offset + .04);
  }
  function suspendAudio() {
    const saved = currentResult || suspendedResult;
    if (saved && resultPlayback) saved.offset = resultPlayback.position();
    stop();
    suspendedResult = saved;
  }
  function resumeAudio() {
    if (suspendedResult && volume && !document.hidden) {
      const saved = suspendedResult;
      present(saved.name, {...saved, musicOnly: true});
    }
  }
  const superBuffers = new Map();
  function syncSupers(casts, time, rate) {
    if (!battlefield || !volume || document.hidden || context.state !== "running") return;
    if (!casts.length) { stop("super"); return; }
    const now = context.currentTime;
    const pending = new Set(casts);
    for (const voice of voices) {
      if (!voice.cast) continue;
      const {cast, source, offset, when} = voice;
      const position = offset + (now - when) * rate;
      if (!pending.has(cast) || source.buffer !== superBuffers.get(cast.move.type) ||
          source.playbackRate.value !== rate || Math.abs(position - (time - cast.start)) > .12) {
        release(voice);
      } else pending.delete(cast);
    }
    // タメから余韻までを一つの音源で再生し、再開時は戦闘時刻に合わせる。
    for (const cast of pending) {
      const buffer = superBuffers.get(cast.move.type), offset = Math.max(0, time - cast.start);
      if (buffer && offset < buffer.duration) {
        start(buffer, "super", .82, now, {cast, rate, offset, output: battlefield});
      }
    }
  }
  function playHits(hits, speed = 1) {
    if (!battlefield || !volume || document.hidden || context.state !== "running") return;
    // 専用音源を読み込めなかったときだけ、各段の通常攻撃音で補う。
    hits = hits.filter(hit => !hit.superSound || !superBuffers.has(hit.type));
    if (!hits.length) return;
    const priority = h => h.superSound ? 7 : (h.factor >= 2 ? 3 : 0) + (h.strikeIndex || h.role === "h" ? 2 : 0) + (h.team === 1 ? 1 : 0);
    hits.sort((a,b) => priority(b) - priority(a) || a.time - b.time);
    const now = context.currentTime;
    let started = 0;
    for (const hit of hits) {
      if (started >= 3 && !hit.superSound) break;
      const key = hit.team + "/" + hitKey(hit);
      if (!hit.superSound && now - (lastHit.get(key) ?? -Infinity) < .085) continue;
      const sounding = [...voices].filter(v => v.group === "hit");
      if (sounding.length >= 5) {
        const oldest = sounding.reduce((a,b) => a.priority < b.priority || (a.priority === b.priority && a.when <= b.when) ? a : b);
        if (!hit.superSound && now - oldest.when < .12 && oldest.priority >= priority(hit)) continue;
        release(oldest);
      }
      lastHit.set(key, now);
      // 高速再生で同一フレームに入った連撃は、命中時刻の差を保って鳴らす。
      const delay = hit.superSound ? (hit.time - hits[0].time) / speed : 0;
      start(hitBuffer(hit), "hit", hit.team === 1 ? .46 : .32, now + delay, {pan:hit.pan, priority:priority(hit)});
      started++;
    }
  }
  for (const event of ["pointerdown","keydown","click"]) listen(document, event, unlock, {capture:true,passive:true});
  listen(document, "visibilitychange", () => { if (document.hidden) suspendAudio(); else resumeAudio(); });
  listen(window, "pagehide", () => stop());
  if (typeof screenLife !== "undefined") screenLife.signal.addEventListener("abort", () => {
    stop();
    master?.disconnect();
    warmList = [];
  }, {once: true});
  return {
    play, present, playHits, syncSupers, stop, unlock,
    mapSweep(motion, duration, elapsed) {
      if (!volume || document.hidden || context?.state !== "running") return false;
      const buffer = sortieSweep(context, motion, duration / 1000);
      start(buffer, "cue", .68, context.currentTime, {offset: elapsed / 1000});
      return true;
    },
    prepare(hits, scores = []) {
      resultScores = scores;
      warmScores();
      warmList = [...new Map(hits.map(hit => [hitKey(hit), hit])).values()].filter(hit => !hitBuffers.has(hitKey(hit)));
      if (context || navigator.userActivation?.hasBeenActive) unlock();
    },
    setVolume(next) {
      volume = next;
      if (typeof SceneMusic !== "undefined") SceneMusic.setVolume(next);
      if (master) master.gain.setTargetAtTime(next, context.currentTime, .004);
      if (next) { unlock(); resumeAudio(); }
      else suspendAudio();
    },
  };
}

;
"use strict";

const CommandShell = (() => {
  const mast = document.querySelector(".mast");
  const demoMenu = document.getElementById("demo-navigation");
  const page = mast.dataset.screen;
  const home = page === "home";
  const base = home ? "game/" : "";
  const homePath = demoMenu?.content.firstElementChild.getAttribute("href") ?? (home ? "#main" : "../index.html");
  const get = id => document.getElementById(id);
  const titles = {supply:"補給要請", home: "作戦本部", map: "戦区マップ", formation: "部隊編成", guide: "図鑑", battle: "拠点戦"};
  const heading = ["formation", "guide"].includes(page) ? "h1" : "span";
  mast.innerHTML = `<div class="shell mast-inner">
    <div class="mast-location"><a class="wordmark" href="${homePath}" aria-label="打鍵戦線 作戦本部"><i class="keyboard-mark" aria-hidden="true"></i><span>打鍵戦線</span></a>
      <i class="mast-divider" aria-hidden="true">/</i><${heading} id="screen-label">${demoMenu?.dataset.title ?? titles[page]}</${heading}></div>
    <nav aria-label="メインメニュー">
      <a id="nav-home" href="${homePath}">作戦本部</a>
      <a id="nav-map" href="${base}japan-stage-map.html">戦区マップ</a>
      <a id="nav-team" href="${base}formation.html">編成・育成</a>
      <a id="nav-supply" href="${base}supply.html">補給</a>
      <a id="nav-roster" href="${base}field-guide.html">図鑑</a>
    </nav>
    <div class="mast-tools"><span class="wallet" aria-label="所持経験値"><b>XP</b> <output id="hq-xp">—</output></span>
      <button class="player-switch" data-player-switch aria-haspopup="dialog" aria-keyshortcuts="U" hidden><strong data-player-name></strong><small>ユーザー切替</small></button>
      <button class="sound-button" id="sound-settings" aria-label="サウンド設定" aria-haspopup="dialog" title="サウンド設定"><span class="sound-bars" aria-hidden="true"><i></i><i></i><i></i></span></button>
    </div></div>`;
  if(!demoMenu && (home || page==="supply")){
    mast.querySelector(".wallet").insertAdjacentHTML("beforebegin",'<span class="wallet tickets"><b>軍票</b> <output data-tickets>0</output></span>');
  }
  if (demoMenu) {
    const nav = mast.querySelector("nav");
    nav.replaceChildren(demoMenu.content.cloneNode(true));
    nav.setAttribute("aria-label", "開発用デモ");
    mast.querySelector(".wordmark").setAttribute("aria-label", "打鍵戦線 デモ一覧");
  }
  if (home || page === "map") mast.insertAdjacentHTML("afterend", `<div class="shell command-fronts"><nav class="fronts" aria-label="戦線マップ">
    ${campaignCountries.map(key => `<a id="front-${key}" data-map-country="${key}" hidden><b>${campaignLevels[key].name + "戦線"}</b><small id="${key}-progress"></small></a>`).join("")}
  </nav></div>`);
  document.body.insertAdjacentHTML("beforeend", `<dialog id="hq-dialog" aria-labelledby="dialog-title">
    <header><h2 id="dialog-title"></h2><form method="dialog"><button class="close" aria-label="閉じる" autofocus>×</button></form></header>
    <div class="dialog-body" id="dialog-body"></div></dialog>`);
  const section = {supply: "nav-supply", home: "nav-home", map: "nav-map", formation: "nav-team", guide: "nav-roster", battle: "nav-map"}[page];
  if (section) {
    get(section).setAttribute("aria-current", page === "battle" && !demoMenu ? "location" : "page");
    if (demoMenu) get(section).href = new URL("#main", location.href).href;
  }
  for (const [index, link] of mast.querySelectorAll("nav a").entries()) {
    link.setAttribute("aria-keyshortcuts", String(index + 1));
  }
  if (page === "map") get("nav-home").setAttribute("data-key-back", "");
  if (page === "formation" || page === "guide") get("nav-map").setAttribute("data-key-back", "");
  let session, country = "japan", stageId = 0, settings = {}, radio, guestVolume = .6;
  function refresh(id = stageId) {
    stageId = id;
    const profile = session?.state;
    for(const out of document.querySelectorAll("[data-tickets]"))out.value=(profile?.tickets??0).toLocaleString("ja-JP");
    const xp = profile?.experience ?? settings.experience?.();
    get("hq-xp").textContent = xp == null ? "—" : xp.toLocaleString("ja-JP");
    get("sound-settings").dataset.muted = String(!(profile?.volume ?? guestVolume));
    if (!session) return;
    const view = settings.mapView?.();
    const options = view ? {country, view} : {country};
    const mapHref = session.href(base + country + "-stage-map.html", id, options);
    get("nav-home").href = mast.querySelector(".wordmark").href = home ? "#main" : session.href(homePath, id, options);
    get("nav-map").href = page === "map" ? "#main" : mapHref;
    get("nav-team").href = page === "formation" ? "#main" : session.href(base + "formation.html", id, options);
    if (!demoMenu) get("nav-supply").href = page === "supply" ? "#main" : session.href(base + "supply.html", id, options);
    get("nav-roster").href = page === "guide" ? "#main" : session.href(base + "field-guide.html", id, options);
    const activeFrontIndex = campaignCountries.indexOf(activeCountry(profile));
    for (const link of document.querySelectorAll(".fronts a")) {
      const dest = link.dataset.mapCountry;
      const destIndex = campaignCountries.indexOf(dest);
      if (dest === country) link.setAttribute("aria-current", "true");
      else link.removeAttribute("aria-current");
      const locked = !frontUnlocked(profile, dest);
      link.hidden = locked && destIndex > activeFrontIndex + 1;
      const previous = campaignCountries[destIndex - 1];
      get(dest + "-progress").textContent = locked ? (dest==="chiba"?"千葉県攻略で解放":campaignLevels[previous].name + "制圧で解放")
        : savedFront(profile, dest).cleared.length + " / " + campaignLevels[dest].count +
          (dest === "chiba" ? "　石 " + profile.stones.length + "/300" : "");
      if (locked) {
        link.removeAttribute("href");
        link.setAttribute("aria-disabled", "true");
      } else {
        link.removeAttribute("aria-disabled");
        link.href = dest === country ? get("nav-map").href : session.href(base + dest + "-stage-map.html", 0, {country: dest});
      }
    }
  }
  function openPanel(music, title, ...contents) {
    radio.play("deploy");
    get("hq-dialog").dataset.bgm = music;
    get("dialog-title").textContent = title;
    get("dialog-body").replaceChildren(...contents);
    get("hq-dialog").showModal();
  }
  function bind(campaign, options = {}) {
    session = campaign;
    settings = options;
    country = options.country ?? campaign?.country ?? "japan";
    radio = options.radio ?? fieldRadio(campaign?.state.volume ?? guestVolume);
    if (campaign && page !== "battle" && typeof SceneMusic !== "undefined") {
      const scenes = {supply:"supply",home: "hq", map: country === "usa" ? "america" : country, formation: "formation", guide: "guidebook"};
      SceneMusic.setScene(scenes[page]);
    }
    refresh(options.stageId ?? campaign?.stageId ?? 0);
    return openPanel;
  }
  for (const bar of document.querySelectorAll(".mast, .command-fronts")) {
    bar.addEventListener("click", event => { if (session && event.target.closest("a[href]")) refresh(); }, true);
  }
  get("sound-settings").addEventListener("click", () => {
    if (!radio) return;
    const row = document.createElement("label"), slider = document.createElement("input"), caption = document.createElement("span");
    slider.type = "range"; slider.min = "0"; slider.max = "100";
    slider.value = Math.round((session?.state.volume ?? guestVolume) * 100);
    const updateCaption = () => { caption.textContent = "ゲーム音量　" + slider.value + "%"; };
    updateCaption();
    row.append(caption, slider);
    slider.addEventListener("input", () => {
      updateCaption();
      radio.setVolume(Number(slider.value) / 100);
    });
    slider.addEventListener("change", () => {
      guestVolume = Number(slider.value) / 100;
      if (session) {
        session.sync();
        session.state.volume = guestVolume;
        session.save();
      }
      refresh();
      settings.onSettingsChange?.();
      radio.play("word");
    });
    const controls = [row];
    if (typeof BgmAudio !== "undefined") {
      const short = document.createElement("label"), toggle = document.createElement("input");
      short.className = "short-bgm";
      short.innerHTML = "<span>短い曲に新しい音源を使う<small>出撃カウント・仲間加入・進化・石の入手・戦線解放・全戦線制圧</small></span>";
      toggle.type = "checkbox";
      toggle.checked = BgmAudio.useShort;
      toggle.onchange = () => BgmAudio.setShort(toggle.checked);
      short.append(toggle);
      controls.push(short);
    }
    openPanel(page === "battle" ? "pause" : "hq", "サウンド設定", ...controls);
  });
  return {bind, refresh};
})();

;
"use strict";

const FilterPicker = (() => {
  let dialog;

  function bind(button, label, entries, onSelect) {
    function setValue(value, name) {
      button.value = value;
      button.textContent = label + "　" + name;
    }
    button.form?.addEventListener("reset", () => setValue("", "すべて"));
    button.addEventListener("click", () => {
      if (!dialog) {
        dialog = document.createElement("dialog");
        dialog.className = "filter-picker";
        dialog.setAttribute("aria-labelledby", "filter-picker-title");
        dialog.innerHTML = `<header><h2 id="filter-picker-title"></h2>
          <form method="dialog"><button type="submit" aria-keyshortcuts="Escape">閉じる</button></form></header>
          <div class="filter-options"></div>`;
        document.body.append(dialog);
      }
      dialog.querySelector("h2").textContent = label;
      const options = [["", "すべて"], ...entries].map(([value, name]) => {
        const option = document.createElement("button");
        option.type = "button";
        option.textContent = name;
        option.setAttribute("aria-pressed", String(button.value === value));
        option.addEventListener("click", () => {
          dialog.close();
          if (button.value === value) return;
          setValue(value, name);
          onSelect();
        });
        return option;
      });
      dialog.querySelector(".filter-options").replaceChildren(...options);
      button.focus({preventScroll: true});
      dialog.showModal();
      dialog.querySelector('[aria-pressed="true"]').focus();
    });
  }

  return {bind};
})();

;
"use strict";

const TypeGuide = (() => {
  const {types, typeCodes, roles, metrics, ratingLimits, multiplier} = CharacterCatalog;
  let dialog;

  function abilityMeter(index, rating) {
    const meter = document.createElement("span");
    const value = rating / ratingLimits[index] * 5;
    meter.className = "ability-meter";
    meter.setAttribute("role", "meter");
    meter.setAttribute("aria-label", metrics[index]);
    meter.setAttribute("aria-valuemin", "0");
    meter.setAttribute("aria-valuemax", "5");
    meter.setAttribute("aria-valuenow", value);
    for (let i = 0; i < 5; i++) {
      const segment = document.createElement("span");
      const fill = Math.max(0, Math.min(1, value - i)) * 100;
      segment.style.setProperty("--ability-fill", fill + "%");
      meter.append(segment);
    }
    return meter;
  }

  function build() {
    dialog = document.createElement("dialog");
    dialog.id = "type-dialog";
    dialog.dataset.bgm = "briefing";
    dialog.setAttribute("aria-labelledby", "type-guide-title");
    dialog.innerHTML = `<header class="reference-head"><h2 id="type-guide-title">タイプ相性</h2>
      <form method="dialog"><button type="submit" aria-keyshortcuts="Escape" autofocus>閉じる</button></form></header>
      <div class="reference-tabs" role="group" aria-label="表示する資料">
        <button id="tab-types" type="button" aria-controls="type-chart">タイプ相性</button>
        <button id="tab-roles" type="button" aria-controls="role-chart">役割ガイド</button></div>
      <section id="type-chart"><div class="match-form" id="match-form">
        <label>攻撃タイプ<select id="attack-type"></select></label>
        <label>防御タイプ1<select id="defense-type"></select></label>
        <label>防御タイプ2<select id="defense-second"><option value="">なし</option></select></label>
        <output id="match-result" aria-live="polite" aria-label="ダメージ倍率"></output></div>
        <div class="reference-scroll" tabindex="0" role="region" aria-label="タイプ相性表">
          <table id="matrix" aria-label="タイプ相性表。行は攻撃側、列は防御側"></table></div></section>
      <section id="role-chart" hidden><p>出撃費のバーが長いほど高く、再出撃のバーが長いほど早い。</p>
        <div class="reference-scroll" tabindex="0" role="region" aria-label="役割と能力">
          <table id="role-ratings" aria-label="10役割の能力と攻撃範囲"></table></div></section>`;
    document.body.append(dialog);
    const get = id => dialog.querySelector("#" + id);
    const attack = get("attack-type"), first = get("defense-type"), second = get("defense-second");
    for (const select of [attack, first, second]) {
      for (const code of typeCodes) select.add(new Option(types[code][0], code));
    }
    attack.value = "F"; first.value = "G"; second.value = "M";
    function calculate() {
      if (first.value === second.value) second.value = "";
      for (const option of second.options) option.disabled = first.value === option.value;
      get("match-result").textContent = "×" + multiplier(attack.value, [first.value, second.value].filter(Boolean));
    }
    get("match-form").addEventListener("change", calculate);
    calculate();
    function label(row, value, scope) {
      const th = document.createElement("th");
      th.scope = scope; th.textContent = value; row.append(th);
    }
    const matrix = get("matrix"), heading = matrix.createTHead().insertRow(), body = matrix.createTBody();
    label(heading, "攻撃＼防御", "col");
    for (const code of typeCodes) label(heading, types[code][0], "col");
    for (const code of typeCodes) {
      const row = body.insertRow();
      label(row, types[code][0], "row");
      for (const defense of typeCodes) {
        const cell = row.insertCell(), value = multiplier(code, [defense]);
        cell.textContent = "×" + value; cell.dataset.effect = value;
      }
    }
    const table = get("role-ratings"), columns = table.createTHead().insertRow(), rows = table.createTBody();
    for (const name of ["役割", ...metrics, "対象", "特徴"]) label(columns, name, "col");
    for (const [name, ratings, target, summary] of Object.values(roles)) {
      const row = rows.insertRow();
      label(row, name, "row");
      ratings.forEach((rating, index) => row.insertCell().append(abilityMeter(index, rating)));
      row.insertCell().textContent = target;
      row.insertCell().textContent = summary;
    }
    get("tab-types").addEventListener("click", () => choose(false));
    get("tab-roles").addEventListener("click", () => choose(true));
  }
  function choose(showRoles) {
    dialog.querySelector("#type-chart").hidden = showRoles;
    dialog.querySelector("#role-chart").hidden = !showRoles;
    dialog.querySelector("#tab-types").setAttribute("aria-pressed", String(!showRoles));
    dialog.querySelector("#tab-roles").setAttribute("aria-pressed", String(showRoles));
    dialog.querySelector("#type-guide-title").textContent = showRoles ? "役割ガイド" : "タイプ相性";
  }
  function open(showRoles = false) {
    if (!dialog) build();
    choose(showRoles);
    if (!dialog.open) dialog.showModal();
  }
  screenListen(document, "click", event => {
    const button = event.target.closest("[data-type-guide]");
    if (button) {
      button.focus({preventScroll: true});
      open();
    }
  });
  return {open, abilityMeter};
})();

;
"use strict";

function createLevelEvolutionStage(root, renderer) {
  const $ = selector => root.querySelector(selector);
  const canvas = $("canvas"), c = canvas.getContext("2d");
  const {nameAt} = CharacterEvolution;
  const tau = Math.PI * 2, {sin, cos, round} = Math;
  const ramp = (t,a,b) => Math.max(0,Math.min(1,(t-a)/(b-a)));
  function ease(t,a,b) {
    const x = ramp(t,a,b);
    return x*x*(3-2*x);
  }
  let seed = 13579;
  const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const dust = Array.from({length:160}, () => [random(),random(),random(),random()]);
  let w, x, frames, result, actor, stage, target, level;
  function rect(color,l,y,b,h) {
    c.fillStyle = color;
    c.fillRect(round(l),round(y),round(b),round(h));
  }
  function oval(color,l,y,b,h) {
    c.fillStyle = color;
    c.beginPath();
    c.ellipse(l,y,b,h,0,0,tau);
    c.fill();
  }
  function sparkle(l,y,r) {
    rect("#fff8bb",l-r,y,2*r+1,1);
    rect("#fff",l,y-r,1,2*r+1);
  }

  // Mountains are sampled in world coordinates so the valley stays centered.
  function valley(t, dawn) {
    const sky = c.createLinearGradient(0,0,0,230);
    sky.addColorStop(0,"#101924");
    sky.addColorStop(.45,"#203c51");
    sky.addColorStop(.8,"#478b93");
    sky.addColorStop(1,"#b0efd4");
    rect(sky,0,0,w,320);
    c.globalAlpha = dawn;
    const sun = c.createLinearGradient(0,48,0,224);
    sun.addColorStop(0,"#29365000");
    sun.addColorStop(.48,"#a36167");
    sun.addColorStop(.78,"#ffa662");
    sun.addColorStop(1,"#ffec9f");
    rect(sun,0,0,w,230);
    const sy = 222-45*dawn-41*ease(t,3.32,4.62);
    for(let i=0;i<24;i++) {
      const a = i*tau/24 + t*.022 + .34*ease(t,3.15,4.55);
      c.beginPath();
      c.moveTo(x,sy);
      c.lineTo(x+420*cos(a),sy+420*sin(a));
      c.lineTo(x+420*cos(a+.095),sy+420*sin(a+.095));
      c.fillStyle="#ffdb8320";
      c.fill();
    }
    oval("#ffcd7766",x,sy,78,78);
    oval("#ffdf8e",x,sy,70,70);
    oval("#fff3bd",x,sy,66,66);
    c.globalAlpha = 1;
    dust.forEach(([u,v,s,k],i) => {
      if(i<110) {
        c.globalAlpha=(.6+.38*sin(t*2+s*31))*(1-dawn*.7);
        rect("#e1fff9",u*w,v*152,1+k,1+k);
      } else {
        c.globalAlpha=.18+.32*s;
        const l=(u*(w+150)+t*(2+s*4))%(w+150)-100, y=100+v*104;
        rect(dawn>.5?"#ffcd93":"#86cfd2",l,y,12+s*62,1+k*3);
        rect("#fff4cc",l+8,y-1,32*k,1);
      }
    });
    c.globalAlpha=1;
    for(let i=0;i<w;i++){
      const d=i-x, edge=Math.min(1,Math.abs(d)/170);
      const ridge=207-edge*49+10*sin(d*.067)+4*sin(d*.17)+2*cos(d*.39);
      rect("#39516a",i,ridge,1,96);
      rect("#263b51",i,220-edge*40+8*sin(d*.049)+3*sin(d*.24),1,90);
      const bank=231-edge*26+4*cos(d*.08);
      rect("#162938",i,bank,1,100);
    }
    for(let i=0;i<w;i+=6){
      const d=i-x, h=5+14*dust[i%160][0];
      const bank=231-Math.min(1,Math.abs(d)/170)*26+4*cos(d*.08);
      for(let j=0;j<h;j+=2) rect("#162938",i-j*.22,bank-h+j,1+j*.44,4);
    }
    rect("#111d28",0,230,w,90);
    for(let i=-10;i<=10;i++) rect("#263747",x+i*31,234,25,1);
    // A stepped launch deck, with a recessed light strip.
    oval("#0d1720",x,227,125,18);
    oval("#405367",x,222,118,16);
    oval("#192732",x,221,117,15);
    oval(dawn>.5?"#ffac60":"#75dcca",x,218,116,15);
    oval("#273947",x,216,116,15);
    oval("#506779",x,215,103,13);
    oval("#20303d",x,215,100,12);
    for(let i=-3;i<=3;i++) rect("#0d1720",x+i*16-5,234,10,3);
  }

  // Keep a single scale across both forms and the full turn.
  function makeFrame(sprite,angle) {
    const img=document.createElement("canvas");
    renderer.drawStack(img,sprite,angle);
    const ctx=img.getContext("2d"), {width,height}=img;
    const pixels=ctx.getImageData(0,0,width,height).data;
    let top=height,bottom=0,left=width,right=0;
    for(let i=3;i<pixels.length;i+=4) if(pixels[i]){
      const col=(i>>2)%width,row=Math.floor((i>>2)/width);
      top=Math.min(top,row); bottom=Math.max(bottom,row);
      left=Math.min(left,col); right=Math.max(right,col);
    }
    return {img,bottom,span:Math.max(bottom-top+1,(right-left+1)*.72)};
  }
  const light = document.createElement("canvas");
  const mask = light.getContext("2d");
  function drawBody(img, box, t, evolved) {
    const halo = evolved ? 0 : ease(t,.35,1.67)*(1-ease(t,1.9,2.5));
    if(!halo) return c.drawImage(img,...box);

    // Tint only the occupied pixels of this rotation, preserving transparent gaps.
    if(light.width!==img.width) light.width=img.width;
    if(light.height!==img.height) light.height=img.height;
    mask.globalCompositeOperation="copy";
    mask.drawImage(img,0,0);
    mask.globalCompositeOperation="source-atop";
    mask.fillStyle="#dcfffa";
    mask.globalAlpha=halo*(.92-.34*Math.exp(-(((t-1.18)/.14)**2)));
    mask.fillRect(0,0,img.width,img.height);
    mask.globalAlpha=1;
    c.shadowColor="#52ffdf";
    c.shadowBlur=17*halo;
    c.drawImage(light,...box);
    c.shadowBlur=4*halo;
    c.shadowColor="#baffff";
    c.drawImage(light,...box);
  }

  function draw(t) {
    const rise=ease(t,.52,1.85), drop=ramp(t,2.59,3.08);
    const dawn=ease(t,2.75,3.36), sweep=ease(t,1.72,2.65);
    const impact=ramp(t,3.08,3.83);
    // A short recoil, then a victory hop with a turn toward the viewer.
    const hop=ramp(t,3.39,4.24);
    const lift=25*(rise-drop*drop)+6*sin(Math.PI*ramp(t,3.08,3.39))+88*hop*(1-hop);
    const charge=rise*(1-ease(t,2.46,3.08));
    const foot=215-lift;
    valley(t,dawn);
    oval("#0c1624bb",x,216,49-lift*.62,7-lift*.1);
    if(charge>0){
      const glow=c.createLinearGradient(0,42,0,217);
      glow.addColorStop(0,"#59ffec00");
      glow.addColorStop(1,"#78ffdfaa");
      c.globalAlpha=charge;
      rect(glow,x-62,42,124,175);
      for(const [u,v,s] of dust){
        const f=(v+t*(.4+s*.46))%1;
        rect("#c2fff8",x+(u-.5)*(176-81*f),214-155*f,1,1+s*8);
      }
      c.globalAlpha=1;
    }
    const pose=65*ease(t,3.15,3.91)-58*ease(t,3.91,4.58);
    const yaw=round((360*ease(t,.45,2.47)-26+pose)/3)*3;
    const size=Math.min(129,w*.49)/Math.max(...frames.map(f=>f.span));
    const seam=foot+8-160*sweep;
    for(const [i,f] of frames.entries()){
      if((i===0 && sweep===1)||(i===1 && sweep===0)) continue;
      if(f.angle!==yaw){
        f.current=makeFrame(f.sprite,yaw);
        f.angle=yaw;
      }
      const {img,bottom}=f.current;
      c.save();
      c.beginPath();
      if(i) c.rect(0,round(seam),w,320);
      else c.rect(0,0,w,round(seam));
      c.clip();
      drawBody(img,[round(x-img.width*size/2),round(foot-bottom*size),
        round(img.width*size),round(img.height*size)],t,i);
      c.restore();
    }
    if(sweep>0 && sweep<1){
      const r=81*Math.pow(sin(sweep*Math.PI),.25);
      rect("#6effd666",x-r,seam-4,2*r,9);
      rect("#ffffff",x-r,seam-1,2*r,3);
      sparkle(x-r,seam,5); sparkle(x+r,seam,5);
    }
    if(impact>0 && impact<1){
      c.globalAlpha=1-impact;
      for(let i=0;i<2;i++){
        c.beginPath();
        c.ellipse(x,215,36+impact*(210-i*52),7+impact*(35-i*11),0,0,tau);
        c.lineWidth=3-i*2; c.strokeStyle="#fff3ac"; c.stroke();
      }
      c.globalAlpha=1;
    }
    if(t>3.08) dust.forEach(([u,v,s,k],i)=>{
      const a=t-3.08;
      if(i<96 && a<2){
        const dx=(u-.5)*(75+360*a);
        const y=213-(65+253*v)*a+155*a*a;
        if(y<227 && Math.abs(dx)>40) {
          rect(["#ff9553","#fff7b8","#9deac9"][i%3],x+dx,y,1+3*Math.abs(sin(9*a+s*33)),2+k*3);
        }
      } else {
        const f=(u+a*.21)%1;
        c.globalAlpha=sin(f*Math.PI);
        const l=x+(i%2?1:-1)*(60+v*w*.45);
        if(i%8===0) sparkle(l,218-f*151,2);
        else rect("#ffe89a",l,218-f*151,s+1,s+1);
        c.globalAlpha=1;
      }
    });
    if(result!==(t>=3.08)) caption(t>=3.08);
    $("section").style.opacity=1-ease(t,2.55,3.07)+ease(t,3.48,4.19);
    $("section").style.transform="translateY("+(t<3.08?0:42*(1-ease(t,3.48,4.24)))+"%)";
  }

  function caption(done) {
    result=done;
    $("strong").textContent="Lv."+level;
    const oldName=nameAt(actor,stage);
    const newName=nameAt(actor,target);
    const name=done?newName:oldName;
    const heading=$("h1");
    const message=document.createElement("span");
    const subject=oldName+" は ";
    const resultText=newName+" に進化した！";
    heading.style.setProperty("--fit-line",82/(subject.length+resultText.length)+"cqw");
    heading.style.setProperty("--fit-pair",82/Math.max(subject.length,resultText.length)+"cqw");
    heading.parentElement.classList.toggle("evolution-intro",!done);
    if(done){
      const outcome=document.createElement("span");
      outcome.textContent=resultText;
      message.append(subject,outcome);
    }else{
      message.append(oldName,document.createElement("br"),"のようすが...");
    }
    heading.replaceChildren(message);
    $("small").textContent="第"+((done?target:stage)+1)+"形態";
    $("h2").textContent=name;
    $("h2").style.fontSize="min(6.4cqh,"+92/name.length+"cqw)";
    $("p").textContent=done?oldName+"から進化した！":"";
  }

  function prepare(unit, from, to, newLevel) {
    actor=unit;
    stage=from;
    target=to;
    level=newLevel;
    result=null;
    const sprites=evolutionSprites(unit,renderer);
    frames=[from,to].map(index=>{
      const sprite=sprites[index];
      const current=makeFrame(sprite,-27);
      return {sprite,current,span:current.span,angle:-27};
    });
  }
  function resize(){
    if(!root.clientHeight) return;
    w=canvas.width=Math.max(1,Math.round(320*root.clientWidth/root.clientHeight));
    x=Math.floor(w/2);
    canvas.height=320;
    c.imageSmoothingEnabled=false;
  }
  return {prepare,resize,draw};
}

function createEvolutionScene(dialog, renderer, radio) {
  const root=dialog.querySelector(".evolution-stage");
  const stage=createLevelEvolutionStage(root,renderer);
  const action=dialog.querySelector(".evolution-action");
  const reduced=matchMedia("(prefers-reduced-motion: reduce)");
  let start, frame, elapsed;
  const observer=new ResizeObserver(()=>{
    if(!dialog.open) return;
    stage.resize();
    stage.draw(elapsed);
  });

  function reveal() {
    if(dialog.dataset.phase!=="playing") return;
    dialog.dataset.phase="result";
    action.textContent="育成に戻る";
    radio.present("evolved");
  }
  function tick(now) {
    if(!dialog.open) return;
    elapsed=reduced.matches?5:Math.max(0,(now-start)/1000);
    stage.draw(elapsed);
    if(elapsed>=4.6) reveal();
    if(!reduced.matches) frame=requestAnimationFrame(tick);
  }
  function skip() {
    start=performance.now()-5000;
    elapsed=5;
    stage.draw(elapsed);
    reveal();
  }
  action.addEventListener("click",()=>{
    if(dialog.dataset.phase==="result") dialog.close();
    else skip();
  });
  dialog.addEventListener("cancel",event=>{
    if(dialog.dataset.phase==="playing"){
      event.preventDefault();
      skip();
    }
  });
  dialog.addEventListener("close",()=>{
    if(dialog.open) return;
    cancelAnimationFrame(frame);
    observer.disconnect();
    delete dialog.dataset.phase;
    radio.stop("scene");
  });
  return function play(unit,from,to,level) {
    stage.prepare(unit,from,to,level);
    action.textContent="演出をスキップ";
    dialog.dataset.phase="playing";
    dialog.showModal();
    stage.resize();
    observer.observe(root);
    radio.present("evolve");
    start=performance.now();
    tick(start);
  };
}

;
"use strict";
function setupChibaFormation(session,refreshDetail) {
  const get = id => document.getElementById(id);
  const forCard = card => stoneCatalog[chibaModels[card.id-1].key-1];
  const unitsByStone = new Map(CharacterCatalog.units.map(unit=>[unit.sourceId??unit.id,unit]));
  const places = new Map();
  for(const site of commandData.stages.filter(s=>s.country==="chiba"))
    for(const key of chibaSites[site.id].stones) places.set(key,site);
  const label = (stone,owned) => stone.name+"・"+(owned?"入手済み":"未入手");
  function badge(box,card,stage,stones) {
    let icon = box.querySelector(".stone-badge");
    if(stage!==2) {
      box.querySelector(".badge-halo")?.remove();
      icon?.remove();
      return;
    }
    const stone=forCard(card),owned=stones.includes(stone.id);
    if(!icon) {
      icon=document.createElement("canvas");
      icon.className="stone-badge";
      icon.width=icon.height=96;
      icon.setAttribute("role","img");
      box.append(icon);
      createHalo(icon,"badge-halo");
    }
    if(icon.dataset.stone!==stone.name) {
      icon.dataset.stone=stone.name;
      ChibaStones.draw(icon,stone.id,0,1.29);
      paintHalo(icon,box.querySelector(".badge-halo"));
    }
    icon.classList.toggle("unfound",!owned);
    icon.setAttribute("aria-label",label(stone,owned));
    icon.title=label(stone,owned);
  }
  const gem=get("detail-stone"), info=get("stone-info");
  // 石と同じ中心で周囲に半幅の余白を取る。マスクは半解像度で十分。
  function createHalo(source,className) {
    const layer=document.createElement("canvas");
    layer.className=className;
    layer.width=layer.height=source.width;
    layer.setAttribute("aria-hidden","true");
    source.before(layer);
    return layer;
  }
  const halo=createHalo(gem,"detail-halo");
  halo.id="stone-halo";
  halo.hidden=true;
  const offsets=Array.from({length:16},(_,i)=>{
    const a=i*Math.PI/8;
    return [Math.round(8*Math.cos(a)),Math.round(8*Math.sin(a))];
  });
  function paintHalo(source,layer) {
    const mask=layer.getContext("2d"), scale=layer.width/192;
    mask.setTransform(scale,0,0,scale,0,0);
    mask.clearRect(0,0,192,192);
    // 投影後の不透明部分を全方向に広げる。紋章や反射の色は使わない。
    mask.drawImage(source,48,48,96,96);
    for(const [x,y] of offsets) mask.drawImage(source,48+x,48+y,96,96);
    mask.globalCompositeOperation="source-in";
    mask.fillStyle="#192a35";
    mask.fillRect(0,0,192,192);
    mask.globalCompositeOperation="source-over";
  }
  let current=null, angle=0, last=0, resume=0;
  const switchForm=get("switch-form");
  let transformed=false;
  function superSprite(renderer) {
    // 本編と追加系統の番号が異なるため、対応する石の図鑑番号を使う。
    const id=current.id;
    return renderer.spriteFor(chibaModel(unitsByStone.get(id),renderer));
  }
  const portrait=get("detail-canvas"), effect=get("detail-effect");
  let animation=0;
  function stopEffect() {
    cancelAnimationFrame(animation);
    animation=0;
    effect.hidden=true;
    portrait.style.visibility="";
    switchForm.disabled=false;
    gem.setAttribute("aria-disabled",String(switchForm.hidden));
  }
  function toggleForm() {
    if(!current||switchForm.hidden||animation) return;
    if(transformed) {
      transformed=false;
      refreshDetail();
      return;
    }
    const style=chibaModels[unitsByStone.get(current.id).id-1].style;
    const {duration,burstAt}=ChibaEffects.styles[style]??SuperShell.styles[style];
    const {renderer,sprite,degree}=api.getPose();
    const frames=[sprite,superSprite(renderer)].map(model=>{
      const canvas=document.createElement("canvas");
      renderer.drawStack(canvas,model,degree);
      const ghost=style==="mist"?ChibaEffects.ghostFrames(model,degree):null;
      return {canvas,x:model.frameHalf,y:model.floor,ghost};
    });
    const shell=ChibaEffects.fitShell(frames);
    const ctx=effect.getContext("2d");
    const padding=parseFloat(getComputedStyle(portrait).paddingTop);
    switchForm.disabled=true;
    gem.setAttribute("aria-disabled","true");
    let start;
    function tick(now) {
      if(!get("character-detail").open || !effect.isConnected) return stopEffect();
      start??=now;
      const t=(now-start)/(duration*1000);
      if(t>=1) {
        stopEffect();
        transformed=true;
        refreshDetail();
        return;
      }
      const phase=SuperShell.phaseProgress(style,t,burstAt);
      const frame=frames[Number(phase>=.62)];
      const {canvas,x,y,ghost}=frame;
      const w=portrait.clientWidth,h=portrait.clientHeight;
      if(effect.width!==w || effect.height!==h) {
        effect.width=w;
        effect.height=h;
        ctx.imageSmoothingEnabled=false;
      }
      // 両端は通常の表示位置に合わせ、変身中は球と周回光の余白を確保する。
      const fit=Math.min((w-2*padding)/canvas.width,(h-2*padding)/canvas.height);
      const zoom=Math.min(w,h)*.33/(SuperShell.radius*shell.scale);
      const u=Math.min(1,phase/.23,(1-phase)/.2);
      const blend=u*u*(3-2*u);
      const scale=fit+(zoom-fit)*blend;
      const cx=w/2+(x-canvas.width/2)*fit*(1-blend);
      const floor=h/2+(y-canvas.height/2)*fit*(1-blend)+shell.lift*zoom*blend;
      ctx.clearRect(0,0,w,h);
      ctx.save();
      ctx.translate(cx,floor);
      ctx.scale(scale,scale);
      ChibaEffects.drawActor(ctx,style,t,phase,frame,ghost,shell);
      ctx.restore();
      if(SuperShell.styles[style]) SuperShell.nearRays(ctx,style,t,cx,floor-shell.lift*scale,scale*shell.scale);
      effect.hidden=false;
      portrait.style.visibility="hidden";
      animation=requestAnimationFrame(tick);
    }
    animation=requestAnimationFrame(tick);
  }
  switchForm.onclick=toggleForm;
  gem.setAttribute("role","button");
  gem.onclick=toggleForm;
  gem.onpointerdown=e=>e.stopPropagation();
  function paint() {
    if(!current) return;
    ChibaStones.draw(gem,current.id,angle,1.17);
    paintHalo(gem,halo);
  }
  function close() {
    stopEffect();
    current=null;
    transformed=false;
    last=resume=0;
    info.hidden=gem.hidden=halo.hidden=true;
  }
  function detail(card,stage,stones) {
    if(stage!==2) return close();
    const stone=forCard(card),owned=stones.includes(stone.id);
    if(current!==stone||!owned) {
      stopEffect();
      transformed=false;
    }
    if(current!==stone||info.classList.contains("obtained")!==owned) {
      angle=0;
      if(current===stone) resume=performance.now()+1200;
      current=stone;
      paint();
    }
    info.hidden=gem.hidden=halo.hidden=false;
    info.classList.toggle("obtained",owned);
    gem.classList.toggle("unfound",!owned);
    switchForm.hidden=!owned;
    switchForm.textContent=transformed?"第3形態に戻す":"チバシンカを見る";
    gem.title=owned?switchForm.textContent:label(stone,false);
    gem.tabIndex=owned?0:-1;
    gem.setAttribute("aria-disabled",String(!owned||!!animation));
    gem.setAttribute("aria-pressed",String(transformed));
    gem.setAttribute("aria-label",label(stone,owned)+(owned?"。"+gem.title:""));
    get("stone-name").textContent=stone.name;
    get("stone-status").textContent=owned?"入手済み":"未入手";
    get("stone-place").textContent=places.get(stone.id).name;
    const site=places.get(stone.id);
    const unlocked=frontUnlocked(session.state,"chiba");
    const available=stageAvailable([site],site.id,session.state.chiba.cleared);
    const take=get("take-stone");
    take.disabled=!unlocked;
    take.textContent=!unlocked?"千葉県攻略で解放":available?"チバストーンを入手":"千葉市・市原市の攻略へ";
    take.onclick=()=>GamePlayers.go(session.href("chiba-stage-map.html",available?site.id:session.state.chiba.cleared.includes(1)?2:1,{country:"chiba"}));
    get("take-stone").hidden=owned;
    return transformed;
  }
  function rotate(now) {
    if(!current||now<resume||now-last<32) return;
    angle=(angle+Math.min(now-last,60)*.038)%360;
    last=now;
    paint();
  }
  gem.onkeydown=e=>{
    if(e.key==="Enter"||e.key===" ") {
      e.preventDefault();
      e.stopPropagation();
      if(!e.repeat) toggleForm();
      return;
    }
  };
  const api={forCard,badge,detail,close,rotate,superSprite,get playing(){return !!animation}};
  return api;
}

;
const SupplyPicker=(()=>{
  const combatItems=Supplies.ITEMS.filter(item=>item.category==="combat");
  const growthItems=Supplies.ITEMS.filter(item=>item.category==="growth"&&item.id!=="tactical_manual");
  function picker(title, subtitle, action){
    const dialog=document.createElement("dialog");
    dialog.className="supplies";
    dialog.setAttribute("aria-labelledby","supplies-title");
    dialog.innerHTML = `<header><h2 id="supplies-title">${title}</h2><span></span>
      <button type="button" aria-keyshortcuts="Escape">閉じる</button></header>
      <div class="supply-body"><h3>${subtitle}</h3><div class="supply-items"></div>
      <footer><p aria-live="polite"></p><button type="button" class="button primary" aria-keyshortcuts="S">${action}</button></footer></div>`;
    dialog.querySelector("header button").onclick = () => dialog.close();
    document.body.append(dialog);
      dialog.addEventListener("close", () => dialog.remove(), {once:true});
    dialog.showModal();
    return {dialog, grid:dialog.querySelector(".supply-items"), count:dialog.querySelector("header span"),
      note:dialog.querySelector("p"), apply:dialog.querySelector("footer button")};
  }

  function card(state, grid, item, effect, choose) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "supply";
    const catalog = item.category === "combat" ? combatItems : growthItems;
    button.setAttribute("aria-keyshortcuts", String(catalog.indexOf(item) + 1));
    button.innerHTML = `<span><small>${item.rarityLabel}</small>×${state.inventory[item.id]||0}</span>
      <canvas aria-hidden="true"></canvas><strong>${item.name}</strong><em>${effect}</em>`;
    button.style.setProperty("--grade", Supplies.RARITY_META[item.rarity].tint);
    button.onclick = choose;
    grid.append(button);
    GachaItemModels.paint(button.querySelector("canvas"),item.id);
    return button;
  }

  function prepareSortie(session,backToMap,begin) {
    const state=session.state;
    const items=combatItems.filter(item=>state.inventory[item.id]);
    if(!items.length)return;
    const ui = picker("出撃準備", "持ち込むアイテムを選択", "戦闘開始");
    ui.dialog.dataset.bgm="sortie";
    ui.dialog.id="sortie-items";
    const back = ui.dialog.querySelector("header button");
    back.textContent = "戦区マップに戻る";
    back.onclick = backToMap;
    function cancel(event) {
      event.preventDefault();
      back.click();
    }
    ui.dialog.addEventListener("cancel", cancel);
    ui.dialog.addEventListener("close", () => ui.dialog.removeEventListener("cancel", cancel), {once:true});
    const selected = new Set();
    const buttons = items.map(item => card(state,ui.grid, item, item.shortEffect, () => {
      if (selected.has(item.id)) selected.delete(item.id);
      else selected.add(item.id);
      update();
    }));
    function update() {
      ui.count.textContent = `選択中　${selected.size} / 3`;
      buttons.forEach((button,i) => {
        const active = selected.has(items[i].id);
        button.setAttribute("aria-pressed",active);
        button.disabled = !active && selected.size >= 3;
      });
      ui.apply.textContent = selected.size ? "戦闘開始 →" : "持ち込まず開始 →";
      ui.note.textContent = selected.size
        ? [...selected].map(id => Supplies.ITEM_BY_ID.get(id).name).join("　＋　") + "\n勝利時に各1個消費します。"
        : "最大3種類まで。勝利時に各1個消費します。";
    }
    update();
    ui.apply.onclick = () => {
      session.sync();
      const carried=[...selected];
      if(carried.some(id=>!state.inventory[id])){
        ui.note.textContent="所持数が変わりました。選択を解除してください。";
        return;
      }
      ui.dialog.close();
      begin(carried);
    };
  }

  function chooseGrowth(session,id,name,apply) {
    const state=session.state,progress=state;
    const current = state.levels[id] ?? 1;
    const evolution = CharacterEvolution.lines[id - 1].levels.find(level => level > current);
    const mission = hometownMission(progress,id);
    const cap = Math.min(allyLevelCap(progress), evolution ?? Infinity, mission?.level ?? Infinity);
    const reason = cap === mission?.level ? "特別ミッション直前" : cap === evolution ? "次の進化" : "レベル上限";
    const ui = picker("育成アイテム", `${name}　Lv.${current}　／　${reason} Lv.${cap}`, "使う");
    const rows = growthItems.map((item, index) => {

      const single = item.id === "ranger_badge";
      const gain=single ? Math.max(...state.members.map(n=>state.levels[n]??1))-current :
        {elite_medal:5,training_kit:2,field_notebook:1}[item.id];
      const row={item,single,owned:state.inventory[item.id]||0,gain,qty:0};
      const group = document.createElement("div");
      group.className = "growth-choice";
      ui.grid.append(group);
      row.button = card(state,group,item,item.shortEffect,() => {
        if (single) {
          const qty = 1 - row.qty;
          for (const other of rows) other.qty = 0;
          row.qty = qty;
        } else row.qty++;
        update();
      });
      const controls = document.createElement("div");
      controls.className = "growth-controls";
      group.append(controls);
      if (single) {
        controls.textContent = "単独で1個まで";
      } else {
        const [lessKey,maxKey] = ["","QZ","WX","EC"][index];
        controls.innerHTML = `<button type="button" aria-label="${item.name}を1個減らす" aria-keyshortcuts="${lessKey}">−</button>
          <output>0個</output><button type="button" aria-label="${item.name}を最大まで選択" aria-keyshortcuts="${maxKey}">最大</button>`;
        row.less = controls.firstElementChild;
        row.amount = controls.querySelector("output");
        row.max = controls.lastElementChild;
        row.less.onclick = () => { row.qty--; update(); };
        row.max.onclick = () => { row.qty += row.available; update(); };
      }
      if(single&&gain<=0)row.button.querySelector("em").textContent="手持ちの最高Lvです";
      return row;
    });

    function update() {
      const chosen = rows.filter(row => row.qty);
      const total = chosen.reduce((sum,row) => sum + row.qty,0);
      const gain = chosen.reduce((sum,row) => sum + row.gain * row.qty,0);
      const remaining = cap - current - gain;
      const after = Math.min(cap,current + gain);
      const badge = chosen.some(row => row.single);
      const focus = document.activeElement;
      for (const row of rows) {
        row.button.setAttribute("aria-pressed",row.qty > 0);
        if (row.single) {
          row.button.disabled = !row.owned || row.gain <= 0 || cap <= current;
          continue;
        }
        // 最後の1個は上限で効果を切り詰める。ほかの1個が丸ごと無駄になる組み合わせは除く。
        const smallest = Math.min(row.gain,...chosen.map(other => other.gain));
        const limit = Math.floor((remaining + smallest - 1) / row.gain);
        row.available = badge ? 0 : Math.max(0,Math.min(row.owned - row.qty,limit));
        row.amount.textContent = row.qty + "個";
        row.less.disabled = !row.qty;
        row.max.disabled = row.button.disabled = !row.available;
      }
      ui.count.textContent = "選択中　" + total + "個";
      ui.apply.disabled = !total;
      ui.apply.textContent = total ? total + "個使う" : "使う";
      ui.note.textContent = total
        ? `Lv.${current} → Lv.${after}（+${after-current}）` +
          (remaining < 0 ? `　${reason}のため、${-remaining}レベル分は反映されません。` : "")
        : cap <= current ? "これ以上レベルを上げられません。" : "アイテムを選ぶたびに1個追加します。";
      if (focus?.disabled) (ui.apply.disabled ? ui.dialog.querySelector("header button") : ui.apply).focus();
    }
    update();
    ui.apply.onclick = () => {
      const chosen = rows.filter(row => row.qty);
      if (!chosen.length) return;
      const gain = chosen.reduce((sum,row) => sum + row.gain * row.qty,0);
      const after = Math.min(cap,current + gain);
      ui.dialog.close();
      apply(chosen,after);
    };
  }
  return {prepareSortie,chooseGrowth};
})();

;
"use strict";

const GameKeys = (() => {
  const controls = 'a[href], a[aria-keyshortcuts], button, input:not([type="hidden"]), select, textarea, summary, [tabindex="0"]';
  const textField = 'input:not([type]), input[type="text"], input[type="search"], textarea, [contenteditable="true"]';
  const battleScreen = !!document.querySelector('.mast[data-screen="battle"]');
  const directions = new Map([["h", -1], ["l", 1]]);
  const adjustable = "select, input[type=range], [data-key-arrows]";
  let pendingField;

  function markClose(dialog) {
    const close = dialog.querySelector('.player-close, form[method="dialog"] button');
    if (close && !close.hasAttribute("aria-keyshortcuts")) close.setAttribute("aria-keyshortcuts", battleScreen && dialog.id !== "player-picker" ? "F" : "Escape");
  }

  function visible(el) {
    return el && !el.closest("[hidden], [inert]") &&
      (el.matches("summary") || !el.closest("details:not([open])")) &&
      el.getClientRects().length > 0 && getComputedStyle(el).visibility === "visible";
  }

  function enabled(el) {
    return !el.matches(':disabled, a:not([href])') && !el.closest('[aria-disabled="true"]');
  }

  function clearField() {
    pendingField?.removeAttribute("data-key-field");
    pendingField = null;
  }

  function select(el) {
    if (!el) return;
    el.focus();
    if (el.matches(textField)) {
      pendingField = el;
      el.setAttribute("data-key-field", "");
    }
  }

  function adjust(el, step) {
    const old = el.value;
    if (el.matches("select")) {
      const options = Array.from(el.options);
      let index = el.selectedIndex + step;
      while (options[index]?.matches(":disabled")) index += step;
      if (options[index]) el.selectedIndex = index;
    } else if (el.matches('input[type="range"]')) {
      if (step > 0) el.stepUp(); else el.stepDown();
    } else if (el.hasAttribute("data-key-arrows")) {
      el.dispatchEvent(new KeyboardEvent("keydown", {key: step > 0 ? "ArrowRight" : "ArrowLeft", bubbles: true, cancelable: true}));
      return true;
    } else return false;
    if (el.value !== old) {
      el.dispatchEvent(new Event("input", {bubbles: true}));
      el.dispatchEvent(new Event("change", {bubbles: true}));
    }
    return true;
  }

  screenListen(document, "focusin", clearField);
  screenListen(document, "compositionstart", clearField);
  screenListen(document, "pointerdown", () => {
    clearField();
    document.documentElement.classList.remove("home-keys");
  }, true);

  screenListen(document, "keydown", event => {
    if (event.defaultPrevented || event.ctrlKey || event.altKey || event.metaKey || (event.shiftKey && event.key !== "+") ||
        event.isComposing || event.keyCode === 229) return;
    const key = event.key.toLowerCase();
    const step = battleScreen && directions.get(key);
    const active = document.activeElement;
    const adjustment = active?.matches(adjustable) ? (key === "f" ? -1 : key === "j" ? 1 : 0) : 0;
    const directOnly = !step && !adjustment && !["s", "f", "g", ";", " ", "enter"].includes(key);
    if (key === "escape") {
      // モーダルはブラウザーの cancel に任せ、背後の画面には戻らない。
      if (event.repeat) { event.preventDefault(); return; }
      if (document.querySelector("dialog:modal")) return;
      const pageDialog = document.querySelector("main dialog[open]");
      if (pageDialog) { event.preventDefault(); pageDialog.close(); return; }
      if (battleScreen || (active?.matches(textField) && active.value)) return;
      const back = document.querySelector('[data-key-back], a[aria-keyshortcuts="Escape"]');
      if (back && visible(back) && enabled(back)) {
        event.preventDefault();
        back.click();
      }
      return;
    }
    if (active?.matches(textField) && (active !== pendingField || directOnly)) {
      if (directOnly && (key.length === 1 || key === "backspace" || key === "delete")) clearField();
      if (key !== "enter" || active.matches("textarea, [contenteditable]")) return;
      event.preventDefault();
      if (!event.repeat) {
        document.documentElement.classList.add("home-keys");
        if (active.form?.matches(".player-form") && !active.hasAttribute("aria-invalid")) active.form.requestSubmit();
        else select(active);
      }
      return;
    }
    if (directOnly && key.length !== 1) return;
    const dialog = active?.closest("dialog[open]") ?? document.querySelector("dialog:modal");
    const pause = document.getElementById("pause");
    if (!dialog && document.body.hasAttribute("data-key-typing")) {
      if (key === " ") {
        event.preventDefault();
        if (!event.repeat && visible(pause) && enabled(pause)) {
          document.documentElement.classList.add("home-keys");
          pause.click();
          select(pause);
        }
      }
      return;
    }
    const scope = dialog ?? document;
    const shown = Array.from(scope.querySelectorAll(controls)).filter(el => !el.hasAttribute("data-letter") && visible(el));
    const shortcutKey = key === "+" ? "plus" : key;
    const shortcut = key.length === 1 && key !== " " && shown.find(el => el.getAttribute("aria-keyshortcuts")?.toLowerCase() === shortcutKey);
    if (directOnly && !shortcut) return;
    const items = shown.filter(enabled);
    if (!items.length) return;
    const first = items.find(el => el.closest("[data-key-start]")) ?? items[0];
    const index = items.indexOf(active);
    const target = index < 0 ? first : active;
    document.documentElement.classList.add("home-keys");
    event.preventDefault();
    if (adjustment && index >= 0) {
      adjust(active, adjustment);
      return;
    }
    if (step && adjust(target, step)) {
      if (index < 0) select(target);
      return;
    }
    if (shortcut) {
      if (enabled(shortcut) && (!event.repeat || shortcut.hasAttribute("data-stage-step"))) {
        shortcut.focus({preventScroll: true});
        shortcut.click();
      }
      return;
    }
    if (step) {
      select(index < 0 ? first : items[(index + step + items.length) % items.length]);
      return;
    }
    if (event.repeat) return;
    if (battleScreen && key === "f" && !dialog?.matches(".supplies, #player-picker")) {
      if (dialog) {
        if (dialog.dispatchEvent(new Event("cancel", {cancelable: true}))) dialog.close();
      } else if (pause?.getAttribute("aria-pressed") === "true" && visible(pause) && enabled(pause)) {
        pause.click();
      }
    } else if (key === "s" && (!battleScreen || dialog?.id === "player-picker")) {
      if (index >= 0 && !target.matches(adjustable) && !target.matches(textField)) target.click();
    } else if (key !== " " && key !== "enter") {
      return;
    } else if (target.matches(textField)) {
      target.focus();
      clearField();
    } else if (target.hasAttribute("data-key-submit")) {
      const action = document.getElementById(target.dataset.keySubmit);
      if (visible(action) && enabled(action)) action.click();
    } else if (target.matches(adjustable)) {
      select(items[(items.indexOf(target) + 1) % items.length]);
    } else {
      target.click();
    }
  }, true);

  for (const dialog of document.querySelectorAll("dialog")) markClose(dialog);
  return {addGuide: markClose};
})();

;
"use strict";

const GamePlayers = (() => {
  const prefix = "typing-war.player.v1.";
  const tabKey = "typing-war.tab.v1";
  const paceBandStarts = [0, 40, 60, 70, 90, 110, 120, 140, 160, 170, 190, 210, 230, 240, 260, 280, 300, 330, 350, 380, 400];
  const paceBandAt200 = paceBandStarts.indexOf(190);
  const home = new URL("../index.html", typeof screenLife === "undefined" ? document.currentScript.src : screenLife.gameBase);
  const address = new URL(location.href);
  const isFile = address.protocol === "file:";
  let active = null;
  let picker;
  let finishPick;

  function decode(raw) {
    try { return JSON.parse(raw); } catch { return null; }
  }
  function tab() {
    // ファイルごとに保存領域が異なるブラウザーでも、同じタブなら画面間で引き継げる。
    if (window.name.startsWith(tabKey + ":")) return decode(window.name.slice(tabKey.length + 1)) || {};
    try { return decode(sessionStorage.getItem(tabKey)) || {}; } catch { return {}; }
  }
  function keepTab(data) {
    const raw = JSON.stringify(data);
    try {
      sessionStorage.setItem(tabKey, raw);
      if (!isFile && !window.name.startsWith(tabKey + ":")) return;
    } catch { /* タブ名で選択を引き継ぐ。 */ }
    window.name = tabKey + ":" + raw;
  }
  function validId(id) {
    return typeof id === "string" && /^(?:legacy|[0-9a-f]{32})$/.test(id);
  }
  function validProgress(value) {
    return value && Number.isSafeInteger(value.revision) && value.revision >= 0 &&
      Array.isArray(value.members) && Array.isArray(value.cleared);
  }
  function validRecord(value) {
    return value && typeof value.name === "string" && value.name.trim() &&
      (value.progress == null || validProgress(value.progress));
  }
  function newer(first, second) {
    if (!validRecord(first)) return validRecord(second) ? second : null;
    if (!validRecord(second)) return first;
    return (second.progress?.revision ?? -1) > (first.progress?.revision ?? -1) ? second : first;
  }
  function get(id) {
    if (!validId(id)) return null;
    let stored;
    try { stored = decode(localStorage.getItem(prefix + id)); } catch { /* タブ内の記録を使う。 */ }
    return newer(stored, tab().copies?.[id]);
  }
  function put(id, record) {
    let durable = false;
    try { localStorage.setItem(prefix + id, JSON.stringify(record)); durable = true; } catch { /* タブ内に保存する。 */ }
    const data = tab();
    if (isFile || !durable || data.copies?.[id]) {
      data.copies = {...data.copies, [id]: record};
      keepTab(data);
    }
  }
  function entries() {
    const ids = new Set(Object.keys(tab().copies || {}));
    try {
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key?.startsWith(prefix)) ids.add(key.slice(prefix.length));
      }
    } catch { /* タブが保持するユーザーを一覧にする。 */ }
    return [...ids].map(id => ({id, record: get(id)})).filter(entry => entry.record)
      .sort((a, b) => a.record.name.localeCompare(b.record.name, "ja"));
  }
  function importProgress(id, name, progress) {
    if (!validId(id) || !validProgress(progress)) return;
    const old = get(id);
    if (!old || (old.progress?.revision ?? -1) < progress.revision) {
      put(id, {name: old?.name || name.slice(0, 48), progress});
    }
  }
  function importSaves() {
    let legacy;
    try { legacy = decode(localStorage.getItem("typing-war.japan-preview.v1")); } catch { /* リンク内の記録も確認する。 */ }
    importProgress("legacy", "これまでの記録", legacy);
    const owner = address.searchParams.get("player");
    const carried = decode(address.searchParams.get("play"));
    if (owner === null) importProgress("legacy", "これまでの記録", carried);
    else importProgress(owner, address.searchParams.get("playerName") || "プレイヤー", carried);
  }
  function tag(params, id, record) {
    params.set("player", id);
    if ((isFile || tab().copies?.[id]) && record.progress) {
      params.set("playerName", record.name);
      params.set("play", JSON.stringify(record.progress));
    } else {
      params.delete("playerName");
      params.delete("play");
    }
  }
  function mark(target, refresh = false) {
    const data = tab();
    data.next = {path: target.pathname, id: target.searchParams.get("player"), refresh};
    keepTab(data);
  }
  function go(href, {replace = true} = {}) {
    if (typeof screenLife !== "undefined" && screenLife.signal.aborted) return;
    const target = new URL(href, location.href);
    mark(target);
    if (typeof screenLife !== "undefined") return screenLife.go(target, replace);
    if (replace) location.replace(target.href);
    else location.assign(target.href);
  }
  function refresh() {
    if (active && tab().active === active) mark(new URL(location.href), true);
    if (typeof screenLife !== "undefined") return screenLife.go(new URL(location.href), true);
    location.reload();
  }
  function toHome(id, record) {
    const target = new URL(home);
    tag(target.searchParams, id, record);
    go(target);
  }
  function select(id) {
    const record = get(id);
    if (!record) return;
    const data = tab();
    data.active = id;
    delete data.next;
    keepTab(data);
    finishPick(id, record);
  }
  function previewFront(progress) {
    const scene = campaignFront(progress).nextBase;
    const image = new URL("game/media/" + scene.image, home);
    picker.style.setProperty("--player-scenery", 'url("' + image.href + '")');
  }
  function buildPicker() {
    const dialog = document.createElement("dialog");
    dialog.id = "player-picker";
    dialog.dataset.bgm = "player";
    dialog.setAttribute("aria-labelledby", "player-picker-title");
    dialog.innerHTML = `<div class="player-banner">
      <span class="player-wordmark">打鍵戦線</span><h2 id="player-picker-title" tabindex="-1">ユーザー選択</h2>
      <button type="button" class="player-close" aria-label="閉じる" hidden>×</button></div>
      <div class="player-body"><p class="player-warning" hidden>別のユーザーを選ぶと、この戦闘を終了して作戦本部に戻ります。</p>
      <section class="player-roster" aria-label="登録済みのユーザー"><div class="player-list"></div></section>
      <form class="player-form" novalidate><h3>新しいユーザー</h3>
      <label for="player-name">ユーザー名</label><div class="player-fields"><input id="player-name" type="text" maxlength="24" autocomplete="off" required aria-describedby="player-feedback">
      <button type="submit" aria-keyshortcuts="G">作成して始める</button></div>
      <p id="player-feedback" role="status"></p></form></div>`;
    if (typeof GameKeys !== "undefined") GameKeys.addGuide(dialog);
    document.body.append(dialog);
    const input = dialog.querySelector("input");
    const feedback = dialog.querySelector("#player-feedback");
    dialog.querySelector(".player-close").onclick = () => dialog.close();
    dialog.addEventListener("cancel", event => { if (!active) event.preventDefault(); });
    const submit = dialog.querySelector('button[type="submit"]');
    input.addEventListener("focus", () => {
      previewFront(null);
      submit.setAttribute("aria-keyshortcuts", "Enter");
    });
    input.addEventListener("blur", () => submit.setAttribute("aria-keyshortcuts", "G"));
    input.addEventListener("input", () => { input.removeAttribute("aria-invalid"); feedback.textContent = ""; });
    dialog.querySelector("form").addEventListener("submit", event => {
      event.preventDefault();
      const name = input.value.trim();
      if (!name && document.activeElement !== input) {
        input.focus();
        return;
      }
      const fold = value => value.normalize("NFKC").toLocaleLowerCase("ja");
      let error = "";
      if (!name) error = "ユーザー名を入力してください。";
      else if (entries().some(({record}) => fold(record.name) === fold(name))) error = "この名前は登録済みです。一覧から選ぶか、別の名前を入力してください。";
      if (error) {
        input.setAttribute("aria-invalid", "true");
        feedback.textContent = error;
        input.focus();
        return;
      }
      const id = Array.from(crypto.getRandomValues(new Uint8Array(16)), byte => byte.toString(16).padStart(2, "0")).join("");
      put(id, {name, progress: null});
      select(id);
    });
    return dialog;
  }
  function stylePaceBackground(button, savedPace) {
    const tpm = readTypingPace(savedPace)?.tpm;
    if (tpm === undefined) return;
    const nextBand = paceBandStarts.findIndex(start => tpm < start);
    const band = (nextBand === -1 ? paceBandStarts.length : nextBand) - 1;
    const left = 14;
    const right = 86;
    const positionAt200 = 100 * 2 / 3;
    const position = band <= paceBandAt200
      ? left + (positionAt200 - left) * band / paceBandAt200
      : positionAt200 + (right - positionAt200) * (band - paceBandAt200) / (paceBandStarts.length - 1 - paceBandAt200);
    const progress = (position - left) / (right - left);
    const hue = 221 + (34 - 221) * progress;
    button.style.setProperty("--player-pace-tint", `hsl(${hue} 49% 57% / 0.34)`);
    button.style.setProperty("--player-pace-position", `${position}%`);
  }
  function listPlayers() {
    const roster = picker.querySelector(".player-roster");
    const list = picker.querySelector(".player-list");
    const previous = active || tab().active;
    const rows = entries().sort((a, b) => Number(b.id === previous) - Number(a.id === previous));
    roster.hidden = !rows.length;
    const focused = document.activeElement?.dataset.player;
    // S は選択中のユーザーの決定に使う。
    const shortcuts = ["A", null, "D", "H", "L", ";"];
    list.replaceChildren(...rows.map(({id, record}, index) => {
      const button = document.createElement("button");
      button.type = "button";
      button.dataset.player = id;
      stylePaceBackground(button, record.progress?.typingPace);
      if (shortcuts[index]) button.setAttribute("aria-keyshortcuts", shortcuts[index]);
      const title = document.createElement("strong");
      title.textContent = record.name;
      const detail = document.createElement("small");
      const country = activeCountry(record.progress);
      const bases = campaignLevels[country].name + " " + (savedFront(record.progress, country)?.cleared?.length ?? 0) + "/" + campaignLevels[country].count;
      detail.textContent = bases + "　" + (record.progress?.experience ?? 0).toLocaleString("ja-JP") + " XP";
      if (id === active) detail.textContent += "　選択中";
      const arrow = document.createElement("span");
      arrow.setAttribute("aria-hidden", "true");
      arrow.textContent = "→";
      button.append(title, detail, arrow);
      button.addEventListener("focus", () => previewFront(record.progress));
      button.onclick = () => select(id);
      return button;
    }));
    if (validId(focused)) list.querySelector('[data-player="' + focused + '"]')?.focus();
  }
  function showPicker(done) {
    if (!picker) picker = buildPicker();
    finishPick = done;
    picker.querySelector(".player-close").hidden = !active;
    picker.querySelector(".player-warning").hidden = !document.querySelector('body.live-front');
    picker.querySelector("form").reset();
    picker.querySelector("input").removeAttribute("aria-invalid");
    picker.querySelector("#player-feedback").textContent = "";
    listPlayers();
    if (!picker.querySelector("[data-player]")) previewFront(null);
    picker.showModal();
    const first = picker.querySelector("[data-player]");
    (first || (matchMedia("(pointer: coarse)").matches ? picker.querySelector("h2") : picker.querySelector("input"))).focus();
  }
  function switchPlayer() {
    showPicker((id, record) => {
      picker.close();
      if (id !== active) toHome(id, record);
    });
  }
  function boot(screen, mount = () => screen.replaceWith(document.importNode(screen.content, true))) {
    const mode = screen.dataset.players;
    const former = screen.dataset.formerGame;
    if (former && (mode === "redirect" || ["stage","player","play","country"].some(key => address.searchParams.has(key)))) {
      importSaves();
      if (isFile) for (const {id, record} of entries()) put(id, record);
      const target = new URL(former, address);
      target.search = address.search;
      target.hash = address.hash;
      const owner = address.searchParams.get("player");
      const record = get(owner);
      if (record) tag(target.searchParams, owner, record);
      go(target.href);
      return;
    }
    if (mode === "demo") {
      mount();
      return;
    }
    importSaves();
    const owner = address.searchParams.get("player");
    const data = tab();
    const music = typeof SceneMusic === "undefined" ? null : SceneMusic;
    music?.enable(get(data.active)?.progress?.volume ?? .6);
    const nav = typeof screenLife !== "undefined" && screenLife.navigation || performance.getEntriesByType("navigation")[0]?.type;
    const next = data.next;
    delete data.next;
    keepTab(data);
    const handoff = next?.id === owner && next.path === address.pathname && (nav !== "reload" || next.refresh);
    function play(id, record) {
      active = id;
      if (mode !== "home" && !frontUnlocked(record.progress, campaignCountry())) {
        toHome(id, record);
        return;
      }
      if (mode === "battle" && !Number(address.searchParams.get("stage"))) {
        const front = campaignFront(record.progress);
        address.searchParams.set("stage", front.nextBase.id);
        address.searchParams.set("country", front.country);
      }
      tag(address.searchParams, id, record);
      try { history.replaceState(history.state, "", address); } catch { /* 次の画面へのリンクに選択を含める。 */ }
      music?.setVolume(record.progress?.volume ?? .6);
      mount();
      for (const button of document.querySelectorAll("[data-player-switch]")) {
        button.hidden = false;
        const name = button.querySelector("[data-player-name]");
        if (name) name.textContent = record.name;
        button.setAttribute("aria-label", "ユーザー切替　" + record.name);
        button.onclick = switchPlayer;
      }
    }
    const known = get(owner);
    if (known && data.active === owner && (handoff || nav === "back_forward")) play(owner, known);
    else showPicker((id, record) => {
      picker.close();
      if (owner && owner !== id && mode !== "home") toHome(id, record);
      else play(id, record);
    });
  }
  // 勝利演出から開いた模擬戦の記録はリンク内だけで引き継ぐ。
  if (address.searchParams.get("player") === "victory-demo") {
    let record = {name: "模擬戦", progress: decode(address.searchParams.get("play"))};
    if (validProgress(record.progress)) return {
      active: "victory-demo",
      get: () => record,
      put: (_, next) => { record = next; },
      tag(params, id, next) {
        params.set("player", id);
        params.set("play", JSON.stringify(next.progress));
      },
      go, refresh,
      boot(screen, mount = () => screen.replaceWith(document.importNode(screen.content, true))) {
        if (typeof SceneMusic !== "undefined") SceneMusic.enable(record.progress.volume ?? .6);
        mount();
      },
    };
  }
  screenListen(document, "click", event => {
    const link = event.target.closest?.("a[href]");
    if (!active || !link || event.defaultPrevented || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey ||
        link.target && link.target !== "_self") return;
    const target = new URL(link.href);
    if (target.searchParams.get("player") === active &&
        (target.pathname !== location.pathname || target.search !== location.search)) mark(target);
  });
  screenListen(window, "pageshow", event => {
    if (event.persisted) refresh();
  });
  screenListen(window, "storage", event => {
    if (picker?.open && (!event.key || event.key.startsWith(prefix))) listPlayers();
  });
  return {boot, go, refresh, get, put, tag, get active() { return active; }};
})();

if (typeof screenLife === "undefined") GamePlayers.boot(document.getElementById("campaign-screen"));

yield GamePlayers;

"use strict";

const get = id => document.getElementById(id);
const data = formationData;
const renderer = createCharacterSprites();

const session = openCampaign(data.starters);
const availableCards = (session ? data.cards.filter(card => session.state.members.includes(card.id)) : data.cards.slice(0, 9))
  .sort((a, b) => a.id - b.id);
const owned = new Map(availableCards.map(card => [card.id, card]));
const storageKey = "typing-war.formation-demo.v1";
const number = new Intl.NumberFormat("ja-JP");
const training = get("character-detail");
const missionConfirm = get("mission-confirm");
const missionParty = get("mission-party");
const missionSortie = get("mission-sortie");
const missionPartySortie = get("mission-party-sortie");
const evolutionScene = get("evolution-scene");
const radio = fieldRadio(session?.state.volume ?? .6);
const playEvolution = createEvolutionScene(evolutionScene, renderer, radio);
const turntable = get("portrait");
const detailCanvas = get("detail-canvas");
const spinButton = get("auto-rotate");
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
let missionSlots = [];
let missionReplacement = null;
let missionSwapAnimations = [];
let autoRotate = !reducedMotion.matches;
let levelUpAnimation = null;
let trainingCard = null;
let trainingSprite = null;
let trainingStage = -1;
let heading = 334;
let paintedHeading = -1;
const gems=session?setupChibaFormation(session,()=>renderTraining(trainingCard)):null;
if(gems) gems.getPose=()=>({renderer,sprite:trainingSprite,degree:paintedHeading});
let animation = 0;
let lastTick = 0;
let resumeAt = 0;
let drag = null;

function levelUpCost(level) {
  return 120 + (level - 1) * 60;
}

function statAtLevel(base, level, stat = "hp") {
  return LevelGrowth.statAtLevel(base, level, stat, session?.state.levelGrowth);
}

function restore() {
  const initial = {
    slots: [...data.starters],
    levels: Object.fromEntries(availableCards.map(card => [card.id, 1])),
    experience: data.experience,
  };
  try {
    const saved = session?.state ?? JSON.parse(localStorage.getItem(storageKey));
    if (!saved) return initial;
    if (Number.isSafeInteger(saved.experience) && saved.experience >= 0) initial.experience = saved.experience;
    if (Array.isArray(saved.slots)) {
      const used = new Set();
      initial.slots = initial.slots.map((_, index) => {
        const id = saved.slots[index];
        if (!owned.has(id) || used.has(id)) return null;
        used.add(id);
        return id;
      });
    }
    for (const id of owned.keys()) {
      const level = saved.levels?.[id];
      if (Number.isSafeInteger(level) && level >= 1) initial.levels[id] = level;
    }
  } catch {
    // 保存領域を使用できない場合も初期編成で開く。
  }
  return initial;
}

const cardsGrid = get("cards");
const largerRoster = get("roster-larger");
const smallerRoster = get("roster-smaller");
const rosterSizes = [["normal", "標準"], ["small", "縮小 1"], ["smallest", "縮小 2"]];
const rosterSizeKey = "typing-war.formation-roster-size.v1";
let rosterSizeIndex = 0;
try {
  const savedSize = localStorage.getItem(rosterSizeKey);
  rosterSizeIndex = Math.max(0, rosterSizes.findIndex(([size]) => size === savedSize));
} catch { /* 保存領域を使えない場合は標準表示で開く。 */ }
applyRosterSize();

function applyRosterSize() {
  const [size, label] = rosterSizes[rosterSizeIndex];
  cardsGrid.dataset.size = size;
  get("roster-size-label").value = label;
  largerRoster.disabled = rosterSizeIndex === 0;
  smallerRoster.disabled = rosterSizeIndex === rosterSizes.length - 1;
}

function rosterPageSize() {
  const style = getComputedStyle(cardsGrid);
  return Number(style.getPropertyValue("--roster-columns")) * Number(style.getPropertyValue("--roster-rows"));
}

let state = restore();
CommandShell.bind(session, {radio, experience: () => state.experience, onSettingsChange: () => { state = restore(); render(); }});
const formationParams = new URLSearchParams(location.search);
const requestedId = Number(formationParams.get("unit"));
const requestedSlot = Number(formationParams.get("slot")) - 1;
let activeSlot = session && owned.has(requestedId) && Number.isInteger(requestedSlot) &&
  requestedSlot >= 0 && requestedSlot < state.slots.length ? requestedSlot : 0;
const initialId = session && owned.has(requestedId) ? requestedId : state.slots[0] ?? data.starters[0];
let candidate = owned.get(initialId);
let inspectSource = "roster";
let pageSize = rosterPageSize();
let rosterPage = Math.floor(Math.max(0, availableCards.indexOf(candidate)) / pageSize);

function inspectedCard() {
  return inspectSource === "slot" ? owned.get(state.slots[activeSlot]) : candidate;
}

function currentStage(card) {
  return CharacterEvolution.stageAt(card.id, levelOf(card));
}

function levelOf(card) {
  return allyLevel(state.levels[card.id], allyLevelCap(session?.state));
}

function currentName(card) {
  return CharacterEvolution.nameAt(card, currentStage(card));
}

function element(tag, className, content) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (content !== undefined) node.textContent = content;
  return node;
}

function typePills(card) {
  return card.types.map(([label, ink, paper]) => {
    const pill = element("span", "type", label);
    pill.style.setProperty("--type-ink", ink);
    pill.style.setProperty("--type-paper", paper);
    return pill;
  });
}

function characterLabel(card, level) {
  const types = card.types.map(([label]) => label).join("・");
  return `${currentName(card)} ${level}、タイプ ${types}、役割 ${card.role}`;
}

function artBox(className) {
  const box = element("span", "art " + className);
  const portrait = element("span", "art-portrait");
  const image = element("canvas");
  image.setAttribute("aria-hidden", "true");
  portrait.append(image);
  box.append(portrait, element("span", "art-tags"));
  return box;
}

function showPortrait(box, card) {
  const stage = card ? currentStage(card) : 0;
  gems?.badge(box,card,stage,session.state.stones);
  const id = card ? card.id + "-" + stage : "";
  if (box.dataset.portraitId === id) return;
  box.dataset.portraitId = id;
  const image = box.querySelector("canvas");
  const tags = box.querySelector(".art-tags");
  const inSlot = box.classList.contains("slot-art");
  const tile = inSlot ? box.parentElement : box;
  tile.style.setProperty("--tint", card ? card.types[0][2] : "");
  image.hidden = !card;
  if (card) {
    const bounds = inSlot ? evolutionPortraitBounds[card.id - 1][stage] : undefined;
    CharacterEvolution.paintPortrait(image, card.id, stage, bounds);
    tags.replaceChildren(...typePills(card), element("span", "role-tag", card.role));
  } else {
    tags.replaceChildren();
  }
}

function drawHeading(value) {
  if(gems?.playing)return;
  heading = (value % 360 + 360) % 360;
  const degree = Math.round(heading) % 360;
  if (trainingSprite && paintedHeading !== degree) {
    renderer.drawStack(detailCanvas, trainingSprite, degree);
    paintedHeading = degree;
  }
}

function spinFrame(now) {
  gems?.rotate(now);
  if (lastTick && now >= resumeAt) drawHeading(heading + Math.min(now - lastTick, 50) * .028);
  lastTick = now;
  animation = requestAnimationFrame(spinFrame);
}

function syncSpin() {
  if (training.open && !evolutionScene.open && !missionConfirm.open && autoRotate && !drag && !document.hidden) {
    if (!animation) {
      lastTick = 0;
      animation = requestAnimationFrame(spinFrame);
    }
  } else if (animation) {
    cancelAnimationFrame(animation);
    animation = 0;
  }
}

function playLevelUp() {
  const upgrade = get("upgrade");
  const restoreFocus = document.activeElement === upgrade;
  const effect = detailCanvas.animate([
    {transform: "none", filter: "none", easing: "ease-out"},
    {transform: reducedMotion.matches ? "none" : "translateY(-4%)",
      filter: "drop-shadow(0 0 8px #ffd28a)", offset: .34, easing: "ease-in"},
    {transform: "none", filter: "none"},
  ], 400);
  levelUpAnimation = effect;
  effect.onfinish = () => {
    if (levelUpAnimation !== effect) return;
    levelUpAnimation = null;
    if (!training.isConnected || !training.open || !trainingCard) return;
    renderTraining(trainingCard);
    if (restoreFocus && !upgrade.disabled && !upgrade.hidden && document.activeElement === document.body) {
      upgrade.focus({preventScroll: true});
    }
  };
}

function createFormationSlot(index) {
  const tile = element(index === undefined ? "div" : "button", "slot");
  const art = artBox("slot-art");
  const plus = element("span", "plus", "+");
  const label = element("span", "slot-text");
  const name = element("span", "slot-name");
  const level = element("span", "slot-lv");
  if (index !== undefined) {
    const watermark = element("span", "slot-number", index + 1);
    watermark.setAttribute("aria-hidden", "true");
    tile.type = "button";
    tile.dataset.slot = String(index + 1);
    art.append(watermark);
  }
  plus.setAttribute("aria-hidden", "true");
  art.append(plus);
  label.append(name, level);
  tile.append(art, label);
  return {tile, art, plus, name, level};
}

function appendFormationSlot(list, index) {
  const slot = createFormationSlot(index);
  const item = element("li");
  item.append(slot.tile);
  list.append(item);
  return slot;
}

function renderFormationSlot(slot, id, pressed, index) {
  const card = owned.get(id);
  const name = card ? currentName(card) : "空き枠";
  slot.tile.classList.toggle("empty", !card);
  slot.plus.hidden = !!card;
  slot.name.textContent = name;
  slot.level.textContent = card ? "Lv." + levelOf(card) : "";
  showPortrait(slot.art, card);
  if (index !== undefined) {
    const description = card ? characterLabel(card, slot.level.textContent) : name;
    slot.tile.setAttribute("aria-label", `枠 ${index + 1} ${description}`);
    slot.tile.setAttribute("aria-pressed", String(pressed));
  }
}

const slotNodes = state.slots.map((_, index) => {
  const slot = appendFormationSlot(get("slots"), index);
  slot.tile.addEventListener("click", () => {
    activeSlot = index;
    inspectSource = "slot";
    render();
  });
  return slot;
});

const missionSlotNodes = state.slots.map((_, index) => {
  const slot = appendFormationSlot(get("mission-slots"), index);
  slot.tile.setAttribute("aria-keyshortcuts", String(index + 1));
  slot.tile.addEventListener("click", () => selectMissionSlot(index));
  return slot;
});
const missionReserve = createFormationSlot();
missionParty.querySelector(".mission-reserve").prepend(missionReserve.tile);

const cardNodes = availableCards.map(card => {
  const item = element("li");
  const button = element("button", "card");
  const art = artBox("card-art");
  const meta = element("span", "card-meta");
  const level = element("span", "card-lv");
  const status = element("span", "occupied");
  button.type = "button";
  button.dataset.character = String(card.id);
  const name = element("span", "card-name");
  meta.append(status, name, level);
  button.append(art, meta);
  item.append(button);
  cardsGrid.append(item);
  button.addEventListener("click", () => {
    candidate = card;
    inspectSource = "roster";
    render();
  });
  return {item, card, button, art, name, level, status};
});

let matchingCards = availableCards;
let orderByLevel = false;
let displayedOrder = cardNodes;
const rosterSort = get("roster-sort");
const typeFilter = get("filter-type"), roleFilter = get("filter-role");
const filterTypes = new Set(availableCards.flatMap(card => card.types.map(([name]) => name)));
const filterRoles = new Set(availableCards.map(card => card.role));
FilterPicker.bind(typeFilter, "タイプ", Array.from(filterTypes, name => [name, name]), filterRoster);
FilterPicker.bind(roleFilter, "役割", Array.from(filterRoles, name => [name, name]), filterRoster);
function filterRoster() {
  render(true);
}

function render(resetRosterPage = false) {
  const guide = session?.state.sortieGuide;
  const targetBase = guide && campaignFront(session.state).nextBase;
  const unlocked = guide && guide.country === targetBase.country && guide.id === targetBase.id;
  const guideButton = get("sortie-guide-open");
  guideButton.hidden = !session;
  guideButton.disabled = !unlocked;
  guideButton.title = unlocked ? "" : "次の攻略拠点で一度敗北すると開けます";
  if (unlocked) {
    get("sortie-enemy-title").textContent = targetBase.name + "の守備隊";
    get("sortie-enemies").replaceChildren(...guide.enemies.map(text => {
      const item = document.createElement("li");
      item.textContent = text;
      return item;
    }));
    for (const key of ["types", "roles", "pick"]) setStrategyText(get("sortie-" + key), guide[key]);
  } else if (get("sortie-guide").open) get("sortie-guide").close();
  const cap = allyLevelCap(session?.state);
  const occupant = state.slots[activeSlot];
  const order = orderByLevel
    ? [...cardNodes].sort((a, b) => levelOf(b.card) - levelOf(a.card) || a.card.id - b.card.id)
    : cardNodes;
  let focusedCard;
  if (order.some((entry, index) => entry !== displayedOrder[index])) {
    focusedCard = cardsGrid.contains(document.activeElement) ? document.activeElement : null;
    cardsGrid.append(...order.map(entry => entry.item));
    displayedOrder = order;
  }
  matchingCards = order.map(entry => entry.card)
    .filter(card => (!typeFilter.value || card.types.some(([name]) => name === typeFilter.value))
      && (!roleFilter.value || card.role === roleFilter.value));
  if (resetRosterPage) {
    rosterPage = 0;
    if (!matchingCards.slice(0, pageSize).includes(candidate)) candidate = matchingCards[0];
  }
  const pageCount = Math.ceil(matchingCards.length / pageSize);
  const first = rosterPage * pageSize;
  const visible = new Set(matchingCards.slice(first, first + pageSize));

  CommandShell.refresh();
  const ids = state.slots.filter(id => id !== null);
  get("team-count").value = ids.length + " / " + slotNodes.length;
  const tryBattle = get("try-battle");
  if (tryBattle) {
    if (ids.length) {
      const levels = Object.fromEntries(ids.map(id => [id, allyLevel(state.levels[id], cap)]));
      const params = new URLSearchParams({formation: JSON.stringify({ids, levels})});
      tryBattle.href = document.body.dataset.demoBattle + "#" + params;
      tryBattle.removeAttribute("aria-disabled");
    } else {
      tryBattle.removeAttribute("href");
      tryBattle.setAttribute("aria-disabled", "true");
    }
  }
  get("roster-count").textContent = matchingCards.length + "体";
  get("roster-empty").hidden = matchingCards.length > 0;
  get("roster-page").value = (pageCount ? rosterPage + 1 : 0) + " / " + pageCount;
  get("previous-page").disabled = rosterPage === 0;
  get("next-page").disabled = rosterPage + 1 >= pageCount;
  for (const [index, slot] of slotNodes.entries()) {
    renderFormationSlot(slot, state.slots[index], index === activeSlot, index);
  }
  for (const entry of cardNodes) {
    const index = state.slots.indexOf(entry.card.id);
    entry.item.hidden = !visible.has(entry.card);
    if (entry.item.hidden) continue;
    const name = currentName(entry.card);
    const nameBreakAt = cardsGrid.dataset.size === "smallest"
      ? CharacterEvolution.nameBreakAt(CharacterCatalog.units[entry.card.id - 1], currentStage(entry.card))
      : 0;
    if (nameBreakAt) entry.name.replaceChildren(name.slice(0, nameBreakAt), element("wbr"), name.slice(nameBreakAt));
    else entry.name.textContent = name;
    showPortrait(entry.art, entry.card);
    entry.button.setAttribute("aria-pressed", String(entry.card === candidate));
    entry.level.textContent = "Lv." + levelOf(entry.card);
    entry.status.textContent = index >= 0 ? "編成 " + (index + 1) : "";
    const label = characterLabel(entry.card, entry.level.textContent);
    entry.button.setAttribute("aria-label", index >= 0 ? label + "、" + entry.status.textContent : label);
  }
  focusedCard?.focus({preventScroll: true});

  const target = inspectedCard();
  const slotLabel = "出撃枠" + (activeSlot + 1);
  get("inspect-source").textContent = inspectSource === "slot" ? slotLabel : "手持ちキャラ";
  get("inspect-character").textContent = target ? currentName(target) + "　Lv." + allyLevel(state.levels[target.id], cap) : inspectSource === "slot" ? "空き枠" : "未選択";
  get("open-training").disabled = !target;
  get("selected-character").textContent = candidate ? currentName(candidate) + " → " + slotLabel : "未選択";
  get("status").textContent = occupant === null ? "空き枠" : "編成中　" + currentName(owned.get(occupant));
  get("assign").textContent = occupant === candidate?.id ? "編成済み" : occupant ? "入れ替える" : "編成する";
  get("assign").disabled = !candidate || occupant === candidate.id;
  get("unassign").disabled = occupant === null;
  if (trainingCard) renderTraining(trainingCard);
}

function renderTraining(card) {
  const mission = hometownMission(session?.state, card.id);
  const cap = mission?.level ?? allyLevelCap(session?.state);
  const level = allyLevel(state.levels[card.id], cap);
  const atLimit = level === cap;
  const atMission = Boolean(mission && atLimit);
  const price = levelUpCost(level);
  const remaining = price - state.experience;
  get("training-xp").textContent = "所持 " + number.format(state.experience) + " XP";
  turntable.style.setProperty("--tint", card.types[0][2]);
  const stage = currentStage(card);
  const transformed = gems?.detail(card,stage,session.state.stones);
  const line = CharacterEvolution.lines[card.id - 1];
  get("character-name").textContent = CharacterEvolution.nameAt(card, stage);
  get("character-role").textContent = card.role + (card.source ? " ／ " + card.source + "で加入" : data.starters.includes(card.id) ? " ／ 初期メンバー" : "");
  get("training-evolution").href = session ? session.href("field-guide.html", session.stageId, {unit: card.id})
    : document.body.dataset.demoGuide + "?unit=" + card.id;
  get("training-evolution").textContent = (transformed ? "チバシンカ" : stage === 2 ? "最終形態" : "次の進化 Lv." + line.levels[stage]) + " ／ 図鑑";
  const shownStage = transformed ? 3 : stage;
  if (trainingStage !== shownStage) {
    const base = CharacterCatalog.units[card.id - 1];
    trainingSprite = transformed ? gems.superSprite(renderer) : renderer.spriteFor(evolvedModel(base, stage, renderer.spriteFor(base)));
    trainingStage = shownStage;
    paintedHeading = -1;
    drawHeading(heading);
  }
  get("character-types").replaceChildren(...typePills(card));
  get("flavor").textContent = CharacterEvolution.flavorAt(card, stage);
  for (const key of ["hp", "power"]) {
    get(key).textContent = number.format(statAtLevel(card[key], level, key));
    get("next-" + key).textContent = atLimit ? "" : "→ " + number.format(statAtLevel(card[key], level + 1, key));
  }
  get("deploy-cost").textContent = number.format(card.cost);
  get("level-path").textContent = atLimit ? "Lv." + level : "Lv." + level + " → Lv." + (level + 1);
  get("level-cap").textContent = "上限 Lv." + cap;
  get("cost-note").textContent = atMission ? "特別ミッションに勝利すると Lv." + mission.nextLevel + " に進化します。"
    : atLimit ? "最大レベル" : remaining > 0 ? "あと " + number.format(remaining) + " XP 必要" : "必要経験値 " + number.format(price) + " XP";
  get("cost-note").classList.toggle("short", !atLimit && remaining > 0);
  get("upgrade").disabled = atLimit || remaining > 0 || levelUpAnimation !== null;
  get("upgrade").hidden = atMission;
  get("item-upgrade").hidden = !session || atMission;
  get("item-upgrade").disabled = atLimit || levelUpAnimation !== null;
  get("open-mission").hidden = !atMission;
  if (missionConfirm.open) {
    if (atMission) updateMissionParty(card.id);
    else {
      if (missionParty.open) missionParty.close();
      missionConfirm.close();
    }
  }
}

function commit(message, statusId = "status") {
  if (session) {
    Object.assign(session.state, state);
    session.save();
  } else {
    try {
      localStorage.setItem(storageKey, JSON.stringify(state));
    } catch {
      message += " このブラウザーに保存できませんでした。";
    }
  }
  render();
  get(statusId).textContent = message;
}

get("sortie-guide-open").addEventListener("click", () => {
  if (syncFormation() && !get("sortie-guide-open").disabled) get("sortie-guide").showModal();
});
rosterSort.addEventListener("click", () => {
  orderByLevel = !orderByLevel;
  rosterSort.textContent = orderByLevel ? "レベル順" : "図鑑順";
  render(true);
});
get("previous-page").addEventListener("click", () => {
  rosterPage--;
  render();
});

get("next-page").addEventListener("click", () => {
  rosterPage++;
  render();
});

function updateRosterPageSize() {
  const nextSize = rosterPageSize();
  if (nextSize === pageSize) return;
  const first = rosterPage * pageSize;
  const selected = matchingCards.indexOf(candidate);
  const anchor = selected >= first && selected < first + pageSize ? selected : first;
  pageSize = nextSize;
  rosterPage = Math.floor(anchor / pageSize);
  render();
}

function changeRosterSize(step) {
  const nextIndex = rosterSizeIndex + step;
  if (!rosterSizes[nextIndex]) return;
  const focused = document.activeElement;
  rosterSizeIndex = nextIndex;
  applyRosterSize();
  try {
    localStorage.setItem(rosterSizeKey, cardsGrid.dataset.size);
  } catch { /* 保存領域を使えない場合も表示は切り替える。 */ }
  if (focused === largerRoster && largerRoster.disabled) smallerRoster.focus({preventScroll: true});
  if (focused === smallerRoster && smallerRoster.disabled) largerRoster.focus({preventScroll: true});
  updateRosterPageSize();
}

largerRoster.addEventListener("click", () => changeRosterSize(-1));
smallerRoster.addEventListener("click", () => changeRosterSize(1));
new ResizeObserver(([entry]) => {
  if (entry.contentRect.width) updateRosterPageSize();
}).observe(cardsGrid);

get("open-training").addEventListener("click", () => {
  const card = inspectedCard();
  if (!card || training.open || !syncFormation()) return;
  levelUpAnimation?.cancel();
  levelUpAnimation = null;
  trainingCard = card;
  renderTraining(card);
  get("training-status").textContent = "";
  resumeAt = 0;
  training.show();
  training.querySelector('form[method="dialog"] button').focus({preventScroll: true});
  drawHeading(334);
  syncSpin();
});

spinButton.setAttribute("aria-pressed", String(autoRotate));

function updateMissionParty(id) {
  const assigned = state.slots.includes(id);
  if (assigned) {
    missionSortie.removeAttribute("aria-haspopup");
    if (missionParty.open) missionParty.close();
    return;
  }
  missionSortie.setAttribute("aria-haspopup", "dialog");
  if (!missionParty.open) return;
  if (state.slots.some((member, index) => member !== missionSlots[index])) resetMissionSwap(id);
  else if (!missionSwapAnimations.length) renderMissionSwap(id);
}

function renderMissionSwap(id) {
  const index = missionReplacement;
  const member = index === null ? id : missionSlots[index];
  missionSlotNodes.forEach((slot, i) => renderFormationSlot(slot, i === index ? id : missionSlots[i], i === index, i));
  renderFormationSlot(missionReserve, member);
  get("mission-reserve-title").textContent = index === null ? "編成に加えるキャラ" : member === null ? "空き枠に追加" : "編成から外れるキャラ";
  get("mission-swap-note").textContent = index === null ? "入れ替える枠を選んでください。"
    : "枠 " + (index + 1) + " に " + currentName(owned.get(id)) + " を加えます。";
  missionPartySortie.disabled = index === null;
}

function clearMissionSwapAnimation() {
  for (const animation of missionSwapAnimations) {
    animation.effect.target.classList.remove("in-motion");
    animation.cancel();
  }
  missionSwapAnimations = [];
}

function resetMissionSwap(id) {
  clearMissionSwapAnimation();
  missionSlots = [...state.slots];
  missionReplacement = null;
  renderMissionSwap(id);
}

function animateMissionCard(from, to, inverse) {
  const start = from.getBoundingClientRect();
  const end = to.getBoundingClientRect();
  const dx = end.left - start.left;
  const dy = end.top - start.top;
  const distance = Math.hypot(dx, dy);
  const logBase = Math.log(9);
  const bend = Math.min(distance, dx === 0 && inverse ? 64 : 164);
  const direction = inverse ? -1 : 1;
  const frames = Array.from({length: 33}, (_, index) => {
    const time = index / 32;
    const progress = time * time * (3 - 2 * time);
    const curve = inverse ? Math.expm1(logBase * progress) / 8 : Math.log1p(8 * progress) / logBase;
    // The curves bend away from opposite sides of the line between the slots.
    const offset = direction * bend * (curve - progress) / distance;
    const x = dx * progress - dy * offset;
    const y = dy * progress + dx * offset;
    return {transform: `translate(${x}px, ${y}px)`};
  });
  from.classList.add("in-motion");
  return from.animate(frames, {duration: 520, fill: "both"});
}

async function selectMissionSlot(index) {
  if (!missionParty.open || !trainingCard || missionReplacement === index || missionSwapAnimations.length) return;
  const {id} = trainingCard;
  if (!reducedMotion.matches) {
    const previous = missionSlotNodes[missionReplacement]?.tile;
    const target = missionSlotNodes[index].tile;
    const reserve = missionReserve.tile;
    missionPartySortie.disabled = true;
    const moving = [animateMissionCard(previous ?? reserve, target, false), animateMissionCard(target, reserve, true)];
    if (previous) moving.push(animateMissionCard(reserve, previous, false));
    missionSwapAnimations = moving;
    const finished = await Promise.all(moving.map(animation => animation.finished)).then(() => true, () => false);
    if (!finished || !missionParty.open || missionSwapAnimations !== moving) return;
    clearMissionSwapAnimation();
  }
  missionReplacement = index;
  renderMissionSwap(id);
}

get("open-mission").addEventListener("click", () => {
  if (!training.open || !trainingCard || !syncFormation()) return;
  const card = trainingCard;
  const mission = hometownMission(session.state, card.id);
  if (!mission || state.levels[card.id] !== mission.level) return;
  const {origin, nextLevel} = mission;
  const originField = origin.country === "japan" && japanFieldIndex.find(entry => entry.id === origin.id);
  get("mission-origin").textContent = origin.name + "　／　" + (originField?.name ?? origin.landmark);
  get("mission-instruction").textContent = currentName(card) + "がさらにレベルアップするには、故郷・" + origin.name + "の特別ミッションに勝利する必要があります。";
  get("mission-reward").textContent = "敵全員 Lv." + mission.level + "　／　勝利で Lv." + nextLevel + " に進化・＋" + number.format(origin.xp) + " XP";
  missionConfirm.style.setProperty("--mission-scenery", 'url("media/' + origin.image + '")');
  renderer.drawStack(get("mission-actor"), trainingSprite, 0);
  missionSortie.disabled = false;
  updateMissionParty(card.id);
  missionConfirm.showModal();
  syncSpin();
});

missionConfirm.addEventListener("close", () => {
  if (missionConfirm.open) return;
  if (missionParty.open) missionParty.close();
  if (!training.open) return;
  syncSpin();
  (get("open-mission").hidden ? training.querySelector('form[method="dialog"] button') : get("open-mission")).focus();
});

missionParty.addEventListener("close", () => {
  if (missionParty.open) return;
  clearMissionSwapAnimation();
  missionReplacement = null;
  if (missionConfirm.open && !missionSortie.disabled) missionSortie.focus();
});

function startMission(mission) {
  const {origin, unit} = mission;
  missionSortie.disabled = true;
  missionPartySortie.disabled = true;
  GamePlayers.go(session.href("battle.html", origin.id, {country: origin.country, mission: unit}), {replace: false});
}

missionSortie.addEventListener("click", () => {
  if (!trainingCard || !syncFormation() || !missionConfirm.open || missionParty.open) return;
  const {id} = trainingCard;
  const mission = hometownMission(session.state, id);
  if (!mission || state.levels[id] !== mission.level) return;
  if (state.slots.includes(id)) {
    startMission(mission);
    return;
  }
  get("mission-party-question").textContent = currentName(trainingCard) + " を編成に加えて出撃する必要があります。入れ替えますか？";
  resetMissionSwap(id);
  missionParty.showModal();
});

missionPartySortie.addEventListener("click", () => {
  if (!trainingCard || !syncFormation() || !missionParty.open || missionReplacement === null || missionSwapAnimations.length) return;
  const {id} = trainingCard;
  const mission = hometownMission(session.state, id);
  if (!mission || state.levels[id] !== mission.level || state.slots.includes(id)) return;
  state.slots[missionReplacement] = id;
  missionParty.close();
  commit(currentName(trainingCard) + "を編成しました。");
  startMission(mission);
});
spinButton.addEventListener("click", () => {
  autoRotate = !autoRotate;
  spinButton.setAttribute("aria-pressed", String(autoRotate));
  resumeAt = 0;
  syncSpin();
});

turntable.addEventListener("pointerdown", event => {
  if (!event.isPrimary || event.button !== 0) return;
  drag = {pointer: event.pointerId, x: event.clientX, heading};
  turntable.setPointerCapture(event.pointerId);
  turntable.classList.add("dragging");
  syncSpin();
});

turntable.addEventListener("pointermove", event => {
  if (drag?.pointer === event.pointerId) drawHeading(drag.heading + (event.clientX - drag.x) * 1.05);
});

for (const type of ["pointerup", "pointercancel", "lostpointercapture"]) {
  turntable.addEventListener(type, event => {
    if (drag?.pointer !== event.pointerId) return;
    drag = null;
    turntable.classList.remove("dragging");
    resumeAt = performance.now() + 1200;
    syncSpin();
  });
}

function turnBy(degrees) {
  resumeAt = performance.now() + 1200;
  drawHeading(heading + degrees);
}
get("rotate-left").addEventListener("click", () => turnBy(-15));
get("rotate-right").addEventListener("click", () => turnBy(15));
turntable.addEventListener("keydown", event => {
  if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
  event.preventDefault();
  turnBy(event.key === "ArrowLeft" ? -15 : 15);
});

training.addEventListener("close", () => {
  if (training.open) return;
  radio.stop("scene");
  drag = null;
  trainingCard = null;
  trainingStage = -1;
  gems?.close();
  trainingSprite = null;
  turntable.classList.remove("dragging");
  syncSpin();
  if (document.activeElement === document.body) get("open-training").focus({preventScroll: true});
});
screenListen(document, "visibilitychange", syncSpin);
get("nav-team").addEventListener("click", () => { if (training.open) training.close(); });
evolutionScene.addEventListener("close", () => {
  if (training.open && !evolutionScene.open) {
    const button = get("open-mission").hidden ? get("upgrade") : get("open-mission");
    (button.disabled ? training.querySelector('form[method="dialog"] button') : button).focus();
  }
  syncSpin();
});

function syncFormation() {
  if (session?.sync()) {
    if (session.state.members.some(id => !owned.has(id))) {
      GamePlayers.refresh();
      return false;
    }
    state = restore();
    render();
  }
  return true;
}
get("assign").addEventListener("click", () => {
  if (!candidate || !syncFormation()) return;
  if (state.slots[activeSlot] === candidate.id) return;
  const previous = state.slots.indexOf(candidate.id);
  if (previous !== -1) state.slots[previous] = state.slots[activeSlot];
  state.slots[activeSlot] = candidate.id;
  commit(currentName(candidate) + "を枠 " + (activeSlot + 1) + " に編成しました。");
});

get("unassign").addEventListener("click", () => {
  if (!syncFormation()) return;
  const id = state.slots[activeSlot];
  if (id === null) return;
  state.slots[activeSlot] = null;
  commit(currentName(owned.get(id)) + "を枠 " + (activeSlot + 1) + " から外しました。");
});

get("upgrade").addEventListener("click", () => {
  if (!training.open || evolutionScene.open || missionConfirm.open || levelUpAnimation || !trainingCard || !syncFormation()) return;
  const {id} = trainingCard;
  const before = currentStage(trainingCard);
  const level = state.levels[id];
  const cost = levelUpCost(level);
  const cap = hometownMission(session?.state, id)?.level ?? allyLevelCap(session?.state);
  if (level >= cap || state.experience < cost) return;
  state.experience -= cost;
  state.levels[id]++;
  finishTraining(id, before);
});

get("item-upgrade").addEventListener("click", () => {
  if (!training.open || !trainingCard || levelUpAnimation || !syncFormation()) return;
  const {id} = trainingCard;
  const before = currentStage(trainingCard);
  const revision = session.state.revision;
  SupplyPicker.chooseGrowth(session, id, currentName(trainingCard), (chosen, after) => {
    if (!syncFormation() || session.state.revision !== revision) {
      get("training-status").textContent = "所持品や進行状況が更新されました。もう一度選択してください。";
      return;
    }
    for (const {item, qty} of chosen) session.state.inventory[item.id] -= qty;
    state.levels[id] = after;
    finishTraining(id, before);
  });
});

function finishTraining(id, before) {
  const after = currentStage(trainingCard);
  const name = currentName(trainingCard);
  const message = before === after ? name + "が Lv." + state.levels[id] + " になりました。"
    : CharacterEvolution.nameAt(trainingCard, before) + "が Lv." + state.levels[id] + " で「" + name + "」に進化しました！";
  if (before === after) playLevelUp();
  commit(message, "training-status");
  if (after > before) {
    playEvolution(CharacterCatalog.units[id - 1], before, after, state.levels[id]);
    syncSpin();
  } else radio.present("level");
}

screenListen(window, "storage", event => {
  if (session) syncFormation();
  else if (event.key === storageKey) {
    state = restore();
    render();
  }
});

render();
if (session && owned.has(requestedId) && formationParams.get("training") === "1") get("open-training").click();

});
