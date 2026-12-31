GameApp.register("game/supply.html", {"title":"打鍵戦線｜補給要請","styles":[{"href":"game/supply-stage.css?v=55aa97d31f37"},{"href":"game/command-shell.css?v=73562b1c4e7e"},{"href":"game/players.css?v=85fbd2d5bc4d"},{"href":"game/keyboard.css?v=b2c2d7788fb1"},{"href":"game/formation.css?v=57482307cda7"},{"href":"game/supply-hq.css?v=45db8fe7433c"},{"href":"game/supply.css?v=b5b627cb9000"}],"attributes":[],"html":"\n<header class=\"mast\" data-screen=\"supply\"></header>\n<main id=\"main\" class=\"shell supply\">\n  <div class=\"supply-nav\"><a id=\"back-hq\" aria-keyshortcuts=\"Escape\" href=\"../index.html\">← 作戦本部へ</a><span>補給要請</span></div>\n  <div class=\"order\">\n  <section id=\"stage\" aria-label=\"空挺補給\">\n  <canvas id=\"world\" width=\"640\" height=\"360\" aria-hidden=\"true\"></canvas>\n  <button class=\"button\" id=\"skip\" aria-keyshortcuts=\"G\" hidden=\"\">スキップ</button>\n  <section id=\"intro\">\n    <b class=\"theatre\"><span></span>補給任務 <i>/</i> 黄昏の飛行場</b>\n    <h1>空挺補給</h1>\n    <p>日没前、最後の輸送便が到着する。</p>\n  </section>\n  <div id=\"message\" aria-live=\"polite\"></div>\n  <div id=\"grid\" hidden=\"\"></div>\n  <button class=\"button primary\" id=\"action\" aria-keyshortcuts=\"S\" hidden=\"\"></button>\n  <div id=\"whiteout\" aria-hidden=\"true\"></div>\n  </section>\n  <section class=\"order-panel\" aria-labelledby=\"order-title\">\n    <div class=\"order-head\"><h2 id=\"order-title\"><i class=\"section-mark\"></i>補給要請</h2>\n      <span class=\"tickets\">軍票 <output data-tickets=\"\"></output> 枚</span>\n    </div>\n    <div class=\"chances\">\n      <h3>通常枠の提供割合</h3>\n      <div id=\"odds\"></div>\n      <div id=\"distribution\" aria-hidden=\"true\"></div>\n    </div>\n    <div id=\"dock\">\n      <button class=\"button\" id=\"one\" aria-keyshortcuts=\"S\" data-key-start=\"\">単発補給 <span>軍票 <b>1</b> 枚</span></button>\n      <button class=\"button primary\" id=\"ten\" aria-keyshortcuts=\"T\">10連補給 <span>軍票 <b>10</b> 枚</span></button>\n    </div>\n    <div class=\"in-flight\" role=\"status\">補給任務を遂行中</div>\n    <p class=\"guarantee\">10連補給は最後の1枠が<strong>特級確定</strong></p>\n    <section class=\"manual-use\" aria-labelledby=\"manual-title\">\n      <div class=\"order-head\"><h2 id=\"manual-title\"><i class=\"section-mark\"></i>戦訓教範を使用</h2></div>\n      <p id=\"manual-effect\"></p>\n      <button class=\"button\" id=\"manual\" aria-keyshortcuts=\"M\" aria-haspopup=\"dialog\" aria-describedby=\"manual-effect\">\n        戦訓教範 <span><b id=\"manual-count\">0</b>個</span>\n      </button>\n    </section>\n  </section>\n  </div>\n  <section class=\"manifest-panel\" aria-labelledby=\"manifest-heading\">\n    <div class=\"order-head\"><h2 id=\"manifest-heading\"><i class=\"section-mark\"></i>補給物資一覧</h2>\n      <span>物資を選ぶと効果と提供割合を表示</span>\n    </div>\n    <div id=\"cargo-list\"></div>\n  </section>\n  <p id=\"supply-status\" role=\"status\"></p>\n</main>\n\n\n\n\n\n\n\n\n<template id=\"campaign-screen\" data-players=\"supply\"></template>\n\n\n"}, function* (screenLife) {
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
const TwilightAudio=(()=>{
  const ctx=screenLife.audioContext();
  const master=ctx.createGain();
  master.gain.value=0;
  const limiter=ctx.createDynamicsCompressor();
  limiter.threshold.value=-13;
  limiter.ratio.value=5;
  limiter.knee.value=10;
  limiter.attack.value=.003;
  limiter.release.value=.16;
  master.connect(limiter).connect(ctx.destination);
  const samples={},voices=new Set();
  const mix={request:"e",plane:"e",canvas:"a",land:"b",open:"e",rise:"e",r:"a",sr:"a",ssr:"a",summary:"a"};
  // Trim sustained sounds separately from the short, high-peak impacts.
  const trim={
    b:{land:.82,open:.75,r:1.62,sr:1.42,ssr:1.36},
    c:{land:.78,open:.87,ssr:.82},
    d:{plane:.68,land:1.32,open:1.13,r:1.16,sr:1.13,ssr:.92},
    e:{plane:1.15,canvas:1.22,land:1.56,r:1.84,sr:1.58,ssr:1.47}
  };
  for(const [key,data] of Object.entries(supplySamples)){
    const bytes=Uint8Array.from(atob(data),s=>s.charCodeAt(0));
    ctx.decodeAudioData(bytes.buffer).then(buffer=>samples[key]=buffer);
  }
  function stopAll(){
    const now=ctx.currentTime;
    for(const voice of voices){
      const {source,amp}=voice;
      voices.delete(voice);
      amp.gain.cancelScheduledValues(now);
      amp.gain.setTargetAtTime(0,now,.006);
      source.stop(now+.03);
    }
  }
  // The MP3 encoder adds 1105 samples at the original sample rate.
  function hit(bank,name,level,delay=0,pan=0,rate=1){
    const buffer=samples[bank==="a"?name:bank+"_"+name];
    if(!buffer)return;
    const source=ctx.createBufferSource(),amp=ctx.createGain(),pos=ctx.createStereoPanner();
    const start=ctx.currentTime+delay;
    source.buffer=buffer;
    source.playbackRate.value=rate;
    amp.gain.value=level*(trim[bank]?.[name]??1);
    pos.pan.value=pan;
    if(name==="plane"){
      pos.pan.setValueAtTime(bank==="e"?-.2:pan,start);
      pos.pan.linearRampToValueAtTime(bank==="e"?.04:.16,start+1.32);
      pos.pan.linearRampToValueAtTime(bank==="e"?.6:.86,start+1.73);
    }
    source.connect(amp).connect(pos).connect(master);
    const voice={source,amp};
    voices.add(voice);
    source.onended=()=>voices.delete(voice);
    source.start(start,1105/(bank==="a"&&name!=="open"?32000:44100));
  }
  function playRequest(){hit(mix.request,"button",.72)}
  function playFlyover(){
    const bank=mix.plane;
    hit(bank,"plane",.64,0,-.43);
  }
  function playStickDrop(i){
    const bank=mix.canvas;
    if(bank==="a"&&(i==null||i===7))hit(bank,"wind",.19,.05);
    if(i==null)hit(bank,"canvas",.66,.085);
    else hit(bank,"canvas",i%5===2?.41:.18,0,(i%5-2)*.31,.92+(i*7%10)*.045);
  }
  function playDropLand(i){
    const bank=mix.land;
    if(i==null)hit(bank,"land",1.1);
    else{
      const near=i>=5;
      hit(bank,"land",[.28,.19,.59,.29,.23][i%5]*(near?1:.79),0,(i%5-2)*.29,
        (near?.86:1.08)+[.12,.24,0,.08,.19][i%5]);
    }
  }
  function note(name,semitones,level,delay=0,pan=0){
    const root=2;
    const base={wood:0,harp:0,bell:13,brass:5,horn:5}[name];
    hit("a",name,level,delay,pan,2**((root+semitones-base)/12));
  }
  function playLid(tier,timing){
    playOpen();
    if(tier==="ssr")playRise(timing);
  }
  function playOpen(){
    const {bands,end}=TwilightModels.unpack;
    // The 723 ms cue spans the first strap release through the last plank.
    hit(mix.open,"open",.72,bands,0,.723/(end-bands));
  }
  function playRise({thinStart,broadStart,spreadStart,whiteStart}){
    const bank=mix.rise;
    if(bank!=="a"){
      hit(bank,"rise",.56,thinStart);
      return;
    }
    hit(bank,"rise",.39,thinStart,0,1.18/(whiteStart+.12-thinStart));
    hit(bank,"bloom",.24,thinStart,.08,.94);
    hit(bank,"push",.42,broadStart,0,.74);
    hit(bank,"shimmer",.56,spreadStart,-.25,1.15);
    for(const [offset,pitch,pan] of [[0,7,-.44],[.22,12,.44],[.39,19,-.27],[.54,24,.26]]){
      note("harp",pitch,.32,spreadStart+offset-.13,pan);
    }
  }
  function playReveal(tier,index){
    const bank=mix[tier];
    if(bank!=="a"){
      hit(bank,tier,.79);
      return;
    }
    const side=index%2?-1:1;
    if(tier==="r"){
      note("wood",-12,.49);
      note("harp",index%3===1?7:0,.68,.042,.15*side);
      return;
    }
    if(tier==="sr"){
      note("wood",-5,.41);
      note("harp",0,.58,0,-.32*side);
      note("harp",7,.57,.069,.32*side);
      note("bell",12,.47,.138);
      return;
    }
    hit(bank,"land",.37,0,0,.8);
    note("brass",-5,.32,0,-.24);
    note("brass",0,.25,.14,.24);
    note("horn",0,.33,.29,-.12);
    note("horn",7,.16,.29,.15);
    [0,7,12,16,19].forEach((pitch,i)=>note("harp",pitch,.49,.055+i*.065,(i-2)*.24));
    note("bell",12,.39,.31);
    note("bell",19,.24,.52,.32);
  }
  function playSummary(){
    const bank=mix.summary;
    hit(bank,"button",.56);
    if(bank!=="a")return;
    note("wood",-5,.29);
    note("wood",0,.36,.088);
  }

  screenLife.signal.addEventListener("abort",()=>{stopAll();limiter.disconnect()});
  return {setVolume(value){master.gain.value=value*1.36},stopAll,playRequest,playFlyover,playStickDrop,playDropLand,playLid,playReveal,playSummary};
})();

;
const supplySession=openCampaign(commandData.starters);
const supplyRadio=fieldRadio(supplySession.state.volume);
const supplyCounts=new Map();
const supplyPanel=CommandShell.bind(supplySession,{radio:supplyRadio,onSettingsChange:refreshSupply});
function refreshSupply(){
  const state=supplySession.state;
  CommandShell.refresh();
  TwilightAudio.setVolume(state.volume);
  document.getElementById("back-hq").href=supplySession.href("../index.html");
  document.getElementById("one").disabled=state.tickets<1;
  document.getElementById("ten").disabled=state.tickets<10;
  const manuals=state.inventory.tactical_manual??0;
  const gain=exerciseRewardXp(state,5);
  document.getElementById("manual-count").textContent=manuals.toLocaleString("ja-JP");
  document.getElementById("manual-effect").textContent=gain
    ? gain.toLocaleString("ja-JP")+" XPを即時獲得"
    : state.experience>=maxCampaignExperience?"XPが上限に達しています":"拠点を制圧すると使用できます";
  document.getElementById("manual").disabled=!manuals||!gain;
  document.getElementById("supply-status").textContent=state.tickets?"":"軍票は拠点戦や日替わり演習で勝利すると手に入ります。";
  for(const [id,count] of supplyCounts)count.textContent="×"+(state.inventory[id]||0);
}
screenListen(window,"storage",()=>{if(supplySession.sync())refreshSupply()});
(()=>{
  const get=id=>document.getElementById(id);
  function manualControls(){
    const state=supplySession.state;
    const owned=state.inventory.tactical_manual??0;
    const unit=exerciseRewardXp(state,5);
    const room=maxCampaignExperience-state.experience;
    const limit=unit?Math.min(owned,Math.ceil(room/unit)):0;
    const panel=document.createElement("div");
    panel.className="manual-controls";
    if(!limit){
      panel.textContent=!owned?"戦訓教範を所持していません。":get("manual-effect").textContent;
      return panel;
    }
    panel.innerHTML=`<div class="manual-row"><label for="manual-qty">使用数</label><span>所持 ${owned.toLocaleString("ja-JP")}個</span></div>
      <div class="manual-step">
        <button type="button" class="button" aria-label="1個減らす" aria-keyshortcuts="F">−</button>
        <input type="number" id="manual-qty" min="1" max="${limit}" value="1" step="1" inputmode="numeric" required>
        <button type="button" class="button" aria-label="1個増やす" aria-keyshortcuts="J">＋</button>
      </div>
      <p class="manual-total" aria-live="polite"></p>
      <div class="manual-actions">
        <button type="button" class="button" aria-keyshortcuts="X">全部使う</button>
        <button type="button" class="button primary" aria-keyshortcuts="S"></button>
      </div>`;
    const qty=panel.querySelector("input");
    const [less,more,all,use]=panel.querySelectorAll("button");
    const total=panel.querySelector(".manual-total");
    const xp=n=>Math.min(room,unit*n);
    const format=n=>n.toLocaleString("ja-JP");
    function update(){
      const n=qty.valueAsNumber;
      const valid=qty.validity.valid;
      less.disabled=limit===1||n<=1;
      more.disabled=limit===1||n>=limit;
      use.disabled=!valid;
      use.textContent=valid?format(n)+"個使う":"使う";
      total.textContent=valid?"獲得XP　+"+format(xp(n)):"1〜"+format(limit)+"個で指定してください。";
    }
    function step(delta){
      qty.value=Math.min(limit,Math.max(1,Math.trunc(qty.valueAsNumber||0)+delta));
      update();
    }
    function consume(n){
      if(!Number.isInteger(n)||n<1||n>limit)return;
      get("hq-dialog").close();
      if(supplySession.sync()||state.inventory.tactical_manual<n){
        refreshSupply();
        get("supply-status").textContent="所持数や進行状況が変わりました。もう一度選択してください。";
        return;
      }
      state.inventory.tactical_manual-=n;
      state.experience+=xp(n);
      supplySession.save();
      refreshSupply();
      get("supply-status").textContent="戦訓教範を"+format(n)+"個使用　+"+format(xp(n))+" XP";
      supplyRadio.play("word");
    }
    qty.oninput=update;
    less.onclick=()=>step(-1);
    more.onclick=()=>step(1);
    all.onclick=()=>consume(limit);
    use.onclick=()=>consume(qty.valueAsNumber);
    const hint=document.createElement("p");
    hint.textContent="全部使うと "+format(limit)+"個で +"+format(xp(limit))+" XP"+
      (limit<owned?"（上限に達するため、残り"+format(owned-limit)+"個は保持）":"");
    panel.append(hint);
    update();
    return panel;
  }
  const {ITEMS,RARITY_ORDER,RARITY_META}=Supplies;
  const total=ITEMS.reduce((sum,item)=>sum+item.weight,0);
  const special=ITEMS.filter(item=>item.rarity==="ssr").reduce((sum,item)=>sum+item.weight,0);
  for(const tier of RARITY_ORDER){
    const {tint,label,rate}=RARITY_META[tier];
    const stat=document.createElement("span");
    stat.style.color=tint;
    stat.innerHTML=label+" <b>"+rate+"%</b>";
    get("odds").append(stat);
    const bar=document.createElement("i");
    bar.style.background=tint;
    bar.style.flex=rate;
    get("distribution").append(bar);
  }
  for(const item of ITEMS){
    const button=document.createElement("button");
    button.style.setProperty("--grade",RARITY_META[item.rarity].tint);
    const icon=document.createElement("canvas");
    icon.setAttribute("aria-hidden","true");
    GachaItemModels.paint(icon,item.id);
    const count=document.createElement("small");
    supplyCounts.set(item.id,count);
    button.append(icon,item.name,count);
    if(item.id==="tactical_manual")get("manual").onclick=()=>button.click();
    button.onclick=()=>{
      const art=document.createElement("canvas");
      GachaItemModels.paint(art,item.id);
      const effect=document.createElement("p");
      effect.textContent=item.detailEffect;
      const rates=document.createElement("strong");
      rates.textContent="通常枠 "+item.weight*100/total+"%　／　10連確定枠 "+(item.rarity==="ssr"?item.weight*100/special:0)+"%";
      supplySession.sync();
      refreshSupply();
      const nodes=[art,effect,rates];
      if(item.id==="tactical_manual"){
        nodes.push(manualControls());
      }else{
        const note=document.createElement("p");
        note.textContent=item.category==="combat"?"出撃準備で選択できます。勝利時のみ1個消費します。":"編成・育成のキャラ詳細で使用できます。";
        nodes.push(note);
      }
      supplyPanel("supply",item.rarityLabel+"　"+item.name,...nodes);
    };
    get("cargo-list").append(button);
  }
})();
refreshSupply();

;
"use strict";
(() => {
const el = id => document.getElementById(id);
const c = el("world").getContext("2d");
c.imageSmoothingEnabled = false;
const {sin,cos,PI,round} = Math;
const clamp = t => Math.max(0,Math.min(1,t));
const ease = t => 1-(1-clamp(t))**3;
const colors = {r:"#c4e9ff",sr:"#66ffdb",ssr:"#ffd25a"};
const audio = TwilightAudio;
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
function rect(x,y,w,h,color){
  c.fillStyle=color;
  c.fillRect(round(x),round(y),round(w),round(h));
}
function poly(color,...a){
  c.fillStyle=color;
  c.beginPath();
  for(let i=0;i<a.length;i+=2)c.lineTo(round(a[i]),round(a[i+1]));
  c.fill();
}
function disc(x,y,r,col){
  for(let j=-round(r);j<=r;j++){
    const w=round(Math.sqrt(Math.max(0,r*r-j*j)));
    rect(x-w,y+j,w*2+1,1,col);
  }
}
function glow(x,y,r,col){
  const g=c.createRadialGradient(x,y,0,x,y,r);
  g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+"00");
  rect(x-r,y-r,r*2,r*2,g);
}
function line(x,y,u,v,col){
  c.strokeStyle=col;c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke();
}
let seed=73;
function rand(){seed=seed*16807%2147483647;return seed/2147483647}
function landscape(){
  const grad=c.createLinearGradient(0,0,0,255);
  ["#13244a","#484476","#ae5c7a","#ff9264","#ffdc8c"].forEach((v,i)=>grad.addColorStop(i/4,v));
  rect(0,0,640,260,grad);
  glow(417,184,184,"#ffac52cc");
  disc(417,185,42,"#fff6be");
  for(let i=0;i<100;i++)rect(rand()*640,rand()*94,1,1,"#ffedcc88");
  // Long, backlit cloud banks
  for(const [x,y,w,h,col] of [[32,87,180,49,"#533e67"],[570,110,118,33,"#975274"],[216,151,100,22,"#be6073"],[30,195,160,32,"#cf6970"],[605,48,149,33,"#37355b"],[550,178,85,20,"#df7270"]]){
    for(let j=0;j<46;j++){
      const dx=(rand()*2-1)*w, height=(1-Math.abs(dx/w))*h*rand();
      const width=rand()*45+6;
      for(let k=-width;k<width;k+=2){
        const rise=height*Math.sqrt(1-(k/width)**2);
        rect(x+dx+k,y-rise,2,rise+1,col);
      }
      rect(x+dx-width,y+rand()*7,width*2,1,"#ff996e66");
    }
  }
  for(let i=0;i<55;i++)rect(rand()*640,114+rand()*95,rand()*82+10,rand()*2+.5,"#ffb07377");
  for(let j=0;j<3;j++){
    let n=0;
    for(let x=0;x<640;x+=2){
      n=n*.95+rand()*4-2;
      const y=205+j*15+n+sin(x*.045+j)*5+sin(x*.012+3)*12;
      rect(x,y,2,264-y,["#ae5866","#673d5c","#352a4b"][j]);
    }
  }
  const dark="#181c36";
  for(let x=0;x<640;x+=3){
    const h=rand()*9;
    rect(x,252-h,3,h+5,dark);
    if(rand()<.22)rect(x,251,1,1,"#ffb467");
  }
  for(const x of [0,73,520,595]){
    poly(dark,x,253,x,234,x+37,223,x+74,234,x+74,254);
    rect(x+5,238,62,3,"#d77956");
    for(let k=0;k<62;k+=5)rect(x+5+k,238,2,4,dark);
  }
  // Air traffic control tower and radio mast
  rect(562,184,15,62,dark);
  rect(562,194,3,32,"#60354a");
  poly(dark,556,192,550,174,589,174,583,192);
  rect(555,177,29,6,"#ffb161");
  for(let i=0;i<5;i++)rect(557+6*i,177,2,6,dark);
  rect(548,172,43,3,dark);rect(561,168,14,5,dark);
  rect(568,142,1,30,dark);rect(578,156,1,16,dark);
  for(const x of [34,172,503,623]){
    rect(x,199,2,58,dark);rect(x-5,198,12,4,dark);
    rect(x-4,199,10,2,"#fff4bc");glow(x,200,14,"#ffa347a0");
  }
  rect(0,255,640,105,"#171a31");
  poly("#37304a",277,255,363,255,640,321,640,360,0,360,0,321);
  for(let i=0;i<390;i++)rect(rand()*640,256+rand()*104,rand()*61,rand()*1.8,"#100f2b44");
  for(const sign of [-1,1]){
    const x=320+sign*36;
    poly("#aa7780",x,255,x+sign*2,255,x+sign*310,338,x+sign*310,346);
    for(let j=1;j<=11;j++){
      const d=j*j*.67,u=x+sign*d*4;
      rect(u,256+d,1+j*.55,1+j*.14,"#ffe495");
      glow(u,256+d,3+j,"#ff912b88");
      rect(u,259+d,1,d*.25,"#ffae4833");
    }
  }
  for(let j=1;j<=5;j++){
    const y=255+4*j*j;
    poly("#866378",320-j,y,320+j,y,320+j*1.6,y+j*3,320-j*1.6,y+j*3);
  }
  const bg=document.createElement("canvas");
  bg.width=640;bg.height=360;bg.getContext("2d").drawImage(c.canvas,0,0);
  return bg;
}
const bg=landscape();
const sparks=Array.from({length:110},()=>[rand()*PI*2,rand(),rand()]);
const sprite=document.createElement("canvas");
const lightLayer=document.createElement("canvas");
const whiteout=el("whiteout");
const fanSlope=Math.tan(2*Math.atan(140/270));
const thinStart=1,broadStart=1.38,spreadStart=1.62,whiteStart=2.04,whiteDuration=.23;
let rays=[];
function scatterRays(){
  // Sample once per opening so a lit shaft keeps its direction across frames.
  const count=Math.ceil((whiteStart+whiteDuration-thinStart)/.026);
  const interval=(whiteStart+whiteDuration-thinStart)/count;
  const slots=Array.from({length:count},(_,i)=>2*(i+.18+Math.random()*.64)/count-1);
  for(let i=slots.length-1;i>0;i--){
    const j=Math.floor(Math.random()*(i+1));
    [slots[i],slots[j]]=[slots[j],slots[i]];
  }
  return slots.map((direction,i)=>({
    direction,start:thinStart+(i+Math.random()*.65)*interval,
    duration:.105+Math.random()*.065,thickness:.5+Math.random()*.3
  }));
}
function stackRays(pixels,model,depth,pad,floor,baseRadius,time,view){
  const {data,width}=pixels;
  for(const ray of rays){
    const p=ease((time-ray.start)/ray.duration);
    if(!p)break;
    for(let dz=0;dz<=80*p/view.vertical;dz++){
      const z=floor+dz,row=model.floor-z;
      if(row<0)break;
      const center=ray.direction*(baseRadius+dz*view.vertical*fanSlope);
      const span=Math.max(ray.thickness*(1+dz*view.vertical*.012),Math.abs(ray.direction*fanSlope)*.5);
      for(let dx=Math.ceil(center-span);dx<=center+span;dx++){
        const sx=model.frameHalf+dx;
        if(sx>=0&&sx<sprite.width&&depth[row*sprite.width+sx]>view.pitch*z)continue;
        const k=(row*width+sx+pad)*4;
        data[k]=255;
        data[k+1]=248;
        data[k+2]=166;
        data[k+3]=Math.max(data[k+3],235*p);
      }
    }
  }
}
function crateLight(model,angle,depth,x,y,w,h,frame,time,view){
  const pad=Math.ceil((model.floor+20*view.pitch)*view.vertical*fanSlope+16-model.frameHalf);
  const width=sprite.width+2*pad,height=sprite.height;
  if(lightLayer.width!==width||lightLayer.height!==height){
    lightLayer.width=width;lightLayer.height=height;
  }
  const ctx=lightLayer.getContext("2d");
  const pixels=ctx.createImageData(width,height);
  const a=angle*PI/180,cs=cos(a),sn=sin(a);
  const rise=clamp((time-.925)/.09);
  const beamHeight=3+77*ease((time-broadStart)/(spreadStart-broadStart))/view.vertical;
  const slope=view.vertical*fanSlope*ease((time-spreadStart)/(whiteStart-spreadStart));
  const floor=frame===1?12:11;
  // Project light from the inner floor with the same pitch and depth test as drawStack.
  for(let row=0;row<height;row++){
    for(let col=0;col<width;col++){
      const sx=col-pad,dx=sx-model.frameHalf;
      const front=sx>=0&&sx<sprite.width?depth[row*sprite.width+sx]:-Infinity;
      for(let dy=-20;dy<=20;dy++){
        const z=model.floor-row+view.pitch*dy;
        const dz=z-floor;
        if(dz<0||dz>beamHeight||dy+view.pitch*z<front-.2)continue;
        const root=dx-Math.sign(dx)*Math.min(Math.abs(dx),dz*slope);
        const edge=Math.max(Math.abs(root*cs+dy*sn),Math.abs(dy*cs-root*sn));
        if(edge>(frame===1?7:10))continue;
        const i=(row*width+col)*4;
        pixels.data[i]=255;
        pixels.data[i+1]=210;
        pixels.data[i+2]=90;
        pixels.data[i+3]=0xab*rise;
        break;
      }
    }
  }
  if(frame>=2)stackRays(pixels,model,depth,pad,floor,10*(Math.abs(cs)+Math.abs(sn)),time,view);
  ctx.putImageData(pixels,0,0);
  const extra=round(pad*w/sprite.width);
  c.drawImage(lightLayer,x-extra,y,w+2*extra,h);
  if(frame>=2){
    c.save();
    c.globalCompositeOperation="lighter";
    c.globalAlpha=clamp((time-1)/.2);
    const cx=x+w/2,cy=y+(model.floor-floor)*h/sprite.height;
    glow(cx,cy,34,"#fff3bd");
    glow(cx,cy,30+125*clamp((time-broadStart)/(whiteStart-broadStart))**2,"#ffcf6599");
    c.restore();
  }
}
function crate(x,y,w,angle,tier="r",frame=-1,time=0,lookDown=0){
  const view=TwilightModels.camera(lookDown);
  const id=frame<0?"supply_crate_"+tier:GachaStageModels.openFrameIds(tier)[frame];
  const base=GachaStageModels.getSprite(id);
  let model=view.project(base);
  const q=w/(2*base.frameHalf+1),v=q*view.vertical;
  const lit=tier==="ssr"&&frame>=1;
  if(lit&&view.step){
    // Leave room above the lid for the rays in the foreshortened view.
    const extra=Math.max(0,Math.ceil(80/view.vertical)-model.floor);
    model={...model,floor:model.floor+extra,frameHeight:model.frameHeight+extra};
  }
  const depth=view.engine.drawStack(sprite,model,angle,{depth:lit||!!view.step,surface:frame<0&&!!view.step});
  const bounds=[round(x-sprite.width*q/2),round(y+v*(base.floor-base.frameHeight/2-model.floor)),
    round(sprite.width*q),round(sprite.height*v)];
  c.drawImage(sprite,...bounds);
  if(lit)crateLight(model,angle,depth,...bounds,frame,time,view);
  if(time<TwilightModels.unpack.end)TwilightModels.wrap(c,x,y,w,angle,time,view);
}
const canopies=new Map();
const chuteEngine=createCharacterSprites(.32);
const shroudAnchors=[];
function stripedChute(){
  const {recipe,bounds}=GachaStageModels.MODELS.cargo_chute_ssr;
  const shape=recipe.filter(part=>{
    const [kind,x,y,z,,,endZ]=part.split(" ");
    if(kind!=="l"||endZ!=="10")return true;
    shroudAnchors.push([+x,+y,+z]);
    return false;
  }).join(";");
  const base=chuteEngine.sculpt(shape,1,1,bounds);
  const stripe=chuteEngine.sculpt(shape.replaceAll(" gold"," red"),1,1,bounds);
  // Colour alternating fabric panels in model space so they turn with the ribs.
  const {area,width,halfWidth,halfDepth,data}=base;
  for(let i=36*area;i<data.length;i++){
    if(!data[i])continue;
    const x=i%width-halfWidth,y=Math.floor(i%area/width)-halfDepth;
    if(cos(6*Math.atan2(y,x))>.3)data[i]=stripe.data[i];
  }
  return base;
}
const canopy=stripedChute();
function parachute(x,y,s,tilt,box="ssr",lookDown=0){
  const view=TwilightModels.camera(lookDown);
  const angle=Math.min(356,344+round(tilt*68));
  const canopyView=TwilightModels.camera(-1);
  const key=canopyView.step*360+angle;
  const dome=canopyView.project(canopy);
  if(!canopies.has(key)){
    const art=document.createElement("canvas");
    canopyView.engine.drawStack(art,dome,angle);
    canopies.set(key,art);
  }
  const art=canopies.get(key);
  const canopyWidth=208;
  c.save();c.translate(x,y);c.scale(s,s);c.rotate(tilt);
  crate(0,0,114,angle,box,-1,0,lookDown);
  const joint=TwilightModels.suspension(c,114,angle,view);
  const v=146/art.width;
  // Project the rim anchors, then stroke the cords at a constant canvas width.
  const a=angle*PI/180;
  c.beginPath();
  for(const [rx,ry,rz] of shroudAnchors){
    const lateral=rx*cos(a)-ry*sin(a);
    const depth=rx*sin(a)+ry*cos(a);
    c.moveTo(0,joint-5*v);
    c.lineTo(lateral*canopyWidth/art.width,joint+(4-rz+depth*canopyView.pitch)*v);
  }
  c.lineWidth=1/s;
  c.strokeStyle="#000";
  c.stroke();
  c.drawImage(art,-canopyWidth/2,joint-(dome.floor-4)*v,canopyWidth,art.height*v);
  c.restore();
}
function plane(x,y,s,bank,t){
  c.save();c.translate(x,y);c.rotate(bank);c.scale(s,s);
  const ink="#15182e";
  poly(ink,-6,-2,-113,-11,-115,-15,-57,-13,-17,-15,0,-11,18,-15,110,-12,114,-8,10,-2);
  poly("#35304a",-4,-11,-1,-42,3,-42,6,-10);
  rect(-36,-24,72,3,ink);
  for(const i of [-68,-35,35,68]){
    disc(i,-6,7,ink);disc(i,-6,16,"#18152c44");
    const a=t*44+i;
    for(let j=0;j<4;j++)line(i,-6,i+cos(a+j*PI/2)*16,-6+sin(a+j*PI/2)*16,"#19152dbb");
    rect(i-2,-7,4,3,"#a06360");
  }
  disc(0,0,16,ink);rect(-11,-10,22,4,"#a76462");rect(-1,-10,2,4,ink);
  for(const i of [-18,18]){glow(i,-5,15,"#ffb545");rect(i-1,-6,3,2,"#ffffeb")}
  rect(-115,-14,3,2,"#ff3928");rect(111,-12,3,2,"#70fff9");
  c.restore();
}
// Each pallet stays in the same slot from deployment to the manifest.
const slots=Array.from({length:10},(_,i)=>({
  x:97.3+i%5*111.36,y:i<5?115:230,
  delay:(i<5?.36:0)+[.06,.18,0,.24,.12][i%5],
}));
function planLandings(n){
  if(n===1){
    slots[0].duration=1.5+Math.random()*.3;
    return;
  }
  // Shuffle arrival times only. The slot order also determines the reveal order.
  const remaining=slots.slice();
  let arrival=2.36+Math.random()*.10;
  while(remaining.length){
    const [slot]=remaining.splice(Math.floor(Math.random()*remaining.length),1);
    slot.touchdown=arrival;
    arrival+=.095+Math.random()*.115;
  }
}
function apron(p){
  if(!p)return;
  c.save();
  c.globalAlpha=p;
  const y=round(255-255*p);
  c.drawImage(bg,0,255,640,105,0,y,640,360-y);
  const dusk=c.createLinearGradient(0,y,0,360);
  dusk.addColorStop(0,"#d5795866");dusk.addColorStop(1,"#0f1022cb");
  rect(0,y,640,360-y,dusk);
  const shadow=c.createLinearGradient(0,y,0,y+88);
  shadow.addColorStop(0,"#0b1228eb");shadow.addColorStop(1,"#0b122800");
  rect(0,y,640,88,shadow);
  for(const {x,y} of slots){
    for(const dx of [-1,1])for(const dy of [-1,1]){
      rect(x+dx*47,y+dy*48,-dx*12,2,"#ffd8919c");
      rect(x+dx*47,y+dy*48,2,-dy*9,"#ffd8919c");
    }
  }
  c.restore();
}
const release=.24,landedWidth=98;
const chuteScale=p=>(24+20*p)/114;
function finalDrop(x,y,remaining,rarity,lookDown=0){
  const drop=clamp(1-remaining/release);
  const fall=drop*(.5+.5*drop);
  crate(x,y-36*(1-fall),44+(landedWidth-44)*fall,344-12*fall,rarity,-1,0,lookDown);
}
function fleet(t){
  const transition=clamp((t-1.92)/.46);
  apron(transition);
  let done=true;
  for(const [i,slot] of slots.entries()){
    const {x,y,delay,touchdown}=slot;
    const age=t-delay;
    const remaining=touchdown-t;
    const p=clamp(age/(touchdown-delay-release));
    const lookDown=p*p*(3-2*p)-1;
    if(remaining>0)done=false;
    if(age<0)continue;
    const wind=sin(age*4+i*.5)*(1-p);
    const u=x+(320-x)*.22*(1-p)**2+wind*13;
    // Leave the final stretch of descent for the individual drop into the slot.
    const v=-20+(y-16)*p*(i<5?.55+.45*p:1);
    if(!slot.deployed){audio.playStickDrop(i);slot.deployed=true}
    c.save();
    const close=clamp(1-remaining/.5);
    c.globalAlpha=(.2+.8*close)*transition;
    glow(x,y+24,22+20*close,"#0e091bd9");
    c.restore();
    if(remaining>release){
      parachute(u,v,chuteScale(p),wind*.21,results[i].item.rarity,lookDown);
    }else if(remaining>0){
      finalDrop(x,y,remaining,results[i].item.rarity);
    }else{
      if(!slot.landed){audio.playDropLand(i);slot.landed=true}
      const q=clamp(-remaining/.26);
      for(let j=0;j<12;j++){
        const [a,k]=sparks[i*9+j];
        if(q<1)disc(x+cos(a)*(16+30*q),y+22-14*k*sin(PI*q),3*(1-q),"#ffd39a77");
      }
      crate(x,y-5*sin(q*PI)*(1-q),landedWidth,332,results[i].item.rarity);
      if(q<1)done=false;
    }
  }
  if(done)enter("land");
}
function pallets(first,opacity=1){
  c.save();c.globalAlpha=opacity;
  for(let i=first;i<10;i++){
    const {x,y}=slots[i];
    glow(x,y+22,44,"#040715ce");
    glow(x,y+12,62,"#ffab5044");
    crate(x,y,landedWidth,332,results[i].item.rarity);
  }
  c.restore();
}
const approachDuration=.72;
let returnFromOpen=false;
let phase, start, results, tier, shown, lastCue, count;
const message=el("message"), action=el("action"), grid=el("grid");
function enter(next){
  returnFromOpen=next==="single"&&phase==="open";
  whiteout.style.opacity=0;
  phase=next;start=performance.now();lastCue=-1;
  el("intro").hidden=next!=="idle";
  el("dock").hidden=!["idle","summary","single"].includes(next);
  el("skip").hidden=!["flight","land","open","final"].includes(next);
  grid.hidden=next!=="summary";
  action.hidden=next!=="final";
  message.className="";
  message.textContent="";
  if(next==="flight"){
    shown=0;
    for(const slot of slots)slot.deployed=slot.landed=false;
    audio.playRequest();
    audio.playFlyover();
  }
  if(next==="land"&&count===1)audio.playDropLand();
  if(next==="open"){
    tier=results[shown].item.rarity;
    if(tier==="ssr")rays=scatterRays();
    audio.playLid(tier,{thinStart,broadStart,spreadStart,whiteStart});
  }
  if(next==="summary"){
    audio.playSummary();
    grid.replaceChildren();
    message.className="manifest";
    results.forEach(addCard);
    message.textContent=["ssr","sr","r"].map(r=>Supplies.RARITY_META[r].label+" × "+results.filter(v=>v.item.rarity===r).length).join("　／　");
  }
  if(next==="final"||next==="single"){
    const {item,guaranteed}=results[shown];
    message.style.setProperty("--ink",colors[item.rarity]);
    message.className="hero";
    const slot=count===10?"　/　"+(shown+1)+"枠目"+(guaranteed?" 確定":""):"";
    message.innerHTML='<b>'+item.rarityLabel+slot+'</b>'+item.name+'<p>'+item.shortEffect+'</p>';
    action.textContent=guaranteed?"10連の結果を見る":"次の箱へ";
    audio.playReveal(item.rarity,shown);
  }
  if(!action.hidden)action.focus({preventScroll:true});
}
function addCard({item,guaranteed}){
  const card=document.createElement("article");
  card.style.setProperty("--ink",colors[item.rarity]);
  card.style.setProperty("--tint",colors[item.rarity]+"55");
  card.innerHTML='<span>'+item.rarityLabel+(guaranteed?" ・ 確定":"")+'</span><canvas></canvas><strong>'+item.name+'</strong>';
  grid.append(card);
  GachaItemModels.paint(card.querySelector("canvas"),item.id);
}
function draw(n){
  const items=Supplies.draw(supplySession,n);
  refreshSupply();
  if(!items.length)return;
  count=n;
  planLandings(n);
  results=items;
  audio.stopAll();
  shown=0;
  tier=results[0].item.rarity;
  GachaStageModels.warmOpenFrames(tier);
  if(reduced){enter(count===1?"single":"summary");return}
  enter("flight");
}
function advance(){
  if(phase==="final"){
    if(shown===9)enter("summary");
    else{
      shown++;
      enter("open");
    }
  }
}
function skip(){
  if(el("skip").hidden)return;
  audio.stopAll();enter(count===1?"single":"summary");
}
el("skip").onclick=skip;
el("one").onclick=()=>draw(1);
el("ten").onclick=()=>draw(10);
action.onclick=advance;
el("world").onclick=advance;
screenListen(window,"keydown",e=>{
  if(e.defaultPrevented||document.querySelector("dialog[open]"))return;
  if(e.key==="Escape"&&!e.repeat&&!el("skip").hidden){e.preventDefault();skip()}
  if(e.repeat && [" ","Enter"].includes(e.key))e.preventDefault();
},true);
function burst(t){
  for(let i=0;i<38;i++){
    const [a,v,k]=sparks[i];
    const age=t-.05-k*.15;
    if(age<=0)continue;
    const r=(120+v*214)*ease(age*1.22);
    const x=320+cos(a)*r,y=144+sin(a)*r*.59;
    const turn=age*7+a;
    c.save();
    c.globalAlpha=clamp(age*7)*clamp((1.66-t)*2.4);
    const size=round((4+6*k)*(.65+.35*sin(turn*1.6)));
    glow(x,y,size*2,"#ffbb4480");
    for(let n=-size;n<=size;n++){
      const w=round(size*.72*(1-Math.sqrt(Math.abs(n)/size))**2);
      rect(x-w,y+n,2*w+1,1,Math.abs(n)<2?"#fffdea":"#ffd766");
    }
    c.restore();
  }
}
const wingArt=document.createElement("canvas");
function wings(t){
  const p=ease((t-.06)*2.35);
  if(!p)return;
  const angle=65*(1-p)+9*sin(t*2.3);
  TwilightModels.paintWing(wingArt,angle);
  const scale=1.33;
  const halfSpan=61*scale*cos(angle*PI/180);
  for(const sign of [-1,1]){
    c.save();
    c.translate(320+sign*76,148);
    c.scale(sign,1);
    c.rotate((1-p)*.36);
    c.drawImage(wingArt,halfSpan-wingArt.width*scale/2,-wingArt.height*scale/2,
      wingArt.width*scale,wingArt.height*scale);
    c.restore();
  }
}
function halo(t,col){
  c.save();c.translate(320,145);
  for(let i=0;i<(tier==="r"?0:32);i++){
    c.rotate(PI/16);
    const a=sin(i*37+t*.55)*.08;
    poly(col+"18",0,0,370,a*370,370,a*370+12+i%5*6);
  }
  c.restore();
  glow(320,145,150,col+"99");
  if(tier==="ssr"){
    wings(t);
    return;
  }
  for(const [a,v,k] of sparks){
    const y=270-((v*250+t*22)%250);
    const x=320+cos(a)*k*280+sin(t+a)*6;
    const w=round(2*sin(4*t+a*25));
    if(w>0){rect(x-w,y,w*2+1,1,col);rect(x,y-w,1,w*2+1,"#fffbea")}
  }
}
function singleApproach(t){
  const u=clamp((t-.065)/(approachDuration-.065));
  return u*u*(3-2*u);
}
function drawAirfield(p){
  // Tilt the horizon up as the camera looks down towards the crate.
  const lift=round(148*p);
  c.drawImage(bg,0,-lift);
  if(lift)c.drawImage(bg,0,255,640,105,0,255-lift,640,105+lift);
  glow(568,142-lift,7,"#ff3838");rect(567,141-lift,3,2,"#ffad89");
}
let painted=-Infinity;
function frame(now){
  if(!reduced && now-painted<1000/60-1){
    requestAnimationFrame(frame);
    return;
  }
  painted=now;
  const t=reduced?2:(now-start)/1000;
  const col=colors[tier];
  c.save();
  if(phase==="land"&&count===1&&t<.25)c.translate(0,round(6*sin(t*80)*(1-t*4)));
  const approach=count===1&&phase==="land"?singleApproach(t):0;
  const tilt=count===1&&phase==="open"?1:approach;
  drawAirfield(returnFromOpen?1-ease(t/.46):tilt);
  if(phase==="idle"){
    const shade=c.createLinearGradient(0,0,440,0);
    shade.addColorStop(0,"#08112bd9");shade.addColorStop(1,"#10122900");
    rect(0,0,440,360,shade);
    plane(309+sin(t*.28)*25,89+cos(t*.32)*4,.31,-.14,t);
    parachute(598,188+sin(t)*4,.32,-.14);
    parachute(336,204+cos(t)*5,.4,.17);
    parachute(462+10*sin(t*.7),228+4*cos(t*1.4),1.02,.075*cos(t*.7));
  }else if(phase==="flight"){
    if(t<1.65){
      const z=1/(1-.6*t);
      plane(240+16*z+49*t,203-25*z,.29*z,-.12+t*.12,t);
    }
    if(count===10)fleet(t-1.45);
    else if(t>1.45){
      if(lastCue<0){audio.playStickDrop();lastCue=0}
      const remaining=slots[0].duration-(t-1.45);
      const p=clamp((t-1.45)/(slots[0].duration-release));
      const a=sin(p*PI*2)*(1-p);
      glow(320,266,22+32*clamp(1-remaining/.5),"#0b0c21bb");
      if(remaining>release)parachute(320+85*a,15+179*p**.81,chuteScale(p),.35*a,tier,-1);
      else finalDrop(320,230,remaining,tier,-1);
      if(remaining<=0)enter("land");
    }
  }else if(phase==="land"&&count===10){
    apron(1);
    pallets(0);
    if(t>.55)enter("open");
  }else if(phase==="land"||phase==="open"){
    const opening=phase==="open";
    const u=opening?t:0;
    if(!opening&&t<.7){
      for(const [a,v,k] of sparks){
        const x=320+cos(a)*(40+v*170*ease(t));
        disc(x,265-55*k*sin(t*4.4),round((1-t/.7)*6),"#ffc38666");
      }
    }
    c.save();
    c.globalAlpha=opening?1:approach;
    rect(0,0,640,360,"#040b2288");
    glow(320,209,136,opening?col+"bb":"#ffad4077");
    c.restore();
    if(opening){
      for(let i=0;i<36;i++){
        const a=i*PI/18;
        const d=160*(1-clamp(t/.86));
        line(320+cos(a)*d,200+sin(a)*d,320+cos(a)*(d+15),200+sin(a)*(d+15),col+"77");
      }
    }
    const zoom=count===10?ease(t/.42):1;
    if(zoom<1){
      apron(1-zoom);
      pallets(shown+1,1-zoom);
    }
    const p=opening?1:approach;
    const slot=slots[shown];
    const x=320+(slot.x-320)*(1-zoom);
    const y=230-81*p+(slot.y-149)*(1-zoom);
    const shake=sin(u*71)*u*3*clamp((1.08-u)/.22);
    const lookDown=count===10?0:p-1;
    const closeup=p*zoom;
    crate(x+shake,y+(opening?0:12*Math.abs(sin(t*17))*clamp(1-t*3)),landedWidth+(261-landedWidth)*closeup,332+12*closeup,tier,u<.86?-1:Math.min(4,Math.floor((u-.86)*15)),u,lookDown);
    if(!opening&&p===1)enter("open");
    if(opening&&t>.86){
      const d=clamp((t-.86)*3);
      if(tier==="ssr"){
        whiteout.style.opacity=clamp((t-whiteStart)/whiteDuration)**2;
        if(t>=whiteStart+whiteDuration+.07){
          enter(count===1?"single":"final");
          whiteout.style.opacity=1;
        }
      }else{
        glow(320,170,(tier==="sr"?100:58)*d+1,col+"99");
        if(t>1.2)enter(count===1?"single":"final");
      }
    }
  }else if(phase==="summary"){
    rect(0,0,640,360,"#050c21ba");
  }else{
    rect(0,0,640,360,"#03081bd9");
    if(t<.45&&whiteout.style.opacity>0)whiteout.style.opacity=1-ease(t/.45);
    else if(whiteout.style.opacity>0)whiteout.style.opacity=0;
    halo(t,col);
    const item=results[shown].item;
    GachaItemModels.paint(sprite,item.id,332+22*sin(t*1.2));
    const w=Math.min(180,163*sprite.width/sprite.height)*(1+.26*(1-ease(t*2)));
    const h=w*sprite.height/sprite.width;
    c.drawImage(sprite,320-w/2,134-h/2,w,h);
    if(tier==="ssr"&&t<1.66)burst(t);
    if(phase==="final"&&t>=(tier==="ssr"?1.7:1.15))advance();
  }
  c.restore();
  if(!reduced)requestAnimationFrame(frame);
}
enter("idle");
requestAnimationFrame(frame);
if(reduced)el("dock").addEventListener("click",()=>frame(performance.now()));
})();

});
