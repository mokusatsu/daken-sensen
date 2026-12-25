"use strict";

(() => {
  const heading = battleArt.camera.heading, court = 35, fortScale = 1.72;
  const box = (x, y, z, rx, ry, rz, material, round = 0) =>
    `b ${x} ${y} ${z} ${rx} ${ry} ${rz} ${round} ${material}`;
  const oval = (x, y, z, rx, ry, rz, material) => `e ${x} ${y} ${z} ${rx} ${ry} ${rz} ${material}`;
  const rod = (x, y, z, ex, ey, ez, radius, material) =>
    `l ${x} ${y} ${z} ${ex} ${ey} ${ez} ${radius} ${material}`;
  const taper = (x, y, z, height, lower, upper, depth, material) =>
    `t ${x} ${y} ${z} ${height} ${lower} ${upper} ${depth} ${material}`;
  const yaw = heading * Math.PI / 180, sine = Math.sin(yaw), cosine = Math.cos(yaw);
  const area = (material, points, level = court, edge = 2) => ({shape: "area", material, points, level, edge});
  const worldArea = (material, points, level = court, edge = 2) => area(material,
    points.map(([u, v]) => [-(u - 500) * sine - v * cosine, (u - 500) * cosine - v * sine]), level, edge);

  function hippedRoof(parts, width, depth, base, rise, material) {
    for (let i = 0; i < 6; i++) {
      const t = i / 6;
      parts.push(box(0, 0, base + rise * (i + .5) / 6,
        width * (1 - .15 * t), depth * (1 - .61 * t), rise / 12 + .3, material));
    }
  }

  function archedWindow(parts, x, y, z, wide, high, front, trim = "iv") {
    parts.push(
      box(x, y, z + high / 2, wide / 2 + .8, .62, high / 2 + .9, trim),
      box(x, y + front * .32, z + high / 2, wide / 2, .5, high / 2, "glass"),
      oval(x, y + front * .36, z + high, wide / 2, .52, wide / 2, "glass"),
      box(x, y + front * .55, z + high / 2, .35, .27, high / 2 + .1, trim),
      box(x, y + front * .6, z - .25, wide / 2 + .95, .28, .35, trim)
    );
  }

  function chreliBath() {
    const parts = [];
    const block = (x0, x1, y0, y1, z0, z1, material) => parts.push(box(
      (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2,
      (x1 - x0) / 2, (y1 - y0) / 2, (z1 - z0) / 2, material
    ));
    // 彩色した門は奥の浴室棟より高く、中央の敷居から奥へ通路を残す。
    block(-29,29,-31,-9,0,15,"clay");
    block(-30,30,-32,-8,15,16,"tan");
    for (const x of [-18,0,18]) {
      parts.push(oval(x,-21,16,8,9,7,"clay"),oval(x,-21,23,2,2,1,"iv"));
    }
    block(-7,7,-10,-8,0,19,"ink");
    for (const sign of [-1,1]) {
      const wing = (a,b,...rest) => block(...(sign>0 ? [a,b] : [-b,-a]),...rest);
      wing(7,29,-12,-4,0,23,"deep");
      wing(7,29,-12,-3,0,2,"ash");
      wing(8,28,-13,-3,22,23,"iv");
      wing(8,28,-13,-3,24,24,"sea");
      for (const x of [15,22]) {
        wing(x-3,x+3,-4,-3,3,20,"sea");
        for(const z of [4,13]){
          wing(x-2,x+2,-3,-2,z,z+5,"iv");
          wing(x-1,x+1,-2,-2,z,z+5,"deep");
          wing(x,x,-2,-2,z+1,z+4,"glass");
          wing(x-1,x+1,-2,-2,z+6,z+6,"gold");
        }
      }
      for (const y of [-15,-25]) {
        block(sign*30,sign*30,y-3,y+3,3,13,"tan");
        block(sign*30,sign*30,y-2,y+2,4,12,"wood");
        block(sign*30,sign*30,y-1,y+1,5,11,"deep");
      }
      wing(7,12,-10,-1,0,31,"deep");
      wing(8,9,-2,0,1,29,"iv");
      wing(11,11,-1,0,2,30,"sea");
      for (let z=3;z<30;z+=4) wing(11,11,0,0,z,z,"gold");
      for (let z=13;z<=25;z++) {
        const gap=Math.round(7*(1-((z-13)/12)**1.65));
        wing(gap,10,-9,-1,z,z,"deep");
        wing(gap,gap+1,-1,0,z,z,"sea");
        wing(gap+2,gap+2,0,0,z,z,"iv");
      }
      const x=sign*28;
      for(const [z,h,r,col] of [[0,3,4,"ash"],[3,22,3.5,"sea"],[10,1,4,"iv"],[23,2,4,"gold"],
          [25,3,4.6,"deep"],[28,1,5,"iv"],[29,5,3,"sea"],[34,1,4,"gold"]]){
        parts.push(taper(x,-5,z,h,r,r,1,col));
      }
      parts.push(oval(x,-5,35,3.8,3.8,4,"deep"),rod(x,-5,38,x,-5,41,.7,"gold"));
    }
    block(-12,12,-10,-1,26,31,"deep");
    block(-9,9,-1,0,29,29,"iv");
    for(let x=-6;x<=6;x+=3)block(x,x,0,0,27,27,"gold");
    block(-13,13,-11,0,31,32,"sea");
    block(-13,13,-11,0,33,33,"iv");
    return parts;
  }

  function bathDome(radius=14,wall="clay",roof="clay") {
    return [box(0,0,1,radius+1,radius+1,1.5,wall),
      oval(0,0,2,radius,radius,radius*.86,roof),
      taper(0,0,13*radius/14,3*radius/14,4,3,1,"tan"),
      oval(0,0,16*radius/14,3,3,1,"deep")];
  }
  function oldTownHouse(width, depth, height, wall, roof, trim, balcony) {
    const parts = [
      box(0, 0, 1.2, width + .8, depth + .8, 1.2, "ash"),
      box(0, 0, height / 2 + 1.3, width, depth, height / 2, wall),
      box(0, 0, 8.3, width + .9, depth + .9, .7, trim),
      box(0, 0, height - .8, width + 1, depth + 1, .75, trim)
    ];
    hippedRoof(parts, width + 1.2, depth + 1.2, height + .5, 8.5, roof);
    for (const face of [-1, 1]) {
      for (let i = 0; i < 3; i++) {
        const x = -width + (i + .5) * width * 2 / 3;
        archedWindow(parts, x, face * (depth + .15), 12.4, 4.5, 6.1, face, trim);
        if (height > 27) archedWindow(parts, x, face * (depth + .15), 22.8, 4.2, 5.7, face, trim);
      }
      parts.push(box(0, face * (depth + .3), 4.8, 3.8, .62, 4.8, "deep"));
    }
    if (balcony) {
      for (const face of [-1, 1]) {
        parts.push(box(0, face * (depth + 1.4), 19.2, width - 1.2, 2, .75, "wood"));
        for (let x = -width + 2; x < width; x += 3.3) {
          parts.push(rod(x, face * (depth + 2.65), 19.7, x, face * (depth + 2.65), 23.8, .34, "wood"));
        }
        parts.push(rod(-width + 1, face * (depth + 2.65), 23.7, width - 1, face * (depth + 2.65), 23.7, .34, "wood"));
      }
    }
    return parts;
  }

  function arcadeHouse() {
    const parts = oldTownHouse(17, 10, 31, "tea", "slate", "iv", true);
    for (const x of [-11, 0, 11]) {
      parts.push(box(x, 10.55, 6.3, 2.2, .65, 6.3, "iv"));
      parts.push(oval(x, 11.1, 11.2, 2.2, .55, 2.2, "deep"));
    }
    return parts;
  }

  function retainingWall() {
    return [
      box(0, 0, 5, 20, 2.2, 5, "ash"), box(0, 0, 10.6, 21, 2.7, 1.1, "iv"),
      ...[-14, -7, 0, 7, 14].map(x => box(x, 0, 13, 2.1, 2.7, 2.2, "ash"))
    ];
  }

  function rockShelf() {
    return [
      box(0, 0, 4, 19, 11, 4, "ash"), box(-3, 1, 8.6, 16, 9, 2.2, "slate"),
      oval(-10, -4, 12, 10, 8, 5, "ash"), oval(8, 4, 14, 12, 8, 6, "slate"),
      oval(1, -5, 18, 10, 8, 5, "ash")
    ];
  }

  function shrub() {
    return [
      oval(-5, 1, 4, 7, 6, 4, "moss"), oval(4, -3, 5, 8, 6, 5, "moss"),
      oval(2, 5, 6, 6, 6, 4.5, "lime")
    ];
  }

  const bank = [[-250,-510],[370,-420],[625,-357],[827,-341],[1050,-396],[1410,-610]];
  const slope = [[-290,334],[18,310],[180,408],[396,436],[513,341],[685,369],[863,435],[1250,417]];
  const shift = (line, dv) => line.map(([u,v])=>[u,v+dv]);
  function district() {
    const layers=[];
    const patch=(mat,pts,z=court)=>layers.push(worldArea(mat,pts,z));
    function path(mat,width,pts,z=court){
      layers.push({...worldArea(mat,pts,z),shape:"line",width});
    }
    patch("grass",[[-540,-850],[1700,-850],[1700,1250],[-540,1250]]);
    patch("river",[...bank,[1450,-1150],[-290,-1150]],14);
    path("riverbank",8,bank,29);
    path("riverwalk",24,shift(bank,32));
    path("brick",5,shift(bank,58));
    patch("paving",[[-230,-214],[0,-282],[261,-267],[492,-226],[786,-251],[992,-190],
      [1150,55],[1064,213],[862,281],[659,210],[492,263],[292,230],[113,267],[-210,170]]);
    // 上下の段丘はそれぞれ岩の法面、草の天端、家並みの順で重ねる。
    for(const [dv,z] of [[0,58],[151,86],[329,117]]){
      const line=shift(slope,dv);
      patch("rock",[...line,[1290,1320],[-310,1320]],z-12);
      patch("grove",[...shift(line,19),[1290,1300],[-310,1300]],z);
      path("brick",23,shift(line,61),z);
      path("stoneLane",13,shift(line,62),z);
    }
    const road=[[-357,110],[-95,98],[10,66],[155,43],[284,8],[389,2],[606,62],[733,61],[877,14],[1094,-28],[1387,-220]];
    const cross=[[338,-330],[330,-207],[386,-107],[383,32],[320,127],[153,289],[80,305],[-40,260],[-244,248]];
    const quay=[[804,-308],[752,-189],[753,-15],[797,143],[945,259],[1200,349]];
    for(const [line,width] of [[road,43],[cross,25],[quay,26],[shift(slope,-40),15],[shift(bank,104),19]]){
      path("kerb",width+6,line);
      path("cobble",width,line);
      path("stoneLane",width-7,line);
    }
    path("paving",83,[[110,0],[200,0]]);
    path("paving",48,[[220,0],[304,0]]);
    patch("brick",[[191,298],[419,310],[391,407],[194,390]]);
    patch("terrace",[[198,305],[411,317],[386,401],[200,385]]);
    for (const [u,v] of [[631,-193],[540,221],[227,-209],[966,116],[16,-86],[501,-209]]){
      path("grass",29,[[u-40,v],[u+25,v+7],[u+40,v+26]]);
    }
    return layers;
  }

  const terrain = {
    type:"town",base:"land",path:"stone",
    colors:{
      ground:"#bba68a",sky:"#9a8f7d",rock:"#8e7566",cobble:"#ccbda0",paving:"#c4ad91",
      stoneLane:"#b3a28d",river:"#578e95",riverbank:"#847468",riverwalk:"#d2bd98",
      brick:"#a57b65",grass:"#989e63",grove:"#76814b",kerb:"#998976",terrace:"#c7916b"
    },
    walkableMaterials:["ground","cobble","paving","stoneLane","grass","kerb"],
    features:district()
  };

  const fort = chreliBath();

  registerRegionalField({
    country: "asia", id: 2, key: "georgia", place: "ジョージア",
    name: "トビリシ・アバノトゥバニの硫黄浴場",
    site: "トビリシ旧市街アバノトゥバニ、アバノ通りとオルベリアニ浴場周辺",
    landmark: "オルベリアニ浴場（チェレリ・アバノ）の彩色正面と低い煉瓦ドーム",
    description: "ムトゥクヴァリ川右岸とナリカラ側の斜面に近いアバノトゥバニには、彩色タイルのオルベリアニ浴場と低い煉瓦ドームが並ぶ。浴場の前から石畳の通りをたどると、木製バルコニーを持つ住居と河畔の石護岸が見える。川と斜面、通りの距離と向きは戦場用に縮めている。",
    sources: [
      ["UNESCO世界遺産センター｜トビリシ歴史地区", "https://whc.unesco.org/en/tentativelists/5233/"],
      ["ジョージア国家観光局｜アバノトゥバニ", "https://georgia.travel/abanotubani-in-tbilisi"],
      ["ジョージア国家観光局｜トビリシの硫黄浴場", "https://georgia.travel/tbilisi-sulfur-baths"],
      ["ジョージア国家観光局｜コテ・アプハジ通り", "https://georgia.travel/shopping-districts/kote-apkhazi-street"],
      ["Scan Tbilisi｜浴場の正面、左右の小塔とタイル装飾", "https://www.scantbilisi.ge/ka/objects/248/abanos-q%2C2"]
    ],
    terrain, fort, fortScale,
    build(art, {renderer, model, stamp, sceneryFrame}) {
      const ground = createJapanLandscape(renderer, art.camera, terrain, this.id);
      const scene = createFieldScenery(ground, sceneryFrame, terrain.colors.sky, art.camera.pitch);
      model("chreli-bath", fort);
      model("bath-dome", bathDome());
      model("bath-dome-small", bathDome(11, "clay", "clay"));
      model("balcony-house", oldTownHouse(15, 10, 30, "tea", "slate", "iv", true));
      model("plaster-house", oldTownHouse(13, 9, 27, "iv", "clay", "tan", true));
      model("brick-house", oldTownHouse(16, 10, 33, "clay", "slate", "iv", false));
      model("arcade-house", arcadeHouse());
      model("retaining-wall", retainingWall());
      model("rock-shelf", rockShelf());
      model("shrub", shrub());
      model("plane",[
        rod(0,0,0,0,0,19,2,"wood"),rod(0,0,9,9,1,20,1,"wood"),
        oval(-6,-3,20,10,9,9,"moss"),oval(7,1,21,9,10,10,"moss"),
        oval(3,4,27,10,9,7,"lime"),oval(-5,-4,26,8,7,8,"lime")]);
      model("cypress",[rod(0,0,0,0,0,12,1.4,"wood"),oval(0,0,18,7,7,14,"moss"),oval(0,0,29,5,5,12,"moss")]);
      const {place}=scene, along=heading+90;
      let seed=343;
      const rnd=()=> (seed=seed*16807%2147483647)/2147483647;
      function row(points, type, reverse=false) {
        for(let i=1;i<points.length;i++){
          const [u,v]=points[i-1],du=points[i][0]-u,dv=points[i][1]-v;
          const len=Math.hypot(du,dv),angle=along+Math.atan2(dv,du)*180/Math.PI+(reverse?180:0);
          const n=Math.max(1,Math.round(len/(type==="street"?41:37)));
          for(let j=0;j<n;j++){
            const t=(j+.5)/n,x=u+t*du,y=v+t*dv;
            if(type==="street"){
              const [name,w]=[["balcony-house",33],["arcade-house",37],["plaster-house",29],["brick-house",35]][Math.floor(rnd()*4)];
              const size=1+rnd()*.34;
              place(name,x,y,size,angle,undefined,(len/n-2)/(w*size));
            } else place(type,x,y,1,angle,undefined,(len/n+1)/40);
          }
        }
      }
      row(bank,"retaining-wall");
      row([[-230,-112],[-121,-162],[-30,-201],[131,-222],[277,-218]],"street");
      row([[393,-230],[605,-256],[711,-252]],"street");
      row([[871,-245],[997,-280],[1186,-360]],"street");
      row([[1012,-226],[1247,-288]],"street");
      row([[-58,-157],[-45,26]],"street",true);
      row([[1068,65],[1178,144],[1334,153]],"street",true);
      row([[-179,196],[-11,220],[137,292]],"street",true);
      for (const dv of [0,151,329]){
        row(shift(slope,dv+25),"retaining-wall");
        const lane=shift(slope,dv+102);
        row(lane.slice(0,3),"street",true);
        row(lane.slice(3,6),"street",true);
        row(lane.slice(6),"street",true);
      }
      row([[493,299],[622,307],[727,329]],"street",true);
      row([[848,346],[1018,362]],"street",true);
      for(const [u,v,size] of [[234,365,1.04],[321,372,1.02],[367,377,1.03]])
        place("bath-dome",u,v,size,along+4,{type:"steam",height:17});
      for(const [u,v] of [[277,368],[361,333],[228,321],[260,324],[294,327],[328,330]])
        place("bath-dome-small",u,v,1.18,along+4);
      for(const [x,y,n,w,d] of [[-92,65,20,110,64],[-6,-123,11,47,40],[170,-277,14,106,14],
        [340,-265,9,35,30],[936,-227,7,23,8],[727,-228,5,9,5],[1224,-97,26,100,68],
        [1090,155,20,46,40],[1133,261,18,108,47],[1092,5,9,74,24],[148,348,10,32,25],
        [449,350,10,24,23],[785,328,9,32,35],[-52,293,13,96,14]]){
        for(let i=0;i<n;i++){
          const u=x+(rnd()*2-1)*w,v=y+(rnd()*2-1)*d;
          place(i%3===1?"shrub":rnd()<.3?"cypress":"plane",u,v,.78+rnd()*.61,heading+i*29);
        }
      }
      for(const dv of [0,151,329]){
        for(let i=1;i<slope.length;i++){
          const [u,v]=slope[i-1],du=slope[i][0]-u,diff=slope[i][1]-v;
          for(let j=0;j<du/13;j++){
            const t=rnd(),x=u+t*du,y=v+t*diff+dv;
            place(j%4===0?"rock-shelf":"shrub",x,y+2,.64+rnd()*.44,along+Math.atan2(diff,du)*180/Math.PI);
            if(j%2===0)place(j%6?"plane":"cypress",x,y+133,.76+rnd()*.68,heading);
          }
        }
      }

      for(const [u,v] of [[522,-323],[564,-312],[606,-302],[658,-292],[699,-289],
        [849,-289],[895,-301],[942,-313],[992,-325],[1034,-334]]){
        place("cypress",u,v,.73+rnd()*.31,heading);
        place("shrub",u-10,v,.84,along);
      }
      for (let i=0;i<72;i++){
        const u=170+rnd()*402,v=920+rnd()*163;
        place(i%6===0?"shrub":i%4===0?"cypress":"plane",u,v,.89+rnd()*.7,heading+i*35);
      }
      return {
        ...scene,
        terrain: ground,
        name: this.name,
        description: this.description,
        drawEnemyFort(ctx, x, y, scale) { stamp(ctx, "chreli-bath", x, y, scale * fortScale); }
      };
    }
  });
})();
