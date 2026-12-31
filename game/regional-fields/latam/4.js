"use strict";

(() => {
  const {box,oval,rod,taper}=fieldShapes;
  const heading=battleArt.camera.heading, fortScale=1.84;
  const shore=v=>1156+.26*v+Math.min(0,v+135)*.085;
  const westEdge=354;
  const eastEdge=u=>-324+Math.max(0,u-716)*.18;
  const sea=new Set(["silt","tide","channel","current"]);
  const colors={
    fresh:"#8fb95c",lawn:"#96bc63",blade:"#9ebe68",straw:"#acc16c",shade:"#74a05c",
    green:"#699766",orchard:"#598968",garden:"#81aa67",earth:"#ae9c74",
    inset:"#b69679",stone:"#d7bb96",limewash:"#e5d0aa",paving:"#c29e85",brick:"#b47f68",
    pavement:"#b4aba0",kerb:"#dad1bd",drain:"#827e7b",road:"#8c8a87",mark:"#eee1be",
    wall:"#a59681",wharf:"#d5bc92",coping:"#e3d3af",soil:"#a99777",masonry:"#bda086",
    silt:"#8d9680",tide:"#679791",channel:"#498988",current:"#538f8b"
  };
  const {noise}=createFieldTerrainGrid();
  function surface(u,v){
    const bank=shore(v)-u;
    // ウォーターカントの石段と、測量の基準を伝える方位盤。
    const across=v+.26*(u-1156);
    if(Math.abs(across)<39 && bank<30 && bank> -74){
      if(bank> -36){
        const dx=bank+6,dy=across*.97;
        const rose=Math.hypot(dx,dy);
        return {z:0,material:rose<21&&rose>16?"drain":
          rose<15&&Math.abs(Math.sin(4*Math.atan2(dx,dy)))*rose<4?"wall":
          Math.abs(across)>33?"coping":"limewash"};
      }
      const step=Math.floor((-bank-36)/10);
      return {z:-3.5*Math.min(step,3),material:Math.abs(across)>33?"wall":step%2?"pavement":"masonry"};
    }
    if(bank<0){
      const curl=4*noise(u/105,v/87)+5*Math.sin(v*.038);
      return {z:-14,material:bank> -9-curl?"silt":bank> -36-curl?"tide":
        noise((u-.31*v)/27,v/86)>.54?"current":"channel"};
    }
    if(bank<7)return {z:0,material:"coping"};
    if(bank<15)return {z:0,material:"wall"};
    const stain=noise(u/125,v/96),spots=noise((u+.12*v)/26,v/33);
    const tiles=((u+(Math.floor(v/14)&1)*12)%25+25)%25<3.6;
    const squareTile=tiles?"paving":"stone";
    const street=(d,a)=>{
      const off=Math.abs(d);
      if(off>42)return null;
      if(off>28)return off>39?"kerb":tiles?"pavement":"kerb";
      if(off>23)return "drain";
      if(off>19)return "road";
      if(off<2.4 && (a+1750)%47<21)return "mark";
      return "road";
    };
    const walk=(d,s)=>Math.abs(d)<19&&Math.abs(s)<24&&(s+1920)%12<6;
    let material=stain>.62?"green":spots>.33?"garden":"orchard";
    let z=0;
    const alongWest=v-westEdge;
    const alongEast=v-eastEdge(u);
    const waterkant=bank-112;
    const grass=(stain*.71+spots*.29);
    // 東の国旗台と西の二つの像を含む芝生。刈り跡は敷地の長辺に沿う。
    const du=Math.abs(u-521)-313, dv=Math.abs(v-19)-236;
    const border=Math.hypot(Math.max(du,0),Math.max(dv,0))+Math.min(0,Math.max(du,dv))-51;
    if(border<0){
      const band=.024*Math.sin((v+19)*.114);
      const value=grass+band;
      material=value>.71?"straw":value>.57?"blade":value>.42?"lawn":"fresh";
      if(border> -6&&spots>.33)material="straw";
      if(v>222 && (Math.hypot(u-336,v-254)<33 || Math.hypot(u-631,v-251)<32))material=squareTile;
      if(v< -222 && u>284 && u<806)
        material=v< -250||v> -227?"inset":(u-284)%35<4?"paving":"limewash";
    }else if(border<19){
      material=border<4?"inset":border<14?squareTile:"kerb";
    }else if(u<138&&v<310&&v> -278){
      // パルメンテインと宮殿前の庭。西の付属棟へ曲がる道を中庭に接続する。
      const ring=Math.hypot((u+192)*.95,v*.73);
      material=stain>.51?"green":"garden";
      if(u< -52 && Math.abs(ring-119)<13 || Math.abs(v-64*Math.sin((u+76)*.018))<13 && u< -58)
        material=spots>.46?"stone":"inset";
      if(u> -24&&u<105&&Math.abs(v)<102 || Math.abs(u-76)<20 && v>38)
        material=squareTile;
      if(u< -45 && v>126 && Math.abs(v-185)<50) material=grass>.49?"green":"orchard";
    }
    // 門前と南の会議場前の広い舗装。街路の両端に縁石を設け、広場へ歩いて渡れる。
    if((Math.abs(u-122)<35 || Math.abs(u-921)<36) && v> -309&&v<334){
      material=squareTile;
      if(Math.abs(v)<54)material=tiles?"stone":"limewash";
      if(Math.abs(Math.abs(v)-57)<4)material="brick";
      if((Math.abs(u-99)<3.5||Math.abs(u-945)<4)&&Math.abs(v)>55)material="inset";
    }
    if(u>900&&bank>151&&v< -204)material=spots>.46?"garden":"shade";
    // 庁舎の裏の路地。街区ごとに舗装の向きと色を変える。
    if(v>391){
      material=grass>.53?"garden":"green";
      if(v<525&&u>68&&u<855 || v>687&&v<820 && u>190&&u<919)material=spots>.48?"masonry":"paving";
      if(v>512&&v<677&&Math.abs(u-452)<84)material=stain>.45?"soil":"earth";
      if(v>517&&v<625&&Math.abs(u-244-.32*(v-515))<14 || v>394&&v<625&&Math.abs(u-714)<11)
        material="pavement";
      const backStreet=street(v-655,u);
      if(backStreet)material=backStreet;
      if(u>205&&u<932&&v>835) z=3.5*Math.floor(Math.max(0,Math.min(2,(v-835)/36)));
    }
    if(alongEast< -47 && u>28){
      material=grass>.63?"green":spots>.42?"garden":"shade";
      const bend=v+564-.19*(u-493);
      if(Math.abs(bend)<17&&u>315)material=Math.abs(bend)>13?"inset":squareTile;
      if(u<560 && v< -641)z=3.5*Math.floor(Math.max(0,Math.min(3,(-v-641)/63)));
    }
    if(bank<150){
      material=bank<53?(tiles?"paving":"wharf"):spots>.46?"garden":"green";
      if(u>955 && Math.abs(v)<56)material=squareTile;
    }
    const west=waterkant>0?street(alongWest,u):null;
    const east=waterkant>0?street(alongEast,u):null;
    const north=v>307?street(u-122,v):null;
    const miranda=v>357?street(u-557,v):null;
    const riverside=street(waterkant,v);
    if(west||east||north||miranda||riverside){
      z=0;
      material=west??east??north??miranda??riverside;
      if([west,east,north,miranda,riverside].filter(Boolean).length>1 && (Math.abs(alongWest)<25 ||
          Math.abs(alongEast)<25 || Math.abs(waterkant)<25))material="road";
      if(walk(alongEast,u-120)||walk(alongEast,u-801)||walk(alongWest,u-209)||
          walk(alongWest,u-497)||walk(alongWest,u-628)||walk(u-557,v-418)||
          walk(waterkant,v-7)||walk(waterkant,v-233))material="mark";
    }
    return {z,material};
  }
  const terrain={
    base:"land",color:colors.lawn,floorColor:colors.lawn,colors,features:[],
    walkableMaterials:new Set(["lawn","fresh","blade","straw","stone","paving","inset","limewash","kerb","brick","green","garden"]),
    sample:surface,isWater:(u,v)=>sea.has(surface(u,v).material),
    build(renderer,camera){
      return bakeRegionalSurface(renderer,camera,this,347,12,[.66,.78,.9,1,1.08,1.17,1.25],sea,"wall");
    }
  };

  // 中央三間の二階回廊、上の三階と破風、左右の低い棟を奥行きで分ける。
  function paleis(){
    const p=[
      box(0,-29,2,45,13,2,"ash"),
      box(0,-29,14,44,13,11,"iv"),
      box(0,-29,14,45,14,1,"foam"),
      box(0,-29,26,46,15,1,"iv"),
      box(0,-29,27,47,16,.7,"deep")
    ];
    // 青灰色のスレート葺き。切妻の壁と屋根の端を別々の断面で描く。
    for(let h=0;h<12;h++){
      const span=16-h*1.38;
      p.push(box(0,-29,28+h,47,span,.6,h===0?"deep":"slate"),
        box(-45,-29,28+h,.6,Math.max(.6,span-2),.6,"iv"),
        box(45,-29,28+h,.6,Math.max(.6,span-2),.6,"iv"));
    }
    p.push(box(0,-29,40,47,1,.6,"steel"));
    for(const side of [-1,1]){
      const x=44*side;
      for(const y of [-38,-29,-20]){
        for(const z of [8,20]){
          p.push(box(x,y,z,1,2.7,4,"deepTeal"),box(x+side,y,z,.5,.9,3.5,"steel"),
            box(x+side,y,z-4,.5,3,.4,"foam"));
        }
      }
      p.push(oval(x+side,-29,31,.8,3,2.5,"deepTeal"),
        box(x+side,-29,31,.7,.4,2.4,"iv"),
        rod(x+2*side,-43,27,x+2*side,-29,39,1,"iv"),
        rod(x+2*side,-29,39,x+2*side,-15,27,1,"iv"));
    }
    // 回廊の奥へ引いた鎧戸。中央だけ地面から開口する。
    for(const x of [-40,-30,-20,-10,0,10,20,30,40]){
      for(const z of [7,20]){
        p.push(box(x,-15,z,3,2,4.6,"deepTeal"),
          box(x,-15,z,1,1,4.3,"deep"),box(x,-14,z+.5,.4,.4,4,"steel"),
          box(x,-14,z+1,1.6,.5,.4,"ash"));
      }
    }
    p.push(box(-30,-14,1,15,5,1,"stoneShade"),box(30,-14,1,15,5,1,"stoneShade"));
    for(const x of [-40,-30,-20,20,30,40])p.push(box(x,-13,7,3,1,5,"deepTeal"),
      box(x,-12,7,1.4,1,5,"charcoal"),box(x,-12,9,1.4,1,.65,"ash"));
    p.push(box(0,-15,6,5,1,6,"ink"),box(0,-8,6,5,1,6,"charcoal"),
      box(0,-3,5,4.5,1.6,5,"ink"),box(-10,-5,5,3.5,1.35,5,"deepTeal"),box(10,-5,5,3.5,1.35,5,"deepTeal"));
    function arcade(a,b,y){
      const mid=(a+b)/2, w=(b-a)/2;
      p.push(box(mid,y,7,w,1,7,"iv"));
      for(let x=a+1;x<b;x+=10){
        p.push(box(x+4,y,4,3,2,4,"void"),oval(x+4,y,8,3.8,3.2,4,"void"));
      }
      p.push(box(mid,(y-16)/2,14,w+1,(16+y)/2+1,.7,"slate"),
        box(mid,(y-16)/2,15,w+1,(16+y)/2+1,.6,"iv"),
        box(mid,y,18,w,.9,.48,"iv"),box(mid,y,26,w+1,1.5,1,"iv"));
      for(let x=a;x<=b;x+=10){
        p.push(box(x,y,5,1.3,1,5,"iv"),box(x,y,1,1.7,1,1,"ash"),
          box(x,y,8,1.8,1,.7,"foam"),box(x,y,20,1.1,1,5,"iv"),
          box(x,y,24,1.7,1.2,1,"foam"));
      }
      for(let x=a+2;x<b;x+=2)p.push(box(x,y,17,.4,.5,1.2,"foam"));
    }
    for(const a of [-45,15]){
      arcade(a,a+30,-9);
      p.push(box(a+15,-12,26,16,5,1,"iv"));
      for(let h=0;h<5;h++)p.push(box(a+15,-13-h,27+h,16,5-h*.4,.5,h===0?"deep":"slate"));
    }
    arcade(-15,15,-2);
    p.push(box(0,-3,5,3.8,2,5,"ink"),oval(0,-3,9,3.8,2.6,3,"ink"),
      box(0,-8,21,14,1,4,"patina"));
    for(const x of [-10,0,10])p.push(box(x,-7,21,2.8,1.2,4,"deepTeal"),box(x,-6,21,.6,1,4,"steel"));
    for(const x of [-15,15]){
      p.push(box(x,-6,13,1,4,13,"iv"),
        box(x,-6,5,2,2,5,"void"),oval(x,-6,10,2,2.4,2.4,"void"),
        box(x,-6,21,2,2,3,"deepTeal"));
    }
    p.push(box(0,-10,26,17,10,1,"foam"),box(0,-10,27,17,10,.55,"deep"),
      box(0,-15,32,15,11,5,"iv"));
    for(const x of [-10,0,10]){
      p.push(box(x,-4,32,3,1,3.5,"deepTeal"),box(x,-3,32,1,1,3,"steel"),
        box(x,-2,32,1,.5,.5,"iv"));
    }
    for(const x of [-15,-5,5,15])p.push(box(x,-2,32,1,1,5,"foam"));
    p.push(box(0,-13,37,17,12,1,"iv"));
    for(let h=0;h<9;h++)p.push(box(0,-12,38+h,17-2*h,11,.6,"slate"),
      box(0,-2,38+h,15-1.8*h,1,.6,"foam"));
    p.push(rod(-17,0,38,0,0,46,1.1,"iv"),rod(0,0,46,17,0,38,1.1,"iv"),
      box(0,0,37,17,1,.5,"iv"),
      oval(0,0,40,3,1.5,3,"gold"),oval(0,1,40,2,1,2,"deepTeal"),
      box(0,2,40,.5,.5,.5,"gold"),box(0,1,38,4,1,.55,"redTile"),
      rod(-4,1,39,-6,1,41,.8,"tea"),rod(4,1,39,6,1,41,.8,"tea"),
      rod(0,-11,45,0,-11,60,1,"iv"),
      box(7,-11,55,6,1.2,4.2,"moss"),box(7,-11,55,6,1.2,2.4,"iv"),
      box(7,-11,55,6,1.2,1.2,"red"),box(7,-10,55,1,1,.8,"gold"));
    return p;
  }

  function ministerie(){
    const p=[
      box(0,0,2,32,16,2,"charcoal"),box(0,0,13,31,15,10,"redTile"),
      box(0,0,12,32,16,.6,"tea"),box(0,0,24,32,16,1,"iv")
    ];
    // 通り側の柱廊と、中庭側の窓。銅のメダリオンは正面の破風に入る。
    for(const y of [-16,16]){
      for(const x of [-26,-19,-12,-5,5,12,19,26]){
        for(const z of [7,18]){
          p.push(box(x,y,z,2.2,.7,3.7,"iv"),box(x,y+Math.sign(y),z,1.45,1.05,3,"deepTeal"),
            box(x,y+Math.sign(y),z+1,1.2,1.05,.45,"steel"));
        }
      }
    }
    for(const y of [-10,0,10])for(const z of [7,18])
      p.push(box(-32,y,z,.6,2.5,3.6,"iv"),box(-33,y,z,1.04,1.5,3,"deep"));
    p.push(box(0,17,6,4,1,6,"ink"),box(0,21,1,14,5,1,"ash"),box(0,20,3,13,5,1,"iv"));
    for(const x of [-12,-5,5,12])p.push(rod(x,23,4,x,23,24,1.4,"iv"),
      box(x,23,5,2,2,1,"foam"),box(x,23,23,2,2,1,"foam"));
    for(let h=0;h<9;h++)p.push(box(0,0,25+h,34-h*1.6,18-h*1.85,.6,h===0?"charcoal":"stoneShade"));
    for(const x of [-22,-13,13,22])for(const y of [-13,13])
      p.push(box(x,y,28,2.8,2.2,2.5,"iv"),box(x,y+2*Math.sign(y),28,1.4,1,1.5,"deepTeal"),
        box(x,y,31,3,2.5,.5,"slate"));
    for(let h=0;h<7;h++)p.push(box(0,17,25+h,15-2.3*h,9,.6,"iv"));
    p.push(oval(0,26,27,2.4,1,2.4,"bronze"),
      box(0,0,36,9,9,8,"foam"),box(0,0,31,10,10,.65,"ash"),
      box(0,0,44,10,10,.7,"foam"));
    // 文字盤は四方。時計室の上には開いた鎧戸と木の手摺、暗褐色の丸屋根。
    for(const s of [-1,1]){
      p.push(oval(0,9*s,38,6.35,2.7,6.35,"charcoal"),oval(0,10*s,38,4.5,2.5,4.75,"iv"),
        rod(0,11.7*s,38,0,11.7*s,41,.96,"charcoal"),rod(0,11.7*s,38,-2,11.7*s,37,.95,"charcoal"),
        oval(9*s,0,38,2.7,6.35,6.35,"charcoal"),oval(10*s,0,38,2.5,4.5,4.75,"iv"),
        rod(11.7*s,0,38,11.7*s,0,41,.96,"charcoal"),rod(11.7*s,0,38,11.7*s,2,37,.95,"charcoal"),
        box(0,9*s,46,9,.6,.55,"iv"),box(9*s,0,46,.6,9,.55,"iv"));
      for(const a of [-9,-5,0,5,9])p.push(box(a,9*s,45,.5,.5,1,"iv"),box(9*s,a,45,.5,.5,1,"iv"));
    }
    p.push(box(0,0,49,6,6,5,"iv"));
    for(const s of [-1,1])p.push(box(0,6*s,49,2.6,1.4,3.1,"charcoal"),
      oval(0,6*s,51,2.5,1.4,1.7,"charcoal"),box(6*s,0,49,1.4,2.6,3.1,"charcoal"),
      oval(6*s,0,51,1.4,2.5,1.7,"charcoal"));
    p.push(box(0,0,53,7,7,1,"foam"),oval(0,0,55,7.6,7.6,5.5,"umber"),
      taper(0,0,58,3,3,.6,1,"bronze"),oval(0,0,61,1.2,1.2,1.2,"gold"));
    return p;
  }

  function hof(){
    const p=[box(0,1,1,30,18,1,"stoneShade"),box(0,1,13,29,17,11,"redTile"),
      box(0,1,13,30,18,.55,"tan"),box(0,1,25,31,19,1,"foam")];
    for(const x of [-24,-16,-8,0,8,16,24])for(const z of [7,19]){
      p.push(box(x,-16,z,2.7,1,4,"iv"),box(x,-17,z,1.9,.6,3.2,"deepTeal"),
        box(x,-17,z+1,1.6,.6,.55,"ash"),box(x,18,z,2,1,3.6,"deepTeal"));
    }
    for(const y of [-11,-3,5,13]){
      p.push(box(-29,y,8,1,2.2,4.2,"ash"),box(-30,y,8,.8,1.4,3.4,"charcoal"),
        box(-29,y,19,1,2,3.5,"deepTeal"));
    }
    for(let h=0;h<13;h++){
      p.push(box(0,1,26+h,32-h*1.4,20-h*1.55,.56,h===0?"deep":"slate"));
    }
    p.push(box(0,1,39,15,1,.6,"steel"),box(0,17,12,6,3,12,"iv"),
      box(0,20,6,3,.8,5,"deep"),box(0,20,19,2,.8,3,"deepTeal"),
      box(0,22,1,8,3,1,"ash"),box(-12,-12,30,4,3,3,"iv"),
      box(-12,-15,30,2,.5,2,"charcoal"),box(-12,-12,34,4,4,.6,"deep"),
      box(12,-12,30,4,3,3,"iv"),box(12,-15,30,2,.5,2,"charcoal"),
      box(12,-12,34,4,4,.6,"deep"));
    return p;
  }

  function bakhuis(){
    const p=[box(0,0,2,15,22,2,"redTile"),box(0,0,10,14,21,7,"iv"),
      box(0,21,8,4,.8,7,"deepTeal"),box(0,22,11,3,.4,.7,"ash")];
    for(const y of [-15,-4,8,16])p.push(box(-14,y,10,1,2,4,"deepTeal"));
    for(let h=0;h<16;h++){
      p.push(box(0,0,18+h,15.8-.95*h,22,.55,"stoneShade"),
        box(0,22,18+h,14.5-.89*h,1,.55,"iv"));
    }
    p.push(box(0,22,23,2,.8,3,"patina"),box(0,22,33,3,1,1,"foam"),
      box(-4,-12,33,2,2,4,"iv"),box(-4,-12,37,2.6,2.6,1,"slate"));
    return p;
  }
  function koetshuis(){
    const p=[box(0,0,1,21,14,1,"tea"),box(0,0,10,20,13,9,"iv")];
    for(const x of [-9,9]){
      p.push(box(x,12,5,6,4,6,"void"),oval(x,12,10,6.1,5,6,"void"),
        box(x,8,6,6,.6,6,"deepTeal"),oval(x,8,11,6,.8,5,"charcoal"));
    }
    for(let h=0;h<11;h++)p.push(box(0,0,20+h,22-h*.91,15-h*1.35,.57,h===0?"deep":"redTile"));
    p.push(box(-20,-5,9,.6,3,4,"patina"),box(0,0,31,13,1,1,"tea"));
    return p;
  }

  // 西の街路。南から見た背面の外階段や横板も棟の奥行きに合わせる。
  function hoekhuis(){
    const p=[box(0,-2,2,22,17,2,"redTile"),box(0,-2,16,21,16,12,"iv"),
      box(0,1,16,22,20,.85,"deepTeal"),box(0,1,29,24,21,1,"deepTeal"),
      box(0,14,9,3,1,5,"deep"),box(0,19,2,6,6,2,"tan")];
    for(const x of [-16,-8,0,8,16]){
      p.push(box(x,-18,10,2,1,4,"deepTeal"),box(x,-18,22,2,1,4,"deepTeal"),
        box(x,14,22,2,1,4,"slate"),box(x,20,15,.9,.9,14,"foam"));
    }
    for(const y of [-13,-4,5])for(const z of [10,22])p.push(box(-21,y,z,.7,2,3.5,"deepTeal"));
    p.push(box(0,20,20,21,.7,.5,"iv"),box(0,20,18,21,.6,.55,"iv"));
    for(let h=0;h<14;h++)p.push(box(0,0,30+h,24-h*.95,21-h*1.44,.56,"stoneShade"));
    p.push(box(0,-13,36,6,3,4,"iv"),oval(0,-16,36,3,.6,2.4,"deepTeal"),
      rod(-7,-16,40,0,-16,45,1.1,"iv"),rod(0,-16,45,7,-16,40,1.1,"iv"));
    return p;
  }

  function limAPo(){
    const p=[box(0,0,1,22,19,1,"tea"),box(0,0,9,21,18,7,"foam"),
      box(0,0,17,24,22,1,"patina"),box(0,0,23,20,18,6,"iv"),box(0,0,30,23,21,1,"deepTeal"),
      box(-20,0,19,5,23,.6,"wood"),box(-24,0,23,.7,22,.6,"foam")];
    for(const y of [-16,-6,5,15]){
      p.push(box(-21,y,9,.6,2.3,4,"redTile"),box(-20,y,24,.8,2.2,3.6,"deepTeal"),
        box(-24,y,15,1,1,15,"iv"));
    }
    for(const x of [-15,-5,5,15])for(const y of [-18,18])p.push(box(x,y,10,2,.7,4,"deepTeal"),
      box(x,y,24,2.6,.7,3.5,"patina"),box(x,y,20,3,.9,.6,"ash"));
    for(let h=0;h<15;h++)p.push(box(-1,0,31+h,24-1.52*h,22,.55,"redTile"),
      box(-1,-21,31+h,22-1.47*h,1,.6,"iv"));
    p.push(box(-1,-22,36,3,.6,3,"patina"),box(-1,0,46,1,22,.7,"clay"));
    return p;
  }

  function drukkerij(){
    const p=[box(0,-2,2,27,16,2,"tea"),box(0,-2,9,26,15,6,"iv"),box(0,-2,16,28,17,1,"slate"),
      box(1,13,8,5,1,5,"umber"),box(0,16,13,28,5,1,"redTile")];
    for(const x of [-23,-8,8,23])p.push(rod(x,20,0,x,20,14,1,"wood"),box(x,-17,9,2,.6,3,"patina"));
    for(const x of [-17,-10,13,20])p.push(box(x,13,8,2.4,.6,3,"deepTeal"));
    for(let h=0;h<10;h++)p.push(box(0,-2,17+h,29,17-h*1.72,.55,"steel"),
      box(-28,-2,17+h,.9,15-h*1.65,.55,"foam"));
    p.push(box(-27,0,8,.8,4,5,"umber"),box(7,-1,28,1.5,2,3.5,"redTile"));
    return p;
  }
  function waterkantWoning(){
    const p=[box(0,0,3,19,23,3,"redTile"),box(0,0,20,18,22,14,"iv"),
      box(-1,1,18,20,24,.9,"slate"),box(-1,1,34,21,24,1,"ash")];
    for(const x of [-13,-5,5,13]){
      p.push(box(x,22,26,2,1,4.5,"deepTeal"),box(x,-22,12,2,1,4,"patina"),
        box(x,-22,26,2,1,4,"deepTeal"),box(x,28,20,.8,.8,15,"iv"));
    }
    for(const y of [-17,-6,5,16])for(const z of [12,26])
      p.push(box(-18,y,z,1,2.2,4,"deepTeal"),box(-19,y,z,.7,.65,4,"steel"));
    p.push(box(0,24,18,19,5,1,"iv"),box(0,28,23,19,.5,.7,"iv"),
      box(0,25,34,21,6,1,"stoneShade"),box(0,22,11,4,1,5,"deep"),
      box(0,24,3,5,3,3,"tan"),box(0,29,1,5,2,1,"tan"));
    for(let h=0;h<14;h++)
      p.push(box(0,0,35+h,21-h*1.49,25-h*.87,.56,h===0?"deep":"slate"));
    p.push(box(0,1,49,1,13,.8,"steel"),box(-13,2,39,4,5,3,"iv"),
      box(-17,2,39,.7,2,2,"deepTeal"),box(-14,2,42,4,6,.6,"slate"));
    return p;
  }
  function pershuis(){
    const p=[box(0,0,2,30,16,2,"stoneShade"),box(0,0,15,29,15,11,"iv"),
      box(0,0,14,30,16,.65,"steel"),box(0,0,27,32,18,1,"ash")];
    for(const x of [-23,-12,0,12,23]){
      p.push(box(x,15,8,3,.6,4,"deep"),box(x,15,20,3,.6,4,"deepTeal"),box(x,15,20,.6,1,4,"iv"),
        box(x,-15,20,2.5,.7,4,"patina"),box(x,-15,8,2.5,.7,4,"deep"));
    }
    for(const y of [-8,0,8])p.push(box(-29,y,20,.8,2,4,"cobalt"),box(-29,y,8,.8,2,3.6,"patina"));
    for(let h=0;h<10;h++)p.push(box(0,0,28+h,32-1.3*h,18-1.75*h,.6,"redTile"));
    p.push(box(0,-8,31,8,7,4,"iv"),box(0,-15,31,4,.8,2.5,"slate"),
      box(0,-8,36,9,8,1,"redTile"),box(0,18,14,11,4,1,"deepTeal"),
      box(0,16,7,5,1,6,"deep"));
    return p;
  }

  // ゼーランディア地区。庭に面した桁行の長い回廊、煉瓦の高い階段と片翼のある旧官舎。
  function officieren(){
    const p=[box(0,-4,3,26,13,3,"redTile"),box(0,-4,17,25,12,11,"iv"),
      box(0,0,16,28,17,1,"wood"),box(0,0,28,28,18,1,"deepTeal")];
    for(const x of [-20,-10,0,10,20]){
      p.push(box(x,8,11,2.6,1,4,"deepTeal"),box(x,8,22,2.4,1,4,"deepTeal"),
        box(x,9,22,.65,.6,4,"steel"),box(x,-16,22,2.3,1,3.5,"deepTeal"));
    }
    for(const x of [-25,-15,-5,5,15,25])p.push(box(x,16,14,1,1,14,"iv"));
    for(const z of [6,20])p.push(box(0,16,z,25,.5,.65,"foam"));
    for(const x of [-25,-15,-5,5,15])p.push(rod(x,16,17,x+10,16,20,.6,"iv"),
      rod(x,16,20,x+10,16,17,.6,"iv"));
    for(const y of [-12,-3,5])p.push(box(-25,y,11,1,2.2,3.8,"deepTeal"),box(-25,y,22,1,2,3.8,"deepTeal"));
    for(let h=0;h<14;h++)
      p.push(box(0,0,29+h,29-.98*h,19-1.33*h,.56,"redTile"));
    for(const x of [-13,13]){
      p.push(box(x,12,34,3.8,4,3,"iv"),box(x,16,34,2,.6,2,"deepTeal"),
        box(x,12,37,4,5,.65,"tea"));
    }
    p.push(box(0,9,11,3,.65,5,"ink"),box(0,19,3,7,3,3,"redTile"),
      box(0,24,2,7,2,2,"clay"),box(0,27,1,8,2,1,"tea"),box(0,0,43,16,1,.6,"tea"));
    return p;
  }
  function commandant(){
    const p=[box(4,0,2,18,20,2,"redTile"),box(4,-2,17,17,17,13,"foam"),
      box(4,-2,17,18,18,.65,"iv"),box(4,-2,30,19,19,1,"deepTeal"),
      box(-21,-8,8,9,12,8,"iv"),box(-21,-8,17,10,14,1,"slate")];
    for(const x of [-7,4,15]){
      for(const z of [10,23])p.push(box(x,15,z,2.8,1,4.4,"deepTeal"),box(x,16,z,.7,.6,4,"steel"));
    }
    for(const y of [-14,-4,6])p.push(box(-13,y,23,.65,3,4,"deepTeal"));
    for(const x of [-12,-2,10,20])p.push(box(x,22,15,.9,.9,15,"iv"));
    p.push(box(4,18,16,19,5,1,"wood"),box(4,22,21,16,.6,.65,"iv"),
      box(4,18,30,19,6,1,"stoneShade"),box(4,23,2,6,5,2,"clay"),
      box(4,15,10,3,1,6,"deep"),box(-21,4,9,3,.8,4,"patina"));
    for(let h=0;h<13;h++)p.push(box(4,-2,31+h,20-1.54*h,21-1.1*h,.56,"slate"));
    for(let h=0;h<7;h++)p.push(box(-21,-8,18+h,10-1.4*h,14,.57,"steel"));
    return p;
  }
  function kazerne(){
    const p=[box(0,0,3,28,15,3,"redTile"),box(0,0,13,27,14,7,"iv"),box(0,0,21,30,16,1,"bronze")];
    for(const x of [-21,-12,12,21])p.push(box(x,14,13,2.7,.8,4.5,"deepTeal"),
      box(x,-14,13,3,1,4,"patina"));
    for(const y of [-8,2,10])p.push(box(-27,y,13,1,2.2,4,"deepTeal"));
    for(let h=0;h<12;h++)p.push(box(0,0,22+h,30-h*1.34,17-h*1.42,.55,"clay"));
    p.push(box(0,15,12,4,.8,6,"deep"),box(0,20,18,7,6,1,"stoneShade"),
      rod(6,25,4,6,25,18,1,"iv"),rod(-6,25,4,-6,25,18,1,"iv"),
      box(0,18,3,8,5,3,"tea"),box(0,25,1,9,3,1,"clay"));
    return p;
  }

  function congres(){
    const p=[box(0,0,2,33,21,2,"slate"),box(0,0,10,32,20,6,"stoneShade"),
      box(0,0,20,32,20,5,"deepTeal"),box(0,0,15,33,21,.7,"steel"),
      box(0,0,25,34,22,1,"steel")];
    for(const s of [-1,1]){
      for(const x of [-30,-20,-10,0,10,20,30]){
        p.push(box(x,s*21,15,.7,1,11,"ash"));
        if(x<30)p.push(box(x+5,s*20,9,4,.7,4,"sea"),box(x+5,s*20,20,4,.7,4,"sky"),
          rod(x,s*21,4,x+10,s*21,15,.6,"foam"));
      }
      for(const y of [-14,-5,4,13]){
        p.push(box(s*32,y,16,.8,3.6,8.5,"sky"),box(s*33,y,15,.7,4.4,.6,"steel"),
          box(s*33,y+4,15,.7,.7,10,"foam"));
      }
    }
    p.push(box(0,21,8,7,1,6,"deep"),box(0,24,14,13,7,1,"steel"),
      box(0,0,26,31,20,.6,"slate"),box(0,0,27,29,17,.7,"steel"),
      box(0,2,29,28,8,1,"ice"),box(0,-11,28,19,1,.7,"ash"));
    for(let x=-25;x<=25;x+=10)p.push(box(x,0,30,.55,11,.55,"slate"));
    return p;
  }
  const pengel=[box(0,0,1,16,13,1,"tan"),box(0,0,3,11,9,1,"ash"),box(0,0,9,6,5,5,"iv"),
    box(0,5,10,3,1,2,"bronze"),box(0,0,14,7,6,1,"steel"),
    rod(-2,0,15,-1,1,21,1.7,"bronze"),rod(3,0,15,2,0,22,1.6,"bronze"),
    oval(0,0,23,4,3,5,"patina"),rod(-3,0,25,-6,3,23,1,"bronze"),oval(0,0,29,2.1,2,2.3,"bronze")];
  const lachmon=[oval(0,0,1,15,15,1,"ash"),taper(0,0,1,3,12,9,1,"steel"),
    box(0,0,8,5,5,4,"sandstoneGray"),box(0,-5,8,2.4,.6,2.3,"bronze"),box(0,0,13,6,6,.7,"iv"),
    box(0,0,17,2,2,4,"bronze"),taper(0,0,20,6,3.6,2.9,.6,"bronze"),
    rod(3,0,25,5,2,27,1.1,"bronze"),oval(0,0,28,2,2,2.4,"patina")];

  // 国旗台の一続きの基礎は地面に含め、旗は竿ごとに固有の配色と折れ方を付ける。
  const poles=[
    [rod(-9,0,40,8,-2,40,2,"red"),rod(-9,0,36,8,-2,36,2,"iv"),rod(-9,0,32,8,-2,32,2,"cobalt")],
    [box(-1,0,36,8,.7,5,"moss"),"v -1 1 36 7 1 4 gold",oval(-1,2,36,2.2,.7,2,"cobalt")],
    [box(-1,0,36,8,1,5,"red"),rod(-8,1,41,5,1,31,1.9,"iv"),rod(-8,2,41,5,2,31,1.2,"charcoal")],
    [box(-1,0,36,8,.7,5,"moss"),box(-1,0,36,8,.8,3,"iv"),box(-1,0,36,8,.9,1.9,"red"),
      "v -1 1 36 1.7 1 1.9 gold"],
    [box(-6,0,36,3,.7,5,"cobalt"),box(-1,0,36,2,.7,5,"iv"),box(4,0,36,3,.7,5,"red")],
    [box(-1,0,36,8,.7,5,"moss"),"v -8 1 36 14 1 5.8 gold","v -8 2 36 8 1 5 red"],
    [box(-1,0,36,8,.7,5,"cobalt"),box(-1,0,36,3,.7,5,"gold"),box(-1,1,36,.55,.5,2.5,"charcoal")],
    [box(-1,0,36,8,.7,5,"iv"),box(-1,0,33,8,.8,2.5,"red"),box(-6,0,39,3,.8,2.5,"cobalt"),
      box(-6,1,39,.7,.5,.7,"iv")]
  ].map(cloth=>[box(-9,0,1.5,3,3,1.5,"ash"),rod(-9,0,2,-9,0,44,.8,"steel"),
    oval(-9,0,44,1.4,1.4,1.4,"gold"),...cloth]);

  const ironSeat=[box(0,0,5,13,3,1,"wood"),box(0,-3,10,13,.8,2.4,"wood"),
    rod(-10,0,1,-10,-3,12,1,"patina"),rod(10,0,1,10,-3,12,1,"patina"),
    box(-10,2,3,.9,.8,3,"bronze"),box(10,2,3,.9,.8,3,"bronze")];
  const lantern=[taper(0,0,0,5,3,1.5,1,"patina"),rod(0,0,4,0,0,24,1.1,"deepTeal"),
    oval(0,0,24,2.3,2.3,1.3,"bronze"),taper(0,0,24,5,2,3,1,"iv"),
    taper(0,0,29,3,4,.6,1,"patina")];
  const pot=[taper(0,0,0,6,4,7,.9,"clay"),oval(0,0,7,7,6,2,"deepTeal"),
    oval(3,0,10,5,4,2,"moss"),oval(-4,0,10,4,4,3,"lime"),
    oval(1,1,12,2,2,2,"red"),oval(-5,0,13,2,2,2,"apr")];
  const clipped=[box(0,0,4,24,5,4,"deepTeal",1.8),box(-1,0,9,23,5,3,"moss",2.3),
    oval(-18,0,11,5,5,3,"moss"),oval(19,0,10,5,5,3,"moss")];
  const frangipani=[rod(0,0,0,2,0,10,2,"wood"),rod(2,0,9,10,-6,16,1,"wood"),
    rod(2,0,9,-8,5,19,1.2,"wood"),oval(9,-5,17,9,6,4,"moss"),
    oval(-7,4,19,10,9,5,"moss"),oval(4,5,22,10,7,5,"lime"),
    oval(-9,6,23,3,3,2,"iv"),oval(1,7,25,3,3,2,"iv"),oval(13,-4,19,3,3,2,"iv")];

  // 古いタマリンドの幅広い枝と、低い位置で幹が割れた若木。
  const tameWest=[
    taper(0,0,0,21,4.5,2,1,"umber"),rod(0,1,13,-18,-4,28,2.3,"umber"),
    rod(0,0,10,11,7,27,2.7,"wood"),rod(11,7,26,22,4,30,1.6,"umber"),
    rod(-3,0,17,4,-6,32,1.7,"wood"),rod(-3,1,19,-6,14,28,2,"wood"),
    oval(-19,-6,28,14,11,7,"deepTeal"),oval(-16,-7,33,16,13,8,"moss"),
    oval(2,-12,33,18,13,8,"moss"),oval(19,4,30,14,13,9,"moss"),
    oval(-6,11,28,15,11,8,"deepTeal"),oval(8,12,32,16,11,9,"moss"),
    oval(-9,10,34,17,11,8,"moss"),oval(-6,0,40,16,15,8,"moss"),
    oval(8,-3,39,17,14,8,"moss"),oval(-15,-6,40,7,7,3,"lime"),
    oval(2,3,45,9,9,4,"lime"),oval(-22,9,34,7,6,4,"moss"),
    oval(21,7,36,6,8,4,"lime")
  ];
  const tameLean=[
    rod(-4,-2,0,-2,0,11,3,"umber"),rod(-2,0,9,6,2,18,2.5,"wood"),
    rod(6,2,18,20,-5,26,1.8,"wood"),rod(2,0,15,-12,5,23,2,"umber"),
    rod(3,2,17,7,1,34,2,"umber"),oval(19,-6,25,14,11,6,"deepTeal"),
    oval(-11,6,25,15,11,8,"moss"),oval(-19,4,25,9,7,5,"moss"),
    oval(-5,-5,28,17,12,8,"moss"),oval(9,10,29,20,12,9,"moss"),
    oval(20,-6,31,14,13,7,"moss"),oval(5,1,36,15,15,8,"moss"),
    oval(-9,7,31,10,8,4,"lime"),oval(14,-2,40,9,7,4,"lime"),
    oval(25,-9,35,7,6,5,"moss"),oval(19,13,35,8,6,4,"moss")
  ];
  const tameSplit=[
    taper(-2,0,0,12,4,2.5,.9,"wood"),rod(-2,0,8,-13,-1,29,2.3,"umber"),
    rod(0,0,9,9,-6,24,2.3,"wood"),rod(9,-6,24,19,4,30,1.6,"wood"),
    rod(-8,0,20,-19,10,24,1.8,"wood"),oval(-20,8,24,12,10,6,"moss"),
    oval(10,-11,26,15,12,10,"deepTeal"),oval(-9,-6,29,17,13,9,"moss"),
    oval(15,4,31,16,15,11,"moss"),oval(-6,12,32,14,10,9,"moss"),
    oval(-16,2,35,16,11,7,"moss"),oval(-9,0,40,12,10,6,"lime"),
    oval(7,-6,37,13,15,8,"moss"),oval(17,8,39,9,9,4,"lime")
  ];
  const smallTamarind=[
    rod(0,0,0,3,-1,15,1.8,"wood"),rod(1,0,11,-9,5,20,1.3,"wood"),
    rod(3,-1,15,11,3,21,1,"umber"),oval(-9,6,21,11,8,5,"moss"),
    oval(9,2,22,12,9,6,"moss"),oval(3,-7,24,10,11,6,"moss"),
    oval(1,3,27,12,11,7,"lime"),oval(-9,-2,28,8,6,5,"moss")
  ];
  const mahonie=[
    taper(0,0,0,30,5,2,1,"umber"),rod(-7,2,0,0,0,11,1.6,"wood"),
    rod(4,4,0,0,0,10,2,"wood"),rod(0,1,21,-16,2,39,2,"wood"),
    rod(0,0,23,11,-2,41,2,"umber"),rod(-3,0,28,-7,-9,42,1.5,"wood"),
    oval(-18,4,37,14,11,9,"deepTeal"),oval(-9,-10,41,16,13,10,"moss"),
    oval(12,-6,41,18,16,12,"deepTeal"),oval(16,-7,45,17,15,10,"moss"),
    oval(-13,8,43,13,16,11,"moss"),oval(9,15,42,18,13,10,"moss"),
    oval(-1,4,50,17,15,11,"moss"),oval(-12,5,52,10,8,6,"lime"),
    oval(12,6,52,13,10,6,"moss"),oval(3,-7,56,11,10,5,"lime")
  ];
  const amandel=[
    rod(0,0,0,-1,0,32,2.5,"wood"),rod(0,0,13,19,7,20,1.5,"wood"),
    rod(-1,0,17,-19,1,22,1.3,"umber"),rod(0,0,23,8,-13,28,1.5,"wood"),
    oval(-11,0,22,20,14,5,"deepTeal"),oval(13,6,21,17,12,5,"moss"),
    oval(3,-8,27,21,14,5,"moss"),oval(-8,4,30,16,13,5,"moss"),
    oval(9,3,32,14,12,5,"lime"),oval(0,-2,37,16,13,5,"moss"),
    oval(-3,-2,41,10,9,3,"lime")
  ];
  // 枝の付け根、反り上がる中肋、垂れる葉先を三段にする。
  function koningspalm(lean,depth,crown,fronds){
    const p=[taper(0,0,0,6,4,2,1,"stoneShade"),
      rod(0,0,5,lean*.38,depth*.41,crown*.61,2.3,"tan"),
      rod(lean*.38,depth*.41,crown*.61,lean,depth,crown,1.9,"sandstoneGray"),
      rod(lean,depth,crown-7,lean,depth,crown+1,2.2,"deepTeal"),
      oval(lean,depth,crown,3,3,2.4,"umber")];
    for(const [x,y,arc,drop,tone] of fronds){
      const ax=lean+(x-lean)*.54,ay=depth+(y-depth)*.54;
      const bx=lean+(x-lean)*.83,by=depth+(y-depth)*.83;
      p.push(rod(lean,depth,crown,ax,ay,crown+arc,1.6,tone),
        rod(ax,ay,crown+arc,bx,by,crown+arc*.54+drop*.35,2.1,tone),
        rod(bx,by,crown+arc*.54+drop*.35,x,y,crown+drop,1,tone),
        rod(ax,ay,crown+arc-1,bx+(y-depth)*.11,by-(x-lean)*.11,crown+drop-1,1.3,tone));
    }
    return p;
  }
  const palmGarden=koningspalm(3,-4,48,[
    [-22,-11,5,-5,"moss"],[-12,-23,10,2,"moss"],[5,-28,7,-4,"deepTeal"],
    [20,-15,10,1,"lime"],[29,2,5,-6,"moss"],[10,19,8,-2,"moss"],
    [-11,15,5,-7,"deepTeal"],[2,9,11,10,"lime"],[-8,-11,12,8,"moss"]
  ]);
  const palmWalk=koningspalm(-6,2,41,[
    [-27,6,8,-5,"moss"],[-18,-15,10,3,"lime"],[-3,-22,8,-5,"moss"],
    [19,-9,6,-6,"moss"],[16,11,10,3,"lime"],[-4,23,7,-7,"deepTeal"],
    [-19,15,7,-2,"moss"],[-14,-1,13,10,"lime"]
  ]);

  const hofpoort=[
    box(0,0,1,18,12,1,"clay"),box(0,0,8,17,11,6,"iv"),
    box(1,11,7,3,1,5,"deepTeal"),box(12,11,8,2,1,4,"deep"),
    box(-10,11,8,2,1,4,"deepTeal"),box(-17,0,8,1,3,4,"deepTeal"),
    box(0,0,15,20,14,1,"deepTeal"),
    box(0,0,17,19,12,1,"slate"),box(0,0,19,16,9,1,"slate"),
    box(0,0,21,14,6,1,"slate"),box(0,0,23,11,3,1,"slate"),
    box(0,0,25,9,1,1,"steel")
  ];
  const lowPavilion=[box(0,0,2,14,15,2,"clay"),box(0,-3,9,13,12,6,"foam"),
    box(0,9,9,4,1,5,"deepTeal"),box(-13,-5,10,1,3,4,"sky"),box(-13,3,10,1,2,3,"deepTeal"),
    box(0,8,15,16,11,.7,"slate"),rod(-12,17,0,-12,17,15,1,"iv"),rod(12,17,0,12,17,15,1,"iv"),
    box(0,0,17,16,16,1,"redTile"),box(0,0,19,13,13,1,"redTile"),box(0,0,21,10,10,1,"tea"),
    box(0,0,23,7,7,1,"tea"),box(0,0,25,4,4,1,"clay"),box(0,0,27,2,2,1,"redTile")];
  const verandashop=[
    box(0,-3,1,24,12,1,"redTile"),box(0,-3,9,23,11,7,"tan"),box(0,-3,20,22,10,4,"iv"),
    box(0,7,23,25,6,1,"wood"),box(0,10,14,26,7,1,"deepTeal"),box(0,-4,25,25,12,1,"slate"),
    box(-16,8,8,3,1,4,"deep"),box(0,8,7,4,1,5,"umber"),box(13,8,8,6,1,4,"patina"),
    box(-15,-14,9,3,.6,4,"charcoal"),box(-5,-14,9,3,.6,4,"deepTeal"),box(13,-14,9,5,.6,4,"patina"),
    box(-13,-13,20,4,.6,2,"steel"),box(12,-13,20,4,.6,2,"slate"),
    box(-22,16,7,1,1,7,"iv"),box(22,16,7,1,1,7,"iv"),box(0,16,7,1,1,7,"iv"),
    box(-23,-5,9,1,3,4,"deepTeal"),box(-23,2,9,1,2,4,"slate")
  ];
  const quayPost=[taper(0,0,0,2,5,5,1,"stoneShade"),rod(0,0,1,0,0,8,2.2,"charcoal"),
    box(0,0,9,4,2,1,"bronze")];
  const fort=paleis();

  function populate(scene,model){
    function locate(name,shape,places){
      model(name,shape);
      for(const [u,v,s,yaw=0] of places)scene.place(name,u,v,s,heading+yaw);
    }
    locate("宮殿の旧厨房",bakhuis(),[[2,158,1.76]]);
    locate("旧馬車庫の二連アーチ",koetshuis(),[[14,248,1.74]]);
    locate("広場北西の木造館",hoekhuis(),[[216,455,1.56,-90]]);
    locate("財務省と四面の時計塔",ministerie(),[[334,456,1.98,-90]]);
    locate("赤煉瓦の裁判所",hof(),[[457,460,1.71,-90]]);
    locate("高い妻の木造館",limAPo(),[[654,455,1.81,-90]]);
    locate("庇の下の売店",verandashop,[[773,445,1.57,-90]]);
    locate("河岸通りの角屋敷",waterkantWoning(),[[887,464,1.81,-90]]);
    locate("ミランダ通りの新聞社",pershuis(),[[454,750,1.71,-90]]);
    locate("通りに開く仕事場",drukkerij(),[[318,740,1.79,-90]]);
    locate("奥庭の通用口",hofpoort,[[648,749,1.82,-90]]);
    locate("独立広場の会議場",congres(),[[1010,471,1.88,180]]);
    locate("煉瓦の玄関階段の旧官舎",officieren(),[[519,-447,1.87,90]]);
    locate("片翼のある官舎",commandant(),[[777,-421,1.82,90]]);
    locate("木造の旧守衛所",kazerne(),[[356,-451,1.71,90]]);
    locate("園路の四方屋根",lowPavilion,[[652,-642,1.76,101]]);
    locate("西の長方形の台座と記念像",pengel,[[336,254,1.1,90]]);
    locate("丸い壇の記念像",lachmon,[[631,251,1.04,90]]);
    poles.forEach((parts,i)=>locate("国旗台の旗竿"+(i+1),parts,[[323+i*64,-239,1.29,90]]));

    locate("タマリンドの古木",tameWest,[
      [147,290,.96,78],[488,564,1.53,-40],[778,579,1.77,25],
      [205,-239,1.41,169],[640,-385,1.76,-80],[709,-719,2.11,87]
    ]);
    locate("枝を横に伸ばしたタマリンド",tameLean,[
      [-47,291,1.49,-18],[413,305,1.12,116],[851,298,1.08,-40],[957,574,1.55,9],
      [84,-237,1.72,34],[419,-391,1.27,-43],[785,-625,1.75,88]
    ]);
    locate("二股のタマリンド",tameSplit,[
      [68,296,.94,20],[555,299,1.04,53],[738,301,1.07,100],[287,551,1.77,-8],
      [767,766,1.78,28],[555,-653,1.98,158],[883,-354,1.32,82]
    ]);
    locate("若いタマリンド",smallTamarind,[
      [280,304,1.03,102],[370,568,1.14,8],[687,562,1.1,60],[806,711,1.45,27],
      [275,-405,1.38,-37],[485,-613,1.56,118],[897,297,1.05,40]
    ]);
    locate("マホガニーの大木",mahonie,[
      [-118,242,1.62,110],[194,551,1.84,25],[207,739,1.77,-21],
      [633,584,1.64,14],[481,867,1.85,78],[448,-687,1.61,65],[742,-554,1.57,127]
    ]);
    locate("川辺のモモタマナ",amandel,[
      [shore(-175)-56,-175,1.56,-8],[shore(118)-57,118,1.43,87],
      [shore(301)-60,301,1.79,144],[899,-235,1.31,-72],[194,-449,1.7,117]
    ]);
    locate("王様ヤシの木立",palmGarden,[
      [-234,39,1.81,-88],[-113,95,1.69,43],[-132,-100,1.77,-22],[-187,52,1.39,117],
      [1040,-230,1.4,48],[1153,197,1.34,-4],[728,-379,1.38,69]
    ]);
    locate("園路に傾くヤシ",palmWalk,[
      [-257,124,1.38,9],[-185,134,1.42,32],[-147,23,1.47,-70],[-100,-46,1.76,80],
      [-163,-172,1.42,116],[8,-220,1.42,23],[701,-399,1.52,57],[582,-581,1.57,-42],
      [854,-427,1.45,-90],[1080,-130,1.48,-17]
    ]);
    locate("前庭の刈り込み",clipped,[[25,113,.91],[84,245,1],[25,-120,1.19],
      [17,-153,1,90],[-45,-153,1.12,90],[25,299,1.07,90]]);
    locate("白い花の木",frangipani,[
      [-55,91,.97,-21],[-19,-106,.82,90],[28,-106,.84,60],[25,101,.81,-35],
      [249,-239,.94,31],[246,279,.81,-65],[712,260,.94,77],[818,-247,1.02,41],
      [621,705,1.04,-96],[690,-623,1.1,141],[183,601,1.09,106]
    ]);
    locate("鋳鉄の庭灯",lantern,[
      [-120,180,1.06],[-175,74,1.05],[53,217,1],[33,-181,1],
      [215,266,1.04],[497,285,1.06],[785,283,1.03],[862,-230,.95],
      [shore(-244)-18,-244,1.16],[shore(65)-18,65,1.22],[shore(248)-19,248,1.17]
    ]);
    locate("木の腰掛け",ironSeat,[
      [251,244,.91,-90],[432,247,1.06,-90],[580,251,.93,-90],[777,245,.99,-90],
      [244,-201,.88,90],[870,-210,.93,90],
      [shore(-127)-33,-127,1.13,-15],[shore(173)-37,173,1.08,-15]
    ]);
    locate("赤土の植木鉢",pot,[
      [288,-225,.96],[803,-225,.91],[308,241,.94],[365,242,.91],[668,250,.97],
      [916,-205,1.04],[968,552,1.15],[shore(-64)-30,-64,1.19],[shore(69)-34,69,1.04]
    ]);
    locate("石段脇の船留め",quayPost,[
      [shore(-76)-11,-76,1.05,-15],[shore(88)-11,88,.99,-15],[shore(229)-11,229,.91,-15]
    ]);
  }

  registerRegionalField(withJapanFortEntrance({
    country:"latam",id:4,place:"スリナム",
    name:"パラマリボの独立広場とスリナム川",
    site:"パラマリボ歴史地区・独立広場とウォーターカント",
    landmark:"大統領宮殿",
    description:"大統領宮殿の前に広がる芝生は、国のお祝いにみんなが集まる独立広場。赤れんがの財務省には、四方から時刻が分かる白い時計塔が立つ。広場を抜けると、石段がスリナム川の水ぎわまで続いている。",
    sources:[
      ["スリナム公共事業省｜宮殿改修の位置図","https://gov.sr/wp-content/uploads/2023/09/Bekendmaking-en-Bestek-Het-werven-van-een-architect-of-raadgevend-ingenieursbureau-met-bijbehorend-team-van-deskundigen-voor-het-aanbestedingsgereed-maken-en-de-directievoering-van-het-project.pdf#page=32"],
      ["世界遺産推薦書｜宮殿の柱間、付属棟、財務省と旧士官住宅","https://whc.unesco.org/uploads/nominations/940rev.pdf#page=31"],
      ["教育科学文化省・ILACO｜広場の用途と番地別の歴史建築","https://purp.sr/wp-content/uploads/2024/02/Final-ESIA-for-the-Reconstruction-of-the-Parliament-Building-Accepted-by-PIU080319.pdf#page=90"],
      ["パラマリボ都市再生計画｜歴史地区の街路と広場","https://purp.sr/wp-content/uploads/2024/02/Paramaribo-Urban-Rehabilitation-Management-Plan-2020-2024-FINAL-July-02-2019.pdf#page=149"],
      ["OpenStreetMap・Mapcarta｜宮殿の位置","https://mapcarta.com/W135982005"],
      ["OpenStreetMap・Mapcarta｜財務省の位置と前の通り","https://mapcarta.com/W193478103"],
      ["OpenStreetMap・Mapcarta｜裁判所とミランダ通り","https://mapcarta.com/W193478101"],
      ["OpenStreetMap・Mapcarta｜会議場の敷地","https://mapcarta.com/W358298045"],
      ["de Kanttekening・AFP｜宮殿の円弧とバルコニーの写真","https://dekanttekening.nl/wp-content/uploads/2025/12/DKM_December_2025_10_HR.pdf#page=39"],
      ["スリナム政府｜広場側を望む宮殿のバルコニー","https://gov.sr/fotoreportage-activiteiten-i-v-m-150-jaar-hindostaanse-immigratie/"],
      ["Starnieuws｜宮殿正面の国章","https://www.starnieuws.com/index.php/welcome/index/nieuwsitem/30027"],
      ["スリナム財務省｜庁舎の正面、国章と国旗の配色","https://www.dna.sr/media/mzpcv1zw/_min-fin_financiele_nota_2017.pdf#page=1"],
      ["Klinkend Erfgoed Suriname｜時計塔の文字盤と頂部","https://klinkend-erfgoed-suriname.nl/images/Waaier%20Klinkend%20Erfgoed%20Suriname%20VKES%20versie%2028%20oktober%202020.pdf#page=19"],
      ["Sranan, Cultuur in Suriname｜広場の芝生と煉瓦の裁判所","https://www.dbnl.org/tekst/binn011sran01_01/binn011sran01_01_0011.php"],
      ["公共事業省 Bouwen in de binnenstad｜ウォーターカントの木造街区","https://gov.sr/wp-content/uploads/2024/07/2-Bouwen-in-de-binnenstad-2022-10-31.pdf#page=38"],
      ["Bibi onderweg｜二つの記念像と広場東縁の国旗台","https://www.bibionderweg.nl/suriname/paramaribo/"],
      ["Nickerie｜国旗台の舗装と植栽","https://www.nickerie.net/News2012/2012-02-29%20-%20Onafhankelijkheidsplein%20verminkt%20door%20cultuurbarbaren.htm"],
      ["Kapelka Travel｜独立広場の会議場","https://kapelkatravel.com/moderne-architectuur-in-paramaribo-suriname/"],
      ["公共事業省とILACO｜街路樹実測と河岸の整備区域","https://purp.sr/wp-content/uploads/2024/05/Environmental-and-Social-Impact-Assessment-for-the-Redevelopment-of-the-Waterfront-and-Improvement-of-the-Surrounding-Mobility-Infrastructure.pdf#page=376"],
      ["空間計画環境省｜ウォーターカントの水の色","https://gov.sr/groen-blauw-water-in-de-surinamerivier-wat-veroorzaakt-deze-opvallende-kleur/"],
      ["OpenStreetMap・Mapcarta｜船着きの石段の位置","https://mapcarta.com/W932942475"],
      ["Starnieuws｜石段の修復と方位盤","https://www.starnieuws.com/index.php/welcome/index/nieuwsitem/17895"]
    ],
    terrain,fort,fortScale,
    build(art,{renderer,sceneryFrame,model}){
      const ground=terrain.build(renderer,art.camera);
      const scene=createFieldScenery(ground,sceneryFrame,terrain.color,art.camera.pitch);
      populate(scene,model);
      const volume=renderer.sculpt(fort.join(";"),1,1,{radius:50,height:64});
      const palace=document.createElement("canvas");
      renderer.drawStack(palace,volume,heading);
      return {...scene,terrain:ground,name:this.name,description:this.description,hasMotion:true,
        drawEnemyFort(ctx,x,y,scale){
          const s=scale*fortScale;
          let image=palace;
          if(ctx.fortCut){
            image=document.createElement("canvas");
            renderer.drawStack(image,volume,heading,{removeBottom:Math.floor(volume.count*ctx.fortCut.progress)});
            ctx.fortCut.stamped=true;
          }
          ctx.drawImage(image,Math.round(x-volume.frameHalf*s),Math.round(y-volume.floor*s),
            Math.round(image.width*s),Math.round(image.height*s));
        },
        paintMotion(ctx,view,t){
          if(t==null)return;
          const wet=ground.waterMask(ctx,view),dot=fieldSeaPixel(view,wet);
          ctx.save();
          ctx.fillStyle="#d1edcf";
          for(let y=0;y<view.height;y++){
            const swell=Math.sin(y*.19-t*1.1)*3.6;
            for(let x=0;x<view.width;x++){
              if(!wet[y*view.width+x])continue;
              const crest=Math.sin(x*.046+y*.52+swell-t*2.27);
              const glint=Math.cos(x*.115-y*.075+t*1.6)+Math.sin(y*.11-x*.023-t*.61);
              if(crest>.79 && glint>.13){
                ctx.globalAlpha=.16+glint*.17;
                dot(ctx,x,y);
              }
            }
          }
          ctx.restore();
        }
      };
    }
  },5));
})();
