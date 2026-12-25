"use strict";

(() => {
  const heading = battleArt.camera.heading,  waterLevel = -8, fortScale = 2.04;
  const box = (x, y, z, rx, ry, rz, material, round = 0) =>
    `b ${x} ${y} ${z} ${rx} ${ry} ${rz} ${round} ${material}`;
  const oval = (x, y, z, rx, ry, rz, material) => `e ${x} ${y} ${z} ${rx} ${ry} ${rz} ${material}`;
  const rod = (x, y, z, ex, ey, ez, radius, material) =>
    `l ${x} ${y} ${z} ${ex} ${ey} ${ez} ${radius} ${material}`;
  const clamp = (value, low, high) => Math.max(low, Math.min(high, value));
  const smooth = (a, b, value) => {
    const t = clamp((value - a) / (b - a), 0, 1);
    return t * t * (3 - 2 * t);
  };

  // 陸側の床端を原点にし、奥の張り出し床だけを岩壁へ固定する。
  function fanNiagaraDeck() {
    const parts = [];
    const outlinedRod = (x, y, z, ex, ey, ez, radius = .62) => {
      parts.push(rod(x, y, z, ex, ey, ez, radius + .46, "deep"));
      parts.push(rod(x, y, z, ex, ey, ez, radius, "steel"));
    };
    // 谷に張り出す格子。三方の手すりを陸側で開く。
    parts.push(box(0,-18,1,24,16,1,"slate"),box(0,-18,2,23,16,.5,"steel"));
    parts.push(box(0,-7,1,26,4,1,"wood"),box(0,-8,3,25,1,1,"deep"));
    for(let x=-20;x<=20;x+=5) outlinedRod(x,-34,3,x,-2,3,.41);
    for(let y=-33;y<-2;y+=5) outlinedRod(-24,y,3,24,y,3,.39);
    for(const x of [-24,24]){
      for (const y of [-34,-24,-14,-4]) outlinedRod(x,y,2,x,y,16,.76);
      for(const z of [9,16]) outlinedRod(x,-34,z,x,-4,z,.7);
    }
    for(let x=-12;x<=12;x+=12) outlinedRod(x,-34,3,x,-34,16,.75);
    for(const z of [9,16]) outlinedRod(-24,-34,z,24,-34,z,.75);
    return parts;
  }

  function angularBoulder() {
    return [
      oval(-7, -2, 5, 12, 9, 5, "clay"), oval(6, 2, 7, 13, 10, 7, "tea"),
      oval(4, -6, 12, 8, 7, 5, "ash"), oval(-8, 5, 9, 7, 6, 4, "slate"),
    ];
  }

  function talusCluster() {
    return [
      oval(-10, 5, 3, 8, 6, 3, "tea"), oval(1, -3, 4, 9, 7, 4, "clay"),
      oval(10, 6, 3, 7, 5, 3, "ash"), oval(-2, 11, 2.5, 6, 5, 2.5, "slate"),
      oval(7, -10, 2.5, 5, 4, 2.5, "tea"),
    ];
  }

  function juniper() {
    const parts = [rod(0, 0, 0, -1, 1, 20, 1.6, "wood")];
    for (const [x, y, z, rx, ry, rz, material] of [
      [-5, 2, 13, 7, 6, 8, "moss"], [4, -3, 16, 8, 7, 10, "moss"],
      [1, 5, 22, 7, 6, 9, "lime"], [-3, -4, 26, 5, 5, 7, "moss"],
    ]) parts.push(oval(x, y, z, rx, ry, rz, material));
    return parts;
  }

  function creviceTuft() {
    return [oval(0,0,3,9,7,3,"moss"),rod(-3,1,2,-6,5,12,2,"lime"),
      rod(0,0,1,3,-4,16,2,"moss"),rod(2,1,0,11,5,9,2,"lime")];
  }

  function iskandarkulTerrain() {
    const colors = {
      path: "#dec49d", gravel: "#c8a57b", dust: "#d1b283", scree: "#ad7655", clay: "#a45b46",
      rust: "#bd744d", ash: "#826456", shadow: "#4e4547", rock: "#6b514c", ledge: "#8b624f",
      water: "#2a6771", current: "#4b9293", foam: "#a9d8cf", moss: "#727b53", sage: "#8a8653",
    };
    const wet = new Set(["water", "current", "foam"]);
    const walkableMaterials = new Set(["path", "gravel", "dust", "scree", "rust", "moss", "sage"]);
    const {noise, hash} = createFieldTerrainGrid();
    const fallU = -61, fallV = 63;
    const riverU = v => -19-42*smooth(-48,63,v)+20*Math.sin((v-63)/56)+72*smooth(182,374,v);

    function sample(u, v, cell = 3.5) {
      const fine=noise(u/26,v/19), broad=noise(u/128,v/119);
      const r=Math.abs(u-riverU(v));
      const grain=hash(Math.floor(u/cell),Math.floor(v/cell));
      const width=34+12*fine+72*smooth(161,0,Math.abs(v-171));
      const fall=smooth(52,74,v);
      if (r<width && (u<48||v>220)) {
        const z=waterLevel-4*Math.floor(16*fall);
        const material=r>width-4 || v>46 && v<89 && grain<.65?"foam":fine+grain*.25>.59?"current":"water";
        return {z,material};
      }
      const crest = Math.max(v-314-44*Math.sin(u/71),-v-316+57*Math.sin(u/93),u-1610,-u-68);
      const wrinkled=crest+fine*29+broad*46;
      let height=smooth(0,84,wrinkled)*(42+81*broad+30*fine+13*noise(u/15,v/11)+19*Math.cos((u-v*.65)/43));
      if(u<54||v>220&&r<180) {
        height+=smooth(42,103,r)*(1-smooth(-96,0,u))*(85+50*broad);
        height-=68*fall*(1-smooth(61,154,r))*(1-smooth(26,55,u));
      }
      if(v>78&&v<288&&u<52)height=Math.min(height,-64*fall*(1-smooth(20,50,u))*(1-smooth(194,273,v)));
      if (v>0 && u>0) height=Math.min(height,Math.max(0,(v-210)*.342));
      const z=4*Math.round(height/4);
      if(z!==0 || u<47) {
        const layer=Math.floor((z+.16*u-.31*v+fine*16)/16);
        return {z,material:fine>.72&&z>16?"sage":broad<.32?"ash":layer%4===0?"ledge":fine>.58?"rust":"clay"};
      }
      const route=Math.abs(v-51*Math.sin((u-76)/164)-11*Math.sin(u/44)+17*(fine-.45));
      const dry=fine*.29+broad*.55+grain*.16;
      return {z:0,material:route<24?"path":route<68?"dust":dry>.68?"sage":dry>.56?"moss":dry>.36?"gravel":"scree"};
    }
    const shades = [.78, .88, .95, 1, 1.07, 1.15, 1.23];
    return {
      base: "land", color: colors.path, floorColor: colors.path, colors, walkableMaterials, sample, riverU, fallU, fallV, features: [],
      isWater(u, v) { return wet.has(sample(u, v).material); },
      build(renderer, camera) {
        const grid = createFieldTerrainGrid(412, 3.5);
        const {cell, half, width, area} = grid, origin = 24;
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
          const {z, material} = sample(u, v, cell);
          heights[index] = origin + Math.round(z / cell);
          highest = Math.max(highest, heights[index]);
          tops[index] = palette[material];
          tops[index] += 3;
          const paved = ["path", "gravel", "dust", "scree", "ledge", "rust"].includes(material);
          sides[index] = palette[wet.has(material) ? material : paved ? "ledge" : material] + 2;
        }
        
        const surface = {...renderer, drawStack(canvas, volume, angle, options) {
          return renderer.drawStack(canvas, volume, angle, {...options, surface: true});
        }};
        const baked = bakeFieldTerrain(surface, camera, grid, origin, heights, tops, highest,
          (row, column, index, layer) => {
            const name = names[tops[index]];
            if (["clay", "rust", "ash", "rock", "shadow"].includes(name) && layer < heights[index] - 1)
              return palette[["shadow", "rock", "ash", "clay", "rust", "rock"][(layer + Math.floor(row / 11) + Math.floor(column / 17)) % 6]] + 2;
            return sides[index];
          });
        baked.materialAt = (u, v) => {
          const row = Math.round((u - 500) / cell) + half, column = half - Math.round(v / cell);
          return row >= 0 && row < width && column >= 0 && column < width ? names[tops[row * width + column]] : null;
        };
        return baked;
      },
    };
  }

  const terrain = iskandarkulTerrain(), fort = fanNiagaraDeck();
  registerRegionalField({
    country: "asia", id: 20, key: "tajikistan", place: "タジキスタン",
    name: "イスカンダルクル、ファン・ナイアガラ展望デッキ",
    site: "スグド州アイニ地区、イスカンダルクルから流れ出るイスカンダルダリヤ川の滝と、その谷縁の金属展望デッキ",
    landmark: "赤橙色の峡谷に張り出す格子床、細い金属手すり、デッキ下から手前の淵へ落ちる白い水柱",
    description: "イスカンダルクルから流れ出る川が、赤橙色の岩壁の割れ目から滝壺へ落ちる。岩に固定されたファン・ナイアガラ展望デッキを敵拠点にし、陸側の床端から広げた砂礫の見学前庭へ出る。谷側の手すりの先には細い水路と落水、反対側には崩積土とまばらなジュニパーが続く。",
    sources: [
      ["Travel to Tajikistan｜イスカンダルクルと滝の観光案内", "https://traveltajikistan.tj/en/iskandarkul-iskandar-lake/"],
      ["UNESCO 世界遺産暫定一覧｜ファン山地の山稜、湖、ジュニパー林", "https://whc.unesco.org/en/tentativelists/2107/"],
      ["OpenStreetMap｜ファン・ナイアガラの位置", "https://www.openstreetmap.org/node/2029125166"],
      ["イスカンダルクル水文学調査｜イスカンダルダリヤ川の流向と岩底", "https://ks.dku.kz/documents/141/5._Water_Quality_of_Lake_Iskanderkul_and_Its_Tributaries.pdf#page=4"],
      ["Elemental Quests｜湖畔から滝へ続く歩道、赤い岩壁、格子状の展望デッキ", "https://elementalquests.com/hikes/hiking-in-central-asia/iskanderkul-waterfall/"],
      ["Journal of Nomads｜イスカンダルクル湖畔と滝の展望写真", "https://www.journalofnomads.com/iskanderkul-lake-tajikistan/"],
    ],
    terrain, fort, fortScale,
    build(art, {renderer, model, stamp, sceneryFrame}) {
      const ground = terrain.build(renderer, art.camera);
      const scene = createFieldScenery(ground, sceneryFrame, terrain.color, art.camera.pitch);
      model("fan-niagara-deck", fort);

      model("fan-niagara-boulder", angularBoulder());

      model("fan-niagara-talus", talusCluster());
      model("fan-niagara-juniper", juniper());
      model("fan-niagara-tuft", creviceTuft());

      const place = (name, u, v, size = 1, angle = heading, stretch = 1) =>
        scene.place(name, u, v, size, angle, undefined, stretch);
      // 落ち口から淵までの水柱を地形と同じ高さに重ねる。
      const {fallU,fallV}=terrain;
      scene.place("",fallU,fallV,1,heading+90,{
        type:"waterfall",width:10,
        paths:[-15,-6,3,12,19].map(x=>[[x-2,-14,33],[x,-6,31],[x+1,3,2],[x+3,12,-28],[x+5,24,-31]]),
      });
      place("fan-niagara-boulder",284,-273,1.76);
      place("fan-niagara-talus",606,328,1.62);
      place("fan-niagara-juniper",427,-268,1.61);
      place("fan-niagara-tuft",201,293,1.55);
      model("rock-fan",[oval(-11,-3,8,18,13,9,"wood"),oval(-4,3,17,12,16,8,"tea"),
        oval(16,1,9,17,13,11,"tan"),oval(22,11,4,12,10,4,"slate")]);
      place("rock-fan",887,-249,1.91);
      model("gully",[rod(0,0,0,-5,-1,17,2,"wood"),oval(-12,0,16,13,11,14,"moss"),
        oval(4,-4,26,10,12,19,"lime"),oval(13,4,15,10,16,11,"moss")]);
      place("gully",489,541,1.18);
      model("scree-shrub",[oval(-17,1,10,15,13,10,"moss"),oval(10,-2,13,18,13,14,"moss"),
        oval(12,-3,24,14,11,8,"lime"),oval(-4,7,7,12,9,7,"tea")]);
      model("spur",[oval(0,0,7,31,17,8,"wood"),oval(-9,2,14,21,13,9,"clay"),oval(12,3,12,17,11,5,"ash")]);
      place("spur",325,536,1.71,heading-66);
      model("alpine",[rod(0,0,0,7,1,25,2,"tea"),oval(8,0,25,12,13,18,"moss"),oval(-10,-1,13,12,13,13,"lime")]);
      place("alpine",891,503,1.35);
      place("scree-shrub",137,-278,1.49);
      return {
        ...scene,
        terrain: ground,
        name: this.name,
        description: this.description,
        hasMotion: true,
        paintMotion: scene.paintMotion,
        drawEnemyFort(ctx, x, y, scale) { stamp(ctx, "fan-niagara-deck", x-4*scale, y-1.45*scale, scale * fortScale); },
      };
    },
  });
})();
