"use strict";

(() => {
  const {box,oval,rod,taper}=fieldShapes;
  const heading=battleArt.camera.heading,fortScale=.92;
  const {noise,hash}=createFieldTerrainGrid();
  const colors={asphalt:"#777d80",stripe:"#d9d7bd",crossing:"#b9afa1",pavement:"#a8a5a0",
    brick:"#b17865",soil:"#947558",grass:"#83a56b",hedge:"#466d4c",orchard:"#759c59",
    ballast:"#76716c",rail:"#525962",timber:"#866c5a",roof:"#a76859",court:"#c2b6a5"};
  const route=fieldStreet(175,318,-9);
  const rail=u=>-306+15*Math.sin((u-105)/180);
  const lowerLots=[[200,395],[377,390],[521,350],[668,360],[813,395],[1043,340],[1160,367]];
  const upperLots=[[205,-365],[434,-365],[609,-370],[810,-386],[1049,-418],[1170,-424]];
  function lotLane(u,points){
    for(let i=1;i<points.length;i++)if(u<=points[i][0]){
      const [a,b]=points[i-1],[c,d]=points[i];
      return b+(d-b)*(u-a)/(c-a);
    }
    return points[points.length-1][1];
  }
  function sample(u,v){
    const n=noise(u/69,v/53),fine=noise(u/15,v/17),along=route.along(u,v),across=route.across(u,v);
    let z=0,material=n>.56?"grass":"soil";
    // 木下街道の曲がった車道と、大仏駅前から伸びる交差点。
    const oldRoad=v-24*Math.sin((u-390)/192)-.07*(u-280);
    if(Math.abs(oldRoad)<77)material=Math.abs(oldRoad)<50?"asphalt":Math.abs(oldRoad)<55?"stripe":"pavement";
    if(along>-155&&along<1040&&Math.abs(across)<51)material=Math.abs(across)<34?"asphalt":"pavement";
    if(u>18&&u<337&&v< -75&&v>rail(u)+54)material="court";
    const memorial=Math.hypot((u-220)/1.34,(v-520)/.98);
    if(memorial<137){material=memorial>109?"brick":fine>.78?"court":"crossing";z=0;}
    // 踏切の木床と二本のレールは駅舎の背後で街道を横切る。
    const r=v-rail(u),tie=Math.abs((u+120)%24-12);
    if(Math.abs(r)<57){material=Math.abs(r)<5||Math.abs(Math.abs(r)-31)<3?"rail":tie<5?"timber":"ballast";}
    if(u>682&&u<745&&Math.abs(r)<57)material=tie<4?"timber":"crossing";
    // 北口と上りホームを同じ舗装で結ぶ。白線をホーム端まで通す。
    const platformGap=v-rail(u);
    if(u<365&&u> -70&&platformGap>57&&platformGap<105){material=platformGap<63?"stripe":"pavement";z=3.5;}
    if(u>11&&u<93&&v< -38&&v>rail(u)+94){material="court";z=0;}
    const plaza=Math.hypot((u-535)/1.78,(v-326)/.88);
    if(plaza<102&&v>165){material=plaza>88?"brick":"pavement";z=0;}
    if(u>724&&u<792&&v>70&&v<450){material=Math.floor(v/17)%6===0?"stripe":"pavement";z=0;}
    const orchard=v>238&&u>400&&u<1050;
    if(orchard){
      const row=Math.abs((v+17)%79-39.5);
      material=row<10?"soil":n+fine*.26>.82?"orchard":"grass";
      z=v>440?3.5*Math.min(8,Math.floor((v-440)/42)):0;
    }else if(v< -540){material=n>.59?"hedge":"grass";z=3.5*Math.min(8,Math.floor((-v-540)/45));}
    else if(v>545){material=n>.55?"grass":"hedge";z=3.5*Math.min(6,Math.floor((v-545)/47));}
    // 宿場の各間口と駅前に細い歩道をつなぐ。踏切で線路の向こうの列へ渡る。
    const lower=lotLane(u,lowerLots),upper=lotLane(u,upperLots);
    if(u>194&&u<1164&&Math.abs(v-lower)<13){material="pavement";z=0;}
    if(u>199&&u<1170&&Math.abs(v-upper)<13){material="pavement";z=0;}
    const marketSpur=Math.abs(u-(301+.15*v))<15&&v>56&&v<lower;
    const orchardSpur=Math.abs(u-(849-.12*v))<15&&v>60&&v<lower;
    const crossingSpur=Math.abs(u-(715+.05*v))<16&&v< -50&&v>upper;
    if(marketSpur||orchardSpur||crossingSpur){material="crossing";z=0;}
    if(crossingSpur&&Math.abs(v-rail(u))<54)material="timber";
    // 十本の進軍路とその縁は平らにつなぎ、道の表情だけを残す。
    if(u>=-18&&u<=1085&&Math.abs(v)<=252)z=0;
    return {z,material};
  }
  const terrain={base:"land",color:colors.soil,floorColor:colors.asphalt,colors,sample,features:[],
    walkableMaterials:new Set(["asphalt","stripe","crossing","pavement","brick","soil","grass","hedge","orchard","ballast","rail","timber","roof","court"]),
    build(renderer,camera){return bakeRegionalSurface(renderer,camera,this,402,18,[.75,.85,.94,1,1.08,1.17,1.25]);}};
  // 北口の駅ビルを高く立ち上げ、中央の通り抜けの上に青い切妻屋根を架ける。
  const station=[box(-49,-47,36,23,29,36,"iv"),box(28,-43,31,20,27,31,"clay"),
    box(-49,-17,38,21,2,30,"tea"),box(28,-15,35,19,2,26,"tea"),
    box(-48,-47,73,24,30,1,"tea"),box(28,-43,61,21,28,2,"tea"),
    box(-49,-47,51,16,30,2,"clay"),box(-49,-47,58,16,30,2,"iv"),
    box(-49,-47,65,16,30,2,"clay"),box(-61,-15,32,5,2,11,"deep"),
    box(0,-53,36,48,5,4,"slate"),box(-10,-43,53,30,28,5,"iv"),
    box(-17,-43,65,25,28,10,"iv"),box(-37,-43,78,35,31,4,"iv"),
    box(-37,-43,86,28,31,5,"iv"),box(-37,-43,94,17,31,4,"iv"),
    box(-37,-43,100,7,31,2,"iv"),
    box(-10,-15,54,28,2,7,"iv"),box(-10,-15,64,23,2,3,"clay"),
    oval(-37,-11,87,6,2,7,"deep"),
    // 駅ビルを一体で覆い、駅前側まで大きく張り出す切妻屋根。
    box(-76,-42,75,6,40,2,"deep"),box(2,-42,75,6,40,2,"deep"),
    box(-70,-42,79,6,40,2,"slate"),box(-4,-42,79,6,40,2,"slate"),
    box(-64,-42,83,6,40,2,"slate"),box(-10,-42,83,6,40,2,"sky"),
    box(-58,-42,87,6,40,2,"slate"),box(-16,-42,87,6,40,2,"slate"),
    box(-52,-42,91,6,40,2,"slate"),box(-22,-42,91,6,40,2,"sky"),
    box(-46,-42,95,6,40,2,"slate"),box(-28,-42,95,6,40,2,"slate"),
    box(-37,-42,99,9,40,2,"sky"),box(-37,-42,102,2,40,1,"slate"),
    rod(-79,-2,74,-37,-2,101,1.4,"sky"),rod(-37,-2,101,5,-2,74,1.4,"sky"),
    // 駅ビルの側壁に窓、階ごとの目地、正面に出窓を付ける。
    box(-73,-64,49,2,7,11,"slate"),box(-73,-37,49,2,7,11,"slate"),
    box(-73,-64,25,2,7,10,"steel"),box(-73,-37,25,2,7,10,"steel"),
    rod(-74,-73,37,-74,-19,37,1,"tea"),rod(-74,-73,63,-74,-19,63,1,"tea"),
    box(-57,-16,53,6,2,9,"steel"),box(-38,-16,53,6,2,9,"steel"),
    // 低い茶色の庇と柱で、駅前からの入口を見せる。
    box(-11,3,37,57,22,3,"deep"),box(-11,3,40,59,23,2,"tea"),
    box(-10,15,34,57,4,3,"tea"),box(-57,11,16,6,5,16,"tea"),
    box(33,11,16,6,5,16,"tea"),box(-10,17,20,14,2,19,"deep"),
    box(-10,19,37,24,2,2,"iv"),
    // 道をまたぐ上階コンコースと線路側へ伸びる橋床。
    box(48,-32,30,77,22,4,"steel"),box(71,-32,40,43,16,8,"iv"),
    box(129,-32,30,37,22,4,"steel"),
    box(71,-12,40,41,1,6,"sea"),box(71,-32,50,47,21,3,"slate"),
    box(71,-32,54,41,15,2,"tea"),box(103,-32,14,6,15,14,"steel"),
    box(71,-50,40,38,1,6,"sea"),box(128,-32,46,40,16,2,"slate"),
    box(128,-14,40,39,1,5,"sea"),box(128,-32,49,38,14,2,"tea")];
  // 連絡橋の末端からホームに沿って下りる階段。
  for(let j=0;j<11;j++){
    station.push(box(154,-10+6*j,31-2.8*j,11,3,1.6,j%2?"slate":"ash"));
  }
  for(const x of [143,165])station.push(rod(x,-10,40,x,50,10,1.3,"steel"));
  for(let step=0;step<8;step++)station.push(box(18+step*6,13,3+step*3.5,4,11,1.7,step%2?"slate":"ash"));
  for(const x of [39,57,75,93])station.push(box(x,-10,43,4,1,8,"iv"));
  for(const x of [-46,-35,-23,23,35,46])station.push(box(x,0,26,4,1,6,"sea"),box(x,-48,26,3,1,6,"deep"));
  for(const x of [-42,42])station.push(rod(x,7,2,x,7,36,1.6,"steel"));
  const platformRoof=[box(0,0,21,56,11,2,"tea"),box(0,-1,25,56,10,2,"red"),box(0,-1,28,50,8,2,"iv")];
  for(const x of [-47,-17,17,47])platformRoof.push(rod(x,-1,3,x,-1,22,1.5,"steel"));
  const buddha=[box(0,0,2,25,20,2,"slate"),box(0,0,5,22,18,2,"ash"),
    box(0,-4,9,15,12,4,"slate"),oval(0,0,20,13,12,12,"moss"),
    oval(0,4,31,9,9,9,"sea"),oval(0,2,39,8,8,3,"moss"),
    oval(-10,5,21,5,5,7,"sea"),oval(10,5,21,5,5,7,"sea"),
    oval(0,10,15,16,9,5,"moss"),oval(0,13,20,5,3,2,"sea")];
  buddha.push(box(0,0,1,34,28,2,"ash"),box(0,-9,4,30,19,2,"slate"),
    box(-28,6,5,4,25,5,"ash"),box(28,6,5,4,25,5,"ash"));
  for(let x=-8;x<=8;x+=4)buddha.push(oval(x,1,39,2.3,2.1,2.2,"moss"));
  const bustop=[box(0,0,17,23,9,1,"sea"),box(0,-2,20,25,10,2,"iv"),
    rod(-19,1,0,-19,1,20,2,"steel"),rod(19,1,0,19,1,20,2,"steel"),
    box(0,4,5,19,2,2,"wood"),box(0,6,9,19,1,2,"tea")];
  const oldInn=[box(0,-6,17,32,22,17,"clay"),box(0,18,16,25,3,14,"wood"),
    box(0,-6,35,36,26,2,"tea"),box(0,-6,40,34,20,2,"red"),
    box(0,-6,45,32,14,2,"tea"),box(0,-6,49,29,8,2,"red"),
    box(0,15,29,31,8,3,"wood"),box(0,21,32,27,4,2,"tea"),
    box(-16,20,11,8,2,10,"deep"),box(14,20,12,7,2,8,"iv"),
    box(-32,-7,22,2,5,9,"sea"),box(33,-7,22,2,5,9,"sea")];
  for(const x of [-24,-12,0,12,24])oldInn.push(rod(x,22,23,x,22,32,1.2,"wood"));
  const shop=[box(0,-3,11,24,17,11,"iv"),box(0,2,23,27,20,2,"red"),
    box(0,3,27,24,13,2,"tea"),box(0,20,17,22,3,3,"gold"),
    box(-12,19,8,8,2,7,"sea"),box(11,19,8,8,2,7,"deep")];
  const pharmacy=[box(0,-7,16,23,18,16,"tea"),box(0,-7,34,26,21,2,"slate"),
    box(0,-7,38,22,15,2,"red"),box(0,13,18,22,2,15,"iv"),
    box(-12,15,13,6,1,8,"sea"),box(11,15,13,7,1,8,"deep"),
    box(0,17,26,18,2,4,"gold"),box(0,-26,17,12,1,9,"sea"),
    box(24,-6,17,2,15,10,"iv"),box(-24,-6,17,2,15,10,"iv"),
    box(0,-7,44,13,13,2,"tea"),box(0,18,35,21,2,2,"red")];
  const latticeHouse=[box(0,-8,14,28,19,14,"wood"),box(0,-8,30,30,23,2,"tea"),
    box(0,-8,34,27,17,2,"slate"),box(0,-8,38,22,10,2,"tea"),
    box(0,12,12,27,2,11,"deep"),box(0,-27,13,24,1,9,"iv"),
    box(0,17,24,30,5,2,"gold"),box(-30,-5,13,1,6,8,"sea"),
    box(30,-6,14,1,6,8,"sea")];
  for(const x of [-23,-16,-9,9,16,23])latticeHouse.push(rod(x,14,2,x,14,22,1.2,"wood"));
  const roofHouse=[box(0,-5,14,30,22,14,"iv"),box(0,-5,30,33,25,2,"slate"),
    box(0,-5,35,31,19,2,"tea"),box(0,-5,40,30,13,2,"slate"),
    box(0,-5,44,29,7,2,"tea"),box(-14,18,12,7,1,8,"sea"),
    box(12,18,12,7,1,8,"deep"),box(-14,-28,13,6,1,7,"sea"),box(13,-28,13,6,1,7,"deep"),
    box(-31,0,15,1,7,8,"wood"),box(31,0,15,1,7,8,"wood"),
    box(0,-5,49,19,5,2,"red")];
  const fruitStall=[box(0,0,3,26,12,3,"wood"),box(0,-3,13,25,4,10,"tea"),
    box(0,0,24,28,15,2,"red"),box(-12,13,8,9,3,5,"gold"),
    box(12,13,8,9,3,5,"lime"),oval(-13,15,13,5,3,3,"sun"),oval(13,15,13,5,3,3,"lime")];
  const sideWindow=[box(0,0,16,6,1,8,"sea"),box(0,0,25,9,1,2,"tea")];
  const stoneLantern=[box(0,0,3,7,7,3,"slate"),rod(0,0,3,0,0,21,2.5,"ash"),
    box(0,0,23,8,8,3,"iv"),box(0,0,29,11,11,2,"slate"),box(0,0,33,7,7,2,"ash")];
  const lowWall=[box(0,0,3,31,3,3,"slate"),box(0,0,7,32,4,2,"ash"),
    box(-28,0,12,4,5,8,"slate"),box(28,0,12,4,5,8,"slate")];
  const hostMarker=[box(0,0,6,8,5,6,"ash"),box(0,0,17,6,4,6,"slate"),
    box(0,5,15,5,1,3,"iv"),oval(0,0,24,5,5,3,"tea")];
  const pear=[rod(0,0,0,0,0,26,2.5,"wood"),rod(0,0,17,-12,3,30,1.5,"wood"),
    rod(0,0,19,12,-2,31,1.5,"wood"),oval(-10,3,32,15,12,8,"lime"),
    oval(11,-2,34,14,12,9,"moss"),oval(0,1,39,13,12,8,"lime")];
  const crossingGate=[rod(0,0,0,0,0,24,2,"steel"),box(0,0,25,10,2,2,"gold"),
    rod(-10,0,12,10,0,12,1.5,"ink"),rod(-6,0,16,6,0,16,1.5,"ink")];
  registerRegionalField(withJapanFortEntrance({country:"chiba",id:7,key:"kamagaya",place:"鎌ケ谷市",name:"鎌ケ谷大仏駅と木下街道",
    site:"鎌ケ谷大仏駅北口、鎌ケ谷大仏のある旧街道の交差点周辺",
    landmark:"北口駅ビルの青い切妻屋根と庇、通り抜け、踏切、大仏の青銅像、街道沿いの商店と梨園",
    description:"鎌ケ谷大仏駅の北口を出ると、街道沿いに小さな大仏が座っています。木下街道には宿場の面影が残り、その先には梨畑も広がります。",
    sources:[["京成電鉄｜鎌ケ谷大仏駅、木下街道と駅前の大仏","https://www.keisei.co.jp/keisei/tetudou/accessj/kamagaya-daibutsu.php"],
      ["鎌ケ谷市景観計画｜台地・街道・大仏・旅籠・梨園","https://www.city.kamagaya.chiba.jp/sesakumidashi/sesaku-toshikeikak/machidukuri/keikan_top/jyourei_sekou.files/zenntai.pdf#page=17"],
      ["鎌ケ谷大仏商店会｜延命寺と大仏の飛地墓地","https://daibutsushoutenkai.jp/archives/member/03-02"],
      ["Wikimedia Commons｜鎌ケ谷大仏駅北口の外観","https://commons.wikimedia.org/wiki/Category:Kamagaya-Daibutsu_Station"]],
    terrain,fort:station,fortScale,
    build(art,{renderer,model,sceneryFrame}){
      const ground=terrain.build(renderer,art.camera);
      const scene=createFieldScenery(ground,sceneryFrame,colors.soil,art.camera.pitch);
      // 駅ビルと橋上通路を一つの断面に収め、橋床と屋根の切れ目をなくす。
      const stationVolume=renderer.sculpt(station.join(";"),1,1,{radius:185,height:120});
      const stationSprite=document.createElement("canvas");
      renderer.drawStack(stationSprite,stationVolume,heading);
      for(const [name,shape] of [["ホーム上屋",platformRoof],["鎌ケ谷大仏",buddha],["バス停",bustop],["旧旅籠",oldInn],["街道の商店",shop],["街道の薬店",pharmacy],["格子の商家",latticeHouse],["瓦屋根の家",roofHouse],["梨の売店",fruitStall],["脇窓",sideWindow],["梨の木",pear],["踏切標識",crossingGate],["石灯籠",stoneLantern],["墓地の石垣",lowWall],["街道の道標",hostMarker]])model(name,shape);
      const put=(name,u,v,size=1,angle=heading)=>scene.place(name,u,v,size,angle);
      put("ホーム上屋",103,-223,1.25,heading-90);
      put("ホーム上屋",322,-235,1.22,heading-90);
      put("鎌ケ谷大仏",220,520,1.8);put("旧旅籠",377,450,1.54,heading-90);
      put("墓地の石垣",69,535,1.25,heading+90);
      put("墓地の石垣",377,595,1.16,heading-90);
      put("石灯籠",121,437,1.09,heading);put("石灯籠",144,627,1.02,heading);
      put("街道の道標",66,427,1.21,heading+90);
      for(const [name,u,v,a,s] of [["街道の薬店",521,401,-90,1.48],["格子の商家",668,409,-90,1.38],["梨の売店",813,441,-90,1.33],["瓦屋根の家",1043,391,-90,1.42],
        ["瓦屋根の家",271,-419,90,1.55],["格子の商家",434,-417,90,1.62],["街道の商店",609,-423,90,1.5],["街道の薬店",810,-442,90,1.61],["旧旅籠",1049,-475,90,1.48]])put(name,u,v,s,heading+a);
      for(const [u,v,a] of [[308,-441,90],[474,-450,90],[648,-464,90],[838,-475,90],[1036,-508,90]])put("脇窓",u,v,.7,heading+a);
      for(const [u,v] of [[510,530],[690,513],[1140,449]])put("バス停",u,v,1.04,heading+90);
      for(const u of [171,338,513,663,843,1031])put("踏切標識",u,-341,.94,heading);
      for(const [u,v,s] of [[454,573,1.1],[536,626,1.22],[626,533,1.16],[711,605,1.19],[796,530,1.11],[880,613,1.17],[978,548,1.21],[1098,591,1.13],[292,675,1.2],[81,670,1.25],[-72,498,1.18],[1125,-488,1.13]])put("梨の木",u,v,s,heading+u%87);
      return {...scene,terrain:ground,name:this.name,description:this.description,hasMotion:false,
        drawEnemyFort(ctx,x,y,scale){
          const size=scale*fortScale,frame=ctx.fortCut?document.createElement("canvas"):stationSprite;
          if(ctx.fortCut){
            renderer.drawStack(frame,stationVolume,heading,{removeBottom:Math.floor(stationVolume.count*ctx.fortCut.progress)});
            ctx.fortCut.stamped=true;
          }
          ctx.drawImage(frame,Math.round(x-stationVolume.frameHalf*size),Math.round(y-stationVolume.floor*size),
            Math.round(frame.width*size),Math.round(frame.height*size));
        }};
    }},28));
})();
