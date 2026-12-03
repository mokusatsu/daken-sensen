"use strict";

(() => {
  const yaw=battleArt.camera.heading*Math.PI/180, sin=Math.sin(yaw), cos=Math.cos(yaw);
  const field=([u,v,...rest])=>[-(u-500)*sin-v*cos,(u-500)*cos-v*sin,...rest];
  const area=(material,points,edge=12,level=35)=>({shape:"area",material,points:points.map(field),edge,level});
  const line=(material,points,width,edge=3)=>({shape:"line",material,points:points.map(field),width,edge,level:35});
  const hill=(u,v,width,depth,height,material)=>["hill",...field([u,v]),width,depth,height,material];

  const fortScale=1.62, gateDepth=27;
  const courtPoints=points=>points.map(([x,y])=>[76+(y-gateDepth)*fortScale,-x*fortScale]);
  const drive=[[76,0],[123,-5],[174,-19],[239,-32],[320,-54],[406,-84],[495,-104],[578,-100],
    [647,-79],[706,-37],[760,5],[813,26],[867,25],[925,0],[974,-25],[1026,-55],[1100,-69]];
  const pastureTrack=[[406,-84],[424,-145],[420,-208],[426,-275],[434,-323],[451,-367],[475,-411],[522,-463]];
  const lowerTrack=[[239,-32],[244,32],[250,103],[273,171],[294,229],[308,285],[344,329],[417,376],[513,411]];
  const harvestTrack=[[760,5],[769,57],[766,120],[791,173],[802,225],[822,277],[859,305],[930,303],[997,286]];
  const wrapTrack=[[647,-79],[669,-135],[700,-184],[740,-218],[799,-239],[864,-248],[916,-228],[966,-203]];

  const cuttingLines=[[192,35],[252,4],[335,-16],[420,-35],[506,-47],[560,-46],
    [603,-37],[642,-19],[671,11],[695,53],[730,103],[772,143],[822,153]];
  const windrows=[13,13,12,11,10,10,9,8].flatMap((count,i)=>{
    const points=cuttingLines.slice(i>4?1:0,count)
      .map(([u,v],j)=>[u+5*i+Math.sin(j*.78+i*.53)*5,v+23*i]);
    return [line("stubbleGrass",points,10+i%3,5),line("windrowGrass",points,4.5+i%2,2)];
  });
  const upperCut=[[514,-122],[563,-135],[614,-130],[663,-108],[704,-78],[739,-53]];
  const upperWindrows=Array.from({length:4},(_,i)=>line("stubbleGrass",
    upperCut.slice(i===3?1:0).map(([u,v],j)=>[u+13*i,v-26*i+Math.sin(j+i)*4]),7+i%2,4));

  const farWood=[[64,-332],[140,-286],[223,-289],[272,-339],[294,-403],[287,-473],[361,-534],[469,-552],
    [548,-511],[642,-508],[700,-460],[780,-440],[869,-405],[960,-390],[1088,-435]];
  const lowerWood=[[45,381],[119,365],[178,357],[231,391],[264,437],[321,474],[391,469],[461,441],[530,481]];
  const flankWood=[[787,463],[858,421],[930,426],[998,394],[1077,339],[1149,324]];
  const trees=(points,gap,spread,seed)=>points.slice(1).flatMap(([u,v],i)=>{
    const [a,b]=points[i], count=Math.ceil(Math.hypot(u-a,v-b)/gap);
    return Array.from({length:count},(_,j)=>{
      const t=(j+.34)/count, n=seed+13*i+j;
      return field([a+(u-a)*t+Math.cos(n*2.31)*spread*.75,b+(v-b)*t+Math.sin(n*3.7)*spread,
        .82+(n*7%19)/36,(n%8)*45]);
    });
  });
  const pastureFence=[
    [[267,-409],[310,-389],[358,-358],[409,-331]],
    [[453,-325],[505,-320],[559,-333],[611,-359],[647,-409],[646,-459]],
    [[639,-498],[578,-520],[510,-511],[479,-487]],
  ];
  const hayFence=[
    [[118,334],[176,329],[229,309],[290,285]],
    [[329,286],[399,280],[469,290],[543,318],[600,347]],
    [[676,371],[748,368],[825,348],[896,330],[913,308]],
    [[946,300],[1003,290],[1056,256],[1093,211]],
  ];

  const roof=(x,y,z,rx,ry,rise,stepX,stepY,color="slate")=>Array.from({length:rise},(_,i)=>
    `b ${x} ${y} ${z+i} ${rx-i*stepX} ${ry-i*stepY} .58 .22 ${i===0?"deep":color}`);
  const wings=[-1,1].flatMap(sign=>{
    const x=sign*27, tower=sign*28.5, inner=x-sign*4, end=sign*23;
    return [
      `b ${end} -23 2.2 6.4 5.1 2.2 .4 clay`,`b ${end} -23 6.5 6.4 5.1 3 .35 wood`,...roof(end,-23,10,6.9,6.1,7,0,.88),
      `b ${x} -2 2.6 3.9 18.6 2.6 .35 clay`,`b ${x} -2 8.5 3.9 18.6 4 .4 wood`,...roof(x,-2,13,5.15,19.3,9,.6,0),
      `l ${inner} -16 7 ${inner} 15 7 .7 moss`,
      ...[-14,-6,2,10].flatMap(y=>[
        `b ${inner} ${y} 8.5 .6 1.6 2.6 .2 deep`,`b ${inner-sign*.65} ${y+2.5} 9.5 .6 .6 3 .15 wood`,
        `b ${x-sign*3} ${y} 15 1.9 1.7 1.8 .25 moss`,...roof(x-sign*3,y,17,2.2,2.4,3,0,.7,"steel"),
      ]),
      `b ${end} 21 2.6 6 4.9 2.6 .25 clay`,`b ${end} 21 8 5.9 4.8 3 .3 moss`,
      ...roof(end,21,11,6.35,5.55,7,0,.82),
      `t ${tower} 19 0 6.3 6.6 5.9 1 clay`,`t ${tower} 19 6 13 5.9 5.55 1 wood`,
      `e ${tower} 24.4 12.5 1.25 .82 2.2 deep`,`e ${tower-4.9} 21.3 13.6 1.1 .85 2.3 deep`,
      `t ${tower} 19 18.1 2.8 6.05 6.35 1 moss`,`t ${tower} 19 20 16 6.85 .35 1 sea`,
      `l ${tower} 19 35 ${tower} 19 38 .75 slate`,
    ];
  });
  const mainWindows=[9,15,21].flatMap(z=>[
    ...[-16,-11,-6,0,6,11,16].map(x=>`b ${x} -13 ${z} 1.3 .75 1.8 .26 deep`),
    ...[-19.4,19.4].flatMap(x=>[-25,-19].map(y=>`b ${x} ${y} ${z} .65 1.3 1.8 .26 deep`)),
  ]);
  const gables=[-5.5,5.5].flatMap(x=>[
    `b ${x} -12 22 5.25 3.8 3.1 .35 wood`,
    ...roof(x,-12,26,5.9,4.5,10,.61,0),
    ...Array.from({length:9},(_,i)=>`b ${x} -7 ${25+i} ${4.85-i*.53} .75 .55 .2 moss`),
    `b ${x} -7 24.5 5.48 .85 .65 .22 deep`,`b ${x} -6 27 1.5 .65 1.3 .2 deep`,
  ]);
  const cupolas=[-12.6,12.6].flatMap(x=>[
    `b ${x} -23 36.5 1.85 1.85 1.9 .25 moss`,...roof(x,-23,39,2.25,2.25,4,.63,.63,"steel"),
  ]);
  const clock=[-1,1].flatMap(s=>[
    `e 0 ${-23+s*5} 44 2.35 .9 2.35 iv`,`e ${s*5} -23 44 .9 2.35 2.35 iv`,
    `l 0 ${-23+s*6} 43.8 0 ${-23+s*6} 45.6 .65 deep`,
    `l ${s*6} -23 43.8 ${s*6} -22 44.6 .65 deep`,
  ]);
  const walls=[-1,1].flatMap(sign=>[
    `b ${sign*12.8} 25 2.15 6.65 1.1 2.15 .22 clay`,`b ${sign*12.8} 25 4.45 6.8 1.3 .55 .20 ash`,
    `b ${sign*6.45} 25 3.2 1.2 1.35 3.2 .2 tea`,`b ${sign*6.45} 25 6.6 1.4 1.6 .58 .23 ash`,
    ...[8.6,11.7,15.2,18.5].map((x,i)=>`b ${sign*x} 26 ${1.3+i%2*1.4} 1.01 .45 .65 .18 ${i%2?"tan":"wood"}`),
  ]);

  const broadleaf=(shadow,leaf,tip)=>[
    "l 0 0 0 -1 1 19 2 wood","l 0 1 10 -6 2 20 1.25 tea","l -1 1 11 6 -3 24 1.25 wood",
    `e -5 2 21 10.2 8.6 8.5 ${shadow}`,`e 5 -3 24 9.5 8 9 ${leaf}`,
    `e -1 0 31 8.5 7.2 7.1 ${leaf}`,`e -3 2 34 5.4 4.8 4.3 ${tip}`,
  ];
  const wheel=(x,y,z,r)=>[`e ${x} ${y} ${z} 2.35 ${r} ${r} ink`,`e ${x*1.21} ${y} ${z} 1.18 ${r*.43} ${r*.43} ash`];

  registerRegionalField({
    country:"usa",id:50,key:"vermont",place:"バーモント州",name:"シェルバーン・ファームズの牧草地",
    site:"シェルバーン、ファーム・バーン前の牧草地とローン・ツリー・ヒル",
    landmark:"シェルバーン・ファームズのファーム・バーン",
    description:"二つの円塔と時計塔が、赤石の壁に囲まれた農場の中庭を見下ろす。牧草を刈った跡が作業道に沿って曲がり、丘の草地には放牧柵、畑の縁には干し草の梱が並ぶ。",
    sources:[
      ["米国国立公園局・ファーム・バーンの構造","https://npgallery.nps.gov/NRHP/GetAsset/NHLS/80000330_text#page=10"],
      ["シェルバーン・ファームズ・中庭の赤石壁","https://shelburnefarms.org/about/news-and-stories/farm-barn-courtyard-walls"],
      ["シェルバーン・ファームズ・ファーム・バーンの空撮","https://shelburnefarms.org/about/news-and-stories/getting-net-zero-update"],
      ["シェルバーン・ファームズ・牧草の収穫と放牧","https://shelburnefarms.org/about/news-and-stories/haying-101"],
      ["シェルバーン・ファームズ・ローン・ツリー・ヒル","https://shelburnefarms.org/about/news-and-stories/where-farm-lone-tree-hill"],
    ],
    fortScale,
    build(art,kit) {
      const model=buildJapanField(art,kit,this), stamp=model.drawEnemyFort;
      // 中庭門の外縁に出撃口を合わせる。
      const setback=gateDepth*fortScale;
      model.drawEnemyFort=(ctx,x,y,scale)=>stamp(ctx,x+setback*sin*scale,y-setback*cos*art.camera.pitch*scale,scale);
      return model;
    },
    fort:[
      "b 0 -22 3.15 19.2 8.8 3.15 .45 clay","b 0 -22 14.6 19.2 8.8 8.5 .42 wood",
      "b 0 -22 6.6 19.5 8.95 .6 .25 tan","b 0 -22 23 19.55 9.25 .65 .25 deep",
      ...mainWindows,
      ...[-16,-14,-7,-4,0,4,7,14,16].map(x=>`b ${x} -13 3.3 .85 .65 1.25 .22 deep`),
      ...[-10.5,10.5].flatMap(x=>[`e ${x} -12.8 2.6 2.25 .8 3.6 ash`,`e ${x} -12.1 2.45 1.65 .64 2.85 deep`]),
      ...roof(0,-22,24,20.25,10.5,12,.5,.9),...gables,...cupolas,
      "b 0 -23 39 5.15 5.15 3.8 .3 wood","b 0 -23 44 4.6 4.6 5.1 .25 moss",...clock,
      "b 0 -23 47.8 5.25 5.25 .85 .25 deep",...roof(0,-23,49,5.65,5.65,7,.8,.8,"steel"),
      "l 0 -23 54 0 -23 57 .7 tea","l -1.9 -23 56 2.5 -23 57 .55 tea",
      ...wings,"b 29 4 16 1.8 1.55 10 .25 clay","b 29 4 26.3 2.2 1.9 .65 .24 tan",...walls,
    ],
    terrain:{
      type:"valley",base:"land",path:"gravel",horizon:-461,
      walkableMaterials:["ground","meadowGrass","hillGrass","cutGrass","stubbleGrass","windrowGrass","courtyardGrass","trackside","path","earth"],
      colors:{ground:"#869957",plant:"#597044",rock:"#837e61",water:"#72968d",sky:"#bfcabb",haze:"#90a29a",
        meadowGrass:"#99a863",hillGrass:"#a0ae6a",woodland:"#667a4d",deepWoodland:"#536a4b",
        cutGrass:"#a4a365",stubbleGrass:"#afad70",windrowGrass:"#bfaf67",courtyardGrass:"#97a361",
        trackside:"#a69a69",path:"#b8a684",earth:"#a99872"},
      forms:[
        hill(447,-438,230,148,51,"hillGrass"),hill(129,-422,237,153,63,"woodland"),
        hill(805,-544,326,186,57,"deepWoodland"),hill(146,457,229,137,28,"woodland"),
        hill(485,538,250,117,24,"woodland"),hill(1026,402,216,126,29,"hillGrass"),
      ],
      features:[
        area("woodland",[[22,-297],[64,-310],[133,-266],[219,-266],[274,-309],[321,-399],[313,-506],
          [374,-592],[180,-688],[-53,-547],[-74,-386]],45,60),
        area("deepWoodland",[[507,-556],[605,-535],[664,-496],[714,-450],[797,-422],[864,-390],
          [951,-365],[1022,-389],[1145,-460],[1173,-687],[1011,-769],[715,-722]],54,62),
        area("woodland",[[38,360],[112,349],[172,340],[226,373],[266,413],[307,455],[377,451],[467,427],
          [529,462],[599,562],[392,681],[150,651],[-32,539]],42,56),
        area("woodland",[[797,458],[858,402],[923,407],[993,381],[1055,335],[1120,297],[1208,409],[1175,623],[914,636]],42,52),
        area("meadowGrass",[[25,80],[123,54],[169,86],[205,142],[228,204],[280,272],[241,309],[163,337],[41,349],[-6,259]],26),
        area("meadowGrass",[[187,-197],[241,-260],[291,-304],[348,-315],[397,-284],[434,-229],[402,-180],[336,-170],[267,-169]],31),
        area("cutGrass",[[153,30],[216,-12],[334,-35],[432,-63],[510,-75],[584,-69],[641,-45],
          [679,-3],[712,56],[748,107],[802,131],[843,131],[880,170],[858,211],[786,240],
          [704,245],[615,240],[523,230],[432,247],[346,265],[266,223],[209,183],[178,107]],17),
        area("cutGrass",[[506,-119],[528,-167],[583,-213],[629,-222],[693,-191],[742,-153],
          [795,-117],[822,-70],[794,-27],[741,-40],[679,-91],[608,-114],[551,-110]],17),
        ...windrows,...upperWindrows,
        area("courtyardGrass",courtPoints([[-33,-33],[33,-33],[34,-4],[34,24],[26,29],[-26,29],[-34,24],[-34,-4]]),7),
        area("earth",[[660,274],[705,264],[756,258],[794,238],[827,262],[866,279],[877,317],[813,336],
          [748,349],[683,332],[654,307]],12),
        area("earth",[[753,-251],[792,-284],[849,-308],[915,-293],[942,-250],[919,-216],[864,-212],[824,-223]],12),
        line("trackside",drive,17,5),line("path",drive,10,4),
        line("trackside",pastureTrack,9,4),line("path",pastureTrack,5,3),
        line("trackside",lowerTrack,9,4),line("path",lowerTrack,5.5,3),
        line("trackside",harvestTrack,10,4),line("path",harvestTrack,6.5,3),
        line("trackside",wrapTrack,9,4),line("path",wrapTrack,6,3),
        line("path",courtPoints([[0,gateDepth],[0,19],[0,13],[-8,6],[-17,-4],[-20,-16]]),4,2),
        line("path",courtPoints([[0,13],[7,7],[16,-2],[23,-9],[23,-16]]),4,2),
        line("earth",[[688,307],[737,295],[775,288],[814,286],[859,305]],5,3),
      ],
    },
    props:[
      {label:"林縁の広葉樹",parts:broadleaf("moss","moss","lime"),at:[
        ...trees(farWood,34,23,4),...trees(lowerWood,37,19,12),...trees(flankWood,37,25,8),
        ...trees([[134,-343],[212,-347],[259,-387],[244,-463]],31,28,21),
        ...trees([[731,-518],[827,-493],[863,-470],[962,-472]],32,26,19),
        ...trees([[109,448],[196,452],[266,491],[356,518],[419,488]],42,24,13),
      ]},
      {label:"丘の混交林",parts:[
        "l 0 0 0 0 0 27 1.8 tea","t 0 0 6 21 8.4 1.5 1 moss","t 0 0 15 19 6.8 .35 1 moss","t 1 -1 25 11 4.5 .2 1 lime",
      ],at:[
        ...trees([[153,-398],[225,-372],[276,-411],[295,-454]],36,25,3),
        ...trees([[566,-553],[635,-544],[708,-484],[791,-469],[862,-471],[970,-432]],31,28,9),
        ...trees([[936,437],[989,414],[1058,384],[1127,350]],40,22,11),
      ]},
      {label:"黄葉の混じる若木",parts:broadleaf("moss","tea","gold"),at:[
        ...trees([[79,-307],[161,-304],[224,-314],[261,-343]],65,13,6),
        ...trees([[178,391],[234,415],[299,460],[392,477]],59,18,23),
        ...trees([[874,452],[947,438],[1019,418]],52,13,14),
      ]},
      {label:"放牧区の木柵",span:21,angle:0,runs:[...pastureFence,...hayFence].map(run=>run.map(field)),
        parts:["b -10 0 5.7 1.05 1.2 5.7 .25 tea","b 0 0 7.8 10.6 .82 .73 .23 wood","b 0 0 3.8 10.6 .7 .67 .2 tea"]},
      {label:"放牧柵の門柱",at:[[409,-331],[453,-325],[646,-459],[639,-498],[290,285],[329,286],[913,308],[946,300]].map(p=>field([...p,1,0])),
        parts:["b 0 0 6.6 1.55 1.55 6.6 .28 wood","b 0 0 13.4 1.7 1.7 .65 .28 tan"]},
      {label:"刈り場の丸い干し草梱",at:[
        [191,231,1.13,23],[222,252,.92,17],[284,252,.95,-11],[358,236,1.05,66],[448,252,.93,35],
        [527,240,1.05,2],[563,261,.91,-11],[620,255,1.11,21],[728,229,.93,43],
        [555,-240,.91,30],[602,-245,.93,-9],[640,-226,.95,25],
      ].map(field),parts:[
        "e 0 0 4.95 6.4 5.35 5.05 gold","e 3.6 0 4.95 2.6 4.7 4.7 sun",
        "r 5.5 0 5.05 3.3 .58 x tea","r -4.8 0 4.95 3.25 .6 x sun","e 5.7 0 5 .85 1.25 1.6 gold",
      ]},
      {label:"角形の干し草梱",at:[
        [734,286,1.02,21],[743,299,1.11,25],[752,310,.91,31],[768,321,.96,28],[716,326,1.04,31],[725,334,.91,27],
      ].map(field),parts:[
        "b 0 0 3.15 5.9 3.8 3.05 .72 gold","b 0 -2 6.15 5.3 .58 .64 .25 sun","b 0 2 6.15 5.3 .58 .64 .25 tea",
      ]},
      {label:"集積場の白いチューブ包装",at:[[812,-265,1.24,12],[857,-279,1.16,12],[899,-260,.96,5]].map(field),parts:[
        "l -17 0 5.9 17 0 5.9 5.85 foam",
        ...[-16,-8,0,8,16].map(x=>`r ${x} 0 5.9 5.48 .63 x ash`),
      ]},
      {label:"トラクターと牧草梱包機",at:[[808,307,1.21,271]].map(field),parts:[
        "l 0 -12 3.9 0 -17 3.9 1.15 slate","b 0 -21 5.1 5.7 6.5 3.7 .64 sun",
        "b 0 -26 3 4.3 1.7 1.7 .42 tea","b 0 -21 8.7 5.9 4.2 .8 .26 gold",
        ...[-1,1].flatMap(s=>[...wheel(s*5.6,-23,2.8,2.7),...wheel(s*5.55,-6,5.2,5.25),...wheel(s*4.7,8,3.1,3.0)]),
        "b 0 0 6.4 3.6 11 2.35 .45 slate","b 0 5.5 9.5 3.3 5.7 2.25 .4 red",
        "b 0 11 9.05 2.6 .7 1.8 .3 deep","b 0 -3.4 12 3.45 3.8 3.5 .35 steel",
        "b 0 -3.5 15.85 4 4.25 1.05 .3 red","l 2 5.6 10 2 5.6 15 .8 deep",
        "b -2.25 11 10.1 .8 .7 .7 .23 iv","b 2.25 11 10.1 .8 .7 .7 .23 iv",
      ]},
    ],
  });
})();
