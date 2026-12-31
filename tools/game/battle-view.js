"use strict";

const art = battleArt;
const assignedAttacks = createAssignedAttacks(createCharacterSprites(art.camera.pitch), art.camera.pitch, true);
const fortOcclusion = createFortOcclusion(art);
const get = id => document.getElementById(id);
let field = get("field");
let cornerLayout;
const worldContext = field.getContext("2d");
const backdrop = document.createElement("canvas");
const atlases = new Map();
const compact = matchMedia("(max-width: 640px)");
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
const yaw = art.camera.heading * Math.PI / 180;
const cameraSin = Math.sin(yaw);
const cameraCos = Math.cos(yaw);
const laneAngle = Math.atan2(cameraCos * art.camera.pitch, -cameraSin);
const nearEdge = [[58, 204], [953, 204]];
const groundRim = [[37, -185], [59, -206], [948, -206], [974, -182],
  [974, 183], nearEdge[1], nearEdge[0], [35, 185]];
const groundDepth = 31;
const flags = ["#ffad8b", "#b6b2ff"];
const impactStyles = {
  .25: {name: "かなりいまひとつ", tone: "#c7b2df", radius: 9, rank: 1},
  .5: {name: "いまひとつ", tone: "#b6e3fa", radius: 14, rank: 2},
  1: {name: "等倍", tone: "#fff2cb", radius: 20, rank: 3},
  2: {name: "ばつぐん", tone: "#ffb576", radius: 30, rank: 4},
  4: {name: "ちょうばつぐん", tone: "#fff6a8", radius: 44, rank: 5},
  0: {name: "無効", tone: "#c6cadf", radius: 14, rank: 0},
};
const step = rules.step;
const initialSeed = 0x503df971;
const cardsById = new Map(art.cards.map(card => [card.id, card]));
const plans = new Map(art.presets.map(preset => [preset.id, preset]));
const session = openCampaign(art.opening[1]);
const imported = session ? null : readFormation();
const battleParams = new URLSearchParams(location.search);
const missionRequested = Boolean(session && battleParams.has("mission"));
const missionUnit = Number(battleParams.get("mission"));
const drill = session && !missionRequested && battleParams.get("exercise") === "daily"
  ? FieldOrders.daily(FieldOrders.dayKey()) : null;
const frontStages = session ? art.stages.filter(entry => entry.country === session.country) : [];
const campaignStage = session && frontUnlocked(session.state, session.country) && stageAvailable(frontStages, session.stageId, session.front.cleared)
  ? frontStages.find(entry => entry.id === session.stageId) : null;
function sortieMission() {
  const mission = hometownMission(session.state, missionUnit);
  return mission && campaignStage?.recruit === mission.unit && mission.origin.country === session.country &&
    mission.origin.id === session.stageId && !battleParams.has("exercise") &&
    session.state.levels[mission.unit] === mission.level && session.state.slots.includes(mission.unit) ? mission : null;
}
const mission = missionRequested ? sortieMission() : null;
const missionScenery = mission && new Image();
if (missionScenery) missionScenery.src = "media/" + mission.origin.image;
function missionTrainingLink(open = false) {
  const origin = commandData.stages.find(stage => stage.recruit === missionUnit);
  return session.href("formation.html", origin?.id ?? session.stageId,
    {unit: missionUnit, country: origin?.country ?? session.country, ...(open ? {training: 1} : {})});
}
const stage = drill ? {name: drill.name, number: 12, region: "日替わり演習", boss: false,
  enemies: plans.get(drill.enemy).ids.map(id => ({id, level: 1}))} : missionRequested
  ? mission && {...campaignStage, averageEnemyLevel: mission.level, enemies: campaignStage.enemies.map(({id}) => ({id, level: mission.level}))}
  : campaignStage && campaignEncounter(campaignStage,session.state);
const fieldPreview = Boolean(get("demo-navigation"));
const regionEntry = battleFields.find(stage, !session && fieldPreview && battleParams.get("field"));
let regionalField = null;
let backdropFrame = -2;
let fieldName = regionEntry?.name ?? stage?.name ?? "草丘の関所";
const reserveCount = bossWaveCount(stage);
const validTeam = session?.state.slots.some(id => cardsById.has(id));
if (missionRequested && !mission) GamePlayers.go(missionTrainingLink(true));
else if (session && (!stage || (!drill && !validTeam))) GamePlayers.go(session.href(session.mapFile));
const guide = get("battle-guide");
const outcome = get("outcome");
const reveal = get("recruit-reveal");
const strategy = get("strategy-dialog");
const details = get("battle-details");
const summonKeys = ["A", "S", "D", "F", "G"];
const autoStrategyKeys = ["J", "K", "L"];
const autoStrategySelector = get("auto-strategy");
const autoStrategyButtons = Array.from(autoStrategySelector.querySelectorAll("[data-auto-strategy]"));
const autoStrategySteps = autoStrategySelector.querySelectorAll("[data-strategy-step]");
if (stage) get("supply").before(autoStrategySelector);
const radio = fieldRadio(session?.state.volume ?? .6, BattleAttacks, superAttackSounds);
CommandShell.bind(session, {radio, onSettingsChange: () => {
  if (session) { get("battle-volume").value = Math.round(session.state.volume * 100); campaignLinks(); }
}});
let scene;
let battle;
let allySlots = [];
let paused = false;
let loading = false;
let chibaPreparing = false;
let restartId = 0;
let resultShown = false;
let pendingResult = null;
let collapse = null;
let resultKeysUnlockAt = 0;
let countdownRemaining = 0;
let promptDeck;
let score;
let battleHistoryEntry;
let exerciseMultiplier = 0;
let battleSeed;
let messageUntil = 0;
let activeSeconds = 0;
let orderPulse;
let lastBreachAt = -Infinity;
let lastBaseHp = [rules.baseHealth, rules.baseHealth];
let timeout = false;
let touchVisible = session?.state.touchKeys ?? matchMedia("(pointer: coarse)").matches;
let lastTouchHint;
let typingEngine = null;
let sample = null;
let frameRequest = 0;
let priorTime = 0;
let sinceHud = 0;
let accumulator = 0;
let eventHead = null;
let lastInHud = null;

function make(tag, text, css) {
  const element = document.createElement(tag);
  if (text !== undefined) element.textContent = text;
  if (css) element.className = css;
  return element;
}

function readFormation() {
  const raw = new URLSearchParams(location.hash.slice(1)).get("formation");
  if (!raw) return null;
  try {
    const {ids, levels} = JSON.parse(raw);
    if (!Array.isArray(ids) || !ids.length || ids.length > 5 || new Set(ids).size !== ids.length ||
        ids.some(id => !cardsById.has(id))) return null;
    const cap = allyLevelCap();
    const validLevels = Object.fromEntries(ids.map(id => [id, allyLevel(levels?.[id], cap)]));
    return {id: "formation", label: "編成画面の部隊", ids, levels: validLevels};
  } catch {
    return null;
  }
}

async function loadAtlas(id) {
  if (!atlases.has(id)) {
    const image = new Image();
    image.src = art.atlases[id];
    atlases.set(id, image);
  }
  const sheet = atlases.get(id);
  try {
    await sheet.decode();
  } catch (error) {
    if (atlases.get(id) === sheet) atlases.delete(id);
    throw error;
  }
}

function drawPortrait(canvas, frame) {
  const [x, y, w, h, , , atlasId] = frame;
  canvas.width = w;
  canvas.height = h;
  canvas.getContext("2d").drawImage(atlases.get(atlasId), x, y, w, h, 0, 0, w, h);
}

function across(lane) {
  return (lane - (rules.lanes - 1) / 2) * rules.laneSpacing;
}

function project(u, v, z = 0) {
  // スプライトの正面（ローカルの +y）をレーンに、左側（-x）を横方向に合わせる。
  const forward = u - 500;
  const x = -forward * cameraSin - v * cameraCos;
  const y = forward * cameraCos - v * cameraSin;
  return [scene.width / 2 + x * scene.scale, scene.middle + y * scene.scale * art.camera.pitch - z];
}

function polygon(ctx, points) {
  ctx.beginPath();
  for (const [x, y] of points) ctx.lineTo(x, y);
  ctx.closePath();
}

function worldShape(ctx, points, color, z = 0) {
  polygon(ctx, points.map(([u, v]) => project(u, v, z)));
  ctx.fillStyle = color;
  ctx.fill();
}

function strip(ctx, left, right, near, far, color, z = 0) {
  worldShape(ctx, [[left, near], [right, near], [right, far], [left, far]], color, z);
}

function pathLine(ctx, from, to, color, width) {
  ctx.beginPath();
  ctx.moveTo(...from);
  ctx.lineTo(...to);
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.stroke();
}

function drawBanners(ctx) {
  // The banners mark each approach outside the ten playable lanes.
  for (const [team, u] of [[0, 155], [1, 845]]) {
    for (const v of [-193, 193]) {
      const [x, y] = project(u, v);
      strip(ctx, u - 9, u + 9, v - 7, v + 7, "#65594e", 1);
      strip(ctx, u - 7, u + 7, v - 5, v + 5, "#d4c4a0", 4);
      const pole = Math.round(x);
      ctx.fillStyle = "#584643";
      ctx.fillRect(pole - 1, Math.round(y - 30), 3, 27);
      ctx.fillStyle = flags[team];
      polygon(ctx, [[pole + 2, y - 29], [pole + 17, y - 26], [pole + 12, y - 22], [pole + 15, y - 18], [pole + 2, y - 20]]);
      ctx.fill();
      ctx.fillStyle = "#fff1ce";
      ctx.fillRect(pole + 4, Math.round(y - 26), 3, 4);
    }
  }
}

function sizeBattlefield() {
  scene = compact.matches
    ? {width: 880, height: 460, scale: .78, middle: 226}
    : {width: 1280, height: 535, scale: 1.12, middle: 258};
  if (regionalField) {
    scene.scale *= .86;
    scene.middle -= 20;
  }
}

function makeBackdrop() {
  sizeBattlefield();
  field.width = backdrop.width = scene.width;
  field.height = backdrop.height = scene.height;
  const ctx = backdrop.getContext("2d");
  backdropFrame=-2;
  if (regionalField) updateRegionalBackdrop(0);
  else {
    paintDefaultBackdrop(ctx);
    finishBattleBackdrop(ctx,scene.width,scene.height);
  }
}

function updateRegionalBackdrop(seconds) {
  const frame=regionalField.hasMotion && !reducedMotion.matches ? Math.floor(seconds*12) : -1;
  if (frame===backdropFrame) return;
  backdropFrame=frame;
  const ctx=backdrop.getContext("2d");
  regionalField.paint(ctx,scene,project);
  if (regionalField.hasMotion) regionalField.paintMotion(ctx,scene,frame>=0 ? frame/12 : null);
  finishBattleBackdrop(ctx,scene.width,scene.height);
}

function paintDefaultBackdrop(ctx) {
  const {width, height} = scene;
  const ground = ctx.createLinearGradient(0, 0, width, height);
  const palettes = {
    "九州・沖縄": ["#284c57", "#183746", "#142b39", "#a9bc89", "#a2b885", "#86ada0"],
    "中国": ["#394755", "#283441", "#202b38", "#b6ac84", "#b9b089", "#a5a07d"],
    "四国": ["#2d5147", "#233c39", "#1b3032", "#a2ba7c", "#a9bf8a", "#89aa79"],
    "近畿": ["#554450", "#3b3344", "#2b2838", "#c9af81", "#c2ab82", "#a69f8a"],
    "中部": ["#344e59", "#293b44", "#202f3a", "#adc3a0", "#b6c8a9", "#a2b9a2"],
    "関東": ["#4b4656", "#343344", "#26293a", "#c0b497", "#b7ad98", "#aba398"],
    "東北": ["#3a4d5d", "#2c3c50", "#212e3f", "#b0c5bc", "#c8d4bd", "#9fb6ad"],
    "北海道": ["#46596d", "#334559", "#263549", "#d2e3df", "#c1d9dc", "#b3ccd4"],
    "北東部": ["#405464", "#304753", "#213340", "#b59571", "#b8aa80", "#a89373"],
    "中西部": ["#405b61", "#354955", "#263940", "#c9b87b", "#b9ae71", "#a79e72"],
    "南部": ["#485a52", "#314b4a", "#24403e", "#a6ba83", "#abb47a", "#8da57b"],
    "西部": ["#66555b", "#4e404c", "#36313d", "#d3a17c", "#c39778", "#ad876e"],
    "アラスカ": ["#425a72", "#324859", "#253b50", "#d9e9e7", "#bdd9db", "#aac8d1"],
    "ハワイ": ["#335e72", "#234b60", "#1a394c", "#aecb8e", "#aabb82", "#8ebda0"],
  };
  const colors = palettes[stage?.region] ?? ["#30434d", "#24353f", "#1c2d38", "#9ba778", "#a6b286", "#8fa88b"];
  ground.addColorStop(0, colors[0]);
  ground.addColorStop(.55, colors[1]);
  ground.addColorStop(1, colors[2]);
  ctx.fillStyle = ground;
  ctx.fillRect(0, 0, width, height);
  ctx.fillStyle = "#8a86ad4c";
  for (let y = 10; y < height; y += 18) {
    for (let x = 8 + (y % 36 ? 9 : 0); x < width; x += 18) ctx.fillRect(x, y, 1.5, 1.5);
  }

  worldShape(ctx, groundRim, "#181729bb", -groundDepth);
  worldShape(ctx, groundRim, "#34334a", -25);
  worldShape(ctx, groundRim, "#534554", -21);
  worldShape(ctx, groundRim, "#74614f", -15);
  worldShape(ctx, groundRim, "#826d4d", -10);
  worldShape(ctx, groundRim, "#6c7957", -5);
  const grass = ctx.createLinearGradient(...project(26, 0), ...project(970, 0));
  grass.addColorStop(0, colors[3]);
  grass.addColorStop(.50, colors[4]);
  grass.addColorStop(1, colors[5]);
  worldShape(ctx, groundRim, grass);
  ctx.save();
  ctx.clip();
  strip(ctx, 35, 237, -205, 205, "#f2b8872a");
  strip(ctx, 760, 980, -205, 205, "#7c81bf25");
  for (let lane = 0; lane < rules.lanes; lane++) {
    const v = across(lane);
    strip(ctx, 91, 909, v - 14, v + 14, lane % 2 === 0 ? "#e2dbad43" : "#f0e5bd2b");
    pathLine(ctx, project(114, v + 14), project(885, v + 14), "#53685050", 1);
    for (let u = 190; u < 850; u += 80) {
      strip(ctx, u, u + 15, v - 1.3, v + 1.3, "#53674d60");
      strip(ctx, u + 20, u + 23, v - 1, v + 1, "#eee3b267");
    }
  }

  let seeds = 8291;
  function dot() {
    seeds = (Math.imul(seeds, 1664525) + 1013904223) >>> 0;
    return seeds / 4294967296;
  }
  for (let i = 0; i < 490; i++) {
    const u = 48 + dot() * 904;
    const v = -199 + dot() * 398;
    const w = 3 + dot() * 8;
    const dye = dot();
    strip(ctx, u, u + w, v, v + 2 + dot() * 3, dye > .62 ? "#dedcac60" : "#54744960");
  }
  // レーンの外側にだけ、地面から立つ草や石を置く。
  for (let i = 0; i < 51; i++) {
    const u = 61 + dot() * 887;
    const v = (dot() < .5 ? -1 : 1) * (177 + dot() * 20);
    const [x, y] = project(u, v);
    ctx.fillStyle = "#43594298";
    ctx.fillRect(Math.round(x) - 3, Math.round(y) - 1, 10, 3);
    ctx.fillStyle = dot() > .72 ? "#e6d4a4" : "#53754c";
    const h = 4 + Math.round(dot() * 9);
    ctx.fillRect(Math.round(x), Math.round(y - h), 3, h);
    ctx.fillRect(Math.round(x) + 4, Math.round(y - h * .56), 3, h * .56);
    ctx.fillStyle = "#b7bb81";
    ctx.fillRect(Math.round(x), Math.round(y - h), 2, 3);
  }
  for (const team of [0, 1]) {
    const u = team === 0 ? 89 : 910;
    const color = team === 0 ? "#eed0a4" : "#d6c8ec";
    strip(ctx, u - 24, u + 24, -46, 46, "#463f55a6");
    strip(ctx, u - 20, u + 20, -42, 42, color);
    strip(ctx, u - 15, u + 15, -34, 34, "#74728295");
    for (let lane = 0; lane < rules.lanes; lane++) {
      const v = across(lane);
      const markU = team === 0 ? 152 : 848;
      const dir = rules.directions[team];
      worldShape(ctx, [[markU, v - 5], [markU + dir * 12, v], [markU, v + 5], [markU + dir * 3, v]], color);
    }
  }
  ctx.restore();
  polygon(ctx, groundRim.map(point => project(...point)));
  ctx.strokeStyle = "#c8c795ba";
  ctx.lineWidth = 1.7;
  ctx.stroke();
  drawBanners(ctx);
}

