"use strict";

(() => {
  const {box,oval,rod,taper}=fieldShapes;
  const heading=battleArt.camera.heading,fortScale=1.42;
  const {noise}=createFieldTerrainGrid();
  const colors={drive:"#9e987f",driveEdge:"#c3bba2",gravel:"#c4b49a",pathEdge:"#908871",
    lawn:"#89a86e",lawnLit:"#abc280",lawnShade:"#668d64",earth:"#8c7b64",leaf:"#617f58",
    bamboo:"#6b946b",stone:"#aaa997",blossom:"#9db78d",bed:"#718e61"};
  const lane=u=>8*Math.sin(u/184)+5*Math.sin((u-420)/91);
  const gardenLoop=u=>298+43*Math.sin((u-100)/167)+12*Math.sin(u/51);
  const backWalk=u=>-283-24*Math.sin(u/186);
  function sample(u,v){
    const n=noise(u/96,v/87),f=noise(u/19,v/18),dv=v-lane(u);
    let material=n>.58?"lawnLit":n<.29?"lawnShade":"lawn",z=0;
    if(v>230){
      const sweep=Math.sin(u/77+v/101);
      material=n>.52?"lawnLit":sweep>.36?"bed":"lawn";
      if(v>400)z=3.5*Math.min(5,Math.floor((v-400+12*Math.sin(u/79))/67));
      const hill=Math.hypot((u-344)/217,(v-554)/139);
      if(hill<1.08){
        z=Math.max(z,3.5*Math.ceil(Math.max(0,1-hill)*5));
        material=hill>.78?"earth":n>.39?"lawnShade":"bed";
      }
      if(Math.abs(v-gardenLoop(u))<20)material=Math.abs(v-gardenLoop(u))<14?"gravel":"pathEdge";
    }
    if(v< -228){
      material=n>.55?"bamboo":n<.24?"leaf":"lawnShade";
      if(v< -448)z=3.5*Math.min(6,Math.floor((-v-448+9*Math.sin(u/75))/54));
      if(Math.abs(v-backWalk(u))<15)material="gravel";
    }
    // 正門の砂利道、庭の回遊路、石蔵へ抜ける裏道を連続させる。
    if(Math.abs(dv)<44){material=Math.abs(dv)<34?"drive":"driveEdge";z=0;}
    if(u>235&&u<266&&v>34&&v<gardenLoop(u)+17){material="gravel";z=0;}
    if(u>544&&u<570&&v>gardenLoop(u)-7&&v<481)material="gravel";
    if(u>406&&u<434&&v< -36&&v>backWalk(u)-16){material="gravel";z=0;}
    if(u>910&&u<936&&v< -38&&v>backWalk(u)-16){material="gravel";z=0;}
    if(u>669&&u<808&&v< -290&&v> -405){material=f>.65?"stone":"gravel";z=0;}
    if(u>510&&u<641&&v>365&&v<494){material=n>.63?"stone":"gravel";z=0;}
    if(Math.abs(dv)<188)z=0;
    return {z,material};
  }
  const terrain={base:"land",color:colors.lawn,floorColor:colors.drive,colors,sample,features:[],
    walkableMaterials:new Set(Object.keys(colors)),
    build(renderer,camera){return bakeRegionalSurface(renderer,camera,this,404,19,[.72,.84,.94,1,1.08,1.18,1.28]);}};

  // 主屋は庭へ横に伸びる平屋の棟を、奥の小さな棟とずらしてつなぐ。
  const villa=[
    box(-25,-3,2,41,15,2,"ash"),box(30,7,2,35,15,2,"ash"),
    box(19,-25,2,20,12,2,"ash"),
    box(-25,-3,13,39,13,10,"deep"),box(30,7,13,33,13,10,"deep"),
    box(19,-25,13,18,10,10,"wood"),
    box(-25,12,4,38,4,2,"wood"),box(28,22,4,32,4,2,"wood"),
    box(-25,15,7,39,2,2,"ink"),box(28,25,7,33,2,2,"ink"),
    box(-25,13,20,39,1,2,"wood"),box(30,23,20,33,1,2,"wood"),
    box(-49,13,14,8,1,6,"steel"),box(-27,13,14,9,1,6,"steel"),
    box(-5,13,14,8,1,6,"steel"),box(11,23,14,7,1,6,"steel"),
    box(31,23,14,8,1,6,"steel"),box(53,23,14,7,1,6,"steel"),
    box(-49,14,18,7,1,1,"ash"),box(-5,14,18,7,1,1,"ash"),
    box(31,24,18,7,1,1,"ash"),
    box(-38,13,14,1,2,8,"wood"),box(-16,13,14,1,2,8,"wood"),
    box(1,22,14,1,2,8,"wood"),box(21,23,14,1,2,8,"wood"),
    box(43,23,14,1,2,8,"wood"),box(63,22,14,1,2,8,"wood"),
    box(24,27,2,9,4,1,"ash"),box(24,24,11,5,2,9,"ink"),
    box(24,26,16,3,1,5,"tea"),
    box(-25,-3,24,45,19,1,"ink"),box(-25,-3,25,44,18,1,"slate"),
    box(-25,-3,26,43,15,1,"steel"),box(-25,-3,27,42,12,1,"slate"),
    box(-25,-3,28,41,9,1,"slate"),box(-25,-3,29,39,6,1,"steel"),
    box(-25,-3,30,34,2,1,"ink"),
    box(30,7,24,39,19,1,"ink"),box(30,7,25,38,18,1,"slate"),
    box(30,7,26,37,15,1,"steel"),box(30,7,27,36,12,1,"slate"),
    box(30,7,28,35,9,1,"slate"),box(30,7,29,33,6,1,"steel"),
    box(30,7,30,29,2,1,"ink"),
    box(19,-25,24,22,14,1,"ink"),box(19,-25,25,21,13,1,"slate"),
    box(19,-25,26,20,10,1,"steel"),box(19,-25,27,18,7,1,"slate"),
    box(19,-25,28,15,3,1,"ink")];
  const stoneStore=[
    box(0,0,2,22,18,2,"slate"),box(0,0,18,20,16,16,"ash"),
    box(0,17,18,18,1,14,"iv"),box(-20,0,18,1,15,14,"iv"),
    box(0,18,8,18,1,1,"steel"),box(0,18,15,18,1,1,"steel"),
    box(0,18,23,18,1,1,"steel"),box(0,18,29,18,1,1,"steel"),
    box(-13,18,11,1,1,3,"ash"),box(12,18,19,1,1,3,"ash"),
    box(-6,18,26,1,1,2,"ash"),box(17,18,26,1,1,2,"ash"),
    box(0,19,14,6,2,11,"deep"),box(0,21,17,4,1,8,"ink"),
    box(0,22,5,8,3,2,"ash"),
    box(0,0,34,24,21,2,"ink"),box(0,0,36,23,19,1,"slate"),
    box(0,0,38,22,15,1,"slate"),box(0,0,40,21,11,1,"steel"),
    box(0,0,42,20,7,1,"slate"),box(0,0,44,18,3,1,"ink")];
  const gardenPavilion=[
    box(0,0,2,24,16,2,"ash"),box(0,0,12,22,14,10,"iv"),
    box(0,15,6,21,2,4,"deep"),box(0,16,16,17,1,6,"steel"),
    box(-20,0,7,2,14,5,"wood"),box(20,0,7,2,14,5,"wood"),
    box(-12,17,16,1,1,7,"wood"),box(0,17,16,1,1,7,"wood"),
    box(12,17,16,1,1,7,"wood"),box(0,17,22,20,1,1,"wood"),
    box(0,19,3,14,3,1,"ash"),
    box(0,0,24,29,22,1,"ink"),box(0,0,26,27,20,1,"tea"),
    box(0,0,28,25,17,1,"ash"),box(0,0,30,22,13,1,"tea"),
    box(0,0,32,18,8,1,"ash"),box(0,0,34,14,3,1,"ink")];
  const gardenGate=[box(-21,0,12,4,5,12,"wood"),box(21,0,12,4,5,12,"wood"),
    box(0,0,26,28,7,2,"ink"),box(0,0,29,26,5,2,"slate"),
    box(-21,0,3,6,7,3,"ash"),box(21,0,3,6,7,3,"ash"),
    box(0,-3,18,18,2,4,"tea")];
  const cedarA=[rod(0,0,0,-3,0,39,3.8,"wood"),oval(-7,0,27,23,18,17,"moss"),
    oval(3,0,46,22,17,17,"lime"),oval(-4,0,63,18,14,13,"moss")];
  const maple=[rod(0,0,0,3,0,38,3.3,"wood"),rod(3,0,24,-27,4,46,2,"wood"),
    rod(3,0,27,24,-3,44,2,"wood"),oval(-28,4,46,23,15,11,"moss"),
    oval(23,-3,48,24,16,12,"lime"),oval(2,0,57,21,16,11,"moss")];
  const bambooStand=[rod(-14,0,0,-14,0,63,2.2,"wood"),rod(2,4,0,2,4,75,2,"wood"),
    rod(16,-4,0,16,-4,57,1.8,"wood"),oval(-16,1,61,15,10,15,"lime"),
    oval(4,4,76,14,11,13,"moss"),oval(18,-4,58,15,10,14,"lime")];
  const azalea=[oval(-13,0,7,17,12,7,"moss"),oval(8,4,11,15,12,9,"lime"),
    oval(0,-6,15,15,10,7,"moss"),oval(-11,1,15,4,4,2,"gold"),
    oval(12,0,16,4,4,2,"iv")];
  const hydrangea=[oval(-11,2,11,14,11,8,"moss"),oval(11,-1,12,15,11,8,"lime"),
    oval(-13,4,21,5,5,3,"sea"),oval(-3,-4,23,5,4,3,"iv"),
    oval(10,1,24,6,5,3,"sea"),oval(20,-2,19,4,4,2,"iv")];
  const lantern=[box(0,0,3,7,7,3,"ash"),rod(0,0,4,0,0,19,2.5,"ash"),
    box(0,0,22,9,8,3,"ash"),box(0,0,26,7,6,3,"iv"),
    box(0,0,30,11,9,2,"slate"),box(0,0,34,6,5,2,"slate")];
  const mossRock=[oval(-11,0,5,17,11,7,"ash"),oval(12,2,4,11,9,5,"slate"),
    oval(-12,1,11,11,7,3,"moss")];
  const gardenBench=[box(0,0,12,17,6,2,"wood"),box(0,-5,20,17,2,7,"wood"),
    rod(-13,0,0,-13,0,11,2,"steel"),rod(13,0,0,13,0,11,2,"steel")];
  const oldPine=[rod(0,0,0,-4,0,36,4.5,"wood"),rod(-4,0,29,-29,4,43,2.6,"wood"),
    rod(-4,0,32,27,-4,45,2.4,"wood"),oval(-29,4,47,25,12,8,"moss"),
    oval(27,-4,48,27,13,8,"lime"),oval(-4,0,55,31,15,9,"moss")];
  const camelliaGrove=[rod(-20,3,0,-22,3,27,2.5,"wood"),rod(16,-3,0,17,-3,31,2.8,"wood"),
    oval(-25,4,30,25,19,16,"moss"),oval(20,-4,34,24,19,16,"lime"),
    oval(-3,1,45,22,18,12,"moss"),oval(-25,10,43,4,4,3,"red"),
    oval(19,1,44,4,4,3,"red")];
  const longHydrangea=[oval(-25,2,12,15,12,8,"moss"),oval(-8,-5,13,17,11,9,"lime"),
    oval(12,4,11,18,12,9,"moss"),oval(28,-2,12,14,11,8,"lime"),
    oval(-27,5,24,7,5,3,"sea"),oval(-12,-5,26,7,5,3,"iv"),
    oval(7,3,24,7,6,3,"sea"),oval(27,-2,25,6,5,3,"iv")];

  registerRegionalField(withJapanFortEntrance({country:"chiba",id:21,key:"tomisato",place:"富里市",
    name:"旧岩崎家末廣別邸の庭園",site:"富里市七栄・旧岩崎久彌末廣農場別邸公園",
    landmark:"横に伸びる灰瓦と木造の主屋、ガラス障子の東屋、石蔵、アジサイの園路",
    description:"末廣農場に建てられた平屋の別邸を、緑の庭が包む。園路にはアジサイが咲き、木立の向こうに東屋と石蔵が見える。",
    sources:[["富里市｜主屋・東屋・石蔵の建築形状","https://www.city.tomisato.lg.jp/0000009608.html"],
      ["富里市｜別邸公園の園路、アジサイ、庭園","https://www.city.tomisato.lg.jp/0000013134.html"],
      ["富里市｜末廣農場と登録文化財の由来","https://www.city.tomisato.lg.jp/0000011787.html"],
      ["富里市議会｜公開された主屋の外観写真","https://www.city.tomisato.lg.jp/cmsfiles/contents/0000016/16466/tomisatogikai227.pdf#page=1"]],
    terrain,fort:villa,fortScale,
    build(art,{renderer,model,sceneryFrame}){
      const ground=terrain.build(renderer,art.camera),scene=createFieldScenery(ground,sceneryFrame,colors.lawn,art.camera.pitch);
      const volume=renderer.sculpt(villa.join(";"),1,1,{radius:72,height:80});
      const canvas=document.createElement("canvas");renderer.drawStack(canvas,volume,heading);
      for(const [name,parts] of [["stone-store",stoneStore],["garden-pavilion",gardenPavilion],
        ["garden-gate",gardenGate],["cedar",cedarA],["maple",maple],["bamboo-stand",bambooStand],
        ["azalea",azalea],["hydrangea",hydrangea],["lantern",lantern],["moss-rock",mossRock],
        ["garden-bench",gardenBench],["old-pine",oldPine],
        ["camellia-grove",camelliaGrove],["long-hydrangea",longHydrangea]])model(name,parts);
      const put=(name,u,v,size=1,angle=heading)=>scene.place(name,u,v,size,angle);
      put("garden-gate",420,-224,1.1,heading+90);
      put("stone-store",744,-352,1.17,heading-90);
      put("garden-pavilion",582,433,1.25,heading+90);
      for(const [u,v,s] of [[190,-430,1.11],[331,-489,1.28],[563,-526,1.14],[913,-484,1.2],
        [1067,-516,1.35],[1214,-404,1.12],[95,595,1.21],[899,590,1.17]])put("cedar",u,v,s);
      for(const [u,v,s] of [[148,460,1.16],[390,523,1.3],[743,575,1.25],[1032,454,1.15],
        [1167,627,1.31],[874,-426,1.15]])put("maple",u,v,s);
      put("old-pine",263,545,1.45,heading-13);
      put("camellia-grove",536,-476,1.4,heading+19);
      put("camellia-grove",1162,-560,1.35,heading-12);
      for(const [u,v,s] of [[488,-420,1.12],[676,-502,1.28],[1013,-394,1.16],
        [1136,-479,1.25],[261,-550,1.19]])put("bamboo-stand",u,v,s);
      for(const [u,v,s] of [[63,397,1.11],[325,414,1.19],[463,572,1.09],[673,502,1.21],
        [828,385,1.16],[1111,405,1.09]])put("azalea",u,v,s);
      for(const [u,v,s] of [[168,318,.95],[317,323,1.08],[472,315,1.15],[742,330,1.11],
        [951,320,1.2],[1158,288,1.09],[224,604,1.05],[980,556,.96]])put("hydrangea",u,v,s);
      put("long-hydrangea",672,395,1.15,heading+26);
      put("long-hydrangea",1037,375,1.23,heading-16);
      for(const [u,v] of [[367,263],[619,370],[899,-289]])put("lantern",u,v,1.02);
      for(const [u,v] of [[69,519],[515,493],[830,550],[1067,573],[604,-432],[1177,-379]])put("moss-rock",u,v,1.08);
      put("garden-bench",792,428,1.14,heading+90);
      return {...scene,terrain:ground,name:this.name,description:this.description,hasMotion:false,
        drawEnemyFort(ctx,x,y,scale){
          let image=canvas;
          if(ctx.fortCut){image=document.createElement("canvas");
            renderer.drawStack(image,volume,heading,{removeBottom:Math.floor(volume.count*ctx.fortCut.progress)});
            ctx.fortCut.stamped=true;}
          const s=scale*fortScale;
          ctx.drawImage(image,Math.round(x-volume.frameHalf*s),Math.round(y-volume.floor*s),
            Math.round(image.width*s),Math.round(image.height*s));
        }};
    }},71));
})();
