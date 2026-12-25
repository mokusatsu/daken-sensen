"use strict";

(() => {
  const heading = battleArt.camera.heading,  fortScale = 1.68;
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

  // 礼拝堂から中庭へ開く中央玄関を原点に置く。正面は +y、建物は x±35、y=-35..0、z=0..59 に収める。
  function alFatehMosque() {
    const parts = [];
    const block = (x0, x1, y0, y1, z0, z1, material) => parts.push(box(
      (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2,
      (x1 - x0) / 2, (y1 - y0) / 2, (z1 - z0) / 2, material
    ));

    // 中央アーチの両側にだけ基壇と前方段を残し、敷居から石敷きへ平らに出る。
    for (const [left, right] of [[-35, -11], [11, 35]]) {
      block(left, right, -34, -6, 0, 19, "tan");
      block(left, right, -6, 0, 0, 22, "tan");
      block(left, right, -33, -6, 19, 22, "ash");
      block(left, right, -6, 0, 22, 25, "iv");
      block(left, right, -6, 0, 0, 3, "ash");
      block(left + 2, right - 2, -4, 0, 3, 5, "tan");
      block(left + 4, right - 4, -2, 0, 5, 7, "iv");
    }

    // 奥行きを短くした横長の礼拝堂。手前の窓・ピラスターと側面の窓で平板な壁にしない。
    block(-35, 35, -35, -23, 0, 22, "tan");
    block(-33, 33, -34, -21, 22, 25, "ash");
    block(-30, 30, -32, -20, 25, 28, "iv");
    block(-26, 26, -30, -19, 28, 30, "tan");
    for (const side of [-1, 1]) {
      for (const distance of [15, 24, 32]) {
        const x = side * distance;
        block(x - 2, x + 2, -5, 0, 0, 23, "iv");
        block(x - 3, x + 3, -7, -2, 23, 25, "ash");
        block(x - 3, x + 3, -4, 0, 8, 17, "slate");
        parts.push(oval(x, -1, 17, 3, 1.8, 3.2, "deep"));
      }
      const x0 = side < 0 ? -35 : 31, x1 = side < 0 ? -31 : 35;
      block(x0, x1, -33, -5, 4, 21, "ash");
      block(x0, x1, -29, -8, 22, 25, "tan");
      for (const y of [-27, -17]) {
        block(x0, x1, y - 2, y + 2, 8, 17, "slate");
        block(x0, x1, y - 1, y + 1, 11, 16, "deep");
      }
    }

    // 中央の奥壁は敷居から下げ、四隅のレーンが柱に触れない幅にする。
    block(-11,11,-23,-5,0,24,"deep");
    for(const side of [-1,1]) {
      for(let i=0;i<6;i++) {
        const span=10-1.9*i;
        const x=side*(span+14)/2;
        parts.push(box(x,-3,16+i*2,(14-span)/2,3,1.15,"iv"));
      }
      parts.push(box(side*11,-3,8,2,3,8,"iv"));
    }
    block(-15,15,-24,0,26,29,"tan");
    block(-16,16,-25,0,29,31,"iv");
    parts.push(taper(0,-19,29,6,17,16,.93,"ash"));
    parts.push(oval(0,-19,35,16,15,14,"iv"));
    parts.push(taper(0,-19,48,4,2,.6,1,"gold"));

    // 塔は左右の端に立て、ドームとの間から空が見える幅を取る。
    for (const side of [-1, 1]) {
      const x=side*30, y=-23;
      parts.push(box(x,y,24,5,6,5,"tan"));
      parts.push(taper(x,y,25,17,4.5,3.1,1,"iv"));
      parts.push(oval(x,y,39,5.4,5.4,2,"tea"),oval(x,y,41,5.6,5.6,1.1,"tan"));
      parts.push(taper(x,y,42,10,3,2.25,1,"iv"));
      parts.push(oval(x,y,52,3.8,3.8,1.4,"ash"));
      parts.push(taper(x,y,53,5,2.5,.6,1,"tan"));
      parts.push(oval(x,y,59,.85,.85,1,"gold"));
    }
    return parts;
  }

  // 回廊は短い断面を連ねて、柱間の暗い開口と平らな屋根線を残す。
  function courtyardArcade() {
    // 30単位を一間とし、両面で柱の間に尖頭アーチの奥行きを残す。
    const parts=[box(0,0,2,30,16,2,"tan"),box(0,0,16,30,5,14,"deep"),
      box(0,0,31,30,16,4,"iv"),box(0,0,35,30,17,1,"tea"),
      box(0,0,37,30,17,1,"tan"),box(0,0,38,30,14,1,"ash")];
    for (const x of [-30,0,30]) {
      for (const side of [-1,1]) {
        parts.push(box(x,side*12,12,2,3,12,"iv"),box(x,side*12,4,3,4,3,"ash"));
        for (let i=0;i<5;i++) {
          const top=17+i*2;
          parts.push(box(x,side*12,top+5,3+i*2,3,5,"iv"));
        }
      }
    }
    return parts;
  }

  function cornerRoof() {
    const parts=[box(0,0,19,22,22,19,"tan"),box(0,0,38,24,24,2,"iv"),
      box(0,0,41,20,20,1,"ash"),oval(0,0,41,15,15,9,"tan"),oval(0,0,44,13,13,8,"iv"),
      rod(0,0,52,0,0,57,1.2,"gold")];
    for (const side of [-1,1]) for(const x of [-11,0,11]) {
      parts.push(box(x,side*22,18,3,1,9,"deep"),oval(x,side*22,27,3,1,4,"deep"));
      parts.push(box(side*22,x,18,1,3,9,"deep"),oval(side*22,x,27,1,3,4,"deep"));
    }
    return parts;
  }

  function gardenBed() {
    const parts = [
      box(0, 0, 1.3, 20, 8, 1.3, "ash", 2), box(0, 0, 2.8, 18, 6, .8, "moss"),
      oval(-10, -2, 4.6, 8, 5, 3.2, "lime"), oval(8, 2, 5.2, 9, 5.5, 3.8, "moss"),
      oval(0, 4, 5.6, 7, 4, 3.4, "lime"),
    ];
    for (const [x, y, color] of [[-12, 3, "gold"], [-5, -2, "lil"], [3, 3, "pink"], [11, -2, "gold"]]) {
      parts.push(rod(x, y, 4, x, y, 7.5, .28, "moss"), oval(x, y, 8, 1.35, 1.35, 1.55, color));
    }
    return parts;
  }

  function palm() {
    const parts = [taper(0, 0, 0, 27, 2.4, 1.35, 1, "wood"), oval(0, 0, 27, 5.5, 5.5, 4.4, "moss")];
    for (let index = 0; index < 9; index++) {
      const angle = index * Math.PI * 2 / 9 + .18, x = Math.cos(angle), y = Math.sin(angle);
      parts.push(rod(0, 0, 27, x * 10, y * 10, 31 + (index % 3), 2.1, index % 3 ? "moss" : "lime"));
      parts.push(rod(x * 10, y * 10, 31 + (index % 3), x * 17, y * 17, 25 + (index % 4), 1.5, index % 3 ? "moss" : "lime"));
    }
    return parts;
  }

  function courtyardLamp() {
    return [
      oval(0, 0, 1.1, 3, 3, 1.1, "ash"), rod(0, 0, 2, 0, 0, 17, .52, "ink"),
      oval(0, 0, 18.5, 2.3, 2.3, 1.8, "gold"),
    ];
  }

  // 正方形の中庭を基礎に、格子の向き・外縁の庭・回廊の位置を別々に持たせる。
  function alFatehTerrain() {
    const colors = {
      court:"#e8ddc8", pale:"#f1e9d7", inlay:"#ae8d6a", joint:"#d6c8b6", marble:"#e0d3c2",
      garden:"#8b9c62", lawn:"#a7b76d", soil:"#9a8461", hedge:"#647443", stone:"#c6ae8b",
      wall:"#947453", path:"#d7b49b", shade:"#bca990", green:"#78968a", umber:"#896955",
    };
    const walkableMaterials = new Set(["court","pale","inlay","joint","marble","stone","shade","green","umber"]);
    const {noise,hash}=createFieldTerrainGrid();
    const repeat=(t,period)=>Math.abs(t-period*Math.round(t/period));
    function squarePaving(u,v) {
      const x=u-500,y=v;
      const edge=Math.min(480-Math.abs(x),300-Math.abs(y));
      if (edge<0) return "shade";
      if (edge<8 || (edge>=32 && edge<40)) return "umber";
      if (edge<32) return repeat(x+y,32)+repeat(x-y,32)<14?"pale":"green";
      const a=repeat(x-80,160), b=repeat(y,160);
      const tile=Math.max(a,b), diagonal=(a+b)*.707;
      const star=Math.min(tile,diagonal);
      if (tile===80) return "inlay";
      if (Math.max(tile,diagonal)>68) return "marble";
      if (star<20) return "shade";
      if (star>44 && star<=48) return "inlay";
      if (Math.min(repeat(x,40),repeat(y,40))<1) return "joint";
      return star<=43?"pale":"court";
    }
    function sample(u,v) {
      const a=Math.abs(v), x=Math.abs(u-500);
      if (x<=507 && a<304) return {z:0,material:squarePaving(u,v)};
      if (x<644 && a<=377) {
        const paving=a>305 || u<0 ? "shade":"court";
        return {z:0,material:repeat(u,52)<3||repeat(v,48)<3?"joint":paving};
      }
      const grain=noise(u/29,v/34), broad=noise(u/140,v/127);
      const garden=Math.min(583-x,a-398,618-a,Math.abs(u-500)-44);
      if(garden>0) {
        if(garden<10) return {z:4,material:"stone"};
        if(garden<23) return {z:8,material:"hedge"};
        return {z:4,material:grain+broad*.32>.79?"lawn":"garden"};
      }
      if (x<680 && a<684 || a<135 || x<38) {
        const edge=repeat(u+v,40)<3 || repeat(u-v,40)<3;
        return {z:0,material:edge?"stone":a<130?"marble":"path"};
      }
      const rise=smooth(0,175,Math.max(x-680,a-684));
      return {z:4*Math.floor(rise*(2+5*broad)),material:grain>.45?"garden":"lawn"};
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
          const paved = ["court", "pale", "inlay", "joint", "marble", "stone", "wall", "path"].includes(material);
          sides[index] = palette[paved ? "wall" : material] + 2;
        }
        
        const surface = {...renderer, drawStack(canvas, volume, angle, options) {
          return renderer.drawStack(canvas, volume, angle, {...options, surface: true});
        }};
        const baked = bakeFieldTerrain(surface, camera, grid, origin, heights, tops, highest,
          (_row, _column, index, layer) => sides[index] + (layer % 4 === 0 ? 1 : 0));
        baked.materialAt = (u, v) => {
          const row = Math.round((u - 500) / cell) + half, column = half - Math.round(v / cell);
          return row >= 0 && row < width && column >= 0 && column < width ? names[tops[row * width + column]] : null;
        };
        return baked;
      },
    };
  }

  const terrain = alFatehTerrain(), fort = alFatehMosque();
  registerRegionalField({
    country: "asia", id: 12, key: "bahrain", place: "バーレーン",
    name: "マナーマ、アル・ファテフ大モスクの中庭",
    site: "バーレーン王国マナーマ、ジュファイアのアル・ファテフ大モスク。主礼拝堂から東北東へ延びる中庭と外門へ続く石敷き",
    landmark: "主礼拝堂の中央尖頭アーチ、大ドーム、対のミナレットと両翼のアーケード",
    description: "マナーマのアル・ファテフ大モスクでは、白い大ドームを挟む二つのミナレットが礼拝堂の目印。中央の尖頭アーチから東北東の外門へ延びる中庭を長方形に広げ、八芒星の石敷きを四方の回廊で囲んだ。外側にはヤシと低い植え込みの庭が続く。",
    sources: [
      ["Bahrain Authority for Culture and Antiquities｜Al Fateh Mosque（ジュファイア、巨大なグラスファイバー製ドームとクーフィー体装飾）", "https://culture.gov.bh/en/visitingbahrain/CulturalTourism/Destinations/Name,10534,en.php"],
      ["Bahrain Tourism｜Al-Fateh Grand Mosque（観光見学、中庭、アーチ壁、図書館・教育施設）", "https://www.bahrain.com/en/al-fateh-grand-mosque"],
      ["アル・ファテフ大モスク公式案内｜礼拝堂、図書館、クルアーン学習部門、石床とチーク扉", "https://alfatehbh.net/the-grand-mosque/"],
      ["Al-Khalifa, 2023｜主礼拝堂、中庭、回廊、主入口を示す平面図（Figure 7）", "https://jomardpublishing.com/UploadFiles/Files/journals/NDI/V7N2/Al-Khalifa.pdf#page=9"],
      ["Wikimedia Commons｜中庭側から撮影したアル・ファテフ大モスク中央玄関の写真と撮影座標", "https://commons.wikimedia.org/wiki/File:Main_Al-Fateh_Mosque_Entrance,_Bahrain.jpg"],
      ["Esri World Imagery｜北を上にした大ドームから東北東へ延びる格子舗装中庭、外門・外側庭園の配置", "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/18/111276/167916"],
      ["BFG International｜直径26mの複合材ドームと砂色の外壁の施工写真", "https://www.bfginternational.com/architecture-and-infrastructure/projects/al-fateh-grand-mosque-bahrain"],
    ],
    terrain, fort, fortScale,
    build(art, {renderer, model, stamp, sceneryFrame}) {
      const ground = terrain.build(renderer, art.camera);
      const scene = createFieldScenery(ground, sceneryFrame, terrain.color, art.camera.pitch);
      model("al-fateh-mosque", fort);
      model("al-fateh-arcade", courtyardArcade());
      model("al-fateh-garden-bed", gardenBed());
      model("al-fateh-palm", palm());
      model("al-fateh-lamp", courtyardLamp());

      const place = (name, u, v, size = 1, angle = heading, stretch = 1) =>
        scene.place(name, u, v, size, angle, undefined, stretch);
      const along = heading + 90;
      model("al-fateh-corner",cornerRoof());
      for(const side of [-1,1]) {
        // 両側の回廊を同じ柱間で通し、四隅から端部を内側へ折り返す。
        for(let i=0;i<13;i++) place("al-fateh-arcade",60+i*80,side*332,1.24,along,82/(60*1.24));
        for(const end of [20,1060]){
          if (end===20) place("al-fateh-arcade",end,side*78,1.24,heading,72/(60*1.24));
          else place("al-fateh-corner",end,side*108,1.12);
          for(let i=0;i<3;i++) place("al-fateh-arcade",end,side*(292-i*80),1.24,heading,82/(60*1.24));
          place("al-fateh-corner",end,side*332,1.34);
        }
        for(let i=0;i<7;i++) place("al-fateh-lamp",20+160*i,side*279,1.2);
        for(const start of [-24,602]){
          for(let i=0;i<10;i++) {
            const u=start+46*i;
            for(const d of [442,570]) place("al-fateh-garden-bed",u,side*d,1.13,along,1.04);
            if(i%2===0) place("al-fateh-palm",u+21,side*(502+9*Math.sin(i+side)),1.68+.12*Math.cos(i),heading+37*i);
          }
        }
        for(let i=0;i<17;i++) {
          const u=-180+84*i;
          if(Math.abs(u-500)>62) place("al-fateh-palm",u,side*(722+Math.sin(i)*23),1.7+.35*Math.cos(i*2),heading+i*17);
        }
        for(const end of [-210,1240]) {
          for(let i=0;i<7;i++) {
            const v=side*(195+71*i);
            place("al-fateh-garden-bed",end,v,1.45,heading,1.14);
            if(i%2===0) place("al-fateh-palm",end+42,v,1.5+.18*i,heading+i*31);
          }
        }
      }

      return {
        ...scene,
        terrain: ground,
        name: this.name,
        description: this.description,
        drawEnemyFort(ctx, x, y, scale) { stamp(ctx, "al-fateh-mosque", x, y, scale * fortScale); },
      };
    },
  });
})();
