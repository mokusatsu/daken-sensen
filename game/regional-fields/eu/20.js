"use strict";

(() => {

  const esterhazyHeading = 309;
  const esterhazySill = 76;

  function esterhazyModel(unit, originU, originV) {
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

  function esterhazyWall(box, edge, axis = "u", outward = 1) {
    return (low, high, a, b, z0, z1, material) => {
      const start = edge + Math.min(low * outward, high * outward);
      const end = edge + Math.max(low * outward, high * outward);
      if (axis === "u") box(start, end, a, b, z0, z1, material);
      else box(a, b, start, end, z0, z1, material);
    };
  }

  function esterhazyWindow(face, center, lower, upper, half, arched = false, trim = "stoneTrim") {
    const a = center - half, b = center + half;
    const spring = arched ? upper - 4 : upper;
    face(-.7, 1.9, a - 1.8, b + 1.8, lower - 1.4, spring, trim);
    face(.7, 2.5, a, b, lower, spring, "windowShade");
    face(1.2, 2.9, a + 1.3, b - 1.3, lower + 1.4, spring, "glass");
    if (arched) {
      for (let x = -half - 1.8; x < half + 1.8; x += 2) {
        const mid = x + 1;
        const rise = Math.sqrt(Math.max(0, 1 - (mid / (half + 1.8)) ** 2)) * 5.6;
        face(-.7, 2.1, center + x, Math.min(center + x + 2.1, b + 1.8), spring, spring + rise, trim);
      }
      for (let x = -half; x < half; x += 2) {
        const mid = x + 1;
        const rise = Math.sqrt(Math.max(0, 1 - (mid / half) ** 2)) * 4;
        face(1.4, 2.7, center + x, Math.min(center + x + 2, b), spring - 1, spring + rise, "windowShade");
      }
    } else {
      face(.6, 2.5, a - 2.1, b + 2.1, upper - .5, upper + 1.5, trim);
    }
    face(.7, 2.7, a - 2.1, b + 2.1, lower - 2.4, lower - .3, trim);
    face(1.8, 3.0, center - .8, center + .8, lower + .3, spring - .3, "sash");
    face(1.8, 3.0, a, b, (lower + spring) / 2 - .7, (lower + spring) / 2 + .7, "sash");
  }

  function esterhazyPilaster(face, center, low, high, trim = "stoneTrim") {
    face(-.6, 1.4, center - 2.4, center + 2.4, low, high, trim);
    for (let z = low + 2; z < high - 4; z += 7) {
      face(.3, 2.2, center - 3.1, center + 3.1, z, z + 4.9, trim);
    }
    face(.3, 2.4, center - 3.6, center + 3.6, high - 3.1, high, trim);
  }

  function esterhazyRoofCourse(box, a, b, c, d, low, high, material, dark, light) {
    box(a, b, c, d, low, high, material);
    // Slate and tile lengths on each exposed course, staggered at the hips.
    for (let x = c; x < d; x += 13) {
      const tail = Math.min(d, x + 9 + Math.sin(x * .41 + high) * 2);
      const tone = Math.sin(x * 1.31 + high * .76) > .25 ? dark : light;
      box(a, a + Math.min(4, (b - a) / 2), x, tail, high - 1.8, high + .2, tone);
      box(b - Math.min(4, (b - a) / 2), b, x, tail, high - 1.8, high + .2, tone);
    }
    for (let x = a + 3; x < b - 2; x += 12) {
      const tone = Math.cos(x * .69 + high) > .18 ? dark : light;
      const tail = Math.min(b, x + 8.5);
      box(x, tail, c, c + Math.min(3.8, (d - c) / 2), high - 1.8, high + .2, tone);
      box(x, tail, d - Math.min(3.8, (d - c) / 2), d, high - 1.8, high + .2, tone);
    }
  }

  function esterhazyPalace() {
    // Esterházy Palace South Garden Facade centered at (u=-12, v=0), Sala Terrena garden portal open at sill u=76.
    const u = -12, v = 0, unit = 1.7;
    const {parts, box, oval, taper} = esterhazyModel(unit, u, v);
    const colors = {
      cream: ["#a99f89", "#cbbda0", "#e0d4b8"],
      ochre: ["#b5a178", "#d5bd8b", "#e6d09e"],
      stoneTrim: ["#b8ad96", "#d9cdb4", "#f0e7d2"],
      masonry: ["#9c9078", "#b6a58a", "#d0bfa1"],
      slateRoof: ["#494746", "#686461", "#827c75"],
      slateDark: ["#404143", "#565554", "#716c65"],
      slateLight: ["#55504c", "#77706a", "#94897d"],
      tile: ["#7e5145", "#a26b55", "#b98169"],
      tileDark: ["#6d443e", "#8f5a4d", "#ad735e"],
      tileLight: ["#8c5a4a", "#b27a62", "#c79172"],
      gold: ["#b38d2b", "#d8b044", "#f3cf68"],
      inner: ["#2f2924", "#463d35", "#605449"],
      windowShade: ["#373c39", "#4e524b", "#69695b"],
      glass: ["#3f5056", "#596a6d", "#768685"],
      sash: ["#91836d", "#b4a387", "#cbc0a5"],
    };

    // 1. Rear Cour d'Honneur Horseshoe Wings (behind u=20)
    box(-145, -92, -162, 162, 0, 42, "cream");
    box(-146, -91, -163, 163, 0, 4, "masonry");
    box(-146, -91, -163, 163, 18, 21, "stoneTrim");
    box(-146, -91, -163, 163, 38, 40, "masonry");
    box(-146, -91, -163, 163, 40, 43.5, "stoneTrim");
    for (const [edge, outward] of [[-145, -1], [-92, 1]]) {
      const face = esterhazyWall(box, edge, "u", outward);
      for (let vw = -150; vw < 158; vw += 23) {
        esterhazyWindow(face, vw, 6, 15, 4.7, true);
        esterhazyWindow(face, vw, 25, 35, 4.7);
      }
    }
    for (let k = 0; k < 4; k++) {
      esterhazyRoofCourse(box, -141 + k * 4.5, -96 - k * 4.5, -158 + k * 3, 158 - k * 3, 43.5 + k * 2.2, 46.5 + k * 2.2, "slateRoof", "slateDark", "slateLight");
    }
    for (const [va, vb] of [[-216, -164], [164, 216]]) {
      box(-110, 14, va, vb, 0, 38, "ochre");
      box(-110.8, 14.8, va - .8, vb + .8, 0, 4.4, "masonry");
      box(-111, 15, va - 1, vb + 1, 18.5, 21, "stoneTrim");
      box(-111, 15, va - 1, vb + 1, 34.8, 37, "masonry");
      box(-111, 15, va - 1, vb + 1, 36.5, 39.2, "stoneTrim");
      for (const [edge, outward] of [[va, -1], [vb, 1]]) {
        const face = esterhazyWall(box, edge, "v", outward);
        for (let wu = -96; wu <= 2; wu += 21) {
          esterhazyWindow(face, wu, 6, 15, 4.5, true);
          esterhazyWindow(face, wu, 24, 32, 4.5);
        }
        esterhazyPilaster(face, -106, 0, 35);
      }
      for (let k = 0; k < 3; k++) {
        esterhazyRoofCourse(box, -106 + k * 3, 11 - k * 3, va + 3 + k * 3, vb - 3 - k * 3, 39.2 + k * 2.1, 41.8 + k * 2.1, "slateRoof", "slateDark", "slateLight");
      }
    }

    // 2. Main South Rococo Wings (v=-196..-64 and +64..+196) + End Pavilions (v=±196..±236)
    for (const [va, vb] of [[-196, -64], [64, 196]]) {
      box(14, 74, va, vb, 0, 42, "ochre");
      box(14, 75.4, va, vb, 0, 3.5, "masonry");
      box(14, 75.5, va, vb, 19, 22, "stoneTrim");
      box(14, 75.5, va, vb, 37.5, 40.2, "masonry");
      box(14, 76, va, vb, 40, 43.5, "stoneTrim");
      const face = esterhazyWall(box, 74);
      for (let vw = va + 14; vw <= vb - 14; vw += 20) {
        esterhazyWindow(face, vw, 5, 15.6, 4.4, true);
        esterhazyWindow(face, vw, 25, 35.6, 4.5);
      }
      for (const side of [va + 3.5, vb - 3.5]) esterhazyPilaster(face, side, 4, 39);
      for (const [edge, outward] of [[va, -1], [vb, 1]]) {
        const shortFace = esterhazyWall(box, edge, "v", outward);
        for (const wu of [29, 49, 64]) {
          esterhazyWindow(shortFace, wu, 6, 15, 4.2, true);
          esterhazyWindow(shortFace, wu, 25, 35, 4.2);
        }
      }
      for (let k = 0; k < 4; k++) {
        esterhazyRoofCourse(box, 18 + k * 4.5, 70 - k * 4.5, va + 2, vb - 2, 43.5 + k * 2.5, 46.5 + k * 2.5, "slateRoof", "slateDark", "slateLight");
      }
      box(40.5, 47.5, va + 6, vb - 6, 53.5, 55.2, "slateDark");
    }
    for (const [va, vb] of [[-236, -196], [196, 236]]) {
      box(0, 62, va, vb, 0, 46, "cream");
      box(-.8, 62.8, va - .8, vb + .8, 0, 4.4, "masonry");
      box(-.8, 62.8, va - .8, vb + .8, 20, 22.4, "stoneTrim");
      box(-1, 63, va - 1, vb + 1, 42.3, 45, "masonry");
      box(-1, 63, va - 1, vb + 1, 44.5, 47.5, "stoneTrim");
      const vc = (va + vb) / 2;
      const front = esterhazyWall(box, 62);
      esterhazyWindow(front, vc, 6, 17, 5.7, true);
      esterhazyWindow(front, vc, 26, 37, 5.7, true);
      for (const center of [va + 4, vb - 4]) esterhazyPilaster(front, center, 4.4, 42);
      for (const [edge, outward] of [[va, -1], [vb, 1]]) {
        const side = esterhazyWall(box, edge, "v", outward);
        for (const wu of [12, 31, 50]) {
          esterhazyWindow(side, wu, 6, 17, 4.7, true);
          esterhazyWindow(side, wu, 26, 37, 4.7);
        }
        for (const center of [3, 59]) esterhazyPilaster(side, center, 4, 42);
      }
      for (let k = 0; k < 4; k++) {
        esterhazyRoofCourse(box, 4 + k * 4, 58 - k * 4, va + 3 + k * 3, vb - 3 - k * 3, 47.5 + k * 2.6, 50.5 + k * 2.6, "tile", "tileDark", "tileLight");
      }
      box(26, 36, vc - 6, vc + 6, 57.3, 59.1, "tileDark");
    }

    // 3. Central Projecting Sala Terrena Pavilion (Open Central Arch at v=-20..+20, z=0..22!)
    // Flanking curved stairway piers & vestibule walls
    box(-38, 22, -62, 62, 0, 27, "inner");
    for (const [va, vb] of [[-64, -21], [21, 64]]) {
      box(22, 77, va, vb, 0, 28, "stoneTrim");
      box(75.5, 78.2, va + 3, vb - 3, 0, 4, "cream"); // Horseshoe grand stair sweep piers
      const front = esterhazyWall(box, 76.5);
      for (let z = 4.8; z < 21; z += 6) front(-.5, .8, va + 1, vb - 1, z, z + 1.8, "masonry");
      esterhazyWindow(esterhazyWall(box, 75.5), (va + vb) / 2, 7, 20, 6, true);
      for (const a of [va + 3.5, vb - 3.5]) front(0, 1.7, a - 2.3, a + 2.3, 0, 28, "cream");
    }
    // Arch spandrel & Upper State Hall / Music Hall above portal (z=22..60)
    box(22, 77.5, -23, 23, 22, 28, "stoneTrim");
    // Segmental arch crown and separate jambs above the Sala Terrena carriage opening.
    for (let x = -23; x < 23; x += 3.8) {
      const rise = 4.3 * Math.sqrt(Math.max(0, 1 - ((x + 1.9) / 23) ** 2));
      box(76.1, 78.2, x, Math.min(23, x + 3.1), 22 + rise, 24.4 + rise, "cream");
    }
    box(76.8, 78.5, -2.5, 2.5, 25, 29.5, "stoneTrim");
    box(12, 74, -62, 62, 28, 58, "cream");
    box(11.5, 74.7, -62.5, 62.5, 29, 31, "masonry");
    box(11, 75.5, -63, 63, 53, 56.5, "masonry");
    box(11, 75.5, -63, 63, 56, 60.5, "stoneTrim");
    // Balcony & Ceremonial Windows above central arch
    box(74, 78.5, -18, 18, 28, 32, "stoneTrim");
    const front = esterhazyWall(box, 74);
    for (const vw of [-42, -20, 0, 20, 42]) {
      esterhazyWindow(front, vw, 34.5, 50.5, 5.4, true);
    }
    for (const vw of [-57, -31, 31, 57]) esterhazyPilaster(front, vw, 31, 56);
    for (const [edge, outward] of [[-62, -1], [62, 1]]) {
      const side = esterhazyWall(box, edge, "v", outward);
      for (const wu of [25, 46, 65]) esterhazyWindow(side, wu, 34.5, 50.5, 5, true);
      esterhazyPilaster(side, 16, 31, 56);
    }
    // Rococo triangular pediment + roof balustrade + Belvedere mansard dome + gold sun finial (clearly stacked ABOVE walls!)
    for (let k = 0; k < 4; k++) {
      box(56, 75.8, -42 + k * 8, 42 - k * 8, 60.5 + k * 2.5, 63.5 + k * 2.5, "stoneTrim");
    }
    for (let k = 0; k < 5; k++) {
      esterhazyRoofCourse(box, -16 + k * 4.5, 48 - k * 4.5, -40 + k * 5.5, 40 - k * 5.5, 60.5 + k * 3.0, 64.0 + k * 3.0, "slateRoof", "slateDark", "slateLight");
    }
    oval(16, 0, 77, 15, 15, 5, "slateRoof");
    taper(16, 0, 81, 8, 7, 2.5, 1.0, "gold");
    oval(16, 0, 90, 4, 4, 4, "gold");

    return {parts, colors, unit, u, v, sill: esterhazySill, bounds: {radius: 170, height: 80}};
  }

  function esterhazyTerrain() {
    const gridPlan = createFieldTerrainGrid();
    const {clamp, noise} = gridPlan;
    const cell = 4;
    const yaw = esterhazyHeading * Math.PI / 180;
    const sin = Math.sin(yaw), cos = Math.cos(yaw);
    const shoreDatum = 0;

    const colors = {
      lawnEdge: "#758b54",
      meadow: "#6b8052",
      meadowBank: "#7e8d54",
      meadowRough: "#71814b",
      turfCut: "#726e4d",
      forestFloor: "#62754d",
      woodShade: "#526746",
      woodFern: "#70814e",
      gravel: "#c9b795",
      gardenWalk: "#b6a585",
      parkWalk: "#a59574",
      terrace: "#cfc2a7",
      parterreLawn: "#8b9c62",
      parterreTrim: "#536d3e",
      bedSoil: "#916c56",
      bedBloom: "#bd866c",
      bedGold: "#c8a36e",
      vestibule: "#585147",
      pondWall: "#b7aa92",
      pondWater: "#4b8296",
      pondBright: "#669eb2",
    };
    const walkableMaterials = new Set([
      "gravel", "gardenWalk", "terrace", "parterreLawn", "parterreTrim", "bedSoil", "bedBloom", "bedGold",
      "vestibule", "lawnEdge",
    ]);
    const waterMaterials = new Set(["pondWater", "pondBright"]);
    const inCorridor = (u, v) => u >= 54 && u <= 951 && Math.abs(v) <= 191;

    const basins = [[635, -308, 28], [705, 302, 27], [1085, 0, 38]];
    const parterres = [
      {u: 302, v: 123, length: 110, width: 69, corner: 43, oval: true},
      {u: 553, v: 125, length: 104, width: 72, corner: 34, oval: false},
      {u: 797, v: 129, length: 96, width: 73, corner: 61, oval: true},
    ];
    const meadowBanks = [[238, 603, 206, 123, 9], [601, 648, 215, 138, 13]];

    function ease(start, end, amount) {
      const t = clamp((amount - start) / (end - start), 0, 1);
      return t * t * (3 - 2 * t);
    }

    function roundedDistance(u, v, length, width, radius) {
      const x = Math.abs(u) - length + radius, y = Math.abs(v) - width + radius;
      return Math.hypot(Math.max(x, 0), Math.max(y, 0)) + Math.min(Math.max(x, y), 0) - radius;
    }

    function parterreSurface(du, dv, bed, edge) {
      if (edge > -7) return "parterreTrim";
      const x = Math.abs(du) / bed.length, y = Math.abs(dv) / bed.width;
      const center = bed.oval ? Math.hypot(x * 2.9, y * 2) : x * 2.7 + y * 1.9;
      if (center > 0.72 && center < 1.08) return center < 0.91 ? "bedBloom" : "bedSoil";
      if (center < 0.27) return "bedGold";

      // Open scrolls turn back toward the center medallion.
      const curlX = (x - 0.53) * 1.75;
      const radius = Math.hypot(curlX, y * 0.91);
      const lip = curlX * 0.13 + 0.44;
      if ((curlX > 0 || y > 0.22) && Math.abs(radius - lip) < 0.067) {
        return radius < lip ? "parterreTrim" : "bedGold";
      }
      return "parterreLawn";
    }

    function sample(u, v) {
      const across = Math.abs(v);
      const falloff = noise(u / 178 + 6, 4.7);
      let z = 4 * ease(203 + falloff * 17, 257, across);
      if (v < -335) {
        z += 8 * ease(335, 394, -v);
        z += 12 * ease(382, 442, -v) * ease(440, 620, u) * (1 - ease(965, 1320, u));
        const shoulder = ease(280, 449, u) * (1 - ease(772, 946, u));
        z += 8 * ease(427, 545, -v) * shoulder;
      }

      for (const [fu, fv, fr] of basins) {
        if (Math.abs(u - fu) > fr + 27 || Math.abs(v - fv) > fr + 27) continue;
        const d = Math.hypot(u - fu, v - fv);
        if (d <= fr) {
          const ripple = Math.sin(u * 0.041 + v * 0.032) * Math.cos(u * 0.025 - v * 0.038);
          const bright = ripple > 0.1 && Math.sin(u * 0.14 - v * 0.12) > 0.1;
          return {z: -3, material: bright ? "pondBright" : "pondWater"};
        }
        if (d <= fr + 4) return {z: 0, material: "pondWall"};
        if (d <= fr + 22) return {z: z * ease(fr + 4, fr + 22, d), material: "gardenWalk"};
      }

      if (u >= -28 && u < 74 && across <= 22) return {z: 0, material: "vestibule"};
      if (Math.abs(u - 71) < 113 && across < 194 && roundedDistance(u - 71, v, 112, 193, 34) <= 0) {
        return {z: 0, material: "terrace"};
      }

      // The axial gravel walk passes the parterres and opens at the forest avenues.
      const axialWidth = 42 - 12 * ease(942, 1010, u);
      if ((u >= 75 && across < axialWidth) || Math.hypot(u - 1085, v) < 76) return {z: 0, material: "gravel"};
      const ray = (u - 898) * 0.69;
      if (u >= 900 && Math.abs(across - ray) < 16 + 7 * ease(950, 1200, u)) return {z, material: "gardenWalk"};

      const crossWalk = Math.abs(u - 430) < 16 || Math.abs(u - 677) < 17 || Math.abs(u - 923) < 19;
      const sideWalk = 218 + 18 * ease(610, 952, u);
      if ((crossWalk && across < sideWalk + 20) ||
          (u >= 82 && u <= 923 && Math.abs(across - sideWalk) < 13)) {
        return {z, material: "gardenWalk"};
      }

      for (const bed of parterres) {
        const du = u - bed.u, dv = across - bed.v;
        if (Math.abs(du) < bed.length && Math.abs(dv) < bed.width) {
          const edge = roundedDistance(du, dv, bed.length, bed.width, bed.corner);
          if (edge <= 0) return {z: 0, material: parterreSurface(du, dv, bed, edge)};
        }
      }

      // Side walks link the existing hedges, fountain courts and orangery.
      const chestnutWalk = 456 - 36 * ease(-220, 185, u) + 33 * ease(475, 810, u) - 24 * ease(880, 1200, u);
      const frontWalk = 278 + 26 * ease(394, 565, u) + 51 * ease(757, 1035, u);
      const outerWalk = v > 0 ? frontWalk + (chestnutWalk - frontWalk) * ease(980, 1120, u) : 267;
      const orangeryCourt = v < 0 && Math.abs(u - 208) < 83 && across >= 220 && across <= 274 &&
        (roundedDistance(u - 208, v + 257, 82, 17, 14) <= 0 || Math.abs(u - 208) < 13);
      const sideConnector = Math.abs(u - 134) < 14 || Math.abs(u - 430) < 14 ||
        Math.abs(u - (v < 0 ? 634 : 705)) < 15 || Math.abs(u - 923) < 13;
      if (orangeryCourt || (u >= 134 && u <= (v > 0 ? 1120 : 980) && Math.abs(across - outerWalk) < 13) ||
          (sideConnector && across >= sideWalk && across < outerWalk + 10)) {
        return {z, material: "gardenWalk"};
      }
      const forestWalk = 980 - 109 * ease(330, 520, across) + 35 * ease(570, 820, across);
      if (v <= -255 && Math.abs(u - forestWalk) < 13) {
        return {z, material: across < 335 ? "gardenWalk" : "parkWalk"};
      }
      if (v > 0 && (Math.abs(v - chestnutWalk) < 12 ||
          (Math.abs(u - 430) < 9 && v >= outerWalk && v <= chestnutWalk))) {
        return {z, material: "parkWalk"};
      }

      if (inCorridor(u, v)) return {z: 0, material: "lawnEdge"};
      if (v < -364 - 88 * falloff) {
        const shade = noise(u / 79 + 3, v / 67 - 4);
        if (across < 530 && shade < 0.48 && noise(u / 32 + 2, v / 45) > 0.54) return {z, material: "woodFern"};
        return {z, material: shade + ease(416, 700, -v) * 0.3 > 0.63 ? "woodShade" : "forestFloor"};
      }
      if (v > 474 && v < 814 && u > 10 && u < 840) {
        const fringe = noise(u / 63, v / 73) - 0.5;
        let bank = 0;
        for (const [bu, bv, length, width, rise] of meadowBanks) {
          const edge = ((u - bu) / length) ** 2 + ((v - bv) / width) ** 2 + 0.36 * fringe;
          bank = Math.max(bank, rise * (1 - ease(0.1, 1, edge)));
        }
        if (bank > 0) {
          const grass = noise(u / 38 + 7, v / 52 - 3);
          return {z: z + bank, material: grass > 0.52 ? "meadowBank" : "meadowRough"};
        }
      }
      return {z, material: across > 405 + 158 * falloff ? "meadow" : "lawnEdge"};
    }

    const shadeSteps = [0.91, 0.94, 0.975, 1.0, 1.025, 1.056, 1.085];
    const terrain = {
      base: "land",
      color: colors.meadow,
      floorColor: colors.meadow,
      colors,
      shadeSteps,
      walkableMaterials,
      fountains: [[635, -308, -3, 25], [705, 302, -3, 24], [1085, 0, -3, 34]],
      shoreDatum,
      sample,
      isWater(u, v) { return waterMaterials.has(sample(u, v).material); },
      elevation(u, v) { return Math.round(sample(u, v).z / cell) * cell; },
      features: [{
        shape: "area",
        material: "gravel",
        level: 0,
        points: [[54, -191], [951, -191], [951, 191], [54, 191]]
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
            const {z, material} = sample(u, v);
            raw[i] = z;
            heights[i] = origin + Math.round(z / cell);
            highest = Math.max(highest, heights[i]);
            tops[i] = palette[material];
          }
        }
        for (let row = 0; row < width; row++) for (let col = 0; col < width; col++) {
          const i = row * width + col, z = raw[i], m = names[tops[i]];
          const du = ((row + 1 < width ? raw[i + width] : z) - (row ? raw[i - width] : z)) / (2 * cell);
          const dv = ((col ? raw[i - 1] : z) - (col + 1 < width ? raw[i + 1] : z)) / (2 * cell);
          const wet = waterMaterials.has(m);
          const fine = grid.hash(row, col) - 0.5;
          const bank = m === "meadowBank" || m === "meadowRough";
          const turf = bank || m === "lawnEdge" || m === "meadow" || m === "parterreLawn" ||
            m === "forestFloor" || m === "woodShade" || m === "woodFern";
          const mottling = turf ? (noise(row / 28, col / 24) - 0.5) * 3.6 : 0;
          const shade = wet ? 0 : clamp(Math.round((du * 0.72 - dv * 0.39) * 2.2 + fine * 2 + mottling), -3, 3);
          tops[i] += 3 + shade;
          const side = wet ? "pondWall" : bank ? "turfCut" : m;
          faces[i] = palette[side] + clamp(2 + shade, 0, 4);
        }
        const surface = {
          ...renderer,
          drawStack(canvas, volume, angle, options) {
            return renderer.drawStack(canvas, volume, angle, {...options, surface: true});
          },
        };
        const baked = bakeFieldTerrain(surface, camera, grid, origin, heights, tops, highest, (_r, _c, i) => faces[i]);
        const waterColorSet = new Set([...values.pondWater, ...values.pondBright]);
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

  function esterhazyAssets(terrain) {
    const colors = {
      cream: ["#a99f89", "#cbbda0", "#e0d4b8"],
      ochre: ["#b5a178", "#d5bd8b", "#e6d09e"],
      stone: ["#b6ac98", "#d5c9b0", "#eee4cc"],
      masonry: ["#968b72", "#b0a084", "#cbbba0"],
      tile: ["#7e5145", "#a26b55", "#b98169"],
      tileDark: ["#6d443e", "#8f5a4d", "#ad735e"],
      tileLight: ["#8c5a4a", "#b27a62", "#c79172"],
      windowShade: ["#373c39", "#4e524b", "#69695b"],
      glass: ["#485954", "#69817a", "#8d9c8b"],
      sash: ["#91836d", "#b4a387", "#cbc0a5"],
      boxwood: ["#3f5c37", "#537648", "#6b915e"],
      hornbeam: ["#344e32", "#456641", "#5a8055"],
      hedgeNew: ["#4e6540", "#658256", "#7d975f"],
      oakLeaf: ["#3a5534", "#4d7044", "#628a56"],
      chestnut: ["#46643c", "#597e4c", "#709760"],
      trunk: ["#4c3b2f", "#644e3f", "#7d6452"],
      marble: ["#bcb19a", "#d9cdb5", "#eee5d0"],
      basinWater: ["#426370", "#59818b", "#82a4a6"],
      gold: ["#b38d2b", "#d8b044", "#f3cf68"],
      youngLeaf: ["#4c6137", "#6c8448", "#879f59"],
      meadowLeaf: ["#55653a", "#718345", "#94a65d"],
      seedHead: ["#88794a", "#b6a86c", "#d6c38a"],
    };

    const assets = [];
    const props = [];

    // 1. North Orangery & Marionette Theatre Pavilion
    {
      const m = esterhazyModel(1.5, 0, 0);
      m.box(-80, 80, -32, 32, 0, 32, "ochre");
      m.box(-81, 81, -33, 33, 0, 4.6, "masonry");
      m.box(-81, 81, -33, 33, 27.5, 31, "masonry");
      m.box(-81, 81, -33, 33, 30.5, 34, "stone");
      for (const end of [-1, 1]) {
        const face = esterhazyWall(m.box, end * 32, "v", end);
        for (let wu = -62; wu <= 62; wu += 24) {
          esterhazyWindow(face, wu, 5.5, 25.6, 7.7, true, "stone");
          esterhazyPilaster(face, wu - 12, 4.5, 28, "stone");
        }
        esterhazyPilaster(face, 75, 4.5, 28, "stone");
        const side = esterhazyWall(m.box, end * 80, "u", end);
        for (const vv of [-18, 0, 18]) esterhazyWindow(side, vv, 5.5, 25.5, 6.4, true, "stone");
        for (const vv of [-29, 29]) esterhazyPilaster(side, vv, 4.5, 28, "stone");
      }
      for (let k = 0; k < 4; k++) {
        esterhazyRoofCourse(m.box, -76 + k * 4, 76 - k * 4, -28 + k * 3.5, 28 - k * 3.5, 34 + k * 2.2, 36.8 + k * 2.2, "tile", "tileDark", "tileLight");
      }
      m.box(-57, 57, -3.2, 3.2, 43, 45, "tileDark");
      assets.push({label: "orangery", parts: m.parts, colors, lattice: true, bounds: {radius: 64, height: 34}});
    }

    // 2. Hornbeam Gallery Hedge Segment
    {
      const m = esterhazyModel(1.2, 0, 0);
      m.box(-30, 30, -9, 9, 0, 13, "hornbeam", 4);
      for (let i = 0; i < 6; i++) {
        const x = -23 + i * 9.2;
        m.oval(x, -3.8, 10 + (i % 3), 6.8, 5.2, 4.7, "boxwood");
        m.oval(x + 1.1, 3.8, 10 + ((i + 1) % 3), 6.6, 5.5, 5.3, i % 3 ? "boxwood" : "hedgeNew");
      }
      m.box(-26.5, 26.5, -6.6, 6.6, 10.5, 15.5, "boxwood", 4);
      assets.push({label: "hornbeam-seg", parts: m.parts, colors, lattice: true, bounds: {radius: 30, height: 18}});
    }

    // 3. Low Parterre Boxwood Border Hedge
    {
      const m = esterhazyModel(1.15, 0, 0);
      m.box(-28, 28, -6.5, 6.5, 0, 4, "hornbeam", 3.8);
      for (let i = 0; i < 6; i++) {
        m.oval(-22 + i * 8.8, (i % 2 - .5) * 2, 3.5, 6.1, 6.1, 2.7, i % 3 ? "boxwood" : "hedgeNew");
      }
      assets.push({label: "boxwood-seg", parts: m.parts, colors, lattice: true, bounds: {radius: 28, height: 10}});
    }

    // 4. Baroque Stone Urn Pillar
    {
      const m = esterhazyModel(0.9, 0, 0);
      m.box(-4.7, 4.7, -4.7, 4.7, 0, 2.5, "masonry");
      m.box(-3.4, 3.4, -3.4, 3.4, 2.5, 6.5, "stone");
      m.box(-4.5, 4.5, -4.5, 4.5, 6.5, 8.1, "marble");
      m.taper(0, 0, 8, 4, 2.1, 4.2, 1.0, "stone");
      m.oval(0, 0, 11.4, 4.5, 4.5, 1.6, "marble");
      m.oval(0, 0, 12.3, 2.7, 2.7, 1.0, "masonry");
      assets.push({label: "urn-pillar", parts: m.parts, colors, lattice: true, bounds: {radius: 10, height: 18}});
    }

    function basinRim(m, radius, count, height) {
      for (let i = 0; i < count; i++) {
        const a = 2 * Math.PI * i / count, b = 2 * Math.PI * (i + 1) / count;
        const p = [Math.cos(a) * radius, Math.sin(a) * radius];
        const q = [Math.cos(b) * radius, Math.sin(b) * radius];
        m.rod([...p, 2], [...q, 2], 3.6, "masonry");
        m.rod([...p, height - 1.2], [...q, height - 1.2], 2.5, i % 4 === 1 ? "stone" : "marble");
      }
    }

    // 5. Medium Decorative Fountain Basin (North & South Parterre)
    {
      const m = esterhazyModel(1.25, 0, 0);
      basinRim(m, 29, 22, 6.5);
      m.taper(0, 0, 0, 3.5, 7.5, 5.8, 1.0, "masonry");
      m.taper(0, 0, 3, 8, 5.8, 3.4, 1.0, "marble");
      m.taper(0, 0, 10, 3.5, 4.6, 8.5, 1.0, "stone");
      m.oval(0, 0, 13.7, 8.1, 8.1, 1.6, "marble");
      m.oval(0, 0, 14.8, 5.9, 5.9, .9, "basinWater");
      assets.push({label: "fountain-basin", parts: m.parts, colors, lattice: true, bounds: {radius: 30, height: 18}});
    }

    // 6. Grand Axial Circular Fountain (behind ally fort u=1085)
    {
      const m = esterhazyModel(1.35, 0, 0);
      basinRim(m, 39, 28, 7.5);
      m.taper(0, 0, 0, 4, 10, 7, 1.0, "masonry");
      m.taper(0, 0, 4, 9, 6.8, 4.5, 1.0, "marble");
      m.taper(0, 0, 12, 4.5, 6, 10.5, 1.0, "stone");
      m.oval(0, 0, 16.6, 10.4, 10.4, 1.8, "marble");
      m.oval(0, 0, 17.7, 7.9, 7.9, 1.2, "basinWater");
      m.oval(0, 0, 19, 3.2, 3.2, 3.6, "gold");
      assets.push({label: "grand-fountain", parts: m.parts, colors, lattice: true, bounds: {radius: 36, height: 22}});
    }

    // 7. Horse Chestnut Park Tree (Avenue)
    {
      const m = esterhazyModel(1.25, 0, 0);
      m.taper(0, 0, 0, 18, 3.2, 2.2, 1.0, "trunk");
      for (const [x, y, z, tone] of [[-6, -4, 21, "boxwood"], [5, -5, 23, "chestnut"], [3, 7, 23, "chestnut"], [-4, 4, 26, "hedgeNew"]]) {
        m.rod([0, 0, 11], [x, y, z], 1.6, "trunk");
        m.oval(x, y, z, 9.5, 8.5, 7, tone);
      }
      m.oval(-1, 0, 28, 9.8, 8, 5.7, "chestnut");
      assets.push({label: "chestnut-tree", parts: m.parts, colors, bounds: {radius: 17, height: 32}});
    }

    // 8. Lés-erdő Forest Oak
    {
      const m = esterhazyModel(1.35, 0, 0);
      m.taper(0, 0, 0, 22, 3.6, 2.4, 1.0, "trunk");
      for (const [x, y, z, tone] of [[-7, 7, 26, "hornbeam"], [8, -4, 29, "oakLeaf"], [-7, -6, 30, "oakLeaf"], [7, 7, 30, "chestnut"]]) {
        m.rod([0, 0, 13], [x, y, z], 2.1, "trunk");
        m.oval(x, y, z, 12, 10.5, 9.2, tone);
      }
      m.oval(0, -2, 35, 11.5, 11.0, 7, "oakLeaf");
      assets.push({label: "forest-oak", parts: m.parts, colors, bounds: {radius: 20, height: 36}});
    }

    // Mature crowns and younger hornbeams close the canopy behind the clipped garden edge.
    {
      const m = esterhazyModel(1.45, 0, 0);
      m.taper(0, 0, 0, 31, 5.4, 3.1, 1.0, "trunk");
      m.rod([0, 0, 14], [-14, 6, 30], 2.8, "trunk");
      m.rod([0, 0, 17], [11, -8, 36], 2.6, "trunk");
      m.oval(-13, 5, 35, 18, 17, 12, "hornbeam");
      m.oval(12, -9, 39, 19, 17, 13, "oakLeaf");
      m.oval(7, 13, 38, 16, 15, 12, "oakLeaf");
      m.oval(-3, 1, 48, 18, 15, 11, "chestnut");
      assets.push({label: "grove-oak", parts: m.parts, colors, bounds: {radius: 28, height: 43}});
    }
    {
      const m = esterhazyModel(1.25, 0, 0);
      m.taper(0, 0, 0, 26, 3.0, 1.5, 1.0, "trunk");
      m.oval(-3, -1, 24, 11, 12, 10, "hornbeam");
      m.oval(5, 3, 28, 10, 10, 10, "youngLeaf");
      m.oval(1, -2, 35, 8, 9, 8, "youngLeaf");
      assets.push({label: "young-hornbeam", parts: m.parts, colors, bounds: {radius: 17, height: 36}});
    }
    {
      const m = esterhazyModel(1, 0, 0);
      m.oval(-8, -2, 5, 12, 9, 5, "hornbeam");
      m.oval(4, 4, 6, 10, 9, 6, "youngLeaf");
      m.oval(11, -5, 4, 9, 7, 4, "meadowLeaf");
      assets.push({label: "woodland-scrub", parts: m.parts, colors, surface: true, bounds: {radius: 24, height: 13}});
    }
    {
      const m = esterhazyModel(1, 0, 0);
      for (const [u, v, du, dv, h] of [[-12, 2, -4, 3, 6], [-6, -4, -2, -3, 10],
        [0, 2, 3, 1, 9], [5, -4, 1, 0, 13], [10, 1, 4, 3, 6]]) {
        m.rod([u, v, 0], [u + du, v + dv, h], 1.4, "meadowLeaf");
        if (h >= 10) m.oval(u + du, v + dv, h, 2, 1.5, 2, "seedHead");
      }
      assets.push({label: "tall-meadow-tuft", parts: m.parts, colors, surface: true, bounds: {radius: 19, height: 16}});
    }

    function plant(label, positions) {
      props.push({label, at: positions.map(([u, v, size, angle = esterhazyHeading]) =>
        [u, v, size, angle, null, 1, terrain.elevation(u, v)])});
    }

    // --- Placement across the 3 regions + Far Axial Fountain ---
    // Cluster 1: 手前左 (+v, low-mid u)
    for (const pu of [162, 232, 302, 372]) {
      props.push({label: "boxwood-seg", at: [[pu, 250, 1.15, esterhazyHeading, null, 1, terrain.elevation(pu, 250)]]});
    }
    for (const pu of [150, 222, 294, 366]) {
      props.push({label: "hornbeam-seg", at: [[pu, 306, 1.18, esterhazyHeading, null, 1, terrain.elevation(pu, 306)]]});
    }
    for (const bu of [165, 275, 385]) {
      props.push({label: "urn-pillar", at: [[bu, 275, 1.05, esterhazyHeading, null, 1, terrain.elevation(bu, 275)]]});
    }
    for (const [tu, tv, sz] of [[135, 372, 1.12], [255, 388, 1.18], [380, 396, 1.15]]) {
      props.push({label: "chestnut-tree", at: [[tu, tv, sz, esterhazyHeading, null, 1, terrain.elevation(tu, tv)]]});
    }

    // Cluster 2: 手前右 (+v, mid-high u)
    for (const pu of [525, 600]) {
      props.push({label: "boxwood-seg", at: [[pu, 250, 1.15, esterhazyHeading, null, 1, terrain.elevation(pu, 250)]]});
    }
    props.push({label: "fountain-basin", at: [[705, 302, 1.25, esterhazyHeading, null, 1, -3]]});
    for (const pu of [578, 656, 772, 852]) {
      props.push({label: "hornbeam-seg", at: [[pu, 356, 1.2, esterhazyHeading, null, 1, terrain.elevation(pu, 356)]]});
    }
    for (const [tu, tv, sz] of [[555, 405, 1.16], [785, 398, 1.2], [905, 380, 1.12]]) {
      props.push({label: "chestnut-tree", at: [[tu, tv, sz, esterhazyHeading, null, 1, terrain.elevation(tu, tv)]]});
    }

    // Cluster 3: 奥 (-v, North side + Lés-erdő)
    props.push({label: "orangery", at: [[208, -304, 1.48, esterhazyHeading, null, 1, terrain.elevation(208, -304)]]});
    props.push({label: "fountain-basin", at: [[635, -308, 1.28, esterhazyHeading, null, 1, -3]]});
    for (const pu of [380, 465, 550, 725, 815, 905]) {
      props.push({label: "hornbeam-seg", at: [[pu, -312, 1.24, esterhazyHeading, null, 1, terrain.elevation(pu, -312)]]});
    }
    for (const [tu, tv, sz] of [
      [210, -405, 1.26], [355, -420, 1.32], [495, -415, 1.28],
      [650, -455, 1.38], [810, -460, 1.4], [960, -445, 1.3], [1085, -395, 1.25],
    ]) {
      props.push({label: "forest-oak", at: [[tu, tv, sz, esterhazyHeading, null, 1, terrain.elevation(tu, tv)]]});
    }

    plant("chestnut-tree", [[145, 478, 1.22], [264, 481, 1.28], [389, 490, 1.19],
      [551, 516, 1.26], [783, 505, 1.27], [902, 523, 1.17]]);
    plant("grove-oak", [[271, -475, 1.7, 296], [359, -530, 1.84], [415, -488, 1.56, 325],
      [493, -520, 1.93], [567, -489, 1.58, 317], [630, -531, 1.86, 296], [685, -574, 1.76],
      [754, -521, 1.83], [816, -554, 1.69, 327], [860, -523, 1.56], [997, -490, 1.48, 300]]);
    plant("young-hornbeam", [[369, -379, 1.23], [450, -449, 1.15], [512, -389, 1.11], [584, -405, 1.2],
      [716, -444, 1.24], [786, -400, 1.11], [884, -452, 1.29], [351, 602, 1.24], [572, 631, 1.22]]);
    plant("woodland-scrub", [[291, -403, 1.23], [326, -387, 1.05], [472, -386, 1.16], [534, -429, 1.21],
      [581, -380, 1.11], [627, -378, 0.94], [652, -383, 0.89], [677, -402, 1.28], [718, -410, 1.18],
      [846, -411, 1.17], [876, -392, 0.93], [707, 369, 0.89], [728, 379, 0.92], [750, 390, 0.96],
      [229, 607, 1.2], [255, 621, 0.95], [325, 623, 1.32], [370, 628, 1.1], [403, 605, 0.88],
      [538, 618, 1.22], [610, 649, 1.29], [638, 636, 0.96], [662, 663, 1.17]]);
    plant("tall-meadow-tuft", [[160, 546, 1.0], [186, 558, 0.94, 342], [213, 544, 1.24], [225, 567, 0.86],
      [290, 668, 1.14], [305, 649, 0.9, 332], [328, 683, 1.24], [365, 659, 1.05], [375, 685, 0.98, 329],
      [504, 565, 1.19], [529, 552, 0.89], [538, 579, 1.06, 342], [567, 566, 0.92],
      [575, 690, 1.05, 335], [592, 706, 0.97], [610, 685, 1.26], [636, 695, 0.96], [655, 681, 1.18],
      [717, 594, 1.25], [737, 603, 0.96, 329], [755, 584, 1.08], [756, 611, 1.0], [782, 598, 0.91]]);

    // The fountain court has a pair of low clipped borders between the radial walks.
    plant("boxwood-seg", [[1122, -90, 0.86], [1122, 90, 0.86]]);
    props.push({label: "grand-fountain", at: [[1085, 0, 1.32, esterhazyHeading, null, 1, -3]]});

    return {assets, props};
  }

  function esterhazyFrames(renderer, fallback, assets) {
    const slots = ["iv", "ash", "ink", "red", "sun", "apr", "tea", "pink", "sea", "sky", "ice", "lil", "plum",
      "moss", "lime", "wood", "clay", "slate", "deep", "steel", "foam", "gold", "gum", "berry", "tan"];
    const palettes = new Map();
    function paint(parts, colors) {
      if (!colors) return {parts};
      if (!palettes.has(colors)) {
        const entries = Object.entries(colors);
        if (entries.length > slots.length) throw new RangeError("エステルハージ宮殿の色数が上限を超えました");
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

  function esterhazyFortStamp(renderer, camera, fort, paint) {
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

  function esterhazyWaterMotion(ground, camera, terrain) {
    const yaw = camera.heading * Math.PI / 180, sin = Math.sin(yaw), cos = Math.cos(yaw);
    const {pitch} = camera;
    const frac = x => x - Math.floor(x);
    return (ctx, view, seconds) => {
      if (seconds === null) return;
      const mask = ground.waterMask(view);
      const {width, height, scale, middle} = view;
      ctx.save();
      ctx.fillStyle = "#b5e0ec";
      for (const [fu, fv, fz, fr] of terrain.fountains) {
        for (let i = 0; i < 14; i++) {
          const t = frac(seconds * 0.34 + i / 14);
          const a = (i / 14) * Math.PI * 2 + seconds * 0.15;
          const r = 7 + t * (fr - 9);
          const wu = fu + Math.cos(a) * r;
          const wv = fv + Math.sin(a) * r;
          const x = Math.round(width / 2 + (-(wu - 500) * sin - wv * cos) * scale);
          const y = Math.round(middle + (((wu - 500) * cos - wv * sin) * pitch - fz) * scale);
          if (x < 0 || x >= width || y < 0 || y >= height || !mask.pixels[y * width + x]) continue;
          ctx.globalAlpha = 0.52 * Math.sin(Math.PI * t);
          ctx.fillRect(x, y, Math.max(1, Math.round(scale)), 1);
        }
      }
      ctx.restore();
    };
  }

  const fort = esterhazyPalace();
  const {terrain} = esterhazyTerrain();

  registerRegionalField({
    country: "eu",
    id: 20,
    key: "hungary",
    place: "ハンガリー",
    name: "エステルハージ宮殿とフランス式公園",
    site: "ジェール・モション・ショプロン県フェルテード、エステルハージ宮殿南側正面とフランス式公園",
    landmark: "エステルハージ宮殿南側の中央サラ・テレナ庭園門",
    description: "エステルハージ宮殿の南側庭園門から、左右対称の芝花壇に挟まれた砂利の中央園路へ出る。横園路は温室や刈込生垣、脇の泉水へ通じ、庭園の先では三本の園路が扇状に森へ伸びる。庭園から森や泉水までの距離を縮め、進軍面は平らにそろえている。",
    sources: [
      ["Eszterháza Kulturális Központ・宮殿とフランス式庭園公式解説", "https://www.eszterhaza.hu/"],
      ["ハンガリー政府・芝のパルテールと庭園の解説", "https://koee2018.kormany.hu/esterhazy-kastely-fertod"],
      ["ショプロン観光局・宮殿南庭の三本の園路", "https://www.visitsopron.com/msite/197/ferto_taj_kiadvany_hu_20200207_web.2.pdf#page=8"],
      ["Lechner Tudásközpont・ハンガリー地理空間正射資料", "https://www.lechnerkozpont.hu/"],
      ["Copernicus DEM GLO-30・フェルテード周辺表層標高照合", "https://doi.org/10.5270/esa-c5d3d65"],
    ],
    terrain,
    fort: fort.parts,
    fortScale: fort.unit,
    build(art, {renderer, model, sceneryFrame}) {
      const camera = art.camera;
      const ground = terrain.build(renderer, camera);
      const {assets, props} = esterhazyAssets(terrain);
      const {frame, paint, models} = esterhazyFrames(renderer, sceneryFrame, assets);
      let baseZ;
      const support = {...ground, elevation(u, v) { return baseZ ?? ground.elevation(u, v); }};
      const scene = createFieldScenery(support, frame, terrain.color, camera.pitch);
      for (const item of models.values()) model(item.label, item.parts, item.angle ?? camera.heading, item.surface);
      for (const prop of props) for (const [pu, pv, size, angle = prop.angle ?? camera.heading, motion = prop.motion, stretch, z] of prop.at) {
        baseZ = z;
        scene.place(prop.label, pu, pv, size, angle, motion, stretch);
      }
      baseZ = undefined;
      const water = esterhazyWaterMotion(ground, camera, terrain);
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
        drawEnemyFort: esterhazyFortStamp(renderer, camera, fort, paint),
      };
    },
  });

})();
