"use strict";

(() => {
  const {box,oval,rod}=fieldShapes;
  const heading=battleArt.camera.heading,fortScale=1.5;
  const {noise}=createFieldTerrainGrid();
  const colors={road:"#a18a70",rut:"#8d745c",shoulder:"#b9a181",yard:"#c4ae8a",
    soil:"#9f7958",furrow:"#87664d",leaf:"#8da764",stubble:"#b3a273",dry:"#d5b66f",
    grass:"#819b66",windbreak:"#527458",shade:"#668360"};
  const lane=u=>10*Math.sin((u-260)/171)-.022*(u-570);
  function sample(u,v){
    const n=noise(u/114,v/86),f=noise(u/16,v/18),dv=v-lane(u);
    let material=n>.63?"grass":"soil",z=0;
    if(Math.abs(dv)<51)material=Math.abs(dv)<35?f>.8?"rut":"road":"shoulder";
    else if(Math.abs(dv)<119)material="yard";
    else if(Math.abs(dv)<259)material=n>.45?"stubble":"soil";
    else if(Math.abs(dv)<512){
      const row=Math.abs(((v+16*Math.sin(u/141)+700)%62+62)%62-31);
      if(v>0){
        material=row<10?"furrow":f>.25?"leaf":"stubble";
        z=row<10?0:3.5;
      }else{
        material=row<8?"furrow":f>.45?"dry":"stubble";
        z=row<8?0:3.5;
      }
      if(v< -276&&u>520&&u<1020&&Math.abs(v)<505)
        material=row<7?"soil":f>.6?"dry":"yard";
    }
    if(Math.abs(v)>512){
      material=n>.51?"windbreak":"shade";
      z=3.5*Math.min(8,Math.floor((Math.abs(v)-512)/45));
    }
    if(Math.abs(u-203)<16&&v> -505&&v<510||Math.abs(u-1040)<15&&v> -515&&v<515){
      material="rut";z=0;
    }
    if(Math.abs(dv)<120)z=0;
    return {z,material};
  }
  const terrain={base:"land",color:colors.soil,floorColor:colors.road,colors,sample,features:[],
    walkableMaterials:new Set(Object.keys(colors)),
    build(renderer,camera){return bakeRegionalSurface(renderer,camera,this,404,19,[.72,.84,.94,1,1.08,1.18,1.28]);}};

  // 八街ろの店。切妻の売場、右隣の袋詰め棟、木の大看板と天日干しの前庭。
  const masuda=[
    box(-18,-2,2,33,22,2,"ash"),box(-18,-2,13,32,21,11,"iv"),
    box(-18,-2,25,38,27,3,"ink"),box(-18,-2,29,37,22,2,"slate"),
    box(-18,-2,33,36,16,2,"steel"),box(-18,-2,37,34,9,2,"slate"),
    box(-18,-2,41,33,3,2,"deep"),rod(-51,-2,44,15,-2,44,1.5,"tea"),
    // 隣の袋詰め棟は売場から離れ、奥行きと屋根の高さも変える。
    box(43,-17,2,19,27,2,"ash"),box(43,-17,17,18,25,15,"iv"),
    box(43,-17,30,24,31,3,"ink"),box(43,-17,34,23,27,2,"slate"),
    box(43,-17,38,22,21,2,"steel"),box(43,-17,42,21,15,2,"slate"),
    box(43,-17,46,20,8,2,"deep"),rod(23,-17,49,63,-17,49,1.7,"tea"),
    box(43,10,14,12,2,10,"sea"),box(61,-17,16,1,12,8,"sea"),
    // のれんのある店先、屋根下の縁台と野菜籠。
    box(-18,23,16,28,10,2,"ink"),box(-18,23,19,27,8,2,"tea"),
    box(-18,25,10,11,2,8,"deep"),box(-42,23,10,8,2,8,"sea"),
    box(6,23,10,8,2,8,"sea"),box(-18,28,22,24,2,4,"wood"),
    box(-51,35,4,10,4,4,"tan"),box(-54,37,6,6,3,3,"moss"),
    box(-43,37,6,5,3,3,"lime"),box(-40,36,4,8,4,4,"wood"),
    box(-38,37,7,5,3,3,"gold"),
    // 道から見える手彫りの木看板。頂部と二本の柱を独立させる。
    rod(-71,24,0,-71,24,40,2,"wood"),rod(-52,24,0,-52,24,40,2,"wood"),
    box(-61,24,27,14,3,13,"wood"),box(-61,24,43,17,5,3,"tea"),
    box(-61,28,28,10,1,9,"tan"),box(-66,29,30,1,1,6,"deep"),
    box(-60,29,27,1,1,7,"deep"),box(-55,29,30,1,1,5,"deep"),
    // 店先の乾燥網と袋は建物の形の外へ張り出す。
    box(84,14,2,15,11,2,"wood"),box(84,14,4,13,9,2,"gold"),
    box(91,-10,2,10,8,2,"wood"),box(91,-10,4,8,6,2,"tan"),
    oval(48,20,5,8,7,5,"iv"),oval(62,16,6,6,6,6,"ash"),
    box(51,20,1,16,10,1,"wood")];
  for(const x of [-42,-32,-7,5])masuda.push(box(x,21,12,1,1,9,"ink"));
  for(const y of [-53,-39,-21,-7])masuda.push(box(62,y,16,1,1,7,"ink"));
  const packingHouse=[box(0,-5,2,32,24,2,"ash"),box(0,-5,17,30,22,15,"wood"),
    box(0,-5,34,34,27,2,"ink"),box(0,-5,38,32,21,2,"slate"),
    box(0,-5,42,29,15,2,"tea"),box(0,-5,45,23,7,2,"slate"),
    box(0,18,11,16,2,12,"deep"),box(-24,18,13,7,1,8,"sea"),
    box(24,18,13,7,1,8,"sea"),box(0,-29,17,18,1,9,"sea"),
    box(31,-5,17,1,11,9,"sea")];
  const sortingShed=[box(0,-6,2,35,18,2,"ash"),box(0,-6,12,33,16,10,"iv"),
    box(0,-6,23,38,21,2,"ink"),box(0,-6,27,36,17,2,"steel"),
    box(0,-6,30,32,10,2,"slate"),box(-18,13,9,15,2,8,"deep"),
    box(18,13,10,12,2,7,"sea"),box(0,-25,12,25,1,7,"sea"),
    box(35,-6,12,1,8,7,"sea")];
  const farmHouse=[box(-8,-4,2,26,20,2,"ash"),box(-8,-4,13,25,18,11,"iv"),
    box(23,-16,9,12,13,7,"wood"),box(-8,-4,26,28,22,2,"ink"),
    box(-8,-4,30,26,17,2,"tea"),box(-8,-4,34,22,10,2,"slate"),
    box(23,-16,18,15,16,2,"ink"),box(23,-16,22,12,10,2,"slate"),
    box(-8,15,11,8,2,8,"deep"),box(-25,-5,13,1,8,7,"sea"),
    box(-8,-23,13,13,1,7,"sea")];
  const peanutA=[oval(0,0,13,15,14,13,"wood"),oval(0,0,31,14,13,13,"tan"),
    oval(0,0,43,22,19,4,"tea"),oval(0,0,49,15,13,4,"gold"),
    rod(-11,0,7,-11,0,37,1,"tea"),rod(10,0,7,10,0,39,1,"tea")];
  const peanutB=[oval(-2,1,14,14,16,14,"tea"),oval(-2,1,33,13,15,14,"wood"),
    oval(-2,1,45,21,21,4,"tan"),oval(-2,1,51,14,14,4,"tea"),
    rod(-13,2,10,-12,2,36,1,"gold"),rod(9,-1,12,9,-1,39,1,"gold")];
  const peanutC=[oval(0,0,12,17,13,12,"tan"),oval(1,-2,29,16,12,13,"wood"),
    oval(0,-2,41,23,18,4,"tea"),oval(0,-2,48,15,12,5,"gold"),
    rod(-12,0,8,-12,0,36,1,"tan"),rod(12,-2,10,11,-2,35,1,"tea")];
  const peanutD=[oval(0,0,15,14,17,15,"wood"),oval(0,0,35,13,16,14,"tan"),
    oval(0,0,48,21,22,4,"tea"),oval(0,0,55,16,16,5,"gold"),
    rod(-11,-3,11,-12,-3,40,1,"tea"),rod(11,4,11,11,4,42,1,"tea")];
  const peanutE=[oval(0,0,13,16,14,13,"tea"),oval(0,0,32,15,13,14,"wood"),
    oval(0,0,44,22,20,4,"tan"),oval(0,0,51,15,13,4,"tea"),
    rod(0,-12,7,0,-12,39,1,"gold"),rod(14,0,7,14,0,39,1,"gold")];
  const peanutF=[oval(-1,0,15,15,16,15,"wood"),oval(-1,0,34,14,15,14,"tea"),
    oval(-1,0,47,24,19,4,"gold"),oval(-1,0,53,17,12,4,"tan"),
    rod(-13,2,9,-14,2,40,1,"tea")];
  const peanutG=[oval(0,0,11,13,15,11,"tan"),oval(0,0,27,12,14,13,"wood"),
    oval(0,0,39,20,18,4,"tea"),oval(0,0,45,13,11,4,"gold"),
    rod(11,0,8,11,0,33,1,"tan")];
  const netA=[box(0,0,3,38,23,2,"wood"),box(0,0,5,36,21,2,"gold"),
    box(-18,-6,8,8,5,2,"tan"),box(10,5,8,11,6,2,"tea"),
    rod(-36,-20,0,-36,-20,4,1,"wood"),rod(36,20,0,36,20,4,1,"wood")];
  const netB=[box(0,0,3,42,20,2,"wood"),box(0,0,5,40,18,2,"tan"),
    box(-23,2,8,9,8,2,"gold"),box(4,-4,8,13,6,2,"tea"),
    box(29,5,8,8,6,2,"gold"),rod(-40,18,0,-40,18,4,1,"wood")];
  const netC=[box(0,0,3,34,27,2,"wood"),box(0,0,5,32,25,2,"gold"),
    box(0,-12,8,27,5,2,"tan"),box(-17,9,8,10,7,2,"tea"),
    box(17,10,8,11,7,2,"tan"),rod(32,-25,0,32,-25,4,1,"wood")];
  const netD=[box(-12,-6,3,25,17,2,"wood"),box(-12,-6,5,23,15,2,"tan"),
    box(21,9,3,16,13,2,"wood"),box(21,9,5,14,11,2,"gold"),
    oval(-15,4,8,12,6,2,"tea"),rod(-35,-21,0,-35,-21,8,1.2,"wood")];
  const netE=[box(0,0,3,45,19,2,"wood"),box(-17,0,5,25,17,2,"gold"),
    box(26,1,5,16,16,2,"tan"),box(-19,-8,8,8,5,2,"tea"),
    box(30,-9,8,9,5,2,"gold"),rod(-43,0,4,42,0,4,1,"wood")];
  const netF=[box(0,-5,3,33,16,2,"wood"),box(0,-5,5,31,14,2,"tan"),
    oval(-27,15,7,10,8,6,"tea"),oval(26,13,6,7,8,5,"gold"),
    box(0,-13,9,20,4,3,"gold"),rod(31,-19,0,31,-19,7,1,"wood")];
  const netG=[box(-13,1,3,25,21,2,"wood"),box(-13,1,5,23,19,2,"gold"),
    oval(25,-3,5,13,11,3,"tan"),oval(25,-3,9,10,8,3,"tea"),
    box(-28,-9,8,8,5,2,"gold"),rod(-36,20,0,-36,20,6,1,"wood")];
  const netH=[box(0,0,3,36,24,2,"wood"),box(0,0,5,34,22,2,"tan"),
    box(-20,-8,8,11,7,2,"gold"),box(12,10,8,14,7,2,"tea"),
    rod(-35,-22,7,-18,-22,7,1.4,"wood"),rod(16,21,7,35,21,7,1.4,"wood")];
  const peanutCropA=[oval(-14,0,6,8,7,5,"lime"),oval(1,-1,8,9,7,6,"moss"),
    oval(16,2,7,9,8,5,"lime"),oval(0,1,11,3,3,2,"gold")];
  const peanutCropB=[oval(-11,-2,7,11,7,5,"moss"),oval(9,2,7,12,8,5,"lime"),
    oval(1,0,10,9,8,5,"moss"),oval(-12,1,12,3,3,2,"gold")];
  const peanutCropC=[oval(-17,1,6,9,8,5,"lime"),oval(0,-2,9,12,8,6,"moss"),
    oval(16,0,7,8,7,5,"lime"),oval(15,0,11,3,3,2,"gold")];
  const cropD=[rod(-8,0,1,-14,1,10,1,"moss"),oval(-18,2,11,8,7,4,"lime"),
    oval(-4,-3,8,11,9,5,"moss"),oval(15,3,6,8,6,4,"lime"),
    oval(-13,4,15,2,2,2,"gold")];
  const cropE=[oval(-13,-3,5,8,6,4,"moss"),oval(3,0,11,13,9,6,"lime"),
    rod(2,0,2,14,2,9,1,"wood"),oval(18,4,11,10,8,5,"moss"),
    oval(1,6,13,3,3,2,"gold")];
  const cropF=[rod(0,0,0,-6,1,12,1.3,"wood"),oval(-17,0,13,12,7,5,"moss"),
    oval(-3,-4,15,10,8,5,"lime"),oval(13,1,12,12,9,5,"moss"),
    oval(7,4,3,5,3,3,"tan")];
  const cropG=[oval(-20,0,6,7,7,4,"lime"),oval(-7,2,10,12,9,6,"moss"),
    rod(-6,0,1,8,0,12,1,"wood"),oval(13,-1,13,14,10,6,"lime"),
    oval(21,5,6,5,5,3,"moss")];
  const cropH=[oval(-12,0,4,10,6,4,"tea"),rod(-8,0,1,-17,4,12,1,"wood"),
    oval(-21,4,13,7,6,4,"moss"),oval(1,-3,8,11,8,5,"lime"),
    oval(14,1,5,7,6,4,"tan")];
  const cropI=[oval(-14,1,6,10,8,5,"lime"),oval(0,-2,10,9,7,6,"moss"),
    rod(0,0,2,10,0,13,1,"wood"),oval(17,0,14,11,8,5,"lime"),
    oval(0,-8,13,3,3,2,"gold")];
  const cropJ=[rod(-17,0,0,-21,2,10,1,"wood"),oval(-24,3,12,8,7,5,"moss"),
    oval(-6,0,8,12,8,5,"lime"),oval(12,-2,7,10,8,5,"moss"),
    oval(21,4,11,8,6,4,"lime")];
  const cropK=[oval(-8,-1,7,11,9,6,"moss"),oval(9,-3,5,7,7,4,"lime"),
    rod(6,1,2,20,4,10,1,"wood"),oval(24,4,11,8,7,4,"moss"),
    oval(-12,6,12,3,3,2,"gold")];
  const cropL=[oval(-19,-2,7,8,6,4,"lime"),rod(-10,1,0,-7,1,13,1,"wood"),
    oval(-9,1,14,12,9,6,"moss"),oval(7,2,9,10,8,5,"lime"),
    oval(21,-1,6,9,7,4,"moss")];
  const cropM=[oval(-16,-2,4,9,7,4,"tan"),oval(-2,1,9,13,8,6,"moss"),
    oval(12,0,10,10,9,6,"lime"),rod(13,0,1,21,3,8,1,"wood"),
    oval(24,4,9,6,5,3,"moss")];
  const cropN=[rod(-3,0,0,-10,2,11,1,"wood"),oval(-19,3,10,9,8,5,"lime"),
    oval(0,0,13,14,10,6,"moss"),oval(18,-3,9,8,7,5,"lime"),
    oval(2,6,17,3,3,2,"gold")];
  const windPine=[rod(0,0,0,2,0,56,4,"wood"),rod(2,0,31,-31,3,48,2,"wood"),
    rod(2,0,38,32,-4,49,2,"wood"),oval(-31,3,49,28,11,7,"moss"),
    oval(32,-4,52,27,11,7,"moss"),oval(0,0,68,24,10,7,"lime")];
  const cedar=[rod(0,0,0,0,0,59,3.5,"wood"),oval(0,0,30,22,18,16,"moss"),
    oval(0,0,51,17,15,17,"moss"),oval(0,0,69,12,11,13,"lime")];
  const oak=[rod(0,0,0,0,0,39,3.5,"wood"),rod(0,0,25,-22,3,45,1.7,"wood"),
    oval(-22,4,45,24,17,11,"moss"),oval(17,-3,51,22,17,11,"lime"),
    oval(-1,1,61,22,16,10,"moss")];
  const leanPine=[rod(0,0,0,6,0,55,4.2,"wood"),rod(5,0,30,-27,2,47,2,"wood"),
    rod(6,0,39,37,-2,51,2.2,"wood"),oval(-27,2,49,25,10,6,"moss"),
    oval(37,-2,53,29,10,7,"moss"),oval(10,-1,68,20,9,6,"lime")];
  const flatPine=[rod(0,0,0,-2,0,47,4,"wood"),rod(-1,0,25,-36,0,41,1.9,"wood"),
    rod(-1,0,28,33,2,43,2,"wood"),oval(-38,0,44,30,9,6,"lime"),
    oval(33,2,45,27,9,6,"moss"),oval(-4,0,57,32,9,7,"moss")];
  const doublePine=[rod(-9,0,0,-8,0,53,3.2,"wood"),rod(13,2,0,17,2,63,3,"wood"),
    rod(-8,0,31,-31,2,44,1.8,"wood"),rod(17,2,38,36,0,50,1.7,"wood"),
    oval(-30,2,47,24,10,7,"moss"),oval(35,0,52,25,11,6,"lime"),
    oval(-9,0,64,18,9,6,"moss"),oval(18,2,70,20,9,7,"moss")];
  const sweptPine=[rod(0,0,0,-5,0,57,4,"wood"),rod(-3,0,31,-40,3,52,2.2,"wood"),
    rod(-4,0,38,18,-2,48,1.7,"wood"),oval(-42,3,55,28,11,7,"moss"),
    oval(18,-2,52,20,9,6,"lime"),oval(-17,0,71,26,10,7,"moss")];
  const cedarNarrow=[rod(0,0,0,0,0,68,3.2,"wood"),oval(0,0,27,15,14,15,"moss"),
    oval(0,0,48,13,12,17,"moss"),oval(0,0,69,9,8,12,"lime")];
  const cedarBroad=[rod(0,0,0,0,0,60,4,"wood"),oval(-5,0,29,25,17,14,"moss"),
    oval(4,0,48,20,15,15,"lime"),oval(0,0,64,13,10,12,"moss")];
  const cedarFork=[rod(-4,0,0,-5,0,58,3.5,"wood"),rod(-4,0,24,12,2,58,1.6,"wood"),
    oval(-8,0,37,20,16,14,"moss"),oval(12,2,50,15,12,13,"lime"),
    oval(-5,0,66,10,9,11,"moss")];
  const cedarYoung=[rod(0,0,0,1,0,47,2.9,"wood"),oval(0,0,22,16,13,11,"moss"),
    oval(3,0,39,13,11,12,"lime"),oval(0,0,54,8,8,9,"moss")];
  const oakHigh=[rod(0,0,0,0,0,50,3.8,"wood"),rod(0,0,28,25,-3,53,1.6,"wood"),
    oval(-19,3,57,22,16,11,"moss"),oval(25,-3,58,20,15,11,"lime"),
    oval(1,0,68,20,15,10,"moss")];
  const oakSprawl=[rod(0,0,0,-3,0,37,4,"wood"),rod(-3,0,22,-30,4,40,2,"wood"),
    rod(-3,0,23,31,-2,46,1.9,"wood"),oval(-30,4,42,24,15,10,"lime"),
    oval(29,-2,48,27,16,10,"moss"),oval(0,0,54,24,16,10,"moss")];
  const oakPair=[rod(-12,0,0,-12,0,37,3.1,"wood"),rod(14,-2,0,12,-2,42,2.9,"wood"),
    oval(-19,1,43,23,17,11,"moss"),oval(18,-2,48,21,16,11,"lime"),
    oval(0,0,58,18,14,9,"moss")];
  const sign=[rod(0,0,0,0,0,24,1.8,"wood"),box(0,0,28,16,3,7,"tan"),
    box(0,4,28,12,1,3,"deep"),box(0,0,33,18,4,1,"tea")];
  registerRegionalField(withJapanFortEntrance({country:"chiba",id:20,key:"yachimata",place:"八街市",
    name:"八街の落花生畑と秋の天日干し",site:"八街ろの『ますだの落花生』と周辺の畑・防風林",
    landmark:"白壁と木組みの直売所、山吹色の干し網、わら笠の落花ぼっち、畑を囲む防風林",
    description:"秋の八街では、掘り上げた落花生を積む「ぼっち」が畑に並びます。防風林が畑を守り、ますだの店先には天日干しの網が山吹色に広がります。",
    sources:[["八街市｜落花ぼっちと防風林の文化的景観","https://www.city.yachimata.lg.jp/uploaded/attachment/8340.pdf#page=1"],
      ["千葉県｜牧の開墾、畑、スギとマツの防風林","https://www.pref.chiba.lg.jp/kyouiku/bunkazai/bunkaisan/keikan/megumi.html"],
      ["ますだの落花生｜店舗とその先の落花生畑","https://www.masuda-shop.co.jp/welcome/"],
      ["ますだの落花生｜畳ほどの干し網による天日干し","https://www.masuda-shop.co.jp/tenpibosi/"],
      ["食料システム機構｜白壁・黒い木組み・瓦屋根の店舗写真","https://www.ofsi.or.jp/file/mng_dept/concours/R6gaiyou.pdf#page=29"],
      ["千葉県｜落花ぼっちの大きさと防風林","https://www.pref.chiba.lg.jp/rj-hokubu/kanrika/hoan-bouhurin.html"]],
    terrain,fort:masuda,fortScale,
    build(art,{renderer,model,sceneryFrame}){
      const ground=terrain.build(renderer,art.camera),scene=createFieldScenery(ground,sceneryFrame,colors.soil,art.camera.pitch);
      const fortVolume=renderer.sculpt(masuda.join(";"),1,1,{radius:120,height:68});
      const fortSprite=document.createElement("canvas");
      renderer.drawStack(fortSprite,fortVolume,heading);
      for(const [name,shape] of [["袋詰め作業場",packingHouse],["選別小屋",sortingShed],
        ["畑の農家",farmHouse],["落花ぼっち甲",peanutA],["落花ぼっち乙",peanutB],
        ["落花ぼっち丙",peanutC],["落花ぼっち丁",peanutD],["落花ぼっち戊",peanutE],
        ["落花ぼっち己",peanutF],["落花ぼっち庚",peanutG],
        ["畑の看板",sign]])model(name,shape);
      model("干し網・端",netA);model("干し網・仕分",netB);model("干し網・横長",netC);
      model("干し網・二面",netD);model("干し網・広場",netE);model("干し網・袋",netF);
      model("干し網・籠",netG);model("干し網・巻端",netH);
      model("畝株・開花",peanutCropA);model("畝株・大葉",peanutCropB);model("畝株・端株",peanutCropC);
      model("畝株・分枝",cropD);model("畝株・高葉",cropE);model("畝株・豆根",cropF);
      model("畝株・横張り",cropG);model("畝株・乾葉",cropH);model("畝株・黄花",cropI);
      model("畝株・二茎",cropJ);model("畝株・伸枝",cropK);model("畝株・小株",cropL);
      model("畝株・収穫前",cropM);model("畝株・茂り",cropN);
      model("防風松・大枝",windPine);model("防風松・傾き",leanPine);model("防風松・横枝",flatPine);
      model("防風松・双幹",doublePine);model("防風松・片枝",sweptPine);
      model("杉・円錐",cedar);model("杉・細身",cedarNarrow);model("杉・太幹",cedarBroad);
      model("杉・叉",cedarFork);model("杉・若木",cedarYoung);
      model("コナラ・二冠",oak);model("コナラ・高枝",oakHigh);model("コナラ・広枝",oakSprawl);
      model("コナラ・双木",oakPair);
      const put=(name,u,v,s=1,a=heading)=>scene.place(name,u,v,s,a);
      put("袋詰め作業場",405,-373,1.38,heading+90);
      put("選別小屋",854,-370,1.35,heading+90);
      put("畑の農家",260,391,1.39,heading-90);
      put("畑の看板",542,294,1.1,heading);
      for(const [name,u,v,s] of [["落花ぼっち甲",100,-424,1.31],["落花ぼっち乙",315,-470,1.37],
        ["落花ぼっち庚",497,-404,1.19],["落花ぼっち丙",526,454,1.58],
        ["落花ぼっち丁",680,389,1.61],["落花ぼっち戊",934,460,1.52],
        ["落花ぼっち己",1170,409,1.43]])put(name,u,v,s,heading+u%28);
      put("干し網・端",140,-340,1.23,heading+90);
      put("干し網・仕分",265,-460,1.18,heading+83);
      put("干し網・横長",561,-474,1.31,heading+93);
      put("干し網・二面",632,-356,1.25,heading+88);
      put("干し網・広場",746,-460,1.29,heading+90);
      put("干し網・袋",981,-441,1.3,heading+97);
      put("干し網・籠",1115,-365,1.19,heading+84);
      put("干し網・巻端",1184,-475,1.25,heading+90);
      put("畝株・開花",84,323,1.1,heading+4);
      put("畝株・大葉",158,409,1.06,heading-9);
      put("畝株・端株",341,326,1.15,heading+13);
      put("畝株・分枝",414,423,1.08,heading+2);
      put("畝株・高葉",557,333,1.17,heading-8);
      put("畝株・豆根",610,492,1.08,heading+11);
      put("畝株・横張り",748,322,1.14,heading+6);
      put("畝株・乾葉",813,455,1.1,heading-4);
      put("畝株・黄花",888,333,1.16,heading+10);
      put("畝株・二茎",970,408,1.12,heading-11);
      put("畝株・伸枝",1121,337,1.18,heading+8);
      put("畝株・小株",1210,473,1.09,heading-2);
      put("畝株・収穫前",63,469,1.13,heading+16);
      put("畝株・茂り",385,484,1.11,heading-6);
      put("防風松・大枝",68,-523,1.17,heading+6);
      put("杉・円錐",145,-558,1.13,heading-11);
      put("コナラ・二冠",304,-534,1.15,heading+17);
      put("防風松・傾き",475,-556,1.1,heading-7);
      put("杉・細身",565,-545,1.2,heading+12);
      put("コナラ・高枝",640,-557,1.08,heading+3);
      put("防風松・横枝",916,-533,1.14,heading-14);
      put("杉・太幹",1013,-551,1.12,heading+8);
      put("防風松・双幹",1130,-550,1.16,heading-2);
      put("杉・叉",115,549,1.14,heading+13);
      put("コナラ・広枝",255,556,1.11,heading-9);
      put("防風松・片枝",500,553,1.13,heading+4);
      put("杉・若木",850,552,1.19,heading-5);
      put("コナラ・双木",1188,548,1.12,heading+16);
      return {...scene,terrain:ground,name:this.name,description:this.description,hasMotion:false,
        drawEnemyFort(ctx,x,y,scale){
          const size=scale*fortScale,frame=ctx.fortCut?document.createElement("canvas"):fortSprite;
          if(ctx.fortCut){
            renderer.drawStack(frame,fortVolume,heading,{removeBottom:Math.floor(fortVolume.count*ctx.fortCut.progress)});
            ctx.fortCut.stamped=true;
          }
          ctx.drawImage(frame,Math.round(x-fortVolume.frameHalf*size),Math.round(y-fortVolume.floor*size),
            Math.round(frame.width*size),Math.round(frame.height*size));
        }};
    }},36*fortScale));
})();
