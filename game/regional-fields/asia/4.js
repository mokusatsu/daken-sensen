"use strict";

(() => {
  const heading = battleArt.camera.heading,  fortScale = 2.36;
  const yaw = heading * Math.PI / 180, sine = Math.sin(yaw), cosine = Math.cos(yaw);
  const box = (x, y, z, rx, ry, rz, material, round = 0) =>
    `b ${x} ${y} ${z} ${rx} ${ry} ${rz} ${round} ${material}`;
  const oval = (x, y, z, rx, ry, rz, material) => `e ${x} ${y} ${z} ${rx} ${ry} ${rz} ${material}`;
  const rod = (x, y, z, ex, ey, ez, radius, material) =>
    `l ${x} ${y} ${z} ${ex} ${ey} ${ez} ${radius} ${material}`;

  const clamp = (n, low, high) => Math.max(low, Math.min(high, n));
  const smooth = (a, b, n) => {
    const t = clamp((n - a) / (b - a), 0, 1);
    return t * t * (3 - 2 * t);
  };

  // 西側入口の敷居の直前を原点に置く。南面は +y、建物本体は原点の奥だけに収める。
  function khanPalace() {
    const parts = [];
    const block = (x0, x1, y0, y1, z0, z1, material) => parts.push(box(
      (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2,
      (x1 - x0) / 2, (y1 - y0) / 2, (z1 - z0) / 2, material
    ));
    // 正面は西室、入口、中央広間、入口、東室の順。奥の壁と色ガラスを別の断面にする。
    block(-16,32,-21,-7,0,21,"tan");
    for(const [left,right] of [[-16,-4],[4,12],[20,32]]){
      block(left,right,-7,-3,0,20,"tan");
      block(left,right,-7,-2,0,1,"ash");
      block(left,right,-7,-2,10,11,"iv");
    }
    const panes=["sea","sky","red","gold","lil"];
    for(const [a,b] of [[-14,-6],[4,12],[22,30]]){
      for (const z of [2,12]){
        block(a,b,-3,-2,z,z+7,"deep");
        for(let i=0;i<3;i++)for(let j=0;j<2;j++){
          const x=a+1+i*3;
          block(x,x+1,-1,-1,z+1+j*3,z+2+j*3,panes[(i+2*j+z)%5]);
        }
        block(a,b,-2,-1,z+7,z+7,"wood");
      }
    }
    for(const x of [-16,-4,12,20,31]){
      block(x,x+1,-2,-1,2,19,"iv");
      for(let z=3;z<=19;z+=4)block(x,x,-1,-1,z,z+1,"clay");
    }
    for(const x of [0,16]){
      block(x-3,x+3,-7,-2,0,10,"ink");
      block(x-3,x+3,-6,-2,10,20,"tan");
      block(x-2,x+2,-2,-1,12,18,"deep");
      for(const s of [-1,1]){
        const j=x+3*s;
        block(j,j,-5,-1,0,9,"wood");
        block(x+2*s,x+2*s,-4,-1,8,9,"gold");
        block(x+s,x+s,-4,-1,9,9,"red");
      }
      block(x-3,x+3,-3,0,11,11,"wood");
      block(x-3,x+3,0,0,14,14,"tea");
      for(let k=-3;k<=3;k+=2)block(x+k,x+k,0,0,12,13,"iv");
    }
    for(const x of [-16,32]){
      for(const z of [0,10,19])block(x,x,-21,-3,z,z+1,z===0?"ash":"iv");
      for(const y of [-18,-12,-6]){
        block(x,x,y,y,2,18,"tea");
        for(const z of [5,15])block(x,x,y-1,y+1,z,z+1,"clay");
      }
    }
    block(-17,33,-22,-1,20,20,"wood");
    block(-18,34,-23,0,21,21,"gold");
    for(let i=0;i<7;i++){
      const d=Math.round(i*1.6);
      block(-18+d,34-d,-23+d,-d,22+i,22+i,i===0?"deep":"slate");
    }
    block(-7,23,-12,-11,29,29,"ash");
    return parts;
  }
  function planeTree() {
    return [
      rod(0, 0, 0, 0, 0, 18, 1.65, "wood"),
      rod(0, 0, 11, -8, 2, 25, 1.05, "wood"), rod(0, 0, 12, 8, -3, 24, 1.08, "wood"),
      rod(-5, 1, 17, -14, -3, 27, .72, "wood"), rod(5, -1, 18, 14, 2, 29, .76, "wood"),
      oval(-9, 1, 25, 11, 9, 8, "moss"), oval(7, -2, 26, 12, 9, 8, "moss"),
      oval(-2, -5, 32, 12, 9, 7, "lime"), oval(8, 4, 34, 9, 8, 6, "lime"),
    ];
  }

  function cypress() {
    return [
      rod(0, 0, 0, 0, 0, 15, 1.25, "wood"),
      oval(0, 0, 12, 6.2, 6.2, 10, "moss"), oval(0, 0, 21, 5.1, 5.1, 11, "moss"),
      oval(0, 0, 30, 3.1, 3.1, 8, "lime"),
    ];
  }

  function fruitTree() {
    return [
      rod(0, 0, 0, 0, 0, 11, 1.15, "wood"), rod(0, 0, 8, -6, 2, 15, .72, "wood"),
      rod(0, 0, 8, 6, -2, 15, .72, "wood"), oval(-4, 1, 16, 8, 7, 6, "moss"),
      oval(5, -2, 17, 8, 7, 6, "lime"), oval(0, 2, 22, 7, 6, 5, "moss"),
    ];
  }

  function shrub() {
    return [
      oval(-6, 1, 3.5, 8, 6, 3.8, "moss"), oval(3, -4, 4, 9, 6, 4.4, "lime"),
      oval(6, 4, 4.5, 6, 5, 3.8, "moss"),
    ];
  }

  function flowerBed() {
    const parts = [box(0, 0, 1, 12, 6, 1, "ash"), box(0, 0, 2.1, 11, 5, .45, "moss")];
    for (let x = -8; x <= 8; x += 4) for (const y of [-2.5, 0, 2.5]) {
      parts.push(rod(x, y, 2, x, y, 5, .28, "moss"));
      parts.push(oval(x, y, 5.4, 1.25, 1.25, 1.55, (x + y) % 3 ? "pink" : "gold"));
    }
    return parts;
  }

  function terraceWall() {
    return [
      box(0, 0, 5, 20, 2.2, 5, "ash"), box(0, 0, 10.6, 21, 2.7, 1, "iv"),
      ...[-14, -7, 0, 7, 14].map(x => box(x, 0, 13.1, 2.05, 2.7, 2.1, "tan")),
    ];
  }

  // 池の石縁、花壇、踊り場は上段庭園の軸に合わせる。
  const pondU=270, pondV=290, pondW=65, pondD=46;
  function shekiTerrain() {
    const colors = {
      cobble:"#c4b08d",paving:"#b89472",court:"#d9c59d",joint:"#bfa781",
      grass:"#889355",lawn:"#a6ac70",brush:"#667945",soil:"#948059",
      stone:"#d5c6a7",wall:"#8e7057",pool:"#478c90",poolLight:"#569ca2",
      ridge:"#778657",haze:"#596d49",trim:"#a37659",path:"#b59570",
    };
    const wet=new Set(["pool","poolLight"]);
    const walkableMaterials=new Set(["cobble","paving","court","joint","grass","lawn","soil","stone","trim","path"]);
    const poolDistance=(u,v)=>Math.max(Math.abs(u-pondU)-pondW,Math.abs(Math.abs(v)-pondV)-pondD);
    const {noise,hash}=createFieldTerrainGrid();
    function paving(u,v,material="cobble"){
      const row=Math.floor(v/20);
      return Math.abs((u+(row&1)*14)%28)<3 && Math.abs(v%20)<6?"joint":material;
    }
    function sample(u,v){
      const a=Math.abs(v),p=poolDistance(u,v);
      if(p<=0) return {z:-8,material:noise(u/22,v/14)>.72?"poolLight":"pool"};
      if(p<=9) return {z:4,material:"stone"};
      if(p<=15) return {z:0,material:"trim"};
      const broad=noise(u/139,v/129),grain=noise(u/32,v/25);
      const edge=Math.max(-138-u,u-1108,a-487);
      if(edge>0){
        const d=smooth(0,137,edge);
        const z=d*(-23+smooth(0,108,Math.max(-138-u,a-487))*(42+39*broad+grain*16))-24*smooth(450,490,u)*smooth(234,240,a);
        const turn=Math.abs(v-170-.44*(u-1108)+90*smooth(1180,1330,u));
        if(u>1108&&turn<34) return {z,material:turn>27?"soil":"path"};
        return {z,material:broad>.64?"haze":grain>.56?"ridge":"brush"};
      }
      // 石段を左右に設け、中央では段差を徐々に解消する。
      const lift=smooth(234,240,a);
      const landing=Math.hypot(u-548,a-307);
      const stair=Math.abs(a-307);
      const drop=stair<39?4*clamp(Math.floor((u-460)/12)+1,0,6):24*smooth(465,478,u);
      const z=-lift*drop;
      if (u>463&&u<953&&a>=226&&a<=246) return {z,material:a<234?"stone":"wall"};
      if(stair<39&&u>=440&&u<=540)
        return {z:z+(stair>32?4:0),material:stair>32?"wall":u>=460&&u<532&&(u-460)%12<4?"paving":"stone"};
      if(landing<58) return {z,material:landing>49?"trim":paving(u,v,"court")};
      if(u>962){
        const path=Math.abs(v-170*smooth(967,1108,u));
        if(path<47)return {z,material:path>39?"trim":paving(u,v)};
      }
      const axis=Math.min(a-46,Math.abs(u-126)-39,Math.abs(u-400)-24,
        Math.abs(u-681)-24,Math.abs(u-900)-28);
      const terrace=Math.abs(a-307);
      if(u<5 || a>433) return {z,material:grain+.35*broad>.85?"brush":"grass"};
      if(u<184&&a<158) return {z,material:paving(u,v,"court")};
      if((u<950&&axis<7)||terrace<25||p<38||Math.abs(a-397)<19){
        const border=(u<950&&axis>0&&terrace>20&&p>32&&Math.abs(a-397)>12);
        return {z,material:border?"trim":paving(u,v,axis<0?"court":"cobble")};
      }
      // 下段は中央の園路を囲んで四隅を落とした芝生と細い土の縁を置く。
      if(u>425&&u<873&&a<242){
        const x=Math.abs(u-(u<681?550:790));
        const d=Math.max(x-(u<681?103:66),Math.abs(a-143)-73,x+Math.abs(a-143)-(u<681?145:111));
        if(d<0)return {z,material:d>-7?"soil":grain>.6?"grass":"lawn"};
        return {z,material:paving(u,v)};
      }
      return {z,material:grain+broad*.25>.64?"grass":"lawn"};
    }
    const shades = [.78, .88, .95, 1, 1.07, 1.15, 1.23];
    return {
      base: "land", color: colors.cobble, floorColor: colors.cobble, colors, walkableMaterials,
      features: [], sample,
      isWater(u,v) { return poolDistance(u,v)<=0; },
      build(renderer, camera) {
        const grid = createFieldTerrainGrid(412, 3.5);
        const {cell, half, width, area} = grid, origin = 13;
        const palette = {}, values = {}, names = [];
        for (const [name, hex] of Object.entries(colors)) {
          const rgb = Number.parseInt(hex.slice(1), 16), channels = [rgb >> 16, rgb >> 8 & 255, rgb & 255];
          values[name] = shades.map(shade => channels.reduce((out, channel) => (out << 8) | Math.min(255, Math.round(channel * shade)), 0));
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
          const side = wet.has(material) ? "stone" : material === "cobble" || material === "paving" || material === "joint" || material === "court" ? "wall" : material;
          sides[index] = palette[side] + 2;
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

  function poolRipples(ground, camera) {
    const frac = n => n - Math.floor(n);
    return (ctx, view, seconds) => {
      if (seconds === null) return;
      const mask = ground.waterMask(ctx, view), {width, height, scale, middle} = view;
      ctx.save();
      ctx.fillStyle = "#d7ece5";
      for (let i = 0; i < 74; i++) {
        const u=pondU+pondW*(frac(i*.618+seconds*.015)*2-1);
        const v=(i%2?1:-1)*(pondV+pondD*(frac(i*.371+seconds*.009)*2-1));
        const phase = seconds * (.28 + .08 * frac(i * .517)) + i * 1.813;
        const drift = frac(phase);
        const x = Math.round(width / 2 + (-(u - 500) * sine - v * cosine) * scale);
        const y = Math.round(middle + ((u - 500) * cosine - v * sine) * camera.pitch * scale+8*scale);
        const length = Math.max(2, Math.round((3 + 6 * frac(i * .847)) * scale));
        ctx.globalAlpha = .38 * Math.sin(Math.PI * drift);
        for (let pixel = 0; pixel < length; pixel++) {
          const px = x + pixel, py = y + (pixel > length * .65 ? 1 : 0);
          if (px >= 0 && px < width && py >= 0 && py < height && mask[py * width + px]) ctx.fillRect(px, py, 1, 1);
        }
      }
      ctx.restore();
    };
  }

  const terrain = shekiTerrain(), fort = khanPalace();
  registerRegionalField({
    country: "asia", id: 4, key: "azerbaijan", place: "アゼルバイジャン",
    name: "シェキ・ハーン宮殿の庭園テラス",
    site: "シェキ、ユハリ・バシュ歴史建築保護区のシェキ城壁とハーン宮殿",
    landmark: "シェキ・ハーン宮殿の南正面、シェベケとムカルナス状の入口",
    description: "シェキ城壁内の夏の離宮は、色ガラスを組んだシェベケの南正面を庭園へ向ける。二つの池と双子のプラタナスがある上段庭園から、石段と石積みを経て下段の庭へ続く。戦場では石段の脇にある段差を広い石畳テラスへ縮め、宮殿の西側入口から兵が南へ出る。",
    sources: [
      ["シェキ文化遺産データベース｜ハーン宮殿（城壁、庭園、池、プラタナス、南正面）", "https://sheki.heritage.org.az/heritage/1"],
      ["UNESCO推薦書｜シェキ・ハーン宮殿の平面・正面と市街地形", "https://whc.unesco.org/document/171552#page=40"],
      ["アゼルバイジャン観光局｜シェキ歴史地区・城壁と宮殿の市街地図", "https://azerbaijan.travel/storage/pages/235/c8dc0600-a0ee-472c-a42c-3e2654e0fb87.pdf#page=2"],
      ["ナヒチェヴァン国立大学紀要｜宮殿庭園の二テラス、石段、城門平面", "https://jurnal.ndu.edu.az/uploads/archives/1791869260_arch_1%20%2866%29%20Humanitar%20elml%C9%99r%20-%202015.pdf#page=138"],
    ],
    terrain, fort, fortScale,
    build(art, {renderer, model, stamp, sceneryFrame}) {
      const ground = terrain.build(renderer, art.camera);
      const scene = createFieldScenery(ground, sceneryFrame, terrain.color, art.camera.pitch);
      model("khan-palace", fort);
      model("plane-tree", planeTree());
      model("cypress", cypress());
      model("fruit-tree", fruitTree());
      model("shrub", shrub());
      model("flower-bed", flowerBed(), heading, true);
      model("terrace-wall", terraceWall());

      const place = (name, u, v, size = 1, angle = heading, stretch = 1) =>
        scene.place(name, u, v, size, angle, undefined, stretch);
      const along = heading + 90;
      let seed = 404;
      const random = () => (seed = Math.imul(seed, 1664525) + 1013904223 >>> 0) / 4294967296;

      place("plane-tree",130,340,1.82,along+14);
      place("plane-tree",174,-223,1.37,heading-19);
      function wall(points) {
        for (let i = 1; i < points.length; i++) {
          const [u, v] = points[i - 1], du = points[i][0] - u, dv = points[i][1] - v;
          const length = Math.hypot(du, dv), count = Math.ceil(length / 42);
          const angle = along + Math.atan2(dv, du) * 180 / Math.PI;
          for (let n = 0; n < count; n++) {
            const t = (n + .5) / count;
            place("terrace-wall", u + du * t, v + dv * t, 1, angle, (length / count + 1) / 40);
          }
        }
      }
      // 宮殿の囲いと城壁。外へ折れる道の両脇は開けておく。
      wall([[1106,111],[1106,-315],[1034,-447],[957,-477],[-130,-477],[-130,474],
        [1050,474],[1106,382],[1106,225]]);
      wall([[-59,-202],[-59,202],[44,202]]);
      for(const sign of [-1,1]){
        wall([[351,sign*226],[457,sign*226],[457,sign*266]]);
        wall([[457,sign*350],[457,sign*474]]);
        wall([[457,sign*230],[931,sign*230]]);
        for(const u of [220,261,302,343,574,615,736,777,818,858]){
          place("flower-bed",u,sign*210,1.15,along,1.32);
          place("shrub",u,sign*(u>500?270:226),1.15,along,1.35);
        }
        for(const u of [57,93,125,174,217,264,317,376,435,521,562,613,664,728,781,847,905,956,1018]){
          place(u%3?"fruit-tree":"cypress",u,sign*(435+random()*15),.96+random()*.48,heading+u);
          place("shrub",u+10,sign*422,.85+random()*.54,along);
        }
        for(const u of [651,708,875,931]){
          for(const v of [255,351])place("cypress",u,sign*v,1.04,along);
        }
        for(const u of [637,740,849])for(const v of [268,348]){
          place("flower-bed",u,sign*v,1.24,along,1.84);
        }
      }
      function grove(u,v,w,h,count){
        for(let i=0;i<count;i++){
          const a=random()*Math.PI*2,r=Math.sqrt(random());
          const x=u+Math.cos(a)*w*r,y=v+Math.sin(a)*h*r;
          const species=random();
          place(species<.22?"cypress":species<.73?"fruit-tree":"shrub",x,y,
            .82+random()*.88,heading+random()*360);
        }
      }
      for (const patch of [
        [-180,95,104,285,76],[-9,-181,65,73,23],[-17,121,61,49,17],[-11,309,48,65,31],
        [378,-398,50,25,11],[357,391,40,18,10],[53,402,87,21,12],
        [578,-558,286,69,66],[965,-592,249,92,80],[1236,-368,106,287,84],
        [1250,3,103,78,31],[1270,432,117,99,39],[1002,-326,52,83,19],
        [1004,320,52,54,16],[1080,11,23,60,11],
        [30,621,221,104,68],[346,597,144,81,62],[565,756,288,124,92],
        [868,578,269,72,76],[553,394,57,17,9],[802,392,67,16,11]
      ])grove(...patch);
      const ripple = poolRipples(ground, art.camera);
      return {
        ...scene,
        terrain: ground,
        name: this.name,
        description: this.description,
        hasMotion: true,
        paintMotion: ripple,
        drawEnemyFort(ctx, x, y, scale) { stamp(ctx, "khan-palace", x, y, scale * fortScale); },
      };
    },
  });
})();
