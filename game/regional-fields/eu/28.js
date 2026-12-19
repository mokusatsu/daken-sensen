"use strict";

(() => {
  const heading = 309, sill = 76, cell = 4, waterLevel = -32;
  const clamp = (n, a, b) => Math.max(a, Math.min(b, n));
  function ease(a, b, n) {
    const t = clamp((n - a) / (b - a), 0, 1);
    return t * t * (3 - 2 * t);
  }

  function createModel(unit = 1, originU = 0, originV = 0) {
    const parts = [];
    const point = (u, v, z) => [(originV - v) / unit, (u - originU) / unit, z / unit];
    function add(shape, values, material) {
      parts.push(`${shape} ${values.map(n => Number(n.toFixed(3))).join(" ")} ${material}`);
    }
    function box(u0, u1, v0, v1, z0, z1, material, round = 0) {
      if (u0 > u1 || v0 > v1 || z0 > z1) return;
      add("b", [...point((u0 + u1) / 2, (v0 + v1) / 2, (z0 + z1) / 2),
        (v1 - v0) / (2 * unit), (u1 - u0) / (2 * unit), (z1 - z0) / (2 * unit), round / unit], material);
    }
    function oval(u, v, z, ru, rv, rz, material) {
      add("e", [...point(u, v, z), rv / unit, ru / unit, rz / unit], material);
    }
    function rod(a, b, radius, material) { add("l", [...point(...a), ...point(...b), radius / unit], material); }
    return {parts, box, oval, rod};
  }

  const colors = {
    stone: ["#a18c71", "#c0a989", "#d8c2a0"], pale: ["#ad997c", "#d1bda1", "#e7d2b3"],
    mortar: ["#95816b", "#b4a086", "#cbb69a"], worn: ["#968064", "#b8a085", "#d0bb9a"],
    dark: ["#352e2c", "#4c4238", "#6b5846"], timber: ["#654e3b", "#8d7054", "#af9274"],
    white: ["#b8b6aa", "#eee9dc", "#fff9e9"], tile: ["#875c47", "#b77452", "#d88e65"],
    blue: ["#37687c", "#548fa8", "#80b6c8"], red: ["#884b40", "#be6850", "#df916e"],
    glass: ["#3c5154", "#627d80", "#9db4b4"], steel: ["#626666", "#8e9490", "#babbb1"],
    myrtle: ["#596341", "#808d54", "#a2ad72"], salt: ["#6d7357", "#909a70", "#b7bf8e"],
    dry: ["#92895b", "#b0a574", "#d0c28d"], rope: ["#75634b", "#a48b62", "#caba8b"],
    ash: ["#77716a", "#a39b91", "#c2b9a6"], ochre: ["#9e895f", "#c4ab72", "#e1ce93"],
  };

  // The rubble ashlar is broken into offset courses, with a broad continuous stone body behind it.
  function wall(m, u0, u1, v0, v1, z0, z1) {
    const {box} = m;
    box(u0, u1, v0, v1, z0, z1, "stone");
    for (let z = z0 + 2; z < z1 - 2; z += 7) {
      const row = Math.round((z - z0) / 7), top = Math.min(z + 4.8, z1);
      for (const face of [u0, u1]) {
        for (let v = v0 + row % 2 * 5; v < v1 - 3; v += 10) {
          const select = Math.abs(Math.round(v / 10) + row * 7) % 6;
          if (select > 3) continue;
          box(face - 1.0, face + 1.0, v, Math.min(v + 7, v1), z, top, select === 0 ? "pale" : select === 2 ? "worn" : "mortar");
        }
      }
      for (const face of [v0, v1]) {
        for (let u = u0 + row % 2 * 5; u < u1 - 3; u += 11) {
          const select = Math.abs(Math.round(u / 11) + row * 3) % 6;
          if (select > 3) continue;
          box(u, Math.min(u + 8, u1), face - 1.0, face + 1.0, z, top, select === 0 ? "pale" : select === 2 ? "worn" : "mortar");
        }
      }
    }
  }

  function castle() {
    const u = 13, unit = 1.6, raw = createModel(unit, u);
    const box = (a, b, c, d, lo, hi, material, round = 0) => raw.box(a, b, c, d, lo * .91, hi * .91, material, round);
    const rod = (a, b, radius, material) => raw.rod([a[0], a[1], a[2] * .91], [b[0], b[1], b[2] * .91], radius, material);
    const m = {...raw, box, rod};
    // Rectangular Ottoman tower and its thick tapered lower masonry.
    box(-42, 64, -53, 53, 0, 5, "worn");
    for (let z = 5; z < 25; z += 4) {
      const inset = (z - 5) * .15;
      wall(m, -40 + inset, 61 - inset, -51 + inset, 51 - inset, z, z + 4);
    }
    wall(m, -35, 58, -46, 46, 24, 66);
    // Recessed doorway in the only entrance, below the restoration inscription.
    for (let v = -14; v < 14; v += 1.6) {
      const x = v + .8;
      const inner = Math.abs(x) < 10 ? 15 + 10 * Math.sqrt(1 - (x / 10) ** 2) : 0;
      const outer = 15 + 14 * Math.sqrt(Math.max(0, 1 - (x / 14) ** 2));
      box(61, 63, v, v + 1.7, 0, inner, "dark");
      box(64, 68, v, v + 1.8, inner, outer, "pale");
      box(60, 65, v, v + 1.8, outer, 31, "stone");
    }
    for (const side of [-1, 1]) {
      box(63, 67, side * 12 - 2, side * 12 + 2, 0, 17, "pale");
      box(62, 66, side * 15 - 1, side * 15 + 1, 0, 17, "worn");
    }
    box(63, 66, -9, 9, 35, 41, "worn");
    box(66, 69, -7, 7, 36, 40, "pale");
    for (let v = -5; v < 6; v += 3) rod([69, v, 38], [69, v + 1, 38], .8, "dark");
    box(65, 69, -12, 12, 0, 1.5, "pale");

    function slit(point, width, bottom, top) {
      for (let v = -width; v <= width; v += 1.6) {
        const cap = top - 2 + 2 * Math.sqrt(Math.max(0, 1 - (v / width) ** 2));
        rod(point(v, bottom), point(v, cap), .85, "dark");
      }
    }
    for (const v of [-31, 31]) slit((x, z) => [59.2, v + x, z], 2.3, 43, 52);
    for (const side of [-1, 1]) for (const pos of [-23, 9, 39]) {
      slit((x, z) => [pos + x, side * 47.3, z], pos === 9 ? 2.8 : 1.8, 38, 47);
    }
    box(-37, 60, -48, 48, 64, 68, "pale");
    box(-34, 57, -44, 44, 68, 70, "worn");
    // Three cannon battlements on each face form the twelve original positions.
    for (const side of [-1, 1]) {
      const face = side > 0 ? 58 : -35;
      box(face - 2.5, face + 2.5, -46, 46, 68, 74, "stone");
      box(-35, 58, side * 46 - 2.5, side * 46 + 2.5, 68, 74, "stone");
      for (const v of [-29, 0, 29]) {
        wall(m, face - 3.4, face + 3.4, v - 6.5, v + 6.5, 74, 82);
        box(face - 3.8, face + 3.8, v - 7, v + 7, 81, 83, "pale");
      }
      for (const p of [-16, 13, 40]) {
        wall(m, p - 6, p + 6, side * 46 - 3.4, side * 46 + 3.4, 74, 82);
        box(p - 6.5, p + 6.5, side * 46 - 3.8, side * 46 + 3.8, 81, 83, "pale");
      }
    }
    box(-23, -3, -27, -12, 70, 76, "stone");
    box(-24, -2, -28, -11, 76, 78, "pale");
    return {parts: m.parts, unit, u, sill, bounds: {radius: 40, height: 55}};
  }

  function harbourTerrain() {
    const terrainColors = {
      paving: "#cfbfa7", slab: "#d9c9b0", joint: "#b7aa94", court: "#cbbba1", worn: "#bda98d",
      quay: "#cec6b3", quayJoint: "#b8b09c", coping: "#e0d5be", ashlar: "#aa9c85", step: "#c9bba2",
      limestone: "#c7b79c", stratum: "#dbccb0", fissure: "#a89a84", dust: "#baa77e", ochre: "#bead87",
      scrub: "#86916a", lowGrass: "#a6a578", track: "#dfcda9", trackEdge: "#c0ab83", gravel: "#c5b498",
      yard: "#baa995", yardJoint: "#a99882", parkFloor: "#c9b28b", rubble: "#ad9b83",
      sea: "#508ca4", brightSea: "#5d9cae", shallow: "#6caeaf", shoal: "#82b9b4",
    };
    const wet = new Set(["sea", "brightSea", "shallow", "shoal"]);
    const walkableMaterials = new Set(["paving", "slab", "joint", "court", "worn", "quay", "quayJoint", "gravel", "track"]);
    const {noise, hash} = createFieldTerrainGrid();
    const yaw = heading * Math.PI / 180, sin = Math.sin(yaw), cos = Math.cos(yaw);
    // The ancient mole is narrow beneath the castle and broadens into the working quay.
    const shorePoints = [[-200, -70], [-112, 20], [-64, 82], [-28, 118], [13, 197], [58, 282], [98, 334], [129, 337], [174, 304],
      [252, 321], [341, 321], [451, 337], [547, 327], [637, 342], [684, 353], [721, 393], [771, 404],
      [833, 433], [872, 422], [917, 384], [966, 366], [1018, 407], [1068, 430], [1210, 461], [1500, 526]];
    function shore(u) {
      const i = shorePoints.findIndex(point => point[0] > u);
      if (i === 0) return shorePoints[0][1];
      if (i < 0) return shorePoints.at(-1)[1];
      const [a, x] = shorePoints[i - 1], [b, y] = shorePoints[i];
      return x + (y - x) * (u - a) / (b - a);
    }
    const pierU = 293, pierV = 321, pierEnd = 420;
    const inland = (u, v) => -v + 21 * Math.sin(u * .008) + 9 * Math.sin(u * .019 + .7);
    const highBank = d => d < 282 ? 0 : d < 350 ? 8 : d < 415 ? 20 : d < 477 ? 28 : 36;
    const joints = (u, v, w, h) => {
      const row = Math.floor(v / h), x = u + row % 2 * w / 2;
      return v - row * h < 2.5 || x - Math.floor(x / w) * w < 3;
    };
    const paving = (u, v, quay = false) => joints(u, v, quay ? 15 : 22, quay ? 11 : 15) ? (quay ? "quayJoint" : "joint") : (quay ? "quay" : "paving");
    const stairs = [168, 435, 724];
    function sample(u, v) {
      const d = shore(u) - v;
      const pier = Math.abs(u - pierU) < 21 && v > pierV - 8 && v < pierEnd;
      if (pier) return {z: -24, material: Math.abs(u - pierU) > 16 || v > pierEnd - 5 ? "coping" : paving(u, v, true)};
      if (d <= 0) {
        const wave = Math.sin(u * .023 + v * .12 + Math.sin(u * .015));
        return {z: waterLevel, material: d > -12 ? "shoal" : d > -34 ? "shallow" : wave > .66 && noise(u / 59, v / 37) > .40 ? "brightSea" : "sea"};
      }
      // The later rocky path leaves the dressed harbour wall and runs along irregular shore shelves.
      if (u > 674 && v > 235 && d < 107 && Math.abs(u - 724) >= 17) {
        const lip = 19 + 10 * Math.sin(u * .041), ledge = 43 + 15 * Math.sin(u * .018 + .6);
        const z = d < lip ? -24 : d < ledge ? -12 : 0;
        const patch = noise(u / 24, v / 20), stripe = Math.sin(d * .20 + 2 * Math.sin(u * .026));
        if (d > 76 && d < 95) return {z: 0, material: "track"};
        if (d > 91 && patch > .54 || d > ledge && patch > .69) return {z, material: "scrub"};
        return {z, material: stripe > .48 ? "stratum" : stripe < -.45 ? "fissure" : "limestone"};
      }
      if (d < 62 && (u < -26 || v > 211)) {
        const stair = stairs.some(a => Math.abs(u - a) < 17);
        if (u < 3) {
          const z = d < 13 ? -24 : d < 29 ? -12 : 0;
          return {z, material: d < 29 ? (noise(u / 17, v / 15) > .54 ? "stratum" : "limestone") : paving(u, v, true)};
        }
        if (stair) {
          const z = Math.min(0, -24 + Math.floor(Math.max(0, d - 15) / 7.5) * 4);
          return {z, material: d < 14 ? paving(u, v, true) : "step"};
        }
        if (d < 16) return {z: -24, material: d < 4 ? "coping" : paving(u, v, true)};
        if (d < 29) return {z: -12, material: d < 20 ? "ashlar" : "coping"};
        return {z: 0, material: d < 36 ? "coping" : paving(u, v, true)};
      }
      // A short service street branches from the harbour square to the last work sheds.
      if (u > 958 && v < -82 && v > -277) {
        const street = -108 - (u - 958) * .24;
        const access = -144 - (u - 1020) * .55;
        if (Math.abs(v - street) < 14 || u > 1020 && u < 1137 && Math.abs(v - access) < 9) {
          return {z: 0, material: Math.abs(v - street) > 10 ? "quayJoint" : paving(u, v, true)};
        }
        if (u > 1032 && u < 1240 && v < street + 1 && v > -224) {
          return {z: 0, material: joints(u, v, 21, 15) ? "yardJoint" : "yard"};
        }
      }
      const inlandD = inland(u, v);
      // The visitor path meets the rock-cut steps and follows the outside of the excavated courts.
      if (u > 65 && u < 458 && Math.abs(v - (-214 - .055 * (u - 65))) < 9) {
        return {z: 0, material: Math.abs(v - (-214 - .055 * (u - 65))) < 6 ? "track" : "trackEdge"};
      }
      if (v < -207 && inlandD > 219) {
        const z = highBank(inlandD);
        // Excavated courts and building foundations occupy level patches above the promenade.
        const courts = [[107, -249, 40, 32, 0], [239, -270, 51, 44, 0], [325, -274, 37, 34, 0],
          [260, -367, 40, 42, 8], [355, -347, 34, 34, 8], [435, -313, 42, 42, 8], [525, -333, 34, 35, 8], [645, -375, 40, 37, 20],
          [492, -389, 18, 18, 20]];
        for (const [a, b, w, h, level] of courts) {
          const edge = Math.min(w - Math.abs(u - a), h - Math.abs(v - b));
          if (edge >= 0) return {z: level, material: edge < 7 ? "rubble" : noise(u / 25, v / 19) > .49 ? "parkFloor" : "dust"};
        }
        const route = 365 + .58 * (inlandD - 242) + 7 * Math.sin(inlandD * .025);
        if (Math.abs(u - route) < 16 && inlandD > 225) {
          const step = 4 * Math.floor(Math.max(0, inlandD - 250) / 25);
          return {z: Math.min(36, step), material: Math.abs(u - route) < 10 ? "step" : "trackEdge"};
        }
        const harbourRoad = 244 + 9 * Math.sin(u * .005 + .9);
        if (Math.abs(inlandD - harbourRoad) < 10) return {z: 0, material: plating(u, v)};
        const parkPath = 309 + 11 * Math.sin(u * .013 + .7);
        const parkNorth = 421 + 17 * Math.sin(u * .011);
        if (Math.abs(inlandD - parkPath) < 9 || Math.abs(inlandD - parkNorth) < 9) return {z, material: "track"};
        if (u > 68 && u < 340 && Math.abs(v - (-224 - .11 * (u - 68))) < 10) return {z: 0, material: "track"};
        for (const ledge of [282, 350, 415, 477]) {
          if (Math.abs(inlandD - ledge) < 5) return {z, material: "stratum"};
        }
        const rock = noise(u / 43, v / 31), strata = Math.sin(inlandD * .15 + Math.sin(u * .018) * 1.8);
        if (u > 440 && inlandD < 277) return {z: 0, material: paving(u, v)};
        return {z, material: rock > .61 ? "scrub" : rock > .48 ? "lowGrass" : strata > .6 ? "stratum" : strata < -.7 ? "fissure" : rock < .32 ? "limestone" : "dust"};
      }
      if (v > 211) {
        if (u > 357 && u < 655 && v > 235 && d > 38 && d < 108) {
          const edge = Math.min(u - 357, 655 - u, v - 235, d - 38, 108 - d);
          return {z: 0, material: edge < 6 ? "coping" : joints(u, v, 15, 12) ? "yardJoint" : "yard"};
        }
        if (d < 80 || Math.abs(d - 100) < 9 || u > 560 && u < 910 && v < 275) return {z: 0, material: paving(u, v, true)};
        return {z: 0, material: joints(u, v, 32, 18) ? "joint" : "court"};
      }
      if (u < 163 && Math.abs(v) < 50) return {z: 0, material: Math.abs(v) > 44 ? "worn" : joints(u, v, 24, 16) ? "quayJoint" : "slab"};
      if (u < 140 && Math.abs(v) < 99) return {z: 0, material: paving(u, v, true)};
      const edge = 108 + 17 * Math.sin(u * .004 + .8);
      if (Math.abs(Math.abs(v) - edge) < 5 || Math.abs(v) > 177) return {z: 0, material: paving(u, v)};
      if (Math.abs(v) < 52 || Math.abs(v) > edge + 5) return {z: 0, material: joints(u, v, 28, 17) ? "joint" : "court"};
      const patch = noise(u / 47, v / 31);
      return {z: 0, material: patch > .65 ? "slab" : patch < .34 ? "worn" : "paving"};
    }
    function plating(u, v) { return joints(u, v, 23, 15) ? "joint" : "gravel"; }
    const shades = [.76, .86, .94, 1, 1.07, 1.14, 1.22];
    return {
      base: "land", color: terrainColors.court, floorColor: terrainColors.court, colors: terrainColors,
      walkableMaterials, shore, sample, pierU, pierV, pierEnd,
      isWater(u, v) { return wet.has(sample(u, v).material); },
      elevation(u, v) { return Math.round(sample(u, v).z / cell) * cell; },
      features: [{shape: "area", material: "paving", level: 0, points: [[40, -207], [965, -207], [965, 207], [40, 207]]
        .map(([u, v]) => [-(u - 500) * sin - v * cos, (u - 500) * cos - v * sin])}],
      build(renderer, camera) {
        const half = 360, width = 2 * half + 1, area = width * width, origin = 9;
        const grid = {...createFieldTerrainGrid(), cell, half, width, area};
        const palette = {}, values = {}, names = [];
        for (const [name, hex] of Object.entries(terrainColors)) {
          const rgb = parseInt(hex.slice(1), 16), channels = [rgb >> 16, rgb >> 8 & 255, rgb & 255];
          values[name] = shades.map(s => channels.reduce((n, c) => (n << 8) | Math.min(255, Math.round(c * s)), 0));
          const first = palette[name] = grid.ramp(...values[name]);
          values[name].forEach((_, i) => { names[first + i] = name; });
        }
        const heights = new Uint8Array(area), tops = new Uint8Array(area), faces = new Uint8Array(area), raw = new Float32Array(area);
        let highest = origin;
        const ashlar = new Set(["coping", "ashlar", "step", "quay", "quayJoint"]);
        for (let row = 0; row < width; row++) for (let col = 0; col < width; col++) {
          const i = row * width + col, u = 500 + (row - half) * cell, v = (half - col) * cell;
          const {z, material} = sample(u, v);
          raw[i] = z; heights[i] = origin + Math.round(z / cell); highest = Math.max(highest, heights[i]); tops[i] = palette[material];
        }
        for (let row = 0; row < width; row++) for (let col = 0; col < width; col++) {
          const i = row * width + col, z = raw[i], name = names[tops[i]];
          const du = ((row + 1 < width ? raw[i + width] : z) - (row ? raw[i - width] : z)) / (2 * cell);
          const dv = ((col ? raw[i - 1] : z) - (col + 1 < width ? raw[i + 1] : z)) / (2 * cell);
          const light = wet.has(name) ? 0 : clamp(Math.round((du * .65 - dv * .48) * 1.65 + (hash(col, row) - .5) * 1.2), -2, 2);
          tops[i] += 3 + light;
          faces[i] = palette[ashlar.has(name) ? "ashlar" : "fissure"] + 2 + Math.round(light / 2);
        }
        const surface = {...renderer, drawStack(canvas, volume, angle, options) {
          return renderer.drawStack(canvas, volume, angle, {...options, surface: true});
        }};
        const baked = bakeFieldTerrain(surface, camera, grid, origin, heights, tops, highest, (row, col, i, z) =>
          faces[i] - Number(ashlar.has(names[tops[i]]) && (z + (row >> 2) + (col >> 3)) % 3 === 0));
        const waterColors = new Set([...wet].map(name => values[name][3]));
        let lastView, mask;
        baked.waterMask = (ctx, view) => {
          if (lastView === view) return mask;
          const data = new Uint32Array(ctx.getImageData(0, 0, view.width, view.height).data.buffer);
          mask = new Uint8Array(data.length);
          for (let i = 0; i < data.length; i++) {
            const c = data[i], rgb = ((c & 255) << 16) | (c & 0xff00) | ((c >>> 16) & 255);
            if (waterColors.has(rgb)) mask[i] = 1;
          }
          lastView = view;
          return mask;
        };
        baked.materialAt = (u, v) => {
          const row = Math.round((u - 500) / cell) + half, col = half - Math.round(v / cell);
          return row >= 0 && row < width && col >= 0 && col < width ? names[tops[row * width + col]] : null;
        };
        return baked;
      },
    };
  }

  function scenery(terrain) {
    const assets = [], props = [];
    const add = (label, m, radius, height, surface = false) => assets.push({label, parts: m.parts, bounds: {radius, height}, surface});
    const place = (label, u, v, size = 1, angle = heading, z = terrain.elevation(u, v)) => props.push({label, u, v, size, angle, z});

    // Fragments of the medieval fortress, its inner square and ancient granite shafts.
    {
      const m = createModel(), {box, rod} = m;
      wall(m, -33, 29, 23, 30, 0, 7);
      wall(m, -35, -28, -24, 29, 0, 10);
      wall(m, 20, 30, -27, 29, 0, 5);
      wall(m, -32, 30, -30, -23, 0, 8);
      for (const [u, v, h] of [[-24, 18, 18], [-21, -17, 11], [17, 18, 10], [17, -18, 14]]) {
        box(u - 4, u + 4, v - 4, v + 4, 0, 3, "stone");
        rod([u, v, 2], [u, v, h], 3.1, "ash");
        box(u - 3.5, u + 3.5, v - 3.5, v + 3.5, h, h + 2, "pale");
      }
      wall(m, -7, 1, -8, -2, 0, 15);
      wall(m, -7, 1, 15, 21, 0, 15);
      for (let v = -3; v < 16; v += 1.6) {
        const t = (v - 6.5) / 9.5;
        const z = 12 + 11 * Math.sqrt(Math.max(0, 1 - t * t));
        box(-7, 1, v, v + 1.7, z, z + 4.5, "stone");
      }
      for (const [u, v] of [[1, -15], [11, 8], [35, 12], [-10, 24]]) box(u - 3, u + 4, v - 4, v + 4, 0, 3, "worn", 1);
      add("saranta-kolones", m, 42, 32);
      place("saranta-kolones", 239, -264, 1.35, heading + 2, 0);
    }
    {
      const m = createModel(), {box, rod} = m;
      for (const [u0, u1, v0, v1] of [[-29, 29, -27, -21], [-29, 29, 21, 27], [-29, -23, -21, 21], [23, 29, -21, 21], [-2, 3, -21, 7], [3, 23, 6, 11]]) {
        wall(m, u0, u1, v0, v1, 0, 4 + (Math.abs(u1) % 3));
      }
      for (const [u, v] of [[-12, 7], [11, 20], [-13, -14]]) {
        box(u - 4, u + 4, v - 4, v + 4, 0, 2, "pale");
        rod([u - 4, v - 1, 2], [u + 4, v + 2, 2], 2.4, "ash");
      }
      add("park-foundations", m, 34, 10);
      for (const [u, v, size, angle, level] of [[107, -249, 1.07, 309, 0], [325, -274, .94, 309, 0], [435, -313, 1.16, 318, 8], [525, -333, .94, 308, 8]]) {
        place("park-foundations", u, v, size, angle, level);
      }
    }
    {
      const m = createModel(), {box, rod} = m;
      for (const [a, b, c, d, h] of [[-31, 29, 23, 28, 7], [-31, -26, -29, 23, 8], [-26, 15, -29, -24, 5],
        [14, 20, -26, 7, 6], [-25, 1, 3, 8, 4], [1, 7, -22, 3, 7], [19, 29, 10, 15, 3]]) wall(m, a, b, c, d, 0, h);
      for (const [u, v] of [[-15, 14], [-1, 14], [12, 14]]) {
        box(u - 4, u + 4, v - 4, v + 4, 0, 2, "pale");
        rod([u, v, 2], [u, v, u === -1 ? 6 : 3.2], 3.1, "ash");
      }
      box(16, 22, -18, -11, 0, 3, "pale");
      rod([18, -10, 2.5], [23, 0, 2.5], 2.5, "stone");
      add("roman-villa-remains", m, 36, 12);
      place("roman-villa-remains", 260, -367, 1.13, heading + 5, 8);
      place("roman-villa-remains", 645, -375, .94, heading + 6, 20);
    }
    {
      const m = createModel(), {box, rod} = m;
      wall(m, -28, 28, -24, -18, 0, 9);
      wall(m, -28, -20, -18, 24, 0, 9);
      wall(m, 14, 29, 18, 25, 0, 7);
      for (const [u, v, h] of [[-17, 14, 16], [0, 14, 22], [17, 14, 10], [16, -7, 12]]) {
        box(u - 5, u + 5, v - 5, v + 5, 0, 4, "pale");
        rod([u, v, 4], [u, v, h], 3.8, "ash");
        box(u - 4, u + 4, v - 4, v + 4, h, h + 2, "stone");
      }
      rod([3, 3, 3], [11, -5, 3], 3.2, "ash");
      add("granite-court", m, 35, 25);
      place("granite-court", 355, -347, .9, heading + 6, 8);
    }
    {
      const m = createModel(), {box, rod} = m;
      box(-14, 14, -14, 14, 0, 2, "stone");
      box(-12, 12, -11, 11, 2, 5, "white");
      for (let z = 5; z < 41; z += 2.2) {
        const r = 7.3 - (z - 5) * .095;
        rod([0, 0, z], [0, 0, z + 2.3], r, "white");
      }
      rod([0, 0, 41], [0, 0, 43], 7.3, "pale");
      rod([0, 0, 43], [0, 0, 48], 4.5, "glass");
      for (const [u, v] of [[-4, -4], [-4, 4], [4, -4], [4, 4]]) rod([u, v, 43], [u, v, 48], .75, "steel");
      rod([0, 0, 48], [0, 0, 50], 5.7, "steel");
      rod([0, 0, 50], [0, 0, 52], 3.5, "stone");
      box(7, 9, -2, 2, 5, 12, "dark");
      add("pafos-lighthouse", m, 17, 55);
      place("pafos-lighthouse", 492, -389, 1.05, heading, 20);
    }

    // Working-port buildings: boathouse, warehouse, covered fish market and small store.
    for (const [label, w, d, h, rise, finish, roof, openings] of [
      ["boat-workshop", 43, 57, 25, 6, "stone", "tile", 1],
      ["harbour-warehouse", 49, 62, 28, 7, "white", "tile", 2],
      ["fish-market", 61, 35, 19, 3, "white", "steel", 3],
      ["port-store", 34, 34, 20, 5, "pale", "tile", 1],
    ]) {
      const m = createModel(), {box, rod} = m, u = d / 2, v = w / 2;
      box(-u, u, -v, v, 0, h, finish);
      if (label === "fish-market") {
        box(-u - 3, u + 15, -v - 3, v + 3, h, h + rise, roof);
        for (let q = -v + 3; q < v; q += 16) rod([u + 11, q, 0], [u + 11, q, h], 1.45, "timber");
        for (let q = -v + 7; q < v - 6; q += 16) box(u + .5, u + 6, q - 4, q + 4, 1, 5, "timber");
      } else {
        for (let i = 0; i < rise; i++) box(-u - 2, u + 2, -v - 2 + (v + 2) * i / rise, v + 2 - (v + 2) * i / rise,
          h + i, h + i + 1.7, roof);
        rod([-u - 2, 0, h + rise], [u + 2, 0, h + rise], 1.2, roof);
      }
      for (let i = 0; i < openings; i++) {
        const center = (i - (openings - 1) / 2) * w / openings;
        box(u - .3, u + 1, center - 5, center + 5, 0, Math.min(h - 4, 14), label === "fish-market" ? "glass" : "timber");
        if (label !== "fish-market") box(u, u + 1.5, center - 6, center + 6, 13, 15, "worn");
      }
      for (const side of [-1, 1]) for (let q = -u + 10; q < u - 5; q += 17) {
        box(q - 3, q + 3, side * v - .5, side * v + 1, 9, 15, "glass");
        box(q - 3.7, q + 3.7, side * v - .5, side * v + 1.2, 8, 9, "white");
      }
      add(label, m, Math.ceil(Math.max(u + 17, v + 5)), h + rise + 4);
    }
    place("boat-workshop", 582, -257, 1.02, heading + 89, 0);
    place("harbour-warehouse", 654, -258, 1.03, heading + 92, 0);
    place("fish-market", 735, -259, 1.08, heading + 87, 0);
    place("port-store", 805, -256, 1.02, heading + 91, 0);
    place("port-store", 1080, -161, 1.10, heading + 89, 0);
    place("boat-workshop", 1168, -180, .92, heading + 87, 0);
    place("port-store", 1115, -244, .85, heading + 88, 0);

    {
      const m = createModel(), {oval, rod} = m;
      for (const [u, v, z, ru, rv] of [[-5, 2, 4, 7, 6], [4, 4, 5, 6, 6], [2, -5, 4, 7, 5], [-4, -3, 6, 5, 5]]) {
        rod([0, 0, 0], [u, v, z], .8, "timber");
        oval(u, v, z, ru, rv, 4, z > 4 ? "myrtle" : "salt");
      }
      add("myrtle-scrub", m, 14, 13);
    }
    {
      const m = createModel(), {oval, rod} = m;
      rod([0, 0, 0], [-2, 1, 10], 1.2, "timber");
      for (const [u, v, z] of [[-6, 1, 11], [3, 5, 13], [5, -3, 10], [-3, -5, 14], [-1, 0, 17]]) {
        rod([0, 0, 4], [u, v, z], .7, "timber");
        oval(u, v, z, 5.4, 5.2, 3.8, v > 0 ? "myrtle" : "salt");
      }
      add("tamarisk", m, 14, 22);
    }
    {
      const m = createModel(), {box} = m;
      for (const [u, v, h] of [[-6, -2, 5], [4, 3, 7], [6, -4, 4]]) {
        box(u - 6, u + 5, v - 5, v + 6, -1, h - 2, "worn", 1.5);
        box(u - 4, u + 5, v - 4, v + 5, h - 2, h, "pale", 1.5);
      }
      add("limestone-rocks", m, 15, 10, true);
    }
    for (const [u, v, size] of [[-48, -245, .8], [52, -262, .98], [89, -390, .9], [163, -407, 1.1], [225, -255, .82],
      [272, -460, 1.22], [337, -292, .86], [418, -282, 1.02], [445, -471, 1.18], [526, -414, 1.06], [561, -300, .95],
      [635, -369, 1.1], [702, -420, 1.12], [781, -376, 1.03], [864, -406, 1.19], [933, -316, .97], [986, -390, 1.09],
      [1030, -450, 1.02], [1102, -335, 1.06], [1174, -390, 1.09], [1243, -320, .92]]) {
      place("myrtle-scrub", u, v, size, heading + u % 37);
      place("myrtle-scrub", u - 14, v - 12, size * .72, heading + u % 25);
      place("limestone-rocks", u + 15, v + 9, size * .93, heading + u % 31);
      if (u % 3) place("tamarisk", u - 15, v - 29, size * .9, heading + u % 39);
    }
    // On the rocky coastal stretch scrub and small salt-tolerant trees form unequal clumps.
    for (const [u, offset, size] of [[680, 46, 1.25], [743, 41, 1.32], [773, 67, 1.1], [808, 45, 1.38], [842, 62, 1.15],
      [880, 46, 1.30], [931, 65, 1.24], [960, 45, 1.0], [1018, 72, 1.3], [1057, 50, 1.17], [1130, 66, 1.1]]) {
      const v = terrain.shore(u) - offset;
      place("limestone-rocks", u, v, size * 1.25, heading + u % 27);
      place("myrtle-scrub", u - 12, v + 9, size * 1.07, heading + 29);
      place("myrtle-scrub", u + 14, v - 11, size * .87, heading + 12);
      if (u > 720 && u < 1000) place("tamarisk", u + 16, v + 5, size * .92, heading + 9);
    }
    for (const [u, v, size] of [[38, -231, 1.35], [75, -329, 1.1], [146, -309, 1.25], [178, -338, 1.15], [305, -356, 1.28],
      [360, -314, .92], [403, -263, 1.21], [478, -434, 1.38], [565, -393, 1.6], [756, -353, 1.25], [799, -346, 1.2],
      [896, -355, 1.22], [963, -290, 1.18], [1010, -337, 1.3], [1070, -370, 1.3], [1150, -305, 1.1]]) {
      place("limestone-rocks", u, v, size * 1.4, heading + u % 19);
      place("myrtle-scrub", u - 12, v - 5, size, heading);
      place("tamarisk", u + 12, v - 19, size * .82, heading);
    }

    {
      const m = createModel(), {rod, box} = m;
      box(-4, 4, -3, 3, 0, 2.5, "stone");
      rod([0, 0, 1], [0, 0, 8], 1.9, "steel");
      rod([0, 0, 8], [0, 0, 9], 3, "dark");
      add("quay-bollard", m, 6, 12);
    }
    {
      const m = createModel(), {box, rod, oval} = m;
      for (const [u, v] of [[-10, -5], [6, 4], [10, -7]]) {
        box(u - 4, u + 4, v - 3, v + 3, 0, 4, "timber");
        for (let k = -2; k <= 2; k += 2) box(u + k - .5, u + k + .5, v - 3, v + 3, 4, 5, "rope");
      }
      oval(-3, 7, 2, 10, 5, 2.4, "myrtle");
      for (let i = -8; i <= 3; i += 3) rod([i, 5, 3], [i + 3, 10, 3], .75, "rope");
      add("nets-and-crates", m, 19, 8, true);
    }
    {
      const m = createModel(), {box, rod, oval} = m;
      for (const [u, v, h] of [[-13, 7, 6], [-3, 8, 10], [11, 6, 5]]) {
        box(u - 5, u + 5, v - 5, v + 5, 0, h, "timber");
        for (let i = -3; i <= 3; i += 3) box(u + i - .6, u + i + .6, v - 5, v + 5, h, h + 1, "rope");
        rod([u - 5, v - 5, 2], [u + 5, v - 5, 2], .7, "rope");
      }
      for (const [u, v, size] of [[-12, -7, 4], [4, -8, 5], [13, -5, 3.5]]) {
        oval(u, v, 2.6, 6, size, 2.5, "myrtle");
        for (let i = -4; i <= 4; i += 2) rod([u + i, v - size * .75, 3], [u + i + 1, v + size * .76, 3], .65, "rope");
      }
      add("fishing-gear-yard", m, 22, 14);
    }
    {
      const m = createModel(), {box, rod} = m;
      box(-10, 10, -7, 7, 3, 7, "timber");
      for (const side of [-1, 1]) for (const u of [-7, 7]) rod([u, side * 7, 3], [u, side * 9, 3], 3, "dark");
      box(-7, 0, -5, 5, 7, 11, "rope");
      rod([10, 0, 5], [15, 0, 6], .9, "steel");
      add("handcart", m, 17, 13);
    }
    for (const u of [135, 202, 252, 350, 394, 473, 558, 618, 676]) {
      place("quay-bollard", u, terrain.shore(u) - 9, 1, heading);
    }
    for (const [u, offset, size] of [[250, 70, .85], [374, 77, .91], [533, 75, 1.09], [608, 64, .94], [674, 87, 1.1]]) {
      place("nets-and-crates", u, terrain.shore(u) - offset, size, heading + 5);
    }
    for (const [u, v, size, angle] of [[405, 266, 1.3, 312], [469, 267, 1.15, 301], [575, 267, 1.35, 319], [625, 279, 1.1, 310]]) {
      place("fishing-gear-yard", u, v, size, angle, 0);
    }
    place("handcart", 505, 253, 1.2, heading + 12, 0);
    place("handcart", 1105, -120, 1.15, heading + 5, 0);

    // Pier heads, floating fishing craft and their mooring lines all share the same water datum.
    const {pierU, pierEnd} = terrain;
    for (const v of [344, 375, 407]) for (const side of [-1, 1]) place("quay-bollard", pierU + side * 14, v, .84, heading, -24);
    for (const [label, hull, cabin, length, beam] of [["blue-fishing-boat", "blue", true, 22, 7.8], ["red-fishing-boat", "red", false, 20, 7.1], ["white-fishing-boat", "white", true, 23, 8.2]]) {
      const m = createModel(), {box, rod} = m;
      for (let u = -length; u < length; u += 1.5) {
        const half = Math.max(1.3, beam * Math.sqrt(Math.max(0, 1 - ((u + .75) / (length + .5)) ** 2)));
        box(u, u + 1.6, -half * .70, half * .70, 0, 3, "dark");
        for (const side of [-1, 1]) {
          const e = side * half;
          box(u, u + 1.6, Math.min(e, e * .65), Math.max(e, e * .65), 2, 6, hull);
          box(u, u + 1.6, e - .6, e + .6, 6, 7.2, "white");
        }
      }
      box(-length + 2, 0, -beam * .6, beam * .6, 3, 5, "timber");
      if (cabin) {
        box(-8, 4, -5, 5, 6, 15, "white");
        box(3, 4.5, -4, 4, 10, 13, "glass");
        for (const side of [-1, 1]) box(-6, 2, side * 5 - .5, side * 5 + .5, 10, 13, "glass");
        box(-9, 5, -6, 6, 15, 16.8, hull);
        rod([-5, 0, 16], [-5, 0, 22], 1, "steel");
        rod([-10, 0, 21], [0, 0, 21], .8, "steel");
      } else {
        for (const u of [-9, 3, 12]) box(u, u + 2, -beam * .85, beam * .85, 5, 6.2, "timber");
        for (const side of [-1, 1]) rod([-9, side * 4, 5], [-9, side * 4, 13], .8, "steel");
        box(-14, -4, -5, 5, 13, 15, "ochre");
      }
      add(label, m, length + 3, cabin ? 24 : 18);
    }
    place("blue-fishing-boat", pierU - 37, 392, 1.23, heading + 90, waterLevel);
    place("red-fishing-boat", pierU + 37, 394, 1.22, heading - 90, waterLevel);
    place("white-fishing-boat", 493, terrain.shore(493) + 43, 1.25, heading + 4, waterLevel);
    for (const [label, a, b] of [
      ["blue-mooring", [pierU - 14, 407, 14], [pierU - 37, 415, 7]],
      ["red-mooring", [pierU + 14, 375, 14], [pierU + 37, 373, 7]],
      ["white-mooring", [473, terrain.shore(473) - 9, 15], [469, terrain.shore(493) + 43, 7]],
    ]) {
      const u = (a[0] + b[0]) / 2, v = (a[1] + b[1]) / 2, m = createModel(1, u, v);
      m.rod(a, b, 1.25, "timber");
      add(label, m, 32, 20, true);
      place(label, u, v, 1, heading, waterLevel);
    }
    // Small dressed blocks reinforce the ancient mole where it meets open water.
    for (const [u, v, size] of [[-64, 53, .8], [-39, 99, .85], [-12, 139, .9], [14, 186, .82], [42, 230, .78]]) {
      place("limestone-rocks", u, v, size, heading + 19);
    }
    return {assets, props};
  }

  function createFrames(renderer, fallback, assets) {
    const slots = ["iv", "ash", "ink", "red", "sun", "apr", "tea", "pink", "sea", "sky", "ice", "lil", "plum", "moss",
      "lime", "wood", "clay", "slate"];
    const entries = Object.entries(colors), names = new Map(entries.map(([name], i) => [name, slots[i]])), pixelColors = [0];
    for (const [, ramp] of entries) for (const hex of ramp) {
      const rgb = parseInt(hex.slice(1), 16);
      pixelColors.push((0xff000000 | (rgb & 255) << 16 | rgb & 0xff00 | rgb >>> 16) >>> 0);
    }
    const paint = parts => parts.map(part => part.replace(/\S+$/, name => names.get(name) ?? name));
    const models = new Map(assets.map(asset => [asset.label, {...asset, parts: paint(asset.parts), frames: new Map()}]));
    function frame(label, angle, size, stretch = 1) {
      const item = models.get(label);
      if (!item) return fallback(label, angle, size, stretch);
      const resolution = Math.max(.125, Math.min(1.6, Math.round(size / 1.35 * 8) / 8));
      const key = `${angle}/${resolution}/${stretch}`;
      if (!item.frames.has(key)) {
        const bounds = {radius: Math.ceil(item.bounds.radius * resolution * Math.max(1, stretch)) + 2,
          height: Math.ceil(item.bounds.height * resolution) + 2};
        const volume = renderer.sculpt(item.parts.join(";"), resolution, stretch, bounds), canvas = document.createElement("canvas");
        const depth = renderer.drawStack(canvas, {...volume, pixelColors}, angle, {depth: true, surface: item.surface});
        const pixels = canvas.getContext("2d").getImageData(0, 0, canvas.width, canvas.height).data;
        item.frames.set(key, {canvas, depth, pixels, resolution, angle, x: volume.frameHalf, y: volume.floor});
      }
      return item.frames.get(key);
    }
    return {frame, paint, pixelColors, models};
  }

  function fortStamp(renderer, camera, fort, paint, pixelColors) {
    const yaw = camera.heading * Math.PI / 180, du = fort.u - fort.sill;
    const side = -du * Math.sin(yaw), depth = du * Math.cos(yaw) * camera.pitch;
    const volume = renderer.sculpt(paint(fort.parts).join(";"), 1, 1, fort.bounds), canvas = document.createElement("canvas");
    renderer.drawStack(canvas, {...volume, pixelColors}, camera.heading);
    return (ctx, x, y, scale) => {
      const pixel = fort.unit * scale;
      ctx.drawImage(canvas, Math.round(x + side * scale - volume.frameHalf * pixel),
        Math.round(y + depth * scale - volume.floor * pixel), Math.round(canvas.width * pixel), Math.round(canvas.height * pixel));
    };
  }

  function waterMotion(ground, camera, terrain) {
    const yaw = camera.heading * Math.PI / 180, sin = Math.sin(yaw), cos = Math.cos(yaw), frac = x => x - Math.floor(x);
    return (ctx, view, seconds) => {
      if (seconds === null) return;
      const mask = ground.waterMask(ctx, view), {width, height, scale, middle} = view;
      ctx.save();
      ctx.fillStyle = "#d2ede7";
      for (let i = 0; i < 250; i++) {
        const u = -320 + 1640 * frac(i * .618 + seconds * .018);
        const v = terrain.shore(u) + 4 + 415 * frac(i * .371 + seconds * .006);
        for (let k = 0; k < 6; k++) {
          const x = Math.round(width / 2 + (-(u + k * 3 - 500) * sin - v * cos) * scale);
          const y = Math.round(middle + (((u + k * 3 - 500) * cos - v * sin) * camera.pitch - waterLevel) * scale);
          if (x < 0 || x >= width || y < 0 || y >= height || !mask[y * width + x]) continue;
          ctx.globalAlpha = .4 * Math.sin(Math.PI * (k + .5) / 6);
          ctx.fillRect(x, y, 1, 1);
        }
      }
      ctx.restore();
    };
  }

  const fort = castle(), terrain = harbourTerrain();
  registerRegionalField({
    country: "eu", id: 28, key: "cyprus", place: "キプロス",
    name: "パフォス旧港と中世の城",
    site: "カト・パフォス港の西端と考古公園へ続く海岸", landmark: "パフォス城",
    description: "パフォス旧港の古い防波堤に、方形の石造塔と十二の胸壁をもつ城が立つ。現存する塔はオスマン時代の再建を伝え、唯一のアーチ入口の上に銘板がある。城の先には石敷きの埠頭と漁港が続き、陸側の乾いた石灰岩地にはサランタ・コロネス城の遺構や古代の建物跡が残る。その先の高台に白い灯台が立つ。戦場では城前の防波堤と港の広場を広げ、港町と考古公園の距離、岸壁と灯台の高低差を縮めている。",
    sources: [
      ["パフォス観光局・パフォス中世城", "https://www.visitpafos.org.cy/points-of-interest/pafos-medieval-castle"],
      ["キプロス観光省・パフォス市街地図", "https://www.visitcyprus.com/wp-content/uploads/files/MAPS/CITY_TOUR_MAPS/Pafos_Map.pdf#page=2"],
      ["パフォス観光局・考古公園と灯台", "https://www.visitpafos.org.cy/a-proud-heritage/archaeological-sites/"],
      ["キプロス観光省・南西海岸の地質と自然", "https://www.visitcyprus.com/wp-content/uploads/2016/05/Petra_tou_Romiou_afigisi_en.pdf#page=2"],
      ["Paphos Life・港の航空写真", "https://www.paphoslife.com/film/paphos-harbour-250216"],
    ],
    terrain, fort: fort.parts, fortScale: fort.unit,
    build(art, {renderer, model, sceneryFrame}) {
      const {camera} = art, ground = terrain.build(renderer, camera), {assets, props} = scenery(terrain);
      const {frame, paint, pixelColors, models} = createFrames(renderer, sceneryFrame, assets);
      let baseZ;
      const support = {...ground, elevation(u, v) { return baseZ ?? ground.elevation(u, v); }};
      const scene = createFieldScenery(support, frame, terrain.color, camera.pitch);
      for (const item of models.values()) model(item.label, item.parts, heading, item.surface);
      for (const {label, u, v, size, angle, z} of props) { baseZ = z; scene.place(label, u, v, size, angle); }
      baseZ = undefined;
      const animate = waterMotion(ground, camera, terrain);
      return {...scene, terrain: ground, name: this.name, description: this.description, hasMotion: true,
        paintMotion(ctx, view, seconds) { scene.paintMotion(ctx, view, seconds); animate(ctx, view, seconds); },
        drawEnemyFort: fortStamp(renderer, camera, fort, paint, pixelColors)};
    },
  });
})();