function packed(ctx, frame, x, y, scale = 1, poison) {
  const [sx, sy, w, h, ox, oy, atlasId] = frame;
  const sheet = atlasId instanceof HTMLCanvasElement ? atlasId : atlases.get(atlasId);
  const dx = Math.round(x - ox * scale), dy = Math.round(y - oy * scale);
  const width = Math.round(w * scale), height = Math.round(h * scale);
  const masked = fortOcclusion.mask(ctx, frame, sheet, dx, dy, width, height);
  if (masked) {
    ctx.drawImage(masked, dx, dy);
    if (poison) ParticleStacks.coat(ctx, masked, [0, 0, width, height, ox * width / w, oy * height / h], dx, dy, width, height, poison.time, poison.hits);
  } else {
    ctx.drawImage(sheet, sx, sy, w, h, dx, dy, width, height);
    if (poison) ParticleStacks.coat(ctx, sheet, frame, dx, dy, width, height, poison.time, poison.hits);
  }
}

function plaque(ctx, text, x, y, fill, ink) {
  ctx.font = '700 13px "Yu Gothic UI", "Meiryo", sans-serif';
  const width = Math.round(ctx.measureText(text).width) + 15;
  ctx.fillStyle = fill;
  ctx.strokeStyle = ink;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.roundRect(x - width / 2, y - 11, width, 21, 4);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = ink;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(text, x, y);
}

function drawFront(ctx, reserveOffset) {
  if (battle.front === null) return;
  const origin = battle.reserveMotion?.from ?? battle.front;
  const u = battle.front + (origin - battle.front) * reserveOffset;
  strip(ctx, u - 6, u + 6, -198, 198, "#4835424e");
  const from = project(u, -198);
  const to = project(u, 198);
  pathLine(ctx, from, to, "#3d2a4dce", 6);
  ctx.setLineDash([12, 5]);
  pathLine(ctx, from, to, "#ffe5a2", 2.5);
  ctx.setLineDash([]);
  for (let lane = 0; lane < rules.lanes; lane++) {
    const v = across(lane);
    worldShape(ctx, [[u - 4, v], [u, v - 5], [u + 4, v], [u, v + 5]], "#fff0c6");
  }
  const [x, y] = project(u, -202);
  plaque(ctx, "会敵ライン", x, y - 34, "#382c47", "#ffe4a0");
}

function drawActor(ctx, actor, x, y, collapseTime, poison) {
  drawActorFrame(ctx, actor, x, y, collapseTime, poison, battle, collapse, stage, art.camera.heading);
}

function drawActorFrame(ctx, actor, x, y, collapseTime, poison, battle, collapse, stage, heading) {
  const {card, hp, u, recoil, attack, team} = actor;
  const pose = card.poses[team];
  const scale = (compact.matches ? 1.19 : .99) + .22 * u / 1000;
  const anim = Math.floor((battle.time - actor.born) * art.fps);
  const liftProgress = recoil ? clamp((battle.time - recoil.start) / recoil.duration, 0, 1) : 0;
  const kick = recoil ? clamp(Math.abs(recoil.to - recoil.from) / 40, .4, 1.8) * Math.sin(Math.PI * liftProgress) : 0;
  const lift = 8 * kick;
  const cast = !collapse && actor.superCast;
  const castTime = cast ? battle.time - cast.start : 0;
  const firing = cast && cast.released && !recoil;
  const attackTime = attack ? (attack.pausedAt ?? battle.time) - attack.start : 0;
  const siege = collapse?.attackers.get(actor.id);
  const actionTime = collapse ? (siege ? ((siege.offset + collapseTime) % siege.cycle) * art.fps : -1)
    : firing ? Math.max(0, (castTime - cast.move.charge) * art.fps) % card.frames
    : attack ? attackTime * art.fps : -1;
  const frame = actionTime >= 0 && actionTime < card.frames
    ? actor.chiba ? actor.chiba.attack[attackTick(card,actionTime)]
      : assignedAttacks.frame(card, CharacterEvolution.stageAt(card.id,card.level),
        (heading + team * 180) % 360, actionTime)
    : !collapse && actor.moving && !recoil ? pose.walk[anim % pose.walk.length] : pose.idle;
  const entrance = battle.time - actor.born;
  const ringRadius = Math.ceil(Math.max(12 * scale + 2, stage && entrance < .55 ? 9 + entrance * 30 : 0));
  fortOcclusion.drawGround(ctx, x, y, ringRadius, paint => {
    paint.fillStyle = team === 0 ? "#855148a8" : "#524b97a8";
    paint.strokeStyle = flags[team];
    paint.lineWidth = 1.4;
    paint.beginPath();
    paint.ellipse(x, y + 1, 12 * scale, 12 * scale * art.camera.pitch, 0, 0, Math.PI * 2);
    paint.fill();
    paint.stroke();
    if (stage && entrance < .55) halo(paint, x, y, 7 + entrance * 30, "#e3f6cf", 1.5);
    if (battle.teams[team].assaultUntil > battle.time) {
      paint.fillStyle = "#ffdc8a";
      paint.fillRect(Math.round(x - 3), Math.round(y + 3), 7, 2);
    }
    if (battle.time < actor.slowedUntil) {
      pathLine(paint, [x - 9, y + 5], [x, y + 8], "#82fae4", 2);
      pathLine(paint, [x, y + 8], [x + 9, y + 5], "#82fae4", 2);
    }
  });
  fortOcclusion.startActor(actor, pose, y, lift, scale);
  if (actor.chiba) drawChiba(ctx,actor,battle.time,x,y-lift,scale,pose,frame,poison,fortOcclusion);
  else if (cast && !cast.released) {
    const crouch = reducedMotion.matches ? 0 : Math.sin(Math.PI * castTime / cast.move.charge) ** 2;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(1 + crouch * .16, 1 - crouch * .19);
    packed(ctx, frame, 0, 0, scale, poison);
    ctx.restore();
  } else if (recoil) {
    ctx.save();
    ctx.translate(x, y - lift);
    ctx.rotate(kick * rules.directions[team] * -.24);
    packed(ctx, frame, 0, 0, scale, poison);
    ctx.restore();
  } else {
    packed(ctx, frame, x, y, scale, poison);
  }
  fortOcclusion.endActor();
  if (hp < card.hp || attack || atLine(battle, actor)) {
    const width = 23 * scale;
    const top = y - lift - Math.min(58, pose.idle[5]) * scale + 11;
    ctx.fillStyle = "#322541";
    ctx.fillRect(x - width / 2 - 1, top - 1, width + 2, 5);
    ctx.fillStyle = "#3d3651";
    ctx.fillRect(x - width / 2, top, width, 3);
    ctx.fillStyle = flags[team];
    ctx.fillRect(x - width / 2, top, width * hp / card.hp, 3);
  }
}

function halo(ctx, x, y, radius, color, width) {
  ctx.beginPath();
  ctx.ellipse(x, y, radius, radius * .63, 0, 0, Math.PI * 2);
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.stroke();
}

function drawHit(ctx, effect, age, example = false) {
  const style = impactStyles[effect.factor];
  const t = clamp(age * 1000 / HitSparks.layout.durationMs, 0, 1);
  const sizeScale = HitSparks.battleScale * (compact.matches ? 1.18 : 1) * (effect.splash ? .6 : 1);
  const size = style.radius * sizeScale;
  const [x, y] = project(effect.u, across(effect.lane), example ? 17 : 26);
  const angle = laneAngle + (effect.team === 0 ? Math.PI : 0);
  if (!example && !effect.splash) {
    const [sx, sy] = project(effect.fromU, across(effect.fromLane), 26);
    HitSparks.drawTrail(ctx, effect, t, x, y, sx, sy);
  }
  HitSparks.draw(ctx, effect, x, y, style.radius, style.rank, t, sizeScale, angle);

  ctx.save();
  ctx.globalAlpha = clamp((1 - age / .95) * 1.4, 0, 1);
  const multiplier = effect.factor !== 1 ? "　×" + effect.factor : "";
  const slow = effect.slow ? "　減速" : "";
  const text = example || effect.factor === 0 ? style.name : "−" + effect.damage + multiplier + slow;
  ctx.font = example ? '800 16px "Yu Gothic UI", "Meiryo", sans-serif' : '800 15px "Cascadia Mono", "Meiryo", monospace';
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.strokeStyle = "#30233f";
  ctx.lineJoin = "round";
  ctx.lineWidth = 3.5;
  const labelY = y - size * .52 - 5 - 30 * t;
  ctx.strokeText(text, x, labelY);
  ctx.fillStyle = style.tone;
  ctx.fillText(text, x, labelY);
  ctx.restore();
}

function startFortCollapse(now, team) {
  const surviving = battle.units.filter(actor => actor.team !== team && actor.hp > 0);
  const attackers = surviving.filter(actor => bestTarget(battle, actor)?.baseTeam === team);
  if (!attackers.length && surviving.length) {
    attackers.push(surviving.reduce((nearest, actor) =>
      Math.abs(actor.u - rules.homes[team]) < Math.abs(nearest.u - rules.homes[team]) ? actor : nearest));
  }
  return {team, start: now,
    attackers: new Map(attackers.map(actor => [actor.id, {
      offset: actor.attack ? Math.max(0, battle.time - actor.attack.start) : (actor.id % 4) * .13,
      cycle: actor.card.frames / art.fps + .20,
    }]))};
}

function drawSiegeHits(ctx, time) {
  if (time >= fortSinkDuration) return;
  const sink = 1 - collapseProgress(time, fortSinkDuration);
  const baseU = rules.forts[collapse.team];
  for (const actor of battle.units) {
    const timing = collapse.attackers.get(actor.id);
    if (!timing) continue;
    const phase = (timing.offset + time) % timing.cycle;
    const last = actor.card.impactFrames.findLast(frame => frame / art.fps <= phase);
    if (last === undefined) continue;
    const age = (phase - last / art.fps) * 1000 / HitSparks.layout.durationMs;
    if (age >= 1) continue;
    const effect = {type: actor.card.type[0], role: actor.card.role, team: actor.team};
    const [x, y] = project(baseU, across(actor.lane) * .19, 7 + sink * 35);
    const [fromX, fromY] = project(actor.u, across(actor.lane), 26);
    HitSparks.drawTrail(ctx, effect, age, x, y, fromX, fromY);
    HitSparks.draw(ctx, effect, x, y, 21, 2, age, 1.15, laneAngle + (actor.team === 0 ? Math.PI : 0));
  }
}

