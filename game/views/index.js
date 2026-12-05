GameApp.register("index.html", {"title":"打鍵戦線｜作戦本部","styles":[{"href":"game/command-shell.css?v=216b89046235"},{"href":"game/headquarters.css?v=edd1d9e4d7fe"},{"href":"game/players.css?v=85fbd2d5bc4d"},{"href":"game/keyboard.css?v=d15d8ab932df"}],"attributes":[],"html":"\n  <header class=\"mast\" data-screen=\"home\"></header>\n  <main class=\"shell\" id=\"main\">\n    <section class=\"hero\" aria-labelledby=\"title\">\n      <img id=\"target-scenery\" class=\"hero-image\" width=\"1440\" height=\"480\" alt=\"\" decoding=\"async\" fetchpriority=\"high\">\n      <div class=\"hero-content\">\n        <p class=\"theatre\"><span></span><b id=\"front-name\">日本戦線</b> <i>/</i> 拠点攻略</p>\n        <h1 id=\"title\">打鍵戦線</h1>\n        <p class=\"objective\">文字を打って部隊を送り出し、敵拠点を制圧せよ。</p>\n        <div class=\"hero-actions\"><a class=\"launch\" id=\"launch\" aria-keyshortcuts=\"S\" data-key-start=\"\" href=\"game/japan-stage-map.html\">前線へ出撃 <span aria-hidden=\"true\">→</span></a><button class=\"how\" id=\"open-help\" aria-keyshortcuts=\"H\">遊び方</button></div>\n      </div>\n      <div class=\"target-tab\"><span class=\"target-mark\" aria-hidden=\"true\"></span><div><small id=\"target-index\"></small><strong id=\"target-place\"></strong><span id=\"target-enemy-level\"></span><span id=\"target-landmark\"></span></div></div>\n    </section>\n    <section class=\"war-status\" aria-label=\"戦線の記録\">\n      <div class=\"campaign-progress\"><div><span class=\"status-light\"></span><strong id=\"clear-label\">制圧した拠点</strong><b id=\"clear-stat\">0 <small>/ 47</small></b></div><progress id=\"clear-meter\" max=\"47\" value=\"0\" aria-label=\"制圧した拠点数\"></progress></div>\n      <div class=\"war-stat\"><span>獲得勲章</span><b id=\"medal-stat\">0</b></div><div class=\"war-stat\"><span>仲間</span><b id=\"unit-stat\">5</b></div>\n      <button class=\"text-button\" id=\"open-records\" aria-keyshortcuts=\"G\">戦績を見る <span aria-hidden=\"true\">↗</span></button>\n    </section>\n    <div class=\"operations\">\n      <section class=\"squad-pane\" aria-labelledby=\"squad-title\">\n        <header class=\"panel-top\"><h2 id=\"squad-title\"><i class=\"section-mark\" aria-hidden=\"true\"></i>出撃部隊</h2><a class=\"text-button\" id=\"team-link\" href=\"game/formation.html\">編成・育成 <span aria-hidden=\"true\">→</span></a></header>\n        <ul class=\"squad\" id=\"squad\"></ul>\n      </section>\n      <section class=\"drill-pane\" aria-labelledby=\"drill-title\">\n        <div class=\"radar\" aria-hidden=\"true\"><i></i><b></b></div>\n        <div class=\"drill-info\">\n          <p class=\"drill-label\"><span></span>日替わり演習 <time id=\"drill-date\"></time></p>\n          <h2 id=\"drill-title\"></h2>\n          <p id=\"drill-brief\">貸与部隊で挑む、90秒の拠点戦。</p>\n          <div class=\"drill-footer\" id=\"drill-footer\" hidden=\"\">\n            <a id=\"drill-link\" aria-keyshortcuts=\";\" class=\"drill-action\" href=\"game/battle.html\">演習に出撃 <span aria-hidden=\"true\">→</span></a>\n            <div class=\"drill-reward\"><span>クリア報酬</span><strong><span id=\"drill-reward-xp\"></span> <small>EXP</small></strong></div>\n          </div>\n        </div>\n      </section>\n    </div>\n    <noscript>ゲームを遊ぶにはJavaScriptを有効にしてください。</noscript>\n  </main>\n  \n  \n  \n  \n  \n  \n  \n  <template id=\"campaign-screen\" data-players=\"home\"></template>\n  \n\n\n"}, function* (screenLife) {
"use strict";
const {location, history, requestAnimationFrame, cancelAnimationFrame, setTimeout, clearTimeout, ResizeObserver} = screenLife;
"use strict";

const campaignLevels = {
  japan: {name: "日本", count: 47, offset: 0, firstEnemy: 1, lastEnemy: 20, allyCap: 30},
  usa: {name: "アメリカ", count: 50, offset: 47, firstEnemy: 21, lastEnemy: 40, allyCap: 50},
  eu: {name: "ヨーロッパ", count: 45, offset: 97, firstEnemy: 41, lastEnemy: 60, allyCap: 70},
  asia: {name: "アジア", count: 46, offset: 142, firstEnemy: 61, lastEnemy: 80, allyCap: 90},
};
const campaignCountries = Object.keys(campaignLevels);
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
  return campaignCountries.find(country => !clearedFront(progress, country)) ?? campaignCountries.at(-1);
}
function frontUnlocked(progress, country) {
  return campaignCountries.indexOf(country) <= campaignCountries.indexOf(activeCountry(progress));
}

// 地方ボスの拠点IDに増援回数を割り当てる。
const bossWavesByArea = {
  japan: {40: 1, 34: 1, 36: 2, 24: 2, 22: 3, 9: 3, 2: 2, 1: 4},
  usa: {42: 1, 38: 2, 48: 2, 53: 3, 2: 2, 15: 4},
  eu: {5: 1, 9: 2, 15: 2, 20: 2, 24: 3, 28: 3, 45: 4},
  asia: {10: 1, 17: 2, 22: 2, 31: 2, 36: 3, 42: 3, 46: 4},
};

function bossWaveCount(stage) {
  return stage?.boss ? bossWavesByArea[stage.country]?.[stage.id] ?? 1 : 0;
}

function stageVictoryXp(stage) {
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
  return progress.exerciseDays[day] ?? {day, won: false, losses: 0, attempts: 0};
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
  return campaignLevels[activeCountry(progress)].allyCap;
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

function claimHometownVictory(progress, unit) {
  const mission = hometownMission(progress, unit);
  if (!mission || progress.levels[unit] !== mission.level) return false;
  progress.levels[unit] = mission.nextLevel;
  progress.experience += stageVictoryXp(mission.origin);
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
    const ids = country !== "japan" && guards.length < 5 ? guards.concat(starters.slice(0, 5 - guards.length).map(unit => unit.id)) : guards;
    const target = firstEnemy + (lastEnemy - firstEnemy) * index / Math.max(1, stages.length - 1);
    const total = Math.round(target * ids.length);
    const base = Math.floor(total / ids.length);
    const extra = total % ids.length;
    return {
      ...stage, country, number, frontNumber: index + 1, averageEnemyLevel: total / ids.length,
      xp: 220 + (number - 1) * 30 + (stage.boss ? 90 : 0),
      enemies: ids.map((id, slot) => ({id, level: base + (slot < extra ? 1 : 0)})),
    };
  });
}

