"use strict";

(() => {
  const {box,oval,rod,taper}=fieldShapes;
  const heading=battleArt.camera.heading,fortScale=1.2;
  const {noise}=createFieldTerrainGrid();
  const colors={court:"#ada99b",courtLight:"#c5bfae",joint:"#8e8a7f",approach:"#a49d8a",
    curb:"#d2c7b1",terrace:"#a9a69b",stair:"#d3c9b7",grass:"#849c72",darkGrass:"#617d5d",
    pinewood:"#506c58",rock:"#8b9485",moss:"#718c62",soil:"#917e68"};
  const axis=u=>8*Math.sin(u/191)+4*Math.sin((u-410)/74);
  function sample(u,v){
    const n=noise(u/100,v/86),f=noise(u/18,v/17),dv=v-axis(u);
    let material=n>.52?"grass":"darkGrass",z=0;
    if(u<818&&Math.abs(dv)<306){
      const joint=(Math.abs((u+700)%58-29)<2.8||Math.abs((v+700)%55-27)<2.8);
      material=joint?"joint":f>.7?"courtLight":"court";
    }else if(Math.abs(dv)<82){material=Math.abs(dv)<63?"approach":"curb";}
    if(v< -306){
      material=n>.52?"pinewood":"darkGrass";
      z=3.5*Math.min(8,Math.floor((-v-306+8*Math.sin(u/82))/51));
    }
    if(v>306){
      material=n>.49?"grass":"moss";
      z=-3.5*Math.min(7,Math.floor((v-306+7*Math.sin(u/94))/60));
    }
    // 本堂前から三重塔へ続く敷石、南の門前から上がる石段。
    if(u>466&&u<498&&v< -185&&v> -430){material="stair";z=v< -306?3.5*Math.min(8,Math.floor((-v-306)/51)):0;}
    if(u>674&&u<704&&v< -180&&v> -401){material="stair";z=v< -306?3.5*Math.min(8,Math.floor((-v-306)/51)):0;}
    if(u>462&&u<524&&v>290&&v<516){
      material=Math.abs((v+400)%29-14)<3?"stair":"terrace";
      z=-3.5*Math.min(6,Math.floor((v-306)/47));
    }
    if(u>466&&u<970&&v>330&&v<465)material=f>.62?"courtLight":"terrace";
    if(u>844&&u<894&&v>63&&v<465){
      material=v>307&&Math.abs((v+400)%33-16)<3?"stair":"terrace";
      z=v>306?-3.5*Math.min(7,Math.floor((v-306)/60)):0;
    }
    if(Math.abs(dv)<188)z=0;
    return {z,material};
  }
  const terrain={base:"land",color:colors.grass,floorColor:colors.court,colors,sample,features:[],
    walkableMaterials:new Set(Object.keys(colors)),
    build(renderer,camera){return bakeRegionalSurface(renderer,camera,this,406,19,[.72,.84,.94,1,1.08,1.18,1.28]);}};

  // 大本堂の二重の銅葺屋根、向拝、正面階段と幅広い開口を別々に積む。
  const mainHall=[box(0,-13,3,55,31,3,"ash"),box(0,-13,26,51,27,21,"red"),
    box(0,18,17,44,3,16,"iv"),box(0,22,20,42,2,15,"deep"),
    box(0,-42,22,39,1,16,"iv"),box(-51,-13,21,1,20,16,"iv"),
    box(51,-13,21,1,20,16,"iv"),
    box(0,-13,42,62,38,3,"ink"),box(0,-13,45,60,36,2,"steel"),
    box(0,-13,51,48,25,6,"red"),box(0,14,51,42,1,5,"iv"),
    box(0,24,42,40,14,2,"ink"),box(0,24,45,37,12,2,"slate"),
    box(0,29,16,11,5,15,"deep"),box(0,35,2,26,12,2,"ash"),
    box(0,42,3,23,7,2,"iv"),box(0,49,2,20,4,2,"ash"),
    box(0,16,37,50,3,2,"gold"),box(0,-42,35,42,2,2,"gold")];
  for(let i=0;i<10;i++)mainHall.push(box(0,-13,57+i*1.12,55-i*2.1,31-i*1.42,.8,
    i%4===0?"steel":"slate"));
  mainHall.push(box(0,-13,69,31,3,2,"ink"),box(0,37,48,25,4,2,"slate"));
  for(const x of [-38,-27,-16,16,27,38])mainHall.push(box(x,13,51,1.5,1,5,"gold"));
  for(const x of [-49,-36,-23,23,36,49])mainHall.push(
    box(x,19,24,2,2,16,"red"),box(x,23,35,3,3,2,"gold"));
  for(const x of [-18,-6,6,18])mainHall.push(box(x,23,22,1,1,12,"wood"));
  for(const y of [-33,-17,-1,13])mainHall.push(box(-52,y,24,1,1,13,"red"),box(52,y,24,1,1,13,"red"));

  const pagoda=[box(0,0,4,16,16,4,"ash"),box(0,0,13,13,13,9,"red"),
    box(0,0,18,24,24,2,"ink"),box(0,0,21,22,22,2,"gold"),
    box(0,0,25,18,18,4,"red"),box(0,0,29,12,12,6,"red"),
    box(0,0,33,22,22,2,"ink"),box(0,0,36,20,20,2,"gold"),
    box(0,0,40,15,15,5,"red"),box(0,0,45,19,19,2,"ink"),
    box(0,0,48,17,17,2,"gold"),box(0,0,53,10,10,5,"red"),
    rod(0,0,54,0,0,61,2,"gold"),box(0,17,12,6,1,8,"deep")];
  for(const z of [14,28,40,53])for(const x of [-11,11])pagoda.push(box(x,12,z,1,1,5,"gold"));
  const scriptureHall=[box(0,0,3,28,21,3,"ash"),box(0,0,18,25,18,15,"red"),
    box(0,0,35,32,26,2,"ink"),box(0,0,39,30,22,2,"slate"),
    box(0,0,43,26,16,2,"slate"),box(0,0,46,18,10,2,"ink"),
    box(0,20,16,9,2,13,"deep"),box(0,23,6,15,5,3,"ash"),
    box(-20,20,18,2,2,14,"gold"),box(20,20,18,2,2,14,"gold"),
    box(0,-20,18,17,1,9,"iv")];
  const bellTower=[box(-16,0,1,5,6,1,"ash"),box(16,0,1,5,6,1,"ash"),
    rod(-16,-14,2,-16,-14,30,2,"red"),rod(16,-14,2,16,-14,30,2,"red"),
    rod(-16,14,2,-16,14,30,2,"red"),rod(16,14,2,16,14,30,2,"red"),
    box(0,0,32,24,21,2,"ink"),box(0,0,36,21,16,2,"slate"),
    box(0,0,39,17,10,2,"slate"),oval(0,0,17,8,8,12,"tea"),
    rod(0,-1,28,0,-1,34,1,"gold")];
  const incenseBrazier=[box(0,0,2,10,8,2,"ash"),box(0,0,12,8,6,10,"tea"),
    box(0,0,18,11,9,3,"ink"),box(0,0,21,8,6,2,"ash"),
    rod(-7,0,5,-14,0,2,2,"tea"),rod(7,0,5,14,0,2,2,"tea")];
  const votiveStand=[rod(-22,-4,0,-22,-4,24,2,"wood"),rod(22,-4,0,22,-4,24,2,"wood"),
    box(0,-4,26,26,7,2,"ink"),box(0,-4,29,24,5,2,"slate"),
    box(0,0,13,20,2,11,"wood"),box(-10,3,11,7,1,7,"tan"),
    box(10,3,11,7,1,7,"gold")];
  const shrineLamp=[box(0,0,2,8,8,2,"ash"),rod(0,0,3,0,0,21,2.5,"ash"),
    box(0,0,24,10,9,3,"ash"),box(0,0,28,8,7,3,"iv"),
    box(0,0,32,12,10,2,"slate"),box(0,0,36,6,5,2,"slate")];
  const pine=[rod(0,0,0,4,0,43,4,"wood"),rod(3,0,25,-26,4,39,2.2,"wood"),
    rod(4,0,27,30,-2,46,2.1,"wood"),oval(-29,4,42,26,12,8,"moss"),
    oval(30,-2,49,28,11,8,"lime"),oval(5,0,57,25,12,7,"moss")];
  const templeCedar=[rod(0,0,0,0,0,51,3.5,"wood"),oval(-2,1,24,19,15,14,"moss"),
    oval(3,-1,39,17,13,14,"lime"),oval(-2,0,54,13,10,10,"moss")];
  const oldMaple=[rod(0,0,0,-2,0,37,3.8,"wood"),rod(-2,0,22,-26,3,41,2,"wood"),
    rod(-2,0,27,23,-5,42,2,"wood"),oval(-26,3,46,23,16,11,"red"),
    oval(23,-5,46,22,15,10,"tea"),oval(-2,0,56,21,14,9,"gold")];
  const broadShrub=[oval(-18,0,11,21,15,10,"moss"),oval(12,4,13,20,15,10,"lime"),
    oval(1,-7,17,19,13,8,"moss")];
  const stoneMarker=[box(0,0,2,9,7,2,"ash"),box(0,0,18,7,6,16,"iv"),
    box(0,0,29,10,9,2,"slate"),box(0,7,17,5,1,9,"deep")];

  registerRegionalField(withJapanFortEntrance({country:"chiba",id:22,key:"narita",place:"成田市",
    name:"成田山新勝寺の大本堂と三重塔",site:"成田市成田・成田山新勝寺の境内",
    landmark:"二重屋根の大本堂、極彩色の三重塔、石畳の広場と門前の石段",
    description:"成田山の境内では、大本堂の広い屋根のそばに色鮮やかな三重塔が立つ。石畳を進むと、いくつものお堂と木立が見える。",
    sources:[["成田山新勝寺｜大本堂・三重塔・仁王門・各堂の案内","https://www.naritasan.or.jp/tour/hall/"],
      ["成田山新勝寺｜堂塔と参道の配置","https://www.naritasan.or.jp/tour/map/"],
      ["成田山新勝寺｜総門から大本堂への参拝経路","https://www.naritasan.or.jp/about/howto/"],
      ["成田市観光協会｜朱色・金色と雲水紋の三重塔","https://www.nrtk.jp/enjoy/attraction/sanjyunoto.html"]],
    terrain,fort:mainHall,fortScale,
    build(art,{renderer,model,sceneryFrame}){
      const ground=terrain.build(renderer,art.camera),scene=createFieldScenery(ground,sceneryFrame,colors.court,art.camera.pitch);
      const volume=renderer.sculpt(mainHall.join(";"),1,1,{radius:84,height:96});
      const canvas=document.createElement("canvas");renderer.drawStack(canvas,volume,heading);
      for(const [name,parts] of [["three-pagoda",pagoda],["scripture-hall",scriptureHall],
        ["bell-tower",bellTower],["incense-brazier",incenseBrazier],["votive-stand",votiveStand],
        ["stone-lamp",shrineLamp],["pine",pine],["temple-cedar",templeCedar],
        ["old-maple",oldMaple],["broad-shrub",broadShrub],["stone-marker",stoneMarker]])model(name,parts);
      const put=(name,u,v,size=1,angle=heading)=>scene.place(name,u,v,size,angle);
      put("three-pagoda",480,-304,1.55);
      put("scripture-hall",747,-382,1.26,heading+90);
      put("bell-tower",869,395,1.19,heading-90);
      put("votive-stand",714,336,1.13,heading+90);
      put("incense-brazier",305,258,1.16);
      put("stone-marker",1084,299,1.13);
      for(const [u,v,s] of [[274,-263,1.15],[556,-252,1.08],[904,-261,1.19],
        [335,279,1.07],[580,279,1.11],[1015,278,1.12]])put("stone-lamp",u,v,s);
      for(const [u,v,s] of [[100,-465,1.18],[285,-548,1.25],[603,-532,1.13],
        [994,-506,1.35],[1207,-417,1.16],[188,522,1.2],[425,585,1.28],
        [1080,534,1.22]])put("pine",u,v,s);
      for(const [u,v,s] of [[195,-387,1.12],[524,-483,1.26],[861,-513,1.2],
        [1128,-552,1.33],[206,434,1.18],[663,572,1.29],[1132,434,1.17]])put("temple-cedar",u,v,s);
      for(const [u,v,s] of [[76,612,1.21],[540,517,1.16],[832,544,1.2],
        [1097,-377,1.09]])put("old-maple",u,v,s);
      for(const [u,v,s] of [[164,-317,1.12],[514,-347,1.06],[945,-340,1.18],
        [79,403,1.08],[377,463,1.16],[791,477,1.1],[1237,502,1.13]])put("broad-shrub",u,v,s);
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
    }},90,37));
})();
