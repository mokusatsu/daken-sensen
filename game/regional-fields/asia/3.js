"use strict";

(() => {
  const heading = battleArt.camera.heading,  waterLevel = -32;
  const yaw = heading * Math.PI / 180, sine = Math.sin(yaw), cosine = Math.cos(yaw);
  const box = (x, y, z, rx, ry, rz, material, round = 0) =>
    `b ${x} ${y} ${z} ${rx} ${ry} ${rz} ${round} ${material}`;
  const oval = (x, y, z, rx, ry, rz, material) => `e ${x} ${y} ${z} ${rx} ${ry} ${rz} ${material}`;
  const rod = (x, y, z, ex, ey, ez, radius, material) =>
    `l ${x} ${y} ${z} ${ex} ${ey} ${ez} ${radius} ${material}`;
  const taper = (x, y, z, height, lower, upper, depth, material) =>
    `t ${x} ${y} ${z} ${height} ${lower} ${upper} ${depth} ${material}`;
  const clamp = (n, low, high) => Math.max(low, Math.min(high, n));
  const ease = (a, b, n) => {
    const t = clamp((n - a) / (b - a), 0, 1);
    return t * t * (3 - 2 * t);
  };

  // 南面入口の敷居を原点とする。基壇と庇も敷居の奥で終える。
  function church(smaller=false) {
    const parts=[], h=smaller?17:21, w=smaller?9:11, arm=smaller?19:23;
    const block=(x,X,y,Y,z,Z,color)=>parts.push(box((x+X)/2,(y+Y)/2,(z+Z)/2,
      (X-x)/2,(Y-y)/2,(Z-z)/2,color));
    for(const sign of [-1,1]){
      const wing=(a,b,...rest)=>block(...(sign>0?[a,b]:[-b,-a]),...rest);
      wing(0,arm+2,-29,-7,0,1,"slate");
      wing(5,w+3,-34,-1,0,1,"ash");
      wing(0,arm+1,-27,-9,2,3,"ash");
      wing(5,w+1,-33,-2,2,3,"slate");
      wing(0,w,-32,-7,4,h,"slate");
      wing(0,arm,-25,-11,4,h-2,"slate");
      wing(5,w,-7,-3,3,h,"slate");
      wing(4,5,-6,-2,1,12,"ash");
      wing(0,3,-7,-5,0,13,"ink");
      for(let z=12;z<=16;z++){
        const gap=Math.round(Math.sqrt(16-(z-12)**2));
        wing(gap,6,-6,-3,z,z,"slate");
        wing(gap,gap+1,-2,-2,z,z,"ash");
      }
      wing(0,w,-6,-3,17,h,"slate");
      wing(arm,arm,-19,-17,8,h-5,"deep");
      wing(arm-5,arm-3,-11,-11,9,h-6,"deep");
      wing(w-1,w,-3,-3,4,h-1,"ash");
      wing(arm-1,arm,-13,-11,4,h-3,"ash");
      wing(arm-1,arm,-25,-23,4,h-3,"ash");
    }
    // 交差する二つの切妻の棟を直交させる。
    for(let i=0;i<=8;i++){
      const r=Math.round((w+1)*(1-i/8)),d=8-i;
      block(-r,r,-33,-2,h+i,h+i,i===0?"deep":"slate");
      block(-arm-1,arm+1,-18-d,-18+d,h-2+i,h-2+i,i===0?"deep":"slate");
      if(i>0){
        block(-r,r,-3,-3,h+i,h+i,"ash");
        for(const x of [-arm,arm])block(x,x,-18-d,-18+d,h-2+i,h-2+i,"ash");
      }
    }
    const r=smaller?7:9,top=h+(smaller?19:17);
    for(let y=-r;y<=r;y++){
      const a=Math.min(r,Math.round(r*1.41)-Math.abs(y));
      block(-a,a,y-18,y-18,h+4,top,"ash");
      block(-a-1,a+1,y-18,y-18,top-1,top,"tan");
    }
    for(const s of [-1,1]){
      block(s*r,s*r,-19,-17,h+8,top-3,"deep");
      block(-1,1,-18+s*(r+1),-18+s*(r+1),h+8,top-3,"deep");
    }
    parts.push(taper(0,-18,top+1,13,r+2,1,1,"deep"),
      rod(0,-18,top+13,0,-18,top+21,.94,"ash"),
      rod(-4,-18,top+18,4,-18,top+18,1.13,"ash"));
    return parts;
  }

  function monasteryRuin() {
    const parts = [box(0, 0, 2.2, 22, 15, 2.2, "ash"), box(0, 0, 5.1, 19, 12, 1, "slate")];
    for (const [x, y, wide, deep, high] of [[-15, -8, 4, 8, 9], [14, 6, 5, 6, 7], [-4, 13, 10, 2, 5], [7, -13, 9, 2, 6]]) {
      parts.push(box(x, y, 5 + high / 2, wide, deep, high / 2, "slate"));
      parts.push(box(x, y, 5 + high, wide + .8, deep + .8, .75, "ash"));
    }
    return parts;
  }

  function retainingWall() {
    return [
      box(0, 0, 5, 23, 2.2, 5, "slate"), box(0, 0, 10.8, 24, 2.9, .9, "ash"),
      ...[-16, -8, 0, 8, 16].map(x => box(x, 0, 14, 2.2, 3, 2.2, "slate")),
    ];
  }


  function shorelineRock() {
    return [
      oval(-6, -2, 4, 10, 8, 4, "slate"), oval(7, 3, 5, 11, 9, 5, "ash"),
      oval(0, -4, 8, 8, 7, 4, "tea"), oval(3, 4, 10, 5, 5, 3, "slate"),
    ];
  }

  function lowShrub() {
    return [oval(-4, 0, 3.2, 7, 6, 3.5, "moss"), oval(4, -3, 3.8, 7, 5, 4, "lime"), oval(2, 5, 4.3, 5, 5, 3.5, "moss")];
  }

  function narrowPine() {
    return [
      rod(0, 0, 0, 0, 0, 21, 1.25, "wood"), oval(0, 0, 12, 6, 6, 10, "moss"),
      oval(0, 0, 20, 5, 5, 11, "moss"), oval(0, 0, 29, 3.2, 3.2, 8, "lime"),
    ];
  }

  function sevanTerrain() {
    const colors = {
      paving: "#c1b49d", pavingJoint: "#afa38d", court: "#cbbda4", courtJoint: "#b9aa91",
      grass: "#8f9869", dryGrass: "#9a9869", soil: "#a69b7d", brush: "#748451",
      rock: "#948f80", cliff: "#77776f", wall: "#827d71", step: "#bbb09b", shore: "#a79f8b",
      lake: "#4489a4", lakeLight: "#5397ae", shallows: "#78b7b5",
      ridge:"#758c95",peak:"#a5abad",haze:"#687e83",
    };
    const wet = new Set(["lake", "lakeLight", "shallows"]);
    const walkableMaterials = new Set(["paving", "pavingJoint", "court", "courtJoint", "grass", "dryGrass", "soil"]);
    const {noise, hash} = createFieldTerrainGrid();
    // 半島の先端で両岸を絞り、東の入り江と西の岩の突端をずらす。
    const rough = u => 19*(noise(u/29,4)-.5)+10*(noise(u/11,2)-.5);
    const shoreAt = u => 390+58*Math.cos((u-150)/92)+37*Math.sin(u/42)+rough(u)+118*ease(790,1190,u);
    const backAt = u => -374-49*Math.sin(u/87)-29*Math.sin(u/38)+rough(u+92)-185*ease(830,1230,u);
    const joints = (u, v, width, height) => {
      const row = Math.floor(v / height), offset = (row & 1) * width / 2;
      return v - row * height < 2.4 || u + offset - Math.floor((u + offset) / width) * width < 2.5;
    };
    const paving = (u, v, court = false) => joints(u, v, court ? 27 : 23, court ? 18 : 15) ? (court ? "courtJoint" : "pavingJoint") : (court ? "court" : "paving");
    function sample(u, v) {
      const shore=Math.min(shoreAt(u)-v,v-backAt(u),u+258-Math.abs(v)*.31+rough(v));
      const far=-v-681-58*Math.sin(u/180)-132*(noise(u/90,1)-.5)-rough(u);
      if (far>0 && v<backAt(u)) {
        const ridge=ease(0,180,far)*(44+69*noise(u/155,v/109)+11*noise(u/29,v/41));
        return {z:waterLevel+ridge,material:ridge>75?"peak":ridge>35?"ridge":"haze"};
      }
      if (shore<=0) {
        const light=noise((u*.78-v*.63)/89,(u*.63+v*.78)/12);
        return {z:waterLevel,material:shore>-23?"shallows":light>.76 ? "lakeLight" : "lake"};
      }
      const grain=noise(u/22,v/22),wide=noise(u/92,v/65);
      const grass=wide+grain*.33>.85?"grass":"dryGrass";
      // 石段の最上段は庭からの折れ道、最下段は湖を望む踊り場へ接続する。
      const stair=Math.abs(u-164);
      if (stair<=26 && v>=227 && v<=337) {
        const step=clamp(Math.floor((v-238)/12)+1,0,6);
        return {z:-4*step+(stair>21?4:0),material:stair>21?"wall":v<238||v>308?paving(u,v):"step"};
      }
      if (stair<73 && v>254 && v<380) {
        const z=-24*ease(243,312,v)*ease(73,26,stair);
        return {z,material:grain>.6?"rock":"grass"};
      }
      if (shore<17) return {z:-28,material:grain>.6?"rock":"shore"};
      if (shore<92) {
        const rise=ease(13,92,shore),z=-28*(1-rise)+(wide-.5)*13*Math.sin(Math.PI*rise);
        return {z,material:grain+.5*wide>.85?"rock":shore<47?"cliff":"brush"};
      }
      const rise=Math.max(-v-203,v-211,-u-118,u-973);
      if (rise>0 && (v<-205||u>967||v>265&&stair>40)) {
        const z=ease(0,92,rise)*ease(92,138,shore)*(wide*43+grain*10);
        return {z,material:z>23&&grain>.55?"rock":wide>.57?"brush":grass};
      }
      const garden=((u-26)/201)**2+((v-19)/154)**2;
      const road=Math.abs(v-54*Math.sin((u-90)/136)+.034*(u-70));
      const spur=Math.min(Math.abs(u-164-64*ease(158,35,v)),Math.abs(u-746+v*.45));
      if(garden<1 || road<42+23*wide || (v>0&&spur<23) || (v<0&&Math.abs(u-319+v*.65)<22))
        return {z:0,material:paving(u,v,garden<1)};
      if (garden<1.12 || road<50+23*wide || (v>0&&spur<30)) return {z:0,material:"soil"};
      return {z:0,material:wide+grain*.26>.97?"soil":grass};
    }
    const shades = [.78, .88, .95, 1, 1.07, 1.15, 1.23];
    return {
      base: "land", color: colors.paving, floorColor: colors.paving, colors, walkableMaterials, sample, shoreAt, backAt,
      isWater(u, v) { return wet.has(sample(u, v).material); },
      features: [],
      build(renderer, camera) {
        const grid = createFieldTerrainGrid(412, 3.5);
        const {cell, half, width, area} = grid, origin = 12;
        const palette = {}, values = {}, names = [];
        for (const [name, hex] of Object.entries(colors)) {
          const rgb = parseInt(hex.slice(1), 16), channels = [rgb >> 16, rgb >> 8 & 255, rgb & 255];
          values[name] = shades.map(shade => channels.reduce((out, channel) => (out << 8) | Math.min(255, Math.round(channel * shade)), 0));
          const first = palette[name] = grid.ramp(...values[name]);
          values[name].forEach((_, index) => { names[first + index] = name; });
        }
        const heights = new Uint8Array(area), tops = new Uint8Array(area), sides = new Uint8Array(area);
        let highest = origin;
        for (let row = 0; row < width; row++) for (let col = 0; col < width; col++) {
          const i = row * width + col, u = 500 + (row - half) * cell, v = (half - col) * cell;
          const {z, material} = sample(u, v);
          heights[i] = origin + Math.round(z / cell); highest = Math.max(highest, heights[i]); tops[i] = palette[material];
          tops[i] += 3;
          const far=material==="ridge"||material==="peak"||material==="haze";
          sides[i] = palette[far ? material : wet.has(material) ? "shore" : material === "step" || material === "paving" || material === "pavingJoint" ? "wall" : "cliff"] + 2;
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
          for (let i = 0; i < pixels.length; i++) {
            const value = pixels[i], rgb = ((value & 255) << 16) | (value & 0xff00) | ((value >>> 16) & 255);
            if (waterColors.has(rgb)) mask[i] = 1;
          }
          lastView = view;
          return mask;
        };
        return baked;
      },
    };
  }

  function waterMotion(ground, camera, terrain) {
    const frac = n => n - Math.floor(n);
    return (ctx, view, seconds) => {
      if (seconds === null) return;
      const mask = ground.waterMask(ctx, view), {width, height, scale, middle} = view;
      ctx.save();
      ctx.fillStyle = "#d5eee6";
      // 水平に伸びた短い波頭。岸にぶつかる箇所は描画済みの水面で切る。
      for (let i=0;i<430;i++) {
        const u=-280+1680*frac(i*.618);
        const v=(i%3 ? terrain.shoreAt(u) : terrain.backAt(u)) +
          (i%3 ? 1 : -1)*(9+490*frac(i*.371));
        const phase=seconds*(.23+.13*frac(i*.507))+i*1.817;
        const drift=frac(phase);
        const x=Math.round(width/2+(-(u-500)*sine-v*cosine+drift*15)*scale);
        const y=Math.round(middle+(((u-500)*cosine-v*sine)*camera.pitch-waterLevel+drift*2)*scale);
        if(y<0||y>=height) continue;
        const length=Math.round((5+frac(i*.871)*14)*scale);
        ctx.globalAlpha=.48*Math.sin(Math.PI*drift);
        for (let k=0;k<length;k++){
          const px=x+k,py=y+(k>length*.7?1:0);
          if(px>=0&&px<width&&py<height&&mask[py*width+px])ctx.fillRect(px,py,1,1);
        }
      }
      ctx.restore();
    };
  }

  const terrain = sevanTerrain(), fort = church(), fortScale = 1.82;
  registerRegionalField({
    country: "asia", id: 3, key: "armenia", place: "アルメニア",
    name: "セヴァン湖の修道院", site: "セヴァン半島・セヴァナヴァンク修道院",
    landmark: "セヴァナヴァンクのアラケロツ教会とアストヴァツァツィン教会",
    description: "セヴァン半島の丘に、玄武岩の壁と明るい凝灰岩の塔を持つ二つの教会が立つ。アラケロツ教会の南口から石の庭に出ると、北東にアストヴァツァツィン教会が見える。戦場では出撃口のあるアラケロツ教会を大きく描き、丘から湖岸までの距離を縮めて、中央の登りを広い石敷きの道に置き換えた。",
    sources: [
      ["セヴァン国立公園 SNCO｜セヴァナヴァンク（教会の配置・石材・入口）", "https://sevan-park.am/en/2019/05/17/sevanavank/"],
      ["Armenia Travel｜ゲガルクニク（セヴァナヴァンク修道院）", "https://armenia.travel/places-to-go/gegharkunik/"],
      ["Armenia Travel｜セヴァン湖（半島の階段と周囲の山）", "https://armenia.travel/places-to-go/top-natural-sites/"],
      ["Armenia Travel｜セヴァン半島と双教会", "https://armenia.travel/articles/what-to-do-in-lake-sevan/"],
      ["GuideMe Armenia｜修道院の石の十字碑", "https://guideme.am/en/places/sevanavank/"],
    ],
    terrain, fort, fortScale,
    build(art, {renderer, model, stamp, sceneryFrame}) {
      const ground = terrain.build(renderer, art.camera);
      const scene = createFieldScenery(ground, sceneryFrame, terrain.color, art.camera.pitch);
      model("arakelots", fort);
      model("astvatsatsin", church(true));
      model("monastery-ruin", monasteryRuin());
      model("retaining-wall", retainingWall());

      model("shoreline-rock", shorelineRock());
      model("low-shrub", lowShrub());
      model("narrow-pine", narrowPine());
      model("khachkar",[
        box(0,0,1,9,4,1.5,"slate"),box(0,0,12,6,2,11,"tea"),
        box(0,0,23,7,3,1,"tan"),box(0,2,13,4,.6,8,"wood"),
        box(0,3,13,1,.5,7,"tan"),box(0,3,16,3,.5,1,"tan")
      ]);
      const place = (name, u, v, size = 1, angle = heading, stretch = 1) => scene.place(name, u, v, size, angle, undefined, stretch);
      const along = heading + 90;

      place("astvatsatsin",34,-139,.96,heading);
      place("monastery-ruin",-82,31,1.29,heading);
      for (const [u,v,s] of [[-12,168,1.12],[14,168,.88],[33,169,1],[192,-214,.94],[213,-214,1.15]])
        place("khachkar",u,v,s,heading);
      function wall(points){
        for(let i=1;i<points.length;i++){
          const [u,v]=points[i-1],du=points[i][0]-u,dv=points[i][1]-v;
          const length=Math.hypot(du,dv),n=Math.ceil(length/44);
          for(let j=0;j<n;j++){
            const t=(j+.5)/n;
            place("retaining-wall",u+du*t,v+dv*t,.87,along+Math.atan2(dv,du)*180/Math.PI,(length/n+1)/40);
          }
        }
      }
      wall([[-132,-63],[-132,153],[-74,184],[29,184]]);
      wall([[29,184],[38,220],[94,248],[134,248]]);
      wall([[194,248],[264,248],[310,232]]);
      wall([[161,-253],[161,-229],[225,-231],[341,-239],[355,-255]]);
      let seed=706;
      const rand=()=> (seed=seed*16807%2147483647)/2147483647;
      function cluster(u,v,w,h,n,trees=false){
        for(let i=0;i<n;i++){
          const a=rand()*Math.PI*2,r=Math.sqrt(rand());
          const x=u+w*r*Math.cos(a),y=v+h*r*Math.sin(a);
          if (terrain.isWater(x,y)||terrain.shoreAt(x)-y<14||y-terrain.backAt(x)<14||
              Math.abs(x-164)<34&&y>210&&y<355) continue;
          const pine=trees && rand()<.42,rock=!pine&&rand()<.48;
          const scale=(pine?.74:rock?.41:.55)+rand()*(pine?.69:rock?.85:.84);
          place(pine?"narrow-pine":rock?"shoreline-rock":"low-shrub",x,y,
            pine&&y>0&&y<315 ? Math.min(scale,.83) : scale,rand()*360);
        }
      }
      for(const [u,v,w,h,n] of [[-102,205,75,41,22],[-105,-41,62,35,14],[-38,99,44,28,15],
        [52,310,63,55,19],[325,318,48,34,11],[462,-268,59,26,16],[704,-269,74,36,25],
        [907,-337,75,41,25],[1135,-209,88,103,38],[1058,93,49,64,16],[1208,221,114,88,35],
        [672,321,83,43,22],[954,343,82,54,25]]) cluster(u,v,w,h,n,true);
      for(let u=-150;u<1280;u+=24+rand()*63){
        for(const side of [-1,1]){
          const v=side>0?terrain.shoreAt(u):terrain.backAt(u);
          cluster(u,v-side*(23+rand()*37),24+rand()*28,18,4+Math.floor(rand()*10));
        }
      }
      const waves=waterMotion(ground,art.camera,terrain);
      return {
        ...scene,
        terrain: ground,
        name: this.name,
        description: this.description,
        hasMotion: true,
        paintMotion: waves,
        drawEnemyFort(ctx, x, y, scale) { stamp(ctx, "arakelots", x, y, scale * fortScale); },
      };
    },
  });
})();
