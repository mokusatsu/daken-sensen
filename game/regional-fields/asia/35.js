"use strict";

(() => {
  const heading = battleArt.camera.heading,  fortScale = 1.69;
  const box = (x, y, z, rx, ry, rz, material, round = 0) =>
    `b ${x} ${y} ${z} ${rx} ${ry} ${rz} ${round} ${material}`;
  const oval = (x, y, z, rx, ry, rz, material) => `e ${x} ${y} ${z} ${rx} ${ry} ${rz} ${material}`;
  const rod = (x, y, z, ex, ey, ez, radius, material) =>
    `l ${x} ${y} ${z} ${ex} ${ey} ${ez} ${radius} ${material}`;
  const taper = (x, y, z, height, lower, upper, depth, material) =>
    `t ${x} ${y} ${z} ${height} ${lower} ${upper} ${depth} ${material}`;
  const clamp = (value, low, high) => Math.max(low, Math.min(high, value));
  const mod = (value, divisor) => ((value % divisor) + divisor) % divisor;

  // 東ゴープラ。低い門・厚い回廊・正面顔・横顔の小塔を重ね、単なる箱の城にしない。
  function bayonEastFace() {
    const b=box,o=oval;
    const parts=[
      b(0,-8,9,34,10,9,"stoneShade"),b(0,-7,19,35,12,1,"sandstoneGray"),
      b(0,-4,24,18,15,5,"stoneShade",4),b(0,-4,28,18,16,2,"sandstoneGray",5),
      b(0,-4,39,15,14,10,"sandstoneGray",6),b(0,-4,49,16,15,2,"stoneShade",6),
      b(0,-4,52,14,13,2,"sandstoneGray",5),b(0,-4,55,10,10,2,"sandstoneGray",4),
      b(0,-4,58,8,7,1,"sandstoneGray",3),o(0,-4,60,4,4,2,"stoneShade"),
      b(0,12,9,8,2,9,"ink"),b(0,9,20,16,6,2,"sandstoneGray"),
      b(0,7,23,13,6,1,"stoneShade"),b(0,7,25,10,5,1,"sandstoneGray"),
      o(0,10,38,10,5,11,"sandstoneGray"),o(-15,-4,38,5,10,11,"sandstoneGray"),
      b(0,16,33,6,1,1.4,"charcoal"),b(-21,-4,33,1,6,1.4,"charcoal"),
      o(0,16,38,2.5,4,4,"sandstoneGray"),o(-21,-4,38,4,2.5,4,"sandstoneGray")
    ];
    for(const d of [-1,1]){
      parts.push(b(11*d,9,9,4,5,9,"sandstoneGray"),b(11*d,9,3,5,6,3,"stoneShade"),
        b(d*26,-5,10,8,11,10,"sandstoneGray"),b(d*26,6,10,4,1,6,"charcoal"),
        b(d*26,-5,21,9,12,2,"stoneShade"),b(d*26,-5,25,7,10,2,"sandstoneGray",2),
        b(d*26,-6,29,6,7,2,"stoneShade",2),o(d*26,-6,32,4,5,3,"sandstoneGray"),
        o(d*6,16,41,3.6,2,1.9,"ink"),o(-21,-4+d*6,41,2,3.6,1.9,"ink"),
        b(d*6,14,44,5,1,1,"sandstoneGray"),b(-19,-4+d*6,44,1,5,1,"sandstoneGray"),
        o(11*d,10,38,2,2,7,"stoneShade"),o(-15,-4+11*d,38,2,2,7,"stoneShade"));
    }
    return parts;
  }

  function bayonTerrace() {
    const colors = {
      sandstone: "#a4937e", sunstone: "#c1af93", seam: "#625b4d", shadow: "#4f5147",
      laterite: "#795443", rubble: "#83765f", dust: "#b19d71", lichen: "#70834f",
      moss: "#52693f", grass: "#7f9253", leaf: "#3d613c", canopy: "#2f5038", root: "#62513a"
    };
    const walkableMaterials = new Set(Object.keys(colors));
    const {noise, hash} = createFieldTerrainGrid();
    const forestLobes = [
      [132, -492, 224, 132], [384, -484, 246, 164], [674, -505, 226, 148], [947, -452, 214, 170],
      [204, 494, 262, 150], [518, 474, 246, 178], [815, 506, 266, 165], [1034, 420, 168, 128]
    ];
    const weathered = (u, v, base, roughness = 1) => {
      const chip = hash(Math.floor((u + v * .23) / 6), Math.floor((v - u * .17) / 7));
      const fracture = noise((u - v * .18) / 41, (v + u * .11) / 37);
      if (chip < .045 * roughness) return "rubble";
      if (chip > 1 - .038 * roughness) return "dust";
      if (fracture < .13 * roughness) return "laterite";
      if (fracture > .91 && chip > .63) return "lichen";
      return base;
    };
    const forestCrown = (u, v, broad, fine) => {
      let crown = -Infinity;
      for (const [cx, cy, rx, ry] of forestLobes) {
        const lobe = 1 - ((u - cx) / rx) ** 2 - ((v - cy) / ry) ** 2;
        crown = Math.max(crown, lobe);
      }
      return crown > 0 ? crown * (.57 + broad * .27 + fine * .16) : crown;
    };
    function sample(u, v) {
      const side = Math.abs(v), broad = noise(u / 151, v / 127), fine = noise(u / 27, v / 29);
      const inBattle = u >= 44 && u <= 960 && side <= 200;
      // 東テラスの入口側は、格子ではなく高さの違う石段が崩れながら帯状に続く。
      if (u < 204 && side < 372) {
        const rise = clamp(Math.floor((184 - u) / 35), 0, 4) * 4;
        const warped = mod(u + 12 + Math.floor(noise(u / 23, v / 41) * 13), 35);
        const seam = warped < 3.5 || warped > 32;
        const shoulder = side > 278 ? "laterite" : side > 188 ? "sandstone" : "sunstone";
        return {z: side>205||u<42?rise:0, material: seam ? "seam" : weathered(u, v, shoulder, .78)};
      }
      // 戦闘帯は平坦に保ちながらも、砂岩の欠け・苔・砂で細かく不均一にする。
      if (inBattle) {
        if(side>150&&side<166)return {z:0,material:"laterite"};
        const joint=mod(u+Math.floor((v+10)/56)*32,88)<4||mod(v+10,56)<4;
        if(side<150&&joint)return {z:0,material:"rubble"};
        const edge = side > 166+fine*15;
        const base = edge ? (fine > .6 ? "moss" : "grass") : (fine > .93 ? "lichen" : side<62+broad*41&&u<680+fine*218?"sunstone":"sandstone");
        return {z: 0, material: weathered(u, v, base, edge ? .36 : .68)};
      }
      // 手前・奥の外周は地表そのものを重ねた樹冠の丘にし、林の厚みを画面まで出す。
      const crown = forestCrown(u,v,broad,fine)*.57+fine*.39+noise(u/43,v/46)*.25;
      if (side > 304 && !(v>0&&u<337&&side<459) && !(v<0&&u>310&&u<490&&side<389) && !(v>0&&u>370&&u<560&&side<409) && crown > .26) {
        const height = 4 * Math.floor(1 + Math.min(20, (crown-.24)*24*Math.min(1,(side-304)/90)));
        const material = crown > .79 ? "grass" : crown > .59 ? "moss" : crown > .45 ? "leaf" : "canopy";
        return {z: height, material};
      }
      const terrace = u >= 204 && u <= 1080 && side < 556;
      if (terrace) {
        const collapse = noise((u + v * .62) / 79, (v - u * .24) / 61);
        const scar = Math.abs(Math.sin(u * .034 + v * .019 + broad * 2.7));
        if (collapse < .15) return {z: 0, material: "rubble"};
        if (scar < .085 && fine > .42) return {z: 0, material: "seam"};
        if (side > 292) return {z: 0, material: weathered(u, v, fine > .54 ? "moss" : "grass", .7)};
        return {z: 0, material: weathered(u, v, collapse > .72 ? "lichen" : "sandstone", .96)};
      }
      const outer = side > 468 || u > 1030 || u < -24;
      if (outer) {
        const bramble = broad * .56 + fine * .44;
        return {z: 4 * Math.floor(Math.max(0, bramble - .35) * 8),
          material: bramble > .78 ? "canopy" : bramble > .55 ? "leaf" : bramble > .31 ? "moss" : "grass"};
      }
      return {z: 0, material: fine > .58 ? "moss" : "grass"};
    }
    const shades = [.78, .88, .95, 1, 1.07, 1.15, 1.23];
    return {
      base: "land", color: colors.sandstone, floorColor: colors.sandstone, colors, walkableMaterials, sample, features: [],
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
        return baked;
      },
    };
  }

  const terrain = bayonTerrace(), fort = bayonEastFace();
  registerRegionalField({
    country: "asia", id: 35, key: "cambodia", place: "カンボジア", name: "バイヨン東面の顔塔と石のテラス",
    site: "アンコール・トム中央、バイヨン寺院東門から東へ伸びる石テラス",
    landmark: "東ゴープラ上の石の顔塔、獅子像、ナーガ欄干",
    description: "東ゴープラの顔塔から、獅子とナーガの欄干に挟まれた石のテラスへ進む。中央の通路を戦闘用に平らに広げ、第三周壁の奥行きと外縁の樹冠を近づけた。東側の池跡と遠い濠橋はこの面には入れていない。",
    sources: [
      ["Hello Angkor のバイヨン案内", "https://helloangkor.com/attractions/bayon-pr/"],
      ["Renown Travel の東テラスと配置の解説", "https://www.renown-travel.com/cambodia/angkor/bayon.html"],
      ["UNESCO 世界遺産アンコール", "https://whc.unesco.org/en/list/668/"]
    ],
    terrain, fort, fortScale,
    build(art, {renderer, model, stamp, sceneryFrame}) {
      const ground = terrain.build(renderer, art.camera);
      const scene = createFieldScenery(ground, sceneryFrame, terrain.color, art.camera.pitch);
      model("bayon-east-face", fort);

      // 北側は長く残るナーガ、南側は二体の獅子と崩れた欄干で、同じ石列の複製にしない。
      model("bayon-north-naga", [
        box(0,0,2,35,8,2,"slate"),box(0,0,7,34,5,3,"tan"),
        rod(-31,0,12,20,0,12,3,"wood"),rod(18,0,12,26,0,24,4,"tea"),
        taper(26,0,21,12,6,14,.87,"tan"),
        oval(28,0,36,5,5,6,"tea"),box(33,0,37,1,2,1,"ink"),
        rod(26,-4,27,27,-10,33,4,"tea"),rod(26,4,27,27,10,33,4,"tea"),
        oval(30,-10,33,4,3,3,"tan"),oval(30,10,33,4,3,3,"tan")
      ]);
      model("bayon-south-lion", [
        box(0,0,2,34,13,2,"slate"),box(-10,0,5,22,11,2,"tan"),
        oval(-14,0,16,13,9,10,"tea"),oval(-21,0,25,10,10,11,"tan"),
        oval(-28,0,23,6,7,5,"wood"),oval(-32,0,25,3,4,2,"deep"),
        oval(-24,-7,29,2,2,2,"ink"),oval(-24,7,29,2,2,2,"ink"),
        oval(-17,-7,33,3,3,4,"tea"),oval(-17,7,33,3,3,4,"tea"),
        rod(-18,-6,17,-23,-7,8,3,"tan"),rod(-18,6,17,-23,7,8,3,"tan"),
        rod(-3,0,14,8,0,23,2,"tea"),oval(19,0,8,12,9,5,"slate")
      ]);
      model("bayon-north-gallery", [
        box(0,0,3,35,15,3,"slate",2),box(-8,0,7,27,13,1,"tea"),
        box(-27,0,19,7,10,11,"deep"),box(6,0,19,5,10,11,"deep"),
        box(-10,0,31,25,11,2,"tan"),box(-14,0,35,18,8,2,"slate"),
        box(-19,0,38,10,5,1,"tea"),box(22,-3,11,10,9,5,"clay"),
        rod(15,4,9,30,6,19,4,"tan"),oval(31,4,14,6,8,5,"moss")
      ]);
      model("bayon-south-collapse", [
        box(-21, 4, 5, 20, 14, 5, "clay", 3), box(17, -7, 7, 19, 12, 7, "slate", 3),
        oval(-28, -7, 11, 12, 10, 8, "tan"), oval(-4, 8, 9, 15, 12, 7, "tea"),
        box(24, 4, 17, 10, 8, 4, "tan", 1), box(1, -14, 15, 8, 7, 5, "clay", 1),
        rod(-7, -2, 8, -22, 13, 18, 1.65, "moss"), rod(15, -8, 13, 33, -17, 19, 1.3, "tea"),
        oval(35, -16, 20, 7, 6, 5, "moss"), oval(-39, 11, 9, 6, 5, 4, "moss")
      ]);
      // 外周の実木はすべて個別の枝振りにし、地形の樹冠スタックと重ねて密度を上げる。
      model("bayon-canopy", [
        rod(-25, -8, 0, -20, -5, 26, 3.1, "wood"), rod(-2, 4, 0, 1, 3, 38, 3.5, "tea"),
        rod(20, -5, 0, 17, -2, 24, 2.7, "wood"), rod(1, 3, 27, -16, 13, 43, 1.65, "wood"),
        rod(2, 2, 29, 21, 11, 40, 1.6, "tea"), oval(-21, -4, 33, 23, 19, 15, "moss"),
        oval(1, 4, 45, 27, 21, 17, "lime"), oval(25, -2, 30, 22, 18, 13, "moss"), oval(-4, 2, 20, 34, 25, 10, "moss")
      ]);
      model("bayon-root-wall", [
        box(-9,0,6,27,10,6,"slate",2),box(-18,0,15,19,11,3,"tan"),
        rod(11,3,0,2,0,46,6,"tea"),rod(5,0,25,-25,11,4,3,"wood"),
        rod(6,0,24,32,-9,1,4,"tea"),rod(3,0,30,-22,-3,44,4,"wood"),
        oval(-19,-4,48,21,16,11,"moss"),oval(5,1,54,19,21,15,"moss"),
        oval(18,10,49,15,13,8,"lime"),oval(-31,11,8,10,7,6,"lime")
      ]);
      model("bayon-palm", [
        rod(-9,2,0,-3,2,46,3,"tea"),oval(-3,2,47,8,7,6,"wood"),
        ...[[-31,6,42],[19,18,39],[6,-23,46],[-15,-12,59],[24,-8,53],[-4,21,57]].flatMap(([x,y,z])=>{
          const bend=[x*.54,y*.58,Math.max(51,z)+4];
          return [rod(-3,2,47,...bend,3,"moss"),rod(...bend,x,y,z,4,"lime")];
        }),
        oval(9,3,7,21,14,8,"moss"),oval(23,8,15,10,9,8,"lime")
      ]);
      model("bayon-fallen-trunk", [
        rod(-26,-4,0,-25,2,24,6,"wood"),rod(-25,1,20,-33,0,27,3,"tea"),
        rod(-18,2,10,29,-9,6,6,"tea"),rod(8,-4,8,18,6,18,2,"wood"),
        oval(-17,7,7,18,10,7,"moss"),oval(-29,-9,14,11,10,12,"lime"),
        taper(23,6,0,27,13,2,.83,"moss"),oval(32,7,9,10,9,8,"lime")
      ]);
      model("bayon-fig", [
        rod(0,0,0,-10,4,34,7,"tea"),rod(-10,4,29,25,0,39,4,"wood"),
        rod(17,1,37,19,1,0,2,"wood"),rod(23,1,36,27,0,8,1.5,"tea"),
        rod(-7,4,21,-24,2,6,4,"tea"),oval(1,3,43,35,21,12,"moss"),
        oval(-13,-4,51,21,16,9,"lime"),oval(-27,6,34,14,14,9,"moss"),
        oval(27,6,8,14,12,9,"moss")
      ]);
      model("bayon-stone-thicket", [
        box(16,3,5,15,12,5,"tea",2),box(18,3,13,10,9,3,"tan",1),
        rod(-21,1,0,-16,0,26,3,"wood"),rod(-20,1,8,-32,0,20,2,"tea"),
        oval(-29,1,22,12,12,10,"moss"),oval(-11,1,30,14,14,14,"lime"),
        oval(3,-5,19,13,9,11,"moss"),oval(16,13,6,21,6,6,"moss")
      ]);

      scene.place("bayon-north-naga", 222, -262, 2.48, heading + 90);
      scene.place("bayon-south-lion", 215, 375, 2.06, heading - 90);
      scene.place("bayon-north-gallery", 405, -324, 1.87, heading + 90);
      scene.place("bayon-south-collapse", 468, 365, 1.82, heading - 90);
      scene.place("bayon-canopy", 174, -455, 1.48, heading + 10);
      scene.place("bayon-root-wall", 510, -480, 1.52, heading - 8);
      scene.place("bayon-palm", 874, -454, 1.43, heading + 14);
      scene.place("bayon-fallen-trunk", 114, 552, 1.52, heading - 12);
      scene.place("bayon-fig", 640, 525, 1.59, heading + 9);
      scene.place("bayon-stone-thicket", 888, 565, 1.41, heading - 10);
      return {...scene, terrain: ground, name: this.name, description: this.description, hasMotion: false,
        drawEnemyFort(ctx, x, y, scale) {
          stamp(ctx, "bayon-east-face", x+Math.sin(heading*Math.PI/180)*31*scale, y-Math.cos(heading*Math.PI/180)*art.camera.pitch*31*scale, scale * fortScale);
        }
      };
    }
  });
})();
