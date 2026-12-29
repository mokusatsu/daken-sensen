"use strict";

(() => {

  const trogirHeading = 309;
  const trogirSill = 76;

  function trogirModel(unit, originU, originV) {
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

  function trogirKamerlengo() {
    // Kamerlengo Fortress East Gatehouse & Curtain Wall at u <= 76, East Gate open at v=-20..+20, z=0..25
    const u = -8, v = 0, unit = 1.65;
    const {parts, box, taper, rod} = trogirModel(unit, u, v);
    const colors = {
      stoneWall: ["#8e8471", "#b1a691", "#cbbfa7"],
      stoneLight: ["#a79b83", "#c9bea5", "#e4d8bc"],
      stoneShade: ["#766e5e", "#978b76", "#b1a48c"],
      inner: ["#2f2924", "#463d35", "#605449"],
      lionGold: ["#b38d2e", "#d7ae44", "#f0cb66"],
    };

    function courses(ua, ub, va, vb, height) {
      for (let row = 0; row * 5.5 < height - 3; row++) {
        const z = row * 5.5 + .8;
        for (let x = va + (row % 2) * 6; x < vb - 2; x += 12) {
          const stone = Math.sin(x * .38 + row * 2.24) > .1 ? "stoneLight" : "stoneWall";
          box(ub - 1.2, ub + .8, x, Math.min(vb, x + 10.2), z, z + 4, stone);
        }
        for (const edge of [va, vb]) for (let x = ua + (row % 2) * 6; x < ub - 2; x += 12) {
          const stone = Math.sin(x * .32 + row * 3.7) > 0 ? "stoneLight" : "stoneWall";
          box(x, Math.min(ub, x + 10.2), edge - .8, edge + .8, z, z + 4, stone);
        }
      }
    }
    function roundTower(cx, cy, radius, height) {
      taper(cx, cy, 0, height, radius, radius - 1, 1, "stoneWall");
      taper(cx, cy, 0, 3, radius + 1, radius + .6, 1, "stoneShade");
      const blocks = Math.round(radius * 2 * Math.PI / 14);
      for (let row = 1; row * 5.4 < height - 2; row++) {
        const z = row * 5.4, r = radius - z / height;
        for (let i = 0; i < blocks; i++) {
          const a = (i + row % 2 * .5) * 2 * Math.PI / blocks;
          const b = a + .81 * 2 * Math.PI / blocks;
          rod([cx + Math.cos(a) * r, cy + Math.sin(a) * r, z],
            [cx + Math.cos(b) * r, cy + Math.sin(b) * r, z], 1.7,
            Math.sin(i * 2.6 + row * 1.7) > .2 ? "stoneLight" : "stoneWall");
        }
      }
      for (const z of [17, height - 14]) {
        box(cx - 2.4, cx + 2.4, cy + radius - 1.4, cy + radius + 1.8, z, z + 8, "inner");
        box(cx + radius - 1.4, cx + radius + 1.8, cy - 2.4, cy + 2.4, z, z + 8, "inner");
      }
      taper(cx, cy, height, 3.5, radius + 2.5, radius + 2.5, 1, "stoneShade");
      taper(cx, cy, height + 3, 2.8, radius + 3.2, radius + 3.2, 1, "stoneLight");
      for (let i = 0; i < 10; i++) {
        const a = i * Math.PI / 5, x = cx + radius * Math.cos(a), y = cy + radius * Math.sin(a);
        box(x - 3.7, x + 3.7, y - 3.7, y + 3.7, height + 4, height + 8, "stoneLight");
      }
    }

    // 1. Inner courtyard walls & smaller NW keep corner tower (-v side)
    box(-45, 16, -60, 60, 0, 32, "inner");
    box(-115, -68, -110, -45, 0, 44, "stoneShade");
    courses(-115, -68, -110, -45, 43);
    box(-116, -67, -111, -44, 42, 47, "stoneLight");
    for (const x of [-110, -91, -72]) box(x - 3.8, x + 3.8, -47, -40, 46, 51, "stoneLight");
    for (const z of [12, 28]) box(-69, -66, -81, -76, z, z + 8, "inner");

    // 海側に立つ多角形の主塔。胴の上で石の持ち送りがせり出し、胸壁を支える。
    function keepCourse(radius, z, top, stone) {
      const cut = radius * (2 - Math.SQRT2);
      for (let y = -radius; y < radius; y += unit) {
        const half = radius - Math.max(0, Math.abs(y) - radius + cut);
        box(-26+y-unit*.54, -26+y+unit*.54, 98-half, 98+half, z, top, stone);
      }
    }
    keepCourse(40, 0, 8, "stoneShade");
    keepCourse(37, 7, 94, "stoneWall");
    for (const z of [21,51,78]) {
      box(9, 13, 96, 100, z, z+9, "inner");
      box(-28, -24, 133, 137, z+3, z+12, "inner");
      box(-65, -61, 96, 100, z, z+8, "inner");
      box(-28, -24, 59, 63, z+1, z+9, "inner");
    }
    for (let side = 0; side < 8; side++) {
      const a = side * Math.PI / 4, c = Math.cos(a), s = Math.sin(a);
      for (const t of [-11, 0, 11]) {
        const x = -26+37*c-t*s, y = 98+37*s+t*c;
        rod([x,y,84], [x+5*c,y+5*s,97], 2.8, "stoneLight");
        box(x-2.8,x+2.8,y-2.8,y+2.8,102,108,"stoneLight");
      }
    }
    keepCourse(42, 95, 98, "stoneShade");
    keepCourse(42, 98, 103, "stoneLight");
    keepCourse(34, 102, 103, "stoneShade");

    // 城壁を主塔の基部と北西の角塔に接続する。
    box(-90, -30, -66, -52, 0, 32, "stoneWall");
    box(-90, -74, -54, 97, 0, 30, "stoneWall");
    box(-91, -73, -53, 97, 29, 32, "stoneLight");
    box(-87, -31, 82, 97, 0, 31, "stoneWall");
    box(-74, 24, -108, -94, 0, 33, "stoneWall");
    for (const [va, vb, cv] of [[-138,-62,-137],[62,138,137]]) {
      box(10, 68, va, vb, 0, 38, "stoneWall");
      courses(10, 68, va, vb, 36);
      box(9, 69, va, vb, 0, 4.3, "stoneShade");
      box(9, 69, va, vb, 33, 36.5, "stoneShade");
      box(9, 69, va, vb, 36, 40, "stoneLight");
      for (let bv = va + 8; bv <= vb - 12; bv += 22) {
        box(58, 68, bv, bv + 11, 40, 46, "stoneLight");
        box(66, 69, bv, bv + 11, 39.8, 42, "stoneShade");
        box(67, 70, bv + 4, bv + 7.5, 18, 27, "inner");
      }
      roundTower(38, cv, 25, 48);
    }

    // 4. Central East Gatehouse Towers (Open Gate at v=-20..+20, z=0..25)
    for (const [va, vb] of [[-62, -21], [21, 62]]) {
      box(16, 76, va, vb, 0, 48, "stoneWall");
      courses(16, 75, va, vb, 46);
      box(15, 76, va, vb, 0, 5, "stoneShade");
      box(15, 76.8, va - 1, vb + 1, 46, 51, "stoneLight");
      for (let bv = va + 5; bv <= vb - 10; bv += 15) {
        box(66, 76, bv, bv + 8, 51, 56, "stoneLight");
      }
      const mid = (va + vb) / 2;
      box(74, 77.2, mid - 3, mid + 3, 27, 40, "inner");
    }
    box(20, 75, -24, 24, 25, 50, "stoneWall");
    for (let x = -20; x < 20; x += 3) {
      const end = Math.min(x + 3.1, 20), mid = (x + end) / 2;
      const innerTop = 25 + 9 * Math.sqrt(1 - (mid / 20) ** 2);
      box(74.4, 76.3, x, end, 25, innerTop, "inner");
      box(74.5, 76.6, x, end, innerTop, innerTop + 3.5, "stoneLight");
    }
    for (const center of [-23, 23]) for (let z = 0; z < 25; z += 5.5) {
      box(73.4, 76.8, center - 2.5, center + 2.5, z, z + 4.3, "stoneLight");
    }
    box(19, 76, -24, 24, 48, 52, "stoneLight");
    box(74.2, 76.2, -9, 9, 34, 43, "lionGold"); // Venetian winged lion stone relief above East Gate

    // 東門を広場の端に合わせたまま、海側の塔と北西の胸壁を収める。
    const keepScale = .9;
    return {parts, colors, unit: unit * keepScale, u: trogirSill + (u - trogirSill) * keepScale,
      v, sill: trogirSill, bounds: {radius: 102, height: 69}};
  }

  function trogirTerrain() {
    const cell = 3.5;
    const {clamp, hash, noise} = createFieldTerrainGrid();
    const yaw = trogirHeading * Math.PI / 180;
    const sin = Math.sin(yaw), cos = Math.cos(yaw);
    const waterLevel = -8;

    const colors = {
      channelWater: "#46869a",
      quayWall: "#817665",
      quayCoping: "#bbb09a",
      rivaStone: "#dcd9cd",
      rivaGutter: "#9f927b",
      landing: "#c4b7a0",
      landingTread: "#9f9078",
      plazaStone: "#cbbba0",
      plazaBorder: "#b4a58c",
      fanApron: "#f0e8d6",
      fanRim: "#ad9d84",
      streetSett: "#b9b2a1",
      alleyStone: "#c9bda6",
      passageStone: "#d9ceb7",
      stairWalk: "#e3d6bb",
      stairNosing: "#9e9078",
      vestibule: "#675b4b",
      pitchGrass: "#7d915d",
      pitchGrassShade: "#748956",
      pitchMarking: "#cac9a5",
      gardenGrass: "#8a9364",
      gardenShade: "#79875f",
      retainingStone: "#a99a80",
      shelteredSoil: "#9c8c6e",
      kozjakSlope: "#898f71",
      kozjakCrest: "#788760",
      limestoneShelf: "#b5a98e",
      dryParkSoil: "#a09169",
      dryParkGrass: "#8e9564",
    };
    const walkableMaterials = new Set([
      "plazaStone", "plazaBorder", "fanApron", "fanRim", "streetSett", "alleyStone", "passageStone", "vestibule",
      "stairWalk", "rivaStone", "rivaGutter", "quayCoping",
    ]);
    const masonry = {
      plazaStone: [42, 26], streetSett: [22, 15], alleyStone: [24, 17], passageStone: [34, 18], rivaStone: [44, 17],
      stairWalk: [23, 16],
      quayCoping: [37, 13], landing: [31, 16], landingTread: [32, 19], retainingStone: [32, 15], limestoneShelf: [21, 11],
    };
    const paths = indexTerrainFeatures([
      {shape: "line", width: 23, points: [[165, 72], [215, 127], [234, 172], [229, 223]]},
      {shape: "line", width: 23, points: [[681, 95], [737, 133], [779, 177], [783, 225]]},
      {shape: "line", width: 14, points: [[303, -148], [305, -204], [294, -229], [279, -252], [258, -279]]},
      {shape: "line", width: 21, points: [[935, -111], [990, -172], [1055, -220], [1300, -242]]},
      {shape: "line", width: 22, points: [[919, 18], [1027, 11], [1131, 28], [1300, 59]]},
      {shape: "line", width: 18, points: [[-112, -192], [38, -214], [94, -201], [194, -200], [231, -231], [333, -259], [421, -272], [557, -273], [699, -286], [875, -272], [1003, -246]]},
      {shape: "line", width: 12, points: [[204, -229], [230, -258], [253, -282], [310, -304], [372, -307], [430, -320]]},
      {shape: "line", width: 13, points: [[599, -252], [616, -293], [614, -320], [642, -357], [657, -403]]},
      {shape: "line", width: 12, points: [[768, -273], [760, -316], [796, -369], [807, -400], [855, -437]]},
      {shape: "line", width: 13, points: [[955, -242], [952, -287], [925, -322], [951, -357], [942, -408], [914, -449]]},
    ].map(path => ({...path, edge: 4})));

    function ease(start, end, value) {
      const t = clamp((value - start) / (end - start), 0, 1);
      return t * t * (3 - 2 * t);
    }

    function shoreAt(u) {
      return 292 - 13 * ease(208, 350, u) + 18 * ease(401, 549, u) - 12 * ease(612, 765, u)
        + 26 * ease(784, 953, u) - 7 * ease(974, 1159, u) + 13 * ease(1160, 1400, u);
    }

    function westernShore(v) {
      return -166 + 167 * ease(56, 305, Math.abs(v)) + 179 * ease(362, 663, -v);
    }

    function parkShoulder(u, d, z, cover) {
      if (d < 299 || d > 492 || u > 363) return;
      const west = u - (37 + 7 * Math.sin(d / 29) + Math.max(0, d - 389) * 0.48);
      const north = d - (375 + 0.13 * (u - 115) + 6 * Math.sin(u / 43));
      const westDepth = d < 438 && west >= 0 ? west : Infinity;
      const northDepth = u > 47 && north >= 0 ? north : Infinity;
      const depth = Math.min(westDepth, northDepth);
      if (depth >= 54) return;
      const shoreMargin = ease(20, 49, u - westernShore(-d));
      const fade = shoreMargin * (1 - ease(306, 363, u)) * (1 - ease(452, 492, d));
      if (fade <= 0) return;
      const ledge = (4 * ease(0, 7, depth) + 4 * ease(20, 27, depth)) * (1 - ease(37, 54, depth));
      const stone = depth < 8 || (depth > 19 && depth < 28 && cover > 0.44);
      const material = stone ? "limestoneShelf" : cover > 0.56 ? "dryParkGrass" : "dryParkSoil";
      return {z: z + ledge * fade, material};
    }

    function upperTown(u, v, path) {
      const d = -v;
      const foot = 205 + 31 * ease(122, 365, u) - 20 * ease(380, 520, u) + 17 * ease(665, 917, u);
      const gardenZ = 8 * ease(foot, 254 + 10 * ease(365, 601, u), d);
      const towerZ = 16 * ease(408, 432, d) * ease(609, 794, u);
      const shelter = noise(u / 133, d / 114);
      const hillside = (8 + 18 * shelter) * ease(492, 657, d);
      const z = gardenZ + towerZ + hillside;
      const pavilion = Math.hypot((u - 255) / 40, (d - 284) / 33);
      const markTower = Math.hypot((u - 433) / 56, (d - 320) / 46);

      // Batarija's football pitch sits in the strip between the fort and the northern path.
      const pitchU = u - 155 + (d - 286) * 0.05, pitchV = d - 286;
      const across = Math.abs(pitchU), along = Math.abs(pitchV);
      if (across < 68 && along < 82) {
        if (across > 63 || along > 76) return {z: 4, material: "retainingStone"};
        const line = across < 56 && along < 70 && (across > 52 || along > 66 || along < 2.8 ||
          Math.abs(Math.hypot(pitchU, pitchV) - 15) < 2.3);
        if (line) return {z: 4, material: "pitchMarking"};
        return {z: 4, material: Math.floor(pitchV / 23) % 2 === 0 ? "pitchGrass" : "pitchGrassShade"};
      }

      if (pavilion < 1 || markTower < 1) {
        const rim = Math.min(pavilion, markTower) > 0.85;
        return {z, material: rim ? "retainingStone" : "alleyStone"};
      }
      const stairCenter = 302 - 22 * ease(211, 257, d);
      if (d >= 215 && d < 258 && Math.abs(u - stairCenter) < 13) {
        const stepZ = d >= 247 ? 8 : d >= 231 ? 4 : 0;
        const nosing = (d >= 231 && d < 238) || (d >= 247 && d < 254);
        return {z: stepZ, material: nosing ? "stairNosing" : "stairWalk"};
      }
      if (path) return {z, material: u > 258 && u < 322 && d < 263 ? "stairWalk" : "alleyStone"};
      const townFront = 313 - 14 * ease(437, 550, u) + 20 * ease(760, 948, u);
      if (u > 459 && u < 971 && d > townFront && d < 407) return {z, material: "streetSett"};
      if (u > 814 && u < 973 && d > 425 + 3 * ease(816, 866, u) && d < 483) return {z, material: "alleyStone"};
      if (d < foot) return {z, material: "streetSett"};
      if (d < foot + 9 && ((u > 128 && u < 237) || (u > 287 && u < 470) || (u > 792 && u < 920))) {
        return {z, material: "retainingStone"};
      }
      const cover = shelter + noise(u / 42 + 8, d / 35) * 0.24;
      const shoulder = parkShoulder(u, d, z, cover);
      if (shoulder) return shoulder;
      if (u > 464 && u < 872 && d > 411 && d < 516) {
        const ledge = d - (420 + (u - 464) * 0.08 + 8 * Math.sin(u / 57));
        if (ledge >= 0 && ledge < 39) {
          const fade = ease(464, 492, u) * (1 - ease(820, 872, u));
          const rise = 5 * fade * (1 - ease(16, 39, ledge));
          const material = ledge < 7 && fade > 0.35 ? "limestoneShelf" : cover > 0.54 ? "gardenShade" : "dryParkSoil";
          return {z: z + rise, material};
        }
      }
      if (d < 418) {
        if (cover < 0.43) return {z, material: "shelteredSoil"};
        return {z, material: cover < 0.66 ? "gardenGrass" : "gardenShade"};
      }
      return {z, material: cover < 0.67 ? "kozjakSlope" : "kozjakCrest"};
    }

    function sample(u, v) {
      const coast = shoreAt(u) - v;
      const headland = u - westernShore(v);
      const bend = Math.max(0, 47 - Math.abs(coast - headland));
      const edge = Math.min(coast, headland) - bend * bend / 188;
      if (edge < 0) {
        const shallows = 1 - ease(10, 137, -edge);
        const tint = 1.4 * noise(u / 145, v / 97) + 0.45 * (noise(u / 18, v / 14) - 0.5);
        return {z: waterLevel, material: "channelWater", light: 1.75 + shallows * 2.1 + tint};
      }

      // The coping turns around the fort; two lower landings interrupt the seaward edge of the Riva.
      const steps = Math.min(Math.abs(u - 386), Math.abs(u - 752));
      if (steps < 34 && coast < 25) {
        if (steps > 27) return {z: 0, material: "quayCoping"};
        if (coast <= 12) return {z: -4, material: "landingTread"};
        return {z: 0, material: "landing"};
      }
      if (edge <= 8) return {z: 0, material: "quayCoping"};
      const rivaWidth = 70 + 12 * ease(416, 638, u) - 8 * ease(877, 1041, u);
      if (coast < rivaWidth || headland < 19) return {z: 0, material: "rivaStone"};
      if (coast < rivaWidth + 8) return {z: 0, material: "rivaGutter"};

      const path = paths(u, v).some(street => street.weight(u, v) > 0.25);
      if (v < -197) return upperTown(u, v, path);
      if (u >= -26 && u <= trogirSill && Math.abs(v) <= 22) return {z: 0, material: "vestibule"};

      // Fan-laid slabs open into the Batarija court and give way to narrower streets at its far end.
      if (u >= 69) {
        const spread = 48 + (u - 69) * 0.71;
        const fanEnd = 199 - 0.00135 * v * v;
        const fanEdge = Math.min(spread - Math.abs(v), fanEnd - u);
        if (fanEdge >= 0) return {z: 0, material: fanEdge < 8 ? "fanRim" : "fanApron"};
      }
      if (path) {
        if (v < -143 && u > 258 && u < 322) return {z: 0, material: "stairWalk"};
        return {z: 0, material: v > 62 ? "passageStone" : "alleyStone"};
      }
      const breadth = 119 + 45 * ease(158, 320, u) - 35 * ease(752, 955, u);
      const center = 8 - 15 * ease(385, 746, u);
      const cross = Math.abs(v - center);
      const far = 991 - cross * 0.49;
      const court = Math.min(u - 146, far - u, breadth - cross);
      if (court >= 0) return {z: 0, material: court < 7 ? "plazaBorder" : "plazaStone"};
      return {z: 0, material: "streetSett"};
    }

    function masonryLight(u, v, width, height, strength = 1) {
      const row = Math.floor(v / height);
      const along = u + (row & 1) * width / 2;
      const block = Math.floor(along / width);
      const joint = along - block * width < 3 || (v - row * height < 3 && hash(block + 12, row) < 0.66);
      const tone = hash(block, row) - 0.5;
      return joint ? -0.86 * strength + tone * 0.7 : tone * 1.9;
    }

    const shadeSteps = [0.895, 0.932, 0.967, 1, 1.035, 1.07, 1.108];
    const terrain = {
      base: "land",
      color: colors.streetSett,
      floorColor: colors.plazaStone,
      colors,
      shadeSteps,
      walkableMaterials,
      shoreAt,
      waterLevel,
      sample,
      isWater(u, v) { return sample(u, v).material === "channelWater"; },
      elevation(u, v) { return Math.round(sample(u, v).z / cell) * cell; },
      features: [{
        shape: "area",
        material: "plazaStone",
        level: 0,
        points: [[38, -197], [965, -197], [965, 206], [38, 206]]
          .map(([u, v]) => [-(u - 500) * sin - v * cos, (u - 500) * cos - v * sin]),
      }],
      build(renderer, camera) {
        const half = 624, width = 2 * half + 1, area = width * width, origin = 24;
        const grid = createFieldTerrainGrid(half, cell);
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
            const stone = masonry[material];
            let texture = 0;
            if (light === undefined) {
              if (material === "fanApron") texture = masonryLight(81 * Math.atan2(v, u - 34), Math.hypot(u - 34, v), 18, 22, 1.68);
              else texture = stone ? masonryLight(u, v, ...stone, material === "plazaStone" ? 1.42 : 1) : (noise(u / 51, v / 37) - 0.5) * 2;
            }
            tops[i] = palette[material] + Math.round(light ?? 3 + texture);
          }
        }
        for (let row = 0; row < width; row++) for (let col = 0; col < width; col++) {
          const i = row * width + col, z = raw[i], m = names[tops[i]];
          const wet = m === "channelWater";
          tops[i] = palette[m] + clamp(tops[i] - palette[m], 0, shadeSteps.length - 1);
          const side = !wet && z <= 0 ? "quayWall" : m === "limestoneShelf" ? "retainingStone" : m;
          faces[i] = palette[side] + 2;
        }
        const surface = {
          ...renderer,
          drawStack(canvas, volume, angle, options) {
            return renderer.drawStack(canvas, volume, angle, {...options, surface: true});
          },
        };
        const baked = bakeFieldTerrain(surface, camera, grid, origin, heights, tops, highest, (_r, _c, i) => faces[i]);
        const waterColorSet = new Set(values.channelWater);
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

  function trogirAssets(terrain) {
    const colors = {
      stoneWall: ["#908675", "#b5aa96", "#cdc0a7"],
      stoneLight: ["#a59b86", "#cdc2aa", "#e5dac3"],
      stoneShade: ["#756d5e", "#988b75", "#b5a78c"],
      townWall: ["#aa9a7f", "#cdbfa4", "#e4d5b8"],
      ochrePlaster: ["#aa9370", "#c6ab82", "#dec6a1"],
      creamPlaster: ["#b2a38a", "#d1c3ab", "#eadcc6"],
      roofTile: ["#854f40", "#ad7257", "#c98e72"],
      glorijetRoof: ["#754d3c", "#9c6a51", "#bf8c6c"],
      tileShade: ["#775344", "#946e58", "#b99578"],
      shutter: ["#374c43", "#52685b", "#728674"],
      dark: ["#33342e", "#514c42", "#716755"],
      palmLeaf: ["#3e6134", "#557d46", "#6c975b"],
      pineLeaf: ["#335030", "#47653e", "#5e8052"],
      trunk: ["#5a4433", "#7b6049", "#98795f"],
      boatWhite: ["#d1c9b8", "#eae2d2", "#faf4e8"],
      boatBlue: ["#344d60", "#4c6a80", "#65869d"],
      teak: ["#5d4330", "#7b5b43", "#98745a"],
      glass: ["#2e424e", "#465e6d", "#648090"],
      pineTip: ["#49603a", "#607a47", "#80915f"],
      scrubLeaf: ["#596544", "#738254", "#989f70"],
      grassHead: ["#897648", "#ad9763", "#ccba85"],
    };

    const assets = [];
    const props = [];

    // Riva date palm with fronds arching out from the top of the trunk.
    {
      const m = trogirModel(1.15, 0, 0);
      m.taper(0, 0, 0, 12.5, 2.5, 1.9, 1.0, "trunk");
      m.oval(0, 0, 13.6, 4.5, 4.5, 3.1, "palmLeaf");
      for (const [u, v, lift] of [[13, 1, 0], [10, 10, 1.1], [1, 14, 0.5], [-9, 9, 1.3],
        [-13, -1, 0], [-9, -10, 1.4], [2, -13, 1], [10, -8, 0.4]]) {
        const apex = [u * 0.5, v * 0.5, 16 + lift];
        m.rod([0, 0, 13.5], apex, 1.9, "palmLeaf");
        m.rod(apex, [u, v, 10 + lift], 1.35, "palmLeaf");
      }
      assets.push({label: "riva-palm", parts: m.parts, colors, bounds: {radius: 16, height: 22}});
    }

    // 2. Mooring Bollard
    {
      const m = trogirModel(0.85, 0, 0);
      m.taper(0, 0, 0, 5.2, 3.6, 3.0, 1.0, "stoneWall");
      m.oval(0, 0, 5.5, 3.2, 3.2, 1.6, "stoneLight");
      assets.push({label: "bollard", parts: m.parts, colors, lattice: true, bounds: {radius: 8, height: 10}});
    }

    // 3. White Limestone Promenade Bench
    {
      const m = trogirModel(1.0, 0, 0);
      m.box(-14, 14, -4.5, 4.5, 0, 4.8, "stoneLight");
      m.box(-12, -8, -4, 4, 0, 5.5, "stoneWall");
      m.box(8, 12, -4, 4, 0, 5.5, "stoneWall");
      assets.push({label: "stone-bench", parts: m.parts, colors, lattice: true, bounds: {radius: 16, height: 10}});
    }

    // Vessels of the Riva: a cutter with its sail furled and a cabin excursion boat.
    function boat(label, length, beam, hull, sailing) {
      const m = trogirModel(1.25, 0, 0), {box, rod} = m;
      for (let i = 0; i < 11; i++) {
        const a = -length / 2 + length * i / 11, b = a + length / 11 + .32;
        const t = (a + b) / length, half = beam / 2 * Math.sqrt(Math.max(.1, 1 - t ** 2));
        box(a, b, -half * .78, half * .78, 0, 4, hull);
        box(a, b, -half, half, 3.6, 7, hull);
        box(a, b, -half, -half + 2.3, 6.8, 8.7, "boatWhite");
        box(a, b, half - 2.3, half, 6.8, 8.7, "boatWhite");
        box(a, b, -half + 2, half - 2, 6.6, 7.6, "teak");
      }
      if (sailing) {
        box(-25, -8, -7, 7, 7.5, 12.4, "boatWhite");
        rod([4, 0, 7], [4, 0, 34], 1.4, "teak");
        rod([4, 0, 17], [-21, 0, 17], 1.2, "boatWhite");
        rod([4, 0, 32], [length / 2 - 6, 0, 8], .6, "teak");
      } else {
        box(-29, 24, -9, 9, 8, 18, "boatWhite");
        box(-27, 18, 8, 10, 12, 16, "glass");
        for (const x of [-17, -4, 9]) box(x - 1.6, x + 1.6, 9.5, 11, 12, 16, "boatWhite");
        box(23, 25, -7, 7, 11, 16, "glass");
        box(-31, 25, -10, 10, 17, 19.3, "boatWhite");
        rod([-21, 0, 19], [-21, 0, 28], 1.1, "teak");
      }
      assets.push({label, parts: m.parts, colors, lattice: true, bounds: {radius: 58, height: 34}});
    }
    boat("dalmatian-sailboat", 96, 28, "boatWhite", true);
    boat("cruiser-boat", 112, 30, "boatBlue", false);

    // 6. Glorijet Classical Hexagonal Pavilion
    {
      const m = trogirModel(1.25, 0, 0);
      m.taper(0, 0, 0, 2, 22, 22, 1.0, "stoneShade");
      m.taper(0, 0, 2, 2, 20, 20, 1.0, "stoneLight");
      for (let i = 0; i < 6; i++) {
        const a = 2 * Math.PI * i / 6;
        const x = Math.cos(a) * 16, y = Math.sin(a) * 16;
        m.rod([x, y, 4], [x, y, 18], 2.3, "stoneLight");
        m.box(x - 2.9, x + 2.9, y - 2.9, y + 2.9, 4, 7, "stoneWall");
        m.box(x - 3, x + 3, y - 3, y + 3, 15, 18, "stoneWall");
      }
      m.taper(0, 0, 17.5, 3, 21, 21, 1.0, "stoneShade");
      m.taper(0, 0, 20.5, 9, 21, 2.5, 1.0, "glorijetRoof");
      assets.push({label: "glorijet", parts: m.parts, colors, lattice: true, bounds: {radius: 26, height: 34}});
    }

    // 7. Circular St. Mark's Tower (Kula sv. Marka)
    {
      const m = trogirModel(1.4, 0, 0), {box, rod, taper} = m;
      taper(0, 0, 0, 52, 28, 27, 1, "stoneWall");
      taper(0, 0, 0, 4, 29, 28.7, 1, "stoneShade");
      for (let row = 1; row < 10; row++) for (let i = 0; i < 13; i++) {
        const r = 28 - row * .1, a = (i + row % 2 * .5) * 2 * Math.PI / 13, b = a + .79 * 2 * Math.PI / 13;
        rod([r * Math.cos(a), r * Math.sin(a), row * 5], [r * Math.cos(b), r * Math.sin(b), row * 5], 1.65,
          Math.sin(row * 3.4 + i * 2.5) > 0 ? "stoneLight" : "stoneWall");
      }
      for (const z of [12, 36]) {
        box(-2.8, 2.8, 26.5, 29.6, z, z + 9, "dark");
        box(26.5, 29.6, -2.8, 2.8, z, z + 9, "dark");
      }
      taper(0, 0, 51, 3, 30, 30, 1, "stoneShade");
      taper(0, 0, 54, 4, 30.5, 30.5, 1, "stoneLight");
      for (let i = 0; i < 10; i++) {
        const a = i * Math.PI / 5, x = 27.5 * Math.cos(a), y = 27.5 * Math.sin(a);
        box(x - 3.8, x + 3.8, y - 3.8, y + 3.8, 56, 60, "stoneLight");
      }
      assets.push({label: "st-mark-tower", parts: m.parts, colors, lattice: true, bounds: {radius: 34, height: 64}});
    }

    // 8. Old Town NW Curtain Wall Segment
    {
      const m = trogirModel(1.4, 0, 0);
      m.box(-64, 64, -10, 10, 0, 22, "stoneWall");
      for (let row = 0; row < 4; row++) {
        for (let x = -63 + row % 2 * 6; x < 63; x += 12) {
          const col = Math.sin(x * .4 + row * 2.5) > 0 ? "stoneLight" : "stoneWall";
          m.box(x, Math.min(64, x + 10), 9.5, 11.2, 1 + row * 5.2, 4.9 + row * 5.2, col);
        }
        for (const v of [-9, 1]) m.box(63, 65, v, v + 8, 1 + row * 5.2, 4.9 + row * 5.2, "stoneLight");
      }
      m.box(-65, 65, -11, 11, 20, 24.5, "stoneLight");
      assets.push({label: "old-town-wall", parts: m.parts, colors, lattice: true, bounds: {radius: 54, height: 28}});
    }

    // The old town's limestone merchant houses open onto narrow passages behind the wall.
    function merchant(m, a, b, c, d, height, wall, style) {
      const {box, rod} = m, width = b - a, depth = d - c;
      box(a, b, c, d, 0, height, wall);
      box(a - 1, b + 1, c - 1, d + 1, 0, 4, "stoneShade");
      for (let row = 0; row * 6.2 < height - 2; row++) {
        const z = row * 6.2 + 1;
        const finish = wall === "stoneWall" || row < 2;
        for (let x = a + (row % 2) * 5.4; x < b - 2; x += 11) {
          if (finish) box(x, Math.min(b, x + 9.4), d - .65, d + .8, z, z + 4,
            Math.sin(x * .43 + row * 2.7) > -.2 ? "stoneLight" : "stoneWall");
          for (const edge of [a, b]) box(edge - .8, edge + .8, c, c + 4.2 + row % 2 * 2, z, z + 4.5, "stoneLight");
        }
        for (let y = c + row % 2 * 5; y < d - 2; y += 10.5) {
          if (finish) box(b - .6, b + .9, y, Math.min(d, y + 9), z, z + 4, "stoneLight");
        }
      }
      const columns = width < 35 ? [.5] : [.25, .73];
      const sideColumns = depth < 41 ? [.5] : [.25, .73];
      for (const z of [13, 27, 41]) {
        if (z + 10 > height - 1) continue;
        for (const t of columns) {
          const x = a + width * t;
          box(x - 5, x + 5, d - 1, d + 1.3, z - 1.3, z + 11.3, "stoneLight");
          box(x - 3.4, x + 3.4, d + .3, d + 2.2, z, z + 9, "dark");
          if (style !== "tower") {
            box(x - 6.2, x - 3.5, d + .2, d + 2.5, z, z + 9, "shutter");
            box(x + 3.5, x + 6.2, d + .2, d + 2.5, z, z + 9, "shutter");
          }
          box(x - 5, x + 5, d + 1, d + 3.2, z - 1.5, z + .3, "stoneShade");
        }
        for (const t of sideColumns) {
          const y = c + depth * t;
          box(b - 1, b + 1.4, y - 4.5, y + 4.5, z - 1, z + 10.5, "stoneLight");
          box(b + .4, b + 2.5, y - 3.3, y + 3.3, z, z + 9, "dark");
          box(b + 1.5, b + 3, y - 4.9, y + 4.9, z - 1.3, z + .4, "stoneShade");
        }
      }
      for (const t of columns) {
        const x = a + width * t;
        const w = style === "shop" ? 6.3 : 4.5;
        box(x - w - 1.7, x + w + 1.7, d - 1, d + 1.4, 0, 12, "stoneLight");
        box(x - w, x + w, d + .2, d + 2.6, 1, 8.4, "dark");
        box(x - w * .7, x + w * .7, d + .2, d + 2.6, 8.4, 11, "dark");
      }
      box(b - .8, b + 2, c + depth * .4, c + depth * .6, 1, 11, "dark");
      if (style === "shop") box(a + 1, b - 1, d + 1, d + 5.8, 12, 14, "tileShade");
      box(a - .8, b + .8, c - .8, d + .8, height - 2.6, height + .3, "stoneLight");
      box(a - 2, b + 2, c - 2, d + 2, height, height + 2.4, "tileShade");
      const roof = style === "tower" ? "glorijetRoof" : "roofTile";
      for (let k = 0; k < 6; k++) {
        const left = a - 2 + k * 1.35, right = b + 2 - k * 1.35;
        const front = d + 2 - k * depth / 13, rear = c - 2 + k * depth / 13, z = height + 5 + k * 2.3;
        box(left, right, rear, front, z - 2.7, z, roof);
        for (let x = left + 3 + k % 2 * 2; x < right - 3; x += 7) {
          rod([x, rear, z], [x, front, z], .8, Math.sin(x + k * 2.3) > 0 ? "tileShade" : roof);
        }
      }
      rod([a + 6, (c + d) / 2, height + 17.8], [b - 6, (c + d) / 2, height + 17.8], 1.5, "roofTile");
      box(a + width * .3 - 3, a + width * .3 + 3, c + 7, c + 13, height + 8, height + 19, "stoneLight");
      box(a + width * .3 - 4, a + width * .3 + 4, c + 6, c + 14, height + 17, height + 19.5, "tileShade");
    }
    for (const [label, houses] of [
      ["old-town-house", [[-46, -5, -26, 24, 50, "stoneWall", "shop"], [-4, 44, -29, 23, 44, "townWall", "house"]]],
      ["old-town-court", [[-49, -21, -23, 24, 58, "stoneWall", "tower"], [-17, 18, -28, 19, 45, "creamPlaster", "house"], [23, 47, -23, 26, 53, "townWall", "house"]]],
      ["old-town-arcade", [[-43, 6, -29, 24, 39, "creamPlaster", "shop"], [8, 45, -18, 30, 52, "ochrePlaster", "house"]]],
    ]) {
      const m = trogirModel(1.4, 0, 0);
      for (const house of houses) merchant(m, ...house);
      assets.push({label, parts: m.parts, colors, lattice: true, bounds: {radius: 52, height: 60}});
    }

    // 10. Distant St. Lawrence Cathedral Campanile
    {
      const m = trogirModel(1.3, 0, 0);
      m.box(-18, 18, -18, 18, 0, 48, "townWall");
      m.box(-19.5, 19.5, -19.5, 19.5, 0, 4, "stoneShade");
      for (const z of [10, 27, 40]) {
        const w = z === 10 ? 3.2 : 4.3;
        m.box(-w, w, 17.3, 19.8, z, z + 8, "dark");
        m.box(17.3, 19.8, -w, w, z, z + 8, "dark");
      }
      for (let z = 5; z < 46; z += 6) {
        const block = 4 + (z % 12 === 5 ? 2 : 0);
        m.box(18 - block, 19, 16, 19, z, z + 4.2, "stoneLight");
        m.box(-19, -18 + block, 16, 19, z, z + 4.2, "stoneLight");
        m.box(16, 19, -19, -18 + block, z, z + 4.2, "stoneLight");
      }
      m.box(-19, 19, -19, 19, 46, 50, "stoneLight");
      m.box(-12, 12, -12, 12, 50, 62, "dark");
      for (const x of [-13, 13]) for (const y of [-13, 13]) m.box(x - 2.8, x + 2.8, y - 2.8, y + 2.8, 50, 62, "stoneLight");
      m.box(-2.3, 2.3, 10, 15, 50, 61, "stoneLight");
      m.box(10, 15, -2.3, 2.3, 50, 61, "stoneLight");
      m.box(-16, 16, -16, 16, 60, 63, "stoneLight");
      m.taper(0, 0, 62, 16, 12, 1.5, 1.0, "stoneWall");
      assets.push({label: "st-lawrence-tower", parts: m.parts, colors, lattice: true, bounds: {radius: 28, height: 68}});
    }

    // 11. Coastal Park Pine Tree
    {
      const m = trogirModel(1.25, 0, 0);
      m.taper(0, 0, 0, 20, 3.0, 2.2, 1.0, "trunk");
      m.oval(0, 0, 24, 15, 15, 9, "pineLeaf");
      assets.push({label: "park-pine", parts: m.parts, colors, bounds: {radius: 18, height: 32}});
    }

    // Low umbrella crowns and scrub mark the edges of the open park and the plots behind the town.
    {
      const m = trogirModel(1.25, 0, 0);
      m.taper(0, 0, 0, 24, 3.6, 2.6, 1.0, "trunk");
      m.rod([0, 0, 13], [-12, 2, 26], 2.1, "trunk");
      m.rod([0, 0, 17], [11, 6, 28], 2.2, "trunk");
      m.oval(-12, 0, 27, 14, 12, 7, "pineLeaf");
      m.oval(11, 6, 29, 13, 11, 7, "pineLeaf");
      m.oval(2, -5, 33, 16, 13, 7, "pineTip");
      assets.push({label: "umbrella-pine", parts: m.parts, colors, bounds: {radius: 25, height: 34}});
    }
    {
      const m = trogirModel(1, 0, 0);
      m.oval(-8, 0, 4, 9, 8, 4, "scrubLeaf");
      m.oval(2, 4, 7, 10.5, 7, 6, "scrubLeaf");
      m.oval(11, -3, 4, 8, 6, 4, "pineTip");
      assets.push({label: "park-scrub", parts: m.parts, colors, surface: true, bounds: {radius: 21, height: 14}});
    }
    {
      const m = trogirModel(1, 0, 0);
      for (const [u, v, du, h] of [[-9, 2, -3, 6], [-3, -3, -1, 9], [2, 2, 1, 8], [6, -4, 0, 6], [9, 2, 3, 10]]) {
        m.rod([u, v, 0], [u + du, v + 1, h], 1.25, "scrubLeaf");
        if (h > 8) m.oval(u + du, v + 1, h, 1.8, 1.5, 1.5, "grassHead");
      }
      assets.push({label: "coastal-grass", parts: m.parts, colors, surface: true, bounds: {radius: 16, height: 13}});
    }

    // 12. Venetian Stone Monument (behind ally fort u=1078)
    {
      const m = trogirModel(1.15, 0, 0);
      m.box(-16, 16, -16, 16, 0, 3, "stoneShade");
      m.box(-13, 13, -13, 13, 3, 6, "stoneLight");
      m.box(-9, 9, -9, 9, 6, 20, "stoneWall");
      m.box(-5, 5, 8, 10, 9, 17, "dark");
      m.box(8, 10, -5, 5, 9, 17, "stoneShade");
      m.box(-11, 11, -11, 11, 20, 23, "stoneLight");
      m.oval(0, 0, 26, 9, 4, 4, "stoneShade");
      m.oval(-6, 0, 30, 4.5, 4.5, 5, "stoneWall");
      m.rod([-3, 1, 27], [6, 1, 34], 2.2, "stoneLight");
      assets.push({label: "venetian-monument", parts: m.parts, colors, lattice: true, bounds: {radius: 20, height: 33}});
    }

    function plant(label, positions) {
      props.push({label, at: positions.map(([u, v, size, angle = trogirHeading]) =>
        [u, v, size, angle, null, 1, terrain.elevation(u, v)])});
    }

    // The Riva planting leaves clear passages at the landings and from the court.
    const palms = [[165, 32, 1.24], [196, 27, 0.87, 328], [290, 23, 1.34], [320, 24, 0.94, 292],
      [415, 28, 1.06], [480, 22, 0.84, 322], [565, 35, 1.23], [625, 24, 0.82, 292],
      [705, 26, 1.34], [795, 26, 0.86, 326], [845, 30, 1.31], [905, 36, 0.98, 286],
      [974, 36, 1.32], [1032, 36, 0.91, 328]];
    plant("riva-palm", palms.map(([u, setback, size, angle]) => [u, terrain.shoreAt(u) - setback, size, angle]));
    for (const bu of [125, 225, 345, 455, 738]) {
      props.push({label: "bollard", at: [[bu, terrain.shoreAt(bu) - 9, 0.9, trogirHeading, null, 1, 0]]});
    }
    props.push({label: "dalmatian-sailboat", at: [[335, 326, 1.18, trogirHeading, null, 1, terrain.waterLevel]]});

    for (const bu of [520, 635, 765, 895]) {
      props.push({label: "stone-bench", at: [[bu, 231, 1.05, trogirHeading, null, 1, 0]]});
    }
    props.push({label: "cruiser-boat", at: [[720, 334, 1.25, trogirHeading, null, 1, terrain.waterLevel]]});
    for (const [label, bu, bv, pu] of [["cutter-line", 381, 326, 345], ["cruiser-line", 775, 334, 738]]) {
      const pv = terrain.shoreAt(pu) - 9, u = (bu + pu) / 2, v = (bv + pv) / 2;
      const m = trogirModel(1, u, v);
      m.rod([bu, bv, 7], [pu, pv, 4 - terrain.waterLevel], 1.1, "teak");
      assets.push({label, parts: m.parts, colors, lattice: true, surface: true, bounds: {radius: 48, height: 18}});
      props.push({label, at: [[u, v, 1, trogirHeading, null, 1, terrain.waterLevel]]});
    }

    // Cluster 3: 奥 (-v, North side): Glorijet, St. Mark's Tower, Old Town Wall & Houses, St. Lawrence Bell Tower
    props.push({label: "glorijet", at: [[255, -285, 1.25, trogirHeading, null, 1, terrain.elevation(255, -285)]]});
    props.push({label: "st-mark-tower", at: [[430, -320, 1.38, trogirHeading, null, 1, terrain.elevation(430, -320)]]});
    props.push({label: "old-town-wall", at: [[545, -322, 1.32, trogirHeading, null, 1, terrain.elevation(545, -322)]]});
    props.push({label: "old-town-wall", at: [[685, -322, 1.32, trogirHeading, null, 1, terrain.elevation(685, -322)]]});
    for (const [label, ou] of [["old-town-house", 598], ["old-town-court", 738], ["old-town-arcade", 878]]) {
      props.push({label, at: [[ou, -374, 1.32, trogirHeading, null, 1, terrain.elevation(ou, -374)]]});
    }
    props.push({label: "st-lawrence-tower", at: [[885, -455, 1.3, trogirHeading, null, 1, terrain.elevation(885, -455)]]});
    for (const [tu, tv, sz] of [[120, -370, 1.16], [310, -395, 1.2], [610, -450, 1.22]]) {
      props.push({label: "park-pine", at: [[tu, tv, sz, trogirHeading, null, 1, terrain.elevation(tu, tv)]]});
    }
    plant("umbrella-pine", [[57, -336, 1.13], [79, -402, 1.25, 294], [145, -399, 0.91, 336],
      [190, -417, 1.24], [250, -438, 1.2, 325], [330, -433, 1.19, 294], [482, -422, 1.17],
      [527, -458, 1.35, 332], [564, -473, 1.1], [670, -475, 1.29, 294], [714, -497, 1.16],
      [779, -473, 1.12, 321], [817, -505, 1.29], [933, -504, 1.2, 300]]);
    plant("park-scrub", [[58, -357, 1.1], [78, -376, 0.82], [99, -400, 1.13], [126, -420, 0.95],
      [166, -391, 1.0], [211, -412, 1.12], [234, -420, 1.04], [277, -430, 1.0], [335, -410, 0.89],
      [461, -395, 0.88], [505, -420, 1.06], [533, -434, 0.86], [587, -456, 0.94], [642, -481, 1.02],
      [694, -462, 0.91], [739, -483, 0.98], [783, -514, 0.96], [859, -512, 1.06], [907, -499, 0.9]]);
    plant("coastal-grass", [[42, -322, 0.87], [57, -372, 1.03], [83, -390, 0.94], [109, -413, 0.9],
      [173, -381, 1.12], [189, -392, 0.89], [210, -397, 0.83], [222, -436, 1.0], [258, -411, 0.9],
      [274, -445, 1.05], [293, -429, 0.88], [506, -440, 0.91], [585, -482, 1.02],
      [652, -462, 0.97], [733, -457, 0.92], [862, -498, 0.89]]);

    // Venetian monument behind ally fort (u=1078)
    props.push({label: "venetian-monument", at: [[1078, 0, 1.15, trogirHeading, null, 1, 0]]});

    return {assets, props};
  }

  function trogirFrames(renderer, fallback, assets) {
    const slots = ["iv", "ash", "ink", "red", "sun", "apr", "tea", "pink", "sea", "sky", "ice", "lil", "plum",
      "moss", "lime", "wood", "clay", "slate", "deep", "steel", "foam", "gold", "gum", "berry", "tan"];
    const palettes = new Map();
    function paint(parts, colors) {
      if (!colors) return {parts};
      if (!palettes.has(colors)) {
        const entries = Object.entries(colors);
        if (entries.length > slots.length) throw new RangeError("トロギールの色数が上限を超えました");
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
      const resolution = fieldSceneryResolution(size);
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

  function trogirFortStamp(renderer, camera, fort, paint) {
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

  function trogirWaterMotion(ground, camera, terrain) {
    const yaw = camera.heading * Math.PI / 180, sin = Math.sin(yaw), cos = Math.cos(yaw);
    const {pitch} = camera;
    const frac = x => x - Math.floor(x);
    return (ctx, view, seconds) => {
      if (seconds === null) return;
      const mask = ground.waterMask(view);
      const {width, height, scale, middle} = view;
      ctx.save();
      ctx.fillStyle = "#a3dae8";
      for (let i = 0; i < 58; i++) {
        const wu = -146 + 1280 * frac(i * 0.618 + seconds * 0.024);
        const wv = terrain.shoreAt(wu) + 14 + 254 * frac(i * 0.371);
        for (let k = 0; k < 4; k++) {
          const x = Math.round(width / 2 + (-(wu + k * 2.5 - 500) * sin - wv * cos) * scale);
          const y = Math.round(middle + (((wu + k * 2.5 - 500) * cos - wv * sin) * pitch - terrain.waterLevel) * scale);
          if (x < 0 || x >= width || y < 0 || y >= height || !mask.pixels[y * width + x]) continue;
          ctx.globalAlpha = 0.34 * Math.sin(Math.PI * (k + 0.5) / 4);
          ctx.fillRect(x, y, 1, 1);
        }
      }
      ctx.restore();
    };
  }

  const fort = trogirKamerlengo();
  const {terrain} = trogirTerrain();

  registerRegionalField({
    country: "eu",
    id: 22,
    key: "croatia",
    place: "クロアチア",
    name: "カメルレンゴ要塞東門とリヴァ",
    site: "スプリト＝ダルマチア郡トロギール、カメルレンゴ要塞東門〜バタリヤ広場とリヴァ海浜遊歩道",
    landmark: "カメルレンゴ要塞東正面の石造アーチ城門",
    description: "カメルレンゴ要塞の東門から、扇形に敷いた白石を踏んでバタリヤの広場へ出る。海側のリヴァではヤシ並木に沿って石の遊歩道が延び、岸壁の石段をトロギール海峡の船着き場へ下りる。北にはバタリヤのサッカー場があり、細い石畳がグロリイェットと聖マルコ塔を経て旧市街へ続く。戦場では芝地と舗装路の位置関係を保ち、距離と幅を調整している。",
    sources: [
      ["Visit Trogir・旧市街、リヴァ、カメルレンゴ要塞の散策案内", "https://www.visittrogir.hr/en/tourist/blogs/10-steps-through-the-city"],
      ["トロギール市スポーツ施設・バタリヤのサッカー場", "https://sportski-objekti-trogir.com/index.php"],
      ["スプリト＝ダルマチア郡観光局・トロギールの城壁外周", "https://www.dalmatia.hr/activities/trogir-extra-muros/"],
      ["UNESCO World Heritage・Historic City of Trogir", "https://whc.unesco.org/en/list/810"],
      ["Državna geodetska uprava (DGU)・クロアチア空間データ・HVRS71", "https://geoportal.dgu.hr/"],
      ["Copernicus DEM GLO-30・トロギール島・コズィヤク山麓標高照合", "https://doi.org/10.5270/esa-c5d3d65"],
    ],
    terrain,
    fort: fort.parts,
    fortScale: fort.unit,
    build(art, {renderer, model, sceneryFrame}) {
      const camera = art.camera;
      const ground = terrain.build(renderer, camera);
      const {assets, props} = trogirAssets(terrain);
      const {frame, paint, models} = trogirFrames(renderer, sceneryFrame, assets);
      let baseZ;
      const support = {...ground, elevation(u, v) { return baseZ ?? ground.elevation(u, v); }};
      const scene = createFieldScenery(support, frame, terrain.color, camera.pitch);
      for (const item of models.values()) model(item.label, item.parts, item.angle ?? camera.heading, item.surface);
      for (const prop of props) for (const [pu, pv, size, angle = prop.angle ?? camera.heading, motion = prop.motion, stretch, z] of prop.at) {
        baseZ = z;
        scene.place(prop.label, pu, pv, size, angle, motion, stretch);
      }
      baseZ = undefined;
      const water = trogirWaterMotion(ground, camera, terrain);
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
        drawEnemyFort: trogirFortStamp(renderer, camera, fort, paint),
      };
    },
  });

})();
