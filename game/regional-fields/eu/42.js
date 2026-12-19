"use strict";

(() => {
  const heading = 309, sill = 76, cell = 4, waterLevel = -24;
  const clamp = (n, lo, hi) => Math.min(hi, Math.max(lo, n));
  function ease(a, b, n) {
    const t = clamp((n - a) / (b - a), 0, 1);
    return t * t * (3 - 2 * t);
  }

  const colors = {
    brick: ["#763a2f", "#a95942", "#c67c55"], brickDark: ["#623227", "#88412e", "#af6142"],
    plaster: ["#b8ad98", "#ece1c7", "#fff1d9"], limestone: ["#82796a", "#b0a18a", "#cfc1a7"],
    tile: ["#85402f", "#b75e3c", "#d78256"], roofDark: ["#6c463a", "#93644b", "#b78665"],
    roofLight: ["#a65937", "#c47a50", "#df9967"], dark: ["#34302a", "#4e4039", "#705b4c"],
    wood: ["#6a4c38", "#95724e", "#bd9a69"], lattice: ["#92784c", "#bc9e6b", "#e1c99a"],
    iron: ["#3d4240", "#626663", "#898b81"], glass: ["#40595a", "#708a84", "#a3b6ab"],
    cream: ["#b19b7c", "#e6d0a9", "#f2e0bb"], sage: ["#77988a", "#9fbaa0", "#c8d2ac"],
    blue: ["#517389", "#7d9ea4", "#a8c4c1"], slate: ["#53605d", "#7d8980", "#a5ab94"],
    leaf: ["#536f3e", "#79944e", "#abc06c"], leafDark: ["#405e41", "#62844f", "#92a966"],
    leafBright: ["#749148", "#96b25c", "#c6ce7c"], willow: ["#647d45", "#8fa45b", "#bac578"],
    hedge: ["#4c6e41", "#6e9251", "#a2b475"], grass: ["#8b9450", "#a9af6a", "#c7c58d"],
    gold: ["#a07242", "#c89e5b", "#e5c47e"], blossom: ["#985b5d", "#c3827a", "#e5ac91"],
  };

  function createModel(unit = 1, originU = 0) {
    const parts = [];
    const point = (u, v, z) => [-v / unit, (u - originU) / unit, z / unit];
    const add = (shape, values, material) => parts.push(`${shape} ${values.map(n => Number(n.toFixed(3))).join(" ")} ${material}`);
    function box(u0, u1, v0, v1, z0, z1, material, round = 0) {
      if (u0 >= u1 || v0 >= v1 || z0 >= z1) return;
      add("b", [...point((u0 + u1) / 2, (v0 + v1) / 2, (z0 + z1) / 2),
        (v1 - v0) / (2 * unit), (u1 - u0) / (2 * unit), (z1 - z0) / (2 * unit), round / unit], material);
    }
    function oval(u, v, z, ru, rv, rz, material) {
      add("e", [...point(u, v, z), rv / unit, ru / unit, rz / unit], material);
    }
    function rod(a, b, radius, material) {
      add("l", [...point(...a), ...point(...b), radius / unit], material);
    }
    return {parts, box, oval, rod};
  }

  function octagon(m, u, z0, z1, radius, cut, material) {
    for (let dv = -radius; dv < radius; dv += 1.8) {
      const width = radius - Math.max(0, Math.abs(dv + .9) - radius + cut);
      m.box(u - width, u + width, dv, Math.min(dv + 2, radius), z0, z1, material);
    }
  }

  function recessedArch(m, point, half, base, spring, rise, inset, frame) {
    for (let x = -half; x < half; x += 1.2) {
      const top = spring + rise * Math.sqrt(Math.max(0, 1 - ((x + .6) / half) ** 2));
      m.rod(point(x + .6, base), point(x + .6, top), 1.4, inset);
    }
    for (let i = 0; i < 10; i++) {
      const a = Math.PI * i / 10, b = Math.PI * (i + 1) / 10;
      const arc = t => point((half + .9) * Math.cos(t), spring + (rise + .9) * Math.sin(t));
      m.rod(arc(a), arc(b), 1.12, frame);
    }
    for (const sign of [-1, 1]) m.rod(point(sign * (half + .9), base), point(sign * (half + .9), spring), 1.12, frame);
  }

  function gateTower() {
    const u = 49, unit = 1.65, m = createModel(unit, u), {box, rod} = m;
    const front = 72, back = 23, radius = 27;
    // Four-sided lower tower and the recessed arch of the west passage.
    for (let v = -radius; v < radius; v += 1.5) {
      const mid = v + .75, open = Math.abs(mid) < 13.5;
      const bottom = open ? 15 + 12 * Math.sqrt(1 - (mid / 13.5) ** 2) : 0;
      box(back, front, v, Math.min(radius, v + 1.6), bottom, 52, "brick");
      if (!open) box(back - .4, front + .45, v, Math.min(radius, v + 1.6), 0, 4, "limestone");
      if (open) {
        box(front - 1, front + 1.3, v, v + 1.6, bottom, bottom + 3.2, "brickDark");
        box(front + .2, front + 1.9, v, v + 1.6, bottom + 3.4, bottom + 5.5, "limestone");
      }
    }
    for (const v of [-14.8, 14.8]) {
      box(front - .7, front + 1.05, v - 1.45, v + 1.45, 0, 15, "brickDark");
      box(front + .2, front + 1.9, v + Math.sign(v) * 1.6 - 1, v + Math.sign(v) * 1.6 + 1, 1, 16, "limestone");
    }
    // Deep door leaves and a lifted grille inside the outer arch, behind the sill.
    for (let v = -12; v <= 12; v += 6) {
      const top = 14 + 10 * Math.sqrt(Math.max(0, 1 - (v / 13.5) ** 2));
      box(67, 69, v - .9, v + .9, 7, top, "lattice");
    }
    box(63, 64.5, -13, 13, 0, 24, "dark");
    for (const z of [10, 18]) box(67, 69, -12, 12, z, z + 1.6, "wood");
    for (const z of [30, 49]) {
      box(back - .7, front + 1.2, -radius - .9, radius + .9, z, z + 2.2, "brickDark");
      for (let v = -radius + 2; v < radius; v += 4.6) box(front, front + 1.5, v, v + 2, z + 2, z + 3.1, "plaster");
      for (let a = back + 1; a < front; a += 4.6) for (const sign of [-1, 1])
        box(a, a + 2.1, sign * radius - .9, sign * radius + .9, z + 2, z + 3.1, "plaster");
    }
    for (const v of [-17, 0, 17]) {
      recessedArch(m, (x, z) => [front + .65, v + x, z], 5.8, 36, 42, 5.4, "plaster", "brickDark");
      if (v === 0) box(front + .7, front + 1.7, -1.25, 1.25, 36, 43, "dark");
    }
    for (const side of [-1, 1]) for (const a of [u - 11, u + 10]) {
      recessedArch(m, (x, z) => [a + x, side * (radius + .65), z], 5.7, 33, 42, 5.4, "plaster", "brickDark");
      box(a - 1.3, a + 1.3, side * radius - 1.1, side * radius + 1.1, 11, 19, "dark");
    }
    // Upper floors are octagonal, with light recessed fields on the four broad sides.
    octagon(m, u, 52, 54, 25, 6, "limestone");
    octagon(m, u, 54, 74, 23, 9, "brick");
    for (const side of [-1, 1]) for (const shift of [-6.5, 6.5]) {
      recessedArch(m, (x, z) => [u + side * 23.1, shift + x, z], 5.4, 58, 67, 3.2, "plaster", "brickDark");
      recessedArch(m, (x, z) => [u + shift + x, side * 23.1, z], 5.4, 58, 67, 3.2, "plaster", "brickDark");
      box(u + side * 23 - .6, u + side * 23 + 1.5, shift - 1.5, shift + 1.5, 62, 68, "dark");
      box(u + shift - 1.5, u + shift + 1.5, side * 23 - .6, side * 23 + 1.5, 62, 68, "dark");
    }
    octagon(m, u, 72, 74.8, 24, 8.5, "brickDark");
    octagon(m, u, 74.8, 76.6, 25.5, 8.8, "roofDark");
    for (let i = 0; i < 13; i++) {
      const radius = 26 * (1 - i / 13), z = 76 + i * 2.05;
      octagon(m, u, z, z + 2.3, radius, radius * .38, i % 4 === 1 ? "roofDark" : "tile");
    }
    rod([u, 0, 103], [u, 0, 107], 1.15, "iron");
    // Short shoulders of the western curtain wall meet the lower gate tower.
    for (const side of [-1, 1]) {
      const v0 = Math.min(side * 24, side * 49), v1 = Math.max(side * 24, side * 49);
      box(10, 29, v0, v1, 0, 4, "limestone");
      box(10, 29, v0, v1, 4, 24, "brick");
      box(9, 30, v0, v1, 23, 26, "brickDark");
      box(8, 31, v0, v1, 25, 27, "tile");
      for (let v = v0 + 4; v < v1 - 1; v += 10) {
        box(28.7, 30.4, v - 1.5, v + 1.5, 13, 20, "dark");
        box(29, 30.7, v - 2.3, v + 2.3, 20, 21.7, "plaster");
      }
      for (const z of [7, 20]) box(28.3, 30, v0, v1, z, z + 1.8, "brickDark");
    }
    return {parts: m.parts, u, unit, bounds: {radius: 35, height: 72}};
  }

  const cottages = [
    {label: "plastered-house", half: 23, depth: 14, h: 17, roof: 14, wall: "cream", tile: "tile", shutter: "blue"},
    {label: "timber-house", half: 21, depth: 13, h: 16, roof: 17, wall: "wood", tile: "roofDark", shutter: "plaster"},
    {label: "hillside-cottage", half: 18, depth: 13, h: 15, roof: 13, wall: "sage", tile: "slate", shutter: "cream"},
    {label: "farm-barn", half: 25, depth: 16, h: 20, roof: 12, wall: "roofDark", tile: "slate", shutter: "wood", barn: true},
    {label: "brick-house", half: 21, depth: 15, h: 20, roof: 12, wall: "brick", tile: "tile", shutter: "plaster"},
  ];
  const street = u => 264 + 23 * Math.sin((u - 490) * .008) + 14 * Math.sin(u * .017);
  const homes = [
    [556, 347, 0, -1, -7], [650, 393, 2, -1, 12], [747, 367, 1, -1, 4], [838, 407, 3, -1, -7],
    [937, 367, 4, -1, -6], [1042, 353, 0, -1, 12], [1154, 388, 1, -1, -9],
    [764, -288, 2, 1, 7], [872, -320, 1, 1, -9], [985, -274, 4, 1, 3], [1086, -333, 3, 1, 0],
  ].map(([u, v, type, side, tilt]) => ({u, v, type, side, tilt, z: side < 0 ? 8 : 4}));

  function terrainDefinition() {
    const palette = {
      grass: "#89995f", meadow: "#9da36a", lawn: "#8ba76a", shade: "#738c55", dried: "#ada877",
      road: "#bdb19a", roadEdge: "#b0a58a", court: "#c6bba6", joints: "#ad9e87", causeway: "#b3a081",
      path: "#cbb99a", garden: "#a9a477", hedgeBed: "#788b56", soil: "#97835f", field: "#a99b70", crop: "#839051",
      stone: "#ad9f87", earth: "#958765", bank: "#87946a", mud: "#a1977c", shallows: "#88a79c",
      water: "#69938b", reflection: "#7ca29a",
    };
    const wet = new Set(["shallows", "water", "reflection"]);
    const walkableMaterials = new Set(["grass", "meadow", "dried", "road", "roadEdge", "court", "joints", "causeway", "path"]);
    const {noise, hash} = createFieldTerrainGrid();
    const yaw = heading * Math.PI / 180, sin = Math.sin(yaw), cos = Math.cos(yaw);
    const plots = [[568, 435, 34, 36, -.15], [638, 486, 48, 44, .08], [791, 492, 69, 36, -.06],
      [913, 514, 38, 36, .13], [968, 450, 58, 31, .18], [1084, 471, 48, 35, -.1],
      [732, 578, 78, 41, .06], [959, 591, 92, 48, -.13], [811, -375, 52, 34, -.12]];
    function pondDistance(u, v) {
      const t = (u - 258) / 397, breadth = 176 * Math.sqrt(Math.max(0, 1 - t * t));
      const center = -418 - 24 * Math.sin((u - 100) * .008);
      const inlet = 9 * Math.sin(u * .033) + 12 * Math.sin(u * .018 + .4);
      return Math.min((1 - Math.abs(t)) * 180, center + breadth + inlet - v, v - (center - breadth + inlet * .6));
    }
    function moatDistance(u, v) {
      const a = (u - (140 + 16 * Math.sin(v * .014))) / 47;
      // The townward causeway separates the north and south pockets of the old moat.
      return Math.min((1 - Math.abs(a)) * 47, Math.abs(v) - 227, 376 - Math.abs(v));
    }
    const wetDistance = (u, v) => Math.max(pondDistance(u, v), moatDistance(u, v));
    function paving(u, v) {
      const row = Math.floor(v / 22), joint = ((u + (row % 2) * 15) % 30 + 30) % 30;
      return joint < 2.8 || Math.abs(v - row * 22) < 2 ? "joints" : "court";
    }
    function gardenPath(u, v) {
      return Math.abs(u - 306) < 13 || Math.abs(v - 390) < 12 || Math.abs(v - 478) < 8 ||
        Math.abs(u - 204) < 7 || Math.abs(u - 409) < 7 || Math.abs(v - 319) < 7 || Math.abs(v - 542) < 7;
    }
    function parkPath(u, v) {
      const curve = -108 + .17 * (v - 120) + 20 * Math.sin(v * .014);
      return Math.abs(u - curve) < 11 || Math.abs(v - (150 + 22 * Math.sin(u * .014))) < 9 && u < 60 ||
        u < -160 && Math.abs(v - (55 + 40 * Math.sin(u * .01))) < 7;
    }
    function sample(u, v) {
      const d = Math.abs(v), broad = noise(u / 66, v / 55), fine = noise(u / 24, v / 20);
      const meadow = broad > .65 ? "meadow" : broad < .31 ? "dried" : "grass";
      if (u >= 47 && d <= 216) {
        const width = 86 + 20 * Math.sin(u * .007), roadCenter = 11 * Math.sin((u - 312) * .009);
        if (u < 120) return {z: 0, material: d < 127 + (u - 48) * .65 ? paving(u, v) : meadow};
        if (u < 203) {
          if (u < 128 || u > 194) return {z: 0, material: d < 198 ? "joints" : "roadEdge"};
          if (d > 206) return {z: 0, material: "roadEdge"};
          return {z: 0, material: d < 135 ? paving(u, v) : "causeway"};
        }
        if (u < 271 && d < 185 - (u - 203) * .82) return {z: 0, material: paving(u, v)};
        const branch = Math.abs(u - (469 + (v - 125) * .7));
        if (branch < 11 && v > 60 || Math.abs(u - 306) < 13 && v > 96) return {z: 0, material: "path"};
        if (Math.abs(v - roadCenter) < width) return {z: 0, material: fine > .75 ? "roadEdge" : "road"};
        if (Math.abs(v - roadCenter) < width + 16) return {z: 0, material: "roadEdge"};
        return {z: 0, material: meadow};
      }
      const wet = wetDistance(u, v);
      if (wet >= 0) {
        const wave = Math.sin(u * .065 + v * .08 + 2 * Math.sin(u * .024));
        return {z: waterLevel, material: wet < 11 ? "shallows" : wave > .65 && broad > .43 ? "reflection" : "water"};
      }
      const home = homes.find(h => Math.abs(u - h.u) < 37 && Math.abs(v - h.v) < 34);
      if (home) return {z: home.z, material: fine > .57 ? "garden" : "soil"};
      if (wet > -24) {
        const slope = waterLevel + 24 * ease(0, 24, -wet);
        const approach = u > 93 && u < 203 && d < 245;
        return {z: slope, material: approach ? "stone" : wet > -7 ? "mud" : wet > -15 ? "bank" : "earth"};
      }
      if (u > -177 && u < -111 && v > 77 && v < 139) return {z: 8, material: "garden"};
      if (u > -125 && u < -74 && Math.abs(v - 106) < 7) return {z: 8, material: "path"};
      if (u >= -5 && u <= 93 && d < 105) return {z: 0, material: paving(u, v)};
      if (u < 122 && v < 230 && d < 216 && u > 5) return {z: 0, material: meadow};
      if (v > 217 && u < 520 && u > 185) {
        const garden = u > 194 && u < 421 && v > 307 && v < 554;
        const dike = 580 + 12 * Math.sin(u * .029);
        let z = 8 * ease(218, 299, v) + 24 * Math.exp(-(((v - dike) / 34) ** 2));
        if (u > 425) z *= 1 - .72 * ease(425, 510, u);
        if (garden) return {z: 8, material: gardenPath(u, v) ? "path" : broad > .55 ? "lawn" : "hedgeBed"};
        if (Math.abs(u - 306) < 13 || Math.abs(u - (469 + (v - 125) * .7)) < 11 || Math.abs(v - 294) < 8 || Math.abs(v - dike - 8) < 8)
          return {z, material: "path"};
        return {z, material: Math.abs(v - dike) < 24 ? "bank" : meadow};
      }
      if (u < 185) {
        const dike = 15 * Math.exp(-(((v - 374 - 13 * Math.sin(u * .014)) / 38) ** 2));
        const hills = 12 * ease(75, 255, -u) + 8 * noise(u / 115, v / 98);
        const z = d < 216 && u > 0 ? 0 : hills + dike;
        if (parkPath(u, v)) return {z, material: "path"};
        if (v > 220 && Math.abs(u - 105) < 14) return {z, material: "path"};
        return {z, material: broad > .57 ? "shade" : meadow};
      }
      if (u >= 485 && v > 216 || u >= 636 && v < -216) {
        const north = v > 0, center = north ? street(u) : -245 - 12 * Math.sin(u * .013);
        const distance = Math.abs(v - center), z = north ? 8 * ease(216, 315, v) : 4 * ease(216, 250, -v);
        if (distance < 11) return {z, material: "road"};
        if (distance < 20) return {z, material: "roadEdge"};
        if (north && Math.abs(u - (469 + (v - 125) * .7)) < 11 && v < center) return {z, material: "path"};
        if (north && (Math.abs(v - (548 + 11 * Math.sin(u * .009))) < 7 || Math.abs(u - 717 - (v - 460) * .14) < 6 && v > 425))
          return {z, material: "path"};
        if (homes.some(h => Math.abs(u - h.u) < 6 && (v - center) * (north ? 1 : -1) > 0 && (v - h.v) * (north ? 1 : -1) < 0))
          return {z, material: "path"};
        for (const [pu, pv, w, h, slope] of plots) {
          const dv = v - pv - (u - pu) * slope;
          if (Math.abs(u - pu) >= w || Math.abs(dv) >= h) continue;
          const edge = Math.min(w - Math.abs(u - pu), h - Math.abs(dv));
          return {z, material: edge < 5 ? "soil" : Math.sin(dv * .31) > .04 ? "crop" : "field"};
        }
        return {z, material: distance < 40 ? "garden" : meadow};
      }
      if (v < -218 && wet > -64) {
        if (Math.abs(wet + 39) < 8) return {z: 0, material: "path"};
        return {z: 0, material: wet > -34 ? "bank" : meadow};
      }
      return {z: 0, material: meadow};
    }
    const terrain = {
      base: "land", color: palette.grass, floorColor: palette.road, colors: palette, walkableMaterials, sample, homes, wetDistance,
      isWater(u, v) { return wet.has(sample(u, v).material); },
      elevation(u, v) { return Math.round(sample(500 + Math.round((u - 500) / cell) * cell, Math.round(v / cell) * cell).z / cell) * cell; },
      features: [{shape: "area", material: "road", level: 0, points: [[40, -216], [970, -216], [970, 216], [40, 216]]
        .map(([u, v]) => [-(u - 500) * sin - v * cos, (u - 500) * cos - v * sin])}],
      build(renderer, camera) {
        const half = 360, width = 2 * half + 1, area = width * width, origin = 12;
        const grid = {...createFieldTerrainGrid(), cell, half, width, area}, indices = {}, values = {}, names = [];
        const shades = [.8, .9, .96, 1, 1.05, 1.12, 1.21];
        for (const [name, hex] of Object.entries(palette)) {
          const rgb = parseInt(hex.slice(1), 16), channels = [rgb >> 16, rgb >> 8 & 255, rgb & 255];
          values[name] = shades.map(s => channels.reduce((n, c) => (n << 8) | Math.min(255, Math.round(c * s)), 0));
          const first = indices[name] = grid.ramp(...values[name]);
          shades.forEach((_, i) => { names[first + i] = name; });
        }
        const heights = new Uint8Array(area), tops = new Uint8Array(area), sides = new Uint8Array(area);
        let highest = origin;
        for (let row = 0; row < width; row++) for (let col = 0; col < width; col++) {
          const i = row * width + col, u = 500 + (row - half) * cell, v = (half - col) * cell;
          const {z, material} = sample(u, v);
          heights[i] = origin + Math.round(z / cell);
          highest = Math.max(highest, heights[i]);
          const light = wet.has(material) ? 0 : clamp(Math.round((hash(row, col) - .5) * .8 + (noise(u / 52, v / 47) - .5) * 1.42), -1, 1);
          tops[i] = indices[material] + 3 + light;
          sides[i] = indices[material === "mud" || material === "bank" ? "mud" : "earth"] + 2;
        }
        const surface = {...renderer, drawStack(canvas, volume, angle, options) { return renderer.drawStack(canvas, volume, angle, {...options, surface: true}); }};
        const baked = bakeFieldTerrain(surface, camera, grid, origin, heights, tops, highest, (_row, _col, i, z) =>
          z % 4 === 1 ? sides[i] + 1 : sides[i]);
        const waterColors = new Set([...wet].map(name => values[name][3]));
        let lastView, mask;
        baked.waterMask = (ctx, view) => {
          if (lastView === view) return mask;
          const image = new Uint32Array(ctx.getImageData(0, 0, view.width, view.height).data.buffer);
          mask = Uint8Array.from(image, n => Number(waterColors.has(((n & 255) << 16) | (n & 0xff00) | ((n >>> 16) & 255))));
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

  function house(type) {
    const m = createModel(), {box, rod} = m;
    const {half: w, depth: d, h, roof: rise} = type;
    box(-d, d, -w, w, 0, 3, "limestone");
    box(-d + .3, d, -w, w, 3, h, type.wall);
    box(-d - 1, d + 1, -w - 1, w + 1, h - 1, h + 1.5, "wood");
    for (let z = 5; z < h; z += 3.8) {
      if (type.wall === "wood" || type.barn) box(-d - .6, d + .6, -w - .6, w + .6, z, z + .65, "roofDark");
      if (type.wall === "brick") box(d, d + .35, -w, w, z, z + .8, "brickDark");
    }
    const door = type.barn ? 6.5 : 3.5;
    box(d - .2, d + .9, -door, door, 0, h * .73, "dark");
    for (const sign of [-1, 1]) {
      box(d + .3, d + 1.3, sign * (door + .6) - .6, sign * (door + .6) + .6, 0, h * .76, type.shutter);
      if (type.barn) continue;
      const v = w * .57 * sign;
      box(d, d + 1, v - 4, v + 4, 6, 13, type.shutter);
      box(d + .6, d + 1.4, v - 2.85, v + 2.85, 7, 12, "glass");
      box(d + 1, d + 1.5, v - .4, v + .4, 7, 12, "plaster");
      box(d, d + 2.2, v - 4.4, v + 4.4, 5, 6.2, "limestone");
      box(-d - 1.1, -d, v - 3.9, v + 3.9, 6, 13, type.shutter);
      box(-d - 1.45, -d - .5, v - 2.6, v + 2.6, 7, 11.5, "glass");
      box(-5, 5, sign * w - .6, sign * w + .6, 6, 12.5, type.shutter);
      box(-3, 3, sign * w - .85, sign * w + .85, 7, 11.5, "glass");
    }
    box(d, d + 2, -door - .8, door + .8, h * .73, h * .73 + 1.1, "wood");
    const hip = type.label === "plastered-house" || type.barn;
    for (let i = 0; i < 9; i++) {
      const t = i / 9, depth = (d + 2) * (1 - t), end = w + 2 - (hip ? t * d * .7 : 0);
      box(-depth, depth, -end, end, h + rise * t, h + rise * (i + 1) / 9 + .3, i % 3 === 1 ? "roofDark" : type.tile);
      if (!hip) box(-Math.max(.6, depth - 2), Math.max(.6, depth - 2), -w, w, h + rise * t, h + rise * (i + 1) / 9 + .1, type.wall);
    }
    const ridgeEnd = hip ? w + 2 - d * .7 : w + 2;
    rod([0, -ridgeEnd, h + rise], [0, ridgeEnd, h + rise], 1.15, type.tile);
    if (!type.barn) {
      box(-6, -1.2, w * .32 - 2, w * .32 + 2, h + rise - 4, h + rise + 5, "brickDark");
      box(-6.7, -.5, w * .32 - 2.7, w * .32 + 2.7, h + rise + 4, h + rise + 5.3, "limestone");
    }
    return m;
  }

  function scenery(terrain) {
    const assets = [], props = [];
    const add = (label, m, radius, height, surface = false) => assets.push({label, parts: m.parts, bounds: {radius, height}, surface});
    const place = (label, u, v, size = 1, angle = heading) => props.push({label, u, v, size, angle});
    for (const type of cottages) add(type.label, house(type), 31, 49);
    for (const h of homes) place(cottages[h.type].label, h.u, h.v, 1, heading + h.side * 90 + h.tilt);
    // Brick chapel with an asymmetrical belfry and a gilded mosaic on the west facade.
    {
      const m = createModel(), {box, rod} = m;
      box(-28, 16, -13, 13, 0, 25, "brick");
      for (let i = 0; i < 8; i++) box(-29, 17, -14 + i * 1.6, 14 - i * 1.6, 25 + i * 1.3, 26.5 + i * 1.3, "slate");
      box(11, 21, -12, 12, 0, 21, "brickDark");
      recessedArch(m, (x, z) => [21.3, x - 3, z], 4, 0, 10, 4, "dark", "plaster");
      recessedArch(m, (x, z) => [21.3, x - 3, z], 6, 17, 24, 4, "gold", "plaster");
      box(2, 18, 10, 22, 0, 26, "brick");
      box(3, 17, 11, 21, 26, 40, "brickDark");
      for (const side of [-1, 1]) box(10 + side * 7 - .6, 10 + side * 7 + .6, 14, 18, 31, 37, "dark");
      for (let j = 0; j < 6; j++) box(2 + j * 1.2, 18 - j * 1.2, 10 + j, 22 - j, 40 + j * 1.5, 42 + j * 1.5, "slate");
      rod([10, 16, 48], [10, 16, 53], .8, "iron");
      rod([10, 14, 51], [10, 18, 51], .65, "iron");
      add("chapel-crypt", m, 33, 58);
      place("chapel-crypt", -142, 107, .9, heading - 12);
    }
    for (const type of ["oak", "young-tree", "willow", "shrub", "rushes", "flower-bed"]) {
      const m = createModel(), {oval, rod} = m;
      if (type === "oak") {
        rod([0, 0, 0], [0, 1, 25], 2.2, "wood");
        for (const [u, v, z, r] of [[-7, 0, 24, 10], [7, 3, 28, 11], [0, -8, 31, 10], [-7, 9, 29, 9], [1, 1, 39, 10]]) {
          rod([0, 0, 16], [u, v, z], 1.2, "wood");
          oval(u, v, z, r, r * .9, r * .79, z > 29 ? "leaf" : "leafDark");
        }
      } else if (type === "young-tree") {
        rod([0, 0, 0], [0, 0, 17], 1.1, "wood");
        oval(-1, 2, 15, 7, 6, 7, "leafDark"); oval(3, -1, 21, 7, 6, 8, "leafBright"); oval(-3, -3, 20, 6, 6, 7, "leaf");
      } else if (type === "willow") {
        rod([0, 0, 0], [1, -1, 21], 2, "wood");
        for (const [u, v, z] of [[-7, 3, 18], [7, 2, 20], [1, -7, 20], [-7, -5, 24], [6, -4, 24], [0, 0, 29]]) {
          rod([0, 0, 16], [u, v, z], 1.2, "wood");
          oval(u, v, z, 8, 6, 9, z > 24 ? "leafBright" : "willow");
        }
      } else if (type === "shrub") {
        oval(-4, 1, 3.5, 6, 5, 3.5, "leafDark"); oval(3, -2, 4, 5, 5, 4, "leaf"); oval(4, 4, 5, 4, 4, 4, "leafBright");
      } else if (type === "rushes") {
        for (const [u, v, h] of [[-4, -2, 9], [-2, 3, 6], [0, 0, 11], [3, -3, 7], [5, 2, 9]]) {
          rod([u, v, 0], [u * 1.4, v * 1.2, h], .64, "grass");
          oval(u * 1.4, v * 1.2, h, .7, .8, 1.5, "wood");
        }
      } else {
        oval(0, 0, 2, 6, 5, 2, "leaf");
        for (const [u, v] of [[-3, 1], [1, -2], [3, 2]]) oval(u, v, 4, 1.8, 1.8, 1.5, "blossom");
      }
      add(type, m, 22, 50);
    }
    // Formal garden compartments follow the crossing gravel walks.
    for (const [label, length] of [["hedge-28", 28], ["hedge-42", 42]]) {
      const m = createModel(), {box, oval} = m;
      box(-3.1, 3.1, -length / 2, length / 2, 0, 5.8, "hedge", 1.4);
      for (let v = -length / 2 + 3; v < length / 2; v += 6) oval(0, v, 5, 3.1, 4, 2.8, "leafBright");
      add(label, m, 25, 9);
    }
    for (const u of [224, 283, 330, 389]) {
      for (const v of [352, 434, 510]) {
        place("hedge-28", u, v, 1, heading);
        place("flower-bed", u + 11, v - 7, .8);
      }
    }
    for (const u of [254, 360]) for (const v of [338, 366, 420, 448, 496, 524]) place("hedge-42", u, v, 1, heading + 90);
    for (const [u, v, size] of [[205, 379, .8], [207, 453, .9], [207, 540, .84], [406, 370, .9], [408, 449, .86], [405, 527, .75],
      [245, 558, .82], [300, 558, .78], [351, 556, .8]]) {
      place("young-tree", u, v, size);
    }
    for (const [u, v, size] of [[-230, 29, .9], [-172, 48, .75], [-230, 168, .9], [-138, 196, 1], [-220, 273, 1.05], [-80, 262, .77],
      [-34, 320, .88], [38, 350, .9], [3, 438, .94], [98, 422, .8], [-107, 328, .85], [-151, 402, .95],
      [-225, -62, 1], [-175, -36, .88], [-130, -31, .75], [-96, -110, .89], [-72, -49, .78], [-193, -108, .85],
      [-244, 343, 1], [-55, 397, .84], [56, 496, .95], [124, 525, .87]]) place("oak", u, v, size, heading + u % 17);
    for (const [u, v] of [[-190, 21], [-120, 45], [-208, 220], [-72, 197], [-98, 278], [-24, 280], [10, 374], [74, 393], [117, 447],
      [-146, -79], [-231, -9], [-100, -55], [-196, 311], [32, 471], [151, 488]])
      place("young-tree", u, v, .78 + (Math.abs(u) % 3) * .07, heading + v % 11);
    for (const [u, v] of [[-211, 49], [-136, 20], [-191, 190], [-72, 247], [-29, 296], [9, 325], [42, 407], [117, 433], [172, 394], [181, 472],
      [-240, -43], [-140, -28], [-122, -111], [-95, -85], [-59, 54], [-27, 118], [-157, 251], [88, 480], [161, 516]])
      place("shrub", u, v, .8 + (Math.abs(u) % 5) * .045);
    // Rushes and willow groves follow the southern pond rather than the formal tree rows.
    for (const u of [-45, 20, 71, 115, 205, 277, 326, 405, 469, 536, 583]) {
      let v = -375;
      while (v < -222 && terrain.wetDistance(u, v) >= -9) v += 2;
      for (const [du, dv] of [[0, 9], [8, 13], [15, 5], [21, 12]]) if (v + dv < -220 && terrain.elevation(u + du, v + dv) >= -4 && !terrain.isWater(u + du, v + dv))
        place("rushes", u + du, v + dv, .85 + (u % 7) * .027, heading + u % 13);
    }
    for (const [u, v, s] of [[-74, -289, .92], [-35, -266, .84], [33, -230, .92], [254, -225, .78], [390, -247, .87], [457, -247, .84], [556, -280, .91], [616, -267, .82], [604, -306, .88]]) {
      if (!terrain.isWater(u, v) && terrain.elevation(u, v) >= -4) place("willow", u, v, s, heading + u % 19);
    }
    for (const [u, v] of [[-64, -225], [4, -231], [100, -243], [262, -227], [389, -221], [532, -253], [629, -261]])
      if (!terrain.isWater(u, v) && terrain.elevation(u, v) >= -4) place("shrub", u, v, .75);
    // Town gardens have fruit trees, sheds and a few rustic fence sections.
    {
      const m = createModel(), {box, rod} = m;
      for (const v of [-14, 0, 14]) box(-1.4, 1.4, v - 1.3, v + 1.3, 0, 8, "wood");
      rod([0, -14, 3], [0, 14, 3], .75, "wood"); rod([0, -14, 6], [0, 14, 6], .75, "wood");
      add("garden-fence", m, 18, 10);
      for (const h of homes) {
        place("garden-fence", h.u - 32, h.v + (h.side < 0 ? 20 : -21), .9, heading);
        place("young-tree", h.u + 33, h.v + (h.side < 0 ? 18 : -19), .66 + h.type * .07, heading + h.tilt);
        place("shrub", h.u - 22, h.v + (h.side < 0 ? 27 : -26), .8);
      }
    }
    for (const [u, v, s] of [[584, 452, .84], [713, 461, .75], [873, 472, .83], [1005, 429, .8], [1118, 464, .87], [1135, 329, .65], [930, -363, .8], [1045, -303, .82]])
      place("oak", u, v, s, heading + u % 18);
    for (const [u, v, type, size, tilt] of [[598, 402, 3, .68, -5], [689, 450, 1, .7, 13], [858, 487, 3, .65, -8],
      [972, 405, 3, .62, 2], [1110, 414, 2, .65, -12], [1180, 448, 3, .78, -7]])
      place(cottages[type].label, u, v, size, heading - 90 + tilt);
    for (const [u, v] of [[578, 506], [612, 522], [667, 551], [692, 571], [763, 545], [816, 558], [850, 541],
      [881, 570], [926, 557], [997, 538], [1031, 568], [1093, 532], [1125, 551], [1146, 521]])
      place("young-tree", u, v, .75 + u % 4 * .045, heading + v % 17);
    for (const [u, v] of [[570, 527], [629, 552], [762, 569], [847, 554], [882, 586], [991, 550], [1054, 542], [1096, 568]])
      place("shrub", u, v, .9);
    return {assets, props};
  }

  function createFrames(renderer, fallback, assets) {
    const slots = ["iv", "ash", "ink", "red", "sun", "apr", "tea", "pink", "sea", "sky", "ice", "lil", "plum", "moss",
      "lime", "wood", "clay", "slate", "deep", "steel", "foam", "gold", "gum", "berry", "tan"];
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
      const resolution = Math.max(.125, Math.min(1.6, Math.round(size / 1.35 * 8) / 8)), key = `${angle}/${resolution}/${stretch}`;
      if (!item.frames.has(key)) {
        const bounds = {radius: Math.ceil(item.bounds.radius * resolution) + 2, height: Math.ceil(item.bounds.height * resolution) + 2};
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
    const yaw = camera.heading * Math.PI / 180, du = fort.u - sill;
    const side = -du * Math.sin(yaw), depth = du * Math.cos(yaw) * camera.pitch;
    const volume = renderer.sculpt(paint(fort.parts).join(";"), 1, 1, fort.bounds), canvas = document.createElement("canvas");
    renderer.drawStack(canvas, {...volume, pixelColors}, camera.heading);
    return (ctx, x, y, scale) => {
      const pixel = fort.unit * scale;
      ctx.drawImage(canvas, Math.round(x + side * scale - volume.frameHalf * pixel), Math.round(y + depth * scale - volume.floor * pixel),
        Math.round(canvas.width * pixel), Math.round(canvas.height * pixel));
    };
  }

  function waterMotion(ground, camera, terrain) {
    const yaw = camera.heading * Math.PI / 180, sin = Math.sin(yaw), cos = Math.cos(yaw), frac = n => n - Math.floor(n);
    return (ctx, view, seconds) => {
      if (seconds === null) return;
      const {width, height, scale, middle} = view, mask = ground.waterMask(ctx, view);
      ctx.save(); ctx.fillStyle = "#d5e5da";
      for (let i = 0; i < 460; i++) {
        const u = -145 + 840 * frac(i * .618 + seconds * .012), v = -565 + 930 * frac(i * .371 + seconds * .005);
        if (terrain.wetDistance(u, v) <= 8) continue;
        const length = 4 + i % 4;
        for (let k = 0; k < length; k++) {
          const x = Math.round(width / 2 + (-(u + k * 2.4 - 500) * sin - v * cos) * scale);
          const y = Math.round(middle + (((u + k * 2.4 - 500) * cos - v * sin) * camera.pitch - waterLevel) * scale);
          if (x < 0 || x >= width || y < 0 || y >= height || !mask[y * width + x]) continue;
          ctx.globalAlpha = .36 * Math.sin(Math.PI * (k + .5) / length);
          ctx.fillRect(x, y, 1, 1);
        }
      }
      ctx.restore();
    };
  }

  const fort = gateTower(), terrain = terrainDefinition();
  registerRegionalField({
    country: "eu", id: 42, key: "belarus", place: "ベラルーシ",
    name: "ミール城の門塔と庭園",
    site: "グロドノ州ミール城複合体・西門、北のイタリア式庭園、城池と景観公園",
    landmark: "ミール城の西門塔",
    description: "町から東へ歩くと、赤煉瓦と白漆喰の装飾を持つミール城の西門塔に着く。方形の塔身は上層で八角形に変わり、瓦葺きの寄棟屋根がそびえる。門の前には街道、北にはかつてのイタリア式庭園と土塁、南には城池、東には木立の景観公園と礼拝堂墓所がある。戦場では塔高約25mと城壁・池岸・土塁の高低差を縮め、門から町家や畑へ続く道と橋台の幅、庭園・池・礼拝堂までの距離を調整している。",
    sources: [
      ["UNESCO世界遺産・ミール城複合体", "https://whc.unesco.org/en/list/625/"],
      ["UNESCO推薦書・西門塔、庭園、池、公園の配置と構造", "https://whc.unesco.org/uploads/nominations/625.pdf#page=31"],
      ["UNESCO・複合体と町の配置図", "https://whc.unesco.org/document/169794#page=8"],
      ["UNESCO公式写真集", "https://whc.unesco.org/en/list/625/gallery/"],
      ["ミール城の外観と門塔の写真・ミンスク歴史資料", "https://data.minsk.by/history/mir/index.html"],
      ["ICOMOS評価書・東の礼拝堂墓所", "https://whc.unesco.org/document/1076#page=40"],
      ["ユネスコ国内委員会・ミール城の変遷", "https://unesco.ru/en/news/mir-castle/"],
    ],
    terrain, fort: fort.parts, fortScale: fort.unit,
    build(art, {renderer, model, sceneryFrame}) {
      const {camera} = art, ground = terrain.build(renderer, camera), {assets, props} = scenery(terrain);
      const {frame, paint, pixelColors, models} = createFrames(renderer, sceneryFrame, assets);
      const scene = createFieldScenery(ground, frame, terrain.color, camera.pitch);
      for (const item of models.values()) model(item.label, item.parts, camera.heading, item.surface);
      for (const {label, u, v, size, angle} of props) scene.place(label, u, v, size, angle);
      const animate = waterMotion(ground, camera, terrain);
      return {...scene, terrain: ground, name: this.name, description: this.description, hasMotion: true,
        paintMotion(ctx, view, seconds) { scene.paintMotion(ctx, view, seconds); animate(ctx, view, seconds); },
        drawEnemyFort: fortStamp(renderer, camera, fort, paint, pixelColors)};
    },
  });
})();
