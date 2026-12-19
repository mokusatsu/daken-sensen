"use strict";

(() => {

  const smHeading = 309;
  const smSill = 76;

  function smModel(unit, originU, originV) {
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

  function smAshlar(box, u0, u1, v0, v1, z0, z1, material) {
    for (let row = 0, z = z0 + 2; z + 3.5 < z1; row++, z += 7.5) {
      for (let v = v0 + 2 + (row % 2) * 7; v < v1 - 3; v += 16) {
        box(u1 - 1, u1 + 1.1, v, Math.min(v + 13, v1 - 1), z, z + 4.8, material);
      }
      for (const face of [v0, v1]) for (let u = u0 + 2 + (row % 2) * 7; u < u1 - 3; u += 16) {
        box(u, Math.min(u + 13, u1 - 1), face - 1.1, face + 1.1, z, z + 4.8, material);
      }
    }
  }

  function smTileRoof(box, u0, u1, v0, v1, z0, steps) {
    box(u0 - 1.5, u1 + 1.5, v0 - 1.5, v1 + 1.5, z0 - .4, z0 + 2, "roofDark");
    for (let step = 0; step < steps; step++) {
      const a = u0 + step * 5, b = u1 - step * 5;
      const c = v0 + step * 3.5, d = v1 - step * 3.5;
      const z = z0 + step * 2.3;
      box(a, b, c, d, z, z + 3, "roofTile");
      for (let v = c + 3 + (step % 2) * 3; v < d - 3; v += 8) {
        const tone = Math.sin(v * .33 + step * 2.7) > .38 ? "roofDark" : "roofWarm";
        box(a, Math.min(b, a + 5), v, v + 3.7, z + 1.6, z + 3.5, tone);
        box(Math.max(a, b - 5), b, v, v + 3.7, z + 1.6, z + 3.5, tone);
      }
    }
    const step = steps - 1, mid = (u0 + u1) / 2, z = z0 + steps * 2.3;
    for (let row = 0, u = u0 + step * 5 + 4; u < u1 - step * 5 - 3; row++, u += 8) {
      for (let v = v0 + step * 3.5 + 4 + (row % 2) * 4; v < v1 - step * 3.5 - 4; v += 10) {
        if (Math.sin(u * .38 + v * .73) > .28) {
          box(u, u + 3.8, v, v + 7, z + .1, z + 1.2, "roofWarm");
        }
      }
    }
    box(mid - 1.7, mid + 1.7, v0 + step * 3.5, v1 - step * 3.5, z, z + 1.8, "roofDark");
  }

  function smPointedWindow(box, face, center, width, base, spring, apex, trim, onU = true) {
    const surface = (a, b, z0, z1, material, inset) => onU
      ? box(face - inset, face + inset, a, b, z0, z1, material)
      : box(a, b, face - inset, face + inset, z0, z1, material);
    const half = width / 2;
    surface(center - half - 2, center + half + 2, base, spring, trim, 1.9);
    surface(center - half, center + half, base + .5, spring, "inner", 2.4);
    for (let i = 0; i < 3; i++) {
      const n = (3 - i) / 3;
      const z0 = spring + (apex - spring) * i / 3;
      const z1 = spring + (apex - spring) * (i + 1) / 3;
      surface(center - half * n - 1.9, center + half * n + 1.9, z0, z1, trim, 1.9);
      surface(center - half * n, center + half * n, z0, z1, "inner", 2.4);
    }
  }

  function sanMarinoPalazzo() {
    // Palazzo Pubblico (Neo-Gothic Titano Limestone) at u <= 76, central pointed-arch portal OPEN at v=-20..+20, z=0
    const u = -8, v = 0, unit = 1.65;
    const {parts, box, oval, rod} = smModel(unit, u, v);
    const colors = {
      titanoStone: ["#9d917e", "#c1b49e", "#d9cbb3"],
      titanoLight: ["#aca28e", "#d0c4ad", "#e9dcc4"],
      titanoShade: ["#867b6a", "#a99b86", "#c8baa2"],
      roofTile: ["#824737", "#a66650", "#c37d61"],
      roofWarm: ["#945844", "#af7257", "#c98d69"],
      roofDark: ["#734235", "#915746", "#ad6d54"],
      inner: ["#2f2924", "#463d35", "#605449"],
      glass: ["#2f424e", "#465e6d", "#648090"],
      clockDial: ["#d0c9bb", "#e9e2d2", "#f6efdc"],
      shield: ["#35556f", "#55758f", "#7395a9"],
      shieldRed: ["#82443b", "#a95c4e", "#c97860"],
    };

    // 1. Rear Council Wing behind facade (u=-95..16)
    box(-95, 16, -152, 152, 0, 44, "titanoShade");
    smAshlar(box, -95, 16, -152, 152, 0, 42, "titanoStone");
    for (const edge of [-152, 152]) for (const x of [-75, -45, -15]) {
      smPointedWindow(box, edge, x, 9, 6, 14, 18, "titanoLight", false);
      smPointedWindow(box, edge, x, 11, 27, 35, 41, "titanoLight", false);
      box(x - 1.4, x + 1.4, edge - 2.7, edge + 2.7, 27, 37, "titanoShade");
    }
    box(-96, 17, -153, 153, 20, 23, "titanoLight");
    box(-96, 17, -153, 153, 42, 46, "titanoLight");
    smTileRoof(box, -90, 11, -148, 148, 46, 4);

    // 2. Triple-Arch Ground Loggia (Center arch v=-20..+20 OPEN to z=0; outer 2 arches recessed dark bays)
    box(-30, 24, -54, 54, 0, 22, "inner");
    for (const [va, vb] of [[-54, -21], [21, 54]]) {
      box(24, 76, va, vb, 0, 22, "titanoStone");
    }
    for (const [va, vb] of [[-174, -54], [54, 174]]) {
      box(16, 75, va, vb, 0, 22, "titanoStone");
      smAshlar(box, 16, 75, va, vb, 0, 21, "titanoShade");
      for (let vw = va + 16; vw <= vb - 16; vw += 28) {
        smPointedWindow(box, 75, vw, 9, 4, 12, 17, "titanoLight");
        box(73, 77, vw - 6.5, vw + 6.5, 3, 5, "titanoShade");
      }
    }

    // 3. Upper Piano Nobile with Bifora Gothic Mullioned Windows (z=22..44)
    box(16, 75, -174, 174, 22, 44, "titanoStone");
    smAshlar(box, 16, 75, -174, 174, 22, 43, "titanoShade");
    for (const c of [-38, 38]) smPointedWindow(box, 76, c, 22, 0, 15, 23, "titanoLight");
    for (const side of [-1, 1]) {
      for (let i = 0; i < 4; i++) {
        const a = side * (20 - i * 5), b = a - side * 4.9;
        box(74.8, 77.5, Math.min(a, b), Math.max(a, b), 22 + i * 1.8, 27 + i * 1.8, "titanoShade");
      }
      const c = side * 25;
      box(74, 77, c - 4, c + 4, 0, 23, "titanoLight");
      box(72, 77.5, c - 4.5, c + 4.5, 0, 4, "titanoShade");
    }
    for (const edge of [-174, 174]) for (const x of [29, 60]) {
      smPointedWindow(box, edge, x, 10, 5, 13, 18, "titanoLight", false);
      smPointedWindow(box, edge, x, 14, 26, 33, 41, "titanoLight", false);
      box(x - 1.2, x + 1.2, edge - 2.9, edge + 2.9, 26, 36, "titanoShade");
    }
    box(15, 76, -175, -56, 20.5, 23.5, "titanoLight");
    box(15, 76, 56, 175, 20.5, 23.5, "titanoLight");
    box(15, 76, -175, 175, 40.5, 43.5, "titanoShade");
    box(15, 76, -175, 175, 42.5, 45.5, "titanoLight"); // Machicolated eaves gallery
    for (let row = 0, u = 20; u < 59; row++, u += 13) {
      for (let v = -170 + (row % 2) * 8; v < 166; v += 19) {
        box(u, u + 10, v, v + 15, 44, 45.8,
          Math.sin(u * .26 + v * .38) > .15 ? "titanoStone" : "titanoLight");
      }
    }
    for (const vw of [-146, -112, -78, -42, -16, 16, 42, 78, 112, 146]) {
      smPointedWindow(box, 75, vw, 14, 27, 34, 40.5, "titanoLight");
      box(74.6, 78, vw - 1.2, vw + 1.2, 27, 36.5, "titanoLight");
      box(74, 77.7, vw - 9, vw + 9, 25.5, 27.5, "titanoShade");
    }
    for (const [vw, emblem] of [[-95, "shieldRed"], [0, "shield"], [95, "shieldRed"]]) {
      box(74, 77.5, vw - 4.5, vw + 4.5, 31, 38, "titanoLight");
      box(75.2, 78, vw - 3.4, vw + 3.4, 34, 37.5, emblem);
      box(75.4, 78, vw - 2.2, vw + 2.2, 32, 34.4, emblem);
      box(76.5, 78.5, vw - 2.7, vw + 2.7, 35, 36.3, "clockDial");
    }

    // 4. Full Roofline Ghibelline Swallowtail Battlements (z=45..52)
    for (let bv = -164; bv <= 164; bv += 26) {
      box(62, 74.5, bv - 6.5, bv + 6.5, 45, 48.5, "titanoShade");
      for (const side of [-1, 1]) {
        const v0 = bv + side * 4.6;
        box(62, 74.5, v0 - 2.6, v0 + 2.6, 48, 52, "titanoLight");
      }
      box(73.8, 76.2, bv - 3, bv + 3, 40.5, 43.5, "titanoLight");
    }

    // 5. Asymmetrical Clock Bell Tower (Torre dell'Orologio) on LEFT (+v side, v=34..74, matching front.png & real San Marino!)
    box(30, 64, 34, 74, 45, 68, "titanoStone");
    smAshlar(box, 30, 64, 34, 74, 45, 68, "titanoShade");
    for (const face of [64, 74]) {
      if (face === 64) {
        oval(64, 54, 57.5, 1.8, 8.3, 8, "inner");
        oval(65, 54, 57.5, 1.9, 6.2, 6, "clockDial");
        rod([66.4, 54, 57.5], [66.4, 54, 62], 1.4, "inner");
        rod([66.4, 54, 57.5], [66.4, 57.6, 55.5], 1.4, "inner");
      } else {
        oval(47, 74, 57.5, 8.3, 1.8, 8, "inner");
        oval(47, 75, 57.5, 6.2, 1.9, 6, "clockDial");
        rod([47, 76.4, 57.5], [47, 76.4, 62], 1.4, "inner");
        rod([47, 76.4, 57.5], [50.6, 76.4, 55.5], 1.4, "inner");
      }
    }
    box(29, 65, 33, 75, 67, 70, "titanoLight");
    // Open 4-arch belfry stage & small swallowtail crown
    box(33, 61, 37, 71, 70, 80, "titanoLight");
    for (const face of [33, 61]) smPointedWindow(box, face, 54, 14, 71, 76, 79.5, "titanoShade");
    for (const face of [37, 71]) smPointedWindow(box, face, 47, 14, 71, 76, 79.5, "titanoShade", false);
    box(32, 62, 36, 72, 79.5, 82, "titanoShade");
    for (const cv of [39, 51, 63]) for (const edge of [33, 61]) {
      box(edge - 1, edge + 2, cv, cv + 5, 82, 86, "titanoLight");
    }
    for (const cu of [38, 48, 57]) for (const edge of [37, 71]) {
      box(cu - 2, cu + 2, edge - 1, edge + 1, 82, 86, "titanoLight");
    }

    return {parts, colors, unit, u, v, sill: smSill, bounds: {radius: 170, height: 60}};
  }

  function sanMarinoTerrain() {
    const cell = 4;
    const yaw = smHeading * Math.PI / 180;
    const sin = Math.sin(yaw), cos = Math.cos(yaw);
    const shoreDatum = 0;
    const {clamp, hash, noise} = createFieldTerrainGrid();

    const colors = {
      valley: "#626851",
      slopeGreen: "#747c5f",
      terraceSoil: "#88846b",
      scree: "#938775",
      cliffStone: "#a39884",
      limestoneBed: "#b5a58b",
      scarpStone: "#8f806c",
      ridgeStone: "#c0af92",
      ledgeStone: "#bda37f",
      retainingStone: "#a6947a",
      terraceCap: "#d4c9b2",
      apronStone: "#e0d0b1",
      apronBorder: "#ab9677",
      pianelloStone: "#c6b8a2",
      pianelloWarm: "#c3b49b",
      pianelloJoint: "#bbad95",
      inlayStone: "#d3c4a9",
      axisStone: "#baab92",
      streetStone: "#b5a991",
      streetJoint: "#afa38a",
      laneStone: "#a89d85",
      laneJoint: "#9b8d74",
      courtStone: "#a59880",
      courtJoint: "#998b72",
      lowerCurb: "#c8c5b6",
      lowerStreet: "#a19c8d",
      lowerJoint: "#989382",
      vestibule: "#554f47",
      talusGrass: "#818967",
      talusSoil: "#948a71",
    };
    const walkableMaterials = new Set([
      "apronStone", "apronBorder", "pianelloStone", "pianelloWarm", "pianelloJoint", "inlayStone", "axisStone", "terraceCap",
      "streetStone", "streetJoint", "laneStone", "laneJoint", "courtStone", "courtJoint",
      "lowerCurb", "lowerStreet", "lowerJoint", "vestibule",
    ]);
    const inCorridor = (u, v) => u >= 54 && u <= 951 && Math.abs(v) <= 191;

    const frontParapet = [
      [-178, 164], [-100, 194], [90, 214], [275, 246], [892, 246], [955, 229],
      [985, 176], [1024, 111], [1076, 68], [1120, 61], [1168, 28],
    ];
    const westParapet = [
      [-178, 167], [-92, 201], [63, 225], [145, 262], [846, 262], [925, 245],
      [981, 185], [1029, 123], [1080, 72], [1124, 82], [1168, 94],
    ];
    const lowerTerrace = [
      [-172, 204], [-58, 289], [105, 390], [242, 401], [367, 394], [510, 367],
      [700, 411], [823, 373], [872, 398], [979, 338], [1052, 235], [1168, 148],
    ];
    const cliffEdge = [
      [-160, 195], [-64, 236], [47, 268], [93, 252], [118, 310], [265, 313], [297, 296],
      [367, 285], [430, 292], [505, 274], [547, 291], [618, 300], [639, 310], [752, 309],
      [801, 281], [846, 295], [904, 271], [958, 246], [1015, 181], [1079, 129], [1140, 96],
    ];
    const lowerLane = [
      [-103, 257], [68, 297], [118, 334], [243, 336], [284, 334], [351, 318], [425, 323],
      [495, 313], [547, 317], [637, 341], [732, 342], [808, 318], [854, 327], [919, 308], [970, 290],
    ];
    const statueLane = [
      [545, 1], [603, 29], [654, 21], [736, -27], [812, -68], [887, -79], [940, -49], [993, -14], [1040, 0],
      [1094, 0], [1132, -19], [1168, -46],
    ];
    // These two streets turn across the terrace edge, so their courses are measured along v.
    const palaceLane = [[174, 112], [196, 121], [223, 103], [254, 90], [280, 94], [302, 116], [334, 147]];
    const guaitaLane = [
      [65, 772], [107, 798], [150, 804], [191, 789], [224, 782], [265, 782],
      [285, 766], [306, 738], [325, 702], [345, 688], [362, 695], [383, 714],
    ];
    const summitFoot = [
      [-182, 324], [-14, 337], [92, 315], [240, 339], [325, 321], [385, 335], [472, 309],
      [550, 318], [615, 320], [676, 310], [730, 311], [789, 319], [875, 312], [926, 321],
      [980, 318], [1040, 342], [1130, 321],
    ];
    const valleyBeds = [
      [114, 419, 109, 45, 0.11, 8],
      [347, 443, 104, 40, -0.14, 13],
      [666, 467, 170, 48, 0.09, 10],
    ];
    const guaitaBeds = [[571, 379, 77, 39, 0.19, 7], [935, 375, 73, 54, -0.17, 9]];

    function limestoneShelf(u, v, beds, fracture) {
      for (const [center, course, length, width, rake, rise] of beds) {
        const along = (u - center) / length;
        if (Math.abs(along) >= 1) continue;
        const across = (v - course - (u - center) * rake) / width;
        const distance = along * along + across * across + 0.24 * (fracture - 0.5);
        if (distance >= 1) continue;
        const exposed = distance < 0.83 && (Math.abs(across - 0.24 + (fracture - 0.5) * 0.35) < 0.28 ||
          (across < -0.39 && fracture < 0.37));
        return {rise: rise * clamp((1 - distance) / 0.68, 0, 1), exposed};
      }
    }

    function edgeAt(profile, u) {
      for (let i = 1; i < profile.length; i++) {
        const [end, side] = profile[i];
        if (u > end) continue;
        const [start, previous] = profile[i - 1];
        return previous + (side - previous) * clamp((u - start) / (end - start), 0, 1);
      }
      return profile[profile.length - 1][1];
    }

    function flagstone(u, v, street = false) {
      const courseWidth = street ? 20 : 32;
      const slabLength = street ? 36 : 60;
      const row = Math.floor((v + 512) / courseWidth);
      const along = u + 452 + (row % 2) * (slabLength / 2);
      const seam = (v + 512) % courseWidth < cell || along % slabLength < cell;
      if (street) return seam ? "streetJoint" : "streetStone";
      if (seam) return "pianelloJoint";
      return hash(Math.floor(along / slabLength), row) < 0.28 ? "pianelloWarm" : "pianelloStone";
    }

    function lanePaving(u, v, offset, halfWidth) {
      if (offset >= halfWidth - 5) return "terraceCap";
      return flagstone(u, v, true) === "streetJoint" ? "laneJoint" : "laneStone";
    }

    function palaceLaneOffset(u, v) {
      if (u < 67 || u > 166 || v < 174 || v > 334) return Infinity;
      return Math.abs(u - edgeAt(palaceLane, v));
    }

    function guaitaLaneWidth(depth) {
      if ((depth >= 223 && depth <= 272) || (depth >= 332 && depth <= 360)) return 13;
      return 21;
    }

    function guaitaLaneOffset(u, depth) {
      if (u < 664 || u > 830 || depth < 65 || depth > 382) return Infinity;
      return Math.abs(u - edgeAt(guaitaLane, depth));
    }

    function terracePaving(u, v, front, west) {
      if (u >= -26 && u < 74 && Math.abs(v) <= 22) return "vestibule";
      const palaceOffset = palaceLaneOffset(u, v);
      if (palaceOffset < 16) return lanePaving(v, u - 110, palaceOffset, 16);
      const depth = -v;
      const guaitaWidth = guaitaLaneWidth(depth);
      const guaitaOffset = guaitaLaneOffset(u, depth);
      if (guaitaOffset < guaitaWidth) {
        return guaitaOffset >= guaitaWidth - 5 ? "terraceCap" : flagstone(v, u - 500, true);
      }
      if (u >= 551) {
        const width = u >= 1035 ? 28 : 40;
        const offset = Math.abs(v - edgeAt(statueLane, u));
        if (offset < width) return offset >= width - 5 ? "terraceCap" : flagstone(u, v, true);
      }
      if (u >= -112 && u < 136 && Math.abs(v) <= 176) {
        return u >= 76 && (u - 76) % 28 < 5 ? "inlayStone" : "apronStone";
      }
      if (u >= 136 && u < 164 && v >= -205 && v <= 215) {
        return u < 142 || u >= 158 ? "apronStone" : "apronBorder";
      }
      if (v > front - 15 || v < 11 - west) return "terraceCap";
      if (u >= 164 && u < 551 && v >= -195 && v <= 204) {
        if (u >= 540 || v >= 195 || v <= -187) return "inlayStone";
        if (Math.abs(u - 392) <= 7 && Math.abs(v) <= 192) return "inlayStone";
        if (Math.abs(v) <= 10) {
          if (u < 276 || u >= 482) return u % 36 < 5 ? "inlayStone" : "axisStone";
          return u % 64 < 5 ? "axisStone" : "inlayStone";
        }
        return flagstone(u, v);
      }
      if (v < -209 && u >= 124 && u <= 903) return flagstone(u, v + 264, true);
      if (v > 211 && u >= 452 && u <= 508) return "terraceCap";
      if (u >= 551) return flagstone(u, v, true) === "streetJoint" ? "courtJoint" : "courtStone";
      return flagstone(u, v, true);
    }

    function sample(u, v) {
      const front = edgeAt(frontParapet, u);
      const west = edgeAt(westParapet, u);
      if (inCorridor(u, v) || (u >= -178 && u <= 1168 && v >= -west && v <= front)) {
        return {z: 0, material: terracePaving(u, v, front, west)};
      }

      const relief = noise(u * 0.016, v * 0.023);
      const fractured = noise(u * 0.067 + 12, v * 0.089);
      if (u >= -172 && u <= 1133 && v > front) {
        const lowerEdge = edgeAt(lowerTerrace, u) + (relief - 0.5) * 17;
        const lane = Math.abs(v - edgeAt(lowerLane, u));
        if (v <= lowerEdge) {
          // Steps interrupt both retaining faces and reach the street at the foot of the cliff.
          const fromCap = v - front;
          const palaceOffset = palaceLaneOffset(u, v);
          if (palaceOffset < 16) {
            const z = Math.max(laneLevel, -4 * (1 + Math.floor(fromCap / 12)));
            return {z, material: lanePaving(v, u - 110, palaceOffset, 16)};
          }
          if (u >= 452 && u <= 508 && fromCap <= 72) {
            const z = Math.max(laneLevel, -4 * (1 + Math.floor(fromCap / 11)));
            const nosing = fromCap % 11 < cell || u <= 458 || u >= 502;
            return {z, material: nosing ? "lowerCurb" : "lowerStreet"};
          }
          const houseFoot = u >= 115 && u <= 275 && v >= 248 && v <= 308;
          const overlookFoot = u >= 634 && u <= 757 && v >= 249 && v <= 303;
          if (houseFoot || overlookFoot) return {z: ledgeLevel, material: "pianelloWarm"};
          const cliff = edgeAt(cliffEdge, u) + (relief - 0.5) * 9;
          if (v <= cliff) {
            const rim = cliff - v;
            const material = rim < 14 ? "ledgeStone" : fractured < 0.23 ? "scarpStone" : "limestoneBed";
            return {z: ledgeLevel, material};
          }
          if (lane <= 25 && u <= 965) {
            if (lane >= 19) return {z: laneLevel, material: "lowerCurb"};
            return {z: laneLevel, material: flagstone(u, v, true) === "streetJoint" ? "lowerJoint" : "lowerStreet"};
          }
          if (v <= cliff + 18) {
            return {z: laneLevel, material: fractured > 0.61 ? "ledgeStone" : "scarpStone"};
          }
          return {z: laneLevel, material: v >= lowerEdge - 9 ? "cliffStone" : relief > 0.49 ? "terraceSoil" : "slopeGreen"};
        }
        const downslope = v - lowerEdge;
        const spur = noise(u * 0.008 + 28, v * 0.009);
        const ledgeDepth = Math.max(0, downslope + 27 * downslope / (downslope + 40) * (spur - 0.5));
        const firstBank = clamp(ledgeDepth, 0, 15) * 0.47;
        const secondBank = clamp(ledgeDepth - 36, 0, 34) * 0.58;
        const thirdBank = clamp(ledgeDepth - 92, 0, 71) * 0.35;
        const z = laneLevel - firstBank - secondBank - thirdBank;
        if (ledgeDepth >= 20 && lane > 30 && v >= 385 && v <= 528 && u >= 20 && u <= 925) {
          const shelf = limestoneShelf(u, v, valleyBeds, fractured);
          if (shelf) {
            const material = shelf.exposed ? (fractured > 0.52 ? "limestoneBed" : "cliffStone") :
              (spur + fractured * 0.12 > 0.54 ? "talusGrass" : "talusSoil");
            return {z: z + shelf.rise, material};
          }
        }
        if (ledgeDepth < 18 || (ledgeDepth >= 36 && ledgeDepth < 73 && spur > 0.6) ||
            (ledgeDepth >= 94 && ledgeDepth < 148 && spur + fractured * 0.13 > 0.8)) {
          return {z, material: fractured > 0.67 ? "limestoneBed" : "cliffStone"};
        }
        return {z, material: spur + fractured * 0.1 > 0.56 ? "slopeGreen" : "valley"};
      }

      // Exposed beds of Titano limestone step up below the walls and Guaita.
      const depth = -v;
      if (u >= -320 && u <= 1244 && depth > west) {
        const crest = 422 + (noise(u * 0.008, 9) - 0.5) * 125 + (noise(u * 0.019, 2) - 0.5) * 38;
        const strata = noise(u * 0.013, 47);
        const firstBed = 269 + (strata - 0.5) * 28;
        const upperBed = edgeAt(summitFoot, u);
        const endOfRidge = Math.max(-182 - u, u - 1058, 0);
        const lip = clamp((depth - firstBed) * 0.7, -6, 10);
        const spur = clamp((u - 322) / 191, 0, 1) * clamp((1074 - u) / 108, 0, 1);
        const rise = clamp((depth - upperBed) * 0.95, 0, 10) * spur;
        const farFace = clamp((depth - crest) * (0.42 + relief * 0.34), 0, 71);
        const z = lip + rise - farFace - endOfRidge * 0.26;
        const firstRise = depth >= firstBed && depth < firstBed + 14;
        const lastRise = depth >= upperBed && depth < upperBed + 12;
        const guaitaWidth = guaitaLaneWidth(depth);
        const guaitaOffset = guaitaLaneOffset(u, depth);
        if (guaitaOffset < guaitaWidth) {
          const riser = (firstRise || lastRise) && depth % 12 < cell;
          return {z, material: riser ? "terraceCap" : lanePaving(v, u - 500, guaitaOffset, guaitaWidth)};
        }
        const belowWall = Math.abs(depth - 342) < 19 && ((u > 516 && u < 684) || (u > 797 && u < 965));
        if (!belowWall && guaitaOffset > guaitaWidth + 22 && depth >= 285 && depth <= 449) {
          const shelf = limestoneShelf(u, depth, guaitaBeds, fractured);
          if (shelf) {
            const material = shelf.exposed ? "limestoneBed" : relief > 0.37 ? "talusGrass" : "scree";
            return {z: z + shelf.rise, material};
          }
        }
        if (depth >= firstBed && depth < crest && (u >= 535 && u <= 984 || strata > 0.74 && depth < upperBed)) {
          if (firstRise || lastRise) return {z, material: strata < 0.34 ? "cliffStone" : "scarpStone"};
          if (depth < upperBed) return {z, material: relief < 0.23 ? "cliffStone" : "limestoneBed"};
          return {z, material: relief < 0.31 ? "limestoneBed" : "ridgeStone"};
        }
        return {z, material: relief + fractured * 0.21 > (u >= 485 && u <= 1005 ? 0.61 : 0.42) ? "slopeGreen" : "scree"};
      }
      const spur = clamp(Math.max(-177 - u, u - 1168) * 0.34 + Math.abs(v) * 0.1, 0, 57);
      const rock = spur < 33 && fractured + relief > 0.93;
      return {z: -4 - spur + relief * 4, material: rock ? "cliffStone" : relief > 0.45 ? "slopeGreen" : "valley"};
    }

    const shadeSteps = [0.76, 0.84, 0.92, 1, 1.06, 1.12, 1.18];
    const terrain = {
      base: "land",
      color: colors.pianelloStone,
      floorColor: colors.pianelloStone,
      colors,
      shadeSteps,
      walkableMaterials,
      shoreDatum,
      sample,
      isWater() { return false; },
      elevation(u, v) { return Math.round(sample(u, v).z / cell) * cell; },
      features: [{
        shape: "area",
        material: "pianelloStone",
        level: 0,
        points: [[54, -191], [951, -191], [951, 191], [54, 191]]
          .map(([u, v]) => [-(u - 500) * sin - v * cos, (u - 500) * cos - v * sin]),
      }],
      build(renderer, camera) {
        const half = 546, width = 2 * half + 1, area = width * width, origin = 24;
        const grid = {...createFieldTerrainGrid(), cell, half, width, area};
        const palette = {}, names = [];
        for (const [name, hex] of Object.entries(colors)) {
          const n = Number.parseInt(hex.slice(1), 16), c = [n >>> 16, n >>> 8 & 255, n & 255];
          const swatches = shadeSteps.map(s => c.reduce((acc, x) => (acc << 8) | Math.min(255, Math.round(x * s)), 0));
          const first = palette[name] = grid.ramp(...swatches);
          swatches.forEach((_, i) => { names[first + i] = name; });
        }
        const heights = new Uint8Array(area), tops = new Uint8Array(area), faces = new Uint8Array(area), raw = new Float32Array(area);
        const stoneSide = new Uint8Array(area);
        let highest = origin;
        for (let row = 0; row < width; row++) {
          const u = 500 + (row - half) * cell;
          for (let col = 0; col < width; col++) {
            const i = row * width + col, v = (half - col) * cell;
            const {z, material} = sample(u, v);
            raw[i] = z;
            heights[i] = Math.max(0, origin + Math.round(z / cell));
            highest = Math.max(highest, heights[i]);
            tops[i] = palette[material];
            const exposed = material === "cliffStone" || material === "limestoneBed" ||
              material === "scarpStone" || material === "ridgeStone" || material === "ledgeStone";
            stoneSide[i] = walkableMaterials.has(material) ? 1 : exposed ? 2 : 0;
          }
        }
        for (let row = 0; row < width; row++) for (let col = 0; col < width; col++) {
          const i = row * width + col, z = raw[i];
          const du = ((row + 1 < width ? raw[i + width] : z) - (row ? raw[i - width] : z)) / (2 * cell);
          const dv = ((col ? raw[i - 1] : z) - (col + 1 < width ? raw[i + 1] : z)) / (2 * cell);
          const shade = clamp(Math.round((du * 0.72 - dv * 0.39) * 2.2), -2, 2);
          const topShade = stoneSide[i] ? shade : Math.round(shade / 2);
          faces[i] = stoneSide[i] === 1 ? palette.retainingStone + 2 + Math.round(shade / 2) : tops[i] + 3 + topShade;
          tops[i] += 3 + topShade;
        }
        const surface = {
          ...renderer,
          drawStack(canvas, volume, angle, options) {
            return renderer.drawStack(canvas, volume, angle, {...options, surface: true});
          },
        };
        const baked = bakeFieldTerrain(surface, camera, grid, origin, heights, tops, highest, (row, col, i, z) => {
          if (stoneSide[i] === 1) return faces[i] - Number((z - (row >> 3) % 2) % 3 === 0);
          if (stoneSide[i] === 2) return faces[i] - Number((z + (row >> 5) + (col >> 6)) % 5 === 0);
          return faces[i];
        });
        baked.materialAt = (u, v) => {
          const row = Math.round((u - 500) / cell) + half, col = half - Math.round(v / cell);
          return row >= 0 && row < width && col >= 0 && col < width ? names[tops[row * width + col]] : null;
        };
        return baked;
      },
    };
    return {terrain};
  }

  const ledgeLevel = -12;
  const laneLevel = -28;

  function smAssets(terrain) {
    const colors = {
      stone: ["#9e927e", "#c1b49d", "#d8cbb3"],
      stoneLight: ["#b1a48e", "#d1c4aa", "#e9ddc3"],
      stoneShade: ["#827768", "#aa9c84", "#c7b89e"],
      roofTile: ["#824737", "#a66650", "#c37d61"],
      roofWarm: ["#945844", "#af7257", "#c98d69"],
      roofDark: ["#734235", "#915746", "#ad6d54"],
      inner: ["#39342d", "#54483d", "#6c5d50"],
      shutter: ["#41564b", "#5a7160", "#778878"],
      cypress: ["#2f4b2f", "#436142", "#587b55"],
      pineLeaf: ["#355230", "#486640", "#5f8154"],
      trunk: ["#493a2e", "#5e4c3d", "#786250"],
      marble: ["#ded8cc", "#f5f0e6", "#ffffff"],
      glass: ["#2f424e", "#465e6d", "#648090"],
      needleTip: ["#465a38", "#60764b", "#839564"],
      cliffScrub: ["#4c5b3d", "#69805a", "#8d9d72"],
      seedHead: ["#7c6e48", "#a48f61", "#c6b582"],
    };

    const assets = [];
    const props = [];

    // 1. Beni Terrace Corner House & Stone Retaining Plinth (+v foreground left at z=-10..+28)
    {
      const m = smModel(1.4, 0, 0);
      m.box(-75, 75, -24, 24, 0, 15, "stone");
      smAshlar(m.box, -75, 75, -24, 24, 0, 14, "stoneShade");
      m.box(-75, 75, -24.5, 24.5, 12, 15, "stoneLight");
      m.box(-56, 56, -18, 18, 15, 31, "stoneLight");
      for (const edge of [-18, 18]) {
        for (const wx of [-36, 0, 36]) {
          m.box(wx - 6, wx + 6, edge - 1.6, edge + 1.6, 19, 29, "stoneShade");
          m.box(wx - 3.5, wx + 3.5, edge - 2, edge + 2, 20, 27, "inner");
          for (const side of [-1, 1]) {
            const x = wx + side * 4.6;
            m.box(x - 1.6, x + 1.6, edge - 2.6, edge + 2.6, 19.5, 28, "shutter");
          }
          m.box(wx - 7, wx + 7, edge - 2, edge + 2, 18, 20, "stone");
        }
        m.box(-54, 54, edge - 1.3, edge + 1.3, 28.5, 31, "stoneShade");
      }
      for (const face of [-56, 56]) {
        smPointedWindow(m.box, face, 0, 12, 15, 23, 29, "stoneShade");
      }
      smTileRoof(m.box, -54, 54, -17, 17, 31, 3);
      m.box(33, 39, -10, -4, 34, 44, "stoneShade");
      m.box(32, 40, -11, -3, 42, 45, "roofDark");
      assets.push({label: "beni-terrace-house", parts: m.parts, colors, lattice: true, bounds: {radius: 64, height: 34}});
    }

    // 2. Low Limestone Cliff Parapet Block
    {
      const m = smModel(1.1, 0, 0);
      m.box(-40, 40, -5, 5, 0, 7.5, "stone");
      for (const v of [-5, 5]) for (let u = -38; u < 36; u += 12) {
        m.box(u, u + 9, v - .8, v + .8, 1, 4.5, "stoneShade");
      }
      m.box(-40, 40, -5.4, 5.4, 5, 7.5, "stoneLight");
      assets.push({label: "parapet-seg", parts: m.parts, colors, lattice: true, bounds: {radius: 40, height: 10}});
    }

    // 3. Crenellated West Cliff Parapet (Monte Titano edge)
    {
      const m = smModel(1.2, 0, 0);
      m.box(-47, 47, -6, 6, 0, 8, "stone");
      for (const v of [-6, 6]) for (let u = -44; u < 42; u += 13) {
        m.box(u, u + 10, v - .8, v + .8, 1, 5.5, "stoneShade");
      }
      m.box(-47, 47, -6, 6, 6, 8, "stoneLight");
      for (const bx of [-34, -11, 11, 34]) {
        m.box(bx - 7, bx + 7, -5.5, 5.5, 8, 12.5, "stoneShade");
        m.box(bx - 6.3, bx + 6.3, -5.5, 5.5, 10.5, 12.5, "stoneLight");
      }
      assets.push({label: "cliff-merlon", parts: m.parts, colors, lattice: true, bounds: {radius: 43, height: 15}});
    }

    // 4. North Terrace Overlook Stone Bastion
    {
      const m = smModel(1.3, 0, 0);
      m.box(-54, 54, -18, 18, 0, 14, "stone");
      smAshlar(m.box, -54, 54, -18, 18, 0, 13, "stoneShade");
      m.box(-54, 54, -18.8, 18.8, 11, 14, "stoneLight");
      m.box(-53, 53, 12, 18, 14, 18, "stoneShade");
      for (const u of [-43, -21, 0, 21, 43]) {
        m.box(u - 5, u + 5, 12, 18, 18, 22, "stoneLight");
      }
      for (const u of [-54, 54]) m.box(u - 1, u + 1, -17, 14, 14, 18, "stoneShade");
      assets.push({label: "north-overlook", parts: m.parts, colors, lattice: true, bounds: {radius: 46, height: 19}});
    }

    // 5. Monte Titano Ridge Wall Segment (z=20)
    {
      const m = smModel(1.5, 0, 0);
      m.box(-80, 80, -10, 10, 0, 16, "stone");
      smAshlar(m.box, -80, 80, -10, 10, 0, 15, "stoneShade");
      m.box(-80, 80, -10, 10, 13, 16, "stoneLight");
      for (let bx = -64; bx <= 64; bx += 32) {
        m.box(bx - 8, bx + 8, -9, 9, 16, 20.5, "stoneShade");
        m.box(bx - 7, bx + 7, -9, 9, 18, 21, "stoneLight");
      }
      assets.push({label: "ridge-wall", parts: m.parts, colors, lattice: true, bounds: {radius: 62, height: 22}});
    }

    // 6. First Tower Guaita (La Rocca) on Monte Titano Summit Crag (u=750, v=-375, z=20)
    {
      const m = smModel(1.4, 0, 0);
      // Pentagonal stone outer bastion plinth
      m.box(-54, 54, -30, 30, 0, 22, "stone", 4);
      smAshlar(m.box, -51, 51, -30, 30, 0, 20, "stoneShade");
      m.box(-54, 54, -30, 30, 18, 22, "stoneShade", 4);
      m.box(-55, 55, -31, 31, 21, 24, "stoneLight", 4);
      for (const side of [-1, 1]) {
        for (const u of [-47, -33, -19, 19, 33, 47]) {
          m.box(u - 4.5, u + 4.5, side * 27 - 3.5, side * 27 + 3.5, 24, 29, "stone");
        }
        for (const v of [-18, 0, 18]) {
          m.box(side * 51 - 3, side * 51 + 3, v - 5.5, v + 5.5, 24, 29, "stone");
        }
      }
      for (const face of [-30, 30]) for (const u of [-37, 35]) {
        m.box(u - 2.9, u + 2.9, face - 1.5, face + 1.5, 9, 15, "inner");
      }
      smPointedWindow(m.box, 54, 0, 13, 0, 11, 16, "stoneLight");
      // Main tall keep La Rocca & bell-cote belfry crown
      m.box(-23, 23, -18, 18, 24, 57, "stone");
      smAshlar(m.box, -23, 23, -18, 18, 24, 55, "stoneShade");
      for (const face of [-23, 23]) m.box(face - 1.6, face + 1.6, -2.6, 2.6, 39, 49, "inner");
      for (const face of [-18, 18]) for (const u of [-8, 8]) m.box(u - 2.5, u + 2.5, face - 1.6, face + 1.6, 39, 49, "inner");
      m.box(-25, 25, -20, 20, 54, 58, "stoneShade");
      m.box(-26, 26, -21, 21, 58, 61, "stoneLight");
      for (const bv of [-14, 0, 14]) for (const side of [-1, 1]) {
        const u = side * 23;
        m.box(u - 2.7, u + 2.7, bv - 4.5, bv + 4.5, 61, 68, "stone");
      }
      for (const bu of [-17, 0, 17]) for (const side of [-1, 1]) {
        const v = side * 18;
        m.box(bu - 4.5, bu + 4.5, v - 2.7, v + 2.7, 61, 68, "stone");
      }
      m.box(-11, 11, -9, 9, 61, 67, "stoneLight");
      m.taper(0, 0, 67, 4, 10, 5, 1, "roofTile");
      assets.push({label: "guaita-tower", parts: m.parts, colors, lattice: true, bounds: {radius: 52, height: 56}});
    }

    // 7. Italian Cypress
    {
      const m = smModel(1.15, 0, 0);
      m.taper(0, 0, 0, 7, 2.2, 1.8, 1.0, "trunk");
      m.oval(0, 0, 15, 7, 7, 9.5, "cypress");
      m.oval(0, 0, 25, 4.5, 4.5, 6.5, "cypress");
      assets.push({label: "cypress", parts: m.parts, colors, bounds: {radius: 10, height: 32}});
    }

    // 8. Mountain Slope Pine
    {
      const m = smModel(1.2, 0, 0);
      m.taper(0, 0, 0, 18, 2.8, 2.0, 1.0, "trunk");
      m.oval(0, 0, 22, 13, 13, 8, "pineLeaf");
      assets.push({label: "slope-pine", parts: m.parts, colors, bounds: {radius: 16, height: 28}});
    }

    // Wind-shaped pines and scrub take hold in the shallow soil between limestone beds.
    {
      const m = smModel(1.2, 0, 0);
      m.taper(0, 0, 0, 19, 3.5, 2.3, 1, "trunk");
      m.rod([0, 0, 9], [-7, 4, 20], 2.1, "trunk");
      m.rod([0, 0, 13], [10, -3, 25], 2.3, "trunk");
      m.oval(-8, 4, 22, 11, 9, 6, "pineLeaf");
      m.oval(9, -3, 26, 13, 10, 6, "pineLeaf");
      m.oval(1, -4, 30, 11, 9, 5, "needleTip");
      assets.push({label: "ridge-pine", parts: m.parts, colors, bounds: {radius: 21, height: 31}});
    }
    {
      const m = smModel(1, 0, 0);
      m.oval(-7, 0, 4, 9, 7, 4, "cliffScrub");
      m.oval(2, 3, 6, 10, 7, 5.5, "needleTip");
      m.oval(10, -4, 4, 8, 6, 4, "cliffScrub");
      assets.push({label: "cliff-scrub", parts: m.parts, colors, surface: true, bounds: {radius: 20, height: 13}});
    }
    {
      const m = smModel(1, 0, 0);
      for (const [u, v, lean, h] of [[-8, 1, -3, 6], [-3, -3, -1, 9], [2, 2, 1, 7], [6, -3, 3, 10]]) {
        m.rod([u, v, 0], [u + lean, v + 1, h], 1.3, "needleTip");
        if (h > 7) m.oval(u + lean, v + 1, h, 1.8, 1.5, 1.5, "seedHead");
      }
      assets.push({label: "scree-tuft", parts: m.parts, colors, surface: true, bounds: {radius: 15, height: 12}});
    }

    // 9. Statua della Libertà (white Carrara marble Liberty Statue behind ally fort u=1078)
    {
      const m = smModel(1.1, 0, 0);
      m.taper(0, 0, 0, 18, 17, 15, 1.0, "stoneLight");
      m.taper(0, 0, 0, 3, 19, 18, 1.0, "stoneShade");
      m.taper(0, 0, 14, 4, 17, 16, 1.0, "stoneShade");
      m.taper(0, 0, 18, 17, 6.5, 4.2, 1.0, "marble");
      m.oval(0, 0, 37, 3.2, 3.2, 4, "marble");
      m.rod([0, 0, 30], [4, 7, 34], 2, "marble");
      assets.push({label: "liberty-statue", parts: m.parts, colors, lattice: true, bounds: {radius: 20, height: 40}});
    }

    // --- Placement across the 3 regions + Liberty Statue ---
    // Cluster 1: 手前左 (+v, low-mid u): Beni terrace corner house, NE parapet, downhill cypresses
    props.push({label: "beni-terrace-house", at: [[195, 276, 1.32, smHeading, null, 1, ledgeLevel]]});
    for (const pu of [342, 422]) {
      props.push({label: "parapet-seg", at: [[pu, 237, 1.05, smHeading, null, 1, 0]]});
    }
    for (const [tu, tv, sz] of [[195, 355, 1.05], [345, 365, 1.08]]) {
      props.push({label: "cypress", at: [[tu, tv, sz, smHeading, null, 1, laneLevel]]});
    }

    // Cluster 2: 手前右 (+v, mid-high u): North parapet blocks, north cliff overlook bastion, slope pines
    for (const pu of [538, 618, 698, 778, 858]) {
      props.push({label: "parapet-seg", at: [[pu, 237, 1.05, smHeading, null, 1, 0]]});
    }
    props.push({label: "north-overlook", at: [[692, 274, 1.25, smHeading, null, 1, ledgeLevel]]});
    for (const [tu, tv, sz] of [[555, 355, 1.12], [720, 368, 1.16], [865, 348, 1.08]]) {
      props.push({label: "slope-pine", at: [[tu, tv, sz, smHeading, null, 1, laneLevel]]});
    }

    // Cluster 3: 奥 (-v, SW/S Monte Titano cliff edge + First Tower Guaita on summit)
    for (const pu of [165, 260, 355, 450, 545, 640, 723, 841]) {
      props.push({label: "cliff-merlon", at: [[pu, -249, 1.18, smHeading, null, 1, 0]]});
    }
    for (const [tu, tv, sz] of [[320, -305, 1.08], [565, -315, 1.12], [860, -310, 1.08]]) {
      props.push({label: "cypress", at: [[tu, tv, sz, smHeading, null, 1, 10]]});
    }
    props.push({label: "ridge-wall", at: [[600, -342, 1.45, smHeading, null, 1, 20]]});
    props.push({label: "ridge-wall", at: [[880, -342, 1.45, smHeading, null, 1, 20]]});
    props.push({label: "guaita-tower", at: [[750, -375, 1.38, smHeading, null, 1, 20]]});

    function plant(label, positions) {
      props.push({label, at: positions.map(([u, v, size, angle = smHeading]) =>
        [u, v, size, angle, null, 1, terrain.elevation(u, v)])});
    }
    plant("ridge-pine", [[75, 397, 1.08, 291], [110, 419, 1.23], [163, 443, 0.98, 339],
      [265, 424, 1.02, 319], [313, 453, 1.36], [355, 462, 0.97, 286], [394, 427, 0.92, 329],
      [552, 424, 1.1, 290], [627, 466, 1.32], [687, 468, 0.89, 331], [727, 451, 1.16, 298],
      [774, 467, 1.06], [851, 420, 0.86, 290], [902, 451, 0.91, 327],
      [520, -307, 0.96, 294], [550, -391, 1.2], [587, -413, 1.03, 332], [624, -389, 1.09, 292],
      [876, -389, 0.99], [911, -301, 0.85, 327], [925, -407, 1.28], [971, -376, 0.95, 292], [985, -419, 1.11]]);
    plant("cliff-scrub", [[43, 392, 0.88], [87, 430, 1.06], [119, 454, 0.93], [143, 424, 1.08], [191, 429, 0.96],
      [240, 417, 1.07], [284, 447, 1.13], [319, 474, 1.01], [372, 448, 1.05], [423, 436, 0.88],
      [538, 409, 1.02], [571, 447, 1.13], [604, 458, 0.94], [651, 479, 1.07], [707, 445, 0.96],
      [757, 476, 1.07], [801, 438, 1.06], [831, 444, 0.85], [885, 426, 0.94],
      [516, -361, 0.9], [537, -378, 1.04], [569, -410, 0.86], [602, -391, 0.97], [636, -416, 0.88],
      [866, -376, 0.92], [894, -408, 1.0], [907, -426, 1.12], [947, -392, 0.93], [979, -402, 0.92]]);
    plant("scree-tuft", [[54, 407, 0.94], [73, 425, 0.97], [103, 447, 1.02], [131, 438, 0.89], [176, 446, 0.97],
      [248, 439, 0.93], [271, 458, 1.1], [308, 450, 0.85], [346, 444, 0.95], [403, 453, 1.06],
      [552, 443, 0.94], [589, 484, 1.02], [622, 490, 1.06], [663, 454, 0.97], [699, 490, 0.9],
      [748, 441, 0.93], [793, 453, 1.07], [812, 466, 0.88], [872, 443, 1.0],
      [534, -366, 0.84], [575, -383, 0.92], [615, -414, 1.03], [884, -373, 0.99], [953, -406, 0.88]]);

    // Axis End behind Ally Fort: Statua della Libertà
    props.push({label: "liberty-statue", at: [[1078, 0, 1.15, smHeading, null, 1, 0]]});

    return {assets, props};
  }

  function smFrames(renderer, fallback, assets) {
    const slots = ["iv", "ash", "ink", "red", "sun", "apr", "tea", "pink", "sea", "sky", "ice", "lil", "plum",
      "moss", "lime", "wood", "clay", "slate", "deep", "steel", "foam", "gold", "gum", "berry", "tan"];
    const palettes = new Map();
    function paint(parts, colors) {
      if (!colors) return {parts};
      if (!palettes.has(colors)) {
        const entries = Object.entries(colors);
        if (entries.length > slots.length) throw new RangeError("サンマリノの色数が上限を超えました");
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

  function smFortStamp(renderer, camera, fort, paint) {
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

  const fort = sanMarinoPalazzo();
  const {terrain} = sanMarinoTerrain();

  registerRegionalField({
    country: "eu",
    id: 35,
    key: "san-marino",
    place: "サンマリノ",
    name: "プッブリコ宮殿と自由広場",
    site: "サンマリノ市、プッブリコ宮殿北西正面と自由広場（イル・ピアネッロ）",
    landmark: "プッブリコ宮殿北西正面の3連尖頭アーチ中央開口",
    description: "プッブリコ宮殿の尖頭アーチを抜けると、石灰岩の敷石に細い十字の目地が走る自由広場に出る。宮殿脇の坂道と胸壁の石段は、岩棚の下でベニ宮殿側の家と展望テラスを結ぶ道に合流する。広場の先でピアネッロ通りが枝分かれし、奥の胸壁の切れ目を通る支道はティターノ山の岩棚を上って第一の塔グアイタ砦へ向かう。味方砦に沿って曲がる石畳は、自由の女神像へ続く。",
    sources: [
      ["Paola Masi『San Marino City Fortified』・自由広場と周囲の建物", "https://www.asfasanmarino.net/wpasfa/documenti/Libro_citta_fortificata_en_T.pdf#page=36"],
      ["サンマリノ観光局・自由広場と旧市街の街路案内", "https://www.visitsanmarino.com/pub2/VisitSM/dam/jcr%3Ad55cf6f7-b5f4-481f-89de-e6f3d3fdf5f2/OSPITALIT%C3%80%20A%20SAN%20MARINO%20SENZA%20BARRIERE.pdf#page=8"],
      ["ICOMOS・サンマリノ歴史地区とティターノ山", "https://whc.unesco.org/document/152153#page=1"],
    ],
    terrain,
    fort: fort.parts,
    fortScale: fort.unit,
    build(art, {renderer, model, sceneryFrame}) {
      const camera = art.camera;
      const ground = terrain.build(renderer, camera);
      const {assets, props} = smAssets(terrain);
      const {frame, paint, models} = smFrames(renderer, sceneryFrame, assets);
      let baseZ;
      const support = {...ground, elevation(u, v) { return baseZ ?? ground.elevation(u, v); }};
      const scene = createFieldScenery(support, frame, terrain.color, camera.pitch);
      for (const item of models.values()) model(item.label, item.parts, item.angle ?? camera.heading, item.surface);
      for (const prop of props) for (const [pu, pv, size, angle = prop.angle ?? camera.heading, motion = prop.motion, stretch, z] of prop.at) {
        baseZ = z;
        scene.place(prop.label, pu, pv, size, angle, motion, stretch);
      }
      baseZ = undefined;
      // Static hilltop limestone plaza: strictly no water or kinetic props (hasMotion: false)
      return {
        ...scene,
        terrain: ground,
        name: this.name,
        description: this.description,
        hasMotion: false,
        drawEnemyFort: smFortStamp(renderer, camera, fort, paint),
      };
    },
  });

})();
