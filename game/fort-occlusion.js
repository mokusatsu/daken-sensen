"use strict";

const fortStackDepthCache = new WeakMap();
function cacheFortStackDepth(sprite, angle, removed, canvas, depth, surface = false) {
  const frame = {angle, removed, depth, surface, width: canvas.width, height: canvas.height};
  fortStackDepthCache.set(sprite.data, frame);
  return frame;
}

// 拠点の断面とキャラクターの投影深度を、同じ画面座標で比較する。
function createFortOcclusion(art) {
  const pitch = art.camera.pitch;
  const renderer = createCharacterSprites(pitch);
  const forts = new Map(), layersByCanvas = new WeakMap();
  const frames = new Map(), models = new Map(), buffers = new Map();
  const reader = document.createElement("canvas");
  const read = reader.getContext("2d", {willReadFrequently: true});
  let framePixels = 0;
  let scene, inverseCamera, layers, actor;

  function begin(ctx, nextScene) {
    if (scene !== nextScene) {
      scene = nextScene;
      forts.clear();
    }
    inverseCamera = ctx.getTransform().inverse();
    layers = [];
  }

  function defaultGeometry(team, x, y, scale) {
    const sprite = renderer.spriteFor({recipe: battleFortRecipes[team]});
    return {sprite, angle: art.camera.heading + team * 180,
      left: Math.round(x - sprite.frameHalf * scale), top: Math.round(y - sprite.floor * scale),
      scaleX: Math.round((sprite.frameHalf * 2 + 1) * scale) / (sprite.frameHalf * 2 + 1),
      scaleY: Math.round(sprite.frameHeight * scale) / sprite.frameHeight};
  }

  function stackDepth(shape, removed) {
    const {sprite, angle} = shape;
    const surface = Boolean(shape.options?.surface);
    let cached = fortStackDepthCache.get(sprite.data);
    if (!cached || cached.angle !== angle || cached.removed !== removed || cached.surface !== surface ||
        cached.width !== sprite.frameHalf * 2 + 1 || cached.height !== sprite.frameHeight) {
      const canvas = document.createElement("canvas");
      const depth = renderer.drawStack(canvas, sprite, angle, {surface, depth: true, removeBottom: removed});
      cached = cacheFortStackDepth(sprite, angle, removed, canvas, depth, surface);
    }
    return cached;
  }

  function add(canvas, geometry, progress, anchorY, patches = []) {
    const removed = geometry.map(({sprite}) => Math.floor(sprite.count * progress));
    const key = geometry.length ? removed.join("/") : String(progress);
    let layer = layersByCanvas.get(canvas);
    if (layer?.key === key) {
      layers.push(layer);
      return;
    }
    const shapes = geometry.map((shape, i) => ({...shape, ...stackDepth(shape, removed[i])}));
    const rectangles = [...shapes.map(shape => ({left: shape.left, top: shape.top,
      width: Math.round(shape.width * shape.scaleX), height: Math.round(shape.height * shape.scaleY)})), ...patches];
    // 透明な余白を含む投影枠のうち、画面内にある範囲だけを処理する。
    const left = rectangles.length ? Math.max(0, Math.min(...rectangles.map(s => s.left))) : 0;
    const top = rectangles.length ? Math.max(0, Math.min(...rectangles.map(s => s.top))) : 0;
    const right = rectangles.length ? Math.min(scene.width, Math.max(...rectangles.map(s => s.left + s.width))) : scene.width;
    const bottom = rectangles.length ? Math.min(scene.height, Math.max(...rectangles.map(s => s.top + s.height))) : scene.height;
    const width = right - left, height = bottom - top;
    if (width <= 0 || height <= 0) return;
    const depths = new Float32Array(width * height).fill(-Infinity);
    for (const shape of shapes) {
      const w = Math.round(shape.width * shape.scaleX), h = Math.round(shape.height * shape.scaleY);
      const base = (shape.top + shape.sprite.floor * shape.scaleY - scene.middle) / pitch - pitch * shape.removed * shape.scaleY;
      for (let y = Math.max(top, shape.top); y < Math.min(bottom, shape.top + h); y++) {
        const sy = Math.floor((y - shape.top + .5) * shape.height / h);
        for (let x = Math.max(left, shape.left); x < Math.min(right, shape.left + w); x++) {
          const sx = Math.floor((x - shape.left + .5) * shape.width / w);
          const z = shape.depth[sy * shape.width + sx] * shape.scaleY + base;
          const i = (y - top) * width + x - left;
          if (z > depths[i]) depths[i] = z;
        }
      }
    }
    for (const patch of patches) {
      for (let y = Math.max(top, patch.top); y < Math.min(bottom, patch.top + patch.height); y++) {
        for (let x = Math.max(left, patch.left); x < Math.min(right, patch.left + patch.width); x++) {
          const z = patch.depth[(y - patch.top) * patch.width + x - patch.left];
          const i = (y - top) * width + x - left;
          if (z > depths[i]) depths[i] = z;
        }
      }
    }
    const pixels = canvas.getContext("2d").getImageData(left, top, width, height).data;
    const alpha = new Uint8Array(depths.length);
    const fallback = (anchorY - scene.middle) / pitch;
    for (let i = 0; i < depths.length; i++) {
      const opacity = pixels[i * 4 + 3];
      if (!opacity) depths[i] = -Infinity;
      else if (!Number.isFinite(depths[i]) && opacity >= 100) depths[i] = fallback;
      alpha[i] = opacity;
    }
    layer = {key, left, top, right, bottom, width, depth: depths, alpha};
    layersByCanvas.set(canvas, layer);
    layers.push(layer);
  }

  function drawFort(ctx, team, x, y, scale, regional, draw, time) {
    const tick = regional?.hasFortMotion ? Math.floor(time * 12) : -1;
    let entry = forts.get(team);
    if (!entry || entry.tick !== tick || entry.regional !== regional) {
      const canvas = document.createElement("canvas");
      canvas.width = scene.width;
      canvas.height = scene.height;
      const paint = canvas.getContext("2d", {willReadFrequently: true});
      paint.imageSmoothingEnabled = false;
      paint.fortGeometry = [];
      paint.fortDepthPatches = [];
      draw(paint);
      if (!regional) paint.fortGeometry.push(defaultGeometry(team, x, y, scale));
      entry = {canvas, geometry: paint.fortGeometry, patches: paint.fortDepthPatches, tick, regional};
      forts.set(team, entry);
    }
    add(entry.canvas, entry.geometry, 0, y, entry.patches);
    ctx.drawImage(entry.canvas, 0, 0);
  }

  function startActor(unit, pose, y, lift, scale) { actor = {unit, pose, y, lift, scale}; }
  function endActor() { actor = null; }

  function frameDepth(frame) {
    if (frame[6] instanceof HTMLCanvasElement) {
      const canvas = frame[6];
      if (canvas.fortDepth) return canvas.fortDepth;
      const source = canvas.fortDepthSource;
      if (!source) return null;
      // 攻撃の描画済み断面は、拠点に重なる最初のコマでだけ投影先に展開する。
      return projectAttackDepth(canvas,source);
    }
    const {unit: {card, team}, pose} = actor;
    const walk = pose.walk.indexOf(frame);
    if (frame !== pose.idle && walk < 0) return null;
    const stage = CharacterEvolution.stageAt(card.id, card.level);
    const key = `${card.id}/${stage}`;
    let model = models.get(key);
    if (!model) {
      const unit = CharacterCatalog.units[card.id - 1];
      model = {unit: evolvedModel(unit, stage, renderer.spriteFor(unit)), walk: []};
      if (models.size >= 10) models.delete(models.keys().next().value);
      models.set(key, model);
    }
    // 画枠はアトラスで確定済み。拠点と重なったコマだけ奥行き用の断面を作る。
    const sprite = walk < 0 ? (model.idle ??= renderer.bakeIdle(model.unit)[0])
      : (model.walk[walk] ??= renderer.bakeWalkFrame(model.unit, walk));
    const [, , w, h, frameHalf, floor] = frame;
    if (frameHalf * 2 + 1 !== w) return null;
    return renderer.drawStack(null, {...sprite, frameHalf, floor, frameHeight: h},
      (art.camera.heading + team * 180) % 360, {depth: true});
  }

  const unreadableSheets = new WeakSet();
  function framePixelsFor(frame, sheet) {
    if (unreadableSheets.has(sheet)) return null;
    let cached = frames.get(frame);
    if (!cached) {
      const [sx, sy, w, h] = frame;
      reader.width = w;
      reader.height = h;
      read.drawImage(sheet, sx, sy, w, h, 0, 0, w, h);
      let pixels;
      try {
        pixels = read.getImageData(0, 0, w, h);
      } catch (error) {
        // Some browsers isolate local sprite sheets even when opened from the same directory.
        if (error.name !== "SecurityError" || location.protocol !== "file:") throw error;
        unreadableSheets.add(sheet);
        return null;
      }
      cached = {rgba: new Uint32Array(pixels.data.buffer), depth: undefined};
      framePixels += w * h;
      while (framePixels > 1200000 && frames.size) {
        const old = frames.keys().next().value;
        framePixels -= old[2] * old[3];
        frames.delete(old);
      }
      frames.set(frame, cached);
    }
    return cached;
  }

  function bufferFor(w, h) {
    const key = `${w}/${h}`;
    let buffer = buffers.get(key);
    if (!buffer) {
      const canvas = document.createElement("canvas");
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext("2d", {willReadFrequently: true});
      const image = ctx.createImageData(w, h);
      buffer = {canvas, ctx, image, rgba: new Uint32Array(image.data.buffer)};
      if (buffers.size >= 32) buffers.delete(buffers.keys().next().value);
      buffers.set(key, buffer);
    }
    return buffer;
  }

  function drawGround(ctx, x, y, radius, draw) {
    const left = Math.floor(x - radius), top = Math.floor(y - radius);
    const size = radius * 2 + 1, right = left + size, bottom = top + size;
    const overlaps = layers.filter(layer => right > layer.left && left < layer.right && bottom > layer.top && top < layer.bottom);
    const obscured = overlaps.some(layer => {
      for (let py = Math.max(top, layer.top); py < Math.min(bottom, layer.bottom); py++) {
        const z = (py - scene.middle) / pitch;
        for (let px = Math.max(left, layer.left); px < Math.min(right, layer.right); px++) {
          if (z < layer.depth[(py - layer.top) * layer.width + px - layer.left]) return true;
        }
      }
      return false;
    });
    if (!obscured) return draw(ctx);
    const {canvas, ctx: paint} = bufferFor(size, size);
    paint.clearRect(0, 0, size, size);
    paint.save();
    paint.translate(-left, -top);
    draw(paint);
    paint.restore();
    const image = paint.getImageData(0, 0, size, size);
    for (const layer of overlaps) {
      for (let py = Math.max(top, layer.top); py < Math.min(bottom, layer.bottom); py++) {
        const z = (py - scene.middle) / pitch;
        for (let px = Math.max(left, layer.left); px < Math.min(right, layer.right); px++) {
          const i = (py - layer.top) * layer.width + px - layer.left;
          if (z >= layer.depth[i]) continue;
          const alpha = ((py - top) * size + px - left) * 4 + 3;
          image.data[alpha] *= 1 - layer.alpha[i] / 255;
        }
      }
    }
    paint.putImageData(image, 0, 0);
    ctx.drawImage(canvas, left, top);
  }

  function copyScaled(target, rgba, w, h, width, height) {
    for (let y = 0; y < height; y++) {
      const row = Math.floor((y + .5) * h / height) * w;
      for (let x = 0; x < width; x++) {
        target[y * width + x] = rgba[row + Math.floor((x + .5) * w / width)];
      }
    }
  }

  function maskAligned(frame, cached, left, top, width, height, overlaps, base) {
    const [, , w, h, , floor] = frame;
    const {rgba} = cached;
    // 重なる範囲を元画像で判定し、実際に隠れる画素があるときだけ拡大画像を作る。
    let buffer;
    for (const layer of overlaps) {
      const x0 = Math.max(left, layer.left), x1 = Math.min(left + width, layer.right);
      for (let y = Math.max(top, layer.top); y < Math.min(top + height, layer.bottom); y++) {
        const sy = Math.floor((y - top + .5) * h / height);
        let at = (y - top) * width + x0 - left, i = (y - layer.top) * layer.width + x0 - layer.left;
        const ground = (y - scene.middle) / pitch;
        for (let x = x0; x < x1; x++, at++, i++) {
          if (!layer.alpha[i]) continue;
          const src = sy * w + Math.floor((x - left + .5) * w / width);
          const opacity = rgba[src] >>> 24;
          if (!opacity) continue;
          if (cached.depth === undefined) cached.depth = frameDepth(frame);
          const local = cached.depth?.[src];
          const z = Number.isFinite(local) ? base + local * actor.scale : opacity < 100 ? ground :
            base + Math.fround(Math.max(0, floor - sy) * pitch) * actor.scale;
          if (z >= layer.depth[i]) continue;
          if (!buffer) {
            buffer = bufferFor(width, height);
            copyScaled(buffer.rgba, rgba, w, h, width, height);
          }
          const pixel = buffer.rgba[at];
          const alpha = Math.round((pixel >>> 24) * (1 - layer.alpha[i] / 255));
          buffer.rgba[at] = (pixel & 0xffffff) | (alpha << 24);
        }
      }
    }
    if (!buffer) return null;
    buffer.ctx.putImageData(buffer.image, 0, 0);
    return buffer.canvas;
  }

  function mask(ctx, frame, sheet, dx, dy, width, height) {
    if (!actor || !layers.length) return null;
    const {a, b, c, d, e, f} = inverseCamera.multiply(ctx.getTransform());
    const corners = [[dx, dy], [dx + width, dy], [dx, dy + height], [dx + width, dy + height]]
      .map(([x, y]) => [a * x + c * y + e, b * x + d * y + f]);
    const left = Math.min(...corners.map(p => p[0])), right = Math.max(...corners.map(p => p[0]));
    const top = Math.min(...corners.map(p => p[1])), bottom = Math.max(...corners.map(p => p[1]));
    const overlaps = layers.filter(layer => right > layer.left && left < layer.right && bottom > layer.top && top < layer.bottom);
    if (!overlaps.length) return null;
    const [, , w, h, , floor] = frame;
    const cached = framePixelsFor(frame, sheet);
    if (!cached) return null;
    const base = (actor.y - scene.middle) / pitch + pitch * actor.lift;
    if (Math.abs(a - 1) < 1e-6 && Math.abs(d - 1) < 1e-6 && Math.abs(b) < 1e-6 && Math.abs(c) < 1e-6) {
      return maskAligned(frame, cached, Math.floor(dx + e + .5), Math.floor(dy + f + .5), width, height, overlaps, base);
    }
    if (cached.depth === undefined) cached.depth = frameDepth(frame);
    const {rgba, depth} = cached;
    const buffer = bufferFor(width, height);
    let hidden = false;
    for (let y = 0; y < height; y++) {
      const sy = Math.floor((y + .5) * h / height);
      for (let x = 0; x < width; x++) {
        const sx = Math.floor((x + .5) * w / width), at = sy * w + sx;
        let pixel = rgba[at];
        if (pixel >>> 24) {
          const wx = Math.floor(a * (dx + x + .5) + c * (dy + y + .5) + e);
          const wy = Math.floor(b * (dx + x + .5) + d * (dy + y + .5) + f);
          const local = depth?.[at];
          const z = Number.isFinite(local) ? base + local * actor.scale :
            (pixel >>> 24) < 100 ? (wy - scene.middle) / pitch : base + Math.max(0, floor - sy) * actor.scale * pitch;
          for (const layer of overlaps) {
            if (wx < layer.left || wx >= layer.right || wy < layer.top || wy >= layer.bottom) continue;
            const i = (wy - layer.top) * layer.width + wx - layer.left;
            if (z >= layer.depth[i]) continue;
            const alpha = Math.round((pixel >>> 24) * (1 - layer.alpha[i] / 255));
            pixel = (pixel & 0xffffff) | (alpha << 24);
            hidden = true;
          }
        }
        buffer.rgba[y * width + x] = pixel;
      }
    }
    if (!hidden) return null;
    buffer.ctx.putImageData(buffer.image, 0, 0);
    return buffer.canvas;
  }

  return {begin, drawFort, add, startActor, endActor, mask, drawGround};
}

function projectAttackDepth(canvas, source) {
  const {width, height, depth, left, top, inverse, offset} = source;
  // Canvas と DOMMatrix の値は画素ループの外で読み取る。
  const {width: cols, height: rows} = canvas;
  const {a, b, c, d, e, f} = inverse;
  const result = new Float32Array(cols * rows).fill(-Infinity);
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      const sx = Math.floor(a * (x + .5) + c * (y + .5) + e - left);
      const sy = Math.floor(b * (x + .5) + d * (y + .5) + f - top);
      if (sx >= 0 && sx < width && sy >= 0 && sy < height) result[y * cols + x] = depth[sy * width + sx] + offset;
    }
  }
  return result;
}
