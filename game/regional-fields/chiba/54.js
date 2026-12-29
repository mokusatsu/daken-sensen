"use strict";

(() => {
  const {box,oval,rod,taper}=fieldShapes;
  const heading=battleArt.camera.heading,fortScale=.98;
  const {noise}=createFieldTerrainGrid();
  const colors={approach:"#b7a995",edge:"#d2c5b0",court:"#c9c2ae",paving:"#b8b4a5",
    path:"#b0a68d",gravel:"#d7d2bc",lawn:"#8ca678",deepLawn:"#6e8e6b",
    grove:"#537a64",azalea:"#a98d8d",blossom:"#c8adb4",soil:"#83766a",
    rock:"#929b95",cliff:"#777f7a",beach:"#c8b99c",shore:"#a3aea8",
    foam:"#add3d0",sea:"#6daeb5",deepSea:"#448fa5",blueSea:"#559daf"};
  const wet=new Set(["foam","sea","deepSea","blueSea"]);
  const {sin,abs,max,min,floor,hypot}=Math;
  const axis=u=>8*sin(u/187)+5*sin((u-240)/77);
  const coast=u=>-325+31*sin(u/154)+12*sin(u/58)-max(0,(320-u)*.3);
  const hillWalk=u=>320+30*sin((u-190)/143)+11*sin(u/57);
  const cliffWalk=u=>-239-23*sin(u/161);
  function sample(u,v){
    const n=noise(u/94,v/91),f=noise(u/18,v/21),dv=v-axis(u),shoreline=coast(u);
    if(v<shoreline-23){const d=shoreline-v;
      return {z:-17.5,material:d<42?"foam":f>.76?"blueSea":n>.5?"sea":"deepSea"};}
    let z=0,material=n>.61?"lawn":n<.31?"grove":"deepLawn";
    if(v<shoreline+15){z=-14;material=f>.52?"beach":"shore";}
    else if(v<shoreline+55){z=-10.5;material=n>.56?"rock":"cliff";}
    else if(v< -211){z=-3.5*min(3,floor((-v-211)/48));
      material=n>.56?"rock":n<.27?"soil":"grove";}
    if(v>219){z=-3.5*min(7,floor((v-219+13*sin(u/79))/52));
      material=n>.63?"lawn":n<.25?"soil":"deepLawn";}
    const hill=hypot((u-409)/228,(v-433)/143);
    if(hill<1.12&&v>263){z=max(z,-10.5);
      material=hill>.77?"rock":n>.55?"lawn":"deepLawn";}
    if(v>248&&abs(v-hillWalk(u))<20)material=abs(v-hillWalk(u))<13?"path":"edge";
    if(v< -218&&abs(v-cliffWalk(u))<17)material="path";
    if(u<258&&abs(dv)<122){z=0;material=n>.57?"court":"paving";}
    if(u<348&&v>90&&v<355+15*sin((u+27)/92)){z=0;material=n>.56?"court":"paving";}
    if(abs(dv)<45){z=0;material=abs(dv)<33?"approach":"edge";}
    if(u>282&&u<315&&v>36&&v<352){z=0;material="paving";}
    // 登城路、庭園、湾の展望広場へ続く園路。
    if(u>341&&u<375&&v>35&&v<hillWalk(u)+19){
      material=v>219?"paving":"path";
      z=v>219?-3.5*min(3,floor((v-219)/52)):0;}
    if(u>783&&u<819&&v>34&&v<448){
      material=v>219?"path":"approach";
      z=v>219?-3.5*min(3,floor((v-219)/52)):0;}
    if(u>646&&u<680&&v< -32&&v>cliffWalk(u)-30){
      material="path";z=v< -211?-3.5*min(3,floor((-v-211)/48)):0;}
    if(u>218&&u<487&&v>360&&v<486){material=n>.56?"gravel":"paving";z=-10.5;}
    if(u>717&&u<913&&v>349&&v<468){material=n>.58?"court":"paving";z=-10.5;}
    if(u>584&&u<744&&v< -250&&v> -326){material=n>.54?"court":"paving";z=-7;}
    // 枯山水の白砂利は曲線の中に岩と低木を残す。
    if(u>430&&u<734&&v>396&&v<560){
      const swirl=478+34*sin((u-430)/59);
      if(abs(v-swirl)<25)material=f>.39?"gravel":"paving";
    }
    if(abs(dv)<188)z=0;
    return {z,material};
  }
  const terrain={base:"land",color:colors.lawn,floorColor:colors.approach,colors,sample,features:[],
    walkableMaterials:new Set(Object.keys(colors).filter(m=>!wet.has(m))),
    isWater:(u,v)=>wet.has(sample(u,v).material),
    build(renderer,camera){return bakeRegionalSurface(renderer,camera,this,407,19,[.72,.84,.94,1,1.08,1.18,1.28],wet,"deepSea");}};

  // 黒い下見板から白壁へ立ち上がる館山城。灰黒瓦の各階に正面の千鳥破風を出す。
  const castle=[box(0,0,2,47,39,3,"ash"),box(0,0,8,44,37,5,"slate"),
    box(-15,-2,18,29,28,8,"charcoal"),box(27,-7,18,19,22,8,"charcoal"),
    box(-15,-2,30,28,27,11,"iv"),box(27,-7,29,18,21,10,"iv"),
    box(-15,26,27,16,2,9,"deep"),box(-15,29,27,10,1,8,"tea"),
    box(-15,31,9,21,5,3,"ash")];
  for(const x of [-38,-29,-20,-7,4,17,29,40])castle.push(box(x,25,30,1.5,1,5,"ink"));
  for(const y of [-25,-12,2,15])castle.push(box(-43,y,29,1,2,5,"ink"),box(45,y,27,1,2,5,"ink"));
  // 一階の広い軒と右側の低い付櫓は、別方向へ張り出す黒瓦でつなぐ。
  castle.push(box(-7,-2,42,54,40,3,"ink"),box(-7,-2,45,52,38,2,"charcoal"),
    box(-7,-2,47,49,36,2,"slate"),box(-7,-2,49,44,33,2,"slate"),
    box(-7,-2,51,38,29,2,"charcoal"),box(-7,-2,53,31,24,2,"slate"),
    rod(-35,-2,55,21,-2,55,1.5,"ink"),
    box(29,24,43,21,16,3,"ink"),box(29,24,46,19,14,2,"charcoal"),
    box(29,24,48,16,11,2,"slate"),box(29,24,50,12,8,2,"charcoal"));
  // 大破風の白い三角面と黒い棟線。屋根の手前へ出して輪郭を残す。
  castle.push(box(-19,39,48,19,2,3,"iv"),box(-19,39,51,15,2,3,"iv"),
    box(-19,39,54,11,2,3,"iv"),box(-19,39,57,7,2,3,"iv"),
    rod(-39,40,48,-19,40,61,2.3,"ink"),rod(-19,40,61,1,40,48,2.3,"ink"),
    rod(-39,40,47,1,40,47,1.8,"slate"),
    box(-19,42,50,5,1,2,"ink"));
  // 二層目は正面の白壁と横長の黒い窓を持つ。
  castle.push(box(2,-9,59,27,22,5,"charcoal"),box(2,-9,64,26,21,12,"iv"),
    box(2,13,69,23,1,2,"ash"),
    box(-15,14,68,3,1,5,"ink"),box(-3,14,68,3,1,5,"ink"),
    box(9,14,68,3,1,5,"ink"),box(20,14,68,2,1,5,"ink"),
    box(-25,-5,68,1,3,5,"ink"),box(29,0,68,1,3,5,"ink"));
  castle.push(box(2,-9,77,35,28,3,"ink"),box(2,-9,80,33,26,2,"charcoal"),
    box(2,-9,82,30,24,2,"slate"),box(2,-9,84,26,21,2,"slate"),
    box(2,-9,86,21,17,2,"charcoal"),box(2,-9,88,15,13,2,"slate"),
    rod(-17,-9,90,21,-9,90,1.3,"ink"));
  castle.push(box(6,20,82,12,2,3,"iv"),box(6,20,85,9,2,3,"iv"),
    box(6,20,88,6,2,3,"iv"),
    rod(-7,21,82,6,21,92,1.9,"ink"),rod(6,21,92,19,21,82,1.9,"ink"),
    rod(-7,21,81,19,21,81,1.3,"slate"));
  // 最上階も独立した暗い軒と小破風にし、白い階と瓦の段差を強調する。
  castle.push(box(2,-11,92,14,12,11,"iv"),box(-6,2,96,2,1,5,"ink"),
    box(3,2,96,2,1,5,"ink"),box(11,2,96,2,1,5,"ink"),
    box(2,-24,96,7,1,3,"ink"),
    box(2,-11,104,22,19,3,"ink"),box(2,-11,107,20,17,2,"charcoal"),
    box(2,-11,109,17,15,2,"slate"),box(2,-11,111,13,12,2,"slate"),
    box(2,-11,113,9,8,2,"charcoal"),rod(-9,-11,115,13,-11,115,1.1,"ink"),
    box(2,7,109,9,1.5,2,"iv"),box(2,7,111,6,1.5,2,"iv"),
    rod(-8,8,109,2,8,114,1.4,"ink"),rod(2,8,114,12,8,109,1.4,"ink"));
  for(let i=0;i<4;i++)castle.push(box(-15,34+i*1.2,6-i,18,1.5,1.3,i%2?"ash":"iv"));
  for(let i=0;i<castle.length;i++){
    const piece=castle[i].split(" ");
    piece[3]=String(+piece[3]*.74);
    piece[6]=String(+piece[6]*.74);
    castle[i]=piece.join(" ");
  }

  const museum=[box(0,0,2,32,21,2,"ash"),box(0,0,14,29,19,12,"iv"),
    box(0,0,27,35,24,2,"charcoal"),box(0,0,31,33,22,2,"slate"),
    box(0,21,13,10,2,14,"glass"),box(0,23,12,7,1,10,"deep"),
    box(0,17,30,13,8,3,"steel"),
    box(-30,-4,15,1,11,11,"glass"),box(30,-4,15,1,11,11,"glass")];
  const teaPavilion=[box(0,0,2,25,18,2,"ash"),box(0,0,13,22,15,11,"wood"),
    box(0,16,11,11,2,10,"deep"),box(0,19,11,8,1,8,"tan"),
    box(0,0,25,29,22,2,"charcoal"),box(0,0,28,26,19,2,"slate"),
    box(0,0,31,20,13,2,"slate"),box(-20,0,13,1,11,8,"iv"),
    box(20,0,13,1,11,8,"iv")];
  const telescope=[box(0,0,2,12,10,2,"ash"),rod(0,0,3,0,0,26,2.8,"steel"),
    box(-7,0,30,5,10,4,"steel"),box(7,0,30,5,10,4,"steel"),
    box(0,0,30,2,8,3,"slate"),box(-7,-10,30,4,2,4,"ink"),
    box(7,-10,30,4,2,4,"ink"),
    rod(-7,-9,30,-7,13,30,3.1,"steel"),rod(7,-9,30,7,13,30,3.1,"steel"),
    oval(-7,14,30,3,2,3,"ink"),oval(7,14,30,3,2,3,"ink")];
  const seaPine=[rod(0,0,0,2,0,43,3.7,"wood"),rod(2,0,28,-29,5,37,2,"wood"),
    rod(2,0,30,27,-4,46,2.1,"wood"),oval(-29,5,39,27,11,8,"moss"),
    oval(28,-4,48,26,12,8,"lime"),oval(4,0,54,21,10,6,"moss")];
  const whitePlum=[rod(-3,0,0,-4,0,36,3.3,"wood"),rod(-4,0,21,-23,3,32,1.5,"wood"),
    oval(-23,3,34,17,14,9,"iv"),oval(15,-4,38,19,14,10,"foam"),
    oval(-3,2,43,16,12,7,"iv")];
  const redPlum=[rod(0,0,0,0,0,37,3.1,"wood"),rod(0,0,25,20,3,38,1.7,"wood"),
    oval(-16,-1,35,15,12,8,"pink"),oval(19,3,40,17,13,9,"red"),
    oval(-2,0,45,15,12,7,"pink")];
  const oshimaCherry=[rod(0,0,0,1,0,43,4,"wood"),rod(0,0,27,-24,5,38,1.7,"wood"),
    oval(-26,5,40,21,15,10,"iv"),oval(21,-3,44,20,16,11,"lime"),
    oval(0,0,52,17,14,8,"iv")];
  const yaezakura=[rod(-3,0,0,-5,0,40,3.8,"wood"),rod(-5,0,25,23,3,36,1.7,"wood"),
    oval(-25,3,39,19,15,10,"pink"),oval(21,-3,41,20,16,10,"iv"),
    oval(0,0,49,17,12,7,"pink")];
  const camellia=[rod(0,0,0,0,0,30,2.9,"wood"),oval(-13,3,31,17,15,10,"moss"),
    oval(14,-2,34,18,15,10,"lime"),oval(0,0,40,15,12,7,"moss"),
    oval(-18,6,39,3,3,2,"red"),oval(15,-2,42,4,3,2,"red")];
  const azaleaBed=[oval(-22,0,9,17,13,8,"moss"),oval(-2,-4,11,20,14,9,"lime"),
    oval(20,4,9,18,13,8,"moss"),oval(-23,0,19,8,6,4,"pink"),
    oval(0,-4,21,8,6,4,"red"),oval(21,4,19,8,6,4,"pink")];
  const longAzalea=[oval(-26,1,7,12,10,6,"lime"),oval(-9,-3,9,14,11,7,"moss"),
    oval(11,2,10,16,12,8,"lime"),oval(29,-1,8,11,9,6,"moss"),
    oval(-27,2,15,5,4,3,"red"),oval(-9,-3,17,6,5,3,"pink"),
    oval(12,2,19,7,5,3,"red"),oval(29,-1,15,5,4,3,"pink")];
  const gardenRock=[oval(-17,0,5,19,13,7,"ash"),oval(13,4,7,15,12,8,"slate"),
    oval(-17,0,12,9,6,3,"moss"),oval(13,4,15,7,5,3,"lime")];
  const coastClump=[oval(-17,0,5,16,13,6,"slate"),oval(12,5,4,14,11,5,"ash"),
    oval(-5,-5,9,8,7,3,"tea"),rod(20,4,0,23,4,18,1.1,"moss"),
    rod(26,0,0,29,0,16,1.1,"lime")];
  const sign=[rod(-18,0,0,-18,0,27,1.4,"wood"),rod(18,0,0,18,0,27,1.4,"wood"),
    box(0,0,27,23,2,15,"wood"),box(0,2,27,18,1,11,"iv"),
    box(0,3,28,12,1,2,"ink")];
  const seaCells=new WeakMap();

  registerRegionalField(withJapanFortEntrance({country:"chiba",id:54,key:"tateyama",place:"館山市",
    name:"館山城と鏡ヶ浦",site:"館山市館山・城山公園と館山湾",
    landmark:"八犬伝博物館の天守閣、山頂の双眼鏡、四季の花、鏡ヶ浦の海",
    description:"城山の上には館山城の形をした八犬伝博物館がある。梅や桜、ツツジが咲く小径を上ると、山頂から鏡ヶ浦の海と館山の町を見渡せる。",
    sources:[["館山市｜城山公園の丘陵、天守、花木、日本庭園","https://www.city.tateyama.chiba.jp/tosikeikaku/page000890.html"],
      ["館山市｜山頂広場、双眼鏡、鏡ヶ浦、八犬伝博物館","https://www.city.tateyama.chiba.jp/tosikeikaku/page000897.html"],
      ["館山市｜館山城跡の急崖と里見氏の歴史","https://www.city.tateyama.chiba.jp/syougaigaku/page100184.html"],
      ["館山市｜館山城の天守閣と博物館本館","https://www.city.tateyama.chiba.jp/files/300375216.pdf#page=11"],
      ["館山市｜梅と水仙、城山の桜","https://www.city.tateyama.chiba.jp/kikaku/page026452.html"]],
    terrain,fort:castle,fortScale,
    build(art,{renderer,model,sceneryFrame}){
      const ground=terrain.build(renderer,art.camera),scene=createFieldScenery(ground,sceneryFrame,colors.lawn,art.camera.pitch);
      const volume=renderer.sculpt(castle.join(";"),1,1,{radius:70,height:96});
      const canvas=document.createElement("canvas");renderer.drawStack(canvas,volume,heading);
      for(const [name,parts] of [["city-museum",museum],["tea-pavilion",teaPavilion],
        ["view-binoculars",telescope],["sea-pine",seaPine],["white-plum",whitePlum],
        ["red-plum",redPlum],["oshima-cherry",oshimaCherry],["yaezakura",yaezakura],
        ["camellia",camellia],["azalea-bed",azaleaBed],["long-azalea",longAzalea],
        ["garden-rock",gardenRock],["coast-clump",coastClump],["guide-sign",sign]])model(name,parts);
      const put=(name,u,v,size=1,angle=heading)=>scene.place(name,u,v,size,angle);
      put("city-museum",807,407,1.15,heading-90);
      put("tea-pavilion",347,426,1.17,heading-90);
      put("view-binoculars",240,295,1.25,heading-90);
      put("guide-sign",900,355,1.04,heading-90);
      for(const [u,v,s] of [[124,406,1.24],[229,440,1.19],[496,-282,1.32],
        [930,-272,1.25],[1139,-300,1.18],[1009,490,1.29]])put("sea-pine",u,v,s);
      for(const [u,v,s] of [[196,512,1.14],[602,451,1.21],[1073,404,1.16],
        [319,-315,1.18]])put("white-plum",u,v,s);
      for(const [u,v,s] of [[260,500,1.19],[511,548,1.13],[961,547,1.25]])put("red-plum",u,v,s);
      for(const [u,v,s] of [[486,500,1.24],[746,534,1.16],[1175,443,1.27]])put("oshima-cherry",u,v,s);
      for(const [u,v,s] of [[651,398,1.26],[1088,541,1.19]])put("yaezakura",u,v,s);
      for(const [u,v,s] of [[117,535,1.12],[431,517,1.19],[711,-247,1.1],
        [897,491,1.18],[1225,524,1.13]])put("camellia",u,v,s);
      for(const [u,v,s] of [[225,373,1.04],[547,324,1.12],[899,325,1.08],
        [1114,361,1.17],[368,541,1.03],[1022,611,1.1]])put("azalea-bed",u,v,s);
      put("long-azalea",545,412,1.13,heading+13);
      put("long-azalea",1044,339,1.15,heading-18);
      for(const [u,v,s] of [[91,452,1.02],[604,511,1.11],[735,441,1.06],
        [1174,574,1.12]])put("garden-rock",u,v,s);
      for(const [u,v,s] of [[870,-296,1.09],[1068,-303,1.13]])put("coast-clump",u,v,s);
      return {...scene,terrain:ground,name:this.name,description:this.description,hasMotion:true,
        paintMotion(ctx,view,time){
          if(time==null)return;
          const mask=ground.waterMask(ctx,view),dot=fieldSeaPixel(view,mask);
          let cells=seaCells.get(view);
          if(!cells){cells=[];const step=3.5*view.scale;
            for(let row=0;row*step<view.height;row++)for(let col=0;col*step<view.width;col++){
              const x=(Math.round(col*step)+Math.round((col+1)*step))>>1;
              const y=(Math.round(row*step)+Math.round((row+1)*step))>>1;
              if(mask[y*view.width+x])cells.push([x,y]);
            }
            seaCells.set(view,cells);
          }
          ctx.save();ctx.fillStyle="#d9eeed";
          for(const [x,y] of cells){
            const sweep=((x*.34+y*.46-time*43+1700)%91+91)%91;
            const curl=sin(x*.12-y*.18+time*.9);
            if(sweep<3.2&&curl>-.05){ctx.globalAlpha=.38;dot(ctx,x,y);}
            else if(sweep>44&&sweep<45.5&&curl>.55){ctx.globalAlpha=.17;dot(ctx,x,y);}
          }
          ctx.restore();
        },
        drawEnemyFort(ctx,x,y,scale){
          let image=canvas;
          if(ctx.fortCut){image=document.createElement("canvas");
            renderer.drawStack(image,volume,heading,{removeBottom:Math.floor(volume.count*ctx.fortCut.progress)});
            ctx.fortCut.stamped=true;}
          const s=scale*fortScale;
          ctx.drawImage(image,Math.round(x-volume.frameHalf*s),Math.round(y-volume.floor*s),
            Math.round(image.width*s),Math.round(image.height*s));
        }};
    }},90,20));
})();
