"use strict";

(() => {
  const heading = 309;
  const sill = 76;
  const lakeLevel = -18;
  const shoreSurveyAngle = (Math.atan2(22, -3.6) + Math.PI / 2) % (Math.PI * 2);

  function smooth(t) {
    t = Math.min(1, Math.max(0, t));
    return t * t * (3 - 2 * t);
  }

  function geo(x, y) {
    const e = 2553970 + x / 881 * 420 - 2554210.8;
    const n = 1145720 - y / 860 * 410 - 1145614.5;
    let u = sill + (e * Math.sin(shoreSurveyAngle) + n * Math.cos(shoreSurveyAngle)) / .156;
    let v = (e * Math.cos(shoreSurveyAngle) - n * Math.sin(shoreSurveyAngle)) / .151;
    if (v > 255) {
      v = 255 + (v - 255) * .54;
      u -= smooth((v - 255) / 285) * smooth((u - 475) / 470) * 132;
      u -= smooth((v - 520) / 250) * smooth((u - 470) / 345) * 102;
      u -= smooth((v - 420) / 160) * smooth((u - 816) / 230) * 130;
      if (v > 570) v = 570 + (v - 570) * .52;
    } else if (v < -255) {
      v = -255 + (v + 255) * .73;
    }
    if (u > 968) u = 968 + (u - 968) * .75;
    return [u, v];
  }

  function sectionModel(unit, originU = 0, originV = 0) {
    const parts = [];
    const point = (u, v, z) => [(originV - v) / unit, (u - originU) / unit, z / unit];
    function add(op, values, color) {
      parts.push(`${op} ${values.map(n => Number(n.toFixed(3))).join(" ")} ${color}`);
    }
    function box(a, b, c, d, low, high, color, round = 0) {
      add("b", [...point((a + c) / 2, (b + d) / 2, (low + high) / 2),
        (d - b) / (2 * unit), (c - a) / (2 * unit), (high - low) / (2 * unit), round / unit], color);
    }
    function rod(a, b, radius, color) {
      add("l", [...point(...a), ...point(...b), radius / unit], color);
    }
    function oval(u, v, z, ru, rv, rz, color) {
      add("e", [...point(u, v, z), rv / unit, ru / unit, rz / unit], color);
    }
    function roof(a, b, c, d, base, rise, insU, insV, color, courses) {
      const layers = Math.ceil(rise / unit);
      for (let i = 0; i < layers; i++) {
        const t = i / layers, z = base + t * rise;
        const material = courses && i % 3 === 2 ? courses : color;
        box(a + t * insU, b + t * insV, c - t * insU, d - t * insV,
          z, z + rise / layers + unit * .4, material);
      }
    }
    return {parts, box, rod, oval, roof};
  }

  function grenette() {
    const unit = 1.52, u = -2, v = -36;
    const {parts, box, rod, oval, roof} = sectionModel(unit, u, v);
    const palette = {
      wall: ["#a09a91", "#b8b0a2", "#d6cbb7"],
      wallLit: ["#b4aa98", "#d5c9b4", "#f2e4ca"],
      hall: ["#51493e", "#665d4f", "#807362"],
      stone: ["#887d6e", "#a49a86", "#d1c4aa"],
      base: ["#827972", "#a79a88", "#c9bba8"],
      pavers: ["#9a8f7d", "#b4a58e", "#cbbda6"],
      glass: ["#282b2d", "#3b484c", "#68787b"],
      trim: ["#c6b99e", "#e3d3b6", "#f9e9ce"],
      fascia: ["#887965", "#b4a38c", "#d9c5ab"],
      tiles: ["#66544b", "#8b6a55", "#a58569"],
      tilesLight: ["#6a574d", "#8f6d57", "#a8896e"],
      tower: ["#757970", "#959886", "#b6b49a"],
      copper: ["#5e665c", "#7d8873", "#a3a990"],
      clock: ["#303a36", "#3d4540", "#50554a"],
      gilt: ["#8b7149", "#c6a875", "#ead29f"],
      bell: ["#4f4235", "#665740", "#917d54"],
    };

    box(-73, -106, 7, 35, 0, 34, "wall");
    box(5, -106, 10, 35, 0, 34, "hall");
    box(-73, -106, 8, 36, 0, 3, "base");
    for (const at of [-84, -64, -33, 16]) {
      box(9, at - 4, 12, at + 4, 8, 18, "wallLit");
      box(11, at - 2.4, 13, at + 2.4, 9.5, 16.5, "glass");
    }
    box(8, -20, 17, 2, 0, 24, "wallLit");
    box(11, -17, 18, -1, 0, 21, "glass");
    box(13, -9.8, 18, -8, 0, 21, "fascia");
    box(13, -17, 18, -1, 17, 19, "trim");
    box(12, -21, 17, 3, 22, 25, "wallLit");

    box(9, -106, 67, 34, 0, 1.35, "pavers");
    box(9, -106, 42, 34, 0, 1.35, "hall");
    for (const [left, right] of [[-106, -15.2], [15.2, 34]]) {
      box(63, left, 73, right, 0, 1.5, "base");
      box(60, left, 70, right, .6, 2.9, "base");
      box(57, left, 67, right, 1.5, 4.5, "stone");
    }
    const columns = [-104, -85, -66, -47, -26, -13, 13, 31].map(at => [65, at]);
    for (const at of [42, 25, 11]) columns.push([at, -104], [at, 31]);
    for (const at of [40, 21]) columns.push([at, -63], [at, -30]);
    for (const [cu, cv] of columns) {
      box(cu - 3.4, cv - 3.4, cu + 3.4, cv + 3.4, 0, 3.5, "base");
      rod([cu, cv, 3.2], [cu, cv, 34.2], 2.45, "stone");
      box(cu - 3.1, cv - 3.1, cu + 3.1, cv + 3.1, 31.5, 34.8, "wallLit");
    }

    box(-74, -108, 72, 38, 33.1, 36, "fascia");
    for (const rafter of [-97, -78, -59, -40, -21, -2, 17, 32]) {
      box(7, rafter - .9, 69, rafter + .9, 31.8, 33.8, "hall");
    }
    box(-75, -109, 73, 39.5, 36, 39.5, "trim");
    box(-76, -110, 74, 40, 39, 41, "fascia");
    roof(-77, -110.5, 75, 40, 41, 16, 74, 47, "tiles", "tilesLight");
    // 南の破風は寄棟の軒先に重なる。
    for (let z = 39.5; z <= 57; z += unit) {
      const half = 43 * (1 - (z - 39.5) / 18.2);
      box(71.5, -36 - half, 75.2, -36 + half, z, z + unit, "wallLit");
    }
    rod([73.8, -79, 40], [73.8, -36, 57.4], 1.03, "trim");
    rod([73.8, 7, 40], [73.8, -36, 57.4], 1.03, "trim");
    oval(75, -36, 45.5, 1.6, 6.2, 6.2, "fascia");
    oval(76, -36, 45.5, 1.3, 4.5, 4.5, "stone");

    const clockU = 40, clockV = -36, clockZ = 70.4;
    box(27.4, -48, 52.6, -24, 48, 82, "tower");
    for (const [cu, cv, du, dv] of [[52, clockV, 0, 1], [clockU, -25, 1, 0]]) {
      for (const [radius, rim, material] of [[8, 2.8, "gilt"], [6.2, 3.05, "clock"]]) {
        for (let step = -4; step <= 4; step++) {
          const z = clockZ + step * unit;
          const r = radius * Math.sqrt(Math.max(0, 1 - (step * unit / radius) ** 2));
          if (r < 1.1) continue;
          box(cu - du * r, cv - dv * r, cu + du * r + dv * rim, cv + dv * r + du * rim,
            z - unit / 2, z + unit / 2, material);
        }
      }
      const fu = cu + dv * 4.2, fv = cv + du * 4.2;
      rod([fu, fv, clockZ], [fu + du * 2.8, fv + dv * 2.8, clockZ + 3.8], .88, "gilt");
      rod([fu, fv, clockZ], [fu - du * 3.3, fv - dv * 3.3, clockZ + .5], .88, "gilt");
    }
    box(24, -51, 56, -21, 81, 83.5, "fascia");
    roof(23, -52, 57, -20, 82.5, 4.2, 8, 8, "copper");
    for (const [cu, cv] of [[34, -42], [46, -42], [46, -30], [34, -30]]) {
      rod([cu, cv, 85.7], [cu, cv, 95.5], 1.4, "wallLit");
    }
    oval(clockU, clockV, 90, 3.6, 3.7, 3.5, "bell");
    box(clockU - 4.1, clockV - 4.2, clockU + 4.1, clockV + 4.2, 87.5, 89.2, "bell", .6);
    oval(clockU, clockV, 95.4, 10.2, 10.2, 2.65, "fascia");
    oval(clockU, clockV, 97, 8.6, 8.6, 3.1, "copper");
    rod([clockU, clockV, 99.6], [clockU, clockV, 102], 1.15, "gilt");

    return {parts, palette, unit, u, v, bounds: {radius: 57, height: 71}};
  }

  const materials = ["iv", "ash", "ink", "red", "sun", "apr", "tea", "pink", "sea", "sky", "ice", "lil", "plum",
    "moss", "lime", "wood", "clay", "slate", "deep", "steel", "foam", "gold", "gum", "berry", "tan"];
  const paintCache = new Map();

  function usePalette(item) {
    if (!paintCache.has(item.palette)) {
      const entries = Object.entries(item.palette);
      const names = new Map(entries.map(([name], i) => [name, materials[i]]));
      const colors = entries.flatMap(([, ramp]) => ramp.map(hex => {
        const rgb = Number.parseInt(hex.slice(1), 16);
        return (0xff000000 | (rgb & 255) << 16 | rgb & 0xff00 | rgb >>> 16) >>> 0;
      }));
      paintCache.set(item.palette, {names, pixelColors: [0, ...colors]});
    }
    const {names, pixelColors} = paintCache.get(item.palette);
    const parts = item.parts.map(part => part.replace(/\S+$/, name => names.get(name)));
    return {parts, pixelColors};
  }

  function drawGrenette(renderer, camera, fort) {
    const radians = camera.heading * Math.PI / 180;
    const offset = fort.u - sill;
    const dx = -offset * Math.sin(radians) - fort.v * Math.cos(radians);
    const dy = (offset * Math.cos(radians) - fort.v * Math.sin(radians)) * camera.pitch;
    const {parts, pixelColors} = usePalette(fort);
    const volume = {...renderer.sculpt(parts.join(";"), 1, 1, fort.bounds), pixelColors};
    function sprite(removeBottom = 0) {
      const canvas = document.createElement("canvas");
      renderer.drawStack(canvas, volume, camera.heading, {removeBottom});
      if (typeof canvas.getContext === "function") {
        const context = canvas.getContext("2d");
        const pixels = context.getImageData(0, 0, canvas.width, canvas.height);
        for (let i = 3; i < pixels.data.length; i += 4) {
          if (pixels.data[i] !== 255) pixels.data[i] = 0;
        }
        context.putImageData(pixels, 0, 0);
      }
      return canvas;
    }
    const intact = sprite();
    return (ctx, x, y, scale) => {
      const pixel = fort.unit * scale;
      let canvas = intact;
      if (ctx.fortCut) {
        canvas = sprite(Math.floor(volume.count * ctx.fortCut.progress));
        ctx.fortCut.stamped = true;
      }
      ctx.drawImage(canvas, Math.round(x + dx * scale - volume.frameHalf * pixel),
        Math.round(y + dy * scale - volume.floor * pixel),
        Math.round(canvas.width * pixel), Math.round(canvas.height * pixel));
    };
  }

  const masonry = {
    cream: [["#a49781", "#c9bba0", "#dfd5bb"], ["#755748", "#99745c", "#b68f6d"]],
    sand: [["#9e896f", "#c4ac89", "#ddc5a1"], ["#684e41", "#987356", "#b58b65"]],
    rose: [["#9f7f73", "#c39d8c", "#d9b5a2"], ["#6b5047", "#986a57", "#ae7d62"]],
    slate: [["#969083", "#c5beae", "#ded7c9"], ["#485360", "#62737e", "#80909b"]],
    warm: [["#958778", "#bbae98", "#d6c7ac"], ["#685f56", "#88776a", "#a08d78"]],
  };
  const joinery = {
    sill: ["#b09f85", "#d6c7ac", "#e7d8bd"],
    sash: ["#55534f", "#66645e", "#89847a"],
    glass: ["#333d40", "#4b5658", "#64757a"],
    awning: ["#6c766a", "#8a9683", "#a5b29a"],
  };

  function townHouse(id, run, width, height, tone, rise, roofForm, shop, hall = false) {
    const unit = hall ? 2.25 : 2.03;
    const {parts, box, roof} = sectionModel(unit);
    const [wall, tiles] = masonry[tone];
    const palette = {...joinery, wall, tiles};
    const a = run / 2, b = width / 2;
    box(-a, -b, a, b, 0, height, "wall");
    box(-a - 1.1, -b - 1.1, a + 1.1, b + 1.1, height - 2.4, height + .3, "sill");
    const wallGable = roofForm === "end" || roofForm === "street";
    const insetU = roofForm === "end" ? 0 : roofForm === "street" ? a * .95 : a * .48;
    const insetV = roofForm === "street" ? 0 : b * (wallGable ? .96 : .78);
    if (wallGable) {
      for (let z = 0; z < rise; z += unit) {
        const t = z / rise;
        const minU = -a - 2 + t * insetU, maxU = a + 2 - t * insetU;
        const minV = -b - 2 + t * insetV, maxV = b + 2 - t * insetV;
        const low = height + z, high = low + unit * 1.24;
        box(minU, minV, maxU, maxV, low, high, "tiles");
        if (roofForm === "end" && maxV - minV > 7) {
          box(minU, minV + 3.4, minU + 2.1, maxV - 3.4, low, high, "wall");
          box(maxU - 2.1, minV + 3.4, maxU, maxV - 3.4, low, high, "wall");
        } else if (roofForm === "street" && maxU - minU > 7) {
          box(minU + 3.4, minV, maxU - 3.4, minV + 2.1, low, high, "wall");
          box(minU + 3.4, maxV - 2.1, maxU - 3.4, maxV, low, high, "wall");
        }
      }
    } else {
      roof(-a - 1.5, -b - 1.7, a + 1.5, b + 1.7, height, rise, insetU, insetV, "tiles");
    }
    const levels = height < 24 ? 1 : (height < 43 ? 2 : 3);
    const frontCount = Math.max(2, Math.round(run / 12));
    const endCount = Math.max(2, Math.round(width / 13));
    const paneHeight = hall ? 12 : 6.3;
    for (let level = 0; level < levels; level++) {
      const floor = 6 + level * (hall ? 14 : 10.5) + (shop ? 4.8 : 0);
      for (let i = 1; i <= frontCount; i++) {
        const u = -a + i * run / (frontCount + 1);
        box(u - 2.6, b - .65, u + 2.6, b + 1.8, floor, floor + paneHeight, level ? "glass" : "sash");
        box(u - 3.2, b - .55, u + 3.2, b + 2.3, floor - .8, floor + 1.2, "sill");
      }
      if (hall) continue;
      for (let i = 1; i <= endCount; i++) {
        const v = -b + i * width / (endCount + 1);
        box(a - .75, v - 2.55, a + 1.8, v + 2.55, floor, floor + 6.6, "glass");
        box(a - .45, v - 3.2, a + 2.2, v + 3.2, floor - .9, floor + 1.2, "sill");
      }
    }
    if (shop) {
      box(-a + 3.5, b - .65, a - 3.5, b + 1.8, 1.5, 9.2, "glass");
      box(-a + 3.9, b - .7, a - 3.9, b + 4.3, 9, 11.1, "awning");
      for (const at of [-a * .53, 0, a * .53]) {
        box(at - 1.05, b + .4, at + 1.05, b + 2.1, .9, 9.4, "sill");
      }
    }
    if (hall) {
      for (const at of [-32, 0, 30]) {
        box(a - 1.2, at - 9.3, a + 2.4, at + 9.3, 5, 25, "sill");
        box(a + .7, at - 7.2, a + 3, at + 7.2, 7, 25, "glass");
        box(a + .5, at - 6.7, a + 2.1, at + 6.7, 24, 29, "sill");
        box(a + 1.4, at - 4.1, a + 3.2, at + 4.1, 24.3, 28.2, "glass");
        box(a + .75, at - .9, a + 3.5, at + .9, 8, 28, "sill");
      }
    }
    return {id, parts, palette, unit};
  }

  function gardenPavilion() {
    const unit = 2.1;
    const {parts, box, roof} = sectionModel(unit);
    const palette = {post: ["#80796b", "#a89e88", "#c2b59f"], canvas: ["#aca79b", "#d3cbbb", "#e5ddce"],
      floor: ["#9b927e", "#b2a78f", "#c1b79f"]};
    box(-43, -26, 43, 26, 0, 1.9, "floor");
    for (let u = -39; u <= 39; u += 13) {
      for (const v of [-23, 23]) box(u - 1.4, v - 1.4, u + 1.4, v + 1.4, 1.8, 11.5, "post");
    }
    box(-43, -24.5, 43, -21.5, 9.3, 13, "canvas");
    box(-43, 21.5, 43, 24.5, 9.3, 13, "canvas");
    roof(-44, -26, 44, 26, 11.5, 7.2, 1.1, 25.3, "canvas");
    return {id: "西の庭園の覆い", parts, palette, unit};
  }

  function cornerTower() {
    const unit = 1.9;
    const {parts, box, roof, rod} = sectionModel(unit);
    const palette = {...joinery, wall: masonry.slate[0], tiles: masonry.slate[1]};
    box(-8, -8, 8, 8, 0, 63, "wall", 1.2);
    box(-8.6, -8.6, 8.6, 8.6, 60.8, 63.5, "sill");
    roof(-9.9, -9.9, 9.9, 9.9, 62.7, 20.5, 9.5, 9.5, "tiles");
    rod([0, 0, 83], [0, 0, 86], 1, "sill");
    for (const floor of [8, 24, 41, 52]) {
      box(7.5, -2.1, 9.1, 2.1, floor, floor + 6.1, "glass");
      box(-2.1, 7.5, 2.1, 9.1, floor, floor + 6.1, "glass");
    }
    return {id: "シャトー・ド・レルの隅塔", parts, palette, unit};
  }

  const foliage = {
    trunk: ["#5e5645", "#7c6c56", "#9b886b"],
    leaves: ["#4e6147", "#6e8054", "#8b9c69"],
    shoots: ["#606f4f", "#849468", "#a4af7c"],
  };

  function linden(id, canopy, height, phase) {
    const unit = 1.85;
    const {parts, oval, rod} = sectionModel(unit);
    const silhouette = phase ? -1 : 1;
    rod([0, 0, 0], [1.2, 0, height * .66], 1.45, "trunk");
    rod([.8, 0, height * .34], [silhouette * 5, 2.2, height * .68], .95, "trunk");
    oval(-5 * silhouette, 2, height * .63, canopy * .66, canopy * .59, height * .18, "leaves");
    oval(6 * silhouette, -4, height * .68, canopy * .62, canopy * .56, height * .16, "leaves");
    oval(0, 0, height * .82, canopy * .74, canopy * .62, height * .165, "shoots");
    oval(-4 * silhouette, 3, height * .89, canopy * .49, canopy * .43, height * .12, "shoots");
    return {id, parts, palette: foliage, unit, surface: true};
  }

  const linen = [
    ["#a89a7e", "#c8b692", "#e6d6b1"], ["#a99d91", "#d2c7b6", "#e8dfcb"],
    ["#8d5651", "#ad7466", "#c99981"], ["#57747a", "#7d9ba1", "#aac4c4"],
  ];

  function marketTent(i) {
    const unit = 1.6;
    const {parts, box, rod, roof} = sectionModel(unit);
    const palette = {...joinery, linen: linen[i], wood: ["#695341", "#947351", "#bc986b"],
      produce: ["#72763f", "#999659", "#bfaa69"]};
    for (const up of [-8.2, 8.2]) {
      for (const vp of [-10.5, 10.5]) rod([up, vp, 0], [up, vp, 12], .68, "sash");
    }
    box(-6, -7.5, 6, 7.5, 2, 5.3, "wood");
    box(-5, -4, 5, 1.2, 4.8, 6.7, "produce");
    roof(-9.7, -11.7, 9.7, 11.7, 11.2, 4.5, 0, 11.5, "linen");
    box(-10, 10.3, 10, 12.3, 10.3, 12.1, "linen");
    return {id: `東の露店 ${i + 1}`, parts, palette, unit};
  }

  // 測量図の列を地形に投影してから、白線と車に共通の直交軸で区画を割る。
  const parkingRows = [
    [geo(405, 257), geo(346, 424), 14, [0, 1, 4, 5, 7, 9, 10, 13]],
    [geo(421, 285), geo(381, 430), 12, [0, 3, 4, 6, 8, 9, 11]],
  ].map(([[u, v], [endU, endV], bays, occupied]) => {
    const angle = Math.atan2(endV - v, endU - u);
    const cos = Math.cos(angle), sin = Math.sin(angle);
    const width = Math.hypot(endU - u, endV - v) / bays, depth = 40;
    function point(index, along) {
      const across = index * width;
      return [u + across * cos + along * sin, v + across * sin - along * cos];
    }
    return {
      marks: Array.from({length: bays + 1}, (_, i) => [point(i, -depth / 2), point(i, depth / 2)]),
      centers: occupied.map(i => point(i + .5, 0)),
      angle: heading + angle * 180 / Math.PI,
    };
  });

  function parkedCar(i) {
    const unit = 1.45;
    const {parts, box, rod} = sectionModel(unit);
    const bodies = [
      ["#525f68", "#758795", "#9eadb9"], ["#8d8a7e", "#c2c1b3", "#e2ded3"],
      ["#815550", "#a46f64", "#c69080"], ["#5c6d67", "#80928a", "#a6b7a9"],
    ];
    const palette = {...joinery, body: bodies[i]};
    box(-4.4, -10.1, 4.4, 10.1, .55, 3.8, "body", .95);
    box(-3.6, -5.2, 3.6, 5, 3, 6.1, "glass", .65);
    box(-3.5, -2.8, 3.5, 3.9, 5, 7, "body", .5);
    for (const at of [-5.8, 5.8]) rod([-4.25, at, 1], [4.25, at, 1], 1, "sash");
    return {id: `西の駐車 ${i + 1}`, parts, palette, unit};
  }

  function lakeBoat(i, length) {
    const unit = 1.5;
    const {parts, box, oval} = sectionModel(unit);
    const palette = {...joinery, hull: i % 2 ? linen[0] : linen[1], plank: ["#5d584c", "#827460", "#a79778"]};
    oval(0, 0, 2.3, length / 2, 4.25, 2.1, "hull");
    oval(0, 0, 3.25, length / 2 - 2.6, 2.8, 1.15, "plank");
    box(-2, -2.6, .5, 2.6, 3.6, 4.8, "hull");
    return {id: `旧港の小舟 ${i + 1}`, parts, palette, unit};
  }

  function bollard() {
    const unit = 1.42;
    const {parts, rod, box} = sectionModel(unit);
    const palette = {cast: ["#454943", "#60635b", "#85877b"]};
    box(-1.65, -1.65, 1.65, 1.65, 0, 1.6, "cast", .5);
    rod([0, 0, 1], [0, 0, 4.6], 1.22, "cast");
    rod([-1.05, 0, 4.45], [1.05, 0, 4.45], .9, "cast");
    return {id: "湖岸の係船柱", parts, palette, unit};
  }

  function sceneryAt(terrain, camera) {
    const props = [];
    const place = (prop, u, v, size = prop.unit, angle = heading) => {
      props.push({prop, u, v, size, angle});
    };
    const house = (id, at, dimensions, roofForm = "hip", shop = false, hall = false) => {
      place(townHouse(id, ...dimensions, roofForm, shop, hall), ...at);
    };
    const rows = [
      [104, -270, [[53, 55, 55, "slate", 12], [30, 43, 33, "cream", 9], [29, 39, 49, "rose", 16],
        [56, 52, 38, "sand", 16], [26, 45, 35, "warm", 7], [37, 53, 51, "cream", 14]]],
      [387, -281, [[43, 48, 46, "cream", 12], [39, 54, 33, "warm", 13], [34, 63, 53, "rose", 14],
        [49, 51, 43, "sand", 15], [57, 70, 33, "slate", 10], [31, 55, 49, "warm", 15], [42, 42, 39, "cream", 9]]],
      [731, -304, [[50, 44, 46, "cream", 10], [25, 38, 35, "rose", 13], [42, 49, 49, "sand", 17],
        [51, 68, 40, "slate", 12], [32, 57, 34, "warm", 15]]],
      [149, -360, [[55, 42, 43, "warm", 14], [41, 58, 47, "cream", 10], [52, 55, 44, "slate", 12], [45, 43, 36, "rose", 10]]],
      [433, -388, [[56, 75, 47, "rose", 16], [53, 53, 37, "warm", 11], [45, 58, 43, "cream", 11], [61, 56, 49, "slate", 10]]],
      [757, -418, [[62, 57, 51, "warm", 12], [37, 49, 37, "sand", 14], [53, 47, 39, "cream", 15]]],
      [290, -498, [[76, 52, 37, "cream", 16], [51, 55, 39, "warm", 10], [43, 53, 41, "slate", 14],
        [53, 58, 46, "rose", 12], [54, 45, 40, "sand", 14]]],
      [711, -526, [[56, 61, 47, "sand", 12], [43, 51, 44, "slate", 12], [56, 55, 50, "cream", 14], [56, 58, 44, "rose", 13]]],
      [976, -363, [[46, 54, 43, "slate", 12], [50, 54, 38, "warm", 12], [42, 52, 46, "sand", 15]]],
      [451, -640, [[55, 51, 36, "slate", 9], [36, 38, 23, "cream", 8], [59, 50, 39, "warm", 11],
        [45, 53, 41, "sand", 15], [38, 44, 34, "rose", 10]]],
      [770, -679, [[65, 53, 29, "cream", 11], [37, 40, 38, "slate", 12], [44, 39, 29, "warm", 12],
        [56, 57, 41, "rose", 16]]],
    ];
    const roofForms = ["hip", "end", "street", "hip", "end"];
    rows.forEach(([start, ledge, buildings], row) => {
      let edge = start;
      buildings.forEach((dimensions, i) => {
        const [run, depth, height, tone, rise] = dimensions;
        house(`旧市街 ${row + 1}-${i + 1}`, [edge + run / 2, ledge + Math.min(4, i) - depth / 2],
          [run - .45, depth, height, tone, rise], roofForms[(i + row * 2) % roofForms.length], row < 3 && i % 3 !== 1);
        edge += run;
      });
    });
    const aroundSquare = [
      [473, 125, 57, 65, 44, "rose", 12], [454, 107, 53, 58, 42, "warm", 13], [430, 97, 53, 58, 38, "cream", 11],
      [321, 222, 56, 48, 49, "warm", 8], [299, 214, 54, 45, 43, "cream", 9], [278, 205, 53, 44, 52, "rose", 12],
      [257, 197, 61, 44, 44, "sand", 9], [235, 186, 56, 42, 50, "slate", 10], [212, 177, 64, 45, 45, "cream", 12],
      [365, 90, 49, 48, 39, "warm", 14], [342, 81, 48, 45, 38, "sand", 13], [473, 70, 67, 51, 40, "sand", 12],
      [494, 76, 54, 48, 43, "slate", 14],
    ];
    aroundSquare.forEach(([x, y, ...dimensions], i) => house(`広場の街区 ${i + 1}`, geo(x, y), dimensions, roofForms[i % roofForms.length]));
    house("干し草計量所", geo(451, 184), [34, 39, 18, "cream", 8]);
    house("西の低い街区", geo(132, 208), [72, 72, 31, "warm", 9]);
    house("西の路地の小棟", geo(235, 252), [35, 42, 24, "sand", 8], "end");
    house("西の通りの店先", geo(250, 267), [33, 46, 28, "cream", 8], "street", true);
    house("西の通りの裏屋", geo(253, 297), [32, 36, 19, "slate", 8]);
    house("旧市街の中庭の裏屋", [655, -535], [46, 40, 22, "warm", 8]);
    place(gardenPavilion(), ...geo(155, 306));
    house("デル・カスティーリョ・ホール", geo(237, 378), [120, 106, 44, "slate", 15], "hip", false, true);
    house("シャトー・ド・レル", geo(225, 430), [96, 93, 52, "slate", 16], "hip", false, true);
    house("シャトー・ド・レルの別棟", geo(211, 456), [51, 56, 47, "cream", 13]);
    const turret = cornerTower();
    for (const at of [[200, 417], [237, 444], [216, 468]]) place(turret, ...geo(...at));

    const growth = [[16, 31], [13, 26], [20, 41], [16, 38], [12, 23], [18, 34], [19, 39]];
    const lindens = growth.map(([spread, h], i) => linden(`菩提樹 ${i + 1}`, spread, h, i % 2));
    const treeSites = [
      [390, 151], [400, 168], [409, 171], [424, 147], [431, 177], [415, 194], [429, 203], [400, 193],
      [62, 382], [47, 383], [39, 390], [56, 402], [81, 405], [28, 435], [39, 449], [69, 454], [107, 455],
      [106, 482], [133, 473], [119, 508], [151, 458], [154, 474], [166, 479], [169, 489], [186, 470],
      [195, 477], [199, 488], [206, 501], [220, 512], [171, 513], [263, 524], [250, 542],
      [520, 342], [523, 380], [514, 416], [506, 447], [510, 480], [508, 513], [539, 623], [558, 636],
      [577, 642], [595, 648], [614, 651], [637, 654], [660, 662], [682, 669], [704, 673],
      [62, 291], [78, 306], [101, 319], [74, 346], [38, 333], [115, 337], [130, 353], [178, 353],
      [204, 339], [202, 310], [271, 312], [276, 327], [286, 338], [311, 364],
    ];
    treeSites.forEach(([x, y], i) => {
      const [u, v] = geo(x, y);
      if ((u < 50 || u > 957 || v < -220 || v > 270) && !terrain.isWater(u, v)) {
        place(lindens[i % lindens.length], u, v, undefined, heading + (i % 4) * 22);
      }
    });

    const cars = linen.map((_, i) => parkedCar(i));
    // 車体の高さの中心を白線の中央に投影する。車輪は区画の内側に収める。
    const yaw = camera.heading * Math.PI / 180, offset = 3 / camera.pitch;
    const du = Math.cos(yaw) * offset, dv = -Math.sin(yaw) * offset;
    let carIndex = 0;
    for (const {centers, angle} of parkingRows) {
      for (const [u, v] of centers) place(cars[carIndex++ % cars.length], u + du, v + dv, undefined, angle);
    }

    const tents = linen.map((_, i) => marketTent(i));
    const stalls = [[538, 254], [535, 262], [532, 272], [530, 293], [528, 303], [525, 313], [521, 337], [518, 347],
      [515, 358], [511, 383], [508, 393], [507, 411], [497, 442], [492, 451], [487, 460]];
    stalls.forEach(([x, y], i) => {
      const [u, v] = geo(x, y);
      place(tents[i % tents.length], u, Math.min(v, -222 - .035 * (u - 150)), undefined, heading);
    });

    const boats = [[350, 535, 27], [372, 541, 25], [389, 549, 28], [404, 556, 26], [459, 609, 31], [473, 650, 36]];
    boats.forEach(([x, y, length], i) => {
      const [u, v] = geo(x, y);
      if (terrain.isWater(u, v)) place(lakeBoat(i, length), u, v, undefined, heading + 106);
    });
    const mooring = bollard();
    for (const at of [[452, 584], [466, 589], [290, 515], [392, 523]]) {
      const [u, v] = geo(...at);
      if (!terrain.isWater(u, v)) place(mooring, u, v);
    }
    return props;
  }

  function sceneryFrames(renderer, register, props) {
    const frames = new Map();
    for (const {prop, angle} of props) {
      if (frames.has(prop.id)) continue;
      const {parts, pixelColors} = usePalette(prop);
      register(prop.id, parts, angle, prop.surface);
      frames.set(prop.id, {recipe: parts.join(";"), pixelColors, surface: prop.surface, stamps: new Map()});
    }
    return (id, angle, size) => {
      const item = frames.get(id);
      const resolution = Math.max(.125, Math.min(1, Math.round(size / 1.68 * 8) / 8));
      const key = `${angle}/${resolution}`;
      if (!item.stamps.has(key)) {
        const volume = renderer.sculpt(item.recipe, resolution);
        const canvas = document.createElement("canvas");
        const depth = renderer.drawStack(canvas, {...volume, pixelColors: item.pixelColors}, angle,
          {depth: true, surface: item.surface});
        const pixels = canvas.getContext("2d").getImageData(0, 0, canvas.width, canvas.height).data;
        item.stamps.set(key, {canvas, depth, pixels, resolution, angle, x: volume.frameHalf, y: volume.floor});
      }
      return item.stamps.get(key);
    };
  }

  function lakeRipples(ground) {
    let cached;
    function refresh(ctx, view) {
      if (cached?.view === view) return;
      const {width, height} = view;
      const mask = new Uint8Array(ground.waterMask(view).pixels);
      const probe = document.createElement("canvas");
      probe.width = width;
      probe.height = height;
      const context = probe.getContext("2d", {willReadFrequently: true});
      context.imageSmoothingEnabled = false;
      ground.draw(context, view);
      const terrain = new Uint32Array(context.getImageData(0, 0, width, height).data.buffer);
      const scene = new Uint32Array(ctx.getImageData(0, 0, width, height).data.buffer);
      for (let i = 0; i < mask.length; i++) if (terrain[i] !== scene[i]) mask[i] = 0;
      cached = {view, mask};
    }
    function paint(ctx, view, seconds) {
      if (seconds === null) return;
      refresh(ctx, view);
      const {width, height, scale} = view;
      const {mask} = cached;
      const frac = n => n - Math.floor(n);
      ctx.save();
      for (let i = 0; i < 370; i++) {
        const life = frac(seconds * (.11 + .045 * frac(i * .413)) + i * .707);
        const phase = Math.sin(Math.PI * life);
        if (phase < .18) continue;
        const length = Math.round((4 + 14 * frac(i * .523)) * scale);
        const x = Math.floor(width * frac(i * .618033 + .01 * life));
        const y = Math.floor(height * frac(i * .325817 + .009 * life));
        ctx.globalAlpha = (.13 + .14 * frac(i * .175)) * phase;
        ctx.fillStyle = i % 5 ? "#a5cdc8" : "#204f5b";
        for (let d = 0; d < length && x + d < width; d++) {
          const row = y - Math.floor(d / 6);
          if (row >= 0 && mask[row * width + x + d]) ctx.fillRect(x + d, row, 1, 1);
        }
      }
      ctx.restore();
    }
    return paint;
  }

  function veveyTerrain() {
    const waterLevel = lakeLevel, bankToe = -16.5, landingLevel = -10;
    const colors = {
      land: "#b3afa0", plaza: "#b9b2a3", parking: "#a3a6a1", market: "#c1b5a2",
      forecourt: "#cfc3ae", allyApron: "#aaa2a3", road: "#b7b3ab", roadEdge: "#9a978e", yardStone: "#b8ad95",
      garden: "#9ca67b", gardenDark: "#87916f", gardenYard: "#aaa88c", path: "#c4b9a5",
      quay: "#c8beb0", quayEdge: "#9b978a", perre: "#aaa89f", perreSetts: "#b8a891", perreToe: "#a29682",
      landing: "#a69f83", lake: "#36676d", shallows: "#64898a", waterRim: "#8ca3a0",
    };
    const waterMaterials = new Set(["lake", "shallows", "waterRim"]);
    const walkableMaterials = ["ground", "land", "plaza", "parking", "market", "forecourt", "allyApron",
      "road", "roadEdge", "yardStone", "quay", "quayEdge", "path"];
    const trace = points => points.map(([x, y]) => geo(x, y));
    const band = [[54, -192], [945, -192], [945, 192], [54, 192]];
    const insideBand = (u, v) => u >= 54 && u <= 945 && Math.abs(v) <= 192;
    const onAllyTerrace = (u, v) => u >= 925 && u <= 1044 && Math.abs(v) <= 51;

    function landHeight(u, v) {
      if (insideBand(u, v)) return 0;
      const east = smooth((-v - 193) / 195) * (8 + 7 * smooth((620 - u) / 650));
      const west = smooth((v - 205) / 210) * (3 + 5 * smooth((670 - u) / 650));
      const north = 3 * smooth((54 - u) / 135);
      const allyTerrace = (1 - smooth((Math.abs(v) - 49) / 42)) * (1 - smooth((u - 1042) / 32));
      const towardWater = -8 * smooth((u - 945) / 105) * (1 - allyTerrace);
      const sideWater = -9 * smooth((v - 290) / 200) * smooth((u - 730) / 300);
      return east + west + north + towardWater + sideWater;
    }

    const bankRef = [[-430,309],[0,477],[73,503],[119,525],[152,536],[178,552],[199,568],[228,555],
      [260,547],[283,529],[298,511],[316,500],[349,509],[390,529],[438,552],[449,555],[451,569],
      [469,586],[485,607],[520,627],[569,646],[634,658],[713,671],[802,695],[881,716],[1190,795]];
    const quayRef = [[-260,342],[0,463],[119,511],[152,522],[199,551],[253,532],[285,509],[303,480],
      [355,490],[394,508],[420,520],[455,534],[476,564],[508,609],[566,629],[639,642],[714,654],
      [881,698],[1190,780]];
    function shoreY(line, x) {
      const right = line.findIndex(([edge]) => edge >= x);
      if (right === 0) return line[0][1];
      const [a, b] = line[right - 1], [c, d] = line[right];
      return b + (d - b) * (x - a) / (c - a);
    }
    const shoreXs = [...new Set([...bankRef, ...quayRef].map(([x]) => x).filter(x => x >= -260)
      .concat(287, 430, 434, 441, 446, 451, 459, 465))].sort((a, b) => a - b);
    const bank = trace(shoreXs.map(x => [x, shoreY(bankRef, x)]));
    const quay = trace(shoreXs.map(x => [x, shoreY(quayRef, x)])).map(([u, v]) =>
      [u + smooth((105 - Math.abs(v)) / 52) * Math.max(0, 1046 - u), v]);
    const lift = (points, level) => points.map(([u, v]) => [u, v, level ?? landHeight(u, v)]);
    const shoreToe = lift(bank, bankToe), shoreTop = lift(quay);
    const lake = [...bank, ...trace([[1190,1490],[-430,1490]])];
    const shoal = distance => [...trace(shoreXs.map(x => [x, shoreY(bankRef, x) + distance])), ...bank.slice().reverse()];
    const shallows = shoal(10), waterRim = shoal(4);
    const westSlip = trace([[142,567],[159,527],[200,545],[206,589],[188,585]]);
    const landing = trace([[455,565],[477,574],[470,593],[447,587]]);
    const plaza = trace([[424,209],[548,237],[551,301],[543,364],[533,429],[530,483],[501,523],[468,558],
      [442,540],[302,498],[289,471],[309,428],[316,388],[331,362],[344,324],[346,287],[361,254]]);
    const parking = trace([[392,239],[466,255],[450,302],[432,356],[416,418],[405,451],[326,428],
      [338,379],[352,324],[373,274]]);
    const market = trace([[470,240],[540,256],[534,329],[521,396],[502,454],[481,474],[397,453],
      [414,411],[428,360],[446,304]]);
    const forecourt = [[74,-52],[154,-54],[203,-30],[203,20],[128,49],[78,43]];
    const allyApron = [[925,-6],[941,-18],[957,-48],[1013,-48],[1024,39],[957,42],[936,11],[925,6]];
    const greens = [
      {material: "gardenDark", points: trace([[415,90],[486,123],[478,161],[463,200],[422,222],[390,208],[377,177],[371,135]])},
      {material: "garden", points: trace([[2,270],[60,282],[143,313],[171,369],[149,427],[113,492],[54,473],[19,457],[0,434]])},
      {material: "gardenYard", points: trace([[146,365],[174,345],[201,338],[226,359],[243,395],[251,435],[246,482],
        [231,506],[193,527],[159,511],[146,468],[139,418]])},
      {material: "gardenDark", points: trace([[152,434],[176,421],[202,427],[215,445],[209,468],[183,493],[162,486]])},
      {material: "garden", points: trace([[-68,254],[-21,254],[32,266],[89,279],[118,306],[157,334],
        [164,353],[144,384],[114,388],[66,369],[12,354],[-28,335],[-71,332]])},
      {material: "yardStone", points: trace([[106,285],[141,278],[180,297],[217,324],
        [204,351],[174,357],[131,331],[101,308]])},
      {material: "gardenDark", points: trace([[242,292],[264,290],[287,308],[310,329],[306,349],
        [282,358],[260,341],[244,322]])},
      {material: "yardStone", points: [[433,-626],[584,-629],[654,-654],[713,-669],[770,-655],[838,-610],
        [743,-566],[653,-565],[595,-585],[498,-586]]},
    ];
    const roads = [
      [trace([[337,52],[365,127],[418,214],[443,224],[548,240],[690,259]]), 33],
      [trace([[220,139],[254,180],[312,220],[354,278],[339,368],[304,415],[276,485]]), 24],
      [trace([[562,240],[642,231],[721,265],[850,352]]), 23],
      [trace([[607,324],[664,354],[738,421],[832,459]]), 19],
      [[[80,-245],[221,-255],[389,-264],[624,-273],[808,-287],[948,-301],[1044,-265]], 25],
      [[[362,-259],[359,-328],[382,-405]], 23],
      [[[708,-279],[705,-360],[758,-446]], 23],
      [[[951,-300],[988,-362],[1072,-390]], 19],
      [trace([[-290,152],[-5,173],[85,225],[155,249],[222,269],[272,296],[316,317],[338,353]]), 25],
      [trace([[340,354],[306,362],[272,352],[235,329],[215,296],[224,263]]), 17],
      [[[381,-478],[497,-493],[645,-484],[710,-516],[762,-560],[951,-596],[1080,-602]], 22],
      [[[344,-598],[459,-609],[599,-617],[698,-634],[783,-664],[952,-693],[1071,-720]], 22],
      [[[702,-446],[734,-512],[715,-540],[653,-579],[640,-614],[638,-682]], 19],
      [[[1012,-404],[1024,-460],[987,-539],[950,-591],[946,-683],[934,-761]], 19],
    ];
    const exit = x => [x, shoreY(quayRef, x)];
    const gardenPaths = [
      [[12,401],[34,396],[51,382],[67,358],[84,342],[102,327]],
      [[16,424],[39,414],[63,416],[77,430],[87,450],[89,469],[88,492],[102,509],[129,517],exit(152)],
      [[121,348],[135,373],[140,392],[145,414],[142,445],[152,473],[168,489],[185,505],[210,521],exit(236)],
      [[158,429],[179,424],[195,430],[210,441],[225,454],[246,470],[268,471],[286,474],exit(303)],
      [[392,220],[412,199],[425,168],[442,132],[463,111]],
      [[-23,315],[15,319],[51,325],[84,322],[109,327],[136,348],[141,368],[121,385],[95,387]],
      [[91,319],[98,304],[117,296],[143,302],[164,321],[177,336],[195,341],[221,335]],
      [[267,302],[273,323],[287,335],[310,345]],
    ].map(trace);

    function area(points) {
      const us = points.map(p => p[0]), vs = points.map(p => p[1]);
      const west = Math.min(...us), east = Math.max(...us), south = Math.min(...vs), north = Math.max(...vs);
      return (u, v) => {
        if (u < west || u > east || v < south || v > north) return false;
        let inside = false;
        for (let i = 0, j = points.length - 1; i < points.length; j = i++) {
          const [a, b] = points[j], [c, d] = points[i];
          if ((b > v) !== (d > v) && u < a + (c - a) * (v - b) / (d - b)) inside = !inside;
        }
        return inside;
      };
    }
    const inLake = area(lake), inLanding = area(landing), inWestSlip = area(westSlip), onAllyApron = area(allyApron);
    const inShallows = area(shallows), inWaterRim = area(waterRim);
    const landMaterials = [[forecourt,"forecourt"],[parking,"parking"],[market,"market"],[plaza,"plaza"],
      ...greens.slice().reverse().map(green => [green.points,green.material])].map(([points, name]) => [area(points), name]);

    function pathDistance(points, radius) {
      const segments = points.slice(1).map(([c, d], i) => {
        const [a, b] = points[i], du = c - a, dv = d - b;
        return {a, b, du, dv, lengthSquared: du * du + dv * dv,
          lowU: Math.min(a, c) - radius, highU: Math.max(a, c) + radius,
          lowV: Math.min(b, d) - radius, highV: Math.max(b, d) + radius};
      });
      const loU = Math.min(...segments.map(s => s.lowU)), hiU = Math.max(...segments.map(s => s.highU));
      const loV = Math.min(...segments.map(s => s.lowV)), hiV = Math.max(...segments.map(s => s.highV));
      return (u, v) => {
        if (u < loU || u > hiU || v < loV || v > hiV) return Infinity;
        let closest = Infinity;
        for (const {a,b,du,dv,lengthSquared,lowU,highU,lowV,highV} of segments) {
          if (u < lowU || u > highU || v < lowV || v > highV) continue;
          const dot = Math.max(0, Math.min(1, ((u - a) * du + (v - b) * dv) / lengthSquared));
          closest = Math.min(closest, (u - a - dot * du) ** 2 + (v - b - dot * dv) ** 2);
        }
        return Math.sqrt(closest);
      };
    }
    const roadDistances = [...roads, [[[156,-203],[340,-218],[537,-221],[688,-228],[829,-242],[927,-252]],18]]
      .map(([points, width]) => [pathDistance(points, width / 2), width / 2]);
    const gardenDistances = gardenPaths.map(points => pathDistance(points, 6));
    const quayDistance = pathDistance(quay, 11);

    function shoreU(line, v) {
      let left = 0, right = line.length - 1;
      if (v > line[left][1] || v < line[right][1]) return;
      while (right - left > 1) {
        const mid = (left + right) >> 1;
        if (v > line[mid][1]) right = mid;
        else left = mid;
      }
      const [a, b] = line[left], [c, d] = line[right];
      return a + (c - a) * (v - b) / (d - b);
    }
    const shore = shoreXs.slice(1).map((x, i) => ({
      a: shoreTop[i], b: shoreToe[i], c: shoreTop[i + 1], d: shoreToe[i + 1],
      perre: shoreXs[i] >= 287 && x <= 451,
    }));
    const minShoreU = Math.min(...quay.map(p => p[0]), ...bank.map(p => p[0]));
    function coastHeight(u, v) {
      if (u < minShoreU) return;
      if (inLanding(u, v)) return landingLevel;
      if (inWestSlip(u, v)) return -8;
      const upper = shoreU(quay, v), lower = shoreU(bank, v);
      if (u >= upper && u <= lower && upper < lower) {
        const z = landHeight(upper, v);
        return z + (bankToe - z) * (u - upper) / (lower - upper);
      }
      if (inLake(u, v)) return waterLevel;
    }

    function elevation(u, v) {
      if (insideBand(u, v) || onAllyTerrace(u, v) || onAllyApron(u, v)) return 0;
      return coastHeight(u, v) ?? landHeight(u, v);
    }
    function sample(u, v) {
      const dryBand = insideBand(u, v) || onAllyTerrace(u, v), ally = onAllyApron(u, v);
      const coast = dryBand || ally ? undefined : coastHeight(u, v);
      if (coast === waterLevel) {
        const material = inWaterRim(u, v) ? "waterRim" : inShallows(u, v) ? "shallows" : "lake";
        return {z: coast, material};
      }
      if (ally) return {z: 0, material: "allyApron"};
      if (!dryBand) {
        if (inLanding(u, v) || inWestSlip(u, v)) return {z: coast, material: "landing"};
        const distance = quayDistance(u, v);
        if (distance <= 11) return {z: coast ?? landHeight(u, v), material: distance <= 8 ? "quay" : "quayEdge"};
        if (coast !== undefined) {
          const material = coast < -11 ? "perreToe" : coast < -4 ? "perreSetts" : "perre";
          return {z: coast, material};
        }
      }
      const z = dryBand ? 0 : landHeight(u, v);
      if (gardenDistances.some(distance => distance(u, v) <= 4.5)) return {z, material: "path"};
      for (const [distance, radius] of roadDistances) {
        const offset = distance(u, v);
        if (offset <= radius) return {z, material: offset <= radius - 2.5 ? "road" : "roadEdge"};
      }
      const material = landMaterials.find(([contains]) => contains(u, v))?.[1] ?? "land";
      return {z, material: dryBand && material.startsWith("garden") ? "land" : material};
    }

    function build(renderer, camera) {
      const cell = 3, half = 420, width = 2 * half + 1, count = width * width, origin = 8;
      const grid = {...createFieldTerrainGrid(), cell, half, width, area: count};
      const shadeSteps = [.86, .92, .97, 1, 1.04, 1.09];
      const palette = {}, names = [], waterColors = new Set();
      for (const [name, color] of Object.entries(colors)) {
        const value = Number.parseInt(color.slice(1), 16), rgb = [value >>> 16, value >>> 8 & 255, value & 255];
        const variants = shadeSteps.map(shade => rgb.reduce((n, c) => (n << 8) | Math.min(255, Math.round(c * shade)), 0));
        const start = grid.ramp(...variants);
        palette[name] = start;
        variants.forEach((variant, i) => {
          names[start + i] = name;
          if (waterMaterials.has(name)) waterColors.add(variant);
        });
      }

      const heights = new Uint8Array(count), tops = new Uint8Array(count), faces = new Uint8Array(count);
      let highest = origin;
      for (let row = 0; row < width; row++) {
        const u = 500 + (row - half) * cell;
        for (let col = 0; col < width; col++) {
          const v = (half - col) * cell, i = row * width + col;
          const {z, material} = sample(u, v);
          const h = origin + Math.round(z / cell);
          heights[i] = h;
          highest = Math.max(highest, h);
          const fine = grid.noise(u / 9 + 7, v / 12), broad = grid.noise(u / 55, v / 61 - 4);
          const rough = material.startsWith("garden") || material.startsWith("perre");
          const tone = waterMaterials.has(material) ? 3 + (broad > .78 ? 1 : 0) :
            rough ? Math.round(1 + 2.4 * broad + 1.05 * fine) : Math.round(2 + fine + .55 * broad);
          tops[i] = palette[material] + tone;
          faces[i] = palette[waterMaterials.has(material) ? "perreToe" : material] + 1;
        }
      }

      const surfaceRenderer = {...renderer,
        drawStack(canvas, volume, angle, options) {
          return renderer.drawStack(canvas, volume, angle, {...options, surface: true});
        },
      };
      const ground = bakeFieldTerrain(surfaceRenderer, camera, grid, origin, heights, tops, highest, (_row, _col, i) => faces[i]);
      ground.materialAt = (u, v) => {
        const row = Math.round((u - 500) / cell) + half, col = half - Math.round(v / cell);
        return row >= 0 && row < width && col >= 0 && col < width ? names[tops[row * width + col]] : null;
      };

      const drawBase = ground.draw;
      const yaw = camera.heading * Math.PI / 180, sin = Math.sin(yaw), cos = Math.cos(yaw);
      const blueDivide = trace([[469,252],[455,290],[442,332],[431,369],[416,409],[404,451]]);
      const parkingMarks = parkingRows.flatMap(row => row.marks);
      const pavingJoints = [];
      for (let u = 84; u < 156; u += 9) pavingJoints.push([[u,-44],[u,41]]);
      for (let u = 165; u < 914; u += 31) for (let v = -171; v < 176; v += 22) {
        if ((Math.floor(u / 31) + Math.floor(v / 22)) % 4) pavingJoints.push([[u,v],[u+12,v+1]]);
      }
      const stoneJoints = shore.filter(segment => segment.perre).map(({a,b}) => [a,b]);

      ground.draw = (ctx, scene) => {
        drawBase(ctx, scene);
        const {width, scale, middle} = scene;
        function strokes(paths, color, weight, level) {
          ctx.beginPath();
          for (const points of paths) points.forEach(([u, v], i) => {
            const z = level ?? ground.elevation(u, v);
            const x = width / 2 + (-(u - 500) * sin - v * cos) * scale;
            const y = middle + (((u - 500) * cos - v * sin) * camera.pitch - z) * scale;
            if (i === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          });
          ctx.strokeStyle = color;
          ctx.lineWidth = Math.max(.48, weight * scale);
          ctx.stroke();
        }
        ctx.save();
        ctx.lineJoin = "round";
        strokes(pavingJoints, "#b3ad9e", .6, 0);
        strokes([blueDivide], "#778995", 1.6);
        strokes(parkingMarks, "#d8d6cc", 1.3);
        strokes(stoneJoints, "#8f826c", 1);
        ctx.restore();
      };

      let maskCache;
      ground.waterMask = scene => {
        const {width, height, scale, middle} = scene;
        if (maskCache?.width === width && maskCache.height === height && maskCache.scale === scale && maskCache.middle === middle) {
          return maskCache;
        }
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d", {willReadFrequently: true});
        ctx.imageSmoothingEnabled = false;
        drawBase(ctx, scene);
        const source = new Uint32Array(ctx.getImageData(0, 0, width, height).data.buffer);
        const pixels = new Uint8Array(source.length);
        for (let i = 0; i < source.length; i++) {
          const rgba = source[i];
          const rgb = (rgba & 255) << 16 | rgba & 0xff00 | rgba >>> 16 & 255;
          pixels[i] = waterColors.has(rgb);
        }
        maskCache = {width, height, scale, middle, pixels};
        return maskCache;
      };
      return ground;
    }

    const yaw = heading * Math.PI / 180, sin = Math.sin(yaw), cos = Math.cos(yaw);
    return {
      base: "land", color: colors.land, floorColor: colors.plaza, colors, walkableMaterials, waterLevel,
      sample, elevation, build, isWater: (u, v) => elevation(u, v) === waterLevel,
      geometry: {quay: shoreTop, bank: shoreToe, water: lift(lake, waterLevel), landing: lift(landing, landingLevel),
        perre: shore.filter(segment => segment.perre).map(({a,b}) => [a,b])},
      features: [{shape: "area", material: "land", level: 0,
        points: band.map(([u, v]) => [-(u - 500) * sin - v * cos, (u - 500) * cos - v * sin])}],
    };
  }

  const fort = grenette();
  const terrain = veveyTerrain();

  registerRegionalField({
    country: "eu",
    id: 31,
    key: "switzerland",
    place: "スイス",
    name: "ヴヴェイの市場広場とレマン湖",
    site: "ヴォー州ヴヴェイ、グランド・プラスとレマン湖畔",
    landmark: "グルネット南正面の公開柱廊",
    description: "時計塔を載せたグルネットの石柱の間から、ヴヴェイの市場広場へ出る。西には駐車列と菩提樹の木立、東には露店と旧市街の店先が続く。シャトー・ド・レルの隅塔と庭園の向こうには、石張りの斜路と小舟を係留する旧港が見える。広場と岸の高低差を縮め、着工前の広場を平らな進軍路にしている。",
    sources: [
      ["ヴヴェイ市・グルネットの実測と写真", "https://www.vevey.ch/ConseilCommunal/download.asp?d=77#page=2"],
      ["ヴヴェイ市・グルネット前庭の舗装改修", "https://www.vevey.ch/sites/default/files/2023-06/Rapport%20de%20gestion%202022_0.pdf#page=175"],
      ["ヴヴェイ市・市場広場と旧街区の歴史調査", "https://demain.vevey.ch/wp-content/uploads/2017-06-09-corthesy-pdm-historique.pdf#page=50"],
      ["ヴォー州・湖岸の石張りと係船柱", "https://www.vevey.ch/sites/default/files/2024-08/Arr%C3%AAt_CDAP1.pdf#page=6"],
      ["swisstopo・SWISSIMAGE", "https://www.swisstopo.admin.ch/en/orthoimage-swissimage-10"],
      ["swisstopo・swissALTI3D", "https://www.swisstopo.admin.ch/fr/modele-altimetrique-swissalti3d"],
    ],
    terrain,
    fort: usePalette(fort).parts,
    fortScale: fort.unit,
    build(art, {renderer, model}) {
      const {camera} = art;
      const ground = terrain.build(renderer, camera);
      const props = sceneryAt(terrain, camera);
      const frames = sceneryFrames(renderer, model, props);
      const scene = createFieldScenery(ground, frames, terrain.color, camera.pitch);
      for (const {prop, u, v, size, angle} of props) scene.place(prop.id, u, v, size, angle);
      return {
        ...scene,
        terrain: ground,
        name: this.name,
        description: this.description,
        hasMotion: true,
        paintMotion: lakeRipples(ground),
        drawEnemyFort: drawGrenette(renderer, camera, fort),
      };
    },
  });
})();
