"use strict";

(() => {
  const heading = 309, sill = 76, cell = 4;
  const clamp = (n, low, high) => Math.max(low, Math.min(high, n));
  function ease(a, b, n) {
    const t = clamp((n - a) / (b - a), 0, 1);
    return t * t * (3 - 2 * t);
  }

  const colors = {
    marble: ["#9c917c", "#d5c9b2", "#e9ddc5"], ivory: ["#b6a98e", "#e6dac1", "#f3e9d5"],
    worn: ["#857a64", "#b6a991", "#cdbfa4"], shadow: ["#554b40", "#857968", "#a99b82"],
    grey: ["#77766f", "#9c9b91", "#b8b5a6"], dark: ["#514b43", "#70695f", "#948d7b"],
    limestone: ["#918878", "#b9af9a", "#d2c6ab"], edge: ["#a89c87", "#d1c3a9", "#e5d5ba"],
    wood: ["#695b48", "#8c775c", "#ac9071"], olive: ["#545f42", "#79845c", "#9ca67c"],
    foliage: ["#667655", "#91a07b", "#b3b99a"], cypress: ["#3d5945", "#5b7556", "#788c64"],
    brush: ["#79744d", "#a09c65", "#bcb781"], scrub: ["#626c43", "#899461", "#a5b47a"],
  };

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
    function rod(a, b, radius, material) {
      add("l", [...point(...a), ...point(...b), radius / unit], material);
    }
    return {parts, box, oval, rod};
  }

  function column(m, u, v, low, high, radius, ionic = false) {
    const {box, rod} = m;
    if (ionic) box(u - radius - 1, u + radius + 1, v - radius - 1, v + radius + 1, low, low + 2, "worn");
    const topRadius = radius * .77, shaftTop = high - 4;
    rod([u, v, low + Number(ionic) * 2], [u, v, shaftTop], topRadius, "marble");
    for (let i = 0; i < 3; i++) {
      const start = i * (shaftTop - low) / 4 + low;
      rod([u, v, start], [u, v, start + (shaftTop - low) / 4], radius * (1 - i * .075), "marble");
    }
    for (const z of [low + 12, low + 26]) if (z < shaftTop - 1)
      rod([u, v, z], [u, v, z + .3], radius * .85, "worn");
    rod([u, v, shaftTop - 1], [u, v, shaftTop + 1.2], radius * 1.03, "ivory");
    box(u - radius * 1.15, u + radius * 1.15, v - radius * 1.15, v + radius * 1.15, high - 3, high, "ivory");
    if (ionic) for (const side of [-1, 1]) {
      rod([u - radius, v + side * radius, high - 3], [u + radius, v + side * radius, high - 3], 1.3, "edge");
    }
  }

  function entablature(m, rear, front, left, right, z, height, doric = true) {
    const {box} = m;
    box(rear, front, left, right, z, z + height * .44, "marble");
    box(rear - .7, front + .7, left - .7, right + .7, z + height * .43, z + height * .94, "worn");
    if (doric) for (let v = left + 2; v < right - 2; v += height * .77) {
      box(front - 1, front + .9, v, v + height * .36, z + height * .49, z + height * .91, "grey");
    }
    if (doric) for (const side of [left, right]) for (let u = rear + 3; u < front - 2; u += height * .77) {
      box(u, u + height * .36, side - 1, side + 1, z + height * .49, z + height * .91, "grey");
    }
    box(rear - 1.4, front + 1.4, left - 1.4, right + 1.4, z + height * .9, z + height * 1.16, "ivory");
  }

  function pediment(m, at, sign, left, right, base, rise, damaged = false, fill = "worn") {
    const {box, rod} = m, middle = (left + right) / 2, half = (right - left) / 2;
    for (let v = left; v < right; v += 2) {
      const high = base + rise * (1 - Math.abs((v + 1 - middle) / half));
      if (damaged && v > middle + 3 && v < middle + half * .45) continue;
      box(at - 2.2, at + 2.2, v, v + 2.1, base, high, fill);
    }
    for (const side of [-1, 1]) {
      const end = middle + side * half;
      rod([at, end, base + 1], [at, middle, base + rise], 1.45, "ivory");
      rod([at + sign, end, base + .7], [at + sign, middle, base + rise], .8, "marble");
    }
    box(at - 2, at + 2, left, right, base - 1.2, base + .5, "ivory");
  }

  function propylaia() {
    const u = -10, unit = 1.65, m = createModel(unit, u), {box} = m;
    // The central aisle is the level continuation of the west ascent, between the six Doric columns.
    const front = 66, rear = -41, posts = [-63, -43, -20, 20, 43, 63];
    for (const side of [-1, 1]) {
      for (let k = 0; k < 3; k++) {
        const [a, b] = side < 0 ? [-69 + k * 1.3, -11 - k * 1.1] : [11 + k * 1.1, 69 - k * 1.3];
        box(rear - 4 + k, front + 5 - k * 2, a, b, k * 1.4, k * 1.4 + 1.5, k === 1 ? "grey" : "marble");
      }
      box(rear, front - 25, side * 66 - 3, side * 66 + 3, 4, 42, "worn");
      for (let z = 8; z <= 38; z += 7) {
        for (let q = rear + ((z / 7) | 0) % 2 * 6; q < front - 25; q += 14) {
          box(q, Math.min(q + 11.7, front - 25), side * 69 - .8, side * 69 + .8, z, z + 5.6, "marble");
        }
      }
      for (const p of [-26, -2, 23]) column(m, p, side * 24, 4, 41, 2.9, true);
      box(rear + 2, 45, side < 0 ? -63 : 11, side < 0 ? -11 : 63, 3, 4.5, "grey");
    }
    box(rear, 55, -11, 11, 0, .8, "shadow");
    for (const v of posts) for (const face of [front, rear]) column(m, face, v, 4.2, 47, 3.7);
    // The five door openings are in the transverse wall, behind the west hall.
    for (const [a, b] of [[-69, -61], [-49, -40], [-28, -15], [15, 28], [40, 49], [61, 69]]) {
      box(35, 41, a, b, 3, 39, "dark");
      box(34, 42, a, b, 3, 6, "grey");
    }
    box(33, 42, -69, 69, 35, 42, "dark");
    for (const [a, b] of [[-20, -15], [15, 20]]) box(29, 55, a, b, 4, 40, "shadow");
    box(54, 58, -67, 67, 43, 47, "shadow");
    entablature(m, front - 5, front + 2, -68, 68, 47, 10);
    entablature(m, rear - 3, rear + 5, -68, 68, 47, 10);
    for (const [a, b] of [[-68, -60], [60, 68]]) entablature(m, rear + 4, front - 4, a, b, 47, 10);
    // Remains of the roof and marble pediments around an open central hall.
    pediment(m, front + 2, 1, -69, 69, 58, 20, false, "grey");
    pediment(m, rear - 2, -1, -69, 69, 58, 16, true);
    for (const side of [-1, 1]) {
      for (let k = 0; k < 5; k++) {
        const a = side * (65 - k * 4.3);
        box(rear + 2, rear + 15, a - 2.5, a + 2.5, 58 + k * 1.1, 60.5 + k * 1.1, k % 2 ? "worn" : "marble");
      }
    }
    // Larger northwestern wing and smaller, open southwestern portico.
    for (const wing of [{a: 71, b: 109, rear: -32, inner: 23, front: 65, tall: 33},
      {a: -104, b: -71, rear: 11, inner: 27, front: 59, tall: 27}]) {
      const {a, b, rear: back, inner, front: face, tall} = wing;
      box(back, face + 3, a, b, 0, 2, "grey");
      box(back + 1, face + 1, a + 1, b - 1, 2, 4, "marble");
      box(back, inner, a, b, 4, tall, "worn");
      if (a > 0) {
        box(inner - 2, face - 21, b - 4, b, 4, tall, "worn");
        for (let z = 5; z < tall; z += 6) for (let q = back + Math.floor(z / 6) % 2 * 6; q < face - 24; q += 13) {
          box(q, Math.min(q + 11, face - 21), b - 1, b + .7, z, z + 4.7, "marble");
        }
      }
      box(inner, inner + 1, a + 5, b - 5, 4, tall - 2, "shadow");
      for (let i = 0; i < 3; i++) column(m, face, a + 5 + i * (b - a - 10) / 2, 4, tall, 3.2);
      entablature(m, face - 3, face + 1, a - 1, b + 1, tall, 7);
      for (const v of [a, b - 3]) entablature(m, back - 1, face - 2, v, v + 3, tall, 7);
      pediment(m, face + 1, 1, a - 1, b + 1, tall + 8, 8, true);
      for (let q = back; q < inner; q += 6) box(q, q + 5, a + 3, b - 3, tall + 7, tall + 9, "marble");
    }
    // Retain all five openings while fitting the forecourt into the regular battle camera.
    const scale = .76;
    return {parts: m.parts, unit: unit * scale, u: sill + (u - sill) * scale, bounds: {radius: 77, height: 49}};
  }

  function terrainDefinition() {
    const paletteColors = {
      paving: "#c9c1ad", slab: "#d7cdb7", joint: "#aaa08c", gravel: "#bfb49e", grit: "#a9a18e",
      dust: "#c4ae90", ochre: "#b6a287", pale: "#c3b69c", rock: "#b9b09f", streak: "#8e8676",
      outcrop: "#c8beab", talus: "#a99c83", drygrass: "#a3a176", thyme: "#818b60", bare: "#b3a484",
      ashlar: "#b3a18b", coping: "#d7cbb2", stair: "#c6b59b", path: "#cbb99e", pathJoint: "#aa987e",
    };
    const walkableMaterials = new Set(["paving", "slab", "joint", "gravel", "grit", "dust", "ochre", "pale", "path", "pathJoint"]);
    const {noise, hash} = createFieldTerrainGrid();
    const yaw = heading * Math.PI / 180, sin = Math.sin(yaw), cos = Math.cos(yaw);
    const northEdge = u => 230 + 17 * Math.sin(u * .012) + 15 * Math.sin(u * .004 - .5) + 27 * ease(545, 665, u) * (1 - ease(744, 842, u));
    const southEdge = u => 225 + 11 * Math.sin(u * .012 + .8) + 18 * Math.sin(u * .003) + 32 * ease(330, 470, u) * (1 - ease(600, 722, u));
    const northTrack = u => northEdge(u) + 73 + 19 * Math.sin(u * .008);
    const southTrack = u => -southEdge(u) - 74 - 17 * Math.sin(u * .006 + 2);
    const innerPath = u => -104 - .16 * (u + 100);
    function joint(u, v, du, dv) {
      const row = Math.floor(v / dv), shift = u + row % 2 * du / 2 + 2 * Math.sin(row * 1.72);
      return v - row * dv < 3.5 || shift - Math.floor(shift / du) * du < 3.8;
    }
    function pavement(u, v, large = false) {
      return joint(u, v, large ? 28 : 19, large ? 19 : 14) ? "joint" : noise(u / 33, v / 23) > .58 ? "slab" : "paving";
    }
    function path(u, v) { return joint(u, v, 25, 16) ? "pathJoint" : "path"; }
    function stepZ(d, start, end, low, high) {
      const from = Math.round(low / cell), to = Math.round(high / cell), count = Math.abs(to - from);
      return cell * (from + Math.sign(to - from) * Math.floor(clamp((d - start) / (end - start), 0, 1) * count));
    }
    function rockMaterial(u, v, d) {
      const broad = noise(u / 95, v / 67), detail = noise(u / 28, v / 22);
      const strata = Math.sin(d * .11 + 2.3 * Math.sin(u * .027) + 4.5 * broad);
      if (broad > .63) return detail > .55 ? "thyme" : "drygrass";
      if (broad < .4) return detail > .57 ? "outcrop" : strata < -.55 && detail < .42 ? "streak" : "rock";
      return detail > .68 ? "rock" : detail < .32 ? "drygrass" : "talus";
    }
    function sample(u, v) {
      // The precinct inside the gateway sits on the continuous summit and the west facade on its open landing.
      if (u < 55 && Math.abs(v) < 191) {
        const z = 8 * (1 - ease(-112, -75, u));
        if (u < -80 && (Math.abs(v - innerPath(u)) < 17 || Math.abs(v - 17) < 15)) return {z, material: path(u, v)};
        if (u > -82 || u < -94 && Math.abs(v + 7) < 69) return {z, material: pavement(u, v, true)};
        return {z, material: noise(u / 45, v / 27) > .55 ? "dust" : "bare"};
      }
      // The south bastion carries Athena Nike's footprint; its approach steps meet the west landing.
      if (u > 79 && u < 278 && v < -198 && v > -331) {
        const west = 249 - (v + 251) * .34, edge = -306 + (u - 151) * .11;
        if (Math.abs(u - 135) < 17 && v >= -225) {
          const d = -v - 198;
          return {z: stepZ(d, 0, 20, 0, 20), material: d < 2 ? "path" : "stair"};
        }
        if (u > 94 && u < west && v < -219 && v > edge) {
          const border = u > west - 7 || v < edge + 7 || u < 101;
          return {z: 20, material: border ? "coping" : pavement(u, v)};
        }
        if (u > 88 && u < west + 9 && v < -211 && v > edge - 8) return {z: 8, material: "ashlar"};
      }
      if (u > 62 && u < 149 && v > 266 && v < 324) {
        const margin = Math.min(u - 63, 149 - u, v - 266, 324 - v);
        return {z: -12, material: margin < 6 ? "coping" : pavement(u, v, true)};
      }
      if (Math.abs(u - 105) < 13 && v >= 232 && v <= 270) {
        return {z: -Math.min(12, Math.floor(Math.max(0, v - 240) / 9) * 4), material: "stair"};
      }
      if (Math.abs(u - (113 - .06 * v)) < 20 && v >= 140 && v < 232) return {z: 0, material: pavement(u, v)};
      if (Math.abs(u - (131 - .13 * (v + 190))) < 18 && v <= -132 && v >= -198) return {z: 0, material: pavement(u, v)};
      // North and south retaining contours turn into successive limestone shelves and access paths.
      if (v > northEdge(u)) {
        const d = v - northEdge(u), rim = 49 + 12 * Math.sin(u * .012 + 1), farRim = 127 + 22 * Math.sin(u * .009);
        const z = d < 12 ? 0 : d < rim ? -12 : d < farRim ? -24 : -36 - 12 * ease(farRim + 42, farRim + 104, d);
        if (Math.abs(u - (347 + .31 * d)) < 16 && d < farRim + 24) {
          const stairZ = d < 12 ? 0 : d < rim ? stepZ(d, 12, rim, 0, -12) : d < farRim ? stepZ(d, rim, farRim, -12, -24) : stepZ(d, farRim, farRim + 21, -24, -36);
          return {z: stairZ, material: d < 12 ? path(u, v) : "stair"};
        }
        if (Math.abs(v - northTrack(u)) < 16) return {z, material: path(u, v)};
        if (u > 247 && u < 500 && Math.abs(v - northTrack(u) - 20) < 5 && d < farRim - 10) return {z: z + 4, material: "coping"};
        if (u > 628 && u < 815 && Math.abs(v - northTrack(u) + 20) < 5 && d > rim + 6) return {z: z + 4, material: "coping"};
        if (d < 9 || Math.abs(d - rim) < 8 || Math.abs(d - farRim) < 8) return {z, material: "outcrop"};
        return {z, material: rockMaterial(u, v, d)};
      }
      if (v < -southEdge(u)) {
        const d = -v - southEdge(u), rim = 39 + 9 * Math.sin(u * .011), second = 105 + 17 * Math.sin(u * .008 + 1);
        const ridge = 24 * ease(279, 392, u) * (1 - ease(784, 985, u));
        const z = d < 12 ? 0 : d < rim ? -8 + ridge : d < second ? -20 + ridge : -32 + ridge;
        if (Math.abs(u - (445 + .44 * d)) < 17 && d < second + 24) {
          const stairZ = d < 12 ? 0 : d < rim ? stepZ(d, 12, rim, 0, -8 + ridge) : d < second ? stepZ(d, rim, second, -8 + ridge, -20 + ridge) : stepZ(d, second, second + 21, -20 + ridge, -32 + ridge);
          return {z: stairZ, material: d < 12 ? path(u, v) : "stair"};
        }
        if (Math.abs(v - southTrack(u)) < 16) return {z, material: path(u, v)};
        if (d < 10 || Math.abs(d - rim) < 5 || Math.abs(d - second) < 5) return {z, material: "outcrop"};
        return {z, material: rockMaterial(u, v, d)};
      }
      // Large worn slabs on the gate landing fade into broad gravel and strips of exposed limestone.
      const apron = 163 - Math.max(0, u - 76) * .22 + 9 * Math.sin(v * .025);
      if (u < 224 && Math.abs(v) < apron) return {z: 0, material: Math.abs(v) > apron - 7 ? "joint" : pavement(u, v, true)};
      const track = 11 * Math.sin(u * .009) - 9 * Math.sin(u * .017 + .5), distance = Math.abs(v - track);
      const side = Math.abs(v) - (v > 0 ? northEdge(u) : southEdge(u));
      if (side > -20) return {z: 0, material: path(u, v)};
      if (distance < 68 + 18 * Math.sin(u * .009 + .6) && noise(u / 94, v / 45) > .38) {
        return {z: 0, material: noise(u / 22, v / 14) > .60 ? "slab" : pavement(u, v)};
      }
      const patch = noise(u / 41, v / 28), speckle = hash(Math.floor(u / 6), Math.floor(v / 7));
      return {z: 0, material: patch > .73 ? "pale" : patch < .31 ? "ochre" : speckle > .86 ? "grit" : patch < .43 ? "dust" : "gravel"};
    }
    return {
      base: "land", color: paletteColors.gravel, floorColor: paletteColors.gravel, colors: paletteColors, walkableMaterials,
      northEdge, southEdge, northTrack, southTrack, sample,
      isWater() { return false; },
      elevation(u, v) { return Math.round(sample(u, v).z / cell) * cell; },
      features: [{shape: "area", material: "gravel", level: 0, points: [[30, -205], [970, -205], [970, 205], [30, 205]]
        .map(([u, v]) => [-(u - 500) * sin - v * cos, (u - 500) * cos - v * sin])}],
      build(renderer, camera) {
        const half = 360, width = 2 * half + 1, area = width * width, origin = 13;
        const grid = {...createFieldTerrainGrid(), cell, half, width, area};
        const palette = {}, names = [], shades = [.74, .85, .94, 1, 1.07, 1.14, 1.21];
        for (const [name, hex] of Object.entries(paletteColors)) {
          const rgb = parseInt(hex.slice(1), 16), channels = [rgb >> 16, rgb >> 8 & 255, rgb & 255];
          const values = shades.map(s => channels.reduce((n, c) => (n << 8) | Math.min(255, Math.round(c * s)), 0));
          const first = palette[name] = grid.ramp(...values);
          values.forEach((_, i) => { names[first + i] = name; });
        }
        const heights = new Uint8Array(area), tops = new Uint8Array(area), faces = new Uint8Array(area), raw = new Float32Array(area);
        let highest = origin;
        for (let row = 0; row < width; row++) for (let col = 0; col < width; col++) {
          const i = row * width + col, u = 500 + (row - half) * cell, v = (half - col) * cell;
          const {z, material} = sample(u, v);
          raw[i] = z; heights[i] = origin + Math.round(z / cell); highest = Math.max(highest, heights[i]); tops[i] = palette[material];
        }
        for (let row = 0; row < width; row++) for (let col = 0; col < width; col++) {
          const i = row * width + col, z = raw[i], name = names[tops[i]];
          const du = ((row + 1 < width ? raw[i + width] : z) - (row ? raw[i - width] : z)) / (2 * cell);
          const dv = ((col ? raw[i - 1] : z) - (col + 1 < width ? raw[i + 1] : z)) / (2 * cell);
          const light = clamp(Math.round((du * .65 - dv * .48) * 1.8 + (hash(col, row) - .5) * 1.2), -2, 2);
          tops[i] += 3 + light;
        const masonry = ["coping", "ashlar", "stair"].includes(name);
          faces[i] = palette[masonry ? "ashlar" : "streak"] + 2 + Math.round(light / 2);
        }
        const surface = {...renderer, drawStack(canvas, volume, angle, options) {
          return renderer.drawStack(canvas, volume, angle, {...options, surface: true});
        }};
        const baked = bakeFieldTerrain(surface, camera, grid, origin, heights, tops, highest, (row, col, i, z) =>
          faces[i] - Number((z + (row >> 2) + (col >> 3)) % 4 === 0));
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
    function add(label, m, radius, height, surface = false) {
      assets.push({label, parts: m.parts, bounds: {radius, height}, surface});
    }
    function place(label, u, v, size = 1, angle = heading) { props.push({label, u, v, size, angle}); }

    // Athena Nike: small amphiprostyle Ionic temple on the south bastion.
    {
      const m = createModel(), {box} = m;
      for (let i = 0; i < 3; i++) box(-36 + i * 2, 36 - i * 2, -24 + i * 2, 24 - i * 2, i * 1.6, i * 1.6 + 1.8, i % 2 ? "worn" : "ivory");
      box(-16, 16, -15, 15, 5, 25, "shadow");
      for (const u of [-27, 27]) for (const v of [-17, -6, 6, 17]) column(m, u, v, 5, 29, 2.1, true);
      entablature(m, -30, 30, -21, 21, 29, 5, false);
      for (let q = -17; q <= 17; q += 6) box(29, 32, q, q + 3, 31, 33, "edge");
      for (let i = 0; i < 4; i++) box(-31, 31, -21 + i * 4.5, 21 - i * 4.5, 35 + i * 1.65, 37 + i * 1.65, "worn");
      pediment(m, 31, 1, -22, 22, 35, 7);
      pediment(m, -31, -1, -22, 22, 35, 7);
      add("athena-nike", m, 39, 47);
      place("athena-nike", 204, -258, .86);
    }
    // Parthenon, retained as a roofless sanctuary and the remaining pediments.
    {
      const m = createModel(2), {box} = m;
      for (let i = 0; i < 3; i++) box(-69 + 2 * i, 69 - 2 * i, -36 + 2 * i, 36 - 2 * i, i * 1.7, i * 1.7 + 2, "marble");
      const row = [-29, -21, -13, -4.5, 4.5, 13, 21, 29];
      for (const u of [-61, 61]) for (const v of row) column(m, u, v, 6, 31, 2.3);
      for (const v of [-29, 29]) for (let u = -48; u <= 49; u += 8.8) {
        if (v < 0 && u > -19 && u < 5) {
          column(m, u, v, 6, 13, 2.3);
          continue;
        }
        column(m, u, v, 6, 31, 2.3);
      }
      for (const v of [-18, 18]) for (let u = -47; u < 46; u += 9) {
        if ((u > 14 && v > 0) || (u < -5 && v < 0)) continue;
        box(u, u + 8, v - 2, v + 2, 5, 16 + 5 * Math.sin(u * .5), "shadow");
      }
      entablature(m, -64, 64, 25, 32, 31, 6);
      entablature(m, 57, 64, -32, 32, 31, 6);
      entablature(m, -64, -57, -32, 32, 31, 6);
      for (const [a, b] of [[-63, -21], [9, 63]]) entablature(m, a, b, -32, -25, 31, 6);
      pediment(m, -61, -1, -33, 33, 38, 8, true);
      pediment(m, 61, 1, -33, 33, 38, 8, true);
      add("parthenon", m, 37, 25);
      place("parthenon", -160, -7, 1.42);
    }
    // Agrippa's tall pedestal near the north wing, cut stone over a grey podium.
    {
      const m = createModel(), {box} = m;
      box(-15, 15, -14, 14, 0, 4, "grey");
      box(-12, 12, -11, 11, 4, 32, "grey");
      for (let z = 5; z < 32; z += 4) for (const side of [-1, 1]) {
        box(-11.8, 11.8, side * 11 - .6, side * 11 + .6, z, z + 2.9, "grey");
        box(side * 12 - .6, side * 12 + .6, -10.8, 10.8, z, z + 2.9, "grey");
      }
      box(-13, 13, -12, 12, 32, 35, "marble");
      box(-14.5, 14.5, -13.5, 13.5, 35, 38, "ivory");
      add("agrippa-pedestal", m, 18, 42);
      place("agrippa-pedestal", 105, 294, 1.05);
    }
    // Olive crowns and upright cypresses amongst low Mediterranean scrub.
    {
      const m = createModel(), {rod, oval} = m;
      rod([1, 1, 0], [-1, 1, 11], 2.2, "wood");
      for (const [u, v, z, ru, rv, rz] of [[-5, 5, 16, 8, 7, 5], [6, 5, 18, 8, 6, 6], [5, -5, 15, 7, 8, 6],
        [-6, -5, 19, 7, 7, 6], [0, 0, 23, 7, 8, 5]]) {
        rod([-1, 1, 9], [u, v, z], .85, "wood");
        oval(u, v, z, ru, rv, rz, v > 0 ? "foliage" : "olive");
      }
      add("olive", m, 16, 30);
    }
    {
      const m = createModel(), {rod, oval} = m;
      rod([0, 0, 0], [0, 0, 11], 1.5, "wood");
      for (let i = 0; i < 6; i++) oval(i % 2, 0, 8 + i * 5.4, 5.6 - i * .61, 5.4 - i * .60, 7.0 - i * .42, i % 2 ? "olive" : "cypress");
      add("cypress", m, 8, 42);
    }
    {
      const m = createModel(), {oval} = m;
      oval(-4, 0, 3, 6, 6, 4, "brush"); oval(3, 4, 3, 6, 5, 4, "scrub"); oval(2, -5, 3, 5, 5, 3, "foliage");
      add("shrub", m, 13, 9);
    }
    {
      const m = createModel(), {box} = m;
      box(-7, 8, -9, 8, -1, 5, "limestone", 1.5);
      box(-6, 5, -7, 6, 3, 8, "edge", 1.2);
      box(-4, 4, -5, 6, 7, 10, "worn", 1.2);
      add("limestone-boulder", m, 13, 13, true);
    }
    {
      const m = createModel(), {box} = m;
      for (const [u, v, w, h] of [[-13, -6, 10, 9], [-4, 2, 14, 14], [8, -8, 12, 10], [15, 6, 8, 6]]) {
        box(u - w, u + w, v - 7, v + 7, -2, h * .55, "limestone", 2);
        box(u - w * .7, u + w * .74, v - 6, v + 5, h * .46, h, "edge", 2);
        box(u - w * .38, u + w * .64, v - 4, v + 4, h - 1, h + 2, "worn", 1.5);
      }
      add("fractured-limestone", m, 30, 18, true);
    }
    {
      const m = createModel(), {rod, box} = m;
      for (const [u, v] of [[-8, -4], [5, 5]]) {
        rod([u - 5, v - 1, 2], [u + 5, v + 1, 2], 2.6, "marble");
        box(u - 4, u + 3, v - 2, v + 4, 0, 2, "worn");
      }
      box(-4, 3, -7, 1, 0, 4, "ivory", 1);
      add("scattered-marble", m, 16, 8, true);
    }
    const northGroups = [[196, 347], [246, 286], [310, 435], [441, 365], [475, 475], [531, 267], [642, 365], [752, 405], [843, 349], [949, 287], [1052, 330], [1191, 310],
      [105, 548], [247, 576], [317, 645], [397, 555], [492, 595], [650, 556]];
    const southGroups = [[293, -281], [395, -404], [429, -283], [563, -329], [675, -396], [795, -310], [865, -386], [980, -279], [1045, -324], [1172, -282]];
    for (const [side, groups] of [[1, northGroups], [-1, southGroups]]) for (let i = 0; i < groups.length; i++) {
      const [u, v] = groups[i];
      place("olive", u, v, .9 + .23 * (i % 3), heading + i * 7);
      place("olive", u + 22 + i % 3 * 9, v + (14 + i % 3 * 11) * side, .78 + .16 * (i % 2), heading + i * 11);
      if (i % 3 !== 1) place("cypress", u - 17, v + 36 * side, .83 + .20 * (i % 3), heading);
      for (let j = 0; j < 5; j++) {
        const offset = (j - 2) * 16;
        place(j % 3 === 1 ? "limestone-boulder" : "shrub", u + offset, v + (24 + j % 2 * 17) * side, .82 + .18 * (j % 3), heading + j * 19);
      }
    }
    for (const [u, v, size] of [[-95, 145, .9], [-46, 172, .8], [38, 214, .72], [169, 248, .75], [199, 279, .8], [252, 333, 1.1], [-255, 21, .75],
      [-254, -63, .9], [-109, -111, .85], [225, -313, 1.1], [271, -333, .9], [505, -237, .68], [627, 240, .64], [891, 230, .67]]) {
      place("limestone-boulder", u, v, size, heading + u % 27);
    }
    for (const [u, v, size, angle] of [[89, 398, 1.2, 325], [153, 418, .85, 296], [279, 395, 1.15, 288], [395, 480, 1.2, 318],
      [481, 419, .9, 295], [582, 422, 1.12, 326], [812, 396, 1.25, 292], [310, -360, 1.05, 340], [529, -405, 1.2, 294],
      [697, -401, 1.05, 321], [864, -349, 1.07, 310], [1031, -386, 1.3, 282], [166, 599, 1.35, 321], [360, 580, 1.25, 292],
      [443, 626, 1.15, 316], [586, 545, 1.16, 325]]) {
      place("fractured-limestone", u, v, size, angle);
    }
    for (const [u, v] of [[-255, -26], [-234, -92], [-166, 27], [-111, 75], [-74, -112], [-43, -122], [102, -280], [204, -278], [123, 292], [196, 310]]) {
      place("scattered-marble", u, v, .75, heading + u % 33);
    }
    return {assets, props};
  }

  function createFrames(renderer, fallback, assets) {
    const slots = ["iv", "ash", "ink", "red", "sun", "apr", "tea", "pink", "sea", "sky", "ice", "lil", "plum", "moss"];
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
        const bounds = {radius: Math.ceil(item.bounds.radius * resolution * Math.max(1, stretch)) + 2, height: Math.ceil(item.bounds.height * resolution) + 2};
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
      ctx.drawImage(canvas, Math.round(x + side * scale - volume.frameHalf * pixel),
        Math.round(y + depth * scale - volume.floor * pixel), Math.round(canvas.width * pixel), Math.round(canvas.height * pixel));
    };
  }

  const fort = propylaia(), terrain = terrainDefinition();
  registerRegionalField({
    country: "eu", id: 27, key: "greece", place: "ギリシャ",
    name: "アクロポリスの西登坂とプロピュライア",
    site: "アテネ・アクロポリス西側の入口と神域", landmark: "プロピュライア",
    description: "アテネのアクロポリスは石灰岩の丘に築かれた古代の神域。西から石の坂道を登ると、六柱のドーリア式正面と灰色の石を交えた大理石の門が現れる。門の北のアグリッパ台座、南西の稜堡に立つアテナ・ニケ神殿、門の内側の南東に広がるパルテノンの遺構が岩盤の段丘を取り巻く。戦場では西側の登坂と踊り場を広げ、実際の高低差を両脇の岩棚と石段に縮め、パルテノンを門のすぐ奥に寄せて建物間の距離を短くしている。",
    sources: [
      ["アクロポリス修復局・プロピュライア", "https://www.ysma.gr/en/monuments/propylaia/"],
      ["ギリシャ文化省・プロピュライアの建築", "https://parthenonalive.culture.gov.gr/exhibit/propylaea"],
      ["アクロポリス保全委員会・現地案内図", "https://www.ysma.gr/wp-content/uploads/2018/07/PAUSANIAS_LYK_ENG.pdf#page=4"],
      ["アクロポリス修復局・アテナ・ニケ神殿", "https://www.ysma.gr/en/monuments/temple-of-athena-nike/"],
      ["アクロポリス修復局・アグリッパ台座", "https://www.ysma.gr/en/monuments/monument-of-agrippa/"],
      ["アクロポリス修復局・パルテノン", "https://www.ysma.gr/en/monuments/parthenon/"],
      ["アクロポリス修復局・オルソ地図とパノラマ", "https://acropolisvirtualtour2014.ysma.gr/"],
    ],
    terrain, fort: fort.parts, fortScale: fort.unit,
    build(art, {renderer, model, sceneryFrame}) {
      const {camera} = art, ground = terrain.build(renderer, camera), {assets, props} = scenery(terrain);
      const {frame, paint, pixelColors, models} = createFrames(renderer, sceneryFrame, assets);
      const scene = createFieldScenery(ground, frame, terrain.color, camera.pitch);
      for (const item of models.values()) model(item.label, item.parts, heading, item.surface);
      for (const {label, u, v, size, angle} of props) scene.place(label, u, v, size, angle);
      return {...scene, terrain: ground, name: this.name, description: this.description,
        drawEnemyFort: fortStamp(renderer, camera, fort, paint, pixelColors)};
    },
  });
})();
