"use strict";

(() => {
  const heading = 309, sill = 76, cell = 4, waterLevel = -24;
  const clamp = (n, a, b) => Math.max(a, Math.min(b, n));

  function createModel(unit = 1, originU = 0, originV = 0) {
    const parts = [];
    const point = (u, v, z) => [(originV - v) / unit, (u - originU) / unit, z / unit];
    function add(shape, values, material) {
      parts.push(`${shape} ${values.map(n => Number(n.toFixed(3))).join(" ")} ${material}`);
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

  const gateColors = {
    rubble: ["#746f64", "#989387", "#b1ab9c"],
    lime: ["#8f8574", "#b1a796", "#cbc2ad"],
    pale: ["#a69a83", "#c9bda5", "#e3d8bf"],
    pink: ["#9b8776", "#c2a995", "#d6c2aa"],
    trim: ["#a8a08e", "#d2c7b1", "#ede1ca"],
    joint: ["#413b35", "#5b554b", "#746b5c"],
    bronze: ["#525345", "#726f58", "#928a6e"],
  };

  function seaGate() {
    const u = 43, v = 0, unit = 1.58;
    const m = createModel(unit, u, v), {box, oval, rod} = m;
    const rear = 21, face = 66;
    // The broad curtain is joined to the dressed limestone portal.
    for (const [a, b] of [[-94, -23], [23, 94]]) {
      box(rear, face, a, b, 0, 42, "rubble");
      box(rear - .3, rear + 4, a, b, 42, 46, "lime");
      box(face - 5, face + 1, a, b, 42, 48, "lime");
      box(rear + 4, face - 5, a, b, 41, 43, "lime");
      for (let x = a + 3; x < b - 2; x += 13) {
        box(face - 5.5, face + 1.3, x, Math.min(b, x + 10), 46, 49, "lime");
        box(rear + 2, face - 6.4, x, Math.min(b, x + 10), 42.4, 43.7, "rubble");
      }
      for (let row = 0; row < 8; row++) {
        const h = row * 5.3 + 1;
        for (let x = a + (row % 2) * 5; x < b - 2; x += 12) {
          const end = Math.min(b, x + 9.8 + Math.sin(x + row));
          box(face - 1.8, face + .4, x, end, h, h + 3.8,
            Math.sin(x * .83 + row * 2.7) > .17 ? "lime" : "rubble");
        }
        const edge = b < 0 ? a : b;
        for (let x = rear + (row % 2) * 5; x < face - 1; x += 13) {
          box(x, Math.min(face - 1, x + 10.5), edge - .8, edge + .8, h, h + 3.8, "lime");
        }
      }
    }
    // A deep barrel opening and the semicircular pale voussoirs on the seaward face.
    const half = 22, spring = 16, rise = 18;
    for (let x = -33; x < 33; x += 2) {
      const mid = x + 1;
      const inner = Math.abs(mid) < half ? spring + rise * Math.sqrt(1 - (mid / half) ** 2) : 0;
      const outer = Math.abs(mid) < half + 6 ? spring + (rise + 6) * Math.sqrt(1 - (mid / (half + 6)) ** 2) : spring;
      box(rear + 11, face + 1, x, x + 2.1, inner, 43, "rubble");
      if (outer > inner) box(face + .8, sill - .25, x, x + 2.1, inner, outer, "pink");
      if (inner > 0) box(rear + 11, face - 2, x, x + 2.1, inner, inner + 3.7, "joint");
    }
    for (const side of [-1, 1]) {
      const x = side * half;
      box(rear + 11, face - 2, x - 1.8, x + 1.8, 0, 17.5, "joint");
    }
    box(rear, face - 4, -34, 34, 42, 44, "lime");
    box(rear, rear + 4, -34, 34, 43, 46, "lime");
    // Separate rusticated pillars, their imposts, the broad architrave and the relief panel.
    for (const center of [-28, 28]) {
      box(face - 1, sill - .1, center - 6, center + 6, 0, 41, "pale");
      for (let z = 1; z < 36; z += 6.5) {
        box(face + .4, sill, center - 6.5, center + 6.5, z, z + 5.2, "pink");
      }
      box(face - 1, sill, center - 7.2, center + 7.2, 14.5, 18, "trim");
      box(face - .5, sill, center - 7.5, center + 7.5, 38, 42, "trim");
    }
    box(face - 3, sill, -36, 36, 41, 46.5, "pale");
    box(face - 4, sill + .2, -38, 38, 46, 49, "trim");
    box(face - 3, sill - .2, -26, 26, 49, 60, "lime");
    box(face - 3, sill + .2, -28, 28, 59, 62, "pale");
    box(sill - 2.5, sill + .2, -14, 14, 49.5, 55.8, "joint");
    box(sill - 2.2, sill + .3, -12, 12, 51, 54.7, "pink");
    oval(sill - 1.1, 0, 58.5, 2.7, 5.2, 4.6, "bronze");
    for (const z of [52, 53.8]) for (const x of [-9, -5, -1, 3, 7]) {
      rod([sill + .35, x, z], [sill + .35, x + 2, z], .55, "joint");
    }
    return {parts: m.parts, colors: gateColors, unit, u, v, sill, bounds: {radius: 65, height: 42}};
  }

  function kotorTerrain() {
    const colors = {
      plaza: "#b7b0a1", plazaJoint: "#aaa294", square: "#d3cbb8", squareJoint: "#bfb7a4",
      alley: "#b6ac9c", alleyJoint: "#9e9588", curb: "#e0d3bc", road: "#969990",
      quay: "#b9b49f", quayJoint: "#a8a28e", coping: "#d1c7ad", landing: "#afa68d", quayFace: "#81796a",
      sea: "#498c91", shallows: "#669f9e", wave: "#53989d",
      limestone: "#a8a79d", rockFace: "#85877f", fissure: "#7f8478", shelf: "#b5b4a5",
      scrub: "#788458", grass: "#879268", soil: "#938d77",
      curtain: "#8c8778", curtainCap: "#ddd0b7", stairs: "#c5c0aa",
    };
    const walkableMaterials = new Set(["plaza", "plazaJoint", "square", "squareJoint", "alley", "alleyJoint", "curb", "road", "quay", "quayJoint"]);
    const wet = new Set(["sea", "shallows", "wave"]);
    const sin = Math.sin(heading * Math.PI / 180), cos = Math.cos(heading * Math.PI / 180);
    function ease(a, b, x) {
      const t = clamp((x - a) / (b - a), 0, 1);
      return t * t * (3 - 2 * t);
    }
    function shore(u) {
      return 348 - 38 * ease(115, 260, u) + 46 * ease(352, 465, u)
        - 22 * ease(550, 688, u) + 64 * ease(720, 900, u) - 20 * ease(1050, 1170, u);
    }
    const {noise} = createFieldTerrainGrid();
    const trail = points => ({shape: "line", width: 12, edge: 3, points});
    const streets = indexTerrainFeatures([
      trail([[-175, 82], [-95, 89], [-32, 51], [38, 12], [143, 0]]),
      trail([[-50, -45], [12, -96], [51, -153], [104, -198], [191, -214], [296, -239], [391, -222], [476, -246], [559, -231], [642, -257], [767, -225], [874, -235], [965, -204]]),
      trail([[184, -212], [211, -270], [238, -331], [225, -380]]),
      trail([[404, -223], [435, -294], [500, -351]]),
      trail([[624, -262], [674, -305], [711, -362]]),
      trail([[804, -236], [835, -288], [888, -309]]),
    ]);
    // Rampart is a continuous folded ridge from the western curtain to the hillside.
    const wallPath = [[31, -92], [32, -177], [63, -254], [154, -302], [224, -329],
      [313, -348], [392, -340], [449, -349], [514, -366], [600, -348], [650, -396], [720, -380],
      [776, -425], [875, -408], [932, -475], [1038, -450], [1106, -531]];
    const wall = indexTerrainFeatures([
      {shape: "line", width: 12, edge: 6, points: wallPath},
      {shape: "line", width: 11, edge: 6, points: [[31, 92], [25, 140], [12, 185]]},
    ]);
    const stairs = indexTerrainFeatures([{shape: "line", width: 7, edge: 3,
      points: [[450, -323], [518, -349], [603, -331], [657, -378], [723, -362], [784, -408], [875, -390], [939, -457], [1041, -433]]}]);
    function joint(u, v, du, dv) {
      const row = Math.floor(v / dv);
      const x = u + (row % 2) * du / 2 + Math.sin(row * 1.83);
      return v - row * dv < 4 || x - Math.floor(x / du) * du < 3.5;
    }
    function hill(u, v) {
      const d = -v;
      const shoulder = 272 + 40 * Math.sin((u + 25) * .008) + 20 * Math.sin(u * .019)
        + 28 * ease(-130, 200, u) - 30 * ease(510, 800, u);
      const reach = Math.max(0, d - shoulder);
      const fold = noise(u / 91 + 4, d / 79) * 2 - 1;
      const fine = noise(u / 31, d / 28 + 3);
      const ramp = ease(0, 142, reach);
      const hillHeight = (14 * ease(0, 44, reach) + 21 * ease(44, 94, reach)
        + 24 * ease(94, 152, reach) + 21 * ease(152, 209, reach)
        + 14 * ease(209, 280, reach) + 17 * fold * ramp + 6 * (fine - .5) * ramp);
      return {z: Math.round(clamp(hillHeight, 0, 100) / 4) * 4, reach, fine};
    }
    function sample(u, v) {
      const coast = shore(u) - v;
      const pier = u > 510 && u < 540 && v > shore(u) - 8 && v < shore(u) + 64;
      const landing = Math.abs(u - 165) < 25 || Math.abs(u - 692) < 30;
      if (pier) return {z: coast > 3 ? -4 : -8, material: u < 514 || u > 536 ? "coping" : "landing"};
      if (coast < 0) {
        const streak = Math.cos(v * .31 + Math.sin(u * .018)) > .86 && noise(u / 26, v / 15) > .51;
        return {z: waterLevel, material: coast > -27 ? "shallows" : streak ? "wave" : "sea"};
      }
      if (coast < 40) {
        if (landing && coast < 40) return {z: coast < 8 ? -20 : coast < 16 ? -16 : coast < 24 ? -12 : coast < 32 ? -8 : -4,
          material: Math.floor(coast) % 8 < 4 ? "coping" : "landing"};
        return {z: 0, material: coast < 7 ? "coping" : joint(u, v, 25, 15) ? "quayJoint" : "quay"};
      }
      const quayRoad = coast > 47 && coast < 69;
      if (v > 196) {
        if (quayRoad) return {z: 0, material: coast < 51 || coast > 65 ? "curb" : "road"};
        const garden = (Math.hypot((u - 30) / 83, (v - 268) / 43) < 1 ||
          Math.hypot((u - 415) / 70, (v - 277) / 33) < 1 ||
          Math.hypot((u - 777) / 71, (v - 310) / 43) < 1 ||
          Math.hypot((u - 1100) / 75, (v - 325) / 48) < 1) && coast > 39;
        if (garden) return {z: 0, material: noise(u / 18, v / 19) > .52 ? "grass" : "soil"};
        return {z: 0, material: joint(u, v, 25, 16) ? "quayJoint" : "quay"};
      }
      const interior = u < 60 && Math.abs(v - 27) < 119;
      const branch = streets(u, v).some(path => path.weight(u, v) > .22);
      if (v >= -196 && !wall(u, v).some(path => path.weight(u, v) > .05)) {
        const forecourt = u < 310 && Math.abs(v) < 104 - Math.max(0, u - 85) * .12;
        const longSquare = Math.abs(v - 18 * Math.sin(u * .006)) < 110 + 16 * Math.cos(u * .009);
        const border = Math.abs(Math.abs(v - 18 * Math.sin(u * .006)) - (110 + 16 * Math.cos(u * .009))) < 8;
        if (border && !interior) return {z: 0, material: "curb"};
        if (interior || forecourt || longSquare) return {z: 0, material: joint(u, v, 36, 24) ? "squareJoint" : "square"};
        return {z: 0, material: branch ? "alley" : joint(u, v, 24, 16) ? "plazaJoint" : "plaza"};
      }
      const {z, reach, fine} = hill(u, v);
      const wallWeight = wall(u, v)[0]?.weight(u, v) ?? 0;
      const bastionSide = Math.min(Math.max(Math.abs(u - 650), Math.abs(v + 396)),
        Math.max(Math.abs(u - 875), Math.abs(v + 408)));
      if (bastionSide < 15) return {z: z + 32, material: bastionSide < 10 ? "curtain" : "curtainCap"};
      if (wallWeight > .08) return {z: z + 20 + 5 * wallWeight, material: wallWeight > .67 ? "curtainCap" : "curtain"};
      const stairWeight = stairs(u, v)[0]?.weight(u, v) ?? 0;
      if (stairWeight > .1) return {z, material: "stairs"};
      const courtY = -v;
      const lowerTown = courtY < 282 + 36 * ease(320, 440, u) + 16 * ease(710, 800, u) &&
        courtY > 198 && u > 85 && u < 980;
      if (lowerTown && reach < 59) return {z: 0, material: joint(u, v, 24, 16) ? "alleyJoint" : "alley"};
      if (reach < 10 || branch && reach < 40) return {z, material: joint(u, v, 25, 15) ? "alleyJoint" : "alley"};
      if (reach < 49 && fine > .72) return {z, material: "soil"};
      const strata = Math.sin((reach + 8 * Math.sin(u * .054)) * .176);
      const crevice = noise(u / 24, v / 28 + 7);
      const woody = noise(u / 45 + 4, v / 36);
      if (strata < -.63) return {z, material: woody > .56 ? "scrub" : "rockFace"};
      if (strata > .72) return {z, material: "shelf"};
      return {z, material: woody > .61 ? "grass" : woody > .53 ? "scrub" : crevice > .69 ? "fissure" : "limestone"};
    }

    const shades = [.78, .88, .95, 1, 1.08, 1.17, 1.25];
    const terrain = {
      base: "land", color: colors.plaza, floorColor: colors.square, colors, walkableMaterials, sample, shore, wallPath,
      isWater(u, v) { return wet.has(sample(u, v).material); },
      elevation(u, v) { return Math.round(sample(u, v).z / cell) * cell; },
      features: [{shape: "area", material: "plaza", level: 0,
        points: [[54, -196], [951, -196], [951, 196], [54, 196]].map(([u, v]) => [-(u - 500) * sin - v * cos, (u - 500) * cos - v * sin])}],
      build(renderer, camera) {
        const half = 486, width = 2 * half + 1, area = width * width, origin = 8;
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
        const masonry = new Set(["curtain", "curtainCap", "coping", "landing", "quay", "quayJoint", "stairs"]);
        for (let row = 0; row < width; row++) for (let col = 0; col < width; col++) {
          const i = row * width + col, u = 500 + (row - half) * cell, v = (half - col) * cell;
          const {z, material} = sample(u, v);
          raw[i] = z;
          heights[i] = origin + Math.round(z / cell);
          highest = Math.max(highest, heights[i]);
          tops[i] = palette[material];
        }
        for (let row = 0; row < width; row++) for (let col = 0; col < width; col++) {
          const i = row * width + col, z = raw[i], name = names[tops[i]];
          const du = ((row + 1 < width ? raw[i + width] : z) - (row ? raw[i - width] : z)) / (2 * cell);
          const dv = ((col ? raw[i - 1] : z) - (col + 1 < width ? raw[i + 1] : z)) / (2 * cell);
          const light = wet.has(name) ? 0 : clamp(Math.round((du * .68 - dv * .42) * 2.1), -2, 2);
          tops[i] += 3 + light;
          const face = wet.has(name) ? "rockFace" : name === "coping" || name === "quay" || name === "landing" ? "quayFace" : masonry.has(name) ? "curtain" :
            name === "scrub" || name === "soil" || name === "grass" ? "rockFace" : walkableMaterials.has(name) ? "curtain" : "rockFace";
          faces[i] = palette[face] + 2 + Math.round(light / 2);
        }
        const surface = {...renderer, drawStack(canvas, volume, angle, options) {
          return renderer.drawStack(canvas, volume, angle, {...options, surface: true});
        }};
        const baked = bakeFieldTerrain(surface, camera, grid, origin, heights, tops, highest, (row, col, i, z) =>
          faces[i] - Number(masonry.has(names[tops[i]]) && (z + (row >> 3) + (col >> 4)) % 3 === 0));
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

  function kotorAssets(terrain) {
    const colors = {
      stone: ["#827b69", "#aea28c", "#c7baa0"],
      ashlar: ["#9a907d", "#c0b59f", "#d9cdb3"],
      stucco: ["#b1a590", "#d9c7aa", "#f0e0c5"],
      ochre: ["#a49372", "#c5ae86", "#ddc5a1"],
      trim: ["#a5a08f", "#d2c9b7", "#e9dec5"],
      dark: ["#393b35", "#514b41", "#6a6052"],
      shutter: ["#394f45", "#556f5d", "#6e8975"],
      tile: ["#8b4939", "#b36c4f", "#c88362"],
      redTile: ["#773e31", "#a25443", "#bf7058"],
      roofEdge: ["#704638", "#8e5645", "#aa765a"],
      timber: ["#5f4937", "#84644c", "#a18866"],
      metal: ["#454b45", "#646c5c", "#878d7b"],
      dial: ["#42443f", "#5a5d56", "#73756a"],
      trunk: ["#534b39", "#72694b", "#948765"],
      olive: ["#465a42", "#708261", "#93a07a"],
      cypress: ["#304a3b", "#46654b", "#68815e"],
      scrub: ["#52623b", "#77834f", "#929d67"],
      sail: ["#d6ccb9", "#ede1c7", "#fff3db"],
      hullBlue: ["#385b73", "#567d91", "#7197a7"],
      hullRed: ["#82463f", "#a75e4c", "#c37b60"],
      glass: ["#304550", "#52717b", "#71919a"],
    };
    const assets = [], props = [];
    function asset(label, m, radius, height, lattice = false) {
      assets.push({label, parts: m.parts, colors, lattice, bounds: {radius, height}});
    }
    function place(label, points) {
      props.push({label, at: points.map(([u, v, size = 1, angle = heading, z = terrain.elevation(u, v)]) => [u, v, size, angle, z])});
    }
    function house(label, width, depth, height, floors, roof, walls, style) {
      const m = createModel(1.22), {box, rod} = m;
      box(-depth, depth, -width, width, 0, height, walls);
      for (let course = 1; course < height; course += 5.5) {
        for (let x = -width + (Math.round(course / 5.5) % 2) * 5; x < width - 2; x += 12) {
          box(depth - .6, depth + .6, x, Math.min(width, x + 10), course, course + 3, "ashlar");
        }
      }
      box(-depth - 1, depth + 1, -width - 1, width + 1, height - 2, height + .7, "trim");
      const cols = width > 23 ? [-width * .64, 0, width * .64] : [-width * .48, width * .48];
      for (let floor = 1; floor < floors; floor++) {
        const z = floor * height / floors + 2;
        for (const x of cols) {
          const w = style === 1 ? 2.8 : 3.6;
          box(depth - .5, depth + 1, x - w, x + w, z, z + 9, "dark");
          box(depth + .3, depth + 1.6, x - w - 2, x - w + .5, z, z + 9, "shutter");
          box(depth + .3, depth + 1.6, x + w - .5, x + w + 2, z, z + 9, "shutter");
          box(depth + .8, depth + 1.7, x - w - 1, x + w + 1, z - .7, z + 1, "trim");
        }
        for (const side of [-1, 1]) for (const y of [-depth * .45, depth * .49]) {
          box(y - 2.4, y + 2.4, side * width - .6, side * width + .6, z, z + 8, "dark");
        }
      }
      for (const x of cols) {
        const w = style === 2 ? 5.7 : 4.4;
        box(depth -.8, depth + 1, x - w, x + w, 1, 10, "dark");
        if (style !== 0) {
          for (let i = -w; i < w; i += 2) {
            const top = 9 + 4 * Math.sqrt(Math.max(0, 1 - (i / w) ** 2));
            box(depth - .8, depth + 1, x + i, x + i + 2, 9, top, "dark");
          }
        }
      }
      if (style === 2) {
        box(depth, depth + 5, -width + 2, width - 2, 9, 10.5, "roofEdge");
        box(depth - .5, depth + 4.5, -width + 2, width - 2, 10.5, 11.8, "tile");
      }
      if (style === 3) {
        box(-depth - 2, depth + 2, -width - 2, width + 2, height, height + 3, "roofEdge");
        box(-depth - 1, depth + 1, -width - 1, width + 1, height + 3, height + 5, "trim");
        for (const side of [-1, 1]) box(-depth, depth, side * width - 1, side * width + 1, height + 4, height + 7, "ashlar");
      }
      for (let step = 0; step < (style === 3 ? 0 : 6); step++) {
        const end = depth + 2 - step * (depth / 6);
        const side = width + 2 - (roof === "redTile" ? step * 2.2 : 0);
        box(-end, end, -side, side, height + step * 2.1, height + (step + 1) * 2.1, roof);
        if (step % 2 === 0) for (let x = -side + 4; x < side - 2; x += 7) {
          rod([-end, x, height + (step + 1) * 2.1], [end, x, height + (step + 1) * 2.1], .55, "roofEdge");
        }
      }
      if (style === 1) box(-depth * .4, -depth * .4 + 5, width * .48, width * .48 + 5, height + 8, height + 17, "ashlar");
      asset(label, m, Math.ceil(Math.hypot(depth, width) / 1.22 + 3), Math.ceil((height + 18) / 1.22));
    }

    house("merchants-house", 23, 17, 37, 3, "tile", "stone", 0);
    house("shuttered-townhouse", 19, 18, 45, 4, "redTile", "ashlar", 1);
    house("old-arsenal-front", 32, 19, 31, 2, "redTile", "ashlar", 2);
    house("harbor-shop", 23, 16, 26, 2, "tile", "ochre", 2);
    house("narrow-lane-house", 14, 17, 34, 3, "redTile", "stucco", 1);
    house("terraced-house", 18, 16, 31, 3, "tile", "ashlar", 3);
    house("harbor-warehouse", 33, 18, 23, 2, "redTile", "stone", 0);
    // Clock Tower of the Square of Arms: two dial faces and the open upper gallery.
    {
      const m = createModel(1.12), {box, rod} = m;
      box(-13.5, 13.5, -13.5, 13.5, 0, 46, "stone");
      for (let row = 0; row < 7; row++) for (let x = -11 + (row % 2) * 4; x < 12; x += 8) {
        box(12.5, 14, x, Math.min(13, x + 6), row * 6 + 2, row * 6 + 6, "ashlar");
        box(x, Math.min(13, x + 6), 12.5, 14, row * 6 + 2, row * 6 + 6, "ashlar");
      }
      box(12.8, 14.8, -4, 4, 0, 13.5, "dark");
      box(-3, 3, 12.8, 14.8, 1, 11, "dark");
      for (const z of [23, 43, 46]) box(-15, 15, -15, 15, z, z + 2, "trim");
      for (let x = -10; x <= 10; x += 2) {
        const r = Math.sqrt(10.5 ** 2 - x ** 2);
        box(13, 17, x - 1, x + 1, 34 - r, 34 + r, "trim");
        box(x - 1, x + 1, 13, 17, 34 - r, 34 + r, "trim");
      }
      for (let x = -8; x <= 8; x += 2) {
        const r = Math.sqrt(8.6 ** 2 - x ** 2);
        box(16, 18.9, x - 1, x + 1, 34 - r, 34 + r, "dial");
        box(x - 1, x + 1, 16, 18.9, 34 - r, 34 + r, "dial");
      }
      rod([19, 0, 34], [19, -4, 37], 1.2, "sail");
      rod([19, 0, 34], [19, 0, 40], 1.2, "sail");
      rod([0, 19, 34], [-4, 19, 37], 1.2, "sail");
      rod([0, 19, 34], [0, 19, 40], 1.2, "sail");
      box(-13, -10, -9, 9, 47, 58, "dark");
      box(-9, 9, -13, -10, 47, 58, "dark");
      for (const u of [-11.5, 11.5]) for (const v of [-11.5, 11.5]) {
        box(u - 2.1, u + 2.1, v - 2.1, v + 2.1, 47, 58, "ashlar");
      }
      box(-15.5, 15.5, -15.5, 15.5, 57, 59, "trim");
      m.taper(0, 0, 59, 7, 15, 3.2, 1, "redTile");
      asset("clock-tower", m, 22, 62, true);
    }
    {
      const m = createModel(1), {box, taper} = m;
      box(-8, 8, -8, 8, 0, 2.5, "ashlar");
      box(-5, 5, -5, 5, 2.5, 7, "trim");
      taper(0, 0, 7, 9, 5, .8, 1, "ashlar");
      asset("stone-pyramid", m, 12, 18, true);
    }
    {
      const m = createModel(1.15), {oval, rod} = m;
      rod([0, 0, 0], [0, 1, 14], 2.7, "trunk");
      for (const [u, v, z] of [[-6, -5, 19], [8, 1, 17], [1, 8, 21], [0, -8, 20]]) {
        rod([0, 1, 8], [u, v, z], 1.8, "trunk");
        oval(u, v, z, 10, 8, 6.3, "olive");
      }
      oval(1, 0, 24, 10, 9, 5.5, "olive");
      asset("olive", m, 18, 28);
    }
    {
      const m = createModel(1.1), {rod, oval} = m;
      rod([0, 0, 0], [0, 0, 16], 1.85, "trunk");
      oval(0, 0, 17, 6.7, 6.7, 14.5, "cypress");
      oval(0, 0, 27, 4.7, 4.7, 12, "cypress");
      asset("cypress", m, 9, 38);
    }
    {
      const m = createModel(1), {oval} = m;
      oval(-5, 0, 3.5, 6.5, 5, 4, "scrub");
      oval(2, 3, 6, 7.5, 6, 5.2, "olive");
      oval(6, -2, 3.5, 5.5, 4.5, 3.7, "scrub");
      asset("scrub", m, 13, 13);
    }
    {
      const m = createModel(1), {taper, oval} = m;
      taper(0, 0, 0, 4, 3.1, 2.2, 1, "stone");
      oval(0, 0, 4.5, 3.4, 3.4, 1.7, "metal");
      asset("mooring-post", m, 6, 8, true);
    }
    {
      const m = createModel(1), {box, rod} = m;
      box(-3, 3, -3, 3, 0, 3, "stone");
      rod([0, 0, 3], [0, 0, 18], 1.1, "metal");
      box(-2.5, 2.5, -2.5, 2.5, 17, 22, "sail");
      box(-3, 3, -3, 3, 22, 23, "metal");
      asset("quay-lamp", m, 5, 25);
    }
    // Bow and stern sit on the waterline. Boats carry low cabin or open deck and furled mast.
    function boat(label, length, beam, material, cabin, mast) {
      const m = createModel(1.15), {box, rod} = m;
      for (let i = 0; i < 8; i++) {
        const a = -length / 2 + i * length / 8, b = a + length / 8 + .4;
        const x = (a + b) / length;
        const half = beam * .5 * Math.sqrt(Math.max(.17, 1 - x * x));
        box(a, b, -half, half, 0, 4.6, material);
        box(a + .1, b, -half, half, 4.4, 6, "sail");
        if (i > 0 && i < 7) box(a, b, -half + 1.5, half - 1.5, 5.4, 6.8, "timber");
      }
      if (cabin) {
        box(-length * .23, length * .11, -beam * .34, beam * .34, 6.4, 12.5, "sail");
        box(length * .10, length * .12, -beam * .25, beam * .25, 8, 11.7, "glass");
        box(-length * .19, length * .04, beam * .33, beam * .35, 8, 11.5, "glass");
      } else {
        for (const u of [-length * .14, length * .17]) box(u - 2, u + 2, -beam * .34, beam * .34, 6.2, 8.1, "sail");
      }
      if (mast) {
        rod([2, 0, 7], [2, 0, 30], 1, "timber");
        rod([2, 0, 11], [-length * .23, 0, 11], .85, "sail");
      }
      asset(label, m, Math.ceil(length / 2 / 1.15 + 3), mast ? 30 : 15, true);
    }
    boat("blue-cabin-boat", 62, 19, "hullBlue", true, false);
    boat("white-yacht", 70, 20, "sail", true, true);
    boat("red-rowboat", 40, 15, "hullRed", false, false);

    // Trg od Oruzja and the inward lanes; shop fronts follow the bends of the paved streets.
    place("clock-tower", [[-50, 91, 1.35, 309]]);
    place("stone-pyramid", [[-26, 54, 1.0]]);
    place("old-arsenal-front", [[-108, -50, 1.12, 298], [318, -234, 1.05, 35], [758, -235, 1.25, 25]]);
    place("merchants-house", [[-144, 66, 1.17, 43], [-130, 107, 1.07, 43],
      [151, -243, 1.16, 35], [378, -241, 1.12, 38], [505, -283, 1.09, 31], [688, -233, 1.14, 31],
      [875, -259, 1.16, 16], [951, -239, 1.01, 14]]);
    place("shuttered-townhouse", [[-151, -12, 1.16, 297], [-73, -96, 1.1, 310],
      [196, -250, 1.15, 35], [420, -241, 1.12, 38], [554, -232, 1.15, 36], [810, -243, 1.1, 25]]);
    place("narrow-lane-house", [[-95, -163, 1.04, 306], [109, -233, 1.04, 35], [347, -281, 1.09, 35],
      [460, -286, 1.12, 35], [646, -238, 1.02, 30], [921, -257, 1.1, 16]]);
    place("terraced-house", [[-153, 143, 1.12, 43], [237, -261, 1.14, 35], [382, -288, 1.06, 35],
      [516, -232, 1.07, 33], [726, -291, 1.09, 22], [848, -246, 1.05, 25]]);
    // Lower retail front follows the harbor street away from the city gate.
    place("harbor-shop", [[867, 334, 1.04, 38], [950, 338, .98, 34], [1060, 369, 1.1, 32]]);
    place("harbor-warehouse", [[905, 357, 1.06, 38], [1002, 356, 1.07, 32]]);
    place("terraced-house", [[958, 298, .98, 36], [1000, 307, .95, 36]]);
    const coastAt = (u, setback) => terrain.shore(u) - setback;
    place("mooring-post", [10, 75, 120, 205, 262, 318, 402, 475, 568, 633, 751, 822, 931, 1015].map(u => [u, coastAt(u, 6), .95]));
    place("mooring-post", [[514, coastAt(525, -56), .87, heading, -8], [536, coastAt(525, -41), .87, heading, -8]]);
    place("quay-lamp", [32, 100, 240, 340, 460, 590, 796, 885, 984].map(u => [u, coastAt(u, 29), .95]));
    place("olive", [[-20, 286, 1.15], [25, 285, 1.1], [71, 282, 1.08], [427, 307, 1.02],
      [748, 322, 1.04], [797, 331, .96], [1095, 339, 1.19], [1145, 332, 1.06]]);
    place("cypress", [[-13, 309, .98], [46, 310, .95], [411, 319, .95],
      [786, 342, 1.11], [1064, 388, .96], [1135, 362, 1.08]]);
    place("scrub", [[9, 265, 1.12], [80, 263, .94], [366, 294, .95], [438, 291, 1],
      [759, 317, 1.12], [820, 319, .96], [1103, 318, 1.2], [1134, 320, 1.14]]);
    place("blue-cabin-boat", [[107, 394, 1.16, 305, waterLevel], [644, 388, 1.13, 309, waterLevel]]);
    place("white-yacht", [[355, 396, 1.08, 316, waterLevel], [801, 473, 1.05, 317, waterLevel]]);
    place("red-rowboat", [[254, 359, 1, 313, waterLevel], [574, 412, .95, 307, waterLevel]]);
    // The bow lines meet the corresponding stone mooring posts on the quay or the short pier.
    for (const [label, boatU, boatV, postU, postV, postZ] of [
      ["blue-west-line", 108, 388, 120, coastAt(120, 6), 0],
      ["red-west-line", 251, 354, 262, coastAt(262, 6), 0],
      ["white-west-line", 356, 388, 318, coastAt(318, 6), 0],
      ["red-pier-line", 564, 407, 536, coastAt(525, -41), -8],
      ["blue-east-line", 646, 381, 633, coastAt(633, 6), 0],
      ["white-east-line", 805, 465, 822, coastAt(822, 6), 0],
    ]) {
      const u = (boatU + postU) / 2, v = (boatV + postV) / 2;
      const m = createModel();
      m.rod([boatU - u, boatV - v, 5], [postU - u, postV - v, postZ - waterLevel + 4], 1, "timber");
      asset(label, m, Math.ceil(Math.hypot(boatU - postU, boatV - postV) / 2 + 2), 32, true);
      assets.at(-1).surface = true;
      place(label, [[u, v, 1, heading, waterLevel]]);
    }
    // Cypress and olive pockets follow the rock gullies and leave the rampart cap exposed.
    function rockPlants(label, points) {
      const radius = label === "scrub" ? 11 : 4;
      const offsets = [[0, 0], [0, -16], [0, 16], [13, -12], [-13, -12], [15, 10], [-15, 10],
        [0, -30], [20, -24], [-20, -24], [0, 30]];
      const positions = [];
      for (const [u, v, size] of points) for (const [du, dv] of offsets) {
        const x = u + du, y = v + dv, z = terrain.elevation(x, y);
        const footing = [[0, 0], [radius, 0], [-radius, 0], [0, radius], [0, -radius]];
        if (!footing.every(([a, b]) => {
          const ground = terrain.sample(x + a, y + b);
          return !ground.material.startsWith("curtain") && ground.material !== "stairs" &&
            Math.abs(terrain.elevation(x + a, y + b) - z) <= 4;
        })) continue;
        positions.push([x, y, size]);
        break;
      }
      place(label, positions);
    }
    rockPlants("cypress", [[271, -388, .94], [356, -397, 1.03], [453, -390, .92], [566, -422, .95],
      [617, -349, .96], [713, -383, .95], [817, -406, 1.1], [942, -413, 1.07], [1032, -379, .94]]);
    rockPlants("olive", [[302, -411, .98], [429, -413, .93], [582, -459, .98], [676, -382, 1.02],
      [754, -376, 1.04], [886, -407, .99], [976, -401, .98], [1092, -412, 1.1]]);
    rockPlants("scrub", [[241, -366, .93], [287, -378, .97], [326, -399, 1.07], [368, -380, .95], [417, -400, .96],
      [472, -414, .91], [499, -430, 1.1], [546, -441, .96], [603, -430, .95], [642, -370, 1.04],
      [690, -390, .97], [723, -458, 1.02], [791, -390, 1.16], [832, -382, .94], [858, -411, 1.1],
      [902, -418, 1.12], [957, -378, .91], [1013, -410, .99], [1062, -362, 1.06]]);
    return {assets, props};
  }

  function kotorFrames(renderer, fallback, assets) {
    const slots = ["iv", "ash", "ink", "red", "sun", "apr", "tea", "pink", "sea", "sky", "ice", "lil", "plum",
      "moss", "lime", "wood", "clay", "slate", "deep", "steel", "foam", "gold", "gum", "berry", "tan"];
    const palettes = new Map();
    function paint(parts, colors) {
      if (!palettes.has(colors)) {
        const entries = Object.entries(colors);
        if (entries.length > slots.length) throw new RangeError("コトルの色数が上限を超えました");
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
      const unit = item.lattice ? 1.15 : 1.45;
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
    const frac = x => x - Math.floor(x);
    return (ctx, view, seconds) => {
      if (seconds === null) return;
      const mask = ground.waterMask(ctx, view);
      const {width, height, scale, middle} = view;
      ctx.save();
      ctx.fillStyle = "#b1ded8";
      for (let i = 0; i < 135; i++) {
        const u = -250 + 1570 * frac(i * .618 - seconds * .027);
        const v = terrain.shore(u) + 9 + 236 * frac(i * .371);
        for (let k = 0; k < 5; k++) {
          const x = Math.round(width / 2 + (-(u + k * 2.4 - 500) * sin - v * cos) * scale);
          const y = Math.round(middle + (((u + k * 2.4 - 500) * cos - v * sin) * camera.pitch - waterLevel) * scale);
          if (x < 0 || x >= width || y < 0 || y >= height || !mask[y * width + x]) continue;
          ctx.globalAlpha = .40 * Math.sin(Math.PI * (k + .5) / 5);
          ctx.fillRect(x, y, 1, 1);
        }
      }
      ctx.restore();
    };
  }

  const fort = seaGate(), terrain = kotorTerrain();
  registerRegionalField({
    country: "eu", id: 39, key: "montenegro", place: "モンテネグロ",
    name: "コトル旧市街と海の門",
    site: "コトル湾・旧市街西側の海の門と武器広場、港の岸壁から聖ヨハネ要塞への城壁",
    landmark: "海の門（旧市街の西門）",
    description: "コトル湾の港から石畳の広場を渡ると、厚い石壁に開いた海の門が現れる。門の内側の武器広場には時計塔が立ち、赤茶色の瓦屋根と石造の家々の間に細い路地が伸びる。岸壁の石段には小舟が寄り、山側では石灰岩の岩棚を折れながら城壁が聖ヨハネ要塞へ登る。戦場では武器広場と路地を広げ、海と山壁までの距離や高低差を縮約している。",
    sources: [
      ["コトル市・旧市街の文化歴史的建造物", "https://www.kotor.me/opstinakotor/kulturno-istorijski-spomenici/"],
      ["コトル市・地理と街路の案内", "https://www.kotor.me/files/documents/1597742320-Priru%C4%8Dnik.pdf#page=28"],
      ["コトル港・市門、城壁、武器広場の案内", "https://www.portofkotor.com/files/documents/1720079729-brosura%20o%20kotoru%20ENG%20web%20%281%29.pdf#page=7"],
      ["コトル港・武器広場と時計塔の案内", "https://www.portofkotor.com/files/documents/1720079729-brosura%20o%20kotoru%20ENG%20web%20%281%29.pdf#page=10"],
      ["世界遺産保全報告書・海の門外観写真", "https://whc.unesco.org/document/127224#page=19"],
      ["モンテネグロ観光局・旧市街", "https://www.montenegro.travel/en/unique-montenegro/cities-of-montenegro/old-towns-of-montenegro"],
      ["UNESCO・コトルの自然及び文化歴史地域", "https://whc.unesco.org/en/list/125"],
    ],
    terrain, fort: fort.parts, fortScale: fort.unit,
    build(art, {renderer, model, sceneryFrame}) {
      const {camera} = art, ground = terrain.build(renderer, camera);
      const {assets, props} = kotorAssets(terrain);
      const {frame, paint, models} = kotorFrames(renderer, sceneryFrame, assets);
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
