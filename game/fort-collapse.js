"use strict";

const battleFortRecipes = [
  "b 0 0 5 28 23 5 3 deep;b 0 0 12 26 20 4 3 slate;b 0 1 22 20 16 11 3 clay;b 0 14 19 8 5 10 2 ink;b 0 16 12 7 5 3 1 red;k 18 -8 29 8 9 18 red;k 18 -8 44 9 9 4 sun;b 0 -2 33 12 9 8 3 red;b 0 -2 43 12 9 3 2 tea;l -2 -3 40 -2 -3 57 1.7 slate;b 4 -3 55 7 2 4 1 gold;k 18 2 22 4 5 4 gold",
  "b 0 0 5 29 22 5 3 deep;b 0 0 12 26 20 4 3 slate;b 0 1 22 20 16 11 3 iv;b 0 14 20 8 5 10 2 plum;b 0 16 12 8 5 3 1 lil;k 18 -8 28 8 9 17 ash;t -18 -8 40 10 10 3 .91 plum;t 18 -8 40 10 10 3 .91 lil;b 0 -4 34 12 8 9 3 lil;b 0 -4 44 13 9 3 2 plum;l 2 -4 43 2 -4 58 1.7 deep;b 8 -4 56 7 2 4 1 sea;k 18 2 24 3 4 5 sky",
];

const fortCollapseDuration = 5;
const fortSinkDuration = 3.35;
const collapseProgress = (time, duration) => Math.min(1, Math.max(0, time / duration));
const collapseEase = t => t * t * (3 - 2 * t);

function fortParticleGeometry({sprite, angle, left, top, scaleX, scaleY}, pitch) {
  const {width, depth, area, data, count, radii, halfWidth, halfDepth, frameHalf, floor} = sprite;
  // 地面への投影を作り、外から到達できる空間との境界だけを煙の発生面にする。
  const stride = width + 2, rows = depth + 2;
  const cells = new Uint8Array(stride * rows);
  for (let z = 0; z < count; z++) {
    for (let y = 0; y < depth; y++) {
      for (let x = 0; x < width; x++) {
        if (data[z * area + y * width + x]) cells[(y + 1) * stride + x + 1] = 1;
      }
    }
  }
  const directions = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  const queue = new Int32Array(cells.length);
  let end = 1;
  cells[0] = 2;
  for (let i = 0; i < end; i++) {
    const p = queue[i], x = p % stride, y = Math.floor(p / stride);
    for (const [dx, dy] of directions) {
      const nx = x + dx, ny = y + dy;
      if (nx < 0 || nx >= stride || ny < 0 || ny >= rows) continue;
      const next = ny * stride + nx;
      if (cells[next]) continue;
      cells[next] = 2;
      queue[end++] = next;
    }
  }
  const yaw = angle * Math.PI / 180, cos = Math.cos(yaw), sin = Math.sin(yaw);
  function project(u, v) {
    return {x: left + (frameHalf + u * cos - v * sin) * scaleX,
      y: top + (floor + (u * sin + v * cos) * pitch) * scaleY};
  }
  const edges = [], interior = [];
  for (let y = 1; y <= depth; y++) {
    for (let x = 1; x <= width; x++) {
      const p = y * stride + x;
      if (cells[p] !== 2) interior.push(p);
      if (cells[p] !== 1) continue;
      for (const [dx, dy] of directions) {
        if (cells[p + dx + dy * stride] !== 2) continue;
        const u = x - 1 - halfWidth + dx * .5, v = y - 1 - halfDepth + dy * .5;
        const side = dx * cos - dy * sin, forward = dx * sin + dy * cos;
        edges.push({
          ...project(u, v),
          dx: side, dy: forward * pitch, front: forward >= 0,
          length: Math.hypot(forward * scaleX, side * pitch * scaleY),
        });
      }
    }
  }
  function interiorPoint(index) {
    const p = interior[index];
    return project(p % stride - 1 - halfWidth, Math.floor(p / stride) - 1 - halfDepth);
  }
  const surfaceLayers = new Map();
  function fragmentOrigin(progress, random) {
    const removed = Math.min(count - 1, Math.floor(progress * count));
    let z = removed + Math.floor(random() * (count - removed));
    while (radii[z] < 0) z++;
    if (!surfaceLayers.has(z)) {
      const points = [];
      const offset = z * area;
      for (let y = 0; y < depth; y++) {
        for (let x = 0; x < width; x++) {
          const p = offset + y * width + x;
          if (!data[p]) continue;
          // 側面の露出したボクセルと屋上・庇の上面から破片を発生させる。
          if (x === 0 || x === width - 1 || y === 0 || y === depth - 1 || !data[p - 1] ||
              !data[p + 1] || !data[p - width] || !data[p + width] || z === count - 1 || !data[p + area]) points.push(p - offset);
        }
      }
      surfaceLayers.set(z, points);
    }
    const points = surfaceLayers.get(z);
    const p = points[Math.floor(random() * points.length)];
    const u = p % width - halfWidth, v = Math.floor(p / width) - halfDepth;
    const bearing = Math.atan2(v, u) + (random() - .5) * 1.2;
    const side = Math.cos(bearing + yaw), forward = Math.sin(bearing + yaw);
    return {...project(u, v), height: (z - removed) * scaleY,
      dx: side, dy: forward * pitch, front: forward >= 0};
  }
  return {edges, count, interiorCount: interior.length, interiorArea: interior.length * scaleX * scaleY * pitch,
    interiorPoint, fragmentOrigin};
}

