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
