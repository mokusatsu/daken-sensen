"use strict";

(() => {
  const heading = battleArt.camera.heading,  fortScale = 1.58;
  const yaw = heading * Math.PI / 180, sine = Math.sin(yaw), cosine = Math.cos(yaw);
  const box = (x, y, z, rx, ry, rz, material, round = 0) =>
    `b ${x} ${y} ${z} ${rx} ${ry} ${rz} ${round} ${material}`;
  const oval = (x, y, z, rx, ry, rz, material) => `e ${x} ${y} ${z} ${rx} ${ry} ${rz} ${material}`;
  const rod = (x, y, z, ex, ey, ez, radius, material) =>
    `l ${x} ${y} ${z} ${ex} ${ey} ${ez} ${radius} ${material}`;
  const taper = (x, y, z, height, lower, upper, depth, material) =>
    `t ${x} ${y} ${z} ${height} ${lower} ${upper} ${depth} ${material}`;
  const clamp = (value, low, high) => Math.max(low, Math.min(high, value));

  // 三層の金の基壇を太く取り、西門の白い両脇と小塔群を同じ断面に重ねる。
  // すべての足元を敷居より内側に収め、開口の前には何も置かない。
  function thatLuangGate() {
    return [
      box(0, -18, 2, 33, 16, 2, "tan", 3),
      box(0, -18, 5.5, 29, 14, 1.8, "gold", 2),
      box(0, -18, 8.5, 25, 12, 1.6, "tan", 2),
      box(0, -18, 11, 21, 10, 1.3, "gold", 2),
      // 蓮蕾形の胴は、裾・ふくらみ・肩・細い先端を別にして段差を見せる。
      taper(0, -18, 12, 8, 17, 15, 1, "gold"),
      taper(0, -18, 20, 7, 15, 13, 1, "gold"),
      oval(0, -18, 29, 13, 13, 8, "gold"),
      taper(0, -18, 36, 11, 9, 3.2, 1, "gold"),
      taper(0, -18, 47, 8, 3.2, 1.1, 1, "gold"),
      rod(0, -18, 55, 0, -18, 59, .65, "gold"),
      oval(0, -18, 59, 1.15, 1.15, 1.25, "gold"),
      // 西門から見える小塔は、同じ本数を並べず高さと胴を変えて基壇に沿わせる。
      taper(-27, -26, 7, 8, 4.5, 1.3, 1, "gold"),
      taper(-19, -29, 6, 7, 4.2, 1.8, 1, "tan"),
      taper(-9, -29, 6, 6, 3.8, 1.1, 1, "gold"),
      taper(10, -29, 6, 7, 4.1, 1.4, 1, "tan"),
      taper(20, -28, 7, 8, 4.6, 1.5, 1, "gold"),
      taper(28, -23, 6, 7, 4, 1.2, 1, "tan"),
      taper(-29, -8, 6, 6, 3.8, 1.1, 1, "gold"),
      taper(29, -8, 7, 8, 4.4, 1.4, 1, "gold"),
      // 西門の白いアーチとナーガの欄干。
      box(0,2,6,32,3,6,"iv"),box(0,2,13,33,4,1,"clay"),
      box(0,5,9,11,4,9,"iv"),box(0,10,5,6,1,5,"deep"),oval(0,10,10,6,1,5,"deep"),
      box(0,5,19,13,6,1,"wood"),box(0,5,21,10,5,1,"clay"),
      box(0,5,23,6,4,1,"gold"),rod(-11,8,2,-13,14,4,1.6,"moss"),
      rod(11,8,2,13,14,4,1.6,"moss"),oval(-13,14,6,2,2,3,"gold"),oval(13,14,6,2,2,3,"gold"),
      taper(-20,-5,9,14,4,1,1,"gold"),taper(20,-5,9,14,4,1,1,"gold")
    ];
  }

  // 芝の縁、赤褐色の祭礼広場、門から延びる淡い石帯を同じ平面に載せる。
  // レーン領域はすべて同じ高さの歩行面で、石・芝・植え込みは両側にとどめる。
  function precinctTerrain() {
    const colors = {
      court: "#bd875d", tile: "#d4a36e", worn: "#aa7352", pale: "#e1c087",
      grass: "#839653", lawn: "#a4ad62", hedge: "#657a42", soil: "#9a7650",
      brick: "#9f5d43", path: "#c99562", edge: "#806449", leaf: "#607341",
    };
    const walkableMaterials = new Set(["pale","court","tile","worn","path","brick","grass","lawn"]);
    const {noise,hash} = createFieldTerrainGrid();
    function sample(u,v) {
      const d=Math.abs(v), grain=hash(u,v), turf=noise(u/37,v/38), grove=noise(u/98,v/69);
      // 西門から王像の前へ扇状に広がる祭礼広場。帯の両側は淡い石の縁。
      const plaza=d-Math.min(328,210+.21*Math.max(0,u));
      const terrace=Math.max(Math.abs(u-396)-120,d-462);
      if(u<44&&d>48&&d<425&&u>16)
        return {z:u>23&&u<38?22:16,material:u<24?"worn":"brick"};
      if((plaza<0&&u<756)||terrace<0||d<197){
        const radius=Math.hypot(u-394,v-288);
        if(radius<77)return {z:0,material:radius>58?"brick":"pale"};
        if((plaza>-14&&terrace>=0&&u<756)||terrace> -10&&plaza>=0&&u<756)
          return {z:0,material:"brick"};
        // 西門前の敷石を王像の石壇まで斜めに延ばす。
        const processional=Math.abs(v-.84*(u-50));
        if(u>48&&u<405&&processional<48)return {z:0,material:processional>37?"tile":"pale"};
        if(u<=114&&d<91)return {z:0,material:"pale"};
        const wear=grove*.37+turf*.23+grain*.4;
        return {z:0,material:wear>.77?"tile":wear<.23?"worn":"court"};
      }
      const sideAisle=Math.min(Math.abs(u-162),Math.abs(u-954),Math.abs(d-491));
      if(u<273&&v>307&&v<460)return {z:0,material:grain>.82?"path":"tile"};
      if(sideAisle<29 || u>730&&d<229)return {z:0,material:grain>.74?"worn":"tile"};
      // 斜行する道の外は木立。小径と堂の足元で植生を切る。
      const altar=Math.max(Math.abs(u-182)-113,Math.abs(v-387)-69);
      const south=Math.max(Math.abs(u-500)-150,Math.abs(v+392)-75);
      if(Math.min(altar,south)<0)return {z:0,material:grain>.6?"tile":"worn"};
      const bow=Math.abs(Math.hypot((u-736)*.85,d-353)-92);
      if(bow<13)return {z:4,material:"hedge"};
      const border=Math.max(d-470, u-1050, 90-u);
      if(border>0&&d>267&&sideAisle>29){
        const h=Math.min(1,border/77)*grove*.6+turf*.54+.21*noise(v/14,u/19);
        if(h>.43) return {z:4*Math.floor(Math.min(1,border/64)*(h-.4)*24),
          material:h>.91?"grass":h>.74?"hedge":"leaf"};
      }
      return {z:0,material:turf+.19*grain>.73?"lawn":"grass"};
    }
    const shades = [.78, .88, .95, 1, 1.07, 1.15, 1.23];
    return {
      base: "land", color: colors.court, floorColor: colors.court, colors, walkableMaterials, sample, features: [],
      isWater() { return false; },
      build(renderer, camera) {
        const grid = createFieldTerrainGrid(412, 3.5);
        const {cell, half, width, area} = grid, origin = 16;
        const palette = {}, values = {}, names = [];
        for (const [name, hex] of Object.entries(colors)) {
          const rgb = Number.parseInt(hex.slice(1), 16), channels = [rgb >> 16, rgb >> 8 & 255, rgb & 255];
          values[name] = shades.map(shade => channels.reduce((out, channel) =>
            (out << 8) | Math.min(255, Math.round(channel * shade)), 0));
          const start = palette[name] = grid.ramp(...values[name]);
          values[name].forEach((_, index) => { names[start + index] = name; });
        }
        let highest=origin;
        const heights = new Uint8Array(area), tops = new Uint8Array(area), sides = new Uint8Array(area);
        for (let row = 0; row < width; row++) for (let column = 0; column < width; column++) {
          const index = row * width + column, u = 500 + (row - half) * cell, v = (half - column) * cell;
          const {material,z} = sample(u, v);
          heights[index] = origin+Math.round(z/cell);
          highest=Math.max(highest,heights[index]);
          tops[index] = palette[material];
        }
        for (let row = 0; row < width; row++) for (let column = 0; column < width; column++) {
          const index = row * width + column, material = names[tops[index]];
          const fleck=hash(column,row);
          tops[index]+=fleck<.1?2:fleck>.9?4:3;
          sides[index] = palette[material] + 1;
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
      },
    };
  }

  const terrain = precinctTerrain();
  const fort = thatLuangGate();

  registerRegionalField({
    country: "asia", id: 34, key: "laos", place: "ラオス",
    name: "ビエンチャンのパー・タート・ルアン西門",
    site: "ビエンチャン、パー・タート・ルアン内郭の西門と西側広場",
    landmark: "パー・タート・ルアンの金色の主塔と内郭西門",
    description: "内郭西門から西南西の祭礼広場へ出る。低い白い門と短いナーガ像の奥に、三段の基壇を持つ金の蓮蕾形主塔が立つ。西側の王像は通行帯の北側へ寄せ、北・南の寺院と庭園は内郭を囲む低い景観として距離を縮めた。",
    sources: [
      ["ラオス観光案内｜タート・ルアン", "https://www.tourismlaos.org/central-provinces/vientiane-capital/"],
      ["World Bank｜タート・ルアンの正面外観", "https://documents1.worldbank.org/curated/en/099225106302256631/pdf/P17506006af0be0490b40501cef164b6094.pdf#page=22"],
      ["Wikimedia Commons｜西側から見た王像と主塔", "https://commons.wikimedia.org/wiki/File:Vientiane_-_Pha_That_Luang_-_0001.jpg"],
      ["Wikimedia Commons｜門階段のナーガ像", "https://commons.wikimedia.org/wiki/File:20171118_Pha_That_Luang_Vientiane_3184_DxO.jpg"],
      ["OpenStreetMap｜パー・タート・ルアン内郭", "https://www.openstreetmap.org/relation/273288"],
      ["OpenStreetMap｜西門", "https://www.openstreetmap.org/node/670442298"],
    ],
    terrain, fort, fortScale,
    build(art, {renderer, model, stamp, sceneryFrame}) {
      const ground = terrain.build(renderer, art.camera);
      const scene = createFieldScenery(ground, sceneryFrame, terrain.color, art.camera.pitch);
      model("that-luang", fort);

      // 北側のワット・タート・ルアン・ヌア。前堂・母屋・袖廊を一続きにする。
      model("nua-vihara", [
        box(0, 0, 7, 39, 15, 7, "iv", 2), box(0, 0, 14.5, 42, 18, 1.1, "tan", 1),
        box(0, 0, 16.5, 38, 14, 1.3, "clay", 2), box(0, 0, 18.8, 31, 10, 1.1, "clay", 1),
        box(-31, -14, 6, 10, 11, 6, "iv", 2), box(-31, -14, 12.7, 12, 13, 1, "tan", 1),
        box(-31, -14, 14.7, 9, 10, 1.2, "deep", 1),
        box(29, 12, 6, 9, 10, 6, "iv", 2), box(29, 12, 12.5, 11, 12, 1, "tan", 1),
        box(29, 12, 14.4, 8, 9, 1.1, "clay", 1),
        box(-22, 16, 8, 2, 2, 8, "gold"), box(-8, 16, 8, 2, 2, 8, "gold"),
        box(8, 16, 8, 2, 2, 8, "gold"), box(23, 16, 8, 2, 2, 8, "gold"),
        box(0,0,22,29,8,2,"red"),box(0,0,25,27,5,1,"clay"),box(0,0,28,27,2,2,"gold"),
        rod(-26,0,29,-32,0,35,1.35,"gold"),rod(26,0,29,32,0,35,1.35,"gold"),
        box(0, 17, 6, 7, 2, 6, "deep"), oval(0, 17, 12, 7, 2, 6, "deep"),
      ]);
      // 南側の寺院は、低い本堂から袖の講堂へ折れる屋根線にする。
      model("tai-hall", [
        box(-8, 0, 6, 35, 13, 6, "iv", 3), box(-8, 0, 12.8, 37, 15, 1.1, "tan", 1),
        box(-8, 0, 14.8, 33, 12, 1.4, "clay", 2), box(-8, 0, 17, 27, 8, 1.1, "deep", 1),
        box(30, -12, 5, 10, 25, 5, "iv", 2), box(30, -12, 10.5, 12, 27, 1, "tan", 1),
        box(30, -12, 12.2, 9, 22, 1.1, "clay", 1),
        box(-28, 13, 7, 2, 2, 7, "gold"), box(-14, 13, 7, 2, 2, 7, "gold"),
        box(0, 13, 7, 2, 2, 7, "gold"), box(14, 13, 7, 2, 2, 7, "gold"),
        box(-8, 14, 5, 7, 2, 5, "deep"),box(-7,0,20,25,6,2,"red"),box(-7,0,23,25,3,1,"wood"),
        rod(-33,0,26,19,0,26,1,"gold"),rod(19,0,26,24,0,31,1,"gold"),
        box(30,-12,15,7,18,2,"red"),box(30,-12,18,3,16,1,"gold"),
      ]);
      // 門外で主塔を向くセーターティラート像。石の台座と座像の輪郭を分ける。
      model("setthathirath", [
        box(0, 0, 3, 15, 12, 3, "ash", 2), box(0, 0, 6.5, 11, 9, 1.4, "tan", 1),
        box(0, 0, 10, 7, 6, 3, "gold", 2), oval(0, 0, 16, 5.5, 4.5, 6, "deep"),
        oval(0, -1, 24, 3.2, 3.2, 3.8, "deep"), rod(-3, 2, 18, 8, 7, 28, 1.05, "gold"),
        box(-6, 2, 15, 3, 5, 2.2, "deep"), box(6, 2, 15, 3, 5, 2.2, "deep"),
      ]);
      model("frangipani", [
        rod(0, 0, 0, 1, -1, 17, 2.3, "wood"), rod(1, -1, 14, -12, 3, 27, 1.3, "wood"),
        rod(1, -1, 14, 13, 5, 26, 1.35, "wood"), rod(1, -1, 14, 4, -13, 25, 1.2, "wood"),
        oval(-11, 4, 28, 15, 12, 10, "moss"), oval(14, 5, 27, 16, 13, 11, "lime"),
        oval(5, -13, 27, 13, 11, 9, "moss"), oval(-2, 1, 36, 14, 13, 8, "lime"),
      ]);
      model("fan-palm", [
        rod(0, 0, 0, -3, 2, 31, 2.5, "tea"), rod(-3, 2, 30, -22, 4, 42, 1.9, "moss"),
        rod(-3, 2, 30, 17, 10, 43, 2, "lime"), rod(-3, 2, 30, -3, -20, 45, 2, "moss"),
        rod(-3, 2, 30, 21, -9, 40, 1.8, "lime"), rod(-3, 2, 30, -23, -11, 39, 1.8, "moss"),
        oval(-3,2,31,5,5,4,"gold"),oval(-18,5,41,10,8,7,"moss"),
        oval(12,9,40,10,10,7,"lime"),oval(-4,-14,43,10,8,7,"moss"),
        oval(-16,-9,37,12,6,6,"lime"),oval(17,-9,39,9,9,5,"moss"),
        rod(-3,1,32,-5,2,48,3,"moss"),oval(-5,2,49,8,6,8,"lime"),
      ]);
      model("bodhi-grove", [
        rod(-9, 1, 0, -6, 0, 18, 2.1, "wood"), rod(7, -3, 0, 8, -2, 21, 2.6, "tea"),
        rod(-6, 0, 15, -19, 6, 29, 1.3, "wood"), rod(8, -2, 18, 22, -5, 31, 1.5, "tea"),
        oval(-17, 5, 30, 17, 15, 12, "moss"), oval(18, -4, 32, 18, 15, 13, "lime"),
        oval(-1, -5, 37, 19, 16, 13, "moss"), oval(3, 5, 44, 14, 14, 9, "lime"),
      ]);
      // 北庭は小高い樹冠、南庭は低木と背の低いヤシを混ぜ、同じ樹列にしない。
      model("north-garden-grove", [
        rod(-18, -8, 0, -14, -6, 19, 2, "wood"), rod(3, 5, 0, 4, 5, 24, 2.4, "tea"),
        rod(20, -3, 0, 17, -2, 16, 1.8, "wood"), rod(4, 5, 19, -7, 9, 31, 1.2, "wood"),
        oval(-17, -5, 26, 15, 13, 10, "moss"), oval(2, 8, 33, 19, 16, 12, "lime"),
        oval(19, -2, 23, 13, 12, 9, "moss"), oval(-5, 7, 39, 14, 13, 8, "lime"),
        oval(-30, 4, 8, 11, 9, 7, "moss"), oval(31, 5, 9, 12, 10, 7, "lime"),
      ]);
      model("south-garden-grove", [
        rod(-16, 4, 0, -12, 4, 14, 2.1, "tea"), rod(12, -5, 0, 12, -4, 24, 2.2, "wood"),
        rod(12, -4, 23, -3, -7, 32, 1.35, "moss"), rod(12, -4, 23, 27, 1, 31, 1.35, "lime"),
        rod(12, -4, 23, 15, -22, 34, 1.3, "moss"), oval(-16, 4, 20, 16, 14, 10, "moss"),
        oval(-2, 1, 30, 15, 14, 9, "lime"), oval(27, 1, 10, 15, 12, 8, "moss"),
        oval(0, -19, 9, 13, 11, 7, "lime"),
      ]);
      model("flower-court", [
        box(0, 0, 1.5, 20, 11, 1.5, "tan", 3), oval(-10, -2, 4, 10, 7, 4, "moss"),
        oval(8, 3, 5, 12, 8, 5, "lime"), oval(0, -4, 6, 8, 6, 4, "pink"),
        oval(-15, 3, 6, 5, 5, 3, "gold"), oval(15, -1, 7, 6, 5, 3, "red"),
      ]);
      model("incense-pavilion", [
        box(0, 0, 3, 15, 11, 3, "tan", 2), box(0, 0, 9, 12, 8, 5, "iv", 2),
        box(-9, -6, 12, 1.2, 1.2, 8, "gold"), box(9, -6, 12, 1.2, 1.2, 8, "gold"),
        box(-9, 6, 12, 1.2, 1.2, 8, "gold"), box(9, 6, 12, 1.2, 1.2, 8, "gold"),
        taper(0, 0, 17, 7, 17, 2.5, .8, "deep"), rod(0, 0, 20, 0, 0, 25, .55, "gold"),
      ]);
      const place = (name, u, v, size, angle = heading, stretch = 1) =>
        scene.place(name, u, v, size, angle, undefined, stretch);

      // 広場の北側（+v）と南側（-v）は回廊、庭、樹冠を塊として置き、中央通路を空ける。
      place("nua-vihara",178,383,1.74,heading+90);
      place("setthathirath",394,288,1.5,heading+180);
      place("flower-court",565,288,1.38,heading+90);
      place("north-garden-grove",725,381,1.42);
      place("fan-palm",934,449,1.96);
      place("tai-hall",479,-393,1.92,heading-90);
      place("south-garden-grove",715,-379,1.58);
      place("frangipani",977,-341,1.74);
      place("bodhi-grove",369,574,1.75);
      place("incense-pavilion",214,-402,1.63);
      return {...scene, terrain: ground, name: this.name, description: this.description, hasMotion: false,
        drawEnemyFort(ctx, x, y, scale) {
          stamp(ctx, "that-luang", x + 25 * sine * scale, y - 25 * cosine * art.camera.pitch * scale, scale * fortScale);
        },
      };
    },
  });
})();
