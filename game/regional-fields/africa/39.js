"use strict";

(()=>{
  const {box,rod,oval,taper}=fieldShapes;
  const {noise}=createFieldTerrainGrid();
  // 等高線に沿う茶畝と、谷を横切る赤土の集荷道。
  const colors={furrow:"#416634",sprout:"#93bd3f",tea:"#709c32",leaf:"#8fa944",grove:"#396343",
    shadow:"#294833",moss:"#547d37",row:"#657b39",meadow:"#97ae60",pasture:"#b5b75b",road:"#b55e38",dust:"#d18150",grit:"#bf6d42",yard:"#c99363"};
  // 収穫路の終端を直線にして、車輪の通る軌跡と計量所の軒を平行にする。
  const loading=fieldStreet(504,-262,0),picking=fieldStreet(180,-206,24);
  function track(u){
    if(u>=504)return -262;
    const f=Math.max(0,(u-125)/379);
    return -25-237*f*f*(3-2*f);
  }
  function sample(u,v){
    const vein=noise(u/23,v/15),broad=noise(u/135,v/135);
    const front=v>track(u),edge=Math.max(0,Math.abs(v)-211);
    const orchard=Math.max(0,Math.abs(v)-360-74*Math.sin(u/96)-68*broad);
    const forest=-v-340+66*Math.cos(u/102)+42*(vein-.5);
    const outer=Math.max(forest,-u-103,u-1100);
    const station=loading.along(u,v),across=loading.across(u,v);
    if(station>=0&&station<395&&across>=-135&&across<48){
      if(Math.abs(across)<32)return {z:0,material:Math.abs(Math.abs(across)-12)<5?"grit":"road"};
      if(across< -32&&station>120&&station<363)return {z:0,material:across<-115?"row":"yard"};
      if(Math.abs(across)<40)return {z:0,material:"dust"};
    }
    const along=picking.along(u,v),off=picking.across(u,v);
    if(along> -60&&along<106&&off> -102&&off< -9)return {z:0,material:off< -93?"row":"yard"};
    if(along> -48&&along<171&&Math.abs(off)<12)return {z:0,material:"dust"};
    if(outer>0&&edge>0||u>1130||u< -119){
      return {z:7*Math.floor(Math.max(0,outer)*.023)+7*Math.floor(Math.max(0,v-211)*.018),material:vein<.4?"shadow":"grove"};
    }
    const lane=Math.abs(v-track(u));
    const divide=u+.42*v+33*Math.sin(v/91);
    const fold=front?(divide<534?u*.74-v*.62+23*Math.sin(v/66):divide<920?v+.32*u+45*Math.sin(u/104):u+.23*v-28*Math.sin(v/82)):v+81*Math.sin(u/124)+34*Math.sin(u/64);
    const stripe=((fold+4*vein)%33+33)%33;
    const height=Math.min(84,Math.floor((edge*.13+orchard*.11)*(.74+.29*Math.sin(u/126)+.22*broad)/7)*7);
    if(lane<31&&u<765||u<165&&u> -71&&Math.abs(v)<95){
      return {z:0,material:lane<18?vein>.45?"dust":"grit":lane<29?"road":"yard"};
    }

    if(Math.abs(v)<112+49*Math.sin(u/136)+32*broad){
      const grass=noise(u/88,v/47)+vein*.36;
      return {z:0,material:lane<51?"yard":grass>.82?"leaf":grass<.47?"meadow":"pasture"};
    }
    if(v>156&&(Math.abs(divide-534)<14||Math.abs(divide-920)<12))return {z:height,material:"road"};
    if(u>224&&u<318&&v>295&&v<384)return {z:21,material:"yard"};
    if(v>315&&u<94)return {z:height,material:broad>.42?"grove":"moss"};
    if(v>81&&v<=212&&Math.abs(v-173-41*Math.cos(u/143))<10)return {z:0,material:"yard"};
    const gap=stripe<7||stripe>30;
    const lift=gap?0:Math.min(10.5,Math.floor(edge/22)*3.5);
    const material=gap?(edge>50?"furrow":"row"):stripe<14?(vein<.49?"tea":"moss"):broad+vein*.32>.78?"sprout":"leaf";
    return {z:height+lift,material};
  }
  const terrain={colors,sample,base:"land",color:colors.tea,floorColor:colors.tea,features:[],
    walkableMaterials:new Set(["row","meadow","pasture","sprout","tea","leaf","moss","road","dust","grit","yard"]),
    build(renderer,camera){return bakeRegionalSurface(renderer,camera,this,398,18,[.76,.87,.95,1,1.06,1.15,1.24]);}};
  // 工場の搬送ベルトから乾燥ドラム、集塵機へと続くラインを露出させた模型。
  const works=[box(0,-3,2,39,25,2,"slate"),box(0,23,3,12,6,2,"tan"),
    rod(-21,-12,21,18,-12,21,13,"steel"),rod(-20,-12,21,-18,-12,21,14,"sea"),
    rod(13,-12,21,16,-12,21,14,"sea"),rod(-22,-12,21,-22,-12,21,9,"deep"),
    rod(-25,-12,21,-24,-12,21,5,"gold"),box(1,16,9,10,6,7,"deep"),
    rod(-29,20,10,-5,6,34,6,"wood"),rod(-29,20,15,-5,6,39,4,"lime"),
    box(-29,21,10,10,7,7,"tea"),box(-29,21,17,11,8,1,"tan"),
    taper(25,9,17,17,4,12,1,"steel"),taper(25,9,34,17,12,12,1,"iv"),
    taper(25,9,50,6,13,4,1,"sea"),rod(25,9,53,25,-12,53,3,"slate"),rod(25,-12,53,25,-12,22,3,"slate"),
    rod(0,-10,31,0,-10,43,4,"steel"),rod(0,-10,43,19,7,43,4,"steel")];
  for(const x of [-15,10])works.push(box(x,-12,8,3,11,6,"clay"));
  for(const x of [15,35])works.push(rod(x,8,3,x,8,35,2,"sea"),rod(x,16,3,x,8,35,1.7,"steel"));
  for(let i=0;i<=5;i++)works.push(rod(-34+i*4,17-i*2,13+i*4,-25+i*4,24-i*2,13+i*4,1.6,"tan"));
  const teaTruck=[box(0,0,6,26,10,3,"ink"),box(18,0,14,9,10,8,"red"),box(19,0,18,9,11,4,"deep"),
    box(18,0,23,10,12,1,"iv"),box(-9,0,11,17,11,5,"wood"),box(-9,0,16,17,12,1,"tan")];
  for(const y of [-10,10])teaTruck.push(oval(17,y,5,5,2,5,"ink"),oval(-16,y,5,5,2,5,"ink"),
    box(-9,y,14,17,1,1,"tea"),box(-9,y,19,17,1,1,"wood"));
  for(const x of [-20,-10,1])teaTruck.push(oval(x,0,19,6,9,6,"lime"));
  const scaleHouse=[box(0,0,3,38,18,3,"ash"),box(-21,-7,13,14,10,10,"tan"),box(-21,4,14,7,1,6,"deep"),
    box(0,-1,28,39,20,2,"steel"),box(0,1,31,39,11,1,"ice"),box(17,3,7,11,9,1,"slate"),
    rod(16,4,25,16,4,17,1,"ink"),oval(16,3,15,8,7,5,"gold")];
  for(const x of [-34,2,34])scaleHouse.push(rod(x,14,3,x,14,28,1.5,"wood"));
  const basket=[taper(-6,0,0,13,5,9,1,"tea"),oval(-6,0,13,9,8,4,"lime"),taper(6,7,0,10,5,7,1,"tan"),oval(6,7,10,6,6,3,"moss")];
  const shade=[rod(0,0,0,-2,0,43,3.4,"tea"),rod(-1,1,22,14,6,47,2.6,"wood"),rod(0,0,31,-16,-4,51,2.8,"wood"),
    oval(-13,-5,48,17,14,18,"moss"),oval(12,5,45,14,14,16,"moss"),oval(1,1,61,14,14,15,"lime")];
  const forest=[oval(-15,-1,26,21,17,20,"moss"),oval(14,6,21,19,17,17,"lime"),oval(-2,-4,37,16,18,16,"moss"),
    rod(-12,0,0,-10,0,31,3,"wood"),rod(15,6,0,14,4,23,2,"tea")];
  const shelter=[rod(-20,6,0,-20,6,19,1.7,"tea"),rod(20,6,0,20,6,19,1.7,"tea"),
    box(0,-6,8,20,7,8,"wood"),box(0,0,20,25,14,2,"clay"),box(0,-3,23,25,9,2,"tea"),box(0,5,6,20,4,1,"tan")];
  const marker=[rod(0,0,0,0,0,23,1.6,"wood"),box(0,0,19,10,2,5,"iv"),box(0,2,19,7,1,2,"moss")];
  registerRegionalField(withJapanFortEntrance({
    country:"africa",id:39,key:"rwanda",place:"ルワンダ",name:"ギサクラの茶畑とニュングウェの森",
    site:"ルワンダ西部、ニュングウェ国立公園に接するギサクラ茶園",
    landmark:"斜面を巡る茶畝、摘んだ茶葉の計量所と集荷車、ギサクラの製茶工場をイメージした搬送ベルトと乾燥ドラム",
    description:"摘み取ったばかりの茶葉はかごに集め、重さを量ってから工場へ運ぶ。深い緑のニュングウェの森と、日差しを受けた黄緑色の茶畑との境目がくっきりと見える。",
    sources:[
      ["Rwanda Mountain Tea｜ギサクラ茶園の立地と栽培","https://rwandamountaintea.com/gisakura-tea-garden/"],
      ["Visit Rwanda｜丘陵の茶畑と赤土の道","https://visitrwanda.com/interests/tea/"],
      ["Rwanda Mountain Tea｜摘採と工場での製茶工程","https://rwandamountaintea.com/rwanda-tea-gardens-wildlife-the-nyungwe-forest-tea-experience/"]
    ],terrain,fort:works,fortScale:1.52,
    build(art,{renderer,model,stamp,sceneryFrame}){
      const land=terrain.build(renderer,art.camera),scene=createFieldScenery(land,sceneryFrame,colors.shadow,art.camera.pitch);
      model("tea-works",works);
      function site(id,parts,points){
        model(id,parts);
        for(const [u,v,k,a] of points)scene.place(id,u,v,k,art.camera.heading+a);
      }
      site("計量所",scaleHouse,[loading.lot(247,-81,1.48)]);
      site("生葉集荷車",teaTruck,[loading.lot(81,0,1.36)]);
      site("収穫かご",basket,[loading.lot(151,-57,1.19),loading.lot(339,-74,1.21),[384,327,1.18,154],[899,380,1.35,35],[156,354,1.34,-13],picking.lot(78,-49,1.19)]);
      site("茶摘み小屋",shelter,[[270,342,1.45,91],picking.lot(0,-57,1.35)]);
      site("茶区の札",marker,[[459,340,1.28,93],[1042,332,1.23,125],[487,-309,1.24,90],[312,-251,1.18,114]]);
      site("日陰樹",shade,[[83,475,1.35,74],[514,542,1.41,93],[746,460,1.19,16],[1122,378,1.29,140],[92,-347,1.19,49],[336,-329,1.41,12],[946,-296,1.53,128],[1199,73,1.39,69]]);
      const thicket=[];
      for(let v=-680;v<790;v+=59)for(let u=-232;u<1382;u+=65){
        const x=u+9*Math.sin(v+u*9),y=v+8*Math.cos(u*3-v),size=noise(x/29,y/43);
        if(x>478&&x<906&&y> -425&&y< -184)continue;
        if(y> -225&&y<350&&x<1115&&x> -166||Math.hypot(x-1199,y-73)<61)continue;
        if(sample(x,y).material==="grove"&&size>.13)thicket.push([x,y,1.02+size*.59,size*237]);
      }
      site("ニュングウェの林縁",forest,thicket);
      return {...scene,terrain:land,name:this.name,description:this.description,hasMotion:false,drawEnemyFort(ctx,x,y,k){stamp(ctx,"tea-works",x,y,k*1.52);}};
    }
  },61));
})();
