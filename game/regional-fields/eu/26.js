"use strict";

(() => {

  const rilaHeading = 309;
  const rilaSill = 76;

  function rilaModel(unit, originU, originV) {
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
    function taper(u, v, baseZ, height, lower, upper, depth, material) {
      add("t", [...point(u, v, baseZ), height / unit, lower / unit, upper / unit, depth], material);
    }
    return {parts, box, oval, taper};
  }

  const monasteryStone = {
    granite: ["#736b60", "#9b9181", "#b3a993"],
    graniteSun: ["#897f6e", "#b2a38c", "#cfc2a6"],
    graniteAsh: ["#635e57", "#827b70", "#a59f90"],
    plaster: ["#b8aa98", "#dfd6c1", "#eee7d6"],
    timber: ["#473528", "#654939", "#84644d"],
    slate: ["#3f4446", "#555b62", "#6a7379"],
    slateLight: ["#505659", "#6c737a", "#81898e"],
    arcadeRed: ["#873f37", "#ad5844", "#c27558"],
    inner: ["#2b2523", "#3f3431", "#56483e"],
    glass: ["#29393e", "#455a61", "#697877"],
  };

  // 石の長さを段ごとに変え、隅では二面の段を合わせる。
  function rubble(box, front, start, end, height, side = false) {
    for (let row = 0; row * 4 + 3 < height; row++) {
      const z = 4 * row + .5;
      for (let i = 0, a = start; a < end - 2; i++) {
        const pick = (row * 17 + i * 13 + i * row) % 11;
        const b = Math.min(end, a + 5 + pick % 7);
        if (pick < 7) {
          const color = pick < 3 ? "graniteSun" : "graniteAsh";
          if (side) box(a, b - 1, front - 1.8, front + .6, z, z + 2.6, color);
          else box(front - 1.8, front + .6, a, b - 1, z, z + 2.6, color);
        }
        a = b;
      }
    }
  }

  function slateRoof(box, u0, u1, v0, v1, z, across = false) {
    const slab = across ? (a,b,c,d,...rest) => box(c,d,a,b,...rest) : box;
    const levels = Math.round((u1 - u0) / 10);
    slab(u0, u1, v0, v1, z - 2, z + .6, "inner");
    for (let i = 0; i < levels; i++) {
      const a = u0 + i * 5, b = u1 - i * 5, h = z + i * 1.8;
      const c = v0 + i * 4, d = v1 - i * 4;
      slab(a,b,c,d,h,h+2,"slate");
      for (let p = c + i % 2 * 7; p < d - 5; p += 21) {
        slab(b-5,b,p,Math.min(d,p+9),h,h+2,"slateLight");
      }
      slab(a + 4, a + 10, d - 4, d, h, h + 2, "slateLight");
    }
    const mid = (u0+u1)/2;
    slab(mid-2,mid+2,v0+4*levels-3,v1-4*levels+3,z+levels*1.8-1,z+levels*1.8+2,"slateLight");
  }

  function rilaMonastery() {
    const u = -8, v = 0, unit = 1.7;
    const {parts, box, oval} = rilaModel(unit, u, v);
    const colors = monasteryStone;

    // 中庭に面した二段の回廊。赤煉瓦の縁の内側にアーチの影を落とす。
    box(-118, -48, -162, 42, 0, 56, "plaster");
    for (const z of [2, 20, 38]) {
      box(-54,-46,-162,42,z-1,z+2,"timber");
      for (let bay = -151; bay < 42; bay += 20) {
        oval(-48,bay,z+9,3,9.7,8,"arcadeRed");
        oval(-47,bay,z+9,3.2,6.5,5.4,"inner");
        box(-50,-44,bay-6.5,bay+6.5,z+1,z+9,"inner");
        box(-47,-43,bay-7,bay+7,z+2,z+4,"timber");
        for (const p of [-5,0,5]) box(-46,-43,bay+p-1,bay+p+1,z,z+4,"timber");
        box(-51,-44,bay-11,bay-8,z+1,z+10,"plaster");
      }
    }
    slateRoof(box,-122,-42,-166,46,56);

    // 石塔の角柱・狭間・張り出した上層。
    box(-90,-48,52,92,0,72,"granite");
    rubble(box,-48,52,92,72);
    rubble(box,92,-90,-48,72,true);
    for (const x of [-90,-69,-49]) box(x-2,x+2,90,94,1,64,"graniteSun");
    for (const y of [53,71,91]) box(-50,-46,y-2,y+2,1,64,"graniteSun");
    for (const z of [22,39,55]) {
      box(-50,-46,79,82,z,z+7,"inner");
      box(-63,-59,91,94,z,z+7,"inner");
    }
    for (const z of [62,68]) box(-92,-46,50,94,z,z+2,"arcadeRed");
    for (let i = 0; i < 4; i++) {
      box(-93,-45,51+i*11,57+i*11,69,75,"graniteSun");
      box(-90+i*11,-84+i*11,50,95,69,75,"graniteSun");
    }
    slateRoof(box,-92,-46,50,94,75);

    // 外壁は岩の基壇、木の持ち送り、白壁の張り出し窓の順に積む。
    function gallery(a,b,front,base,top) {
      box(12,front,a,b,base,top,"plaster");
      box(11,front+1,a,b,base-3,base+1,"timber");
      for (let y=a+8; y<b-4; y+=15) {
        box(front-4,front,y-1.2,y+1.2,base-7,base,"timber");
        box(front-2,front+.7,y-4.8,y+4.8,base+3,top-2,"timber");
        box(front-.8,front+1,y-2.8,y+2.8,base+4,top-3,"glass");
        box(front-2,front+1.4,y-5.4,y+5.4,base+2,base+3.6,"timber");
      }
      slateRoof(box,8,front+3,a-2,b+2,top);
    }
    for (const [a,b] of [[-194,-58],[58,194]]) {
      box(12,72,a,b,0,28,"granite");
      rubble(box,72,a,b,27);
      box(12,73,a,b,0,3,"graniteAsh");
      for (let y=a+16; y<b; y+=31) box(70,73,y-1.7,y+1.7,14,21,"inner");
      gallery(a,b,74,30,46);
      for (const y of [a+33,b-39]) {
        box(30,38,y-4,y+4,51,64,"granite");
        box(29,39,y-5,y+5,63,66,"timber");
      }
    }
    rubble(box,194,12,72,27,true);
    for (const x of [22,38,54,68]) {
      box(x-4,x+4,192,195,33,43,"timber");
      box(x-2,x+2,194,196,34,41,"glass");
    }
    box(-45,20,-58,58,0,26,"inner");
    for (const [a,b] of [[-58,-21],[21,58]]) {
      box(16,76,a,b,0,26,"granite");
      rubble(box,76,a,b,26);
      for (let z=0;z<18;z+=4) {
        const post=a<0?-23:23;
        box(71,76,post-3,post+3,z,z+4,z%8?"arcadeRed":"plaster");
      }
    }
    gallery(-60,60,77,29,50);
    // 門の赤白の輪石。中央の敷居は開けておく。
    for (let i=0;i<=16;i++) {
      const t=i*Math.PI/16, y=22*Math.cos(t), z=17+11*Math.sin(t);
      box(70,76,y-2.3,y+2.3,z-2.6,z+2.6,i%2?"arcadeRed":"plaster");
    }
    box(75,78,-5,5,32,47,"arcadeRed");
    box(76,79,-2,2,34,45,"graniteSun");
    return {parts, colors, unit, u, v, sill: rilaSill, bounds: {radius: 170, height: 68}};
  }
  function rilaTerrain() {
    const cell = 2;
    const yaw = rilaHeading * Math.PI / 180;
    const sin = Math.sin(yaw), cos = Math.cos(yaw);
    const riverLevel = -8;
    const shoreDatum = 0;
    const {hash, noise, clamp} = createFieldTerrainGrid();
    const channel = [[-1260, -339, 45], [-75, -326, 43], [132, -292, 39], [270, -314, 44],
      [379, -349, 39], [505, -325, 46], [623, -304, 41], [753, -325, 48], [900, -350, 39],
      [1057, -315, 48], [1240, -328, 43], [1810, -362, 45]];
    const bridge = [[493, -266], [534, -383]];
    const gateYard = [[-191, -81], [-134, -158], [-58, -175], [45, -193], [84, -127],
      [75, -56], [78, 57], [53, 119], [-21, 151], [-119, 148], [-188, 101]];
    const fan = [[68, -39], [107, -77], [155, -105], [211, -113], [259, -92], [283, -58],
      [306, -30], [333, -10], [354, 5], [354, 43], [327, 52], [301, 61], [276, 77],
      [253, 96], [212, 111], [153, 102], [102, 71], [68, 34]];

    const colors = {
      gorgeSoil: "#626849",
      meadow: "#8a8964",
      gardenGrass: "#798255",
      gardenLight: "#929467",
      gardenEarth: "#8e805e",
      meadowDry: "#a39a70",
      meadowTall: "#758456",
      terraceStone: "#a79d84",
      terraceFace: "#8f826c",
      terraceScree: "#b4aa91",
      pineRidge: "#4c6349",
      pineLight: "#607650",
      forestFloor: "#52644a",
      rockFace: "#85816d",
      bankStone: "#a29b82",
      bankGravel: "#afa88e",
      bankPebble: "#c8bfa8",
      riverWater: "#437d87",
      riverShallows: "#689296",
      riverFoam: "#82aab0",
      forecourt: "#d2c8b3",
      apronStone: "#dfd4be",
      apronJoint: "#c2b7a0",
      roadStone: "#b3a88d",
      roadPebble: "#c6baa1",
      wornTrack: "#a0987c",
      yardStone: "#aaa087",
      vestibule: "#685f4f",
    };
    const walkableMaterials = new Set(["forecourt", "apronStone", "apronJoint", "roadStone", "roadPebble",
      "meadow", "gardenGrass", "gardenEarth", "wornTrack", "yardStone", "vestibule"]);
    const waterMaterials = new Set(["riverWater", "riverShallows", "riverFoam"]);
    const inCorridor = (u, v) => u >= 54 && u <= 951 && Math.abs(v) <= 191;

    function riverAt(u) {
      let i = 1;
      while (i < channel.length - 1 && u > channel[i][0]) i++;
      const [start, center, width] = channel[i - 1], [end, nextCenter, nextWidth] = channel[i];
      const t = clamp((u - start) / (end - start), 0, 1);
      const smooth = t * t * (3 - 2 * t);
      return {center: center + (nextCenter - center) * smooth, width: width + (nextWidth - width) * smooth};
    }

    const area = (points, edge) => ({shape: "area", points, edge});
    const line = (points, width, edge) => ({shape: "line", points, width, edge});
    const region = feature => {
      const near = indexTerrainFeatures([feature]);
      return (u, v) => near(u, v)[0]?.weight(u, v) ?? 0;
    };
    const onFan = region(area(fan, 9)), onGateYard = region(area(gateYard, 26));
    const onTrack = region(line([[211, 9], [327, 24], [476, 17], [608, -23], [765, -35],
      [902, 2], [1007, 39], [1091, 16], [1204, 47], [1430, 70]], 23, 8));
    const onBranch = region(line([[397, 21], [449, -23], [453, -96], [459, -160], [470, -217], bridge[0]], 12, 5));
    const onFarTrail = region(line([bridge[1], [556, -409], [626, -420], [684, -436], [748, -485], [770, -549]], 12, 5));
    const landings = indexTerrainFeatures([
      line([[480, -242], bridge[0]], 15, 7),
      line([bridge[1], [544, -400]], 15, 7),
    ]);
    const onPilgrimYard = region(area([[139, 253], [277, 247], [306, 265], [303, 304], [136, 305]], 8));
    const onPilgrimTrack = region(line([[234, 285], [248, 308], [273, 330], [307, 344], [353, 356]], 9, 6));
    const onGarden = indexTerrainFeatures([
      area([[98, 266], [139, 261], [135, 305], [181, 341], [155, 386], [76, 341]], 12),
      area([[300, 263], [355, 263], [386, 293], [410, 312], [366, 360], [337, 329]], 14),
      area([[487, 253], [566, 247], [599, 287], [671, 298], [636, 353], [518, 325]], 15),
      area([[729, 277], [798, 256], [885, 269], [935, 301], [881, 353], [790, 334]], 13),
    ]);
    const valleyShelves = indexTerrainFeatures([
      {...area([[135, 462], [191, 423], [251, 430], [302, 442], [350, 474], [337, 502],
        [276, 495], [223, 513], [161, 505]], 22), lift: 5},
      {...area([[422, 505], [460, 480], [494, 446], [559, 438], [619, 458], [650, 483],
        [630, 509], [573, 508], [532, 533], [468, 542]], 24), lift: 7},
      {...area([[684, 472], [713, 441], [770, 414], [830, 430], [881, 452], [936, 471],
        [911, 503], [851, 509], [801, 487], [754, 483], [722, 494]], 21), lift: 8},
      {...area([[770, 554], [808, 532], [856, 536], [906, 524], [963, 544], [999, 575],
        [970, 599], [916, 597], [852, 613], [794, 598]], 26), lift: 5},
    ]);
    const screeSeams = indexTerrainFeatures([
      line([[151, 490], [190, 480], [224, 474], [263, 483], [298, 475]], 12, 9),
      line([[429, 512], [475, 503], [521, 470], [563, 485], [607, 475]], 12, 9),
      line([[705, 460], [754, 449], [783, 459], [832, 467], [879, 489]], 14, 10),
      line([[793, 581], [827, 563], [881, 554], [911, 562], [952, 558]], 13, 10),
    ]);
    const meadowPatches = indexTerrainFeatures([
      area([[66, 544], [145, 524], [204, 535], [270, 587], [225, 633], [110, 630]], 25),
      area([[333, 421], [426, 424], [474, 458], [442, 490], [355, 506], [319, 459]], 19),
      area([[453, 557], [504, 535], [589, 552], [659, 584], [628, 631], [541, 650], [472, 601]], 30),
      area([[623, 461], [691, 430], [746, 445], [727, 503], [674, 549], [617, 522]], 21),
      area([[897, 418], [965, 408], [1008, 432], [997, 486], [960, 520], [918, 493]], 17),
    ]);
    const nearBank = u => {
      const {center, width} = riverAt(u);
      return center + width + 27;
    };

    const mod = (n, period) => ((n % period) + period) % period;
    function cobbles(u, v, courtyard) {
      const row = Math.floor(v / 9), along = u + (row % 2 ? 5 : 0);
      const tone = hash(Math.floor(along / 11), row);
      if (!courtyard) return tone > .74 ? "roadPebble" : tone < .17 ? "wornTrack" : "roadStone";
      const arc = Math.hypot(u - rilaSill, v * .87);
      return mod(arc, 32) < 2.6 || tone < .17 ? "apronJoint" : tone > .7 ? "apronStone" : "forecourt";
    }

    function valleyFloor(u, v, texture) {
      if (u >= -26 && u < rilaSill && Math.abs(v) <= 22) return {z: 0, material: "vestibule"};
      if (onFan(u, v) > 0) {
        const transition = clamp((u - 255) / 84, 0, 1);
        const lightPaving = hash(Math.floor(u / 9), Math.floor(v / 8)) >= transition;
        return {z: 0, material: cobbles(u, v, lightPaving)};
      }
      const yard = onGateYard(u, v);
      if (yard > .24) {
        return {z: 0, material: yard < .68 && texture > .48 ? "meadow" : "yardStone"};
      }
      const road = Math.max(onTrack(u, v), onBranch(u, v));
      if (road > 0) return {z: 0, material: road > .4 ? cobbles(u, v, false) : "wornTrack"};
      if (u > 1034 && u < 1115 && Math.abs(v) < 33) return {z: 0, material: "roadStone"};
      return {z: 0, material: texture > .59 ? "gardenGrass" : texture < .29 ? "gardenEarth" : "meadow"};
    }

    function valleyTerrace(u, v, z, turf) {
      const shelf = valleyShelves(u, v).find(ledge => ledge.weight(u, v) > 0);
      const seam = screeSeams(u, v).find(ledge => ledge.weight(u, v) > 0);
      const coarse = noise(u / 31, v / 29);
      if (shelf) {
        const inset = shelf.weight(u, v);
        const step = Math.min(shelf.lift, inset * (shelf.lift + 2));
        if (seam || (inset < .48 && coarse > .37)) {
          return {z: z + step, material: seam && coarse > .51 ? "terraceScree" : "terraceFace"};
        }
        const surface = coarse < .38 ? "terraceStone" : turf > .48 ? "meadowTall" : "meadowDry";
        return {z: z + step, material: surface};
      }
      const patch = meadowPatches(u, v).find(spot => spot.weight(u, v) > 0);
      if (patch && patch.weight(u, v) + coarse * .45 > .58) {
        return {z, material: turf > .37 ? "meadowTall" : "meadowDry"};
      }
      return {z, material: turf > .64 ? "gardenGrass" : "meadow"};
    }

    function sample(u, v, river = riverAt(u)) {
      const texture = noise(u / 89, v / 76);
      if (inCorridor(u, v)) return valleyFloor(u, v, texture);
      const cross = v - river.center, bank = Math.abs(cross) - river.width;
      if (bank <= 0) {
        const current = noise(u / 38, cross / 13);
        return {z: riverLevel, material: bank > -6.5 ? "riverShallows" : current > .78 ? "riverFoam" : "riverWater"};
      }
      if (landings(u, v).some(landing => landing.weight(u, v) > 0)) {
        return {z: 0, material: cobbles(u, v, false)};
      }
      const pebble = hash(Math.floor(u * .31), Math.floor(v * .31));
      const shelf = 14 + 6 * noise(u / 76, cross < 0 ? 6 : 12);
      if (bank < shelf) {
        if (bank > 6 && onBranch(u, v) > 0) return {z: 0, material: cobbles(u, v, false)};
        if (bank > 6 && onFarTrail(u, v) > 0) return {z: 0, material: cobbles(u, v, false)};
        return {z: bank < 7 ? -4 : -2, material: pebble > .8 ? "bankPebble" : "bankGravel"};
      }
      if (cross < 0) {
        const grade = clamp((bank - 19) / 57, 0, 1);
        const ridge = clamp((bank - 91) / 155, 0, 1);
        const z = 12 * grade + ridge * (9 + 11 * texture);
        if (onFarTrail(u, v) > 0) return {z, material: cobbles(u, v, false)};
        const exposed = texture < .27 || (bank < 29 && pebble > .66);
        if (bank > 41 && u > 100 && u < 1030 && noise(u / 38, v / 41) + texture * .36 > .76) {
          return {z, material: "forestFloor"};
        }
        return {z, material: exposed ? "rockFace" : texture > .56 ? "pineLight" : "pineRidge"};
      }
      if (bank < 26 && v < -201 && onBranch(u, v) === 0) return {z: 0, material: "bankStone"};
      if (v < 220) return valleyFloor(u, v, texture);
      if (onPilgrimYard(u, v) > 0) return {z: 4, material: "gardenEarth"};
      const rim = 236 + 44 * (noise(u / 155, 17) - .5);
      const rise = v - rim;
      const z = rise < 8 ? 0 : rise < 68 ? 4 : 6 + clamp((rise - 68) / 173, 0, 1) * 5;
      if (onPilgrimTrack(u, v) > 0) return {z, material: "wornTrack"};
      if (rise > 0 && rise < 10) return {z, material: "bankStone"};
      if (onGarden(u, v).some(plot => plot.weight(u, v) > 0)) {
        return {z, material: pebble > .86 ? "gardenEarth" : "gardenLight"};
      }
      const turf = texture * .8 + .2 * noise(u / 21, v / 26);
      if (v >= 392) return valleyTerrace(u, v, z, turf);
      return {z, material: turf > .64 ? "gardenGrass" : "meadow"};
    }

    const shadeSteps = [0.78, 0.86, 0.93, 1.0, 1.07, 1.14, 1.22];
    const terrain = {
      base: "land",
      color: colors.pineRidge,
      floorColor: colors.forecourt,
      colors,
      shadeSteps,
      walkableMaterials,
      shoreDatum,
      riverLevel,
      riverAt,
      nearBank,
      bridge,
      sample,
      isWater(u, v) { return waterMaterials.has(sample(u, v).material); },
      elevation(u, v) { return Math.round(sample(u, v).z / cell) * cell; },
      features: [{
        shape: "area",
        material: "forecourt",
        level: 0,
        points: [[54, -191], [951, -191], [951, 191], [54, 191]]
          .map(([u, v]) => [-(u - 500) * sin - v * cos, (u - 500) * cos - v * sin]),
      }],
      build(renderer, camera) {
        const half = 612, width = 2 * half + 1, area = width * width, origin = 12;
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
          const u = 500 + (row - half) * cell, river = riverAt(u);
          for (let col = 0; col < width; col++) {
            const i = row * width + col, v = (half - col) * cell;
            const {z, material} = sample(u, v, river);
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
          const shade = wet ? 0 : clamp(Math.round((du * .65 - dv * .45) * 2.4), -2, 2);
          const grass = m === "meadow" || m.startsWith("garden") || m.startsWith("pine") || m === "forestFloor";
          const grain = grass ? hash(row, col) + noise(row / 9, col / 11) * .6 : 0;
          tops[i] += 3 + shade + (grass ? (grain < .34 ? -1 : grain > 1.25 ? 1 : 0) : 0);
          const side = m.startsWith("terrace") ? "terraceFace" : m.startsWith("bank") || m === "rockFace" ? "rockFace" : "gorgeSoil";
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

  function rilaAssets(terrain) {
    const colors = {
      ...monasteryStone,
      spruceLeaf: ["#294227", "#3a5937", "#4f724a"],
      firLeaf: ["#263f25", "#385636", "#4b6e48"],
      trunk: ["#3d3026", "#4e3e32", "#655242"],
      bridgeCrown: ["#978b73", "#b3a98e", "#cbbfa5"],
      silverNeedle: ["#344d36", "#47684b", "#65845b"],
      meadowStem: ["#4d5931", "#657339", "#87904f"],
      meadowTip: ["#78814b", "#9ca462", "#b9be7c"],
      shrubLeaf: ["#415534", "#58754a", "#769454"],
      fieldStone: ["#746d5d", "#928a77", "#b0a58c"],
      fieldStoneLight: ["#928a77", "#b1a88f", "#cec2a7"],
    };

    const assets = [];
    const props = [];
    const [[approachU, approachV], [oppositeU, oppositeV]] = terrain.bridge;
    const bridgeDu = oppositeU - approachU, bridgeDv = oppositeV - approachV;
    const halfSpan = Math.hypot(bridgeDu, bridgeDv) / 2;
    const bridgeUnit = 1.5, bridgeBase = terrain.riverLevel - 4;

    // 1. Monastery Garden Retaining Stone Wall
    {
      const m = rilaModel(1.25, 0, 0);
      m.box(-35, 35, -6, 6, 0, 9.5, "granite");
      rubble(m.box, 6, -35, 35, 8, true);
      m.box(-35,35,-6,6,8,10,"graniteSun");
      assets.push({label: "garden-wall", parts: m.parts, colors, lattice: true, bounds: {radius: 36, height: 12}});
    }

    // 2. Pilgrim Lodging Wing Low Timber & Plaster Edge
    {
      const m = rilaModel(1.45, 0, 0);
      m.box(-72,72,-21,21,0,9,"granite");
      rubble(m.box,21,-72,72,9,true);
      m.box(-72,72,-21,21,9,25,"plaster");
      m.box(-72,72,-22,22,8,11,"timber");
      for (let wx=-63; wx<=63; wx+=18) {
        m.box(wx-4.5,wx+4.5,20,22.6,13,22,"timber");
        m.box(wx-2.8,wx+2.8,21,23,14,21,"glass");
        m.box(wx-9,wx-7,20,23,10,24,"timber");
      }
      for (const y of [-12,0,12]) m.box(71,73,y-3,y+3,13,22,"glass");
      m.box(8,23,21,24,0,17,"inner");
      m.box(4,27,21,32,17,20,"slate");
      for(const x of [6,25]) m.box(x-1,x+1,29,31,0,17,"timber");
      slateRoof(m.box,-24,24,-75,75,25,true);
      for(const x of [-53,37]) {
        m.box(x-3,x+3,-3,3,31,41,"graniteSun");
        m.box(x-4,x+4,-4,4,40,43,"timber");
      }
      assets.push({label: "pilgrim-lodging", parts: m.parts, colors, lattice: true, bounds: {radius: 62, height: 33}});
    }

    // 3. Rilska River Stone Parapet Block
    {
      const m = rilaModel(1.3, 0, 0);
      m.box(-42, 42, -5.5, 5.5, 0, 7.5, "granite");
      rubble(m.box,5.5,-42,42,7,true);
      m.box(-42,42,-5.5,5.5,6,8,"graniteSun");
      assets.push({label: "river-parapet", parts: m.parts, colors, lattice: true, bounds: {radius: 40, height: 10}});
    }

    // 4. Stone arch and timber rails over the Rilska.
    {
      const m = rilaModel(bridgeUnit, 0, 0);
      const deckAt = u => -bridgeBase + 8 * Math.max(0, 1 - (u / halfSpan) ** 2);
      const spans = 16, deckEnd = halfSpan + 3;
      for (let i = 0; i < spans; i++) {
        const start = -deckEnd + 2 * deckEnd * i / spans;
        const end = -deckEnd + 2 * deckEnd * (i + 1) / spans;
        const top = deckAt((start + end) / 2);
        m.box(start - .25, end + .25, -13.5, 13.5, 0, top, "granite");
        m.box(start, end, -14, 14, top - 1, top + .3, "bridgeCrown");
        for (const v of [-12, 12]) {
          m.box(start - .5, end + .5, v - 1.2, v + 1.2, top + 3.3, top + 5.2, "trunk");
          if (i % 2 === 0 || i === spans - 1) {
            m.box(start, start + 2, v - 1.3, v + 1.3, top, top + 5.5, "trunk");
          }
        }
      }
      const archRadius = 39, archSteps = 20;
      for (let i = 0; i < archSteps; i++) {
        const start = -archRadius + 2 * archRadius * i / archSteps;
        const end = -archRadius + 2 * archRadius * (i + 1) / archSteps;
        const rise = 7.1 + 9.5 * Math.sqrt(1 - ((start + end) / (2 * archRadius)) ** 2);
        m.box(start, end, -15, 15, 0, rise, "void");
        m.box(start, end, -14.2, -11.6, rise + .15, rise + 2.3, "bridgeCrown");
        m.box(start, end, 11.6, 14.2, rise + .15, rise + 2.3, "bridgeCrown");
      }
      assets.push({label: "rilska-bridge", parts: m.parts, colors, lattice: true, bounds: {radius: 52, height: 23}});
    }

    // 5. Mountain Valley Conifer (Spruce / Fir)
    {
      const m = rilaModel(1.25, 0, 0);
      m.taper(0, 0, 0, 18, 3.0, 2.0, 1.0, "trunk");
      for (let tier=0;tier<4;tier++) {
        const z=6+tier*7, r=15-tier*2.85;
        m.taper(0,0,z,14,r,1,1,tier%2?"spruceLeaf":"firLeaf");
        for (let k=0;k<6;k++) {
          const a=k*Math.PI/3+tier;
          m.oval(.69*r*Math.cos(a),.69*r*Math.sin(a),z+1,.36*r,.38*r,3.5,k%3?"spruceLeaf":"silverNeedle");
        }
      }
      assets.push({label: "mountain-spruce", parts: m.parts, colors, bounds: {radius: 17, height: 34}});
    }

    // 6. Valley Metochion Stone Chapel behind Ally Fort (u=1078)
    {
      const m = rilaModel(1.2, 0, 0);
      m.box(-19,19,-15,15,0,22,"plaster");
      m.box(-20,20,-16,16,0,5,"granite");
      m.box(17,20,-6,6,0,14,"timber");
      m.oval(19,0,14,2,6,5,"arcadeRed");
      for (const x of [-11,1,12]) m.box(x-2,x+2,14,16,8,17,"glass");
      slateRoof(m.box,-17,17,-21,21,22,true);
      m.taper(-4,0,26,9,8,7.5,1,"plaster");
      m.taper(-4,0,35,6,10,1,1,"slate");
      m.box(-5,-3,-1,1,39,47,"timber");
      m.box(-5,-3,-4,4,43,45,"timber");
      assets.push({label: "valley-chapel", parts: m.parts, colors, lattice: true, bounds: {radius: 22, height: 43}});
    }
    {
      const m = rilaModel(1.25, 0, 0);
      m.taper(0, 0, 0, 31, 2.7, 1.45, 1, "trunk");
      m.taper(-1, .8, 8, 12, 13.7, 8.4, .91, "firLeaf");
      m.taper(1.3, -.8, 15, 13, 11.5, 6.3, .97, "silverNeedle");
      m.taper(-.8, 0, 23, 17, 8.2, 1.1, .9, "silverNeedle");
      assets.push({label: "mountain-fir", parts: m.parts, colors, bounds: {radius: 16, height: 36}});
    }
    {
      const m = rilaModel(1.05, 0, 0);
      m.oval(-2, 1, 1.65, 5.2, 3.4, 1.7, "meadowStem");
      m.oval(2.8, -1.6, 2.3, 5.1, 2.4, 1.7, "meadowTip");
      m.oval(2.5, 2.9, 2.1, 4.8, 2.3, 1.6, "meadowStem");
      m.box(-2, -.7, -.6, .7, 1.7, 4.6, "meadowTip");
      assets.push({label: "terrace-grass", parts: m.parts, colors, surface: true, bounds: {radius: 10, height: 8}});
    }
    {
      const m = rilaModel(1.15, 0, 0);
      m.oval(-3.5, .5, 2.3, 5.8, 3.8, 2.4, "fieldStone");
      m.oval(3.8, -1.5, 1.4, 4.8, 3.3, 1.7, "fieldStoneLight");
      m.oval(5.5, 3.1, 1.5, 3.6, 2.1, 1.6, "fieldStone");
      m.oval(-4.2, -.2, 3.8, 3.6, 2.5, 1.3, "fieldStoneLight");
      assets.push({label: "terrace-gravel", parts: m.parts, colors, surface: true, bounds: {radius: 11, height: 8}});
    }
    {
      const m = rilaModel(1.15, 0, 0);
      m.oval(-3.6, 0, 3, 5.3, 4.7, 3.2, "meadowStem");
      m.oval(2.4, 1.6, 4, 6.2, 4.4, 4, "shrubLeaf");
      m.oval(-1.2, -2.9, 5, 4.5, 3.3, 3.2, "shrubLeaf");
      assets.push({label: "garden-underbrush", parts: m.parts, colors, surface: true, bounds: {radius: 11, height: 10}});
    }

    const along = (du, dv) => rilaHeading + Math.atan2(dv, du) * 180 / Math.PI;
    function place(label, u, v, size, angle = rilaHeading, z = terrain.elevation(u, v)) {
      props.push({label, at: [[u, v, size, angle, null, 1, z]]});
    }
    function walls(label, path, unit, span) {
      for (let i = 1; i < path.length; i++) {
        const [u, v] = path[i - 1], du = path[i][0] - u, dv = path[i][1] - v;
        const size = unit * (Math.hypot(du, dv) + 3) / span;
        place(label, u + du / 2, v + dv / 2, size, along(du, dv));
      }
    }
    for (const garden of [
      [[105, 228], [178, 231], [243, 243]], [[300, 233], [352, 241], [401, 253]],
      [[519, 230], [577, 233], [634, 249]], [[754, 254], [815, 245], [873, 242], [927, 253]],
    ]) walls("garden-wall", garden, 1.25, 70);
    place("pilgrim-lodging", 218, 276, 1.4);
    for (const [u, v, size] of [[296, 328, 1.13], [374, 365, 1.16], [568, 324, 1.11], [704, 371, 1.18], [833, 337, 1.12]]) {
      place("mountain-spruce", u, v, size);
    }

    for (const run of [[102, 160, 217], [326, 373, 414], [575, 625, 672], [772, 817, 859], [912, 962]]) {
      walls("river-parapet", run.map(u => [u, terrain.nearBank(u)]), 1.3, 84);
    }
    place("rilska-bridge", approachU + bridgeDu / 2, approachV + bridgeDv / 2,
      bridgeUnit, along(bridgeDu, bridgeDv), bridgeBase);
    for (const [u, v, size] of [
      [193, -420, 1.24], [266, -452, 1.28], [307, -430, 1.1], [450, -485, 1.32],
      [572, -450, 1.1], [708, -435, 1.27], [845, -478, 1.29], [894, -451, 1.15],
    ]) {
      place("mountain-spruce", u, v, size);
    }

    place("valley-chapel", 1078, 0, 1.15);

    function grow(label, stands) {
      for (const [u, v, size, turn = 0] of stands) place(label, u, v, size, rilaHeading + turn);
    }
    // 川の対岸と段丘の裾。林の切れ目を橋と小径に合わせる。
    for (const [u,v,n] of [[65,415,11],[177,388,8],[375,397,9],[477,383,6],[665,405,8],
      [927,372,7],[1021,355,8],[115,-419,8],[321,-474,11],[456,-442,6],
      [607,-475,7],[806,-432,12],[991,-452,12],[1118,-407,8]]) {
      for (let i=0;i<n;i++) {
        const a=i*2.4+u, r=15*Math.sqrt(i);
        const x=u+Math.cos(a)*r*1.4, y=v+Math.sin(a)*r;
        if (!["meadow","gardenGrass","pineLight","pineRidge","forestFloor","rockFace"].includes(terrain.sample(x,y).material)) continue;
        const h=.79+.48*(.5+.5*Math.sin(i*5+u));
        place(i%3?"mountain-spruce":"mountain-fir",x,y,h,rilaHeading+i*24);
        place("garden-underbrush",x+8,y+9,h*1.4);
      }
    }
    for (const [u,v] of [[321,286],[537,275],[591,297],[805,281],[850,298]]) {
      for (let row=0;row<3;row++) for(let col=0;col<5;col++) {
        const x=u+col*9, y=v+row*11+col*2;
        place(row===1?"terrace-grass":"garden-underbrush",x,y,.8+(col+row)%3*.1);
      }
    }
    // Taller trees behind the riverside forest and young growth on two valley shelves.
    grow("mountain-spruce", [
      [135, -505, .72], [255, -548, .92], [371, -522, .68], [479, -528, 1.04], [512, -503, .89],
      [610, -535, .79], [655, -501, 1.02], [690, -590, .69], [905, -546, .87], [928, -510, .71],
      [532, 457, .71], [571, 470, .77], [825, 441, .64], [901, 457, .62],
    ]);
    grow("mountain-fir", [
      [170, -534, .77], [329, -560, .94], [398, -501, .91], [523, -556, 1.05], [580, -507, .98],
      [633, -563, 1.11], [670, -548, .83], [718, -572, 1.02], [814, -570, .88], [859, -534, 1.06],
      [892, -491, .72], [944, -558, .84], [553, 470, .84], [578, 488, .61],
      [852, 443, .89], [876, 454, .81], [896, 435, .69],
    ]);
    grow("terrace-grass", [
      [114, 541, .81, 40], [141, 557, .95, -15], [164, 471, .89, 60], [185, 491, .91], [208, 459, 1.17, 65],
      [231, 445, .9, -7], [252, 469, 1.08, 90], [279, 492, .91], [300, 451, 1.04, -15], [310, 475, .87],
      [182, 586, 1, 27], [222, 565, .8], [244, 593, 1.05, 52], [350, 446, .91], [375, 464, 1.18, 70],
      [401, 435, .88, 20], [424, 481, .98], [463, 508, 1.07], [478, 479, .88, 43], [504, 492, 1.08, 32],
      [522, 521, .96], [550, 502, .98, 95], [590, 487, .9], [608, 463, 1.12, 115], [626, 479, 1.06],
      [500, 572, .86], [546, 559, 1.02, 75], [577, 589, .94], [618, 566, 1.16, 71],
      [648, 505, 1.08, 9], [673, 484, .92], [702, 444, .84, 57], [719, 481, 1.14, 4], [735, 463, 1.02],
      [758, 428, 1.15, 15], [771, 476, .85], [799, 445, 1.12, 80], [823, 473, 1.05], [851, 483, 1.03, 15],
      [876, 475, 1.08], [903, 466, .97, 9], [918, 436, 1.02], [941, 461, 1.18, 55], [962, 441, .85], [988, 432, 1.03],
      [803, 561, .95], [838, 549, 1.12, 21], [853, 589, .88], [883, 539, .91, 64], [913, 566, 1.13], [943, 550, 1.08],
    ]);
    grow("terrace-gravel", [
      [142, 475, 1.13], [174, 490, .85, 25], [191, 479, 1.2, 10], [218, 474, .86], [239, 487, 1.23, 45],
      [270, 483, 1.12], [290, 473, .85, -33], [327, 495, .97], [352, 518, .87],
      [425, 518, .87, 12], [447, 504, 1.19], [466, 514, .97, 35], [493, 489, 1.26, 30],
      [521, 475, 1.29], [542, 481, .91, 42], [570, 489, 1.26], [598, 474, 1.14, 70], [639, 504, .91],
      [687, 471, .88], [716, 457, 1.19, 21], [748, 453, 1.28], [775, 457, .88, 52], [802, 468, 1.21, -6],
      [827, 471, 1.22, 31], [859, 483, 1.29, 57], [881, 493, .87], [911, 475, .98],
      [800, 583, .88], [826, 569, 1.24, 37], [862, 556, 1.16], [884, 557, 1.21, 67], [924, 561, .88],
    ]);
    grow("garden-underbrush", [
      [106, 293, .75], [113, 315, .89, 10], [129, 333, .71],
      [329, 281, .82], [355, 289, .69, 43], [379, 312, .82],
      [514, 274, .72], [539, 289, .88], [580, 299, .82, -11], [620, 316, .78],
      [765, 282, .84], [799, 281, .74], [843, 294, .91], [876, 311, .64], [898, 301, .83],
      [174, 449, .89], [240, 496, .81, -60], [457, 542, .86], [551, 452, 1.0, 19],
      [560, 478, .79], [587, 501, .87], [632, 493, .72], [738, 426, .9],
      [824, 457, .93], [859, 440, .85], [903, 450, .96], [922, 477, .83], [981, 453, .77],
    ]);

    return {assets, props};
  }

  function rilaFrames(renderer, fallback, assets) {
    const slots = ["iv", "ash", "ink", "red", "sun", "apr", "tea", "pink", "sea", "sky", "ice", "lil", "plum",
      "moss", "lime", "wood", "clay", "slate", "deep", "steel", "foam", "gold", "gum", "berry", "tan"];
    const palettes = new Map();
    function paint(parts, colors) {
      if (!colors) return {parts};
      if (!palettes.has(colors)) {
        const entries = Object.entries(colors);
        if (entries.length > slots.length) throw new RangeError("リラの僧院の色数が上限を超えました");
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

  function rilaFortStamp(renderer, camera, fort, paint) {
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

  function rilaWaterMotion(ground, camera, terrain) {
    const yaw = camera.heading * Math.PI / 180, sin = Math.sin(yaw), cos = Math.cos(yaw);
    const {pitch} = camera;
    const frac = x => x - Math.floor(x);
    const bridgeCenter = (terrain.bridge[0][0] + terrain.bridge[1][0]) / 2;
    return (ctx, view, seconds) => {
      if (seconds === null) return;
      const mask = ground.waterMask(view);
      const {width, height, scale, middle} = view;
      ctx.save();
      ctx.fillStyle = "#c3e0dd";
      for (let i = 0; i < 79; i++) {
        const start = -55 + 1180 * frac(i * .618 + seconds * .051);
        const across = 1.64 * frac(i * .371) - .82, count = 4 + i % 3;
        for (let k = 0; k < count; k++) {
          const u = start + k * 1.85;
          // The bridge shades the river through the crossing.
          if (Math.abs(u - bridgeCenter) < 55) continue;
          const river = terrain.riverAt(u), v = river.center + river.width * across;
          const x = Math.round(width / 2 + (-(u - 500) * sin - v * cos) * scale);
          const y = Math.round(middle + (((u - 500) * cos - v * sin) * pitch - terrain.riverLevel) * scale);
          if (x < 0 || x >= width || y < 0 || y >= height || !mask.pixels[y * width + x]) continue;
          ctx.globalAlpha = .41 * Math.sin(Math.PI * (k + .5) / count);
          ctx.fillRect(x, y, 1, 1);
        }
      }
      ctx.restore();
    };
  }

  const fort = rilaMonastery();
  const {terrain} = rilaTerrain();

  registerRegionalField({
    country: "eu",
    id: 26,
    key: "bulgaria",
    place: "ブルガリア",
    name: "リラの僧院とリルスカ川渓谷",
    site: "キュステンディル州リラ自治体、リラの僧院西側ドゥプニツァ門とリルスカ川渓谷",
    landmark: "リラの僧院西側・木骨チャルダク下のドゥプニツァ門",
    description: "リラの僧院のドゥプニツァ門を抜けると、扇形に丸石を敷いた前庭から谷道へ出る。菜園と宿坊の外には草と礫が混じる谷の段丘が広がる。向かい側では小径がリルスカ川の礫棚へ下り、木の欄干のある石橋を渡ってトウヒとモミの林へ続く。川沿いの高低差と距離を戦場に合わせて縮め、石橋は地域の資料をもとに再構成した。",
    sources: [
      ["ユネスコ世界遺産センター・リラの僧院", "https://whc.unesco.org/en/list/216/"],
      ["リラ僧院自然公園・自然と文化遺産", "https://parkrilski-manastir.eu/park/nasledstvo/show"],
      ["リラ僧院自然公園・トウヒとモミが育つ渓谷の植生", "https://parkrilski-manastir.eu/en/park/PP-6/show"],
      ["ブルガリア環境省・土地利用計画の石橋写真", "https://www.moew.government.bg/static/media/ups/articles/attachments/Pril%202_Planovo%20zadanie_PUP_RilaMon_Z_ALL_T%D0%B6%C2%A6%D0%B03_120921b90c347315126005a8e59af662fefcaf.pdf#page=40"],
    ],
    terrain,
    fort: fort.parts,
    fortScale: fort.unit,
    build(art, {renderer, model, sceneryFrame}) {
      const camera = art.camera;
      const ground = terrain.build(renderer, camera);
      const {assets, props} = rilaAssets(terrain);
      const {frame, paint, models} = rilaFrames(renderer, sceneryFrame, assets);
      let baseZ;
      const support = {...ground, elevation(u, v) { return baseZ ?? ground.elevation(u, v); }};
      const scene = createFieldScenery(support, frame, terrain.color, camera.pitch);
      for (const item of models.values()) model(item.label, item.parts, item.angle ?? camera.heading, item.surface);
      for (const prop of props) for (const [pu, pv, size, angle = prop.angle ?? camera.heading, motion = prop.motion, stretch, z] of prop.at) {
        baseZ = z;
        scene.place(prop.label, pu, pv, size, angle, motion, stretch);
      }
      baseZ = undefined;
      const water = rilaWaterMotion(ground, camera, terrain);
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
        drawEnemyFort: rilaFortStamp(renderer, camera, fort, paint),
      };
    },
  });

})();
