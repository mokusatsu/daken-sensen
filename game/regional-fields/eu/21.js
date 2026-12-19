"use strict";

(() => {

  const piranHeading = 309;
  const piranSill = 76;

  function piranModel(unit, originU, originV) {
    const parts = [];
    const point = (u, v, z) => [(originV - v) / unit, (u - originU) / unit, z / unit];
    function add(shape, values, material) {
      parts.push(`${shape} ${values.map(v => Number(v.toFixed(3))).join(" ")} ${material}`);
    }
    function box(u0, u1, v0, v1, z0, z1, material, round = 0) {
      add("b", [...point((u0 + u1) / 2, (v0 + v1) / 2, (z0 + z1) / 2),
        (v1 - v0) / (2 * unit), (u1 - u0) / (2 * unit), (z1 - z0) / (2 * unit), round / unit], material);
    }
    function rod(a, b, radius, material) {
      add("l", [...point(...a), ...point(...b), radius / unit], material);
    }
    function oval(u, v, z, ru, rv, rz, material) {
      add("e", [...point(u, v, z), rv / unit, ru / unit, rz / unit], material);
    }
    function taper(u, v, baseZ, height, lower, upper, depth, material) {
      add("t", [...point(u, v, baseZ), height / unit, lower / unit, upper / unit, depth], material);
    }
    return {parts, box, rod, oval, taper};
  }

  function piranTownHall() {
    // Old Town Hall of Piran (Občinska palača Piran) at u <= 76, central arcade open at v=-20..+20, z=0
    const u = -8, v = 0, unit = 1.65;
    const {parts, box} = piranModel(unit, u, v);
    const colors = {
      terracotta: ["#a36a55", "#c98c71", "#dfa88d"],
      istrian: ["#ccc4b2", "#e8e0ce", "#faf4e6"],
      istrianShade: ["#afa694", "#ccc3b0", "#e2dac6"],
      roofTile: ["#824b3c", "#b06f53", "#ce9271"],
      oldTile: ["#795346", "#a1775f", "#c3977d"],
      eaves: ["#705040", "#92715b", "#ad8b71"],
      creamTown: ["#b9aa8f", "#d3c4a6", "#e9dbbd"],
      inner: ["#2f2924", "#463d35", "#605449"],
      glass: ["#293a40", "#40575c", "#637d79"],
      lionGold: ["#b38d2e", "#d7ae44", "#f0cb66"],
    };

    function roof(ua, ub, va, vb, base, rise) {
      box(ua - 1, ub + 1, va - 1, vb + 1, base - 2.6, base + .8, "eaves");
      for (let k = 0; k < 5; k++) {
        const a = ua + k * 4.5, b = ub - k * 4.5, c = va + k * 3, d = vb - k * 3;
        const top = base + (k + 1) * rise;
        box(a, b, c, d, top - rise - .4, top, "roofTile");
        for (let x = c + (k % 2) * 5 + 5; x < d - 4; x += 15) {
          box(a, b, x, Math.min(d, x + 5.2), top - .8, top + 1.2, "oldTile");
        }
      }
      box((ua + ub) / 2 - 2.6, (ua + ub) / 2 + 2.6, va + 13, vb - 13,
        base + 5 * rise, base + 5 * rise + 2, "roofTile");
    }
    function frontWindow(u, v, z, w, h) {
      box(u - 1, u + 1, v - w - 2, v + w + 2, z - 1.4, z + h + 2.2, "istrian");
      box(u + .5, u + 1.9, v - w, v + w, z, z + h, "inner");
      box(u + 1.5, u + 2.5, v - 1, v + 1, z, z + h, "glass");
      box(u + 1.6, u + 3, v - w - 2.5, v + w + 2.5, z - 1.6, z + .4, "istrianShade");
    }

    // Street elevation and the clay roofs behind the town hall.
    box(-112, -12, -182, 182, 0, 42, "creamTown");
    box(-113, -11, -183, 183, 40.5, 43, "istrianShade");
    for (const side of [-1, 1]) {
      const edge = side * 182;
      box(-112, -11, edge - 1.7, edge + 1.7, 0, 5, "istrianShade");
      for (const x of [-97, -75, -53, -31]) {
        for (const z of [9, 26]) {
          box(x - 5.5, x + 5.5, edge - 1.3, edge + 1.3, z, z + 11, "istrianShade");
          box(x - 3.8, x + 3.8, edge - 2.5, edge + 2.5, z + 1, z + 10, "inner");
          box(x - .9, x + .9, edge - 3, edge + 3, z + 1, z + 10, "glass");
        }
      }
      box(-111, -13, edge - 1, edge + 1, 21, 23.5, "istrianShade");
    }
    for (const [a, b] of [[-181, -60], [-61, 60], [59, 181]]) {
      roof(-109, -15, a, b, 43, 2.2);
      box(-78, -69, a + 18, a + 26, 51, 61, "istrianShade");
      box(-79, -68, a + 17, a + 27, 59, 61, "eaves");
    }

    // 2. Symmetric NE (-v) & SW (+v) Neo-Renaissance Terracotta Wings with White Istrian Stone Cornices & Red Roofs
    for (const [va, vb] of [[-194, -56], [56, 194]]) {
      box(12, 74, va, vb, 0, 12, "istrianShade");    // Rusticated limestone ground arcade base
      box(12, 74, va, vb, 12, 24, "terracotta");     // Lower terracotta facade
      box(11, 75.5, va - 1, vb + 1, 24, 28, "istrian"); // Mid string-course cornice
      box(12, 74, va, vb, 28, 46, "terracotta");     // Upper terracotta facade
      box(11, 75.8, va - 1, vb + 1, 46, 50, "istrian"); // Eaves cornice
      const start = va + 14;
      for (let vw = start; vw <= vb - 14; vw += 21) {
        frontWindow(74, vw, 3, 5.6, 8);
        frontWindow(74, vw, 14, 4, 8);
        frontWindow(74, vw, 32, 4.2, 11);
      }
      for (const edge of [va, vb]) {
        for (let z = 1; z < 46; z += 6) {
          box(72.3, 75.7, edge - 4, edge + 4, z, z + 4.3, "istrianShade");
          box(13, 24 + (z % 12 ? 3 : 0), edge - 1.8, edge + 1.8, z, z + 4.3, "istrianShade");
        }
        for (const x of [33, 53]) for (const z of [14, 32]) {
          box(x - 5, x + 5, edge - 1.2, edge + 1.2, z, z + 11, "istrianShade");
          box(x - 3.6, x + 3.6, edge - 2, edge + 2, z + 1, z + 10, "inner");
        }
      }
      roof(15, 72, va + 2, vb - 2, 50, 2.2);
    }

    // 3. Central Projecting White Istrian Stone Portico & Gable Pediment (open center v=-20..+20, z=0..25)
    box(-38, 22, -56, 56, 0, 30, "inner");
    for (const [va, vb] of [[-58, -21], [21, 58]]) {
      box(22, 76, va, vb, 0, 32, "istrian");
    }
    box(22, 76.2, -23, 23, 25, 32, "istrian");
    box(8, 74, -56, 56, 32, 64, "istrian");
    box(71, 76, -55, 55, 30, 33, "istrianShade");
    box(71, 76, -56, 56, 60, 64, "istrianShade");
    for (const vw of [-40, 0, 40]) frontWindow(74, vw, 36, vw ? 6 : 10, 13);
    for (const side of [-1, 1]) {
      const edge = side * 21;
      for (let z = 2; z < 25; z += 5.5) box(72, 76, edge + side * 4 - 3, edge + side * 4 + 3, z, z + 3.8, "istrianShade");
    }
    box(74.4, 76.4, -7, 7, 50, 58, "lionGold"); // Winged Venetian St. Mark's Lion plaque & clock motif
    // Triangular gable pediment + terracotta peak
    for (let k = 0; k < 5; k++) {
      box(12, 73, -46 + k * 8, 46 - k * 8, 64 + k * 2.4, 67 + k * 2.4, "roofTile");
    }

    return {parts, colors, unit, u, v, sill: piranSill, bounds: {radius: 170, height: 68}};
  }

  function piranTerrain() {
    const cell = 4;
    const {clamp, hash, noise} = createFieldTerrainGrid();
    const yaw = piranHeading * Math.PI / 180;
    const sin = Math.sin(yaw), cos = Math.cos(yaw);
    const waterLevel = -8;

    const colors = {
      harborWater: "#4c889d",
      quayCoping: "#d1cabe",
      quayStone: "#c5b79f",
      quayWall: "#82796a",
      quayGutter: "#a99c8c",
      landing: "#ada18a",
      landingStep: "#9b8c77",
      plazaTile: "#e8e1cd",
      plazaRim: "#f1ead9",
      plazaJoint: "#d8ceba",
      bevel: "#b6ad9a",
      streetSett: "#b9b3a6",
      townApron: "#cfc5b3",
      alley: "#a89f90",
      alleySteps: "#bfb29c",
      vestibule: "#706657",
      retainingStone: "#aa9a82",
      exposedLimestone: "#a2997e",
      hillSoil: "#938b6d",
      hillsideGrass: "#7f8861",
      hillScrub: "#707d57",
      gardenStone: "#b7aa91",
      gardenSoil: "#958968",
      gardenGrass: "#848e5e",
    };
    const walkableMaterials = new Set([
      "plazaTile", "plazaRim", "plazaJoint", "bevel", "streetSett", "townApron", "alley", "vestibule",
      "quayStone", "quayCoping", "quayGutter",
    ]);
    const stoneSizes = {
      plazaTile: [37, 23], plazaRim: [32, 24], streetSett: [23, 14], townApron: [29, 18],
      alley: [21, 16], alleySteps: [27, 17], quayStone: [29, 17], quayCoping: [36, 16],
      landing: [29, 19], landingStep: [29, 18], retainingStone: [30, 15], gardenStone: [16, 10],
    };
    const streets = indexTerrainFeatures([
      {shape: "line", width: 23, points: [[-116, 212], [65, 215], [184, 185], [289, 140], [414, 127]]},
      {shape: "line", width: 26, points: [[657, 130], [804, 153], [927, 211], [1047, 262], [1263, 331]]},
      {shape: "line", width: 20, points: [[867, 44], [951, 62], [1024, 32], [1106, 44], [1298, 138]]},
      {shape: "line", width: 17, points: [[-138, -169], [102, -205], [270, -190], [457, -211], [630, -204], [895, -214], [1052, -168]]},
      {shape: "line", width: 11, points: [[237, -174], [259, -252], [257, -323], [280, -389], [315, -421]]},
      {shape: "line", width: 11, points: [[498, -173], [518, -248], [519, -328], [545, -388], [575, -396]]},
      {shape: "line", width: 12, points: [[754, -198], [775, -247], [782, -312], [756, -349], [739, -394]]},
      {shape: "line", width: 10, points: [[970, -172], [944, -255], [951, -310], [901, -373], [886, -448]]},
      {shape: "line", width: 6, points: [[250, -342], [220, -346], [198, -351], [182, -359]]},
      {shape: "line", width: 6, points: [[276, -384], [298, -383], [314, -380]]},
      {shape: "line", width: 7, points: [[796, -437], [808, -464], [800, -487]]},
      {shape: "line", width: 7, points: [[901, -374], [925, -390], [946, -399], [963, -405]]},
    ].map(line => ({...line, edge: 4})));
    const hillsideGardens = [
      {start: 87, end: 207, front: 343, skew: 0.08, tread: 22, base: 12, steps: 3},
      {start: 294, end: 414, front: 349, skew: -0.07, tread: 24, base: 12, steps: 3},
      {start: 423, end: 573, front: 413, skew: 0.30, tread: 24, base: 20, steps: 2},
      {start: 658, end: 830, front: 465, skew: -0.04, tread: 23, base: 24, steps: 2},
      {start: 817, end: 875, front: 376, skew: 0.07, tread: 21, base: 20, steps: 2},
      {start: 921, end: 1014, front: 398, skew: 0.07, tread: 21, base: 20, steps: 3},
    ];

    function ease(start, end, value) {
      const t = clamp((value - start) / (end - start), 0, 1);
      return t * t * (3 - 2 * t);
    }

    function shoreAt(u) {
      return 331 - 74 * ease(209, 294, u) + 11 * ease(341, 411, u) - 16 * ease(421, 505, u)
        + 29 * ease(662, 758, u) - 15 * ease(804, 929, u) + 129 * ease(954, 1184, u);
    }

    function hillsideGarden(u, d, z) {
      if (d < 334 || d > 515) return;
      for (const {start, end, front, skew, tread, base, steps} of hillsideGardens) {
        const along = u - start;
        const endSpace = Math.min(along, end - u);
        if (endSpace <= 0) continue;
        const depth = d - front - along * skew - 3 * Math.sin(along / 28);
        const reach = tread * steps;
        if (depth < 0 || depth >= reach) continue;
        const tier = Math.floor(depth / tread);
        const lip = depth - tier * tread < 7;
        const blend = ease(0, 11, endSpace) * (1 - ease(reach - 10, reach, depth));
        const shelf = base + (tier + 1) * 4;
        const material = lip || endSpace < 5 ? "gardenStone" :
          noise(u / 32, d / 19 + 5) > 0.47 ? "gardenGrass" : "gardenSoil";
        return {z: z + (shelf - z) * blend, material};
      }
    }

    function hillside(u, v, street) {
      const d = -v;
      const foot = 211 + 9 * Math.sin(u / 103);
      const upperFoot = 336 + 5 * Math.sin(u / 124);
      const low = 12 * ease(foot, 259, d);
      const high = 12 * ease(upperFoot, 382, d);
      const weathering = noise(u / 136, d / 128);
      const crown = (13 + 13 * weathering) * ease(473, 630, d);
      const z = low + high + crown;

      if (street) {
        const stepped = (d > foot && d < 248) || (d > upperFoot && d < 372);
        return {z, material: stepped ? "alleySteps" : "alley"};
      }
      if (u >= 82 && u <= 932 && d >= 253 && d <= upperFoot + 2) return {z, material: "townApron"};
      const churchFront = 395 - 16 * ease(520, 576, u) + 9 * ease(746, 810, u);
      if (u >= 522 && u <= 813 && d >= churchFront && d < 453 + 10 * ease(522, 610, u)) {
        return {z, material: d < churchFront + 6 ? "retainingStone" : "townApron"};
      }
      const garden = hillsideGarden(u, d, z);
      if (garden) return garden;
      if (d < foot) return {z, material: "streetSett"};
      if ((d < 259 && u > 65 && u < 961) || (d > upperFoot && d < upperFoot + 12 && u > 470 && u < 834)) {
        return {z, material: "retainingStone"};
      }
      if (u > 418 && u < 599 && d > 475 && d < 555) {
        const shoulder = 498 + (u - 418) * 0.17 + 8 * Math.sin(u / 32);
        const edge = Math.abs(d - shoulder);
        const fade = ease(418, 448, u) * (1 - ease(569, 599, u));
        if (edge < 10 * fade) return {z: z + 5 * fade * (1 - ease(2, 10, edge)), material: "exposedLimestone"};
      }
      const texture = weathering + noise(u / 34 + 18, v / 31) * 0.3;
      if (d < 409 && texture < 0.43) return {z, material: "exposedLimestone"};
      if (texture < 0.52) return {z, material: "hillSoil"};
      return {z, material: texture > 0.74 ? "hillScrub" : "hillsideGrass"};
    }

    function sample(u, v) {
      const coast = shoreAt(u) - v;

      // The existing breakwater branches from the paved quay.
      if (v >= 251 && v <= 336) {
        const connector = Math.abs(u - (744 + 31 * ease(267, 334, v)));
        if (connector < 13) return {z: 0, material: connector > 8 ? "quayCoping" : "quayStone"};
      }
      if (coast < 0) {
        const shallows = 1 - ease(12, 194, -coast);
        const tint = noise(u / 158, v / 123) * 1.25 + (noise(u / 23, v / 17) - 0.5) * 0.46;
        return {z: waterLevel, material: "harborWater", light: 1.5 + shallows * 2.4 + tint};
      }

      const steps = Math.abs(u - 489);
      if (steps < 34 && coast <= 21) {
        if (steps > 29) return {z: 0, material: "quayCoping"};
        if (coast <= 8) return {z: -4, material: "landingStep"};
        return {z: 0, material: "landing"};
      }
      if (coast <= 8) return {z: 0, material: "quayCoping"};
      const quayWidth = 32 + 20 * (1 - ease(211, 302, u)) + 11 * ease(835, 1070, u);
      if (coast < quayWidth) return {z: 0, material: "quayStone"};
      if (coast < quayWidth + 5) return {z: 0, material: "quayGutter"};

      const street = streets(u, v).some(path => path.weight(u, v) > 0.26);
      if (v < -197) return hillside(u, v, street);
      if (u >= -26 && u <= piranSill && Math.abs(v) <= 22) return {z: 0, material: "vestibule"};

      // Tartinijev trg: pale Istrian slabs framed by a cut-stone rim and darker street setts.
      const du = u - 523;
      const x = du / 391, y = (v + 5 + du * 0.022) / 151;
      const ellipse = x * x + y * y;
      if (ellipse < 1.13) {
        const inset = (1 - ellipse) / (2 * Math.hypot(x / 391, y / 151));
        if (inset > 0 && inset <= 8) return {z: 0, material: "plazaRim"};
        if ((inset > 12 && inset <= 18) || (inset > 18 && Math.abs(du + 17 + v * 0.06) < 5)) {
          return {z: 0, material: "plazaJoint"};
        }
        if (inset > 0) return {z: 0, material: "plazaTile"};
        if (inset > -5) return {z: 0, material: "bevel"};
      }

      if (street || (u < 117 + 28 * (1 - ease(62, 209, Math.abs(v))) && Math.abs(v) < 219) ||
          Math.hypot((u - 170) / 67, (v - 274) / 43) < 1 || Math.hypot((u - 1078) / 62, v / 42) < 1) {
        return {z: 0, material: "townApron"};
      }
      return {z: 0, material: "streetSett"};
    }

    function stoneLight(u, v, width, length) {
      const row = Math.floor(v / length);
      const along = u + (row & 1) * width / 2;
      const column = Math.floor(along / width);
      const joint = along - column * width < 3 || v - row * length < 3;
      const tone = hash(column, row) - 0.5;
      return joint ? -1.15 + tone * 0.75 : tone * 1.7;
    }

    const shadeSteps = [0.895, 0.935, 0.972, 1, 1.035, 1.073, 1.112];
    const terrain = {
      base: "land",
      color: colors.streetSett,
      floorColor: colors.plazaTile,
      colors,
      shadeSteps,
      walkableMaterials,
      shoreAt,
      waterLevel,
      sample,
      isWater(u, v) { return sample(u, v).material === "harborWater"; },
      elevation(u, v) { return Math.round(sample(u, v).z / cell) * cell; },
      features: [{
        shape: "area",
        material: "streetSett",
        level: 0,
        points: [[38, -197], [966, -197], [966, 208], [38, 208]]
          .map(([u, v]) => [-(u - 500) * sin - v * cos, (u - 500) * cos - v * sin]),
      }],
      build(renderer, camera) {
        const half = 546, width = 2 * half + 1, area = width * width, origin = 24;
        const grid = {...createFieldTerrainGrid(), cell, half, width, area};
        const palette = {}, values = {}, names = [];
        for (const [name, hex] of Object.entries(colors)) {
          const n = Number.parseInt(hex.slice(1), 16), c = [n >>> 16, n >>> 8 & 255, n & 255];
          values[name] = shadeSteps.map(s => c.reduce((acc, x) => (acc << 8) | Math.min(255, Math.round(x * s)), 0));
          const first = palette[name] = grid.ramp(...values[name]);
          values[name].forEach((_, i) => { names[first + i] = name; });
        }
        const heights = new Uint8Array(area), tops = new Uint8Array(area), faces = new Uint8Array(area), raw = new Float32Array(area);
        let highest = origin;
        for (let row = 0; row < width; row++) {
          const u = 500 + (row - half) * cell;
          for (let col = 0; col < width; col++) {
            const i = row * width + col, v = (half - col) * cell;
            const {z, material, light} = sample(u, v);
            raw[i] = z;
            heights[i] = origin + Math.round(z / cell);
            highest = Math.max(highest, heights[i]);
            const stone = stoneSizes[material];
            const texture = stone ? stoneLight(u, v, ...stone) : (noise(u / 58, v / 47) - 0.5) * 2;
            tops[i] = palette[material] + Math.round(light ?? 3 + texture);
          }
        }
        for (let row = 0; row < width; row++) for (let col = 0; col < width; col++) {
          const i = row * width + col, z = raw[i], m = names[tops[i]];
          const du = ((row + 1 < width ? raw[i + width] : z) - (row ? raw[i - width] : z)) / (2 * cell);
          const dv = ((col ? raw[i - 1] : z) - (col + 1 < width ? raw[i + 1] : z)) / (2 * cell);
          const wet = m === "harborWater";
          const slope = wet ? 0 : clamp(Math.round((du * 0.72 - dv * 0.39) * 2.2), -2, 2);
          tops[i] = palette[m] + clamp(tops[i] - palette[m] + slope, 0, shadeSteps.length - 1);
          const side = !wet && raw[i] <= 0 ? "quayWall" : m === "gardenStone" ? "retainingStone" : m;
          faces[i] = palette[side] + clamp(2 + slope, 0, shadeSteps.length - 1);
        }
        const surface = {
          ...renderer,
          drawStack(canvas, volume, angle, options) {
            return renderer.drawStack(canvas, volume, angle, {...options, surface: true});
          },
        };
        const baked = bakeFieldTerrain(surface, camera, grid, origin, heights, tops, highest, (_r, _c, i) => faces[i]);
        const waterColorSet = new Set(values.harborWater);
        let maskCache;
        baked.waterMask = scene => {
          if (maskCache?.width === scene.width && maskCache?.height === scene.height) return maskCache;
          const probe = document.createElement("canvas");
          probe.width = scene.width;
          probe.height = scene.height;
          const pctx = probe.getContext("2d", {willReadFrequently: true});
          baked.draw(pctx, scene);
          const data = new Uint32Array(pctx.getImageData(0, 0, scene.width, scene.height).data.buffer);
          const pixels = new Uint8Array(data.length);
          for (let i = 0; i < data.length; i++) {
            const c = data[i];
            const rgb = ((c & 255) << 16) | (c & 0xff00) | ((c >>> 16) & 255);
            if (waterColorSet.has(rgb)) pixels[i] = 1;
          }
          maskCache = {width: scene.width, height: scene.height, pixels};
          return maskCache;
        };
        baked.materialAt = (u, v) => {
          const row = Math.round((u - 500) / cell) + half, col = half - Math.round(v / cell);
          return row >= 0 && row < width && col >= 0 && col < width ? names[tops[row * width + col]] : null;
        };
        return baked;
      },
    };
    return {terrain};
  }

  function piranAssets(terrain) {
    const colors = {
      venetianRed: ["#984b40", "#b76b5a", "#d38673"],
      istrian: ["#ccc4b2", "#e8e0ce", "#faf4e6"],
      quayStone: ["#afa796", "#cdc4b0", "#e2dac6"],
      terracotta: ["#b27f69", "#ce9b81", "#e6b9a1"],
      ochreTown: ["#b29666", "#d1b37e", "#e9cea2"],
      creamTown: ["#bfb092", "#d5c6a6", "#eddfbf"],
      roofTile: ["#824936", "#a96950", "#c58b6e"],
      roofOld: ["#785343", "#9d7760", "#b99177"],
      eaves: ["#6a4e3e", "#896b56", "#aa8c72"],
      shutter: ["#344e42", "#4e6c58", "#6b8871"],
      inner: ["#35352e", "#524e42", "#746b59"],
      stoneWeather: ["#9d9381", "#b8ae99", "#d0c6b0"],
      boatWood: ["#5c3d28", "#7d543a", "#9c6d4e"],
      boatBlue: ["#2d4a60", "#3e627e", "#567d9a"],
      cabinWhite: ["#d2cab8", "#ece4d2", "#f9f3e6"],
      spireSlate: ["#62686b", "#7f878b", "#9ca4a8"],
      bronze: ["#323b36", "#49544e", "#64726a"],
      pineLeaf: ["#345232", "#486b42", "#5f8556"],
      trunk: ["#4d3b2e", "#6b5241", "#8b6d56"],
      glass: ["#293943", "#455a5e", "#637d78"],
      lanternRed: ["#8b3228", "#b34337", "#d15c4e"],
      oliveLeaf: ["#4f6547", "#708765", "#97a688"],
      cypressLeaf: ["#354d36", "#486644", "#648058"],
      scrubLeaf: ["#5b6541", "#78864e", "#9da16a"],
    };

    const assets = [];
    const props = [];

    function facade(m, ua, ub, va, vb, height, wall, roof, style) {
      const {box, rod} = m;
      const w = ub - ua, d = vb - va;
      box(ua, ub, va, vb, 0, height, wall);
      box(ua - .5, ub + .5, va - .5, vb + .5, 0, 3.4, "stoneWeather");
      for (let z = 4; z < height - 3; z += 6.5) {
        const step = Math.round(z / 6.5) % 2 ? 4.5 : 2.7;
        box(ua - .3, ub + .3, va - .8, va + step, z, z + 3.7, "quayStone");
        box(ua - .3, ub + .3, vb - step, vb + .8, z, z + 3.7, "quayStone");
      }
      const frontColumns = w > 64 ? [.18, .5, .82] : [.28, .73];
      const sideColumns = d > 44 ? [.25, .72] : [.52];
      for (const z of height > 45 ? [14, 29, 43] : [13, 27]) {
        if (z + 9 > height - 1) continue;
        for (const f of frontColumns) {
          const x = ua + w * f;
          box(x - 4.3, x + 4.3, vb - .8, vb + 1.2, z - 1.3, z + 10.7, "istrian");
          box(x - 2.8, x + 2.8, vb + .2, vb + 2.3, z, z + 9, "inner");
          box(x - 6, x - 3.2, vb + .3, vb + 2.7, z, z + 9, "shutter");
          box(x + 3.2, x + 6, vb + .3, vb + 2.7, z, z + 9, "shutter");
          box(x - 5, x + 5, vb + .5, vb + 3, z - 1.4, z + .6, "istrian");
        }
        for (const f of sideColumns) {
          const y = va + d * f;
          box(ub - .8, ub + 1.2, y - 4.2, y + 4.2, z - 1.3, z + 10.7, "quayStone");
          box(ub + .2, ub + 2.4, y - 2.7, y + 2.7, z, z + 9, "inner");
          box(ub + .5, ub + 2.7, y - 5.6, y - 3.3, z, z + 9, "shutter");
          box(ub + .5, ub + 2.7, y + 3.3, y + 5.6, z, z + 9, "shutter");
        }
      }
      if (style === "shop") {
        for (const f of frontColumns) {
          const x = ua + w * f;
          box(x - 6.2, x + 6.2, vb - .8, vb + 1.6, 1, 12.3, "quayStone");
          box(x - 4.8, x + 4.8, vb + .7, vb + 2.4, 1, 10, "inner");
          box(x - 5.5, x + 5.5, vb + .9, vb + 3.1, 11, 13, "eaves");
        }
        box(ua + 2, ub - 2, vb + 1.8, vb + 5.8, 12, 14, "roofOld");
      } else {
        const x = ua + w * .25;
        box(x - 4.5, x + 4.5, vb - 1, vb + 1.4, 1, 12, "quayStone");
        box(x - 3, x + 3, vb + .6, vb + 2.5, 1, 10.5, "inner");
      }
      box(ub -.6, ub + 2, va + d * .35, va + d * .57, 1, 10, "inner");
      box(ua - 1, ub + 1, va - 1, vb + 1, height - 2, height + 1, "istrian");
      box(ua - 2, ub + 2, va - 2, vb + 2, height + .5, height + 2.6, "eaves");
      for (let k = 0; k < 6; k++) {
        const a = ua - 2 + k * 1.4, b = ub + 2 - k * 1.4;
        const c = va - 2 + k * d / 13, e = vb + 2 - k * d / 13, top = height + 4.6 + k * 2.2;
        box(a, b, c, e, top - 2.3, top, roof);
        for (let x = a + 4 + (k % 2) * 2; x < b - 3; x += 7) {
          const tint = Math.sin(x * 2.1 + k * 4.7) > .2 ? "roofOld" : "roofTile";
          rod([x, c, top], [x, e, top], .72, tint);
        }
      }
      rod([ua + 7, (va + vb) / 2, height + 16], [ub - 7, (va + vb) / 2, height + 16], 1.5, "roofTile");
      box(ua + w * .33 - 3, ua + w * .33 + 3, va + d * .28 - 3, va + d * .28 + 3,
        height + 6, height + 18, "quayStone");
      box(ua + w * .33 - 4, ua + w * .33 + 4, va + d * .28 - 4, va + d * .28 + 4,
        height + 16, height + 18.4, "eaves");
    }

    // 1. Venečanka (Venetian Gothic Red House corner facade)
    {
      const m = piranModel(1.25, 0, 0), {box} = m;
      facade(m, -40, 40, -24, 24, 31, "venetianRed", "roofTile", "shop");
      for (const wx of [-18, -6, 6, 18]) {
        box(wx - 5, wx + 5, 24, 26, 16, 29, "istrian");
        box(wx - 3.2, wx + 3.2, 25, 27.4, 16, 25.8, "inner");
        box(wx - 1.8, wx + 1.8, 25.4, 27.4, 25.7, 28.2, "inner");
      }
      box(-24, 24, 24, 31, 15, 17, "istrian");
      for (let x = -22; x <= 22; x += 7) box(x - 1.3, x + 1.3, 29, 31, 17, 22, "istrian");
      box(-24, 24, 28.6, 31.5, 22, 24, "istrian");
      assets.push({label: "venetian-house", parts: m.parts, colors, lattice: true, bounds: {radius: 47, height: 42}});
    }

    // 2. Harbor Stone Bollard
    {
      const m = piranModel(0.85, 0, 0);
      m.taper(0, 0, 0, 5.5, 3.6, 3.0, 1.0, "quayStone");
      m.oval(0, 0, 5.8, 3.2, 3.2, 1.8, "istrian");
      assets.push({label: "bollard", parts: m.parts, colors, lattice: true, bounds: {radius: 8, height: 10}});
    }

    // Flat-bottomed batana and the blue cabin fishing boat.
    function boat(label, length, beam, hull, cabin) {
      const m = piranModel(1.2, 0, 0), {box, rod} = m;
      for (let x = -length / 2; x < length / 2; x += length / 10) {
        const end = x + length / 10 + .3, t = (x + end) / length;
        const half = beam * .5 * Math.sqrt(Math.max(.08, 1 - t * t));
        box(x, end, -half * .78, half * .78, 0, 3, hull);
        box(x, end, -half, half, 2.5, 6.6, hull);
        box(x, end, -half, -half + 2.3, 6.3, 8, "cabinWhite");
        box(x, end, half - 2.3, half, 6.3, 8, "cabinWhite");
        box(x, end, -half + 1.8, half - 1.8, 5.4, 6.6, "boatWood");
      }
      if (cabin) {
        box(-19, 2, -7, 7, 6.6, 15, "cabinWhite");
        box(-15, -1, 6.3, 8, 9, 13, "glass");
        box(.9, 2.9, -5, 5, 9, 13, "glass");
        box(-20, 3, -8, 8, 14.3, 16.2, "boatBlue");
      } else {
        for (const x of [-12, 10]) box(x - 2, x + 2, -beam * .34, beam * .34, 6.5, 8.6, "cabinWhite");
      }
      rod([7, 0, 7], [7, 0, 27], 1.3, "trunk");
      rod([7, 0, 12], [-10, 0, 12], 1.05, "cabinWhite");
      assets.push({label, parts: m.parts, colors, lattice: true, bounds: {radius: 40, height: 27}});
    }
    boat("batana-boat", 64, 24, "boatWood", false);
    boat("fishing-boat", 70, 26, "boatBlue", true);

    // 5. Mandrač Harbor Pier & Red-topped Lantern Tower
    {
      const m = piranModel(1.4, 0, 0);
      m.box(-64, 64, -14, 14, 0, 8, "quayStone");
      for (let x = -62; x < 60; x += 10) m.box(x, x + 8, 13, 15, 0, 5, "stoneWeather");
      m.box(-64, 64, -15, 15, 7, 9, "istrian");
      m.taper(48, 0, 8, 16, 7.5, 6.2, 1.0, "istrian");
      m.box(42, 54, -6, 6, 22, 25, "quayStone");
      m.box(43, 53, -5.5, 5.5, 25, 30, "glass");
      m.taper(48, 0, 30, 5, 7, 2.2, 1.0, "lanternRed");
      assets.push({label: "harbor-pier", parts: m.parts, colors, lattice: true, bounds: {radius: 58, height: 30}});
    }

    // Narrow pastel houses share courtyard passages, with individual eaves and rooflines.
    for (const [tag, houses] of [
      ["townhouse-ochre", [[-44, -8, -22, 23, 51, "ochreTown", "roofTile", "door"], [-6, 44, -31, 18, 38, "creamTown", "roofOld", "shop"]]],
      ["townhouse-cream", [[-43, 7, -29, 25, 42, "creamTown", "roofTile", "shop"], [10, 44, -19, 30, 53, "terracotta", "roofOld", "door"]]],
      ["townhouse-terra", [[-45, -6, -26, 26, 46, "terracotta", "roofOld", "door"], [2, 43, -32, 14, 35, "ochreTown", "roofTile", "door"]]],
      ["townhouse-tall", [[-40, 3, -22, 26, 54, "creamTown", "roofOld", "door"], [5, 39, -24, 23, 44, "venetianRed", "roofTile", "shop"]]],
      ["townhouse-court", [[-45, 2, -26, 30, 39, "ochreTown", "roofTile", "door"], [9, 43, -30, 10, 48, "creamTown", "roofOld", "door"]]],
      ["townhouse-stair", [[-42, -11, -25, 18, 43, "creamTown", "roofTile", "door"], [-8, 43, -29, 25, 51, "ochreTown", "roofOld", "shop"]]],
    ]) {
      const m = piranModel(1.35, 0, 0);
      for (const house of houses) facade(m, ...house);
      assets.push({label: tag, parts: m.parts, colors, lattice: true, bounds: {radius: 49, height: 58}});
    }

    // 7. St. George's Parish Church Nave (on hill ridge z=24)
    {
      const m = piranModel(1.5, 0, 0), {box, rod} = m;
      box(-72, 72, -32, 32, 0, 28, "istrian");
      box(-73, 73, -33, 33, 0, 4, "quayStone");
      for (const x of [-61, -38, -15, 8, 31, 54]) {
        box(x - 3, x + 3, 31, 36, 0, 27, "quayStone");
        if (x === 54) continue;
        box(x + 7, x + 17, 31, 34, 9, 23, "stoneWeather");
        box(x + 9, x + 15, 33, 35, 10, 20, "inner");
        box(x + 10.5, x + 13.5, 33, 35, 20, 23, "inner");
      }
      box(71, 74, -9, 9, 0, 17, "stoneWeather");
      box(73, 75, -6, 6, 1, 14, "inner");
      box(71, 74, -6, 6, 18, 26, "stoneWeather");
      box(73, 75, -3.7, 3.7, 20, 24, "glass");
      box(-73, 73, -34, 34, 27, 31, "quayStone");
      for (let k = 0; k < 6; k++) {
        const v = 33 - k * 5, top = 33 + k * 2.6;
        box(-73, 73, -v, v, top - 2.8, top, "roofTile");
        for (let x = -68 + k % 2 * 3; x < 69; x += 8) rod([x, -v, top], [x, v, top], .9, "roofOld");
      }
      rod([-73, 0, 47], [73, 0, 47], 1.7, "roofTile");
      assets.push({label: "st-george-church", parts: m.parts, colors, lattice: true, bounds: {radius: 62, height: 39}});
    }

    // 8. Piran St. Mark Venetian Campanile (bell tower scaled cleanly inside normal & compact frames!)
    {
      const m = piranModel(1.3, 0, 0);
      m.box(-18, 18, -18, 18, 0, 50, "istrian");
      m.box(-19.5, 19.5, -19.5, 19.5, 0, 4, "quayStone");
      for (let z = 4; z < 49; z += 6) {
        const w = z % 12 === 4 ? 7 : 4.5;
        for (const v of [-18, 18]) {
          m.box(17 - w, 18.8, v - .7, v + .7, z, z + 4, "quayStone");
          m.box(v - .7, v + .7, 17 - w, 18.8, z, z + 4, "quayStone");
        }
      }
      for (const z of [10, 35]) {
        m.box(-2.7, 2.7, 17.3, 19.6, z, z + 8, "inner");
        m.box(17.3, 19.6, -2.7, 2.7, z, z + 8, "inner");
      }
      m.box(-19.5, 19.5, -19.5, 19.5, 48, 52, "quayStone");
      // Arch belfry stage
      m.box(-13, 13, -13, 13, 52, 65, "inner");
      for (const x of [-13, 13]) for (const y of [-13, 13]) m.box(x - 2.8, x + 2.8, y - 2.8, y + 2.8, 52, 65, "istrian");
      m.box(-2.2, 2.2, 11, 16, 52, 63, "istrian");
      m.box(11, 16, -2.2, 2.2, 52, 63, "istrian");
      m.box(-16, 16, -16, 16, 63, 66, "quayStone");
      // Octagonal pyramidal spire & archangel finial
      m.taper(0, 0, 65, 16, 12, 1.5, 1.0, "spireSlate");
      m.oval(0, 0, 82, 2.5, 2.5, 2.5, "bronze");
      assets.push({label: "piran-campanile", parts: m.parts, colors, lattice: true, bounds: {radius: 32, height: 74}});
    }

    // 9. Giuseppe Tartini Monument Statue (behind ally fort u=1078)
    {
      const m = piranModel(1.1, 0, 0), {box, rod, oval} = m;
      box(-14, 14, -14, 14, 0, 3.4, "quayStone");
      box(-10.5, 10.5, -10.5, 10.5, 3.4, 12, "istrian");
      box(-12, 12, -12, 12, 11.2, 14.2, "quayStone");
      box(-5.5, 5.5, 10.1, 11.6, 6, 10, "bronze");
      box(10.1, 11.6, -5, 5, 6, 10, "bronze");
      box(-3.9, 4, -3, 3, 14, 16, "bronze");
      rod([-2, .4, 16], [-1.5, .4, 24], 2.1, "bronze");
      rod([2, 1, 16], [1.5, .2, 24], 2.1, "bronze");
      oval(0, 0, 24.8, 4.1, 2.7, 6.1, "bronze");
      oval(0, .2, 32, 2.7, 2.6, 3, "bronze");
      rod([-2.5, 1, 28], [-6, 4, 25], 1.65, "bronze");
      rod([2.5, 0, 28], [5.8, 4, 26], 1.65, "bronze");
      rod([-5.5, 4, 25], [-4, 5.2, 30], 1.35, "bronze");
      assets.push({label: "tartini-statue", parts: m.parts, colors, lattice: true, bounds: {radius: 18, height: 34}});
    }

    // 10. St. George Slope Pine Tree
    {
      const m = piranModel(1.25, 0, 0);
      m.taper(0, 0, 0, 18, 3.0, 2.2, 1.0, "trunk");
      m.oval(0, 0, 22, 14, 14, 8, "pineLeaf");
      assets.push({label: "slope-pine", parts: m.parts, colors, bounds: {radius: 18, height: 28}});
    }

    // Silver olive crowns and low scrub sit on the enclosed hillside plots.
    {
      const m = piranModel(1, 0, 0);
      m.taper(0, 0, 0, 13, 3.2, 2.0, 1.0, "trunk");
      m.rod([0, 0, 7], [-7, 3, 17], 1.9, "trunk");
      m.rod([0, 0, 9], [8, -3, 18], 1.7, "trunk");
      m.oval(-8, 3, 17, 9, 9, 5, "oliveLeaf");
      m.oval(7, -4, 19, 10, 8, 6, "oliveLeaf");
      m.oval(-1, -1, 22, 8, 8, 5, "oliveLeaf");
      assets.push({label: "garden-olive", parts: m.parts, colors, bounds: {radius: 20, height: 29}});
    }
    {
      const m = piranModel(1, 0, 0);
      m.taper(0, 0, 0, 15, 2.1, 1.7, 1.0, "trunk");
      m.oval(0, 0, 18, 6.4, 6.0, 12, "cypressLeaf");
      m.oval(1, -1, 27, 4.8, 4.2, 10.5, "cypressLeaf");
      m.taper(1, -1, 26, 15, 3.4, 0.8, 1.0, "cypressLeaf");
      assets.push({label: "garden-cypress", parts: m.parts, colors, bounds: {radius: 10, height: 43}});
    }
    {
      const m = piranModel(1, 0, 0);
      m.oval(-5, 1, 4, 8, 5.5, 4, "scrubLeaf");
      m.oval(4, -1, 6, 8.5, 6, 6, "scrubLeaf");
      m.oval(11, 2, 3, 5, 4, 3, "oliveLeaf");
      assets.push({label: "garden-scrub", parts: m.parts, colors, surface: true, bounds: {radius: 17, height: 13}});
    }

    // Benečanka and the moorings on the present harbor.
    props.push({label: "venetian-house", at: [[155, 291, 1.1, piranHeading, null, 1, 0]]});
    for (const bu of [265, 345, 425, 525, 625, 725, 825]) {
      props.push({label: "bollard", at: [[bu, terrain.shoreAt(bu) - 9, 0.9, piranHeading, null, 1, 0]]});
    }
    props.push({label: "batana-boat", at: [[340, 310, 1.18, piranHeading, null, 1, terrain.waterLevel]]});
    props.push({label: "fishing-boat", at: [[625, 308, 1.22, piranHeading, null, 1, terrain.waterLevel]]});
    props.push({label: "harbor-pier", at: [[842, 338, 1.38, piranHeading, null, 1, terrain.waterLevel]]});
    for (const [label, bu, bv, pu] of [["batana-line", 364, 308, 345], ["fishing-line", 652, 308, 625]]) {
      const pv = terrain.shoreAt(pu) - 9, u = (bu + pu) / 2, v = (bv + pv) / 2;
      const m = piranModel(1, u, v);
      m.rod([bu, bv, 7], [pu, pv, 4 - terrain.waterLevel], 1, "trunk");
      assets.push({label, parts: m.parts, colors, lattice: true, surface: true, bounds: {radius: 54, height: 16}});
      props.push({label, at: [[u, v, 1, piranHeading, null, 1, terrain.waterLevel]]});
    }

    // Cluster 3: 奥 (-v, SE rising hill): 6 Istrian townhouses, St. George Church, Campanile, pines
    const townTypes = ["townhouse-ochre", "townhouse-cream", "townhouse-terra", "townhouse-tall", "townhouse-court", "townhouse-stair"];
    [195, 325, 455, 585, 715, 845].forEach((tu, idx) => {
      props.push({label: townTypes[idx], at: [[tu, -296, 1.28, piranHeading, null, 1, terrain.elevation(tu, -296)]]});
    });
    props.push({label: "st-george-church", at: [[608, -420, 1.48, piranHeading, null, 1, terrain.elevation(608, -420)]]});
    props.push({label: "piran-campanile", at: [[745, -419, 1.32, piranHeading, null, 1, terrain.elevation(745, -419)]]});
    for (const [tu, tv, sz] of [[420, -395, 1.16], [835, -395, 1.2], [930, -375, 1.12]]) {
      props.push({label: "slope-pine", at: [[tu, tv, sz, piranHeading, null, 1, terrain.elevation(tu, tv)]]});
    }

    function plant(label, positions) {
      props.push({label, at: positions.map(([u, v, size, angle = piranHeading]) =>
        [u, v, size, angle, null, 1, terrain.elevation(u, v)])});
    }
    plant("garden-olive", [[120, -364, 0.92, 288], [166, -395, 1.04], [326, -362, 0.96, 328],
      [353, -391, 1.08], [391, -408, 0.89, 285], [452, -436, 1.06], [465, -486, 1.04, 329],
      [496, -502, 0.8, 309], [507, -464, 1.18, 296], [540, -515, 0.99, 323],
      [681, -485, 0.88], [755, -489, 1.02, 325],
      [862, -409, 0.84, 294], [974, -433, 0.97, 322]]);
    plant("garden-cypress", [[840, -426, 0.94], [932, -428, 1.04]]);
    plant("garden-scrub", [[109, -386, 0.85], [143, -374, 0.92], [188, -388, 1.03],
      [318, -399, 0.91], [360, -367, 0.97], [377, -395, 0.86], [398, -365, 0.9], [429, -417, 0.94],
      [437, -425, 0.97], [449, -455, 0.92], [482, -462, 1.05], [493, -448, 0.89],
      [452, -481, 0.85], [479, -499, 1.04], [506, -516, 0.95], [521, -471, 1.0],
      [533, -485, 0.87], [546, -525, 0.96], [560, -481, 1.09],
      [662, -477, 0.9], [702, -486, 1.03], [722, -480, 0.86], [766, -501, 0.99], [786, -481, 0.92],
      [826, -409, 0.94], [851, -391, 0.79], [874, -418, 0.88],
      [943, -420, 0.87], [965, -421, 0.86], [981, -455, 1.06], [996, -429, 0.9]]);

    // Axis end behind ally fort: Giuseppe Tartini Monument
    props.push({label: "tartini-statue", at: [[1078, 0, 1.15, piranHeading, null, 1, 0]]});

    return {assets, props};
  }

  function piranFrames(renderer, fallback, assets) {
    const slots = ["iv", "ash", "ink", "red", "sun", "apr", "tea", "pink", "sea", "sky", "ice", "lil", "plum",
      "moss", "lime", "wood", "clay", "slate", "deep", "steel", "foam", "gold", "gum", "berry", "tan"];
    const palettes = new Map();
    function paint(parts, colors) {
      if (!colors) return {parts};
      if (!palettes.has(colors)) {
        const entries = Object.entries(colors);
        if (entries.length > slots.length) throw new RangeError("ピランの色数が上限を超えました");
        const names = new Map(entries.map(([name], i) => [name, slots[i]]));
        const pixels = [0];
        for (const [, ramp] of entries) for (const hex of ramp) {
          const rgb = Number.parseInt(hex.slice(1), 16);
          pixels.push((0xff000000 | (rgb & 255) << 16 | rgb & 0xff00 | rgb >>> 16) >>> 0);
        }
        palettes.set(colors, {names, pixels});
      }
      const {names, pixels} = palettes.get(colors);
      return {parts: parts.map(part => part.replace(/\S+$/, name => names.get(name) ?? name)), pixelColors: pixels};
    }
    const models = new Map(assets.map(asset => [asset.label, {...asset, ...paint(asset.parts, asset.colors), frames: new Map()}]));
    function frame(label, angle, size, stretch = 1) {
      const item = models.get(label);
      if (!item) return fallback(label, angle, size, stretch);
      const pixel = item.lattice ? 1.25 : 1.55;
      const resolution = Math.max(0.125, Math.min(1.6, Math.round(size / pixel * 8) / 8));
      const key = `${angle}/${resolution}/${stretch}`;
      if (!item.frames.has(key)) {
        const bounds = {
          radius: Math.ceil((item.bounds?.radius ?? 35) * resolution * Math.max(1, stretch)) + 2,
          height: Math.ceil((item.bounds?.height ?? 63) * resolution) + 2,
        };
        const volume = renderer.sculpt(item.parts.join(";"), resolution, stretch, bounds);
        const canvas = document.createElement("canvas");
        const depth = renderer.drawStack(canvas, {...volume, pixelColors: item.pixelColors}, angle, {depth: true, surface: item.surface});
        const pixels = canvas.getContext("2d").getImageData(0, 0, canvas.width, canvas.height).data;
        item.frames.set(key, {canvas, depth, pixels, resolution, angle, x: volume.frameHalf, y: volume.floor});
      }
      return item.frames.get(key);
    }
    return {frame, paint, models};
  }

  function piranFortStamp(renderer, camera, fort, paint) {
    const yaw = camera.heading * Math.PI / 180, du = fort.u - fort.sill, dv = fort.v;
    const side = -du * Math.sin(yaw) - dv * Math.cos(yaw);
    const depth = (du * Math.cos(yaw) - dv * Math.sin(yaw)) * camera.pitch;
    const {parts, pixelColors} = paint(fort.parts, fort.colors);
    const volume = renderer.sculpt(parts.join(";"), 1, 1, fort.bounds);
    const canvas = document.createElement("canvas");
    renderer.drawStack(canvas, {...volume, pixelColors}, camera.heading);
    return (ctx, x, y, scale) => {
      const pixel = fort.unit * scale;
      ctx.drawImage(canvas, Math.round(x + side * scale - volume.frameHalf * pixel),
        Math.round(y + depth * scale - volume.floor * pixel),
        Math.round(canvas.width * pixel), Math.round(canvas.height * pixel));
    };
  }

  function piranWaterMotion(ground, camera, terrain) {
    const yaw = camera.heading * Math.PI / 180, sin = Math.sin(yaw), cos = Math.cos(yaw);
    const {pitch} = camera;
    const frac = x => x - Math.floor(x);
    return (ctx, view, seconds) => {
      if (seconds === null) return;
      const mask = ground.waterMask(view);
      const {width, height, scale, middle} = view;
      ctx.save();
      ctx.fillStyle = "#a5d4e2";
      for (let i = 0; i < 52; i++) {
        const wu = -57 + 1140 * frac(i * 0.618 + seconds * 0.019);
        const wv = terrain.shoreAt(wu) + 16 + 270 * frac(i * 0.371);
        for (let k = 0; k < 4; k++) {
          const x = Math.round(width / 2 + (-(wu + k * 2.5 - 500) * sin - wv * cos) * scale);
          const y = Math.round(middle + (((wu + k * 2.5 - 500) * cos - wv * sin) * pitch - terrain.waterLevel) * scale);
          if (x < 0 || x >= width || y < 0 || y >= height || !mask.pixels[y * width + x]) continue;
          ctx.globalAlpha = 0.33 * Math.sin(Math.PI * (k + 0.5) / 4);
          ctx.fillRect(x, y, 1, 1);
        }
      }
      ctx.restore();
    };
  }

  const fort = piranTownHall();
  const {terrain} = piranTerrain();

  registerRegionalField({
    country: "eu",
    id: 21,
    key: "slovenia",
    place: "スロベニア",
    name: "タルティーニ広場とピラン旧市庁舎",
    site: "ピラン市、タルティーニ広場およびピラン旧市庁舎南西正面",
    landmark: "ピラン旧市庁舎南西正面のアーケード中央開口",
    description: "ピラン旧市庁舎の中央アーケードを出ると、旧内港を埋め立てたタルティーニ広場に白いイストリア石の楕円が広がる。ベネチャンカの角を回る石畳は曲がりながら現在の港の岸壁や船着き場へ続く。奥では町家の間の路地が聖ジョルジュ教会と鐘楼の立つ段丘へ上る。",
    sources: [
      ["Portorož & Piran・タルティーニ広場", "https://www.portoroz.si/en/explore-portoroz-piran/explore-piran/culture-and-history/obj/13942-tartini-square"],
      ["Portorož & Piran・ピラン旧市街と港の地図", "https://www.portoroz.si/app/uploads/2025/04/Muzeji-Ang-Nem.pdf#page=1"],
      ["Geodetska uprava Republike Slovenije (GURS)・地形・建物資料", "https://www.e-prostor.gov.si/"],
      ["Copernicus DEM GLO-30・ピラン半島標高照合", "https://doi.org/10.5270/esa-c5d3d65"],
    ],
    terrain,
    fort: fort.parts,
    fortScale: fort.unit,
    build(art, {renderer, model, sceneryFrame}) {
      const camera = art.camera;
      const ground = terrain.build(renderer, camera);
      const {assets, props} = piranAssets(terrain);
      const {frame, paint, models} = piranFrames(renderer, sceneryFrame, assets);
      let baseZ;
      const support = {...ground, elevation(u, v) { return baseZ ?? ground.elevation(u, v); }};
      const scene = createFieldScenery(support, frame, terrain.color, camera.pitch);
      for (const item of models.values()) model(item.label, item.parts, item.angle ?? camera.heading, item.surface);
      for (const prop of props) for (const [pu, pv, size, angle = prop.angle ?? camera.heading, motion = prop.motion, stretch, z] of prop.at) {
        baseZ = z;
        scene.place(prop.label, pu, pv, size, angle, motion, stretch);
      }
      baseZ = undefined;
      const water = piranWaterMotion(ground, camera, terrain);
      return {
        ...scene,
        terrain: ground,
        name: this.name,
        description: this.description,
        hasMotion: true,
        paintMotion(ctx, view, seconds) {
          scene.paintMotion(ctx, view, seconds);
          water(ctx, view, seconds);
        },
        drawEnemyFort: piranFortStamp(renderer, camera, fort, paint),
      };
    },
  });

})();
