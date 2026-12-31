"use strict";

importScripts(/* SPRITE_SCRIPTS */);
// 各戦場のスクリプトは作業用キャンバスを document.createElement で確保する。
self.HTMLCanvasElement = OffscreenCanvas;
self.document = {
  currentScript: {src: new URL("regional-fields/regional-battlefield.js", self.location.href).href},
  createElement(tag) {
    if (tag !== "canvas") throw new Error("描画用 Worker で作成できない要素 " + tag);
    return new OffscreenCanvas(1, 1);
  },
};
importScripts(/* FIELD_SCRIPTS */);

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

  /* SHARED_RENDER */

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
