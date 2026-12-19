"use strict";

(() => {
  const heading = 309, sill = 76, cell = 4, waterLevel = -40;
  const clamp = (n, low, high) => Math.max(low, Math.min(high, n));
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
    function rod(a, b, radius, material) {
      add("l", [...point(...a), ...point(...b), radius / unit], material);
    }
    return {parts, box, oval, rod};
  }

  const colors = {
    stone: ["#817265", "#a69b87", "#c0b29d"], pale: ["#9b8874", "#c4b39c", "#d7c7ae"],
    brick: ["#864b3c", "#ad6b50", "#c08361"], darkBrick: ["#633a32", "#92523e", "#ad644c"],
    mortar: ["#605d56", "#82786b", "#a79883"], tile: ["#844639", "#bb6550", "#db8765"],
    oldTile: ["#773e32", "#9f553d", "#c97b56"], ridge: ["#8d523e", "#ca795b", "#e79a72"],
    dark: ["#332c2b", "#4a403d", "#66544a"], timber: ["#5c4839", "#86705a", "#b19a79"],
    white: ["#bcb8aa", "#eee8d7", "#fbf5e5"], cream: ["#b09c82", "#dfcbb0", "#f2e1c7"],
    glass: ["#3b5355", "#668385", "#96adb0"], shutter: ["#51634f", "#74896a", "#a1ab83"],
    pine: ["#4b664b", "#6f8455", "#9fa16b"], leaf: ["#667741", "#89965c", "#b7bc7c"],
    cypress: ["#35564b", "#4e7355", "#778a61"], brush: ["#6a764d", "#8a955d", "#afb576"],
    rock: ["#847e70", "#a5a092", "#cbc4ad"], cross: ["#55423b", "#84725f", "#c5b390"],
    blue: ["#456a79", "#7297a2", "#a1b9c1"], red: ["#905b43", "#c48662", "#e2a47d"],
  };

  function masonry(m, u0, u1, v0, v1, z0, z1) {
    const {box} = m;
    box(u0, u1, v0, v1, z0, z1, "stone");
    const rowHeight = 5;
    for (let z = z0 + 4; z < z1; z += rowHeight) {
      const row = Math.floor((z - z0) / rowHeight), material = row % 3 === 1 ? "darkBrick" : "brick";
      box(u0 - .7, u1 + .7, v0 - .7, v1 + .7, z, Math.min(z1, z + 1.8), material);
      for (const face of [u0, u1]) for (let v = v0 + (row % 2) * 4; v < v1 - 2; v += 9) {
        box(face - 1.05, face + 1.05, v, Math.min(v + 6.7, v1), z - 2.7, z -.4, row % 3 === 2 ? "stone" : "pale");
      }
      for (const face of [v0, v1]) for (let u = u0 + (row % 2) * 4; u < u1 - 2; u += 10) {
        box(u, Math.min(u + 7.3, u1), face - 1, face + 1, z - 2.7, z -.4, row % 3 === 2 ? "stone" : "pale");
      }
    }
  }

  function arch(m, point, half, spring, rise, thickness, inset = "dark") {
    const {rod} = m;
    for (let x = -half; x <= half; x += 1.4) {
      const top = spring + rise * Math.sqrt(Math.max(0, 1 - (x / half) ** 2));
      rod(point(x, spring - rise * .85), point(x, top), .8, inset);
    }
    for (let i = 0; i < 12; i++) {
      const a = Math.PI * i / 12, b = Math.PI * (i + 1) / 12;
      const inner = angle => point(half * Math.cos(angle), spring + rise * Math.sin(angle));
      const outer = angle => point((half + thickness) * Math.cos(angle), spring + (rise + thickness) * Math.sin(angle));
      rod(inner(a), inner(b), thickness * .55, "darkBrick");
      rod(inner(a), outer(a), thickness * .35, i % 2 ? "brick" : "pale");
    }
  }

  function church() {
    const u = 13, unit = 1.65, m = createModel(unit, u);
    const heightScale = .875;
    const box = (a, b, c, d, low, high, color, round = 0) => m.box(a, b, c, d, low * heightScale, high * heightScale, color, round);
    const rod = (a, b, r, color) => m.rod([a[0], a[1], a[2] * heightScale], [b[0], b[1], b[2] * heightScale], r, color);
    const shortened = {...m, box, rod};
    // Cross-in-square body, projecting side arms and a lower western narthex.
    masonry(shortened, -29, 32, -32, 32, 0, 34);
    masonry(shortened, -25, 32, -14, 14, 31, 51);
    masonry(shortened, -12, 16, -43, 43, 0, 48);
    masonry(shortened, 29, 63, -27, 27, 0, 32);
    box(-31, 64, -32, 32, 0, 3, "pale");
    // Three planar faces form the east apse.
    for (let q = -47; q < -27; q += 1.65) {
      const mid = q + .825, w = Math.min(20, 9 + (mid + 47) * .7);
      box(q, q + 2, -w, w, 0, 33, "stone");
      for (let z = 4; z < 34; z += 5) box(q, q + 2, -w - .6, w + .6, z, z + 1.8, "brick");
      box(q - 1.6, q + 2, -w - 1.3, w + 1.3, 32, 35, "ridge");
      for (let j = 0; j < 5; j++) box(q, q + 2, -w * (1 - j / 5), w * (1 - j / 5), 35 + j * 2, 37 + j * 2, "oldTile");
    }
    arch(shortened, (x, z) => [-48.3, x, z], 3.9, 18, 6, 1.7);

    function roof(u0, u1, v0, v1, base, rise, axis) {
      box(u0 - 2, u1 + 2, v0 - 2, v1 + 2, base, base + 1.8, "darkBrick");
      const steps = Math.ceil(rise / 1.65), um = (u0 + u1) / 2, vm = (v0 + v1) / 2;
      for (let j = 0; j < steps; j++) {
        const t = j / steps, z = base + 1.6 + rise * t;
        const a = axis === "u" ? (u1 - u0 + 4) * t / 2 : 0;
        const b = axis === "v" ? (v1 - v0 + 4) * t / 2 : 0;
        box(u0 - 2 + a, u1 + 2 - a, v0 - 2 + b, v1 + 2 - b, z, z + rise / steps + .4,
          j % 3 === 1 ? "oldTile" : "tile");
        if (axis === "u") for (const edge of [u0 - 2 + a, u1 + 2 - a]) {
          for (let v = v0 + (j % 2) * 3; v < v1; v += 6) box(edge - .8, edge + 1.1, v, v + 1.4, z, z + 1.6, "ridge");
        }
        if (axis === "v") for (const edge of [v0 - 2 + b, v1 + 2 - b]) {
          for (let u = u0 + (j % 2) * 3; u < u1; u += 6) box(u, u + 1.4, edge - .8, edge + 1.1, z, z + 1.6, "ridge");
        }
      }
      if (axis === "u") rod([um, v0 - 1, base + rise + 2], [um, v1 + 1, base + rise + 2], 1.8, "ridge");
      else rod([u0 - 1, vm, base + rise + 2], [u1 + 1, vm, base + rise + 2], 1.8, "ridge");
    }
    // Low corner roofs, intersecting arms of the high nave and the narthex's red gable.
    roof(-30, 30, -31, 31, 34, 7, "v");
    roof(-24, 35, -14, 14, 51, 11, "v");
    roof(-12, 16, -44, 44, 48, 13, "u");
    roof(30, 66, -28, 28, 32, 12, "v");
    for (let q = -26; q <= 26; q += 1.65) {
      const top = 32 + 12 * (1 - Math.abs(q) / 28);
      box(62, 65, q, q + 1.7, 31, top, "brick");
    }
    for (let q = -13; q <= 13; q += 1.65) for (const sign of [-1, 1]) {
      const top = 48 + 12 * (1 - Math.abs(q) / 14);
      box(q, q + 1.7, sign * 43 - 1, sign * 43 + 1, 47, top, "brick");
    }

    // The recessed western entrance is framed by the low brick-and-stone arch at the sill.
    for (let q = -14; q < 14; q += 1.65) {
      const mid = q + .825, inner = Math.abs(mid) < 10 ? 13 + 8 * Math.sqrt(1 - (mid / 10) ** 2) : 0;
      const outer = Math.abs(mid) < 14 ? 13 + 11 * Math.sqrt(1 - (mid / 14) ** 2) : 13;
      box(65, sill - 1.15, q, q + 1.8, inner, outer, Math.abs(mid) < 10 ? "brick" : "pale");
      box(64, sill - 2, q, q + 1.8, outer, 25, "brick");
      if (inner > 0) box(69.2, 70.4, q, q + 1.8, 0, inner, "dark");
    }
    box(69.8, 70.9, -1.0, 1.0, 2, 15, "timber");
    for (const sign of [-1, 1]) {
      arch(shortened, (x, z) => [65.3, sign * 4.8 + x, z], 3, 34, 3.8, 1.5);
      for (const u0 of [-20, 23]) arch(shortened, (x, z) => [u0 + x, sign * 32.5, z], 3.5, 21, 5.5, 1.4);
      arch(shortened, (x, z) => [x, sign * 44.9, z], 11, 46, 8.5, 1.6, "brick");
      for (const du of [-4.6, 4.6]) arch(shortened, (x, z) => [du + x, sign * 45.7, z], 3.6, 42, 6, 1.5);
      arch(shortened, (x, z) => [x, sign * 44.2, z], 4.7, 21, 6, 1.5);
    }

    // Octagonal drum. Each facet carries one slender light below a peaked gable.
    const center = 0, radius = 15.5;
    const oct = (a, b) => Math.max(Math.abs(a), Math.abs(b), (Math.abs(a) + Math.abs(b)) / Math.SQRT2);
    for (let q = -radius; q < radius; q += 1.65) {
      const mid = q + .825, half = Math.min(radius, radius * Math.SQRT2 - Math.abs(mid));
      box(center + q, center + q + 1.8, -half, half, 58, 83, "brick");
      box(center + q, center + q + 1.8, -half - 1, half + 1, 60, 62, "pale");
      for (const z of [66, 73, 79]) box(q, q + 1.8, -half, half, z, z + 1.65, "stone");
    }
    for (let i = 0; i < 8; i++) {
      const a = i * Math.PI / 4, normal = [Math.cos(a), Math.sin(a)], tangent = [-normal[1], normal[0]];
      arch(shortened, (x, z) => [normal[0] * 15.8 + tangent[0] * x, normal[1] * 15.8 + tangent[1] * x, z], 2.7, 75, 3.7, 1.6);
      for (const side of [-1, 1]) rod([normal[0] * 15.8 + tangent[0] * side * 5.5,
        normal[1] * 15.8 + tangent[1] * side * 5.5, 64], [normal[0] * 15.8 + tangent[0] * side * 5.5,
        normal[1] * 15.8 + tangent[1] * side * 5.5, 80], 1.2, "darkBrick");
    }
    for (let a = -18.15; a < 18.15; a += 1.65) for (let b = -18.15; b < 18.15; b += 1.65) {
      const x = a + .825, y = b + .825, r = oct(x, y) / 18;
      if (r > 1) continue;
      const segment = Math.atan2(y, x) / (Math.PI / 4), gable = 1 - 2 * Math.abs(segment - Math.round(segment));
      const edge = 81 + 5.5 * gable, top = edge + (104 - edge) * (1 - r ** 1.4);
      box(a, a + 1.8, b, b + 1.8, 79.5, top, "tile");
      box(a, a + 1.8, b, b + 1.8, top - 1.3, top, (Math.floor(r * 8) + Math.floor(segment)) % 3 === 0 ? "ridge" : "oldTile");
    }
    rod([0, 0, 102], [0, 0, 116], 1.35, "cross");
    rod([0, -4.5, 111.7], [0, 4.5, 111.7], 1.25, "cross");
    return {parts: m.parts, unit, u, v: 0, sill, bounds: {radius: 42, height: 74}};
  }

  function ohridTerrain() {
    const terrainColors = {
      cobble: "#c3b9a8", joint: "#b0a695", court: "#d2c7ad", courtJoint: "#c1b49d", dust: "#b6ab96",
      lane: "#d1c6b3", laneJoint: "#bdb19c", grass: "#8f9869", soil: "#a69d82", brush: "#788651",
      rock: "#b0ad9e", shelf: "#c8c3b0", fissure: "#908d7c", wall: "#9b9381", coping: "#d3c7ae",
      step: "#d2c4ab", promenade: "#cfc0aa", promenadeJoint: "#bbad99", gravel: "#a4a493",
      lake: "#5796ae", reflect: "#619fb6", shallow: "#71b0b7", shoal: "#86b7b0",
    };
    const wet = new Set(["lake", "reflect", "shallow", "shoal"]);
    const walkableMaterials = new Set(["cobble", "joint", "court", "courtJoint", "dust", "lane", "laneJoint", "grass"]);
    const {noise, hash} = createFieldTerrainGrid();
    const yaw = heading * Math.PI / 180, sin = Math.sin(yaw), cos = Math.cos(yaw);
    const rows = [
      {d: 290, z: 16, houses: [[242, 2], [325, 0], [389, 4], [481, 3], [572, 1], [702, 4], [774, 2], [868, 3], [935, 1], [1017, 0]]},
      {d: 389, z: 36, houses: [[302, 3], [369, 1], [470, 0], [543, 2], [611, 4], [754, 1], [831, 0], [937, 4], [1012, 2], [1170, 3]]},
      {d: 483, z: 56, houses: [[366, 1], [430, 4], [512, 2], [616, 1], [785, 3], [855, 0], [950, 1], [1027, 2], [1210, 0]]},
    ];
    function contour(u) { return 12 * Math.sin(u * .008) + 7 * Math.sin(u * .017 + .5); }
    function shore(u) {
      return 350 + 38 * (1 - ease(32, 260, u)) - 21 * ease(80, 220, u) + 29 * ease(280, 420, u) - 16 * ease(470, 580, u) +
        180 * ease(680, 940, u) - 25 * ease(1050, 1220, u) + 10 * Math.sin(u * .008 + .5) + 6 * Math.sin(u * .028);
    }
    function joint(u, v, du, dv) {
      const row = Math.floor(v / dv), x = u + (row % 2) * du / 2 + 2 * Math.sin(row * 1.55);
      return v - row * dv < 3.3 || x - Math.floor(x / du) * du < 3.5;
    }
    function pavement(u, v, name = "lane") {
      const lines = joint(u, v, 19, 12);
      if (name === "court") return lines ? "courtJoint" : "court";
      if (name === "promenade") return lines ? "promenadeJoint" : "promenade";
      return lines ? "laneJoint" : "lane";
    }
    function rise(d) {
      return 16 * ease(238, 258, d) + 20 * ease(333, 353, d) + 20 * ease(429, 451, d) + 16 * ease(526, 575, d);
    }
    const branches = [148, 613, 1040];
    const branchAt = (u, d) => branches.find(base => Math.abs(u - (base + (d - 230) * .44 + 8 * Math.sin(d * .027))) < 11);
    const landingStairs = [236, 364, 581];
    function sample(u, v) {
      const d = shore(u) - v;
      if (d <= 0) {
        const ripple = Math.sin(u * .024 + v * .13 + 1.1 * Math.sin(u * .01));
        return {z: waterLevel, material: d > -12 ? "shoal" : d > -37 ? "shallow" : ripple > .62 && noise(u / 70, v / 24) > .40 ? "reflect" : "lake"};
      }
      if (v > 224 && d < 105) {
        const stairs = landingStairs.some(a => Math.abs(u - (a + .14 * (d - 46))) <= 18);
        const lip = 4 * Math.sin(u * .03), shelf1 = 55 + lip * 1.4, shelf2 = 82 - lip;
        const z = stairs ? Math.min(0, -36 + 4 * Math.floor(Math.max(0, d - 39) / 7.25)) :
          d < 42 ? -36 : d < shelf1 ? -24 : d < shelf2 ? -12 : 0;
        if (stairs && d >= 18) return {z, material: d < 39 ? pavement(u, v, "promenade") : (d - 39) % 7.25 < 2.75 ? "coping" : "step"};
        if (d < 8) return {z: -36, material: noise(u / 14, v / 12) > .47 ? "rock" : "gravel"};
        if (d < 39 || d > 94) return {z, material: pavement(u, v, "promenade")};
        if (d < 44 || d > 88) return {z, material: "coping"};
        const strata = Math.sin(d * .18 + 1.8 * Math.sin(u * .027));
        return {z, material: noise(u / 34, v / 17) > .74 ? "brush" : strata > .2 ? "shelf" : strata < -.4 ? "fissure" : "rock"};
      }
      if (v > 238) {
        const peninsula = ease(725, 910, u) * (1 - ease(1150, 1300, u));
        const rim = 20 * ease(308, 345, v) * (1 - ease(393, 431, v));
        const bed = 8 * ease(285, 330, v) * (1 - ease(408, 450, v));
        const z = peninsula * (rim + bed);
        const rockiness = noise(u / 49, v / 28), strata = Math.sin(v * .16 + 2.1 * Math.sin(u * .025));
        return {z, material: v < 264 || d < 112 ? pavement(u, v) : z > 4 && strata > .27 ? "shelf" :
          z > 4 && strata < -.55 ? "fissure" : rockiness > .56 ? "brush" : rockiness < .48 ? "rock" : "grass"};
      }
      const inland = -v + contour(u), z = rise(inland);
      if (v < -222 && inland > 230) {
        if (branchAt(u, inland) !== undefined) return {z, material: "step"};
        for (const row of rows) {
          const offset = inland - row.d;
          if (Math.abs(offset + 27) < 12) return {z: row.z, material: pavement(u, v)};
          if (Math.abs(offset) < 18) return {z: row.z, material: noise(u / 56, v / 37) > .66 ? "grass" : "soil"};
        }
        if ([250, 346, 443].some(value => Math.abs(inland - value) < 5)) return {z, material: "coping"};
        const broad = noise(u / 64, v / 37), strata = Math.sin(inland * .22 + 2 * Math.sin(u * .025));
        return {z, material: broad > .62 ? "brush" : broad > .49 ? "grass" : strata > .5 ? "shelf" : strata < -.45 ? "fissure" : "rock"};
      }
      // The church terrace and dry stone lanes are a single level from the threshold to both armies.
      if (u < 131 && Math.abs(v) < 126) {
        const forecourt = u > 63 && Math.abs(v) < 51;
        const churchWalk = Math.abs(v) < 60 || u < -62 && Math.abs(v) < 78 || u > 34 && Math.abs(v) < 91;
        const boundary = u > 125 || Math.abs(v) > 118;
        if (forecourt || churchWalk || boundary) return {z: 0, material: pavement(u, v, "court")};
        if (u < 47) return {z: 0, material: noise(u / 38, v / 22) > .42 ? "grass" : "dust"};
        return {z: 0, material: "dust"};
      }
      if (u < 52 && Math.abs(v) > 126 && Math.abs(v) < 222) {
        const gardenPath = Math.abs(v - (132 - (u + 50) * .25)) < 16 || Math.abs(v + 140 + (u + 50) * .19) < 13;
        return {z: 0, material: gardenPath ? pavement(u, v, "court") : noise(u / 42, v / 33) > .38 ? "grass" : "dust"};
      }
      const street = Math.abs(v - 12 * Math.sin(u * .006));
      if (Math.abs(street - 117) < 6 || Math.abs(street - 202) < 5) return {z: 0, material: "court"};
      if (street < 123 || Math.abs(v) > 174) return {z: 0, material: joint(u, v, 29, 18) ? "joint" : "cobble"};
      return {z: 0, material: noise(u / 55, v / 33) > .63 ? "cobble" : "dust"};
    }
    const shades = [.78, .88, .95, 1, 1.07, 1.15, 1.23];
    const terrain = {
      base: "land", color: terrainColors.cobble, floorColor: terrainColors.cobble, colors: terrainColors, walkableMaterials,
      sample, rows, contour, shore,
      isWater(u, v) { return wet.has(sample(u, v).material); },
      elevation(u, v) { return Math.round(sample(u, v).z / cell) * cell; },
      features: [{shape: "area", material: "cobble", level: 0, points: [[40, -205], [960, -205], [960, 205], [40, 205]]
        .map(([u, v]) => [-(u - 500) * sin - v * cos, (u - 500) * cos - v * sin])}],
      build(renderer, camera) {
        const half = 360, width = 2 * half + 1, area = width * width, origin = 11;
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
        const stone = new Set(["coping", "wall", "step", "promenade", "promenadeJoint", "lane", "laneJoint"]);
        for (let row = 0; row < width; row++) for (let col = 0; col < width; col++) {
          const i = row * width + col, u = 500 + (row - half) * cell, v = (half - col) * cell;
          const {z, material} = sample(u, v);
          raw[i] = z; heights[i] = origin + Math.round(z / cell); highest = Math.max(highest, heights[i]); tops[i] = palette[material];
        }
        for (let row = 0; row < width; row++) for (let col = 0; col < width; col++) {
          const i = row * width + col, z = raw[i], name = names[tops[i]];
          const du = ((row + 1 < width ? raw[i + width] : z) - (row ? raw[i - width] : z)) / (2 * cell);
          const dv = ((col ? raw[i - 1] : z) - (col + 1 < width ? raw[i + 1] : z)) / (2 * cell);
          const light = wet.has(name) ? 0 : clamp(Math.round((du * .66 - dv * .48) * 1.65 + (hash(col, row) - .5) * .9), -2, 2);
          tops[i] += 3 + light;
          faces[i] = palette[stone.has(name) ? "wall" : "fissure"] + 2 + Math.round(light / 2);
        }
        const surface = {...renderer, drawStack(canvas, volume, angle, options) {
          return renderer.drawStack(canvas, volume, angle, {...options, surface: true});
        }};
        const baked = bakeFieldTerrain(surface, camera, grid, origin, heights, tops, highest, (row, col, i, z) =>
          faces[i] - Number(stone.has(names[tops[i]]) && (z + (row >> 2) + (col >> 3)) % 3 === 0));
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

  const houseTypes = [
    {name: "fisherman-house", w: 27, d: 14, h: 36, roof: 10, style: "oriel", wall: "white", windows: 4},
    {name: "old-town-house", w: 28, d: 15, h: 43, roof: 11, style: "framed", wall: "white", windows: 4},
    {name: "stone-cottage", w: 20, d: 14, h: 22, roof: 13, style: "stone", wall: "stone", windows: 2},
    {name: "balcony-home", w: 24, d: 15, h: 32, roof: 8, style: "balcony", wall: "cream", windows: 3},
    {name: "narrow-gable-home", w: 18, d: 18, h: 36, roof: 15, style: "gable", wall: "white", windows: 2},
  ];

  function house(type) {
    const m = createModel(), {box, rod} = m;
    const {w, d, h, roof, style, wall, windows} = type;
    const base = style === "stone" ? 12 : 10;
    box(-d, d, -w, w, 0, base, "stone");
    const overhang = style === "oriel" || style === "framed" ? 3 : 0;
    box(-d, d, -w, w, base, h - 13, wall);
    box(-d - overhang, d + overhang, -w - overhang, w + overhang, h - 14, h, wall);
    for (let z = 2; z < base; z += 4) for (let x = -w + Math.floor(z / 4) % 2 * 4; x < w - 2; x += 9) {
      box(d - .5, d + .7, x, Math.min(x + 6.5, w), z, z + 2.5, "pale");
      box(-d - .7, -d + .5, x, Math.min(x + 6.5, w), z, z + 2.5, "pale");
    }
    const floors = h > 34 ? [base + 3, h - 12] : [h - 11];
    for (const z of floors) {
      const limit = d + (z === h - 12 ? overhang : 0), span = w + (z === h - 12 ? overhang : 0);
      for (let i = 0; i < windows; i++) {
        const x = -span + (i + .5) * 2 * span / windows;
        for (const sign of [-1, 1]) {
          const y = sign * limit;
          box(y - 1, y + 1, x - 4, x + 4, z - 1, z + 8, "timber");
          box(y - 1.7, y + 1.7, x - 2.6, x + 2.6, z, z + 7, "glass");
          box(y - 2.2, y + 2.2, x - .5, x + .5, z, z + 7, "timber");
          if (style !== "oriel") for (const side of [-1, 1]) box(y - 1.7, y + 1.7, x + side * 5 - 1.4,
            x + side * 5 + 1.4, z, z + 7, "shutter");
        }
      }
      for (const y of [-d * .45, d * .45]) for (const sign of [-1, 1]) {
        const x = sign * span;
        box(y - 3, y + 3, x - 1, x + 1, z, z + 8, "timber");
        box(y - 2, y + 2, x - 1.5, x + 1.5, z + 1, z + 7, "glass");
      }
    }
    box(d - .4, d + 1.5, -3.6, 3.6, 0, 10, "timber");
    box(d + .5, d + 2.5, -.6, .6, 1, 9, "dark");
    if (overhang) {
      box(-d - overhang, d + overhang, -w - overhang, w + overhang, h - 14, h - 12.5, "timber");
      for (const x of [-w + 4, 0, w - 4]) rod([d, x, h - 20], [d + overhang, x, h - 13], 1.1, "timber");
      if (style === "framed") for (const x of [-w - 1, w + 1]) box(-d - 3.8, d + 3.8, x - .7, x + .7, h - 13, h, "timber");
    }
    if (style === "balcony") {
      box(d - .5, d + 6, -w * .62, w * .62, 15, 17, "timber");
      box(d + 5, d + 6.1, -w * .62, w * .62, 23, 24, "timber");
      for (let x = -w * .62; x < w * .62; x += 4) rod([d + 5.5, x, 17], [d + 5.5, x, 23], .65, "timber");
    }
    const a = d + overhang + 2, b = w + overhang + 2;
    box(-a, a, -b, b, h, h + 1.2, "dark");
    const crossRidge = style === "gable" || style === "stone";
    if (crossRidge) for (let i = 0; i < 7; i++) {
      const t = i / 7, z = h + roof * t;
      box(-d, d, -w * (1 - t), w * (1 - t), z, z + roof / 7 + .3, wall);
    }
    for (let i = 0; i < 8; i++) {
      const t = i / 8, z = h + 1.2 + roof * t, span = b - (style === "stone" ? 2 : 10) * t, deep = a * (1 - t);
      if (crossRidge) {
        const edge = b * (1 - t);
        box(-a, a, -edge, edge, z, z + roof / 8 + .4, i % 3 === 2 ? "oldTile" : "tile");
        for (const x of [-edge, edge]) for (let y = -a + 2; y < a; y += 6) box(y, y + 1, x - .6, x + .8, z, z + 1.2, "ridge");
      } else {
        box(-deep, deep, -span, span, z, z + roof / 8 + .4, i % 3 === 2 ? "oldTile" : "tile");
        for (const y of [-deep, deep]) for (let x = -span + 2; x < span; x += 6) box(y - .5, y + .8, x, x + 1, z, z + 1.2, "ridge");
      }
    }
    if (crossRidge) rod([-a, 0, h + roof + 1], [a, 0, h + roof + 1], 1, "ridge");
    else rod([0, -b + 10, h + roof + 1], [0, b - 10, h + roof + 1], 1, "ridge");
    if (style !== "oriel") {
      box(-4, 1, w * .35, w * .35 + 4.5, h + roof - 3, h + roof + 6, "stone");
      box(-4.6, 2, w * .35 - .7, w * .35 + 5.1, h + roof + 5.5, h + roof + 7, "pale");
    }
    return {parts: m.parts, bounds: {radius: 35, height: 64}};
  }

  function scenery(terrain) {
    const assets = [], props = [];
    const add = (label, recipe, surface = false) => assets.push({label, ...recipe, colors, surface});
    const place = (label, u, v, size = 1, angle = heading, z = terrain.elevation(u, v)) => props.push({label, u, v, size, angle, z});
    for (const type of houseTypes) add(type.name, house(type));
    for (const row of terrain.rows) for (const [u, type] of row.houses) {
      const v = terrain.contour(u) - row.d + (type % 3 - 1) * 4;
      const gradient = (terrain.contour(u + 12) - terrain.contour(u - 12)) / 24;
      const angle = heading + 90 + Math.atan(gradient) * 180 / Math.PI + (type - 1.5) * 4;
      place(houseTypes[type].name, u, v, 1.0 + .025 * (type % 3), Math.round(angle), row.z);
    }
    // Stone gateway stands across the side path outside the church's west entrance.
    {
      const m = createModel(), {box, rod} = m;
      for (const sign of [-1, 1]) masonry(m, -6, 6, sign * 18 - 4, sign * 18 + 4, 0, 22);
      for (let v = -23; v < 23; v += 1.5) {
        const a = v + .75, inner = Math.abs(a) < 14 ? 13 + 11 * Math.sqrt(1 - (a / 14) ** 2) : 13;
        box(-5, 5, v, v + 1.6, inner, 27, "stone");
        box(4.5, 6, v, v + 1.6, inner, Math.min(27, inner + 2.2), "brick");
      }
      for (let k = 0; k < 5; k++) box(-7 + k * 1.3, 7 - k * 1.3, -24, 24, 27 + k, 28 + k, "tile");
      rod([0, -24, 32], [0, 24, 32], 1.2, "ridge");
      rod([0, 0, 32], [0, 0, 39], 1.1, "cross");
      rod([0, -2.8, 36.5], [0, 2.8, 36.5], .9, "cross");
      add("courtyard-arch", {parts: m.parts, bounds: {radius: 27, height: 42}});
      place("courtyard-arch", -50, 116, 1, heading - 11, 0);
    }
    {
      const m = createModel(), {box} = m;
      masonry(m, -4, 4, -15, 15, 0, 7);
      box(-5, 5, -15, 15, 7, 9, "pale");
      add("courtyard-wall", {parts: m.parts, bounds: {radius: 17, height: 13}});
      for (const dv of [-39, 39, 69]) {
        const angle = 11 * Math.PI / 180;
        place("courtyard-wall", -50 + dv * Math.sin(angle), 116 + dv * Math.cos(angle), 1, heading - 11, 0);
      }
    }
    {
      const m = createModel(), {oval, rod} = m;
      rod([0, 0, 0], [0, -1, 27], 2.2, "timber");
      for (const [u, v, z, ru, rv, rz] of [[0, -5, 22, 12, 9, 6], [6, 5, 25, 10, 10, 6], [-6, 5, 27, 10, 9, 7],
        [-5, -5, 30, 10, 9, 7], [5, 0, 32, 10, 9, 7], [0, 0, 38, 8, 8, 5]]) {
        rod([0, 0, 15], [u, v, z], 1, "timber");
        oval(u, v, z, ru, rv, rz, z > 30 ? "leaf" : "pine");
      }
      add("pine", {parts: m.parts, bounds: {radius: 20, height: 46}});
    }
    {
      const m = createModel(), {oval, rod} = m;
      rod([0, 0, 0], [0, 0, 33], 1.4, "timber");
      oval(0, 0, 16, 5, 5, 13, "cypress");
      oval(0, 1, 26, 5.1, 5, 12, "cypress");
      oval(-1, 0, 33, 3.8, 3.6, 10, "pine");
      add("cypress", {parts: m.parts, bounds: {radius: 9, height: 45}});
    }
    {
      const m = createModel(), {oval} = m;
      oval(-4, 0, 3, 7, 6, 3, "brush"); oval(4, 4, 4, 7, 5, 4, "pine"); oval(1, -4, 5, 5, 5, 4, "leaf");
      add("shrub", {parts: m.parts, bounds: {radius: 14, height: 11}});
    }
    {
      const m = createModel(), {box} = m;
      box(-8, 7, -10, 10, 0, 4, "rock", 2);
      box(-6, 5, -7, 9, 3, 7, "stone", 2);
      box(-5, 5, -7, 6, 6, 9, "pale", 2);
      add("rock-block", {parts: m.parts, bounds: {radius: 13, height: 12}}, true);
    }
    for (const [label, points] of [
      ["pine", [[728, 316, .66], [777, 367, .75], [847, 381, .98], [875, 315, .65], [943, 399, 1.02], [972, 337, .86], [994, 365, .66], [1072, 429, .95],
        [1114, 333, 1.05], [1152, 385, .77], [1050, 299, .57], [1169, 291, .83], [1228, 326, 1.06], [1282, 282, .75], [1308, 348, 1.05],
        [114, -281, .95], [188, -363, .85], [247, -439, .94], [304, -496, .85], [610, -449, .63]]],
      ["cypress", [[742, 336, .74], [796, 400, .81], [918, 378, .74], [1019, 313, .64], [1126, 383, .92], [1087, 312, .73],
        [1188, 358, .76], [1243, 282, .71], [1328, 300, .88],
        [-30, -219, .95], [40, -247, .85], [110, -335, .75], [215, -401, .82], [649, -299, .75], [1120, -338, .85]]],
      ["shrub", [[-32, 83, .65], [7, 134, .72], [32, 170, .63], [-80, 208, .72], [-90, -101, .72], [-42, -130, .66],
        [4, -91, .66], [28, -136, .70], [-20, -223, .75], [89, -259, .9],
        [222, -369, .8], [256, -450, 1.02], [650, -336, .8], [695, -435, .94], [1128, -409, .86], [728, 322, .81], [779, 400, 1.06],
        [813, 352, .8], [873, 392, .99], [900, 340, 1.05], [960, 431, .95], [1002, 399, .8], [1043, 342, .99], [1104, 367, .92],
        [1141, 298, .8], [1199, 323, 1.1], [1238, 360, 1.02], [1290, 323, .94]]],
      ["rock-block", [[766, 357, .85], [813, 392, 1.07], [861, 343, 1.15], [898, 299, .96], [916, 424, 1.12], [970, 378, 1.18], [1027, 414, .95], [1058, 288, .92], [1072, 338, .86], [1113, 431, 1.12], [1159, 314, 1.14]]],
    ]) {
      for (const [u, v, size] of points) {
        if (!terrain.isWater(u, v)) place(label, u, v, size, heading + Math.round(u % 17));
      }
    }
    for (const u of [-30, 45, 103, 151, 302, 399, 472, 532, 655, 709]) {
      const v = terrain.shore(u) - 5;
      if (!terrain.isWater(u, v)) place("rock-block", u, v, .75 + (u % 3) * .05, heading + Math.round(u % 19), waterLevel);
    }

    // A short wooden landing is attached to the lower path, with submerged piles at its end.
    {
      const m = createModel(), {box, rod} = m;
      for (let v = -32; v < 33; v += 3) box(-11, 11, v, v + 2.8, 7, 9, v % 2 ? "timber" : "dark");
      for (const v of [-28, -9, 12, 30]) for (const sign of [-1, 1]) rod([sign * 9, v, 0], [sign * 9, v, 10], 1.55, "timber");
      for (const v of [-25, 27]) for (const side of [-1, 1]) rod([side * 9, v, 8], [side * 9, v, 14.5], 1.55, "timber");
      add("landing-pier", {parts: m.parts, bounds: {radius: 36, height: 18}}, true);
      place("landing-pier", 363, terrain.shore(363) + 21, 1, heading, waterLevel - 4);
    }
    for (const [label, hull] of [["blue-rowboat", "blue"], ["white-rowboat", "white"]]) {
      const m = createModel(), {box, rod} = m;
      for (let u = -13; u < 13; u += 1.4) {
        const half = Math.max(1.1, 5.7 * Math.sqrt(1 - ((u + .7) / 13.7) ** 2));
        box(u, u + 1.5, -half * .68, half * .68, 0, 2.1, "timber");
        for (const sign of [-1, 1]) {
          const a = sign * half;
          box(u, u + 1.5, Math.min(a * .6, a), Math.max(a * .6, a), 1.4, 4.5, hull);
          box(u, u + 1.5, a - .5, a + .5, 4, 5.2, "pale");
        }
      }
      for (const u of [-5, 2, 8]) box(u, u + 1.6, -4.3, 4.3, 3.2, 4.1, "timber");
      rod([-10, 0, 2], [9, 0, 2], 1.2, "timber");
      add(label, {parts: m.parts, bounds: {radius: 15, height: 8}});
    }
    place("blue-rowboat", 340, terrain.shore(363) + 48, 1, heading + 89, waterLevel);
    place("white-rowboat", 386, terrain.shore(363) + 52, .92, heading - 86, waterLevel);
    for (const [label, u, v, endU, endV] of [
      ["west-mooring", 340, terrain.shore(363) + 35, 354, terrain.shore(363) + 48],
      ["east-mooring", 386, terrain.shore(363) + 40, 372, terrain.shore(363) + 48],
    ]) {
      const midU = (u + endU) / 2, midV = (v + endV) / 2, m = createModel(1, midU, midV);
      m.rod([u, v, 4], [endU, endV, 9], .8, "timber");
      add(label, {parts: m.parts, bounds: {radius: 13, height: 12}}, true);
      place(label, midU, midV, 1, heading, waterLevel);
    }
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
      ctx.fillStyle = "#cef1ed";
      for (let i = 0; i < 224; i++) {
        const u = -280 + 1570 * frac(i * .618 + seconds * .018);
        const v = terrain.shore(u) + 4 + 395 * frac(i * .371 + seconds * .006);
        for (let k = 0; k < 6; k++) {
          const x = Math.round(width / 2 + (-(u + k * 3 - 500) * sin - v * cos) * scale);
          const y = Math.round(middle + (((u + k * 3 - 500) * cos - v * sin) * camera.pitch - waterLevel) * scale);
          if (x < 0 || x >= width || y < 0 || y >= height || !mask[y * width + x]) continue;
          ctx.globalAlpha = .39 * Math.sin(Math.PI * (k + .5) / 6);
          ctx.fillRect(x, y, 1, 1);
        }
      }
      ctx.restore();
    };
  }

  const fort = church(), terrain = ohridTerrain();
  registerRegionalField({
    country: "eu", id: 41, key: "north-macedonia", place: "北マケドニア",
    name: "オフリド湖と聖ヨハネ・カネオ教会",
    site: "オフリド旧市街・カネオ岬から漁師の集落とプラオシュニクへ上る道",
    landmark: "聖ヨハネ神学者カネオ教会",
    description: "オフリド湖の曲がりくねった岩岸には、煉瓦と淡い石材を重ねた聖ヨハネ神学者教会が立つ。赤瓦の十字屋根から八角形のドームがそびえ、坂道には古い漁師の白壁の家々が並ぶ。水際へは石畳の道と石段が続き、小舟が行き来する。戦場では細い石畳の道を広げ、カネオの湖岸からプラオシュニクまでの約55mの高低差を段々の地形に縮めている。",
    sources: [
      ["北マケドニア観光局・オフリド観光案内（カネオ教会）", "https://tourismmacedonia.gov.mk/wp-content/uploads/2018/09/2.-Ohrid-A-WALK-THROUGH-THE-CITY-OF-LIGHT.pdf#page=10"],
      ["UNESCO・オフリド地域の自然・文化遺産", "https://whc.unesco.org/en/list/99/"],
      ["世界遺産保全報告・カネオ集落とプラオシュニクの自然環境", "https://whc.unesco.org/document/128398#page=4"],
      ["MIT建築写真資料・聖ヨハネ・カネオ教会北面", "https://dome.mit.edu/handle/1721.3/58619"],
      ["Elisabeta Kodheli・ビザンティン教会建築とカネオ教会の立面写真", "https://www.nisandbyzantium.org.rs/doc/zbornik17/PDF-XVII/13%20Elyabeta%20Kotheli-17.pdf#page=5"],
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