function render(now) {
  const ctx = worldContext;
  const collapseTime = collapse ? Math.min(fortCollapseDuration, (now - collapse.start) / 1000) : 0;
  ctx.save();
  ctx.imageSmoothingEnabled = false;
  if (collapse) {
    const [x, y] = project(rules.forts[collapse.team], 0);
    const pan = reducedMotion.matches ? 0 : collapseEase(collapseProgress(collapseTime, 2.7));
    const zoom = 1 + .78 * pan;
    const shiftX = scene.width / 2 * (1 - pan) + (x + (scene.width / 2 - x) * .16) * pan;
    const shiftY = scene.height / 2 * (1 - pan) + (y - 50) * pan;
    ctx.translate(clamp(scene.width / 2 - shiftX * zoom, scene.width * (1 - zoom), 0),
      clamp(scene.height / 2 - shiftY * zoom, scene.height * (1 - zoom), 0));
    ctx.scale(zoom, zoom);
  }
  if (regionalField) updateRegionalBackdrop(battle.time);
  fortOcclusion.begin(ctx, scene);
  ctx.drawImage(backdrop, 0, 0);
  const motion = battle.reserveMotion;
  const reserveOffset = motion && !reducedMotion.matches ? Math.max(0, 1 - (battle.time - motion.startedAt) / .5) ** 2 : 0;
  drawFront(ctx, reserveOffset);
  const actorOrder = battle.units.map(actor => {
    const offset = motion?.offsets.get(actor.id);
    if (offset) {
      const [x, y] = project(actor.u + offset.u * reserveOffset, across(actor.lane + offset.lane * reserveOffset));
      return {actor, x, y};
    }
    const join = actor.recoil || actor.attack || actor.superCast || collapse?.attackers.has(actor.id) || atLine(battle, actor)
      ? 1 : clamp((battle.time - actor.born) / .78, 0, 1);
    const spread = join * join * (3 - 2 * join);
    const u = actor.u + (rules.forts[actor.team] - rules.homes[actor.team]) * (1 - spread);
    const [x, y] = project(u, across(actor.lane) * spread);
    return {actor, x, y};
  });
  for (const [team, u] of rules.forts.entries()) {
    const [x, y] = project(u, 0);
    actorOrder.push({team, x, y});
  }
  actorOrder.sort((a, b) => a.y - b.y);
  const supers = !collapse && battle.supers?.casts;
  const layers = [];
  if (supers?.length) {
    const position = unit => {
      const item = actorOrder.find(entry => entry.actor === unit);
      if (item) return item;
      const [x, y] = project(unit.u, across(unit.lane));
      return {x, y};
    };
    for (const cast of supers) {
      const target = cast.target.unit ? position(cast.target.unit)
        : actorOrder.find(item => item.team === cast.target.baseTeam);
      const state = {time: battle.time - cast.start, caster: position(cast.actor), target};
      if (cast.move.type === "P" && target.actor && state.time >= cast.move.hits[0]) {
        target.poison = {time: state.time, hits: cast.move.hits};
      }
      cast.move.draw(ctx, state, true);
      layers.push({move: cast.move, state});
    }
  }
  for (const item of actorOrder.filter(item => !item.actor)) {
    const scale = (item.team === 0 ? 1.40 : 1.65) * (compact.matches ? 1.13 : 1);
    const regional = regionalField && item.team === 0;
    const drawIntact = paint => regional ? regionalField.drawEnemyFort(paint, item.x, item.y, scene.scale)
      : packed(paint, art.forts[item.team], item.x, item.y, scale);
    if (collapse?.team === item.team) {
      collapse.effect ??= createFortCollapse(art, item.team, battleSeed);
      const drawCut = regional ? drawIntact : paint => collapse.effect.drawDefaultCut(paint, item.x, item.y, scale);
      collapse.effect.draw(ctx, item.x, item.y, collapseTime, drawIntact, drawCut,
        regional ? undefined : scale, fortOcclusion.add);
      continue;
    }
    fortOcclusion.drawFort(ctx, item.team, item.x, item.y, scale, regional ? regionalField : null, drawIntact, battle.time);
    const health = battle.teams[item.team].health / battle.settings.baseHealth;
    if (stage && health < .65) {
      for (let i = 0; i < (health < .3 ? 5 : 3); i++) {
        const t = (battle.time * .48 + i * .29) % 1;
        const size = Math.round(3 + t * 6);
        ctx.fillStyle = "rgba(64,61,63," + ((1 - t) * .75) + ")";
        ctx.fillRect(Math.round(item.x + 10 + i * 2 + t * 13), Math.round(item.y - 49 - t * 34), size, size);
      }
    }
    if (countdownRemaining > 0) plaque(ctx, sides[item.team] + "拠点", item.x, item.y + 20, "#32263f", flags[item.team]);
  }
  for (const item of actorOrder) {
    if (item.actor) drawActor(ctx, item.actor, item.x, item.y, collapseTime, item.poison);
  }
  for (const {move, state} of layers) move.draw(ctx, state, false);
  for (const effect of battle.effects) {
    const age = battle.time - effect.time + collapseTime;
    if (age < .95) drawHit(ctx, effect, age);
  }
  if (collapse) drawSiegeHits(ctx, collapseTime);
  if (!collapse && orderPulse && battle.time < orderPulse.start + 1.1) {
    const t = (battle.time - orderPulse.start) / 1.1;
    ctx.save();
    ctx.globalAlpha = .85 * (1 - t);
    const color = orderPulse.kind === "assault" ? "#ffcc84" : "#a8ffdd";
    const positions = orderPulse.kind === "assault" ? actorOrder.filter(item => item.actor?.team === 1) : [];
    const [x, y] = project(rules.forts[1], 0);
    for (const point of [{x, y}, ...positions]) halo(ctx, point.x, point.y, 9 + 39 * t, color, 3);
    ctx.restore();
  }
  if (sample) {
    const age = (now - sample.start) / 1000;
    if (age < 1) drawHit(ctx, sample, age, true);
    else sample = null;
  }
  ctx.restore();
}

const deckNodes = [new Map(), new Map()];

// 入力・戦闘判定はここで完結させ、描画に必要な値だけを渡す。
// カードと画像は出撃時に一度だけ送る。入力イベントは描画待ちに含めない。
function drawingState(now) {
  const position = ({id, u, lane}) => ({id, u, lane});
  const casts = (battle.supers?.casts ?? []).map(cast => ({
    actor: position(cast.actor), active: cast.actor.superCast === cast,
    target: cast.target.unit ? {unit: position(cast.target.unit)} : {baseTeam: cast.target.baseTeam},
    start: cast.start, released: cast.released, type: cast.move.type, eruptions: cast.move.eruptions,
  }));
  return {
    kind: "frame", now, compactMode: compact.matches, reduced: reducedMotion.matches,
    countdownRemaining, orderPulse, sample,
    collapse: collapse && {team: collapse.team, start: collapse.start, attackers: collapse.attackers},
    battle: {
      time: battle.time, front: battle.front, reserveMotion: battle.reserveMotion, effects: battle.effects,
      settings: {baseHealth: battle.settings.baseHealth}, supers: {casts},
      teams: battle.teams.map(({health, assaultUntil}) => ({health, assaultUntil})),
      units: battle.units.map(actor => ({
        ...position(actor), team: actor.team, cardId: actor.card.id, born: actor.born,
        hp: actor.hp, attack: actor.attack, recoil: actor.recoil, moving: actor.moving,
        slowedUntil: actor.slowedUntil, atLine: atLine(battle, actor),
        chiba: actor.chiba && {start: actor.chiba.start, hp: actor.card.hp, type: actor.card.type},
      })),
    },
  };
}

let battleRenderer = null;
function replaceBattlefield(next) {
  cornerLayout?.unobserve(field);
  field.replaceWith(next);
  field = next;
  cornerLayout?.observe(field);
}

async function openBattleRenderer(definition) {
  if (!stage || typeof screenLife === "undefined" || screenLife.gameBase.protocol === "file:" ||
      !field.transferControlToOffscreen || typeof Worker === "undefined" ||
      typeof OffscreenCanvas === "undefined" || typeof createImageBitmap === "undefined") return;
  const {signal, gameBase} = screenLife;
  // 一度渡したキャンバスは取り戻せないため、起動に成功してから表示を差し替える。
  const localField = field, display = field.cloneNode(false);
  let worker, timer, busy = false, latest = null;
  const sharedPoses = new Set();
  function stop() {
    clearTimeout(timer);
    worker?.terminate();
    worker = null;
    battleRenderer = null;
    signal.removeEventListener("abort", stop);
  }
  function fallback(error) {
    if (!worker) return;
    stop();
    if (signal.aborted) return;
    console.warn("戦場をメインスレッドで描画します", error);
    replaceBattlefield(localField);
    regionalField = definition ? createRegionalField(art, definition) : null;
    if (regionalField) field.setAttribute("aria-label", regionalField.description);
    makeBackdrop();
    worldContext.drawImage(backdrop, 0, 0);
    if (battle && !loading) queueFrame();
  }
  // 処理中の1枚に加えて、次に必要な時刻だけを覚える。停止時も最後の状態まで描く。
  function draw(now) {
    if (busy) { latest = now; return; }
    busy = true;
    try {
      worker.postMessage(drawingState(now));
      timer = setTimeout(() => fallback("描画タイムアウト"), 10000);
    } catch (error) { fallback(error); }
  }
  async function prepare(prepared, sheets, seed, id) {
    const images = new Map();
    try {
      await Promise.all(Array.from(sheets, async key => images.set(key, await createImageBitmap(atlases.get(key)))));
      if (!worker || id !== restartId) return;
      latest = null;
      worker.postMessage({kind: "battle", cards: prepared.teams.map(team => team.cards), seed, atlases: images},
        Array.from(images.values()));
    } catch (error) {
      if (id === restartId) fallback(error);
    } finally {
      for (const image of images.values()) image.close();
    }
  }
  function sharePoses(cards) {
    try {
      ChibaCache.copyTo(cards.filter(card => !sharedPoses.has(card.id)), part => worker.postMessage({kind: "pose", part}));
      for (const {id} of cards) sharedPoses.add(id);
    } catch (error) { fallback(error); }
  }
  try {
    const path = gameRoutes["game/battle.html"].worker;
    worker = new Worker(new URL("../" + path, gameBase), {name: "battle-render"});
    const surface = display.transferControlToOffscreen();
    let cancel;
    const first = await new Promise((resolve, reject) => {
      cancel = () => reject(signal.reason);
      signal.addEventListener("abort", cancel, {once: true});
      timer = setTimeout(() => reject(new Error("戦場の準備がタイムアウトしました")), 20000);
      worker.onerror = worker.onmessageerror = event => { event.preventDefault(); reject(event.message); };
      worker.onmessage = ({data}) => {
        if (data.kind === "ready") resolve(data);
        else reject(data.message);
      };
      const {camera, fps, forts, fieldLayout} = art;
      worker.postMessage({field: surface, art: {camera, fps, forts, fieldLayout}, rules, sides, stage: {region: stage.region},
        region: regionEntry, compactMode: compact.matches, reduced: reducedMotion.matches}, [surface]);
    }).finally(() => signal.removeEventListener("abort", cancel));
    clearTimeout(timer);
    if (signal.aborted) { stop(); return; }
    regionalField = first.region;
    sizeBattlefield();
    replaceBattlefield(display);
    signal.addEventListener("abort", stop, {once: true});
    worker.onerror = worker.onmessageerror = event => { event.preventDefault(); fallback(event.message); };
    worker.onmessage = () => {
      clearTimeout(timer);
      busy = false;
      const next = latest;
      latest = null;
      if (worker && !loading && next !== null) draw(next);
    };
    battleRenderer = {draw, prepare, sharePoses};
  } catch (error) {
    stop();
    if (!signal.aborted) console.warn("戦場の描画用 Worker を起動できませんでした", error);
  }
}

function battleMenuOpen() {
  return get("sortie-items")?.open || guide.open || details.open || get("hq-dialog").open || get("player-picker")?.open;
}
function canSummon() {
  return battle && !loading && !battleMenuOpen() && !outcome.open &&
    !countdownRemaining && battle.winner === null;
}

function finishCommand() {
  if (stage && paused) {
    get("pause").click();
  } else {
    updateHud();
    queueFrame();
  }
}

function summon(cardId) {
  if (!canSummon() || !deploy(battle, 1, cardId)) return;
  radio.play("deploy");
  finishCommand();
}

function canSelectAutoStrategy() {
  return battle && !loading && battle.winner === null && !document.querySelector("dialog[open]");
}

function showAutoMode(canOrder) {
  const {auto, autoStrategy} = battle.teams[1];
  const toggle = get("auto-summon");
  toggle.disabled = !canOrder;
  toggle.setAttribute("aria-pressed", String(auto));
  const status = get("auto-state");
  const text = auto ? "ON" : "OFF";
  if (status.textContent !== text) status.textContent = text;

  const disabled = !canSelectAutoStrategy();
  for (const button of autoStrategyButtons) {
    button.disabled = disabled;
    const pressed = String(button.dataset.autoStrategy === autoStrategy.mode);
    if (button.getAttribute("aria-pressed") !== pressed) button.setAttribute("aria-pressed", pressed);
  }
  for (const button of autoStrategySteps) {
    const edge = Number(button.dataset.strategyStep) < 0 ? "low" : "high";
    button.disabled = disabled || autoStrategy.mode === edge;
  }
}

function selectAutoStrategy(index) {
  if (!canSelectAutoStrategy()) return;
  const mode = autoStrategyButtons[index].dataset.autoStrategy;
  setAutoStrategy(battle, 1, mode);
  showAutoMode(canSummon());
}

function stepAutoStrategy(direction) {
  const mode = battle.teams[1].autoStrategy.mode;
  const current = autoStrategyButtons.findIndex(button => button.dataset.autoStrategy === mode);
  selectAutoStrategy(clamp(current + direction, 0, autoStrategyButtons.length - 1));
}

function toggleAuto() {
  if (!canSummon()) return;
  const army = battle.teams[1];
  army.auto = !army.auto;
  army.nextCard = null;
  if (army.auto) army.nextBuy = battle.time;
  finishCommand();
}

