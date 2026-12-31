"use strict";

// Base colors follow the Pokémon.com Pokédex type labels.
const HitSparks = (() => {
  const types = {
    N: ["#a4acaf", "小さな衝撃片"],
    G: ["#9bcc50", "舞い上がる葉"],
    F: ["#fd7d24", "橙の炎と火の粉"],
    W: ["#4592c4", "弧を描く水滴"],
    E: ["#eed535", "ジグザグに走る稲妻"],
    B: ["#729f3f", "羽ばたく薄羽"],
    V: ["#3dc7ef", "流れる風の筋"],
    R: ["#a38c21", "転がる岩の破片"],
    P: ["#b97fc9", "膨らむ毒の泡"],
    D: ["#ab9842", "低く広がる砂ぼこり"],
    I: ["#51c4e7", "きらめく氷晶"],
    K: ["#d56723", "鋭く飛ぶ打撃線"],
    S: ["#f366b9", "回転する念動の渦"],
    H: ["#7b62a3", "ゆらめく鬼火"],
    L: ["#53a4cf", "弧を描く竜のうろこ"],
    A: ["#707070", "引き裂く影の爪痕"],
    M: ["#9eb7b8", "はじける金属片"],
    Y: ["#fdb9e9", "瞬く十字のきらめき"],
  };
  const layout = {
    frameSize: 80,
    frameCount: 8,
    origin: [57, 46],
    direction: "left",
    durationMs: 600,
    rows: Object.keys(types),
    sources: Object.fromEntries(Object.keys(types).map(type =>
      [type, "gpt-image-2.6-flare"])),
  };
  const {frameSize, frameCount, origin, rows} = layout;
  const rowByType = new Map(rows.map((type, row) => [type, row]));
  let atlas;
  async function loadAtlas() {
    if (typeof document === "undefined") {
      const response = await fetch(globalThis.dungeonHitAtlas ?? new URL("media/hit-sparks.png", self.location.href));
      if (!response.ok) return false;
      atlas = await createImageBitmap(await response.blob());
    } else {
      const script = document.currentScript;
      const image = new Image();
      image.src = script.dataset.atlas || new URL("media/hit-sparks.png", script.src).href;
      await image.decode();
      atlas = image;
    }
    return atlas.width === frameSize * frameCount && atlas.height === frameSize * rows.length;
  }
  const ready = loadAtlas().catch(() => false);

  function drawTrail(ctx, {type, role}, time, x, y, fromX, fromY) {
    if (time >= .38 || !["l", "h", "c"].includes(role)) return;
    const advance = Math.min(1, time * 7);
    ctx.save();
    ctx.globalAlpha = .9 * (1 - time / .38);
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(fromX + (x - fromX) * advance, fromY + (y - fromY) * advance);
    ctx.strokeStyle = types[type][0];
    ctx.lineWidth = 3.5;
    ctx.stroke();
    ctx.restore();
  }

  function draw(ctx, {type, team}, x, y, radius, rank, time, sizeScale = 1, angle = team === 0 ? Math.PI : 0) {
    if (!rank || time >= 1 || !atlas) return;
    const row = rowByType.get(type);
    const column = Math.min(frameCount - 1, Math.floor(Math.max(0, time) * frameCount));
    const scale = radius * sizeScale / 27;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.imageSmoothingEnabled = false;
    ctx.globalAlpha = Math.min(1, .52 + rank * .16);
    ctx.drawImage(atlas, column * frameSize, row * frameSize, frameSize, frameSize,
      -origin[0] * scale, -origin[1] * scale, frameSize * scale, frameSize * scale);
    ctx.restore();
  }

  return {types, layout, ready, draw, drawTrail, battleScale: 1.95};
})();
