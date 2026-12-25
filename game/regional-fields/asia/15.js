"use strict";

(() => {
  const heading = battleArt.camera.heading,  waterLevel = -4, fortScale = 1.66;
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

  // 小岩島の中心から東岸の敷居まで。二つの断面を同じ座標系で接続する。
  const crossing = 91;
  function wadiPavilion() {
    const parts = [
      taper(0,0,0,4,25,24,.92,"tan"), taper(0,0,4,2,24,24,.92,"iv"),
      taper(0,0,6,2,21,21,.95,"tan"), taper(0,0,8,1,20,20,.95,"iv"),
    ];
    for (let i=0; i<6; i++) {
      const angle = i*Math.PI/3, x = Math.cos(angle)*16, y = Math.sin(angle)*16;
      parts.push(taper(x,y,8,25,2,1.7,1,"wood"),taper(x,y,8,4,2.6,2.6,1,"ash"),
        rod(x,y,26,x*.62,y*.62,33,1.4,"wood"));
    }
    for (const x of [-12,12]) parts.push(box(x,0,12,2,7,1.5,"tan"));
    parts.push(box(0,0,34,22,22,1.5,"wood",5));
    for (let i=0; i<14; i++) {
      const r = 23-i*1.52;
      parts.push(box(0,0,36+i,r,r,1,i%4===0 ? "tea" : "tan",r*.28));
    }
    for (let i=0;i<8;i++) {
      const a = i*Math.PI/4, r = i%2 ? 28 : 23;
      parts.push(rod(r*Math.cos(a),r*Math.sin(a),36,0,0,51,1.05,"wood"));
    }
    parts.push(oval(0,0,51,2,2,2,"tea"));
    return parts;
  }

  function footbridge() {
    const parts = [box(0,-19,4,8,15,1.3,"slate"),box(0,-19,6,8,15,1,"tan"),box(0,-7,2.5,8,2,2.5,"tan")];
    for (const side of [-1,1]) {
      const x = side*8;
      parts.push(box(side*11,-7,2,4,6,2,"tan",1),box(side*11,-7,4,4,6,1,"iv"));
      for (const y of [-33,-24,-15,-6]) parts.push(box(x,y,11,1,1,5,"steel"));
      for (const z of [11,16]) parts.push(box(x,-19,z,1,14.5,.85,"steel"));
    }
    return parts;
  }

  function datePalm() {
    const parts = [taper(0, 0, 0, 30, 2.6, 1.3, 1, "wood"), oval(0, 0, 30, 5.8, 5.8, 4.8, "moss")];
    for (let index = 0; index < 11; index++) {
      const angle = index * Math.PI * 2 / 11 + .18, x = Math.cos(angle), y = Math.sin(angle);
      parts.push(rod(0, 0, 30, x * 11, y * 11, 36 + index % 4, 2.05, index % 3 ? "moss" : "lime"));
      parts.push(rod(x * 11, y * 11, 36 + index % 4, x * 20, y * 20, 27 + index % 5, 1.35, index % 3 ? "moss" : "lime"));
    }
    return parts;
  }

  function restShelter() {
    const parts = [box(0,0,2,22,16,2,"tan",1),box(0,0,5,21,15,1.4,"iv",1),
      box(0,-12,13,19,2,8,"wood"),box(0,0,10,12,5,3,"iv")];
    for (const x of [-17,17]) for (const y of [-11,11]) parts.push(box(x,y,13,1.7,1.7,9,"wood"));
    for (let i=0; i<7; i++) parts.push(box(0,0,21+i*2,24-3*i,17-2.5*i,1.4,i?"red":"wood"));
    return parts;
  }

  function limestoneShelf() {
    return [
      oval(-7, 1, 6, 25, 17, 9, "tan"), oval(12, -6, 6, 15, 15, 8, "ash"),
      oval(4, 0, 11, 26, 20, 6, "tan"), oval(3, -1, 14, 25, 18, 5, "iv"),
      oval(-10, -5, 17, 17, 11, 4, "tan"), oval(-11, -4, 19, 15, 11, 3, "iv"),
    ];
  }

  function roundedRock() {
    return [
      oval(-6, -2, 3.6, 11, 8, 3.6, "iv"), oval(5, 4, 5.2, 12, 9, 5.2, "tan"),
      oval(8, -5, 8.5, 7, 6, 4.2, "tea"),
    ];
  }

  function riverShrub() {
    return [
      oval(-5, -2, 3.2, 8, 6, 3.2, "moss"), oval(4, 2, 4.5, 8.5, 6.4, 4.5, "lime"),
      oval(0, 6, 5.4, 6.5, 4.8, 3.6, "moss"),
    ];
  }

  // 主池の西岸・東岸と、南へ流れる細い水路を別の輪郭でつなぐ。
  function wadiTerrain() {
    const colors = {
      path: "#e2d2b5", sandstone: "#c6a685", chalk: "#eddec9", gravel: "#bca186", shingle: "#d4b99f",
      sand: "#d5bd9b", tea: "#b79272", cliff: "#9d7144", wall: "#a88a70",
      water: "#226c6c", waterLight: "#4b9da0", shallows: "#72b6aa",
    };
    const wet = new Set(["water", "waterLight", "shallows"]);
    const walkableMaterials = new Set(["path", "sandstone", "chalk", "gravel", "shingle", "sand"]);
    const {noise, hash} = createFieldTerrainGrid();
    // 橋の北で谷が北東へ折れ、南では小岩島を過ぎて細くなる。
    function banks(v) {
      const bend = smooth(157,470,-v), out = smooth(90,330,v);
      const ripple = Math.sin(v/21)*6 + Math.sin(v/9)*3;
      const bank = 43 - 16*Math.sin(v/64)**2 + ripple + bend*394 + 40*Math.sin(v/35)*bend
        + Math.max(0,v-210)*.73 + out*36 + Math.max(0,-v-520)*.49;
      const width = 167 + bend*156 - 230*smooth(410,678,-v) - out*84
        + 24*Math.sin(v/53) + 14*Math.sin(v/23);
      // 橋台前の岩盤を平らに残し、南北の岩棚は進軍帯の外側から池へ張り出す。
      const apron = 54 + (Math.min(bank,52)-54)*smooth(22,58,Math.abs(v));
      const east = apron + (bank-apron)*smooth(211,286,Math.abs(v));
      return [east-width, east];
    }
    function sample(u, v) {
      const grain = noise(u / 31, v / 27), broad = noise(u / 154, v / 123);
      const [west,east] = banks(v);
      const island = Math.hypot(u - (battleArt.fieldLayout.forts[0]-crossing), v*.94) - 44 + 2*Math.sin(v/10);
      const shore = Math.max(west-u,u-east,-island);
      if (shore < 0) {
        const glint = noise((u * .63 - v * .23) / 72, (u * .28 + v * .58) / 19);
        const shallow = shore > -11 - grain*12;
        return {z: waterLevel, material: shallow ? "shallows" : glint > .74 ? "waterLight" : "water"};
      }
      if (island <= 0) return {z: 0, material: grain > .47 ? "chalk" : "sandstone"};
      const line = v + 28 * Math.sin(u/88) - 48*Math.sin(u/171);
      const ribs = u*.25 + v*.66 + broad*98 + 6*grain + 18*Math.sin(u/46);
      const vein = Math.abs(ribs - 74*Math.round(ribs/74));
      const outer = Math.max(Math.abs(v) - 239, 3-u, u-1025);
      const rise = smooth(0,261,outer) * smooth(46,180,shore);
      const ridge = 22+63*broad+10*Math.sin(ribs/17)+10*grain;
      const z = 8*Math.floor(rise*ridge/8);
      if (z >= 8) {
        const seam = (z/8 + Math.floor(ribs/115) + 300) % 4;
        return {z, material: seam===0 ? "tea" : seam===1 ? "sandstone" : grain>.66 ? "chalk" : "shingle"};
      }
      if (shore < 15 + grain*18) return {z: 0, material: grain > .53 ? "chalk" : "shingle"};
      const path = Math.min(Math.abs(line),Math.abs(u-70+.33*v + 27*Math.sin(v/63))*.88);
      if (path < 50 + broad*42) return {z:0,material: grain>.76 ? "sand" : "path"};
      if (vein < 4 || grain < .18) return {z:0, material:"chalk"};
      return {z:0, material: grain > .71 ? "gravel" : broad + .1*Math.sin(ribs/12) > .59 ? "sandstone" : "sand"};
    }

    const shades = [.78, .88, .95, 1, 1.07, 1.15, 1.23];
    return {
      base: "land", color: colors.path, floorColor: colors.path, colors, walkableMaterials, sample, banks, features: [],
      isWater(u, v) { return wet.has(sample(u,v).material); },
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
          const paved = ["path", "sandstone", "chalk", "gravel", "shingle", "sand", "tea", "cliff"].includes(material);
          sides[index] = palette[wet.has(material) ? "cliff" : paved ? "wall" : material] + 2;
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

  function waterMotion(ground, camera) {
    const frac = value => value - Math.floor(value);
    return (ctx, view, seconds) => {
      if (seconds === null) return;
      const mask = ground.waterMask(ctx, view), {width, height, scale, middle} = view;
      ctx.save();
      ctx.fillStyle = "#d9eee7";
      for (let index = 0; index < 520; index++) {
        const v = -730 + 1570 * frac(index * .371), [west, east] = terrain.banks(v), u = west + (east-west) * frac(index * .618);
        const phase = seconds * (.18 + .1 * frac(index * .503)) + index * 1.817, drift = frac(phase);
        const x = Math.round(width / 2 + (-(u - 500) * sine - v * cosine + drift * 11) * scale);
        const y = Math.round(middle + (((u - 500) * cosine - v * sine) * camera.pitch - waterLevel + drift * 1.5) * scale);
        if (x < 0 || x >= width || y < 0 || y >= height) continue;
        const length = Math.max(2, Math.round((4 + 9 * frac(index * .873)) * scale));
        ctx.globalAlpha = .4 * Math.sin(Math.PI * drift);
        for (let pixel = 0; pixel < length; pixel++) {
          const px = x + pixel, py = y + (pixel > length * .7 ? 1 : 0);
          if (px >= 0 && px < width && py >= 0 && py < height && mask[py * width + px]) ctx.fillRect(px, py, 1, 1);
        }
      }
      ctx.restore();
    };
  }

  const terrain = wadiTerrain(), fort = wadiPavilion();
  registerRegionalField({
    country: "asia", id: 15, key: "oman", place: "オマーン",
    name: "ワディ・バニ・ハーリド、主池の東岸歩道橋",
    site: "オマーン北アッ・シャルキーヤ、ムカル村側のワディ・バニ・ハーリド主池。小岩島の日除け亭、東岸橋台、主池の狭窄へ続く岩盤歩道",
    landmark: "小岩島の石積み、木柱の寄棟屋根、金属欄干の短い歩道橋と東岸の乾いた橋台",
    description: "ワディ・バニ・ハーリド主池の小岩島から、金属欄干の短い橋が東岸の岩盤へ渡る。橋台を出ると乾いた淡い歩道が東へ広がり、手前南には細い流出路、奥には緑青色の池と狭い岩の谷が続く。対岸のヤシと赤い屋根の休憩所、黄白色の層状岩を一画面へ縮めている。",
    sources: [
      ["Experience Oman｜ワディ・バニ・ハーリド（東部ハジャル山地、天然の池、ムカル洞窟と水路）", "https://experienceoman.om/en/destinations/ash-sharqiyah-north/wadi-bani-khalid"],
      ["Experience Oman｜主池の小岩島、木柱の亭、短い橋、ヤシと岩盤の写真", "https://experienceoman.om/media/ax0djtto/ash-sharqiyah-north-en.pdf#page=26"],
      ["Experience Oman｜主池、両岸のヤシ、赤い屋根の休憩所、北側の狭窄を示す空撮", "https://experienceoman.om/media/ax0djtto/ash-sharqiyah-north-en.pdf#page=28"],
      ["北アッ・シャルキーヤ県公式｜常流のワジ、ムカル村、池・泉とムカル洞窟", "https://nsg.gov.om/statedetails/Wilayat%20Wadi%20Bani%20Khalid/WadiBaniKhalidLocation?culture=en-US"],
      ["Esri World Imagery｜主池の小岩島、東岸橋台、対岸のヤシと岩盤", "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/18/114155/174102"],
    ],
    terrain, fort, fortScale,
    build(art, {renderer, model, stamp, sceneryFrame}) {
      const ground = terrain.build(renderer, art.camera);
      const scene = createFieldScenery(ground, sceneryFrame, terrain.color, art.camera.pitch);
      model("wadi-pavilion", fort); model("wadi-bridge", footbridge());
      model("wadi-palm", datePalm());
      model("wadi-rest-shelter", restShelter());
      model("wadi-limestone-shelf", limestoneShelf());
      model("wadi-rounded-rock", roundedRock());
      model("wadi-river-shrub", riverShrub());

      const place = (name, u, v, size = 1, angle = heading, stretch = 1) =>
        scene.place(name, u, v, size, angle, undefined, stretch);
      let seed = 15015;
      const random = () => (seed = (Math.imul(seed,1664525)+1013904223) >>> 0)/4294967296;
      // 西岸の河岸段丘に休憩所を並べ、北東へ向かう谷に沿ってヤシを植える。
      for (const v of [7,64,122]) {
        const [west] = terrain.banks(v);
        place("wadi-rest-shelter",west-39,v,1.02,heading+8);
      }
      const trees = [];
      function palm(u,v,size) {
        if (terrain.isWater(u,v) || trees.some(([x,y])=>Math.hypot(x-u,y-v)<28)) return;
        trees.push([u,v]);
        place("wadi-palm",u,v,size,heading+random()*180);
      }
      for (let v=-705; v<760; v+=14+random()*16) {
        const [west,east] = terrain.banks(v);
        if ((v< -30 || v>154) && random()>.27) palm(west-16-random()*43,v,.8+random()*.81);
        if (v>281 && Math.sin(v/63)>.03) palm(east+22+random()*42,v,1+random()*.63);
        for (let j=0;j<3;j++) {
          const u = j%2 ? west-14-random()*25 : east+16+random()*52;
          if ((j%2 || v>253) && random()>.4 && [-14,0,14].every(dv=>!terrain.isWater(u+(j%2?14:-14),v+dv))) place("wadi-river-shrub",u,v,.69+random()*.66,heading+random()*360);
        }
      }
      for (let i=0; i<560; i++) {
        const u = 39+random()*1400, v = (i%2 ? 1 : -1)*(303+random()*480);
        const [,east] = terrain.banks(v);
        if (u < east+44 || (v>0 && v<370) || Math.sin(u/64+v/73)+Math.cos(v/47)<.13) continue;
        const shelf = i%7===0;
        place(shelf?"wadi-limestone-shelf":i%5?"wadi-rounded-rock":"wadi-river-shrub",shelf ? Math.max(u,terrain.banks(v-34)[1]+38) : u,v,
          .59+random()*.73,heading+random()*360);
      }
      for (const [u,v] of [[282,-494],[339,-532],[364,-502],[560,-321],[605,-345],[714,-299],[881,-375],[890,-337],[1144,66],[1209,117],[1198,-165],[1160,-137],[1133,-190],[1082,291],[1070,354],[1052,337],[605,383],[580,415],[701,439],[763,470],[832,450]]) {
        palm(u,v,1.15+random()*.44);
      }

      return {
        ...scene,
        terrain: ground,
        name: this.name,
        description: this.description,
        hasMotion: true,
        paintMotion: waterMotion(ground, art.camera),
        drawEnemyFort(ctx, x, y, scale) {
          const distance = crossing*scale;
          stamp(ctx,"wadi-pavilion",x+distance*sine,y-distance*cosine*art.camera.pitch,scale*fortScale);
          stamp(ctx,"wadi-bridge",x,y,scale*fortScale);
        },
      };
    },
  });
})();
