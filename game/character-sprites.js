"use strict";

function spriteCanvas() {
  return typeof document === "undefined" ? new OffscreenCanvas(1,1) : document.createElement("canvas");
}

function createCharacterSprites(pitch = .65) {
  const pigment = {
    iv: ["#baa9bb", "#f1e6d8", "#fff8e8"],
    ash: ["#938caa", "#cdc6d5", "#ece6eb"],
    ink: ["#231c35", "#342940", "#4e3950"],
    red: ["#a64452", "#db6357", "#ff9c7c"],
    sun: ["#c77935", "#f4ad43", "#ffdc86"],
    apr: ["#bb6f60", "#f2a083", "#ffccab"],
    tea: ["#7c4f45", "#b97853", "#dfa977"],
    pink: ["#ae557d", "#e684af", "#ffc0ce"],
    sea: ["#287480", "#3faca8", "#8cdbbf"],
    sky: ["#3b69a2", "#65a9d4", "#a5d9ed"],
    ice: ["#6898ba", "#a8d4e7", "#ddf4f2"],
    lil: ["#7361a8", "#a88ad5", "#d9b9ed"],
    plum: ["#524273", "#7d5b9e", "#aa8bc7"],
    moss: ["#4c5c46", "#698b59", "#a6b77d"],
    lime: ["#7f8b45", "#b9c65c", "#e1e99b"],
    wood: ["#6f4850", "#a36c56", "#d6a276"],
    clay: ["#995741", "#cf8662", "#efb387"],
    slate: ["#4f4a65", "#74758f", "#a2a6bb"],
    deep: ["#30273c", "#49435c", "#686282"],
    steel: ["#62738a", "#a0b4bf", "#d0dddc"],
    foam: ["#9ab6bc", "#d9eee0", "#f6f8df"],
    gold: ["#b28a45", "#e5bd57", "#ffeba0"],
    gum: ["#995a84", "#cb90ad", "#f1c4d9"],
    berry: ["#813857", "#b55274", "#e4819a"],
    tan: ["#996d64", "#ca9e7c", "#efd2a7"],
    glass: ["#80c4e8", "#a4e1fa", "#c5f2ff"],
    charcoal: ["#211e1c", "#393532", "#61584d"],
    umber: ["#36271e", "#594130", "#896447"],
    redTile: ["#703a32", "#a35340", "#c8775a"],
    cobalt: ["#143869", "#23518f", "#3879b5"],
    sandstoneGray: ["#575451", "#88857f", "#b7b4ac"],
    stoneShade: ["#363737", "#565855", "#83837a"],
    bronze: ["#262829", "#44433e", "#726957"],
    patina: ["#2c3936", "#465751", "#7a8676"],
    deepTeal: ["#1c3437", "#305351", "#527674"],
  };

  function rgba(hex, alpha = 255) {
    const rgb = Number.parseInt(hex.slice(1), 16);
    return ((rgb >> 16) | (rgb & 65280) | ((rgb & 255) << 16) | (alpha << 24)) >>> 0;
  }

  const materialNames = ["void", ...Object.keys(pigment)];
  const materials = Object.fromEntries(materialNames.map((name, index) => [name, index]));
  const pixelColors = [0, ...Object.values(pigment).flatMap(ramp => ramp.map(color => rgba(color)))];
  const pixelColor = (material, tone) => (material - 1) * 3 + tone + 1;
  const glassStart = pixelColor(materials.glass, 0);
  const glassColors = pigment.glass.map(hex => rgba(hex, 76));
  const outerInk = rgba("#282137");
  const shadowInk = rgba("#4a3c66", 42);


  function projection(radii) {
    let top = Infinity;
    let bottom = 5;
    let orbit = 0;
    for (let z = 0; z < radii.length; z++) {
      const radius = radii[z];
      if (radius < 0) continue;
      orbit = Math.max(orbit, radius);
      top = Math.min(top, -z - radius * pitch);
      bottom = Math.max(bottom, -z + radius * pitch);
    }
    return {
      frameHalf: Math.ceil(orbit) + 2,
      floor: Math.ceil(-top) + 2,
      frameHeight: Math.ceil(bottom) + Math.ceil(-top) + 7,
    };
  }

  function sculpt(recipe, scale = 1, stretchX = 1, bounds) {
    if (!Number.isFinite(scale) || scale <= 0) throw new RangeError("断面モデルの縮尺が不正です");
    if (!Number.isFinite(stretchX) || stretchX <= 0) throw new RangeError("断面モデルの横方向の倍率が不正です");
    const coarse = scale < 1;
    const faceScaleX = scale * stretchX;
    const voxelAxis = bounds?.radius ?? 36;
    const voxelLevels = bounds?.height ?? 64;
    const voxelSize = voxelAxis*2+1, voxelPlane=voxelSize*voxelSize;
    const voxelIndex = (x,y,z) => z*voxelPlane+(y+voxelAxis)*voxelSize+x+voxelAxis;
    const volume = new Uint8Array(voxelPlane * voxelLevels);
    let levels = 0;
    let halfWidth = 0;
    let halfDepth = 0;

    function paint(x, y, z, rx, ry, rz, material, inside, snapX = false) {
      const centerX = snapX ? Math.round(x * stretchX) : x * stretchX;
      const radiusX = rx * stretchX;
      const x0 = Math.max(-voxelAxis + 1, Math.ceil(centerX - radiusX));
      const x1 = Math.min(voxelAxis - 1, Math.floor(centerX + radiusX));
      const y0 = Math.max(-voxelAxis + 1, Math.ceil(y - ry));
      const y1 = Math.min(voxelAxis - 1, Math.floor(y + ry));
      const z0 = Math.max(0, Math.ceil(z - rz));
      const z1 = Math.min(voxelLevels - 2, Math.floor(z + rz));
      // 枠外の部品で描画範囲を広げると、断面を切り出す際に隣の行や高さを読み込んでしまう。
      if (x0 > x1 || y0 > y1 || z0 > z1) return;
      for (let height = z0; height <= z1; height++) {
        for (let row = y0; row <= y1; row++) {
          let index = voxelIndex(x0, row, height);
          for (let column = x0; column <= x1; column++, index++) {
            if (inside((column - centerX) / stretchX, row - y, height - z)) {
              volume[index] = material;
            }
          }
        }
      }
      if (material) {
        levels = Math.max(levels, z1 + 1);
        halfWidth = Math.max(halfWidth, Math.abs(x0), Math.abs(x1));
        halfDepth = Math.max(halfDepth, Math.abs(y0), Math.abs(y1));
      }
    }

    function oval(x, y, z, rx, ry, rz, material) {
      paint(x, y, z, rx, ry, rz, material, (dx, dy, dz) => (dx / rx) ** 2 + (dy / ry) ** 2 + (dz / rz) ** 2 <= 1);
    }

    function box(x, y, z, rx, ry, rz, round, material) {
      // 1ボクセルより薄い板を最寄りの断面に置く。
      const keepThinLayers = coarse && material && Math.max(rx, ry, rz) >= 1;
      if (keepThinLayers) {
        if (ry < .5) y = Math.round(y);
        if (rz < .5) z = Math.round(z);
      }
      paint(x, y, z, rx, ry, rz, material, (dx, dy, dz) => {
        const ex = Math.max(0, Math.abs(dx) - rx + round);
        const ey = Math.max(0, Math.abs(dy) - ry + round);
        const ez = Math.max(0, Math.abs(dz) - rz + round);
        return ex * ex + ey * ey + ez * ez <= round * round;
      }, keepThinLayers && rx * stretchX < .5);
    }

    function taper(x, y, base, height, lower, upper, depth, material) {
      const radius = Math.max(lower, upper);
      paint(x, y, base, radius, radius * depth, height, material, (dx, dy, dz) => {
        if (dz < 0) return false;
        const rim = lower + (upper - lower) * dz / height;
        return dx * dx + (dy / depth) ** 2 <= rim * rim;
      });
    }

    function rod(x, y, z, ex, ey, ez, radius, material) {
      if (coarse && material) radius = Math.max(radius, Math.SQRT1_2);
      const vx = ex - x;
      const vy = ey - y;
      const vz = ez - z;
      const lengthSquared = vx * vx + vy * vy + vz * vz || 1;
      paint((x + ex) / 2, (y + ey) / 2, (z + ez) / 2,
        Math.abs(vx) / 2 + radius, Math.abs(vy) / 2 + radius, Math.abs(vz) / 2 + radius,
        material, (dx, dy, dz) => {
          const ratio = Math.max(-.5, Math.min(.5, (dx * vx + dy * vy + dz * vz) / lengthSquared));
          return (dx - vx * ratio) ** 2 + (dy - vy * ratio) ** 2 + (dz - vz * ratio) ** 2 <= radius * radius;
        });
    }

    function hoop(x, y, z, radius, tube, plane, material) {
      if (coarse && material) tube = Math.max(tube, Math.SQRT1_2);
      const span = radius + tube;
      paint(x, y, z, plane === "x" ? tube : span, plane === "y" ? tube : span, plane === "z" ? tube : span,
        material, (dx, dy, dz) => {
          const ring = plane === "x" ? Math.hypot(dy, dz) :
            plane === "y" ? Math.hypot(dx, dz) : Math.hypot(dx, dy);
          const offset = plane === "x" ? dx : plane === "y" ? dy : dz;
          return (ring - radius) ** 2 + offset * offset <= tube * tube;
        });
    }

    function jewel(x, y, z, rx, ry, rz, material) {
      paint(x, y, z, rx, ry, rz, material, (dx, dy, dz) =>
        Math.abs(dx / rx) + Math.abs(dy / ry) + Math.abs(dz / rz) <= 1);
    }

    function face(x, z, gap, expression) {
      const dark = materials.ink;
      function mark(cx, cz, rx, rz, color) {
        cx *= faceScaleX;
        cz *= scale;
        rx *= faceScaleX;
        rz *= scale;
        const x0 = Math.max(-halfWidth, Math.ceil(cx - rx));
        const x1 = Math.min(halfWidth, Math.floor(cx + rx));
        for (let height = Math.max(0, Math.ceil(cz - rz)); height <= Math.floor(cz + rz); height++) {
          for (let column = x0; column <= x1; column++) {
            if (((column - cx) / rx) ** 2 + ((height - cz) / rz) ** 2 > 1) continue;
            for (let row = halfDepth; row >= -halfDepth; row--) {
              const index = voxelIndex(column, row, height);
              if (!volume[index]) continue;
              volume[index] = color;
              if (volume[index - voxelSize]) volume[index - voxelSize] = color;
              break;
            }
          }
        }
      }
      for (const side of [-1, 1]) {
        const eye = x + side * gap;
        if (expression === "fierce") {
          mark(eye, z + 1, 2.6, 1.4, dark);
          mark(eye - side, z + 2, 1.6, 1, dark);
          mark(eye + side, z + 3, 2.1, 1.1, dark);
          mark(eye + side * 2, z + 4, 1.5, 1, dark);
        } else if (expression === "doze" || (expression === "wink" && side > 0)) {
          mark(eye, z + 2, 2, .7, dark);
        } else {
          mark(eye, z + 2, 1.35, expression === "wow" ? 2.6 : 2, dark);
        }
        if (expression === "stern") mark(eye - side, z + 4, 1.65, .7, dark);
        if (!["stern", "low", "fierce"].includes(expression)) mark(eye + 2 * side, z - 1, 1.45, .67, materials.apr);
      }
      if (expression === "grin") {
        mark(x, z - 3, 3, 1.25, dark);
        mark(x, z - 4, 1.65, .65, materials.pink);
      } else if (expression === "wow") {
        mark(x, z - 3, 1.6, 1.8, dark);
      } else if (expression === "fierce") {
        mark(x, z - 3, 2.8, .9, dark);
        mark(x - 2, z - 4, 1.3, .8, dark);
      } else if (expression === "low") {
        mark(x, z - 3, 2.2, .65, dark);
      } else {
        mark(x, z - 3, 1.55, .72, dark);
      }
    }

    // b = 角丸箱、e = 楕円体、t = 円錐台、l = 棒、r = 輪、v = 菱形。
    // k と a は左右対称の楕円体と棒、f は正面の表情。座標は x、奥行き、地面からの高さ。
    for (const shape of recipe.split(";")) {
      const [op, ...tokens] = shape.trim().split(/\s+/);
      const style = tokens.pop();
      if (op === "f") {
        face(...tokens.map(Number), style);
        continue;
      }
      const material = materials[style];
      if (material === undefined) throw new Error("断面モデルの色が不明です " + style);
      const plane = op === "r" ? tokens.pop() : null;
      // 円錐台の奥行きは比率で指定する。
      const args = tokens.map((token, i) => Number(token) * (op === "t" && i === 6 ? 1 : scale));
      switch (op) {
        case "e": oval(...args, material); break;
        case "b": box(...args, material); break;
        case "t": taper(...args, material); break;
        case "l": rod(...args, material); break;
        case "r": hoop(...args, plane, material); break;
        case "v": jewel(...args, material); break;
        case "k": {
          const [x, ...rest] = args;
          oval(-x, ...rest, material);
          oval(x, ...rest, material);
          break;
        }
        case "a": {
          const [x, y, z, ex, ey, ez, radius] = args;
          rod(-x, y, z, -ex, ey, ez, radius, material);
          rod(x, y, z, ex, ey, ez, radius, material);
          break;
        }
        default: throw new Error("断面モデルの形が不明です " + op);
      }
    }

    // 回転軸が常に中央になるよう、前後左右の余白を対称に取る。
    const width = 2 * halfWidth + 1;
    const depth = 2 * halfDepth + 1;
    const area = width * depth;
    const data = new Uint8Array(area * levels);
    const radii = new Float32Array(levels);
    let prow = 0;
    let count = 0;
    for (let z = 0; z < levels; z++) {
      let radiusSquared = -1;
      for (let y = -halfDepth; y <= halfDepth; y++) {
        for (let x = -halfWidth; x <= halfWidth; x++) {
          const voxel = voxelIndex(x, y, z);
          const material = volume[voxel];
          if (!material) continue;
          const light = (!volume[voxel - 1] ? 3 : 0) - (!volume[voxel + 1] ? 3 : 0)
            + (!volume[voxel + voxelSize] ? 2 : 0) - (!volume[voxel - voxelSize] ? 2 : 0)
            + (!volume[voxel + voxelPlane] ? 5 : 0) - (z > 0 && !volume[voxel - voxelPlane] ? 4 : 0);
          data[z * area + (y + halfDepth) * width + x + halfWidth] = pixelColor(material, light >= 4 ? 2 : light < 0 ? 0 : 1);
          radiusSquared = Math.max(radiusSquared, x * x + y * y);
          if (z >= 6) prow = Math.max(prow, y);
          count = z + 1;
        }
      }
      if (radiusSquared < 0) {
        radii[z] = -1;
        continue;
      }
      radii[z] = Math.sqrt(radiusSquared) + .8;
    }
    if (!count) throw new Error("空のスプライトです");
    return {
      width, depth, area, halfWidth, halfDepth, data, radii, count, prow, scale, ...projection(radii),
      hasGlass: recipe.includes(" glass"),
    };
  }

  const spriteCache = new Map();
  function spriteFor(unit) {
    const key = unit.voxelBounds ? unit.voxelBounds.radius+"/"+unit.voxelBounds.height+"/"+unit.recipe : unit.recipe;
    if (!spriteCache.has(key)) {
      // 一覧で描画済みのスプライトはCanvasに残るので、断面キャッシュは直近の分だけ使う。
      if (spriteCache.size >= 36) spriteCache.delete(spriteCache.keys().next().value);
      spriteCache.set(key, sculpt(unit.recipe,1,1,unit.voxelBounds));
    }
    return spriteCache.get(key);
  }

  // 全断面で向きと回転軸が共通なので、逆回転した参照先を1コマにつき一度だけ求める。
  function sliceLookup(sprite, first, cos, sin) {
    const {width, halfWidth, halfDepth, radii, count} = sprite;
    let radius = 0;
    for (let z = first; z < count; z++) radius = Math.max(radius, radii[z]);
    const reach = Math.ceil(radius), rise = Math.ceil(radius * pitch);
    const stride = reach * 2 + 1;
    const indices = new Int32Array(stride * (rise * 2 + 1));
    let at = 0;
    for (let dy = -rise; dy <= rise; dy++) {
      const flatY = dy / pitch;
      const yToX = flatY * sin, yToY = flatY * cos;
      for (let sx = -reach; sx <= reach; sx++) {
        const x = Math.round(sx * cos + yToX);
        const y = Math.round(yToY - sx * sin);
        indices[at++] = Math.abs(x) > halfWidth || Math.abs(y) > halfDepth ? -1 :
          (y + halfDepth) * width + x + halfWidth;
      }
    }
    return {indices, stride, origin: rise * stride + reach};
  }

  function drawStack(canvas, sprite, angle, {depth = false, surface = false, shadow = true, removeBottom = 0} = {}) {
    const {width, area, halfWidth, halfDepth, data, radii, count, frameHalf, frameHeight, floor, scale = 1} = sprite;
    const coarse = scale < 1;
    const colors = sprite.pixelColors ?? pixelColors;
    const frameWidth = frameHalf * 2 + 1;
    const size = frameWidth * frameHeight;
    // アトラスに絵がある場合は、輪郭を含む奥行きだけを求める。
    let ctx, image, output;
    if (canvas) {
      if (canvas.width !== frameWidth) canvas.width = frameWidth;
      if (canvas.height !== frameHeight) canvas.height = frameHeight;
      ctx = canvas.getContext("2d");
      image = ctx.createImageData(frameWidth, frameHeight);
      output = new Uint32Array(image.data.buffer);
    }
    const silhouette = new Uint32Array(size);
    // ガラスは奥の物を隠さず、空いた画素にだけ一度重ねる。断面数による濃さの変化を防ぐ。
    const glass = sprite.hasGlass ? new Uint32Array(size) : null;
    const glassDepth = glass && depth ? new Float32Array(size).fill(-Infinity) : null;
    const depths = depth || coarse ? new Float32Array(size).fill(-Infinity) : undefined;
    const radians = angle * Math.PI / 180;
    const cos = Math.cos(radians);
    const sin = Math.sin(radians);
    const lookup = coarse ? null : sliceLookup(sprite, removeBottom, cos, sin);

    for (let z = removeBottom; z < count; z++) {
      const radius = radii[z];
      if (radius < 0) continue;
      const center = floor - (z - removeBottom);
      if (coarse) {
        // 小型モデルの棒や輪は、各ボクセルを直接投影して輪郭をつなぐ。
        for (let y = -halfDepth; y <= halfDepth; y++) {
          for (let x = -halfWidth; x <= halfWidth; x++) {
            const color = data[z * area + (y + halfDepth) * width + x + halfWidth];
            if (!color) continue;
            const flatY = x * sin + y * cos;
            const sx = frameHalf + Math.round(x * cos - y * sin);
            const sy = center + Math.round(flatY * pitch);
            const i = sy * frameWidth + sx;
            if (glass && glassColors[color - glassStart]) {
              glass[i] = glassColors[color - glassStart];
              if (glassDepth) glassDepth[i] = Math.max(glassDepth[i], flatY + pitch * z);
              continue;
            }
            const viewDepth = flatY + pitch * z;
            if (viewDepth <= depths[i]) continue;
            silhouette[i] = colors[color];
            depths[i] = viewDepth;
          }
        }
        continue;
      }
      // 表示先のピクセルを逆回転して最近傍の色を拾う。
      const reach = Math.ceil(radius);
      const rise = Math.ceil(radius * pitch);
      for (let sy = center - rise; sy <= center + rise; sy++) {
        if (sy < 1 || sy >= frameHeight - 1) continue;
        const flatY = (sy - center) / pitch;
        // 原点に対する視線方向の座標。値が大きいほど手前にある。
        const viewDepth = flatY + pitch * z;
        const row = lookup.origin + (sy - center) * lookup.stride;
        for (let sx = -reach; sx <= reach; sx++) {
          const index = lookup.indices[row + sx];
          if (index < 0) continue;
          const color = data[z * area + index];
          if (!color) continue;
          const i = sy * frameWidth + frameHalf + sx;
          if (glass && glassColors[color - glassStart]) {
            glass[i] = glassColors[color - glassStart];
            if (glassDepth) glassDepth[i] = viewDepth;
            continue;
          }
          silhouette[i] = colors[color];
          if (depths) depths[i] = viewDepth;
        }
      }
    }

    if (glass) {
      for (let i = 0; i < glass.length; i++) {
        if (!glass[i] || silhouette[i]) continue;
        silhouette[i] = glass[i];
        if (glassDepth) depths[i] = glassDepth[i];
      }
    }
    const shadowWidth = Math.max(5 * scale, (frameHalf - 2 + 2 * scale) * .57);
    const shadowHeight = 4 * scale;
    const outlineNeighbors = [-1, 1, -frameWidth, frameWidth];
    for (let y = 1; y < frameHeight - 1; y++) {
      for (let x = 1; x < frameWidth - 1; x++) {
        const i = y * frameWidth + x;
        if (silhouette[i]) {
          if (output) output[i] = silhouette[i];
        } else if (surface) {
          // 地面に敷く舗装は隣り合う区画とひと続きになる。
          continue;
        } else if (silhouette[i - 1] || silhouette[i + 1] || silhouette[i - frameWidth] || silhouette[i + frameWidth]) {
          if (output) output[i] = outerInk;
          if (depth) {
            for (const offset of outlineNeighbors) {
              const neighbor = i + offset;
              if (silhouette[neighbor]) depths[i] = Math.max(depths[i], depths[neighbor]);
            }
          }
        } else if (output && shadow && ((x - frameHalf) / shadowWidth) ** 2 + ((y - floor - scale) / shadowHeight) ** 2 <= 1) {
          output[i] = shadowInk;
        }
      }
    }
    if (ctx) ctx.putImageData(image, 0, 0);
    return depth ? depths : undefined;
  }

  function spriteSheet(frames) {
    const {width, depth, area, count} = frames[0];
    const strip = document.createElement("canvas");
    strip.width = width * count;
    strip.height = depth * frames.length;
    const ctx = strip.getContext("2d");
    const image = ctx.createImageData(strip.width, strip.height);
    const pixels = new Uint32Array(image.data.buffer);
    for (const [frame, sprite] of frames.entries()) {
      for (let z = 0; z < count; z++) {
        for (let y = 0; y < depth; y++) {
          const offset = z * area + y * width;
          const destination = (frame * depth + y) * strip.width + z * width;
          for (let x = 0; x < width; x++) pixels[destination + x] = pixelColors[sprite.data[offset + x]];
        }
      }
    }
    ctx.putImageData(image, 0, 0);
    return strip;
  }

  const motionFps = 6;
  const walkCycles = {
    stride: [[0, -1, 0, 0, -1], [0, 1, 0, 3, -1], [0, 2, 0, 2, 1], [0, -1, 0, 0, 1], [0, 1, 0, -3, 1], [0, 2, 0, -2, -1]],
    roll: [[-1, 1, 0, 0, 0], [0, 2, 0, 0, 0], [1, 1, 0, 0, 1], [1, 0, 0, 0, 0], [0, 1, 0, 0, 0], [-1, 0, 0, 0, -1]],
    glide: [[0, 1, 2, 0, 1, 0], [0, 2, 3, 0, 1, 4], [0, 1, 2, 0, 0, 2], [0, -1, 1, 0, -1, -2], [0, 0, 1, 0, -1, -4], [0, 1, 2, 0, 0, -1]],
    hop: [[0, -1, 0, 0, 0], [0, 1, 1, 0, 0], [0, 2, 5, 0, -1], [1, 1, 6, 0, 0], [0, 2, 3, 0, 1], [0, -1, 0, 0, 0]],
    slide: [[-1, -1, 0, 0, -1], [0, 1, 0, 0, 0], [1, 2, 0, 0, 1], [1, 1, 0, 0, 2], [0, 0, 0, 0, 0], [-1, -1, 0, 0, -2]],
  };

  // キーフレームは前後の移動、上体の前傾、高さ、攻撃の段階、左右の傾き。
  // 攻撃の段階が負の値なら溜め、正ならヒットの余韻を描く。
  const attackCycles = {
    m: ["jab", [[0, 0, 0, 0], [-2, -4, 0, 0], [3, 5, 1, 1], [2, 2, 0, 2], [0, 0, 0, 0]]],
    w: ["brace", [[0, 0, 0, 0], [-1, -4, 0, 0], [1, -1, 0, 0], [3, 3, 0, 1], [2, 2, 0, 2], [0, 0, 0, 0]]],
    r: ["dash", [[0, 0, 0, 0], [-3, -3, 0, 0], [4, 6, 3, 1], [5, 4, 1, 2], [1, 1, 0, 0]]],
    s: ["jab", [[0, 0, 0, 0], [-1, -3, 0, 0, -2], [3, 5, 1, 1, -2], [0, 0, 0, 2, -1], [-1, -3, 0, 0, 2], [3, 5, 1, 1, 2], [0, 0, 0, 2, 1], [0, 0, 0, 0]]],
    l: ["shot", [[0, 0, 0, 0], [-1, -2, 0, -1], [-1, -3, 0, -2], [-2, -4, 0, 1], [-1, -2, 0, 2], [0, 0, 0, 3], [0, 1, 0, 4], [0, 0, 0, 0]]],
    a: ["fan", [[0, 0, 0, 0], [-1, -2, 0, 0, -3], [-1, -3, 0, -1, -4], [2, 4, 1, 1, 2], [2, 2, 0, 2, 3], [1, 1, 0, 3, 1], [0, 0, 0, 3], [0, 0, 0, 0], [0, 0, 0, 0]]],
    b: ["stomp", [[0, 0, 0, 0], [-1, -2, 0, 0], [-2, -3, 1, 0], [-2, -4, 4, -1], [-1, -2, 5, -2], [2, 4, 1, 1], [3, 3, 0, 2], [2, 2, 0, 3], [1, 1, 0, 3], [0, -1, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0]]],
    h: ["charge", [
      [0, 0, 0, 0], [-1, -1, 0, 0], [-1, -2, 0, -1], [-1, -2, 0, -1, 1],
      [-2, -3, 1, -2, -1], [-2, -3, 1, -2, 1], [-2, -4, 1, -3, -1], [-3, -4, 1, -3, 1],
      [-3, -5, 2, -4, -1], [-3, -5, 2, -4, 1], [-2, -6, 2, -5, -1], [-2, -6, 3, -5, 1],
      [1, 5, 1, 1], [-2, -4, 1, 2, -2], [-1, -3, 0, 3, 1], [0, -2, 0, 4, -1],
      [0, -2, 0, 5], [0, -1, 0, 5], [0, -1, 0, 6], [0, 0, 0, 6],
      [0, 0, 0, 7], [0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0],
    ]],
    c: ["rings", [[0, 0, 0, 0], [-1, -2, 1, -1], [-1, -2, 2, -2], [1, 1, 2, 1], [1, 1, 1, 2], [1, 0, 1, 3], [0, 0, 0, 4], [0, 0, 0, 4], [0, 0, 0, 0], [0, 0, 0, 0]]],
    u: ["sweep", [[0, 0, 0, 0], [-2, -3, 0, 0, -4], [0, 4, 0, 1, 1], [3, 4, 0, 2, 4], [1, 1, 0, 2, 2], [0, 0, 0, 0]]],
  };

  const attackPigments = {
    N: ["sun", "iv"], G: ["moss", "lime"], F: ["red", "sun"], W: ["sea", "ice"],
    E: ["sun", "gold"], B: ["moss", "gold"], V: ["lil", "foam"], R: ["tea", "ash"],
    P: ["plum", "lime"], D: ["clay", "tan"], I: ["sky", "ice"], K: ["red", "ash"],
    S: ["plum", "pink"], H: ["plum", "lil"], L: ["lil", "gold"], A: ["berry", "gum"],
    M: ["steel", "iv"], Y: ["pink", "gold"],
  };

  function wheelsFor(unit) {
    return unit.recipe.split(";").flatMap(shape => {
      const [op, x, y, z, rx, ry, rz] = shape.trim().split(/\s+/);
      if (!["e", "k"].includes(op) || Number(z) > 6 || Number(ry) < 4 || Number(rz) < 3) return [];
      const positions = op === "k" ? [Number(x), -Number(x)] : [Number(x)];
      return positions.map(position => [position, ...[y, z, rx, ry, rz].map(Number)]);
    });
  }

  function finishSteps(steps) {
    let next;
    do next = steps.next(); while (!next.done);
    return next.value;
  }

  function bakeMotion(unit, kind) {
    return finishSteps(motionSteps(unit, kind));
  }

  function moveSlice(base, z, shiftX, shiftY, leg, flap, lift, put) {
    for (let x = -base.halfWidth; x <= base.halfWidth; x++) {
      const step = Math.round(Math.max(-1, Math.min(1, x / 3)) * leg);
      const wing = Math.max(0, 1.45 * Math.abs(x) / Math.max(base.halfWidth, 1) - .45) * flap;
      const raised = Math.max(0, z + lift + Math.round(wing));
      for (let y = -base.halfDepth; y <= base.halfDepth; y++) {
        const color = base.data[z * base.area + (y + base.halfDepth) * base.width + x + base.halfWidth];
        if (color) put(x + shiftX, y + shiftY + step, raised, color);
      }
    }
  }

  function* motionSteps(unit, kind, boundsOnly = false, onlyFrame = null) {
    const base = spriteFor(unit);
    const walking = kind === "walk";
    const travel = walking ? unit.travel : "";
    let effect = "";
    let keys = [[0, 0, 0, 0]];
    if (walking) keys = walkCycles[travel];
    if (kind === "attack") [effect, keys] = attackCycles[unit.role];
    // 同じユニットは静止、歩行、攻撃で同じ回転軸と断面寸法を使う。
    const halfWidth = Math.max(base.halfWidth + 6, 19);
    const halfDepth = base.halfDepth + 27;
    const count = base.count + 9;
    const width = 2 * halfWidth + 1;
    const depth = 2 * halfDepth + 1;
    const area = width * depth;
    const dimensions = {width, depth, area, halfWidth, halfDepth, count};
    const sharedRadii = new Float32Array(count).fill(-1);
    const wheels = travel === "roll" ? wheelsFor(unit) : [];
    const [accent, bright] = attackPigments[unit.type[0]];
    const edgeColor = pixelColor(materials[accent], 1);
    const glowColor = pixelColor(materials[bright], 2);
    const footLine = Math.max(6, Math.min(11, base.count * .27));
    const frames = [];
    for (const [frameIndex,key] of keys.entries()) {
      if (onlyFrame !== null && frameIndex !== onlyFrame) continue;
      const [drive, lean, lift, beat, sway = 0, flap = 0] = key;
      const data = boundsOnly ? null : new Uint8Array(area * count);
      const radii = new Float32Array(count).fill(-1);
      function put(x, y, z, color) {
        if (z < 0 || z >= count || Math.abs(x) > halfWidth || Math.abs(y) > halfDepth) return;
        if (data) data[z * area + (y + halfDepth) * width + x + halfWidth] = color;
        radii[z] = Math.max(radii[z], x * x + y * y);
      }

      for (let z = 0; z < base.count; z++) {
        if (z % 8 === 0) yield;
        if (base.radii[z] < 0) continue;
        const height = z / Math.max(1, base.count - 1);
        const shiftX = Math.round(height * sway);
        const shiftY = drive + Math.round(height * lean);
        const leg = walking ? Math.max(0, 1 - z / footLine) * beat : 0;
        moveSlice(base, z, shiftX, shiftY, leg, flap, lift, put);
      }

      function ball(cx, cy, cz, rx, ry, rz, color) {
        cx = Math.round(cx);
        cy = Math.round(cy);
        cz = Math.round(cz);
        for (let z = -rz; z <= rz; z++) {
          for (let y = -ry; y <= ry; y++) {
            for (let x = -rx; x <= rx; x++) {
              if ((x / rx) ** 2 + (y / ry) ** 2 + (z / rz) ** 2 <= 1) {
                put(x + cx, y + cy, z + cz, color);
              }
            }
          }
        }
      }

      for (const [x, y, z, rx, ry, rz] of wheels) {
        const fullTurn = frameIndex * Math.PI / 3;
        const rimX = x + Math.sign(x || 1) * Math.max(1, Math.round(rx * .75));
        ball(rimX, y + drive + Math.cos(fullTurn) * ry * .64, z + Math.sin(fullTurn) * rz * .64,
          1, 1, 1, pixelColor(materials.steel, 2));
      }

      if (!walking && beat !== 0) {
        const nose = base.prow + Math.max(0, drive) + 3;
        const height = Math.max(5, Math.round(base.count * .51) + lift);
        const span = Math.max(5, Math.min(12, base.halfWidth - 2));
        if (beat < 0) {
          const phase = frameIndex * Math.PI / 4;
          const radius = Math.max(4, 10 + beat);
          for (let i = 0; i < 4; i++) {
            const turn = phase + i * Math.PI / 2;
            ball(Math.cos(turn) * radius, nose + 1, height + Math.sin(turn) * radius,
              1 + (beat < -2 ? 1 : 0), 1, 1, i % 2 ? glowColor : edgeColor);
          }
        } else if (effect === "shot" || effect === "charge") {
          const power = effect === "charge" ? 2 : 0;
          const distance = Math.min(18, 4 + (beat - 1) * (power ? 3 : 4));
          ball(sway, nose + distance, height + beat - 1, power + (beat < 5 ? 3 : 1), 4, 2, edgeColor);
          ball(sway, nose + distance - 1, height + beat, power + 1, 4, 1, glowColor);
          for (const side of [-1, 1]) {
            ball(side * (3 + beat), nose + distance - 6, height - side * 2, 1, 3, 1, glowColor);
          }
          if (power && beat <= 3) {
            for (const side of [-1, 1]) {
              ball(side * (span + beat), nose + 6, height + beat * 2, 2, 3, 2, edgeColor);
              ball(side * (span - 1), nose + 7, 3 + beat, 2, 2, 2, glowColor);
            }
          }
        } else if (effect === "stomp" || effect === "rings") {
          const radius = Math.min(17, span / 2 + beat * 3);
          for (let i = 0; i < 11; i++) {
            const turn = i * Math.PI * 2 / 11;
            const up = effect === "rings" ? height + Math.sin(turn) * radius * .54 : 2 + (i % 2);
            const ahead = effect === "rings" ? nose + beat * 2 : 5 + Math.sin(turn) * radius;
            ball(Math.cos(turn) * radius, ahead, up, 1 + (i % 2), 2, 1, i % 2 ? glowColor : edgeColor);
          }
        } else if (effect === "fan" || effect === "sweep") {
          const center = effect === "fan" ? 0 : beat === 1 ? -4 : 5;
          for (let i = -3; i <= 3; i++) {
            ball(center + i * beat * 1.7, nose + beat * 2 - Math.abs(i), height + (3 - Math.abs(i)) * 1.45,
              2, 2, 1, i % 2 ? glowColor : edgeColor);
          }
        } else {
          const reach = effect === "dash" ? 4 : effect === "brace" ? 2 : 3;
          for (const side of [-1, 0, 1]) {
            ball(sway + side * (4 + beat * 2), nose + reach + beat, height - Math.abs(side) * 3,
              2, reach, 1, side ? edgeColor : glowColor);
          }
        }
      }

      for (let z = 0; z < count; z++) {
        if (radii[z] >= 0) radii[z] = Math.sqrt(radii[z]) + .8;
        sharedRadii[z] = Math.max(sharedRadii[z], radii[z]);
      }
      frames.push({data, radii});
    }
    const view = projection(sharedRadii);
    return frames.map(frame => ({...dimensions, ...frame, ...view}));
  }

  function* clipSteps(unit, omitAttack = false) {
    const clips = {};
    for (const kind of ["idle", "walk", "attack"]) {
      clips[kind] = yield* motionSteps(unit,kind,omitAttack && kind === "attack");
    }
    const allFrames = Object.values(clips).flat();
    const sharedRadii = new Float32Array(allFrames[0].count).fill(-1);
    for (const {radii} of allFrames) {
      for (let z = 0; z < radii.length; z++) sharedRadii[z] = Math.max(sharedRadii[z], radii[z]);
    }
    // プレビューでも構図を固定し、別のモーションへ切り替えたときに大きさを保つ。
    const view = projection(sharedRadii);
    for (const frame of allFrames) Object.assign(frame, view);
    if (omitAttack) delete clips.attack;
    return clips;
  }
  function bakeClips(unit) {
    return finishSteps(clipSteps(unit));
  }
  return {clipSteps, sculpt, spriteFor, drawStack, projection, spriteSheet, bakeClips, motionFps, attackCycles,
    bakeIdle: unit => bakeMotion(unit, "idle"), bakeWalk: unit => bakeMotion(unit, "walk"),
    bakeWalkFrame: (unit, index) => finishSteps(motionSteps(unit, "walk", false, index))[0]};
}