function stageAvailable(stages, id, cleared) {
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
      const members = [...new Set([...starters, ...list(saved.members, 200)])];
      const assigned = new Set();
      const slots = Array.from({length: 5}, (_, index) => {
        const id = saved.slots?.[index];
        if (!members.includes(id) || assigned.has(id)) return null;
        assigned.add(id);
        return id;
      });
      const guide = saved.sortieGuide;
      return {
        revision: saved.revision, members, slots, ...readFront(saved, frontIds.japan), ...otherFronts(saved),
        sortieGuide: guide && frontIds[guide.country]?.has?.(guide.id) &&
          Array.isArray(guide.enemies) && guide.enemies.length > 0 && guide.enemies.every(text => typeof text === "string") &&
          ["types", "roles", "pick"].every(key => typeof guide[key] === "string") ? guide : null,
        seen: list(saved.seen, 200), experience: positive(saved.experience, maxCampaignExperience) ? saved.experience : 0,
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
    revision: 0, members: [...starters], slots: [...starters], cleared: [], seen: [],
    levels: {}, experience: 0, mapGuide: false, battleGuide: false, records: {}, ...otherFronts(null),
    volume: .6, touchKeys: null, guidePosition: "field", levelGrowth: "curve", exerciseDays: {},
  };

  function persist() {
    GamePlayers.put(player, {name, progress: state});
  }
  if (!stored && state.members.length) persist();
  function sync() {
    const newest = readStored();
    if (!newest || newest.revision <= state.revision) return false;
    Object.assign(state, newest);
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

if (typeof module !== "undefined") module.exports = {campaignCountries, campaignStages, stageAvailable, allyLevelCap, allyLevel, bossWaveCount, updateTypingPace, exerciseRewardXp, exerciseRewardMultiplier, readExerciseDays};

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
    今は動くな/いまはうごくな 灯りを消すな/あかりをけすな 列から離れるな/れつからはなれるな 前を塞ぐな/まえをふさぐな 足跡を追うな/あしあとをおうな
    水を分け合う/みずをわけあう 荷を預かる/にをあずかる 明かりをともす/あかりをともす 合流地点で休む/ごうりゅうちてんでやすむ 余った縄を回収/あまったなわをかいしゅう
    急がず整列/いそがずせいれつ 予備の旗を用意/よびのはたをようい 橋の前で整列/はしのまえでせいれつ 雨具を確認/あまぐをかくにん 入口に目印/いりぐちにめじるし
    全員そろった/ぜんいんそろった 風向きが変わった/かざむきがかわった 日が落ちてきた/ひがおちてきた 道がぬかるむ/みちがぬかるむ 雲が切れた/くもがきれた
    深追いは不要/ふかおいはふよう 移動は見合わせ/いどうはみあわせ 急ぎの荷は先に/いそぎのにはさきに 続きは夜明けに/つづきはよあけに 返事は短く/へんじはみじかく
    指示は一つずつ/しじはひとつずつ 用具を元の場所に/ようぐをもとのばしょに 合図は笛で/あいずはふえで 変更は伝令に/へんこうはでんれいに 荷物はこちら/にもつはこちら
    地図を広げよう/ちずをひろげよう 交代は順番に/こうたいはじゅんばんに 次の班に任せよう/つぎのはんにまかせよう 先に水を飲もう/さきにみずをのもう ここで息を整えよう/ここでいきをととのえよう
    交差点で待ち合わせ/こうさてんでまちあわせ 道端で小休止/みちばたでしょうきゅうし 坂の上で点呼/さかのうえでてんこ 林の手前で合流/はやしのてまえでごうりゅう 丘のふもとで集合/おかのふもとでしゅうごう
    二列になってくれ/にれつになってくれ 先頭はゆっくり/せんとうはゆっくり 後ろも聞こえるか/うしろもきこえるか 伝令は着いたか/でんれいはついたか 列は見えるか/れつはみえるか
    門の前で止まる/もんのまえでとまる 手前で折り返す/てまえでおりかえす 階段で詰めない/かいだんでつめない 坂の途中で止めない/さかのとちゅうでとめない 濡れた石を踏まない/ぬれたいしをふまない
    草むらを抜けて/くさむらをぬけて 坂を上りきって/さかをのぼりきって 風を背に受けて/かぜをせにうけて 路地の角を曲がって/ろじのかどをまがって 手すりにつかまって/てすりにつかまって
    伝令の帰りを待て/でんれいのかえりをまて 東を見張れ/ひがしをみはれ 笛で知らせろ/ふえでしらせろ 誘導役に続け/ゆうどうやくにつづけ 足元を照らせ/あしもとをてらせ
    遠くに物音/とおくにものおと 尾根に人影/おねにひとかげ 谷に反響/たににはんきょう 山の端に光/やまのはにひかり 対岸に煙/たいがんにけむり
    各班に水を配ろう/かくはんにみずをくばろう 高い場所に移ろう/たかいばしょにうつろう 旗の位置を変えよう/はたのいちをかえよう 荷の重さをそろえる/にのおもさをそろえる 縄をひとまとめに/なわをひとまとめに
    予定通り/よていどおり 分担が決まった/ぶんたんがきまった 残りは二班/のこりはにはん 先頭と最後尾/せんとうとさいこうび 隊列に乱れなし/たいれつにみだれなし
    報告を受け取った/ほうこくをうけとった 応答があった/おうとうがあった 速さを落として/はやさをおとして 戻る道も覚えて/もどるみちもおぼえて 交代の時刻が来た/こうたいのじこくがきた
    日なたで乾かす/ひなたでかわかす 木陰に並ぶ/こかげにならぶ 流れをよく見る/ながれをよくみる 返事は届いている/へんじはとどいている ここは通行可能/ここはつうこうかのう
    続報をどうぞ/ぞくほうをどうぞ こちらは異状なし/こちらはいじょうなし
  `);
  const columns = {
    advance: words(`速攻/そっこう 先頭/せんとう 先陣/せんじん 突破/とっぱ 一気に進め/いっきにすすめ 先手を取れ/せんてをとれ 隙を突け/すきをつけ 足並みをそろえろ/あしなみをそろえろ 突破口を開け/とっぱこうをひらけ
      前進/ぜんしん 先遣隊/せんけんたい 駆け足/かけあし 行軍/こうぐん 突進/とっしん
      先導/せんどう 猛進/もうしん 追撃/ついげき 行く手/ゆくて 先回り/さきまわり
      味方が先行/みかたがせんこう 前線は前方/ぜんせんはぜんぽう 左へ抜けられる/ひだりへぬけられる 前方に広い道/ぜんぽうにひろいみち 坂を駆け上がる/さかをかけあがる
      道幅にゆとり/みちはばにゆとり 脇道は開通/わきみちはかいつう 先行班は到着/せんこうはんはとうちゃく 先頭から出発/せんとうからしゅっぱつ 合図と同時に/あいずとどうじに
      出口へ一直線/でぐちへいっちょくせん 左の列も前へ/ひだりのれつもまえへ 次の曲がり角まで/つぎのまがりかどまで 迷わず通過/まよわずつうか 先陣に続こう/せんじんにつづこう
      ここで追いつく/ここでおいつく 道を譲って/みちをゆずって 脚を緩めない/あしをゆるめない 前を見て走る/まえをみてはしる ここから小走り/ここからこばしり
      全速で駆けろ/ぜんそくでかけろ 先頭を譲れ/せんとうをゆずれ 歩幅を広げろ/ほはばをひろげろ いざ前進/いざぜんしん 橋を渡りきれ/はしをわたりきれ
      出遅れはないか/でおくれはないか 隊列は伸びたか/たいれつはのびたか 先頭は見える/せんとうはみえる 二班が追いついた/にはんがおいついた 進路が開けた/しんろがひらけた
      風より速く/かぜよりはやく
    `),
    guard: words(`防壁/ぼうへき 砦/とりで 門番/もんばん 城壁/じょうへき 壁を築け/かべをきずけ 盾を並べろ/たてをならべろ 前線を支えろ/ぜんせんをささえろ 拠点を固めろ/きょてんをかためろ 修復を急げ/しゅうふくをいそげ
      防衛/ぼうえい 護衛/ごえい 防備/ぼうび 関門/かんもん 背後/はいご
      持久/じきゅう 方陣/ほうじん 木柵/もくさく 石垣/いしがき 土塁/どるい
      盾はここへ/たてはここへ 堀の内側まで/ほりのうちがわまで 裏口に見張り/うらぐちにみはり 門扉にかんぬき/もんぴにかんぬき 石垣の上に旗/いしがきのうえにはた
      当番を決める/とうばんをきめる 板を打ち直す/いたをうちなおす 門の前を片づける/もんのまえをかたづける 段差を埋める/だんさをうめる 床を補強/ゆかをほきょう
      柵の修理は完了/さくのしゅうりはかんりょう 裏口は閉鎖中/うらぐちはへいさちゅう 門扉に異常なし/もんぴにいじょうなし 板が一枚足りない/いたがいちまいたりない 交代の班が来た/こうたいのはんがきた
      背中を任せる/せなかをまかせる 互いをかばう/たがいをかばう 門前は交代制/もんぜんはこうたいせい 休憩は一班ずつ/きゅうけいはいっぱんずつ 動きがあれば一報/うごきがあればいっぽう
      門は閉めたか/もんはしめたか 柵は揺れないか/さくはゆれないか 見張りを増やそう/みはりをふやそう 大盾で受けよう/おおだてでうけよう 持ち場を空けない/もちばをあけない
      その場を離れるな/そのばをはなれるな 門を閉じろ/もんをとじろ 石を積み直せ/いしをつみなおせ 床板に気をつけて/ゆかいたにきをつけて 足音に耳を澄まして/あしおとにみみをすまして
      守りは盤石/まもりはばんじゃく
    `),
    range: words(`後列/こうれつ 射程/しゃてい 高台/たかだい 遠方/えんぽう 距離を保て/きょりをたもて 後列を守れ/こうれつをまもれ 標的を確認/ひょうてきをかくにん 視界は良好/しかいはりょうこう 前衛を援護/ぜんえいをえんご
      遠目/とおめ 視界/しかい 目標/もくひょう 矢筒/やづつ 弓弦/ゆづる
      射手/しゃしゅ 小窓/こまど 見晴らし/みはらし 眼下/がんか 物見/ものみ
      望遠鏡を渡す/ぼうえんきょうをわたす 雲の切れ間を探す/くものきれまをさがす 影の長さを測る/かげのながさをはかる 弓弦を取り替える/ゆづるをとりかえる 双眼鏡をのぞく/そうがんきょうをのぞく
      丘の先に目印/おかのさきにめじるし 尾根の向こうに旗/おねのむこうにはた 川沿いに動き/かわぞいにうごき 岩の陰に味方/いわのかげにみかた 崖の下に道/がけのしたにみち
      中央だけが見える/ちゅうおうだけがみえる 霧が晴れてきた/きりがはれてきた 日差しが強まった/ひざしがつよまった 向かい風が弱い/むかいかぜがよわい 丘の頂は無人/おかのいただきはむじん
      矢筒の数を確認/やづつのかずをかくにん 夕暮れまで観測/ゆうぐれまでかんそく 続きを記録/つづきをきろく 距離は目測/きょりはもくそく 手前に目盛り/てまえにめもり
      屋根の上から/やねのうえから 日陰のうちに/ひかげのうちに 視界は十分か/しかいはじゅうぶんか 旗は見分けたか/はたはみわけたか 霧が切れるまで/きりがきれるまで
      風に気を配って/かぜにきをくばって 上から見渡そう/うえからみわたそう 望遠鏡を貸して/ぼうえんきょうをかして 窓辺に寄りすぎない/まどべによりすぎない 視界を遮るな/しかいをさえぎるな
      雲が流れるほうへ/くもがながれるほうへ
    `),
    support: words(`支援/しえん 通信/つうしん 救援/きゅうえん 妨害/ぼうがい 足止め/あしどめ 物資を運べ/ぶっしをはこべ 補給班を呼べ/ほきゅうはんをよべ 交代を知らせろ/こうたいをしらせろ 集中を切らすな/しゅうちゅうをきらすな
      糧食/りょうしょく 予備/よび 物資/ぶっし 整備/せいび 休養/きゅうよう
      担架/たんか 救護/きゅうご 薬箱/くすりばこ 荷札/にふだ 連絡/れんらく
      箱ごと運ぶ/はこごとはこぶ 荷札をつける/にふだをつける 帳面に書き込む/ちょうめんにかきこむ 毛布をたたむ/もうふをたたむ 水筒を満たす/すいとうをみたす
      道具がそろった/どうぐがそろった 荷車の車輪が回る/にぐるまのしゃりんがまわる 布が乾いた/ぬのがかわいた 水の用意はできた/みずのよういはできた 包みがほどけた/つつみがほどけた
      荷車を一台追加/にぐるまをいちだいついか 薬箱は手元に/くすりばこはてもとに 夕食は温かいうちに/ゆうしょくはあたたかいうちに 交代の班はこちらへ/こうたいのはんはこちらへ 替えの靴下をどうぞ/かえのくつしたをどうぞ
      洗い場は順番に/あらいばはじゅんばんに 予備の車輪は奥/よびのしゃりんはおく 毛布は一人一枚/もうふはひとりいちまい 荷は一往復分/にはいちおうふくぶん 箱は空っぽ/はこはからっぽ
      届け先は合っているか/とどけさきはあっているか 荷札が読めるか/にふだがよめるか 空き箱はあるか/あきばこはあるか 手の空いた人から/てのあいたひとから 使う分だけ/つかうぶんだけ
      雨で濡らさない/あめでぬらさない 箱を逆さにするな/はこをさかさにするな 温かいものから配ろう/あたたかいものからくばろう 重い箱は二人で/おもいはこはふたりで 足りない分を教えて/たりないぶんをおしえて
      ここで補給を済ませて/ここでほきゅうをすませて
    `),
    siege: words(`包囲/ほうい 城門/じょうもん 攻城/こうじょう 制圧/せいあつ 一斉攻撃/いっせいこうげき 敵陣を崩せ/てきじんをくずせ 攻勢に出ろ/こうせいにでろ 前線を押し上げろ/ぜんせんをおしあげろ 守備隊を分けろ/しゅびたいをわけろ
      外堀/そとぼり 内堀/うちぼり 跳ね橋/はねばし 見張り台/みはりだい 攻め手/せめて
      天守/てんしゅ 本丸/ほんまる 城下/じょうか 櫓/やぐら 門前/もんぜん
      外堀の手前に/そとぼりのてまえに 北門の脇へ/きたもんのわきへ 城壁沿いの道へ/じょうへきぞいのみちへ 城下の広場まで/じょうかのひろばまで 門の外で待つ/もんのそとでまつ
      堀をぐるりと回る/ほりをぐるりとまわる 城門が見えた/じょうもんがみえた 橋が下りてきた/はしがおりてきた 城内から鐘の音/じょうないからかねのおと 塔に大きな旗/とうにおおきなはた
      門番が応答/もんばんがおうとう 縄ばしごを準備/なわばしごをじゅんび 外壁の周囲を偵察/がいへきのしゅういをていさつ 門前は見通し良好/もんぜんはみとおしりょうこう 城下は通行可能/じょうかはつうこうかのう
      跳ね橋は架かったか/はねばしはかかったか 門の向こうは広いか/もんのむこうはひろいか 裏門は開いているか/うらもんはあいているか 城壁はまだ遠い/じょうへきはまだとおい 鐘が鳴るまで/かねがなるまで
      縄の端を結ぶ/なわのはしをむすぶ 木箱を横に置く/きばこをよこにおく 城門を押し上げる/じょうもんをおしあげる 堀の深さを測る/ほりのふかさをはかる 仕掛けが動いた/しかけがうごいた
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
    japan: {
      1: `
        北海道/ほっかいどう 函館まではこの道/はこだてまではこのみち 五稜郭を地図に記録/ごりょうかくをちずにきろく 大雪山を望む/だいせつざんをのぞむ 石狩鍋/いしかりなべ
        小樽行きの便/おたるいきのびん 札幌/さっぽろ 帯広へはこの道/おびひろへはこのみち 旭川/あさひかわ 釧路/くしろ
        知床半島にも寄ろう/しれとこはんとうにもよろう 摩周湖/ましゅうこ 宗谷岬の写真を撮る/そうやみさきのしゃしんをとる 流氷が岸に近づく/りゅうひょうがきしにちかづく 雪像づくり/せつぞうづくり
        ラベンダー畑/らべんだーばたけ ジンギスカン/じんぎすかん スープカレー/すーぷかれー ザンギ/ざんぎ 夕張メロン/ゆうばりめろん
      `,
      2: `
        青森/あおもり 八甲田山に向かおう/はっこうださんにむかおう 弘前城の案内板/ひろさきじょうのあんないばん 奥入瀬渓流の方角へ/おいらせけいりゅうのほうがくへ せんべい汁/せんべいじる
        八戸に到着/はちのへにとうちゃく むつ市/むつし 五所川原で合流しよう/ごしょがわらでごうりゅうしよう 三沢/みさわ 黒石/くろいし
        白神山地を目印に/しらかみさんちをめじるしに 恐山/おそれざん 十和田湖の写真が届いた/とわだこのしゃしんがとどいた 大間のマグロ/おおまのまぐろ 津軽三味線/つがるじゃみせん
        ねぶた祭/ねぶたまつり 三内丸山遺跡/さんないまるやまいせき りんご畑/りんごばたけ 貝焼き味噌/かやきみそ いちご煮/いちごに
      `,
      3: `
        岩手/いわて 盛岡で集合/もりおかでしゅうごう 中尊寺が見えた/ちゅうそんじがみえた 八幡平の向こうに雲/はちまんたいのむこうにくも わんこそば/わんこそば
        花巻で点呼/はなまきでてんこ 遠野/とおの 釜石の手前まで/かまいしのてまえまで 久慈/くじ 大船渡/おおふなと
        浄土ヶ浜が見えてきた/じょうどがはまがみえてきた 龍泉洞/りゅうせんどう 猊鼻渓も地図で探そう/げいびけいもちずでさがそう 北上川/きたかみがわ 小岩井農場/こいわいのうじょう
        さんさ踊り/さんさおどり 鹿踊り/ししおどり 南部鉄器/なんぶてっき ひっつみ/ひっつみ 前沢牛/まえさわぎゅう
      `,
      4: `
        宮城/みやぎ 仙台を経由/せんだいをけいゆ 瑞鳳殿の周辺を確認/ずいほうでんのしゅうへんをかくにん 松島湾に朝日が差す/まつしまわんにあさひがさす ずんだ餅/ずんだもち
        石巻へ出発/いしのまきへしゅっぱつ 塩竈/しおがま 気仙沼まであと少し/けせんぬままであとすこし 白石/しろいし 名取/なとり
        蔵王のお釜を見に行こう/ざおうのおかまをみにいこう 鳴子峡/なるこきょう 秋保大滝の記録を取る/あきうおおたきのきろくをとる 女川港/おながわこう 定禅寺通/じょうぜんじどおり
        七夕飾り/たなばたかざり こけし/こけし 牛タン/ぎゅうたん 笹かまぼこ/ささかまぼこ はらこ飯/はらこめし
      `,
      5: `
        秋田/あきた 由利本荘まではこの道/ゆりほんじょうまではこのみち 武家屋敷通りを地図に記録/ぶけやしきどおりをちずにきろく 田沢湖を望む/たざわこをのぞむ きりたんぽ/きりたんぽ
        大館行きの便/おおだていきのびん 横手/よこて 能代へはこの道/のしろへはこのみち 仙北市/せんぼくし 湯沢/ゆざわ
        男鹿半島にも寄ろう/おがはんとうにもよろう 鳥海山/ちょうかいさん 千秋公園の写真を撮る/せんしゅうこうえんのしゃしんをとる 乳頭温泉郷/にゅうとうおんせんきょう 竿燈まつり/かんとうまつり
        なまはげ/なまはげ 曲げわっぱ/まげわっぱ 稲庭うどん/いなにわうどん いぶりがっこ/いぶりがっこ ハタハタ/はたはた
      `,
      6: `
        山形/やまがた 天童に向かおう/てんどうにむかおう 銀山温泉の案内板/ぎんざんおんせんのあんないばん 最上川の方角へ/もがみがわのほうがくへ 芋煮/いもに
        米沢に到着/よねざわにとうちゃく 酒田/さかた 鶴岡で合流しよう/つるおかでごうりゅうしよう 新庄/しんじょう 上山/かみのやま
        月山を目印に/がっさんをめじるしに 立石寺/りっしゃくじ 霞城公園の写真が届いた/かじょうこうえんのしゃしんがとどいた 山居倉庫/さんきょそうこ 花笠まつり/はながさまつり
        啓翁桜/けいおうざくら 佐藤錦/さとうにしき 玉こんにゃく/たまこんにゃく だだちゃ豆/だだちゃまめ 冷やしラーメン/ひやしらーめん
      `,
      7: `
        福島/ふくしま 会津若松で集合/あいづわかまつでしゅうごう 若松城が見えた/わかまつじょうがみえた 磐梯山の向こうに雲/ばんだいさんのむこうにくも 喜多方ラーメン/きたかたらーめん
        郡山で点呼/こおりやまでてんこ いわき/いわき 白河の手前まで/しらかわのてまえまで 相馬/そうま 二本松/にほんまつ
        猪苗代湖が見えてきた/いなわしろこがみえてきた 塔のへつり/とうのへつり 大内宿も地図で探そう/おおうちじゅくもちずでさがそう 五色沼/ごしきぬま あぶくま洞/あぶくまどう
        赤べこ/あかべこ 野馬追/のまおい 円盤餃子/えんばんぎょうざ こづゆ/こづゆ 桃のあかつき/もものあかつき
      `,
      8: `
        茨城/いばらき 取手を経由/とりでをけいゆ 偕楽園の周辺を確認/かいらくえんのしゅうへんをかくにん 筑波山に朝日が差す/つくばさんにあさひがさす 水戸納豆/みとなっとう
        笠間へ出発/かさまへしゅっぱつ 土浦/つちうら 鹿嶋まであと少し/かしままであとすこし ひたちなか/ひたちなか 日立/ひたち
        霞ヶ浦を見に行こう/かすみがうらをみにいこう 袋田の滝/ふくろだのたき 大洗海岸の記録を取る/おおあらいかいがんのきろくをとる 牛久大仏/うしくだいぶつ 竜神大吊橋/りゅうじんおおつりばし
        結城紬/ゆうきつむぎ ネモフィラ/ねもふぃら 干し芋/ほしいも あんこう鍋/あんこうなべ レンコン/れんこん
      `,
      9: `
        栃木/とちぎ 大田原まではこの道/おおたわらまではこのみち 日光東照宮を地図に記録/にっこうとうしょうぐうをちずにきろく 中禅寺湖を望む/ちゅうぜんじこをのぞむ 宇都宮餃子/うつのみやぎょうざ
        足利行きの便/あしかがいきのびん 佐野/さの 小山へはこの道/おやまへはこのみち 鹿沼/かぬま 益子/ましこ
        那須高原にも寄ろう/なすこうげんにもよろう 戦場ヶ原/せんじょうがはら 華厳の滝の写真を撮る/けごんのたきのしゃしんをとる 大谷資料館/おおやしりょうかん 鬼怒川温泉/きぬがわおんせん
        巴波川/うずまがわ いろは坂/いろはざか とちおとめ/とちおとめ しもつかれ/しもつかれ 湯波/ゆば
      `,
      10: `
        群馬/ぐんま 高崎に向かおう/たかさきにむかおう 草津の湯畑の案内板/くさつのゆばたけのあんないばん 赤城山の方角へ/あかぎやまのほうがくへ 焼きまんじゅう/やきまんじゅう
        前橋に到着/まえばしにとうちゃく 桐生/きりゅう 沼田で合流しよう/ぬまたでごうりゅうしよう 富岡/とみおか 館林/たてばやし
        谷川岳を目印に/たにがわだけをめじるしに 榛名湖/はるなこ 妙義山の写真が届いた/みょうぎさんのしゃしんがとどいた 伊香保温泉/いかほおんせん 四万の甌穴/しまのおうけつ
        碓氷峠/うすいとうげ だるまの絵付け/だるまのえつけ 水沢うどん/みずさわうどん 下仁田ねぎ/しもにたねぎ おっきりこみ/おっきりこみ
      `,
      11: `
        埼玉/さいたま 越谷で集合/こしがやでしゅうごう 川越の時の鐘が見えた/かわごえのときのかねがみえた 長瀞の岩畳の向こうに雲/ながとろのいわだたみのむこうにくも 草加せんべい/そうかせんべい
        大宮で点呼/おおみやでてんこ 所沢/ところざわ 熊谷の手前まで/くまがやのてまえまで 行田/ぎょうだ 春日部/かすかべ
        荒川が見えてきた/あらかわがみえてきた 武甲山/ぶこうさん 巾着田も地図で探そう/きんちゃくだもちずでさがそう 権現堂堤/ごんげんどうつつみ 鉄道博物館/てつどうはくぶつかん
        忍城/おしじょう 秩父夜祭/ちちぶよまつり 五家宝/ごかぼう 深谷ねぎ/ふかやねぎ 十万石まんじゅう/じゅうまんごくまんじゅう
      `,
      12: `
        千葉/ちば 銚子を経由/ちょうしをけいゆ 犬吠埼灯台の周辺を確認/いぬぼうさきとうだいのしゅうへんをかくにん 九十九里浜に朝日が差す/くじゅうくりはまにあさひがさす 落花生/らっかせい
        成田へ出発/なりたへしゅっぱつ 船橋/ふなばし 木更津まであと少し/きさらづまであとすこし 館山/たてやま 勝浦/かつうら
        養老渓谷を見に行こう/ようろうけいこくをみにいこう 鋸山/のこぎりやま 海ほたるの記録を取る/うみほたるのきろくをとる 佐原の町並み/さわらのまちなみ 清水公園/しみずこうえん
        屏風ヶ浦/びょうぶがうら 房州うちわ/ぼうしゅううちわ なめろう/なめろう 太巻き祭り寿司/ふとまきまつりずし 梨園/なしえん
      `,
      13: `
        東京/とうきょう 浅草まではこの道/あさくさまではこのみち 東京タワーを地図に記録/とうきょうたわーをちずにきろく 高尾山を望む/たかおさんをのぞむ もんじゃ焼き/もんじゃやき
        上野行きの便/うえのいきのびん 新宿/しんじゅく 神田へはこの道/かんだへはこのみち 吉祥寺/きちじょうじ 月島/つきしま
        隅田川にも寄ろう/すみだがわにもよろう 奥多摩湖/おくたまこ 小笠原諸島の写真を撮る/おがさわらしょとうのしゃしんをとる 井の頭公園/いのかしらこうえん 水天宮/すいてんぐう
        日本橋の欄干/にほんばしのらんかん 三社祭/さんじゃまつり 深川めし/ふかがわめし くさや/くさや 江戸前寿司/えどまえずし
      `,
      14: `
        神奈川/かながわ 横浜に向かおう/よこはまにむかおう 鶴岡八幡宮の案内板/つるがおかはちまんぐうのあんないばん 江の島の方角へ/えのしまのほうがくへ しらす丼/しらすどん
        小田原に到着/おだわらにとうちゃく 厚木/あつぎ 逗子で合流しよう/ずしでごうりゅうしよう 川崎/かわさき 相模原/さがみはら
        芦ノ湖を目印に/あしのこをめじるしに 丹沢山地/たんざわさんち 三浦半島の写真が届いた/みうらはんとうのしゃしんがとどいた 大涌谷/おおわくだに 三溪園/さんけいえん
        寄木細工/よせぎざいく 流鏑馬/やぶさめ シウマイ/しうまい 横須賀海軍カレー/よこすかかいぐんかれー 久寿餅/くずもち
      `,
      15: `
        新潟/にいがた 長岡で集合/ながおかでしゅうごう 星峠の棚田が見えた/ほしとうげのたなだがみえた 佐渡島の向こうに雲/さどがしまのむこうにくも 笹団子/ささだんご
        燕市で点呼/つばめしでてんこ 上越/じょうえつ 十日町の手前まで/とおかまちのてまえまで 新発田/しばた 糸魚川/いといがわ
        苗場山が見えてきた/なえばさんがみえてきた 親不知/おやしらず 弥彦神社も地図で探そう/やひこじんじゃもちずでさがそう 清津峡/きよつきょう 萬代橋/ばんだいばし
        錦鯉/にしきごい 越後の花火/えちごのはなび へぎそば/へぎそば 栃尾の油揚げ/とちおのあぶらあげ 洋梨のルレクチエ/ようなしのるれくちえ
      `,
      16: `
        富山/とやま 高岡を経由/たかおかをけいゆ 黒部ダムの周辺を確認/くろべだむのしゅうへんをかくにん 立山連峰に朝日が差す/たてやまれんぽうにあさひがさす ます寿司/ますずし
        氷見へ出発/ひみへしゅっぱつ 魚津/うおづ 滑川まであと少し/なめりかわまであとすこし 八尾/やつお 砺波/となみ
        雨晴海岸を見に行こう/あまはらしかいがんをみにいこう 五箇山/ごかやま 宇奈月温泉の記録を取る/うなづきおんせんのきろくをとる 瑞龍寺/ずいりゅうじ 舟川べり/ふながわべり
        おわら風の盆/おわらかぜのぼん 銅器の鋳物/どうきのいもの 白えび/しろえび 昆布締め/こぶじめ ブラックラーメン/ぶらっくらーめん
      `,
      17: `
        石川/いしかわ 金沢まではこの道/かなざわまではこのみち 兼六園を地図に記録/けんろくえんをちずにきろく 能登半島を望む/のとはんとうをのぞむ のどぐろの塩焼き/のどぐろのしおやき
        小松行きの便/こまついきのびん 加賀/かが 白山へはこの道/はくさんへはこのみち 珠洲/すず 七尾/ななお
        千里浜にも寄ろう/ちりはまにもよろう 見附島/みつけじま 鶴仙渓の写真を撮る/かくせんけいのしゃしんをとる 妙立寺/みょうりゅうじ 尾山神社/おやまじんじゃ
        輪島塗/わじまぬり 九谷焼/くたにやき 治部煮/じぶに かぶら寿し/かぶらずし 金箔ソフト/きんぱくそふと
      `,
      18: `
        福井/ふくい 敦賀に向かおう/つるがにむかおう 永平寺の案内板/えいへいじのあんないばん 東尋坊の方角へ/とうじんぼうのほうがくへ 越前おろしそば/えちぜんおろしそば
        小浜に到着/おばまにとうちゃく 鯖江/さばえ あわら市で合流しよう/あわらしでごうりゅうしよう 大野/おおの 勝山/かつやま
        三方五湖を目印に/みかたごこをめじるしに 一乗谷/いちじょうだに 丸岡城の写真が届いた/まるおかじょうのしゃしんがとどいた 九頭竜湖/くずりゅうこ 水晶浜/すいしょうはま
        眼鏡のフレームを選ぶ/めがねのふれーむをえらぶ 恐竜博物館/きょうりゅうはくぶつかん へしこ/へしこ 水ようかん/みずようかん ソースカツ丼/そーすかつどん
      `,
      19: `
        山梨/やまなし 甲府で集合/こうふでしゅうごう 桔梗信玄餅/ききょうしんげんもち 河口湖の向こうに雲/かわぐちこのむこうにくも ほうとう/ほうとう
        大月で点呼/おおつきでてんこ 韮崎/にらさき 都留の手前まで/つるのてまえまで 勝沼/かつぬま 石和/いさわ
        昇仙峡が見えてきた/しょうせんきょうがみえてきた 忍野八海/おしのはっかい 清里高原も地図で探そう/きよさとこうげんもちずでさがそう 身延山/みのぶさん 鳴沢氷穴/なるさわひょうけつ
        印伝/いんでん 信玄公祭り/しんげんこうまつり あわびの煮貝/あわびのにがい 吉田のうどん/よしだのうどん シャインマスカット/しゃいんますかっと
      `,
      20: `
        長野/ながの 駒ヶ根を経由/こまがねをけいゆ 松本城の周辺を確認/まつもとじょうのしゅうへんをかくにん 上高地に朝日が差す/かみこうちにあさひがさす 野沢菜漬け/のざわなづけ
        上田へ出発/うえだへしゅっぱつ 飯田/いいだ 小諸まであと少し/こもろまであとすこし 伊那/いな 軽井沢/かるいざわ
        諏訪湖を見に行こう/すわこをみにいこう 千曲川/ちくまがわ 妻籠宿の記録を取る/つまごじゅくのきろくをとる 戸隠神社/とがくしじんじゃ 白馬連峰/はくばれんぽう
        御柱祭/おんばしらさい 木曽漆器の工房/きそしっきのこうぼう おやき/おやき 山賊焼き/さんぞくやき 市田柿/いちだがき
      `,
      21: `
        岐阜/ぎふ 飛騨高山まではこの道/ひだたかやままではこのみち 白川郷を地図に記録/しらかわごうをちずにきろく 長良川を望む/ながらがわをのぞむ 五平餅/ごへいもち
        大垣行きの便/おおがきいきのびん 関市/せきし 郡上八幡へはこの道/ぐじょうはちまんへはこのみち 可児/かに 中津川/なかつがわ
        養老の滝にも寄ろう/ようろうのたきにもよろう 下呂温泉/げろおんせん 金華山の写真を撮る/きんかざんのしゃしんをとる 馬籠宿/まごめじゅく 恵那峡/えなきょう
        美濃和紙/みのわし 刃物の鍛造/はもののたんぞう 栗きんとん/くりきんとん 朴葉味噌/ほおばみそ 鶏ちゃん/けいちゃん
      `,
      22: `
        静岡/しずおか 浜松に向かおう/はままつにむかおう 駿府城公園の案内板/すんぷじょうこうえんのあんないばん 富士山の方角へ/ふじさんのほうがくへ 富士宮やきそば/ふじのみややきそば
        沼津に到着/ぬまづにとうちゃく 三島/みしま 掛川で合流しよう/かけがわでごうりゅうしよう 熱海/あたみ 焼津/やいづ
        三保松原を目印に/みほのまつばらをめじるしに 寸又峡/すまたきょう 城ヶ崎海岸の写真が届いた/じょうがさきかいがんのしゃしんがとどいた 浜名湖/はまなこ 大井川鐵道/おおいがわてつどう
        茶摘み/ちゃつみ 駿河竹千筋細工/するがたけせんすじざいく うなぎパイ/うなぎぱい わさび漬け/わさびづけ 桜えび/さくらえび
      `,
      23: `
        愛知/あいち 刈谷で集合/かりやでしゅうごう 名古屋城が見えた/なごやじょうがみえた 知多半島の向こうに雲/ちたはんとうのむこうにくも 味噌カツ/みそかつ
        豊橋で点呼/とよはしでてんこ 岡崎/おかざき 犬山の手前まで/いぬやまのてまえまで 瀬戸/せと 蒲郡/がまごおり
        香嵐渓が見えてきた/こうらんけいがみえてきた 熱田神宮/あつたじんぐう 佐久島も地図で探そう/さくしまもちずでさがそう 茶臼山高原/ちゃうすやまこうげん 三河湾/みかわわん
        常滑焼/とこなめやき 尾張七宝/おわりしっぽう きしめん/きしめん ひつまぶし/ひつまぶし 小倉トースト/おぐらとーすと
      `,
      24: `
        三重/みえ 鳥羽を経由/とばをけいゆ 夫婦岩の周辺を確認/めおといわのしゅうへんをかくにん 英虞湾に朝日が差す/あごわんにあさひがさす 伊勢うどん/いせうどん
        四日市へ出発/よっかいちへしゅっぱつ 桑名/くわな 松阪まであと少し/まつさかまであとすこし 津市/つし 亀山/かめやま
        御在所岳を見に行こう/ございしょだけをみにいこう 鬼ヶ城/おにがじょう 赤目四十八滝の記録を取る/あかめしじゅうはちたきのきろくをとる 瀧原宮/たきはらのみや 熊野古道/くまのこどう
        真珠の養殖/しんじゅのようしょく 伊賀焼/いがやき 赤福餅/あかふくもち てこね寿司/てこねずし さんま寿司/さんまずし
      `,
      25: `
        滋賀/しが 守山まではこの道/もりやままではこのみち 彦根城を地図に記録/ひこねじょうをちずにきろく 琵琶湖を望む/びわこをのぞむ 近江牛/おうみぎゅう
        大津行きの便/おおついきのびん 長浜/ながはま 米原へはこの道/まいばらへはこのみち 草津市/くさつし 近江八幡/おうみはちまん
        竹生島にも寄ろう/ちくぶしまにもよろう 三井寺/みいでら 比叡山の写真を撮る/ひえいざんのしゃしんをとる 伊吹山/いぶきやま 浮御堂/うきみどう
        信楽焼/しがらきやき 鳥人間コンテスト/とりにんげんこんてすと 鮒寿司/ふなずし 赤こんにゃく/あかこんにゃく 焼き鯖そうめん/やきさばそうめん
      `,
      26: `
        京都/きょうと 嵐山に向かおう/あらしやまにむかおう 清水寺の案内板/きよみずでらのあんないばん 鴨川の方角へ/かもがわのほうがくへ 八つ橋/やつはし
        宇治に到着/うじにとうちゃく 舞鶴/まいづる 亀岡で合流しよう/かめおかでごうりゅうしよう 宮津/みやづ 綾部/あやべ
        天橋立を目印に/あまのはしだてをめじるしに 保津峡/ほづきょう 貴船神社の写真が届いた/きふねじんじゃのしゃしんがとどいた 伏見稲荷/ふしみいなり 苔寺/こけでら
        祇園祭/ぎおんまつり 西陣織/にしじんおり 湯豆腐/ゆどうふ 千枚漬け/せんまいづけ ちりめん山椒/ちりめんざんしょう
      `,
      27: `
        大阪/おおさか 道頓堀で集合/どうとんぼりでしゅうごう 大阪城が見えた/おおさかじょうがみえた 淀川の向こうに雲/よどがわのむこうにくも たこ焼き/たこやき
        堺で点呼/さかいでてんこ 吹田/すいた 高槻の手前まで/たかつきのてまえまで 岸和田/きしわだ 富田林/とんだばやし
        箕面大滝が見えてきた/みのおおおたきがみえてきた 仁徳天皇陵/にんとくてんのうりょう 住吉大社も地図で探そう/すみよしたいしゃもちずでさがそう 通天閣/つうてんかく 万博記念公園/ばんぱくきねんこうえん
        文楽/ぶんらく だんじり/だんじり 串カツ/くしかつ きつねうどん/きつねうどん 泉州水なす/せんしゅうみずなす
      `,
      28: `
        兵庫/ひょうご 神戸を経由/こうべをけいゆ 姫路城の周辺を確認/ひめじじょうのしゅうへんをかくにん 六甲山に朝日が差す/ろっこうさんにあさひがさす 明石焼き/あかしやき
        西宮へ出発/にしのみやへしゅっぱつ 尼崎/あまがさき 洲本まであと少し/すもとまであとすこし 豊岡/とよおか 丹波篠山/たんばささやま
        竹田城跡を見に行こう/たけだじょうあとをみにいこう 城崎温泉/きのさきおんせん 玄武洞の記録を取る/げんぶどうのきろくをとる 猿尾滝/さるおだき 須磨海岸/すまかいがん
        播州そろばん/ばんしゅうそろばん 灘の酒蔵/なだのさかぐら 加古川かつめし/かこがわかつめし いかなごのくぎ煮/いかなごのくぎに 出石皿そば/いずしさらそば
      `,
      29: `
        奈良/なら 吉野まではこの道/よしのまではこのみち 東大寺を地図に記録/とうだいじをちずにきろく 若草山を望む/わかくさやまをのぞむ 柿の葉寿司/かきのはずし
        橿原行きの便/かしはらいきのびん 桜井/さくらい 五條へはこの道/ごじょうへはこのみち 御所/ごせ 天理/てんり
        法隆寺にも寄ろう/ほうりゅうじにもよろう 曽爾高原/そにこうげん 谷瀬の吊り橋の写真を撮る/たにせのつりばしのしゃしんをとる 石舞台古墳/いしぶたいこふん 春日大社/かすがたいしゃ
        墨づくり/すみづくり お水取り/おみずとり 三輪そうめん/みわそうめん 飛鳥鍋/あすかなべ 茶粥/ちゃがゆ
      `,
      30: `
        和歌山/わかやま 白浜に向かおう/しらはまにむかおう 根来寺の案内板/ねごろじのあんないばん 那智の滝の方角へ/なちのたきのほうがくへ 紀州の梅干し/きしゅうのうめぼし
        新宮に到着/しんぐうにとうちゃく 田辺/たなべ 御坊で合流しよう/ごぼうでごうりゅうしよう 海南/かいなん 橋本/はしもと
        高野山を目印に/こうやさんをめじるしに 潮岬/しおのみさき 橋杭岩の写真が届いた/はしぐいいわのしゃしんがとどいた あらぎ島/あらぎじま 熊野本宮大社/くまのほんぐうたいしゃ
        じゃばら/じゃばら 紀州漆器/きしゅうしっき めはり寿司/めはりずし 金山寺味噌/きんざんじみそ 釜揚げしらす/かまあげしらす
      `,
      31: `
        鳥取/とっとり 倉吉で集合/くらよしでしゅうごう 三朝温泉が見えた/みささおんせんがみえた 鳥取砂丘の向こうに雲/とっとりさきゅうのむこうにくも 二十世紀梨/にじっせいきなし
        米子で点呼/よなごでてんこ 境港/さかいみなと 八頭の手前まで/やずのてまえまで 琴浦/ことうら 智頭/ちづ
        大山が見えてきた/だいせんがみえてきた 浦富海岸/うらどめかいがん 白兎神社も地図で探そう/はくとじんじゃもちずでさがそう 雨滝/あめだき 不動院岩屋堂/ふどういんいわやどう
        因州和紙/いんしゅうわし しゃんしゃん祭/しゃんしゃんまつり 松葉ガニ/まつばがに 白バラ牛乳/しろばらぎゅうにゅう とうふちくわ/とうふちくわ
      `,
      32: `
        島根/しまね 松江を経由/まつえをけいゆ 出雲大社の周辺を確認/いずもたいしゃのしゅうへんをかくにん 宍道湖に朝日が差す/しんじこにあさひがさす 出雲そば/いずもそば
        浜田へ出発/はまだへしゅっぱつ 益田/ますだ 安来まであと少し/やすぎまであとすこし 津和野/つわの 雲南/うんなん
        隠岐諸島を見に行こう/おきしょとうをみにいこう 三瓶山/さんべさん 石見銀山の記録を取る/いわみぎんざんのきろくをとる 由志園/ゆうしえん 足立美術館/あだちびじゅつかん
        石見神楽/いわみかぐら 袖師焼/そでしやき 赤天/あかてん しじみ汁/しじみじる 若草の和菓子/わかくさのわがし
      `,
      33: `
        岡山/おかやま 倉敷まではこの道/くらしきまではこのみち 岡山後楽園を地図に記録/おかやまこうらくえんをちずにきろく 蒜山高原を望む/ひるぜんこうげんをのぞむ きび団子/きびだんご
        津山行きの便/つやまいきのびん 総社/そうじゃ 玉野へはこの道/たまのへはこのみち 笠岡/かさおか 新見/にいみ
        吹屋のベンガラにも寄ろう/ふきやのべんがらにもよろう 井倉洞/いくらどう 鷲羽山の写真を撮る/わしゅうざんのしゃしんをとる 吉備津神社/きびつじんじゃ 日生の港/ひなせのみなと
        備中神楽/びっちゅうかぐら 備前焼/びぜんやき 白桃/はくとう ままかり/ままかり えびめし/えびめし
      `,
      34: `
        広島/ひろしま 尾道に向かおう/おのみちにむかおう 厳島神社の案内板/いつくしまじんじゃのあんないばん 生口島の方角へ/いくちじまのほうがくへ もみじ饅頭/もみじまんじゅう
        呉市に到着/くれしにとうちゃく 三原/みはら 福山で合流しよう/ふくやまでごうりゅうしよう 三次/みよし 庄原/しょうばら
        帝釈峡を目印に/たいしゃくきょうをめじるしに 音戸の瀬戸/おんどのせと 鞆の浦の写真が届いた/とものうらのしゃしんがとどいた 平和記念公園/へいわきねんこうえん 耕三寺/こうさんじ
        熊野筆/くまのふで 竹原の町並み/たけはらのまちなみ 府中焼き/ふちゅうやき 焼き牡蠣/やきがき 汁なし担担麺/しるなしたんたんめん
      `,
      35: `
        山口/やまぐち 岩国で集合/いわくにでしゅうごう 錦帯橋が見えた/きんたいきょうがみえた 秋吉台の向こうに雲/あきよしだいのむこうにくも 瓦そば/かわらそば
        美祢で点呼/みねでてんこ 長門/ながと 下関の手前まで/しものせきのてまえまで 周南/しゅうなん 防府/ほうふ
        角島大橋が見えてきた/つのしまおおはしがみえてきた 元乃隅神社/もとのすみじんじゃ 俵山温泉も地図で探そう/たわらやまおんせんもちずでさがそう 青海島/おおみじま 瑠璃光寺/るりこうじ
        萩焼/はぎやき 金魚ちょうちん/きんぎょちょうちん ふく刺し/ふくさし 外郎/ういろう 宇部ラーメン/うべらーめん
      `,
      36: `
        徳島/とくしま 板野で集合/いたのでしゅうごう 祖谷のかずら橋の周辺を確認/いやのかずらばしのしゅうへんをかくにん 鳴門海峡/なるとかいきょう すだち/すだち
        阿南へ出発/あなんへしゅっぱつ 美馬/みま 三好まであと少し/みよしまであとすこし 小松島/こまつしま 吉野川/よしのがわ
        大歩危を目印に/おおぼけをめじるしに 剣山/つるぎさん うだつの町並みの記録を取る/うだつのまちなみのきろくをとる 大麻比古神社/おおあさひこじんじゃ 薬王寺/やくおうじ
        阿波踊り/あわおどり 藍染めの布が届いた/あいぞめのぬのがとどいた 半田そうめん/はんだそうめん でこまわし/でこまわし そば米雑炊/そばごめぞうすい
      `,
      37: `
        香川/かがわ 高松まではこの道/たかまつまではこのみち 栗林公園を地図に記録/りつりんこうえんをちずにきろく 小豆島を望む/しょうどしまをのぞむ 讃岐うどん/さぬきうどん
        丸亀行きの便/まるがめいきのびん 坂出/さかいで 観音寺へはこの道/かんおんじへはこのみち 善通寺/ぜんつうじ 東かがわ/ひがしかがわ
        父母ヶ浜にも寄ろう/ちちぶがはまにもよろう 金刀比羅宮/ことひらぐう 屋島の写真を撮る/やしまのしゃしんをとる 直島/なおしま 満濃池/まんのういけ
        和三盆/わさんぼん 庵治石/あじいし 骨付鳥/ほねつきどり あん餅雑煮/あんもちぞうに オリーブ茶/おりーぶちゃ
      `,
      38: `
        愛媛/えひめ 松山に向かおう/まつやまにむかおう 道後温泉の案内板/どうごおんせんのあんないばん 石鎚山の方角へ/いしづちさんのほうがくへ 鯛めし/たいめし
        今治に到着/いまばりにとうちゃく 西条/さいじょう 宇和島で合流しよう/うわじまでごうりゅうしよう 大洲/おおず 八幡浜/やわたはま
        しまなみ海道を目印に/しまなみかいどうをめじるしに 佐田岬/さだみさき 四国カルストの写真が届いた/しこくかるすとのしゃしんがとどいた 内子座/うちこざ 面河渓/おもごけい
        砥部焼/とべやき 伊予水引/いよみずひき じゃこ天/じゃこてん いよかん/いよかん 坊っちゃん団子/ぼっちゃんだんご
      `,
      39: `
        高知/こうち 四万十市で集合/しまんとしでしゅうごう 牧野植物園が見えた/まきのしょくぶつえんがみえた 桂浜の向こうに雲/かつらはまのむこうにくも カツオのたたき/かつおのたたき
        室戸で点呼/むろとでてんこ 安芸/あき 須崎の手前まで/すさきのてまえまで 南国市/なんこくし 宿毛/すくも
        仁淀川が見えてきた/によどがわがみえてきた 足摺岬/あしずりみさき 龍河洞も地図で探そう/りゅうがどうもちずでさがそう 中津渓谷/なかつけいこく モネの庭/もねのにわ
        よさこい/よさこい 土佐和紙/とさわし ゆずぽん酢/ゆずぽんず 芋けんぴ/いもけんぴ 鍋焼きラーメン/なべやきらーめん
      `,
      40: `
        福岡/ふくおか 博多を経由/はかたをけいゆ 太宰府天満宮の周辺を確認/だざいふてんまんぐうのしゅうへんをかくにん 糸島の海岸に朝日が差す/いとしまのかいがんにあさひがさす 辛子明太子/からしめんたいこ
        門司へ出発/もじへしゅっぱつ 久留米/くるめ 柳川まであと少し/やながわまであとすこし 飯塚/いいづか 宗像/むなかた
        篠栗の森を見に行こう/ささぐりのもりをみにいこう 英彦山/ひこさん 海の中道の記録を取る/うみのなかみちのきろくをとる 秋月の城下町/あきづきのじょうかまち 宮地嶽神社/みやじだけじんじゃ
        小石原焼/こいしわらやき 山笠/やまかさ もつ鍋/もつなべ 梅ヶ枝餅/うめがえもち ごまさば/ごまさば
      `,
      41: `
        佐賀/さが 有田まではこの道/ありたまではこのみち 吉野ヶ里遺跡を地図に記録/よしのがりいせきをちずにきろく 有明海を望む/ありあけかいをのぞむ 小城羊羹/おぎようかん
        唐津行きの便/からついきのびん 鳥栖/とす 伊万里へはこの道/いまりへはこのみち 嬉野/うれしの 武雄/たけお
        七ツ釜にも寄ろう/ななつがまにもよろう 浜野浦の棚田/はまのうらのたなだ 波戸岬の写真を撮る/はどみさきのしゃしんをとる 祐徳稲荷/ゆうとくいなり 大魚神社の海中鳥居/おおうおじんじゃのかいちゅうとりい
        鍋島緞通/なべしまだんつう バルーンフェスタ/ばるーんふぇすた イカの活き造り/いかのいきづくり シシリアンライス/ししりあんらいす 温泉湯豆腐/おんせんゆどうふ
      `,
      42: `
        長崎/ながさき 佐世保に向かおう/させぼにむかおう 眼鏡橋の案内板/めがねばしのあんないばん 稲佐山の方角へ/いなさやまのほうがくへ 長崎カステラ/ながさきかすてら
        諫早に到着/いさはやにとうちゃく 平戸/ひらど 島原で合流しよう/しまばらでごうりゅうしよう 対馬/つしま 五島/ごとう
        軍艦島を目印に/ぐんかんじまをめじるしに 石岳展望台/いしだけてんぼうだい 仁田峠の写真が届いた/にたとうげのしゃしんがとどいた 大浦天主堂/おおうらてんしゅどう 出島/でじま
        波佐見焼/はさみやき 蛇踊り/じゃおどり ちゃんぽん/ちゃんぽん 皿うどん/さらうどん 角煮まんじゅう/かくにまんじゅう
      `,
      43: `
        熊本/くまもと 玉名で集合/たまなでしゅうごう 熊本城が見えた/くまもとじょうがみえた 阿蘇山の向こうに雲/あそさんのむこうにくも からしれんこん/からしれんこん
        天草で点呼/あまくさでてんこ 八代/やつしろ 水俣の手前まで/みなまたのてまえまで 菊池/きくち 山鹿/やまが
        草千里が見えてきた/くさせんりがみえてきた 鍋ヶ滝/なべがたき 通潤橋も地図で探そう/つうじゅんきょうもちずでさがそう 崎津教会/さきつきょうかい 白川水源/しらかわすいげん
        灯籠踊り/とうろうおどり 肥後象嵌/ひごぞうがん 馬刺し/ばさし いきなり団子/いきなりだんご 太平燕/たいぴーえん
      `,
      44: `
        大分/おおいた 別府を経由/べっぷをけいゆ 宇佐神宮の周辺を確認/うさじんぐうのしゅうへんをかくにん 由布岳に朝日が差す/ゆふだけにあさひがさす とり天/とりてん
        中津へ出発/なかつへしゅっぱつ 日田/ひた 竹田まであと少し/たけたまであとすこし 佐伯/さいき 臼杵/うすき
        原尻の滝を見に行こう/はらじりのたきをみにいこう 慈恩の滝/じおんのたき 九重連山の記録を取る/くじゅうれんざんのきろくをとる 岡城跡/おかじょうあと 高崎山/たかさきやま
        小鹿田焼/おんたやき 竹細工/たけざいく だんご汁/だんごじる かぼす/かぼす やせうま/やせうま
      `,
      45: `
        宮崎/みやざき 日南まではこの道/にちなんまではこのみち 鵜戸神宮を地図に記録/うどじんぐうをちずにきろく 高千穂峡を望む/たかちほきょうをのぞむ 冷や汁/ひやじる
        都城行きの便/みやこのじょういきのびん 延岡/のべおか 小林へはこの道/こばやしへはこのみち 日向/ひゅうが 西都/さいと
        青島にも寄ろう/あおしまにもよろう 都井岬/といみさき えびの高原の写真を撮る/えびのこうげんのしゃしんをとる 天岩戸神社/あまのいわとじんじゃ 照葉大吊橋/てるはおおつりばし
        夜神楽/よかぐら 飫肥杉/おびすぎ チキン南蛮/ちきんなんばん 肉巻きおにぎり/にくまきおにぎり 完熟マンゴー/かんじゅくまんごー
      `,
      46: `
        鹿児島/かごしま 指宿に向かおう/いぶすきにむかおう 仙巌園の案内板/せんがんえんのあんないばん 桜島の方角へ/さくらじまのほうがくへ さつま揚げ/さつまあげ
        出水に到着/いずみにとうちゃく 霧島/きりしま 薩摩川内で合流しよう/さつませんだいでごうりゅうしよう 鹿屋/かのや 枕崎/まくらざき
        屋久島を目印に/やくしまをめじるしに 奄美大島/あまみおおしま 甑島の写真が届いた/こしきしまのしゃしんがとどいた 開聞岳/かいもんだけ 曾木の滝/そぎのたき
        大島紬/おおしまつむぎ 薩摩切子/さつまきりこ 白くま/しろくま 黒酢/くろず あくまき/あくまき
      `,
      47: `
        沖縄/おきなわ 那覇で集合/なはでしゅうごう 首里城が見えた/しゅりじょうがみえた 慶良間諸島の向こうに雲/けらましょとうのむこうにくも 沖縄そば/おきなわそば
        名護で点呼/なごでてんこ 糸満/いとまん 浦添の手前まで/うらそえのてまえまで うるま/うるま 読谷/よみたん
        万座毛が見えてきた/まんざもうがみえてきた 石垣島/いしがきじま 伊江島も地図で探そう/いえじまもちずでさがそう 川平湾/かびらわん 斎場御嶽/せーふぁうたき
        エイサー/えいさー 紅型/びんがた サーターアンダギー/さーたーあんだぎー 海ぶどう/うみぶどう ラフテー/らふてー
      `,
    },
    usa: {
      1: `
        アラバマ州/あらばましゅう ハンツビルに向かおう/はんつびるにむかおう デキシー鉄道博物館の案内板/できしーてつどうはくぶつかんのあんないばん モービル湾の方角へ/もーびるわんのほうがくへ ホワイトソースのチキン/ほわいとそーすのちきん
        バーミングハムに到着/ばーみんぐはむにとうちゃく モンゴメリー/もんごめりー タスカルーサで合流しよう/たすかるーさでごうりゅうしよう オーバーン/おーばーん セルマ/せるま
        ガルフショアーズを目印に/がるふしょあーずをめじるしに リトルリバー峡谷/りとるりばーきょうこく チハ山の写真が届いた/ちはさんのしゃしんがとどいた レイクマーティン/れいくまーてぃん バルカン像/ばるかんぞう
        アイアンボウルの歓声/あいあんぼうるのかんせい マッスルショールズのスタジオ/まっするしょーるずのすたじお フライドグリーントマト/ふらいどぐりーんとまと ピーカンパイ/ぴーかんぱい ピーチパーク/ぴーちぱーく
      `,
      2: `
        アラスカ州/あらすかしゅう アンカレジで集合/あんかれじでしゅうごう デナリ国立公園が見えた/でなりこくりつこうえんがみえた マタヌスカ氷河の向こうに雲/またぬすかひょうがのむこうにくも スモークサーモン/すもーくさーもん
        フェアバンクスで点呼/ふぇあばんくすでてんこ ジュノー/じゅのー シトカの手前まで/しとかのてまえまで スワード/すわーど コディアック/こでぃあっく
        グレイシャーベイが見えてきた/ぐれいしゃーべいがみえてきた ケナイフィヨルド/けないふぃよるど オーロラの光/おーろらのひかり ユーコン川/ゆーこんがわ プリンスウィリアム湾/ぷりんすうぃりあむわん
        犬ぞりレース/いぬぞりれーす トーテムポール/とーてむぽーる キングクラブ/きんぐくらぶ オヒョウ/おひょう トナカイソーセージ/となかいそーせーじ
      `,
      4: `
        アリゾナ州/ありぞなしゅう フラッグスタッフまではこの道/ふらっぐすたっふまではこのみち キャメルバック山を地図に記録/きゃめるばっくさんをちずにきろく グランドキャニオンを望む/ぐらんどきゃにおんをのぞむ ソノラ風ホットドッグ/そのらふうほっとどっぐ
        フェニックス行きの便/ふぇにっくすいきのびん ツーソン/つーそん セドナへはこの道/せどなへはこのみち ユマ/ゆま スコッツデール/すこっつでーる
        アンテロープキャニオンにも寄ろう/あんてろーぷきゃにおんにもよろう ペトリファイドフォレスト/ぺとりふぁいどふぉれすと サワロサボテンの写真を撮る/さわろさぼてんのしゃしんをとる ハバス滝/はばすだき スライドロック/すらいどろっく
        モニュメントバレー/もにゅめんとばれー ホピの織物/ほぴのおりもの ウチワサボテンの実/うちわさぼてんのみ フライドブレッド/ふらいどぶれっど ソノラ砂漠/そのらさばく
      `,
      5: `
        アーカンソー州/あーかんそーしゅう リトルロックに向かおう/りとるろっくにむかおう ホットスプリングスの案内板/ほっとすぷりんぐすのあんないばん オザーク高原の方角へ/おざーくこうげんのほうがくへ ナマズのフライ/なまずのふらい
        フェイエットビルに到着/ふぇいえっとびるにとうちゃく ベントンビル/べんとんびる フォートスミスで合流しよう/ふぉーとすみすでごうりゅうしよう ジョーンズボロ/じょーんずぼろ ユーレカスプリングス/ゆーれかすぷりんぐす
        バッファロー国立河川を目印に/ばっふぁろーこくりつかせんをめじるしに プチジーン州立公園/ぷちじーんしゅうりつこうえん マウントマガジンの写真が届いた/まうんとまがじんのしゃしんがとどいた クリスタルブリッジズ/くりすたるぶりっじず クレーターオブダイヤモンズ/くれーたーおぶだいやもんず
        ブランチャードスプリングス/ぶらんちゃーどすぷりんぐす ホワイト川/ほわいとがわ フライドピクルス/ふらいどぴくるす ポッサムパイ/ぽっさむぱい チョコレートグレービー/ちょこれーとぐれーびー
      `,
      6: `
        カリフォルニア州/かりふぉるにあしゅう サンフランシスコで集合/さんふらんしすこでしゅうごう ゴールデンゲートブリッジが見えた/ごーるでんげーとぶりっじがみえた ヨセミテ渓谷の向こうに雲/よせみてけいこくのむこうにくも サワードウ/さわーどう
        ロサンゼルスで点呼/ろさんぜるすでてんこ サンディエゴ/さんでぃえご サクラメントの手前まで/さくらめんとのてまえまで パサデナ/ぱさでな モントレー/もんとれー
        デスバレーが見えてきた/ですばれーがみえてきた ビッグサー/びっぐさー タホ湖も地図で探そう/たほこもちずでさがそう ジョシュアツリー/じょしゅあつりー ハリウッドサイン/はりうっどさいん
        レッドウッドの森/れっどうっどのもり ケーブルカー/けーぶるかー フィッシュタコス/ふぃっしゅたこす アボカドトースト/あぼかどとーすと アーモンド/あーもんど
      `,
      8: `
        コロラド州/ころらどしゅう デンバーまではこの道/でんばーまではこのみち レッドロックス野外劇場を地図に記録/れっどろっくすやがいげきじょうをちずにきろく マルーンベルズを望む/まるーんべるずをのぞむ グリーンチリ/ぐりーんちり
        ボルダー行きの便/ぼるだーいきのびん アスペン/あすぺん ベイルへはこの道/べいるへはこのみち プエブロ/ぷえぶろ デュランゴ/でゅらんご
        メサベルデにも寄ろう/めさべるでにもよろう グレートサンドデューンズ/ぐれーとさんどでゅーんず パイクスピークの写真を撮る/ぱいくすぴーくのしゃしんをとる ガーデンオブザゴッズ/がーでんおぶざごっず ロイヤルゴージ/ろいやるごーじ
        ゴールドラッシュの鉱山跡/ごーるどらっしゅのこうざんあと フォートコリンズ/ふぉーとこりんず 高原のラム料理/こうげんのらむりょうり パリセードの桃/ぱりせーどのもも ロッキーフォードのメロン/ろっきーふぉーどのめろん
      `,
      9: `
        コネチカット州/こねちかっとしゅう ミドルタウンに向かおう/みどるたうんにむかおう ミスティックの造船所の案内板/みすてぃっくのぞうせんじょのあんないばん フーサトニック川の方角へ/ふーさとにっくがわのほうがくへ ニューヘイブンピザ/にゅーへいぶんぴざ
        ハートフォードに到着/はーとふぉーどにとうちゃく ブリッジポート/ぶりっじぽーと スタンフォードで合流しよう/すたんふぉーどでごうりゅうしよう ノーウォーク/のーうぉーく ウォーターベリー/うぉーたーべりー
        ジレット城を目印に/じれっとじょうをめじるしに ハモナセットビーチ/はもなせっとびーち スリーピングジャイアントの写真が届いた/すりーぴんぐじゃいあんとのしゃしんがとどいた タルコット山/たるこっとさん エセックス蒸気鉄道/えせっくすじょうきてつどう
        イエール大学/いえーるだいがく マークトウェインの家/まーくとうぇいんのいえ 蒸しチーズバーガー/むしちーずばーがー シードル/しーどる ナツメグ州の愛称/なつめぐしゅうのあいしょう
      `,
      10: `
        デラウェア州/でらうぇあしゅう ドーバーで集合/どーばーでしゅうごう ルイスの灯台が見えた/るいすのとうだいがみえた ボンベイフックの湿地の向こうに雲/ぼんべいふっくのしっちのむこうにくも スクラップル/すくらっぷる
        ウィルミントンで点呼/うぃるみんとんでてんこ ニューキャッスル/にゅーきゃっする リホボスビーチの手前まで/りほぼすびーちのてまえまで ミルフォード/みるふぉーど スミルナ/すみるな
        ケープヘンローペンが見えてきた/けーぷへんろーぺんがみえてきた ブランディワイン渓谷/ぶらんでぃわいんけいこく フォートマイルズも地図で探そう/ふぉーとまいるずもちずでさがそう ウィンタートゥール/うぃんたーとぅーる ハグレー博物館/はぐれーはくぶつかん
        ベサニービーチ/べさにーびーち トラップポンド州立公園/とらっぷぽんどしゅうりつこうえん ピーチパイ/ぴーちぱい 塩水タフィー/しおみずたふぃー ボードウォークのポテト/ぼーどうぉーくのぽてと
      `,
      12: `
        フロリダ州/ふろりだしゅう マイアミまではこの道/まいあみまではこのみち ケネディ宇宙センターを地図に記録/けねでぃうちゅうせんたーをちずにきろく エバーグレーズを望む/えばーぐれーずをのぞむ キーライムパイ/きーらいむぱい
        オーランド行きの便/おーらんどいきのびん タンパ/たんぱ ジャクソンビルへはこの道/じゃくそんびるへはこのみち セントオーガスティン/せんとおーがすてぃん ペンサコーラ/ぺんさこーら
        ドライトートゥガスにも寄ろう/どらいとーとぅがすにもよろう サニベル島/さにべるとう マナティーの入り江の写真を撮る/まなてぃーのいりえのしゃしんをとる オキーチョビー湖/おきーちょびーこ サルバドールダリ美術館/さるばどーるだりびじゅつかん
        カスティーヨ砦/かすてぃーよとりで マングローブ林/まんぐろーぶばやし キューバンサンド/きゅーばんさんど オレンジジュース/おれんじじゅーす フライドコンチ/ふらいどこんち
      `,
      13: `
        ジョージア州/じょーじあしゅう サバンナに向かおう/さばんなにむかおう フォーサイス公園の案内板/ふぉーさいすこうえんのあんないばん ストーンマウンテンの方角へ/すとーんまうんてんのほうがくへ ピーチコブラー/ぴーちこぶらー
        アトランタに到着/あとらんたにとうちゃく オーガスタ/おーがすた メイコンで合流しよう/めいこんでごうりゅうしよう アセンズ/あせんず ヴァルドスタ/ゔぁるどすた
        タルラ渓谷を目印に/たるらけいこくをめじるしに ジキル島/じきるとう カンバーランド島の写真が届いた/かんばーらんどとうのしゃしんがとどいた プロビデンスキャニオン/ぷろびでんすきゃにおん オキーフェノキー湿地/おきーふぇのきーしっち
        ピードモント公園/ぴーどもんとこうえん リトルホワイトハウス/りとるほわいとはうす ピーカンの砂糖がけ/ぴーかんのさとうがけ スイートオニオン/すいーとおにおん 茹でピーナッツ/ゆでぴーなっつ
      `,
      15: `
        ハワイ州/はわいしゅう ホノルルを経由/ほのるるをけいゆ イオラニ宮殿の周辺を確認/いおらにきゅうでんのしゅうへんをかくにん ダイヤモンドヘッドに朝日が差す/だいやもんどへっどにあさひがさす ポケ/ぽけ
        ヒロへ出発/ひろへしゅっぱつ カイルアコナ/かいるあこな ラハイナまであと少し/らはいなまであとすこし ハナレイ/はなれい カパア/かぱあ
        キラウエア火山を見に行こう/きらうえあかざんをみにいこう ハレアカラ/はれあから ワイメア渓谷の記録を取る/わいめあけいこくのきろくをとる ナパリ海岸/なぱりかいがん マウナケア/まうなけあ
        フラダンス/ふらだんす ウクレレ/うくれれ ロコモコ/ろこもこ マラサダ/まらさだ シェイブアイス/しぇいぶあいす
      `,
      16: `
        アイダホ州/あいだほしゅう ボイシまではこの道/ぼいしまではこのみち シティオブロックスを地図に記録/してぃおぶろっくすをちずにきろく ショショーニ滝を望む/しょしょーにだきをのぞむ ハックルベリージャム/はっくるべりーじゃむ
        レックスバーグ行きの便/れっくすばーぐいきのびん ポカテロ/ぽかてろ コーダレーンへはこの道/こーだれーんへはこのみち モスコー/もすこー ツインフォールズ/ついんふぉーるず
        クレーターズオブザムーンにも寄ろう/くれーたーずおぶざむーんにもよろう ソートゥース山脈/そーとぅーすさんみゃく ヘルズキャニオンの写真を撮る/へるずきゃにおんのしゃしんをとる レッドフィッシュ湖/れっどふぃっしゅこ ブルーノー砂丘/ぶるーのーさきゅう
        サンバレー/さんばれー ベイクドポテト/べいくどぽてと スターガーネット/すたーがーねっと レインボートラウト/れいんぼーとらうと スパッドキャンディー/すぱっどきゃんでぃー
      `,
      17: `
        イリノイ州/いりのいしゅう シカゴに向かおう/しかごにむかおう クラウドゲートの案内板/くらうどげーとのあんないばん ミシガン湖の方角へ/みしがんこのほうがくへ ディープディッシュピザ/でぃーぷでぃっしゅぴざ
        スプリングフィールドに到着/すぷりんぐふぃーるどにとうちゃく ピオリア/ぴおりあ ロックフォードで合流しよう/ろっくふぉーどでごうりゅうしよう シャンペーン/しゃんぺーん ガリーナ/がりーな
        スターブドロックを目印に/すたーぶどろっくをめじるしに ショーニー国有林/しょーにーこくゆうりん カホキア墳丘の写真が届いた/かほきあふんきゅうのしゃしんがとどいた バハイ礼拝堂/ばはいれいはいどう リンカーンの家/りんかーんのいえ
        アドラー天文台/あどらーてんもんだい ブルースフェスティバル/ぶるーすふぇすてぃばる イタリアンビーフ/いたりあんびーふ ポップコーンミックス/ぽっぷこーんみっくす ホースシューサンド/ほーすしゅーさんど
      `,
      18: `
        インディアナ州/いんでぃあなしゅう インディアナポリスで集合/いんでぃあなぽりすでしゅうごう スピードウェイが見えた/すぴーどうぇいがみえた モンロー湖の向こうに雲/もんろーこのむこうにくも テンダーロインサンド/てんだーろいんさんど
        フォートウェインで点呼/ふぉーとうぇいんでてんこ エバンズビル/えばんずびる マンシーの手前まで/まんしーのてまえまで サウスベンド/さうすべんど ゲーリー/げーりー
        ターキーラン州立公園が見えてきた/たーきーらんしゅうりつこうえんがみえてきた ブラウン郡の森/ぶらうんぐんのもり ティッペカヌー川も地図で探そう/てぃっぺかぬーがわもちずでさがそう マレンゴ洞窟/まれんごどうくつ フレンチリックの温泉/ふれんちりっくのおんせん
        ノートルダム大学/のーとるだむだいがく カバードブリッジ/かばーどぶりっじ シュガークリームパイ/しゅがーくりーむぱい サイダーの果樹園/さいだーのかじゅえん フージャーバスケ/ふーじゃーばすけ
      `,
      19: `
        アイオワ州/あいおわしゅう デモインを経由/でもいんをけいゆ マディソン郡の屋根付き橋/までぃそんぐんのやねつきばし ロウスヒルズに朝日が差す/ろうすひるずにあさひがさす スイートコーン/すいーとこーん
        シーダーラピッズへ出発/しーだーらぴっずへしゅっぱつ ダベンポート/だべんぽーと スーシティまであと少し/すーしてぃまであとすこし エイムズ/えいむず ダビューク/だびゅーく
        マコケタ洞窟を見に行こう/まこけたどうくつをみにいこう エフィジーマウンズ/えふぃじーまうんず パイクスピーク州立公園の記録を取る/ぱいくすぴーくしゅうりつこうえんのきろくをとる スピリット湖/すぴりっとこ アマナ集落/あまなしゅうらく
        フィールドオブドリームス/ふぃーるどおぶどりーむす バターの牛像/ばたーのうしぞう ルースミートサンド/るーすみーとさんど サワーチェリーパイ/さわーちぇりーぱい カバードワゴン/かばーどわごん
      `,
      20: `
        カンザス州/かんざすしゅう トピカまではこの道/とぴかまではこのみち コスモスフィアを地図に記録/こすもすふぃあをちずにきろく フリントヒルズを望む/ふりんとひるずをのぞむ 小麦畑を抜けて/こむぎばたけをぬけて
        ウィチタ行きの便/うぃちたいきのびん ローレンス/ろーれんす ドッジシティへはこの道/どっじしてぃへはこのみち マンハッタン/まんはったん サライナ/さらいな
        チョークピラミッドにも寄ろう/ちょーくぴらみっどにもよろう トールグラス大草原/とーるぐらすだいそうげん シマロン川の写真を撮る/しまろんがわのしゃしんをとる チェイニー湖/ちぇいにーこ キーパーオブザプレーンズ/きーぱーおぶざぷれーんず
        ブートヒル博物館/ぶーとひるはくぶつかん オズの博物館/おずのはくぶつかん ヒマワリの種/ひまわりのたね スモークブリスケット/すもーくぶりすけっと プレーリーの蜂蜜/ぷれーりーのはちみつ
      `,
      21: `
        ケンタッキー州/けんたっきーしゅう ルイビルに向かおう/るいびるにむかおう チャーチルダウンズの案内板/ちゃーちるだうんずのあんないばん マンモスケーブの方角へ/まんもすけーぶのほうがくへ ホットブラウン/ほっとぶらうん
        レキシントンに到着/れきしんとんにとうちゃく ボーリンググリーン/ぼーりんぐぐりーん フランクフォートで合流しよう/ふらんくふぉーとでごうりゅうしよう オーエンズボロ/おーえんずぼろ パデューカ/ぱでゅーか
        レッドリバー渓谷を目印に/れっどりばーけいこくをめじるしに カンバーランド滝/かんばーらんどだき ランドビトウィーンザレイクスの写真が届いた/らんどびとうぃーんざれいくすのしゃしんがとどいた ナチュラルブリッジ/なちゅらるぶりっじ メアリートッドの家/めありーとっどのいえ
        国立コルベット博物館/こくりつこるべっとはくぶつかん バンジョーの音/ばんじょーのおと バーグー/ばーぐー ミントジュレップ/みんとじゅれっぷ ベネディクティンのサンド/べねでぃくてぃんのさんど
      `,
      22: `
        ルイジアナ州/るいじあなしゅう ニューオーリンズで集合/にゅーおーりんずでしゅうごう ジャクソン広場が見えた/じゃくそんひろばがみえた アチャファラヤ湿地の向こうに雲/あちゃふぁらやしっちのむこうにくも ガンボ/がんぼ
        バトンルージュで点呼/ばとんるーじゅでてんこ ラファイエット/らふぁいえっと シュリーブポートの手前まで/しゅりーぶぽーとのてまえまで レイクチャールズ/れいくちゃーるず ホーマ/ほーま
        ポンチャートレイン湖が見えてきた/ぽんちゃーとれいんこがみえてきた エイブリー島/えいぶりーとう グランドアイルも地図で探そう/ぐらんどあいるもちずでさがそう レッド川/れっどがわ マルディグラ/まるでぃぐら
        サッチモのトランペット/さっちものとらんぺっと スチームボート/すちーむぼーと ジャンバラヤ/じゃんばらや ベニエ/べにえ ザリガニのエトゥフェ/ざりがにのえとぅふぇ
      `,
      23: `
        メイン州/めいんしゅう ルイストンを経由/るいすとんをけいゆ ポートランド岬灯台/ぽーとらんどみさきとうだい アカディア国立公園に朝日が差す/あかでぃあこくりつこうえんにあさひがさす ロブスターロール/ろぶすたーろーる
        バンゴーへ出発/ばんごーへしゅっぱつ バース/ばーす バーハーバーまであと少し/ばーはーばーまであとすこし カムデン/かむでん ケネバンクポート/けねばんくぽーと
        バクスター州立公園を見に行こう/ばくすたーしゅうりつこうえんをみにいこう カターディン山/かたーでぃんさん ムースヘッド湖の記録を取る/むーすへっどこのきろくをとる ペノブスコット湾/ぺのぶすこっとわん アラガッシュ水路/あらがっしゅすいろ
        ブーン島/ぶーんとう 三本マストの帆船/さんぼんますとのはんせん ワイルドブルーベリー/わいるどぶるーべりー ウーピーパイ/うーぴーぱい ポテトキャンディー/ぽてときゃんでぃー
      `,
      24: `
        メリーランド州/めりーらんどしゅう アナポリスまではこの道/あなぽりすまではこのみち フォートマクヘンリーを地図に記録/ふぉーとまくへんりーをちずにきろく チェサピーク湾を望む/ちぇさぴーくわんをのぞむ クラブケーキ/くらぶけーき
        ボルチモア行きの便/ぼるちもあいきのびん フレデリック/ふれでりっく ロックビルへはこの道/ろっくびるへはこのみち ソールズベリー/そーるずべりー オーシャンシティ/おーしゃんしてぃ
        アサティーグ島にも寄ろう/あさてぃーぐとうにもよろう クニンガム滝/くにんがむだき ディープクリーク湖の写真を撮る/でぃーぷくりーくこのしゃしんをとる ブラックウォーター保護区/ぶらっくうぉーたーほごく アンティータムの史跡/あんてぃーたむのしせき
        ウォルターズ美術館/うぉるたーずびじゅつかん パタプスコ川/ぱたぷすこがわ スミス島ケーキ/すみすとうけーき ピットビーフ/ぴっとびーふ ブルークラブ/ぶるーくらぶ
      `,
      25: `
        マサチューセッツ州/まさちゅーせっつしゅう ニューベッドフォードに向かおう/にゅーべっどふぉーどにむかおう オールドノース教会の案内板/おーるどのーすきょうかいのあんないばん ケープコッドの方角へ/けーぷこっどのほうがくへ ボストンクリームパイ/ぼすとんくりーむぱい
        ケンブリッジに到着/けんぶりっじにとうちゃく グロスター/ぐろすたー ウースターで合流しよう/うーすたーでごうりゅうしよう ニュートン/にゅーとん ピッツフィールド/ぴっつふぃーるど
        マーサズヴィニヤードを目印に/まーさずゔぃにやーどをめじるしに ナンタケット島/なんたけっととう バークシャー丘陵の写真が届いた/ばーくしゃーきゅうりょうのしゃしんがとどいた グレイロック山/ぐれいろっくさん ウォールデン池/うぉーるでんいけ
        プリマスロック/ぷりますろっく ローウェルの紡績工場/ろーうぇるのぼうせきこうじょう クラムチャウダー/くらむちゃうだー ベイクドビーンズ/べいくどびーんず クランベリー/くらんべりー
      `,
      26: `
        ミシガン州/みしがんしゅう デトロイトで集合/でとろいとでしゅうごう マキノー橋が見えた/まきのーばしがみえた スリーピングベア砂丘の向こうに雲/すりーぴんぐべあさきゅうのむこうにくも チェリーパイ/ちぇりーぱい
        アナーバーで点呼/あなーばーでてんこ グランドラピッズ/ぐらんどらぴっず ランシングの手前まで/らんしんぐのてまえまで フリント/ふりんと トラバースシティ/とらばーすしてぃ
        ピクチャードロックスが見えてきた/ぴくちゃーどろっくすがみえてきた ターカメノン滝/たーかめのんだき アイルロイヤルも地図で探そう/あいるろいやるもちずでさがそう ポーキュパイン山地/ぽーきゅぱいんさんち ヒューロン湖/ひゅーろんこ
        ヘンリーフォード博物館/へんりーふぉーどはくぶつかん モータウンのレコードを聴く/もーたうんのれこーどをきく コニードッグ/こにーどっぐ ブルームーンアイス/ぶるーむーんあいす サクランボの収穫/さくらんぼのしゅうかく
      `,
      27: `
        ミネソタ州/みねそたしゅう ミネアポリスを経由/みねあぽりすをけいゆ ストーンアーチ橋の周辺を確認/すとーんあーちきょうのしゅうへんをかくにん スペリオル湖に朝日が差す/すぺりおるこにあさひがさす ワイルドライススープ/わいるどらいすすーぷ
        セントポールへ出発/せんとぽーるへしゅっぱつ ダルース/だるーす ウィノナまであと少し/うぃのなまであとすこし ブルーミントン/ぶるーみんとん マンケート/まんけーと
        バウンダリーウォーターズを見に行こう/ばうんだりーうぉーたーずをみにいこう ボヤージャーズ国立公園/ぼやーじゃーずこくりつこうえん イタスカ湖の記録を取る/いたすかこのきろくをとる ミネハハの滝/みねははのたき スプリットロック灯台/すぷりっとろっくとうだい
        ガスリー劇場/がすりーげきじょう カヌーの水路/かぬーのすいろ ジューシールーシー/じゅーしーるーしー ホットディッシュ/ほっとでぃっしゅ ハニークリスプ/はにーくりすぷ
      `,
      28: `
        ミシシッピ州/みししっぴしゅう ナチェズまではこの道/なちぇずまではこのみち ヴィックスバーグの史跡を地図に記録/ゔぃっくすばーぐのしせきをちずにきろく ヤズー川を望む/やずーがわをのぞむ マッドパイ/まっどぱい
        ジャクソン行きの便/じゃくそんいきのびん ビロクシ/びろくし ガルフポートへはこの道/がるふぽーとへはこのみち テューペロ/てゅーぺろ オックスフォード/おっくすふぉーど
        デソト国有林にも寄ろう/でそとこくゆうりんにもよろう ホーン島/ほーんとう パスカグーラ川の写真を撮る/ぱすかぐーらがわのしゃしんをとる ローワンオーク/ろーわんおーく ウィンターズビルの墳丘/うぃんたーずびるのふんきゅう
        ブルースのハーモニカ/ぶるーすのはーもにか 堤防沿いの綿畑/ていぼうぞいのわたばたけ ホットタマレス/ほっとたまれす ポーボーイ/ぽーぼーい キャラメルケーキ/きゃらめるけーき
      `,
      29: `
        ミズーリ州/みずーりしゅう セントチャールズに向かおう/せんとちゃーるずにむかおう ゲートウェイアーチの案内板/げーとうぇいあーちのあんないばん オザーク湖の方角へ/おざーくこのほうがくへ セントルイス風リブ/せんとるいすふうりぶ
        カンザスシティに到着/かんざすしてぃにとうちゃく セデーリア/せでーりあ ブランソンで合流しよう/ぶらんそんでごうりゅうしよう ジェファーソンシティ/じぇふぁーそんしてぃ ジョプリン/じょぷりん
        マークトウェイン国有林を目印に/まーくとうぇいんこくゆうりんをめじるしに エレファントロックス/えれふぁんとろっくす オノンダガ洞窟の写真が届いた/おのんだがどうくつのしゃしんがとどいた テーブルロック湖/てーぶるろっくこ シルバーダラーシティ/しるばーだらーしてぃ
        ハンニバルの川岸/はんにばるのかわぎし ユニオン駅の天井/ゆにおんえきのてんじょう トーストラビオリ/とーすとらびおり グーイーバターケーキ/ぐーいーばたーけーき バーントエンド/ばーんとえんど
      `,
      30: `
        モンタナ州/もんたなしゅう ミズーラで集合/みずーらでしゅうごう グレイシャーの山岳道路が見えた/ぐれいしゃーのさんがくどうろがみえた フラットヘッド湖の向こうに雲/ふらっとへっどこのむこうにくも ハックルベリーパイ/はっくるべりーぱい
        ビリングスで点呼/びりんぐすでてんこ ヘレナ/へれな ボーズマンの手前まで/ぼーずまんのてまえまで ビュート/びゅーと グレートフォールズ/ぐれーとふぉーるず
        ベアトゥース山脈が見えてきた/べあとぅーすさんみゃくがみえてきた ビッグホーン峡谷/びっぐほーんきょうこく マディソン川も地図で探そう/までぃそんがわもちずでさがそう ルイスアンドクラーク洞窟/るいすあんどくらーくどうくつ バナックの廃鉱町/ばなっくのはいこうまち
        ロッキー博物館/ろっきーはくぶつかん 銅の採掘跡/どうのさいくつあと パスティ/ぱすてぃ 山のトラウト/やまのとらうと エルクの燻製/えるくのくんせい
      `,
      31: `
        ネブラスカ州/ねぶらすかしゅう オマハを経由/おまはをけいゆ チムニーロックの周辺を確認/ちむにーろっくのしゅうへんをかくにん サンドヒルズに朝日が差す/さんどひるずにあさひがさす ランザサンド/らんざさんど
        リンカーンへ出発/りんかーんへしゅっぱつ グランドアイランド/ぐらんどあいらんど カーニーまであと少し/かーにーまであとすこし スコッツブラフ/すこっつぶらふ ノースプラット/のーすぷらっと
        プラット川を見に行こう/ぷらっとがわをみにいこう トードスツール岩/とーどすつーるいわ ニオブララ川の記録を取る/におぶららがわのきろくをとる マコノヒー湖/まこのひーこ アッシュフォール化石層/あっしゅふぉーるかせきそう
        カーヘンジ/かーへんじ ポニーエクスプレス/ぽにーえくすぷれす コーンハスカーズ/こーんはすかーず ステーキの炭火焼き/すてーきのすみびやき チーズフレンチ/ちーずふれんち
      `,
      32: `
        ネバダ州/ねばだしゅう ラスベガスまではこの道/らすべがすまではこのみち フーバーダムを地図に記録/ふーばーだむをちずにきろく レッドロック峡谷を望む/れっどろっくきょうこくをのぞむ シュリンプカクテル/しゅりんぷかくてる
        リノ行きの便/りのいきのびん カーソンシティ/かーそんしてぃ エルコへはこの道/えるこへはこのみち イーリー/いーりー バージニアシティ/ばーじにあしてぃ
        バレーオブファイアにも寄ろう/ばれーおぶふぁいあにもよろう グレートベイスン/ぐれーとべいすん リーマン洞窟の写真を撮る/りーまんどうくつのしゃしんをとる ピラミッド湖/ぴらみっどこ ルビー山脈/るびーさんみゃく
        ブラックロック砂漠/ぶらっくろっくさばく ネオン博物館/ねおんはくぶつかん バスク料理/ばすくりょうり パインナッツ/ぱいんなっつ プライムリブ/ぷらいむりぶ
      `,
      33: `
        ニューハンプシャー州/にゅーはんぷしゃーしゅう コンコードに向かおう/こんこーどにむかおう マウントワシントンの登山鉄道の案内板/まうんとわしんとんのとざんてつどうのあんないばん ホワイト山地の方角へ/ほわいとさんちのほうがくへ アップルサイダードーナツ/あっぷるさいだーどーなつ
        マンチェスターに到着/まんちぇすたーにとうちゃく ポーツマス/ぽーつます キーンで合流しよう/きーんでごうりゅうしよう ハノーバー/はのーばー ラコニア/らこにあ
        ウィニペソーキー湖を目印に/うぃにぺそーきーこをめじるしに フランコニアノッチ/ふらんこにあのっち フルーム峡谷の写真が届いた/ふるーむきょうこくのしゃしんがとどいた モナドノック山/もなどのっくさん クロフォード峠/くろふぉーどとうげ
        ストロベリーバンク/すとろべりーばんく ダートマスの時計塔/だーとますのとけいとう パンプキンフェスティバル/ぱんぷきんふぇすてぃばる メープルキャンディー/めーぷるきゃんでぃー グラナイト州の石切り場/ぐらないとしゅうのいしきりば
      `,
      34: `
        ニュージャージー州/にゅーじゃーじーしゅう ニューアークで集合/にゅーあーくでしゅうごう ケープメイ灯台が見えた/けーぷめいとうだいがみえた ジャージー海岸の向こうに雲/じゃーじーかいがんのむこうにくも ポークロール/ぽーくろーる
        トレントンで点呼/とれんとんでてんこ ジャージーシティ/じゃーじーしてぃ プリンストンの手前まで/ぷりんすとんのてまえまで アトランティックシティ/あとらんてぃっくしてぃ ホーボーケン/ほーぼーけん
        パインバレンズが見えてきた/ぱいんばれんずがみえてきた デラウェアウォーターギャップ/でらうぇあうぉーたーぎゃっぷ パターソン大滝も地図で探そう/ぱたーそんおおたきもちずでさがそう リバティ州立公園/りばてぃしゅうりつこうえん アイランドビーチ/あいらんどびーち
        バトスト村/ばとすとむら トーマスエジソンの研究所/とーますえじそんのけんきゅうじょ 塩キャラメル/しおきゃらめる トマトパイ/とまとぱい ジャージートマトの収穫/じゃーじーとまとのしゅうかく
      `,
      35: `
        ニューメキシコ州/にゅーめきしこしゅう サンタフェを経由/さんたふぇをけいゆ タオスプエブロの周辺を確認/たおすぷえぶろのしゅうへんをかくにん ホワイトサンズに朝日が差す/ほわいとさんずにあさひがさす チリシチュー/ちりしちゅー
        アルバカーキへ出発/あるばかーきへしゅっぱつ ラスクルーセス/らすくるーせす ロズウェルまであと少し/ろずうぇるまであとすこし ギャラップ/ぎゃらっぷ ファーミントン/ふぁーみんとん
        カールズバッド洞窟を見に行こう/かーるずばっどどうくつをみにいこう チャコ文化遺跡/ちゃこぶんかいせき バンデリアの岩窟住居の記録を取る/ばんでりあのがんくつじゅうきょのきろくをとる シップロック/しっぷろっく ビスティ荒地/びすてぃあれち
        熱気球の祭典/ねつききゅうのさいてん ターコイズの装飾/たーこいずのそうしょく ソパピーヤ/そぱぴーや ブルーコーンのトルティーヤ/ぶるーこーんのとるてぃーや ビスコチート/びすこちーと
      `,
      36: `
        ニューヨーク州/にゅーよーくしゅう トロイまではこの道/とろいまではこのみち 自由の女神を地図に記録/じゆうのめがみをちずにきろく ナイアガラの滝を望む/ないあがらのたきをのぞむ ベーグルの朝食/べーぐるのちょうしょく
        オールバニ行きの便/おーるばにいきのびん ロチェスター/ろちぇすたー シラキュースへはこの道/しらきゅーすへはこのみち イサカ/いさか サラトガスプリングス/さらとがすぷりんぐす
        アディロンダック山地にも寄ろう/あでぃろんだっくさんちにもよろう ラッチワース渓谷/らっちわーすけいこく レイクプラシッドの写真を撮る/れいくぷらしっどのしゃしんをとる ハドソン川/はどそんがわ ワトキンスグレン/わときんすぐれん
        ブルックリン橋/ぶるっくりんきょう タイムズスクエア/たいむずすくえあ バッファローウィング/ばっふぁろーうぃんぐ アップルサイダー/あっぷるさいだー チーズケーキ/ちーずけーき
      `,
      37: `
        ノースカロライナ州/のーすかろらいなしゅう シャーロットに向かおう/しゃーろっとにむかおう ポーツマス島の案内板/ぽーつますとうのあんないばん アウターバンクスの方角へ/あうたーばんくすのほうがくへ プルドポーク/ぷるどぽーく
        ローリーに到着/ろーりーにとうちゃく ダラム/だらむ アシュビルで合流しよう/あしゅびるでごうりゅうしよう ウィンストンセーラム/うぃんすとんせーらむ グリーンズボロ/ぐりーんずぼろ
        ブルーリッジ山脈を目印に/ぶるーりっじさんみゃくをめじるしに チムニーロック公園/ちむにーろっくこうえん グランドファーザー山の写真が届いた/ぐらんどふぁーざーさんのしゃしんがとどいた ルッキンググラス滝/るっきんぐぐらすだき エノ川/えのがわ
        ビルトモア邸/びるともあてい キティホークの飛行場/きてぃほーくのひこうじょう ハッシュパピー/はっしゅぱぴー モラビアンクッキー/もらびあんくっきー サツマイモパイ/さつまいもぱい
      `,
      38: `
        ノースダコタ州/のーすだこたしゅう ビスマークで集合/びすまーくでしゅうごう ナイフ川の史跡が見えた/ないふがわのしせきがみえた リトルミズーリ川の向こうに雲/りとるみずーりがわのむこうにくも クネーフラスープ/くねーふらすーぷ
        ファーゴで点呼/ふぁーごでてんこ グランドフォークス/ぐらんどふぉーくす マイノットの手前まで/まいのっとのてまえまで ディキンソン/でぃきんそん ジェームズタウン/じぇーむずたうん
        デビルズ湖が見えてきた/でびるずこがみえてきた タートル山地/たーとるさんち セオドアルーズベルト国立公園/せおどあるーずべるとこくりつこうえん サカカウィア湖/さかかうぃあこ シェイエン川/しぇいえんがわ
        ペンビナ渓谷/ぺんびなけいこく 北の大草原/きたのだいそうげん レフセ/れふせ ジューンベリーのジャム/じゅーんべりーのじゃむ ヒマワリ油/ひまわりあぶら
      `,
      39: `
        オハイオ州/おはいおしゅう カントンを経由/かんとんをけいゆ ローブリング橋の周辺を確認/ろーぶりんぐきょうのしゅうへんをかくにん エリー湖に朝日が差す/えりーこにあさひがさす シンシナティチリ/しんしなてぃちり
        クリーブランドへ出発/くりーぶらんどへしゅっぱつ コロンバス/ころんばす デイトンまであと少し/でいとんまであとすこし トレド/とれど アクロン/あくろん
        カイヤホガ渓谷を見に行こう/かいやほがけいこくをみにいこう ホッキングヒルズ/ほっきんぐひるず ケリーズ島の記録を取る/けりーずとうのきろくをとる オールドマンズケーブ/おーるどまんずけーぶ サーペントマウンド/さーぺんとまうんど
        航空博物館/こうくうはくぶつかん ロックの殿堂/ろっくのでんどう バックアイチョコ/ばっくあいちょこ ポーランドボーイ/ぽーらんどぼーい シェーカーレモンパイ/しぇーかーれもんぱい
      `,
      40: `
        オクラホマ州/おくらほましゅう タルサまではこの道/たるさまではこのみち ルート六十六を地図に記録/るーとろくじゅうろくをちずにきろく ウィチタ山地を望む/うぃちたさんちをのぞむ オニオンバーガー/おにおんばーがー
        エドモンド行きの便/えどもんどいきのびん ノーマン/のーまん ロートンへはこの道/ろーとんへはこのみち イーニド/いーにど スティルウォーター/すてぃるうぉーたー
        ターナー滝にも寄ろう/たーなーだきにもよろう ロバーズケーブ/ろばーずけーぶ ブラックメサの写真を撮る/ぶらっくめさのしゃしんをとる グレートソルトプレーンズ/ぐれーとそるとぷれーんず キーストーン湖/きーすとーんこ
        フィルブルック美術館/ふぃるぶるっくびじゅつかん カウボーイの鞍/かうぼーいのくら チキンフライドステーキ/ちきんふらいどすてーき フライドオクラ/ふらいどおくら バーベキューボローニャ/ばーべきゅーぼろーにゃ
      `,
      41: `
        オレゴン州/おれごんしゅう セーラムに向かおう/せーらむにむかおう ピトック邸の案内板/ぴとっくていのあんないばん クレーター湖の方角へ/くれーたーこのほうがくへ マリオンベリーパイ/まりおんべりーぱい
        ポートランドに到着/ぽーとらんどにとうちゃく ユージーン/ゆーじーん ベンドで合流しよう/べんどでごうりゅうしよう アストリア/あすとりあ ニューポート/にゅーぽーと
        コロンビア川峡谷を目印に/ころんびあがわきょうこくをめじるしに キャノンビーチ/きゃのんびーち フッド山の写真が届いた/ふっどさんのしゃしんがとどいた ペインテッドヒルズ/ぺいんてっどひるず シルバーフォールズ/しるばーふぉーるず
        海岸の砂丘/かいがんのさきゅう ウィラメット渓谷/うぃらめっとけいこく ヘーゼルナッツ/へーぜるなっつ ティラムックチーズ/てぃらむっくちーず ラズベリーのソルベ/らずべりーのそるべ
      `,
      42: `
        ペンシルベニア州/ぺんしるべにあしゅう フィラデルフィアで集合/ふぃらでるふぃあでしゅうごう 独立記念館が見えた/どくりつきねんかんがみえた ポコノ山地の向こうに雲/ぽこのさんちのむこうにくも チーズステーキ/ちーずすてーき
        ピッツバーグで点呼/ぴっつばーぐでてんこ ハリスバーグ/はりすばーぐ ランカスターの手前まで/らんかすたーのてまえまで エリー/えりー スクラントン/すくらんとん
        フォーリングウォーターが見えてきた/ふぉーりんぐうぉーたーがみえてきた ゲティスバーグ/げてぃすばーぐ ヒッコリーランも地図で探そう/ひっこりーらんもちずでさがそう オハイオパイル/おはいおぱいる リケッツグレン/りけっつぐれん
        バレーフォージ/ばれーふぉーじ 自由の鐘/じゆうのかね ソフトプレッツェル/そふとぷれっつぇる シューフライパイ/しゅーふらいぱい ファンネルケーキ/ふぁんねるけーき
      `,
      44: `
        ロードアイランド州/ろーどあいらんどしゅう ブリストルまではこの道/ぶりすとるまではこのみち クリフウォークを地図に記録/くりふうぉーくをちずにきろく ナラガンセット湾を望む/ならがんせっとわんをのぞむ コーヒーミルク/こーひーみるく
        プロビデンス行きの便/ぷろびでんすいきのびん ポータケット/ぽーたけっと ウォリックへはこの道/うぉりっくへはこのみち ウーンソケット/うーんそけっと ウェスタリー/うぇすたりー
        ブロック島にも寄ろう/ぶろっくとうにもよろう コナニカット島/こなにかっととう ビーバーテイル灯台の写真を撮る/びーばーているとうだいのしゃしんをとる ミスクアミカットビーチ/みすくあみかっとびーち ゴダード記念公園/ごだーどきねんこうえん
        ウォーターファイア/うぉーたーふぁいあ 銀細工/ぎんざいく クラムケーキ/くらむけーき ジョニーケーキ/じょにーけーき フローズンレモネード/ふろーずんれもねーど
      `,
      45: `
        サウスカロライナ州/さうすかろらいなしゅう チャールストンに向かおう/ちゃーるすとんにむかおう レインボーロウの案内板/れいんぼーろうのあんないばん マートルビーチの方角へ/まーとるびーちのほうがくへ シュリンプとグリッツ/しゅりんぷとぐりっつ
        コロンビアに到着/ころんびあにとうちゃく グリーンビル/ぐりーんびる スパータンバーグで合流しよう/すぱーたんばーぐでごうりゅうしよう ビューフォート/びゅーふぉーと エイケン/えいけん
        コンガリー国立公園を目印に/こんがりーこくりつこうえんをめじるしに テーブルロック山/てーぶるろっくさん フォリービーチの写真が届いた/ふぉりーびーちのしゃしんがとどいた エディスト島/えでぃすととう パリス山/ぱりすさん
        サムター要塞/さむたーようさい スイートグラスのかご/すいーとぐらすのかご ベンネウエハース/べんねうえはーす オクラの煮込み/おくらのにこみ ホッピンジョン/ほっぴんじょん
      `,
      46: `
        サウスダコタ州/さうすだこたしゅう ラピッドシティで集合/らぴっどしてぃでしゅうごう ラシュモア山が見えた/らしゅもあさんがみえた バッドランズの向こうに雲/ばっどらんずのむこうにくも チズリック/ちずりっく
        スーフォールズで点呼/すーふぉーるずでてんこ ピア/ぴあ アバディーンの手前まで/あばでぃーんのてまえまで デッドウッド/でっどうっど カスター/かすたー
        ウィンドケーブが見えてきた/うぃんどけーぶがみえてきた ジュエルケーブ/じゅえるけーぶ シルバン湖も地図で探そう/しるばんこもちずでさがそう スピアフィッシュ峡谷/すぴあふぃっしゅきょうこく ベアビュート/べあびゅーと
        コーンパレス/こーんぱれす ウォールのロードサイド店/うぉーるのろーどさいどてん クーヘン/くーへん フライブレッドタコス/ふらいぶれっどたこす ワイルドプラムジャム/わいるどぷらむじゃむ
      `,
      47: `
        テネシー州/てねしーしゅう ナッシュビルを経由/なっしゅびるをけいゆ グレースランドの周辺を確認/ぐれーすらんどのしゅうへんをかくにん スモーキー山脈に朝日が差す/すもーきーさんみゃくにあさひがさす ホットチキン/ほっとちきん
        メンフィスへ出発/めんふぃすへしゅっぱつ ノックスビル/のっくすびる チャタヌーガまであと少し/ちゃたぬーがまであとすこし クラークスビル/くらーくすびる ジョンソンシティ/じょんそんしてぃ
        ルビー滝を見に行こう/るびーだきをみにいこう フォールクリーク滝/ふぉーるくりーくだき リールフット湖の記録を取る/りーるふっとこのきろくをとる カンバーランド高原/かんばーらんどこうげん ノリス湖/のりすこ
        グランドオールオプリ/ぐらんどおーるおぷり ブルーグラスの演奏/ぶるーぐらすのえんそう ドライラブのリブ/どらいらぶのりぶ ムーンパイ/むーんぱい バナナプディング/ばななぷでぃんぐ
      `,
      48: `
        テキサス州/てきさすしゅう サンアントニオまではこの道/さんあんとにおまではこのみち アラモ砦を地図に記録/あらもとりでをちずにきろく ビッグベンドを望む/びっぐべんどをのぞむ チリコンカン/ちりこんかん
        ヒューストン行きの便/ひゅーすとんいきのびん ダラス/だらす オースティンへはこの道/おーすてぃんへはこのみち エルパソ/えるぱそ フォートワース/ふぉーとわーす
        パロデュロ渓谷にも寄ろう/ぱろでゅろけいこくにもよろう グアダルーペ山地/ぐあだるーぺさんち パドレ島の写真を撮る/ぱどれとうのしゃしんをとる エンチャンテッドロック/えんちゃんてっどろっく ハミルトンプール/はみるとんぷーる
        宇宙飛行の管制室/うちゅうひこうのかんせいしつ ロングホーンの牛/ろんぐほーんのうし 朝食タコス/ちょうしょくたこす チップスとケソ/ちっぷすとけそ コラーチェ/こらーちぇ
      `,
      49: `
        ユタ州/ゆたしゅう ソルトレイクシティに向かおう/そるとれいくしてぃにむかおう デリケートアーチの案内板/でりけーとあーちのあんないばん グレートソルト湖の方角へ/ぐれーとそるとこのほうがくへ フライソースのポテト/ふらいそーすのぽてと
        プロボに到着/ぷろぼにとうちゃく オグデン/おぐでん モアブで合流しよう/もあぶでごうりゅうしよう セントジョージ/せんとじょーじ パークシティ/ぱーくしてぃ
        ザイオン峡谷を目印に/ざいおんきょうこくをめじるしに ブライスキャニオン/ぶらいすきゃにおん キャニオンランズの写真が届いた/きゃにおんらんずのしゃしんがとどいた ボンネビル塩原/ぼんねびるえんげん キャピトルリーフ/きゃぴとるりーふ
        アンテロープ島/あんてろーぷとう パイオニアの荷車/ぱいおにあのにぐるま フューネラルポテト/ふゅーねらるぽてと ダッチオーブンの煮込み/だっちおーぶんのにこみ ラズベリーシェイク/らずべりーしぇいく
      `,
      50: `
        バーモント州/ばーもんとしゅう バーリントンで集合/ばーりんとんでしゅうごう ロックオブエイジズの採石場が見えた/ろっくおぶえいじずのさいせきじょうがみえた グリーン山地の向こうに雲/ぐりーんさんちのむこうにくも メープルシロップ/めーぷるしろっぷ
        モントピリアで点呼/もんとぴりあでてんこ ラトランド/らとらんど ストウの手前まで/すとうのてまえまで ベニントン/べにんとん ブラトルボロ/ぶらとるぼろ
        シャンプレーン湖が見えてきた/しゃんぷれーんこがみえてきた マンスフィールド山/まんすふぃーるどさん クィーチー渓谷も地図で探そう/くぃーちーけいこくもちずでさがそう ウィロビー湖/うぃろびーこ キャメルズハンプ/きゃめるずはんぷ
        シェルバーン博物館/しぇるばーんはくぶつかん 楓の紅葉/かえでのこうよう チェダーチーズ/ちぇだーちーず アップルバター/あっぷるばたー クリーミーソフト/くりーみーそふと
      `,
      51: `
        バージニア州/ばーじにあしゅう リッチモンドを経由/りっちもんどをけいゆ モンティチェロの周辺を確認/もんてぃちぇろのしゅうへんをかくにん シェナンドー渓谷に朝日が差す/しぇなんどーけいこくにあさひがさす スミスフィールドのハム/すみすふぃーるどのはむ
        ノーフォークへ出発/のーふぉーくへしゅっぱつ アレクサンドリア/あれくさんどりあ ウィリアムズバーグまであと少し/うぃりあむずばーぐまであとすこし ロアノーク/ろあのーく シャーロッツビル/しゃーろっつびる
        ルーレイ洞窟を見に行こう/るーれいどうくつをみにいこう マカフィーノブ/まかふぃーのぶ ジェームズ川の記録を取る/じぇーむずがわのきろくをとる チンコティーグ島/ちんこてぃーぐとう ケープチャールズ/けーぷちゃーるず
        マウントバーノン/まうんとばーのん 大西洋の造船所/たいせいようのぞうせんじょ ブランズウィックシチュー/ぶらんずうぃっくしちゅー リンゴの干し菓子/りんごのほしがし ピーナッツスープ/ぴーなっつすーぷ
      `,
      53: `
        ワシントン州/わしんとんしゅう シアトルに向かおう/しあとるにむかおう スペースニードルの案内板/すぺーすにーどるのあんないばん レーニア山の方角へ/れーにあさんのほうがくへ アーモンドロカ/あーもんどろか
        タコマに到着/たこまにとうちゃく スポケーン/すぽけーん オリンピアで合流しよう/おりんぴあでごうりゅうしよう ベリンガム/べりんがむ ヤキマ/やきま
        オリンピック半島を目印に/おりんぴっくはんとうをめじるしに ノースカスケード/のーすかすけーど セントヘレンズ火山の写真が届いた/せんとへれんずかざんのしゃしんがとどいた サンフアン諸島/さんふあんしょとう パルース滝/ぱるーすだき
        パイクプレイス市場/ぱいくぷれいすしじょう ホーの雨林/ほーのうりん ワラワラのタマネギ/わらわらのたまねぎ ダンジネスクラブ/だんじねすくらぶ ラベンダーのはちみつ/らべんだーのはちみつ
      `,
      54: `
        ウェストバージニア州/うぇすとばーじにあしゅう モーガンタウンで集合/もーがんたうんでしゅうごう ニューリバーゴージ橋が見えた/にゅーりばーごーじきょうがみえた セネカロックスの向こうに雲/せねかろっくすのむこうにくも ペパロニロール/ぺぱろにろーる
        ルイスバーグで点呼/るいすばーぐでてんこ ハンティントン/はんてぃんとん ホイーリングの手前まで/ほいーりんぐのてまえまで パーカーズバーグ/ぱーかーずばーぐ マーティンズバーグ/まーてぃんずばーぐ
        ブラックウォーター滝が見えてきた/ぶらっくうぉーたーだきがみえてきた ドリーソッズ/どりーそっず スプルースノブも地図で探そう/すぷるーすのぶもちずでさがそう ハーパーズフェリー/はーぱーずふぇりー グリーンブライア川/ぐりーんぶらいあがわ
        キャスの蒸気鉄道/きゃすのじょうきてつどう マウンテンミュージック/まうんてんみゅーじっく そば粉のパンケーキ/そばこのぱんけーき ランプの若葉/らんぷのわかば リンゴのバター/りんごのばたー
      `,
      55: `
        ウィスコンシン州/うぃすこんしんしゅう アップルトンを経由/あっぷるとんをけいゆ ミルウォーキー美術館の周辺を確認/みるうぉーきーびじゅつかんのしゅうへんをかくにん バラブー川に朝日が差す/ばらぶーがわにあさひがさす チーズカード/ちーずかーど
        マディソンへ出発/までぃそんへしゅっぱつ グリーンベイ/ぐりーんべい オシュコシュまであと少し/おしゅこしゅまであとすこし ラクロス/らくろす シボイガン/しぼいがん
        ドア半島を見に行こう/どあはんとうをみにいこう エイポスル諸島/えいぽするしょとう デビルズレイクの記録を取る/でびるずれいくのきろくをとる ケトルモレーン/けとるもれーん ウィネベーゴ湖/うぃねべーごこ
        アイスエイジトレイル/あいすえいじとれいる ランボーフィールド/らんぼーふぃーるど ブラートヴルスト/ぶらーとゔるすと バターバーガー/ばたーばーがー クランベリー収穫祭/くらんべりーしゅうかくさい
      `,
      56: `
        ワイオミング州/わいおみんぐしゅう シャイアンまではこの道/しゃいあんまではこのみち イエローストーンを地図に記録/いえろーすとーんをちずにきろく グランドティトンを望む/ぐらんどてぃとんをのぞむ バイソンバーガー/ばいそんばーがー
        キャスパー行きの便/きゃすぱーいきのびん ララミー/ららみー コーディへはこの道/こーでぃへはこのみち シェリダン/しぇりだん ロックスプリングス/ろっくすぷりんぐす
        デビルズタワーにも寄ろう/でびるずたわーにもよろう ビッグホーン山脈/びっぐほーんさんみゃく フレーミングゴージの写真を撮る/ふれーみんぐごーじのしゃしんをとる ホットスプリングス州立公園/ほっとすぷりんぐすしゅうりつこうえん フォッシルビュート/ふぉっしるびゅーと
        インディペンデンスロック/いんでぃぺんでんすろっく オレゴントレイルの幌馬車/おれごんとれいるのほろばしゃ ロデオの投げ縄/ろでおのなげなわ カウボーイクッキー/かうぼーいくっきー マス釣り/ますつり
      `,
    },
  };

  const frontPlaces = {
    eu: {
      1: "アイルランド/あいるらんど ダブリン/だぶりん コーク/こーく ゴールウェイ/ごーるうぇい",
      2: "イギリス/いぎりす ロンドン/ろんどん エジンバラ/えじんばら オックスフォード/おっくすふぉーど",
      3: "ポルトガル/ぽるとがる リスボン/りすぼん ポルト/ぽると コインブラ/こいんぶら",
      4: "スペイン/すぺいん マドリード/まどりーど バルセロナ/ばるせろな セビリア/せびりあ",
      5: "フランス/ふらんす パリ/ぱり リヨン/りよん マルセイユ/まるせいゆ",
      6: "ベルギー/べるぎー ブリュッセル/ぶりゅっせる ブルージュ/ぶるーじゅ ゲント/げんと",
      7: "オランダ/おらんだ アムステルダム/あむすてるだむ ロッテルダム/ろってるだむ ユトレヒト/ゆとれひと",
      8: "ルクセンブルク/るくせんぶるく ルクセンブルク市/るくせんぶるくし ヴィアンデン/ゔぃあんでん エヒテルナハ/えひてるなは",
      9: "ドイツ/どいつ ベルリン/べるりん ハンブルク/はんぶるく ミュンヘン/みゅんへん",
      10: "デンマーク/でんまーく コペンハーゲン/こぺんはーげん オーフス/おーふす オーデンセ/おーでんせ",
      11: "スウェーデン/すうぇーでん ストックホルム/すとっくほるむ ウプサラ/うぷさら マルメ/まるめ",
      12: "フィンランド/ふぃんらんど ヘルシンキ/へるしんき トゥルク/とぅるく タンペレ/たんぺれ",
      13: "エストニア/えすとにあ タリン/たりん タルトゥ/たるとぅ パルヌ/ぱるぬ",
      14: "ラトビア/らとびあ リガ/りが ユールマラ/ゆーるまら リエパーヤ/りえぱーや",
      15: "リトアニア/りとあにあ ビリニュス/びりにゅす カウナス/かうなす クライペダ/くらいぺだ",
      16: "ポーランド/ぽーらんど ワルシャワ/わるしゃわ クラクフ/くらくふ グダニスク/ぐだにすく",
      17: "チェコ/ちぇこ プラハ/ぷらは ブルノ/ぶるの オストラバ/おすとらば",
      18: "スロバキア/すろばきあ ブラチスラバ/ぶらちすらば コシツェ/こしつぇ ニトラ/にとら",
      19: "オーストリア/おーすとりあ ウィーン/うぃーん ザルツブルク/ざるつぶるく インスブルック/いんすぶるっく",
      20: "ハンガリー/はんがりー ブダペスト/ぶだぺすと ペーチ/ぺーち セゲド/せげど",
      21: "スロベニア/すろべにあ リュブリャナ/りゅぶりゃな ブレッド/ぶれっど ピラン/ぴらん",
      22: "クロアチア/くろあちあ ザグレブ/ざぐれぶ スプリト/すぷりと ドゥブロブニク/どぅぶろぶにく",
      23: "イタリア/いたりあ ローマ/ろーま フィレンツェ/ふぃれんつぇ ナポリ/なぽり",
      24: "マルタ/まるた バレッタ/ばれった ゴゾ島/ごぞとう イムディーナ/いむでぃーな",
      25: "ルーマニア/るーまにあ ブカレスト/ぶかれすと ブラショフ/ぶらしょふ シビウ/しびう",
      26: "ブルガリア/ぶるがりあ ソフィア/そふぃあ プロブディフ/ぷろぶでぃふ バルナ/ばるな",
      27: "ギリシャ/ぎりしゃ アテネ/あてね テッサロニキ/てっさろにき クレタ島/くれたとう",
      28: "キプロス/きぷろす ニコシア/にこしあ ラルナカ/らるなか パフォス/ぱふぉす",
      29: "アイスランド/あいすらんど レイキャビク/れいきゃびく アークレイリ/あーくれいり ヴィーク/ゔぃーく",
      30: "ノルウェー/のるうぇー オスロ/おすろ ベルゲン/べるげん トロムソ/とろむそ",
      31: "スイス/すいす ベルン/べるん チューリヒ/ちゅーりひ ジュネーブ/じゅねーぶ",
      32: "リヒテンシュタイン/りひてんしゅたいん ファドゥーツ/ふぁどぅーつ シャーン/しゃーん バルザース/ばるざーす",
      33: "モナコ/もなこ モンテカルロ/もんてかるろ フォンヴィエイユ/ふぉんゔぃえいゆ モナコ港/もなここう",
      34: "アンドラ/あんどら アンドララベリャ/あんどららべりゃ カニーリョ/かにーりょ オルディノ/おるでぃの",
      35: "サンマリノ/さんまりの ティターノ山/てぃたーのさん グアイタ/ぐあいた チェスタ/ちぇすた",
      36: "バチカン/ばちかん サンピエトロ広場/さんぴえとろひろば システィーナ礼拝堂/しすてぃーなれいはいどう バチカン美術館/ばちかんびじゅつかん",
      37: "ボスニア・ヘルツェゴビナ/ぼすにあへるつぇごびな サラエボ/さらえぼ モスタル/もすたる バニャルカ/ばにゃるか",
      38: "セルビア/せるびあ ベオグラード/べおぐらーど ノビサド/のびさど ニシュ/にしゅ",
      39: "モンテネグロ/もんてねぐろ ポドゴリツァ/ぽどごりつぁ コトル/ことる ブドバ/ぶどば",
      40: "アルバニア/あるばにあ ティラナ/てぃらな ベラト/べらと ドゥラス/どぅらす",
      41: "北マケドニア/きたまけどにあ スコピエ/すこぴえ オフリド/おふりど ビトラ/びとら",
      42: "ベラルーシ/べらるーし ミンスク/みんすく ブレスト/ぶれすと フロドナ/ふろどな",
      43: "ウクライナ/うくらいな キーウ/きーう リビウ/りびう オデーサ/おでーさ",
      44: "モルドバ/もるどば キシナウ/きしなう バルツィ/ばるつぃ オルヘイ/おるへい",
      45: "ロシア/ろしあ モスクワ/もすくわ サンクトペテルブルク/さんくとぺてるぶるく カザン/かざん",
    },
    asia: {
      1: "トルコ/とるこ アンカラ/あんから イスタンブール/いすたんぶーる イズミル/いずみる",
      2: "ジョージア/じょーじあ トビリシ/とびりし バトゥミ/ばとぅみ クタイシ/くたいし",
      3: "アルメニア/あるめにあ エレバン/えればん ギュムリ/ぎゅむり セバン湖/せばんこ",
      4: "アゼルバイジャン/あぜるばいじゃん バクー/ばくー ガンジャ/がんじゃ シェキ/しぇき",
      5: "シリア/しりあ ダマスカス/だますかす アレッポ/あれっぽ パルミラ/ぱるみら",
      6: "レバノン/ればのん ベイルート/べいるーと ビブロス/びぶろす バールベック/ばーるべっく",
      7: "イスラエル/いすらえる テルアビブ/てるあびぶ ハイファ/はいふぁ ナザレ/なざれ",
      8: "パレスチナ/ぱれすちな ラマラ/らまら ベツレヘム/べつれへむ ジェリコ/じぇりこ",
      9: "ヨルダン/よるだん アンマン/あんまん ペトラ/ぺとら アカバ/あかば",
      10: "イラク/いらく バグダッド/ばぐだっど バスラ/ばすら モスル/もする",
      11: "クウェート/くうぇーと クウェート市/くうぇーとし ファイラカ島/ふぁいらかとう クウェートタワー/くうぇーとたわー",
      12: "バーレーン/ばーれーん マナーマ/まなーま ムハラク/むはらく リファー/りふぁー",
      13: "カタール/かたーる ドーハ/どーは ルサイル/るさいる アルワクラ/あるわくら",
      14: "アラブ首長国連邦/あらぶしゅちょうこくれんぽう アブダビ/あぶだび ドバイ/どばい シャルジャ/しゃるじゃ",
      15: "オマーン/おまーん マスカット/ますかっと サラーラ/さらーら ニズワ/にずわ",
      16: "イエメン/いえめん サナア/さなあ アデン/あでん ソコトラ島/そことらとう",
      17: "サウジアラビア/さうじあらびあ リヤド/りやど ジッダ/じっだ メディナ/めでぃな",
      18: "トルクメニスタン/とるくめにすたん アシガバート/あしがばーと メルブ/めるぶ マル/まる",
      19: "ウズベキスタン/うずべきすたん タシケント/たしけんと サマルカンド/さまるかんど ブハラ/ぶはら",
      20: "タジキスタン/たじきすたん ドゥシャンベ/どぅしゃんべ ホジェンド/ほじぇんど パミール高原/ぱみーるこうげん",
      21: "キルギス/きるぎす ビシュケク/びしゅけく オシ/おし イシククル湖/いしくくるこ",
      22: "カザフスタン/かざふすたん アスタナ/あすたな アルマトイ/あるまとい シムケント/しむけんと",
      23: "イラン/いらん テヘラン/てへらん シーラーズ/しーらーず イスファハン/いすふぁはん",
      24: "アフガニスタン/あふがにすたん カブール/かぶーる ヘラート/へらーと バーミヤン/ばーみやん",
      25: "パキスタン/ぱきすたん イスラマバード/いすらまばーど ラホール/らほーる カラチ/からち",
      26: "ネパール/ねぱーる カトマンズ/かとまんず ポカラ/ぽから ルンビニ/るんびに",
      27: "ブータン/ぶーたん ティンプー/てぃんぷー パロ/ぱろ プナカ/ぷなか",
      28: "バングラデシュ/ばんぐらでしゅ ダッカ/だっか チッタゴン/ちったごん クルナ/くるな",
      29: "スリランカ/すりらんか コロンボ/ころんぼ キャンディ/きゃんでぃ ゴール/ごーる",
      30: "モルディブ/もるでぃぶ マレ/まれ アッドゥ環礁/あっどぅかんしょう フルマーレ/ふるまーれ",
      31: "インド/いんど デリー/でりー ムンバイ/むんばい チェンナイ/ちぇんない",
      32: "ミャンマー/みゃんまー ヤンゴン/やんごん マンダレー/まんだれー バガン/ばがん",
      33: "タイ/たい バンコク/ばんこく チェンマイ/ちぇんまい アユタヤ/あゆたや",
      34: "ラオス/らおす ビエンチャン/びえんちゃん ルアンパバーン/るあんぱばーん パクセー/ぱくせー",
      35: "カンボジア/かんぼじあ プノンペン/ぷのんぺん シエムリアプ/しえむりあぷ アンコールワット/あんこーるわっと",
      36: "ベトナム/べとなむ ハノイ/はのい フエ/ふえ ホーチミン/ほーちみん",
      37: "マレーシア/まれーしあ クアラルンプール/くあらるんぷーる マラッカ/まらっか ペナン島/ぺなんとう",
      38: "シンガポール/しんがぽーる セントーサ島/せんとーさとう マリーナベイ/まりーなべい ブキティマ/ぶきてぃま",
      39: "ブルネイ/ぶるねい バンダルスリブガワン/ばんだるすりぶがわん テンブロン/てんぶろん セリア/せりあ",
      40: "フィリピン/ふぃりぴん マニラ/まにら セブ/せぶ ダバオ/だばお",
      41: "東ティモール/ひがしてぃもーる ディリ/でぃり バウカウ/ばうかう アタウロ島/あたうろとう",
      42: "インドネシア/いんどねしあ ジャカルタ/じゃかるた バリ島/ばりとう ジャワ島/じゃわとう",
      43: "モンゴル/もんごる ウランバートル/うらんばーとる ゴビ砂漠/ごびさばく カラコルム/からこるむ",
      44: "北朝鮮/きたちょうせん 平壌/ぴょんやん 開城/けそん 元山/うぉんさん",
      45: "韓国/かんこく ソウル/そうる 釜山/ぷさん 済州島/ちぇじゅとう",
      46: "中国/ちゅうごく 北京/ぺきん 上海/しゃんはい 西安/せいあん",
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
      const places = frontPlaces[country]?.[id];
      const prompts = localPrompts[country]?.[id];
      if (!places && !prompts) return null;
      const pairs = places ? words(places).flatMap(([place, reading]) => [
        [place, reading], [place + "へ進む", reading + "へすすむ"],
        [place + "からの便り", reading + "からのたより"], [place + "への道を探す", reading + "へのみちをさがす"],
        [place + "を地図に記す", reading + "をちずにしるす"],
      ]) : words(prompts);
      localLists.set(key, lengthOrder(pairs));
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

function fieldRadio(volume, attacks) {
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

  function soundBuffer(name) {
    const recording = library[name];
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
  function start(buffer, group, level, when, {pan = 0, rate = 1, offset = 0, priority = 0, output} = {}) {
    const source = context.createBufferSource(), gain = context.createGain();
    source.buffer = buffer;
    source.playbackRate.value = rate;
    gain.gain.value = level;
    source.connect(gain);
    const position = pan && context.createStereoPanner ? context.createStereoPanner() : null;
    if (position) { position.pan.value = pan; gain.connect(position); }
    (position || gain).connect(output ?? (group === "hit" ? battlefield : master));
    const voice = {source, gain, group, priority, when};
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
  function playHits(hits) {
    if (!battlefield || !volume || document.hidden || context.state !== "running") return;
    const priority = h => (h.factor >= 2 ? 3 : 0) + (h.strikeIndex || h.role === "h" ? 2 : 0) + (h.team === 1 ? 1 : 0);
    hits.sort((a,b) => priority(b) - priority(a));
    const now = context.currentTime;
    let started = 0;
    for (const hit of hits) {
      const key = hit.team + "/" + hitKey(hit);
      if (now - (lastHit.get(key) ?? -Infinity) < .085) continue;
      const sounding = [...voices].filter(v => v.group === "hit");
      if (sounding.length >= 5) {
        const oldest = sounding.reduce((a,b) => a.priority < b.priority || (a.priority === b.priority && a.when <= b.when) ? a : b);
        if (now - oldest.when < .12 && oldest.priority >= priority(hit)) continue;
        release(oldest);
      }
      lastHit.set(key, now);
      start(hitBuffer(hit), "hit", hit.team === 1 ? .46 : .32, context.currentTime, {pan:hit.pan, priority:priority(hit)});
      if (++started === 3) break;
    }
  }
  for (const event of ["pointerdown","keydown","click"]) screenListen(document, event, unlock, {capture:true,passive:true});
  screenListen(document, "visibilitychange", () => { if (document.hidden) suspendAudio(); else resumeAudio(); });
  screenListen(window, "pagehide", () => stop());
  if (typeof screenLife !== "undefined") screenLife.signal.addEventListener("abort", () => {
    stop();
    master?.disconnect();
    warmList = [];
  }, {once: true});
  return {
    play, present, playHits, stop, unlock,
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
  const titles = {home: "作戦本部", map: "戦区マップ", formation: "部隊編成", guide: "仲間図鑑", battle: "拠点戦"};
  const heading = ["formation", "guide"].includes(page) ? "h1" : "span";
  mast.innerHTML = `<div class="shell mast-inner">
    <div class="mast-location"><a class="wordmark" href="${homePath}" aria-label="打鍵戦線 作戦本部"><i class="keyboard-mark" aria-hidden="true"></i><span>打鍵戦線</span></a>
      <i class="mast-divider" aria-hidden="true">/</i><${heading} id="screen-label">${demoMenu?.dataset.title ?? titles[page]}</${heading}></div>
    <nav aria-label="メインメニュー">
      <a id="nav-home" href="${homePath}">作戦本部</a>
      <a id="nav-map" href="${base}japan-stage-map.html">戦区マップ</a>
      <a id="nav-team" href="${base}formation.html">編成・育成</a>
      <a id="nav-roster" href="${base}field-guide.html">図鑑</a>
    </nav>
    <div class="mast-tools"><span class="wallet" aria-label="所持経験値"><b>XP</b> <output id="hq-xp">—</output></span>
      <button class="player-switch" data-player-switch aria-haspopup="dialog" aria-keyshortcuts="U" hidden><strong data-player-name></strong><small>ユーザー切替</small></button>
      <button class="sound-button" id="sound-settings" aria-label="サウンド設定" aria-haspopup="dialog" title="サウンド設定"><span class="sound-bars" aria-hidden="true"><i></i><i></i><i></i></span></button>
    </div></div>`;
  if (demoMenu) {
    const nav = mast.querySelector("nav");
    nav.replaceChildren(demoMenu.content.cloneNode(true));
    nav.setAttribute("aria-label", "開発用デモ");
    mast.querySelector(".wordmark").setAttribute("aria-label", "打鍵戦線 デモ一覧");
  }
  if (home || page === "map") mast.insertAdjacentHTML("afterend", `<div class="shell command-fronts"><nav class="fronts" aria-label="戦線マップ">
    ${campaignCountries.map(key => `<a id="front-${key}" data-map-country="${key}" hidden><b>${campaignLevels[key].name}戦線</b><small id="${key}-progress"></small></a>`).join("")}
  </nav></div>`);
  document.body.insertAdjacentHTML("beforeend", `<dialog id="hq-dialog" aria-labelledby="dialog-title">
    <header><h2 id="dialog-title"></h2><form method="dialog"><button class="close" aria-label="閉じる" autofocus>×</button></form></header>
    <div class="dialog-body" id="dialog-body"></div></dialog>`);
  const section = {home: "nav-home", map: "nav-map", formation: "nav-team", guide: "nav-roster", battle: "nav-map"}[page];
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
    get("nav-roster").href = page === "guide" ? "#main" : session.href(base + "field-guide.html", id, options);
    const activeFrontIndex = campaignCountries.indexOf(activeCountry(profile));
    for (const link of document.querySelectorAll(".fronts a")) {
      const dest = link.dataset.mapCountry;
      const destIndex = campaignCountries.indexOf(dest);
      if (dest === country) link.setAttribute("aria-current", "true");
      else link.removeAttribute("aria-current");
      const locked = destIndex > activeFrontIndex;
      link.hidden = destIndex > activeFrontIndex + 1;
      const previous = campaignCountries[destIndex - 1];
      get(dest + "-progress").textContent = locked ? campaignLevels[previous].name + "制圧で解放"
        : savedFront(profile, dest).cleared.length + " / " + campaignLevels[dest].count;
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
      const scenes = {home: "hq", map: country === "usa" ? "america" : country, formation: "formation", guide: "guidebook"};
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
    openPanel(page === "battle" ? "pause" : "hq", "サウンド設定", row);
  });
  return {bind, refresh};
})();

;
"use strict";

const GameKeys = (() => {
  const controls = 'a[href], a[aria-keyshortcuts], button, input:not([type="hidden"]), select, textarea, summary, [tabindex="0"]';
  const textField = 'input:not([type]), input[type="text"], input[type="search"], textarea, [contenteditable="true"]';
  const directions = new Map([["j", 1], ["k", -1], ["a", -1], ["d", 1], ["h", -1], ["l", 1]]);
  let pendingField;

  function markClose(dialog) {
    const close = dialog.querySelector('.player-close, form[method="dialog"] button');
    if (close && !close.hasAttribute("aria-keyshortcuts")) close.setAttribute("aria-keyshortcuts", "F");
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
    const step = directions.get(key);
    const directOnly = !step && !["s", "f", "g", ";", " ", "enter"].includes(key);
    const active = document.activeElement;
    if (key === "escape" && !document.querySelector("dialog:modal")) {
      const pageDialog = document.querySelector("main dialog[open]");
      if (pageDialog) { event.preventDefault(); pageDialog.close(); }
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
    if (step && key !== "j" && key !== "k" && adjust(target, step)) {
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
    if (key === "f") {
      if (dialog) {
        if (dialog.dispatchEvent(new Event("cancel", {cancelable: true}))) dialog.close();
      } else if (pause?.getAttribute("aria-pressed") === "true" && visible(pause) && enabled(pause)) {
        pause.click();
      } else {
        const back = items.find(el => el.hasAttribute("data-key-back"));
        back?.click();
      }
    } else if (key !== " " && key !== "enter") {
      return;
    } else if (target.matches(textField)) {
      target.focus();
      clearField();
    } else if (target.hasAttribute("data-key-submit")) {
      const action = document.getElementById(target.dataset.keySubmit);
      if (visible(action) && enabled(action)) action.click();
    } else if (target.matches("select, input[type=range]") || target.hasAttribute("data-key-arrows")) {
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
    const shortcuts = ["A", "S", "D", "H", "L", ";"];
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
  document.querySelector(".objective").textContent = "全188拠点を制圧。各戦線に再出撃して、残る勲章を獲得できます。";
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
    ["上部タブへ移動", ["1", "2", "3", "4"]],
    ["ユーザー切替", ["U"]],
    ["次・前の項目", ["J", "K"]],
    ["値の変更", ["A", "D"]],
    ["決定", ["Enter", "Space"]],
    ["戻る", ["F"]],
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
