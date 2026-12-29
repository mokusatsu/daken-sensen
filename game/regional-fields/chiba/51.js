"use strict";

(() => {
  const {box,oval,rod,taper}=fieldShapes;
  const heading=battleArt.camera.heading,fortScale=1;
  const {noise,hash}=createFieldTerrainGrid();
  const colors={earth:"#847c6d",leaf:"#78906c",shade:"#58745c",moss:"#667c62",
    limestone:"#a9a79a",cutstone:"#8d908b",strata:"#777c79",scar:"#6b716f",rubble:"#9f9e91",
    stair:"#bbb8a8",trail:"#c0b7a0",edge:"#999b8e",court:"#b4b0a0",joint:"#8e9189",
    fern:"#819273",clay:"#aa9c83",ledge:"#b4b1a1"};
  function sample(u,v){
    const n=noise(u/65,v/61),fine=noise(u/13,v/14);
    let z=0,material=n>.61?"leaf":"earth";
    const upper=-v-274+31*Math.sin(u/102)+13*(n-.5);
    if(upper>0){
      z=3.5*Math.min(13,Math.floor(upper/26));
      const teeth=Math.abs(Math.sin((u+75)/61))+.32*Math.cos(u/19);
      material=upper<85?fine>.62?"rubble":"cutstone":
        teeth>1.05?"strata":fine>.7?"scar":"limestone";
      if(u<185||u>1130)material=n>.51?"moss":"shade";
    }
    // 南面の山林は谷へ下り、手前の樹下で石仏の巡礼路に接する。
    const lower=v-317-23*Math.sin(u/128);
    if(lower>0){
      z=3.5*Math.min(7,Math.floor(lower/38));
      material=fine>.77?"rubble":n>.55?"shade":"leaf";
    }
    // 石切場の切り欠きは鋸歯状の尾根から一段低い、角のある採石面。
    const cutPit=u>397&&u<693&&v< -427&&v> -610;
    if(cutPit){
      z=3.5*Math.min(8,Math.max(0,Math.floor((-v-427)/28)));
      material=Math.abs((u-397)%55)<4?"scar":fine>.8?"rubble":"cutstone";
    }
    const plaza=Math.hypot((u+12)/1.25,(v+2)/1.04);
    if(plaza<121){z=0;material=plaza>106?"edge":fine>.84?"joint":"court";}
    const mainCenter=29*Math.sin((u-42)/141)+.025*u,main=v-mainCenter;
    if(u>60&&Math.abs(main)<45){z=0;material=Math.abs(main)<34?"trail":"edge";}
    const quarryPath=-332-30*Math.sin((u-106)/112);
    if(u> -160&&u<1235&&Math.abs(v-quarryPath)<18){
      z=3.5*Math.min(8,Math.max(0,Math.floor((-v-274)/26)));
      material=Math.abs(v-quarryPath)<12?"stair":"edge";
    }
    const quarrySpur=Math.abs(u-(356-.22*v))<16&&v<mainCenter&&v>quarryPath;
    if(quarrySpur){
      z=3.5*Math.min(8,Math.max(0,Math.floor((-v-274)/26)));
      material="stair";
    }
    const rakanPath=366+27*Math.cos((u-115)/109);
    if(u>105&&u<1210&&Math.abs(v-rakanPath)<15){
      z=3.5*Math.min(5,Math.max(0,Math.floor((v-317)/38)));
      material="trail";
    }
    const rakanSpur=Math.abs(u-(686+.13*v))<15&&v>mainCenter&&v<rakanPath;
    if(rakanSpur){z=3.5*Math.min(5,Math.max(0,Math.floor((v-317)/38)));material="trail";}
    if(u>=-26&&u<=1124&&Math.abs(v)<=251)z=0;
    return {z,material};
  }
  const terrain={base:"land",color:colors.earth,colors,sample,features:[],
    walkableMaterials:new Set(Object.keys(colors)),
    build(renderer,camera){return bakeRegionalSurface(renderer,camera,this,407,18,[.72,.82,.92,1,1.08,1.16,1.24]);}};
  // 岩壁と石仏は同じ房州石。彫り込んだ奥壁を両側の切石面が囲む。
  const hyakushaku=[box(0,-46,30,57,11,30,"slate"),
    box(0,-31,29,35,5,27,"steel"),box(0,-25,29,24,1.5,22,"slate"),
    box(-50,-27,25,13,22,25,"steel"),box(52,-28,28,12,21,28,"slate"),
    box(-67,-41,15,8,13,15,"slate"),box(67,-37,20,7,13,20,"ash"),
    box(-45,-37,58,19,15,4,"steel"),box(45,-42,62,15,14,4,"ash"),
    box(-14,-48,61,17,8,5,"slate"),box(23,-51,60,14,7,3,"steel"),
    box(0,-16,3,31,11,3,"slate"),box(0,17,2,37,14,2,"steel"),
    box(0,34,1,27,10,1,"ash")];
  // 切り出した面の段とノミ跡。左右は高さをずらし、上辺を山稜の鋸歯にする。
  for(const [x,y,z,w] of [[-51,-7,12,11],[-57,-27,29,8],[-49,-35,45,12],[49,-38,17,10],[56,-16,38,8],[46,-35,52,11]])
    hyakushaku.push(box(x,y,z,w,2.3,1.3,z%2?"steel":"ash"));
  for(const [x,y,z] of [[-61,-8,17],[-53,-14,39],[-47,-34,28],[48,-33,21],[55,-15,45],[63,-36,16]])
    hyakushaku.push(rod(x,y,z,x+3,y,z+17,1,"deep"));
  hyakushaku.push(taper(-62,-45,41,21,14,2,.9,"slate"),
    taper(61,-48,48,21,11,2,.9,"ash"),taper(-15,-53,65,10,10,2,.9,"slate"));
  // 奥壁から数画素だけ起こした磨崖仏。袖と法衣は岩面へ戻して一体化させる。
  hyakushaku.push(box(0,-20,14,20,4,12,"steel"),
    taper(0,-18,10,27,5,12,.82,"ash"),box(0,-18,29,14,4,13,"ash"),
    oval(0,-18,42,12,4,8,"steel"),oval(0,-17,51,7,3.5,7,"ash"),
    taper(0,-19,57,10,4,4,.7,"steel"),
    rod(-12,-17,37,-18,-20,19,2.6,"ash"),rod(12,-17,37,18,-20,19,2.6,"steel"),
    oval(0,-13,27,6,2.5,3,"ash"),rod(-6,-12,28,5,-12,28,1.3,"slate"),
    box(0,-13,44,1.5,.8,1,"slate"),box(-3,-13,52,.8,.8,.8,"slate"),
    box(3,-13,52,.8,.8,.8,"slate"));
  for(const [x,z,side] of [[-11,12,-1],[-6,10,-1],[0,10,1],[6,10,1],[11,12,1]])
    hyakushaku.push(rod(x,-14,z,x+side*2,-14,33,1,"steel"));
  for(const x of [-28,28])hyakushaku.push(rod(x,-18,9,x,-18,48,1,"slate"));
  // 石切場から観音の前庭へ下る開放した石段。
  for(let i=0;i<5;i++)hyakushaku.push(box(0,58-i*5,2+i*2,18,3,1.5,"iv"));
  const cutWall=[box(0,-23,26,30,9,24,"slate"),box(-25,-11,24,8,16,22,"ash"),
    box(26,-11,28,7,16,26,"steel"),box(0,-11,18,13,2,17,"deep"),
    box(0,9,4,32,10,4,"ash"),taper(-25,-19,46,13,9,2,.8,"slate"),
    rod(-28,-3,13,-29,-24,42,1.3,"deep"),rod(27,-3,15,27,-24,48,1.2,"deep")];
  for(const h of [17,29,41])cutWall.push(rod(-31,-4,h,-18,-4,h,1,"steel"),
    rod(19,-4,h,31,-4,h,1,"ash"));
  const hewnWall=[box(-3,-22,22,30,9,19,"ash"),box(-24,-10,19,9,15,18,"slate"),
    box(25,-13,25,8,15,24,"steel"),box(0,-11,12,14,2,10,"deep"),
    box(0,10,3,31,10,3,"ash"),taper(23,-19,45,13,9,2,.8,"slate"),
    rod(-29,-2,9,-29,-23,32,1.2,"deep"),rod(27,-4,13,26,-24,45,1.1,"slate")];
  for(const h of [15,26,37])hewnWall.push(rod(-30,-3,h,-17,-3,h,1,"steel"),
    rod(18,-3,h,30,-3,h,1,"ash"));
  const lookout=[box(-27,-21,22,16,18,22,"slate"),box(-24,-22,46,21,20,5,"steel"),
    taper(-35,-25,51,15,19,5,.8,"ash"),
    box(6,-18,43,28,13,4,"slate"),box(22,-17,48,22,11,3,"steel"),
    taper(39,-16,49,17,10,3,.65,"ash"),
    box(8,-18,37,23,10,1.5,"deep"),
    rod(6,-5,51,40,-5,51,1.2,"steel"),rod(12,-5,49,12,-5,56,.9,"slate"),
    rod(35,-5,49,35,-5,56,.9,"slate"),rod(12,-5,56,35,-5,56,.9,"steel")];
  const cutBlocks=[box(-21,0,5,17,13,5,"ash"),box(13,9,5,21,11,5,"slate"),
    box(11,-18,4,15,14,4,"steel"),box(-17,4,14,12,8,4,"iv"),
    rod(-34,-14,10,-32,17,10,1,"deep")];
  const rakanNiche=[box(0,-8,14,28,14,13,"slate"),box(0,8,13,19,2,12,"deep"),
    oval(0,9,13,9,5,10,"ash"),oval(0,10,24,5,4,5,"iv"),
    box(0,10,4,21,9,3,"ash"),rod(-23,8,8,-23,-8,24,1.7,"steel")];
  const stoneMarker=[box(0,0,3,10,8,3,"slate"),box(0,0,17,8,6,12,"ash"),
    box(0,7,17,4,1,7,"deep"),taper(0,0,29,5,9,2,.9,"steel")];
  const cliffTree=[rod(0,0,0,3,0,40,3.6,"wood"),rod(2,0,23,-21,8,39,2,"wood"),
    oval(-20,7,43,22,16,12,"moss"),oval(16,-6,46,20,17,12,"lime"),
    oval(0,-1,55,19,15,10,"moss")];
  const shoreOak=[rod(0,0,0,-4,1,37,4,"wood"),rod(-3,1,24,19,7,34,2,"wood"),
    oval(19,7,37,20,15,10,"moss"),oval(-19,-4,46,22,16,14,"lime"),
    oval(-3,1,54,18,14,8,"moss")];
  const blackPine=[rod(0,0,0,5,-2,32,3,"umber"),rod(5,-2,25,-19,-4,37,2,"umber"),
    oval(-21,-4,39,22,12,8,"moss"),oval(16,1,38,20,12,8,"lime"),
    oval(2,-2,47,16,10,6,"moss")];
  const fernBed=[taper(-23,0,1,18,8,2,.7,"moss"),taper(-7,-7,2,24,10,2,.7,"lime"),
    oval(13,4,8,18,13,7,"moss"),taper(26,-5,1,19,8,2,.7,"lime")];
  const talus=[oval(-22,-8,5,20,12,6,"slate"),oval(9,5,8,22,14,9,"ash"),
    taper(27,-5,0,23,13,5,.9,"steel"),rod(-29,6,4,-16,-11,20,1.2,"deep")];
  registerRegionalField(withJapanFortEntrance({country:"chiba",id:51,key:"kyonan",place:"鋸南町",
    name:"鋸山の石切場と百尺観音",site:"鋸山日本寺の山頂エリア、百尺観音を刻んだ旧石切場と地獄のぞきへの道",
    landmark:"垂直に切られた房州石の岩壁、切り欠きの奥の百尺観音、石段と鋸歯状の山稜",
    description:"鋸山の旧石切場へ入ると、垂直な房州石の壁に百尺観音が刻まれています。岩の間の道を進めば地獄のぞきへ続き、山の南側には日本寺の境内が広がります。",
    sources:[["日本寺｜旧石切場に刻まれた百尺観音と地獄のぞき","https://www.nihonji.jp/%E5%A2%83%E5%86%85%E6%A1%88%E5%86%85/%E5%B1%B1%E9%A0%82%E3%82%A8%E3%83%AA%E3%82%A2/"],
      ["鋸南町｜百尺観音・地獄のぞき・羅漢道の案内","https://www.town.kyonan.chiba.jp/soshiki/18/0014839.html"],
      ["鋸南町｜鋸山周辺の石切場・登山道の地図","https://www.town.kyonan.chiba.jp/uploaded/attachment/2807.pdf#page=1"],
      ["千葉県｜鋸山南斜面の石切場と日本寺","https://www.pref.chiba.lg.jp/kc-awa/event/sizenyoku.html"]],
    terrain,fort:hyakushaku,fortScale,
    build(art,{renderer,model,sceneryFrame}){
      const ground=terrain.build(renderer,art.camera),scene=createFieldScenery(ground,sceneryFrame,colors.earth,art.camera.pitch);
      const monument=renderer.sculpt(hyakushaku.join(";"),1,1,{radius:96,height:77});
      const monumentSprite=document.createElement("canvas");renderer.drawStack(monumentSprite,monument,heading);
      for(const [name,shape] of [["石切場の直壁",cutWall],["石切場の断面",hewnWall],["地獄のぞきの突端",lookout],
        ["切出し石材",cutBlocks],["羅漢石仏の岩龕",rakanNiche],["房州石の道標",stoneMarker],
        ["石切場の広葉樹",cliffTree],["南斜面の樫",shoreOak],["尾根の黒松",blackPine],
        ["岩裾のシダ",fernBed],["斜面の崩れ石",talus]])model(name,shape);
      const put=(name,u,v,size=1,angle=heading)=>scene.place(name,u,v,size,angle);
      put("石切場の直壁",432,-410,1.23,heading+90);
      put("石切場の断面",721,-419,1.26,heading+90);
      put("地獄のぞきの突端",1022,-429,1.23,heading+90);
      put("切出し石材",568,-445,1.14,heading+90);
      put("房州石の道標",311,-290,1.13,heading);
      put("羅漢石仏の岩龕",283,485,1.2,heading-90);
      put("羅漢石仏の岩龕",922,508,1.09,heading-90);
      for(const [u,v,s] of [[175,-407,1.26],[593,-413,1.24],[877,-407,1.17],[1162,-415,1.27]])put("石切場の広葉樹",u,v,s,heading+u%31);
      for(const [u,v,s] of [[110,536,1.27],[473,570,1.42],[781,594,1.18],[1080,582,1.33]])put("南斜面の樫",u,v,s,heading-v%27);
      for(const [u,v,s] of [[357,526,1.17],[654,508,1.35],[974,572,1.11]])put("尾根の黒松",u,v,s,heading+12);
      for(const [u,v,s] of [[216,-382,1.17],[364,-399,1.03],[807,-389,1.28],[1114,-369,1.19],
        [135,338,1.14],[390,430,1.2],[608,414,1.08],[842,386,1.25],[1051,346,1.1]])put("岩裾のシダ",u,v,s,heading);
      for(const [u,v,s] of [[253,-527,1.06],[1180,-502,1.1],[518,649,1.2],[929,659,1.07]])put("斜面の崩れ石",u,v,s,heading+21);
      return {...scene,terrain:ground,name:this.name,description:this.description,hasMotion:false,
        drawEnemyFort(ctx,x,y,scale){
          const size=scale*fortScale,frame=ctx.fortCut?document.createElement("canvas"):monumentSprite;
          if(ctx.fortCut){
            renderer.drawStack(frame,monument,heading,{removeBottom:Math.floor(monument.count*ctx.fortCut.progress)});
            ctx.fortCut.stamped=true;
          }
          ctx.drawImage(frame,Math.round(x-monument.frameHalf*size),Math.round(y-monument.floor*size),
            Math.round(frame.width*size),Math.round(frame.height*size));
        }};
    }},64));
})();
