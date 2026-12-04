"use strict";

const battleFortRecipes = [
  "b 0 0 5 28 23 5 3 deep;b 0 0 12 26 20 4 3 slate;b 0 1 22 20 16 11 3 clay;b 0 14 19 8 5 10 2 ink;b 0 16 12 7 5 3 1 red;k 18 -8 29 8 9 18 red;k 18 -8 44 9 9 4 sun;b 0 -2 33 12 9 8 3 red;b 0 -2 43 12 9 3 2 tea;l -2 -3 40 -2 -3 57 1.7 slate;b 4 -3 55 7 2 4 1 gold;k 18 2 22 4 5 4 gold",
  "b 0 0 5 29 22 5 3 deep;b 0 0 12 26 20 4 3 slate;b 0 1 22 20 16 11 3 iv;b 0 14 20 8 5 10 2 plum;b 0 16 12 8 5 3 1 lil;k 18 -8 28 8 9 17 ash;t -18 -8 40 10 10 3 .91 plum;t 18 -8 40 10 10 3 .91 lil;b 0 -4 34 12 8 9 3 lil;b 0 -4 44 13 9 3 2 plum;l 2 -4 43 2 -4 58 1.7 deep;b 8 -4 56 7 2 4 1 sea;k 18 2 24 3 4 5 sky",
];

const fortCollapseDuration = 5;
const fortSinkDuration = 3.35;
const collapseProgress = (time, duration) => Math.min(1, Math.max(0, time / duration));
const collapseEase = t => t * t * (3 - 2 * t);

