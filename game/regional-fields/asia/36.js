"use strict";

(() => {
  const heading = battleArt.camera.heading,  fortScale = 1.78;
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

  function ngoMon() {
    // 南正面の三門と折れた両袖の二門。五鳳楼は石台の上、中央だけ黄釉。
    const p=[box(0,-9,10,34,3,10,"ink"),box(0,1,20,35,11,1,"tan"),
      box(0,0,26,32,9,5,"red"),box(0,10,26,30,1,4,"deep"),
      box(0,0,31,35,13,1,"sea"),box(0,0,33,33,10,1,"moss"),
      box(0,0,35,32,7,1,"sea"),box(0,0,39,13,6,4,"red"),
      box(0,0,44,17,11,1,"wood"),box(0,0,46,16,9,1,"sun"),
      box(0,0,48,14,6,1,"gold"),box(0,0,50,12,3,1,"sun"),
      rod(-12,0,52,12,0,52,1,"gold")];
    for(const sign of [-1,1]){
      for(const x of [8,20,32]){
        const y=x===32?4:1;
        p.push(box(sign*x,y,9,2.5,9,9,"slate"),box(sign*x,y,1,3,10,1,"ash"));
      }
      for(const x of [14,26]){
        const y=x===26?4:1;
        p.push(box(sign*x,y,15,4,9,4,"slate"),box(sign*x,y+9,12,4,1,1,"tan"),
          box(sign*x,y+9,10,4,1,1,"ink"));
      }
      p.push(box(sign*27,4,20,8,10,1,"tan"),
        box(sign*26,4,26,6,8,4,"wood"),box(sign*26,4,32,9,12,1,"moss"),
        box(sign*26,4,34,8,10,1,"sea"),box(sign*26,4,36,6,7,1,"moss"),
        rod(sign*26,-4,38,sign*26,13,38,1,"gold"),rod(sign*26,13,38,sign*26,16,41,1,"gold"),
        rod(sign*12,0,52,sign*16,0,56,1,"gold"),
        box(sign*7,6,39,4,1,3,"deep"));
      for(const x of [2,9,18,23,30])p.push(box(sign*x,x>=23?13:11,26,1,1,5,"red"));
      p.push(box(sign*5,1,13,1,9,2,"slate"));
    }
    p.push(box(0,1,17,6,9,2,"slate"),box(0,11,16,6,1,1,"tan"));
    return p;
  }

  function hueApproach() {
    const colors = {
      paving: "#b6a68e", joint: "#8f806f", bridge: "#c7b99c", stone: "#9b9e93",
      wall: "#817b72", brick: "#a36652", lawn: "#86a65c", grass: "#9ebd70",
      hedge: "#547843", canopy: "#467343", leaf: "#6d944d", trunk: "#685340",
      water: "#508f91", deepwater: "#387277", reflection: "#8fc9bb", reed: "#6f8950",
      earth: "#ad936b", bank: "#8b815b", moss: "#6b8d50"
    };
    const wet = new Set(["water", "deepwater", "reflection"]);
    const walkableMaterials = new Set(["paving", "joint", "bridge", "stone", "lawn", "grass", "earth", "moss"]);
    const {noise, hash} = createFieldTerrainGrid();

    function sample(u, v) {
      const fine = noise(u / 31, v / 27), broad = noise((u - 73) / 161, (v + 49) / 149), grit = hash(u, v);
      const d = Math.abs(v);
      const moatStart=174, moatEnd=524+18*broad,bridgeHalf=247;
      // 内庭と石の城壁。左右の翼の端から濠に向かって雁行する。
      const bulwark=d>320?40:0;
      if(u<moatStart){
        if(d>50&&u>bulwark-8&&u<bulwark+54){
          const cap=Math.abs(u-bulwark-24);
          return {z:cap<21?28:32,material:cap<21?"wall":"stone"};
        }
        if(d>301&&d<=337&&u>25&&u<78)return {z:28,material:"wall"};
        if(u>80&&d>249)return {z:0,material:fine>.51?"grass":"lawn"};
        if(d>160&&u< -32)return {z:4*Math.floor(16*fine*broad),material:fine>.59?"leaf":"grass"};
        return {z:0,material:grit>.83?"stone":"paving"};
      }
      if(u<moatEnd){
        if(d>bridgeHalf){
          if(Math.min(u-moatStart,moatEnd-u)<13)return {z:-4,material:"bank"};
          if(d<267||u<203)return {z:-12,material:"reflection"};
          if(fine+.52*broad>1.02&&d>300)return {z:-12,material:"reed"};
          return {z:-12,material:broad>.59?"deepwater":"water"};
        }
        if(d>=228){
          const pier=Math.min(Math.abs(u-190),Math.abs(u-350),Math.abs(u-515))<10;
          return {z:pier?17.5:10.5,material:pier?"brick":d>240?"wall":"stone"};
        }
        if(d>198)return {z:0,material:"stone"};
        // 午門に向かう中央の石帯と脇の敷石。橋詰には横方向の見切り石を通す。
        const threshold=Math.min(u-moatStart,moatEnd-u);
        if(threshold<9 || Math.abs(d-51)<5 || Math.abs(d-163)<4)return {z:0,material:"joint"};
        if(d<46)return {z:0,material:(u+17)%42<4?"paving":"bridge"};
        const seam=(u+((d/22|0)%2)*18)%36<3.5;
        return {z:0,material:seam?"stone":d>168?"moss":grit>.86?"bridge":"paving"};
      }
      // 扇状の石畳と南の広場を回る道。
      if(u<813 && d>237 && d<385){
        const border=Math.min(u-moatEnd,813-u,d-237,385-d);
        const bed=Math.min(border-26,Math.abs(u-669)-15,Math.abs(d-310)-11);
        if(border>0)return bed<0?{z:0,material:border<9?"stone":"earth"}:
          {z:bed<8?10.5:3.5,material:bed<8?"hedge":fine>.55?"leaf":"lawn"};
      }
      if(Math.abs(u-879)<42)return {z:0,material:grit>.35?"earth":"paving"};
      if(d<90+194*Math.max(0,1-(u-moatEnd)/198))return {z:0,material:fine+.28*grit>.9?"bridge":"paving"};
      if(d<207)return {z:0,material:broad>.45?"grass":"lawn"};
      // 濠の上下流の端は土手の断面を作り、橋台から庭園へ高さをつなぐ。
      const endDistance = Math.min(Math.abs(u - moatStart), Math.abs(u - moatEnd));
      if (d > 205 && endDistance < 52) {
        // 橋のすぐ横は通行帯の高さに合わせ、数マス先から土手を立ち上げる。
        const shoreRise = smooth(212, 284, d);
        const ramp = 4 * Math.floor(smooth(4, 50, 52 - endDistance) * (2 + 3 * fine) * shoreRise);
        return {z: ramp, material: endDistance < 18 ? "bank" : "earth"};
      }
      // 西岸（+v）は城壁脇の芝地と高い木立。樹冠の密度を橋端で切らない。
      if (v > 205) {
        const wallLine = Math.abs(v - (756 + .16 * u - 38 * broad));
        if (wallLine < 15 && u < 900) return {z: 12, material: "wall"};
        const path = Math.abs(v - (584 + .09 * u + 24 * fine));
        if (path < 16 && u > 538) return {z: 0, material: "earth"};
        const grove = noise((u + v) / 54, (u - v) / 61) * .55 + fine * .23 + broad * .22;
        const bankRise = 4 * Math.floor(smooth(218, 504, v) * (2 + 5 * broad));
        const edge = smooth(0, 180, v - 252) * smooth(-40, 220, u + 70);
        if (grove > .47 && edge > .3) return {z: bankRise + 4 + 4 * Math.floor(28 * (grove - .47)), material: grove > .84 ? "canopy" : "hedge"};
        return {z: bankRise, material: grove > .54 ? "grass" : "lawn"};
      }
      // 東岸（-v）は低木の庭園と石段。水際から城壁へ層をつなぐ。
      if (v < -205) {
        const wallLine = Math.abs(v + 735 - .11 * u + 33 * broad);
        if (wallLine < 15 && u < 925) return {z: 12, material: "wall"};
        const terrace = Math.abs(v + 522 + .12 * u - 21 * fine);
        if (terrace < 15 && u > 430) return {z: 8, material: "stone"};
        const grove = noise((u - v) / 49, (u + v) / 58) * .57 + fine * .27 + broad * .16;
        const bankRise = 4 * Math.floor(smooth(218, 476, -v) * (2 + 5 * fine));
        const edge = smooth(0, 165, -v - 248) * smooth(-80, 240, u + 100);
        if (grove > .51 && edge > .27) return {z: bankRise + 4 + 4 * Math.floor(25 * (grove - .51)), material: grove > .85 ? "canopy" : "hedge"};
        return {z: bankRise, material: grove > .57 ? "grass" : "lawn"};
      }
      // 敵拠点の背後は内庭の石敷き、味方側の外縁は樹木に続く道路にする。
      if (u < 42) {
        const court = Math.abs(v) < 240 && u > -258;
        if (court) return {z: 0, material: Math.abs((v - 4) % 38) < 2 ? "joint" : "paving"};
      }
      const outer = Math.max(u - 1045, -u - 220, d - 760);
      const green = noise((u + v) / 67, (u - v) / 71);
      if (outer > 0 && green > .48) return {z: 4 * Math.floor(smooth(0, 190, outer) * (3 + 9 * green)), material: green > .76 ? "canopy" : "hedge"};
      return {z: 0, material: fine + broad * .31 + grit * .08 > .88 ? "grass" : "lawn"};
    }

    const shades = [.78, .88, .95, 1, 1.07, 1.15, 1.23];
    return {
      base: "land", color: colors.paving, floorColor: colors.paving, colors, walkableMaterials, sample, features: [],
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
          sides[index] = palette[wet.has(material) ? "bank" : (["wall", "stone", "joint"].includes(material) ? "wall" : material)] + 1;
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

  const terrain = hueApproach(), fort = ngoMon();
  registerRegionalField({
    country: "asia", id: 36, key: "vietnam", place: "ベトナム", name: "フエ王宮の午門と五鳳楼",
    site: "フエ皇城南面、午門から前庭と濠を見通す石橋",
    landmark: "五つのアーチを持つ石・煉瓦台座、朱柱の五鳳楼、黄と緑の瓦屋根",
    description: "午門の中央御門から南の石橋へ出る。戦闘用に橋面を広げ、濠は橋台の左右へ寄せた。西岸は城壁脇の大きな木立、東岸は石段と低い庭園にして、午門前の左右の景観を分けた。",
    sources: [
      ["UNESCO: Complex of Hué Monuments", "https://whc.unesco.org/en/list/678"],
      ["フエ市の皇城案内", "https://hue.gov.vn/en-us/Home/Tourism/Details/tb/Hue-Imperial-City-469590?page=1"],
      ["ベトナム国家観光局：午門", "https://vietnamtourism.vn/index.php/tourism/items/447/6"],
      ["午門・五鳳楼の外観", "https://huetv.com.vn/ban-sac-hue/ve-lau-ngu-phung"],
      ["皇城の地図", "https://www.vietnamtourism.com/en/maps/hue-imperial-city"]
    ],
    terrain, fort, fortScale,
    build(art, {renderer, model, stamp, sceneryFrame}) {
      const ground = terrain.build(renderer, art.camera);
      const scene = createFieldScenery(ground, sceneryFrame, terrain.color, art.camera.pitch);
      const {hash} = createFieldTerrainGrid();
      model("vietnam", fort);

      model("west-end-turret",[box(0,0,4,20,16,4,"tan"),box(0,0,11,16,12,4,"wood"),
        box(0,0,16,22,17,1,"deep"),box(0,0,18,19,13,1,"moss"),box(0,0,20,16,8,1,"sea"),
        rod(-14,0,23,14,0,23,1,"gold"),box(0,12,12,7,1,3,"deep")]);
      scene.place("west-end-turret",61,384,1.33,heading);
      model("inner-parapet",[box(0,0,3,32,7,3,"slate"),box(0,0,7,33,8,1,"tan"),
        box(-18,0,11,8,7,3,"wood"),box(-18,0,15,11,10,1,"moss"),box(-18,0,17,8,6,1,"sea")]);
      scene.place("inner-parapet",24,-175,1.42,heading);
      model("outer-grove",[rod(0,0,0,-7,3,32,4,"tea"),oval(-11,7,35,21,20,18,"moss"),
        oval(11,-4,28,18,16,14,"lime"),oval(5,0,47,15,14,11,"moss")]);
      scene.place("outer-grove",1098,282,1.56,heading);
      model("southern-banyan", [
        rod(-10, 3, 0, -5, 4, 25, 4, "wood"),
        rod(8, -4, 0, 3, -1, 27, 4, "tea"),
        rod(-5, 4, 19, -24, 10, 34, 2.3, "wood"),
        rod(3, -1, 22, 21, -8, 37, 2.3, "wood"),
        oval(-25, 10, 34, 24, 19, 14, "moss"),
        oval(-4, 1, 44, 28, 23, 16, "lime"),
        oval(24, -8, 37, 25, 20, 14, "moss"),
        oval(5, 17, 25, 19, 15, 12, "lime")
      ]);
      scene.place("southern-banyan", 643, 426, 1.34, heading + 8);

      model("west-camphor", [
        rod(0, 0, 0, 4, 1, 31, 3.5, "wood"),
        rod(4, 1, 23, -15, 7, 39, 2.2, "tea"),
        rod(4, 1, 24, 21, -6, 40, 2.1, "wood"),
        oval(-15, 8, 39, 20, 18, 13, "moss"),
        oval(20, -5, 40, 22, 19, 14, "lime"),
        oval(3, 2, 51, 22, 20, 13, "moss"),
        oval(-1, -16, 31, 18, 14, 11, "lime")
      ]);
      scene.place("west-camphor", 720, 590, 1.35, heading - 21);

      model("east-willow", [
        rod(0, 0, 0, -4, 3, 28, 3.5, "tea"),
        rod(-4, 3, 22, -19, 9, 38, 2, "wood"),
        rod(-3, 3, 22, 17, -5, 40, 2, "wood"),
        oval(-18, 10, 38, 18, 17, 12, "moss"),
        oval(17, -4, 40, 20, 18, 13, "lime"),
        rod(-19, 10, 34, -28, 14, 17, 1.4, "moss"),
        rod(16, -4, 36, 29, -7, 18, 1.4, "lime"),
        rod(1, 2, 37, 0, 24, 18, 1.5, "moss")
      ]);
      scene.place("east-willow", 770, -430, 1.33, heading + 12);

      model("east-garden-grove", [
        rod(-18, 6, 0, -14, 5, 23, 3, "wood"),
        rod(4, -6, 0, 8, -3, 30, 3.7, "tea"),
        rod(25, 4, 0, 20, 6, 22, 3, "wood"),
        oval(-22, 7, 29, 19, 17, 12, "moss"),
        oval(1, -3, 38, 24, 21, 14, "lime"),
        oval(24, 6, 29, 20, 18, 12, "moss"),
        oval(12, 13, 22, 18, 14, 10, "lime")
      ]);
      scene.place("east-garden-grove", 1042, -353, 1.28, heading + 26);

      return {...scene, terrain: ground, name: this.name, description: this.description, hasMotion: true,
        drawEnemyFort(ctx, x, y, scale) {
          stamp(ctx, "vietnam", x + 17 * fortScale * sine * scale, y - 17 * fortScale * cosine * art.camera.pitch * scale, scale * fortScale);
        },
        paintMotion(ctx, view, time) {
          if (time == null) return;
          const mask = ground.waterMask(ctx, view), {width, height} = view;
          ctx.save();
          const phase = time * 1.8;
          ctx.fillStyle = "rgba(213,244,210,.42)";
          for (let y = 1; y < height; y++) {
            for (let x = 1; x < width; x++) {
              if (!mask[y * width + x]) continue;
              const wave = Math.sin(x * .068 + y * .17 - phase) + Math.sin(y * .39 + phase * .64);
              if (wave > 1.73 && hash(x, y) > .42) ctx.fillRect(x, y, 1, 1);
            }
          }
          ctx.restore();
        }
      };
    }
  });
})();
