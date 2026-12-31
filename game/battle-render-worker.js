// tools/game/build-app.mjs から生成
"use strict";

importScripts("hit-sparks.js?v=97b1c54088ff",
  "character-catalog.js?v=b105c51983e9",
  "character-sprites.js?v=b36d53776cbe",
  "attack-poses.js?v=891644750464",
  "attack-assignments.js?v=8a204250b66d",
  "attack-renderer.js?v=a162da589698",
  "particle-stacks.js?v=e9f30b48865f",
  "super-attacks.js?v=a8c0a3845a0f",
  "fort-collapse.js?v=2c128d3dafaa",
  "fort-occlusion.js?v=0d277e89d656",
  "character-evolution.js?v=ec823994d667",
  "evolution-bodies.js?v=34e20ebcb7e6",
  "evolution-models.js?v=0d9fd6877216",
  "chiba-models.js?v=22e04d55743d",
  "chiba-effects.js?v=85a6520fc9e9");
// 各戦場のスクリプトは作業用キャンバスを document.createElement で確保する。
self.HTMLCanvasElement = OffscreenCanvas;
self.document = {
  currentScript: {src: new URL("regional-fields/regional-battlefield.js", self.location.href).href},
  createElement(tag) {
    if (tag !== "canvas") throw new Error("描画用 Worker で作成できない要素 " + tag);
    return new OffscreenCanvas(1, 1);
  },
};
importScripts("chiba-cache.js?v=07a4583b6d56",
  "regional-fields/field-terrain.js?v=a74316f3ee0f",
  "regional-fields/landscape.js?v=821f8447ace6",
  "regional-fields/regional-battlefield.js?v=3b8cdb3ad57f");