function fillDeck(team) {
  const list = get(team === 0 ? "enemy-deck" : "ally-deck");
  list.replaceChildren();
  deckNodes[team].clear();
  for (const card of battle.teams[team].cards) {
    const li = make("li", undefined, "card");
    const title = card.roleName + " / " + card.type.map(type => art.names[type][0]).join(" / ") +
      " / 射程 " + card.range + " / 再出撃 " + card.redeploy + "秒";
    li.title = title;
    const button = team === 1 ? make("button", undefined, "unit-card") : null;
    const panel = button ?? make("div", undefined, "unit-card");
    const wrap = make("span", undefined, "portrait");
    wrap.style.setProperty("--tint", art.names[card.type[0]][2]);
    const icon = document.createElement("canvas");
    icon.setAttribute("aria-hidden", "true");
    drawPortrait(icon, card.portrait);
    wrap.append(icon);
    const summary = make("span", undefined, "card-status");
    const type = card.type.map(code => art.names[code][0]).join("・");
    const heading = make("span", undefined, "card-head");
    heading.append(make("strong", card.name, "card-name"), make("span", card.cost, "cost"));
    const meta = make("span", undefined, "card-meta");
    meta.append(make("span", card.roleName + " Lv." + card.level), make("span", type));
    const foot = make("span", undefined, "card-foot");
    foot.append(summary);
    const copy = make("span", undefined, "card-copy");
    copy.append(heading, meta, foot);
    panel.append(wrap, copy);
    if (button) {
      const shortcut = summonKeys[allySlots.indexOf(card.id)];
      const keycap = make("kbd", "Shift+" + shortcut, "summon-key");
      keycap.setAttribute("aria-hidden", "true");
      foot.append(keycap);
      button.type = "button";
      button.setAttribute("aria-label", card.name + "を出撃　コスト" + card.cost);
      button.setAttribute("aria-keyshortcuts", "Shift+" + shortcut);
      button.addEventListener("click", () => summon(card.id));
    }
    li.append(panel);
    deckNodes[team].set(card.id, {button, summary});
    list.append(li);
  }
}

function fillPlans() {
  const ally = get("ally-plan");
  const enemy = get("enemy-plan");
  const mode = get("deploy-mode");
  if (stage) {
    get("ally-plan-label").hidden = get("enemy-plan-label").hidden = get("sandbox-custom").hidden = true;
    mode.value = "manual";
    get("mode-label").hidden = get("speed-label").hidden = true;
    return;
  }
  for (const plan of plans.values()) {
    ally.add(new Option(plan.label, plan.id));
    enemy.add(new Option(plan.label, plan.id));
  }
  if (imported) {
    plans.set(imported.id, imported);
    ally.add(new Option(imported.label, imported.id));
  }
  ally.add(new Option("カスタム編成", "custom"));
  ally.value = imported?.id ?? "starters";
  enemy.value = "gate";
  const fields = get("custom-fields");
  const selections = art.opening[1].map((id, index) => {
    const field = make("label", "枠 " + (index + 1));
    const select = document.createElement("select");
    select.add(new Option("空き枠", ""));
    for (const role of Object.keys(traits)) {
      const options = art.cards.filter(card => card.role === role);
      const group = document.createElement("optgroup");
      group.label = options[0].roleName;
      for (const card of options) {
        const types = card.type.map(code => art.names[code][0]).join("・");
        group.append(new Option(card.name + " ／ " + types, card.id));
      }
      select.append(group);
    }
    select.value = String(imported?.ids[index] ?? (imported ? "" : id));
    field.append(select);
    fields.append(field);
    return select;
  });
  const apply = make("button", "この編成で開始", "button primary");
  apply.type = "button";
  fields.append(apply);
  apply.addEventListener("click", () => {
    const ids = selections.map(select => Number(select.value)).filter(Boolean);
    const notice = get("custom-error");
    if (!ids.length || new Set(ids).size !== ids.length) {
      notice.hidden = false;
      notice.textContent = ids.length ? "同じキャラは1枠までです。" : "出撃キャラを1体以上選んでください。";
      return;
    }
    notice.hidden = true;
    plans.set("custom", {ids});
    ally.value = "custom";
    restart();
  });
  for (const control of [ally, enemy, mode]) {
    control.disabled = false;
    control.addEventListener("change", () => {
      if (control === ally && ally.value === "custom" && !plans.has("custom")) {
        ally.value = imported?.id ?? "starters";
        fields.closest("details").open = true;
        selections[0].focus();
        return;
      }
      restart();
    });
  }
}

function fillRoles() {
  for (const [role, traitsOfRole] of Object.entries(traits)) {
    const card = makeCard(art.cards.find(entry => entry.role === role));
    const row = make("tr");
    const timing = (card.impactFrames[0] / art.fps).toFixed(2) + " / " +
      (card.frames / art.fps + card.recovery).toFixed(2) + "秒（" + card.impactFrames.length + "打）";
    const columns = [card.roleName, card.hp, card.power, card.range, card.speed,
      timing, card.cost, card.redeploy + "秒", traitsOfRole.description];
    for (const [index, value] of columns.entries()) {
      const cell = make(index === 0 ? "th" : "td", value);
      if (index === 0) cell.scope = "row";
      row.append(cell);
    }
    get("roles").append(row);
  }
}

function clock(time) {
  const seconds = Math.floor(time);
  return String(Math.floor(seconds / 60)).padStart(2, "0") + ":" + String(seconds % 60).padStart(2, "0");
}

function countdownPosition() { return 3 - countdownRemaining; }

function updateBattleMusic() {
  if (!stage || loading || !battle || battle.winner !== null) {
    SceneMusic.setScene(null);
    return;
  }
  let id = "battle";
  if (get("sortie-items")?.open) id = "sortie";
  else if (chibaPreparing) id = null;
  else if (countdownRemaining) id = "countdown";
  else if (drill) id = "drill";
  else if (stage.boss && battle.reserves) id = battle.reserves.sent ? "reserve" : "boss";
  SceneMusic.setScene(id, session.country, paused, id === "countdown" ? countdownPosition : null);
}

function showReserveStatus() {
  const reserve = battle.reserves;
  const counter = get("reserve-counter");
  counter.hidden = !reserve;
  const marks = get("reserve-marks");
  marks.replaceChildren();
  if (!reserve) return;
  const remaining = reserve.thresholds.slice(reserve.sent);
  counter.textContent = remaining.length ? "増援 残り" + remaining.length + "回" : "増援完了";
  get("enemy-bar").setAttribute("aria-label", "敵拠点の残り体力" + (remaining.length ? "。増援の発動HPは" + remaining.join("、") : ""));
  for (const hp of remaining) {
    const mark = make("i");
    mark.style.left = (hp / battle.settings.baseHealth * 100) + "%";
    marks.append(mark);
  }
}

function updateHud() {
  updateBattleMusic();
  const alive = [0, 0];
  const contact = [0, 0];
  for (const unit of battle.units) {
    alive[unit.team]++;
    if (holdsFront(battle, unit)) contact[unit.team]++;
  }
  const canOrder = canSummon();
  showAutoMode(canOrder);
  for (const [i, key] of ["enemy", "ally"].entries()) {
    const army = battle.teams[i];
    get(key + "-cost").value = Math.floor(army.cost);
    get(key + "-hp").value = army.health + " / " + battle.settings.baseHealth;
    get(key + "-bar").value = army.health;
    get(key + "-bar").closest(".side").classList.toggle("critical", army.health > 0 && army.health <= battle.settings.baseHealth * .3);
    for (const card of army.cards) {
      const {button, summary} = deckNodes[i].get(card.id);
      const cooldown = Math.max(0, army.ready.get(card.id) - battle.time);
      const available = canOrder && i === 1 && !cooldown &&
        army.cost >= card.cost && alive[i] < battle.settings.unitLimit;
      if (button) {
        button.disabled = !available;
        button.classList.toggle("ready", available);
      }
      if (cooldown > 0) summary.textContent = "再出撃 " + cooldown.toFixed(1) + "秒";
      else if (available) summary.textContent = "出撃する";
      else if (i === 1 && countdownRemaining) summary.textContent = "開始待ち";
      else if (i === 1 && army.cost < card.cost) summary.textContent = "コスト " + Math.ceil(card.cost - army.cost) + "不足";
      else summary.textContent = "出撃 " + army.purchases.get(card.id) + "回";
    }
  }
  const {rear, splash, slowed} = battle.teams[1].stats;
  get("role-usage").textContent = "味方の後列からの命中 " + rear + " ／ 巻き込み " + splash + " ／ 減速 " + slowed;
  const finished = battle.winner !== null;
  const engaged = battle.front !== null && !finished;
  if (stage && !finished && battle.teams.some((army, i) => army.health < lastBaseHp[i])) {
    lastBreachAt = engaged ? -Infinity : battle.time;
    const damagedWall = battle.teams.some((army, i) => [.65,.30].some(mark => {
      const hp = battle.settings.baseHealth * mark;
      return lastBaseHp[i] >= hp && army.health < hp;
    }));
    if (damagedWall) radio.play("breach");
  }
  lastBaseHp = battle.teams.map(army => army.health);
  const sieging = battle.time - lastBreachAt < 1.8;
  get("phase").textContent = finished ? (collapse && !resultShown ? "拠点陥落" : "決着") : loading || countdownRemaining ? "出撃準備" : paused ? "一時停止"
    : engaged ? "会敵中" : sieging ? "攻城中" : "進軍中";
  get("phase").classList.toggle("engaged", engaged);
  get("time").textContent = drill ? "残り " + clock(Math.ceil(Math.max(0, drill.limit - activeSeconds))) : clock(battle.time);
  get("line-caption").textContent = engaged ? "会敵ライン　前列の敵 " + contact[0] + "体 ／ 味方 " + contact[1] + "体"
    : "会敵すると全レーン共通の前線で交戦";
  get("army-count").textContent = "出撃中　敵 " + alive[0] + "体 ／ 味方 " + alive[1] + "体";
  get("pause").textContent = paused ? "再開" : "一時停止";
  get("pause").disabled = finished || loading || chibaPreparing;
  get("pause").setAttribute("aria-pressed", String(paused));
  const pauseKey = stage && !paused ? "Space" : "F";
  if (get("pause").getAttribute("aria-keyshortcuts") !== pauseKey) {
    get("pause").setAttribute("aria-keyshortcuts", pauseKey);
  }
  document.body.toggleAttribute("data-key-typing", Boolean(stage && !finished && !paused));
  if (stage) get("reset").hidden = !(paused && !finished);
  if (score) {
    if (!chainGems.hidden) {
      // 最後の対象が変身した直後も、演出の冒頭は点灯を保つ。
      const chibaReady = battle.units.some(actor => isChibaCandidate(actor, session.state.stones) ||
        (actor.chiba && battle.time - actor.chiba.start < 1.6));
      chainGems.classList.toggle("waiting", !chibaReady);
    }
    const ready = canOrder && score.charge === FieldOrders.fullCharge;
    const army = battle.teams[1];
    const orderActive = army.assaultUntil > battle.time;
    get("assault").disabled = !ready || orderActive;
    const supply = get("supply");
    const full = battle.transport && alive[1] >= battle.settings.unitLimit;
    supply.disabled = !ready || (battle.transport ? full :
      army.health >= battle.settings.baseHealth && army.cost >= battle.settings.costLimit);
    const label = full ? "出撃上限 " + alive[1] + "/" + battle.settings.unitLimit :
      battle.transport ? "拠点修復・増援" : "HP+120 コスト+90";
    if (supply.lastElementChild.textContent !== label) supply.lastElementChild.textContent = label;
    get("type-console").classList.toggle("charged", score.charge === FieldOrders.fullCharge);
    get("assault").classList.toggle("active-order", orderActive);
    get("assault").lastElementChild.textContent = orderActive ? "発令中　残り" + Math.ceil(army.assaultUntil - battle.time) + "秒" : "6秒間 威力×1.5";
    get("field-message").hidden = !messageUntil || battle.time >= messageUntil;
    get("touch-board").classList.toggle("inactive", paused || !canOrder);
  }
  if (eventHead !== battle.events[0]) {
    eventHead = battle.events[0];
    get("events").replaceChildren(...battle.events.slice(0, 5).map(info => {
      const entry = make("li", undefined, info.team === 0 ? "enemy-event" : info.team === 1 ? "ally-event" : "");
      entry.append(make("time", clock(info.time)), make("span", info.text));
      return entry;
    }));
  }
  if (lastInHud !== battle.lastHit) {
    lastInHud = battle.lastHit;
    if (!lastInHud) get("last-hit").textContent = "会敵すると最新の一撃がここに表示されます。";
    else {
      const {attacker, victim, factor, damage, type} = lastInHud;
      get("last-hit").replaceChildren(
        make("b", impactStyles[factor].name + "　×" + factor + "　" + damage + " ダメージ"),
        make("br"), document.createTextNode(attacker + " → " + victim + "（" + art.names[type][0] + "）"));
    }
  }
}

function queueFrame() {
  if (!frameRequest) frameRequest = requestAnimationFrame(tick);
}

function campaignLinks() {
  CommandShell.refresh();
  get("result-map").href = session.href(session.mapFile);
  get("result-team").href = session.href("formation.html");
  if (mission) get("result-team").href = missionTrainingLink(battle?.winner === 1);
  if (drill) {
    get("result-map").href = session.href("../index.html");
    get("result-map").textContent = "作戦本部へ";
    get("result-map").setAttribute("aria-keyshortcuts", "1");
  }
}

function exerciseProgress() {
  return exerciseProgressForDay(session.state, drill.day);
}

function startExercise() {
  session.sync();
  const progress = exerciseProgress();
  const baseTpm = progress.baseTpm ?? session.state.typingPace?.tpm ?? 60;
  if (progress.baseTpm === undefined) {
    session.state.exerciseDays[drill.day] = {...progress, baseTpm};
    session.save();
  }
  return FieldOrders.exerciseDifficulty(baseTpm, progress.losses, drill.enemy);
}

