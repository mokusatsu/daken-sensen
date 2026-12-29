"use strict";

(() => {
  const {box,oval,rod}=fieldShapes;
  const heading=battleArt.camera.heading,fortScale=1.48;
  const {noise}=createFieldTerrainGrid();
  const colors={street:"#aa9780",rut:"#8e7d68",edge:"#c2b59a",court:"#beaa88",soil:"#997a5d",
    grass:"#8faa72",bamboo:"#5d8863",shade:"#577a56",cliff:"#7a694e",step:"#b1a084"};
  const street=u=>14*Math.sin((u+35)/176)+.018*(u-650);
  const hillPath=v=>619+.27*(v+105)+24*Math.sin(v/139);
  const terrace=v=>{
    const d=Math.max(0,-v-305);
    return 3.5*Math.min(14,Math.floor(d/31)+(d>124?3:0)+(d>233?2:0));
  };
  function sample(u,v){
    const n=noise(u/111,v/85),f=noise(u/18,v/20),dv=v-street(u);
    let z=0,material=n>.6?"grass":n<.22?"soil":"court";
    if(Math.abs(dv)<41)material=Math.abs(dv)<30?f>.82?"rut":"street":"edge";
    else if(Math.abs(dv)<60)material="court";
    if(v< -305){
      z=terrace(v);
      material=n>.42?"bamboo":"shade";
      const d=-v-305;
      if(d>123&&d<143||d>232&&d<253)material="cliff";
    }
    if(v>310){
      const d=v-310;
      z=-3.5*Math.min(11,Math.floor(d/41)+(d>152?2:0));
      material=n>.49?"grass":"shade";
      if(d>150&&d<173)material="cliff";
    }
    const cross=Math.abs(u-hillPath(v));
    if(v< -72&&v> -690&&cross<26){
      material=cross<17?"step":"edge";
      z=v< -305?terrace(v):0;
    }
    if(v>278&&v<530&&Math.abs(u-1070)<23){material="street";z=v>310?-3.5*Math.min(9,Math.floor((v-310)/40)):0;}
    if(Math.abs(dv)<65)z=0;
    return {z,material};
  }
  const terrain={base:"land",color:colors.grass,floorColor:colors.street,colors,sample,features:[],
    walkableMaterials:new Set(Object.keys(colors)),
    build(renderer,camera){return bakeRegionalSurface(renderer,camera,this,406,20,[.72,.84,.94,1,1.09,1.18,1.28]);}};

  // 旧河原家は深い軒の黒褐色の茅屋根で、白壁と正面の濃い木部を覆う。
  const kawara=[box(0,-8,2,43,30,2,"ash"),box(-7,-9,13,37,25,11,"iv"),
    box(27,-6,10,13,16,8,"iv"),box(-7,20,11,37,3,10,"umber"),
    box(1,24,9,10,3,8,"charcoal"),box(0,29,1,10,7,1,"wood"),
    box(-7,-9,22,50,39,4,"charcoal"),box(-7,-9,26,48,36,3,"umber"),
    box(-7,-9,30,45,31,3,"charcoal"),box(-7,-9,34,42,26,3,"umber"),
    box(-7,-9,38,38,21,3,"charcoal"),box(-7,-9,42,34,16,3,"umber"),
    box(-7,-9,46,29,11,3,"charcoal"),box(-7,-9,49,21,6,2,"umber"),
    box(-7,-9,51,15,3,1,"charcoal"),
    box(7,32,17,17,10,2,"charcoal"),box(7,32,20,14,7,2,"umber"),
    box(0,27,20,10,2,2,"wood"),box(-31,8,14,1,10,5,"umber"),
    box(40,-7,12,1,8,6,"umber")];
  for(const x of [-32,-22,27,38])kawara.push(box(x,23,12,1,1,8,"charcoal"));
  for(const x of [-24,-13,21,33])kawara.push(box(x,-34,13,5,1,6,"umber"));
  // 旧但馬家は灰色の低い屋根の下に、細い柱と暗い板壁が続く。
  const tajima=[box(0,-8,2,47,28,2,"ash"),box(0,-11,12,45,25,10,"iv"),
    box(0,16,7,43,4,5,"umber"),box(-20,19,10,9,2,8,"charcoal"),
    box(14,18,11,7,2,8,"iv"),box(0,-9,23,54,34,3,"charcoal"),
    box(0,-9,27,50,31,3,"slate"),box(0,-9,31,47,25,3,"charcoal"),
    box(0,-9,34,44,18,2,"slate"),box(0,-9,37,40,9,2,"charcoal"),
    box(0,-38,12,30,1,6,"umber"),box(-46,-7,11,1,14,6,"umber")];
  for(const x of [-33,-15,6,29,41])tajima.push(box(x,19,10,1,1,7,"charcoal"));
  for(const y of [-27,-13,3,13])tajima.push(box(46,y,11,1,3,6,"umber"));
  const takei=[box(-7,-5,2,32,23,2,"ash"),box(-8,-6,13,31,21,11,"wood"),
    box(23,-17,10,14,15,8,"iv"),box(-8,18,10,9,2,8,"deep"),
    box(-8,-6,27,35,25,2,"ink"),box(-8,-6,31,32,20,2,"tea"),
    box(-8,-6,35,29,13,2,"tan"),box(-8,-6,38,23,7,2,"tea"),
    box(23,-17,20,17,17,2,"ink"),box(23,-17,25,14,11,2,"slate"),
    box(-21,-28,13,7,1,7,"sea"),box(27,0,10,6,1,5,"deep")];
  const kawaraWall=[box(-132,0,8,106,5,8,"clay"),box(132,0,8,106,5,8,"clay"),
    box(-132,1,16,108,6,2,"iv"),box(132,1,16,108,6,2,"iv"),
    box(-132,1,20,109,7,2,"ink"),box(132,1,20,109,7,2,"ink"),
    box(-132,1,23,106,6,2,"slate"),box(132,1,23,106,6,2,"slate"),
    box(-23,0,12,3,7,12,"wood"),box(23,0,12,3,7,12,"wood"),
    box(0,0,25,32,9,2,"ink"),box(0,0,29,30,7,2,"slate")];
  const tajimaWall=[box(-128,0,9,109,6,9,"clay"),box(128,0,9,109,6,9,"clay"),
    box(-128,1,20,109,7,2,"tea"),box(128,1,20,109,7,2,"tea"),
    box(-128,1,23,111,8,2,"slate"),box(128,1,23,111,8,2,"slate"),
    box(-18,0,12,4,8,12,"wood"),box(18,0,12,4,8,12,"wood"),
    box(0,0,25,26,10,2,"ink"),box(0,0,29,25,7,2,"tea")];
  for(const x of [-224,-193,-151,-96,-62,63,92,149,192,223])tajimaWall.push(box(x,7,12,2,1,7,"wood"));
  const southWall=[box(-117,0,7,95,5,7,"clay"),box(117,0,7,95,5,7,"clay"),
    box(-117,1,16,97,6,2,"iv"),box(117,1,16,97,6,2,"iv"),
    box(-117,1,20,98,6,2,"slate"),box(117,1,20,98,6,2,"slate"),
    box(-19,0,10,3,7,10,"wood"),box(19,0,10,3,7,10,"wood"),
    box(0,0,21,26,7,2,"tea")];
  const bambooFence=[rod(-112,0,0,-112,0,19,1.8,"wood"),rod(112,0,0,112,0,19,1.8,"wood"),
    rod(-113,0,17,113,0,17,1.3,"tan"),rod(-113,0,9,113,0,9,1.3,"tan"),
    box(-84,0,2,31,3,2,"wood"),box(78,0,2,35,3,2,"wood")];
  for(const x of [-105,-91,-76,-60,-45,-31,-16,16,31,47,62,78,94,106])
    bambooFence.push(rod(x,0,2,x,0,18,1.2,"wood"));
  const bamboo=[rod(-12,0,0,-15,0,79,2,"moss"),rod(0,-2,0,3,-2,93,2.7,"lime"),
    rod(13,3,0,15,3,83,1.8,"moss"),rod(-14,0,58,-29,3,69,.9,"lime"),
    rod(3,-2,65,25,0,79,1,"moss"),rod(15,3,55,30,4,66,.8,"lime"),
    oval(-28,4,68,16,7,4,"moss"),oval(24,0,78,15,7,4,"lime"),
    oval(0,0,96,17,8,4,"moss")];
  const bambooArch=[rod(-13,-2,0,-17,-2,85,2.2,"lime"),rod(0,1,0,5,1,100,2.4,"moss"),
    rod(15,-1,0,17,-1,73,1.9,"lime"),rod(-17,-2,69,-39,-1,74,.9,"moss"),
    rod(5,1,72,29,2,91,.9,"lime"),rod(17,-1,59,37,1,64,.8,"moss"),
    oval(-35,-1,76,15,7,4,"lime"),oval(28,2,91,19,8,4,"moss"),
    oval(5,1,104,16,8,4,"lime")];
  const bambooDense=[rod(-17,1,0,-13,1,70,2.5,"moss"),rod(-3,-2,0,-5,-2,92,2,"lime"),
    rod(8,1,0,12,1,80,2.6,"moss"),rod(21,3,0,18,3,97,1.9,"lime"),
    rod(-5,-2,62,-31,0,68,1,"moss"),rod(12,1,63,34,2,72,1,"lime"),
    oval(-30,0,68,16,8,5,"moss"),oval(34,3,72,17,8,5,"lime"),
    oval(-5,-2,95,16,8,4,"lime"),oval(20,3,100,15,7,4,"moss")];
  const bambooSlope=[rod(-11,0,0,-14,0,82,1.9,"lime"),rod(4,2,0,7,2,106,2.6,"moss"),
    rod(18,-1,0,22,-1,91,1.8,"lime"),rod(-14,0,65,-37,1,80,.9,"moss"),
    rod(7,2,76,31,4,85,.9,"lime"),oval(-34,1,81,16,7,4,"moss"),
    oval(31,3,87,18,7,4,"lime"),oval(7,2,108,18,8,4,"moss")];
  const cedar=[rod(0,0,0,0,0,43,3,"wood"),rod(0,0,26,-15,2,39,1.6,"wood"),
    oval(-13,2,43,13,12,11,"moss"),oval(12,-2,48,14,12,10,"lime"),
    oval(0,0,57,15,12,9,"moss")];
  const lantern=[box(0,0,2,7,7,2,"ash"),rod(0,0,2,0,0,17,1.7,"ash"),
    box(0,0,20,7,7,4,"iv"),box(0,0,25,9,8,2,"slate")];
  registerRegionalField(withJapanFortEntrance({country:"chiba",id:18,key:"sakura",place:"佐倉市",
    name:"武家屋敷通りと竹林のひよどり坂",site:"宮小路町の旧河原家・旧但馬家・旧武居家住宅からひよどり坂",
    landmark:"土塁と生垣の通り、白壁と茅葺きの旧河原家、曲がる竹林の坂",
    description:"土塁と生垣が続く通りには、佐倉藩士が暮らした武家屋敷が並びます。そばのひよどり坂を下りると、曲がる道の両側に青い竹林が広がります。",
    sources:[["佐倉市｜公開されている三棟の武家屋敷と土塁","https://www.city.sakura.lg.jp/soshiki/bunkaka/bunkazai/sisetsu/buke/3032.html"],
      ["佐倉市｜ひよどり坂の竹林と曲がる道・竹垣","https://www.city.sakura.lg.jp/soshiki/sakuranomiryoku/1/3599.html"],
      ["佐倉市｜旧河原家と旧但馬家の壁・玄関の違い","https://www.city.sakura.lg.jp/material/files/group/1/bukeyashiki_worksheet2.pdf#page=4"],
      ["佐倉市文化財｜旧河原家など三棟の由来","https://www.city.sakura.lg.jp/soshiki/bunkaka/bunkazai/sakurabunkazai/genre/3413.html"]],
    terrain,fort:kawara,fortScale,
    build(art,{renderer,model,stamp,sceneryFrame}){
      const ground=terrain.build(renderer,art.camera),scene=createFieldScenery(ground,sceneryFrame,colors.grass,art.camera.pitch);
      for(const [name,shape] of [["旧河原家住宅",kawara],["旧但馬家住宅",tajima],["旧武居家住宅",takei],
        ["河原家土塀",kawaraWall],["但馬家土塀",tajimaWall],["通りの土塀",southWall],
        ["長竹垣",bambooFence],["竹の群A",bamboo],["竹の群B",bambooArch],
        ["竹の群C",bambooDense],["竹の群D",bambooSlope],["杉",cedar],["石灯籠",lantern]])model(name,shape);
      const put=(name,u,v,s=1,a=heading)=>scene.place(name,u,v,s,a);
      put("旧但馬家住宅",354,-417,1.29,heading+90);
      put("旧武居家住宅",912,-417,1.34,heading+90);
      put("河原家土塀",310,-282,1.03,heading+90);
      put("但馬家土塀",930,-285,1.03,heading+90);
      put("通りの土塀",276,281,1.04,heading+90);
      put("長竹垣",831,278,1.08,heading+90);
      for(const [name,u,v,s] of [["竹の群A",86,-391,1.12],["竹の群B",188,-427,1.02],
        ["竹の群C",241,-527,1.06],["竹の群D",454,-486,1.1],["竹の群B",502,-577,1.07],
        ["竹の群A",613,-425,1.16],["竹の群D",704,-552,1.04],["竹の群C",782,-484,1.07],
        ["竹の群B",1048,-447,1.13],["竹の群A",1146,-502,1.06],["竹の群D",1206,-585,1.12],
        ["竹の群C",122,-614,1.09],["竹の群A",387,-620,1.03],["竹の群B",648,-641,1.1],
        ["竹の群C",887,-637,1.06],["竹の群D",1102,-644,1.08],
        ["竹の群C",124,449,1.11],["竹の群A",233,507,1.06],["竹の群D",361,463,1.12],
        ["竹の群B",482,533,1.02],["竹の群C",584,457,1.13],["竹の群A",684,529,1.09],
        ["竹の群B",799,474,1.14],["竹の群D",913,534,1.06],["竹の群A",1030,466,1.1],
        ["竹の群C",1150,540,1.07],["竹の群B",26,580,1.04],["竹の群D",744,632,1.13],
        ["竹の群C",1129,624,1.08]])put(name,u,v,s,heading+u%29);
      for(const [u,v] of [[30,-590],[304,-613],[925,-643],[1112,-624],[1195,528],[404,572],[180,545]])put("杉",u,v,1.2,heading);
      for(const [u,v] of [[249,-353],[418,-353],[852,-355],[1042,-357]])put("石灯籠",u,v,.94);
      return {...scene,terrain:ground,name:this.name,description:this.description,hasMotion:false,
        drawEnemyFort(ctx,x,y,scale){stamp(ctx,"旧河原家住宅",x,y,scale*fortScale);}};
    }},40*fortScale));
})();
