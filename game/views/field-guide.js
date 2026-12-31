GameApp.register("game/field-guide.html", {"title":"図鑑 | 打鍵戦線","styles":[{"href":"game/command-shell.css?v=73562b1c4e7e"},{"href":"game/players.css?v=85fbd2d5bc4d"},{"href":"game/keyboard.css?v=b2c2d7788fb1"},{"href":"game/filter-picker.css?v=76255bdd7d9f"},{"href":"game/field-guide.css?v=3d2ba6f4ed69"},{"href":"game/type-guide.css?v=fbdc3b01038d"}],"attributes":[],"html":"\n  <header class=\"mast\" data-screen=\"guide\"></header>\n  <main id=\"main\" class=\"shell archive\" aria-labelledby=\"screen-label\">\n    <header class=\"guide-toolbar\">\n      <nav class=\"guide-tabs\" aria-label=\"図鑑の種類\">\n        <a id=\"guide-allies\" href=\"#shelf\"><svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"M12 6C9 4 5 4 2 5v14c3-1 7-1 10 1 3-2 7-2 10-1V5c-3-1-7-1-10 1v14\"></path></svg>仲間</a>\n        <a id=\"guide-stones\" href=\"#stones\"><svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"M6 4h12l4 6-10 11L2 10ZM2 10h20M9 4l-2 6 5 11 5-11-2-6\"></path></svg>チバストーン</a>\n        <a id=\"guide-maps\" href=\"#maps\"><svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"m2 6 7-3 6 3 7-3v15l-7 3-6-3-7 3ZM9 3v15m6-12v15\"></path></svg>マップ</a>\n        <a id=\"guide-forts\" href=\"#forts\"><svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"M3 21h7v-4a2 2 0 1 1 4 0v4h7l-2-10 2-2V4h-4v3h-3V4h-4v3H7V4H3v5l2 2Zm2-10h14\"></path></svg>敵拠点</a>\n      </nav>\n      <nav class=\"section-links guide-links\" aria-label=\"図鑑のメニュー\">\n        <a id=\"guide-shelf\" href=\"#shelf\" aria-keyshortcuts=\"B\">本棚</a><a id=\"guide-index\" href=\"#roster\" aria-keyshortcuts=\"I\">索引</a>\n        <button id=\"guide-matchups\" type=\"button\" data-type-guide=\"\" aria-haspopup=\"dialog\">タイプ相性</button>\n      </nav>\n      <div class=\"collection-total\"><span>登録数</span><strong id=\"guide-count\">0</strong><span id=\"guide-total\"></span></div>\n    </header>\n    <div class=\"library\" id=\"library\">\n      <nav class=\"district-index\" aria-label=\"地区別の本棚\">\n        <h2 id=\"district-label\">地区目録</h2>\n        <select id=\"district-picker\" aria-labelledby=\"district-label\"></select>\n        <ol id=\"guide-districts\"></ol>\n      </nav>\n      <section class=\"cabinet\" aria-labelledby=\"district-name\">\n        <header class=\"cabinet-heading\">\n          <div><span id=\"district-range\"></span><h2 id=\"district-name\"></h2></div>\n          <p id=\"district-owned\"></p>\n        </header>\n        <div class=\"shelves\" id=\"shelves\"></div>\n        <footer class=\"cabinet-foot\"><span class=\"cabinet-key\">空きは未入手の巻</span>\n          <div class=\"shelf-pages\"><button type=\"button\" id=\"shelf-prev\" aria-label=\"前の棚\" aria-keyshortcuts=\"F\">前へ</button>\n            <output id=\"shelf-page\" aria-label=\"棚番号\"></output><button type=\"button\" id=\"shelf-next\" aria-label=\"次の棚\" aria-keyshortcuts=\"J\">次へ</button></div>\n        </footer>\n      </section>\n    </div>\n    <section id=\"volume-index\" hidden=\"\" aria-label=\"図鑑の索引\">\n      <form id=\"index-filters\">\n        <label class=\"guide-search\"><svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><circle cx=\"10\" cy=\"10\" r=\"7\"></circle><path d=\"m15 15 6 6\"></path></svg><input type=\"search\" id=\"volume-search\" aria-label=\"キーワード\" placeholder=\"図鑑番号・名前・説明\"></label>\n        <button type=\"button\" id=\"filter-open\" aria-haspopup=\"dialog\">絞り込み</button>\n        <div id=\"index-options\">\n        <button id=\"volume-type\" class=\"filter-trigger\" type=\"button\" value=\"\" aria-haspopup=\"dialog\" aria-keyshortcuts=\"T\">タイプ　すべて</button>\n        <button id=\"volume-role\" class=\"filter-trigger\" type=\"button\" value=\"\" aria-haspopup=\"dialog\" aria-keyshortcuts=\"R\">役割　すべて</button>\n        <label>地区<select id=\"volume-district\"><option value=\"\">すべて</option></select></label>\n        <label>入手状況<select id=\"stone-owned\"><option value=\"\">すべて</option><option value=\"yes\">入手済み</option><option value=\"no\">未入手</option></select></label>\n        <label>戦区<select id=\"field-country\"><option value=\"\">すべて</option></select></label>\n        <label>地方区分<select id=\"field-region\"></select></label>\n        </div>\n      </form>\n      <div class=\"index-heading\">\n        <div class=\"index-summary\" role=\"status\"><p id=\"volume-found\"></p><span id=\"filter-area\"></span></div>\n        <div class=\"shelf-pages\">\n          <button type=\"button\" id=\"index-prev\" aria-label=\"索引の前のページ\" aria-keyshortcuts=\"F\">前へ</button>\n          <output id=\"index-page\" aria-label=\"索引のページ\"></output>\n          <button type=\"button\" id=\"index-next\" aria-label=\"索引の次のページ\" aria-keyshortcuts=\"J\">次へ</button>\n        </div>\n      </div>\n      <ul id=\"index-volumes\"></ul>\n    </section>\n  </main>\n  <dialog id=\"guide-filters\" class=\"filter-picker\" aria-labelledby=\"filters-title\">\n    <header><h2 id=\"filters-title\">絞り込み</h2><form method=\"dialog\"><button>閉じる</button></form></header>\n  </dialog>\n  <dialog id=\"guide-book\" class=\"open-book\" aria-labelledby=\"book-name\">\n    <article class=\"spread\">\n      <div class=\"jacket-stage\" aria-hidden=\"true\">\n        <div class=\"jacket\">\n          <div class=\"opening-cover jacket-front\">\n            <span class=\"cover-art\"><canvas id=\"jacket-portrait\"></canvas></span>\n            <span class=\"cover-title\" id=\"jacket-title\"></span>\n          </div>\n          <div class=\"jacket-spine\"><div class=\"jacket-spine-face\"></div></div>\n        </div>\n      </div>\n      <div class=\"book-leaf\">\n        <div class=\"opening-cover\" aria-hidden=\"true\">\n          <span class=\"cover-art\"><canvas id=\"cover-portrait\"></canvas></span>\n          <span class=\"cover-title\" id=\"cover-title\"></span>\n        </div>\n        <section class=\"specimen\" aria-labelledby=\"plate-district\">\n          <header class=\"plate-heading\"><span id=\"plate-district\"></span><b id=\"plate-number\"></b></header>\n          <div class=\"plate-art\"><canvas id=\"book-model\" width=\"1\" height=\"1\" role=\"img\"></canvas><p id=\"field-status\" role=\"status\" hidden=\"\"></p></div>\n          <div class=\"model-tools\">\n            <div class=\"motion-switch\" role=\"group\" aria-label=\"モーション\">\n              <button type=\"button\" data-motion=\"idle\" aria-pressed=\"true\">静止</button>\n              <button type=\"button\" data-motion=\"walk\" aria-pressed=\"false\">歩き</button>\n              <button type=\"button\" data-motion=\"attack\" aria-pressed=\"false\">攻撃</button>\n            </div>\n            <button id=\"book-rotate\" type=\"button\" aria-pressed=\"true\" aria-keyshortcuts=\"G\">自動回転</button>\n            <button id=\"book-zoom\" type=\"button\" aria-haspopup=\"dialog\" hidden=\"\">拡大して見る</button>\n          </div>\n        </section>\n      </div>\n      <section class=\"record\">\n        <form method=\"dialog\"><button type=\"submit\" id=\"close-book\" autofocus=\"\">本棚に戻る</button></form>\n        <div class=\"entry-title\"><p id=\"book-stage\"></p><h2 id=\"book-name\"></h2></div>\n        <div class=\"entry-facts\"><span id=\"book-types\"></span><span id=\"book-role\"></span></div>\n        <p id=\"book-flavor\"></p>\n        <details class=\"book-abilities\"><summary>能力と防御相性</summary><dl id=\"book-attributes\"></dl><p id=\"book-defense\"></p></details>\n        <div class=\"forms\"><h3>同じ系統の巻</h3><div id=\"book-forms\" role=\"group\" aria-label=\"見る巻\"></div></div>\n        <div id=\"guide-details\" hidden=\"\"></div>\n        <button id=\"paired-field\" type=\"button\" hidden=\"\"></button>\n      </section>\n    </article>\n  </dialog>\n  <dialog id=\"guide-zoom\" aria-labelledby=\"zoom-title\">\n    <header><h2 id=\"zoom-title\"></h2><form method=\"dialog\"><button autofocus=\"\">見開きに戻る</button></form></header>\n  </dialog>\n  <noscript><p>図鑑を開くにはJavaScriptが必要です。</p></noscript>\n  \n  \n  \n  \n\n  \n  \n  \n  \n  \n  \n  <template id=\"campaign-screen\" data-players=\"collection\"></template>\n  \n\n\n"}, function* (screenLife) {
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
const fieldScenes = {
  "bookOpen": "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qqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqTEFNRTMuMTAwqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqr/+3LEbQPAAAGkAAAAIAAANIAAAASqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqg==",
  "bookClose": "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qqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqq//twxG2DwAABpAAAACAAADSAAAAEqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqpMQU1FMy4xMDCqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqv/7csRtA8AAAaQAAAAgAAA0gAAABKqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqTEFNRTMuMTAwqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqq//twxG2DwAABpAAAACAAADSAAAAEqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqg=="
};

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

(() => {
  const get = id => document.getElementById(id);
  const {units, districts, entryNumber, numberOf, types, roles, typeCodes, multiplier, metrics} = CharacterCatalog;
  const session = openCampaign(commandData.starters);
  const radio = fieldRadio(session.state.volume ?? .6);
  let bookSoundTimer;
  const params = new URLSearchParams(location.search);
  const requestedId = Number(params.get("unit"));
  const formNames = ["第1形態", "第2形態", "第3形態"];
  const shelves = districts.map(([district]) => units.filter(unit => unit.district === district)
    .flatMap(unit => formNames.map((_, stage) => ({unit, stage}))));
  const volumes = shelves.flat().sort((a, b) => entryNumber(a.unit, a.stage) - entryNumber(b.unit, b.stage));
  const narrow = matchMedia("(max-width: 650px)");
  let perRow = narrow.matches ? 6 : 15;
  let perShelf = perRow * 2;
  screenListen(narrow, "change", () => {
    const first = shelfPage * perShelf;
    perRow = narrow.matches ? 6 : 15;
    perShelf = perRow * 2;
    shelfPage = Math.floor(first / perShelf);
    renderShelf();
  });
  const renderer = createCharacterSprites();
  const assignedAttacks = createAssignedAttacks(renderer, .65);
  let attackTiming;
  const book = get("guide-book");
  const spread = book.querySelector(".spread");
  const leaf = book.querySelector(".book-leaf");
  const jacketSpine = book.querySelector(".jacket-spine-face");
  const coverAnimations = ["open-cover", "unfold-shelf-book"];
  const bookAnimations = new Set([...coverAnimations, "lift-book", "dim-bookshelf", "lift-shelf-book", "dim-shelf",
    "turn-jacket", "hide-jacket", "reveal-shelf-leaf", "show-shelf-pages", "reveal-book-inside", "reveal-shelf-inside"]);
  const canvas = get("book-model");
  const rotateButton = get("book-rotate");
  const motionButtons = [...book.querySelectorAll("[data-motion]")];
  let district = 0, shelfPage = 0, ownedForms = new Map();
  let selected = null, form = -1, clips = null;
  let opener = null, returning = null;
  let motion = "idle", rotating = true, angle = 334, elapsed = 0, fortSeconds = 0;
  let tick = 0, lastTime = 0, drawnFrame = null, drawnAngle = -1;

  function element(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function levelOf(unit) {
    return allyLevel(session.state.levels[unit.id], allyLevelCap(session.state));
  }
  function stageOf(unit) {
    return CharacterEvolution.stageAt(unit.id, levelOf(unit));
  }
  function isRegistered({unit, stage}) { return (ownedForms.get(unit.id) ?? -1) >= stage; }
  function paintBookPortrait(canvas, id, stage) {
    CharacterEvolution.paintPortrait(canvas, id, stage, evolutionPortraitBounds[id - 1][stage]);
  }
  function bookSlot({unit, stage}) {
    const slot = element("li", "shelf-slot");
    slot.value = entryNumber(unit, stage);
    const number = numberOf(unit, stage);
    if (isRegistered({unit, stage})) {
      const name = CharacterEvolution.nameAt(unit, stage);
      const volume = element("button", "volume");
      volume.type = "button";
      volume.dataset.unit = unit.id;
      volume.dataset.stage = stage;
      volume.setAttribute("aria-label", number + " " + name + "の巻を開く");
      volume.setAttribute("aria-haspopup", "dialog");
      volume.style.setProperty("--cover", types[unit.type[0]][1]);
      const plate = element("span", "spine-art");
      plate.setAttribute("aria-hidden", "true");
      const art = element("canvas");
      const model = evolvedModel(unit, stage, renderer.spriteFor(unit));
      renderer.drawStack(art, renderer.spriteFor(model), 0);
      plate.append(art);
      const title = element("span", "spine-title", name);
      const nameBreakAt = CharacterEvolution.nameBreakAt(unit, stage);
      if (nameBreakAt) title.replaceChildren(name.slice(0, nameBreakAt), element("wbr"), name.slice(nameBreakAt));
      volume.append(plate, title);
      volume.addEventListener("click", () => openBook(unit, stage));
      slot.append(volume);
    } else {
      slot.classList.add("empty");
      slot.setAttribute("aria-label", number + " 未入手");
    }
    slot.append(element("span", "slot-number", number.slice(1)));
    return slot;
  }

  const picker = get("district-picker");
  function selectDistrict(index) {
    district = index;
    shelfPage = 0;
    renderShelf();
  }
  picker.addEventListener("change", () => selectDistrict(picker.selectedIndex));
  const indexButtons = districts.map(([name], index) => {
    picker.add(new Option(name, index));
    const item = element("li");
    const button = element("button");
    button.type = "button";
    button.append(element("span", null, name), element("small"));
    button.addEventListener("click", () => selectDistrict(index));
    item.append(button);
    get("guide-districts").append(item);
    return button;
  });

  function renderShelf() {
    ownedForms = new Map(session.state.members.map(id => [id, stageOf(units[id - 1])]));
    const group = shelves[district];
    picker.selectedIndex = district;
    const counts = shelves.map(entries => entries.filter(isRegistered).length);
    indexButtons.forEach((button, i) => {
      if (i === district) button.setAttribute("aria-current", "true");
      else button.removeAttribute("aria-current");
      button.lastElementChild.textContent = counts[i] + "/" + shelves[i].length;
      picker.options[i].text = districts[i][0] + "　" + button.lastElementChild.textContent;
    });
    const visible = group.slice(shelfPage * perShelf, (shelfPage + 1) * perShelf);
    const numberLabel = entry => numberOf(entry.unit, entry.stage);
    const consecutive = visible.every(({unit, stage}, i) =>
      entryNumber(unit, stage) === entryNumber(visible[0].unit, visible[0].stage) + i);
    get("district-range").textContent = consecutive
      ? numberLabel(visible[0]) + "–" + numberLabel(visible.at(-1))
      : "第" + (district + 1) + "地区";
    get("district-name").textContent = districts[district][0];
    get("district-owned").textContent = counts[district] + " / " + group.length + " 冊";
    const rows = [];
    const pages = Math.ceil(group.length / perShelf);
    get("shelf-page").textContent = (shelfPage + 1) + " / " + pages;
    get("shelf-prev").disabled = shelfPage === 0;
    get("shelf-next").disabled = shelfPage + 1 === pages;
    for (let start = 0; start < visible.length; start += perRow) {
      const entries = visible.slice(start, start + perRow);
      const row = element("ol", "shelf");
      row.style.setProperty("--books", perRow);
      row.start = entryNumber(entries[0].unit, entries[0].stage);
      row.setAttribute("aria-label", consecutive ? numberLabel(entries[0]) + " から " + numberLabel(entries.at(-1))
        : districts[district][0] + (start === 0 ? " 上段" : " 下段"));
      row.append(...entries.map(bookSlot));
      rows.push(row);
    }
    get("shelves").replaceChildren(...rows);
  }
  for (const [id, step] of [["shelf-prev", -1], ["shelf-next", 1]]) get(id).addEventListener("click", () => {
    shelfPage += step;
    renderShelf();
  });
  function normalize(text) {
    return text.normalize("NFKC").toLowerCase().replace(/[ァ-ヶ]/g, c => String.fromCharCode(c.charCodeAt(0) - 96));
  }
  const unitByStone = new Map(units.map(unit => [unit.sourceId ?? unit.id, unit]));
  const sites = new Map(), fields = [];
  for (const stage of commandData.stages) {
    if (stage.country === "chiba") {
      for (const key of chibaSites[stage.id].stones) sites.set(key, stage);
    }
    const entry = regionalBattleFields.find(stage);
    if (entry) fields.push({stage, entry, fortName: entry.fortName ?? entry.landmark});
  }
  const collections = {
    roster: {label: "仲間", counter: "冊", hint: "図鑑番号・名前・説明", items: volumes},
    stones: {label: "チバストーン", counter: "個", hint: "石の名前・仲間・入手場所", items: stoneCatalog},
    maps: {label: "マップ", counter: "面", hint: "番号・地名・戦場名", items: fields},
    forts: {label: "敵拠点", counter: "件", hint: "番号・地名・建物名", items: fields},
  };
  const indexState = Object.fromEntries(Object.keys(collections).map(key =>
    [key, {first: 0, query: "", country: "", region: ""}]));
  const search = get("volume-search"), list = get("index-volumes"), options = get("index-options");
  const country = get("field-country"), region = get("field-region"), filters = get("guide-filters");
  const indexPanel = get("volume-index");
  let kind = "roster", matches = [], indexPage = 0, pageSize = 0;
  const hasStone = stone => session.state.stones.includes(stone.id);
  const cleared = stage => savedFront(session.state, stage.country).cleared.includes(stage.id);
  const serial = n => "#" + String(n).padStart(3, "0");

  function updateTotal() {
    const {items, counter, label} = collections[kind];
    indexPanel.setAttribute("aria-label", label + "の索引");
    const test = kind === "roster" ? isRegistered : kind === "stones" ? hasStone : item => cleared(item.stage);
    get("guide-count").textContent = items.filter(test).length;
    get("guide-total").textContent = "/ " + items.length + " " + counter;
  }
  function setRegions() {
    const names = fields.filter(({stage}) => !country.value || stage.country === country.value).map(({stage}) => stage.region);
    region.replaceChildren(new Option("すべて", ""), ...Array.from(new Set(names), name => new Option(name, name)));
  }
  function changeFilters() {
    Object.assign(indexState[kind], {first: 0, query: search.value, country: country.value, region: region.value});
    renderIndex();
  }
  for (const [id, label, values] of [["volume-type", "タイプ", types], ["volume-role", "役割", roles]]) {
    FilterPicker.bind(get(id), label, Object.entries(values).map(([key, [name]]) => [key, name]), changeFilters);
  }
  for (const [name] of districts) get("volume-district").add(new Option(name, name));
  for (const key of Object.keys(regionalFieldIndex)) country.add(new Option(campaignLevels[key].name, key));
  options.addEventListener("change", event => {
    if (event.target === country) setRegions();
    changeFilters();
  });
  search.addEventListener("input", changeFilters);
  get("index-filters").addEventListener("submit", event => event.preventDefault());
  get("filter-open").addEventListener("click", () => {
    filters.append(options);
    filters.showModal();
  });
  filters.addEventListener("close", () => get("index-filters").append(options));
  // 絞り込みを折りたたんだ画面でも、タイプと役割を直接選べるようにする。
  screenListen(window, "keydown", event => {
    if (event.defaultPrevented || event.isComposing || event.repeat || event.ctrlKey || event.altKey || event.metaKey ||
        kind !== "roster" || document.querySelector("dialog:modal") || !get("filter-open").offsetWidth ||
        document.activeElement.matches("input, textarea, select, [contenteditable]")) return;
    const id = {t: "volume-type", r: "volume-role"}[event.key.toLowerCase()];
    if (!id) return;
    event.preventDefault();
    get("filter-open").click();
    get(id).click();
  });

  function renderIndex() {
    const terms = normalize(search.value).trim().split(/\s+/).filter(Boolean);
    function accept(...parts) {
      if (!terms.length) return true;
      const text = normalize(parts.join(" "));
      return terms.every(term => text.includes(term));
    }
    matches = [];
    if (kind === "roster") {
      const type = get("volume-type").value, role = get("volume-role").value, area = get("volume-district").value;
      for (const {unit, stage} of volumes) {
        if (!isRegistered({unit, stage}) || type && !unit.type.includes(type) || role && unit.role !== role || area && unit.district !== area) continue;
        const name = CharacterEvolution.nameAt(unit, stage), number = numberOf(unit, stage);
        if (!accept(number, name, unit.district, unit.region, roles[unit.role][0], ...unit.type.map(code => types[code][0]),
          stage === 0 ? unit.look : CharacterEvolution.lines[unit.id - 1].looks[stage - 1], CharacterEvolution.flavorAt(unit, stage))) continue;
        matches.push({unit, stage, name, number, caption: formNames[stage]});
      }
    } else if (kind === "stones") {
      const owned = get("stone-owned").value;
      for (const stone of stoneCatalog) {
        const found = hasStone(stone), site = sites.get(stone.id), unit = unitByStone.get(stone.id);
        const number = serial(stone.id);
        if (owned && found !== (owned === "yes")) continue;
        if (!accept(number, stone.name, site.name, site.region, ...formNames.map((_, i) => CharacterEvolution.nameAt(unit, i)))) continue;
        matches.push({stone, site, unit, number, name: stone.name, caption: found ? "入手済み" : "未入手"});
      }
    } else {
      for (const location of fields) {
        const {stage, entry, fortName} = location;
        if (country.value && country.value !== stage.country || region.value && region.value !== stage.region) continue;
        const number = serial(stage.number), locked = !cleared(stage);
        const name = kind === "maps" ? entry.name : fortName;
        if (!(locked ? accept(number) : accept(number, stage.name, stage.region, campaignLevels[stage.country].name,
          entry.name, fortName, entry.landmark))) continue;
        matches.push({...location, number, locked, name, caption: stage.name});
      }
    }
    const count = [...options.querySelectorAll("button,select")].filter(node => !node.closest("[hidden]") && node.value).length;
    const locations = kind === "maps" || kind === "forts";
    const title = locations ? "戦区・地方" : "絞り込み";
    get("filter-open").textContent = count ? title + " " + count : title;
    get("filter-area").textContent = locations ? [campaignLevels[country.value]?.name, region.value].filter(Boolean).join("・") : "";
    get("filters-title").textContent = locations ? "戦区・地方区分" : "絞り込み";
    get("volume-found").textContent = matches.length + " " + collections[kind].counter;
    renderIndexPage();
  }

  function indexCard(item) {
    const {unit, stage, number, name, stone, entry} = item;
    const row = element("li");
    if (item.locked) {
      row.className = "unclaimed";
      row.append(element("small", null, number), element("span", null, "未制圧"));
      return row;
    }
    const button = element("button"), thumb = element("canvas");
    thumb.setAttribute("aria-hidden", "true");
    button.type = "button";
    button.dataset.number = number;
    button.setAttribute("aria-haspopup", "dialog");
    if (stone) {
      thumb.width = thumb.height = 96;
      ChibaStones.draw(thumb, stone.id, 0, 1.22);
      button.classList.toggle("unfound", !hasStone(stone));
      button.addEventListener("click", () => openEntry(item, button));
    } else if (entry) {
      GuideFields.thumbnail(thumb, entry, kind === "forts").catch(() => { thumb.classList.add("missing"); });
      button.addEventListener("click", () => openEntry(item, button));
    } else {
      paintBookPortrait(thumb, unit.id, stage);
      button.dataset.unit = unit.id;
      button.dataset.stage = stage;
      button.addEventListener("click", () => openBook(unit, stage));
    }
    button.append(thumb, element("small", null, number), element("strong", null, name), element("span", null, item.caption));
    row.append(button);
    return row;
  }
  function renderIndexPage(resize = false) {
    if (indexPanel.hidden) return;
    const grid = getComputedStyle(list);
    const columns = grid.gridTemplateColumns.split(" ").length;
    const gap = parseFloat(grid.rowGap);
    const rows = Math.floor((list.getBoundingClientRect().height + gap) / (parseFloat(grid.gridAutoRows) + gap));
    const size = columns * Math.max(1, rows);
    if (resize && size === pageSize) return;
    const state = indexState[kind];
    const focused = list.contains(document.activeElement) ? document.activeElement : null;
    const anchor = opener ?? focused;
    if (resize && anchor) {
      const position = matches.findIndex(item => item.number === anchor.dataset.number);
      if (position >= 0) state.first = position;
    }
    pageSize = size;
    const pages = Math.max(1, Math.ceil(matches.length / pageSize));
    indexPage = Math.min(pages - 1, Math.floor(state.first / pageSize));
    get("index-page").textContent = (indexPage + 1) + " / " + pages;
    get("index-prev").disabled = indexPage === 0;
    get("index-next").disabled = indexPage + 1 === pages;
    const start = indexPage * pageSize;
    list.replaceChildren(...matches.slice(start, start + pageSize).map(indexCard));
    if (!matches.length) list.append(element("li", "empty-index", "条件に合う項目はありません。"));
    if (focused) list.querySelector(`[data-number="${focused.dataset.number}"]`)?.focus({preventScroll: true});
  }
  for (const [id, step] of [["index-prev", -1], ["index-next", 1]]) get(id).addEventListener("click", () => {
    indexState[kind].first = (indexPage + step) * pageSize;
    renderIndexPage();
  });
  new ResizeObserver(() => renderIndexPage(true)).observe(list);

  function route() {
    const hash = location.hash.slice(1);
    const index = Object.hasOwn(collections, hash);
    kind = index ? hash : "roster";
    const allies = kind === "roster";
    get("main").dataset.kind = kind;
    get("main").toggleAttribute("data-index", index);
    indexPanel.hidden = !index;
    get("library").hidden = index;
    get("guide-shelf").hidden = get("guide-index").hidden = !allies;
    if (allies) get("guide-allies").href = index ? "#roster" : "#shelf";
    for (const link of document.querySelectorAll(".guide-toolbar a")) {
      if (link.hash === (index ? "#" + kind : "#shelf")) link.setAttribute("aria-current", "page");
      else link.removeAttribute("aria-current");
    }
    updateTotal();
    if (index) {
      const state = indexState[kind];
      search.value = state.query;
      search.placeholder = collections[kind].hint;
      get("volume-type").hidden = get("volume-role").hidden = get("volume-district").parentElement.hidden = !allies;
      get("stone-owned").parentElement.hidden = kind !== "stones";
      country.parentElement.hidden = region.parentElement.hidden = allies || kind === "stones";
      country.value = state.country;
      setRegions();
      region.value = state.region;
      renderIndex();
    }
    if (["#matchups", "#design"].includes(location.hash)) {
      const rolesOpen = location.hash === "#design";
      history.replaceState(history.state, "", location.href.split("#")[0] + "#shelf");
      get("guide-matchups").focus({preventScroll: true});
      TypeGuide.open(rolesOpen);
    }
  }
  screenListen(window, "hashchange", async () => {
    if (filters.open) filters.close();
    if (zoom.open) closeZoom();
    if (book.open) await returnBook();
    if (screenLife.signal.aborted) return;
    route();
  });

  const zoom = get("guide-zoom"), paired = get("paired-field"), details = get("guide-details");
  const plate = book.querySelector(".plate-art"), status = get("field-status");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let itemOpen = null, fieldView = null, frame = -1;
  function setupSpread(category) {
    const ally = category === "roster", stone = category === "stones";
    book.dataset.kind = category;
    book.classList.remove("unfound", "from-spine");
    for (const node of book.querySelectorAll(".motion-switch,.entry-facts,.book-abilities,.forms")) node.hidden = !ally;
    get("book-flavor").hidden = stone;
    rotateButton.hidden = category === "maps";
    rotateButton.disabled = category === "forts" && !fieldView;
    get("book-zoom").hidden = category !== "maps";
    details.hidden = ally;
    paired.hidden = ally || stone;
    canvas.hidden = false;
    status.hidden = true;
    book.querySelector(".record").scrollTop = 0;
  }
  function facts(rows) {
    const table = element("dl", "guide-facts");
    for (const [label, value] of rows) table.append(element("dt", null, label), element("dd", null, value));
    details.replaceChildren(table);
  }
  function showStone({stone, site, unit, number}) {
    setupSpread("stones");
    book.classList.toggle("unfound", !hasStone(stone));
    get("plate-district").textContent = "チバストーン";
    get("plate-number").textContent = number;
    get("book-stage").textContent = hasStone(stone) ? "入手済み" : "未入手";
    get("book-name").textContent = stone.name;
    canvas.setAttribute("aria-label", stone.name + "の立体モデル");
    canvas.width = canvas.height = 320;
    ChibaStones.draw(canvas, stone.id, angle, 1.17);
    facts([["入手場所", "千葉戦区 ／ " + site.name], ["語源", stone.origin],
      ["色", [stone.base, stone.accent, stone.clarity].join("・")], ["カット", stone.cut], ["紋章", stone.seal]]);
    const recruited = session.state.members.includes(unit.id);
    const forms = element("div", "stone-line");
    forms.classList.toggle("unrecruited", !recruited);
    formNames.forEach((_, i) => {
      const form = element("div"), portrait = element("canvas");
      paintBookPortrait(portrait, unit.id, i);
      form.append(portrait, recruited ? CharacterEvolution.nameAt(unit, i) : "？？？");
      forms.append(form);
    });
    details.append(element("h3", null, "対応する仲間"), forms);
  }
  function showField(fort) {
    const {stage, entry, number, fortName} = itemOpen;
    setupSpread(fort ? "forts" : "maps");
    const {definition, field} = fieldView ?? {};
    const name = fort ? fortName : entry.name;
    get("plate-district").textContent = fort ? "敵拠点" : "マップ";
    get("plate-number").textContent = number;
    get("book-stage").textContent = [campaignLevels[stage.country].name, stage.region, stage.name].join(" ／ ");
    get("book-name").textContent = name;
    get("book-flavor").textContent = fort ? entry.fortDescription : definition?.description ?? "";
    canvas.setAttribute("aria-label", name);
    paired.textContent = fort ? "マップを見る" : "敵拠点を見る";
    paired.disabled = get("book-zoom").disabled = !field;
    details.replaceChildren();
    if (!field) {
      canvas.hidden = true;
      status.hidden = false;
      status.textContent = "読み込み中…";
      return;
    }
    facts(fort ? [["マップ", entry.name]] : [["取材地", definition.site], ["敵拠点", fortName]]);
    if (fort) fieldView.drawFort(canvas, angle, fortSeconds);
    else GuideFields.panorama(canvas, field, reduced.matches ? null : 0);
    frame = fort ? elapsed : -1;
    syncAnimation();
  }
  async function openEntry(item, button) {
    if (document.querySelector("dialog:modal")) return;
    itemOpen = item;
    fieldView = selected = clips = null;
    angle = elapsed = fortSeconds = 0;
    frame = -1;
    rotating = !reduced.matches;
    rotateButton.setAttribute("aria-pressed", String(rotating));
    opener = button;
    if (item.stone) showStone(item);
    else showField(kind === "forts");
    get("cover-title").textContent = item.name;
    const source = button.querySelector("canvas");
    const cover = element("canvas");
    cover.id = "cover-portrait";
    get("cover-portrait").replaceWith(cover);
    if (item.stone) {
      cover.width = source.width;
      cover.height = source.height;
      cover.getContext("2d").drawImage(source, 0, 0);
    } else GuideFields.thumbnail(cover, item.entry, kind === "forts").catch(() => { cover.hidden = true; });
    book.style.setProperty("--cover", {stones: "#325873", maps: "#24665c", forts: "#804837"}[kind]);
    revealBook();
    syncAnimation();
    if (item.entry) {
      try {
        const view = await GuideFields.load(item.entry);
        if (screenLife.signal.aborted || !book.open || itemOpen !== item) return;
        fieldView = view;
        showField(kind === "forts");
      } catch (error) {
        if (screenLife.signal.aborted || !book.open || itemOpen !== item) return;
        console.error(error);
        status.hidden = false;
        status.textContent = "読み込めませんでした。もう一度開いてください。";
      }
    }
  }
  paired.addEventListener("click", () => showField(book.dataset.kind === "maps"));
  get("book-zoom").addEventListener("click", () => {
    get("zoom-title").textContent = get("book-name").textContent;
    zoom.append(canvas);
    zoom.showModal();
  });
  function closeZoom() {
    plate.prepend(canvas);
    if (zoom.open) zoom.close();
  }
  zoom.addEventListener("close", closeZoom);
  function restoreOpener() {
    if (!opener || opener.isConnected) return opener;
    return opener.dataset.number ? list.querySelector(`button[data-number="${opener.dataset.number}"]`)
      : volumeButton(opener.dataset.unit, opener.dataset.stage);
  }

  function drawModel() {
    const degree = Math.round(angle) % 360;
    const time = elapsed * renderer.motionFps / 1000;
    if (motion === "attack") {
      const subframe = Math.floor(time * 6) % (attackTiming.frames * 6);
      if (drawnFrame === subframe && drawnAngle === degree) return;
      const sprite = clips.idle[0];
      const x = Math.max(58, sprite.frameHalf + 26), y = sprite.floor + 28;
      canvas.width = x * 2 + 1;
      canvas.height = y + Math.max(36, sprite.frameHeight - sprite.floor + 12);
      assignedAttacks.paint(canvas.getContext("2d"), selected, form, degree, x, y, subframe / 6, attackTiming);
      drawnFrame = subframe;
      drawnAngle = degree;
      return;
    }
    const frames = clips[motion];
    const frame = frames[Math.floor(time) % frames.length];
    if (frame !== drawnFrame || degree !== drawnAngle) {
      renderer.drawStack(canvas, frame, degree);
      drawnFrame = frame;
      drawnAngle = degree;
    }
  }
  function animate(now) {
    const delta = lastTime ? now - lastTime : 0;
    lastTime = now;
    elapsed += delta;
    if (selected) {
      if (rotating) angle = (angle + Math.min(delta, 100) * .034) % 360;
      drawModel();
    } else if (itemOpen?.stone || book.dataset.kind === "forts") {
      if (elapsed - frame >= 33) {
        const step = Math.min(elapsed - frame, 100);
        angle = (angle + step * .034) % 360;
        fortSeconds += step / 1000;
        frame = elapsed;
        if (itemOpen.stone) ChibaStones.draw(canvas, itemOpen.stone.id, angle, 1.17);
        else fieldView.drawFort(canvas, angle, fortSeconds);
      }
    } else if (fieldView && frame !== Math.floor(elapsed * .012)) {
      frame = Math.floor(elapsed * .012);
      GuideFields.panorama(canvas, fieldView.field, frame / 12);
    }
    tick = requestAnimationFrame(animate);
  }
  function syncAnimation() {
    const moving = clips ? rotating || motion !== "idle" : itemOpen?.stone ? rotating
      : fieldView && (book.dataset.kind === "forts" ? rotating : fieldView.field.hasMotion && !reduced.matches);
    if (book.open && !document.hidden && moving) {
      if (!tick) {
        lastTime = 0;
        tick = requestAnimationFrame(animate);
      }
    } else {
      cancelAnimationFrame(tick);
      tick = 0;
    }
  }

  const formButtons = formNames.map((label, index) => {
    const button = element("button");
    button.type = "button";
    button.append(element("span", null, label), element("small"));
    button.addEventListener("click", () => showForm(index));
    get("book-forms").append(button);
    return button;
  });

  function showForm(index) {
    const reached = stageOf(selected);
    if (index > reached) return;
    const line = CharacterEvolution.lines[selected.id - 1];
    const name = CharacterEvolution.nameAt(selected, index);
    get("book-stage").textContent = formNames[index] + "　／　育成 Lv." + levelOf(selected);
    get("book-name").textContent = name;
    get("plate-number").textContent = numberOf(selected, index);
    get("book-flavor").textContent = CharacterEvolution.flavorAt(selected, index);
    canvas.setAttribute("aria-label", name + "の立体モデル");
    formButtons.forEach((button, i) => {
      button.disabled = i > reached;
      button.setAttribute("aria-pressed", String(i === index));
      button.lastElementChild.textContent = numberOf(selected, i) + " · Lv." + (i ? line.levels[i - 1] : 1);
    });
    if (form !== index) {
      form = index;
      const keys = renderer.attackCycles[selected.role][1];
      attackTiming = {frames: keys.length, impactFrames: keys.flatMap((key,i) => key[3] === 1 ? [i] : [])};
      clips = renderer.bakeClips(evolvedModel(selected, index, renderer.spriteFor(selected)));
      drawnFrame = null;
      elapsed = 0;
      drawModel();
    }
    syncAnimation();
  }

  function volumeButton(id, stage) {
    const list = get("library").hidden ? get("index-volumes") : get("shelves");
    return list.querySelector(`button[data-unit="${id}"][data-stage="${stage}"]`);
  }
  function visibleRect(node) {
    const rect = node?.getBoundingClientRect();
    return rect?.width && rect.height && rect.right > 0 && rect.left < innerWidth && rect.bottom > 0 && rect.top < innerHeight
      ? rect : null;
  }
  function prepareJacket(unit, stage, name) {
    const fromSpine = opener?.matches(".volume") && visibleRect(opener) && !matchMedia("(prefers-reduced-motion: reduce)").matches;
    book.classList.toggle("from-spine", Boolean(fromSpine));
    if (!fromSpine) return;
    jacketSpine.replaceChildren(...Array.from(opener.children, child => child.cloneNode(true)));
    jacketSpine.querySelector("canvas").getContext("2d").drawImage(opener.querySelector("canvas"), 0, 0);
    get("jacket-title").textContent = name;
    paintBookPortrait(get("jacket-portrait"), unit.id, stage);
  }
  function alignWithShelf() {
    opener = restoreOpener();
    opener?.classList.add("in-hand");
    const anchor = opener?.matches(".volume") ? opener : opener?.querySelector("canvas");
    const source = visibleRect(anchor);
    if (!source) {
      book.style.removeProperty("--book-origin");
      return;
    }
    const target = book.getBoundingClientRect();
    // 見開きの右半分にある閉じた本を、選んだ背表紙または索引の絵に合わせる。
    const dx = source.left + source.width / 2 - (target.left + target.width * .75);
    const dy = source.top + source.height / 2 - (target.top + target.height / 2);
    const fromSpine = book.classList.contains("from-spine");
    const thickness = Math.max(source.width, target.width * .08);
    const scaleX = source.width / (fromSpine ? thickness : target.width / 2);
    const scaleY = source.height / target.height;
    if (fromSpine) {
      book.style.setProperty("--jacket-thickness", thickness + "px");
      book.style.setProperty("--spine-width", source.width + "px");
      book.style.setProperty("--spine-height", source.height + "px");
      book.style.setProperty("--spine-face-scale", `scale(${1 / scaleX}, ${1 / scaleY})`);
      book.style.setProperty("--spine-lift", `translate(${dx * .83}px, ${dy * .88 - 26}px) scale(${scaleX * 1.22}, ${scaleY * 1.22})`);
    }
    book.style.setProperty("--book-origin", `translate(${dx}px, ${dy}px) scale(${scaleX}, ${scaleY})`);
  }
  function coverSwingTime(animation) {
    if (!animation) return 0;
    // 2番目のキーフレームまでは表紙を閉じた角度のまま保つ。
    return animation.effect.getKeyframes()[1].computedOffset * animation.effect.getTiming().duration;
  }
  function revealBook() {
    returning = null;
    spread.inert = false;
    get("close-book").textContent = get("library").hidden ? "索引に戻る" : "本棚に戻る";
    book.showModal();
    alignWithShelf();
    const cover = leaf.getAnimations().find(a => coverAnimations.includes(a.animationName));
    clearTimeout(bookSoundTimer);
    bookSoundTimer = setTimeout(() => radio.play("bookOpen"), coverSwingTime(cover));
  }
  function returnBook(event) {
    event?.preventDefault();
    if (!book.open || returning) return returning;
    alignWithShelf();
    const animations = book.getAnimations({subtree: true}).filter(a => bookAnimations.has(a.animationName));
    clearTimeout(bookSoundTimer);
    radio.stop("cue");
    const cover = animations.find(a => coverAnimations.includes(a.animationName));
    // 表紙が閉じ切る瞬間に録音の打音を合わせる。
    const untilContact = cover ? cover.currentTime - coverSwingTime(cover) : 0;
    if (!cover || untilContact > 0) bookSoundTimer = setTimeout(() => radio.play("bookClose"), Math.max(0, untilContact - 114));
    if (!animations.some(a => a.currentTime > 0)) {
      book.close();
      return;
    }
    spread.inert = true;
    for (const animation of animations) animation.reverse();
    const finished = Promise.allSettled(animations.map(a => a.finished)).then(() => {
      if (returning === finished) book.close();
    });
    returning = finished;
    return finished;
  }
  function openBook(unit, stage) {
    if (document.querySelector("dialog:modal") || !isRegistered({unit, stage})) return;
    setupSpread("roster");
    itemOpen = fieldView = null;
    selected = unit;
    form = -1;
    motion = "idle";
    rotating = true;
    angle = 334;
    for (const button of motionButtons) button.setAttribute("aria-pressed", String(button.dataset.motion === motion));
    rotateButton.setAttribute("aria-pressed", "true");
    get("plate-district").textContent = unit.district;
    get("book-role").textContent = roles[unit.role][0];
    book.querySelector(".book-abilities").open = false;
    const ratings = roles[unit.role][1];
    get("book-attributes").replaceChildren(...metrics.map((label, index) => {
      const row = element("div");
      const value = element("dd");
      value.append(TypeGuide.abilityMeter(index, ratings[index]));
      row.append(element("dt", null, label), value);
      return row;
    }));
    const effects = typeCodes.map(code => [types[code][0], multiplier(code, unit.type)])
      .filter(([, value]) => value !== 1).sort((a, b) => b[1] - a[1]);
    get("book-defense").textContent = "受けるダメージ　" + effects.map(([label, value]) => label + " ×" + value).join("、");
    get("book-types").replaceChildren(...unit.type.map(code => {
      const [label, ink, tint] = types[code];
      const type = element("span", null, label);
      type.style.color = ink;
      type.style.background = tint;
      return type;
    }));
    showForm(stage);
    opener = volumeButton(unit.id, stage);
    const name = CharacterEvolution.nameAt(unit, stage);
    get("cover-title").textContent = name;
    get("cover-portrait").hidden = false;
    paintBookPortrait(get("cover-portrait"), unit.id, stage);
    book.style.setProperty("--cover", types[unit.type[0]][1]);
    prepareJacket(unit, stage, name);
    revealBook();
    syncAnimation();
  }
  for (const button of motionButtons) button.addEventListener("click", () => {
    motion = button.dataset.motion;
    elapsed = 0;
    lastTime = 0;
    for (const item of motionButtons) item.setAttribute("aria-pressed", String(item === button));
    drawModel();
    syncAnimation();
  });
  rotateButton.addEventListener("click", () => {
    rotating = !rotating;
    rotateButton.setAttribute("aria-pressed", String(rotating));
    syncAnimation();
  });
  get("close-book").form.addEventListener("submit", returnBook);
  book.addEventListener("cancel", returnBook);
  book.addEventListener("close", () => {
    if (book.open) return;
    opener?.classList.remove("in-hand");
    const returnTo = restoreOpener();
    (returnTo ?? document.querySelector(".guide-tabs [aria-current]")).focus({preventScroll: true});
    opener = null;
    returning = null;
    spread.inert = false;
    clips = drawnFrame = selected = itemOpen = fieldView = null;
    syncAnimation();
  });
  screenListen(document, "visibilitychange", syncAnimation);
  screenListen(reduced, "change", () => {
    if (reduced.matches && itemOpen) {
      rotating = false;
      rotateButton.setAttribute("aria-pressed", "false");
    }
    syncAnimation();
  });

  function refreshProgress() {
    renderShelf();
    route();
    if (book.open && itemOpen?.stone) showStone(itemOpen);
    if (book.open && itemOpen?.entry && !cleared(itemOpen.stage)) {
      closeZoom();
      returnBook();
    }
    if (book.open && selected) {
      if (session.state.members.includes(selected.id)) {
        showForm(Math.min(form, stageOf(selected)));
        alignWithShelf();
      } else returnBook();
    }
    CommandShell.refresh();
  }
  function syncProgress() {
    if (session.sync()) refreshProgress();
  }
  screenListen(window, "focus", syncProgress);
  screenListen(window, "storage", syncProgress);
  const requested = session.state.members.includes(requestedId) ? units[requestedId - 1] : null;
  const requestedForm = requested ? (params.has("form") ? Number(params.get("form")) : stageOf(requested)) : 0;
  if (requested) {
    district = districts.findIndex(([name]) => name === requested.district);
    const index = shelves[district].findIndex(entry => entry.unit === requested && entry.stage === requestedForm);
    if (index >= 0) shelfPage = Math.floor(index / perShelf);
  }
  CommandShell.bind(session, {radio, onSettingsChange: refreshProgress});
  renderShelf();
  route();
  if (kind === "roster" && requested && Number.isInteger(requestedForm) && requestedForm >= 0 && requestedForm <= 2) openBook(requested, requestedForm);
})();

});
