"use strict";

(() => {
  const heading = battleArt.camera.heading,  fortScale = 1.55;
  const box = (x, y, z, rx, ry, rz, material, round = 0) =>
    `b ${x} ${y} ${z} ${rx} ${ry} ${rz} ${round} ${material}`;
  const oval = (x, y, z, rx, ry, rz, material) => `e ${x} ${y} ${z} ${rx} ${ry} ${rz} ${material}`;
  const rod = (x, y, z, ex, ey, ez, radius, material) =>
    `l ${x} ${y} ${z} ${ex} ${ey} ${ez} ${radius} ${material}`;
  const taper = (x, y, z, height, lower, upper, depth, material) =>
    `t ${x} ${y} ${z} ${height} ${lower} ${upper} ${depth} ${material}`;
  const clamp = (value, low, high) => Math.max(low, Math.min(high, value));

  // 三仏殿の中堂。前の二重屋根、赤柱、後ろの二階堂を別々に積み、左右堂と高さを分ける。
  function gurbanZuu() {
    const b=box,p=[
      b(0,-3,2,34,18,2,"ash"),b(0,1,14,13,15,10,"red"),
      b(0,16,11,7,1,8,"ink"),b(0,17,20,8,1,1,"gold"),
      b(0,1,24,16,18,1,"gold"),b(0,1,26,15,17,1,"moss"),b(0,1,29,12,13,2,"lime"),
      b(0,0,36,10,11,5,"red"),b(0,11,36,7,1,3,"deep"),b(-10,0,36,1,7,3,"wood"),
      b(0,0,42,14,15,1,"gold"),b(0,0,44,13,13,1,"moss"),
      b(0,0,47,10,9,2,"lime"),b(0,0,50,8,5,1,"moss"),
      rod(-9,0,52,9,0,52,1,"gold"),rod(0,0,52,0,0,59,1,"gold"),oval(0,0,60,2,2,2,"sun")
    ];
    for(const d of [-1,1]){
      const x=d*24,y=d*3-5;
      p.push(b(11*d,16,14,1,1,10,"gold"),b(x,y,11,9,12,7,d<0?"iv":"tan"),
        b(x,y+12,10,4,1,6,"wood"),b(x,y,18,11,14,1,"gold"),b(x,y,20,10,12,1,"moss"),
        b(x,y,23,8,9,2,"sea"),b(x,y,26,7,7,1,"wood"),b(x,y,28,10,11,1,"sun"),
        b(x,y,30,9,9,1,"moss"),b(x,y,33,6,6,2,"lime"),b(x,y,36,4,3,1,"moss"),
        rod(x-7,y,37,x+7,y,37,1,"gold"),rod(d*7,0,51,d*12,0,55,1,"gold"));
      for(const e of [-1,1]){
        p.push(rod(d*8,e*9,45,d*15,e*15,47,1,"gold"),
          rod(x+e*4,y+5,30,x+e*10,y+11,33,1,"gold"));
      }
    }
    p.push(b(-33,-9,11,1,8,4,"clay"),b(-34,-9,11,1,3,3,"deep"));
    return p;
  }

  function orkhonForecourt() {
    const colors = {
      packed: "#968665", paleStone: "#b4a47d", stone: "#837961", seam: "#625a4d", rubble: "#766951",
      dust: "#b59e70", earth: "#8b734e", dryGrass: "#96915a", grass: "#748849", sage: "#5f7745",
      moss: "#4b653f", hill: "#536340", shadow: "#3f5239", root: "#5d4b37", wallFoot: "#e6dbbd"
    };
    const walkableMaterials = new Set(Object.keys(colors));
    const {noise, hash} = createFieldTerrainGrid();
    const mod=(x,n)=>(x%n+n)%n;
    function sample(u,v){
      const d=Math.abs(v),n=noise(u/67,v/46),steppe=noise((u+v)/148,v/83),f=noise(u/20,v/13);
      // 白い仏塔を壁上の方形基壇から尖塔まで積み、南東の門口で二方向へ返す。
      const inset=Math.max(u-776,d-481),along=u>752?d+18:u;
      if(d>315&&Math.abs(inset)<24){
        const r=Math.hypot(inset,mod(along+52,104)-52);
        if(r<23)return {z:r<4?84:r<8?72:r<11?60:r<16?52:r<20?40:32,
          material:r<4?"earth":r<8?"stone":"wallFoot"};
        if(Math.abs(inset)<13)return {z:28,material:Math.abs(inset)<8?"paleStone":"stone"};
      }
      const traced=Math.abs(v-(32*Math.sin((u-150)/141)+n*16));
      if(u<460&&d<316){
        if(u<145&&d<165)return {z:0,material:mod(v,46)<4&&mod(u,89)<43?"stone":"paleStone"};
        if(Math.abs(u-349)<38||d<78)return {z:0,material:n>.61?"paleStone":"dust"};
        return {z:0,material:n+f*.3>.78?"dryGrass":"packed"};
      }
      if(traced<58||Math.abs(d-267)<35&&u<744)return {z:0,material:f>.7?"packed":"dust"};
      if(Math.abs(d-.63*(u-494))<20+9*n&&u>548)return {z:0,material:"earth"};
      const hue=steppe*.51+n*.37+f*.18;
      const hill=Math.min(1,Math.max(0,(d-505)/183));
      return {z:4*Math.round(hill*(steppe*9+n*4)),material:hue>.7?"sage":hue>.48?"grass":hue>.32?"dryGrass":"packed"};
    }
    const shades = [.78, .88, .95, 1, 1.07, 1.15, 1.23];
    return {
      base: "land", color: colors.dryGrass, floorColor: colors.dryGrass, colors, walkableMaterials, sample, features: [],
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
          sides[index] = palette[material] + 1;
        }
        
        const surface = {...renderer, drawStack(canvas, volume, angle, options) {
          return renderer.drawStack(canvas, volume, angle, {...options, surface: true});
        }};
        const baked = bakeFieldTerrain(surface, camera, grid, origin, heights, tops, highest, (_row, _column, index) => sides[index]);
        baked.materialAt = (u, v) => {
          const row = Math.round((u - 500) / cell) + half, column = half - Math.round(v / cell);
          return row >= 0 && row < width && column >= 0 && column < width ? names[tops[row * width + column]] : null;
        };
        return baked;
      },
    };
  }

  const terrain = orkhonForecourt(), fort = gurbanZuu();
  registerRegionalField({
    country: "asia", id: 43, key: "mongolia", place: "モンゴル", name: "エルデネ・ゾー僧院グルバン・ズーの南東前庭",
    site: "オルホン渓谷、カラコルム遺構に隣接するエルデネ・ゾー僧院のグルバン・ズー寺群",
    landmark: "中堂ゴル・ズーと両脇の重層堂、白い仏塔壁",
    description: "南東を向く中堂ゴル・ズーの扉から、草原に開く前庭へ進む。実景では広い寺域南西部にある三堂・仏塔・外周壁を一画面に縮め、白い仏塔が続く外壁を門口の両脇で折り返した。水面は入れていない。",
    sources: [
      ["UNESCO オルホン渓谷の文化的景観", "https://whc.unesco.org/en/list/1081"],
      ["UNESCO 推薦書のエルデネ・ゾー平面図", "https://whc.unesco.org/uploads/nominations/1081rev.pdf#page=124"],
      ["グルバン・ズー三寺院の配置・屋根の建築調査", "https://www.mdpi.com/2077-1444/15/7/843"],
      ["エルデネ・ゾーの白い仏塔壁と現存寺院", "https://rubinmuseum.org/projecthimalayanart/essays/erdeni-juu-monastery/"]
    ],
    terrain, fort, fortScale,
    build(art, {renderer, model, stamp, sceneryFrame}) {
      const ground = terrain.build(renderer, art.camera);
      const scene = createFieldScenery(ground, sceneryFrame, terrain.color, art.camera.pitch);
      model("gurban-zuu", fort);

      // 白い仏塔壁は二辺で形を変える。単純な同一スタンプの連続にはせず、基壇・胴・傘・頂飾をずらす。
      const b=box;
      model("west-prayer-hall",[b(0,0,2,31,19,2,"ash"),b(0,0,13,28,17,9,"clay"),
        b(0,17,13,22,1,6,"deep"),b(0,0,23,34,21,1,"gold"),b(0,0,26,30,16,2,"moss"),
        b(0,0,30,26,10,2,"sea"),b(0,0,34,23,4,2,"moss"),rod(-25,0,37,25,0,37,1,"sun"),
        ...[-21,-9,9,21].map(x=>b(x,18,13,1,1,9,"red"))]);
      model("east-prayer-hall",[
        b(0,1,2,33,19,2,"tan"),b(0,3,15,23,17,11,"iv"),
        b(0,2,27,28,21,1,"red"),taper(0,2,28,11,26,8,.73,"moss"),
        rod(-12,2,39,12,2,39,1,"gold"),b(-23,1,14,1,13,5,"clay"),
        b(0,-20,11,12,6,7,"clay"),b(0,-26,10,6,1,7,"deep"),
        b(0,-20,19,16,10,1,"wood"),b(0,-19,22,13,8,2,"lime"),
        b(0,-18,25,10,4,1,"moss"),b(0,-29,2,10,5,2,"ash")]);
      model("gurban-courtyard-stupas", [
        box(-11, 0, 3, 12, 10, 3, "slate", 2), oval(-11, 0, 9, 7, 6, 6, "iv"), taper(-11, 0, 14, 7, 6, 1.7, .82, "ash"), rod(-11, 0, 20, -11, 0, 23, .7, "gold"),
        box(14, 2, 3, 10, 9, 3, "clay", 2), box(14,2,8,7,6,2,"iv"),box(14,2,11,5,4,1,"ash"),
        rod(-1, -8, 4, -1, -8, 14, 1.25, "wood"), oval(-1, -8, 16, 3.2, 3.2, 2, "gold")
      ]);
      model("karakorum-foundations", [
        box(-19, 5, 3, 19, 13, 3, "clay", 2), box(15, -8, 4, 17, 12, 4, "slate", 2),
        oval(-29, -6, 8, 9, 7, 5, "tan"), oval(-4, 12, 7, 11, 8, 4, "tea"), oval(23, -12, 10, 10, 8, 6, "ash"),
        rod(-15, 4, 6, -32, 17, 11, 1.2, "moss"), rod(11, -8, 7, 27, -19, 14, 1.05, "tea"),
        oval(36, -17, 14, 6, 5, 4, "moss")
      ]);
      model("steppe-ovoo", [
        oval(0, 0, 4, 20, 16, 4, "clay"), oval(-7, 2, 9, 13, 11, 7, "slate"), oval(6, -4, 12, 12, 10, 8, "tea"),
        oval(0, 1, 18, 8, 7, 6, "tan"), taper(0, 1, 22, 8, 7, 1.2, .85, "slate"),
        rod(-2, 0, 19, -8, 8, 27, .7, "sky"), rod(1, 0, 20, 9, -7, 28, .7, "sky"), rod(0, 0, 22, 0, 0, 31, .8, "wood"),
        oval(0, 0, 30, 3, 3, 2, "sky")
      ]);
      model("steppe-south-scrub", [
        oval(-23, 4, 4, 13, 8, 4, "clay"), oval(4, -5, 5, 17, 10, 5, "tan"), oval(25, 4, 3, 11, 8, 3, "slate"),
        rod(-27, 5, 4, -30, 8, 14, .48, "moss"), rod(-21, 2, 4, -17, 7, 16, .52, "lime"),
        rod(-4, -6, 5, -8, -9, 18, .55, "moss"), rod(4, -4, 5, 7, -8, 19, .58, "lime"),
        rod(13, -2, 5, 18, 2, 15, .46, "moss"), rod(25, 5, 3, 30, 9, 14, .42, "lime"),
        oval(-10, 1, 6, 18, 11, 2.2, "moss"), oval(17, -2, 6, 15, 10, 2.1, "moss")
      ]);
      model("steppe-north-scrub", [
        b(-11,2,4,17,11,4,"tea",3),b(-16,0,10,9,7,2,"tan",1),
        oval(11,-1,5,15,11,5,"moss"),oval(19,-6,10,9,8,7,"lime"),
        rod(15,2,6,25,10,14,1.4,"tea"),oval(26,10,15,7,6,4,"moss")
      ]);
      model("steppe-east-rocks", [
        oval(-24, -5, 7, 13, 11, 7, "slate"), oval(0, 6, 10, 17, 14, 10, "tea"), oval(22, -3, 7, 12, 10, 7, "tan"),
        box(1, 4, 18, 8, 7, 3, "clay", 1), rod(-8, 0, 8, -17, 11, 16, 1, "moss"), rod(11, 1, 12, 27, -10, 17, .95, "wood"),
        oval(31, -12, 15, 5, 5, 4, "moss")
      ]);

      scene.place("west-prayer-hall",240,-313,1.96,heading+90);
      scene.place("east-prayer-hall",227,339,1.81,heading-90);
      scene.place("gurban-courtyard-stupas", 421, -271, 1.62, heading + 15);
      scene.place("karakorum-foundations", 444, 355, 1.56, heading - 20);
      scene.place("steppe-ovoo", 951, -377, 1.28, heading + 8);
      scene.place("steppe-south-scrub", 594, 358, 1.38, heading - 12);
      scene.place("steppe-north-scrub", 603, -320, 1.35, heading + 11);
      scene.place("steppe-east-rocks", 950, 374, 1.24, heading - 18);
      return {...scene, terrain: ground, name: this.name, description: this.description, hasMotion: false,
        drawEnemyFort(ctx, x, y, scale) {
          stamp(ctx, "gurban-zuu", x+Math.sin(heading*Math.PI/180)*32*scale, y-Math.cos(heading*Math.PI/180)*32*art.camera.pitch*scale, scale * fortScale);
        }
      };
    }
  });
})();
