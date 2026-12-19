"use strict";

(() => {
  const heading = 309, sill = 76, cell = 4;
  const colors = {
    blue: ["#437e82", "#6baca9", "#9ccbc6"], blueInset: ["#35646a", "#54898d", "#7eaeae"],
    white: ["#aeb5ad", "#e3e4d5", "#f8f3e3"], trim: ["#8e9d98", "#c7d1c5", "#e1e7d7"],
    dark: ["#343c42", "#4a565b", "#6a7676"], gold: ["#9d6e2e", "#d6a940", "#f1d16a"],
    goldLight: ["#b68132", "#e7ba52", "#f8e095"], greenRoof: ["#3e6356", "#5e8c72", "#8baf87"],
    roofShadow: ["#395249", "#557969", "#7a9781"], bell: ["#534737", "#8b7150", "#b79762"],
    bronze: ["#3e5e54", "#5c8370", "#80a089"], stone: ["#88887b", "#b3b2a0", "#d2cebe"],
    cream: ["#b09978", "#e0cba4", "#f3e0b8"], rose: ["#a27867", "#ce9e88", "#e4baa6"],
    sand: ["#a28f6f", "#c9b696", "#e2cead"], slate: ["#575f65", "#78848b", "#a1a8a4"],
    terracotta: ["#765b4c", "#a77b65", "#c3977b"], glass: ["#45575b", "#617a7e", "#8c9e9c"],
    wood: ["#594d42", "#796550", "#9a8466"], leaf: ["#547443", "#779951", "#a7bc73"],
    shadeLeaf: ["#395b42", "#5f8550", "#83a564"], youngLeaf: ["#648149", "#91ae5c", "#bbca7a"],
    iron: ["#3d4a49", "#556162", "#838a7c"], lantern: ["#b5a66c", "#ded29e", "#f4e6ba"],
  };

  function createModel(unit = 1, originU = 0) {
    const parts = [];
    const point = (u, v, z) => [-v / unit, (u - originU) / unit, z / unit];
    function add(shape, values, material) {
      parts.push(`${shape} ${values.map(n => Number(n.toFixed(3))).join(" ")} ${material}`);
    }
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
    function taper(u, v, z, height, lower, upper, material) {
      add("t", [...point(u, v, z), height / unit, lower / unit, upper / unit, 1], material);
    }
    return {parts, box, oval, rod, taper};
  }

  function pearDome(m, u, v, base, radius, rise, material = "gold") {
    const {taper, rod} = m;
    const rings = [[0, .58], [.18, .92], [.36, 1], [.57, .8], [.77, .44], [.94, .14], [1, .1]];
    for (let i = 1; i < rings.length; i++) {
      const [from, lower] = rings[i - 1], [to, upper] = rings[i];
      taper(u, v, base + rise * from, rise * (to - from), radius * lower, radius * upper, material);
    }
    const cross = base + rise + radius * .38, crossWidth = radius * .38, thickness = Math.max(.55, radius * .081);
    rod([u, v, base + rise * .98], [u, v, base + rise + radius * .7], thickness, "goldLight");
    rod([u, v - crossWidth, cross], [u, v + crossWidth, cross], thickness, "goldLight");
    rod([u - crossWidth, v, cross], [u + crossWidth, v, cross], thickness, "goldLight");
  }

  function archHeight(x, half, spring) {
    return Math.abs(x) < half ? spring + half * Math.sqrt(1 - (x / half) ** 2) : 0;
  }

  function bellTower() {
    const u = 53, unit = .92, m = createModel(unit, u), {box, oval, rod, taper} = m;
    // Four increasingly narrow tiers, each with an open arch and deep white cornices.
    // The lowest arch is the paved through-gate, without a raised sill.
    const tiers = [{r: 22, low: 0, high: 31, a: 10.2, spring: 13.5},
      {r: 18.5, low: 31, high: 51, a: 8.2, spring: 5.7},
      {r: 15, low: 51, high: 69, a: 6.6, spring: 5.4},
      {r: 11.5, low: 69, high: 85, a: 5.3, spring: 4.3}];
    for (const [index, tier] of tiers.entries()) {
      const {r, low, high, a, spring} = tier, w = index === 0 ? 6.1 : 4.4;
      const lower = low + (index === 0 ? 0 : 2);
      for (const sign of [-1, 1]) {
        const face = u + sign * r, side = sign * r;
        const lo = face - (sign > 0 ? w : 0), hi = face + (sign < 0 ? w : 0);
        const vl = side - (sign > 0 ? w : 0), vh = side + (sign < 0 ? w : 0);
        for (let q = -r; q < r; q += 1.5) {
          const end = Math.min(q + 1.55, r), mid = (q + end) / 2;
          const opening = archHeight(mid, a, spring);
          box(lo, hi, q, end, lower + opening, high - 2, "blue");
          // Unlike the front through-gate, the lowest side walls contain only blind panels.
          box(u + q, u + end, vl, vh, lower + (index === 0 ? 0 : opening), high - 2, "blue");
          if (opening > 0) {
            box(face - .95, face + .95, q, end, lower + opening, lower + opening + 1.8, "white");
            if (index > 0) box(u + q, u + end, side - .95, side + .95, lower + opening, lower + opening + 1.8, "white");
          }
        }
        for (const s of [-1, 1]) {
          const q = s * (r - 3.3);
          box(face - 1.25, face + 1.25, q - 1.8, q + 1.8, lower + 1, high - 3, "white", .3);
          box(u + q - 1.8, u + q + 1.8, side - 1.25, side + 1.25, lower + 1, high - 3, "white", .3);
          box(face - 1.75, face + 1.75, q - 2.5, q + 2.5, high - 5.2, high - 3.2, "white");
          box(u + q - 2.5, u + q + 2.5, side - 1.75, side + 1.75, high - 5.2, high - 3.2, "white");
          box(face - 1.8, face + 1.8, s * (a + 1.1) - .9, s * (a + 1.1) + .9, lower, lower + spring, "white");
          if (index > 0) box(u + s * (a + 1.1) - .9, u + s * (a + 1.1) + .9, side - 1.8, side + 1.8, lower, lower + spring, "white");
          const decoration = s * (a + r) / 2;
          oval(face + sign * .4, decoration, high - 7.2, 1.2, 2.6, 2.6, "white");
          oval(u + decoration, side + sign * .4, high - 7.2, 2.6, 1.2, 2.6, "white");
          if (index < 3) {
            oval(face + sign * .4, decoration, lower + 5, 1.1, 2, 3.5, "white");
            oval(u + decoration, side + sign * .4, lower + 5, 2, 1.1, 3.5, "white");
          }
          if (index === 0) {
            box(u - 8, u + 8, side - 1.2, side + 1.2, 10, 23, "trim");
            box(u - 5.3, u + 5.3, side - 1.35, side + 1.35, 12, 20, "blueInset");
            oval(u + s * 6, side + sign * 1.05, 24, 2.5, 1, 2.5, "white");
          }
        }
      }
      if (index > 0) {
        box(u - r, u + r, -r, r, low, low + 2, "trim");
        const inner = r - w - 1.2;
        box(u - inner, u + inner, -inner, inner, lower + .2, high - 2.1, "dark");
        if (index === 1 || index === 2) {
          for (const [du, dv] of [[r - 2.2, 0], [-r + 2.2, 0], [0, r - 2.2], [0, -r + 2.2]]) {
            rod([u + du, dv, lower + 12], [u + du, dv, lower + 7], .75, "bell");
            taper(u + du, dv, lower + 3, 6.8, a * .44, a * .25, "bell");
            taper(u + du, dv, lower + 2.4, 1.1, a * .53, a * .53, "bell");
          }
        }
      } else {
        // Shadowed masonry lining of the through passage, open at both ends.
        for (const side of [-1, 1]) box(u - r + 1.5, u + r - 1.5, side * 10.6 - .7, side * 10.6 + .7, 0, 12.6, "dark");
        for (const side of [-1, 1]) {
          const [a, b] = side < 0 ? [-r - 1, -11.4] : [11.4, r + 1];
          box(u - r - 1, u + r, a, b, 0, 2.6, "trim");
        }
      }
      box(u - r - 1.2, u + r + 1.2, -r - 1.2, r + 1.2, high - 2, high, "white");
      box(u - r + .4, u + r - .4, -r + .4, r - .4, high, high + 1.35, "trim");
    }
    taper(u, 0, 85, 3.2, 10.5, 8.3, "blueInset");
    pearDome(m, u, 0, 87.5, 12, 15, "gold");
    return {parts: m.parts, u, unit, bounds: {radius: 34, height: 125}};
  }

  const roads = [304, 706, 1088];
  function terrainDefinition() {
    const palette = {
      plaza: "#c4bcac", pale: "#c8c0b0", seam: "#b5ad9e", border: "#aaa297",
      road: "#96928a", roadJoint: "#89857e", sidewalk: "#c7c0ad", walkJoint: "#b0a898",
      curb: "#d0c9b6", grass: "#82965f", grassDark: "#778a5d", shrubbed: "#788958",
      earth: "#aaa084", gardenPath: "#c5b9a0", gardenJoint: "#ada28a", stone: "#aaa493",
    };
    const allowed = new Set(["plaza", "pale", "seam", "border", "road", "roadJoint", "sidewalk", "walkJoint", "gardenPath", "gardenJoint"]);
    const {noise, hash, clamp} = createFieldTerrainGrid();
    const yaw = heading * Math.PI / 180, sin = Math.sin(yaw), cos = Math.cos(yaw);
    function joints(u, v, du, dv) {
      const row = Math.floor(v / dv), shift = u + (row % 2) * du * .5;
      return v - row * dv < 2.3 || shift - Math.floor(shift / du) * du < 2.5;
    }
    const paving = (u, v, du = 34, dv = 23) => joints(u, v, du, dv) ? "seam" : noise(u / 74, v / 53) > .57 ? "pale" : "plaza";
    const sidewalk = (u, v) => joints(u, v, 23, 17) ? "walkJoint" : "sidewalk";
    const path = (u, v) => joints(u, v, 20, 15) ? "gardenJoint" : "gardenPath";
    const garden = (u, v) => noise(u / 53, v / 38) > .64 ? "grassDark" : "grass";
    function sample(u, v) {
      const d = Math.abs(v), east = u >= 118, crossing = Math.min(...roads.map(x => Math.abs(x - u)));
      // Broad, level stone pavement links both gates and all ten approaches.
      if (u >= 56 && d <= 216) {
        if (d > 203 || d >= 184 && d < 189 || Math.abs(u - 218) <= 3 || Math.abs(u - 797) <= 3) return {z: 0, material: "border"};
        return {z: 0, material: paving(u, v)};
      }
      if (u > 76 && u < 180 && v > -269 && v < -218) return {z: 0, material: "gardenPath"};
      if (u > -31 && u < 69 && v > 298 && v < 353) return {z: 4, material: "gardenPath"};
      if (u > -51 && u < 11 && v > -291 && v < -254) return {z: 4, material: "gardenPath"};
      if (u > 201 && u < 269 && v >= 216 && v < 294) return {z: 0, material: sidewalk(u, v)};
      if (u < 118 && d < 410) {
        const innerCourtyard = d < 216 && (Math.abs(u + 94) < 10 && v > -18 && v < 175 ||
          Math.abs(v - 48) < 9 && u > -130 && u < 18 || Math.abs(v - 105) < 13 && u > -97 && u < -71);
        if (u >= 19 && d <= 216 || d < 18 || Math.abs(u + 47) < 14 && d < 216 || Math.abs(d - 173) < 13 || innerCourtyard)
          return {z: 0, material: path(u, v)};
        if (d < 216) return {z: 0, material: garden(u, v)};
        if (d <= 242 || Math.abs(u - 66) < 15) return {z: 0, material: sidewalk(u, v)};
        // The precinct's shallow raised beds are edged by a walk; small paths give access.
        if (d <= 250) return {z: 4, material: "curb"};
        if (v > 0 && Math.abs(u - 19) < 11 && d < 309 || v < 0 && Math.abs(u + 20) < 10 && d < 264)
          return {z: 4, material: path(u, v)};
        if (Math.abs(d - 312) < 13 || Math.abs(u + 9) < 13 || Math.abs(u - 98) < 10) return {z: 4, material: path(u, v)};
        return {z: 4, material: garden(u, v)};
      }
      if (east && d >= 216) {
        if (d < 250) {
          if (d > 241 && crossing > 20) return {z: 4, material: "curb"};
          return {z: 0, material: sidewalk(u, v)};
        }
        if (d < 271) {
          // A ribbon of trees and formal grass is interrupted by the side-street crossings.
          if (crossing < 22 || u < 228) return {z: 0, material: sidewalk(u, v)};
          return {z: 4, material: d < 254 || d > 265 ? "curb" : garden(u, v)};
        }
        if (d <= 319 || crossing <= 21) return {z: 0, material: joints(u, v, 32, 18) ? "roadJoint" : "road"};
        if (d <= 341 || crossing <= 34) return {z: 4, material: sidewalk(u, v)};
        if (d <= 428) return {z: 4, material: d < 399 ? "stone" : crossing > 55 ? "gardenPath" : garden(u, v)};
        if (d <= 454) return {z: 4, material: path(u, v)};
        if (d < 477) return {z: 4, material: garden(u, v)};
        if (d < 521) return {z: 0, material: "road"};
        if (d < 545) return {z: 4, material: sidewalk(u, v)};
        if (d < 602 && crossing > 41) return {z: 4, material: "stone"};
        if (d < 622) return {z: 4, material: path(u, v)};
        return {z: 4, material: garden(u, v)};
      }
      return {z: d > 250 ? 4 : 0, material: garden(u, v)};
    }
    return {
      base: "land", color: palette.plaza, floorColor: palette.plaza, colors: palette, walkableMaterials: allowed, sample,
      elevation(u, v) { return Math.round(sample(u, v).z / cell) * cell; }, isWater() { return false; },
      features: [{shape: "area", material: "plaza", level: 0, points: [[30, -216], [970, -216], [970, 216], [30, 216]]
        .map(([u, v]) => [-(u - 500) * sin - v * cos, (u - 500) * cos - v * sin])}],
      build(renderer, camera) {
        const half = 360, width = 2 * half + 1, area = width * width, origin = 10;
        const grid = {...createFieldTerrainGrid(), cell, half, width, area};
        const indices = {}, names = [], shades = [.78, .89, .96, 1, 1.04, 1.10, 1.18];
        for (const [name, hex] of Object.entries(palette)) {
          const rgb = parseInt(hex.slice(1), 16), channels = [rgb >> 16, rgb >> 8 & 255, rgb & 255];
          const first = indices[name] = grid.ramp(...shades.map(s => channels.reduce((n, c) => (n << 8) | Math.min(255, Math.round(c * s)), 0)));
          shades.forEach((_, i) => { names[first + i] = name; });
        }
        const heights = new Uint8Array(area), tops = new Uint8Array(area), sides = new Uint8Array(area);
        let highest = origin;
        for (let row = 0; row < width; row++) for (let col = 0; col < width; col++) {
          const i = row * width + col, u = 500 + (row - half) * cell, v = (half - col) * cell;
          const {z, material} = sample(u, v);
          heights[i] = origin + Math.round(z / cell); highest = Math.max(highest, heights[i]);
          const light = clamp(Math.round((hash(row, col) - .5) * .6 + (noise(u / 47, v / 41) - .5) * .68), -1, 1);
          tops[i] = indices[material] + 3 + light;
          sides[i] = indices.stone + 2 + Math.round(light / 2);
        }
        const surface = {...renderer, drawStack(canvas, volume, angle, options) {
          return renderer.drawStack(canvas, volume, angle, {...options, surface: true});
        }};
        const baked = bakeFieldTerrain(surface, camera, grid, origin, heights, tops, highest, (_row, _col, i) => sides[i]);
        baked.materialAt = (u, v) => {
          const row = Math.round((u - 500) / cell) + half, col = half - Math.round(v / cell);
          return row >= 0 && row < width && col >= 0 && col < width ? names[tops[row * width + col]] : null;
        };
        return baked;
      },
    };
  }

  function hippedRoof(m, depth, width, base, rise, material) {
    for (let i = 0; i < 6; i++) {
      const taper = i / 6;
      m.box(-depth * (1 - .85 * taper), depth * (1 - .85 * taper), -width + depth * .48 * taper,
        width - depth * .48 * taper, base + rise * taper, base + rise * (i + 1) / 6, material);
    }
  }

  function gabledRoof(m, depth, width, base, rise, material) {
    for (let i = 0; i < 6; i++) {
      const taper = i / 6;
      m.box(-depth * (1 - .92 * taper), depth * (1 - .92 * taper), -width, width,
        base + rise * taper, base + rise * (i + 1) / 6, material);
    }
  }

  function mansardRoof(m, depth, width, base, rise, material) {
    for (let i = 0; i < 6; i++) {
      const taper = i < 4 ? i * .13 : .39 + (i - 3) * .22;
      m.box(-depth * (1 - taper), depth * (1 - taper), -width + depth * .6 * taper,
        width - depth * .6 * taper, base + rise * i / 6, base + rise * (i + 1) / 6, material);
    }
  }

  function window(m, u, v, z, width, height, face, arched = false) {
    const {box, oval} = m;
    box(u - .85, u + .85, v - width / 2 - .9, v + width / 2 + .9, z - .8, z + height + .8, "trim");
    box(u - 1.05, u + 1.05, v - width / 2, v + width / 2, z, z + height, "glass");
    if (arched) oval(u, v, z + height, 1.1, width / 2, width / 2, "glass");
    box(u - 1.12, u + 1.12, v - .38, v + .38, z, z + height, "trim");
    box(u - 1.15, u + 1.15, v - width * .62, v + width * .62, z - 1.4, z, "white");
    if (face) box(u + face * 1.05 - .25, u + face * 1.05 + .25, v - width / 2, v + width / 2, z + height * .58, z + height * .58 + .65, "trim");
  }

  function scenery() {
    const assets = [], props = [];
    function add(label, m, radius, height, surface = false) { assets.push({label, parts: m.parts, bounds: {radius, height}, surface}); }
    function place(label, u, v, size = 1, angle = heading) { props.push({label, u, v, size, angle}); }
    // Cathedral across the inner court. White apses and the tiered cluster of green and gilded cupolas.
    {
      const m = createModel(2), {box, oval, taper} = m;
      box(-34, 32, -46, 46, 0, 21, "white");
      box(-34, 30, -31, 31, 21, 32, "white");
      box(-19, 17, -21, 21, 30, 42, "white");
      for (const v of [-34, -17, 0, 17, 34]) {
        box(30, 35, v - 6.8, v + 6.8, 0, 19, "white");
        oval(35, v, 10, 9, 7.3, 10, "white"); oval(33, v, 20, 9.3, 8.2, 4, "greenRoof");
        window(m, 42, v, 7, 3.5, 8, 1, true);
      }
      for (const side of [-1, 1]) for (let u = -23; u <= 21; u += 14) {
        box(u - 3, u + 3, side * 46 - 1, side * 46 + 1, 3, 14, "glass");
        box(u - 4, u + 4, side * 46 - 1.5, side * 46 + 1.5, 2, 4, "trim");
        oval(u, side * 46, 14, 3, 1.4, 3, "glass");
        box(u + 5.4, u + 7.1, side * 46 - 1.5, side * 46 + 1.5, 0, 21, "trim");
      }
      box(-34.5, 31, -46.7, 46.7, 20, 23, "trim");
      box(-35, 31.5, -47, 47, 22, 24.5, "greenRoof");
      box(-35, 31, -32, 32, 31, 34, "greenRoof");
      box(-20, 18, -22, 22, 40, 43, "greenRoof");
      const domes = [[-1, 0, 43, 10.6, 14, "gold"], [-20, -18, 34, 6.6, 10, "greenRoof"], [-20, 18, 34, 6.6, 10, "gold"],
        [18, -18, 34, 6.6, 10, "gold"], [18, 18, 34, 6.6, 10, "greenRoof"], [-25, -36, 24.5, 5.7, 9, "greenRoof"],
        [-25, 36, 24.5, 5.7, 9, "gold"], [-7, -37, 24.5, 5.8, 8, "gold"], [-7, 37, 24.5, 5.8, 8, "greenRoof"],
        [12, -37, 24.5, 5.8, 8, "greenRoof"], [12, 37, 24.5, 5.8, 8, "gold"], [26, -33, 24.5, 5.5, 8, "greenRoof"], [26, 33, 24.5, 5.5, 8, "greenRoof"]];
      for (const [u, v, z, r, h, material] of domes) {
        taper(u, v, z, 5.7, r * .67, r * .67, "white");
        pearDome(m, u, v, z + 5.5, r, h, material);
      }
      add("sophia-cathedral", m, 27, 38);
      place("sophia-cathedral", -48, 105, 1.7);
    }
    // Three surviving monastery buildings and the Baroque western entrance of the metropolitan's court.
    for (const [label, depth, width, wall, rise, material] of [["metropolitan-house", 20, 38, 23, 10, "white"],
      ["bursa", 19, 47, 21, 8, "cream"], ["refectory", 20, 37, 18, 10, "white"], ["consistory", 16, 32, 16, 7, "cream"]]) {
      const m = createModel(1.6), {box, oval, rod} = m;
      box(-depth, depth, -width, width, 0, wall, material);
      box(-depth - .5, depth + .5, -width - .5, width + .5, 0, 2.4, "stone");
      box(-depth - 1, depth + 1, -width - 1, width + 1, wall - 2, wall + .5, "white");
      hippedRoof(m, depth + 1.5, width + 1.5, wall + .5, rise, "greenRoof");
      for (const sign of [-1, 1]) {
        for (let v = -width + 7.5; v < width - 5; v += 13) {
          for (const z of wall > 21 ? [5, 14] : [5]) window(m, sign * depth, v, z, 5, 6, sign, true);
        }
        for (const u of [-9, 8]) box(u - 2.6, u + 2.6, sign * width - .7, sign * width + .7, 5, 13, "glass");
      }
      box(depth - .7, depth + 1.3, -3.2, 3.2, 0, 8, "dark");
      if (label === "metropolitan-house" || label === "refectory") {
        for (let v = -13; v < 13; v += 2) {
          const top = wall + 11 * Math.sin(Math.PI * (v + 13) / 26);
          box(depth - 1, depth + 1.3, v, v + 2.1, wall - 1, top, "white");
        }
        oval(depth + 1, 0, wall + 5, 1, 4, 3.2, "blueInset");
        rod([depth + 1, -13, wall], [depth + 1, -9, wall + 5.5], 1.1, "trim");
        rod([depth + 1, 13, wall], [depth + 1, 9, wall + 5.5], 1.1, "trim");
      }
      if (label === "refectory") pearDome(m, -9, 22, wall + rise - 1, 5.3, 7, "greenRoof");
      add(label, m, 33, 27);
    }
    place("metropolitan-house", -142, 48, 1.36);
    place("bursa", 19, 326, 1.47, heading - 90);
    place("refectory", 127, -242, 1.34, heading + 90);
    place("consistory", -20, -273, 1.25, heading + 90);
    {
      const m = createModel(), {box, oval} = m;
      for (let v = -20; v < 20; v += 1.5) {
        const top = 24 - Math.abs(v + .75) * .5, opening = archHeight(v + .75, 7, 8);
        box(-7, 7, v, v + 1.6, opening, top, "white");
        if (opening > 0) box(6, 8, v, v + 1.6, opening, opening + 1.8, "trim");
      }
      for (const v of [-15, 15]) box(6, 8.5, v - 2, v + 2, 0, 15, "trim");
      oval(7.5, 0, 21, 1.5, 3, 2.8, "blueInset");
      add("zaborovsky-gate", m, 23, 27);
      place("zaborovsky-gate", -124, 153, .8, heading + 180);
    }
    // Stucco enclosure follows the front boundary; the opening at the bell tower is kept clear.
    {
      const m = createModel(), {box} = m;
      box(-2.4, 2.4, -23, 23, 0, 10, "white");
      box(-3.1, 3.1, -23, 23, 9, 11.5, "greenRoof");
      box(-3, 3, -23, 23, 0, 1.8, "stone");
      for (const v of [-20, 0, 20]) box(-3.3, 3.3, v - 1.7, v + 1.7, 0, 11.3, "trim");
      add("precinct-wall", m, 25, 14);
      for (const sign of [-1, 1]) for (const v of [46, 89, 132, 175]) place("precinct-wall", 28, sign * v, 1);
      for (const u of [-91, -48, -5]) place("precinct-wall", u, 218, .95, heading + 90);
    }
    // Historic perimeter blocks: plastered masonry, shopfronts, cornices and different roof profiles.
    const houses = [{w: 29, d: 21, h: 35, roof: 8, wall: "cream", top: "slate", count: 4},
      {w: 34, d: 25, h: 43, roof: 9, wall: "rose", top: "terracotta", count: 5},
      {w: 25, d: 22, h: 32, roof: 10, wall: "sand", top: "greenRoof", count: 3},
      {w: 37, d: 27, h: 44, roof: 6, wall: "white", top: "slate", count: 5},
      {w: 32, d: 24, h: 39, roof: 12, wall: "cream", top: "greenRoof", count: 4}];
    for (const [i, house] of houses.entries()) {
      const {w, d, h, roof, wall, top, count} = house, m = createModel(1.6), {box, oval} = m;
      box(-d, d, -w, w, 0, h, wall);
      box(-d - .8, d + .8, -w, w, 0, 3, "stone");
      for (const z of [12, h - 2]) box(-d - 1.1, d + 1.1, -w, w, z, z + 1.65, "trim");
      if (i === 2) gabledRoof(m, d + 1.1, w + .5, h, roof, top);
      else if (i === 4) mansardRoof(m, d + 1.1, w + .5, h, roof, top);
      else hippedRoof(m, d + 1.1, w + .5, h, roof, top);
      for (const side of [-1, 1]) {
        for (let k = 0; k < count; k++) {
          const v = -w + (k + .5) * 2 * w / count;
          for (let z = 16; z < h - 7; z += 10) window(m, side * d, v, z, 5.4, 7, side, i !== 2);
          if (k === (count >> 1)) box(side * d - 1.2, side * d + 1.2, v - 3, v + 3, 0, 10, "dark");
          else if (side > 0) {
            box(d - .5, d + 1.15, v - 4.8, v + 4.8, 3, 10, "glass");
            box(d - .5, d + 1.3, v - 4.9, v + 4.9, 10, 11.3, i % 2 ? "trim" : "roofShadow");
          } else window(m, -d, v, 4, 4.7, 6.3, -1);
          if (side > 0 && (i === 1 || i === 4) && (k === 1 || k === count - 2)) {
            box(d, d + 2.1, v - 4, v + 4, 24, 25.2, "trim");
            box(d + 1.8, d + 2.5, v - 3.6, v + 3.6, 26.9, 27.6, "iron");
            for (const x of [-3, 0, 3]) box(d + 2, d + 2.5, v + x - .35, v + x + .35, 25.2, 27.6, "iron");
          }
        }
        for (const u of [-11, 9]) for (let z = 17; z < h - 7; z += 10) {
          box(u - 2.7, u + 2.7, side * w - .95, side * w + .95, z, z + 7, "glass");
        }
      }
      if (i === 1 || i === 3) {
        box(d - 1, d + 2, -6.5, 6.5, h - 1, h + 4.5, "trim");
        oval(d + 1, 0, h + 3, 1.5, 4.6, 2.8, wall);
      }
      if (i === 0 || i === 3) for (const v of [-w + 3, w - 3]) box(d, d + 1.2, v - 1.8, v + 1.8, 13, h - 2, "trim");
      if (i === 4) for (const v of [-13, 0, 13]) {
        box(d - 5, d - 1, v - 3.5, v + 3.5, h + 1, h + 5.5, "cream");
        box(d - 1.5, d - .4, v - 2, v + 2, h + 1.5, h + 4.7, "glass");
        box(d - 5.2, d - .4, v - 4, v + 4, h + 5, h + 6.3, "greenRoof");
      }
      box(-d * .35, -d * .35 + 4, w * .28, w * .28 + 4, h + roof - 3, h + roof + 3, "stone");
      add(`historic-house-${i}`, m, 26, 38);
    }
    for (const [side, start, order] of [[1, 341, [3, 0, 2, 1, 4]], [-1, 343, [2, 4, 1, 0, 3]],
      [1, 743, [1, 3, 4, 0, 2]], [-1, 743, [0, 3, 2, 4, 1]],
      [1, 1124, [4, 1, 0]], [-1, 1124, [3, 2, 4]]]) {
      let edge = start;
      for (const type of order) {
        const {w, d} = houses[type], scale = 1.53, halfWidth = w * scale / 1.6, halfDepth = d * scale / 1.6;
        place(`historic-house-${type}`, edge + halfWidth, side * (344 + halfDepth), scale, heading - side * 90);
        edge += 2 * halfWidth + 1.8;
      }
    }
    // An additional street beyond the squares has smaller back-lot buildings and service yards.
    for (const [side, start, order] of [[1, 366, [2, 0, 4, 1]], [-1, 414, [0, 1, 2]], [1, 785, [0, 3, 2, 4]], [-1, 774, [4, 0, 3]]]) {
      let edge = start;
      for (const type of order) {
        const {w, d} = houses[type], scale = 1.24, halfWidth = w * scale / 1.6;
        place(`historic-house-${type}`, edge + halfWidth, side * (547 + d * scale / 1.6), scale, heading - side * 90);
        edge += 2 * halfWidth + 2.8;
      }
    }

    for (const [label, material, size] of [["chestnut", "leaf", 1], ["young-tree", "youngLeaf", .65]]) {
      const m = createModel(), {rod, oval} = m;
      rod([0, 0, 0], [0, 0, 13 * size], 1.8 * size, "wood");
      for (const [u, v, z, ru, rv, rz] of [[-7, -3, 18, 9, 7, 7], [6, -5, 18, 7, 8, 6], [-1, 8, 20, 8, 8, 8],
        [5, 5, 24, 8, 6, 7], [-5, -1, 26, 8, 7, 6], [0, 1, 29, 7, 7, 6]]) {
        rod([0, 0, 10 * size], [u * size, v * size, z * size], .75 * size, "wood");
        oval(u * size, v * size, z * size, ru * size, rv * size, rz * size, z > 23 ? material : "shadeLeaf");
      }
      add(label, m, 19, 37);
    }
    {
      const m = createModel(), {oval} = m;
      oval(-4, 0, 3, 6, 5, 3, "shadeLeaf"); oval(4, -1, 4, 6, 6, 4, "leaf"); oval(0, 4, 4, 6, 5, 4, "youngLeaf");
      add("low-shrub", m, 12, 10);
    }
    {
      const m = createModel(), {box, rod, oval} = m;
      box(-3, 3, -3, 3, 0, 2.1, "stone"); rod([0, 0, 0], [0, 0, 20], .95, "iron");
      box(-2.1, 2.1, -2.1, 2.1, 17, 22.4, "lantern");
      for (const x of [-2, 2]) for (const y of [-2, 2]) rod([x, y, 17], [x, y, 22.4], .52, "iron");
      box(-2.8, 2.8, -2.8, 2.8, 22.4, 23.3, "iron"); oval(0, 0, 23.5, 2.3, 2.3, 1, "iron");
      add("street-lamp", m, 5, 27);
    }
    {
      const m = createModel(), {box} = m;
      for (const v of [-6, 6]) box(-2, 2, v - .9, v + .9, 0, 4, "iron");
      box(-3, 3, -8, 8, 4, 5.3, "wood"); box(-3, -2, -8, 8, 6.4, 9, "wood");
      add("garden-bench", m, 10, 11);
    }
    for (const [u, v, size] of [[-89, -120, .87], [-106, -155, .78], [-22, -182, .82], [-42, 182, .91],
      [-102, 188, .78], [22, 261, .85], [54, 283, .9], [81, 262, .8], [137, 383, .87], [196, 368, .88],
      [206, -370, 1.08], [168, -358, .83], [229, -377, .83], [-82, 267, .94], [16, -377, 1.08], [72, -380, .68]]) {
      place("chestnut", u, v, size, heading + u % 23);
      place("young-tree", u + 21, v + (v > 0 ? 14 : -12), .82, heading - 12);
    }
    for (const side of [-1, 1]) {
      for (const u of [368, 425, 484, 545, 606, 651, 768, 819, 883, 942, 1003, 1042, 1157, 1216]) {
        place("young-tree", u, side * 259, .83, heading + u % 27);
        place("street-lamp", u + 17, side * 232, .72, heading);
      }
      for (const u of [284, 405, 513, 629, 783, 916, 1024, 1171]) {
        place("garden-bench", u, side * 228, .78, heading - side * 90);
      }
      for (const u of [381, 474, 608, 792, 881, 1007, 1183]) {
        place("chestnut", u, side * 447, 1.08, heading - u % 21);
        place("low-shrub", u + 22, side * 469, .94, heading);
      }
      for (const u of [-87, -46, -15, 23, 69, 138, 164, 187, 218]) {
        place("low-shrub", u, side * 390, .86, heading + u % 35);
      }
      // Rear yards and planted side-street corners interrupt the rows, forming individual blocks.
      for (const [u, v, size] of [[349, 468, 1.05], [365, 450, .95], [656, 466, 1.13], [667, 451, .81],
        [750, 469, .94], [1038, 447, 1.1], [1052, 466, .85], [1140, 468, 1.03], [631, 626, 1.18],
        [568, 632, 1.03], [525, 649, 1.22], [450, 634, .86], [908, 627, 1.13], [967, 645, .85]]) {
        place("chestnut", u, v * side, size, heading + u % 19);
        place("low-shrub", u + 10, (v > 500 ? v + 19 : v - 14) * side, .8, heading);
      }
      for (const [u, v] of [[160, 417], [177, 424], [191, 415], [145, 370], [168, 399], [83, 426], [108, 441],
        [146, 439], [129, 468], [166, 472], [204, 456], [237, 457], [244, 464], [264, 459]]) {
        place("low-shrub", u, v * side, .7 + u % 5 * .05, heading + u % 37);
      }
      for (const [u, v, size] of [[145, 440, 1.14], [193, 470, 1.04], [239, 468, 1.25], [258, 557, .9],
        [89, 470, 1.18], [111, 528, .98], [163, 546, 1.14], [198, 540, 1.0]]) {
        place("chestnut", u, v * side, size, heading + u % 21);
      }
    }
    // Khmelnytsky's bronze equestrian monument marks the plaza edge in the compressed view.
    {
      const m = createModel(), {box, oval, rod} = m;
      box(-15, 15, -12, 12, 0, 1.5, "stone");
      for (let i = 0; i < 4; i++) box(-12 + i * 1.25, 12 - i * 1.25, -10 + i, 10 - i, 1.5 + i * 3, 4.7 + i * 3, "stone", 1);
      oval(0, 0, 19, 6.5, 2.8, 3.8, "bronze");
      for (const v of [-1.8, 1.8]) {
        rod([-4.8, v, 18], [-5.6, v, 13.1], 1, "bronze");
        rod([3.9, v, 18.2], [3.2, v, 14.2], .95, "bronze");
      }
      rod([3.4, 0, 20], [6.4, 0, 24.4], 1.7, "bronze"); oval(7, 0, 24, 2.4, 1.4, 1.5, "bronze");
      rod([-5.2, 0, 19], [-9, 0, 16], .95, "bronze");
      oval(-.4, 0, 24.2, 2, 2.1, 3.1, "bronze"); oval(-.3, 0, 28, 1.2, 1.1, 1.4, "bronze");
      rod([.4, 0, 25], [3.1, 1, 26], .75, "bronze"); rod([3.1, 1, 26], [5.4, 1.4, 30], .55, "bronze");
      add("khmelnytsky-monument", m, 18, 33);
      place("khmelnytsky-monument", 235, 271, 1.04, heading + 12);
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
      ctx.drawImage(canvas, Math.round(x + side * scale - volume.frameHalf * pixel), Math.round(y + depth * scale - volume.floor * pixel),
        Math.round(canvas.width * pixel), Math.round(canvas.height * pixel));
    };
  }

  const fort = bellTower(), terrain = terrainDefinition();
  registerRegionalField({
    country: "eu", id: 43, key: "ukraine", place: "ウクライナ",
    name: "キーウの聖ソフィア大聖堂と広場", site: "聖ソフィア国立保存区・ソフィーイウシカ広場",
    landmark: "聖ソフィア大聖堂の鐘楼と門",
    description: "11世紀の聖ソフィア大聖堂は、キーウ・ルーシの宗教と文化の中心だった。保存区東側の鐘楼は1699年から1706年に建てられ、広場から入る華やかな正門として使われた。青緑と白の四層の塔に金色のドームが輝き、西の中庭には白壁・緑屋根の大聖堂や主教館、ザボロフスキー門がある。北にはブルサ棟、南には食堂棟などが残り、東には歴史的な街並みに囲まれた石畳の広場が開く。広場から各建物までの距離と浅い高低差を縮め、広場中央のボフダン・フメリニツキー騎馬像を広場北縁に寄せている。",
    sources: [
      ["UNESCO世界遺産・聖ソフィア大聖堂と関連修道院建築の地図", "https://whc.unesco.org/en/list/527/maps/"],
      ["聖ソフィア国立保存区・世界遺産の解説", "https://sofiia-kyivska.ua/unesco/"],
      ["聖ソフィア国立保存区・鐘楼、修道院建築と正門", "https://sofiia-kyivska.ua/mus/1/"],
      ["聖ソフィア国立保存区・鐘楼の見学案内", "https://sofiia-kyivska.ua/excursion/7/"],
      ["聖ソフィア国立保存区・現代の大聖堂模型解説", "https://sofiia-kyivska.ua/audioguide/eng/16/"],
      ["キーウ市公式ガイド・ソフィーイウシカ広場", "https://guide.kyivcity.gov.ua/en/places/sofiyska-ploshcha"],
      ["鐘楼広場正面の写真・Wikimedia Commons", "https://commons.wikimedia.org/wiki/File:St._Sophia_Cathedral%27s_bell_tower%2C_Kyiv.jpg"],
    ],
    terrain, fort: fort.parts, fortScale: fort.unit,
    build(art, {renderer, model, sceneryFrame}) {
      const {camera} = art, ground = terrain.build(renderer, camera), {assets, props} = scenery();
      const {frame, paint, pixelColors, models} = createFrames(renderer, sceneryFrame, assets);
      const scene = createFieldScenery(ground, frame, terrain.color, camera.pitch);
      for (const item of models.values()) model(item.label, item.parts, heading, item.surface);
      for (const {label, u, v, size, angle} of props) scene.place(label, u, v, size, angle);
      return {...scene, terrain: ground, name: this.name, description: this.description,
        drawEnemyFort: fortStamp(renderer, camera, fort, paint, pixelColors)};
    },
  });
})();
