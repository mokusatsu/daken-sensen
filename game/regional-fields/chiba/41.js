"use strict";

(() => {
  const {box,oval,rod,taper}=fieldShapes;
  const heading=battleArt.camera.heading,fortScale=1;
  const {noise}=createFieldTerrainGrid();
  const colors={pilgrim:"#b5a68d",edge:"#d0c1a4",step:"#c8bdab",court:"#b3aa94",
    leaf:"#65835a",deepLeaf:"#506c50",sunLeaf:"#839969",fern:"#718c62",root:"#7c785e",
    rock:"#8c8b79",rockLight:"#aaa694",earth:"#866f5d",moss:"#667b55"};
  const path=u=>7*Math.sin(u/166)+4*Math.sin((u-320)/87);
  const backTrail=u=>-300-26*Math.sin(u/192);
  const frontTrail=u=>317+37*Math.sin(u/149);
  function sample(u,v){
    const n=noise(u/95,v/91),f=noise(u/18,v/20),dv=v-path(u);
    let z=0,material=n>.6?"sunLeaf":n<.3?"deepLeaf":"leaf";
    if(v< -208){z=3.5*Math.min(7,Math.max(0,Math.floor((-v-208+17*Math.sin(u/109))/55)));
      material=n>.54?"fern":f>.6?"root":"deepLeaf";}
    if(v>218){z=3.5*Math.min(8,Math.max(0,Math.floor((v-218+19*Math.sin(u/131))/58)));
      material=n>.53?"leaf":n<.22?"earth":"deepLeaf";}
    // 笠森層の岩の高まりと、そのまわりに回り込む参詣路。
    const crag=Math.hypot((u-354)/201,(v-448)/139);
    if(crag<1.13&&v>265){z=Math.max(z,3.5*Math.ceil(Math.max(0,1.15-crag)*7));
      material=crag>.85?"rockLight":f>.5?"rock":"moss";}
    if(v< -225&&Math.abs(v-backTrail(u))<17)material="pilgrim";
    if(v>229&&Math.abs(v-frontTrail(u))<18)material="pilgrim";
    if(Math.abs(dv)<47){z=0;material=Math.abs(dv)<34?"pilgrim":"edge";}
    if(u>337&&u<369&&v>35&&v<frontTrail(u)+20){
      material=v>234?"step":"pilgrim";
      z=v>234?3.5*Math.min(4,Math.floor((v-234)/51)):0;
    }
    if(u>677&&u<707&&v< -35&&v>backTrail(u)-15){
      material="pilgrim";z=v< -208?3.5*Math.min(4,Math.floor((-v-208)/55)):0;
    }
    if(u>263&&u<447&&v>360&&v<522)material=crag<.9?"rock":"court";
    if(Math.abs(dv)<188)z=0;
    return {z,material};
  }
  const terrain={base:"land",color:colors.leaf,floorColor:colors.pilgrim,colors,sample,features:[],
    walkableMaterials:new Set(Object.keys(colors)),
    build(renderer,camera){return bakeRegionalSurface(renderer,camera,this,406,19,[.7,.83,.93,1,1.08,1.18,1.29]);}};

  // 岩峰をまたいで建つ暗色の観音堂。四方の縁と柱組、正面の急階段を一体にする。
  const hall=[
    oval(-10,-9,12,31,25,11,"slate"),oval(16,-15,18,22,19,13,"ash"),
    oval(-15,12,23,23,18,13,"slate"),oval(8,8,28,22,17,10,"ash"),
    box(-2,-5,33,25,20,5,"slate"),
    oval(-27,10,11,10,13,6,"moss")];
  const posts=[[-34,-27,4],[-18,-29,22],[1,-29,27],[31,-27,3],
    [-37,-4,2],[36,-7,5],[-34,26,3],[-17,27,19],[2,27,24],[33,26,2]];
  for(const [x,y,base] of posts){
    hall.push(rod(x,y,base,x,y,69,2.5,"deep"),
      box(x,y,68,3.2,3.2,2.4,"wood"));
  }
  for(const y of [-28,26]){
    hall.push(rod(-36,y,34,36,y,34,1.9,"wood"),
      rod(-36,y,52,36,y,52,1.7,"tea"),
      rod(-36,y,65,36,y,65,2,"deep"));
  }
  for(const x of [-35,35]){
    hall.push(rod(x,-28,39,x,27,39,1.7,"wood"),
      rod(x,-28,59,x,27,59,1.8,"deep"));
  }
  hall.push(rod(-35,26,15,-19,26,44,1.7,"tea"),
    rod(33,26,17,17,26,44,1.7,"tea"),
    rod(-35,-28,16,-19,-28,43,1.7,"tea"),
    rod(32,-27,14,17,-28,45,1.7,"tea"),
    rod(-36,-4,26,-19,-4,50,1.5,"wood"),
    rod(35,-7,25,19,-7,51,1.5,"wood"));
  hall.push(box(0,-3,70,39,33,3,"deep"),
    box(0,-3,73,40,34,1.7,"wood"),
    box(0,-5,81,25,19,9,"deep"),
    box(0,17,81,23,2,8,"wood"),
    box(0,-25,81,23,2,8,"deep"),
    box(-26,-4,81,2,19,8,"wood"),
    box(26,-4,81,2,19,8,"wood"),
    box(0,19,80,7,1,7,"charcoal"));
  for(const x of [-20,-11,11,20])hall.push(box(x,20,81,1.2,1,7,"deep"));
  for(const y of [-19,-8,4,14]){
    hall.push(box(-27,y,81,1,1.1,7,"deep"),
      box(27,y,81,1,1.1,7,"deep"));
  }
  for(const x of [-37,-25,-13,13,25,37]){
    hall.push(rod(x,29,74,x,29,80,1.2,"wood"),
      rod(x,-32,74,x,-32,80,1.2,"wood"));
  }
  for(const y of [-21,-9,22])hall.push(rod(-38,y,74,-38,y,80,1.2,"wood"));
  for(const y of [-21,-9,3,16])hall.push(rod(38,y,74,38,y,80,1.2,"wood"));
  hall.push(rod(-39,-32,80,39,-32,80,1.3,"tea"),
    rod(-39,29,80,-8,29,80,1.3,"tea"),
    rod(8,29,80,39,29,80,1.3,"tea"),
    rod(-38,-32,80,-38,-2,80,1.3,"tea"),
    rod(-38,20,80,-38,29,80,1.3,"tea"),
    rod(38,-32,80,38,29,80,1.3,"tea"));
  // 低い勾配の寄棟と幅のある軒。屋根面は灰黒色で統一する。
  hall.push(box(0,-5,92,39,33,2.4,"charcoal"));
  for(let i=0;i<7;i++)hall.push(box(0,-5,94+i*1.7,37-i*4.5,31-i*3.9,1.15,
    i%3===1?"slate":"charcoal"));
  hall.push(rod(-7,-5,105,7,-5,105,1.4,"steel"));
  // 堂の左の縁から岩の足元まで、途切れず続く木の階段。
  const stairX=i=>-40-2*i;
  hall.push(rod(-38,6,70,-80,6,2,1.2,"deep"),
    rod(-38,18,70,-80,18,2,1.2,"deep"));
  for(let i=0;i<20;i++)hall.push(box(stairX(i),12,67-i*3.35,1.35,4.7,1.1,
    i%4===0?"tan":"wood"));
  for(const i of [0,4,8,12,16,19]){
    const x=stairX(i),z=68-i*3.35;
    hall.push(rod(x,6,z,x,6,z+8,.9,"wood"),
      rod(x,18,z,x,18,z+8,.9,"wood"));
  }
  hall.push(rod(-40,6,77,-78,6,10,1.1,"tea"),
    rod(-40,18,77,-78,18,10,1.1,"tea"),
    box(-81,12,2,3,6,2,"ash"));

  const cedar=[rod(0,0,0,-2,0,52,3.5,"wood"),oval(-5,0,31,15,13,16,"moss"),
    oval(4,-2,47,13,11,15,"lime"),oval(0,0,58,9,8,8,"moss")];
  const oak=[rod(0,0,0,0,0,42,4.1,"wood"),rod(0,0,28,-21,3,39,1.7,"wood"),
    oval(-22,4,41,18,16,11,"moss"),oval(19,-4,44,19,15,12,"lime"),
    oval(1,0,53,17,13,9,"moss")];
  const sudajii=[rod(-4,0,0,-7,0,43,4,"wood"),rod(6,3,0,10,4,40,3.2,"wood"),
    oval(-13,-2,43,20,17,13,"moss"),oval(14,4,44,20,18,14,"lime"),
    oval(1,-4,54,18,14,10,"moss")];
  const tripleCedar=[rod(-16,0,0,-17,0,48,2.6,"wood"),rod(0,-4,0,0,-4,56,3,"wood"),
    rod(15,3,0,15,3,51,2.7,"wood"),oval(-18,0,45,10,9,13,"moss"),
    oval(0,-4,54,10,9,13,"lime"),oval(16,3,49,10,9,13,"moss")];
  const hollowCamphor=[rod(-13,0,0,-12,0,47,4.1,"wood"),rod(13,0,0,14,0,49,4.1,"wood"),
    oval(-16,-2,48,19,15,12,"moss"),oval(17,2,51,20,16,13,"lime"),
    oval(0,-3,59,16,14,8,"moss")];
  const fernBank=[taper(-22,0,6,18,15,3,1,"moss"),taper(-5,-4,8,16,14,3,1,"lime"),
    taper(12,3,7,20,15,3,1,"moss"),taper(27,-1,6,12,10,3,1,"lime")];
  const rockMoss=[oval(-16,0,6,18,12,7,"ash"),oval(15,3,5,15,11,6,"slate"),
    oval(-16,0,13,12,8,3,"moss"),oval(15,4,11,9,6,2,"lime")];
  const lantern=[box(0,0,2,6,6,2,"ash"),rod(0,0,3,0,0,21,2.2,"ash"),
    box(0,0,25,9,8,3,"iv"),box(0,0,30,12,10,2,"slate"),box(0,0,35,5,5,2,"slate")];
  const sign=[rod(-17,0,0,-17,0,24,1.4,"wood"),rod(17,0,0,17,0,24,1.4,"wood"),
    box(0,0,26,21,2,14,"wood"),box(0,2,26,17,1,10,"iv"),box(0,3,27,11,1,2,"tea")];

  registerRegionalField(withJapanFortEntrance({country:"chiba",id:41,key:"chonan",place:"長南町",
    name:"笠森観音と自然林",site:"長生郡長南町笠森・笠森寺観音堂と自然林",
    landmark:"岩の上に建つ四方懸造の観音堂、石段、子授けの楠、三本杉",
    description:"笠森観音は大きな岩の上に立つ。高い柱の間から森が見え、石段を下りるとシイやカシの木々に包まれた参道が続く。",
    sources:[["長南町｜笠森観音堂の四方懸造と岩峰","https://www.town.chonan.chiba.jp/shoukai/kankou/509/"],
      ["長南町｜笠森寺自然林、子授けの楠、三本杉","https://www.town.chonan.chiba.jp/shoukai/rekishi/536/"],
      ["長南町｜観音様のみちと起伏のある境内","https://www.town.chonan.chiba.jp/shoukai/kankou/17016/"],
      ["文化庁｜笠森寺観音堂の寄棟造・銅板葺","https://kunishitei.bunka.go.jp/heritage/detail/102/492"],
      ["千葉県教育委員会｜四方の縁と高い柱、急な階段","https://www.pref.chiba.lg.jp/kyouiku/bunkazai/bunkaisan/keikan/fuukoumeibi.html"]],
    terrain,fort:hall,fortScale,
    build(art,{renderer,model,sceneryFrame}){
      const ground=terrain.build(renderer,art.camera),scene=createFieldScenery(ground,sceneryFrame,colors.leaf,art.camera.pitch);
      const volume=renderer.sculpt(hall.join(";"),1,1,{radius:89,height:115});
      const canvas=document.createElement("canvas");renderer.drawStack(canvas,volume,heading);
      for(const [name,parts] of [["cedar",cedar],["oak",oak],["sudajii",sudajii],
        ["three-cedars",tripleCedar],["hollow-camphor",hollowCamphor],
        ["ferns",fernBank],["moss-rocks",rockMoss],["lantern",lantern],["guide-sign",sign]])model(name,parts);
      const put=(name,u,v,size=1,angle=heading)=>scene.place(name,u,v,size,angle);
      put("three-cedars",736,-419,1.37,heading-12);
      put("hollow-camphor",220,480,1.43,heading+18);
      put("guide-sign",697,-271,1.06,heading+90);
      for(const [u,v,s] of [[128,-416,1.2],[397,-507,1.3],[549,-446,1.16],[954,-529,1.29],
        [1125,-398,1.18],[181,539,1.22],[754,535,1.31]])put("cedar",u,v,s);
      for(const [u,v,s] of [[92,343,1.28],[494,456,1.19],[995,383,1.37],
        [1168,541,1.24],[981,-383,1.3]])put("oak",u,v,s);
      for(const [u,v,s] of [[317,-437,1.17],[607,477,1.25],[881,563,1.2],
        [1175,-530,1.27],[465,-387,1.14]])put("sudajii",u,v,s);
      for(const [u,v,s] of [[121,414,1.08],[477,376,1.11],[759,394,1.02],
        [1073,456,1.16],[362,-377,1.03],[895,-418,1.09],[1228,-358,1.12]])put("ferns",u,v,s);
      for(const [u,v,s] of [[103,475,1.03],[526,520,1.11],[680,-461,1.08],
        [1030,-492,1.13],[1174,416,1.06]])put("moss-rocks",u,v,s);
      put("oak",563,-270,1.22,heading+11);
      put("cedar",774,-263,1.17,heading-9);
      put("sudajii",1006,-287,1.24,heading+17);
      put("oak",661,352,1.21,heading-14);
      put("hollow-camphor",905,392,1.15,heading+21);
      put("cedar",1134,287,1.14,heading-8);
      put("ferns",584,323,1.1);put("ferns",1103,339,1.16);
      put("moss-rocks",826,277,1.05);
      put("lantern",434,337,1.02);put("lantern",810,-301,1.04);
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
    }},55,40));
})();
