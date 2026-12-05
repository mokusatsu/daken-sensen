GameApp.register("debug/index.html", {"title":"デバッグ | 打鍵戦線","styles":[{"href":"game/command-shell.css?v=216b89046235"},{"href":"game/players.css?v=85fbd2d5bc4d"},{"css":"\n    .debug-shell { width: min(900px, 100%); padding-top: clamp(24px, 6vw, 56px); }\n    .debug-head { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: end; gap: 16px; margin-bottom: 22px; }\n    .debug-head h1 { font-size: clamp(28px, 5vw, 44px); line-height: 1.2; }\n    .debug-player { margin: 5px 0 0; color: var(--dim); }\n    .debug-actions { display: flex; flex-wrap: wrap; gap: 8px; }\n    .debug-forms { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 310px), 1fr)); gap: 14px; align-items: start; }\n    .debug-panel { display: grid; align-content: start; gap: 14px; padding: clamp(16px, 3vw, 24px); border: 1px solid var(--line); border-radius: 10px; background: var(--panel); }\n    .debug-panel h2 { font-size: 20px; }\n    .debug-field { display: grid; gap: 6px; min-width: 0; }\n    .debug-field label { font-weight: 700; }\n    .debug-field :is(input, select), .debug-button { min-height: 44px; border: 1px solid #63747d; border-radius: 6px; }\n    .debug-field :is(input, select) { width: 100%; padding: 7px 10px; background: var(--base); color: var(--paper); font: inherit; }\n    .debug-button { display: inline-flex; align-items: center; justify-content: center; padding: 8px 13px; background: #2a3a45; color: var(--paper); font-weight: 750; }\n    .debug-button:hover { border-color: var(--mint); }\n    .debug-button.primary { border-color: var(--orange); background: var(--orange); color: #251c17; }\n    .debug-button.primary:hover { background: #ffb480; }\n    .debug-help { color: var(--dim); font-size: 14px; line-height: 1.55; }\n    .debug-feedback { min-height: 1.5em; color: var(--mint); font-weight: 700; }\n    .debug-shell [hidden] { display: none !important; }\n  "}],"attributes":[{"name":"data-country","value":"japan"}],"html":"\n  <main class=\"shell debug-shell\" id=\"main\">\n    <header class=\"debug-head\">\n      <div><h1>デバッグ</h1><p class=\"debug-player\">プレイヤー <strong id=\"debug-player\"></strong></p></div>\n      <nav class=\"debug-actions\" aria-label=\"画面の移動\">\n        <a class=\"debug-button\" id=\"debug-player-link\" href=\"index.html\">ユーザーを選び直す</a>\n        <a class=\"debug-button\" id=\"debug-home\" href=\"../index.html\">作戦本部へ</a>\n      </nav>\n    </header>\n    <div class=\"debug-forms\">\n      <form class=\"debug-panel\" id=\"debug-exp\" aria-labelledby=\"debug-exp-title\">\n        <h2 id=\"debug-exp-title\">EXP編集</h2>\n        <div class=\"debug-field\">\n          <label for=\"debug-exp-value\">所持EXP</label>\n          <input id=\"debug-exp-value\" type=\"number\" inputmode=\"numeric\" min=\"0\" step=\"1\" required=\"\">\n        </div>\n        <div class=\"debug-actions\"><button class=\"debug-button primary\" type=\"submit\">EXPを保存</button></div>\n        <p class=\"debug-feedback\" id=\"debug-exp-status\" role=\"status\"></p>\n      </form>\n      <form class=\"debug-panel\" id=\"debug-unlock\" aria-labelledby=\"debug-unlock-title\">\n        <h2 id=\"debug-unlock-title\">地点の開放</h2>\n        <div class=\"debug-field\"><label for=\"debug-country\">戦線</label><select id=\"debug-country\"></select></div>\n        <div class=\"debug-field\"><label for=\"debug-stage\">地点</label><select id=\"debug-stage\" aria-describedby=\"debug-stage-status\"></select></div>\n        <p class=\"debug-help\" id=\"debug-stage-status\"></p>\n        <p class=\"debug-help\">選んだ地点まで出撃できるようにします。手前の拠点は制圧済みになり、そこで加入する仲間が加わります。</p>\n        <div class=\"debug-actions\">\n          <button class=\"debug-button primary\" type=\"submit\">この地点まで開放</button>\n          <a class=\"debug-button\" id=\"debug-map\" hidden=\"\">地図を開く</a>\n        </div>\n        <p class=\"debug-feedback\" id=\"debug-unlock-status\" role=\"status\"></p>\n      </form>\n      <section class=\"debug-panel\" aria-labelledby=\"debug-battle-history-title\">\n        <h2 id=\"debug-battle-history-title\">戦闘履歴</h2>\n        <div class=\"debug-actions\"><button class=\"debug-button\" id=\"debug-battle-history\" type=\"button\">履歴をJSONで保存</button></div>\n        <p class=\"debug-feedback\" id=\"debug-battle-history-status\" role=\"status\"></p>\n      </section>\n      <form class=\"debug-panel\" id=\"debug-growth\" aria-labelledby=\"debug-growth-title\">\n        <h2 id=\"debug-growth-title\">レベルアップ補正</h2>\n        <div class=\"debug-field\">\n          <label for=\"debug-growth-mode\">計算方式</label>\n          <select id=\"debug-growth-mode\" aria-describedby=\"debug-growth-help\">\n            <option value=\"curve\">新計算方式（曲線補正・デフォルト）</option>\n            <option value=\"legacy\">従来方式（線形 +10%/Lv）</option>\n          </select>\n        </div>\n        <p class=\"debug-help\" id=\"debug-growth-help\">新計算方式は体力・威力それぞれの曲線倍率で成長します。従来方式は 1Lv ごとに基準値の +10%（Lv.99 で 10.8倍）になります。</p>\n        <div class=\"debug-actions\"><button class=\"debug-button primary\" type=\"submit\">補正方式を保存</button></div>\n        <p class=\"debug-feedback\" id=\"debug-growth-status\" role=\"status\"></p>\n      </form>\n    </div>\n  </main>\n  \n  \n  \n  <template id=\"campaign-screen\" data-players=\"debug\"></template>\n  \n\n\n"}, function* (screenLife) {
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

const LevelGrowth = (() => {
  const curveId = "micro31_0.44";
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
      ...Array.from({length: 197}, (_, i) => 1 + 0.5 * i),
      ...steps.flatMap(([c, w]) => [c - w, c + w]),
    ])].sort((a, b) => a - b);
    const acc = [0];
    for (let j = 1; j < xs.length; j++) acc.push(acc[j - 1] + integral(xs[j - 1], xs[j]));
    return level => {
      const x = Math.min(99, Math.max(1, level));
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
  const table = Object.freeze(Array.from({length: 99}, (_, i) => Object.freeze({hp: hp(i + 1), power: power(i + 1)})));

  function normalizeMode(mode) {
    return mode === "legacy" ? "legacy" : "curve";
  }

  function levelMultipliers(level, mode = "curve") {
    const safe = Number.isFinite(level) ? Math.max(1, Math.round(level)) : 1;
    if (normalizeMode(mode) === "legacy") {
      const ratio = (safe + 9) / 10;
      return {hp: ratio, power: ratio};
    }
    return table[Math.min(99, safe) - 1];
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
    const get = id => document.getElementById(id);
    const session = openCampaign(commandData.starters);
    const {state} = session;
    const exp = get("debug-exp-value");
    const country = get("debug-country");
    const stage = get("debug-stage");
    const map = get("debug-map");
    const growthMode = get("debug-growth-mode");
    const initial = campaignFront(state).nextBase;
    const format = new Intl.NumberFormat("ja-JP");
    const gameFile = file => new URL(file, screenLife.gameBase).href;

    get("debug-player").textContent = GamePlayers.get(GamePlayers.active).name;
    get("debug-player-link").href = gameFile("../debug/index.html");
    const exportHistory = get("debug-battle-history");
    const historyStatus = get("debug-battle-history-status");
    exportHistory.addEventListener("click", async () => {
      exportHistory.disabled = true;
      try {
        const records = await BattleHistory.list(GamePlayers.active);
        if (screenLife.signal.aborted) return;
        if (!records.length) {
          historyStatus.textContent = "保存済みの戦闘履歴がありません。";
          return;
        }
        records.sort((first, second) => first.startedAt.localeCompare(second.startedAt));
        const url = URL.createObjectURL(new Blob([JSON.stringify(records, null, 2)], {type: "application/json"}));
        const link = document.createElement("a");
        link.href = url;
        link.download = "daken-sensen-battle-history.json";
        link.click();
        window.setTimeout(() => URL.revokeObjectURL(url), 1000);
        historyStatus.textContent = format.format(records.length) + "戦分の履歴を書き出しました。";
      } catch {
        historyStatus.textContent = "戦闘履歴を読み込めませんでした。";
      } finally {
        exportHistory.disabled = false;
      }
    });
    exp.max = maxCampaignExperience;
    exp.value = state.experience;
    growthMode.value = LevelGrowth.normalizeMode(state.levelGrowth);
    for (const key of campaignCountries) country.add(new Option(campaignLevels[key].name, key));
    country.value = initial.country;

    function stagesInFront() {
      return commandData.stages.filter(entry => entry.country === country.value);
    }

    function showAvailability() {
      const stages = stagesInFront();
      const target = stages.find(entry => entry.id === Number(stage.value));
      const cleared = savedFront(state, target.country).cleared;
      const available = frontUnlocked(state, target.country) && stageAvailable(stages, target.id, cleared);
      get("debug-stage-status").textContent = cleared.includes(target.id) ? "制圧済み" : available ? "出撃可能" : "未開放";
      map.hidden = !available;
      if (available) map.href = session.href(gameFile(target.country + "-stage-map.html"), target.id, {country: target.country});
      get("debug-home").href = session.href(gameFile("../index.html"), 0);
      return target;
    }

    function chooseStage(id) {
      stage.replaceChildren(...stagesInFront().map(entry => new Option(entry.frontNumber + "　" + entry.name, entry.id)));
      if (id !== undefined) stage.value = String(id);
      showAvailability();
    }

    country.addEventListener("change", () => {
      get("debug-unlock-status").textContent = "";
      chooseStage();
    });
    stage.addEventListener("change", () => {
      get("debug-unlock-status").textContent = "";
      showAvailability();
    });

    get("debug-exp").addEventListener("submit", event => {
      event.preventDefault();
      if (!exp.reportValidity()) return;
      session.sync();
      const amount = exp.valueAsNumber;
      if (state.experience !== amount) {
        state.experience = amount;
        session.save();
      }
      exp.value = state.experience;
      showAvailability();
      get("debug-exp-status").textContent = format.format(state.experience) + " EXPを保存しました。";
    });

    get("debug-unlock").addEventListener("submit", event => {
      event.preventDefault();
      session.sync();
      const target = showAvailability();
      let added = 0, recruits = 0;
      for (const entry of commandData.stages) {
        if (entry.number >= target.number) break;
        const {cleared} = savedFront(state, entry.country);
        if (!cleared.includes(entry.id)) {
          cleared.push(entry.id);
          added++;
        }
        if (!state.members.includes(entry.recruit)) {
          state.members.push(entry.recruit);
          recruits++;
        }
      }
      if (added || recruits) session.save();
      showAvailability();
      get("debug-unlock-status").textContent = target.name + "まで出撃できます。" +
        (added || recruits ? " 制圧 ＋" + added + "拠点、加入 ＋" + recruits + "体。" : "");
    });

    get("debug-growth").addEventListener("submit", event => {
      event.preventDefault();
      session.sync();
      const mode = LevelGrowth.normalizeMode(growthMode.value);
      if (state.levelGrowth !== mode) {
        state.levelGrowth = mode;
        session.save();
      }
      growthMode.value = LevelGrowth.normalizeMode(state.levelGrowth);
      showAvailability();
      get("debug-growth-status").textContent =
        (mode === "legacy" ? "従来方式（線形 +10%/Lv）" : "新計算方式（曲線補正・デフォルト）") + "を保存しました。";
    });

    screenListen(window, "storage", () => {
      if (!session.sync()) return;
      if (document.activeElement !== exp) exp.value = state.experience;
      if (document.activeElement !== growthMode) growthMode.value = LevelGrowth.normalizeMode(state.levelGrowth);
      showAvailability();
    });
    chooseStage(initial.id);

});
