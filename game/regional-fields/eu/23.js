"use strict";

(() => {

  const casertaHeading = 309;
  const casertaSill = 76;

  function casertaModel(unit, originU, originV) {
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

  function casertaWall(box, edge, axis = "u", outward = 1) {
    return (low, high, a, b, z0, z1, material) => {
      const start = edge + Math.min(low * outward, high * outward);
      const end = edge + Math.max(low * outward, high * outward);
      if (axis === "u") box(start, end, a, b, z0, z1, material);
      else box(a, b, start, end, z0, z1, material);
    };
  }

  function casertaWindow(face, c, floor, top, half, arch = false) {
    const spring = arch ? top - 3.2 : top;
    const compact = !arch && half < 4;
    face(-.75, 1.4, c - half - 1.55, c + half + 1.55, floor - 1.3, spring, compact ? "travShade" : "travertine");
    face(.8, 2.7, c - half, c + half, floor, spring, "windowShade");
    face(1.4, 2.9, c - half + 1.1, c + half - 1.1, floor + 1.1, spring - .6, "glass");
    if (arch) {
      for (let x = -half - 1.6; x < half + 1.6; x += 2) {
        const rise = 4.7 * Math.sqrt(Math.max(0, 1 - ((x + 1) / (half + 1.6)) ** 2));
        face(-.6, 1.6, c + x, Math.min(c + x + 2, c + half + 1.6), spring, spring + rise, "travertine");
      }
      for (let x = -half; x < half; x += 2) {
        const rise = 3.2 * Math.sqrt(Math.max(0, 1 - ((x + 1) / half) ** 2));
        face(1, 2.3, c + x, Math.min(c + x + 2, c + half), spring - .8, spring + rise, "windowShade");
      }
    } else {
      face(.6, 2.2, c - half - 2, c + half + 2, top - .3, top + 1.5, "travShade");
      face(.7, 2.3, c - half - 2.2, c + half + 2.2, top + 1, top + 2.2, compact ? "travertine" : "travLight");
    }
    face(.75, 2.3, c - half - 2, c + half + 2, floor - 1.7, floor - .3, compact ? "travertine" : "travLight");
    if (half > 4.8) face(1.7, 2.6, c - .8, c + .8, floor + .5, spring, "sash");
  }

  function casertaRustication(face, low, high, z0, z1) {
    for (let row = 0; z0 + row * 4.7 < z1; row++) {
      const z = z0 + row * 4.7;
      for (let x = low + (row % 2) * 5.5; x < high - 1; x += 12) {
        const tail = Math.min(high, x + 10.8);
        face(-.6, 1.05, x, tail, z, Math.min(z1, z + 3.4), "travShade");
        face(.25, 1.6, x + .6, tail, z + .3, Math.min(z1 + .1, z + 2.6), "travertine");
      }
    }
  }

  function casertaRoofCourse(box, a, b, c, d, base, top, cap = false) {
    box(a, b, c, d, base, top, "tile");
    if (cap) {
      for (let x = a; x < b; x += 6.6) {
        for (let y = c + (Math.round(x / 6.6) % 2) * 4; y < d; y += 11) {
          const tone = Math.sin(x * .31 + y * .59) + Math.cos(y * .88 + top) * .55;
          if (Math.abs(tone) > .29) box(x, Math.min(b, x + 5), y, Math.min(d, y + 8.5), top - 1.5, top + .25,
            tone > 0 ? "tileLight" : "tileDark");
        }
      }
      return;
    }
    for (let x = c; x < d; x += 9.5) {
      const tail = Math.min(d, x + 7.4);
      const tone = Math.sin(x * .75 + top * 1.23) > .14 ? "tileDark" : "tileLight";
      const width = Math.min(3.5, (b - a) / 2);
      box(a, a + width, x, tail, top - 1.45, top + .15, tone);
      box(b - width, b, x, tail, top - 1.45, top + .15, tone);
    }
    for (let x = a; x < b; x += 10.5) {
      const tail = Math.min(b, x + 7.8), width = Math.min(3.5, (d - c) / 2);
      const tone = Math.cos(x + top * .8) > .22 ? "tileDark" : "tileLight";
      box(x, tail, c, c + width, top - 1.45, top + .15, tone);
      box(x, tail, d - width, d, top - 1.45, top + .15, tone);
    }
  }

  function casertaPalace() {
    // Reggia di Caserta North Facade centered at (u=-10, v=0); central carriageway exits cleanly at sill u=76.
    const u = -10, v = 0, unit = 1.75;
    const {parts, box} = casertaModel(unit, u, v);
    const colors = {
      travertine: ["#a99e86", "#c7b99e", "#dfd4bc"],
      travLight: ["#bfb095", "#ded1b6", "#eee4ce"],
      travShade: ["#95866d", "#b1a188", "#cabba0"],
      brick: ["#895e4e", "#b27d68", "#ca9379"],
      brickShade: ["#775044", "#a06a58", "#b98068"],
      brickLight: ["#966b55", "#bb8d72", "#d19f85"],
      tile: ["#86513e", "#a66d53", "#bf8669"],
      tileDark: ["#75463a", "#945d49", "#ad765b"],
      tileLight: ["#985f4a", "#b77d60", "#ce9878"],
      inner: ["#2f2924", "#463d35", "#605449"],
      windowShade: ["#3a3c36", "#50534b", "#68695d"],
      glass: ["#435456", "#657674", "#88938b"],
      sash: ["#9d9073", "#c4b397", "#e2d0b2"],
    };

    // 1. Rear Monumental Rectangular Courtyard Wings (4 courtyards behind North Facade)
    for (const [u0, u1, v0, v1] of [
      [-110, -70, -196, 196],   // South wing
      [-70, 22, -196, -152],    // West wing
      [-70, 22, 152, 196],      // East wing
      [-70, 22, -22, 22],       // Central cross wing
      [-32, -8, -152, 152],     // Mid transverse wing
    ]) {
      box(u0, u1, v0, v1, 0, 38, "brickShade");
      box(u0, u1, v0, v1, 0, 12.7, "travertine");
      box(u0 - .5, u1 + .5, v0 - .5, v1 + .5, 0, 3, "travShade");
      box(u0 - .6, u1 + .6, v0 - .6, v1 + .6, 11.4, 13.6, "travLight");
      box(u0 - .5, u1 + .5, v0 - .5, v1 + .5, 35.1, 37.1, "travShade");
      box(u0 - 1, u1 + 1, v0 - 1, v1 + 1, 36.5, 39, "travShade");
      for (const [edge, outward] of [[v0, -1], [v1, 1]]) {
        const face = casertaWall(box, edge, "v", outward);
        casertaRustication(face, u0 + 1, u1 - 1, 3.2, 11.2);
        for (let wu = u0 + 9; wu < u1 - 5; wu += 17) {
          casertaWindow(face, wu, 3.2, 9.8, 3.6, true);
          for (const z of [16, 24.5, 32]) casertaWindow(face, wu, z, z + 4.6, 3.5);
        }
      }
      for (const [edge, outward] of [[u0, -1], [u1, 1]]) {
        const face = casertaWall(box, edge, "u", outward);
        casertaRustication(face, v0 + 1, v1 - 1, 3.2, 11.2);
        for (let vw = v0 + 9; vw < v1 - 5; vw += 18) {
          casertaWindow(face, vw, 3.2, 9.8, 3.6, true);
          for (const z of [16, 24.5, 32]) casertaWindow(face, vw, z, z + 4.6, 3.5);
        }
      }
      for (let k = 0; k < 4; k++) {
        casertaRoofCourse(box, u0 + 2 + k * 2.5, u1 - 2 - k * 2.5, v0 + 2 + k * 2.5, v1 - 2 - k * 2.5,
          39 + k * 1.4, 41 + k * 1.4, k === 3);
      }
    }

    // 2. Main 5-Story Symmetric North Facade Wings (v=-182..-56 and +56..+182)
    for (const [va, vb] of [[-182, -56], [56, 182]]) {
      // Rusticated travertine ground story
      box(20, 62, va, vb, 0, 14, "travertine");
      // Upper rose-brick facade stories
      box(20, 60.5, va, vb, 14, 39, "brick");
      box(19.7, 62.3, va, vb, 0, 3.7, "travShade");
      // Travertine string courses & roof balustrade cornice
      box(19, 61.8, va, vb, 13.5, 15.2, "travLight");
      box(19, 62, va, vb, 37.8, 39.8, "travShade");
      box(19, 62.2, va, vb, 38.5, 42.5, "travLight");
      // Window bays across 3 upper stories + ground arcades
      const groundFace = casertaWall(box, 62);
      const upperFace = casertaWall(box, 60.5);
      casertaRustication(groundFace, va + 1, vb - 1, 3.7, 12.5);
      const step = 18;
      const start = va + 12;
      for (let vw = start; vw <= vb - 12; vw += step) {
        casertaWindow(groundFace, vw, 3.1, 10.4, 4.4, true);
        for (const wz of [18, 26.5, 34]) {
          const top = Math.min(wz + 5, 37.5);
          casertaWindow(upperFace, vw, wz, top, 3.7);
        }
        const end = vw + 9.2;
        if (end < vb - 2) {
          upperFace(-.4, .6, end - 1.5, end + 1.5, 16, 37.5, "brickShade");
          upperFace(.25, 1.3, end - 1, end + 1, 16, 37.5, "brickLight");
        }
      }
      for (const [edge, outward] of [[va, -1], [vb, 1]]) {
        const side = casertaWall(box, edge, "v", outward);
        casertaRustication(side, 21, 61, 3.7, 12.5);
        for (const wu of [31, 48]) {
          casertaWindow(side, wu, 3.1, 10.4, 4.4, true);
          for (const wz of [18, 26.5, 34]) casertaWindow(side, wu, wz, Math.min(wz + 5, 37.5), 3.7);
        }
      }
      // Shallow pitched tile roof
      for (let k = 0; k < 3; k++) {
        casertaRoofCourse(box, 24 + k * 4, 58 - k * 4, va + 2, vb - 2, 42.5 + k * 1.4, 44.5 + k * 1.4, k === 2);
      }
      box(38.5, 43.5, va + 7, vb - 7, 46.1, 48.1, "tileDark");
    }

    // 3. Projecting Twin Corner Pavilions (v=-214..-178 and +178..+214)
    for (const [va, vb] of [[-214, -178], [178, 214]]) {
      box(18, 65.5, va, vb, 0, 47, "travertine");
      box(17, 66.5, va - 1, vb + 1, 0, 4, "travShade");
      box(17.3, 66.2, va - .7, vb + .7, 13, 15.4, "travLight");
      box(17.3, 66.3, va - .7, vb + .7, 43.5, 46, "travShade");
      box(17, 66.8, va - 1, vb + 1, 45.5, 48.2, "travLight");
      const vc = (va + vb) / 2;
      const front = casertaWall(box, 65.5);
      casertaRustication(front, va + .5, vb - .5, 4, 13);
      for (const wz of [6, 18, 28, 37]) {
        casertaWindow(front, vc, wz, wz + 6.2, 5.4, wz === 6);
      }
      for (const [edge, outward] of [[va, -1], [vb, 1]]) {
        const side = casertaWall(box, edge, "v", outward);
        casertaRustication(side, 19, 65.5, 4, 13);
        for (const wu of [30, 51]) for (const wz of [6, 18, 28, 37]) {
          casertaWindow(side, wu, wz, wz + 6.2, 4.8, wz === 6);
        }
        for (let z = 4.2; z < 43; z += 5.6) {
          side(-.25, 1.5, 18, 22.8 + (Math.round(z) % 2) * 1.6, z, z + 4.2, "travLight");
          side(-.25, 1.5, 61.2 - (Math.round(z) % 2) * 1.6, 65.6, z, z + 4.2, "travLight");
        }
      }
      // Hip terracotta roof
      for (let k = 0; k < 4; k++) {
        casertaRoofCourse(box, 21 + k * 4.5, 63 - k * 4.5, va + 2 + k * 3.5, vb - 2 - k * 3.5,
          48.2 + k * 1.7, 50.2 + k * 1.7, k === 3);
      }
    }

    // 4. Central Triumphal Pavilion (Avancorpo centrale, u=18..68, v=-56..56)
    box(18, 68, -56, 56, 0, 48, "travertine");
    // Open ground-level Central Carriageway (Galleria centrale, v=-20..20, flat z=0)
    box(30, 70, -20, 20, 0, 25.5, "void");
    box(18, 30, -22, 22, 0, 26, "inner");
    // Flanking side arch openings
    for (const [va, vb] of [[-48, -32], [32, 48]]) {
      box(56, 70, va, vb, 0, 20, "void");
      box(48, 56, va - 1, vb + 1, 0, 21, "inner");
    }
    // Masonry crowns and jambs around the existing carriageway openings.
    for (const [c, half, spring] of [[0, 20, 25.5], [-40, 8, 20], [40, 8, 20]]) {
      for (let x = -half; x < half; x += 3.2) {
        const rise = (half > 10 ? 5 : 3.5) * Math.sqrt(Math.max(0, 1 - ((x + 1.6) / half) ** 2));
        const end = c + Math.min(half, x + 3.25);
        box(67.5, 69.6, c + x, end, spring, spring + rise, "inner");
        box(68.5, 70.5, c + x, end, spring + rise, spring + rise + 1.9, "travShade");
        box(68, 70.8, c + x, end - .35, spring + rise + 1.9, spring + rise + 3.2, "travLight");
      }
      for (const x of [c - half, c + half]) {
        const side = Math.sign(x - c);
        box(67.5, 70.4, Math.min(x, x + side * 2.8), Math.max(x, x + side * 2.8), 0, spring + 1.2, "travShade");
      }
    }
    // Giant Corinthian engaged columns flanking central triumphal arch
    for (const vc of [-52, -26, 26, 52]) {
      box(65.5, 70.9, vc - 4.1, vc + 4.1, 0, 4.8, "travShade");
      box(66.5, 70.2, vc - 3.2, vc + 3.2, 4, 42, "travLight");
      box(68.7, 70.7, vc - 3.1, vc - 1.8, 5.5, 40.8, "travShade");
      box(70, 71.7, vc - 1.9, vc + 1.9, 6, 40.4, "travLight");
      box(66.2, 70.8, vc - 4.0, vc + 4.0, 40, 42.8, "travLight");
      box(66.2, 71.5, vc - 4.4, vc + 4.4, 42, 44.2, "travertine");
    }
    box(20, 70.1, -57.5, 57.5, 42, 44, "travShade");
    box(20, 70.8, -58, 58, 43, 48, "travLight");
    // Upper central windows
    const front = casertaWall(box, 68);
    for (const vw of [-39, 0, 39]) {
      casertaWindow(front, vw, vw === 0 ? 33.5 : 31, vw === 0 ? 39.3 : 38.5, 5.4, true);
    }
    for (const [edge, outward] of [[-56, -1], [56, 1]]) {
      const side = casertaWall(box, edge, "v", outward);
      for (const wu of [29, 50]) {
        casertaWindow(side, wu, 6, 14, 4.5, true);
        casertaWindow(side, wu, 19, 26.4, 4.5);
        casertaWindow(side, wu, 31, 38.5, 4.5, true);
      }
    }
    // Central Triangular Pediment (v=-44..44, z=48..59)
    for (let k = 0; k < 6; k++) {
      const span = 44 - k * 7.0;
      box(54, 70.5, -span, span, 48 + k * 1.9, 50 + k * 1.9, "travLight");
      box(68.5, 70.8, -span + 3.2, span - 3.2, 48 + k * 1.9, 49.1 + k * 1.9, "travertine");
    }

    return {u, v, sill: casertaSill, unit, parts, colors, bounds: {radius: 134, height: 52}};
  }

  function casertaTerrain() {
    const cell = 2.5, pondLevel = -10, fountainLevel = -6, shoreDatum = 68.0;
    const yaw = casertaHeading * Math.PI / 180, sin = Math.sin(yaw), cos = Math.cos(yaw);
    const {hash, noise, clamp} = createFieldTerrainGrid();
    const pondBounds = {u0: 352, u1: 808, v0: -442, v1: -304, z: pondLevel};
    const fountainCenter = [1088, 0, fountainLevel];

    const colors = {
      lawn: "#8ca76b",
      lawnEdge: "#6f8850",
      parkGrass: "#829862",
      meadow: "#738957",
      woodFloor: "#5c754d",
      woodShade: "#506744",
      woodClearing: "#818a61",
      gravel: "#e0d8bf",
      forecourt: "#d2c6aa",
      gardenWalk: "#bbac8e",
      woodlandWalk: "#a5997b",
      gravelEdge: "#a89b7e",
      vestibule: "#645a4c",
      islandStone: "#baad93",
      pondCoping: "#c7bca3",
      pondLanding: "#b0a58e",
      pondWall: "#8f866f",
      pondWater: "#488392",
      pondBright: "#568f9d",
      fountainWater: "#53909d",
      canalWater: "#4d8698",
      fountainEdge: "#c6b79d",
      foothill: "#78885e",
      slopeStone: "#8d9578",
      limestone: "#aab09a",
      woodlandLitter: "#697455",
      meadowBank: "#8c9a60",
      meadowRough: "#777f52",
      bedTrim: "#536d43",
      bedSoil: "#927655",
      bedBloom: "#b78069",
      bedPale: "#c7ac77",
    };
    const waterMaterials = new Set(["pondWater", "pondBright", "fountainWater", "canalWater"]);
    const walkableMaterials = new Set(["lawn", "lawnEdge", "parkGrass", "gravel", "forecourt", "gardenWalk", "gravelEdge", "vestibule"]);
    const stoneSizes = {islandStone: [22, 13], pondCoping: [34, 13], pondLanding: [22, 11], fountainEdge: [27, 12]};
    const footpaths = indexTerrainFeatures([
      {material: "gardenWalk", width: 14, points: [[119, 179], [145, 221], [171, 271], [487, 270], [681, 267], [878, 268], [983, 246], [1023, 208], [1096, 129], [1212, 111], [1342, 111], [1620, 132]]},
      {material: "gardenWalk", width: 13, points: [[520, -233], [519, -101], [521, 89], [521, 207], [491, 270]]},
      {material: "gardenWalk", width: 11, points: [[907, -226], [912, -117], [912, 101], [913, 209], [906, 264]]},
      {material: "gardenWalk", width: 12, points: [[122, -184], [155, -221], [323, -222], [518, -221], [767, -224], [933, -216], [1000, -169], [1073, -89]]},
      {material: "woodlandWalk", width: 12, points: [[157, -221], [161, -257], [175, -309], [213, -351], [218, -397], [200, -465], [150, -495], [54, -525], [0, -620]]},
      {material: "woodlandWalk", width: 11, points: [[336, -222], [345, -264], [320, -312], [312, -345], [324, -372], [350, -373]]},
      {material: "woodlandWalk", width: 10, points: [[519, -223], [519, -265], [503, -282], [430, -282], [362, -277], [329, -297]]},
    ].map(path => ({...path, shape: "line", edge: 5})));
    const woodMounds = [[106, 420, 96, 101, 7], [283, 502, 80, 91, 6], [595, 545, 238, 79, 6]];
    const meadowBanks = [[186, 532, 158, 111, 9], [469, 582, 168, 125, 12], [752, 570, 195, 89, 8]];
    const eastBeds = [[215, 34], [362, 44], [604, 47], [750, 46], [842, 28]];

    function ease(from, to, value) {
      const t = clamp((value - from) / (to - from), 0, 1);
      return t * t * (3 - 2 * t);
    }

    function lawnInset(u, v, start, end) {
      const corner = 18;
      const x = Math.abs(u - (start + end) / 2) - (end - start) / 2 + corner;
      const y = Math.abs(Math.abs(v) - 123) - 76 + corner;
      return corner - Math.hypot(Math.max(x, 0), Math.max(y, 0)) - Math.min(Math.max(x, y), 0);
    }

    function grassyBerm(u, depth, shapes, roughness) {
      let rise = 0;
      for (const [midU, midDepth, length, width, height] of shapes) {
        const along = (u - midU) / length;
        if (Math.abs(along) >= 1) continue;
        const across = (depth - midDepth - (u - midU) * 0.09) / width;
        const edge = along * along + across * across + (roughness - 0.5) * 0.27;
        rise = Math.max(rise, height * (1 - ease(0.1, 1, edge)));
      }
      return rise;
    }

    function flowerbed(u, v) {
      let edge;
      if (v > 217 && v < 239 && u >= 180 && u <= 872) {
        for (const [mid, length] of eastBeds) {
          const distance = Math.hypot((u - mid) / length, (v - 228) / 11);
          if (distance < 1) { edge = distance; break; }
        }
      } else if (u > 1144 && u < 1198 && Math.abs(v) > 62 && Math.abs(v) < 96) {
        const distance = Math.hypot((u - 1171) / 27, (Math.abs(v) - 79) / 15);
        if (distance < 1) edge = distance;
      }
      if (edge === undefined) return;
      if (edge > 0.83) return "bedTrim";
      if (edge > 0.69) return "bedSoil";
      return Math.cos(u / 8 + Math.abs(v) * 0.12) > 0.4 ? "bedPale" : "bedBloom";
    }

    function parkGround(u, v) {
      const across = Math.abs(v);
      const dense = noise(u / 108 + 7, v / 101);
      const margin = across - 224;
      const parkFall = -5 * ease(10, 97, margin);
      const risingNorth = u - 1064 + 1.46 * Math.max(0, -v - 361) + (dense - 0.5) * 65;
      const distant = ease(696, 891, u) * (1 - ease(-336, -132, v));
      const ridge = distant * (21 * ease(0, 142, risingNorth) + 31 * ease(87, 287, risingNorth));
      if (ridge > 0.4) {
        const rock = dense + noise(u / 44, v / 51) * 0.33;
        const exposed = risingNorth > 54 + 33 * dense && v < -463 && rock > 0.54;
        const material = exposed ? "limestone" : rock > 0.56 ? "slopeStone" : "foothill";
        return {z: parkFall + ridge, material};
      }
      if (across < 224) return {z: 0, material: "parkGrass"};
      if (v < -267 - 23 * dense) {
        if (v < -336 && v > -649 && (u < 337 || v < -481) && u > -5 && u < 840) {
          const lift = grassyBerm(u, -v, woodMounds, dense);
          if (lift > 0) {
            const canopy = noise(u / 47 + 4, v / 44);
            return {z: parkFall + lift, material: canopy > 0.53 ? "woodShade" : canopy > 0.37 ? "woodFloor" : "woodlandLitter"};
          }
        }
        const material = dense > 0.66 ? "woodShade" : dense > 0.33 ? "woodFloor" : "woodClearing";
        return {z: parkFall, material};
      }
      if (v > 386 && v < 746 && u > 0 && u < 984) {
        const rise = grassyBerm(u, v, meadowBanks, dense);
        if (rise > 0) {
          const sun = noise(u / 44 + 1, v / 55 - 6);
          return {z: parkFall + rise, material: sun > 0.55 ? "meadowBank" : sun > 0.38 ? "parkGrass" : "meadowRough"};
        }
      }
      const material = v > 345 + 46 * dense ? "meadow" : "parkGrass";
      return {z: parkFall, material};
    }

    function sample(u, v) {
      const across = Math.abs(v);
      if (u >= 335 && u <= 825 && v >= -459 && v <= -286) {
        const inner = Math.min(u - pondBounds.u0, pondBounds.u1 - u, v - pondBounds.v0, pondBounds.v1 - v);
        const landing = Math.abs(v + 373) < 11.5 && u < 362;
        if (landing && u >= 337) {
          const z = u < 345 ? 0 : u < 352 ? -cell : u < 357 ? -5 : -7.5;
          return {z, material: "pondLanding"};
        }
        if (inner >= 0) {
          const island = Math.hypot(u - 580, v + 374) / 31;
          if (island <= 1) return {z: -4, material: island > 0.76 ? "pondCoping" : "islandStone"};
          const shallow = inner < 13 || island < 1.16;
          const light = 2.8 + 1.4 * (noise(u / 95, v / 72) - 0.5);
          return {z: pondLevel, material: shallow ? "pondBright" : "pondWater", light};
        }
        return {z: 0, material: inner > -8 ? "pondCoping" : "gardenWalk"};
      }

      const towardFountain = u - fountainCenter[0];
      const fountain = Math.hypot(towardFountain, v);
      if (fountain <= 37) return {z: fountainLevel, material: "fountainWater"};
      if (towardFountain >= 31 && across < 15) return {z: fountainLevel, material: "canalWater"};
      if (fountain < 43 || (towardFountain >= 31 && across < 23)) return {z: 0, material: "fountainEdge"};
      if (fountain < 93) {
        const ring = fountain > 86 || (across > 55 && fountain > 75);
        return {z: 0, material: ring ? "fountainEdge" : "forecourt"};
      }
      if (towardFountain >= 66 && across < 48) return {z: 0, material: across > 44 ? "gravelEdge" : "gardenWalk"};

      if (u >= -35 && u < 74 && across <= 24) return {z: 0, material: "vestibule"};
      if (u >= 70 && u <= 1088 && across < 38) return {z: 0, material: across > 34 ? "gravelEdge" : "gravel"};
      if (u >= 64 && u <= 206 && across < 207 - 0.0014 * Math.max(0, u - 159) * across) {
        const border = u > 200 || across > 201;
        return {z: 0, material: border ? "gravelEdge" : "forecourt"};
      }

      const paths = footpaths(u, v);
      const path = paths.find(walk => walk.weight(u, v) > 0.18);
      if (path) {
        const z = path.material === "woodlandWalk" ? -2.5 * ease(253, 338, across) : 0;
        return {z, material: path.material};
      }

      const inset = Math.max(lawnInset(u, v, 212, 503), lawnInset(u, v, 539, 896), lawnInset(u, v, 929, 999));
      if (inset >= 0) {
        const grassLight = 3.2 + 0.78 * Math.cos(v / 16 + Math.sin(u / 117) * 0.22);
        return {z: 0, material: inset < 5 ? "lawnEdge" : "lawn", light: grassLight};
      }
      if (Math.hypot((u - 215) / 49, (v + 395) / 45) < 1) return {z: -cell, material: "woodClearing"};
      const blooms = flowerbed(u, v);
      if (blooms) return {z: 0, material: blooms};
      return parkGround(u, v);
    }

    function pavingLight(u, v, length, depth) {
      const row = Math.floor(v / depth);
      const along = u + (row & 1) * length / 2;
      const block = Math.floor(along / length);
      const joint = along - block * length < 1.9 || v - row * depth < 1.7;
      return (hash(block, row) - 0.5) * 1.65 - (joint ? 0.8 : 0);
    }

    const shadeSteps = [0.89, 0.932, 0.969, 1, 1.032, 1.066, 1.106];
    const terrain = {
      base: "land",
      color: colors.parkGrass,
      floorColor: colors.gravel,
      colors,
      shadeSteps,
      walkableMaterials,
      pondBounds,
      fountainCenter,
      shoreDatum,
      sample,
      isWater(u, v) { return waterMaterials.has(sample(u, v).material); },
      elevation(u, v) { return Math.round(sample(u, v).z / cell) * cell; },
      features: [{
        shape: "area",
        material: "lawn",
        level: 0,
        points: [[42, -197], [966, -197], [966, 197], [42, 197]]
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
            const texture = stone ? pavingLight(u, v, ...stone) : (noise(u / 51, v / 46) - 0.5) * 1.8;
            tops[i] = palette[material] + Math.round(light ?? 3 + texture);
          }
        }
        for (let row = 0; row < width; row++) for (let col = 0; col < width; col++) {
          const i = row * width + col, z = raw[i], m = names[tops[i]];
          const du = ((row + 1 < width ? raw[i + width] : z) - (row ? raw[i - width] : z)) / (2 * cell);
          const dv = ((col ? raw[i - 1] : z) - (col + 1 < width ? raw[i + 1] : z)) / (2 * cell);
          const wet = waterMaterials.has(m);
          const shade = wet ? 0 : clamp(Math.round((du * 0.72 - dv * 0.39) * 2.2), -2, 2);
          tops[i] = palette[m] + clamp(tops[i] - palette[m] + shade, 0, shadeSteps.length - 1);
          const side = m.startsWith("pond") || m === "fountainEdge" ? "pondWall" : m;
          faces[i] = palette[side] + clamp(2 + shade, 1, 4);
        }
        const surface = {
          ...renderer,
          drawStack(canvas, volume, angle, options) {
            return renderer.drawStack(canvas, volume, angle, {...options, surface: true});
          },
        };
        const baked = bakeFieldTerrain(surface, camera, grid, origin, heights, tops, highest, (_r, _c, i) => faces[i]);
        const waterColorSet = new Set([...values.pondWater, ...values.pondBright, ...values.fountainWater, ...values.canalWater]);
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

  function casertaAssets(terrain) {
    const assets = [], props = [];
    const colors = {
      trav: ["#a99e86", "#c7b99e", "#dfd4bc"],
      travLight: ["#bfb095", "#ded1b6", "#eee4ce"],
      travShade: ["#95866d", "#b1a188", "#cabba0"],
      stoneJoint: ["#857961", "#a09177", "#b8aa8e"],
      stucco: ["#a59276", "#c2ac8b", "#d6c3a4"],
      tile: ["#86513e", "#a66d53", "#bf8669"],
      tileDark: ["#75463a", "#945d49", "#ad765b"],
      tileLight: ["#985f4a", "#b77d60", "#ce9878"],
      hedge: ["#2a472a", "#3d613c", "#547c51"],
      boxwood: ["#375933", "#4c7545", "#65925b"],
      holmOak: ["#284228", "#3a5c39", "#51784e"],
      pineLeaf: ["#345232", "#4a6d45", "#638a5b"],
      trunk: ["#4d3b2e", "#6b5241", "#8b6d56"],
      marble: ["#b3a99a", "#d4c8b1", "#ece2cb"],
      limestone: ["#8a9085", "#abb1a5", "#c8cec1"],
      inner: ["#302924", "#473d35", "#61544a"],
      basinWater: ["#405e6a", "#64848c", "#8fa5a4"],
      oakTip: ["#3b5633", "#567648", "#769261"],
      meadowLeaf: ["#52653b", "#748a50", "#99aa6c"],
      seedHead: ["#8c7848", "#b39c66", "#d0bd88"],
    };

    // 1. Clipped Holm-Oak Green Wall (Parete Verde) segment
    {
      const m = casertaModel(1.4, 0, 0);
      m.box(-34, 34, -11, 11, 0, 16, "hedge", 4.5);
      m.box(-33.5, 33.5, -10.4, 10.4, 13.5, 18.5, "boxwood", 6);
      for (let i = 0; i < 7; i++) {
        const x = -28 + i * 9;
        for (const side of [-1, 1]) {
          m.oval(x, side * 7.4, 14 + (i % 3), 6.3, 4.4, 4.1, i % 3 === 2 ? "oakTip" : "boxwood");
          if (Math.abs(x) > 10) m.oval(x, side * 8.1, 7 + (i % 2), 6.2, 4.1, 7, "holmOak");
        }
      }
      // The leafy arch above the shaded topiary niche.
      for (const side of [-1, 1]) {
        m.oval(0, side * 10.4, 7, 8.9, 2.6, 6.3, "hedge");
        for (let x = -10; x <= 10; x += 4) {
          const z = 7.5 + 4.6 * Math.sqrt(Math.max(0, 1 - (x / 10) ** 2));
          m.oval(x, side * 10.8, z, 3.4, 2.1, 2.7, "boxwood");
        }
      }
      assets.push({label: "parete-verde", parts: m.parts, colors, lattice: true, bounds: {radius: 30, height: 18}});
    }

    // 2. Low Boxwood Hedge segment
    {
      const m = casertaModel(1.2, 0, 0);
      m.box(-28, 28, -5.3, 5.3, 0, 4.1, "holmOak", 3.1);
      for (let i = 0; i < 6; i++) {
        m.oval(-22 + i * 8.8, (i % 2 - .5) * 1.6, 3.1, 6.2, 5.1, 2.4, i % 3 ? "boxwood" : "oakTip");
      }
      assets.push({label: "boxwood-seg", parts: m.parts, colors, lattice: true, bounds: {radius: 28, height: 10}});
    }

    // 3. Travertine Garden Bench
    {
      const m = casertaModel(1.15, 0, 0);
      for (const x of [-15, 15]) {
        m.box(x - 3.8, x + 3.8, -3.8, 3.8, 0, 1.4, "stoneJoint");
        m.box(x - 2.9, x + 2.9, -3.2, 3.2, 1.4, 4.1, "travShade");
      }
      m.box(-20.4, 20.4, -4.25, 4.25, 3.8, 5.2, "travShade");
      m.box(-21, 21, -4.5, 4.5, 4.9, 6.2, "travLight");
      assets.push({label: "garden-bench", parts: m.parts, colors, lattice: true, bounds: {radius: 22, height: 10}});
    }

    // 4. Capolinea White Marble Bust Pillar
    {
      const m = casertaModel(1.15, 0, 0);
      m.box(-5.5, 5.5, -5.5, 5.5, 0, 2.8, "travShade");
      m.box(-3.8, 3.8, -3.8, 3.8, 2.8, 8.5, "trav");
      m.box(-4.6, 4.6, -4.6, 4.6, 8, 10.2, "travLight");
      m.oval(0, 0, 10.6, 2.9, 3.3, 1.6, "marble");
      m.oval(.3, 0, 13, 2.2, 2.3, 2.6, "marble");
      assets.push({label: "capolinea-bust", parts: m.parts, colors, lattice: true, bounds: {radius: 10, height: 16}});
    }

    // 5. Capolinea Alcove Wall Segment
    {
      const m = casertaModel(1.3, 0, 0);
      m.box(-30, 30, -7, 7, 0, 11.5, "trav");
      m.box(-30.5, 30.5, -7.4, 7.4, 0, 2.8, "travShade");
      m.box(-30.5, 30.5, -7.4, 7.4, 9.5, 11.2, "stoneJoint");
      m.box(-31, 31, -7.8, 7.8, 11, 13, "travLight");
      for (const side of [-1, 1]) {
        const face = casertaWall(m.box, side * 7, "v", side);
        for (const x of [-21, 0, 21]) {
          face(-.3, 1.0, x - 7.5, x + 7.5, 3.1, 8.6, "travShade");
          face(.2, 1.35, x - 6.0, x + 6.0, 3.8, 7.8, "trav");
          face(.6, 1.8, x - 9.6, x - 7.8, 2.3, 10.4, "travLight");
        }
      }
      assets.push({label: "capolinea-wall", parts: m.parts, colors, lattice: true, bounds: {radius: 28, height: 15}});
    }

    // 6. Castelluccia Octagonal Miniature Fort (inside Bosco Vecchio)
    {
      const m = casertaModel(1.5, 0, 0);
      m.taper(0, 0, 0, 20, 32, 31, 1.0, "stucco");
      m.taper(0, 0, 0, 3.5, 32.5, 32.5, 1.0, "travShade");
      m.taper(0, 0, 9.5, 1.8, 32, 32, 1.0, "stoneJoint");
      m.taper(0, 0, 17.2, 2.2, 32, 32.3, 1.0, "travShade");
      m.taper(0, 0, 19, 2.5, 33, 33, 1.0, "travLight");
      for (let i = 0; i < 16; i++) {
        const a = 2 * Math.PI * i / 16;
        const u = Math.cos(a) * 31.2, v = Math.sin(a) * 31.2;
        m.rod([u, v, 4.5], [u, v, 7.8], 1.8, i % 2 ? "stoneJoint" : "inner");
        m.rod([u, v, 12], [u, v, 15.4], 1.7, "inner");
      }
      m.box(28, 32.8, -4.6, 4.6, 0, 9, "inner");
      m.oval(31, 0, 8.6, 2.8, 4.5, 4.2, "inner");
      // 4 bastion corner turrets
      for (const aDeg of [45, 135, 225, 315]) {
        const a = aDeg * Math.PI / 180;
        const u = Math.cos(a) * 28, v = Math.sin(a) * 28;
        m.taper(u, v, 0, 23, 7, 6.5, 1.0, "trav");
        m.taper(u, v, 0, 2.7, 7.1, 7.1, 1.0, "travShade");
        m.taper(u, v, 20.2, 1.1, 7.3, 7.3, 1.0, "travShade");
        m.taper(u, v, 21.3, 2.2, 7.6, 7.6, 1.0, "travLight");
        const su = u + Math.cos(a) * 6.8, sv = v + Math.sin(a) * 6.8;
        m.rod([su, sv, 7], [su, sv, 11.4], 1.6, "inner");
        m.rod([su, sv, 15], [su, sv, 18.4], 1.5, "inner");
      }
      // Central Torre Pernesta tower
      m.taper(0, 0, 20, 14, 15, 14.5, 1.0, "trav");
      m.taper(0, 0, 20, 2, 15.4, 15.4, 1.0, "travShade");
      for (let i = 0; i < 8; i++) {
        const a = 2 * Math.PI * i / 8;
        const u = Math.cos(a) * 14.8, v = Math.sin(a) * 14.8;
        m.rod([u, v, 24], [u, v, 29.8], 1.8, "inner");
      }
      m.taper(0, 0, 32, 2, 15.8, 15.8, 1.0, "travLight");
      m.taper(0, 0, 34, 6.5, 16, 2, 1.0, "tile");
      m.taper(0, 0, 34, 1.8, 16.5, 13.2, 1.0, "tileDark");
      m.taper(0, 0, 38.8, 1.9, 5.6, 2, 1.0, "tileLight");
      assets.push({label: "castelluccia", parts: m.parts, colors, lattice: true, bounds: {radius: 30, height: 32}});
    }

    // 7. Peschiera Grande Central Island Classical Tempietto
    {
      const m = casertaModel(1.35, 0, 0);
      m.taper(0, 0, 0, 1.7, 14, 14, 1.0, "travShade");
      m.taper(0, 0, 1.7, 1.8, 12.5, 12.5, 1.0, "travLight");
      m.taper(0, 0, 3, 10.8, 5.1, 5.1, 1.0, "inner");
      for (let i = 0; i < 8; i++) {
        const a = 2 * Math.PI * i / 8;
        const u = Math.cos(a) * 10, v = Math.sin(a) * 10;
        m.taper(u, v, 3, 2, 2.35, 1.8, 1.0, "travShade");
        m.taper(u, v, 4.5, 7.7, 1.7, 1.45, 1.0, "marble");
        m.taper(u, v, 12, 1.9, 1.7, 2.4, 1.0, "trav");
      }
      m.taper(0, 0, 13.3, 1.5, 12.5, 12.5, 1.0, "travShade");
      m.taper(0, 0, 14.5, 1.5, 13, 12.5, 1.0, "travLight");
      m.taper(0, 0, 16, 5.5, 11.5, 2, 1.0, "tile");
      m.taper(0, 0, 16, 1.5, 12, 9, 1.0, "tileDark");
      m.taper(0, 0, 19.5, 2.1, 5.6, 2, 1.0, "tileLight");
      assets.push({label: "tempietto", parts: m.parts, colors, lattice: true, bounds: {radius: 16, height: 22}});
    }

    // 8. Peschiera Grande Stone Coping Segment
    {
      const m = casertaModel(1.4, 0, 0);
      m.box(-34, 34, -5.5, 5.5, 0, 11, "trav");
      m.box(-34, 34, -5.6, 5.6, 1, 3.6, "travShade");
      for (let x = -32; x < 33; x += 10.2) {
        const tail = Math.min(34, x + 8.4);
        m.box(x, tail, -5.9, -4.4, 4.8, 9, "travLight");
        m.box(x, tail, 4.4, 5.9, 4.8, 9, "travLight");
      }
      m.box(-34, 34, -5.9, 5.9, 8.6, 10.4, "stoneJoint");
      m.box(-34.5, 34.5, -6.2, 6.2, 10, 12, "travLight");
      assets.push({label: "pond-coping", parts: m.parts, colors, lattice: true, bounds: {radius: 30, height: 14}});
    }

    // 9. Mediterranean Umbrella Stone Pine (Pinus pinea)
    {
      const m = casertaModel(1.3, 0, 0);
      m.taper(0, 0, 0, 26, 2.8, 2.0, 1.0, "trunk");
      for (const [x, y, z, tone] of [[-7, -5, 27, "holmOak"], [7, -5, 30, "pineLeaf"], [6, 7, 29, "pineLeaf"], [-6, 5, 31, "oakTip"]]) {
        m.rod([0, 0, 17], [x, y, z], 1.6, "trunk");
        m.oval(x, y, z, 10.3, 9.8, 5.1, tone);
      }
      m.oval(0, 0, 32, 10.7, 10.2, 4.9, "pineLeaf");
      assets.push({label: "stone-pine", parts: m.parts, colors, bounds: {radius: 18, height: 32}});
    }

    // 10. Holm Oak (Quercus ilex)
    {
      const m = casertaModel(1.3, 0, 0);
      m.taper(0, 0, 0, 14, 3.0, 2.2, 1.0, "trunk");
      for (const [x, y, z, tone] of [[-6, 5, 21, "hedge"], [7, -5, 22, "holmOak"], [-5, -4, 24, "holmOak"], [5, 6, 25, "oakTip"]]) {
        m.rod([0, 0, 8], [x, y, z], 1.8, "trunk");
        m.oval(x, y, z, 10.2, 8.9, 7.5, tone);
      }
      m.oval(0, 0, 27, 10, 9.4, 6.5, "holmOak");
      assets.push({label: "holm-oak", parts: m.parts, colors, bounds: {radius: 18, height: 28}});
    }

    // Old evergreen oaks, open-grown umbrella pines and understory share the park's edges.
    {
      const m = casertaModel(1.35, 0, 0);
      m.taper(0, 0, 0, 30, 5.0, 3.1, 1.0, "trunk");
      m.rod([0, 0, 13], [-12, 6, 31], 2.7, "trunk");
      m.rod([0, 0, 16], [13, -7, 34], 2.4, "trunk");
      m.oval(-13, 4, 33, 16, 15, 11, "hedge");
      m.oval(12, -6, 36, 19, 16, 11, "holmOak");
      m.oval(0, 10, 38, 15, 14, 10, "holmOak");
      m.oval(-4, -1, 44, 17, 13, 10, "oakTip");
      assets.push({label: "bosco-oak", parts: m.parts, colors, bounds: {radius: 27, height: 43}});
    }
    {
      const m = casertaModel(1.3, 0, 0);
      m.taper(0, 0, 0, 32, 3.6, 2.3, 1.0, "trunk");
      m.rod([0, 0, 18], [-12, 4, 33], 2.0, "trunk");
      m.rod([0, 0, 18], [14, -4, 34], 2.1, "trunk");
      m.oval(-12, 3, 34, 16, 13, 7, "pineLeaf");
      m.oval(12, -3, 36, 16, 14, 7, "pineLeaf");
      m.oval(4, 3, 40, 18, 13, 6.5, "oakTip");
      assets.push({label: "garden-pine", parts: m.parts, colors, bounds: {radius: 26, height: 38}});
    }
    {
      const m = casertaModel(1, 0, 0);
      m.oval(-8, 0, 4, 10, 8, 4, "hedge");
      m.oval(2, 3, 6, 11, 8, 6, "oakTip");
      m.oval(12, -4, 4, 8, 7, 4, "meadowLeaf");
      assets.push({label: "park-understory", parts: m.parts, colors, surface: true, bounds: {radius: 22, height: 14}});
    }
    {
      const m = casertaModel(1, 0, 0);
      for (const [u, v, lean, h] of [[-9, 1, -3, 5], [-3, -4, -1, 10], [2, 3, 2, 7], [8, -2, 2, 11]]) {
        m.rod([u, v, 0], [u + lean, v + 1, h], 1.3, "meadowLeaf");
        if (h > 7) m.oval(u + lean, v + 1, h, 1.8, 1.5, 1.5, "seedHead");
      }
      assets.push({label: "meadow-seedheads", parts: m.parts, colors, surface: true, bounds: {radius: 16, height: 13}});
    }

    // 11. Monti Tifatini Limestone Crag
    {
      const m = casertaModel(1.7, 0, 0);
      m.taper(0, 0, 0, 18, 26, 16, 0.8, "limestone");
      m.taper(-5, 3, 12, 12, 14, 4, 0.75, "limestone");
      assets.push({label: "crag", parts: m.parts, colors, bounds: {radius: 22, height: 24}});
    }

    // 12. Fontana Margherita Stone Basin Rim & Basket Sculpture (behind ally fort at u=1088)
    {
      const m = casertaModel(1.35, 0, 0);
      for (let i = 0; i < 28; i++) {
        const a = 2 * Math.PI * i / 28, b = 2 * Math.PI * (i + 1) / 28;
        const p = [Math.cos(a) * 37, Math.sin(a) * 37];
        const q = [Math.cos(b) * 37, Math.sin(b) * 37];
        m.rod([...p, 2], [...q, 2], 3.8, "travShade");
        m.rod([...p, 5.9], [...q, 5.9], 2.7, i % 4 === 1 ? "trav" : "travLight");
      }
      m.taper(0, 0, 0, 3.8, 10, 8.2, 1.0, "travShade");
      m.taper(0, 0, 3.8, 7.5, 6.8, 4.5, 1.0, "trav");
      m.taper(0, 0, 10.8, 4, 6.5, 11, 1.0, "marble");
      for (let i = 0; i < 8; i++) {
        const a = 2 * Math.PI * i / 8;
        m.rod([Math.cos(a) * 7, Math.sin(a) * 7, 11.4], [Math.cos(a) * 9.8, Math.sin(a) * 9.8, 14.5], 1.5, "travShade");
      }
      m.oval(0, 0, 14.8, 11, 11, 1.8, "marble");
      m.oval(0, 0, 15.8, 7.9, 7.9, 1.1, "basinWater");
      assets.push({label: "margherita", parts: m.parts, colors, lattice: true, bounds: {radius: 35, height: 20}});
    }

    // --- Placement across the 3 regions + north axis ---
    // Cluster 1: 奥 (-v, West side)
    for (const pu of [145, 225, 305]) {
      props.push({label: "parete-verde", at: [[pu, -262, 1.38, casertaHeading, null, 1, terrain.elevation(pu, -262)]]});
    }
    props.push({label: "castelluccia", at: [[215, -395, 1.5, casertaHeading, null, 1, terrain.elevation(215, -395)]]});
    for (const [tu, tv, sz] of [
      [135, -335, 1.28], [150, -455, 1.35], [280, -345, 1.22],
      [295, -440, 1.32], [345, -395, 1.25], [85, -405, 1.22],
    ]) {
      props.push({label: "holm-oak", at: [[tu, tv, sz, casertaHeading, null, 1, terrain.elevation(tu, tv)]]});
    }
    // Peschiera Grande Coping segments & Central Tempietto
    for (let pu = 385; pu <= 775; pu += 78) {
      props.push({label: "pond-coping", at: [[pu, -298, 1.38, casertaHeading, null, 1, -10]]});
      props.push({label: "pond-coping", at: [[pu, -449, 1.38, casertaHeading, null, 1, -10]]});
    }
    for (const pv of [-331, -415]) {
      props.push({label: "pond-coping", at: [[344, pv, 1.25, casertaHeading + 90, null, 1, -10]]});
    }
    for (const pv of [-342, -406]) {
      props.push({label: "pond-coping", at: [[816, pv, 1.25, casertaHeading + 90, null, 1, -10]]});
    }
    props.push({label: "tempietto", at: [[580, -374, 1.32, casertaHeading, null, 1, -4]]});
    for (const [tu, tv, sz] of [[430, -480, 1.2], [540, -485, 1.3], [665, -482, 1.25], [780, -478, 1.2]]) {
      props.push({label: "holm-oak", at: [[tu, tv, sz, casertaHeading, null, 1, terrain.elevation(tu, tv)]]});
    }
    for (const [cu, cv, sz, downslope = 0] of [[775, -607, 1.65, 10], [842, -563, 1.8, 10], [960, -620, 1.7], [1120, -595, 1.6]]) {
      const floor = terrain.elevation(cu - downslope, cv + downslope * 0.6);
      props.push({label: "crag", at: [[cu, cv, sz, casertaHeading, null, 1, floor]]});
    }

    // Cluster 2: 手前左 (+v, East-South)
    for (const pu of [180, 250, 320, 390]) {
      props.push({label: "boxwood-seg", at: [[pu, 250, 1.15, casertaHeading, null, 1, terrain.elevation(pu, 250)]]});
      props.push({label: "parete-verde", at: [[pu, 310, 1.22, casertaHeading, null, 1, terrain.elevation(pu, 310)]]});
    }
    props.push({label: "garden-bench", at: [[290, 274, 1.15, casertaHeading, null, 1, terrain.elevation(290, 274)]]});
    for (const [tu, tv, sz] of [[115, 372, 1.2], [218, 395, 1.32], [328, 388, 1.26], [428, 408, 1.22]]) {
      props.push({label: "stone-pine", at: [[tu, tv, sz, casertaHeading, null, 1, terrain.elevation(tu, tv)]]});
    }

    // Cluster 3: 手前右 (+v, East-North / Capolinea)
    for (const pu of [550, 625, 700, 775]) {
      props.push({label: "boxwood-seg", at: [[pu, 250, 1.15, casertaHeading, null, 1, terrain.elevation(pu, 250)]]});
    }
    for (const pu of [580, 655, 730, 805]) {
      props.push({label: "capolinea-wall", at: [[pu, 308, 1.25, casertaHeading, null, 1, terrain.elevation(pu, 308)]]});
    }
    for (const bu of [570, 645, 720, 795, 870]) {
      props.push({label: "capolinea-bust", at: [[bu, 282, 1.15, casertaHeading, null, 1, terrain.elevation(bu, 282)]]});
    }
    for (const [tu, tv, sz] of [[595, 388, 1.25], [710, 402, 1.32], [825, 390, 1.24], [935, 378, 1.28]]) {
      props.push({label: "stone-pine", at: [[tu, tv, sz, casertaHeading, null, 1, terrain.elevation(tu, tv)]]});
    }

    function plant(label, positions) {
      props.push({label, at: positions.map(([u, v, size, angle = casertaHeading]) =>
        [u, v, size, angle, null, 1, terrain.elevation(u, v)])});
    }
    plant("bosco-oak", [[58, -377, 1.30, 292], [81, -445, 1.39], [126, -465, 1.17, 328],
      [177, -530, 1.43], [273, -479, 1.46, 295], [320, -511, 1.37], [365, -530, 1.22, 328],
      [427, -525, 1.38], [493, -561, 1.59, 292], [553, -547, 1.31], [616, -533, 1.52, 332],
      [699, -550, 1.55], [748, -520, 1.22, 325], [811, -534, 1.54], [857, -500, 1.22, 294]]);
    plant("holm-oak", [[105, -367, 0.83], [117, -427, 0.95, 328], [109, -483, 1.09],
      [263, -410, 0.91, 288], [294, -511, 0.87], [400, -509, 0.93], [471, -509, 0.96],
      [581, -522, 0.89, 287], [660, -517, 0.94], [720, -532, 0.86, 330], [799, -505, 0.98]]);
    plant("garden-pine", [[158, 470, 1.11, 287], [213, 533, 1.38], [308, 469, 0.97, 337],
      [378, 543, 0.99, 297], [462, 576, 1.38], [519, 623, 0.95, 325], [526, 520, 1.0, 296],
      [611, 537, 1.29], [671, 589, 1.04, 327], [743, 604, 1.14, 290], [766, 516, 1.24],
      [842, 552, 1.05, 333], [892, 477, 1.04, 319]]);
    plant("park-understory", [[52, -408, 1.12], [75, -425, 0.89], [101, -479, 1.22], [116, -454, 0.98],
      [266, -432, 0.90], [278, -451, 1.10], [303, -470, 0.97], [329, -490, 1.22],
      [390, -505, 1.03], [478, -535, 1.20], [520, -505, 0.96], [583, -513, 1.22],
      [623, -510, 0.99], [677, -531, 1.09], [720, -504, 1.15], [794, -497, 1.07], [837, -493, 0.98],
      [123, 508, 1.05], [165, 512, 0.92], [214, 565, 1.18], [249, 531, 1.17], [285, 511, 0.90],
      [388, 568, 1.12], [416, 553, 0.95], [429, 617, 1.20], [493, 592, 1.0], [535, 575, 1.13],
      [596, 568, 0.94], [627, 591, 1.13], [686, 557, 1.05], [729, 634, 1.10], [769, 566, 1.19],
      [819, 524, 0.93], [867, 538, 1.02]]);
    plant("meadow-seedheads", [[125, 486, 0.95], [145, 509, 1.05], [190, 526, 0.88], [222, 586, 1.03],
      [245, 555, 0.87], [283, 552, 1.09], [311, 524, 0.97], [390, 589, 1.12], [412, 604, 1.01],
      [452, 609, 0.93], [477, 630, 1.08], [530, 611, 0.92], [585, 590, 0.97], [608, 625, 1.11],
      [654, 605, 1.0], [699, 614, 0.90], [741, 572, 1.10], [780, 592, 1.05], [822, 568, 0.91]]);

    // North-Axis Landmark behind Ally Fort: Fontana Margherita
    plant("capolinea-bust", [[1153, -86, 0.85], [1153, 86, 0.85]]);
    props.push({label: "margherita", at: [[1088, 0, 1.32, casertaHeading, null, 1, -6]]});

    return {assets, props};
  }

  function casertaFrames(renderer, fallback, assets) {
    const slots = ["iv", "ash", "ink", "red", "sun", "apr", "tea", "pink", "sea", "sky", "ice", "lil", "plum",
      "moss", "lime", "wood", "clay", "slate", "deep", "steel", "foam", "gold", "gum", "berry", "tan"];
    const palettes = new Map();
    function paint(parts, colors) {
      if (!colors) return {parts};
      if (!palettes.has(colors)) {
        const entries = Object.entries(colors);
        if (entries.length > slots.length) throw new RangeError("カゼルタの色数が上限を超えました");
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

  function casertaFortStamp(renderer, camera, fort, paint) {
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

  function casertaWaterMotion(ground, camera, terrain) {
    const yaw = camera.heading * Math.PI / 180, sin = Math.sin(yaw), cos = Math.cos(yaw);
    const {pitch} = camera;
    const frac = x => x - Math.floor(x);
    const {u0, u1, v0, v1, z: pondZ} = terrain.pondBounds;
    const [fu, fv, fz] = terrain.fountainCenter;
    return (ctx, view, seconds) => {
      if (seconds === null) return;
      const mask = ground.waterMask(view);
      const {width, height, scale, middle} = view;
      ctx.save();
      ctx.fillStyle = "#a5d3de";
      // Peschiera Grande water shimmer ripples
      for (let i = 0; i < 42; i++) {
        const wu = u0 + 18 + (u1 - u0 - 36) * frac(i * 0.618 + seconds * 0.04);
        const wv = v0 + 14 + (v1 - v0 - 28) * frac(i * 0.371);
        for (let k = 0; k < 4; k++) {
          const x = Math.round(width / 2 + (-(wu + k * 2 - 500) * sin - wv * cos) * scale);
          const y = Math.round(middle + (((wu + k * 2 - 500) * cos - wv * sin) * pitch - pondZ) * scale);
          if (x < 0 || x >= width || y < 0 || y >= height || !mask.pixels[y * width + x]) continue;
          ctx.globalAlpha = 0.42 * Math.sin(Math.PI * (k + 0.5) / 4);
          ctx.fillRect(x, y, 1, 1);
        }
      }
      // Fontana Margherita & Via d'Acqua canal ripples
      for (let i = 0; i < 20; i++) {
        const t = frac(seconds * 0.28 + i / 20);
        const wu = fu + 38 + t * 520;
        const wv = (frac(i * 0.73) - 0.5) * 18;
        const x = Math.round(width / 2 + (-(wu - 500) * sin - wv * cos) * scale);
        const y = Math.round(middle + (((wu - 500) * cos - wv * sin) * pitch - fz) * scale);
        if (x < 0 || x >= width || y < 0 || y >= height || !mask.pixels[y * width + x]) continue;
        ctx.globalAlpha = 0.55 * Math.sin(Math.PI * t);
        ctx.fillRect(x, y, Math.max(1, Math.round(scale)), 1);
      }
      ctx.restore();
    };
  }

  const fort = casertaPalace();
  const {terrain} = casertaTerrain();

  registerRegionalField({
    country: "eu",
    id: 23,
    key: "italy",
    place: "イタリア",
    name: "カゼルタ宮殿と王立公園パルテール",
    site: "カンパニア州カゼルタ市、カゼルタ宮殿北側ファサードおよび王立公園大パルテール",
    landmark: "カゼルタ宮殿北側の中央馬車通しアーチ門",
    description: "カゼルタ宮殿北側の中央アーチ門を抜けると、大パルテールの中央を一本の白砂利道が通る。左右の芝地を横切る短い園路は、東の外周路と、西のボスコ・ヴェッキオへ続く。森の園路はカステルッチャや、石積みの岸と円い島をもつペスキエーラ・グランデへ通じる。中央道の先では円形の前庭を経てマルゲリータ噴水に着き、そこから北の山稜に向かって水の道が伸びる。戦場では庭園内の距離を縮めている。",
    sources: [
      ["カゼルタ宮殿・王立公園と大パルテール", "https://reggiadicaserta.cultura.gov.it/scopri-il-complesso/parco-reale/"],
      ["カゼルタ宮殿・ペスキエーラ・グランデの池と円島", "https://reggiadicaserta.cultura.gov.it/scopri-il-complesso/peschiera-grande/"],
      ["カゼルタ宮殿・マルゲリータ噴水と水の道の起点", "https://reggiadicaserta.cultura.gov.it/scopri-il-complesso/fontana-margherita/"],
      ["カゼルタ宮殿・王立公園の園路と高低差", "https://reggiadicaserta.cultura.gov.it/wp-content/uploads/2025/10/PEBA-Portfolio.pdf#page=22"],
      ["Regione Campania SIT・CTR 2020 / DTM 標高データ", "https://sit.regione.campania.it/"],
      ["Geoportale Nazionale (MASE)・ティファティーニ山地地形", "https://gn.mase.gov.it/"],
      ["Copernicus DEM GLO-30・広域標高照合", "https://doi.org/10.5270/esa-c5d3d65"],
    ],
    terrain,
    fort: fort.parts,
    fortScale: fort.unit,
    build(art, {renderer, model, sceneryFrame}) {
      const camera = art.camera;
      const ground = terrain.build(renderer, camera);
      const {assets, props} = casertaAssets(terrain);
      const {frame, paint, models} = casertaFrames(renderer, sceneryFrame, assets);
      let baseZ;
      const support = {...ground, elevation(u, v) { return baseZ ?? ground.elevation(u, v); }};
      const scene = createFieldScenery(support, frame, terrain.color, camera.pitch);
      for (const item of models.values()) model(item.label, item.parts, item.angle ?? camera.heading, item.surface);
      for (const prop of props) for (const [pu, pv, size, angle = prop.angle ?? camera.heading, motion = prop.motion, stretch, z] of prop.at) {
        baseZ = z;
        scene.place(prop.label, pu, pv, size, angle, motion, stretch);
      }
      baseZ = undefined;
      const water = casertaWaterMotion(ground, camera, terrain);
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
        drawEnemyFort: casertaFortStamp(renderer, camera, fort, paint),
      };
    },
  });

})();