function beginExerciseAttempt() {
  session.sync();
  const multiplier = exerciseRewardMultiplier(session.state, drill.day);
  if (!exerciseRewardXp(session.state, multiplier)) {
    GamePlayers.go(session.href("../index.html"));
    return false;
  }
  const progress = exerciseProgress();
  exerciseMultiplier = multiplier;
  session.state.exerciseDays[drill.day] = {...progress, attempts: progress.attempts + 1};
  session.save();
  return true;
}

function showExerciseScore(won, stats) {
  const damage = 1 - battle.teams[0].health / battle.settings.baseHealth;
  const typingPoints = Math.min(500, score.words * 10) + (score.words ? stats.accuracy * 2 : 0);
  const clearBonus = won ? 3000 + Math.floor(Math.max(0, drill.limit - activeSeconds) * 25) : 0;
  const points = Math.round(3000 * damage) + typingPoints + clearBonus;
  const prior = exerciseProgress();
  const priorBest = prior.best ?? 0;
  const best = Math.max(priorBest, points);
  session.state.exerciseDays[drill.day] = {...prior, best, wins: (prior.wins ?? Number(prior.won)) + Number(won), won: won || prior.won, losses: prior.losses + Number(!won)};
  if (won) {
    const xp = exerciseRewardXp(session.state, exerciseMultiplier);
    session.state.experience += xp;
    get("result-xp").textContent = "+" + xp.toLocaleString("ja-JP") + " EXP";
    get("result-reward").hidden = xp === 0;
  }
  get("result-kind").textContent = drill.day.replaceAll("-", ".") + "　" + (won ? "演習成功" : timeout ? "時間切れ" : "演習終了");
  get("result-medals").append(make("strong", points.toLocaleString("ja-JP") + " 点"), make("span",
    (points > priorBest ? "自己ベスト更新　" : "本日のベスト　") + best.toLocaleString("ja-JP") + " 点"));
  if (!won) get("result-advice").textContent = "敵拠点へのダメージも得点になります。今日は同じ貸与部隊とお題で再挑戦できます。";
}

let joinFrame = 0;
let pendingStone=null, pendingMember=false, excavation=null;
const digDialog=get("dig");
function receiveStone() {
  if(!pendingStone||digDialog.open)return;
  if(reveal.open)reveal.close();
  radio.stop("scene");
  pendingMember=false;
  reveal.classList.remove("stone-next");
  get("dig-place").textContent=stage.name+"　制圧報酬";
  if(!excavation){
    // 終戦時の倒壊・交戦状態を持ち込まず、出撃カードの形態と射程を使う。
    const digBattle={time:0,front:null,teams:[null,{assaultUntil:0}]};
    excavation=createChibaDig({
      dialog:digDialog,cards:battle.teams[1].cards,volume:session.state.volume??.6,
      beginFrame:ctx=>fortOcclusion.begin(ctx,null),
      drawUnit(ctx,unit,time,angle){
        digBattle.time=time;
        drawActorFrame(ctx,unit,0,0,0,null,digBattle,null,null,(angle+180)%360);
      },
      onFinish:revealStone,
    });
  }
  excavation.play();
}
function revealStone(whiteout){
  reveal.dataset.bgm="chiba-stone";
  reveal.classList.toggle("from-white",whiteout);
  reveal.classList.add("pickup");
  reveal.style.setProperty("--type-glow","#ffc26b");
  get("join-title").textContent="チバストーンを入手！";
  get("join-map").href=get("result-map").href;
  get("join-team").href=get("result-team").href;
  get("join-team").textContent="編成・育成";
  get("join-next").href=get("result-next").href;
  get("join-next").textContent=get("result-next").textContent;
  const actions=reveal.querySelector(".join-actions");
  actions.inert=true;
  showChibaPickup(stoneCatalog[pendingStone-1],stage.name,session.state.volume??.6,()=>{
    actions.inert=false;
    setRecruitPending(false);
    get("result-join").textContent="チバストーンをもう一度見る";
    get("join-next").focus({preventScroll:true});
  });
}
get("join-next").addEventListener("click",event=>{
  if(!reveal.classList.contains("stone-next"))return;
  event.preventDefault();
  event.stopImmediatePropagation();
  receiveStone();
},true);
function showRecruit(card) {
  const motion = !matchMedia("(prefers-reduced-motion: reduce)").matches;
  get("join-origin").textContent = stage.name + "　制圧報酬";
  get("join-name").textContent = card.name;
  get("join-description").textContent = traits[card.role].description + "。";
  const labels = card.type.map(code => {
    const [name, ink, fill] = art.names[code];
    const tag = make("span", name);
    tag.style.background = fill;
    tag.style.color = ink;
    return tag;
  });
  get("join-tags").replaceChildren(make("span", card.roleName), ...labels);
  reveal.style.setProperty("--type-glow", art.names[card.type[0]][2]);
  get("join-map").href = get("result-map").href;
  get("join-map").textContent = get("result-map").textContent;
  get("join-team").href = session.href("formation.html", stage.id, {unit: card.id});
  get("join-next").href = get("result-next").href;
  get("join-next").textContent = get("result-next").textContent;
  get("join-next").setAttribute("aria-keyshortcuts", get("result-next").getAttribute("aria-keyshortcuts"));
  if(pendingStone){
    reveal.classList.add("stone-next");
    get("join-next").textContent="チバストーンを受け取る";
    get("join-next").setAttribute("aria-keyshortcuts","S");
  }
  const actions = reveal.querySelector(".join-actions");
  actions.inert = true;
  const sparks = get("join-sparks");
  sparks.replaceChildren();
  if (motion) for (let i = 0; i < 40; i++) {
    const particle = make("i");
    const angle = Math.PI * 2 * i / 40;
    const radius = 60 + (i * 31 + card.id) % 108;
    particle.style.setProperty("--x", Math.round(Math.cos(angle) * radius * 1.6) + "px");
    particle.style.setProperty("--y", Math.round(Math.sin(angle) * radius) + "px");
    particle.style.setProperty("--size", (i % 4 === 0 ? 14 : 4 + i % 5) + "px");
    particle.style.setProperty("--delay", (.64 + i % 6 * .045) + "s");
    sparks.append(particle);
  }
  showResultWeather(reveal.querySelector(".join-room"), true);
  reveal.showModal();
  radio.present("recruit", {offset:motion ? 0 : .64});
  const canvas = get("join-actor");
  const ctx = canvas.getContext("2d");
  const pose = card.poses[0];
  const frames = [card.portrait, pose.idle, ...pose.walk, ...pose.attack];
  const scale = Math.min(3.4, ...frames.map(([, , w, h, , floor]) =>
    Math.min(178 / w, 117 / floor, 22 / Math.max(1, h - floor))));
  const start = performance.now();
  const arrival = .72;
  const end = arrival + card.frames / art.fps;
  function draw(now) {
    const t = motion ? Math.max(0, now - start) / 1000 : end;
    const arriving = t < arrival;
    const showingMove = t >= arrival && t < end;
    const frame = arriving ? pose.walk[Math.floor(t * art.fps) % pose.walk.length]
      : showingMove ? assignedAttacks.frame(card, 0, art.camera.heading, (t - arrival) * art.fps) : card.portrait;
    const progress = Math.min(1, t / arrival);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.imageSmoothingEnabled = false;
    ctx.filter = t < .40 ? "brightness(.32)" : t < .78 ? "brightness(1.22)" : "none";
    packed(ctx, frame, 100 - 63 * (1 - progress) ** 2, 123 - Math.sin(progress * Math.PI) * 8, scale);
    if (t >= end && actions.inert) {
      if(!pendingStone)setRecruitPending(false);
      actions.inert = false;
      get("join-next").focus({preventScroll: true});
    }
    if (reveal.open && t < end) joinFrame = requestAnimationFrame(draw);
  }
  draw(start);
}
outcome.addEventListener("cancel", event => event.preventDefault());
function guardResultKeys(event) {
  const collapsing = collapse && !resultShown;
  if (collapsing || (outcome.open && (performance.now() < resultKeysUnlockAt || event.repeat))) {
    event.preventDefault();
    event.stopImmediatePropagation();
  }
}
screenListen(window, "keydown", guardResultKeys, true);
screenListen(window, "keyup", guardResultKeys, true);
get("result-join").addEventListener("click", () => pendingStone && !pendingMember ? receiveStone() : showRecruit(cardsById.get(stage.recruit)));
get("join-again").addEventListener("click", retryBattle);
reveal.addEventListener("cancel", event => {
  if (reveal.classList.contains("stone-next") || reveal.querySelector(".join-actions").inert) event.preventDefault();
});
reveal.addEventListener("close", () => {
  if(reveal.open)return;
  cancelAnimationFrame(joinFrame);
  radio.stop("scene");
  if (!digDialog.open && outcome.open && resultShown && !loading) {
    showResultWeather(outcome.querySelector(".result-hero"), true);
    get("result-next").focus({preventScroll: true});
    playResultMusic({musicOnly: true});
  }
});
get("strategy-open").addEventListener("click", () => strategy.showModal());

function addResultMedal(name, earned, condition) {
  const badge = make("button", (earned ? "◆ " : "◇ ") + name, earned ? "earned" : "unearned");
  badge.type = "button";
  badge.setAttribute("aria-label", name + (earned ? " 獲得" : " 未達成"));
  badge.setAttribute("aria-haspopup", "dialog");
  badge.setAttribute("aria-controls", "medal-dialog");
  badge.addEventListener("click", () => {
    get("medal-title").textContent = name;
    get("medal-condition").textContent = condition;
    badge.focus({preventScroll: true});
    get("medal-dialog").showModal();
  });
  get("result-medals").append(badge);
}

function recordCampaignBattle(won, stats) {
  const progress = session.state;
  const front = session.front;
  const seen = battle.teams[0].cards.filter(card => battle.teams[0].purchases.get(card.id) > 0).map(card => card.id);
  progress.seen = [...new Set([...progress.seen, ...seen])];
  if (!won) return;
  const previous = front.records[stage.id] ?? {};
  front.records[stage.id] = {
    kpm: Math.max(stats.kpm, previous.kpm ?? 0), accuracy: Math.max(stats.accuracy, previous.accuracy ?? 0),
    precision: Boolean(stats.precision || previous.precision), command: Boolean(stats.command || previous.command),
  };
  addResultMedal("制圧", true, "敵拠点のHPを0にして勝利する。");
  addResultMedal("精密", stats.precision, "3語以上を完了し、正確率95%以上で勝利する。");
  addResultMedal("指揮", stats.command, "総攻撃か補給を1回以上発令して勝利する。");
  const xp = stageVictoryXp(stage) * (battle.xpBonus ?? 1);
  progress.experience += xp;
  get("result-xp").textContent = "+" + xp.toLocaleString("ja-JP") + " XP";
  const first = !front.cleared.includes(stage.id);
  get("result-kind").textContent = first ? "初回攻略" : "再攻略";
  if (first) front.cleared.push(stage.id);
  if (first && stage.recruit && !progress.members.includes(stage.recruit)) {
    pendingMember=true;
    progress.members.push(stage.recruit);
    get("result-join").hidden = false;
  }
  if(stage.country==="chiba"){
    pendingStone=earnChibaStone(progress,stage.id);
    if(pendingStone)get("result-join").hidden=false;
    if(first && stage.id<=2 && front.cleared.includes(1) && front.cleared.includes(2))
      get("result-advice").textContent="千葉戦線の全拠点に出撃できるようになりました。";
  }
  if(first && stage.country==="japan" && stage.id===12)get("result-advice").textContent="千葉戦線が解放されました。千葉市と市原市へ出撃できます。";
  let next = stage.country==="chiba" ? frontStages.find(s=>!front.cleared.includes(s.id) && stageAvailable(frontStages,s.id,front.cleared)) : frontStages[stage.frontNumber];
  get("result-next").hidden = false;
  if (front.cleared.length === frontStages.length && (first || (!next && stage.country!=="chiba"))) {
    outcome.classList.add("final-clear");
    const following = mainCampaignCountries.find(country=>!clearedFront(progress,country));
    if (stage.country === "chiba") {
      get("result-kind").textContent = "千葉戦線・全拠点制圧";
      get("result-advice").textContent = "各拠点に再出撃して、残る勲章やチバストーンを獲得できます。";
    } else if (following) {
      get("result-kind").textContent = campaignLevels[session.country].name + "戦線・全拠点制圧";
      get("result-advice").textContent = campaignLevels[following].name + "戦線へ進めます。味方のレベル上限はLv." + allyLevelCap(progress) + "です。";
      const destinations = art.stages.filter(entry => entry.country === following);
      next = destinations.find(entry => !savedFront(progress, following).cleared.includes(entry.id)) ?? destinations.at(-1);
    } else {
      get("result-kind").textContent = "本編・全拠点制圧";
      get("result-advice").textContent = "本編の全戦線を制圧しました。各戦線に再出撃して、残る勲章を獲得できます。";
    }
  }
  return next;
}

function resultScoreKey(id) { return id + "-" + bgmPlan[id].toLowerCase(); }
function resultCueName() { return battle.winner === 1 ? "victory" : "defeat"; }
function playResultMusic(options = {}) {
  const name = resultCueName();
  const frontClear = outcome.classList.contains("final-clear");
  const id = drill ? "drill-score" : frontClear && session.country !== "chiba"
    ? (mainCampaignCountries.every(key=>clearedFront(session.state,key)) ? "finale" : "unlock") : name;
  radio.present(name, {score: resultScoreKey(id), loop: !frontClear, ...options});
}

get("mission-stats").addEventListener("click", () => {
  const report = get("result-report");
  report.hidden = !report.hidden;
  get("mission-result").classList.toggle("with-report", !report.hidden);
  const button = get("mission-stats");
  button.setAttribute("aria-expanded", String(!report.hidden));
  button.textContent = report.hidden ? "戦績を見る" : "戦績を閉じる";
  if (!report.hidden) paginateBattleReview();
});

