"use strict";

(() => {
  const heading = battleArt.camera.heading,  fortScale = 1.8;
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

  function kyzKala() {
    const parts = [];
    // 敷居を挟んで裾が広がる日干し煉瓦の基壇。
    for (let i=0; i<6; i++) {
      const edge = 35-i*.64, front = -.5-i*.88;
      for (const sign of [-1,1]) {
        parts.push(box(sign*(edge+6)/2,(front-35)/2,1+i*2,(edge-6)/2,(front+35)/2,1,
          ["wood","tea","tan","tan","tan","clay"][i],1));
      }
    }
    // 中庭を囲む四壁。奥の壁を欠き、崩れた土塊を残す。
    parts.push(box(0,-31,15,30,3.8,15,"tea",1),
      box(-13,-29,33,10,4,4,"tan",1),box(8,-30,32,6,3,3,"clay"),
      box(12,-22,10,8,4,10,"wood"),box(-11,-18,9,5,9,9,"tea"));
    for (const sign of [-1,1]) {
      parts.push(box(sign*28,-19,22,2.5,12,12,"tea",1),
        box(sign*18,-10,22,12,3,12,"tea",1));
      for (const [i,top] of (sign<0?[32,40,38,42]:[37,40,36,33]).entries()) {
        const x=sign*(9+i*6);
        parts.push(box(x,-7,(top+11)/2,2.8,2.8,(top-11)/2,"clay",1.3),
          box(x,-5,(top+11)/2,1.6,1.2,(top-11)/2,"tan",.8));
      }
      for (const [i,top] of [37,39,34,36].entries()) {
        const y=-12-i*5.8;
        parts.push(box(sign*30,y,(top+11)/2,2.4,2.7,(top-11)/2,"clay",1.2),
          box(sign*31.5,y,(top+11)/2,1.2,1.5,(top-11)/2,"tan",.8));
      }
    }
    for (const [y,z] of [[-28,8],[-18,9],[-11,7],[-22,18],[-14,22]]) {
      parts.push(box(-32.65,y,z,.8,1,1.5,"deep"));
    }
    // 東面の開口。壁の内側に暗部を置き、通路を基壇の外へ延ばさない。
    parts.push(box(0,-10,22,7,3,10,"clay",1),
      box(0,-7,8,6,1.3,8,"deep"),oval(0,-7,16,6,1.3,7,"deep"),
      box(0,-8,27,6,2,1,"tan",.5));
    return parts;
  }
  function mervTerrain() {
    const colors = {
      dirt:"#c49a72", silt:"#d1aa82", salt:"#dfbf93", sand:"#d9b186", rut:"#bf9268",
      road:"#998574", verge:"#b29372", scrub:"#8d8551", sage:"#77794c", straw:"#aea05d",
      loam:"#a88b5d", gravel:"#ac805e", bed:"#745d48", bank:"#906946", field:"#93954d", crop:"#667040",
    };
    const walkableMaterials = new Set(["dirt","silt","salt","sand","rut","scrub","sage","straw","loam","gravel","verge","road"]);
    const {noise, hash} = createFieldTerrainGrid();
    function sample(u, v, cell = 3.5) {
      const fine = noise(u/23, v/19), patch = noise((u+414)/85, v/62), broad = noise(u/185, (v-84)/148);
      const grain = hash(Math.floor(u/cell), Math.floor(v/cell));
      const mottling = .34*fine + .33*patch + .25*broad + .08*grain;
      const canal = u + 206 - .19*v + 22*Math.sin(v/91) + 8*Math.sin(v/43);
      const rim = Math.abs(canal) + (fine-.5)*7;
      const road = Math.abs(v+349-.13*u+40*Math.sin(u/182)+(patch-.5)*7);
      const track = Math.abs(u-322-.13*v-32*Math.sin(v/104)-7*Math.sin(v/33));
      const curve = 46*Math.sin((u-76)/107) + 9*Math.sin((u-76)/38);
      const east = Math.abs(v-curve + (patch-.5)*21);
      const south = Math.abs(u-64-.55*v-46*Math.sin(v/80)-10*Math.cos(v/24));
      const fork = Math.abs(v-511+.24*u-31*Math.sin(u/85)-6*Math.cos(u/22));
      const trail = Math.min(track, v>0?south:Infinity, u>228?fork:Infinity, u>40?east*.61:Infinity) + (fine-.5)*6;
      const outer = smooth(193,325,Math.max(Math.abs(v),Math.abs(u-500)-320));
      const relief = (broad-.46)*34 + (patch-.5)*17 + (fine-.5)*6;
      let h = outer * relief * smooth(25,98,road) * (.32+.68*smooth(8,42,trail));
      let material = mottling>.65?"sage":mottling>.56?"scrub":mottling>.49?"straw":mottling>.42?"loam":
        mottling>.31?"dirt":grain>.8?"salt":"silt";
      const apron = Math.hypot((u-33)*.8,v)+patch*42;
      if (apron<143) material = apron>125?"gravel":fine>.58?"dirt":"silt";
      if (trail<17) material = trail>11?"dirt":grain>.82?"silt":"salt";
      if (east<32 && u>38 && Math.abs(east-20)<4) material = "rut";
      if (road<34) material = road>24?"verge":road>19 && grain>.63?"loam":"road";
      // 乾いた支水路と低い畦で、遺構南側に残る耕地区画を分ける。
      const ditch=v-425+.15*u+26*Math.sin(u/137);
      const furrow=u-.28*v+18*Math.cos(v/86);
      if(v>267 && furrow>42 && furrow<810 && trail>19){
        if(Math.abs(ditch)<22) {
          h=Math.abs(ditch)<12?-10.5:3.5;
          material=h<0?"bed":"bank";
        } else if(ditch>24 && ditch<285) {
          const margin=Math.min(Math.abs(furrow-287),Math.abs(furrow-615),Math.abs(ditch-139));
          const row=furrow<287?furrow/21:furrow>615?ditch/18:(furrow+.13*v)/14;
          h=margin<6?7:0;
          material=margin<6?"bank":furrow>287&&ditch>139?"loam":
            row-Math.floor(row)<.32?"crop":patch>.48?"field":"straw";
        }
      }
      if (canal< -48) {
        const stripe = v+.27*u, plot = Math.floor(stripe/88);
        const row = stripe-88*plot;
        h = row<9?4:0;
        material = row<9?"bank":plot%3===0?"loam":row%15<6?"crop":"field";
      }
      if (rim<48) {
        h = 9 - 33*(1-smooth(11,34,rim)) + 4*fine;
        material = rim<21?"bed":rim<34?"bank":"scrub";
      }
      return {z:cell*Math.round(h/cell),material};
    }
    const shades = [.78, .88, .95, 1, 1.07, 1.15, 1.23];
    return {
      base: "land", color: colors.dirt, floorColor: colors.dirt, colors, walkableMaterials, sample, features: [],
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
          const {z, material} = sample(u, v, cell);
          heights[index] = origin + Math.round(z / cell);
          highest = Math.max(highest, heights[index]);
          tops[index] = palette[material];
          tops[index] += 3;
          sides[index] = palette[material] + 1;
        }
        
        const surface = {...renderer, drawStack(canvas, volume, angle, options) {
          return renderer.drawStack(canvas, volume, angle, {...options, surface: true});
        }};
        const baked = bakeFieldTerrain(surface, camera, grid, origin, heights, tops, highest,
          (row, column, index) => sides[index]);
        baked.materialAt = (u, v) => {
          const row = Math.round((u - 500) / cell) + half, column = half - Math.round(v / cell);
          return row >= 0 && row < width && column >= 0 && column < width ? names[tops[row * width + column]] : null;
        };
        return baked;
      },
    };
  }

  function bush(leaf, tip) {
    return [
      oval(0,0,3,10,7,3,"wood"), oval(-6,1,5,6,6,5,leaf), oval(1,-3,7,7,6,7,leaf),
      oval(6,3,5,6,5,5,leaf), oval(-1,5,5,5,4,4,leaf), oval(-4,0,10,4,3,2,tip),
      oval(4,3,9,3,3,2,tip), rod(0,1,1,8,-4,11,1,tip),
    ];
  }

  const terrain = mervTerrain(), fort = kyzKala();
  registerRegionalField({
    country:"asia", id:18, key:"turkmenistan", place:"トルクメニスタン",
    name:"古代メルヴの大キズ・カラ",
    site:"ムルガブ川のオアシス、古代メルヴ考古公園の大キズ・カラ",
    landmark:"日干し煉瓦の邸宅を囲む縦ひだの壁、南面の小窓、東面のアーチ",
    description:"灰緑の低木の間を抜ける踏み跡が、平野に一棟だけ立つ大キズ・カラへ続く。西の水路と耕地を近くに寄せ、北の道から延びる小道を手前で分岐させた。入口には北面説もあり、東面の開口を出撃口としたのは演出上の選択。",
    sources:[
      ["UNESCO｜メルヴ考古公園の配置","https://whc.unesco.org/uploads/nominations/886.pdf#page=72"],
      ["Internet Archaeology｜南面と低木の間の踏み跡","https://intarch.ac.uk/journal/issue25/1/images/fig41.html"],
      ["Internet Archaeology｜平面・立面","https://intarch.ac.uk/journal/issue25/1/images/fig44.html"],
      ["Internet Archaeology｜東面の古写真","https://intarch.ac.uk/journal/issue25/1/images/fig45.html"],
      ["UCL｜発掘調査と入口の解釈","https://discovery.ucl.ac.uk/id/eprint/10064925/1/AI_2018_Kyz_Kala.pdf#page=8"],
      ["Esri World Imagery｜北の道路と分岐","https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/17/50717/88165"],
      ["Esri World Imagery｜西の水路と耕地","https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/17/50717/88164"],
    ],
    terrain, fort, fortScale,
    build(art, {renderer, model, stamp, sceneryFrame}) {
      const ground = terrain.build(renderer, art.camera);
      const scene = createFieldScenery(ground, sceneryFrame, terrain.color, art.camera.pitch);
      model("kyz-kala",fort);
      model("merv-sage",bush("moss","lime"));
      model("merv-thorn",bush("tea","gold"));
      model("merv-grass",[-7,-4,0,3,6].map((x,i)=>rod(x/2,0,0,x,i%2?3:-3,7+(i*4)%7,1.6,i%2?"tan":"gold")));
      let seed = 1803;
      const random = () => (seed = (Math.imul(seed,1664525)+1013904223) >>> 0)/4294967296;
      for (let a=-340; a<1390; a+=20) for (let b=-875; b<930; b+=20) {
        const u=a+random()*19, v=b+random()*19;
        if (u>20 && u<1000 && v>-210 && v<247) continue;
        const soil = ground.materialAt(u,v);
        const stand=Math.sin(u/73+v/55)+.7*Math.cos(v/49-u/102);
        const density = {sage:.73,scrub:.46,straw:.14,loam:.04}[soil];
        if (stand<.36 && soil!=="sage")continue;
        if (!density || random()>density) continue;
        const dry = soil==="straw" || soil==="loam";
        const type = dry && random()<.68?"grass":random() < (dry ? .6 : .12)?"thorn":"sage";
        scene.place("merv-"+type,u,v,.73+random()*.48,heading+Math.floor(random()*6)*60);
      }
      return {
        ...scene, terrain:ground, name:this.name, description:this.description,
        drawEnemyFort(ctx,x,y,scale) { stamp(ctx,"kyz-kala",x,y,scale*fortScale); },
      };
    },
  });
})();
