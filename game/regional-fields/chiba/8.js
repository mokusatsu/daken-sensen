"use strict";

(() => {
  const {box,oval,rod}=fieldShapes;
  const heading=battleArt.camera.heading,fortScale=1.61;
  const {noise}=createFieldTerrainGrid();
  const colors={gravel:"#b9a995",stone:"#d0c1a8",slate:"#968c7d",path:"#c3ad8d",lawn:"#91ae74",
    trim:"#aec48a",grass:"#6f9364",shade:"#537b59",leaf:"#65875e",soil:"#876f59",
    hedge:"#486c4f",wall:"#8d8b76",court:"#c8b69a",brick:"#9d7762"};
  const upperPath=fieldStreet(114,-367,13);
  const lowerPath=fieldStreet(335,487,-12);
  function sample(u,v){
    const n=noise(u/87,v/91),fine=noise(u/17,v/19);
    const northGate=Math.abs(v-27*Math.sin((u-108)/202));
    let z=0,material=n>.52?"grass":"leaf";
    // 戸定邸が立つ台地。西側の斜面は段ごとに下がり、見晴らし園路を沿わせる。
    if(v< -280){
      const delta=Math.max(0,-v-280+24*Math.sin(u/141)+11*Math.sin(u/43)),zStep=Math.min(12,Math.floor(delta/43));
      z=3.5*zStep;
      material=delta%43<5&&fine>.34?"wall":n>.62?"hedge":"shade";
    }else if(v>290){
      const delta=Math.max(0,v-290+28*Math.sin((u+80)/170)+9*Math.sin(u/37)),step=Math.min(11,Math.floor(delta/47));
      z=-3.5*step;
      material=delta%47<5&&n>.39?"slate":n>.55?"shade":"leaf";
    }else material=n>.72?"trim":n<.24?"grass":"lawn";
    // 屋敷前の砂利道は茅葺門から玄関へ。端の曲線は芝生を残す。
    if(northGate<47&&u<1090)material=northGate<29?"gravel":"stone";
    const lawnEdge=Math.hypot((u-556)/1.35,(v+159)/.88);
    if(lawnEdge<177&&u>223){z=0;material=lawnEdge>166?"trim":fine>.86?"grass":"lawn";}
    if(northGate<45&&u<1090){z=0;material=northGate<29?"gravel":"stone";}
    const gateBranch=v-1.72*(u-75);
    if(u>103&&u<359&&Math.abs(gateBranch)<19){
      material="path";z=-3.5*Math.min(11,Math.max(0,Math.floor((v-290)/39)));
    }
    if(Math.abs(upperPath.across(u,v))<20&&upperPath.along(u,v)>-70&&upperPath.along(u,v)<882){
      material="path";z=3.5*Math.min(12,Math.max(0,Math.floor((-v-280)/37)));
    }
    const houseBranch=u-570-.08*(v+260);
    if(v< -241&&v> -371&&Math.abs(houseBranch)<19){
      const rise=Math.max(0,-v-280+24*Math.sin(u/141)+11*Math.sin(u/43));
      z=3.5*Math.min(12,Math.floor(rise/43));
      material=v< -351?"court":Math.abs(houseBranch)<13?"stone":"path";
    }
    if(Math.abs(lowerPath.across(u,v))<22&&lowerPath.along(u,v)>-70&&lowerPath.along(u,v)<898){
      material="path";z=-3.5*Math.min(11,Math.max(0,Math.floor((v-290)/39)));
    }
    if(u>830&&v< -100&&v> -280){material="court";z=0;}
    // 進軍帯の上面は連続。周囲の段丘のみ立ち上げる。
    if(u>=-20&&u<=1084&&Math.abs(v)<=250)z=0;
    return {z,material};
  }
  const terrain={base:"land",color:colors.lawn,floorColor:colors.gravel,colors,sample,features:[],
    walkableMaterials:new Set(["gravel","stone","slate","path","lawn","trim","grass","shade","leaf","soil","hedge","wall","court","brick"]),
    build(renderer,camera){return bakeRegionalSurface(renderer,camera,this,407,18,[.74,.85,.94,1,1.08,1.16,1.24]);}};
  // 表玄関。庭に面する横長の木造棟に、低い灰瓦の寄棟と奥へ折れる翼棟を重ねる。
  const residence=[
    box(-29,-35,9,74,33,9,"umber"),box(-29,0,9,73,2,8,"charcoal"),
    box(78,-57,8,29,32,8,"umber"),box(41,-55,6,16,10,6,"umber"),
    box(-68,-96,7,28,16,7,"umber"),
    box(-29,-35,19,81,40,1.5,"charcoal"),
    box(-29,-35,21,78,37,1.2,"slate"),box(-29,-35,23,68,32,1.2,"slate"),
    box(-29,-35,25,55,24,1.2,"slate"),box(-29,-35,27,41,15,1.2,"slate"),
    box(-29,-35,29,27,3,1,"charcoal"),
    box(78,-57,18,35,38,1.4,"charcoal"),
    box(78,-57,20,32,35,1.2,"slate"),box(78,-57,22,27,30,1.2,"slate"),
    box(78,-57,24,20,24,1.2,"slate"),box(78,-57,26,4,15,1,"charcoal"),
    box(-68,-96,16,32,20,1.2,"charcoal"),box(-68,-96,18,27,16,1.2,"slate"),
    box(-68,-96,20,17,10,1.2,"slate"),box(-68,-96,22,8,2,1,"charcoal"),
    box(41,-55,13,18,12,1.2,"charcoal"),box(41,-55,15,15,10,1,"slate"),
    box(-29,3,2,76,7,2,"wood"),box(-29,3,4,76,2,1,"umber"),
    box(5,6,8,9,1.5,7,"charcoal"),box(5,17,16,19,13,1.3,"charcoal"),
    box(5,17,18,17,11,1.2,"slate"),box(5,17,20,10,5,1,"slate"),
    box(-9,25,8,1.5,1.5,7,"wood"),box(19,25,8,1.5,1.5,7,"wood"),
    box(5,21,2,18,5,2,"wood")];
  for(const x of [-83,-65,-47,-29,-11,39])residence.push(
    box(x,2,9,5,1,5,"charcoal"),box(x+6,3,9,1,1,6,"wood"));
  for(const y of [-78,-56,-34])residence.push(
    box(108,y,8,1,5,5,"charcoal"),box(108,y+8,8,1,1,6,"wood"));
  const thatchedGate=[box(-24,-4,12,6,11,12,"wood"),box(24,-4,12,6,11,12,"wood"),
    box(-24,-15,12,6,4,12,"tea"),box(24,-15,12,6,4,12,"tea"),box(0,-12,26,35,15,2,"wood"),
    box(0,-12,30,32,11,3,"moss"),box(0,-12,34,25,7,2,"lime"),
    box(0,0,27,33,2,3,"tea")];
  // 歴史館は長い暗褐色の木壁と浅い灰瓦屋根。脇の小さな張り出しで邸宅と区別する。
  const gallery=[box(-5,-6,8,39,17,8,"umber"),box(-5,11,8,39,1.5,7,"charcoal"),
    box(29,-23,7,12,12,7,"wood"),box(29,-23,15,15,15,1,"charcoal"),
    box(29,-23,17,12,12,1,"slate"),box(29,-23,19,5,5,1,"slate"),
    box(-5,-6,17,44,22,1.4,"charcoal"),box(-5,-6,19,41,20,1,"slate"),
    box(-5,-6,21,33,15,1,"slate"),box(-5,-6,23,23,9,1,"slate"),
    box(-5,-6,25,13,2,1,"charcoal"),box(-5,13,2,41,5,2,"wood"),
    box(-22,12,8,10,1,5,"charcoal"),box(11,12,8,10,1,5,"charcoal")];
  for(const x of [-38,-27,-14,-1,12,25])gallery.push(box(x,12,8,1.5,1,7,"wood"));
  const verandah=[box(0,0,3,34,12,3,"wood"),box(0,-2,8,31,10,2,"umber"),
    box(0,-9,16,36,5,1,"charcoal"),box(0,-10,18,35,9,1,"slate"),
    box(0,-10,20,26,5,1,"slate"),box(0,11,11,33,1,4,"charcoal")];
  for(const x of [-27,-9,9,27])verandah.push(rod(x,10,5,x,10,20,1.7,"wood"));
  const pergola=[box(0,0,23,32,16,2,"tea"),box(0,0,26,35,17,2,"wood")];
  for(const x of [-28,28])for(const y of [-12,12])pergola.push(rod(x,y,0,x,y,24,2,"wood"));
  for(let x=-24;x<=24;x+=12)pergola.push(rod(x,-14,27,x,14,27,1.5,"wood"));
  const koyamaki=[rod(0,0,0,0,0,43,3,"wood"),oval(0,0,19,13,13,19,"deep"),
    oval(0,0,35,11,11,18,"moss"),oval(0,0,49,8,8,13,"lime")];
  const aogiri=[rod(0,0,0,0,0,35,3,"wood"),rod(0,0,25,-12,2,42,1.5,"wood"),
    rod(0,0,25,14,-2,43,1.5,"wood"),oval(-14,2,47,20,17,12,"moss"),
    oval(14,-2,47,18,16,11,"lime"),oval(0,0,56,17,15,11,"deep")];
  const stoneLantern=[box(0,0,2,7,7,2,"slate"),rod(0,0,3,0,0,23,3,"iv"),
    box(0,0,24,9,9,3,"tea"),box(0,0,29,11,11,2,"slate"),box(0,0,33,8,8,2,"tea")];
  const teaHouse=[box(0,-5,10,27,17,10,"wood"),box(0,-5,22,29,19,2,"moss"),
    box(0,-5,26,24,13,2,"tea"),box(0,-5,30,17,7,2,"moss"),
    box(-9,14,10,7,1,8,"iv"),box(10,14,10,7,1,8,"deep")];
  const middleWing=[box(-12,-2,9,40,22,9,"umber"),box(27,-23,8,18,18,8,"umber"),
    box(0,18,3,43,8,3,"wood"),box(-12,-2,19,46,27,1.4,"charcoal"),
    box(-12,-2,21,42,23,1,"slate"),box(-12,-2,23,33,18,1,"slate"),
    box(-12,-2,25,22,10,1,"slate"),box(-12,-2,27,12,2,1,"charcoal"),
    box(27,-23,17,22,22,1,"charcoal"),box(27,-23,19,17,17,1,"slate"),
    box(27,-23,21,8,8,1,"slate")];
  for(const x of [-38,-24,-10,4,18,32])middleWing.push(
    box(x,19,9,1.5,1,8,"wood"),box(x+6,19,9,4,1,5,"charcoal"));
  const innerCourt=[box(0,0,2,29,24,2,"wood"),box(0,-15,8,30,8,8,"umber"),
    box(0,-15,17,35,13,1,"charcoal"),box(0,-15,19,30,10,1,"slate"),
    box(0,-15,21,20,6,1,"slate"),box(0,-15,23,10,2,1,"charcoal"),
    box(-26,12,10,2,14,9,"wood"),box(26,12,10,2,14,9,"wood")];
  const lowFence=[box(0,0,2,33,2,2,"slate"),rod(-30,0,1,-30,0,20,1.8,"wood"),
    rod(30,0,1,30,0,20,1.8,"wood"),rod(-30,0,16,30,0,16,1.6,"wood")];
  for(let x=-20;x<=20;x+=10)lowFence.push(rod(x,0,2,x,0,16,1,"wood"));
  const azalea=[oval(-10,2,5,13,10,6,"moss"),oval(9,-3,6,14,10,7,"lime"),
    oval(-4,7,9,9,6,5,"red"),oval(12,5,10,6,5,4,"iv")];
  const gardenRock=[oval(-8,0,5,15,12,7,"slate"),oval(10,3,8,12,9,9,"ash"),
    oval(-2,6,10,7,7,4,"tea")];
  const broadleaf=[rod(0,0,0,0,0,31,3,"wood"),rod(0,0,21,-13,4,36,1.7,"wood"),
    rod(0,0,22,14,-2,37,1.7,"wood"),oval(-15,3,39,19,15,10,"moss"),
    oval(13,-3,40,18,16,9,"lime"),oval(0,0,49,17,15,11,"moss")];
  const estateBlock=[box(-46,-14,9,39,25,9,"umber"),box(41,-27,8,30,30,8,"umber"),
    box(0,-57,7,31,15,7,"umber"),box(0,-36,5,72,9,5,"wood"),
    box(-46,12,3,36,7,3,"wood"),box(41,2,3,29,7,3,"wood"),
    box(-46,-14,19,44,30,1.4,"charcoal"),box(-46,-14,21,40,26,1,"slate"),
    box(-46,-14,23,32,20,1,"slate"),box(-46,-14,25,22,12,1,"slate"),
    box(-46,-14,27,12,2,1,"charcoal"),
    box(41,-27,18,35,35,1.4,"charcoal"),box(41,-27,20,31,31,1,"slate"),
    box(41,-27,22,25,25,1,"slate"),box(41,-27,24,17,18,1,"slate"),
    box(41,-27,26,3,12,1,"charcoal"),
    box(0,-57,15,36,19,1.2,"charcoal"),box(0,-57,17,32,16,1,"slate"),
    box(0,-57,19,22,11,1,"slate"),box(0,-57,21,11,2,1,"charcoal"),
    box(0,-36,11,76,11,1,"charcoal")];
  for(const x of [-73,-58,-43,-28,-13,18,33,48,63])estateBlock.push(
    box(x,13,9,1.5,1,8,"wood"),box(x+5,13,9,4,1,5,"charcoal"));
  const gardenVista=[box(0,0,2,36,15,2,"wood"),box(0,-9,8,38,3,6,"tea"),
    rod(-33,13,2,-33,13,16,1.5,"wood"),rod(33,13,2,33,13,16,1.5,"wood"),
    rod(-33,13,15,33,13,15,1.4,"wood")];
  registerRegionalField(withJapanFortEntrance({country:"chiba",id:8,key:"matsudo",place:"松戸市",name:"戸定が丘の邸宅と芝生の庭",
    site:"松戸市戸定が丘歴史公園、戸定邸の茅葺門から表玄関・南の主庭・西の斜面",
    landmark:"瓦屋根が折れ重なる表玄関、ヒヨクヒバ・コウヤマキ、洋風芝生庭園と高台の縁",
    description:"茅葺きの門を抜けて丘を上ると、戸定邸の玄関に着きます。木造の棟が廊下でつながる邸宅の南には芝生の庭が広がり、西の斜面には木立と小道が続きます。",
    sources:[["松戸市｜戸定が丘歴史公園と南の庭園・植生","https://www.city.matsudo.chiba.jp/tojo/tojogaoka_kouen/tojo_shoukai.html"],
      ["松戸市｜戸定邸の高台と施設案内","https://www.city.matsudo.chiba.jp/tojo/annai.html"],
      ["文化庁｜北の茅葺門から玄関、各棟と南の主庭","https://kunishitei.bunka.go.jp/heritage/detail/401/00003902"],
      ["松戸市｜戸定邸と庭園の地形・借景","https://www.city.matsudo.chiba.jp/miryoku/kankoumiryokubunka/odekakemap/odekakemap/bunkazai-map/kunisitei/kuni7.html"]],
    terrain,fort:residence,fortScale,
    build(art,{renderer,model,stamp,sceneryFrame}){
      const ground=terrain.build(renderer,art.camera);
      const scene=createFieldScenery(ground,sceneryFrame,colors.lawn,art.camera.pitch);
      for(const [name,shape] of [["戸定邸表玄関",residence],["茅葺門",thatchedGate],["歴史館",gallery],["縁側",verandah],["四阿",pergola],["コウヤマキ",koyamaki],["アオギリ",aogiri],["石灯籠",stoneLantern],["松雲亭",teaHouse],["中座敷",middleWing],["庭の小座敷",innerCourt],["竹垣",lowFence],["ツツジ",azalea],["庭石",gardenRock],["落葉樹",broadleaf],["表座敷の連続棟",estateBlock],["庭の眺望台",gardenVista]])model(name,shape);
      const put=(name,u,v,size=1,angle=heading)=>scene.place(name,u,v,size,angle);
      put("茅葺門",310,404,1.35,heading+60);
      put("歴史館",286,-589,1.39,heading+90);
      put("表座敷の連続棟",570,-385,1.21,heading+90);
      put("縁側",321,-371,1.19,heading-90);
      put("庭の眺望台",817,-340,1.1,heading-90);
      put("松雲亭",992,-570,1.28,heading-90);
      put("四阿",1095,-390,1.31,heading-90);
      for(const [u,v] of [[64,-333],[548,-467],[929,-484],[1114,-331]])put("コウヤマキ",u,v,1.2,heading);
      for(const [u,v] of [[116,526],[472,594],[864,604],[1166,553]])put("アオギリ",u,v,1.2,heading+u%49);
      for(const [u,v] of [[225,-676],[654,-683],[1007,-653],[96,691],[367,754],[700,765],[1079,726]])put("落葉樹",u,v,1.18+u%7/40,heading);
      for(const [u,v,s] of [[-41,591,1.12],[74,718,1.08],[173,747,1.23],[279,649,1.19],[452,721,1.14],[582,764,1.25],[755,686,1.11],[854,769,1.2],[1006,684,1.18],[1148,728,1.12],
        [88,-564,1.1],[358,-715,1.25],[575,-725,1.12],[837,-692,1.18],[1128,-702,1.17]])put("落葉樹",u,v,s,heading+u%83);
      for(const [u,v] of [[436,388],[564,521],[736,478],[935,455],[995,480],[129,628],[639,696],[1181,638]])put("ツツジ",u,v,1.06,heading);
      for(const [u,v,s] of [[28,517,.95],[217,584,1.1],[350,688,.9],[507,617,1.03],[747,599,.97],[867,695,1.08],[1039,638,.99],[1215,498,1.12],
        [144,-592,1.03],[379,-619,.92],[535,-582,1.09],[784,-629,.96]])put("ツツジ",u,v,s,heading+u%43);
      for(const [u,v] of [[312,558],[623,565],[972,552],[1131,412],[108,-509]])put("庭石",u,v,1.2,heading+u%90);
      for(const [u,v,a] of [[382,-496,90],[757,-457,90],[905,-409,90],[414,613,-90],[786,628,-90],[1029,607,-90]])put("竹垣",u,v,1.13,heading+a);
      for(const [u,v] of [[367,-394],[718,-304],[824,305],[1037,413]])put("石灯籠",u,v,.97,heading);
      return {...scene,terrain:ground,name:this.name,description:this.description,hasMotion:false,
        drawEnemyFort(ctx,x,y,scale){stamp(ctx,"戸定邸表玄関",x,y,scale*fortScale);}};
    }},51));
})();
