"use strict";

(() => {
  const heading = 309, sill = 76, cell = 4, waterLevel = -44;
  const clamp = (n, a, b) => Math.max(a, Math.min(b, n));

  function createModel(unit, originU = 0, originV = 0) {
    const parts = [];
    const point = (u, v, z) => [(originV - v) / unit, (u - originU) / unit, z / unit];
    function add(shape, values, material) {
      parts.push(`${shape} ${values.map(v => Number(v.toFixed(3))).join(" ")} ${material}`);
    }
    function box(u0, u1, v0, v1, z0, z1, material, round = 0) {
      add("b", [...point((u0 + u1) / 2, (v0 + v1) / 2, (z0 + z1) / 2),
        (v1 - v0) / (2 * unit), (u1 - u0) / (2 * unit), (z1 - z0) / (2 * unit), round / unit], material);
    }
    function oval(u, v, z, ru, rv, rz, material) {
      add("e", [...point(u, v, z), rv / unit, ru / unit, rz / unit], material);
    }
    function rod(a, b, radius, material) {
      add("l", [...point(...a), ...point(...b), radius / unit], material);
    }
    function taper(u, v, z, height, lower, upper, depth, material) {
      add("t", [...point(u, v, z), height / unit, lower / unit, upper / unit, depth], material);
    }
    return {parts, box, oval, rod, taper};
  }

  const stoneColors = {
    rubble: ["#6d635b", "#8d8273", "#ada08d"],
    mortar: ["#704739", "#864d3e", "#9f5f47"],
    coping: ["#6b6259", "#857c70", "#9d9281"],
    turf: ["#59653b", "#768249", "#95a05d"],
    stone: ["#978774", "#b8aa94", "#d3c4ab"],
    ashlar: ["#ad9a82", "#d0bda3", "#e3d3bd"],
    deep: ["#382d29", "#51413a", "#6d574a"],
    brick: ["#7e493d", "#a56350", "#bb7961"],
    brickLight: ["#9b6350", "#b97e61", "#d19473"],
    plaster: ["#b7b09c", "#dcd4bf", "#f0e8d7"],
    moulding: ["#ada28e", "#c8bda5", "#dfd1b5"],
    dial: ["#344039", "#424a41", "#5b6355"],
    ivory: ["#c5b99a", "#e1d4ae", "#f6eacb"],
    roof: ["#40524f", "#59716a", "#6e8980"],
    roofEdge: ["#30483f", "#48685a", "#67806a"],
    bronze: ["#505449", "#6b6e59", "#89866a"],
  };

  function arch(model, front, rear, halfWidth, spring, rise, width, wallHeight, center = 0) {
    const {box} = model;
    const step = 2.5;
    for (let offset = -halfWidth - width; offset < halfWidth + width; offset += step) {
      const next = Math.min(offset + step, halfWidth + width);
      const middle = (offset + next) / 2;
      const arc = x => spring + rise * Math.sqrt(Math.max(0, 1 - (middle / x) ** 2));
      const inner = Math.abs(middle) < halfWidth ? arc(halfWidth) : 0;
      const outer = Math.min(wallHeight, Math.abs(middle) < halfWidth + width ? arc(halfWidth + width) + width : spring);
      box(rear, front - 2, center + offset, center + next, inner, wallHeight, "stone");
      if (outer > inner) box(front - 3, front, center + offset, center + next, inner, outer, "ashlar");
    }
  }

  function sahatGate() {
    const u = -3, v = 0, unit = 1.65;
    const m = createModel(unit, u, v);
    const {box, oval, rod, taper} = m;
    // Limestone curtain, brick parapets and the raised walk around the clock tower.
    for (const [a, b] of [[-100, -22], [22, 100]]) {
      const face = b < 0 ? 59 : 65, edge = b < 0 ? a : b;
      box(-20, face, a, b, 0, 32, "rubble");
      box(-21, face + 2, a, b, 0, 4, "coping");
      for (let course = 0; course < 5; course++) {
        const z = 4 + course * 5;
        const tint = s => Math.sin(s * 1.13 + course * 2.7) > .63 ? "ashlar" : "stone";
        for (let s = a + course % 2 * 5; s < b - 3; s += 12) {
          box(face - 1, face + 1.8, s, Math.min(b, s + 10), z, z + 3.8, tint(s));
        }
        for (let s = -19 + course % 2 * 5; s < face - 3; s += 12) {
          box(s, Math.min(face, s + 10), edge - 1.6, edge + 1.6, z, z + 3.8, tint(s));
        }
      }
      // Recessed gun embrasures and a dressed stone string course.
      for (let s = a + 15; s < b - 8; s += 24) {
        box(face - 1, face + 2, s - 5, s + 5, 13, 24, "coping");
        box(face, face + 2.4, s - 3, s + 3, 14, 21, "deep");
        box(face, face + 3, s - 6, s + 6, 22, 24, "ashlar");
      }
      box(-21, face + 2, a, b, 28, 31, "ashlar");
      box(-20, face, a, b, 31, 35, "coping");
      box(-20, -13, a, b, 34, 40, "brick");
      box(-13, 7, a, b, 35, 36, "turf");
      for (let y = a; y < b; y += 10) {
        box(8, face - 10, y, Math.min(y + 9, b), 35, 36.6, y % 3 ? "stone" : "rubble");
      }
      box(face - 10, face + 1, a, b, 31, 42, "mortar");
      for (let y = a; y < b - 3; y += 11) {
        box(face - 1, face + 2, y, Math.min(y + 9, b), 33, 39, "brick");
        box(face - 11, face + 2, y, Math.min(y + 9, b), 40, 43, "brickLight");
      }
      for (let y = a + 10; y < b - 9; y += 22) {
        box(face - 8, face + 3, y - 3, y + 3, 34, 38, "deep");
      }
      box(-20, face + 2, edge - 3, edge + 3, 31, 39, "brick");
      box(-21, face + 2, edge - 4, edge + 4, 39, 41, "brickLight");
    }
    // Open barrel passage; the arch itself never protrudes beyond the threshold.
    arch(m, sill, -19, 18, 14, 15, 5.5, 39.5);
    for (let v = -16; v < 16; v += 2.5) {
      const top = 14 + 14 * Math.sqrt(1 - ((v + 1.25) / 18) ** 2);
      box(68, 70, v, v + 2.5, 0, top, "deep");
    }
    for (const side of [-1, 1]) {
      const center = side * 21;
      box(61, 75.7, center - 3.5, center + 4.5, 0, 14, "ashlar");
      box(60, 76, center - 5, center + 5, 13.5, 16, "moulding");
    }
    for (const s of [-1, 1]) {
      for (const z of [2, 7, 12]) box(72, 76, 22 * s - 3.7, 22 * s + 3.7, z, z + 3.5, "moulding");
      box(57, 69, 26 * s - 3, 26 * s + 3, 0, 35, "stone");
    }
    box(58, 75.8, -26, 26, 33, 36, "ashlar");
    box(57, 76, -28, 28, 36, 39, "mortar");
    box(56, 76, -29, 29, 39, 42, "brickLight");
    box(74, 76, -5, 5, 30, 35, "deep");

    // Square shaft with paired pilasters below the octagonal clock room.
    box(3, 41, -22, 22, 38, 43, "coping");
    box(4, 40, -21, 21, 43, 46, "ashlar");
    box(7, 37, -17, 17, 46, 68, "moulding");
    for (const x of [8, 36]) for (const y of [-15, 15]) {
      box(x - 3, x + 3, y - 3, y + 3, 46, 66, "plaster");
    }
    for (const sign of [-1, 1]) {
      const x = 22 + sign * 15, y = sign * 17;
      box(x - 2, x + 2, -5, 5, 51, 64, "plaster");
      box(x - 3, x + 3, -2.7, 2.7, 52, 62, "deep");
      box(17, 27, y - 2, y + 2, 51, 64, "plaster");
      box(19, 25, y - 3, y + 3, 52, 62, "deep");
    }
    box(3, 41, -20, 20, 65, 68, "coping");
    box(1, 43, -21, 21, 68, 70, "plaster");
    box(3, 41, -14, 14, 69, 89, "plaster");
    box(8, 36, -20, 20, 69, 89, "plaster");
    box(1, 43, -15, 15, 88, 91, "moulding");
    box(7, 37, -22, 22, 88, 91, "moulding");
    for (const front of [true, false]) {
      const at = (d, side, z) => front ? [22 + d, side, z] : [22 + side, d, z];
      function disk(d, radius, mat) {
        for (let i = -radius; i < radius; i += 2) {
          const h = Math.sqrt(radius ** 2 - (i + 1) ** 2);
          const [a, b] = at(d, i, 79), [c, e] = at(d + 2.8, i + 2.1, 79);
          box(a, c, b, e, 79 - h, 79 + h, mat);
        }
      }
      disk(19, 11, "bronze");
      disk(21, 9, "dial");
      const hand = (side, z) => rod(at(24, 0, 79), at(24, side, z), 1.65, "ivory");
      hand(-5.5, 82);
      hand(2.5, 85);
    }
    taper(22, 0, 90, 3, 24, 22, 1, "roofEdge");
    taper(22, 0, 92, 6, 22, 11, 1, "roof");
    for (let i = 0; i < 8; i++) {
      const a = i * Math.PI / 4, du = Math.cos(a), dv = Math.sin(a);
      rod([22 + 22 * du, 22 * dv, 93], [22 + 9 * du, 9 * dv, 99], 1.2, "roofEdge");
    }
    taper(22, 0, 98, 3.7, 11, 7.5, 1, "roof");
    taper(22, 0, 101, 3.2, 7.5, 3, 1, "roofEdge");
    rod([22, 0, 104], [22, 0, 108], 1.6, "bronze");
    oval(22, 0, 108, 1.8, 1.8, 1.8, "bronze");
    return {parts: m.parts, colors: stoneColors, unit, u, v, sill, bounds: {radius: 69, height: 87}};
  }

  function belgradeTerrain() {
    const colors = {
      turf: "#778859", lawn: "#89985e", dryGrass: "#92905a", meadow: "#657e50", shadeGrass: "#596c45",
      parkSoil: "#79755b", gravel: "#b5a58a", gravelEdge: "#9e9575", court: "#b7aa92", courtJoint: "#a79a84",
      bridge: "#c8b89d", bridgeJoint: "#af9f85", scarp: "#8e806a", limeBed: "#b2a085", ochreBed: "#a48b70",
      wall: "#aa967e", wallCap: "#c2ad8c", brick: "#a16d56", dryMoat: "#6d7e52", moatTrail: "#9f987a",
      talus: "#8b8a66", path: "#bbae96", pathJoint: "#9f947e", bankGrass: "#829262", bankEarth: "#898268",
      quay: "#a69e87", quayJoint: "#938e7a", water: "#477c78", ripple: "#518680", waterEdge: "#608679",
      earth: "#887967",
    };
    const walkableMaterials = new Set(["turf", "lawn", "dryGrass", "meadow", "gravel", "gravelEdge", "court", "courtJoint", "bridge", "bridgeJoint", "path", "pathJoint"]);
    const wet = new Set(["water", "ripple", "waterEdge"]);
    const masonry = new Set(["scarp", "limeBed", "ochreBed", "wall", "wallCap", "brick"]);
    const sin = Math.sin(heading * Math.PI / 180), cos = Math.cos(heading * Math.PI / 180);
    const paved = new Set(["court", "courtJoint", "bridge", "bridgeJoint", "path", "pathJoint", "quay", "quayJoint"]);
    function rockEdge(u) {
      return 249 + 35 * Math.sin((u + 150) * .004) + 14 * Math.sin(u * .013) + Math.max(0, u - 520) * .57;
    }
    function shore(u) {
      return rockEdge(u) + 146 + 18 * Math.sin(u * .005 + .8);
    }
    function parkPath(u) {
      return -278 + 25 * Math.sin((u + 30) * .008) + 9 * Math.sin(u * .021);
    }
    const ravelin = [[202, -216], [435, -447], [571, -249], [538, -223]];
    const nearRavelin = [[250, 208], [330, 276], [515, 208]];
    function polygonDistance(u, v, points) {
      let inside = false, distance = Infinity;
      for (let i = 0; i < points.length; i++) {
        const [x, y] = points[i], [ex, ey] = points[(i + 1) % points.length];
        const dx = ex - x, dy = ey - y;
        if ((v > y) !== (v > ey) && u < x + (v - y) * dx / dy) inside = !inside;
        const t = clamp(((u - x) * dx + (v - y) * dy) / (dx * dx + dy * dy), 0, 1);
        distance = Math.min(distance, (u - x - dx * t) ** 2 + (v - y - dy * t) ** 2);
      }
      return Math.sqrt(distance) * (inside ? 1 : -1);
    }
    function joint(u, v, a = 19, b = 31) {
      const row = Math.floor(v / a);
      const offset = u + (row % 2) * b / 2 + Math.sin(row * 1.7) * 2;
      return v - row * a < 3 || offset - Math.floor(offset / b) * b < 3;
    }
    function sample(u, v) {
      const grain = Math.sin(u * .14 + v * .11) * Math.cos(v * .18 - u * .21);
      const rough = Math.sin(u * .019 + v * .026) * Math.cos(v * .026 - u * .013)
        + .47 * Math.sin(u * .057 - v * .032) + .24 * grain;
      const fine = Math.sin(u * .18 + v * .13) * Math.sin(u * .11 - v * .19);
      const mainAxis = v - 13 * Math.sin((u - 76) * .006);
      if (v >= -196 && v <= 196) {
        const threshCourt = u >= 40 && u <= 155 && Math.abs(v) < 104 - Math.max(0, u - 74) * .53;
        const bridge = u > 109 && u < 222 && Math.abs(mainAxis) < 43;
        const road = Math.abs(mainAxis) < 37 + 11 * Math.sin(u * .012 + .4);
        const branch = u > 395 && u < 680 && Math.abs(u - 545 + .25 * v) < 15;
        const outworkApproach = v < -10 && u > 415 && u < 555 && Math.abs(u - 449 + .37 * v) < 13;
        const bankPath = u > 705 && Math.abs(v - 154 + 18 * Math.sin(u * .012)) < 11;
        if (bridge) return {z: 0, material: Math.abs(mainAxis) > 36 || joint(u, v, 15, 24) ? "bridgeJoint" : "bridge"};
        if (threshCourt || road) return {z: 0, material: joint(u, v, 15, 25) ? "courtJoint" : "court"};
        const verge = Math.abs(mainAxis) - 37 - 11 * Math.sin(u * .012 + .4);
        if (branch || bankPath || outworkApproach || verge < 5 + fine * 2) {
          return {z: 0, material: branch || outworkApproach ? "gravel" : "gravelEdge"};
        }
        return {z: 0, material: rough > .47 ? "lawn" : rough < -.53 ? "dryGrass" : "turf"};
      }

      if (v > 196) {
        const edge = rockEdge(u), coast = shore(u);
        if (v > coast) {
          const streak = Math.cos(v * .28 + 1.2 * Math.sin(u * .017)) > .82 && Math.sin(u * .037 - v * .053) > -.18;
          return {z: waterLevel, material: v < coast + 8 ? "waterEdge" : streak ? "ripple" : "water"};
        }
        const dist = v - edge;
        if (dist >= 2) {
          const pathCenter = edge + 117;
          if (v > coast - 9) return {z: -36, material: "wallCap"};
          if (Math.abs(v - pathCenter) < 14) return {z: -36, material: joint(u, v, 14, 28) ? "quayJoint" : "quay"};
          // Two short switchback stair flights connect the upper and riverside promenades.
          const steps = u < 335 ? 282 + .52 * Math.max(0, dist - 28) : 567 - .46 * Math.max(0, dist - 28);
          if (Math.abs(u - steps) < 13 && dist < 118) {
            const z = -Math.min(36, Math.floor(Math.max(0, dist - 6) / 12) * 4);
            return {z, material: (dist - 6) % 12 < 4 ? "wallCap" : "path"};
          }
          if (dist < 32) return {z: -12, material: rough > .15 ? "limeBed" : "scarp"};
          if (dist < 48 + 7 * Math.sin(u * .033)) return {z: -24, material: fine > -.25 ? "ochreBed" : "limeBed"};
          if (dist < 74 + rough * 10) return {z: -28, material: rough > -.1 ? "scarp" : "talus"};
          return {z: -36, material: rough > .23 ? "bankGrass" : fine > .38 ? "bankEarth" : "meadow"};
        }
        if (Math.abs(v - edge + 10) < 9 && edge > 218) return {z: 0, material: joint(u, v, 16, 28) ? "pathJoint" : "path"};
        const d = u > 195 && u < 590 ? polygonDistance(u, v, nearRavelin) : -80;
        if (d > 0) return {z: -4, material: d < 9 ? "brick" : d < 13 ? "wallCap" : rough > .2 ? "lawn" : "meadow"};
        if ((u > 110 && u < 230 || d > -28 && d < 0) && v > 210 && v < edge - 19) {
          return {z: -16, material: rough > .3 ? "moatTrail" : "dryMoat"};
        }
        const outerPath = 231 + Math.max(0, u - 540) * .34 + 12 * Math.sin(u * .014);
        if (u > 590 && Math.abs(v - outerPath) <= 12) return {z: 0, material: "gravel"};
        return {z: 0, material: rough > .33 ? "lawn" : rough < -.37 ? "meadow" : "turf"};
      }

      const pathLine = parkPath(u), deep = -v;
      const d = u > 130 && u < 640 && deep < 500 ? polygonDistance(u, v, ravelin) : -100;
      // Ravelin and ditch keep their pointed masonry faces and a dry floor.
      if (d > -35 && u < 640 && u > 135) {
        const cross = 365 + (v + 335) * .91;
        if (Math.abs(u - cross) < 22) return {z: 0, material: "gravel"};
        if (d > 19) return {z: 12, material: rough > .1 ? "lawn" : "turf"};
        if (d > 12) return {z: 12, material: "wallCap"};
        if (d > 4) return {z: 12, material: "brick"};
        if (d > -4) return {z: 8, material: "wall"};
        if (d > -14) return {z: -8, material: "wall"};
        return {z: -20, material: rough > .1 ? "moatTrail" : "dryMoat"};
      }
      if (u > 90 && u < 198 && deep < 340 && deep > 208) {
        return {z: -20, material: u < 102 || u > 185 ? "wall" : rough > .18 ? "dryMoat" : "moatTrail"};
      }
      const terrace = 357 + 29 * Math.sin(u * .007 + 1) + 14 * Math.sin(u * .02);
      const rise = clamp((deep - terrace) * .20, 0, 16);
      const relief = Math.max(0, deep - 500) * .09;
      const z = rise + clamp(relief, 0, 30);
      const path = Math.abs(v - pathLine) < 12 || deep > 320 && Math.abs(v + 431 + 18 * Math.cos(u * .01)) < 12;
      const parkSpur = u > 615 && u < 890 && Math.abs(u - 735 + .39 * (v + 280)) < 12;
      if (path || parkSpur) return {z, material: "gravel"};
      if (deep > terrace && deep < terrace + 14) return {z, material: "wallCap"};
      if (deep > 410 && rough < -.19) return {z, material: "shadeGrass"};
      return {z, material: rough > .37 ? "lawn" : rough < -.4 ? "parkSoil" : "meadow"};
    }

    const shades = [.76, .84, .92, 1, 1.07, 1.14, 1.21];
    const terrain = {
      base: "land", color: colors.turf, floorColor: colors.turf, colors, walkableMaterials, sample,
      isWater(u, v) { return wet.has(sample(u, v).material); },
      elevation(u, v) { return Math.round(sample(u, v).z / cell) * cell; },
      shore, rockEdge, parkPath,
      features: [{shape: "area", material: "turf", level: 0,
        points: [[54, -191], [951, -191], [951, 191], [54, 191]].map(([u, v]) => [-(u - 500) * sin - v * cos, (u - 500) * cos - v * sin])}],
      build(renderer, camera) {
        const half = 546, width = 2 * half + 1, area = width * width, origin = 30;
        const grid = {...createFieldTerrainGrid(), cell, half, width, area};
        const palette = {}, values = {}, names = [];
        for (const [name, hex] of Object.entries(colors)) {
          const n = Number.parseInt(hex.slice(1), 16), channels = [n >>> 16, n >>> 8 & 255, n & 255];
          values[name] = shades.map(s => channels.reduce((rgb, c) => (rgb << 8) | Math.min(255, Math.round(c * s)), 0));
          const first = palette[name] = grid.ramp(...values[name]);
          values[name].forEach((_, i) => { names[first + i] = name; });
        }
        const heights = new Uint8Array(area), tops = new Uint8Array(area), faces = new Uint8Array(area), raw = new Float32Array(area);
        let highest = origin;
        for (let row = 0; row < width; row++) for (let col = 0; col < width; col++) {
          const i = row * width + col, u = 500 + (row - half) * cell, v = (half - col) * cell;
          const {z, material} = sample(u, v);
          raw[i] = z;
          heights[i] = Math.max(0, origin + Math.round(z / cell));
          highest = Math.max(highest, heights[i]);
          tops[i] = palette[material];
        }
        for (let row = 0; row < width; row++) for (let col = 0; col < width; col++) {
          const i = row * width + col, z = raw[i], name = names[tops[i]];
          const du = ((row + 1 < width ? raw[i + width] : z) - (row ? raw[i - width] : z)) / (2 * cell);
          const dv = ((col ? raw[i - 1] : z) - (col + 1 < width ? raw[i + 1] : z)) / (2 * cell);
          const light = wet.has(name) ? 0 : clamp(Math.round((du * .72 - dv * .39) * 2.2), -2, 2);
          const fleck = Math.imul(row, 73856093) ^ Math.imul(col, 19349663);
          const grain = (fleck ^ (fleck >>> 11)) & 15;
          const texture = wet.has(name) || masonry.has(name) ? 0 :
            grain <= 1 ? -1 : grain >= (paved.has(name) ? 15 : 13) ? 1 : 0;
          tops[i] += 3 + light + texture;
          const face = wet.has(name) ? "bankEarth" : name === "brick" ? "brick" : masonry.has(name) ? name : paved.has(name) ? "wall" : "earth";
          faces[i] = palette[face] + 2 + Math.round(light / 2);
        }
        const surface = {...renderer, drawStack(canvas, volume, angle, options) {
          return renderer.drawStack(canvas, volume, angle, {...options, surface: true});
        }};
        const baked = bakeFieldTerrain(surface, camera, grid, origin, heights, tops, highest, (row, col, i, z) => {
          const name = names[faces[i]];
          return faces[i] - Number(masonry.has(name) && (z + (row >> 4) + (col >> 5)) % 4 === 0);
        });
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
    return terrain;
  }

  function belgradeAssets(terrain) {
    const colors = {...stoneColors,
      trunk: ["#433a2d", "#63513b", "#816d50"],
      leaf: ["#324f34", "#4f6f42", "#6a884e"],
      leafLight: ["#47683c", "#66874b", "#83a25e"],
      underleaf: ["#465b34", "#647b42", "#829952"],
      twig: ["#675540", "#8f704d", "#ac8a61"],
      timber: ["#624b38", "#886744", "#ae895a"],
      steel: ["#454a40", "#666d59", "#838b6c"],
      grass: ["#647644", "#83944f", "#a1a963"],
    };
    const assets = [], props = [];
    function asset(label, model, radius, height, lattice = false) {
      assets.push({label, parts: model.parts, colors, lattice, bounds: {radius, height}});
    }
    function place(label, points) {
      props.push({label, at: points.map(([u, v, size = 1.3, angle = heading]) => [u, v, size, angle, terrain.elevation(u, v)])});
    }
    // The inner gate straddles the diagonal walk through the ravelin.
    {
      const m = createModel(1.4), {box} = m;
      for (const [a, b] of [[-57, -13], [13, 57]]) {
        box(-20, 15, a, b, 0, 24, "mortar");
        box(-20, 17, a, b, 0, 7, "rubble");
        for (let i = 0; i < 4; i++) {
          for (let y = a + i % 2 * 5; y < b - 2; y += 10) {
            box(14, 17, y, Math.min(y + 8, b), 7 + i * 4, 10 + i * 4, i === 2 ? "brickLight" : "brick");
          }
        }
        box(-21, 18, a, b, 23, 26, "ashlar");
        box(-18, 12, a + 2, b - 2, 26, 27, "turf");
        box(13, 18, a, b, 26, 30, "brick");
        for (let y = a + 9; y < b - 4; y += 14) box(15, 19, y - 2, y + 2, 12, 20, "deep");
      }
      arch(m, 22, -21, 11, 11, 9, 5, 30);
      for (const v of [-18, 18]) {
        box(13, 22, v - 4, v + 4, 0, 30, "stone");
        for (const z of [1, 14, 26]) box(14, 24, v - 5, v + 5, z, z + 3, "ashlar");
      }
      box(-18, 23, -23, 23, 29, 32, "coping");
      box(-19, 24, -24, 24, 32, 35, "ashlar");
      box(-14, 18, -17, 17, 35, 39, "brick");
      box(21, 24, -5, 5, 23, 28, "deep");
      box(-15, 19, -18, 18, 39, 41, "brickLight");
      asset("stambol-gate", m, 45, 33, true);
    }

    // One stack per connected curtain keeps the coping continuous across the corners.
    function curtain(label, unit, u, v, points, base, top) {
      const m = createModel(unit, u, v);
      let extent = 0;
      for (let i = 1; i < points.length; i++) {
        const [a, b] = points[i - 1], [c, d] = points[i];
        const length = Math.hypot(c - a, d - b);
        extent = Math.max(extent, Math.abs(a - u), Math.abs(b - v), Math.abs(c - u), Math.abs(d - v));
        const point = (t, side, z) => [a + (c - a) * t - (d - b) * side / length,
          b + (d - b) * t + (c - a) * side / length, z - base];
        for (let z = base + 5; z < top - 5; z += 4) {
          m.rod(point(0, 0, z), point(1, 0, z), 6.5, z < top - 13 ? "rubble" : "mortar");
          const n = Math.ceil(length / 14);
          for (let j = 0; j < n; j++) {
            const start = (j + (z % 8 < 4 ? .35 : 0)) / n, end = Math.min(1, start + .7 / n);
            const shade = z < top - 13 ? "stone" : (j + i) % 3 ? "brick" : "brickLight";
            for (const side of [-5.5, 5.5]) m.rod(point(start, side, z), point(end, side, z), 2.1, shade);
          }
        }
        m.rod(point(0, 0, top - 5), point(1, 0, top - 5), 5.7, "brick");
        for (const side of [-4.6, 0, 4.6]) m.rod(point(0, side, top), point(1, side, top), 2.6, "ashlar");
        const count = Math.round(length / 24);
        for (let j = 0; j < count; j++) {
          const t = (j + .5) / count;
          for (const side of [-6, 6]) {
            m.rod(point(t, side, top - 9), point(t, side, top - 5), 2.5, "deep");
          }
        }
      }
      asset(label, m, Math.ceil((extent + 11) / unit), Math.ceil((top - base + 6) / unit), true);
      props.push({label, at: [[u, v, unit, heading, base]]});
    }
    curtain("ravelin-west", 1.45, 267, -267, [[221, -223], [308, -310]], -4, 27);
    curtain("ravelin-east", 1.45, 475, -330, [[390, -392], [433, -435], [560, -249], [535, -229]], -4, 27);
    curtain("upper-curtain", 1.5, 4, -194, [[6, -97], [-7, -161], [-9, -224], [56, -294]], -4, 31);
    curtain("sava-curtain", 1.5, 1, 174, [[12, 97], [11, 183], [-11, 225], [-46, 234]], -4, 27);
    curtain("river-ravelin", 1.4, 365, 236, [[287, 224], [334, 248], [436, 226]], -12, 8);

    // Flanking gun platform at the turn of the river curtain.
    {
      const m = createModel(1.4);
      m.taper(0, 0, 0, 21, 26, 22, 1, "rubble");
      for (let i = 0; i < 12; i++) {
        const a = Math.PI * i / 6;
        const edge = (r, z) => [r * Math.cos(a), r * Math.sin(a), z];
        m.rod(edge(25, 2), edge(21, 21), 2, i % 3 ? "stone" : "ashlar");
      }
      m.taper(0, 0, 20, 4, 24, 24, 1, "ashlar");
      m.taper(0, 0, 24, 6, 23, 23, 1, "brick");
      m.taper(0, 0, 30, 2, 24, 24, 1, "brickLight");
      m.taper(0, 0, 25, 9, 17, 17, 1, "void");
      m.box(-10, 10, -6, 6, 25, 31, "timber");
      m.rod([-9, 0, 31], [21, 0, 39], 3.2, "steel");
      m.oval(21, 0, 39, 3.5, 3.6, 3.6, "deep");
      asset("river-battery", m, 23, 33, true);
      place("river-battery", [[-48, 229, 1.32, heading + 71]]);
    }
    {
      const m = createModel(1.1);
      m.box(-12, 12, -11, 11, 0, 3, "rubble");
      m.box(-10, 10, -9, 9, 3, 6, "ashlar");
      m.box(-7, 7, -7, 7, 6, 17, "stone");
      m.box(-4, 4, 6, 8, 8, 14, "bronze");
      m.box(-9, 9, -8, 8, 17, 19, "ashlar");
      m.taper(0, 0, 19, 5, 6, 7.5, .65, "bronze");
      m.oval(0, 0, 24, 7.5, 4, 3, "bronze");
      m.oval(0, 1, 29, 4.6, 4.7, 5.3, "bronze");
      asset("park-bust", m, 14, 34, true);
    }
    {
      const m = createModel(1.1);
      for (const u of [-9, 9]) {
        m.box(u - 2.5, u + 2.5, -5, 5, 0, 5, "ashlar");
        m.box(u - 1.5, u + 1.5, -5, -3, 3, 11, "steel");
      }
      for (const v of [-3.7, 0, 3.7]) m.box(-13, 13, v - 1.45, v + 1.45, 5, 6.7, "timber");
      for (const z of [8, 11]) m.box(-13, 13, -5, -3, z, z + 2, "timber");
      asset("park-bench", m, 14, 13);
    }
    // A gun on its timber carriage sits inside the grass embankment.
    {
      const m = createModel(1.1);
      m.box(-14, 8, -7, 7, 0, 3, "rubble");
      m.box(-11, 6, -6, 6, 3, 7, "timber");
      m.oval(-1, -7, 6, 5, 1.8, 5, "steel");
      m.oval(-1, 7, 6, 5, 1.8, 5, "steel");
      m.rod([-7, 0, 9], [14, 0, 15], 2.6, "steel");
      m.oval(14, 0, 15, 1.7, 2.9, 2.9, "deep");
      asset("fortress-gun", m, 16, 17);
    }
    // Mixed oak, linden and smaller woodland vegetation give each path a distinct edge.
    {
      const m = createModel(1.15);
      m.taper(0, 0, 0, 23, 3, 2.1, 1, "trunk");
      for (const [u, v, z, a, b, h] of [[-10, 3, 27, 15, 14, 9], [10, 7, 30, 14, 13, 11], [5, -10, 34, 15, 13, 10], [-5, -3, 39, 15, 15, 10], [-12, -7, 31, 10, 13, 8]]) {
        m.rod([0, 0, 12], [u, v, z], 1.9, "trunk");
        m.oval(u, v, z, a, b, h, z > 32 ? "leafLight" : "leaf");
      }
      asset("park-oak", m, 25, 45);
    }
    {
      const m = createModel(1.15);
      m.taper(0, 0, 0, 23, 3.1, 2, 1, "trunk");
      m.rod([0, 0, 13], [-6, -4, 25], 1.5, "trunk");
      m.rod([0, 0, 18], [7, 4, 28], 1.5, "trunk");
      m.oval(-5, -1, 24, 10, 10, 9, "leaf");
      m.oval(7, 3, 28, 11, 11, 10, "leafLight");
      m.oval(-2, -3, 37, 10, 10, 10, "leafLight");
      asset("park-linden", m, 19, 44);
    }
    {
      const m = createModel(1);
      m.taper(0, 0, 0, 13, 1.9, 1.3, 1, "trunk");
      m.oval(-3, 1, 16, 7, 6, 7, "leaf");
      m.oval(3, 1, 20, 8, 7, 8, "leafLight");
      asset("park-sapling", m, 13, 30);
    }
    {
      const m = createModel(1);
      for (const [x, y, z, r, h, leaf] of [[-8, -1, 5, 8, 6, "underleaf"], [1, 3, 8, 10, 8, "leaf"],
        [9, -3, 7, 6, 6, "leafLight"], [-4, -4, 10, 7, 7, "underleaf"], [4, 6, 5, 6, 6, "leafLight"]]) {
        m.oval(x, y, z, r, r * .85, h, leaf);
      }
      asset("low-scrub", m, 18, 19);
    }
    {
      const m = createModel(1);
      for (const [u, v, lean, h] of [[-6, -2, -2, 5], [-4, 4, -2, 7], [1, 0, 1, 8], [5, 2, 3, 6]]) m.rod([u, v, 0], [u + lean, v, h], 1.5, "grass");
      m.oval(-1, 1, 2.5, 8, 5, 3, "underleaf");
      assets.push({label: "grasses", parts: m.parts, colors, surface: true, bounds: {radius: 11, height: 11}});
    }
    {
      const m = createModel(1.25);
      m.box(-20, 17, -7, 8, 0, 6, "coping", 2.5);
      m.box(-13, 21, -6, 5, 4, 8, "rubble", 2);
      m.box(-10, 14, -5, 4, 8, 10, "stone", 1.5);
      m.box(-22, -13, -6, 2, 3, 7, "ashlar", 2);
      assets.push({label: "limestone", parts: m.parts, colors, surface: true, bounds: {radius: 20, height: 12}});
    }
    // Lower promenade mooring stones and a low cast-iron lamp.
    {
      const m = createModel(1);
      m.box(-4, 4, -4, 4, 0, 3, "ashlar");
      m.taper(0, 0, 3, 7, 2.8, 2.2, 1, "steel");
      m.oval(0, 0, 10, 2.8, 2.8, 2, "steel");
      asset("quay-post", m, 6, 14);
    }
    {
      const m = createModel(1);
      m.box(-4, 4, -4, 4, 0, 3, "ashlar");
      m.taper(0, 0, 3, 19, 1.6, 1, 1, "steel");
      m.box(-2.5, 2.5, -2.5, 2.5, 22, 26, "ivory");
      m.taper(0, 0, 26, 3, 3, 1, 1, "steel");
      asset("promenade-lamp", m, 6, 31);
    }

    place("stambol-gate", [[349, -351, 1.5, heading + 45]]);
    place("fortress-gun", [[324, -265, 1.3, 350], [474, -295, 1.3, 299], [806, -235, 1.4, 259]]);
    place("park-bust", [[721, -278, 1.25], [922, -295, 1.3]]);
    place("park-bench", [[644, -263, 1.1, 218], [687, -305, 1.15, 258], [785, -293, 1.12, 225], [884, -266, 1.2, 255], [949, -300, 1.1, 245]]);
    place("park-oak", [[28, -359, 1.35], [105, -419, 1.65], [175, -450, 1.24, 294], [240, -474, 1.55], [314, -502, 1.3], [452, -497, 1.5],
      [588, -429, 1.6], [638, -358, 1.55], [688, -408, 1.33, 330], [765, -402, 1.45], [844, -440, 1.65], [931, -365, 1.37], [995, -435, 1.55]]);
    place("park-linden", [[55, -306, 1.1, 328], [134, -363, 1.4], [201, -405, 1.26], [390, -463, 1.4], [525, -459, 1.42],
      [618, -316, 1.18], [713, -348, 1.29], [810, -341, 1.13], [902, -333, 1.25], [980, -359, 1.25]]);
    place("park-sapling", [[88, -340, 1.08], [146, -408, .96], [202, -387, 1], [277, -449, 1.04], [384, -505, 1.09], [544, -493, 1.08],
      [630, -382, 1.03], [700, -470, 1.05], [736, -328, 1.08], [789, -464, 1.01], [857, -357, 1.08], [892, -468, 1.04], [979, -389, 1.06]]);
    place("low-scrub", [[39, -329, .95], [70, -390, .85], [118, -457, 1], [178, -476, .85], [212, -445, 1], [265, -490, .96],
      [332, -475, 1.2], [417, -483, 1.11], [477, -505, 1.13], [572, -470, .95], [643, -407, .82], [660, -430, 1.1],
      [699, -392, .9], [738, -384, .97], [767, -417, 1.04], [820, -401, 1.12], [857, -469, 1.16], [924, -432, 1.06], [968, -346, .93]]);

    // River-facing walk: low grasses in the rock seams and furniture at the lower landing.
    const lower = (u, offset) => terrain.shore(u) - offset;
    place("quay-post", [8, 76, 145, 215, 286, 360, 430, 500, 562].map(u => [u, lower(u, 8), .84]));
    place("promenade-lamp", [38, 118, 208, 412, 505].map(u => [u, lower(u, 39), 1.12]));
    place("park-bench", [65, 178, 388, 470, 558].map(u => [u, lower(u, 51), 1.03, 219]));
    // Clusters follow the contour, with gaps for the stairs and the two paths.
    for (const [u, offset, scale, turn] of [[48, 20, 1.26, 15], [98, 49, 1.04, 12], [151, 27, 1.19, 5],
      [199, 56, 1.34, -3], [227, 19, 1.02, -4], [362, 39, 1.48, -8], [396, 23, 1.23, -7],
      [428, 56, 1.17, 18], [472, 43, 1.2, 14], [496, 21, 1.12, 19], [602, 46, 1.37, 32],
      [643, 22, 1.34, 34], [672, 57, 1.25, 30], [731, 26, 1.33, 33], [763, 48, 1.12, 26]]) {
      const v = terrain.rockEdge(u) + offset;
      props.push({label: "limestone", at: [[u, v, scale, heading + turn, terrain.elevation(u, v) - 3]]});
    }
    const clusters = [
      [41, 298, 6], [125, 341, 5], [206, 345, 6], [371, 345, 7], [461, 364, 4],
      [607, 403, 7], [687, 441, 5], [767, 476, 5], [675, 307, 5], [745, 324, 6],
      [826, 333, 6], [879, 300, 5], [924, 332, 6], [1040, 371, 6], [1093, 301, 7],
      [610, -375, 6], [826, -362, 7], [1040, -332, 7], [757, -340, 4],
    ];
    const shrubs = [], tufts = [];
    const soil = new Set(["meadow", "lawn", "turf", "bankGrass", "bankEarth", "talus", "shadeGrass", "parkSoil"]);
    const canGrow = (u, v) => soil.has(terrain.sample(u, v).material);
    for (const [u, v, count] of clusters) {
      for (let i = 0; i < count; i++) {
        const turn = i * 137 + u, angle = turn * Math.PI / 180;
        const x = u + Math.cos(angle) * Math.sqrt(i) * 16, y = v + Math.sin(angle) * Math.sqrt(i) * 10;
        if (!canGrow(x, y)) continue;
        const scale = .83 + i % 4 * .13;
        if (i % 3 !== 1 && canGrow(x, y - 5) && canGrow(x, y + 5)) shrubs.push([x, y, scale, turn]);
        if (canGrow(x + 6, y + 3)) tufts.push([x + 6, y + 3, scale, turn + 18]);
      }
    }
    place("low-scrub", shrubs);
    place("grasses", tufts);
    place("park-sapling", [[74, 370, .9], [140, 353, .88], [428, 362, .85], [503, 367, .92], [637, 424, 1],
      [670, 313, .96], [733, 404, .97], [794, 347, .94], [907, 338, .9], [965, 368, 1.02]]);
    place("park-oak", [[38, 367, 1.04, 331], [164, 367, .91], [383, 361, 1.15, 275],
      [640, 305, .98, 190], [764, 339, 1.27, 277], [857, 313, 1.1, 248],
      [946, 344, 1.3], [1006, 319, 1.18, 282], [1081, 352, 1.42, 85]]);
    place("park-linden", [[97, 378, .95], [226, 380, .96, 229], [472, 364, .93],
      [683, 316, 1.02], [720, 313, .87], [812, 332, 1.15], [898, 307, 1.04, 282],
      [969, 300, .96, 234], [1039, 353, 1.05], [1118, 320, 1.28]]);
    return {assets, props};
  }

  function belgradeFrames(renderer, fallback, assets) {
    const slots = ["iv", "ash", "ink", "red", "sun", "apr", "tea", "pink", "sea", "sky", "ice", "lil", "plum",
      "moss", "lime", "wood", "clay", "slate", "deep", "steel", "foam", "gold", "gum", "berry", "tan"];
    const palettes = new Map();
    function paint(parts, colors) {
      if (!palettes.has(colors)) {
        const entries = Object.entries(colors);
        if (entries.length > slots.length) throw new RangeError("ベオグラード要塞の色数が上限を超えました");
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
      const unit = item.lattice ? 1.25 : 1.65;
      const resolution = Math.max(.125, Math.min(1.6, Math.round(size / unit * 8) / 8));
      const key = `${angle}/${resolution}/${stretch}`;
      if (!item.frames.has(key)) {
        const bounds = {radius: Math.ceil(item.bounds.radius * resolution * Math.max(1, stretch)) + 2,
          height: Math.ceil(item.bounds.height * resolution) + 2};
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

  function fortStamp(renderer, camera, fort, paint) {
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
        Math.round(y + depth * scale - volume.floor * pixel), Math.round(canvas.width * pixel), Math.round(canvas.height * pixel));
    };
  }

  function waterMotion(ground, camera, terrain) {
    const yaw = camera.heading * Math.PI / 180, sin = Math.sin(yaw), cos = Math.cos(yaw);
    const {pitch} = camera;
    const frac = x => x - Math.floor(x);
    return (ctx, view, seconds) => {
      if (seconds === null) return;
      const mask = ground.waterMask(ctx, view);
      const {width, height, scale, middle} = view;
      ctx.save();
      ctx.fillStyle = "#abd0c2";
      for (let i = 0; i < 172; i++) {
        const u = -300 + 1700 * frac(i * .618 - seconds * .021);
        const v = terrain.shore(u) + 12 + 335 * frac(i * .371);
        for (let k = 0; k < 5; k++) {
          const x = Math.round(width / 2 + (-(u + k * 2.8 - 500) * sin - v * cos) * scale);
          const y = Math.round(middle + (((u + k * 2.8 - 500) * cos - v * sin) * pitch - waterLevel) * scale);
          if (x < 0 || x >= width || y < 0 || y >= height || !mask[y * width + x]) continue;
          ctx.globalAlpha = .40 * Math.sin(Math.PI * (k + .5) / 5);
          ctx.fillRect(x, y, 1, 1);
        }
      }
      ctx.restore();
    };
  }

  const fort = sahatGate(), terrain = belgradeTerrain();
  registerRegionalField({
    country: "eu", id: 38, key: "serbia", place: "セルビア",
    name: "ベオグラード要塞とカルメグダン",
    site: "ベオグラード市、カルメグダン岬・要塞上城のサハト門とスタンボル門、サヴァ河畔",
    landmark: "上城のサハト門とサハト塔（時計塔）",
    description: "白い時計塔を背に、石造のサハト門のアーチを抜けると、乾いた堀を渡る短い橋と上城への道に出る。赤煉瓦の胸壁と三角形のラヴェリンの脇には、内スタンボル門や土橋、カルメグダン公園の木立と砲座が残る。岬の段丘には石灰質の地層が現れ、折れた石段がサヴァ河畔の遊歩道へ下る。戦場では門・乾濠・土塁と河畔までの距離と高さを縮めて配置した。",
    sources: [
      ["ベオグラード要塞公式・上城・門・ラヴェリンの案内図", "https://www.beogradskatvrdjava.co.rs/инфо/интерактивна-мапа/?lang=en"],
      ["ベオグラード要塞公式・サハト塔", "https://www.beogradskatvrdjava.co.rs/сахат-кула/?lang=en"],
      ["ベオグラード要塞公式・サハト門の正面写真", "https://www.beogradskatvrdjava.co.rs/wp-content/uploads/2020/12/Sahat-kapija-scaled.jpg"],
      ["ベオグラード要塞公式・サハト塔の側面写真", "https://www.beogradskatvrdjava.co.rs/wp-content/uploads/2020/12/Sahat-kula-scaled.jpg"],
      ["ベオグラード要塞公式・外スタンボル門と土橋", "https://www.beogradskatvrdjava.co.rs/спољна-стамбол-капија/?lang=en"],
      ["ベオグラード要塞公式・カルメグダン岬の地質", "https://www.beogradskatvrdjava.co.rs/kalemegdanski-rt/?lang=en"],
      ["ベオグラード文化財保護局・カルメグダン公園", "https://beogradskonasledje.rs/BT/images/1.pdf#page=1"],
    ],
    terrain, fort: fort.parts, fortScale: fort.unit,
    build(art, {renderer, model, sceneryFrame}) {
      const {camera} = art, ground = terrain.build(renderer, camera);
      const {assets, props} = belgradeAssets(terrain);
      const {frame, paint, models} = belgradeFrames(renderer, sceneryFrame, assets);
      let baseZ;
      const support = {...ground, elevation(u, v) { return baseZ ?? ground.elevation(u, v); }};
      const scene = createFieldScenery(support, frame, terrain.color, camera.pitch);
      for (const item of models.values()) model(item.label, item.parts, camera.heading);
      for (const prop of props) for (const [u, v, size, angle, z] of prop.at) {
        baseZ = z;
        scene.place(prop.label, u, v, size, angle);
      }
      baseZ = undefined;
      const animate = waterMotion(ground, camera, terrain);
      return {...scene, terrain: ground, name: this.name, description: this.description, hasMotion: true,
        paintMotion(ctx, view, seconds) { scene.paintMotion(ctx, view, seconds); animate(ctx, view, seconds); },
        drawEnemyFort: fortStamp(renderer, camera, fort, paint)};
    },
  });
})();
