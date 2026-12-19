"use strict";

(() => {

  const albaHeading = 309;
  const albaSill = 76;

  function albaModel(unit, originU, originV) {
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
    function taper(u, v, baseZ, height, lower, upper, depth, material) {
      add("t", [...point(u, v, baseZ), height / unit, lower / unit, upper / unit, depth], material);
    }
    return {parts, box, oval, rod, taper};
  }

  function albaBrickwork(box, u0, u1, v0, v1, z1, material) {
    for (let row = 0, z = 2; z + 2.5 < z1; row++, z += 5.5) {
      for (let v = v0 + 2 + (row % 2) * 6; v < v1 - 3; v += 12) {
        box(u1 - 1, u1 + 1.1, v, Math.min(v + 9.5, v1 - 1), z, z + 3.3, material);
      }
      for (const edge of [v0, v1]) for (let u = u0 + 2 + (row % 2) * 6; u < u1 - 3; u += 12) {
        box(u, Math.min(u + 9.5, u1 - 1), edge - 1.1, edge + 1.1, z, z + 3.3, material);
      }
    }
  }

  function albaTileRoof(box, u0, u1, v0, v1, z0, steps) {
    box(u0 - 1, u1 + 1, v0 - 1, v1 + 1, z0 - 1.2, z0 + 1.2, "roofDark");
    for (let step = 0; step < steps; step++) {
      const a = u0 + step * 4, b = u1 - step * 4;
      const c = v0 + step * 4, d = v1 - step * 4;
      const z = z0 + step * 2.4;
      box(a, b, c, d, z, z + 2.8, "roofTile");
      for (let u = a + 4 + (step % 2) * 3; u < b - 3; u += 9) {
        const tone = Math.sin(u * .39 + step * 3.1) > .4 ? "roofDark" : "roofWarm";
        box(u, u + 4, c, Math.min(d, c + 4), z + 1.6, z + 3.1, tone);
        box(u, u + 4, Math.max(c, d - 4), d, z + 1.6, z + 3.1, tone);
      }
      for (let v = c + 3; v < d - 3; v += 8) {
        box(a, Math.min(b, a + 4), v, v + 3.2, z + 1.6, z + 3.1, "roofDark");
        box(Math.max(a, b - 4), b, v, v + 3.2, z + 1.6, z + 3.1, "roofWarm");
      }
    }
    const step = steps - 1, mid = (v0 + v1) / 2, z = z0 + steps * 2.4;
    box(u0 + step * 4, u1 - step * 4, mid - 1.7, mid + 1.7, z, z + 2.3, "roofDark");
  }

  function albaArch(box, oval, alongU, face, center, base, width, spring, rise, trim = "granite") {
    const half = width / 2;
    const faceBox = (a, b, z0, z1, material, depth) => alongU
      ? box(a, b, face - depth, face + depth, z0, z1, material)
      : box(face - depth, face + depth, a, b, z0, z1, material);
    faceBox(center - half - 2.5, center + half + 2.5, base, spring, trim, 1.8);
    if (alongU) oval(center, face, spring, half + 2.5, 1.9, rise + 2.2, trim);
    else oval(face, center, spring, 1.9, half + 2.5, rise + 2.2, trim);
    faceBox(center - half, center + half, base + 1, spring, "inner", 2.4);
    if (alongU) oval(center, face, spring, half, 2.6, rise, "inner");
    else oval(face, center, spring, 2.6, half, rise, "inner");
  }

  function albaGateIII() {
    // Poarta a III-a (Alba Carolina Star Citadel Gate III inner Baroque triumphal facade), central tunnel OPEN at v=-20..+20, z=0..26
    const u = -8, v = 0, unit = 1.7;
    const {parts, box, oval, rod} = albaModel(unit, u, v);
    const colors = {
      limestone: ["#aaa08a", "#cbbea2", "#e4d7bc"],
      limeLight: ["#b9ad96", "#d6c8ac", "#ebdfc6"],
      limeShade: ["#887c69", "#a69a84", "#c4b499"],
      brickWall: ["#824b3d", "#a6614e", "#c37b62"],
      brickCourse: ["#87523f", "#b27158", "#c58a70"],
      roofTile: ["#784836", "#965b48", "#b27458"],
      roofDark: ["#6e4135", "#8d5243", "#ab6952"],
      roofWarm: ["#87523f", "#aa6951", "#c18465"],
      gold: ["#b38d2e", "#d7ae44", "#f0cb66"],
      inner: ["#2f2924", "#463d35", "#605449"],
      glass: ["#2e424e", "#465e6d", "#648090"],
    };

    // 1. Star Bastion Flanking Spurs behind Gate III (-35..58, v=±176..±226)
    for (const [va, vb] of [[-224, -176], [176, 224]]) {
      box(-35, 58, va, vb, 0, 26, "brickWall");
      albaBrickwork(box, -35, 58, va, vb, 25, "brickCourse");
      box(-36, 59, va - 1, vb + 1, 23, 26, "limeShade");
      box(-36, 59, va - 1, vb + 1, 26, 30, "limeLight");
    }

    // 2. Flanking Vauban Brick Curtain Wings (-192..-64 and +64..+192) with stone cornice & tile parapet
    for (const [va, vb] of [[-192, -64], [64, 192]]) {
      box(12, 68, va, vb, 0, 26, "brickWall");
      albaBrickwork(box, 12, 68, va, vb, 25, "brickCourse");
      box(11, 69, va, vb, 0, 4, "limeShade");
      box(11, 70, va, vb, 24, 27, "limeShade");
      box(11, 70, va, vb, 26, 31, "limeLight");
      albaTileRoof(box, 15, 65, va + 4, vb - 4, 31, 3);
      for (let x = va + 21; x < vb - 14; x += 32) {
        box(67, 70, x - 4.5, x + 4.5, 8, 20, "limeShade");
        box(67.5, 70.8, x - 2.5, x + 2.5, 10, 17.5, "inner");
      }
    }

    // 3. Central Baroque Triple-Arch Triumphal Monument (Open central carriage arch v=-20..+20, z=0..26; outer pedestrian blind arches)
    box(-40, 20, -64, 64, 0, 28, "inner");
    for (const [va, vb] of [[-64, -21], [21, 64]]) {
      box(16, 76, va, vb, 0, 32, "limestone");
      albaArch(box, oval, false, 76, (va + vb) / 2, 0, 18, 16, 7, "limeShade");
    }
    box(14, 75, -60, 60, 26, 48, "limeLight");
    for (const c of [-61, -27, 27, 61]) {
      box(73, 77, c - 4, c + 4, 0, 39, "limestone");
      box(73, 77.3, c - 6, c + 6, 0, 5, "limeShade");
      for (let z = 7; z < 35; z += 6.5) box(74.5, 77.4, c - 4.8, c + 4.8, z, z + 4.5, "limeLight");
      box(72, 77.3, c - 7, c + 7, 37, 41, "limeShade");
    }
    for (const side of [-1, 1]) for (let i = 0; i < 4; i++) {
      const a = side * (20 - i * 5), b = a - side * 4.8;
      box(75, 77.1, Math.min(a, b), Math.max(a, b), 26 + i * 1.8, 32 + i * 1.8, "limeShade");
    }
    box(74, 77.4, -4.5, 4.5, 32, 41, "limestone");
    for (const c of [-44, 44]) {
      box(74, 76.9, c - 10, c + 10, 27, 34, "limeShade");
      oval(76.3, c, 34.5, 1.6, 5.2, 4.3, "limestone");
    }
    box(13, 76, -61, 61, 42, 45, "limeShade");
    box(13, 76, -61, 61, 46, 50, "limestone");
    box(13, 77, -63, 63, 49, 52, "limeLight");
    // Pyramid attic base + Emperor Charles VI gilded equestrian finial
    for (let k = 0; k < 3; k++) {
      box(28 + k * 4, 62 - k * 4, -22 + k * 5, 22 - k * 5, 50 + k * 3.5, 54 + k * 3.5, "limestone");
    }
    box(37, 55, -10, 10, 59, 62, "limeShade");
    oval(45, 0, 66.2, 5, 7.5, 4.5, "gold");
    for (const x of [-5, 5]) rod([44, x, 66], [46, x + 1, 61.5], 1.7, "gold");
    rod([45, -5, 67.5], [45, -9, 71], 2.5, "gold");
    oval(45, -9, 71, 2.5, 3.5, 2.4, "gold");
    oval(45, 0, 72, 3, 2.8, 5, "gold");

    return {parts, colors, unit, u, v, sill: albaSill, bounds: {radius: 170, height: 68}};
  }

  function albaTerrain() {
    const cell = 4;
    const {clamp, hash, noise} = createFieldTerrainGrid();
    const yaw = albaHeading * Math.PI / 180;
    const sin = Math.sin(yaw), cos = Math.cos(yaw);

    const colors = {
      streetSett: "#98958c",
      streetKerb: "#b2a58f",
      forecourt: "#c8bda6",
      plazaStone: "#cfc5af",
      junctionStone: "#d1c4aa",
      junctionKerb: "#a79a81",
      townPaving: "#aca595",
      laneStone: "#b4a995",
      estateCourt: "#bbb098",
      cloisterCourt: "#bfb498",
      threshold: "#64594c",
      approachStone: "#c6b99d",
      ditchFloor: "#78664e",
      ditchPath: "#bdad8e",
      scarpStone: "#c0ad92",
      scarpFace: "#8d775d",
      earthSlope: "#918762",
      glacisGrass: "#7f905e",
      bastionGrass: "#71865a",
      meadow: "#75845a",
      gardenGrass: "#83946a",
      glacisDry: "#a19a70",
      glacisGravel: "#b2a286",
      glacisCut: "#917e61",
      yardGrass: "#929b67",
      yardVerge: "#738554",
      yardBed: "#a78c65",
    };
    const walkableMaterials = new Set([
      "streetSett", "streetKerb", "forecourt", "plazaStone", "junctionStone", "junctionKerb", "townPaving", "laneStone", "estateCourt", "cloisterCourt",
      "threshold", "approachStone", "gardenGrass",
    ]);
    const brickSizes = {
      streetSett: [20, 14], townPaving: [23, 17], plazaStone: [34, 23], junctionStone: [36, 23], junctionKerb: [41, 16], forecourt: [31, 19], laneStone: [23, 15],
      estateCourt: [28, 18], cloisterCourt: [28, 16], approachStone: [23, 16], ditchPath: [21, 16], scarpStone: [34, 18],
      glacisGravel: [15, 10],
    };
    const cityLanes = indexTerrainFeatures([
      {width: 18, points: [[180, 6], [228, 89], [292, 180], [292, 251], [358, 315], [376, 387], [392, 440]]},
      {width: 17, points: [[404, -3], [448, -102], [477, -188], [472, -253], [420, -293], [370, -403], [305, -466]]},
      {width: 17, points: [[592, 13], [613, 109], [619, 192], [653, 259], [700, 295], [722, 397], [742, 454]]},
      {width: 17, points: [[748, -6], [735, -109], [701, -217], [689, -291], [703, -394], [792, -464]]},
      {width: 16, points: [[952, 3], [939, 152], [966, 240], [1007, 327], [1072, 447]]},
      {width: 13, points: [[225, -230], [355, -240], [477, -251], [616, -261], [697, -249], [852, -238], [1001, -176], [1052, -64]]},
      {width: 13, points: [[121, 206], [214, 229], [354, 224], [539, 237], [686, 227], [824, 222], [958, 241], [1127, 283], [1274, 296], [1339, 356], [1398, 497]]},
      {width: 13, points: [[-120,423],[117,427],[248,443],[392,440],[568,465],[742,454],[919,467],[1072,447],[1284,474],[1398,497],[1575,531]]},
      {width: 12, points: [[-112,-492],[0,-457],[119,-415],[305,-466],[507,-471],[690,-453],[792,-464],[1025,-492],[1400,-529]]},
    ].map(lane => ({...lane, shape: "line", edge: 5})));
    const courts = indexTerrainFeatures([
      {material: "forecourt", points: [[66,-117],[163,-149],[206,-111],[235,14],[208,129],[129,133],[69,108]]},
      {material: "junctionStone", acrossStreet: true, edge: 14, points: [[427,-69],[460,-127],[517,-144],[607,-110],[639,-54],[638,54],[606,94],[536,115],[459,85],[427,47]]},
      {material: "plazaStone", points: [[585,131],[641,104],[788,128],[824,174],[805,245],[640,254],[605,214]]},
      {material: "forecourt", points: [[953,-81],[1053,-115],[1147,-69],[1214,-20],[1202,84],[1123,103],[995,91],[952,41]]},
      {material: "estateCourt", level: 4, points: [[147,253],[194,245],[331,248],[352,296],[337,336],[173,331],[146,294]]},
      {material: "estateCourt", level: 4, points: [[620,254],[813,242],[814,329],[759,365],[646,345],[610,312]]},
      {material: "cloisterCourt", level: 8, points: [[421,-400],[588,-419],[624,-378],[620,-314],[529,-290],[438,-313],[414,-348]]},
      {material: "cloisterCourt", level: 8, points: [[684,-399],[845,-423],[876,-367],[861,-309],[738,-309],[684,-338]]},
    ].map(court => ({shape: "area", edge: 6, ...court})));
    const gardens = indexTerrainFeatures([
      {points: [[319,135],[385,135],[397,148],[397,185],[338,185],[325,174]]},
      {points: [[290,-152],[383,-152],[395,-143],[395,-121],[290,-121]]},
      {points: [[842,156],[904,157],[916,170],[915,204],[842,201]]},
    ].map(garden => ({...garden, shape: "area", edge: 6})));
    const ravelin = indexTerrainFeatures([{
      shape: "area", edge: 47, points: [[-370,49],[-172,86],[-202,233]],
    }]);
    const northDitch = indexTerrainFeatures([{
      shape: "area", edge: 34, points: [[-171,326],[-94,273],[-28,250],[59,251],[117,272],[139,316],[107,377],[42,422],[-50,437],[-144,408]],
    }]);
    const southShoulder = indexTerrainFeatures([{
      shape: "area", edge: 39, points: [[-41,-238],[52,-231],[138,-254],[176,-307],[110,-377],[45,-359],[-30,-314]],
    }]);
    const glacisBanks = [[145, 531, 142, 70, 0.17, 8], [429, 574, 212, 101, -0.08, 12],
      [834, 565, 239, 87, 0.10, 9]];
    const yards = [[215, 382, 58, 29], [330, 387, 40, 26], [465, 390, 55, 28],
      [630, 386, 61, 29], [813, 387, 50, 31], [960, 387, 53, 31],
      [267, -386, 59, 34], [947, -404, 69, 40]];

    function ease(from, to, value) {
      const t = clamp((value - from) / (to - from), 0, 1);
      return t * t * (3 - 2 * t);
    }

    function lerp(from, to, fraction) {
      return from + (to - from) * clamp(fraction, 0, 1);
    }

    function fortressFace(v) {
      const spread = Math.abs(v) * (v < 0 ? 1.04 : 1);
      if (spread < 223) return lerp(-58, -44, spread / 223);
      if (spread < 420) return lerp(-44, -236, (spread - 223) / 197);
      return lerp(-236, -98, (spread - 420) / 159);
    }

    function cityGrade(v) {
      const across = Math.abs(v);
      return v < 0 ? 8 * ease(204, 290, across) : 4 * ease(204, 253, across);
    }

    function shoulderAt(u, v) {
      return 0.61 * (Math.abs(v) - 236) + u - 90 + (v < 0 ? -26 : 26);
    }

    function shoulderHeight(shoulder) {
      return 10 * ease(10, 81, shoulder) * (1 - ease(117, 202, shoulder));
    }

    function ditchAt(u, v) {
      const depth = northDitch(u, v)[0]?.weight(u, v) ?? 0;
      if (depth <= 0) return null;
      const z = lerp(cityGrade(v), -16, ease(0.08, 0.66, depth));
      if (depth < 0.37) {
        const grit = noise(u / 31 + 5, v / 34 - 3);
        if (depth < 0.21) return {z, material: grit > 0.61 ? "glacisDry" : "bastionGrass"};
        return {z, material: grit > 0.47 && depth > 0.25 ? "glacisGravel" : "earthSlope"};
      }
      if (depth < 0.66) return {z, material: "scarpStone"};
      const belowFlank = Math.abs(v - (308 - 0.36 * u + 0.0048 * Math.max(0, u) ** 2)) < 9;
      return {z, material: belowFlank ? "ditchPath" : "ditchFloor"};
    }

    function southBankAt(u, v) {
      const inset = southShoulder(u, v)[0]?.weight(u, v) ?? 0;
      if (inset <= 0) return null;
      const z = cityGrade(v) + 8 * ease(0.07, 0.79, inset);
      if (inset < 0.32) {
        const stoneFoot = inset < 0.16 && u > 0 && u < 140 && v > -310;
        return {z, material: stoneFoot ? "scarpStone" : "earthSlope"};
      }
      return {z, material: "bastionGrass"};
    }

    function outerWorks(u, v) {
      const approachCenter = lerp(-78, 0, (u + 411) / 327) + 12 * ease(-165, -85, u) * (1 - ease(-72, -25, u));
      const approachWidth = 20 + 10 * ease(-265, -178, u) - 8 * ease(-88, -39, u);
      const obeliskCourt = Math.abs(u + 174) * 0.64 + Math.abs(v + 17);
      if (obeliskCourt < 49) return {z: -4, material: obeliskCourt > 44 ? "streetKerb" : "forecourt"};
      if (Math.abs(v - approachCenter) < approachWidth) {
        const descent = -4 - 9 * ease(-166, -111, u);
        const z = lerp(descent, 0, ease(-108, -59, u));
        const edge = Math.abs(v - approachCenter) > approachWidth - 4;
        return {z, material: edge ? "streetKerb" : "approachStone"};
      }
      if (u >= -42 && Math.abs(v) <= 228) return {z: 0, material: "townPaving"};

      const distance = u - fortressFace(v);
      if (distance >= 0) {
        const rise = 12 * ease(3, 54, distance) * ease(208, 257, Math.abs(v));
        const upper = Math.max(cityGrade(v), shoulderHeight(shoulderAt(u, v)) * (1 - ease(398, 431, Math.abs(v))));
        return {z: lerp(rise, upper, ease(-57, 53, u)), material: distance < 7 ? "scarpStone" : "bastionGrass"};
      }
      if (distance > -32) {
        const z = lerp(-20, 0, ease(-32, 0, distance));
        return {z, material: distance > -14 ? "scarpStone" : "earthSlope"};
      }
      if (distance >= -105) {
        const z = lerp(-20, -8, 1 - ease(-105, -79, distance));
        return {z, material: distance < -80 ? "earthSlope" : Math.abs(distance + 57) < 10 ? "ditchPath" : "ditchFloor"};
      }
      const outerBank = ravelin(u, v)[0]?.weight(u, v) ?? 0;
      if (outerBank > 0) return {z: lerp(-8, 8, outerBank), material: outerBank > 0.28 ? "glacisGrass" : "earthSlope"};
      const vegetation = noise(u / 139, v / 113);
      return {z: -8, material: vegetation > 0.48 ? "glacisGrass" : "meadow"};
    }

    function grassBank(u, v, grade) {
      if (v < 481 || v > 698 || u < 55 || u > 1080) return;
      const grain = noise(u / 49 + 11, v / 43 - 7);
      for (const [midU, midV, length, width, slant, height] of glacisBanks) {
        const along = (u - midU) / length;
        if (Math.abs(along) >= 1) continue;
        const across = (v - midV - (u - midU) * slant) / width;
        const edge = along * along + across * across + (grain - 0.5) * 0.29;
        if (edge >= 1) continue;
        const rise = (4 * ease(-0.64, -0.44, across) + (height - 4) * ease(0.12, 0.31, across)) * (1 - ease(0.53, 1, edge));
        const grit = noise(u / 27, v / 25 + 3);
        const gravel = Math.abs(across - 0.31 + (grit - 0.5) * 0.31) < 0.16 && edge < 0.89;
        const material = gravel ? "glacisGravel" : grain + grit * 0.14 > 0.58 ? "glacisGrass" : "glacisDry";
        return {z: grade + rise, material};
      }
    }

    function plantedYard(u, v, grade) {
      if (Math.abs(v) < 343 || Math.abs(v) > 444) return;
      for (const [midU, midV, width, depth] of yards) {
        const edge = Math.hypot((u - midU) / width, (v - midV) / depth);
        if (edge >= 1) continue;
        const texture = noise(u / 19 + 5, v / 24);
        const material = edge > 0.84 ? "yardVerge" : edge > 0.57 && texture > 0.62 ? "yardBed" : "yardGrass";
        return {z: grade, material};
      }
    }

    function sample(u, v) {
      const across = Math.abs(v);
      if (u >= -39 && u < albaSill && across <= 22) return {z: 0, material: "threshold"};
      if (v >= 250 && v < 440 && u > -172 && u < 140) {
        const ditch = ditchAt(u, v);
        if (ditch) return ditch;
      }
      if (v < -229 && v > -379 && u > -42 && u < 177) {
        const shoulder = southBankAt(u, v);
        if (shoulder) return shoulder;
      }
      if (u < 54) {
        const outer = outerWorks(u, v);
        const outerLane = across > 409 && cityLanes(u, v).some(path => path.weight(u, v) > 0.24);
        return outerLane ? {z: outer.z, material: "laneStone"} : outer;
      }

      const streetWidth = 32 + 9 * ease(157, 332, u) - 12 * ease(959, 1150, u);
      const streetCenter = 13 * ease(329, 481, u) - 21 * ease(672, 914, u) + 23 * ease(1149, 1396, u);
      const offset = Math.abs(v - streetCenter);
      const court = courts(u, v).find(plot => plot.weight(u, v) > 0.12);
      if (court?.acrossStreet) {
        return {z: 0, material: court.weight(u, v) < 0.78 ? "junctionKerb" : court.material};
      }
      if (offset < streetWidth) return {z: 0, material: offset > streetWidth - 6 ? "streetKerb" : "streetSett"};

      const rise = cityGrade(v);
      const lane = cityLanes(u, v).find(path => path.weight(u, v) > 0.17);
      if (court) {
        const z = court.level ?? 0;
        if (court.weight(u, v) < 0.71) return {z, material: "streetKerb"};
        return {z, material: court.material};
      }
      if (lane) return {z: rise, material: lane.weight(u, v) > 0.57 ? "laneStone" : "streetKerb"};
      const garden = gardens(u, v).find(plot => plot.weight(u, v) > 0.15);
      if (garden) return {z: rise, material: garden.weight(u, v) > 0.72 ? "gardenGrass" : "estateCourt"};

      const vegetation = noise(u / 103, v / 89);
      if (across < 209 + 17 * vegetation) return {z: rise, material: "townPaving"};
      const yard = plantedYard(u, v, rise);
      if (yard) return yard;
      if (u < 271 && across > 232 && across < 412) {
        const shoulder = shoulderAt(u, v);
        const bank = shoulderHeight(shoulder) * (1 - ease(398, 431, across));
        return {z: Math.max(rise, bank), material: shoulder > 13 && shoulder < 26 ? "earthSlope" : "bastionGrass"};
      }
      const bank = grassBank(u, v, rise);
      if (bank) return bank;
      return {z: rise, material: vegetation > 0.58 ? "glacisGrass" : "meadow"};
    }

    function stoneLight(u, v, length, depth) {
      const row = Math.floor(v / depth);
      const along = u + (row & 1) * length / 2;
      const block = Math.floor(along / length);
      const joint = along - block * length < 3 || (v - row * depth < 3 && hash(block + 12, row) > 0.32);
      return (hash(block, row) - 0.5) * 1.65 - (joint ? 0.95 : 0);
    }

    const shadeSteps = [0.88, 0.924, 0.965, 1, 1.033, 1.068, 1.11];
    const terrain = {
      base: "land",
      color: colors.townPaving,
      floorColor: colors.streetSett,
      colors,
      shadeSteps,
      walkableMaterials,
      sample,
      isWater() { return false; },
      elevation(u, v) { return Math.round(sample(u, v).z / cell) * cell; },
      features: [{
        shape: "area",
        material: "townPaving",
        level: 0,
        points: [[42, -198], [966, -198], [966, 198], [42, 198]]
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
            const stone = brickSizes[material];
            const texture = stone ? stoneLight(u, v, ...stone) : (noise(u / 60, v / 53) - 0.5) * 2.23;
            tops[i] = palette[material] + Math.round(3 + texture);
          }
        }
        for (let row = 0; row < width; row++) for (let col = 0; col < width; col++) {
          const i = row * width + col, z = raw[i], m = names[tops[i]];
          const du = ((row + 1 < width ? raw[i + width] : z) - (row ? raw[i - width] : z)) / (2 * cell);
          const dv = ((col ? raw[i - 1] : z) - (col + 1 < width ? raw[i + 1] : z)) / (2 * cell);
          const shade = Math.max(-2, Math.min(2, Math.round((du * 0.72 - dv * 0.39) * 2.2)));
          tops[i] = palette[m] + clamp(tops[i] - palette[m] + shade, 0, shadeSteps.length - 1);
          const scarp = m === "approachStone" || m === "scarpStone" || m === "forecourt" && z < 0;
          const side = scarp ? "scarpFace" : m === "glacisGravel" || m === "glacisDry" ? "glacisCut" : m;
          faces[i] = palette[side] + clamp(2 + shade, 0, shadeSteps.length - 1);
        }
        const surface = {
          ...renderer,
          drawStack(canvas, volume, angle, options) {
            return renderer.drawStack(canvas, volume, angle, {...options, surface: true});
          },
        };
        const baked = bakeFieldTerrain(surface, camera, grid, origin, heights, tops, highest, (_r, _c, i) => faces[i]);
        baked.materialAt = (u, v) => {
          const row = Math.round((u - 500) / cell) + half, col = half - Math.round(v / cell);
          return row >= 0 && row < width && col >= 0 && col < width ? names[tops[row * width + col]] : null;
        };
        return baked;
      },
    };
    return {terrain};
  }

  function albaAssets(terrain) {
    const colors = {
      brick: ["#94513d", "#b46750", "#cf7f65"],
      brickCourse: ["#8c5342", "#b5715b", "#cb8970"],
      granite: ["#a79c89", "#c5bba5", "#e3d8c1"],
      cream: ["#b2a48b", "#d3c5a8", "#eadcc2"],
      stoneShade: ["#867963", "#a99a81", "#c5b89d"],
      inner: ["#37322c", "#4b4238", "#66594b"],
      roofTile: ["#794837", "#995d49", "#b5755c"],
      roofDark: ["#6e4136", "#8d5243", "#ab6952"],
      roofWarm: ["#87523f", "#aa6951", "#bc8065"],
      copperDome: ["#38615c", "#4f7e78", "#699a93"],
      copperRib: ["#325552", "#486d68", "#648780"],
      lindenLeaf: ["#395632", "#4d6e43", "#638857"],
      trunk: ["#4b3b2e", "#5f4c3c", "#786250"],
      glass: ["#2e424e", "#465e6d", "#648090"],
      lindenTip: ["#4b6138", "#69834e", "#8fa567"],
      grassLeaf: ["#52663e", "#778749", "#9ca66c"],
      seedHead: ["#857448", "#a9915c", "#c6b17b"],
      scree: ["#97836a", "#b3a48a", "#d0c1a5"],
    };

    const assets = [];
    const props = [];

    // 1. North Vauban Brick Edge Wall
    {
      const m = albaModel(1.25, 0, 0);
      m.box(-35, 35, -6, 6, 0, 10, "brick");
      albaBrickwork(m.box, -35, 35, -6, 6, 10, "brickCourse");
      m.box(-36, 36, -6.5, 6.5, 9, 11.5, "granite");
      assets.push({label: "brick-rim", parts: m.parts, colors, lattice: true, bounds: {radius: 36, height: 14}});
    }

    // 2. NW Granite Boulevard Rim Wall
    {
      const m = albaModel(1.25, 0, 0);
      m.box(-35, 35, -6, 6, 0, 9, "granite");
      m.box(-36, 36, -6.7, 6.7, 7, 10, "stoneShade");
      assets.push({label: "granite-rim", parts: m.parts, colors, lattice: true, bounds: {radius: 36, height: 12}});
    }

    // 3. Former Princely Palace (Palatul Principilor) North Wing Terrace
    {
      const m = albaModel(1.5, 0, 0);
      m.box(-80, 80, -24, 24, 0, 18, "cream");
      for (const side of [-24, 24]) {
        for (let wx = -54; wx <= 54; wx += 27) {
          albaArch(m.box, m.oval, true, side, wx, 4, 8, 12, 3, "granite");
          m.box(wx - 6, wx + 6, side - 2.4, side + 2.4, 3, 5, "stoneShade");
        }
        for (const u of [-77, 77]) for (let z = 0; z < 14; z += 5) {
          m.box(u - 3, u + 3, side - 1.5, side + 1.5, z, z + 3.5, "granite");
        }
      }
      for (const face of [-80, 80]) for (const v of [-10, 10]) {
        albaArch(m.box, m.oval, false, face, v, 4, 7, 12, 2.9, "granite");
      }
      m.box(-81, 81, -25, 25, 15, 18, "stoneShade");
      albaTileRoof(m.box, -77, 77, -23, 23, 18, 3);
      assets.push({label: "principilor-wing", parts: m.parts, colors, lattice: true, bounds: {radius: 66, height: 26}});
    }

    // 4. Union Hall (Sala Unirii) North Portal Terrace
    {
      const m = albaModel(1.45, 0, 0);
      m.box(-76, 76, -20, 20, 0, 16, "cream");
      for (const side of [-20, 20]) {
        for (const u of [-59, -37, 37, 59]) {
          albaArch(m.box, m.oval, true, side, u, 3, 8, 10, 3.5, "granite");
          m.box(u - 6, u + 6, side - 2.2, side + 2.2, 2, 4, "stoneShade");
        }
        for (const u of [-24, 0, 24]) {
          m.box(u - 4, u + 4, side - 2.3, side + 2.3, 0, 17, "granite");
          m.box(u - 6, u + 6, side - 2.8, side + 2.8, 13, 15.5, "stoneShade");
        }
        for (const u of [-12, 12]) albaArch(m.box, m.oval, true, side, u, 0, 11, 9, 4, "stoneShade");
      }
      for (const side of [-76, 76]) for (const v of [-10, 10]) {
        albaArch(m.box, m.oval, false, side, v, 3, 7, 10, 3.2, "granite");
      }
      m.box(-77, 77, -21, 21, 14, 17, "stoneShade");
      m.box(-76, 76, -21, 21, 17, 19, "granite");
      albaTileRoof(m.box, -73, 73, -17, 17, 19, 2);
      for (let i = 0; i < 4; i++) {
        m.box(-29 + i * 6, 29 - i * 6, -22, 22, 19 + i * 2.3, 22 + i * 2.3, "granite");
      }
      assets.push({label: "union-hall", parts: m.parts, colors, lattice: true, bounds: {radius: 62, height: 24}});
    }

    // 5. South St. Michael Bastion Brick Rampart
    {
      const m = albaModel(1.3, 0, 0);
      m.box(-42, 42, -7, 7, 0, 13, "brick");
      albaBrickwork(m.box, -42, 42, -7, 7, 12, "brickCourse");
      m.box(-43, 43, -7.5, 7.5, 12, 14.5, "granite");
      assets.push({label: "bastion-wall", parts: m.parts, colors, lattice: true, bounds: {radius: 40, height: 18}});
    }

    // 6. Obelisk of Horea, Cloșca & Crișan
    {
      const m = albaModel(1.2, 0, 0);
      m.box(-20, 20, -20, 20, 0, 13, "granite");
      m.box(-21, 21, -21, 21, 0, 3, "stoneShade");
      m.box(-19, 19, -19, 19, 10, 14, "stoneShade");
      m.box(19, 21.5, -8, 8, 5, 10, "inner");
      m.taper(0, 0, 13, 32, 9.5, 4.5, 1.0, "cream");
      assets.push({label: "horea-obelisk", parts: m.parts, colors, lattice: true, bounds: {radius: 26, height: 46}});
    }

    // 7. St. Michael's Roman Catholic Cathedral (Nave + Tall Western Belltower)
    {
      const m = albaModel(1.6, 0, 0);
      m.box(-85, 85, -36, 36, 0, 34, "cream");
      m.box(-86, 86, -37, 37, 1, 5, "stoneShade");
      for (const side of [-36, 36]) {
        for (const u of [-65, -32, 1, 34]) {
          albaArch(m.box, m.oval, true, side, u, 8, 11, 21, 6, "granite");
        }
        for (const u of [-80, -49, -16, 17, 50]) {
          m.box(u - 3.5, u + 3.5, side - 3, side + 3, 0, 29, "granite");
          m.box(u - 4, u + 4, side - 4, side + 4, 0, 6, "stoneShade");
        }
      }
      for (const side of [-85, 85]) for (const v of [-22, 0, 22]) albaArch(m.box, m.oval, false, side, v, 5, 10, 20, 5, "granite");
      m.box(-86, 86, -37, 37, 30, 34, "stoneShade");
      albaTileRoof(m.box, -83, 83, -34, 34, 34, 4);
      // Tall Cathedral Belltower at east/south corner
      m.box(50, 82, 8, 38, 0, 62, "cream");
      for (const z of [28, 44, 60]) m.box(49, 83, 7, 39, z, z + 3, "stoneShade");
      for (const face of [8, 38]) {
        albaArch(m.box, m.oval, true, face, 66, 47, 10, 54, 4.5, "stoneShade");
      }
      for (const face of [50, 82]) albaArch(m.box, m.oval, false, face, 23, 47, 10, 54, 4.5, "stoneShade");
      m.taper(66, 23, 63, 15, 14, 2, 1.0, "roofTile");
      m.rod([66, 23, 76], [66, 23, 81], 1.6, "stoneShade");
      assets.push({label: "catholic-cathedral", parts: m.parts, colors, lattice: true, bounds: {radius: 74, height: 68}});
    }

    // 8. Coronation Orthodox Cathedral with Blue-Copper Round Dome
    {
      const m = albaModel(1.55, 0, 0);
      m.box(-70, 70, -40, 40, 0, 38, "cream");
      m.box(-71, 71, -41, 41, 1, 4, "stoneShade");
      m.box(-71, 71, -41, 41, 19, 22, "granite");
      for (const side of [-40, 40]) {
        for (const u of [-49, -24, 0, 24, 49]) albaArch(m.box, m.oval, true, side, u, 9, 10, 24, 6, "stoneShade");
        for (const u of [-64, -36, 36, 64]) m.box(u - 2.2, u + 2.2, side - 2.8, side + 2.8, 4, 34, "granite");
      }
      for (const face of [-70, 70]) {
        for (const v of [-24, 24]) albaArch(m.box, m.oval, false, face, v, 9, 10, 24, 6, "stoneShade");
        albaArch(m.box, m.oval, false, face, 0, 0, 16, 23, 7, "stoneShade");
      }
      m.box(-71, 71, -41, 41, 36, 39.5, "granite");
      m.box(-66, 66, -37, 37, 39, 41, "copperRib");
      m.box(-57, 57, -32, 32, 41, 44, "copperDome");
      m.taper(0, 0, 39.5, 14, 26, 24, 1.0, "cream");
      for (let i = 0; i < 8; i++) {
        const theta = i * Math.PI / 4;
        m.oval(Math.cos(theta) * 24.3, Math.sin(theta) * 24.3, 48.5, 2.6, 2.6, 4, "inner");
      }
      m.taper(0, 0, 52, 3.5, 25, 25, 1.0, "copperRib");
      m.oval(0, 0, 56, 22, 22, 10, "copperDome");
      for (let i = 0; i < 8; i++) {
        const theta = i * Math.PI / 4;
        m.rod([Math.cos(theta) * 19.5, Math.sin(theta) * 19.5, 59], [Math.cos(theta) * 7, Math.sin(theta) * 7, 65], 1.1, "copperRib");
      }
      m.rod([0, 0, 65], [0, 0, 73], 1.4, "stoneShade");
      m.rod([-3, 0, 70], [3, 0, 70], 1.3, "stoneShade");
      assets.push({label: "orthodox-cathedral", parts: m.parts, colors, lattice: true, bounds: {radius: 64, height: 60}});
    }

    // 9. Linden Boulevard Tree
    {
      const m = albaModel(1.2, 0, 0);
      m.taper(0, 0, 0, 18, 2.8, 2.0, 1.0, "trunk");
      m.oval(0, 0, 22, 14, 14, 9, "lindenLeaf");
      assets.push({label: "linden-tree", parts: m.parts, colors, bounds: {radius: 17, height: 30}});
    }

    {
      const m = albaModel(1.25, 0, 0);
      m.taper(0, 0, 0, 23, 3.6, 2.3, 1.0, "trunk");
      m.oval(-7, 2, 23, 13, 12, 10, "lindenLeaf");
      m.oval(9, -3, 26, 12, 12, 10, "lindenLeaf");
      m.oval(-1, -2, 33, 11, 10, 9, "lindenTip");
      assets.push({label: "courtyard-linden", parts: m.parts, colors, bounds: {radius: 21, height: 36}});
    }
    {
      const m = albaModel(1, 0, 0);
      m.oval(-7, 1, 4, 9, 7, 4, "lindenLeaf");
      m.oval(3, 3, 7, 11, 8, 6, "lindenTip");
      m.oval(11, -3, 4, 7, 6, 4, "grassLeaf");
      assets.push({label: "yard-shrub", parts: m.parts, colors, surface: true, bounds: {radius: 20, height: 14}});
    }
    {
      const m = albaModel(1, 0, 0);
      for (const [u, v, height] of [[-10, 2, 6], [-5, -3, 9], [1, 2, 8], [6, -2, 11], [10, 2, 7]]) {
        m.taper(u, v, 0, height, 1.8, 0.75, 1.0, "grassLeaf");
        if (height > 8) m.oval(u, v, height, 1.65, 1.5, 1.5, "seedHead");
      }
      assets.push({label: "ditch-tussock", parts: m.parts, colors, surface: true, bounds: {radius: 15, height: 13}});
    }
    {
      const m = albaModel(1, 0, 0);
      m.oval(-8, -2, 1, 6, 4, 2.5, "scree");
      m.oval(0, 2, 2, 6, 4.5, 3.5, "scree");
      m.oval(8, -2, 1, 4, 3, 2.5, "scree");
      assets.push({label: "ditch-scree", parts: m.parts, colors, surface: true, bounds: {radius: 16, height: 7}});
    }

    // 10. West Union Centennial Obelisk (behind ally fort u=1078)
    {
      const m = albaModel(1.15, 0, 0);
      m.box(-15, 15, -15, 15, 0, 3, "stoneShade");
      m.box(-12, 12, -12, 12, 3, 6, "granite");
      m.box(-9, 9, -9, 9, 6, 15, "cream");
      m.box(-5, 5, 8, 10, 7, 13, "copperRib");
      m.box(-10, 10, -10, 10, 15, 18, "stoneShade");
      for (let k = 0; k < 5; k++) {
        const edge = 6 - .7 * k;
        m.box(-edge, edge, -edge, edge, 18 + k * 5, 23 + k * 5, "granite");
      }
      m.taper(0, 0, 43, 6, 3.8, .8, 1, "cream");
      assets.push({label: "union-obelisk", parts: m.parts, colors, lattice: true, bounds: {radius: 18, height: 44}});
    }

    // Short walls mark the courtyards around the Princely Palace and Union Hall.
    props.push({label: "brick-rim", at: [[311, 326, 1.18, albaHeading + 7, null, 1, terrain.elevation(311, 326)]]});
    props.push({label: "principilor-wing", at: [[240, 280, 1.45, albaHeading, null, 1, terrain.elevation(240, 280)]]});
    for (const [tu, tv, sz] of [[145, 360, 1.15], [285, 372, 1.2], [420, 365, 1.15]]) {
      props.push({label: "linden-tree", at: [[tu, tv, sz, albaHeading, null, 1, terrain.elevation(tu, tv)]]});
    }

    props.push({label: "granite-rim", at: [[764, 339, 1.18, albaHeading - 11, null, 1, terrain.elevation(764, 339)]]});
    props.push({label: "union-hall", at: [[710, 278, 1.38, albaHeading, null, 1, terrain.elevation(710, 278)]]});
    for (const [tu, tv, sz] of [[555, 360, 1.15], [710, 375, 1.22], [865, 358, 1.15]]) {
      props.push({label: "linden-tree", at: [[tu, tv, sz, albaHeading, null, 1, terrain.elevation(tu, tv)]]});
    }

    // Horea, Cloșca and Crișan memorial east of Gate III and the cathedral courts inside the citadel.
    props.push({label: "horea-obelisk", at: [[-174, -17, 1.22, albaHeading, null, 1, terrain.elevation(-174, -17)]]});
    props.push({label: "catholic-cathedral", at: [[515, -360, 1.55, albaHeading, null, 1, terrain.elevation(515, -360)]]});
    props.push({label: "orthodox-cathedral", at: [[768, -370, 1.48, albaHeading, null, 1, terrain.elevation(768, -370)]]});
    for (const [tu, tv, sz] of [[345, -355, 1.18], [645, -385, 1.22], [900, -355, 1.18]]) {
      props.push({label: "linden-tree", at: [[tu, tv, sz, albaHeading, null, 1, terrain.elevation(tu, tv)]]});
    }

    function plant(label, positions) {
      props.push({label, at: positions.map(([u, v, size, angle = albaHeading]) =>
        [u, v, size, angle, null, 1, terrain.elevation(u, v)])});
    }
    plant("courtyard-linden", [[177, 379, 1.0, 294], [326, 398, 0.94], [454, 390, 1.13, 330],
      [606, 392, 1.07, 296], [829, 396, 1.02], [970, 378, 0.95, 325],
      [248, -387, 1.16], [302, -412, 0.88, 293], [920, -410, 1.07, 329], [994, -404, 1.06]]);
    plant("yard-shrub", [[186, 352, 1.05], [208, 368, 0.92], [235, 390, 1.25], [274, 399, 1.04],
      [298, 383, 0.90], [320, 408, 0.94], [425, 401, 1.18], [484, 379, 0.99], [510, 396, 1.12],
      [607, 366, 0.97], [629, 405, 1.04], [656, 393, 1.16], [673, 406, 0.97],
      [771, 384, 0.96], [796, 401, 1.03], [839, 376, 0.90], [931, 389, 0.93], [961, 405, 1.05],
      [243, -367, 1.04], [269, -407, 1.16], [315, -378, 0.86], [288, -423, 1.06],
      [881, -411, 0.91], [910, -432, 0.93], [944, -395, 1.17], [973, -426, 0.99], [1016, -393, 0.91]]);

    // Low tufts and pockets of scree sit on the banks above the open ditch.
    plant("ditch-tussock", [[-27, 419, 0.90], [51, 406, 0.93], [74, 395, 1.13], [88, 407, 0.96],
      [112, 382, 1.0], [132, 360, 0.94], [142, 392, 1.14], [165, 399, 0.91],
      [66, 498, 1.20], [92, 511, 0.95], [112, 536, 1.24], [137, 537, 0.98], [146, 559, 1.19],
      [169, 551, 0.96], [186, 568, 1.25], [212, 557, 0.94], [236, 537, 1.16],
      [293, 550, 0.95], [314, 575, 1.23], [332, 597, 1.04], [355, 580, 0.88],
      [378, 609, 1.19], [398, 582, 1.04], [423, 595, 1.26], [448, 559, 1.0],
      [481, 575, 1.08], [504, 606, 0.98], [529, 595, 1.17], [549, 567, 0.96], [579, 588, 1.10],
      [657, 527, 1.12], [679, 568, 1.13], [703, 555, 0.94], [733, 594, 1.25],
      [762, 582, 1.04], [791, 614, 0.94], [822, 596, 1.20], [859, 567, 0.89], [888, 591, 1.14],
      [916, 573, 0.94], [947, 545, 1.02], [974, 578, 1.16], [1006, 573, 0.92]]);
    plant("ditch-scree", [[-41, 407, 0.92], [33, 413, 1.04], [84, 390, 0.83], [117, 374, 1.04],
      [86, 529, 0.95], [121, 554, 1.14], [165, 547, 1.12], [192, 580, 0.92], [235, 551, 1.12],
      [318, 589, 1.19], [356, 593, 0.92], [387, 605, 1.16], [434, 608, 1.1], [467, 600, 0.92],
      [508, 584, 1.22], [545, 589, 0.99], [570, 595, 1.13], [684, 552, 0.91], [730, 582, 1.19],
      [775, 584, 1.07], [813, 607, 0.89], [865, 586, 1.17], [905, 591, 1.10], [946, 562, 0.95], [995, 560, 1.12]]);

    // West-Axis Union Monument behind ally fort (u=1078)
    props.push({label: "union-obelisk", at: [[1078, 0, 1.15, albaHeading, null, 1, 0]]});

    return {assets, props};
  }

  function albaFrames(renderer, fallback, assets) {
    const slots = ["iv", "ash", "ink", "red", "sun", "apr", "tea", "pink", "sea", "sky", "ice", "lil", "plum",
      "moss", "lime", "wood", "clay", "slate", "deep", "steel", "foam", "gold", "gum", "berry", "tan"];
    const palettes = new Map();
    function paint(parts, colors) {
      if (!colors) return {parts};
      if (!palettes.has(colors)) {
        const entries = Object.entries(colors);
        if (entries.length > slots.length) throw new RangeError("アルバ・ユリアの色数が上限を超えました");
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

  function albaFortStamp(renderer, camera, fort, paint) {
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

  const fort = albaGateIII();
  const {terrain} = albaTerrain();

  registerRegionalField({
    country: "eu",
    id: 25,
    key: "romania",
    place: "ルーマニア",
    name: "アルバ・カロリナ星形要塞第3門",
    site: "アルバ県アルバ・ユリア市、アルバ・カロリナ要塞第3門（Poarta a III-a）と要塞中央広場",
    landmark: "第3門・カロル6世騎馬彫像下のバロック凱旋アーチ門",
    description: "アルバ・カロリナ要塞の第3門から城内へ出ると、ミハイ・ヴィテアズル通りの石畳が西の第4門へ向かう。横道は小広場や統一館、大聖堂の前庭へ続く。第3門の東では、カピストラーノとエウゲンの稜堡から乾濠へ芝の斜堤が落ち、道が第2門へ下る。ホレアらを記念するオベリスクは門外の石張りに立つ。戦場では城内の距離を縮め、通りを平らにつないでいる。",
    sources: [
      ["Alba Iulia QR・城内入口の第3門", "https://albaiuliaqr.ro/poarta-a-iii-a-cetatii-alba-carolina/"],
      ["Alba Iulia QR・西側の第4門", "https://albaiuliaqr.ro/poarta-a-iv-a-cetatii-alba-carolina/"],
      ["アルバ・ユリア市・稜堡と乾濠の構造", "https://www.apulum.ro/index.php/patrimoniu_en/fortificatie/1629"],
      ["Alba Iulia QR・門外のホレアらの記念オベリスク", "https://albaiuliaqr.ro/obeliscul-horea-closca-crisan/"],
      ["アルバ・ユリア観光局・要塞と城内街路の地図", "https://turism.apulum.ro/harta-cetatii/"],
      ["ANCPI Geoportal România・星形稜堡正射・測量資料", "https://geoportal.ancpi.ro/"],
      ["Copernicus DEM GLO-30・ムレシュ河岸高台標高照合", "https://doi.org/10.5270/esa-c5d3d65"],
    ],
    terrain,
    fort: fort.parts,
    fortScale: fort.unit,
    build(art, {renderer, model, sceneryFrame}) {
      const camera = art.camera;
      const ground = terrain.build(renderer, camera);
      const {assets, props} = albaAssets(terrain);
      const {frame, paint, models} = albaFrames(renderer, sceneryFrame, assets);
      let baseZ;
      const support = {...ground, elevation(u, v) { return baseZ ?? ground.elevation(u, v); }};
      const scene = createFieldScenery(support, frame, terrain.color, camera.pitch);
      for (const item of models.values()) model(item.label, item.parts, item.angle ?? camera.heading, item.surface);
      for (const prop of props) for (const [pu, pv, size, angle = prop.angle ?? camera.heading, motion = prop.motion, stretch, z] of prop.at) {
        baseZ = z;
        scene.place(prop.label, pu, pv, size, angle, motion, stretch);
      }
      baseZ = undefined;
      // Dry elevated Vauban star-fortress stone plateau: strictly static (hasMotion: false)
      return {
        ...scene,
        terrain: ground,
        name: this.name,
        description: this.description,
        hasMotion: false,
        drawEnemyFort: albaFortStamp(renderer, camera, fort, paint),
      };
    },
  });

})();
