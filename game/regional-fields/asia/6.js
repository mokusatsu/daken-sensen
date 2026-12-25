"use strict";

(() => {
  const heading = battleArt.camera.heading,  fortScale = 1.66;

  const box = (x, y, z, rx, ry, rz, material, round = 0) =>
    `b ${x} ${y} ${z} ${rx} ${ry} ${rz} ${round} ${material}`;
  const oval = (x, y, z, rx, ry, rz, material) => `e ${x} ${y} ${z} ${rx} ${ry} ${rz} ${material}`;
  const taper = (x, y, z, height, lower, upper, depth, material) =>
    `t ${x} ${y} ${z} ${height} ${lower} ${upper} ${depth} ${material}`;
  const clamp = (n, low, high) => Math.max(low, Math.min(high, n));
  const smooth = (a, b, n) => {
    const t = clamp((n - a) / (b - a), 0, 1);
    return t * t * (3 - 2 * t);
  };

  // 東面の門の敷居を原点に置く。正面は +y、神殿本体は x±35、y=-35..0、z=0..54 に収める。
  function bacchusTemple() {
    const parts = [];
    const block = (x0, x1, y0, y1, z0, z1, material) => parts.push(box(
      (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2,
      (x1 - x0) / 2, (y1 - y0) / 2, (z1 - z0) / 2, material
    ));
    // 高い基壇は入口の左右だけに残し、中央の敷居から前庭へ平らな踏み板を通す。
    for (const [left, right] of [[-35, -14], [14, 35]]) {
      block(left, right, -8, 0, 0, 3, "ash");
      block(left + 2, right - 2, -6, 0, 3, 5, "tan");
      block(left + 4, right - 4, -4, 0, 5, 7, "iv");
    }
    // 高い基壇の上にセルラを置き、入口を囲む列柱とは別の奥行きにする。
    block(-35, 35, -35, -10, 0, 9, "tan");
    block(-34, 34, -35, -11, 9, 12, "ash");
    block(-27, -14, -32, -15, 9, 38, "tea");
    block(14, 27, -32, -15, 9, 38, "tea");
    block(-35, 35, -35, -30, 10, 37, "tan");
    block(-35, 35, -35, -30, 37, 40, "ash");
    // 正面の暗部を敷居まで下ろす。
    block(-12, 12, -22, -7, 0, 37, "deep");
    block(-15, -11, -10, 0, 6, 37, "iv");
    block(11, 15, -10, 0, 6, 37, "iv");
    block(-17, 17, -12, -4, 37, 40, "tan");
    block(-18, 18, -13, -3, 40, 43, "ash");
    // まぐさの小さな石彫は、入口の暗部と混ざらない明るい差し色にする。
    for (const x of [-13, -9, -5, -1, 3, 7, 11]) {
      block(x, x + 2, -3, -1, 41, 42, x % 3 ? "gold" : "wood");
      block(x, x + 1, -3, -1, 38, 39, "tan");
    }
    // 東面の列柱。太い礎石、細い柱身、広い柱頭、二段の梁を分ける。
    for (const x of [-32, -24, -16, 16, 24, 32]) {
      block(x - 3, x + 3, -8, 0, 5, 9, "ash");
      parts.push(taper(x, -3, 9, 22, 2.8, 2.2, 1, "iv"));
      block(x - 3, x + 3, -7, 0, 30, 32, "tea");
      block(x - 4, x + 4, -10, 0, 32, 35, "tan");
      block(x - 4, x + 4, -11, 0, 35, 37, "ash");
      block(x - 3, x + 3, -10, -1, 37, 40, "tan");
    }
    block(-35, 35, -20, -9, 39, 43, "tan");
    block(-35, 35, -21, -8, 43, 46, "ash");
    for (const x of [-28, -18, -8, 2, 12, 22]) block(x, x + 5, -9, -7, 43, 44, "gold");
    // 奥の屋根を段状に重ね、側面のピラスターで石室の厚みを残す。
    block(-31, 31, -32, -20, 42, 47, "tan");
    block(-28, 28, -30, -21, 47, 50, "ash");
    block(-23, 23, -28, -22, 50, 52, "tan");
    for (const side of [-1, 1]) {
      const x = side < 0 ? -33 : 33;
      block(x - 2, x + 2, -32, -8, 36, 41, "tan");
      block(x - 2, x + 2, -32, -8, 41, 43, "ash");
      for (const y of [-26, -16]) {
        block(x - 2, x + 2, y - 4, y + 4, 10, 13, "iv");
        parts.push(taper(side*32, y, 13, 19, 3, 2.4, 1, "tan"));
        block(x - 2, x + 2, y - 4, y + 4, 32, 36, "ash");
      }
    }
    return parts;
  }

  function templeColumn() {
    return [
      box(0,0,2,12,12,2,"tea"), box(0,0,5,11,11,1.5,"tan"),
      taper(0,0,6,4,10,8,1,"ash"), taper(0,0,10,38,7,6,1,"tan"),
      taper(0,0,47,3,7,7,1,"tea"), taper(0,0,50,5,7,10,1,"tan"),
      box(0,0,56,11,11,1,"iv"), box(0,0,59,12,12,2,"tan"),
    ];
  }
  function fallenDrum() {
    return [
      oval(-5, 0, 3.4, 9, 6, 3.4, "ash"),
      oval(4, 1, 4.6, 9, 6.5, 4.4, "iv"),
      box(10, 1, 3, 5, 4.5, 3, "tan"),
    ];
  }

  function precinctWall() {
    return [
      box(0, 0, 5, 28, 8, 5, "tea"),
      box(-10, 0, 13, 18, 7, 3, "tan"), box(18.5,0,13,9,7,3,"ash"),
      box(0, 0, 17, 28, 7.5, 1, "tan"),
    ];
  }
  function blockPile() {
    return [
      box(-6, 0, 3.2, 8, 7, 3.2, "tan"), box(5, -3, 5.2, 9, 6, 5.2, "ash"),
      oval(10, 3, 3.1, 7, 5, 3.1, "iv"), box(-2, 7, 8.4, 6, 5, 3, "tan"),
    ];
  }

  // 北は -v、南は +v。戦闘帯は前庭の平らな石敷きだけを通す。
  const northBases = [[130, -338], [200, -338], [270, -338], [340, -338], [410, -338], [480, -338], [550, -338], [620, -338]];
  const southBases = [[235, 330], [315, 330], [395, 330], [475, 330], [555, 330], [635, 330], [715, 330]];
  function baalbekTerrain() {
    const colors = {
      court: "#d6be9a", paving: "#c9af88", joint: "#b79e7c", step: "#cbb18a",
      base: "#b99f79", stone: "#c3a781", dust: "#a98e6d", dry: "#a38a68",
      wall: "#806956", ash: "#8b7868", scrub: "#768052", grass: "#899461",
    };
    const walkableMaterials = new Set(["court", "paving", "joint", "step", "base", "stone", "dust", "dry"]);
    const {noise, hash} = createFieldTerrainGrid();
    const jointed = (u, v, material, row = 20, span = 34) => {
      const course = Math.floor(v / row), offset = (course & 1) * span / 2;
      const tile = Math.floor((u + offset) / span), variation = hash(tile, course);
      const x = u + offset - tile * span, y = v - course * row;
      if ((x < 3 || y < 3) && variation < .77) return "joint";
      return variation < .19 ? "step" : variation > .86 ? "stone" : material;
    };
    const baseAt = (u, v, bases) => {
      for (const [x, y] of bases) {
        const distance = Math.hypot(u - x, v - y);
        if (distance < 18) return {z: 14, material: "base"};
        if (distance < 24) return {z: 12, material: "step"};
      }
      return null;
    };

    function sample(u, v) {
      const grain = noise(u / 31, v / 29), broad = noise(u / 180, v / 133);
      // 入口から味方側へ続く東西軸。検査帯より少し広く、常に高さ 0 の舗装を確保する。
      if (u >= 20 && u <= 980 && Math.abs(v) <= 205) {
        const flank = Math.abs(v), wear = grain + .56 * broad;
        const border = Math.abs(flank - 104), lip = Math.abs(flank - 192);
        if (border < 5 || lip < 5) return {z: 0, material: "joint"};
        if (border < 15 || lip < 12) return {z: 0, material: "court"};
        if (wear > 1.07 && flank > 125) return {z: 0, material: wear > 1.24 ? "base" : "stone"};
        return {z: 0, material: flank < 100 ? jointed(u,v,"court",32,56) : jointed(u,v,"paving",24,44)};
      }
      const forecourtNorth = -226 - 18 * Math.sin((u - 130) / 150) - 20 * smooth(720, 1040, u);
      const forecourtSouth = 226 + 26 * Math.sin((u + 30) / 175) + 14 * smooth(680, 1000, u);
      const eastWidth = 238 - 70 * smooth(860, 1190, u);
      if (u >= -90 && u <= 1190 && v >= forecourtNorth && v <= forecourtSouth && Math.abs(v) <= eastWidth) {
        const material = u < 180 ? "court" : u < 790 ? "paving" : "stone";
        return {z: 0, material: jointed(u, v, material, u < 180 ? 18 : 22, u < 180 ? 30 : 38)};
      }
      // 門前の両脇にだけ段を積み、中央の入口アプローチは切らない。
      if (u >= -70 && u <= 185 && Math.abs(v) > 205 && Math.abs(v) < 308) {
        const band = Math.abs(v) - 205;
        const z = band < 30 ? 4 : band < 62 ? 8 : 12;
        return {z, material: band < 30 ? "step" : band < 62 ? "base" : "ash"};
      }
      // 北側（-v）は大中庭へ向かう列柱基壇と連絡路、南側（+v）は低い基壇と崩れた外縁にする。
      if (u >= 45 && u <= 710 && v <= -246 && v >= -438) {
        const pedestal = baseAt(u, v, northBases);
        if (pedestal) return pedestal;
        const sidePath = Math.abs(v + 258 + 12 * Math.sin(u / 110));
        if (sidePath < 27) return {z: 0, material: jointed(u, v, "paving")};
        const inner = Math.max(Math.abs(v + 340) - 58, Math.abs(u - 365) - 348);
        if (inner < 0) return {z: 11 + 2 * (grain > .72), material: "base"};
        return {z: 3, material: grain > .62 ? "scrub" : "dust"};
      }
      if (u >= 160 && u <= 815 && v >= 246 && v <= 452) {
        const pedestal = baseAt(u, v, southBases);
        if (pedestal) return pedestal;
        const sidePath = Math.abs(v - 260 - 10 * Math.sin((u - 80) / 103));
        if (sidePath < 26) return {z: 0, material: jointed(u, v, "paving")};
        const inner = Math.max(Math.abs(v - 332) - 74, Math.abs(u - 492) - 336);
        if (inner < 0) return {z: 9 + 2 * (broad > .68), material: grain > .7 ? "ash" : "base"};
        return {z: 2, material: grain + broad > 1.15 ? "scrub" : "dust"};
      }
      // 東側前庭の外では、中心の舗装が乾いた取付路として画面外へ続く。
      if (u > 790 && u <= 1320 && Math.abs(v) < 178 - 55 * smooth(1080, 1320, u))
        return {z: 0, material: jointed(u, v, "paving", 24, 40)};
      const shoulder = Math.min(Math.abs(v - forecourtSouth), Math.abs(v - forecourtNorth));
      if (shoulder < 42 && u > -100 && u < 1250) return {z: 1, material: grain > .56 ? "dust" : "stone"};
      const rise = smooth(80, 330, shoulder) * (20 + 46 * broad + 13 * grain);
      const bench = Math.floor(rise / 10) * 8 * smooth(0, 70, Math.max(160-u,u-815,v-477,-v-445));
      return {z: bench, material: grain + broad * .48 > .93 ? "grass" : grain + broad * .5 > .71 ? "scrub" : grain > .32 ? "dry" : "dust"};
    }
    const shades = [.78, .88, .95, 1, 1.07, 1.15, 1.23];
    return {
      base: "land", color: colors.paving, floorColor: colors.paving, colors, walkableMaterials, sample, features: [],
      isWater() { return false; },
      build(renderer, camera) {
        const grid = createFieldTerrainGrid(412, 3.5);
        const {cell, half, width, area} = grid, origin = 18;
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
          const paved = ["court", "paving", "joint", "step", "base", "stone", "dust", "dry"].includes(material);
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

  const terrain = baalbekTerrain(), fort = bacchusTemple();
  registerRegionalField({
    country: "asia", id: 6, key: "lebanon", place: "レバノン",
    name: "バールベック、バッカス神殿の東側前庭",
    site: "ベカー高原バールベック考古遺跡、バッカス神殿東面と東側前庭",
    landmark: "バッカス神殿の東面ポルティコ、中央の巨大な門と石段",
    description: "バールベックのバッカス神殿は、主聖域の南に独立して立つ東向きの列柱神殿である。戦場では東面から前庭までの距離を縮め、北側には大中庭へ向かう列柱基壇、南側には低い基壇と崩れた石材を置く。中央門の両脇に石段を残し、敷居から前庭まで石畳を平らにつないだ。",
    sources: [
      ["UNESCO｜バールベックの世界遺産概要とバッカス神殿の巨大な門", "https://whc.unesco.org/en/list/294/"],
      ["イタリア文化省｜バールベック主聖域とバッカス神殿の平面図", "https://bollettinodiarcheologiaonline.cultura.gov.it/wp-content/uploads/2021/09/3_LOHMANN.pdf#page=2"],
      ["ドイツ考古学研究所・レバノン古物総局｜Baalbek Reborn", "https://www.dainst.blog/baalbek-reborn-temples/"],
      ["米国議会図書館｜バッカス神殿入口の現地写真", "https://www.loc.gov/item/2019692661/"],
      ["Dumbarton Oaks｜東から見たバッカス神殿入口", "https://commons.wikimedia.org/wiki/File:Temple_of_Bacchus,_Baalbek_(%D8%A8%D8%B9%D9%84%D8%A8%D9%83),_Lebanon%E2%80%93Entrance_from_the_east%E2%80%93PHBZ024_2016_3270%E2%80%93Dumbarton_Oaks.jpg"],
    ],
    terrain, fort, fortScale,
    build(art, {renderer, model, stamp, sceneryFrame}) {
      const ground = terrain.build(renderer, art.camera);
      const scene = createFieldScenery(ground, sceneryFrame, terrain.color, art.camera.pitch);
      model("baalbek-temple", fort);
      model("baalbek-column", templeColumn());
      model("baalbek-drum", fallenDrum());
      model("baalbek-wall", precinctWall());
      model("baalbek-blocks", blockPile());

      model("baalbek-scrub", [oval(-8,0,5,11,9,6,"moss"),oval(6,3,6,12,9,7,"moss"),oval(2,-3,9,9,8,6,"lime")]);
      model("baalbek-tree", [box(0,0,10,3,3,10,"wood"),oval(-7,0,22,12,11,9,"moss"),
        oval(7,1,21,11,13,10,"moss"),oval(1,-2,31,13,10,9,"lime")]);
      model("baalbek-stump", [box(0,0,2,13,13,2,"tea"),box(0,0,6,11,11,2,"tan"),
        taper(0,0,8,4,11,8,1,"ash"),taper(0,0,12,13,8,8,1,"tan")]);
      const place = (name, u, v, size = 1, angle = heading, stretch = 1) =>
        scene.place(name, u, v, size, angle, undefined, stretch);
      const along = heading + 90;
      function wall(points) {
        for (let index = 1; index < points.length; index++) {
          const [u, v] = points[index - 1], du = points[index][0] - u, dv = points[index][1] - v;
          const length = Math.hypot(du, dv), count = Math.ceil(length / 52);
          const angle = along + Math.atan2(dv, du) * 180 / Math.PI;
          for (let n = 0; n < count; n++) {
            const t = (n + .5) / count;
            place("baalbek-wall", u + du * t, v + dv * t, .86, angle, (length / count + 1) / 56);
          }
        }
      }

      // 北側（-v）の列柱は大中庭へ続く基壇上に寄せ、中央前庭を横切らせない。
      for (let index = 0; index < northBases.length; index++) {
        const [u, v] = northBases[index];
        place("baalbek-column", u, v, 1.15, heading);
        place("baalbek-blocks", u + 18, v - 47, 1.1, along);
      }
      wall([[72, -438], [180, -438], [260, -417], [514, -417], [662, -393]]);
      wall([[92, -286], [92, -246], [38, -226], [-56, -226], [-56, -84]]);

      // 南側（+v）は低い外縁と倒れた柱材のまとまりにして、神殿の列柱とは高さを分ける。
      for (let index = 0; index < southBases.length; index++) {
        const [u, v] = southBases[index];
        place(index === 2 || index === 5 ? "baalbek-blocks" : "baalbek-stump", u, v, index === 2 ? 1.34 : .98, heading);
        if (index !== 2) place(index === 4 ? "baalbek-blocks" : "baalbek-drum", u + 29 + index, v + 14 + (index * 19 % 43), 1.1 + index % 3 * .16, heading + index * 57);
      }
      for (const [u, v, size, angle] of [[190, 407, .78, 18], [287, 397, .7, -14], [370, 418, .72, 33],
        [526, 409, .8, -22], [642, 397, .7, 12], [746, 385, .64, -31], [807, 328, .55, 15]])
        place("baalbek-blocks", u, v, size, heading + angle);
      wall([[170, 453], [394, 453], [560, 435], [765, 408], [847, 350]]);
      wall([[72, 289], [72, 246], [8, 226], [-56, 226], [-56, 91]]);

      // 前庭の東端は二つの低い石材群と路肩で受け、舗装が画面の外へ続くことを示す。
      for (const [u, v, size] of [[985, -255, .66], [1064, -217, .54], [1110, 226, .58], [1028, 274, .72],
        [1193, -158, .47], [1218, 161, .5], [887, -291, .48], [866, 293, .48]])
        place("baalbek-blocks", u, v, size, heading + (u + v) % 36);
      wall([[940, -302], [1054, -256], [1160, -193]]);
      wall([[946, 306], [1064, 254], [1172, 190]]);

      // 外壁に沿う低木と、石材の散らばる乾いた斜面。
      for (const [u,v] of [[-172,46],[-117,155],[-51,-165],[36,355],[125,498],[286,531],
        [287,697],[428,723],[591,668],[410,570],[608,523],[829,468],[977,368],[1140,311],[1187,420],[1250,235],
        [827,-592],[977,-547],[1124,-476],[690,-522],[765,-442],[855,-347],[1020,-374],[1117,-289],[1277,-182]]) {
        for (let i=0;i<15;i++) {
          const a = i * 2.4 + u, r = 22 * Math.sqrt(i);
          place(i === 0 || i === 6 ? "baalbek-tree" : i % 4 ? "baalbek-scrub" : "baalbek-blocks",
            u + Math.cos(a)*r, v + Math.sin(a)*r, .69 + (i*7%11)*.055, heading + i*25);
        }
      }
      return {
        ...scene,
        terrain: ground,
        name: this.name,
        description: this.description,
        drawEnemyFort(ctx, x, y, scale) { stamp(ctx, "baalbek-temple", x, y, scale * fortScale); },
      };
    },
  });
})();
