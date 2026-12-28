"use strict";

(() => {
  const {box,oval,rod,taper}=fieldShapes;
  const heading=battleArt.camera.heading;

  // 海側のアーケードと、緑の小塔を別の断面として残す金曜モスク。
  function oldFridayMosque(){
    const p=[oval(0,0,2,34,27,3,"slate"),box(0,-4,9,32,20,10,"iv"),
      box(0,-4,20,34,22,2,"tan"),box(0,-4,23,29,17,2,"ash"),
      box(0,18,10,31,2,8,"deep"),box(0,20,22,33,4,2,"iv"),
      box(0,18,27,27,13,2,"sea"),taper(0,-4,25,12,17,5,.92,"sea"),
      box(22,-6,17,7,7,29,"iv"),box(22,-6,47,8,8,2,"sea"),
      taper(22,-6,49,10,8,2,.92,"sea"),oval(22,-6,59,3,3,3,"gold"),
      rod(-26,15,4,-26,15,23,1.4,"iv"),rod(-13,15,4,-13,15,23,1.4,"iv"),
      rod(13,15,4,13,15,23,1.4,"iv"),rod(26,15,4,26,15,23,1.4,"iv")];
    for(const x of [-29,-17,-8,8,17,29]){
      p.push(box(x,23,12,1.7,2,10,"iv"),box(x,23,4,2,3,2,"tan"));
    }
    p.push(box(0,23,22,31,3,2,"iv"),box(0,22,11,6,1,9,"ink"),
      box(0,26,3,10,5,2,"tan"),box(0,32,1,13,3,1,"iv"),
      box(-32,-3,14,1,14,4,"tan"));
    for(const y of [-14,-5,4])p.push(box(-33,y,13,1,2,5,"sea"));
    return p;
  }

  const coralHouse=[box(0,-3,9,25,16,9,"iv"),box(0,-3,19,27,18,2,"tan"),
    box(0,-3,22,23,13,1,"tea"),box(0,13,10,7,1,8,"deep"),
    box(-12,14,15,3,1,6,"sky"),box(10,14,15,3,1,6,"sky"),
    box(-17,-5,19,6,6,7,"iv"),box(17,-5,19,6,6,7,"iv")];
  const medinaHouse=[box(0,-2,10,21,15,10,"tan"),box(0,-2,21,23,17,2,"iv"),
    box(0,-2,24,20,12,1,"red"),box(0,12,11,7,1,9,"deep"),
    box(-12,13,16,3,1,7,"sea"),box(11,13,16,3,1,7,"sea"),
    box(15,-5,23,7,7,11,"tan"),box(15,-5,35,8,8,2,"red")];
  const portWarehouse=[box(0,-2,8,32,18,8,"ash"),box(0,-2,17,34,20,2,"iv"),
    box(0,-2,20,30,16,2,"tea"),box(0,16,9,18,2,9,"deep"),
    ...[-22,-7,8,23].flatMap(x=>[rod(x,15,3,x,15,18,1.4,"iv"),box(x,16,19,3,1,2,"tan")]),
    box(-23,-5,20,6,6,9,"ash"),box(-23,-5,30,7,7,2,"tea")];
  const spiceStall=[box(0,0,3,31,15,3,"wood"),box(0,-2,15,34,18,1,"red"),box(0,-2,17,30,13,1,"sun"),
    ...[-27,-9,9,27].flatMap(x=>[rod(x,-11,0,x,-11,16,1,"wood"),rod(x,11,0,x,11,16,1,"wood")]),
    oval(-10,7,7,7,6,4,"lime"),oval(8,7,7,7,6,4,"gold"),oval(19,7,7,5,5,4,"red")];
  const lavaSeawall=[box(0,0,3,34,6,5,"slate"),box(0,0,8,32,5,2,"ash"),
    rod(-32,-4,9,32,-4,9,1.1,"ink"),rod(-31,4,9,31,4,9,1.1,"tea"),
    ...[-26,-13,0,13,26].flatMap(x=>[rod(x,-4,8,x,-4,17,1,"slate")])];
  const harborSteps=[box(0,0,2,30,15,2,"slate"),box(0,6,5,27,12,3,"ash"),box(0,12,9,24,10,3,"slate"),
    box(0,18,13,21,8,3,"ash"),box(0,24,17,18,6,3,"slate"),rod(-26,10,4,-14,22,19,1,"steel"),rod(26,10,4,14,22,19,1,"steel")];
  // 船底から舷まで外板を広げる。船尾は平らに残し、舳先だけを細く高く反らせる。
  const hull=[];
  for(let x=-29;x<=33;x++){
    const t=(x+29)/62, bow=Math.max(0,(x-12)/21);
    const beam=6.8+5.6*Math.sin(Math.PI*t)-6.5*t**4;
    const rim=9+5*(1-t)**5+9*bow**2;
    const keel=1+6*bow**3;
    hull.push(box(x,0,keel,0.6,beam*.65,1.1,"wood"));
    for(const side of [-1,1]){
      hull.push(rod(x,side*beam*.56,keel,x,side*beam,rim,1.45,"tea"),
        box(x,side*beam,rim,.65,1.35,1.1,"wood"));
      if((x+26)%8===0)hull.push(rod(x,side*beam*.46,keel+1,x,side*(beam-1),rim+2,1.2,"tan"));
    }
  }
  hull.push(box(-29,0,8,1,7,6,"tea"),rod(28,0,7,34,0,22,1.5,"wood"),
    box(-16,0,9,2,10,1,"tan"),box(8,0,8,2,10,1,"tan"));
  const rigged=hull.concat(rod(2,0,1,-1,0,50,1.3,"wood"),
    rod(-27,0,22,17,0,53,1.25,"tea"),rod(-25,0,22,16,0,51,1.9,"iv"),
    rod(-25,0,20,12,0,43,1.4,"tan"),rod(0,0,47,31,0,17,.7,"wood"));
  const fleet=[
    ["係留中の木舟",141,427,1.53,48],["係留中の木舟",244,464,1.37,39],
    ["帆を畳んだダウ船",437,461,1.68,61],["係留中の木舟",577,553,1.58,28],
    ["帆を畳んだダウ船",771,424,1.42,88]
  ];
  const coconut=[rod(0,0,0,2,0,32,2.7,"wood"),rod(2,0,22,-8,3,42,1.9,"wood"),rod(2,0,24,12,-5,43,1.9,"wood")];
  for(let i=0;i<9;i++){
    const a=i*Math.PI*2/9,x=Math.cos(a),y=Math.sin(a);
    coconut.push(rod(3,0,37,3+x*15,y*14,44,1.9,i%2?"moss":"lime"),rod(3+x*15,y*14,44,3+x*28,y*25,36,1.15,"moss"));
  }
  const ylangTree=[rod(0,0,0,1,0,31,3,"wood"),rod(1,0,19,-15,4,38,2,"tea"),rod(1,0,22,16,-5,42,2,"wood"),
    oval(-16,4,39,21,16,10,"moss"),oval(16,-5,43,23,17,11,"lime"),oval(2,10,48,20,15,9,"moss")];
  const basaltRock=[oval(0,0,4,23,17,7,"slate"),oval(-11,4,10,15,11,10,"ash"),oval(13,-4,12,17,12,11,"deep"),
    oval(2,8,19,13,10,8,"slate"),rod(-19,-9,6,18,-9,8,1.2,"ink")];
  const mooringPost=[rod(0,0,0,0,0,22,1.6,"wood"),oval(0,0,3,7,6,3,"slate"),rod(0,0,19,12,0,16,.9,"tan")];

  const colors={cobble:"#b8a58a",shell:"#d7c299",lime:"#e4d4b4",alley:"#9e866e",roof:"#5b856e",tile:"#b7684d",
    quay:"#827464",lava:"#5b5a55",blackRock:"#414d4f",market:"#cb9562",garden:"#85a45a",palm:"#5f884e",
    ocean:"#267b88",shallows:"#57a7ac",foam:"#d5e3ce",reef:"#69928d",deepSea:"#1d6274"};
  const {noise}=createFieldTerrainGrid();
  const wet=new Set(["ocean","shallows","foam","deepSea"]);
  const quayEdge=u=>315+54*Math.sin((u-110)/215)+.025*(u-500);
  // 市場通りと奥の路地は平行。東端の倉庫街で直角に折れて港へ出る。
  const medina=fieldStreet(0,-309,6);
  const [eastU,eastV]=medina.lot(1078,0,1);
  const wharf=fieldStreet(eastU,eastV,96);
  function sample(u,v){
    const broad=noise(u/102,v/81),grain=noise(u/15,v/19);
    // 入江は中央で深く、両端で岸へ戻る。護岸と石段を同じ曲線の陸側に置く。
    const shore=quayEdge(u)+7*(broad-.5);
    const sea=v-shore;
    // 港へ向かう主路と、家並みの間を横切る三本の枝路で、迷路状のメディナをつくる。
    const harbourStreet=Math.abs(v+35-72*Math.sin((u-120)/165)-13*Math.cos(u/57));
    const westBranch=Math.abs(v+148-.36*(u-260)-21*Math.sin((u-220)/88));
    const eastBranch=Math.abs(v-126+.27*(u-710)+17*Math.cos((u-680)/73));
    const streets=Math.min(harbourStreet,westBranch,eastBranch);
    const x=medina.along(u,v),y=medina.across(u,v);
    const alleys=Math.min(Math.abs(x-236),Math.abs(x-523),Math.abs(x-816));
    if(y<75&&y> -238&&x> -74&&x<1089 || x>1012&&x<1193&&y>=-217&&y<418){
      const corner=Math.abs(x-1078);
      const pavement=Math.min(Math.abs(y),Math.abs(y+120),corner,alleys);
      if(pavement<22)return {z:0,material:pavement<13?"alley":"cobble"};
      if(y<0||x>1078)return {z:0,material:y< -215?"garden":grain>.66?"shell":"lime"};
    }
    if(sea>113)return {z:-14,material:"deepSea"};
    if(sea>60)return {z:-14,material:grain>.77?"foam":"ocean"};
    if(sea>20)return {z:-7,material:grain>.68?"foam":"shallows"};
    if(sea>3)return {z:-3,material:grain>.63?"foam":"reef"};
    if(sea>-22)return {z:0,material:grain>.55?"quay":"lava"};
    if(u>0&&u<1100&&v>-205&&v<205){
      return {z:0,material:alleys<11||Math.abs(x-1078)<13?"alley":streets<14?"alley":streets<28?"cobble":grain>.76?"garden":"lime"};
    }
    const lavaRise=Math.max(-v-(378+54*Math.sin((u-61)/112)+35*broad),v-(503+59*Math.cos((u-121)/127)),
      -u-(106+41*Math.sin(v/74)),u-(1176+43*Math.cos(v/88)));
    let z=0,material=grain>.72?"garden":broad>.53?"lime":"roof";
    if(v<-211&&(streets<29||alleys<22))material=streets<15||alleys<12?"cobble":"alley";
    if(v>205&&sea<=3&&Math.abs(v-224-39*Math.sin((u-235)/144))<15)material="quay";
    if(lavaRise>0){
      z=Math.floor((lavaRise+32*broad)/43)*7;
      material=lavaRise<34?"lava":broad>.58?"blackRock":"roof";
    }
    if(v>226&&sea<=3){
      const pavers=Math.sin((u*.54+v*.38)/25)+.35*grain;
      material=pavers>.63?"lava":pavers<-.64?"quay":grain>.56?"garden":"reef";
      z=Math.max(z,Math.floor((v-218)/121)*3.5);
    }
    return {z,material};
  }
  const terrain={base:"land",color:colors.cobble,colors,features:[],sample,
    walkableMaterials:new Set(["cobble","shell","lime","alley","roof","tile","quay","lava","blackRock","market","garden","palm","reef"]),
    build(renderer,camera){return bakeRegionalSurface(renderer,camera,this,401,21,[.73,.84,.94,1,1.08,1.17,1.26],wet,"reef");}};

  const fort=oldFridayMosque(),fortScale=1.43;
  registerRegionalField(withJapanFortEntrance({
    country:"africa",id:52,key:"comoros",place:"コモロ",
    name:"モロニ旧港、金曜モスクと溶岩の入江",
    site:"グランドコモロ島西岸のモロニ。旧港、バジャンナニ地区の金曜モスク、石造りのメディナと黒い溶岩の海岸を一画にまとめた。",
    landmark:"海に面する金曜モスクの白いアーケードと緑のミナレット、石造メディナの路地、黒い溶岩護岸、ダウ船が停泊する入江",
    description:"モロニの細い石畳を抜けると、緑の屋根の小塔が立つ金曜モスクと港が見えてくる。黒い溶岩の護岸には、ダウ船が静かに停泊している。",
    sources:[
      ["The Getaway｜モロニ旧港の木造船、舷側の骨組みと反り上がる船首","https://thegetaway.com/trip-planning/plan-a-trip-to-worlds-least-visited-countries/"],
      ["UNESCO｜モロニを含むコモロ歴史スルタン国の密なメディナと石造建築","https://whc.unesco.org/en/list/1768/"],
      ["COMESA｜モロニ港、白い列柱の金曜モスクと木彫りの扉","https://www.comesa.int/comoros/"],
      ["Comoros 文化遺産台帳｜海に面するモロニ金曜モスクの素材と位置","https://kiltir.org/sites/kiltir/files/inventaires/pdf/Union%20des%20comores_B%C3%A2timent_traditionnel_288.pdf#page=1"],
      ["Comoros National Tourism Office｜コモロ諸島とモロニの観光案内","https://www.comorostourism.com/en/"],
      ["OpenStreetMap｜モロニ旧港と金曜モスク周辺","https://www.openstreetmap.org/#map=16/-11.717/43.255"]
    ],terrain,fort,fortScale,
    build(art,{renderer,model,stamp,sceneryFrame}){
      const land=terrain.build(renderer,art.camera),scene=createFieldScenery(land,sceneryFrame,colors.ocean,art.camera.pitch);
      const place=(name,parts,spots)=>{model(name,parts);for(const [u,v,s,a=0] of spots)scene.place(name,u,v,s,heading+a);};
      model("moroni-friday-mosque",fort);
      place("石造メディナの家",coralHouse,[medina.lot(67,-63,1.38),medina.lot(316,-62,1.32),
        medina.lot(468,-179,1.29),medina.lot(602,-65,1.36),medina.lot(872,-178,1.28),medina.lot(976,-65,1.32),
        wharf.lot(70,-65,1.26)]);
      place("路地の高い家",medinaHouse,[medina.lot(165,-183,1.29),medina.lot(388,-181,1.42),
        medina.lot(575,-182,1.33),medina.lot(747,-185,1.27),medina.lot(983,-179,1.41),wharf.lot(246,-66,1.35)]);
      place("旧港の上屋",portWarehouse,[medina.lot(725,-61,1.37),wharf.lot(-80,-68,1.28),wharf.lot(353,-65,1.26)]);
      place("香辛料の露店",spiceStall,[medina.lot(160,-58,1.13),medina.lot(437,-58,1.23),medina.lot(887,-61,1.16),wharf.lot(155,-65,1.18)]);
      // 護岸は岸の接線、石段は上り口が陸を向くように配置する。
      const edgeTurn=u=>90+Math.atan(.025+54/215*Math.cos((u-110)/215))*180/Math.PI;
      place("黒い溶岩の護岸",lavaSeawall,[284,369,454,539,758,843,928].map(u=>[u,quayEdge(u)-17,1.19,edgeTurn(u)]));
      place("港へ下る石段",harborSteps,[190,647].map(u=>[u,quayEdge(u)-20,1.18,edgeTurn(u)-180]));
      model("係留中の木舟",hull);model("帆を畳んだダウ船",rigged);
      for(const [label,u,v,size,a] of fleet)scene.place(label,u,v,size,heading+a);
      place("ココヤシ",coconut,[[-122,-212,1.38,15],[-49,-488,1.32,35],[181,-540,1.39,50],[445,-550,1.32,73],[793,-520,1.42,102],[1088,-480,1.35,124],[1244,-165,1.4,148],[1224,177,1.35,151],[132,-241,1.21,67],[407,-218,1.18,48]]);
      place("イランイランの木",ylangTree,[[7,-473,1.4,23],[286,-487,1.24,57],[697,-415,1.27,91],[1187,-395,1.36,115],[1229,53,1.43,149]]);
      place("海岸の玄武岩",basaltRock,[[-121,220,1.4,20],[54,245,1.11,31],[398,293,1.08,65],[612,270,1.11,86],[910,240,1.12,115],[1176,245,1.35,145],[1208,-199,1.4,142],[970,-475,1.34,116],[687,-559,1.42,91],[346,-557,1.32,62]]);
      place("係船柱",mooringPost,[[111,251,1.17,26],[305,275,1.2,49],[552,250,1.16,76],[995,232,1.19,102]]);
      const field={...scene,terrain:land,name:this.name,description:this.description,hasMotion:true,
        drawEnemyFort(ctx,x,y,scale){stamp(ctx,"moroni-friday-mosque",x,y,scale*fortScale);}};
      // 舟の直下に映る木の色を、水面の揺れに合わせて横に崩す。
      const reflections=new WeakMap();
      function reflectionCells(view,mask){
        if(reflections.has(view))return reflections.get(view);
        const step=3.5*view.scale,mid=i=>(Math.round(i*step)+Math.round((i+1)*step))>>1;
        const cells=[],yaw=heading*Math.PI/180;
        for(const [,u,v,k,angle] of fleet){
          const cx=view.width/2-((u-500)*Math.sin(yaw)+v*Math.cos(yaw))*view.scale;
          const cy=view.middle+((u-500)*Math.cos(yaw)-v*Math.sin(yaw))*view.scale*art.camera.pitch-land.elevation(u,v)*view.scale;
          const a=(heading+angle)*Math.PI/180;
          for(let i=Math.floor(cx/step)-18;i<=Math.ceil(cx/step)+18;i++){
            const x=mid(i),offset=(x-cx)/(k*view.scale),span=offset/Math.cos(a);
            if(x<0||x>=view.width||Math.abs(span)>32)continue;
            const waterline=cy+span*Math.sin(a)*art.camera.pitch*k*view.scale;
            for(let j=Math.floor(waterline/step);j<waterline/step+12;j++){
              const y=mid(j);
              if(y<0||y>=view.height||!mask[y*view.width+x])continue;
              cells.push([x,y,span,(y-waterline)/(k*view.scale),u*.13]);
            }
          }
        }
        reflections.set(view,cells);return cells;
      }
      return {...field,paintMotion(ctx,view,time){
        if(time===null)return;
        const mask=land.waterMask(ctx,view),dot=fieldSeaPixel(view,mask);
        ctx.save();
        for(const [x,y,s,d,phase] of reflectionCells(view,mask)){
          const wave=Math.sin(time*2.3+phase+s*.19+d*.66);
          const edge=15+3*wave-.008*s*s;
          if(d>edge+5)continue;
          ctx.fillStyle=d<edge?"#233f49":"#b3d8c4";
          ctx.globalAlpha=d<edge ? .42+.21*wave:Math.max(0,wave)*.63;
          dot(ctx,x,y);
        }
        ctx.restore();
      }};
    }
  },54));
})();
