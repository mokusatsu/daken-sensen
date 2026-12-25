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

  // 東寄りの入口を原点に置く。正面は +y、建物は x±35、y=-35..0、z=0..59 に収める。
  function butterflyHouse() {
    const parts = [];
    const block = (x0, x1, y0, y1, z0, z1, material, round = 0) => parts.push(box(
      (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2,
      (x1 - x0) / 2, (y1 - y0) / 2, (z1 - z0) / 2, material, round
    ));

    // 中央の敷居は開け、低いガラス室と白い基壇を左右にだけ残す。
    for (const side of [-1, 1]) {
      block(side < 0 ? -34 : 12, side < 0 ? -12 : 34, -7, 0, 0, 3, "iv", 1);
      block(side < 0 ? -31 : 15, side < 0 ? -12 : 31, -20, -2, 3, 19, "sea", 1);
      block(side < 0 ? -32 : 14, side < 0 ? -11 : 32, -21, -1, 20, 22, "ice", 1);
      block(side < 0 ? -33 : 13, side < 0 ? -10 : 33, -23, -20, 3, 22, "ash", 1);
    }
    // 正面中央の奥壁は y=-8 に置き、敷居から少なくとも5単位後ろへ下げる。
    block(-11, 11, -10, -7, 2, 20, "deep", 1);
    block(-9, 9, -11, -8, 21, 24, "ice", 1);
    // 格子の下には左右で途切れない青緑のガラスを通し、開口だけを奥へ引っ込める。
    block(-28, 28, -21, -18, 4, 20, "sea", 1);
    block(-26, 26, -23, -20, 21, 23, "ice", 1);
    block(-28, 28, -33, -28, 3, 20, "sea", 1);
    block(-27, 27, -34, -29, 21, 23, "ice", 1);
    for (const x of [-24, -16, 16, 24]) {
      parts.push(box(x, -4, 13, 1.1, 2, 12, "iv", .5));
      parts.push(box(x, -23, 13, 1, 1.2, 11, "ice", .4));
    }

    // 片方の端まで下がる金色のレース屋根。前方の大きなひねりと、後方の低い端を分ける。
    const ribs = [
      [-32, -30, 20, -24, -17, 41, -18, -3, 29],
      [-23, -33, 25, -15, -18, 49, -8, -4, 34],
      [-14, -34, 29, -6, -19, 54, 2, -5, 37],
      [-4, -34, 32, 4, -19, 56, 12, -4, 39],
      [7, -33, 29, 15, -18, 53, 22, -3, 35],
      [18, -31, 24, 25, -17, 46, 30, -2, 28],
    ];
    for (const [x0, y0, z0, x1, y1, z1, x2, y2, z2] of ribs) {
      parts.push(rod(x0, y0, z0, x1, y1, z1, 1.35, "gold"));
      parts.push(rod(x1, y1, z1, x2, y2, z2, 1.35, "gold"));
    }
    for (let index = 0; index < 6; index++) {
      const x = -30 + index * 11, crest = 46 + 8 * Math.sin((index + 1) * .78);
      parts.push(rod(x, -29, 25 + index % 3, x + 9, -7, crest, 1.05, "gold"));
      parts.push(rod(x + 7, -31, 23 + (index + 1) % 4, x - 2, -8, crest - 7, 1.02, "gold"));
      parts.push(oval(x + 4, -18, crest - 3, 3.1, 2.4, .85, index % 2 ? "gold" : "ice"));
    }
    // 花弁の縁を横方向にも結び、薄い屋根を単なるアーチでなく長いレース面として読む。
    for (let index = 0; index < 4; index++) {
      const y = -30 + index * 8, crown = 32 + index * 5;
      parts.push(rod(-29, y, crown, -9, y + 3, crown + 13, .82, "gold"));
      parts.push(rod(-9, y + 3, crown + 13, 12, y + 4, crown + 15, .82, "gold"));
      parts.push(rod(12, y + 4, crown + 15, 29, y + 6, crown + 4, .82, "gold"));
      parts.push(oval(-4 + index * 4, y + 4, crown + 11, 2.5, 2.1, .72, index & 1 ? "ice" : "gold"));
    }
    // ひねりの縁と、地面まで下りる西側の格子を追加して、屋根を浮かせた開口と対比させる。
    for (const y of [-29, -20, -11, -3]) {
      parts.push(rod(-33, y, 3 + (y + 29) * .58, -27, y + 4, 28 + (y + 29) * .42, 1.28, "gold"));
      parts.push(rod(31, y, 5 + (y + 29) * .25, 25, y + 4, 31 + (y + 29) * .32, 1.28, "gold"));
    }
    for (let index = 0; index < 5; index++) {
      const y = -31 + index * 7;
      parts.push(rod(-33, y, 4 + index * 3, -22, y + 5, 29 + index * 2.6, .95, "gold"));
      parts.push(rod(30, y, 5 + index * 2, 20, y + 4, 32 + index * 2.1, .95, "gold"));
    }
    return parts;
  }

  // 橋床は地形の一部にし、両岸の園路と同じ高さで分岐・合流させる。
  const bridge = [[407,-265],[451,-309],[514,-370],[570,-417],[634,-470],[698,-523],[760,-573],[848,-650],[1190,-990]];
  const breadth = [22,20,21,52,69,52,21,19,19];
  const tracks = [-1,1].map(side => bridge.map(([u,v],i) =>
    [u + side * .64 * breadth[i], v + side * .77 * breadth[i]]));
  function bridgeRail() {
    const parts = [box(0,0,10,31,1.7,1.65,"iv")];
    for (const x of [-28,-10,10,28]) parts.push(box(x,0,5,1.35,1.35,5,"iv"));
    return parts;
  }

  function coastalTree() {
    const parts = [taper(0, 0, 0, 28, 3.2, 1.65, 1, "wood"), oval(0, 0, 28, 8, 8, 5, "moss")];
    for (let index = 0; index < 9; index++) {
      const angle = index * Math.PI * 2 / 9 + .16, x = Math.cos(angle), y = Math.sin(angle);
      parts.push(rod(0, 0, 27, x * 9, y * 9, 33 + index % 3, 2.1, index % 3 ? "moss" : "lime"));
      parts.push(oval(x * 12, y * 12, 33 + index % 4, 9, 8, 5.2, index % 3 ? "moss" : "lime"));
    }
    return parts;
  }

  function palm() {
    const parts = [taper(0, 0, 0, 30, 2.6, 1.35, 1, "wood"), oval(0, 0, 30, 5.2, 5.2, 4.3, "moss")];
    for (let index = 0; index < 10; index++) {
      const angle = index * Math.PI * 2 / 10 + .25, x = Math.cos(angle), y = Math.sin(angle);
      parts.push(rod(0, 0, 30, x * 11, y * 11, 35 + index % 3, 1.85, index % 3 ? "moss" : "lime"));
      parts.push(rod(x * 11, y * 11, 35 + index % 3, x * 19, y * 19, 27 + index % 5, 1.35, index % 3 ? "moss" : "lime"));
    }
    return parts;
  }

  function shoreShrub() {
    return [
      oval(-6, -2, 3.2, 9, 6, 3.2, "moss"), oval(5, 2, 4.4, 10, 7, 4.4, "lime"),
      oval(0, 7, 4.1, 7, 5, 3.6, "moss"),
    ];
  }

  function flowerIsland() {
    const parts = [box(0, 0, 1.3, 16, 9, 1.3, "ash", 3), oval(0, 0, 2.4, 14, 7, .9, "lime")];
    for (const [x, y, color] of [[-9,-2,"pink"],[-4,3,"lil"],[3,-2,"gold"],[9,2,"pink"],[0,0,"ice"]]) {
      parts.push(rod(x, y, 2, x, y, 6.7, .3, "moss"), oval(x, y, 7, 2.65, 2.65, 2.55, color));
    }
    return parts;
  }

  // 湖岸、砂浜、広場、園路を先に地形へ収め、景物はその上にだけ置く。
  function noorTerrain() {
    const colors = {
      floret: "#dc8a86", bloom: "#ecb758", turf: "#9ab976", edging: "#647f55",
      tile: "#d9d7ce", pale: "#ece8dc", white: "#fffaf0", joint: "#c8c6bb", wood: "#c6a474",
      grass: "#9bb879", garden: "#78965f", soil: "#998e60", sand: "#e3c995", shore: "#c3ae87",
      stone: "#9a988d", wall: "#797970", water: "#367f8d", waterLight: "#55a7aa", shallows: "#87c4bb",
    };
    const wet = new Set(["water", "waterLight", "shallows"]);
    const walkableMaterials = new Set(["tile", "pale", "white", "joint", "wood", "grass", "garden", "soil", "sand", "shore", "stone", "turf"]);
    const {noise, hash} = createFieldTerrainGrid();
    const repeat = (value, period) => Math.abs(value - period * Math.round(value / period));
    const shoreAt = u => -347 + 45 * Math.cos((u - 398) / 133) + 16 * Math.sin(u / 57) - 23 * Math.sin(u / 204) ** 2 + 56 * Math.exp(-(((u-655)/138)**2));
    const beachAt = u => 518 + 68 * Math.sin(u / 143) + 21 * Math.cos(u / 58) + 70 * Math.cos(u / 257);
    const distanceToSegment = (u, v, a, b) => {
      const du = b[0] - a[0], dv = b[1] - a[1], length = du * du + dv * dv;
      const t = clamp(((u - a[0]) * du + (v - a[1]) * dv) / length, 0, 1);
      return Math.hypot(u - a[0] - du * t, v - a[1] - dv * t);
    };
    const boardwalk = [[-480,225],[-215,268],[-20,338],[150,363],[370,331],[578,352],[810,294],[1150,245],[1450,188]];
    const distanceToPath = (u, v, points) => {
      let nearest = Infinity;
      for (let index = 1; index < points.length; index++) nearest = Math.min(nearest, distanceToSegment(u, v, points[index - 1], points[index]));
      return nearest;
    };
    function plazaMaterial(u, v) {
      const first = Math.abs(Math.hypot((u - 205) * .74, (v + 30) * .65) - 242);
      const second = Math.abs(Math.hypot((u - 66) * .66, (v - 160) * .77) - 167);
      const third = Math.abs(Math.hypot((u - 416) * .86, (v - 86) * .69) - 197);
      const curl = Math.min(first, second, third);
      if (curl < 7 && u > -130 && u < 575) return "white";
      if (curl < 20) return "pale";
      if (curl < 24) return "stone";
      if (first>30 && second>28 && third>25 && Math.abs(v)>57 && u>105 && u<588)
        return "turf";
      if (Math.min(repeat(u + v * .34, 58), repeat(v - u * .19, 58)) < 1.15) return "joint";
      return curl < 16 ? "pale" : "tile";
    }
    function sample(u, v) {
      const grain = noise(u / 27, v / 25), broad = noise(u / 163, v / 126), shore = shoreAt(u);
      // 湖の北東岸。最後の橋桁を岸に載せ、護岸の遊歩道まで同じ幅でつなぐ。
      const mainland = (u - 1160) * .707 - (v + 960) * .707 + 9 * Math.sin((u + v) / 103);
      if (mainland >= 0) {
        const access = Math.abs(u + v - 200) * .707;
        if (access < 22 || (mainland > 52 && mainland < 102)) return {z: 0, material: "pale"};
        return {z: 0, material: mainland < 12 ? "stone" : "garden"};
      }
      const coast = Math.min(v - shore, beachAt(u) - v, -mainland);
      if (v < -210 && u > 335) {
        let nearest = Infinity, width = 0;
        for (let i = 1; i < bridge.length; i++) {
          const [x,y] = bridge[i-1], dx = bridge[i][0]-x, dy = bridge[i][1]-y;
          const t = clamp(((u-x)*dx + (v-y)*dy)/(dx*dx + dy*dy),0,1);
          const d = Math.hypot(u-x-t*dx,v-y-t*dy);
          if (d >= nearest) continue;
          nearest = d;
          width = breadth[i-1] + (breadth[i]-breadth[i-1])*t;
        }
        const inset = width - nearest;
        if (nearest < 90 && tracks.some(track => distanceToPath(u,v,track) <= 7)) return {z: 0, material: "white"};
        if (inset >= -2 && inset <= 34) return {z: 0, material: inset < 5 || inset > 29 ? "white" : "pale"};
      }
      if (coast < 0) {
        const glint = noise((u * .71 - v * .31) / 81, (u * .33 + v * .68) / 14);
        return {z: waterLevel, material: coast > -26 - grain * 17 ? "shallows" : glint > .72 ? "waterLight" : "water"};
      }
      if (v > 0 && coast < 52 + broad * 43) return {z: -4, material: grain > .72 ? "shore" : "sand"};
      if (coast < 12 + 12 * grain) return {z: -4, material: grain > .48 ? "stone" : "shore"};
      const plaza = Math.hypot((u - 294) * .59, (v + 18) * .92) - 278 + Math.sin(u / 69 + v / 95) * 21;
      const path = Math.abs(v - 54 * Math.sin(u / 121) - 12);
      // 温室から桟橋へ向かう曲線に囲まれた花壇。中央の通り抜けは芝と舗装でつなぐ。
      if (v>246 || v< -214) {
        const petal=Math.min(Math.hypot((u-351)*.43,v-287+.0016*(u-351)**2),
          Math.hypot((u-157)*.35,v+245-.0008*(u-157)**2),
          Math.hypot((u-672)*.52,v-264-.0017*(u-672)**2));
        if(petal<35)return {z:petal>29?0:petal>22?7:3.5,
          material:petal>29?"pale":petal>22?"edging":grain<.36?"garden":grain>.64?"bloom":"floret"};
      }
      if (plaza < 0 || path < 89 || distanceToSegment(u,v,[331,-184],bridge[1]) < 25)
        return {z: 0, material: plaza > -9 && path > 80 ? "white" : plazaMaterial(u,v)};
      const walk = distanceToPath(u, v, boardwalk);
      if (walk < 22) return {z: 0, material: walk > 17 ? "shore" : "wood"};
      const garden = grain + broad * .42 > .99 ? "soil" : broad > .46 ? "garden" : "grass";
      const rise = smooth(268, 352, Math.abs(v)) * smooth(48,125,coast) * (6 + 14 * broad);
      return {z: 4 * Math.floor(rise / 4), material: garden};
    }

    const shades = [.78, .88, .95, 1, 1.07, 1.15, 1.23];
    return {
      base: "land", color: colors.tile, floorColor: colors.tile, colors, walkableMaterials, sample, shoreAt, beachAt, boardwalk, features: [],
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
          const paved = ["tile", "pale", "white", "joint", "wood", "sand", "shore", "stone"].includes(material);
          sides[index] = palette[wet.has(material) ? "stone" : paved ? "wall" : material] + 2;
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

  function waterMotion(ground, camera, terrain) {
    const frac = value => value - Math.floor(value);
    return (ctx, view, seconds) => {
      if (seconds === null) return;
      const mask = ground.waterMask(ctx, view), {width, height, scale, middle} = view;
      ctx.save();
      ctx.fillStyle = "#d9eee7";
      for (let index = 0; index < 620; index++) {
        const u = -680 + 2200 * frac(index * .618), phase = seconds * (.22 + .12 * frac(index * .507)) + index * 1.817;
        const drift = frac(phase), v = index % 2 ? terrain.shoreAt(u) - 18 - 620 * frac(index * .371) : terrain.beachAt(u) + 15 + 470 * frac(index * .371);
        const x = Math.round(width / 2 + (-(u - 500) * sine - v * cosine + drift * 12) * scale);
        const y = Math.round(middle + (((u - 500) * cosine - v * sine) * camera.pitch - waterLevel + drift * 2) * scale);
        if (y < 0 || y >= height) continue;
        const length = Math.max(2, Math.round((4 + 10 * frac(index * .871)) * scale));
        ctx.globalAlpha = .42 * Math.sin(Math.PI * drift);
        for (let pixel = 0; pixel < length; pixel++) {
          const px = x + pixel, py = y + (pixel > length * .72 ? 1 : 0);
          if (px >= 0 && px < width && py >= 0 && py < height && mask[py * width + px]) ctx.fillRect(px, py, 1, 1);
        }
      }
      ctx.restore();
    };
  }

  const terrain = noorTerrain(), fort = butterflyHouse();
  registerRegionalField({
    country: "asia", id: 14, key: "uae", place: "アラブ首長国連邦",
    name: "シャルジャ、アル・ヌール島のバタフライ・ハウス",
    site: "アラブ首長国連邦シャルジャ、ハーリド湖のアル・ヌール島。東寄りのバタフライ・ハウス入口、タイル広場、北東へ分岐する歩行者橋と湖岸",
    landmark: "片端まで下がる金色の花柄レース屋根、青緑のガラス壁、入口の暗いくぼみ、葉形の空隙を囲む白い歩行者橋",
    description: "アル・ヌール島の東寄りの入口から、白い曲線を埋めたタイル広場へ出る。広場の北東で白い歩行者橋が二手に分かれ、葉形の湖面を囲んで再び合流する。手前の砂浜に沿って低い草花と熱帯の樹冠が重なり、金色のレース屋根は片端を地面まで下ろして青緑のガラス室を露出させた。島内園路と橋の距離は一画面に収めるため縮めている。",
    sources: [
      ["Al Noor Island 公式｜島の野草地、海辺の遊歩道、バタフライ・ハウス、文学パビリオン", "https://alnoorisland.ae/"],
      ["Visit Sharjah｜バタフライ・ハウス（島への歩行者橋、熱帯庭園の遊歩道、穴あき鋼板の外装）", "https://www.visitsharjah.com/activities/nature-and-wildlife/al-noor-island-butterfly-house/"],
      ["3deluxe / V2COM｜屋根伏図・平面図、金色のレース屋根、ガラス室と広場", "https://cloudfront.v2com-newswire.com/data/media_coverage/document/295/d_a_Full_95-2016-17.pdf#page=35"],
      ["V2COM｜バタフライ・パビリオンの広場、白い歩行者橋、葉形の空隙と設計説明", "https://www.v2com-newswire.com/en/newsroom/categories/urban-design/press-kits/2193-01/butterfly-pavilion-noor-island"],
      ["Esri World Imagery｜北西側の樹冠、砂浜、金色の屋根と湖岸", "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/18/111991/171401"],
      ["Esri World Imagery｜橋台から北東へ曲がり、葉形の水面を囲む白い歩行者橋", "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/18/111991/171402"],
    ],
    terrain, fort, fortScale,
    build(art, {renderer, model, stamp, sceneryFrame}) {
      const ground = terrain.build(renderer, art.camera);
      const scene = createFieldScenery(ground, sceneryFrame, terrain.color, art.camera.pitch);
      model("noor-butterfly-house", fort);
      model("noor-bridge-rail", bridgeRail(), heading, true);
      model("noor-tree", coastalTree());
      model("noor-palm", palm());
      model("noor-shrub", shoreShrub());
      model("noor-flower-island", flowerIsland());

      const place = (name, u, v, size = 1, angle = heading, stretch = 1) =>
        scene.place(name, u, v, size, angle, undefined, stretch);
      const along = heading + 90;
      const clearLane = (u, v, margin = 0) => u > -12 - margin && u < 1030 + margin && Math.abs(v) < 258 + margin;
      let seed = 14014;
      const random = () => (seed = Math.imul(seed, 1664525) + 1013904223 >>> 0) / 4294967296;

      for (const track of tracks) {
        for (let i = 1; i < track.length; i++) {
          const [x,y] = track[i-1], dx = track[i][0]-x, dy = track[i][1]-y;
          const length = Math.hypot(dx,dy), count = Math.ceil(length / 60);
          for (let j = 0; j < count; j++) {
            const t = (j + .5) / count;
            place("noor-bridge-rail", x + dx*t, y + dy*t, 1, along + Math.atan2(dy,dx)*180/Math.PI, (length/count+3)/62);
          }
        }
      }

      // 浜辺の低木、内側の高木、園路沿いの花壇を地表材と水際からの距離で分ける。
      const occupied = [];
      function plant(u,v,name,size,spacing) {
        if (clearLane(u,v,v > 0 && (name === "noor-palm" || name === "noor-tree") ? 103 : 36) || Math.min(v-terrain.shoreAt(u),terrain.beachAt(u)-v) < 24 ||
            (u > 428 && u < 745 && v < -240) || Math.hypot(u,v) < 115 || occupied.some(([x,y,r]) => Math.hypot(x-u,y-v) < spacing+r)) return;
        const {material} = terrain.sample(u,v);
        if (!["grass","garden","soil","sand","shore"].includes(material)) return;
        if (["sand","shore"].includes(material) && name === "noor-tree") return;
        place(name,u,v,size,heading+random()*360);
        occupied.push([u,v,spacing]);
      }
      for (let i=0; i<2300; i++) {
        const u = -420 + random()*1860, v = -455 + random()*1040;
        const sand = terrain.beachAt(u)-v < 110;
        const palm = sand || random() < .28;
        if (sand && random() < .8) continue;
        plant(u,v,palm ? "noor-palm" : "noor-tree",.89+random()*.77,palm ? 19 : 15);
      }
      for (let i=0; i<2200; i++) {
        const u = -400 + random()*1840, v = -420 + random()*970;
        if (terrain.beachAt(u)-v < 73) continue;
        plant(u,v,i%4 ? "noor-shrub" : "noor-flower-island",.83+random()*.55,9);
      }

      return {
        ...scene,
        terrain: ground,
        name: this.name,
        description: this.description,
        hasMotion: true,
        paintMotion: waterMotion(ground, art.camera, terrain),
        drawEnemyFort(ctx, x, y, scale) { stamp(ctx, "noor-butterfly-house", x, y, scale * fortScale); },
      };
    },
  });
})();
