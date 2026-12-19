"use strict";

(() => {

  const stElmoHeading = 309;
  const stElmoSill = 76;

  function stElmoModel(unit, originU, originV) {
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

  function stElmoLimestone(box, u0, u1, v0, v1, z0, z1) {
    for (let row = 0, z = z0 + 2; z + 4 < z1; row++, z += 8) {
      for (let v = v0 + 2 + (row % 2) * 8; v < v1 - 4; v += 17) {
        const tone = Math.sin(v * .23 + row * 3.1) > .35 ? "globiLight" : "globiShade";
        box(u1 - 1, u1 + 1.2, v, Math.min(v + 14, v1 - 2), z, z + 5.5, tone);
      }
      for (const edge of [v0, v1]) for (let u = u0 + 2 + (row % 2) * 7; u < u1 - 4; u += 17) {
        const tone = Math.sin(u * .3 + row * 2.7) > .5 ? "globiLight" : "globiShade";
        box(u, Math.min(u + 14, u1 - 2), edge - 1.2, edge + 1.2, z, z + 5.5, tone);
      }
    }
  }

  function stElmoRoof(box, u0, u1, v0, v1, z) {
    box(u0, u1, v0, v1, z - 1.2, z + .8, "stoneBed");
    for (let row = 0, u = u0 + 3; u < u1 - 5; row++, u += 12) {
      for (let v = v0 + 3 + (row % 2) * 7; v < v1 - 5; v += 18) {
        const tone = Math.sin(u * .31 + v * .27) > .37 ? "globiShade" : "globi";
        box(u, Math.min(u + 10, u1 - 2), v, Math.min(v + 15, v1 - 2), z, z + 1.8, tone);
      }
    }
  }

  function stElmoFort() {
    // Upper St Elmo Cavalier & Inner Bastion Gatehouse (Globigerina Limestone) at u <= 76, arch OPEN at v=-20..+20, z=0..24
    const u = -8, v = 0, unit = 1.65;
    const {parts, box, oval} = stElmoModel(unit, u, v);
    const colors = {
      globi: ["#a9936c", "#cbb58d", "#e5d3ae"],
      globiLight: ["#bbab89", "#d7c5a2", "#eee0bf"],
      globiShade: ["#938164", "#bba57f", "#d4c19a"],
      stoneBed: ["#8f8068", "#af9e80", "#c1af8d"],
      inner: ["#2f2924", "#463d35", "#605449"],
      crossRed: ["#8b3228", "#b34337", "#d15c4e"],
      gold: ["#b38d2e", "#d7ae44", "#f0cb66"],
    };

    // 1. Rear Upper Cavalier Keep towering behind (-95..-5, v=-105..+45)
    box(-95, -5, -105, 45, 0, 52, "globi");
    stElmoLimestone(box, -95, -5, -105, 45, 0, 50);
    box(-96, -4, -106, 46, 1, 7, "globiShade");
    box(-96, -4, -106, 46, 47, 51, "globiShade");
    box(-96, -4, -106, 46, 50, 54, "globiLight");
    stElmoRoof(box, -90, -19, -100, 40, 54);
    for (const bv of [-86, -50, -14, 22]) {
      box(-6.3, -2.8, bv - 6, bv + 6, 27, 39, "globiLight");
      box(-5.8, -2.4, bv - 3.5, bv + 3.5, 28, 36, "inner");
      box(-6.5, -2.4, bv - 7, bv + 7, 25, 28, "globiShade");
    }
    for (const bu of [-80, -51, -24]) for (const end of [-105, 45]) {
      box(bu - 5, bu + 5, end - 1.5, end + 1.5, 27, 38, "globiLight");
      box(bu - 2.8, bu + 2.8, end - 1.8, end + 1.8, 28, 35, "inner");
    }
    for (let bv = -96; bv <= 36; bv += 22) {
      box(-16, -5, bv, bv + 11, 54, 60, "globiLight");
      box(-17, -4, bv - .6, bv + 11.6, 58, 61, "globiShade");
    }

    // 2. Inner Bastion Tunnel Vault & Flanking Bastion Wings (Open Archway at v=-20..+20, z=0..24)
    box(-36, 20, -56, 56, 0, 26, "inner");
    for (const [va, vb] of [[-56, -21], [21, 56]]) {
      box(18, 76, va, vb, 0, 34, "globi");
      stElmoLimestone(box, 18, 74, va, vb, 0, 34);
    }
    // Lintel & Maltese Cross shield plaque cleanly spanning ABOVE pillars (z=24..42)
    box(20, 76.5, -26, 26, 24, 42, "globiLight");
    for (const side of [-1, 1]) {
      const w = side * 26;
      box(74, 76.8, w - 4.5, w + 4.5, 0, 24, "globiLight");
      box(74, 77, w - 5.5, w + 5.5, 17, 21, "globiShade");
      for (let n = 0; n < 4; n++) {
        const a = side * (21 - n * 5), b = a - side * 4.8;
        box(75.5, 77, Math.min(a, b), Math.max(a, b), 24 + n * 1.5, 29 + n * 1.5, "globiShade");
      }
    }
    box(74.5, 77.2, -9, 9, 33, 40, "crossRed");
    box(76.2, 78, -2, 2, 33.5, 39.5, "globiLight");
    box(76.2, 78, -6, 6, 35.7, 37.6, "globiLight");
    box(20, 77, -28, 28, 40.5, 43.5, "globiShade");
    box(10, 68, -185, -56, 0, 34, "globiShade");
    box(10, 68, 56, 185, 0, 34, "globi");
    for (const [va, vb] of [[-185, -56], [56, 185]]) {
      stElmoLimestone(box, 10, 68, va, vb, 0, 32);
      box(8.5, 69.5, va, vb, 1, 5, "globiShade");
      box(9, 69, va, vb, 33, 36.5, "globiLight");
      box(9, 69.5, va, vb, 30, 33, "globiShade");
      stElmoRoof(box, 13, 55, va + 4, vb - 4, 36.5);
      for (let bv = va + 8; bv <= vb - 12; bv += 24) {
        box(58, 68, bv, bv + 11, 36.5, 42, "globiLight");
        box(57.5, 69, bv, bv + 11, 39.5, 42.5, "globiShade");
        box(67, 69.2, bv + 2.5, bv + 8.5, 18, 25, "inner");
      }
    }

    // 3. Signature Maltese Gardjola (Watch-turret) on LEFT (+v=+185) corner!
    box(42, 64, 174, 196, 36, 54, "globiLight");
    oval(53, 185, 56, 9, 9, 5, "globiShade");
    box(41, 65, 173, 197, 51, 54, "globiShade");
    box(62.5, 65.5, 181, 189, 43, 50, "inner");
    box(48, 57, 194.5, 197.2, 43, 50, "inner");

    return {parts, colors, unit, u, v, sill: stElmoSill, bounds: {radius: 170, height: 64}};
  }

  function stElmoTerrain() {
    const cell = 4;
    const yaw = stElmoHeading * Math.PI / 180;
    const sin = Math.sin(yaw), cos = Math.cos(yaw);
    const seaLevel = -20;
    const shoreDatum = 0;
    const {hash, noise, clamp} = createFieldTerrainGrid();
    const grandHarbour = [[88, 268], [152, 275], [218, 250], [316, 288], [400, 262], [454, 245],
      [541, 300], [596, 292], [666, 252], [735, 255], [814, 290], [878, 270], [945, 232]];
    const marsamxett = [[132, -356], [207, -372], [285, -346], [388, -388], [486, -376],
      [563, -350], [660, -377], [752, -365], [840, -361], [925, -341]];
    const fortRim = [
      [-956, -324], [-105, -324], [-12, -369], [53, -385], ...marsamxett,
      [1009, -263], [1059, -160], [1081, -91], [1060, 38], [1028, 99], [991, 174], [977, 223],
      ...grandHarbour.slice().reverse(), [38, 279], [-17, 245], [-97, 297], [-956, 297],
    ];
    const coastline = [
      [-956, -425], [-108, -425], [12, -462], [139, -443], [228, -454], [343, -430], [433, -463],
      [550, -449], [645, -467], [777, -424], [846, -435], [993, -359], [1067, -263], [1113, -178],
      [1140, -91], [1127, -4], [1099, 77], [1060, 132], [1025, 174], [1022, 222], [971, 272],
      [901, 307], [832, 353], [778, 336], [730, 301], [660, 310], [607, 353], [551, 355],
      [493, 329], [457, 295], [374, 318], [328, 346], [266, 333], [229, 287], [174, 316],
      [122, 342], [63, 328], [4, 288], [-93, 353], [-956, 357],
    ];
    const cavalierPiazza = [[-194, -176], [-155, -264], [-50, -341], [88, -339], [137, -316],
      [293, -339], [324, -291], [307, -258], [254, -254], [205, -224], [151, -227],
      [77, -205], [31, -199], [-41, -151], [-126, -139]];
    const barracksCourt = [[318, -340], [393, -368], [519, -354], [659, -356], [773, -347],
      [870, -350], [901, -317], [877, -272], [751, -262], [669, -274], [595, -262],
      [459, -275], [352, -266]];
    const forecourt = [[-26, -99], [50, -145], [112, -124], [171, -87], [181, 63],
      [130, 119], [64, 137], [-13, 112], [-43, 57], [-49, -34]];
    const parade = [[74, -74], [138, -159], [294, -181], [529, -155], [624, -172], [651, -118],
      [659, 118], [575, 154], [380, 170], [185, 157], [95, 94]];
    const pointCourt = [[640, -109], [730, -167], [844, -178], [956, -148], [1030, -100], [1040, 32],
      [1005, 110], [931, 163], [814, 178], [708, 138], [659, 105]];
    const bridge = [[1014, 177], [1090, 224]];
    const lighthouse = [1192, 202];
    const seaWall = [bridge[1], [1143, 237], lighthouse];
    const batteries = {
      grandHarbour: grandHarbour.map(([u, v]) => [u, v - 11]),
      marsamxett: marsamxett.map(([u, v]) => [u, v + 9]),
    };

    const colors = {
      seaWater: "#386d86",
      seaBright: "#42778d",
      seaInlet: "#4b8495",
      seaShelf: "#5d909a",
      rockShelf: "#bca887",
      rockStrata: "#cebb94",
      rockShadow: "#a48e6c",
      rockRib: "#dfcba3",
      rockLip: "#c9b38a",
      rockFissure: "#817055",
      rockPocket: "#a69471",
      rockGarrigue: "#7e8059",
      bastionFace: "#b8a380",
      bastionCoping: "#d5c39e",
      bastionWalk: "#c4b28f",
      bastionStone: "#cebc9a",
      cavalierStone: "#d9c7a1",
      forecourtStone: "#d3c1a1",
      paradeStone: "#e0d4bb",
      paradeMortar: "#d4c5a9",
      courtKerb: "#c3ae89",
      plazaJoint: "#c9b895",
      plazaLight: "#dfd0b1",
      pointStone: "#c5b294",
      pointPaving: "#e2cda6",
      roadStone: "#bdad92",
      batteryPaving: "#c3ad89",
      batteryDrain: "#ae9874",
      stairStone: "#c4b08b",
      stairNosing: "#decca5",
      coastalQuay: "#bcab94",
      breakwaterStone: "#cabfa8",
      breakwaterFace: "#a99d86",
      vestibule: "#716759",
    };
    const waterMaterials = new Set(["seaWater", "seaBright", "seaInlet", "seaShelf"]);
    const walkableMaterials = new Set(["paradeStone", "paradeMortar", "plazaJoint", "plazaLight", "bastionStone", "bastionWalk",
      "bastionCoping", "cavalierStone", "forecourtStone", "courtKerb", "roadStone", "stairStone", "stairNosing",
      "pointStone", "pointPaving", "batteryPaving", "batteryDrain", "vestibule"]);
    const inCorridor = (u, v) => u >= 54 && u <= 951 && Math.abs(v) <= 191;

    const area = (points, edge) => ({shape: "area", points, edge});
    const line = (points, width, edge) => ({shape: "line", points, width, edge});
    const region = feature => {
      const near = indexTerrainFeatures([feature]);
      return (u, v) => near(u, v)[0]?.weight(u, v) ?? 0;
    };
    const onRock = region(area(coastline, 38));
    const nearWaterline = region(line([...coastline, coastline[0]], 43, 43));
    const onBastion = region(area(fortRim, 16));
    const onScarp = region(line([...fortRim, fortRim[0]], 31, 30));
    const rockPockets = indexTerrainFeatures([
      [154, -407, 30, 14], [296, -410, 32, 15], [530, -411, 35, 15], [751, -405, 33, 14],
      [128, 313, 29, 16], [277, 310, 34, 15], [462, 278, 22, 13],
      [588, 326, 34, 16], [746, 286, 29, 13], [867, 293, 22, 12],
    ].map(([u, v, radiusU, radiusV]) => area([
      [u - radiusU, v - radiusV * .3], [u - radiusU * .58, v - radiusV],
      [u + radiusU * .28, v - radiusV * .76], [u + radiusU, v - radiusV * .08],
      [u + radiusU * .62, v + radiusV * .7], [u - radiusU * .3, v + radiusV],
    ], 9)));
    const rockRibs = indexTerrainFeatures([
      line([[106, 331], [132, 332], [155, 327], [173, 319]], 6, 5),
      line([[272, 324], [294, 327], [326, 329], [347, 323]], 6, 5),
      line([[551, 339], [575, 343], [610, 337], [631, 323]], 6, 5),
      line([[721, 292], [748, 303], [775, 310], [796, 327]], 6, 5),
      line([[497, -429], [527, -432], [552, -425], [581, -432]], 6, 5),
      line([[722, -416], [746, -416], [770, -411], [789, -407]], 6, 5),
    ]);
    const ledges = indexTerrainFeatures([
      area([[92, 322], [106, 304], [136, 300], [154, 305], [178, 316], [161, 324], [132, 333]], 11),
      area([[244, 310], [266, 294], [291, 299], [310, 307], [335, 308], [351, 317], [329, 336], [293, 331], [271, 318]], 12),
      area([[533, 335], [552, 319], [575, 312], [601, 314], [624, 321], [640, 333], [619, 343], [578, 348], [549, 343]], 13),
      area([[702, 291], [723, 274], [748, 273], [771, 289], [795, 298], [809, 317], [782, 321], [754, 305], [730, 302]], 10),
      area([[492, -423], [515, -439], [538, -438], [567, -433], [589, -420], [567, -409], [532, -412], [510, -418]], 11),
      area([[712, -417], [737, -433], [759, -426], [789, -425], [803, -408], [786, -400], [765, -408], [736, -408]], 10),
    ]);
    const onRockTongue = region(area([[851, 293], [870, 277], [891, 271], [919, 270], [937, 278],
      [929, 287], [906, 299], [883, 296], [868, 303]], 10));
    const fissures = indexTerrainFeatures([
      line([[863, 292], [881, 285], [895, 286], [905, 279], [927, 279]], 5, 4),
      line([[896, 300], [899, 291], [905, 279]], 4, 3),
      line([[112, 323], [125, 314], [145, 321], [155, 320]], 4.5, 4),
      line([[286, 327], [304, 319], [325, 323]], 4.5, 4),
      line([[562, 342], [580, 334], [591, 335], [610, 322]], 4.5, 4),
      line([[734, 289], [756, 294], [767, 303]], 4, 3.5),
      line([[515, -425], [532, -421], [553, -429], [565, -426]], 4.5, 4),
    ]);
    const onCavalier = region(area(cavalierPiazza, 22));
    const onBarracks = region(area(barracksCourt, 13));
    const onForecourt = region(area(forecourt, 8));
    const onParade = region(area(parade, 9));
    const onPointCourt = region(area(pointCourt, 12));
    const onPointPassage = region(line([[569, 42], [650, 58], [733, 92], [789, 94], [872, 58],
      [948, 46], [978, 72], [994, 111]], 17, 8));
    const onBreakwater = region(line(seaWall, 19, 7));
    const onRevetment = region(line(seaWall, 29, 10));
    const onLanding = region(line([[956, 57], [994, 111], bridge[0]], 15, 8));
    const onBatteryDeck = region(line(grandHarbour.map(([u, v]) => [u, v - 17]), 25, 9));
    const onRampartRoad = indexTerrainFeatures([
      line([[-690, 173], [-221, 181], [-141, 205], [-18, 215], [130, 225], [285, 218], [402, 215],
        [533, 221], [650, 212], [784, 214], [893, 209], [951, 179], [979, 131], [1001, 65]], 17, 6),
      line([[-540, -225], [-179, -214], [-115, -209], [-41, -223], [56, -225], [144, -231], [279, -228],
        [376, -241], [525, -251], [695, -237], [843, -233], [934, -197], [978, -149], [1008, -96]], 20, 6),
    ]);

    const mod = (value, period) => ((value % period) + period) % period;
    function pavement(u, v, material, width, depth) {
      const across = v - u * .035;
      const row = Math.floor(across / depth), offset = row % 2 ? width / 2 : 0;
      const along = u + v * .035 + offset;
      const grain = hash(Math.floor(along / width), row);
      if ((mod(across, depth) < 2.8 || mod(along, width) < 2.4) && grain > .26) return "plazaJoint";
      return grain > .97 ? "plazaLight" : material;
    }

    function paradePaving(u, v) {
      const row = Math.floor(v / 28), along = u + (row % 2 ? 18 : 0);
      if (mod(v, 28) < cell || mod(along, 36) < cell) return "paradeMortar";
      return hash(Math.floor(along / 36), row) > .88 ? "plazaLight" : "paradeStone";
    }

    function onFort(u, v, edge) {
      if (u >= -26 && u < stElmoSill && Math.abs(v) <= 22) return {z: 0, material: "vestibule"};
      if (u < 39 && u > -160 && v > -123 && v < 198) return {z: 0, material: "cavalierStone"};
      const flat = inCorridor(u, v), cavalier = onCavalier(u, v), barracks = onBarracks(u, v);
      if (u >= 99 && u <= 155 && v < -192 && v > -234) {
        const step = Math.floor((-v - 192) / 14);
        return {z: step * 4, material: mod(-v - 192, 14) < 4 ? "stairNosing" : "stairStone"};
      }
      if (cavalier && !flat) return {
        z: cavalier >= .5 || (u > 177 && v < -266) ? 8 : 4,
        material: pavement(u, v, "cavalierStone", 43, 32),
      };
      if (barracks && !flat) return {z: 4, material: pavement(u, v, "bastionWalk", 42, 33)};
      const battery = v >= 221 ? onBatteryDeck(u, v) : 0;
      if (battery) return battery > .55
        ? {z: 4, material: pavement(u, v, "batteryPaving", 39, 26)}
        : {z: 0, material: "batteryDrain"};
      const pointPassage = onPointPassage(u, v);
      if (pointPassage) return {z: 0, material: pointPassage > .45 ? "pointPaving" : "courtKerb"};
      const innerCourt = onParade(u, v);
      if (innerCourt) return {z: 0, material: innerCourt > .56 ? paradePaving(u, v) : "courtKerb"};
      if (onForecourt(u, v)) return {z: 0, material: pavement(u, v, "forecourtStone", 45, 32)};
      if (onPointCourt(u, v)) return {z: 0, material: pavement(u, v, "pointStone", 51, 35)};
      if (onRampartRoad(u, v).some(road => road.weight(u, v) > 0)) {
        return {z: 0, material: pavement(u, v, "roadStone", 31, 23)};
      }
      if (edge > 0 && edge < .42) return {z: 0, material: "bastionCoping"};
      if (edge > 0 && edge < 1) return {z: 0, material: "bastionWalk"};
      return {z: 0, material: pavement(u, v, "bastionStone", 40, 30)};
    }

    function sample(u, v) {
      if (inCorridor(u, v)) return onFort(u, v, 1);
      if (u > 1060 && v > 160) {
        const distance = Math.hypot(u - lighthouse[0], v - lighthouse[1]);
        if (distance < 31 || onBreakwater(u, v) > 0) return {z: -4, material: "breakwaterStone"};
        if (distance < 39 || onRevetment(u, v) > 0) return {z: -12, material: "breakwaterFace"};
      }
      if (u > 949 && u < 1030 && v > 120 && onLanding(u, v) > 0) {
        return {z: -4, material: "coastalQuay"};
      }
      const rock = onRock(u, v), bastion = onBastion(u, v);
      if (bastion > 0) return onFort(u, v, bastion);
      if (rock > 0) {
        const scarp = onScarp(u, v);
        if (scarp > .7) return {z: -13 + scarp * 11, material: "bastionFace"};
        const faults = noise(u / 29, v / 22), shelves = noise(u / 115, v / 67);
        const z = scarp > 0 ? -13 + scarp * 11 : -16 + Math.min(1, rock * 1.28) * (6 + 3 * shelves);
        const tongue = onRockTongue(u, v);
        const ledge = ledges(u, v).reduce((weight, patch) => Math.max(weight, patch.weight(u, v)), 0);
        const shelf = Math.max(ledge, tongue);
        if (shelf && fissures(u, v).some(crack => crack.weight(u, v) > .16)) {
          return {z: Math.max(-16, z - 4.2), material: "rockFissure"};
        }
        const plateau = Math.min(-4, z + 5.5 * shelf);
        const pocket = rockPockets(u, v).find(patch => patch.weight(u, v) > 0);
        if (pocket && !tongue) {
          const inset = pocket.weight(u, v);
          const cover = noise(u / 14, v / 12);
          if (inset > .52) return {z: Math.min(-4, plateau + 2 * inset), material: cover > .53 ? "rockGarrigue" : "rockPocket"};
        }
        if (shelf > .15) return {z: plateau, material: shelf > .58 ? "rockLip" : "rockRib"};
        const rib = rockRibs(u, v).find(layer => layer.weight(u, v) > 0);
        if (rib) return {z: Math.min(-4, z + 2.9 * rib.weight(u, v)), material: "rockRib"};
        return {z, material: scarp > 0 || rock < .42 ? "rockShadow" : faults > .58 ? "rockStrata" : "rockShelf"};
      }
      const swell = noise(u / 118, v / 55);
      const shallows = nearWaterline(u, v);
      return {z: seaLevel, material: shallows > .65 ? "seaShelf" : shallows > .25 ? "seaInlet"
        : swell > .68 ? "seaBright" : "seaWater"};
    }

    const shadeSteps = [0.78, 0.86, 0.93, 1.0, 1.07, 1.14, 1.22];
    const terrain = {
      base: "land",
      color: colors.seaWater,
      floorColor: colors.paradeStone,
      colors,
      shadeSteps,
      walkableMaterials,
      shoreDatum,
      seaLevel,
      batteries,
      bridge,
      lighthouse,
      sample,
      isWater(u, v) { return waterMaterials.has(sample(u, v).material); },
      elevation(u, v) { return Math.round(sample(u, v).z / cell) * cell; },
      features: [{
        shape: "area",
        material: "paradeStone",
        level: 0,
        points: [[54, -191], [951, -191], [951, 191], [54, 191]]
          .map(([u, v]) => [-(u - 500) * sin - v * cos, (u - 500) * cos - v * sin]),
      }],
      build(renderer, camera) {
        const half = 407, width = 2 * half + 1, area = width * width, origin = 12;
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
          const shade = wet ? 0 : clamp(Math.round((du * 0.65 - dv * 0.46) * 2.5), -2, 2);
          tops[i] += 3 + shade;
          const side = m.startsWith("breakwater") ? "breakwaterFace" : m.startsWith("rock") ? "rockShadow" : "bastionFace";
          faces[i] = palette[side] + clamp(2 + shade, 1, 4);
        }
        const surface = {
          ...renderer,
          drawStack(canvas, volume, angle, options) {
            return renderer.drawStack(canvas, volume, angle, {...options, surface: true});
          },
        };
        const baked = bakeFieldTerrain(surface, camera, grid, origin, heights, tops, highest, (_r, _c, i) => faces[i]);
        const waterColorSet = new Set([...waterMaterials].flatMap(name => values[name]));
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

  function stElmoAssets(terrain) {
    const colors = {
      globi: ["#a9936c", "#cbb58d", "#e5d3ae"],
      globiLight: ["#bbab89", "#d7c5a2", "#eee0bf"],
      globiShade: ["#938164", "#bba57f", "#d4c19a"],
      stoneBed: ["#988c74", "#b4a78a", "#cbbca0"],
      inner: ["#39332b", "#51473b", "#6a5c4e"],
      gallarija: ["#324c3c", "#4b6d5a", "#658c76"],
      timber: ["#685044", "#865f4d", "#a37a61"],
      ironGun: ["#313639", "#474e52", "#626b70"],
      glass: ["#2e424e", "#465e6d", "#648090"],
      lanternRed: ["#8b3228", "#b34337", "#d15c4e"],
      scrubShade: ["#495538", "#606d43", "#778756"],
      scrubLeaf: ["#56643a", "#74894d", "#97a969"],
      dryGrass: ["#82704a", "#aa905e", "#cab178"],
    };

    const assets = [];
    const props = [];

    // 1. Limestone Gun-Embrasure Parapet Wall
    {
      const m = stElmoModel(1.25, 0, 0);
      m.box(-34, 34, -5.5, 5.5, 0, 6.5, "globi");
      m.box(-34, 34, -5.5, 5.5, 5, 6.5, "globiLight");
      for (let u = -30; u < 30; u += 14) for (const edge of [-5.5, 5.5]) {
        const inside = edge - Math.sign(edge) * 1.5;
        m.box(u, u + 11, Math.min(edge, inside), Math.max(edge, inside), 1, 4.5, "globiShade");
      }
      for (const u of [-26, 2, 26]) m.box(u - 6, u + 6, -5.5, 5.5, 6.5, 8.5, "globiShade");
      assets.push({label: "bastion-parapet", parts: m.parts, colors, lattice: true, bounds: {radius: 34, height: 12}});
    }

    // 2. Coastal Naval Cannon Carriage
    {
      const m = stElmoModel(0.95, 0, 0);
      m.box(-12, 12, -7, 7, 0, 4.5, "stoneBed");
      m.box(-7, 6, -5, 5, 4, 8, "inner");
      for (const side of [-1, 1]) for (const u of [-6, 3]) m.oval(u, side * 5, 4, 3.2, 1.5, 3.2, "ironGun");
      m.rod([-8, 0, 8], [15, 0, 11], 3, "ironGun");
      m.rod([13.5, 0, 10.8], [15.2, 0, 11], 3.8, "ironGun");
      m.oval(15.5, 0, 11, 1.5, 2.3, 2.3, "inner");
      assets.push({label: "cannon-mount", parts: m.parts, colors, lattice: true, bounds: {radius: 19, height: 16}});
    }

    // 3. Harbour Stone Jetty Breakwater Spur
    {
      const m = stElmoModel(1.35, 0, 0);
      m.box(-56, 56, -12, 12, 0, 7, "globiShade");
      m.taper(42, 0, 7, 4, 3.5, 3, 1.0, "globiLight");
      assets.push({label: "breakwater-spur", parts: m.parts, colors, lattice: true, bounds: {radius: 52, height: 14}});
    }

    // 4. East Coastal Signal Beacon Plinth
    {
      const m = stElmoModel(1.25, 0, 0);
      m.box(-28, 28, -14, 14, 0, 12, "globi");
      stElmoLimestone(m.box, -28, 28, -14, 14, 0, 12);
      m.box(-29, 29, -15, 15, 10, 13, "globiShade");
      m.taper(0, 0, 12, 6, 6, 4.5, 1.0, "globiLight");
      assets.push({label: "beacon-plinth", parts: m.parts, colors, lattice: true, bounds: {radius: 30, height: 22}});
    }

    // 5. Chapel of St Anne (15th-century Limestone Nave & Bell-Cote)
    {
      const m = stElmoModel(1.45, 0, 0);
      m.box(-52, 52, -26, 26, 0, 26, "globi");
      stElmoLimestone(m.box, -52, 52, -26, 26, 0, 25);
      m.box(-53, 53, -27, 27, 23, 26, "globiLight");
      stElmoRoof(m.box, -50, 50, -23, 23, 26);
      m.box(-14, 14, -10, 10, 26, 37, "globi");
      m.box(-15, 15, -11, 11, 35, 38.5, "globiLight");
      m.box(13, 15.3, -4, 4, 29, 35, "inner");
      for (const edge of [-10, 10]) m.box(-4, 4, edge - 1, edge + 1, 29, 35, "inner");
      for (const u of [-32, 0, 32]) for (const edge of [-26, 26]) {
        m.box(u - 6, u + 6, edge - 1.2, edge + 1.2, 7, 19, "globiLight");
        m.box(u - 3.8, u + 3.8, edge - 1.7, edge + 1.7, 9, 16, "inner");
        m.oval(u, edge, 16, 3.8, 1.9, 3.3, "inner");
      }
      m.box(50, 53, -10, 10, 0, 17, "globiLight");
      m.box(50, 53.5, -6, 6, 0, 12, "inner");
      m.oval(52.6, 0, 12, 1.3, 6, 5, "inner");
      m.box(50, 53.8, -1.8, 1.8, 19, 24, "globiShade");
      m.box(50, 53.8, -5, 5, 20, 22.5, "globiShade");
      assets.push({label: "st-anne-chapel", parts: m.parts, colors, lattice: true, bounds: {radius: 52, height: 40}});
    }

    // 6. Knights' Cavalry Barracks with Maltese Timber Gallarija Balcony
    for (const [variant, label] of ["barracks-block", "barracks-stair", "barracks-storehouse"].entries()) {
      const m = stElmoModel(1.5, 0, 0);
      m.box(-64, 64, -28, 28, 0, 28, "globi");
      stElmoLimestone(m.box, -64, 64, -28, 28, 0, 27);
      m.box(-64.8, 64.8, -29, 29, 0, 4, "globiShade");
      m.box(-64.5, 64.5, -29, 29, 23.5, 26.5, "globiShade");
      m.box(-65, 65, -29, 29, 26.5, 29.5, "globiLight");
      stElmoRoof(m.box, -61, 61, -25, 25, 29.5);
      for (const edge of [-28, 28]) {
        if (variant !== 2) {
          const balconies = variant === 0 ? [[0, 22]] : [[-34, 13], [28, 13]];
          for (const [center, half] of balconies) {
            m.box(center - half, center + half, edge - 3, edge + 4, 9, 20, variant === 0 ? "gallarija" : "timber");
            for (let wx = center - half + 5; wx <= center + half - 4; wx += 10) {
              m.box(wx - 3, wx + 3, edge - 4, edge + 4.7, 13, 18.5, "glass");
            }
            m.box(center - half - 1, center + half + 1, edge - 4.5, edge + 5.2, 8, 10.5, "globiShade");
            m.box(center - half - 1, center + half + 1, edge - 4.5, edge + 5.2, 20, 22, "globiLight");
          }
        } else {
          m.box(-17, 17, edge - 1.8, edge + 1.8, 0, 21, "globiLight");
          m.box(-11, 11, edge - 2.5, edge + 2.5, 0, 18, "inner");
          m.box(-10, 10, edge - 3.2, edge + 3.2, 0, 15, "timber");
          m.box(-1.5, 1.5, edge - 3.8, edge + 3.8, 0, 15, "inner");
          m.box(-19, 19, edge - 5.5, edge + 5.5, 20, 23, "globiShade");
        }
        const windows = variant === 0 ? [-47, 47] : variant === 1 ? [-7, 52] : [-46, -27, 29, 48];
        for (const wx of windows) {
          m.box(wx - 6.5, wx + 6.5, edge - 1.7, edge + 1.7, 7, 20, "globiLight");
          m.box(wx - 4, wx + 4, edge - 2.3, edge + 2.3, 9, 17, "inner");
          m.oval(wx, edge, 16.7, 4, 2.5, 3.2, "inner");
          if (variant === 2) for (const dx of [-4, 4]) {
            m.box(wx + dx - 1.6, wx + dx + 1.6, edge - 2.7, edge + 2.7, 8, 18.5, "gallarija");
          }
        }
      }
      for (const u of [-64, 64]) for (const wx of [-13, 13]) {
        m.box(u - 1.8, u + 1.8, wx - 5.5, wx + 5.5, 5, 19, "globiLight");
        m.box(u - 2.5, u + 2.5, wx - 3.5, wx + 3.5, 7, 16.5, "inner");
        m.oval(u, wx, 16.2, 2.5, 3.5, 3, "inner");
      }
      if (variant === 0) {
        // A recessed upper floor leaves the front edge open as a roof terrace.
        m.box(-50, 43, -24, 13, 30, 48, "globi");
        stElmoLimestone(m.box, -50, 43, -24, 13, 31, 47);
        m.box(-51, 44, -25, 14, 46, 49, "globiShade");
        m.box(-52, 45, -26, 15, 49, 52, "globiLight");
        stElmoRoof(m.box, -48, 41, -22, 11, 52);
        for (const u of [-40, -22, -4, 14, 32]) {
          m.box(u - 5, u + 5, 12, 15, 33, 44, "globiLight");
          m.box(u - 3, u + 3, 13, 16, 33, 42, "inner");
        }
        for (const v of [-14, 2]) m.box(42, 45, v - 3, v + 3, 33, 42, "gallarija");
        m.box(-61, 61, 24, 27, 30, 34, "globiLight");
      } else if (variant === 1) {
        m.box(25, 50, -10, 12, 30, 42, "globiShade");
        m.box(24, 51, -11, 13, 41, 44, "globiLight");
        m.box(48.5, 51.5, -4, 5, 31, 40, "inner");
        for (let z = 0; z < 4; z++) m.box(9 + z * 4, 25, -8, 8, 30 + z * 2.5, 32.5 + z * 2.5, "globiLight");
      } else if (variant === 2) {
        for (const u of [-38, 37]) {
          m.box(u - 6, u + 6, -17, -6, 30, 36, "globiShade");
          m.box(u - 7, u + 7, -18, -5, 35, 38, "globiLight");
        }
      }
      assets.push({label, parts: m.parts, colors, lattice: true, bounds: {radius: 56, height: variant === 0 ? 40 : 34}});
    }

    // 7. St Elmo Breakwater Lighthouse
    {
      const m = stElmoModel(1.3, 0, 0);
      m.taper(0, 0, 0, 12, 28, 26, 1.0, "globiShade");
      m.taper(0, 0, 12, 32, 13, 10.5, 1.0, "globiLight");
      m.taper(0, 0, 36, 3, 13, 13, 1.0, "globiShade");
      m.taper(0, 0, 39, 5, 8, 8, 1.0, "glass");
      m.taper(0, 0, 44, 2, 10, 10, 1.0, "globiShade");
      m.box(10, 12.5, -2.5, 2.5, 13, 20.5, "inner");
      m.taper(0, 0, 44, 8.5, 9, 3, 1.0, "lanternRed");
      assets.push({label: "lighthouse", parts: m.parts, colors, lattice: true, bounds: {radius: 28, height: 52}});
    }
    {
      const m = stElmoModel(1.15, 0, 0);
      m.oval(-2.7, -.7, 2.2, 4.6, 4, 2.6, "scrubShade");
      m.oval(2.7, 1.3, 2.8, 4.7, 3.5, 2.8, "scrubLeaf");
      m.oval(.7, -2.2, 3.8, 3.1, 2.5, 2.1, "scrubLeaf");
      assets.push({label: "coastal-scrub", parts: m.parts, colors, surface: true, bounds: {radius: 9, height: 8}});
    }
    {
      const m = stElmoModel(1.15, 0, 0);
      m.oval(-1.7, 0, 1.7, 4.8, 2.8, 1.8, "scrubShade");
      m.oval(2.6, -.9, 3.3, 4.2, 1.45, 1.8, "dryGrass");
      m.oval(.4, 2.2, 3.4, 3.2, 1.6, 2.0, "dryGrass");
      m.oval(3.8, 1.4, 2.3, 3.2, 1.1, 1.3, "dryGrass");
      assets.push({label: "windswept-grass", parts: m.parts, colors, surface: true, bounds: {radius: 9, height: 8}});
    }

    const along = (du, dv) => stElmoHeading + Math.atan2(dv, du) * 180 / Math.PI;
    function place(label, u, v, size, angle = stElmoHeading, z = terrain.elevation(u, v)) {
      props.push({label, at: [[u, v, size, angle, null, 1, z]]});
    }
    function parapets(points) {
      for (let i = 1; i < points.length; i++) {
        const [u, v] = points[i - 1], [nextU, nextV] = points[i];
        const du = nextU - u, dv = nextV - v, length = Math.hypot(du, dv);
        const count = Math.max(1, Math.round(length / 69)), angle = along(du, dv);
        const size = 1.25 * (length / count + 3) / 68;
        for (let step = 0; step < count; step++) {
          const t = (step + .5) / count;
          place("bastion-parapet", u + du * t, v + dv * t, size, angle);
        }
      }
    }

    parapets(terrain.batteries.grandHarbour);
    parapets(terrain.batteries.marsamxett);
    for (const [u, v] of [[165, 238], [325, 248], [662, 229]]) place("cannon-mount", u, v, 1);
    place("beacon-plinth", 821, 263, 1.2);
    place("st-anne-chapel", 235, -302, 1.38);
    for (const [label, u] of [["barracks-block", 429], ["barracks-stair", 609], ["barracks-storehouse", 789]]) {
      place(label, u, -308, 1.38);
    }

    const [[u, v], [endU, endV]] = terrain.bridge;
    const du = endU - u, dv = endV - v;
    const bridgeSize = 1.35 * (Math.hypot(du, dv) + 15) / 112;
    place("breakwater-spur", u + du / 2, v + dv / 2, bridgeSize, along(du, dv), terrain.elevation(u, v) - 4);
    place("lighthouse", ...terrain.lighthouse, 1.25);

    function grow(label, patches) {
      for (const [u, v, size, turn = 0] of patches) place(label, u, v, size, stElmoHeading + turn);
    }
    grow("coastal-scrub", [
      [141, -405, 1.17, 10], [159, -409, .94, 44], [287, -411, 1.15, 130], [306, -410, .98, 62],
      [512, -411, .94, 35], [529, -416, 1.24, 85], [552, -410, 1.05, 29],
      [739, -401, 1.08, -5], [758, -409, 1.19, 67], [778, -404, .87, 123],
      [113, 312, 1.23, 8], [148, 310, 1.03, -17],
      [260, 303, .82, 11], [272, 308, 1.18, 19], [287, 315, .89, 68], [298, 309, 1.14, -12],
      [455, 278, 1.1, 15], [471, 279, .92, -26], [560, 337, .87, 29], [566, 327, 1.08, -27],
      [585, 328, 1.22, 53], [602, 321, 1.14, 5], [613, 336, .93, 93], [625, 325, .82, -38],
      [731, 284, .99, -10], [749, 287, 1.28, 39], [766, 286, .95, -24],
      [854, 300, 1.16, 10], [869, 297, .88, 27], [884, 298, .81, 113],
    ]);
    grow("windswept-grass", [
      [151, -415, .89, 19], [173, -407, .97, 21], [278, -405, .97, 25], [318, -418, .92, 21],
      [518, -420, 1.03, 41], [544, -419, .89, 24], [562, -408, .85, 27],
      [728, -408, .97, 14], [750, -414, .88, 24], [767, -399, .91, 24],
      [125, 322, 1.17, 20], [144, 320, .9, 13],
      [263, 303, .9, 15], [276, 317, 1.02, 18], [308, 320, .85, 11],
      [466, 284, .93, 35],
      [553, 331, .84, 0], [578, 337, .9, 14], [597, 332, .91, 19], [613, 324, 1.05, 25], [618, 330, .88, 22],
      [724, 279, 1.02, 5], [743, 293, .92, 22], [757, 279, 1.05, 26],
      [851, 291, .92, 15], [866, 302, 1.09, 10],
    ]);

    return {assets, props};
  }

  function stElmoFrames(renderer, fallback, assets) {
    const slots = ["iv", "ash", "ink", "red", "sun", "apr", "tea", "pink", "sea", "sky", "ice", "lil", "plum",
      "moss", "lime", "wood", "clay", "slate", "deep", "steel", "foam", "gold", "gum", "berry", "tan"];
    const palettes = new Map();
    function paint(parts, colors) {
      if (!colors) return {parts};
      if (!palettes.has(colors)) {
        const entries = Object.entries(colors);
        if (entries.length > slots.length) throw new RangeError("聖エルモ砦の色数が上限を超えました");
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

  function stElmoFortStamp(renderer, camera, fort, paint) {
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

  function stElmoWaterMotion(ground, camera, seaLevel) {
    const yaw = camera.heading * Math.PI / 180, sin = Math.sin(yaw), cos = Math.cos(yaw);
    const {pitch} = camera;
    const frac = x => x - Math.floor(x);
    return (ctx, view, seconds) => {
      if (seconds === null) return;
      const mask = ground.waterMask(view);
      const {width, height, scale, middle} = view;
      ctx.save();
      ctx.fillStyle = "#a5c9ce";
      for (let i = 0; i < 92; i++) {
        const wu = -359 + 1680 * frac(i * .6180339 + seconds * .017);
        const wv = i % 3 === 0 ? -372 - 318 * frac(i * .471) : 282 + 350 * frac(i * .371);
        const count = 4 + i % 4;
        for (let k = 0; k < count; k++) {
          const u = wu + k * 1.2, v = wv + k * .37;
          const x = Math.round(width / 2 + (-(u - 500) * sin - v * cos) * scale);
          const y = Math.round(middle + (((u - 500) * cos - v * sin) * pitch - seaLevel) * scale);
          if (x < 0 || x >= width || y < 0 || y >= height || !mask.pixels[y * width + x]) continue;
          ctx.globalAlpha = .26 * Math.sin(Math.PI * (k + .5) / count);
          ctx.fillRect(x, y, 1, 1);
        }
      }
      ctx.restore();
    };
  }

  const fort = stElmoFort();
  const {terrain} = stElmoTerrain();

  registerRegionalField({
    country: "eu",
    id: 24,
    key: "malta",
    place: "マルタ",
    name: "聖エルモ砦閲兵広場",
    site: "ヴァレッタ市シベラス半島先端、聖エルモ砦内堡門と閲兵広場（ピアッツァ・ダルミ）",
    landmark: "聖エルモ内堡・マルタ十字紋下のアーチ門",
    description: "聖エルモ内堡のマルタ十字紋下をくぐると、石灰岩敷きのピアッツァ・ダルミに出る。カヴァリエーレ側の上段広場から聖アンナ礼拝堂と兵舎へ石段が通じる。両港に面した稜堡の下では、石灰岩の割れ目や段のくぼみにガリグを模した低木と乾草が点在する。半島の先端から連絡橋を渡ると、防波堤の外端に灯台が立つ。広場から防波堤までの距離と段差は戦場の広さに合わせて縮めている。",
    sources: [
      ["Heritage Malta・聖エルモ砦の沿革", "https://heritagemalta.mt/explore/fort-st-elmo-national-war-museum/"],
      ["Heritage Malta・閲兵広場と稜堡の案内図", "https://heritagemalta.mt/app/uploads/2023/03/Map-FSE-UPDATED.png"],
      ["マルタ環境資源庁・ヴァレッタ防波堤の位置図", "https://era.org.mt/wp-content/uploads/2021/06/PDS-PA08471-19-PA0478-20-Valletta-Breakwater_Rev4_2021_Final_complete.pdf#page=9"],
      ["Arenas & Asociados・聖エルモ防波堤の連絡橋", "https://www.arenasing.com/projects/urban-bridges/st-elmo-breakwater-footbridge-malta"],
      ["マルタ環境資源庁・石灰岩地に育つガリグ", "https://era.org.mt/topic/terrestrial-habitats/"],
      ["マルタ環境資源庁・海食でできる岩礁と浅い岩棚", "https://era.org.mt/topic/marine-habitats/"],
    ],
    terrain,
    fort: fort.parts,
    fortScale: fort.unit,
    build(art, {renderer, model, sceneryFrame}) {
      const camera = art.camera;
      const ground = terrain.build(renderer, camera);
      const {assets, props} = stElmoAssets(terrain);
      const {frame, paint, models} = stElmoFrames(renderer, sceneryFrame, assets);
      let baseZ;
      const support = {...ground, elevation(u, v) { return baseZ ?? ground.elevation(u, v); }};
      const scene = createFieldScenery(support, frame, terrain.color, camera.pitch);
      for (const item of models.values()) model(item.label, item.parts, item.angle ?? camera.heading, item.surface);
      for (const prop of props) for (const [pu, pv, size, angle = prop.angle ?? camera.heading, motion = prop.motion, stretch, z] of prop.at) {
        baseZ = z;
        scene.place(prop.label, pu, pv, size, angle, motion, stretch);
      }
      baseZ = undefined;
      const water = stElmoWaterMotion(ground, camera, terrain.seaLevel);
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
        drawEnemyFort: stElmoFortStamp(renderer, camera, fort, paint),
      };
    },
  });

})();
