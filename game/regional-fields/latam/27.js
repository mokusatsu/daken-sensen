"use strict";

(() => {
  const {box,oval,rod,taper}=fieldShapes;
  const {heading}=battleArt.camera;
  const fortScale=1.4;
  const prado=fieldStreet(410,0,90);
  const rey=fieldStreet(0,0,0);
  const dragones=fieldStreet(0,701,0);
  const sanJose=fieldStreet(0,-746,0);
  const zulueta=fieldStreet(1115,0,90);

  // 柱廊から大階段を下りた東側の踊り場が正面。側翼は議場の曲面に沿って丸く閉じる。
  function capitolio(){
    const p=[
      box(0,-9,3,57,23,3,"sandstoneGray"),
      box(0,-10,7,58,23,1,"iv"),
      box(0,-11,15,55,18,8,"ash"),
      box(0,-12,22,56,19,1,"tan"),
      box(0,-12,24,57,20,1,"iv"),
      box(0,-12,25,54,17,1,"steel")
    ];
    for(const side of [-1,1]){
      const x=side*53;
      p.push(taper(x,-10,0,6,23,23,1,"sandstoneGray"),
        taper(x,-10,6,2,24,24,1,"iv"),
        taper(x,-10,8,15,21,21,1,"ash"),
        taper(x,-10,22,2,23,23,1,"iv"),
        taper(x,-10,24,2,21,21,1,"tan"),
        taper(x,-10,26,1,20,20,1,"iv"),
        taper(x,-10,27,2,17,14,1,"steel"),
        oval(x,-10,28,14,14,3.5,"ash"),
        taper(x,-10,31,1,6,5,1,"iv"));
      for(let n=-4;n<=4;n++){
        const f=n*Math.PI/9, dx=side*Math.cos(f),dy=Math.sin(f);
        const a=x+21*dx,c=-10+21*dy;
        p.push(rod(a,c,10,a,c,19,1.55,"deepTeal"),
          rod(x+22*dx,-10+22*dy,3,x+22*dx,-10+22*dy,4,1.65,"deep"));
      }
      for(let n=-5;n<=4;n++){
        const f=(n+.5)*Math.PI/9, dx=side*Math.cos(f),dy=Math.sin(f);
        const a=x+22*dx,c=-10+22*dy;
        p.push(rod(a,c,8,a,c,22,1.28,"iv"),
          box(a,c,21,1.7,1.7,1,"iv"));
      }
      // 二つの中庭を側廊の奥へ掘り込み、各議場の手前に矩形の突出部を設ける。
      p.push(box(side*32,-14,21,9,10,6,"void"),
        box(side*32,-14,15,9,10,.8,"patina"),
        box(side*32,-14,16,6,7,.7,"moss"),
        box(side*53,9,12,12,6,12,"iv"),
        box(side*53,9,24,13,7,1,"tan"),
        box(side*53,9,26,14,8,1,"iv"),
        box(side*53,7,27,12,6,1,"ash"));
      for(const i of [-7,0,7]){
        p.push(box(x+i,15,14,2,1,6,"deepTeal"),
          box(x+i,15,3,2,1,2,"deep"),box(x+i,16,20,2.7,1,1,"iv"));
      }
      for(const i of [24,31,38]){
        p.push(box(side*i,7,14,2.5,1,5.7,"slate"),
          box(side*i,13,3,2,1,1.5,"deep"),
          box(side*i,11,9,3,2,1,"iv"),
          box(side*(i+3),11,15,1,2,7,"iv"));
      }
      p.push(box(side*31,9,22,11,4,1,"iv"),
        box(side*31,10,6,12,4,1,"iv"),
        box(side*19,6,14,4,10,12,"iv"));
    }
    p.push(box(0,-7,15,19,16,15,"iv"),box(0,8,17,16,1.5,10,"sandstoneGray"),
      box(0,12,5,20,7,5,"ash"),box(0,14,10,21,6,1,"iv"));
    // 三つの青銅扉。中央の奥まった戸口と、手前で開いた扉の縁を描き分ける。
    p.push(box(0,10,18,17,1.5,7,"stoneShade"),
      box(0,12,18,6,3,7,"bronze"),box(0,14,18,5,2,6,"ink"),
      box(0,15,25,6,1,1,"tan"),box(0,16,11,6,1,.8,"sandstoneGray"));
    for(const s of [-1,1]){
      p.push(box(5*s,15,18,1,1.5,6,"patina"),box(5*s,16,17,.75,1,1,"gold"),
        box(12*s,11,17,3,1.1,5.5,"deepTeal"),
        box(12*s,11,23,3.5,1.2,1,"tan"));
    }
    for(const x of [-17,-12,-7,7,12,17])for(const y of [12,18]){
      p.push(box(x,y,11,1.85,1.7,1,"iv"),
        taper(x,y,12,13,1.38,1.04,1,"iv"),
        box(x,y,25,1.72,1.65,1,"iv"));
    }
    p.push(box(0,12,27,20,7,1.5,"tan"),box(0,12,29,21,8,1,"iv"),
      box(0,10,31,19,7,1,"ash"),box(0,15,32,18,3,1,"iv"));
    // 大理石の段鼻と踊り場。階段の奥から出るときに柱脚が左右の道をふさがない。
    for(let step=0;step<10;step++){
      const y=30-step*1.1-(step>3?1:0);
      const granite=step%3===0?"sandstoneGray":step%3===1?"iv":"steel";
      p.push(box(0,(y+16)/2,step+.5,15,(y-16)/2,.5,granite));
    }
    p.push(box(0,30,1.5,8,2.2,2,"void"));
    for(const x of [-17,17]){
      p.push(box(x,21,4,2,8,4,"ash"),box(x,21,8,2.5,8,1,"iv"),
        box(x,23,10,2.4,3,1,"tan"),box(x,23,11,2.75,3,1,"iv"));
    }
    p.push(oval(-17,23,14,2.5,2,3,"bronze"),rod(-18,23,14,-18,23,18,1.7,"bronze"),
      oval(-18,23,20,1.4,1.5,1.67,"patina"),rod(-17,24,17,-14,24,15,1.2,"bronze"),
      rod(-20,24,11,-20,24,20,.65,"patina"),
      taper(17,23,12,6,2.8,1.6,.75,"patina"),
      oval(17,23,19,1.45,1.5,1.65,"bronze"),rod(16,24,17,14,24,20,.9,"bronze"),
      oval(19,24,14,1.2,1.3,2.4,"bronze"));

    // 円形大広間の上のドラム。金銅板は16本の縦リブで分割。
    p.push(taper(0,-7,27,5,18,16,1,"iv"),taper(0,-7,32,2,17,17,1,"ash"),
      taper(0,-7,34,11,13,13,1,"slate"),taper(0,-7,45,2,16,16,1,"iv"),
      taper(0,-7,47,3,15,14,1,"tan"),taper(0,-7,50,1,15,15,1,"iv"),
      oval(0,-7,50,13.6,13.6,14.6,"gold"));
    for(let i=0;i<16;i++){
      const a=i*Math.PI/8,c=Math.cos(a),s=Math.sin(a);
      p.push(rod(14*c,-7+14*s,34,14*c,-7+14*s,45,1.15,"iv"),
        box(14*c,-7+14*s,44,1.35,1.35,.9,"iv"));
      for(const [r,z,r2,z2] of [[14,51,13,56],[13,56,10,60.5],[10,60.5,5,64]]){
        p.push(rod(c*r,-7+s*r,z,c*r2,-7+s*r2,z2,.65,i<7?"sun":"tan"));
      }
    }
    p.push(taper(0,-7,63,2,6,5,1,"gold"),taper(0,-7,65,4,3,3,1,"bronze"),
      taper(0,-7,69,1,4,4,1,"iv"),taper(0,-7,70,2,4,1,1,"gold"),
      rod(0,-7,72,0,-7,74,.8,"bronze"));
    for(const [x,y] of [[-3,0],[-2,3],[1,3],[3,1],[3,-2],[0,-3],[-3,-2]])
      p.push(rod(x,y-7,65,x,y-7,69,.75,"iv"));
    return p;
  }

  // 西のインドゥストリア通りから、カピトリオの庭、プラド通り、旧市街へ。
  const colors={
    travertine:"#ead7b2",pale:"#f0dfbf",shell:"#d8c3a3",ochre:"#c29874",rose:"#b58267",
    sidewalk:"#c8bba3",tie:"#ae9c87",rim:"#e9dbb9",border:"#837b77",dark:"#756b68",
    street:"#797b84",asphalt:"#81838b",tar:"#70727b",chalk:"#e6dfc8",yellow:"#d9b55d",
    cobble:"#b09c89",warm:"#bba791",dove:"#a6998f",grout:"#95877b",clay:"#c89374",
    lawn:"#93b657",leaf:"#83ad57",turf:"#a5c65f",hedge:"#517f4b",verge:"#729950",
    gravel:"#d8bc8d",cream:"#e5cda1",brick:"#b47458",earth:"#996f51",shade:"#82766e",
    moss:"#598851",rosewood:"#a96854"
  };
  const {hash,noise}=createFieldTerrainGrid();
  const mod=(v,s)=>v-s*Math.floor(v/s);
  const parking=[
    // 道路の左右で向きが異なる縦列駐車。車と白線の基準を共有する。
    [340,323,102,"menta",1.23], [340,467,106,"rubí",1.3],
    [340,601,104,"almendrón",1.19], [340,-267,98,"cielo",1.22],
    [340,-442,100,"naranja",1.2], [480,834,101,"coche-gris",1.22]
  ];
  function walk(a,b){
    const i=Math.floor(a/28),j=Math.floor(b/21),h=hash(i,j);
    if(mod(a,28)<2.5||mod(b,21)<2.2)return "tie";
    return h<.2?"shell":h>.88?"pale":"sidewalk";
  }
  function stones(u,v){
    const i=Math.floor(v/10.5),off=u+(i&1)*11,h=hash(Math.floor(off/21),i);
    if(mod(off,21)<2.6&&h>.23||mod(v,10.5)<1.65&&h>.5)return "grout";
    return h>.83?"warm":h<.23?"dove":"cobble";
  }
  function granite(u,v){
    const a=Math.abs(v);
    if(a>164&&a<178||a>67&&a<75)return "ochre";
    if(a>158&&a<164||a>178&&a<183||a>76&&a<82)return "pale";
    if(a>83&&a<156){
      const x=mod(u-64,70)-35,y=a-119;
      const diamond=Math.abs(x)+Math.abs(y);
      if(diamond<10)return "rose";
      if(diamond>25&&diamond<31)return "shell";
    }
    const t=hash(Math.floor((u-5)/31.5),Math.floor(v/19));
    if(mod(u-5,31.5)<2||mod(v,19)<2)return "shell";
    return t>.74?"pale":"travertine";
  }
  function pradoSurface(u,v){
    const s=prado.along(u,v),d=prado.across(u,v),a=Math.abs(d),b=Math.abs(s);
    const asphalt=noise(u/37,v/67)>.64?"asphalt":hash(u,v)>.92?"tar":"street";
    if(a>98){
      if(u>410&&b<181)return b<151?stones(u,v):"rim";
      if(a<103)return "dark";
      if(a<109)return "rim";
      if(a<116)return "ochre";
      return walk(u,v);
    }
    // 車道を横断する白帯は、両縁の歩道に隙間なくつなぐ。
    if(b<65&&mod(u-310,21)<10.4)return "chalk";
    if((s>86&&s<92&&d<0||s< -86&&s> -92&&d>0)&&a>5&&a<65)return "chalk";
    if(b>105&&b<714){
      if(a<2.4)return "yellow";
      if(Math.abs(a-45)<2&&mod(s,54)<24)return "chalk";
    }
    for(const [x,y,len] of parking){
      if(Math.abs(y-s)>len/2+2.5)continue;
      const cross=Math.abs(u-x);
      if(cross<24&&Math.abs(y-s)>len/2-3.5||Math.abs(cross-22)<2.8)return "chalk";
      if(cross<18)return "tar";
    }
    if(a>92&&!(d<0&&b<173))return "border";
    return asphalt;
  }
  function forecourt(u,v){
    const a=Math.abs(v);
    const green=noise(u/56,v/54),seed=hash(u,v);
    const grass=green<.3?"leaf":green>.72||seed>.91?"turf":"lawn";
    if(u< -159||u>283||a>645)return {z:0,material:walk(u,v)};
    if(a<196&&u> -64)return {z:0,material:granite(u,v)};
    if(a<196){
      const gap=Math.abs(u+107);
      return {z:0,material:gap>32||a<36?"gravel":gap>25?"verge":grass};
    }
    // 方形の縁と斜めの小径を、東西に幅の違う二つの植え込みへつなぐ。
    const x=u-105,y=a-385,dist=Math.hypot(x,y);
    const margin=Math.min(u+142,267-u,a-210,625-a);
    const avenue=Math.min(Math.abs(y),Math.abs(x),Math.abs(x*.81-y*.65),Math.abs(x*.81+y*.65));
    let material=grass,z=0;
    if(margin<0)material=margin< -10?"shell":"gravel";
    else if(margin<6)material="rim";
    else if(dist<61){
      material=dist<29?"earth":dist<39?"hedge":dist<45?"rim":dist<51?"brick":"cream";
      z=dist<44?3.5:0;
    }else if(avenue<10||Math.abs(dist-68)<10)material=seed>.85?"cream":"gravel";
    else {
      const border=Math.min(margin-6,avenue-10,dist-78);
      z=border>2?3.5:0;
      material=border<6?"verge":border<10?"turf":grass;
    }
    return {z,material};
  }
  function sample(u,v){
    const along=rey.along(u,v),across=rey.across(u,v);
    const crossing=Math.abs(dragones.across(u,v))<41||Math.abs(sanJose.across(u,v))<42;
    if(along< -175){
      if(along< -250)return {z:0,material:walk(u,v)};
      return {z:0,material:Math.abs(u+212)>33?"rim":Math.abs(u+212)<2&&mod(v,43)<23?"chalk":"asphalt"};
    }
    if(along<283){
      if(crossing)return {z:0,material:Math.min(Math.abs(v-701),Math.abs(v+746))>37?"rim":"asphalt"};
      if(v>=742){
        const path=Math.abs(1.32*u+v-1228)<26||Math.abs(v-780)<15;
        return {z:path?0:3.5,material:path?"gravel":noise(u/41,v/76)>.44?"moss":"verge"};
      }
      return forecourt(u,v);
    }
    if(along<537){
      if(crossing)return {z:0,material:"asphalt"};
      return {z:0,material:pradoSurface(u,v)};
    }
    const west=Math.abs(zulueta.across(u,v));
    if(west<=44){
      const lane=west>39&&Math.abs(v)>174?"border":Math.abs(v)<60&&mod(u-1071,17.5)<8?"chalk":"asphalt";
      return {z:0,material:lane};
    }
    if(crossing)return {z:0,material:"street"};
    const north=-150+Math.min(32,Math.max(0,u-529)*.115);
    const south=187-Math.min(53,Math.max(0,u-650)*.16);
    const margin=Math.min(south-across,across-north);
    if(margin>0)return {z:0,material:margin<7?"grout":stones(u,v)};
    if(margin> -7)return {z:0,material:"rim"};
    if(margin> -13)return {z:0,material:"rose"};
    // 南側の柱廊の下は土色のタイル。縁石際の帯だけを明るく残す。
    if(west<54)return {z:0,material:"rim"};
    if(v>220&&v<343){
      if(v>327||v<229)return {z:0,material:"rosewood"};
      if(Math.abs(v-278)<5)return {z:0,material:"cream"};
      const block=Math.floor((u+v)/21)+Math.floor((u-v)/21);
      return {z:0,material:block&1?"shell":"gravel"};
    }
    if(v>356&&v<634&&u>686&&u<1044){
      const lawn=v>504&&u>845;
      return {z:0,material:lawn?"leaf":mod(v,35)<4?"tie":"clay"};
    }
    if(v< -325&&u>655&&u<1030&&v> -660){
      const path=u<682||u>1007||v< -620||v> -360;
      return {z:0,material:path?"rim":hash(Math.floor(u/11),Math.floor(v/14))>.7?"shade":"tie"};
    }
    return {z:0,material:walk(u,v)};
  }
  const terrain={
    base:"land",colors,color:colors.sidewalk,floorColor:colors.sidewalk,features:[],sample,
    walkableMaterials:new Set(["shell","pale","travertine","ochre","rose","sidewalk","tie","rim","border","dark",
      "street","asphalt","tar","chalk","yellow","cobble","warm","dove","grout"]),
    build(renderer,camera){
      return bakeRegionalSurface(renderer,camera,this,376,3,[.74,.85,.92,1,1.07,1.16,1.26]);
    }
  };

  // 旧車の車軸は長手の x 軸に直交する。正面は +x。
  function wheels(rear,front,y,r){
    const parts=[];
    for(const x of [rear,front])for(const s of [-1,1]){
      parts.push(oval(x,s*y,r,r,1.9,r,"charcoal"),
        oval(x,s*(y+1.27),r,r*.72,1,r*.72,"iv"),
        oval(x,s*(y+1.95),r,r*.46,.77,r*.46,"steel"));
    }
    return parts;
  }
  const menta=[
    box(0,0,6,25,9,4,"sea",3),oval(-18,0,8,9,9,4,"sea"),
    box(-4,0,10,15,8,3,"sea",2),box(-4,0,14,11,7.7,4,"deepTeal",2),
    oval(-4,0,17,12,8,3,"foam"),box(-4,0,17,10,7.9,1,"foam",1),
    rod(8,-7,11,5,-7,17,1,"sea"),rod(8,7,11,5,7,17,1,"sea"),
    box(-5,0,14,1,8,3,"steel"),
    box(16,0,9,9,7,2,"sea",2),box(16,0,11,8,.8,.7,"iv"),
    box(25,0,6,1,7,2,"charcoal"),box(26,0,5,1,8,.7,"steel"),
    box(26,0,7,1,7,.7,"steel"),box(0,0,8,22,9.5,.7,"foam"),
    box(-26,0,4,1.1,9,1,"steel"),box(26,0,4,1,9,1,"steel"),
    box(26,0,4,1.25,2.3,1,"gold"),
    oval(24,-7,9,2,1.8,1.8,"iv"),oval(24,7,9,2,1.8,1.8,"iv"),
    ...wheels(-16,16,9,3.6)
  ];
  const ruby=[
    box(-1,0,5,27,9,3,"red",2),box(-2,0,8,12,7,2,"ink"),
    box(-21,0,9,7,8,1.8,"red",1),box(17,0,9,11,9,2,"red",1.5),
    box(-3,0,9,9,7,1,"tea"),box(-10,0,11,1.7,7,3,"iv",1),
    box(-1,0,10,1.7,7,2.7,"iv",1),box(-14,0,11,3,7,1,"bronze"),
    rod(9,-8,10,5,-8,16,.85,"steel"),rod(9,8,10,5,8,16,.85,"steel"),
    rod(5,-8,16,5,8,16,.8,"iv"),box(7,0,13,1,7,2,"ice"),
    box(-1,-9,8,26,1.15,1.9,"red"),box(-1,9,8,26,1.15,1.9,"red"),
    box(0,0,6,26,10,.7,"iv"),box(28,0,6,1,9,2,"slate"),
    box(-28,0,4,1,9,1,"steel"),box(28,0,4,1,9,1,"steel"),
    oval(27,7,9,1.8,2,1.7,"iv"),oval(27,-7,9,1.8,2,1.7,"iv"),
    box(7,-3,14,1.4,2,1.4,"sun"),...wheels(-18,17,9,3.4)
  ];
  const almendron=[
    box(0,0,6,29,10,3.5,"pink",2),box(-2,0,11,13,8,4.2,"cobalt",2.2),
    box(-3,0,16,11,8,1.5,"iv",1.2),box(-5,0,13,.8,8,3,"pink"),
    box(-19,0,9,9,8,1,"pink"),box(20,0,9,10,9,1.4,"pink",1),
    box(29,0,6,1,8,2,"steel"),box(30,0,5,1,5,1,"charcoal"),
    box(19,0,11,6,.7,.7,"iv"),box(-29,0,4,1,10,1,"steel"),
    ...[-1,1].flatMap(s=>[
      rod(-28,s*9,13,-16,s*9,9,1.35,"pink"),rod(-27,s*10,10,15,s*10,7,1,"iv"),
      rod(-27,s*10,6,15,s*10,7,.7,"steel"),oval(-29,s*9,12,1.3,1.3,1.5,"red"),
      oval(29,s*8,8,1.8,2,1.35,"foam")]),...wheels(-19,18,10,3.5)
  ];
  const cielo=[
    box(1,0,6,25,9,4,"sky",2.6),box(-3,0,12,14,8,4,"deep",2),
    box(-3,0,16,12,8,1,"iv",1),box(-15,0,13,1,7,2,"iv"),
    box(-1,0,13,.7,8,2,"iv"),box(16,0,10,10,7,1.7,"sky"),
    box(1,0,8,23,9,.9,"ice"),box(25,0,5,1,9,2,"steel"),
    box(26,0,7,1,5,2,"slate"),oval(25,7,9,1.5,2,1.7,"iv"),oval(25,-7,9,1.5,2,1.7,"iv"),
    box(-25,0,4,1,9,1,"steel"),box(-4,0,18,2,3,1,"sun"),...wheels(-16,16,8.7,3.6)
  ];
  const naranja=[
    oval(0,0,7,25,10,5.5,"sun"),box(2,0,6,19,8,3,"sun"),
    oval(-6,0,12,13,8.5,6,"deepTeal"),oval(-7,0,16,10,7,3,"sun"),
    rod(-22,0,8,-11,0,14,4,"sun"),box(16,0,10,9,5,2,"sun",1.6),
    box(24,0,7,1,5,3,"deep"),box(24,0,4,2,8,.8,"steel"),box(-24,0,4,1,8,1,"steel"),
    oval(20,7,8,6,3,3,"sun"),oval(20,-7,8,6,3,3,"sun"),
    oval(24,-7,9,1.6,1.4,1.4,"iv"),oval(24,7,9,1.6,1.4,1.4,"iv"),
    ...wheels(-15,16,8.75,3.8)
  ];
  const cocheGris=[
    box(0,0,5,27,9,3,"steel",1),box(-8,0,11,18,8,4,"deepTeal"),
    box(-8,0,16,18,9,1,"sky",1),box(17,0,8,10,9,2,"sky",1),
    ...[-25,-15,-4,8].map(x=>box(x,0,12,1,8.4,4,"steel")),
    box(0,0,8,24,9,.7,"sky"),box(27,0,6,1,9,1.65,"bronze"),
    box(28,0,5,1,8,.7,"iv"),box(-27,0,4,1,9,1,"steel"),
    box(-10,-6,18,13,.6,1,"slate"),box(-10,6,18,13,.6,1,"slate"),
    ...wheels(-18,16,9,3.3)
  ];
  const bicitaxi=[
    ...[[-12,-8],[-12,8],[16,0]].flatMap(([x,y])=>[
      "r "+x+" "+y+" 6 5 1 y charcoal",rod(x-5,y,6,x+5,y,6,.55,"steel"),
      rod(x,y,1,x,y,11,.55,"steel")]),
    box(-9,0,9,7,8,1.6,"red"),box(-15,0,14,1,8,5,"redTile"),
    rod(-13,-8,9,-13,-8,23,1,"bronze"),rod(-13,8,9,-13,8,23,1,"bronze"),
    rod(-9,0,7,12,0,13,1.1,"sea"),rod(12,0,13,16,0,6,1.1,"sea"),
    rod(11,-4,14,11,4,14,.9,"steel"),rod(3,0,6,5,0,12,.9,"sea"),
    box(4,0,13,2,2,1,"bronze"),box(-8,0,24,10,11,1.4,"gold",1),
    box(1,0,23,2,11,1,"sun")
  ];

  // テニエンテ・レイ通り北側。石枠の角窓と木の回廊が東へ続く。
  function esquinaAzul(){
    const p=[
      box(0,-3,9,31,23,9,"clay"),box(0,0,20,32,26,1,"tan"),
      box(-2,-3,31,29,22,10,"sun"),box(0,-3,41,32,26,1,"iv"),
      box(0,-4,42,30,24,1,"clay"),box(-15,-16,46,14,10,4,"tan"),
      box(-15,-16,50,15,10,1,"redTile"),box(-14,-5,46,4,.8,3,"wood"),
      box(0,23,21,32,6,1.5,"cobalt"),box(-29,-2,21,4,30,1,"cobalt"),
      box(0,29,25,33,1,1,"sky"),box(-33,-2,25,1,31,1,"sky"),
      box(0,25,40,34,6,1.4,"cobalt"),box(-30,-2,40,4,32,1,"sky")
    ];
    for(const x of [-25,-12,0,12,25]){
      p.push(box(x,20,9,4,1.5,8,"iv"),box(x,21,8,3,1.2,7,"deepTeal"),
        box(x,19,30,3,1,7,"cobalt"),box(x,19,37,4,1,1,"iv"));
    }
    for(const x of [-31,-16,0,16,31])p.push(rod(x,29,22,x,29,40,1,"sky"),
      rod(x,25,21,x,20,15,1,"wood"));
    for(let x=-28;x<=28;x+=4)p.push(box(x,29,23,.63,.7,2,"cobalt"));
    for(const y of [-19,-5,10]){
      p.push(box(31,y,10,1.2,3,6,"deepTeal"),box(27,y,31,1.4,3.5,6.5,"cobalt"),
        box(28,y,24,1.5,4,.8,"iv"),box(-33,y,30,1,1,9,"sky"));
    }
    return p;
  }
  const tostadero=[
    box(0,-1,16,25,24,16,"tan"),box(0,24,4,25,1,4,"wood"),
    box(-9,24,9,9,1.5,9,"umber"),box(-9,26,17,10,1,1,"iv"),
    box(13,24,10,5,1.5,6,"deepTeal"),box(13,25,5,6,1.5,1,"sandstoneGray"),
    box(0,23,20,25,4,1,"iv"),box(0,23,32,26,3,1,"iv"),
    ...[-16,0,16].flatMap(x=>[box(x,24,25,4,1,4,"redTile"),box(x,25,25,.7,.8,4,"tan")]),
    box(0,-1,33,26,24,1,"clay"),
    box(2,-4,35,22,21,1,"tan"),box(0,-24,36,25,1,3,"iv"),
    box(24,3,36,1,20,3,"clay"),box(-24,3,36,1,20,3,"clay"),
    box(7,-14,40,10,8,4,"ash"),box(7,-14,44,11,9,1,"iv"),
    box(17,2,27,9,4,3,"void"),box(17,2,27,8,3,3,"umber"),
    box(-13,5,37,6,6,1,"wood"),taper(-13,5,38,6,5,5,1,"bronze"),
    taper(-13,5,44,1,5,4,1,"steel"),
    box(-10,26,15,13,2,1,"red"),
    ...[-20,-13,-6,1].map(x=>box(x,29,14,2,3,1,"iv"))
  ];
  function casaPatio(){
    const p=[
      box(0,-2,20,34,26,20,"apr"),box(0,-2,40,34,27,1,"iv"),
      box(0,0,31,18,11,14,"void"),box(0,-1,17,18,11,1,"moss"),
      box(-25,0,42,8,25,1,"redTile"),box(25,0,42,8,25,1,"clay"),
      box(0,23,17,34,3,1,"iv"),box(0,23,19,34,3,1,"tan"),
      box(0,26,34,33,4,1,"redTile"),box(0,27,21,32,4,1,"iv"),
      box(0,30,24,33,1,.7,"bronze"),box(33,-1,17,1.4,26,1,"iv"),
      box(-25,-13,46,8,13,4,"apr"),box(-25,-13,50,9,14,1,"iv"),
      box(-24,0,46,3,1,3,"umber")
    ];
    for(const x of [-26,-9,9,26]){
      p.push(box(x,24,7,5,1,7,"deepTeal"),oval(x,24,14,5,1.5,4,"deepTeal"),
        box(x,24,27,3.4,1,6.5,"wood"),box(x,25,27,.8,.9,6,"ash"),
        box(x,25,34,4,1,.9,"iv"),box(x,31,23,.8,1,2,"bronze"));
    }
    for(const y of [-19,-5,10]){
      p.push(box(34,y,10,1.1,3,5,"umber"),box(34,y,28,1.1,3,5,"deepTeal"),
        box(34,y,23,1.3,4,1,"tan"));
    }
    for(const x of [-32,-17,0,17,32])p.push(rod(x,29,21,x,29,34,.85,"iv"));
    return p;
  }
  const ventanasAltas=[
    box(0,-3,10,27,23,10,"sea"),box(0,20,14,27,1,1,"iv"),
    box(-12,21,9,7,1,8,"patina"),box(11,21,11,6,1,5,"ice"),
    box(0,1,21,27,26,1,"iv"),box(0,-3,35,27,22,13,"foam"),
    box(-10,20,34,5,1,9,"sea"),box(11,20,34,5,1,9,"sea"),
    box(-10,21,35,1,1,9,"iv"),box(11,21,35,1,1,9,"iv"),
    box(0,-3,49,28,23,1,"sea"),box(0,-3,51,29,24,1,"iv"),box(0,-5,52,25,20,1,"tan"),
    box(0,-4,54,1,21,2,"iv"),box(0,-10,57,15,10,3,"sea"),box(0,-10,60,16,11,1,"iv"),
    ...[-16,-3,10].map(y=>box(27,y,33,1.4,3,7,"deepTeal")),
    ...[-21,0,21].map(x=>box(x,25,10,2,2,10,"iv")),
    box(-10,23,23,9,4,1,"sea"),box(-10,27,27,9,1,1,"deepTeal"),
    box(11,23,23,9,4,1,"sea"),box(11,27,27,9,1,1,"deepTeal"),
    ...[-18,-3,3,18].map(x=>box(x,27,25,1,1,2,"deepTeal"))
  ];
  function zuluetaCorner(){
    const p=[box(0,-3,9,32,24,9,"tan"),box(0,0,18,33,27,1,"iv"),
      box(0,0,29,32,24,10,"clay"),box(0,0,40,33,25,1,"iv"),
      box(0,0,41,31,23,1,"redTile"),box(0,-21,45,31,2,3,"tan"),
      box(-12,-9,45,16,10,4,"iv"),box(-12,-9,49,17,11,1,"wood"),
      box(0,27,20,34,4,1,"tan"),box(32,-2,20,2,25,1,"tan"),
      box(0,30,24,34,.8,.8,"bronze"),box(34,-2,24,.8,30,.8,"bronze"),
      box(30,22,9,3,4,9,"iv"),box(0,27,37,34,4,1,"iv")];
    for(const x of [-25,-8,8,25]){
      p.push(box(x,21,6,5,1,6,"bronze"),oval(x,21,12,5,1.5,4,"bronze"),
        box(x,24,28,4,1,7,"deepTeal"),box(x,25,35,5,1,.8,"tan"),
        rod(x,30,20,x,30,24,.9,"bronze"));
    }
    for(const y of [-17,-2,13]){
      p.push(box(32,y,8,1,4,7,"patina"),box(32,y,28,1,4,6,"deepTeal"),
        box(33,y,35,1,5,1,"iv"),box(34,y,22,1,1,2,"bronze"));
    }
    for(const x of [-32,-15,0,15,32])p.push(box(x,29,28,1,1,8,"iv"));
    p.push(rod(17,-14,42,17,-14,56,.8,"bronze"),
      rod(11,-13,54,23,-15,54,.85,"steel"),rod(14,-11,57,21,-17,57,.8,"steel"));
    return p;
  }

  // 旧パサヘ。プラド通り側の柱廊は奥を透かし、残った外壁を中庭側の控えで支える。
  function galeriaPasaje(){
    const p=[
      box(0,5,10,33,5,10,"iv"),box(0,8,31,33,2.5,11,"tan"),
      box(0,5,21,33,8,1,"iv"),box(0,8,41,33,4,1,"iv"),
      box(0,8,44,33,3,1,"clay"),
      box(-32,0,22,1,11,22,"ash"),box(32,0,22,1,11,22,"ash")];
    for(const x of [-24,-8,8,24]){
      p.push(box(x,5,5,5.8,7,6,"void"),oval(x,5,11,5.9,8,6,"void"),
        box(x,8,30,3.8,5,7,"void"),box(x,8,38,5,4,1,"iv"),
        box(x,10,24,4,2,1,"iv"));
    }
    for(const x of [-30,0,30]){
      p.push(rod(x,4,35,x,-14,1,1.5,"wood"),box(x,-13,1,2.5,4,1,"steel"));
    }
    return p;
  }
  const patioLateral=[
    box(0,8,24,31,2,19,"iv"),box(0,8,4,31,3,4,"tan"),
    box(0,6,45,31,4,1,"iv"),box(0,6,21,31,6,1,"tan"),
    ...[-20,0,20].flatMap(x=>[
      box(x,8,6,7,5,7,"void"),oval(x,8,12,7,5,6,"void"),
      box(x,8,32,4,5,7,"void"),box(x,8,40,6,3,1.1,"tan")]),
    ...[-29,-10,10,29].flatMap(x=>[box(x,7,22,1.6,4,22,"iv"),
      rod(x,3,37,x,-10,1,1,"steel"),box(x,-9,1,2.5,3,1,"stoneShade")])
  ];
  function payret(){
    const p=[
      box(0,-3,26,32,25,26,"iv"),box(0,-3,51,33,26,1,"tan"),
      box(0,-3,53,34,27,1,"iv"),box(0,-3,55,30,23,1,"ash"),
      box(0,23,10,32,6,10,"iv"),box(0,24,20,32,7,1.5,"tan"),
      box(0,22,23,32,8,1,"iv"),box(0,24,42,33,4,1,"tan"),
      box(0,22,48,32,3,1,"iv"),box(0,29,15,19,4,1.7,"redTile"),
      box(0,32,16,18,1.3,.75,"gold")
    ];
    for(const x of [-22,0,22]){
      p.push(box(x,25,6,7,7,7,"void"),oval(x,25,11,7,6,6,"void"),
        box(x,17,7,6,1,7,"bronze"),box(x,23,32,4.5,1,7,"deep"),
        box(x,25,25,7,3,1.5,"iv"),box(x,25,39,6,3,1,"iv"));
    }
    for(const y of [-20,-5,10]){
      p.push(box(32,y,10,1,5,9,"deepTeal"),box(32,y,31,1,4,7,"slate"),
        box(33,y,24,2,5,1,"tan"),box(33,y,39,1,5,1,"iv"));
    }
    for(let j=0;j<7;j++)p.push(box(0,23,51+j,20-2.8*j,5,.6,"iv"));
    // 客席の大壁。外周の帯と縁の雨どいは反対側の角まで回る。
    p.push(oval(0,28,54,2,1,2,"slate"),
      box(0,-28,5,32,1,5,"sandstoneGray"),
      box(0,-29,10,33,1,1,"iv"),box(0,-28,21,33,1,1,"tan"),
      box(0,-28,39,33,1,1,"ash"),box(0,-29,46,33,1,1,"tan"),
      box(-18,-9,56,9,7,2,"tan"),box(-18,-9,58,10,8,1,"iv"));
    for(const x of [-29,-10,10,29]){
      p.push(box(x,-29,27,1.2,1.3,17,"ash"),
        box(x,-29,42,1.5,1.3,2,"iv"));
    }
    for(const x of [-29,29])p.push(rod(x,-30,1,x,-30,50,.9,"steel"));
    for(const x of [-20,0,20])p.push(box(x,-29,43,4,1,1.6,"sandstoneGray"));
    return p;
  }
  const elSolar=[
    box(0,-14,4,32,4,4,"sandstoneGray"),box(-28,3,8,4,18,8,"tan"),
    box(30,-3,6,3,15,6,"clay"),box(0,-11,16,32,2,1,"tan"),
    rod(-26,-11,16,27,-11,16,1,"wood"),rod(0,-13,2,0,-13,16,1.5,"sandstoneGray"),
    ...[-22,0,22].flatMap(x=>[rod(x,-10,15,x,17,2,1,"steel"),rod(x,18,1,x,17,15,1,"steel")]),
    rod(-26,18,15,26,18,15,1.3,"steel"),box(8,7,1,16,3,1,"wood")
  ];
  const patiosInteriores=[
    box(-15,0,15,17,25,15,"ash"),box(14,-18,8,16,7,8,"clay"),
    box(-15,0,31,18,26,1,"iv"),box(-15,-1,32,16,24,1,"tan"),
    box(-21,-15,35,7,9,3,"ash"),box(-21,-15,39,8,10,1,"steel"),
    box(-21,-4,35,3,1,3,"wood"),box(14,-18,17,16,7,1,"iv"),
    box(-18,25,8,5,1,8,"wood"),box(-5,25,18,2,1,5,"deepTeal"),
    ...[-17,-3,11].map(y=>box(2,y,20,1.3,4,5,"patina")),
    box(24,16,3,6,7,3,"wood"),box(12,14,2,5,7,2,"tan")
  ];
  const partagas=[
    box(0,0,21,34,19,21,"iv"),box(0,0,43,34,20,1,"redTile"),
    box(0,0,17,34,21,1,"clay"),box(0,0,29,34,20,1,"redTile"),
    ...[-28,-14,0,14,28].flatMap(x=>[
      box(x,20,8,3.4,1,7,"wood"),box(x,20,22,3.4,1,4.6,"patina"),
      box(x,20,35,3.4,1,4.6,"patina"),box(x,21,28,5,2,1,"clay")]),
    ...[-33,-21,-7,7,21,33].map(x=>box(x,20,21,1.5,1.5,21,"redTile")),
    box(0,18,45,13,2,2,"clay"),oval(0,18,47,6,2,4,"iv"),
    box(0,21,18,31,2,1,"bronze"),
    ...[-12,0,12].map(y=>box(-34,y,23,1,3,5,"deepTeal"))
  ];

  // 南街区。テニエンテ・レイに面する戸の反対側も、裏廊下と物干し場が中庭を囲む。
  function casaRosa(){
    const p=[
      box(0,-2,20,31,24,20,"pink"),box(0,-1,18,32,25,1,"iv"),box(0,-1,39,33,25,1,"iv"),
      box(0,-1,41,31,23,1,"clay"),box(0,-1,43,31,1,2,"iv"),
      box(0,-26,18,33,5,1,"iv"),box(0,-30,23,33,.8,.8,"bronze"),
      box(0,25,19,31,5,1,"iv"),box(-31,0,18,3,24,1,"iv"),
      box(-31,0,23,3,24,.7,"plum"),
      taper(21,15,0,41,12,12,1,"pink"),taper(21,15,38,2,13,13,1,"iv"),
      taper(21,15,41,3,12,11,1,"gum"),taper(21,15,44,1,12,12,1,"iv"),
      oval(21,15,45,9,9,3,"redTile")
    ];
    for(const x of [-24,-8,8,24]){
      p.push(box(x,-26,8,4.5,1,8,"deepTeal"),oval(x,-26,14,4.5,1.2,3,"patina"),
        box(x,-26,28,4.5,1,6.8,"cobalt"),box(x,-27,35,5.4,1.1,1,"iv"),
        box(x,-27,29,.7,1,6,"steel"),box(x,-30,21,.8,1,2,"bronze"));
    }
    for(const y of [-17,0,16]){
      p.push(box(-31,y,8,1,4,7,"umber"),box(-31,y,28,1,4,7,"deepTeal"),
        box(-32,y,35,1,5,1,"iv"),box(-33,y,21,.8,1,2,"plum"));
    }
    for(const x of [-24,-7,9])p.push(box(x,22,8,4,1,8,"deepTeal"),box(x,22,29,4,1,7,"cobalt"));
    p.push(box(21,27,27,4,1,7,"deepTeal"),box(33,15,27,1,4,7,"deepTeal"));
    return p;
  }
  const torreVerde=[
    box(0,-1,22,26,21,22,"sea"),box(0,1,17,27,24,1,"iv"),
    box(0,-2,44,27,23,1,"iv"),box(0,-2,45,25,21,1,"foam"),
    box(-12,0,51,11,15,6,"sea"),box(-12,0,58,12,16,1,"iv"),
    box(-12,-15,51,4,1,4,"deepTeal"),box(-23,0,51,1,5,4,"cobalt"),
    taper(12,5,46,7,6,6,1,"patina"),taper(12,5,53,1,6,5,1,"steel"),
    box(-9,21,8,5,1,8,"wood"),box(9,21,9,4,1,6,"cobalt"),
    box(0,-22,30,23,2,1,"foam"),box(-25,0,31,1,19,1,"iv"),
    ...[-17,0,17].flatMap(x=>[
      box(x,-22,8,4,1,7,"patina"),box(x,-22,24,4,1,5,"deepTeal"),
      box(x,-22,37,4,1,5,"cobalt"),box(x,-23,42,5,1,1,"iv"),
      box(x,20,33,4,1,7,"deepTeal"),box(x,21,25,5,1,1,"iv")]),
    ...[-13,2,14].map(y=>box(-26,y,25,1,3,5,"deepTeal")),
    box(0,-24,18,25,4,1,"iv"),box(0,-27,22,25,.8,1,"bronze"),
    ...[-24,-8,8,24].map(x=>box(x,-27,20,.8,.8,2,"bronze"))
  ];
  function azotea(){
    const p=[
      box(0,0,14,34,26,14,"sun"),box(0,-2,28,34,26,1,"iv"),
      box(0,0,29,33,24,1,"clay"),box(0,-25,31,34,1,2,"iv"),
      box(0,25,31,34,1,2,"iv"),box(-33,0,31,1,26,2,"iv"),
      box(33,0,31,1,26,2,"iv"),box(15,10,34,14,11,5,"tan"),
      box(15,10,40,15,12,1,"redTile"),box(13,-1,34,4,1,4,"wood"),
      box(-25,-8,32,6,12,2,"wood"),box(-25,-14,35,6,6,1,"ash"),
      box(-25,-8,37,6,6,1,"iv"),box(-25,0,39,6,5,1,"iv"),
      box(-25,9,40,6,5,1,"iv"),
      rod(-16,-18,30,-16,-18,42,.9,"wood"),rod(25,-18,30,25,-18,43,.8,"wood"),
      rod(-16,-18,42,25,-18,43,.65,"bronze"),
      box(-8,-18,39,4,1,3,"foam"),box(3,-18,40,3,1,2.5,"red"),
      box(15,-18,39,5,.8,3,"sky")
    ];
    for(const x of [-26,-9,9,26]){
      p.push(box(x,26,6,4,1,6,"wood"),box(x,26,20,3.7,1,5,"cobalt"),
        box(x,-26,7,4,1,7,"deepTeal"),box(x,-26,20,4,1,5,"wood"),
        box(x,-27,15,5,1,1,"iv"));
    }
    for(const y of [-16,0,16])p.push(box(-34,y,16,1,4,6,"patina"));
    return p;
  }
  function cascada(){
    const p=[
      box(0,0,23,30,23,23,"sky"),box(0,-2,15,31,23,1,"iv"),
      box(0,0,45,31,24,1,"ice"),box(0,0,47,29,22,1,"iv"),
      box(-8,6,51,13,15,4,"sky"),box(-8,6,55,14,16,1,"foam"),
      box(-8,10,58,8,10,2,"ice"),box(-8,10,60,9,10,1,"iv"),
      box(-8,-9,51,4,1,3,"cobalt"),box(-21,5,50,1,4,3,"deepTeal"),
      box(19,-8,50,6,8,2,"slate"),box(19,-8,52,6,8,1,"steel"),
      box(0,23,8,7,1,8,"cobalt"),box(0,-23,7,7,1,7,"bronze")
    ];
    for(const x of [-23,-9,6,21]){
      p.push(box(x,-23,24,3.8,1,6,"deepTeal"),box(x,-23,38,3.8,1,5,"slate"),
        box(x,23,31,4,1,9,"cobalt"),box(x,24,21,4.5,1,.95,"iv"));
    }
    for(const x of [-29,-16,-1,15,29])p.push(box(x,-24,23,1.2,1,24,"foam"));
    for(const y of [-15,0,15])p.push(box(-30,y,24,1,4,6,"cobalt"),box(-30,y,38,1,4,5,"slate"));
    p.push(box(0,-24,31,30,2,1,"iv"),box(-29,0,31,2,23,1,"iv"));
    return p;
  }
  const toldoVerde=[
    box(0,-1,13,25,20,13,"apr"),box(0,0,26,26,22,1,"iv"),
    box(0,0,28,25,21,1,"tan"),box(0,-17,30,24,4,2,"clay"),
    box(0,-20,34,24,1,2,"iv"),box(11,5,31,9,11,3,"clay"),
    box(11,5,35,10,12,1,"redTile"),box(11,-6,32,3,1,2,"wood"),
    box(0,19,7,6,1,7,"deepTeal"),box(-25,3,9,1,5,8,"wood"),
    box(-25,-10,18,1,4,4,"cobalt"),box(-25,10,18,1,3,4,"cobalt"),
    ...[-16,0,16].flatMap(x=>[box(x,-21,7,4.4,1,6,"deepTeal"),
      box(x,-21,19,4,1,4,"wood"),box(x,-22,24,5,1,1,"iv")]),
    box(0,-26,14,25,5,1,"sea"),box(0,-30,13,25,1,1.7,"deepTeal"),
    ...[-19,-7,5,17].map(x=>box(x,-26,15,2,5,.7,"foam"))
  ];
  function sociedad(){
    const p=[box(0,0,24,32,21,24,"iv"),box(0,0,48,33,22,1,"tan"),
      box(0,0,50,33,23,1,"iv"),box(0,-1,52,29,19,1,"slate"),
      box(0,23,18,32,5,1,"clay"),box(0,-23,18,32,4,1,"clay"),
      box(0,-23,33,33,4,1,"iv"),box(0,-26,37,33,1,.8,"bronze"),
      box(0,-24,46,33,2,1,"iv"),box(-17,2,56,11,15,4,"tan"),
      box(-17,2,60,12,16,1,"ash"),box(-17,-13,56,4,1.3,3,"umber"),
      box(8,4,54,9,9,2,"iv"),box(8,4,56,8,8,1,"steel")];
    for(const x of [-24,-8,8,24]){
      p.push(box(x,21,8,5,1.5,8,"wood"),box(x,21,25,5,1.5,6,"sea"),
        box(x,-21,7,5,1.5,7,"umber"),oval(x,-21,13,5,1,3,"umber"),
        box(x,-21,25,3.5,1,6,"sea"),box(x,-21,40,3.5,1,5,"deepTeal"),
        box(x,-22,31,5.5,1.5,1,"tan"),box(x,-26,35,1,1,2,"bronze"));
    }
    for(const x of [-31,-15,0,15,31])p.push(box(x,25,9,1.5,2,9,"tan"),box(x,-24,9,1.4,2,9,"tan"));
    for(const y of [-14,0,14]){
      p.push(box(32,y,26,1,4,6,"sea"),box(32,y,40,1,4,5,"patina"),
        box(33,y,19,1,5,1,"tan"));
    }
    return p;
  }
  const esquinaDragones=[
    box(0,-3,17,30,18,17,"lime"),box(0,-3,34,31,19,1,"iv"),
    box(0,-5,36,29,16,1,"wood"),box(0,17,16,31,6,1,"iv"),
    box(0,22,21,31,1,1,"deepTeal"),box(29,0,16,3,23,1,"iv"),
    box(31,1,21,1,23,1,"deepTeal"),box(0,18,32,32,6,1,"iv"),
    ...[-22,-7,7,22].flatMap(x=>[
      box(x,15,7,4,1,7,"deepTeal"),box(x,15,24,4,1,6,"patina"),box(x,22,19,1,1,2,"deepTeal")]),
    ...[-29,-15,0,15,29].map(x=>rod(x,22,0,x,22,32,1.15,"iv")),
    ...[-13,2,13].map(y=>box(30,y,22,1,3,6,"patina")),
    box(-18,-7,40,9,8,4,"tan"),box(-18,-7,45,10,9,1,"redTile")
  ];

  // ドラゴネス通りを渡った南角。古い外壁の高さを越えて上階が奥へ引っ込む。
  function saratoga(){
    const p=[box(0,0,20,33,24,20,"foam"),box(0,0,17,34,25,1,"iv"),
      box(0,0,31,34,25,1,"iv"),box(0,0,41,34,25,1,"iv"),
      box(0,-3,45,29,19,4,"sea"),box(0,-3,50,30,20,1,"iv"),
      box(0,-3,51,28,18,1,"tan"),box(-7,-6,52,15,7,1,"foam"),
      box(-7,-6,53,13,5,1,"sea"),box(-6,-6,53,9,3,1,"ice"),
      box(22,-4,54,5,13,2,"foam"),box(22,-4,56,6,14,1,"iv"),
      box(0,23,42,9,2,3,"iv"),oval(0,23,46,5,2,5,"foam"),
      oval(0,25,46,3,1,3,"bronze"),oval(0,26,46,2,1,2,"gold")];
    for(const x of [-27,-13,0,13,27]){
      p.push(box(x,-24,9,4,1,7,"deepTeal"),box(x,24,9,4,1,7,"deepTeal"),
        box(x,-24,24,3.5,1,5,"patina"),box(x,-24,36,3.5,1,4,"sea"),
        box(x,-25,31,5,2,1,"iv"),box(x,-27,34,5,.8,.8,"deepTeal"),
        box(x,-22,46,3,1,2,"deepTeal"));
    }
    for(const y of [-17,-6,6,17]){
      p.push(box(33,y,10,1,3,6,"patina"),box(33,y,23,1,3,5,"deepTeal"),
        box(33,y,36,1,3,4,"sea"),box(34,y,31,1,4,1,"iv"),
        box(29,y,46,1,3,2,"patina"));
    }
    for(const x of [-26,-13,0,12])p.push(rod(x,10,52,x,10,58,.8,"iv"));
    p.push(box(-7,10,59,21,5,1,"iv"),box(-7,13,60,21,1,1,"tan"));
    return p;
  }

  function teatroMarti(){
    const p=[box(0,-2,17,33,23,17,"tan"),box(0,0,4,34,25,4,"ash"),
      box(0,0,17,34,24,1,"iv"),box(0,0,28,34,24,1,"iv"),
      box(0,0,35,34,24,1,"iv"),box(0,0,38,33,23,2,"clay"),
      box(0,0,40,34,24,1,"iv")];
    for(const x of [-28,-19,-10,0,10,19,28]){
      p.push(box(x,22,8,3,1.5,7.5,"deepTeal"),oval(x,22,14,3,1.5,2,"deepTeal"),
        box(x,22,22,2.8,1.5,4,"patina"),box(x,22,31,2.8,1.5,2,"deepTeal"));
    }
    for(const y of [-16,-6,6,16]){
      p.push(box(33,y,8,1,3.5,7,"deepTeal"),box(33,y,22,1,3,4,"deepTeal"),
        box(33,y,31,1,3,2,"deepTeal"));
    }
    for(let dz=0;dz<10;dz++){
      const extent=19-2*dz;
      p.push(box(0,0,41+dz,extent,20,.6,"redTile"));
    }
    p.push(box(0,0,50,1,21,1,"clay"),
      box(0,25,15,15,5,1,"deepTeal"),box(0,30,15,15,1,1,"patina"),
      box(0,-13,47,15,8,6,"ash"),box(0,-13,53,16,9,1,"iv"),
      box(0,22,39,10,2,2,"iv"),oval(0,22,42,5,2,3,"iv"));
    return p;
  }
  const azulejos=[
    box(0,-1,20,32,23,20,"ice"),box(0,-1,41,33,24,1,"iv"),
    box(0,-2,42,31,21,1,"sea"),box(-13,6,46,17,10,4,"tan"),
    box(-13,6,50,17,11,1,"iv"),box(-12,-4,46,4,1,4,"wood"),
    ...[-22,0,22].flatMap(x=>[box(x,-24,7,5,1,7,"cobalt"),box(x,-24,26,4,1,8,"sky"),
      box(x,-25,34,6,2,1,"iv"),box(x,-24,18,7,3,1,"iv"),
      box(x,-27,22,6,1,1,"bronze"),box(x,22,10,5,1,9,"deepTeal")]),
    ...[-18,-4,10].map(y=>box(-32,y,24,1,3,6,"cobalt")),
    box(-31,-2,17,2,22,1,"iv"),box(20,6,46,7,7,4,"slate"),
    taper(20,6,50,2,7,6,1,"steel")
  ];
  const patioRojo=[
    box(0,-1,14,30,22,14,"redTile"),box(0,-1,28,32,24,1,"iv"),
    box(0,-1,29,28,19,1,"clay"),box(-17,9,33,10,9,4,"apr"),
    box(-17,9,38,11,9,1,"redTile"),box(-16,0,33,4,1,4,"umber"),
    box(0,-24,14,32,3,1,"iv"),box(0,-26,18,32,1,1,"patina"),
    ...[-22,-8,7,22].flatMap(x=>[box(x,-23,6,4,1,6,"deepTeal"),
      box(x,-23,21,4,1,5,"foam"),box(x,-26,16,1,1,2,"patina"),box(x,21,10,4,1,8,"wood")]),
    ...[-14,2,14].map(y=>box(-30,y,19,1,4,5,"sky"))
  ];
  const casaLila=[
    box(0,0,20,29,24,20,"lil"),box(0,-1,41,30,24,1,"iv"),
    box(0,-2,42,27,20,1,"slate"),box(0,-24,17,30,3,1,"ice"),
    box(0,-25,34,30,2,1,"iv"),box(-27,0,34,3,24,1,"iv"),
    ...[-21,-7,7,21].flatMap(x=>[box(x,-24,7,4,1,6,"wood"),
      box(x,-24,26,4,1,6,"plum"),box(x,24,10,4,1,8,"cobalt")]),
    box(15,11,48,10,9,6,"ash"),box(15,11,54,11,10,1,"iv"),
    box(15,2,48,3,1,4,"cobalt"),box(-29,-10,28,1,5,6,"plum"),
    box(-29,10,28,1,5,6,"plum")
  ];
  const taberna=[
    box(0,-1,16,33,20,16,"clay"),box(0,0,32,34,21,1,"iv"),
    box(0,-4,34,32,17,1,"tan"),box(0,-1,15,34,23,1,"iv"),
    ...[-24,-8,8,24].flatMap(x=>[
      box(x,19,7,5,1,7,"umber"),box(x,19,24,4,1,6,"deepTeal"),
      box(x,-21,7,5,1,7,"wood"),box(x,-21,24,4,1,6,"patina")]),
    box(0,22,28,34,4,1,"redTile"),box(-12,-7,38,12,9,4,"tan"),
    box(-12,-7,42,13,10,1,"redTile"),
    box(33,8,21,1,4,6,"deepTeal"),box(33,-8,21,1,4,6,"deepTeal")
  ];

  // ダイオウヤシの羽状葉。芯から一度立ち上がった葉軸の両側に小葉を下げる。
  function penca(x,y,z,dx,dy,lift,drop){
    const cx=x+dx*.51,cy=y+dy*.51,cz=z+lift;
    const p=[rod(x,y,z,cx,cy,cz,1.5,"lime"),
      rod(cx,cy,cz,x+dx,y+dy,z-drop,1.2,"moss")];
    for(const [f,width,fall] of [[.28,.095,3],[.49,.16,5],[.68,.14,6],[.82,.095,5]]){
      const a=x+dx*f,b=y+dy*f,c=z+(f<.5?lift*f*2:lift-(lift+drop)*(f-.5)*2);
      for(const s of [-1,1]){
        p.push(rod(a,b,c,a+dx*.14-dy*width*s,b+dy*.14+dx*width*s,c-fall,1.45,
          s===1&&f<.68?"lime":"moss"));
      }
    }
    return p;
  }
  const palmaReal=[
    taper(0,0,0,8,3.8,2.5,1,"sandstoneGray"),
    taper(0,0,7,12,2.5,3.1,1,"ash"),taper(0,0,19,16,3.1,2.1,1,"ash"),
    taper(0,0,35,13,2.7,2.3,1,"moss"),oval(0,0,46,4,4,3,"moss"),
    ...[[26,7,3,11],[5,23,6,9],[-17,17,5,8],[-26,-4,4,10],[12,-21,5,10],
      [22,-10,7,3],[-10,-24,6,7],[13,15,10,0],[-17,6,9,0],[-3,-12,10,-9]].flatMap(a=>penca(0,0,46,...a))
  ];
  const palmaJoven=[
    rod(-3,0,0,1,0,18,2.2,"tan"),rod(1,0,18,3,1,30,2,"moss"),
    ...[[21,1,5,5],[4,19,7,6],[-14,11,4,7],[-16,-8,6,0],
      [6,-18,7,4],[-5,7,11,-4],[13,11,8,0]].flatMap(a=>penca(3,1,30,...a))
  ];
  const palmaAire=[
    rod(0,0,0,-4,0,18,3,"ash"),rod(-4,0,18,-5,-2,31,2.5,"ash"),
    rod(-5,-2,31,-4,-2,43,2.2,"moss"),
    ...[[-24,7,2,10],[-16,18,6,7],[11,19,5,6],[20,-4,6,2],
      [-7,-23,6,10],[13,-19,10,5],[-14,-6,9,-4],[-3,13,9,0]].flatMap(a=>penca(-4,-2,42,...a))
  ];
  const jardinCanas=[
    oval(0,0,1,28,16,2,"moss"),
    ...[[-18,-4,8,"red"],[-9,4,11,"sun"],[-4,-8,9,"red"],[6,3,9,"red"],[13,-4,13,"sun"],
      [21,2,8,"red"]].flatMap(([x,y,z,c])=>[
        rod(x,y,1,x+1,y,z,1,"moss"),oval(x-3,y,5,4,3,4,"lime"),
        oval(x+3,y+2,4,4,2,3,"moss"),oval(x,y,z,3,2.5,3,c)])
  ];
  const lantana=[
    oval(-11,0,4,13,10,5,"moss"),oval(9,4,5,12,10,6,"lime"),oval(-4,-6,5,13,9,5,"moss"),
    oval(-14,2,8,4,3,2,"plum"),oval(-7,-7,8,4,4,3,"lil"),
    oval(6,0,10,4,3,3,"plum"),oval(13,5,8,4,5,3,"lil")
  ];
  const adelfas=[
    rod(-9,0,0,-11,-2,11,1.8,"wood"),rod(10,2,0,13,4,10,1.5,"wood"),
    oval(-11,-1,12,10,10,8,"moss"),oval(0,-3,9,12,10,9,"lime"),
    oval(12,3,11,11,9,8,"moss"),oval(-12,3,17,4,4,2.6,"pink"),
    oval(8,6,16,4,3,3,"gum"),oval(17,-1,13,3,4,3,"pink")
  ];
  const solDePatio=[
    rod(0,0,0,1,1,21,3,"wood"),rod(0,0,12,-17,0,29,1.8,"wood"),
    rod(0,0,16,13,6,28,2,"wood"),oval(-15,-4,30,14,15,10,"moss"),
    oval(13,4,28,17,15,10,"moss"),oval(0,-6,34,16,18,10,"lime"),
    oval(-13,9,31,13,11,9,"lime"),oval(4,8,34,13,10,7,"moss")
  ];
  const farola=[
    taper(0,0,0,3,4,3.5,1,"bronze"),taper(0,0,3,10,2.7,1.4,1,"patina"),
    rod(0,0,12,0,0,37,1.35,"bronze"),taper(0,0,35,3,2,4,1,"bronze"),
    oval(0,0,41,3.7,3.7,4.8,"iv"),taper(0,0,45,2,2,0,1,"bronze"),
    ...[-1,1].flatMap(s=>[rod(0,0,26,8*s,0,31,1,"bronze"),
      rod(s*8,0,31,s*8,0,34,1.2,"patina"),oval(s*8,0,36,2.8,2.8,3.5,"foam")])
  ];
  const jardinBanco=[
    box(0,0,6,16,5,1.3,"wood"),box(0,-4,11,16,1,4,"tea"),
    ...[-13,13].flatMap(x=>[rod(x,-3,0,x,-3,13,1.2,"patina"),
      rod(x,3,0,x,3,8,1.1,"bronze"),rod(x,-3,9,x,3,9,1,"bronze")])
  ];
  const semaforo=[
    box(0,0,2,3,3,2,"sandstoneGray"),rod(0,0,4,0,0,26,1.5,"bronze"),
    box(0,0,28,3.5,3,8.5,"bronze",1),
    oval(0,3,33,1.9,1.2,1.9,"red"),oval(0,3,28,1.9,1.2,1.9,"umber"),
    oval(0,3,23,1.9,1.2,1.9,"deepTeal"),box(0,2,37,4,4,1,"bronze")
  ];
  const puestoFruta=[
    box(0,0,6,14,7,6,"wood"),box(0,0,11,15,8,1,"iv"),
    box(-7,0,13,5,6,1,"sun"),box(7,0,13,5,6,1,"lime"),
    rod(-13,5,11,-13,5,22,1,"steel"),rod(13,5,11,13,5,22,1,"steel"),
    box(0,1,23,17,10,1,"sun"),box(0,-8,22,17,1,2,"sun"),
    ...[-11,-1,9].map(x=>box(x,1,23,2.4,10,1.1,"iv"))
  ];

  const fort=capitolio();
  registerRegionalField(withJapanFortEntrance({
    country:"latam",id:27,place:"キューバ",
    name:"ハバナのカピトリオとプラド通り",
    site:"ハバナ旧市街・プラド通りとテニエンテ・レイ通りの交差点",
    landmark:"カピトリオ（国会議事堂）",
    description:"国会議事堂の金色のドームは、細い路地からも見えるハバナの目印。大階段の下にはヤシの庭が広がり、プラド通りには丸いライトのクラシックカーが並んでいる。",
    sources:[
      ["CSIC「La construcción del Capitolio」図8｜平面図と議場の骨組み","https://informesdelaconstruccion.revistas.csic.es/index.php/informesdelaconstruccion/article/download/5983/7225/14136#page=9"],
      ["セビリア大学所蔵資料｜上空から見た両翼と前庭","https://idus.us.es/server/api/core/bitstreams/a7146f76-c4b1-4f17-a4f8-36f13d4d0fe5/content#page=18"],
      ["Palabra Nueva｜カピトリオの寸法・植栽計画","https://www.palabranueva.net/wp-content/uploads/2019/04/palabra-nueva-80-y-81-1999-10-y11.pdf#page=35"],
      ["Buen Viaje a Cuba｜見学順路と大階段からの入口","https://www.buenviajeacuba.com/media/revistas/BV2_2018.pdf#page=25"],
      ["National Capitol of Cuba｜正面の彫像の左右と二重の列柱","https://en.wikipedia.org/wiki/National_Capitol_of_Cuba"],
      ["Granma 2019年8月31日号｜金のドームの修復","https://www.granma.cu/file/pdf/2019/08/31/G_2019083109.pdf#page=2"],
      ["Más Cuba｜頂塔・扉の金具と正面の街灯","https://www.revistamascuba.com/wp-content/uploads/2024/06/REVISTA-FitCuba-23.pdf#page=3"],
      ["Cuba Travel『La Habana』｜旧市街案内図とプラド通り","https://www.cuba.travel/Portals/0/Publicaciones/Destinations/Habana/Gu%C3%ADa%20gratis%20para%20viajar%20a%20La%20Habana%202020.pdf?ver=VRkIdZnzlvq-tZ-VIEacUw%3D%3D#page=24"],
      ["Wikimedia Commons「Calle Brasil」｜大階段正面に延びる旧市街の道","https://commons.wikimedia.org/wiki/File%3ACalle_Brasil._Habana_Vieja%2C_La_Habana%2C_Cuba._Agosto_de_2016_01.jpg"],
      ["OpenAlfa「Brasil (Teniente Rey)」｜街路と交差点の地図","https://cuba-streets.openalfa.com/streets/brasil-teniente-rey-la-habana-vieja-havana"],
      ["Fotos de La Habana｜旧パサヘと北街区の範囲","https://fotosdlahabana.com/hotel-pasaje-para-mirar-el-capitolio/"],
      ["elTOQUE｜2019年の旧パサヘの外壁と内側の解体","https://eltoque.com/kid-chocolate-demolicion-hotel-cuba/"],
      ["Revista del Colegio de Arquitectos｜パイレ劇場の街角の写真","https://sos-de-fra-1.exo.io/patria-libros/books/Revista_del_Colegio_de_Arquitectos_196/1951_Ano_19-No.221.pdf#page=37"],
      ["Mapcarta「Los Nardos」｜南街区の飲食店の位置","https://mapcarta.com/es/N1037069389"],
      ["ブエノスアイレス市文化遺産資料｜マルティ劇場の外周と屋根","https://buenosaires.gob.ar/sites/default/files/media/document/2017/08/23/7423dc6be8b67ceda83e9a95a5fb4d5b8af73d39.pdf#page=14"],
      ["Bookmarks「Modern Cuba」｜大通りと向かいの連続した柱廊","https://www.bookmarksmagazine.com/uploads/1/2/3/6/123678800/moderncuba-20150708m.pdf#page=1"],
      ["Crowley『Connections』｜旧市街から見た石畳と左右の建物","https://www.crowley.com/wp-content/uploads/2018/10/Crowley-Magazine-Connections-Issue-2-2008.pdf#page=18"],
      ["Rafael López Guzmán「No solo columnas」｜テニエンテ・レイ通りの角家","https://www.in-cubadora.com/wp-content/uploads/2022/11/No_solo_Columnas_Reflexiones_sobre_la_a.pdf#page=10"],
      ["Rödl & Partner『Investitionsführer Kuba』｜ミント色のセダンと輪タク","https://www.lateinamerikaverein.de/fileadmin/LAV/2016/investitionsfuehrer-kuba-roedl-partner.pdf#page=12"],
      ["Havana Live 2017年11月号｜屋根を下ろした赤いタクシー","https://www.rierastudioart.com/gallery/No02_Havana-Live_Nov2017.pdf#page=1"],
      ["AICS La Habana｜中央公園側の高所から見た車列","https://lavana.aics.gov.it/wp-content/uploads/2026/03/Informe-ESPANOL-completo-2_compressed.pdf#page=15"],
      ["Herencia「Partagás y Cifuentes」｜西の通りに面した工場の意匠","https://herenciaculturalcubana.org/wp-content/uploads/2021/09/Herencia22.2-web-update-1.pdf#page=10"],
      ["Fotos de La Habana｜プラド通りとドラゴネス通りの南角","https://fotosdlahabana.com/hotel-saratoga-aires-libres-en-el-prado/"],
      ["Spear’s 2019年3月号｜サラトガの外壁と屋上テラス","https://static1.squarespace.com/static/5d3188af88234b0001bb6f10/t/649adb21849c9617e2fb2745/1687870255441/Review%3A%2BThe%2BHotel%2BSaratoga%2C%2BHavana%2BI%2BSpear%27s%2BMagazine.pdf#page=1"]
    ],
    terrain,fort,fortScale,
    build(art,{renderer,model,sceneryFrame}){
      const ground=terrain.build(renderer,art.camera);
      const scene=createFieldScenery(ground,sceneryFrame,terrain.color,art.camera.pitch);
      const volume=renderer.sculpt(fort.join(";"),1,1,{radius:80,height:78});
      const building=document.createElement("canvas");
      renderer.drawStack(building,volume,heading);
      const put=(label,u,v,s,a=0)=>scene.place(label,u,v,s,heading+a);
      function lot(road,label,parts,t,d,s){
        model(label,parts);
        put(label,...road.lot(t,d,s));
      }

      // プラド通り北東角からスルエタ通りへ。張り出す木の回廊は角にだけ回す。
      lot(rey,"mirador-azul",esquinaAzul(),594,-279,1.7);
      lot(rey,"tostadero",tostadero,695,-277,1.66);
      lot(rey,"casa-patio",casaPatio(),795,-276,1.61);
      lot(rey,"ventanas-altas",ventanasAltas,896,-268,1.54);
      lot(rey,"esquina-zulueta",zuluetaCorner(),997,-268,1.69);
      lot(prado,"portales-del-pasaje",galeriaPasaje(),-392,-161,1.64);
      lot(prado,"galeria-lateral",patioLateral,-504,-161,1.76);
      lot(prado,"cine-payret",payret(),-622,-188,1.78);
      lot(zulueta,"patios-interiores",patiosInteriores,-449,106,1.55);
      model("solar-del-pasaje",elSolar);
      put("solar-del-pasaje",704,-398,1.68,90);
      model("muro-de-carga",[
        box(0,0,8,34,3,8,"sandstoneGray"),box(-22,8,11,5,10,11,"tan"),
        box(25,4,14,3,9,14,"clay"),box(0,-1,17,34,4,1,"ash"),
        rod(-18,3,14,5,18,1,1.2,"steel"),rod(25,5,25,17,21,0,1.2,"wood")
      ]);
      put("muro-de-carga",824,-458,1.62,90);
      model("vigas-pasaje",[
        box(-3,0,3,25,9,3,"wood"),box(0,0,7,24,6,1,"tan"),
        box(0,16,3,31,5,2,"steel"),rod(-19,7,10,22,7,10,1,"steel"),
        rod(-24,0,8,17,0,8,1.2,"tan")
      ]);
      put("vigas-pasaje",687,-534,1.28,90);

      // 南の住宅の背後に食堂とマルティ劇場の庭を通す。
      lot(rey,"casa-rosa",casaRosa(),595,414,1.68);
      lot(rey,"torre-verde",torreVerde,697,408,1.6);
      lot(rey,"azotea",azotea(),802,411,1.64);
      lot(rey,"cascada",cascada(),914,409,1.64);
      lot(rey,"toldo-verde",toldoVerde,1012,393,1.65);
      lot(prado,"sociedad-asturiana",sociedad(),527,-187,1.66);
      lot(dragones,"esquina-dragones",esquinaDragones,597,-78,1.52);
      lot(dragones,"teatro-marti",teatroMarti(),974,-111,2.04);
      lot(prado,"saratoga",saratoga(),894,-267,1.83);
      model("partagas",partagas);
      put("partagas",-287,39,1.58);
      lot(rey,"azulejos",azulejos,1233,281,1.65);
      lot(rey,"patio-rojo",patioRojo,1340,264,1.58);
      lot(rey,"casa-lila",casaLila,1437,253,1.57);
      lot(rey,"taberna",taberna,1232,-223,1.68);

      model("menta",menta);
      model("rubí",ruby);
      model("almendrón",almendron);
      model("cielo",cielo);
      model("naranja",naranja);
      model("coche-gris",cocheGris);
      for(const [u,v,,name,scale] of parking)
        put(name,u,v,scale,prado.across(u,v)>0?180:0);
      model("bicitaxi",bicitaxi);
      put("bicitaxi",742,-211,1.11,90);
      model("puesto-fruta",puestoFruta);
      put("puesto-fruta",865,-209,1.22,90);
      model("semaforo",semaforo);
      put("semaforo",520,-216,1.09,90);
      put("semaforo",298,290,1.14,-90);

      model("palma-real",palmaReal);
      model("palma-joven",palmaJoven);
      model("palma-del-aire",palmaAire);
      model("cannas",jardinCanas);
      model("adelfas",adelfas);
      model("lantana",lantana);
      model("copa-del-patio",solDePatio);
      model("farola",farola);
      model("banco",jardinBanco);
      put("palma-real",-109,135,1.32,21);
      put("palma-joven",-92,77,1.14,79);
      put("palma-del-aire",-128,-80,1.06,15);
      put("palma-real",18,307,1.44,130);
      put("palma-joven",32,436,1.16,-57);
      put("palma-del-aire",192,464,1.53,28);
      put("palma-joven",178,556,1.33,112);
      put("palma-real",187,-248,1.15,80);
      put("palma-del-aire",234,-337,1.11,-20);
      put("palma-joven",26,-274,1.13,59);
      put("cannas",105,385,1.07,15);
      put("cannas",105,-385,1.09,103);
      put("lantana",153,269,1.16,-12);
      put("lantana",223,-284,1.11,22);
      put("lantana",-109,-155,.84,-40);
      put("adelfas",18,237,1.2,88);
      put("adelfas",130,525,1.18,102);
      put("adelfas",201,313,.94,-20);
      put("adelfas",74,-261,1.03,-12);
      put("banco",94,239,1.21,-90);
      put("banco",229,394,1.12,90);
      put("banco",138,-215,1.04,90);
      put("farola",292,-229,1.17);
      put("farola",291,-468,1.16);
      put("farola",292,423,1.22);
      put("farola",292,614,1.19);
      put("farola",521,358,1.14,180);
      put("farola",522,598,1.16,180);
      put("farola",1055,318,1.09,90);
      put("farola",1055,-216,1.11,90);
      put("banco",626,-207,1.08,90);
      put("copa-del-patio",703,548,1.37,-10);
      put("palma-del-aire",849,582,1.27,16);
      put("adelfas",776,541,1.29,-18);
      put("lantana",860,627,1.14,20);
      put("copa-del-patio",240,830,1.66,28);
      put("palma-real",203,782,1.21,-98);
      put("palma-joven",262,957,1.08,-37);

      return {...scene,name:this.name,description:this.description,terrain:ground,
        drawEnemyFort(ctx,x,y,scale){
          let canvas=building;
          if(ctx.fortCut){
            canvas=document.createElement("canvas");
            renderer.drawStack(canvas,volume,heading,{removeBottom:Math.floor(volume.count*ctx.fortCut.progress)});
            ctx.fortCut.stamped=true;
          }
          const s=scale*fortScale;
          ctx.drawImage(canvas,Math.round(x-volume.frameHalf*s),Math.round(y-volume.floor*s),
            Math.round(canvas.width*s),Math.round(canvas.height*s));
        }
      };
    }
  },30*fortScale+4));
})();
