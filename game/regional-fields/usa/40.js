"use strict";

(() => {
  const {heading, pitch} = battleArt.camera;
  const yaw = heading * Math.PI / 180, sin = Math.sin(yaw), cos = Math.cos(yaw);
  const court = 35;
  const view = ([u,v,...rest]) => [-(u-500)*sin-v*cos,(u-500)*cos-v*sin,...rest];
  const area = (material, points, h = 0, edge = 6) =>
    ({shape:"area",material,points:points.map(view),level:court+h,edge});
  const line = (material, points, width, h = 0, edge = 3) =>
    ({shape:"line",material,points:points.map(view),width,level:court+h,edge});
  const prop = (label, parts, at) => ({label,parts,at:at.map(view)});
  const seq = (count, start = 0, step = 1) => Array.from({length:count},(_,i)=>start+i*step);
  const block = (x,y,z,w,d,h,material,round=0) => ["b",x,y,z,w,d,h,round,material].join(" ");
  const oval = (x,y,z,w,d,h,material) => ["e",x,y,z,w,d,h,material].join(" ");
  const rod = (a,b,r,material) => ["l",...a,...b,r,material].join(" ");
  const cone = (x,y,z,h,lower,upper,material) => ["t",x,y,z,h,lower,upper,1,material].join(" ");
  const hoop = (x,y,z,r,thickness,material) => ["r",x,y,z,r,thickness,"z",material].join(" ");
  const round = Math.SQRT1_2;
  const around = ([u,v], degrees, f, t) => {
    const a=degrees*Math.PI/180;
    return [u+f*Math.cos(a)-t*Math.sin(a),v+f*Math.sin(a)+t*Math.cos(a)];
  };

  const fortScale = 1.82, doorY = 32.8;
  const domeRadius = z => 30.4*Math.sqrt(Math.max(0,1-((z-20)/23)**2));
  function shutter(theta,z,large=false) {
    const a=theta*Math.PI/180, x=Math.sin(a), y=Math.cos(a);
    const at=(radius,across,h)=>[x*radius+y*across,y*radius-x*across,h];
    const width=large?2:1.55;
    return [
      ...seq(large?5:3,z-1).map(h=>rod(at(29.45,-width,h),at(29.45,width,h),.6,"ink")),
      rod(at(29.75,-width,z-1.75),at(29.75,-width,z+(large?3:1.45)),.55,"tea"),
      rod(at(29.8,-width+.1,z-1.05),at(29.8,-width+1.45,z+(large?2.7:1)),.56,"wood"),
      rod(at(29.8,-width-.2,z+(large?3:1.55)),at(29.8,width+.3,z+(large?3:1.55)),.52,"clay"),
    ];
  }
  const barn = [
    cone(0,0,0,3.2,29.65,29.4,"plum"),
    ...seq(56).map(i=>{
      const a=i*Math.PI/28;
      return oval(Math.sin(a)*29.1,Math.cos(a)*29.1,1.46+(i%3)*.28,
        .96+(i%4)*.31,1.16+(i%3)*.18,1.15,i%5===0?"tan":i%3===0?"tea":"plum");
    }),
    ...seq(17,3).map(z=>cone(0,0,z,.99,z%3===0?29.65:29.35,z%3===0?29.65:29.35,
      z%5===2?"berry":"red")),
    cone(0,0,20,1.3,30.6,30.45,"deep"),
    ...seq(22,21).map((z,i)=>cone(0,0,z,.99,domeRadius(z),domeRadius(z+.9),i%5===1?"ash":"tan")),
    ...seq(156).map(i=>{
      const z=21+(i*7)%22,a=i*2.39996,r=domeRadius(z)-.05;
      return oval(r*Math.sin(a),r*Math.cos(a),z,.76,.76,.42,i%3?"ash":"clay");
    }),
    cone(0,0,43,.28,2.15,1.0,"tan"),
    ...[-145,-103,-68,-31,33,71,111,151].flatMap(a=>shutter(a,15,true)),
    ...[-123,-78,-46,42,83,124,174].flatMap(a=>shutter(a,5.7)),
    block(0,29.92,4.73,4.45,.94,4.7,"wood"),
    block(0,31.15,4.81,3.25,.63,4.14,"ink"),
    ...[-3.57,3.57].map(x=>block(x,31.3,4.88,.55,.73,4.48,"tea")),
    block(0,31.32,9.26,4.25,.59,.54,"tan"),
    block(0,31.08,.48,4.47,1.5,.47,"plum"),
    block(5.23,30.0,5.26,1.04,.6,1.0,"tan"),
    block(-27.25,-10.4,16.4,1.18,2.63,3.88,"wood"),
    block(-28.25,-10.4,16.4,.78,1.9,3.2,"ink"),
    block(-30.75,-10.1,12.69,4.3,3.45,.6,"wood"),
    block(-34.65,-9.7,13.15,.6,3.5,.59,"tan"),
    ...seq(13).map(i=>block(-32.48,12-i*1.708,.61+i*.989,2.34,.99,.59,i%3?"wood":"tea")),
    ...[-34.4,-30.6].flatMap(x=>[
      rod([x,12,0],[x,-9.7,12.25],.81,"deep"),
      rod([x,12,3.55],[x,-9.7,16.25],.55,x< -32?"clay":"berry"),
      ...seq(4).map(i=>rod([x,12-i*7.15,i*4.13],[x,12-i*7.15,3.55+i*4.13],.51,"wood")),
      rod([x,-9.7,16.25],[x,-13.26,16.25],.51,"clay"),
      rod([x,-13.26,0],[x,-13.26,16.25],.53,"wood"),
    ]),
  ];
  const barnColors = {
    red:["#78382e","#a84937","#bf5a41"], berry:["#71332b","#9a432f","#ad4e36"],
    tan:["#746b5c","#908575","#aca18e"], ash:["#786f65","#998f7f","#b2a99a"],
    clay:["#8b6450","#b38c66","#cbaa84"], wood:["#56382f","#79513d","#a37455"],
    tea:["#5d4037","#80604d","#a88365"], ink:["#272321","#332823","#4c382d"],
    deep:["#352c29","#52362e","#67443a"], plum:["#775849","#98735a","#c19e7f"],
  };

  const store = [234,-251], pops = [878,347], bottle = [698,389];
  const mainJoin = [303,-425];
  const main = [[-333,245],[-215,122],[-176,55],around(store,225,74,-169),
    around(store,225,74,-61),mainJoin];
  function curve(points) {
    return seq(21).map(i=>{
      const t=i/20,s=1-t;
      return [0,1].map(axis=>s**3*points[0][axis]+3*s*s*t*points[1][axis]+
        3*s*t*t*points[2][axis]+t**3*points[3][axis]);
    });
  }
  const bridgeAt = [475,347], bridgeAngle = 16, bridgeSize = 1.7, creekDepth = 14;
  const bridgeEast = around(bridgeAt,bridgeAngle,-52,0), bridgeWest = around(bridgeAt,bridgeAngle,52,0);
  const route = [[
    [[294,-833],[294,-701],[297,-532],mainJoin],
    [mainJoin,[309,-318],[329,-307],[322,-252]],
    [[322,-252],[314,-190],[280,-152],[254,-103]],
    [[254,-103],[202,-5],[181,149],[223,201]],
    [[223,201],[271,260],[367,316],bridgeEast],
  ],[
    [bridgeWest,[590,380],[680,430],[754,462]],
    [[754,462],[878,515],[961,624],[1160,715]],
    [[1160,715],[1240,752],[1400,842],[1550,939]],
  ]].map(section=>section.flatMap((points,i)=>curve(points).slice(i?1:0)));
  const division = [[223,201],[176,258],[105,336],[27,413],[-63,505],[-164,606],[-263,707]];
  const first = [[-263,-32],[-176,55],[-101,130],[105,336],[279,510],[402,633]];
  const second = [[-329,26],[-215,122],[-144,225],[27,413],[255,641],[380,766]];
  const track = [[322,-252],[346,-265],[398,-228],[531,-239],[663,-257],[805,-277],[990,-316],[1187,-351],[1431,-411]];
  // 西北から橋をくぐった谷は、牧草地の縁をつたって南の低地へ出る。
  const creek = [[896,1065],[817,950],[740,833],[666,704],[610,622],[559,532],[515,436],bridgeAt,
    [458,303],[454,277],[465,254]];
  const drainage = [creek.at(-1),[499,238],[560,229],[625,231],[700,238],[787,238],[871,234],
    [951,226],[1031,230],[1129,253],[1274,291],[1449,332],[1575,390]];
  const paddock = [[[519,280],[593,273],[670,269],[722,272]],[[756,274],[838,274],[925,266],[1033,287]]];
  const farmPlots = [
    {corners:[[388,-251],[599,-273],[652,-420],[462,-393]],rows:15,material:"harvest",furrow:"stubble"},
    {corners:[[625,-268],[879,-301],[931,-482],[692,-460]],rows:17,material:"plowed",furrow:"furrow"},
    {corners:[[913,-311],[1119,-336],[1202,-524],[980,-482]],rows:15,material:"harvest",furrow:"stubble"},
    {corners:[[1177,-354],[1403,-394],[1466,-570],[1253,-521]],rows:16,material:"plowed",furrow:"furrow"},
  ];
  const interp = (a,b,t)=>a.map((value,i)=>value+(b[i]-value)*t);
  function fieldRows({corners,rows,material,furrow}) {
    const [a,b,c,d] = corners;
    return [area(material,corners,-10.5,8),
      ...seq(rows,1).map(i=>line(furrow,[interp(a,b,i/(rows+1)),interp(d,c,i/(rows+1))],
        3.4,-10.5,1.8))];
  }
  function edgeOf(path,offset) {
    return path.map(([u,v],i)=>{
      const a=path[Math.max(0,i-1)], b=path[Math.min(path.length-1,i+1)];
      const du=b[0]-a[0],dv=b[1]-a[1],length=Math.hypot(du,dv);
      return [u-offset*dv/length,v+offset*du/length];
    });
  }
  const cottagePlans = [
    {name:"正面切妻と白い下見板の家",w:12.4,d:11.1,h:9.6,rise:6.1,porch:4.3,walls:"iv",roof:"deep",frontGable:true},
    {name:"低い横切妻と広いポーチの平屋",w:17,d:9.6,h:7.8,rise:4.1,porch:4.9,walls:"tan",roof:"slate"},
    {name:"交差切妻と青灰色の下見板の家",w:13.5,d:11.7,h:10.1,rise:6.7,porch:3.1,walls:"ash",roof:"deep",frontGable:true,wing:true},
    {name:"側面に小窓のある板張り住宅",w:10,d:13.3,h:10.4,rise:5.6,porch:3.2,walls:"clay",roof:"wood",frontGable:true},
    {name:"浅い屋根と長い窓の平屋",w:15.9,d:10.1,h:7.5,rise:3.5,porch:3.5,walls:"foam",roof:"slate"},
    {name:"煙突と張り出し切妻の住宅",w:11.7,d:12.9,h:11.1,rise:6.4,porch:3.6,walls:"tan",roof:"tea",frontGable:true,wing:true},
  ];
  // 各敷地は玄関がつながる道路上の点から組み、住宅は道路の法線を向く。
  const houseLots = [
    {access:[-52,179],face:315,setback:55,index:3,scale:1.37,width:47,depth:106,trees:[[-19,-27,1.04,82]]},
    {access:[20,251],face:315,setback:55,index:0,scale:1.50,width:44,depth:98,garage:-32,trees:[[-22,30,1.20,30]]},
    {access:[64,295],face:135,setback:46,index:1,scale:1.48,width:42,depth:94,garage:37,trees:[[20,-30,1.18,86]],mail:true},
    {access:[209,440],face:315,setback:53,index:2,scale:1.57,width:50,depth:107,garage:38,
      trees:[[-39,-18,1.27,17],[-42,-35,1.09,86]],mail:true},
    {access:[234,465],face:135,setback:55,index:3,scale:1.52,width:32,depth:88,trees:[[-12,25,.99,55]]},
    {access:[310,541],face:135,setback:59,index:4,scale:1.58,width:58,depth:108,garage:-38,
      trees:[[-28,22,1.31,94],[-32,51,1.16,47]],bed:true,mail:true},
    {access:[343,574],face:315,setback:51,index:5,scale:1.53,width:49,depth:99,shed:32,
      trees:[[-18,-36,1.21,82],[-33,-45,1.29,105]]},
    {access:[-14,372],face:135,setback:52,index:3,scale:1.42,width:33,depth:85},
    {access:[188,574],face:135,setback:51,index:0,scale:1.57,width:50,depth:98,garage:-35,
      trees:[[-22,37,1.30,101]],bed:true},
    {access:[241,627],face:315,setback:47,index:1,scale:1.42,width:44,depth:92,shed:-34,
      trees:[[-28,27,1.26,92]]},
    {access:[129,310],face:225,setback:49,index:5,scale:1.52,width:41,depth:94,trees:[[-27,34,1.08,12]],mail:true},
    {access:[58,381],face:225,setback:53,index:4,scale:1.44,width:37,depth:96,mail:true},
  ].map(lot=>{
    const {access,face,setback,index,scale,width,depth} = lot;
    const house = around(access,face,-setback,0);
    const at = (f,t) => around(house,face,f,t);
    const frontStep = (cottagePlans[index].d+cottagePlans[index].porch+1.5)*scale;
    const yard = [[-12,-width],[-15,width-3],[-depth+10,width],[-depth,-width+8],[-depth+14,-width]]
      .map(([f,t])=>around(access,face,f,t));
    return {...lot,house,at,frontStep,yard,angle:heading+face};
  });
  const popsCourt = [[681,420],[712,436],[754,455],[833,510],[947,557],[1018,484],
    [1022,384],[961,288],[867,276],[814,311],[769,352],[706,365]];
  const terrain = {
    type:"town",base:"land",path:"gravel",
    walkableMaterials:["ground","yardGrass","fieldGrass","pastureGrass","cutGrass","mowedGrass","woodland","redEarth","drive",
      "street","lanePaint","roadEdge","roadShoulder","walk","farmTrack","servicePaving"],
    colors:{
      sky:"#9e9c8b",haze:"#86917b",rock:"#9c5d41",ground:"#9d9b64",
      yardGrass:"#99a174",fieldGrass:"#879568",pastureGrass:"#9da96f",cutGrass:"#a7aa73",mowedGrass:"#939b62",
      woodland:"#72815f",redEarth:"#ad7654",redBank:"#a56848",lowGrass:"#8d9269",
      harvest:"#c7a573",stubble:"#aa7d4c",plowed:"#ab7152",furrow:"#945439",farmTrack:"#b69268",drive:"#a79b79",
      street:"#626565",roadEdge:"#ada798",roadShoulder:"#958978",lanePaint:"#d0b068",
      walk:"#b5ae9d",servicePaving:"#9e9e97",creekGrass:"#768a67",creekBank:"#937959",creekWater:"#546d65",
    },
    forms:[
      [-370,-208,463,241,26,"woodland"],[-390,417,344,230,23,"woodland"],
      [858,-690,361,185,15,"woodland"],[1228,833,281,221,21,"woodland"],
    ].map(([u,v,w,d,h,material])=>["hill",...view([u,v]),w,d,h,material]),
    features:[
      area("fieldGrass",[[-326,-467],[-135,-470],[-78,-180],[-60,120],[34,266],[301,407],
        [455,602],[274,847],[-279,855]],0,32),
      area("pastureGrass",[[238,15],[341,-38],[439,13],[607,2],[778,-46],[970,-79],[1182,-45],
        [1322,104],[1428,383],[1240,459],[1032,342],[831,295],[670,315],[485,290],[402,204]],0,34),
      area("cutGrass",[[264,38],[397,42],[511,69],[649,54],[788,29],[821,90],[704,147],[559,160],
        [440,131],[376,167],[293,143]],0,23),
      ...seq(6).map(i=>line("mowedGrass",[[344,49+i*17],[472,57+i*18],[618,55+i*15],
        [745,28+i*17],[848,1+i*19],[968,-14+i*21],[1097,-3+i*22]],4.4,0,4.1)),
      area("redBank",[[332,-223],[439,-229],[572,-252],[755,-246],[983,-309],[1188,-301],
        [1490,-399],[1533,-637],[372,-650]],-3.5,11),
      area("lowGrass",[[382,-257],[514,-269],[670,-282],[831,-282],[1037,-334],[1223,-333],
        [1535,-399],[1565,-679],[372,-679]],-10.5,16),
      area("woodland",[[447,-460],[604,-463],[720,-511],[861,-488],[1016,-525],[1168,-538],
        [1415,-528],[1570,-545],[1570,-775],[454,-790]],-10.5,29),
      ...farmPlots.flatMap(fieldRows),
      line("farmTrack",track,9,-3.5,5),
      line("farmTrack",[[635,-272],[647,-337],[652,-418],[673,-464]],7.5,-10.5,4),
      line("farmTrack",[[866,-295],[914,-388],[949,-455],[968,-514]],6.5,-10.5,4),
      line("farmTrack",[[558,185],[737,187],[900,162],[1070,136],[1240,194]],6,0,3),
      line("farmTrack",[[743,240],[739,208],[737,187]],6,0,3),
      line("creekBank",creek,40,-7,20),
      line("creekBank",drainage,23,-7,12),
      line("creekGrass",creek,26,-creekDepth,9),
      line("creekGrass",drainage,15,-creekDepth,6),
      line("creekWater",[...creek,...drainage.slice(1)],8,-creekDepth,3),
      area("yardGrass",[[-100,236],[0,215],[90,250],[180,312],[293,379],[383,543],
        [407,689],[240,807],[-204,665],[-301,505]],0,20),
      ...houseLots.map(lot=>area(lot.index%3===0?"cutGrass":"yardGrass",lot.yard,0,8)),
      ...houseLots.flatMap(lot=>[
        line("walk",[lot.at(lot.frontStep,0),lot.access],5.3,0,2),
        ...(lot.garage ? [line("drive",[lot.at(2,lot.garage),
          around(lot.access,lot.face,0,lot.garage)],7.5,0,2.1)] : []),
      ]),
      area("yardGrass",[[-89,-55],[14,-100],[86,-69],[121,12],[93,96],[10,118],[-50,81]],0,10),
      area("redEarth",[[76,-25],[108,-36],[144,-33],[171,-48],[180,-38],[150,-20],[109,-13],[81,-10]],0,7),
      line("walk",[[67,0],[102,0],[134,-11],[157,-25],[181,-46],[216,-69],[254,-103]],7.7,0,2.2),
      area("drive",[[-57,48],[-22,59],[11,91],[-8,128],[-45,120],[-77,86]],0,7),
      line("drive",[[-33,91],[-43,128],[-44,161],[-37,194]],11,0,4),
      ...[0,1,2].map(i=>line("walk",[[-64+i*7,81+i*5],[-56+i*7,72+i*5]],2,0,1)),
      area("servicePaving",popsCourt,0,8),
      line("servicePaving",[[754,462],[774,442],[809,425],[849,406],[883,362]],22,0,5),
      ...seq(5,-36,15).map(t=>line("roadEdge",[around(pops,135,-67,t),around(pops,135,-91,t)],1.9,0,1)),
      ...[first,second,division,main].flatMap(path=>[
        line("roadShoulder",path,path===main?15:14),line("street",path,path===main?11:10),
      ]),
      line("walk",[around(store,225,64,-37),around(store,225,64,42)],3.3,0,1.9),
      ...route.flatMap(section=>[
        line("roadShoulder",section,24,0,4),
        line("street",section,18,0,2.4),
        ...[-16.5,16.5].map(offset=>line("roadEdge",edgeOf(section,offset),2.3,0,1)),
        line("lanePaint",section,3.15,0,1.2),
      ]),
    ],
  };

  const stoneScale = 1.7;
  function stoneBox(x,y,z,w,d,h,material) {
    return block(x/stoneScale,y/stoneScale,z/stoneScale,w/stoneScale,d/stoneScale,h/stoneScale,material);
  }
  const richardson = [
    stoneBox(0,0,2,18,44,2,"tan"),
    stoneBox(0,23,11.9,18,21,10.3,"tan"),
    stoneBox(0,-21,11.9,18,23,10.3,"iv"),
    // 北面の旧棟は露出した砂岩、西の増築は漆喰と三連窓。
    stoneBox(19.0,23,11.5,1.45,21,9.3,"tea"),
    ...seq(5,4.7,3.65).flatMap((z,row)=>seq(6,5.6+(row%2)*2.0,6.45).map((y,col)=>
      stoneBox(20.3,y,z,1.33,2.25+(row+col)%3*.49,1.47,["tan","clay","tea","tan","iv"][(row*2+col*3)%5]))),
    ...[-32,-19,-6].flatMap((y,i)=>[
      stoneBox(18.65,y,17.3,1.1,4.1,2.75,"tan"),
      stoneBox(19.55,y,17.3,1.25,2.9,1.65,i===2?"wood":"slate"),
    ]),
    stoneBox(19.2,-22.1,2.6,1.25,20.5,1.35,"tan"),
    stoneBox(0,0,21.8,18.9,44.8,1.0,"slate"),
    ...seq(9).flatMap(i=>[
      stoneBox(0,-.5,22.5+i*1.55,18.4-i*2.03,44.4,.92,i===8?"slate":"steel"),
      stoneBox(0,-43.5,22.25+i*1.53,17.1-i*1.97,1.5,.95,"iv"),
    ]),
    stoneBox(13.7,24.3,30,2.1,2.3,7.0,"clay"),
    stoneBox(13.7,24.3,36.9,2.3,2.45,1.0,"wood"),
    // 東の段形胸壁は屋根の棟より高く、街道側から庇の端が見える。
    stoneBox(0,44,13.3,18,1.8,9.5,"iv"),
    ...[18,17.2,15.9,14.1,12.6,11,9.7].map((w,i)=>
      stoneBox(0,43.85,22.5+i*2.9,w,1.8,1.67,i%3===1?"tan":"iv")),
    stoneBox(0,43.85,41.2,10.0,1.9,.93,"iv"),
    stoneBox(0,46.2,9.1,4.3,1.3,7.7,"moss"),
    ...[-11,11].flatMap(x=>[
      stoneBox(x,45.8,10,5.1,1.1,4.9,"steel"),stoneBox(x,46.8,10,3.75,1.1,3.65,"deep"),
    ]),
    stoneBox(0,46,30,4.4,1.45,4.9,"slate"),
    ...[-2,2].map(x=>stoneBox(x,47.1,30,1.65,1.05,3.4,"red")),
    stoneBox(0,53.5,1.2,20.4,9.2,1.2,"tan"),
    stoneBox(0,49,17.5,20,4.2,1.0,"steel"),
    stoneBox(0,56.8,16.3,20,4.2,1.0,"steel"),
    stoneBox(0,60.75,15.9,20.1,1.15,1.1,"slate"),
    ...[-18,18].map(x=>stoneBox(x,59.6,7.7,1.12,1.18,7.75,"moss")),
    stoneBox(0,-45.0,18.4,4.45,1.35,6.6,"slate"),
    stoneBox(0,-46.4,18.4,2.9,1.14,5.7,"iv"),
    stoneBox(-10.6,-45.1,20.3,3.39,1.3,2.8,"slate"),
    stoneBox(10.6,-45.1,20.3,3.39,1.3,2.8,"tan"),
    stoneBox(0,-47.8,25.7,5.65,4.55,1.0,"slate"),
    stoneBox(0,-51.5,10.8,10.7,7.4,1.18,"wood"),
    ...[-9,9].flatMap(x=>[
      stoneBox(x,-57.8,5,1.15,1.15,5,"wood"),stoneBox(x,-53.2,14,1.1,6.3,1.0,"tan"),
    ]),
    stoneBox(0,-58.1,15.2,10.25,1.05,1.0,"wood"),
    ...seq(5).map(i=>stoneBox(-12.2-i*2.1,-51.7,9.7-i*1.82,1.53,3.0,.96,"wood")),
    stoneBox(-27.5,-26,5.8,10,15.0,5.8,"tan"),
    stoneBox(-27.5,-26,12.2,11.2,16.0,1,"slate"),
    stoneBox(-27.5,-26,13.8,6.5,16.1,.89,"steel"),
    stoneBox(-27.5,-41.5,5.8,5.1,1.7,5.08,"slate"),
  ];

  function cottage({w,d,h,rise,porch,walls,roof,frontGable=false,wing=false}) {
    const deck = d+porch;
    const porchWidth = w*(frontGable?.69:.84);
    const post = (h-3.69)/2;
    const eaves = h+1.5;
    const windowX = w*(frontGable?.55:.57);
    const sideWindow = frontGable?d*.37:d*.54;
    const roofSize = (width,depth,t) => [frontGable?width*(1-t):width,frontGable?depth:depth*(1-t)];
    return [
      block(0,0,.86,w,d,.86,"tea"),
      block(0,0,h*.5+1.5,w,d,h*.5,walls),
      ...[-w+.4,w-.4].map(x=>block(x,d+.05,h*.5+1.5,.49,.57,h*.5,"iv")),
      ...seq(2,3.4,3.6).map(z=>block(0,0,z,w+.12,d+.09,.27,walls)),
      block(0,0,eaves,w+1.15,d+1.05,.58,"wood"),
      ...seq(9).map(i=>block(0,0,eaves+(i+.6)*rise/9,...roofSize(w+1.1,d+1.03,i/9),.55,i%4===3?"slate":roof)),
      ...(frontGable?[
        ...seq(6).map(i=>block(0,d,eaves+i*rise/9,(w-.2)*(1-(i+.25)/9),.54,.55,walls)),
        block(0,d+.7,eaves+rise*.31,1.52,.8,1.14,"deep"),
      ]:[]),
      block(0,d+.42,4.23,2.53,.65,3.23,"iv"),
      block(0,d+1,4.2,1.85,.66,2.75,"wood"),
      block(0,d+1.66,5.5,1.05,.49,1.17,"deep"),
      ...[-windowX,windowX].flatMap(x=>[
        block(x,d+.26,5.75,frontGable?2.2:3.25,.7,2.06,"iv"),
        block(x,d+1,5.85,frontGable?1.55:2.55,.67,1.55,"deep"),
        block(x,d+1.2,4.05,frontGable?2.23:3.26,.52,.34,"iv"),
      ]),
      ...[-1,1].flatMap(k=>[sideWindow,-d*.41].flatMap(y=>[
        block(k*(w+.33),y,5.93,.72,2.24,2.04,"iv"),
        block(k*(w+1.08),y,6.05,.73,1.67,1.54,"deep"),
      ])),
      block(0,-d-.56,4.25,2,.68,2.63,"wood"),
      block(w*.48,-d-.47,6.23,2.29,.73,1.63,"deep"),
      block(0,-d-1,.7,2.65,1.38,.7,"tan"),
      block(0,d+porch*.47,1,porchWidth,porch*.55,1,"tan"),
      block(0,deck+.33,.6,3.65,1.17,.58,"tea"),
      ...[-porchWidth+.65,porchWidth-.65].map(x=>block(x,deck-.58,1.94+post,.59,.66,post,"iv")),
      ...seq(5).map(i=>block(0,d+porch*(.1+.22*i),h-.3-i*.41,porchWidth+.74,porch*.17,.48,roof)),
      ...(wing?[
        block(w*.87,-d*.34,.8,w*.56,d*.64,.8,"tea"),
        block(w*.87,-d*.34,4.04,w*.56,d*.64,3.37,walls),
        ...seq(7).map(i=>block(w*.87,-d*.34,7.56+i*.68,w*.57+.6,(d*.66+.59)*(1-i/7),.49,roof)),
        block(w*1.45,-d*.47,4.86,.88,2.6,1.78,"deep"),
        block(-w*.49,-d*.33,h+3.5,1.5,1.42,3.89,"clay"),
      ]:[]),
    ];
  }
  const cottages = cottagePlans.map(cottage);
  const garage = [
    block(0,0,.55,8.2,9.1,.55,"tea"),block(0,0,4.61,8.15,9,3.65,"ash"),
    ...seq(6).map(i=>block(0,0,8.4+i*.69,8.9-i*1.31,9.7,.49,i?"slate":"tea")),
    block(0,9.3,3.17,5.9,.62,2.93,"wood"),
    ...seq(3,2.0,1.46).map(z=>block(0,9.94,z,5.5,.49,.32,"ash")),
    block(0,9.46,.45,6.5,1.05,.45,"tan"),
  ];
  const mailbox = [
    block(0,0,2.45,.54,.57,2.45,"wood"),block(0,0,4.7,1.4,2.2,.73,"slate"),
    oval(0,-.14,5.32,1.43,2.23,.86,"ash"),block(0,2.02,5,1.08,.52,.75,"deep"),
  ];
  const garden = [-4.7,4.7].flatMap((x,i)=>[
    block(x,0,.5,4.2,7,.50,"wood"),block(x,0,.93,3.69,6.48,.27,"tea"),
    ...seq(3,-4.2,4.2).map(y=>oval(x,y,1.25,1.53,1.73,1.05,i?"moss":"lime")),
  ]);
  const shed = [
    block(0,0,4.5,7.4,9.3,4.2,"red"),block(0,9.3,3.65,2.7,.6,3,"wood"),
    ...seq(5).map(i=>block(0,0,8.5+i*.64,8-i*1.65,9.8,.49,i%2?"tea":"red")),
    block(0,-9.4,4.55,2.2,.45,1.2,"deep"),
  ];
  const oak = [
    rod([0,0,0],[.7,.4,16],1.75,"wood"),rod([0,0,8],[-8,3,18],1.16,"tea"),
    rod([.5,0,9],[7,-3,20],1.15,"tea"),
    oval(-5,3,21,11,9.8,8.5,"moss"),oval(5,-3,23,11.4,9.4,9.1,"moss"),
    oval(-.5,-5,26,9.4,8.5,7.8,"moss"),oval(2,6,27,9.1,8.1,8.3,"moss"),
    oval(-5.4,2,29.1,5.7,6,5.0,"lime"),
  ];
  const hedge = [oval(-4,0,2.3,4,3,2.2,"moss"),oval(3,0,2.6,4.5,3.3,2.7,"moss")];
  const bale = [cone(0,0,0,4.5,3.6,3.6,"sun"),hoop(0,0,4.6,2.65,.68,"gold")];
  const fence = [
    ...[-12,12].map(x=>block(x,0,3.45,1.12,1.14,3.4,"wood")),
    ...[2.35,4.8].map(z=>block(0,0,z,12.5,.64,.63,"tea")),
  ];
  const bridgeBlock = (x,y,z,w,d,h,material)=>block(
    x/bridgeSize,y/bridgeSize,(z+creekDepth)/bridgeSize,w/bridgeSize,d/bridgeSize,h/bridgeSize,material);
  const creekBridge = [
    ...[-17.3,17.3].flatMap(y=>[
      ...[-10.4,10.4].map(x=>bridgeBlock(x,y,-8.45,2.5,2.4,5.55,"ash")),
      bridgeBlock(0,y,-2.66,16.9,2.9,1.3,"steel"),
    ]),
    ...[-46,46].map(y=>bridgeBlock(0,y,-4.25,18.8,4.7,4.03,"ash")),
    bridgeBlock(0,0,-.95,18.9,52,1.25,"ash"),
    bridgeBlock(0,0,.12,17.4,52,.68,"deep"),
    bridgeBlock(0,0,.93,2.55,52,.78,"gold"),
    ...[-18.75,18.75].flatMap(x=>[
      bridgeBlock(x,0,4.72,1.26,51,.9,"steel"),
      ...seq(7,-48,16).map(y=>bridgeBlock(x,y,2.55,1.45,1.48,2.49,"iv")),
    ]),
  ];
  const sign = [cone(0,0,0,2.4,7.4,6.4,"tea"),block(-2,0,7,1.4,1.2,5.6,"wood"),
    block(1.65,.0,8.35,4.4,.9,1.7,"wood"),block(1.85,1.22,8.45,2.5,.4,.47,"iv")];

  const roofScale = 3.05, roofCenter = around(pops,135,32.5,0);
  const roofBlock = (x,f,z,w,d,h,material)=>block(
    x/roofScale,(f-32.5)/roofScale,z/roofScale,w/roofScale,d/roofScale,h/roofScale,material);
  const roofRod = (a,b,r,material) => rod(
    [a[0]/roofScale,(a[1]-32.5)/roofScale,a[2]/roofScale],
    [b[0]/roofScale,(b[1]-32.5)/roofScale,b[2]/roofScale],r/roofScale,material);
  const roofHeight = f => 55-(f<18?(18-f)*.28:(f-18)*.089);
  const lowerChord = f => 32+(f-18)*.105;
  const canopy = [
    ...seq(66,-32).map(row=>{
      const f=32.5+row*roofScale;
      const [before,top,after]=[-roofScale,0,roofScale].map(offset=>Math.round(roofHeight(f+offset)/roofScale));
      const bottom=Math.min(before,top,after);
      return roofBlock(0,f,(top+bottom)*roofScale/2,39.5,roofScale*.54,(top-bottom)*roofScale/2+.2,"iv");
    }),
    // 給油機の上は脚のない片持ち。上下の弦材は道路側の細い先端で合流する。
    ...[-38,38].flatMap(x=>[
      roofRod([x,-65,roofHeight(-65)],[x,18,roofHeight(18)],2.23,"steel"),
      roofRod([x,18,roofHeight(18)],[x,132,roofHeight(132)],2.23,"steel"),
      roofRod([x,18,lowerChord(18)],[x,132,roofHeight(132)],2.20,"iv"),
      ...[18,42,66,90,114].map((f,i)=>{
        const end=Math.min(132,f+24);
        return i%2===0
          ? roofRod([x,f,lowerChord(f)],[x,end,roofHeight(end)],1.94,"iv")
          : roofRod([x,f,roofHeight(f)],[x,end,lowerChord(end)],1.94,"iv");
      }),
      roofRod([x,-44,0],[x,18,roofHeight(18)-1],2.60,"iv"),
      roofRod([x,9,0],[x,18,roofHeight(18)-1],2.50,"iv"),
      roofRod([x,-44,0],[x,18,lowerChord(18)],2.07,"steel"),
    ]),
    ...[18,66,114].map(f=>roofRod([-38,f,lowerChord(f)],[38,f,lowerChord(f)],1.92,"steel")),
    roofRod([-39.5,132,roofHeight(132)],[39.5,132,roofHeight(132)],2,"steel"),
  ];
  const glassScale=1.87;
  const glass = [
    block(0,-4,1.2,20.7,24.7,1.2,"tan"),
    block(0,-27.2,7.45,20.05,1.03,6.3,"tea"),
    block(0,-17,13.4,20.55,11.55,1.05,"steel"),
    block(0,3,13.0,20.3,9.0,.82,"slate"),
    ...[-1,1].flatMap(side=>[
      block(side*19.7,-17.6,7.4,1.03,10.4,6.4,"clay"),
      block(side*19.52,2.15,6.6,1.02,9.6,5.4,"sky"),
      block(side*20.15,2.13,2.25,1.04,9.65,.79,"iv"),
      ...[-3,3.7,10.7].map(f=>block(side*20.65,f,7.2,.9,.69,6.0,"steel")),
    ]),
    ...[4.1,8.1,12.1].flatMap((z,row)=>seq(7,-16.8,5.6).map((x,i)=>
      block(x,20.25-z*.47,z,2.65,1.25,2.1,["ice","sky","foam","sky","ice","steel","sky"][(i+row)%7]))),
    ...seq(8,-19.6,5.6).map(x=>rod([x,19.5,1.8],[x,13.65,14.0],.86,"iv")),
    block(0,19.35,6.65,2.6,.82,4.65,"deep"),
    block(0,20.05,7,0.75,.8,4.2,"steel"),
  ];
  const fuel = [block(0,0,1.0,3.2,8.4,1.0,"steel"),
    ...[-4.6,4.6].flatMap(y=>[
      block(0,y,4.5,2.35,1.85,3.3,"iv"),block(0,y,8.1,2.55,2.05,.9,"steel"),
      ...[-1,1].map(s=>block(s*2.4,y,6.2,.9,1.35,1.33,"deep")),
      block(0,y,2.1,2.4,1.8,.68,"sky"),
    ]),
  ];
  const parkedCar = [
    block(0,0,2.1,3.05,5.8,1.33,"wood",.6),block(0,0,3.45,2.9,3.12,1.28,"steel",.4),
    block(0,0,4.56,2.62,1.85,.4,"iv"),
    ...[-2.65,2.65].flatMap(x=>[-3.5,3.5].map(y=>oval(x,y,1.15,.95,1.35,1.15,"deep"))),
    ...[-1,1].map(k=>block(k*1.95,5.8,2.55,.65,.51,.47,"iv")),
  ];
  const bottleScale = 1.65;
  function bottleRadius(z) {
    const profile = [[0,9.7],[4,10.1],[20,10.7],[33,10.65],[45,8.1],[53,5.0],[63,3.5],[71,3.3]];
    for(let i=1;i<profile.length;i++) {
      const [top,r]=profile[i], [low,l]=profile[i-1];
      if(z<=top) return (l+(r-l)*(z-low)/(top-low))/bottleScale;
    }
    return 3.3/bottleScale;
  }
  const bottleParts = [
    cone(0,0,0,1.05,8.15,8.25,"steel"),
    cone(0,0,1,1.25,7.95,7.75,"ash"),
    rod([0,0,2],[0,0,47.7],.86,"steel"),
    rod([0,0,47.6],[1.8,-.55,51.6],.87,"iv"),
    ...seq(25,3,2.78).map(z=>hoop(0,0,z/bottleScale,bottleRadius(z),.69,"sea")),
  ];

  const props = [
    prop("コーヒー・クリークの三径間橋",creekBridge,[[...bridgeAt,bridgeSize,heading+bridgeAngle]]),
    prop("メイン通りに開く砂岩のリチャードソン棟",richardson,[[...store,stoneScale,heading+225]]),
    ...cottages.map((parts,i)=>prop(cottagePlans[i].name,parts,houseLots.filter(lot=>lot.index===i)
      .map(lot=>[...lot.house,lot.scale,lot.angle]))),
    prop("住宅の通りに開く板張り車庫",garage,houseLots.filter(lot=>lot.garage)
      .map(lot=>[...lot.at(-8,lot.garage),1.1,lot.angle])),
    prop("住宅の裏庭の道具小屋",shed,houseLots.filter(lot=>lot.shed)
      .map(lot=>[...lot.at(-24,lot.shed),.94,lot.angle])),
    prop("前庭の郵便受け",mailbox,houseLots.filter(lot=>lot.mail)
      .map(lot=>[...lot.at(lot.setback-16,lot.garage>0?-9:9),1.25,lot.angle])),
    prop("住宅の菜園",garden,houseLots.filter(lot=>lot.bed)
      .map(lot=>[...lot.at(-24,lot.garage<0?9:-11),.92,lot.angle])),
    prop("住宅の庭のナラ",oak,houseLots.flatMap(lot=>(lot.trees||[])
      .map(([f,t,scale,angle])=>[...lot.at(f,t),scale,angle]))),
    prop("農業用の赤板の小屋",shed,[[650,-435,1.6,heading+142],[969,-461,1.47,heading+140],[1173,-522,1.38,heading+142]]),
    prop("円形納屋の道標",sign,[[29,-112,.97,heading]]),
    prop("道路側へ張り出す給油庇と斜材",canopy,[[...roofCenter,roofScale,heading+135]]),
    prop("ガラス張りの食堂",glass,[[...pops,glassScale,heading+135]]),
    prop("庇下の二列の給油機",fuel,[-25,18].flatMap(x=>[61,103].map(f=>[...around(pops,135,f,x),1.37,heading+135]))),
    prop("食堂脇の駐車区画",parkedCar,[-21.5,8.5].map(t=>[...around(pops,135,-77,t),1.08,heading+135])),
    prop("POPS の瓶型照明",bottleParts,[[...bottle,bottleScale,heading]]),
    {label:"牧草地の二段の柵",parts:fence,span:25,runs:paddock.map(path=>path.map(view))},
    prop("玄関脇と路肩の下草",hedge,[
      [417,583,1.52,90],[529,605,1.45,21],[634,669,1.8,17],
      [369,-304,1.7,41],[442,-356,1.45,78],[642,-333,1.53,26],[1017,-305,1.63,89],
      [1087,583,1.42,10],[1152,566,1.6,91],[642,480,1.65,57],[667,426,1.21,28],
    ]),
    prop("畑の畝端の干し草",bale,[
      [566,-327,1.53,heading],[580,-340,1.65,heading],[598,-345,1.5,heading],[604,-329,1.55,heading],
      [1010,-388,1.45,heading],[1030,-403,1.65,heading],[1061,-406,1.6,heading],
    ]),
    prop("屋敷林と低地のナラ",oak,[
      [-254,-58,1.41,29],[-187,-36,1.21,110],[-170,74,1.16,22],[-139,170,1.3,47],
      [388,584,1.3,78],[455,623,1.22,31],[499,614,1.08,79],[520,662,1.24,33],
      [459,519,1.22,17],[474,488,1.03,102],[530,553,1.17,14],[555,580,1.1,42],[583,620,1.35,92],
      [437,-437,1.13,57],[501,-475,1.25,71],[548,-455,1.03,10],[608,-503,1.48,49],
      [659,-480,1.12,81],[713,-501,1.20,104],[793,-487,1.18,30],[837,-553,1.44,93],
      [891,-511,1.19,33],[943,-540,1.25,56],[1012,-564,1.12,12],[1072,-515,1.04,74],
      [1137,-548,1.33,23],[1195,-517,1.2,64],[1254,-540,1.4,36],[1321,-527,1.2,100],
      [977,648,1.18,37],[1028,696,1.19,79],[1100,684,1.3,53],[1158,787,1.23,32],
    ]),
  ];

  function fortCanvas(renderer) {
    const volume=renderer.sculpt(barn.join(";"));
    const canvas=document.createElement("canvas"), pixelColors=[0];
    for(const [material,ramp] of Object.entries(barnColors)) {
      const index=Math.max(...renderer.sculpt(block(0,0,1,1,1,1,material)).data)-2;
      ramp.forEach((hex,i)=>{
        const rgb=Number.parseInt(hex.slice(1),16);
        pixelColors[index+i]=(0xff000000 | ((rgb&255)<<16) | (rgb&0xff00) | (rgb>>>16))>>>0;
      });
    }
    renderer.drawStack(canvas,{...volume,pixelColors},heading);
    return {canvas,x:volume.frameHalf,y:volume.floor};
  }
  const blueRings = [[40,116,128],[63,172,168],[140,219,191]];
  function paintBottleLights(ctx,scene,seconds) {
    if(seconds===null) return;
    const [side,depth]=view(bottle), scale=scene.scale;
    const x=scene.width/2+side*scale, y=scene.middle+depth*pitch*scale;
    const left=Math.floor(x-16*scale), top=Math.floor(y-88*scale);
    const pixels=ctx.getImageData(left,top,Math.ceil(32*scale),Math.ceil(94*scale));
    const data=pixels.data, time=seconds*.66;
    for(let i=0;i<data.length;i+=4) {
      const tone=blueRings.findIndex(([r,g,b])=>data[i]===r && data[i+1]===g && data[i+2]===b);
      if(tone<0) continue;
      const shift=(1+Math.cos(time+Math.floor(i/4/pixels.width)*.028))*.5;
      data[i]+=Math.round((tone===2?72:137)*shift);
      data[i+1]-=Math.round(57*shift);
      data[i+2]+=Math.round(26*shift);
    }
    ctx.putImageData(pixels,left,top);
  }

  registerRegionalField({
    country:"usa",id:40,name:"アーケイディアのルート66",
    site:"オクラホマ州アーケイディア、州道66号沿い",landmark:"アーケイディア円形納屋",
    description:"ルート66の北に、灰褐色の木瓦を載せた赤い円形納屋が立つ。南西の木戸を出ると砂利の縁を持つ二車線。東のメイン通りに砂岩の商店があり、西のディビジョン通りには平屋と庭が並ぶ。コーヒー・クリークの三径間橋を渡ると、瓶の照明が点る給油所に着く。街道の南は赤土の段丘から畑へ下る。戦場では街道沿いの距離を縮め、橋下の流路を牧草地に沿わせた。",
    sources:[
      ["米国国立公園局・円形納屋の寸法と沿革","https://www.nps.gov/places/arcadia-round-barn.htm"],
      ["保存協会・円形納屋の入口と外階段","https://eadn-wc04-4235393.nxedge.io/wp-content/uploads/2019/10/round-barn-002.jpg"],
      ["国家歴史登録財・リチャードソン棟と街路の航空図","https://npgallery.nps.gov/GetAsset/688e2a9b-6b22-444c-8ae3-587915f2dfa3#page=19"],
      ["州交通局・ルート66の広域配置図","https://oklahoma.gov/content/dam/ok/en/odot/progress-and-performance/federal-grants/nspb/2026/1%20-%20Amended%20Narrative%20-%20June%202026.pdf#page=13"],
      ["米国地質調査所・アーケイディアとディープ・フォーク川の地形図","https://prd-tnm.s3.amazonaws.com/StagedProducts/Maps/USTopo/PDF/OK/OK_Arcadia_20160204_TM_geo.pdf#page=1"],
      ["米国運輸統計局・州道66号のコーヒー・クリーク橋","https://services.arcgis.com/xOi1kZaI0eWDREZv/arcgis/rest/services/NTAD_National_Bridge_Inventory/FeatureServer/0/query?where=STRUCTURE_NUMBER_008%3D%27264540000000000%27&outFields=*&f=pjson"],
      ["ランド・エリオット設計事務所・給油庇と瓶の照明","https://randelliottarchitects.com/project/pops/"],
    ],
    terrain,props,fort:barn,fortScale,
    build(art,kit) {
      const field=buildJapanField(art,kit,this);
      const {canvas,x:originX,y:originY}=fortCanvas(kit.renderer);
      return {...field,hasMotion:true,paintMotion:paintBottleLights,
        drawEnemyFort(ctx,x,y,scale) {
          const size=scale*fortScale;
          ctx.drawImage(canvas,Math.round(x+(doorY*sin-originX)*size),
            Math.round(y-(doorY*cos*pitch+originY)*size),Math.round(canvas.width*size),Math.round(canvas.height*size));
        },
      };
    },
  });
})();
