"use strict";

(() => {
  const {heading, pitch} = battleArt.camera;
  const yaw = heading * Math.PI / 180, sin = Math.sin(yaw), cos = Math.cos(yaw);
  const grade = 35, lakeLevel = 17.5, gardenLevel = 17.5;
  const fortScale = 2.31, threshold = 37.1;
  const gate = battleArt.fieldLayout.forts[0], setback = threshold * fortScale;
  const sides = [-1, 1];
  // u は進軍方向。v の正側に館の南面とグレート・ローンが広がる。
  const site = ([u, v, ...rest]) => [-(u - 500) * sin - v * cos, (u - 500) * cos - v * sin, ...rest];
  const area = (material, points, level = grade, edge = 5) =>
    ({shape: "area", material, points: points.map(site), level, edge});
  const line = (material, points, width, level = grade, edge = 3) =>
    ({shape: "line", material, points: points.map(site), width, level, edge});
  const rect = (mat, u0, u1, v0, v1, level = grade, edge = 4) =>
    area(mat, [[u0,v0],[u1,v0],[u1,v1],[u0,v1]], level, edge);
  const arc = (u, v, a, b, from = 0, to = Math.PI * 2, steps = 40) =>
    Array.from({length: steps + 1}, (_, i) => {
      const angle = from + (to - from) * i / steps;
      return [u + a * Math.cos(angle), v + b * Math.sin(angle)];
    });
  const prop = (label, parts, at, surface = false) => ({label, parts, at: at.map(site), surface});
  const box = (x, y, z, w, d, h, m) => `b ${x} ${y} ${z} ${w} ${d} ${h} .09 ${m}`;
  const ell = (x, y, z, w, d, h, m) => `e ${x} ${y} ${z} ${w} ${d} ${h} ${m}`;
  const taper = (x, y, z, h, w, tip, d, m) => `t ${x} ${y} ${z} ${h} ${w} ${tip} ${d} ${m}`;
  const rod = (a, b, r, m) => `l ${a.join(" ")} ${b.join(" ")} ${r} ${m}`;

  const frontColumns = Array.from({length: 8}, (_, i) => (i - 3.5) * 4.16);
  const sideColumns = Array.from({length: 15}, (_, i) => (i - 7) * 3.99);
  function doric(x, y) {
    return [taper(x, y, 5.7, 12.9, 1.32, .98, 1, "iv"),
      ell(x, y, 18.13, 1.37, 1.37, .89, "tan"), box(x, y, 18.94, 1.56, 1.56, .57, "iv")];
  }
  const templePalette = {
    iv: ["#9b825e", "#d1b78e", "#efdbb8"], tan: ["#856d53", "#b89a74", "#dec19a"],
    ash: ["#86765f", "#ae9d86", "#cdbda3"], tea: ["#754c34", "#a9714b", "#c79970"],
    wood: ["#594b3e", "#7d6c55", "#a28a70"], slate: ["#837461", "#897966", "#978873"],
    steel: ["#3b413d", "#60625b", "#8e8c80"], deep: ["#3d352e", "#574d40", "#756752"],
    ink: ["#171d1e", "#252c2b", "#4d4b3d"], gold: ["#795b31", "#b2955e", "#d2b479"],
  };
  const fort = [
    box(0, -2.03, 1.28, 16.55, 32.42, 1.55, "ash"),
    box(0, -2.18, 3.43, 16.24, 32.26, .94, "tan"),
    box(0, -.11, 4.84, 16, 33.63, .68, "ash"),
    box(0, -.06, 5.7, 15.58, 33.28, .53, "iv"),
    // 東の地下玄関の上だけを支える梁と、園路へ開く短い擁壁。
    ...sides.flatMap(s => [
      box(s * 11.11, 31.78, 1.81, 5.26, 2.74, 2.21, "tan"),
      box(s * 11.07, 34.2, 3.83, 5.3, .82, .56, "iv"),
      box(s * 5.35, 33.9, 1.94, .83, 1.46, 2.04, "ash"),
      box(s * 5.14, 34.98, 1.78, .58, .6, 1.81, "iv"),
      box(s * 6.86, 34.29, 2.61, .87, .68, .75, "deep"),
      rod([s * 5.64,32.3,6.36], [s * 8.58,34.63,5.23], .57, "steel"),
      rod([s * 5.64,32.3,4.34], [s * 8.58,34.63,5.23], .56, "steel"),
    ]),
    box(0, 34.34, 2.27, 4.43, 1.26, 2.35, "void"),
    box(0, 34.72, 2.07, 4.11, .53, 2.11, "ink"),
    box(0, 34.41, 4.79, 5.08, .62, .72, "tan"),
    box(0, 34.71, 5.19, 1.82, .51, .38, "gold"),
    box(0, 34.37, .02, 4.7, 1.48, .23, "ash"),
    // 柱廊の内壁を数ドット奥へ置き、正面8本と側面17本の間に影を通す。
    box(0, -.42, 12.26, 10.12, 26.63, 6.3, "wood"),
    box(0, -.45, 7.12, 10.21, 26.61, .66, "tan"),
    box(0, 27.12, 12.31, 11.21, .69, 6.29, "deep"),
    box(0, 27.69, 12.45, 3.28, .55, 5.55, "ink"),
    box(0, 28.19, 13.2, .47, .48, 4.9, "wood"),
    ...sides.flatMap(s => [
      ...frontColumns.flatMap(x => doric(x, s * 31.92)),
      ...sideColumns.flatMap(y => doric(s * 14.56, y)),
    ]),
    box(0, 0, 19.57, 16.17, 33.56, .67, "iv"),
    box(0, 0, 20.74, 16.27, 33.69, .88, "wood"),
    box(0, 0, 21.95, 16.85, 34.31, .67, "tan"),
    box(0, 0, 22.61, 17.07, 34.57, .56, "iv"),
    ...Array.from({length: 7}, (_, i) => {
      const width = Math.max(1, 16.85 - i * 2.65);
      return [box(0, 0, 22.9 + i, width, 33.82, .54, "slate"),
        ...sides.map(s => box(0, s * 34.83, 22.9 + i, width, .63, .54, "deep"))];
    }).flat(),
    ...sides.flatMap(s => [
      ...sides.map(e => rod([s * 16.9,e * 34.92,22.68], [0,e * 34.92,29.24], .71, "iv")),
      ...Array.from({length: 15}, (_, i) => box((i - 7) * 2.22, s * 33.98, 20.63, .47, .57, .8,
        i % 2 ? "tan" : "iv")),
      ...Array.from({length: 29}, (_, i) => box(s * 16.49, (i - 14) * 2.27, 20.63, .55, .51, .8,
        i % 2 ? "tan" : "iv")),
    ]),
    // 破風の彫像群と屋根の瓦の継ぎ目。
    ...[-12,-8,-4,0,4,8,12].flatMap((x, i) => {
      const height = [1,1.45,2.1,2.75,2.08,1.5,1][i];
      return [ell(x, 35, 23.62 + height * .47, 1.12, .6, height * .68, "tan"),
        ell(x + (i % 2 ? .4 : -.4), 35, 23.69 + height, .58, .56, .63, "iv"),
        rod([x-1.3,35,23.45],[x+1,35,23.8+height*.42],.6,"ash")];
    }),
    rod([0,-34,29.23],[0,34.3,29.23],.87,"slate"),
    ...sides.map(s => ell(0, s * 34.11, 29.62, .83, .77, 1.09, "iv")),
  ];

  const lake = [[492,-378],[485,-411],[507,-440],[548,-459],[606,-467],[666,-462],
    [724,-441],[765,-412],[788,-381],[811,-353],[855,-337],[917,-329],[971,-314],
    [1007,-290],[1015,-268],[998,-249],[965,-241],[921,-247],[876,-261],[820,-276],
    [768,-271],[718,-266],[667,-271],[617,-266],[573,-279],[532,-306],[507,-342]];
  const lakeOutline = (uScale, vScale) => lake.map(([u,v]) => [748 + (u - 748) * uScale, -357 + (v + 357) * vScale]);
  const ovalWalk = arc(410,-154,145,83);
  const gardenOutline = arc(320,-370,117,76);
  const flowerBorders = [arc(320,-371,98,60,.27,2.53,17),arc(320,-371,98,60,3.3,6.05,20)];
  const gardenIslands = [[283,-366,13,8],[318,-393,17,10],[345,-359,20,11],[380,-383,11,8]];
  const westGate = [[1018,-605],[1000,-477],[1009,-334],[1030,-207],[1035,-55],
    [1036,92],[1025,241],[1039,389],[1072,538],[1071,773]];
  const eastAvenue = [[9,-652],[226,-632],[405,-605],[579,-589],[756,-563],[920,-523],
    [1054,-482],[1223,-433],[1480,-398]];
  const parkDrive = [[-100,-264],[20,-285],[154,-284],[196,-248],[163,-214],[80,-199],
    [-49,-202],[-148,-152],[-223,-49],[-209,79],[-126,191],[5,235],[103,258],[136,282]];
  const nearPromenade = [[122,261],[382,261],[695,261],[984,261]];
  const farPromenade = [[146,-205],[382,-205],[694,-205],[980,-205]];
  const shoreLoop = [...lakeOutline(1.12,1.23), lakeOutline(1.12,1.23)[0]];
  const entranceApron = [[-8.7,31],[8.7,31],[11.2,39],[19.5,50],[23.2,63],[-23.2,63],[-19.5,50],[-11.2,39]]
    .map(([x,y]) => [gate + (y - threshold) * fortScale, -x * fortScale]);
  const treeBeds = [278,329].map(v => [[132,v],[938,v]]);
  const farTreeBeds = [-222,-247].map(v => [[148,v],[979,v]]);
  const musicWalk = [[106,297],[153,346],[211,391],[279,442],[339,476],[431,468],
    [536,447],[645,430],[740,399],[818,362],[887,311]];
  const seatArcs = [[74,41],[99,57],[124,73]].flatMap(([a,b]) => [
    arc(421,520,a,b,.24,1.38,10),arc(421,520,a,b,1.76,2.95,10),
  ]);

  const oak = [taper(0,0,0,12,1.69,.94,1,"wood"),
    rod([0,0,5],[-5.5,2.8,13],1.14,"tea"), rod([0,0,7],[5.2,-2.5,14],1.05,"tea"),
    ell(-5,2,15,5.3,4.7,4.1,"moss"),ell(4,-3.7,16,6,4.9,4.7,"moss"),
    ell(-.5,-1.2,19.4,6.6,5.9,4.6,"moss"),ell(-4.9,-3.2,18.5,4.5,3.8,3.8,"lime"),
    ell(4.1,4.7,17.1,5.7,4.5,3.8,"moss"), ell(1,3.5,21,4.5,4.3,3.1,"lime")];
  const tulip = [taper(0,0,0,19,1.42,.69,.96,"tea"),
    rod([0,0,10],[-4.2,1.7,17],.8,"wood"),rod([0,0,13],[3.9,-3,22],.8,"wood"),
    ell(-3,1.7,17,4.2,4.2,4.8,"moss"),ell(3,-1.5,20.3,4,4.4,5.2,"moss"),
    ell(-.7,1.8,23,4.4,4.7,5.9,"lime"),ell(-1,-.9,24.5,3.6,4.2,6,"moss")];
  const hickory = [taper(0,0,0,15,1.76,1.09,1,"wood"),
    rod([0,0,7.5],[-6,1.32,14.5],1.06,"wood"),rod([0,0,11],[5.8,-2.85,20],.93,"tea"),
    ell(-7,1.82,16,4.93,4.29,2.87,"moss"),ell(6.6,-2.92,20.3,5.24,4.29,3.16,"lime"),
    ell(-1.2,1.9,21,5.56,4.96,4.35,"moss"),ell(3.42,4.03,18,5.32,4.18,3.43,"moss"),
    ell(-2,-1.8,24.4,4.3,3.5,3.45,"lime")];
  const willow = [taper(0,0,0,16,1.72,.87,1,"wood"),
    ell(-2,1,17.8,7.2,6.1,4.7,"moss"), ell(3,-1,16.9,6.7,6.2,4.65,"lime"),
    ...[[-8,2,8.8],[-7,-4.4,11],[-2,5.6,10],[4,5.2,10.5],[4,-5.6,9],[8,1.2,10.1]].flatMap(([x,y,z],i) => [
      rod([0,0,12],[x*.89,y,16],.79,"tea"),ell(x,y,z+3,2.3,2.35,5.7,i % 2 ? "lime" : "moss"),
      ell(x*1.15,y+.2,z,1.42,1.46,4.35,"moss"),
    ])];
  const evergreens = [taper(0,0,0,8,.93,.47,1,"wood"),
    ell(-.8,0,5,3.1,2.93,5,"moss"),ell(.35,-.35,9.5,2.65,2.6,5.9,"moss"),
    ell(-.67,-.87,9.7,1.4,1.6,4.4,"lime"),ell(.11,0,13.5,1.95,1.76,4.4,"moss")];
  function flower(colors) {
    return [[-3,.3,1.6],[.3,-1.7,2.2],[3.1,.8,1.7],[.3,2.4,1.28]].flatMap(([x,y,z],i) => [
      ell(x,y,z*.65,1.73,1.52,z*.8,i % 2 ? "lime" : "moss"),
      ell(x,y,z+1,1.08,1.11,.93,colors[i % colors.length]),
    ]);
  }
  const bench = [box(0,0,1.8,4.8,1.38,.55,"wood"),box(0,-1.18,3.28,4.8,.46,1.18,"tan"),
    ...[-3.42,3.42].flatMap(x => [rod([x,-1.12,.01],[x,-1.12,4.12],.58,"deep"),
      rod([x,1.02,0],[x,1.02,1.65],.59,"deep")])];
  const lamp = [taper(0,0,0,1.3,.99,.91,1,"deep"),rod([0,0,.5],[0,0,10.1],.57,"deep"),
    box(0,0,10.51,1.17,1.12,.43,"foam"),box(0,0,11.1,1.3,1.22,.36,"steel")];
  const welcome = [box(0,0,.61,13.1,2.32,.7,"tan"),box(0,0,2.9,12.78,1.97,2.27,"iv"),
    box(0,0,5.33,13.06,2.08,.46,"ash"),
    ...[-10,-8,-6,-4,-2,0,3,5,7,9].map((x,i)=>box(x,2.12,3.13,.54,.28,.52,i%3 ? "deep" : "slate"))];
  const suffrage = [ell(0,0,.42,10.75,8.9,.75,"ash"),ell(0,0,1.21,9.2,7.8,.63,"slate"),
    ...[[-4.25,2.66,8.21],[-.9,3.52,8.63],[3.11,1.13,8.16],[-2.75,-2.38,8.35],[1.8,-3.4,7.89]].flatMap(([x,y,h],i) => [
      taper(x,y,1.35,4.65,1.15,1,.74,i % 2 ? "wood" : "tea"),
      ell(x,y,h-2.36,1.09,.79,1.83,"wood"),ell(x+.1,y,h, .73,.67,.93,"tan"),
      rod([x-.57,y,h-1.64],[x-1.21,y+.51,h-3.64],.57,"tea"),
      rod([x+.59,y,h-1.58],[x+1.32,y+.72,h-3.22],.53,"tan"),
    ]),
    box(-1.58,4.26,5.43,2.4,.22,.98,"tan"),box(-1.58,4.56,5.57,1.9,.24,.39,"wood")];
  const bandshell = [box(0,0,.64,15,10,1.04,"tan"),box(0,-5.9,6.65,13.9,3.5,6.12,"clay"),
    box(0,-2.42,6.5,9.44,.59,5.65,"ash"),
    ...sides.flatMap(s => [box(s * 13.5,-.82,6.7,1.65,5.92,6.08,"iv"),
      box(s * 9.6,-2.05,3.9,1.73,.74,3.04,"deep")]),
    ...Array.from({length: 10}, (_, i) => box(0,-7.1+i*1.65,12.6+i*.25,14.8,.89,.54,"iv")),
    box(0,8.6,.39,11.9,1.65,.41,"ash"),box(0,10.05,.17,9.55,1.32,.34,"tan")];
  const cafe = [box(0,0,.57,14.1,8.6,.66,"tan"),box(0,-.9,4.93,13.17,7.9,4.49,"clay"),
    box(0,0,9.54,14.6,9.0,1.01,"iv"),box(0,0,10.28,14.24,8.73,.52,"wood"),
    ...[-10,-6,0,5.6,10].map(x => box(x,7.16,5,1.4,.74,2.49,"deep")),
    box(0,8.1,.17,5.5,1.7,.46,"ash")];

  function avenueTrees(from, to, v, base, offset = 0) {
    return Array.from({length: 1 + Math.floor((to - from) / 77)}, (_, i) =>
      [from+i*77, v, base + (i%3)*.11, heading+offset+19*(i%4)]);
  }
  const bedPositions = flowerBorders.flat().map(([u,v],i) => [u,v,1.63+(i%3)*.12,heading+(i%5)*17]);
  const bloomGroups = gardenIslands.flatMap(([u,v,a,b],i) =>
    arc(u,v,a*.75,b*.76,0,Math.PI*2,i===3?5:7).slice(0,-1).map(([x,y],j)=>[x,y,1.2,heading+j*47]));
  const rippleTracks = [[543,-407,12],[588,-438,17],[645,-416,20],[713,-395,16],
    [757,-352,15],[828,-308,14],[881,-300,14],[961,-280,12]];

  function lakeRipples(field, lakeColor) {
    const waterZ = lakeLevel - grade;
    const rgb = Number.parseInt(lakeColor.slice(1),16);
    const red = rgb>>>16, green = (rgb>>>8)&255, blue = rgb&255;
    let cache;
    function isLakePixel(color) {
      // 地形で明暗を付けても RGB の比率は保たれる。各成分の丸め誤差だけを許す。
      const shade = (color>>>16)&255;
      return shade > 0 && Math.abs((color&255)*blue-shade*red) <= (blue+red)/2 &&
        Math.abs(((color>>>8)&255)*blue-shade*green) <= (blue+green)/2;
    }
    return (ctx, scene, seconds) => {
      if (seconds === null) return;
      const {width, height, scale, middle} = scene;
      if (cache?.scene !== scene) {
        const probe = document.createElement("canvas");
        probe.width = width; probe.height = height;
        const bare = probe.getContext("2d", {willReadFrequently: true});
        field.paintTerrain(bare, scene);
        const ground = new Uint32Array(bare.getImageData(0,0,width,height).data.buffer);
        const scenery = new Uint32Array(ctx.getImageData(0,0,width,height).data.buffer);
        const open = new Uint8Array(width * height);
        for (let i = 0; i < open.length; i++) open[i] = ground[i] === scenery[i] && isLakePixel(ground[i]);
        const tracks = rippleTracks.map(([u,v,radius]) => {
          const [side,depth] = site([u,v]);
          return [width/2+side*scale,middle+(depth*pitch-waterZ)*scale,radius*scale];
        });
        cache = {scene, open, tracks};
      }
      ctx.save();
      ctx.fillStyle = "#c4dacc";
      cache.tracks.forEach(([x,y,r],i) => {
        const phase = (seconds*.24 + i*.37)%1;
        const ry = Math.floor(y + (phase-.5)*7*scale), spread = Math.max(1,r*(.44+phase*.56));
        if (ry < 0 || ry >= height) return;
        ctx.globalAlpha = .38*Math.sin(phase*Math.PI);
        for (let px = Math.max(0,Math.floor(x-spread)); px <= Math.min(width-1,x+spread); px++) {
          if (cache.open[ry*width+px]) ctx.fillRect(px,ry,1,1);
        }
      });
      ctx.restore();
    };
  }

  registerRegionalField({
    country: "usa", id: 47, key: "tennessee", place: "テネシー州", name: "ナッシュビルのセンテニアル・パーク",
    site: "テネシー州ナッシュビル、センテニアル・パーク",
    landmark: "パルテノン館の東玄関",
    description: "テネシー州百年博覧会の仮設館を建て直し、1931年に完成したパルテノン館。三角破風を支えるドーリア式の柱が正面に八本、長辺に十七本並び、基壇の下に美術館の東玄関がある。長方形のグレート・ローンを二列の並木道が囲む。芝生の外には野外演奏を聴く石の客席があり、並木の東には青銅の女性参政権記念碑が立つ。楕円の園路を越えると、南へ細く曲がるワトーガ湖と、段を下りて入るサンクン・ガーデンが見える。館から湖と庭までの距離を縮め、園路の向きを一画面に合わせた。",
    sources: [
      ["ナッシュビル市・園内地図", "https://www.nashville.gov/sites/default/files/2021-05/Centennial-Park-map.pdf?ct=1620392573"],
      ["公園保全団体・新しい園路と散策地図", "https://www.conservancyonline.com/walking-audio-tour"],
      ["ナッシュビル市・列柱と建物の構造調査（6ページ）", "https://www.nashville.gov/sites/default/files/2021-10/FINAL_Parthenon_and_Historic_Concrete_Structures_at_Centennial_Park_Report_.pdf?ct=1634243721#page=6"],
      ["パルテノン館・東玄関の写真（3ページ）", "https://static1.squarespace.com/static/5e305abfabc0e4424fd1454a/t/62d3288340b27f74f133ac3d/1658005636150/Parthenon%2BVisual%2BSchedule.pdf#page=3"],
      ["パルテノン館・建築と沿革", "https://www.nashvilleparthenon.com/history"],
      ["公園保全団体・グレート・ローンの航空写真", "https://www.conservancyonline.com/picture-your-park"],
      ["Nashville Sites・サンクン・ガーデンの現地写真", "https://nashvillesites.org/tours/centennial-park/sunken-garden-taylor-swift-bench"],
      ["Nashville Sites・テネシー女性参政権記念碑", "https://nashvillesites.org/tours/centennial-park/suffrage-monument"],
      ["公園保全団体・湖と公園の植生", "https://www.conservancyonline.com/nature"],
      ["公園の設計者・ミュージシャンズ・コーナーと園路", "https://nbwla.com/work/centennial-park"],
    ],
    fort, fortScale,
    build(art, kit) {
      const field = buildJapanField(art, kit, this);
      const volume = kit.renderer.sculpt(fort.join(";"),1,1.08), canvas = document.createElement("canvas");
      const colors = [0];
      for (const [material, tones] of Object.entries(templePalette)) {
        const top = Math.max(...kit.renderer.sculpt(box(0,0,1,2,2,1,material)).data);
        tones.forEach((hex,i) => {
          const rgb = Number.parseInt(hex.slice(1),16);
          colors[top-2+i] = (0xff000000 | ((rgb&255)<<16) | (rgb&0xff00) | (rgb>>>16))>>>0;
        });
      }
      kit.renderer.drawStack(canvas, {...volume, pixelColors: colors}, heading);
      field.drawEnemyFort = (ctx,x,y,scale) => {
        const size = scale*fortScale;
        ctx.drawImage(canvas,Math.round(x + setback*sin*scale - volume.frameHalf*size),
          Math.round(y - setback*cos*pitch*scale - volume.floor*size),
          Math.round(canvas.width*size),Math.round(canvas.height*size));
      };
      field.hasMotion = true;
      field.paintMotion = lakeRipples(field, this.terrain.colors.lakeWater);
      return field;
    },
    terrain: {
      type: "park", base: "land", path: "stone", horizon: -705,
      walkableMaterials: ["ground", "lawn", "clippedGrass", "parkPaving", "entryPaving", "walkPaving"],
      colors: {
        sky: "#a4bfc6", haze: "#8ba7a6", rock: "#746f5c", ground: "#899e61", lawn: "#9caf68",
        clippedGrass: "#829c5d", woodland: "#657d50", gardenGrass: "#a4b86a", planting: "#596942",
        soil: "#847351", parkPaving: "#c8bfaa", entryPaving: "#c9b89e", walkPaving: "#b5ad98",
        stepPaving: "#d8c6a3", wallRock: "#86795e", seatRock: "#c0ae89", asphalt: "#7f8379", bankRock: "#6d7867",
        shallows: "#68958a", lakeWater: "#4c7d81",
      },
      features: [
        area("woodland", [[-390,550],[-210,472],[-20,425],[165,414],[328,403],[491,387],[696,399],
          [835,408],[993,441],[1222,425],[1550,579],[1620,900],[-400,920]], grade, 24),
        area("woodland", [[-400,-608],[-179,-551],[4,-492],[119,-531],[267,-513],[382,-519],[555,-525],
          [701,-518],[823,-485],[993,-479],[1217,-388],[1560,-424],[1630,-850],[-400,-900]], grade, 22),
        area("clippedGrass", [[-171,-253],[-105,-368],[66,-348],[196,-271],[156,-158],[9,-157],[-112,-185]],grade,11),
        area("clippedGrass", [[-96,130],[-19,135],[130,191],[190,323],[141,413],[-48,399],[-150,282]],grade,18),
        area("clippedGrass", [[222,427],[303,462],[377,450],[491,432],[605,444],[638,506],
          [597,581],[511,629],[374,627],[244,588],[196,504]],grade,20),
        area("lawn",arc(418,541,131,68),grade,10),
        rect("lawn",146,989,-200,248,grade,4),
        rect("clippedGrass",127,1001,269,361,grade,12),
        area("clippedGrass", arc(412,-154,142,79),grade,5),
        area("clippedGrass", [[713,-226],[805,-247],[964,-220],[1006,-172],[1024,-114],[1019,2],[944,58],
          [878,16],[837,-84],[756,-132]],grade,14),
        line("walkPaving", eastAvenue,16), line("asphalt",eastAvenue,10),
        line("walkPaving", westGate,19), line("asphalt",westGate,12),
        line("walkPaving",parkDrive,13), line("asphalt",parkDrive,8),
        line("parkPaving",nearPromenade,13), line("parkPaving",farPromenade,13),
        line("parkPaving",[[146,-205],[146,261]],11), line("parkPaving",[[985,-205],[985,261]],11),
        ...treeBeds.map(path=>line("planting", path,3.7)),
        ...farTreeBeds.map(path=>line("clippedGrass", path,5)),
        line("walkPaving",[[112,294],[374,294],[689,294],[976,294],[1023,266]],8),
        line("walkPaving",[[70,-193],[151,-246],[260,-252],[386,-253],[469,-265],[492,-302]],8),
        line("walkPaving",[[144,261],[94,321],[53,380],[-50,435],[-148,492]],11),
        line("walkPaving",musicWalk,9),
        line("walkPaving",[[338,475],[347,497],[369,514],[407,518]],6.5),
        line("walkPaving",[[488,481],[490,469],[520,450],[553,445]],6.5),
        area("parkPaving",arc(420,516,35,17),grade,4),
        ...seatArcs.map(path=>line("seatRock",path,4.25,38.5,1.35)),
        line("soil",[[981,295],[1001,301],[1018,316],[1036,329],[1056,336]],10,grade,4),
        area("parkPaving",arc(1003,321,29,14),grade,4),
        line("walkPaving",[[985,145],[1035,148],[1101,159],[1178,200],[1283,253]],9),
        line("walkPaving",[[1015,-170],[1042,-197],[1096,-223],[1177,-243],[1272,-268]],8),
        line("walkPaving",[[31,-228],[38,-318],[94,-367],[171,-357],[206,-356]],8),
        line("parkPaving",ovalWalk,7.5),
        line("walkPaving",[[506,-209],[539,-266],[562,-325]],7),
        line("walkPaving",[[984,-208],[973,-228],[936,-242],[913,-249]],8),
        area("bankRock",lakeOutline(1.045,1.105),28,8),
        area("shallows",lakeOutline(1.01,1.035),lakeLevel,6),
        area("lakeWater",lake,lakeLevel,7),
        line("walkPaving",shoreLoop,6,grade,2.5),
        area("bankRock",arc(571,-409,32,17),24.5,5),
        area("planting",arc(572,-410,27,13),28,6),
        area("bankRock",arc(677,-398,23,15),24.5,5),
        area("planting",arc(677,-398,19,12),28,5),
        area("wallRock",gardenOutline,28,8),
        area("gardenGrass",arc(320,-370,110,69),gardenLevel,8),
        ...flowerBorders.map(path=>line("planting",path,8.5,gardenLevel,2)),
        ...gardenIslands.map(([u,v,a,b])=>area("soil",arc(u,v,a,b),gardenLevel,2)),
        ...Array.from({length: 5}, (_, i)=>rect("stepPaving",205+i*7,213+i*7,-370,-341,31.5-i*3.5,.7)),
        line("walkPaving",[[239,-355],[261,-347],[275,-338]],5,gardenLevel),
        line("parkPaving",[[459,-355],[482,-350],[506,-335],[533,-333]],7),
        line("walkPaving",[[394,-354],[412,-362],[432,-365]],5,gardenLevel),
        ...Array.from({length: 5}, (_, i)=>rect("stepPaving",423+i*7,431+i*7,-373,-353,21+i*3.5,.7)),
        rect("parkPaving",166,234,-424,-386),
        line("walkPaving",[[194,-394],[190,-386],[178,-370],[165,-358]],7),
        area("parkPaving",arc(287,-242,26,18),grade,4),
        line("parkPaving",[[285,-206],[285,-232]],7),
        area("walkPaving",[[933,-187],[964,-181],[995,-157],[1003,-130],[985,-108],[948,-108],
          [921,-125],[918,-154]],grade,5),
        line("entryPaving",[[945,-132],[929,-103],[892,-93],[854,-120],[829,-167],[797,-203]],8),
        area("entryPaving",entranceApron,grade,3),
        line("entryPaving",[[106,0],[142,2],[181,-5],[234,-23],[284,-71],[314,-98]],9),
        line("parkPaving",[[184,-8],[150,40],[146,104]],8),
      ],
    },
    props: [
      prop("二列の並木道のオーク",oak,[...avenueTrees(178,944,279,1.06),...avenueTrees(171,943,-222,.96,14)]),
      prop("二列の並木道のユリノキ",tulip,[...avenueTrees(210,966,330,1.12,7),...avenueTrees(194,967,-244,.98,33)]),
      prop("湖の畔に枝を垂らす柳",willow,[[499,-448,1.59,heading+52],[626,-482,1.78,heading+21],
        [726,-461,1.6,heading+109],[795,-412,1.47,heading+35],[907,-354,1.53,heading+174],
        [1014,-321,1.45,heading+213],[732,-237,1.17,heading+57]]),
      prop("公園の木立",oak,[[-191,235,1.73,4],[-136,282,1.91,32],[-45,250,1.55,64],[62,329,1.77,100],
        [171,405,1.82,22],[305,397,1.64,22],[460,416,1.63,132],[584,408,1.94,95],[708,400,1.81,90],
        [839,406,1.87,88],[940,418,1.7,25],[1100,344,1.59,77],[1155,233,1.59,86],[1218,274,1.64,130],
        [16,462,1.59,97],[113,453,1.82,87],[210,548,1.66,93],
        [342,633,1.52,92],[513,636,1.46,41],[650,543,1.91,22],
        [-110,-341,1.76,4],[-21,-369,1.8,38],[64,-437,1.61,110],[128,-398,1.56,67],
        [292,-476,1.57,90],[372,-454,1.44,17],[455,-455,1.58,132],[562,-511,1.48,16],
        [695,-518,1.68,89],[831,-485,1.49,55],[938,-416,1.55,68],[1094,-364,1.42,87],
        [1129,-256,1.78,4],[1247,-226,1.64,51],[1213,-315,1.58,114],[1340,-175,1.71,95]]),
      prop("木陰を広げるヒッコリー",hickory,[[159,515,2.06,33],[265,614,1.86,51],[598,586,1.61,121],
        [720,477,1.7,98],[938,443,1.52,44],[1020,513,1.77,114],[118,373,1.78,8],
        [473,-497,1.68,64],[712,-514,1.7,146],[1033,-427,1.63,110]]),
      prop("沈床花壇を囲む円錐形の常緑樹",evergreens,[[232,-403,1.15,heading],[269,-428,1.24,heading],
        [321,-438,1.23,heading],[389,-423,1.27,heading],[430,-396,1.06,heading],[358,-311,1.23,heading],
        [247,-329,1.08,heading],[559,-412,.79,heading],[582,-412,.84,heading],[678,-400,.83,heading]],true),
      prop("沈床庭園のカンナとベゴニア",flower(["sun","red","pink"]),bedPositions,true),
      prop("円形の花壇の季節花",flower(["gold","lil","pink"]),bloomGroups,true),
      prop("野外演奏広場のルドベキア",flower(["sun","gold","lil"]),[[243,467,1.45,32],[267,479,1.81,55],
        [285,492,1.72,110],[306,482,1.35,60],[504,467,1.55,35],[524,466,1.66,57],[550,472,1.49,87],
        [581,461,1.77,98],[602,452,1.48,66],[658,458,1.65,104]],true),
      prop("ウエストエンド入口の花壇",flower(["gold","red","lil"]),[[1002,286,1.6,40],[1014,300,1.6,56],
        [1024,315,1.67,70],[1032,324,1.6,80],[1045,330,1.45,90],[996,307,1.2,56],[1008,329,1.31,39],
        [1017,334,1.41,52],[1029,340,1.53,86],[1055,339,1.65,61]],true),
      prop("歩道脇のベンチ",bench,[[226,-225,1.07,heading],[480,-236,1.12,heading],[714,-236,1.1,heading],
        [547,308,1.35,heading],[810,311,1.2,heading],[306,-333,1.17,heading-39],[865,-236,1.22,heading-29],
        [226,415,1.23,heading-29],[367,462,1.26,heading+5],[570,457,1.15,heading+10]],true),
      prop("楕円園路と湖岸の低い街灯",lamp,[[278,-241,1.04,heading],[359,-247,1.09,heading],
        [482,-252,1.13,heading],[495,-301,1.11,heading],[581,-278,1.07,heading],[687,-281,1.11,heading],
        [812,-247,1.12,heading],[914,-237,1.08,heading],[1005,-234,1.13,heading]]),
      prop("入口と野外演奏広場の照明",lamp,[[989,303,1.53,heading],[1041,355,1.62,heading],
        [267,427,1.27,heading],[515,441,1.3,heading],[749,385,1.38,heading]]),
      prop("ウエストエンドの石造公園標識",welcome,[[1003,322,1.59,heading-12]]),
      prop("テネシー女性参政権記念碑の青銅像",suffrage,[[286,-245,1.67,heading+83]]),
      prop("センテニアル・バンドシェルの舞台",bandshell,[[969,-221,2.02,heading+76]]),
      prop("サンクン・ガーデンのそばのクロッケー・カフェ",cafe,[[199,-398,1.46,heading-9]]),
    ],
  });
})();
