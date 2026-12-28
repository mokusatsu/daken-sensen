"use strict";

(() => {
  const heading=battleArt.camera.heading,yaw=heading*Math.PI/180;
  const at=([u,v,...rest])=>[-(u-500)*Math.sin(yaw)-v*Math.cos(yaw),(u-500)*Math.cos(yaw)-v*Math.sin(yaw),...rest];
  const {box,oval,rod,taper}=fieldShapes;
  const form=(shape,u,v,w,d,h,m)=>[shape,...at([u,v]),w,d,h,m];
  const face=(material,points,level=35,edge=5)=>({shape:"area",material,points:points.map(at),level,edge});
  const track=(material,points,width,level=35,edge=3)=>({shape:"line",material,points:points.map(at),width,level,edge});
  const prop=(label,parts,spots)=>({label,parts,at:spots.map(at)});


  // 海上へ張り出して見える円形の展望階と、それを支える白い脚。
  function freedomTower(){
    const p=[taper(0,0,0,5,30,27,1,"ash"),taper(0,0,5,3,27,25,1,"iv"),
      box(0,20,6,11,8,2,"tan"),box(0,23,3,13,9,1,"ash"),taper(0,0,7,38,10,6,1,"sky"),
      box(0,10,14,5,2,7,"deep"),taper(0,0,40,7,9,19,1,"iv"),taper(0,0,47,2,21,21,1,"gold"),
      taper(0,0,49,6,19,19,1,"sea"),taper(0,0,55,3,22,16,1,"iv"),taper(0,0,58,3,12,5,1,"sky"),rod(0,0,60,0,0,66,1,"gold")];
    for(let j=0;j<6;j++){
      const x=Math.cos(j*Math.PI/3),y=Math.sin(j*Math.PI/3);
      p.push(rod(22*x,22*y,7,10*x,10*y,28,3,"iv"),rod(10*x,10*y,28,12*x,12*y,46,2,"iv"),rod(19*x,19*y,49,19*x,19*y,55,1,"iv"));
    }
    return p;
  }
  const promenadeBlock=[box(0,0,13,29,16,13,"iv",1),box(0,0,27,31,18,2,"red"),box(0,0,30,27,14,1,"tea"),
    box(0,15,13,28,1,15,"sky"),box(-21,16,10,3,1,7,"deep"),box(-7,16,12,3,1,9,"deep"),box(8,16,12,3,1,9,"deep"),box(22,16,10,3,1,7,"deep"),
    box(-14,-12,32,12,6,4,"iv"),box(17,9,33,8,6,3,"clay")];
  const arcadeHouse=[box(0,-2,10,25,14,10,"clay",1),box(0,-2,21,27,16,2,"tan"),box(0,-1,24,24,13,1,"red"),
    ...[-17,0,17].flatMap(x=>[box(x,14,10,4,1,7,"deep"),box(x,15,18,5,1,2,"iv")]),box(0,16,4,28,2,1,"ash")];
  function coastalPalm(){
    const p=[rod(0,0,0,2,0,32,2.8,"wood"),rod(2,0,21,-5,3,39,2,"wood"),rod(-2,0,25,10,-4,44,2,"wood")];
    for(let i=0;i<9;i++){
      const a=i*Math.PI*2/9,x=Math.cos(a),y=Math.sin(a),z=42+(i%3)*2;
      p.push(rod(8,-3,41,8+x*14,-3+y*14,z,2.2,i%2?"moss":"lime"),rod(8+x*14,-3+y*14,z,8+x*27,-3+y*27,z-7,1.6,i%3?"moss":"lime"));
    }
    return p;
  }
  const waveRock=[oval(-12,-2,5,16,10,5,"slate"),oval(7,4,8,18,13,8,"ash"),oval(18,10,5,10,8,4,"tea"),box(-5,1,13,14,9,2,"iv")];
  const lamps=[box(0,0,1,3,3,1,"ash"),rod(0,0,2,0,0,23,.8,"deep"),box(0,0,25,3,3,2,"gold"),oval(0,0,28,4,4,2,"sun")];
  const seafrontKiosk=[box(0,0,3,16,10,3,"wood"),box(0,0,14,19,13,2,"sky"),box(0,0,17,15,9,1,"iv"),
    ...[-13,13].flatMap(x=>[rod(x,-8,0,x,-8,17,1,"wood"),rod(x,8,0,x,8,17,1,"wood")]),box(0,8,7,12,2,4,"red")];
  const taxi=[box(0,0,6,15,7,4,"gold"),box(1,0,12,10,7,3,"deep"),box(1,0,16,8,7,1,"iv"),...[-10,10].flatMap(x=>[-6,6].map(y=>oval(x,y,3,3,2,3,"ink")))];

  const terrain={
    type:"coast",base:"land",path:"paving",
    walkableMaterials:["ground","avenue","paving","promenade","plaza","lawn","garden","walk"],
    colors:{ground:"#b69e79",avenue:"#818082",paving:"#c4baa5",promenade:"#d1c398",plaza:"#d9c997",lawn:"#839e62",garden:"#608551",walk:"#aa8e69",ocean:"#3a8395",shallows:"#74adad",foam:"#bee2d4",reef:"#597777",tree:"#547d4f",rock:"#676160",cliff:"#7c675c",sky:"#a7b7b1",haze:"#81979a"},

    forms:[],
    features:[
      face("ocean",[[-1350,407],[52,367],[325,401],[579,448],[816,423],[1094,383],[1760,420],[1760,1700],[-1350,1700]],0,3),
      face("shallows",[[-900,390],[52,358],[322,393],[584,436],[820,411],[1098,371],[1720,400],[1680,454],[1100,424],[821,458],[570,482],[318,440],[37,405],[-900,448]],1,5),
      track("foam",[[-400,390],[52,380],[288,411],[382,437],[581,461],[695,445],[821,443],[1097,391],[1654,435]],8,3,3),
      face("reef",[[-555,305],[466,347],[559,376],[1130,320],[1682,333],[1682,406],[1096,378],[809,418],[577,441],[326,396],[51,362],[-566,394]],12,3),
      face("promenade",[[-500,163],[1220,163],[1344,318],[927,362],[544,390],[44,328],[-500,345]],35,2),
      face("garden",[[254,259],[416,247],[623,268],[732,326],[529,363],[317,324]],35,5),
      face("lawn",[[-364,-167],[1246,-168],[1214,136],[-300,136]],35,1),
      face("plaza",[[-120,-185],[65,-188],[189,-104],[190,101],[108,184],[-176,182]],35,3),
      face("paving",[[-305,-763],[1550,-772],[1570,-315],[-280,-315]],35,2),
      ...[-72,305,637,999,1328].map(x=>track("avenue",[[x,-825],[x,-162]],48,35,1)),
      track("avenue",[[-510,-491],[1560,-491]],55,35,1),
      track("avenue",[[-510,-224],[1560,-224]],72,35,2),
      track("paving",[[-500,116],[1400,116]],110,35,1),
      track("avenue",[[-500,118],[1400,118]],78,35,1),
      track("walk",[[-560,248],[160,247],[386,216],[697,235],[836,267],[1470,243]],23,35,2),
      ...[305,637,999].map(x=>track("paving",[[x,-183],[x,217]],29,35,1)),
      ...Array.from({length:34},(_,i)=>track("plaza",[[-225+44*i,118],[-203+44*i,118]],4,35,1))
    ]
  };
  const hotel=[box(0,0,29,32,19,29,"iv"),box(0,0,60,34,21,2,"ash"),box(14,0,64,14,12,3,"iv"),
    ...[9,21,33,45,54].flatMap(z=>[box(0,19,z,27,2,3,"sea"),box(0,20,z-4,31,3,1,"iv"),box(-32,0,z,1,12,2,"sky")])];
  const cornerInn=[box(0,1,16,29,17,16,"tan"),box(0,0,34,31,19,2,"iv"),box(13,1,39,16,14,4,"red"),
    box(0,18,8,26,2,6,"deep"),box(0,22,15,31,7,1,"gold"),...[-23,-8,8,23].flatMap(x=>[box(x,19,23,4,1,5,"sea"),rod(x,26,0,x,26,15,1,"iv")])];
  const suites=[box(0,0,12,31,17,12,"ash"),box(-8,-2,40,22,14,17,"sky"),box(-8,-2,58,24,16,1,"iv"),
    box(-14,-3,65,16,12,6,"iv"),box(-14,-4,72,17,13,1,"tea"),box(21,2,20,9,14,20,"tan"),
    ...[-24,-12,0,12].map(x=>box(x,13,40,2,2,16,"iv")),...[6,15,24].map(z=>box(0,17,z,29,1,2,"deep"))];
  const balcony=[box(0,0,18,30,15,18,"clay"),box(0,0,36,32,17,2,"iv"),box(0,-2,39,28,13,2,"red"),box(-7,-3,42,18,9,2,"red"),
    ...[10,25].flatMap(z=>[box(0,16,z,28,1,4,"sea"),box(0,18,z-4,31,4,1,"iv")]),
    ...[-25,-12,1,14,26].map(x=>box(x,18,16,1,2,16,"tan"))];
  const base=withJapanFortEntrance({
    country:"africa",id:29,key:"equatorial-guinea",place:"赤道ギニア",name:"バタ、自由の塔と大西洋の遊歩道",
    site:"バタのパセオ・マリティモ、自由の塔と海辺の庭園",
    landmark:"白い脚の上に円形の回転レストランを載せた自由の塔、海岸道路とヤシ並木",
    description:"バタの自由の塔には、食事をしながら大西洋と街の両方を眺められる席がある。白い脚に支えられた円盤のような部分が、ゆっくりと向きを変える回転レストランだ。",
    sources:[
      ["赤道ギニア政府｜高さ68メートルの自由の塔と円形の回転レストラン","https://www.guineaecuatorialpress.com/index.php/noticias/el_presidente_visita_algunas_de_las_obras_que_se_realizan_en_bata"],
      ["Lonely Planet｜バタの自由の塔と海辺の庭園","https://www.lonelyplanet.com/points-of-interest/torre-de-la-libertad/1554317"],
      ["赤道ギニア情報・報道・文化省｜自由の塔周辺の公共記念物","https://minfopressyculturage.com/el-ministerio-rehabilitara-monumentos-historicos-de-bata/"],
      ["OpenStreetMap｜バタのパセオ・マリティモ","https://www.openstreetmap.org/#map=16/1.8569/9.7575"]
    ],
    terrain,fort:freedomTower(),fortScale:1.34,
    props:[

      prop("海岸通りのホテル",hotel,[[26,-339,1.39,heading+90],[1203,-362,1.68,heading+90],[190,-682,1.46,heading+90],[865,-594,1.21,heading+90]]),
      prop("展望テラスのある宿",suites,[[463,-338,1.33,heading+90],[1140,-591,1.29,heading+90]]),
      prop("バルコニーのある中層棟",balcony,[[735,-380,1.46,heading+90],[398,-395,1.32,heading+90],[745,-597,1.37,heading+90]]),
      prop("角地の食堂",cornerInn,[[206,-332,1.25,heading+90],[900,-330,1.27,heading+90],[534,-677,1.25,heading+90]]),
      prop("遊歩道の集合住宅",promenadeBlock,[[123,-338,1.36],[545,-400,1.19],[1099,-399,1.18],[399,-585,1.51]].map(([x,y,k])=>[x,y,k,heading+90])),
      prop("赤い屋根のアーケード",arcadeHouse,[[555,-329,1.12],[813,-323,1.27],[900,-400,1.37],[1090,-333,1.24],[790,-689,1.25],[141,-590,1.25],[487,-597,1.18]].map(([x,y,k])=>[x,y,k,heading+90])),
      prop("海風のヤシ",coastalPalm(),[[-70,282,1.22,heading],[36,344,1.16,heading+14],[127,351,1.31,heading-5],[479,345,1.16,heading],[920,-370,1.2,heading+9],[1191,290,1.31,heading],[838,339,1.2,heading+16],[612,335,1.31,heading-9]]),
      prop("波を受ける岩礁",waveRock,[[-171,331,1.22,heading+4],[0,322,1.15,heading-7],[210,343,1.29,heading+5],[381,360,1.22,heading-6],[664,375,1.34,heading+3],[903,367,1.2,heading-5],[1192,332,1.3,heading+8]]),
      prop("海辺の売店",seafrontKiosk,[[71,278,1.11,heading+93],[267,290,1.18,heading+91],[507,280,1.1,heading+87],[1064,267,1.17,heading-89]]),
      prop("遊歩道の街灯",lamps,[[16,261,1.15,heading],[129,261,1.12,heading],[248,260,1.16,heading],[370,267,1.11,heading],[558,282,1.16,heading],[629,275,1.12,heading],[764,274,1.15,heading],[898,279,1.14,heading],[1028,286,1.13,heading],[1156,294,1.15,heading]]),
      prop("海岸道路のタクシー",taxi,[[58,-237,1.08,heading+91],[132,-237,1.09,heading+91],[1049,-237,1.09,heading+90],[801,-238,1.18,heading+90],[404,-238,1.14,heading+90]])
    ]
  },55);

  registerRegionalField({...base,build(art,kit){
    const field=base.build(art,kit);
    const waterColors=new Set(["ocean","shallows","foam"].flatMap(name=>{
      const rgb=Number.parseInt(terrain.colors[name].slice(1),16);
      return [.51,.64,.75,.85,.93,1,1.07,1.16,1.26].map(k=>[rgb>>16,rgb>>8&255,rgb&255].reduce((n,c)=>(n<<8)|Math.min(255,Math.round(c*k)),0));
    }));
    const masks=new WeakMap();
    field.terrain.waterMask=(ctx,view)=>{
      if(masks.has(view))return masks.get(view);
      const pixels=ctx.getImageData(0,0,view.width,view.height).data,mask=new Uint8Array(pixels.length/4);
      for(let i=0;i<pixels.length;i+=4)if(waterColors.has(pixels[i]<<16|pixels[i+1]<<8|pixels[i+2]))mask[i/4]=1;
      masks.set(view,mask);
      return mask;
    };
    // 遊歩道の下にある細い浅瀬だけに、短いさざ波が斜めに寄せる。
    const shores=new WeakMap();
    return {...field,hasMotion:true,paintMotion(ctx,view,time){
      if(time===null)return;
      const water=field.terrain.waterMask(ctx,view),w=view.width,unit=w/880;
      if(!shores.has(view)){
        const coast=[];
        for(let x=0;x<w;x++){
          let y=0;
          while(y<view.height&&!water[y*w+x])y++;
          if(y<view.height)coast.push([x,y]);
        }
        shores.set(view,coast);
      }
      const dot=fieldSeaPixel(view,water);
      ctx.save();ctx.fillStyle="#edfff3";
      for(const [x,shore] of shores.get(view)){
        const u=x/unit;
        const arc=.5+.34*Math.cos(u*.071-time*.78)+.16*Math.cos(u*.14+time*.5);
        if(arc<.31)continue;
        const phase=(time*.29+u*.002+.047*Math.sin(u*.09)+1)%1;
        const rise=Math.sin(Math.PI*phase);
        const first=shore+Math.round(unit*(2+(1-phase)*14+1.3*Math.sin(u*.11)));
        const width=Math.max(2,Math.round(view.scale*3.5*(1+rise*arc*.5)));
        ctx.globalAlpha=.76*rise*(arc-.31)/.69;
        for(let y=first;y<first+width;y++)if(water[y*w+x])dot(ctx,x,y);
      }
      ctx.restore();
    }};
  }});
})();
