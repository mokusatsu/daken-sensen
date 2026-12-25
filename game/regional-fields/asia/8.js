"use strict";

(() => {
  const heading = battleArt.camera.heading,  fortScale = 1.62;
  const box = (x, y, z, rx, ry, rz, material, round = 0) =>
    `b ${x} ${y} ${z} ${rx} ${ry} ${rz} ${round} ${material}`;
  const oval = (x, y, z, rx, ry, rz, material) => `e ${x} ${y} ${z} ${rx} ${ry} ${rz} ${material}`;
  const rod = (x, y, z, ex, ey, ez, radius, material) =>
    `l ${x} ${y} ${z} ${ex} ${ey} ${ez} ${radius} ${material}`;
  const clamp = (n, low, high) => Math.max(low, Math.min(high, n));
  const smooth = (a, b, n) => {
    const t = clamp((n - a) / (b - a), 0, 1);
    return t * t * (3 - 2 * t);
  };

  // 西面の謙遜の門を原点に置く。正面は +y、教会本体は x±35、y=-35..0、z=0..54 に収める。
  function nativityFacade() {
    const parts = [];
    const block = (x0, x1, y0, y1, z0, z1, material) => parts.push(box(
      (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2,
      (x1 - x0) / 2, (y1 - y0) / 2, (z1 - z0) / 2, material
    ));

    // 低い門の左右だけを前へ出し、中央の敷居から石広場へ平らに抜ける。
    for (const [left, right] of [[-35, -11], [11, 35]]) {
      block(left, right, -33, -4, 0, 22, "tan");
      block(left, right, -4, 0, 0, 20, "tan");
      block(left, right, -33, -5, 22, 25, "ash");
      block(left, right, -5, 0, 20, 23, "ash");
    }
    // 塞がれた大きな入口の下に、低い実際の戸だけが開く。
    block(-11,11,-26,-1,10,24,"tan");
    block(-7,7,-20,-2,0,11,"ink");
    for (const s of [-1,1]) {
      const x=s*9;
      block(x-2,x+2,-12,0,0,16,"iv");
      block(x-2,x+2,-8,0,16,19,"tea");
      block(s*6-2,s*6+2,-9,0,19,21,"tea");
      block(s*3-2,s*3+2,-9,0,21,23,"tea");
    }
    block(-9,9,-8,0,11,13,"ash");
    block(-13,13,-12,-1,24,27,"iv");
    block(-11,11,-14,-7,27,30,"tan");
    block(-9,9,-12,-7,30,32,"ash");
    // 既存の低い開口の周囲に、古い大きな開口の石縁とナルテックスの厚みを重ねる。
    for (const z of [25, 28, 31]) {
      const span = z === 25 ? 18 : z === 28 ? 15 : 11;
      block(-span, -span + 4, -22, -8, z, z + 2, "ash");
      block(span - 4, span, -22, -8, z, z + 2, "ash");
    }
    block(-13, 13, -23, -12, 33, 36, "tan");
    block(-15, 15, -24, -11, 36, 39, "ash");
    block(-10, 10, -22, -12, 39, 41, "tan");

    // 控え壁、縦長の窓、横目地で、広い石灰岩の面を一枚の白壁にしない。
    block(20, 31, -11, 0, 0, 28, "tea");
    block(18, 33, -16, -8, 25, 30, "tan");
    block(19, 32, -18, -12, 30, 33, "ash");
    block(23, 29, -4, 0, 8, 20, "tan");
    block(25, 28, -5, -1, 11, 18, "deep");
    block(-33, -26, -14, 0, 0, 24, "tan");
    block(-35, -25, -17, -10, 23, 27, "ash");
    block(-34, -13, -5, -2, 8, 10, "ash");
    block(-32, -29, -4, 0, 11, 19, "tea");
    block(-31, -28, -5, -1, 13, 18, "deep");
    block(-34, -13, -6, -3, 20, 22, "tea");

    // 左右の前方段は残し、中央は完全に空ける。
    for (const [left, right] of [[-35, -11], [11, 35]]) {
      block(left, right, -5, 0, 0, 3, "ash");
      block(left + 2, right - 2, -3, 0, 3, 5, "tan");
      block(left + 4, right - 4, -2, 0, 5, 7, "iv");
    }

    // 背後の身廊を短く圧縮し、屋根肩と左右の接続棟を別断面にする。
    // 身廊の奥壁も門幅だけ割り、暗い戸口が広場から屋内へ続いて見えるようにする。
    block(-35, -11, -35, -24, 0, 25, "tan");
    block(11, 35, -35, -24, 0, 25, "tan");
    block(-35, 35, -35, -25, 25, 28, "ash");
    block(-31, 31, -34, -23, 28, 32, "tan");
    block(-27, 27, -32, -22, 32, 35, "ash");
    block(-22, 22, -31, -22, 35, 38, "tan");
    for (const side of [-1, 1]) {
      const x0 = side < 0 ? -35 : 24, x1 = side < 0 ? -24 : 35;
      block(x0, x1, -34, -14, 24, 34, "tan");
      block(x0, x1, -35, -15, 34, 37, "ash");
      for (const y of [-29, -19]) block(x0, x1, y - 2, y + 2, 16, 19, "iv");
    }
    // 右奥の小さな鐘楼は、控え壁と別の高さ・開口で西面の識別点にする。
    block(23, 35, -35, -19, 0, 31, "tea");
    block(24, 34, -34, -20, 31, 42, "tan");
    block(23, 35, -35, -19, 42, 45, "ash");
    block(25, 29, -21, -17, 34, 41, "deep");
    block(30, 34, -21, -17, 34, 41, "deep");
    block(26, 33, -33, -20, 45, 50, "tan");
    block(24, 35, -35, -19, 50, 52, "ash");
    // 西面を斜めから見たときにも、鐘楼の開口と石積みを外面に残す。
    for (const y of [-28,-16,-6]) {
      block(-35,-33,y-2,y+2,12,19,"slate");
      block(-35,-32,y-3,y+3,11,12,"iv");
    }
    block(-35,-33,-35,0,7,8,"tea");
    block(-35,-33,-35,-9,23,24,"ash");
    block(-32,-28,-3,0,12,18,"deep");
    block(24,28,-3,0,11,18,"deep");
    block(27,32,-23,-18,45,49,"deep");
    block(23,26,-29,-23,45,49,"deep");
    parts.push(rod(29,-27,52,29,-27,57,1,"wood"));
    parts.push(rod(26,-27,55,32,-27,55,1,"wood"));
    return parts;
  }

  // 間口の両側にも窓を回し、角地や手前の棟は裏側から見ても階数を保つ。
  function townHouse(type) {
    const h = [24,34,27,36,22,31][type], stone = ["tan","iv","tan","ash","iv","tan"][type];
    const parts = [
      box(0,0,h/2,24,16,h/2,stone), box(0,0,1,25,17,1,"tea"),
      box(0,0,h,25,17,1.5,"iv"), box(0,0,h+1.5,22,14,1,"tan"),
    ];
    for (const sign of [-1,1]) {
      for (const x of [-17,-6,6,17]) {
        const z = h-6;
        parts.push(box(x,sign*16,z,2.6,1,3.5,"slate"),box(x,sign*17,z-4,3.5,1,1,"iv"));
        if (h>28) parts.push(box(x,sign*16,8,3,1,5,"wood"),oval(x,sign*16,13,3,1,3,"wood"));
      }
      for (const y of [-9,1,10]) parts.push(box(sign*24,y,h-6,1,2,3,"deep"));
    }
    for (const x of [-15,0,15]) {
      parts.push(box(x,16,5,4,1,5,type===2 ? "deep" : "wood"),oval(x,16,10,4,1,4,"deep"));
    }
    if (type===2 || type===4) {
      parts.push(box(0,19,14,25,5,1.5,type===2 ? "berry" : "sea"));
      for (let x=-21; x<=21; x+=7) parts.push(box(x,19,15,1.6,5,.6,"iv"));
    }
    if (type===1 || type===5) {
      parts.push(box(-5,-2,h+5,15,11,3,stone),box(-5,-2,h+9,16,12,1,"iv"));
      if (type===1) parts.push(oval(-5,-2,h+10,10,10,7,"ash"));
    } else if (type===3) {
      for (let i=0; i<8; i++) parts.push(box(0,0,h+2+i,25,17-i*2,1,"clay"));
    } else {
      parts.push(box(13,-6,h+4,7,6,2,"ash"),box(-14,6,h+4,3,3,2,"tan"));
    }
    return parts;
  }

  function monasteryWall() {
    return [box(0,0,7,30,4,7,"tan"), box(0,0,15,30,5,1.5,"iv"),
      ...[-25,0,25].map(x => box(x,0,8,2,6,8,"ash"))];
  }
  function olive() {
    return [
      rod(0, 0, 0, 0, 0, 11, 1.25, "wood"),
      rod(0, 0, 8, -6, 3, 16, .72, "wood"), rod(0, 0, 8, 6, -3, 15, .72, "wood"),
      oval(-5, 1, 16, 9, 7, 6, "moss"), oval(5, -2, 17, 9, 7, 6, "lime"),
      oval(0, 2, 22, 8, 6, 5, "moss"),
    ];
  }

  function shrub() {
    return [
      oval(-5, 1, 3.2, 8, 6, 3.2, "moss"), oval(4, -3, 4, 8, 6, 4, "lime"),
      oval(5, 5, 4, 6, 5, 3.4, "moss"),
    ];
  }

  const northStreet = [[467,190],[645,294],[764,354],[934,416],[1110,468],[1540,583]];
  const southAlley = [[118,-248],[292,-276],[420,-326],[536,-330]];
  const mod = (value, span) => ((value % span) + span) % span;
  const segmentDistance = (u, v, [ax, ay], [bx, by]) => {
    const dx = bx - ax, dy = by - ay, length = dx * dx + dy * dy;
    const t = clamp(((u - ax) * dx + (v - ay) * dy) / length, 0, 1);
    return Math.hypot(u - (ax + dx * t), v - (ay + dy * t));
  };
  const polylineDistance = (u, v, points) => {
    let distance = Infinity;
    for (let index = 1; index < points.length; index++)
      distance = Math.min(distance, segmentDistance(u, v, points[index - 1], points[index]));
    return distance;
  };

  // 広場の中央は平らに保ち、北側だけが角度を変えたスター通りへ細く続く。
  function nativityTerrain() {
    const colors = {
      plaza: "#dfd1b9", limestone: "#c6b79e", flagstone: "#d1c5af", joint: "#ac9a87",
      worn: "#bdaa94", court: "#cfb996", stone: "#c9bba6", wall: "#806956",
      terrace: "#ad8d6b", dust: "#a88c69", soil: "#90785c", moss: "#708053", lime: "#88935e",
      shade: "#69764f", rubble: "#9c8469",
    };
    const walkableMaterials = new Set(["plaza", "limestone", "flagstone", "joint", "worn", "court", "stone", "terrace", "dust"]);
    const {noise, hash} = createFieldTerrainGrid();
    const pavers = (u, v, material, rotation = 0, span = 36, course = 24) => {
      const x = u * Math.cos(rotation) + v * Math.sin(rotation);
      const y = -u * Math.sin(rotation) + v * Math.cos(rotation);
      const row = Math.floor(y / course), offset = (row & 1) * span / 2;
      const tile = Math.floor((x + offset) / span), localX = mod(x + offset, span), localY = mod(y, course);
      const variation = hash(tile, row);
      if ((localX < 3 || localY < 3) && variation < .84) return "joint";
      if (variation < .12) return "flagstone";
      if (variation > .89) return "worn";
      return material;
    };

    function sample(u, v) {
      const a = Math.abs(v), grain = noise(u / 31, v / 27), broad = noise(u / 163, v / 137);
      const squareWidth = 240 - 26*smooth(240,882,u);
      // 西正面の前庭は幅広の石板と二重の縁、広場は灰色の排水帯で緩く区画する。
      const fore = Math.max((u-104)/196,a/165);
      if (u > -65 && a < squareWidth && u < 1120) {
        if (fore < 1.04) {
          if (fore>.97 || (fore>.82 && fore<.855)) return {z:0,material:"joint"};
          return {z:0,material:pavers(u,v,"plaza",0,52,32)};
        }
        const x = u + .12*v;
        const border = Math.abs(a - (164 + .02*(u-320)));
        if (border < 5 || Math.abs(x-343)<5 || Math.abs(x-858)<5) return {z:0,material:"joint"};
        if (border < 18 || Math.abs(x-343)<14 || Math.abs(x-858)<14) return {z:0,material:"plaza"};
        return {z:0,material:pavers(u,v,a>173 ? "limestone" : "flagstone",.12,48,28)};
      }
      const northRoad = polylineDistance(u, v, northStreet);
      if (northRoad < 50) {
        const rotation = Math.atan2(468 - 246, 1110 - 512);
        return {z: 0, material: northRoad > 40 ? "stone" : pavers(u, v, "limestone", rotation, 31, 21)};
      }
      const southRoad = polylineDistance(u, v, southAlley);
      if (southRoad < 36) return {z: 0, material: southRoad > 28 ? "stone" : pavers(u, v, "court", -.2, 29, 19)};

      if (u>=1100 && a < 209-130*smooth(1100,1360,u))
        return {z:0,material:pavers(u,v,"limestone",.12,38,22)};
      // 街区の内側には石造りの中庭と段のある小さな果樹園が交互に現れる。
      const outer = Math.max(a-278, -u-48, u-1090);
      const lane = Math.abs(mod(u+.17*v,236)-120);
      const z = Math.floor(Math.max(0,outer)/154)*8;
      if (lane<18 || Math.abs(mod(outer,154)-86)<13)
        return {z,material:pavers(u,v,"stone",.16,30,22)};
      if (outer<100 || (broad>.44 && outer<420))
        return {z,material:grain>.63 ? "worn" : grain>.31 ? "terrace" : "court"};
      return {z,material:grain>.65 ? "moss" : broad>.48 ? "lime" : grain>.36 ? "soil" : "rubble"};
    }
    const shades = [.78, .88, .95, 1, 1.07, 1.15, 1.23];
    return {
      base: "land", color: colors.plaza, floorColor: colors.plaza, colors, walkableMaterials, sample, features: [],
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
        for (let row = 0; row < width; row++) for (let col = 0; col < width; col++) {
          const index = row * width + col, u = 500 + (row - half) * cell, v = (half - col) * cell;
          const {z, material} = sample(u, v);
          heights[index] = origin + Math.round(z / cell);
          highest = Math.max(highest, heights[index]);
          tops[index] = palette[material];
          tops[index] += 3;
          const paved = ["plaza", "limestone", "flagstone", "joint", "worn", "court", "stone", "terrace", "dust", "wall"].includes(material);
          sides[index] = palette[paved ? "wall" : material] + 2;
        }
        
        const surface = {...renderer, drawStack(canvas, volume, angle, options) {
          return renderer.drawStack(canvas, volume, angle, {...options, surface: true});
        }};
        const baked = bakeFieldTerrain(surface, camera, grid, origin, heights, tops, highest,
          (_row, _col, index, layer) => sides[index] + (layer % 4 === 0 ? 1 : 0));
        baked.materialAt = (u, v) => {
          const row = Math.round((u - 500) / cell) + half, col = half - Math.round(v / cell);
          return row >= 0 && row < width && col >= 0 && col < width ? names[tops[row * width + col]] : null;
        };
        return baked;
      },
    };
  }

  const terrain = nativityTerrain(), fort = nativityFacade();
  registerRegionalField({
    country: "asia", id: 8, key: "palestine", place: "パレスチナ",
    name: "ベツレヘム、降誕教会とマンガー広場",
    site: "ベツレヘム旧市街、マンガー広場東端の降誕教会西正面とスター通りの接続部",
    landmark: "降誕教会ナルテックス西正面の謙遜の門と石灰岩の控え壁",
    description: "ベツレヘムの降誕教会はマンガー広場の東端に立ち、低い謙遜の門を西へ開く。戦場では門前から広場までを平らな石タイルでつなぎ、北側だけをスター通りへ曲がる細街路として縮めた。南側は修道院側の小前庭と石壁、奥は厚い西正面と、長さを縮めた身廊の鉛葺き屋根で囲む。",
    sources: [
      ["UNESCO｜降誕教会、三つの修道院、マンガー広場とスター通りの巡礼路", "https://whc.unesco.org/en/list/1433/"],
      ["UNESCO保全報告｜現況平面・断面とナルテックスの構成、身廊の鉛葺き屋根（14頁）", "https://whc.unesco.org/document/139886#page=17"],
      ["UNESCO保全報告｜広場側の控え壁、北フランシスコ会・南アルメニア会との接続、1609年の古図", "https://whc.unesco.org/document/139886#page=18"],
      ["UNESCO保全報告｜ナティビティ広場の石タイル、地下層、貯水槽と前庭の調査", "https://whc.unesco.org/document/185220#page=4"],
      ["Visit Palestine｜マンガー広場東端の降誕教会と低い謙遜の門", "https://visitpalestine.ps/destinations/bethlehem-landing-page-2/bethlehem-religious-and-historical-sites/church-of-nativity-bethlehem/"],
      ["Visit Palestine｜降誕教会西正面の現地写真", "https://visitpalestine.ps/wp-content/uploads/2025/09/Church-of-Nativity-768x1024.jpg"],
    ],
    terrain, fort, fortScale,
    build(art, {renderer, model, stamp, sceneryFrame}) {
      const ground = terrain.build(renderer, art.camera);
      const scene = createFieldScenery(ground, sceneryFrame, terrain.color, art.camera.pitch);
      model("nativity-facade", fort);
      for (let k=0;k<6;k++) model("nativity-house-"+k,townHouse(k));
      model("nativity-monastery-wall", monasteryWall());
      const nave = [box(0,0,12,30,25,12,"tan"),box(0,0,24,30,26,2,"ash"),
        box(0,0,30,30,13,5,"iv")];
      for (const side of [-1,1]) for (let x=-25;x<=25;x+=10)
        nave.push(box(x,side*13,30,1,1,2,"slate"),box(x,side*25,11,1,1,5,"tea"));
      for (let i=0;i<7;i++) nave.push(box(0,0,35+i,30,14-2*i,1,"steel"));
      model("nativity-nave",nave);
      model("nativity-olive", olive());
      model("nativity-shrub", shrub());

      const place = (name, u, v, size = 1, angle = heading, stretch = 1) =>
        scene.place(name, u, v, size, angle, undefined, stretch);
      const along = heading + 90;
      let seed = 808;
      const random = () => (seed = Math.imul(seed, 1664525) + 1013904223 >>> 0) / 4294967296;
      // 区間ごとに間口を分割し、通りの両側で正面を反転する。
      function row(points, side, pattern, size=1.18) {
        let i=0;
        for (let j=1;j<points.length;j++) {
          const [x,y]=points[j-1], du=points[j][0]-x, dv=points[j][1]-y;
          const angle=along+Math.atan2(dv,du)*180/Math.PI+(side<0?180:0);
          const span=Math.hypot(du,dv), count=Math.max(1,Math.round(span/(53*size)));
          for (let k=0;k<count;k++) {
            const t=(k+.5)/count, u=x+du*t, v=y+dv*t, kind=pattern[i++%pattern.length];
            if (kind===-1) {
              place("nativity-olive",u,v,1.46,angle);
              place("nativity-shrub",u+19,v+13,1.22,angle);
            } else if (kind===-2) {
              place("nativity-monastery-wall",u,v,.92,angle,span/count/55);
            } else {
              const s=size*(1+(kind%3-1)*.06);
              place("nativity-house-"+kind,u,v,s,angle,(span/count-2)/(50*s));
            }
          }
        }
      }
      // 身廊から両側の修道院棟へ続く石造の接続部。
      place("nativity-nave",-99,0,1.1,along,2.88);
      row([[-16,-53],[-16,53]],-1,[0,0],1.1);
      row([[1212,-284],[1350,-282],[1490,-259]],1,[0,3,5,1,2]);
      row([[147,862],[496,959],[881,1009]],-1,[3,1,5,-1,4,0],1.27);
      // 教会両脇の修道院と南側の小前庭。
      row([[-16,-56],[-16,-304]],1,[3,1,0,5]);
      row([[-18,56],[-18,320]],-1,[5,0,1,3]);
      row([[-32,-314],[227,-324],[398,-392],[573,-392]],1,[1,5,0,0,-1,3,0,1,5]);
      row([[-15,-232],[275,-255],[361,-277],[373,-353]],1,[-2,-2,-2,-2]);
      row([[573,-392],[589,-270],[873,-263],[1108,-236]],1,[0,5,3,0,-1,2,4,1,0,3]);
      // 北西のスター通りは広場に向かって開く。道路の内側の棟は分岐から離す。
      row([[-28,326],[220,330],[438,323],[569,350],[744,434],[944,509],[1170,570]],-1,[5,3,0,0,1,-1,2,4,0,3,5,1,0,4,2]);
      row([[829,301],[1050,379],[1360,463]],1,[0,2,4,1,3,0,2],1.02);
      row([[1143,-279],[1143,-160]],1,[1,3]);
      row([[1154,172],[1154,377]],1,[0,4,2]);
      for (const side of [-1,1]) {
        row([[-225,side*146],[-225,side*491]],side,[1,0,3,5,3]);
        row([[-200,side*475],[330,side*461],[578,side*512],[962,side*637],[1390,side*728]],
          -side,[0,1,3,-1,5,2,4,-1,3,1,0,0,-1,5]);
        row([[58,side*679],[411,side*648],[770,side*772],[1170,side*848]],
          -side,[5,3,1,0,-1,4,2,0,1,-1],1.35);
        for(const [u,v] of [[-140,95],[-132,303],[87,394],[375,438],[699,513],
          [1023,574],[1276,306],[247,553],[498,599],[730,665],[916,739],[534,863],[396,783],[790,874],[1322,576],[908,-389],[1076,-387],[1110,248]]) {
          for(let i=0;i<20;i++) {
            const a=i*2.4, r=Math.sqrt(i)*16;
            const x=u+Math.cos(a)*r, y=side*(v+Math.sin(a)*r*.7);
            if(polylineDistance(x,y,northStreet)<56 || polylineDistance(x,y,southAlley)<42) continue;
            place(i%3 ? "nativity-olive" : "nativity-shrub",x,y,1+random()*.65,heading+i*53);
          }
        }
      }
      return {
        ...scene,
        terrain: ground,
        name: this.name,
        description: this.description,
        drawEnemyFort(ctx, x, y, scale) { stamp(ctx, "nativity-facade", x, y, scale * fortScale); },
      };
    },
  });
})();
