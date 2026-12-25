"use strict";

(() => {
  const heading = battleArt.camera.heading,  fortScale = 1.4;
  const yaw = heading * Math.PI / 180, sine = Math.sin(yaw), cosine = Math.cos(yaw);
  const box = (x, y, z, rx, ry, rz, material, round = 0) =>
    `b ${x} ${y} ${z} ${rx} ${ry} ${rz} ${round} ${material}`;
  const oval = (x, y, z, rx, ry, rz, material) => `e ${x} ${y} ${z} ${rx} ${ry} ${rz} ${material}`;
  const rod = (x, y, z, ex, ey, ez, radius, material) =>
    `l ${x} ${y} ${z} ${ex} ${ey} ${ez} ${radius} ${material}`;
  const taper = (x, y, z, height, lower, upper, depth, material) =>
    `t ${x} ${y} ${z} ${height} ${lower} ${upper} ${depth} ${material}`;
  const clamp = (value, low, high) => Math.max(low, Math.min(high, value));
  const smooth = (a, b, value) => {
    const t = clamp((value - a) / (b - a), 0, 1);
    return t * t * (3 - 2 * t);
  };

  // 敷居は外柵門の中央に置く。正面は +y、門と宮殿の各断面は x±35、y=-35..0、z=0..59 に収める。
  function outerGate() {
    const parts = [];
    const block = (x0, x1, y0, y1, z0, z1, material, round = 0) => parts.push(box(
      (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2,
      (x1 - x0) / 2, (y1 - y0) / 2, (z1 - z0) / 2, material, round
    ));

    // 門に向かって左（+v、モデルでは -x）は低い守衛棟。二つの窓と白い漆喰の帯を残す。
    block(-35, -13, -32, -8, 0, 13, "tea", 2);
    block(-35, -13, -32, -8, 13, 16, "tan", 1);
    block(-33, -15, -30, -10, 16, 23, "clay", 1);
    block(-34, -14, -9, -5, 15, 18, "iv", .5);
    block(-34, -14, -11, -8, 22, 24, "iv", .6);
    for (const x of [-28, -19]) {
      block(x - 3.7, x + 3.7, -6.9, -5.25, 7, 15, "iv", .45);
      block(x - 2.1, x + 2.1, -6, -5, 8, 13, "deep", .25);
      block(x - 3.1, x + 3.1, -6.25, -5, 13.8, 16, "iv", .45);
      block(x - 2.8, x + 2.8, -6, -5, 2.4, 6.2, "deep", .25);
      block(x - 3.25, x + 3.25, -6.2, -5, 6, 7.25, "iv", .35);
    }
    for (const x of [-32, -24, -16]) {
      parts.push(rod(x, -5.8, 19, x + 4, -5.8, 22, .52, "iv"));
      parts.push(rod(x + 4, -5.8, 19, x, -5.8, 22, .52, "iv"));
    }
    block(-34, -14, -30, -10, 24, 27, "tea", 1);

    // 戸口の左右の脚と梁は、最低段を敷居から後ろへ退かせる。中央の十レーンには何も置かない。
    block(-13, -8, -15, -5, 0, 15, "tan", 1);
    block(8, 13, -15, -5, 0, 15, "tan", 1);
    block(-15, -6, -19, -13, 0, 17, "tea", 1);
    block(6, 15, -19, -13, 0, 17, "tea", 1);
    block(-7, 7, -19, -13, 0, 15, "deep", 1);
    block(-8, 8, -20, -15, 15, 18, "ink", .7);
    block(-35, 35, -18, -9, 16, 20, "tea", 1);
    block(-32, 32, -17, -10, 20, 23, "tan", 1);
    block(-12, 12, -8, -5, 16, 19, "iv", .5);
    for (const x of [-11, 11]) block(x - 1.3, x + 1.3, -8, -5, 12, 20, "iv", .45);
    for (const x of [-31, -7, 7, 31]) parts.push(taper(x, -14, 23, 5, 2.1, .7, .9, "tea"));
    block(-35, 35, -30, -24, 0, 14, "tea", 1);
    block(-33, 33, -30, -24, 14, 17, "tan", 1);

    // 右（-v、モデルでは +x）の石壁越しに、入口の写真で見える大樹を重ねる。
    block(14, 35, -31, -9, 0, 13, "tea", 2);
    block(14, 35, -31, -9, 13, 16, "tan", 1);
    parts.push(taper(20, -21, 0, 34, 2.8, 1.25, 1, "wood"));
    for (let index = 0; index < 9; index++) {
      const angle = index * Math.PI * 2 / 9 + .17, x = Math.cos(angle), y = Math.sin(angle);
      parts.push(rod(20, -21, 27, 20 + x * 9, -21 + y * 8, 35 + index % 4, 1.45, "wood"));
      parts.push(oval(20 + x * 8, -21 + y * 6.5, 36 + index % 5, 7, 6.6, 5.8,
        index % 3 ? "moss" : "lime"));
    }
    block(14, 35, -9, -5, 14, 17, "iv", .45);
    return parts;
  }

  // 岩柱の上の七層は、下層を太く、上層を細くし、窓縁の密度を上に向かって増やす。
  function rockPalace() {
    const parts = [];
    const block = (x0, x1, y0, y1, z0, z1, material, round = 0) => parts.push(box(
      (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2,
      (x1 - x0) / 2, (y1 - y0) / 2, (z1 - z0) / 2, material, round
    ));
    const window = (x, z, width = 2.2, height = 3.4) => {
      block(x - width - .9, x + width + .9, -7.2, -5.15, z - height - .8, z + height + .8, "iv", .45);
      block(x - width, x + width, -6, -5, z - height, z + height, "deep", .2);
      block(x - width - .45, x + width + .45, -6.35, -5, z + height - .25, z + height + 1.15, "iv", .35);
    };
    // 両側面にも独立した窓を置く。白い縁を一枚の帯にせず、暗い開口を内側へ残す。
    const sideWindow = (x, y, z, width = 2.5, height = 2.45) => {
      const side = Math.round(x);
      block(side - 2, side + 2, y - width - .85, y + width + .85, z - height - .75, z + height + .75, "iv", .35);
      block(side - 2, side + 2, y - width, y + width, z - height, z + height, "deep", .2);
      block(side - 2, side + 2, y - width - .35, y + width + .35, z + height - .1, z + height + 1.05, "iv", .3);
    };

    const floors = [
      [-23, 22, -35, -8, 0, 8, "clay"], [-21, 20, -34, -7, 8, 16, "tea"],
      [-19, 18, -33, -7, 16, 24, "tan"], [-17, 16, -32, -7, 24, 32, "tea"],
      [-15, 14, -30, -7, 32, 40, "clay"], [-13, 12, -28, -7, 40, 48, "tea"],
      [-10, 10, -26, -8, 48, 56, "clay"],
    ];
    for (const [x0, x1, y0, y1, z0, z1, material] of floors) {
      block(x0, x1, y0, y1, z0, z1, material, 1);
      block(x0 + 1, x1 - 1, -10, -6, z1 - 1.8, z1, "iv", .35);
    }
    // 低い左右の棟が塔を支え、岩柱に載る一棟の不規則な輪郭にする。
    block(-34, -22, -32, -12, 0, 27, "tea", 1);
    block(-33, -22, -30, -10, 27, 31, "tan", 1);
    block(21, 32, -33, -13, 0, 34, "tea", 1);
    block(20, 31, -31, -11, 34, 38, "tan", 1);
    block(-34, -22, -12, -6, 20, 23, "iv", .35);
    block(21, 32, -13, -6, 28, 31, "iv", .35);

    for (const [z, xs] of [
      [5, [-16, 1, 15]], [13, [-15, -4, 7, 16]], [21, [-13, -4, 6, 14]],
      [29, [-12, -4, 4, 12]], [37, [-10, -3, 4, 10]], [45, [-8, -2, 4, 8]],
      [52, [-6, 0, 6]],
    ]) for (const x of xs) window(x, z, z < 24 ? 1.9 : 1.6, z < 24 ? 2.45 : 2.8);
    for (const [x, z] of [[-28, 9], [-28, 19], [26, 10], [26, 20], [26, 29]]) window(x, z, 1.45, 2.4);
    // 東西面は階ごとに少し奥へ引き、上層ほど白縁の開口を密にする。
    for (const [left, right, z, ys] of [
      [-22.5, 21.5, 6, [-28, -18]], [-20.5, 19.5, 14, [-27, -18]],
      [-18.5, 17.5, 22, [-27, -18, -10]], [-16.5, 15.5, 30, [-26, -18, -10]],
      [-14.5, 13.5, 38, [-24, -17, -10]], [-12.5, 11.5, 46, [-22, -15, -9]],
      [-9.5, 9.5, 53, [-20, -13]],
    ]) for (const y of ys) {
      sideWindow(left, y, z, z < 24 ? 2.1 : 1.75, z < 24 ? 2.15 : 2.45);
      sideWindow(right, y, z, z < 24 ? 2.1 : 1.75, z < 24 ? 2.15 : 2.45);
    }
    for (const [x, y, z] of [[-28, -24, 10], [-28, -16, 20], [27, -25, 11], [27, -17, 21], [27, -10, 30]])
      sideWindow(x, y, z, 1.55, 2.25);
    // 左右の低い側棟の外壁にも、各二段ずつの暗い窓を入れる。
    for (const [x, y, z] of [[-33, -25, 9], [-33, -17, 20], [30, -26, 10], [30, -18, 22]])
      sideWindow(x, y, z, 1.45, 2.2);

    for (const x of [-9, -3, 3, 9]) block(x - 1.4, x + 1.4, -23, -8, 56, 59, "iv", .3);
    block(-11, 11, -25, -9, 55, 57, "tea", 1);
    block(-8, 8, -22, -9, 57, 59, "tan", 1);
    return parts;
  }

  function fruitTree() {
    const parts = [taper(0, 0, 0, 25, 2.3, 1.1, 1, "wood")];
    for (let index = 0; index < 8; index++) {
      const angle = index * Math.PI * 2 / 8 + .22, x = Math.cos(angle), y = Math.sin(angle);
      parts.push(rod(0, 0, 19, x * 9, y * 8, 28 + index % 4, 1.25, "wood"));
      parts.push(oval(x * 9, y * 8, 29 + index % 4, 8.2, 7.3, 5.6, index % 3 ? "moss" : "lime"));
    }
    return parts;
  }

  function orchardHouse() {
    const parts = [box(0,0,11,27,18,11,"tan",2),box(0,0,23,28,19,1.5,"iv"),
      box(0,0,25,26,17,1.5,"tea"),box(-12,-7,29,10,7,4,"tan"),
      box(-12,-7,34,11,8,1,"iv"),box(1,18,8,4,1.5,8,"wood")];
    for (const x of [-19,-10,12,20])
      parts.push(box(x,18,13,3.2,1.5,5,"iv"),box(x,19,12,2,1.6,3.5,"deep"));
    for (const side of [-1,1]) for (const y of [-10,2,11])
      parts.push(box(side*27,y,13,1.5,2.6,4,"iv"),box(side*28,y,12,1.5,1.6,3,"deep"));
    return parts;
  }

  function layeredRock() {
    return [
      oval(-8, -2, 3, 13, 9, 3, "clay"), oval(5, 3, 4.8, 14, 10, 4.8, "tea"),
      oval(1, -1, 8, 18, 12, 5, "tan"), oval(0, 1, 11, 15, 10, 3, "tea"),
      oval(7, -4, 13.5, 7, 6, 3.6, "tea"),
    ];
  }

  function terraceWall() {
    return [
      box(0, 0, 2.4, 31, 3.2, 2.4, "tea", 1), box(0, 0, 5.3, 30, 2.7, 1.05, "tan", .65),
      box(-18, 0, 7.1, 6, 2.8, 1.25, "iv", .5), box(16, 0, 7, 8, 2.8, 1.15, "clay", .5),
    ];
  }

  const palaceU = 35, palaceV = 155, pillarHeight = 58;
  // 岩柱と外柵は宮殿を支える部分。敵拠点の単体表示でも地上までつなげる。
  function rockPillar() {
    const parts = [];
    for (const [z,h,dx,r,top,color] of [
      [0,6,-1,34,32,"wood"],[5,6,-1,32,29,"tea"],[10,3,0,29,30,"tan"],
      [12,8,1,30,28,"wood"],[19,4,2,29,28,"tea"],[22,6,1,27,30,"wood"],
      [27,3,1,31,32,"tan"],[29,4,1,31,32,"tea"],[32,6,0,33,34,"wood"],
    ]) {
      parts.push(taper(dx,0,z,h,r,top,.76,color));
      parts.push(taper(dx-13,6,z,h,r*.52,top*.52,.91,color));
    }
    parts.push(box(0,0,37,33,15,1,"tan",5));
    return parts;
  }

  function courtyardWall() {
    return [box(0,0,7,31,3,7,"tea"),box(0,0,14,31,4,1.2,"tan"),
      ...[-24,0,24].map(x=>box(x,0,8,2.5,4,8,"tan"))];
  }

  // 外柵の南側は大判石、北西は岩柱、北東は果樹園の段差として別の起伏にする。
  function darAlHajarTerrain() {
    const colors = {
      paving: "#d2bfa4", pale: "#dccbb0", joint: "#bfae96", path: "#d0b18a", dust: "#c4a977",
      earth: "#ad905f", orchard: "#84915f", garden: "#9da574", terrace: "#897350",
      rock: "#af896c", strata: "#996b56", chalk: "#d5b48d", shadow: "#835e51", wall: "#805b46",
      gravel: "#b58e63", road: "#ddc39d", dry: "#d2ae7e",
    };
    const walkableMaterials = new Set(["paving","pale","joint","path","dust","earth","gravel","road","dry"]);
    const {noise, hash} = createFieldTerrainGrid();
    const repeat = (value, period) => Math.abs(value - period * Math.round(value / period));

    function sample(u, v) {
      const fine = noise(u / 28, v / 25), broad = noise(u / 153, v / 119);
      const grain = hash(Math.floor(u / 8), Math.floor(v / 8));
      const forecourt = Math.hypot((u-110)*.65,(v-12)*.84) + 10*Math.sin(v/57);
      const axis = 26*Math.sin(u/89)+9*Math.cos(u/41);
      const fork = Math.max(0,u-395);
      const westRoad = Math.abs(v - axis - .55*fork);
      const eastRoad = Math.abs(v - axis + .49*fork);
      const road = Math.min(westRoad,eastRoad);
      if (forecourt < 261) {
        const row = Math.floor((v+u*.125)/40);
        const seam = repeat(u-v*.125+row*34,68) < 1.8 || repeat(v+u*.125,40) < 1.8;
        const tile = hash(Math.floor((u-v*.125+row*34)/68),row);
        return {z:0,material:seam ? "joint" : tile>.56 ? "pale" : "paving"};
      }
      if (road<55+fine*28 && u>170) return {z:0,material:road<48 ? "road" : "path"};
      if (u<54 && Math.abs(v)<300) return {z:0,material:grain<.1?"gravel":"earth"};
      const orchard = -v - 228 + 20*Math.sin(u/103);
      if (orchard>0 && u>-360 && u<1430) {
        const terraceLevel = Math.min(6,Math.floor(orchard/76));
        const z = -4*terraceLevel;
        const band = repeat(orchard,76);
        return {z, material: band<7 ? "terrace" : fine+broad*.45>.84 ? "garden" : "orchard"};
      }
      const west = v - 304 + 20 * Math.sin(u / 121) - 9 * Math.cos(v / 38);
      const rim = Math.max(west, -u - 8, u - 1004, -v - 576);
      if (rim > 0) {
        const rise = smooth(0, 248, rim) * (18 + 43 * broad + 13 * fine);
        const z = 4 * Math.floor(rise / 4);
        const band = Math.floor((z + u * .17 + v * .21) / 10) % 5;
        return {z, material: z < 8 ? "gravel" : band === 0 ? "shadow" : band === 1 ? "strata" : band === 2 ? "rock" : band === 3 ? "chalk" : "earth"};
      }
      if (grain < .035) return {z: 0, material: "gravel"};
      return {z: 0, material: fine > .7 ? "dry" : broad > .54 ? "earth" : "dust"};
    }

    const shades = [.78, .88, .95, 1, 1.07, 1.15, 1.23];
    return {
      base: "land", color: colors.paving, floorColor: colors.paving, colors, walkableMaterials, sample, features: [],
      isWater() { return false; },
      build(renderer, camera) {
        const grid = createFieldTerrainGrid(412, 3.5);
        const {cell, half, width, area} = grid, origin = 16;
        const palette = {}, values = {}, names = [];
        for (const [name, hex] of Object.entries(colors)) {
          const rgb = Number.parseInt(hex.slice(1), 16), channels = [rgb >> 16, rgb >> 8 & 255, rgb & 255];
          values[name] = shades.map(shade => channels.reduce((out, channel) =>
            (out << 8) | Math.min(255, Math.round(channel * shade)), 0));
          const first = palette[name] = grid.ramp(...values[name]);
          values[name].forEach((_, index) => { names[first + index] = name; });
        }
        const heights = new Uint8Array(area), tops = new Uint8Array(area), sides = new Uint8Array(area);
        let highest = origin;
        for (let row = 0; row < width; row++) for (let column = 0; column < width; column++) {
          const index = row * width + column, u = 500 + (row - half) * cell, v = (half - column) * cell;
          const {z, material} = sample(u, v);
          heights[index] = origin + Math.round(z / cell);
          highest = Math.max(highest, heights[index]);
          tops[index] = palette[material];
          tops[index] += 3;
          const paved = ["paving", "pale", "joint", "path", "dust", "road", "dry", "gravel", "terrace"].includes(material);
          sides[index] = palette[paved ? "wall" : material] + 2;
        }
        
        const surface = {...renderer, drawStack(canvas, volume, angle, options) {
          return renderer.drawStack(canvas, volume, angle, {...options, surface: true});
        }};
        const sideBands = ["shadow", "strata", "rock", "chalk", "rock", "strata"];
        const baked = bakeFieldTerrain(surface, camera, grid, origin, heights, tops, highest,
          (row, column, index, layer) => {
            const name = names[tops[index]];
            if (["rock", "strata", "chalk", "shadow"].includes(name) && layer < heights[index] - 1)
              return palette[sideBands[(layer + Math.floor(row / 9) + Math.floor(column / 13)) % sideBands.length]] + 2;
            return sides[index];
          });
        baked.materialAt = (u, v) => {
          const row = Math.round((u - 500) / cell) + half, column = half - Math.round(v / cell);
          return row >= 0 && row < width && column >= 0 && column < width ? names[tops[row * width + column]] : null;
        };
        return baked;
      },
    };
  }

  const terrain = darAlHajarTerrain(), fort = outerGate();
  registerRegionalField({
    country: "asia", id: 16, key: "yemen", place: "イエメン",
    name: "ワディ・ダハール、ダール・アル＝ハジャルの南門と岩柱",
    site: "サナア北西のワディ・ダハール、ダール・アル＝ハジャルの南側外柵門、前庭、果樹園と岩柱",
    landmark: "外柵門左の低い守衛棟、右の大樹、横縞の岩柱に載る七層の宮殿と白い窓縁",
    description: "ダール・アル＝ハジャルの南側外柵門から、大判の石敷きの前庭へ出る。門の左には白い窓縁と幾何学模様を残す低い守衛棟、右には石壁越しの大樹を置いた。西の岩柱に七層の宮殿が立ち、東の段々畑に沿う道が南の二股道へつながる。門から岩柱までの距離を縮め、石敷きの前庭を広げた。",
    sources: [
      ["UNESCO 世界遺産暫定一覧｜ダール・アル＝ハジャル、岩柱、七層の宮殿、谷の植生", "https://whc.unesco.org/en/tentativelists/6872"],
      ["Yemen Tourism｜ワディ・ダハールとダール・アル＝ハジャルの観光案内", "https://www.yementourism.com/explore-yemen/historical-tourism/117-wadidhahr"],
      ["UNESCO｜サナア周辺の文化景観調査資料、谷と岩上の宮殿", "https://whc.unesco.org/document/101853#page=10"],
      ["MIT DOME｜南門脇の守衛棟、白いアーチ模様と大樹", "https://dome.mit.edu/handle/1721.3/73843"],
      ["MIT DOME｜東側の川床から見た岩柱と宮殿", "https://dome.mit.edu/handle/1721.3/73822"],
      ["Esri World Imagery｜南の前庭、西の岩盤、北の果樹園と分岐する道路", "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/17/59844/81601"],
    ],
    terrain, fort, fortScale,
    build(art, {renderer, model, stamp, sceneryFrame}) {
      const ground = terrain.build(renderer, art.camera);
      const scene = createFieldScenery(ground, sceneryFrame, terrain.color, art.camera.pitch);
      model("dar-hajar-gate", fort);
      model("dar-hajar-palace", rockPalace());
      model("dar-hajar-pillar", rockPillar());
      model("dar-hajar-fruit-tree", fruitTree());
      model("dar-hajar-layered-rock", layeredRock());
      model("dar-hajar-terrace-wall", terraceWall());
      model("dar-hajar-wall", courtyardWall());
      model("dar-hajar-house", orchardHouse());

      const place = (name, u, v, size = 1, angle = heading, stretch = 1) =>
        scene.place(name, u, v, size, angle, undefined, stretch);
      let seed = 16016;
      const random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
      const plant = (u,v,size) => place("dar-hajar-fruit-tree",u,v,size,heading+random()*360);
      const stone = (u,v,size) => place("dar-hajar-layered-rock",u,v,size,heading+random()*360);

      // 門から東の庭へ続く塀と低い付属棟。
      place("dar-hajar-wall",26,-79,1.23,heading);
      place("dar-hajar-house",5,-148,1.28,heading);
      place("dar-hajar-house",-11,-211,.94,heading);
      for (const [u,v] of [[-59,-146],[-45,-89],[14,-259],[-30,-241],[43,-225]]) plant(u,v,1.1);

      // 等高線に沿う果樹列と擁壁。分岐道と石敷きの手前で区切る。
      const grove = (u,row) => -228 - row*76 + 20*Math.sin(u/103);
      const garden = (u,v) => ["orchard","garden","terrace"].includes(terrain.sample(u,v).material);
      for (let row=0;row<7;row++) {
        for (let u=-220;u<1430;u+=37+random()*22) {
          const v = grove(u,row)-37+random()*16;
          if (garden(u,v) && random()>.13) plant(u,v,.78+random()*.72);
        }
        for (let u=-186;u<1360;u+=58) {
          const start = grove(u,row)-6, end = grove(u+58,row)-6;
          if (!garden(u,start) || !garden(u+58,end)) continue;
          place("dar-hajar-terrace-wall",u+29,(start+end)/2,1,heading+90+Math.atan2(end-start,58)*180/Math.PI,
            (Math.hypot(58,end-start)+3)/62);
        }
      }
      for (let i=0;i<235;i++) {
        const u = -240+random()*1710, v = 308+random()*470;
        const material = terrain.sample(u,v).material;
        if (["road","path","paving","pale","joint"].includes(material)) continue;
        if (i%4===0 && v>356) plant(u,v,.85+random()*.78);
        else if (Math.sin(u/55)+Math.cos(v/52)>-.53) stone(u,v,.52+random()*.84);
      }
      // 西側の露頭と前庭を隔てる樹林、北の果樹園。
      for (let i=0;i<195;i++) {
        const u = -80-random()*285, v = -252+random()*530;
        if (i%6) plant(u,v,.86+random()*.97); else stone(u,v,1.1);
      }
      for (let i=0;i<88;i++) {
        const u = 1076+random()*342, v = -310+random()*615;
        if (["road","path"].includes(terrain.sample(u,v).material)) continue;
        plant(u,v,.9+random()*.81);
      }
      for (let i=0;i<24;i++) {
        const u = 85+random()*385, v = 334+random()*66;
        plant(u,v,.68+random()*.65);
      }

      return {
        ...scene,
        terrain: ground,
        name: this.name,
        description: this.description,
        drawEnemyFort(ctx, x, y, scale) {
          const offset = palaceU-art.fieldLayout.forts[0];
          const px = x + (-offset*sine-palaceV*cosine)*scale;
          const py = y + (offset*cosine-palaceV*sine)*art.camera.pitch*scale;
          const unit = scale*fortScale;
          stamp(ctx,"dar-hajar-wall",x+(38*sine-80*cosine)*scale,y+(-38*cosine-80*sine)*art.camera.pitch*scale,unit);
          stamp(ctx,"dar-hajar-pillar",px+20*sine*unit,py-20*cosine*art.camera.pitch*unit,scale*pillarHeight/38);
          stamp(ctx,"dar-hajar-palace",px,py-pillarHeight*scale,unit);
          stamp(ctx,"dar-hajar-gate",x,y,unit);
        },
      };
    },
  });
})();
