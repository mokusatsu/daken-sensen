"use strict";

(() => {
  const heading = battleArt.camera.heading,  waterLevel = -8, fortScale = 1.68;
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

  // 主塔の地上入口の敷居を原点にする。正面は +y、塔と基部は x±35、y=-35..0、z=0..59 に収める。
  function kuwaitMainTower() {
    const parts = [];
    // 東のスロープに面する白い裾と暗い戸口。
    parts.push(taper(0,-18,0,3,17,17,.82,"ash"));
    parts.push(taper(0,-18,2,10,14,6,.9,"iv"));
    parts.push(box(0,-6,4.5,4.5,2,4.5,"ink",.7));
    // 下球を大きく、上球を小さく離し、二球の間と上下に白い軸を残す。
    parts.push(taper(0, -18, 7, 49, 7.2, 1.45, .8, "iv"));
    parts.push(oval(0, -18, 27, 12.2, 9.6, 10.6, "sea"));
    parts.push(oval(0, -18, 47.1, 7.25, 5.8, 6.55, "sky"));
    for (const [x, z, color] of [[-6,26.2,"sky"],[0,27.1,"ash"],[6,26.2,"ice"]])
      parts.push(oval(x, -8.45, z, 1.05, .45, 3.4, color));
    for (const [x, z, color] of [[-3.2,46.7,"ash"],[0,47.25,"ice"],[3.2,46.7,"sea"]])
      parts.push(oval(x, -12.05, z, .78, .38, 2.1, color));
    parts.push(taper(0, -18, 53.8, 3.4, 1.7, .6, .8, "iv"));
    parts.push(rod(0, -18, 56.7, 0, -18, 58, .55, "ash"));

    for(const side of [-1,1]) parts.push(box(side*9,-5,1,2,5,1,"ash",1));
    return parts;
  }

  // 近くの一球の貯水塔と、二塔を照らす細い照明塔。どちらも出撃口にはしない。
  function reservoirTower() {
    return [
      oval(0, 0, 2.3, 8.5, 7, 2.3, "ash"), box(0, 0, 4.5, 6.5, 5.4, 2.2, "iv", 2),
      taper(0, 0, 6, 35, 5.1, 1.55, .82, "iv"), oval(0, 0, 31, 8.5, 6.9, 8.3, "sea"),
      oval(0, 6.55, 31, 6.2, .45, 2.15, "ice"), oval(-3.7, 6.75, 31, .9, .34, 2.7, "ash"),
      oval(3.2, 6.75, 31.4, .9, .34, 2.7, "sky"), taper(0, 0, 39.2, 3.8, 1.6, .48, .8, "iv"),
    ];
  }

  function lightingTower() {
    return [
      oval(0, 0, 1.8, 5.7, 4.8, 1.8, "ash"), taper(0, 0, 3, 38, 2.25, .62, .78, "iv"),
      oval(0, 0, 38.5, 1.8, 1.8, 1.8, "sea"), rod(0, 0, 40, 0, 0, 44, .48, "ash"),
    ];
  }

  function datePalm() {
    const parts=[taper(0,0,0,31,2.7,1.5,1,"wood"),oval(0,0,31,6,6,5,"tea")];
    for(let i=0;i<11;i++){
      const a=2.4*i, x=Math.cos(a), y=Math.sin(a), r=16+(i%4)*2, z=36+i%5;
      const color=i%3===0?"lime":"moss";
      parts.push(rod(0,0,31,x*r*.53,y*r*.53,z,3,color),
        rod(x*r*.53,y*r*.53,z,x*r,y*r,z-7-i%4,2.4,color));
    }
    return parts;
  }

  function lowShrub() {
    return [
      oval(-4, -1, 3.2, 7, 5.2, 3.3, "moss"), oval(4, 2, 3.8, 7.2, 5.6, 3.9, "lime"),
      oval(1, 5, 4.3, 5.4, 4.4, 3.7, "moss"),
    ];
  }

  function flowerBed() {
    const parts = [box(0, 0, 1.4, 13, 6, 1.4, "moss", 2), oval(0, 0, 2.5, 11, 4.6, .7, "lime")];
    for (const [x, y, color] of [[-7,-2,"pink"],[-3,2,"gold"],[2,-2,"red"],[7,2,"lil"],[-1,0,"pink"]]) {
      parts.push(rod(x, y, 2, x, y, 5.3, .32, "moss"), oval(x, y, 5.6, 1.2, 1.2, 1.5, color));
    }
    return parts;
  }

  function shorelineRock() {
    return [
      oval(-7, -3, 3.2, 10, 7, 3.2, "slate"), oval(5, 2, 4.4, 10, 8, 4.4, "ash"),
      oval(2, 5, 6.3, 7, 6, 3.3, "tea"),
    ];
  }

  function seawall() {
    return [
      box(0, 0, 3.2, 25, 3.2, 3.2, "slate", 1), box(0, 0, 7.2, 25, 3.7, 1.1, "ash", 1),
      ...[-17, -8, 0, 8, 17].map(x => box(x, 0, 10, 2.2, 3.6, 2, "iv", 1)),
    ];
  }

  function promenadeLamp() {
    return [
      oval(0, 0, 1.4, 3.4, 3.4, 1.4, "ash"), rod(0, 0, 2, 0, 0, 18, .65, "iv"),
      oval(0, 0, 18.8, 2.2, 2.2, 1.7, "gold"),
    ];
  }

  // +v 側を湾に開き、主塔の東面から円形の芝地と舗装前庭へ出る。
  function kuwaitTerrain() {
    const colors = {
      paving: "#ddd4bd", joint: "#cfc6af", promenade: "#d5cab2", court: "#eee4cd",
      grass: "#99aa70", lawn: "#b2bd7c", soil: "#b6a879", mulch: "#9b8f67",
      stone: "#9b9b91", wall: "#7e827d", rock: "#777b76", sand: "#d5caa7",
      water: "#3d91a9", waterLight: "#59aec0", shallows: "#79c7c3",
    };
    const wet = new Set(["water", "waterLight", "shallows"]);
    const walkableMaterials = new Set(["paving", "joint", "promenade", "court", "grass", "lawn", "soil", "sand"]);
    const {noise, hash} = createFieldTerrainGrid();
    const pavers = (u, v, material, width = 26, height = 18) => {
      const row = Math.floor(v / height), offset = (row & 1) * width / 2;
      return v - row * height < 2.2 || u + offset - Math.floor((u + offset) / width) * width < 2.2 ? "joint" : material;
    };
    const shoreAt = u => 355 + 54*Math.cos((u-55)/140) + 27*Math.sin(u/86) +
      8*(noise(u/71,19)-.5) + 38*smooth(960,1440,u);
    function sample(u,v) {
      const grain=noise(u/23,v/21), broad=noise(u/149,v/103);
      const shore=shoreAt(u)-v;
      if (shore < 0) {
        const glint = noise((u * .69 - v * .43) / 78, (u * .43 + v * .69) / 12);
        return {z: waterLevel, material: shore > -22 ? "shallows" : glint > .78 ? "waterLight" : "water"};
      }
      if (shore < 16) return {z:0,material:grain>.63?"rock":"stone"};
      if (shore < 71) return {z:0,material:pavers(u,v,"promenade",36,28)};
      const lawn = grain+.3*broad>.92?"soil":broad+.32*grain>.66?"grass":"lawn";
      const radius=Math.hypot(u+18,v-34);
      const inner=Math.hypot(u-446,v+15);
      const garden=Math.hypot((u-830)*.76,v+451);
      const path=v+30*Math.sin((u-60)/213);
      const walk=width=>Math.abs(path)<width;
      const outer=Math.abs(v+357-69*Math.cos((u-235)/144));
      const ring=Math.min(Math.abs(radius-210),Math.abs(garden-224));
      const border=Math.min(Math.abs(radius-246),Math.abs(inner-157),Math.abs(inner-174));
      // 中央の広場は舗装の色だけを変えた八方向の石象嵌。段差を設けない。
      if (inner<119) {
        const theta=Math.atan2(v+15,u-446);
        const offset=theta-Math.round(theta*4/Math.PI)*Math.PI/4;
        const inset=inner*(Math.cos(offset)+3.6*Math.abs(Math.sin(offset)));
        if (inner>111 || inner<25 || inset<99) return {z:0,material:inner<16 || inset<91 && offset<0?"joint":"soil"};
      }
      if (border<5 && u>40) return {z:0,material:"soil"};
      if (ring<19 || outer<22 || (u>960 && Math.abs(path)<72))
        return {z:0,material:pavers(u,v,"promenade",40,24)};
      if (radius<183 && (u<36 || Math.abs(v)>144)) {
        const between=u>=-135 && Math.abs(v-u*.05)<14;
        const spur=v>=0 && v<109 && Math.abs(u+74)<10;
        return {z:0,material:radius<148 && !between && !spur ? lawn:"court"};
      }
      if (walk(68) || inner<155 || Math.hypot(u-920,v)<158)
        return {z:0,material:pavers(u,v,"court",40,24)};
      if (walk(78)) return {z:0,material:"soil"};
      if (walk(141+23*Math.cos(u/75)) || (u>16 && u<978 && Math.abs(v)<186 && shore<90))
        return {z:0,material:pavers(u,v,"paving",40,32)};
      const far=Math.max(Math.abs(v)-420,-u-300,u-1190);
      const z=4*Math.floor(smooth(2,114,far)*(4+9*broad));
      return {z,material:z>8 && grain>.66?"mulch":lawn};
    }

    const shades = [.78, .88, .95, 1, 1.07, 1.15, 1.23];
    return {
      base: "land", color: colors.paving, floorColor: colors.paving, colors, walkableMaterials, sample, shoreAt, features: [],
      isWater(u, v) { return wet.has(sample(u, v).material); },
      build(renderer, camera) {
        const grid = createFieldTerrainGrid(412, 3.5);
        const {cell, half, width, area} = grid, origin = 14;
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
          const paved = ["paving", "joint", "promenade", "court", "stone", "sand"].includes(material);
          sides[index] = palette[wet.has(material) ? "stone" : paved ? "wall" : material] + 2;
        }
        
        const surface = {...renderer, drawStack(canvas, volume, angle, options) {
          return renderer.drawStack(canvas, volume, angle, {...options, surface: true});
        }};
        const baked = bakeFieldTerrain(surface, camera, grid, origin, heights, tops, highest, (_row, _col, index) => sides[index]);
        baked.materialAt = (u, v) => {
          const row = Math.round((u - 500) / cell) + half, col = half - Math.round(v / cell);
          return row >= 0 && row < width && col >= 0 && col < width ? names[tops[row * width + col]] : null;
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

  function waterMotion(ground, camera, terrain) {
    const frac = value => value - Math.floor(value);
    return (ctx, view, seconds) => {
      if (seconds === null) return;
      const mask = ground.waterMask(ctx, view), {width, height, scale, middle} = view;
      ctx.save();
      ctx.fillStyle = "#d6eee5";
      for (let index = 0; index < 330; index++) {
        const u = -640 + 2320 * frac(index * .618);
        const phase = seconds * (.23 + .13 * frac(index * .507)) + index * 1.817;
        const drift = frac(phase);
        const v = terrain.shoreAt(u) + 18 + 560 * frac(index * .371);
        const x = Math.round(width / 2 + (-(u - 500) * sine - v * cosine + drift * 14) * scale);
        const y = Math.round(middle + (((u - 500) * cosine - v * sine) * camera.pitch - waterLevel + drift * 2) * scale);
        if (y < 0 || y >= height) continue;
        const length = Math.max(2, Math.round((4 + 12 * frac(index * .871)) * scale));
        ctx.globalAlpha = .45 * Math.sin(Math.PI * drift);
        for (let pixel = 0; pixel < length; pixel++) {
          const px = x + pixel, py = y + (pixel > length * .7 ? 1 : 0);
          if (px >= 0 && px < width && py >= 0 && py < height && mask[py * width + px]) ctx.fillRect(px, py, 1, 1);
        }
      }
      ctx.restore();
    };
  }

  const terrain = kuwaitTerrain(), fort = kuwaitMainTower();
  registerRegionalField({
    country: "asia", id: 11, key: "kuwait", place: "クウェート",
    name: "クウェート・タワーズと湾岸プロムナード",
    site: "クウェート市ダスマン、クウェート・タワーズの円形緑地基部とアラビア湾岸プロムナード",
    landmark: "クウェート・タワーズ主塔の二つの青緑色の球体、第二塔、照明塔と地上入口",
    description: "クウェート・タワーズの二球の主塔から東へ延びるスロープを、湾岸の遊歩道につながる平らな前庭に広げた。西側の一球の貯水塔と南西側の照明塔を主塔に寄せ、南に曲がる岩護岸とヤシの並木を配置した。広場の舗装には八方向の模様を加えている。",
    sources: [
      ["Esri World Imagery｜北を上にした主塔東側のスロープと三塔の足元", "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/18/108665/166026"],
      ["UNESCO 暫定一覧｜クウェート・タワーズ（三塔の三角配置、円形緑地基部、地上入口とランプ）", "https://whc.unesco.org/en/tentativelists/5933/"],
      ["Touristic Enterprises Company｜Kuwait Tower（湾岸道路沿いの来訪者施設と現地写真）", "https://tec.com.kw/Attractions/detail/Kuwait-Tower"],
      ["Malene Bjørn 建築資料｜主塔・第二塔の断面、二球と一球、入口ホール", "https://s3.amazonaws.com/media.archnet.org/system/publications/contents/2836/original/DPT0360.pdf?1384768003=#page=2"],
      ["クウェート中央統計局｜湾岸の曲線護岸、遊歩道、緑地と三塔の空撮写真", "https://sdg.csb.gov.kw/SDGBulletin_EN?handler=ExportPDF&st_id=8#page=13"],
      ["OpenStreetMap 由来の敷地図｜主塔群、南西側の Entrance & Tickets、周辺歩道", "https://mapcarta.com/37247752"],
    ],
    terrain, fort, fortScale,
    build(art, {renderer, model, stamp, sceneryFrame}) {
      const ground = terrain.build(renderer, art.camera);
      const scene = createFieldScenery(ground, sceneryFrame, terrain.color, art.camera.pitch);
      model("kuwait-main-tower", fort);
      model("kuwait-reservoir-tower", reservoirTower());
      model("kuwait-lighting-tower", lightingTower());
      model("kuwait-palm", datePalm());
      model("kuwait-shrub", lowShrub());
      model("kuwait-flower-bed", flowerBed(), heading, true);
      model("kuwait-shore-rock", shorelineRock());
      model("kuwait-seawall", seawall());
      model("kuwait-promenade-lamp", promenadeLamp());

      const place = (name, u, v, size = 1, angle = heading, stretch = 1) =>
        scene.place(name, u, v, size, angle, undefined, stretch);
      const along = heading + 90;
      let seed = 1107;
      const random = () => (seed = Math.imul(seed, 1664525) + 1013904223 >>> 0) / 4294967296;
      const clearLane = (u, v, margin = 0) => u > 20 - margin && u < 982 + margin && Math.abs(v) < 236 + margin;

      // 三角配置の二塔は主塔の後方へ寄せ、入口や進軍帯には重ねない。
      place("kuwait-reservoir-tower",-129,-10,1.22,heading);
      place("kuwait-lighting-tower",-74,103,1.06,heading);

      function wall(points) {
        for (let index = 1; index < points.length; index++) {
          const [u, v] = points[index - 1], du = points[index][0] - u, dv = points[index][1] - v;
          const length = Math.hypot(du, dv), count = Math.max(1, Math.ceil(length / 46));
          const angle = along + Math.atan2(dv, du) * 180 / Math.PI;
          for (let n = 0; n < count; n++) {
            const t = (n + .5) / count;
            place("kuwait-seawall", u + du * t, v + dv * t, .74, angle, (length / count + 2) / (50 * .74));
          }
        }
      }

      // 護岸は遊歩道の水際だけに追従し、両端で陸上の植栽帯へ溶かす。
      const shorePoints=[];
      for(let u=-326;u<=1500;u+=29) shorePoints.push([u,terrain.shoreAt(u)-13]);
      wall(shorePoints);
      for(let u=-320;u<=1500;u+=13+random()*11){
        place("kuwait-shore-rock",u,terrain.shoreAt(u)-3,.52+random()*.51,heading+u);
      }
      for(let u=-316;u<=1430;u+=108){
        const coast=terrain.shoreAt(u);
        place("kuwait-promenade-lamp",u,coast-24,1.04,heading);
        if(coast>361) place("kuwait-palm",u,coast-85,1.04,heading+u);
      }

      function cluster(cx, cy, rx, ry, count, palms = false) {
        for (let index = 0; index < count; index++) {
          const angle = random() * Math.PI * 2, radius = Math.sqrt(random());
          const u = cx + Math.cos(angle) * rx * radius, v = cy + Math.sin(angle) * ry * radius;
          const material = terrain.sample(u, v).material;
          if (clearLane(u, v, 20) || terrain.isWater(u, v) || ["paving", "joint", "promenade", "court", "stone", "rock"].includes(material)) continue;
          const tall = palms && random() < .31 && (u < -45 || u > 1080 || Math.abs(v) > 325);
          place(tall ? "kuwait-palm" : random() < .38 ? "kuwait-flower-bed" : "kuwait-shrub", u, v,
            tall ? 1.08 + random() * .47 : 1 + random() * .64, heading + random() * 360, tall ? .94 + random() * .18 : 1);
        }
      }
      for (const patch of [
        [-206, -236, 112, 82, 26, true], [-252, 145, 74, 92, 23, true], [-40, -332, 122, 70, 29, true],
        [306, -287, 142, 83, 34, true], [660, -293, 168, 88, 43, true], [988, -275, 127, 94, 35, true],
        [-170, 235, 92, 42, 22, false], [258, 260, 172, 41, 32, false], [696, 224, 192, 44, 38, false], [1115, 178, 83, 69, 24, true],
      ]) cluster(...patch);

      // 園路沿いの低い花壇と、外周のヤシの木立。
      for (const patch of [
        [380,-504,155,90,38,true],[643,-536,148,94,44,true],[900,-574,132,94,35,true],
        [1175,-398,106,134,44,true],[1364,-235,141,114,42,true],[1310,98,87,166,58,true],
        [-108,147,59,38,13,false],[-160,58,18,65,8,false],
      ]) cluster(...patch);
      for(let u=-245;u<=1380;u+=21+random()*8) {
        const v=terrain.shoreAt(u)-89;
        if(v<227 || !["grass","lawn","soil"].includes(terrain.sample(u,v).material)) continue;
        place(random()<.44?"kuwait-flower-bed":"kuwait-shrub",u,v,.91+random()*.39,
          along+Math.atan2(terrain.shoreAt(u+20)-terrain.shoreAt(u-20),40)*180/Math.PI);
      }
      return {
        ...scene,
        terrain: ground,
        name: this.name,
        description: this.description,
        hasMotion: true,
        paintMotion: waterMotion(ground, art.camera, terrain),
        drawEnemyFort(ctx, x, y, scale) { stamp(ctx, "kuwait-main-tower", x, y, scale * fortScale); },
      };
    },
  });
})();
