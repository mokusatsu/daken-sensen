"use strict";

(() => {
  const heading = battleArt.camera.heading,  fortScale = 1.58;
  const yaw = heading * Math.PI / 180, sine = Math.sin(yaw), cosine = Math.cos(yaw);
  const box = (x, y, z, rx, ry, rz, material, round = 0) =>
    `b ${x} ${y} ${z} ${rx} ${ry} ${rz} ${round} ${material}`;
  const oval = (x, y, z, rx, ry, rz, material) =>
    `e ${x} ${y} ${z} ${rx} ${ry} ${rz} ${material}`;
  const rod = (x, y, z, ex, ey, ez, radius, material) =>
    `l ${x} ${y} ${z} ${ex} ${ey} ${ez} ${radius} ${material}`;
  const clamp = (value, low, high) => Math.max(low, Math.min(high, value));
  const smooth = (a, b, value) => {
    const t = clamp((value - a) / (b - a), 0, 1);
    return t * t * (3 - 2 * t);
  };
  const wrap = (value, period) => ((value % period) + period) % period;

  // バレは石の礎、四本の柱、床下、壁、層のある急勾配屋根を順に積む。
  // 正面（+y）の梯子台だけを空け、敵拠点の敷居につなげる。
  function ifugaoBale() {
    const parts = [
      oval(-18, -10, 2, 5.2, 5.2, 2, "slate"), oval(18, -10, 2, 5, 5, 2, "slate"),
      oval(-18, 10, 2, 5.1, 5.1, 2, "slate"), oval(18, 10, 2, 5, 5, 2, "slate"),
      rod(-18, -10, 4, -17, -10, 28, 2.45, "wood"),
      rod(18, -10, 4, 17, -10, 28, 2.35, "wood"),
      rod(-18, 10, 4, -17, 10, 28, 2.4, "tea"),
      rod(18, 10, 4, 17, 10, 28, 2.3, "tea"),
      rod(-22, -11, 25, 22, -11, 25, 1.35, "wood"),
      rod(-22, 11, 25, 22, 11, 25, 1.35, "wood"),
      rod(-20, -13, 28, 20, -13, 28, 1.2, "tea"),
      box(0, 0, 27, 23, 15, 2.2, "wood", 1),
      box(0, -7, 34, 20, 7, 6, "tea", 1),
      box(-15, 7, 34, 4, 1.6, 6, "tea", 1),
      box(15, 7, 34, 4, 1.6, 6, "tea", 1),
      box(-8, 7, 34, 2.2, 1.5, 6, "wood", 1),
      box(8, 7, 34, 2.2, 1.5, 6, "wood", 1),
      box(0, 7, 31, 6, 1.2, 3.2, "deep", 1),
      box(0, 15, 23, 9, 4, 1.8, "wood", 1),
      box(0, 19, 17, 7, 3, 1.6, "tan", 1),
      box(0, 22, 12, 6, 2.4, 1.4, "tan", 1),
      rod(-5, 23, 3, -5, 13, 24, 1.15, "wood"),
      rod(5, 23, 3, 5, 13, 24, 1.15, "wood"),
      rod(-5, 20, 9, 5, 20, 9, .82, "tan"),
      rod(-5, 17, 14, 5, 17, 14, .82, "tan"),
      rod(-5, 14, 19, 5, 14, 19, .82, "tan")
    ];
    for (let level = 0; level < 16; level++) {
      const t = level / 15;
      const width = 26.5 - 12.7 * t;
      const depth = 19 - 13.1 * Math.pow(t, .83);
      const material = level < 2 ? "wood" : level < 5 ? "tea" : level>=12 ? "sun" : "tan";
      parts.push(box(0, -2, 40 + level * 1.12, width, depth, 1.18, material, .8));
    }
    parts.push(
      box(0, -2, 58.2, 12, 3, 1.1, "tea", 1),
      rod(0, -2, 59, 0, -2, 62, .72, "wood"),
      rod(-22, -9, 28, -27, -9, 31, 1.1, "tea"),
      rod(22, -9, 28, 27, -9, 31, 1.1, "tea")
    );
    return parts;
  }

  function batadTerraces() {
    const colors = {
      path: "#b69d72", packed: "#c7af7b", stone: "#8a7b64", wall: "#685f4d",
      mud: "#a98761", bank: "#7b7454", rice: "#7f9a4f", seedlings: "#9dbd67",
      grass: "#779a56", fern: "#618448", shrub: "#4e7142", forest: "#385d3e",
      canopy: "#486f42", shadow: "#35543b", water: "#5e9e9a", deepwater: "#467f82",
      reflection: "#a2d7c4", reed: "#769259", earth: "#a68b61", moss: "#71874d"
    };
    const wet = new Set(["water", "deepwater", "reflection"]);
    const walkableMaterials = new Set([
      "path", "packed", "stone", "mud", "bank", "rice", "seedlings", "grass", "fern", "earth", "moss"
    ]);
    const {noise, hash} = createFieldTerrainGrid();

    function sample(u,v){
      const d=Math.abs(v), n=noise(u/49,v/41), w=noise(u/147,v/115), f=noise(u/21,v/18);
      const center=24*Math.sin((u-105)/132)+9*Math.sin(u/58);
      const lane=Math.abs(v-center), width=39+n*16+Math.max(0,235-u)*.23;
      if(lane<width&&u<1250)return {z:0,material:lane>width-9?"mud":f>.7?"path":"packed"};
      // アワ側へ張り出す段田。盆地の底を中心に、畦を放射状の短い畔で閉じる。
      const x=(u-45)*.628,y=v-37*Math.cos(u/192);
      const angle=Math.atan2(y,x);
      const r=Math.hypot(x,y)+21*Math.sin(4*angle)+14*Math.sin(7*angle)+30*w+8*f;
      const village=Math.hypot((u-124)*.96,v*.66)<303+n*22;
      if(village)return {z:0,material:lane<width+13?"earth":w+n>.99?"grass":f>.55?"moss":"fern"};
      const edges=[0,287,371,475,547,658,741,832,922];
      const level=edges.findIndex(a=>a>r);
      if(level<0||d>627+41*w||u< -190){
        const h=n*.54+f*.21+w*.47;
        return {z:4*Math.round((14+19*h)*Math.min(1,Math.max(0,(d-208)/210))),material:h>.83?"fern":h>.58?"canopy":"forest"};
      }
      const seam=Math.min(edges[level]-r,r-edges[level-1]);
      const radial=(angle+.42*Math.sin(level*1.61))*(level+1.2)+n*.12;
      const bank=Math.abs(radial-Math.round(radial))*95;
      const z=d<=216?0:4*Math.round((level-1)*(v<0?4:2.7)*Math.min(1,Math.max(0,(d-215)/142)));
      if(seam<12||bank<5.5)return {z,material:seam<6?"stone":"bank"};
      // 谷筋に沿って水を引く区画と、乾きやすい尾根側を畦単位で分ける。
      const plot=Math.round(radial);
      const valley=v<0 ? (level<=5 ? plot>=-9 : plot>=-4&&plot<=0)
                       : (level===5||level===6)&&plot<10;
      const inlet=v<0? u<664||d<348 : u<779&&u>366;
      if(d>262&&d<560&&inlet&&valley&&u>333&&u<992){
        const glint=seam<17&&f>.58||f>.86;
        return {z:z-4,material:glint?"reflection":w>.52?"water":"deepwater"};
      }
      const mature=v>0 ? level>=6||plot>8 : level===4||d>434;
      return {z,material:f>.85?"grass":mature?"rice":"seedlings"};
    }

    const shades = [.78, .88, .95, 1, 1.07, 1.15, 1.23];
    return {
      base: "land", color: colors.packed, floorColor: colors.packed, colors, walkableMaterials, sample, features: [],
      isWater(u, v) { return wet.has(sample(u, v).material); },
      build(renderer, camera) {
        const grid = createFieldTerrainGrid(412, 3.5);
        const {cell, half, width, area} = grid, origin = 22;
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
          sides[index] = palette[wet.has(material) ? "bank" : (["wall", "stone", "bank"].includes(material) ? "wall" : material)] + 1;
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
      }
    };
  }

  const terrain = batadTerraces(), fort = ifugaoBale();
  registerRegionalField({
    country: "asia", id: 40, key: "philippines", place: "フィリピン", name: "バタッド棚田とイフガオのバレ",
    site: "ルソン島イフガオ州バナウエ町バタッド、半円形の棚田と盆地底の村",
    landmark: "石・土の畦壁を持つ棚田、急勾配の茅葺き高床家屋バレ、四本の木柱と石礎",
    description: "バタッドの盆地底にある村から東北東の畦道を上る。敵拠点のバレは石の礎と四柱を棚田の最下段へ接続し、北側には長く弧を描く石垣田と山林、南側には短い段田と沢筋を置いた。現地の巨大な半円形は、十列が通る村道と畦道を残す範囲に圧縮している。",
    sources: [
      ["UNESCO: Rice Terraces of the Philippine Cordilleras", "https://whc.unesco.org/en/list/722/"],
      ["フィリピン観光省: Batad Rice Terraces", "https://philippines.travel/spots/batad-terraces/index"],
      ["フィリピン国立博物館: Architecture and Furniture", "https://www.nationalmuseum.gov.ph/our-collections/ethnology/architecture-and-furniture/"],
      ["フィリピン政府 eTourism: Banaue Rice Terraces", "https://etourism.e.gov.ph/places/banaue-rice-terraces"],
      ["Awa Viewpoint の地図", "https://mapcarta.com/N5512884225"]
    ],
    terrain, fort, fortScale,
    build(art, {renderer, model, stamp, sceneryFrame}) {
      const ground = terrain.build(renderer, art.camera);
      const scene = createFieldScenery(ground, sceneryFrame, terrain.color, art.camera.pitch);
      const {hash} = createFieldTerrainGrid();
      model("batad-bale", fort);

      // 北側の高い山林は、太い根元と小さな枝を重ねた雲状の樹冠にする。
      model("north-mountain-grove", [
        rod(-24, 4, 0, -20, 2, 26, 3.3, "wood"), rod(-2, -8, 0, 2, -5, 34, 4, "tea"),
        rod(25, 6, 0, 22, 5, 24, 3.1, "wood"), rod(2, -5, 26, -16, 7, 43, 2.1, "wood"),
        rod(2, -5, 28, 22, -9, 47, 2.35, "tea"), rod(-20, 2, 22, -34, -7, 37, 1.8, "wood"),
        oval(-31, -7, 39, 20, 17, 14, "moss"), oval(-10, 6, 49, 26, 22, 17, "lime"),
        oval(20, -9, 49, 25, 20, 16, "moss"), oval(37, 5, 31, 18, 15, 12, "lime"),
        oval(-4, -20, 34, 20, 16, 13, "moss"), oval(3, 4, 61, 16, 14, 10, "lime"),
        oval(-42, 9, 21, 13, 11, 9, "moss")
      ]);
      scene.place("north-mountain-grove", 638, 684, 1.32, heading - 19);

      // 南側は根の見える一株を沢の上に置き、北側の樹冠と同じ輪郭にしない。
      model("south-ravine-tree", [
        rod(-4, 2, 0, 1, 3, 31, 4.2, "tea"), rod(1, 3, 22, -18, 10, 42, 2.35, "wood"),
        rod(1, 3, 23, 25, -6, 45, 2.5, "tea"), rod(-2, 2, 19, 3, -20, 36, 2, "wood"),
        rod(-4, 2, 5, -19, 8, 2, 1.45, "wood"), rod(-2, 2, 5, 16, -7, 2, 1.35, "tea"),
        oval(-20, 10, 43, 23, 18, 15, "moss"), oval(24, -6, 47, 26, 20, 16, "lime"),
        oval(5, -19, 38, 22, 17, 14, "moss"), oval(5, 3, 57, 19, 17, 12, "lime"),
        oval(-34, 4, 29, 14, 12, 10, "moss")
      ]);
      scene.place("south-ravine-tree", 782, -556, 1.28, heading + 17);

      // 尾根の低い常緑樹群。枝を分けて、遠景が平面の塊にならないようにする。
      model("ridge-forest-crown", [
        rod(-19, 1, 0, -18, 0, 18, 2.4, "wood"), rod(3, -4, 0, 4, -2, 28, 3.1, "tea"),
        rod(23, 6, 0, 21, 5, 20, 2.4, "wood"), rod(4, -2, 19, -10, 8, 34, 1.7, "tea"),
        rod(4, -2, 21, 20, -11, 37, 1.8, "wood"), oval(-19, 1, 25, 17, 15, 12, "moss"),
        oval(1, -6, 34, 22, 18, 14, "lime"), oval(23, 7, 27, 18, 15, 12, "moss"),
        oval(-5, 13, 20, 17, 13, 10, "lime"), oval(8, -9, 45, 16, 14, 10, "moss")
      ]);
      scene.place("ridge-forest-crown", 1110, 548, 1.4, heading + 31);

      // 村の副建物は主家より低く、石礎と棚田の一段上へ明確に載せる。
      model("batad-alang", [
        oval(-7, -5, 2, 3.4, 3.4, 1.8, "slate"), oval(7, -5, 2, 3.3, 3.3, 1.8, "slate"),
        oval(-7, 5, 2, 3.2, 3.2, 1.8, "slate"), oval(7, 5, 2, 3.2, 3.2, 1.8, "slate"),
        rod(-7, -5, 3, -7, -5, 16, 1.45, "wood"), rod(7, -5, 3, 7, -5, 16, 1.45, "wood"),
        rod(-7, 5, 3, -7, 5, 16, 1.4, "tea"), rod(7, 5, 3, 7, 5, 16, 1.4, "tea"),
        box(0, 0, 17, 10, 8, 1.5, "wood", 1), box(0, -1, 22, 9, 6, 4, "tea", 1),
        box(0, -1, 27, 13, 10, 1.2, "tan", 1), box(0, -1, 29, 10, 7, 1.2, "tea", 1),
        box(0, -1, 31, 7, 4, 1.2, "sun", 1), rod(0, -1, 32, 0, -1, 35, .55, "wood")
      ]);
      scene.place("batad-alang", -18, 162, 1.44, heading - 7);

      // 盆地底の家屋は、主家より横長で低い屋根にして集落の一棟として読ませる。
      model("north-bale-house", [
        oval(-15, -8, 2, 4.2, 4.2, 1.8, "slate"), oval(15, -8, 2, 4.2, 4.2, 1.8, "slate"),
        oval(-15, 8, 2, 4.1, 4.1, 1.8, "slate"), oval(15, 8, 2, 4.1, 4.1, 1.8, "slate"),
        rod(-15, -8, 3, -14, -8, 22, 2, "wood"), rod(15, -8, 3, 14, -8, 22, 2, "wood"),
        rod(-15, 8, 3, -14, 8, 22, 1.9, "tea"), rod(15, 8, 3, 14, 8, 22, 1.9, "tea"),
        box(0, 0, 22, 19, 12, 1.8, "wood", 1), box(0, -4, 27, 17, 7, 4, "tea", 1),
        box(-12, 7, 27, 2.2, 1.2, 4, "wood", 1), box(12, 7, 27, 2.2, 1.2, 4, "wood", 1),
        box(0, 7, 25, 5, 1.1, 2.4, "deep", 1),
        box(0, -2, 32, 23, 15, 1.2, "wood", 1), box(0, -2, 34, 20, 12, 1.2, "tan", 1),
        box(0, -2, 36, 17, 9, 1.2, "tea", 1), box(0, -2, 38, 14, 6, 1.2, "moss", 1),
        box(0, -2, 40, 10, 3, 1.2, "tan", 1), rod(0, -2, 41, 0, -2, 44, .55, "wood")
      ]);
      scene.place("north-bale-house", 117, 358, 1.62, heading + 24);

      // 北のもう一棟は棟を片側へ寄せ、低い石段で同じ段地に下ろす。
      model("north-kitchen-bale", [
        oval(-11, -9, 2, 3.8, 3.8, 1.6, "ash"), oval(11, -9, 2, 3.8, 3.8, 1.6, "ash"),
        oval(-11, 9, 2, 3.8, 3.8, 1.6, "ash"), oval(11, 9, 2, 3.8, 3.8, 1.6, "ash"),
        rod(-11, -9, 3, -10, -9, 18, 1.65, "tea"), rod(11, -9, 3, 10, -9, 18, 1.65, "wood"),
        rod(-11, 9, 3, -10, 9, 18, 1.6, "tea"), rod(11, 9, 3, 10, 9, 18, 1.6, "wood"),
        box(0, 0, 18, 15, 12, 1.5, "wood", 1), box(1, -3, 23, 14, 7, 3.6, "clay", 1),
        box(-2, -3, 27, 19, 14, 1.2, "tea", 1), box(-2, -3, 29, 16, 11, 1.2, "tan", 1),
        box(-2, -3, 31, 12, 8, 1.2, "moss", 1), box(-2, -3, 33, 8, 5, 1.1, "tea", 1),
        box(0, 13, 15, 5, 2, 1.1, "wood", 1), box(0, 16, 11, 4, 2, 1, "tan", 1)
      ]);
      scene.place("north-kitchen-bale", 253, 369, 1.58, heading - 34);

      model("north-hamlet-grove", [
        rod(-20, 5, 0, -17, 4, 21, 2.6, "wood"), rod(2, -4, 0, 3, -2, 28, 3.1, "tea"),
        rod(24, 7, 0, 21, 6, 19, 2.3, "wood"), rod(3, -2, 19, -12, 9, 34, 1.7, "wood"),
        rod(3, -2, 21, 21, -10, 38, 1.8, "tea"), oval(-19, 5, 27, 17, 15, 12, "moss"),
        oval(2, -5, 36, 22, 18, 14, "lime"), oval(23, 8, 25, 17, 15, 11, "moss"),
        oval(-2, 13, 20, 15, 13, 10, "lime"), oval(6, -10, 47, 15, 13, 9, "moss")
      ]);
      scene.place("north-hamlet-grove", 231, 514, 1.39, heading + 13);

      // 手前側の集落は、壁を暗くして主家と異なる深い茅葺きにする。
      model("south-family-bale", [
        oval(-18, -10, 2, 4.6, 4.6, 1.8, "slate"), oval(18, -10, 2, 4.6, 4.6, 1.8, "slate"),
        oval(-18, 10, 2, 4.5, 4.5, 1.8, "slate"), oval(18, 10, 2, 4.5, 4.5, 1.8, "slate"),
        rod(-18, -10, 3, -17, -10, 26, 2.25, "wood"), rod(18, -10, 3, 17, -10, 26, 2.25, "tea"),
        rod(-18, 10, 3, -17, 10, 26, 2.2, "wood"), rod(18, 10, 3, 17, 10, 26, 2.2, "tea"),
        box(0, 0, 26, 22, 15, 1.9, "wood", 1), box(0, -5, 32, 19, 7, 5.2, "deep", 1),
        box(-15, 7, 32, 3.1, 1.3, 5, "tea", 1), box(15, 7, 32, 3.1, 1.3, 5, "tea", 1),
        box(0, -1, 37, 27, 18, 1.25, "tea", 1), box(0, -1, 39, 23, 15, 1.25, "wood", 1),
        box(0, -1, 41, 19, 12, 1.25, "tan", 1), box(0, -1, 43, 15, 9, 1.25, "sun", 1),
        box(0, -1, 45, 10, 5, 1.15, "tea", 1), rod(0, -1, 46, 0, -1, 49, .65, "wood"),
        box(0, 16, 23, 8, 3, 1.3, "wood", 1), box(0, 19, 18, 6, 2, 1.15, "tan", 1)
      ]);
      scene.place("south-family-bale", 194, -271, 1.67, heading + 37);

      // 低い方の穀倉は丸い石礎と短い屋根を残し、主家の屋根線と重ねない。
      model("south-granary", [
        oval(-8, -6, 2, 3.3, 3.3, 1.8, "ash"), oval(8, -6, 2, 3.3, 3.3, 1.8, "ash"),
        oval(-8, 6, 2, 3.3, 3.3, 1.8, "ash"), oval(8, 6, 2, 3.3, 3.3, 1.8, "ash"),
        rod(-8, -6, 3, -8, -6, 15, 1.35, "tea"), rod(8, -6, 3, 8, -6, 15, 1.35, "wood"),
        rod(-8, 6, 3, -8, 6, 15, 1.35, "tea"), rod(8, 6, 3, 8, 6, 15, 1.35, "wood"),
        box(0, 0, 16, 11, 8, 1.3, "wood", 1), box(0, -1, 21, 10, 6, 4, "tea", 1),
        box(0, -1, 26, 15, 11, 1.15, "moss", 1), box(0, -1, 28, 12, 8, 1.15, "tan", 1),
        box(0, -1, 30, 8, 4, 1.1, "wood", 1), rod(0, -1, 31, 0, -1, 34, .55, "tea")
      ]);
      scene.place("south-granary", 89, -253, 1.41, heading - 22);

      // 田側の休み小屋は片流れの低屋根にして、同じ屋根形を繰り返さない。
      model("south-field-shelter", [
        oval(-11, -6, 2, 3.1, 3.1, 1.5, "slate"), oval(11, -6, 2, 3.1, 3.1, 1.5, "slate"),
        oval(-11, 6, 2, 3.1, 3.1, 1.5, "slate"), oval(11, 6, 2, 3.1, 3.1, 1.5, "slate"),
        rod(-11, -6, 3, -11, -6, 17, 1.5, "wood"), rod(11, -6, 3, 11, -6, 17, 1.5, "tea"),
        rod(-11, 6, 3, -11, 6, 20, 1.5, "wood"), rod(11, 6, 3, 11, 6, 20, 1.5, "tea"),
        rod(-14, -9, 20, 14, -9, 20, 1.15, "wood"), rod(-14, 9, 24, 14, 9, 24, 1.15, "wood"),
        box(0, 0, 24, 17, 12, 1.2, "tea", 1), box(0, 0, 26, 15, 10, 1.2, "tan", 1),
        box(0, 0, 28, 12, 7, 1.15, "moss", 1), box(0, 0, 30, 8, 4, 1, "tea", 1)
      ]);
      scene.place("south-field-shelter", 955, -456, 1.61, heading + 84);

      model("south-hamlet-grove", [
        rod(-25, 4, 0, -21, 3, 23, 3, "wood"), rod(-1, -7, 0, 2, -4, 31, 3.7, "tea"),
        rod(25, 6, 0, 22, 5, 21, 2.8, "wood"), rod(2, -4, 23, -15, 9, 41, 2, "tea"),
        rod(2, -4, 25, 25, -12, 44, 2.2, "wood"), oval(-26, 5, 31, 20, 17, 13, "moss"),
        oval(-5, -5, 43, 25, 21, 16, "lime"), oval(24, 7, 30, 19, 17, 13, "moss"),
        oval(5, 14, 25, 17, 14, 10, "lime"), oval(7, -13, 53, 17, 15, 11, "moss")
      ]);
      scene.place("south-hamlet-grove", 848, -479, 1.36, heading - 18);

      // 盆地の北西縁は複数の根元を残した濃い山林にし、画面端の緑に立体感を足す。
      model("basin-forest-wall", [
        rod(-34, 9, 0, -29, 7, 28, 3.6, "wood"), rod(-11, -8, 0, -7, -5, 36, 4.4, "tea"),
        rod(15, 5, 0, 13, 4, 31, 3.8, "wood"), rod(38, -4, 0, 33, -3, 23, 3.1, "tea"),
        rod(-7, -5, 26, -28, 10, 45, 2.45, "wood"), rod(-7, -5, 29, 19, -13, 51, 2.65, "tea"),
        rod(13, 4, 24, 35, 10, 42, 2.2, "wood"), oval(-36, 9, 35, 24, 19, 15, "moss"),
        oval(-12, -7, 48, 29, 23, 18, "moss"), oval(18, 7, 43, 28, 22, 17, "lime"),
        oval(43, -5, 31, 21, 17, 13, "moss"), oval(-3, 19, 30, 24, 18, 12, "lime"),
        oval(5, -17, 61, 20, 16, 11, "moss"), oval(-54, 3, 20, 16, 13, 10, "lime")
      ]);
      scene.place("basin-forest-wall", 480, 660, 1.34, heading + 8);

      // 東の尾根は背の高い二株と低木をずらし、手前側の集落を山林で受ける。
      model("east-ridge-grove", [
        rod(-23, 5, 0, -20, 4, 25, 3.1, "wood"), rod(5, -7, 0, 7, -5, 34, 4, "tea"),
        rod(30, 7, 0, 27, 6, 22, 2.9, "wood"), rod(7, -5, 25, -10, 10, 44, 2.1, "tea"),
        rod(7, -5, 28, 29, -12, 48, 2.35, "wood"), oval(-23, 5, 32, 21, 18, 14, "moss"),
        oval(3, -6, 48, 27, 22, 17, "lime"), oval(31, 8, 29, 20, 17, 13, "moss"),
        oval(1, 16, 25, 20, 16, 11, "lime"), oval(-6, -16, 37, 19, 15, 12, "moss"),
        oval(13, -7, 59, 17, 14, 10, "lime")
      ]);
      scene.place("east-ridge-grove", 1031, 638, 1.25, heading - 27);

      // 北側の水路脇は小さな石とシダを一塊にし、孤立した装飾品にしない。
      model("canal-bank-grove", [
        oval(-15, 3, 4, 13, 10, 4, "slate"), oval(12, -4, 5, 15, 11, 5, "ash"),
        rod(-16, 5, 4, -23, 8, 22, 1.3, "moss"), rod(-6, -3, 4, -11, -11, 20, 1.2, "lime"),
        rod(8, 4, 5, 18, 8, 25, 1.35, "moss"), rod(18, -4, 5, 25, -11, 19, 1.2, "lime"),
        oval(-22, 8, 22, 11, 9, 8, "moss"), oval(-7, -10, 20, 12, 9, 8, "lime"),
        oval(19, 7, 25, 12, 10, 9, "moss"), oval(27, -10, 19, 10, 8, 7, "lime")
      ]);
      scene.place("canal-bank-grove", 915, 499, 1.22, heading - 24);

      return {...scene, terrain: ground, name: this.name, description: this.description, hasMotion: true,
        drawEnemyFort(ctx, x, y, scale) {
          stamp(ctx, "batad-bale", x + 31 * fortScale * sine * scale,
            y - 31 * fortScale * cosine * art.camera.pitch * scale, scale * fortScale);
        },
        paintMotion(ctx, view, time) {
          if (time == null) return;
          const mask = ground.waterMask(ctx, view), {width, height} = view;
          ctx.save();
          ctx.fillStyle = "rgba(225,247,220,.38)";
          const phase = time * 1.55;
          for (let y = 1; y < height; y++) for (let x = 1; x < width; x++) {
            if (!mask[y * width + x]) continue;
            const ripple = Math.sin(x * .074 + y * .17 - phase) + Math.sin(y * .31 + phase * .58);
            if (ripple > 1.72 && hash(x, y) > .46) ctx.fillRect(x, y, 1, 1);
          }
          ctx.restore();
        }
      };
    }
  });
})();
