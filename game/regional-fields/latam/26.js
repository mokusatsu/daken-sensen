"use strict";

(() => {
  const {box, oval, rod, taper} = fieldShapes;
  const heading = battleArt.camera.heading;
  const fortScale = 1.82;

  // ホープタウン港を囲む西側の細い陸地。東が+uで南が+v。
  // 北の船溜まり、西のアバコ海、南の入り江をそれぞれ別の汀線から作る。
  function shoreProfile(points) {
    return v => {
      let i = 1;
      while (i < points.length - 1 && points[i][0] < v) i++;
      const [a, x] = points[i - 1], [b, y] = points[i];
      const t = Math.max(0, Math.min(1, (v - a) / (b - a)));
      const left = points[i - 2], right = points[i + 1];
      const m = left ? (y - left[1]) * (b - a) / (b - left[0]) : 0;
      const n = right ? (right[1] - x) * (b - a) / (right[0] - a) : 0;
      return x + t * (m + t * (3 * (y - x) - 2 * m - n + t * (2 * (x - y) + m + n)));
    };
  }
  function lightstationGround() {
    const {noise, hash} = createFieldTerrainGrid();
    const harbour = shoreProfile([[-990,137],[-786,418],[-687,454],[-572,395],[-514,439],
      [-472,480],[-405,479],[-355,531],[-276,749],[-201,1012],[-130,1018],
      [-32,1081],[64,1042],[144,1041],[208,994],[247,873],[291,639],[337,552],
      [397,470],[454,378],[528,402],[610,361],[707,412],[828,480],[1050,387]]);
    const sound = shoreProfile([[-990,-29],[-674,191],[-484,120],[-315,-29],
      [-233,-72],[-152,-188],[-41,-203],[91,-266],[176,-234],[284,-94],
      [356,-105],[475,-13],[584,85],[747,101],[1035,-69]]);
    const garden = shoreProfile([[-452,328],[-354,327],[-269,314],[-203,300],[-107,221],
      [31,214],[112,190],[208,238],[264,225],[333,242],[420,300],[494,295],[654,216]]);
    const path = shoreProfile([[-106,0],[92,0],[227,-9],[419,-41],[554,-16],
      [677,36],[814,62],[931,65],[1015,91],[1095,91]]);
    const colors = {
      midChannel:"#147fa2", boatWater:"#159cad", sea:"#28baba", aquamarine:"#47d2bf",
      sandflat:"#72d9c5", shallows:"#9de3ce", foam:"#dff5df", weed:"#399ea0",
      wash:"#d3d7b0", sand:"#f7ddaa", shell:"#ffeac3", dune:"#e6c994", limestone:"#b8aa90",
      bluff:"#c3ac7e", scrub:"#627f54", leaf:"#719358", lawn:"#8faa5c", verge:"#aebe70",
      field:"#bccc77", dry:"#cfcb83", worn:"#e5d1ab", cement:"#eedcc5", seam:"#c5b7a7",
      salt:"#f8e8d4", apron:"#d8c8b2", rim:"#ba8568", clay:"#d8b18c", shedYard:"#b9b7a8",
      boards:"#c89667", planks:"#dba875", trim:"#ecc396", coping:"#a2694c"
    };
    const wet = new Set(["midChannel","boatWater","sea","aquamarine","sandflat","shallows","foam","weed"]);
    const walkableMaterials = new Set(["scrub","leaf","lawn","verge","field","dry","worn","cement",
      "apron","seam","salt","rim","clay","shell","sand","dune","shedYard"]);
    const fixedPier = (u,v) => (u>=440 && u<657 && v>=-446 && v<=-407) ||
      (u>=612 && u<=662 && v>=-525 && v<=-372);
    const fingers = (u,v) => (u>=370 && u<=576 && v>=514 && v<=550) ||
      (u>=542 && u<=578 && v>=483 && v<=671) || (u>=555 && u<=678 && v>=624 && v<=646);
    function sample(u,v) {
      const growth = noise(u/84-1.1,v/73), grain = noise(u/16,v/17+13);
      const fleck = hash(Math.round(u/3.5),Math.round(v/3.5));
      const rough = (growth-.5)*25+(grain-.5)*10+(fleck-.5)*4;
      const east = harbour(v) + rough, west = sound(v) - 1.4*rough;
      const inlet = Math.min(east-u,u-west);
      const fuel = fixedPier(u,v), marina = fingers(u,v);
      if (fuel || marina) {
        const along = fuel ? u>612 : u>542 && (v<624 || v>646);
        const board = along ? v : u, across = along ? u : v;
        const rim = fuel ?
          u<612 ? Math.min(v+446,-407-v) : Math.min(u-612,662-u,v+525,-372-v) :
          u<542 ? Math.min(v-514,550-v) : u>578 ? Math.min(v-624,646-v) : Math.min(u-542,578-u,v-483,671-v);
        const seam = ((board%12)+12)%12<3.2 || Math.abs(across%47)<2;
        return {z:-3.5,material:rim<4 ? "coping" : seam ? "boards" : fleck>.68 ? "trim" : "planks"};
      }
      if (inlet < 0) {
        // 水路沿いの濃い水と、浅く砂の筋が透ける岸寄りの水。
        const bottom = noise((u+v*.32)/94,(v-u*.3)/46);
        const south = v>0;
        const eddy = 23*Math.sin(v/73+u/136)+16*(grain-.5);
        const distance = Math.min(-inlet,
          Math.hypot((u-907)*.87,(v+735)*.57)+24,
          Math.hypot((u-1114)*.79,(v-456)*.61)+49);
        let depth = distance + eddy + 58*(growth-.5)+26*(bottom-.5);
        if (u<west) depth *= .64;
        else if ((south && v>320) || v< -335) {
          const cut = south ? Math.abs(u-786+(v-466)*.32) : Math.abs(u-813-(v+483)*.69);
          depth += Math.max(0,99-cut*.65);
        }
        let material = depth<41 ? "shallows" : depth<89 ? "sandflat" :
          depth<138 ? "aquamarine" : depth<207 ? "sea" : depth<299 ? "boatWater" : "midChannel";
        if (-inlet<8+grain*9 && growth>.26) material="foam";
        else if (depth<207 && bottom>.75 && growth>.29 && fleck>.11) material="weed";
        else if (depth<126 && grain>.73 && bottom<.46) material="shallows";
        return {z:-17.5,material};
      }

      const northYard = v< -353 && v> -523 && u>305 && u<480;
      const ahead = Math.abs(v-path(u));
      const sandEdge = inlet-65*(growth-.38)-29*(grain-.5);
      const station = Math.hypot((u-49)*.81,v);
      const fork = Math.abs(u-garden(v)), link = Math.abs(u-350+v*.34);
      const boatWalk = Math.abs(u-320-.16*(v-465));
      if (northYard && inlet>7) return {z:0,material:u>454 ? "apron" : grain>.7 ? "seam" : "shedYard"};
      if (inlet<48 && !(u>982 && u<1030 && ahead<44)) {
        const stone = u<west+58 && (growth>.64 || v< -130) || v< -300 && v> -480;
        if (inlet<10) return {z:-14,material:stone ? "limestone" : "wash"};
        if (stone) return {z:inlet<24 ? -7 : -3.5,material:grain>.45 ? "bluff" : "limestone"};
        return {z:inlet<24 ? -10.5 : inlet<36 ? -7 : -3.5,
          material:grain>.65 ? "shell" : fleck<.23 ? "dune" : "sand"};
      }
      // 塔の円形の前庭から、北の整備場と南のマリーナへ小道が分かれる。
      if (station < 124) {
        const band = Math.abs(station-103)<4 || Math.abs(station-72)<2.1;
        const joint = Math.abs(Math.sin(Math.atan2(v,u-49)*9))<.085;
        return {z:0,material:band ? "rim" : joint ? "seam" : station<72 ? "salt" : "apron"};
      }
      const spur = u>174 && u<395 && Math.abs(v-356-(u-180)*.096)<13;
      const access = Math.abs(v-531)<14 && u>243 && u<408 ||
        Math.abs(v+425)<13 && u>267 || (v> -206 && v< -73 && Math.abs(u-90-(v+222)*.16)<11) ||
        Math.abs(v+264)<13 && u>286 && u<330;
      const branch = (fork<14 && v> -448 && v<542) || (v< -70 && v> -384 && link<13) ||
        (v>365 && v<532 && boatWalk<10) || spur || access;
      if (branch && inlet>23) return {z:0,material:grain>.59 ? "worn" : "clay"};
      if (ahead<42 && u>62) {
        const cross = Math.abs((u+v*.06)%42)<2.4;
        return {z:0,material:ahead>37 ? "rim" : cross || Math.abs(ahead-16)<1.6 ? "seam" :
          grain>.78 || fleck>.93 ? "salt" : "cement"};
      }
      if (u>602+growth*93 && sandEdge<145) {
        return {z:0,material:sandEdge<56 && growth>.48 ? "sand" : growth+grain*.19>.69 ? "dry" :
          grain<.36 ? "dune" : "shell"};
      }
      const margin = Math.max(-u-28,Math.abs(v)-194);
      const height = Math.min(1,Math.max(0,margin/116),Math.max(0,(inlet-55)/87));
      let rise = 0;
      if (u<59) rise = Math.max(0,1-Math.hypot((u+70)/189,(v+55)/232))*31;
      if (u>116 && u<362 && v>365) rise += Math.max(0,1-Math.hypot((u-132)/113,(v-468)/161))*19;
      const z = u>66 && u<181 && v<435 ? 0 : Math.round(rise*height/3.5)*3.5;
      const pad = (Math.abs(u-243)<62 && Math.abs(v+266)<58) ||
        (Math.abs(u-127)<62 && Math.abs(v-350)<63) || (Math.abs(u-387)<43 && Math.abs(v-341)<44);
      if (pad) return {z:0,material:grain>.63 ? "worn" : "apron"};
      const hedge = Math.max(0, Math.min(1,margin/105)) + Math.max(0,(74-u)/180);
      const green = growth*.67+grain*.17+fleck*.11-.27*hedge;
      const coral = u>366 && (v<-77 || v>128) && growth>.37 && grain>.68 && fleck>.3;
      const material = coral ? "dry" : ahead<50 && u>73 ? "worn" : green<.08 ? "scrub" : green<.24 ? "leaf" :
        green<.45 ? "lawn" : green<.61 ? "verge" : green<.75 ? "field" : "dry";
      return {z,material};
    }
    return {
      base:"land", color:colors.boatWater, floorColor:colors.lawn, colors, features:[], sample, walkableMaterials,
      isWater:(u,v)=>wet.has(sample(u,v).material),
      build(renderer,camera) {
        return bakeRegionalSurface(renderer,camera,this,379,9,[.67,.8,.91,1,1.08,1.16,1.24],wet,"boatWater");
      }
    };
  }

  // 石造塔。帯の外面は一段ずつ後退し、上端の鋳鉄の回廊で張り出す。
  function elbowReef() {
    const p = [
      taper(0,0,0,2,13.5,12.8,1,"redTile"),
      taper(0,0,2,4,12.7,12.3,1,"red"),
      taper(0,0,6,5,12.2,11.8,1,"iv"),
      taper(0,0,11,4,11.5,11.1,1,"red"),
      taper(0,0,15,5,10.9,10.3,1,"iv"),
      taper(0,0,20,4,10.2,9.9,1,"red"),
      taper(0,0,24,5,9.7,9.1,1,"iv"),
      taper(0,0,29,4,9,8.6,1,"red"),
      taper(0,0,33,5,8.5,8.1,1,"iv"),
      taper(0,0,38,4,8,7.6,1,"red"),
      taper(0,0,41,1,8.2,9.6,1,"redTile"),
      taper(0,0,42,1,10,11.4,1,"slate"),
      taper(0,0,43,1,11.8,11.8,1,"foam"),
      taper(0,0,44,4,6.9,6.7,1,"iv"),
      taper(0,0,48,1,7,7.2,1,"steel"),
      taper(0,0,49,6,6.3,6.3,1,"deepTeal"),
      taper(0,0,55,1,7.7,7.7,1,"iv"),
      oval(0,0,55.6,7.3,7.3,3.8,"steel"),
      taper(0,0,58,2,2.6,1.2,1,"slate"),
      rod(0,0,58,0,0,62,.78,"bronze"),
      rod(-5,-3,62,5,3,62,1,"bronze"),box(4,3,61,1,1,1,"gold"),box(-5,-3,61,1,1,1,"gold"),
      "r 0 0 47 11 .9 z slate"
    ];
    for (let i=0; i<12; i++) {
      const a = Math.PI*i/6, x = Math.sin(a), y = Math.cos(a);
      p.push(rod(11*x,11*y,44,11*x,11*y,47.4,.87,"iv"),
        rod(6.6*x,6.6*y,49,6.6*x,6.6*y,55,.84,"foam"));
    }
    p.push(rod(-6,2,50,-6,2,54,1.1,"ice"),rod(-2,6,50,-2,6,54,1.05,"gold"),
      oval(-5,4,52,1.8,1.7,2.3,"gold"),oval(-5,5,53,1.4,1.2,1.3,"iv"),
      rod(1.7,6,50,1.7,6,54,.78,"sky"),
      box(-6.8,0,46,1,1,1.8,"deep"),box(0,7,46,1.2,.5,1.5,"cobalt"));
    // 明かり取りと地上扉にブリストル煉瓦の迫り元と半円アーチを積む。
    for (const [x,y,z] of [[-11,1,13],[-8,6,22],[-1,9,31],[-7,-3,36],[9,-5,17]]) {
      const nx = x/Math.hypot(x,y), ny = y/Math.hypot(x,y);
      p.push(box(x,y,z-.8,1.7,1.7,1.7,"redTile"),
        oval(x,y,z+.65,2,2,2,"redTile"),
        box(x+nx,y+ny,z-.8,1,1,1.2,"deepTeal"),
        oval(x+nx,y+ny,z+.45,1.2,1.2,1.4,"deepTeal"));
    }
    p.push(box(0,11,3,6,2,3,"iv"),oval(0,11,6,6,2,5,"iv"),
      box(0,13,3,5,1,3,"redTile"),oval(0,13,6,5.3,1.8,4.2,"redTile"),
      box(0,14,3,3,.5,3,"ink"),oval(0,14,6,3.4,.8,3,"ink"),
      box(0,13.5,11.3,3.2,1,.85,"slate"));
    return p;
  }

  // 丘の両側の宿舎。一方は奥行きのあるベランダ、もう一方は増築の妻屋根を持つ。
  function southernQuarters() {
    const p = [box(0,-5,2,29,18,2,"redTile"),box(0,-5,12,28,17,9,"iv"),
      box(0,17,2,30,6,2,"redTile"),box(0,18,4,30,6,1,"foam"),
      box(0,13,11,5,1,7,"deepTeal"),box(1,14,11,2,1,6,"sea"),
      box(0,22,19,32,1,1,"iv"),box(0,25,2,9,2,1.5,"tan"),box(0,27,1,10,1,1,"iv"),
      box(0,-5,21,32,21,1,"slate")];
    for (const x of [-27,-16,-6,6,16,27]) {
      p.push(box(x,22,11,1,1,7,"iv"),rod(x,22,15,x+3,22,19,1,"iv"),
        rod(x,22,15,x-3,22,19,1,"iv"));
    }
    for (const x of [-20,-10,10,20]) {
      p.push(box(x,13,13,3,1,4,"deepTeal"),box(x,14,13,1.2,.5,4,"ice"),
        box(x,-23,12,3,1,4,"steel"),box(x,-24,10,4,.6,.8,"sea"));
    }
    for (const y of [-15,-3,7]) p.push(box(-28,y,13,1,3,5,"deepTeal"),box(-29,y,14,1,1.3,4,"sky"),
      box(-29,y,8,1,4,.7,"sea"));
    for (let i=0;i<10;i++) {
      p.push(box(0,-5,22+i,32-i*1.69,20-i*1.87,.55,i%4===3 ? "foam" : "iv"));
    }
    for (let i=0;i<5;i++) p.push(box(0,24-2.7*i,19+i,32,1.6,.6,"foam"));
    p.push(rod(-17,-5,32,17,-5,32,1.1,"steel"),box(17,-11,30,2,2,4,"iv"),
      box(17,-11,34,3,3,.7,"redTile"),box(-17,22,8,11,1,.8,"iv"),box(17,22,8,11,1,.8,"iv"));
    return p;
  }
  function northernQuarters() {
    const p = [box(1,0,2,27,16,2,"redTile"),box(1,0,12,26,15,9,"foam"),
      box(1,15,10,4,1.2,7,"wood"),box(2,16,10,3,.6,6,"deep"),
      box(1,21,2,27,6,1.8,"apr"),box(1,26,3,27,1,1,"iv"),
      box(0,29,1,6,3,1,"tan"),box(1,0,21,29,18,.7,"steel")];
    for (let i=0;i<11;i++) {
      p.push(box(1,0,21+i,26,16-i*1.53,.6,"iv"),
        box(1,17-i*1.55,21+i,29,1,.6,"foam"),box(1,-17+i*1.55,21+i,29,1,.6,"ash"));
    }
    p.push(rod(-29,0,32,30,0,32,1,"steel"),box(-26,0,24,1,3,2,"sea"));
    for (const x of [-17,-8,11,21]) p.push(box(x,15,12,3,1,4,"deepTeal"),box(x,16,13,1.5,1,2.4,"sky"));
    for (const y of [-8,6]) p.push(box(-26,y,12,1,3,4,"cobalt"),box(-27,y,13,.6,1.8,3.6,"ice"),
      box(-27,y,8,.8,4,1,"wood"));
    for (const x of [-24,-10,7,24]) p.push(rod(x,25,4,x,25,17,1.25,"iv"));
    for (let i=0;i<4;i++) p.push(box(1,26-3*i,17+i,29,2,.6,"iv"));
    p.push(box(21,-20,8,10,7,8,"iv"),box(21,-20,1,10,7,1,"redTile"),
      box(21,-21,17,12,8,1,"steel"),box(21,-21,18,11,6,1,"foam"),
      box(12,-21,10,1.5,3,3.2,"deepTeal"),box(1,26,16,28,1,1,"sea"));
    return p;
  }
  const oilVault = [box(0,0,1,15,14,1,"redTile"), box(0,0,8,13,12,7,"iv"),
    oval(0,0,15,14,13,6,"ash"),box(0,12,7,5,1,6,"wood"),
    box(0,13,6,3.5,.8,5.6,"slate"),box(-13,0,11,1,3,2,"deep"),
    box(0,0,20,2,3,2,"steel"),box(-11,12,8,2,3,7,"tan"),box(11,12,8,2,3,7,"tan")];
  const shop = [box(0,0,2,19,15,2,"wood"),box(0,-4,11,18,11,8,"foam"),
    box(0,8,12,15,1,5,"deepTeal"),box(-8,9,11,5,1,2,"ice"),box(0,10,8,16,3,1,"wood"),
    box(0,9,6,17,1,2,"sea"),box(-18,-4,12,1,5,5,"cobalt"),
    box(-19,-5,12,.7,2,4,"sky"),box(-19,-5,6,.8,6,.9,"iv"),
    box(0,0,20,21,18,1,"redTile"),box(0,-3,22,20,14,1,"red"),
    box(0,-4,24,16,10,1,"red"),box(0,-4,26,12,6,1,"apr"),
    box(0,-4,28,8,2,1,"red"),box(0,-4,29,6,1,.6,"iv"),
    rod(-17,15,2,-17,15,20,1.25,"iv"),rod(17,15,2,17,15,20,1.25,"iv"),
    box(0,17,18,21,1,1,"iv"),box(0,18,17,7,1,2,"sky")];

  function marineShop() {
    const p = [box(0,0,1.6,31,20,1.6,"slate"),box(0,-2,13,30,16,10,"sea"),
      box(-11,15,11,13,1,10,"deepTeal"),box(-11,15,13,11,.8,7,"slate"),
      box(18,15,10,5,1,8,"wood"),box(18,16,11,4,.6,7,"deep"),
      box(0,-2,23.5,34,19,1,"slate"),box(6,19,19,27,5,1.2,"gold"),
      box(12,19,17,22,1,1,"iv"),box(10,-1,31,4,5,2,"steel")];
    for (let i=0;i<7;i++) p.push(box(0,-2,24+i,34,19-i*2.8,.55,"ash"));
    for (let y=-14;y<16;y+=8) p.push(box(-30,y,15,1,3,4,"deepTeal"),
      box(-31,y,15,.65,2,3,"ice"),box(-31,y,10,.5,3,.7,"foam"));
    for (const x of [-19,31]) p.push(rod(x,22,0,x,22,18,1.3,"iv"));
    for (const z of [8,12,16]) p.push(box(-11,16,z,10,.6,1,"steel"));
    p.push(box(4,15,13,5,1,4,"cobalt"),box(4,16,14,4,.7,2,"ice"),box(0,-2,31,34,1,.7,"foam"));
    return p;
  }
  const fuelIsland = [box(0,0,1,15,5,1,"ash"),
    box(-9,0,7,4,3,6,"red"),box(-9,0,12,5,4,4,"iv"),box(-9,4,13,3,.6,2,"deepTeal"),
    rod(-14,0,13,-17,2,6,1,"deep"),rod(-17,2,6,-13,3,3,1,"deep"),
    box(5,0,7,4,3,6,"sea"),box(5,0,12,5,4,4,"foam"),box(5,4,13,3,.6,2,"slate"),
    rod(11,0,13,14,2,5,1,"deep"),rod(14,2,5,10,3,3,1,"deep"),
    box(14,-2,8,1,1,8,"steel"),box(14,-2,17,3,2,2,"sun")];

  // 桟橋の板は桁で支え、外側の杭だけを水際より上まで通す。
  function landing() {
    const road = [box(0,-8,8,31,1.5,1.6,"wood"), box(0,8,8,31,1.5,1.6,"wood"),
      box(0,0,10,31,11,1.3,"tan")];
    for (let x=-28;x<=29;x+=6) {
      road.push(box(x,0,11,2,11,.6,x===8 || x===-22 ? "tan" : "clay"));
    }
    for (const x of [-18,19]) {
      road.push(rod(x,-9,0,x,-9,14,1.45,"wood"),rod(x,9,0,x,9,14,1.45,"wood"),
        box(x,0,7,1.4,11,1.4,"wood"));
    }
    const platform = [box(0,-10,8,33,1.2,1.4,"wood"),box(0,9,8,33,1.2,1.4,"wood"),
      box(0,0,10,33,14,1.2,"wood"),box(0,0,11,33,13,.5,"tan")];
    for (let x=-31;x<33;x+=4) platform.push(box(x,0,11.5,1.4,13,.6,"clay"));
    for (const x of [-31,-10,10,31]) {
      platform.push(rod(x,-11,0,x,-11,13,1.5,"wood"),rod(x,11,0,x,11,15,1.7,"wood"),
        rod(x,11,15,x,11,16,1.6,"foam"));
    }
    platform.push(box(-23,5,14,6,4,2,"ice"),box(-23,5,16,6,4,.6,"foam"),
      box(16,9,16,1,1,5,"wood"),box(25,9,16,1,1,5,"wood"),box(20.5,9,19,6,1,2,"sea"),
      "r -28 -12 10 3.3 1.2 y deep");
    return {road,platform};
  }

  // 係留状態の片マスト艇。青い覆いの中に帆を畳み、前後に支索を張る。
  function sloop() {
    const p = [oval(-2,0,3,29,9,4,"cobalt"),box(-11,0,5,15,9,2,"iv",2),
      oval(4,0,6,28,9,3.6,"iv"),oval(0,0,8,28,8,1.6,"tan"),
      box(-6,0,10,11,6,3,"foam",2),box(-8,0,12,9,6,1.7,"steel",1),
      box(-6,0,14,11,6,.8,"iv",1),box(-21,0,9,4,6,1,"sea"),
      rod(-5,0,10,-5,0,61,1,"iv"),rod(-14,0,42,3,0,42,.65,"steel"),
      rod(-5,0,60,31,0,8,.95,"steel"),rod(-5,0,60,-29,0,8,.97,"steel"),
      rod(-5,0,44,-14,8,8,.61,"steel"),rod(-5,0,44,-13,-8,8,.61,"steel"),
      rod(-6,0,19,-27,0,20,1.9,"cobalt"),rod(-5,0,20,-27,0,21,.8,"sky"),
      rod(30,0,6,32,0,10,1,"foam"),rod(31,0,8,35,0,1,.6,"wood")];
    for (const x of [-13,-6,1]) p.push(box(x,6,12,2,.5,1,"deepTeal"),box(x,-6,12,2,.5,1,"deepTeal"));
    for (const sign of [-1,1]) {
      p.push(rod(-26,sign*8,8,-26,sign*8,12,.75,"steel"),
        rod(-26,sign*8,12,-16,sign*8,12,.7,"steel"),
        rod(-23,sign*6,11,-23,sign*6,16,1,"steel"));
    }
    p.push(box(-22,0,17,5,7,.8,"sky"),oval(35,0,2,1.8,1.8,2,"iv"));
    return p;
  }
  const sailingCat = [
    oval(1,-11,3,31,5,4,"foam"),oval(1,11,3,31,5,4,"iv"),box(-6,0,7,19,14,1.6,"foam"),
    box(19,0,7,6,10,.8,"tan"),box(26,0,8,.8,13,1,"steel"),
    rod(-26,-11,5,28,-11,6,2,"iv"),rod(-26,11,5,28,11,6,2,"iv"),
    rod(-20,-15,4,7,-15,4,.9,"sea"),rod(-20,15,4,7,15,4,.9,"sea"),
    box(-3,0,11,12,11,3,"deepTeal",2),box(-4,0,14,13,12,1,"iv",1),
    box(-18,0,14,7,12,1,"ice"),box(-18,0,15,5,10,.8,"cobalt"),
    rod(-22,-10,7,-22,-10,14,.8,"steel"),rod(-22,10,7,-22,10,14,.8,"steel"),
    box(-3,11,11,.8,1,3,"foam"),box(-3,-11,11,.8,1,3,"foam"),
    rod(4,0,14,4,0,57,1,"steel"),rod(4,0,55,30,0,8,1.03,"iv"),rod(4,0,54,-20,10,14,1,"iv"),
    rod(4,0,45,-23,-10,14,.94,"steel"),rod(4,-9,37,4,9,37,.7,"foam"),
    rod(3,0,19,-23,0,19,1.4,"red"),rod(3,0,20,-21,0,20,.9,"apr"),
    oval(-28,0,5,4,8,2,"ash"),oval(-28,0,7,3,6,1,"steel"),
    rod(27,11,8,34,14,1,.85,"tan"),oval(34,14,2,1.7,2,2,"foam")
  ];
  const launch = [oval(0,0,3,29,9,4,"sea"),box(-12,0,5,14,9,3,"sea",2),
    oval(6,0,7,26,9,3,"foam"),box(-12,0,8,14,9,1,"iv",1),box(-11,0,9,12,7,.8,"tan"),
    box(0,0,12,7,6,3,"cobalt",1),box(0,0,14,5,5,2,"steel"),box(-3,0,10,4,5,1,"iv"),
    rod(6,-5,9,2,-5,18,1,"steel"),rod(6,5,9,2,5,18,1,"steel"),
    rod(-10,5,9,-9,5,18,1,"steel"),rod(-10,-5,9,-9,-5,18,1,"steel"),
    box(-3,0,19,10,7,1,"sky"),box(-3,0,20,9,6,.7,"ice"),
    box(-29,-3,6,3,2,4,"deep"),box(-29,3,6,3,2,4,"slate"),rod(-5,0,19,-11,0,27,.7,"iv"),
    rod(-21,-9,8,-27,-24,10,.85,"tan"),rod(16,-7,9,21,-24,10,.85,"tan"),
    rod(20,6,9,30,1,11,.9,"steel"),rod(20,-6,9,30,0,11,.9,"steel")];
  const runabout = [oval(1,0,3,23,9,4,"redTile"),box(-8,0,5,12,9,2,"red",2),oval(5,0,6,21,9,2.5,"iv"),
    box(-10,0,7,9,7,1,"wood"),box(-13,0,8,3,7,1.4,"ash"),box(1,0,9,6,6,2.8,"iv",2),
    box(4,0,11,1,5,2,"ice"),box(-1,0,9,3,5,2,"sky"),box(-21,0,6,2,3.5,4,"deep"),
    rod(-13,7,7,-12,6,16,.9,"foam"),rod(-13,-7,7,-12,-6,16,.9,"foam"),
    rod(-4,7,7,-7,6,16,1,"steel"),rod(-4,-7,7,-7,-6,16,1,"steel"),box(-10,0,16,6,8,1,"cobalt"),
    rod(-14,7,7,-22,21,10,.85,"tan"),rod(15,7,8,24,21,10,.85,"tan")];
  function interIslandBoat() {
    const p = [oval(1,0,3,32,10,4,"deepTeal"),box(-11,0,6,16,10,3,"cobalt",2),
      oval(4,0,7,30,10,3.7,"sky"),box(-7,0,9,21,10,1.3,"iv",1),oval(10,0,10,22,9,1.6,"foam"),
      box(-1,0,14,18,9,4,"foam"),box(-1,0,16,18.6,9.4,2.4,"deepTeal"),
      box(-2,0,19,20,10,1,"iv"),box(-5,0,20,17,9,.8,"sea"),
      box(10,0,22,5,5,2,"steel",1),box(11,0,24,5,5,.8,"iv"),rod(-3,0,20,-3,0,27,.8,"steel"),
      box(-29,4,8,3,2,4,"slate"),box(-29,-4,8,3,2,4,"deep"),
      rod(7,-10,11,11,-19,13,.8,"tan"),rod(-25,-9,10,-30,-19,12,.85,"tan"),
      rod(20,-7,11,32,0,14,.8,"iv"),rod(20,7,11,32,0,14,.8,"iv")];
    for (const x of [-15,-9,-3,3,9,15]) p.push(box(x,9,16,.7,1,2.6,"iv"),box(x,-9,16,.7,1,2.6,"iv"));
    p.push(box(-8,10,13,3,.7,4,"wood"),box(-8,11,14,2,.6,3,"deepTeal"),
      "r 6 10 12 2 1 y red",box(18,-4,16,1,2.6,1.7,"sky"));
    return p;
  }
  const dinghy = [oval(0,0,2,16,7,2.8,"steel"),oval(0,0,4,16,7,2,"foam"),
    oval(0,0,5,13,5,1.9,"sea"),box(-5,0,5,1.4,6,.8,"tan"),box(5,0,5,1.4,6,.8,"tan"),
    box(-15,0,5,2,2,3,"deep"),rod(-10,4,6,9,-4,6,.9,"wood"),rod(12,-3,4,19,-25,10,.9,"tan")];
  const buoy = [oval(0,0,3,5,5,4,"foam"),taper(0,0,5,1.5,4,3.5,1,"sky"),rod(0,0,6,0,0,9,1,"steel")];
  const channelCan = [taper(0,0,0,4,6,5,1,"deepTeal"),taper(0,0,4,9,4,4,1,"sea"),taper(0,0,9,2,4.2,4.2,1,"iv")];
  const channelNun = [taper(0,0,0,3,6,6,1,"redTile"),taper(0,0,3,10,6,1,1,"red"),
    rod(0,0,7,0,0,15,.9,"iv"),taper(0,0,14,4,3,.5,1,"red")];

  const harbourDinghy = [oval(-2,0,3,19,8,3,"tea"),oval(4,0,4,18,7,3,"sun"),
    box(-11,0,5,8,7,1,"iv",1),oval(1,0,6,19,8,1,"iv"),oval(-1,0,6,16,6,1,"wood"),
    box(-10,0,7,2,6,1,"tan"),box(0,0,7,1.6,6,.7,"iv"),box(10,0,7,2,5,.75,"tan"),
    rod(-11,-6,8,12,6,8,.9,"clay"),rod(-8,7,8,8,-6,8,.9,"tan"),
    rod(19,0,5,30,2,1,.65,"wood"),oval(31,2,2,3,3,3,"foam")];

  // 海風で曲がる幹と、中肋の弧に沿って垂れ下がる葉。
  function frond(p,x,y,z,dx,dy,peak,tip,m) {
    const ax=x+dx*.43, ay=y+dy*.43, bx=x+dx*.78, by=y+dy*.78;
    const curve=z+peak, end=z+tip;
    p.push(rod(x,y,z,ax,ay,curve,2.2,m),rod(ax,ay,curve,bx,by,curve-2,2.6,m),
      rod(bx,by,curve-2,x+dx,y+dy,end,1.45,m));
    const len=Math.hypot(dx,dy);
    for (const wing of [-1,1]) {
      const sx=-wing*dy/len, sy=wing*dx/len;
      p.push(rod(ax,ay,curve,ax+sx*3.6+dx*.18,ay+sy*3.6+dy*.18,curve-4,1.6,m),
        rod(bx,by,curve-2,bx+sx*2.6+dx*.11,by+sy*2.6+dy*.11,curve-6,1.4,m));
    }
  }
  function highPalm() {
    const p=[taper(0,0,0,7,4,3,1,"wood"),rod(0,0,5,1,1,22,2.6,"wood"),
      rod(1,1,22,-5,3,43,2.4,"tan"),oval(-5,3,42,5,5,4,"moss")];
    for (const line of [[-23,-8,3,-7,"moss"],[-16,15,6,-5,"lime"],[6,23,3,-7,"moss"],
      [25,8,7,1,"lime"],[21,-12,5,-4,"moss"],[5,-22,9,3,"lime"],[-9,-16,11,7,"moss"],
      [13,8,12,8,"lime"],[-14,-1,7,3,"lime"],[-5,17,4,-9,"moss"]])
      frond(p,-5,3,44,...line);
    p.push(oval(-8,5,42,2,2,2.5,"sun"),oval(-4,7,40,2.5,2,2.5,"tea"));
    return p;
  }
  function bentPalm() {
    const p=[rod(0,0,0,6,1,9,3.2,"wood"),rod(6,1,9,13,1,19,2.8,"wood"),
      rod(13,1,19,15,0,33,2.4,"tan"),oval(15,0,33,5,4,4,"wood")];
    for (const line of [[-25,-10,6,-4,"moss"],[-8,17,5,-7,"moss"],[9,23,3,-6,"lime"],
      [16,12,7,-3,"moss"],[12,-18,5,-4,"lime"],[1,-24,7,3,"moss"],[-13,-13,11,9,"lime"],
      [-22,9,7,2,"lime"],[-8,-4,12,12,"moss"]]) frond(p,15,0,34,...line);
    p.push(oval(15,5,32,2.5,2,3,"gold"),oval(18,3,31,2,2,3,"tea"),
      oval(-4,5,3,10,6,4,"moss"),oval(4,-4,5,9,9,5,"lime"));
    return p;
  }
  function fanPalm() {
    const p=[rod(0,0,0,-5,-2,17,3,"tan"),rod(6,0,0,12,2,10,2.8,"wood"),
      oval(-7,0,6,10,8,6,"moss")];
    frond(p,-5,-2,17,-16,-5,6,-1,"lime");
    frond(p,-5,-2,17,-5,-16,6,4,"moss");
    frond(p,-5,-2,17,10,-15,10,8,"lime");
    frond(p,-5,-2,17,8,10,9,1,"lime");
    frond(p,-5,-2,17,-13,15,4,-3,"moss");
    frond(p,12,2,10,14,6,3,-2,"moss");
    frond(p,12,2,10,5,-11,9,4,"lime");
    frond(p,12,2,10,-2,13,6,1,"lime");
    return p;
  }
  const seaGrape = [rod(-3,1,0,-8,0,12,3,"wood"),rod(-3,0,6,14,3,18,2,"wood"),
    oval(-15,0,12,14,11,10,"moss"),oval(1,-8,15,18,13,11,"moss"),
    oval(14,5,18,15,12,10,"moss"),oval(-7,8,20,14,9,9,"lime"),
    oval(9,6,25,9,8,6,"lime"),oval(-12,-8,22,8,7,7,"moss"),
    oval(-19,4,17,6,8,4,"lime"),oval(23,3,21,6,6,5,"moss")];
  const seaHedge = [oval(-13,-2,8,18,11,8,"moss"),oval(9,4,8,18,13,8,"moss"),
    oval(21,-3,9,12,10,8,"lime"),oval(-16,3,13,13,11,7,"lime"),oval(-1,-5,13,10,9,10,"moss"),
    oval(5,6,15,9,8,6,"lime"),oval(25,5,6,8,7,5,"moss")];
  const almond = [rod(0,0,0,-5,1,27,3,"wood"),rod(-2,0,13,14,-3,24,2,"wood"),
    rod(-5,0,21,-20,1,27,2,"wood"),oval(-16,1,25,18,13,7,"moss"),
    oval(13,-4,26,19,12,8,"moss"),oval(4,7,31,22,15,8,"moss"),
    oval(-6,-1,38,17,14,7,"lime"),oval(-17,5,34,10,8,6,"moss"),
    oval(12,3,34,9,9,5,"lime")];
  const strand = [oval(-9,0,3,12,8,4,"moss"),oval(9,3,4,10,8,4,"lime"),
    rod(-4,-2,2,-10,2,10,1.3,"lime"),rod(-3,0,2,0,4,13,1.5,"moss"),
    rod(0,1,2,8,-3,12,1.3,"lime"),rod(11,0,2,17,3,9,1.2,"moss"),oval(1,-3,5,7,5,4,"lime")];
  const coralStone = [oval(-8,2,3,10,8,5,"tan"),oval(3,0,6,9,10,8,"ash"),
    oval(12,5,4,8,9,6,"tan"),oval(-2,6,2,8,6,4,"iv"),oval(13,-6,2,5,5,4,"ash")];
  const bollards = [taper(-9,0,0,10,2.6,2.5,1,"wood"),taper(-9,0,9,2,2.8,2.8,1,"iv"),
    taper(8,0,0,8,2.4,2.4,1,"wood"),taper(8,0,7,2,2.6,2.6,1,"foam"),
    rod(-8,0,8,0,1,5,.85,"tan"),rod(0,1,5,8,0,7,.85,"tan")];

  const bloom = [oval(-10,1,5,14,9,6,"moss"),oval(6,0,8,13,10,8,"moss"),
    oval(17,3,6,10,8,6,"lime"),oval(1,4,13,7,5,4,"berry"),oval(-7,6,10,5,5,4,"pink"),
    oval(6,-3,15,8,5,4,"pink"),oval(13,2,11,5,5,5,"berry"),oval(-14,-2,10,4,5,3,"gum")];
  const lattice = [box(0,0,4,29,1,1,"iv"),box(0,0,10,29,1,1,"iv")];
  for (let x=-28;x<=28;x+=4) lattice.push(box(x,0,7,1.2,1.5,6,"foam"),taper(x,0,13,2,1.5,.2,1,"foam"));
  lattice.push(oval(-14,1,7,14,7,6,"moss"),oval(-5,-3,11,10,8,7,"moss"),
    oval(-4,1,16,7,5,4,"pink"),oval(-14,4,12,5,5,4,"gum"));

  const terrain = lightstationGround(), fort = elbowReef(), dock = landing();
  const scenery = {
    keeperSouth:southernQuarters(), keeperNorth:northernQuarters(), oilStore:oilVault,
    repairHall:marineShop(), pumps:fuelIsland, pierShop:shop,
    landingSpan:dock.road, pontoon:dock.platform, mooringPosts:bollards,
    cutter:sloop(), catamaran:sailingCat, blueTop:launch, outboard:runabout,
    harbourLaunch:interIslandBoat(), tender:dinghy, harbourDinghy, buoy, portCan:channelCan, starboardNun:channelNun,
    coconut:highPalm(), lean:bentPalm(), fan:fanPalm(), grape:seaGrape, hedge:seaHedge,
    almond, vine:strand, stone:coralStone, bloom, lattice
  };
  const placements = [
    ["keeperSouth",126,350,1.83], ["keeperNorth",239,-266,1.67], ["oilStore",70,-228,1.42],
    ["pierShop",387,338,1.49,90], ["repairHall",377,-406,1.42], ["pumps",636,-463,1.09],
    ["landingSpan",1056,91,1.56,90], ["landingSpan",1152,91,1.56,90], ["pontoon",1220,91,1.55],
    ["harbourLaunch",1267,93,1.55], ["cutter",840,-406,1.72,100], ["blueTop",689,-433,1.44],
    ["outboard",479,489,1.49,90], ["tender",609,593,1.5], ["catamaran",750,495,1.78,77],
    ["harbourDinghy",1025,264,1.4,62], ["buoy",949,391,1.43], ["buoy",852,352,1.3], ["buoy",493,611,1],
    ["buoy",772,-545,1.36], ["portCan",994,-315,1.2], ["starboardNun",631,-648,1.22],
    ["mooringPosts",648,-392,1], ["mooringPosts",560,498,1.02], ["mooringPosts",559,656,1.05],
    ["coconut",-90,126,1.36,89], ["almond",-114,147,1.55], ["grape",-134,-5,1.44,50],
    ["fan",-96,228,1.39,-10], ["hedge",-63,208,1.26,83], ["vine",-31,181,1.2,6], ["grape",-51,99,1.39,4],
    ["hedge",-68,10,1.01,-39], ["lean",-113,-70,1.22,113], ["grape",-24,-165,1.03,98],
    ["fan",-4,-209,1.25,127], ["coconut",11,281,1.62,110], ["grape",36,317,1.51,63], ["almond",43,410,1.37,80],
    ["vine",142,264,1.2,-21], ["fan",83,250,1.06,84], ["hedge",173,256,0.93,110],
    ["coconut",216,419,1.39,158], ["grape",103,477,1.64,-34], ["fan",174,518,1.44,55], ["grape",252,486,1.4],
    ["bloom",359,410,0.87,45], ["lean",251,583,1.49,58], ["hedge",166,593,1.5,20], ["almond",250,654,1.59,72],
    ["coconut",352,688,1.48,93], ["lean",448,353,1.21,-15], ["vine",314,271,1.27,25], ["hedge",489,278,1.09,75],
    ["vine",567,258,1.12,56], ["fan",612,271,0.89,26], ["vine",731,240,1.03,60], ["stone",377,480,1.06,43],
    ["stone",364,599,1.23,-6], ["stone",522,345,1.03,76], ["fan",136,-243,1.25], ["vine",202,-214,1.15,90],
    ["lean",118,-308,1.22,40], ["grape",188,-337,1.24,42], ["coconut",351,-251,1.38,115], ["hedge",356,-326,1.04,76],
    ["grape",240,-414,1.3,87], ["fan",389,-243,1.21,24], ["almond",481,-297,1.29,130],
    ["lean",567,-264,1.47,39], ["hedge",642,-228,1.06,107], ["vine",714,-239,1.28,48],
    ["fan",819,-218,0.88,51], ["stone",468,-503,0.93,40], ["stone",500,-366,1.12], ["bloom",62,275,1.36,-24],
    ["lattice",127,425,1.3,90], ["bloom",576,-222,1.19,98], ["vine",211,526,1.15,2], ["vine",187,619,1,16],
    ["grape",272,719,1.41,17], ["grape",148,682,1.44,125], ["vine",306,614,1.12,12],
    ["fan",363,766,1.46,18], ["bloom",137,-211,0.8,100], ["vine",915,-207,1.05,88],
  ];

  function harbourGlints(ctx,view,time,ground) {
    if (time==null) return;
    const mask = ground.waterMask(ctx,view), dot = fieldSeaPixel(view,mask);
    const w = view.width, h = view.height, scale = view.scale;
    ctx.save();
    ctx.fillStyle="#e6fff3";
    const step=3.5*scale;
    for (let row=0,top=0;top<h;row++) {
      const bottom = Math.min(h,Math.round((row+1)*step)), y = (top+bottom)>>1;
      const line = y/scale, swell = line*.57-time*1.58;
      const interval = 44+12*Math.sin(line*.3), drift = time*16+16*Math.sin(swell*.36);
      // 同じ波頭の中で、細い光の切れ端だけが横へ流れていく。
      for (let col=0,left=0;left<w;col++) {
        const right = Math.min(w,Math.round((col+1)*step)), x = (left+right)>>1;
        left=right;
        if (!mask[y*w+x]) continue;
        const side = x/scale;
        if ((side+drift)%interval>14 || Math.sin(swell+side*.046)<.94) continue;
        ctx.globalAlpha=.23+.14*Math.sin(side*.11+time*2.1);
        dot(ctx,x,y);
      }
      top=bottom;
    }
    ctx.restore();
  }

  registerRegionalField(withJapanFortEntrance({
    country:"latam", id:26, place:"バハマ", key:"elbow-reef",
    name:"エルボー・リーフ灯台とホープタウン港",
    site:"アバコ諸島エルボー・ケイ　ホープタウン港の西岸",
    landmark:"エルボー・リーフ灯台",
    description:"ホープタウン港で船を降りると、ヤシの木の間から赤と白のしま模様の灯台が見える。丘の上からは、青緑色の入り江に並ぶヨットのマストを見渡せる。",
    sources:[
      ["バハマ観光省｜海から見える赤白の横帯と昼間の見え方","https://www.bahamas.com/experiences/elbow-reef-lighthouse"],
      ["国際航路標識機関｜二層の灯室、鋳鉄支柱12本と風見","https://heritage.iala.int/lighthouses/elbow-reef-lighthouse/"],
      ["The Lighthouse Directory｜円塔の寸法、灯室の白と金属屋根の灰色","https://ibiblio.org/lighthouse/bhs.htm"],
      ["Hope Town Guide｜丘と灯火の高さ、油庫・倉庫・炊事棟","https://www.hopetownguide.com/lighthouse"],
      ["Historical Marker Database｜2024年11月の入口と銘板、両マリーナの位置","https://www.hmdb.org/m.asp?m=262061"],
      ["Rolling Harbour Abaco｜桟橋から入口までの写真記録と塔身の段","https://rollingharbour.com/lighthouses/elbow-reef-hope-town/kindred-spirit/"],
      ["Elbow Reef Lighthouse Society｜宿舎二棟と付属棟の構成","https://www.elbowreeflighthousesociety.com/history"],
      ["Elbow Reef Lighthouse Society｜2020年の新桟橋完成報告","https://www.elbowreeflighthousesociety.com/post/not-on-our-watch"],
      ["Elbow Reef Lighthouse Society｜灯塔外部の修復部位と2023年の記念式典","https://www.elbowreeflighthousesociety.com/afcpgrant"],
      ["IYBA Compass 2020年秋号｜港から丘へ続く小径、白壁と屋根、椰子の写真","https://iyba.org/upload/compass/tykAfFABa4IxBXXX.pdf#page=40"],
      ["Bahamas Air Tours｜ホープタウンの港岸、北のマリーナと南の船着き場の配置図","https://www.bahamasairtours.com/wp-content/uploads/2019/04/Bahamas-Travel-Guide-Book-2019.pdf#page=38"],
      ["NGA Sailing Directions 147｜港を囲む浅瀬と西岸の灯台、博物館の写真","https://msi.nga.mil/api/publications/download?key=16694491%2FSFH00000%2FPub147bk.pdf#page=28"],
      ["Bluewater Cruising Currents｜灯塔から見下ろした港の色、係留船と木立の写真","https://currents.bluewatercruising.org/wp-content/uploads/kalins-pdf/Currents%20February%202019.pdf#page=36"],
      ["バハマ観光省｜空撮での灯台、密な緑と停泊地の前後関係","https://tempo.cdn.tambourine.com/bmot-eblast-only/media/bmot-flyer-honeymoonitinerary-abaco-v2-links-66a2abdb54f48.pdf#page=2"],
      ["Waterway Guide｜丘の下の専用桟橋と売店","https://www.waterwayguide.com/knowledge-center/news-post/12089/climb-the-iconic-elbow-cay-lighthouse"],
      ["Lighthouse Marina｜再建後の給油桟橋、船具店と機関整備","https://www.htlighthousemarina.com/"],
      ["Hope Town Inn & Marina｜南の枝桟橋、センターコンソール艇とヨットの係留","https://hopetownmarina.com/marina/"],
      ["Hope Town Inn & Marina｜西岸の徒歩経路と港越しの眺め","https://hopetownmarina.com/explore/"],
      ["New Morning｜エルボー・ケイ北部のハマベブドウ、ヤシと浜へ下る道","https://newmorningretreat.com/"],
      ["BoatView｜港口の浅さと赤緑の航路標識","https://www.boatview.io/en/poi/13184/hope-town"],
      ["Islands｜ホープタウンで垣根や家を彩るブーゲンビリア","https://www.islands.com/1740999/idyllic-under-radar-bahama-island-hope-town-elbow-cay-abacos-world-last-hand-cranked-lighthouse/"],
      ["Boat Almanac｜バハマの側方標識と海からの入港方向","https://boatalmanac.com/cruising/bahamas/"],
      ["IALA R1001 第2版 表2｜B地域の右舷側の円錐と左舷側の円筒","https://www.iala.int/content/uploads/2022/05/C75-10.3.7-Revised-Recommendation-R1001-Ed2.0-The-IALA-Maritime-Buoyage-System-June-2022.pdf#page=10"],
      ["BOOTE｜イーグル・ロックから灯台を右に見て進む入港記録","https://www.boote-magazin.de/en/voyage-hope-in-your-heart-cruising-in-the-north-of-the-bahamas/"],
      ["バハマ証券委員会 年報2019｜灯台保存会の写真に見る地上入口と採光窓","https://scb.gov.bs/wp-content/uploads/2020/07/SCB-ANNUAL-REPORT-2019.pdf#page=82"],
      ["There Goes Gravity｜灯台の扉と採光窓に使ったブリストルれんが","https://theregoesgravity.net/travel/elbow-reef-lighthouse/"]
    ],
    terrain, fort, fortScale,
    build(art,{renderer,model,stamp,sceneryFrame}) {
      const ground = terrain.build(renderer,art.camera);
      const scene = createFieldScenery(ground,sceneryFrame,terrain.color,art.camera.pitch);
      model("elbowReef",fort,heading);
      for (const [label,parts] of Object.entries(scenery)) {
        model(label,parts,heading,label==="landingSpan" || label==="pontoon");
      }
      for (const [label,u,v,size,angle=0] of placements) scene.place(label,u,v,size,heading+angle);
      return {
        ...scene, terrain:ground, name:this.name, description:this.description, hasMotion:true,
        paintMotion(ctx,view,time) { harbourGlints(ctx,view,time,ground); },
        drawEnemyFort(ctx,x,y,scale) { stamp(ctx,"elbowReef",x,y,fortScale*scale); }
      };
    }
  },14.5*fortScale+6));
})();
