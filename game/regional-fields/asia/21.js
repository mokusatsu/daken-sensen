"use strict";

(() => {
  const heading = battleArt.camera.heading;
  const fortScale = 1.54;
  // 外階段の地上側踊り場を敵の敷居に合わせるローカル +y の距離。
  const stairForward = 40;
  const box = (x, y, z, rx, ry, rz, material, round = 0) =>
    `b ${x} ${y} ${z} ${rx} ${ry} ${rz} ${round} ${material}`;
  const oval = (x, y, z, rx, ry, rz, material) => `e ${x} ${y} ${z} ${rx} ${ry} ${rz} ${material}`;
  const rod = (x, y, z, ex, ey, ez, radius, material) =>
    `l ${x} ${y} ${z} ${ex} ${ey} ${ez} ${radius} ${material}`;
  const taper = (x, y, z, height, lower, upper, depth, material) =>
    `t ${x} ${y} ${z} ${height} ${lower} ${upper} ${depth} ${material}`;
  const clamp = (value, low, high) => Math.max(low, Math.min(high, value));
  const smooth = (low, high, value) => {
    const t = clamp((value - low) / (high - low), 0, 1);
    return t * t * (3 - 2 * t);
  };

  // 塔の南面はモデルの +y。高所の戸口ではなく、外階段の地上の踊り場から出撃させる。
  function buranaTower() {
    const parts = [];
    const add = (...args) => parts.push(box(...args));

    // 八角形に近い広い基部。長短二つの段を重ね、四隅を後退させる。
    add(0, -12, 3, 25, 13, 3, "tea", 3.5);
    add(0, -12, 3, 14, 20, 3, "tea", 3.5);
    add(0, -12, 6.5, 21, 15, 1.2, "tan", 2.2);
    add(0, -12, 8.2, 18, 17, 1.1, "clay", 2);
    add(-18, -12, 7, 3, 11, 3, "tea", 1.4);
    add(18, -12, 7, 3, 11, 3, "tea", 1.4);
    add(0, -28, 7, 11, 2.7, 3, "tea", 1.4);
    add(0, 4, 7, 11, 2.7, 3, "tea", 1.4);

    // 基部から上ほど細くなる煉瓦塔。装飾帯も円筒状の薄い煉瓦層にする。
    parts.push(taper(0, -12, 8, 52, 14.8, 9.7, 1, "clay"));
    parts.push(taper(0, -12, 15.55, .8, 14.65, 14.35, 1, "tan"));
    parts.push(taper(0, -12, 24.55, .8, 13.82, 13.55, 1, "tea"));
    parts.push(taper(0, -12, 33.5, .9, 12.95, 12.65, 1, "tan"));
    parts.push(taper(0, -12, 42.6, .75, 12.06, 11.78, 1, "tea"));
    parts.push(taper(0, -12, 50.65, .7, 11.35, 11.08, 1, "tan"));
    parts.push(taper(0, -12, 59.55, .9, 10.55, 10.25, 1, "tea"));
    parts.push(taper(0, -12, 61.1, .7, 9.55, 9.15, 1, "tan"));

    // 南面の高所入口。開口と左右の縁を外階段の上端へつなぐ。
    add(0, 3.1, 38.5, 5.7, 1.15, 7.7, "deep", 1.2);
    parts.push(oval(0, 3.2, 46, 5.3, 1, 4.9, "deep"));
    add(0, 2.4, 46.2, 6.2, .72, .7, "tan", .2);
    add(-6.1, 2.8, 38, .75, .75, 7.7, "tan", .2);
    add(6.1, 2.8, 38, .75, .75, 7.7, "tan", .2);

    // 実在の高所入口へ上がる外階段。最下段だけが草地前庭の敷居になる。
    add(0, 6, 29, 7.1, 3.4, 2.2, "tan", .45);
    add(0, 9.5, 25.3, 7.1, 3.5, 2.1, "clay", .45);
    add(0, 13, 21.8, 7.3, 3.5, 2, "tan", .45);
    add(0, 16.5, 18.4, 7.5, 3.5, 2, "clay", .45);
    add(0, 20, 14.8, 7.7, 3.5, 2, "tan", .45);
    add(0, 23.5, 11.1, 7.9, 3.5, 2, "clay", .45);
    add(0, 27, 7.4, 8.1, 3.5, 2, "tan", .45);
    add(0, 30.5, 3.5, 9.2, 3.8, 1.7, "tea", .55);
    add(0, 32.5, 1.6, 10.4, 2, 1.1, "tan", .45);
    parts.push(rod(-8.9, 7, 30, -9.2, 30.5, 6.2, .8, "wood"));
    parts.push(rod(8.9, 7, 30, 9.2, 30.5, 6.2, .8, "wood"));
    parts.push(rod(-9.2, 30.5, 6.2, -9.2, 32.5, 3.1, .8, "wood"));
    parts.push(rod(9.2, 30.5, 6.2, 9.2, 32.5, 3.1, .8, "wood"));
    return parts;
  }

  // 石像園の石碑は、帽子・顔・手元・欠損をそれぞれ変えた固有の像として置く。
  function barbalSentinel() {
    return [
      box(0, 0, 8, 4.3, 2.5, 8, "ash", 1.4),
      oval(0, .2, 17.2, 3.3, 2.7, 3.5, "tan"),
      box(0, 1.8, 20.1, 4.1, 1.1, 1.3, "deep", .45),
      box(-1.1, 2.8, 17.5, .55, .5, .65, "ink"),
      box(1.25, 2.8, 17.5, .55, .5, .65, "ink"),
      rod(-2.5, 2.5, 12.5, .2, 3.3, 8.3, .9, "tea"),
      rod(2.5, 2.5, 12.5, -.2, 3.3, 8.3, .9, "tea"),
      oval(0, 3.4, 8.2, 2.5, .9, 2, "tea"),
    ];
  }

  function barbalCupBearer() {
    return [
      box(0, 0, 7.2, 3.7, 2.1, 7.2, "tan", 1.2),
      oval(-.4, .1, 16, 3.1, 2.5, 3.2, "ash"),
      oval(-.2, 2.7, 18.5, 4.2, .9, 1.35, "tea"),
      box(-1.35, 2.6, 16, .5, .45, .55, "ink"),
      box(.9, 2.6, 16, .5, .45, .55, "ink"),
      oval(0, 3.4, 9.9, 2.8, 1.1, 2.2, "wood"),
      rod(-2.8, 1.9, 12, -.6, 3.2, 10.3, .75, "wood"),
      rod(2.4, 1.9, 12, .6, 3.2, 10.3, .75, "wood"),
    ];
  }

  function barbalVeiledFigure() {
    return [
      box(0, 0, 6.8, 3.5, 2.4, 6.8, "tea", 1.1),
      oval(0, -.2, 14.8, 3.9, 3.1, 4.8, "ash"),
      oval(0, 2.8, 15.2, 2.5, .6, 2.4, "deep"),
      box(-.95, 3.3, 15.5, .48, .4, .45, "iv"),
      box(1.05, 3.3, 15.5, .48, .4, .45, "iv"),
      rod(-2.3, 2.4, 11.2, -.8, 3.4, 7.2, .75, "tan"),
      rod(2.3, 2.4, 11.2, .8, 3.4, 7.2, .75, "tan"),
      box(0, 3.2, 8.2, 2.2, .7, .7, "clay", .25),
    ];
  }

  function barbalBrokenTorso() {
    return [
      box(0, 0, 4.8, 4.8, 3, 4.8, "ash", 1.5),
      box(-.8, 1.8, 9.8, 3.7, 2.2, 1.4, "tea", .7),
      rod(-3.4, 1.6, 6.4, -.8, 2.9, 4.5, .9, "wood"),
      box(2.1, 2.5, 7.1, 1.1, .75, 2.2, "tan", .35),
      oval(-1.5, 2.7, 10.7, 1.7, .7, .55, "deep"),
    ];
  }

  function barbalBraidedFigure() {
    return [
      box(0, 0, 7.5, 3.8, 2.2, 7.5, "tan", 1.3),
      oval(.35, .1, 16.1, 3, 2.45, 3.2, "tea"),
      box(.35, 2.7, 18.6, 3.7, .8, 1.5, "clay", .4),
      box(-.65, 3, 16.2, .48, .4, .52, "ink"),
      box(1.5, 3, 16.2, .48, .4, .52, "ink"),
      rod(-2.5, 2.1, 11.9, -.9, 3.1, 8.1, .75, "wood"),
      rod(2.5, 2.1, 11.9, .9, 3.1, 8.1, .75, "wood"),
      rod(-2.65, .5, 15.9, -3.2, .9, 10.2, .48, "deep"),
      rod(2.65, .5, 15.9, 3.2, .9, 10.2, .48, "deep"),
      oval(.3, 3.2, 8.1, 2.2, .7, 1.8, "wood"),
    ];
  }

  function barbalSmallMarker() {
    return [
      box(0, 0, 5.2, 2.8, 2, 5.2, "ash", 1),
      oval(.2, .1, 11.2, 2.15, 1.85, 2.3, "tan"),
      box(.2, 2, 13, 2.6, .65, .9, "deep", .3),
      box(-.55, 2.3, 11.3, .35, .32, .35, "ink"),
      box(1, 2.3, 11.3, .35, .32, .35, "ink"),
      rod(-1.7, 1.8, 7.4, -.35, 2.55, 5.5, .55, "tea"),
    ];
  }

  function easternMausoleumBase() {
    return [
      box(0, 0, 2, 16, 12, 2, "tea", 2.2),
      box(0, 0, 4.2, 13.5, 10, 1.1, "tan", 1.1),
      box(-3, -1, 6.1, 8.7, 6.2, 1.1, "clay", .9),
      box(7, 2, 6.2, 3.1, 3.7, 1.4, "tea", .8),
      oval(-9, 3.6, 5.8, 3.2, 2.6, 1.6, "ash"),
      rod(-12.5, -6, 3.5, -15.5, -9, 2.5, 1.05, "ash"),
    ];
  }

  function brokenBrickPlinth() {
    return [
      box(0, 0, 1.8, 13.5, 9, 1.8, "tea", 1.8),
      box(-2, 1, 3.8, 10.2, 6.6, 1, "clay", .8),
      box(5, -2, 5.3, 4, 3.2, 1.5, "tan", .6),
      box(-8, 3, 5.2, 2.6, 2.5, 1.4, "tea", .55),
      oval(10, -4, 3.5, 3.8, 2.9, 1.5, "ash"),
      rod(-11.5, -5.5, 2.5, -15.2, -8, 2.1, .9, "ash"),
    ];
  }

  // 石像園の外縁に残る低い石列。円を量産せず、倒れ方と欠け方を一組ずつ変える。
  function gardenStoneArc() {
    return [
      oval(-18, -3, 2.6, 8.2, 4.6, 2.6, "ash"),
      box(-5, 1, 2.1, 5.5, 3.4, 2.1, "tea", 1.1),
      oval(9, 3, 2.4, 6.7, 3.8, 2.4, "tan"),
      rod(18, -1, 2.2, 24, 3, 3.1, 1.4, "ash"),
      box(28, 6, 1.8, 3.2, 2.6, 1.8, "tea", .8),
      oval(33, 8, 2.1, 1.8, 3, 2.1, "ash"),
    ];
  }

  function steppeTussock() {
    return [
      oval(-8, 2, 2.6, 11, 8, 2.6, "moss"),
      oval(6, -3, 2.4, 10, 7, 2.4, "lime"),
      rod(-12, 1, 2, -18, 5, 12, 1.1, "moss"),
      rod(-7, -3, 2, -10, -8, 15, 1, "lime"),
      rod(-1, 1, 2, 1, -4, 18, 1.15, "moss"),
      rod(5, 2, 2, 11, -2, 14, 1.1, "lime"),
      rod(11, -1, 2, 19, 4, 11, .95, "moss"),
      oval(-15, 5, 11.5, 2.1, 1.6, 1.4, "tan"),
      oval(2, -4, 18, 1.8, 1.4, 1.3, "tan"),
      oval(18, 4, 11.2, 1.8, 1.4, 1.25, "tan"),
    ];
  }

  function thornyShelterbelt() {
    return [
      oval(-17, -2, 5, 13, 9, 5, "moss"),
      oval(-4, 5, 8, 14, 10, 8, "lime"),
      oval(11, -1, 6.5, 14, 9, 6.5, "moss"),
      oval(20, 6, 4.2, 8, 6, 4.2, "lime"),
      rod(-11, 1, 2, -7, -2, 17, 1.45, "wood"),
      rod(2, 3, 2, 5, 5, 21, 1.5, "wood"),
      rod(15, 1, 2, 12, -2, 16, 1.25, "wood"),
      rod(2, 4, 12, -13, 3, 16, 1.25, "moss"),
      rod(3, 4, 14, 18, 6, 18, 1.2, "lime"),
    ];
  }

  function poplarCopse() {
    return [
      rod(-15, 3, 1, -15, 3, 39, 2.2, "wood"),
      rod(0, -2, 1, 0, -2, 48, 2.45, "wood"),
      rod(15, 4, 1, 15, 4, 35, 2, "wood"),
      oval(-15, 3, 39, 8, 7, 17, "moss"),
      oval(0, -2, 49, 9, 8, 20, "lime"),
      oval(15, 4, 35, 7, 6, 15, "moss"),
      oval(-6, 0, 28, 8, 7, 13, "lime"),
      oval(8, 4, 26, 7, 6, 12, "moss"),
      oval(-1, 1, 53, 5, 4, 7, "lime"),
    ];
  }

  function apricotThicket() {
    return [
      rod(-13, -5, 1, -8, -1, 27, 2.2, "wood"),
      rod(4, 4, 1, 1, 2, 23, 2.1, "wood"),
      rod(17, -1, 1, 13, 1, 19, 1.8, "wood"),
      rod(-8, -1, 21, -22, 1, 29, 1.4, "wood"),
      rod(-8, -1, 22, 5, -9, 33, 1.35, "wood"),
      rod(1, 2, 18, 15, 7, 31, 1.25, "wood"),
      oval(-18, 1, 31, 14, 11, 10, "moss"),
      oval(-1, -4, 36, 16, 12, 12, "lime"),
      oval(16, 4, 30, 14, 11, 11, "moss"),
      oval(4, 5, 20, 13, 10, 10, "lime"),
      oval(-3, -5, 47, 9, 7, 7, "moss"),
    ];
  }

  function westernShelterGrove() {
    return [
      rod(-23, -8, 1, -22, -6, 31, 2.2, "wood"),
      rod(-9, 5, 1, -10, 3, 40, 2.6, "wood"),
      rod(8, -4, 1, 9, -3, 35, 2.4, "wood"),
      rod(24, 7, 1, 22, 5, 27, 2, "wood"),
      rod(-10, 3, 24, -25, 6, 35, 1.35, "wood"),
      rod(-10, 3, 29, 1, -5, 39, 1.25, "wood"),
      rod(9, -3, 21, 19, 5, 31, 1.2, "wood"),
      oval(-23, -7, 34, 11, 9, 10, "moss"),
      oval(-10, 3, 43, 13, 11, 14, "lime"),
      oval(1, -4, 36, 12, 10, 12, "moss"),
      oval(11, -1, 36, 12, 10, 13, "lime"),
      oval(24, 5, 29, 10, 8, 10, "moss"),
      oval(-24, 8, 17, 10, 8, 7, "lime"),
      oval(0, 9, 16, 13, 9, 8, "moss"),
      oval(22, 10, 15, 10, 8, 7, "lime"),
      rod(-31, 12, 1, -34, 18, 12, 1, "moss"),
      rod(29, -7, 1, 34, -13, 10, 1, "lime"),
    ];
  }

  function southernGroundcoverTerrace() {
    return [
      oval(-25, -5, 2.8, 10, 11, 2.8, "moss"),
      oval(-12, 7, 3.6, 11, 12, 3.6, "lime"),
      oval(1, -3, 3, 12, 13, 3, "moss"),
      oval(14, 6, 3.8, 12, 12, 3.8, "lime"),
      oval(26, -2, 3.1, 9, 11, 3.1, "moss"),
      rod(-30, -3, 2, -34, 4, 15, 1.05, "lime"),
      rod(-22, 4, 2, -24, -4, 20, 1.1, "moss"),
      rod(-13, 1, 2, -9, -8, 18, 1, "lime"),
      rod(-4, 5, 2, -5, 12, 23, 1.2, "moss"),
      rod(5, -2, 2, 10, -9, 19, 1.1, "lime"),
      rod(15, 3, 2, 20, 11, 22, 1.2, "moss"),
      rod(25, -4, 2, 22, -12, 18, 1, "lime"),
      rod(30, 3, 2, 34, -1, 15, 1.05, "moss"),
      oval(-31, 8, 14, 3, 2, 1.8, "tan"),
      oval(-3, 12, 21, 3.2, 2.2, 1.9, "tan"),
      oval(17, 10, 19, 3, 2, 1.8, "tan"),
      oval(31, -2, 13, 3.1, 2.1, 1.8, "tan"),
    ];
  }

  function easternFieldHedge() {
    return [
      rod(-25, -3, 1, -23, -1, 29, 2.15, "wood"),
      rod(-9, 5, 1, -11, 4, 37, 2.45, "wood"),
      rod(8, -4, 1, 10, -3, 31, 2.25, "wood"),
      rod(24, 5, 1, 22, 4, 25, 1.95, "wood"),
      rod(-11, 4, 22, -25, 9, 32, 1.3, "wood"),
      rod(-11, 4, 27, 0, -6, 36, 1.2, "wood"),
      rod(10, -3, 19, 20, 5, 29, 1.2, "wood"),
      oval(-25, -1, 32, 10, 9, 10, "moss"),
      oval(-11, 5, 40, 12, 10, 14, "lime"),
      oval(0, -2, 32, 11, 10, 12, "moss"),
      oval(11, 0, 34, 12, 10, 13, "lime"),
      oval(24, 4, 27, 10, 8, 10, "moss"),
      oval(-23, 8, 15, 10, 8, 7, "lime"),
      oval(-3, 9, 14, 13, 9, 8, "moss"),
      oval(20, 9, 13, 11, 8, 7, "lime"),
      oval(31, 5, 8, 4, 6, 5, "moss"),
    ];
  }

  function northernOrchardLine() {
    return [
      rod(-27, 2, 1, -26, 2, 27, 1.85, "wood"),
      rod(-13, -4, 1, -12, -3, 33, 2.1, "wood"),
      rod(1, 3, 1, 1, 3, 29, 1.95, "wood"),
      rod(15, -2, 1, 15, -1, 35, 2.2, "wood"),
      rod(28, 4, 1, 27, 3, 24, 1.7, "wood"),
      oval(-27, 2, 29, 8, 8, 9, "moss"),
      oval(-13, -3, 35, 10, 9, 12, "lime"),
      oval(1, 2, 31, 9, 9, 10, "moss"),
      oval(15, -1, 37, 10, 10, 13, "lime"),
      oval(28, 3, 27, 7, 7, 8, "moss"),
      oval(-23, 7, 15, 10, 7, 6, "lime"),
      oval(-6, 8, 15, 11, 7, 6, "moss"),
      oval(11, 8, 16, 11, 7, 6, "lime"),
      oval(27, 7, 14, 7, 6, 5, "moss"),
    ];
  }

  function excavatedFoundation() {
    return [
      box(0, -18, 2.4, 26, 3, 2.4, "tea", 1.1),
      box(-24, 0, 2.3, 3, 18, 2.3, "clay", 1.1),
      box(24, 2, 2.5, 3, 16, 2.5, "tea", 1.1),
      box(-6, 19, 2.1, 17, 2.8, 2.1, "clay", 1),
      box(8, 12, 3.7, 8, 2.4, 1.6, "tan", .75),
      oval(-11, 4, 3.2, 5.2, 4, 2.1, "ash"),
      oval(14, -7, 3.1, 4.5, 3.4, 2, "ash"),
      rod(-29, -13, 2.1, -34, -17, 1.8, 1, "ash"),
      rod(28, 12, 2.4, 34, 16, 2, 1, "ash"),
    ];
  }

  function slopedHerbBank() {
    return [
      oval(-26, -6, 3, 10, 10, 3, "moss"),
      oval(-14, 4, 4.4, 11, 11, 4.4, "lime"),
      oval(-1, -4, 3.3, 12, 11, 3.3, "moss"),
      oval(14, 5, 4.1, 11, 10, 4.1, "lime"),
      oval(27, -2, 3, 8, 9, 3, "moss"),
      rod(-29, -3, 2, -34, -8, 14, 1.05, "lime"),
      rod(-19, 4, 2, -16, 13, 19, 1.1, "moss"),
      rod(-5, -2, 2, -2, -11, 20, 1.15, "lime"),
      rod(7, 5, 2, 13, 13, 17, 1.05, "moss"),
      rod(21, -3, 2, 18, -12, 18, 1.1, "lime"),
      rod(30, 3, 2, 34, -1, 14, 1, "moss"),
      oval(-30, 9, 13, 2.8, 2, 1.7, "tan"),
      oval(-11, 12, 18, 2.7, 2, 1.7, "tan"),
      oval(9, 10, 16, 2.8, 2, 1.7, "tan"),
      oval(29, 7, 12, 2.8, 2, 1.7, "tan"),
    ];
  }

  function buranaTerrain() {
    const colors = {
      grass: "#8d995e", paleGrass: "#a7a96e", dryGrass: "#b3a777", trampled: "#b69a6f",
      earth: "#9e815f", stoneGrass: "#92966c", stonePath: "#c1a982", barrow: "#9d865e", brickDust: "#b48b68",
      field: "#75894e", rows: "#657944", treeBelt: "#5f7149", hedge: "#69794d", cover: "#83905b", distant: "#abb07e",
    };
    const walkableMaterials = new Set(["grass","dryGrass","paleGrass","trampled"]);
    const {noise, hash} = createFieldTerrainGrid();
    function sample(u, v, cell = 3.5) {
      const fine = noise(u / 27, v / 23);
      const broad = noise((u - 190) / 178, (v + 86) / 141);
      const grain = hash(Math.floor(u / cell), Math.floor(v / cell));
      const pathCenter = 11 * Math.sin((u - 80) / 173) + 4 * Math.sin((u - 80) / 49);
      const battleApron = u >= 24 && Math.abs(v) <= 214 + fine*17;
      if (battleApron) {
        const worn = Math.abs(v - pathCenter + (fine-.5)*13);
        const slope=v+.51*(u-463)+64*(broad-.5)+22*fine;
        if(worn<31+fine*15&&u<352+fine*71)return {z:0,material:"trampled"};
        if(slope< -56)return {z:0,material:broad+fine*.32>.67?"dryGrass":"paleGrass"};
        if(slope<0||fine>.8)return {z:0,material:"dryGrass"};
        return {z:0,material:broad>.48?"paleGrass":"grass"};
      }

      let material = fine > .76 ? "paleGrass" : fine > .54 ? "grass" : fine > .29 ? "dryGrass" : "earth";
      let z = 0;
      const stoneRow=Math.abs(v-421+.18*(u-350)-22*Math.sin(u/83));
      const westernRise = Math.hypot((u - 122) / 170, (v - 478) / 128);
      const easternMound = Math.max(Math.abs(u-338+.22*(v+350))/183,Math.abs(v+350-.14*(u-338))/121)+.12*(fine-.5);
      const rearField = u < 44 && v > -180 && v < 288;
      const visitorTrack = Math.abs(v - 274 - .08 * (u - 260) - 18 * Math.sin(u / 122));
      const southernHedge = Math.abs(v - 575 + .14 * (u - 490) - 22 * Math.sin(u / 73));
      const northernHedge = Math.abs(v + 565 + .1 * (u - 540) - 19 * Math.sin(u / 81));
      const easternHedge = Math.abs(v - 252 - .18 * (u - 1060) - 16 * Math.cos(u / 57));
      const westernCover = Math.abs(v - 470 + .12 * (u - 135) - 27 * Math.sin(u / 69));
      const hedgeGrain = noise((u - 70) / 43, (v + 112) / 37);

      if(v>215&&u>70&&u<720){
        if(stoneRow<61+fine*53)material=fine>.58?"dryGrass":"stoneGrass";
        if(visitorTrack<16&&u<391)material="stonePath";
        if(u>=391&&Math.abs(v-288-(u-391)*.74)<12+11*fine)material="trampled";
      }
      if (westernRise < 1) {
        z = 4 + 4 * (1 - westernRise) * (1 - westernRise);
        material = westernRise < .58 ? "barrow" : "stoneGrass";
      }
      if (easternMound < 1) {
        z = 4 + 4 * (1 - easternMound) * (1 - easternMound);
        material = easternMound < .52 ? "brickDust" : easternMound<.63?"earth":"barrow";
      }
      if (rearField) {
        const furrow = Math.abs((v + .18 * u + 21 * Math.sin(u / 96)) % 46);
        material = furrow < 5 ? "rows" : broad > .54 ? "field" : "distant";
      }
      if (u < -168 && v > 85 && v < 255) material = "treeBelt";
      if (u > 685 && v > 230 && v < 565 && broad > .6) material = "treeBelt";
      if (u > 560 && v < -238 && broad > .58) material = "stoneGrass";
      if (u > 250 && u < 960 && southernHedge < 29 && hedgeGrain > .28) {
        material = southernHedge < 13 && hedgeGrain > .52 ? "hedge" : "cover";
      }
      if (u > 250 && u < 890 && northernHedge < 27 && hedgeGrain > .32) {
        material = northernHedge < 12 && hedgeGrain > .54 ? "hedge" : "treeBelt";
      }
      if (u > 985 && u < 1350 && easternHedge < 31 && hedgeGrain > .3) {
        material = easternHedge < 14 && hedgeGrain > .53 ? "hedge" : "cover";
      }
      if (u < 180 && v > 250 && v < 640 && westernCover < 34 && hedgeGrain > .3) {
        material = westernCover < 15 && hedgeGrain > .55 ? "hedge" : "cover";
      }
      return {z: cell * Math.round(z / cell), material};
    }

    const shades = [.73, .84, .93, 1, 1.08, 1.17, 1.26];
    return {
      base: "land", color: colors.grass, floorColor: colors.grass, colors, walkableMaterials, sample, features: [],
      isWater() { return false; },
      build(renderer, camera) {
        const grid = createFieldTerrainGrid(412, 3.5);
        const {cell, half, width, area} = grid, origin = 16;
        const palette = {}, values = {}, names = [];
        for (const [name, hex] of Object.entries(colors)) {
          const rgb = Number.parseInt(hex.slice(1), 16);
          const channels = [rgb >> 16, rgb >> 8 & 255, rgb & 255];
          values[name] = shades.map(shade => channels.reduce((out, channel) =>
            (out << 8) | Math.min(255, Math.round(channel * shade)), 0));
          const first = palette[name] = grid.ramp(...values[name]);
          values[name].forEach((_, index) => { names[first + index] = name; });
        }
        const heights = new Uint8Array(area);
        const tops = new Uint8Array(area);
        const sides = new Uint8Array(area);
        let highest = origin;
        for (let row = 0; row < width; row++) for (let column = 0; column < width; column++) {
          const index = row * width + column;
          const u = 500 + (row - half) * cell;
          const v = (half - column) * cell;
          const {z, material} = sample(u, v, cell);
          heights[index] = origin + Math.round(z / cell);
          highest = Math.max(highest, heights[index]);
          tops[index] = palette[material];
          tops[index] += 3;
          const wall = material === "trampled" ? "earth" : material === "rows" ? "field" : material;
          sides[index] = palette[wall] + 1;
        }
        
        const surface = {...renderer, drawStack(canvas, volume, angle, options) {
          return renderer.drawStack(canvas, volume, angle, {...options, surface: true});
        }};
        const baked = bakeFieldTerrain(surface, camera, grid, origin, heights, tops, highest,
          (_row, _column, index) => sides[index]);
        baked.materialAt = (u, v) => {
          const row = Math.round((u - 500) / cell) + half;
          const column = half - Math.round(v / cell);
          return row >= 0 && row < width && column >= 0 && column < width ? names[tops[row * width + column]] : null;
        };
        return baked;
      },
    };
  }

  const terrain = buranaTerrain();
  const fort = buranaTower();
  registerRegionalField({
    country: "asia", id: 21, key: "kyrgyzstan", place: "キルギス",
    name: "ブラナ塔とバルバル石像園",
    site: "キルギス、チュイ州トクモク近郊のバラサグン遺跡。ブラナ塔、野外石像園、低い墓廟基部とチュイ盆地の草地",
    landmark: "八角形の煉瓦基部、上へ細くなる塔身と装飾帯、南面の高所入口へ上がる外階段、バルバル石像群",
    description: "ブラナ塔の南面にある高所入口へ、外階段が草地の踊り場から上がる。左手にはバルバル石像園と低い墳丘、右奥には墓廟の基部と発掘地の土色が続く。塔前の草地前庭を広げ、石像園と遠い耕地を近くに寄せてチュイ盆地の開けた景観を一画面にしている。",
    sources: [
      ["キルギス共和国観光開発庁｜歴史・文化遺産", "https://tourism.gov.kg/kulturnoe-nasledie/"],
      ["UNESCO｜Silk Roads: the Routes Network of Chang'an-Tianshan Corridor, Balasagun", "https://whc.unesco.org/en/list/1442/maps/"],
      ["UNESCO｜Silk Roads Sites in Kyrgyzstan", "https://whc.unesco.org/en/tentativelists/5518/"],
      ["Balasagun の遺跡平面図を収録した研究論文", "https://dergipark.org.tr/tr/download/article-file/2251840#page=2"],
      ["Okada｜Burana の塔基部、煉瓦帯、外階段", "https://homepage.kokushikan.ac.jp/kaonuma/kyrgyz/PDF/pp%20English%20okada.pdf#page=3"],
      ["Wikimedia Commons｜ブラナ塔、草地、バルバル石像", "https://commons.wikimedia.org/wiki/File:Burana_Tower,_Kyrgyzstan_01.jpg"],
      ["Visit Kyrgyzstan｜南面の高所入口と外階段", "https://visit-kg.com/en/blog/burana-tower"],
      ["OpenStreetMap｜ブラナ塔と遺跡公園", "https://www.openstreetmap.org/#map=17/42.7467/75.2503"],
    ],
    terrain, fort, fortScale,
    build(art, {renderer, model, stamp, sceneryFrame}) {
      const ground = terrain.build(renderer, art.camera);
      const scene = createFieldScenery(ground, sceneryFrame, terrain.color, art.camera.pitch);
      model("burana-tower", fort);
      model("burana-barbal-sentinel", barbalSentinel());
      model("burana-barbal-cupbearer", barbalCupBearer());
      model("burana-barbal-veiled", barbalVeiledFigure());
      model("burana-barbal-broken", barbalBrokenTorso());
      model("burana-barbal-braided", barbalBraidedFigure());
      model("burana-barbal-marker", barbalSmallMarker());
      model("burana-eastern-mausoleum", easternMausoleumBase());
      model("burana-broken-plinth", brokenBrickPlinth());
      model("burana-garden-stone-arc", gardenStoneArc());
      model("burana-steppe-tussock", steppeTussock());
      model("burana-thorn-shelterbelt", thornyShelterbelt());
      model("burana-poplar-copse", poplarCopse());
      model("burana-apricot-thicket", apricotThicket());
      model("burana-western-shelter-grove", westernShelterGrove());
      model("burana-southern-groundcover", southernGroundcoverTerrace());
      model("burana-eastern-field-hedge", easternFieldHedge());
      model("burana-northern-orchard", northernOrchardLine());
      model("burana-excavated-foundation", excavatedFoundation());
      model("burana-sloped-herb-bank", slopedHerbBank());

      // +v は入口に正対して左、西側の石像園。像はレーン外の二つのまとまりにする。
      scene.place("burana-garden-stone-arc", 134, 448, 1.28, heading + 163);
      scene.place("burana-barbal-sentinel", 246, 351, 1.86, heading + 152);
      scene.place("burana-barbal-cupbearer", 334, 430, 1.66, heading + 198);
      scene.place("burana-barbal-veiled", 428, 341, 1.78, heading + 116);
      scene.place("burana-barbal-broken", 536, 415, 1.9, heading + 235);
      scene.place("burana-barbal-braided", 618, 337, 1.68, heading + 167);
      scene.place("burana-barbal-marker", 691, 419, 1.92, heading + 220);
      scene.place("burana-steppe-tussock", 191, 490, 1.22, heading + 76);
      scene.place("burana-poplar-copse", 480, 510, 1.16, heading + 21);
      scene.place("burana-thorn-shelterbelt", 760, 382, 1.34, heading + 294);
      scene.place("burana-western-shelter-grove", 280, 555, 1.16, heading + 18);
      scene.place("burana-southern-groundcover", 610, 610, 1.44, heading + 309);
      scene.place("burana-sloped-herb-bank", 830, 455, 1.42, heading + 244);

      // −v は東側。塔より低い遺構だけを置き、第二の拠点にならない高さに抑える。
      scene.place("burana-excavated-foundation", 338, -350, 1.34, heading + 18);
      scene.place("burana-eastern-mausoleum", 586, -303, 1.72, heading + 24);
      scene.place("burana-broken-plinth", 760, -319, 1.52, heading + 302);
      scene.place("burana-apricot-thicket", 732, -452, 1.25, heading + 344);
      scene.place("burana-northern-orchard", 530, -585, 1.34, heading + 354);
      scene.place("burana-eastern-field-hedge", 1120, 270, 1.3, heading + 297);

      // 草原の見通しを保つ。畑の端に立つ二股の木と、斜面の灌木は独立した樹形。
      model("burana-forked-willow",[
        rod(-10,0,0,-7,3,16,2.5,"wood"),rod(-7,3,14,6,-4,27,1.8,"wood"),
        rod(-8,3,10,-18,0,19,1.9,"wood"),oval(-19,0,21,11,7,8,"moss"),
        oval(-8,1,25,9,9,12,"lime"),oval(6,-4,29,8,8,10,"moss"),
        oval(14,-10,16,7,9,10,"moss"),oval(23,-5,8,9,6,7,"lime")]);
      scene.place("burana-forked-willow",-145,135,1.24,heading+15);
      model("burana-orchard-end",[
        rod(23,3,0,19,1,19,2,"wood"),oval(19,0,24,13,11,14,"moss"),
        oval(13,5,29,9,8,10,"lime"),rod(2,2,0,-4,0,15,2,"tea"),
        oval(-1,0,18,11,13,10,"lime"),oval(-16,1,12,9,9,11,"moss"),
        oval(-26,-4,7,7,7,7,"moss"),oval(-14,6,5,8,7,5,"gold")]);
      scene.place("burana-orchard-end",926,-470,1.5,heading+88);
      model("burana-windbreak",[
        oval(-23,-4,9,11,7,8,"moss"),oval(-11,0,6,8,9,7,"lime"),
        rod(-3,3,1,-6,5,18,1.8,"wood"),oval(-6,4,20,7,8,16,"moss"),
        rod(11,7,1,8,6,19,1.6,"tea"),oval(8,6,26,9,8,18,"lime"),
        oval(17,7,15,10,9,12,"moss"),oval(28,5,10,6,6,9,"moss")]);
      scene.place("burana-windbreak",357,631,1.24,heading+72);
      model("burana-dry-gully",[
        oval(-16,-4,3,14,7,3,"tan"),oval(0,1,2,13,6,3,"tea"),oval(19,-5,4,9,7,4,"tan"),
        oval(12,7,7,11,10,7,"moss"),oval(20,4,8,9,7,5,"lime"),
        rod(-8,6,1,-3,7,13,1.4,"gold"),rod(-6,8,2,-11,9,9,1.6,"lime")]);
      scene.place("burana-dry-gully",798,-267,1.24,heading+113);
      model("burana-meadow-clump",[
        oval(0,0,6,12,14,7,"moss"),oval(-16,10,8,11,6,9,"lime"),
        oval(13,-12,4,10,7,5,"lime"),oval(24,-21,3,9,7,4,"moss"),oval(-26,17,3,6,7,4,"moss")]);
      scene.place("burana-meadow-clump",1014,394,1.18,heading);

      const angle = heading * Math.PI / 180;
      // stamp の倍率は fortScale を含むため、平面上の移動も同じ倍率で合わせる。
      const entranceX = Math.sin(angle) * stairForward * fortScale;
      const entranceY = -Math.cos(angle) * art.camera.pitch * stairForward * fortScale;
      return {
        ...scene,
        terrain: ground,
        name: this.name,
        description: this.description,
        // モデルの +y が草地の +u へ向く。地上の階段下端を敷居へ合わせて塔を後ろへ送る。
        drawEnemyFort(ctx, x, y, scale) {
          stamp(ctx, "burana-tower", x + entranceX * scale, y + entranceY * scale, scale * fortScale);
        },
      };
    },
  });
})();
