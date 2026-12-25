"use strict";

(() => {
  const heading = battleArt.camera.heading, court = 35, fortScale = 1.80;
  const box = (x, y, z, rx, ry, rz, material, round = 0) =>
    `b ${x} ${y} ${z} ${rx} ${ry} ${rz} ${round} ${material}`;
  const oval = (x, y, z, rx, ry, rz, material) => `e ${x} ${y} ${z} ${rx} ${ry} ${rz} ${material}`;
  const rod = (x, y, z, ex, ey, ez, radius, material) =>
    `l ${x} ${y} ${z} ${ex} ${ey} ${ez} ${radius} ${material}`;
  const taper = (x, y, z, height, lower, upper, depth, material) =>
    `t ${x} ${y} ${z} ${height} ${lower} ${upper} ${depth} ${material}`;
  const area = (material, points, level = court, edge = 2) => ({shape: "area", material, points, level, edge});
  const yaw = heading * Math.PI / 180, sine = Math.sin(yaw), cosine = Math.cos(yaw);
  const worldArea = (material, points, level = court, edge = 2) => area(material,
    points.map(([u, v]) => [-(u - 500) * sine - v * cosine, (u - 500) * cosine - v * sine]), level, edge);

  function hippedRoof(parts, width, depth, base, rise, material) {
    for (let i = 0; i < 6; i++) {
      const t = i / 6;
      parts.push(box(0, 0, base + rise * (i + .5) / 6,
        width * (1 - .13 * t), depth * (1 - .63 * t), rise / 12 + .32, material));
    }
  }

  function archedWindow(parts, x, y, z, wide, high, front, trim = "iv") {
    parts.push(
      box(x, y, z + high / 2, wide / 2 + .95, .72, high / 2 + 1, trim),
      box(x, y + front * .35, z + high / 2, wide / 2, .56, high / 2, "glass"),
      oval(x, y + front * .38, z + high, wide / 2, .58, wide / 2, "glass"),
      box(x, y + front * .57, z + high / 2, .42, .32, high / 2 + .2, trim),
      box(x, y + front * .6, z - .35, wide / 2 + 1.1, .32, .42, trim)
    );
  }

  function middleGate() {
    const parts = [];
    // 第一中庭側の敷居を y=0 とし、開口の奥に第二中庭が見えるようにする。
    function block(x0, x1, y0, y1, z0, z1, color) {
      parts.push(box((x0+x1)/2, (y0+y1)/2, (z0+z1)/2,
        (x1-x0)/2, (y1-y0)/2, (z1-z0)/2, color));
    }
    for (const sign of [-1, 1]) {
      const wing = (a,b,...rest) => block(...(sign > 0 ? [a,b] : [-b,-a]),...rest);
      wing(8,24,-22,-5,0,26,"iv");
      wing(8,8,-22,-6,0,12,"deep");
      wing(7,7,-15,-14,0,11,"wood");
      wing(8,22,-22,-4,0,2,"ash");
      wing(12,16,-5,-3,3,21,"iv");
      wing(9,10,-5,-2,0,11,"ash");
      wing(7,8,-5,-1,0,11,"iv");
      wing(7,11,-5,-1,10,11,"tan");
      for (let z=12; z<=18; z++) {
        const gap = Math.round(7*Math.sqrt(1-((z-11)/7)**2));
        wing(gap,11,-22,-3,z,z,"iv");
        wing(gap,gap,-22,-6,z,z,"slate");
        wing(gap,gap+1,-3,-1,z,z,z%2 ? "tan" : "iv");
      }
      wing(12,15,-4,-3,14,18,"deep");
      wing(12,15,-3,-2,13,13,"ash");
      wing(13,14,-3,-2,19,19,"slate");
      wing(14,14,-2,-2,15,17,"steel");
    }
    block(-16,16,-22,-4,19,27,"iv");
    block(-10,10,-4,-2,19,23,"tan");
    block(-9,9,-1,-1,20,22,"moss");
    for (const x of [-7,-4,-2,0,3,5,7]) block(x,x,-1,-1,21,21,"gold");
    block(-18,18,-23,-3,26,26,"ash");
    block(-18,18,-23,-2,27,28,"iv");
    block(-18,18,-22,-4,29,29,"slate");
    for (let x=-15;x<=15;x+=5) {
      block(x-1,x+1,-5,-3,29,31,"iv");
      block(x-1,x+1,-22,-20,29,31,"iv");
    }
    for (const x of [-24,24]) {
      // 八角の石積みを横一列ずつ積み、窓と銃眼はその壁面に埋め込む。
      const drum = (r,lo,hi,color) => {
        for (let y=-r;y<=r;y++) {
          const span = Math.min(r,Math.round(r*1.42)-Math.abs(y));
          block(x-span,x+span,y-12,y-12,lo,hi,color);
        }
      };
      drum(9,0,2,"ash");
      drum(8,3,33,"iv");
      drum(9,3,3,"iv");
      drum(8,23,23,"ash");
      drum(8,6,6,"ash");
      drum(9,32,32,"tan");
      drum(9,33,35,"iv");
      for (const face of [-1,1]) {
        for (const [z,height] of [[9,3],[19,2],[27,3]]) {
          block(x-1,x+1,-12+face*8,-12+face*8,z,z+height,"slate");
          block(x,x,-12+face*8,-12+face*8,z,z+height,"ink");
          block(x+face*8,x+face*8,-13,-11,z,z+height,"slate");
          block(x+face*8,x+face*8,-12,-12,z,z+height,"ink");
          block(x+face*6,x+face*6,-6,-6,z,z+height,"deep");
        }
      }
      for (let i=0;i<16;i++) {
        const a = i*Math.PI/8, dx = Math.round(8*Math.cos(a)), dy = Math.round(8*Math.sin(a));
        block(x+dx,x+dx,dy-12,dy-12,34,35,"deep");
      }
      drum(10,36,36,"deep");
      drum(10,37,37,"slate");
      parts.push(taper(x,-12,38,18,9,1,1,"slate"));
      parts.push(rod(x,-12,56,x,-12,61,.65,"gold"));
      parts.push(oval(x,-12,59,1.2,1.2,1.2,"gold"));
    }
    return parts;
  }

  function townhouse(width, depth, height, wall, roof, trim, bays, bayWindow) {
    const parts = [
      box(0, 0, 1.2, width + .75, depth + .75, 1.2, "ash"),
      box(0, 0, height / 2 + 1.3, width, depth, height / 2, wall),
      box(0, 0, 8.2, width + .8, depth + .8, .7, trim),
      box(0, 0, height - .8, width + 1, depth + 1, .75, trim)
    ];
    hippedRoof(parts, width + 1.25, depth + 1.25, height + .6, 10, roof);
    for (const face of [-1, 1]) {
      for (let i = 0; i < bays; i++) {
        const x = -width + (i + .5) * width * 2 / bays;
        archedWindow(parts, x, face * (depth + .22), 13, 4.5, 6.8, face, trim);
        if (height > 28) archedWindow(parts, x, face * (depth + .22), 24, 4.3, 6.2, face, trim);
      }
      parts.push(box(0, face * (depth + .4), 4.9, 4, .7, 4.9, "deep"));
    }
    for (const y of [-depth * .52, depth * .52]) {
      parts.push(box(-width - .35, y, height / 2 + 1, .5, 2.1, height / 2 - 1, trim));
      if (bayWindow) {
        parts.push(
          box(width + .7, y, 19.5, 2.1, 4.9, 4.4, wall),
          box(width + 1.15, y, 19.6, .55, 4.3, 3.1, "glass"),
          box(width + .55, y, 24.1, 2.45, 5.2, .65, trim)
        );
      }
    }
    for (let x = -width + 3.2; x < width; x += 7.1)
      parts.push(box(x, depth + .55, height / 2 + .5, .48, .46, height / 2 - 2, trim));
    return parts;
  }

  function palaceKitchen() {
    const parts = [
      box(0, 0, 10, 28, 15, 10, "iv"),
      box(0, 0, 20.5, 29.2, 16.2, 1.15, "tan"),
      box(0, 0, 22.2, 28.4, 15.4, .75, "slate")
    ];
    hippedRoof(parts, 28.5, 15.5, 22.3, 9.5, "slate");
    for (const x of [-17, -8.5, 0, 8.5, 17]) {
      archedWindow(parts, x, 15.45, 8, 4.4, 7.2, 1, "tan");
      parts.push(taper(x, -4, 31.5, 15, 4.9, 2.2, 1, "iv"), taper(x, -4, 45.6, 4.8, 2.45, .55, 1, "slate"));
    }
    return parts;
  }

  function hagiaIrene() {
    const parts = [
      box(0,0,9,30,17,9,"clay"),box(0,0,18,31,18,1,"tan"),
      box(0,0,20,31,18,1,"slate"),box(-1,0,24,25,12,5,"clay"),
      box(-1,0,29,26,13,1,"tan"),box(-1,0,31,26,13,1,"slate"),
      taper(27,0,0,22,8,8,1,"tan"),oval(27,0,22,8,8,5,"slate"),
      taper(8,0,31,10,12,12,1,"tan"),taper(8,0,41,2,13,13,1,"clay"),
      oval(8,0,42,13,13,9,"slate"),oval(-15,0,31,10,11,5,"slate")
    ];
    for (let i=0; i<12; i++) {
      const a=i*Math.PI/6;
      parts.push(oval(8+12*Math.cos(a),12*Math.sin(a),36,1.1,1.1,3.1,"deep"));
    }
    for (const s of [-1,1]) {
      for (const x of [-25,-15,-5,5,15,25]) {
        parts.push(box(x,17*s,10,1.3,2.3,10,"tan"));
        if(x<25) {
          parts.push(oval(x+5,17*s,11,1.9,1.2,4.5,"deep"));
          parts.push(oval(x+5,12*s,25,1.9,1.2,3.5,"deep"));
        }
      }
      for(const x of [-30,30]) for (const y of [-11,-5,5,11])
        parts.push(oval(x,y,11,1.25,1.6,4,"deep"));
    }
    return parts;
  }

  function imperialMint() {
    const parts = [
      box(0, 0, 8, 30, 10, 8, "tan"), box(0, 0, 16.4, 31.1, 11.1, 1.05, "iv"),
      box(0, 0, 18.1, 30.4, 10.4, .7, "slate")
    ];
    hippedRoof(parts, 30.7, 10.7, 18.2, 8.8, "slate");
    for (const face of [-1, 1]) for (const x of [-23, -14, -5, 5, 14, 23]) archedWindow(parts, x, face * 10.2, 6.3, 4.1, 6.8, face, "iv");
    for (const x of [-20, -7, 7, 20]) parts.push(box(x, 10.9, 13, .62, .72, 5.2, "iv"));
    return parts;
  }

  function cypress() {
    const parts = [rod(0, 0, 0, 0, 0, 13, 1.25, "wood")];
    for (const [z, radius] of [[10, 4.3], [16, 6.2], [23, 6.8], [30, 5.4], [36, 3.1]])
      parts.push(oval(0, 0, z, radius, radius, 7, z < 20 ? "moss" : "lime"));
    return parts;
  }

  function planeTree() {
    return [
      rod(0, 0, 0, 0, 0, 14, 1.6, "wood"),
      rod(0, 0, 10, -7, 2, 22, 1.05, "wood"), rod(0, 0, 12, 7, -3, 23, 1.05, "wood"),
      oval(-6, 2, 22, 8, 7, 7, "moss"), oval(6, -3, 23, 8, 7, 7, "moss"),
      oval(-2, -5, 29, 8, 7, 6.4, "lime"), oval(4, 4, 31, 7, 7, 6, "lime")
    ];
  }

  function planeGrove() {
    return [
      rod(-7, -2, 0, -5, 1, 15, 1.45, "wood"), rod(0, 2, 0, 1, -1, 18, 1.7, "wood"), rod(8, -1, 0, 6, 2, 14, 1.3, "wood"),
      rod(-4, 0, 12, -13, 4, 24, .92, "wood"), rod(1, 0, 14, 12, -5, 27, 1, "wood"),
      oval(-11, 3, 24, 10, 8, 8, "moss"), oval(-2, -4, 27, 11, 9, 8.5, "moss"), oval(8, 3, 25, 10, 8, 8, "moss"),
      oval(-6, -2, 33, 10, 8, 7, "lime"), oval(6, 1, 34, 10, 8, 7, "lime"), oval(0, 7, 31, 9, 7, 6.5, "lime")
    ];
  }

  function tulipBed() {
    const parts = [box(0, 0, 1, 11, 5.5, 1, "ash"), box(0, 0, 2.1, 10.1, 4.7, .5, "moss")];
    for (let x = -8.2; x <= 8.2; x += 3.3) for (const y of [-2.4, 0, 2.4]) {
      const pink = (Math.round(x * 3 + y * 4) & 1) === 0 ? "pink" : "red";
      parts.push(rod(x, y, 2, x, y, 5.2, .38, "moss"), oval(x, y, 5.5, 1.25, 1.25, 1.75, pink));
    }
    return parts;
  }


  function streetLamp() {
    return [
      box(0, 0, 1.1, 2, 2, 1.1, "ash"), rod(0, 0, 1, 0, 0, 19, .65, "ink"),
      box(0, 0, 19.4, 2.1, 2.1, 2.6, "gold"), oval(0, 0, 22, 2.2, 2.2, .75, "ink")
    ];
  }

  function palaceWall() {
    return [
      box(0, 0, 5.4, 19, 1.6, 5.4, "tan"), box(0, 0, 10.8, 20, 1.85, 1.1, "iv"),
      ...[-14, -7, 0, 7, 14].map(x => box(x, 0, 13, 2.1, 2, 2.2, "tan"))
    ];
  }

  // 第一中庭の石畳、枝道、旧造幣局の前庭を同じ平面図から引く。
  function precinct() {
    const layers = [];
    const patch = (...args) => layers.push(worldArea(...args));
    const stroke = (material, width, points, level = court) => layers.push({
      ...worldArea(material, points, level), shape:"line", width, edge:1.5
    });
    const path = (points, width, level = court) => {
      stroke("edging",width+5,points,level);
      stroke("limestone",width+2,points,level);
      stroke("cobble",width,points,level);
    };
    const road = [[-230,0],[75,0],[236,0],[493,48],[612,48],[808,0],[1110,0]];
    patch("meadow", [[-90,-275],[218,-300],[506,-235],[858,-309],[1012,-110],
      [1020,275],[720,230],[576,211],[391,258],[170,265],[-100,222]]);
    patch("garden", [[94,-178],[221,-198],[427,-158],[594,-160],[645,-126],[521,-42],[392,-48],[225,-78],[122,-105]]);
    patch("garden", [[175,99],[332,112],[437,157],[486,202],[103,224],[102,135]]);
    patch("grove", [[260,383],[540,337],[717,402],[893,509],[872,765],[357,802]],24,36);
    patch("grove", [[358,-397],[462,-534],[985,-683],[916,-349],[675,-300]],28,26);
    patch("forecourt", [[-80,-113],[127,-117],[233,-57],[247,57],[135,115],[-80,110]]);
    patch("forecourt", [[759,-47],[859,-99],[979,-119],[1084,-78],[1084,108],[890,108],[767,67]]);
    patch("forecourt", [[315,280],[465,266],[519,353],[339,427],[302,373]]);
    patch("forecourt", [[542,246],[755,247],[808,335],[733,405],[556,385]]);
    path([[-75,155],[126,172],[269,171],[389,215],[610,184],[825,154],[994,95]],16);
    path([[-96,-151],[201,-161],[366,-149],[568,-133],[824,-195],[1010,-103]],13);
    path([[167,0],[226,-101],[278,-160],[310,-224],[301,-351],[145,-429]],18);
    path([[160,24],[293,158],[367,261],[391,319]],18);
    path([[560,44],[557,184],[584,264],[746,341],[915,448]],18);
    path([[592,40],[703,-88],[840,-195],[912,-317],[1046,-359]],20);
    path([[24,447],[222,444],[412,476],[614,446],[772,518],[851,598]],21,25);
    path([[422,-586],[516,-433],[743,-365],[901,-318],[1102,-425]],20,28);
    path([[825,154],[888,243],[1002,237],[1124,273],[1312,286],[1534,440]],16);
    path([[915,448],[940,531],[935,608]],18,25);
    path(road,55);
    stroke("courtStone",39,road);
    for (const sign of [-1,1]) {
      stroke("limestone",3,road.map(([u,v])=>[u,v+sign*31]));
      const edge = [[-55,sign*492],[182,sign*522],[460,sign*566],[810,sign*609],[1095,sign*634]];
      stroke("sidewalk",39,edge,25);
      stroke("outerRoad",21,edge,25);
    }
    return layers;
  }

  const terrain = {
    type:"garden", base:"land", path:"stone",
    colors: {
      ground:"#729159", sky:"#7a915d", rock:"#8a7a68", courtStone:"#cfc0aa", cobble:"#bcaa94",
      meadow:"#9da869", garden:"#8ca55e", grove:"#627d4d", outerRoad:"#8d8179", sidewalk:"#bda98c",
      edging:"#998568", limestone:"#dbcbad", forecourt:"#c3b39b"
    },
    walkableMaterials:["ground","meadow","garden","limestone","forecourt","courtStone","cobble","edging"],
    features:precinct(),
    forms:[["hill",700,353,360,279,24,"grove"],["hill",-655,-336,280,248,24,"grove"]]
  };

  const fort = middleGate();

  registerRegionalField({
    country: "asia", id: 1, key: "turkey", place: "トルコ",
    name: "イスタンブールのトプカプ宮殿・敬礼の門", site: "イスタンブール歴史半島、サライブルヌのトプカプ宮殿とギュルハネ公園",
    landmark: "トプカプ宮殿の敬礼の門（Bab-üs Selâm）",
    description: "トプカプ宮殿の第一中庭にはプラタナスが茂り、双塔の間に開いた敬礼の門が第二中庭へ通じる。石畳の脇にはアヤ・イリニ教会の丸屋根と旧造幣局の中庭が見える。門前の道を広げ、外周の街路とギュルハネ公園の春の花壇を宮殿の近くに寄せた。",
    sources: [
      ["UNESCO世界遺産｜イスタンブール歴史地区", "https://whc.unesco.org/en/list/356"],
      ["トルコ国立宮殿｜トプカプ宮殿（中庭、門、城壁）", "https://www.millisaraylar.gov.tr/Lokasyon/2/Topkapi-Sarayi?culture=en"],
      ["Visit Istanbul｜トプカプ宮殿の第一中庭案内図", "https://www.visitistanbul.com/wp-content/uploads/2017/10/TopkapiPalace.pdf#page=1"],
      ["IJAUS｜トプカプ宮殿の庭園と第一・第二中庭", "https://dergipark.org.tr/en/download/article-file/1174508"],
      ["イスタンブール広域市｜ギュルハネ公園のチューリップ", "https://istanbulseninhaber.ibb.istanbul/haber-detay/istanbulda-lale-mevsimi"]
    ],
    terrain, fort, fortScale,
    build(art, {renderer, model, stamp, sceneryFrame}) {
      const ground = createJapanLandscape(renderer, art.camera, terrain, this.id);
      const scene = createFieldScenery(ground, sceneryFrame, terrain.colors.sky, art.camera.pitch);
      model("middle-gate", fort);
      model("house-wood", townhouse(15, 10, 30, "tan", "slate", "iv", 4, true));
      model("house-stone", townhouse(17, 11, 33, "iv", "clay", "tan", 4, false));
      model("house-plaster", townhouse(13, 9, 27, "tea", "slate", "iv", 3, true));
      model("palace-kitchen", palaceKitchen());
      model("hagia-irene", hagiaIrene());
      model("imperial-mint", imperialMint());
      model("cypress", cypress());
      model("plane-tree", planeTree());
      model("plane-grove", planeGrove());
      model("dark-grove", planeGrove().map(p => p.replace(/lime$/, "moss")));
      model("shrubs", [
        oval(-7,1,4,8,7,6,"moss"), oval(4,-3,4,9,6,6,"moss"), oval(7,5,4,6,6,5,"lime")
      ]);
      model("tulip-bed", tulipBed(), heading, true);
      model("street-lamp", streetLamp());
      model("palace-wall", palaceWall());
      const place = (name, u, v, size = 1, angle = heading, stretch = 1) =>
        scene.place(name, u, v, size, angle, undefined, stretch);

      const along = heading + 90;
      // 宮殿の塀は両端の基礎を共有し、通用門だけを空ける。
      function wall(u, v, endU, endV) {
        const du=endU-u, dv=endV-v, length=Math.hypot(du,dv);
        const n=Math.ceil(length/46), angle=along+Math.atan2(dv,du)*180/Math.PI;
        for (let i=0; i<n; i++) {
          const t=(i+.5)/n;
          place("palace-wall",u+du*t,v+dv*t,1.1,angle,(length/n+1.8)/(38*1.1));
        }
      }
      for (const side of [-1,1]) {
        wall(42,side*56,34,side*94);
        wall(34,side*94,34,side*230);
        wall(34,side*230,21,side*311);
        wall(21,side*311,21,side*407);
      }
      wall(21,-407,243,-439);
      wall(243,-439,621,-457);
      wall(663,-458,901,-455);
      wall(21,407,330,413);
      wall(330,413,556,405);
      wall(556,405,809,407);
      place("hagia-irene",663,337,1.42,along+13);
      for (const u of [358,433]) place("imperial-mint",u,362,1.23,along);
      place("imperial-mint",327,314,1.20,heading);
      place("imperial-mint",464,313,1.20,heading);
      for (const v of [-338,-258,285,362]) place("palace-kitchen",-53,v,1.3,heading);
      const street=["house-plaster","house-wood","house-stone","house-wood","house-plaster"];
      for (const sign of [-1,1]) {
        for (const start of [75,361,630,906]) {
          let u=start;
          for(let j=0;j<5;j++) {
            const name=street[(start+j)%5], size=1.05+(j%3)*.13;
            const extent=size*({ "house-plaster":14,"house-wood":16,"house-stone":18 })[name];
            u+=extent;
            place(name,u,sign*(563+u*.132),size,along+sign*7+(sign>0?180:0));
            u+=extent+3;
          }
        }
      }
      // 依存しない局所的な乱数で、樹列と木立の樹高・樹冠・間隔を変える。
      let seed=1519;
      function random() {
        seed=(Math.imul(seed,1664525)+1013904223)>>>0;
        return seed/4294967296;
      }
      function tree(u,v,size) {
        const r=random();
        const name=r<.24?"cypress":r<.67?"plane-tree":r<.88?"plane-grove":"dark-grove";
        place(name,u,v,size,heading+Math.floor(random()*12)*15);
      }
      for(const [u,v,n,w,d] of [
        [-89,109,17,135,59],[-92,-118,18,145,68],[164,-321,26,91,80],
        [447,-294,29,96,65],[648,-266,24,89,41],[855,-255,12,34,33],
        [1104,-130,28,103,96],[1173,61,27,108,127],[1012,392,16,88,70],
        [146,353,21,97,37],[852,340,13,54,46],[507,356,4,13,29],
        [377,708,25,157,69],[650,744,24,134,70],[516,-717,25,150,68],
        [746,-710,20,109,59],[931,-579,12,89,54]
      ]) {
        for(let i=0;i<n;i++) {
          const a=2.4*i, r=Math.sqrt((i+.5)/n);
          tree(u+Math.cos(a)*w*r,v+Math.sin(a)*d*r,.77+random()*.67);
        }
      }
      for (let u=124;u<907;u+=36) {
        if(Math.abs(u-310)>39 && Math.abs(u-840)>46)
          tree(u,-221-random()*10,1.05+random()*.35);
        if(Math.abs(u-381)>48 && Math.abs(u-570)>42) {
          place("cypress",u,291+random()*9,.84+random()*.2,along);
          place("tulip-bed",u,224,.98,along);
        }
      }
      for(const sign of [-1,1]) {
        for (let i=0;i<14;i++) {
          const u=334+i*33;
          place("tulip-bed",u,sign*(482+i*3.8),1.26,along+sign*7);
          if (i%3===0) place("street-lamp",u,sign*(497+i*3.8),.94,along);
        }
      }
      for(const u of [130,190,395,485,563,658,745,906]) place("street-lamp",u,-200,.95,heading);
      for(const [u,v,n,w,d] of [[167,-302,21,97,85],[477,-293,25,144,65],[779,-287,18,89,60],
        [837,330,16,65,43],[1030,368,18,60,51],[170,349,24,108,43],[525,709,31,237,74],
        [926,719,30,110,62],[1142,449,28,102,61],[1116,-58,27,89,138],[-62,168,12,72,57]]) {
        for(let i=0;i<n;i++) {
          const a=i*2.4, r=Math.sqrt((i+.5)/n);
          place("shrubs",u+Math.cos(a)*w*r,v+Math.sin(a)*d*r,.72+random()*.52,along+i*30);
        }
      }
      for (let i=0;i<35;i++) tree(1057+random()*202,480+random()*91,.78+random()*.85);

      return {...scene, terrain: ground, name: this.name, description: this.description,
        drawEnemyFort(ctx, x, y, scale) { stamp(ctx, "middle-gate", x, y, scale * fortScale); }};
    }
  });
})();