function startRenderer({field, art, rules, sides, stage, region, compactMode, reduced}) {
  const worldContext = field.getContext("2d");
  const backdrop = new OffscreenCanvas(1, 1);
  const compact = {matches: compactMode}, reducedMotion = {matches: reduced};
  const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
  const atLine = (_, unit) => unit.atLine;
  let scene, battle, collapse, countdownRemaining, orderPulse, sample;
  let regionalField = null, backdropFrame = -2;
  let atlases = new Map(), decks, battleSeed;
  const receivePose = ChibaCache.collector();

  "use strict";
// 出撃した個体ごとに変身し、同じ系統の描画フレームを共有する。
const chibaFactors = {
  m: {hp:1.20, power:1.50, range:1,    speed:1.15, recovery:.90},
  w: {hp:1.70, power:1.15, range:1,    speed:1,    recovery:.95},
  r: {hp:1.20, power:1.35, range:1,    speed:1.35, recovery:.90},
  s: {hp:1.25, power:1.40, range:1.05, speed:1.10, recovery:.70},
  l: {hp:1.15, power:1.55, range:1.20, speed:1,    recovery:.95},
  a: {hp:1.25, power:1.40, range:1.12, speed:1.05, recovery:.88},
  b: {hp:1.50, power:1.45, range:1.05, speed:1.05, recovery:.95},
  h: {hp:1.20, power:1.65, range:1.08, speed:1,    recovery:.92},
  c: {hp:1.30, power:1.20, range:1.18, speed:1.10, recovery:.80},
  u: {hp:1.35, power:1.45, range:1.10, speed:1.10, recovery:.92},
};

function boostedChibaCard(card) {
  const result = {...card};
  if (card.superType) result.type = [...card.superType];
  for (const [key, factor] of Object.entries(chibaFactors[card.role])) {
    result[key] = key === "recovery" ? Number((card[key] * factor).toFixed(3)) : Math.round(card[key] * factor);
  }
  return result;
}

function supportsChibaEvolution(card, stones) {
  return CharacterEvolution.stageAt(card.id, card.level) === 2 && stones.includes(chibaModels[card.id - 1].key);
}

function isChibaCandidate({team, hp, chiba, card}, stones) {
  return team === 1 && hp > 0 && !chiba && supportsChibaEvolution(card, stones);
}

function setupChibaEvolution(battle, {stones}, onEvolved) {
  const allies = battle.teams[1];
  if (!allies.cards.some(card => supportsChibaEvolution(card, stones))) return;

  // 予約は連続正解が途切れても、この戦闘中は出撃ごとに1回ずつ使える。
  let pending = 0;
  function tryEvolution(units) {
    if (!pending || !evolveChiba(battle, stones, units)) return;
    pending--;
    onEvolved();
  }
  allies.onEnlist = actor => tryEvolution([actor]);
  return function earnChiba(chain) {
    if (chain < 5) return;
    pending++;
    tryEvolution(battle.units);
  };
}

function evolveChiba(battle, stones, units = battle.units) {
  const candidates = units.filter(actor => isChibaCandidate(actor, stones) && ChibaCache.poses.has(actor.card.id));
  if (!candidates.length) return;
  const actor = candidates[Math.floor(Math.random() * candidates.length)];
  const id=actor.card.id;
  const {type}=chibaModels[id-1];
  const next=boostedChibaCard({...actor.card,superType:type});
  actor.hp=Math.max(1,Math.round(next.hp*actor.hp/actor.card.hp));
  actor.card=next;
  actor.chiba={start:battle.time,...ChibaCache.poses.get(id)};
  return actor;
}
function drawChiba(ctx,actor,time,x,y,scale,pose,frame,poison,fortOcclusion) {
  const {start,style,before,after,shell,walk}=actor.chiba;
  const {duration,burstAt}=ChibaEffects.styles[style]??SuperShell.styles[style];
  const t=(time-start)/duration;
  ctx.save();
  ctx.translate(x,y);
  ctx.scale(scale,scale);
  if(t<1){
    const phase=SuperShell.phaseProgress(style,t,burstAt);
    const current=phase<.62?before:after;
    const masked=fortOcclusion?.mask(ctx,current.frame,current.canvas,-current.x,-current.y,current.canvas.width,current.canvas.height);
    ChibaEffects.drawActor(ctx,style,t,phase,masked?{...current,canvas:masked}:current,current.ghost,shell);
    if(SuperShell.styles[style])SuperShell.nearRays(ctx,style,t,0,-shell.lift,shell.scale);
  }else if(frame[6] instanceof HTMLCanvasElement){
    packed(ctx,frame,0,0,1,poison);
  }else{
    const current=walk[pose.walk.indexOf(frame)] ?? after;
    packed(ctx,current.frame,0,0,1);
  }
  ctx.restore();
}


const assignedAttacks = createAssignedAttacks(createCharacterSprites(art.camera.pitch), art.camera.pitch, true);
const fortOcclusion = createFortOcclusion(art);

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

  if (region) {
    const key = region.country + "/" + region.id;
    importScripts("regional-fields/" + key + ".js?v=" + region.version);
    regionalField = createRegionalField(art, regionalFieldDefinitions.get(key));
  }
  makeBackdrop();
  worldContext.drawImage(backdrop, 0, 0);
  self.postMessage({kind: "ready", region: regionalField && {name: regionalField.name, description: regionalField.description}});

  return data => {
    if (data.kind === "pose") return receivePose(data.part);
    if (data.kind === "battle") {
      for (const sheet of atlases.values()) sheet.close();
      atlases = data.atlases;
      decks = data.cards.map(cards => new Map(cards.map(card => [card.id, card])));
      battleSeed = data.seed;
      collapse = null;
      return;
    }
    reducedMotion.matches = data.reduced;
    if (compact.matches !== data.compactMode) {
      compact.matches = data.compactMode;
      makeBackdrop();
    }
    battle = data.battle;
    countdownRemaining = data.countdownRemaining;
    orderPulse = data.orderPulse;
    sample = data.sample;
    if (data.collapse && !collapse) collapse = data.collapse;
    const actors = new Map();
    for (const actor of battle.units) {
      actors.set(actor.id, actor);
      const card = decks[actor.team].get(actor.cardId);
      actor.card = card;
      if (actor.chiba) {
        actor.card = {...card, hp: actor.chiba.hp, type: actor.chiba.type};
        Object.assign(actor.chiba, ChibaCache.poses.get(card.id));
      }
    }
    // 着弾後に退場した相手にも、その時点の座標で演出を続ける。
    for (const cast of battle.supers.casts) {
      cast.actor = actors.get(cast.actor.id) ?? cast.actor;
      if (cast.target.unit) cast.target.unit = actors.get(cast.target.unit.id) ?? cast.target.unit;
      cast.move = SuperAttacks.create(cast.type, cast.eruptions);
      if (cast.active) cast.actor.superCast = cast;
    }
    render(data.now);
    self.postMessage({kind: "frame"});
  };
}

self.onmessage = async ({data}) => {
  try {
    if (!await HitSparks.ready) throw new Error("着弾画像を読み込めませんでした");
    const draw = startRenderer(data);
    self.onmessage = event => draw(event.data);
  } catch (error) {
    self.postMessage({kind: "error", message: error.message});
  }
};