function showMissionVictory(earned) {
  const unit = CharacterCatalog.units[mission.unit - 1];
  const next = CharacterEvolution.nameAt(unit, 2);
  const level = "Lv." + mission.nextLevel;
  get("mission-result-place").textContent = stage.name + "　／　故郷の特別ミッション";
  get("mission-result-name").textContent = next;
  get("mission-result-level").textContent = earned ? "Lv." + mission.level + " → " + level : level;
  get("mission-result-title").textContent = earned ? "レベル上限解放" : "特別ミッション勝利";
  get("result-xp").textContent = "+" + (stageVictoryXp(mission.origin) * (battle.xpBonus ?? 1)).toLocaleString("ja-JP") + " XP";
  drawPortrait(get("mission-result-actor"), cardsById.get(mission.unit).evolutions[1].frontPortrait);
}

function estimatesTypingPace() {
  return Boolean(drill || (stage && !mission && campaignStage)) && GamePlayers.active !== "victory-demo";
}

function saveBattleHistory(entry) {
  BattleHistory.save(entry).catch(error => console.error("戦闘履歴を保存できませんでした", error));
}

function startBattleHistory() {
  const playerId = GamePlayers.active;
  if (!playerId || playerId === "victory-demo") return;
  const id = Array.from(crypto.getRandomValues(new Uint8Array(16)), byte => byte.toString(16).padStart(2, "0")).join("");
  battleHistoryEntry = {
    id, playerId, startedAt: new Date().toISOString(), mode: drill ? "daily" : mission ? "mission" : "campaign",
    ...(drill ? {day: drill.day} : {country: stage.country, stageId: stage.id}),
    ...(mission ? {unitId: mission.unit} : {}),
    name: stage.name, outcome: "unfinished",
  };
  saveBattleHistory(battleHistoryEntry);
}

function finishBattleHistory(outcome) {
  if (!battleHistoryEntry) return;
  const entry = battleHistoryEntry;
  battleHistoryEntry = null;
  saveBattleHistory({...entry, outcome, endedAt: new Date().toISOString(), activeSeconds,
    correct: score.correct, misses: score.misses, words: score.words, orders: score.orders,
    tpm: activeSeconds > 0 ? score.correct * 60 / activeSeconds : null,
    eligibleForTypingPace: outcome !== "abandoned" && estimatesTypingPace() && activeSeconds >= typingPaceMinSeconds});
}

const leaveBattle = () => {
  excavation?.stop();
  excavation=null;
  finishBattleHistory("abandoned");
};
const setBattleActive = active => typeof screenLife === "undefined" || screenLife.setBattleActive(active);
screenListen(window, "pagehide", leaveBattle);
if (typeof screenLife !== "undefined") screenLife.signal.addEventListener("abort", leaveBattle);

function prepareResult() {
  pendingStone=null;
  pendingMember=false;
  reveal.classList.remove("pickup","stone-next","from-white");
  reveal.dataset.bgm="recruit";
  const won = battle.winner === 1;
  finishBattleHistory(won ? "win" : timeout ? "timeout" : "loss");
  const missionVictory = Boolean(mission && won);
  outcome.classList.remove("final-clear");
  outcome.dataset.win = String(won);
  const scenery = campaignStage && commandData.stages.find(item => item.country === session.country && item.id === campaignStage.id)?.image;
  if (scenery) outcome.style.setProperty("--report-scenery", 'url("media/' + scenery + '")');
  get("winner").textContent = won && stage && !drill ? "攻略完了" : won ? "勝利" : "敗北";
  get("result-stage").textContent = fieldName;
  get("result-time").textContent = clock(stage ? activeSeconds : battle.time);
  get("result-reward").hidden = !(stage && !drill && won);
  get("mission-result").hidden = !missionVictory;
  outcome.querySelector(".result-hero").hidden = missionVictory;
  get("result-report").hidden = missionVictory;
  get("mission-stats").hidden = !missionVictory;
  get("again").hidden = missionVictory;
  get("result-join").hidden = true;
  get("result-next").hidden = true;
  get("strategy-open").hidden = won;
  get("result-team").textContent = missionVictory ? "育成に戻る" : won ? "編成・育成" : "編成を見直す";
  get("result-team").classList.toggle("primary", missionVictory);
  get("result-team").setAttribute("aria-keyshortcuts", missionVictory ? "S" : "3");
  get("result-team").hidden = Boolean(drill);
  get("result-kind").textContent = "";
  const report = reviewBattle(battle);
  if (session) session.sync();
  const earned = missionVictory && claimHometownVictory(session.state, mission.unit, battle.xpBonus);
  let tickets = 0;
  if (stage && won && (!mission || earned)) {
    tickets = mission ? 1 : victoryTickets(stage, session.front.cleared, frontStages.length,
      activeCountry(session.state), drill ? exerciseProgress() : null);
    session.state.tickets += tickets;
    for (const id of battle.carried ?? []) {
      if (session.state.inventory[id]) session.state.inventory[id]--;
    }
  }
  const advice = won ? null : battleStrategy(report);
  if (stage) {
    const stats = FieldOrders.metrics(score, activeSeconds);
    if (estimatesTypingPace()) {
      session.state.typingPace = updateTypingPace(session.state.typingPace, score.correct, activeSeconds);
    }
    get("typing-result").hidden = false;
    get("result-accuracy").textContent = score.correct || score.misses ? stats.accuracy + "%" : "—";
    get("result-kpm").textContent = stats.kpm;
    get("result-chain").textContent = score.longest + " 語";
    get("result-words").textContent = score.words + " 語";
    get("result-orders").textContent = score.orders + " 回";
    get("result-advice").textContent = "";
    get("result-medals").replaceChildren();
    let next;
    if (drill) showExerciseScore(won, stats);
    else if (mission) {
      if (earned) session.save();
      get("result-reward").hidden = !earned;
      get("result-kind").textContent = "故郷の特別ミッション";
      if (missionVictory) showMissionVictory(earned);
    } else next = recordCampaignBattle(won, stats);
    if (!mission && !drill && !won && !session.front.cleared.includes(stage.id)) {
      const target = campaignFront(session.state).nextBase;
      if (target.country === stage.country && target.id === stage.id) {
        session.state.sortieGuide = {country: stage.country, id: stage.id,
          enemies: battle.teams[0].cards.map(card => card.name + "　Lv." + card.level + "　" + typeNames(card.type) + " ／ " + card.roleName),
          types: advice.types.join(" "), roles: advice.roles[1] ?? "", pick: advice.picks.map(lines => lines.join(" ")).join("\n")};
      }
    } else if (!mission && !drill && won && session.state.sortieGuide?.country === stage.country && session.state.sortieGuide.id === stage.id) {
      session.state.sortieGuide = null;
    }
    if (tickets) get("result-kind").textContent += "　軍票 +" + tickets + "枚";
    if (!mission) session.save();
    campaignLinks();
    const advance = get("result-next");
    if (!advance.hidden) {
      advance.setAttribute("aria-keyshortcuts", next ? "S" : "1");
      if (next && next.country !== session.country) {
        advance.textContent = campaignLevels[next.country].name + "マップへ";
        advance.href = session.href(next.country + "-stage-map.html", next.id, {country: next.country});
        get("result-map").textContent = campaignLevels[session.country].name + "マップへ";
      } else {
        advance.textContent = next ? next.name + "へ" : "作戦本部へ";
        advance.href = next ? session.href(session.mapFile, next.id, {sortie: 1, fromStage: stage.id}) : session.href("../index.html");
      }
    }
  }
  if (advice) {
    const formationHref = mission ? missionTrainingLink() : advice.formation ? session.href("formation.html", stage.id, advice.formation) : null;
    if (formationHref) get("result-team").href = formationHref;
    showBattleStrategy(advice, formationHref);
  }
  renderBattleReview(report);
  if (!missionVictory) renderResultSquad();
  const pending = !get("result-join").hidden;
  setRecruitPending(pending);
  if(pendingStone&&!pendingMember)get("result-join").textContent="チバストーンを受け取る";
  return () => showResult(won, missionVictory, earned, pending);
}

function showResult(won, missionVictory, earned, pending) {
  resultShown = true;
  if (details.open) details.close();
  const intro = get("result-intro");
  intro.textContent = won ? "勝利" : "敗北";
  intro.hidden = false;
  showResultWeather(intro, won);
  outcome.setAttribute("aria-labelledby", "result-intro");
  outcome.showModal();
  intro.focus({preventScroll: true});
  const introTime = matchMedia("(prefers-reduced-motion: reduce)").matches ? 1000 : 2000;
  resultKeysUnlockAt = performance.now() + introTime;
  const action = missionVictory ? get("result-team") : pending ? get("result-join")
    : get("result-next").hidden ? get(drill ? "result-map" : "again") : get("result-next");
  const resultId = restartId;
  setTimeout(() => {
    if (!outcome.open || restartId !== resultId) return;
    intro.hidden = true;
    if (missionVictory) {
      outcome.setAttribute("aria-labelledby", "mission-result-title");
      const finish = () => {
        playResultMusic({musicOnly: true});
        action.focus({preventScroll: true});
        setBattleActive(false);
      };
      if (earned) {
        const guards = stage.enemies.map(({id}) => id).filter(id => id !== mission.unit);
        for (const neighbour of frontStages) {
          if (guards.length >= 3) break;
          if (neighbour.recruit && neighbour.region === stage.region && neighbour.recruit !== mission.unit && !guards.includes(neighbour.recruit)) guards.push(neighbour.recruit);
        }
        playHometownEvolution(get("mission-evolution"), mission, missionScenery, guards, radio, finish);
      } else finish();
    } else {
      showResultWeather(outcome.querySelector(".result-hero"), won);
      outcome.setAttribute("aria-labelledby", "winner");
      paginateBattleReview();
      if (pending) radio.play("joinMark");
      action.focus({preventScroll: true});
      setBattleActive(false);
    }
  }, introTime);
  playResultMusic(collapse ? {musicOnly: true, scoreFromStart: true} : {});
}

function fitPromptText(element, lines) {
  if (!element.clientWidth) return;
  element.style.removeProperty("font-size");
  const style = getComputedStyle(element);
  const fits = () => element.getBoundingClientRect().height <= parseFloat(style.lineHeight) * lines + .5 &&
    element.scrollWidth <= element.clientWidth;
  if (fits()) return;

  let lower = 1;
  let upper = Math.ceil(parseFloat(style.fontSize));
  while (upper - lower > 1) {
    const size = Math.floor((lower + upper) / 2);
    element.style.fontSize = size + "px";
    if (fits()) lower = size;
    else upper = size;
  }
  element.style.fontSize = lower + "px";
}

function fitPromptLabels() {
  const word = get("typing-word");
  const lines = Number(getComputedStyle(word).getPropertyValue("--prompt-label-lines"));
  fitPromptText(word, lines);
  fitPromptText(get("typing-reading"), lines);
}

function fitPromptGuide() {
  fitPromptText(get("to-type").closest("code"), 2);
}

function setPrompt([word, reading]) {
  typingEngine = new RomajiEngine(reading);
  get("typing-word").textContent = word;
  get("typing-reading").textContent = reading === word ? "" : reading;
  fitPromptLabels();
}

const sightCounter = get("sight-counter");
function showSight(spent = false) {
  sightCounter.hidden = !battle.carried?.includes("precision_sight");
  if (sightCounter.hidden) return;
  const remaining = battle.guards;
  sightCounter.setAttribute("aria-label", "精密照準器　残り" + remaining + "回");
  const icons = sightCounter.children;
  for (let i = 0; i < icons.length; i++) icons[i].classList.toggle("empty", i >= remaining);
  if (spent && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
    icons[remaining].animate([{filter: "brightness(2.5)", transform: "scale(1.15)"}, {}], {duration: 370, easing: "ease-out"});
  }
}

const chain = get("chain");
const chainGems = get("chain-gems");
function configureChain() {
  if (stage && !mission && !drill) {
    battle.earnChiba = setupChibaEvolution(battle, session.state, () => {
      if (!reducedMotion.matches) {
        chainGems.animate([{filter: "brightness(1.8)", transform: "translateY(-12%)"}, {}], 320);
      }
    });
  }
  chainGems.hidden = !battle.earnChiba;
  chain.setAttribute("aria-valuemax", battle.earnChiba ? 5 : 3);
  showChain(score.chain);
}

function showChain(count) {
  const lit = Math.min(chainGems.hidden ? 3 : 5, count);
  chain.setAttribute("aria-valuenow", lit);
  chain.setAttribute("aria-valuetext", count + "問連続");
  chain.classList.toggle("ready", count >= 3);
  chain.querySelectorAll("svg").forEach((icon, i) => icon.classList.toggle("on", i < lit));
}

function showPrompt(fault = false) {
  const guide = typingEngine.guide;
  get("typed").textContent = typingEngine.typedText;
  get("next-key").textContent = guide[0] ?? "";
  get("type-tail").textContent = guide.slice(1);
  get("type-console").classList.toggle("fault", fault);
  fitPromptGuide();
  const charge = score.charge;
  get("charge-text").textContent = charge === FieldOrders.fullCharge ? "発令可能" : charge + " / 6";
  get("charge-meter").setAttribute("aria-valuenow", charge);
  [...get("charge-meter").children].forEach((pip, i) => pip.classList.toggle("on", i < charge));
  lastTouchHint?.classList.remove("next");
  lastTouchHint = get("touch-board").querySelector('[data-letter="' + (guide[0] ?? "") + '"]');
  lastTouchHint?.classList.add("next");
}

function receiveLetter(letter) {
  if (!typingEngine || paused || !canSummon()) return;
  const previousCharge = score.charge;
  const result = typingEngine.step(letter);
  if (result.accepted) {
    battle.sightActive = false;
  } else {
    if (battle.sightActive) return;
    if (battle.guards > 0) {
      battle.guards--;
      battle.sightActive = true;
      showSight(true);
      showPrompt();
      return;
    }
  }
  FieldOrders.strike(score, result);
  if (!result.accepted || result.completed) showChain(score.chain);
  if (!result.accepted) {
    showPrompt(true);
    radio.play("miss");
    return;
  }
  const army = battle.teams[1];
  army.cost = Math.min(battle.settings.costLimit, army.cost + 18);
  let cue = "key";
  if (result.completed) {
    earnSuper(battle, score.chain);
    battle.earnChiba?.(score.chain);
    const tpm = drill ? undefined : FieldOrders.metrics(score, Math.max(5, activeSeconds)).kpm;
    setPrompt(promptDeck.next(tpm));
    cue = score.charge === FieldOrders.fullCharge && previousCharge < score.charge ? "ready" : "word";
  }
  radio.play(cue);
  showPrompt();
  updateHud();
}

