"use strict";

(() => {
  const heading = battleArt.camera.heading,  fortScale = 1.52;
  const yaw = heading * Math.PI / 180, sine = Math.sin(yaw), cosine = Math.cos(yaw);
  const box = (x, y, z, rx, ry, rz, material, round = 0) =>
    `b ${x} ${y} ${z} ${rx} ${ry} ${rz} ${round} ${material}`;
  const oval = (x, y, z, rx, ry, rz, material) =>
    `e ${x} ${y} ${z} ${rx} ${ry} ${rz} ${material}`;
  const rod = (x, y, z, ex, ey, ez, radius, material) =>
    `l ${x} ${y} ${z} ${ex} ${ey} ${ez} ${radius} ${material}`;
  const taper = (x, y, z, height, lower, upper, depth, material) =>
    `t ${x} ${y} ${z} ${height} ${lower} ${upper} ${depth} ${material}`;
  const clamp = (value, low, high) => Math.max(low, Math.min(high, value));
  const mod = (value, divisor) => ((value % divisor) + divisor) % divisor;

  // シヴァ寺院西口。前方（+y）の下層を広く空け、石段・口飾り・段状の塔身は
  // その上と両側へ積む。細い一枚の三角塔ではなく、腰壁から小塔までの層を読む。
  function shivaWestTemple() {
    const b=box;
    const tower=[b(0,-4,2,31,24,2,"deep"),b(0,-4,5,29,23,1,"steel"),
      b(0,-4,8,26,20,2,"slate"),b(0,-4,11,28,22,1,"ash"),
      b(0,-5,19,18,16,7,"slate"),b(0,-5,27,21,19,1,"deep"),
      b(0,-5,29,19,17,1,"steel"),b(0,-5,32,16,14,2,"slate"),
      b(0,-5,35,17,15,1,"deep"),b(0,-5,38,14,12,2,"steel"),
      b(0,-5,41,12,11,1,"slate"),b(0,-5,44,10,9,2,"deep"),
      b(0,-5,47,9,8,1,"steel"),b(0,-5,50,7,6,2,"slate"),
      taper(0,-5,52,10,5,1,1,"deep"),
      b(0,15,11,11,5,11,"steel"),b(0,20,8,6,2,9,"ink"),
      oval(0,20,17,6,2,4,"ink"),b(0,16,23,12,6,1,"deep"),oval(0,20,25,6,3,3,"tan"),
      b(-18,-4,18,1,6,6,"deep")];
    for(const sign of [-1,1]){
      tower.push(b(sign*10,21,8,2,2,8,"slate"),b(sign*14,11,19,2,2,7,"steel"),
        b(sign*10,20,22,2,2,2,"tan"),oval(sign*3,23,25,1,1,1,"ink"));
      for(const y of [-20,-5,10]){
        const x=sign*24;
        tower.push(b(x,y,15,4,4,4,"slate"),b(x,y,19,5,5,1,"steel"),
          taper(x,y,20,10,4,.6,1,"deep"));
      }
      for(const y of [-16,6])tower.push(taper(sign*13,y,35,10,4,1,1,"deep"));
    }
    return tower;
  }

  function prambananCourt() {
    const colors = {
      basalt: "#77746a", paleStone: "#a69b82", seam: "#53534d", worn: "#8c876f",
      stair: "#938b73", laterite: "#76594a", dust: "#aa956d", grass: "#81975c",
      moss: "#627b4e", leaf: "#4d7044", crown: "#38593b", soil: "#8e734e", root: "#69543e"
    };
    const walkableMaterials = new Set(Object.keys(colors));
    const {noise, hash} = createFieldTerrainGrid();

    function sample(u,v){
      const d=Math.abs(v),n=noise(u/33,v/38),g=noise(u/102,v/115),grain=hash(u,v);
      const patio=Math.max(Math.abs(u-95),d*.87);
      const enclosure=Math.max(Math.abs(u-80)-445,d-478);
      if(enclosure<20){
        if(d>252&&Math.abs(enclosure)<19)return {z:Math.abs(enclosure)<12?24:12,material:enclosure>11?"seam":"basalt"};
        if(patio<172&&Math.abs(patio-139)<8)return {z:0,material:"seam"};
        if(u>390&&u<540&&d<170&&u%24<5)return {z:0,material:"basalt"};
        if(d>165&&d<195)return {z:0,material:d>184?"paleStone":"basalt"};
        const joint=mod(u+Math.floor(v/36)*40,81)<4||mod(v,36)<4;
        const color=joint?"basalt":n+g*.4>.89?"paleStone":"worn";
        if(d<200||Math.abs(u-247)<48)return {z:0,material:color};
        return {z:0,material:n+g>.97?"basalt":grain>.83?"moss":"worn"};
      }
      if(d<95+g*49&&u<1280)return {z:0,material:n>.63?"paleStone":"dust"};
      if(d<205)return {z:0,material:n>.6?"grass":"moss"};
      if(d<508&&u>547&&u<1060){
        const ruin=Math.max(Math.abs(mod(u-565,152)-76)-46,Math.abs(d-358)-84);
        if(ruin<4){
          const mass=Math.max(0,(n*.67+g*.43+grain*.14-.47));
          return {z:4*Math.round(mass*9),material:mass>.29?"paleStone":mass>.1?"basalt":"seam"};
        }
        return {z:0,material:n>.58?"grass":"moss"};
      }
      const canopy=Math.max(0,.7*n+.52*g+.18*noise(u/14,v/16)-.34);
      if(u>1024&&d<414){
        const bund=mod(v+u*.15,89)<11;
        return {z:bund?8:0,material:bund?"soil":g>.52?"moss":"grass"};
      }
      return {z:4*Math.floor(canopy*18),material:canopy>.58?"grass":canopy>.4?"moss":canopy>.27?"leaf":"crown"};
    }

    const shades = [.78, .88, .95, 1, 1.07, 1.15, 1.23];
    return {
      base: "land", color: colors.basalt, floorColor: colors.basalt, colors, walkableMaterials, sample, features: [],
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
          sides[index] = palette[["seam", "laterite", "soil", "root"].includes(material) ? "laterite" : material] + 1;
        }
        
        const surface = {...renderer, drawStack(canvas, volume, angle, options) {
          return renderer.drawStack(canvas, volume, angle, {...options, surface: true});
        }};
        const baked = bakeFieldTerrain(surface, camera, grid, origin, heights, tops, highest,
          (_row, _column, index) => sides[index]);
        baked.materialAt = (u, v) => {
          const row = Math.round((u - 500) / cell) + half, column = half - Math.round(v / cell);
          return row >= 0 && row < width && column >= 0 && column < width ? names[tops[row * width + column]] : null;
        };
        return baked;
      }
    };
  }

  const terrain = prambananCourt(), fort = shivaWestTemple();
  registerRegionalField({
    country: "asia", id: 42, key: "indonesia", place: "インドネシア",
    name: "プランバナン、シヴァ寺院西口と石の内院",
    site: "ロロ・ジョングラン中央院、シヴァ寺院西口から外周の石畳へ出る軸",
    landmark: "黒灰色の段状基壇、細い層塔、Kala-Makara 風の暗い西口",
    description: "シヴァ寺院の西口から、外周の石畳と草地へ向かう。実際の同心の内院を短縮し、北のヴィシュヌ、南のブラフマー、周囲の小祠列を十列の外へ連続させた。東側のナンディ祠とオパク川はこの面の背後に置き、西の水田側は石壁と木立だけで閉じている。",
    sources: [
      ["UNESCO: Prambanan Temple Compounds", "https://whc.unesco.org/en/list/642"],
      ["Prambanan compound reconstructed plan", "https://commons.wikimedia.org/wiki/File:Prambanan_Temple_Compound_Map_en.svg"],
      ["Candi Prambanan architectural record", "https://tile.loc.gov/storage-services/master/gdc/gdcebookspublic/20/20/71/53/43/2020715343/2020715343.pdf#page=24"],
      ["UNESCO periodic report and surrounding-site map", "https://whc.unesco.org/document/162884#page=30"],
      ["Prambanan site-map brochure", "https://injourneydestination.id/wp-content/uploads/2026/01/BROCHURE-PRAMBANAN-in-INDONESIAN.pdf#page=2"]
    ],
    terrain, fort, fortScale,
    build(art, {renderer, model, stamp, sceneryFrame}) {
      const ground = terrain.build(renderer, art.camera);
      const scene = createFieldScenery(ground, sceneryFrame, terrain.color, art.camera.pitch);
      model("prambanan-shiva-west", fort);

      // 北列はヴィシュヌ側の小祠・石壁・階段を一続きにし、列の間を浮いた小物で埋めない。
      const b=box;
      model("vishnu",[
        b(0,0,3,30,27,3,"slate"),b(0,0,7,26,23,1,"steel"),b(0,0,15,19,18,7,"deep"),
        b(0,0,23,22,20,1,"ash"),b(0,0,26,18,17,2,"slate"),b(0,0,30,15,14,2,"deep"),
        b(0,0,33,14,13,1,"steel"),b(0,0,36,12,11,2,"slate"),b(0,0,40,10,9,2,"deep"),
        b(0,0,43,8,8,1,"steel"),taper(0,0,44,14,7,1,1,"slate"),b(0,18,13,6,3,8,"ink"),
        b(0,22,6,8,9,2,"tan"),taper(-21,15,8,16,6,1,1,"slate"),taper(21,15,8,16,6,1,1,"slate")]);
      scene.place("vishnu",134,362,1.52,heading);
      model("brahma",[
        b(0,0,3,29,29,3,"deep"),b(0,0,8,25,25,2,"ash"),b(0,0,16,17,17,6,"slate"),
        b(-17,0,15,2,6,6,"ink"),b(0,18,15,5,2,6,"deep"),b(0,0,23,20,20,1,"steel"),
        taper(0,0,24,12,19,8,1,"deep"),b(0,0,32,13,13,1,"steel"),
        b(0,0,36,10,10,2,"slate"),b(-21,0,11,5,9,7,"deep"),b(-24,0,18,5,11,1,"ash"),b(0,0,40,7,7,2,"deep"),taper(0,0,42,12,6,.5,1,"slate"),
        ...[-1,1].flatMap(d=>[taper(d*20,18,10,18,6,.5,1,"deep"),taper(d*20,-18,10,18,6,.5,1,"slate")])]);
      scene.place("brahma",176,-320,1.46,heading);
      model("apit-stairs",[
        b(0,-9,5,22,18,5,"slate"),b(0,-9,11,23,18,1,"ash"),
        b(0,-11,20,13,13,8,"deep"),b(0,2,19,6,2,7,"ink"),
        b(0,-11,29,16,15,1,"steel"),taper(0,-11,30,14,14,2,.91,"slate"),
        b(0,19,2,11,14,2,"ash"),b(0,15,6,11,10,2,"steel"),b(0,10,10,11,5,2,"tan"),
        rod(-13,5,15,-13,31,4,3,"deep"),rod(13,5,15,13,31,4,3,"deep")]);
      scene.place("apit-stairs",364,-339,1.72,heading+90);
      model("inner-porch",[b(0,0,3,28,20,3,"slate"),b(0,0,7,24,18,1,"ash"),
        b(-12,0,15,6,10,7,"deep"),b(12,0,15,6,10,7,"deep"),b(0,0,23,21,13,1,"steel"),
        b(0,0,26,16,11,2,"slate"),taper(0,0,28,11,11,1,.9,"deep")]);
      scene.place("inner-porch",371,344,1.68,heading-90);
      model("perwara-remnant",[b(0,0,4,22,23,4,"slate"),b(0,0,9,18,18,1,"ash"),
        b(-7,0,14,10,15,4,"deep"),b(-9,0,20,9,11,2,"slate"),b(-12,-5,24,6,8,2,"steel")]);
      scene.place("perwara-remnant",640,352,1.67,heading);
      model("outer-sanctuary",[
        b(0,0,3,29,23,3,"deep"),b(-19,-3,10,8,18,4,"steel"),b(5,-16,10,16,5,4,"slate"),
        b(-19,-12,17,8,9,3,"ash"),b(-19,-12,23,6,6,3,"deep"),
        b(18,4,8,7,15,2,"slate"),b(-3,17,8,8,6,2,"tan"),
        rod(-7,-3,10,11,12,11,5,"steel"),oval(22,-15,8,10,7,6,"moss")]);
      scene.place("outer-sanctuary",793,-344,1.76,heading);
      model("east-court-grove", [
        rod(-24, -7, 0, -19, -4, 27, 3.1, "wood"), rod(3, 5, 0, 6, 4, 39, 3.7, "tea"), rod(27, -3, 0, 23, -1, 25, 2.8, "wood"),
        rod(6, 3, 27, -14, 15, 44, 1.6, "wood"), rod(6, 3, 28, 25, 10, 42, 1.6, "tea"),
        oval(-22, -5, 33, 23, 19, 15, "moss"), oval(6, 4, 47, 28, 23, 17, "lime"), oval(29, -2, 30, 22, 18, 13, "moss"), oval(-2, 1, 18, 39, 27, 10, "moss"),
        box(-8, 30, 4, 31, 9, 4, "slate", 2), box(-8, 30, 9, 25, 6, 2, "tea", 1)
      ]);
      scene.place("east-court-grove", 1088, -390, 1.42, heading + 18);

      model("far-garden", [
        box(-18,9,5,15,13,5,"slate",2),box(-25,4,13,8,9,3,"ash"),
        rod(-10,2,0,-4,3,33,4,"wood"),rod(-5,2,23,-21,1,37,3,"tea"),
        rod(-3,2,28,22,7,36,3,"wood"),oval(3,3,42,31,20,10,"moss"),
        oval(-15,0,48,18,14,9,"lime"),oval(23,6,34,13,15,9,"moss"),
        oval(16,17,8,17,10,8,"moss")
      ]);
      scene.place("far-garden", 395, 609, 1.44, heading - 22);

      model("hill-garden", [
        box(3,-20,5,32,7,5,"slate"),box(-20,-20,14,9,9,4,"steel"),
        box(4,-20,11,15,6,1,"ash"),box(27,-11,4,6,15,4,"deep"),
        rod(13,5,0,9,2,24,3,"wood"),rod(10,3,19,17,4,34,2,"tea"),
        oval(17,5,37,14,15,16,"lime"),oval(4,2,23,16,13,14,"moss"),
        oval(-21,4,10,13,13,10,"moss"),oval(-14,6,13,9,10,9,"lime")
      ]);
      scene.place("hill-garden", 480, -527, 1.43, heading + 21);

      return {...scene, terrain: ground, name: this.name, description: this.description, hasMotion: false,
        drawEnemyFort(ctx, x, y, scale) {
          stamp(ctx, "prambanan-shiva-west", x + 41 * sine * scale, y - 41 * cosine * art.camera.pitch * scale, scale * fortScale);
        }
      };
    }
  });
})();