function createFortCollapse(art, team, seed) {
  const renderer = createCharacterSprites(art.camera.pitch);
  let defaultFort;
  let snapshot;
  let bounds;
  let colors;
  let cacheKey;
  const cut = document.createElement("canvas");
  const cutContext = cut.getContext("2d");

  function random() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  }

  const textures = ["113,88,65", "170,140,96", "225,193,139"].map(tone => {
    const texture = document.createElement("canvas");
    texture.width = texture.height = 64;
    const paint = texture.getContext("2d");
    const cloud = paint.createRadialGradient(32, 32, 0, 32, 32, 32);
    cloud.addColorStop(0, `rgba(${tone},1)`);
    cloud.addColorStop(.48, `rgba(${tone},.72)`);
    cloud.addColorStop(1, `rgba(${tone},0)`);
    paint.fillStyle = cloud;
    paint.fillRect(0, 0, 64, 64);
    return texture;
  });
  const dustCount = 150;
  const dust = Array.from({length: dustCount}, (_, i) => {
    const angle = random() * Math.PI * 2;
    const cos = Math.cos(angle), sin = Math.sin(angle);
    return {
      front: sin >= 0, x: cos * (14 + 32 * random()), y: 16 * sin,
      drift: cos * (19 + 45 * random()), lift: 28 + 65 * random(),
      size: 10 + 19 * random(), delay: i / dustCount * .85, life: 1.15 + .58 * random(),
      texture: textures[i % textures.length],
    };
  });
  const fragments = Array.from({length: 66}, (_, i) => {
    const angle = random() * Math.PI * 2;
    const cos = Math.cos(angle), sin = Math.sin(angle);
    const start = Math.floor(i / 11) * .5 + random() * .22;
    const reach = 19 + random() * 21, speed = 44 + random() * 104;
    return {
      start, front: sin >= 0, x: cos * reach, y: sin * reach * .38, vx: cos * speed, vy: sin * speed * .42,
      height: (12 + random() * 48) * (1 - start / fortSinkDuration),
      lift: 37 + random() * 98, size: 2 + random() ** 1.6 * 8, spin: (random() - .5) * 13, tint: random(),
    };
  });

  function capture(width, height, draw) {
    snapshot = document.createElement("canvas");
    snapshot.width = cut.width = width;
    snapshot.height = cut.height = height;
    const paint = snapshot.getContext("2d", {willReadFrequently: true});
    paint.imageSmoothingEnabled = false;
    draw(paint);
    const {data} = paint.getImageData(0, 0, width, height);
    let left = width, right = -1, top = height, bottom = -1;
    colors = [];
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        const i = (y * width + x) * 4;
        if (data[i + 3] < 200) continue;
        left = Math.min(left, x);
        right = Math.max(right, x);
        top = Math.min(top, y);
        bottom = Math.max(bottom, y);
        if ((x + y * 5) % 17 === 0 && Math.max(data[i], data[i + 1], data[i + 2]) > 90) {
          colors.push(`rgb(${data[i]},${data[i + 1]},${data[i + 2]})`);
        }
      }
    }
    bounds = {left, top, width: right - left + 1, height: bottom - top + 1, bottom};
    cutContext.imageSmoothingEnabled = false;
    cacheKey = undefined;
  }

  function drawDefaultCut(ctx, x, y, scale) {
    defaultFort ??= renderer.sculpt(battleFortRecipes[team]);
    const removed = Math.floor(ctx.fortCut.progress * defaultFort.count);
    ctx.fortCut.stamped = true;
    const canvas = document.createElement("canvas");
    renderer.drawStack(canvas, defaultFort, art.camera.heading + team * 180, {removeBottom: removed});
    ctx.drawImage(canvas, Math.round(x - defaultFort.frameHalf * scale), Math.round(y - defaultFort.floor * scale),
      Math.round(canvas.width * scale), Math.round(canvas.height * scale));
  }

  function drawDust(ctx, x, y, scale, time, front) {
    const fade = 1 - collapseEase(collapseProgress(time - fortSinkDuration, fortCollapseDuration - fortSinkDuration));
    if (!fade) return;
    ctx.save();
    ctx.imageSmoothingEnabled = true;
    for (const puff of dust) {
      if (puff.front !== front || time < puff.delay) continue;
      const age = ((time - puff.delay) % puff.life) / puff.life;
      ctx.globalAlpha = .90 * Math.min(1, age * 9) * (1 - age) ** 1.3 * fade;
      const radius = puff.size * (.52 + 1.36 * age) * scale;
      const px = x + (puff.x + puff.drift * age) * scale;
      const py = y + (puff.y - puff.lift * age) * scale;
      ctx.drawImage(puff.texture, px - radius, py - radius, radius * 2, radius * 2);
    }
    ctx.restore();
  }

  function drawFragments(ctx, x, y, scale, time, front) {
    for (const piece of fragments) {
      const age = time - piece.start;
      if (age < 0 || age >= 1.04 || piece.front !== front) continue;
      const height = piece.height + piece.lift * age - 180 * age ** 2;
      if (height < 0) continue;
      const size = piece.size * scale;
      ctx.save();
      ctx.translate(x + (piece.x + piece.vx * age) * scale, y + (piece.y + piece.vy * age - height) * scale);
      ctx.rotate(piece.spin * age);
      ctx.fillStyle = colors[Math.floor(piece.tint * colors.length)] ?? "#a9927d";
      ctx.fillRect(-size, -size * .64, size * 1.8, size * 1.48);
      ctx.fillStyle = "#291f3970";
      ctx.fillRect(size * .39, -size * .64, size * .41, size * 1.48);
      ctx.fillStyle = "#fff1ca60";
      ctx.fillRect(-size, -size * .64, size * 1.8, size * .36);
      ctx.restore();
    }
  }

  function draw(ctx, x, y, time, drawIntact, drawCut) {
    const {width, height} = ctx.canvas;
    if (!snapshot || snapshot.width !== width || snapshot.height !== height) capture(width, height, drawIntact);
    const scale = Math.max(.55, Math.min(1.6, bounds.width / 112));
    const centerX = bounds.width > 0 ? bounds.left + bounds.width / 2 : x;
    const groundY = bounds.height > 0 ? bounds.bottom - 12 * scale : y;
    const progress = collapseProgress(time, fortSinkDuration) ** 1.18;
    drawDust(ctx, centerX, groundY, scale, time, false);
    drawFragments(ctx, centerX, groundY, scale, time, false);
    if (!progress) drawIntact(ctx);
    else if (progress < 1 && bounds.height > 0) {
      const slices = Math.max(1, bounds.height);
      const removed = Math.floor(progress * slices);
      if (cacheKey !== removed) {
        cutContext.clearRect(0, 0, width, height);
        cutContext.fortCut = {progress: removed / slices, stamped: false};
        drawCut(cutContext);
        if (!cutContext.fortCut.stamped) {
          const {left, top, width: fortWidth, height: fortHeight} = bounds;
          const visible = fortHeight - removed;
          cutContext.clearRect(0, 0, width, height);
          cutContext.drawImage(snapshot, left, top, fortWidth, visible, left, top + removed, fortWidth, visible);
        }
        cacheKey = removed;
      }
      ctx.drawImage(cut, 0, 0);
    }
    drawDust(ctx, centerX, groundY, scale, time, true);
    drawFragments(ctx, centerX, groundY, scale, time, true);
  }

  return {draw, drawDefaultCut};
}
