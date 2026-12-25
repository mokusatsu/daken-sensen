"use strict";

(() => {
  const heading = battleArt.camera.heading,  fortScale = 1.76;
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
  const smooth = (a, b, value) => {
    const t = clamp((value - a) / (b - a), 0, 1);
    return t * t * (3 - 2 * t);
  };

  function dhammayangyi() {
    // 中央の方形核に四方の張り出しをつなぐ。頂上は失われたシカラの裾で止める。
    const p = [
      box(0,-6,2,32,26,2,"tea",3), box(0,-6,12,28,23,10,"clay",2),
      box(0,-6,22,30,25,2,"wood"), box(0,-6,25,29,24,1,"tan"),
      box(0,-6,28,25,21,2,"tea"), box(0,-6,31,23,19,1,"clay"),
      box(0,-6,34,20,16,2,"tea"), box(0,-6,37,17,13,1,"tan"),
      box(0,-6,40,15,11,2,"clay"), box(0,-6,43,11,8,1,"tea"),
      box(0,-6,46,7,6,2,"clay"), box(0,-6,49,5,4,1,"wood"),
      box(0,-29,11,10,6,11,"tea"), box(0,-30,24,9,4,3,"clay"),
      box(0,18,12,13,9,12,"clay"),box(0,20,24,15,9,2,"tea"),
      box(0,21,28,11,7,2,"clay"),oval(0,28,23,10,2,9,"tan"),
      box(0,28,9,7,2,9,"deep"),oval(0,29,17,7,1,7,"deep"),
      box(0,30,10,4,1,10,"ink"),oval(0,30,20,4,1,4,"ink")
    ];
    for(const sign of [-1,1]){
      const x=sign*31;
      p.push(box(x,-6,11,4,10,11,"tea"),box(x,-6,23,4,12,1,"tan"),
        box(x,-6,26,3,9,2,"clay"),box(x,-6,29,2,6,1,"tea"),
        box(sign*35,-6,9,0,4,8,"deep"),oval(sign*35,-6,16,.5,4,4,"deep"),
        box(sign*10,28,11,2,2,11,"tea"),box(sign*10,28,21,3,3,1,"tan"),
        box(sign*21,17,11,2,1,5,"wood"),box(sign*16,17,11,1,1,5,"wood"));
      for(const y of [-26,14]){
        p.push(box(sign*26,y,26,4,4,5,"tea"),taper(sign*26,y,31,10,4,1,1,"clay"),
          rod(sign*26,y,40,sign*26,y,44,1,"tan"));
      }
    }
    return p;
  }

  function baganPlain() {
    const colors = {
      road: "#b98c62", packed: "#c69c6b", dust: "#d8b883", furrow: "#a87951",
      loam: "#c18d59", clay: "#9f6548", brick: "#a65139", sun: "#cf8454",
      ash: "#7e5544", scar: "#735143", grass: "#9b9c55", stalk: "#aaa35a",
      scrub: "#6c813f", thorn: "#566d3d", leaf: "#798b43", shade: "#455d39"
    };
    const walkableMaterials = new Set(["road", "packed", "dust", "furrow", "loam", "clay", "brick", "sun", "grass", "stalk"]);
    const {noise, hash} = createFieldTerrainGrid();

    function sample(u, v) {
      const fine = noise(u / 37, v / 29), broad = noise((u + 180) / 176, (v - 40) / 147), grit = hash(u, v);
      const d = Math.abs(v);
      // 五重の段を降りた前庭。東外周の開口を広げ、両側の低い囲壁を残す。
      const rim = Math.min(350-u, 357-d, u+258);
      if(rim>=0 && (v>278||v< -213) && rim<25){
        const broken=16*fine+8*broad;
        const z=4*Math.floor((broken+(rim<5 ? 2:9)+(d<(v>0?309:245) ? 13:0))/4);
        return {z,material:grit>.86?"brick":rim<5?"ash":"clay"};
      }
      if(rim>0){
        const apron=Math.max(u-85,d-145);
        if(apron<0) return {z:0, material:apron>-12?"brick":(u+500)%24===0||v%16===0?"clay":"sun"};
        return {z:0, material:fine*.47+broad+.1*grit>.96?"loam":d<42?"packed":"dust"};
      }
      const bend = 70*Math.sin((u-342)/224)-.105*(u-342);
      const lane = Math.abs(v-bend)+19*(fine-.5)+7*grit;
      if(lane<68)return {z:0,material:lane<20||lane>53?"dust":"packed"};
      const fork=Math.abs(v+.73*(u-534)+18*Math.sin(u/81));
      if(u>528&&fork<28+6*fine)return {z:0,material:fork<19?"packed":"loam"};
      const scrub=noise((u+v)/43,(u-v)/53);
      const edge = Math.min(d-208,Math.max(u-359,d-364,-262-u));
      const canopy = smooth(0,88,edge)*(broad*.5+fine*.24+scrub*.42);
      if(canopy>.61){
        const top=4*Math.floor(26*(canopy-.58)+4*noise(v/16,u/19));
        return {z:top,material:canopy>.83?"leaf":scrub>.61?"scrub":"thorn"};
      }
      if(v>202){
        // 南側だけに耕作帯。畝は土手を越えず、斜行する農道に突き当たる。
        const slope = v-.37*u-318+29*broad;
        const ditch = u+.31*v-844;
        if(Math.abs(slope)<15||Math.abs(ditch)<11)return {z:4,material:"furrow"};
        if(slope>0 && ditch<0){
          const stalk = Math.abs((u+.31*v)%24)<8;
          return {z:stalk?4:0,material:stalk?"stalk":fine>.51?"loam":"grass"};
        }
        if(ditch>0&&slope<0)return {z:0,material:grit+fine>.97?"loam":"packed"};
      }
      const patch = fine*.25 + broad + grit*.12;
      return {z:0,material:patch>.83?"grass":patch>.67?"stalk":patch>.47?"loam":"dust"};
    }

    const shades = [.78, .88, .95, 1, 1.07, 1.15, 1.23];
    return {
      base: "land", color: colors.road, floorColor: colors.road, colors, walkableMaterials, sample, features: [],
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
          const dryWall = ["brick", "sun", "clay", "furrow", "scar"].includes(material);
          sides[index] = palette[dryWall ? "ash" : material] + (dryWall ? 2 : 1);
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

  const terrain = baganPlain(), fort = dhammayangyi();
  registerRegionalField({
    country: "asia", id: 32, key: "myanmar", place: "ミャンマー", name: "バガンのダンマヤンヂー寺院",
    site: "バガン中央平原、ダンマヤンヂー寺院の東入口と乾いた前庭",
    landmark: "段状の赤褐色煉瓦テラス、四隅の小塔、深い東面のアーチ入口",
    description: "ダンマヤンヂー寺院の東アーチから乾いた前庭へ出る。南の耕地区画と北の低い煉瓦遺構の間に、十列が通る砂土の平地を広げた。東側の囲壁を門の両脇に寄せて開口を広げ、平原と畑までの距離を縮めた。",
    sources: [
      ["世界遺産推薦書の寺院記録", "https://whc.unesco.org/document/166328#page=86"],
      ["四方の入口を示す平面図", "https://www.degruyterbrill.com/document/doi/10.1515/9780824874414-010/pdf#page=28"],
      ["寺院の輪郭", "https://www.openstreetmap.org/way/237941123"],
      ["ダンマヤンヂー寺院の外観", "https://commons.wikimedia.org/wiki/File:02f-Dhammayangyi_Temple_(NgnL)-10281.jpg"],
      ["バガン乾燥地帯の植生調査", "https://www.mdpi.com/2571-9408/2/4/170"]
    ],
    terrain, fort, fortScale,
    build(art, {renderer, model, stamp, sceneryFrame}) {
      const ground = terrain.build(renderer, art.camera);
      const scene = createFieldScenery(ground, sceneryFrame, terrain.color, art.camera.pitch);
      model("myanmar", fort);

      model("toddy-palm", [
        rod(0, 0, 0, -2, 2, 30, 2.5, "ash"),
        rod(-2, 2, 30, 4, 0, 48, 2.2, "clay"),
        oval(4, 0, 48, 8, 7, 5, "lime"),
        rod(4, 0, 48, -18, 3, 56, 3, "lime"),
        rod(-18, 3, 56, -27, 4, 43, 2.1, "moss"),
        rod(4, 0, 48, 23, -4, 53, 3, "lime"),
        rod(23, -4, 53, 31, -5, 39, 2.1, "moss"),
        rod(3, 0, 48, 2, 20, 55, 3.2, "moss"),
        rod(2, 20, 55, -1, 31, 42, 2.1, "lime"),
        rod(3, 0, 48, 6, -20, 55, 3.1, "lime"),
        rod(6, -20, 55, 10, -29, 42, 2.1, "moss")
      ]);
      scene.place("toddy-palm", 578, 410, 1.35, heading - 10);

      model("thorn-acacia", [
        rod(-8, 1, 0, -4, 3, 19, 3, "ash"),
        rod(-4, 3, 15, -20, 9, 29, 1.7, "ash"),
        rod(-4, 3, 15, 12, -9, 27, 1.7, "clay"),
        oval(-18, 8, 29, 17, 14, 10, "moss"),
        oval(7, -5, 27, 19, 16, 11, "lime"),
        oval(-3, 5, 36, 17, 15, 10, "moss"),
        oval(13, 7, 21, 11, 12, 7, "moss")
      ]);
      scene.place("thorn-acacia", 820, -330, 1.38, heading + 21);

      model("brick-stupa", [
        box(0, 0, 4, 18, 16, 4, "clay", 3),
        taper(0, 0, 8, 15, 15, 9, 1, "clay"),
        box(0, 0, 23, 10, 10, 4, "clay", 2),
        taper(0, 0, 27, 13, 10, 4, 1, "sun"),
        taper(0, 0, 40, 8, 4, 1.5, 1, "clay"),
        rod(0, 0, 48, 0, 0, 55, 1, "sun")
      ]);
      scene.place("brick-stupa", 590, -480, 1.19, heading + 28);

      model("weathered-ruin", [
        box(-12, 0, 6, 12, 10, 6, "clay", 2),
        box(13, 1, 5, 11, 9, 5, "clay", 3),
        box(-3, 3, 12, 19, 7, 3, "sun", 2),
        oval(-16, 8, 15, 7, 6, 7, "clay"),
        rod(11, -4, 9, 19, -8, 18, 1.5, "ash")
      ]);
      scene.place("weathered-ruin", 383, -301, 1.22, heading - 17);

      // 東門の両袖と南東隅の煉瓦積みは地形の壁頂に直接載せる。
      model("south-jamb",[box(0,0,3,12,10,3,"tea"),box(-2,0,8,9,8,3,"clay"),
        box(-5,0,12,6,6,2,"tea"),box(7,3,9,3,4,3,"tan")]);
      scene.place("south-jamb",338,296,1,heading);
      model("broken-return",[box(0,0,3,10,11,3,"clay"),box(-4,3,8,6,5,3,"tea")]);
      scene.place("broken-return",338,-227,1,heading);
      model("monastery-tamarind",[rod(0,0,0,5,0,29,3,"wood"),rod(4,0,15,-13,6,27,2,"tea"),
        oval(-15,4,27,15,14,11,"moss"),oval(10,1,36,19,17,16,"moss"),
        oval(21,-6,22,12,15,11,"lime"),oval(-6,-9,41,14,13,10,"lime")]);
      scene.place("monastery-tamarind",70,438,1.54,heading);
      model("jujube-thicket", [
        rod(-9, -2, 0, -5, 1, 15, 2.7, "ash"),
        rod(8, 4, 0, 11, 1, 14, 2.5, "clay"),
        oval(-12, 0, 16, 18, 16, 10, "moss"),
        oval(11, 3, 15, 17, 16, 11, "lime"),
        oval(-2, -10, 23, 15, 13, 9, "moss"),
        oval(18, 10, 10, 10, 12, 7, "moss")
      ]);
      scene.place("jujube-thicket", 505, 616, 1.57, heading + 35);

      model("field-boundary", [
        box(0, 0, 3, 34, 7, 3, "tan", 3),
        box(-18, 6, 7, 13, 4, 2, "moss", 2),
        oval(16, -3, 7, 12, 8, 6, "lime"),
        rod(-24, 1, 5, -30, 6, 14, 1.7, "moss")
      ]);
      scene.place("field-boundary", 750, 304, 1.25, heading + 17);

      model("north-acacia-grove", [
        rod(-10,0,0,-5,2,14,2,"wood"),rod(-5,2,12,-22,4,23,1.4,"tea"),
        rod(-5,2,12,8,-6,22,2,"wood"),rod(8,-6,22,25,-8,27,1.3,"wood"),
        rod(12,0,0,20,3,16,1.8,"tea"),rod(20,3,14,31,6,21,1,"wood"),
        oval(-14,4,25,21,11,5,"moss"),oval(6,-6,26,16,11,6,"lime"),
        oval(22,7,18,12,9,5,"moss"),oval(-15,0,6,13,11,5,"moss")
      ]);
      scene.place("north-acacia-grove", 1022, -282, 1.49, heading + 16);

      model("palm-understory", [
        rod(-10, 1, 0, -7, -1, 17, 2.2, "ash"),
        rod(12, -5, 0, 16, -3, 15, 2.1, "clay"),
        oval(-12, 4, 16, 16, 14, 9, "moss"),
        oval(13, -5, 17, 18, 15, 10, "lime"),
        oval(2, 10, 11, 20, 17, 8, "moss"),
        rod(2, 2, 17, -10, 22, 23, 2.2, "lime"),
        rod(2, 2, 17, 20, 19, 22, 2.1, "moss")
      ]);
      scene.place("palm-understory", 455, 738, 1.32, heading - 20);

      model("dry-fig", [
        rod(0, 0, 0, 6, 2, 24, 3.5, "ash"),
        rod(6, 2, 18, -11, 9, 33, 2, "clay"),
        rod(6, 2, 18, 20, -4, 31, 2.2, "clay"),
        oval(-10, 8, 33, 18, 16, 11, "moss"),
        oval(19, -4, 29, 19, 17, 11, "lime"),
        oval(4, 2, 42, 18, 17, 10, "moss")
      ]);
      scene.place("dry-fig", 895, -405, 1.29, heading + 11);

      return {...scene, terrain: ground, name: this.name, description: this.description, hasMotion: false,
        drawEnemyFort(ctx, x, y, scale) {
          stamp(ctx, "myanmar", x + 34 * fortScale * sine * scale, y - 34 * fortScale * cosine * art.camera.pitch * scale, scale * fortScale);
        }
      };
    }
  });
})();