function fieldMessage(text) {
  get("field-message").textContent = text;
  get("field-message").hidden = false;
  messageUntil = battle.time + 2.5;
}

function issueOrder(kind) {
  if (!score || !canSummon() || score.charge < FieldOrders.fullCharge || get(kind).disabled) return;
  const army = battle.teams[1];
  const transport = kind === "supply" && battle.transport;
  const reinforcements = transport ? deployTransport(battle) : 0;
  if (transport && !reinforcements) return;
  score.orders++;
  score.charge = 0;
  let message;
  if (kind === "assault") {
    army.assaultUntil = battle.time + 6;
    message = "総攻撃！　味方の威力 ×" + attackMultiplier(battle, 1);
  } else {
    army.health = Math.min(battle.settings.baseHealth, army.health + 120);
    army.cost = Math.min(battle.settings.costLimit, army.cost + 90);
    const pushed = transport && battle.front !== null && battle.reserveMotion?.from > battle.front;
    message = transport ? "兵員輸送車　" + (pushed ? "前線を中央へ押し戻した" : "味方部隊を展開") +
      "　増援 +" + reinforcements + "体" : "補給到着　拠点修復・コスト補充";
  }
  orderPulse = {start: battle.time, kind};
  radio.play(kind);
  fieldMessage(message);
  recordEvent(battle, message, 1);
  showPrompt();
  finishCommand();
}
for (const kind of ["assault", "supply"]) get(kind).addEventListener("click", () => issueOrder(kind));

function showTouchKeys() {
  get("toggle-keys").hidden = !stage;
  get("toggle-keys").setAttribute("aria-pressed", String(touchVisible));
  get("touch-board").hidden = !stage || !touchVisible;
  document.body.classList.toggle("with-keyboard", Boolean(stage && touchVisible));
}
function setTouchKeys(value) {
  touchVisible = value;
  session.sync();
  if (session.state.touchKeys !== value) {
    session.state.touchKeys = value;
    session.save();
    campaignLinks();
  }
  showTouchKeys();
}
if (stage) {
  for (const letters of ["qwertyuiop", "asdfghjkl-", "zxcvbnm'"]) {
    const row = make("div");
    for (const key of letters) {
      const button = make("button", key.toUpperCase());
      button.type = "button";
      button.dataset.letter = key;
      button.setAttribute("aria-label", "キー " + key.toUpperCase());
      row.append(button);
    }
    get("touch-board").append(row);
  }
  get("touch-board").addEventListener("click", event => {
    const key = event.target.closest("button")?.dataset.letter;
    if (key) receiveLetter(key);
  });
  get("toggle-keys").addEventListener("click", () => setTouchKeys(!touchVisible));
}

