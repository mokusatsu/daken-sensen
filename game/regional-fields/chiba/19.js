"use strict";

(() => {
  const {box,oval,rod}=fieldShapes;
  const heading=battleArt.camera.heading,fortScale=1.36;
  const {noise}=createFieldTerrainGrid();
  const colors={court:"#b5a795",drive:"#998b78",edge:"#c8bba5",joint:"#908576",yard:"#c3b393",lawn:"#90ad77",
    grove:"#658660",shade:"#537858",soil:"#9e8065",orchard:"#86a36a",field:"#af9c76"};
  const lane=u=>12*Math.sin((u+120)/176);
  // 主屋の門前は石敷き。見学路は前蔵の土間から仕込場へ折れ、荷車の通路は瓶詰め工場の軒下で広がる。
  function breweryCourt(u,v){
    if(v<0){
      const gate=Math.abs(u-415);
      if(gate<24||gate<88&&v<-159&&v>-237)
        return v>-235&&v<-90&&(Math.floor(-v)%19<3||Math.floor(u+(Math.floor(v/19)%2)*13)%29<2)?"joint":"court";
      if(v<-242&&v>-409&&gate<113)return "yard";
      if(Math.abs(u-733)<15+12*Math.exp(-((v+392)**2)/3300))return "edge";
      if(v<-308&&v>-338&&u>732&&u<1057)return "edge";
      if(Math.abs(u-1057)<28+(v<-300?34:0))return "court";
    }else{
      if(v>306&&u>271&&u<480)return "yard";
      if(Math.abs(u-363)<17)return "court";
      if(Math.abs(u-686)<22||v>325&&u>550&&u<805)return "court";
      if(v>381&&v<409&&u>433&&u<660)return "joint";
      if(Math.abs(u-1007)<31+Math.max(0,v-173)*.24)return "yard";
    }
  }
  function sample(u,v){
    const n=noise(u/112,v/89),dv=v-lane(u);
    let z=0,material=n>.56?"lawn":"soil";
    if(Math.abs(dv)<54)material=Math.abs(dv)<41?"drive":"edge";
    else if(Math.abs(dv)<340)material=n>.58?"orchard":n<.3?"shade":"lawn";
    if(v< -342){
      material=n>.5?"grove":"lawn";
      if(v< -500)z=3.5*Math.min(10,Math.floor((-v-500)/42));
    }
    if(v>345){
      material=n>.55?"orchard":"field";
      if(v>524)z=-3.5*Math.min(8,Math.floor((v-524)/43));
    }
    if(Math.abs(dv)>42&&v>-455&&v<457)material=breweryCourt(u,v)??material;
    if(Math.abs(dv)<65)z=0;
    return {z,material};
  }
  const terrain={base:"land",color:colors.lawn,floorColor:colors.court,colors,sample,features:[],
    walkableMaterials:new Set(Object.keys(colors)),
    build(renderer,camera){return bakeRegionalSurface(renderer,camera,this,405,19,[.72,.84,.94,1,1.08,1.18,1.28]);}};

  // 移築後の瓦屋根。横棟と入口側に張り出す旧馬屋の棟が直角に交わる。
  const magari=[
    box(-23,-43,2,42,18,2,"ash"),box(-23,-42,13,39,16,11,"wood"),
    box(27,0,2,17,39,2,"ash"),box(27,0,14,16,37,12,"iv"),
    // 横棟は軒を深くし、奥行きだけを絞って長い棟線を残す。
    box(-23,-42,25,47,23,3,"ink"),box(-23,-42,29,46,20,2,"slate"),
    box(-23,-42,33,45,15,2,"steel"),box(-23,-42,37,44,10,2,"slate"),
    box(-23,-42,41,42,4,2,"deep"),
    rod(-67,-42,44,21,-42,44,1.6,"tea"),
    rod(-70,-19,25,-70,-42,43,1.5,"wood"),
    rod(24,-19,25,24,-42,43,1.5,"wood"),
    // 馬屋側は南北の棟線。屋根の向きと高さで交差を見せる。
    box(27,0,28,23,44,3,"ink"),box(27,0,32,20,43,2,"slate"),
    box(27,0,36,15,42,2,"steel"),box(27,0,40,10,41,2,"slate"),
    box(27,0,44,4,40,2,"deep"),rod(27,40,47,27,-40,47,1.7,"tea"),
    rod(5,-36,28,27,-36,46,1.5,"wood"),rod(49,-36,28,27,-36,46,1.5,"wood"),
    // 内角に面した土間と格子戸。前庭側の妻面は白壁に梁を渡す。
    box(-23,-25,13,35,2,10,"deep"),box(-17,-17,2,18,10,2,"ash"),
    box(-17,-21,21,19,5,1,"wood"),box(-17,-17,16,12,1,4,"sea"),
    box(-17,-16,15,1,1,4,"deep"),box(27,38,15,16,1,11,"iv"),
    box(27,39,12,10,1,9,"deep"),box(27,40,22,17,1,1,"wood"),
    box(27,40,6,16,1,2,"wood"),box(27,39,28,12,1,2,"wood")];
  for(const x of [-56,-50,-44,-38,-32,-3,4])magari.push(box(x,-23,13,1,1,10,"tea"));
  for(const x of [12,19,27,35,42])magari.push(box(x,40,14,1,1,11,"wood"));
  for(const y of [-27,-15,-3,9,21])magari.push(box(44,y,13,1,4,7,"sea"),box(44,y+5,14,1,1,11,"wood"));
  const mainHouse=[box(-11,-7,2,36,26,2,"ash"),box(-12,-9,13,35,24,11,"iv"),
    box(29,-19,17,16,15,17,"wood"),box(-12,-9,26,40,30,2,"ink"),
    box(-12,-9,31,38,25,2,"slate"),box(-12,-9,36,34,18,2,"tea"),
    box(-12,-9,40,28,11,2,"slate"),box(29,-19,35,19,19,2,"ink"),
    box(29,-19,39,16,13,2,"tea"),box(-11,18,10,10,2,9,"deep"),
    box(-10,23,22,16,9,2,"ink"),box(-10,24,25,14,7,2,"slate"),
    box(0,-34,13,12,1,7,"sea"),box(46,-17,17,1,9,8,"sea")];
  for(const x of [-36,-26,7,16])mainHouse.push(box(x,18,13,1,1,8,"wood"));
  const kinoeStore=[box(-26,-9,2,29,25,2,"ash"),box(-26,-10,12,27,23,10,"wood"),
    box(-26,-10,25,31,26,2,"ink"),box(-26,-10,30,29,21,2,"slate"),
    box(-26,-10,34,27,15,2,"tea"),box(-26,-10,38,22,8,2,"slate"),
    box(28,-19,2,19,19,2,"ash"),box(28,-19,21,18,18,19,"iv"),
    box(28,-19,42,21,21,2,"ink"),box(28,-19,46,19,15,2,"slate"),
    box(28,-19,50,15,8,2,"tea"),box(28,0,10,8,2,8,"deep"),
    box(-26,16,10,8,2,8,"deep"),box(28,-40,30,8,1,7,"sea"),
    box(50,-18,30,1,7,8,"sea")];
  for(const x of [-35,-22,-8])kinoeStore.push(box(x,16,13,1,1,6,"wood"));
  for(const x of [16,39])kinoeStore.push(box(x,1,31,5,1,7,"sea"));
  const meijiStore=[box(0,-9,2,44,27,2,"ash"),box(0,-9,20,42,25,18,"iv"),
    box(0,16,9,21,4,7,"wood"),box(0,17,9,11,2,8,"deep"),
    box(0,-9,39,47,29,3,"ink"),box(0,-9,44,44,23,2,"steel"),
    box(0,-9,48,40,17,2,"slate"),box(0,-9,52,34,10,2,"steel"),
    box(0,23,24,20,8,2,"ink"),box(0,24,27,18,6,2,"steel"),
    box(-34,17,31,7,1,8,"sea"),box(34,17,31,7,1,8,"sea"),
    box(0,-35,30,15,1,8,"sea")];
  for(const x of [-37,-23,22,37])meijiStore.push(box(x,17,22,2,1,7,"wood"));
  const frontStore=[box(0,-5,2,20,17,2,"ash"),box(0,-5,18,18,15,16,"iv"),
    box(0,-5,9,19,16,7,"wood"),box(0,-5,36,22,19,2,"ink"),
    box(0,-5,40,20,14,2,"slate"),box(0,-5,44,17,8,2,"tea"),
    box(0,13,10,7,2,9,"deep"),box(0,15,24,17,6,2,"slate"),
    box(-9,13,28,5,1,5,"sea"),box(9,13,28,5,1,5,"sea"),
    box(20,-5,25,1,5,8,"sea")];
  const blueBerry=[oval(-8,0,7,11,9,7,"moss"),oval(7,-2,9,12,9,8,"lime"),
    oval(-1,4,12,12,9,7,"moss")];
  const cedar=[rod(0,0,0,1,0,42,3,"wood"),oval(0,0,46,17,14,16,"moss"),
    oval(-4,0,59,13,11,8,"lime")];
  const barrel=[oval(0,0,8,11,10,8,"wood"),oval(0,0,16,12,11,2,"tan"),
    oval(0,0,2,12,11,2,"tea"),rod(-10,0,8,10,0,8,1.1,"slate")];
  const mainWall=[box(-116,0,8,91,5,8,"iv"),box(116,0,8,91,5,8,"iv"),
    box(-116,0,18,93,6,2,"ink"),box(116,0,18,93,6,2,"ink"),
    box(-116,0,21,92,5,2,"slate"),box(116,0,21,92,5,2,"slate"),
    box(-20,0,11,3,6,11,"wood"),box(20,0,11,3,6,11,"wood"),
    box(0,0,23,29,8,2,"ink"),box(0,0,27,27,5,2,"slate")];
  const workWall=[box(0,0,8,185,5,8,"iv"),box(0,0,18,187,6,2,"ink"),
    box(0,0,21,185,5,2,"steel"),box(-119,6,12,3,1,7,"wood"),
    box(-45,6,12,3,1,7,"wood"),box(44,6,12,3,1,7,"wood"),
    box(127,6,12,3,1,7,"wood")];
  const visitorWall=[box(-101,0,7,79,5,7,"clay"),box(101,0,7,79,5,7,"clay"),
    box(-101,0,16,81,6,2,"ink"),box(101,0,16,81,6,2,"ink"),
    box(-101,0,19,79,5,2,"tea"),box(101,0,19,79,5,2,"tea"),
    box(-18,0,11,3,6,11,"wood"),box(18,0,11,3,6,11,"wood"),
    box(0,0,24,25,7,2,"slate")];
  const bottlingHall=[box(0,-7,3,44,25,3,"ash"),box(0,-7,19,42,23,16,"iv"),
    box(0,-7,37,47,28,2,"ink"),box(0,-7,42,45,22,2,"steel"),
    box(0,-7,46,41,15,2,"slate"),box(0,20,12,20,3,11,"deep"),
    box(0,25,27,24,12,2,"ink"),box(0,25,30,22,10,2,"steel"),
    box(-31,19,17,9,1,8,"sea"),box(31,19,17,9,1,8,"sea"),
    box(0,-34,19,24,1,9,"sea"),box(44,-8,19,1,11,9,"sea")];
  const visitorCenter=[box(-10,-4,3,29,20,3,"ash"),box(-10,-4,14,27,18,11,"wood"),
    box(20,-13,12,14,13,9,"iv"),box(-10,-4,27,31,22,2,"ink"),
    box(-10,-4,32,29,16,2,"tea"),box(-10,-4,36,25,9,2,"slate"),
    box(20,-13,22,17,16,2,"ink"),box(20,-13,27,14,10,2,"slate"),
    box(-10,14,11,9,2,8,"deep"),box(19,0,11,7,1,6,"sea"),
    box(-25,-23,13,8,1,7,"sea")];
  const caskStand=[box(0,0,3,34,13,3,"wood"),oval(-20,0,15,10,10,11,"tea"),
    oval(1,0,15,11,10,11,"wood"),oval(22,0,15,10,10,11,"tea"),
    oval(-20,0,25,10,10,2,"tan"),oval(1,0,25,11,10,2,"tan"),
    oval(22,0,25,10,10,2,"tan"),rod(-30,0,14,32,0,14,1.3,"slate")];
  const gardenTree=[rod(0,0,0,0,0,39,3,"wood"),rod(0,0,24,-17,2,43,1.6,"wood"),
    oval(-16,3,44,19,15,11,"moss"),oval(15,-2,48,17,13,9,"lime"),
    oval(0,0,56,17,13,9,"moss")];
  const flowerBed=[box(0,0,2,27,10,2,"wood"),oval(-17,0,7,9,8,5,"lime"),
    oval(4,0,9,11,8,6,"pink"),oval(20,0,7,7,7,4,"gold")];
  registerRegionalField(withJapanFortEntrance({country:"chiba",id:19,key:"shisui",place:"酒々井町",
    name:"飯沼本家のまがり家と酒蔵の庭",site:"酒々井町馬橋の飯沼本家、まがり家・主屋・甲子蔵・明治蔵",
    landmark:"入口側へ瓦屋根が張り出すまがり家、東向きの主屋、西向きの甲子蔵、大きな明治蔵",
    description:"木々に囲まれた飯沼本家では、鍵型のまがり家と形の違う酒蔵を見て歩けます。庭を進むと、長く住み継がれた主屋や大きな蔵が見えてきます。",
    sources:[["飯沼本家｜敷地案内図と各施設","https://www.iinumahonke.co.jp/"],
      ["飯沼本家｜まがり家の移築と酒蔵見学","https://www.iinumahonke.co.jp/sakagura/tour"],
      ["文化遺産オンライン｜主屋の東向き・瓦屋根と増築","https://online.bunka.go.jp/heritages/detail/289973"],
      ["文化遺産オンライン｜甲子蔵の西向きと外壁","https://online.bunka.go.jp/heritages/detail/223147"],
      ["文化遺産オンライン｜明治蔵の南向きと大きな切妻屋根","https://online.bunka.go.jp/heritages/detail/286286"],
      ["酒々井町｜酒蔵と移築されたまがり家","https://www.town.shisui.chiba.jp/docs/2014021804927/index.html"]],
    terrain,fort:magari,fortScale,
    build(art,{renderer,model,sceneryFrame}){
      const ground=terrain.build(renderer,art.camera),scene=createFieldScenery(ground,sceneryFrame,colors.lawn,art.camera.pitch);
      const fortVolume=renderer.sculpt(magari.join(";"),1,1,{radius:122,height:64});
      const fortSprite=document.createElement("canvas");
      renderer.drawStack(fortSprite,fortVolume,heading);
      for(const [name,shape] of [["飯沼本家主屋",mainHouse],["甲子蔵",kinoeStore],
        ["明治蔵",meijiStore],["前蔵",frontStore],["瓶詰め工場",bottlingHall],
        ["見学案内所",visitorCenter],["主屋の門塀",mainWall],["蔵の背面塀",workWall],
        ["前蔵の門塀",visitorWall],["樽置場",caskStand],["酒樽",barrel],
        ["庭木",gardenTree],["花壇",flowerBed],["ブルーベリー",blueBerry],["杉",cedar]])model(name,shape);
      const put=(name,u,v,s=1,a=heading)=>scene.place(name,u,v,s,a);
      put("飯沼本家主屋",415,-350,1.59,heading+90);
      put("甲子蔵",686,446,1.64,heading-90);
      put("明治蔵",1057,-450,1.72,heading+90);
      put("前蔵",363,449,1.52,heading-90);
      put("見学案内所",733,-439,1.48,heading+90);
      put("瓶詰め工場",1007,376,1.49,heading-90);
      put("主屋の門塀",414,-246,1.03,heading+90);
      put("蔵の背面塀",866,-525,1.03,heading+90);
      put("前蔵の門塀",366,335,1.04,heading+90);
      put("樽置場",1114,330,1.16,heading+90);
      for(const [u,v,s] of [[108,459,1.16],[544,540,1.12],[609,544,1.18],
        [773,536,1.11],[947,546,1.15],[1160,529,1.13]])put("ブルーベリー",u,v,s,heading+u%45);
      for(const [u,v,s] of [[95,-556,1.13],[257,-579,1.21],[509,-573,1.14],[627,-580,1.18],
        [1182,-573,1.13],[38,611,1.2],[219,615,1.14],[1043,637,1.2]])put("杉",u,v,s,heading+u%32);
      for(const [u,v] of [[841,321],[889,286],[952,331],[1071,291]])put("酒樽",u,v,1.08,heading+90);
      for(const [u,v,s] of [[85,-385,1.12],[672,-595,1.2],[1207,-417,1.16],
        [125,527,1.09],[842,589,1.15],[1204,547,1.13]])put("庭木",u,v,s,heading+u%36);
      for(const [u,v] of [[153,-283],[551,298],[626,-281],[1167,-291],[808,298]])
        put("花壇",u,v,1.05,heading+90);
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
    }},42*fortScale));
})();
