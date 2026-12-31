"use strict";

(() => {
  const {box,oval,rod,taper}=fieldShapes;
  const {noise,hash,clamp}=createFieldTerrainGrid();
  const heading=battleArt.camera.heading,fortScale=1.67;
  const colors={
    hill:"#436748",shade:"#507955",grass:"#82a751",blade:"#94b65b",crown:"#6d984f",
    dapple:"#a3b461",grove:"#365f49",leafMould:"#5b7345",litter:"#7c864b",loam:"#926643",
    marl:"#d6ae77",clay:"#c39261",pebble:"#dfc394",wheel:"#b78358",edge:"#ad8054",
    flags:"#c6b499",joint:"#948675",block:"#b0a18e",basalt:"#807869",damson:"#815947",
    cut:"#b38e67",straw:"#c6a56b",yard:"#af965c",gravel:"#9c8875",orchard:"#739142"
  };

  // 北北東へ抜ける園路と、食堂から乾燥棚へ渡る横道。
  const gardenPath=u=>-42*Math.sin((u-74)/128)+.00046*Math.max(0,u-795)**2;
  const terracePath=v=>v< -170?427+.12*(v+345):v<0?412-35.8*v/170:
    412+90*clamp(v/255,0,1)+11*Math.sin(v/111);
  const lowerWalk=u=>526+.15*u+17*Math.sin((u-380)/120);
  function sample(u,v){
    const n=noise((u-39)/91,(v+8)/77),l=noise(u/37,v/29),f=hash(Math.floor(u/3.5),Math.floor(v/3.5));
    const patch=n*.62+l*.32+f*.06;
    let material=patch>.73?"dapple":patch>.53?"blade":patch>.35?"grass":"crown";
    let z=0;
    // 果樹畑は中央の平場の両側で、畑の縁と谷の曲がりに沿って高くなる。
    const northBank=-v-358-54*Math.cos((u-294)/146)-48*Math.sin((u-14)/139);
    const sunBank=v-lowerWalk(u)-39;
    const rise=Math.max(northBank,sunBank,.55*(u-1028)+.057*v,-u-97+.19*v);
    if(rise>0){
      z=clamp(rise*.23,0,59)*(1+.11*(n-.55));
      material=patch>.66?"orchard":patch>.49?"shade":patch>.265?"hill":"grove";
      if(rise<22&&patch<.4)material="litter";
    }else if(v>344||v< -220||u<0||u>975){
      material=patch>.66?"grass":patch>.4?"crown":patch>.21?"shade":"leafMould";
    }
    // 乾燥棚、食堂両翼および太陽熱式の乾燥室をそれぞれ別の平場に載せる。
    const dining=Math.max(Math.abs(.978*(u-341)-.208*(v+309))-56,Math.abs(.208*(u-341)+.978*(v+309))-99);
    if(dining<8){
      z=0;
      material=dining<1?(f>.85?"block":"flags"):"basalt";
    }
    if(u>579&&u<728&&v> -393&&v< -229){
      z=0;
      if(v< -255&&u>599&&u<710)material=f>.85?"joint":"block";
    }
    const yardU=u>77&&u<502;
    if(yardU&&v>210&&v<552){
      z=0;
      if(v>264&&v<512&&u<450){
        material=patch<.34?"litter":patch<.48?"yard":"straw";
        if(v>300&&v<403||v>417&&v<502&&u<351)material=f<.24?"loam":"cut";
        if(u<112||v>501&&u<283)material="basalt";
      }
      if(u<435&&v>252&&v<266){
        z=3.5;
        material=f>.42?"joint":"block";
      }
    }
    // 古木の木陰では落ち葉の色が根元を囲む。
    if((u-679)**2*.7+(v-508)**2<6020+2200*l){
      material=patch>.5?"leafMould":"litter";
      z=0;
    }
    if(u>770&&u<971&&v< -236&&v> -417){
      const wall=Math.hypot(u-869,(v+320)*1.26);
      if(wall<96){z=0;material=wall<71?(f<.18?"block":"gravel"):"leafMould";}
    }
    if((u-1164)**2*.53+(v+124)**2<10560){
      z=Math.min(z,clamp((u-1005)*.12,0,17.5));
      material=patch<.35?"leafMould":"shade";
    }
    if((u-842)**2*.67+(v-439)**2<8270)material=patch>.38?"leafMould":"litter";
    // 敷居を覆う庇の下は石敷き。その先で砂利道が芝の間をうねる。
    const dv=v-gardenPath(u),ad=Math.abs(dv);
    const cart=u-112-(l-.5)*16;
    if(u>66&&ad<43+14*(n-.5)){
      material=ad>36+6*(n-.5)?"edge":ad>29?"clay":f>.91?"pebble":"marl";
      if(Math.abs(ad-18+5*(l-.5))<3.8&&f>.1)material="wheel";
      if(ad<9&&l>.6&&u>207)material=n>.45?"yard":"straw";
    }
    if(u> -45&&u<191&&Math.abs(v)<112-.32*cart+9*(n-.5)){
      const row=Math.floor((u+34)/23);
      material=(u+34-row*23<3.2||(v+1240+(row%2)*16)%33<3.1)?"joint":f>.74?"block":"flags";
    }
    const service=-56-.19*v+37*Math.sin(v/188);
    if(Math.abs(u-service)<23){
      material=f<.14?"joint":"gravel";
    }
    if(v< -54&&u>service&&Math.abs(u-(157+.35*v+.86*Math.min(0,v+90)))<15){
      material=f<.12?"gravel":"pebble";
    }
    if(v<618&&Math.abs(u-terracePath(v))<16+7*n){
      material=f<.15?"pebble":"clay";
    }
    if(v> -490&&v< -165&&Math.abs(u-terracePath(v))<16)material=f<.23?"block":"flags";
    if(u>375&&u<terracePath(v)&&Math.abs(v+280+.212*(u-386))<17)material="flags";
    if(v> -263&&v<gardenPath(u)&&Math.abs(u-616+.23*v-43*Math.cos(v/64))<13)material=patch<.27?"straw":"pebble";
    const millPath=-213-25*Math.sin((u-400)/89);
    if(u>terracePath(v)&&Math.abs(v-millPath)<15)material=f<.8?"marl":"pebble";
    if(v> -291&&v<millPath&&Math.abs(u-840+.13*(v+245))<13)material="marl";
    if(u>102&&u<512&&v>218&&v<254){
      material=(u-102)%28<3?"joint":v<224||v>248?"basalt":"flags";
    }
    if(u>281&&u<425&&v>396&&v<414||u>361&&u<454&&v>412&&v<509)material=f<.12?"joint":"block";
    if(u>service&&Math.abs(v-lowerWalk(u))<17+5*l)material=f<.24?"cut":"clay";
    if(u>494&&u<893&&Math.abs(v-(318-75*Math.cos((u-556)/117)))<12+4*l){
      material=f<.25?"straw":"marl";
    }
    if(u>824&&u<949&&v>gardenPath(u)-5&&v<394&&Math.abs(u-860+32*Math.sin(v/81))<13)material="clay";
    if(u>500&&v>414&&patch<.28&&material==="crown")material="leafMould";
    return {z,material};
  }
  const terrain={
    base:"land",color:colors.grass,floorColor:colors.marl,colors,sample,features:[],
    walkableMaterials:new Set(["grass","blade","crown","dapple","marl","clay","pebble","wheel","edge",
      "joint","block","flags","yard","straw","gravel","cut"]),
    build(renderer,camera){return bakeRegionalSurface(renderer,camera,this,348,6,[.7,.81,.92,1,1.08,1.17,1.25]);}
  };

  // 中庭の荷受け口。開けた二枚の板戸の間を通して、奥の梁と発酵箱がのぞく。
  function fermentary(){
    const p=[
      box(0,-5,2,40,16,2,"stoneShade"),box(0,-6,13,39,15,11,"iv"),
      box(0,9,10,40,2,9,"tan"),box(0,10,4,40,1,3,"sandstoneGray"),
      box(0,2,8,12,12,9,"void"),box(0,-9,8,11,1,8,"ink"),
      box(0,11,8,11,4,8,"ink"),box(-9,15,4,2,1,4,"umber"),box(-9,15,8,2,1,.5,"wood"),
      box(0,0,15,11,11,1,"umber"),box(-6,-4,4,2,5,4,"wood"),box(-6,-4,8,2,5,1,"tea"),
      box(0,-5,25,40,17,7,"tea"),box(0,-5,31,41,18,1,"umber"),
      box(0,12,19,40,1,1,"iv"),box(0,-21,16,39,2,1,"wood")
    ];
    for(const x of [-37,-27,-20,20,27,37]){
      p.push(box(x,12,10,1,1,9,"iv"),box(x,13,3,1,1,2,"stoneShade"));
    }
    for(const x of [-32,-23,23,32]){
      p.push(box(x,12,11,3,1,5,"deepTeal"),box(x,13,11,2,1,4,"ink"),
        box(x,14,12,.5,.4,4,"tan"),box(x,14,12,2,.4,.5,"tan"),box(x,14,6,3,1,.6,"iv"));
    }
    for(const side of [-1,1]){
      const x=side*16;
      p.push(box(x,15,8,4,1,7,"deepTeal"),box(x,16,8,3,1,6,"sea"),
        rod(side*13,17,3,side*19,17,13,.65,"deepTeal"),
        box(x,17,3,3,.5,.5,"deepTeal"),box(x,17,13,3,.5,.5,"deepTeal"),
        box(side*12,16,8,1,1,8,"iv"),box(side*12,16,1,1,1,1,"sandstoneGray"));
    }
    p.push(box(0,13,16,20,1,1,"umber"),box(0,14,17,20,1,.5,"iv"));
    for(const x of [-36,-25,-12,0,12,25,36]){
      p.push(box(x,12,26,3.8,1,4.3,"iv"),box(x,13,26,3,1,3.7,"deepTeal"));
      for(const z of [24,26,28])p.push(box(x,14,z,3,.4,.3,"sea"));
    }
    // 正面庇の柱列。中央の二本を離し、戸前には柱脚も石段も置かない。
    for(const x of [-39,-24,-13,13,24,39]){
      p.push(box(x,18,8,.9,.9,8,"iv"),box(x,18,2,1.4,1.4,2,"sandstoneGray"),
        rod(x,18,11,x+Math.sign(-x)*4,18,15,.65,"wood"));
    }
    for(const s of [-1,1])p.push(box(s*26,16,1,14,4,1,"sandstoneGray"));
    p.push(box(0,18,16,41,1,.8,"umber"));
    for(let i=0;i<=4;i++)p.push(box(0,20-2*i,17+i,42,1,.65,i===0?"iv":"steel"));
    // 左妻の下屋は木棚の返し口。灰色の小屋根を赤い本屋の軒下へ差し込む。
    p.push(box(-40,-5,12,1,16,11,"iv"),box(-41,-4,8,1,13,6,"deepTeal"));
    for(const y of [-16,-5,6]){
      p.push(box(-43,y,8,2,4,5,"ink"),box(-45,y,5,5,4,.8,"wood"),
        box(-45,y,8,5,4,.8,"tan"),box(-45,y,11,5,4,.8,"wood"));
    }
    for(const y of [-20,-10,1,11])p.push(box(-48,y,8,1,1,8,"umber"));
    for(let i=0;i<=5;i++)p.push(box(-50+i*2,-4,15+i,1,18,.8,i===0?"iv":"steel"));
    for(let z=0;z<12;z++)p.push(box(0,-5,31+z,40,17-z*1.45,1,"iv"));
    p.push(box(-41,-5,30,1,6,5,"umber"));
    for(const z of [27,29,31,33])p.push(box(-42,-5,z,1,5,.4,"deepTeal"));
    p.push(box(-41,-5,36,.5,15,.5,"tea"),box(-41,-5,41,.5,1,5,"wood"));
    // 切妻の斜材と赤い波板。棟包みの両端に白い破風を残す。
    for(let j=0;j<=13;j++){
      const y=20-1.5*j;
      for(const sign of [-1,1]){
        p.push(box(0,-5+sign*y,31+j,43,1,.7,j===0?"umber":"redTile"),
          box(-43,-5+sign*y,31+j,.6,1.1,.9,"iv"));
      }
    }
    for(const y of [-18,8]){
      p.push(box(0,y,36,42,.7,.5,"red"));
    }
    p.push(box(0,-5,45,44,1.1,.8,"redTile"),box(0,15,31,44,1,.7,"iv"));
    return p;
  }
  const fort=fermentary();

  const pieces=[];
  function add(name,u,v,size,degrees,parts){
    pieces.push({name,u,v,size,angle:heading+degrees,parts});
  }

  // ブーカン。梁を高い方の棚より上へ通し、四本の軌道を板張りの下まで通す。
  const shed=[
    box(0,-28,10,29,2,10,"umber"),box(-30,0,5,1,28,5,"stoneShade"),
    box(30,-11,10,1,17,10,"wood"),box(0,-24,8,27,2,7,"ink"),
    box(0,23,21,32,1.2,1.4,"umber"),box(0,-27,21,32,1,1,"wood"),
    box(-30,0,20,1,29,1,"wood"),box(30,0,20,1,29,1,"wood")
  ];
  for(const x of [-30,0,30]){
    for(const y of [-26,0,24]){
      shed.push(box(x,y,10,1.4,1.4,10,"wood"),box(x,y,2,2,2,2,"sandstoneGray"));
    }
    for(const d of [-1,1])if(Math.abs(x+9*d)<31)shed.push(rod(x,24,15,x+9*d,24,21,.9,"tea"));
  }
  for(const x of [-24,-6,6,24]){
    shed.push(box(x,4,2,1.4,29,1,"stoneShade"),box(x,4,4,.9,29,.8,"steel"));
    for(const y of [-16,18])shed.push(box(x,y,7,.9,1,5,"umber"));
    shed.push(box(x,0,10,1,33,.8,"bronze"));
  }
  for(const x of [-15,15])shed.push(box(x,-8,7,13,16,1.3,"wood"),box(x,-8,13,13,16,1.3,"tea"));
  for(let i=0;i<=12;i++){
    const rx=33-i*2.65;
    shed.push(box(0,-27,21+i,rx*.86,1,.65,"tea"),box(0,24,21+i,rx*.88,1,.65,"wood"),
      box(-rx,0,22+i,1.5,32,.8,"redTile"),box(rx,0,22+i,1.5,32,.8,"redTile"),
      box(-rx,32,22+i,1.5,.5,.8,"iv"),box(rx,32,22+i,1.5,.5,.8,"iv"));
  }
  for(const y of [-30,-22,-14,-6,2,10,18,26]){
    shed.push(rod(-33,y,23,0,y,35,.8,"red"),rod(0,y,35,33,y,23,.75,"red"));
  }
  shed.push(box(0,0,35,1,33,.8,"redTile"),box(0,25,23,29,.5,.7,"tan"),
    box(0,25,27,6,1,2.3,"deepTeal"),box(0,26,27,4,.5,.6,"stoneShade"));
  add("二段の乾燥棚を収めるブーカン",177,354,1.8,0,shed);

  // 端の車輪は梁の下、棚を押す横木は手前。表面には豆を返した筋を残す。
  function drawer(p,x,start,end,z,rx,raked){
    const len=(end-start)/2,mid=start+len;
    p.push(box(x,mid,z,rx,len,1.1,"wood"),box(x,mid,z+1.3,rx-1.3,len-1.3,.7,"umber"));
    for(const q of [-1,1]){
      p.push(box(x+q*rx,mid,z+1,.9,len,1.65,"tan"),box(x,mid+q*len,z+1,rx,1,1.5,"tea"));
      const axle=x+q*(rx-4);
      for(const y of [start+4,end-5])p.push(oval(axle,y,z-2,1.7,2.6,2.35,"charcoal"),
        oval(axle-1.7,y,z-2,.7,1.2,1.3,"steel"));
    }
    for(let y=start+3;y<end-2;y+=2){
      const drift=Math.round(Math.sin(.23*y+x)*2);
      for(let i=2;i<2*rx-1;i+=2){
        const h=hash(y+i*3,x-i*2+z);
        if(h<.32)continue;
        p.push(oval(x-rx+i,y+.5*drift,z+2.2,1.2,1.8,.9,
          raked&&((i+drift+18)%7)<2?"redTile":h>.91?"tea":h>.73?"wood":"umber"));
      }
    }
    p.push(box(x,end+1,z-1,rx+1,.8,.75,"umber"));
  }
  const apron=[],tail=[];
  for(const x of [-24,-6,6,24]){
    apron.push(box(x,0,1,1.4,33,1,"sandstoneGray"),box(x,0,3,.9,33,.85,"steel"));
    tail.push(box(x,-4,1,1.4,29,1,"stoneShade"),box(x,-4,3,.9,29,.85,"steel"),
      box(x,26,3,1,1,2,"umber"));
    for(const y of [-28,-1,25])apron.push(box(x,y,7,1.2,1,4,"wood"));
    apron.push(box(x,0,10,.8,33,.9,"bronze"));
  }
  for(const y of [-25,-2,19])tail.push(box(0,y,.8,28,1,.8,"wood"));
  // 屋根から手前に引き出した二つの上段と、さらに遠くまで延びる下段。
  drawer(apron,-15,-32,24,14,13,true);
  drawer(apron,15,-31,15,14,13,false);
  drawer(tail,-15,-31,13,7,13,false);
  drawer(tail,15,-32,0,7,13,true);
  add("ブーカンから引き出した上段の豆",294,354,1.8,0,apron);
  add("軌道の先の下段と車止め",411,354,1.8,0,tail);

  // 低い片流れの脇棟は別の幅の一枚棚と麻袋の置場を持つ。
  const lean=[
    box(-23,-4,5,1,25,5,"sandstoneGray"),box(0,-27,8,22,1,8,"wood"),
    box(0,-13,8,20,1,6,"ink"),box(0,-17,5,19,9,1,"tea"),
    box(-23,-3,14,1,26,1,"wood"),box(22,-3,20,1,26,1,"wood")
  ];
  for(const y of [-26,-1,22]){
    lean.push(box(-22,y,7,1.1,1.1,7,"umber"),box(22,y,10,1.1,1.1,10,"umber"),
      rod(-22,y,14,22,y,20,1,"tea"));
  }
  for(let i=0;i<8;i++)lean.push(box(-24+i*7,-3,15+i,3.6,29,.85,i%3===1?"ash":"steel"));
  for(const x of [-15,15])lean.push(box(x,6,2,1,28,1,"charcoal"),box(x,6,3,1,28,.6,"steel"));
  add("低い波板の脇棟",165,456.6,1.8,0,lean);
  const rack=[
    box(-15,-3,2,1,31,1,"bronze"),box(15,-3,2,1,31,1,"bronze"),
    box(-15,-3,3,1,31,.5,"steel"),box(15,-3,3,1,31,.5,"steel")
  ];
  drawer(rack,0,-33,12,7,19,true);
  rack.push(rod(-17,-24,12,17,6,12,1,"tan"),rod(-18,-20,12,-13,-28,12,1.3,"wood"));
  add("縁に熊手を渡した浅棚",284,456.6,1.8,0,rack);

  const bags=[
    box(0,0,1,20,10,1,"wood"),box(-4,0,2,18,10,.8,"tan"),
    oval(-12,-3,8,7,6,7,"tan"),oval(-10,-1,14,3,3,3,"tea"),
    oval(3,-5,10,7,6,9,"iv"),oval(3,-4,18,4,3,2,"tan"),
    oval(-2,5,7,10,5,6,"tan"),oval(12,3,8,8,5,7,"tea"),
    oval(13,3,14,6,4,1.6,"umber"),rod(-8,5,3,-8,6,11,.7,"redTile")
  ];
  add("選別台と口を縛った麻袋",374,468,1.5,-13,bags);

  // 木の柱だけで軒を支える食堂。西の厨房とは低い差し掛け屋根で連なる。
  const hall=[
    box(0,0,1,32,23,1,"stoneShade"),box(0,0,2,32,24,.8,"tan"),
    box(0,-20,8,31,1,6,"deepTeal"),box(0,-19,14,32,1,1,"wood"),
    box(0,21,18,32,1,1.3,"iv"),box(-30,0,18,1,21,1.2,"iv"),
    box(0,26,1,7,3,1,"ash")
  ];
  for(const x of [-30,-19,-7,7,19,30]){
    for(const y of [-20,21]){
      hall.push(box(x,y,10,1.1,1.1,8,"wood"),box(x,y,4,1.5,1.5,2,"deepTeal"));
      if(x!==30)hall.push(rod(x,y,14,x+5,y,18,.7,"tan"));
    }
    if(x!==-7&&x!==7)hall.push(box(x,22,8,1,.7,5,"iv"));
  }
  for(const x of [-19,19]){
    hall.push(box(x,22,6,11.4,.8,.7,"tea"),box(x,22,3,11,.7,.45,"deepTeal"));
    for(let k=-10;k<=10;k+=4)hall.push(box(x+k,22,4.5,.45,.45,1.5,"iv"));
  }
  for(const x of [-23,-7,14]){
    hall.push(box(x,4,5,1,1,3,"umber"),oval(x,5,8,6,6,1.2,"iv"),
      box(x,4,10,1,1,1.5,"moss"),oval(x,4,12,2,2,1.1,"red"));
  }
  for(const y of [-12,2,14])hall.push(box(-30,y,10,1,1,8,"iv"));
  hall.push(box(-30,0,6,1,20,.8,"tea"),box(0,0,20,34,25,1,"umber"));
  for(let k=0;k<=11;k++)hall.push(box(0,0,21+k,34-k*1.6,25-k*2.15,.7,"redTile"));
  for(const x of [-29,-22,-15,-8,-1,6,13,20,27]){
    hall.push(rod(x,25,21,x*.48,0,33,.65,"red"));
  }
  hall.push(box(0,0,33,17,1,1,"redTile"),box(0,25,20,34,1,.7,"iv"),
    rod(-34,25,21,-16,0,33,.8,"tea"),rod(-34,-25,21,-16,0,33,.8,"tea"));
  add("面を開け放った農園食堂",340,-270,1.76,-12,hall);
  const kitchen=[
    box(0,-1,2,22,16,2,"stoneShade"),box(0,-2,10,21,15,7,"iv"),
    box(-15,14,8,5,1,6,"deepTeal"),box(2,14,10,7,1,4,"umber"),
    box(2,15,10,6,1,3,"steel"),box(3,16,6,8,2,.7,"wood"),
    box(-22,0,12,1,10,3,"deepTeal"),box(0,0,17,24,19,1,"wood"),
    box(18,-4,14,2,3,10,"stoneShade"),box(18,-4,25,3,4,1,"slate")
  ];
  for(let k=0;k<9;k++)kitchen.push(box(0,0,18+k,24-k*1.2,19-k*2.1,.75,"redTile"));
  kitchen.push(box(0,0,27,15,1,1,"red"),box(0,19,17,23,1,.8,"tan"));
  add("西端の厨房と配膳窓",319,-368,1.76,-12,kitchen);

  // 透明な屋根越しに、別の方法で乾かす豆と通風路が見える。
  const dryer=[
    box(0,0,2,29,26,2,"sandstoneGray"),box(0,-24,10,29,1,8,"steel"),
    box(-28,0,10,1,24,8,"glass"),box(28,0,10,1,24,8,"glass"),
    box(-16,23,11,10,1,7,"glass"),box(16,23,11,10,1,7,"glass"),
    box(0,23,10,5,1,8,"deepTeal")
  ];
  for(const x of [-15,15]){
    dryer.push(box(x,0,7,10,21,1,"wood"),box(x,0,8,9,20,.7,"redTile"));
    for(const y of [-18,0,18])dryer.push(box(x,y,5,9,1,2,"umber"));
  }
  for(let i=0;i<8;i++)for(const sign of [-1,1])dryer.push(box(sign*(28-i*4),0,18+i,2,25,.6,"glass"));
  for(const y of [-24,-12,0,12,24]){
    for(const d of [-1,1])dryer.push(box(d*28,y,11,.9,.9,8,"steel"),rod(d*28,y,18,0,y,26,.8,"iv"));
  }
  dryer.push(box(0,0,26,1.4,26,1,"steel"),box(0,24,19,29,1,1,"steel"));
  add("太陽熱を使う通風乾燥室",653,-313,1.71,0,dryer);

  // 旧製糖所の石積み。崩れた端を通って庭に残る銅釜を間近に見られる。
  const mill=[
    box(-12,-14,4,20,5,4,"stoneShade"),box(18,-14,6,13,5,6,"sandstoneGray"),
    box(25,1,5,5,19,5,"stoneShade"),box(23,-13,17,7,5,8,"stoneShade"),
    box(25,-4,12,5,7,4,"sandstoneGray"),box(18,-14,20,6,4,2,"moss"),
    box(-29,-4,7,4,10,7,"sandstoneGray"),box(-30,6,3,4,6,3,"stoneShade"),
    box(-23,-14,13,7,4,5,"stoneShade"),rod(-18,-8,10,-2,-9,6,1.4,"moss"),
    box(14,-13,12,5,3,2,"moss"),oval(22,12,11,6,3,2,"lime")
  ];
  for(const [x,y,z] of [[-28,-9,12],[-18,-9,8],[-9,-9,4],[12,-9,9],[21,-9,18],[26,-9,21],[20,0,9],[20,9,5],[-30,4,4]]){
    mill.push(box(x,y,z,3.2,1.3,1.5,"sandstoneGray"));
  }
  add("サトウキビ園の石壁",851,-331,1.49,-15,mill);
  const kettle=[
    taper(0,0,0,5,12,14,.94,"stoneShade"),taper(0,0,4,6,10,16,.94,"redTile"),
    oval(0,0,10,16,15,2.3,"tea"),oval(0,0,11,13.7,12.5,1.8,"umber"),
    oval(0,0,12,10,9,.85,"bronze"),box(-16,0,9,2,4,1.6,"wood"),
    box(16,0,9,2,4,1.6,"wood"),oval(1,18,2,6,4,2,"sandstoneGray")
  ];
  add("石の台座に載る銅釜",900,-284,1.48,12,kettle);

  // 畑の陰樹。枝先の葉の塊を非対称につなぎ、大枝の分かれ目を空ける。
  function foliage(p,x,y,z,rx,ry,rz,light,shadow="moss"){
    const salt=hash(x*3+z,y-z*7);
    p.push(oval(x,y,z,rx*.83,ry*.87,rz*.88,shadow));
    for(let i=0;i<7;i++){
      const a=salt*4.73+i*2.4,t=hash(i+y,z-x),h=.21+.49*t;
      p.push(oval(x+Math.cos(a)*rx*h,y+Math.sin(a)*ry*h,z+(.45-t*.85)*rz,
        rx*(.54-.16*t),ry*(.47+.13*t),rz*(.53+.18*t),i%3===0?light:shadow));
    }
    p.push(oval(x+rx*.13,y-ry*.2,z+rz*.62,rx*.51,ry*.58,rz*.43,light));
  }
  // 長い葉の中肋を二次曲線で引き、左右にしなる小葉を添える。
  function frond(p,x,y,z,dx,dy,dz,arch,w,palm=false){
    const d=Math.hypot(dx,dy)||1,nx=-dy/d,ny=dx/d;
    const count=palm?12:14;
    for(let i=0;i<=count;i++){
      const t=i/count,a=x+dx*t,b=y+dy*t,c=z+dz*t+arch*4*t*(1-t);
      const span=w*Math.max(0,Math.sin(Math.PI*t))**.66*(1+.16*Math.sin(24*t+dx));
      const drop=(palm?.86:.33)*span;
      for(const side of [-1,1]){
        const lean=span*(palm?.65:.23);
        p.push(rod(a,b,c,a+side*nx*span+dx/d*lean,b+side*ny*span+dy/d*lean,c-drop,
          palm?1.05:1.38,side<0?(t<.27?"deepTeal":"moss"):(t<.54?"moss":"lime")));
      }
      if(i>0)p.push(rod(a,b,c+.32,a-dx/count,b-dy/count,z+dz*(t-1/count)+arch*4*(t-1/count)*(1-t+1/count),
        .68,t>.8?"moss":"lime"));
    }
  }
  const tamarind=[
    taper(0,0,0,9,7,4,1.1,"umber"),rod(-1,1,2,-7,4,18,4.5,"umber"),
    rod(2,-1,1,8,-2,17,3.7,"wood"),rod(-2,3,6,-16,8,1,2.2,"wood"),
    rod(-3,0,5,-9,-15,0,1.6,"umber"),rod(2,0,3,15,9,0,2,"wood"),
    rod(-7,4,17,-5,6,31,3.6,"wood"),rod(-6,5,22,-19,8,29,2.5,"umber"),
    rod(-19,8,29,-27,5,30,1.6,"umber"),rod(-6,5,24,-14,-11,38,2,"wood"),
    rod(8,-2,16,11,-4,34,3.2,"umber"),rod(10,-3,22,25,4,30,2.2,"umber"),
    rod(12,-2,25,16,-17,30,1.8,"wood"),rod(10,-4,29,0,-7,40,2.4,"wood"),
    rod(-7,6,20,-17,14,22,1.7,"wood"),rod(-17,14,22,-24,12,23,1.2,"umber"),
    rod(-23,12,23,-23,12,17,.55,"bronze"),taper(-23,12,14,3,2.7,1.1,.9,"bronze"),
    oval(-23,12,14,2.8,2.5,.6,"patina")
  ];
  foliage(tamarind,-23,5,33,11,15,8,"moss","deepTeal");
  foliage(tamarind,-12,-11,39,14,14,9,"lime");
  foliage(tamarind,14,-15,34,14,12,9,"moss","deepTeal");
  foliage(tamarind,22,4,33,12,15,8,"lime");
  foliage(tamarind,6,13,40,13,11,7,"moss");
  foliage(tamarind,-5,7,39,13,13,9,"lime");
  foliage(tamarind,2,-1,45,13,12,7,"lime");
  add("二つに裂けたタマリンドの大木",679,508,2.33,-24,tamarind);

  const cacao=[
    rod(-1,2,1,-4,4,20,2.9,"umber"),rod(-4,4,17,-15,6,30,2.2,"wood"),
    rod(-5,5,16,8,9,26,2,"wood"),rod(-4,3,17,1,-7,32,2.3,"umber"),
    rod(-5,4,10,-14,-6,21,1.5,"umber"),rod(0,-6,28,13,-12,32,1.5,"wood"),
    rod(-6,4,5,-16,4,0,1.3,"wood"),rod(0,1,5,8,-3,0,1.4,"umber")
  ];
  foliage(cacao,-15,5,29,12,10,7,"moss","deepTeal");
  foliage(cacao,11,8,30,13,11,7,"lime");
  foliage(cacao,10,-9,34,13,13,8,"moss");
  foliage(cacao,-4,-6,36,11,11,7,"lime");
  foliage(cacao,-15,-5,23,8,8,5,"moss");
  for(const [x,y,z,t] of [[-6,7,11,"sun"],[-3,7,16,"red"],[-8,6,18,"sun"],[2,10,19,"redTile"],[-8,8,20,"red"],[-4,1,9,"lime"]]){
    cacao.push(oval(x,y,z,1.9,2,3.75,t),rod(x-.5,y,z+2,x+1,y-1,z+5,.65,"umber"));
  }
  add("幹に熟した実をつけるカカオ",785,484,2.06,4,cacao);
  const bent=[
    rod(-3,-1,1,3,-5,10,2.6,"umber"),rod(3,-5,10,2,4,20,2.3,"wood"),
    rod(2,3,16,-16,10,22,1.8,"umber"),rod(3,4,19,15,9,23,1.8,"wood"),
    rod(1,2,17,-8,-8,29,1.9,"wood"),rod(-1,5,11,-10,6,16,1.2,"umber"),
    oval(0,5,11,1.6,1.7,3.7,"red"),oval(-7,9,14,2,1.8,3.7,"sun"),
    oval(-10,11,16,1.9,2,3.6,"lime"),oval(2,6,17,2,1.8,4,"sun")
  ];
  foliage(bent,-14,10,24,11,8,6,"lime");
  foliage(bent,9,6,24,13,12,6,"moss","deepTeal");
  foliage(bent,-7,-6,31,14,12,7,"lime");
  foliage(bent,6,-11,29,12,8,6,"moss");
  add("矮丈の若いカカオ",867,443,1.8,-12,bent);

  const roadsidePalm=[
    taper(0,0,0,6,4.5,2.3,.92,"tan"),rod(0,0,4,2,-1,25,2.2,"tan"),
    rod(2,-1,25,9,-2,44,1.9,"wood"),oval(8,-1,44,4,4.2,3.2,"moss"),
    oval(5,1,41,2.8,2.6,3.1,"tea"),oval(9,1,41,2.5,2.4,3,"lime")
  ];
  for(const [dx,dy,dz,h,w] of [[-29,0,-6,11,5],[-15,-24,-8,11,5],[9,-28,-5,8,5],
    [21,-9,-8,13,4],[18,19,-14,8,5],[-6,26,-11,9,5],[-23,15,-16,7,4],[-9,-6,12,5,3],
    [6,18,5,8,4]])frond(roadsidePalm,9,-2,45,dx,dy,dz,h,w,true);
  add("外道に傾くココヤシ",-132,91,1.74,9,roadsidePalm);
  const palmPair=[
    rod(-9,-4,0,-9,-4,22,2.4,"tan"),rod(-9,-4,21,-16,-8,40,1.8,"wood"),
    rod(8,8,0,14,10,30,2.1,"tea"),oval(-16,-8,38,3,3,4,"moss"),
    oval(14,10,28,3,3,4,"moss")
  ];
  for(const [dx,dy,dz,h] of [[-17,0,-11,8],[-7,-21,-2,9],[21,-10,-7,12],[8,21,-6,8],[-10,18,-12,8],[-3,11,10,7]]){
    frond(palmPair,-16,-8,40,dx,dy,dz,h,4,true);
  }
  for(const [dx,dy,dz,h] of [[-17,11,-7,6],[3,20,-11,9],[17,2,-3,8],[8,-22,-5,9],[-8,-5,11,5]]){
    frond(palmPair,14,10,30,dx,dy,dz,h,4,true);
  }
  add("入口脇の双子ヤシ",-146,195,2,29,palmPair);

  const banana=[
    rod(0,0,0,-5,5,23,3.3,"moss"),rod(1,2,2,6,-8,13,2.5,"lime"),
    rod(-5,5,19,-15,8,13,1.5,"moss"),oval(-15,8,12,2.9,2.7,4.4,"lime"),
    oval(-15,8,7,1.8,1.8,2.5,"berry")
  ];
  for(const [dx,dy,dz,h,w]of [[-26,2,4,8,5],[-20,-23,-4,12,6],[-1,-28,1,8,6],[20,-18,9,8,5],
    [25,10,-7,13,6],[12,20,-4,8,5],[-4,25,-9,9,5],[-5,-6,18,1,4]]){
    frond(banana,-5,5,23,dx,dy,dz,h,w);
  }
  frond(banana,6,-8,13,22,4,4,7,5);
  frond(banana,6,-8,13,10,-21,9,5,5);
  frond(banana,6,-8,13,-7,-16,-4,8,6);
  add("赤紫の苞が下がるバナナ",163,608,2.15,13,banana);

  const plantains=[
    rod(-7,4,0,-10,8,19,2.8,"lime"),rod(5,1,0,13,-2,26,3,"moss"),
    oval(9,1,21,4,3,6,"lime")
  ];
  for(const [dx,dy,dz,h,w]of [[-17,-9,6,10,5],[-9,15,-7,8,5],[1,22,1,5,6],[16,6,-4,10,5],[-7,-2,18,2,3]]){
    frond(plantains,-10,8,19,dx,dy,dz,h,w);
  }
  for(const [dx,dy,dz,h,w]of [[-11,-25,5,9,5],[9,-25,0,10,5],[16,11,-6,7,5],[2,23,-4,13,5],[-3,1,19,3,3]]){
    frond(plantains,13,-2,26,dx,dy,dz,h,w);
  }
  add("二株のプランテン",1141,281,1.94,-22,plantains);

  const mahogany=[
    taper(0,0,0,12,5,2.7,1,"umber"),rod(1,0,3,-1,2,36,2.8,"wood"),
    rod(-1,2,27,8,9,42,2.2,"umber"),rod(0,0,23,-14,1,33,1.7,"wood"),
    rod(-14,1,33,-21,2,40,1.5,"umber"),rod(1,2,33,-2,-13,45,1.7,"umber"),
    rod(0,0,27,19,-4,40,2,"wood"),rod(-1,2,12,-8,4,1,1.5,"umber"),
    rod(-1,3,8,8,10,0,1.5,"wood")
  ];
  foliage(mahogany,-20,1,40,13,14,10,"moss","deepTeal");
  foliage(mahogany,0,-11,46,17,15,12,"moss");
  foliage(mahogany,17,-4,43,15,13,11,"lime");
  foliage(mahogany,5,11,44,16,11,8,"moss");
  foliage(mahogany,-9,0,52,11,12,8,"lime");
  add("製糖所跡を覆うマホガニー",798,-495,2.09,24,mahogany);

  const mango=[
    taper(-1,0,0,8,4.5,2.2,1.2,"wood"),rod(-1,0,4,2,2,16,3.1,"umber"),
    rod(2,2,14,19,8,27,2.2,"umber"),rod(2,2,12,-12,3,28,2.1,"wood"),
    rod(-3,2,19,-19,-6,21,1.6,"wood"),rod(3,0,15,7,-13,29,2.4,"umber")
  ];
  foliage(mango,-16,-7,26,14,14,12,"moss","deepTeal");
  foliage(mango,-6,8,30,16,15,12,"lime");
  foliage(mango,17,9,28,13,13,10,"moss");
  foliage(mango,11,-12,31,16,14,13,"moss","deepTeal");
  foliage(mango,2,-1,38,16,13,9,"lime");
  for(const [x,y,z] of [[-20,8,21],[-10,19,20],[-14,15,24],[6,21,23],[17,15,21]]){
    mango.push(oval(x,y,z,1.8,1.6,2.2,"sun"));
  }
  add("外道のマンゴー",21,410,2.13,-4,mango);

  const canopy=[
    rod(0,0,0,-9,-3,24,3.2,"wood"),rod(-9,-3,21,-7,12,35,2.5,"umber"),
    rod(-8,-2,17,-22,0,29,1.9,"umber"),rod(0,-1,4,10,-7,20,3.6,"umber"),
    rod(9,-6,17,13,5,34,2.8,"wood"),rod(8,-6,18,26,-9,24,1.8,"wood")
  ];
  foliage(canopy,-18,-5,32,14,13,11,"moss","deepTeal");
  foliage(canopy,19,-8,29,13,15,9,"moss");
  foliage(canopy,10,8,35,15,13,10,"lime");
  foliage(canopy,-9,12,37,14,14,8,"moss");
  foliage(canopy,-3,-4,44,15,16,9,"moss","deepTeal");
  add("丘の枝ぶりの広い日陰樹",1229,198,2.28,-38,canopy);

  const citrus=[
    rod(0,0,0,0,0,15,2.2,"wood"),rod(0,0,8,-13,1,18,1.4,"umber"),rod(0,0,12,12,2,17,1.5,"wood")
  ];
  foliage(citrus,11,3,21,10,11,9,"moss","deepTeal");
  foliage(citrus,-10,0,20,11,14,8,"moss");
  foliage(citrus,-1,-3,27,13,12,11,"lime");
  for(const [x,y,z] of [[-18,4,22],[-13,12,20],[-2,11,29],[4,10,25],[12,11,20],[12,9,26]]){
    citrus.push(oval(x,y,z,1.6,1.5,1.6,"sun"));
  }
  add("食堂のそばの柑橘",189,-254,1.7,27,citrus);

  // 林床には葉の形の異なる香辛料の木とバナナ、日当たりのよい縁には花を置く。
  const nutmeg=[
    rod(0,0,0,0,3,14,3.5,"wood"),rod(0,3,12,-6,-1,30,2.7,"umber"),
    rod(-6,-1,28,-1,-4,41,2.2,"wood"),rod(-4,1,24,16,8,30,1.8,"wood"),
    rod(-3,0,18,-15,-8,23,2,"umber"),rod(1,3,14,-9,12,22,1.7,"wood")
  ];
  foliage(nutmeg,-14,-6,24,15,11,11,"moss","deepTeal");
  foliage(nutmeg,-8,10,26,10,12,11,"moss");
  foliage(nutmeg,15,6,32,12,17,12,"moss");
  foliage(nutmeg,-7,-4,36,17,16,13,"lime");
  foliage(nutmeg,3,-3,43,11,11,10,"lime");
  add("斜面のナツメグ",438,775,2.22,6,nutmeg);

  const hillCacao=[
    rod(0,0,0,-6,1,21,2.5,"wood"),rod(-3,1,13,-21,4,22,1.7,"umber"),
    rod(-5,1,14,13,-4,23,1.7,"umber"),rod(4,-2,18,4,7,24,1.8,"wood"),
    oval(-6,5,13,2,2,4,"sun"),oval(-3,5,9,2,2,4,"lime"),oval(-8,4,15,2,2,3,"red")
  ];
  foliage(hillCacao,-17,4,24,15,10,8,"moss","deepTeal");
  foliage(hillCacao,13,-5,26,14,15,10,"lime");
  foliage(hillCacao,0,11,28,12,11,7,"moss");
  foliage(hillCacao,-3,-5,32,13,12,9,"moss");
  add("斜面に張り出すカカオの枝",593,868,2.51,18,hillCacao);

  const clove=[
    rod(0,1,0,-1,-1,28,2.8,"wood"),rod(-1,-1,15,-13,5,22,1.7,"umber"),
    rod(0,-1,17,7,-4,35,2.1,"wood"),rod(-1,0,11,10,7,19,1.8,"umber")
  ];
  foliage(clove,-10,6,24,10,9,11,"moss");
  foliage(clove,8,5,20,12,12,8,"moss","deepTeal");
  foliage(clove,5,-4,32,14,11,11,"lime");
  foliage(clove,-3,-6,38,9,10,8,"moss");
  add("枝先が立つチョウジ",621,691,1.89,-18,clove);

  const youngPalm=[rod(5,-2,0,0,0,23,2.5,"tan"),oval(0,0,24,5,6,4,"moss")];
  for(const [dx,dy,dz,h]of [[-28,-5,-7,8],[-14,-22,1,9],[8,-26,-10,8],[28,-7,-7,9],[15,23,4,8],[-14,18,-11,7],[-6,4,14,5]]){
    frond(youngPalm,0,0,24,dx,dy,dz,h,5,true);
  }
  add("斜面の低いヤシ",413,640,2.18,-10,youngPalm);
  const palmSouth=[
    taper(0,0,0,5,4,2,1.1,"wood"),rod(0,0,2,0,-1,35,2.3,"tan"),
    rod(0,-1,33,-4,5,46,2,"wood"),oval(-4,5,42,3,3,4,"moss")
  ];
  for(const [dx,dy,dz,h,w]of [[-26,1,0,10,4],[-15,-23,-7,10,5],[10,-27,3,10,4],[26,-8,-8,11,5],
    [26,12,-13,6,5],[6,22,-5,8,5],[-12,21,-12,6,5],[-3,-11,9,4,4]]){
    frond(palmSouth,-4,5,46,dx,dy,dz,h,w,true);
  }
  add("園路の先の高いヤシ",1032,532,2.39,14,palmSouth);

  const jungleEdge=[rod(0,0,0,12,7,17,3,"umber"),rod(0,0,0,-17,1,21,2,"wood")];
  foliage(jungleEdge,-19,1,25,14,19,11,"moss","deepTeal");
  foliage(jungleEdge,-4,-8,32,16,13,12,"moss");
  foliage(jungleEdge,15,4,18,17,13,10,"lime");
  foliage(jungleEdge,-3,16,24,17,14,9,"moss","deepTeal");
  add("陰樹の下の若木",1178,462,2.64,-8,jungleEdge);
  const branchEnd=[rod(0,3,0,3,-4,28,3.4,"umber"),rod(2,-2,18,-14,11,24,2.4,"wood")];
  foliage(branchEnd,-16,11,27,12,12,9,"moss");
  foliage(branchEnd,4,-5,30,16,14,12,"moss","deepTeal");
  foliage(branchEnd,14,11,25,14,11,8,"lime");
  add("谷沿いの雑木",1353,264,2.02,25,branchEnd);

  const orchardPalm=[
    taper(0,0,0,7,4,2,.84,"wood"),rod(0,0,4,-7,-2,22,2.2,"tan"),
    rod(-7,-2,21,-8,3,36,1.7,"wood"),oval(-6,3,34,3.4,4,4,"lime")
  ];
  for(const [dx,dy,dz,h] of [[-21,-11,-4,9],[-1,-28,-9,11],[25,-4,-8,9],
    [22,13,0,11],[2,24,-8,6],[-18,18,1,9],[-6,-8,13,3]]){
    frond(orchardPalm,-8,3,36,dx,dy,dz,h,4,true);
  }
  add("園路に張り出すヤシ",1014,-310,2.05,-12,orchardPalm);
  const limeTree=[
    rod(0,0,0,2,5,15,2.9,"umber"),rod(2,4,12,17,-3,20,2.1,"wood"),rod(1,2,9,-9,-5,17,1.4,"wood")
  ];
  foliage(limeTree,-7,-4,23,14,15,10,"moss");
  foliage(limeTree,11,-6,23,15,10,9,"moss","deepTeal");
  foliage(limeTree,1,7,25,16,12,9,"lime");
  foliage(limeTree,12,4,29,11,7,8,"moss");
  add("庭の奥のライム",934,-458,2.3,26,limeTree);
  const rearGrove=[
    rod(-6,11,0,-11,14,19,2.8,"umber"),rod(12,-4,0,11,-6,31,3.2,"wood"),
    rod(11,-6,25,22,-9,32,1.8,"umber"),rod(11,-7,20,2,-16,27,1.9,"wood")
  ];
  foliage(rearGrove,-15,8,24,14,13,11,"lime");
  foliage(rearGrove,13,-9,34,17,17,10,"moss","deepTeal");
  foliage(rearGrove,5,3,28,12,14,13,"moss");
  add("通風室の背後の混植林",593,-503,1.91,12,rearGrove);
  const canes=[
    oval(-12,0,5,14,6,6,"deepTeal"),oval(12,-6,5,16,11,6,"moss"),
    rod(22,4,2,18,9,23,1.1,"moss")
  ];
  frond(canes,-14,-1,4,-8,14,18,4,3);
  frond(canes,-14,-1,4,11,2,23,5,4);
  frond(canes,-14,-1,4,-15,-7,11,6,4);
  frond(canes,11,1,5,7,-18,13,5,5);
  frond(canes,11,1,5,-3,12,18,4,4);
  frond(canes,11,1,5,17,5,12,6,3);
  add("製糖所の庭の広葉",950,-353,1.39,45,canes);

  const bougainvillea=[
    rod(-10,4,0,-7,3,10,1.4,"wood"),rod(-6,4,6,-21,2,17,1.2,"wood"),
    rod(5,-4,0,12,-4,12,1.4,"wood")
  ];
  foliage(bougainvillea,-20,2,14,11,8,7,"pink");
  foliage(bougainvillea,-4,1,12,12,9,10,"berry");
  foliage(bougainvillea,7,-4,8,11,8,9,"moss");
  foliage(bougainvillea,19,-3,13,13,9,7,"pink");
  bougainvillea.push(oval(-8,5,16,4,6,3,"pink"),oval(17,4,12,6,3,5,"berry"),
    oval(-25,5,9,4,4,5,"berry"),oval(2,-7,8,4,5,4,"pink"));
  add("荷受け棟のブーゲンビリア",1,204,1.66,20,bougainvillea);

  const hibiscus=[
    oval(-10,2,8,17,10,9,"deepTeal"),oval(13,-2,10,15,9,10,"moss"),
    oval(-10,-4,13,11,7,7,"moss"),oval(4,3,9,13,7,7,"moss"),
    oval(-13,5,13,3.1,3,3.1,"red"),oval(2,5,14,3,3,3,"apr"),
    oval(-7,0,19,3,3,3,"red"),oval(20,-5,18,3.2,3,3.2,"red"),
    oval(22,4,12,3.5,3,3,"sun"),oval(9,4,16,3.2,3,3.4,"red")
  ];
  add("食堂脇の赤い花垣",493,-274,1.47,67,hibiscus);
  const flame=[
    oval(-6,-1,6,14,10,7,"deepTeal"),oval(14,1,5,13,9,6,"moss"),
    rod(-6,0,4,-14,5,19,1.2,"moss"),rod(-10,-1,6,-1,1,17,1.1,"lime"),
    rod(8,3,3,12,9,21,1.1,"moss"),rod(11,2,3,21,1,14,1,"moss")
  ];
  for(const [x,y,z]of [[-14,5,18],[0,1,16],[12,9,20],[21,1,13]]){
    flame.push(oval(x,y,z,2.5,2.4,3.7,"red"),oval(x+1,y,z+3,1.5,1.9,2,"sun"));
  }
  frond(flame,-5,3,3,-17,-4,11,4,4);
  frond(flame,3,0,4,14,-11,12,3,4);
  add("ヘリコニアの緋色の苞",617,319,1.6,15,flame);
  const hedge=[
    oval(-17,-1,6,13,12,6,"moss"),oval(11,0,9,16,8,10,"moss"),
    oval(-4,-4,7,12,10,6,"lime"),oval(-10,0,12,6,5,4,"pink"),
    oval(9,5,13,5,5,4,"berry"),oval(18,-1,16,7,5,5,"red")
  ];
  add("小径の内側の花木",930,340,1.47,-61,hedge);
  const gardenShade=[];
  foliage(gardenShade,7,-3,11,20,15,12,"moss","deepTeal");
  foliage(gardenShade,-16,6,7,14,13,8,"lime");
  add("エルミタージュ通りの木陰",-158,-24,2.07,-2,gardenShade);
  const spiceHedge=[];
  foliage(spiceHedge,-18,1,12,12,11,14,"moss","deepTeal");
  foliage(spiceHedge,0,-4,14,16,15,16,"moss");
  foliage(spiceHedge,20,1,10,12,10,11,"lime");
  add("中庭奥の香木",57,-254,1.64,-13,spiceHedge);
  const wildGinger=[oval(6,0,5,16,13,6,"deepTeal"),oval(-18,-2,5,11,8,6,"moss")];
  frond(wildGinger,5,0,5,-12,-14,12,3,5);
  frond(wildGinger,5,0,5,19,-7,4,5,6);
  frond(wildGinger,5,0,5,2,17,15,3,5);
  frond(wildGinger,-12,1,3,-10,9,9,5,4);
  wildGinger.push(oval(-10,4,13,3,3,5,"red"),oval(0,2,18,2,2,4,"pink"));
  add("庭のジンジャー",492,-414,1.56,-8,wildGinger);
  const thicket=[];
  foliage(thicket,0,-8,12,22,15,15,"moss","deepTeal");
  foliage(thicket,17,8,9,14,14,11,"moss");
  foliage(thicket,-16,10,7,16,10,8,"lime");
  add("奥の林縁",1156,-93,2.34,41,thicket);
  const ferns=[];
  frond(ferns,0,0,0,18,-15,6,9,5,true);
  frond(ferns,0,0,0,0,21,6,7,5,true);
  frond(ferns,0,0,0,-21,7,7,9,5,true);
  frond(ferns,0,0,1,-18,-16,2,10,5,true);
  frond(ferns,0,0,0,14,1,16,3,5,true);
  add("石垣の足元のシダ",317,621,1.89,-20,ferns);

  // 背の低い果樹から上の林へ、葉の幅と樹高が変わる。
  const corianderBank=[oval(1,0,4,25,12,5,"moss"),oval(-14,-5,4,17,9,5,"deepTeal")];
  frond(corianderBank,-17,1,2,-11,-9,11,6,4);
  frond(corianderBank,-15,1,3,2,14,14,4,5);
  frond(corianderBank,11,-1,4,18,9,9,5,5);
  frond(corianderBank,11,-1,4,10,-16,12,6,5);
  add("厨房裏の菜園",213,-364,1.94,24,corianderBank);

  const border=[
    oval(-20,3,4,9,8,4.5,"deepTeal"),oval(-9,-1,6,12,8,7,"moss"),
    oval(14,2,7,15,9,7,"moss"),oval(25,-1,5,6,9,5,"lime")
  ];
  for(const [x,y,z]of [[-18,2,11],[-8,-3,16],[2,4,11],[11,1,16],[21,1,11]]){
    border.push(rod(x,0,4,x-3,y,z,1,"moss"),oval(x-3,y,z,2.7,3,3.6,"red"),
      oval(x-3,y,z+2,1.6,1.5,1.2,"sun"));
  }
  add("食堂入口の花壇",493,-352,1.44,-5,border);
  const orchardStrip=[];
  foliage(orchardStrip,-16,1,11,17,14,14,"moss","deepTeal");
  foliage(orchardStrip,7,-4,18,17,15,17,"moss","deepTeal");
  foliage(orchardStrip,23,6,11,10,10,11,"lime");
  add("ナツメグ畑の裾",488,-523,2.09,5,orchardStrip);
  const courtyardPalms=[rod(1,0,0,3,3,23,2,"wood"),oval(3,3,23,4,4,3,"moss")];
  for(const [x,y,dz,h] of [[-23,-8,-4,7],[-8,-20,-5,9],[19,-17,-2,5],[22,3,-7,7],
    [13,24,-4,8],[-16,15,-6,9],[-1,6,12,3]])frond(courtyardPalms,3,3,23,x,y,dz,h,4,true);
  add("小径のつけ根のヤシ",249,-286,1.47,0,courtyardPalms);

  const steepClove=[
    rod(0,0,0,-2,4,25,2.4,"umber"),rod(-1,3,13,-13,8,21,1.8,"wood"),
    rod(-1,2,10,7,-9,22,1.9,"wood"),rod(1,2,16,17,9,20,1.4,"umber")
  ];
  foliage(steepClove,7,-9,23,14,13,10,"moss","deepTeal");
  foliage(steepClove,-12,6,21,13,9,9,"moss");
  foliage(steepClove,15,9,22,10,11,8,"moss","deepTeal");
  foliage(steepClove,-1,2,32,14,13,12,"lime");
  add("斜面中腹のチョウジ",710,-409,1.89,-16,steepClove);

  const lowClump=[];
  foliage(lowClump,-10,-4,10,20,10,11,"moss");
  foliage(lowClump,8,8,11,17,14,12,"moss","deepTeal");
  lowClump.push(oval(-8,8,9,5,3,3,"red"),oval(-16,-1,17,3,4,3,"apr"),oval(5,4,19,4,5,3,"red"));
  add("古い釜場の花低木",875,-429,1.83,31,lowClump);

  const darkGrove=[
    taper(-3,2,0,16,4,2,1,"umber"),rod(-3,2,11,-20,-1,17,2,"wood"),
    rod(-2,1,12,8,0,26,2.4,"wood"),rod(6,1,21,18,6,24,2,"umber")
  ];
  foliage(darkGrove,15,0,28,16,20,13,"moss","deepTeal");
  foliage(darkGrove,-13,7,24,18,14,12,"moss","deepTeal");
  foliage(darkGrove,-1,-10,30,15,13,9,"lime");
  add("丘の下枝と若葉",707,834,2.52,-6,darkGrove);

  const gingerBed=[
    oval(6,1,5,15,8,6,"moss"),oval(-10,-5,6,14,8,6,"deepTeal"),
    rod(-5,2,2,-4,3,15,1.1,"lime"),rod(7,1,4,11,3,12,1.2,"moss")
  ];
  frond(gingerBed,-14,-3,3,-11,7,7,6,4);
  frond(gingerBed,-6,-4,4,5,-17,13,5,3);
  frond(gingerBed,12,1,3,12,8,11,4,4);
  gingerBed.push(oval(-4,3,15,3,3,3.6,"pink"),oval(11,3,12,3,3,3,"berry"));
  add("大木の根元の花",612,571,1.73,3,gingerBed);
  const maiden=[
    rod(0,0,0,-5,-1,12,2,"wood"),rod(-5,-1,12,-2,0,26,1.7,"wood"),
    rod(-3,-1,18,-17,7,22,1.5,"umber"),rod(-3,-1,16,15,2,20,1.6,"wood"),
    oval(-6,3,13,1.8,1.8,3.5,"redTile"),oval(-4,4,17,1.7,1.7,3.7,"sun")
  ];
  foliage(maiden,11,3,21,13,9,7,"moss");
  foliage(maiden,-14,5,24,12,11,6,"moss","deepTeal");
  foliage(maiden,3,-5,27,15,11,9,"lime");
  add("藪からのぞくカカオの若木",1015,355,1.9,-17,maiden);
  const grassEdge=[
    oval(-7,-2,4,17,9,4,"deepTeal"),oval(13,5,6,13,11,6,"moss"),
    rod(-19,0,2,-25,-7,9,1,"moss"),rod(17,2,2,24,-3,11,1.5,"lime")
  ];
  frond(grassEdge,-5,-3,2,-7,16,6,3,3);
  frond(grassEdge,5,3,2,13,-14,9,5,5);
  frond(grassEdge,10,6,2,17,10,6,5,4);
  add("小道の外の下草",847,603,2.26,11,grassEdge);
  const orchardBulb=[];
  foliage(orchardBulb,-12,5,8,16,12,9,"moss","deepTeal");
  foliage(orchardBulb,8,-1,12,20,13,13,"lime");
  add("混植林の林床",1250,47,2.05,24,orchardBulb);

  registerRegionalField(withJapanFortEntrance({
    country:"latam",id:16,place:"グレナダ",
    name:"ベルモント農園のカカオ干し場",
    site:"セント・パトリック教区、ベルモント農園",
    landmark:"ベルモント農園のカカオ発酵所",
    description:"赤い屋根の発酵所を出ると、大きな木の引き出しにカカオ豆が広がっています。雨が降れば、棚ごとレールを滑らせて屋根の下へ。大きなタマリンドの木を回る小道は、果樹の茂る丘へ続きます。",
    sources:[
      ["OpenStreetMap｜作業棟・西の食堂・園路の平面","https://www.openstreetmap.org/#map=19/12.17476/-61.62675"],
      ["Esri World Imagery｜北を上にした屋根と植生の分布","https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/17/61069/43098"],
      ["Mapcarta｜ベルモント農園の中心位置","https://mapcarta.com/N1373711226"],
      ["グレナダ観光局｜セント・パトリックの丘陵と農園の作物","https://www.puregrenada.com/belmont-estate/?v=0b3b97fa6688"],
      ["Belmont Estate｜農園の樹林と畑","https://belmontestategrenada.com/farm/"],
      ["Belmont Estate｜発酵箱から二つの乾燥方法へ","https://belmontestategrenada.com/be-chocolate-factory/"],
      ["Belmont Estate｜カカオ受け入れ・発酵所","https://www.belmontestate.net/ferm.htm"],
      ["Belmont Estate｜庭を望む食堂","https://belmontestategrenada.com/restaurants/"],
      ["Belmont Estate｜サトウキビ園の旧製糖所と銅釜","https://www.belmontestate.net/garden.htm"],
      ["Ins & Outs of Grenada 2020｜乾燥棚の列と曲がる園路","https://millerpublishing.net/publications/2020/IOG2020/files/assets/common/downloads/Ins%20%26%20Outs%20of%20Grenada.pdf?uni=1a3cadbcf364216fa269854d54cfaa22#page=55"],
      ["Horizon｜作業場を見下ろした乾燥台と石壁","https://www.selectyachts.com/wp-content/uploads/2016/07/Sailing-the-Grenadines-Horizon-presentation-16-July-16-reduced.pdf#page=5"],
      ["Caribbean Compass｜木の長い作業台と明るい金属屋根","https://ufdcimages.uflib.ufl.edu/UF/00/09/56/27/00026/UF00095627_00026.pdf#page=8"],
      ["Agaaga｜二段の引き出し棚と通風乾燥室","https://agaaga.khoolbrew.ca/index.php/2023/01/03/belmont-estate-tree-to-bar-chocolate-experience/"],
      ["Chocablog｜浅い木棚を引き出す平行レール","https://www.chocablog.com/features/belmont-estate-grenada-chocolate-company/"],
      ["Blue Joline｜幹に直接つくカカオの実","https://blue-joline.com/en/schokolade-made-in-grenada/"],
      ["The Rare Welsh Bit｜車輪つきの棚と豆を返す道具","https://www.therarewelshbit.com/guide-grenada-chocolate-festival/"],
      ["Active Caribbean｜本棟・地面すれすれの棚・乾燥室","https://activecaribbeantravel.com/explore-grenada-blog/"],
      ["The Ultimate Chocolate Blog｜園舎から果樹林へ上る小道","https://ultimatechocolateblog.blogspot.com/2017/06/belmont-estate-grenada-historic-17th.html"],
      ["Land.gd｜ブーカンの開放面と長い台","https://land.gd/reading-estate-ruins-grenada-field-guide"],
      ["Adrian & Rosie Bower｜農園のブーゲンビリアと道沿いのヤシ","https://adrianrosiebower.co.uk/Grenada.html"],
      ["Beez Neez｜幹の裂けたタマリンドの老木","https://blog.mailasail.com/beezneez/posts/2009/7/7/310-belmont-estate"],
      ["Belmont Estate の食堂訪問記｜開放された四面と乾燥場への眺め","https://www.tripadvisor.co.uk/Restaurant_Review-g2387115-d1061373-Reviews-or195-Belmont_Estate_Grenada-Belmont_Saint_Patrick_Parish_Grenada.html"]
    ],
    terrain,fort,fortScale,
    build(art,{renderer,model,sceneryFrame}){
      const ground=terrain.build(renderer,art.camera);
      const scene=createFieldScenery(ground,sceneryFrame,colors.hill,art.camera.pitch);
      for(const {name,u,v,size,angle,parts} of pieces){
        model(name,parts);
        scene.place(name,u,v,size,angle);
      }
      const house=renderer.sculpt(fort.join(";"),1,1,{radius:54,height:52});
      const sprite=document.createElement("canvas");
      renderer.drawStack(sprite,house,heading);
      return {...scene,terrain:ground,name:this.name,description:this.description,
        drawEnemyFort(ctx,x,y,scale){
          const size=scale*fortScale,frame=ctx.fortCut?document.createElement("canvas"):sprite;
          if(ctx.fortCut){
            renderer.drawStack(frame,house,heading,{removeBottom:Math.floor(house.count*ctx.fortCut.progress)});
            ctx.fortCut.stamped=true;
          }
          ctx.drawImage(frame,Math.round(x-house.frameHalf*size),Math.round(y-house.floor*size),
            Math.round(frame.width*size),Math.round(frame.height*size));
        }};
    }
  },24*fortScale));
})();
