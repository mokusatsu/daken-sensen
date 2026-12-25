"use strict";

(() => {
  const heading = battleArt.camera.heading, court = 35, fortScale = 1.68;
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
  const worldLine = (material, width, points, level = court, edge = 2) => ({
    ...worldArea(material, points, level, edge), shape: "line", width,
  });

  // 北正面をローカル +y にする。モデルは x±35、y±35、z=0..59 に収め、
  // 中央の出撃口の奥壁は y=-5 より後方だけに置く。
  function nassifHouse() {
    const parts = [];
    const add = (...args) => parts.push(box(...args));
    // 主扉の庇から上の張り出し、左右に後退した珊瑚石の翼部。
    add(0,-24,23,32,10,23,"iv",1);
    add(0,-16,31,18,10,15,"iv",1);
    for (const side of [-1,1]) {
      add(side*12,-11,8,6,5,8,"iv");
      add(side*11,-7,1,5,3,1,"tan");
      add(side*11,-8,3,5,2,1,"iv");
      add(side*6,-7,7,1,1,7,"tan");
    }
    add(0,-13,7,5,2,7,"ink");
    add(0,-10,7,4,1,6,"deep");
    add(0,-9,7,.6,1,6,"wood");
    add(0,-8,15,7,3,1,"wood");
    for (const z of [16,31,46]) {
      add(0,-24,z,33,10,1,"tan");
      add(0,-16,z,19,10,1,"tan");
    }
    // 両翼と側壁に縦長の窓を通す。最上段には円い換気口。
    for (const side of [-1,1]) {
      for (const z of [9,23,38]) {
        for (const y of [-30,-23,-17]) {
          add(side*32,y,z,1,1.4,4.5,"deep");
          add(side*33,y,z,1,1.4,.6,"wood");
          if (z===38) parts.push(oval(side*33,y,44,1,1,1,"wood"));
        }
        for (const x of [13,22,29]) {
          const y = x<18 ? -6 : -14;
          add(x*side,y,z,1.5,1,4.5,"deep");
          add(x*side,y+1,z,1.5,.6,.55,"wood");
          if (z===38) parts.push(oval(x*side,y+1,44,1,1,1,"wood"));
        }
      }
    }
    // 主扉上の二層分のローシャンと、東側の屋上に載る格子の小室。
    add(0,-4,31,9,3,15,"deep");
    for (const x of [-8,-3,3,8]) add(x,0,31,.75,1,15,"wood");
    for (const z of [17,25,30,32,40,46]) add(0,0,z,9,1,.75,"wood");
    add(0,-5,47,11,5,1,"deep");
    add(-20,-24,51,11,9,5,"deep");
    for (const x of [-30,-25,-20,-15,-10]) add(x,-15,51,.8,1,5,"wood");
    for (const y of [-32,-27,-22,-17]) add(-31,y,51,1,.75,5,"wood");
    add(-20,-24,57,13,11,1,"wood");
    add(16,-24,48,14,8,2,"iv");
    add(16,-24,50,15,9,1,"tan");
    return parts;
  }

  function merchantHouse(width, depth, height, wall, roshanCount = 2, roofStep = 0, lattice = "wood") {
    const parts = [
      box(0, 0, 1.4, width + 1, depth + 1, 1.4, "ash", 1),
      box(0, 0, height / 2 + 1.4, width, depth, height / 2, wall, 1),
      box(0, 0, height - 1.2, width + .8, depth + .8, .8, "tan", .45),
    ];
    const dark = lattice === "deep" ? "ink" : "deep";
    const floors = [height * .44, height * .73];
    const windowHalf = Math.min(4.55, width / roshanCount - 1.15);
    const roshan = (x, face, z, half = windowHalf) => {
      const y = face * (depth + 1.3), outside = face * (depth + 2.5);
      parts.push(box(x, y, z, half + 1.3, 1.65, 4.75, lattice, .6));
      parts.push(box(x, face * (depth + 2.15), z, Math.max(1.8, half - .65), .5, 3.55, dark, .25));
      for (let bar = x - half + 1.1; bar < x + half; bar += 2.45)
        parts.push(rod(bar, outside, z - 3.25, bar, outside, z + 3.25, .31, lattice));
      for (const level of [z - 2.15, z + .25, z + 2.35])
        parts.push(rod(x - half + .65, outside, level, x + half - .65, outside, level, .31, lattice));
    };
    for (const floor of floors) parts.push(box(0, 0, floor, width + .55, depth + .55, .7, "tan", .35));

    // ローカル +y を市場通りへ向ける。戸口と大きいローシャンはこの正面だけを強くする。
    const doorHalf = Math.min(4.7, width * .25), doorZ = Math.max(5.2, height * .17);
    parts.push(box(0, depth + 1.25, doorZ, doorHalf + 1.2, 1.45, doorZ + 1.2, lattice, .65));
    parts.push(box(0, depth + 2.05, doorZ, Math.max(2.1, doorHalf - .75), .4, doorZ - .5, dark, .25));
    parts.push(rod(-doorHalf, depth + 2.55, 1.6, -doorHalf, depth + 2.55, doorZ * 2 - 1.5, .42, lattice));
    parts.push(rod(doorHalf, depth + 2.55, 1.6, doorHalf, depth + 2.55, doorZ * 2 - 1.5, .42, lattice));
    parts.push(rod(-doorHalf, depth + 2.55, doorZ * 2 - 1.3, doorHalf, depth + 2.55, doorZ * 2 - 1.3, .42, lattice));
    for (let index = 0; index < roshanCount; index++) {
      const x = -width + (index + .5) * width * 2 / roshanCount;
      for (const z of floors) roshan(x, 1, z);
      if (index % 2 === 0) roshan(x, -1, floors[1], Math.min(3.7, windowHalf));
    }

    // 側面にも小窓を残し、通りに対して建物を回しても窓のない塊にならないようにする。
    for (const face of [-1, 1]) for (const z of floors) {
      const sideX = face * (width + 1.2), sideY = -depth * .25;
      parts.push(box(sideX, sideY, z, 1.5, 3.35, 3.85, lattice, .5));
      parts.push(box(face * (width + 2.15), sideY, z, .45, 2.45, 2.8, dark, .2));
      parts.push(rod(face * (width + 2.6), sideY - 2.15, z, face * (width + 2.6), sideY + 2.15, z, .3, lattice));
    }

    // 平屋根は低い欄干で縁取り、背面側に階段室と短い階段を足す。
    const parapetZ = height + 1.35;
    parts.push(box(0, depth - .8, parapetZ, width - .75, .75, 1.45, "iv", .35));
    parts.push(box(0, -depth + .8, parapetZ, width - .75, .75, 1.45, "iv", .35));
    parts.push(box(-width + .8, 0, parapetZ, .75, depth - .8, 1.45, "iv", .35));
    parts.push(box(width - .8, 0, parapetZ, .75, depth - .8, 1.45, "iv", .35));
    if (roofStep) {
      const roomX = width * .28, roomY = -depth * .22, roomW = width * .34, roomD = depth * .31;
      parts.push(box(roomX, roomY, height + 3.45, roomW, roomD, 2.25, wall, .7));
      parts.push(box(roomX, roomY, height + 5.85, roomW + .8, roomD + .8, .55, "iv", .35));
      parts.push(box(roomX, roomY + roomD + .65, height + 3.15, roomW * .43, .55, 1.3, lattice, .4));
      for (let step = 0; step < 3; step++)
        parts.push(box(roomX - roomW - 1.8, roomY + roomD + 3.8 - step * 1.45, height + .75 + step * .72, roomW * .48, 1.45, .72, "tan", .25));
      for (const x of [roomX - roomW + .8, roomX, roomX + roomW - .8])
        parts.push(rod(x, -depth + .85, height + 2.6, x, -depth + .85, height + 4.25, .28, lattice));
      parts.push(rod(roomX - roomW + .8, -depth + .85, height + 4.25, roomX + roomW - .8, -depth + .85, height + 4.25, .28, lattice));
    }
    return parts;
  }

  function marketAwning(cloth) {
    const parts = [box(0,0,3,19,6,3,"wood",1),box(0,0,7,19,6,1.5,"tan")];
    for (const x of [-18,18]) parts.push(box(x,-4,11,1.6,1.6,11,"wood"));
    for (let i=0;i<7;i++) {
      const x = -18+i*6;
      const color = i%2===0 ? cloth : "iv";
      parts.push(box(x,-4,21,3,5,1.5,color),box(x,4,19,3,4,1.5,color),box(x,8,17,3,1.5,2,color));
      parts.push(oval(x,0,9,3,4,2.5,i%3?"tea":"gold"));
    }
    return parts;
  }

  function plazaTree() {
    const parts = [taper(0,0,0,4,19,20,1,"tan"),taper(0,0,4,2,20,20,1,"iv"),
      taper(0,0,6,1,16,16,1,"wood"),taper(0,0,6,30,4,2,1,"wood")];
    for (let i=0;i<11;i++) {
      const a=i*Math.PI*2/11, x=Math.cos(a), y=Math.sin(a), z=34+6*Math.sin(3*a);
      parts.push(rod(0,0,18,x*14,y*13,z,2.2,"wood"));
      parts.push(oval(x*15,y*14,z+6,12,11,9,i%4?"moss":"lime"));
    }
    parts.push(oval(0,0,47,16,14,9,"moss"));
    return parts;
  }

  // 各街区は市場側の両端と外側の方角で定義。建物と舗装が同じ角度で並ぶ。
  const blocks = [
    [-390,321, -67,332,1], [-8,331, 193,346,1], [276,344, 502,374,1],
    [569,372, 866,348,1], [951,350, 1235,381,1], [1304,383, 1550,389,1],
    [-345,-260, -31,-272,-1], [28,-274, 201,-301,-1], [258,-297, 550,-254,-1],
    [624,-254, 825,-278,-1], [886,-285, 1140,-269,-1], [1208,-268, 1490,-308,-1],
  ];
  function lanePlan() {
    const layers = [];
    const patch = (material, points) => layers.push(worldArea(material,points));
    const path = (material,width,points) => layers.push(worldLine(material,width,points));
    patch("ground",[[-700,-950],[1780,-950],[1780,950],[-700,950]]);
    // 小広場の二重の縁取りと、商家の間を回る細道。
    const plaza = [[-56,-212],[247,-238],[440,-156],[470,175],[283,279],[-42,230]];
    patch("plaza",plaza);
    path("trim",10,[...plaza,plaza[0]]);
    path("paving",5,[...plaza,plaza[0]]);
    const market = [[254,9],[423,12],[579,29],[831,-12],[1046,0],[1505,52]];
    path("trim",123,market);
    path("paving",111,market);
    path("plaza",99,market);
    path("paving",91,market);
    for (const [u,v,x,y,side] of blocks) {
      const end = side*965;
      path("trim",28,[[x+34,side*69],[x+34,y],[x+27,end]]);
      path("alley",22,[[x+34,side*69],[x+34,y],[x+27,end]]);
      for (const offset of [-46,119,287,445]) {
        const points = [[u-42,v+side*offset],[x+37,y+side*offset]];
        path("trim",33,points);
        path("brick",26,points);
      }
    }
    path("brick",24,[[-430,75],[23,75],[87,84]]);
    path("brick",25,[[3,-357],[6,-94],[93,-85]]);
    return layers;
  }

  const terrain = {
    type:"town", base:"land", path:"stone",
    colors: {
      ground:"#c3ad91", sky:"#ac9579", plaza:"#e6d5b9", paving:"#d7c7b0",
      trim:"#ac8c71", alley:"#d0bda2", brick:"#cebba1", rock:"#a4876a",
    },
    walkableMaterials:["ground","plaza","paving","alley","trim","brick"],
    features:lanePlan(),
  };
  const fort = nassifHouse();

  registerRegionalField({
    country: "asia", id: 17, key: "saudi-arabia", place: "サウジアラビア",
    name: "ジェッダ歴史地区アル＝バラドのナシーフ邸",
    site: "ジェッダ歴史地区アル＝バラド、ナシーフ邸の北正面、小広場、スーク・アル＝アラウィにつながる石畳の市場路地",
    landmark: "北正面の彫刻木扉と短い階段、二段の濃い木製ローシャン、淡い珊瑚石の四層商家、屋上小室と小広場の大樹",
    description: "ナシーフ邸の北正面から石畳の小広場へ出る。淡い珊瑚石の四層商家には濃い木製ローシャンが張り出し、広場の一本の大樹と両側の市場路地が家並みをつなぐ。北側の小広場と主街路を広げ、周囲の街区までの距離を縮めた。",
    sources: [
      ["UNESCO 世界遺産｜ジェッダ歴史地区、紅海の珊瑚石と木製ローシャンの商家街", "https://whc.unesco.org/en/list/1361/"],
      ["UNESCO 提出資料｜ナシーフ邸の北側主入口、階段、小広場、西側副入口、平面・断面", "https://whc.unesco.org/document/167414#page=61"],
      ["ジェッダ市・サウジ観光遺産委員会｜歴史地区の密集した街路・建物平面", "https://whc.unesco.org/document/167415#page=63"],
      ["ジェッダ歴史地区プログラム／文化省｜ナシーフ邸とスーク・アル＝アラウィの現地写真", "https://artsandculture.google.com/asset/nassif-house-jeddah-historic-district-ministry-of-culture/CgHstYwbzUWEpA"],
      ["Cyb3r｜ナシーフ邸の外観、木格子と屋上小室", "https://commons.wikimedia.org/wiki/File:Nassif_house_Jeddah.jpg"], ["Esri World Imagery｜ナシーフ邸前の小広場、樹木、隣接街路", "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/230095/319215"],
    ],
    terrain, fort, fortScale,
    build(art, {renderer, model, stamp, sceneryFrame}) {
      const ground = createJapanLandscape(renderer, art.camera, terrain, this.id);
      const scene = createFieldScenery(ground, sceneryFrame, terrain.colors.sky, art.camera.pitch);
      model("nassif-house", fort);
      const shops = [
        [23,17,47,"iv",3,1,"wood"],[29,18,40,"tan",3,0,"deep"],
        [18,14,31,"ash",2,1,"tea"],[25,18,51,"iv",2,0,"slate"],
        [20,16,35,"iv",2,0,"wood"],[28,18,44,"iv",3,1,"tea"],
        [24,17,40,"ash",2,0,"wood"],[20,17,37,"tan",2,1,"deep"],
      ];
      shops.forEach((params,i)=>model("balad-house-"+i,merchantHouse(...params)));
      ["red","sea","wood"].forEach((color,i)=>model("balad-awning-"+i,marketAwning(color)));
      model("balad-plaza-tree",plazaTree());
      let seed = 17017;
      const random = () => (seed = (Math.imul(seed,1664525)+1013904223) >>> 0)/4294967296;

      function row(u,v,x,y,side,offset,reverse=false) {
        const length=Math.hypot(x-u,y-v), du=(x-u)/length, dv=(y-v)/length;
        const angle=heading+Math.atan2(dv,du)*180/Math.PI+(reverse ? side : -side)*90;
        // 端から奥へ進むほど隣の街区が迫るため、角の余白を広く取る。
        const inset = offset>=480 ? (side===1 ? 23 : 39) : offset>=300 ? 26 : offset>=160 ? 10 : 0;
        const spanLength = length-2*inset;
        const count=Math.max(1,Math.round(spanLength/62));
        let last=-1;
        for (let i=0;i<count;i++) {
          let id=Math.floor(random()*shops.length);
          if (last===id) id=(id+3)%shops.length;
          last=id;
          const [w,d]=shops[id], span=spanLength/count;
          const t=inset+(i+.5)*span, size=1.04+.31*random(), back=offset+23+(random()-.5)*6;
          const a=u+t*du-dv*side*back, b=v+t*dv+du*side*back;
          const stretch=Math.floor(32*Math.min(34/(w+1),(span-5)/(2*(w+1)*size)))/32;
          scene.place("balad-house-"+id,a,b,size,angle,undefined,stretch);
          if (offset===0 && i%3===1) {
            const setback=d*size+16;
            scene.place("balad-awning-"+(id%3),a+dv*side*setback,b-du*side*setback,1,angle);
          }
        }
      }
      for (const block of blocks) {
        row(...block,0);
        row(...block,61,true);
        row(...block,169);
        row(...block,230,true);
        row(...block,337);
        row(...block,398,true);
      }
      // 南の主邸裏と北の街区。横丁の幅を残して市街を画面外までつなぐ。
      for (const [u,side] of [[-60,1],[1060,-1]]) {
        for (const [a,b] of [[-238,-63],[61,274]]) {
          for (const shift of [0,65,172,237,342]) row(u,a,u,b,side,shift,shift===65||shift===237);
        }
      }
      for (const block of blocks) {
        if (block[4]>0 ? block[0]<880 && block[2]>0 : block[0]>550) {
          row(...block,500);
          row(...block,562,true);
        }
      }
      scene.place("balad-plaza-tree",218,-231,1.26,heading+18);

      return {
        ...scene,
        terrain: ground,
        name: this.name,
        description: this.description,
        // drawEnemyFort の原点は敵敷居のゲーム座標 u=76。+y 側が出撃の前方になる。
        drawEnemyFort(ctx, x, y, scale) { stamp(ctx, "nassif-house", x, y, scale * fortScale); },
      };
    },
  });
})();
