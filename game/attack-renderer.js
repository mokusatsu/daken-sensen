"use strict";
function createAttackRenderer(renderer, pitch, { faceAtImpact = false } = {}) {
  const temp = spriteCanvas();
  // 空中でモデルの断面を回転。出力側から元のボクセルを参照し、回転時の穴を防ぐ。
  function tumble(sp, forward, roll) {
    const degrees = forward || roll;
    if (!(degrees % 360)) return { sprite: sp, offset: 0 };
    const lateral = !!roll;
    const a = (degrees * Math.PI) / 180,
      cos = Math.cos(a),
      sin = Math.sin(a);
    const top = sp.radii.findLastIndex((r) => r >= 0),
      mid = Math.round(top / 2);
    const across = lateral ? sp.halfWidth : sp.halfDepth;
    const r = Math.ceil(Math.hypot(across, mid + 1));
    const halfWidth = lateral ? r : sp.halfWidth,
      halfDepth = lateral ? sp.halfDepth : r;
    const width = 2 * halfWidth + 1,
      depth = 2 * halfDepth + 1,
      count = 2 * r + 1,
      area = width * depth;
    const data = new sp.data.constructor(area * count),
      radii = new Float32Array(count).fill(-1);
    let low = count;
    for (let z = 0; z < count; z++) {
      let max = -1;
      for (let h = -r; h <= r; h++) {
        const from = Math.round(h * cos - (z - r) * sin),
          layer = mid + Math.round(h * sin + (z - r) * cos);
        if (Math.abs(from) > across || layer < 0 || layer > top || sp.radii[layer] < 0) continue;
        const source = layer * sp.area + (lateral ? from + sp.halfWidth : (from + sp.halfDepth) * sp.width);
        const dest = z * area + (lateral ? h + halfWidth : (h + halfDepth) * width);
        const span = lateral ? halfDepth : halfWidth;
        for (let j = 0; j <= 2 * span; j++) {
          const color = sp.data[source + (lateral ? j * sp.width : j)];
          if (!color) continue;
          data[dest + (lateral ? j * width : j)] = color;
          max = Math.max(max, h * h + (j - span) ** 2);
        }
      }
      if (max >= 0) {
        low = Math.min(low, z);
        radii[z] = Math.sqrt(max) + 0.8;
      }
    }
    return {
      sprite: { ...sp, data, radii, count, width, depth, area, halfWidth, halfDepth, ...renderer.projection(radii) },
      offset: r - mid,
      low,
    };
  }
  function draw(ctx, sp, angle, x, y, depthOffset) {
    const depths = renderer.drawStack(temp, sp, angle, { depth: true });
    const tc = temp.getContext("2d", { willReadFrequently: true }),
      im = tc.getImageData(0, 0, temp.width, temp.height);
    // 影は地面にだけ描く。
    for (let i = 0; i < depths.length; i++) if (!Number.isFinite(depths[i])) im.data[i * 4 + 3] = 0;
    tc.putImageData(im, 0, 0);
    const left = Math.round(x - sp.frameHalf), top = Math.round(y - sp.floor);
    ctx.drawImage(temp, left, top);
    if (ctx.fortDepthCapture) ctx.canvas.fortDepthSource = {depth: depths, left, top,
      width: temp.width, height: temp.height, inverse: ctx.getTransform().inverse(), offset: depthOffset};
  }

  return function drawAttack(ctx, model, S, angle, x, y, key, time, timing, side = 1) {
    const rad = (angle * Math.PI) / 180;
    const [dx, dy, dz, spin, lean, bank, forward = 0, roll = 0] = AttackPoses.pose(
      key,
      time,
      timing.impactFrames,
      timing.frames,
      side,
      faceAtImpact,
    );
    ctx.save();
    const groundX = x + dx * Math.cos(rad) - dy * Math.sin(rad),
      groundY = y + pitch * (dx * Math.sin(rad) + dy * Math.cos(rad));
    ctx.fillStyle = "#192f3236";
    ctx.beginPath();
    ctx.ellipse(groundX, groundY, S ? 29 : 22, S ? 10 : 8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.imageSmoothingEnabled = false;
    const { sprite, offset, low = 0 } = tumble(model, forward, roll);
    const lift = Math.max(dz, offset - low);
    ctx.translate(groundX, groundY - lift);
    ctx.rotate(((bank * Math.cos(rad) - lean * Math.sin(rad)) * Math.PI) / 180);
    draw(ctx, sprite, angle + spin, 0, offset, (groundY - y) / pitch + pitch * (lift - offset));

    ctx.restore();
  };
}

// 図鑑と戦場は同じ打点で動かす。追加キャラの本編番号は原案の番号と異なる。
function attackTick(card, time) {
  const hits = card.impactFrames;
  return time <= hits[0] - 4.5 || time >= hits.at(-1) + 4 ? 0 : Math.floor(time * 6 + 1e-6);
}

function createAssignedAttacks(renderer, pitch, withDepth = false, options) {
  const draw = createAttackRenderer(renderer, pitch, options);
  const sprites = new Map(), frames = new Map();
  let pixels = 0;
  function spriteFor(unit, stage) {
    const id = unit.id * 4 + stage;
    if (!sprites.has(id)) {
      const model = stage === 3 ? chibaModel(unit, renderer)
        : evolvedModel(unit, stage, renderer.spriteFor(unit));
      if (sprites.size >= 32) sprites.delete(sprites.keys().next().value);
      sprites.set(id, renderer.spriteFor(model));
    }
    return sprites.get(id);
  }
  function paint(ctx, unit, stage, angle, x, y, time, timing) {
    const source = unit.sourceId ?? unit.id;
    const key = AttackAssignments[source][stage === 3 ? 1 : 0];
    draw(ctx, spriteFor(unit, stage), stage === 3, angle, x, y, key, time, timing,
      attackSide(source, stage, key, time, timing));
  }
  function renderFrame(card, stage, angle, tick) {
    const unit = CharacterCatalog.units[card.id - 1];
    const sp = spriteFor(unit, stage);
    const canvas = spriteCanvas();
    const x = sp.frameHalf + 45, y = sp.floor + 42;
    canvas.width = 2 * x + 1;
    canvas.height = y + Math.max(48, sp.frameHeight - sp.floor + 22);
    const ctx = canvas.getContext("2d");
    if (withDepth) ctx.fortDepthCapture = true;
    paint(ctx, unit, stage, angle, x, y, tick / 6, card);
    return [0, 0, canvas.width, canvas.height, x, y, canvas];
  }
  function frame(card, stage, angle, time) {
    const tick = attackTick(card, time);
    const id = [card.id, stage, angle, tick].join("/");
    if (frames.has(id)) return frames.get(id);
    const result = renderFrame(card, stage, angle, tick);
    // 画面を離れたら破棄。戦闘中も同じキャラの同じコマは部隊内で共有する。
    pixels += result[2] * result[3];
    while (pixels > 12000000 && frames.size) {
      const first = frames.keys().next().value;
      const [, , w, h] = frames.get(first);
      pixels -= w * h;
      frames.delete(first);
    }
    frames.set(id, result);
    return result;
  }
  return {paint, frame, renderFrame};
}
