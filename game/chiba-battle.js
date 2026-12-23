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
