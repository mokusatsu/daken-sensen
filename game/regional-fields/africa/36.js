"use strict";

(()=>{
  const {taper,box,oval,rod}=fieldShapes;
  // 国際会議場の低い円形劇場と円筒形の塔は同じ基壇に立つ。
  const kicc=[
    box(0,0,3,34,24,3,"ash",4),box(2,-3,8,30,16,4,"tea"),box(0,18,8,21,5,4,"iv"),
    box(0,23,8,7,2,4,"deep"),box(0,24,13,14,6,1,"clay"),box(0,27,2,13,5,2,"tan"),
    taper(-14,-7,10,43,13,13,1,"deep"),taper(-14,-7,51,4,13,18,1,"tea"),
    taper(-14,-7,55,2,18,18,1,"slate"),taper(-14,-7,57,2,18,17,1,"clay"),
    taper(-14,-7,59,1,14,14,1,"ash"),box(-14,-7,60,1,5,1,"iv"),
    taper(17,5,8,8,13,17,1,"clay"),taper(17,5,16,10,18,8,1,"tea"),taper(17,5,26,2,8,7,1,"gold")
  ];
  for(let z=14;z<=49;z+=5)kicc.push(taper(-14,-7,z,2.6,14,14,1,"clay"));
  for(let i=0;i<14;i++){
    const a=i*Math.PI/7,c=Math.cos(a),s=Math.sin(a);
    kicc.push(rod(17+18*c,5+18*s,16,17+8*c,5+8*s,26,1,"tan"));
  }
  kicc.push(box(0,-14,32,3,5,22,"tea"),box(0,-14,55,4,6,2,"tan"));
  const acacia=[rod(0,0,0,-2,1,24,3,"wood"),rod(-2,1,19,-22,7,37,2.7,"wood"),
    rod(-1,0,15,26,-1,31,3,"tea"),rod(-2,2,18,-3,-13,40,2,"wood"),rod(12,0,24,14,13,34,2,"tea"),
    oval(23,0,34,25,16,6,"moss"),oval(10,13,35,28,13,6,"moss"),oval(-25,6,38,26,18,6,"moss"),
    oval(-9,-12,41,31,20,6,"lime"),oval(10,-4,40,26,17,5,"moss"),oval(-21,10,42,16,11,4,"lime")];
  const giraffe=[oval(-2,0,26,13,6,7,"gold"),rod(7,0,26,14,0,52,4,"gold"),
    rod(4,0,29,11,0,53,1.6,"tea"),oval(17,0,54,7,4,4,"sun"),oval(22,0,53,4,3,3,"tan"),
    rod(-13,0,27,-17,0,14,1,"tea"),oval(-17,0,14,2,2,3,"deep")];
  for(const side of [-1,1]){
    giraffe.push(rod(-10,side*4,25,-9+side*3,side*4,1,1.6,"tan"),rod(7,side*4,24,9-side*3,side*4,1,1.6,"gold"),
      rod(14,side*2,56,13,side*3,61,1.2,"wood"),oval(19,side*4,55,1,1,1,"ink"),
      oval(-7,side*5,26,3,2,3,"tea"),oval(1,side*5,29,3,2,3,"wood"),
      oval(9,side*3,36,2,2,3,"tea"),oval(12,side*3,45,2,2,3,"tea"));
  }
  // 肩から首を伸ばし、枝先へ鼻を寄せる個体。
  const browsing=[oval(-2,0,26,13,6,7,"gold"),rod(6,0,27,25,2,43,4,"gold"),
    rod(4,0,30,23,2,46,1.6,"tea"),oval(28,2,44,7,4,4,"sun"),oval(34,2,41,4,3,3,"tan"),
    rod(-13,0,27,-20,2,16,1,"tea"),oval(-20,2,15,2,2,3,"deep")];
  for(const side of [-1,1]){
    browsing.push(rod(-10,side*4,25,-12+side*2,side*4,1,1.6,"tan"),rod(7,side*4,24,10+side*5,side*4,1,1.6,"gold"),
      rod(25,2+side*2,46,23,2+side*3,51,1.2,"wood"),oval(30,2+side*4,45,1,1,1,"ink"),
      oval(-8,side*5,28,3,2,3,"wood"),oval(0,side*5,24,3,2,3,"tea"),
      oval(13,1+side*3,33,3,2,2,"tea"),oval(21,2+side*3,39,2,2,2,"tea"));
  }
  // 子は胴の向きを保ち、首を横に傾けて親を見上げる。
  const calf=[oval(-1,0,23,11,6,6,"gold"),rod(6,0,24,10,-7,46,3.6,"gold"),
    rod(3,0,25,7,-7,46,1.3,"tea"),oval(11,-9,48,4,5,4,"sun"),oval(13,-14,49,3,4,3,"tan"),
    rod(-11,0,23,-13,2,12,1,"tea"),oval(-13,2,11,2,2,2,"deep")];
  for(const side of [-1,1]){
    calf.push(rod(-8,side*4,22,-8+side*2,side*4,1,1.5,"tan"),rod(6,side*4,22,7-side*3,side*4,1,1.5,"gold"),
      rod(10+side*2,-8,50,10+side*3,-7,54,1,"tea"),oval(11+side*4,-10,49,1,1,1,"ink"),
      oval(-5,side*5,24,2,2,2,"tea"),oval(3,side*5,26,2,2,2,"wood"),oval(8,-4+side*3,36,2,2,3,"tea"));
  }
  const rhino=[oval(-4,0,12,16,9,10,"slate"),oval(9,0,14,10,9,9,"steel"),
    oval(18,0,9,9,7,6,"slate"),rod(23,0,12,27,0,21,2,"iv"),oval(18,0,16,2,2,3,"ash"),
    box(-14,0,5,4,7,5,"deep"),box(9,0,5,4,7,5,"slate")];
  const grass=[oval(0,0,3,11,7,3,"lime"),rod(-3,0,2,-10,1,13,1.4,"gold"),rod(2,4,2,6,5,10,1.6,"tan"),rod(3,-2,2,4,-1,16,1,"gold")];
  const cruiser=[box(0,0,8,23,10,4,"sun"),box(4,0,16,15,10,5,"deep"),box(4,0,22,16,11,1,"tan"),
    box(6,0,27,12,10,1,"iv"),box(-18,0,13,6,10,2,"lime"),oval(23,0,12,3,6,6,"ink")];
  for(const y of [-10,10])cruiser.push(oval(-14,y,5,5,2,5,"ink"),oval(15,y,5,5,2,5,"ink"),
    box(3,y,16,1,1,5,"iv"),rod(13,y,21,13,y,27,1,"wood"));
  const slab=[box(0,0,20,25,13,20,"steel"),box(0,0,42,26,14,2,"iv"),box(12,0,46,10,9,2,"slate")];
  for(let z=8;z<40;z+=9)slab.push(box(0,13,z,23,1,2,"deep"),box(-25,0,z,1,11,2,"slate"));
  const glass=[box(0,0,28,18,16,28,"sky",4),box(-16,-2,30,4,12,30,"steel"),box(0,0,56,19,17,1,"ice",3),
    box(2,0,58,9,9,2,"slate"),box(14,0,14,13,16,14,"slate")];
  for(const x of [-10,0,10])glass.push(box(x,16,28,1,1,27,"ice"));
  const plaza=[box(0,0,9,31,17,9,"ash"),box(0,0,18,34,19,1,"steel"),box(0,18,8,27,1,6,"deep"),
    box(-10,0,28,18,14,10,"iv"),box(-10,0,39,20,16,2,"clay"),box(-10,14,30,16,2,3,"slate")];
  const terraces=[box(0,0,26,22,13,26,"clay"),box(-8,0,54,14,13,4,"tea"),box(13,0,24,12,15,24,"iv")];
  for(let z=10;z<52;z+=10)terraces.push(box(-6,14,z,15,1,3,"deep"),box(-6,15,z-3,16,3,1,"tan"));
  const dome=[taper(-6,0,0,19,16,21,1,"steel"),oval(-6,0,19,22,22,7,"ice"),box(17,0,16,8,12,16,"iv"),box(18,0,33,10,14,1,"sky")];
  const jacaranda=[rod(0,0,0,2,1,26,2,"wood"),oval(-7,1,26,13,12,10,"lil"),oval(9,2,24,11,10,9,"plum"),oval(1,1,35,13,11,8,"lil")];
  const {noise}=createFieldTerrainGrid();
  const colors={savanna:"#b3a655",green:"#84954a",hay:"#ccb16a",trail:"#bc8152",rut:"#9b6449",meadow:"#a5974d",
    bush:"#587b43",boulevard:"#676471",curb:"#bcb19e",plots:"#a49989",drain:"#7e633f",yellow:"#e5bc63"};
  const road=u=>150+88*Math.cos((u-90)/129)+Math.sin(u/77)*34;
  function sample(u,v){
    if(v< -172){
      const block=Math.abs(((u+1610)%323)-161),strip=Math.abs(v+209);
      let material="plots";
      if(block<23||strip<22||Math.abs(v+405)<21)material="boulevard";
      else if(block<32||strip<31||Math.abs(v+405)<28)material="curb";
      if(strip<2&&u%39<20)material="yellow";
      return {z:0,material};
    }
    const g=noise(u/135,v/69),fine=noise(u/14,v/11),step=g+fine*.28;
    const fold=v-384+68*Math.cos(u/86)+56*g;
    const z=fold>0?Math.min(6,Math.floor(fold/54))*7:0;
    let material=step>.86?"green":step<.43?"hay":"savanna";
    if(v< -110)material=step>.59?"green":"bush";
    if(v< -45&&v> -76&&u>86)material="meadow";
    const d=Math.abs(v-road(u)+fine*4);
    if(d<26)material=d>9&&d<15?"rut":"trail";
    if(v>0&&Math.abs(u-100-v*.45-45*Math.sin(v/114))<19)material="trail";
    if(Math.hypot(u,v)<108||Math.abs(u)<28&&v<0)material="curb";
    if(fold>82&&step>.66)material="bush";
    return {z,material};
  }
  const terrain={base:"land",color:colors.savanna,floorColor:colors.savanna,colors,walkableMaterials:new Set(Object.keys(colors)),sample,features:[],
    build(renderer,camera){return bakeRegionalSurface(renderer,camera,this,396,18,[.76,.87,.95,1,1.06,1.15,1.24]);}};
  registerRegionalField(withJapanFortEntrance({
    country:"africa",id:36,key:"kenya",place:"ケニア",name:"ナイロビの円塔と草原のキリン",
    site:"ナイロビ国立公園のサバンナと中心街のケニヤッタ国際会議場を一つの景色に凝縮",
    landmark:"レンガ色の円塔と円形劇場、アカシアの樹冠を越えて顔を出すキリン",
    description:"キリンの首の向こうに見えるのはナイロビのビル群。国立公園と都心はおよそ10キロしか離れていない。街を見渡せる丸い塔はケニヤッタ国際会議場だ。",
    sources:[
      ["ケニア野生生物公社｜ナイロビ国立公園と都心の距離、野生動物","https://kws.go.ke/park/nairobi-national-park/"],
      ["KICC公式｜ケニヤッタ国際会議場の歴史と建築","https://kicc.co.ke/about-us/"],
      ["KICC広報誌｜塔の外壁と円形の屋上","https://kicc.co.ke/wp-content/uploads/2024/08/Mikutano-July-2024-1.pdf#page=2"]
    ],terrain,fort:kicc,fortScale:1.46,
    build(art,{renderer,model,stamp,sceneryFrame}){
      const ground=terrain.build(renderer,art.camera),view=createFieldScenery(ground,sceneryFrame,colors.green,art.camera.pitch);
      model("conference",kicc);
      const occupied=[];
      const put=(id,parts,sites)=>{
        model(id,parts);
        for(const [u,v,size,turn] of sites){view.place(id,u,v,size,art.camera.heading+turn);occupied.push([u,v]);}
      };
      put("オフィス街",slab,[[107,-312,1.44,90],[309,-322,1.32,90],[615,-311,1.37,90],[956,-324,1.46,90],[747,-488,1.42,90],[1068,-504,1.33,90]]);
      put("ガラスの高層棟",glass,[[398,-327,1.63,90],[703,-315,1.68,90],[1043,-306,1.49,90],[561,-527,1.52,90]]);
      put("商業施設",plaza,[[20,-314,1.28,90],[870,-328,1.26,90],[1203,-323,1.3,90]]);
      put("赤い集合住宅",terraces,[[225,-315,1.39,90],[647,-499,1.44,90],[232,-475,1.36,90],[387,-492,1.52,90],[896,-509,1.48,90]]);
      put("ホール",dome,[[536,-314,1.31,90],[981,-506,1.3,90]]);
      put("街路のジャカランダ",jacaranda,[[119,-255,1.13,0],[221,-260,1.22,22],[430,-254,1.28,17],[668,-254,1.17,73],[876,-254,1.3,25],[1067,-265,1.18,57],[1226,-255,1.3,94]]);
      put("傘形のアカシア",acacia,[[-80,368,1.46,95],[5,337,1.26,33],[478,610,1.48,-5],[690,562,1.48,17],[907,394,1.42,16],[1156,261,1.39,58],[1211,9,1.56,14],[1187,-104,1.39,-13]]);
      put("キリン",giraffe,[[46,438,1.54,95],[183,384,1.66,214],[593,416,1.58,-92]]);
      put("親を見上げる子キリン",calf,[[152,459,1.29,79]]);
      put("枝に首を伸ばすキリン",browsing,[[833,425,1.69,40]]);
      put("サイ",rhino,[[390,363,1.55,110],[468,389,1.22,71],[1029,342,1.54,-98]]);
      put("観察車",cruiser,[[269,379,1.52,-7]]);
      const tufts=[];
      for(let x=-100;x<1240;x+=39){
        const y=310+334*noise(x/23,6);
        for(const v of [y,338+351*noise(x/41,2)])if(!occupied.concat(tufts).some(([a,b])=>Math.hypot(a-x,b-v)<49)&&Math.abs(x-100-v*.45-45*Math.sin(v/114))>28&&sample(x,v).material!=="trail")tufts.push([x,v,1.04+noise(x/72,v/66)*.33,x%127]);
      }
      put("草の穂",grass,tufts);
      return {...view,name:this.name,description:this.description,terrain:ground,hasMotion:false,
        drawEnemyFort(ctx,x,y,k){stamp(ctx,"conference",x,y,k*1.46);}};
    }
  },51));
})();
