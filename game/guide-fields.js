"use strict";

// 図鑑の見開きと索引画像の生成で、同じ戦場・画角を使う。
const GuideFields = (() => {
  const scene = {width: 1280, height: 535, middle: 238, scale: 1.12 * .86};
  const {pitch, heading} = battleArt.camera;
  const sin = Math.sin(heading * Math.PI / 180), cos = Math.cos(heading * Math.PI / 180);
  const [enemy, ally] = battleArt.fieldLayout.forts;
  const [sx, sy, sw, sh, ox, oy, atlas] = battleArt.forts[1];
  const flag = new Image();
  flag.src = battleArt.atlases[atlas];

  function project(u, v, z = 0) {
    const run = u - 500;
    return [scene.width / 2 - (run * sin + v * cos) * scene.scale,
      scene.middle + (run * cos - v * sin) * scene.scale * pitch - z];
  }

  function panorama(canvas, field, seconds) {
    if (canvas.width !== scene.width || canvas.height !== scene.height) {
      canvas.width = scene.width;
      canvas.height = scene.height;
    }
    const ctx = canvas.getContext("2d");
    ctx.imageSmoothingEnabled = false;
    field.paint(ctx, scene, project);
    if (field.hasMotion) field.paintMotion(ctx, scene, seconds);
    finishBattleBackdrop(ctx, scene.width, scene.height);
    field.drawEnemyFort(ctx, ...project(enemy, 0), scene.scale);
    const [x, y] = project(ally, 0), scale = 1.65;
    ctx.drawImage(flag, sx, sy, sw, sh, Math.round(x - ox * scale), Math.round(y - oy * scale),
      Math.round(sw * scale), Math.round(sh * scale));
  }

  function fortImages(field, scale) {
    const images = [];
    field.drawEnemyFort({
      drawImage(source, x, y, width, height) { images.push({source, x, y, width, height}); },
    }, 0, 0, scale, 0);
    if (!images.length) throw new Error("敵拠点の画像がありません");
    return images;
  }

  // 出撃口から大きく張り出す翼棟も収めてから、透明な余白を切り取る。
  function building(canvas, field) {
    if (field.drawGuideFort) {
      const view = document.createElement("canvas");
      field.drawGuideFort(view, 0);
      return cropFort(canvas, view);
    }
    const images = fortImages(field, 2);
    const x0 = Math.floor(Math.min(...images.map(i => i.x))) - 1;
    const y0 = Math.floor(Math.min(...images.map(i => i.y))) - 1;
    const buffer = document.createElement("canvas");
    const w = buffer.width = Math.ceil(Math.max(...images.map(i => i.x + i.width))) - x0 + 1;
    const h = buffer.height = Math.ceil(Math.max(...images.map(i => i.y + i.height))) - y0 + 1;
    const ctx = buffer.getContext("2d");
    ctx.imageSmoothingEnabled = false;
    for (const {source, x, y, width, height} of images) ctx.drawImage(source, x - x0, y - y0, width, height);
    cropFort(canvas, buffer);
  }

  function cropFort(canvas, buffer) {
    const {width: w, height: h} = buffer;
    const data = buffer.getContext("2d").getImageData(0, 0, w, h).data;
    let left = w, top = h, right = -1, bottom = -1;
    for (let i = 3; i < data.length; i += 4) {
      if (!data[i]) continue;
      const pixel = i >> 2, x = pixel % w, y = Math.floor(pixel / w);
      left = Math.min(left, x); right = Math.max(right, x);
      top = Math.min(top, y); bottom = Math.max(bottom, y);
    }
    if (right < left || left === 0 || top === 0 || right === w - 1 || bottom === h - 1)
      throw new Error("敵拠点の全体を取得できませんでした");
    canvas.width = right - left + 1;
    canvas.height = bottom - top + 1;
    canvas.getContext("2d").drawImage(buffer, -left, -top);
  }

  // 出撃口が原点のモデルも、建物の中央を軸に回す。戦場用の断面は変更しない。
  function centeredModel(sprite, renderer) {
    const {data, width, area, halfWidth, halfDepth, count} = sprite;
    let left = width, right = 0, front = 0, back = sprite.depth;
    for (let i = 0; i < data.length; i++) {
      if (!data[i]) continue;
      const x = i % width, y = Math.floor(i % area / width);
      left = Math.min(left, x); right = Math.max(right, x);
      back = Math.min(back, y); front = Math.max(front, y);
    }
    const dx = Math.trunc((left + right) / 2 - halfWidth);
    const dy = Math.trunc((front + back) / 2 - halfDepth);
    if (!dx && !dy) return sprite;
    const centered = new Uint8Array(data.length);
    const radii = new Float32Array(count).fill(-1);
    for (let i = 0; i < data.length; i++) {
      if (!data[i]) continue;
      const j = i - dx - dy * width;
      centered[j] = data[i];
      const z = Math.floor(i / area);
      const x = j % width - halfWidth, y = Math.floor(j % area / width) - halfDepth;
      radii[z] = Math.max(radii[z], x * x + y * y);
    }
    for (let z = 0; z < count; z++) if (radii[z] >= 0) radii[z] = Math.sqrt(radii[z]) + .8;
    return {...sprite, data: centered, radii, ...renderer.projection(radii)};
  }

  // 戦場が拠点に使った立体と配色を取り出す。景物や戦闘用の画像は回転させない。
  function createView(definition) {
    const renderer = createCharacterSprites(pitch);
    let models = new WeakMap();
    const field = createRegionalField(battleArt, definition, {
      ...renderer,
      drawStack(canvas, sprite, angle, options) {
        models?.set(canvas, {sprite, angle, options});
        return renderer.drawStack(canvas, sprite, angle, options);
      },
    });
    // 動く部品が複数の立体にまたがる場合は、戦場と同じ合成処理で回転させる。
    if (field.drawGuideFort) {
      models = null;
      return {definition, field, drawFort: field.drawGuideFort};
    }
    const layers = fortImages(field, 1).map(({source, x, y, width}) => {
      const model = models.get(source);
      if (!model) throw new Error("敵拠点の立体がありません " + definition.landmark);
      const dot = width / source.width;
      return {...model, left: x / dot, top: y / dot};
    });
    models = null;

    // 上下階の共通原点と、深度から外装を描くモデルの座標系は維持する。
    if (layers.length === 1 && !definition.finishFort) layers[0].sprite = centeredModel(layers[0].sprite, renderer);
    // 各断面の投影枠は一周分の余白を含む。上下階が別の建物も縮尺と位置を保つ。
    const left = Math.min(...layers.map(layer => layer.left));
    const top = Math.min(...layers.map(layer => layer.top));
    let width = 0, height = 0;
    for (const layer of layers) {
      layer.x = Math.round(layer.left - left);
      layer.y = Math.round(layer.top - top);
      width = Math.max(width, layer.x + layer.sprite.frameHalf * 2 + 1);
      height = Math.max(height, layer.y + layer.sprite.frameHeight);
    }
    const buffer = layers.length > 1 ? document.createElement("canvas") : null;
    function drawFort(canvas, rotation) {
      if (canvas.width !== width) canvas.width = width;
      if (canvas.height !== height) canvas.height = height;
      const ctx = canvas.getContext("2d");
      if (buffer) ctx.clearRect(0, 0, width, height);
      for (const {sprite, angle, options, x, y} of layers) {
        const target = buffer ?? canvas;
        const facing = angle + rotation;
        const depth = renderer.drawStack(target, sprite, facing, options);
        definition.finishFort?.(target, depth, sprite, facing, pitch);
        if (buffer) ctx.drawImage(target, x, y);
      }
    }
    return {definition, field, drawFort};
  }

  async function load(entry) {
    const [definition] = await Promise.all([regionalBattleFields.load(entry), flag.decode()]);
    if (definition.id !== entry.id || (definition.country ?? "japan") !== entry.country ||
        definition.name !== entry.name || definition.landmark !== entry.landmark) throw new Error("戦場の情報が一致しません");
    return createView(definition);
  }

  const tilesPerRow = 5, width = 240, height = 100;
  function tile(index, fort) {
    return [(index % tilesPerRow) * (width + height) + (fort ? width : 0),
      Math.floor(index / tilesPerRow) * height, fort ? height : width, height];
  }
  const sheets = new Map();
  async function thumbnail(canvas, entry, fort) {
    const entries = regionalFieldIndex[entry.country];
    if (!sheets.has(entry.country)) {
      const image = new Image();
      image.src = "media/battlefields/" + entry.country + ".webp?v=" + regionalFieldVersions[entry.country];
      sheets.set(entry.country, image.decode().then(() => image).catch(error => {
        sheets.delete(entry.country);
        throw error;
      }));
    }
    const image = await sheets.get(entry.country);
    const [x, y, w, h] = tile(entries.indexOf(entry), fort);
    canvas.width = w;
    canvas.height = h;
    canvas.getContext("2d").drawImage(image, x, y, w, h, 0, 0, w, h);
  }
  return {load, panorama, building, thumbnail, tile, tilesPerRow};
})();