screenListen(document, "keydown", event => {
  if (!battle || event.defaultPrevented || event.ctrlKey || event.altKey || event.metaKey ||
      document.querySelector("dialog[open]") || event.target.closest?.("select, input, textarea, [contenteditable]")) return;
  const shiftLetter = event.shiftKey ? (event.code.startsWith("Key") ? event.code.slice(3) : event.key.toUpperCase()) : "";
  const strategyIndex = autoStrategyKeys.indexOf(shiftLetter);
  const direction = !event.shiftKey ? (event.key === "ArrowLeft" ? -1 : event.key === "ArrowRight" ? 1 : 0) : 0;
  if ((strategyIndex !== -1 || direction) && canSelectAutoStrategy()) {
    event.preventDefault();
    if (!event.repeat) {
      if (strategyIndex !== -1) selectAutoStrategy(strategyIndex);
      else stepAutoStrategy(direction);
    }
    return;
  }
  if (event.repeat) return;
  if (event.key === "Escape" && !get("pause").disabled) {
    event.preventDefault();
    get("pause").click();
    return;
  }
  if (!canSummon()) return;
  if (event.shiftKey) {
    const slot = summonKeys.indexOf(shiftLetter);
    if (shiftLetter === "H" || slot !== -1) {
      event.preventDefault();
      if (shiftLetter === "H") toggleAuto();
      else if (allySlots[slot]) summon(allySlots[slot]);
      return;
    }
  }
  if (score && (event.key === "ArrowUp" || event.key === "ArrowDown")) {
    event.preventDefault();
    issueOrder(event.key === "ArrowUp" ? "assault" : "supply");
    return;
  }
  if (paused || !typingEngine) return;
  let letter = event.key;
  if (event.isComposing || letter === "Process" || letter === "Unidentified") {
    letter = /^Key[A-Z]$/.test(event.code) ? event.code.slice(3) : {Minus: "-", Quote: "'"}[event.code] ?? "";
  }
  if (!/^[a-z'-]$/i.test(letter)) return;
  event.preventDefault();
  receiveLetter(letter);
});

let pendingSortie = false;
function prepareSortie() {
  pendingSortie = false;
  SupplyPicker.prepareSortie(session, () => GamePlayers.go(mission ? missionTrainingLink(true) : session.href(session.mapFile)), ids => {
    equipSupplies(battle, ids, score, FieldOrders.fullCharge);
    showSight();
    if (ids.length) {
      const strip = document.createElement("div");
      strip.className = "carried";
      for (const id of ids) {
        const icon = document.createElement("canvas");
        GachaItemModels.paint(icon, id);
        strip.append(icon, Supplies.ITEM_BY_ID.get(id).name);
      }
      get("countdown").append(strip);
    }
    fillDeck(1);
    showPrompt();
    priorTime = 0;
    showCountdown();
    updateHud();
    queueFrame();
  });
}

function showCountdown() {
  const countdown = get("countdown");
  countdown.hidden = chibaPreparing || !(countdownRemaining || paused && stage) || battleMenuOpen() || loading;
  countdown.classList.toggle("is-paused", paused);
  if (!countdown.hidden) {
    const number = get("count-number");
    const seconds = paused ? "一時停止" : String(Math.ceil(countdownRemaining));
    if (number.value !== seconds) number.value = seconds;
  }
}

function tick(now) {
  frameRequest = 0;
  if (!battle) return;
  const delta = priorTime ? (now - priorTime) / 1000 : 0;
  const elapsed = Math.min(.25, delta);
  priorTime = now;
  if (!paused && !battleMenuOpen() && !loading && !chibaPreparing && battle.winner === null) {
    if (countdownRemaining) {
      countdownRemaining = Math.max(0, countdownRemaining - delta);
      showCountdown();
      if (!countdownRemaining) {
        if (drill && !beginExerciseAttempt()) return;
        startBattleHistory();
        recordEvent(battle, stage.name + "で進軍開始");
        radio.play("start");
        updateHud();
      }
    } else {
      const playable = drill ? Math.min(delta, Math.max(0, drill.limit - activeSeconds)) : delta;
      activeSeconds += playable;
      accumulator += Math.min(elapsed, playable) * Number(get("speed").value);
      const beforeStep = battle.time;
      const beforeWave = battle.reserves?.sent;
      while (accumulator >= step && battle.winner === null) {
        stepBattle(battle, step);
        accumulator -= step;
      }
      if (battle.time > beforeStep) {
        for (const cast of battle.supers?.casts ?? []) {
          if ((cast.announceAt ?? cast.start) > beforeStep) fieldMessage(cast.actor.card.name + "　" + cast.move.name + "！");
        }
        const hits = [];
        for (const effect of battle.effects) {
          if (effect.time <= beforeStep) continue;
          if (effect.soundIndex !== undefined ? !effect.superSound : effect.splash) continue;
          const [x] = project(effect.u, across(effect.lane));
          hits.push({...effect, strikeIndex: effect.soundIndex ?? effect.strikeIndex,
            pan:clamp(2 * x / scene.width - 1, -1, 1) * .48});
        }
        if (hits.length) radio.playHits(hits, Number(get("speed").value));
      }
      if (battle.reserves?.sent !== beforeWave) {
        showReserveStatus();
        updateBattleMusic();
        fieldMessage(reserveLabel(battle.reserves) + "　守備隊が中央へ進出");
        radio.play("reinforce");
      }
      if (drill && activeSeconds >= drill.limit && battle.winner === null) {
        timeout = true;
        battle.winner = 0;
      }
    }
  }
  const resolved = battle.winner !== null && !resultShown && !pendingResult;
  if (resolved) {
    const defeated = 1 - battle.winner;
    if (battle.teams[defeated].health === 0) {
      collapse = startFortCollapse(now, defeated);
      get("type-console").hidden = true;
    }
    pendingResult = prepareResult();
    if (collapse) radio.present(resultCueName(), {collapse: true});
  }
  if (paused || battleMenuOpen()) radio.stop("hit");
  if (battle.supers) {
    const active = !paused && !battleMenuOpen() && !loading && !chibaPreparing && battle.winner === null;
    radio.syncSupers(active ? battle.supers.casts : [], battle.time, Number(get("speed").value));
  }
  sinceHud += elapsed;
  if (resolved || (battle.winner === null && sinceHud > .095)) {
    sinceHud = 0;
    updateHud();
  }
  if (battleRenderer) {
    if (sample && now - sample.start >= 1000) sample = null;
    if (!loading) battleRenderer.draw(now);
  } else render(now);
  if (pendingResult && (!collapse || now - collapse.start >= fortCollapseDuration * 1000)) {
    pendingResult();
    pendingResult = null;
    get("phase").textContent = "決着";
  }
  if ((!paused && !battleMenuOpen() && !loading && !chibaPreparing && battle.winner === null) || pendingResult || sample) queueFrame();
  else priorTime = 0;
}

function campaignEnemyIncome(stage) {
  if (stage.country === "usa") return 14 + 0.5 * (stage.frontNumber - 1);
  if (stage.country === "eu") return 38.5 + 0.25 * (stage.frontNumber - 1);
  if (stage.country === "asia") return 49.5 + 0.25 * (stage.frontNumber - 1);
  if (stage.country === "chiba") return stage.averageEnemyLevel * .56;
  if (stage.country === "africa") return 61 + 0.25 * (stage.frontNumber - 1);
  if (stage.country === "latam") return 61 + 0.25 * (campaignLevels.africa.count + stage.frontNumber - 1);
  return Math.min(14, 9 + stage.number);
}

async function restart(opening = false) {
  if (!setBattleActive(false)) return;
  if (regionEntry && !regionalField) return;
  if (drill && drill.day !== FieldOrders.dayKey()) {
    return GamePlayers.go(session.href("battle.html", session.stageId, {exercise: "daily"}));
  }
  if (drill) {
    session.sync();
    if (!exerciseRewardXp(session.state, exerciseRewardMultiplier(session.state, drill.day))) {
      return GamePlayers.go(session.href("../index.html"));
    }
  }
  if (missionRequested) {
    if (!mission) return;
    session.sync();
    if (!sortieMission()) return GamePlayers.go(missionTrainingLink(true));
  }
  const id = ++restartId;
  if (chibaPreparing) ChibaCache.cancel();
  chibaPreparing = false;
  radio.stop();
  SceneMusic.setScene(null);
  const cap = allyLevelCap(session?.state);
  const ally = drill ? plans.get(drill.ally) : stage ? {
    ids: session.state.slots.filter(id => cardsById.has(id)),
    levels: Object.fromEntries(Object.entries(session.state.levels).map(([key, level]) => [key, allyLevel(level, cap)])),
  } : plans.get(get("ally-plan").value);
  const enemy = stage ? {ids: stage.enemies.map(unit => unit.id),
    levels: Object.fromEntries(stage.enemies.map(unit => [unit.id, unit.level]))} : plans.get(get("enemy-plan").value);
  const autoDemo = !stage && get("deploy-mode").value === "auto";
  loading = true;
  if (stage) document.body.setAttribute("data-key-typing", "");
  if (outcome.open) {
    get("again").disabled = true;
    get("again").textContent = "出撃準備中…";
  }
  get("pause").disabled = true;
  showCountdown();
  get("phase").textContent = "準備中";
  const typing = Boolean(stage) && !autoDemo;
  const seed = drill?.seed ?? (stage ? Math.floor(Math.random() * 0x100000000) : initialSeed);
  const prepared = createBattle(art, seed, {
    superMoves: typing ? SuperAttacks : null,
    reserveCount,
    decks: [enemy.ids, ally.ids], levels: [enemy.levels, ally.levels], auto: [true, autoDemo || typing],
    autoStrategy: [null, "balanced"],
    levelGrowth: session?.state.levelGrowth,
    settings: typing ? {teamIncome: [0, 0]} : undefined,
  });
  const sounds = [];
  for (const [side, army] of prepared.teams.entries()) {
    for (const card of army.cards) {
      const targets = prepared.teams[1-side].cards.map(foe => bestAttackType(art.matchups, card.type, foe.type));
      targets.push({type:card.type[0], factor:1});
      for (const target of targets) {
        card.impactFrames.forEach((_, strikeIndex) => sounds.push({...target, role:card.role, strikeIndex}));
      }
    }
  }
  const scores = drill ? ["drill-score"] : ["victory", "defeat"];
  if (campaignStage && session.country !== "chiba" && !drill && !mission && (stage.frontNumber === frontStages.length || session.front.cleared.length === frontStages.length-1)) {
    scores.push(mainCampaignCountries.every(key=>key===session.country || clearedFront(session.state,key)) ? "finale" : "unlock");
  }
  radio.prepare(sounds, scores.map(resultScoreKey));
  const sheets = new Set([0, ...prepared.teams.flatMap(team => team.cards.map(card => card.portrait[6]))]);
  if (stage?.recruit) sheets.add(stage.recruit);
  if (mission) sheets.add(cardsById.get(mission.unit).evolutions[1].frontPortrait[6]);
  try {
    await Promise.all([HitSparks.ready, ...Array.from(sheets, loadAtlas)]);
    if (battleRenderer && id === restartId) await battleRenderer.prepare(prepared, sheets, seed, id);
  } catch {
    if (typeof screenLife !== "undefined" && screenLife.signal.aborted) return;
    if (id === restartId) {
      loading = false;
      document.body.removeAttribute("data-key-typing");
      get("phase").textContent = "素材の読み込みに失敗";
      get("reset").disabled = false;
      get("reset").hidden = false;
      if (outcome.open) {
        get("again").disabled = false;
        get("again").textContent = "読み込み失敗・再試行";
      }
    }
    return;
  }
  if (typeof screenLife !== "undefined" && screenLife.signal.aborted) return;
  if (id !== restartId) return;
  leaveBattle();
  for (const key of atlases.keys()) if (!sheets.has(key)) atlases.delete(key);
  loading = false;
  resultShown = false;
  pendingResult = null;
  collapse = null;
  countdownRemaining = stage ? 3 : 0;
  allySlots = stage && !drill ? session.state.slots : ally.ids;
  battleSeed = seed;
  battle = prepared;
  showSight();
  setBattleActive(true);
  if (typing) {
    const {initialCost, income} = drill ? startExercise() : {
      initialCost: Math.min(25 + 2 * stage.number, session.state.typingPace?.tpm ?? Infinity),
      income: campaignEnemyIncome(stage),
    };
    battle.teams[1].cost = 0;
    battle.teams[0].cost = initialCost;
    battle.settings.teamIncome[0] = income;
  }
  fillDeck(0);
  fillDeck(1);
  get("type-console").hidden = !typing;
  typingEngine = null;
  score = typing ? FieldOrders.scorecard() : null;
  exerciseMultiplier = 0;
  activeSeconds = 0;
  timeout = false;
  showReserveStatus();
  orderPulse = null;
  lastBreachAt = -Infinity;
  lastBaseHp = [battle.settings.baseHealth, battle.settings.baseHealth];
  messageUntil = 0;
  get("field-message").hidden = true;
  if (typing) {
    promptDeck = FieldOrders.deck(stage, cardsById.get(enemy.ids[0]).role, battleSeed, drill ? 150 : 0);
    setPrompt(promptDeck.first);
    configureChain();
    showPrompt();
    showTouchKeys();
  }
  get("income").textContent = typing ? "タイピングで増加" : "+" + rules.income + " / 秒";
  get("enemy-deck-label").textContent = "敵の編成　" + enemy.ids.length + "体";
  if (!stage) recordEvent(battle, fieldName + "で進軍開始");
  if (opening && !stage && !imported) for (let i = 0; i < 384; i++) stepBattle(battle, step);
  paused = opening && !stage && matchMedia("(prefers-reduced-motion: reduce)").matches;
  sample = null;
  accumulator = 0;
  priorTime = 0;
  if (outcome.open) {
    outcome.close();
    get("again").disabled = false;
    get("again").textContent = "再挑戦";
  }
  get("countdown").querySelector(".carried")?.remove();
  if (stage && !mission && !drill) {
    const candidates=battle.teams[1].cards.filter(card=>supportsChibaEvolution(card,session.state.stones));
    const signal=typeof screenLife==="undefined" ? undefined : screenLife.signal;
    const preparation=ChibaCache.prepare(candidates,art.camera,signal);
    if (preparation) {
      chibaPreparing=true;
      preparation.then(()=>{
        if (signal?.aborted || id!==restartId) return;
        battleRenderer?.sharePoses(candidates);
        chibaPreparing=false;
        priorTime=0;
        showCountdown();
        updateHud();
        queueFrame();
      },error=>{
        if (signal?.aborted || id!==restartId) return;
        console.error(error);
        pendingSortie=false;
        get("sortie-items")?.close();
        get("phase").textContent="素材の読み込みに失敗";
        get("reset").disabled=false;
        get("reset").hidden=false;
      });
    } else battleRenderer?.sharePoses(candidates);
  }
  pendingSortie = Boolean(stage && !drill && session);
  if (opening && stage && !session.state.battleGuide && !guide.open) guide.showModal();
  else if (pendingSortie) prepareSortie();
  showCountdown();
  get("reset").disabled = false;
  updateHud();
  queueFrame();
}

get("pause").addEventListener("click", () => {
  paused = !paused;
  priorTime = 0;
  showCountdown();
  updateHud();
  queueFrame();
});
function retryBattle() {
  if (!(fieldPreview && regionEntry) && campaignStage && !drill && !mission && battle) {
    radio.stop();
    GamePlayers.go(session.href(session.mapFile, stage.id, {sortie: 1}));
  } else restart();
}
get("reset").addEventListener("click", retryBattle);
get("auto-summon").addEventListener("click", toggleAuto);
autoStrategyButtons.forEach((button, index) => button.addEventListener("click", () => selectAutoStrategy(index)));
for (const button of autoStrategySteps) button.addEventListener("click", () => stepAutoStrategy(Number(button.dataset.strategyStep)));
get("again").addEventListener("click", retryBattle);
get("show-battle-details").addEventListener("click", () => {
  const status = get("supply-effects");
  status.hidden = !battle?.carried?.length;
  if (!status.hidden) {
    const effects = {
      apc: battle.transport ? "増援待機中" : "展開済み",
      regiment_flag: "威力 ×" + attackMultiplier(battle, 1),
      battle_report: "勝利XP ×" + battle.xpBonus,
      tactical_radio: "開戦時に発令可能",
      field_kitchen: "開戦時コスト " + battle.settings.costLimit,
      dispatch_bike: "再出撃 " + battle.teams[1].cards.map(card => card.redeploy).join(" / ") + "秒",
      precision_sight: "残り" + battle.guards + "回",
      barbed_wire: "敵移動速度 ×" + movementMultiplier(battle, 0) + "（残り" + Math.max(0, Math.ceil(battle.wireUntil - battle.time)) + "秒）",
    };
    status.textContent = battle.carried.map(id => Supplies.ITEM_BY_ID.get(id).name + " " + effects[id]).join("　／　");
  }
  details.showModal();
  priorTime = 0;
  showCountdown();
});
details.addEventListener("close", () => { priorTime = 0; showCountdown(); queueFrame(); });
screenListen(document, "close", event => {
  if (event.target.id === "hq-dialog" || event.target.id === "player-picker") {
    priorTime = 0;
    showCountdown();
    queueFrame();
  }
}, true);
get("show-battle-guide").addEventListener("click", () => {
  guide.showModal();
  showCountdown();
});
for (const [id, touch] of [["guide-auto", true], ["guide-type", false]]) get(id).addEventListener("click", () => {
  setTouchKeys(touch);
  guide.close();
});
guide.addEventListener("close", () => {
  session.sync();
  if (!session.state.battleGuide) {
    session.state.battleGuide = true;
    session.save();
    campaignLinks();
  }
  if (pendingSortie) prepareSortie();
  priorTime = 0;
  showCountdown();
  queueFrame();
});
const detailTabs = details.querySelectorAll(".detail-tabs button");
const volume = get("battle-volume");
volume.value = String(Math.round((session?.state.volume ?? .6) * 100));
volume.addEventListener("input", () => radio.setVolume(Number(volume.value) / 100));
volume.addEventListener("change", () => {
  if (session) {
    session.sync();
    session.state.volume = Number(volume.value) / 100;
    session.save();
    campaignLinks();
  }
  radio.play("word");
});
screenListen(document, "visibilitychange", () => {
  if (document.hidden && stage && battle && battle.winner === null && !loading && !battleMenuOpen()) {
    paused = true;
    priorTime = 0;
    showCountdown();
    updateHud();
  }
});
for (const tab of detailTabs) tab.addEventListener("click", () => {
  for (const button of detailTabs) {
    button.setAttribute("aria-pressed", String(button === tab));
    get(button.getAttribute("aria-controls")).hidden = button !== tab;
  }
});
screenListen(compact, "change", () => {
  if (battleRenderer) sizeBattlefield();
  else makeBackdrop();
  if (battle) queueFrame();
});
screenListen(reducedMotion, "change", () => { if (battle) queueFrame(); });
for (const factor of [.25, .5, 1, 2, 4, 0]) {
  const button = make("button", undefined, "impact");
  button.type = "button";
  button.disabled = true;
  const icon = make("i");
  icon.style.setProperty("--trace", impactStyles[factor].tone);
  icon.setAttribute("aria-hidden", "true");
  button.append(icon, document.createTextNode("×" + factor + "　" + impactStyles[factor].name));
  button.addEventListener("click", () => {
    details.close();
    sample = {factor, u: battle.front ?? 500, lane: 4.5, type: "N", seed: 73, start: performance.now()};
    queueFrame();
  });
  get("impact-buttons").append(button);
}

if (stage) {
  document.body.classList.add("live-front");
  const position = get("guide-position");
  position.value = session.state.guidePosition;
  document.body.classList.toggle("field-prompt", position.value === "field");
  const wordPanel = document.querySelector(".input-module");
  new ResizeObserver(() => {
    if (!typingEngine) return;
    fitPromptLabels();
    fitPromptGuide();
  }).observe(wordPanel.querySelector(".prompt-block"));
  cornerLayout = new ResizeObserver(() => {
    if (!scene || !document.body.classList.contains("field-prompt")) return;
    const canvas = field.getBoundingClientRect();
    const panel = wordPanel.getBoundingClientRect();
    const scale = Math.min(canvas.width / scene.width, canvas.height / scene.height);
    if (!scale || !panel.width) return;
    // カード上端から8px上の高さで、戦場の手前の縁に届く位置を求める。
    const imageTop = canvas.top + (canvas.height - scene.height * scale) / 2;
    const y = (panel.top - 8 - imageTop) / scale;
    const [x1, y1] = project(...nearEdge[0], -groundDepth);
    const [x2, y2] = project(...nearEdge[1], -groundDepth);
    const leftTip = Math.min(...groundRim.map(([u, v]) => project(u, v)[0]));
    const edgeX = Math.max(leftTip - 8 / scale, x1 + (y - y1) * (x2 - x1) / (y2 - y1));
    const alignX = parseFloat(getComputedStyle(field).objectPosition) / 100;
    const rightLimit = (canvas.width - scene.width * scale) * alignX + edgeX * scale;
    const desiredLeft = canvas.width * .4 - panel.width / 2;
    wordPanel.style.setProperty("--prompt-inset", Math.floor(Math.max(8, Math.min(desiredLeft, rightLimit - panel.width))) + "px");
  });
  cornerLayout.observe(field);
  cornerLayout.observe(wordPanel);
  get("guide-position-label").hidden = false;
  position.addEventListener("change", () => {
    session.sync();
    session.state.guidePosition = position.value;
    document.body.classList.toggle("field-prompt", position.value === "field");
    session.save();
    campaignLinks();
  });
  document.title = stage.name + "｜打鍵戦線";
  if (drill) get("screen-label").textContent = "日替わり演習";
  if (mission) get("screen-label").textContent = "特別ミッション";
  get("battle-title").textContent = stage.name;
  get("battle-subtitle").textContent = drill ? "日替わり演習 ／ 貸与部隊 Lv.1・90秒"
    : mission ? "故郷の特別ミッション　／　敵全員 Lv." + mission.level + (reserveCount ? "　増援" + reserveCount + "回" : "")
    : (session.country === "japan" ? "" : campaignLevels[session.country].name + " ") + "第" + String(stage.frontNumber).padStart(2, "0") + "拠点　／　" + stage.region + (reserveCount ? (stage.boss ? "　地方ボス・増援" : "　増援") + reserveCount + "回" : "");
  if (drill) get("battle-guide-title").textContent = "演習指令　90秒で敵拠点を制圧";
  if (reserveCount) get("battle-guide-title").textContent = (stage.boss ? "地方ボス戦　" : "") + "HPバーの印で敵が中央へ進出（増援" + reserveCount + "回）";
  showTouchKeys();
  get("show-battle-guide").hidden = false;
  campaignLinks();
} else if (!session) {
  get("screen-label").textContent = "模擬戦";
  get("battle-title").textContent = fieldName;
  get("battle-subtitle").textContent = "模擬戦 ／ 10レーン";
}
fillPlans();
fillRoles();
get("enemy-bar").max = get("ally-bar").max = rules.baseHealth;
async function startBattlefield() {
  const definition = regionEntry ? await battleFields.load(regionEntry) : null;
  if (typeof screenLife !== "undefined" && screenLife.signal.aborted) return;
  await openBattleRenderer(definition);
  if (typeof screenLife !== "undefined" && screenLife.signal.aborted) return;
  if (regionEntry) {
    if (!battleRenderer) regionalField = createRegionalField(art, definition);
    fieldName = regionalField.name;
    const place = definition.place ?? regionEntry.place ?? regionEntry.prefecture;
    if (fieldPreview && !mission) {
      battleFields.link(art,stage,regionEntry);
      get("battle-subtitle").textContent = (place ?? "") + (stage ? " ／ 拠点戦" : " ／ 模擬戦");
    } else if (place) {
      get("battle-subtitle").textContent += " ／ " + place;
    }
    document.title = fieldName + "｜打鍵戦線";
    get("battle-title").textContent = fieldName;
    field.setAttribute("aria-label", regionalField.description);
  }
  if (!battleRenderer) {
    makeBackdrop();
    worldContext.drawImage(backdrop, 0, 0);
  }
  await restart(true);
  if (typeof screenLife !== "undefined" && screenLife.signal.aborted) return;
  for (const button of get("impact-buttons").children) button.disabled = !battle;
}
startBattlefield().catch(error => {
  if (typeof screenLife !== "undefined" && screenLife.signal.aborted) return;
  console.error(error);
  get("battle-subtitle").textContent = "戦場を読み込めませんでした。ページを開き直してください。";
});
