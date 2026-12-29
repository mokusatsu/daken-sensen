"use strict";

(() => {
  const {box,oval,rod}=fieldShapes,heading=battleArt.camera.heading,fortScale=1.07;
  const {noise}=createFieldTerrainGrid();
  const colors={lawn:"#8eaa72",leaf:"#76945d",woodland:"#637d52",path:"#baa98c",stone:"#aaa69a",
    court:"#c9baa1",soil:"#927f62",terrace:"#7e9b61",cliff:"#7a8061",ditch:"#657752",moss:"#6b8357"};
  function sample(u,v){
    const n=noise(u/103,v/96),f=noise(u/18,v/22);
    let z=0,material=n>.57?"lawn":n<.27?"woodland":"leaf";
    // 岩屋古墳の方形の三段盛土と二重の堀。中央の通行帯から離して置く。
    const q=Math.max(Math.abs(u-558)*.91,Math.abs(v-584));
    if(q<234){
      if(q>204&&q<220){z=-7;material="ditch";}
      else if(q>178&&q<193){z=-7;material="ditch";}
      else if(q<55){z=42;material="terrace";}
      else if(q<107){z=28;material="terrace";}
      else if(q<155){z=14;material="terrace";}
      else {z=0;material=q<175?"cliff":"soil";}
      if(q<155&&f>.85)material="cliff";
    }
    // 101号墳は円い復元墳丘。環状の溝と埴輪の列を方墳と区別する。
    const r=Math.hypot((u-257)*.88,v+506);
    if(r<144){
      if(r>107&&r<128){z=-7;material="ditch";}
      else if(r<47){z=21;material="lawn";}
      else if(r<82){z=14;material="terrace";}
      else {z=3.5;material="soil";}
    }
    if(v< -320&&r>150){
      z=3.5*Math.min(5,Math.floor((-v-320)/67));
      material=n>.55?"woodland":"leaf";
    }
    if(v>291&&q>240){
      z=-3.5*Math.min(5,Math.floor((v-291)/65));
      material=n>.52?"woodland":"moss";
    }
    // 正堂南面の石敷きから園路、道路を越え古墳の外周路へ続く。
    if(Math.abs(v)<67){z=0;material=Math.abs(v)<45?"path":"court";}
    if(Math.abs(v-222)<20){z=0;material="path";}
    if(Math.abs(v+227)<17){z=0;material="path";}
    if(Math.abs(u-512)<17&&v> -258&&v<300){z=0;material="path";}
    if(Math.abs(u-826)<18&&v> -275&&v<255){z=0;material="path";}
    if(u>735&&u<1110&&v>89&&v<181){z=0;material=f>.89?"stone":"court";}
    if(Math.abs(u-736)<13&&v>215&&v<555){z=0;material="path";}
    if(Math.abs(u-736)<27&&v>=555&&v<618){z=0;material="court";}
    if(Math.abs(u-257)<13&&v< -227&&v> -407){z=0;material="path";}
    return {z,material};
  }
  const terrain={base:"land",color:colors.lawn,floorColor:colors.path,colors,sample,features:[],
    walkableMaterials:new Set(Object.keys(colors)),
    build(renderer,camera){return bakeRegionalSurface(renderer,camera,this,410,20,[.69,.81,.92,1,1.08,1.17,1.24]);}};

  // 横長の平屋講堂。正面と側面のベランダ、白と青の下見板、控室と演壇の突出。
  function oldHall(){
    const width=1.7;
    const b=(x,y,z,rx,ry,rz,m)=>box(x*width,y,z,rx*width,ry,rz,m);
    const l=(x,y,z,ex,ey,ez,r,m)=>rod(x*width,y,z,ex*width,ey,ez,r,m);
    const p=[b(0,-7,2,64,30,2,"ink"),b(0,-12,17,60,25,15,"iv"),
      b(-56,-8,14,16,20,12,"iv"),b(56,-8,14,16,20,12,"iv"),
      b(0,-38,14,19,15,12,"iv"),b(0,17,3,59,11,3,"ash"),
      b(0,31,2,22,8,2,"ash"),b(0,30,11,9,2,9,"deep"),
      b(0,34,23,14,3,2,"steel")];
    for(const x of [-58,-43,-28,-14,14,28,43,58]){
      p.push(b(x,29,17,1.7,1.7,17,"iv"));
      p.push(b(x,24,15,1,1,7,"sea"));
    }
    p.push(b(0,30,31,65,8,2,"slate"),b(0,24,34,65,13,2,"steel"));
    for(const y of [-27,-14,0,13])for(const x of [-74,74]){
      p.push(b(x,y,17,2,1.7,17,"iv"));
      p.push(b(x,y,22,2.3,4,8,"sea"));
    }
    for(const z of [12,21]){
      for(const x of [-52,-37,-22,22,37,52])p.push(b(x,-38,z,5,1,4,"sea"));
      p.push(b(0,-54,z,5,1,4,"sea"));
    }
    for(const y of [-26,-13,1,14])for(const side of [-1,1]){
      p.push(b(side*74,y,18,2,5,8,"steel"));
      p.push(b(side*76,y,20,1,4,6,"sea"));
    }
    for(const z of [8,20,30])p.push(b(0,-38,z,59,1,1,"steel"));
    p.push(b(0,-12,34,78,37,2,"slate"));
    for(let k=0;k<9;k++)p.push(b(0,-12,36+k,78-k*1.8,37-k*3.3,1,k%3===0?"steel":"slate"));
    p.push(b(0,-12,46,63,2,1,"ink"),l(-62,-12,45,-62,-12,53,1,"gold"),
      l(62,-12,45,62,-12,53,1,"gold"));
    for(const side of [-1,1])for(let k=0;k<6;k++)p.push(b(side*56,-8,30+k,17-k*1.4,21-k*2,1,"slate"));
    p.push(b(0,-39,28,21,19,2,"steel"),b(0,-39,32,17,14,2,"slate"));
    for(const x of [-13,13])p.push(b(x,32,11,2,2,9,"wood"));
    for(const y of [33,36,39])p.push(b(0,y,1,24-(y-33)*2,4,1,"ash"));
    return p;
  }
  // 風土記の丘資料館は正堂と異なる陸屋根と低い入口の公共建築。
  const museum=[box(0,-5,2,42,26,2,"ash"),box(-15,-5,17,25,23,15,"iv"),
    box(26,-9,26,17,18,24,"iv"),box(26,-9,51,20,21,2,"steel"),
    box(-15,-5,33,28,26,2,"slate"),box(0,21,9,10,2,8,"deep"),
    box(0,24,19,28,3,2,"wood")];
  for(const x of [-31,-19,-7,8,29])museum.push(box(x,20,19,4,1,6,"sea"));
  for(const y of [-21,-9,4,15])museum.push(box(46,y,31,1,4,6,"sea"));
  const haniwa=[box(-26,0,2,6,6,2,"clay"),oval(-26,0,15,5,5,12,"clay"),
    oval(-26,0,27,7,6,4,"tea"),box(-26,7,17,2,1,3,"ink"),
    box(-7,-5,2,7,5,2,"clay"),oval(-7,-5,16,6,5,13,"tan"),
    oval(-7,-5,29,7,6,4,"clay"),rod(-13,-5,17,-20,-5,22,1.5,"tan"),
    box(15,3,2,5,6,2,"clay"),oval(15,3,15,5,5,12,"clay"),
    oval(15,3,26,8,6,4,"tan"),rod(21,3,17,29,3,22,1.5,"clay"),
    box(32,-3,2,6,5,2,"clay"),oval(32,-3,12,6,5,9,"tan"),
    oval(32,-3,23,5,5,4,"clay")];
  const chamber=[box(0,-2,2,27,11,2,"ash"),box(-18,-2,12,9,12,10,"ash"),
    box(18,-2,12,9,12,10,"ash"),box(0,-13,21,27,3,4,"ash"),
    box(0,5,14,8,1,9,"ink"),box(0,8,5,10,5,2,"clay")];
  const oak=[rod(0,0,0,-4,1,33,4,"wood"),rod(-3,1,23,-24,7,44,1.9,"wood"),
    oval(-23,8,45,20,16,12,"moss"),oval(17,-8,43,21,15,14,"lime"),oval(0,6,54,20,16,10,"moss")];
  const konara=[rod(0,0,0,3,1,29,3.3,"wood"),rod(3,1,19,18,8,36,1.5,"wood"),
    oval(-13,-4,39,16,15,11,"lime"),oval(16,7,37,18,14,9,"moss"),oval(2,0,46,15,13,10,"lime")];
  const pine=[rod(0,0,0,1,0,40,3,"wood"),rod(1,0,25,-24,4,33,2,"wood"),
    rod(1,0,29,23,-5,38,1.7,"wood"),oval(-24,3,35,16,11,7,"moss"),
    oval(23,-6,40,17,12,8,"moss"),oval(0,1,49,18,12,8,"moss")];
  const zelkova=[rod(0,0,0,-2,0,39,3.5,"wood"),rod(-2,0,25,-18,-5,45,1.8,"wood"),
    oval(-18,-5,46,18,15,11,"lime"),oval(13,6,50,18,16,12,"moss"),oval(-2,3,58,16,13,9,"lime")];
  const chestnut=[rod(0,0,0,-3,2,36,3.6,"wood"),rod(-2,2,20,-21,5,41,1.8,"wood"),
    oval(-20,4,44,18,14,13,"moss"),oval(14,-5,45,21,15,12,"lime"),
    oval(-2,9,54,16,14,10,"moss")];
  const maple=[rod(0,0,0,5,0,30,2.7,"wood"),rod(5,0,22,20,6,38,1.5,"wood"),
    oval(-13,-4,39,16,13,9,"red"),oval(18,7,40,18,15,10,"apr"),
    oval(4,-7,48,14,11,8,"red")];
  const understory=[oval(-25,2,5,16,11,7,"moss"),oval(0,-5,7,18,14,9,"lime"),
    oval(22,5,5,16,12,7,"moss"),oval(-11,13,11,11,9,5,"lime")];
  const fernBank=[oval(-22,0,4,13,8,4,"moss"),rod(-25,0,2,-37,4,17,1,"lime"),
    rod(-14,-3,2,-7,-8,22,1,"moss"),oval(5,2,4,14,10,5,"lime"),
    rod(6,2,2,20,7,20,1,"moss"),rod(21,-1,2,30,-7,16,1,"lime")];
  const sign=[box(0,0,2,20,4,2,"ash"),rod(-14,0,2,-14,0,30,2,"wood"),
    rod(14,0,2,14,0,30,2,"wood"),box(0,0,29,19,3,12,"wood"),box(0,4,29,16,1,9,"iv")];
  const fort=oldHall();
  registerRegionalField(withJapanFortEntrance({country:"chiba",id:16,key:"sakae",place:"栄町",
    name:"旧学習院初等科正堂と岩屋古墳",site:"栄町龍角寺・房総のむら風土記の丘エリア",
    landmark:"白と青の長いベランダを持つ正堂、三段の方墳と二重の堀",
    description:"旧学習院初等科正堂の石敷きテラスから芝生へ出ると、古墳群の散策路が続きます。埴輪が並ぶ101号墳や、三段に盛られた岩屋古墳を訪ねられます。",
    sources:[
      ["房総のむら｜正堂の白青の外壁、横長の平面、南側の入口","https://www.chiba-muse.or.jp/MURA/files/1519311021626/simple/gakusyuuinn.pdf#page=3"],
      ["房総のむら｜正堂前の芝生・石敷きテラス・階段の写真","https://www.chiba-muse.or.jp/MURA/visit/page-1518939351819/page-1520900515388/page-1518878189486/"],
      ["房総のむら｜101号墳と岩屋古墳の形状と二重の堀","https://www.chiba-muse.or.jp/MURA/facility/page-1519312671176/"],
      ["成田市｜101号墳は正堂の南約150メートル","https://www.city.narita.chiba.jp/shisei/page0152_00061.html"],
      ["栄町｜房総のむら園内案内図","https://www.town.sakae.chiba.jp/data/doc/1334882266_doc_1_7.pdf#page=1"]],
    terrain,fort,fortScale,
    build(art,{renderer,model,sceneryFrame}){
      const ground=terrain.build(renderer,art.camera),scene=createFieldScenery(ground,sceneryFrame,colors.lawn,art.camera.pitch);
      const school=renderer.sculpt(fort.join(";"),1,1,{radius:153,height:60});
      const schoolSprite=document.createElement("canvas");
      renderer.drawStack(schoolSprite,school,heading);
      for(const [n,p] of [["風土記の丘資料館",museum],["埴輪列",haniwa],
        ["石室の入口",chamber],["大楢",oak],["小楢",konara],["赤松",pine],["欅",zelkova],
        ["栗",chestnut],["楓",maple],["雑木の下草",understory],["シダの群れ",fernBank],["散策路案内",sign]])model(n,p);
      const put=(n,u,v,s=1,a=heading)=>scene.place(n,u,v,s,a);
      put("風土記の丘資料館",1140,-458,1.16,heading);
      put("埴輪列",268,-610,1.27,heading+28);
      put("石室の入口",736,595,1.14,heading);
      put("大楢",132,-367,1.34,heading);
      put("小楢",487,-409,1.29,heading);
      put("赤松",741,-439,1.35,heading);
      put("欅",932,411,1.31,heading);
      put("栗",1164,427,1.28,heading);
      put("楓",1230,-298,1.12,heading);
      put("雑木の下草",368,-340,1.22,heading+11);
      put("シダの群れ",1141,321,1.17,heading-9);
      put("散策路案内",100,-302,1.08,heading);
      return {...scene,terrain:ground,name:this.name,description:this.description,
        drawEnemyFort(ctx,x,y,scale){
          const size=scale*fortScale,frame=ctx.fortCut?document.createElement("canvas"):schoolSprite;
          if(ctx.fortCut){
            renderer.drawStack(frame,school,heading,{removeBottom:Math.floor(school.count*ctx.fortCut.progress)});
            ctx.fortCut.stamped=true;
          }
          ctx.drawImage(frame,Math.round(x-school.frameHalf*size),Math.round(y-school.floor*size),
            Math.round(frame.width*size),Math.round(frame.height*size));
        }};
    }},49*fortScale));
})();
