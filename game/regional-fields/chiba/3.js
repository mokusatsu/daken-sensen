"use strict";

(() => {
  const heading=battleArt.camera.heading,fortScale=1.49;
  const {box,oval,rod,taper}=fieldShapes;

  // 通りに沿う切妻の棟と、後ろへ直交する住居棟。格子の間に揚げ戸を開く。
  function udagawaHouse(){
    const p=[box(0,0,2,30,24,2,"ash"),box(0,6,11,28,15,9,"wood"),
      box(0,4,25,27,13,7,"iv"),box(6,-15,11,16,11,11,"tea"),
      box(0,21,11,26,1,8,"deep"),box(0,21,9,7,2,9,"ink"),
      box(0,25,1,9,4,1,"tan"),box(0,20,19,31,6,1,"ink"),
      box(0,21,20,31,6,1,"slate"),box(0,17,22,31,4,1,"steel"),
      box(0,17,26,25,1,4,"deep"),box(-28,4,25,1,8,3,"deep")];
    for(let x=-24;x<=24;x+=4){
      p.push(box(x,18,26,.8,1,4,"tea"));
      if(Math.abs(x)>7)p.push(box(x,23,11,1,1,8,"tea"));
    }
    for(const x of [-27,-8,8,27])p.push(box(x,24,10,1,1,10,"wood"));
    for(const y of [-6,-1,4,9,14])p.push(box(-28,y,13,1,1,7,"tea"));
    for(let i=0;i<10;i++){
      p.push(box(0,4,32+i,31,18-i*1.8,1,i%3?"deep":"slate"));
      p.push(box(6,-17,22+i,19-i*1.8,12,1,"slate"));
    }
    p.push(box(0,4,42,32,1,1,"ink"),box(0,24,16,6,1,2,"sea"));
    return p;
  }
  const otsukaHouse=[box(0,-4,3,27,19,3,"tan"),box(0,-4,13,25,17,10,"wood"),
    box(0,-4,24,31,22,2,"wood"),box(0,-4,26,31,22,1,"tan"),
    ...Array.from({length:19},(_,j)=>box(0,-4,27+j,31-j,21-j,1,j%4===1?"tan":"tea")),
    box(0,-4,46,14,3,2,"wood"),box(0,-4,48,15,2,1,"tan"),
    box(0,-22,15,18,1,5,"deep"),...[-16,-8,0,8,16].map(x=>box(x,-23,15,1,1,5,"tan")),
    box(0,15,11,7,1,9,"deep"),...[-19,-8,8,19].map(x=>box(x,15,12,1.5,1,9,"wood")),
    box(0,16,22,25,3,1,"wood")];
  const oldClinic=[box(0,-5,3,23,17,3,"ash"),box(0,-6,17,21,15,14,"iv"),
    box(0,-6,32,24,18,2,"slate"),box(0,-6,35,18,12,2,"slate"),
    box(0,11,9,6,1,9,"deep"),...[-13,13].flatMap(x=>[box(x,11,18,4,1,5,"sky"),
      box(x,11,26,4,1,5,"sky")]),box(0,13,28,10,2,1,"wood")];
  const seaweedShop=[box(0,-3,9,22,14,9,"wood"),box(0,-3,19,24,16,2,"slate"),
    box(0,-3,22,18,10,2,"slate"),box(0,12,8,7,1,8,"deep"),
    box(-14,12,12,5,1,5,"sea"),box(14,12,12,5,1,5,"deep"),
    box(-22,2,9,2,14,9,"iv"),box(-8,-18,10,8,1,4,"ice"),box(11,-18,11,6,1,3,"deep")];
  const roofedBoatHouse=[box(0,-4,3,24,17,3,"ash"),box(0,-5,10,22,15,7,"wood"),
    box(0,-5,19,27,20,2,"tea"),box(0,-5,22,20,12,2,"slate"),
    box(0,13,9,12,1,9,"deep"),box(-18,13,10,2,2,10,"wood"),
    box(18,13,10,2,2,10,"wood"),box(0,-21,11,16,1,3,"deep"),box(0,-22,15,18,3,1,"tan")];
  const tenement=[box(0,0,10,31,15,10,"iv"),box(0,0,20,34,18,1,"ink"),
    box(0,-15,11,27,1,5,"wood"),box(0,15,10,28,1,8,"deep")];
  for(let k=0;k<7;k++)tenement.push(box(0,0,21+k,34,17-2.5*k,1,"slate"));
  for(const x of [-24,-12,0,12,24])tenement.push(box(x,-16,12,4,1,3,"ice"),box(x,16,9,1,1,9,"wood"));
  const warehouse=[box(0,0,12,20,18,12,"iv"),box(0,0,4,21,19,4,"deep"),
    box(0,18,10,7,2,10,"wood"),box(0,-18,18,5,1,4,"slate"),box(0,-20,22,8,2,1,"deep")];
  for(let i=0;i<9;i++)warehouse.push(box(0,0,25+i,23-i*2.4,21,1,"deep"));
  const fishCounter=[box(0,0,4,19,11,4,"tea"),box(0,0,9,18,10,1,"ice"),
    box(-13,2,12,4,5,2,"steel"),box(4,1,12,7,4,2,"sky"),box(0,0,21,22,14,2,"sea"),
    box(0,0,24,19,8,1,"foam")];
  for(const x of [-18,18])for(const y of [-9,9])fishCounter.push(box(x,y,11,1,1,11,"wood"));
  // 平底のべか舟。舷をすぼめ、船首を反らせる。
  const bekaBoat=[oval(-3,0,2,26,7,2,"tea"),box(-24,0,4,1,6,3,"wood")];
  for(const side of [-1,1])bekaBoat.push(rod(-24,side*6,5,8,side*7,5,1.6,"tan"),
    rod(8,side*7,5,28,0,9,1.7,"wood"),rod(8,side*6,3,27,0,7,1.6,"tea"));
  for(const x of [-14,2,12])bekaBoat.push(box(x,0,5,1,6,1,"tan"));
  bekaBoat.push(rod(-18,-5,7,13,4,7,1,"wood"));
  // 船尾の箱に海苔を積んだ運搬舟と、日除けを渡した渡し舟。
  const carrier=[oval(0,0,2,31,9,2,"wood"),box(-13,0,6,10,6,4,"tea"),
    box(-13,0,11,9,5,1,"sea"),box(8,0,5,1,8,1,"iv")];
  const ferry=[oval(-1,0,3,29,8,3,"deep"),box(-1,0,6,19,6,1,"tan"),
    box(-5,0,17,13,10,1,"iv"),box(-5,0,19,13,6,1,"slate")];
  for(const s of [-1,1]){
    carrier.push(rod(-25,s*6,6,10,s*9,5,2,"tan"),rod(10,s*9,5,31,0,11,2,"wood"));
    ferry.push(rod(-25,s*5,8,13,s*8,7,1,"tea"),rod(13,s*8,7,30,0,10,2,"wood"),
      rod(-16,s*7,5,-16,s*7,17,1,"wood"),rod(6,s*7,5,6,s*7,17,1,"wood"));
  }
  const tackle=[box(-9,0,13,13,16,13,"tea"),box(12,1,6,8,12,6,"wood"),
    box(12,1,14,10,14,2,"steel"),box(-9,16,10,8,1,10,"deep"),box(-9,-16,17,8,1,4,"sky"),
    box(-9,18,22,14,5,1,"sea"),box(-9,22,19,14,1,2,"iv")];
  for(let k=0;k<10;k++)tackle.push(box(-9,0,26+k,16-k*1.5,18,1,"ink"));
  const smokehouse=[box(0,-2,8,22,14,8,"ash"),box(0,-2,18,24,16,2,"tea"),
    box(-12,-6,25,4,4,15,"wood"),box(-12,-6,40,5,5,1,"deep"),box(5,13,7,6,2,7,"deep"),
    box(0,-17,10,16,1,3,"deep"),box(0,-19,14,18,3,1,"tan")];
  const bath=[box(0,0,12,30,21,12,"iv"),box(-17,-8,26,9,10,8,"wood"),
    box(29,-13,23,4,4,23,"tea"),box(29,-13,47,5,5,2,"deep"),box(0,21,9,10,2,9,"sea"),
    box(0,24,18,14,5,2,"deep"),box(0,-22,15,25,1,6,"slate")];
  for(let k=0;k<12;k++)bath.push(box(0,0,25+k,32,23-k*1.8,1,k%3?"steel":"slate"));
  for(const x of [-22,-13,-4,5,14,23])bath.push(box(x,-23,15,1,1,6,"tea"));
  const rowShop=[box(0,0,16,23,15,16,"iv"),box(0,0,34,25,17,2,"deep"),
    box(0,15,9,21,1,9,"wood"),box(0,18,18,26,5,1,"sea"),
    box(0,16,26,19,1,5,"sky"),box(0,-16,19,17,1,9,"wood")];
  for(const x of [-14,-7,0,7,14])rowShop.push(box(x,17,24,1,1,7,"tea"),box(x,-17,20,2,1,6,"slate"));
  const netRack=[rod(-19,-2,0,-19,-2,28,1.7,"wood"),rod(19,-2,0,19,-2,28,1.7,"wood"),
    rod(-19,-2,27,19,-2,27,1,"wood"),...[-13,-5,3,11].map(x=>rod(x,-1,8,x,-1,25,.7,"sea"))];
  const quayWall=[box(0,0,5,37,4,5,"ash"),box(0,0,11,38,5,1,"iv"),
    ...[-30,-12,10,29].map(x=>box(x,0,12,2,4,2,"wood"))];
  const streetLamp=[rod(0,0,0,0,0,28,1.8,"steel"),rod(0,0,27,8,0,27,1,"steel"),
    oval(8,0,25,5,4,3,"gold"),box(0,0,2,4,4,2,"ash")];
  const willow=[rod(0,0,0,1,0,30,2.8,"wood"),rod(1,0,24,-18,3,40,1.5,"wood"),
    rod(1,0,25,19,-2,39,1.5,"wood"),oval(-16,3,40,13,10,11,"moss"),
    oval(18,-2,39,13,10,11,"lime"),oval(0,0,47,16,12,8,"moss")];

  function makeTerrain(){
    const colors={street:"#a79d8c",joint:"#867e70",alley:"#beb4a1",yard:"#bba986",
      shell:"#d9cbb0",garden:"#8ca579",bank:"#a8a59a",quay:"#909592",
      river:"#3f7783",inlet:"#558f95",pavers:"#c4b391",moss:"#657e50",foam:"#87b3ad",shadow:"#7b8277"};
    const wet=new Set(["river","foam","inlet"]),walkableMaterials=new Set(["street","joint","alley","yard","shell","garden","bank","quay","pavers","moss"]);
    const {noise}=createFieldTerrainGrid();

    function sample(u,v){
      const coarse=noise(u/154,v/112),fine=noise(u/18,v/20);
      const riverEdge=-368-30*Math.cos((u-200)/165)-16*Math.sin(u/93);
      if(v<riverEdge)return {z:-14,material:v>riverEdge-11?"foam":v<riverEdge-46+fine*12?"river":"inlet"};
      let z=0,material=coarse>.53?"yard":"garden";
      const center=9*Math.sin(u/158)-8*Math.sin(u/417);
      const a=Math.abs(v-center);
      if(a<31){
        const offset=(Math.floor(u/26)&1)*9;
        material=((v+offset)%25+25)%25<2?"joint":"street";
      }else if(a<43)material="shell";
      if(v< -170){
        material=fine>.61?"yard":"shell";
        if(v<riverEdge+52)material="bank";
        if(v<riverEdge+12)material="quay";
      }
      if(v>148){
        material=fine>.64?"shell":"yard";
        if(v>374){material=coarse>.52?"moss":"garden";z=3.5*Math.floor(Math.max(0,v-403)/62);}
        // 川側の通りから各戸の玄関まで続く路地。長屋の西では裏通りが折れる。
        if(v>=435){
          const bend= u<300?592:u<440?558:604;
          const sideLane=Math.abs(v-bend)<12 || Math.abs(u-301)<11&&v>=558&&v<=592 ||
            Math.abs(u-447)<12&&v<=618 || Math.abs(u-163)<10&&v<=592;
          const front=[[230,500],[516,505],[600,508],[720,501],[820,505]];
          const back=[[104,609],[275,658],[371,590],[540,644],[683,659],[804,646]];
          if(sideLane||front.some(([x,end])=>Math.abs(u-x)<9&&v<=end)||
            back.some(([x,end])=>Math.abs(u-x)<9&&v>=bend&&v<=end))material="alley";
          if(Math.abs(v-747)<9&&u>=447&&u<=835||Math.abs(u-447)<12&&v<=750||
            Math.abs(u-785)<10&&v>=736&&v<=763)material="alley";
        }
        if(Math.abs(v-435)<18){material="alley";z=0;}
      }
      if(a>=43&&a<143)material=coarse>.57?"pavers":fine>.68?"yard":"shell";
      if(Math.abs(v+177)<16||Math.abs(v-193)<16)material="street";
      if(Math.abs(u-362)<18&&v> -343&&v<451||Math.abs(u-980)<17&&v> -357&&v<447)material="alley";
      if(Math.abs(u-661)<11&&v>170&&v<440)material="alley";
      if(v>200&&v<358&&u>405&&u<551)material="garden";
      return {z,material};
    }
    return {base:"land",color:colors.yard,floorColor:colors.yard,colors,walkableMaterials,sample,features:[],
      isWater:(u,v)=>wet.has(sample(u,v).material),
      build(renderer,camera){return bakeRegionalSurface(renderer,camera,this,393,17,[.72,.84,.93,1,1.08,1.17,1.27],wet,"river");}};
  }
  const terrain=makeTerrain(),fort=udagawaHouse();
  registerRegionalField(withJapanFortEntrance({country:"chiba",id:3,key:"urayasu",place:"浦安市",
    name:"堀江フラワー通りと境川の旧市街",site:"浦安市堀江・旧宇田川家住宅、旧大塚家住宅と境川沿い",
    landmark:"二階建ての旧商家、茅葺き漁家、川へ抜ける細道と境川の護岸",
    description:"格子戸の旧宇田川家住宅から路地を抜けると、境川に細いべか舟が並びます。フラワー通りには、厚い茅葺き屋根が目を引く旧大塚家住宅も残っています。",
    sources:[
      ["浦安市｜旧宇田川家住宅、道路に面する店舗と奥の住宅","https://www.city.urayasu.lg.jp/shisetsu/bunka/bunka/1005590.html"],
      ["浦安市｜旧大塚家住宅と旧宇田川家住宅の屋根と用途","https://www.city.urayasu.lg.jp/shisei/profile/oideyo/motomachi/1001490.html"],
      ["浦安市｜境川沿いの旧市街と護岸","https://www.city.urayasu.lg.jp/_res/projects/default_project/_page_/001/030/290/sakaigawashukeiseibi.2.pdf#page=4"],
      ["浦安市｜漁師町の記憶とべか舟","https://www.city.urayasu.lg.jp/1018626/1020611/1047343.html"],
      ["OpenStreetMap｜堀江三丁目と境川","https://www.openstreetmap.org/#map=18/35.6615/139.8923"]
    ],terrain,fort,fortScale,
    build(art,{renderer,model,stamp,sceneryFrame}){
      const ground=terrain.build(renderer,art.camera),scene=createFieldScenery(ground,sceneryFrame,terrain.color,art.camera.pitch);
      model("udagawa-house",fort);model("otsuka-house",otsukaHouse);model("old-clinic",oldClinic);
      model("seaweed-shop",seaweedShop);model("boat-house",roofedBoatHouse);model("長屋",tenement);model("白壁蔵",warehouse);model("魚店",fishCounter);
      model("銭湯",bath);model("商店",rowShop);model("運搬舟",carrier);model("渡し舟",ferry);model("釣具店",tackle);model("加工場",smokehouse);model("beka-boat",bekaBoat);model("net-rack",netRack);model("quay-wall",quayWall);
      model("street-lamp",streetLamp);model("willow",willow);
      const put=(n,u,v,s=1,a=heading,stretch=1)=>scene.place(n,u,v,s,a,undefined,stretch);
      const north=heading+90,south=heading-90;
      put("otsuka-house",465,-268,1.42,north);
      put("old-clinic",775,-268,1.4,north);
      put("seaweed-shop",221,-267,1.28,north);
      put("白壁蔵",300,-269,1.19,north);
      put("釣具店",585,-263,1.3,north);
      put("魚店",691,-270,1.21,north);
      put("boat-house",894,-263,1.37,north);
      put("加工場",1100,-258,1.19,north);
      put("長屋",115,316,1.42,south);
      put("白壁蔵",245,319,1.41,south);
      put("魚店",585,311,1.3,south);
      put("加工場",760,314,1.44,south);
      put("boat-house",875,316,1.28,south);
      put("釣具店",1077,318,1.3,south);
      put("白壁蔵",1194,308,1.5,south);
      put("otsuka-house",230,533,1.42,north);
      put("old-clinic",516,539,1.33,north);
      put("白壁蔵",600,540,1.22,north);
      put("長屋",371,615,1.47,north);
      put("銭湯",540,692,1.54,north);
      put("商店",683,684,1.33,north);
      put("加工場",804,678,1.42,north);
      put("釣具店",275,685,1.43,north);
      put("商店",435,319,1.48,south);
      put("商店",85,-275,1.43,north);
      put("白壁蔵",785,800,1.51,north);
      put("魚店",720,516,1.12,north);
      put("seaweed-shop",104,642,1.29,north);
      put("長屋",820,529,1.32,north);
      for(const [u,v] of [[141,-303],[260,-348],[1196,-271],[150,375],[1116,378]])put("net-rack",u,v,1,north);
      for(const [u,v] of [[155,-386],[231,-381],[307,-364],[571,-315],[647,-319],[723,-322],[799,-335],[875,-352],[1084,-350],[1160,-352]])put("quay-wall",u,v,.98,north);
      for(const [u,v,a] of [[577,-406,13],[695,-427,-12],[855,-450,6],[1061,-449,-5],[1217,-503,18]])put(u===695?"渡し舟":u===1061?"運搬舟":"beka-boat",u,v,u===855?1.1:1.38,north+a);
      for(const u of [42,187,310,531,695,935,1155])put("street-lamp",u,269,.96);
      for(const [u,v] of [[50,496],[114,545],[298,523],[401,378],[490,347],[630,620],[693,485],[934,520],[1049,508],[1151,460],[146,-273],[1270,261]])
        put("willow",u,v,1.21,u);
      model("植込",[oval(-6,1,6,11,9,7,"moss"),oval(5,-2,9,9,10,9,"lime"),oval(12,3,4,6,7,4,"moss")]);
      for(const [u,v] of [[203,371],[66,531],[341,506],[669,564],[730,556],[930,660],[289,361],[443,387],[492,371],[531,287],[100,479],[407,496],[709,367],[815,366],[1040,377],[1128,257],[1205,236],[1186,-127],[1053,-289],[406,-309],[119,-355]])put("植込",u,v,1.24,u);
      return {...scene,terrain:ground,name:this.name,description:this.description,hasMotion:true,
        paintMotion(ctx,view,time){
          if(time==null)return;
          const mask=ground.waterMask(ctx,view),dot=fieldSeaPixel(view,mask),w=view.width;
          ctx.save();ctx.fillStyle="#c5e2d9";
          for(let y=0;y<view.height;y++)for(let x=0;x<w;x++){
            if(!mask[y*w+x])continue;
            const phase=((x*.82+y*.17-time*18+4*Math.sin(y*.055))%83+83)%83;
            if(phase<1.8&&Math.sin(x*.37+y*.23)>.42){ctx.globalAlpha=.24;dot(ctx,x,y);}
          }
          ctx.restore();
        },
        drawEnemyFort(ctx,x,y,scale){stamp(ctx,"udagawa-house",x,y,scale*fortScale);}};
    }},34*fortScale));
})();
