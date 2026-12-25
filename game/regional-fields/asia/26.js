"use strict";

(() => {
  const heading = battleArt.camera.heading;
  const fortScale = 2.13;
  const doorForward = 23;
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

  function goldenGate() {
    // 門脇で折り返す連窓と瓦の軒。奥の宮殿側は長い出格子につなぐ。
    return [
      box(0,2,12,33,10,12,"clay"),box(0,1,24,35,14,1,"ink"),
      box(0,0,26,34,11,1,"tea"),box(0,0,28,32,6,1,"red"),box(0,0,30,30,2,1,"wood"),
      box(0,12,15,33,2,5,"deep"),box(0,13,9,34,2,1,"wood"),
      box(0,13,21,34,2,1,"wood"),box(-33,1,15,1,10,5,"deep"),
      box(-33,1,9,2,11,1,"wood"),box(-33,1,21,2,11,1,"wood"),
      box(-34,-4,15,1,1,5,"tea"),box(-34,4,15,1,1,5,"tea"),
      box(-30,14,15,1,1,5,"tea"),box(-23,14,15,1,1,5,"tea"),box(-16,14,15,1,1,5,"tea"),
      box(15,14,15,1,1,5,"tea"),box(21,14,15,1,1,5,"tea"),box(28,14,15,1,1,5,"tea"),
      box(0,14,12,11,2,12,"red"),box(0,16,10,7,1,10,"gold"),box(0,17,9,5,1,9,"deep"),
      oval(0,16,21,9,1.5,4,"gold"),oval(0,17,21,4,1,2,"tea"),
      rod(-10,17,22,0,17,28,1,"gold"),rod(0,17,28,10,17,22,1,"gold"),
      box(0,12,30,12,7,1,"wood"),box(0,12,32,10,4,1,"red"),oval(0,12,35,2,2,3,"gold")
    ];
  }

  // 石敷きに面した木造の出格子。中央の張り出しと両端の窓帯を軒下に収める。
  function palaceFront(model,scene){
    const gallery=[box(0,-2,10,34,8,10,"clay"),box(0,6,12,34,3,4,"ink"),
      box(0,7,7,34,3,1,"wood"),box(0,7,17,34,4,1,"wood"),
      box(0,1,20,35,11,1,"deep"),box(0,0,22,34,8,1,"tea"),box(0,0,24,33,4,1,"clay"),
      box(-5,9,12,10,2,5,"wood"),box(-5,11,12,8,1,4,"deep")];
    // 中央の張り出しは下の斜材で受け、左右の柱間には別々の透かしを入れる。
    gallery.push(rod(-13,6,2,-13,12,8,1.4,"wood"),rod(3,6,2,3,12,8,1.4,"wood"),
      box(-5,10,18,12,5,1,"tea"),box(-5,12,11,9,1,.8,"wood"),
      rod(-13,13,8,-5,13,16,1,"tan"),rod(-5,13,16,3,13,8,1,"tan"),
      box(-25,10,12,1,2,5,"wood"),box(-31,10,12,1,2,5,"wood"),
      box(-19,10,12,1,2,5,"wood"),box(18,10,12,12,1,.8,"tea"),
      box(8,10,12,1,2,5,"wood"),box(21,10,12,1,2,5,"wood"),box(30,10,12,1,2,5,"wood"));
    model("lattice",gallery);
    scene.place("lattice",-2,-155,2.28,heading);
    model("court-loggia",[box(0,0,3,30,22,3,"slate"),box(-14,-9,13,16,11,7,"clay"),
      box(12,-15,14,10,7,8,"tea"),box(-8,0,14,5,4,8,"deep"),
      rod(-26,16,6,-26,16,24,2,"wood"),rod(3,16,6,3,16,24,2,"wood"),
      rod(24,16,6,24,16,24,2,"wood"),rod(-26,16,15,-17,16,23,1.6,"tan"),
      rod(24,16,16,17,16,23,1.5,"tan"),box(0,16,23,32,3,2,"wood"),
      box(0,0,25,34,25,1,"ink"),box(0,0,27,31,21,1,"tea"),
      box(0,-3,29,27,14,1,"clay"),box(0,-5,31,22,7,1,"red"),
      rod(-23,-5,33,25,-5,33,2,"tea")]);
    scene.place("court-loggia",-23,281,1.88,heading);
  }
  function westTalejuPavilion() {
    return [
      box(0, -3, 8.5, 17, 14, 8.5, "clay", 1),
      box(0, 9, 9.2, 6.1, 1.2, 7.2, "deep", .7),
      box(0, 10.2, 2.2, 7.4, 1.1, 1.7, "slate", .5),
      box(-9, 10.1, 15, 3.2, 1, 3.5, "deep", .45),
      box(9, 10.1, 15, 3.2, 1, 3.5, "deep", .45),
      box(0, -2, 18.2, 19, 16, 1.5, "wood", .55),
      box(0, -2, 20.1, 19, 12.5, 1, "red"),
      box(0, -2, 21.6, 19, 8.8, 1, "wood"),
      box(0, -2, 23.1, 19, 5.2, 1, "clay"),
      box(0, -2, 24.6, 19, 1.7, 1, "wood"),
      box(0, -2, 30, 10.5, 9, 5.4, "clay", .75),
      box(0, -2, 35.7, 12.2, 10.5, 1.4, "wood", .55),
      box(0, -2, 37.5, 12.2, 7.5, 1, "red"),
      box(0, -2, 39, 12.2, 4.6, 1, "wood"),
      box(0, -2, 40.5, 12.2, 1.7, 1, "clay"),
      taper(0, -2, 42.1, 8.5, 4.6, .9, 1, "wood"),
      oval(0, -2, 51.3, 2.4, 2.4, 2, "gold"),
      rod(-13.5, -2, 20, -13.5, -2, 29.4, .72, "tan"),
      rod(13.5, -2, 20, 13.5, -2, 29.4, .72, "tan"),
    ];
  }

  function eastTempleTower(){
    return [box(0,0,3,25,25,3,"slate"),box(0,0,9,21,21,3,"tan"),
      box(0,0,20,13,13,9,"ash"),box(0,13,18,5,1,6,"deep"),
      box(0,0,30,17,17,2,"iv"),taper(0,0,32,18,14,6,1,"tan"),
      oval(0,0,51,8,8,5,"iv"),rod(0,0,54,0,0,62,2,"gold")];
  }

  function westCourtyardTree() {
    return [
      rod(-2, 1, 0, 1, 0, 20, 1.7, "wood"),
      rod(0, 0, 12, -14, 4, 24, .84, "wood"),
      rod(1, 0, 14, 12, -5, 28, .76, "wood"),
      rod(-1, 0, 16, -4, -11, 29, .68, "wood"),
      oval(-12, 4, 25, 10, 8, 7, "moss"),
      oval(10, -5, 29, 11, 9, 8, "lime"),
      oval(-4, -11, 30, 9, 8, 7, "moss"),
      oval(0, 1, 36, 12, 10, 7, "lime"),
    ];
  }

  function eastCourtyardTree() {
    return [
      rod(2, -1, 0, -1, 2, 18, 1.8, "wood"),
      rod(-1, 2, 10, -13, -5, 25, .82, "wood"),
      rod(-1, 2, 12, 13, 5, 23, .78, "wood"),
      rod(0, 1, 15, 4, 12, 31, .66, "wood"),
      oval(-13, -5, 25, 11, 9, 7, "lime"),
      oval(13, 5, 24, 10, 8, 7, "moss"),
      oval(4, 12, 31, 9, 8, 7, "lime"),
      oval(-1, 1, 35, 13, 10, 7, "moss"),
    ];
  }

  function squarePlan() {
    const layers = [];
    const patch = (material, points, level = 35, edge = 2) => layers.push(worldArea(material, points, level, edge));
    const line = (material, width, points, level = 35, edge = 2) => layers.push(worldLine(material, width, points, level, edge));
    patch("outerBrick", [[-970, -1060], [1840, -1060], [1840, 1060], [-970, 1060]], 35, 18);
    patch("plazaBrick", [[-110, -234], [1080, -234], [1260, -186], [1260, 186], [1080, 234], [-110, 234]], 35, 8);
    patch("warmBrick", [[-112, -410], [1145, -410], [1290, -290], [1290, -250], [-102, -250]], 35, 8);
    patch("warmBrick", [[-112, 410], [1145, 410], [1290, 290], [1290, 250], [-102, 250]], 35, 8);
    patch("alley", [[-225, -570], [980, -570], [1200, -470], [1200, -422], [-180, -422]], 35, 8);
    patch("alley", [[-225, 570], [980, 570], [1200, 470], [1200, 422], [-180, 422]], 35, 8);
    patch("court", [[-210, -200], [84, -200], [84, 200], [-210, 200]], 35, 6);
    patch("court", [[985, -270], [1350, -270], [1350, 270], [985, 270]], 35, 8);
    line("mortar", 4, [[-145, -194], [248, -202], [615, -196], [1055, -177]], 35, 1);
    line("mortar", 4, [[-145, 194], [248, 202], [615, 196], [1055, 177]], 35, 1);
    line("mortar", 3, [[-90, -110], [277, -116], [667, -102], [1115, -58]], 35, 1);
    line("mortar", 3, [[-90, 110], [277, 116], [667, 102], [1115, 58]], 35, 1);
    line("mortar", 3, [[65, -230], [70, 0], [64, 230]], 35, 1);
    line("mortar", 3, [[258, -230], [252, 0], [261, 230]], 35, 1);
    line("mortar", 3, [[454, -230], [447, 0], [455, 230]], 35, 1);
    line("mortar", 3, [[655, -230], [650, 0], [658, 230]], 35, 1);
    line("mortar", 3, [[855, -230], [848, 0], [858, 230]], 35, 1);
    line("darkJoint", 6, [[-130, -348], [165, -348], [438, -344], [740, -330], [1086, -300]], 35, 1);
    line("darkJoint", 6, [[-130, 348], [165, 348], [438, 344], [740, 330], [1086, 300]], 35, 1);
    line("mortar", 3, [[-172, -492], [144, -492], [486, -493], [810, -486], [1100, -455]], 35, 1);
    line("mortar", 3, [[-172, 492], [144, 492], [486, 493], [810, 486], [1100, 455]], 35, 1);
    patch("court",[[39,354],[223,352],[237,561],[74,569]],37);
    patch("court",[[835,379],[1064,381],[1081,642],[846,636]],38);
    line("court",52,[[382,243],[403,490],[512,512],[542,802]]);
    line("alley",58,[[1220,-720],[1129,-395],[1046,-191],[1090,170],[1251,603]]);
    line("outerBrick",92,[[103,684],[248,695],[665,658],[932,734]]);
    patch("garden",[[35,619],[275,570],[238,708],[145,752],[17,691]]);
    patch("garden",[[548,-389],[805,-508],[1100,-464],[1030,-597],[439,-577]]);
    patch("garden",[[-228,-290],[-82,-244],[-40,259],[-219,313]]);
    // 西側回廊と東の奥に折れる宮殿棟は地形の煉瓦壁として接続。
    patch("warmBrick",[[-19,60],[19,60],[19,216],[-16,216]],68,0);
    patch("darkJoint",[[1,60],[15,60],[15,216],[1,216]],72,0);
    patch("court",[[-78,216],[-62,216],[-62,331],[6,331],[6,350],[-78,350]],56,0);
    patch("outerBrick",[[-24,-217],[18,-217],[18,-378],[-132,-378],[-132,-344],[-24,-344]],74,0);
    patch("darkJoint",[[-12,-219],[10,-219],[10,-370],[-121,-370],[-121,-355],[-12,-355]],82,0);
    return layers;
  }

  const terrain = {
    type: "town", base: "outerBrick", path: "stone",
    colors: {
      garden:"#81894e",outerBrick: "#ac725d", plazaBrick: "#ca8667", warmBrick: "#ba755d", court: "#d29672",
      alley: "#935b4d", mortar: "#8b5b4e", darkJoint: "#70494a", sky: "#a88d78",
    },
    walkableMaterials: ["outerBrick", "plazaBrick", "warmBrick", "court", "alley", "mortar", "darkJoint"],
    features: squarePlan(),
  };
  const fort = goldenGate();

  registerRegionalField({
    country: "asia", id: 26, key: "nepal", place: "ネパール",
    name: "バクタプル、ダルバール広場のゴールデン・ゲート",
    site: "ネパール・バクタプル、ダルバール広場北縁のタレジュ複合体。ゴールデン・ゲートと55窓の宮殿の南面",
    landmark: "暗い通り抜け開口を囲む金色のトラナ、赤煉瓦の門楼、木格子窓の帯、横長につながる宮殿の軒",
    description: "広場北縁のゴールデン・ゲート中央開口から、焼成煉瓦の舗装が南の市街路へ開く。門の脇には55窓の宮殿の格子窓と中庭の塀を連ね、西側は出格子の商家、東側は彫刻窓の街区と路地へつないだ。戦闘用には、王宮の前庭から南へ延びる平らな煉瓦面を十レーンの幅に整えている。",
    sources: [
      ["Nepal Tourism Board｜バクタプルとダルバール広場", "https://ntb.gov.np/bhaktapur"],
      ["Nepal Tourism Board｜世界遺産冊子、ゴールデン・ゲートと55窓の宮殿", "https://trade.ntb.gov.np/wp-content/uploads/2023/04/world-heritage-sites-booklet.pdf#page=10"],
      ["Bhaktapur Durbar Square plan｜王宮、ゴールデン・ゲート、広場の配置", "https://www.nicee.org/nepaleq/12NAMC_Nepal-IITK.pdf#page=51"],
      ["UNESCO｜バクタプル世界遺産の地図", "https://whc.unesco.org/en/list/121/maps/"],
      ["UBC research｜55窓の宮殿と門の位置関係", "https://shneiderman-commons.sites.olt.ubc.ca/files/2025/04/Building-a-cultural-city-OA-version.pdf#page=8"],
      ["Historic earthquake-resilient structures｜55窓の南面の窓列", "https://static1.squarespace.com/static/54f63721e4b028af4a737125/t/5a9990efc83025d54e2ea668/1520013559993/2017_Nepal_EQ_Spectra.pdf#page=15"],
      ["Wikimedia Commons｜Golden Gate, Bhaktapur Durbar Square", "https://commons.wikimedia.org/wiki/File:Golden_Gate,_Bhaktapur_Durbar_Square1.jpg"],
    ],
    terrain, fort, fortScale,
    build(art, {renderer, model, stamp, sceneryFrame}) {
      const ground = createJapanLandscape(renderer, art.camera, terrain, this.id);
      const scene = createFieldScenery(ground, sceneryFrame, terrain.colors.sky, art.camera.pitch);
      model("durbar-golden-gate", fort);
      palaceFront(model,scene);
      model("durbar-west-taleju-pavilion", westTalejuPavilion());
      model("durbar-east-temple-tower", eastTempleTower());
      scene.place("durbar-west-taleju-pavilion", -36, 459, 2.09, heading);
      scene.place("durbar-east-temple-tower", 815, -316, 1.85, heading);
      model("durbar-west-courtyard-tree", westCourtyardTree());
      model("durbar-east-courtyard-tree", eastCourtyardTree());
      const building=(name,parts,u,v,size,angle=90)=>{
        model(name,parts);
        scene.place(name,u,v,size,heading+angle);
      };
      const tiles=(width,depth,z,pitch,roof)=>Array.from({length:depth/2},(_,i)=>
        box(0,0,z+i*pitch,width-i,depth-i*2,1.1,i===0?"deep":roof));
      building("gallery",[box(0,0,12,31,17,12,"clay"),box(0,16,14,29,3,8,"wood"),
        ...tiles(35,20,25,1.1,"tea"),...[-22,-11,0,11,22].map(x=>box(x,19,14,4,1,6,"deep"))],142,-371,2.26,90);
      building("merchant",[box(0,0,17,23,15,17,"tan"),box(-14,15,9,4,2,9,"ink"),
        box(7,15,11,7,1,5,"tea"),box(0,14,26,24,3,5,"deep"),...tiles(28,21,34,1.2,"wood")],292,-382,2.14,90);
      building("eastern-portico",[box(0,0,3,33,18,3,"tan"),box(0,-11,14,31,3,11,"wood"),
        ...[-27,-14,0,14,27].map(x=>rod(x,11,5,x,11,24,1.7,"tea")),...tiles(35,18,25,1,"slate")],518,-319,2.15,90);
      building("carved-window",[box(0,0,18,25,17,18,"clay"),box(0,17,23,21,3,7,"wood"),
        box(0,21,23,17,1,5,"deep"),box(0,17,6,4,1,6,"ink"),...tiles(31,22,37,1.25,"clay")],665,-312,2.12,90);
      building("terrace-house",[box(0,0,13,34,18,13,"tan"),box(0,0,28,35,20,2,"tea"),
        box(12,1,36,17,16,6,"wood"),box(12,1,44,21,18,2,"clay"),
        ...[-23,0,23].map(x=>box(x,18,12,5,1,9,"deep"))],955,-365,2.32,90);
      const shrine=[box(0,0,3,34,33,3,"tan"),box(0,0,8,28,27,2,"tea"),
        box(0,0,17,17,17,8,"wood"),box(0,17,16,5,1,7,"ink"),
        ...tiles(31,30,24,.87,"slate"),box(0,0,39,12,12,5,"tea"),...tiles(22,20,43,1,"wood"),
        taper(0,0,52,9,4,0,1,"gold")];
      for(const x of [-22,-11,11,22])for(const y of [-21,21])shrine.push(rod(x,y,9,x,y,25,1.4,"red"));
      building("courtyard-shrine",shrine,146,468,1.93,0);
      const bazaar=[box(0,0,16,29,16,16,"clay"),box(0,16,9,24,1,9,"deep"),
        box(0,18,19,31,5,1,"wood"),box(0,16,25,23,3,5,"wood"),...tiles(35,22,33,1.2,"tea")];
      for(const x of [-25,-15,-5,5,15,25])bazaar.push(box(x,19,10,1,2,10,"tan"),box(x,19,25,3,1,4,"ink"));
      building("balcony",bazaar,306,418,1.79);
      building("stone-spout",[box(0,0,2,33,25,2,"tan"),box(0,0,4,24,17,1,"slate"),box(0,-19,10,33,5,8,"ash"),
        box(-27,0,6,4,20,3,"ash"),box(27,0,6,4,20,3,"ash"),rod(0,-17,13,0,-9,10,2,"gold")],466,394,1.55,0);
      const carve=[box(0,0,22,22,16,22,"tea"),box(0,0,18,23,17,1,"wood"),box(0,0,32,25,18,1,"deep"),
        ...tiles(27,22,45,1.3,"clay"),box(0,16,8,6,1,8,"wood")];
      for(const x of [-14,0,14])for(const z of [25,38])carve.push(box(x,16,z,4,2,4,"deep"),box(x,18,z,1,1,4,"tan"));
      building("woodcarver",carve,612,441,1.94);
      building("shelter",[box(0,0,2,34,17,2,"tea"),box(0,-12,12,31,2,11,"tan"),
        ...[-29,-9,9,29].map(x=>rod(x,13,2,x,13,23,2,"wood")),...tiles(35,18,22,1.2,"slate")],729,448,1.9);
      building("stepped-tower",[box(0,0,4,34,32,4,"tea"),box(0,0,10,27,25,3,"clay"),
        box(0,0,17,21,20,4,"tan"),box(0,0,29,14,14,9,"wood"),
        box(0,14,28,6,1,8,"ink"),...tiles(23,22,37,1,"slate"),taper(0,0,47,14,5,0,1,"gold")],953,522,2.29,0);
      building("column",[box(0,0,2,15,15,2,"slate"),box(0,0,6,10,10,2,"ash"),
        taper(0,0,8,39,4,3,1,"tan"),box(0,0,48,7,7,2,"slate"),oval(0,0,54,4,6,5,"gold")],198,-265,1.41);
      building("backcourt",[box(0,0,11,31,18,11,"tan"),...tiles(34,22,23,1.4,"red"),
        ...[-24,-9,6,21].map(x=>box(x,18,12,4,1,6,"deep"))],370,624,2.3,0);
      building("brick-house",[box(0,0,18,21,21,18,"wood"),box(0,0,37,26,24,2,"tan"),
        ...tiles(27,24,38,1,"tea"),...[-13,0,13].map(x=>box(x,21,23,4,1,6,"ink"))],539,611,2.04);
      scene.place("durbar-west-courtyard-tree", 476, 495, 1.81, heading + 18);
      scene.place("durbar-east-courtyard-tree", 412, -354, 1.64, heading - 24);
      building("peepal",[rod(0,0,0,2,0,25,4,"tea"),rod(2,0,18,-14,2,31,2,"wood"),
        oval(-14,3,33,19,18,17,"moss"),oval(13,0,29,21,19,14,"lime"),oval(1,-5,41,19,18,13,"moss")],727,-483,1.79);
      building("garden-tree",[rod(0,0,0,5,2,28,3,"wood"),oval(-10,4,21,19,14,14,"moss"),
        oval(10,-2,28,17,21,19,"lime"),oval(-7,1,34,14,15,12,"lime")],172,675,1.85);
      building("banyan",[rod(0,-3,0,0,2,29,4,"wood"),rod(-12,2,0,-7,2,29,2,"tea"),
        oval(-14,0,28,19,19,11,"moss"),oval(15,-4,29,19,20,16,"moss"),oval(1,3,36,23,19,13,"lime")],-124,161,1.98);
      building("palace-court",[box(0,0,16,28,17,16,"clay"),...tiles(33,22,33,1.3,"slate"),
        box(0,17,20,23,1,6,"deep"),...[-18,-10,-2,6,14].map(x=>box(x,19,20,1,1,6,"wood"))],-148,8,2.07,0);
      building("palace-back",[box(0,0,17,31,20,17,"tea"),...tiles(35,24,34,1,"wood"),
        box(0,20,17,26,1,11,"tan"),...[-18,0,18].map(x=>box(x,21,16,4,1,9,"deep"))],-144,-148,2,0);
      building("weavers",[box(0,0,14,32,19,14,"tea"),box(0,18,12,25,2,10,"wood"),
        ...tiles(35,22,29,1,"clay"),box(8,20,12,7,1,9,"ink")],765,695,2.36);
      building("far-corner",[box(0,0,18,25,24,18,"clay"),box(0,0,38,29,28,2,"wood"),
        ...tiles(32,28,40,1,"tea"),box(0,24,22,18,2,7,"deep")],1226,441,2.04);
      building("corner-fig",[rod(0,0,0,-4,-4,20,3,"tea"),oval(0,0,21,21,17,14,"moss"),
        oval(-11,3,29,15,14,11,"lime")],1136,305,1.72);
      building("red-annex",[box(0,0,19,31,16,19,"tea"),...tiles(35,18,39,1.4,"red"),
        ...[-22,-8,8,22].map(x=>box(x,16,21,4,1,7,"deep"))],395,-539,2.22,90);

      const entranceX = sine * doorForward * fortScale;
      const entranceY = -cosine * art.camera.pitch * doorForward * fortScale;
      return {
        ...scene,
        terrain: ground,
        name: this.name,
        description: this.description,
        drawEnemyFort(ctx, x, y, scale) {
          stamp(ctx, "durbar-golden-gate", x + entranceX * scale, y + entranceY * scale, scale * fortScale);
        },
      };
    },
  });
})();
