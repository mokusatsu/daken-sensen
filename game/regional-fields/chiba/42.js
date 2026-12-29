"use strict";

(() => {
  const {box,oval,rod,taper}=fieldShapes;
  const heading=battleArt.camera.heading,fortScale=1.05;
  const {noise}=createFieldTerrainGrid();
  const colors={road:"#a79a86",roadEdge:"#d0c1a6",court:"#b9b09d",stair:"#c8bcaa",
    soil:"#8c7863",grass:"#8ba076",grove:"#667e5b",pine:"#526e56",
    bamboo:"#719067",stone:"#96998b",moss:"#708263",bank:"#a99e84",
    reed:"#829774",shallow:"#609ca3",river:"#468c9a",deepRiver:"#36798b",glint:"#90bfbd"};
  const wet=new Set(["shallow","river","deepRiver","glint"]);
  const {sin,abs,max,min,floor,hypot}=Math;
  const road=u=>6*sin(u/191)+5*sin((u-360)/81);
  const northRoad=u=>-302-26*sin(u/151);
  const townRoad=u=>319+21*sin(u/184);
  const shore=u=>502+29*sin(u/179)+9*sin(u/62);
  function sample(u,v){
    const n=noise(u/96,v/83),f=noise(u/18,v/19),dv=v-road(u),bank=shore(u);
    if(v>bank+20)return {z:-17.5,material:v<bank+55?"shallow":f>.78?"glint":n>.5?"river":"deepRiver"};
    let z=0,material=n>.55?"grass":"grove";
    if(v>bank-21){z=-10.5;material=f>.54?"bank":"reed";}
    else if(v>bank-87){z=-7;material=n>.5?"reed":"bank";}
    else if(v>244){z=-3.5*min(5,floor((v-244+11*sin(u/113))/56));
      material=n>.51?"grass":"soil";}
    if(v< -215){z=3.5*min(8,floor((-v-215+15*sin(u/86))/57));
      material=n>.57?"bamboo":n<.26?"pine":"grove";}
    // 本丸の段丘は森へ続き、主路からの登城路で上る。
    const mound=hypot((u-407)/240,(v+371)/137);
    if(mound<1.18&&v< -239){z=max(z,3.5*Math.ceil(max(0,1.16-mound)*6));
      material=mound>.86?"stone":n>.47?"moss":"grove";}
    if(v< -236&&abs(v-northRoad(u))<20)material="stair";
    if(v>245&&v<bank-68&&abs(v-townRoad(u))<20)material="road";
    if(abs(dv)<48){z=0;material=abs(dv)<35?"road":"roadEdge";}
    if(u>399&&u<433&&v< -36&&v>northRoad(u)-33){material=v< -215?"stair":"road";
      z=v< -215?3.5*min(4,floor((-v-215)/57)):0;}
    if(u>821&&u<858&&v>37&&v<townRoad(u)+24){material="road";
      z=v>244?-3.5*min(3,floor((v-244)/56)):0;}
    if(u>635&&u<899&&v>townRoad(u)-48&&v<townRoad(u)+53){
      material=f>.62?"court":"road";
      z=v>244?-3.5*min(3,floor((v-244)/56)):0;}
    if(((u>689&&u<743)||(u>828&&u<888))&&v>townRoad(u)+33&&v<454){
      material="court";z=-3.5*min(3,floor((v-244)/56));}
    if(u>245&&u<550&&v< -312&&v> -440){material=n>.53?"court":"stone";
      z=3.5*min(3,floor((-v-215)/57));}
    // 本丸の東側より低い二の丸跡。登城路から薬医門と大井戸へ道が分かれる。
    const ninomaru=hypot((u-690)/180,(v+340)/110);
    if(ninomaru<1){z=0;material=ninomaru>.82?"stone":f>.58?"court":"soil";}
    if(u>628&&u<664&&v>northRoad(u)&&v<road(u)-32){
      z=v< -240?3.5*min(2,floor((-v-240)/57)):0;
      material=v< -240?"stair":"road";}
    if(abs(dv)<188)z=0;
    return {z,material};
  }
  const terrain={base:"land",color:colors.grass,floorColor:colors.road,colors,sample,features:[],
    walkableMaterials:new Set(Object.keys(colors).filter(m=>!wet.has(m))),
    isWater:(u,v)=>wet.has(sample(u,v).material),
    build(renderer,camera){return bakeRegionalSurface(renderer,camera,this,405,19,[.7,.83,.93,1,1.08,1.18,1.29],wet,"deepRiver");}};

  // 現在の本丸に立つ三層四階の天守閣造りの博物館。白壁・黒瓦・入母屋破風と石垣を描く。
  const castle=[box(0,0,2,50,38,3,"ash")];
  for(let i=0;i<6;i++)castle.push(box(0,0,5+i*3.5,49-i*1.8,36-i*1.2,3.5,i%2?"ash":"slate"));
  castle.push(box(0,0,28,38,30,6,"iv"),box(0,0,39,35,27,12,"iv"),
    box(0,31,33,14,3,11,"deep"),box(0,35,28,20,7,2,"ash"));
  for(const x of [-29,-17,17,29])castle.push(box(x,30,39,4,1,6,"ink"));
  for(const y of [-20,-8,8,20])castle.push(box(-36,y,40,1,3,5,"ink"),box(36,y,40,1,3,5,"ink"));
  castle.push(box(0,0,52,45,36,2,"ink"),box(0,0,55,43,34,2,"slate"),
    box(0,0,57,37,28,2,"slate"),box(0,0,59,31,22,2,"ink"),
    box(0,0,61,25,17,2,"slate"),rod(-24,0,63,24,0,63,1.4,"iv"),
    box(0,0,67,25,18,5,"iv"),box(0,0,75,23,16,8,"iv"));
  for(const x of [-15,-5,5,15])castle.push(box(x,17,73,2,1,5,"ink"),box(x,-17,73,2,1,5,"ink"));
  castle.push(box(0,0,84,32,25,2,"ink"),box(0,0,87,30,23,2,"slate"),
    box(0,0,90,25,18,2,"slate"),box(0,0,92,20,13,2,"ink"),
    rod(-19,0,94,19,0,94,1.2,"iv"),
    box(0,0,98,16,12,4,"iv"),box(0,0,104,15,11,5,"iv"));
  for(const x of [-10,0,10])castle.push(box(x,11,100,2,1,5,"ink"),box(x,-11,100,2,1,5,"ink"));
  castle.push(box(0,0,111,23,18,2,"ink"),box(0,0,114,21,16,2,"slate"),
    box(0,0,116,17,12,2,"slate"),box(0,0,118,12,8,2,"ink"),
    rod(-11,0,120,11,0,120,1.1,"iv"));
  // 二つの入母屋破風を前面へ突き出し、単純な段屋根にならない輪郭を作る。
  castle.push(box(-26,24,58,18,13,2,"ink"),box(-26,24,61,16,11,2,"slate"),
    box(-26,24,64,11,7,2,"iv"),box(-26,33,53,8,1,9,"iv"),
    box(24,13,88,11,11,2,"ink"),box(24,13,91,9,8,2,"slate"),
    box(24,21,85,6,1,7,"iv"));
  for(const [x,y] of [[-40,-30],[-40,30],[40,-30],[40,30]])castle.push(rod(x,y,5,x,y,27,1.5,"ash"));
  for(let i=0;i<castle.length;i++){
    const piece=castle[i].split(" ");
    piece[3]=String(+piece[3]*.84);
    piece[6]=String(+piece[6]*.84);
    castle[i]=piece.join(" ");
  }

  // 二の丸御殿の薬医門。開いた門口、前後にずれた柱、深い切妻屋根を残す。
  const gate=[box(-28,5,2,7,8,2,"ash"),box(28,5,2,7,8,2,"ash"),
    box(-28,5,17,5,5,16,"wood"),box(28,5,17,5,5,16,"wood"),
    box(-27,-12,13,4,4,12,"wood"),box(27,-12,13,4,4,12,"wood"),
    box(-28,5,29,7,7,3,"deep"),box(28,5,29,7,7,3,"deep"),
    box(0,5,31,35,5,3,"wood"),box(0,-12,26,32,4,3,"wood"),
    box(-21,8,14,3,2,12,"deep"),box(21,8,14,3,2,12,"deep"),
    box(0,3,37,43,23,2,"ink"),box(0,3,40,42,17,2,"slate"),
    box(0,3,43,40,11,2,"ink"),box(0,3,46,37,5,2,"slate"),
    rod(-38,-18,38,-38,3,47,1.3,"wood"),rod(-38,3,47,-38,24,38,1.3,"wood"),
    rod(38,-18,38,38,3,47,1.3,"wood"),rod(38,3,47,38,24,38,1.3,"wood"),
    box(0,26,34,36,2,2,"wood")];
  // 現在の大井戸は露天の広い開口。低い石の縁と深い暗がりを分ける。
  const well=[oval(0,0,2,34,31,3,"slate"),oval(0,0,5,31,28,4,"ash"),
    oval(0,0,9,26,23,1,"slate"),oval(0,0,10,23,20,1,"deep"),
    oval(0,-2,10,18,16,1,"ink"),
    box(-29,3,9,3,9,1,"ash"),box(28,-4,9,3,8,1,"slate")];
  const teaHouse=[box(0,0,2,30,20,2,"ash"),box(0,0,16,27,18,13,"wood"),
    box(0,20,15,15,2,12,"deep"),box(0,22,15,9,1,10,"tan"),
    box(0,0,30,36,26,2,"ink"),box(0,0,33,33,23,2,"slate"),
    box(0,0,36,26,16,2,"slate"),box(-28,2,17,1,13,8,"iv"),
    box(28,2,17,1,13,8,"iv")];
  for(const x of [-20,-10,0,10,20])teaHouse.push(box(x,22,15,1,1,11,"wood"));
  const store=[box(0,0,2,25,21,2,"ash"),box(0,0,16,23,19,13,"iv"),
    box(0,20,13,14,2,12,"wood"),box(0,23,11,8,1,10,"deep"),
    box(0,0,31,29,25,2,"ink"),box(0,0,34,26,22,2,"slate"),
    box(0,0,37,18,14,2,"slate"),
    box(-22,8,17,1,7,8,"wood"),box(22,8,17,1,7,8,"wood")];
  const cherry=[rod(0,0,0,1,0,37,3.5,"wood"),rod(1,0,21,-19,5,36,1.7,"wood"),
    rod(1,0,25,20,-3,40,1.8,"wood"),oval(-23,5,37,18,13,9,"pink"),
    oval(22,-3,41,18,13,9,"iv"),oval(0,0,49,17,13,7,"pink")];
  const pine=[rod(0,0,0,3,0,43,3.8,"wood"),rod(3,0,25,-25,5,38,2,"wood"),
    rod(3,0,29,27,-3,45,2,"wood"),oval(-29,5,40,24,11,8,"moss"),
    oval(28,-3,47,25,11,8,"lime"),oval(3,0,55,22,11,7,"moss")];
  const bamboo=[rod(-23,0,0,-23,0,53,1.6,"lime"),rod(-9,-3,0,-9,-3,57,1.7,"moss"),
    rod(5,2,0,5,2,50,1.6,"lime"),rod(20,-1,0,20,-1,55,1.7,"moss"),
    oval(-25,0,48,11,8,7,"moss"),oval(-8,-3,52,10,8,7,"lime"),
    oval(19,-1,49,11,8,8,"moss")];
  const riverReed=[rod(-21,0,0,-22,0,22,1.2,"moss"),rod(-8,3,0,-7,3,27,1.1,"lime"),
    rod(7,-3,0,8,-3,20,1.1,"moss"),rod(23,2,0,23,2,25,1.2,"lime"),
    oval(-2,0,5,25,9,3,"tan")];
  const stonePile=[oval(-17,0,5,19,12,7,"ash"),oval(12,5,5,16,11,6,"slate"),
    oval(-16,1,13,10,7,2,"moss"),oval(12,5,11,9,6,2,"lime")];
  const waterCells=new WeakMap();

  registerRegionalField(withJapanFortEntrance({country:"chiba",id:42,key:"otaki",place:"大多喜町",
    name:"大多喜城と夷隅川",site:"夷隅郡大多喜町大多喜・上総大多喜城本丸跡と夷隅川沿い",
    landmark:"本丸跡の天守閣造りの博物館、登城路、石垣、夷隅川の崖",
    description:"夷隅川の急な崖の上に大多喜城跡がある。白壁と黒い瓦屋根の天守閣造りの建物を見上げながら坂を上ると、城下の町並みが木々の間に見える。",
    sources:[["千葉県立中央博物館｜本丸跡の三層四階の天守閣造り","https://www.chiba-muse.or.jp/NATURAL/sonan/page-1517929898059/"],
      ["千葉県立中央博物館｜現存建物と旧大多喜城の違い","https://www2.chiba-muse.or.jp/NATURAL/sonan/page-1517929898059/page-1517931450174/"],
      ["千葉県｜夷隅川の急崖と本丸、二の丸の遺構","https://www.pref.chiba.lg.jp/kkbunka/olypara-c/documents/chibabunkashisan-ichiran20190917.pdf#page=4"],
      ["千葉県教育委員会｜城下町の商家・街道","https://www.pref.chiba.lg.jp/kyouiku/bunkazai/bunkaisan/keikan/umiyama.html"],
      ["大多喜町｜白壁と黒い瓦屋根、桜のある城","https://www.town.otaki.chiba.jp/material/files/group/24/20220324-151413.pdf#page=1"]],
    terrain,fort:castle,fortScale,
    build(art,{renderer,model,sceneryFrame}){
      const ground=terrain.build(renderer,art.camera),scene=createFieldScenery(ground,sceneryFrame,colors.grass,art.camera.pitch);
      const volume=renderer.sculpt(castle.join(";"),1,1,{radius:72,height:110});
      const canvas=document.createElement("canvas");renderer.drawStack(canvas,volume,heading);
      for(const [name,parts] of [["ninomaru-yakuimon",gate],["ninomaru-oiido",well],
        ["town-tea-house",teaHouse],["town-store",store],["cherry",cherry],
        ["pine",pine],["bamboo",bamboo],["river-reed",riverReed],["moss-stones",stonePile]])model(name,parts);
      const put=(name,u,v,size=1,angle=heading)=>scene.place(name,u,v,size,angle);
      put("ninomaru-yakuimon",635,-320,1.2,heading+90);
      put("ninomaru-oiido",745,-395,1.3,heading+90);
      put("town-tea-house",715,425,1.13,heading-90);
      put("town-store",859,415,1.12,heading-90);
      for(const [u,v,s] of [[171,-411,1.24],[362,-482,1.33],[578,-429,1.17],
        [974,-424,1.29],[1119,-365,1.2],[505,409,1.2]])put("pine",u,v,s);
      for(const [u,v,s] of [[118,403,1.18],[545,-356,1.27],[1029,-318,1.19],
        [1163,397,1.3],[632,457,1.16]])put("cherry",u,v,s);
      for(const [u,v,s] of [[226,-490,1.12],[717,-474,1.2],[849,-423,1.07],
        [1158,-487,1.19],[359,416,1.1]])put("bamboo",u,v,s);
      for(const [u,v,s] of [[99,462,1.02],[368,479,1.12],[574,490,1.05],
        [940,478,1.13],[1192,475,1.04]])put("river-reed",u,v,s,heading+90);
      for(const [u,v,s] of [[102,-385,1.06],[599,-395,1.11],[939,-365,1.08],
        [263,447,1.06],[1087,422,1.09]])put("moss-stones",u,v,s);
      return {...scene,terrain:ground,name:this.name,description:this.description,hasMotion:true,
        paintMotion(ctx,view,time){
          if(time==null)return;
          const mask=ground.waterMask(ctx,view),dot=fieldSeaPixel(view,mask);
          let cells=waterCells.get(view);
          if(!cells){cells=[];const step=3.5*view.scale;
            for(let row=0;row*step<view.height;row++)for(let col=0;col*step<view.width;col++){
              const x=(Math.round(col*step)+Math.round((col+1)*step))>>1;
              const y=(Math.round(row*step)+Math.round((row+1)*step))>>1;
              if(mask[y*view.width+x])cells.push([x,y]);
            }
            waterCells.set(view,cells);
          }
          ctx.save();ctx.fillStyle="#b3ddd5";
          for(const [x,y] of cells){
            const band=((x*.48+y*.31-time*36+1600)%83+83)%83;
            if(band<2.7&&sin(x*.17-y*.13)>.05){ctx.globalAlpha=.36;dot(ctx,x,y);}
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
    }},43));
})();
