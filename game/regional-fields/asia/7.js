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
  const clamp = (n, low, high) => Math.max(low, Math.min(high, n));
  const smooth = (a, b, n) => {
    const t = clamp((n - a) / (b - a), 0, 1);
    return t * t * (3 - 2 * t);
  };

  // 海側を +y とする。中央の開門を敷居にし、門柱と前方段は左右だけに収める。
  function bahaiGate() {
    const parts = [];
    const block = (x0, x1, y0, y1, z0, z1, material) => parts.push(box(
      (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2,
      (x1 - x0) / 2, (y1 - y0) / 2, (z1 - z0) / 2, material
    ));
    // 廟の奥行きは圧縮し、アーチの下から門まで中央の敷石を通す。
    block(-31,31,-35,-29,0,18,"tea");
    block(-8,8,-29,-14,0,17,"ink");
    for (const side of [-1,1]) {
      const x = side*19;
      block(x-12,x+12,-35,-14,0,2,"ash");
      block(x-11,x+11,-34,-15,2,4,"iv");
      for (const y of [-29,-21]) block(side*29-2,side*29+2,y-2,y+2,3,18,"iv");
    }
    for (const x of [-29,-19,-9,9,19,29]) {
      block(x-2,x+2,-20,-15,3,16,"iv");
      block(x-3,x+3,-21,-14,15,18,"ash");
      block(x-4,x+4,-21,-14,17,19,"iv");
    }
    block(-32,32,-35,-14,18,20,"tan");
    block(-33,33,-35,-13,20,22,"iv");
    block(-30,30,-34,-15,22,24,"ash");
    for (const side of [-1,1]) {
      for (const y of [-26,-17]) {
        parts.push(box(side*31,y,9,1.3,2.5,6,"slate"),oval(side*31,y,15,1.3,2.5,2.5,"slate"));
      }
    }
    // 上階の窓の帯、ドームの裾、頂部の飾り。
    parts.push(box(0,-23,28,19,11,5,"iv",5));
    for (const x of [-12,-6,0,6,12]) {
      block(x-1,x+1,-14,-11,25,30,"deep");
      parts.push(oval(x,-12,30,1.4,1,1.5,"deep"));
    }
    parts.push(box(0,-23,33,20,12,1.5,"ash",5));
    parts.push(oval(0,-23,35,16,12,14,"gold"));
    parts.push(taper(0,-23,48,4,3,1,1,"tan"),oval(0,-23,53,1.5,1.5,1.5,"gold"));
    // 門扉の格子を柱の内側に置き、中央に開いた敷居を残す。
    for (const side of [-1,1]) {
      const x = side*28, leaf = side*17;
      block(x-7,x+7,-10,0,0,3,"ash");
      block(x-5,x+5,-9,-1,3,22,"iv");
      block(x-6,x+6,-10,0,21,23,"tan");
      block(x-7,x+7,-10,0,23,25,"iv");
      block(x-2,x+2,-7,-3,25,27,"ink");
      parts.push(oval(x,-5,30,4,4,4,"iv"));
      for (const z of [3,15,18]) block(leaf-6,leaf+6,-6,-4,z,z+1,"ink");
      for (const offset of [-6,-2,2,6]) {
        const bar = leaf+offset;
        block(bar-1,bar+1,-6,-4,2,19,"ink");
        parts.push(oval(bar,-5,20,1.2,1.2,1.7,"gold"));
      }
      parts.push(oval(leaf,-4,11,3,1.4,3,"gold"),oval(leaf,-3,11,1.4,1,1.5,"ink"));
    }
    return parts;
  }

  function cypress() {
    return [
      rod(0, 0, 0, 0, 0, 15, 1.15, "wood"),
      oval(0, 0, 11, 5.6, 5.6, 10, "moss"), oval(0, 0, 20, 4.4, 4.4, 11, "moss"),
      oval(0, 0, 30, 2.6, 2.6, 8, "lime"),
    ];
  }

  function olive() {
    return [
      rod(0, 0, 0, 0, 0, 10, 1.45, "wood"),
      rod(0, 0, 8, -7, 3, 16, .75, "wood"), rod(0, 0, 8, 7, -3, 15, .75, "wood"),
      oval(-6, 1, 16, 10, 8, 6.5, "moss"), oval(6, -2, 17, 10, 8, 6.5, "lime"),
      oval(0, 2, 22, 8, 7, 5.5, "moss"),
    ];
  }

  function shrub() {
    return [
      oval(-5, 1, 3.6, 8, 6, 3.8, "moss"), oval(4, -3, 4.2, 8, 6, 4.2, "lime"),
      oval(5, 5, 4.4, 6, 5, 3.8, "moss"),
    ];
  }

  function hedge() {
    return [
      box(0, 0, 3.2, 18, 4, 3.2, "moss", 2),
      oval(-12, 0, 6.1, 6, 4.6, 3.4, "moss"), oval(12, 0, 6.1, 6, 4.6, 3.4, "lime"),
    ];
  }

  function flowerBed() {
    const parts = [box(0, 0, 1, 13, 6, 1, "ash"), box(0, 0, 2.1, 12, 5, .5, "moss")];
    for (let x = -9; x <= 9; x += 3) for (const y of [-2.5, 0, 2.5]) {
      const bloom = (Math.round((x + 9) / 3) + Math.round((y + 2.5) / 2.5)) % 4;
      parts.push(rod(x, y, 2, x, y, 5, .26, "moss"));
      parts.push(oval(x, y, 5.7, 1.35, 1.35, 1.65, bloom === 0 ? "red" : bloom === 1 ? "gold" : "lil"));
    }
    return parts;
  }

  function terraceWall() {
    return [
      box(0, 0, 4.5, 24, 2.4, 4.5, "tan"), box(0, 0, 9.6, 25, 2.8, .9, "iv"),
      ...[-17, -8, 0, 8, 17].map(x => box(x, 0, 12.2, 2.1, 2.8, 2.2, "ash")),
    ];
  }

  function fountain() {
    return [
      oval(0, 0, 1.2, 12, 10, 1.2, "ash"), oval(0, 0, 2.2, 10, 8, .75, "sea"),
      taper(0, 0, 3, 7, 4, 2, 1, "iv"), oval(0, 0, 10, 4, 4, 1.2, "ash"),
      rod(0, 0, 11, 0, 0, 17, .6, "iv"),
    ];
  }

  const pools = [
    {u: 492, v: -350, rx: 88, ry: 43},
    {u: 786, v: 350, rx: 92, ry: 46},
  ];
  const pondAt = (u, v) => {
    let best = Infinity;
    for (const pond of pools) {
      const d = Math.hypot((u - pond.u) / pond.rx, (v - pond.v) / pond.ry);
      best = Math.min(best, d);
    }
    return best;
  };

  // 下段テラスは中央軸の園路、弧を描く生垣、両脇の芝と水盤から組む。
  function haifaTerrain() {
    const colors = {
      paving: "#d5c39f", pebble: "#ded7bf", redPath: "#ba8166", joint: "#bba782",
      grass: "#91a25c", lawn: "#aeba70", soil: "#90795a", trim: "#b2a46e",
      stone: "#d2c4a5", wall: "#847461", hedge: "#647843", slope: "#7e914f",
      water: "#4e979c", waterLight: "#63acaa", shade: "#63804b", rose: "#b34d60", petal: "#df8380", iris: "#8667aa",
    };
    const wet = new Set(["water", "waterLight"]);
    const walkableMaterials = new Set(["paving", "pebble", "redPath", "joint", "grass", "lawn", "soil", "trim", "stone"]);
    const {noise, hash} = createFieldTerrainGrid();
    const pavers = (u, v, material, span = 30, course = 20) => {
      const row = Math.floor(v / course), offset = (row & 1) * span / 2;
      const x = u + offset - Math.floor((u + offset) / span) * span, y = v - row * course;
      return x < 3 || y < 3 ? "joint" : material;
    };
    const ring = (u, v, cx, cy, rx, ry) => Math.hypot((u - cx) / rx, (v - cy) / ry);

    function sample(u, v) {
      const grain = noise(u / 29, v / 25), broad = noise(u / 157, v / 123);
      const pond = pondAt(u, v);
      if (pond <= 1) return {z: -4, material: grain > .69 ? "waterLight" : "water"};
      if (pond <= 1.18) return {z: 1, material: "stone"};
      if (pond <= 1.38) return {z: 0, material: "trim"};

      // 北へ下る直線の主軸を、門前の円形広場と下段の半円形の園路に接続する。
      const side = Math.abs(v);
      const round = Math.min(ring(u,v,74,0,169,154),ring(u,v,974,0,182,154));
      if (side < 42) return {z: 0, material: pavers(u,v,"redPath",44,24)};
      if (side < 53) return {z: 0, material: "pebble"};
      if (side < 76 || round < .72) return {z: 0, material: pavers(u,v,"paving",32,20)};
      if (round > .92 && round < 1.07) return {z: 0, material: "pebble"};
      const loop = ring(u,v,520,0,524,185);
      if (Math.abs(loop-1) < .044 || (Math.abs(u-520) < 15 && side < 270))
        return {z: 0, material: "pebble"};
      if (side < 207 && u > -130 && u < 1180)
        return {z: 0, material: round < .92 || loop > 1 || grain + broad*.35 > .85 ? "grass" : "lawn"};

      // 水盤脇の白砂利道と花壇。花色は植え込みの区画で分ける。
      const walk = Math.abs(side - 293 - 15 * Math.cos((u-470) / 180));
      if (walk < 14 && u > -120 && u < 1160) return {z: 0, material: "pebble"};
      const border = Math.abs(side - 232 - 14 * Math.sin((u-114)/123));
      const bed = ring(u,v,100+Math.round((u-100)/204)*204,Math.sign(v)*360,91,37);
      if (u > -82 && u < 1134 && (border < 20 || bed < 1.16)) {
        if (border > 15 && bed > 1) return {z: 3, material: "hedge"};
        const fleck = hash(Math.floor(u/6),Math.floor(v/6));
        const purple = Math.floor((u+4)/204) % 2 && side > 300;
        return {z: 4, material: fleck < .17 ? "hedge" : purple ? "iris" : fleck < .72 ? "rose" : "petal"};
      }
      const terrace = Math.min(Math.abs(v - 424 - 20 * Math.sin((u - 190) / 198)),
        Math.abs(v + 424 + 22 * Math.sin((u - 260) / 203)));
      if (terrace < 19 && u > -72 && u < 1120) return {z: terrace < 7 ? 9 : 4, material: terrace < 7 ? "wall" : "stone"};

      const edge = Math.max(Math.abs(v) - 468, -u - 98, u - 1152);
      if (edge < 0) return {z: 0, material: grain + broad > 1.06 ? "soil" : grain > .49 ? "grass" : "lawn"};
      // 山腹の外周は等高線に沿う段丘と石縁。細い園路の上段に糸杉を並べる。
      const bank = side - 612 - 44*Math.cos((u-282)/162);
      if (bank > -30 && u > -160 && u < 1300) {
        if (bank < -20) return {z: 22, material: "stone"};
        if (bank < 0) return {z: 22, material: "pebble"};
        if (bank < 16) return {z: 24 + 4*Math.floor(bank/4), material: "stone"};
        if (bank < 56) return {z: 40, material: grain > .52 ? "grass" : "lawn"};
        if (bank < 62) return {z: 42, material: "trim"};
      }
      const rise = smooth(0, 162, edge) * (16 + 9 * broad + 5 * grain);
      const stepped = bank >= 62 ? 42 + 6 * Math.floor((bank-62)/70) : Math.floor(rise / 6) * 6;
      return {z: stepped, material: broad > .68 ? "shade" : grain > .55 ? "slope" : "hedge"};
    }
    const shades = [.78, .88, .95, 1, 1.07, 1.15, 1.23];
    return {
      base: "land", color: colors.paving, floorColor: colors.paving, colors, walkableMaterials, sample, features: [],
      isWater(u, v) { return pondAt(u, v) <= 1; },
      build(renderer, camera) {
        const grid = createFieldTerrainGrid(412, 3.5);
        const {cell, half, width, area} = grid, origin = 15;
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
          const paved = ["paving", "pebble", "redPath", "joint", "trim", "stone", "wall"].includes(material);
          sides[index] = palette[paved ? "wall" : wet.has(material) ? "stone" : material] + 2;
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
    const frac = n => n - Math.floor(n);
    return (ctx, view, seconds) => {
      if (seconds === null) return;
      const mask = ground.waterMask(ctx, view), {width, height, scale, middle} = view;
      ctx.save();
      ctx.fillStyle = "#d8eee5";
      for (const pond of pools) for (let index = 0; index < 42; index++) {
        const phase = seconds * (.24 + .07 * frac(index * .451)) + index * 1.713;
        const drift = frac(phase);
        const u = pond.u + pond.rx * (.82 * frac(index * .619 + seconds * .012) - .41);
        const v = pond.v + pond.ry * (.72 * frac(index * .377 + seconds * .008) - .36);
        const x = Math.round(width / 2 + (-(u - 500) * sine - v * cosine) * scale);
        const y = Math.round(middle + ((u - 500) * cosine - v * sine) * camera.pitch * scale + 8 * scale);
        const length = Math.max(2, Math.round((3 + 7 * frac(index * .837)) * scale));
        ctx.globalAlpha = .4 * Math.sin(Math.PI * drift);
        for (let pixel = 0; pixel < length; pixel++) {
          const px = x + pixel, py = y + (pixel > length * .65 ? 1 : 0);
          if (px >= 0 && px < width && py >= 0 && py < height && mask[py * width + px]) ctx.fillRect(px, py, 1, 1);
        }
      }
      ctx.restore();
    };
  }

  const terrain = haifaTerrain(), fort = bahaiGate();
  registerRegionalField({
    country: "asia", id: 7, key: "israel", place: "イスラエル",
    name: "ハイファ、バハイー庭園の下段テラス",
    site: "ハイファ、カルメル山北斜面のバハイー庭園。103 ハツィヨヌト通りからドイツ人街区広場へ続く下段テラス",
    landmark: "バーブ廟外苑の白い門柱・黒金の門扉と金色ドーム",
    description: "カルメル山北斜面のバハイー庭園は、金色のドームを中心に十九のテラスが海側へ続く。戦場では外苑門を敵拠点にし、門の奥に白いアーケードと金色ドームを重ねた。斜面の高低差を両脇の段と低い石壁に縮め、中央には赤い園路を通した。白砂利の小道が芝生を囲み、花壇の先には二つの水盤がある。",
    sources: [
      ["ハイファ市｜バハイー庭園（北斜面、十九テラス、金色ドームとハイファ湾）", "https://www.haifa.muni.il/place/bahai-gardens/"],
      ["バハイー世界センター｜ハイファを訪れる（水盤、滝、花壇、砂利の園路と下段テラス）", "https://ganbahai.org.il/visit-us-haifa/"],
      ["バハイー世界センター｜アクセシビリティ（103 ハツィヨヌト通りの黒い門と舗装路）", "https://ganbahai.org.il/accessibility/"],
      ["バハイー世界センター｜2024年の整備（東西アクセス路、廟前プラザ、石灰岩舗装）", "https://news.bahai.org/story/1764/shrine-of-the-bab-recent-work-at-the-shrine-completed/"],
      ["バハイー庭園｜Shrine Gardens Tour の園内図（園路、円形植栽、廟の位置）", "https://assets.bahai.org/2/ganbahai/documentlibrary/en/map-tour-shrine.pdf#page=1"],
      ["バハイー庭園公式ギャラリー｜門、ドーム、下段テラスの現地写真", "https://ganbahai.org.il/haifa-gallery/"],
    ],
    terrain, fort, fortScale,
    build(art, {renderer, model, stamp, sceneryFrame}) {
      const ground = terrain.build(renderer, art.camera);
      const scene = createFieldScenery(ground, sceneryFrame, terrain.color, art.camera.pitch);
      model("bahai-gate", fort);
      model("bahai-cypress", cypress());
      model("bahai-olive", olive());
      model("bahai-shrub", shrub());
      model("bahai-hedge", hedge());
      model("bahai-flower-bed", flowerBed(), heading, true);
      model("bahai-wall", terraceWall());
      model("bahai-fountain", fountain());

      const place = (name, u, v, size = 1, angle = heading, stretch = 1) =>
        scene.place(name, u, v, size, angle, undefined, stretch);
      const along = heading + 90;
      let seed = 707;
      const random = () => (seed = Math.imul(seed, 1664525) + 1013904223 >>> 0) / 4294967296;

      function wall(points) {
        for (let index = 1; index < points.length; index++) {
          const [u, v] = points[index - 1], du = points[index][0] - u, dv = points[index][1] - v;
          const length = Math.hypot(du, dv), count = Math.ceil(length / 48);
          const angle = along + Math.atan2(dv, du) * 180 / Math.PI;
          for (let n = 0; n < count; n++) {
            const t = (n + .5) / count;
            place("bahai-wall", u + du * t, v + dv * t, .78, angle, (length / count + 1) / 48);
          }
        }
      }

      function hedgeArc(cx, cy, rx, ry, from, to, steps) {
        let previous = null;
        for (let index = 0; index <= steps; index++) {
          const a = from + (to - from) * index / steps;
          const point = [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry];
          if (previous) {
            const du = point[0] - previous[0], dv = point[1] - previous[1], length = Math.hypot(du, dv);
            const angle = along + Math.atan2(dv, du) * 180 / Math.PI;
            place("bahai-hedge", (previous[0] + point[0]) / 2, (previous[1] + point[1]) / 2,
              .72, angle, Math.max(.58, length / 36));
          }
          previous = point;
        }
      }

      // 円形の生け垣は進軍帯の外へ張り出し、二本の外周壁まで連続させる。
      hedgeArc(500, 480, 650, 225, Math.PI * 1.06, Math.PI * 1.94, 25);
      hedgeArc(500, -480, 650, 225, Math.PI * .06, Math.PI * .94, 25);
      wall([[-102, 407], [152, 419], [420, 452], [704, 442], [966, 404], [1138, 371]]);
      wall([[-102, -407], [152, -419], [420, -452], [704, -442], [966, -404], [1138, -371]]);

      for (const pond of pools) {
        place("bahai-fountain", pond.u, pond.v, .98, heading);
        for (let index = 0; index < 6; index++) {
          const a = index * Math.PI / 3 + (pond.v < 0 ? .2 : -.1);
          place("bahai-shrub", pond.u + Math.cos(a) * (pond.rx + 39), pond.v + Math.sin(a) * (pond.ry + 28),
            .74 + (index % 3) * .08, heading + index * 41);
        }
        for (const [du, dv, angle] of [
          [pond.rx + 34, 0, along], [-pond.rx - 34, 0, along],
          [0, pond.ry + 31, heading], [0, -pond.ry - 31, heading],
        ]) {
          if (pondAt(pond.u + du, pond.v + dv) > 1.46) {
            place("bahai-flower-bed", pond.u + du, pond.v + dv, .88, angle, 1.04);
          }
        }
      }

      for (const [u, v, size] of [
        [42, 310, 1.1], [91, 358, .96], [157, -321, 1.16], [214, -365, .88],
        [308, 408, 1.1], [361, -402, 1.03], [549, 418, .94], [629, -407, 1.12],
        [918, 456, 1.02], [900, -402, .94], [1010, 332, 1.2], [1052, -314, 1.06],
      ]) place("bahai-cypress", u, v, size, heading + (u + v) % 27);
      for (const [u, v, size] of [
        [18, -368, 1.34], [281, 471, 1.2], [448, -457, 1.14], [690, 463, 1.28],
        [873, -454, 1.18], [1120, 362, 1.13], [1155, -348, 1.28],
      ]) place("bahai-olive", u, v, size, heading + (u - v) % 38);

      for (const sign of [-1, 1]) {
        for (const u of [42, 82, 122, 166, 212, 261, 327, 412, 494, 571, 659, 738, 790, 847, 896, 946, 990, 1036]) {
          const inner = sign * (232 + 14 * Math.sin((u - 114) / 123));
          const outer = sign * (342 + 22 * Math.sin((u - 114) / 151));
          if (pondAt(u, inner) > 1.42) place("bahai-flower-bed", u, inner, 1.05 + random() * .16, along, 1.22);
          if (pondAt(u + 20, outer) > 1.48) {
            place("bahai-shrub", u + 20, outer, .86 + random() * .42, heading + u);
            if (u % 3 === 1) place("bahai-flower-bed", u - 10, outer + sign * 21, .78 + random() * .08, along, 1.04);
          }
        }
        for (const u of [18, 155, 294, 445, 604, 751, 902, 1055]) {
          const v = sign * (374 + 18 * Math.sin((u - 98) / 171));
          if (pondAt(u, v) > 1.52) place("bahai-cypress", u, v, .78 + random() * .18, heading + u);
        }
      }

      function grove(u, v, width, height, count) {
        for (let index = 0; index < count; index++) {
          const a = random() * Math.PI * 2, r = Math.sqrt(random());
          const x = u + Math.cos(a) * width * r, y = v + Math.sin(a) * height * r;
          const material = terrain.sample(x, y).material;
          if (["water", "waterLight", "paving", "pebble", "redPath", "joint"].includes(material)) continue;
          const kind = random();
          place(kind < .22 ? "bahai-cypress" : kind < .67 ? "bahai-olive" : "bahai-shrub",
            x, y, .68 + random() * .88, heading + random() * 360);
        }
      }
      for (const patch of [
        [-128, 421, 126, 182, 55], [-172, -404, 135, 176, 52], [183, 523, 109, 83, 39],
        [310, -516, 122, 101, 42], [521, 548, 145, 116, 48], [656, -543, 152, 112, 52],
        [895, 532, 171, 124, 59], [978, -540, 163, 142, 61], [1216, 336, 151, 225, 73],
        [1204, -330, 164, 218, 71],
      ]) grove(...patch);

      // 外苑門の山側には園路を挟む糸杉と丸い刈り込みが続く。
      for (const direction of [-1,1]) {
        for (let i = 0; i < 7; i++) {
          const u = -79 - i*42;
          place("bahai-cypress",u, direction*103,1.24,heading);
          place("bahai-shrub",u-20, direction*103,1.14,heading);
          place("bahai-olive",u-8, direction*(170+12*Math.sin(i)),1.48,heading+i*27);
        }
      }
      for (const direction of [-1,1]) {
        for (let u = 64; u < 1150; u += 52) {
          const v = direction*(647+44*Math.cos((u-282)/162));
          place("bahai-shrub",u,v,1.32,heading);
          place("bahai-cypress",u+24,v,1.15,heading);
        }
      }
      for (const u of [460,715,965]) grove(u,914,148,99,62);
      grove(699,-765,244,60,76);
      const ripple = waterMotion(ground, art.camera);
      return {
        ...scene,
        terrain: ground,
        name: this.name,
        description: this.description,
        hasMotion: true,
        paintMotion: ripple,
        drawEnemyFort(ctx, x, y, scale) { stamp(ctx, "bahai-gate", x, y, scale * fortScale); },
      };
    },
  });
})();
