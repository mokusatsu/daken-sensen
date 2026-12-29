"use strict";

(() => {
  const {box,oval,rod}=fieldShapes, heading=battleArt.camera.heading, fortScale=1.15;
  const colors={drySand:"#e0c897",sand:"#d5bb83",dune:"#c4b276",wetSand:"#b5af88",shells:"#e4d4aa",
    grass:"#a4aa69",sedge:"#969f5e",pine:"#607c50",pineFloor:"#777f50",needles:"#958660",thicket:"#536f4d",
    court:"#bbba9f",parking:"#8e9494",whiteLine:"#e0dbbf",kerb:"#b8b6a1",road:"#989b8f",trail:"#c3af85",
    revetment:"#93968a",armour:"#7d8b85",island:"#918957",islandGrass:"#8c985f",rubble:"#a29a81",
    bay:"#418d9d",blueWater:"#358097",seaGreen:"#529eaa",surfWater:"#7cbdba",channel:"#65aeb2"};
  const wet=new Set(["bay","blueWater","seaGreen","surfWater","channel"]);
  const {noise}=createFieldTerrainGrid();

  function spitMargin(u,v) {
    const bend=12*Math.sin(u/86)-28*Math.sin((u+15)/297);
    const nose=u<120?Math.sqrt(Math.max(0,1-((u-120)/165)**2)):1;
    const fan=Math.max(0,u-222);
    const north=(249+.12*fan+29*Math.sin((u-77)/151)+12*Math.sin(u/53))*nose;
    const south=(239+.09*fan-28*Math.cos((u+28)/117)+14*Math.sin((u-45)/61))*nose;
    return Math.min(u+45,north+v-bend,south-v+bend);
  }
  function islandMargin(u,v) {
    const x=u+191,y=v-32;
    return Math.min(x+84,72-x,53-Math.abs(y+.18*x),99-.82*x-1.34*Math.abs(y-8));
  }
  const roadV=u=>18*Math.sin((u-190)/132)-63*Math.tanh((u-475)/430);

  function sample(u,v) {
    const hue=noise((u+118)/67,(v-79)/53),grain=noise(u/13,v/15),waves=noise((u-v*.4)/141,v/62);
    const margin=spitMargin(u,v)+(grain-.5)*7;
    const island=islandMargin(u,v)+(noise(u/17,v/24)-.5)*5;
    if(island>0){
      const ramp=3.5*Math.min(8,Math.floor(island/4.8));
      if(island<12)return {material:grain>.51?"armour":"rubble",z:-14+ramp};
      if(island<22)return {material:"revetment",z:-14+ramp};
      const oldWorks=Math.abs(v-21+.19*(u+193))<7||Math.abs(u+212)<12&&v>9&&v<56;
      return {material:oldWorks?"rubble":hue>.49?"islandGrass":"island",z:7+ramp};
    }
    if(margin<0){
      const offshore=Math.min(-margin,-island);
      const shoal=u> -141&&u<16&&Math.abs(v-26-.13*(u+89))<33+.23*(u+140);
      const material=offshore<21?"surfWater":shoal||offshore<48?"channel":
        offshore>128&&waves<.46?"blueWater":waves>.59?"seaGreen":"bay";
      return {material,z:-14};
    }

    const nearShore=margin<82;
    let z=margin<38 ? 3.5*(Math.min(4,Math.floor(margin/8))-4) : 0;
    let material=margin<21?"wetSand":hue>.55?"drySand":"sand";
    const sandRidge=noise(u/92+12,v/89-11);
    if(margin>28&&margin<86&&grain>.75)material="shells";
    if(u>345&&margin>53&&Math.abs(v)>178){
      const ridge=Math.max(0,Math.min(1,(Math.abs(v)-199)/45))*Math.max(0,Math.min(1,(margin-58)/39));
      z=3.5*Math.floor((1+6*sandRidge)*ridge);
      if(u<490||nearShore)material=hue>.57?"sedge":hue>.41?"dune":"sand";
      else material=hue>.67?"pine":hue>.53?"thicket":hue>.42?"pineFloor":"grass";
    }
    if(u>482&&margin>91&&Math.abs(v-roadV(u))>27&&Math.abs(v)<190){
      material=hue>.57?"needles":grain>.38?"grass":"pineFloor";
    }
    // 南側の護岸、北側の砂浜。
    if(u> -22&&u<799&&v>35&&margin>0&&margin<19+(1+Math.sin(u/39))*8){
      material=grain>.46?"armour":"revetment";
      z=Math.max(z,-7)+3.5*(grain>.57?1:0);
    }
    if(u>=41&&u<=166&&Math.abs(v+2)<65)return {material:"court",z:0};
    const road=Math.abs(v-roadV(u));
    if(u>129&&road<25)return {material:road<19?"road":"kerb",z:0};
    const parkingLeft=149+Math.max(0,-v-142)*.41, parkingRight=453+Math.min(0,v+99)*.47;
    if(u>parkingLeft&&u<parkingRight&&v> -181&&v< -57){
      const aisle=v> -135&&v< -104;
      const stripes=!aisle&&(Math.abs((u+16)%26)<3||Math.abs(v+136)<3||Math.abs(v+102)<3);
      return {material:stripes?"whiteLine":v< -172?"kerb":"parking",z:0};
    }
    if(u>208&&u<427&&v> -65&&v<roadV(u)+1&&Math.abs(u-309-.53*v)<24)return {material:"road",z:0};
    if(u>311&&u<404&&v> -249&&v< -172&&Math.abs(u-358)<(v< -200?39:15))
      return {material:v> -202?"trail":"court",z:0};
    if(u>433&&u<478&&v< -54&&v> -191&&Math.abs(u-456)<12)return {material:"trail",z:0};
    const education=-159-18*Math.cos(u/96)+11*Math.sin(u/48);
    if(u>444&&Math.abs(v-education)<12)return {material:"trail",z:0};
    if(Math.abs(u-824)<12&&v> -222&&v<education)return {material:"trail",z:0};
    if(u>741&&u<839&&v>education&&v<roadV(u)+3&&Math.abs(u-808-.3*(v+55))<12)return {material:"trail",z:0};
    if(u>815&&u<901&&v>roadV(u)&&margin>37&&Math.abs(u-835-.15*v)<13)
      return {material:"trail",z:3.5*Math.floor(z/7)};
    if(u>=40&&u<=959&&Math.abs(v)<=189)z=0;
    return {material,z};
  }

  const terrain={base:"land",color:colors.bay,colors,sample,features:[],
    walkableMaterials:new Set(Object.keys(colors).filter(material=>!wet.has(material))),
    isWater:(u,v)=>wet.has(sample(u,v).material),
    build(renderer,camera){return bakeRegionalSurface(renderer,camera,this,402,8,[.74,.83,.94,1,1.08,1.16,1.24],wet,"wetSand");}};

  // 方形の踊り場をずらして積み、白い外階段と柱のあいだから水平線が見える。
  const tower=[box(0,1,2,41,32,2,"ash"),box(-29,-21,4,8,8,2,"steel"),
    box(29,-19,4,8,8,2,"steel"),box(0,23,2,13,9,2,"iv"),
    box(-25,25,7,9,9,4,"ash"),box(27,23,7,10,10,4,"ash")];
  const decks=[
    [0,14,15,11,11,"sn"],[-24,16,27,12,11,"ew"],[24,14,27,12,11,"es"],
    [-29,-9,39,11,12,"nw"],[29,-11,41,12,11,"ne"],[0,-5,39,11,11,"se"],
    [-16,-27,52,12,11,"nw"],[13,-29,54,11,11,"en"],[3,-12,70,13,12,"nw"],
    [-41,-20,19,9,9,"ws"],[40,-25,19,10,10,"en"],[-11,29,8,7,7,"w"],[13,24,8,8,8,"e"]
  ];
  for(const [x,y,z,rx,ry,rails] of decks) {
    tower.push(box(x,y,z,rx,ry,1.6,"iv"),box(x,y,z-2,rx,ry,1,"ash"));
    for(const side of rails){
      const horizontal=side==="n"||side==="s";
      const sign=side==="n"||side==="w"?-1:1;
      const ox=horizontal?x:x+sign*(rx-1),oy=horizontal?y+sign*(ry-1):y;
      const dx=horizontal?rx-1:0,dy=horizontal?0:ry-1;
      tower.push(rod(ox-dx,oy-dy,z+7,ox+dx,oy+dy,z+7,.9,"iv"));
      tower.push(rod(ox-dx,oy-dy,z+4,ox+dx,oy+dy,z+4,.6,"steel"));
      for(const edge of [-1,0,1])tower.push(rod(ox+dx*edge,oy+dy*edge,z+2,ox+dx*edge,oy+dy*edge,z+7,.85,"ash"));
    }
  }
  const columns=[[-32,-17,38],[-23,6,27],[-33,19,26],[-42,-25,18],[34,-17,40],[29,9,26],[20,22,26],
    [40,-26,19],[-14,-24,52],[10,-29,53],[-7,-8,39],[6,-5,39],[-6,-20,70],[10,-19,70]];
  for(const [x,y,z] of columns){
    tower.push(box(x,y,4,2.8,2.8,2,"steel"),box(x,y,(z+4)/2,1.65,1.65,(z-4)/2,"iv"));
  }
  for(const [x,y,z,ex,ey,ez] of [[0,33,4,0,22,15],[-8,15,15,-18,15,27],[8,12,15,18,12,27],
    [-29,8,27,-29,-3,39],[28,7,27,28,-5,41],[-13,17,27,0,4,39],[13,14,27,3,3,39],
    [-29,-15,39,-20,-22,52],[29,-16,41,20,-23,54],[0,-15,39,-9,-23,52],[-8,-22,52,-3,-14,70],
    [8,-25,54,9,-18,70],[-32,-19,19,-30,9,27],[37,-18,19,30,8,27]]){
    const count=Math.max(4,Math.round((ez-z)/1.75));
    const alongX=Math.abs(ex-x)>Math.abs(ey-y);
    for(let i=0;i<=count;i++){
      const t=i/count;
      tower.push(box(x+(ex-x)*t,y+(ey-y)*t,z+(ez-z)*t,alongX?2:4.3,alongX?4.3:2,1,"ash"));
    }
    for(const side of [-1,1]){
      const offset=side*4.2,dx=alongX?0:offset,dy=alongX?offset:0;
      tower.push(rod(x+dx,y+dy,z+6,ex+dx,ey+dy,ez+6,.85,"iv"));
      tower.push(rod(x+dx,y+dy,z,x+dx,y+dy,z+6,.65,"ash"));
    }
  }

  const hut=[box(0,-1,2,24,15,2,"ash"),box(-11,-1,11,10,12,9,"tan"),
    box(11,-2,13,10,11,11,"iv"),box(-11,11,10,5,2,8,"deep"),box(12,9,10,5,2,9,"steel"),
    box(16,10,21,4,1,2,"sea"),box(-16,13,21,4,1,2,"red"),box(2,4,16,2,10,15,"ash"),
    box(0,-3,26,23,15,2,"slate"),box(0,-7,29,22,11,2,"deep"),box(0,-11,32,21,6,1.7,"slate"),
    box(0,-15,32,22,2,1.7,"deep"),box(15,-13,17,4,1,2,"steel"),box(-10,-13,15,5,1,2,"deep"),
    box(22,-1,16,1,4,3,"ash"),box(-22,-6,15,1,4,3,"wood"),box(2,19,3,21,8,2,"iv")];
  const coaster=[oval(-1,0,5,40,9,6,"red"),oval(-3,0,8,39,9,4,"deep"),oval(18,0,11,25,7,2,"steel"),
    box(-26,0,15,10,7,5,"iv"),box(-28,0,22,7,6,3,"iv"),box(-27,0,25,7,7,1,"ash"),
    box(-19,0,22,1,5,2,"sea"),box(-28,-7,21,5,1,2,"sea"),box(-28,7,21,5,1,2,"sea"),
    box(-35,2,28,2,2,3,"slate"),box(-35,2,31,2,2,1,"sun"),box(1,0,14,7,6,2,"tea"),
    box(18,0,14,7,6,2,"red"),box(34,0,14,5,5,2,"steel"),rod(33,0,13,36,0,28,1,"slate"),
    rod(-25,0,26,-24,0,36,1,"slate"),rod(-24,-4,33,-24,4,33,1,"slate"),rod(6,-4,14,6,-4,26,1,"steel"),
    rod(6,-4,25,21,2,21,1,"steel"),rod(33,-7,13,42,0,13,1,"iv"),rod(33,7,14,42,0,13,1,"iv")];
  const parkSign=[rod(-14,0,0,-14,0,24,1.5,"umber"),rod(14,0,0,14,0,24,1.5,"umber"),
    box(0,0,21,17,2,9,"tea"),box(0,3,21,14,1,7,"deep"),box(-2,4,24,10,1,1,"iv"),
    box(7,4,18,4,1,2,"gold"),box(-4,4,18,4,1,1,"sea")];
  const seaWall=[oval(-18,-3,4,14,11,6,"slate"),oval(0,1,5,13,13,7,"ash"),
    oval(18,-2,4,11,9,5,"steel"),rod(-18,8,7,2,11,9,2,"ash"),rod(9,-8,6,24,-7,9,2,"steel")];
  const masonry=[box(1,0,2,25,12,2,"slate"),box(-8,-7,6,16,4,4,"ash"),
    box(-22,1,6,3,10,4,"steel"),box(-21,10,8,4,3,5,"ash"),box(11,-6,5,6,4,3,"tan"),
    rod(-12,-2,5,-4,-2,6,.8,"slate"),rod(-14,11,2,-7,11,2,1.4,"tan"),
    oval(15,4,3,7,5,3,"moss"),oval(25,-2,2,5,5,2,"ash")];

  const plants=[
    ["北浜の風衝マツ",452,-251,1.43,-4,[rod(0,0,0,9,0,29,3,"umber"),rod(8,0,21,-13,7,33,1.8,"wood"),
      oval(-12,7,35,20,13,7,"moss"),oval(12,-3,37,20,11,8,"lime"),oval(21,6,31,13,8,7,"moss")]],
    ["砂丘の二本黒松",526,-279,1.25,8,[rod(-12,0,0,-8,0,26,3.1,"umber"),rod(16,7,0,13,6,33,2.3,"umber"),
      oval(-10,-3,32,19,12,7,"moss"),oval(16,7,39,16,11,9,"moss"),oval(4,5,25,11,9,6,"lime")]],
    ["クロマツの張り出した枝",589,-256,1.35,-13,[rod(0,0,0,3,-1,42,3.1,"umber"),rod(3,-1,26,-26,-7,36,2,"umber"),
      oval(-22,-6,39,24,12,9,"moss"),oval(9,3,47,22,16,7,"moss"),oval(23,-6,37,11,10,6,"lime")]],
    ["陰に伸びた幼木",618,-285,1.28,18,[rod(0,0,0,-5,3,27,2.3,"tea"),rod(-5,3,13,12,0,24,1.3,"wood"),
      oval(12,0,27,12,10,7,"lime"),oval(-6,2,31,17,10,7,"moss"),oval(-15,7,21,9,8,7,"moss")]],
    ["遊歩道の開いた枝",699,-258,1.54,4,[rod(0,0,0,4,0,44,3.2,"umber"),rod(1,0,24,22,-5,38,1.8,"umber"),
      oval(20,-6,42,18,14,7,"moss"),oval(0,4,49,20,12,8,"lime"),oval(-17,-7,36,14,11,6,"moss")]],
    ["北斜面の太いクロマツ",755,-280,1.55,-18,[rod(-1,0,0,-11,3,40,4.6,"umber"),rod(-11,3,23,21,8,39,2,"wood"),
      oval(-14,2,45,25,15,11,"moss"),oval(21,8,43,18,11,8,"moss"),oval(6,-6,44,15,12,6,"lime")]],
    ["林床の浜笹",781,-228,1.38,6,[oval(-9,0,7,12,9,6,"lime"),oval(14,-4,5,14,8,5,"moss"),
      rod(-7,-3,1,-15,-5,20,1.4,"moss"),rod(-4,2,2,1,10,17,1,"lime"),rod(12,0,3,23,-4,15,1.2,"lime")]],
    ["陰地で分かれる幹",880,-259,1.72,14,[rod(0,0,0,2,0,32,4,"umber"),rod(2,0,22,-14,9,42,2.3,"umber"),
      rod(2,0,20,14,-9,31,1.7,"wood"),oval(-14,9,44,19,15,9,"moss"),
      oval(12,-9,35,17,13,8,"lime"),oval(5,4,51,14,10,7,"moss")]],
    ["林縁の老松",975,-225,1.66,-7,[rod(0,0,0,-9,-3,43,3.8,"umber"),rod(-9,-3,29,17,11,41,1.8,"umber"),
      oval(17,11,44,19,14,7,"moss"),oval(-9,-4,48,23,14,10,"moss"),oval(-19,9,38,11,8,6,"lime")]],
    ["松葉の斜面",969,-299,1.48,15,[rod(-20,0,0,-18,0,30,2.8,"wood"),rod(9,-3,0,12,-4,43,3.1,"umber"),
      oval(-19,0,34,14,12,9,"lime"),oval(11,-5,48,20,15,12,"moss"),oval(23,7,31,11,8,7,"moss")]],
    ["林の出口の斜幹",1086,-269,1.79,5,[rod(0,0,0,6,-6,42,3.2,"umber"),rod(6,-6,24,28,-5,36,2,"wood"),
      oval(26,-5,39,19,15,8,"lime"),oval(1,-8,46,20,12,10,"moss"),oval(-16,5,32,14,10,7,"moss")]],
    ["内陸寄りの黒松",1191,-254,1.59,-10,[rod(0,0,0,0,5,46,3.4,"umber"),rod(0,5,24,-25,4,39,1.9,"wood"),
      oval(-23,5,42,19,13,8,"moss"),oval(6,0,51,21,14,8,"moss"),oval(16,-11,42,14,9,6,"lime")]],
    ["南岸のコウボウムギ",187,223,.90,31,[rod(-12,0,0,-16,1,13,1,"moss"),rod(-5,4,0,-8,6,10,1.1,"lime"),
      rod(3,-2,0,6,-4,12,1.3,"lime"),rod(9,2,0,11,5,16,1.1,"wood"),oval(-2,0,1,17,6,2,"moss")]],
    ["砂地を這うハマボウフウ",347,211,.88,84,[oval(-12,1,4,11,8,4,"moss"),
      oval(2,-6,8,10,7,5,"lime"),oval(13,3,6,12,9,4,"moss"),oval(1,-6,13,3,3,2,"iv"),
      oval(-10,3,9,3,3,2,"iv"),oval(17,3,10,4,3,2,"iv")]],
    ["風で寝た若松",510,241,.86,75,[rod(-4,-3,0,4,-2,17,2.3,"wood"),rod(4,-2,13,19,-2,21,1.2,"umber"),
      oval(17,-2,23,16,11,8,"moss"),oval(0,7,20,13,9,6,"lime"),oval(-11,5,10,11,9,5,"moss")]],
    ["浜へ伸びる低い松",811,254,1.16,76,[rod(0,0,0,-10,-4,24,3,"umber"),rod(-10,-4,12,12,1,22,2,"wood"),
      oval(12,1,26,19,11,6,"moss"),oval(-13,-4,30,15,10,8,"moss"),oval(-7,11,19,10,7,6,"lime")]],
    ["砂丘のハマヒルガオ",749,222,.89,72,[oval(-13,2,5,11,7,5,"moss"),oval(0,0,5,12,10,5,"lime"),
      oval(13,-4,4,8,6,4,"moss"),oval(-11,-2,9,3,3,2,"pink"),oval(4,2,9,3,3,2,"gum"),
      oval(11,-6,8,3,2,2,"pink")]],
    ["南の林縁の松",934,303,1.12,-14,[rod(0,0,0,5,-2,31,3.6,"umber"),rod(5,-2,19,-17,9,28,2.1,"umber"),
      oval(-13,9,31,20,12,10,"moss"),oval(7,-2,39,18,11,9,"lime"),oval(20,9,32,11,8,7,"moss")]],
    ["浜辺の風で広がった松",1051,273,1.29,20,[rod(2,0,0,1,0,31,3.5,"umber"),rod(1,0,19,29,-2,28,1.7,"wood"),
      oval(25,-5,31,20,11,7,"moss"),oval(-5,-2,37,21,14,9,"moss"),oval(-18,10,26,12,10,5,"lime")]],
    ["南浜の砂丘端の草",1137,308,1.09,-8,[rod(-14,-2,0,-22,5,15,1.1,"moss"),rod(-10,5,0,-11,10,21,1.3,"lime"),
      rod(2,2,0,11,10,18,1.1,"moss"),rod(13,-3,1,22,8,15,1.2,"lime"),
      oval(-4,1,4,16,9,4,"moss")]]
  ];

  function bayMotion(ground,camera) {
    const frames=new WeakMap(), yaw=camera.heading*Math.PI/180, sin=Math.sin(yaw), cos=Math.cos(yaw);
    const limit=value=>Math.max(0,Math.min(1,value));
    const cycle=value=>value-Math.floor(value);
    const crest=(phase,width)=>limit(1-Math.abs(phase-Math.round(phase))/width);
    const pulse=(distance,center,width)=>limit(1-Math.abs(distance-center)/width);
    const palette=[
      ["#1e657e",.31],["#65adba",.36],["#9eddd7",.51],["#d0f0de",.72],["#f3f9e5",.92]
    ];
    let firstWaveTime;

    function passingSwell(cell,age) {
      const {waveRadius,waveReach,beach,coastalRun,north,rock,angle,surfaceBreak}=cell;
      const approach=limit((age-.08)/.35)*limit((2.25-age)/.61)*waveReach;
      let light=0;
      if(approach>0){
        // 南西の沖から、幅のある先行波と間隔の異なる後続波が近づく。
        const distance=71+229*age-waveRadius;
        const lead=1.04*pulse(distance,0,26);
        const followers=.82*pulse(distance,53,20)+.57*pulse(distance,116,24);
        const body=.41*pulse(distance,22,79)+.28*pulse(distance,103,31);
        light=approach*(Math.max(lead,followers)+body)*surfaceBreak;
      }
      if(age>1.49&&beach<101){
        // 岬の先で分かれた波頭は、片側ずつ岸に沿って離れていく。
        const northHead=(age-1.68)*238, southHead=(age-1.53)*284;
        const northCrest=pulse(coastalRun,northHead,71)+.61*pulse(coastalRun,northHead-104,85);
        const southCrest=pulse(coastalRun,southHead,85)+.58*pulse(coastalRun,southHead-123,109);
        const wrap=(north*northCrest+(1-north)*southCrest)*limit((5.16-age)/.91);
        const shallows=.91*pulse(beach,12,32)+.43*pulse(beach,37,64);
        light=Math.max(light,1.33*wrap*shallows*surfaceBreak);
      }
      if(age>1.39&&rock<101){
        // 先に南東の石積みに当たり、砕けた泡が回り込んで遠ざかる。
        const turn=Math.acos(Math.cos(angle-1.02));
        const wakeAge=age-1.39-.23*turn;
        const impact=limit(wakeAge/.19)*limit((1.33-wakeAge)/.57);
        const foamEdge=pulse(rock,5+61*wakeAge,13+15*Math.max(0,wakeAge));
        const foamBits=.75+.25*Math.sin(7*angle-.15*rock-3.5*wakeAge);
        light=Math.max(light,1.66*impact*foamEdge*foamBits);
      }
      return light;
    }

    function prepare(view,mask) {
      const cells=[], spacing=3.5*view.scale, mid=view.width/2;
      for(let row=0,top=0;top<view.height;row++){
        const bottom=Math.min(view.height,Math.round((row+1)*spacing)),y=(bottom+top)>>1;
        for(let col=0,left=0;left<view.width;col++){
          const right=Math.min(view.width,Math.round((col+1)*spacing)),x=(left+right)>>1;
          if(mask[y*view.width+x]){
            const side=(x-mid)/view.scale,depth=((y-view.middle)/view.scale-14)/camera.pitch;
            const u=500-side*sin+depth*cos,v=-side*cos-depth*sin;
            const beach=Math.max(0,-spitMargin(u,v)), rock=Math.max(0,-islandMargin(u,v));
            const north=limit((80-v)/160), angle=Math.atan2(v-32,u+191);
            const northWind=.064*v+.016*u+.76*Math.sin(u/97-v/121)+.53*Math.sin(u/61+v/72);
            const southSwell=-.041*v+.028*u+1.06*Math.sin(u/138+v/172)+.83*Math.sin(u/203-v/66);
            const northPacket=.043*u-.026*v+.73*Math.sin(v/71+u/153);
            const southPacket=.038*u+.039*v+1.24*Math.sin((u-v)/169);
            const chop=.012*u-.083*v+.69*Math.sin((u-v)/63);
            // 岸に沿う二つの戻り波が、岬と海堡の間で重なる。
            const strait=limit(1-Math.abs((u+96)/157))*limit(1-Math.abs(v/189));
            const northReturn=Math.hypot(u+37,(v+83)*.74)/78+.19*Math.sin((u-v)/86);
            const southReturn=Math.hypot((u+24)*.91,v-63)/103+.27*Math.cos((u+v)/102);
            const runup=beach*(.011+.005*north)+.0023*u+.105*Math.sin(u/53+v/110);
            const waveRadius=Math.hypot(.83*(u-55),v-455)+16*Math.sin(u/91+v/119);
            const waveReach=limit((455-v)/127)*limit((v+205)/235)*limit(1-Math.abs(u-16)/530);
            const coastalRun=Math.max(0,(u+44)*.95)+.64*Math.min(261,Math.abs(v+3));
            const surfaceBreak=.88+.12*Math.sin(u/24-v/33)*Math.cos(u/57+v/66);
            cells.push({x,y,north,northWind,southSwell,northPacket,southPacket,chop,
              beach,runup,strait,northReturn,southReturn,rock,angle,waveRadius,waveReach,coastalRun,surfaceBreak});
          }
          left=right;
        }
        top=bottom;
      }
      return {cells,tones:new Uint8Array(cells.length)};
    }

    return (ctx,view,time)=>{
      if(time==null)return;
      firstWaveTime??=time;
      const waveAge=5.2*cycle((time-firstWaveTime)/5.2);
      const mask=ground.waterMask(ctx,view), dot=fieldSeaPixel(view,mask);
      let frame=frames.get(view);
      if(!frame){frame=prepare(view,mask);frames.set(view,frame);}
      const {cells,tones}=frame;
      for(let i=0;i<cells.length;i++){
        const {north,northWind,southSwell,northPacket,southPacket,chop,
          beach,runup,strait,northReturn,southReturn,rock,angle}=cells[i];
        // 内湾の短い風波と、浦賀水道から来る斜めのうねり。
        const northEnergy=limit(.58+.53*Math.sin(northPacket+.96*time)+.2*Math.sin(southPacket*.72-.42*time));
        const southEnergy=limit(.58+.54*Math.sin(southPacket-.81*time)-.23*Math.sin(northPacket*.74+.58*time));
        const swell=north*(.2+.8*northEnergy)*Math.sin(northWind-4.8*time)+
          (1-north)*(.14+.86*southEnergy)*Math.sin(southSwell-3.25*time)+.19*Math.sin(chop-2.8*time);
        let foam=0;
        if(beach<116){
          const pulse=crest(runup+time*(.64+.15*north),.19);
          const patch=.66+.34*Math.sin(1.48*northWind-.6*southSwell-.73*time);
          foam=pulse*(1-beach/116)*(.82+patch*.45);
        }
        if(strait>0){
          const fromNorth=crest(northReturn-.59*time,.19);
          const fromSouth=crest(southReturn-.43*time+.36,.21);
          const crossing=Math.max(fromNorth,fromSouth)+.58*Math.min(fromNorth,fromSouth);
          foam=Math.max(foam,1.19*strait*crossing*limit(beach/12));
        }
        if(rock<83){
          // 石積みに着いた波頭が散り、泡のかたまりが海堡の外側へほどける。
          const face=.57+.43*(.5+.5*Math.sin(angle+.52));
          const tide=.81*time+.2*Math.sin(angle+.35)+.09*Math.sin(3*angle-.4);
          const runIn=crest(rock/61+tide,.2)*(1-rock/83)*face;
          const age=cycle(tide+.94);
          const scatter=limit(1-Math.abs(rock-4-64*age)/(9+23*age));
          const fragments=.72+.2*Math.sin(7*angle-.12*rock-3.1*time)+.08*Math.cos(13*angle+.29*rock-2.1*time);
          const wash=1.61*scatter*(1-age)*fragments*face;
          foam=Math.max(foam,.92*runIn,wash);
        }
        foam=Math.max(.71*foam,passingSwell(cells[i],waveAge));
        if(foam>.72)tones[i]=5;
        else if(foam>.46)tones[i]=4;
        else if(foam>.24||swell>.76)tones[i]=3;
        else if(swell>.27)tones[i]=2;
        else if(swell<-.32)tones[i]=1;
        else tones[i]=0;
      }
      ctx.save();
      for(const [index,[color,opacity]] of palette.entries()){
        ctx.fillStyle=color;
        ctx.globalAlpha=opacity;
        for(let i=0;i<cells.length;i++){
          if(tones[i]===index+1)dot(ctx,cells[i].x,cells[i].y);
        }
      }
      ctx.restore();
    };
  }

  registerRegionalField(withJapanFortEntrance({
    country:"chiba",id:50,key:"futtsu",place:"富津市",name:"東京湾に伸びる富津岬",
    site:"富津市富津・千葉県立富津公園の岬先端",
    landmark:"五葉松をかたどった明治百年記念展望塔。いくつもの広場を階段でつなぎ、いちばん上は高さ21.8メートルです。",
    description:"細長い砂浜と黒松の林が、東京湾へ向かって伸びています。潮の流れでできた浅瀬の先に浮かぶ小さな島は、明治時代に造られた第一海堡です。",
    sources:[
      ["富津市｜明治百年記念展望塔の外観写真・高さ・駐車場","https://www.city.futtsu.lg.jp/0000000524.html"],
      ["千葉県｜展望塔の方形床と階段・富津岬の航空写真","https://www.pref.chiba.lg.jp/kouen/toshikouen/guidemap/documents/150th-futtu.pdf"],
      ["富津公園｜園内と第一海堡の位置・塔と海堡の写真","https://www.cue-net.or.jp/kouen/futtsu/map/index.html"],
      ["富津公園｜南北岸の海浜植物群落と白砂青松の景観","https://www.cue-net.or.jp/kouen/futtsu/annai/index.html"],
      ["富津公園｜第三駐車場のトイレ位置図","https://www.cue-net.or.jp/file.jsp?id=30264"],
      ["昭和館｜富津岬の沖に離れた第一海堡の空撮","https://search.showakan.go.jp/search/photo/detail.php?id=90100527"],
      ["土木学会論文集｜東京湾と浦賀水道から異なる方向で入る波","https://www.jstage.jst.go.jp/article/kaigan/68/2/68_I_621/_pdf#page=1"],
      ["千葉県｜富津岬の南岸から海堡の間を抜ける波","https://www.pref.chiba.lg.jp/kouwan/shingikai/kaiganhozen/kekka1.html"]
    ],
    terrain,fort:tower,fortScale,
    build(art,{renderer,model,sceneryFrame}){
      const ground=terrain.build(renderer,art.camera);
      const scene=createFieldScenery(ground,sceneryFrame,colors.bay,art.camera.pitch);
      const volume=renderer.sculpt(tower.join(";"),1,1,{radius:59,height:86});
      const sprite=document.createElement("canvas");
      renderer.drawStack(sprite,volume,heading);
      model("岬の第三トイレ",hut);scene.place("岬の第三トイレ",359,-234,1.02,heading+90);
      model("東京湾を行く内航船",coaster);scene.place("東京湾を行く内航船",620,-532,1.15,heading+118);
      model("自然教育園の案内板",parkSign);scene.place("自然教育園の案内板",824,-234,.89,heading+106);
      model("岬の南護岸",seaWall);scene.place("岬の南護岸",278,213,.95,heading+95);
      model("第一海堡の石積み跡",masonry);scene.place("第一海堡の石積み跡",-198,28,.87,heading+109);
      for(const [name,u,v,size,angle,parts] of plants){
        model(name,parts);
        scene.place(name,u,v,size,heading+angle);
      }
      return {...scene,terrain:ground,name:this.name,description:this.description,hasMotion:true,
        paintMotion:bayMotion(ground,art.camera),
        drawEnemyFort(ctx,x,y,scale){
          const size=scale*fortScale, frame=ctx.fortCut?document.createElement("canvas"):sprite;
          if(ctx.fortCut){
            renderer.drawStack(frame,volume,heading,{removeBottom:Math.floor(volume.count*ctx.fortCut.progress)});
            ctx.fortCut.stamped=true;
          }
          ctx.drawImage(frame,Math.round(x-volume.frameHalf*size),Math.round(y-volume.floor*size),
            Math.round(frame.width*size),Math.round(frame.height*size));
        }};
    }
  },49));
})();
