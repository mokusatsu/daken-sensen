"use strict";

(() => {
  const {box, oval, rod, taper} = fieldShapes;
  const {noise, hash, clamp} = createFieldTerrainGrid();
  const heading = battleArt.camera.heading, fortScale = 2.08;
  const colors = {
    grass: "#a0b958", short: "#b1c360", tuft: "#8baa4e", clover: "#98b654", straw: "#c7c576",
    flower: "#edd05a", hedge: "#507b48", maté: "#679048", shade: "#698648", soil: "#ab5d40",
    ochre: "#ca7952", rut: "#9d523b", grit: "#d59363", grassJoint: "#778946", joint: "#935740",
    rose: "#c9795d", flag: "#da9270", old: "#b06850", ashlar: "#a75c4d", dark: "#72493f",
    worn: "#d3a278", slab: "#c28c6b", moss: "#8e8a53", plank: "#a77450", wood: "#795340"
  };
  const bend = u => 393 + 34*Math.sin((u+32)/159) - .059*(u-220);
  const fieldEdge = u => 574 - .13*u + 26*Math.cos((u+44)/141);
  const mod = (n, step) => n - step*Math.floor(n/step);

  // 赤い敷石を、芝の目地を残して広場の両端まで通す。門前の小広場で二列が一つになる。
  function paving(u,v,wide) {
    const row = Math.floor(v/17.5);
    const run = u + (row & 1)*14;
    const block = hash(Math.floor(run/28),row);
    if (mod(run,28)<3.5 || mod(v,17.5)<3.5) return wide ? "joint" : "grassJoint";
    return block>.73 ? "flag" : block>.36 ? "rose" : "old";
  }

  function sample(u,v) {
    const large = noise((u+36)/98,v/76), patch = noise(u/32,(v + u*.07)/23);
    const fleck = hash(Math.round(u/3.5),Math.round(v/3.5));
    const grass = .47*large + .36*patch + .17*fleck;
    const a = Math.abs(v), slope = v - bend(u), edge = v - fieldEdge(u);
    let z = 0, material = grass>.68 ? "short" : grass<.31 ? "tuft" : grass>.51 ? "grass" : "clover";

    // 平らな丘頂から園外の耕地へ。作業道は等高線を横切らず、緩い尾根を回る。
    const fall = Math.max(slope-45, -v-558, -u-179, u-1260);
    if (fall>0) {
      z = -clamp(fall*.155 + 13*(large-.5)*Math.min(fall/130,1),0,59);
      material = grass<.28 ? "shade" : grass<.46 ? "tuft" : grass>.67 ? "straw" : "short";
    }
    if (edge>0 && u<1095) {
      const furrow = mod(u*.61 + v + 22*Math.cos(u/160),58);
      material = furrow<7 ? "rut" : furrow<21 ? "soil" : furrow<27 ? "ochre" :
        furrow<33 || patch<.19 ? "shade" : grass>.49 ? "maté" : "hedge";
      if (Math.abs(u-516+(v-500)*.37)<19 || edge<14) material = fleck>.67 ? "ochre" : "soil";
    }
    const road = Math.abs(slope + (patch-.5)*9);
    if (road<34) {
      material = road>28 ? (fleck>.52 ? "soil" : "straw") :
        road>17 ? "ochre" : road>9 ? "rut" : grass>.58 ? "straw" : "grit";
    }
    if (v < -553 && v > -596 && u>200) material = patch>.63 ? "ochre" : "soil";
    if (u>1214+(v+50)*.18 && u<1288+(v+50)*.18) {
      material = fleck>.92 ? "grit" : patch>.45 ? "ochre" : "soil";
    }
    if (u< -88 && v<176 && v> -310) {
      const bed = mod(v+Math.sin(u/96)*7,43);
      material = bed<10 ? "soil" : bed<14 ? "ochre" : grass>.47 ? "maté" : "shade";
    }

    // 敷地を巡る土の踏み跡と、教会の脇から丘の南へ抜ける細道。
    const lawnEdge = Math.min(Math.abs(v+232),Math.abs(v-240));
    const circuit = Math.min(
      u>144 && u<993 ? lawnEdge : Infinity,
      v> -332 && v<257 ? Math.abs(u-144) : Infinity,
      v> -257 && v<345 ? Math.abs(u-981) : Infinity);
    if (circuit<15+5*patch) material = circuit>12 ? "straw" : fleck>.87 ? "grit" : "ochre";
    if ((Math.abs(v-75)<13 && u> -147 && u<145) ||
        (Math.abs(u-144)<13 && v>235 && v<bend(u)) ||
        (Math.abs(u-526)<12 && v<-32 && v> -525)) material = grass>.52 ? "grit" : "slab";

    // 学校・工房の石床と排水溝。西の二棟は芝に埋もれた住居の床跡。
    if (u> -45 && u<49 && v< -50 && v> -284 ||
        u> -30 && u<237 && v< -208 && v> -278 ||
        u>184 && u<307 && v< -261 && v> -366) {
      const joint = mod(u+12,17.5)<3.5 || mod(v,17.5)<3.5;
      material = Math.abs(u-42)<3 || Math.abs(v+212)<3 ? "dark" :
        joint ? "joint" : patch>.66 ? "worn" : "slab";
    }
    if (u> -31 && u<33 && v>105 && v<317) {
      material = patch>.58 ? "short" : grass>.27 ? "clover" : "moss";
    }
    if ((u>324 && u<870 && Math.abs(v+342)<49 ||
         u>398 && u<805 && Math.abs(v+487)<47) && Math.abs(u-526)>16) {
      material = grass<.37 ? "moss" : patch>.76 ? "slab" : grass>.6 ? "straw" : "tuft";
    }
    if (v< -270 && u>276 && u<938 && Math.abs(v+405)<13) {
      material = fleck>.93 ? "worn" : grass>.53 ? "ochre" : "soil";
    }

    if (u>1020 && u<1238 && v> -85 && v<207) {
      const brick = (Math.floor(u/14)&1)*14;
      material = mod(u,14)<3.5 || mod(v+brick,28)<3.5 ? "joint" : patch>.6 ? "old" : "rose";
    }
    if (u>=113 && u<=1102 && a<42 && a>10) material = paving(u-115.5,a-10.5,false);
    if (u>=66 && u<146 && a<54 || u>=974 && u<1105 && a<43) material = paving(u,v,true);
    if (u>=70 && u<=117 && a<12) material = mod(u-3,14)<3.5 ? "joint" : "worn";
    if (u<70 && u> -44 && a<12) material = mod(u,10.5)<3.5 ? "wood" : "plank";
    if (u>= -58 && u<54 && a>=12 && a<47 && (a>41 || u< -44))
      material = patch>.43 ? "ashlar" : "dark";
    if (a>267 && u>161 && u<866 && road>36 && grass>.62 && fleck>.935 && edge<0)
      material = "flower";
    return {z,material};
  }
  const terrain = {
    base:"land", color:colors.grass, floorColor:colors.grass, colors, sample, features:[],
    walkableMaterials:new Set(["grass","short","clover","tuft","straw","grit","ochre","slab","grassJoint",
      "joint","rose","flag","old","worn","plank","wood"]),
    build(renderer,camera) {
      return bakeRegionalSurface(renderer,camera,this,349,19,[.72,.84,.94,1,1.08,1.16,1.25]);
    }
  };

  // 正面の三葉飾りの奥には厚い石のアーチがある。正面左が墓地、右が鐘塔。
  const entranceX = -6, entranceY = 33;
  const church = [
    box(-6,-29,11,27,2,11,"redTile"),
    box(-6,-26,10,18,1,9,"wood"),
    oval(-6,-25,13,11,1.2,7,"tea"),
    box(-6,-25,7,11,1,6,"tea"),
    box(-6,-23,2,9,2,2,"clay"),
    box(-6,-22,5,6,1.6,1,"tan"),
    box(-6,-29,22,26,2.4,1,"clay"),
    box(-6,-27,20,26,1.5,.6,"tan"),
    box(-22,-29,24,6,2,1.6,"wood"),
    box(12,-29,23,5,2,1,"tea")
  ];
  for (const x of [-13,-6,1]) church.push(oval(x,-25,15,1.1,1.5,1.1,"umber"));

  // 二列の十字形の柱脚と、祭壇寄りに残る説教壇。
  for (const [x,heights] of [[-15,[8,13,5,9,7,4,8]],[3,[11,9,7,12,5,7,4]]]) {
    for (let i=0;i<heights.length;i++) {
      const y = -18+i*6.65, h = heights[i];
      church.push(box(x,y,1,2.7,2.7,1,"wood"), box(x,y,2.5,2.3,2.3,.65,"tan"),
        box(x,y,h/2+1,1,1.9,h/2-1,"tea"), box(x,y,h/2+1,1.9,1,h/2-1,"clay"),
        box(x,y,h,1.5,1.5,.55,i===4 ? "wood" : "tan"));
      if (i===1) {
        const lip = x<0 ? x+1.8 : x-1.8;
        church.push(taper(lip,y,5,4,1.4,3.3,.85,"wood"),oval(lip,y,9,3.5,3,1,"clay"));
      }
    }
  }

  // 身廊の側壁。長方形の窓と開いた三つの戸の上に、アーチの起点が残る。
  for (const sign of [-1,1]) {
    const x = entranceX+25*sign;
    church.push(box(x,-1,12,1.8,28,12,"redTile"),box(x,-1,1,2.6,29,1,"wood"),
      box(x,-1,15,2,29,.7,"tea"),box(x,-1,23,2.2,28,1,"clay"));
    for (const [y,z,r,m] of [[-25,7,2,"wood"],[-19,19,4,"tea"],[-8,3,3,"clay"],
      [9,17,3.9,"wood"],[16,5,2,"tea"],[22,20,4,"clay"],[23,9,3,"wood"]]) {
      church.push(box(x+sign*1.25,y,z,.6,r,1,m));
    }
    for (const y of [-25,-15,-4,7,18,26]) {
      church.push(box(x+sign,y,11,1.8,1.3,11,"tea"),box(x+sign,y,2,2,2,2,"wood"),
        box(x+sign,y,16,2,2,.8,"tan"),box(x+sign,y,22,2,2.2,1,"clay"),
        box(x-sign*2,y,10,1.2,1,10,"clay"),box(x-sign*2,y,19,1.8,1.8,1.4,"tan"));
    }
    for (const y of [-20,-9,2,13,22]) {
      const door = y===-20 || y===2 || y===22;
      church.push(box(x,y,door ? 4 : 8,2,3.5,door ? 6 : 4.5,"wood"),
        box(x,y,door ? 4 : 8,4,2.55,door ? 6 : 3,"void"),
        oval(x,y,10,7,2.9,3.6,"void"),oval(x,y,19,4.8,2.9,3,"void"));
      if (!door) church.push(box(x,y,4,2.1,3.3,.8,"tan"));
    }
    church.push(box(x,-10,25,1.9,9,1,"tea"),box(x,13,24,1.4,5,1.1,"wood"));
  }

  // 門間の壁龕は彫り込んだ貝形。扉の裏側から見える奥の曲線と外の三葉形を彫り分ける。
  church.push(box(-6,28,10,27,1.9,10,"redTile"),
    box(-6,28,1,27,2.4,1,"wood"),box(-6,29,3,27,1.5,.65,"clay"),
    box(-6,29,18,27,1.7,.65,"tea"),box(-6,28,20,27,2.2,.7,"tan"),
    box(-28,28,21,5,1.3,1.1,"clay"),box(-4,28,21,7,1.4,1,"wood"));
  for (const x of [-30,-19,-13,1,7,18]) {
    church.push(box(x,30,10,1,1.25,10,"clay"),box(x,30,2,1.5,2,2,"tea"),
      box(x,30,16,1.7,1.8,.7,"tan"),box(x,30,19,1.9,2,1,"clay"));
  }
  for (const x of [-16,4]) {
    church.push(box(x,30,9,1.8,1,3.2,"umber"),oval(x,30,12,2.2,1,2.3,"tea"),
      oval(x,30.6,11,1.7,.9,2,"wood"),box(x,31,5,2.4,1,.8,"tan"),
      box(x,31,14,1.4,1,.6,"clay"),oval(x,31,15,1,1,1,"tan"));
  }
  // 三葉形の輪郭を一段ずつ切り出し、丸い張り出しとくびれを別々に残す。
  for (const [x,r,spring,crown] of [
    [-24,3,8,[5,5,4,2,1,2,2,1]],
    [-6,5,10,[7,7,6,4,2,3,3,2,1]],
    [12,3,8,[5,5,4,2,1,2,2,1]]
  ]) {
    church.push(box(x,27,spring/2,r+2,1.5,spring/2+.8,"void"),
      oval(x,27,spring,r+2,3,r+2,"void"),box(x,23,0,r+1,6,.6,"umber"));
    for (const s of [-1,1]) {
      const jamb = x+s*(r+1.5);
      church.push(box(jamb,30,spring/2,.8,1,spring/2,"tea"),
        box(jamb,30,spring-2,1.3,1.6,.7,"tan"),box(jamb,30,spring-1,1.2,1.7,.6,"clay"));
    }
    for (let z=0;z<spring+crown.length;z++) {
      const span = z<spring ? r : crown[z-spring];
      church.push(box(x,31,z,span+1,.5,.49,z<=spring ? "clay" : "tan"),
        box(x,31,z,span,1,.49,"void"),box(x,30,z,span,1,.49,z<2 ? "deep" : "ink"));
      if (z<spring) church.push(box(x-1,29,z,r*.52,1.7,.49,"void"));
    }
    church.push(box(x,30,spring+crown.length,1,1.4,.55,"tan"));
  }

  // 右端の鐘塔は四隅が丸い。屋上の小さなドームと中庭へ下りる石段。
  church.push(box(27,19,15,8,10,15,"redTile",2.6),box(27,19,2,8,10.8,2,"wood",1.7),
    box(27,19,5,8,10.4,.9,"clay",.7),box(27,19,19,8,10.4,1,"tea",1),
    box(27,19,29,8,10.5,1.4,"clay",1.4),box(27,19,30,5.3,7.7,3.5,"void",1.6),
    oval(27,19,27,4.5,4.5,3.25,"tea"),oval(27,19,30,1.2,1.2,1,"tan"),
    box(24,29,12,2,.6,1,"wood"),box(29,29,23,3,.6,1,"tea"),
    box(28,29,26,1.6,.6,.6,"clay"),box(34,19,14,.7,1.3,6,"wood"));
  for (let i=0;i<12;i++) {
    church.push(box(26,8-2*i,13.8-i*1.13,4,1.25,13.8-i*1.13,i%3===1 ? "tea" : "wood"));
  }

  // 回廊の内側の柱は板石の上に立ち、裏手には木のまぐさを残した部屋が一つある。
  const college = [
    box(-2,-10,1.4,31,11,1.4,"wood"),box(-2,-10,3,31,10,.6,"tea"),
    box(-2,1,9,31,1.7,9,"redTile"),
    box(-31,-8,9,2,10,9,"wood"),box(-10,-8,8.5,1.8,10,8.5,"tea"),
    box(-20,-18,8,11,2,8,"wood"),box(-20,-18,13,5,3,4.3,"void"),
    box(20,-16,4,9,2,4,"redTile"),box(28,-8,4,2,9,4,"wood"),
    box(-27,1,19,5,1.6,1.6,"clay"),box(-14,1,18,5,1.4,1,"tea"),
    box(23,1,17,8,4,6,"void"),box(29,1,13,2,3,5,"void"),
    box(-2,3,3,31,1,.9,"tea"),box(5,0,17,10,2,1.6,"clay")
  ];
  for (const [x,sill,lintel] of [[-24,6,14],[-14,3,13],[-1,8,14],[9,3,13],[19,5,10]]) {
    college.push(box(x,2,(sill+lintel)/2,2.8,4,(lintel-sill)/2,"void"),
      box(x,1,lintel,4,1.8,.9,"umber"),box(x,2,sill,3.4,2.1,.65,"tan"));
  }
  for (const [x,h] of [[-30,16],[-19,14],[-7,14],[5,13],[17,15],[29,8]]) {
    college.push(box(x,17,1.5,2.6,2.7,1.5,"wood"),box(x,17,3,2.3,2.5,.7,"tan"),
      box(x,17,h/2,1.4,1.6,h/2,"redTile"),box(x,17,h,1.9,2,1,"clay"));
  }
  const gallery = [
    box(0,-4,1,33,5,1,"wood"),box(-32,6,4,1.4,18,4,"redTile"),
    box(-19,-4,5,13,1.8,5,"tea"),box(-29,-4,12,3,1.7,2,"clay"),
    box(13,-4,9,20,1.9,9,"redTile"),box(11,-4,17,8,2,1,"tea"),
    box(15,-4,10,2.7,3,3.2,"void"),box(15,-4,14,3.6,2,.9,"umber"),
    box(26,-4,7,3,4,7,"void"),box(26,-4,14,4,2,1,"wood"),
    box(5,-4,9,4,4,4.5,"void"),box(5,-4,14,4.7,2,.9,"umber"),
    box(-2,-13,5,2,9,5,"tea"),box(-2,-21,3,9,2,3,"redTile"),
    box(-16,-2,5,2,1,5,"wood"),box(30,-2,7,1.7,1,7,"clay")
  ];
  for (const [x,h] of [[-26,7],[-13,13],[0,14],[13,15],[26,14]]) {
    gallery.push(box(x,19,1,2.7,2.7,1,"wood"),box(x,19,h/2,1.5,1.4,h/2,"tea"),
      box(x,19,h,1.9,2,.9,"clay"));
  }
  const kitchen = [
    box(0,-4,6,30,2,6,"wood"),box(-19,-4,14,11,2,2,"tea"),
    box(-23,-4,6,3,4,6,"void"),box(-23,-4,12,4.5,2,.9,"umber"),
    box(-8,-4,5,3,4,5,"void"),box(-8,-4,10,4,2,.8,"umber"),
    box(-2,-4,13,3,2,1.5,"clay"),box(-17,-14,5,1.8,10,5,"redTile"),
    box(9,-18,3,17,1.7,3,"wood"),box(23,-11,3,2,7,3,"tea"),
    box(7,4,1,8,4,1,"tea"),box(7,2,2,7,2,.8,"tan"),
    box(20,5,1,4,5,1,"wood"),box(20,4,2,3,2,.8,"clay")
  ];
  for (const [x,h] of [[-26,14],[-13,12],[0,10],[13,3],[26,4]]) {
    kitchen.push(box(x,19,1,2.5,2.5,1,"redTile"),box(x,19,h/2,1.6,1.5,h/2,"tea"),
      box(x,19,h,2,2,.6,"tan"));
  }

  // 工房には丸窓のある壁頂と、半円の通り抜け口が残る。
  const shop = [
    box(-3,-3,1,29,17,1,"wood"),box(-3,-3,2,28,16,.65,"clay"),
    box(-30,-4,7,2,16,7,"redTile"),box(-29,-6,6,4,3,5,"void"),
    box(-8,-19,7,22,1.7,7,"tea"),box(-5,-19,10,4,3,4,"void"),
    box(11,-14,10,2,6,10,"redTile"),box(11,-6,6,2,6,6,"redTile"),
    box(24,-2,4,1.6,16,4,"clay"),box(8,13,10,15,1.6,10,"redTile"),
    oval(8,13,17,15.4,2.6,13.5,"redTile"),oval(8,14,24,4.5,1.8,4.5,"clay"),
    oval(8,13,24,3.3,6,3.3,"void"),box(8,13,7,5.3,3,7,"void"),
    oval(8,13,13,5.7,5,3.5,"void"),box(8,15,17,6,1,.65,"tea"),
    box(-17,13,8,13,1.6,8,"wood"),oval(-17,13,13,9,2,8.8,"tea"),
    box(-17,13,6,5,4,6,"void"),oval(-17,13,11,5.3,5,6,"void"),
    box(-7,14,8,1.6,2,8,"clay"),box(-7,14,2,2.8,2.2,2,"tea"),
    box(19,14,5,2.5,2,5,"wood"),box(22,13,12,2.1,1.6,4,"tea"),
    box(-28,13,15,3,1.6,2,"clay"),box(-28,13,4,2,2,4,"tea")
  ];

  // 区画の外周と間仕切りの欠損を各棟の平面に沿って積む。開口の低い石だけが敷居。
  function courses(plan) {
    const parts = [];
    for (const [x,y,endX,endY,height,tone="wood"] of plan) {
      const cx = (x+endX)/2, cy = (y+endY)/2;
      const rx = Math.max(1.2,Math.abs(endX-x)/2), ry = Math.max(1.2,Math.abs(endY-y)/2);
      parts.push(box(cx,cy,height/2,rx,ry,height/2,tone));
      if (height>1.4) parts.push(box(cx,cy,height,rx,ry,.55,tone==="redTile" ? "tea" : "clay"));
    }
    return parts;
  }
  const firstHouse = courses([
    [-32,-16,31,-16,3],[-32,-15,-32,15,4,"redTile"],[-10,-15,-10,15,2.5],
    [9,-16,9,3,3.5],[9,3,9,15,2],[31,-15,31,15,3],
    [-32,15,-25,15,4],[-25,15,-19,15,1,"tea"],[-19,15,-1,15,2],
    [4,15,17,15,3,"redTile"],[24,15,31,15,3.5],[-31,-8,-27,-8,1,"tea"]
  ]);
  const porch = courses([
    [-33,-18,-15,-18,4],[-15,-18,12,-18,3],[12,-18,33,-18,2.5],
    [-33,-18,-33,16,3],[-2,-18,-2,15,4,"redTile"],[15,-18,15,-1,2],
    [-33,16,-21,16,2],[-21,16,-15,16,1,"tea"],[-15,16,7,16,3],
    [15,16,33,16,3,"redTile"],[-33,23,-11,23,1,"tea"]
  ]);
  const farHouse = courses([
    [-32,-18,-9,-18,2.5],[-9,-18,32,-18,3],[-32,-18,-32,16,3],
    [-10,-18,-10,6,2.5],[-10,6,-10,16,4],[12,-18,12,15,3.5],[32,-18,32,16,4],
    [-32,16,-21,16,3],[-16,16,-4,16,3.5],[-4,16,4,16,1,"tea"],
    [4,16,18,16,2.5],[25,16,32,16,3],[-4,-10,9,-10,1,"tea"]
  ]);
  const westFooting = courses([
    [-31,-21,31,-21,3],[-31,-21,-31,22,3.6],[-31,22,-17,22,4],[-9,22,8,22,3],
    [0,22,0,-21,2.5],[15,22,31,22,2],[31,22,31,-21,3],[-31,4,-16,4,1,"tea"]
  ]);
  const broken = courses([
    [-32,-20,32,-20,3.5],[-32,-20,-32,20,2],[-7,-20,-7,19,3],
    [15,-20,15,8,2.5],[-32,20,-24,20,3],[-17,20,-1,20,4,"redTile"],
    [6,20,26,20,2.5],[26,20,32,20,1,"tea"],[15,12,15,20,1.5]
  ]);
  const northRoom = courses([
    [-31,-20,-31,20,3],[-31,-20,12,-20,2.5],[12,-20,31,-20,2],
    [-31,20,-19,20,3.5],[-11,20,9,20,2],[21,20,31,20,4,"redTile"],
    [31,20,31,-20,3],[2,-20,2,20,3.5],[14,20,19,20,.8,"clay"]
  ]);

  const cemetery = courses([
    [29,-26,29,-4,2,"tea"],[29,5,29,26,3],[29,26,4,26,4,"redTile"],
    [4,26,-9,26,2],[-16,26,-29,26,3],[-29,-26,29,-26,2],
    [23,-2,29,-2,1,"clay"],[-3,18,-10,18,1.5],[-29,26,-29,17,3]
  ]);
  const corner = courses([
    [29,-26,-23,-26,2],[-23,-26,-29,-26,3.5],[-29,-26,-29,8,4,"redTile"],
    [-29,8,-29,26,3],[-29,26,-21,26,3],[-21,26,1,26,2.5],[1,26,29,26,3.5],
    [-8,-9,-22,-9,1,"tea"],[6,13,12,13,1,"tea"]
  ]);

  // 丘の先に張り出す木床と、芝から高さを合わせて上がる傾斜路。
  const lookout = [
    box(9,0,6,21,14,1,"tea"),box(9,-14,5,21,1,1.2,"cobalt"),
    box(30,0,5,1,14,1,"steel"),box(9,14,5,21,1,1,"cobalt")
  ];
  for (const x of [-11,3,17,29]) for (const y of [-13,13]) {
    lookout.push(rod(x,y,0,x,y,15,.9,"bronze"));
  }
  for (let x=-10;x<=29;x+=4) lookout.push(box(x,0,7,1.3,13,.55,"wood"));
  for (const y of [-13,13]) {
    lookout.push(rod(-11,y,15,30,y,15,1,"steel"),rod(-11,y,11,30,y,11,.7,"bronze"));
  }
  for (const h of [11,15]) lookout.push(rod(30,-13,h,30,13,h,.8,"steel"));
  for (let i=0;i<7;i++) {
    lookout.push(box(-14-i*3,0,6.4-.85*i,1.7,6,.8,i%2 ? "wood" : "tea"));
  }
  for (const y of [-6,6]) lookout.push(rod(-33,y,8,-12,y,15,.8,"steel"),rod(-33,y,0,-33,y,8,.9,"bronze"));

  // 広場の反対側にある受付。正面の窓と通り抜けるアーチは別の開口。
  const reception = [
    box(-14,0,10,17.5,15,10,"clay"),box(-14,0,3,18,15.3,3,"redTile"),
    box(-14,2,20,18,15,1.7,"iv"),box(-14,15,12,10,1,5,"umber"),
    box(-14,16,13,8,.6,3,"deepTeal"),box(-17,17,12,.7,.7,4,"tea"),
    box(-9,17,12,.7,.7,4,"tea"),box(-14,17,8,10,2,1,"tan"),
    box(-23,18,6,3,2,1,"tea"),box(-32,-5,10,1,4,6,"wood"),
    box(-32,-5,10,1.1,3,5,"deep"),box(-32,9,11,1,3,4,"umber"),
    box(16,11,10,14,2,10,"clay"),box(16,-9,10,14,2,10,"tea"),
    box(16,0,5,8,16,6,"void"),oval(16,0,11,8,30,7,"void"),
    box(5,12,3,3,2,3,"redTile"),box(27,12,3,3,2,3,"redTile"),
    box(16,11,19,15,2.5,1,"iv"),box(16,-10,19,15,2.5,1,"iv"),
    box(16,1,21,16,15,1,"umber"),box(-14,0,22,20,19,1,"wood")
  ];
  for (let i=0;i<8;i++) {
    reception.push(box(-14,0,23+i,20,19-i*2.4,.65,i===1 || i===5 ? "clay" : "redTile"));
    if (i<6) reception.push(box(17,1,22+i,15,15-i*2.5,.6,i===3 ? "tea" : "redTile"));
  }
  reception.push(rod(-33,0,31,5,0,31,1.2,"clay"),rod(5,1,28,32,1,28,1,"tea"));
  const courtyard = [
    box(0,-10,7,27,10,7,"tea"),box(0,-1,11,28,2,4,"tan"),
    box(15,0,7,5,1,7,"wood"),box(15,1,7,4,.7,6,"umber"),
    box(-11,0,9,7,1,4,"deepTeal"),box(-12,1,9,1,1,4,"wood"),
    box(0,0,16,30,23,1,"wood"),box(0,0,18,30,23,1,"redTile"),
    box(0,0,20,26,18,1,"clay"),box(0,0,22,22,13,1,"redTile"),
    box(0,0,24,18,8,1,"clay"),box(0,0,26,14,3,1,"redTile"),
    rod(-13,0,27,13,0,27,1,"tea"),box(0,11,1,27,9,1,"tan")
  ];
  for(const x of [-26,-8,9,26]) courtyard.push(rod(x,18,0,x,18,17,1.35,"wood"));
  const mapSign = [rod(-8,0,0,-8,0,16,1.2,"bronze"),rod(8,0,0,8,0,16,1.2,"bronze"),
    box(0,0,13,12,1,7,"iv"),box(0,1,13,11,.6,6,"cobalt"),
    box(-4,2,12,5,.7,3,"foam"),box(6,2,15,3,.5,.7,"iv"),box(6,2,12,3,.5,.7,"ice")];
  const lectern = [rod(0,0,0,0,0,9,1.4,"bronze"),box(0,1,10,8,4,1,"steel"),
    box(0,1,11,7,3,.6,"iv"),box(-4,0,11,2,2,.7,"cobalt")];
  const bench = [box(-12,0,3,2,4,3,"wood"),box(12,0,3,2,4,3,"wood"),
    box(0,-3,7,15,1.5,1,"tea"),box(0,1,7,15,1.4,1,"tea"),
    rod(-12,-4,4,-12,-6,13,.9,"umber"),rod(12,-4,4,12,-6,13,.9,"umber"),
    box(0,-6,12,15,1,2,"tea")];

  // 羽状の葉の中軸を弓なりにし、先端と羽片を地面に向ける。
  function frond(tree,x,y,z,dx,dy,rise,drop,color) {
    const mx=x+dx*.54,my=y+dy*.54,mz=z+rise;
    tree.push(rod(x,y,z,mx,my,mz,1.55,color),rod(mx,my,mz,x+dx,y+dy,z-drop,1.3,color));
    const nx=-dy/Math.hypot(dx,dy),ny=dx/Math.hypot(dx,dy);
    for (const t of [.35,.57,.77]) {
      const bx=x+dx*t,by=y+dy*t,bz=t<.54 ? z+rise*t/.54 : mz-(t-.54)*(rise+drop)/.46;
      for (const s of [-1,1]) {
        tree.push(rod(bx,by,bz,bx+dx*.18+nx*s*3,by+dy*.18+ny*s*3,bz-3-t*3,1.2,color));
      }
    }
  }
  const tallPalm = [taper(0,0,0,6,3.6,2.2,1,"umber"),rod(0,0,4,-3,1,26,2.2,"wood"),
    rod(-3,1,26,-2,3,44,2,"tea"),rod(-2,3,44,1,3,50,3,"wood"),
    oval(-2,5,45,2.8,2.6,4,"sun"),oval(3,3,47,3,2,4,"tea")];
  for (const [dx,dy,rise,drop,c] of [
    [-22,-7,6,9,"moss"],[-16,13,7,7,"moss"],[-2,20,3,11,"moss"],[13,18,7,7,"moss"],
    [25,3,7,10,"moss"],[14,-17,9,3,"lime"],[-8,-20,9,2,"moss"],
    [-13,4,11,-4,"lime"],[8,9,11,-5,"lime"]
  ]) frond(tallPalm,0,3,50,dx,dy,rise,drop,c);
  const twins = [rod(-7,1,0,-8,-2,18,2.3,"wood"),rod(-8,-2,18,-14,-2,33,1.8,"tea"),
    oval(-13,-1,32,4,4,3,"umber"),rod(7,0,0,11,3,22,2,"wood"),oval(11,4,20,3,4,4,"tea")];
  for (const [x,y,a,b,c] of [
    [-19,0,5,5,"moss"],[-9,14,7,5,"lime"],[4,16,7,8,"moss"],[17,6,6,8,"moss"],
    [12,-11,9,1,"lime"],[-2,-16,10,2,"moss"],[-12,-8,8,-3,"lime"]
  ]) frond(twins,-14,-2,34,x,y,a,b,c);
  for (const [x,y,a,b,c] of [
    [-15,6,6,8,"moss"],[1,17,4,7,"moss"],[17,9,8,4,"lime"],
    [20,-5,5,9,"moss"],[5,-14,8,3,"moss"],[-9,-8,7,1,"lime"]
  ]) frond(twins,11,3,23,x,y,a,b,c);

  const shadeTree = [
    taper(0,0,0,16,5.2,2.8,.87,"umber"),rod(0,0,11,-9,1,28,3.7,"wood"),
    rod(-6,1,23,-22,5,32,2.3,"umber"),rod(-8,0,21,3,-10,38,2.6,"wood"),
    rod(0,0,14,13,7,23,2.8,"wood"),rod(13,7,23,22,1,32,2,"umber"),
    rod(13,7,23,12,15,34,2,"umber"),rod(-1,0,6,9,-3,0,2.4,"wood"),
    oval(-18,3,33,16,16,9,"moss"),oval(-12,-10,39,14,13,10,"moss"),
    oval(3,-12,42,16,13,11,"moss"),oval(17,1,33,17,16,10,"moss"),
    oval(14,12,37,11,13,7,"moss"),oval(-4,11,41,15,15,9,"moss"),
    oval(-20,0,39,11,8,5,"moss"),oval(11,-4,44,11,14,6,"moss"),
    oval(-7,-6,47,14,11,6,"moss"),oval(-12,9,46,9,8,4,"lime"),
    oval(-22,-2,40,6,6,4,"lime"),oval(1,13,46,10,7,6,"moss"),
    oval(23,2,38,8,9,5,"moss"),oval(13,10,42,6,7,3,"lime"),
    oval(-2,-3,51,9,8,4,"lime"),oval(-25,9,36,7,8,4,"moss")
  ];
  const forked = [
    rod(1,3,0,3,-1,21,4.2,"wood"),rod(2,0,11,-8,0,24,3,"umber"),
    rod(-8,0,24,-17,7,29,2.3,"wood"),rod(-8,0,24,-11,-9,35,2.4,"wood"),
    rod(3,-1,20,14,-5,34,2.8,"wood"),rod(5,-1,23,8,13,28,2.1,"umber"),
    oval(15,-6,38,14,13,11,"moss"),oval(-9,-8,38,14,13,10,"moss"),
    oval(-20,9,30,12,12,8,"moss"),oval(-4,10,33,12,13,9,"moss"),
    oval(12,12,32,15,10,8,"moss"),oval(-14,0,40,13,10,7,"lime"),
    oval(0,-6,44,15,12,9,"moss"),oval(9,5,39,9,10,8,"moss"),
    oval(15,-10,45,10,8,6,"lime"),oval(-22,9,34,9,8,6,"moss"),
    oval(21,6,36,10,10,7,"lime"),oval(-5,-7,48,7,7,6,"moss"),
    oval(-7,12,39,8,9,5,"lime")
  ];
  const grove = [
    rod(-18,4,0,-16,4,23,2.6,"wood"),rod(-17,4,15,-26,-2,23,1.8,"umber"),
    rod(11,-6,0,16,-6,33,3,"umber"),rod(12,-6,16,4,4,26,2.4,"wood"),
    rod(12,-6,21,23,1,35,2.1,"wood"),oval(12,-3,36,14,15,13,"moss"),
    oval(20,6,31,14,13,10,"moss"),oval(1,8,29,11,10,10,"moss"),
    oval(-24,1,25,11,11,8,"moss"),oval(-15,8,24,14,11,10,"moss"),
    oval(-17,-1,31,10,12,7,"lime"),oval(18,-4,43,10,9,7,"moss"),
    oval(9,1,40,8,9,6,"lime"),oval(25,9,35,8,8,6,"moss"),
    oval(-6,10,29,7,6,6,"moss"),oval(-12,6,5,8,7,5,"moss"),
    oval(24,-7,6,7,8,6,"lime"),oval(0,2,5,12,7,6,"moss")
  ];
  const sapling = [
    rod(0,0,0,0,-1,17,2,"umber"),rod(0,0,10,12,4,19,1.4,"wood"),
    rod(0,0,11,-10,-3,16,1.8,"wood"),oval(-10,-4,19,9,10,8,"moss"),
    oval(8,2,21,10,11,7,"moss"),oval(-2,6,24,9,8,9,"moss"),
    oval(-6,9,26,6,4,5,"lime"),oval(6,-5,26,8,7,6,"lime"),
    oval(-10,-3,24,6,7,5,"moss")
  ];
  const shrubs = [
    oval(-19,1,5,13,8,6,"moss"),oval(0,-3,7,15,9,9,"moss"),oval(19,2,5,13,8,5,"moss"),
    oval(-16,5,8,9,6,6,"lime"),oval(-4,-5,11,8,6,6,"moss"),
    oval(9,1,10,7,7,5,"lime"),oval(23,1,7,7,6,4,"moss")
  ];
  const blossoms = [];
  for (const [x,y,h] of [[-15,1,5],[-7,-5,6],[0,2,8],[8,1,4],[14,-2,7]]) {
    blossoms.push(oval(x,y,h*.4,6,5,h*.55,"moss"),
      rod(x,y,2,x+2,y,h+2,1,"lime"),oval(x+2,y,h+2,2,1.6,1.5,"gold"));
  }
  const clippedHedge = [box(0,0,5,33,6,5,"moss",2.6),box(-5,0,10,27,5,1,"moss"),
    oval(-22,3,10,8,4,2.6,"lime"),oval(9,-1,10,7,5,2.2,"moss"),
    oval(24,0,9,7,5,2.5,"lime"),oval(-8,4,8,9,5,4,"moss")];
  const orchard = [
    rod(-18,0,0,-20,0,11,1.8,"wood"),rod(0,0,0,1,0,8,1.7,"wood"),
    rod(21,0,0,21,-2,10,1.8,"umber"),oval(-21,0,12,11,9,9,"moss"),
    oval(-14,3,11,8,8,6,"moss"),oval(-18,-2,17,7,7,4,"lime"),
    oval(0,-3,11,11,10,7,"moss"),oval(3,4,15,9,7,5,"moss"),
    oval(19,-2,10,12,8,7,"moss"),oval(24,2,14,8,7,6,"moss"),
    oval(17,1,15,7,6,5,"lime")
  ];
  const shoots = [
    rod(-14,1,0,-12,0,8,1.4,"wood"),rod(12,0,0,13,0,6,1.3,"umber"),
    oval(-13,0,7,9,8,6,"moss"),oval(-9,3,12,6,4,4,"lime"),
    oval(10,0,5,7,7,5,"moss"),oval(15,2,9,6,5,4,"moss"),
    oval(3,-1,8,5,5,3,"lime")
  ];
  const picked = [
    rod(-18,-1,0,-18,-1,7,1.8,"umber"),rod(-18,-1,3,-12,4,6,1.4,"wood"),
    oval(-20,0,8,9,6,4,"moss"),oval(-11,3,7,5,6,4,"moss"),
    oval(-1,0,6,8,8,5,"lime"),oval(7,-2,7,7,7,5,"moss"),
    rod(21,1,0,20,1,7,1.4,"wood"),oval(20,1,7,9,8,5,"moss")
  ];
  const edgePosts = [
    rod(-31,0,0,-31,0,12,1.25,"wood"),rod(0,0,0,0,0,11,1.25,"wood"),
    rod(31,0,0,31,0,12,1.25,"wood"),rod(-31,0,9,31,0,9,.65,"umber"),
    rod(-31,0,5,31,0,5,.65,"slate")
  ];

  registerRegionalField(withJapanFortEntrance({
    country:"latam", id:9, place:"パラグアイ", name:"ヘスースの赤い石の道と大広場",
    site:"イタプア県ヘスース、ヘスース・デ・タバランゲの伝道集落跡",
    landmark:"三つの門と四角い鐘塔が残るヘスース・デ・タバランゲの未完の教会",
    description:"丘の上の大広場を、二筋の赤い石の道が横切ります。道の先に立つ教会には、三つ葉のような形の門が三つ。屋根をかける前に工事が止まったので、今も教会の中から青空が見えます。広場のわきには学校の柱や、グアラニーの人たちの家の土台が残っています。",
    sources:[
      ["パラグアイ観光庁｜集落の配置図と教会の寸法","https://www.caminodelosjesuitas.com/wp-content/uploads/2021/05/SENATUR-Folleto-Jesus-de-Tavarangue-web.pdf#page=6"],
      ["観光庁・スペイン協力機関｜見学路と校舎・住居の写真","https://observatorio2030.com/sites/default/files/2019-07/Folleto_Accesibilidad%20a%20las%20Misiones%20Jesuiticas%20Paraguay.pdf#page=17"],
      ["Imaginoso 建築写真索引｜北西に面した正面玄関","https://imaginoso.com/t/ort/america/latin-america/south-america/paraguay/itapua/jesus-de-tavarangue"],
      ["世界遺産センター｜伝道集落と大広場","https://whc.unesco.org/en/list/648"],
      ["ICOMOS｜教会・学校・住居・墓地の残存状況","https://whc.unesco.org/document/153950#page=2"],
      ["ヘスース遺跡案内｜砂岩、柱の形と鐘塔","https://misionjesuspy.blogspot.com/2018/10/about-mission-buildings-of-jesus-de.html"],
      ["ペドラ・シャーヴィ石造建築調査｜門の三葉飾りと貝形の壁龕","https://daltonraphaelestereotomia.wordpress.com/jesus-tavarengue-paraguai/"],
      ["ロサリオ国立大学『考古学年報』｜木のまぐさと石の敷居","https://rephip.unr.edu.ar/server/api/core/bitstreams/056f2b40-7bfd-4741-973e-063b4dc66477/content#page=5"],
      ["米州機構｜鐘塔側の全景と身廊の列柱","https://www.oas.org/es/sedi/ddes/itc/2018/docs/6.4_PPT_paraguay_OEA.pdf#page=4"],
      ["観光庁の遺跡保全調査｜丘を囲む農地とヤシ","https://senatur.gov.py/wp-content/uploads/2025/03/plan_gestion_riesgos_misiones_jesus_trinidad.pdf#page=10"],
      ["グランデ・プロジェト・ミソンイス写真集｜鐘塔の石段と菜園への眺望","https://jp-projeto-missoes.s3.amazonaws.com/wp-content/uploads/2024/08/08152337/Livro-30-povos.pdf#page=162"],
      ["ACS財団『修復の技術』｜受付とアーチ状の通路","https://fundacionacs.com/pdf/arte_rehabilitar_iv_es.pdf#page=378"],
      ["遺跡案内｜見学路と南側の展望台","https://misionjesuspy.blogspot.com/2019/11/turismo-accesible.html"],
      ["観光庁の管理計画｜広場から延びる街路","https://senatur.gov.py/recursos/plan-gestion-misiones-jesuiticas.pdf#page=20"],
      ["パラグアイ観光案内 2011｜教会の俯瞰と石の浮彫","https://webinabox.vtools.ieee.org/wibp_site_files/download/R90002?f=Eventos-actividades-Paraguay-2011.pdf#page=23"],
      ["イタプア県庁｜地域の起伏と地質","https://itapua.gov.py/descubre-itapua/"],
      ["UNAE 農業調査｜ヘスース地区のマテ栽培","https://unae.edu.py/biblio/tesis-tfg/colonias-unidas/administracion-de-empresas-agropecuarias/n-6-nivel-de-produccion-de-la-yerba-mate-en-el-distrito-de-jesus-en-el-ano-2024"],
      ["Dos Puntos｜イタプアの赤土と農作物","https://www.dospuntos.com.py/noticia/suelos-rojos-lluvias-abundantes-y-tradicion-agricola-las-condiciones-que-hacen-de-itapua-u"]
    ],
    terrain, fort:church, fortScale,
    build(art,{renderer,model,stamp,sceneryFrame}) {
      const ground = terrain.build(renderer,art.camera);
      const scene = createFieldScenery(ground,sceneryFrame,colors.grass,art.camera.pitch);
      model("ヘスースの教会",church);
      function place(name,parts,u,v,size,turn=0) {
        model(name,parts);
        scene.place(name,u,v,size,heading+turn);
      }

      place("学校の部屋と柱廊",college,-3,-148,1.87);
      place("中庭の回廊",gallery,53,-251,1.72,90);
      place("台所の炉と敷居",kitchen,162,-251,1.7,90);
      place("丸窓のある工房",shop,253,-321,1.87,90);
      place("墓地の入口跡",cemetery,-25,155,1.84);
      place("墓地の隅石",corner,-25,263,1.84);
      place("菜園を見渡す展望台",lookout,-149,24,1.7);
      place("住居の三室の基礎",firstHouse,417,-342,2.8,90);
      place("軒下の敷石と住居跡",porch,624,-342,2.45,90);
      place("広場に向く住居の戸口",farHouse,786,-342,2.49,90);
      place("外の通りの礎石",westFooting,453,-487,1.77,90);
      place("壁が途切れる住居跡",broken,608,-487,2,90);
      place("広場奥の二室の基礎",northRoom,739,-487,2.04,90);
      place("見学路の順路標",mapSign,383,-264,1.25,90);
      place("住居跡の解説板",lectern,556,-267,1.25,90);
      place("木陰の腰掛け",bench,887,-286,1.6,90);
      place("広場入口の受付",reception,1138,29,1.82);
      place("入口の中庭と展示室",courtyard,1142,-103,1.75,90);

      // 広場の西端の生垣を背に、住居跡の向こうにヤシと林が見える。
      model("住居跡の生垣",clippedHedge);
      for (const u of [424,534,644,754]) scene.place("住居跡の生垣",u,-548,1.67,heading+90);
      place("林の端の広葉樹",grove,659,-607,1.74,128);
      place("見学路から見えるヤシ",tallPalm,745,-616,1.57,-24);
      place("生垣の切れ目の若木",sapling,827,-536,1.72,-30);
      place("西の木陰",shadeTree,896,-438,1.94,84);
      place("休憩所のそばのヤシ",twins,969,-349,1.68,17);
      place("柱廊の前の小花",blossoms,284,-258,1.23,76);
      place("展示室へ続く低木",shrubs,1059,-321,1.58,106);
      place("受付裏の木立",forked,1097,-214,1.48,60);
      place("案内所と大広場の間の小木",sapling,1015,-152,1.17,37);
      place("入口のヤシの実",tallPalm,1299,-15,1.57,107);
      place("回り道の木々",grove,1360,128,1.78,-4);
      place("見学路の花",blossoms,1176,184,1.75,63);
      place("村道脇の大木",shadeTree,1246,254,1.71,-51);
      place("入口の芝を縁取る小枝",shrubs,1102,236,1.6,0);
      place("坂の始まりの若木",sapling,1031,350,1.35,119);

      // 墓域の外の緑陰と、農地へ向かう曲がり道。柵は側道の両端を開ける。
      place("墓地に影を落とす木",forked,-110,169,1.78,19);
      place("展望台の足元の茂み",shrubs,-214,75,1.3,48);
      place("墓地の外の若いヤシ",twins,33,375,1.83,-54);
      place("外周路の高いヤシ",tallPalm,223,350,1.23,52);
      place("芝の広場の花むら",blossoms,336,284,1.53,75);
      place("園路に沿う木立",sapling,420,334,1.55,79);
      place("黄色い野の花",blossoms,647,273,1.36,109);
      place("斜面の広い木陰",shadeTree,565,453,1.73,25);
      place("農道の外の茂み",shrubs,772,392,1.27,67);
      place("農道へ垂れる葉",twins,895,385,1.74,143);
      const fence = [202,297,396,493,590,686,783,882,939];
      model("外周の木杭と針金",edgePosts);
      for (let i=1;i<fence.length;i++) {
        const x=fence[i-1],y=bend(x)-45,dx=fence[i]-x,dy=bend(fence[i])-45-y;
        scene.place("外周の木杭と針金",x+dx/2,y+dy/2,1.57,
          heading+90+Math.atan2(dy,dx)*180/Math.PI,undefined,Math.hypot(dx,dy)/62/1.57);
      }
      // 土に残る畝の曲線とその接線に沿って、若い株、葉摘み後の株、成木を分ける。
      const crops = ["マテの成木","植え付け後のマテ","葉摘み後のマテ"];
      model(crops[0],orchard);
      model(crops[1],shoots);
      model(crops[2],picked);
      for (const [row,u,size,age] of [
        [11,160,1.3,1],[12,182,1.5,1],[12,246,1.34,1],[12,316,1.68,1],
        [13,196,1.41,2],[13,272,1.42,2],[13,354,1.5,2],[13,429,1.25,2],
        [14,248,1.42,0],[14,338,1.53,0],[14,411,1.32,1],
        [15,306,1.37,0],[15,580,1.56,0],[15,677,1.48,0],
        [16,344,1.46,2],[16,525,1.64,0],[16,620,1.42,0],[16,733,1.57,0],
        [17,463,1.62,1],[17,531,1.57,1],[17,605,1.28,1],[17,680,1.73,1],[17,804,1.33,1],
        [18,830,1.32,2],[18,914,1.36,2]
      ]) {
        const v = row*58 + 39 - .61*u - 22*Math.cos(u/160);
        const angle = 90 + Math.atan(-.61 + 22/160*Math.sin(u/160))*180/Math.PI;
        scene.place(crops[age],u,v,size,heading+angle);
      }

      return {...scene,terrain:ground,name:this.name,description:this.description,
        drawEnemyFort(ctx,x,y,scale) { stamp(ctx,"ヘスースの教会",x,y,scale*fortScale); }};
    }
  },entranceY*fortScale+3,entranceX*fortScale));
})();
