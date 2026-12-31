"use strict";

(() => {
  const {box,oval,rod,taper}=fieldShapes;
  const heading=battleArt.camera.heading, along=heading+90, fortScale=1.62, sill=26;
  const {noise,hash}=createFieldTerrainGrid();
  const inner=287, outer=504, mid=(inner+outer)/2, wing=mid-inner;
  const towIn=255.5, towOut=535.5, gauge=10.5;
  const upper=[675,801], lower=[-150,-24], nose=42;
  const leafLength=Math.hypot(wing,nose);
  const wet=new Set(["canal","pond","eddy","greenWater","reflection","glint"]);
  const colors={
    concrete:"#c2bdab", limewash:"#cfcbb9", repairs:"#b3b2a6", seam:"#a39f90",
    walk:"#d8c9a9", drain:"#828881", grass:"#83a75f", turf:"#96b966",
    white:"#f8e8bc", ochre:"#e7a737", sleepers:"#83857e", iron:"#464c54", rack:"#685e53",
    coping:"#adb1a3", rust:"#8d6141", gate:"#3f555c", gusset:"#6f8480", keel:"#324a51",
    canal:"#46938b", pond:"#357e82", eddy:"#56a299", greenWater:"#2c6d6a", reflection:"#26616b", glint:"#80bbac",
    road:"#808f8c", grassCut:"#72a053", leaf:"#597f4e", grove:"#446c4c", slope:"#8e9861",
    gravel:"#a8a791", pad:"#babbae", brick:"#c28764", flagstone:"#d5b68b"
  };
  const walkableMaterials=new Set(["concrete","limewash","repairs","seam","walk","drain","grass","turf","white","ochre"]);
  const mod=(v,period)=>v-period*Math.floor(v/period);

  // 上流は +u。各扉の頂点を湖の側に寄せ、鋼板の面と上の歩廊を同じ線に載せる。
  function chamber(u,v,a){
    const edge=Math.min(a-inner,outer-a), rise=nose*edge/wing;
    const east=v>0;
    const near=u-rise;
    const gateSet=near<200?lower:upper;
    let distance=Infinity, t=0;
    if(east || gateSet===lower){
      for(const hinge of gateSet){
        const d=Math.abs(near-hinge);
        if(d<distance){distance=d;t=edge*leafLength/wing;}
      }
    }else{
      // 満水の西の閘室では、戸袋に開いた四枚の扉が両岸に沿う。
      for(const hinge of upper){
        if(u>=hinge-4&&u<=hinge+leafLength+4){distance=Math.abs(edge-7);t=u-hinge;}
      }
    }
    if(distance<10.5){
      const rib=mod(t+1.75,17.5)<3.5;
      return {z:0,material:rib?"gusset":distance<3?"gate":"keel"};
    }
    const depth=near<lower[0]?-49:east&&near<upper[1]?-21:-7;
    if(edge<2)return {z:-7,material:"gate"};
    const light=noise(u/63,v/27), shade=noise(u/30,v/96);
    const ripple=Math.sin(.202*u-.13*v+light*4);
    let material=light>.72?"eddy":shade>.53?"canal":"pond";
    if(edge<14+shade*8 || distance<17)material=shade>.5?"greenWater":"reflection";
    else if(east&&u>162&&u<526&&Math.abs(a-mid+12)<68)material="greenWater";
    else if(light>.51&&ripple>.94)material="glint";
    return {z:depth,material};
  }

  // 牽引線と回送線は敷石に埋める。車輪の中心線もこの二本のレールから求める。
  function rails(u,a,side){
    const rail=side?towOut:towIn, d=(a-rail)*(side?-1:1), gap=Math.abs(d);
    const back=Math.abs(d+42);
    if(Math.abs(gap-gauge)<1.75||Math.abs(back-gauge)<1.75)return "iron";
    if(gap<1.75)return mod(u,7)<3.5?"rack":"drain";
    if((gap<15||back<15)&&mod(u+1.75,14)<3.5)return "sleepers";
    if(gap<15||back<15)return "repairs";
    if(d>22&&d<26)return mod(u,84)<59?"ochre":"white";
    if(d>26)return mod(u-3,35)<3.5?"drain":"coping";
    if(d< -59)return "ochre";
    return "concrete";
  }

  function centerDeck(u,v,a){
    const half=v<0?-1:1;
    const x=mod(u-10,70),y=mod(a,35);
    let material=x<3.5||y<2?"seam":hash(Math.floor((u-10)/70),Math.floor(v/35))<.23?"limewash":"concrete";
    const gap=Math.min(Math.abs(u-80),Math.abs(u-897));
    const inside=Math.max(0,(gap-44)*.52);
    const walkWidth=Math.max(56,156-inside);
    const access=Math.min(Math.abs(u-(half===1?301:371)),Math.abs(u-(half===1?680:786)));
    if(a<walkWidth){
      material=x<3.5||y<2?"repairs":"limewash";
      if(a<43&&u>75&&u<929)material=x<3.5?"seam":"walk";
    }else if(access>27&&a<154){
      const cut=Math.min(a-walkWidth,154-a,access-27,(access-19+154-a)*.7-11,(access-19+a-walkWidth)*.7-11);
      material=cut<0?"concrete":cut<4?"white":noise(u/73,v/28)>.5?"grass":"turf";
    }
    if(a>160&&a<165)material="white";
    if(a>169&&a<182){
      const drain=mod(u+(v>0?0:31),112);
      if(drain<18)material=drain<4||drain>14?"seam":"drain";
    }
    // 側廊に沿う埋設機構の点検蓋。開閉部からは天端の歩道が連続する。
    const cover=Math.min(Math.abs(u-23),Math.abs(u-686),Math.abs(u-812));
    if(a>120&&a<188&&cover<26){
      const r=Math.hypot(cover,a-148);
      if(r<22)material=r>17?"drain":r<6?"seam":"repairs";
    }
    if(a<163&&(v>34&&u< -41&&u> -213||v< -34&&u>1065&&u<1242)){
      material=mod(u,35)<3.5?"seam":"repairs";
      if(a>154||v>0&&Math.abs(u+127)>80||v<0&&Math.abs(u-1153)>83)material="ochre";
    }
    return {z:0,material};
  }

  function margin(u,v,a){
    const east=v>0;
    const local=noise(u/78+5,v/62), grass=local>.5?"grassCut":"grass";
    const drive=(east?778:694)+27*Math.sin((u-165)/173)-Math.max(0,u-808)*.065;
    const across=Math.abs(a-drive);
    if(across<26)return {z:0,material:across>22?"white":across<2&&mod(u,49)<26?"flagstone":"road"};
    let z=0,material=grass;
    if(east){
      const visitor=Math.max(Math.abs(u-307)-114,Math.abs(a-675)-70);
      if(visitor<0)material=visitor> -7?"brick":mod(u,28)<3.5||mod(v,25)<3.5?"gravel":"flagstone";
      if(Math.abs(u-345)<27&&a<drive&&a>724)material="walk";
      if(a<622)material="gravel";
      if(Math.abs(a-659)<9&&u>407||Math.abs(u-535)<12&&a<drive)material="walk";
      if(a>drive+29&&a<868&&u>354)material=mod(u,31.5)<3.5&&a<drive+69?"white":"pad";
    }else{
      if(a<636||u>525&&u<804&&a<drive)material=mod(u+6,42)<3.5?"gravel":"pad";
      if(u>443&&u<528&&a<drive)material="concrete";
      if(a>drive+26&&a<drive+40)material="gravel";
    }
    const toe=east?882:Math.max(drive+48,762);
    if(a>toe){
      const band=noise(u/166,v/84);
      z=Math.round(Math.min(18,(a-toe)*(.1+.09*band)));
      material=z<3?"slope":band>.58?"grove":local>.38?"leaf":"grassCut";
    }
    return {z:z*3.5,material};
  }

  function sample(u,v){
    const a=Math.abs(v);
    if(a<192)return centerDeck(u,v,a);
    if(a<inner||a>outer&&a<600)return {z:0,material:rails(u,a,a>outer)};
    if(a<=outer)return chamber(u,v,a);
    return margin(u,v,a);
  }
  const terrain={base:"land",features:[],colors,color:colors.grove,floorColor:colors.concrete,
    sample,walkableMaterials,isWater:(u,v)=>wet.has(sample(u,v).material),
    build(renderer,camera){
      return bakeRegionalSurface(renderer,camera,this,383,16,[.61,.72,.87,1,1.1,1.17,1.25],wet,"keel");
    }
  };

  function controlHouse(){
    const p=[
      box(0,0,12,16,24,12,"iv"),box(0,0,3,16.6,24.5,3,"cobalt"),
      box(0,0,6,17,25,1,"sky"),box(0,0,23,17,25,1,"steel"),
      box(0,0,25,18,26,1,"iv"),box(0,0,30,16,24,4,"deepTeal"),
      box(0,0,35,17,25,1,"iv")
    ];
    // 短辺の大アーチは奥へくり抜く。内壁の暗がりから堤の管理路が続く。
    for(const end of [-1,1]){
      const face=end*24;
      for(let z=0;z<=20;z++){
        const r=z<11?9:Math.floor(Math.sqrt(81-(z-11)**2));
        p.push(box(0,face,z,r+2,1,.25,z<6?"cobalt":"ash"),
          box(0,face,z,r,3,.25,"void"),
          box(0,end*20,z,r+1,2,.25,z<15?"ink":"deep"));
      }
      for(const x of [-13,13]){
        p.push(box(x,face,14,1.4,1,8,"iv"),box(x,face,4,1.4,1,3,"cobalt"),
          box(x,face,21,2,1,1,"ash"),box(x,face,10,2,1,1,"iv"));
      }
      p.push(box(0,end*25,20,1.6,.5,2,"iv"));
      for(const x of [-12,-6,0,6,12])p.push(box(x,face,30,1.7,.6,2.6,"sky"),box(x,face,32,1.7,1,.5,"ice"));
      for(const x of [-15,-9,-3,3,9,15])p.push(box(x,face,30,.7,1,4.1,"iv"));
    }
    for(const sign of [-1,1]){
      const wall=16*sign;
      for(const y of [-21,-15,-9,-3,3,9,15,21]){
        p.push(box(wall,y,30,.9,1.9,2.3,y<0?"sky":"steel"),
          box(wall,y+1,32,1,1.2,.5,"ice"),box(wall,y-3,30,1,.7,4,"iv"));
      }
      for(const y of [-18,18]){
        p.push(box(wall,y,11,.8,2.8,5,"ash"),oval(wall,y,16,1,3.6,3.6,"ash"),
          box(wall,y,11,1,2,5,"deepTeal"),oval(wall,y,16,1,2.3,2.5,"deepTeal"),
          box(wall,y,12,1,.4,5,"steel"),box(wall,y,15,1,2.5,.4,"steel"));
      }
      // 中央の銘板と竣工年。横書きの桁を水路に向ける。
      p.push(box(wall,0,15,1,12,6,"iv"),box(wall,0,19,1,10,.5,"cobalt"),
        box(wall,0,17,1,7,.4,"steel"));
      const numerals=["010110010010111","111101111001111","010110010010111","111001111001111"];
      numerals.forEach((glyph,i)=>{
        for(let j=0;j<15;j++)if(glyph[j]==="1")
          p.push(box(wall,-sign*(i*4+j%3-7),15-Math.floor(j/3),1,.25,.25,"deepTeal"));
      });
      for(const y of [-23,-12,12,23])p.push(box(wall,y,14,1,.8,8,"iv"),box(wall,y,22,1.6,1.5,.8,"iv"));
    }
    p.push(box(0,0,36,20,28,.9,"wood"),box(0,0,37,20,28,.6,"redTile"));
    for(let z=1;z<=9;z++)p.push(box(0,0,37+z,20-2*z,28-2*z,.35,z%2?"redTile":"red"));
    for(const x of [-1,1])for(const y of [-1,1])
      p.push(rod(19*x,27*y,38,x,9*y,47,.95,"clay"));
    p.push(rod(0,-10,47,0,10,47,1.1,"redTile"));
    return p;
  }
  const fort=controlHouse();

  // 同じ船の三断面。継ぎ目だけを突き合わせ、船尾の居住区と船首の絞りを別々に作る。
  const shipSize=1.75, shipU=344, lengthUnit=64*shipSize;
  function merchantHull(){
    const aft=[],hold=[],bow=[];
    for(let x=-32;x<=32;x++){
      const s=Math.max(0,(-x-21)/11), b=Math.max(0,(x-5)/27);
      for(const [hull,width,flare] of [[aft,32-10*s*s,3*s],[hold,32,0],[bow,32-29*b*b,5*b]]){
        hull.push(box(x,0,2,.4,Math.max(1,width-2-flare),2,"redTile"),
          box(x,0,5,.4,Math.max(1,width-1-flare),.8,"charcoal"),
          box(x,0,10,.4,Math.max(1,width-flare),4.7,"deepTeal"),
          box(x,0,18,.4,width,4,"deepTeal"),
          box(x,0,22,.4,width,1,"sea"),
          box(x,0,23,.4,Math.max(1,width-2),.5,"steel"));
      }
    }
    // 船尾の白い船橋と張り出し、救命艇、後方にずらした煙突。
    aft.push(box(-7,0,32,10,22,8,"iv"),box(-5,0,42,8,16,5,"foam"),
      box(-4,0,47,10,28,1,"steel"),box(-3,0,50,8,23,2,"deepTeal"),
      box(-3,0,53,9,25,1,"iv"),box(-3,0,55,4,8,1,"ash"),
      box(-19,-4,34,4,6,10,"redTile"),box(-19,-4,43,4,6,2,"charcoal"),
      rod(-4,0,55,-4,0,61,1,"steel"),rod(-4,-7,59,-4,7,59,.8,"iv"),
      box(-24,9,26,4,4,2,"slate"),box(-24,-17,26,3,3,2,"steel"));
    for(const side of [-1,1]){
      aft.push(box(-8,23*side,33,7,1,1,"steel"),box(-4,17*side,42,6,1,1,"sky"),
        oval(-6,26*side,28,9,3,3,"sun"),rod(-13,25*side,32,1,25*side,32,1,"iv"),
        box(-16,29*side,25,2,1.8,2,"gold"),box(-16,29*side,27,2,2,.8,"ink"));
      for(const x of [-13,-8,-3])aft.push(box(x,22*side,37,1.1,1,1,"deep"));
      for(const y of [4,10,16,22])aft.push(box(5,y*side,50,1,.7,2,"iv"));
    }
    // 箱同士に隙間をとり、積み上げの低い場所から甲板がのぞく。
    function cargo(part,x,rows){
      for(const [i,layers] of rows.entries()){
        const y=(i-2)*11;
        layers.forEach((color,j)=>{
          const z=28+j*8;
          part.push(box(x,y,z,11,4.5,3.5,color),box(x+10,y,z,.8,4.7,3,color));
        });
      }
    }
    cargo(aft,18,[["clay","red"],["steel","iv","sea"],["moss","cobalt"],["redTile","sun"],["sea"]]);
    cargo(hold,-15,[["steel","sky","iv"],["red","redTile","red"],["deepTeal","moss"],["sea","cobalt","sky"],["iv","redTile"]]);
    cargo(hold,13,[["red","sun"],["deep","steel"],["cobalt","red","iv"],["wood","red"],["deepTeal","sea"]]);
    cargo(bow,-16,[["iv"],["sea","iv"],["redTile","clay"],["sun"],["red","cobalt"]]);
    bow.push(box(6,0,25,5,23,1,"sea"),box(15,0,25,4,18,1,"sea"),
      box(22,0,25,3,10,1,"sea"),rod(29,0,24,29,0,40,.8,"iv"),
      rod(28,0,36,16,0,27,.8,"steel"),box(29,0,40,1,1,1,"sun"),
      box(13,0,27,5,5,2,"steel"),box(13,0,30,3,4,1,"deepTeal"));
    for(const side of [-1,1]){
      bow.push(box(11,25*side,25,2,2,2,"gold"),box(11,25*side,27,2,2,.8,"ink"),
        oval(18,12*side,27,3,3,2,"stoneShade"),rod(17,11*side,28,25,9*side,26,.9,"steel"),
        box(19,24*side,19,1.5,1.8,1.2,"ink"));
    }
    return {aft,hold,bow};
  }

  function mule(){
    const p=[box(0,0,5,27,11,2,"slate"),box(0,0,9,29,12,2,"steel"),
      box(0,0,13,9,9,3,"ash"),box(-1,0,18,8,9,3,"deepTeal"),
      box(-1,0,22,10,10,1,"steel"),box(0,-1,23,4,4,1,"iv"),
      box(0,10,12,6,2,3,"charcoal"),rod(-5,11,13,5,11,13,1.2,"gold")];
    for(const side of [-1,1]){
      p.push(box(side*18,0,12,8,8,3,"steel"),box(side*21,0,15,5,7,1,"ash"),
        box(side*28,0,7,1.5,12,2,"gold"),box(side*24,10,10,2,2,4,"sun"),
        box(8*side,-1,18,1,7,1.8,"sky"),box(-1,9*side,18,.9,.9,3,"iv"));
      for(const end of [-1,1]){
        p.push(oval(17*end,side*gauge/1.05,3,3,1.6,3,"charcoal"),
          box(7*end,9*side,18,1,1,3,"iv"),box(28*end,8*side,11,1,1,1,"iv"));
      }
      for(const x of [14,18,22])p.push(box(x*side,9,12,.8,.9,1,"slate"));
    }
    return p;
  }
  function canalTug(){
    const p=[];
    for(let x=-31;x<=33;x++){
      const broad=15-Math.pow(Math.max(0,(x-14)/19),2)*12-Math.pow(Math.max(0,(-x-21)/10),2)*5;
      p.push(box(x,0,4,.5,broad,4,"charcoal"),box(x,0,9,.5,broad,1,"redTile"),
        box(x,0,11,.5,broad-1,.6,"sun"));
    }
    p.push(box(3,0,16,14,10,5,"iv"),box(7,0,23,9,9,3,"ash"),
      box(7,0,26,9,10,2,"cobalt"),box(7,0,29,11,12,1,"iv"),
      box(-6,0,22,3,5,4,"sun"),box(-6,0,26,3,5,1,"charcoal"),
      rod(6,0,30,6,0,41,.9,"steel"),rod(6,-6,37,6,6,37,.8,"foam"),
      oval(-21,0,14,6,7,3,"steel"),box(26,0,14,3,4,2,"bronze"));
    for(const y of [-1,1]){
      p.push(box(12,10*y,27,1,1,2,"iv"),box(3,10*y,27,1,1,2,"iv"),
        rod(-28,10*y,17,-12,10*y,17,.9,"gold"),rod(-28,10*y,11,-28,10*y,17,.8,"gold"),
        rod(-12,10*y,11,-12,10*y,17,.8,"gold"));
      for(const x of [-18,-4,12])p.push(oval(x,15*y,6,3,2,4,"ink"));
    }
    return p;
  }

  // 扉の天端の歩廊。細い黄柵と鋼製の縁桁が中央の合掌点で接する。
  function crossing(){
    const p=[box(0,0,.5,33,4,.5,"stoneShade"),box(0,0,1,33,2,.4,"steel")];
    for(const side of [-1,1]){
      p.push(rod(-33,side*3,6,33,side*3,6,.74,"gold"));
      for(const x of [-32,-22,-11,0,11,22,32])
        p.push(rod(x,side*3,1,x,side*3,6,.72,"sun"));
    }
    p.push(box(-29,0,1.5,3,4,.6,"bronze"),oval(-30,0,2.5,2.7,2.7,1,"slate"),
      box(31,0,1.5,1,4,.9,"gold"));
    return p;
  }
  const pivot=[box(0,0,1,10,6,1,"steel"),taper(0,0,2,4,6,5,1,"bronze"),
    oval(0,0,6,6,6,1.3,"sun"),oval(0,0,7,3,3,1,"deep"),box(-8,0,5,2,4,3,"ash")];
  const linePost=[box(0,0,1,7,4,1,"slate"),rod(-4,0,2,-3,0,9,2,"charcoal"),
    rod(4,0,2,3,0,9,2,"charcoal"),box(0,0,9,6,2,1,"gold")];
  const signal=[box(0,0,2,4,4,2,"ash"),rod(0,0,3,0,0,21,1.5,"steel"),
    box(0,0,20,3,2,6,"charcoal"),oval(0,2,23,1.8,1.5,1.6,"red"),oval(0,2,18,2,1.5,2,"moss"),
    box(0,1,27,4,3,.75,"gold")];
  const lampBank=[box(0,0,2,5,5,2,"steel"),taper(0,0,3,48,2.8,1,1,"steel"),
    rod(-9,0,49,9,0,49,1,"slate"),rod(-7,0,49,0,0,42,.9,"slate"),rod(7,0,49,0,0,42,.9,"slate"),
    box(0,0,53,9,2.2,3.2,"slate"),box(0,2,53,8,1,2.2,"iv"),
    box(-3,3,53,.5,1,3,"steel"),box(3,3,53,.5,1,3,"steel")];

  // 壁の両端に設けた保守区画。ブームは車体の上に畳み、交換レールは枕木に載せる。
  function mobileCrane(){
    const p=[
      box(0,0,6,27,9,2,"slate"),box(-4,0,9,22,10,2,"gold"),
      box(20,0,12,6,9,4,"sun"),box(20,0,17,6,9,3,"cobalt"),box(20,0,21,7,10,1,"iv"),
      box(20,0,17,6,1,3,"gold"),box(20,0,17,1,9,3,"gold"),
      taper(-13,0,11,4,8,8,1,"deep"),box(-14,0,18,11,9,3,"sun"),
      box(-13,6,23,6,4,4,"sky"),box(-13,6,28,7,5,1,"gold"),
      box(-22,-2,21,3,6,3,"charcoal"),rod(-16,-3,21,14,-3,29,3.7,"sun"),
      rod(-9,-3,18,6,-3,26,1.2,"steel"),rod(14,-3,29,30,-3,32,2.5,"steel"),
      rod(30,-3,32,30,-3,23,.8,"ink"),box(30,-3,21,2,1.5,2,"gold"),
      box(26,0,9,1,9,1,"charcoal")
    ];
    for(const x of [-19,-9,17])for(const side of [-1,1])
      p.push(oval(x,side*9,4,4.5,2.1,4,"charcoal"),oval(x,side*11,4,2,.8,2,"steel"));
    return p;
  }
  const spareRails=[
    box(-22,0,2,3,16,2,"wood"),box(22,0,2,3,16,2,"wood"),
    box(0,-11,6,33,2,2,"stoneShade"),box(0,-4,6,33,2,2,"steel"),
    box(0,3,6,33,2,2,"slate"),box(0,10,6,33,2,2,"bronze"),
    box(-20,0,9,3,12,.9,"tea"),box(20,0,9,3,12,.9,"tea"),
    box(-1,5,12,31,2,2,"steel"),box(-1,-5,12,31,2,2,"stoneShade")
  ];

  function railWorkshop(){
    const p=[];
    for(const side of [-1,1]){
      for(const x of [-30,-12,12,30]){
        p.push(box(x,side*15,10,1.3,1,10,"steel"),
          box(x,side*15,2,1.5,1.5,2,"sun"),
          rod(x,side*15,19,x,0,25,1,"iv"));
      }
      p.push(box(0,15*side,18,31,1,1,"cobalt"),
        box(0,15*side,14,29,.8,2,"sky"));
      for(let i=0;i<6;i++)
        p.push(box(0,(16-i*3)*side,20+i,32,1.5,.5,"steel"));
    }
    p.push(box(0,0,26,31,2,.5,"cobalt"),box(-10,0,27,10,2,1,"iv"),
      box(29,0,18,1,15,1,"gold"),rod(29,0,18,29,0,13,.8,"charcoal"));
    return p;
  }
  const machineShop=[box(-8,0,11,20,16,11,"iv"),box(-8,0,4,21,16.5,4,"cobalt"),
    box(-8,16,9,10,1,8,"slate"),box(-8,16,15,9,1,2,"deepTeal"),
    box(-8,0,23,23,19,1.4,"steel"),box(-15,0,25,10,10,1,"ice"),
    box(-23,-6,28,4,6,2,"ash"),box(22,-4,7,8,12,7,"ash"),box(21,-3,15,10,14,1,"sky"),
    rod(16,6,16,16,6,25,1.3,"steel"),rod(16,6,25,1,6,25,1.3,"steel"),
    box(23,9,9,4,.6,2,"cobalt"),box(-23,16,13,2,1,4,"sky")];
  const reservoir=[taper(1,-2,0,22,13,13,1,"ash"),taper(1,-2,23,4,14,4,1,"steel"),
    taper(1,-2,2,2,14,14,1,"cobalt"),taper(1,-2,15,2,14,14,1,"sky"),
    box(1,-2,28,2,3,1,"slate"),rod(-12,5,4,-12,5,25,1.1,"steel"),
    rod(-12,5,5,-20,5,5,1.1,"steel"),box(-21,5,3,2,2,3,"gold")];

  function lookout(){
    const p=[box(1,-7,16,29,13,16,"tan"),box(1,-17,13,30,4,13,"clay"),
      box(0,-7,33,32,16,1,"iv"),box(11,-10,35,14,9,1,"steel"),
      box(-14,-7,36,9,7,3,"tan"),box(-14,-7,40,10,8,1,"iv")];
    for(const z of [7,17,27]){
      p.push(box(1,6,z,28,1,4,"deepTeal"),box(1,13,z-4,31,8,.95,"iv"),
        box(0,21,z-2,31,.7,1,"clay"),rod(-30,21,z,30,21,z,.8,"iv"),
        box(9,-21,z,16,1,2,"cobalt"),box(-30,-3,z,1,12,2.8,"sky"),
        box(2,-21,z-4,27,1,.7,"iv"));
      for(const x of [-26,-16,-7,3,13,23])p.push(box(x,5,z,.8,1.6,4,"iv"));
      for(const x of [0,10,20])p.push(box(x,-21,z,1,1.5,3,"tan"));
    }
    for(const x of [-30,-12,7,27]){
      p.push(box(x,17,17,1.5,1.5,17,"iv"),box(x,17,34,2,2,1,"clay"));
    }
    p.push(box(0,15,34,32,7,1,"iv"),box(-19,-19,17,8,5,17,"clay"),
      box(-19,-24,14,5,1,10,"cobalt"),oval(-19,-24,24,5,1.4,5,"cobalt"),
      box(-19,-25,16,.7,.7,11,"steel"),box(-19,-25,17,5,.7,.8,"steel"),
      box(-19,-19,35,9,6,1,"iv"),box(11,-22,4,6,1,4,"deepTeal"),box(11,-24,9,8,4,.9,"iv"));
    return p;
  }

  function palm(x,y,h,phase){
    const p=[rod(0,0,0,x*.23,y*.4,h*.53,2.3,"wood"),
      rod(x*.23,y*.4,h*.53,x,y,h,1.8,"tan"),oval(x,y,h,4,4,4,"moss")];
    for(const [i,span] of [19,15,21,18,23,16,17,22,13].entries()){
      const b=phase+i*2.38, dx=Math.cos(b)*span,dy=Math.sin(b)*span;
      const lift=4+i%3*1.5, end=i%2?1:-4;
      p.push(rod(x,y,h,x+dx*.46,y+dy*.46,h+lift,2,i%3?"moss":"lime"),
        rod(x+dx*.46,y+dy*.46,h+lift,x+dx*.8,y+dy*.8,h+lift-2,2.5,i%2?"lime":"moss"),
        rod(x+dx*.8,y+dy*.8,h+lift-2,x+dx,y+dy,h+end,1.55,"moss"));
    }
    p.push(oval(x-2,y+2,h-2,2,2,2,"tea"),oval(x+2,y+2,h-3,2,2,2,"tea"));
    return p;
  }
  const beds=[oval(0,0,5,14,9,5,"moss"),oval(-10,-3,8,9,7,5,"lime"),oval(11,2,6,10,8,6,"moss"),
    rod(-5,0,9,-11,0,17,2,"moss"),rod(3,1,6,6,5,13,2,"lime"),
    oval(6,4,13,2.8,2.8,2.5,"red"),oval(-11,0,18,2.5,2.5,2,"sun"),oval(-5,4,12,2,2,2,"apr")];
  const guayacan=[rod(-3,0,0,-2,0,25,3.4,"wood"),rod(-2,0,18,-12,1,30,2,"wood"),
    rod(-2,0,19,12,-4,29,2.5,"wood"),oval(-14,1,31,12,10,7,"moss"),oval(10,-7,32,15,13,10,"moss"),
    oval(-2,2,38,15,14,11,"lime"),oval(-15,4,35,8,10,6,"gold"),oval(9,-3,42,8,9,6,"sun")];
  const canopy=[rod(2,2,0,-4,2,31,3,"wood"),rod(-4,2,20,-20,-6,27,2,"wood"),
    rod(-4,2,24,14,4,32,2,"wood"),oval(-20,-5,31,13,12,8,"moss"),oval(15,4,34,16,13,12,"moss"),
    oval(-5,5,40,16,15,11,"moss"),oval(-4,-4,47,11,10,6,"lime")];

  registerRegionalField(withJapanFortEntrance({
    country:"latam",id:28,key:"panama",place:"パナマ",
    name:"ミラフローレス閘門と水上の階段",
    site:"パナマ運河・ミラフローレス閘門の上段",
    landmark:"ミラフローレス閘門中央管制所",
    description:"ミラフローレス閘門では、二段の水路に水を出し入れして、太平洋と湖の間で船を上げ下げする。貨物船の両側では、線路を走る電気機関車がロープで船を支え、壁にぶつからないようにしている。",
    sources:[
      ["パナマ運河庁｜上段の中央堤と管制所","https://pancanal.com/diseno-de-las-esclusas/"],
      ["Investigación y Pensamiento Crítico 図8｜閘室の衛星図","https://ipc.org.pa/ojs/index.php/ipc/article/download/92/90/#page=7"],
      ["American Canal Society｜見学テラスから見た上段と下段","https://www.americancanalsociety.org/wp-content/uploads/2020/05/Panama-Canal.pdf#page=7"],
      ["パナマ運河庁｜閘室の構造と湖への接続","https://pancanal.com/wp-content/uploads/2022/08/EvalSismica.pdf#page=15"],
      ["パナマ運河庁・通航規定｜在来閘門の横断図","https://pancanal.com/wp-content/uploads/2021/08/N01-2025-Vessel-Requirements-Rev-1.pdf#page=81"],
      ["American Canal Society 冬号｜上流を向く扉と二隻の航行","https://americancanalsociety.org/wp-content/uploads/2022/03/V46-n1-Winter-2017.pdf#page=18"],
      ["Canal Society of Indiana｜二重扉と水際の藻","https://indcanal.org/newsletters/the-tumble-july-2017/"],
      ["Blucher 図24.58以降｜両開き扉の開閉と閘室の水位","https://storage.blucher.com.br/book/material-support/conteudo-extra-canal-do-panama.panama.pdf#page=11"],
      ["The Panama Canal Review｜管制所の屋根とアーチ、黄色い手すり","https://www.govinfo.gov/content/pkg/GOVPUB-CZ1-2637c8912530f400b1cdfafba6446add/pdf/GOVPUB-CZ1-2637c8912530f400b1cdfafba6446add.pdf#page=11"],
      ["米国農務省｜管制所の外壁と年号、門扉の縦材","https://www.ams.usda.gov/sites/default/files/media/Impact%20of%20Panama%20Canal%20Expansion%20on%20the%20U.S.%20Intermodal%20System.pdf#page=3"],
      ["La Prensa｜現地での管制所の白と青の塗り分け","https://www.prensa.com/politica/marco-rubio-visita-las-esclusas-de-miraflores-del-canal-de-panama/"],
      ["Olson 図17・18｜管制所の壁面と並列の水路","https://www.scirp.org/pdf/ojss_2023112316153069.pdf#page=15"],
      ["The Inside Cabin｜管制所の側壁と見学棟のバルコニー","https://www.theinsidecabin.com/wp-content/uploads/2021/04/Panama-Canal-Presentation.pdf#page=47"],
      ["パナマ運河庁｜見学棟と展望テラス","https://visitcanaldepanama.com/es/sitios-de-interes/centro-de-visitantes-de-miraflores/"],
      ["パナマ運河庁｜曳航機関車と閘壁のレール","https://pancanal.com/reemplazo-de-locomotoras/"],
      ["パナマ運河庁・運用部門｜現用機関車の塗色と鉄扉","https://pancanal.com/wp-content/uploads/2024/06/4a-Operaciones.pdf#page=12"],
      ["Friends of Latin American Railways｜ミラフローレスの車両と回送線","https://www.ferrolatino.ch/en/reports/panama/"],
      ["Invention & Technology｜進行方向と前後四台の索の取り方","https://www.inventionandtech.com/content/inside-panama-canal-1"],
      ["パナマ統計局｜緑の船体と色の異なるコンテナ","https://www.inec.gob.pa/archivos/P8551PanamaCifrasCompleto.pdf#page=33"],
      ["El Faro｜ミラフローレスの線路交換と保守用クレーン","https://elfarodelcanal.com/wp-content/uploads/2021/12/elfaro-20021129.pdf#page=3"],
      ["パナマ政府広報｜閘門周辺の保守施設と丘陵","https://www.iphe.gob.pa/storage/documentos/66446/revista-informativa-del-gobierno-nacional-accion-17-1678807370.pdf#page=1"]
    ],terrain,fort,fortScale,
    build(art,{renderer,model,stamp,sceneryFrame}){
      const ground=terrain.build(renderer,art.camera);
      const scene=createFieldScenery(ground,sceneryFrame,terrain.color,art.camera.pitch);
      const put=(name,u,v,size=1,angle=along,stretch=1)=>scene.place(name,u,v,size,angle,undefined,stretch);
      model("control-house",fort);
      model("miter-walk",crossing(),along,true);
      model("hinge",pivot);
      model("bitts",linePost);
      model("stop-signal",signal);
      model("lock-lamp",lampBank);
      model("towing-workshop",railWorkshop());
      model("pump-room",machineShop);
      model("header-tank",reservoir);
      model("miraflores-deck",lookout());
      model("west-bank-tree",canopy);
      model("golden-crown",guayacan);
      model("dry-season-border",beds);
      const ship=merchantHull();
      model("aft-house",ship.aft,along,true);
      model("container-bays",ship.hold,along,true);
      model("forecastle",ship.bow,along,true);
      model("tug",canalTug());
      model("rack-loco",mule());
      model("inspection-crane",mobileCrane());
      model("replacement-rails",spareRails);

      function walk(u,v,endU,endV){
        const angle=Math.atan2(endV-v,endU-u)*180/Math.PI;
        put("miter-walk",(u+endU)/2,(v+endV)/2,1.75,along+angle,leafLength/(66*1.75));
      }
      for(const h of [...lower,...upper]){
        for(const [bank,sign] of [[inner,1],[outer,-1]]){
          walk(h,bank,h+nose,mid);
          put("hinge",h,bank-sign*8,1);
          if(h<0)walk(h,-bank,h+nose,-mid);
          else walk(h,-bank-sign*7,h+leafLength,-bank-sign*7);
          put("hinge",h,-bank+sign*8,1);
        }
      }
      put("stop-signal",642,277,.98,heading+180);
      put("stop-signal",642,515,1,heading+180);
      for(const [u,v,scale] of [[55,277,1],[309,278,.95],[420,513,1.12],[599,278,1.05],
        [917,278,.92],[1055,278,1.05],[952,512,1.2],[77,-278,1.1],[244,-278,.94],
        [528,-278,1.1],[594,-512,1],[945,-278,.9],[1051,-278,1.06],[392,-512,1.12]])
        put("bitts",u,v,scale);
      for(const [u,v,s] of [[136,-278,1.05],[446,-278,1.13],[869,-278,1.15],[564,-514,1.17],[741,-514,1.3],
        [90,513,1.05],[725,514,1.1],[865,514,1.08],[938,278,.75],[1129,278,.72]])
        put("lock-lamp",u,v,s,v<0?along:along+180);

      put("aft-house",shipU-lengthUnit,mid,shipSize);
      put("container-bays",shipU,mid,shipSize);
      put("forecastle",shipU+lengthUnit,mid,shipSize);
      put("tug",575,-389,1.83,along+180);

      // 両岸の巻上げ機から船首・船尾のフェアリーダーまで、それぞれの標高を使って張る。
      function attach(u,track,side,deckU,railOffset,name){
        put("rack-loco",u,track,1.05,along+(side===1?0:180));
        const v=track+11*1.05*side, endV=mid-railOffset*shipSize*side;
        const cx=(u+deckU)/2,cy=(v+endV)/2;
        const z=ground.elevation(cx,cy);
        const startZ=ground.elevation(u,track)+13*1.05;
        const endZ=ground.elevation(deckU,endV)+27*shipSize;
        const s=1.75;
        model(name,[rod((u-cx)/s,(v-cy)/s,(startZ-z)/s,(deckU-cx)/s,(endV-cy)/s,(endZ-z)/s,.72,"charcoal")],along,true);
        put(name,cx,cy,s);
      }
      attach(89,towIn,1,shipU-lengthUnit-16*shipSize,29,"aft-west-wire");
      attach(161,towOut,-1,shipU-lengthUnit-16*shipSize,29,"aft-east-wire");
      attach(580,towIn,1,shipU+lengthUnit+11*shipSize,25,"bow-west-wire");
      attach(531,towOut,-1,shipU+lengthUnit+11*shipSize,25,"bow-east-wire");

      put("inspection-crane",-119,112,1.42);
      put("replacement-rails",1136,-112,1.48);
      put("towing-workshop",493,-577.5,1.42);
      put("pump-room",649,-634,1.42);
      put("header-tank",743,-635,1.62);
      put("miraflores-deck",316,678,2.08,along+180);
      for(const [label,u,v,x,y,h,p,s] of [
        ["terrace-palm",396,734,4,-8,46,1.1,1.48],
        ["gate-palm",447,692,6,2,39,2.3,1.12],
        ["road-palm",623,746,-8,-4,48,.1,1.45],
        ["young-palm",684,696,-3,4,36,.72,1.1],
        ["yard-palm",820,-653,-5,3,43,1.7,1.3]
      ]){
        model(label,palm(x,y,h,p));
        put(label,u,v,s);
      }
      put("west-bank-tree",494,-643,1.35,heading-26);
      put("west-bank-tree",870,-626,1.05,heading+50);
      put("golden-crown",571,705,1.41);
      put("west-bank-tree",484,717,1.23,heading+49);
      put("west-bank-tree",756,725,1.4,heading-35);
      put("west-bank-tree",262,746,1.55,heading+116);
      put("golden-crown",846,670,1.25,heading-60);
      for(const [u,v,s,r] of [[178,640,1.16,-42],[244,728,.96,20],[309,752,1.07,16],[412,635,1.14,0],
        [458,736,.82,33],[501,687,.92,-31],[586,746,1.12,20],[637,693,1.08,80],[730,646,.94,15],
        [808,632,1.1,-18],[715,-613,.73,-36],[790,-635,.85,63],[447,-643,1.22,18],[566,-651,.94,36]])
        put("dry-season-border",u,v,s,along+r);

      return {...scene,terrain:ground,name:this.name,description:this.description,hasMotion:true,
        paintMotion(ctx,view,time){
          if(time==null)return;
          const mask=ground.waterMask(ctx,view),dot=fieldSeaPixel(view,mask),w=view.width;
          ctx.save();
          ctx.fillStyle="#edf9d1";
          for(let y=1;y<view.height;y++){
            const ripple=y*.32+2.1*Math.sin(y*.095)-time*1.3;
            if(Math.cos(ripple)<.42)continue;
            const drift=Math.floor(25*Math.sin(y*.2+time*.71)+time*12);
            for(let i=mod(y*3+drift,82);i<w;i+=82){
              const shine=Math.cos(i*.052+y*.12-time*1.45);
              if(shine<-.23)continue;
              ctx.globalAlpha=.16+shine*.2;
              for(let x=i;x<w&&x<i+13+shine*6;x++)if(mask[y*w+x])dot(ctx,x,y);
            }
          }
          ctx.restore();
        },
        drawEnemyFort(ctx,x,y,scale){stamp(ctx,"control-house",x,y,scale*fortScale);}
      };
    }
  },sill*fortScale));
})();
