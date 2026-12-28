"use strict";

(() => {
  const heading = battleArt.camera.heading, yaw = heading * Math.PI / 180;
  const sine = Math.sin(yaw), cosine = Math.cos(yaw), fortScale = 1.76;
  const field = ([u,v,...rest]) => [-(u-500)*sine-v*cosine,(u-500)*cosine-v*sine,...rest];
  const rect = (material,u0,v0,u1,v1,level=35,edge=3) => ({
    shape:"area",material,points:[[u0,v0],[u1,v0],[u1,v1],[u0,v1]].map(field),level,edge,
  });
  const patch = (material,points,level=35,edge=3) => ({shape:"area",material,points:points.map(field),level,edge});
  const line = (material,points,width,edge=3,level=35) => ({shape:"line",material,points:points.map(field),width,edge,level});
  const prop = (label,parts,at,angle=heading) => ({label,parts,angle,at:at.map(field)});
  // 干潟の作業場と教室は、各進入路の直線部分に沿って敷地を割り付ける。
  function frontage(road,u,offset,size,front=1){
    return [u,road[0][1]+offset,size,heading+(front*offset<0?90:-90)];
  }
  const box = (x,y,z,rx,ry,rz,material,round=0) => `b ${x} ${y} ${z} ${rx} ${ry} ${rz} ${round} ${material}`;
  const oval = (x,y,z,rx,ry,rz,material) => `e ${x} ${y} ${z} ${rx} ${ry} ${rz} ${material}`;
  const rod = (x,y,z,ex,ey,ez,r,material) => `l ${x} ${y} ${z} ${ex} ${ey} ${ez} ${r} ${material}`;

  // ヴィラ・シスネロス砦。正面の中央アーチを +y 側に置き、両脇の塔を入口の見分けにする。
  function villaCisnerosFort() {
    const parts=[
      box(0,-7,3,37,24,3,"deep"), box(0,-7,12,35,22,7,"clay"),
      box(0,-7,21,36,23,2,"ash"), box(0,-7,24,34,21,1,"tan"),
      box(0,21,10,10,1,10,"ink"), oval(0,22,18,10,1,5,"ink"),
      box(-23,18,10,2.4,2,10,"tea"),box(23,18,10,2.4,2,10,"tea"),
      box(-23,22,22,4,4,2,"ash"),box(23,22,22,4,4,2,"ash"),
    ];
    for(const [x,y] of [[-27,17],[27,17],[-27,-28],[27,-28]]) {
      parts.push(oval(x,y,8,7,7,8,"clay"),oval(x,y,17,7.4,7.4,2,"ash"),
        oval(x,y,21,6,6,2,"tan"),box(x,y,25,4,4,2,"clay"));
      for(const a of [-1,1]) parts.push(box(x+a*5.4,y,28,1.5,1.4,3,"ash"),box(x,y+a*5.4,28,1.4,1.5,3,"ash"));
    }
    for(const x of [-16,-10,-4,4,10,16]) parts.push(box(x,20,27,1.65,1.7,3,"ash"));
    for(const x of [-18,-12,-6,0,6,12,18]) parts.push(box(x,-29,27,1.65,1.7,3,"ash"));
    for(const y of [-21,-14,-7,0,7]) {
      parts.push(box(-35,y,27,1.7,1.65,3,"ash"),box(35,y,27,1.7,1.65,3,"ash"));
      if(Math.abs(y)<12) parts.push(box(-35,y,14,1.2,1.1,1.7,"deep"),box(35,y,14,1.2,1.1,1.7,"deep"));
    }
    // 中央の短い階段は左右だけを残し、十列は戸口へまっすぐ出る。
    for(const side of [-1,1]) {
      parts.push(box(side*19,25,2,13,5,2,"ash"),box(side*19,22,5,11,4,1.6,"tan"));
    }
    return parts;
  }

  const tamarisk=[
    rod(-4,1,0,-3,2,18,2.2,"wood"),rod(-3,2,13,-14,6,26,1.2,"tea"),rod(-3,2,14,13,-5,25,1.35,"wood"),
    oval(-13,6,25,16,12,8,"moss"),oval(9,-4,27,17,13,9,"lime"),oval(0,1,34,14,12,8,"moss"),
  ];
  const saltBush=[oval(-7,2,4,10,8,4,"moss"),oval(6,-2,5,10,9,5,"lime"),oval(0,5,9,8,7,4,"tea")];
  const tidalTuft=[rod(-4,1,0,-6,2,9,.8,"tea"),rod(1,-2,0,2,3,10,.9,"wood"),rod(5,2,0,8,-2,8,.7,"tea"),oval(0,0,4,9,7,3,"moss")];
  const shellCluster=[oval(-9,2,2,9,6,2,"iv"),oval(2,-2,2,8,6,2,"ash"),oval(10,1,2,6,5,2,"tan"),box(0,0,3,16,8,.7,"tea",2)];
  const oysterRack=[
    ...[-14,0,14].flatMap(y=>[rod(-23,y,0,-23,y,12,1.3,"wood"),rod(23,y,0,23,y,12,1.3,"wood"),rod(-23,y,10,23,y,10,1,"tea")]),
    rod(-24,-16,9,24,-16,9,1,"wood"),rod(-24,16,9,24,16,9,1,"wood"),
    ...[-12,0,12].map(x=>box(x,0,11,2,19,1.2,"tan")),
  ];
  const fishingSkiff=[
    oval(0,0,3,19,7,3,"wood"),oval(0,0,5,15,4,2,"deep"),rod(-15,0,6,16,0,6,1.1,"ash"),
    rod(1,0,5,1,0,26,.75,"wood"),box(7,0,16,8,.5,10,"iv"),rod(1,0,25,8,0,10,.48,"wood"),
  ];
  const flamingos=[
    ...[-10,0,11].flatMap((x,i)=>[rod(x,-3,1,x+(i-1)*2,-3,13,.5,"red"),oval(x+(i-1)*2,-3,15,2.6,2,3,"red"),rod(x+(i-1)*2,-3,17,x+4,-3,20,.42,"red"),oval(x+5,-3,20,1.8,1.6,1.7,"tan")]),
  ];
  const campShelter=[
    rod(-13,-8,0,-13,-8,13,1.2,"wood"),rod(13,-8,0,13,-8,13,1.2,"wood"),rod(-13,8,0,-13,8,13,1.2,"wood"),rod(13,8,0,13,8,13,1.2,"wood"),
    box(0,0,14,17,12,1.5,"tea",1),box(0,0,16,14,9,1,"tan",1),box(0,0,18,10,6,1,"iv",1),
    box(0,10,4,10,1,4,"wood"),box(0,11,7,5,1,2,"deep"),
  ];
  // 潟の北東岸にあるカキの選別場。日陰棚・低い倉庫・水タンクをひと続きにする。
  const oysterStation=[
    box(-23,-3,4,18,13,4,"clay"),box(-23,-3,9,20,15,1.3,"ash"),box(-23,-3,11,15,10,1,"iv"),
    box(-23,10,5,9,1,4,"wood"),box(-23,11,8,4,1,2,"deep"),
    rod(7,-12,0,7,-12,17,1.1,"wood"),rod(31,-12,0,31,-12,17,1.1,"wood"),rod(7,10,0,7,10,17,1.1,"wood"),rod(31,10,0,31,10,17,1.1,"wood"),
    box(19,-1,18,15,14,1.2,"tea",1),box(19,-1,20,12,11,.8,"tan",1),
    box(18,-1,7,11,9,1.2,"wood"),box(19,-1,9,8,6,.8,"ash"),
    oval(43,8,7,6,6,7,"iv"),box(43,8,14,7,7,1,"tea"),rod(43,8,15,43,8,23,.7,"wood"),
    ...[-2,6,14,22].map(x=>box(x,15,4,2.5,4,3,"tan")),
  ];
  // 風を通す網干し台。カキ棚と同じ機能を繰り返さず、浜の作業帯として読ませる。
  const netDryingYard=[
    ...[-20,-7,7,20].flatMap(x=>[rod(x,-12,0,x,-12,15,.9,"wood"),rod(x,12,0,x,12,15,.9,"wood")]),
    rod(-21,-12,15,21,-12,15,1,"tea"),rod(-21,12,15,21,12,15,1,"tea"),
    ...[-14,0,14].map(x=>box(x,0,9,4,13,.55,"iv",1)),
    oval(-27,18,3,8,6,3,"tea"),oval(27,-17,3,7,5,3,"tan"),
  ];
  // 白砂の手前に伏せる小屋。主棟とは別に、砂丘の縁の生活感を作る。
  const duneCabin=[
    box(0,0,4,18,14,4,"clay"),box(0,0,9,19,15,1.3,"ash"),box(0,0,11,15,11,1,"iv"),
    box(0,-13,8,8,1,6,"deep"),box(-11,9,7,4,1,5,"tea"),
    box(0,0,14,21,17,1.5,"tea",1),box(0,0,16,17,13,1,"tan",1),
    rod(23,-8,0,23,-8,14,.9,"wood"),box(23,-8,15,7,7,1,"iv"),
    box(-25,11,3,9,6,3,"wood"),oval(-26,11,6,8,7,3,"tea"),
  ];
  const reedWindbreak=[
    ...[-22,-11,0,11,22].map(x=>rod(x,0,0,x,0,15,.85,"wood")),
    box(0,0,10,29,1,6,"tea"),box(0,-1,15,29,1,.8,"tan"),
    oval(-27,5,3,7,5,3,"clay"),oval(27,-5,3,7,5,3,"clay"),
  ];

  const duneForm=(shape,u,v,w,d,h,material) => {
    const [side,depth]=field([u,v]); return [shape,side,depth,w,d,h,material];
  };
  const track=[[ -300,-8],[20,-12],[238,-2],[413,14],[602,8],[788,-13],[1000,-5],[1315,10]];
  const campApproach=[[145,-250],[356,-250],[403,-101],[581,13]];
  const easternApproach=[[1025,131],[1315,131],[1427,223]];
  const lagoonWorkLane=[[356,-250],[1130,-250]];
  const terrain={
    type:"coast",base:"land",path:"sand",
    walkableMaterials:["ground","track","hardpan","saltflat","tidalMud","duneFoot","duneSand","shoreSand","shellBank","campYard"],
    colors:{ground:"#c8a876",track:"#dac08a",hardpan:"#b99a70",saltflat:"#d9d0a8",tidalMud:"#b7aa82",duneFoot:"#c6a16e",duneSand:"#ead6a1",shoreSand:"#dcc28c",shellBank:"#d6c596",campYard:"#b79870",rock:"#8e7254",water:"#67959b",lagoon:"#6c9ca0",tidalWater:"#7ba5a4",sky:"#9cb2ad",path:"#dcc18e"},
    forms:[
      duneForm("hill",604,-461,530,118,63,"duneSand"),duneForm("hill",889,-422,245,96,41,"duneSand"),
      duneForm("ridge",1136,-344,250,125,28,"duneFoot"),duneForm("mesa",-86,-382,250,115,22,"duneFoot"),
    ],
    features:[
      patch("duneSand",[[172,828],[292,676],[457,618],[619,606],[811,517],[931,526],[844,579],[722,671],[631,801]],42,27),
      line("duneSand",[[284,759],[390,689],[560,644],[720,611],[785,559]],56,46,69),
      patch("campYard",[[95,-281],[275,-304],[403,-288],[540,-346],[475,-234],[243,-203],[96,-213]],35,9),
      patch("hardpan",[[-410,-229],[54,-207],[225,-191],[417,-205],[599,-185],[811,-212],[1044,-184],[1392,-207],[1392,142],[1058,165],[858,144],[670,169],[431,157],[176,137],[-410,163]],35,14),line("track",track,34,7),
      patch("tidalMud",[[-420,170],[-174,185],[16,220],[147,256],[281,286],[400,357],[560,366],[674,330],[792,268],[918,275],[1047,348],[1208,387],[1460,361],[1460,445],[1242,486],[1052,455],[910,372],[795,359],[669,414],[539,452],[375,438],[251,372],[111,341],[-116,296],[-420,278]],32,12),
      patch("lagoon",[[-420,285],[-112,305],[119,354],[248,389],[378,463],[537,481],[669,432],[802,365],[910,377],[1038,455],[1201,505],[1460,476],[1460,755],[1141,722],[897,704],[661,734],[441,704],[198,733],[-90,699],[-420,654]],25,15),
      patch("tidalWater",[[-401,304],[-119,327],[97,372],[224,412],[368,481],[530,498],[673,451],[805,384],[898,397],[1022,471],[1188,523],[1448,496],[1448,566],[1204,582],[1040,536],[899,466],[805,448],[676,506],[529,551],[354,524],[205,467],[82,429],[-136,384],[-401,359]],28,10),
      patch("saltflat",[[-384,177],[-142,205],[18,240],[150,275],[286,302],[390,345],[533,354],[667,315],[793,253],[918,263],[1054,336],[1217,374],[1409,357],[1400,403],[1213,421],[1057,389],[914,316],[794,308],[667,366],[539,400],[392,389],[276,334],[143,305],[-18,270],[-194,239],[-384,232]],35,9),
      patch("shellBank",[[740,257],[894,261],[1011,329],[1053,401],[938,426],[818,359],[724,303]],35,8),
      rect("campYard",-280,-160,-93,-48,35,8),rect("campYard",1074,30,1260,133,35,8),
      patch("campYard",[[365,-348],[504,-376],[649,-358],[816,-385],[1006,-348],[1013,-239],[856,-211],[676,-232],[488,-208],[357,-245]],35,9),
      rect("campYard",152,-390,1115,-228,35,6),
      line("track",campApproach,14,3),
      line("track",[[898,0],[1025,131]],17,4),
      line("track",easternApproach,17,4),
      line("track",lagoonWorkLane,16,3),
      line("shoreSand",[[47,184],[140,255],[230,300],[341,361]],15,5),line("shoreSand",[[1055,335],[1001,375],[927,406],[845,421]],14,5),line("shoreSand",[[1161,397],[1234,437],[1320,449]],13,5),
    ],
  };

  const station=[
    box(0,0,9,28,17,9,"iv"),box(0,0,18,30,19,1,"foam"),box(0,0,21,24,14,2,"tan"),
    box(-11,17,8,4,1,8,"sea"),box(11,17,12,6,1,3,"sky"),box(-28,2,11,1,5,3,"sea"),
    box(0,24,16,24,8,1,"clay"),box(-21,30,8,1,1,8,"wood"),box(21,30,8,1,1,8,"wood")];
  const launch=[
    oval(0,0,4,27,10,5,"sky"),oval(0,0,7,25,9,3,"iv"),oval(0,0,9,22,7,2,"sea"),
    box(5,0,10,2,8,1,"tan"),box(-11,0,10,2,8,1,"tan"),box(-24,0,10,3,3,6,"slate")];
  const sailRacks=[box(0,0,3,19,12,3,"wood"),
    ...[-13,-4,5,13].flatMap((x,i)=>[rod(x,0,5,x+8,0,28,2,i%2?"sky":"red"),rod(x,0,10,x+5,0,18,3,"iv")])];
  const core=withJapanFortEntrance({
    country:"africa",id:4,key:"western-sahara",place:"西サハラ",
    name:"ダフラ潟、白い砂丘とヴィラ・シスネロス砦",
    site:"ダフラのリオ・デ・オロ潟北東岸、ラ・デューヌ・ブランシュと旧ヴィラ・シスネロス砦の景観を圧縮した海岸線",
    landmark:"四隅の円塔と中央アーチを持つヴィラ・シスネロス砦、潟に浮かぶ白い砂丘と浅瀬",
    description:"ヴィラ・シスネロス砦の門から、白い砂丘のふもとに続く砂の道へ。離れている旧砦、潟の作業場、砂丘を近くに寄せた。入り江の浅瀬にはカキ棚が並び、引き潮の砂州にはフラミンゴが集まる。",
    sources:[
      ["ダフラの潟の拠点｜白い砂丘と潮汐、ボードの活動域","https://www.ion-club.net/dakhla-white-dune-canyon/"],
      ["Visit Morocco｜ダフラの潟、砂浜、渡り鳥と海洋生物","https://www.visitmorocco.com/en/travel/dakhla/beach"],
      ["Visit Dakhla｜ラ・デューヌ・ブランシュ、潟と砂丘","https://visitdakhla.ma/la-dune-blanche/"],
      ["ICOMOS｜ヴィラ・シスネロス砦の石積み壁と歴史的価値","https://www.icomos.de/data/pdf/heritage-6-0421-1229-28.pdf#page=176"],
      ["ダフラ・オウエド・エダハブ地方の文化遺産資料｜砦の円塔、中央アーチ、胸壁","https://lejardindeshesperides.com/wp-content/uploads/SMAP-N%C2%B0-16-web.pdf#page=63"],
    ],
    terrain,fort:villaCisnerosFort(),fortScale,
    props:[
      prop("海辺の教室",station,[frontage(campApproach,208,-78,1.73),frontage(lagoonWorkLane,1074,-78,1.64),frontage(easternApproach,1169,78,1.44)]),
      prop("浜に引き上げた青い船",launch,[[413,388,1.43,heading-66],[151,298,1.19,heading-60],[947,298,1.34,heading-109]]),
      prop("帆走板の保管台",sailRacks,[frontage(campApproach,320,-73,1.43),frontage(easternApproach,1081,68,1.46)]),
      prop("潟のカキ棚",oysterRack,[[279,440,1.25,heading+90],[345,477,1.25,heading+90],[409,521,1.25,heading+90]]),
      prop("干潟を歩くフラミンゴの小群",flamingos,[[617,440,1.52,heading+8],[1024,474,1.46,heading-19],[818,419,1.3,heading+13]]),
      prop("潮が引いた岸へ上げた小舟",fishingSkiff,[[67,345,1.34,heading+13],[707,466,1.17,heading-12]]),
      prop("硬い砂地の休憩用テント",campShelter,[[-128,-94,1.71,heading+90],frontage(easternApproach,1191,-78,1.74)]),
      prop("潟のカキ選別場",oysterStation,[frontage(lagoonWorkLane,505,-78,1.71)]),
      prop("砂丘際の網干し台",netDryingYard,[frontage(lagoonWorkLane,658,-78,1.66)]),
      prop("白砂の作業小屋",duneCabin,[frontage(lagoonWorkLane,825,-78,1.74,-1)]),
      prop("海風を受ける葦の風除け",reedWindbreak,[frontage(lagoonWorkLane,939,-78,1.38)]),
      prop("潟の風を受けるタマリスク",tamarisk,[[404,-306,1.37,heading+21],[575,-306,1.22,heading+44],[998,-386,1.22,heading],[-77,189,1.42,heading+12],[393,310,1.14,heading-24],[1084,305,1.44,heading+15],[1225,345,1.21,heading-6]]),
      prop("干潟の海草と低い塩生植物",tidalTuft,[[-365,247,.72,heading],[-139,264,.68,heading+21],[18,283,.63,heading-12],[178,301,.67,heading+14],[338,339,.65,heading-6],[711,342,.64,heading+23],[915,349,.61,heading-18],[1184,398,.66,heading+7],[1373,391,.59,heading-10]]),
      prop("塩原に低くまとまる灌木",saltBush,[[-292,202,.8,heading],[29,225,.73,heading+21],[174,246,.65,heading-12],[514,305,.74,heading+14],[681,294,.67,heading-6],[739,337,.57,heading+23],[1134,358,.71,heading-18],[1310,367,.61,heading+4]]),
      prop("砂州に残る貝殻の小さな集まり",shellCluster,[[-58,238,.6,heading+3],[251,310,.58,heading-13],[555,337,.62,heading+19],[829,330,.57,heading-7],[1270,382,.59,heading+11]]),
    ],
  },60);
  registerRegionalField({...core,build(art,kit){
    const field=core.build(art,kit), masks=new WeakMap();
    field.terrain.waterMask=(ctx,view)=>{
      if(masks.has(view))return masks.get(view);
      const data=ctx.getImageData(0,0,view.width,view.height).data;
      const water=new Set([[108,156,160],[123,165,164]].flatMap(rgb=>[.51,.64,.75,.85,.93,1,1.07,1.16,1.26].map(k=>rgb.reduce((n,c)=>(n<<8)|Math.round(k*c),0))));const mask=new Uint8Array(view.width*view.height);
      for(let i=0;i<mask.length;i++){
        const r=data[4*i],g=data[4*i+1],b=data[4*i+2];
        if(water.has((r<<16)|(g<<8)|b))mask[i]=1;
      }
      masks.set(view,mask);
      return mask;
    };
    return {...field,hasMotion:true,paintMotion(ctx,view,t){
      if(t==null)return;
      const wet=field.terrain.waterMask(ctx,view),w=view.width;
      const dot=fieldSeaPixel(view,wet);
      ctx.save();
      // 潟を横切る風の帯。風下へ抜けるにつれて短いさざ波がほどける。
      ctx.fillStyle="#eef9df";
      const gust=((t*.17)%1)*w*1.16-w*.24;
      for(let y=0;y<view.height;y++){
        const center=gust-.65*(y-view.height*.63);
        for(let x=Math.max(0,Math.floor(center-w*.17));x<Math.min(w,center+w*.17);x++){
          if(!wet[y*w+x])continue;
          const amount=1-Math.abs(x-center)/(w*.17);
          const glint=Math.sin(y*.51+x*.054+Math.sin(x*.085-t*2)-t*4);
          ctx.globalAlpha=amount*(glint>.75&&Math.cos(x*.17-y*.3+t)>.12?.71:.14);
          dot(ctx,x,y);
        }
      }
      ctx.restore();
    }};
  }});
})();