function createFortCollapse(art, team, seed) {
  const renderer = createCharacterSprites(art.camera.pitch);
  const initialSeed = seed;
  let defaultFort;
  let snapshot;
  let bounds;
  let colors;
  let dust;
  let fragments;
  let cacheKey;
  const cut = document.createElement("canvas");
  const cutContext = cut.getContext("2d", {willReadFrequently: true});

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
  function dustFor(shapes, edges, centerX, groundY, scale) {
    const perimeter = edges.reduce((total, edge) => total + edge.length, 0);
    const dustCount = edges.length ? Math.max(100, Math.min(420, Math.round(perimeter * .5))) : 150;
    let edgeIndex = 0, distance = edges[0]?.length ?? 0;
    const outer = Array.from({length: dustCount}, (_, i) => {
      let edge;
      if (edges.length) {
        const target = perimeter * (i + random()) / dustCount;
        while (distance < target && edgeIndex < edges.length - 1) distance += edges[++edgeIndex].length;
        edge = edges[edgeIndex];
      } else {
        const angle = random() * Math.PI * 2, dx = Math.cos(angle), dy = Math.sin(angle);
        edge = {x: centerX + dx * (14 + 32 * random()) * scale,
          y: groundY + dy * 16 * scale, dx, dy: dy * .44, front: dy >= 0};
      }
      const drift = (15 + 30 * random()) * scale;
      const outset = (1 + 5 * random()) * scale;
      return {front: edge.front, x: edge.x + edge.dx * outset, y: edge.y + edge.dy * outset,
        dx: edge.dx * drift, dy: edge.dy * drift, lift: (23 + 53 * random()) * scale,
        size: (9 + 18 * random()) * scale, delay: random() * .85, life: 1.15 + .58 * random(),
        texture: textures[i % textures.length]};
    });
    const inner = shapes.flatMap(shape => {
      if (!shape.interiorCount) return [];
      // 残り3断面に入った時点から、中庭も含む建物の内側に土煙を広げる。
      const fillStart = fortSinkDuration * (Math.max(0, shape.count - 3) / shape.count) ** (1 / 1.18);
      const count = Math.max(24, Math.min(260, Math.round(shape.interiorArea / 150)));
      return Array.from({length: count}, (_, i) => {
        const point = shape.interiorPoint(Math.floor(shape.interiorCount * (i + random()) / count));
        const angle = random() * Math.PI * 2, drift = (5 + 14 * random()) * scale;
        return {...point, front: true, dx: Math.cos(angle) * drift, dy: Math.sin(angle) * drift * .44,
          lift: (12 + 34 * random()) * scale, size: (14 + 19 * random()) * scale,
          delay: fillStart + random() * .12, life: 1.1 + .45 * random(), texture: textures[i % textures.length]};
      });
    });
    return [...outer, ...inner];
  }
  function fragmentsFor(shapes, centerX, groundY, scale) {
    const weights = shapes.map(shape => shape.edges.reduce((total, edge) => total + edge.length, 0));
    const perimeter = weights.reduce((total, weight) => total + weight, 0);
    const perWave = Math.max(11, Math.min(36, Math.ceil(perimeter / 35)));
    return Array.from({length: perWave * 6}, (_, i) => {
      const start = Math.floor(i / perWave) * .54 + random() * .22;
      let origin;
      if (shapes.length && perimeter > 0) {
        let target = perimeter * random();
        const index = weights.findIndex(weight => (target -= weight) <= 0);
        origin = shapes[index].fragmentOrigin(collapseProgress(start, fortSinkDuration) ** 1.18, random);
      } else {
        const angle = random() * Math.PI * 2, dx = Math.cos(angle), dy = Math.sin(angle);
        const reach = (19 + random() * 21) * scale;
        origin = {x: centerX + dx * reach, y: groundY + dy * reach * .38, dx, dy: dy * .42,
          front: dy >= 0, height: (12 + random() * 48) * (1 - start / fortSinkDuration) * scale};
      }
      const speed = (44 + random() * 104) * scale;
      return { ...origin, start, vx: origin.dx * speed, vy: origin.dy * speed,
        lift: (37 + random() * 98) * scale, size: (2 + random() ** 1.6 * 8) * scale,
        spin: (random() - .5) * 13, tint: random()};
    });
  }

  function capture(width, height, draw, x, y, defaultScale) {
    snapshot = document.createElement("canvas");
    snapshot.width = cut.width = width;
    snapshot.height = cut.height = height;
    const paint = snapshot.getContext("2d", {willReadFrequently: true});
    paint.imageSmoothingEnabled = false;
    paint.fortGeometry = [];
    paint.fortDepthPatches = [];
    draw(paint);
    if (defaultScale !== undefined) {
      defaultFort ??= renderer.sculpt(battleFortRecipes[team]);
      paint.fortGeometry.push({sprite: defaultFort, angle: art.camera.heading + team * 180,
        left: Math.round(x - defaultFort.frameHalf * defaultScale),
        top: Math.round(y - defaultFort.floor * defaultScale), scaleX: defaultScale, scaleY: defaultScale});
    }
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
    const scale = Math.max(.55, Math.min(1.6, bounds.width / 112));
    const shapes = paint.fortGeometry.map(shape => fortParticleGeometry(shape, art.camera.pitch));
    const edges = shapes.flatMap(shape => shape.edges);
    seed = initialSeed;
    const centerX = bounds.width > 0 ? left + bounds.width / 2 : x;
    const groundY = bounds.height > 0 ? bottom - 12 * scale : y;
    dust = dustFor(shapes, edges, centerX, groundY, scale);
    fragments = fragmentsFor(shapes, centerX, groundY, scale);
    cutContext.imageSmoothingEnabled = false;
    cacheKey = undefined;
  }

  function drawDefaultCut(ctx, x, y, scale) {
    defaultFort ??= renderer.sculpt(battleFortRecipes[team]);
    const removed = Math.floor(ctx.fortCut.progress * defaultFort.count);
    ctx.fortCut.stamped = true;
    const canvas = document.createElement("canvas");
    const angle = art.camera.heading + team * 180;
    const withDepth = typeof cacheFortStackDepth === "function";
    const depth = renderer.drawStack(canvas, defaultFort, angle, {depth: withDepth, removeBottom: removed});
    if (withDepth) cacheFortStackDepth(defaultFort, angle, removed, canvas, depth);
    ctx.drawImage(canvas, Math.round(x - defaultFort.frameHalf * scale), Math.round(y - defaultFort.floor * scale),
      Math.round(canvas.width * scale), Math.round(canvas.height * scale));
  }

  function drawDust(ctx, time, front) {
    const fade = 1 - collapseEase(collapseProgress(time - fortSinkDuration, fortCollapseDuration - fortSinkDuration));
    if (!fade) return;
    ctx.save();
    ctx.imageSmoothingEnabled = true;
    for (const puff of dust) {
      if (puff.front !== front || time < puff.delay) continue;
      const age = ((time - puff.delay) % puff.life) / puff.life;
      ctx.globalAlpha = .90 * Math.min(1, age * 9) * (1 - age) ** 1.3 * fade;
      const radius = puff.size * (.52 + 1.36 * age);
      const px = puff.x + puff.dx * age;
      const py = puff.y + (puff.dy - puff.lift) * age;
      ctx.drawImage(puff.texture, px - radius, py - radius, radius * 2, radius * 2);
    }
    ctx.restore();
  }

  function drawFragments(ctx, scale, time, front) {
    for (const piece of fragments) {
      const age = time - piece.start;
      if (age < 0 || age >= 1.04 || piece.front !== front) continue;
      const height = piece.height + piece.lift * age - 180 * scale * age ** 2;
      if (height < 0) continue;
      const size = piece.size;
      ctx.save();
      ctx.translate(piece.x + piece.vx * age, piece.y + piece.vy * age - height);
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

  function draw(ctx, x, y, time, drawIntact, drawCut, defaultScale, onFortFrame) {
    const {width, height} = ctx.canvas;
    if (!snapshot || snapshot.width !== width || snapshot.height !== height) capture(width, height, drawIntact, x, y, defaultScale);
    const scale = Math.max(.55, Math.min(1.6, bounds.width / 112));
    const progress = collapseProgress(time, fortSinkDuration) ** 1.18;
    drawDust(ctx, time, false);
    drawFragments(ctx, scale, time, false);
    if (!progress) {
      drawIntact(ctx);
      const paint = snapshot.getContext("2d");
      onFortFrame?.(snapshot, paint.fortGeometry, 0, y, paint.fortDepthPatches);
    }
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
      onFortFrame?.(cut, snapshot.getContext("2d").fortGeometry, removed / slices, y);
    }
    drawDust(ctx, time, true);
    drawFragments(ctx, scale, time, true);
  }

  return {draw, drawDefaultCut};
}
