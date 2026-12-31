GameApp.register("index.html", {"title":"打鍵戦線｜作戦本部","styles":[{"href":"game/command-shell.css?v=73562b1c4e7e"},{"href":"game/headquarters.css?v=edd1d9e4d7fe"},{"href":"game/players.css?v=85fbd2d5bc4d"},{"href":"game/keyboard.css?v=b2c2d7788fb1"},{"href":"game/supply-hq.css?v=45db8fe7433c"}],"attributes":[],"html":"\n  <header class=\"mast\" data-screen=\"home\"></header>\n  <main class=\"shell\" id=\"main\">\n    <section class=\"hero\" aria-labelledby=\"title\">\n      <img id=\"target-scenery\" class=\"hero-image\" width=\"1440\" height=\"480\" alt=\"\" decoding=\"async\" fetchpriority=\"high\">\n      <div class=\"hero-content\">\n        <p class=\"theatre\"><span></span><b id=\"front-name\">日本戦線</b> <i>/</i> 拠点攻略</p>\n        <h1 id=\"title\">打鍵戦線</h1>\n        <p class=\"objective\">文字を打って部隊を送り出し、敵拠点を制圧せよ。</p>\n        <div class=\"hero-actions\"><a class=\"launch\" id=\"launch\" aria-keyshortcuts=\"S\" data-key-start=\"\" href=\"game/japan-stage-map.html\">前線へ出撃 <span aria-hidden=\"true\">→</span></a><button class=\"how\" id=\"open-help\" aria-keyshortcuts=\"H\">遊び方</button></div>\n      </div>\n      <div class=\"target-tab\"><span class=\"target-mark\" aria-hidden=\"true\"></span><div><small id=\"target-index\"></small><strong id=\"target-place\"></strong><span id=\"target-enemy-level\"></span><span id=\"target-landmark\"></span></div></div>\n    </section>\n    <section class=\"war-status\" aria-label=\"戦線の記録\">\n      <div class=\"campaign-progress\"><div><span class=\"status-light\"></span><strong id=\"clear-label\">制圧した拠点</strong><b id=\"clear-stat\">0 <small>/ 47</small></b></div><progress id=\"clear-meter\" max=\"47\" value=\"0\" aria-label=\"制圧した拠点数\"></progress></div>\n      <div class=\"war-stat\"><span>獲得勲章</span><b id=\"medal-stat\">0</b></div><div class=\"war-stat\"><span>仲間</span><b id=\"unit-stat\">5</b></div>\n      <button class=\"text-button\" id=\"open-records\" aria-keyshortcuts=\"G\">戦績を見る <span aria-hidden=\"true\">↗</span></button>\n    </section>\n    <div class=\"operations\">\n      <section class=\"squad-pane\" aria-labelledby=\"squad-title\">\n        <header class=\"panel-top\"><h2 id=\"squad-title\"><i class=\"section-mark\" aria-hidden=\"true\"></i>出撃部隊</h2><a class=\"text-button\" id=\"team-link\" href=\"game/formation.html\">編成・育成 <span aria-hidden=\"true\">→</span></a></header>\n        <ul class=\"squad\" id=\"squad\"></ul>\n      </section>\n      <section class=\"supply-pane\" aria-labelledby=\"supply-title\">\n        <div class=\"panel-top\"><h2 id=\"supply-title\"><i class=\"section-mark\" aria-hidden=\"true\"></i>空挺補給</h2></div>\n        <div class=\"supply-stock\">\n          <div><b>所持軍票</b><strong><output data-tickets=\"\"></output> <small>枚</small></strong></div>\n        </div>\n        <a id=\"request\" class=\"drill-action\" aria-keyshortcuts=\"B\" href=\"game/supply.html\">補給要請</a>\n      </section>\n      <section class=\"drill-pane\" aria-labelledby=\"drill-title\">\n        <div class=\"radar\" aria-hidden=\"true\"><i></i><b></b></div>\n        <div class=\"drill-info\">\n          <p class=\"drill-label\"><span></span>日替わり演習 <time id=\"drill-date\"></time></p>\n          <h2 id=\"drill-title\"></h2>\n          <p id=\"drill-brief\">貸与部隊で挑む、90秒の拠点戦。</p>\n          <div class=\"drill-footer\" id=\"drill-footer\" hidden=\"\">\n            <a id=\"drill-link\" aria-keyshortcuts=\";\" class=\"drill-action\" href=\"game/battle.html\">演習に出撃 <span aria-hidden=\"true\">→</span></a>\n            <div class=\"drill-reward\"><span>クリア報酬</span><strong><span id=\"drill-reward-xp\"></span> <small>EXP</small></strong></div>\n          </div>\n        </div>\n      </section>\n    </div>\n    <noscript>ゲームを遊ぶにはJavaScriptを有効にしてください。</noscript>\n  </main>\n  \n  \n  \n  \n  \n  \n  \n  <template id=\"campaign-screen\" data-players=\"home\"></template>\n  \n\n\n"}, function* (screenLife) {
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

const FieldOrders = (() => {
  const words = lines => lines.trim().split(/\s+/).map(pair => pair.split("/"));
  const short = words(`
    前へ/まえへ 守れ/まもれ 進め/すすめ 合図/あいず 盾/たて 旗/はた
    門/もん 援護/えんご 部隊/ぶたい 前線/ぜんせん 指揮/しき 作戦/さくせん
    補給/ほきゅう 集合/しゅうごう 守備/しゅび 交代/こうたい 照準/しょうじゅん
    点呼/てんこ 確保/かくほ 待機/たいき 攻勢/こうせい 増援/ぞうえん
    止まれ/とまれ 戻れ/もどれ 急げ/いそげ 入れ/はいれ 伏せろ/ふせろ 走れ/はしれ
    横へ/よこへ 奥へ/おくへ 上へ/うえへ 手前/てまえ 左側/ひだりがわ 右側/みぎがわ
    見張り/みはり 探れ/さぐれ 避けろ/よけろ 直進/ちょくしん 半歩/はんぽ 一歩/いっぽ
    敵影/てきえい 橋/はし 堀/ほり 溝/みぞ 岸/きし 丘/おか
    尾根/おね 峠/とうげ 崖/がけ 谷/たに 岩場/いわば 平地/へいち
    目印/めじるし 裏道/うらみち 近道/ちかみち 脇道/わきみち 通路/つうろ 広場/ひろば
    敵陣/てきじん 味方/みかた 伝令/でんれい 斥候/せっこう 兵士/へいし 隊長/たいちょう
    地図/ちず 手旗/てばた 煙/けむり 柵/さく 鐘/かね 笛/ふえ
    船/ふね 荷/に 水場/みずば 水筒/すいとう 兵糧/ひょうろう 毛布/もうふ
    日没/にちぼつ 夜明け/よあけ 夕暮れ/ゆうぐれ 朝霧/あさぎり 追い風/おいかぜ 小雨/こさめ
    号令/ごうれい 呼吸/こきゅう 無線/むせん 敬礼/けいれい 報告/ほうこく 方角/ほうがく
    出発/しゅっぱつ 到着/とうちゃく 退却/たいきゃく 進路/しんろ 警戒/けいかい 潜伏/せんぷく
    平穏/へいおん 無事/ぶじ 空き/あき 死角/しかく 余力/よりょく 全員/ぜんいん
  `);
  const field = words(`
    隊列を組め/たいれつをくめ 持ち場につけ/もちばにつけ 信号を送れ/しんごうをおくれ
    門を開け/もんをあけ 旗を掲げろ/はたをかかげろ 橋を守れ/はしをまもれ
    援護を頼む/えんごをたのむ 道を開け/みちをひらけ 前列を交代/ぜんれつをこうたい
    報告を待つ/ほうこくをまつ 陣形を保て/じんけいをたもて 合図を待て/あいずをまて
    右へ展開/みぎへてんかい 左へ展開/ひだりへてんかい 予備隊を呼べ/よびたいをよべ
    次の部隊へ/つぎのぶたいへ 通信良好/つうしんりょうこう 配置完了/はいちかんりょう
    三歩後ろへ/さんぽうしろへ 岩陰まで/いわかげまで 川の向こうへ/かわのむこうへ 列の外へ/れつのそとへ 橋のたもとへ/はしのたもとへ
    歩調を合わせて/ほちょうをあわせて 砂利に注意/じゃりにちゅうい 段差あり/だんさあり 足元よし/あしもとよし 足場は安定/あしばはあんてい
    静かに移動/しずかにいどう 駆け足で通過/かけあしでつうか 道なりに進む/みちなりにすすむ 坂道を下る/さかみちをくだる 左から回る/ひだりからまわる
    右手に川/みぎてにかわ 左手に林/ひだりてにはやし 先に分かれ道/さきにわかれみち ここから上り/ここからのぼり あと少し/あとすこし
    今は動くな/いまはうごくな 明かりを消すな/あかりをけすな 列から離れるな/れつからはなれるな 前を塞ぐな/まえをふさぐな 足跡を追うな/あしあとをおうな
    水を分け合う/みずをわけあう 荷を預かる/にをあずかる 松明をともす/たいまつをともす 合流地点で休む/ごうりゅうちてんでやすむ 余った縄を回収/あまったなわをかいしゅう
    急がず整列/いそがずせいれつ 予備の旗を用意/よびのはたをようい 川のほとりで休息/かわのほとりできゅうそく 雨具を点検/あまぐをてんけん 入口に目印/いりぐちにめじるし
    全員そろった/ぜんいんそろった 風向きが変わった/かざむきがかわった 日が落ちてきた/ひがおちてきた 道がぬかるむ/みちがぬかるむ 雲が切れた/くもがきれた
    深追いは不要/ふかおいはふよう 移動は見合わせ/いどうはみあわせ 急ぎの荷は先に/いそぎのにはさきに 続きは夜明けに/つづきはよあけに 返事は短く/へんじはみじかく
    指示は一つずつ/しじはひとつずつ 用具を元の場所に/ようぐをもとのばしょに 合図は笛で/あいずはふえで 変更は伝令に/へんこうはでんれいに 荷物はこちら/にもつはこちら
    地図を広げよう/ちずをひろげよう 見回りは順番に/みまわりはじゅんばんに 次の班に任せよう/つぎのはんにまかせよう 先に喉を潤そう/さきにのどをうるおそう ここで息を整えよう/ここでいきをととのえよう
    交差点で待ち合わせ/こうさてんでまちあわせ 道端で小休止/みちばたでしょうきゅうし 坂の上で点呼/さかのうえでてんこ 林の手前で合流/はやしのてまえでごうりゅう 丘のふもとで集合/おかのふもとでしゅうごう
    二列になってくれ/にれつになってくれ 先頭はゆっくり/せんとうはゆっくり 後ろも聞こえるか/うしろもきこえるか 伝令は着いたか/でんれいはついたか 列は見えるか/れつはみえるか
    石段の前で止まる/いしだんのまえでとまる 手前で折り返す/てまえでおりかえす 階段で詰めない/かいだんでつめない 坂の途中で止めない/さかのとちゅうでとめない 濡れた石を踏まない/ぬれたいしをふまない
    草むらを抜けて/くさむらをぬけて 坂を上りきって/さかをのぼりきって 風を背に受けて/かぜをせにうけて 路地の角を曲がって/ろじのかどをまがって 手すりにつかまって/てすりにつかまって
    伝令の帰りを待て/でんれいのかえりをまて 東を見張れ/ひがしをみはれ 狼煙で知らせろ/のろしでしらせろ 誘導役に続け/ゆうどうやくにつづけ 足元を照らせ/あしもとをてらせ
    遠くに物音/とおくにものおと 尾根に人影/おねにひとかげ 谷に反響/たににはんきょう 山の端に光/やまのはにひかり 対岸に煙/たいがんにけむり
    各班に塩を配ろう/かくはんにしおをくばろう 高い場所に移ろう/たかいばしょにうつろう 旗の位置を変えよう/はたのいちをかえよう 荷の重さをそろえる/にのおもさをそろえる 縄をひとまとめに/なわをひとまとめに
    予定通り/よていどおり 分担が決まった/ぶんたんがきまった 残りは二班/のこりはにはん 先頭と最後尾/せんとうとさいこうび 隊列に乱れなし/たいれつにみだれなし
    報告を受け取った/ほうこくをうけとった 応答があった/おうとうがあった 速さを落として/はやさをおとして 戻る道も覚えて/もどるみちもおぼえて 撤収の時刻が来た/てっしゅうのじこくがきた
    日なたで乾かす/ひなたでかわかす 木陰に並ぶ/こかげにならぶ 流れをよく見る/ながれをよくみる 返事は届いている/へんじはとどいている ここは通行可能/ここはつうこうかのう
    続報をどうぞ/ぞくほうをどうぞ こちらは異常なし/こちらはいじょうなし
  `);
  const columns = {
    advance: words(`速攻/そっこう 先頭/せんとう 先陣/せんじん 突破/とっぱ 一気に進め/いっきにすすめ 先手を取れ/せんてをとれ 隙を突け/すきをつけ 足並みをそろえろ/あしなみをそろえろ 突破口を開け/とっぱこうをひらけ
      前進/ぜんしん 先遣隊/せんけんたい 駆け足/かけあし 行軍/こうぐん 突進/とっしん
      先導/せんどう 猛進/もうしん 追撃/ついげき 行く手/ゆくて 先回り/さきまわり
      味方が先行/みかたがせんこう 前線は前方/ぜんせんはぜんぽう 左へ抜けられる/ひだりへぬけられる 前方に広い道/ぜんぽうにひろいみち 坂を駆け上がる/さかをかけあがる
      道幅にゆとり/みちはばにゆとり 脇道は開通/わきみちはかいつう 先行班は到着/せんこうはんはとうちゃく 一番隊から出発/いちばんたいからしゅっぱつ 合図と同時に/あいずとどうじに
      出口へ一直線/でぐちへいっちょくせん 左の列も前へ/ひだりのれつもまえへ 次の曲がり角まで/つぎのまがりかどまで 迷わず通過/まよわずつうか 先陣に続こう/せんじんにつづこう
      ここで突き放す/ここでつきはなす 道を譲って/みちをゆずって 脚を緩めない/あしをゆるめない 前を見て走る/まえをみてはしる ここから小走り/ここからこばしり
      全速で駆けろ/ぜんそくでかけろ 主導権を握れ/しゅどうけんをにぎれ 歩幅を広げろ/ほはばをひろげろ いざ前進/いざぜんしん 橋を渡りきれ/はしをわたりきれ
      出遅れはないか/でおくれはないか 隊列は伸びたか/たいれつはのびたか 目標が近づいた/もくひょうがちかづいた 二班が追いついた/にはんがおいついた 進路が開けた/しんろがひらけた
      風より速く/かぜよりはやく
    `),
    guard: words(`防壁/ぼうへき 砦/とりで 門番/もんばん 城壁/じょうへき 壁を築け/かべをきずけ 盾を並べろ/たてをならべろ 前線を支えろ/ぜんせんをささえろ 拠点を固めろ/きょてんをかためろ 修復を急げ/しゅうふくをいそげ
      防衛/ぼうえい 護衛/ごえい 防備/ぼうび 関門/かんもん 背後/はいご
      持久/じきゅう 方陣/ほうじん 木柵/もくさく 石垣/いしがき 土塁/どるい
      盾はここへ/たてはここへ 堀の内側まで/ほりのうちがわまで 裏口に見張り/うらぐちにみはり 門扉にかんぬき/もんぴにかんぬき 石垣の上に旗/いしがきのうえにはた
      当番を決める/とうばんをきめる 板を打ち直す/いたをうちなおす 通路の瓦礫を払う/つうろのがれきをはらう 段差を埋める/だんさをうめる 床を補強/ゆかをほきょう
      柵の修理は完了/さくのしゅうりはかんりょう 裏口は閉鎖中/うらぐちはへいさちゅう 防壁にひびなし/ぼうへきにひびなし 板が一枚足りない/いたがいちまいたりない 夜警の班が着いた/やけいのはんがついた
      背中を任せる/せなかをまかせる 互いをかばう/たがいをかばう 夜間の当直を置く/やかんのとうちょくをおく 休憩は一班ずつ/きゅうけいはいっぱんずつ 動きがあれば一報/うごきがあればいっぽう
      鍵は掛けたか/かぎはかけたか 柵は揺れないか/さくはゆれないか 見張りを増やそう/みはりをふやそう 大盾で受けよう/おおだてでうけよう 持ち場を空けない/もちばをあけない
      一歩も引くな/いっぽもひくな 門を閉じろ/もんをとじろ 石を積み直せ/いしをつみなおせ 床板に気をつけて/ゆかいたにきをつけて 足音に耳を澄まして/あしおとにみみをすまして
      守りは盤石/まもりはばんじゃく
    `),
    range: words(`後列/こうれつ 射程/しゃてい 高台/たかだい 遠方/えんぽう 距離を保て/きょりをたもて 後列を守れ/こうれつをまもれ 標的を確認/ひょうてきをかくにん 遠景がくっきり/えんけいがくっきり 前衛を援護/ぜんえいをえんご
      遠目/とおめ 視界/しかい 目標/もくひょう 矢筒/やづつ 弓弦/ゆづる
      射手/しゃしゅ 小窓/こまど 見晴らし/みはらし 眼下/がんか 物見/ものみ
      望遠鏡を渡す/ぼうえんきょうをわたす 雲の切れ間を探す/くものきれまをさがす 影の長さを測る/かげのながさをはかる 矢羽根を整える/やばねをととのえる 双眼鏡をのぞく/そうがんきょうをのぞく
      丘の先に目印/おかのさきにめじるし 尾根の向こうに旗/おねのむこうにはた 川沿いに動き/かわぞいにうごき 岩の陰に味方/いわのかげにみかた 崖の下に道/がけのしたにみち
      中央だけが見える/ちゅうおうだけがみえる 霧が晴れてきた/きりがはれてきた 日差しが強まった/ひざしがつよまった 向かい風が弱い/むかいかぜがよわい 丘の頂は無人/おかのいただきはむじん
      残りの矢を数える/のこりのやをかぞえる 夕暮れまで観測/ゆうぐれまでかんそく 続きを記録/つづきをきろく 距離は目測/きょりはもくそく 手前に目盛り/てまえにめもり
      屋根の上から/やねのうえから 日陰のうちに/ひかげのうちに 射角は十分か/しゃかくはじゅうぶんか 旗は見分けたか/はたはみわけたか 霧が切れるまで/きりがきれるまで
      風に気を配って/かぜにきをくばって 上から見渡そう/うえからみわたそう 方位磁石を貸して/ほういじしゃくをかして 窓辺に寄りすぎない/まどべによりすぎない 視界を遮るな/しかいをさえぎるな
      雲が流れるほうへ/くもがながれるほうへ
    `),
    support: words(`支援/しえん 通信/つうしん 救援/きゅうえん 妨害/ぼうがい 足止め/あしどめ 物資を運べ/ぶっしをはこべ 補給班を呼べ/ほきゅうはんをよべ 交代を知らせろ/こうたいをしらせろ 集中を切らすな/しゅうちゅうをきらすな
      糧食/りょうしょく 予備/よび 物資/ぶっし 整備/せいび 休養/きゅうよう
      担架/たんか 救護/きゅうご 薬箱/くすりばこ 荷札/にふだ 連絡/れんらく
      箱ごと運ぶ/はこごとはこぶ 封印を貼る/ふういんをはる 帳面に書き込む/ちょうめんにかきこむ 天幕をたたむ/てんまくをたたむ 水筒を満たす/すいとうをみたす
      道具がそろった/どうぐがそろった 荷台の綱を締める/にだいのつなをしめる 布が乾いた/ぬのがかわいた 薪の用意はできた/まきのよういはできた 包みがほどけた/つつみがほどけた
      荷車を一台追加/にぐるまをいちだいついか 包帯は手元に/ほうたいはてもとに 夕食は温かいうちに/ゆうしょくはあたたかいうちに 負傷者はこちらへ/ふしょうしゃはこちらへ 替えの靴下をどうぞ/かえのくつしたをどうぞ
      洗い場は順番に/あらいばはじゅんばんに 予備の車輪は奥/よびのしゃりんはおく 毛布は一人一枚/もうふはひとりいちまい 干し肉は三日分/ほしにくはみっかぶん 樽は空っぽ/たるはからっぽ
      届け先は合っているか/とどけさきはあっているか 宛名が読めるか/あてながよめるか 空き箱はあるか/あきばこはあるか 手の空いた人から/てのあいたひとから 使う分だけ/つかうぶんだけ
      雨で濡らさない/あめでぬらさない 壺を傾けるな/つぼをかたむけるな 温かいものから配ろう/あたたかいものからくばろう 重い箱は二人で/おもいはこはふたりで 足りない分を教えて/たりないぶんをおしえて
      ここで補給を済ませて/ここでほきゅうをすませて
    `),
    siege: words(`包囲/ほうい 城門/じょうもん 攻城/こうじょう 制圧/せいあつ 一斉攻撃/いっせいこうげき 敵陣を崩せ/てきじんをくずせ 攻勢に出ろ/こうせいにでろ 前線を押し上げろ/ぜんせんをおしあげろ 守備隊を分けろ/しゅびたいをわけろ
      外堀/そとぼり 内堀/うちぼり 跳ね橋/はねばし 見張り台/みはりだい 攻め手/せめて
      天守/てんしゅ 本丸/ほんまる 城下/じょうか 櫓/やぐら 門前/もんぜん
      外堀の手前に/そとぼりのてまえに 北門の脇へ/きたもんのわきへ 城壁沿いの道へ/じょうへきぞいのみちへ 城下の広場まで/じょうかのひろばまで 櫓の陰で待つ/やぐらのかげでまつ
      堀をぐるりと回る/ほりをぐるりとまわる 天守が見えた/てんしゅがみえた 鉄格子が上がった/てつごうしがあがった 城内から鐘の音/じょうないからかねのおと 塔に大きな旗/とうにおおきなはた
      門番が応答/もんばんがおうとう 縄ばしごを準備/なわばしごをじゅんび 外壁の周囲を偵察/がいへきのしゅういをていさつ 大通りは見通せる/おおどおりはみとおせる 城下の通りは静か/じょうかのとおりはしずか
      攻城塔は進んだか/こうじょうとうはすすんだか 中庭は広いか/なかにわはひろいか 裏門は開いているか/うらもんはあいているか 城壁はまだ遠い/じょうへきはまだとおい 鐘が鳴るまで/かねがなるまで
      縄の端を結ぶ/なわのはしをむすぶ 木箱を横に置く/きばこをよこにおく 城門をこじ開ける/じょうもんをこじあける 堀の深さを測る/ほりのふかさをはかる 仕掛けが動いた/しかけがうごいた
      扉の前で固まるな/とびらのまえでかたまるな はしごを揺らさない/はしごをゆらさない 城内の見取り図を/じょうないのみとりずを 高い壁は大回り/たかいかべはおおまわり 橋の上で一列に/はしのうえでいちれつに
      城下町が見渡せる/じょうかまちがみわたせる
    `),
  };
  const rolePack = {m: "advance", r: "advance", s: "advance", w: "guard", b: "guard",
    l: "range", u: "range", c: "support", h: "siege", a: "siege"};
  const bossWords = words(`総攻撃/そうこうげき 本陣/ほんじん 反攻/はんこう 決戦/けっせん 増援に備えろ/ぞうえんにそなえろ 最後の防衛線/さいごのぼうえいせん 本陣を制圧/ほんじんをせいあつ 全隊前進/ぜんたいぜんしん
      最終局面/さいしゅうきょくめん 総力戦/そうりょくせん 決着/けっちゃく 大詰め/おおづめ ここが正念場/ここがしょうねんば
      最後の一押し/さいごのひとおし 残るは本陣/のこるはほんじん 援軍が間に合った/えんぐんがまにあった 旗が振られた/はたがふられた 全隊に伝達/ぜんたいにでんたつ
      ここは踏ん張りどころ/ここはふんばりどころ まだ気を抜くな/まだきをぬくな 味方がそろうまで/みかたがそろうまで 決着は目の前/けっちゃくはめのまえ 総員の無事を確認/そういんのぶじをかくにん
      最後まで足並みを/さいごまであしなみを ここからが本番/ここからがほんばん
    `);

  // 各拠点20題。土地ごとの題材は一つの拠点で一度だけ使う。
  const localPrompts = {
    chiba: {
      1: `
        千葉市/ちばし 幕張メッセ/まくはりめっせ 稲毛海岸/いなげかいがん 加曽利貝塚/かそりかいづか 亥鼻城/いのはなじょう
        千葉神社/ちばじんじゃ 検見川神社/けみがわじんじゃ 昭和の森/しょうわのもり 泉自然公園/いずみしぜんこうえん 青葉の森/あおばのもり
        海浜幕張/かいひんまくはり 花見川/はなみがわ 蘇我駅/そがえき 土気城跡/とけじょうあと 大賀ハスが咲く綿打池/おおがはすがさくわたうちいけ
        空を走る懸垂型モノレール/そらをはしるけんすいがたものれーる いなげの浜に広がる白い砂/いなげのはまにひろがるしろいすな ポートタワーが照らす湾岸夜景/ぽーとたわーがてらすわんがんやけい 東京湾へ注ぐ都川のほとり/とうきょうわんへそそぐみやこがわのほとり 千葉常胤ゆかりの城下と千葉寺/ちばつねたねゆかりのじょうかとせんようじ
      `,
      2: `
        市原市/いちはらし チバニアン/ちばにあん 小湊鉄道/こみなとてつどう 里山トロッコ/さとやまとろっこ 高滝湖/たかたきこ
        梅ヶ瀬渓谷/うめがせけいこく 姉崎神社/あねさきじんじゃ 五井駅/ごいえき 八幡宿/やわたじゅく 鶴舞公園/つるまいこうえん
        ちはら台/ちはらだい 上総牛久/かずさうしく 月崎駅/つきざきえき 市原ぞうの国/いちはらぞうのくに 田淵に露出する地磁気逆転地層/たぶちにろしゅつするちじきぎゃくてんちそう
        菜の花畑を走る赤い気動車/なのはなばたけをはしるあかいきどうしゃ 大福山から見渡す緑の房総/だいふくやまからみわたすみどりのぼうそう 養老川が刻む紅葉の渓谷/ようろうがわがきざむこうようのけいこく 大久保駅の銀杏が色づく秋/おおくぼえきのいちょうがいろづくあき 上総国分寺跡に響く古の風/かずさこくぶんじあとにひびくいにしえのかぜ
      `,
      3: `
        浦安市/うらやすし 舞浜/まいはま 新浦安/しんうらやす 境川/さかいがわ 清瀧神社/せいりゅうじんじゃ
        豊受神社/とようけじんじゃ 猫実/ねこざね 当代島/とうだいじま 明海/あけみ 高洲海浜公園/たかすかいひんこうえん
        焼きあさり/やきあさり べか舟/べかぶね 焼きはまぐり/やきはまぐり 鉄鋼通り/てっこうどおり 漁師町の面影残す堀江の路地/りょうしまちのおもかげのこすほりえのろじ
        ヤシ並木が続く日の出の海辺/やしなみきがつづくひのでのうみべ 神輿が練り歩く浦安三社祭/みこしがねりあるくうらやすさんじゃまつり あさりの佃煮が香る元町/あさりのつくだにがかおるもとまち 旧江戸川河口の富士見の堤/きゅうえどがわかこうのふじみのつつみ 宇田川家住宅が語る漁村の記憶/うだがわけじゅうたくがかたるぎょそんのきおく
      `,
      4: `
        市川市/いちかわし 本八幡/もとやわた 行徳/ぎょうとく 国府台/こうのだい 真間の手児奈/ままのてこな
        葛飾八幡宮/かつしかはちまんぐう 中山法華経寺/なかやまほけきょうじ 里見公園/さとみこうえん 弘法寺/ぐほうじ じゅん菜池緑地/じゅんさいいけりょくち
        行徳神輿/ぎょうとくみこし 大町梨街道/おおまちなしがいどう 妙典/みょうでん 原木中山/ばらきなかやま 千本公孫樹がそびえる八幡の境内/せんぼんいちょうがそびえるやわたのけいだい
        ハゼ釣りの小舟浮かぶ放水路/はぜづりのこぶねうかぶほうすいろ 野鳥の楽園を守る行徳の湿地/やちょうのらくえんをまもるぎょうとくのしっち アイリンクタウンから望む富士山/あいりんくたうんからのぞむふじさん 永井荷風も歩いた八幡の藪知らず/ながいかふうもあるいたやわたのやぶしらず 伏姫桜が枝を広げる真間山/ふせひめざくらがえだをひろげるままさん
      `,
      5: `
        習志野市/ならしのし 津田沼/つだぬま 谷津干潟/やつひがた 谷津バラ園/やつばらえん 京成大久保/けいせいおおくぼ
        実籾本郷公園/みもみほんごうこうえん 菊田神社/きくたじんじゃ 茜浜緑地/あかねはまりょくち 香澄公園/かすみこうえん 鷺沼城跡/さぎぬまじょうあと
        実籾駅/みもみえき 袖ケ浦団地/そでがうらだんち 新習志野駅/しんならしのえき 大原神社/おおはらじんじゃ 渡り鳥が集う谷津の湿原/わたりどりがつどうやつのしつげん
        色とりどりの薔薇が咲く庭園/いろとりどりのばらがさくていえん 日本のソーセージ製法伝来の地/にほんのそーせーじせいほうでんらいのち 明治の騎兵連隊ゆかりの練兵場/めいじのきへいれんたいゆかりのれんぺいじょう 吹奏楽が響き合う音楽のまち/すいそうがくがひびきあうおんがくのまち 茜浜から眺める湾岸の夕映え/あかねはまからながめるわんがんのゆうばえ
      `,
      6: `
        八千代市/やちよし 八千代台/やちよだい 勝田台/かつただい 京成バラ園/けいせいばらえん 八千代緑が丘/やちよみどりがおか
        道の駅やちよ/みちのえきやちよ 米本城跡/よなもとじょうあと 源右衛門鍋/げんえもんなべ 大和田/おおわだ ゆりのき台/ゆりのきだい
        正覚院/しょうかくいん 村上駅/むらかみえき 桑納川/かんのうがわ 新川の桜/しんかわのさくら 日本初の公団団地八千代台/にほんはつのこうだんだんちやちよだい
        新川の両岸を染める千本桜/しんかわのりょうがんをそめるせんぼんざくら 彼岸花が群生する村上の緑地/ひがんばながぐんせいするむらかみのりょくち 高津比咩神社の古式ゆかしき祭礼/たかつひめじんじゃのこしきゆかしきさいれい 印旛放水路にかかる阿宗橋の夕景/いんばほうすいろにかかるあそうばしのゆうけい 島田の獅子舞が豊穣を祈る秋/しまだのししまいがほうじょうをいのるあき
      `,
      7: `
        鎌ケ谷市/かまがやし 新鎌ケ谷/しんかまがや 鎌ケ谷大仏/かまがやだいぶつ 初富/はつとみ 北初富/きたはつとみ
        くぬぎ山/くぬぎやま 貝柄山公園/かいがらやまこうえん 道野辺八幡宮/みちのべはちまんぐう 右京塚神社/うきょうづかじんじゃ 中沢/なかざわ
        佐津間/さつま 大津川/おおつがわ 市制記念公園/しせいきねんこうえん 鎌ケ谷スタジアム/かまがやすたじあむ 四つの路線が交わる交通の要衝/よっつのろせんがまじわるこうつうのようしょう
        江戸の小金牧に残る野馬土手/えどのこがねまきにのこるのまどて 白い梨の花が揺れる北総台地/しろいなしのはながゆれるほくそうだいち 若き選手たちが汗を流す球場/わかきせんしゅたちがあせをながすきゅうじょう 台座に鎮座する青銅の大仏/だいざにちんざするせいどうのだいぶつ 幸水や豊水が実る秋の直売所/こうすいやほうすいがみのるあきのちょくばいじょ
      `,
      8: `
        松戸市/まつどし 戸定邸/とじょうてい 矢切の渡し/やぎりのわたし 本土寺/ほんどじ 東漸寺/とうぜんじ
        萬満寺/まんまんじ 新松戸/しんまつど 北小金/きたこがね 馬橋/まばし 小金城跡/こがねじょうあと
        矢切ねぎ/やぎりねぎ 野菊の墓/のぎくのはか 常盤平/ときわだいら 八柱駅/やばしらえき 二十一世紀の森と広場の芝生/にじゅういっせいきのもりとひろばのしばふ
        徳川昭武が暮らした戸定の丘/とくがわあきたけがくらしたとじょうのおか あじさいが境内を彩る本土寺/あじさいがけいだいをいろどるほんどじ 木造の手漕ぎ舟で渡る江戸川/もくぞうのてこぎぶねでわたるえどがわ 旅人が行き交った小金宿の並木/たびびとがいきかったこがねしゅくのなみき 河津桜が春を告げる坂川沿い/かわづざくらがはるをつげるさかがわぞい
      `,
      9: `
        流山市/ながれやまし 流山本町/ながれやまほんちょう 白みりん/しろみりん 利根運河/とねうんが おおたかの森/おおたかのもり
        南流山/みなみながれやま 初石/はついし 江戸川台/えどがわだい 赤城神社/あかぎじんじゃ 一茶双樹記念館/いっさそうじゅきねんかん
        運河駅/うんがえき 市野谷の森/いちのやのもり 平和台駅/へいわだいえき 諏訪神社/すわじんじゃ 江戸川と利根川を結んだ明治の運河/えどがわととねがわをむすんだめいじのうんが
        切り絵行灯が白壁蔵を照らす夜/きりえあんどんがしらかべぐらをてらすよる 小林一茶が通った俳諧の記念館/こばやしいっさがかよったはいかいのきねんかん 新選組の近藤勇が陣を敷いた跡/しんせんぐみのこんどういさみがじんをしいたあと 大しめ縄が掛かる赤城の拝殿/おおしめなわがかかるあかぎのはいでん 甘い本みりんを育んだ水運の街/あまいほんみりんをはぐくんだすいうんのまち
      `,
      10: `
        野田市/のだし 関宿水閘門/せきやどすいこうもん 櫻木神社/さくらぎじんじゃ 愛宕神社/あたごじんじゃ 梅郷/うめさと
        川間/かわま 七光台/ななこうだい 愛宕駅/あたごえき 野田市駅/のだしえき こうのとりの里/こうのとりのさと
        野田のつく舞/のだのつくまい 醤油煎餅/しょうゆせんべい 黒酢米/くろずまい 関宿藩/せきやどはん レンガの醤油蔵が並ぶ醸造の街/れんがのしょうゆぐらがならぶじょうぞうのまち
        大河の分岐点に立つ関宿城跡/たいがのぶんきてんにたつせきやどじょうあと 清水の杜に佇む古刹金乗院/しみずのもりにたたずむこさつこんじょういん 鈴木貫太郎の生涯を伝える館/すずきかんたろうのしょうがいをつたえるやかた 川沿いの肥沃な畑で実る枝豆/かわぞいのひよくなはたけでみのるえだまめ 高い柱の上で舞う伝統の雨乞い/たかいはしらのうえでまうでんとうのあまごい
      `,
      11: `
        柏市/かしわし 柏の葉公園/かしわのはこうえん 布施弁天/ふせべんてん 増尾城址/ますおじょうし 北柏/きたかしわ
        豊四季/とよしき 高柳/たかやなぎ 逆井/さかさい 沼南/しょうなん 柏まつり/かしわまつり
        こんぶくろ池/こんぶくろいけ 手賀の丘公園/てがのおかこうえん 日立台/ひたちだい 大堀川/おおほりがわ 風車と花畑が迎えるあけぼの山/ふうしゃとはなばたけがむかえるあけぼのやま
        サッカーの熱気が満ちる日立台の夜/さっかーのねっきがみちるひたちだいのよる 高台に建つ関東三弁天の古刹/たかだいにたつかんとうさんべんてんのこさつ みずみずしい白い小かぶの産地/みずみずしいしろいこかぶのさんち 長屋門が残る花野井の吉田家/ながやもんがのこるはなのいのよしだけ 大堀川沿いの桜並木を歩く春/おおほりがわぞいのさくらなみきをあるくはる
      `,
      12: `
        我孫子市/あびこし 手賀沼公園/てがぬまこうえん 手賀大橋/てがおおはし 鳥の博物館/とりのはくぶつかん 旧村川別荘/きゅうむらかわべっそう
        天王台/てんのうだい 湖北/こほく 布佐/ふさ 新木/あらき 竹内神社/たけうちじんじゃ
        柴崎神社/しばさきじんじゃ 水の館/みずのやかた 唐揚げそば/からあげそば 東我孫子/ひがしあびこ 志賀直哉が暮らした手賀沼のほとり/しがなおやがくらしたてがぬまのほとり
        湖面に大輪が咲く手賀沼花火/こめんにたいりんがさくてがぬまはなび 楚人冠と文豪が集った文学館/そじんかんとぶんごうがつどったぶんがくかん コブハクチョウが泳ぐ沼の遊歩道/こぶはくちょうがおよぐぬまのゆうほどう 野鳥研究を担う山階研究所/やちょうけんきゅうをになうやましなけんきゅうじょ 嘉納治五郎が愛した高台の三樹荘/かのうじごろうがあいしたたかだいのさんじゅそう
      `,
      13: `
        船橋市/ふなばしし 西船橋/にしふなばし 二宮神社/にのみやじんじゃ 船橋大神宮/ふなばしだいじんぐう 中山競馬場/なかやまけいばじょう
        アンデルセン公園/あんでるせんこうえん 北習志野/きたならしの 薬円台/やくえんだい 二和向台/ふたわむこうだい 行田公園/ぎょうだこうえん
        高根木戸/たかねきど 御滝不動尊/おたきふどうそん ばか面おどり/ばかめんおどり ほんびのす貝/ほんびのすがい 干潟の生き物が息づく三番瀬の海/ひがたのいきものがいきづくさんばんぜのうみ
        意富比神社の境内に残る灯明台/おおひじんじゃのけいだいにのこるとうみょうだい 十三の橋が架かる海老川の桜/じゅうさんのはしがかかるえびがわのさくら 西船が誇る特産の小松菜/にしふながほこるとくさんのこまつな 円形道路が往時を語る行田/えんけいどうろがおうじをかたるぎょうだ 縄文の暮らしを伝える飛ノ台/じょうもんのくらしをつたえるとびのだい
      `,
      14: `
        白井市/しろいし 西白井/にししろい 白井駅/しろいえき 木下街道/きおろしかいどう 鮮魚街道/なまかいどう
        宗像神社/むなかたじんじゃ 鳥見神社/とりみじんじゃ 神々廻/ししば 延命寺/えんめいじ 白井木戸公園/しろいきどこうえん
        神崎川/かんざきがわ 二重川/ふたえがわ 滝田家住宅/たきたけじゅうたく 清戸の泉/きよどのいずみ 北総の果樹園を彩る白い梨/ほくそうのかじゅえんをいろどるしろいなし
        利根川の魚を江戸へ運んだ古道/とねがわのさかなをえどへはこんだこどう 文化会館のドームで眺める星空/ぶんかかいかんのどーむでながめるほしぞら 今井の桜並木が谷津田を飾る春/いまいのさくらなみきがやつだをかざるはる 粘りの強い自然薯が実る平塚/ねばりのつよいじねんじょがみのるひらつか 七次川沿いに広がる憩いの森/ななつぎがわぞいにひろがるいこいのもり
      `,
      15: `
        印西市/いんざいし 千葉ニュータウン/ちばにゅーたうん 印西牧の原/いんざいまきのはら 印旛日本医大/いんばにほんいだい 木下駅/きおろしえき
        小林駅/こばやしえき 松虫寺/まつむしでら 結縁寺/けつえんじ 牧の原公園/まきのはらこうえん 泉倉寺/せんぞうじ
        草深の森/そうふけのもり 木下貝層/きおろしかいそう 木下せんべい/きおろしせんべい 手賀川/てががわ 樹齢三百年の吉高の大桜/じゅれいさんびゃくねんのよしたかのおおざくら
        冬に白鳥が飛来する本埜の里/ふゆにはくちょうがひらいするもとののさと 利根舟運で栄えた木下河岸/とねしゅううんでさかえたきおろしがし 松虫姫の伝説が残る薬師堂/まつむしひめのでんせつがのこるやくしどう 四季の花が咲く北総花の丘/しきのはながさくほくそうはなのおか 印旛沼のほとりに佇むナウマン象/いんばぬまのほとりにたたずむなうまんぞう
      `,
      16: `
        栄町/さかえまち 房総のむら/ぼうそうのむら 龍角寺/りゅうかくじ 岩屋古墳/いわやこふん 浅間山古墳/せんげんやまこふん
        安食駅/あじきえき ドラムの里/どらむのさと 将監川/しょうげんがわ 長門川/ながとがわ 印旛水門/いんばすいもん
        大鷲神社/おおわしじんじゃ どらまめ/どらまめ 矢口/やぐち 安食卜杭/あじきぼっくい 江戸の商家が並ぶ房総の体験村/えどのしょうかがならぶぼうそうのたいけんむら
        雨乞い龍が伝わる白鳳の古寺/あまごいりゅうがつたわるはくほうのこじ 利根川ゆうゆう公園の広い青空/とねがわゆうゆうこうえんのひろいあおぞら 龍角寺古墳群の巨大な方墳/りゅうかくじこふんぐんのきょだいなほうふん 黒豆アイスクリームと大粒黒大豆/くろまめあいすくりーむとおおつぶくろだいず 安食の渡し跡に吹く川の爽風/あじきのわたしあとにふくかわのそうふう
      `,
      17: `
        四街道市/よつかいどうし 四街道駅/よつかいどうえき 物井駅/ものいえき 鹿放ケ丘/ろっぽうがおか 和良比/わらび
        皇産霊神社/みむすびじんじゃ 福星寺/ふくしょうじ 吉岡/よしおか 栗山ハス田/くりやまはすだ たろやまの郷/たろやまのさと
        もねの里/もねのさと 亀崎/かめざき 鹿渡/しかわたし 和良比はだか祭り/わらびはだかまつり 四つの街道が交わる道標の街/よっつのかいどうがまじわるどうひょうのまち
        泥田で豊穣を祈る勇壮な祭り/どろたでほうじょうをいのるゆうそうなまつり 砲兵学校の歴史を伝えるガス灯/ほうへいがっこうのれきしをつたえるがすとう 枝垂れ桜が揺れる福星寺の境内/しだれざくらがゆれるふくしょうじのけいだい 物井の里山を包む秋の夕暮れ/ものいのさとやまをつつむあきのゆうぐれ 赤土が甘みを育むさつまいも/あかつちがあまみをはぐくむさつまいも
      `,
      18: `
        佐倉市/さくらし 佐倉城址公園/さくらじょうしこうえん 武家屋敷通り/ぶけやしきどおり ひよどり坂/ひよどりざか ふるさと広場/ふるさとひろば
        志津/しづ 京成臼井/けいせいうすい ユーカリが丘/ゆーかりがおか 臼井城跡/うすいじょうあと 旧堀田邸/きゅうほったてい
        順天堂記念館/じゅんてんどうきねんかん 麻賀多神社/まかたじんじゃ 佐倉茶/さくらちゃ 草ぶえの丘/くさぶえのおか オランダ風車と春のチューリップ/おらんだふうしゃとはるのちゅーりっぷ
        竹林が武家屋敷へ続く坂道/ちくりんがぶけやしきへつづくさかみち 佐藤泰然が蘭方医学を説いた塾跡/さとうたいぜんがらんぽういがくをといたじゅくあと 国立歴史民俗博物館/こくりつれきしみんぞくはくぶつかん バラ園の甘い香りが漂う丘の庭園/ばらえんのあまいかおりがただようおかのていえん 鹿島川が印旛沼へ注ぐ夕暮れ/かしまがわがいんばぬまへそそぐゆうぐれ
      `,
      19: `
        酒々井町/しすいまち 酒々井の井戸/しすいのいど 本佐倉城/もとさくらじょう 南酒々井/みなみしすい 酒々井宿/しすいじゅく
        飯沼本家/いいぬまほんけ 甲子の地酒/きのえねのじざけ 上岩橋/かみいわはし 飯積/いいづみ 墨の里/すみのさと
        円福院/えんぷくいん 東光寺/とうこうじ 旧佐倉道/きゅうさくらどう しすい下宿/しすいしもじゅく 千葉氏最後の居城の本佐倉城跡/ちばしさいごのきょじょうのもとさくらじょうあと
        孝子伝説が息づくさけのいの碑/こうしでんせつがいきづくさけのいのひ 土塁と空堀が残る城山/どるいとからぼりがのこるしろやま 成田街道の宿場で栄えた町並み/なりたかいどうのしゅくばでさかえたまちなみ 大型アウトレットで賑わう週末/おおがたあうとれっとでにぎわうしゅうまつ 湧水に恵まれた印旛の田園風景/ゆうすいにめぐまれたいんばのでんえんふうけい
      `,
      20: `
        八街市/やちまたし 落花生ぼっち/らっかせいぼっち ピーナッツバター/ぴーなっつばたー おおまさり/おおまさり 千葉半立/ちばはんだち
        やちぼこり/やちぼこり 榎戸駅/えのきどえき 小谷流/こやる 八街駅/やちまたえき 八街神社/やちまたじんじゃ
        八街にんじん/やちまたにんじん 八街生姜/やちまたしょうが 交進/こうしん 住野/すみの 畑に並ぶ円錐形のぼっち/はたけにならぶえんすいけいのぼっち
        春一番が砂を巻き上げるやちぼこり/はるいちばんがすなをまきあげるやちぼこり 炒りたてが香るピーナッツペースト/いりたてがかおるぴーなっつぺーすと ほくほくした大粒のゆで落花生/ほくほくしたおおつぶのゆでらっかせい 愛犬と芝生を駆ける小谷流の里/あいけんとしばふをかけるこやるのさと 開墾の歴史を伝える赤土の畑/かいこんのれきしをつたえるあかつちのはたけ
      `,
      21: `
        富里市/とみさとし 富里スイカ/とみさとすいか スイカロードレース/すいかろーどれーす 末廣農場/すえひろのうじょう 七栄/ななえ
        日吉台/ひよしだい 根木名/ねきな 駒形/こまがた 高松/たかまつ 根木名の獅子舞/ねきなのししまい
        すいか模様/すいかもよう 御料牧場/ごりょうぼくじょう 十倉/とくら 久能/くのう 給水所で味わうスイカロードレース/きゅうすいじょであじわうすいかろーどれーす
        しま模様のガスタンクが立つ丘/しまもようのがすたんくがたつおか 明治の農業史を伝える末廣農場/めいじののうぎょうしをつたえるすえひろのうじょう しゃりっと甘い赤い果肉の富里すいか/しゃりっとあまいあかいかにくのとみさとすいか 赤土が育む甘い野菜の畑/あかつちがはぐくむあまいやさいのはたけ 皇室ゆかりの牧場と緑の並木/こうしつゆかりのぼくじょうとみどりのなみき
      `,
      22: `
        成田市/なりたし 新勝寺/しんしょうじ 成田山/なりたさん 成田空港/なりたくうこう 三里塚/さんりづか
        宗吾霊堂/そうごれいどう さくらの山/さくらのやま 成田祇園祭/なりたぎおんさい 鉄砲漬/てっぽうづけ 栗蒸し羊羹/くりむしようかん
        公津の杜/こうづのもり 下総松崎/しもうさまんざき 滑河観音/なめがわかんのん 坂田ヶ池/さかたがいけ うなぎの香りが誘う表参道/うなぎのかおりがさそうおもてさんどう
        桜並木の上を飛行機が飛ぶ公園/さくらなみきのうえをひこうきがとぶこうえん 朱塗りの三重塔がそびえる新勝寺/しゅぬりのさんじゅうのとうがそびえるしんしょうじ 山車と屋台が駆ける祇園祭/だしとやたいがかけるぎおんさい 青唐辛子を白瓜に詰めた鉄砲漬/あおとうがらしをしろうりにつめたてっぽうづけ 義民佐倉惣五郎を祀る宗吾霊堂/ぎみんさくらそうごろうをまつるそうごれいどう
      `,
      23: `
        神崎町/こうざきまち 発酵の里/はっこうのさと なんじゃもんじゃの木/なんじゃもんじゃのき 神崎神社/こうざきじんじゃ 下総神崎駅/しもうさこうざきえき
        鍋店/なべだな 寺田本家/てらだほんけ 発酵まつり/はっこうまつり 神崎大橋/こうざきおおはし 大浦沼/おおうらぬま
        米麹/こめこうじ 自然酒/しぜんしゅ 蔵付き菌/くらつききん 甘酒づくり/あまざけづくり 古い酒蔵が並ぶこうざきの道/ふるいさかぐらがならぶこうざきのみち
        大きなクスノキが覆う古社の境内/おおきなくすのきがおおうこしゃのけいだい 水戸光圀が名付けたなんじゃもんじゃ/みとみつくにがなづけたなんじゃもんじゃ 天然の乳酸菌で醸す自然酒/てんねんのにゅうさんきんでかもすしぜんしゅ 春の蔵開きで地酒を味わう通り/はるのくらびらきでじざけをあじわうとおり 味噌や醤油の蔵が並ぶ川沿い/みそやしょうゆのくらがならぶかわぞい
      `,
      24: `
        香取市/かとりし 香取神宮/かとりじんぐう 忠敬橋/ただたかばし 佐原の大祭/さわらのたいさい 佐原の山車/さわらのだし
        樋橋/とよはし 小野川/おのがわ あやめパーク/あやめぱーく 十二橋めぐり/じゅうにきょうめぐり 小見川/おみがわ
        黒部川/くろべがわ 府馬の大クス/ふまのおおくす 観福寺/かんぷくじ 要石/かなめいし 大杉の参道が続く香取神宮/おおすぎのさんどうがつづくかとりじんぐう
        小野川の蔵造りと樋橋のしぶき/おのがわのくらづくりととよはしのしぶき 伊能忠敬の測量と旧宅/いのうただたかのそくりょうときゅうたく 山車と囃子が小江戸に響く秋の大祭/だしとはやしがこえどにひびくあきのたいさい さっぱ舟で水路を巡る水郷の風景/さっぱぶねですいろをめぐるすいごうのふうけい 栗源の芋と山倉の鮭祭り/くりもとのいもとやまくらのさけまつり
      `,
      25: `
        多古町/たこまち 多古米/たこまい あじさい公園/あじさいこうえん 栗山川/くりやまがわ 日本寺/にちほんじ
        中村檀林/なかむらだんりん しいかご舞/しいかごまい 多古祇園祭/たこぎおんさい やまと芋/やまといも さっぱ舟遊覧/さっぱぶねゆうらん
        飯笹/いいざさ 染井/そめい 妙光寺/みょうこうじ 多古藩陣屋/たこはんじんや 水田が育む甘みの多古米/すいでんがはぐくむあまみのたこまい
        一万株のあじさいが咲く川の遊歩道/いちまんかぶのあじさいがさくかわのゆうほどう 柱の上で猿の面が舞うしいかご舞/はしらのうえでさるのめんがまうしいかごまい 光悦の扁額が伝わる日本寺/こうえつのへんがくがつたわるにちほんじ 強い粘りと風味が自慢のやまと芋/つよいねばりとふうみがじまんのやまといも 米俵を担ぐあじさいの行列/こめだわらをかつぐあじさいのぎょうれつ
      `,
      26: `
        東庄町/とうのしょうまち 東大社/とうたいしゃ 笹川/ささがわ 夏目の堰/なつめのせき 雲井岬/くもいみさき
        下総橘/しもうさたちばな 舟戸/ふなと ヤマトシジミ/やまとしじみ 天保水滸伝/てんぽうすいこでん 笹川繁蔵/ささがわしげぞう
        諏訪大神/すわだいじん アイベリー/あいべりー 東の匠/とうのたくみ 石出/いしで 白鳥が羽を休める夏目の堰/はくちょうがはねをやすめるなつめのせき
        天保水滸伝が息づく笹川/てんぽうすいこでんがいきづくささがわ ツツジが咲く雲井岬の丘/つつじがさくくもいみさきのおか 利根川の汽水域で育つヤマトシジミ/とねがわのきすいいきでそだつやまとしじみ 大神幸祭を伝える東大社/だいじんこうさいをつたえるとうたいしゃ 相撲で賑わう諏訪大神の祭り/すもうでにぎわうすわだいじんのまつり
      `,
      27: `
        匝瑳市/そうさし 八日市場/ようかいちば 飯高寺/はんこうじ 飯高檀林跡/いいだかだんりんあと 匝瑳の植木/そうさのうえき
        植木の里/うえきのさと 老尾神社/おいおじんじゃ 八重垣神社/やえがきじんじゃ 飯倉駅/いいぐらえき 野手浜/のではま
        堀川浜/ほりかわはま 天神山公園/てんじんやまこうえん イヌマキ/いぬまき 吉崎浜/よしざきはま 大杉が囲む古刹の飯高檀林/おおすぎがかこむこさつのいいだかだんりん
        猫が迎える松山庭園美術館/ねこがむかえるまつやまていえんびじゅつかん 美しく刈り込んだイヌマキの並木/うつくしくかりこんだいぬまきのなみき おはやしが響く八重垣の祇園祭/おはやしがひびくやえがきのぎおんさい 古刹の講堂が佇む飯高寺/こさつのこうどうがたたずむはんこうじ 潮風が心地よい野手浜海岸/しおかぜがここちよいのではまかいがん
      `,
      28: `
        旭市/あさひし 飯岡刑部岬/いいおかぎょうぶみさき 飯岡灯台/いいおかとうだい 矢指ヶ浦/やさしがうら 椿海/つばきのうみ
        干潟八万石/ひがたはちまんごく 大原幽学/おおはらゆうがく 干潟駅/ひがたえき 旭駅/あさひえき 玉崎神社/たまさきじんじゃ
        龍福寺/りゅうふくじ 袋公園/ふくろこうえん 飯岡メロン/いいおかめろん 岩井の滝不動/いわいのたきふどう 太平洋を望む飯岡刑部岬/たいへいようをのぞむいいおかぎょうぶみさき
        湖を干拓した干潟八万石/みずうみをかんたくしたひがたはちまんごく 協同組合を築いた大原幽学/きょうどうくみあいをきずいたおおはらゆうがく 砂像が浜に並ぶ夏の飯岡海岸/さぞうがはまにならぶなつのいいおかかいがん 断崖の西端から望む夕焼け/だんがいのせいたんからのぞむゆうやけ 甘い果汁が自慢の貴味メロン/あまいかじゅうがじまんのたかみめろん
      `,
      29: `
        銚子市/ちょうしし 犬吠埼/いぬぼうさき 銚子電鉄/ちょうしでんてつ ぬれ煎餅/ぬれせんべい 外川駅/とかわえき
        君ヶ浜/きみがはま 長崎鼻/ながさきはな 銚子ポートタワー/ちょうしぽーとたわー 飯沼観音/いいぬまかんのん 猿田神社/さるだじんじゃ
        海鹿島/あしかじま 笠上黒生/かさがみくろはえ 銚子つりきんめ/ちょうしつりきんめ 銚子大橋/ちょうしおおはし 岩場に荒波が砕ける犬吠埼/いわばにあらなみがくだけるいぬぼうさき
        キャベツ畑を抜けて走るローカル線/きゃべつばたけをぬけてはしるろーかるせん 醤油だれが染みたぬれ煎餅/しょうゆだれがしみたぬれせんべい 水平線が丸く見える丘の展望館/すいへいせんがまるくみえるおかのてんぼうかん 海食崖が続く君ヶ浜の道/かいしょくがいがつづくきみがはまのみち 木桶で仕込む港町の醤油蔵/きおけでしこむみなとまちのしょうゆぐら
      `,
      30: `
        芝山町/しばやままち 芝山仁王尊/しばやまにおうそん はにわ道/はにわみち 芝山千代田駅/しばやまちよだえき 殿塚古墳/とのづかこふん
        姫塚古墳/ひめづかこふん はにわ祭/はにわまつり 風和里しばやま/ふわりしばやま 観音教寺/かんのんきょうじ 芝山鉄道/しばやまてつどう
        高谷川/たかやがわ 境宮神社/さかいみやじんじゃ 菱田/ひしだ 木彫の仁王像/きぼりのにおうぞう 埴輪の像が並ぶはにわ道/はにわのぞうがならぶはにわみち
        火事泥棒除けを祈願する観音教寺/かじどろぼうよけをきがんするかんのんきょうじ 飛行機が目の前の航空博物館/ひこうきがめのまえのこうくうはくぶつかん 殿塚と姫塚が並ぶ古墳の杜/とのづかとひめづかがならぶこふんのもり 古代人が練り歩くはにわ祭/こだいじんがねりあるくはにわまつり 日本一短い路線の連絡鉄道/にほんいちみじかいろせんのれんらくてつどう
      `,
      31: `
        横芝光町/よこしばひかりまち 坂田城跡/さかたじょうあと 虫生/むしょう 鬼来迎/きらいごう 広済寺/こうさいじ
        屋形海岸/やかたかいがん 木戸浜/きどはま 横芝駅/よこしばえき 坂田池公園/さかたいけこうえん 篠本/ささもと
        鳥喰/とりはみ 上堺/かみさかい ひかりねぎ/ひかりねぎ 栗山川河口/くりやまがわかこう 白梅が咲き誇る坂田城の梅林/はくばいがさきほこるさかたじょうのばいりん
        地獄と極楽を舞う鬼来迎/じごくとごくらくをまうきらいごう 空堀が残る中世の坂田城跡/からぼりがのこるちゅうせいのさかたじょうあと 広済寺に伝わる古典仏教劇/こうさいじにつたわるこてんぶっきょうげき 松原の先に広がる屋形海岸/まつばらのさきにひろがるやかたかいがん 水辺を歩くふれあい坂田池/みずべをあるくふれあいさかたいけ
      `,
      32: `
        山武市/さんむし 成東/なるとう 成東のいちご/なるとうのいちご 蓮沼公園/はすぬまこうえん 本須賀海岸/もとすかかいがん
        殿下海岸/でんかかいがん 日向駅/ひゅうがえき 松尾駅/まつおえき 浪切不動院/なみきりふどういん 食虫植物/しょくちゅうしょくぶつ
        伊藤左千夫/いとうさちお 山武杉/さんぶすぎ 長光寺/ちょうこうじ 鳴浜/なるはま いちご狩りの農園が並ぶ通り/いちごがりののうえんがならぶとおり
        潮風と遊ぶ蓮沼海浜公園/しおかぜとあそぶはすぬまかいひんこうえん 懸崖造りが映える浪切不動院/けんがいづくりがはえるなみきりふどういん 伊藤左千夫が暮らした生家/いとうさちおがくらしたせいか 食虫植物が守られる湿地/しょくちゅうしょくぶつがまもられるしっち まっすぐ伸びる木肌の美しい山武杉/まっすぐのびるきはだのうつくしいさんぶすぎ
      `,
      33: `
        東金市/とうがねし 八鶴湖/はっかくこ 日吉神社/ひよしじんじゃ 雄蛇ヶ池/おじゃがいけ 東金御殿跡/とうがねごてんあと
        御成街道/おなりかいどう ときがね湖/ときがねこ 求名駅/ぐみょうえき 福俵/ふくたわら 東金駅/とうがねえき
        山王台公園/さんのうだいこうえん 最福寺/さいふくじ 本漸寺/ほんぜんじ 東金ぶどう郷/とうがねぶどうきょう 桜が水面に映える八鶴湖/さくらがみなもにはえるはっかくこ
        杉並木の参道が続く日吉神社/すぎなみきのさんどうがつづくひよしじんじゃ 家康の鷹狩りが伝わる御成街道/いえやすのたかがりがつたわるおなりかいどう 森に囲まれた水辺の雄蛇ヶ池/もりにかこまれたみずべのおじゃがいけ 平野と海を望む山王台公園/へいやとうみをのぞむさんのうだいこうえん 植木と旬の野菜が集まるみのりの郷/うえきとしゅんのやさいがあつまるみのりのさと
      `,
      34: `
        九十九里町/くじゅうくりまち 片貝漁港/かたかいぎょこう 片貝海岸/かたかいかいがん 作田川/さくだがわ いわしの郷/いわしのさと
        海の駅九十九里/うみのえきくじゅうくり いわし資料館/いわししりょうかん 焼きハマグリ/やきはまぐり ごま漬け/ごまづけ ながらみ/ながらみ
        不動堂海岸/ふどうどうかいがん 真亀/まがめ 豊海/とようみ 細草/ほそくさ 青いポストが迎える海の駅/あおいぽすとがむかえるうみのえき
        イワシが揚がる活気の片貝漁港/いわしがあがるかっきのかたかいぎょこう 伊能忠敬の生誕地記念公園/いのうただたかのせいたんちきねんこうえん 網で香ばしく焼く大粒ハマグリ/あみでこうばしくやくおおつぶはまぐり 酢とごまでイワシを締めた郷土の味/すとごまでいわしをしめたきょうどのあじ 作田川の河口に広がる砂浜/さくだがわのかこうにひろがるすなはま
      `,
      35: `
        大網白里市/おおあみしらさとし 白里の海/しらさとのうみ 白里海岸/しらさとかいがん 小中池/こなかいけ 季美の森/きみのもり
        永田/ながた 大網駅/おおあみえき 宮谷檀林/みやざくだんりん 本国寺/ほんこくじ ながた自然公園/ながたしぜんこうえん
        増穂/ますほ 瑞穂/みずほ 四天木/してんぎ 南玉/みなみだま 初日の出を拝む白里海岸/はつひのでをおがむしらさとかいがん
        森を駆ける長いローラー滑り台/もりをかけるながいろーらーすべりだい 古刹の学問所だった宮谷檀林/こさつのがくもんじょだったみやざくだんりん 緑の丘に広がる季美の森/みどりのおかにひろがるきみのもり 二路線が交わる交通の大網駅/にろせんがまじわるこうつうのおおあみえき ホタルが棲む里山の自然公園/ほたるがすむさとやまのしぜんこうえん
      `,
      36: `
        白子町/しらこまち 白子温泉/しらこおんせん 白子玉ねぎ/しらこたまねぎ テニスの町/てにすのまち 中里海岸/なかざとかいがん
        古所/ふるところ 剃金/そりがね 南白亀川/なばきがわ 白子神社/しらこじんじゃ 黄金の湯/おうごんのゆ
        しらこ桜/しらこざくら ガーベラ団地/がーべらだんち 牛込/うしごめ 幸治/こうじ コートが並ぶ合宿とテニスの町/こーとがならぶがっしゅくとてにすのまち
        みずみずしい甘みの新玉ねぎ/みずみずしいあまみのしんたまねぎ ヨウ素を含む塩化物泉の黄金の湯/ようそをふくむえんかぶつせんのおうごんのゆ 早咲きの並木が続くしらこ桜/はやざきのなみきがつづくしらこざくら 色とりどりの花が咲くガーベラの里/いろとりどりのはながさくがーべらのさと 波乗り道路沿いの中里海岸/なみのりどうろぞいのなかざとかいがん
      `,
      37: `
        長生村/ちょうせいむら 一松海岸/ひとつまつかいがん 尼ヶ台総合公園/あまがだいそうごうこうえん ながいきトマト/ながいきとまと 八積駅/やつみえき
        七井土/なないど 一松神社/ひとつまつじんじゃ お的神事/おまとしんじ 信友/のぶとも 岩沼の獅子舞/いわぬまのししまい
        旬の里かねだ/しゅんのさとかねだ ながいきそば/ながいきそば 地引網/じびきあみ 太陽の里/たいようのさと 神主が弓を射る正月のお的式/かんぬしがゆみをいるしょうがつのおまとしき
        県内で唯一村にある八積駅/けんないでゆいいつむらにあるやつみえき 赤く実るながいきトマトの温室/あかくみのるながいきとまとのおんしつ 梯子の上で舞う岩沼の獅子/はしごのうえでまういわぬまのしし 潮風に揺れる尼ヶ台の芝生/しおかぜにゆれるあまがだいのしばふ 早春の浜辺に上がるながらみ貝/そうしゅんのはまべにあがるながらみがい
      `,
      38: `
        一宮町/いちのみやまち 玉前神社/たまさきじんじゃ 釣ヶ崎海岸/つりがさきかいがん 上総一ノ宮駅/かずさいちのみやえき 東浪見/とらみ
        志田下/しだした はだしの道/はだしのみち 上総十二社祭り/かずさじゅうにしゃまつり 一宮いちご/いちのみやいちご 一の鳥居/いちのとりい
        波乗り/なみのり 一宮館/いちのみやかん 神楽殿/かぐらでん 御来光の道/ごらいこうのみち 軍荼利山植物群落/ぐんだりさんしょくぶつぐんらく
        黒漆塗りが荘厳な玉前神社/くろうるしぬりがそうごんなたまさきじんじゃ 釣ヶ崎海岸に押し寄せる大波/つりがさきかいがんにおしよせるおおなみ 真夏の浜を駆ける神輿の行列/まなつのはまをかけるみこしのぎょうれつ サーファーが集う志田下の海/さーふぁーがつどうしだしたのうみ 太陽が昇る真東に立つ大鳥居/たいようがのぼるまひがしにたつおおとりい
      `,
      39: `
        睦沢町/むつざわまち 妙楽寺/みょうらくじ 道の駅むつざわ/みちのえきむつざわ つどいの郷/つどいのさと つどいの湯/つどいのゆ
        ほたるの里/ほたるのさと カリカリ梅/かりかりうめ シクラメン/しくらめん 上之郷/かみのごう 瑞沢川/みずさわがわ
        むつざわ米/むつざわまい オリーブの丘/おりーぶのおか 川島/かわしま 大日如来坐像/だいにちにょらいざぞう 豊かな水を湛える女ヶ堰/ゆたかなみずをたたえるおながせき
        平安仏を祀る古刹の妙楽寺/へいあんぶつをまつるこさつのみょうらくじ 初夏の川辺に舞う無数のほたる/しょかのかわべにまうむすうのほたる 温泉と直売所が並ぶつどいの郷/おんせんとちょくばいじょがならぶつどいのさと 肉厚で歯ごたえのあるカリカリ梅/にくあつではごたえのあるかりかりうめ 冬に赤い花を咲かせるシクラメン/ふゆにあかいはなをさかせるしくらめん
      `,
      40: `
        長柄町/ながらまち 長柄ダム/ながらだむ 市津湖/しづこ 生命の森/せいめいのもり 秋元牧場/あきもとぼくじょう
        道の駅ながら/みちのえきながら あいがも米/あいがもまい 長生き味噌/ながいきみそ 舞茸/まいたけ 長柄横穴群/ながらよこあなぐん
        眼蔵寺/がんぞうじ 胎蔵寺/たいぞうじ 権現森/ごんげんもり 自然薯/じねんじょ そばや味噌を味わう太陽ファーム/そばやみそをあじわうたいようふぁーむ
        満開の桜が水面に映る市津湖/まんかいのさくらがみなもにうつるしづこ 古墳の墓が並ぶ長柄横穴群/こふんのはかがならぶながらよこあなぐん 牧草地でのんびり過ごす馬の群れ/ぼくそうちでのんびりすごすうまのむれ 房総の湧水で育つあいがも米/ぼうそうのゆうすいでそだつあいがもまい 豊かな森に広がる滞在リゾート/ゆたかなもりにひろがるたいざいりぞーと
      `,
      41: `
        長南町/ちょうなんまち 笠森観音/かさもりかんのん 熊野の清水/ゆやのしみず 野見金公園/のみがねこうえん 長福寿寺/ちょうふくじゅじ
        芝原人形/しばはらにんぎょう 四方懸造/しほうかけづくり 吉ゾウくん/きちぞうくん ミハラシテラス/みはらしてらす 長南レンコン/ちょうなんれんこん
        笠森の森/かさもりのもり 庁南城跡/ちょうなんじょうあと 弘法の霊泉/こうぼうのれいせん 子授けの楠/こさずけのくす 岩の上にそびえる四方懸造の堂/いわのうえにそびえるしほうかけづくりのどう
        名水百選に選ばれた熊野の清水/めいすいひゃくせんにえらばれたゆやのしみず 野見金山から望む田園風景/のみがねやまからのぞむでんえんふうけい 素朴な彩りの芝原人形/そぼくないろどりのしばはらにんぎょう 黄金の象が福を招く長福寿寺/おうごんのぞうがふくをまねくちょうふくじゅじ 木々に守られた天然記念物の森/きぎにまもられたてんねんきねんぶつのもり
      `,
      42: `
        大多喜町/おおたきまち 大多喜城/おおたきじょう いすみ鉄道/いすみてつどう 粟又の滝/あわまたのたき 麻綿原高原/まめんばらこうげん
        本多忠勝/ほんだただかつ 城見ヶ丘駅/しろみがおかえき 上総中野駅/かずさなかのえき 西畑駅/にしはたえき 老川/おいかわ
        妙法生寺/みょうほうしょうじ たけのこ掘り/たけのこほり いのしし鍋/いのししなべ 商い資料館/あきないしりょうかん 本多忠勝が守った城下町/ほんだただかつがまもったじょうかまち
        菜の花畑を走るいすみ鉄道/なのはなばたけをはしるいすみてつどう 初夏の谷に紫陽花が咲く麻綿原/しょかのたににあじさいがさくまめんばら 滑らかな岩肌を落ちる粟又の滝/なめらかないわはだをおちるあわまたのたき 古い商家が並ぶ房総の小江戸/ふるいしょうかがならぶぼうそうのこえど 春を告げる里山の白子たけのこ/はるをつげるさとやまのしらこたけのこ
      `,
      43: `
        いすみ市/いすみし 大原漁港/おおはらぎょこう 太東埼灯台/たいとうさきとうだい 行元寺/ぎょうがんじ 大原はだか祭り/おおはらはだかまつり
        万木城跡/まんぎじょうあと 国吉駅/くによしえき 太東海岸/たいとうかいがん 夷隅川/いすみがわ 波の伊八/なみのいはち
        ポッポの丘/ぽっぽのおか いすみ米/いすみまい たこめし/たこめし 雀島/すずめじま 断崖に立つ白い太東埼灯台/だんがいにたつしろいたいとうさきとうだい
        大原漁港で水揚げされる伊勢えび/おおはらぎょこうでみずあげされるいせえび 欄間に彫られた波の伊八の彫刻/らんまにほられたなみのいはちのちょうこく 勇壮な神輿が海へ入る秋の祭り/ゆうそうなみこしがうみへいるあきのまつり 引退車両が並ぶ丘の鉄道広場/いんたいしゃりょうがならぶおかのてつどうひろば 粘土質の田が育む自慢のいすみ米/ねんどしつのたがはぐくむじまんのいすみまい
      `,
      44: `
        御宿町/おんじゅくまち 月の沙漠記念像/つきのさばくきねんぞう メキシコ記念塔/めきしこきねんとう 御宿海岸/おんじゅくかいがん 岩和田/いわわだ
        ドンロドリゴ/どんろどりご つるし雛/つるしびな 大波月海岸/おおはづきかいがん 網代湾/あじろわん 最明寺/さいみょうじ
        春日神社/かすがじんじゃ 海女漁/あまりょう ラクダの像/らくだのぞう 童謡の碑/どうようのひ サンフランシスコ号/さんふらんしすこごう
        砂浜に佇む二頭のラクダ像/すなはまにたたずむにとうのらくだぞう 遭難した異国の船員を海女が救う/そうなんしたいこくのせんいんをあまがすくう 日墨の絆を伝える記念塔/にちぼくのきずなをつたえるきねんとう 早春の町並みに並ぶつるし雛/そうしゅんのまちなみにならぶつるしびな 青い波が寄せる網代湾の砂浜/あおいなみがよせるあじろわんのすなはま
      `,
      45: `
        勝浦市/かつうらし 勝浦朝市/かつうらあさいち 海中公園/かいちゅうこうえん 遠見岬神社/とみさきじんじゃ 鵜原理想郷/うばらりそうきょう
        おせんころがし/おせんころがし 守谷海岸/もりやかいがん 官軍塚/かんぐんづか 八幡岬/はちまんみさき 墨名/とな
        興津/おきつ 部原/へばら 松部港/まつべこう 渡島/わたしま 石段を彩るかつうらビッグひな祭り/いしだんをいろどるかつうらびっぐひなまつり
        ラー油が効いたご当地タンタンメン/らーゆがきいたごとうちたんたんめん 四百年続く早朝の露店市/よんひゃくねんつづくそうちょうのろてんいち リアス式海岸が続く鵜原理想郷/りあすしきかいがんがつづくうばらりそうきょう 海中の窓から覗く魚の群れ/かいちゅうのまどからのぞくさかなのむれ 赤い鳥居が立つ守谷海岸の渡島/あかいとりいがたつもりやかいがんのわたしま
      `,
      46: `
        茂原市/もばらし 茂原七夕まつり/もばらたなばたまつり 藻原寺/そうげんじ 橘樹神社/たちばなじんじゃ 鷲山寺/じゅせんじ
        弁天湖/べんてんこ 本納駅/ほんのうえき 本納ねぎ/ほんのうねぎ あじさい屋敷/あじさいやしき 服部農園/はっとりのうえん
        豊田川/とよだがわ 鶴枝/つるえ 黒戸/くろと 天拝園/てんぱいえん 吹き流しが揺れる七夕祭り/ふきながしがゆれるたなばたまつり
        弁天湖のほとりに咲く満開の桜/べんてんこのほとりにさくまんかいのさくら 町の名の由来となった古刹藻原寺/まちのなのゆらいとなったこさつそうげんじ 一万株の紫陽花が斜面を染める/いちまんかぶのあじさいがしゃめんをそめる 豚バラ肉がのるもばらラーメン/ぶたばらにくがのるもばららーめん 弟橘媛ゆかりの橘樹神社/おとたちばなひめゆかりのたちばなじんじゃ
      `,
      47: `
        袖ケ浦市/そでがうらし 東京ドイツ村/とうきょうどいつむら 袖ケ浦海浜公園/そでがうらかいひんこうえん 百目木公園/どうめきこうえん 長浦/ながうら
        奈良輪/ならわ 蔵波台/くらなみだい 飽富神社/あきとみじんじゃ 横田駅/よこたえき ガリバー砦/がりばーとりで
        小櫃川/おびつがわ 万葉の里/まんようのさと 平川/ひらかわ 坂戸神社/さかどじんじゃ 冬の丘を彩る大イルミネーション/ふゆのおかをいろどるだいいるみねーしょん
        海越しに富士を望む展望塔/うみごしにふじをのぞむてんぼうとう 牛乳スープが香るホワイトガウラーメン/ぎゅうにゅうすーぷがかおるほわいとがうらーめん 初夏に咲く池畔の花菖蒲/しょかにさくちはんのはなしょうぶ 小櫃川沿いに広がる緑の芝生/おびつがわぞいにひろがるみどりのしばふ 観覧車が回る花と緑の丘/かんらんしゃがまわるはなとみどりのおか
      `,
      48: `
        木更津市/きさらづし 中の島大橋/なかのしまおおはし 海ほたる/うみほたる 證誠寺/しょうじょうじ 狸囃子/たぬきばやし
        金田海岸/かねだかいがん 太田山公園/おおだやまこうえん きみさらずタワー/きみさらずたわー 八剱八幡神社/やつるぎはちまんじんじゃ 鳥居崎/とりいざき
        盤洲干潟/ばんずひがた 潮干狩り/しおひがり あさりご飯/あさりごはん 矢那/やな 港と島を結ぶ赤い歩道橋/みなととしまをむすぶあかいほどうきょう
        童謡の舞台で知られる證誠寺の庭/どうようのぶたいでしられるしょうじょうじのにわ 東京湾を結ぶ橋と海底トンネル/とうきょうわんをむすぶはしとかいていとんねる 春の干潟で楽しむ潮干狩り/はるのひがたでたのしむしおひがり 太田山の頂に建つきみさらずタワー/おおだやまのいただきにたつきみさらずたわー 干潟に野鳥が集まる盤洲の自然/ひがたにやちょうがあつまるばんずのしぜん
      `,
      49: `
        君津市/きみつし 濃溝の滝/のうみぞのたき 亀岩の洞窟/かめいわのどうくつ 久留里城/くるりじょう 久留里の名水/くるりのめいすい
        鹿野山/かのうざん 九十九谷/くじゅうくたに 神野寺/じんやじ 亀山湖/かめやまこ 三島湖/みしまこ
        片倉ダム/かたくらだむ 小糸川/こいとがわ 小糸在来/こいとざいらい カラーの花/からーのはな 洞窟の岩間から光が差し込む/どうくつのいわまからひかりがさしこむ
        城下町の井戸から湧く生きた水/じょうかまちのいどからわくいきたみず 朝霧の雲海が広がる九十九谷/あさぎりのうんかいがひろがるくじゅうくたに 紅葉が湖面を染める亀山湖/こうようがこめんをそめるかめやまこ 香り高い大粒枝豆の小糸在来/かおりたかいおおつぶえだまめのこいとざいらい 真っ白な花を咲かせる名産のカラー/まっしろなはなをさかせるめいさんのからー
      `,
      50: `
        富津市/ふっつし 富津岬/ふっつみさき 東京湾観音/とうきょうわんかんのん マザー牧場/まざーぼくじょう 竹岡式ラーメン/たけおかしきらーめん
        はかりめ丼/はかりめどん 金谷港/かなやこう 大貫海岸/おおぬきかいがん 上総湊/かずさみなと 大坪山/おおつぼやま
        飯野陣屋跡/いいのじんやあと 内裏塚古墳/だいりづかこふん 青柳/あおやぎ 展望塔/てんぼうとう 五葉松を象った白い展望塔/ごようまつをかたどったしろいてんぼうとう
        大坪山から海を見守る観音像/おおつぼやまからうみをみまもるかんのんぞう 濃い醤油だれと刻み玉ねぎの一杯/こいしょうゆだれときざみたまねぎのいっぱい 菜の花畑や羊に会える牧場/なのはなばたけやひつじにあえるぼくじょう 地元の穴子を味わうはかりめ丼/じもとのあなごをあじわうはかりめどん 細長い砂州が海へ伸びる岬/ほそながいさすがうみへのびるみさき
      `,
      51: `
        鋸南町/きょなんまち 日本寺の大仏/にほんじのだいぶつ 保田小学校/ほたしょうがっこう 水仙ロード/すいせんろーど 菱川師宣記念館/ひしかわもろのぶきねんかん
        佐久間ダム/さくまだむ 保田妙本寺/ほたみょうほんじ 頼朝桜/よりともざくら 勝山漁港/かつやまぎょこう 大六海岸/だいろくかいがん
        浮島/うきしま 見返り美人図/みかえりびじんず 龍島海岸/りゅうしまかいがん 岩井袋/いわいぶくろ 廃校が蘇った保田小学校/はいこうがよみがえったほたしょうがっこう
        真冬に甘く香る水仙の群生地/まふゆにあまくかおるすいせんのぐんせいち 浮世絵の祖と称される師宣の故郷/うきよえのそとしょうされるもろのぶのこきょう 日本最大級を誇る石の大仏/にほんさいだいきゅうをほこるいしのだいぶつ 頼朝ゆかりの早咲きの桜/よりともゆかりのはやざきのさくら 湖畔の歩道を春の花が囲むダム/こはんのほどうをはるのはながかこむだむ
      `,
      52: `
        鴨川市/かもがわし 鴨川シーワールド/かもがわしーわーるど 大山千枚田/おおやませんまいだ 誕生寺/たんじょうじ 鯛の浦/たいのうら
        仁右衛門島/にえもんじま 清澄寺/せいちょうじ おらが丼/おらがどん 菜な畑ロード/ななばたけろーど 前原海岸/まえばらかいがん
        太海/ふとみ 小湊/こみなと 魚見塚展望台/うおみづかてんぼうだい 長狭米/ながさまい 大迫力のシャチが跳ねる水族館/だいはくりょくのしゃちがはねるすいぞくかん
        棚田百選に輝く大山千枚田/たなだひゃくせんにかがやくおおやませんまいだ 手漕ぎの渡し舟で渡る仁右衛門島/てこぎのわたしぶねでわたるにえもんじま 遊覧船の周りに真鯛が群れる海/ゆうらんせんのまわりにまだいがむれるうみ 黄色い絨毯が広がる菜な畑ロード/きいろいじゅうたんがひろがるななばたけろーど 日蓮聖人の生誕地に建つ誕生寺/にちれんしょうにんのせいたんちにたつたんじょうじ
      `,
      53: `
        南房総市/みなみぼうそうし 野島埼灯台/のじまさきとうだい 道の駅とみうら/みちのえきとみうら 房州びわ/ぼうしゅうびわ 大房岬/たいぶさみさき
        白浜/しらはま 千倉/ちくら 白間津のお花畑/しらまづのおはなばたけ 岡本桟橋/おかもとさんばし ローズマリー公園/ろーずまりーこうえん
        岩井海岸/いわいかいがん 高家神社/たかべじんじゃ 花嫁街道/はなよめかいどう 枇杷倶楽部/びわくらぶ 半島の最南端に立つ白い灯台/はんとうのさいなんたんにたつしろいとうだい
        真冬に花が咲く白間津の畑/まふゆにはながさくしらまづのはたけ 木の桟橋が海へ伸びる原岡海岸/きのさんばしがうみへのびるはらおかかいがん 料理の神を祀る高家神社/りょうりのかみをまつるたかべじんじゃ 大粒でみずみずしい甘さの房州びわ/おおつぶでみずみずしいあまさのぼうしゅうびわ 夕暮れの富士を望む大房岬/ゆうぐれのふじをのぞむたいぶさみさき
      `,
      54: `
        館山市/たてやまし 館山城/たてやまじょう 沖ノ島/おきのしま 洲埼灯台/すのさきとうだい 城山公園/しろやまこうえん
        安房神社/あわじんじゃ 崖観音/がけかんのん 那古寺/なごじ 鏡ヶ浦/かがみがうら 北条海岸/ほうじょうかいがん
        ポピーの里/ぽぴーのさと 南総里見八犬伝/なんそうさとみはっけんでん 赤山地下壕跡/あかやまちかごうあと 見物海岸/けんぶつかいがん 砂州で陸とつながる豊かな沖ノ島/さすでりくとつながるゆたかなおきのしま
        海の難所を照らす洲埼灯台/うみのなんしょをてらすすのさきとうだい 船形の断崖に建つ朱色の御堂/ふなかたのだんがいにたつしゅいろのみどう 春風に色とりどりのポピーが揺れる/はるかぜにいろとりどりのぽぴーがゆれる 八犬伝ゆかりの里見氏の居城跡/はっけんでんゆかりのさとみしのきょじょうあと 穏やかな波に富士を映す鏡ヶ浦/おだやかななみにふじをうつすかがみがうら
      `,
    },
    japan: {
      1: `
        北海道/ほっかいどう 異国情緒の坂道が続く函館/いこくじょうちょのさかみちがつづくはこだて 星形の堀を巡らす五稜郭/ほしがたのほりをめぐらすごりょうかく 紅葉が日本一早い大雪山/こうようがにほんいちはやいだいせつざん 石狩鍋/いしかりなべ
        ガス灯が揺れる小樽運河の倉庫群/がすとうがゆれるおたるうんがのそうこぐん 札幌/さっぽろ 炭火で香ばしく焼く帯広の豚丼/すみびでこうばしくやくおびひろのぶたどん 旭川/あさひかわ 釧路/くしろ
        原生林が広がる知床半島/げんせいりんがひろがるしれとこはんとう 摩周湖/ましゅうこ 日本最北端の碑が立つ宗谷岬/にほんさいほくたんのひがたつそうやみさき 流氷が岸に近づく/りゅうひょうがきしにちかづく 雪像づくり/せつぞうづくり
        ラベンダー畑/らべんだーばたけ ジンギスカン/じんぎすかん スープカレー/すーぷかれー ザンギ/ざんぎ 夕張メロン/ゆうばりめろん
      `,
      2: `
        青森/あおもり 樹氷群がそびえる冬の八甲田山/じゅひょうぐんがそびえるふゆのはっこうださん 桜の堀に天守が映える弘前城/さくらのほりにてんしゅがはえるひろさきじょう 苔むした岩を縫う奥入瀬渓流/こけむしたいわをぬうおいらせけいりゅう せんべい汁/せんべいじる
        ウミネコの舞う蕪島と朝市の八戸/うみねこのまうかぶしまとあさいちのはちのへ むつ市/むつし 巨大な立佞武多が舞う五所川原/きょだいなたちねぷたがまうごしょがわら 三沢/みさわ 黒石/くろいし
        ブナの原生林を抱く白神山地/ぶなのげんせいりんをだくしらかみさんち 恐山/おそれざん 乙女の像が湖畔に立つ十和田湖/おとめのぞうがこはんにたつとわだこ 大間のマグロ/おおまのまぐろ 津軽三味線/つがるじゃみせん
        ねぶた祭/ねぶたまつり 三内丸山遺跡/さんないまるやまいせき りんご畑/りんごばたけ 貝焼き味噌/かやきみそ いちご煮/いちごに
      `,
      3: `
        岩手/いわて 石割桜が岩を割って咲く盛岡/いしわりざくらがいわをわってさくもりおか 金色堂が往時を伝える中尊寺/こんじきどうがおうじをつたえるちゅうそんじ 雪の回廊が春を告げる八幡平/ゆきのかいろうがはるをつげるはちまんたい わんこそば/わんこそば
        宮沢賢治の童話が息づく花巻/みやざわけんじのどうわがいきづくはなまき 遠野/とおの リアス海岸の鉄と魚の街釜石/りあすかいがんのてつとさかなのまちかまいし 久慈/くじ 大船渡/おおふなと
        白い岩肌と松が映える浄土ヶ浜/しろいいわはだとまつがはえるじょうどがはま 龍泉洞/りゅうせんどう 舟下りで岸壁を見上げる猊鼻渓/ふなくだりでがんぺきをみあげるげいびけい 北上川/きたかみがわ 小岩井農場/こいわいのうじょう
        さんさ踊り/さんさおどり 鹿踊り/ししおどり 南部鉄器/なんぶてっき ひっつみ/ひっつみ 前沢牛/まえさわぎゅう
      `,
      4: `
        宮城/みやぎ 青葉城址から市街を見下ろす仙台/あおばじょうしからしがいをみおろすせんだい 極彩の彫刻が美しい瑞鳳殿/ごくさいのちょうこくがうつくしいずいほうでん 松を頂く小島が浮かぶ松島湾/まつをいただくこじまがうかぶまつしまわん ずんだ餅/ずんだもち
        石ノ森の漫画が迎える石巻/いしのもりのまんががむかえるいしのまき 塩竈/しおがま カツオとフカヒレの漁港気仙沼/かつおとふかひれのぎょこうけせんぬま 白石/しろいし 名取/なとり
        エメラルドに輝く火口湖蔵王のお釜/えめらるどにかがやくかこうこざおうのおかま 鳴子峡/なるこきょう 轟音とともに水しぶきが舞う秋保大滝/ごうおんとともにみずしぶきがまうあきうおおたき 女川港/おながわこう 定禅寺通/じょうぜんじどおり
        七夕飾り/たなばたかざり こけし/こけし 牛タン/ぎゅうたん 笹かまぼこ/ささかまぼこ はらこ飯/はらこめし
      `,
      5: `
        秋田/あきた 本荘ごてんまりが伝わる由利本荘/ほんじょうごてんまりがつたわるゆりほんじょう 黒板塀が連なる武家屋敷通り/くろいたべいがつらなるぶけやしきどおり 日本一深い瑠璃色の田沢湖/にほんいちふかいるりいろのたざわこ きりたんぽ/きりたんぽ
        忠犬ハチ公の生まれ故郷の大館/ちゅうけんはちこうのうまれこきょうのおおだて 横手/よこて 風の松原が海沿いに続く能代/かぜのまつばらがうみぞいにつづくのしろ 仙北市/せんぼくし 湯沢/ゆざわ
        ゴジラ岩と寒風山が迎える男鹿半島/ごじらいわとかんぷうざんがむかえるおがはんとう 鳥海山/ちょうかいさん 佐竹の城跡に広がる千秋公園/さたけのしろあとにひろがるせんしゅうこうえん 乳頭温泉郷/にゅうとうおんせんきょう 竿燈まつり/かんとうまつり
        なまはげ/なまはげ 曲げわっぱ/まげわっぱ 稲庭うどん/いなにわうどん いぶりがっこ/いぶりがっこ ハタハタ/はたはた
      `,
      6: `
        山形/やまがた 将棋駒が街を彩る温泉地天童/しょうぎごまがまちをいろどるおんせんちてんどう ガス灯が川沿いを照らす銀山温泉/がすとうがかわぞいをてらすぎんざんおんせん 舟唄が響く急流の最上川/ふなうたがひびくきゅうりゅうのもがみがわ 芋煮/いもに
        上杉神社と紅花の米沢/うえすぎじんじゃとべにばなのよねざわ 酒田/さかた クラゲが舞う水族館の街鶴岡/くらげがまうすいぞくかんのまちつるおか 新庄/しんじょう 上山/かみのやま
        夏でもスキーが楽しめる霊峰月山/なつでもすきーがたのしめるれいほうがっさん 立石寺/りっしゃくじ 桜がお堀を彩る霞城公園/さくらがおほりをいろどるかじょうこうえん 山居倉庫/さんきょそうこ 花笠まつり/はながさまつり
        啓翁桜/けいおうざくら 佐藤錦/さとうにしき 玉こんにゃく/たまこんにゃく だだちゃ豆/だだちゃまめ 冷やしラーメン/ひやしらーめん
      `,
      7: `
        福島/ふくしま 蔵と武家屋敷が残る会津若松/くらとぶけやしきがのこるあいづわかまつ 赤瓦の天守が立つ若松城/あかがわらのてんしゅがたつわかまつじょう 会津富士の名で親しまれる磐梯山/あいづふじのなでしたしまれるばんだいさん 喜多方ラーメン/きたかたらーめん
        安積疏水が潤す商都の郡山/あさかそすいがうるおすしょうとのこおりやま いわき/いわき 小峰城と関所跡が残る白河/こみねじょうとせきしょあとがのこるしらかわ 相馬/そうま 二本松/にほんまつ
        白鳥が飛来する青い猪苗代湖/はくちょうがひらいするあおいいなわしろこ 塔のへつり/とうのへつり 茅葺き屋根が軒を並べる大内宿/かやぶきやねがのきをならべるおおうちじゅく 五色沼/ごしきぬま あぶくま洞/あぶくまどう
        赤べこ/あかべこ 野馬追/のまおい 円盤餃子/えんばんぎょうざ こづゆ/こづゆ 桃のあかつき/もものあかつき
      `,
      8: `
        茨城/いばらき 利根川の渡しで栄えた宿場取手/とねがわのわたしでさかえたしゅくばとりで 梅の香が早春を告げる偕楽園/うめのかがそうしゅんをつげるかいらくえん 紫峰の名を持つ双耳峰の筑波山/しほうのなをもつそうじほうのつくばさん 水戸納豆/みとなっとう
        稲荷神社と焼き物の街の笠間/いなりじんじゃとやきもののまちのかさま 土浦/つちうら 鹿島神宮の森が鎮まる鹿嶋/かしまじんぐうのもりがしずまるかしま ひたちなか/ひたちなか 日立/ひたち
        白い帆引き船が浮かぶ霞ヶ浦/しろいほびきぶねがうかぶかすみがうら 袋田の滝/ふくろだのたき 岩礁に鳥居が立つ大洗海岸/がんしょうにとりいがたつおおあらいかいがん 牛久大仏/うしくだいぶつ 竜神大吊橋/りゅうじんおおつりばし
        結城紬/ゆうきつむぎ ネモフィラ/ねもふぃら 干し芋/ほしいも あんこう鍋/あんこうなべ レンコン/れんこん
      `,
      9: `
        栃木/とちぎ 那須野が原の湧水が潤す大田原/なすのがはらのゆうすいがうるおすおおたわら 眠り猫と三猿の日光東照宮/ねむりねことさんざるのにっこうとうしょうぐう 男体山を映す奥日光の中禅寺湖/なんたいさんをうつすおくにっこうのちゅうぜんじこ 宇都宮餃子/うつのみやぎょうざ
        大藤棚と日本最古の学校足利/おおふじだなとにほんさいこのがっこうあしかが 佐野/さの 思川沿いに桜が咲く史跡の小山/おもいがわぞいにさくらがさくしせきのおやま 鹿沼/かぬま 益子/ましこ
        牧場の牛が草を食む那須高原/ぼくじょうのうしがくさをはむなすこうげん 戦場ヶ原/せんじょうがはら 断崖を一気に落ちる華厳の滝/だんがいをいっきにおちるけごんのたき 大谷資料館/おおやしりょうかん 鬼怒川温泉/きぬがわおんせん
        巴波川/うずまがわ いろは坂/いろはざか とちおとめ/とちおとめ しもつかれ/しもつかれ 湯波/ゆば
      `,
      10: `
        群馬/ぐんま 白衣大観音が見守る高崎/びゃくえだいかんのんがみまもるたかさき 白い湯気が立ち上る草津の湯畑/しろいゆげがたちのぼるくさつのゆばたけ 山頂に大沼を抱く裾野の赤城山/さんちょうにおおぬまをだくすそののあかぎやま 焼きまんじゅう/やきまんじゅう
        赤城の裾野と利根川の水辺前橋/あかぎのすそのととねがわのみずべまえばし 桐生/きりゅう 河岸段丘の上に開けた沼田/かがんだんきゅうのうえにひらけたぬまた 富岡/とみおか 館林/たてばやし
        双耳峰の岩壁が迫る谷川岳/そうじほうのがんぺきがせまるたにがわだけ 榛名湖/はるなこ 切り立つ奇岩が連なる妙義山/きりたつきがんがつらなるみょうぎさん 伊香保温泉/いかほおんせん 四万の甌穴/しまのおうけつ
        碓氷峠/うすいとうげ だるまの絵付け/だるまのえつけ 水沢うどん/みずさわうどん 下仁田ねぎ/しもにたねぎ おっきりこみ/おっきりこみ
      `,
      11: `
        埼玉/さいたま 元荒川と鴨場が息づく越谷/もとあらかわとかもばがいきづくこしがや 小江戸の空に響く川越の時の鐘/こえどのそらにひびくかわごえのときのかね 舟下りが抜ける長瀞の岩畳/ふなくだりがぬけるながとろのいわだたみ 草加せんべい/そうかせんべい
        氷川神社の参道が続く大宮/ひかわじんじゃのさんどうがつづくおおみや 所沢/ところざわ 桜堤と夏祭りの街熊谷/さくらづつみとなつまつりのまちくまがや 行田/ぎょうだ 春日部/かすかべ
        秩父から東京湾へ注ぐ荒川/ちちぶからとうきょうわんへそそぐあらかわ 武甲山/ぶこうさん 曼珠沙華が秋に咲き誇る巾着田/まんじゅしゃげがあきにさきほこるきんちゃくだ 権現堂堤/ごんげんどうつつみ 鉄道博物館/てつどうはくぶつかん
        忍城/おしじょう 秩父夜祭/ちちぶよまつり 五家宝/ごかぼう 深谷ねぎ/ふかやねぎ 十万石まんじゅう/じゅうまんごくまんじゅう
      `,
      12: `
        千葉/ちば 醤油蔵と太平洋の漁港銚子/しょうゆぐらとたいへいようのぎょこうちょうし 岬に立つ白い犬吠埼灯台/みさきにたつしろいいぬぼうさきとうだい 弓なりの砂浜の九十九里浜/ゆみなりのすなはまのくじゅうくりはま 落花生/らっかせい
        新勝寺の門前にうなぎが香る成田/しんしょうじのもんぜんにうなぎがかおるなりた 船橋/ふなばし 中の島大橋が海へ伸びる木更津/なかのしまおおはしがうみへのびるきさらづ 館山/たてやま 勝浦/かつうら
        滝と紅葉が美しい養老渓谷/たきともみじがうつくしいようろうけいこく 鋸山/のこぎりやま 東京湾の真ん中に浮かぶ海ほたる/とうきょうわんのまんなかにうかぶうみほたる 佐原の町並み/さわらのまちなみ 清水公園/しみずこうえん
        屏風ヶ浦/びょうぶがうら 房州うちわ/ぼうしゅううちわ なめろう/なめろう 太巻き祭り寿司/ふとまきまつりずし 梨園/なしえん
      `,
      13: `
        東京/とうきょう 大提灯の雷門が迎える浅草/おおちょうちんのかみなりもんがむかえるあさくさ 紅白の鉄塔がそびえる東京タワー/こうはくのてっとうがそびえるとうきょうたわー ムササビが棲む修験の霊峰高尾山/むささびがすむしゅげんのれいほうたかおさん もんじゃ焼き/もんじゃやき
        桜並木と美術館が集まる上野/さくらなみきとびじゅつかんがあつまるうえの 新宿/しんじゅく 古書店街と学生街が広がる神田/こしょてんがいとがくせいがいがひろがるかんだ 吉祥寺/きちじょうじ 月島/つきしま
        夏の夜空に花火が映える隅田川/なつのよぞらにはなびがはえるすみだがわ 奥多摩湖/おくたまこ ボニンブルーの海が囲む小笠原諸島/ぼにんぶるーのうみがかこむおがさわらしょとう 井の頭公園/いのかしらこうえん 水天宮/すいてんぐう
        日本橋の欄干/にほんばしのらんかん 三社祭/さんじゃまつり 深川めし/ふかがわめし くさや/くさや 江戸前寿司/えどまえずし
      `,
      14: `
        神奈川/かながわ 赤レンガ倉庫が港に並ぶ横浜/あかれんがそうこがみなとにならぶよこはま 大石段を仰ぐ鶴岡八幡宮/おおいしだんをあおぐつるがおかはちまんぐう 灯台と参道が続く海の江の島/とうだいとさんどうがつづくうみのえのしま しらす丼/しらすどん
        白壁の天守がそびえる小田原/しらかべのてんしゅがそびえるおだわら 厚木/あつぎ 遠浅の浜とヨットハーバーの逗子/とおあさのはまとよっとはーばーのずし 川崎/かわさき 相模原/さがみはら
        海賊船が鳥居の前を行く芦ノ湖/かいぞくせんがとりいのまえをゆくあしのこ 丹沢山地/たんざわさんち 灯台とマグロの港がある三浦半島/とうだいとまぐろのみなとがあるみうらはんとう 大涌谷/おおわくだに 三溪園/さんけいえん
        寄木細工/よせぎざいく 流鏑馬/やぶさめ シウマイ/しうまい 横須賀海軍カレー/よこすかかいぐんかれー 久寿餅/くずもち
      `,
      15: `
        新潟/にいがた 信濃川に花火が上がる長岡/しなのがわにはなびがあがるながおか 霧と水鏡の星峠の棚田/きりとみずかがみのほしとうげのたなだ 金山とたらい舟の佐渡島/きんざんとたらいぶねのさどがしま 笹団子/ささだんご
        金属洋食器を磨く燕市/きんぞくようしょっきをみがくつばめし 上越/じょうえつ 豪雪ときもの文化が息づく十日町/ごうせつときものぶんかがいきづくとおかまち 新発田/しばた 糸魚川/いといがわ
        山頂に湿原が広がる苗場山/さんちょうにしつげんがひろがるなえばさん 親不知/おやしらず 杉木立に鎮まる弥彦神社/すぎこだちにしずまるやひこじんじゃ 清津峡/きよつきょう 萬代橋/ばんだいばし
        錦鯉/にしきごい 越後の花火/えちごのはなび へぎそば/へぎそば 栃尾の油揚げ/とちおのあぶらあげ 洋梨のルレクチエ/ようなしのるれくちえ
      `,
      16: `
        富山/とやま 大仏と鋳物の技が息づく高岡/だいぶつといもののわざがいきづくたかおか 虹の観光放水が轟く黒部ダム/にじのかんこうほうすいがとどろくくろべだむ 雪の大谷がそびえる立山連峰/ゆきのおおたにがそびえるたてやまれんぽう ます寿司/ますずし
        冬の寒ブリが水揚げされる氷見/ふゆのかんぶりがみずあげされるひみ 魚津/うおづ ホタルイカが青く光る春の滑川/ほたるいかがあおくひかるはるのなめりかわ 八尾/やつお 砺波/となみ
        海から立山を仰ぐ雨晴海岸/うみからたてやまをあおぐあまはらしかいがん 五箇山/ごかやま 渓谷の入口に湧く宇奈月温泉/けいこくのいりぐちにわくうなづきおんせん 瑞龍寺/ずいりゅうじ 舟川べり/ふながわべり
        おわら風の盆/おわらかぜのぼん 銅器の鋳物/どうきのいもの 白えび/しろえび 昆布締め/こぶじめ ブラックラーメン/ぶらっくらーめん
      `,
      17: `
        石川/いしかわ 茶屋街の格子戸が続く金沢/ちゃやがいのこうしどがつづくかなざわ 雪吊りと灯籠が池に映える兼六園/ゆきづりととうろうがいけにはえるけんろくえん 千枚田が海へ迫る能登半島/せんまいだがうみへせまるのとはんとう のどぐろの塩焼き/のどぐろのしおやき
        安宅の関の伝承が残る小松/あたかのせきのでんしょうがのこるこまつ 加賀/かが 高山植物が咲く霊峰白山/こうざんしょくぶつがさくれいほうはくさん 珠洲/すず 七尾/ななお
        波打ち際を車で走れる千里浜/なみうちぎわをくるまではしれるちりはま 見附島/みつけじま あやとりはしが川に架かる鶴仙渓/あやとりはしがかわにかかるかくせんけい 妙立寺/みょうりゅうじ 尾山神社/おやまじんじゃ
        輪島塗/わじまぬり 九谷焼/くたにやき 治部煮/じぶに かぶら寿し/かぶらずし 金箔ソフト/きんぱくそふと
      `,
      18: `
        福井/ふくい 赤い鳥居と松原の港敦賀/あかいとりいとまつばらのみなとつるが 深い杉木立に伽藍が並ぶ永平寺/ふかいすぎこだちにがらんがならぶえいへいじ 断崖の柱状節理が迫る東尋坊/だんがいのちゅうじょうせつりがせまるとうじんぼう 越前おろしそば/えちぜんおろしそば
        鯖街道の起点となった若狭の小浜/さばかいどうのきてんとなったわかさのおばま 鯖江/さばえ ゆけむりが漂う温泉街のあわら市/ゆけむりがただようおんせんがいのあわらし 大野/おおの 勝山/かつやま
        五色にきらめく五つの湖三方五湖/ごしきにきらめくいつつのうみみかたごこ 一乗谷/いちじょうだに 石瓦の屋根が珍しい丸岡城/いしがわらのやねがめずらしいまるおかじょう 九頭竜湖/くずりゅうこ 水晶浜/すいしょうはま
        鯖江で磨かれた眼鏡のフレーム/さばえでみがかれためがねのふれーむ 恐竜博物館/きょうりゅうはくぶつかん へしこ/へしこ 水ようかん/みずようかん ソースカツ丼/そーすかつどん
      `,
      19: `
        山梨/やまなし 武田神社と水晶の街の甲府/たけだじんじゃとすいしょうのまちのこうふ 桔梗信玄餅/ききょうしんげんもち 逆さ富士を湖面に映す河口湖/さかさふじをこめんにうつすかわぐちこ ほうとう/ほうとう
        奇橋の猿橋が架かる大月/ききょうのさるはしがかかるおおつき 韮崎/にらさき リニアの試験線が山間を走る都留/りにあのしけんせんがやまあいをはしるつる 勝沼/かつぬま 石和/いさわ
        覚円峰の岩壁がそびえる昇仙峡/かくえんぽうのがんぺきがそびえるしょうせんきょう 忍野八海/おしのはっかい 牧場と牧草地の清里高原/ぼくじょうとぼくそうちのきよさとこうげん 身延山/みのぶさん 鳴沢氷穴/なるさわひょうけつ
        印伝/いんでん 信玄公祭り/しんげんこうまつり あわびの煮貝/あわびのにがい 吉田のうどん/よしだのうどん シャインマスカット/しゃいんますかっと
      `,
      20: `
        長野/ながの 千畳敷カールへの玄関口駒ヶ根/せんじょうじきかーるへのげんかんぐちこまがね 漆黒の天守がそびえる松本城/しっこくのてんしゅがそびえるまつもとじょう 梓川に河童橋が架かる上高地/あずさがわにかっぱばしがかかるかみこうち 野沢菜漬け/のざわなづけ
        真田の城跡と六文銭の街上田/さなだのしろあととろくもんせんのまちうえだ 飯田/いいだ 藤村が詩に詠んだ懐古園の小諸/とうそんがしによんだかいこえんのこもろ 伊那/いな 軽井沢/かるいざわ
        冬に御神渡りの氷が走る諏訪湖/ふゆにおみわたりのこおりがはしるすわこ 千曲川/ちくまがわ 木造の旅籠が並ぶ妻籠宿/もくぞうのはたごがならぶつまごじゅく 戸隠神社/とがくしじんじゃ 白馬連峰/はくばれんぽう
        御柱祭/おんばしらさい 木曽漆器の工房/きそしっきのこうぼう おやき/おやき 山賊焼き/さんぞくやき 市田柿/いちだがき
      `,
      21: `
        岐阜/ぎふ 赤い橋と古い町並みの飛騨高山/あかいはしとふるいまちなみのひだたかやま 合掌造りの屋根が並ぶ白川郷/がっしょうづくりのやねがならぶしらかわごう 篝火の鵜飼舟が下る長良川/かがりびのうかいぶねがくだるながらがわ 五平餅/ごへいもち
        湧き水が潤す水の都大垣/わきみずがうるおすみずのみやこおおがき 関市/せきし 水路と徹夜踊りの郡上八幡/すいろとてつやおどりのぐじょうはちまん 可児/かに 中津川/なかつがわ
        酒の伝説が伝わる養老の滝/さけのでんせつがつたわるようろうのたき 下呂温泉/げろおんせん 山頂に岐阜城が立つ金華山/さんちょうにぎふじょうがたつきんかざん 馬籠宿/まごめじゅく 恵那峡/えなきょう
        美濃和紙/みのわし 刃物の鍛造/はもののたんぞう 栗きんとん/くりきんとん 朴葉味噌/ほおばみそ 鶏ちゃん/けいちゃん
      `,
      22: `
        静岡/しずおか 楽器づくりと出世城の街浜松/がっきづくりとしゅっせじょうのまちはままつ 家康公ゆかりの駿府城公園/いえやすこうゆかりのすんぷじょうこうえん 雪を頂く美しい円錐の富士山/ゆきをいただくうつくしいえんすいのふじさん 富士宮やきそば/ふじのみややきそば
        千本松原と漁港が並ぶ沼津/せんぼんまつばらとぎょこうがならぶぬまづ 三島/みしま 木造天守と茶畑の掛川/もくぞうてんしゅとちゃばたけのかけがわ 熱海/あたみ 焼津/やいづ
        羽衣の松が続く三保松原/はごろものまつがつづくみほのまつばら 寸又峡/すまたきょう 溶岩の断崖の城ヶ崎海岸/ようがんのだんがいのじょうがさきかいがん 浜名湖/はまなこ 大井川鐵道/おおいがわてつどう
        茶摘み/ちゃつみ 駿河竹千筋細工/するがたけせんすじざいく うなぎパイ/うなぎぱい わさび漬け/わさびづけ 桜えび/さくらえび
      `,
      23: `
        愛知/あいち 万燈祭が夏を彩る刈谷/まんどまつりがなつをいろどるかりや 金の鯱が輝く名古屋城/きんのしゃちほこがかがやくなごやじょう 醸造の蔵と灯台がある知多半島/じょうぞうのくらととうだいがあるちたはんとう 味噌カツ/みそかつ
        手筒花火が夜空を焦がす豊橋/てづつはなびがよぞらをこがすとよはし 岡崎/おかざき 木曽川沿いに天守が立つ犬山/きそがわぞいにてんしゅがたついぬやま 瀬戸/せと 蒲郡/がまごおり
        秋のモミジが渓谷を染める香嵐渓/あきのもみじがけいこくをそめるこうらんけい 熱田神宮/あつたじんぐう 黒壁の集落とアートの島佐久島/くろかべのしゅうらくとあーとのしまさくしま 茶臼山高原/ちゃうすやまこうげん 三河湾/みかわわん
        常滑焼/とこなめやき 尾張七宝/おわりしっぽう きしめん/きしめん ひつまぶし/ひつまぶし 小倉トースト/おぐらとーすと
      `,
      24: `
        三重/みえ 海女漁の文化と水族館の鳥羽/あまりょうのぶんかとすいぞくかんのとば 注連縄が結ぶ二見浦の夫婦岩/しめなわがむすぶふたみがうらのめおといわ 多島美のリアス海岸が広がる英虞湾/たとうびのりあすかいがんがひろがるあごわん 伊勢うどん/いせうどん
        コンビナートの夜景が輝く四日市/こんびなーとのやけいがかがやくよっかいち 桑名/くわな 豪商の屋敷と和牛の松阪/ごうしょうのやしきとわぎゅうのまつさか 津市/つし 亀山/かめやま
        奇岩と樹氷が織りなす御在所岳/きがんとじゅひょうがおりなすございしょだけ 鬼ヶ城/おにがじょう 多くの滝が連なる赤目四十八滝/おおくのたきがつらなるあかめしじゅうはちたき 瀧原宮/たきはらのみや 熊野古道/くまのこどう
        真珠の養殖/しんじゅのようしょく 伊賀焼/いがやき 赤福餅/あかふくもち てこね寿司/てこねずし さんま寿司/さんまずし
      `,
      25: `
        滋賀/しが 守山の岸辺に咲く菜の花畑/もりやまのきしべにさくなのはなばたけ 白壁の天守が湖岸に立つ彦根城/しらかべのてんしゅがこがんにたつひこねじょう 琵琶湖の広大な水面に映る山並み/びわこのこうだいなみなもにうつるやまなみ 近江牛/おうみぎゅう
        大津の港から出航する外輪船/おおつのみなとからしゅっこうするがいりんせん 長浜/ながはま 中山道の宿場町が残る米原/なかせんどうのしゅくばまちがのこるまいばら 草津市/くさつし 近江八幡/おうみはちまん
        竹生島の急な石段と唐門/ちくぶしまのきゅうないしだんとからもん 三井寺/みいでら 杉木立が包む比叡山延暦寺/すぎこだちがつつむひえいざんえんりゃくじ 伊吹山/いぶきやま 浮御堂/うきみどう
        信楽焼/しがらきやき 鳥人間コンテスト/とりにんげんこんてすと 鮒寿司/ふなずし 赤こんにゃく/あかこんにゃく 焼き鯖そうめん/やきさばそうめん
      `,
      26: `
        京都/きょうと 嵐山の竹林と渡月橋/あらしやまのちくりんととげつきょう 木組みの舞台が迫る清水寺/きぐみのぶたいがせまるきよみずでら 鴨川に並ぶ夏の納涼床/かもがわにならぶなつののうりょうゆか 八つ橋/やつはし
        宇治の茶畑と平等院鳳凰堂/うじのちゃばたけとびょうどういんほうおうどう 舞鶴/まいづる 亀岡から下る保津川舟下り/かめおかからくだるほづがわふなくだり 宮津/みやづ 綾部/あやべ
        松並木が海を割る天橋立/まつなみきがうみをわるあまのはしだて 保津峡/ほづきょう 赤い灯籠が石段に並ぶ貴船神社/あかいとうろうがいしだんにならぶきふねじんじゃ 伏見稲荷/ふしみいなり 苔寺/こけでら
        祇園祭/ぎおんまつり 西陣織/にしじんおり 湯豆腐/ゆどうふ 千枚漬け/せんまいづけ ちりめん山椒/ちりめんざんしょう
      `,
      27: `
        大阪/おおさか ネオンの看板が川面に映える道頓堀/ねおんのかんばんがかわもにはえるどうとんぼり 大阪城の天守に輝く金の鯱/おおさかじょうのてんしゅにかがやくきんのしゃち 大阪湾へゆったりと注ぐ淀川/おおさかわんへゆったりとそそぐよどがわ たこ焼き/たこやき
        堺に伝わる打刃物の技/さかいにつたわるうちはもののわざ 吹田/すいた 高槻の北に広がる摂津峡/たかつきのきたにひろがるせっつきょう 岸和田/きしわだ 富田林/とんだばやし
        紅葉の谷間を流れ落ちる箕面大滝/もみじのたにまをながれおちるみのおおおたき 仁徳天皇陵/にんとくてんのうりょう 住吉大社の境内に架かる反り橋/すみよしたいしゃのけいだいにかかるそりばし 通天閣/つうてんかく 万博記念公園/ばんぱくきねんこうえん
        文楽/ぶんらく だんじり/だんじり 串カツ/くしかつ きつねうどん/きつねうどん 泉州水なす/せんしゅうみずなす
      `,
      28: `
        兵庫/ひょうご 神戸の異人館が並ぶ北野の坂道/こうべのいじんかんがならぶきたののさかみち 白壁の連立天守の姫路城/しらかべのれんりつてんしゅのひめじじょう 六甲山から眺める港の夜景/ろっこうさんからながめるみなとのやけい 明石焼き/あかしやき
        西宮の酒蔵通りと甲子園/にしのみやのさかぐらどおりとこうしえん 尼崎/あまがさき 淡路島の城下町の洲本/あわじしまのじょうかまちのすもと 豊岡/とよおか 丹波篠山/たんばささやま
        雲海に石垣が浮かぶ竹田城跡/うんかいにいしがきがうかぶたけだじょうあと 城崎温泉/きのさきおんせん 玄武洞を形づくる柱状節理/げんぶどうをかたちづくるちゅうじょうせつり 猿尾滝/さるおだき 須磨海岸/すまかいがん
        播州そろばん/ばんしゅうそろばん 灘の酒蔵/なだのさかぐら 加古川かつめし/かこがわかつめし いかなごのくぎ煮/いかなごのくぎに 出石皿そば/いずしさらそば
      `,
      29: `
        奈良/なら 吉野の山を染める千本の桜/よしののやまをそめるせんぼんのさくら 大仏殿の金色の鴟尾と東大寺/だいぶつでんのきんいろのしびととうだいじ 若草山の芝生で寛ぐ鹿/わかくさやまのしばふでくつろぐしか 柿の葉寿司/かきのはずし
        大和三山に囲まれた橿原/やまとさんざんにかこまれたかしはら 桜井/さくらい 五條に残る江戸時代の町並み/ごじょうにのこるえどじだいのまちなみ 御所/ごせ 天理/てんり
        世界最古の木造伽藍の法隆寺/せかいさいこのもくぞうがらんのほうりゅうじ 曽爾高原/そにこうげん 十津川に架かる谷瀬の吊り橋/とつかわにかかるたにせのつりばし 石舞台古墳/いしぶたいこふん 春日大社/かすがたいしゃ
        墨づくり/すみづくり お水取り/おみずとり 三輪そうめん/みわそうめん 飛鳥鍋/あすかなべ 茶粥/ちゃがゆ
      `,
      30: `
        和歌山/わかやま 白浜の白い砂浜と千畳敷/しらはまのしろいすなはまとせんじょうじき 国宝の大塔が建つ根来寺/こくほうのだいとうがたつねごろじ 那智の滝の深い森に響く轟音/なちのたきのふかいもりにひびくごうおん 紀州の梅干し/きしゅうのうめぼし
        熊野川の河口に開けた新宮/くまのがわのかこうにひらけたしんぐう 田辺/たなべ 御坊の寺内町に伝わる古い歴史/ごぼうのじないまちにつたわるふるいれきし 海南/かいなん 橋本/はしもと
        杉並木が奥之院へ続く高野山/すぎなみきがおくのいんへつづくこうやさん 潮岬/しおのみさき 奇岩が海へ一列に並ぶ橋杭岩/きがんがうみへいちれつにならぶはしぐいいわ あらぎ島/あらぎじま 熊野本宮大社/くまのほんぐうたいしゃ
        じゃばら/じゃばら 紀州漆器/きしゅうしっき めはり寿司/めはりずし 金山寺味噌/きんざんじみそ 釜揚げしらす/かまあげしらす
      `,
      31: `
        鳥取/とっとり 倉吉に続く白壁土蔵群/くらよしにつづくしらかべどぞうぐん 三朝温泉の河原に湧く湯けむり/みささおんせんのかわらにわくゆけむり 海風が風紋を描く鳥取砂丘/うみかぜがふうもんをえがくとっとりさきゅう 二十世紀梨/にじっせいきなし
        弓ヶ浜半島の付け根の米子/ゆみがはまはんとうのつけねのよなご 境港/さかいみなと 八頭の山あいを走る赤い若桜鉄道/やずのやまあいをはしるあかいわかさてつどう 琴浦/ことうら 智頭/ちづ
        大山の麓に広がる草原/だいせんのふもとにひろがるそうげん 浦富海岸/うらどめかいがん 白うさぎ神話の舞台の白兎神社/しろうさぎしんわのぶたいのはくとじんじゃ 雨滝/あめだき 不動院岩屋堂/ふどういんいわやどう
        因州和紙/いんしゅうわし しゃんしゃん祭/しゃんしゃんまつり 松葉ガニ/まつばがに 白バラ牛乳/しろばらぎゅうにゅう とうふちくわ/とうふちくわ
      `,
      32: `
        島根/しまね 松江の堀川を巡る遊覧船/まつえのほりかわをめぐるゆうらんせん 大しめ縄が拝殿に掛かる出雲大社/おおしめなわがはいでんにかかるいずもたいしゃ 宍道湖の夕日が湖面を染める絶景/しんじこのゆうひがこめんをそめるぜっけい 出雲そば/いずもそば
        日本海の魚と神楽の浜田/にほんかいのさかなとかぐらのはまだ 益田/ますだ 安来節のどじょう掬いが伝わる安来/やすぎぶしのどじょうすくいがつたわるやすぎ 津和野/つわの 雲南/うんなん
        隠岐諸島の崖で草を食む牛/おきしょとうのがけでくさをはむうし 三瓶山/さんべさん 大森の町並みが残る石見銀山/おおもりのまちなみがのこるいわみぎんざん 由志園/ゆうしえん 足立美術館/あだちびじゅつかん
        石見神楽/いわみかぐら 袖師焼/そでしやき 赤天/あかてん しじみ汁/しじみじる 若草の和菓子/わかくさのわがし
      `,
      33: `
        岡山/おかやま 倉敷の川辺に並ぶ白壁の蔵/くらしきのかわべにならぶしらかべのくら 池と芝生が広がる岡山後楽園/いけとしばふがひろがるおかやまこうらくえん 蒜山高原に放牧された牛/ひるぜんこうげんにほうぼくされたうし きび団子/きびだんご
        津山の城跡を彩る満開の桜/つやまのしろあとをいろどるまんかいのさくら 総社/そうじゃ 宇野港とフェリーが行き交う玉野/うのこうとふぇりーがいきかうたまの 笠岡/かさおか 新見/にいみ
        赤茶の瓦が続く吹屋のベンガラ/あかちゃのかわらがつづくふきやのべんがら 井倉洞/いくらどう 鷲羽山から見渡す瀬戸大橋/わしゅうざんからみわたすせとおおはし 吉備津神社/きびつじんじゃ 日生の港/ひなせのみなと
        備中神楽/びっちゅうかぐら 備前焼/びぜんやき 白桃/はくとう ままかり/ままかり えびめし/えびめし
      `,
      34: `
        広島/ひろしま 尾道の急な坂道と古い石段/おのみちのきゅうなさかみちとふるいいしだん 満潮の海に浮かぶ厳島神社/まんちょうのうみにうかぶいつくしまじんじゃ 生口島の斜面に実る黄色いレモン/いくちじまのしゃめんにみのるきいろいれもん もみじ饅頭/もみじまんじゅう
        呉市のドックに息づく造船の歴史/くれしのどっくにいきづくぞうせんのれきし 三原/みはら 駅前にお城がそびえる福山/えきまえにおしろがそびえるふくやま 三次/みよし 庄原/しょうばら
        帝釈峡の渓谷に架かる雄橋/たいしゃくきょうのけいこくにかかるおんばし 音戸の瀬戸/おんどのせと 常夜灯が港を照らす鞆の浦/じょうやとうがみなとをてらすとものうら 平和記念公園/へいわきねんこうえん 耕三寺/こうさんじ
        熊野筆/くまのふで 竹原の町並み/たけはらのまちなみ 府中焼き/ふちゅうやき 焼き牡蠣/やきがき 汁なし担担麺/しるなしたんたんめん
      `,
      35: `
        山口/やまぐち 岩国の城下町に伝わる押し寿司/いわくにのじょうかまちにつたわるおしずし 五連の木組みが美しい錦帯橋/ごれんのきぐみがうつくしいきんたいきょう 秋吉台の草原に並ぶ石灰岩/あきよしだいのそうげんにならぶせっかいがん 瓦そば/かわらそば
        美祢の地下に広がる秋芳洞/みねのちかにひろがるあきよしどう 長門/ながと 関門海峡の潮風が吹く下関/かんもんかいきょうのしおかぜがふくしものせき 周南/しゅうなん 防府/ほうふ
        青い海へ伸びる角島大橋/あおいうみへのびるつのしまおおはし 元乃隅神社/もとのすみじんじゃ 湯治の風情が残る俵山温泉/とうじのふぜいがのこるたわらやまおんせん 青海島/おおみじま 瑠璃光寺/るりこうじ
        萩焼/はぎやき 金魚ちょうちん/きんぎょちょうちん ふく刺し/ふくさし 外郎/ういろう 宇部ラーメン/うべらーめん
      `,
      36: `
        徳島/とくしま 板野にある四国霊場の一番札所/いたのにあるしこくれいじょうのいちばんふだしょ シラクチカズラで編まれた祖谷のかずら橋/しらくちかずらであまれたいやのかずらばし 鳴門海峡/なるとかいきょう すだち/すだち
        阿南に立つ四国最東端の灯台/あなんにたつしこくさいとうたんのとうだい 美馬/みま 吉野川の中流に開ける三好/よしのがわのちゅうりゅうにひらけるみよし 小松島/こまつしま 吉野川/よしのがわ
        大歩危の岩肌を削る急流/おおぼけのいわはだをけずるきゅうりゅう 剣山/つるぎさん 防火壁が続くうだつの町並み/ぼうかへきがつづくうだつのまちなみ 大麻比古神社/おおあさひこじんじゃ 薬王寺/やくおうじ
        阿波踊り/あわおどり 阿波藍の甕で深く染めた布/あわあいのかめでふかくそめたぬの 半田そうめん/はんだそうめん でこまわし/でこまわし そば米雑炊/そばごめぞうすい
      `,
      37: `
        香川/かがわ 高松の港に寄り添う玉藻公園/たかまつのみなとによりそうたまもこうえん 紫雲山を背にした栗林公園/しうんざんをせにしたりつりんこうえん 小豆島の丘で実る緑のオリーブ/しょうどしまのおかでみのるみどりのおりーぶ 讃岐うどん/さぬきうどん
        高い石垣がそびえる丸亀城/たかいいしがきがそびえるまるがめじょう 坂出/さかいで 観音寺の浜に描かれた銭形砂絵/かんおんじのはまにえがかれたぜにがたすなえ 善通寺/ぜんつうじ 東かがわ/ひがしかがわ
        夕日が水面に映える父母ヶ浜/ゆうひがみなもにはえるちちぶがはま 金刀比羅宮/ことひらぐう 屋島から見渡す多島海の海/やしまからみわたすたとうかいのうみ 直島/なおしま 満濃池/まんのういけ
        和三盆/わさんぼん 庵治石/あじいし 骨付鳥/ほねつきどり あん餅雑煮/あんもちぞうに オリーブ茶/おりーぶちゃ
      `,
      38: `
        愛媛/えひめ 松山の城下を走る路面電車/まつやまのじょうかをはしるろめんでんしゃ 道後温泉の木造三層楼の本館/どうごおんせんのもくぞうさんそうろうのほんかん 鎖場が連なる霊峰の石鎚山/くさりばがつらなるれいほうのいしづちさん 鯛めし/たいめし
        今治の造船所とタオル織り/いまばりのぞうせんじょとたおるおり 西条/さいじょう 宇和島のリアス海岸で育つ真珠/うわじまのりあすかいがんでそだつしんじゅ 大洲/おおず 八幡浜/やわたはま
        海を自転車で渡るしまなみ海道/うみをじてんしゃでわたるしまなみかいどう 佐田岬/さだみさき 牛が草を食む四国カルスト/うしがくさをはむしこくかるすと 内子座/うちこざ 面河渓/おもごけい
        砥部焼/とべやき 伊予水引/いよみずひき じゃこ天/じゃこてん いよかん/いよかん 坊っちゃん団子/ぼっちゃんだんご
      `,
      39: `
        高知/こうち 四万十市の清流と沈下橋/しまんとしのせいりゅうとちんかばし 五台山に広がる牧野植物園/ごだいさんにひろがるまきのしょくぶつえん 桂浜に立つ龍馬像と太平洋/かつらはまにたつりょうまぞうとたいへいよう カツオのたたき/かつおのたたき
        室戸の岬に砕ける黒潮の波/むろとのみさきにくだけるくろしおのなみ 安芸/あき 須崎の静かな入り江と横浪三里/すざきのしずかないりえとよこなみさんり 南国市/なんこくし 宿毛/すくも
        仁淀ブルーと称される仁淀川/によどぶるーとしょうされるによどがわ 足摺岬/あしずりみさき 龍河洞に眠る弥生時代の土器/りゅうがどうにねむるやよいじだいのどき 中津渓谷/なかつけいこく モネの庭/もねのにわ
        よさこい/よさこい 土佐和紙/とさわし ゆずぽん酢/ゆずぽんず 芋けんぴ/いもけんぴ 鍋焼きラーメン/なべやきらーめん
      `,
      40: `
        福岡/ふくおか 博多の夜を照らす那珂川沿いの屋台/はかたのよるをてらすなかがわぞいのやたい 梅の花が咲く太宰府天満宮/うめのはながさくだざいふてんまんぐう 糸島の海に立つ白い鳥居/いとしまのうみにたつしろいとりい 辛子明太子/からしめんたいこ
        門司港に並ぶ明治の洋館/もじこうにならぶめいじのようかん 久留米/くるめ 柳川の掘割を進むどんこ舟/やながわのほりわりをすすむどんこぶね 飯塚/いいづか 宗像/むなかた
        篠栗の森に根を張る落羽松/ささぐりのもりにねをはるらくうしょう 英彦山/ひこさん 博多湾を囲む砂州の海の中道/はかたわんをかこむさすのうみのなかみち 秋月の城下町/あきづきのじょうかまち 宮地嶽神社/みやじだけじんじゃ
        小石原焼/こいしわらやき 山笠/やまかさ もつ鍋/もつなべ 梅ヶ枝餅/うめがえもち ごまさば/ごまさば
      `,
      41: `
        佐賀/さが 有田に並ぶ磁器窯の煙突/ありたにならぶじきがまのえんとつ 吉野ヶ里遺跡の弥生の物見櫓/よしのがりいせきのやよいのものみやぐら 有明海に広がる広大な干潟/ありあけかいにひろがるこうだいなひがた 小城羊羹/おぎようかん
        唐津の浜に続く虹の松原/からつのはまにつづくにじのまつばら 鳥栖/とす 伊万里の大川内山に並ぶ秘窯の里/いまりのおおかわちやまにならぶひようのさと 嬉野/うれしの 武雄/たけお
        七ツ釜に開いた玄武岩の洞窟/ななつがまにあいたげんぶがんのどうくつ 浜野浦の棚田/はまのうらのたなだ 波戸岬の海中に建つ展望塔/はどみさきのかいちゅうにたつてんぼうとう 祐徳稲荷/ゆうとくいなり 大魚神社の海中鳥居/おおうおじんじゃのかいちゅうとりい
        鍋島緞通/なべしまだんつう バルーンフェスタ/ばるーんふぇすた イカの活き造り/いかのいきづくり シシリアンライス/ししりあんらいす 温泉湯豆腐/おんせんゆどうふ
      `,
      42: `
        長崎/ながさき 佐世保の沖に浮かぶ九十九島/させぼのおきにうかぶくじゅうくしま 川面に丸い輪を描く眼鏡橋/かわもにまるいわをえがくめがねばし 稲佐山から見下ろす長崎港の夜景/いなさやまからみおろすながさきこうのやけい 長崎カステラ/ながさきかすてら
        諫早の海を仕切る堤防道路/いさはやのうみをしきるていぼうどうろ 平戸/ひらど 島原の湧水路を泳ぐ錦鯉/しまばらのゆうすいろをおよぐにしきごい 対馬/つしま 五島/ごとう
        洋上に浮かぶ廃墟の軍艦島/ようじょうにうかぶはいきょのぐんかんじま 石岳展望台/いしだけてんぼうだい 仁田峠を彩る雲仙の紅葉/にたとうげをいろどるうんぜんのこうよう 大浦天主堂/おおうらてんしゅどう 出島/でじま
        波佐見焼/はさみやき 蛇踊り/じゃおどり ちゃんぽん/ちゃんぽん 皿うどん/さらうどん 角煮まんじゅう/かくにまんじゅう
      `,
      43: `
        熊本/くまもと 玉名の菊池川沿いに湧く温泉/たまなのきくちがわぞいにわくおんせん 熊本城の武者返しの石垣/くまもとじょうのむしゃがえしのいしがき 阿蘇山の中岳から上がる噴煙/あそさんのなかだけからあがるふんえん からしれんこん/からしれんこん
        天草の島を結ぶ天草五橋/あまくさのしまをむすぶあまくさごきょう 八代/やつしろ 水俣に広がる不知火海の夕景/みなまたにひろがるしらぬいかいのゆうけい 菊池/きくち 山鹿/やまが
        草千里の草原で水を飲む馬/くさせんりのそうげんでみずをのむうま 鍋ヶ滝/なべがたき 石橋から水を放つ通潤橋/いしばしからみずをはなつつうじゅんきょう 崎津教会/さきつきょうかい 白川水源/しらかわすいげん
        灯籠踊り/とうろうおどり 肥後象嵌/ひごぞうがん 馬刺し/ばさし いきなり団子/いきなりだんご 太平燕/たいぴーえん
      `,
      44: `
        大分/おおいた 別府の街角から上る湯けむり/べっぷのまちかどからのぼるゆけむり 宇佐神宮の森に建つ朱の本殿/うさじんぐうのもりにたつしゅのほんでん 由布岳の双耳峰を映す朝の金鱗湖/ゆふだけのそうじほうをうつすあさのきんりんこ とり天/とりてん
        中津の城下町と耶馬渓の奇岩/なかつのじょうかまちとやばけいのきがん 日田/ひた 竹田の湧水群と歴史ある城下町/たけたのゆうすいぐんとれきしあるじょうかまち 佐伯/さいき 臼杵/うすき
        原尻の滝が田園に描く半円/はらじりのたきがでんえんにえがくはんえん 慈恩の滝/じおんのたき 九重連山を染めるミヤマキリシマ/くじゅうれんざんをそめるみやまきりしま 岡城跡/おかじょうあと 高崎山/たかさきやま
        小鹿田焼/おんたやき 竹細工/たけざいく だんご汁/だんごじる かぼす/かぼす やせうま/やせうま
      `,
      45: `
        宮崎/みやざき 日南の海に並ぶ鬼の洗濯板/にちなんのうみにならぶおにのせんたくいた 海の岩窟の中に建つ鵜戸神宮/うみのがんくつのなかにたつうどじんぐう 高千穂峡を落ちる真名井の滝/たかちほきょうをおちるまないのたき 冷や汁/ひやじる
        霧島の麓に開けた都城/きりしまのふもとにひらけたみやこのじょう 延岡/のべおか 小林の生駒高原に咲くコスモス/こばやしのいこまこうげんにさくこすもす 日向/ひゅうが 西都/さいと
        青島を囲む亜熱帯のビロウ樹/あおしまをかこむあねったいのびろうじゅ 都井岬/といみさき えびの高原の松林と不動池/えびのこうげんのまつばやしとふどういけ 天岩戸神社/あまのいわとじんじゃ 照葉大吊橋/てるはおおつりばし
        夜神楽/よかぐら 飫肥杉/おびすぎ チキン南蛮/ちきんなんばん 肉巻きおにぎり/にくまきおにぎり 完熟マンゴー/かんじゅくまんごー
      `,
      46: `
        鹿児島/かごしま 指宿の波打ち際の砂むし温泉/いぶすきのなみうちぎわのすなむしおんせん 錦江湾を借景にした仙巌園/きんこうわんをしゃっけいにしたせんがんえん 噴煙を上げる活火山の桜島/ふんえんをあげるかっかざんのさくらじま さつま揚げ/さつまあげ
        出水の平野に冬に集まるツル/いずみのへいやにふゆにあつまるつる 霧島/きりしま 薩摩川内の河口に広がる城下町/さつませんだいのかこうにひろがるじょうかまち 鹿屋/かのや 枕崎/まくらざき
        屋久島の森に生きる屋久杉/やくしまのもりにいきるやくすぎ 奄美大島/あまみおおしま 甑島の断崖と長目の浜/こしきしまのだんがいとながめのはま 開聞岳/かいもんだけ 曾木の滝/そぎのたき
        大島紬/おおしまつむぎ 薩摩切子/さつまきりこ 白くま/しろくま 黒酢/くろず あくまき/あくまき
      `,
      47: `
        沖縄/おきなわ 那覇の市場が賑わう国際通り/なはのいちばがにぎわうこくさいどおり 朱塗りの正殿がそびえる首里城/しゅぬりのせいでんがそびえるしゅりじょう 慶良間諸島を包むケラマブルー/けらましょとうをつつむけらまぶるー 沖縄そば/おきなわそば
        名護のやんばるに広がる亜熱帯の森/なごのやんばるにひろがるあねったいのもり 糸満/いとまん 浦添の崖に築かれたようどれ/うらそえのがけにきずかれたようどれ うるま/うるま 読谷/よみたん
        万座毛の象の鼻に似た石灰岩/まんざもうのぞうのはなににたせっかいがん 石垣島/いしがきじま 伊江島のゆり祭りとタッチュー/いえじまのゆりまつりとたっちゅー 川平湾/かびらわん 斎場御嶽/せーふぁうたき
        エイサー/えいさー 紅型/びんがた サーターアンダギー/さーたーあんだぎー 海ぶどう/うみぶどう ラフテー/らふてー
      `,
    },
    usa: {
      1: `
        アラバマ州/あらばましゅう ロケット開発の街ハンツビル/ろけっとかいはつのまちはんつびる 往年のデキシー鉄道博物館/おうねんのできしーてつどうはくぶつかん メキシコ湾に開けるモービル湾/めきしこわんにひらけるもーびるわん ホワイトソースのチキン/ほわいとそーすのちきん
        製鉄の歴史が息づくバーミングハム/せいてつのれきしがいきづくばーみんぐはむ モンゴメリー/もんごめりー 大学フットボールが熱いタスカルーサ/だいがくふっとぼーるがあついたすかるーさ オーバーン/おーばーん セルマ/せるま
        白い砂浜が続くガルフショアーズ/しろいすなはまがつづくがるふしょあーず リトルリバー峡谷/りとるりばーきょうこく 州最高峰チハ山の花崗岩の尾根/しゅうさいこうほうちはさんのかこうがんのおね レイクマーティン/れいくまーてぃん バルカン像/ばるかんぞう
        アイアンボウルの歓声/あいあんぼうるのかんせい マッスルショールズのスタジオ/まっするしょーるずのすたじお フライドグリーントマト/ふらいどぐりーんとまと ピーカンパイ/ぴーかんぱい ピーチパーク/ぴーちぱーく
      `,
      2: `
        アラスカ州/あらすかしゅう 水上飛行機が飛び立つアンカレジ/すいじょうひこうきがとびたつあんかれじ 雲を貫くデナリ国立公園/くもをつらぬくでなりこくりつこうえん 青い氷壁が迫るマタヌスカ氷河/あおいひょうへきがせまるまたぬすかひょうが スモークサーモン/すもーくさーもん
        極北のオーロラ観測地フェアバンクス/きょくほくのおーろらかんそくちふぇあばんくす ジュノー/じゅのー ロシア正教会の屋根が残るシトカ/ろしあせいきょうかいのやねがのこるしとか スワード/すわーど コディアック/こでぃあっく
        海に氷山が崩れ落ちるグレイシャーベイ/うみにひょうざんがくずれおちるぐれいしゃーべい ケナイフィヨルド/けないふぃよるど オーロラの光/おーろらのひかり ユーコン川/ゆーこんがわ プリンスウィリアム湾/ぷりんすうぃりあむわん
        犬ぞりレース/いぬぞりれーす トーテムポール/とーてむぽーる キングクラブ/きんぐくらぶ オヒョウ/おひょう トナカイソーセージ/となかいそーせーじ
      `,
      4: `
        アリゾナ州/ありぞなしゅう 星空の天文台があるフラッグスタッフ/ほしぞらのてんもんだいがあるふらっぐすたっふ 砂漠の都を見下ろすキャメルバック山/さばくのみやこをみおろすきゃめるばっくさん 赤い断崖が連なるグランドキャニオン/あかいだんがいがつらなるぐらんどきゃにおん ソノラ風ホットドッグ/そのらふうほっとどっぐ
        太陽とヤシの木が迎えるフェニックス/たいようとやしのきがむかえるふぇにっくす ツーソン/つーそん 赤茶の岩山が連なる聖地セドナ/あかちゃのいわやまがつらなるせいちせどな ユマ/ゆま スコッツデール/すこっつでーる
        波打つ砂岩の谷アンテロープキャニオン/なみうつさがんのたにあんてろーぷきゃにおん ペトリファイドフォレスト/ぺとりふぁいどふぉれすと 腕を広げた巨木サワロサボテン/うでをひろげたきょぼくさわろさぼてん ハバス滝/はばすだき スライドロック/すらいどろっく
        モニュメントバレー/もにゅめんとばれー ホピの織物/ほぴのおりもの ウチワサボテンの実/うちわさぼてんのみ フライドブレッド/ふらいどぶれっど ソノラ砂漠/そのらさばく
      `,
      5: `
        アーカンソー州/あーかんそーしゅう アーカンソー川のほとりのリトルロック/あーかんそーがわのほとりのりとるろっく 湯治場の歴史が残るホットスプリングス/とうじばのれきしがのこるほっとすぷりんぐす 深い森と清流のオザーク高原/ふかいもりとせいりゅうのおざーくこうげん ナマズのフライ/なまずのふらい
        紅葉の山並みに抱かれたフェイエットビル/こうようのやまなみにだかれたふぇいえっとびる ベントンビル/べんとんびる 辺境の砦が残るフォートスミス/へんきょうのとりでがのこるふぉーとすみす ジョーンズボロ/じょーんずぼろ ユーレカスプリングス/ゆーれかすぷりんぐす
        カヌーで下るバッファロー国立河川/かぬーでくだるばっふぁろーこくりつかせん プチジーン州立公園/ぷちじーんしゅうりつこうえん 雲海の上にそびえるマウントマガジン/うんかいのうえにそびえるまうんとまがじん クリスタルブリッジズ/くりすたるぶりっじず クレーターオブダイヤモンズ/くれーたーおぶだいやもんず
        ブランチャードスプリングス/ぶらんちゃーどすぷりんぐす ホワイト川/ほわいとがわ フライドピクルス/ふらいどぴくるす ポッサムパイ/ぽっさむぱい チョコレートグレービー/ちょこれーとぐれーびー
      `,
      6: `
        カリフォルニア州/かりふぉるにあしゅう 霧と坂の街サンフランシスコ/きりとさかのまちさんふらんしすこ 朱色の吊り橋ゴールデンゲートブリッジ/しゅいろのつりばしごーるでんげーとぶりっじ 花崗岩の絶壁ヨセミテ渓谷/かこうがんのぜっぺきよせみてけいこく サワードウ/さわーどう
        映画の都とヤシ並木のロサンゼルス/えいがのみやことやしなみきのろさんぜるす サンディエゴ/さんでぃえご ゴールドラッシュの州都サクラメント/ごーるどらっしゅのしゅうとさくらめんと パサデナ/ぱさでな モントレー/もんとれー
        海面下の塩原が広がるデスバレー/かいめんかのえんげんがひろがるですばれー ビッグサー/びっぐさー 山間に青い水を湛えるタホ湖/やまあいにあおいみずをたたえるたほこ ジョシュアツリー/じょしゅあつりー ハリウッドサイン/はりうっどさいん
        レッドウッドの森/れっどうっどのもり ケーブルカー/けーぶるかー フィッシュタコス/ふぃっしゅたこす アボカドトースト/あぼかどとーすと アーモンド/あーもんど
      `,
      8: `
        コロラド州/ころらどしゅう 標高一マイルの都市デンバー/ひょうこういちまいるのとしでんばー 赤い岩壁が音響を生むレッドロックス/あかいがんぺきがおんきょうをうむれっどろっくす 湖面に双峰が映るマルーンベルズ/こめんにそうほうがうつるまるーんべるず グリーンチリ/ぐりーんちり
        岩峰フラットアイアンを仰ぐボルダー/がんぽうふらっとあいあんをあおぐぼるだー アスペン/あすぺん パウダースノーで名高いスキー場ベイル/ぱうだーすのーでなだかいすきーじょうべいる プエブロ/ぷえぶろ デュランゴ/でゅらんご
        崖に岩窟住居が残るメサベルデ/がけにがんくつじゅうきょがのこるめさべるで グレートサンドデューンズ/ぐれーとさんどでゅーんず 雲を突き抜ける名峰パイクスピーク/くもをつきぬけるめいほうぱいくすぴーく ガーデンオブザゴッズ/がーでんおぶざごっず ロイヤルゴージ/ろいやるごーじ
        ゴールドラッシュの鉱山跡/ごーるどらっしゅのこうざんあと フォートコリンズ/ふぉーとこりんず 高原のラム料理/こうげんのらむりょうり パリセードの桃/ぱりせーどのもも ロッキーフォードのメロン/ろっきーふぉーどのめろん
      `,
      9: `
        コネチカット州/こねちかっとしゅう コネチカット川沿いのミドルタウン/こねちかっとがわぞいのみどるたうん 木造捕鯨船が並ぶミスティック港/もくぞうほげいせんがならぶみすてぃっくこう 紅葉の谷を流れるフーサトニック川/こうようのたにをながれるふーさとにっくがわ ニューヘイブンピザ/にゅーへいぶんぴざ
        黄金ドームの州議事堂があるハートフォード/おうごんどーむのしゅうぎじどうがあるはーとふぉーど ブリッジポート/ぶりっじぽーと ロングアイランド湾に面するスタンフォード/ろんぐあいらんどわんにめんするすたんふぉーど ノーウォーク/のーうぉーく ウォーターベリー/うぉーたーべりー
        川辺に石の塔が立つジレット城/かわべにいしのとうがたつじれっとじょう ハモナセットビーチ/はもなせっとびーち 巨人伝説の山スリーピングジャイアント/きょじんでんせつのやますりーぴんぐじゃいあんと タルコット山/たるこっとさん エセックス蒸気鉄道/えせっくすじょうきてつどう
        イエール大学/いえーるだいがく マークトウェインの家/まーくとうぇいんのいえ 蒸しチーズバーガー/むしちーずばーがー シードル/しーどる ナツメグ州の愛称/なつめぐしゅうのあいしょう
      `,
      10: `
        デラウェア州/でらうぇあしゅう 歴史あるレンガ建築の州都ドーバー/れきしあるれんがけんちくのしゅうとどーばー 岬を守るルイスの白い灯台/みさきをまもるるいすのしろいとうだい 渡り鳥が集うボンベイフック湿地/わたりどりがつどうぼんべいふっくしっち スクラップル/すくらっぷる
        クリスティーナ川が流れるウィルミントン/くりすてぃーながわがながれるうぃるみんとん ニューキャッスル/にゅーきゃっする 木道が海岸を彩るリホボスビーチ/もくどうがかいがんをいろどるりほぼすびーち ミルフォード/みるふぉーど スミルナ/すみるな
        砂丘と松林のケープヘンローペン/さきゅうとまつばやしのけーぷへんろーぺん ブランディワイン渓谷/ぶらんでぃわいんけいこく 大戦の砲台跡が残るフォートマイルズ/たいせんのほうだいあとがのこるふぉーとまいるず ウィンタートゥール/うぃんたーとぅーる ハグレー博物館/はぐれーはくぶつかん
        ベサニービーチ/べさにーびーち トラップポンド州立公園/とらっぷぽんどしゅうりつこうえん ピーチパイ/ぴーちぱい 塩水タフィー/しおみずたふぃー ボードウォークのポテト/ぼーどうぉーくのぽてと
      `,
      12: `
        フロリダ州/ふろりだしゅう パステル色のアールデコが並ぶマイアミ/ぱすてるいろのあーるでこがならぶまいあみ ロケットが飛ぶケネディ宇宙センター/ろけっとがとぶけねでぃうちゅうせんたー ワニが棲む大湿原エバーグレーズ/わにがすむだいしつげんえばーぐれーず キーライムパイ/きーらいむぱい
        巨大なテーマパークの街オーランド/きょだいなてーまぱーくのまちおーらんど タンパ/たんぱ セントジョンズ川河口のジャクソンビル/せんとじょんずがわかこうのじゃくそんびる セントオーガスティン/せんとおーがすてぃん ペンサコーラ/ぺんさこーら
        珊瑚礁の孤島ドライトートゥガス/さんごしょうのことうどらいとーとぅがす サニベル島/さにべるとう 澄んだ湧水に集うマナティーの入り江/すんだゆうすいにつどうまなてぃーのいりえ オキーチョビー湖/おきーちょびーこ サルバドールダリ美術館/さるばどーるだりびじゅつかん
        カスティーヨ砦/かすてぃーよとりで マングローブ林/まんぐろーぶばやし キューバンサンド/きゅーばんさんど オレンジジュース/おれんじじゅーす フライドコンチ/ふらいどこんち
      `,
      13: `
        ジョージア州/じょーじあしゅう オークの並木が美しい歴史都市サバンナ/おーくのなみきがうつくしいれきしとしさばんな 白い噴水が涼を呼ぶフォーサイス公園/しろいふんすいがりょうをよぶふぉーさいすこうえん 花崗岩の一枚岩ストーンマウンテン/かこうがんのいちまいいわすとーんまうんてん ピーチコブラー/ぴーちこぶらー
        南部の経済と航空の拠点アトランタ/なんぶのけいざいとこうくうのきょてんあとらんた オーガスタ/おーがすた 桜並木と音楽の街メイコン/さくらなみきとおんがくのまちめいこん アセンズ/あせんず ヴァルドスタ/ゔぁるどすた
        吊り橋から覗くタルラ渓谷/つりばしからのぞくたるらけいこく ジキル島/じきるとう 野生の馬が砂丘を歩むカンバーランド島/やせいのうまがさきゅうをあゆむかんばーらんどとう プロビデンスキャニオン/ぷろびでんすきゃにおん オキーフェノキー湿地/おきーふぇのきーしっち
        ピードモント公園/ぴーどもんとこうえん リトルホワイトハウス/りとるほわいとはうす ピーカンの砂糖がけ/ぴーかんのさとうがけ スイートオニオン/すいーとおにおん 茹でピーナッツ/ゆでぴーなっつ
      `,
      15: `
        ハワイ州/はわいしゅう ワイキキの海とヤシが迎えるホノルル/わいききのうみとやしがむかえるほのるる 王朝の栄華を伝えるイオラニ宮殿/おうちょうのえいがをつたえるいおらにきゅうでん オアフ島の海辺にそびえるダイヤモンドヘッド/おあふとうのうみべにそびえるだいやもんどへっど ポケ/ぽけ
        虹と雨が訪れる港町ヒロ/にじとあめがおとずれるみなとまちひろ カイルアコナ/かいるあこな マウイ島西岸の港町ラハイナ/まういとうせいがんのみなとまちらはいな ハナレイ/はなれい カパア/かぱあ
        赤い溶岩が大地を造るキラウエア火山/あかいようがんがだいちをつくるきらうえあかざん ハレアカラ/はれあから 赤土の断崖が続くワイメア渓谷/あかつちのだんがいがつづくわいめあけいこく ナパリ海岸/なぱりかいがん マウナケア/まうなけあ
        フラダンス/ふらだんす ウクレレ/うくれれ ロコモコ/ろこもこ マラサダ/まらさだ シェイブアイス/しぇいぶあいす
      `,
      16: `
        アイダホ州/あいだほしゅう 緑の並木が美しい州都ボイシ/みどりのなみきがうつくしいしゅうとぼいし 花崗岩が林立するシティオブロックス/かこうがんがりんりつするしてぃおぶろっくす 水煙が轟くショショーニ滝/みずけむりがとどろくしょしょーにだき ハックルベリージャム/はっくるべりーじゃむ
        じゃがいも畑が広がるレックスバーグ/じゃがいもばたけがひろがるれっくすばーぐ ポカテロ/ぽかてろ 透き通る湖畔のリゾート地コーダレーン/すきとおるこはんのりぞーとちこーだれーん モスコー/もすこー ツインフォールズ/ついんふぉーるず
        黒い溶岩台地クレーターズオブザムーン/くろいようがんだいちくれーたーずおぶざむーん ソートゥース山脈/そーとぅーすさんみゃく 北米最深の渓谷ヘルズキャニオン/ほくべいさいしんのけいこくへるずきゃにおん レッドフィッシュ湖/れっどふぃっしゅこ ブルーノー砂丘/ぶるーのーさきゅう
        サンバレー/さんばれー ベイクドポテト/べいくどぽてと スターガーネット/すたーがーねっと レインボートラウト/れいんぼーとらうと スパッドキャンディー/すぱっどきゃんでぃー
      `,
      17: `
        イリノイ州/いりのいしゅう 摩天楼が湖岸にそびえる大都市シカゴ/まてんろうがこがんにそびえるだいとししかご 空を映す銀色の豆クラウドゲート/そらをうつすぎんいろのまめくらうどげーと 水平線が広がる五大湖のミシガン湖/すいへいせんがひろがるごだいこのみしがんこ ディープディッシュピザ/でぃーぷでぃっしゅぴざ
        リンカーンゆかりの州都スプリングフィールド/りんかーんゆかりのしゅうとすぷりんぐふぃーるど ピオリア/ぴおりあ 日本庭園で有名なロックフォード/にほんていえんでゆうめいなろっくふぉーど シャンペーン/しゃんぺーん ガリーナ/がりーな
        砂岩の渓谷スターブドロック/さがんのけいこくすたーぶどろっく ショーニー国有林/しょーにーこくゆうりん ミシシッピ文化が遺したカホキア墳丘/みししっぴぶんかがのこしたかほきあふんきゅう バハイ礼拝堂/ばはいれいはいどう リンカーンの家/りんかーんのいえ
        アドラー天文台/あどらーてんもんだい ブルースフェスティバル/ぶるーすふぇすてぃばる イタリアンビーフ/いたりあんびーふ ポップコーンミックス/ぽっぷこーんみっくす ホースシューサンド/ほーすしゅーさんど
      `,
      18: `
        インディアナ州/いんでぃあなしゅう 自動車レースで有名なインディアナポリス/じどうしゃれーすでゆうめいないんでぃあなぽりす 世界三大レースの舞台スピードウェイ/せかいさんだいれーすのぶたいすぴーどうぇい ヨットと釣りが楽しめる広大なモンロー湖/よっととつりがたのしめるこうだいなもんろーこ テンダーロインサンド/てんだーろいんさんど
        三つの川が合流する都市フォートウェイン/みっつのかわがごうりゅうするとしふぉーとうぇいん エバンズビル/えばんずびる ガラス瓶の博物館がある街マンシー/がらすびんのはくぶつかんがあるまちまんしー サウスベンド/さうすべんど ゲーリー/げーりー
        砂岩の谷のターキーラン州立公園/さがんのたにのたーきーらんしゅうりつこうえん ブラウン郡の森/ぶらうんぐんのもり 古戦場を流れるティッペカヌー川/こせんじょうをながれるてぃっぺかぬーがわ マレンゴ洞窟/まれんごどうくつ フレンチリックの温泉/ふれんちりっくのおんせん
        ノートルダム大学/のーとるだむだいがく カバードブリッジ/かばーどぶりっじ シュガークリームパイ/しゅがーくりーむぱい サイダーの果樹園/さいだーのかじゅえん フージャーバスケ/ふーじゃーばすけ
      `,
      19: `
        アイオワ州/あいおわしゅう 金色の議事堂が輝く州都デモイン/きんいろのぎじどうがかがやくしゅうとでもいん マディソン郡の屋根付き橋/までぃそんぐんのやねつきばし 風積土の丘が連なるロウスヒルズ/ふうせきどのおかがつらなるろうすひるず スイートコーン/すいーとこーん
        チェコ文化が息づくシーダーラピッズ/ちぇこぶんかがいきづくしーだーらぴっず ダベンポート/だべんぽーと ミズーリ川沿いの交易都市スーシティ/みずーりがわぞいのこうえきとしすーしてぃ エイムズ/えいむず ダビューク/だびゅーく
        森の谷に開くマコケタ洞窟/もりのたににひらくまこけたどうくつ エフィジーマウンズ/えふぃじーまうんず 絶景のパイクスピーク州立公園/ぜっけいのぱいくすぴーくしゅうりつこうえん スピリット湖/すぴりっとこ アマナ集落/あまなしゅうらく
        フィールドオブドリームス/ふぃーるどおぶどりーむす バターの牛像/ばたーのうしぞう ルースミートサンド/るーすみーとさんど サワーチェリーパイ/さわーちぇりーぱい カバードワゴン/かばーどわごん
      `,
      20: `
        カンザス州/かんざすしゅう 自由州の歴史が息づく州都トピカ/じゆうしゅうのれきしがいきづくしゅうととぴか 宇宙開発を学ぶコスモスフィア/うちゅうかいはつをまなぶこすもすふぃあ 石灰岩の草原が波打つフリントヒルズ/せっかいがんのそうげんがなみうつふりんとひるず 小麦畑を抜けて/こむぎばたけをぬけて
        航空産業が栄える街ウィチタ/こうくうさんぎょうがさかえるまちうぃちた ローレンス/ろーれんす 西部劇の保安官で有名なドッジシティ/せいぶげきのほあんかんでゆうめいなどっじしてぃ マンハッタン/まんはったん サライナ/さらいな
        白亜の岩塔がそびえるチョークピラミッド/はくあのいわとうがそびえるちょーくぴらみっど トールグラス大草原/とーるぐらすだいそうげん サンタフェ街道が横切るシマロン川/さんたふぇかいどうがよこぎるしまろんがわ チェイニー湖/ちぇいにーこ キーパーオブザプレーンズ/きーぱーおぶざぷれーんず
        ブートヒル博物館/ぶーとひるはくぶつかん オズの博物館/おずのはくぶつかん ヒマワリの種/ひまわりのたね スモークブリスケット/すもーくぶりすけっと プレーリーの蜂蜜/ぷれーりーのはちみつ
      `,
      21: `
        ケンタッキー州/けんたっきーしゅう オハイオ川沿いの河港都市ルイビル/おはいおがわぞいのかこうとしるいびる 競馬の祭典の舞台チャーチルダウンズ/けいばのさいてんのぶたいちゃーちるだうんず 世界最長の鍾乳洞マンモスケーブ/せかいさいちょうのしょうにゅうどうまんもすけーぶ ホットブラウン/ほっとぶらうん
        馬の牧場が広がるレキシントン/うまのぼくじょうがひろがるれきしんとん ボーリンググリーン/ぼーりんぐぐりーん ケンタッキー川沿いの州都フランクフォート/けんたっきーがわぞいのしゅうとふらんくふぉーと オーエンズボロ/おーえんずぼろ パデューカ/ぱでゅーか
        石の橋が架かるレッドリバー渓谷/いしのはしがかかるれっどりばーけいこく カンバーランド滝/かんばーらんどだき 森の半島ランドビトウィーンザレイクス/もりのはんとうらんどびとうぃーんざれいくす ナチュラルブリッジ/なちゅらるぶりっじ メアリートッドの家/めありーとっどのいえ
        国立コルベット博物館/こくりつこるべっとはくぶつかん バンジョーの音/ばんじょーのおと バーグー/ばーぐー ミントジュレップ/みんとじゅれっぷ ベネディクティンのサンド/べねでぃくてぃんのさんど
      `,
      22: `
        ルイジアナ州/るいじあなしゅう ジャズの音色が流れる街ニューオーリンズ/じゃずのねいろがながれるまちにゅーおーりんず 尖塔の聖堂を望むジャクソン広場/せんとうのせいどうをのぞむじゃくそんひろば 糸杉が水に浸かるアチャファラヤ湿地/いとすぎがみずにつかるあちゃふぁらやしっち ガンボ/がんぼ
        高層の州議事堂が立つバトンルージュ/こうそうのしゅうぎじどうがたつばとんるーじゅ ラファイエット/らふぁいえっと 蒸気船で栄えたシュリーブポート/じょうきせんでさかえたしゅりーぶぽーと レイクチャールズ/れいくちゃーるず ホーマ/ほーま
        一直線の橋が架かるポンチャートレイン湖/いっちょくせんのはしがかかるぽんちゃーとれいんこ エイブリー島/えいぶりーとう ペリカンが舞う砂州の島グランドアイル/ぺりかんがまうさすのしまぐらんどあいる レッド川/れっどがわ マルディグラ/まるでぃぐら
        サッチモのトランペット/さっちものとらんぺっと スチームボート/すちーむぼーと ジャンバラヤ/じゃんばらや ベニエ/べにえ ザリガニのエトゥフェ/ざりがにのえとぅふぇ
      `,
      23: `
        メイン州/めいんしゅう アンドロスコギン川沿いの街ルイストン/あんどろすこぎんがわぞいのまちるいすとん ポートランド岬灯台/ぽーとらんどみさきとうだい 波が砕けるアカディア国立公園/なみがくだけるあかでぃあこくりつこうえん ロブスターロール/ろぶすたーろーる
        木材交易で栄えた街バンゴー/もくざいこうえきでさかえたまちばんごー バース/ばーす マウントデザート島の玄関口バーハーバー/まうんとでざーととうのげんかんぐちばーはーばー カムデン/かむでん ケネバンクポート/けねばんくぽーと
        秘境の山バクスター州立公園/ひきょうのやまばくすたーしゅうりつこうえん カターディン山/かたーでぃんさん ヘラジカが水辺に現れるムースヘッド湖/へらじかがみずべにあらわれるむーすへっどこ ペノブスコット湾/ぺのぶすこっとわん アラガッシュ水路/あらがっしゅすいろ
        ブーン島/ぶーんとう 三本マストの帆船/さんぼんますとのはんせん ワイルドブルーベリー/わいるどぶるーべりー ウーピーパイ/うーぴーぱい ポテトキャンディー/ぽてときゃんでぃー
      `,
      24: `
        メリーランド州/めりーらんどしゅう 海軍兵学校の港町アナポリス/かいぐんへいがっこうのみなとまちあなぽりす 星条旗の歌が生まれたフォートマクヘンリー/せいじょうきのうたがうまれたふぉーとまくへんりー ワタリガニの漁が盛んなチェサピーク湾/わたりがにのりょうがさかんなちぇさぴーくわん クラブケーキ/くらぶけーき
        歴史ある帆船が浮かぶ港ボルチモア/れきしあるはんせんがうかぶみなとぼるちもあ フレデリック/ふれでりっく 緑豊かな首都圏の街ロックビル/みどりゆたかなしゅとけんのまちろっくびる ソールズベリー/そーるずべりー オーシャンシティ/おーしゃんしてぃ
        ポニーが砂浜を駆けるアサティーグ島/ぽにーがすなはまをかけるあさてぃーぐとう クニンガム滝/くにんがむだき 山間のリゾートが賑わうディープクリーク湖/やまあいのりぞーとがにぎわうでぃーぷくりーくこ ブラックウォーター保護区/ぶらっくうぉーたーほごく アンティータムの史跡/あんてぃーたむのしせき
        ウォルターズ美術館/うぉるたーずびじゅつかん パタプスコ川/ぱたぷすこがわ スミス島ケーキ/すみすとうけーき ピットビーフ/ぴっとびーふ ブルークラブ/ぶるーくらぶ
      `,
      25: `
        マサチューセッツ州/まさちゅーせっつしゅう 捕鯨の歴史が息づくニューベッドフォード/ほげいのれきしがいきづくにゅーべっどふぉーど 塔に灯を掲げたオールドノース教会/とうにひをかかげたおーるどのーすきょうかい 釣り針の形の半島ケープコッド/つりばりのかたちのはんとうけーぷこっど ボストンクリームパイ/ぼすとんくりーむぱい
        チャールズ川沿いの学園都市ケンブリッジ/ちゃーるずがわぞいのがくえんとしけんぶりっじ グロスター/ぐろすたー 内陸の丘に広がる街ウースター/ないりくのおかにひろがるまちうーすたー ニュートン/にゅーとん ピッツフィールド/ぴっつふぃーるど
        灯台と砂浜の島マーサズヴィニヤード/とうだいとすなはまのしままーさずゔぃにやーど ナンタケット島/なんたけっととう 音楽祭と紅葉のバークシャー丘陵/おんがくさいとこうようのばーくしゃーきゅうりょう グレイロック山/ぐれいろっくさん ウォールデン池/うぉーるでんいけ
        プリマスロック/ぷりますろっく ローウェルの紡績工場/ろーうぇるのぼうせきこうじょう クラムチャウダー/くらむちゃうだー ベイクドビーンズ/べいくどびーんず クランベリー/くらんべりー
      `,
      26: `
        ミシガン州/みしがんしゅう 自動車の都として栄えたデトロイト/じどうしゃのみやことしてさかえたでとろいと 海峡を結ぶ長大なマキノー橋/かいきょうをむすぶちょうだいなまきのーばし 湖岸に迫る大砂丘スリーピングベア/こがんにせまるだいさきゅうすりーぴんぐべあ チェリーパイ/ちぇりーぱい
        ミシガン大学の街アナーバー/みしがんだいがくのまちあなーばー グランドラピッズ/ぐらんどらぴっず グランド川が街を潤す州都ランシング/ぐらんどがわがまちをうるおすしゅうとらんしんぐ フリント/ふりんと トラバースシティ/とらばーすしてぃ
        七色の崖が続くピクチャードロックス/なないろのがけがつづくぴくちゃーどろっくす ターカメノン滝/たーかめのんだき オオカミとヘラジカが棲む孤島アイルロイヤル/おおかみとへらじかがすむことうあいるろいやる ポーキュパイン山地/ぽーきゅぱいんさんち ヒューロン湖/ひゅーろんこ
        ヘンリーフォード博物館/へんりーふぉーどはくぶつかん モータウンのレコードを聴く/もーたうんのれこーどをきく コニードッグ/こにーどっぐ ブルームーンアイス/ぶるーむーんあいす サクランボの収穫/さくらんぼのしゅうかく
      `,
      27: `
        ミネソタ州/みねそたしゅう 湖と公園が彩るミネアポリス/みずうみとこうえんがいろどるみねあぽりす ミシシッピ川に架かるストーンアーチ橋/みししっぴがわにかかるすとーんあーちきょう 世界最大級の淡水湖スペリオル湖/せかいさいだいきゅうのたんすいこすぺりおるこ ワイルドライススープ/わいるどらいすすーぷ
        双子都市の州都セントポール/ふたごとしのしゅうとせんとぽーる ダルース/だるーす 断崖の川岸に建つ街ウィノナ/だんがいのかわぎしにたつまちうぃのな ブルーミントン/ぶるーみんとん マンケート/まんけーと
        静寂の湖水地帯バウンダリーウォーターズ/せいじゃくのこすいちたいばうんだりーうぉーたーず ボヤージャーズ国立公園/ぼやーじゃーずこくりつこうえん ミシシッピ川の源流が湧くイタスカ湖/みししっぴがわのげんりゅうがわくいたすかこ ミネハハの滝/みねははのたき スプリットロック灯台/すぷりっとろっくとうだい
        ガスリー劇場/がすりーげきじょう カヌーの水路/かぬーのすいろ ジューシールーシー/じゅーしーるーしー ホットディッシュ/ほっとでぃっしゅ ハニークリスプ/はにーくりすぷ
      `,
      28: `
        ミシシッピ州/みししっぴしゅう 南北戦争前の洋館が残るナチェズ/なんぼくせんそうまえのようかんがのこるなちぇず 大河の攻防戦を伝えるヴィックスバーグ/たいがのこうぼうせんをつたえるゔぃっくすばーぐ デルタの肥沃な大地を潤すヤズー川/でるたのひよくなだいちをうるおすやずーがわ マッドパイ/まっどぱい
        ブルースの歴史が息づく州都ジャクソン/ぶるーすのれきしがいきづくしゅうとじゃくそん ビロクシ/びろくし メキシコ湾に臨むガルフポート/めきしこわんにのぞむがるふぽーと テューペロ/てゅーぺろ ハティズバーグ/はてぃずばーぐ
        松林が広がるデソト国有林/まつばやしがひろがるでそとこくゆうりん ホーン島/ほーんとう 歌う川とも呼ばれるパスカグーラ川/うたうかわともよばれるぱすかぐーらがわ ローワンオーク/ろーわんおーく ウィンターズビルの墳丘/うぃんたーずびるのふんきゅう
        ブルースのハーモニカ/ぶるーすのはーもにか 堤防沿いの綿畑/ていぼうぞいのわたばたけ ホットタマレス/ほっとたまれす ポーボーイ/ぽーぼーい キャラメルケーキ/きゃらめるけーき
      `,
      29: `
        ミズーリ州/みずーりしゅう 西部開拓の起点セントチャールズ/せいぶかいたくのきてんせんとちゃーるず 大河の岸に立つゲートウェイアーチ/たいがのきしにたつげーとうぇいあーち 入り組んだ湖岸のオザーク湖/いりくんだこがんのおざーくこ セントルイス風リブ/せんとるいすふうりぶ
        噴水とジャズの街カンザスシティ/ふんすいとじゃずのまちかんざすしてぃ セデーリア/せでーりあ 劇場ショーで賑わうブランソン/げきじょうしょーでにぎわうぶらんそん ジェファーソンシティ/じぇふぁーそんしてぃ ジョプリン/じょぷりん
        樫の森のマークトウェイン国有林/かしのもりのまーくとうぇいんこくゆうりん エレファントロックス/えれふぁんとろっくす 鍾乳石が輝くオノンダガ洞窟/しょうにゅうせきがかがやくおのんだがどうくつ テーブルロック湖/てーぶるろっくこ シルバーダラーシティ/しるばーだらーしてぃ
        ハンニバルの川岸/はんにばるのかわぎし ユニオン駅の天井/ゆにおんえきのてんじょう トーストラビオリ/とーすとらびおり グーイーバターケーキ/ぐーいーばたーけーき バーントエンド/ばーんとえんど
      `,
      30: `
        モンタナ州/もんたなしゅう 三つの川が合流するミズーラ/みっつのかわがごうりゅうするみずーら 氷河の谷を走るグレイシャー山岳道/ひょうがのたにをはしるぐれいしゃーさんがくどう ロッキー山麓のフラットヘッド湖/ろっきーさんろくのふらっとへっどこ ハックルベリーパイ/はっくるべりーぱい
        砂岩の崖が迫るビリングス/さがんのがけがせまるびりんぐす ヘレナ/へれな 恐竜化石の街ボーズマン/きょうりゅうかせきのまちぼーずまん ビュート/びゅーと グレートフォールズ/ぐれーとふぉーるず
        峻険な尾根のベアトゥース山脈/しゅんけんなおねのべあとぅーすさんみゃく ビッグホーン峡谷/びっぐほーんきょうこく 渓流釣りの名所マディソン川/けいりゅうづりのめいしょまでぃそんがわ ルイスアンドクラーク洞窟/るいすあんどくらーくどうくつ バナックの廃鉱町/ばなっくのはいこうまち
        ロッキー博物館/ろっきーはくぶつかん 銅の採掘跡/どうのさいくつあと パスティ/ぱすてぃ 山のトラウト/やまのとらうと エルクの燻製/えるくのくんせい
      `,
      31: `
        ネブラスカ州/ねぶらすかしゅう 大河沿いの商都オマハ/たいがぞいのしょうとおまは 大平原にそそり立つチムニーロック/だいへいげんにそそりたつちむにーろっく 草に覆われた砂丘サンドヒルズ/くさにおおわれたさきゅうさんどひるず ランザサンド/らんざさんど
        尖塔の議事堂が立つリンカーン/せんとうのぎじどうがたつりんかーん グランドアイランド/ぐらんどあいらんど 渡り鳥の鶴が集うカーニー/わたりどりのつるがつどうかーにー スコッツブラフ/すこっつぶらふ ノースプラット/のーすぷらっと
        草原を横切る浅瀬のプラット川/そうげんをよこぎるあさせのぷらっとがわ トードスツール岩/とーどすつーるいわ カヌーが下る清流ニオブララ川/かぬーがくだるせいりゅうにおぶららがわ マコノヒー湖/まこのひーこ アッシュフォール化石層/あっしゅふぉーるかせきそう
        カーヘンジ/かーへんじ ポニーエクスプレス/ぽにーえくすぷれす コーンハスカーズ/こーんはすかーず ステーキの炭火焼き/すてーきのすみびやき チーズフレンチ/ちーずふれんち
      `,
      32: `
        ネバダ州/ねばだしゅう 砂漠の夜を照らすラスベガス/さばくのよるをてらすらすべがす 渓谷を堰き止めるフーバーダム/けいこくをせきとめるふーばーだむ 赤い砂岩が切り立つレッドロック峡谷/あかいさがんがきりたつれっどろっくきょうこく シュリンプカクテル/しゅりんぷかくてる
        銀山と砂漠の玄関口リノ/ぎんざんとさばくのげんかんぐちりの カーソンシティ/かーそんしてぃ カウボーイの詩が息づくエルコ/かうぼーいのうたがいきづくえるこ イーリー/いーりー バージニアシティ/ばーじにあしてぃ
        炎の岩肌が燃えるバレーオブファイア/ほのおのいわはだがもえるばれーおぶふぁいあ グレートベイスン/ぐれーとべいすん 大理石の柱が垂れるリーマン洞窟/だいりせきのはしらがたれるりーまんどうくつ ピラミッド湖/ぴらみっどこ ルビー山脈/るびーさんみゃく
        ブラックロック砂漠/ぶらっくろっくさばく ネオン博物館/ねおんはくぶつかん バスク料理/ばすくりょうり パインナッツ/ぱいんなっつ プライムリブ/ぷらいむりぶ
      `,
      33: `
        ニューハンプシャー州/にゅーはんぷしゃーしゅう 花崗岩の議事堂があるコンコード/かこうがんのぎじどうがあるこんこーど 登山鉄道が登るマウントワシントン/とざんてつどうがのぼるまうんとわしんとん 紅葉が山肌を染めるホワイト山地/こうようがやまはだをそめるほわいとさんち アップルサイダードーナツ/あっぷるさいだーどーなつ
        紡績工場跡が残るマンチェスター/ぼうせきこうじょうあとがのこるまんちぇすたー ポーツマス/ぽーつます 秋の南瓜祭りで有名なキーン/あきのかぼちゃまつりでゆうめいなきーん ハノーバー/はのーばー ラコニア/らこにあ
        無数の島が浮かぶウィニペソーキー湖/むすうのしまがうかぶうぃにぺそーきーこ フランコニアノッチ/ふらんこにあのっち 花崗岩の壁が迫るフルーム峡谷/かこうがんのかべがせまるふるーむきょうこく モナドノック山/もなどのっくさん クロフォード峠/くろふぉーどとうげ
        ストロベリーバンク/すとろべりーばんく ダートマスの時計塔/だーとますのとけいとう パンプキンフェスティバル/ぱんぷきんふぇすてぃばる メープルキャンディー/めーぷるきゃんでぃー グラナイト州の石切り場/ぐらないとしゅうのいしきりば
      `,
      34: `
        ニュージャージー州/にゅーじゃーじーしゅう 桜並木が彩る港町ニューアーク/さくらなみきがいろどるみなとまちにゅーあーく 洋館の街並みとケープメイ灯台/ようかんのまちなみとけーぷめいとうだい 板張り遊歩道のジャージー海岸/いたばりゆうほどうのじゃーじーかいがん ポークロール/ぽーくろーる
        独立の古戦場があるトレントン/どくりつのこせんじょうがあるとれんとん ジャージーシティ/じゃーじーしてぃ 蔦の学舎が並ぶプリンストン/つたのがくしゃがならぶぷりんすとん アトランティックシティ/あとらんてぃっくしてぃ ホーボーケン/ほーぼーけん
        松林と湿原のパインバレンズ/まつばやしとしつげんのぱいんばれんず デラウェアウォーターギャップ/でらうぇあうぉーたーぎゃっぷ 水車が回ったパターソン大滝/すいしゃがまわったぱたーそんおおたき リバティ州立公園/りばてぃしゅうりつこうえん アイランドビーチ/あいらんどびーち
        バトスト村/ばとすとむら トーマスエジソンの研究所/とーますえじそんのけんきゅうじょ 塩キャラメル/しおきゃらめる トマトパイ/とまとぱい ジャージートマトの収穫/じゃーじーとまとのしゅうかく
      `,
      35: `
        ニューメキシコ州/にゅーめきしこしゅう 日干し煉瓦の街並みサンタフェ/ひぼしれんがのまちなみさんたふぇ 千年の暮らしを継ぐタオスプエブロ/せんねんのくらしをつぐたおすぷえぶろ 純白の石膏砂丘ホワイトサンズ/じゅんぱくのせっこうさきゅうほわいとさんず チリシチュー/ちりしちゅー
        気球が秋空に舞うアルバカーキ/ききゅうがあきぞらにまうあるばかーき ラスクルーセス/らすくるーせす 宇宙人伝説で名高いロズウェル/うちゅうじんでんせつでなだかいろずうぇる ギャラップ/ぎゃらっぷ ファーミントン/ふぁーみんとん
        コウモリが飛び立つカールズバッド洞窟/こうもりがとびたつかーるずばっどどうくつ チャコ文化遺跡/ちゃこぶんかいせき 崖に掘られたバンデリアの岩窟住居/がけにほられたばんでりあのがんくつじゅうきょ シップロック/しっぷろっく ビスティ荒地/びすてぃあれち
        熱気球の祭典/ねつききゅうのさいてん ターコイズの装飾/たーこいずのそうしょく ソパピーヤ/そぱぴーや ブルーコーンのトルティーヤ/ぶるーこーんのとるてぃーや ビスコチート/びすこちーと
      `,
      36: `
        ニューヨーク州/にゅーよーくしゅう モホーク川合流点の街トロイ/もほーくがわごうりゅうてんのまちとろい 港で松明を掲げる自由の女神/みなとでたいまつをかかげるじゆうのめがみ 轟音と水煙のナイアガラの滝/ごうおんとみずけむりのないあがらのたき ベーグルの朝食/べーぐるのちょうしょく
        ハドソン川を望む州都オールバニ/はどそんがわをのぞむしゅうとおーるばに ロチェスター/ろちぇすたー 塩の交易で栄えたシラキュース/しおのこうえきでさかえたしらきゅーす イサカ/いさか サラトガスプリングス/さらとがすぷりんぐす
        湖沼と森のアディロンダック山地/こしょうともりのあでぃろんだっくさんち ラッチワース渓谷/らっちわーすけいこく 冬季五輪の舞台レイクプラシッド/とうきごりんのぶたいれいくぷらしっど ハドソン川/はどそんがわ ワトキンスグレン/わときんすぐれん
        ブルックリン橋/ぶるっくりんきょう タイムズスクエア/たいむずすくえあ バッファローウィング/ばっふぁろーうぃんぐ アップルサイダー/あっぷるさいだー チーズケーキ/ちーずけーき
      `,
      37: `
        ノースカロライナ州/のーすかろらいなしゅう 金融の超高層が並ぶシャーロット/きんゆうのちょうこうそうがならぶしゃーろっと 無人の漁村が残るポーツマス島/むじんのぎょそんがのこるぽーつますとう 砂州が細長く延びるアウターバンクス/さすがほそながくのびるあうたーばんくす プルドポーク/ぷるどぽーく
        樫の木に囲まれた州都ローリー/かしのきにかこまれたしゅうとろーりー ダラム/だらむ 芸術家が集う高原のアシュビル/げいじゅつかがつどうこうげんのあしゅびる ウィンストンセーラム/うぃんすとんせーらむ グリーンズボロ/ぐりーんずぼろ
        青く霞む稜線ブルーリッジ山脈/あおくかすむりょうせんぶるーりっじさんみゃく チムニーロック公園/ちむにーろっくこうえん 吊り橋が結ぶグランドファーザー山/つりばしがむすぶぐらんどふぁーざーさん ルッキンググラス滝/るっきんぐぐらすだき エノ川/えのがわ
        ビルトモア邸/びるともあてい キティホークの飛行場/きてぃほーくのひこうじょう ハッシュパピー/はっしゅぱぴー モラビアンクッキー/もらびあんくっきー サツマイモパイ/さつまいもぱい
      `,
      38: `
        ノースダコタ州/のーすだこたしゅう 高層の議事堂が立つビスマーク/こうそうのぎじどうがたつびすまーく 土小屋集落の跡ナイフ川史跡/つちごやしゅうらくのあとないふがわしせき 荒野を蛇行するリトルミズーリ川/こうやをだこうするりとるみずーりがわ クネーフラスープ/くねーふらすーぷ
        赤河の谷に開けた都市ファーゴ/あかがわのたににひらけたとしふぁーご グランドフォークス/ぐらんどふぉーくす 北欧祭りで賑わうマイノット/ほくおうまつりでにぎわうまいのっと ディキンソン/でぃきんそん ジェームズタウン/じぇーむずたうん
        氷河期が残した塩湖デビルズ湖/ひょうがきがのこしたえんこでびるずこ タートル山地/たーとるさんち セオドアルーズベルト国立公園/せおどあるーずべるとこくりつこうえん サカカウィア湖/さかかうぃあこ シェイエン川/しぇいえんがわ
        ペンビナ渓谷/ぺんびなけいこく 北の大草原/きたのだいそうげん レフセ/れふせ ジューンベリーのジャム/じゅーんべりーのじゃむ ヒマワリ油/ひまわりあぶら
      `,
      39: `
        オハイオ州/おはいおしゅう フットボール殿堂の街カントン/ふっとぼーるでんどうのまちかんとん 大河に架かる青いローブリング橋/たいがにかかるあおいろーぶりんぐきょう 灯台と葡萄畑が並ぶエリー湖/とうだいとぶどうばたけがならぶえりーこ シンシナティチリ/しんしなてぃちり
        音楽の殿堂を擁するクリーブランド/おんがくのでんどうをようするくりーぶらんど コロンバス/ころんばす ライト兄弟ゆかりの街デイトン/らいときょうだいゆかりのまちでいとん トレド/とれど アクロン/あくろん
        運河跡と鉄道が通るカイヤホガ渓谷/うんがあととてつどうがとおるかいやほがけいこく ホッキングヒルズ/ほっきんぐひるず 氷河の傷跡が残るケリーズ島/ひょうがのきずあとがのこるけりーずとう オールドマンズケーブ/おーるどまんずけーぶ サーペントマウンド/さーぺんとまうんど
        航空博物館/こうくうはくぶつかん ロックの殿堂/ろっくのでんどう バックアイチョコ/ばっくあいちょこ ポーランドボーイ/ぽーらんどぼーい シェーカーレモンパイ/しぇーかーれもんぱい
      `,
      40: `
        オクラホマ州/おくらほましゅう アールデコ建築が彩るタルサ/あーるでこけんちくがいろどるたるさ 草原を貫く旧道ルート六十六/そうげんをつらぬくきゅうどうるーとろくじゅうろく 野生のバイソンが棲むウィチタ山地/やせいのばいそんがすむうぃちたさんち オニオンバーガー/おにおんばーがー
        並木道と学園の街エドモンド/なみきみちとがくえんのまちえどもんど ノーマン/のーまん 砦と草原が近い街ロートン/とりでとそうげんがちかいまちろーとん イーニド/いーにど スティルウォーター/すてぃるうぉーたー
        翠の滝壺へ落ちるターナー滝/みどりのたきつぼへおちるたーなーだき ロバーズケーブ/ろばーずけーぶ 州最高峰の平頂台地ブラックメサ/しゅうさいこうほうのへいちょうだいちぶらっくめさ グレートソルトプレーンズ/ぐれーとそるとぷれーんず キーストーン湖/きーすとーんこ
        フィルブルック美術館/ふぃるぶるっくびじゅつかん カウボーイの鞍/かうぼーいのくら チキンフライドステーキ/ちきんふらいどすてーき フライドオクラ/ふらいどおくら バーベキューボローニャ/ばーべきゅーぼろーにゃ
      `,
      41: `
        オレゴン州/おれごんしゅう 黄金の開拓者像が立つセーラム/おうごんのかいたくしゃぞうがたつせーらむ 丘の上から街を見晴らすピトック邸/おかのうえからまちをみはらすぴとっくてい 深い蒼を湛える火口のクレーター湖/ふかいあおをたたえるかこうのくれーたーこ マリオンベリーパイ/まりおんべりーぱい
        薔薇と橋と珈琲の街ポートランド/ばらとはしとこーひーのまちぽーとらんど ユージーン/ゆーじーん 溶岩台地とクラフトビールのベンド/ようがんだいちとくらふとびーるのべんど アストリア/あすとりあ ニューポート/にゅーぽーと
        絶壁と急流のコロンビア川峡谷/ぜっぺきときゅうりゅうのころんびあがわきょうこく キャノンビーチ/きゃのんびーち 万年雪を頂く霊峰フッド山/まんねんゆきをいただくれいほうふっどさん ペインテッドヒルズ/ぺいんてっどひるず シルバーフォールズ/しるばーふぉーるず
        海岸の砂丘/かいがんのさきゅう ウィラメット渓谷/うぃらめっとけいこく ヘーゼルナッツ/へーぜるなっつ ティラムックチーズ/てぃらむっくちーず ラズベリーのソルベ/らずべりーのそるべ
      `,
      42: `
        ペンシルベニア州/ぺんしるべにあしゅう 建国宣言が響いたフィラデルフィア/けんこくせんげんがひびいたふぃらでるふぃあ 自由の歴史を刻む独立記念館/じゆうのれきしをきざむどくりつきねんかん 深い森と滝を抱くポコノ山地/ふかいもりとたきをいだくぽこのさんち チーズステーキ/ちーずすてーき
        三本の川が交わる鉄都ピッツバーグ/さんぼんのかわがまじわるてっとぴっつばーぐ ハリスバーグ/はりすばーぐ 馬車が農村をゆくランカスター/ばしゃがのうそんをゆくらんかすたー エリー/えりー スクラントン/すくらんとん
        滝の上に建つ落水荘フォーリングウォーター/たきのうえにたつらくすいそうふぉーりんぐうぉーたー ゲティスバーグ/げてぃすばーぐ 氷河の岩原が広がるヒッコリーラン/ひょうがのいわはらがひろがるひっこりーらん オハイオパイル/おはいおぱいる リケッツグレン/りけっつぐれん
        バレーフォージ/ばれーふぉーじ 自由の鐘/じゆうのかね ソフトプレッツェル/そふとぷれっつぇる シューフライパイ/しゅーふらいぱい ファンネルケーキ/ふぁんねるけーき
      `,
      44: `
        ロードアイランド州/ろーどあいらんどしゅう 独立パレードの古都ブリストル/どくりつぱれーどのことぶりすとる 波と豪邸を見渡すクリフウォーク/なみとごうていをみわたすくりふうぉーく ヨットの帆が風を切るナラガンセット湾/よっとのほがかぜをきるならがんせっとわん コーヒーミルク/こーひーみるく
        運河に松明が映る州都プロビデンス/うんがにたいまつがうつるしゅうとぷろびでんす ポータケット/ぽーたけっと 湾岸の入り江に面したウォリック/わんがんのいりえにめんしたうぉりっく ウーンソケット/うーんそけっと ウェスタリー/うぇすたりー
        白い断崖と灯台の島ブロック島/しろいだんがいととうだいのしまぶろっくとう コナニカット島/こなにかっととう 岩礁を照らすビーバーテイル灯台/がんしょうをてらすびーばーているとうだい ミスクアミカットビーチ/みすくあみかっとびーち ゴダード記念公園/ごだーどきねんこうえん
        ウォーターファイア/うぉーたーふぁいあ 銀細工/ぎんざいく クラムケーキ/くらむけーき ジョニーケーキ/じょにーけーき フローズンレモネード/ふろーずんれもねーど
      `,
      45: `
        サウスカロライナ州/さうすかろらいなしゅう 石畳と馬車の港チャールストン/いしだたみとばしゃのみなとちゃーるすとん パステル色の家並みレインボーロウ/ぱすてるいろのいえなみれいんぼーろう 白い砂浜が連なるマートルビーチ/しろいすなはまがつらなるまーとるびーち シュリンプとグリッツ/しゅりんぷとぐりっつ
        三つの川が出会う州都コロンビア/みっつのかわがであうしゅうところんびあ グリーンビル/ぐりーんびる 桃畑の歴史が続くスパータンバーグ/ももばたけのれきしがつづくすぱーたんばーぐ ビューフォート/びゅーふぉーと エイケン/えいけん
        沼地の巨木コンガリー国立公園/ぬまちのきょぼくこんがりーこくりつこうえん テーブルロック山/てーぶるろっくさん サーファーが集う桟橋フォリービーチ/さーふぁーがつどうさんばしふぉりーびーち エディスト島/えでぃすととう パリス山/ぱりすさん
        サムター要塞/さむたーようさい スイートグラスのかご/すいーとぐらすのかご ベンネウエハース/べんねうえはーす オクラの煮込み/おくらのにこみ ホッピンジョン/ほっぴんじょん
      `,
      46: `
        サウスダコタ州/さうすだこたしゅう 黒山脈の玄関口ラピッドシティ/くろさんみゃくのげんかんぐちらぴっどしてぃ 四人の大統領を刻むラシュモア山/よにんのだいとうりょうをきざむらしゅもあさん 縞模様の侵食丘バッドランズ/しまもようのしんしょくきゅうばっどらんず チズリック/ちずりっく
        赤い珪岩を落ちる滝スーフォールズ/あかいけいがんをおちるたきすーふぉーるず ピア/ぴあ 大草原の鉄道が交わるアバディーン/だいそうげんのてつどうがまじわるあばでぃーん デッドウッド/でっどうっど カスター/かすたー
        蜂の巣模様の鍾乳洞ウィンドケーブ/はちのすもようのしょうにゅうどううぃんどけーぶ ジュエルケーブ/じゅえるけーぶ 花崗岩の尖塔が囲むシルバン湖/かこうがんのせんとうがかこむしるばんこ スピアフィッシュ峡谷/すぴあふぃっしゅきょうこく ベアビュート/べあびゅーと
        コーンパレス/こーんぱれす ウォールのロードサイド店/うぉーるのろーどさいどてん クーヘン/くーへん フライブレッドタコス/ふらいぶれっどたこす ワイルドプラムジャム/わいるどぷらむじゃむ
      `,
      47: `
        テネシー州/てねしーしゅう カントリー音楽の聖地ナッシュビル/かんとりーおんがくのせいちなっしゅびる 音楽王の白亜の邸宅グレースランド/おんがくおうのはくあのていたくぐれーすらんど 青い霧が包むスモーキー山脈/あおいきりがつつむすもーきーさんみゃく ホットチキン/ほっとちきん
        ブルースの鼓動が鳴るメンフィス/ぶるーすのこどうがなるめんふぃす ノックスビル/のっくすびる 山峡と機関車の街チャタヌーガ/さんきょうときかんしゃのまちちゃたぬーが クラークスビル/くらーくすびる ジョンソンシティ/じょんそんしてぃ
        地底洞窟の奥に落ちるルビー滝/ちていどうくつのおくにおちるるびーだき フォールクリーク滝/ふぉーるくりーくだき 大地震で生まれた水没林リールフット湖/だいじしんでうまれたすいぼつりんりーるふっとこ カンバーランド高原/かんばーらんどこうげん ノリス湖/のりすこ
        グランドオールオプリ/ぐらんどおーるおぷり ブルーグラスの演奏/ぶるーぐらすのえんそう ドライラブのリブ/どらいらぶのりぶ ムーンパイ/むーんぱい バナナプディング/ばななぷでぃんぐ
      `,
      48: `
        テキサス州/てきさすしゅう 運河の遊歩道が巡るサンアントニオ/うんがのゆうほどうがめぐるさんあんとにお 独立の激戦を伝えるアラモ砦/どくりつのげきせんをつたえるあらもとりで 国境の大河が湾曲するビッグベンド/こっきょうのたいががわんきょくするびっぐべんど チリコンカン/ちりこんかん
        宇宙開発と港湾の都市ヒューストン/うちゅうかいはつとこうわんのとしひゅーすとん ダラス/だらす ライブ音楽が鳴り響くオースティン/らいぶおんがくがなりひびくおーすてぃん エルパソ/えるぱそ フォートワース/ふぉーとわーす
        赤い地層が続くパロデュロ渓谷/あかいちそうがつづくぱろでゅろけいこく グアダルーペ山地/ぐあだるーぺさんち メキシコ湾に延びる砂州パドレ島/めきしこわんにのびるさすぱどれとう エンチャンテッドロック/えんちゃんてっどろっく ハミルトンプール/はみるとんぷーる
        宇宙飛行の管制室/うちゅうひこうのかんせいしつ ロングホーンの牛/ろんぐほーんのうし 朝食タコス/ちょうしょくたこす チップスとケソ/ちっぷすとけそ コラーチェ/こらーちぇ
      `,
      49: `
        ユタ州/ゆたしゅう 雪山を背にしたソルトレイクシティ/ゆきやまをせにしたそるとれいくしてぃ 夕陽に赤く燃えるデリケートアーチ/ゆうひにあかくもえるでりけーとあーち 体が浮かぶ塩湖グレートソルト湖/からだがうかぶえんこぐれーとそるとこ フライソースのポテト/ふらいそーすのぽてと
        山麓に広がる学園都市プロボ/さんろくにひろがるがくえんとしぷろぼ オグデン/おぐでん 赤い岩山を駆ける拠点モアブ/あかいいわやまをかけるきょてんもあぶ セントジョージ/せんとじょーじ パークシティ/ぱーくしてぃ
        赤い砂岩壁が迫るザイオン峡谷/あかいさがんへきがせまるざいおんきょうこく ブライスキャニオン/ぶらいすきゃにおん 二つの大河が刻んだキャニオンランズ/ふたつのたいががきざんだきゃにおんらんず ボンネビル塩原/ぼんねびるえんげん キャピトルリーフ/きゃぴとるりーふ
        アンテロープ島/あんてろーぷとう パイオニアの荷車/ぱいおにあのにぐるま フューネラルポテト/ふゅーねらるぽてと ダッチオーブンの煮込み/だっちおーぶんのにこみ ラズベリーシェイク/らずべりーしぇいく
      `,
      50: `
        バーモント州/ばーもんとしゅう 湖畔の夕陽が美しいバーリントン/こはんのゆうひがうつくしいばーりんとん 巨大な花崗岩を切るロックオブエイジズ/きょだいなかこうがんをきるろっくおぶえいじず 深い森が州名になったグリーン山地/ふかいもりがしゅうめいになったぐりーんさんち メープルシロップ/めーぷるしろっぷ
        金色のドームが光る州都モントピリア/きんいろのどーむがひかるしゅうともんとぴりあ ラトランド/らとらんど スキーと紅葉で名高いストウ/すきーとこうようでなだかいすとう ベニントン/べにんとん ブラトルボロ/ぶらとるぼろ
        氷河が削った細長いシャンプレーン湖/ひょうががけずったほそながいしゃんぷれーんこ マンスフィールド山/まんすふぃーるどさん 氷河の融水が穿ったクィーチー渓谷/ひょうがのゆうすいがうがったくぃーちーけいこく ウィロビー湖/うぃろびーこ キャメルズハンプ/きゃめるずはんぷ
        シェルバーン博物館/しぇるばーんはくぶつかん 楓の紅葉/かえでのこうよう チェダーチーズ/ちぇだーちーず アップルバター/あっぷるばたー クリーミーソフト/くりーみーそふと
      `,
      51: `
        バージニア州/ばーじにあしゅう 急流のほとりに広がるリッチモンド/きゅうりゅうのほとりにひろがるりっちもんど ジェファーソンが設計したモンティチェロ/じぇふぁーそんがせっけいしたもんてぃちぇろ 山の尾根を走るシェナンドー渓谷/やまのおねをはしるしぇなんどーけいこく スミスフィールドのハム/すみすふぃーるどのはむ
        大西洋艦隊が停泊するノーフォーク/たいせいようかんたいがていはくするのーふぉーく アレクサンドリア/あれくさんどりあ 植民地時代を伝えるウィリアムズバーグ/しょくみんちじだいをつたえるうぃりあむずばーぐ ロアノーク/ろあのーく シャーロッツビル/しゃーろっつびる
        石柱が音を奏でるルーレイ洞窟/せきちゅうがおとをかなでるるーれいどうくつ マカフィーノブ/まかふぃーのぶ 入植の歴史を見守るジェームズ川/にゅうしょくのれきしをみまもるじぇーむずがわ チンコティーグ島/ちんこてぃーぐとう ケープチャールズ/けーぷちゃーるず
        マウントバーノン/まうんとばーのん 大西洋の造船所/たいせいようのぞうせんじょ ブランズウィックシチュー/ぶらんずうぃっくしちゅー リンゴの干し菓子/りんごのほしがし ピーナッツスープ/ぴーなっつすーぷ
      `,
      53: `
        ワシントン州/わしんとんしゅう 湾と珈琲の香り漂うシアトル/わんとこーひーのかおりただようしあとる 未来塔が空を突くスペースニードル/みらいとうがそらをつくすぺーすにーどる 氷河を纏う秀峰レーニア山/ひょうがをまとうしゅうほうれーにあさん アーモンドロカ/あーもんどろか
        ガラス芸術が輝く港町タコマ/がらすげいじゅつがかがやくみなとまちたこま スポケーン/すぽけーん 湾の南端に開けた州都オリンピア/わんのなんたんにひらけたしゅうとおりんぴあ ベリンガム/べりんがむ ヤキマ/やきま
        温帯雨林と雪峰のオリンピック半島/おんたいうりんとせっぽうのおりんぴっくはんとう ノースカスケード/のーすかすけーど 噴火口を残すセントヘレンズ火山/ふんかこうをのこすせんとへれんずかざん サンフアン諸島/さんふあんしょとう パルース滝/ぱるーすだき
        パイクプレイス市場/ぱいくぷれいすしじょう ホーの雨林/ほーのうりん ワラワラのタマネギ/わらわらのたまねぎ ダンジネスクラブ/だんじねすくらぶ ラベンダーのはちみつ/らべんだーのはちみつ
      `,
      54: `
        ウェストバージニア州/うぇすとばーじにあしゅう 丘陵に大学が建つモーガンタウン/きゅうりょうにだいがくがたつもーがんたうん 深い渓谷を跨ぐニューリバーゴージ橋/ふかいけいこくをまたぐにゅーりばーごーじきょう そそり立つ岩壁セネカロックス/そそりたつがんぺきせねかろっくす ペパロニロール/ぺぱろにろーる
        石造りの街並みが残るルイスバーグ/いしづくりのまちなみがのこるるいすばーぐ ハンティントン/はんてぃんとん 吊り橋と陶器が名高いホイーリング/つりばしととうきがなだかいほいーりんぐ パーカーズバーグ/ぱーかーずばーぐ マーティンズバーグ/まーてぃんずばーぐ
        琥珀の水が落ちるブラックウォーター滝/こはくのみずがおちるぶらっくうぉーたーだき ドリーソッズ/どりーそっず アパラチアの高峰スプルースノブ/あぱらちあのこうほうすぷるーすのぶ ハーパーズフェリー/はーぱーずふぇりー グリーンブライア川/ぐりーんぶらいあがわ
        キャスの蒸気鉄道/きゃすのじょうきてつどう マウンテンミュージック/まうんてんみゅーじっく そば粉のパンケーキ/そばこのぱんけーき ランプの若葉/らんぷのわかば リンゴのバター/りんごのばたー
      `,
      55: `
        ウィスコンシン州/うぃすこんしんしゅう 製紙業と川運河の街アップルトン/せいしぎょうとかわうんがのまちあっぷるとん 翼が舞うミルウォーキー美術館/つばさがまうみるうぉーきーびじゅつかん 氷河の丘を流れるバラブー川/ひょうがのおかをながれるばらぶーがわ チーズカード/ちーずかーど
        双子の湖に挟まれたマディソン/ふたごのみずうみにはさまれたまでぃそん グリーンベイ/ぐりーんべい 航空祭で空が賑わうオシュコシュ/こうくうさいでそらがにぎわうおしゅこしゅ ラクロス/らくろす シボイガン/しぼいがん
        桜と灯台が彩るドア半島/さくらととうだいがいろどるどあはんとう エイポスル諸島/えいぽするしょとう 紫の崖が囲むデビルズレイク/むらさきのがけがかこむでびるずれいく ケトルモレーン/けとるもれーん ウィネベーゴ湖/うぃねべーごこ
        アイスエイジトレイル/あいすえいじとれいる ランボーフィールド/らんぼーふぃーるど ブラートヴルスト/ぶらーとゔるすと バターバーガー/ばたーばーがー クランベリー収穫祭/くらんべりーしゅうかくさい
      `,
      56: `
        ワイオミング州/わいおみんぐしゅう ロデオの祭典が開かれるシャイアン/ろでおのさいてんがひらかれるしゃいあん 間欠泉と温泉棚のイエローストーン/かんけつせんとおんせんだなのいえろーすとーん 鋸歯の岩峰が連なるグランドティトン/きょしのがんぽうがつらなるぐらんどてぃとん バイソンバーガー/ばいそんばーがー
        石油と開拓史の拠点キャスパー/せきゆとかいたくしのきょてんきゃすぱー ララミー/ららみー バッファロービルゆかりの街コーディ/ばっふぁろーびるゆかりのまちこーでぃ シェリダン/しぇりだん ロックスプリングス/ろっくすぷりんぐす
        柱状節理の巨岩デビルズタワー/ちゅうじょうせつりのきょがんでびるずたわー ビッグホーン山脈/びっぐほーんさんみゃく 赤い絶壁が映えるフレーミングゴージ/あかいぜっぺきがはえるふれーみんぐごーじ ホットスプリングス州立公園/ほっとすぷりんぐすしゅうりつこうえん フォッシルビュート/ふぉっしるびゅーと
        インディペンデンスロック/いんでぃぺんでんすろっく オレゴントレイルの幌馬車/おれごんとれいるのほろばしゃ ロデオの投げ縄/ろでおのなげなわ カウボーイクッキー/かうぼーいくっきー マス釣り/ますつり
      `,
    },
    eu: {
      1: `
        アイルランド/あいるらんど ダブリン/だぶりん コーク/こーく ゴールウェイ/ごーるうぇい リムリック/りむりっく
        キラーニー/きらーにー キルケニー/きるけにー ケルズの書/けるずのしょ ギネスビール/ぎねすびーる シャムロック/しゃむろっく
        ケルト十字/けるとじゅうじ ソーダブレッド/そーだぶれっど バレン高原/ばれんこうげん アランセーター/あらんせーたー モハーの断崖に砕ける大西洋の波/もはーのだんがいにくだけるたいせいようのなみ
        冬至の朝日が射すニューグレンジ/とうじのあさひがさすにゅーぐれんじ スケリッグマイケル島の険しい石段/すけりっぐまいけるとうのけわしいいしだん 霧が静かに揺れるコンネマラの湖/きりがしずかにゆれるこんねまらのみずうみ カシェルの岩山にそびえる聖堂跡/かしぇるのいわやまにそびえるせいどうあと テンプルバーに灯る夜のパブ街/てんぷるばーにともるよるのぱぶがい
      `,
      2: `
        イギリス/いぎりす ロンドン/ろんどん エジンバラ/えじんばら オックスフォード/おっくすふぉーど ケンブリッジ/けんぶりっじ
        マンチェスター/まんちぇすたー リバプール/りばぷーる ビッグベン/びっぐべん バッキンガム宮殿/ばっきんがむきゅうでん 大英博物館/だいえいはくぶつかん
        ウィンザー城/うぃんざーじょう コッツウォルズ/こっつうぉるず 湖水地方/こすいちほう バグパイプ/ばぐぱいぷ テムズ川に架かるタワーブリッジ/てむずがわにかかるたわーぶりっじ
        ソールズベリー平原のストーンヘンジ/そーるずべりーへいげんのすとーんへんじ 玄武岩の海岸ジャイアンツコーズウェイ/げんぶがんのかいがんじゃいあんつこーずうぇい シェイクスピアの故郷ストラトフォード/しぇいくすぴあのこきょうすとらとふぉーど 三段トレイで味わうアフタヌーンティー/さんだんとれいであじわうあふたぬーんてぃー ローマ浴場が残る温泉街バース/ろーまよくじょうがのこるおんせんがいばーす
      `,
      3: `
        ポルトガル/ぽるとがる リスボン/りすぼん ポルト/ぽると コインブラ/こいんぶら シントラ/しんとら
        エヴォラ/えゔぉら アヴェイロ/あゔぇいろ ベレンの塔/べれんのとう ペーナ宮殿/ぺーなきゅうでん ファド/ふぁど
        パステルデナタ/ぱすてるでなた ポートワイン/ぽーとわいん バカリャウ/ばかりゃう 発見のモニュメント/はっけんのもにゅめんと 黄色い市電が上るアルファマの坂道/きいろいしでんがのぼるあるふぁまのさかみち
        青いタイルが壁を飾るサンベント駅/あおいたいるがかべをかざるさんべんとえき ユーラシア最西端の断崖ロカ岬/ゆーらしあさいせいたんのだんがいろかみさき 石彫の回廊ジェロニモス修道院/せきちょうのかいろうじぇろにもすしゅうどういん ドウロ渓谷の段々畑と葡萄の木/どうろけいこくのだんだんばたけとぶどうのき 城壁に囲まれた谷の村オビドス/じょうへきにかこまれたたにのむらおびどす
      `,
      4: `
        スペイン/すぺいん マドリード/まどりーど バルセロナ/ばるせろな セビリア/せびりあ グラナダ/ぐらなだ
        コルドバ/こるどば バレンシア/ばれんしあ ビルバオ/びるばお プラド美術館/ぷらどびじゅつかん フラメンコ/ふらめんこ
        パエリア/ぱえりあ ガスパチョ/がすぱちょ チュロス/ちゅろす イベリコ豚/いべりこぶた ガウディが設計したサグラダファミリア/がうでぃがせっけいしたさぐらだふぁみりあ
        赤い城壁のアルハンブラ宮殿/あかいじょうへきのあるはんぶらきゅうでん モザイクのトカゲが出迎えるグエル公園/もざいくのとかげがでむかえるぐえるこうえん ラマンチャの丘に並ぶ白い風車/らまんちゃのおかにならぶしろいふうしゃ ローマ水道橋がそびえるセゴビア/ろーますいどうきょうがそびえるせごびあ 巡礼者が目指すサンティアゴ大聖堂/じゅんれいしゃがめざすさんてぃあごだいせいどう
      `,
      5: `
        フランス/ふらんす パリ/ぱり リヨン/りよん マルセイユ/まるせいゆ ニース/にーす
        ボルドー/ぼるどー ストラスブール/すとらすぶーる エッフェル塔/えっふぇるとう ルーブル美術館/るーぶるびじゅつかん 凱旋門/がいせんもん
        ヴェルサイユ宮殿/ゔぇるさいゆきゅうでん クロワッサン/くろわっさん バゲット/ばげっと ブイヤベース/ぶいやべーす モンサンミッシェルへ続く潮の道/もんさんみっしぇるへつづくしおのみち
        セーヌに立つノートルダム大聖堂/せーぬにたつのーとるだむだいせいどう ロワール川に浮かぶ優雅なシャンボール城/ろわーるがわにうかぶゆうがなしゃんぼーるじょう 紫に染まる夏のプロヴァンス/むらさきにそまるなつのぷろゔぁんす 壁画の牛が駆けるラスコー洞窟/へきがのうしがかけるらすこーどうくつ 紺碧のコートダジュールとヨット/こんぺきのこーとだじゅーるとよっと
      `,
      6: `
        ベルギー/べるぎー ブリュッセル/ぶりゅっせる ブルージュ/ぶるーじゅ ゲント/げんと アントワープ/あんとわーぷ
        リエージュ/りえーじゅ ナミュール/なみゅーる 小便小僧/しょうべんこぞう ムール貝/むーるがい プラリネ/ぷらりね
        マグリット/まぐりっと トラピストビール/とらぴすとびーる フランダースの犬/ふらんだーすのいぬ ベルギーワッフル/べるぎーわっふる ギルドハウスが囲むグランプラス/ぎるどはうすがかこむぐらんぷらす
        九つの銀球が輝くアトミウム/ここのつのぎんきゅうがかがやくあとみうむ 花びらが彩るフラワーカーペット/はなびらがいろどるふらわーかーぺっと 大聖堂を飾るルーベンスの祭壇画/だいせいどうをかざるるーべんすのさいだんが 二度揚げのフリッツと濃厚マヨネーズ/にどあげのふりっつとのうこうまよねーず 白鳥が浮かぶ運河と鐘楼のカリヨン/はくちょうがうかぶうんがとしょうろうのかりよん
      `,
      7: `
        オランダ/おらんだ アムステルダム/あむすてるだむ ロッテルダム/ろってるだむ ユトレヒト/ゆとれひと ハーグ/はーぐ
        デルフト/でるふと ライデン/らいでん マーストリヒト/まーすとりひと 木靴/きぐつ ゴーダチーズ/ごーだちーず
        ハーリング/はーりんぐ エッシャー/えっしゃー ストロープワッフル/すとろーぷわっふる ザーンセスカンス/ざーんせすかんす キンデルダイクの湿原に並ぶ風車網/きんでるだいくのしつげんにならぶふうしゃもう
        花が咲き誇るキューケンホフ公園/はながさきほこるきゅーけんほふこうえん 静かな水路の村ヒートホールン/しずかなすいろのむらひーとほーるん 美術館を飾るレンブラントの夜警/びじゅつかんをかざるれんぶらんとのやけい 真珠の耳飾りの少女の美術館/しんじゅのみみかざりのしょうじょのびじゅつかん 北海を守る三角州の巨大水門/ほっかいをまもるさんかくすのきょだいすいもん
      `,
      8: `
        ルクセンブルク/るくせんぶるく ルクセンブルク市/るくせんぶるくし ヴィアンデン/ゔぃあんでん エヒテルナハ/えひてるなは クレルヴォー/くれるゔぉー
        ディキルヒ/でぃきるひ アルゼット川/あるぜっとがわ モーゼル渓谷/もーぜるけいこく 大公宮/たいこうきゅう カッチェス/かっちぇす
        ブーネシュルップ/ぶーねしゅるっぷ クネーデル/くねーでる エシュシュルシュール/えしゅしゅるしゅーる リースリングワイン/りーすりんぐわいん 美しいバルコニーのコルニッシュ通り/うつくしいばるこにーのこるにっしゅどおり
        断崖の岩をくり抜いたボックの砲台/だんがいのいわをくりぬいたぼっくのほうだい 国境開放の協定地シェンゲン/こっきょうかいほうのきょうていちしぇんげん 渓谷に大アーチを架けるアドルフ橋/けいこくにだいあーちをかけるあどるふばし 森の岩山にそびえる中世の騎士城/もりのいわやまにそびえるちゅうせいのきしじょう 燻製豚肉とソラマメの伝統煮込み/くんせいぶたにくとそらまめのでんとうにこみ
      `,
      9: `
        ドイツ/どいつ ベルリン/べるりん ハンブルク/はんぶるく ミュンヘン/みゅんへん フランクフルト/ふらんくふると
        ドレスデン/どれすでん ハイデルベルク/はいでるべるく ローテンブルク/ろーてんぶるく ニュルンベルク/にゅるんべるく ブランデンブルク門/ぶらんでんぶるくもん
        バームクーヘン/ばーむくーへん プレッツェル/ぷれっつぇる カリーヴルスト/かりーゔるすと ロマンチック街道/ろまんちっくかいどう アルプスの白亜城ノイシュヴァンシュタイン/あるぷすのはくあじょうのいしゅゔぁんしゅたいん
        ゴシックの双塔ケルン大聖堂/ごしっくのそうとうけるんだいせいどう ラインの岩山とローレライ伝説/らいんのいわやまとろーれらいでんせつ 黒い森シュヴァルツヴァルトの鳩時計/くろいもりしゅゔぁるつゔぁるとのはとどけい 木樽とジョッキが並ぶオクトーバーフェスト/きだるとじょっきがならぶおくとーばーふぇすと 壁の遺構を彩るイーストサイドギャラリー/かべのいこうをいろどるいーすとさいどぎゃらりー
      `,
      10: `
        デンマーク/でんまーく コペンハーゲン/こぺんはーげん オーフス/おーふす オーデンセ/おーでんせ オールボー/おーるぼー
        ビルン/びるん フュン島/ふゅんとう チボリ公園/ちぼりこうえん 人魚姫の像/にんぎょひめのぞう デニッシュ/でにっしゅ
        レゴブロック/れごぶろっく アンデルセン/あんでるせん ボーンホルム島/ぼーんほるむとう フレデリクスボー城/ふれでりくすぼーじょう カラフルな港の運河ニューハウン/からふるなみなとのうんがにゅーはうん
        ハムレットの舞台となったクロンボー城/はむれっとのぶたいとなったくろんぼーじょう 蝋燭を灯して過ごす北欧のヒュッゲ/ろうそくをともしてすごすほくおうのひゅっげ ライ麦パンに魚介を重ねたスモーブロー/らいむぎぱんにぎょかいをかさねたすもーぶろー 二つの海がぶつかり合う北端スケーエン/ふたつのうみがぶつかりあうほくたんすけーえん 王家が眠るロスキレ大聖堂/おうけがねむるろすきれだいせいどう
      `,
      11: `
        スウェーデン/すうぇーでん ストックホルム/すとっくほるむ ウプサラ/うぷさら マルメ/まるめ ヨーテボリ/よーてぼり
        キルナ/きるな アビスコ/あびすこ シナモンロール/しなもんろーる ショットブッラル/しょっとぶっらる ダーラナホース/だーらなほーす
        カルマル城/かるまるじょう ゴットランド島/ごっとらんどとう スカンセン/すかんせん ドロットニングホルム宮殿/どろっとにんぐほるむきゅうでん 水の都の旧市街ガムラスタン/みずのみやこのきゅうしがいがむらすたん
        ノーベル賞の晩餐会を開く青の間/のーべるしょうのばんさんかいをひらくあおのま 海底から引き揚げられた戦艦ヴァーサ号/かいていからひきあげられたせんかんゔぁーさごう 菓子パンと珈琲で語らう休息フィーカ/かしぱんとこーひーでかたらうきゅうそくふぃーか アンチョビとじゃがいものヤンソンの誘惑/あんちょびとじゃがいものやんそんのゆうわく 冬の氷で建て直すアイスホテル/ふゆのこおりでたてなおすあいすほてる
      `,
      12: `
        フィンランド/ふぃんらんど ヘルシンキ/へるしんき トゥルク/とぅるく タンペレ/たんぺれ オウル/おうる
        ポルヴォー/ぽるゔぉー イナリ湖/いなりこ 白夜/びゃくや トナカイ/となかい カンテレ/かんてれ
        シベリウス/しべりうす マリメッコ/まりめっこ カレリアパイ/かれりあぱい ウスペンスキー寺院/うすぺんすきーじいん 北極圏のサンタクロース村/ほっきょくけんのさんたくろーすむら
        岩盤をくり抜いたテンペリアウキオ教会/がんばんをくりぬいたてんぺりあうきおきょうかい 星形の海上要塞スオメンリンナ/ほしがたのかいじょうようさいすおめんりんな 白樺が香る本場の森のサウナ/しらかばがかおるほんばのもりのさうな ディルと鮭が溶け合うサーモンスープ/でぃるとさけがとけあうさーもんすーぷ 森と海の童話島ムーミンワールド/もりとうみのどうわじまむーみんわーるど
      `,
      13: `
        エストニア/えすとにあ タリン/たりん タルトゥ/たるとぅ パルヌ/ぱるぬ ナルヴァ/なるゔぁ
        ヴィリャンディ/ゔぃりゃんでぃ ラエコヤ広場/らえこやひろば 聖オラフ教会/せいおらふきょうかい マルガレータ塔/まるがれーたとう カドリオルグ/かどりおるぐ
        マジパン/まじぱん 黒パン/くろぱん セリャンカ/せりゃんか キヒヌ島/きひぬとう とんがり屋根の赤い塔が連なる城壁/とんがりやねのあかいとうがつらなるじょうへき
        トームペアの丘から見渡すレンガ屋根/とーむぺあのおかからみわたすれんがやね 木道が続くラヘマーの泥炭湿原/もくどうがつづくらへまーのでいたんしつげん 数万人が合唱する歌の祭典/すうまんにんががっしょうするうたのさいてん サーレマー島の木造風車群/さーれまーとうのもくぞうふうしゃぐん スパイス香る濃い茶色の酒ヴァナタリン/すぱいすかおるこいちゃいろのさけゔぁなたりん
      `,
      14: `
        ラトビア/らとびあ リガ/りが ユールマラ/ゆーるまら リエパーヤ/りえぱーや スィグルダ/すぃぐるだ
        ツェーシス/つぇーしす クルディーガ/くるでぃーが ダウガヴァ川/だうがゔぁがわ 聖ペテロ教会/せいぺてろきょうかい 三人兄弟の家/さんにんきょうだいのいえ
        琥珀/こはく スプロット/すぷろっと ライ麦パン/らいむぎぱん ブラックバルサム/ぶらっくばるさむ アルベルタ通りの華麗なアールヌーボー/あるべるたどおりのかれいなあーるぬーぼー
        飛行船の格納庫を使う中央市場/ひこうせんのかくのうこをつかうちゅうおういちば 白亜の離宮ルンダーレ宮殿/はくあのりきゅうるんだーれきゅうでん 赤レンガの破風が映えるブラックヘッド/あかれんがのはふがはえるぶらっくへっど ガウヤ渓谷に立つトゥライダ城/がうやけいこくにたつとぅらいだじょう 幾何学模様の手編みミトン/きかがくもようのてあみみとん
      `,
      15: `
        リトアニア/りとあにあ ビリニュス/びりにゅす カウナス/かうなす クライペダ/くらいぺだ パランガ/ぱらんが
        ニダ/にだ ケルナヴェ/けるなゔぇ 夜明けの門/よあけのもん 聖アンナ教会/せいあんなきょうかい 琥珀博物館/こはくはくぶつかん
        ツェペリナイ/つぇぺりない キビナイ/きびない シャルティバルシチャイ/しゃるてぃばるしちゃい 杉原千畝記念館/すぎはらちうねきねんかん 無数の十字架が丘を覆うシャウレイ/むすうのじゅうじかがおかをおおうしゃうれい
        湖の小島に建つトラカイ城/みずうみのこじまにたつとらかいじょう 白い砂丘のクルシュー砂州/しろいさきゅうのくるしゅーさしゅう 木の枝状に焼き上げる菓子シャコティス/きのえだじょうにやきあげるかししゃこてぃす 芸術家の独立区ウジュピス共和国/げいじゅつかのどくりつくうじゅぴすきょうわこく 街を見守る丘のゲディミナス塔/まちをみまもるおかのげでぃみなすとう
      `,
      16: `
        ポーランド/ぽーらんど ワルシャワ/わるしゃわ クラクフ/くらくふ グダニスク/ぐだにすく ポズナン/ぽずなん
        トルン/とるん ザコパネ/ざこぱね ヴァヴェル城/ゔぁゔぇるじょう 織物会館/おりものかいかん ピエロギ/ぴえろぎ
        ジュレック/じゅれっく ビゴス/びごす ポンチキ/ぽんちき コペルニクス/こぺるにくす 地下に塩の聖堂があるヴィエリチカ/ちかにしおのせいどうがあるゔぃえりちか
        小人の銅像が隠れるヴロツワフ/こびとのどうぞうがかくれるゔろつわふ バイソンが棲む原生林ビャウォヴィエジャ/ばいそんがすむげんせいりんびゃうぉゔぃえじゃ 赤レンガの巨大要塞マルボルク城/あかれんがのきょだいようさいまるぼるくじょう 池のほとりに響くショパンの曲/いけのほとりにひびくしょぱんのきょく 市民が復元した王宮前の旧市街/しみんがふくげんしたおうきゅうまえのきゅうしがい
      `,
      17: `
        チェコ/ちぇこ プラハ/ぷらは ブルノ/ぶるの オストラバ/おすとらば カルロヴィヴァリ/かるろゔぃゔぁり
        オロモウツ/おろもうつ 聖ヴィート大聖堂/せいゔぃーとだいせいどう ボヘミアガラス/ぼへみあがらす クネドリーキ/くねどりーき スヴィーチコヴァー/すゔぃーちこゔぁー
        トゥルデルニーク/とぅるでるにーく ミュシャ/みゅしゃ スメタナ/すめたな カフカ/かふか おとぎの町チェスキークルムロフ/おとぎのまちちぇすきーくるむろふ
        聖人像が並ぶ石造りのカレル橋/せいじんぞうがならぶいしづくりのかれるばし 十二使徒が動く天文時計/じゅうにしとがうごくてんもんどけい 黄金のピルスナーが生まれたプルゼニ/おうごんのぴるすなーがうまれたぷるぜに 人骨のシャンデリアが揺れるクトナーホラ/じんこつのしゃんでりあがゆれるくとなーほら 緑の丘が連なる南モラヴィア/みどりのおかがつらなるみなみもらゔぃあ
      `,
      18: `
        スロバキア/すろばきあ ブラチスラバ/ぶらちすらば コシツェ/こしつぇ ニトラ/にとら ポプラト/ぽぷらと
        バルデヨフ/ばるでよふ ジリナ/じりな デヴィーン城/でゔぃーんじょう オラヴァ城/おらゔぁじょう 青い教会/あおいきょうかい
        チュミル像/ちゅみるぞう カプストニツァ/かぷすとにつぁ ヴルコリニェツ/ゔるこりにぇつ バンスカーシュチャヴニツァ/ばんすかーしゅちゃゔにつぁ 白い岩山に広がるスピシュ城/しろいいわやまにひろがるすぴしゅじょう
        釘なしのカルパチア木造教会群/くぎなしのかるぱちあもくぞうきょうかいぐん 羊チーズを絡めたハルシュキ/ひつじちーずをからめたはるしゅき 幾何学模様の民家チチマニ村/きかがくもようのみんかちちまにむら 地下の氷壁ドブシナー氷穴/ちかのひょうへきどぶしなーひょうけつ 牧童が吹き鳴らす長い木笛フヤラ/ぼくどうがふきならすながいきぶえふやら
      `,
      19: `
        オーストリア/おーすとりあ ウィーン/うぃーん ザルツブルク/ざるつぶるく インスブルック/いんすぶるっく グラーツ/ぐらーつ
        リンツ/りんつ メルク修道院/めるくしゅうどういん シュテファン大聖堂/しゅてふぁんだいせいどう モーツァルト/もーつぁると メランジェ/めらんじぇ
        シュニッツェル/しゅにっつぇる ホーフブルク/ほーふぶるく ヴァッハウ渓谷/ゔぁっはうけいこく ヨハンシュトラウス/よはんしゅとらうす アルプスを映す湖畔の町ハルシュタット/あるぷすをうつすこはんのまちはるしゅたっと
        黄金のホール楽友協会のワルツ/おうごんのほーるがくゆうきょうかいのわるつ 皇帝の離宮シェーンブルン宮殿/こうていのりきゅうしぇーんぶるんきゅうでん クリムトの接吻を飾るベルヴェデーレ/くりむとのせっぷんをかざるべるゔぇでーれ 濃厚チョコと杏ジャムのザッハトルテ/のうこうちょことあんずじゃむのざっはとるて 白馬が優雅に舞うスペイン乗馬学校/はくばがゆうがにまうすぺいんじょうばがっこう
      `,
      20: `
        ハンガリー/はんがりー ブダペスト/ぶだぺすと ペーチ/ぺーち セゲド/せげど エゲル/えげる
        デブレツェン/でぶれつぇん センテンドレ/せんてんどれ くさり橋/くさりばし マーチャーシュ聖堂/まーちゃーしゅせいどう ランゴシュ/らんごしゅ
        ヘレンド磁器/へれんどじき リスト/りすと ドボシュトルタ/どぼしゅとるた 聖イシュトヴァーン大聖堂/せいいしゅとゔぁーんだいせいどう 夜のドナウを照らす国会議事堂/よるのどなうをてらすこっかいぎじどう
        ブダの丘に建つ白い漁夫の砦/ぶだのおかにたつしろいぎょふのとりで 湯気が立ち上るセーチェーニ温泉/ゆげがたちのぼるせーちぇーにおんせん 真っ赤なパプリカが香る熱々グヤーシュ/まっかなぱぷりかがかおるあつあつぐやーしゅ 貴腐葡萄が生む黄金色のトカイワイン/きふぶどうがうむおうごんいろのとかいわいん 大草原ホルトバージの九連石橋/だいそうげんほるとばーじのきゅうれんいしばし
      `,
      21: `
        スロベニア/すろべにあ リュブリャナ/りゅぶりゃな ブレッド/ぶれっど ピラン/ぴらん マリボル/まりぼる
        コペル/こぺる クラン/くらん トリグラウ山/とりぐらうさん リピッツァ/りぴっつぁ ポティツァ/ぽてぃつぁ
        イドリヤレース/いどりやれーす 竜の橋/りゅうのはし カルニオラソーセージ/かるにおらそーせーじ シュコツィアン鍾乳洞/しゅこつぃあんしょうにゅうどう 碧の湖に浮かぶ小島の教会/あおのみずうみにうかぶこじまのきょうかい
        洞窟の断崖に建つプレジャマ城/どうくつのだんがいにたつぷれじゃまじょう 地底へ走るポストイナ鍾乳洞/ちていへはしるぽすといなしょうにゅうどう エメラルドの清流が刻むソチャ川/えめらるどのせいりゅうがきざむそちゃがわ パイとクリームを重ねたクレムシュニタ/ぱいとくりーむをかさねたくれむしゅにた アドリア海に突き出す鐘楼の港町/あどりあかいにつきだすしょうろうのみなとまち
      `,
      22: `
        クロアチア/くろあちあ ザグレブ/ざぐれぶ スプリト/すぷりと ドゥブロブニク/どぅぶろぶにく ロヴィニ/ろゔぃに
        トロギール/とろぎーる シベニク/しべにく フヴァル島/ふゔぁるとう クラヴァット/くらゔぁっと シュトゥルクリ/しゅとぅるくり
        イカ墨リゾット/いかすみりぞっと ダルマチア生ハム/だるまちあなまはむ ズラトニラット/ずらとにらっと ディオクレティアヌス宮殿/でぃおくれてぃあぬすきゅうでん 滝が連なるプリトヴィツェ湖群/たきがつらなるぷりとゔぃつぇこぐん
        波音が和音を奏でる海のオルガン/なみおとがわおんをかなでるうみのおるがん モザイク屋根の可愛い聖マルコ教会/もざいくやねのかわいいせいまるこきょうかい 円形闘技場が残る港町プーラ/えんけいとうぎじょうがのこるみなとまちぷーら オレンジ屋根と城壁の紺碧の海/おれんじやねとじょうへきのこんぺきのうみ 黒トリュフが育つイストリアの村/くろとりゅふがそだついすとりあのむら
      `,
      23: `
        イタリア/いたりあ ローマ/ろーま フィレンツェ/ふぃれんつぇ ナポリ/なぽり ボローニャ/ぼろーにゃ
        トリノ/とりの シエナ/しえな コロッセオ/ころっせお トレヴィの泉/とれゔぃのいずみ ピサの斜塔/ぴさのしゃとう
        ポンペイ/ぽんぺい ジェラート/じぇらーと ティラミス/てぃらみす エスプレッソ/えすぷれっそ ゴンドラが揺れる運河ヴェネツィア/ごんどらがゆれるうんがゔぇねつぃあ
        白い尖塔が輝くミラノ大聖堂/しろいせんとうがかがやくみらのだいせいどう 蒼く光るカプリ島の青の洞窟/あおくひかるかぷりとうのあおのどうくつ とんがり屋根が並ぶアルベロベッロ/とんがりやねがならぶあるべろべっろ 断崖に家々が寄り添うチンクエテッレ/だんがいにいえいえがよりそうちんくえてっれ 薪窯で焼き上げる熱々のマルゲリータ/まきがまでやきあげるあつあつのまるげりーた
      `,
      24: `
        マルタ/まるた バレッタ/ばれった ゴゾ島/ごぞとう イムディーナ/いむでぃーな コミノ島/こみのとう
        マルサシュロック/まるさしゅろっく スリーマ/すりーま ビルグ/びるぐ マルタ十字/まるたじゅうじ パスティッツィ/ぱすてぃっつぃ
        ウサギの赤ワイン煮/うさぎのあかわいんに マルタレース/まるたれーす キニー/きにー ハジャーイム神殿/はじゃーいむしんでん 青の洞門に差し込むコバルトの光/あおのどうもんにさしこむこばるとのひかり
        グランハーバーの蜂蜜色の城壁/ぐらんはーばーのはちみついろのじょうへき 聖ヨハネ大聖堂の黄金装飾/せいよはねだいせいどうのおうごんそうしょく 漁船ルッツに描かれた魔除けの目/ぎょせんるっつにえがかれたまよけのめ シュレンディ湾の岩をくり抜いた塩田/しゅれんでぃわんのいわをくりぬいたえんでん ポパイ村の色鮮やかな木造家屋/ぽぱいむらのいろあざやかなもくぞうかおく
      `,
      25: `
        ルーマニア/るーまにあ ブカレスト/ぶかれすと ブラショフ/ぶらしょふ シビウ/しびう シギショアラ/しぎしょあら
        ティミショアラ/てぃみしょあら クルジュナポカ/くるじゅなぽか コンスタンツァ/こんすたんつぁ ブラン城/ぶらんじょう ペレシュ城/ぺれしゅじょう
        ママリガ/ままりが サルマーレ/さるまーれ ミティテイ/みてぃてい パパナシ/ぱぱなし トランシルバニアの霧にそびえる尖塔/とらんしるばにあのきりにそびえるせんとう
        トランスファガラシャン峠の九十九折/とらんすふぁがらしゃんとうげのつづらおり ドナウデルタの湿原を舞うペリカン/どなうでるたのしつげんをまうぺりかん マラムレシュ地方の木造教会群/まらむれしゅちほうのもくぞうきょうかいぐん ブコビナ修道院の鮮やかな外壁画/ぶこびなしゅうどういんのあざやかながいへきが トゥルダ岩塩坑の地下観覧車/とぅるだがんえんこうのちかかんらんしゃ
      `,
      26: `
        ブルガリア/ぶるがりあ ソフィア/そふぃあ プロブディフ/ぷろぶでぃふ バルナ/ばるな ベリコタルノボ/べりこたるのぼ
        ネセバル/ねせばる リラ修道院/りらしゅうどういん バラの谷/ばらのたに バニツァ/ばにつぁ タラトール/たらとーる
        ショプスカサラダ/しょぷすかさらだ ケバプチェ/けばぷちぇ ガイダ/がいだ マルテニツァ/まるてにつぁ ネフスキー大聖堂の黄金ドーム/ねふすきーだいせいどうのおうごんどーむ
        ピリン山脈の厳しい岩峰と氷河湖/ぴりんさんみゃくのきびしいがんぽうとひょうがこ ベログラトチクの奇岩と要塞跡/べろぐらとちくのきがんとようさいあと 古代ローマの円形劇場と石畳/こだいろーまのえんけいげきじょうといしだたみ ボヤナ教会の中世フレスコ壁画/ぼやなきょうかいのちゅうせいふれすこへきが クケリ祭りで厄を払う羊毛の仮装/くけりまつりでやくをはらうようもうのかそう
      `,
      27: `
        ギリシャ/ぎりしゃ アテネ/あてね テッサロニキ/てっさろにき クレタ島/くれたとう パルテノン神殿/ぱるてのんしんでん
        サントリーニ島/さんとりーにとう ミコノス島/みこのすとう ロードス島/ろーどすとう デルフィ遺跡/でるふぃいせき オリンポス山/おりんぽすさん
        ムサカ/むさか スブラキ/すぶらき フェタチーズ/ふぇたちーず ブズーキ/ぶずーき エーゲ海に浮かぶ白い家並み/えーげかいにうかぶしろいいえなみ
        メテオラの奇岩の上に建つ修道院/めておらのきがんのうえにたつしゅうどういん アクロポリスの丘の夕暮れ/あくろぽりすのおかのゆうぐれ ザキントス島の白い断崖と難破船/ざきんとすとうのしろいだんがいとなんぱせん コリントス運河をすり抜ける船/こりんとすうんがをすりぬけるふね クノッソス宮殿の迷宮伝説/くのっそすきゅうでんのめいきゅうでんせつ
      `,
      28: `
        キプロス/きぷろす ニコシア/にこしあ ラルナカ/らるなか パフォス/ぱふぉす リマソール/りまそーる
        アヤナパ/あやなぱ キレニア/きれにあ ハルミチーズ/はるみちーず スブラ/すぶら コマンダリア/こまんだりあ
        レフカラレース/れふかられーす キロキティア/きろきてぃあ ペトラトゥロミウ/ぺとらとぅろみう シェフタリア/しぇふたりあ 王家の墓に並ぶ石彫りの円柱列/おうけのはかにならぶいしぼりのえんちゅうれつ
        星形のベネチア城壁と旧市街/ほしがたのべねちあじょうへきときゅうしがい キュリオン遺跡の海辺の円形劇場/きゅりおんいせきのうみべのえんけいげきじょう 塩湖に飛来するフラミンゴの群れ/えんこにひらいするふらみんごのむれ ケープグレコの白い石灰岩と碧い海/けーぷぐれこのしろいせっかいがんとあおいうみ トロードス山地の壁画教会群/とろーどすさんちのへきがきょうかいぐん
      `,
      29: `
        アイスランド/あいすらんど レイキャビク/れいきゃびく アークレイリ/あーくれいり ヴィーク/ゔぃーく ブルーラグーン/ぶるーらぐーん
        ハットルグリムス教会/はっとるぐりむすきょうかい ゲイシール/げいしーる グトルフォス/ぐとるふぉす シンクヴェトリル/しんくゔぇとりる ヴァトナヨークトル/ゔぁとなよーくとる
        スキール/すきーる ハカール/はかーる ロパペイサ/ろぱぺいさ パフィン/ぱふぃん 溶岩地帯に立ち昇る白い湯気/ようがんちたいにたちのぼるしろいゆげ
        黒砂海岸に打ち上がる氷河の氷/くろすなかいがんにうちあがるひょうがのこおり 夜空に揺らめくオーロラのカーテン/よぞらにゆらめくおーろらのかーてん 地球の裂け目ギャウの大地溝/ちきゅうのさけめぎゃうのだいちこう 黒柱の玄武岩が囲む滝壺/くろばしらのげんぶがんがかこむたきつぼ 氷河洞窟に輝く青い氷の世界/ひょうがどうくつにかがやくあおいこおりのせかい
      `,
      30: `
        ノルウェー/のるうぇー オスロ/おすろ ベルゲン/べるげん トロムソ/とろむそ フロム鉄道/ふろむてつどう
        ガイランゲル/がいらんげる スタヴァンゲル/すたゔぁんげる トロンハイム/とろんはいむ ロフォーテン諸島/ろふぉーてんしょとう ブラウンチーズ/ぶらうんちーず
        フォーリコール/ふぉーりこーる ヴァイキング船/ゔぁいきんぐせん スターヴ教会/すたーゔきょうかい ローズマリング/ろーずまりんぐ フィヨルドを滑る観光船/ふぃよるどをすべるかんこうせん
        ブリッゲンの港に並ぶ三角屋根/ぶりっげんのみなとにならぶさんかくやね 断崖プレケストーレンの絶景/だんがいぷれけすとーれんのぜっけい 北極圏の海辺に建つ赤い漁師小屋/ほっきょくけんのかいべにたつあかいりょうしごや ムンク美術館に展示された叫び/むんくびじゅつかんにてんじされたさけび 白夜の空に浮かぶ真夜中の太陽/びゃくやのそらにうかぶまよなかのたいよう
      `,
      31: `
        スイス/すいす ベルン/べるん チューリヒ/ちゅーりひ ジュネーブ/じゅねーぶ ツェルマット/つぇるまっと
        インターラーケン/いんたーらーけん ルツェルン/るつぇるん ユングフラウヨッホ/ゆんぐふらうよっほ チーズフォンデュ/ちーずふぉんでゅ ラクレット/らくれっと
        レシュティ/れしゅてぃ アルプホルン/あるぷほるん カペル橋/かぺるばし シヨン城/しよんじょう マッターホルンに映える朝焼け/まったーほるんにはえるあさやけ
        氷河特急の車窓に迫るアルプス/ひょうがとっきゅうのしゃそうにせまるあるぷす レマン湖畔のラヴォー段々畑/れまんこはんのらゔぉーだんだんばたけ ラウターブルンネンの谷を落ちる滝/らうたーぶるんねんのたにをおちるたき ザンクトガレン修道院の古書室/ざんくとがれんしゅうどういんのこしょしつ ラインの滝で砕け散る水しぶき/らいんのたきでくだけちるみずしぶき
      `,
      32: `
        リヒテンシュタイン/りひてんしゅたいん ファドゥーツ/ふぁどぅーつ シャーン/しゃーん バルザース/ばるざーす ルッゲル/るっげる
        トリーゼンベルク/とりーぜんべるく エッシェン/えっしぇん シェレンベルク/しぇれんべるく グーテンベルク城/ぐーてんべるくじょう ケースクネプフレ/けーすくねぷふれ
        リベル/りべる レッドハウス/れっどはうす ホーフケラー/ほーふけらー アルテライン橋/あるてらいんばし ライン川を見下ろす公爵の居城/らいんがわをみおろすこうしゃくのきょじょう
        マルブン高原の雪原スキー場/まるぶんこうげんのせつげんすきーじょう ライン渓谷のピノノワールワイン/らいんけいこくのぴののわーるわいん 精巧な図案の郵便切手博物館/せいこうなずあんのゆうびんきってはくぶつかん 三姉妹峰ドライシュヴェスターン/さんしまいほうどらいしゅゔぇすたーん アルプスの牧草地に響くカウベル/あるぷすのぼくそうちにひびくかうべる
      `,
      33: `
        モナコ/もなこ モンテカルロ/もんてかるろ フォンヴィエイユ/ふぉんゔぃえいゆ モナコ港/もなここう サンマルタン庭園/さんまるたんていえん
        コンダミーヌ/こんだみーぬ ラルボット/らるぼっと 王妃のバラ園/おうひのばらえん オペラ座ガルニエ/おぺらざがるにえ バルバジュアン/ばるばじゅあん
        ソッカ/そっか フガス/ふがす ルイ二世スタジアム/るいにせいすたじあむ 聖デヴォート教会/せいでゔぉーときょうかい 市街地サーキットのヘアピン/しがいちさーきっとのへあぴん
        ベルエポック様式の壮麗なカジノ/べるえぽっくようしきのそうれいなかじの 断崖に建つ海洋博物館の水槽/だんがいにたつかいようはくぶつかんのすいそう 大公宮殿前の衛兵交代式/たいこうきゅうでんまえのえいへいこうたいしき 岩山ルロシェのパステル色の路地/いわやまるろしぇのぱすてるいろのろじ 熱帯植物園に群生するサボテン/ねったいしょくぶつえんにぐんせいするさぼてん
      `,
      34: `
        アンドラ/あんどら アンドララベリャ/あんどららべりゃ カニーリョ/かにーりょ オルディノ/おるでぃの エンカンプ/えんかんぷ
        ラマサナ/らまさな エスカルデス/えすかるです パスデラカサ/ぱすでらかさ サンジョアン教会/さんじょあんきょうかい カサデラバル/かさでらばる
        エスクデージャ/えすくでーじゃ トリンチャット/とりんちゃっと コモペドローサ/こもぺどろーさ サンジュリア/さんじゅりあ ガラス尖塔が輝くカルデア温泉/がらすせんとうがかがやくかるであおんせん
        マドリウ渓谷の石造り羊飼い小屋/まどりうけいこくのいしづくりひつじかいごや ロマネスク様式の石造り教会/ろまねすくようしきのいしづくりきょうかい 国境の峠エンバリラを越える雪道/こっきょうのとうげえんばりらをこえるゆきみち 無税の商店街メリチェイ通り/むぜいのしょうてんがいめりちぇいどおり 標高二千メートルのスキー斜面/ひょうこうにせんめーとるのすきーしゃめん
      `,
      35: `
        サンマリノ/さんまりの ティターノ山/てぃたーのさん グアイタ/ぐあいた チェスタ/ちぇすた モンターレ/もんたーれ
        ボルゴマッジョーレ/ぼるごまっじょーれ セラヴァッレ/せらゔぁっれ リベルタ広場/りべるたひろば プッブリコ宮殿/ぷっぶりこきゅうでん ピアディーナ/ぴあでぃーな
        トルタトレモンティ/とるたとれもんてぃ カチャテッロ/かちゃてっろ ファエターノ/ふぁえたーの 石弓隊/いしゆみたい 断崖の尾根を繋ぐ魔女の小道/だんがいのおねをつなぐまじょのこみち
        城壁に囲まれた山頂の旧市街/じょうへきにかこまれたさんちょうのきゅうしがい ロープウェイの窓に広がるアドリア海/ろーぷうぇいのまどにひろがるあどりあかい 聖マリヌス聖堂の石柱と参道/せいまりぬすせいどうのせきちゅうとさんどう 羽根飾り帽子の衛兵交代式/はねかざりぼうしのえいへいこうたいしき 建国祭を彩る伝統の旗振り/けんこくさいをいろどるでんとうのはたふり
      `,
      36: `
        バチカン/ばちかん サンピエトロ広場/さんぴえとろひろば システィーナ礼拝堂/しすてぃーなれいはいどう バチカン美術館/ばちかんびじゅつかん 大聖堂のクーポラ/だいせいどうのくーぽら
        ボルジアの間/ぼるじあのま 地図のギャラリー/ちずのぎゃらりー カステルガンドルフォ/かすてるがんどるふぉ コンクラーベ/こんくらーべ オベリスク/おべりすく
        ピナコテーカ/ぴなこてーか ピエタ像/ぴえたぞう ラオコーン像/らおこーんぞう 二重らせん階段/にじゅうらせんかいだん ミケランジェロの荘厳な最後の審判/みけらんじぇろのそうごんなさいごのしんぱん
        三色ストライプの制服のスイス衛兵/さんしょくすとらいぷのせいふくのすいすえいへい ベルニーニが設計した大列柱廊/べるにーにがせっけいしただいれっちゅうろう アテネの学堂に描かれた哲学者/あてねのがくどうにえがかれたてつがくしゃ 緑豊かな静かな教皇の庭園/みどりゆたかなしずかなきょうこうのていえん サンタンジェロ城へ続く秘密の通路/さんたんじぇろじょうへつづくひみつのつうろ
      `,
      37: `
        ボスニア・ヘルツェゴビナ/ぼすにあへるつぇごびな サラエボ/さらえぼ モスタル/もすたる バニャルカ/ばにゃるか ヴィシェグラード/ゔぃしぇぐらーど
        バシュチャルシヤ/ばしゅちゃるしや ラテン橋/らてんばし トゥズラ/とぅずら ポチテリ/ぽちてり トラヴニク/とらゔにく
        チェヴァピ/ちぇゔぁぴ ブレク/ぶれく トゥファヒヤ/とぅふぁひや ソムン/そむん スタリモストからの勇壮な飛び込み/すたりもすとからのゆうそうなとびこみ
        銅細工店が軒を連ねる旧市場/どうざいくてんがのきをつらねるきゅういちば ヤイツェの城塞の下を流れる滝/やいつぇのじょうさいのしたをながれるたき 岩の洞窟から湧くブナ川の源泉/いわのどうくつからわくぶながわのげんせん クラヴィツァの滝を囲む緑の台地/くらゔぃつぁのたきをかこむみどりのだいち スチェスカに広がる太古の原生林/すちぇすかにひろがるたいこのげんせいりん
      `,
      38: `
        セルビア/せるびあ ベオグラード/べおぐらーど ノビサド/のびさど ニシュ/にしゅ カレメグダン/かれめぐだん
        ペトロヴァラディン/ぺとろゔぁらでぃん スボティツァ/すぼてぃつぁ ズラティボル/ずらてぃぼる ストゥデニツァ/すとぅでにつぁ プリェスカヴィツァ/ぷりぇすかゔぃつぁ
        アイヴァル/あいゔぁる サルマ/さるま ラキヤ/らきや コロ舞踊/ころぶよう 二つの大河が交わる白亜の要塞/ふたつのたいががまじわるはくあのようさい
        スカダルリヤに響く伝統の楽団/すかだるりやにひびくでんとうのがくだん ドリナ川の岩の上に建つ木造家屋/どりながわのいわのうえにたつもくぞうかおく 聖サヴァ大聖堂の黄金のモザイク/せいさゔぁだいせいどうのおうごんのもざいく ウヴァツ峡谷を蛇行する青い川/うゔぁつきょうこくをだこうするあおいかわ ジャヴォリャヴァロシュの奇妙な土柱/じゃゔぉりゃゔぁろしゅのきみょうなどちゅう
      `,
      39: `
        モンテネグロ/もんてねぐろ ポドゴリツァ/ぽどごりつぁ コトル/ことる ブドバ/ぶどば ツェティニェ/つぇてぃにぇ
        スヴェティステファン/すゔぇてぃすてふぁん ドゥルミトル/どぅるみとる ペラスト/ぺらすと スカダル湖/すかだるこ ニェグシのハム/にぇぐしのはむ
        カチャマク/かちゃまく ツィツヴァラ/つぃつゔぁら ヴラナツ/ゔらなつ グスレ/ぐすれ 深い入り江の奥に広がる城塞都市/ふかいいりえのおくにひろがるじょうさいとし
        断崖に張り付くオストログ修道院/だんがいにはりつくおすとろぐしゅうどういん タラ川渓谷に架かる五連アーチ橋/たらがわけいこくにかかるごれんあーちきょう 小島に建つ岩礁の聖母教会/こじまにたつがんしょうのせいぼきょうかい ロヴチェンの山頂に建つ霊廟/ろゔちぇんのさんちょうにたつれいびょう 氷河と針葉樹が囲む神秘の黒湖/ひょうがとしんようじゅがかこむしんぴのくろこ
      `,
      40: `
        アルバニア/あるばにあ ティラナ/てぃらな ベラト/べらと ドゥラス/どぅらす ジロカストラ/じろかすとら
        シュコドラ/しゅこどら サランダ/さらんだ ブトリント/ぶとりんと クルヤ城/くるやじょう スカンデルベグ像/すかんでるべぐぞう
        タヴコシ/たゔこし ビレク/びれく フェルゲサ/ふぇるげさ イソポリフォニー/いそぽりふぉにー 斜面を埋め尽くす千の窓の白い街/しゃめんをうめつくすせんのまどのしろいまち
        コマン湖の渓谷を進む連絡船/こまんこのけいこくをすすむれんらくせん エメラルドの泉が湧くブルーアイ/えめらるどのいずみがわくぶるーあい テス村の険しい山奥に建つ石の塔/てすむらのけわしいやまおくにたついしのとう イオニア海に浮かぶクサミルの小島/いおにあかいにうかぶくさみるのこじま エトヘムベイモスクの植物壁画/えとへむべいもすくのしょくぶつへきが
      `,
      41: `
        北マケドニア/きたまけどにあ スコピエ/すこぴえ オフリド/おふりど ビトラ/びとら プレスパ湖/ぷれすぱこ
        ストルガ/すとるが テトヴォ/てとゔぉ ヘラクレア遺跡/へらくれあいせき ヴァルダル川/ゔぁるだるがわ タヴチェグラヴチェ/たゔちぇぐらゔちぇ
        パストルマイリヤ/ぱすとるまいりや トゥルリタヴァ/とぅるりたゔぁ サミュエル要塞/さみゅえるようさい マトカ渓谷/まとかけいこく 湖畔の岬に建つ聖ヨハネ教会/こはんのみさきにたつせいよはねきょうかい
        花模様に覆われた彩色のモスク/はなもようにおおわれたさいしきのもすく 石橋が東西を結ぶ旧バザール/いしばしがとうざいをむすぶきゅうばざーる マヴロヴォ湖に沈む幻想的な教会/まゔろゔぉこにしずむげんそうてきなきょうかい 古代の天体観測所コキノ遺跡/こだいのてんたいかんそくじょこきのいせき ガリチュニク村の伝統結婚式/がりちゅにくむらのでんとうけっこんしき
      `,
      42: `
        ベラルーシ/べらるーし ミンスク/みんすく ブレスト/ぶれすと フロドナ/ふろどな ピンスク/ぴんすく
        ホメリ/ほめり マヒリョウ/まひりょう ミール城/みーるじょう ネスヴィジ城/ねすゔぃじじょう ドラニキ/どらにき
        マチャンカ/まちゃんか ハロドニク/はろどにく クワス/くわす ルシニク/るしにく ベラヴェジスカヤの森のバイソン/べらゔぇじすかやのもりのばいそん
        バラスラウ湖群の透き通る氷河湖/ばらすらうこぐんのすきとおるひょうがこ スヴィスラチ川に浮かぶ涙の島/すゔぃすらちがわにうかぶなみだのしま ポラツク聖ソフィア大聖堂のオルガン/ぽらつくせいそふぃあだいせいどうのおるがん シャガール美術館に残る故郷の絵画/しゃがーるびじゅつかんにのこるこきょうのかいが ベレジナの湿原を舞う白いコウノトリ/べれじなのしつげんをまうしろいこうのとり
      `,
      43: `
        ウクライナ/うくらいな キーウ/きーう リビウ/りびう オデーサ/おでーさ ハルキウ/はるきう
        ポルタヴァ/ぽるたゔぁ チェルニウツィー/ちぇるにうつぃー 聖ソフィア大聖堂/せいそふぃあだいせいどう ホティン要塞/ほてぃんようさい ボルシチ/ぼるしち
        ヴァレニキ/ゔぁれにき サロ/さろ ヴィシヴァンカ/ゔぃしゔぁんか ピサンキ/ぴさんき ドニプロ川を見下ろす金のドーム/どにぷろがわをみおろすきんのどーむ
        黒土の大地を染めるひまわり畑/くろつちのだいちをそめるひまわりばたけ カルパチア山脈の木造教会/かるぱちあさんみゃくのもくぞうきょうかい 緑のアーチが覆う恋のトンネル/みどりのあーちがおおうこいのとんねる ブコヴィナ府主教の赤レンガ邸宅/ぶこゔぃなふしゅきょうのあかれんがていたく 港へ下るポチョムキンの大階段/みなとへくだるぽちょむきんのだいかいだん
      `,
      44: `
        モルドバ/もるどば キシナウ/きしなう バルツィ/ばるつぃ オルヘイ/おるへい プルカリ/ぷるかり
        ティラスポリ/てぃらすぽり カグル/かぐる ウンゲニ/うんげに クリコヴァ/くりこゔぁ コドゥリの森/こどぅりのもり
        プラチンタ/ぷらちんた ゼアマ/ぜあま トキトゥラ/ときとぅら シュテファン大公像/しゅてふぁんたいこうぞう ミレシュティミーチの地下ワイン蔵/みれしゅてぃみーちのちかわいんぐら
        ラウト川の断崖の洞窟修道院/らうとがわのだんがいのどうくつしゅうどういん ドニエストル川を見張るソロカ要塞/どにえすとるがわをみはるそろかようさい 穏やかな丘を埋める秋のブドウ畑/おだやかなおかをうめるあきのぶどうばたけ サハルナ渓谷の森と聖なる滝/さはるなけいこくのもりとせいなるたき ガガウズ自治区の中心都市コムラト/ががうずじちくのちゅうしんとしこむらと
      `,
      45: `
        ロシア/ろしあ モスクワ/もすくわ サンクトペテルブルク/さんくとぺてるぶるく カザン/かざん 赤の広場/あかのひろば
        クレムリン/くれむりん スズダリ/すずだり ウラジオストク/うらじおすとく ノヴォシビルスク/のゔぉしびるすく ピロシキ/ぴろしき
        ビーフストロガノフ/びーふすとろがのふ マトリョーシカ/まとりょーしか ボリショイ劇場/ぼりしょいげきじょう シベリア鉄道/しべりあてつどう エルミタージュ美術館の豪華な回廊/えるみたーじゅびじゅつかんのごうかなかいろう
        聖ワシリイ大聖堂の玉ねぎ屋根/せいわしりいだいせいどうのたまねぎやね 冬のバイカル湖に張る透明な氷/ふゆのばいかるこにはるとうめいなこおり カレリア地方の島に建つ木造教会/かれりあちほうのしまにたつもくぞうきょうかい ペテルゴフ宮殿の輝く黄金噴水/ぺてるごふきゅうでんのかがやくおうごんふんすい カムチャツカの活火山と間欠泉/かむちゃつかのかっかざんとかんけつせん
      `,
    },
    asia: {
      1: `
        トルコ/とるこ アンカラ/あんから イスタンブール/いすたんぶーる イズミル/いずみる アヤソフィア/あやそふぃあ
        トプカプ宮殿/とぷかぷきゅうでん エフェソス遺跡/えふぇそすいせき ガラタ橋/がらたばし トロイの木馬/とろいのもくば ドネルケバブ/どねるけばぶ
        トルココーヒー/とるここーひー サバサンド/さばさんど チャイ/ちゃい ハマム/はまむ カッパドキアの朝空に舞う無数の気球/かっぱどきあのあさぞらにまうむすうのききゅう
        パムッカレの真っ白な石灰棚/ぱむっかれのまっしろなせっかいだな ボスポラス海峡を横切る連絡船/ぼすぽらすかいきょうをよこぎるれんらくせん グランドバザールを彩るランプ/ぐらんどばざーるをいろどるらんぷ ブルーモスクに響く祈りの声/ぶるーもすくにひびくいのりのこえ 伸びるアイスを操る陽気な店主/のびるあいすをあやつるようきなてんしゅ
      `,
      2: `
        ジョージア/じょーじあ トビリシ/とびりし バトゥミ/ばとぅみ クタイシ/くたいし ムツヘタ/むつへた
        ウシュグリ/うしゅぐり カズベキ山/かずべきさん ナリカラ要塞/なりからようさい コーカサス山脈/こーかさすさんみゃく ヒンカリ/ひんかり
        ハチャプリ/はちゃぷり チュルチヘラ/ちゅるちへら シュクメルリ/しゅくめるり クヴェヴリ/くゔぇゔり スヴァネティの谷に立つ石の塔/すゔぁねてぃのたににたついしのとう
        アバノトゥバニのれんが温泉/あばのとぅばにのれんがおんせん ヴァルジアの断崖の洞窟都市/ゔぁるじあのだんがいのどうくつとし ゲルゲティ教会と雪を抱く峰/げるげてぃきょうかいとゆきをいだくみね 重厚に響くポリフォニーの合唱/じゅうこうにひびくぽりふぉにーのがっしょう 丸みを帯びた独自文字の石碑/まるみをおびたどくじもじのせきひ
      `,
      3: `
        アルメニア/あるめにあ エレバン/えればん ギュムリ/ぎゅむり セバン湖/せばんこ エチミアジン/えちみあじん
        ガルニ神殿/がるにしんでん ゲガルド修道院/げがるどしゅうどういん ズヴァルトノツ/ずゔぁるとのつ ホルヴィラップ/ほるゔぃらっぷ ハチュカル/はちゅかる
        ラヴァシュ/らゔぁしゅ ホロヴァツ/ほろゔぁつ コニャック/こにゃっく ガタ/がた 雪を頂くアララト山の威容/ゆきをいただくあららとさんのいよう
        深い谷を渡るタテヴの索道/ふかいたにをわたるたてゔのさくどう 桃色の凝灰岩で築かれた都/ももいろのぎょうかいがんできずかれたみやこ あんずの木で作るドゥドゥクの音/あんずのきでつくるどぅどぅくのおと 玄武岩の柱が並ぶ石の渓谷/げんぶがんのはしらがならぶいしのけいこく カスケードの大階段から見る夕日/かすけーどのだいかいだんからみるゆうひ
      `,
      4: `
        アゼルバイジャン/あぜるばいじゃん バクー/ばくー ガンジャ/がんじゃ シェキ/しぇき 乙女の塔/おとめのとう
        アブシェロン半島/あぶしぇろんはんとう フレイムタワー/ふれいむたわー アテシュギャーフ/あてしゅぎゃーふ ナフタラン/なふたらん ラヒジ/らひじ
        泥火山/どろかざん ピティ/ぴてぃ クタブ/くたぶ ムガーム/むがーむ カスピ海から吹く港町の強い風/かすぴかいからふくみなとまちのつよいかぜ
        天然ガスが燃え続けるヤナルダグ/てんねんがすがもえつづけるやなるだぐ 古代の岩絵が残るゴブスタン/こだいのいわえがのこるごぶすたん 巻いた絨毯の形の博物館/まいたじゅうたんのかたちのはくぶつかん 色ガラスが輝くハーンの宮殿/いろがらすがかがやくはーんのきゅうでん 城壁に囲まれた迷路の旧市街/じょうへきにかこまれためいろのきゅうしがい
      `,
      5: `
        シリア/しりあ ダマスカス/だますかす アレッポ/あれっぽ パルミラ/ぱるみら ボスラ/ぼすら
        ウマイヤドモスク/うまいやどもすく クラックデシュヴァリエ/くらっくでしゅゔぁりえ ウガリト/うがりと オロンテス川/おろんてすがわ キッベ/きっべ
        ファットゥーシュ/ふぁっとぅーしゅ ムハッマラ/むはっまら ウード/うーど ザアタル/ざあたる 砂漠に連なる古代の列柱道路/さばくにつらなるこだいのれっちゅうどうろ
        ハマーの川水を汲む木製水車/はまーのかわみずをくむもくせいすいしゃ オリーブと月桂樹が香る石鹸/おりーぶとげっけいじゅがかおるせっけん 貝殻と木をはめ込む寄木細工/かいがらときをはめこむよせぎざいく アラム語が息づくマアルーラ/あらむごがいきづくまあるーら 真鍮の盆に施す銀の象嵌細工/しんちゅうのぼんにほどこすぎんのぞうがんざいく
      `,
      6: `
        レバノン/ればのん ベイルート/べいるーと ビブロス/びぶろす バールベック/ばーるべっく シドン/しどん
        ティルス/てぃるす アンジャル/あんじゃる ジェイタ鍾乳洞/じぇいたしょうにゅうどう フムス/ふむす ファラフェル/ふぁらふぇる
        マナキーシュ/まなきーしゅ ムジャッダラ/むじゃっだら アラック/あらっく ハリーサ/はりーさ 国旗の中央に描かれた緑の杉/こっきのちゅうおうにえがかれたみどりのすぎ
        地中海に栄えたフェニキアの港/ちちゅうかいにさかえたふぇにきあのみなと 巨大なローマ神殿の石柱群/きょだいなろーましんでんのせきちゅうぐん パセリが爽やかに香るタブーレ/ぱせりがさわやかにかおるたぶーれ カディーシャ渓谷の断崖の修道院/かでぃーしゃけいこくのだんがいのしゅうどういん 海にそそり立つ白い鳩の岩/うみにそそりたつしろいはとのいわ
      `,
      7: `
        イスラエル/いすらえる テルアビブ/てるあびぶ ハイファ/はいふぁ ナザレ/なざれ エルサレム/えるされむ
        ヤッファ/やっふぁ エイラット/えいらっと ガリラヤ湖/がりらやこ アッコ/あっこ カイサリア/かいさりあ
        ネゲヴ砂漠/ねげゔさばく サビフ/さびふ ハッラー/はっらー ブレッカス/ぶれっかす バウハウス様式の白い海岸都市/ばうはうすようしきのしろいかいがんとし
        断崖に築かれたマサダの要塞/だんがいにきずかれたまさだのようさい スパイスが並ぶマハネイェフダ市場/すぱいすがならぶまはねいぇふだしじょう トマトに卵を落とすシャクシュカ/とまとにたまごをおとすしゃくしゅか 階段が丘を下るバハイ庭園の美/かいだんがおかをくだるばはいていえんのび 金曜の日没から始まる安息日/きんようのにちぼつからはじまるあんそくび
      `,
      8: `
        パレスチナ/ぱれすちな ラマラ/らまら ベツレヘム/べつれへむ ジェリコ/じぇりこ ヘブロン/へぶろん
        ナブルス/なぶるす バティール/ばてぃーる 降誕教会/こうたんきょうかい 誘惑の山/ゆうわくのやま ケフィエ/けふぃえ
        シュシュバラク/しゅしゅばらく クナーファ/くなーふぁ ラバネ/らばね ガザ/がざ ワジケルトの断崖に張り付く修道院/わじけるとのだんがいにはりつくしゅうどういん
        鍋をひっくり返して盛るマクルベ/なべをひっくりかえしてもるまくるべ 幾何学模様を刺す伝統のタトゥリーズ/きかがくもようをさすでんとうのたとぅりーず 段々畑が続くオリーブの谷/だんだんばたけがつづくおりーぶのたに 星のモザイクのヒシャーム宮殿/ほしのもざいくのひしゃーむきゅうでん 鶏肉とパンを重ねるムサッハン/とりにくとぱんをかさねるむさっはん
      `,
      9: `
        ヨルダン/よるだん アンマン/あんまん ペトラ/ぺとら アカバ/あかば ジェラシュ/じぇらしゅ
        マダバ/まだば カラク城/からくじょう ネボ山/ねぼさん ウムカイス/うむかいす アジュルン城/あじゅるんじょう
        ダナ自然保護区/だなしぜんほごく カズネ/かずね サンドボトル/さんどぼとる ワディムジブ/わでぃむじぶ 岩間を抜けて現れる薔薇色の神殿/いわまをぬけてあらわれるばらいろのしんでん
        死海に浮かんで本を読む体験/しかいにうかんでほんをよむたいけん ワディラムの赤い砂漠を駆ける四駆/わでぃらむのあかいさばくをかけるよんく 砂の中で蒸し焼きにするザルブ/すなのなかでむしやきにするざるぶ 紅海のサンゴ礁を覗くグラスボート/こうかいのさんごしょうをのぞくぐらすぼーと 羊肉の祝宴料理マンサフ/ひつじにくのしゅくえんりょうりまんさふ
      `,
      10: `
        イラク/いらく バグダッド/ばぐだっど バスラ/ばすら モスル/もする ウル/うる
        バビロン/ばびろん サマラ/さまら エルビル/えるびる ハトラ/はとら チグリス川/ちぐりすがわ
        ユーフラテス川/ゆーふらてすがわ ジッグラト/じっぐらと ドルマ/どるま クレイチャ/くれいちゃ 螺旋スロープが伸びるマルウィヤ塔/らせんすろーぷがのびるまるうぃやとう
        葦の水上家屋が並ぶ南部の湿地/あしのすいじょうかおくがならぶなんぶのしっち 炭火で川魚を焼くマスグーフ/すみびでかわざかなをやくますぐーふ 瑠璃のタイルが美しいイシュタル門/るりのたいるがうつくしいいしゅたるもん 千夜一夜物語を生んだ知恵の都/せんやいちやものがたりをうんだちえのみやこ 葦の丸い小舟クファが浮かぶ川/あしのまるいこぶねくふぁがうかぶかわ
      `,
      11: `
        クウェート/くうぇーと クウェート市/くうぇーとし ファイラカ島/ふぁいらかとう クウェートタワー/くうぇーとたわー 解放タワー/かいほうたわー
        ムバラキヤ市場/むばらきやしじょう シャヒード公園/しゃひーどこうえん セイフ宮殿/せいふきゅうでん ジャハラ/じゃはら クバル島/くばるとう
        ブービヤーン島/ぶーびやーんとう ムタッバグ/むたっばぐ ゲルス/げるす ルバイヤン/るばいやん 真珠採取の歴史を伝えるダウ船/しんじゅさいしゅのれきしをつたえるだうせん
        螺旋にねじれたアルハムラタワー/らせんにねじれたあるはむらたわー ディワニヤに香るカルダモン茶/でぃわにやにかおるかるだもんちゃ 砂漠の羊毛で織るサドゥ織り/さばくのようもうでおるさどぅおり 断食月の夜に菓子を配る祭り/だんじきづきのよるにかしをくばるまつり ペルシャ湾の潮風を受ける並木道/ぺるしゃわんのしおかぜをうけるなみきみち
      `,
      12: `
        バーレーン/ばーれーん マナーマ/まなーま ムハラク/むはらく リファー/りふぁー ハワール諸島/はわーるしょとう
        カミスモスク/かみすもすく アアリ村/あありむら アルジャスラ/あるじゃすら サヒール/さひーる アルダール諸島/あるだーるしょとう
        ティッカ/てぃっか ムハンマル/むはんまる アルファテフモスク/あるふぁてふもすく バブアルバーレーン/ばぶあるばーれーん 砂漠に四百年立つ生命の木/さばくによんひゃくねんたつせいめいのき
        天然真珠を求めて潜った港町/てんねんしんじゅをもとめてもぐったみなとまち 夜の閃光が走る砂漠のサーキット/よるのせんこうがはしるさばくのさーきっと 海の上を結ぶキングファハド橋/うみのうえをむすぶきんぐふぁはどばし 古代ディルムン文明の古墳群/こだいでぃるむんぶんめいのこふんぐん 壺で煮詰める甘い菓子ハルワ/つぼでにつめるあまいかしはるわ
      `,
      13: `
        カタール/かたーる ドーハ/どーは ルサイル/るさいる アルワクラ/あるわくら ズバラ砦/ずばらとりで
        カタラ文化村/かたらぶんかむら パールカタール/ぱーるかたーる イスラム美術館/いすらむびじゅつかん アルジャジーラ/あるじゃじーら アルホール/あるほーる
        アルシャハニヤ/あるしゃはにや ハヤブサ病院/はやぶさびょういん マドゥルーバ/まどぅるーば タリード/たりーど 砂丘がそのまま海へ落ち込む内海/さきゅうがそのままうみへおちこむうちうみ
        砂漠の薔薇を模した博物館/さばくのばらをもしたはくぶつかん 海辺のコーニッシュと高層ビル群/うみべのこーにっしゅとこうそうびるぐん 練乳とスパイス香るカラクチャイ/れんにゅうとすぱいすかおるからくちゃい 土壁の迷路が続くスークワキーフ/つかべのめいろがつづくすーくわきーふ 冷房を備えた最新のスタジアム/れいぼうをそなえたさいしんのすたじあむ
      `,
      14: `
        アラブ首長国連邦/あらぶしゅちょうこくれんぽう アブダビ/あぶだび ドバイ/どばい シャルジャ/しゃるじゃ アルアイン/あるあいん
        フジャイラ/ふじゃいら アジュマーン/あじゅまーん ラアスアルハイマ/らあすあるはいま ヤス島/やすとう ハッタ/はった
        ミライ博物館/みらいはくぶつかん ルカイマト/るかいまと バラーリート/ばらーりーと アルファヒディ/あるふぁひでぃ フェラーリワールド/ふぇらーりわーるど
        白亜と金箔が輝く大モスク/はくあときんぱくがかがやくおおもすく ヤシの木の人工島パームジュメイラ/やしのきのじんこうとうぱーむじゅめいら 天を貫く高さのブルジュハリファ/てんをつらぬくたかさのぶるじゅはりふぁ 光の雨が降り注ぐ海辺のドーム/ひかりのあめがふりそそぐうみべのどーむ 伝統の木造船アブラで渡る運河/でんとうのもくぞうせんあぶらでわたるうんが
      `,
      15: `
        オマーン/おまーん マスカット/ますかっと サラーラ/さらーら ニズワ/にずわ スール/すーる
        バハラ城塞/ばはらじょうさい ワディシャーブ/わでぃしゃーぶ マトラスーク/まとらすーく ジャバルアフダル/じゃばるあふだる ナハル城/なはるじょう
        ラスアルジンズ/らすあるじんず ミシュカク/みしゅかく ハリース/はりーす クンマ/くんま ムサンダム半島の断崖のフィヨルド/むさんだむはんとうのだんがいのふぃよるど
        砂漠を潤す地下灌漑アフラージュ/さばくをうるおすちかかんがいあふらーじゅ バナナの葉で包んで蒸し焼くシュワ/ばななのはでつつんでむしやくしゅわ モンスーンが緑を運ぶ南部の雨季/もんすーんがみどりをはこぶなんぶのうき 海を越えて運ばれた芳醇な乳香/うみをこえてはこばれたほうじゅんなにゅうこう 腰に曲刀カンジャルを差す正装/こしにきょくとうかんじゃるをさすせいそう
      `,
      16: `
        イエメン/いえめん サナア/さなあ アデン/あでん ソコトラ島/そことらとう モカ/もか
        ザビード/ざびーど タイズ/たいず マリブ/まりぶ カウカバン/かうかばん シャハラ/しゃはら
        ジャンビーヤ/じゃんびーや マンディ/まんでぃ シャフート/しゃふーと ギシュル/ぎしゅる シバームに並ぶ日干し煉瓦の高層街/しばーむにならぶひぼしれんがのこうそうがい
        傘を逆さに広げた竜血樹/かさをさかさにひろげたりゅうけつじゅ 白い漆喰と色ガラスの窓の建物/しろいしっくいといろがらすのまどのたてもの 石鍋の中で泡立つ熱々のサルタ/いしなべのなかであわだつあつあつのさるた 蜂蜜をかけて食べる多層の焼き菓子/はちみつをかけてたべるたそうのやきがし 巨岩の上に建つダルアルハジャル/きょがんのうえにたつだるあるはじゃる
      `,
      17: `
        サウジアラビア/さうじあらびあ リヤド/りやど ジッダ/じっだ メディナ/めでぃな メッカ/めっか
        アルウラ/あるうら ディルイーヤ/でぃるいーや タブーク/たぶーく アブハー/あぶはー ダンマーム/だんまーむ
        ファラサン諸島/ふぁらさんしょとう ジャリーシュ/じゃりーしゅ デーツ/でーつ ガフワ/がふわ 岩山に刻まれたマダインサーレハ/いわやまにきざまれたまだいんさーれは
        砂漠の景色を映す鏡のマラヤ/さばくのけしきをうつすかがみのまらや スパイスご飯に羊を載せたカブサ/すぱいすごはんにひつじをのせたかぶさ 珊瑚石の家を飾る木製の格子窓/さんごいしのいえをかざるもくせいのこうしまど 高原の街タイーフで香り立つ薔薇/こうげんのまちたいーふでかおりたつばら 赤い砂丘が広がるルブアルハリ砂漠/あかいさきゅうがひろがるるぶあるはりさばく
      `,
      18: `
        トルクメニスタン/とるくめにすたん アシガバート/あしがばーと メルブ/めるぶ マル/まる クニャウルゲンチ/くにゃうるげんち
        ニサ/にさ カラクム砂漠/からくむさばく コイテンダグ/こいてんだぐ ノフル/のふる アヴァザ/あゔぁざ
        ドグラマ/どぐらま チョレク/ちょれく ドゥタール/どぅたーる コヴアタ地下湖/こゔあたちかこ ダルヴァザで燃え続ける地獄の門/だるゔぁざでもえつづけるじごくのもん
        白い大理石が連なる首都の街/しろいだいりせきがつらなるしゅとのまち 黄金色の毛が輝く天馬アハルテケ/おうごんいろのけがかがやくてんばあはるてけ 紅白の崖が連なるヤンギカラ/こうはくのがけがつらなるやんぎから オアシス都市を囲む古代の城壁/おあしすとしをかこむこだいのじょうへき 真紅の地に八角文様を織る絨毯/しんくのちにはっかくもんようをおるじゅうたん
      `,
      19: `
        ウズベキスタン/うずべきすたん タシケント/たしけんと サマルカンド/さまるかんど ブハラ/ぶはら シャフリサブス/しゃふりさぶす
        アラル海/あらるかい フェルガナ/ふぇるがな ヌクス/ぬくす チョルスーバザール/ちょるすーばざーる スザニ/すざに
        ラグマン/らぐまん サムサ/さむさ シャシリク/しゃしりく リシタン陶器/りしたんとうき レギスタン広場の青いタイル/れぎすたんひろばのあおいたいる
        シルクロードに浮かぶ空色ドーム/しるくろーどにうかぶそらいろどーむ 城壁に囲まれた古都イチャンカラ/じょうへきにかこまれたこといちゃんから 大釜で羊脂と米を炊くプロフ/おおがまでひつじあぶらとこめをたくぷろふ 太陽の紋様を型押しして焼くノン/たいようのもんようをかとおししてやくのん 夕映えに立つカリャンミナレット/ゆうばえにたつかりゃんみなれっと
      `,
      20: `
        タジキスタン/たじきすたん ドゥシャンベ/どぅしゃんべ ホジェンド/ほじぇんど パミール高原/ぱみーるこうげん イスカンダルクル湖/いすかんだるくるこ
        ファン山脈/ふぁんさんみゃく ホログ/ほろぐ サラズム/さらずむ イスタラフシャン/いすたらふしゃん ヒッサール要塞/ひっさーるようさい
        サマニ廟/さまにびょう シュルボ/しゅるぼ チャッカ/ちゃっか アトラス織り/あとらすおり 世界の屋根と呼ばれる高山の街道/せかいのやねとよばれるこうざんのかいどう
        宝石色の七つの湖ハフトクル/ほうせきいろのななつのみずうみはふとくる 国境の川沿いに続くワハーン回廊/こっきょうのかわぞいにつづくわはーんかいろう ちぎりパンに野菜を盛るクルートーブ/ちぎりぱんにやさいをもるくるーとーぶ ソグドの壁画が残るペンジケント/そぐどのへきががのこるぺんじけんと 花と太陽を赤糸で刺すチャカン刺繍/はなとたいようをあかいとでさすちゃかんししゅう
      `,
      21: `
        キルギス/きるぎす ビシュケク/びしゅけく オシ/おし イシククル湖/いしくくるこ カラコル/からこる
        ソンクル湖/そんくるこ スライマントー/すらいまんとー ブラナの塔/ぶらなのとう 天山山脈/てんざんさんみゃく アラアルチャ/あらあるちゃ
        トクトグル/とくとぐる チョルポンアタ/ちょるぽんあた コムズ/こむず オロモ/おろも 標高三千メートルの草原のユルタ/ひょうこうさんぜんめーとるのそうげんのゆるた
        馬を駆り羊を奪い合う伝統競技/うまをかりひつじをうばいあうでんとうきょうぎ 遊牧民の白い帽子アクカルパク/ゆうぼくみんのしろいぼうしあくかるぱく 冬でも凍らない青い塩湖の波/ふゆでもこおらないあおいえんこのなみ 羊毛を縫い合わせた絨毯シルダック/ようもうをぬいあわせたじゅうたんしるだっく ボオルソクと楽しむ発酵馬乳酒/ぼおるそくとたのしむはっこうばにゅうしゅ
      `,
      22: `
        カザフスタン/かざふすたん アスタナ/あすたな アルマトイ/あるまとい シムケント/しむけんと メデウ/めでう
        コルサイ湖/こるさいこ タムガリ/たむがり カラガンダ/からがんだ ヤサヴィー廟/やさゔぃーびょう ハーンシャティール/はーんしゃてぃーる
        ベシュバルマク/べしゅばるまく クルト/くると ドンブラ/どんぶら アクタウ/あくたう トウヒが水面を貫くカインディ湖/とうひがすいめんをつらぬくかいんでぃこ
        宇宙船が飛び立つバイコヌール基地/うちゅうせんがとびたつばいこぬーるきち 赤褐色の崖が続くチャリン渓谷/せっかっしょくのがけがつづくちゃりんけいこく 腕に大鷲を乗せて駆ける鷹匠/うでにおおわしをのせてかけるたかじょう 淡水と塩水が交わるバルハシ湖/たんすいとえんすいがまじわるばるはしこ 黄金の手形が輝くバイテレク/おうごんのてがたがかがやくばいてれく
      `,
      23: `
        イラン/いらん テヘラン/てへらん シーラーズ/しーらーず イスファハン/いすふぁはん ペルセポリス/ぺるせぽりす
        ヤズド/やずど タブリーズ/たぶりーず カシャーン/かしゃーん イマーム広場/いまーむひろば ザグロス山脈/ざぐろすさんみゃく
        ゴルメサブズィー/ごるめさぶずぃー アーブグーシュト/あーぶぐーしゅと ターディグ/たーでぃぐ ペルシャ絨毯/ぺるしゃじゅうたん ステンドグラスが床を染める礼拝堂/すてんどぐらすがゆかをそめるれいはいどう
        砂漠の熱気を逃がす風採り塔/さばくのねっきをにがすかぜとりとう 春分の日に七つの品で祝う新年/しゅんぶんのひにななつのしなでいわうしんねん くるみとざくろのフェセンジャーン/くるみとざくろのふぇせんじゃーん 三十三のアーチが川面に架かる橋/さんじゅうさんのあーちがかわもにかかるはし サフランが香るご飯とチェロケバブ/さふらんがかおるごはんとちぇろけばぶ
      `,
      24: `
        アフガニスタン/あふがにすたん カブール/かぶーる ヘラート/へらーと バーミヤン/ばーみやん カンダハル/かんだはる
        ワハーン回廊/わはーんかいろう バンデアミル/ばんであみる ジャムのミナレット/じゃむのみなれっと ラピスラズリ/らぴすらずり カブリプラオ/かぶりぷらお
        ボラニ/ぼらに マントゥ/まんとぅ アシャク/あしゃく パシュトー語/ぱしゅとーご ヒンドゥークシュの険しい連峰/ひんどぅーくしゅのけわしいれんぽう
        マザーリシャリーフの青いモスク/まざーりしゃりーふのあおのもすく 山間の渓谷に刻まれた石窟群/やまあいのけいこくにきざまれたせっくつぐん バザールに広がる手織り絨毯/ばざーるにひろがるておりじゅうたん サラン峠を越える隊商の道/さらんとうげをこえるたいしょうのみち サフランの花を摘む早朝の畑/さふらんのはなをつむそうちょうのはたけ
      `,
      25: `
        パキスタン/ぱきすたん イスラマバード/いすらまばーど ラホール/らほーる カラチ/からち ペシャワール/ぺしゃわーる
        モヘンジョダロ/もへんじょだろ タキシラ/たきしら クエッタ/くえった インダス川/いんだすがわ フンザ/ふんざ
        ファイサルモスク/ふぁいさるもすく カラハイ/からはい ニハリ/にはり シャルワールカミーズ/しゃるわーるかみーず 世界第二位の高峰ケーツー/せかいだいにいのこうほうけーつー
        カイバル峠を通る古い交易路/かいばるとうげをとおるふるいこうえきろ ムガル帝国時代のバードシャーヒーモスク/むがるていこくじだいのばーどしゃーひーもすく 極彩色に飾られたデコトラ/ごくさいしきにかざられたでことら ナンガパルバットを仰ぐ渓谷/なんがぱるばっとをあおぐけいこく ガンダーラ美術の仏像彫刻/がんだーらびじゅつのぶつぞうちょうこく
      `,
      26: `
        ネパール/ねぱーる カトマンズ/かとまんず ポカラ/ぽから ルンビニ/るんびに エベレスト/えべれすと
        アンナプルナ/あんなぷるな パタン/ぱたん バクタプル/ばくたぷる ナガルコット/ながるこっと チトワン/ちとわん
        ダルバート/だるばーと モモ/もも ククリ/くくり マニ車/まにぐるま ヒマラヤの峰を映すフェワ湖/ひまらやのみねをうつすふぇわこ
        スワヤンブナートの知恵の目/すわやんぶなーとのちえのめ タルチョが風にはためく峠/たるちょがかぜにはためくとうげ シェルパが案内する登山街道/しぇるぱがあんないするとざんかいどう クマリが暮らす赤い煉瓦の館/くまりがくらすあかいれんがのやかた シャクナゲの花咲く尾根道/しゃくなげのはなさくおねみち
      `,
      27: `
        ブータン/ぶーたん ティンプー/てぃんぷー パロ/ぱろ プナカ/ぷなか トンサ/とんさ
        ブムタン/ぶむたん パブジカ谷/ぱぶじかだに エマダツィ/えまだつぃ スジャ/すじゃ チュルピ/ちゅるぴ
        赤米ごはん/あかごめごはん ダツェ/だつぇ ゾン建築/ぞんけんちく タンカ絵/たんかえ 断崖に建つタクツァン僧院/だんがいにたつたくつぁんそういん
        百八つの仏塔が立つドチュラ峠/ひゃくやっつのぶっとうがたつどちゅらとうげ 民族衣装ゴとキラの鮮やかな織り/みんぞくいしょうごときらのあざやかなおり 国民総幸福量を重んじる暮らし/こくみんそうこうふくりょうをおもんじるくらし 仮面舞踊が華やかなツェチュ祭/かめんぶようがはなやかなつぇちゅまつり オグロヅルが越冬する山間の湿地/おぐろづるがえっとうするやまあいのしっち
      `,
      28: `
        バングラデシュ/ばんぐらでしゅ ダッカ/だっか チッタゴン/ちったごん クルナ/くるな ラジシャヒ/らじしゃひ
        コックスバザール/こっくすばざーる パハルプール/ぱはるぷーる ラールバーグ城/らーるばーぐじょう ジャムナ川/じゃむながわ イリシュ/いりしゅ
        パンタバート/ぱんたばーと フチカ/ふちか カッチビリヤニ/かっちびりやに ノクシカタ/のくしかた スンダルバンスのマングローブ林/すんだるばんすのまんぐろーぶりん
        茶畑が丘陵を覆うシレット地方/ちゃばたけがきゅうりょうをおおうしれっとちほう モスク都市バゲルハットの歴史遺跡/もすくとしばげるはっとのれきしいせき 花柄に塗られたリキシャが走る街/はながらにぬられたりきしゃがはしるまち 雨季の水面をゆく木造の渡し舟/うきのすいめんをゆくもくぞうのわたしぶね 黄金の繊維ジュートの収穫風景/おうごんのせんいじゅーとのしゅうかくふうけい
      `,
      29: `
        スリランカ/すりらんか コロンボ/ころんぼ キャンディ/きゃんでぃ ゴール/ごーる アヌラーダプラ/あぬらーだぷら
        ポロンナルワ/ぽろんなるわ ヌワラエリヤ/ぬわらえりや ヤラ国立公園/やらこくりつこうえん ダンブッラ/だんぶっら セイロンティー/せいろんてぃー
        ホッパー/ほっぱー コットゥ/こっとぅ キリバット/きりばっと ペラヘラ祭/ぺらへらまつり 岩山の上に築かれたシーギリヤ/いわやまのうえにきずかれたしーぎりや
        仏歯寺に響く伝統の太鼓と笛/ぶっしじにひびくでんとうのたいことふえ 緑の茶畑を縫う高原列車/みどりのちゃばたけをぬうこうげんれっしゃ バワ建築が溶け込む熱帯の庭園/ばわけんちくがとけこむねったいのていえん 大仏塔ルワンウェリサーヤの白壁/だいぶっとうるわんうぇりさーやのしらかべ 海岸線を見守る一本足の釣り人/かいがんせんをみまもるいっぽんあしのつりびと
      `,
      30: `
        モルディブ/もるでぃぶ マレ/まれ アッドゥ環礁/あっどぅかんしょう フルマーレ/ふるまーれ アリ環礁/ありかんしょう
        バア環礁/ばあかんしょう マーフシ島/まーふしとう 水上コテージ/すいじょうこてーじ ドーニ船/どーにせん マスフニ/ますふに
        ガルディヤ/がるでぃや ディベヒ語/でぃべひご マンタレイ/まんたれい ラグーン/らぐーん 珊瑚礁が輪を描くインド洋の島々/さんごしょうがわをえがくいんどようのしまじま
        ジンベエザメが回遊する青い海/じんべえざめがかいゆうするあおいうみ 波打ち際で光る夜光虫の海岸/なみうちぎわでひかるやこうちゅうのかいがん ヤシの木陰に建つ白珊瑚のモスク/やしのこかげにたつしろさんごのもすく 空から眺めるエメラルドの珊瑚礁/そらからながめるえめらるどのさんごしょう 漁港に水揚げされる名産のカツオ/ぎょこうにみずあげされるめいさんのかつお
      `,
      31: `
        インド/いんど デリー/でりー ムンバイ/むんばい チェンナイ/ちぇんない アグラ/あぐら
        ジャイプル/じゃいぷる バラナシ/ばらなし コルカタ/こるかた ベンガルール/べんがるーる マサラドーサ/まさらどーさ
        パニプリ/ぱにぷり ダールマカニ/だーるまかに シタール/したーる ボリウッド/ぼりうっど 白い大理石が輝くタージマハル/しろいだいりせきがかがやくたーじまはる
        ガンジス川の沐浴と夕暮れの祈り/がんじすがわのもくよくとゆうぐれのいのり 紅砂岩の城壁がそびえる赤い城/べにさがんのじょうへきがそびえるあかいしろ 風の宮殿の細やかな格子窓/かぜのみやでんのこまやかなこうしまど アジャンター石窟寺院の壁画群/あじゃんたーせっくつじいんのへきがぐん 黄金寺院の水面に映る朝の灯り/おうごんじいんのみなもにうつるあさのあかり
      `,
      32: `
        ミャンマー/みゃんまー ヤンゴン/やんごん マンダレー/まんだれー バガン/ばがん ネピドー/ねぴどー
        カロー/かろー バゴー/ばごー カックー遺跡/かっくーいせき モヒンガー/もひんがー ラペトゥ/らぺとぅ
        シャンカウスエ/しゃんかうすえ ロンジー/ろんじー サウンガウ/さうんがう イラワジ川/いらわじがわ 朝霧に浮かぶ数千の仏塔群/あさぎりにうかぶすうせんのぶっとうぐん
        崖の縁で輝くチャイティーヨーの岩/がけのふちでかがやくちゃいてぃーよーのいわ 片足で櫂を操るインレー湖の漁師/かたあしでかいをあやつるいんれーこのりょうし 世界最長のチーク材ウベイン橋/せかいさいちょうのちーくざいうべいんきょう 黄金に輝くスウェダゴンパゴダ/おうごんにかがやくすうぇだごんぱごだ 頬に塗る芳香木の化粧タナカ/ほほにぬるほうこうぼくのけしょうたなか
      `,
      33: `
        タイ/たい バンコク/ばんこく チェンマイ/ちぇんまい アユタヤ/あゆたや プーケット/ぷーけっと
        スコータイ/すこーたい チェンライ/ちぇんらい クラビ/くらび ソムタム/そむたむ カオソーイ/かおそーい
        マッサマンカレー/まっさまんかれー ガパオライス/がぱおらいす トゥクトゥク/とぅくとぅく ムエタイ/むえたい チャオプラヤー川に輝く暁の寺/ちゃおぷらやーがわにかがやくあかつきのてら
        木の根に抱かれた仏頭の遺跡/きのねにだかれたぶっとうのいせき 夜空へ無数の灯籠が舞うコムローイ/よぞらへむすうのとうろうがまうこむろーい 水かけ祭りで賑わうソンクラーン/みずかけまつりでにぎわうそんくらーん 鮮やかな果物を載せた水上市場/あざやかなくだものをのせたすいじょういちば エメラルド仏を祀る王宮の寺院/えめらるどぶつをまつるおうきゅうのじいん
      `,
      34: `
        ラオス/らおす ビエンチャン/びえんちゃん ルアンパバーン/るあんぱばーん パクセー/ぱくせー バンビエン/ばんびえん
        サワンナケート/さわんなけーと ワットプー/わっとぷー タートルアン/たーとるあん シーパンドン/しーぱんどん カオニャオ/かおにゃお
        ラープ/らーぷ カオピアック/かおぴあっく プーシーの丘/ぷーしーのおか ボラベン高原/ぼらべんこうげん 早朝の托鉢に並ぶオレンジの僧衣/そうちょうのたくはつにならぶおれんじのそうい
        メコン川へ沈む黄金色の夕陽/めこんがわへしずむおうごんいろのゆうひ 謎の石壺が点在するジャール平原/なぞのいしつぼがてんざいするじゃーるへいげん フランス風の街並みと寺院の調和/ふらんすふうのまちなみとじいんのちょうわ 碧い段瀑が連なるクアンシーの滝/あおいだんばくがつらなるくあんしーのたき 竹笛ケーンの音色が流れる村の夜/たけぶえけーんのねいろがながれるむらのよる
      `,
      35: `
        カンボジア/かんぼじあ プノンペン/ぷのんぺん シエムリアプ/しえむりあぷ アンコールワット/あんこーるわっと バタンバン/ばたんばん
        シアヌークビル/しあぬーくびる クラティエ/くらてぃえ コンポンチャム/こんぽんちゃむ プレアヴィヒア/ぷれあゔぃひあ アモック/あもっく
        ロックラック/ろっくらっく バイチャ/ばいちゃ クロマー/くろまー アプサラ舞踊/あぷさらぶよう バイヨン寺院に刻まれた四面の石仏/ばいよんじいんにきざまれたしめんのせきぶつ
        巨大な榕樹が絡みつくタプローム/きょだいなようじゅがからみつくたぷろーむ トンレサップ湖に浮かぶ水上集落/とんれさっぷこにうかぶすいじょうしゅうらく 蓮池に映る五つの尖塔の影/はすいけにうつるいつつのせんとうのかげ 銀の床が敷き詰められた王宮寺院/ぎんのゆかがしきつめられたおうきゅうじいん 香り高いカンポット産黒胡椒/かおりだかいかんぽっとさんくろこしょう
      `,
      36: `
        ベトナム/べとなむ ハノイ/はのい フエ/ふえ ホーチミン/ほーちみん ダナン/だなん
        ホイアン/ほいあん サパ/さぱ ニャチャン/にゃちゃん ダラット/だらっと ブンチャー/ぶんちゃー
        バインミー/ばいんみー コムタム/こむたむ アオザイ/あおざい ノンラー/のんらー 石灰岩の奇岩が連なるハロン湾/せっかいがんのきがんがつらなるはろんわん
        ランタンの灯りが川面を染める旧市街/らんたんのあかりがかわもをそめるきゅうしがい 山の斜面に幾重にも広がる棚田/やまのしゃめんにいくえにもひろがるたなだ 卵黄のクリームを乗せたエッグコーヒー/らんおうのくりーむをのせたえっぐこーひー 水上の舞台で舞う伝統の人形/すいじょうのぶたいでまうでんとうのにんぎょう 小舟が行き交うデルタ地帯の早朝市/こぶねがいきかうでるたちたいのそうちょういち
      `,
      37: `
        マレーシア/まれーしあ クアラルンプール/くあらるんぷーる マラッカ/まらっか ペナン島/ぺなんとう コタキナバル/こたきなばる
        イポー/いぽー ランカウイ島/らんかういとう クチン/くちん ナシレマ/なしれま チャークイティオ/ちゃーくいてぃお
        バクテー/ばくてー ロティチャナイ/ろてぃちゃない ソンケット織/そんけっとおり ラフレシア/らふれしあ 夜空へそびえるペトロナスツインタワー/よぞらへそびえるぺとろなすついんたわー
        極彩の階段を登るバトゥ洞窟/ごくさいのかいだんをのぼるばとぅどうくつ パステル色のプラナカン建築/ぱすてるいろのぷらなかんけんちく 熱帯雨林に響くサイチョウの声/ねったいうりんにひびくさいちょうのこえ ジョージタウンの壁画巡りと屋台街/じょーじたうんのへきがめぐりとやたいがい 練乳紅茶を高く注ぐテタレ/れんにゅうこうちゃをたかくそそぐてたれ
      `,
      38: `
        シンガポール/しんがぽーる セントーサ島/せんとーさとう マリーナベイ/まりーなべい ブキティマ/ぶきてぃま オーチャード/おーちゃーど
        チャイナタウン/ちゃいなたうん リトルインディア/りとるいんでぃあ カトン/かとん ジュロン/じゅろん カヤトースト/かやとーすと
        ラクサ/らくさ チリクラブ/ちりくらぶ ホーカーズ/ほーかーず プラナカン文化/ぷらなかんぶんか 港のほとりで水を吐くマーライオン像/みなとのほとりでみずをはくまーらいおんぞう
        夜空に輝く巨大なスーパーツリー/よぞらにかがやくきょだいなすーぱーつりー 色とりどりの蘭が咲く植物園/いろとりどりのらんがさくしょくぶつえん アラブストリートの黄金のモスク/あらぶすとりーとのおうごんのもすく 天空プールが名物の三棟のホテル/てんくうぷーるがめいぶつのさんとうのほてる クラークキーの川沿いに灯る夜店/くらーくきーのかわぞいにともるよみせ
      `,
      39: `
        ブルネイ/ぶるねい バンダルスリブガワン/ばんだるすりぶがわん テンブロン/てんぶろん セリア/せりあ クアラブライト/くあらぶらいと
        ツトン/つとん ムアラ/むあら ジュルドン/じゅるどん カンポンアイル/かんぽんあいる アンブヤット/あんぶやっと
        カトパット/かとぱっと ナシカトック/なしかとっく サゴヤシ/さごやし テングザル/てんぐざる 水面に建つ木造の高床住居/すいめんにたつもくぞうのたかゆかじゅうきょ
        黄金の丸屋根がそびえるオマールアリ寺院/おうごんのまるやねがそびえるおまーるありじいん 吊り橋から眺める原生林の樹冠/つりばしからながめるげんせいりんのじゅかん 水上タクシーのボートが行き交う河口/すいじょうたくしーのぼーとがいきかうかこう 海岸沿いに並ぶ原油採掘のやぐら/かいがんぞいにならぶげんゆさいくつのやぐら 王家の威容を誇るイスタナヌルルイマン/おうけのいようをほこるいすたなぬるるいまん
      `,
      40: `
        フィリピン/ふぃりぴん マニラ/まにら セブ/せぶ ダバオ/だばお バギオ/ばぎお
        ボラカイ島/ぼらかいとう パラワン島/ぱらわんとう イロイロ/いろいろ アドボ/あどぼ シニガン/しにがん
        ハロハロ/はろはろ レチョン/れちょん ジープニー/じーぷにー バンカーボート/ばんかーぼーと 石垣を積み上げたバナウェの階段田/いしがきをつみあげたばなうぇのかいだんだ
        石造りの城壁が残るイントラムロス/いしづくりのじょうへきがのこるいんとらむろす ボホール島の丸いチョコレートヒルズ/ぼほーるとうのまるいちょこれーとひるず 石灰岩の洞窟を流れる地下川/せっかいがんのどうくつをながれるちかがわ 馬車が通る石畳の街ビガン/ばしゃがとおるいしだたみのまちびがん 青い海を囲むエルニドの奇岩/あおいうみをかこむえるにどのきがん
      `,
      41: `
        東ティモール/ひがしてぃもーる ディリ/でぃり バウカウ/ばうかう アタウロ島/あたうろとう マウビシ/まうびし
        ロスパロス/ろすぱろす ジャコ島/じゃことう オエクシ/おえくし テトゥン語/てとぅんご エルメラ/えるめら
        イカンサボコ/いかんさぼこ バタールダアン/ばたーるだあん トゥキル/とぅきる リキサ/りきさ 岬の頂に立つクリストレイ像/みさきのいただきにたつくりすとれいぞう
        尖塔屋根がそびえる聖なる家/せんとうやねがそびえるせいなるいえ 高地の森で育つ有機栽培コーヒー/こうちのもりでそだつゆうきさいばいこーひー 幾何学模様を織り込む伝統布タイス/きかがくもようをおりこむでんとうぬのたいす ジュゴンが泳ぐ海峡の珊瑚礁/じゅごんがおよぐかいきょうのさんごしょう 最高峰ラメラウの雲海から昇る朝日/さいこうほうらめらうのうんかいからのぼるあさひ
      `,
      42: `
        インドネシア/いんどねしあ ジャカルタ/じゃかるた バリ島/ばりとう ジャワ島/じゃわとう ジョグジャカルタ/じょぐじゃかるた
        バンドン/ばんどん スラバヤ/すらばや コモド島/こもどとう ナシゴレン/なしごれん サテ/さて
        ルンダン/るんだん ガドガド/がどがど ガムラン/がむらん ケチャック/けちゃっく 密林にそびえるボロブドゥール/みつりんにそびえるぼろぶどぅーる
        火山群が朝日を浴びて浮かぶブロモ山/かざんぐんがあさひをあびてうかぶぶろもさん 革人形の影絵芝居ワヤンクリ/かわにんぎょうのかげえしばいわやんくり 緑の階段田が広がるウブドの谷/みどりのかいだんだがひろがるうぶどのたに 古代のヒンドゥー寺院群プランバナン/こだいのひんどぅーじいんぐんぷらんばなん 神秘の青い炎が揺らめくイジェン火口/しんぴのあおいほのおがゆらめくいじぇんかこう
      `,
      43: `
        モンゴル/もんごる ウランバートル/うらんばーとる ゴビ砂漠/ごびさばく カラコルム/からこるむ テレルジ/てれるじ
        オルホン渓谷/おるほんけいこく ホーショール/ほーしょーる ボーズ/ぼーず ツォイバン/つぉいばん ナーダム祭/なーだむまつり
        ホーミー/ほーみー ダルハン/だるはん スーテーツァイ/すーてーつぁい カシミヤ/かしみや 大草原に点在する白い住居ゲル/だいそうげんにてんざいするしろいじゅうきょげる
        馬頭琴の弦が奏でる草原の調べ/ばとうきんのげんがかなでるそうげんのしらべ 青い真珠と呼ばれる透明なフブスグル湖/あおいしんじゅとよばれるとうめいなふぶすぐるこ 巨大な騎馬像が立つツォンジン/きょだいなきばぞうがたつつぉんじん 歌うように砂が鳴るホンゴルの大砂丘/うたうようにすながなるほんごるのだいさきゅう 馬乳酒アイラグを酌み交わす夏の宴/ばにゅうしゅあいらぐをくみかわすなつのうたげ
      `,
      44: `
        北朝鮮/きたちょうせん 平壌/ぴょんやん 開城/けそん 元山/うぉんさん 南浦/なんぽ
        清津/ちょんじん 新義州/しんいじゅ 咸興/はむふん 大同江/だいどうこう 鴨緑江/おうりょくこう
        七宝山/ちるぼさん 妙香山/みょひゃんさん 高麗博物館/こうらいはくぶつかん チョンリマ像/ちょんりまぞう 白頭山の頂に広がる天池/ぺくとぅさんのいただきにひろがるてんち
        奇岩の峰々が連なる金剛山/きがんのみねみねがつらなるくむがんさん 街の中心にそびえる主体思想塔/まちのちゅうしんにそびえるしゅちぇしそうとう 高麗の面影を残す善竹橋/こうらいのおもかげをのこすせんちくきょう 真鍮の食器で味わう伝統膳/しんちゅうのしょっきであじわうでんとうぜん シャンデリアが照らす大深度の地下鉄/しゃんでりあがてらすだいしんどのちかてつ
      `,
      45: `
        韓国/かんこく ソウル/そうる 釜山/ぷさん 済州島/ちぇじゅとう 仁川/いんちょん
        慶州/きょんじゅ 大邱/てぐ 光州/くわんじゅ 全州/ちょんじゅ ビビンバ/びびんば
        サムギョプサル/さむぎょぷさる トッポッキ/とっぽっき チマチョゴリ/ちまちょごり ハングル/はんぐる 北漢山を背に建つ王宮景福宮/ぷっかんさんをせにたつおうきゅうきょんぼっくん
        伝統家屋ハノクが集まる北村/でんとうかおくはのくがあつまるぷっちょん 新羅の美を伝える古刹仏国寺/しらぎのびをつたえるこさつぷるぐくさ 漢江の川辺に映る首都の夜景/はんがんのかわべにうつるしゅとのやけい 城壁と楼閣が連なる水原華城/じょうへきとろうかくがつらなるすうぉんふぁそん 火口湖を山頂に抱くハルラ山/かこうこをさんちょうにいだくはるらさん
      `,
      46: `
        中国/ちゅうごく 北京/ぺきん 上海/しゃんはい 西安/せいあん 成都/せいと
        杭州/こうしゅう 重慶/じゅうけい 蘇州/そしゅう 張家界/ちょうかかい 麻婆豆腐/まーぼーどうふ
        小籠包/しょうろんぽう 担々麺/たんたんめん 二胡/にこ 京劇/きょうげき 尾根づたいに連なる万里の長城/おねづたいにつらなるばんりのちょうじょう
        地下宮殿を守る数千体の兵馬俑/ちかきゅうでんをまもるすうせんたいのへいばよう 朱色の宮殿がそびえる紫禁城/しゅいろのきゅうでんがそびえるしきんじょう 水墨画のように霞む桂林の山々/すいぼくがのようにかすむけいりんのやまやま 白黒のジャイアントパンダが暮らす竹林/しろくろのじゃいあんとぱんだがくらすちくりん 砂漠の崖に刻まれた莫高窟/さばくのがけにきざまれたばっこうくつ
      `,
    },
    africa: {
      1: `
        エジプト/えじぷと カイロ/かいろ ギザ/ぎざ ルクソール/るくそーる アスワン/あすわん
        ナイル川/ないるがわ ピラミッド/ぴらみっど スフィンクス/すふぃんくす 王家の谷/おうけのたに パピルス/ぱぴるす
        コシャリ/こしゃり ファラオ/ふぁらお カルナック神殿/かるなっくしんでん スエズ運河/すえずうんが ギザの砂漠にそびえる三大ピラミッド/ぎざのさばくにそびえるさんだいぴらみっど
        ナイルを滑る白い三角帆船ファルーカ/ないるをすべるしろいさんかくはんせんふぁるーか 岩山をくり抜いたアブシンベル神殿/いわやまをくりぬいたあぶしんべるしんでん ツタンカーメンの黄金のマスク/つたんかーめんのおうごんのますく 豆と麺をトマトで絡めたコシャリ/まめとめんをとまとでからめたこしゃり ヒエログリフを刻む古代の石柱/ひえろぐりふをきざむこだいのせきちゅう
      `,
      2: `
        アルジェリア/あるじぇりあ アルジェ/あるじぇ オラン/おらん コンスタンティーヌ/こんすたんてぃーぬ サハラ砂漠/さはらさばく
        アトラス山脈/あとらすさんみゃく ガルダイア/がるだいあ ティパサ/てぃぱさ カスバ/かすば ライ音楽/らいおんがく
        タマンラセット/たまんらせっと ジェミラ遺跡/じぇみらいせき ティムガッド/てぃむがっど ケスラ/けすら 古代の岩絵が残るタッシリナジェール/こだいのいわえがのこるたっしりなじぇーる
        白い階段が続くアルジェのカスバ/しろいかいだんがつづくあるじぇのかすば 深い峡谷をまたぐシディムシド橋/ふかいきょうこくをまたぐしでぃむしどばし ムザブの谷に建つ日干しレンガの家/むざぶのたににたつひぼしれんがのいえ 黄金の大砂丘が連なるグランエルグ/おうごんのだいさきゅうがつらなるぐらんえるぐ 港オランに響く情熱のライ音楽/みなとおらんにひびくじょうねつのらいおんがく
      `,
      3: `
        リビア/りびあ トリポリ/とりぽり ベンガジ/べんがじ ミスラタ/みすらた ガダミス/がだみす
        サブラタ/さぶらた キュレネ/きゅれね レプティスマグナ/れぷてぃすまぐな ウバリ砂漠/うばりさばく バズィーン/ばずぃーん
        シャクシュカ/しゃくしゅか ナツメヤシ/なつめやし シドラ湾/しどらわん ガート/がーと 砂漠の真珠と呼ばれる白いガダミス/さばくのしんじゅとよばれるしろいがだみす
        海に並ぶレプティスマグナの列柱/うみにならぶれぷてぃすまぐなのれっちゅう 砂丘の谷間に青く澄むウバリの塩湖/さきゅうのたにまにあおくすむうばりのえんこ 赤い砂岩に壁画が残るアカクス/あかいさがんにへきががのこるあかくす 海辺に立つサブラタの古代劇場/うみべにたつさぶらたのこだいげきじょう 緑の丘に神殿跡が眠るキュレネ/みどりのおかにしんでんあとがねむるきゅれね
      `,
      4: `
        西サハラ/にしさはら エルアイウン/えるあいうん ダフラ/だふら スマラ/すまら ブジュドゥール/ぶじゅどぅーる
        ダフラ湾/だふらわん リオデオロ/りおでおろ ハイマ/はいま メルハファ/めるはふぁ アタイ/あたい
        ワジ/わじ ブジュドゥール灯台/ぶじゅどぅーるとうだい ラクダ乳/らくだにゅう サハラウィ/さはらうぃ 海と砂丘が溶け合うダフラの半島/うみとさきゅうがとけあうだふらのはんとう
        強風を受けて帆が舞うラグーンの海面/きょうふうをうけてほがまうらぐーんのかいめん 天幕ハイマで泡立てて注ぐ甘い茶/てんまくはいまであわだててそそぐあまいちゃ 鮮やかな布メルハファが揺れる街/あざやかなぬのめるはふぁがゆれるまち 乾いた川筋サギエトエルハムラの街/かわいたかわすじさぎえとえるはむらのまち 満天の星の下で歌う遊牧民の詩/まんてんのほしのしたでうたうゆうぼくみんのし
      `,
      5: `
        スーダン/すーだん ハルツーム/はるつーむ オムドゥルマン/おむどぅるまん ポートスーダン/ぽーとすーだん 白ナイル/しろないる
        青ナイル/あおないる メロエ/めろえ ヌビア遺跡/ぬびあいせき ゲベルバルカル/げべるばるかる カルマ遺跡/かるまいせき
        カッサラ/かっさら カルカデ/かるかで キスラ/きすら ドンゴラ/どんごら 白ナイルと青ナイルが出会う合流点/しろないるとあおないるがであうごうりゅうてん
        赤い砂丘に並ぶメロエのピラミッド/あかいさきゅうにならぶめろえのぴらみっど 聖山ゲベルバルカルの麓の神殿/せいざんげべるばるかるのふもとのしんでん 泥レンガの巨塔がそびえる古代カルマ/どろれんがのきょとうがそびえるこだいかるま 夕暮れの墓地に響くスーフィの祈りの舞/ゆうぐれのぼちにひびくすーふぃのいのりのまい サンガネーブ環礁の透明な海と灯台/さんがねーぶかんしょうのとうめいなうみととうだい
      `,
      6: `
        チュニジア/ちゅにじあ チュニス/ちゅにす カルタゴ/かるたご スース/すーす シディブサイド/しでぃぶさいど
        ケロアン/けろあん マトマタ/まとまた ジェルバ島/じぇるばとう ドゥッガ遺跡/どぅっがいせき ブリック/ぶりっく
        ハリッサ/はりっさ トズール/とずーる エルジェム/えるじぇむ シェシア帽/しぇしあぼう 白壁と青い扉の街シディブサイド/しろかべとあおいとびらのまちしでぃぶさいど
        古代の石造りエルジェム円形闘技場/こだいのいしづくりえるじぇむえんけいとうぎじょう 地面を丸く掘ったマトマタの地下住居/じめんをまるくほったまとまたのちかじゅうきょ 半熟卵を包んで揚げるブリック/はんじゅくたまごをつつんであげるぶりっく 港湾都市カルタゴの古代遺跡と海/こうわんとしかるたごのこだいいせきとうみ 聖都ケロアンの大モスクと日時計/せいとけろあんのだいもすくとひどけい
      `,
      7: `
        モロッコ/もろっこ ラバト/らばと マラケシュ/まらけしゅ フェズ/ふぇず カサブランカ/かさぶらんか
        シェフシャウエン/しぇふしゃうえん エッサウィラ/えっさうぃら トドラ渓谷/とどらけいこく アイットベンハッドゥ/あいっとべんはっどぅ タジン鍋/たじんなべ
        クスクス/くすくす ミントティー/みんとてぃー バブーシュ/ばぶーしゅ アルガンオイル/あるがんおいる 青い壁の路地が続く山あいのシャウエン/あおいかべのろじがつづくやまあいのしゃうえん
        日干しレンガの要塞村アイットベンハッドゥ/ひぼしれんがのようさいむらあいっとべんはっどぅ 円錐の蓋で蒸し上げるタジン鍋/えんすいのふたでむしあげるたじんなべ 屋台が賑わうジャマエルフナ広場/やたいがにぎわうじゃまえるふなひろば 染料の桶が並ぶフェズの革なめし場/せんりょうのおけがならぶふぇずのかわなめしば モザイクタイルが輝くゼリージュの噴水/もざいくたいるがかがやくぜりーじゅのふんすい
      `,
      8: `
        ベナン/べなん ポルトノボ/ぽるとのぼ コトヌー/ことぬー アボメイ/あぼめい ウィダー/うぃだー
        ガンヴィエ/がんゔぃえ ギニア湾/ぎにあわん タタソンバ/たたそんば ペンジャリ公園/ぺんじゃりこうえん ゾンゴの滝/ぞんごのたき
        アミウォ/あみうぉ ワガシ/わがし ゲレデ仮面/げれでかめん ノクエ湖/のくえこ 竹の高床が湖に並ぶガンヴィエ/たけのたかゆかがみずうみにならぶがんゔぃえ
        浮き彫りが残るアボメイの王宮壁/うきぼりがのこるあぼめいのおうきゅうかべ 大西洋へ続くウィダーの帰らざる門/たいせいようへつづくうぃだーのかえらざるもん 泥の塔が連なる家のタタソンバ/どろのとうがつらなるいえのたたそんば 赤いトマトで練り上げるアミウォ/あかいとまとでねりあげるあみうぉ 木彫の面を付けて舞うゲレデ祭り/もくちょうのめんをつけてまうげれでまつり
      `,
      9: `
        ブルキナファソ/ぶるきなふぁそ ワガドゥグー/わがどぅぐー ボボディウラッソ/ぼぼでぃうらっそ バンフォラ/ばんふぉら ロロペニ遺跡/ろろぺにいせき
        ティエベレ/てぃえべれ シンドゥの奇岩/しんどぅのきがん カルフィゲラの滝/かるふぃげらのたき シアバター/しあばたー バラフォン/ばらふぉん
        ファソダンファニ/ふぁそだんふぁに テングルラ湖/てんぐるらこ ボボの大モスク/ぼぼのだいもすく ラオンゴ彫刻/らおんごちょうこく 幾何学の壁画が飾るティエベレ村/きかがくのへきががかざるてぃえべれむら
        ひょうたんが響く木琴バラフォン/ひょうたんがひびくもっきんばらふぉん 木の梁が突き出る泥のグランモスク/きのはりがつきでるどろのぐらんもすく 砂岩の塔がそびえるシンドゥの奇岩/さがんのとうがそびえるしんどぅのきがん 映画祭が開かれる都ワガドゥグー/えいがさいがひらかれるみやこわがどぅぐー シアの実から搾る森の恵みシアバター/しあのみからしぼるもりのめぐみしあばたー
      `,
      10: `
        コートジボワール/こーとじぼわーる ヤムスクロ/やむすくろ アビジャン/あびじゃん グランバッサム/ぐらんばっさむ コルホゴ/こるほご
        ブアケ/ぶあけ タイ国立公園/たいこくりつこうえん コモエ公園/こもえこうえん カカオ/かかお バウレの仮面/ばうれのかめん
        アチェケ/あちぇけ アロコ/あろこ ケジュヌ/けじゅぬ ザウリ舞踊/ざうりぶよう 森に実る世界一のカカオ豆/もりにみのるせかいいちのかかおまめ
        平和の聖母大聖堂が立つヤムスクロ/へいわのせいぼだいせいどうがたつやむすくろ 古い洋館が残るグランバッサム/ふるいようかんがのこるぐらんばっさむ 摩天楼がラグーンに映える商都アビジャン/まてんろうがらぐーんにはえるしょうとあびじゃん 動物を描く泥染めのコルホゴ布/どうぶつをえがくどろぞめのこるほごぬの キャッサバを蒸して作るアチェケ/きゃっさばをむしてつくるあちぇけ
      `,
      11: `
        カーボベルデ/かーぼべるで プライア/ぷらいあ ミンデロ/みんでろ シダーデヴェーリャ/しだーでゔぇーりゃ フォゴ島/ふぉごとう
        サル島/さるとう ボアビスタ島/ぼあびすたとう サントアンタン島/さんとあんたんとう サンヴィセンテ島/さんゔぃせんてとう カチューパ/かちゅーぱ
        モルナ/もるな グロゲ/ぐろげ ペドラデルーメ/ぺどらでるーめ ピコドフォゴ/ぴこどふぉご ミンデロの夜に響く哀愁のモルナ/みんでろのよるにひびくあいしゅうのもるな
        火口に白い塩が輝くペドラデルーメ/かこうにしろいしおがかがやくぺどらでるーめ 黒い溶岩の斜面に実るフォゴの葡萄/くろいようがんのしゃめんにみのるふぉごのぶどう 豆とトウモロコシを煮込むカチューパ/まめととうもろこしをにこむかちゅーぱ 石畳が残る古都シダーデヴェーリャ/いしだたみがのこることしだーでゔぇーりゃ 険しい山と緑が続くサントアンタン/けわしいやまとみどりがつづくさんとあんたん
      `,
      12: `
        ガーナ/がーな アクラ/あくら クマシ/くまし ケープコースト/けーぷこーすと エルミナ城/えるみなじょう
        ヴォルタ湖/ゔぉるたこ ケンテ織/けんており バンクー/ばんくー ワチェ/わちぇ レッドレッド/れっどれっど
        カクム国立公園/かくむこくりつこうえん アディンクラ/あでぃんくら ララバンガ/ららばんが タマレ/たまれ 極彩色の糸で織る伝統のケンテ織/ごくさいしきのいとでおるでんとうのけんており
        波打ち際に建つ白亜のエルミナ城/なみうちぎわにたつはくあのえるみなじょう 雨林の樹冠を渡るカクムの吊り橋/うりんのじゅかんをわたるかくむのつりばし 白い泥壁が際立つララバンガモスク/しろいどろかべがきわだつららばんがもすく 広大な水をたたえるヴォルタ湖/こうだいなみずをたたえるゔぉるたこ 焼き魚と味わう発酵生地バンクー/やきざかなとあじわうはっこうきじばんくー
      `,
      13: `
        ギニア/ぎにあ コナクリ/こなくり カンカン/かんかん キンディア/きんでぃあ ンゼレコレ/んぜれこれ
        フータジャロン/ふーたじゃろん ニンバ山/にんばさん ロス諸島/ろすしょとう ジャンベ/じゃんべ フォニオ/ふぉにお
        キッシ石像/きっしせきぞう ソソバラ/そそばら レピ/れぴ ラベ/らべ 大河の源流を抱くフータジャロン/たいがのげんりゅうをだくふーたじゃろん
        雲霧林の尾根が連なるニンバ山/うんむりんのおねがつらなるにんばさん ヤギ皮が力強く響く太鼓ジャンベ/やぎかわがちからづよくひびくたいこじゃんべ 聖なる木琴ソソバラを伝える村/せいなるもっきんそそばらをつたえるむら 藍染めの布レピが並ぶ高地の市場/あいぞめのぬのれぴがならぶこうちのいちば ヤシの島々が浮かぶ港都コナクリ/やしのしまじまがうかぶこうとこなくり
      `,
      14: `
        ガンビア/がんびあ バンジュール/ばんじゅーる セレクンダ/せれくんだ バカウ/ばかう ガンビア川/がんびあがわ
        クンタキンテ島/くんたきんてとう ワスの列石/わすのれっせき コラ/こら ドモダ/どもだ ベナチン/べなちん
        ヤッサ/やっさ タンジ漁村/たんじぎょそん アルブレダ/あるぶれだ カチュカリー/かちゅかりー 大西洋へ蛇行して注ぐガンビア川/たいせいようへだこうしてそそぐがんびあがわ
        二十一弦が川辺に響くコラの演奏/にじゅういちげんがかわべにひびくこらのえんそう 香ばしいピーナッツの旨みが溶けるドモダ/こうばしいぴーなっつのうまみがとけるどもだ 歴史を今に伝えるクンタキンテ島/れきしをいまにつたえるくんたきんてとう 巨石が輪を描くワスの環状列石/きょせきがわをえがくわすのかんじょうれっせき 木造漁船が戻るタンジの夕暮れ/もくぞうぎょせんがもどるたんじのゆうぐれ
      `,
      15: `
        ギニアビサウ/ぎにあびさう ビサウ/びさう ビジャゴ諸島/びじゃごしょとう バファタ/ばふぁた カシェウ/かしぇう
        ボラマ/ぼらま オランゴ島/おらんごとう ブバケ島/ぶばけとう ジェバ川/じぇばがわ カシューナッツ/かしゅーなっつ
        カジュワイン/かじゅわいん カルドデマンカラ/かるどでまんから カンタニェス森/かんたにぇすもり ゴンベ/ごんべ 聖なる島々が連なるビジャゴ諸島/せいなるしまじまがつらなるびじゃごしょとう
        塩水の干潟をカバが泳ぐオランゴ島/えんすいのひがたをかばがおよぐおらんごとう 甘い果実も実るカシューナッツの林/あまいかじつもみのるかしゅーなっつのはやし マングローブの入り江に佇む古都ボラマ/まんぐろーぶのいりえにたたずむことぼらま ヤシの葉が潮風に揺れるブバケの浜/やしのはがしおかぜにゆれるぶばけのはま ヤシ油で魚を煮込む港のシチュー/やしゆでさかなをにこむみなとのしちゅー
      `,
      16: `
        リベリア/りべりあ モンロビア/もんろびあ ブキャナン/ぶきゃなん ロバーツポート/ろばーつぽーと ハーパー/はーぱー
        プロビデンス島/ぷろびでんすとう サポ国立公園/さぽこくりつこうえん ピソー湖/ぴそーこ セントポール川/せんとぽーるがわ パームバター/ぱーむばたー
        リベリカ種/りべりかしゅ カッサバの葉/かっさばのは ダン族の仮面/だんぞくのかめん メズラード岬/めずらーどみさき 外洋の大きな波が寄せるロバーツポート/がいようのおおきななみがよせるろばーつぽーと
        建国の歴史を刻むプロビデンス島/けんこくのれきしをきざむぷろびでんすとう 原生林が広がるサポ国立公園/げんせいりんがひろがるさぽこくりつこうえん ヤシの実を煮込む濃厚パームバター/やしのみをにこむのうこうぱーむばたー 森で育つ香り高いリベリカ珈琲/もりでそだつかおりたかいりべりかこーひー 汽水湖のほとりに漁村が並ぶピソー湖/きすいこのほとりにぎょそんがならぶぴそーこ
      `,
      17: `
        マリ/まり バマコ/ばまこ トンブクトゥ/とんぶくとぅ ジェンネ/じぇんね ガオの古都/がおのこと
        モプティ/もぷてぃ セグー/せぐー ドゴン族の仮面/どごんぞくのかめん アスキアの墓/あすきあのはか ボゴラン/ぼごらん
        ンゴニ/んごに チゲ/ちげ サヘル/さへる タウデニの岩塩/たうでにのがんえん 毎年塗り替えるジェンネの泥モスク/まいとしぬりかえるじぇんねのどろもすく
        断崖に村が連なるバンディアガラ/だんがいにむらがつらなるばんでぃあがら 砂漠に栄えた学都トンブクトゥ/さばくにさかえたがくととんぶくとぅ ニジェール川が作る内陸デルタ/にじぇーるがわがつくるないりくでるた 泥で幾何学模様を染めるボゴラン/どろできかがくもようをそめるぼごらん ラクダの隊商が運ぶサハラの岩塩/らくだのたいしょうがはこぶさはらのがんえん
      `,
      18: `
        モーリタニア/もーりたにあ ヌアクショット/ぬあくしょっと アタール/あたーる シンゲッティ/しんげってぃ ウアダン/うあだん
        ヌアディブ/ぬあでぃぶ ティシット/てぃしっと リシャット構造/りしゃっとこうぞう バンダルガン/ばんだるがん アドラール高原/あどらーるこうげん
        ズエラット/ずえらっと メシュイ/めしゅい ズリグ/ずりぐ サハラの目/さはらのめ 大地に浮かぶ巨大なリシャット構造/だいちにうかぶきょだいなりしゃっとこうぞう
        砂に埋もれゆく古都シンゲッティの写本庫/すなにうもれゆくことしんげってぃのしゃほんこ 鉄鉱石を積む砂漠の長い列車/てっこうせきをつむさばくのながいれっしゃ 干潟に渡り鳥が集うバンダルガン/ひがたにわたりどりがつどうばんだるがん 赤い谷間にヤシが茂るアドラール/あかいたにまにやしがしげるあどらーる 彩りの木造船が出るヌアクショット/いろどりのもくぞうせんがでるぬあくしょっと
      `,
      19: `
        ニジェール/にじぇーる ニアメ/にあめ アガデス/あがです ザンデール/ざんでーる マラディ/まらでぃ
        ニジェール川/にじぇーるがわ アイール山地/あいーるさんち テネレ砂漠/てねれさばく キリシ/きりし ダンブ/だんぶ
        トウジンビエ/とうじんびえ アガデス十字/あがですじゅうじ ゲレウォル祭/げれうぉるさい 青いターバン/あおいたーばん 塩を運ぶビルマのラクダ隊商/しおをはこぶびるまのらくだたいしょう
        大河に小舟ピローグが浮かぶ夕暮れ/たいがにこぶねぴろーぐがうかぶゆうぐれ 奇岩と岩絵が眠る自然保護区/きがんといわえがねむるしぜんほごく 泥塗りの尖塔が立つ古いモスク/どろぬりのせんとうがたつふるいもすく モリンガの葉と穀物を蒸した料理/もりんがのはとこくもつをむしたりょうり キリンが木立を歩むクルエの丘/きりんがこだちをあゆむくるえのおか
      `,
      20: `
        セネガル/せねがる ダカール/だかーる ゴレ島/ごれとう バオバブ/ばおばぶ ラックローズ/らっくろーず
        チェブジェン/ちぇぶじぇん サンルイ/さんるい ヤッサプレ/やっさぷれ マフェ/まふぇ アタヤ/あたや
        サバール太鼓/さばーるたいこ テランガの心/てらんがのこころ ジュッジ鳥類保護区/じゅっじちょうるいほごく サルームデルタ/さるーむでるた 桃色に輝く大西洋の塩湖/ももいろにかがやくたいせいようのえんこ
        貝殻が道を覆うファディウト島/かいがらがみちをおおうふぁでぃうととう 古い洋館が並ぶサンルイの街/ふるいようかんがならぶさんるいのまち 魚と野菜を炊き込んだ紅いご飯/さかなとやさいをたきこんだあかいごはん 三杯の緑茶を注ぐアタヤの宴/さんばいのりょくちゃをそそぐあたやのうたげ 巨木の枝が夕空に映える草原/きょぼくのえだがゆうぞらにはえるそうげん
      `,
      21: `
        シエラレオネ/しえられおね フリータウン/ふりーたうん ケネマ/けねま マケニ/まけに バンス島/ばんすとう
        ティーワイ島/てぃーわいとう ロマ山地/ろまさんち ビントゥマニ山/びんとぅまにさん コットンツリー/こっとんつりー ガラ染め/がらぞめ
        プラサス/ぷらさす クレインクレイン/くれいんくれいん 木琴バランジェ/もっきんばらんじぇ ダイヤモンド鉱山/だいやもんどこうざん 緑の峰が迫る獅子の港町/みどりのみねがせまるししのみなとまち
        大河に浮かぶ野生のティーワイ島/たいがにうかぶやせいのてぃーわいとう 森の類人猿を守るタクガマ保護区/もりのるいじんえんをまもるたくがまほごく 藍で鮮やかに布を染めるガラ絞り/あいであざやかにぬのをそめるがらしぼり ヤシ油でキャッサバ葉を煮込む味/やしあぶらできゃっさばはをにこむあじ 白い砂浜が続く半島の青い入江/しろいすなはまがつづくはんとうのあおいいりえ
      `,
      22: `
        トーゴ/とーご ロメ/ろめ カラ/から ソコデ/そこで パリメ/ぱりめ
        アタクパメ/あたくぱめ クタマク/くたまく タキエンタ/たきえんた アグ山/あぐさん トーゴ湖/とーごこ
        モノ川/ものがわ ナナベンズ/ななべんず エヴァラ祭り/えゔぁらまつり ヤシの実スープ/やしのみすーぷ 泥の塔型住居が並ぶクタマク/どろのとうがたじゅうきょがならぶくたまく
        色鮮やかな布が集まるロメの大市場/いろあざやかなぬのがあつまるろめのおおいちば 山間の畑で香り立つ珈琲の木/やまあいのはたけでかおりたつこーひーのき ココヤシが揺れるトゴヴィルの岸辺/ここやしがゆれるとごゔぃるのきしべ 伝統の相撲エヴァラで沸く夏のカラ/でんとうのすもうえゔぁらでわくなつのから 森の岩肌を落ちるウォメの滝/もりのいわはだをおちるうぉめのたき
      `,
      23: `
        ナイジェリア/ないじぇりあ アブジャ/あぶじゃ ラゴス/らごす カノ/かの イバダン/いばだん
        ズマラロック/ずまらろっく ヨルバ文化/よるばぶんか ジョロフライス/じょろふらいす スヤ/すや エグシスープ/えぐしすーぷ
        ノリウッド/のりうっど アフロビート/あふろびーと ベニン青銅器/べにんせいどうき アディレ染め/あでぃれぞめ 森の彫像が並ぶオスンの聖林/もりのちょうぞうがならぶおすんのせいりん
        古都カノで馬隊が駆ける祝祭/ことかのでばたいがかけるしゅくさい スパイス香る炭火焼き屋台のスヤ/すぱいすかおるすみびやきやたいのすや 鼓を脇に言葉を伝える太鼓/つづみをわきにことばをつたえるたいこ 活気が溢れる水上の都市ラゴス/かっきがあふれるすいじょうのとしらごす ノク文化が遺した素焼きの彫像/のくぶんかがのこしたすやきのちょうぞう
      `,
      24: `
        アンゴラ/あんごら ルアンダ/るあんだ ベンゲラ/べんげら ルバンゴ/るばんご ウアンボ/うあんぼ
        ムバザコンゴ/むばざこんご カランドゥラの滝/からんどぅらのたき クワンザ川/くわんざがわ フンジ/ふんじ モアンバ/もあんば
        ムフェテ/むふぇて センバ/せんば キゾンバ/きぞんば サンミゲル要塞/さんみげるようさい 霧が舞う壮大なカランドゥラの滝/きりがまうそうだいなからんどぅらのたき
        断崖の九十九折が続くセラダレバ/だんがいのつづらおりがつづくせらだれば 赤褐色の大岩がそびえる奇岩群/せきかっしょくのおおいわがそびえるきがんぐん ヤシ油で鶏肉を煮込むモアンバ/やしあぶらでとりにくをにこむもあんば 三日月の湾に沿うヤシ並木の海辺/みかづきのわんにそうやしなみきのうみべ 高原の端から千メートルの絶壁/こうげんのはしからせんめーとるのぜっぺき
      `,
      25: `
        中央アフリカ共和国/ちゅうおうあふりかきょうわこく バンギ/ばんぎ ブアール/ぶあーる ベルベラティ/べるべらてぃ バンバリ/ばんばり
        ウバンギ川/うばんぎがわ ボアリの滝/ぼありのたき ザンガンドキ/ざんがんどき ゴゾ/ごぞ マボンケ/まぼんけ
        ココの葉煮込み/ここのはにこみ クンディ竪琴/くんでぃたてごと ブアールの巨石/ぶあーるのきょせき アカの多声合唱/あかのたせいがっしょう 森の湿地ザンガバイに集う森の象/もりのしっちざんがばいにつどうもりのぞう
        川魚を葉で包んで蒸し焼きにする/かわざかなをはでつつんでむしやきにする 蝶の羽を並べて描くバンギの細工/ちょうのはねをならべてえがくばんぎのさいく 段差を水煙で覆うボアリの滝/だんさをみずけむりでおおうぼありのたき 森の民アカが響かせる多声合唱/もりのたみあかがひびかせるたせいがっしょう 大河の流れに浮かぶ丸木舟/たいがのながれにうかぶまるきぶね
      `,
      26: `
        カメルーン/かめるーん ヤウンデ/やうんで ドゥアラ/どぅあら ガルア/がるあ バフーサム/ばふーさむ
        リンベ/りんべ カメルーン山/かめるーんさん ジャー動物保護区/じゃーどうぶつほごく ロベの滝/ろべのたき ンドレ/んどれ
        プーレディジェ/ぷーれでぃじぇ コキ豆蒸し/こきまめむし マコッサ/まこっさ バムン文字/ばむんもじ 大西洋へ直接落ちるロベの滝/たいせいようへちょくせつおちるろべのたき
        雲を貫く活火山のカメルーン山/くもをつらぬくかっかざんのかめるーんさん 青菜とピーナッツで煮込むンドレ/あおなとぴーなっつでにこむんどれ 揚げバナナと鶏肉のプーレディジェ/あげばななととりにくのぷーれでぃじぇ 火山岩の尖塔が連なるルムシキ/かざんがんのせんとうがつらなるるむしき フンバン王宮に伝わる木彫り細工/ふんばんおうきゅうにつたわるきぼりざいく
      `,
      27: `
        コンゴ共和国/こんごきょうわこく ブラザビル/ぶらざびる ポワントノワール/ぽわんとのわーる ドリシー/どりしー コンゴ川/こんごがわ
        ウェッソ/うぇっそ サプール文化/さぷーるぶんか ディオス渓谷/でぃおすけいこく サカサカ/さかさか チクワンゲ/ちくわんげ
        魚のリボケ/さかなのりぼけ サンタアンナ聖堂/さんたあんなせいどう ヌアバレンドキ/ぬあばれんどき マレボプール/まれぼぷーる 極彩色のスーツを纏うサプール紳士/ごくさいしょくのすーつをまとうさぷーるしんし
        緑の屋根が映えるサンタアンナ聖堂/みどりのやねがはえるさんたあんなせいどう 対岸に隣国の都を望む大河/たいがんにりんごくのみやこをのぞむたいが 赤土の断崖が続くディオス渓谷/あかつちのだんがいがつづくでぃおすけいこく キャッサバの葉を潰して煮るサカサカ/きゃっさばのはをつぶしてにるさかさか オザラ国立公園に暮らす森の象/おざらこくりつこうえんにくらすもりのぞう
      `,
      28: `
        ガボン/がぼん リーブルビル/りーぶるびる ポールジャンティ/ぽーるじゃんてぃ ランバレネ/らんばれね フランスヴィル/ふらんすゔぃる
        オゴウェ川/おごうぇがわ ロペ国立公園/ろぺこくりつこうえん ロアンゴ海岸/ろあんごかいがん マングローブ/まんぐろーぶ ニャンブウェ/にゃんぶうぇ
        アトゥンガ/あとぅんが プヌの白い仮面/ぷぬのしろいかめん ムビグ石彫/むびぐせきちょう コンゴウの滝/こんごうのたき 白い砂浜を象が歩くロアンゴの海辺/しろいすなはまをぞうがあるくろあんごのうみべ
        森と草原が交わるロペの景観/もりとそうげんがまじわるろぺのけいかん ヤシの実のソースで煮込むニャンブウェ/やしのみのそーすでにこむにゃんぶうぇ 大河のほとりに建つシュバイツァー病院/たいがのほとりにたつしゅばいつぁーびょういん 泥地に支柱根を張る海岸林/どろちにしちゅうこんをはるかいがんりん イヴィンドの森に響くコンゴウの滝/いゔぃんどのもりにひびくこんごうのたき
      `,
      29: `
        赤道ギニア/せきどうぎにあ マラボ/まらぼ バタ/ばた ビオコ島/びおことう アンノボン島/あんのぼんとう
        バシレ山/ばしれさん リオムニ/りおむに モカ高原/もかこうげん モンテアレン/もんてあれん ウレカの滝/うれかのたき
        ペペスープ/ぺぺすーぷ ヤム芋料理/やむいもりょうり カカオ農園/かかおのうえん 聖イサベル聖堂/せいいさべるせいどう 火口に霧が漂うバシレ山/かこうにきりがただようばしれさん
        ウミガメが産卵に訪れるウレカの浜/うみがめがさんらんにおとずれるうれかのはま 港町バタから見るギニア湾/みなとまちばたからみるぎにあわん 火山島に古い聖堂が建つ都/かざんとうにふるいせいどうがたつみやこ 唐辛子を効かせて煮込むペペスープ/とうがらしをきかせてにこむぺぺすーぷ 深いモンテアレンの森に響く鳥の声/ふかいもんてあれんのもりにひびくとりのこえ
      `,
      30: `
        サントメ・プリンシペ/さんとめぷりんしぺ サントメ島/さんとめとう プリンシペ島/ぷりんしぺとう サントアントニオ/さんとあんとにお ロラス島/ろらすとう
        オボ国立公園/おぼこくりつこうえん ピコカングランデ/ぴこかんぐらんで サントメ山/さんとめさん ロサ農園/ろさのうえん 赤道記念碑/せきどうきねんひ
        チルリ劇/ちるりげき カルル/かるる パンノキ/ぱんのき カカオの香り/かかおのかおり 空を突く岩峰ピコカングランデ/そらをつくがんぽうぴこかんぐらんで
        赤道線が横切る小さなロラス島/せきどうせんがよこぎるちいさなろらすとう 洋館が森に残る緑のロサ農園/ようかんがもりにのこるみどりのろさのうえん ヤシの木が湾を囲むバナナビーチ/やしのきがわんをかこむばななびーち 香草と魚を煮込んだ島のカルル/こうそうとさかなをにこんだしまのかるる 仮面と音楽で物語を舞う劇/かめんとおんがくでものがたりをまうげき
      `,
      31: `
        チャド/ちゃど ンジャメナ/んじゃめな ムンドゥ/むんどぅ サール/さーる アベシェ/あべしぇ
        チャド湖/ちゃどこ シャリ川/しゃりがわ エネディ山地/えねでぃさんち ティベスティ山地/てぃべすてぃさんち エミクーシ山/えみくーしさん
        ウニアンガ湖群/うにあんがこぐん ザクマ国立公園/ざくまこくりつこうえん ダルバ/だるば カルカンジ/かるかんじ 砂漠に青い水面が輝くウニアンガ湖/さばくにあおいすいめんがかがやくうにあんがこ
        砂岩のアーチがそびえるエネディ山地/さがんのあーちがそびえるえねでぃさんち サハラ最高峰を擁するティベスティ/さはらさいこうほうをようするてぃべすてぃ 湖面を静かに進む葦舟カダイ/こめんをしずかにすすむあしぶねかだい 乾季の水場に象が集うザクマ草原/かんきのみずばにぞうがつどうざくまそうげん 紅いハイビスカスの花を煮出した茶/あかいはいびすかすのはなをにだしたちゃ
      `,
      32: `
        コンゴ民主共和国/こんごみんしゅきょうわこく キンシャサ/きんしゃさ ルブンバシ/るぶんばし キサンガニ/きさんがに ゴマ/ごま
        イトゥリの森/いとぅりのもり カフジビエガ/かふじびえが ニーラゴンゴ山/にーらごんごさん キブ湖/きぶこ ボノボ/ぼのぼ
        オカピ/おかぴ ポンドゥ/ぽんどぅ スークース/すーくーす クバの布/くばのぬの ヴィルンガ国立公園/ゔぃるんがこくりつこうえん
        火口で溶岩が燃えるニーラゴンゴ山/かこうでようがんがもえるにーらごんごさん 密林の木漏れ日に佇む珍獣オカピ/みつりんのこもれびにたたずむちんじゅうおかぴ ギターの調べが響くコンゴのルンバ/ぎたーのしらべがひびくこんごのるんば 東部高地の霧深い森に棲むゴリラ/とうぶこうちのきりぶかいもりにすむごりら 大河の岸に広がる活気のキンシャサ/たいがのきしにひろがるかっきのきんしゃさ
      `,
      33: `
        ブルンジ/ぶるんじ ギテガ/ぎてが ブジュンブラ/ぶじゅんぶら ンゴジ/んごじ ルモンゲ/るもんげ
        ブルンジの太鼓/ぶるんじのたいこ キビラの森/きびらのもり ルシジ湿地/るしじしっち カレラの滝/かれらのたき ムケケ/むけけ
        マハラゲ/まはらげ ボコボコ/ぼこぼこ イナンガ琴/いなんがごと ギショラ太鼓堂/ぎしょらたいこどう タンガニーカ湖の北岸/たんがにーかこのほくがん
        大太鼓を頭上に掲げて踊る儀式/おおだいこをずじょうにかかげておどるぎしき 名物魚ムケケの香ばしい網焼き/めいぶつざかなむけけのこうばしいあみやき 霧の丘に広がる茶畑と珈琲/きりのおかにひろがるちゃばたけとこーひー 白い飛沫を上げて落ちるカレラの滝/しろいしぶきをあげておちるかれらのたき ナイル最南端の源流が湧く麓/ないるさいなんたんのげんりゅうがわくふもと
      `,
      34: `
        ジブチ/じぶち ジブチ市/じぶちし タジュラ/たじゅら オボック/おぼっく アリサビエ/ありさびえ
        アッサル湖/あっさるこ アベ湖/あべこ ムーシャ島/むーしゃとう ダイ森林公園/だいしんりんこうえん アルドゥコバ火山/あるどぅこばかざん
        スクデフカリス/すくでふかりす ラホーフ/らほーふ 塩の結晶/しおのけっしょう 白い壁の町/しろいかべのまち 低い大地に白い塩が輝くアッサル湖/ひくいだいちにしろいしおがかがやくあっさるこ
        奇岩の煙突が並ぶ幻想的なアベ湖/きがんのえんとつがならぶげんそうてきなあべこ 紅海とアデン湾を結ぶ海峡の船/こうかいとあでんわんをむすぶかいきょうのふね 羊肉と米を炊くスクデフカリス/ようにくとこめをたくすくでふかりす 砂漠の海辺に白い壁が映えるタジュラ/さばくのうみべにしろいかべがはえるたじゅら 珊瑚礁が透き通るムーシャ島の海/さんごしょうがすきとおるむーしゃとうのうみ
      `,
      35: `
        エリトリア/えりとりあ アスマラ/あすまら マッサワ/まっさわ ケレン/けれん アッサブ/あっさぶ
        ダハラク諸島/だはらくしょとう コハイト遺跡/こはいといせき アドゥリス遺跡/あどぅりすいせき ジグニ/じぐに シロ豆シチュー/しろまめしちゅー
        キチャフィトフィト/きちゃふぃとふぃと クラル竪琴/くらるたてごと シネマインペロ/しねまいんぺろ 紅海の真珠漁/こうかいのしんじゅりょう 近代建築が並ぶ高原の都/きんだいけんちくがならぶこうげんのみやこ
        崖を蒸気機関車が下る山岳線/がけをじょうききかんしゃがくだるさんがくせん 紅海に浮かぶサンゴ礁のダハラク/こうかいにうかぶさんごしょうのだはらく 赤い香辛料で牛肉を煮込むジグニ/あかいこうしんりょうでぎゅうにくをにこむじぐに 港町マッサワの石造りアーチ/みなとまちまっさわのいしづくりあーち 素焼きの壺で豆を煎る伝統の珈琲/すやきのつぼでまめをいるでんとうのこーひー
      `,
      36: `
        ケニア/けにあ ナイロビ/ないろび モンバサ/もんばさ キスム/きすむ マサイマラ/まさいまら
        アンボセリ/あんぼせり ナクル湖/なくるこ ラム島/らむとう ケニア山/けにあさん フォートジーザス/ふぉーとじーざす
        ニャマチョマ/にゃまちょま スクマウィキ/すくまうぃき マンダジ/まんだじ サファリ/さふぁり 桃色のフラミンゴが群れるナクル湖/ももいろのふらみんごがむれるなくるこ
        雪峰を背景に象が歩くアンボセリ/せっぽうをはいけいにぞうがあるくあんぼせり 石畳の路地をロバが歩くラム島/いしだたみのろじをろばがあるくらむとう 炭火で香ばしく焼くニャマチョマ/すみびでこうばしくやくにゃまちょま 大地溝帯の断崖を一望する高台/だいちこうたいのだんがいをいちぼうするたかだい 赤い格子柄とマサイのビーズ細工/あかいこうしがらとまさいのびーずざいく
      `,
      37: `
        モザンビーク/もざんびーく マプト/まぷと ベイラ/べいら ペンバ/ぺんば ナンプラ/なんぷら
        モザンビーク島/もざんびーくとう バザルト諸島/ばざるとしょとう ゴロンゴーザ/ごろんごーざ ピリピリチキン/ぴりぴりちきん マタパ/またぱ
        イニャンバネ/いにゃんばね マリンバのティンビラ/まりんばのてぃんびら マコンデ彫刻/まこんでちょうこく カプラナ布/かぷらなぬの 石の要塞が残るモザンビーク島/いしのようさいがのこるもざんびーくとう
        珊瑚と砂丘のバザルト諸島/さんごとさきゅうのばざるとしょとう 唐辛子だれで焼くピリピリ鶏/とうがらしだれでやくぴりぴりどり 椰子と落花生で葉を煮込むマタパ/やしとらっかせいではをにこむまたぱ チョピ族が木琴で奏でるティンビラ/ちょぴぞくがもっきんでかなでるてぃんびら 緑の丸屋根が映えるマプト駅/みどりのまるやねがはえるまぷとえき
      `,
      38: `
        マラウイ/まらうい リロングウェ/りろんぐうぇ ブランタイヤ/ぶらんたいや ムズズ/むずず マラウイ湖/まらういこ
        ゾンバ高原/ぞんばこうげん ムランジェ山/むらんじぇさん ニイカ高原/にいかこうげん リコマ島/りこまとう シレ川/しれがわ
        チョンゴニの岩絵/ちょんごにのいわえ チャンボ/ちゃんぼ コンドレ/こんどれ チテンジ/ちてんじ リウォンデ国立公園の象とカバ/りうぉんでこくりつこうえんのぞうとかば
        極彩色のシクリッドが泳ぐ淡水湖/ごくさいしょくのしくりっどがおよぐたんすいこ 茶葉が山肌を覆うムランジェの茶園/ちゃばがやまはだをおおうむらんじぇのちゃえん 丸木舟で朝漁に出る湖畔の漁師/まるきぶねであさりょうにでるこはんのりょうし 木彫りの椅子に刻む伝統の文様/きぼりのいすにきざむでんとうのもんよう 石の駒を並べて遊ぶバオの木盤/いしのこまをならべてあそぶばおのもくばん
      `,
      39: `
        ルワンダ/るわんだ キガリ/きがり ムサンゼ/むさんぜ ギセニ/ぎせに ブタレ/ぶたれ
        キヴ湖/きゔこ ニュングウェの森/にゅんぐうぇのもり アカゲラ保護区/あかげらほごく イミゴンゴ/いみごんご イントレ/いんとれ
        アガセケ/あがせけ イビヒンバ/いびひんば ミズズ/みずず ブロシェット/ぶろしぇっと ヴォルカン国立公園の霧の山林/ゔぉるかんこくりつこうえんのきりのさんりん
        森の樹冠を渡るニュングウェの吊り橋/もりのじゅかんをわたるにゅんぐうぇのつりばし 白と黒の幾何学模様イミゴンゴ絵画/しろとくろのきかがくもよういみごんごかいが 平和の祈りを込めて編むアガセケ籠/へいわのいのりをこめてあむあがせけかご 麻の飾り冠が揺れるイントレ舞踊/あさのかざりかんむりがゆれるいんとれぶよう 千の丘の斜面を覆う緑の茶畑/せんのおかのしゃめんをおおうみどりのちゃばたけ
      `,
      40: `
        南スーダン/みなみすーだん ジュバ/じゅば マラカル/まらかる トリト/とりと レンク/れんく
        スッド湿地/すっどしっち 白ナイル川/しろないるがわ イマトング山地/いまとんぐさんち ボマ国立公園/ぼまこくりつこうえん ニミュレ保護区/にみゅれほごく
        キシラ/きしら アシーダ/あしーだ コムボ/こむぼ ワル/わる スッド湿地に佇むハシビロコウ/すっどしっちにたたずむはしびろこう
        白耳コーブが駆けるボマの草原/しろみみこーぶがかけるぼまのそうげん バンディンギロを横切る野生の大移動/ばんでぃんぎろをよこぎるやせいのだいいどう 大きな角の牛を飼うディンカ族/おおきなつののうしをかうでぃんかぞく モロコシを薄く焼いた主食のキシラ/もろこしをうすくやいたしゅしょくのきしら オクラとピーナッツを煮込むコムボ料理/おくらとぴーなっつをにこむこむぼりょうり
      `,
      41: `
        ソマリア/そまりあ モガディシュ/もがでぃしゅ ハルゲイサ/はるげいさ ベルベラ/べるべら ボサソ/ぼさそ
        キスマヨ/きすまよ アフリカの角/あふりかのつの ラースゲール/らーすげーる シェベリ川/しぇべりがわ 乳香/にゅうこう
        没薬/もつやく バリース/ばりーす アンジェーロ/あんじぇーろ マカウィス/まかうぃす ラースゲールの岩窟に残る壁画/らーすげーるのがんくつにのこるへきが
        インド洋の風が吹くリドの浜辺/いんどようのかぜがふくりどのはまべ 素焼きの香炉ダブカドで焚く甘い乳香/すやきのこうろだぶかどでたくあまいにゅうこう カルダモンが香る朝のごちそうアンジェーロ/かるだもんがかおるあさのごちそうあんじぇーろ ジュバ川の恵みを受ける南部の農園/じゅばがわのめぐみをうけるなんぶののうえん 白亜の旧市街が続く海辺の街/はくあのきゅうしがいがつづくうみべのまち
      `,
      42: `
        タンザニア/たんざにあ ドドマ/どどま ダルエスサラーム/だるえすさらーむ アルーシャ/あるーしゃ キリマンジャロ/きりまんじゃろ
        セレンゲティ/せれんげてぃ ザンジバル/ざんじばる ンゴロンゴロ/んごろんごろ ペンバ島/ぺんばとう キルワキシワニ/きるわきしわに
        ウガリ/うがり ティンガティンガ/てぃんがてぃんが カンガ/かんが タンガニーカ湖/たんがにーかこ 白い雪を戴く高峰キリマンジャロ/しろいゆきをいただくこうほうきりまんじゃろ
        ンゴロンゴロに広がる火口原/んごろんごろにひろがるかこうげん セレンゲティを駆ける野生の群れ/せれんげてぃをかけるやせいのむれ ザンジバルのストーンタウンの彫刻扉/ざんじばるのすとーんたうんのちょうこくとびら 格言を染め抜いた鮮やかな布カンガ/かくげんをそめぬいたあざやかなぬのかんが 原色で動物を描くティンガティンガ画/げんしょくでどうぶつをえがくてぃんがてぃんがが
      `,
      43: `
        ウガンダ/うがんだ カンパラ/かんぱら エンテベ/えんてべ ジンジャ/じんじゃ ブウィンディの森/ぶうぃんでぃのもり
        ルウェンゾリ山地/るうぇんぞりさんち マウンテンゴリラ/まうんてんごりら エルゴン山/えるごんさん キバレの森/きばれのもり カスビの王墓/かすびのおうぼ
        ロレックス/ろれっくす マトケ/まとけ ルウォンボ/るうぉんぼ バーククロス/ばーくくろす 薄焼きチャパティで卵を巻くロレックス/うすやきちゃぱてぃでたまごをまくろれっくす
        雲霧林に棲むマウンテンゴリラの家族/うんむりんにすむまうんてんごりらのかぞく 氷河を戴くルウェンゾリ山地/ひょうがをいただくるうぇんぞりさんち 激流が岩間を落ちるマーチソンフォールズ/げきりゅうがいわまをおちるまーちそんふぉーるず 樹皮を叩いて作る伝統のバーククロス/じゅひをたたいてつくるでんとうのばーくくろす 七つの丘に開けた緑のカンパラ/ななつのおかにひらけたみどりのかんぱら
      `,
      44: `
        ザンビア/ざんびあ ルサカ/るさか リビングストン/りびんぐすとん ンドラ/んどら キトウェ/きとうぇ
        ザンベジ川/ざんべじがわ モシオアトゥニャ/もしおあとぅにゃ サウスルアングワ/さうするあんぐわ カリバ湖/かりばこ カランボの滝/からんぼのたき
        バングウェウル湿地/ばんぐうぇうるしっち シマ/しま チカンダ/ちかんだ イフィサシ/いふぃさし 雷鳴の煙と呼ばれるモシオアトゥニャ/らいめいのけむりとよばれるもしおあとぅにゃ
        カフエ国立公園の広い草原と川/かふえこくりつこうえんのひろいそうげんとかわ 歩いて野生を観察するサウスルアングワ/あるいてやせいをかんさつするさうするあんぐわ 赤い銅鉱山が連なるコッパーベルト/あかいどうこうざんがつらなるこっぱーべると クオンボカの祝祭で王が乗る儀式舟/くおんぼかのしゅくさいでおうがのるぎしきぶね 白いトウモロコシを練ったシマ/しろいとうもろこしをねったしま
      `,
      45: `
        ジンバブエ/じんばぶえ ハラレ/はられ ブラワヨ/ぶらわよ ムタレ/むたれ グレートジンバブエ/ぐれーとじんばぶえ
        マトポス丘陵/まとぽすきゅうりょう ワンゲ保護区/わんげほごく マナプールズ/まなぷーるず カミ遺跡群/かみいせきぐん ニャンガ山地/にゃんがさんち
        ムビラ/むびら サザ/さざ ショナ彫刻/しょなちょうこく ソープストーン/そーぷすとーん 虹が懸かるビクトリアフォールズ/にじがかかるびくとりあふぉーるず
        漆喰なしで石を積んだグレートジンバブエ/しっくいなしでいしをつんだぐれーとじんばぶえ 丸い巨岩が重なるマトポス丘陵/まるいきょがんがかさなるまとぽすきゅうりょう 鉄の鍵盤を弾く伝統楽器ムビラ/てつのけんばんをはじくでんとうがっきむびら 紫のジャカランダが咲くハラレ/むらさきのじゃからんだがさくはられ 蛇紋岩を彫り上げるショナ彫刻/じゃもんがんをほりあげるしょなちょうこく
      `,
      46: `
        エチオピア/えちおぴあ アディスアベバ/あでぃすあべば ラリベラ/らりべら アクスム/あくすむ ゴンダール/ごんだーる
        ハラール/はらーる シミエン山地/しみえんさんち ダナキル砂漠/だなきるさばく タナ湖/たなこ テフ/てふ
        インジェラ/いんじぇら ドロワット/どろわっと ジャベナ/じゃべな ティムカット/てぃむかっと エチオピアコーヒーのセレモニー/えちおぴあこーひーのせれもにー
        岩を掘り下げて造るラリベラの聖堂/いわをほりさげてつくるらりべらのせいどう ダナキル砂漠の硫黄が彩る温泉/だなきるさばくのいおうがいろどるおんせん 酸味のある薄焼きインジェラとドロワット/さんみのあるうすやきいんじぇらとどろわっと 断崖の草原に棲むシミエン山地のヒヒ/だんがいのそうげんにすむしみえんさんちのひひ 古代王国アクスムに立つ巨大な石碑/こだいおうこくあくすむにたつきょだいなせきひ
      `,
      47: `
        ボツワナ/ぼつわな ハボローネ/はぼろーね マウン/まうん カサネ/かさね フランシスタウン/ふらんしすたうん
        オカバンゴデルタ/おかばんごでるた カラハリ砂漠/からはりさばく モレミ保護区/もれみほごく ツォディロ/つぉでぃろ クボ島/くぼとう
        モコロ/もころ セスワ/せすわ オラパ/おらぱ セロウェ/せろうぇ マクガディクガディ塩湖/まくがでぃくがでぃえんこ
        チョベ国立公園の水辺に集う象/ちょべこくりつこうえんのみずべにつどうぞう オカバンゴの湿原を行く丸木舟/おかばんごのしつげんをいくまるきぶね 砂漠の民が岩に描いたツォディロ/さばくのたみがいわにえがいたつぉでぃろ 牛肉をほぐして塩で煮るセスワ/ぎゅうにくをほぐしてしおでにるせすわ 白く輝く乾季の塩の大地/しろくかがやくかんきのしおのだいち
      `,
      48: `
        レソト/れそと マセル/ませる セモンコン/せもんこん レリベ/れりべ マロティ山脈/まろてぃさんみゃく
        サニ峠/さにとうげ カツェダム/かつぇだむ タバボシウ/たばぼしう アフリスキー/あふりすきー モコロトロ/もころとろ
        モヘア織り/もへあおり バソトポニー/ばそとぽにー パパ/ぱぱ モロホ/もろほ 深い渓谷へ落ちるマレツニャーネの滝/ふかいけいこくへおちるまれつにゃーねのたき
        円錐の麦わら帽子モコロトロの伝統/えんすいのむぎわらぼうしもころとろのでんとう 鮮やかな毛布を羽織るバソトの人々/あざやかなもうふをはおるばそとのひとびと 雲海へ続く急峻なサニ峠の道/うんかいへつづくきゅうしゅんなさにとうげのみち 王国建国の聖地タバボシウの台地/おうこくけんこくのせいちたばぼしうのだいち 山岳地帯で育まれるモヘア織り/さんがくちたいではぐくまれるもへあおり
      `,
      49: `
        ナミビア/なみびあ ウィントフック/うぃんとふっく スワコプムント/すわこぷむんと ウォルビスベイ/うぉるびすべい リューデリッツ/りゅーでりっつ
        ナミブ砂漠/なみぶさばく デッドフレイ/でっどふれい エトーシャ塩湖/えとーしゃえんこ ソススフレイ/そすすふれい カプリビ回廊/かぷりびかいろう
        ケープクロス/けーぷくろす ウェルウィッチア/うぇるうぃっちあ ビルトング/びるとんぐ カパナ/かぱな アフリカ最大級のフィッシュリバー渓谷/あふりかさいだいきゅうのふぃっしゅりばーけいこく
        白い塩田に枯れ木が立つデッドフレイ/しろいえんでんにかれきがたつでっどふれい 難破船が眠る霧のスケルトンコースト/なんぱせんがねむるきりのすけるとんこーすと 朝日を受けて赤く染まるナミブの砂丘/あさひをうけてあかくそまるなみぶのさきゅう 砂漠で二千年生きるウェルウィッチア/さばくでにせんねんいきるうぇるうぃっちあ 砂に埋もれた街コールマンスコップ/すなにうもれたまちこーるまんすこっぷ
      `,
      50: `
        エスワティニ/えすわてぃに ムババーネ/むばばーね ロバンバ/ろばんば マンジニ/まんじに シベベロック/しべべろっく
        マロロチャ保護区/まろろちゃほごく ムリルワネ保護区/むりるわねほごく フラネ王立公園/ふらねおうりつこうえん ルボンボ山地/るぼんぼさんち リードダンス/りーどだんす
        インクワラ/いんくわら スワジプリント/すわじぷりんと エマシ/えまし シシュワラ/ししゅわら 巨大な一枚岩がそびえるシベベロック/きょだいないちまいいわがそびえるしべべろっく
        色鮮やかなろうそくのスワジキャンドル/いろあざやかなろうそくのすわじきゃんどる 廃瓶から生まれ変わるンウェンヤのガラス/はいびんからうまれかわるんうぇんやのがらす 伝統衣装で舞うリードダンス/でんとういしょうでまうりーどだんす 緑の谷間に広がるエズルウィニ/みどりのたにまにひろがるえずるうぃに 伝統住居が並ぶマンテンガ文化村/でんとうじゅうきょがならぶまんてんがぶんかむら
      `,
      51: `
        南アフリカ/みなみあふりか ケープタウン/けーぷたうん ヨハネスブルグ/よはねすぶるぐ プレトリア/ぷれとりあ ダーバン/だーばん
        喜望峰/きぼうほう テーブルマウンテン/てーぶるまうんてん ロベン島/ろべんとう ボカープ/ぼかーぷ ステレンボッシュ/すてれんぼっしゅ
        ボボティー/ぼぼてぃー ルイボスティー/るいぼすてぃー バニーチャウ/ばにーちゃう ブライ/ぶらい クルーガー国立公園の野生動物/くるーがーこくりつこうえんのやせいどうぶつ
        テーブルマウンテンを覆う白い雲の帯/てーぶるまうんてんをおおうしろいくものおび 色鮮やかな家が並ぶボカープの坂/いろあざやかないえがならぶぼかーぷのさか ボルダーズビーチで暮らすケープペンギン/ぼるだーずびーちでくらすけーぷぺんぎん 二つの海流が出会う喜望峰の断崖/ふたつのかいりゅうがであうきぼうほうのだんがい スパイスが香る焼き料理ボボティー/すぱいすがかおるやきりょうりぼぼてぃー
      `,
      52: `
        コモロ/こもろ モロニ/もろに ムツァムドゥ/むつぁむどぅ フォンボニ/ふぉんぼに グランドコモロ島/ぐらんどこもろとう
        アンジュアン島/あんじゅあんとう モヘリ島/もへりとう カルタラ山/かるたらさん イランイラン/いらんいらん クローブ/くろーぶ
        シーラカンス/しーらかんす マタバ/またば ランガ/らんが シロマニ/しろまに 活火山カルタラ山の巨大な火口/かっかざんかるたらさんのきょだいなかこう
        甘い香りの花を摘むイランイランの島/あまいかおりのはなをつむいらんいらんのしま 生きた化石シーラカンスが棲む深い海/いきたかせきしーらかんすがすむふかいうみ 白壁のモスクが並ぶモロニの海辺/しらかべのもすくがならぶもろにのうみべ モヘリ海洋公園の珊瑚礁の海/もへりかいようこうえんのさんごしょうのうみ 赤白の格子柄が映える布シロマニ/あかしろのこうしがらがはえるぬのしろまに
      `,
      53: `
        モーリシャス/もーりしゃす ポートルイス/ぽーとるいす キュールピップ/きゅーるぴっぷ マヘブール/まへぶーる シャマレル/しゃまれる
        グランバッサン/ぐらんばっさん イルオセルフ/いるおせるふ ルモルヌブラバン/るもるぬぶらばん ダルプリ/だるぷり ゲートーピマン/げーとーぴまん
        アルミューダ/あるみゅーだ ルガイユ/るがいゆ セガダンス/せがだんす ロチェスター滝/ろちぇすたーたき 七色の大地が丘に広がるシャマレル/なないろのだいちがおかにひろがるしゃまれる
        オオオニバスが池を覆うパンプルムース/おおおにばすがいけをおおうぱんぷるむーす 海底の滝に見える珊瑚の砂棚/かいていのたきにみえるさんごのすなだな 豆粉の薄焼きでカレーを包むダルプリ/まめこのうすやきでかれーをつつむだるぷり 太鼓に合わせて踊る伝統のセガ/たいこにあわせておどるでんとうのせが 消えた巨鳥ドードーの博物館/きえたきょちょうどーどーのはくぶつかん
      `,
      54: `
        セーシェル/せーしぇる ビクトリア/びくとりあ マヘ島/まへとう プララン島/ぷららんとう ラディーグ島/らでぃーぐとう
        アルダブラ環礁/あるだぶらかんしょう ココドメール/ここどめーる カリゾル/かりぞる ラードブ/らーどぶ ムティア/むてぃあ
        タカマカ/たかまか バニラティー/ばにらてぃー シャークチャツネ/しゃーくちゃつね シルエット島/しるえっととう 双子のヤシの実が実るヴァレドメの森/ふたごのやしのみがみのるゔぁれどめのもり
        巨大な花崗岩が囲むラディーグ島/きょだいなかこうがんがかこむらでぃーぐとう 長寿のアルダブラゾウガメが歩く環礁/ちょうじゅのあるだぶらぞうがめがあるくかんしょう 焚き火を囲んで踊るクレオールのムティア/たきびをかこんでおどるくれおーるのむてぃあ 銀の時計台が立つ首都ビクトリア/ぎんのとけいだいがたつしゅとびくとりあ 花崗岩の巨石が並ぶ白い砂浜/かこうがんのきょせきがならぶしろいすなはま
      `,
      55: `
        マダガスカル/まだがすかる アンタナナリボ/あんたななりぼ トアマシナ/とあましな アンツィラベ/あんつぃらべ ムロンダヴァ/むろんだゔぁ
        ノシベ島/のしべとう サントマリー島/さんとまりーとう ツィンギ/つぃんぎ アンダシベ/あんだしべ ワオキツネザル/わおきつねざる
        ラフィア/らふぃあ ラヴィトト/らゔぃとと ロマザヴァ/ろまざゔぁ イサロ保護区/いさろほごく ムロンダヴァのバオバブ並木/むろんだゔぁのばおばぶなみき
        石灰岩の針峰が立つツィンギ/せっかいがんのしんぽうがたつつぃんぎ 縞模様の尾を立てるワオキツネザル/しまもようのおをたてるわおきつねざる ヤシの繊維ラフィアで編む伝統の籠/やしのせんいらふぃあであむでんとうのかご 丘の上から街を見守る王宮ロヴァ/おかのうえからまちをみまもるおうきゅうろゔぁ キャッサバの葉を豚肉と煮込むラヴィトト/きゃっさばのはをぶたにくとにこむらゔぃとと
      `,
    },
    latam: {
      1: `
        岩壁に絵が残るチリビケテ/がんぺきにえがのこるちりびけて ボゴタ/ぼごた 赤い実を手摘みする高地農園/あかいみをてづみするこうちのうえん メデジン/めでじん カルタヘナ/かるたへな
        黄金伝説が息づくグアタビタ湖/おうごんでんせつがいきづくぐあたびたこ サレント/されんと ココラの谷/ここらのたに 岩塩を掘り抜いたシパキラ大聖堂/がんえんをほりぬいたしぱきらだいせいどう パラモ/ぱらも
        モンセラーテ/もんせらーて マグダレナ川/まぐだれながわ 海山に集まるマルペロのサメ/かいざんにあつまるまるぺろのさめ アレパ/あれぱ バンデハパイサ/ばんではぱいさ
        ジープに揺られ雲霧林の坂を上る/じーぷにゆられうんむりんのさかをのぼる クンビア/くんびあ 黄金博物館/おうごんはくぶつかん 色とりどりの藻が川面を染める/いろとりどりのもがかわもをそめる コロンビア/ころんびあ
      `,
      2: `
        コロの土壁/ころのつちかべ カラカス/からかす 赤土の絶壁が雲の上にそびえる/あかつちのぜっぺきがくものうえにそびえる カナイマ/かないま ベネズエラ/べねずえら
        オリノコ川/おりのこがわ 湖の夜空を照らすカタトゥンボの雷/みずうみのよぞらをてらすかたとぅんぼのかみなり マラカイボ湖/まらかいぼこ ペモンが編む丸い茅葺きの屋根/ぺもんがあむまるいかやぶきのやね メリダ/めりだ
        パベジョンクリオージョ/ぱべじょんくりおーじょ 落差世界一のエンジェルフォール/らくさせかいいちのえんじぇるふぉーる モリチェヤシ/もりちぇやし ハルパ/はるぱ 浅瀬でオールを返し丸木舟を進む/あさせでおーるをかえしまるきぶねをすすむ
        クアトロ/くあとろ カピバラ/かぴばら バナナの葉で包む年の瀬のアヤカ/ばななのはでつつむとしのせのあやか ロスロケス諸島/ろすろけすしょとう ペモン/ぺもん
      `,
      3: `
        ポタロ川/ぽたろがわ 褐色に落ちるカイエトゥール滝/かっしょくにおちるかいえとぅーるたき ジョージタウン/じょーじたうん デメララ糖/でめららとう 大河に暮らす希少なオオカワウソ/たいがにくらすきしょうなおおかわうそ
        エセキボ川/えせきぼがわ イウォクラマ/いうぉくらま ルプヌニ/るぷぬに 木造建築で知られる白い聖堂/もくぞうけんちくでしられるしろいせいどう カヌク山地/かぬくさんち
        レセム/れせむ 草原の柵を馬で越える牧場主/そうげんのさくをうまでこえるぼくじょうしゅ アラパイマ/あらぱいま ベニコンゴウインコ/べにこんごういんこ ガイアナ/がいあな
        ペッパーポット/ぺっぱーぽっと カサリープ/かさりーぷ 貝殻が敷き詰まるシェルビーチ/かいがらがしきつまるしぇるびーち メガネカイマン/めがねかいまん オウギワシ/おうぎわし
      `,
      4: `
        フォルツベルフの花崗岩/ふぉるつべるふのかこうがん パラマリボ/ぱらまりぼ ゼーランディア要塞/ぜーらんでぃあようさい スリナム川/すりなむがわ 緑の鎧戸が並ぶ木造街区/みどりのよろいどがならぶもくぞうがいく
        ブラウンズベルフ/ぶらうんずべるふ ジョーデンサバンナ/じょーでんさばんな オーブンで焼き上げる伝統のポム/おーぶんでやきあげるでんとうのぽむ ニッケリエ/にっけりえ ワラパ運河/わらぱうんが
        先住民の暮らしが続く村ガリビ/せんじゅうみんのくらしがつづくむらがりび ロティ/ろてぃ サオト/さおと モクシメティ/もくしめてぃ レンガの時計塔が立つ中央広場/れんがのとけいとうがたつちゅうおうひろば
        アワラ/あわら スリナム/すりなむ 大統領宮殿/だいとうりょうきゅうでん ピーナツスープ/ぴーなつすーぷ 熱帯雨林に包まれたサラマッカ川/ねったいうりんにつつまれたさらまっかがわ
      `,
      5: `
        マトゥリ山の森/まとぅりやまのもり 赤道に近い宇宙基地クールー/せきどうにちかいうちゅうきちくーるー カイエンヌ/かいえんぬ アリアンロケット/ありあんろけっと 仮面のトゥルールーが踊る謝肉祭/かめんのとぅるーるーがおどるしゃにくさい
        シナマリ川/しなまりがわ オヤポク川/おやぽくがわ 国境をゆったり流れるマロニ川/こっきょうをゆったりながれるまろにがわ サリュ諸島/さりゅしょとう デビルズ島/でびるずとう
        香草と魚を煮る郷土料理ブラフ/こうそうとさかなをにるきょうどりょうりぶらふ カウ湿地/かうしっち サンローランデュマロニ/さんろーらんでゅまろに イワドリ/いわどり 巨大組立棟から発射台へ運ぶ/きょだいくみたてとうからはっしゃだいへはこぶ
        オサガメ/おさがめ ヤリマポ海岸/やりまぽかいがん カイエンヌペッパー/かいえんぬぺっぱー 仏領ギアナ/ふつりょうぎあな クレオール語/くれおーるご
      `,
      6: `
        サンガイ火山/さんがいかざん キト/きと コトパクシ/ことぱくし 赤道をまたぐ丘のミタデルムンド/せきどうをまたぐおかのみたでるむんど チンボラソ/ちんぼらそ
        ガラパゴス/がらぱごす アリバ種カカオの甘い香り/ありばしゅかかおのあまいかおり クエンカ/くえんか グアヤキル/ぐあやきる 溶岩の岸辺に群れるウミイグアナ/ようがんのきしべにむれるうみいぐあな
        パネシージョ/ぱねしーじょ ポドラカルプス国立公園/ぽどらかるぷすこくりつこうえん 金箔が眩いラコンパニア聖堂/きんぱくがまばゆいらこんぱにあせいどう ポンチョを織るオタバロの市/ぽんちょをおるおたばろのいち フリターダ/ふりたーだ
        細かなトキヤ草で編む帽子職人/こまかなときやぐさであむぼうししょくにん ロクロスープ/ろくろすーぷ アチョテ/あちょて 青足カツオドリ/あおあしかつおどり エクアドル/えくあどる
      `,
      7: `
        十三の塔で太陽の位置を測る/じゅうさんのとうでたいようのいちをはかる ペルー/ぺるー クスコ/くすこ マチュピチュ/まちゅぴちゅ リマ/りま
        ライムで締めた鮮魚のセビーチェ/らいむでしめたせんぎょのせびーちぇ アレキパ/あれきぱ ウルバンバ川/うるばんばがわ ナスカの地上絵/なすかのちじょうえ モライの円形段畑/もらいのえんけいだんばたけ
        ケーナ/けーな インティライミ/いんてぃらいみ 湖面に浮かぶ葦舟トトラの暮らし/こめんにうかぶあしぶねととらのくらし ピスコ/ぴすこ アルパカ/あるぱか
        日干し煉瓦で築いた古都チャンチャン/ひぼしれんができずいたことちゃんちゃん アヒアマリージョ/あひあまりーじょ ルクマ/るくま 七色の岩肌を仰ぐ高地ビニクンカ/なないろのいわはだをあおぐこうちびにくんか ロモサルタード/ろもさるたーど
      `,
      8: `
        サマイパタの彫刻岩/さまいぱたのちょうこくがん ウユニ/うゆに スクレ/すくれ 雨季の水膜が青空を映す塩の鏡/うきのすいまくがあおぞらをうつすしおのかがみ チチカカ湖/ちちかかこ
        コパカバーナ/こぱかばーな スープが溢れる焼き立てサルテーニャ/すーぷがあふれるやきたてさるてーにゃ ティワナク/てぃわなく ポトシ銀山/ぽとしぎんざん アルティプラノ/あるてぃぷらの
        紅色のコロラダ湖に集うフラミンゴ/べにいろのころらだこにつどうふらみんご ユンガス/ゆんがす キヌア/きぬあ チャランゴ/ちゃらんご 谷をまたいで走る空中の索道網/たにをまたいではしるくうちゅうのさくどうもう
        ビクーニャ/びくーにゃ フォルクローレ/ふぉるくろーれ オルロの祭りを彩る悪魔の仮面/おるろのまつりをいろどるあくまのかめん インカワシ/いんかわし ボリビア/ぼりびあ
      `,
      9: `
        アスンシオンの独立の家/あすんしおんのどくりつのいえ アスンシオン/あすんしおん 蜘蛛の巣に似た繊細な糸ニャンドゥティ/くものすににたせんさいないとにゃんどぅてぃ エンカルナシオン/えんかるなしおん ヘスース/へすーす
        トバティ/とばてぃ 冷たい水で淹れる薬草のテレレ/つめたいみずでいれるやくそうのてれれ パラナ川/ぱらながわ グランチャコ/ぐらんちゃこ イタイプ/いたいぷ
        南米の竪琴アルパ/なんべいのたてごとあるぱ グアラニー語/ぐあらにーご チパ/ちぱ 赤土の丘に残るイエズス会伝道所/あかつちのおかにのこるいえずすかいでんどうしょ ソパパラグアージャ/そぱぱらぐあーじゃ
        イェルバマテ/いぇるばまて 歌に詠まれる夕暮れのイパカライ湖/うたによまれるゆうぐれのいぱからいこ カアグアス/かあぐあす ピラニア/ぴらにあ パラグアイ/ぱらぐあい
      `,
      10: `
        山腹に段を刻むコンゴーニャスの聖堂/さんぷくにだんをきざむこんごーにゃすのせいどう ブラジリア/ぶらじりあ サルバドール/さるばどーる 黒豆と豚肉を煮込むフェイジョアーダ/くろまめとぶたにくをにこむふぇいじょあーだ マナウス/まなうす
        轟音と水煙が舞うイグアスの瀑布/ごうおんとすいえんがまういぐあすのばくふ パンタナル/ぱんたなる ブラジル/ぶらじる セラード/せらーど 海風に似合うボサノバの旋律/うみかぜににあうぼさのばのせんりつ
        カポエイラ/かぽえいら アサイー/あさいー 願いを三度結ぶボンフィンのリボン/ねがいをさんどむすぶぼんふぃんのりぼん クプアス/くぷあす ポンデケージョ/ぽんでけーじょ
        砂丘のくぼみに溜まる青い雨季の池/さきゅうのくぼみにたまるあおいうきのいけ タンボリン/たんぼりん オオアリクイ/おおありくい カシューの果実ジュース/かしゅーのかじつじゅーす 波模様の舗道が続くリオの浜/なみもようのほどうがつづくりおのはま
      `,
      11: `
        煉瓦が波打つアトランティダの教会/れんががなみうつあとらんてぃだのきょうかい 白壁の造形美カサプエブロ/しろかべのぞうけいびかさぷえぶろ モンテビデオ/もんてびでお プンタデルエステ/ぷんたでるえすて 川辺に古い街区が残るコロニア/かわべにふるいがいくがのこるころにあ
        タクアレンボー/たくあれんぼー ラプラタ川/らぷらたがわ パンパ/ぱんぱ 炭火でじっくり炙る豪快なアサード/すみびでじっくりあぶるごうかいなあさーど チビート/ちびーと
        ドゥルセデレチェ/どぅるせでれちぇ 旧市街を守るシウダデラ門/きゅうしがいをまもるしうだでらもん タナの赤ワイン/たなのあかわいん カンドンベ/かんどんべ ミロンガ/みろんが
        ウルグアイ/うるぐあい ガウチョ/がうちょ センテナリオ/せんてなりお 岬で海風を受ける白い灯台/みさきでうみかぜをうけるしろいとうだい ソリス劇場/そりすげきじょう
      `,
      12: `
        アリカに残るチンチョロのミイラ/ありかにのこるちんちょろのみいら サンティアゴ/さんてぃあご バルパライソ/ばるぱらいそ 乾燥したアタカマに並ぶ望遠鏡/かんそうしたあたかまにならぶぼうえんきょう ラパヌイ/らぱぬい
        尖峰がそびえるトーレスデルパイネ/せんぽうがそびえるとーれすでるぱいね チロエ島/ちろえとう ハンバーストーン/はんばーすとーん チュキカマタ/ちゅきかまた チリ/ちり
        カルメネール/かるめねーる クエカ/くえか 草丘に佇む孤島のモアイ像/くさおかにたたずむことうのもあいぞう エンパナーダ/えんぱなーだ コンコン/こんこん
        熱した石で魚介を蒸すクラント/ねっしたいしでぎょかいをむすくらんと マプチェ/まぷちぇ フンボルトペンギン/ふんぼるとぺんぎん 急坂の彩色家屋を結ぶリフト/きゅうざかのさいしきかおくをむすぶりふと パステルデチョクロ/ぱすてるでちょくろ
      `,
      13: `
        シーライオン島/しーらいおんとう スタンリー/すたんりー ペンブローク岬/ぺんぶろーくみさき 強い西風に波打つタソックの草原/つよいにしかぜになみうつたそっくのそうげん ペブル島/ぺぶるとう
        ウェデル島/うぇでるとう キングジョージ湾/きんぐじょーじわん 港町の角に立つ赤い電話箱/みなとまちのかどにたつあかいでんわばこ ジェンツーペンギン/じぇんつーぺんぎん イワトビペンギン/いわとびぺんぎん
        泥炭を焚く暖炉が夜を温める/でいたんをたくだんろがよるをあたためる アホウドリ/あほうどり スティーマーダック/すてぃーまーだっく チャールズダーウィン/ちゃーるずだーうぃん 羊毛刈りで賑わう島の牧場/ようもうがりでにぎわうしまのぼくじょう
        フォークランド諸島/ふぉーくらんどしょとう ガチョウ浜/がちょうはま 白帯の灯台が海峡を見守る/しろおびのとうだいがかいきょうをみまもる 鯨骨のアーチ/げいこつのあーち 沖合に揺れる褐色の海藻の森/おきあいにゆれるかっしょくのかいそうのもり
      `,
      14: `
        クエバデラスマノス/くえばでらすまのす ブエノスアイレス/ぶえのすあいれす 蒼い氷壁が湖面へ崩れ落ちる/あおいひょうへきがこめんへくずれおちる パタゴニア/ぱたごにあ ウシュアイア/うしゅあいあ
        メンドーサ/めんどーさ 海岸で子育てするミナミセミクジラ/かいがんでこそだてするみなみせみくじら トゥクマン/とぅくまん アコンカグア/あこんかぐあ 哀愁の蛇腹が鳴るバンドネオン/あいしゅうのじゃばらがなるばんどねおん
        モレノ氷河/もれのひょうが アルゼンチン/あるぜんちん 幾層もの岩肌が映えるウマワカ渓谷/いくそうものいわはだがはえるうまわかけいこく テアトロコロン/てあとろころん マルベック/まるべっく
        アルファホール/あるふぁほーる 銀のストローで飲むマテ茶の慣習/ぎんのすとろーでのむまてちゃのかんしゅう アンデスコンドル/あんですこんどる グアナコ/ぐあなこ 極彩色のトタン壁並ぶカミニート/ごくさいしきのとたんかべならぶかみにーと
      `,
      15: `
        アサライトで花の蜜を吸うハチドリ/あさらいとではなのみつをすうはちどり ポートオブスペイン/ぽーとおぶすぺいん カロニ湿地/かろにしっち ブクー礁/ぶくーしょう ドラム缶で奏でるスチールパン/どらむかんでかなでるすちーるぱん
        マラカス湾/まらかすわん トリニダード・トバゴ/とりにだーどとばご 世相を軽快に歌い上げるカリプソ/せそうをけいかいにうたいあげるかりぷそ トバゴ森林保護区/とばごしんりんほごく ミルフルール邸/みるふるーるてい
        サバンナ公園/さばんなこうえん ソカ/そか 揚げパンで挟むベイクアンドシャーク/あげぱんではさむべいくあんどしゃーく パラン/ぱらん カラルー/からるー
        夕暮れの湿地へ帰るショウジョウトキ/ゆうぐれのしっちへかえるしょうじょうとき ダブルス/だぶるす 天然のアスファルト湧く黒い池/てんねんのあすふぁるとわくくろいいけ リンボダンス/りんぼだんす 仮装行列が練り歩くカーニバル/かそうぎょうれつがねりあるくかーにばる
      `,
      16: `
        プティトマルティニークの造船/ぷてぃとまるてぃにーくのぞうせん セントジョージズ/せんとじょーじず ナツメグを包む深紅の種皮メース/なつめぐをつつむしんくのしゅひめーす グランドアンス/ぐらんどあんす カリアク/かりあく
        グランエタン湖/ぐらんえたんこ 海底に静かに佇む彫像群/かいていにしずかにたたずむちょうぞうぐん モリニエール/もりにえーる グヤヴ/ぐやゔ ココナッツ煮込みのオイルダウン/ここなっつにこみのおいるだうん
        シナモンの樹皮/しなもんのじゅひ ジャブジャブ/じゃぶじゃぶ 丘から港を守るフレデリック砦/おかからみなとをまもるふれでりっくとりで ジンジャービスケット/じんじゃーびすけっと グレナダ/ぐれなだ
        赤瓦が馬蹄形の港を囲む/あかがわらがばていけいのみなとをかこむ ベルモント農園/べるもんとのうえん フライドプランテーン/ふらいどぷらんてーん 香辛料を乾かす木製の棚/こうしんりょうをかわかすもくせいのたな ラムパンチ/らむぱんち
      `,
      17: `
        ブラックポイントの手掘り隧道/ぶらっくぽいんとのてぼりずいどう キングスタウン/きんぐすたうん ベキア/べきあ セントビンセント及びグレナディーン諸島/せんとびんせんとおよびぐれなでぃーんしょとう 活火山の頂に開く火口湖の縁/かっかざんのいただきにひらくかこうこのふち
        トバゴケイズ/とばごけいず ユニオン島/ゆにおんとう 船大工が竜骨を据える浜辺/ふなだいくがりゅうこつをすえるはまべ メイロー/めいろー ラスフリエール/らすふりえーる
        最古の植物園に茂る熱帯樹/さいこのしょくぶつえんにしげるねったいじゅ ホエールボート/ほえーるぼーと 被昇天大聖堂/ひしょうてんだいせいどう 炭火で丸ごと焼くブレッドフルーツ/すみびでまるごとやくぶれっどふるーつ ジャックフィッシュ/じゃっくふぃっしゅ
        アロールート/あろーるーと 青と黄の羽を揺らす固有種のオウム/あおときのはねをゆらすこゆうしゅのおうむ ムスティク島/むすてぃくとう 礁の浅瀬に並ぶ白いヨット群/しょうのあさせにならぶしろいよっとぐん ダークビューの滝/だーくびゅーのたき
      `,
      18: `
        ギャリソンの競馬場/ぎゃりそんのけいばじょう ブリッジタウン/ぶりっじたうん 羽根を回す石造りの製糖風車/はねをまわすいしづくりのせいとうふうしゃ バルバドス/ばるばどす オイスティンズ/おいすてぃんず
        バスシーバ/ばすしーば 荒波が削った巨岩スープボウル/あらなみがけずったきょがんすーぷぼうる ハリソン洞窟/はりそんどうくつ 聖ニコラス修道院/せいにこらすしゅうどういん 世界最古級のラム酒マウントゲイ/せかいさいこきゅうのらむしゅまうんとげい
        クロップオーバー/くろっぷおーばー トビウオ/とびうお 珊瑚石の壁で日差しを遮る民家/さんごいしのかべでひざしをさえぎるみんか クークー/くーくー バジャン/ばじゃん
        金曜夜に魚焼く港の屋台/きんようよるにさかなやくみなとのやたい カーライル湾/かーらいるわん マカロニパイ/まかろにぱい 海辺の崖に掘られたアニマルフラワー洞窟/うみべのがけにほられたあにまるふらわーどうくつ コンキース/こんきーす
      `,
      19: `
        ミレットの森で野鳥を探す/みれっとのもりでやちょうをさがす ピトン/ぴとん 熱泥が噴くサルファースプリングス/ねつでいがふくさるふぁーすぷりんぐす カストリーズ/かすとりーず マリゴ湾/まりごわん
        双子岩がそびえるスフリエール/ふたごいわがそびえるすふりえーる ピジョン島/ぴじょんとう タマリンド/たまりんど 甘酸っぱい実を煮詰めた瓶ジャム/あまずっぱいみをにつめたびんじゃむ カドリール/かどりーる
        テトポール/てとぽーる アンスシャスタネ/あんすしゃすたね 金曜夜に炭火が賑わう漁村/きんようよるにすみびがにぎわうぎょそん マドラス衣装/まどらすいしょう グロスアイレット/ぐろすあいれっと
        セントルシア/せんとるしあ セントルシアオウム/せんとるしあおうむ 鮮やかな頭巾を結ぶクレオール祭/あざやかなずきんをむすぶくれおーるさい デレクウォルコット/でれくうぉるこっと 青バナナと塩鱈/あおばななとしおだら
      `,
      20: `
        ワイツクブリ遊歩道/わいつくぶりゆうほどう 沖合で息継ぎするマッコウクジラ/おきあいでいきつぎするまっこうくじら ロゾー/ろぞー シセロウ/しせろう カリナゴ/かりなご
        海中で泡が湧くシャンペーン礁/かいちゅうであわがわくしゃんぺーんしょう ボイリング湖/ぼいりんぐこ ブヨン/ぶよん ベレ踊り/べれおどり 二筋落ちるトラファルガー滝/ふたすじおちるとらふぁるがーたき
        ラルーマ/らるーま スコッツヘッド/すこっつへっど インディアン川/いんでぃあんがわ 先住民が芦を細く裂き編む籠/せんじゅうみんがあしをほそくさきあむかご ティトゥ峡谷/てぃとぅきょうこく
        国旗中央に描く紫色の野鳥/こっきちゅうおうにえがくむらさきいろのやちょう エメラルドプール/えめらるどぷーる カブリッツ公園/かぶりっつこうえん モルヌトロワピトン/もるぬとろわぴとん ドミニカ国/どみにかこく
      `,
      21: `
        船を傾けて修理したネルソン造船所/ふねをかたむけてしゅうりしたねるそんぞうせんじょ セントジョンズ/せんとじょんず バーブーダのホーン洞窟/ばーぶーだのほーんどうくつ コドリントン/こどりんとん ファンジー/ふぁんじー
        ドゥカナ/どぅかな ホラガイ/ほらがい 沖合の無人島レドンダ/おきあいのむじんとうれどんだ アンティグア・バーブーダ/あんてぃぐあばーぶーだ ディッケンソン湾/でぃっけんそんわん
        毎日別の浜を巡れる海/まいにちべつのはまをめぐれるうみ シャーリーハイツ/しゃーりーはいつ ジョリーハーバー/じょりーはーばー デビルズブリッジ/でびるずぶりっじ 赤い喉を膨らませるグンカンドリ/あかいのどをふくらませるぐんかんどり
        ソルトフィッシュ/そるとふぃっしゅ ボギーピーク/ぼぎーぴーく 春の帆船が集うイングリッシュ港/はるのはんせんがつどういんぐりっしゅこう ブラックパイナップル/ぶらっくぱいなっぷる ベティーズホープに残る製糖風車/べてぃーずほーぷにのこるせいとうふうしゃ
      `,
      22: `
        サトウキビを運んだ線路を観光列車が走る/さとうきびをはこんだせんろをかんこうれっしゃがはしる バセテール/ばせてーる チャールズタウン/ちゃーるずたうん 西インドのジブラルタル要塞/にしいんどのじぶらるたるようさい リアムイガ山/りあむいがさん
        チャールズ砦/ちゃーるずとりで ピニービーチ/ぴにーびーち ネービス山にかかる雲/ねーびすさんにかかるくも フリゲート湾/ふりげーとわん ペリカン/ぺりかん
        バティック/ばてぃっく 二つの海を一望する細い尾根/ふたつのうみをいちぼうするほそいおね ロムニーマナー/ろむにーまなー ブラックロック/ぶらっくろっく 火山灰の岸辺を打つ白い波/かざんばいのきしべをうつしろいなみ
        ゴートウォーター/ごーとうぉーたー ベルベットモンキー/べるべっともんきー バス温泉/ばすおんせん セントクリストファー・ネービス/せんとくりすとふぁーねびす ハミルトン生家の石造りの館/はみるとんせいかのいしづくりのやかた
      `,
      23: `
        島の固有種ソレノドン/しまのこゆうしゅそれのどん サントドミンゴ/さんとどみんご 新大陸最古の大聖堂が建つ街/しんたいりくさいこのだいせいどうがたつまち オサマ砦/おさまとりで サンコーチョ/さんこーちょ
        ラリマール/らりまーる エンリキージョ湖の塩水/えんりきーじょこのえんすい マングー/まんぐー バチャータ/ばちゃーた グイラ/ぐいら
        洞窟奥に三つの泉が湧く公園/どうくつおくにみっつのいずみがわくこうえん カサベ/かさべ サオナ島/さおなとう シバオ/しばお 冬のサマナ湾に来る鯨の親子/ふゆのさまなわんにくるくじらのおやこ
        ピコドゥアルテ/ぴこどぅあるて エルコンデ通り/えるこんでどおり ラスダマス通り/らすだますどおり ドミニカ共和国/どみにかきょうわこく アンバーに閉じ込められた虫/あんばーにとじこめられたむし
      `,
      24: `
        ラミエの石塁/らみえのせきるい ミロ/みろ カパイシアン/かぱいしあん 険しい峰に築くシタデル要塞/けわしいみねにきずくしたでるようさい ジャクメル/じゃくめる
        ケンスコフ/けんすこふ 元日に独立を祝う南瓜スープ/がんじつにどくりつをいわうかぼちゃすーぷ アルティボニット/あるてぃぼにっと ティマリスの辛いソース/てぃまりすのからいそーす ドラペ/どらぺ
        ドラム缶を彫り抜く鉄の細工/どらむかんをほりぬくてつのさいく カナバル/かなばる コンパ/こんぱ 張り子の極彩色仮面が舞う町/はりこのごくさいしょくかめんがまうまち グリオ/ぐりお
        ピクリズ/ぴくりず 山に広がるマカヤの雲霧林/やまにひろがるまかやのうんむりん 車体に絵を描く派手な乗合バス/しゃたいにえをえがくはでなのりあいばす サンスーシ宮殿/さんすーしきゅうでん ハイチ/はいち
      `,
      25: `
        ポートロイヤルの沈んだ街路/ぽーとろいやるのしずんだがいろ キングストン/きんぐすとん 階段状の岩肌を落ちる名瀑/かいだんじょうのいわはだをおちるめいばく モンテゴベイ/もんてごべい ネグリル/ねぐりる
        霧が育む急斜面の珈琲農園/きりがはぐくむきゅうしゃめんのこーひーのうえん オーチョリオス/おーちょりおす ジャマイカ/じゃまいか 香辛料に漬けた鶏を炭で燻す/こうしんりょうにつけたとりをすみでいぶす ボブスレー/ぼぶすれー
        ニャビンギ/にゃびんぎ パトワ/ぱとわ 重低音を響かせて重ね録るダブ/じゅうていおんをひびかせてかさねどるだぶ ヤムイモ/やむいも ルーツレゲエ/るーつれげえ
        アキーと塩タラを合わせる朝食/あきーとしおたらをあわせるちょうしょく 赤い嘴と長い尾羽を持つ国鳥/あかいくちばしとながいおばねをもつこくちょう デヴォンハウス/でゔぉんはうす 竹の筏でゆっくり下る清流/たけのいかだでゆっくりくだるせいりゅう ブルーマウンテン/ぶるーまうんてん
      `,
      26: `
        エグズーマの海を守る禁漁区/えぐずーまのうみをまもるきんりょうく 赤白の縞模様が照らす灯台/あかしろのしまもようがてらすとうだい ナッソー/なっそー エグズーマ/えぐずーま エルーセラ/えるーせら
        有孔虫の殻が砂を桃色に染める/ゆうこうちゅうのからがすなをももいろにそめる ホープタウン/ほーぷたうん アバコ諸島/あばこしょとう アンドロス島/あんどろすとう 細い橋が分ける静かな海と荒波/ほそいはしがわけるしずかなうみとあらなみ
        コンク貝/こんくがい ジャンカヌー/じゃんかぬー アバコの松林で見かけるインコ/あばこのまつばやしでみかけるいんこ バハマ/ばはま ブルーマーリン/ぶるーまーりん
        チキンソース/ちきんそーす 岩を削り抜いた女王の階段/いわをけずりぬいたじょおうのかいだん グアバダフ/ぐあばだふ 澄んだ浅瀬を泳ぐ子豚の楽園/すんだあさせをおよぐこぶたのらくえん エルボーキー/えるぼーきー
      `,
      27: `
        グランマに残る海岸段丘/ぐらんまにのこるかいがんだんきゅう ハバナ/はばな トリニダー/とりにだー 夕暮れの堤防マレコンに波が舞う/ゆうぐれのていぼうまれこんになみがまう ビニャーレス/びにゃーれす
        カヨココ/かよここ 五十年代の丸い車が走る市街/ごじゅうねんだいのまるいくるまがはしるしがい カピトリオ/かぴとりお モロ要塞/もろようさい プラド通り/ぷらどどおり
        丸い石灰岩の丘が並ぶ渓谷/まるいせっかいがんのおかがならぶけいこく ソン/そん モヒート/もひーと グアヤベラ/ぐあやべら 三色の羽が国旗と合う国鳥/さんしょくのはねがこっきとあうこくちょう
        ロパビエハ/ろぱびえは トレスギター/とれすぎたー マタンサスの橋のたもと/またんさすのはしのたもと カマグエイの水甕/かまぐえいのみずがめ キューバ/きゅーば
      `,
      28: `
        コイバ島/こいばとう ボケテ/ぼけて 巨大な閘門で水位を揃える運河/きょだいなこうもんですいいをそろえるうんが チリキ/ちりき ダリエン/だりえん
        電気機関車が大型船を導く/でんききかんしゃがおおがたせんをみちびく ガトゥン湖/がとぅんこ コロン港/ころんこう カスコビエホ/かすこびえほ 何枚も布を重ねて縫うモラ/なんまいもぬのをかさねてぬうもら
        パナマ地峡/ぱなまちきょう ペドロミゲル/ぺどろみげる バル火山/ばるかざん ポルトベロの石造りの税関/ぽるとべろのいしづくりのぜいかん パタコン/ぱたこん
        カリマニョーラ/かりまにょーら ポジェラの刺繍/ぽじぇらのししゅう パナマ/ぱなま ゲイシャコーヒー/げいしゃこーひー 森に棲む黄金色の小さな蛙/もりにすむおうごんいろのちいさなかえる
      `,
      29: `
        ディキスの石球/でぃきすのせっきゅう サンホセ/さんほせ モンテベルデ/もんてべるで 金属のように光る青いモルフォ蝶/きんぞくのようにひかるあおいもるふぉちょう 雲霧林/うんむりん
        アレナル山/あれなるさん 木枠と布袋で淹れる珈琲/きわくとぬのぶくろでいれるこーひー ポアス/ぽあす リモン/りもん オロシ渓谷/おろしけいこく
        鮮やかに絵付けした木製の牛車/あざやかにえつけしたもくせいのぎっしゃ トルトゥゲーロ/とるとぅげーろ ガジョピント/がじょぴんと ナマケモノ/なまけもの コスタリカ/こすたりか
        グアナカステの乾燥林/ぐあなかすてのかんそうりん タラマンカ山脈/たらまんかさんみゃく 二本の川が交わり水色に染まる/にほんのかわがまじわりみずいろにそまる アカメアマガエル/あかめあまがえる 穏やかな日々を願う合言葉/おだやかなひびをねがうあいことば
      `,
      30: `
        レオンビエホの遺構/れおんびえほのいこう 火山灰の斜面を板で滑り降りる/かざんばいのしゃめんをいたですべりおりる マナグア/まなぐあ オメテペ島/おめてぺとう マサヤ火山/まさやかざん
        樹間に鳴くグアルダバランコ/じゅかんになくぐあるだばらんこ セロネグロ/せろねぐろ ソモト峡谷/そもときょうこく アポヨ潟/あぽよがた ニカラグア/にからぐあ
        レオン大聖堂/れおんだいせいどう ルベンダリオ/るべんだりお パロデマヨ/ぱろでまよ ソレンティナメの島を描く画家/それんてぃなめのしまをえがくがか ビゴロン/びごろん
        ナカタマル/なかたまる 黄色の教会と彩色壁の古都/きいろのきょうかいとさいしょくかべのこと グエグエンセ/ぐえぐえんせ サパテラ島の石像/さぱてらとうのせきぞう インディオビエホ/いんでぃおびえほ
      `,
      31: `
        リオプラタノの流域/りおぷらたののりゅういき テグシガルパ/てぐしがるぱ コパン/こぱん 二千超の文字を刻んだ石の階段/にせんちょうのもじをきざんだいしのかいだん ロアタン島/ろあたんとう
        ヨホア湖/よほあこ ラセイバ/らせいば 高浮き彫りで名高い古典期石碑/たかうきぼりでなだかいこてんきせきひ ピコボニート/ぴこぼにーと ウルア川/うるあがわ
        スーラ盆地/すーらぼんち ホンジュラス/ほんじゅらす ガリフナ/がりふな バレアーダ/ばれあーだ カリブ沿岸で太鼓と踊るプンタ/かりぶえんがんでたいことおどるぷんた
        コマヤグア/こまやぐあ オモア砦/おもあとりで 薪窯で黒く焼くレンカの土器/まきがまでくろくやくれんかのどき アナフレ/あなふれ 珊瑚礁の沖に巨魚が集う島/さんごしょうのおきにきょぎょがつどうしま
      `,
      32: `
        溶岩礫を踏んでサンタアナ火山を登る/ようがんれきをふんでさんたあなかざんをのぼる 火山灰の下に残る古代の集落/かざんばいのしたにのこるこだいのしゅうらく サンサルバドル/さんさるばどる イロパンゴ/いろぱんご スチトト/すちとと
        トロゴス/とろごす 花と珈琲畑を辿る高原の道/はなとこーひーばたけをたどるこうげんのみち ププサ/ぷぷさ クルティード/くるてぃーど タスマル/たすまる
        かつて海の灯台と呼ばれた火山/かつてうみのとうだいとよばれたかざん エルトゥンコ/えるとぅんこ レンパ川/れんぱがわ フォンセカ湾/ふぉんせかわん エルサルバドル/えるさるばどる
        マキリシュアト/まきりしゅあと コアテペケ湖/こあてぺけこ 明るい幾何学模様の民芸の町/あかるいきかがくもようのみんげいのまち バルサモの香る樹脂/ばるさものかおるじゅし 青葉を桶に浸し鮮やかな藍を得る/あおばをおけにひたしあざやかなあいをえる
      `,
      33: `
        キリグアの巨大石碑/きりぐあのきょだいせきひ ティカル/てぃかる 黄色いアーチ越しに噴煙が上がる/きいろいあーちごしにふんえんがあがる マリンバ/まりんば ペピアン/ぺぴあん
        ウィピル/うぃぴる 密林の上に突き出る階段神殿/みつりんのうえにつきでるかいだんしんでん カクイック/かくいっく ポポルヴフ/ぽぽるゔふ ケツァール/けつぁーる
        色粉と花びらを敷く春の祭礼/いろことはなびらをしくはるのさいれい リオドゥルセ/りおどぅるせ アティトラン湖/あてぃとらんこ チチカステナンゴ/ちちかすてなんご 段丘に緑の天然プールが並ぶ/だんきゅうにみどりのてんねんぷーるがならぶ
        洞窟を流れるカンデラリア川/どうくつをながれるかんでらりあがわ コバンの蘭/こばんのらん 深緑の尾羽が舞う名を持つ通貨/ふかみどりのおばねがまうなをもつつうか グアテマラ/ぐあてまら 聖堂の階段で香を焚き開く市場/せいどうのかいだんでこうをたきひらくいちば
      `,
      34: `
        国旗の中央で木こりが支える盾/こっきのちゅうおうできこりがささえるたて ベルモパン/べるもぱん 青い陥没穴に鍾乳石が並ぶ/あおいかんぼつけつにしょうにゅうせきがならぶ ラマナイ/らまない キーカーカー/きーかーかー
        ホプキンス/ほぷきんす 手動で回す鉄製のスイング橋/しゅどうでまわすてっせいのすいんぐばし プラセンシア/ぷらせんしあ カヨ地区/かよちく カラコル遺跡/からこるいせき
        北半球最大級の珊瑚礁の海/きたはんきゅうさいだいきゅうのさんごしょうのうみ ハーフムーンキー/はーふむーんきー フライジャック/ふらいじゃっく サルブテス/さるぶてす ライトハウスリーフ/らいとはうすりーふ
        カシューナッツの産地クルックドツリー/かしゅーなっつのさんちくるっくどつりー シュナントゥニッチ/しゅなんとぅにっち 奥地の保護区にジャガーが棲む/おくちのほごくにじゃがーがすむ ベリーズ/べりーず 赤い足の海鳥が椰子林を飛ぶ/あかいあしのうみどりがやしりんをとぶ
      `,
      35: `
        モナルカ蝶が冬を越す森/もなるかちょうがふゆをこすもり オアハカ/おあはか メキシコ/めきしこ ウシュマル/うしゅまる 青空に橙の切り紙が揺れる/あおぞらにだいだいのきりがみがゆれる
        グアナフアト/ぐあなふあと ルチャリブレ/るちゃりぶれ マリアッチ/まりあっち 紫の花並木が春を告げる/むらさきのはななみきがはるをつげる アホロートル/あほろーとる
        チポトレ/ちぽとれ 天井が崩れた石灰台地の泉/てんじょうがくずれたせっかいだいちのいずみ アレブリヘ/あれぶりへ テキーラの畑で竜舌蘭を刈る/てきーらのはたけでりゅうぜつらんをかる 石の輪が残る球技場/いしのわがのこるきゅうぎじょう
        タラベラ焼き/たらべらやき モレポブラーノ/もれぽぶらーの 羽毛の蛇を刻んだ神殿/うもうのへびをきざんだしんでん 花船で陽気な楽団が奏でる運河/はなぶねでようきながくだんがかなでるうんが ベジャスアルテス/べじゃすあるてす
      `,
    },
  };

  const commonLists = new Map();
  const localLists = new Map();

  function lengthOrder(pairs) {
    const Engine = typeof module === "undefined"
      ? RomajiEngine : require("../tools/typing/romaji-engine.cjs").RomajiEngine;
    return pairs.map(pair => ({pair, keys: new Engine(pair[1]).canonicalLength}))
      .sort((a, b) => a.keys - b.keys);
  }

  function commonList(stage, role) {
    const group = rolePack[role] ?? "guard";
    const fieldAllowed = stage.number > 2;
    const key = [group, fieldAllowed, Boolean(stage.boss)].join("/");
    if (!commonLists.has(key)) {
      const pairs = [...short, ...columns[group]];
      if (fieldAllowed) pairs.push(...field);
      if (stage.boss) pairs.push(...bossWords);
      commonLists.set(key, lengthOrder(pairs));
    }
    return commonLists.get(key);
  }

  function localList({country, id}) {
    const key = country + "/" + id;
    if (!localLists.has(key)) {
      const prompts = localPrompts[country]?.[id];
      if (!prompts) return null;
      localLists.set(key, lengthOrder(words(prompts)));
    }
    return localLists.get(key);
  }

  function lengthDraw(list, random, first) {
    const shown = new Set(first ? [first] : []);
    const spread = Math.max(1, (list.at(-1).keys - list[0].keys) / 5);
    let last = first;
    return tpm => {
      if (shown.size === list.length) shown.clear();
      const position = Math.max(0, Math.min(tpm || 0, 300)) / 300;
      const target = list[Math.round(position * (list.length - 1))].keys;
      const weights = list.map(({pair, keys}) => {
        if (pair === last || shown.has(pair)) return 0;
        const distance = Math.abs(keys - target) / spread;
        return 1 / (1 + distance ** 4);
      });
      let draw = random() * weights.reduce((sum, weight) => sum + weight, 0);
      const index = weights.findIndex(weight => (draw -= weight) < 0);
      last = list[index].pair;
      shown.add(last);
      return last;
    };
  }

  function deck(stage, role, seed, initialTpm = 0) {
    const first = stage.number === 1 ? short[0] : null;
    const random = () => {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return seed / 4294967296;
    };
    const drawCommon = lengthDraw(commonList(stage, role), random, first);
    const regional = localList(stage);
    const drawLocal = regional && lengthDraw(regional, random);

    // 10題の内訳を共通7・ご当地3とし、残り枠から種別を先に抽選する。
    let commonLeft = first ? 6 : 7;
    let localLeft = 3;
    function next(tpm = initialTpm) {
      if (!drawLocal) return drawCommon(tpm);
      if (commonLeft + localLeft === 0) {
        commonLeft = 7;
        localLeft = 3;
      }
      if (random() * (commonLeft + localLeft) < localLeft) {
        localLeft--;
        return drawLocal(tpm);
      }
      commonLeft--;
      return drawCommon(tpm);
    }
    return {first: first ?? next(), next};
  }

  function dayKey(date = new Date()) {
    return [date.getFullYear(), date.getMonth() + 1, date.getDate()]
      .map((part, i) => i ? String(part).padStart(2, "0") : String(part)).join("-");
  }
  function daySeed(day) {
    let hash = 2166136261;
    for (const ch of day) hash = Math.imul(hash ^ ch.charCodeAt(0), 16777619);
    return hash >>> 0;
  }
  const drills = [
    {name: "密集陣を崩せ", enemy: "rush", ally: "area"},
    {name: "城門を突破せよ", enemy: "guard", ally: "siege"},
    {name: "前衛を押し返せ", enemy: "siege", ally: "rush"},
    {name: "後列を守り抜け", enemy: "area", ally: "guard"},
  ];
  function daily(day) {
    const seed = daySeed(day);
    return {...drills[seed % drills.length], seed, day, limit: 90};
  }
  const drillIncomeTpm = [0, 40, 60, 80, 100, 140, 200, 275, 400];
  const drillIncome = {
    area: [0, 7, 13.5, 20, 26.5, 40, 59, 77, 82],
    siege: [0, 7.5, 12, 17, 22, 30, 44, 60, 73],
    guard: [0, 6.5, 11.5, 16, 20.5, 29, 43, 54, 58],
    rush: [0, 7.5, 13, 18, 23.5, 35, 52, 72, 75],
  };
  function exerciseDifficulty(baseTpm, losses, enemy) {
    const retryFactor = 0.9 ** losses;
    const tpm = Math.min(235, Math.max(0, baseTpm)) * retryFactor;
    const initialCost = Math.round(tpm * 0.35);
    const cappedTpm = Math.min(400, Math.max(0, baseTpm));
    if (cappedTpm === 0) return {initialCost, income: 0};
    const upper = drillIncomeTpm.findIndex(point => point >= cappedTpm);
    const lowerTpm = drillIncomeTpm[upper - 1];
    const fraction = (cappedTpm - lowerTpm) / (drillIncomeTpm[upper] - lowerTpm);
    const [low, high] = [drillIncome[enemy][upper - 1], drillIncome[enemy][upper]];
    return {initialCost, income: (low + (high - low) * fraction) * retryFactor};
  }
  const fullCharge = 6;
  function scorecard() {
    return {correct: 0, misses: 0, words: 0, clean: true, chain: 0, longest: 0, charge: 0, orders: 0};
  }
  function strike(score, result) {
    if (!result.accepted) {
      score.misses++;
      score.clean = false;
      score.chain = 0;
      return;
    }
    score.correct++;
    if (!result.completed) return;
    score.words++;
    score.chain = score.clean ? score.chain + 1 : 0;
    score.longest = Math.max(score.longest, score.chain);
    score.charge = Math.min(fullCharge, score.charge + (score.clean ? 2 : 1));
    score.clean = true;
  }
  function metrics(score, seconds) {
    const total = score.correct + score.misses;
    const accuracy = total ? Math.floor(100 * score.correct / total) : 0;
    return {accuracy, kpm: seconds > 0 ? Math.round(score.correct * 60 / seconds) : 0,
      precision: score.words >= 3 && accuracy >= 95, command: score.orders > 0};
  }
  return {deck, dayKey, daily, exerciseDifficulty, fullCharge, scorecard, strike, metrics};
})();
if (typeof module !== "undefined") module.exports = FieldOrders;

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
const conquered = mainCampaignCountries.every(key => clearedFront(profile,key));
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
  document.querySelector(".objective").textContent = "本編の全拠点を制圧。各戦線に再出撃して、残る勲章を獲得できます。";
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

});
