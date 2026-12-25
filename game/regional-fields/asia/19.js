"use strict";

(() => {
  const heading = battleArt.camera.heading, court = 35, fortScale = 1.92;
  const yaw = heading * Math.PI / 180, sine = Math.sin(yaw), cosine = Math.cos(yaw);
  const box = (x, y, z, rx, ry, rz, material, round = 0) =>
    `b ${x} ${y} ${z} ${rx} ${ry} ${rz} ${round} ${material}`;
  const oval = (x, y, z, rx, ry, rz, material) => `e ${x} ${y} ${z} ${rx} ${ry} ${rz} ${material}`;
  const rod = (x, y, z, ex, ey, ez, radius, material) =>
    `l ${x} ${y} ${z} ${ex} ${ey} ${ez} ${radius} ${material}`;
  const taper = (x, y, z, height, lower, upper, depth, material) =>
    `t ${x} ${y} ${z} ${height} ${lower} ${upper} ${depth} ${material}`;
  const area = (material, points, level = court, edge = 2) => ({shape: "area", material, points, level, edge});
  const worldArea = (material, points, level = court, edge = 2) => area(material,
    points.map(([u, v]) => [-(u - 500) * sine - v * cosine, (u - 500) * cosine - v * sine]), level, edge);
  const worldLine = (material, width, points, level = court, edge = 2) => ({
    ...worldArea(material, points, level, edge), shape: "line", width,
  });

  // 間口を正面にした尖頭アーチ。上へ行くほど青釉の帯を中心へ寄せる。
  function arch(p,x,y,z,w,h,edge) {
    p.push(box(x,y,z+h*.35,w,1,h*.35,"deep"));
    for (let i=0;i<=5;i++) {
      const r=w*Math.sqrt(1-i/5);
      p.push(box(x,y,z+h*(.7+i*.06),r+.9,1,h*.035+.4,edge));
      if (i<5) p.push(box(x,y+.6,z+h*(.7+i*.06),r,.8,h*.035,"deep"));
    }
    for(const sign of [-1,1]) p.push(box(x+sign*(w+.6),y,z+h*.35,.65,1,h*.35,edge));
  }

  function tillaKari() {
    const p=[box(0,-14,14,33,10,14,"tan"), box(0,-14,28,33,10,1,"iv"),
      box(0,-10,20,10,7,20,"tea"), box(0,-3,22,10,1,19,"sky"),
      box(0,-2,40,10,1,1,"gold")];
    arch(p,0,-1.5,0,6,29,"sea");
    for(const sign of [-1,1]) {
      for (const x of [15,23,30]) for(const z of [2,15]) arch(p,x*sign,-4,z,2.4,10,"iv");
      p.push(taper(sign*32,-6,0,31,3.2,2.1,1,"tea"),taper(sign*32,-6,30,3,2.8,2.9,1,"sea"),
        box(sign*8,-1.5,20,.55,.6,18,"gold"));
    }
    p.push(taper(-18,-22,24,12,11,10,1,"sky"),taper(-18,-22,35,2,11,11,1,"gold"),
      oval(-18,-22,39,12,12,12,"sea"), taper(-18,-22,49,4,7,1,1,"sea"),rod(-18,-22,51,-18,-22,56,.8,"gold"));
    return p;
  }

  function ulughBegWing() {
    const p=[box(0,0,14,34,13,14,"tan"),box(0,0,28,34,14,1,"iv"),
      box(0,0,22,12,15,22,"tea"),box(0,14,23,12,1,21,"sky"),box(0,-15,43,12,1,1,"sea")];
    arch(p,0,16,0,7,34,"sea");
    arch(p,0,-16,0,8,32,"iv");
    for (const x of [-29,-19,19,29]) for (const z of [1,14]) {
      arch(p,x,-13,z,3,10,"iv");
      arch(p,x,13,z,3,10,"sea");
    }
    for(const x of [-10,10]) p.push(box(x,-15,22,1,1,19,"sky"));
    return p;
  }

  function sherDorWing() {
    const p=[box(0,-4,15,34,13,15,"clay"),box(0,-4,30,34,13,1,"iv"),
      box(0,7,21,13,7,21,"tea"),box(0,14,22,13,1,21,"sky")];
    arch(p,0,15,1,8,31,"gold");
    for (const x of [-24,24]) {
      p.push(taper(x,-6,28,8,9,8,1,"sea"),oval(x,-6,37,10,10,10,"sky"),
        taper(x,-6,43,7,8,0,1,"sea"),rod(x,-6,47,x,-6,52,1,"gold"));
      arch(p,x,9,2,6,21,"iv");
      p.push(oval(x*.35,15,36,3,1,3,"gold"),box(x*.36,15,33,3,1,1,"sun"));
    }
    return p;
  }

  function plazaPlan() {
    const layers=[];
    // 中庭を囲む厚い外壁・平屋根と現地の舗装を一枚の地形に焼く。
    function wall(x,y,w,d,height,stone){
      layers.push(worldArea(stone,[[x,y],[x+w,y],[x+w,y+d],[x,y+d]],35+4*(height-35),0));
    }
    const rect=(m,u,v,w,d)=>layers.push(worldArea(m,[[u,v],[u+w,v],[u+w,v+d],[u,v+d]]));
    rect("garden",-800,-1150,2650,2300);
    rect("pale",-94,-354,936,708);
    rect("plaza",20,-270,704,540);
    for(let i=0;i<=8;i++) rect("tile",20+i*88,-270,4,540);
    for(let i=-3;i<=3;i++) rect("tile",20,i*86,704,4);
    for(const sign of [-1,1]){
      rect("trim",50,sign*263,674,7);
      rect("pale",50,sign*254,674,5);
      rect("pale",99,sign<0?-653:320,480,333);
      rect("garden",170,sign<0?-575:401,332,174);
      rect("pale",287,sign<0?-900:260,79,640);
      rect("joint",579,sign<0?-980:308,12,672);
      rect("pale",594,sign<0?-980:308,48,672);
      rect("lawn",810,sign<0?-794:104,429,690);
      rect("pale",858,sign<0?-911:104,38,807);
    }
    for(let u=728;u<825;u+=18) rect("joint",u,-325,6,650);
    rect("pale",832,-210,690,420);
    rect("plaza",830,-74,674,148);
    rect("joint",1240,-1000,83,2000);
    for(let v=-57;v<62;v+=18) rect("pale",1240,v,83,9);
    rect("pale",1104,-980,54,1960);
    wall(86,344,188,33,44,"ochre");
    wall(386,344,208,33,44,"ochre");
    wall(86,377,30,317,43,"stone");
    wall(115,666,460,28,43,"stone");
    wall(559,377,35,317,43,"ochre");
    wall(77,-387,197,43,45,"brick");
    wall(386,-387,195,43,45,"brick");
    wall(77,-676,46,289,43,"stone");
    wall(123,-676,411,34,42,"ochre");
    wall(534,-676,47,289,44,"brick");
    wall(-4,65,36,201,43,"stone");
    wall(-12,-268,44,203,43,"stone");
    wall(193,618,127,48,40,"ochre");
    wall(314,-642,152,69,41,"brick");
    wall(110,455,36,85,41,"ochre");
    wall(481,-509,53,75,42,"stone");
    wall(102,342,157,6,45,"stone");
    wall(402,342,159,6,45,"stone");
    wall(86,-348,186,5,46,"stone");
    wall(391,-348,173,5,46,"stone");
    wall(16,69,19,187,44,"ochre");
    wall(16,-258,19,189,44,"ochre");
    wall(666,356,41,345,38,"stone");
    wall(666,-703,41,345,38,"stone");
    rect("plaza",720,332,80,390);
    rect("plaza",720,-722,80,390);
    wall(914,307,54,424,41,"garden");
    wall(914,-749,71,416,40,"garden");
    wall(1011,338,67,226,38,"lawn");
    wall(1169,-480,48,242,39,"garden");
    rect("tile",966,555,264,31);
    rect("pale",734,-489,522,36);
    return layers;
  }

  const terrain = {
    type: "town", base: "land", path: "stone",
    colors: {
      ground: "#b99e7f", sky: "#ab947e", plaza: "#d5ad91", pale: "#e3c9a6",
      tile: "#bd9276", joint: "#b1846a", trim: "#8c6f60", garden: "#84915c",
      lawn: "#a8a36f", rock: "#9b765d", brick:"#c98362",ochre:"#c5936d",stone:"#dcc49c",
    },
    walkableMaterials: ["ground", "plaza", "pale", "tile", "joint", "trim", "garden", "lawn"],
    features: plazaPlan(),
  };
  const fort = tillaKari();

  registerRegionalField({
    country: "asia", id: 19, key: "uzbekistan", place: "ウズベキスタン",
    name: "サマルカンド、レギスタン広場",
    site: "ウズベキスタン共和国サマルカンド、レギスタン広場。ティリャー・カーリー・マドラサ南正面と、ウルグ・ベク、シェル・ドール両マドラサに囲まれた石敷きの広場",
    landmark: "ティリャー・カーリーの深い中央ピシュターク、二層の尖頭アーチ、角塔、西側の青いモスクドーム",
    description: "広場北辺のティリャー・カーリー中央門から、赤みを帯びた石敷きが南の開放辺へ続く。西のウルグ・ベクと東のシェル・ドールは、それぞれの正面を広場へ向け、ティリャー・カーリーの西寄りに青いモスクのドームを残した。実際の広場の見通しに合わせ、両側の中庭を縮め、南の並木道を広げた。",
    sources: [
      ["UNESCO 世界遺産推薦書｜レギスタン三棟の配置図", "https://whc.unesco.org/uploads/nominations/603rev.pdf#page=39"],
      ["ウズベキスタン文化遺産｜ティリャー・カーリーの正面と二層アーチ", "https://meros.uz/en/object/tillakori-madrasasi"],
      ["Archnet｜ティリャー・カーリーの中央ピシュターク、角塔、西側モスクドーム", "https://www.archnet.org/sites/2148"],
      ["サマルカンド観光案内｜レギスタン広場とティリャー・カーリー", "https://sam.uz/en/places/tillakori-madrasasi"],
      ["Esri World Imagery｜北西のドームと西棟", "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/18/99568/179841"],
      ["Esri World Imagery｜東棟と石敷き広場", "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/18/99569/179842"],
      ["Esri World Imagery｜南の歩行者通路", "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/18/99570/179842"],
    ],
    terrain, fort, fortScale,
    build(art, {renderer, model, stamp, sceneryFrame}) {
      const ground = createJapanLandscape(renderer, art.camera, terrain, this.id);
      const scene = createFieldScenery(ground, sceneryFrame, terrain.colors.sky, art.camera.pitch);
      model("registan-tilla-kari", fort);
      model("registan-ulugh-beg", ulughBegWing());
      model("registan-sher-dor", sherDorWing());
      scene.place("registan-ulugh-beg",330,359,1.65,heading-90);
      scene.place("registan-sher-dor",330,-359,1.65,heading+90);
      function feature(name,parts,u,v,scale){
        model(name,parts);
        scene.place(name,u,v,scale,heading);
      }
      feature("west-tower",[taper(0,0,0,51,6,4,1,"tan"),taper(0,0,47,5,5,6,1,"sea"),
        taper(0,0,52,3,6,6,1,"iv"),taper(0,0,54,6,5,1,1,"sky"),taper(0,0,18,3,6,6,1,"sea")],588,330,1.24);
      feature("west-corner",[taper(0,0,0,48,7,5,1,"tea"),taper(0,0,46,6,5,7,1,"sky"),
        oval(0,0,52,7,7,3,"iv"),taper(0,0,26,4,7,7,1,"tan")],90,328,1.31);
      feature("east-turret",[taper(0,0,0,44,8,4,1,"clay"),taper(0,0,38,3,6,6,1,"sea"),
        taper(0,0,44,7,7,9,1,"iv"),oval(0,0,51,8,8,6,"sea")],575,-326,1.35);
      feature("east-finial",[box(0,0,9,9,9,9,"tan"),taper(0,0,17,31,7,4,1,"tea"),
        taper(0,0,44,6,5,7,1,"sea"),taper(0,0,50,4,7,2,1,"gold")],86,-325,1.31);
      feature("school",[box(0,0,10,30,18,10,"tan"),box(0,0,21,32,20,2,"iv"),
        taper(0,0,23,11,15,14,1,"sky"),oval(0,0,33,15,15,15,"sea"),box(0,18,7,6,1,8,"deep")],445,601,1.55);
      feature("sheltered-tree",[rod(0,0,0,3,0,28,3,"wood"),oval(-10,0,30,19,17,14,"moss"),
        oval(13,0,34,18,21,17,"lime")],213,464,1.76);
      feature("cypress-court",[taper(-14,0,0,56,10,1,1,"moss"),oval(6,-5,23,11,14,22,"moss"),
        oval(19,1,15,12,18,13,"lime")],422,479,1.56);
      feature("inner-orchard",[oval(0,0,17,24,24,14,"moss"),oval(-15,-11,28,16,14,12,"lime"),
        rod(-4,0,0,-7,2,28,3,"tea")],215,-456,1.76);
      feature("mosque-garden",[rod(0,0,0,4,-3,21,3,"wood"),oval(-11,2,19,19,16,14,"lime"),
        oval(13,-4,27,18,21,21,"moss"),oval(15,1,42,11,13,9,"lime")],-134,123,1.82);
      feature("back-court",[box(0,0,11,31,13,11,"tan"),box(0,0,23,32,14,1,"iv"),
        box(2,14,9,11,1,9,"tea"),oval(0,0,25,13,12,12,"sky")],-183,-23,1.55);
      feature("west-hedge",[oval(-12,0,12,16,14,12,"moss"),oval(16,-3,8,17,12,9,"lime"),
        oval(1,6,18,15,13,11,"moss")],483,759,1.68);
      feature("promenade",[rod(-9,0,0,-15,0,32,3,"wood"),rod(12,4,0,17,2,20,2,"tea"),
        oval(-14,1,35,17,15,19,"moss"),oval(13,0,26,17,20,16,"lime"),oval(4,3,35,14,14,13,"moss")],888,410,1.66);
      feature("park-edge",[oval(-18,3,19,13,15,19,"moss"),oval(3,0,25,12,14,25,"moss"),
        oval(22,4,17,11,14,17,"lime"),oval(-6,8,9,19,11,9,"lime")],896,591,1.72);
      feature("plane-tree",[rod(0,0,0,7,0,29,4,"tea"),rod(0,0,10,-15,-4,25,2,"wood"),
        oval(5,0,32,26,21,16,"moss"),oval(-17,-5,24,17,16,11,"lime"),oval(3,2,43,15,17,10,"lime")],1039,-339,1.68);
      feature("paired-juniper",[taper(-11,0,0,56,15,1,1,"moss"),oval(12,1,20,10,13,20,"lime"),
        oval(-8,9,10,11,13,10,"moss")],1079,470,1.49);
      feature("garden-wall",[box(0,0,6,34,5,6,"tea"),box(0,0,13,35,6,1,"iv"),box(-29,0,10,5,8,10,"tan")],1206,402,1.86);
      return {
        ...scene,
        terrain: ground,
        name: this.name,
        description: this.description,
        drawEnemyFort(ctx, x, y, scale) { stamp(ctx, "registan-tilla-kari", x+6*sine*scale, y-6*cosine*art.camera.pitch*scale, scale * fortScale); },
      };
    },
  });
})();
