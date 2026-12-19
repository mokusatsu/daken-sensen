"use strict";

(() => {

  const vaticanHeading = 309;
  const vaticanSill = 76;

  function vaticanModel(unit, originU, originV) {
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

  function vaticanBasilica() {
    // Origin centered at (u=10, v=0); facade east wall at u=68, central portico sill opens cleanly to u=76.
    const u = 10, v = 0, unit = 1.75;
    const {parts, box, rod, oval, taper} = vaticanModel(unit, u, v);
    const colors = {
      travertine: ["#a08d75", "#c6b59c", "#e4d7bc"],
      travShade: ["#776a5b", "#a3927f", "#c0b094"],
      travLight: ["#b5a389", "#ddcfb1", "#f5ebd6"],
      tileSun: ["#a96046", "#c67a5c", "#d5916e"],
      tileSeam: ["#754533", "#98533f", "#b5674b"],
      archShade: ["#574b43", "#706252", "#8f7c64"],
      plinth: ["#7f7565", "#9d927f", "#b8ac98"],
      inner: ["#2f2925", "#443b35", "#5f534b"],
      bronze: ["#483b2c", "#66533e", "#876f52"],
      tile: ["#8d4d3a", "#ad6249", "#c7785b"],
      domeLead: ["#596469", "#748186", "#95a3a8"],
      domeRib: ["#8e9694", "#b2bab5", "#cfd6cf"],
      glass: ["#304452", "#486375", "#688598"],
      clockFace: ["#c8c1b2", "#e5dfd0", "#f8f4e8"],
      gold: ["#a88236", "#d5ac4e", "#f7d472"],
      statue: ["#b9ae98", "#dcd1ba", "#f0e7d4"],
    };

    // 1. Nave & Apse massing behind Maderno facade (u = -92..24)
    box(-92, 24, -92, 92, 0, 34, "travShade");
    box(-94, 25, -94, 94, 0, 4.5, "plinth");
    // Recessed windows and stone surrounds face both side courts.
    for (const side of [-1, 1]) {
      const face = (a, b, lo, hi, z, top, material) =>
        box(a, b, side > 0 ? lo : -hi, side > 0 ? hi : -lo, z, top, material);
      face(-92, 24, 90, 94, 28, 32, "archShade");
      face(-93, 25, 90, 95, 31, 35, "travLight");
      for (let pu = -88; pu < 24; pu += 22) {
        face(pu - 2, pu + 2, 91, 95, 4, 31, "travertine");
        if (pu > 8) break;
        face(pu + 5, pu + 17, 90, 94, 7, 25, "travertine");
        face(pu + 7, pu + 15, 92, 95, 10, 23, "glass");
        face(pu + 5, pu + 17, 93, 96, 23, 25, "travLight");
      }
    }
    for (let k = 0; k < 8; k++) {
      const edge = 92 - k * 11, z = 35 + k * 1.5;
      box(-93, 24, -edge, edge, z, z + 1.9, k % 3 === 1 ? "tileSun" : "tile");
      for (let x = -87; x < 22; x += 17) {
        box(x, x + 2, -edge, edge, z, z + 2, "tileSeam");
      }
    }

    // 2. Michelangelo's Great Dome (Cupola) at u = -34, v = 0 (compact z<=87 so lantern fits inside normal & compact!)
    // Drum (tambour) + 16 paired Corinthian buttress ribs + windows
    taper(-34, 0, 34, 20, 46, 45, 1.0, "travertine");
    for (let i = 0; i < 16; i++) {
      const a = 2 * Math.PI * i / 16;
      const du = Math.cos(a), dv = Math.sin(a);
      rod([-34 + du * 46, dv * 46, 35], [-34 + du * 45, dv * 45, 54], 1.75, "travLight");
      const aw = a + Math.PI / 16;
      const wu = -34 + Math.cos(aw) * 44.5, wv = Math.sin(aw) * 44.5;
      box(wu - 2.2, wu + 2.2, wv - 2.2, wv + 2.2, 40, 49, "glass");
    }
    // Dome cornice ring
    taper(-34, 0, 52.5, 2.8, 48, 47.5, 1.0, "travLight");
    // Lead-grey hemisphere built with smooth oval shells + 16 vertical ribs
    for (let step = 0; step < 12; step++) {
      const t = step / 12;
      const z0 = 55 + t * 23;
      const r = 43.5 * Math.cos(t * Math.PI * 0.44);
      taper(-34, 0, z0, 2.4, r, r * 0.94, 1.0, "domeLead");
    }
    for (let i = 0; i < 16; i++) {
      const a = 2 * Math.PI * i / 16;
      const du = Math.cos(a), dv = Math.sin(a);
      rod([-34 + du * 43.5, dv * 43.5, 55.5], [-34 + du * 24, dv * 24, 71], 1.25, "domeRib");
      rod([-34 + du * 24, dv * 24, 71], [-34 + du * 9, dv * 9, 78.5], 1.1, "domeRib");
    }
    // Lantern & Golden Cross
    taper(-34, 0, 77.5, 8.5, 9.2, 8.2, 1.0, "travLight");
    for (let i = 0; i < 8; i++) {
      const a = 2 * Math.PI * i / 8;
      rod([-34 + Math.cos(a) * 8.8, Math.sin(a) * 8.8, 78], [-34 + Math.cos(a) * 8.2, Math.sin(a) * 8.2, 86], 0.95, "travertine");
    }
    taper(-34, 0, 85.5, 4.5, 9.0, 2.0, 1.0, "domeLead");
    oval(-34, 0, 91, 2.2, 2.2, 2.2, "gold");
    rod([-34, 0, 92], [-34, 0, 96.5], 0.9, "gold");
    rod([-34, -2.5, 94.5], [-34, 2.5, 94.5], 0.75, "gold");

    // 3. Carlo Maderno East Facade (u = 24..68, v = -152..152, z = 0..43)
    box(24, 68, -152, 152, 0, 42.5, "travertine");
    box(23, 69, -153, 153, 0, 3.8, "plinth");
    // Portico recessed interior cavity (void opening for 5 bays + inner bronze doors)
    box(30, 70, -21, 21, 0, 25.5, "void");
    box(24, 30, -23, 23, 0, 26, "inner");
    // Central Filarete bronze doors slightly ajar inside central portico
    box(30, 32.5, -18, -5.5, 0, 18, "bronze");
    box(30, 32.5, 5.5, 18, 0, 18, "bronze");
    // The deep centre bay remains open from the sill to the doors.
    for (const s of [-1, 1]) {
      const edge = s * 152;
      for (const x of [34, 47, 60]) {
        box(x - 4, x + 4, edge - 2, edge + 2, 5, 34, "travShade");
        box(x - 3, x + 3, edge - 3, edge + 3, 9, 20, "inner");
        box(x - 3, x + 3, edge - 3, edge + 3, 25, 32, "glass");
        box(x - 5, x + 5, edge - 4, edge + 4, 21, 23, "travLight");
      }
      for (const y of [34, 62, 104, 136]) {
        const c = s * y, w = y === 34 || y === 136 ? 6 : 10;
        box(62, 70, c - w, c + w, 0, 17, "void");
        box(60, 63, c - w, c + w, 0, 17, "inner");
        box(64, 69, c - w + 1, c + w - 1, 2, 15, "bronze");
        for (let k = 0; k < 3; k++) {
          const a = w - 1.6 * k;
          box(66, 69, c - a, c + a, 15 + k * 2, 17.4 + k * 2, "inner");
        }
        box(66, 70, c - 6, c + 6, 24, 36, "travShade");
        box(67, 71, c - 4, c + 4, 25, 34, "glass");
        box(67, 71, c - 7, c + 7, 34, 36, "travLight");
      }
    }
    box(64, 69, -16, 16, 26, 39, "inner");
    box(66, 72, -18, 18, 25, 28, "travLight");
    for (const y of [-14, -7, 0, 7, 14]) box(69, 72, y - 1, y + 1, 27, 31, "travertine");
    box(69, 72, -17, 17, 30, 32, "travLight");
    for (const vc of [-148, -124, -84, -44, -24, 24, 44, 84, 124, 148]) {
      box(66, 70, vc - 5, vc + 5, 2, 38, "travShade");
      box(68, 72, vc - 3, vc + 3, 4, 37, "travLight");
      for (const z of [3, 35]) box(67, 73, vc - 5, vc + 5, z, z + 3, "travLight");
    }
    box(23, 72, -154, 154, 37.5, 40, "archShade");
    box(22, 73, -155, 155, 40, 43, "travLight");
    box(30, 68, -126, 126, 43, 51, "travShade");
    box(29, 70, -126, 126, 51, 53, "travLight");
    for (const sign of [-1, 1]) {
      for (let c = 56; c < 126; c += 19) box(66, 70, c * sign - 4, c * sign + 4, 45, 49, "glass");
    }
    // Pediment, balustrade and the thirteen statues over the entrance.
    for (let k = 0; k < 7; k++) {
      const span = 49 - k * 7, z = 43 + k * 2.4;
      box(44, 72, -span, span, z, z + 2.6, "travLight");
      if (span > 10) box(69, 73, 9 - span, span - 9, z, z + 2.5, "travShade");
    }
    oval(73, 0, 49, 1.8, 5, 4, "gold");
    for (let i = -6; i <= 6; i++) {
      const vs = i * 19.5, base = Math.max(53, 60 - Math.abs(i) * 6);
      box(62, 71, vs - 4, vs + 4, base - 1, base + 2, "travertine");
      taper(67, vs, base + 2, 6, 3.3, 2, 1, "statue");
      oval(67, vs, base + 9, 2, 2, 2, "statue");
    }
    for (const vc of [-138, 138]) {
      box(34, 68, vc - 14, vc + 14, 43, 59, "travertine");
      box(33, 69, vc - 15, vc + 15, 58, 61, "travLight");
      box(33, 67, vc - 13, vc + 13, 61, 63, "domeLead");
      oval(68, vc, 52, 4, 10, 10, "bronze");
      oval(71, vc, 52, 2.5, 7, 7, "clockFace");
      rod([74, vc, 52], [74, vc + 3, 56], 1.2, "bronze");
      rod([74, vc, 52], [74, vc - 4, 52], 1, "bronze");
      for (const offset of [-10, 10]) taper(62, vc + offset, 62, 6, 3.3, 1.3, 1, "statue");
    }

    return {u, v, sill: vaticanSill, unit, parts, colors, bounds: {radius: 102, height: 64}};
  }

  function vaticanTerrain() {
    const cell = 2.5, waterLevel = -4, shoreDatum = 20.88;
    const yaw = vaticanHeading * Math.PI / 180, sin = Math.sin(yaw), cos = Math.cos(yaw);
    const {hash, noise, clamp} = createFieldTerrainGrid();
    const mix = (a, b, t) => a + (b - a) * t;
    const radians = degrees => degrees * Math.PI / 180;
    const centerU = 730, radiusU = 410, radiusV = 430, westAngle = 142, eastAngle = 38;
    const westU = centerU + radiusU * Math.cos(radians(westAngle));
    const eastU = centerU + radiusU * Math.cos(radians(eastAngle));
    const throat = radiusV * Math.sin(radians(westAngle));
    const northArm = [[39, -150], [39, -278], [westU, -throat]];
    const southArm = [[39, 150], [39, 278], [westU, throat]];
    const colonnade = {centerU, radiusU, radiusV, westAngle, eastAngle, northArm, southArm};

    const colors = {
      ovalBasalt: "#7b7e80",
      forecourtStone: "#918a81",
      outerStone: "#999489",
      eastStone: "#ada695",
      street: "#858481",
      streetKerb: "#b2a897",
      portico: "#62594d",
      sagrato: "#c5b9a4",
      stairNosing: "#a99b85",
      travertine: "#d3c7af",
      travShade: "#b1a58e",
      colonnadeFloor: "#b9ae99",
      chapelCourt: "#a9a18c",
      chapelPath: "#c5b69a",
      palaceCourt: "#b3a895",
      uffizioStone: "#b6aa94",
      districtStone: "#a89b85",
      districtEdge: "#bbaf98",
      porphyry: "#956f64",
      gardenEarth: "#9a8e72",
      gardenGrass: "#849163",
      gardenCoping: "#beb195",
      gardenBed: "#687b4c",
      hillGrass: "#7b865d",
      hillDeep: "#6b7954",
      hillUnderstory: "#64724e",
      hillWall: "#a79c85",
      fountainWater: "#4a8297",
      fountainBright: "#6599a8",
      basinFloor: "#6d7575",
    };
    const waterMaterials = new Set(["fountainWater", "fountainBright"]);
    const walkableMaterials = new Set([
      "ovalBasalt", "forecourtStone", "outerStone", "eastStone", "street", "streetKerb", "portico", "sagrato",
      "stairNosing", "travertine", "travShade", "colonnadeFloor", "porphyry",
    ]);
    const masonry = {
      ovalBasalt: [13, 11], forecourtStone: [18, 12], street: [13, 10], outerStone: [19, 13],
      eastStone: [30, 18], sagrato: [38, 25], travertine: [32, 18], colonnadeFloor: [28, 17],
      chapelCourt: [22, 16], chapelPath: [24, 18], palaceCourt: [25, 17], hillWall: [26, 12],
      uffizioStone: [31, 22], districtStone: [21, 14],
    };
    const fountains = [[720, -318], [730, 336]];
    const basinRadii = [26, 24];
    const covered = indexTerrainFeatures([northArm, southArm].map(points => ({shape: "line", points, width: 20, edge: 3})));
    const streets = indexTerrainFeatures([
      {shape: "line", width: 18, points: [[-164, 314], [50, 320], [126, 329], [253, 346], [339, 365], [428, 409], [522, 457], [704, 491], [851, 480], [994, 418], [1050, 336], [1108, 249], [1192, 178]]},
      {shape: "line", width: 18, points: [[102, -459], [244, -452], [374, -429], [436, -400], [498, -443], [623, -479], [755, -481], [912, -449], [1047, -356], [1160, -215], [1240, -142]]},
      {shape: "line", width: 13, points: [[436, -400], [431, -357], [408, -316], [391, -289]]},
      {shape: "line", width: 16, points: [[235, 344], [257, 408], [284, 465], [321, 535], [347, 626], [414, 727], [489, 855], [605, 1090]]},
      {shape: "line", width: 14, points: [[-92, 562], [115, 537], [321, 535], [458, 571], [589, 568], [751, 537], [925, 544], [1047, 489], [1223, 439], [1450, 422]]},
      {shape: "line", width: 11, points: [[589, 568], [616, 637], [670, 729], [742, 825], [833, 1002]]},
    ].map(line => ({...line, edge: 13})));
    const southLots = indexTerrainFeatures([
      {material: "uffizioStone", points: [[161, 389], [225, 369], [248, 409], [306, 518], [205, 517], [174, 472]]},
      {material: "districtStone", points: [[-46, 484], [157, 476], [182, 526], [97, 535], [-71, 547]]},
      {material: "districtStone", points: [[297, 418], [390, 414], [501, 478], [551, 550], [455, 554], [334, 519]]},
      {material: "districtStone", points: [[128, 562], [307, 557], [332, 633], [393, 726], [261, 773], [131, 661]]},
      {material: "districtStone", points: [[361, 568], [459, 588], [569, 584], [598, 649], [641, 737], [438, 741], [365, 632]]},
      {material: "districtStone", points: [[623, 576], [746, 556], [913, 564], [1027, 521], [1075, 584], [937, 668], [803, 699], [674, 676]]},
    ].map(lot => ({...lot, shape: "area", edge: 8})));
    const southGardens = indexTerrainFeatures([
      {points: [[151, 580], [280, 577], [307, 651], [267, 684], [153, 641]]},
      {points: [[670, 591], [760, 576], [837, 592], [821, 647], [717, 656]]},
    ].map(garden => ({...garden, shape: "area", edge: 8})));
    const gardenBeds = indexTerrainFeatures([
      [101, 384, 116, 407], [141, 384, 166, 407], [101, 431, 122, 457], [137, 431, 165, 457],
      [299, -416, 345, -400], [352, -404, 383, -390], [376, -388, 395, -365],
      [206, 589, 258, 604], [169, 634, 200, 649], [700, 589, 743, 603], [764, 628, 809, 644],
    ].map(([lowU, lowV, highU, highV]) => ({shape: "area", edge: 5,
      points: [[lowU, lowV], [highU, lowV], [highU, highV], [lowU, highV]]})));

    function gardenBed(u, v) {
      const bed = gardenBeds(u, v).find(plot => plot.weight(u, v) > 0);
      if (!bed) return null;
      const edge = bed.weight(u, v);
      return {z: cell, material: edge < .5 ? "gardenCoping" : noise(u / 11, v / 12) > .71 ? "gardenGrass" : "gardenBed"};
    }

    function ease(from, to, value) {
      const t = clamp((value - from) / (to - from), 0, 1);
      return t * t * (3 - 2 * t);
    }

    function urbanGround(u, v) {
      const gatePath = Math.abs(u - 127 - (v - 365) * 0.05);
      if (gatePath < 11 && v >= 309 && v < 423) return {z: 0, material: gatePath > 8 ? "travShade" : "chapelPath"};
      const street = streets(u, v).reduce((strongest, line) => Math.max(strongest, line.weight(u, v)), 0);
      if (street > 0) return {z: 0, material: street > 0.24 ? "street" : "streetKerb"};

      if (u >= 183 && u <= 422 && v >= -425 && v <= -283) {
        const courtyard = u > 266 && u < 400 && v < -356 && v > -419;
        return courtyard ? gardenBed(u, v) ?? {z: 0, material: "palaceCourt"} : {z: 0, material: "colonnadeFloor"};
      }
      const cemeteryWall = 358 + (u + 48) * 21 / 222;
      if (u >= -53 && u <= 190 && v >= cemeteryWall - 4 && v <= 474) {
        const alley = u >= 91 && u <= 147 && Math.abs(v - 418) < 9;
        if (alley) return {z: 0, material: "chapelPath"};
        const inside = v > cemeteryWall + 7 && v < 461 && u > 81 && u < 170;
        if (inside) return gardenBed(u, v) ?? {z: 0, material: "chapelCourt"};
        return {z: 0, material: "colonnadeFloor"};
      }

      if (v > 379) {
        const garden = southGardens(u, v).find(edge => edge.weight(u, v) > 0);
        if (garden) return gardenBed(u, v)
          ?? {z: 0, material: garden.weight(u, v) > .65 ? "gardenGrass" : "gardenEarth"};
        const lot = southLots(u, v).find(edge => edge.weight(u, v) > 0);
        if (lot) return {z: 0, material: lot.weight(u, v) > 0.65 ? lot.material : "districtEdge"};
      }

      // The Vatican hill rises behind the basilica and the palace plots.
      const northHill = -309 - 159 * ease(-65, 131, u) - 109 * ease(246, 535, u);
      const rearHill = -u - 109 - Math.max(0, v - 169) * 1.22;
      const foot = Math.max(rearHill, northHill - v);
      if (foot > 1 && (u < 260 || v < -568)) {
        const first = 7.5 * ease(9, 24, foot);
        const middle = 12.5 * ease(72, 103, foot);
        const crest = 15 * ease(148, 208, foot);
        const z = first + middle + crest;
        if ((foot > 7 && foot < 25) || (foot > 72 && foot < 90)) return {z, material: "hillWall"};
        const vegetation = noise(u / 62, v / 75);
        const grove = (u > -220 && u < 25 && v < -337) || (u > 523 && u < 819 && v < -574);
        if (grove && noise(u / 19, v / 21) + vegetation * .36 > .72) return {z, material: "hillUnderstory"};
        return {z, material: vegetation > 0.58 ? "hillDeep" : "hillGrass"};
      }

      if (u < -30 && v > 220 && v < 299) {
        const green = noise(u / 64, v / 57);
        return {z: 0, material: green > 0.4 ? "gardenGrass" : "gardenEarth"};
      }
      return {z: 0, material: "outerStone"};
    }

    function sample(u, v) {
      const across = Math.abs(v);
      const run = u - centerU;
      const oval = Math.hypot(run / radiusU, v / radiusV);
      const ovalInset = (1 - oval) * radiusU;
      const outOfGate = u - vaticanSill;

      if (u >= 665 && u <= 780 && across >= 271 && across <= 386) {
        const i = v < 0 ? 0 : 1;
        const [fu, fv] = fountains[i];
        const radius = basinRadii[i];
        const d = Math.hypot(u - fu, v - fv);
        if (d <= radius) {
          const bright = d < 11 || noise(u / 8, v / 8) > 0.66;
          return {z: waterLevel, material: bright ? "fountainBright" : "fountainWater"};
        }
        if (d < radius + 3) return {z: -cell, material: "travShade"};
        if (d < radius + 14) return {z: 0, material: d > radius + 10 ? "travShade" : "travertine"};
      }

      if (u >= westU - 5 && u <= eastU + 5 && across > 242 && Math.abs(ovalInset) < 23) {
        return {z: 0, material: "colonnadeFloor"};
      }
      if (covered(u, v).some(arm => arm.weight(u, v) > 0.13)) return {z: 0, material: "colonnadeFloor"};
      if (u >= -12 && u < vaticanSill && across < 23) return {z: 0, material: "portico"};

      const neck = westU - 15 + 0.00022 * v * v;
      const eastGate = eastU - 2 + 0.00011 * v * v;
      if (u >= eastGate && across < 219 - 101 * ease(eastU + 4, 1262, u)) {
        const compass = Math.hypot(u - 1085, v);
        if (compass < 27) return {z: 0, material: compass > 22 || compass < 12 ? "travertine" : "travShade"};
        if (u >= 1221) {
          const carriageway = 60 - 7 * ease(1235, 1410, u);
          if (across < carriageway) return {z: 0, material: "street"};
          if (across < carriageway + 5) return {z: 0, material: "streetKerb"};
        }
        if (across < 10 || u < eastGate + 5) return {z: 0, material: "travertine"};
        return {z: 0, material: "eastStone"};
      }

      if (u >= neck && ovalInset >= 0) {
        const transverse = centerU - 10 * ease(28, 309, -v);
        const diagonal = Math.abs(Math.abs(run) - across * 0.96);
        const focus = Math.hypot(u - transverse, across - 151);
        if (focus < 8) return {z: 0, material: "porphyry"};
        if (across <= 11 || Math.abs(u - transverse) <= 9 || u <= neck + 5 ||
            (diagonal <= 3.1 && Math.hypot(run, v) >= 29 && ovalInset >= 20)) {
          return {z: 0, material: "travertine"};
        }
        if (ovalInset < 10 || (ovalInset > 21 && ovalInset < 26)) return {z: 0, material: "travShade"};
        return {z: 0, material: "ovalBasalt"};
      }

      const forecourtWidth = mix(278, throat, ease(39, westU, u));
      if (outOfGate >= -9 && u < neck && across < forecourtWidth) {
        const stair = outOfGate < 94 && across >= 211 && across < 246;
        if (stair) {
          const z = outOfGate < 39 ? 5 : outOfGate < 69 ? cell : 0;
          const nosing = Math.abs(outOfGate - 39) < 3 || Math.abs(outOfGate - 69) < 3;
          return {z, material: nosing ? "stairNosing" : "sagrato"};
        }
        if (across < 12 || across > forecourtWidth - 6) return {z: 0, material: "travertine"};
        if (outOfGate <= 123 && across < 187) {
          const joints = Math.abs(outOfGate - 39) < 2 || Math.abs(outOfGate - 69) < 2 || outOfGate > 117;
          return {z: 0, material: joints ? "stairNosing" : "sagrato"};
        }
        return {z: 0, material: "forecourtStone"};
      }
      return urbanGround(u, v);
    }

    function stoneLight(u, v, length, depth) {
      const row = Math.floor(v / depth);
      const along = u + (row & 1) * length / 2;
      const block = Math.floor(along / length);
      const joint = along - block * length < 1.8 || (v - row * depth < 1.55 && hash(block + 9, row) > 0.29);
      const tone = hash(block, row) - 0.5;
      return joint ? -1.42 + tone * 1.1 : tone * 2.7;
    }

    const shadeSteps = [0.90, 0.939, 0.973, 1, 1.031, 1.065, 1.104];
    const terrain = {
      base: "land",
      color: colors.outerStone,
      floorColor: colors.ovalBasalt,
      colors,
      shadeSteps,
      walkableMaterials,
      colonnade,
      fountains,
      waterLevel,
      shoreDatum,
      sample,
      isWater(u, v) { return waterMaterials.has(sample(u, v).material); },
      elevation(u, v) { return Math.round(sample(u, v).z / cell) * cell; },
      features: [{
        shape: "area",
        material: "ovalBasalt",
        level: 0,
        points: [[39, -198], [963, -198], [963, 198], [39, 198]]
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
            const stone = masonry[material];
            const texture = stone ? stoneLight(u, v, ...stone) : (noise(u / 51, v / 39) - 0.5) * 2;
            tops[i] = palette[material] + Math.round(3 + texture);
          }
        }
        for (let row = 0; row < width; row++) for (let col = 0; col < width; col++) {
          const i = row * width + col, z = raw[i], m = names[tops[i]];
          const du = ((row + 1 < width ? raw[i + width] : z) - (row ? raw[i - width] : z)) / (2 * cell);
          const dv = ((col ? raw[i - 1] : z) - (col + 1 < width ? raw[i + 1] : z)) / (2 * cell);
          const wet = waterMaterials.has(m);
          const shade = wet ? 0 : clamp(Math.round((du * 0.72 - dv * 0.39) * 2.2), -2, 2);
          tops[i] = palette[m] + clamp(tops[i] - palette[m] + shade, 0, shadeSteps.length - 1);
          const side = wet ? "basinFloor" : z < 0 ? "travShade" : m;
          faces[i] = palette[side] + clamp(2 + shade, 1, 4);
        }
        const surface = {
          ...renderer,
          drawStack(canvas, volume, angle, options) {
            return renderer.drawStack(canvas, volume, angle, {...options, surface: true});
          },
        };
        const baked = bakeFieldTerrain(surface, camera, grid, origin, heights, tops, highest, (_r, _c, i) => faces[i]);
        const waterColorSet = new Set(values.fountainWater.concat(values.fountainBright));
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

  function vaticanAssets(terrain) {
    const assets = [], props = [];
    const colors = {
      trav: ["#a18e78", "#c8b99e", "#e2d7be"],
      travLight: ["#bda88d", "#e1d3b7", "#f8edd6"],
      travShade: ["#736554", "#998973", "#b4a689"],
      tileSun: ["#ab6249", "#c77b5c", "#df9875"],
      tileSeam: ["#763f33", "#934f3c", "#ab6048"],
      stucco: ["#b08b74", "#d4a992", "#e8c4a9"],
      shutter: ["#34443c", "#455d4a", "#658165"],
      inner: ["#362f29", "#4f463d", "#6a5f54"],
      ochre: ["#a27b4e", "#c99f6d", "#e3be8d"],
      ochreLight: ["#b28b5b", "#d8b17e", "#efd09e"],
      tile: ["#8d4d3a", "#ad6249", "#c7785b"],
      glass: ["#2f4452", "#476274", "#668396"],
      cypressDark: ["#2a4129", "#3b593a", "#52754f"],
      cypressMid: ["#344e33", "#496947", "#61845d"],
      trunk: ["#4c3a2d", "#6b5241", "#8c6d56"],
      granite: ["#875444", "#b0745f", "#cc927c"],
      bronze: ["#483b2c", "#66533e", "#876f52"],
      gold: ["#a88236", "#d5ac4e", "#f7d472"],
      statue: ["#b9ae98", "#dcd1ba", "#f0e7d4"],
      pineDark: ["#30472e", "#415b37", "#547048"],
      pineLight: ["#405735", "#587547", "#72915d"],
      boxwood: ["#344a2f", "#4d663b", "#66814e"],
      broadleaf: ["#445a36", "#607c46", "#809a57"],
      palmLeaf: ["#415832", "#5a743e", "#779253"],
    };

    const colonnadeUnit = 1.5, colonnadeSpan = 42;
    const armUnit = 1.55, armSpan = 76, armReturnSpan = 68;
    const palaceUnit = 1.85, chapelUnit = 1.4, wallUnit = 1.3, wallSpan = 49;

    // Four rows of columns carry the entablature and the statues along the square.
    {
      const m = vaticanModel(colonnadeUnit, 0, 0), end = colonnadeSpan / 2;
      m.box(-end + 1, end - 1, -15, 15, 0, 2, "travShade");
      for (const u of [-10, 10]) {
        for (const v of [-11, -3.7, 3.7, 11]) {
          m.box(u - 2.5, u + 2.5, v - 2.5, v + 2.5, 2, 3.8, "travLight");
          m.rod([u, v, 3.8], [u, v, 16.8], 1.75, "trav");
          m.box(u - 2.7, u + 2.7, v - 2.7, v + 2.7, 16, 18.2, "travLight");
        }
      }
      m.box(-end, end, -16, 16, 17.5, 20, "travShade");
      m.box(-end, end, -16, 16, 20, 22, "travLight");
      m.box(-end, end, -12, 12, 22, 23.5, "travShade");
      for (const v of [-14, 14]) {
        m.box(-end, end, v - 2, v + 2, 22, 25, "trav");
        m.box(-end, end, v - 2, v + 2, 25, 27, "travLight");
      }
      m.box(-4, 4, 10, 16, 25, 27, "travLight");
      m.taper(0, 13, 27, 4.5, 3.2, 2, 1, "statue");
      m.oval(0, 13, 32.5, 1.8, 1.8, 2, "statue");
      assets.push({label: "colonnade-seg", parts: m.parts, colors, lattice: true, bounds: {radius: 22, height: 26}});
    }

    // The connecting arms are enclosed, with a terrace over the windows.
    function addConnectingArm(label, span, bronzeDoor = false) {
      const m = vaticanModel(armUnit, 0, 0), end = span / 2;
      m.box(-end + 1, end - 1, -11, 11, 0, 18.8, "trav");
      m.box(-end, end, -11.8, 11.8, 0, 2.4, "travShade");
      m.box(-end, end, -12.8, 12.8, 16.3, 19.5, "travShade");
      m.box(-end, end, -12.8, 12.8, 19, 21.4, "travLight");
      m.box(-end, end, -9, 9, 21, 22.5, "travShade");
      for (const sign of [-1, 1]) {
        const v = sign * 11;
        m.box(-end, end, v - 2, v + 2, 21, 24, "trav");
        for (const u of bronzeDoor && sign === 1 ? [-24, -5] : [-22, 0, 22]) {
          m.box(u - 5, u + 5, v - 1.5, v + 1.5, 4, 14, "travShade");
          m.box(u - 3, u + 3, v - 2, v + 2, 5, 13, "inner");
          m.box(u - 5, u + 5, v - 2.3, v + 2.3, 13, 15, "travLight");
        }
        for (const u of [-end + 3, -11, 11, end - 3]) {
          m.box(u - 2, u + 2, v - 1.6, v + 1.6, 2, 17, "travLight");
        }
      }
      if (bronzeDoor) {
        const u = end - 13;
        m.box(u - 9, u + 9, 10, 13.8, 0, 16.5, "travLight");
        m.box(u - 6.3, u + 6.3, 13, 14.3, 1.8, 12.4, "bronze");
        m.box(u - 4.7, u + 4.7, 13, 14.3, 12, 14, "bronze");
        m.box(u - .7, u + .7, 13.7, 14.5, 2.4, 12.2, "travShade");
        m.box(u - 10, u + 10, 10.4, 14.6, 16.1, 18.1, "travShade");
      }
      assets.push({label, parts: m.parts, colors, lattice: true, bounds: {radius: 30, height: 18}});
    }
    addConnectingArm("braccio-seg", armSpan);
    addConnectingArm("braccio-bronze-door", armSpan, true);
    addConnectingArm("braccio-return", armReturnSpan);

    // Window courses wrap around the end walls. Hips, ridges and chimneys break up the roof planes.
    function addPalaceWing(label, halfLength, halfDepth, height, plaster = "ochre", shutters = false) {
      const m = vaticanModel(palaceUnit, 0, 0);
      const course = (edge, z, top, material) =>
        m.box(-halfLength - edge, halfLength + edge, -halfDepth - edge, halfDepth + edge, z, top, material);
      course(0, 0, height, plaster);
      course(1, 0, 4, "travShade");
      course(1, height - 3, height, "bronze");
      course(2, height, height + 2, "travLight");
      for (const endWall of [false, true]) {
        const width = endWall ? halfDepth : halfLength, depth = endWall ? halfLength : halfDepth;
        const n = Math.max(2, Math.round(width * 2 / 18));
        const trim = (a, b, d, z, top, mat) => {
          for (const s of [-1, 1]) {
            const edge = s * depth;
            if (endWall) m.box(edge - d, edge + d, a, b, z, top, mat);
            else m.box(a, b, edge - d, edge + d, z, top, mat);
          }
        };
        for (const edge of [width - 2, 2 - width]) {
          for (let z = 4; z < height - 4; z += 6) trim(edge - 2, edge + 2, 1.7, z, z + 4, "trav");
        }
        const floors = height > 31 ? 3 : 2, step = (height - 5) / floors;
        for (let i = 0; i < n; i++) {
          const x = -width + (i + .5) * 2 * width / n;
          for (let j = 0; j < floors; j++) {
            const z = 4 + j * step;
            if (!endWall && i === Math.floor(n / 2) && !j) {
              trim(x - 5, x + 5, 2.2, 0, z + step - 1, "bronze");
              trim(x - 1, x + 1, 2.6, 0, z + step - 1, "inner");
              continue;
            }
            if (shutters) trim(x - 6, x + 6, 2, z, z + step - 4, "shutter");
            trim(x - 3, x + 3, 2.4, z, z + step - 3, j ? "glass" : "inner");
            trim(x - 5, x + 5, 2.5, z + step - 3, z + step - 1, "travLight");
          }
        }
      }
      for (let k = 0; k < 5; k++) {
        const u = halfLength + 2 - k * 4.6, v = halfDepth + 2 - k * (halfDepth / 5);
        const z = height + 2 + k * 2;
        m.box(-u, u, -v, v, z, z + 2.2, k === 0 ? "tileSeam" : "tile");
        for (let x = -u + 4; x < u - 3; x += 10) m.box(x, x + 2, -v, v, z, z + 2.3, "tileSun");
      }
      const ridge = halfLength - 18;
      m.box(-ridge, ridge, -2, 2, height + 12, height + 14, "tileSun");
      for (const x of halfLength > 70 ? [-46, 32, 58] : [halfLength / 3]) {
        m.box(x - 3, x + 3, -13, -7, height + 7, height + 15, "trav");
        m.box(x - 4, x + 4, -14, -6, height + 15, height + 17, "tileSeam");
      }
      assets.push({label, parts: m.parts, colors, lattice: true, bounds: {
        radius: Math.ceil((Math.max(halfLength, halfDepth) + 4) / palaceUnit), height: Math.ceil((height + 18) / palaceUnit),
      }});
    }
    addPalaceWing("palazzo-square-wing", 88, 29, 37);
    addPalaceWing("palazzo-court-wing", 45, 30, 23);
    addPalaceWing("borgo-house", 38, 23, 33, "stucco", true);
    addPalaceWing("borgo-court", 55, 25, 27, "ochreLight", true);
    addPalaceWing("borgo-corner", 29, 22, 39, "trav");

    // 4. Fountain Rim & Central Tiered Tazza (for Maderno & Bernini fountains)
    {
      const m = vaticanModel(1.3, 0, 0);
      m.taper(0, 0, 0, 5, 30, 29, 1, "travShade");
      m.taper(0, 0, 5, 2, 31, 31, 1, "travLight");
      m.taper(0, 0, 0, 8, 23, 23, 1, "void");
      // Central stone pedestal & double tazza bowl
      m.taper(0, 0, 0, 7.5, 6.2, 4.0, 1.0, "trav");
      m.taper(0, 0, 7.5, 3.2, 10.5, 11.5, 1.0, "travLight");
      m.taper(0, 0, 10.7, 5.2, 3.5, 2.2, 1.0, "trav");
      m.taper(0, 0, 15.2, 2.2, 5.2, 5.8, 1.0, "travLight");
      assets.push({label: "vatican-fountain", parts: m.parts, colors, lattice: true, bounds: {radius: 30, height: 20}});
    }

    // Santa Maria della Pietà has a low cross roof and a porch towards the cemetery.
    {
      const m = vaticanModel(chapelUnit, 0, 0);
      m.box(-24, 24, -23, 23, 0, 15.5, "ochreLight");
      m.box(-27, 29, -12, 12, 0, 21.5, "ochreLight");
      m.box(-13, 13, -25, 25, 0, 21.5, "ochreLight");
      m.box(-27, 29, -24, 24, 0, 2.8, "travShade");
      m.taper(0, 24, 0, 16, 13, 13, 1, "ochreLight");
      for (let i = 0; i < 5; i++) {
        const a = i * Math.PI / 4;
        const u = 13 * Math.cos(a), v = 24 + 13 * Math.sin(a);
        m.box(u - 2, u + 2, v - 2, v + 2, 5, 13, "inner");
      }
      m.taper(0, 24, 14, 2, 14, 14, 1, "trav");
      for (const s of [-1, 1]) {
        m.box(-24, 24, s * 23 - 1, s * 23 + 1, 14, 16, "travLight");
        for (const x of [-18, 18]) m.box(x - 2, x + 2, s * 23 - 1, s * 23 + 1, 6, 12, "glass");
      }
      m.taper(0, 24, 16, 5, 14, 5.5, 1, "tile");
      m.taper(0, -24, 0, 14, 8, 8, 1, "ochreLight");
      m.taper(0, -24, 14, 4, 9, 3.5, 1, "tile");
      for (let k = 0; k < 4; k++) {
        const z = 21 + k * 1.65, half = 13 - 2.6 * k;
        m.box(-28, 30, -half, half, z, z + 2, "tile");
        m.box(-half, half, -25, 25, z, z + 2, "tile");
      }
      m.box(28, 30, -5.5, 5.5, 1.7, 12.2, "bronze");
      m.box(28.5, 30.5, -3, 3, 15.5, 19.6, "glass");
      m.box(27, 41, -10.5, 10.5, 0, 2.6, "travShade");
      m.box(29, 41, -10.5, 10.5, 12.8, 15.4, "travLight");
      for (const v of [-8, 8]) {
        m.box(37, 40, v - 1.6, v + 1.6, 2.6, 13.4, "trav");
      }
      assets.push({label: "campo-chapel", parts: m.parts, colors, lattice: true, bounds: {radius: 33, height: 24}});
    }

    // Campo Santo's stone enclosure.
    {
      const m = vaticanModel(wallUnit, 0, 0), end = wallSpan / 2;
      m.box(-end + .4, end - .4, -5, 5, 0, 12, "travShade");
      for (let i = 0; i < 3; i++) {
        for (let u = -end + 2 + i % 2 * 6; u < end - 8; u += 12) {
          m.box(u, u + 9, -5.4, 5.4, i * 4, i * 4 + 3, "trav");
        }
      }
      m.box(-end, end, -5.8, 5.8, 11.5, 13.5, "travLight");
      assets.push({label: "campo-wall", parts: m.parts, colors, lattice: true, bounds: {radius: 24, height: 15}});
    }

    // 7. Slender Italian Cypress (Cupressus sempervirens)
    {
      const m = vaticanModel(1.25, 0, 0);
      m.taper(0, 0, 0, 7, 2.4, 1.8, 1.0, "trunk");
      m.taper(0, 0, 6, 16, 7.2, 6.2, 1.0, "cypressDark");
      m.taper(0, 0, 20, 14, 6.0, 2.2, 1.0, "cypressMid");
      m.oval(0, 0, 33, 2.1, 2.1, 3.0, "cypressMid");
      assets.push({label: "cypress", parts: m.parts, colors, bounds: {radius: 12, height: 34}});
    }
    {
      const m = vaticanModel(1.25, 0, 0);
      m.taper(0, 0, 0, 24, 2.8, 1.65, 1, "trunk");
      m.rod([0, 0, 17], [-8, -4, 29], 1.6, "trunk");
      m.rod([0, 0, 18], [8, 6, 30], 1.5, "trunk");
      m.rod([0, 0, 23], [4, -7, 30], 1.35, "trunk");
      m.oval(-6, -3, 31, 13, 9, 4.9, "pineDark");
      m.oval(7, 3, 32, 14, 10, 5.2, "pineDark");
      m.oval(-3, 4, 36, 12, 8, 4.6, "pineLight");
      m.oval(7, -3, 36, 10, 8, 4.5, "pineLight");
      m.oval(0, -5, 38, 8, 6, 3, "pineLight");
      assets.push({label: "umbrella-pine", parts: m.parts, colors, bounds: {radius: 21, height: 36}});
    }
    {
      const m = vaticanModel(1.25, 0, 0);
      m.taper(0, 0, 0, 19, 2, 1.5, 1, "trunk");
      for (let i = 0; i < 7; i++) {
        const a = i * Math.PI * 2 / 7;
        const u = Math.cos(a), v = Math.sin(a);
        const reach = i % 2 ? 13 : 11;
        m.rod([0, 0, 19], [u * 6, v * 6, 22], 1.45, "palmLeaf");
        m.rod([u * 6, v * 6, 22], [u * reach, v * reach, 17], 1.2, "palmLeaf");
      }
      m.oval(0, 0, 21, 3.5, 3.5, 3.5, "broadleaf");
      assets.push({label: "court-palm", parts: m.parts, colors, bounds: {radius: 15, height: 23}});
    }
    {
      const m = vaticanModel(1.25, 0, 0);
      m.oval(-5, 0, 4, 5.5, 4.8, 4, "boxwood");
      m.oval(3, 2, 4.5, 6, 5.3, 4.5, "broadleaf");
      m.oval(0, -3, 6, 5.4, 4.3, 4.3, "pineLight");
      assets.push({label: "garden-shrub", parts: m.parts, colors, bounds: {radius: 11, height: 12}});
    }
    {
      const m = vaticanModel(1.25, 0, 0);
      m.box(-15, 15, -4.4, 4.4, 0, 5.6, "boxwood", 1.25);
      m.box(-14.2, 14.2, -3.5, 3.5, 4.5, 6.5, "broadleaf", .8);
      assets.push({label: "clipped-hedge", parts: m.parts, colors, bounds: {radius: 15, height: 8}});
    }

    // 8. Travertine Perimeter Bollard
    {
      const m = vaticanModel(1.1, 0, 0);
      m.box(-3.2, 3.2, -3.2, 3.2, 0, 5.2, "travShade");
      m.oval(0, 0, 5.5, 2.6, 2.6, 2.0, "travLight");
      assets.push({label: "bollard", parts: m.parts, colors, bounds: {radius: 8, height: 10}});
    }

    // 9. Vatican Obelisk (behind ally fort at u=1085, v=0)
    {
      const m = vaticanModel(1.3, 0, 0);
      m.box(-10.5, 10.5, -10.5, 10.5, 0, 3.5, "travShade");
      m.box(-8.5, 8.5, -8.5, 8.5, 3.5, 12.5, "trav");
      // Bronze lion corner supports
      for (const lx of [-5.8, 5.8]) for (const ly of [-5.8, 5.8]) {
        m.box(lx - 1.6, lx + 1.6, ly - 1.6, ly + 1.6, 12.2, 14.5, "bronze");
      }
      m.taper(0, 0, 14.2, 34, 4.4, 2.4, 1.0, "granite");
      m.taper(0, 0, 48.2, 3.8, 2.4, 0.3, 1.0, "gold");
      m.rod([0, 0, 52], [0, 0, 56.5], 0.85, "gold");
      m.rod([0, -2.2, 54.6], [0, 2.2, 54.6], 0.7, "gold");
      assets.push({label: "obelisk", parts: m.parts, colors, lattice: true, bounds: {radius: 14, height: 48}});
    }

    function place(label, u, v, size, angle = vaticanHeading, z = terrain.elevation(u, v)) {
      props.push({label, at: [[u, v, size, angle, null, 1, z]]});
    }

    function plant(label, points) {
      for (const [u, v, size, turn = 0] of points) place(label, u, v, size, vaticanHeading + turn);
    }

    const along = (du, dv) => vaticanHeading + Math.atan2(dv, du) * 180 / Math.PI;
    const interpolate = (from, to, t) => [from[0] + (to[0] - from[0]) * t, from[1] + (to[1] - from[1]) * t];
    function placeSpan(label, from, to, unit, span) {
      const du = to[0] - from[0], dv = to[1] - from[1];
      const [u, v] = interpolate(from, to, .5);
      // The local long axis is +u; the extra length joins adjacent cornices.
      place(label, u, v, unit * (Math.hypot(du, dv) + 4) / span, along(du, dv));
    }
    function placeRun(label, from, to, count, unit, span, endLabel = label) {
      for (let i = 0; i < count; i++) {
        placeSpan(i === count - 1 ? endLabel : label,
          interpolate(from, to, i / count), interpolate(from, to, (i + 1) / count), unit, span);
      }
    }

    const {centerU, radiusU, radiusV, westAngle, eastAngle, northArm, southArm} = terrain.colonnade;
    const onColonnade = degrees => {
      const radians = degrees * Math.PI / 180;
      return [centerU + radiusU * Math.cos(radians), radiusV * Math.sin(radians)];
    };
    // Opposite traversal keeps the inner cornice and the statues on the plaza side.
    const colonnadeSteps = 20;
    for (const [first, last] of [[-westAngle, -eastAngle], [eastAngle, westAngle]]) {
      for (let i = 0; i < colonnadeSteps; i++) {
        const step = (last - first) / colonnadeSteps;
        placeSpan("colonnade-seg", onColonnade(first + step * i), onColonnade(first + step * (i + 1)),
          colonnadeUnit, colonnadeSpan);
      }
    }

    const [northBasilica, northElbow] = northArm, [southBasilica, southElbow] = southArm;
    // The returns sit behind the square's approach to the basilica.
    const returnEnd = ([u, v]) => [u - 10, v];
    placeRun("braccio-return", returnEnd(northBasilica), returnEnd(northElbow), 2, armUnit, armReturnSpan);
    placeRun("braccio-return", returnEnd(southElbow), returnEnd(southBasilica), 2, armUnit, armReturnSpan);
    placeRun("braccio-seg", northElbow, onColonnade(-westAngle), 5, armUnit, armSpan, "braccio-bronze-door");
    placeRun("braccio-seg", onColonnade(westAngle), southElbow, 5, armUnit, armSpan);

    const palaceBase = terrain.elevation(240, -340);
    place("palazzo-square-wing", 316, -322, palaceUnit, vaticanHeading, palaceBase);
    place("palazzo-court-wing", 251, -355, palaceUnit, vaticanHeading - 90, palaceBase);

    // Two Fountains (Maderno North & Bernini South)
    for (const [fu, fv, sz] of [[720, -318, 1.3], [730, 336, 1.22]]) {
      props.push({label: "vatican-fountain", at: [[fu, fv, sz, vaticanHeading, null, 1, -4]]});
    }

    // The low palace garden and the mixed groves on the hillside.
    plant("clipped-hedge", [[320, -408, .78], [367, -397, .86], [386, -376, .74, 90]]);
    plant("cypress", [
      [-71, -340, 1.13], [-41, -348, .86], [-23, -369, 1.19], [-8, -393, .91],
      [-112, -406, 1.34], [-147, -411, 1.1], [-160, -460, .94], [-129, -475, 1.19],
      [549, -609, .88], [572, -634, 1.18], [584, -612, .74],
      [643, -608, 1.34], [683, -642, 1.11], [696, -604, .72],
      [742, -616, 1.02], [754, -679, .9], [775, -622, 1.15],
    ]);
    plant("garden-shrub", [
      [-90, -343, 1.1, 55], [-40, -366, 1.05], [-16, -368, .74, 100], [-119, -413, 1.3],
      [-153, -442, .85, 38], [-177, -484, 1.06], [538, -605, 1.18], [566, -617, .81, 65],
      [600, -628, .97], [663, -607, .96, 70], [732, -630, .98], [784, -639, .85, 110],
    ]);
    plant("umbrella-pine", [[670, -626, .98, 40]]);

    // The cemetery opens from Via Paolo VI; the church porch faces across the court.
    const campoNorthwest = [-48, 358], campoNortheast = [174, 379], campoSoutheast = [190, 468];
    const campoWidth = campoNortheast[0] - campoNorthwest[0], campoRise = campoNortheast[1] - campoNorthwest[1];
    const northBoundaryAt = u => interpolate(campoNorthwest, campoNortheast, (u - campoNorthwest[0]) / campoWidth);
    placeRun("campo-wall", campoNorthwest, northBoundaryAt(117), 4, wallUnit, wallSpan);
    placeRun("campo-wall", northBoundaryAt(137), campoNortheast, 1, wallUnit, wallSpan);
    placeRun("campo-wall", campoNortheast, campoSoutheast, 2, wallUnit, wallSpan);
    place("campo-chapel", 68, 414, chapelUnit, along(campoWidth, campoRise));
    plant("cypress", [[-22, 391, .87], [118, 447, .78], [151, 439, .71], [220, 425, .95]]);
    plant("court-palm", [[155, 397, .79, 19]]);
    plant("garden-shrub", [[108, 396, .54], [107, 444, .55, 90], [146, 450, .53], [158, 449, .57, 55]]);

    // Two small gardens enclosed by the southern street blocks.
    // The southern roofs follow the parcels on either side of the garden lane.
    for (const [label, u, v, turn, scale] of [
      ["borgo-corner", 239, 478, 65, 1.6],
      ["borgo-court", 379, 471, 19, 1.85],
      ["borgo-house", 469, 511, 17, 1.73],
      ["borgo-house", 421, 620, 8, 1.82],
      ["borgo-corner", 494, 623, -2, 1.88],
      ["borgo-court", 574, 664, 64, 1.56],
      ["borgo-house", 890, 603, -7, 1.78],
      ["borgo-court", 984, 579, -20, 1.71],
    ]) place(label, u, v, scale, vaticanHeading + turn);
    plant("umbrella-pine", [[210, 620, 1.16, 15], [757, 616, 1.09, -25]]);
    plant("cypress", [[245, 612, .9], [267, 630, .74], [715, 618, .8], [801, 607, .93]]);
    plant("clipped-hedge", [[230, 596, .91], [184, 641, .76], [721, 596, .83], [786, 635, .95]]);
    plant("garden-shrub", [[236, 639, 1.06], [258, 653, .81, 75], [736, 639, .95], [806, 625, .79, 30]]);

    // South perimeter travertine bollards (foreground)
    for (const bu of [315, 385, 455, 525, 595, 665, 815, 885]) {
      props.push({label: "bollard", at: [[bu, 255, 1.05, vaticanHeading, null, 1, terrain.elevation(bu, 255)]]});
    }

    // Vatican Obelisk behind Ally Fort
    props.push({label: "obelisk", at: [[1085, 0, 1.28, vaticanHeading, null, 1, terrain.elevation(1085, 0)]]});

    return {assets, props};
  }

  function vaticanFrames(renderer, fallback, assets) {
    const slots = ["iv", "ash", "ink", "red", "sun", "apr", "tea", "pink", "sea", "sky", "ice", "lil", "plum",
      "moss", "lime", "wood", "clay", "slate", "deep", "steel", "foam", "gold", "gum", "berry", "tan"];
    const palettes = new Map();
    function paint(parts, colors) {
      if (!colors) return {parts};
      if (!palettes.has(colors)) {
        const entries = Object.entries(colors);
        if (entries.length > slots.length) throw new RangeError("バチカンの色数が上限を超えました");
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

  function vaticanFortStamp(renderer, camera, fort, paint) {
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

  function vaticanWaterMotion(ground, camera, terrain) {
    const yaw = camera.heading * Math.PI / 180, sin = Math.sin(yaw), cos = Math.cos(yaw);
    const {pitch} = camera;
    const frac = x => x - Math.floor(x);
    return (ctx, view, seconds) => {
      if (seconds === null) return;
      const mask = ground.waterMask(view);
      const {width, height, scale, middle} = view;
      ctx.save();
      for (const [fu, fv] of terrain.fountains) {
        // Basin ripples strictly clipped to water mask
        ctx.fillStyle = "#b5dde5";
        for (let i = 0; i < 18; i++) {
          const r = 7 + 16 * frac(i * 0.618 + seconds * 0.45);
          const a = i * 2.39996 + seconds * 0.35;
          const wu = fu + r * Math.cos(a), wv = fv + r * Math.sin(a);
          const x = Math.round(width / 2 + (-(wu - 500) * sin - wv * cos) * scale);
          const y = Math.round(middle + (((wu - 500) * cos - wv * sin) * pitch - terrain.waterLevel) * scale);
          if (x < 0 || x >= width || y < 0 || y >= height || !mask.pixels[y * width + x]) continue;
          ctx.globalAlpha = 0.55 * Math.sin(Math.PI * frac(i * 0.618 + seconds * 0.45));
          ctx.fillRect(x, y, Math.max(1, Math.round(scale)), Math.max(1, Math.round(scale)));
        }
        // Subtle fountain jet droplets above central tazza (strictly outside marching band at v=±318..336)
        ctx.fillStyle = "#e4f4f6";
        for (let j = 0; j < 10; j++) {
          const t = frac(seconds * 1.15 + j / 10);
          const a = j * 0.6283 + seconds * 0.8;
          const spread = 5.5 * t;
          const z = 14 + 14 * Math.sin(Math.PI * t);
          const wu = fu + spread * Math.cos(a), wv = fv + spread * Math.sin(a);
          const x = Math.round(width / 2 + (-(wu - 500) * sin - wv * cos) * scale);
          const y = Math.round(middle + (((wu - 500) * cos - wv * sin) * pitch - z) * scale);
          if (x < 0 || x >= width || y < 0 || y >= height) continue;
          ctx.globalAlpha = 0.65 * (1 - t);
          ctx.fillRect(x, y, Math.max(1, Math.round(scale)), Math.max(1, Math.round(scale)));
        }
      }
      ctx.restore();
    };
  }

  const fort = vaticanBasilica();
  const {terrain} = vaticanTerrain();

  registerRegionalField({
    country: "eu",
    id: 36,
    key: "vatican",
    place: "バチカン",
    name: "サン・ピエトロ大聖堂とサン・ピエトロ広場",
    site: "バチカン市国、サン・ピエトロ大聖堂東正面およびサン・ピエトロ広場",
    landmark: "サン・ピエトロ大聖堂東正面の中央ポルティコ開口",
    description: "大聖堂の中央ポルティコから淡い石張りを出て、台形の前庭からベルニーニの楕円広場へ進む。濃いサンピエトリーニを明るい放射目地が分け、横断の石帯が南北の噴水へ続く。南のパオロ6世通りから石塀をくぐると、カンポ・サントの四つの区画を通路が巡る。南の街区には小庭、北の丘には糸杉と下草がある。広場の東はピオ12世広場とコンチリアツィオーネ通りへ抜ける。戦場では敷居から広場までを平らにつなぎ、オベリスクを広場の軸上で東へ移している。",
    sources: [
      ["サン・ピエトロ大聖堂・台形前庭と楕円広場", "https://www.basilicasanpietro.va/en/san-pietro/the-square"],
      ["Turismo Roma・回廊と両噴水", "https://www.turismoroma.it/it/luoghi/piazza-san-pietro"],
      ["Italia.it・オベリスク周囲の方位円と両噴水", "https://www.italia.it/en/lazio/rome/st-peter-s-square"],
      ["ローマ市・サンピエトリーニの石畳", "https://www.comune.roma.it/web/it/notizia.page?contentId=NWS1663591"],
      ["バチカン美術館・バチカン地区図", "https://www.museivaticani.va/content/dam/museivaticani/pdf/eventi_novita/notizie/2023/144_mappa_stato_vaticano.pdf"],
      ["カンポ・サント・テウトニコ・四つの墓地区画と周回通路", "https://www.camposantoteutonico.va/content/camposantoteutonico/de/besucherinformationen/friedhof.html"],
      ["バチカン美術館・丘の庭園と植栽", "https://www.museivaticani.va/content/museivaticani/en/patrimonio-naturale-archeologico/giardini/presentazione-giardini/giardini.html"],
      ["Copernicus DEM GLO-30・バチカンの丘地形照合", "https://doi.org/10.5270/esa-c5d3d65"],
    ],
    terrain,
    fort: fort.parts,
    fortScale: fort.unit,
    build(art, {renderer, model, sceneryFrame}) {
      const camera = art.camera;
      const ground = terrain.build(renderer, camera);
      const {assets, props} = vaticanAssets(terrain);
      const {frame, paint, models} = vaticanFrames(renderer, sceneryFrame, assets);
      let baseZ;
      const support = {...ground, elevation(u, v) { return baseZ ?? ground.elevation(u, v); }};
      const scene = createFieldScenery(support, frame, terrain.color, camera.pitch);
      for (const item of models.values()) model(item.label, item.parts, item.angle ?? camera.heading, item.surface);
      for (const prop of props) for (const [pu, pv, size, angle = prop.angle ?? camera.heading, motion = prop.motion, stretch, z] of prop.at) {
        baseZ = z;
        scene.place(prop.label, pu, pv, size, angle, motion, stretch);
      }
      baseZ = undefined;
      const water = vaticanWaterMotion(ground, camera, terrain);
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
        drawEnemyFort: vaticanFortStamp(renderer, camera, fort, paint),
      };
    },
  });

})();
