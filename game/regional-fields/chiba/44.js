"use strict";

(() => {
  const {box, oval, rod, taper} = fieldShapes;
  const {heading, pitch} = battleArt.camera;
  const radians = heading * Math.PI / 180;
  const {noise} = createFieldTerrainGrid();
  const waterLevel = -14;
  const fortScale = 1.12;
  const colors = {
    whiteSand: "#e8d8b5", warmSand: "#ddc7a3", shadeSand: "#d0b897", wetSand: "#b8b89e", tideSand: "#b9cbb7",
    clover: "#93a368", creepers: "#778c56", duneGrass: "#aeb477", pineWood: "#6e8b57", copse: "#577449",
    cliff: "#a89d85", cliffDark: "#8c8477", broadwalk: "#cab79f", stone: "#d0c4b0", gully: "#a3aba0",
    gravel: "#babcaa", lane: "#9b9d99", edging: "#e3d2ae", flowerbed: "#8c865e", plaza: "#d7c6ad",
    brackish: "#5d9a93", river: "#468683", foam: "#d4ede1", shoal: "#78bebb", sea: "#469da6", openSea: "#3d879a",
  };
  const wet = new Set(["brackish", "river", "foam", "shoal", "sea", "openSea"]);

  function shore(u) {
    return 550 - 100 * Math.exp(-(((u - 468) / 355) ** 2)) + 13 * Math.sin((u - 75) / 142) +
      7 * Math.sin(u / 47) + 57 * Math.exp(-(((u - 1195) / 218) ** 2));
  }

  function channel(u) {
    const lowerCourse = Math.max(0, u - 280), upperCourse = Math.min(0, u);
    return 270 + .12 * u + .00072 * lowerCourse ** 2 - .00125 * upperCourse ** 2 + 10 * Math.cos(u / 79);
  }

  function stretch(u, v, x1, y1, x2, y2) {
    const du = x2 - x1, dv = y2 - y1;
    const t = Math.max(0, Math.min(1, ((u - x1) * du + (v - y1) * dv) / (du * du + dv * dv)));
    return Math.hypot(u - x1 - t * du, v - y1 - t * dv);
  }

  const bridgeU = 270;
  const bridgeV = channel(bridgeU);

  function sample(u, v) {
    const broad = noise(u / 122, v / 86), fine = noise(u / 18, v / 14);
    const beach = shore(u), tide = v - beach;
    const riverOffset = v - channel(u);
    const riverWidth = 18 + Math.max(0, Math.min(12, (u - 431) * .035)) + 2 * Math.sin(u / 57);
    if (tide > 0) {
      const brokenLine = Math.sin(tide / 9.6 + .65 * noise(u / 45, v / 27));
      return {material: tide < 38 ? brokenLine > .84 ? "foam" : "shoal" :
        tide < 127 ? fine * .3 + broad > .64 ? "shoal" : "sea" : broad > .57 ? "sea" : "openSea", z: waterLevel};
    }
    if (Math.abs(riverOffset) < riverWidth) {
      return {material: Math.abs(riverOffset) > riverWidth - 4 || broad > .68 ? "brackish" : "river", z: waterLevel};
    }
    if (Math.abs(riverOffset) < riverWidth + 12) {
      const lip = Math.abs(riverOffset) - riverWidth;
      return {material: u < 493 && riverOffset < 0 ? lip > 7 ? "stone" : "gully" : lip > 7 ? "wetSand" : "tideSand",
        z: -3.5 * Math.max(0, 3 - Math.floor(lip / 3.5))};
    }

    const statuePlaza = Math.hypot((u - 407) / 1.55, v - 404);
    if (statuePlaza < 43 && tide < -20) return {material: statuePlaza > 36 ? "whiteSand" : "plaza", z: 0};

    let z = 0, material = broad + fine * .29 > .66 ? "whiteSand" : "warmSand";
    if (tide > -45) {
      material = tide > -17 ? "tideSand" : fine > .63 ? "shadeSand" : "wetSand";
      z = -3.5 * Math.min(3, Math.floor((tide + 45) / 11));
      return {material, z};
    }

    const foredune = Math.max(1 - Math.hypot((u - 123) / 195, (v - 400) / 43),
      1 - Math.hypot((u - 589) / 190, (v - 316) / 53), 1 - Math.hypot((u - 915) / 252, (v - 358) / 60));
    if (foredune > 0 && v > 225) {
      z = 3.5 * Math.round(foredune * (4.7 + fine));
      material = broad * .66 + fine * .45 > .52 ? z > 4 ? "creepers" : "duneGrass" : "whiteSand";
    }
    if (v > 230 && material === "whiteSand" && Math.sin(v * .19 - u * .078 + broad * 3.9) > .86 && fine > .35)
      material = "warmSand";
    const woodedSlope = -282 - 37 * Math.sin((u - 90) / 195) + 22 * Math.sin(u / 87);
    if (v < woodedSlope) {
      z = 3.5 * Math.min(12, Math.floor((woodedSlope - v) / (15 + 9 * broad)));
      material = z > 10 ? fine * .42 + broad > .70 ? "pineWood" : "copse" : "clover";
    }
    const headland = Math.hypot((u - 1320) / 390, (v - 433 + (u - 1320) * .13) / 188) + .13 * (broad - .45);
    if (headland < 1 && u > 954 && v > 235) {
      z = 3.5 * Math.ceil((1 - headland) * (17 + 4 * fine));
      material = z + 25 * broad > 26 ? "pineWood" : Math.sin(z * .31 - u * .023) + fine > .54 ? "cliff" : "cliffDark";
    }
    if (z === 0 && v < -102 && v > woodedSlope && u > 220 && (broad > .57 || v < -223))
      material = fine > .67 ? "duneGrass" : "clover";

    const lane = -176 - 20 * Math.sin((u - 135) / 216);
    if (Math.abs(v - lane) < 17) return {material: Math.abs(v - lane) < 13 ? "lane" : "edging", z: 0};
    if (stretch(u, v, 186, 30, 160, -176) < 13 || stretch(u, v, 711, -181, 745, 20) < 13 ||
        stretch(u, v, 518, -188, 503, -229) < 10 || stretch(u, v, 654, -194, 628, -220) < 10 ||
        stretch(u, v, 962, -168, 992, -219) < 9) return {material: "broadwalk", z: 0};
    const promenade = riverOffset > -52 && riverOffset < -29 && u < 1110 && v > 176;
    if (promenade) return {material: Math.abs((u + v + 2000) % 52 - 26) < 2 ? "edging" : "broadwalk", z: 0};
    const museumWalk = Math.min(stretch(u, v, 54, 2, 167, 37), stretch(u, v, 167, 37, 248, 122),
      stretch(u, v, 248, 122, 263, 197), stretch(u, v, 263, 197, 275, bridgeV - 33));
    if (museumWalk < 16 || Math.hypot((u - 77) / 1.25, v + 3) < 87) {
      return {material: museumWalk > 12 ? "edging" : "broadwalk", z: 0};
    }
    const statueWalk = Math.min(stretch(u, v, 265, bridgeV + 26, 297, 365), stretch(u, v, 297, 365, 397, 404),
      stretch(u, v, 297, 365, 267, 453));
    if (statueWalk < 11) return {material: "plaza", z: 0};
    if (stretch(u, v, 743, 17, 810, 205) < 10 || stretch(u, v, 810, 205, 847, 347) < 10)
      return {material: "broadwalk", z};
    if (Math.hypot((u - 12) / 2.3, v - 211) < 11 || Math.hypot((u - 174) / 1.55, v - 215) < 12)
      return {material: fine > .44 ? "flowerbed" : "clover", z: 0};
    if (v < -223 && v > -312 && u > 441 && u < 1050) return {material: broad < .63 ? "gravel" : "clover", z: 0};
    return {material, z};
  }

  const terrain = {
    base: "land", colors, color: colors.whiteSand, sample, features: [],
    walkableMaterials: new Set(Object.keys(colors).filter(name => !wet.has(name))),
    isWater(u, v) { return wet.has(sample(u, v).material); },
    build(renderer, camera) {
      return bakeRegionalSurface(renderer, camera, this, 415, 21, [.72, .82, .93, 1, 1.06, 1.15, 1.22], wet, "sea");
    },
  };

  function frontArch(parts, x, y, z, width, spring, fill) {
    parts.push(box(x, y, z + spring / 2, width, 1.1, spring / 2, fill));
    for (let i = 0; i <= width; i++)
      parts.push(box(x, y, z + spring + i, Math.max(.8, Math.sqrt(width * width - i * i)), 1, .52, fill));
    for (let j = 0; j < 12; j++) {
      const a = j * Math.PI / 12, b = (j + 1) * Math.PI / 12, radius = width + 1.4;
      parts.push(rod(x + radius * Math.cos(a), y + 1.4, z + spring + radius * Math.sin(a),
        x + radius * Math.cos(b), y + 1.4, z + spring + radius * Math.sin(b), 1.15, "iv"));
    }
  }

  function memorialHall() {
    const parts = [box(5, -2, 2, 48, 22, 2, "ash"), box(13, -4, 17, 29, 21, 14, "iv"),
      box(-18, -6, 14, 14, 19, 11, "iv"), box(43, -6, 13, 8, 16, 10, "iv"),
      box(-9, -26, 17, 22, 2, 12, "tan"), box(28, -26, 17, 14, 2, 12, "iv"),
      box(5, -24, 29, 38, 2, 1, "ash"), box(-21, 13, 13, 12, 3, 11, "ash"),
      box(-20, 15, 16, 9, 1, 2, "deep"), box(-20, 16, 16, 6, 1, 1, "iv")];
    for (let z = 29; z <= 62; z++) {
      const radius = Math.max(1, 31 - (z - 29) * .94);
      parts.push(box(15, -5, z, radius, 23, .57, z === 29 ? "ash" : "slate"));
      parts.push(box(15, 18, z, Math.max(.8, radius - 2.1), 1.5, .57, "iv"));
    }
    parts.push(rod(15, -28, 63, 15, 20, 63, 1.6, "slate"),
      rod(-17, 20, 29, 15, 20, 63, 1.5, "slate"), rod(15, 20, 63, 47, 20, 29, 1.5, "slate"));
    frontArch(parts, 12, 19, 7, 9, 15, "deep");
    frontArch(parts, 31, 19, 13, 5, 7, "sky");
    frontArch(parts, -6, 19, 13, 4, 7, "steel");
    parts.push(rod(12, 21, 8, 12, 21, 23, 1, "wood"), box(12, 21, 10, 8, .8, 2, "tea"),
      box(10, 21, 14, .7, 1, 1, "gold"), box(14, 21, 14, .7, 1, 1, "gold"), oval(15, 21, 47, 4, 1, 4, "steel"));

    for (let z = 4; z < 35; z++) parts.push(oval(-39, -5, z, 13, 14, .8, z === 5 || z === 29 ? "ash" : "iv"));
    parts.push(oval(-39, -5, 35, 15, 16, 2, "ash"), taper(-39, -5, 37, 18, 15, 1, 1, "slate"),
      rod(-39, -5, 54, -39, -5, 58, 1.2, "steel"));
    for (const [x, y] of [[-43, 9], [-34, 8], [-51, 1], [-50, -10], [-39, -19]]) {
      parts.push(box(x, y, 21, 1.6, 1.3, 5, "deep"), oval(x, y, 25, 1.8, 1.3, 2.5, "slate"));
    }
    parts.push(box(46, -7, 25, 9, 17, 2, "ash"), taper(46, -8, 27, 12, 9, 1, 1, "slate"),
      box(51, 4, 16, 1.3, 3, 4, "sky"), box(49, -24, 15, 1.5, 1, 5, "deep"));
    for (const x of [-9, 0, 19, 30])
      parts.push(box(x, -28, 18, 2.4, 1, 5, "deep"), oval(x, -28, 22, 2.5, 1, 3, "steel"));
    for (let step = 0; step < 6; step++)
      parts.push(box(12, 31 - step * 2.3, 1 + step * 1.04, 23 - step * .45, 1.55, .84, step % 2 ? "iv" : "ash"));
    for (const x of [-8, 32]) parts.push(rod(x, 29, 4, x, 19, 10, 1, "steel"));
    parts.push(rod(15, 30, 2, 15, 19, 10, .9, "steel"));
    return parts;
  }

  function duneBridge() {
    const parts = [box(-26, 0, 5, 4, 10, 6, "ash"), box(27, 0, 5, 4, 10, 6, "ash"),
      box(-31, 8, 15, 2.5, 2, 5, "steel"), box(31, -8, 15, 2.5, 2, 5, "steel")];
    for (let x = -31; x <= 31; x += 2) {
      const arch = 11.4 + 3.3 * (1 - (x / 32) ** 2);
      parts.push(box(x, 0, arch, 1.3, 8, 1, "ash"));
      for (const y of [-8, 8]) parts.push(box(x, y, arch + 6.3, 1.35, 1.1, 1, "iv"));
      if (x % 6 === -1 || x % 6 === 5) for (const y of [-8, 8])
        parts.push(rod(x, y, arch + 1, x, y, arch + 6.4, .8, "steel"));
    }
    return parts;
  }

  const prince = [oval(0, 0, 2, 20, 8, 2, "tan"), oval(-1, 0, 16, 15, 5, 5, "umber"),
    oval(-7, 0, 21, 7, 4.6, 6, "umber"), rod(9, 0, 16, 13, 0, 24, 2.8, "umber"),
    rod(13, 0, 24, 17, 0, 34, 2.3, "umber"), oval(21, 0, 34, 5, 2.5, 2.3, "umber"),
    rod(17, 0, 33, 18, 0, 38, 1.2, "charcoal"),
    rod(-14, 0, 17, -19, 0, 12, 1.2, "umber"), rod(8, -3, 16, 10, -4, 3, 1.45, "charcoal"),
    rod(10, 3, 15, 12, 4, 8, 1.4, "umber"), rod(12, 4, 8, 14, 4, 3, 1.2, "charcoal"),
    rod(-10, -3, 16, -13, -5, 4, 1.4, "charcoal"), rod(-12, 3, 16, -9, 4, 7, 1.4, "umber"),
    rod(-9, 4, 7, -16, 4, 3, 1.1, "charcoal"), box(-3, 0, 21, 5, 5, 1, "umber"),
    oval(-2, 0, 27, 3, 3, 6, "umber"), oval(-1, 0, 34, 2.7, 2.5, 3, "charcoal"),
    rod(0, 1, 28, 5, 1, 26, 1, "umber"), rod(5, 1, 26, 22, 1, 32, .7, "charcoal"),
    rod(-2, -2, 24, 1, -5, 17, 1.4, "umber")];
  const princess = [oval(-2, 0, 2, 18, 8, 2, "tan"), oval(-1, 0, 15, 14, 5, 5, "charcoal"),
    oval(-5, 0, 20, 7, 4.5, 5, "umber"), rod(8, 0, 16, 13, 0, 24, 2.7, "charcoal"),
    rod(13, 0, 24, 17, 0, 31, 2.1, "umber"), oval(21, 0, 30, 5, 2, 2.3, "charcoal"),
    rod(16, 0, 30, 16, 0, 34, 1.1, "charcoal"),
    rod(-13, 0, 16, -19, 0, 10, 1.2, "charcoal"), rod(8, 3, 15, 9, 4, 4, 1.3, "umber"),
    rod(7, -3, 15, 10, -4, 9, 1.3, "charcoal"), rod(10, -4, 9, 6, -4, 3, 1.15, "charcoal"),
    rod(-11, 3, 15, -15, 4, 5, 1.3, "charcoal"), rod(-11, -3, 15, -9, -4, 10, 1.6, "umber"),
    rod(-9, -4, 10, -12, -5, 3, 1, "charcoal"), oval(-2, 0, 23, 5, 4, 4, "umber"),
    oval(-2, 0, 28, 3.5, 3, 7, "charcoal"), oval(-1, 0, 34, 2.5, 2.6, 2.8, "umber"),
    rod(-3, 2, 34, -4, 4, 25, 1.4, "charcoal"), rod(-1, 1, 28, 5, 2, 25, 1, "umber"),
    rod(5, 2, 25, 22, 1, 29, .7, "charcoal")];

  const shower = [box(0, -2, 2, 23, 15, 2, "ash"), box(-9, -3, 12, 12, 10, 9, "iv"),
    box(1, -4, 21, 24, 12, 2, "ash"), box(-8, 8, 13, 6, 1, 6, "sea"),
    box(-11, -14, 16, 6, 1, 3, "sky"), box(-20, -4, 15, 1, 5, 3, "steel"),
    box(19, -8, 10, 3, 6, 8, "iv"), rod(20, 8, 3, 20, 8, 21, 1.5, "steel"),
    rod(13, -5, 4, 13, -5, 17, 1.1, "steel"), rod(13, -5, 17, 13, 0, 17, 1, "steel"),
    box(-8, 10, 19, 5, 1, 1.5, "sky")];
  const beachfrontInn = [box(0, -2, 2, 28, 20, 2, "ash"), box(0, -3, 14, 25, 16, 12, "tan"),
    box(0, -6, 30, 25, 13, 7, "iv"), box(0, -6, 38, 28, 16, 2, "slate"),
    box(0, 14, 26, 23, 7, 2, "ash"), box(0, 20, 30, 23, 1, 2, "steel"),
    box(-13, 12, 13, 7, 1, 8, "deep"), box(8, 13, 13, 9, 1, 6, "sky"),
    box(-14, 16, 19, 12, 3, 1.8, "sea"), box(-13, 20, 2, 9, 5, 2, "ash"),
    box(-10, 8, 32, 6, 1, 4, "sky"), box(10, 8, 32, 6, 1, 4, "sky"),
    box(25, -4, 14, 1, 7, 5, "steel"), box(-13, -20, 13, 6, 1, 4, "sky"),
    box(12, -20, 25, 5, 1, 6, "deep"), box(17, -10, 43, 5, 4, 3, "steel"),
    rod(17, -10, 46, 17, -10, 54, 1, "slate")];
  const changingRoom = [box(0, 0, 1, 19, 15, 1, "ash"), box(0, -3, 11, 16, 10, 9, "steel"),
    box(0, 3, 21, 21, 14, 2, "slate"), box(-9, 8, 10, 4, 1, 8, "deep"),
    box(8, 8, 10, 4, 1, 8, "sea"), box(1, 7, 9, 1, 6, 8, "ash"),
    box(11, -14, 14, 4, 1, 3, "sky"), box(-17, -2, 13, 1, 5, 4, "ash"),
    box(2, 14, 3, 15, 3, 2, "ash"), rod(18, 16, 3, 18, 16, 20, 1, "steel")];
  const beachWatch = [box(0, 0, 13, 11, 8, 1, "ash"), box(0, -1, 19, 9, 7, 6, "iv"),
    box(0, 7, 20, 6, 1, 3, "sky"), box(-10, 0, 20, 1, 5, 3, "deep"), box(5, -8, 20, 3, 1, 3, "sky"),
    box(0, -1, 26, 12, 9, 2, "red"), rod(7, -4, 26, 7, -4, 40, 1, "iv"),
    box(10, -4, 37, 4, 1, 2, "gold"), rod(-8, 6, 0, -8, 6, 14, 1.5, "wood"),
    rod(8, 6, 0, 8, 6, 14, 1.5, "wood"), rod(-8, -6, 0, -8, -6, 14, 1.5, "wood"),
    rod(8, -6, 0, 8, -6, 14, 1.5, "wood"), rod(-6, 14, 0, -6, 7, 13, 1, "wood"),
    rod(2, 14, 0, 2, 7, 13, 1, "wood"), box(-2, 13, 4, 4, 1, 1, "ash"), box(-2, 9, 8, 4, 1, 1, "ash")];
  const sandySign = [rod(-9, 0, 0, -9, 0, 22, 1.4, "wood"), rod(9, 0, 0, 9, 0, 22, 1.4, "wood"),
    box(0, 0, 21, 13, 2, 6, "wood"), box(0, 2, 21, 10, .8, 4, "iv"), oval(-5, 3, 22, 2, 1, 2, "sun"),
    box(3, 3, 22, 4, .8, 1, "deep"), box(2, 3, 19, 5, .8, .8, "sea")];
  const flowerBorder = [oval(-15, 0, 3, 12, 8, 3, "moss"), oval(0, 2, 4, 13, 8, 4, "lime"),
    oval(15, -2, 3, 10, 7, 3, "moss"), oval(-18, -1, 7, 4, 4, 2, "gold"),
    oval(-9, 3, 8, 3, 3, 2, "iv"), oval(3, -1, 8, 5, 4, 2, "sun"), oval(14, 2, 7, 3, 3, 2, "gold"),
    oval(21, -5, 7, 3, 3, 2, "iv")];
  const palm = [rod(0, 0, 0, 3, 1, 17, 3.4, "tea"), rod(3, 1, 17, 8, 1, 39, 2.7, "wood"),
    oval(8, 1, 39, 6, 5, 4, "moss"), rod(8, 1, 41, 23, -7, 48, 2, "lime"), rod(23, -7, 48, 31, -9, 43, 1.4, "moss"),
    rod(8, 1, 41, -6, -7, 49, 2.2, "moss"), rod(-6, -7, 49, -17, -9, 43, 1.6, "moss"),
    rod(8, 1, 41, 11, 15, 47, 2.3, "lime"), rod(11, 15, 47, 18, 24, 40, 1.35, "moss"),
    rod(8, 1, 41, -7, 12, 42, 2.1, "moss"), rod(-7, 12, 42, -19, 12, 34, 1.2, "moss"),
    rod(8, 1, 41, 8, -14, 42, 2, "moss"), rod(8, -14, 42, 13, -24, 37, 1.25, "moss")];
  const shortPalm = [rod(2, 1, 0, -3, -3, 17, 4, "umber"), rod(-3, -3, 16, -1, -4, 27, 3.4, "tea"),
    oval(-1, -4, 29, 7, 6, 5, "moss"), rod(-1, -4, 29, -21, -4, 33, 2.2, "moss"), rod(-21, -4, 33, -29, -1, 27, 1.2, "moss"),
    rod(-1, -4, 31, 13, -13, 39, 2.2, "lime"), rod(13, -13, 39, 23, -14, 33, 1.3, "lime"),
    rod(-1, -4, 29, -2, 17, 35, 1.9, "moss"), rod(-2, 17, 35, 1, 26, 27, 1.1, "moss"),
    rod(-1, -4, 29, 12, 6, 34, 2, "moss"), rod(12, 6, 34, 25, 12, 28, 1.2, "moss")];
  const pineBelt = [rod(-12, 0, 0, -18, 2, 24, 2.6, "umber"), rod(14, -6, 0, 11, -4, 30, 2.6, "wood"),
    oval(-22, 1, 25, 12, 10, 8, "moss"), oval(-11, 2, 30, 12, 9, 7, "lime"),
    oval(15, -4, 30, 15, 12, 9, "moss"), oval(23, -7, 27, 10, 8, 6, "moss"), oval(5, 8, 10, 12, 10, 7, "moss")];
  const bentPine = [rod(0, 0, 0, 11, 3, 23, 3.2, "umber"), rod(7, 2, 14, -12, -1, 23, 2.3, "wood"),
    rod(11, 3, 23, 17, -1, 32, 1.8, "wood"), oval(-13, -1, 25, 14, 11, 6, "moss"),
    oval(5, 6, 25, 14, 12, 7, "moss"), oval(18, -2, 33, 14, 10, 7, "lime")];
  const slopeThicket = [rod(-17, 3, 0, -21, 3, 20, 2.1, "wood"), rod(3, -2, 0, 4, -6, 30, 2.5, "umber"),
    oval(-19, 3, 22, 14, 10, 8, "moss"), oval(-3, 7, 16, 10, 9, 9, "moss"),
    oval(3, -6, 30, 13, 12, 10, "moss"), oval(15, -3, 28, 10, 9, 7, "lime"),
    oval(22, 8, 13, 10, 9, 10, "moss")];
  const shelteredPines = [rod(-12, 0, 0, -9, 0, 31, 2.5, "umber"), rod(14, 4, 0, 11, 6, 24, 2.2, "wood"),
    rod(-10, 0, 22, -24, -2, 29, 1.4, "wood"), oval(-22, -3, 30, 12, 9, 6, "moss"),
    oval(-8, -1, 34, 11, 9, 8, "moss"), oval(14, 7, 24, 15, 11, 7, "moss"),
    oval(23, 6, 27, 11, 8, 6, "lime"), oval(5, -8, 13, 9, 10, 7, "moss")];
  const hillsideShrubs = [oval(-16, 5, 7, 13, 10, 8, "moss"), oval(-5, -3, 12, 11, 9, 10, "lime"),
    oval(12, -5, 10, 12, 9, 10, "moss"), oval(22, 4, 7, 9, 7, 8, "moss"),
    oval(3, 8, 6, 10, 8, 6, "moss")];
  const dawnCreepers = [rod(-23, 5, 1, 19, -5, 2, 1.4, "moss"), rod(-11, 2, 2, 4, 10, 2, 1.3, "lime"),
    oval(-19, 4, 3, 8, 5, 2, "moss"), oval(-6, -3, 3, 7, 4, 2, "lime"), oval(10, 6, 3, 9, 6, 2, "moss"),
    oval(20, -3, 3, 7, 4, 2, "moss"), oval(-14, 5, 5, 3.5, 3, 1.5, "pink"),
    oval(-1, -4, 5, 3, 2.5, 1.5, "gum"), oval(12, 7, 5, 3.5, 3, 1.5, "pink"), oval(20, -2, 5, 3, 2, 1.5, "iv")];
  const bluffParsley = [oval(-12, 0, 4, 13, 8, 5, "lime"), oval(5, 7, 5, 10, 9, 6, "moss"),
    oval(16, -4, 4, 9, 6, 5, "moss"), rod(-6, -2, 2, -8, 0, 13, 1, "moss"),
    rod(1, 4, 3, 4, 6, 11, 1, "lime"), rod(16, -4, 4, 17, -4, 10, 1, "moss"),
    oval(-8, 0, 13, 4, 3, 1.5, "iv"), oval(4, 6, 11, 4, 3, 1.6, "iv"), oval(17, -4, 10, 3, 3, 1.3, "gold")];
  const duneSedge = [oval(0, 0, 2, 19, 7, 2, "moss"), rod(-13, 0, 1, -18, -1, 14, 1.2, "moss"),
    rod(-9, -1, 1, -7, -4, 21, 1.3, "lime"), rod(-4, 0, 1, -2, 5, 16, 1, "moss"),
    rod(4, 0, 1, 6, -4, 19, 1.2, "moss"), rod(11, 1, 1, 15, 2, 14, 1, "lime"),
    rod(17, 3, 1, 23, 6, 11, 1.2, "moss"), oval(-7, -4, 20, 1.5, 1.6, 3, "tan"),
    oval(6, -4, 19, 1.5, 1.7, 2, "tea")];

  const fort = memorialHall();
  registerRegionalField(withJapanFortEntrance({
    country: "chiba", id: 44, key: "onjuku", place: "御宿町",
    name: "清水川の河口と月の沙漠の白い浜",
    site: "御宿町六軒町・清水川の河口と御宿中央海岸",
    landmark: "月の沙漠記念館のアーチ、円い塔、正面階段",
    description: "清水川が流れ込む網代湾に、弓なりの白い砂浜が広がります。砂丘橋を渡った先には、ラクダに乗った王子と姫の像が立っています。砂丘にはハマヒルガオが咲きます。",
    sources: [
      ["御宿町｜海岸の航空写真、砂丘、海浜植物", "https://www.town.onjuku.chiba.jp/content/files/sangyoukankouka/shoukou/onjukukaigannrikatuyou.pdf#page=7"],
      ["御宿町｜砂丘橋の写真と記念館前の歩道", "https://www.town.onjuku.chiba.jp/content/files/gikaijimukyoku/dayori203.pdf#page=12"],
      ["千葉県公式観光サイト｜月の沙漠記念館の外観写真", "https://maruchiba.jp/photo/detail_4932.html"],
      ["御宿町観光協会｜月の沙漠記念像と清水川、海沿いの遊歩道", "https://onjuku-kankou.com/recommend/3927/"],
      ["御宿町観光協会｜記念館と記念公園の位置、展示案内", "https://onjuku-kankou.com/spot/kinenkan/"],
      ["千葉県公式観光サイト｜白砂の浜と救護・監視所", "https://maruchiba.jp/spot/detail_10690.html"],
    ], terrain, fort, fortScale,
    build(art, {renderer, model, sceneryFrame}) {
      const ground = terrain.build(renderer, art.camera);
      const scene = createFieldScenery(ground, sceneryFrame, colors.whiteSand, pitch);
      const volume = renderer.sculpt(fort.join(";"), 1, 1, {radius: 58, height: 68});
      const sprite = document.createElement("canvas");
      renderer.drawStack(sprite, volume, heading);
      const props = [
        ["砂丘橋へ続く花壇", flowerBorder, 12, 211, 1.44, 88],
        ["砂丘橋", duneBridge(), bridgeU, bridgeV, 1.19, 189],
        ["王子のラクダ像", prince, 442, 413, 1.60, 70], ["姫のラクダ像", princess, 372, 405, 1.53, 70],
        ["月の沙漠公園の案内板", sandySign, 237, 353, 1.24, -22],
        ["砂丘橋のヤシ", palm, 187, 359, 1.39, -17], ["遊歩道のヤシ", shortPalm, 583, 340, 1.29, 26],
        ["川岸のハマヒルガオ", dawnCreepers, 129, 425, 1.76, 18],
        ["砂丘のハマボウフウ", bluffParsley, 585, 300, 1.44, 51],
        ["浜のコウボウムギ", duneSedge, 954, 378, 1.4, 119],
        ["海水浴場のシャワー", shower, 511, -257, 1.24, 90],
        ["海辺の宿", beachfrontInn, 648, -272, 1.52, 85], ["浜の更衣所", changingRoom, 996, -250, 1.18, 83],
        ["砂丘のクロマツ林", pineBelt, 698, -335, 1.38, 24],
        ["海風を受ける松", bentPine, 946, -304, 1.35, -26],
        ["砂丘裏の背の高い木立", slopeThicket, 439, -302, 1.35, -21],
        ["浜の宿の裏の松", shelteredPines, 833, -349, 1.34, 9],
        ["斜面を覆う低木", hillsideShrubs, 1006, -333, 1.35, -35],
        ["中央海岸の監視所", beachWatch, 851, 381, 1.4, -105],
      ];
      for (const [name, parts, u, v, size, face] of props) {
        model(name, parts);
        scene.place(name, u, v, size, heading + face);
      }

      const waterCells = new WeakMap();
      const sin = Math.sin(radians), cos = Math.cos(radians);
      return {...scene, terrain: ground, name: this.name, description: this.description, hasMotion: true,
        paintMotion(ctx, view, time) {
          if (time == null) return;
          const mask = ground.waterMask(ctx, view), dot = fieldSeaPixel(view, mask);
          if (!waterCells.has(view)) {
            const riverCells = [], seaCells = [], step = 3.5 * view.scale;
            for (let row = 0; row * step < view.height; row++) for (let col = 0; col * step < view.width; col++) {
              const x = (Math.round(col * step) + Math.min(view.width, Math.round((col + 1) * step))) >> 1;
              const y = (Math.round(row * step) + Math.min(view.height, Math.round((row + 1) * step))) >> 1;
              if (!mask[y * view.width + x]) continue;
              const side = (x - view.width / 2) / view.scale;
              const depth = (y - view.middle + waterLevel * view.scale) / (view.scale * pitch);
              const u = 500 - side * sin + depth * cos, v = -side * cos - depth * sin;
              const surf = v - shore(u), drift = noise(u / 41, v / 33);
              if (surf >= -2) seaCells.push([x, y, surf, u * .022 + drift * 2.2]);
              else riverCells.push([x, y, u * .094 + 1.7 * drift, (v - channel(u)) * .13]);
            }
            waterCells.set(view, {seaCells, riverCells});
          }
          const {seaCells, riverCells} = waterCells.get(view);
          ctx.save();
          ctx.fillStyle = "#e1fbf2";
          for (const [x, y, surf, broken] of seaCells) {
            const breaker = Math.sin(surf * .106 + time * 3.5 + .54 * Math.sin(broken));
            if (breaker > .79 && Math.sin(broken + time * .63 + surf * .04) > -.47) {
              ctx.globalAlpha = (breaker - .69) * (surf < 65 ? 2.1 : 1.4);
              dot(ctx, x, y);
            }
          }
          ctx.fillStyle = "#c2e9d9";
          for (const [x, y, phase, bank] of riverCells) {
            const current = Math.sin(phase - time * 4.1 + Math.sin(bank));
            if (current > .86 && Math.cos(bank * 1.7 + phase * .87 - time) > -.24) {
              ctx.globalAlpha = (current - .79) * 2.25;
              dot(ctx, x, y);
            }
          }
          ctx.restore();
        },
        drawEnemyFort(ctx, x, y, scale) {
          const size = scale * fortScale;
          let frame = sprite;
          if (ctx.fortCut) {
            frame = document.createElement("canvas");
            renderer.drawStack(frame, volume, heading, {removeBottom: Math.floor(volume.count * ctx.fortCut.progress)});
            ctx.fortCut.stamped = true;
          }
          ctx.drawImage(frame, Math.round(x - volume.frameHalf * size), Math.round(y - volume.floor * size),
            Math.round(frame.width * size), Math.round(frame.height * size));
        },
      };
    },
  }, 38 * fortScale, 12 * fortScale));
})();
