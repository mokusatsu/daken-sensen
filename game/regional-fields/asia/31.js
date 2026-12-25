"use strict";

(() => {
  const heading = battleArt.camera.heading,  fortScale = 1.43;
  const yaw = heading * Math.PI / 180, sine = Math.sin(yaw), cosine = Math.cos(yaw);
  const box = (x, y, z, rx, ry, rz, material, round = 0) =>
    `b ${x} ${y} ${z} ${rx} ${ry} ${rz} ${round} ${material}`;
  const oval = (x, y, z, rx, ry, rz, material) => `e ${x} ${y} ${z} ${rx} ${ry} ${rz} ${material}`;
  const rod = (x, y, z, ex, ey, ez, radius, material) =>
    `l ${x} ${y} ${z} ${ex} ${ey} ${ez} ${radius} ${material}`;
  const taper = (x, y, z, height, lower, upper, depth, material) =>
    `t ${x} ${y} ${z} ${height} ${lower} ${upper} ${depth} ${material}`;
  const clamp = (value, low, high) => Math.max(low, Math.min(high, value));

  // 南面の大アーチを中央に開け、白い大ドーム、四本の独立ミナレット、角のチャトリを一体で読む。
  function tajMahal() {
    // 水平の白い台座の四隅に独立したミナレット。正面から左右の小亭を外して見せる。
    const parts=[
      box(0,0,1,34,34,1,"ash"),box(0,0,3,33,33,1,"iv"),
      box(0,0,14,20,20,10,"iv",5),box(0,0,25,21,21,1,"ash",6),
      box(0,0,27,20,20,1,"iv",5),
      box(0,20,17,10,3,14,"iv"),box(0,23,13,7,1,10,"deep"),
      oval(0,23,22,7,1,6,"deep"),box(0,24,10,4,1,6,"ink"),
      box(-20,0,15,2,9,12,"iv"),box(-22,0,13,1,6,8,"slate"),oval(-22,0,20,1,6,5,"slate"),
      taper(0,0,28,6,12,12,1,"ash"),oval(0,0,41,15,15,12,"iv"),
      taper(0,0,46,10,14,1,1,"iv"),taper(0,0,54,4,5,1,1,"gold"),rod(0,0,57,0,0,61,1,"wood")
    ];
    for(const sign of [-1,1]){
      const x=sign*14;
      parts.push(box(x,19,11,2,1,5,"ash"),box(x,19,21,2,1,3,"slate"),
        box(-20,x,16,1,2,6,"ash"),box(sign*9,24,17,1,1,14,"tan"));
      for(const y of [-14,14]){
        parts.push(taper(x,y,28,6,4,4,1,"ash"),oval(x,y,35,5,5,4,"iv"),rod(x,y,38,x,y,41,1,"gold"));
      }
      for(const end of [-1,1]){
        const a=sign*31,b=end*31;
        parts.push(taper(a,b,4,33,3,2,1,"iv"),taper(a,b,17,2,4,4,1,"ash"),
          taper(a,b,30,2,4,4,1,"ash"),taper(a,b,37,2,4,4,1,"tan"),
          oval(a,b,41,3,3,4,"iv"),rod(a,b,44,a,b,47,.7,"gold"));
      }
    }
    return parts;
  }

  function charbagh() {
    const colors = {
      marble: "#e9e3d6", ivory: "#d8cfbd", slate: "#b6a99d", inlay: "#766274",
      redStone: "#a95f47", redShade: "#82493c", path: "#d1b78f", pathLight: "#e3d0a9",
      lawn: "#9fae65", grass: "#859b58", hedge: "#587a47", leaf: "#42663e", soil: "#8c7049",
      flower: "#c37a70", grit: "#b99a70", canal: "#57919b", waterLight: "#9acbc2", canalWall: "#87928a"
    };
    const wet = new Set(["canal", "waterLight"]);
    const walkableMaterials = new Set(Object.keys(colors).filter(name => !wet.has(name)));
    const {noise, hash} = createFieldTerrainGrid();
    const paver = (u, v, base) => {
      const joint = Math.abs(((u + 12) % 42 + 42) % 42 - 21) < 1.5 || Math.abs(((v - 8) % 30 + 30) % 30 - 15) < 1.4;
      return joint ? "slate" : hash(Math.floor(u / 4), Math.floor(v / 4)) > .81 ? base === "marble" ? "ivory" : "grit" : base;
    };
    function sample(u, v) {
      const wide = noise(u / 171, v / 137), fine = noise(u / 33, v / 29);
      const side = Math.abs(v), inBattle = u >= 52 && u <= 950 && side <= 185;
      const terrace = u < 166 && side < 264;
      const centralAxis = side < 68;
      const crossWalk = (Math.abs(u - 312) < 20 || Math.abs(u - 618) < 20) && side < 492;
      const borderWalk = Math.abs(side - 238) < 13 || Math.abs(side - 463) < 15;
      if (terrace) {
        if (side > 222) return {z: 0, material: "redStone"};
        if (centralAxis) return {z: 0, material: paver(u, v, "marble")};
        return {z: 0, material: paver(u, v, side > 128 || u < 104 ? "ivory" : "pathLight")};
      }
      if (inBattle) {
        if (centralAxis || crossWalk) return {z: 0, material: paver(u, v, u > 716 ? "pathLight" : "path")};
        if (side > 148) return {z: 0, material: fine > .62 ? "grass" : "lawn"};
        if (side > 94) return {z: 0, material: paver(u, v, "pathLight")};
        return {z: 0, material: fine > .73 ? "grass" : "lawn"};
      }
      // 進軍帯の南端から先に、主軸へ平行な一本の水路だけを残す。
      const longCanal = u > 952 && u < 1292 && side < 40;
      if (longCanal) {
        if (side > 31 || u > 1284) return {z: 0, material: "canalWall"};
        return {z: -4, material: "canal"};
      }
      const garden = u >= 166 && u <= 1080 && side < 548;
      if (garden) {
        if(side>=266&&side<=279 && u>200&&u<940&&!crossWalk)return {z:8,material:"hedge"};
        if (centralAxis || crossWalk || borderWalk) return {z: 0, material: paver(u, v, "path")};
        // 手前と奥の外縁は平らな緑の塗りではなく、幹の位置を包む樹冠の塊へつなぐ。
        const northGrove = 1 - ((u - 250) / 224) ** 2 - ((v - 504) / 108) ** 2;
        const southGrove = 1 - ((u - 884) / 292) ** 2 - ((v + 506) / 132) ** 2;
        const riverGrove = 1 - ((u - 1022) / 164) ** 2 - ((v - 430) / 112) ** 2;
        const grove = Math.max(northGrove, southGrove, riverGrove);
        if (grove > 0 && side > 426) {
          const canopy = grove * (.56 + .27 * wide + .17 * fine);
          if (canopy > .32) return {z: 4 * Math.floor(Math.min(4, Math.max(0, canopy - .4) * 9)),
            material: canopy > .77 ? "leaf" : canopy > .55 ? "hedge" : "grass"};
        }
        if (side > 509) return {z: 0, material: wide > .47 ? "leaf" : "hedge"};
        const parterre = side > 272 && side < 370 && (Math.floor((u - 166) / 146) + Math.floor(side / 96)) % 3 === 0;
        if (parterre && fine > .78) return {z: 0, material: "flower"};
        return {z: 0, material: fine > .69 ? "grass" : "lawn"};
      }
      if(u>1080&&side<86) return {z:0,material:paver(u,v,"ivory")};
      if(side>=548||u>1080||u< -60){
        const crown=noise(u/31,v/30)*.47+noise(u/74,v/65)*.39+.28*noise((u+v)/19,(u-v)/29);
        const rise=Math.min(1,Math.max(0,side-86)/120,Math.max(side-548,u-1080,-60-u)/72);
        return {z:4*Math.floor(Math.max(0,crown-.32)*22*rise),
          material:crown>.76?"grass":crown>.57?"hedge":crown>.39?"leaf":"lawn"};
      }
      return {z: 0, material: fine > .57 ? "lawn" : "grass"};
    }
    const shades = [.78, .88, .95, 1, 1.07, 1.15, 1.23];
    return {
      base: "land", color: colors.path, floorColor: colors.path, colors, walkableMaterials, sample, features: [],
      isWater(u, v) { return wet.has(sample(u, v).material); },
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
          sides[index] = palette[material] + 1;
        }
        
        const surface = {...renderer, drawStack(canvas, volume, angle, options) {
          return renderer.drawStack(canvas, volume, angle, {...options, surface: true});
        }};
        const baked = bakeFieldTerrain(surface, camera, grid, origin, heights, tops, highest, (_row, _column, index) => sides[index]);
        baked.materialAt = (u, v) => {
          const row = Math.round((u - 500) / cell) + half, column = half - Math.round(v / cell);
          return row >= 0 && row < width && column >= 0 && column < width ? names[tops[row * width + column]] : null;
        };
        const waterColors = new Set([...wet].map(name => values[name][3]));
        let lastView, mask;
        baked.waterMask = (ctx, view) => {
          if (lastView === view) return mask;
          const pixels = new Uint32Array(ctx.getImageData(0, 0, view.width, view.height).data.buffer);
          mask = new Uint8Array(pixels.length);
          for (let index = 0; index < pixels.length; index++) {
            const value = pixels[index], rgb = ((value & 255) << 16) | (value & 0xff00) | ((value >>> 16) & 255);
            if (waterColors.has(rgb)) mask[index] = 1;
          }
          lastView = view;
          return mask;
        };
        return baked;
      },
    };
  }

  const terrain = charbagh(), fort = tajMahal();
  registerRegionalField({
    country: "asia", id: 31, key: "india", place: "インド", name: "アーグラのタージ・マハル南面と四分庭園",
    site: "ヤムナー川南岸、タージ・マハル主霊廟南面からシャルバーグ庭園へ続く軸",
    landmark: "白大理石の大ドーム、四本のミナレット、南面の大アーチ",
    description: "南面の大アーチから、白い霊廟の前を通って南の四分庭園へ進む。西の赤砂岩モスクと東の賓客殿を庭園の外縁へ残し、戦闘用に石敷きと芝の帯を広げた。実景で霊廟まで続く中央水路は、味方砦より南へ圧縮している。",
    sources: [
      ["インド考古調査局のタージ・マハル案内", "https://asi.nic.in/pages/WorldHeritageAgra"],
      ["UNESCO 世界遺産一覧", "https://whc.unesco.org/en/list/252/"],
      ["IGNCA の配置図と調査記録", "https://ignca.gov.in/Asi_data/22881.pdf#page=47"],
      ["タージ・マハル南面の外観写真", "https://commons.wikimedia.org/wiki/File:Taj_Mahal_-_South_Facade_-_Agra_2014-05-14_3972.JPG"]
    ],
    terrain, fort, fortScale,
    build(art, {renderer, model, stamp, sceneryFrame}) {
      const ground = terrain.build(renderer, art.camera);
      const scene = createFieldScenery(ground, sceneryFrame, terrain.color, art.camera.pitch);
      model("agra-taj-mahal", fort);

      // 西のモスクは三つの低いドームと礼拝面、東の賓客殿は浅い柱廊と小亭で別の用途を読む。
      model("agra-west-mosque", [
        box(0, 0, 8, 35, 20, 8, "tea", 2), box(0, 0, 17, 37, 22, 2, "tan"),
        box(0, -17, 15, 10, 3, 12, "deep"), box(0, -19, 28, 14, 4, 3, "tan"),
        box(-24, -16, 14, 8, 3, 11, "deep"), box(24, -16, 14, 8, 3, 11, "deep"),
        box(-24, -18, 26, 11, 4, 2, "tan"), box(24, -18, 26, 11, 4, 2, "tan"),
        oval(-22, 0, 30, 11, 10, 9, "tea"), oval(0, 0, 36, 13, 12, 11, "tea"), oval(22, 0, 30, 11, 10, 9, "tea"),
        taper(-22, 0, 38, 5, 6, 1.5, 1, "tan"), taper(0, 0, 47, 6, 7, 1.4, 1, "tan"), taper(22, 0, 38, 5, 6, 1.5, 1, "tan"),
        rod(-34, 0, 8, -34, 0, 30, 1.15, "tan"), rod(34, 0, 8, 34, 0, 30, 1.15, "tan")
      ]);
      model("agra-east-jawab", [
        box(0, 0, 7, 38, 17, 7, "tea", 2), box(0, 0, 16, 40, 19, 2, "tan"),
        box(-27, -14, 14, 6, 2, 10, "deep"), box(-9, -14, 14, 6, 2, 10, "deep"),
        box(9, -14, 14, 6, 2, 10, "deep"), box(27, -14, 14, 6, 2, 10, "deep"),
        box(0, -16, 26, 37, 3, 3, "tan"), taper(-24, 3, 28, 8, 9, 2, 1, "tea"),
        taper(24, 3, 28, 8, 9, 2, 1, "tea"), oval(-24, 3, 37, 7, 7, 6, "tea"), oval(24, 3, 37, 7, 7, 6, "tea"),
        taper(0, 8, 24, 5, 27, 18, .78, "tea"), box(0, 9, 30, 23, 13, 2, "tan"),
        rod(-38, 4, 4, -38, 4, 20, 1, "tan"), rod(38, 4, 4, 38, 4, 20, 1, "tan")
      ]);
      // 各区画の植栽は庭師の手入れ、石縁、枝ぶりを変え、同じ苗木の複製にしない。
      model("agra-west-cypress-crown", [
        taper(-2, 1, 0, 10, 5, 3, 1, "wood"), taper(-1, 0, 8, 27, 12, 1.6, .86, "moss"),
        taper(0, -1, 29, 13, 5.2, .5, .85, "lime"), oval(-5, 2, 10, 8, 6, 9, "moss"),
        rod(-2, 1, 14, -8, 5, 23, .8, "moss")
      ]);
      model("agra-east-cypress-pair", [
        taper(-6, -3, 0, 8, 4, 3, 1, "wood"), taper(-6, -3, 7, 24, 10, 1.4, .9, "moss"),
        taper(7, 4, 0, 7, 3.5, 2.5, 1, "tea"), taper(7, 4, 6, 20, 8, 1.2, .9, "lime"),
        oval(-4, -2, 10, 6, 5, 8, "moss"), oval(8, 4, 8, 5, 4, 7, "lime")
      ]);
      model("agra-northwest-clip", [
        box(0, 0, 4, 6, 5, 4, "wood", 2), taper(0, 0, 7, 25, 14, 3, .82, "moss"),
        taper(0, 0, 28, 8, 5, .7, .82, "lime"), oval(0, 0, 13, 10, 8, 10, "moss"),
        rod(0, 0, 8, 6, -4, 18, .7, "lime")
      ]);
      model("agra-southeast-cypress", [
        taper(2, 0, 0, 11, 4.5, 3.5, 1, "wood"), taper(2, 0, 9, 30, 11, 1.2, .78, "moss"),
        taper(2, 0, 32, 13, 4, .4, .78, "lime"), oval(0, -1, 14, 8, 6, 10, "moss"),
        rod(2, 0, 16, -4, -2, 27, .7, "moss")
      ]);
      model("agra-west-cypress-grove", [
        taper(-7, 3, 0, 8, 4, 2.5, 1, "wood"), taper(-7, 3, 8, 22, 9, 1.5, .9, "moss"),
        taper(8, -2, 0, 7, 4, 2.5, 1, "tea"), taper(8, -2, 7, 18, 8, 1.4, .9, "lime"),
        oval(-6, 2, 11, 7, 6, 9, "moss"), oval(9, -1, 10, 6, 5, 8, "lime"),
        box(0, 7, 3, 14, 4, 3, "moss", 2)
      ]);
      model("agra-east-cypress-turn", [
        taper(-1, 0, 0, 9, 5, 3, 1, "wood"), taper(-1, 0, 8, 23, 11, 2.3, .82, "moss"),
        taper(0, 1, 27, 10, 5, .6, .82, "lime"), oval(-3, 1, 12, 9, 7, 9, "moss"),
        rod(-1, 0, 14, 6, 4, 23, .95, "lime"), rod(6, 4, 23, 8, 8, 16, .65, "moss")
      ]);
      model("agra-southwest-cypress", [
        taper(0, 0, 0, 8, 4, 3, 1, "tea"), taper(0, 0, 7, 25, 10, 1.6, .88, "moss"),
        taper(0, 0, 28, 10, 4.5, .6, .88, "lime"), oval(2, -2, 11, 8, 6, 8, "moss"),
        oval(-5, 4, 7, 5, 4, 5, "lime")
      ]);
      model("agra-east-gate-cypress", [
        taper(-3, 0, 0, 9, 4, 2.5, 1, "wood"), taper(-3, 0, 8, 21, 9, 1.2, .84, "moss"),
        taper(-2, 0, 27, 7, 3.8, .45, .84, "lime"), oval(-1, 0, 10, 7, 6, 8, "moss"),
        rod(-3, 0, 12, 2, 2, 20, .65, "moss"), oval(5, 3, 7, 4, 4, 4, "lime")
      ]);
      model("agra-west-parterre", [
        box(0, 0, 1, 29, 15, 1, "tea", 2), box(-16, 0, 3, 8, 9, 3, "moss", 2),
        box(13, -2, 3, 10, 6, 3, "lime", 2), oval(-6, 9, 4, 9, 5, 3, "moss"),
        oval(14, 8, 4, 6, 5, 3, "lime"), rod(-2, -9, 2, -2, -9, 7, .5, "moss")
      ]);
      model("agra-east-parterre", [
        box(0, 0, 1, 25, 17, 1, "tea", 2), oval(-12, -4, 4, 12, 8, 3, "lime"),
        oval(9, 5, 4, 13, 7, 3, "moss"), box(4, -10, 3, 7, 5, 3, "lime", 2),
        rod(-13, 6, 2, -13, 6, 8, .55, "moss"), rod(11, 3, 2, 17, 2, 6, .5, "lime")
      ]);
      model("agra-south-parterre", [
        box(0, 0, 1, 31, 11, 1, "tea", 2), box(-13, 2, 3, 12, 5, 3, "moss", 2),
        oval(11, -2, 4, 13, 8, 3, "lime"), oval(1, 6, 4, 7, 5, 3, "moss"),
        rod(-17, -3, 2, -17, -3, 7, .5, "lime"), rod(16, 2, 2, 19, 3, 6, .45, "moss")
      ]);
      model("agra-west-rose-border", [
        box(0, 0, 1, 28, 10, 1, "tea", 2), oval(-15, -2, 3, 8, 6, 2, "red"),
        oval(-2, 3, 3, 9, 6, 2, "lil"), oval(14, -2, 3, 8, 6, 2, "gold"),
        rod(-8, 5, 2, -8, 5, 7, .55, "moss"), rod(7, -5, 2, 7, -5, 6, .5, "lime")
      ]);
      model("agra-east-lily-bed", [
        box(0, 0, 1, 25, 12, 1, "tea", 2), oval(-13, 2, 3, 8, 5, 2, "lil"),
        oval(0, -3, 3, 11, 7, 2, "gold"), oval(14, 4, 3, 7, 5, 2, "red"),
        rod(-4, -5, 2, -4, -5, 8, .6, "moss"), rod(10, 5, 2, 10, 5, 6, .45, "lime")
      ]);
      model("agra-south-iris-bed", [
        box(0, 0, 1, 22, 14, 1, "tea", 2), oval(-10, -4, 3, 8, 7, 2, "gold"),
        oval(3, 4, 3, 10, 6, 2, "lil"), oval(13, -2, 3, 5, 6, 2, "red"),
        rod(-14, 5, 2, -14, 5, 7, .5, "moss"), rod(5, -6, 2, 5, -6, 8, .55, "lime")
      ]);
      model("agra-north-garden-grove", [
        rod(-19, -8, 0, -16, -5, 22, 2.4, "wood"), rod(1, 6, 0, 3, 5, 28, 2.6, "tea"),
        rod(20, -4, 0, 18, -2, 18, 2, "wood"), rod(3, 5, 23, -9, 12, 35, 1.35, "wood"),
        oval(-18, -4, 27, 17, 14, 12, "moss"), oval(4, 5, 34, 20, 16, 13, "lime"),
        oval(22, -2, 22, 15, 13, 10, "moss"), oval(-2, 2, 12, 28, 19, 8, "lime"),
        taper(-31, 2, 0, 27, 8, 1.4, .8, "moss"), taper(-30, 2, 25, 9, 4, .5, .8, "lime")
      ]);
      model("agra-south-garden-grove", [
        rod(-22, 5, 0, -18, 6, 16, 2.1, "tea"), rod(4, -5, 0, 5, -4, 25, 2.5, "wood"),
        rod(4, -4, 22, 23, 2, 34, 1.4, "moss"), rod(5, -4, 21, -8, -12, 31, 1.5, "lime"),
        oval(-19, 5, 20, 18, 15, 10, "moss"), oval(7, -5, 33, 21, 17, 12, "lime"),
        oval(24, 2, 23, 17, 14, 10, "moss"), box(-2, 4, 7, 32, 18, 7, "moss", 4),
        taper(34, -4, 0, 23, 7, 1.2, .86, "lime"), taper(34, -4, 22, 8, 3, .45, .86, "moss")
      ]);
      model("agra-garden-pavilion", [
        box(0, 0, 6, 20, 17, 6, "red"), box(0, 0, 14, 22, 19, 2, "tan"),
        rod(-15, -12, 5, -15, -12, 25, 1.25, "tan"), rod(15, -12, 5, 15, -12, 25, 1.25, "tan"),
        rod(-15, 12, 5, -15, 12, 25, 1.25, "tan"), rod(15, 12, 5, 15, 12, 25, 1.25, "tan"),
        taper(0, 0, 24, 10, 24, 10, .8, "tea"), oval(0, 0, 34, 10, 9, 8, "tea"), taper(0, 0, 41, 4, 5, 1, 1, "gold")
      ]);

      scene.place("agra-west-mosque", 164, 420, 1.34, heading - 90);
      scene.place("agra-east-jawab", 238, -430, 1.22, heading + 90);
      scene.place("agra-garden-pavilion", 684, -442, .9, heading + 90);
      scene.place("agra-west-parterre", 282, 406, 1.18, heading - 5);
      scene.place("agra-east-parterre", 475, -414, 1.26, heading + 12);
      scene.place("agra-south-parterre", 760, 414, 1.22, heading - 18);
      scene.place("agra-west-rose-border", 390, 413, 1.18, heading + 4);
      scene.place("agra-east-lily-bed", 570, -416, 1.22, heading - 10);
      scene.place("agra-south-iris-bed", 822, 415, 1.16, heading + 14);
      scene.place("agra-north-garden-grove", 492, 508, 1.16, heading + 7);
      scene.place("agra-south-garden-grove", 878, -494, 1.2, heading - 9);
      // 主軸の左右に、高さと剪定が少しずつ異なる糸杉を連続させて四分庭園の遠近を作る。
      scene.place("agra-west-cypress-crown", 228, 326, 1.23, heading + 2);
      scene.place("agra-east-cypress-pair", 228, -326, 1.17, heading - 8);
      scene.place("agra-northwest-clip", 405, 326, 1.16, heading + 9);
      scene.place("agra-southeast-cypress", 405, -326, 1.14, heading - 5);
      scene.place("agra-west-cypress-grove", 594, 326, 1.18, heading + 6);
      scene.place("agra-east-cypress-turn", 594, -326, 1.16, heading - 11);
      scene.place("agra-southwest-cypress", 790, 326, 1.14, heading + 3);
      scene.place("agra-east-gate-cypress", 790, -326, 1.08, heading - 4);
      return {...scene, terrain: ground, name: this.name, description: this.description, hasMotion: true,
        drawEnemyFort(ctx, x, y, scale) {
          stamp(ctx, "agra-taj-mahal", x+37*sine*fortScale*scale, y-37*cosine*art.camera.pitch*fortScale*scale, scale * fortScale);
        },
        paintMotion(ctx, view, time) {
          if (time == null) return;
          const water = ground.waterMask(ctx, view), {width, height} = view;
          const phase = time * 2.4;
          ctx.save();
          ctx.fillStyle = "rgba(224,255,238,.44)";
          for (let y = 1; y < height - 1; y++) for (let x = 1; x < width - 1; x++) {
            if (!water[y * width + x]) continue;
            const wave = Math.sin(x * .24 + y * .18 - phase) + Math.cos(x * .07 - y * .29 + phase * .7);
            if (wave > 1.72) ctx.fillRect(x, y, 1, 1);
          }
          ctx.restore();
        }
      };
    }
  });
})();
