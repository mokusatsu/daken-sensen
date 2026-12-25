"use strict";

(() => {
  const heading = battleArt.camera.heading;
  const fortScale = 1.7;
  // 中央扉は模型の +y 側。扉下端を敵軍の敷居へ移す距離。
  const doorForward = 32;
  const yaw = heading * Math.PI / 180;
  const sine = Math.sin(yaw), cosine = Math.cos(yaw);
  const box = (x, y, z, rx, ry, rz, material, round = 0) =>
    `b ${x} ${y} ${z} ${rx} ${ry} ${rz} ${round} ${material}`;
  const oval = (x, y, z, rx, ry, rz, material) =>
    `e ${x} ${y} ${z} ${rx} ${ry} ${rz} ${material}`;
  const rod = (x, y, z, ex, ey, ez, radius, material) =>
    `l ${x} ${y} ${z} ${ex} ${ey} ${ez} ${radius} ${material}`;
  const taper = (x, y, z, height, lower, upper, depth, material) =>
    `t ${x} ${y} ${z} ${height} ${lower} ${upper} ${depth} ${material}`;
  const area = (material, points, level = 35, edge = 2) => ({shape: "area", material, points, level, edge});
  const worldArea = (material, points, level = 35, edge = 2) => area(material,
    points.map(([u, v]) => [-(u - 500) * sine - v * cosine, (u - 500) * cosine - v * sine]), level, edge);
  const worldLine = (material, width, points, level = 35, edge = 2) => ({
    ...worldArea(material, points, level, edge), shape: "line", width,
  });

  function zenkovCathedral(){
    const p=[box(0,-5,2,26,23,2,"tea"),box(0,-6,11,24,22,8,"gold"),
      box(0,-6,19,26,23,1,"iv"),box(0,21,13,9,7,13,"gold"),
      box(0,28,7,4,1,7,"deep"),oval(0,28,14,4,1,4,"deep")];
    for(let i=0;i<9;i++){
      p.push(box(0,-6,20+i,26-i*2,24-i,1,["moss","moss","red","iv","moss","sea","moss","gold","red"][i]));
    }
    for(const sign of [-1,1]) {
      for(const y of [-23,-13,-3,7]){
        p.push(box(24*sign,y,10,1,2,5,"deep"),oval(24*sign,y,15,1,2,2,"sky"),
          box(24*sign,y+4,11,1,1,8,"iv"));
      }
      for(const x of [12,20]) p.push(box(x*sign,16,11,2,1,5,"slate"),
        box((x-3)*sign,16,11,1,1,8,"iv"));
      p.push(box(sign*7,28,13,1,1,12,"iv"));
    }
    const crown=(x,y,z,r)=>{
      p.push(taper(x,y,z,6,r,r*.88,1,"iv"),taper(x,y,z+6,2,r+1,r,1,"red"),
        oval(x,y,z+9,r,r,r,"gold"),taper(x,y,z+10,r+2,r,.5,1,"gold"),
        rod(x,y,z+10+r,x,y,z+15+r,.8,"tea"),rod(x-2,y,z+13+r,x+2,y,z+13+r,.6,"tea"));
    };
    for (const x of [-19,19]) for (const y of [-19,9]) crown(x,y,23,4);
    crown(0,-8,30,9);
    p.push(box(0,20,26,10,9,1.4,"iv"),box(0,20,32,8,7,5,"gold"));
    for(const x of [-5,0,5]) p.push(box(x,27,32,1.5,1,3,"wood"));
    p.push(box(-8,20,32,1,3,3,"wood"),taper(0,20,37,11,11,2,1,"moss"),
      taper(0,20,41,2,8,6,1,"red"),oval(0,20,50,5,5,5,"gold"),taper(0,20,52,5,4,0,1,"gold"),
      rod(0,20,56,0,20,61,.8,"tea"),rod(-2,20,59,2,20,59,.8,"tea"));
    return p;
  }

  function northFlowerParterre() {
    return [
      oval(-25, -6, 2.5, 13, 9, 2.5, "moss"),
      oval(-11, 4, 3.1, 15, 10, 3.1, "lime"),
      oval(7, -2, 2.8, 14, 10, 2.8, "moss"),
      oval(23, 5, 2.4, 12, 8, 2.4, "lime"),
      rod(-29, -4, 2, -31, -7, 10, .75, "clay"),
      rod(-16, 4, 2, -17, 8, 13, .7, "tan"),
      rod(0, -2, 2, 3, -7, 12, .72, "clay"),
      rod(17, 4, 2, 19, 8, 10, .65, "tan"),
      oval(-29, -7, 11, 2.1, 1.7, 1.4, "gold"),
      oval(-17, 8, 14, 2.3, 1.8, 1.5, "gold"),
      oval(3, -7, 13, 2.4, 1.8, 1.5, "clay"),
      oval(19, 8, 11, 2, 1.6, 1.35, "gold"),
    ];
  }

  function northBenchAndLamp() {
    return [
      box(-13, -4, 5.6, 12, 2.1, 1.15, "wood", .65),
      box(-13, 1.4, 8.7, 12, .9, 3.1, "wood", .45),
      rod(-22, -4, 1.7, -22, -4, 6.2, .62, "tea"),
      rod(-4, -4, 1.7, -4, -4, 6.2, .62, "tea"),
      rod(18, 5, 1, 18, 5, 22, .9, "tea"),
      rod(18, 5, 20, 12, 5, 23, .65, "tea"),
      rod(18, 5, 20, 24, 5, 23, .65, "tea"),
      oval(11.5, 5, 23.5, 3, 3, 3.2, "iv"),
      oval(24.5, 5, 23.5, 3, 3, 3.2, "iv"),
      box(18, 5, 2.2, 4, 4, 1.2, "ash", 1),
    ];
  }

  function parkLantern() {
    return [box(0,0,2,5,5,2,"slate"),taper(0,0,4,24,2,1,1,"deep"),
      taper(0,0,28,4,2,6,1,"wood"),box(0,0,36,4,4,4,"iv"),
      taper(0,0,40,7,7,1,1,"deep"),oval(0,0,48,1,1,2,"gold")];
  }

  function plantPanfilovAvenue(ground,scene,model){
    const tree=(name,u,v,p,size)=>{
      model(name,p);
      scene.place(name,u,v,size,heading);
    };
    tree("garden-elm",-89,218,[rod(0,0,0,-4,0,23,3,"wood"),oval(7,1,24,23,16,14,"moss"),
      oval(-11,-6,32,16,15,17,"lime"),oval(-8,8,18,16,18,10,"moss")],1.77);
    tree("walk-hornbeam",358,495,[oval(0,0,21,17,16,21,"moss"),oval(9,-4,31,11,12,15,"lime"),
      oval(-14,3,15,11,18,13,"moss")],1.72);
    tree("west-border",764,528,[oval(-20,2,12,13,16,12,"moss"),oval(7,0,19,22,19,19,"moss"),
      oval(16,4,25,13,15,15,"lime"),oval(0,8,23,11,12,9,"lime")],1.87);
    tree("bench-shade",1051,-346,[rod(0,0,0,3,0,36,3,"tea"),rod(-2,1,21,-19,1,34,2,"wood"),
      oval(-15,-4,35,17,21,15,"lime"),oval(11,4,41,21,19,17,"moss"),oval(21,-2,35,12,13,14,"clay")],1.53);
    tree("pine-alley",660,-372,[taper(-14,0,1,53,17,0,1,"moss"),taper(13,4,0,37,14,2,1,"lime"),
      oval(20,9,14,10,14,14,"moss")],1.82);
    tree("linden",239,-342,[rod(0,0,0,2,3,31,4,"wood"),oval(-4,1,31,24,22,25,"moss"),
       oval(12,0,37,14,14,17,"lime"),oval(-19,2,27,12,10,13,"lime")],1.55);
    tree("path-end",1118,443,[oval(0,0,17,25,18,17,"lime"),oval(-7,-6,29,17,19,14,"moss"),
      rod(0,0,0,3,4,30,2,"wood")],1.98);
    tree("meadow",427,729,[oval(-15,0,10,18,13,10,"moss"),oval(10,5,11,20,16,11,"lime"),
      oval(7,4,21,9,9,5,"iv"),oval(-16,2,17,8,7,6,"pink")],1.74);
    tree("crown",924,645,[rod(-5,0,0,-11,4,34,3,"wood"),rod(9,-3,0,19,4,25,3,"wood"),
      oval(-13,0,36,18,18,22,"moss"),oval(15,4,29,17,18,17,"lime"),oval(0,-10,24,17,18,13,"moss")],1.87);
    tree("bloom",563,-603,[oval(0,0,8,26,17,8,"moss"),oval(10,0,16,14,12,7,"red"),oval(-12,0,16,12,8,6,"iv")],1.7);
    tree("rose-bed",575,637,[oval(0,0,7,31,18,7,"moss"),oval(-15,3,13,7,6,6,"red"),
      oval(1,0,12,9,7,7,"pink"),oval(14,-3,11,7,9,6,"iv"),oval(19,6,11,8,6,5,"red")],1.55);
    tree("birches",162,388,[rod(-10,0,0,-14,4,43,2,"iv"),rod(4,2,0,13,-3,36,2,"iv"),
      rod(-11,0,25,3,2,39,1,"wood"),oval(-17,2,36,14,13,18,"moss"),
      oval(14,-3,39,14,11,14,"lime"),oval(-4,5,46,13,11,14,"lime")],1.32);
    tree("fork",269,404,[rod(0,0,0,-3,-1,22,4,"wood"),rod(-3,-1,19,15,4,40,2,"wood"),
      rod(-3,-1,19,-13,0,36,3,"tea"),oval(-13,0,41,18,21,16,"moss"),
      oval(12,3,34,20,18,15,"moss"),oval(7,2,45,15,14,13,"lime")],1.33);
    tree("poplar",736,387,[rod(1,0,0,3,-2,43,3,"wood"),oval(2,0,34,12,17,26,"moss"),
      oval(-12,0,31,10,11,16,"lime"),oval(4,-6,45,9,10,15,"lime")],1.34);
    tree("broad",893,409,[rod(-4,2,0,0,1,31,4,"tea"),rod(0,0,15,19,2,28,3,"wood"),
      oval(-10,0,31,23,20,17,"moss"),oval(17,2,31,17,22,16,"lime"),
      oval(0,0,40,22,18,14,"moss"),oval(-7,4,47,15,17,8,"lime")],1.48);
    tree("red-leaf",816,-310,[rod(5,0,0,-3,0,26,3,"wood"),rod(0,0,12,13,2,22,2,"tea"),
      oval(-9,0,25,20,18,15,"clay"),oval(14,0,22,14,18,15,"sun"),oval(2,2,35,17,16,12,"lime")],1.25);
    tree("fir-pair",118,-319,[taper(10,0,0,60,17,0,1,"moss"),taper(10,0,23,38,13,0,1,"lime"),
      taper(-14,9,0,43,15,1,1,"moss"),oval(-20,-9,7,11,12,8,"lime")],1.46);
  }

  function parkPlan() {
    const layers = [];
    const patch = (material, points, level = 35, edge = 2) => layers.push(worldArea(material, points, level, edge));
    const line = (material, width, points, level = 35, edge = 2) => layers.push(worldLine(material, width, points, level, edge));
    patch("grass", [[-980,-1160],[1840,-1160],[1840,1160],[-980,1160]]);
    patch("lawn", [[-610,-940],[1670,-940],[1670,940],[-610,940]], 35, 18);
    patch("paving", [[-120,-237],[175,-249],[454,-241],[786,-224],[1160,-185],[1570,-80],[1570,96],[1160,202],[786,243],[454,257],[175,249],[-120,235]], 35, 10);
    patch("palePaving", [[-103,-139],[225,-161],[441,-154],[676,-138],[676,147],[441,163],[225,156],[-103,132]], 35, 8);
    patch("paving", [[182,132],[277,158],[449,395],[662,618],[787,734],[903,720],[742,536],[556,319],[372,94]], 35, 8);
    patch("paving", [[201,-132],[308,-157],[501,-372],[712,-550],[857,-650],[973,-621],[784,-436],[579,-244],[375,-83]], 35, 8);
    patch("palePaving", [[985,114],[1175,134],[1337,238],[1510,422],[1606,426],[1435,189],[1172,-2],[986,-26]], 35, 7);
    patch("palePaving", [[982,-120],[1168,-132],[1360,-247],[1542,-429],[1636,-426],[1458,-176],[1171,6],[988,27]], 35, 7);
    patch("mulch", [[51,304],[250,286],[388,393],[238,546],[70,493],[-37,411]], 35, 5);
    patch("mulch", [[78,-299],[255,-278],[405,-397],[237,-560],[39,-487],[-44,-395]], 35, 5);
    patch("flower", [[506,532],[649,579],[753,703],[676,776],[526,680],[444,588]], 35, 5);
    patch("flower", [[494,-522],[647,-581],[762,-702],[677,-775],[530,-680],[439,-590]], 35, 5);
    line("pavingJoint", 5, [[-93,-1],[116,4],[321,4],[541,4],[754,3],[1010,2],[1286,4],[1555,5]], 35, 1);
    line("pavingJoint", 4, [[-49,128],[213,117],[438,115],[666,105]], 35, 1);
    line("pavingJoint", 4, [[-49,-126],[213,-116],[438,-115],[666,-105]], 35, 1);
    line("pavingJoint", 4, [[255,158],[448,394],[645,613],[884,729]], 35, 1);
    line("pavingJoint", 4, [[281,-155],[500,-370],[706,-548],[945,-634]], 35, 1);
    line("pavingJoint", 4, [[1000,96],[1190,91],[1352,0],[1553,-79]], 35, 1);
    // 分岐の先で園路が芝生の両側を巡る。
    patch("grass",[[256,0],[477,-130],[803,-152],[1016,-66],[1084,0],[1000,81],[808,146],[505,132]],35,7);
    line("palePaving",52,[[202,0],[387,-119],[623,-203],[870,-193],[1040,-106],[1164,0],[1008,127],[799,198],[555,175],[391,111],[202,0]],35,4);
    line("paving",32,[[170,0],[367,0],[688,10],[962,-13],[1220,0]],35,2);
    line("pavingJoint",6,[[203,0],[387,-119],[623,-203],[870,-193],[1040,-106],[1164,0],[1008,127],[799,198],[555,175],[391,111],[203,0]],35,1);
    // 道で分かれた林の外形と樹冠の高さを区画ごとに定義。
    patch("evergreen",[[-383,-847],[221,-870],[401,-573],[329,-443],[154,-416],[44,-305],[-89,-203],[-225,-272]],42,29);
    patch("tips",[[-227,-522],[-107,-575],[85,-452],[44,-364],[-111,-288],[-232,-324]],47,22);
    patch("leaves",[[448,-976],[1233,-944],[1302,-388],[1145,-315],[923,-335],[823,-406],[851,-535],[1002,-676],[857,-716],[619,-618]],44,31);
    patch("evergreen",[[623,-457],[742,-561],[855,-544],[799,-400],[973,-349],[941,-296],[646,-313],[552,-349]],41,24);
    patch("tips",[[972,-608],[1106,-684],[1205,-524],[1174,-368],[1078,-392],[963,-487]],50,30);
    patch("leaves",[[-562,19],[-207,15],[-89,137],[-37,324],[47,479],[219,577],[342,520],[433,677],[351,806],[-502,777]],44,19);
    patch("evergreen",[[-260,166],[-118,210],[-51,402],[82,539],[178,613],[38,678],[-249,468]],49,37);
    patch("tips",[[143,529],[227,451],[320,471],[419,647],[307,681],[237,580]],43,18);
    patch("evergreen",[[627,422],[817,472],[873,388],[1016,322],[1184,401],[1257,729],[1043,939],[932,812],[947,662],[809,557],[738,582]],43,30);
    patch("leaves",[[764,493],[865,444],[1030,476],[1110,610],[991,705],[902,591]],49,23);
    patch("tips",[[1201,270],[1360,380],[1548,499],[1540,767],[1260,633]],44,19);
    patch("evergreen",[[1288,-185],[1492,-296],[1648,-389],[1637,-52],[1371,-13]],45,16);
    return layers;
  }

  const terrain = {
    type: "town", base: "grass", path: "stone",
    colors: {
      evergreen:"#527047",tips:"#99ac56",leaves:"#779743",grass: "#849766", lawn: "#9baa73", paving: "#c9c1ad", palePaving: "#dfd3bd",
      pavingJoint: "#a49b8c", mulch: "#71654e", flower: "#ae7869", sky: "#a6a99b",
    },
    walkableMaterials: ["grass", "lawn", "paving", "palePaving", "pavingJoint", "mulch", "flower"],
    features: parkPlan(),
  };
  const fort = zenkovCathedral();

  registerRegionalField({
    country: "asia", id: 22, key: "kazakhstan", place: "カザフスタン",
    name: "アルマトイ、パンフィロフ公園の昇天大聖堂",
    site: "カザフスタン共和国アルマトイ、パンフィロフ公園。昇天大聖堂の西正面前庭、北・南の園路と並木",
    landmark: "黄と白の木造壁、中央鐘楼の西扉、緑の色屋根、金色のドーム、枝道が広がる石敷きの前庭",
    description: "昇天大聖堂の西正面にある中央扉から、石敷きの前庭がパンフィロフ公園の横断園路へ続く。北側には花壇と高い落葉樹、南側には芝地、ベンチ、低木と白樺を寄せ、金色のドームを並木の上へ残した。実際の公園の広い並木道と四周の街路は、十レーンの前庭と二本の枝道に縮めている。",
    sources: [
      ["Kazakhstan.travel｜昇天大聖堂の木造構法、建設年、パンフィロフ公園内の位置", "https://kazakhstan.travel/en/attractions/403"],
      ["Kazakhstan.travel｜パンフィロフ公園の並木、大聖堂、記念施設と園路", "https://kazakhstan.travel/en/attractions/402"],
      ["カザフスタン政府｜アルマトイ案内、パンフィロフ公園と周辺街路", "https://www.gov.kz/api/v1/public/assets/2025/1/28/239ac9207dfa417d6d151a19bdf04d6b_original.41867142.pdf#page=67"],
      ["昇天大聖堂公式｜大聖堂の沿革と修復後の建物", "https://cathedral.kz/ru/pages/about-the-temple"],
      ["昇天大聖堂公式バーチャルツアー｜西正面の中央扉、階段、鐘楼", "https://cathedral.kz/3dtour/tour.html"],
      ["OpenStreetMap｜昇天大聖堂の建物輪郭とパンフィロフ公園の園路", "https://www.openstreetmap.org/way/50648292"],
      ["Sobory.ru｜昇天大聖堂西正面の鐘楼と屋根", "https://sobory.ru/photo/501324"],
      ["Wikimedia Commons｜Zenkov Cathedral、樹冠と黄白緑の外観", "https://commons.wikimedia.org/wiki/File:Zenkov_Cathedral,_Almaty.jpg"],
    ],
    terrain, fort, fortScale,
    build(art, {renderer, model, stamp, sceneryFrame}) {
      const ground = createJapanLandscape(renderer, art.camera, terrain, this.id);
      const scene = createFieldScenery(ground, sceneryFrame, terrain.colors.sky, art.camera.pitch);
      model("zenkov-cathedral",fort);
      model("zenkov-flower",northFlowerParterre());
      model("zenkov-bench",northBenchAndLamp());
      model("zenkov-lamp",parkLantern());
      plantPanfilovAvenue(ground,scene,model);
      scene.place("zenkov-flower",761,264,1,heading+90);
      scene.place("zenkov-bench",205,305,1,heading+90);
      scene.place("zenkov-lamp",975,-262,1.25,heading-90);

      const entranceX = sine * doorForward * fortScale;
      const entranceY = -cosine * art.camera.pitch * doorForward * fortScale;
      return {
        ...scene,
        terrain: ground,
        name: this.name,
        description: this.description,
        drawEnemyFort(ctx, x, y, scale) {
          stamp(ctx, "zenkov-cathedral", x + entranceX * scale, y + entranceY * scale, scale * fortScale);
        },
      };
    },
  });
})();
