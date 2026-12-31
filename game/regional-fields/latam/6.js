"use strict";

(() => {
  const {box,rod,oval,taper}=fieldShapes;
  // 扉の手前から石床の縁までを含め、主線の次の一歩を空ける。
  const heading=battleArt.camera.heading,fortScale=1.52,threshold=29.5;
  const {hash}=createFieldTerrainGrid();
  const colors={
    basalt:"#aaa69f",ashlar:"#b2aca1",pearl:"#bdb7ab",joint:"#9d9994",rim:"#d3c8b7",
    lip:"#e1d3bc",stone:"#8c898a",slab:"#998f89",shadow:"#756f76",quarry:"#b8aa9a",
    road:"#777882",kerb:"#c7bdb2",chalk:"#e8dac2",tile:"#b87c68",terra:"#cd977a",
    loam:"#b49b78",walk:"#d5b993",lawn:"#819956",myrtle:"#668468",mortar:"#93887f"
  };

  // 西の段丘とクエンカ通り。宅地の段と横丁の踏面を別々に刻む。
  function paving(u,v){
    const row=Math.floor(v/14),col=Math.floor((u+(row&1)*12.25)/24.5);
    const stone=hash(col,row);
    if(stone>.7&&(v+1400)%14<3.5)return "joint";
    return stone>.8?"pearl":stone<.29?"basalt":"ashlar";
  }
  function sample(u,v){
    let z=0, material=paving(u,v);
    const across=Math.abs(v), g=hash(Math.floor(u/10.5),Math.floor(v/10.5));
    if(u< -60){
      const climb=-60-u;
      const alley=Math.abs(v-150)<26||Math.abs(v-368)<20||Math.abs(v+94)<20;
      z=3.5*(alley?Math.min(19,Math.floor(climb/14)):climb<120?5:climb<240?13:19);
      material=alley?(Math.floor(climb/14)%2?"stone":"quarry"):
        climb%120<8?"shadow":climb%120<17?"rim":g<.6?"loam":"quarry";
      if(v>236&&v<313&&climb>136)material=g>.43?"myrtle":"lawn";
    }else if(u<75&&across>90){
      material=g>.36?"quarry":"slab";
    }
    if(u>=-60&&u<=950&&v< -480){
      z=v< -664?35:v< -542?17.5:0;
      material=v> -538?(v> -530&&v< -493?"slab":"rim"):g>.35?"terra":"loam";
      if(Math.abs(u-657)<20){
        z=Math.min(35,3.5*Math.max(0,Math.floor((-v-525)/18)));
        material=z%7===0?"quarry":"rim";
      }
    }
    if(v>352&&u>=-60){
      const cuenca=Math.abs(u-226),lane=Math.abs(u-661);
      material=g>.43?"terra":"loam";
      if(v>625){
        z=v<765?14:31.5;
        if(v<644||v>=765&&v<780)material="mortar";
        if(v>702&&v<746)material=g>.25?"lawn":"myrtle";
      }
      if(cuenca<31||lane<26){
        z=3.5*Math.max(0,Math.min(9,Math.floor((v-589)/21)));
        material=cuenca>21&&lane>16?"rim":(Math.floor(v/21)&1)?"slab":"quarry";
      }
      if(u>342&&u<478&&v>490&&v<624){
        const x=u-410,y=v-562,r=Math.hypot(x,y);
        material=r<23||Math.min(Math.abs(x),Math.abs(y))<10||r>64?"walk":g>.38?"lawn":"myrtle";
      }
    }
    // 旧市街の南北の通りを、広場を挟んで東のベナルカサル通りまで通す。
    if(u>=195&&u<1010&&v>=285&&v<363){
      material=v<294||v>352?"rim":v<302||v>344?"mortar":g>.46?"quarry":"slab";
      if(u>205&&u<248||u>636&&u<686)material="quarry";
    }
    if(u>416&&u<1010&&v< -266&&v>=-344)
      material=v> -277||v< -334?"kerb":v> -285||v< -326?"joint":g>.5?"slab":"quarry";

    // 前庭中央の階段は、上半と下半で段鼻が逆を向く。
    if(u>=56&&u<289&&across<340){
      const x=u-191,r=Math.hypot(x,v);
      if(x<=0)material=(Math.floor((v+385)/28)&1)?"slab":"quarry";
      if(across>92&&Math.abs(x)<13)material=x< -6?"lip":x<4?"stone":"shadow";
      if(r<95){
        const band=(r+2)%17.5;
        material=r>90?"shadow":r>84?"lip":r<14?"rim":
          x<0?(band<4.5?"shadow":band>12?"lip":"quarry"):(band<4.5?"lip":band>12?"stone":"basalt");
        if(Math.abs(x)<4)material=x<0?"stone":"rim";
      }
      if(u>59&&u<98&&across<55)material=u>90?"stone":"rim";
    }
    // 両端の踊り場から、直線の石段で広場に下りる。
    if(u>=-60&&u<191&&across>=200&&across<360){
      if(across<253)z=Math.floor((across-200)/10.5)*3.5;
      else if(across<=300)z=17.5;
      else z=Math.max(0,17.5-3.5*Math.ceil((across-300)/11));
      material=across<253||across>300?(z%7===0?"quarry":"rim"):g>.7?"basalt":"quarry";
    }
    if(u>=55&&u<191&&across<164&&across>145)material="stone";
    if(u>245&&u<918&&v>= -265&&v<285){
      const edge=Math.min(918-u,v+265,285-v);
      if(edge<8)material="stone";
      else if(edge<19)material="rim";
      else if(edge<24)material="joint";
      else if(u>305&&u<869&&Math.abs(v-7)<226){
        const frame=Math.min(u-305,869-u,226-Math.abs(v-7));
        if(frame<5)material="joint";
        else if(frame<11)material="pearl";
      }
    }
    if(u>922&&!(u<1010&&(v>=285&&v<363||v< -266&&v>=-344))){
      material=g>.48?"quarry":"kerb";
      const westWalk=Math.abs(u-1041);
      if(westWalk<=32){
        material=westWalk>26?"shadow":"road";
        if(Math.abs(u-1041)<2.5&&Math.floor(v/23)%2===0)material="chalk";
        if((Math.abs(v-312)<19||Math.abs(v+301)<19||across<25)&&Math.floor((u-1012)/7)%2===0)material="chalk";
      }else if(westWalk<41)material="rim";
      if(u>1107){
        material=g>.4?"terra":"loam";
        if(v> -323&&v< -286||v>297&&v<342)material=g>.5?"slab":"quarry";
        if(u>1208&&u<1325&&v> -57&&v<54)material=g>.4?"lawn":"myrtle";
      }
    }
    // 修道院の四分庭。中央水盤から放射する小道は四辺の回廊に突き当たる。
    if(u>=202&&u<429&&v>=-429&&v<=-200){
      const x=u-315,y=v+314,r=Math.hypot(x,y);
      material=g>.51?"tile":"terra";
      if(Math.abs(x)<77&&Math.abs(y)<73){
        material=Math.min(Math.abs(x),Math.abs(y))<8||r<30?"walk":
          Math.min(Math.abs(x),Math.abs(y))<12||r<34?"rim":g>.44?"myrtle":"lawn";
      }
    }
    return {z,material};
  }
  const terrain={
    base:"land",color:colors.basalt,floorColor:colors.basalt,colors,
    walkableMaterials:new Set(["basalt","ashlar","pearl","joint","rim","lip","stone","slab","shadow","quarry","kerb"]),
    features:[],sample,isWater:()=>false,
    build(renderer,camera){return bakeRegionalSurface(renderer,camera,this,393,3,[.73,.83,.92,1,1.08,1.17,1.28]);}
  };

  // 屋根の棟と軒には丸瓦を重ね、両面の軒下に影を残す。
  function roof(p,x,y,z,w,d,h,tile="redTile"){
    p.push(box(x,y,z-1,w,d,1,"umber"));
    for(let i=0;i<=h;i++)p.push(box(x,y,z+i,w,Math.max(1,d*(1-i/(h+.1))),.52,tile));
    p.push(rod(x-w,y,z+h+1,x+w,y,z+h+1,1.05,"clay"));
  }
  function arch(p,x,y,b,spring,r,d,m){
    p.push(box(x,y,(b+spring)/2,r,d,(spring-b)/2,m),oval(x,y,spring,r,d+.6,r,m));
  }
  function balcony(p,x,y,z,w,dir=1){
    p.push(box(x,y+dir*1.7,z,w,2,1,"sandstoneGray"),
      rod(x-w,y+dir*3,z+5,x+w,y+dir*3,z+5,.85,"bronze"));
    for(let i=-w;i<=w;i+=3)p.push(rod(x+i,y+dir*3,z+1,x+i,y+dir*3,z+5,.68,"bronze"));
  }
  function bellTower(p,x,clock){
    // 塔の台は漆喰、開口部は二方向に抜く。鐘は上階の梁の下につるす。
    p.push(box(x,12,13,8,9,13,"iv"),box(x,12,2,8.5,9.5,2,"stoneShade"),
      box(x,12,23,9,10,1,"sandstoneGray"),box(x,12,25,9.5,10.5,1,"iv"),
      box(x,12,32,7,8,6,"iv"),box(x,12,38,8,9,1,"stoneShade"),
      box(x,12,39,9,10,.8,"iv"),box(x,12,44,7,7,5,"iv"));
    for(const dx of [-6,6]){
      p.push(box(x+dx,21,13,1,1,8,"ash"),box(x+dx,20,31,1,1,5,"iv"),
        box(x+dx,19,44,1,1,4,"sandstoneGray"));
    }
    arch(p,x,12,40,44,3.7,17,"void");
    p.push(box(x,12,42,11,3,2,"void"),oval(x,12,44,16,3.3,3.2,"void"),
      box(x,12,43,4,4,3.5,"ink"),oval(x,12,46,4,4,1.8,"charcoal"),
      rod(x,17,45,x,17,47,.75,"bronze"),taper(x,17,41,4,2.3,1.2,1,"gold"),
      oval(x,17,40,1.1,1.1,1,"bronze"),box(x-5,12,43,1,2.3,2,"bronze"));
    if(clock){
      p.push(oval(x,21,32,6.4,1.6,6.4,"umber"),oval(x,22,32,6.2,1.2,6.2,"charcoal"),
        oval(x,23,32,4.75,1,4.75,"iv"),rod(x,24,32,x-3.5,24,32.5,.9,"ink"),
        rod(x,24,32,x+.35,24,35.4,.9,"ink"),oval(x,25,32,.8,.8,.8,"gold"));
    }else{
      arch(p,x,20,27,32,3.6,1,"stoneShade");
      p.push(box(x,21,30,1.7,.8,3,"ink"),box(x,21,26,4,1,.7,"sandstoneGray"));
    }
    for(const y of [6,17]){
      const side=x+Math.sign(x)*8;
      p.push(box(side,y,14,.7,1.7,5,"sandstoneGray"),box(side,y,14,1.05,.8,3,"bronze"));
    }
    p.push(box(x-7,12,32,1,2.2,3.5,"stoneShade"),oval(x-7,12,35,1,2.1,2.1,"stoneShade"),
      box(x-8,12,32,.6,1.2,3,"charcoal"),box(x-8,12,28,.8,3,.7,"ash"),
      box(x-7,12,16,1.4,2,4,"slate"),box(x-8,12,12,1,3,.7,"sandstoneGray"),
      box(x,12,48,8.3,8.3,1,"iv"),box(x,12,49,8.5,8.5,.7,"sandstoneGray"),
      taper(x,12,50,3,6.3,4.5,1,"iv"),taper(x,12,53,5,4.5,.9,1,"deep"),
      oval(x,12,58,1.4,1.4,1.2,"gold"),rod(x,12,58,x,12,62,.7,"bronze"),
      rod(x-1.8,12,60,x+1.8,12,60,.65,"bronze"));
    for(const dx of [-6,6])for(const dy of [-6,6])
      p.push(taper(x+dx,12+dy,50,3,1.3,.4,1,"sandstoneGray"),oval(x+dx,12+dy,53,1,1,1,"iv"));
  }

  function sanFrancisco(){
    const p=[box(0,-13,10,27,19,10,"iv"),box(0,-6,15,14,27,15,"iv"),
      box(0,-22,13,30,8,13,"iv"),box(0,-13,2,28,19,2,"sandstoneGray")];
    roof(p,0,-23,26,32,10,5);
    for(let i=0;i<=7;i++)p.push(box(0,-6,29+i,16-i*2,26,1,i===7?"clay":"redTile"));
    for(const x of [-22,22]){
      for(let i=0;i<=4;i++)p.push(box(x,-5,20+i,9-i*2,10,1,"redTile"));
      for(const y of [-28,-17,-7,1])p.push(box(Math.sign(x)*28,y,12,1,1.8,4,"slate"));
      for(const y of [-26,-18])p.push(box(Math.sign(x)*30,y,15,1,2,5,"stoneShade"),
        oval(Math.sign(x)*30,y,20,1.1,2,2,"stoneShade"),box(Math.sign(x)*31,y,10,1,3,1,"sandstoneGray"));
    }
    // 高窓の間の控え壁と翼廊。中央棟の長さは塔の後ろに収める。
    for(const side of [-1,1])for(const y of [-29,-18,-8,2])p.push(
      box(14*side,y,26,1,2,2.5,"deep"),box(15*side,y+5,24,1,1.4,4,"ash"));
    bellTower(p,-24,false);
    bellTower(p,24,true);
    // 石の厚い額縁、二層の列柱、上階のバルコニーと両脇の壁龕。
    p.push(box(0,20,15,16,2,15,"sandstoneGray"),box(0,22,10,14,1,9,"charcoal"),
      box(0,22,18,17,1.5,1,"sandstoneGray"),box(0,22,20,15,1,.8,"bronze"));
    for(const side of [-1,1]){
      for(const span of [9,14]){
        const x=side*span;
        p.push(box(x,23,1.5,1.6,1,1.5,"sandstoneGray"),rod(x,23,3,x,23,16,1.2,"sandstoneGray"),
          box(x,23,16,1.8,1,1,"sandstoneGray"));
        for(const z of [5,10,14])p.push(box(x,24,z,1,0,0,"sandstoneGray"));
      }
      p.push(box(side*9,22,25,1,1,5,"iv"),oval(side*12,23,24,1.8,1.2,3.5,"stoneShade"),
        rod(side*12,24,22,side*12,24,25,.8,"iv"),oval(side*12,24,26,.9,.9,.9,"iv"),
        rod(side*17,21,29,side*8,21,36,1.4,"sandstoneGray"));
    }
    arch(p,0,23,0,9,7.3,1,"sandstoneGray");
    arch(p,0,23,0,9,5.9,1.4,"ink");
    p.push(box(-5,24,5,1,0,5,"umber"),box(5,24,5,1,0,5,"umber"),
      box(0,23,25,5.5,1,4,"bronze"),box(0,24,25,3.5,1,4,"deepTeal"),
      box(0,25,25,.7,.6,4,"tan"),box(0,25,25,4,.5,.55,"tan"),
      box(0,22,30,12,2,1,"sandstoneGray"),box(0,21,33,8,2,2,"sandstoneGray"));
    for(let i=0;i<5;i++)p.push(box(0,21,35+i,8-1.6*i,2,.65,i===4?"ash":"stoneShade"));
    p.push(oval(0,23,34,1.8,.8,2.7,"iv"),oval(0,23,37,1,1,1,"iv"),
      rod(0,21,38,0,21,43,.72,"bronze"),rod(-2,21,41,2,21,41,.7,"bronze"));
    balcony(p,0,23,19,6);
    return p;
  }

  function atrium(add){
    const p=[box(0,-1,10,33,26,10,"iv"),box(0,25,2,33,1,2,"sandstoneGray")];
    roof(p,0,-13,20,34,15,5);
    roof(p,0,14,20,34,14,6);
    p.push(box(-12,25,10,12,2,10,"sandstoneGray"),box(-12,27,2,13,1,2,"stoneShade"));
    arch(p,-12,27,0,9,7,1.6,"bronze");
    arch(p,-12,28,0,9,5.5,1.5,"umber");
    for(const x of [-21,-3])p.push(rod(x,28,1,x,28,19,1.2,"ash"),box(x,28,19,2,1,1,"stoneShade"));
    for(let i=0;i<6;i++)p.push(box(-12,27,20+i,13-2*i,1,1,"sandstoneGray"));
    p.push(oval(-12,29,21,2,1,2,"iv"),rod(-12,27,24,-12,27,30,.8,"bronze"),
      rod(-14,27,28,-10,27,28,.8,"bronze"),box(16,26,7,6,1,7,"stoneShade"));
    arch(p,16,27,0,7,4,1,"umber");
    p.push(box(16,26,14,8,2,.7,"ash"),box(16,25,20,4,1,4,"iv"));
    arch(p,16,26,18,21,1.8,1,"ink");
    p.push(oval(16,27,20,1,.6,1,"gold"),box(16,26,25,5,2,1,"redTile"));
    for(const y of [-18,-4,10,20])p.push(box(-33,y,12,1,2.2,4,"stoneShade"),
      box(-34,y,12,.6,.6,4,"ash"),box(-33,y,7,1.5,3,.6,"tan"));
    p.push(box(-33,0,2,1,24,2,"sandstoneGray"));
    add("cantuna-san-carlos",p,-2,107,1.65);

    const refectory=[box(0,0,11,33,24,11,"iv"),box(0,24,2,33,1,2,"stoneShade"),
      box(5,24,12,11,2,12,"sandstoneGray"),box(5,26,20,12,1,1,"ash")];
    arch(refectory,5,26,0,10,6.5,1,"charcoal");
    for(const x of [-26,-14,26])refectory.push(box(x,24,16,2,1,3,"deepTeal"),box(x,25,12,3,1,1,"ash"));
    for(const x of [-3,13])refectory.push(rod(x,27,2,x,27,19,1,"ash"),oval(x,27,22,1.5,1,1.5,"iv"));
    roof(refectory,0,12,23,34,14,4);
    roof(refectory,0,-13,23,34,13,5,"tea");
    add("porteria",refectory,0,-109,1.7);

    // ティアンゲスの店口の上がちょうど前庭の床。球飾りの間に手すりが通る。
    const shops=[box(0,0,6,32,6,6,"stoneShade"),box(0,0,12,33,7,1,"sandstoneGray")];
    for(const x of [-21,0,21]){
      arch(shops,x,6,0,5,6.5,1,"sandstoneGray");
      arch(shops,x,7,0,5,4.6,1,"ink");
      shops.push(rod(x-8,7,9,x,7,12,1,"ash"),rod(x+8,7,9,x,7,12,1,"ash"),
        box(x,8,3,4,.7,1,"wood"));
    }
    shops.push(box(-23,8,6,1,1,3,"berry"),box(-20,8,6,1,1,2,"gold"),
      box(19,8,5,2,1,2,"sea"),box(23,8,5,1,1,1,"apr"),
      rod(-32,4,16,32,4,16,1,"sandstoneGray"));
    for(const x of [-31,-10,10,31])shops.push(box(x,4,15,2,2,3,"sandstoneGray"),
      oval(x,4,19,2,2,2,"ash"));
    add("tianguez",shops,199,289,1.33);

    const rampart=[box(0,0,6,30,6,6,"sandstoneGray"),box(0,0,13,31,6,1,"ash"),
      box(0,4,15,30,2,1.5,"stoneShade")];
    for(const x of [-21,-7,7,21]){
      arch(rampart,x,6,0,6,4,1,"stoneShade");
      rampart.push(box(x,7,4,2,1,4,"umber"),box(x,7,10,5,1,.7,"ash"));
    }
    for(const x of [-29,-14,0,14,29])rampart.push(box(x,4,16,1.4,2,2,"sandstoneGray"),
      oval(x,4,19,1.8,1.8,1.8,"ash"));
    add("pretil-norte",rampart,199,-289,1.3);

    const cafe=[box(0,0,5,10,5,1,"wood"),rod(0,0,0,0,0,21,1.1,"umber"),
      taper(0,0,19,6,17,2,.86,"berry"),oval(0,0,25,1.2,1.2,1.2,"gold")];
    for(const s of [-1,1])cafe.push(box(s*14,1,3,3,4,1,"tea"),box(s*17,1,6,1,4,4,"wood"),
      rod(s*13,0,0,s*13,0,4,.9,"charcoal"));
    cafe.push(oval(-6,1,7,2.2,2.2,.7,"iv"),oval(4,-1,7,1.7,1.7,1.2,"foam"));
    add("mesa-tianguez",cafe,263,267,1.33);
  }

  function cloister(add){
    const west=[box(0,-4,9,34,2,9,"iv"),box(0,3,9,34,2,9,"iv")];
    for(let x=-28;x<=28;x+=8){
      arch(west,x,3,0,4,3.05,4.5,"void");
      west.push(box(x,3,13,3,3,2.5,"void"),oval(x,3,15,3.1,5,1.8,"void"),
        box(x,-2,5,2,1,4,"umber"),box(x,-2,14,1,1,2,"deepTeal"));
    }
    for(let x=-32;x<=32;x+=8)west.push(box(x,5,1,1,1,1,"sandstoneGray"),
      box(x,5,5,1.1,1,.65,"ash"),box(x,5,15,1,1,.6,"ash"));
    west.push(box(0,3,9,34,3,.7,"stoneShade"),box(0,5,10,34,.7,.7,"tan"));
    roof(west,0,0,19,34,7,3);
    add("claustro-de-arcos",west,228,-316,2.48);

    const north=[box(0,-3,8,34,3,8,"iv"),box(0,4,8,34,1.5,8,"ash")];
    for(let x=-27;x<=27;x+=9){
      arch(north,x,4,0,3,3.35,3,"void");
      north.push(box(x,4,12,3.25,3,2.6,"void"),box(x,0,5,2,1,4,"deep"),
        box(x,0,12,1.5,1,2,"wood"));
    }
    north.push(box(0,4,8,34,2,1,"iv"),rod(-32,6,10,32,6,10,.75,"umber"));
    roof(north,0,0,17,34,7,4,"tea");
    add("claustro-alto",north,326,-412,2.44,90);

    const south=[box(0,-4,6,33,2,6,"iv"),box(0,4,6,33,2,6,"iv")];
    for(let x=-25;x<31;x+=10){
      arch(south,x,0,0,5,3.9,10,"void");
      south.push(box(x+5,-6,4,1,1,4,"sandstoneGray"));
    }
    roof(south,0,0,13,34,8,4);
    add("galeria-del-jardin",south,321,-247,2.28,-90);
    const east=[box(0,0,1.5,34,3,1.5,"sandstoneGray"),box(0,0,3,34,4,.7,"ash")];
    for(const x of [-33,-22,-9,9,22,33])east.push(box(x,0,5,1,2,2,"stoneShade"),oval(x,0,8,1.6,1.6,1.6,"iv"));
    east.push(box(0,0,3,7,6,5,"void"));
    add("umbral-del-patio",east,413,-313,2.42);
    const font=[taper(0,0,0,2,16,16,1,"stoneShade"),taper(0,0,2,3,13,15,1,"ash"),
      oval(0,0,5,12,12,.65,"deepTeal"),taper(0,0,5,6,3,1.8,1,"sandstoneGray"),
      taper(0,0,10,3,2.5,8,1,"sandstoneGray"),oval(0,0,13,7.8,7.8,.9,"ash"),
      taper(0,0,14,5,2,1.4,1,"stoneShade"),oval(0,0,19,2.1,2.1,2,"ash")];
    for(let i=0;i<8;i++){
      const a=i*Math.PI/4,b=a+Math.PI/4;
      font.push(rod(15*Math.cos(a),15*Math.sin(a),5,15*Math.cos(b),15*Math.sin(b),5,1.2,"sandstoneGray"));
    }
    add("pila-octogonal",font,315,-314,1.57);

    // 葉は幹の先から立ち上がって弧を描く。奥の木は回廊側へ傾く。
    const palms=[rod(-6,0,0,-4,2,16,2,"wood"),rod(-4,2,16,3,0,36,1.6,"tea")];
    for(const [x,y,z] of [[-18,-5,32],[-9,-15,30],[11,-14,32],[20,-5,28],[15,10,34],
      [2,15,29],[-10,12,34],[-14,5,29],[-5,5,42],[8,-1,43]]){
      const k=z>37?"lime":"moss";
      palms.push(rod(3,0,36,x*.55,y*.48,40,1.8,k),rod(x*.55,y*.48,40,x,y,z,1.7,k));
    }
    palms.push(oval(-7,0,4,8,9,4,"moss"),oval(-9,-4,6,4,4,2,"gum"));
    add("palma-del-claustro",palms,276,-281,1.5);
    const orchard=[oval(0,0,4,19,13,4,"moss"),rod(6,0,0,7,2,25,1.6,"umber"),
      rod(7,2,25,6,2,32,1.8,"wood"),oval(-8,2,9,12,10,6,"lime"),
      oval(-12,0,12,4,5,3,"pink"),oval(-5,6,13,4,4,3,"gum")];
    for(const [x,y,z] of [[-9,-8,24],[-11,6,29],[4,16,27],[16,14,24],[25,1,29],[13,-13,28],[1,-12,35]]){
      orchard.push(rod(6,2,31,x*.5+3,y*.52,35,1.8,"lime"),
        rod(x*.5+3,y*.52,35,x,y,z,1.9,"moss"));
    }
    add("macizo-de-palmera",orchard,353,-352,1.55);
  }

  function palacio(add){
    // ガンゴテナ邸の北面。後ろの二階からは植物の並ぶ中庭を見渡せる。
    const main=[box(0,0,16,32,17,16,"iv"),box(0,0,2,32,18,2,"sandstoneGray"),
      box(0,0,13,33,18,.8,"tan"),box(0,0,29,33,18,1,"ash"),box(0,0,32,34,18,1,"iv"),
      box(0,0,33,32,16,.55,"tan"),box(0,-4,36,20,10,3,"ash"),
      box(0,-4,39,21,11,1,"iv")];
    for(const x of [-26,-13,0,13,26]){
      arch(main,x,17,1,8,3.6,1,"deep");
      arch(main,x,17,16,23,3.5,1.2,"deepTeal");
      main.push(box(x,18,21,.7,1,5,"tan"),box(x,18,22,3,.7,.7,"iv"),
        box(x,-17,8,3,1,4,"wood"),box(x,-17,22,4,1,6,"deepTeal"),
        box(x,-18,22,.8,.7,6,"tan"),box(x,-18,24,4,.7,.8,"ash"));
      for(const s of [-1,1])main.push(rod(x+s*5,18,14,x+s*5,18,27,.87,"iv"),
        box(x+s*5,-18,20,1.1,1,8,"ash"));
      main.push(rod(x-5,19,27,x,19,29,1,"tan"),rod(x,19,29,x+5,19,27,1,"tan"));
    }
    for(const x of [-17,-8,0,8,17])main.push(box(x,-14,36,2,1,2,"deepTeal"));
    for(const y of [-11,0,11])main.push(box(-32,y,8,1,3,4,"umber"),
      box(-32,y,21,1,3,5,"deepTeal"),rod(-33,y,17,-33,y,25,.8,"iv"));
    balcony(main,0,18,14,17);
    balcony(main,0,-18,14,30,-1);
    main.push(box(0,-23,28,32,6,1,"sandstoneGray"),box(0,-23,30,32,6,.7,"iv"));
    for(const x of [-30,-20,-7,7,20,30])main.push(rod(x,-27,14,x,-27,27,1,"iv"));
    main.push(rod(-32,18,36,32,18,36,.8,"ash"));
    for(const x of [-32,-24,-15,-8,0,8,15,24,32])main.push(box(x,18,34,1,1,2,"iv"));
    add("gangotena-salon",main,427,437,1.82,-90);

    // クエンカ通りとの交差点に面した、低い丸屋根の角棟。
    const corner=[box(0,0,15,29,18,15,"iv"),box(0,0,2,30,19,2,"sandstoneGray"),
      box(0,0,14,31,19,1,"tan"),box(0,0,29,30,20,1,"ash"),box(0,0,31,31,20,1,"iv"),
      box(0,0,32,28,17,.7,"tan"),box(-10,-6,35,16,9,3,"iv"),box(-10,-6,38,17,10,1,"ash")];
    for(const x of [-24,-12,0,11,23]){
      arch(corner,x,18,1,8,3.4,1,"umber");
      corner.push(box(x,18,21,3,1,5,"slate"),box(x,-18,8,3,1,4,"deepTeal"),
        box(x,-18,22,3,1,5,"deep"),box(x,-19,23,3,1,.6,"tan"),
        box(x+4,-19,21,1,1,7,"ash"));
    }
    for(const y of [-11,0,11]){
      corner.push(box(-29,y,7,1,3,5,"umber"),box(-29,y,21,1,3,5,"deepTeal"),
        box(29,y,21,1,3,5,"bronze"),rod(-30,y,17,-30,y,26,.8,"iv"));
    }
    corner.push(taper(17,6,32,4,11,11,.9,"iv"),oval(17,6,36,11,10,7,"sandstoneGray"),
      taper(17,6,41,2,6,3,1,"ash"),rod(17,6,43,17,6,47,.75,"bronze"),
      oval(17,6,47,1.4,1.4,1.4,"gold"),box(-10,-16,35,12,1,1.7,"steel"),
      rod(-29,19,35,27,19,35,.9,"iv"));
    for(let i=0;i<6;i++){
      const a=i*Math.PI/3;
      corner.push(rod(17+10*Math.cos(a),6+9*Math.sin(a),37,17,6,43,.83,"ash"));
    }
    balcony(corner,-10,-18,15,17,-1);
    add("gangotena-esquina",corner,313,437,1.78,-90);

    const glasshouse=[box(0,0,11,33,18,11,"iv"),box(0,0,2,33,18,2,"tan"),
      box(0,0,13,33,19,1,"ash"),box(0,0,23,34,19,1,"iv")];
    for(const x of [-28,-19,-10,-1,8,17,26]){
      glasshouse.push(box(x,18,7,3,1,4,"deepTeal"),box(x,18,18,3,1,3,"slate"),
        box(x,-18,8,2,1,3,"wood"),box(x,-18,18,2,1,3,"bronze"));
    }
    for(const y of [-12,-4,4,12])glasshouse.push(box(33,y,9,.8,2.5,6,"deepTeal"),box(33,y,18,.8,2.5,3,"wood"));
    for(let i=0;i<8;i++)glasshouse.push(box(0,0,24+i,32,17-2*i,.6,"ice"));
    for(const x of [-31,-21,-11,-1,9,19,30])glasshouse.push(
      rod(x,17,24,x,0,32,1,"iv"),rod(x,-17,24,x,0,32,1,"iv"));
    glasshouse.push(rod(-33,0,32,33,0,32,1,"steel"));
    add("invernadero",glasshouse,297,541,1.81);

    const garden=[oval(9,-7,2,13,13,2,"sandstoneGray"),oval(9,-7,4,11,11,1,"ash"),
      oval(9,-7,5,8,8,.6,"sea"),rod(9,-7,5,9,-7,13,1.2,"sandstoneGray"),
      oval(9,-7,11,6,6,1.5,"iv"),rod(-16,10,0,-21,11,17,2,"umber"),
      rod(-19,11,13,-11,7,21,1.5,"wood"),oval(-22,12,18,10,11,8,"moss"),
      oval(-12,7,22,9,10,7,"moss"),oval(-18,7,26,9,9,6,"lime"),
      oval(-7,13,5,10,7,5,"moss"),oval(-6,15,8,7,5,3,"berry"),
      oval(-13,-17,5,12,9,5,"moss"),oval(-13,-17,9,7,6,3,"gum"),
      oval(17,16,5,10,8,5,"lime"),oval(14,15,8,5,5,3,"apr"),
      oval(24,-19,6,6,9,6,"moss"),oval(26,-22,10,5,5,4,"red")];
    add("jardin-andino",garden,395,573,1.63);

    const bar=[box(0,0,10,29,12,10,"tan"),box(0,0,19,32,13,1,"iv"),
      box(0,0,21,30,12,1,"wood"),box(-15,-3,23,10,7,2,"iv"),
      rod(-29,10,26,30,10,26,1,"ash")];
    for(const x of [-22,-12,0,11,22]){
      bar.push(box(x,12,9,3,1,6,"deepTeal"),box(x,-12,10,3,1,5,"umber"),
        rod(x,10,21,x,10,26,1,"iv"));
    }
    bar.push(oval(8,0,24,4,4,1,"iv"),oval(21,0,24,4,4,1,"iv"),
      box(18,-9,24,10,1,3,"slate"),box(-15,-3,26,11,8,1,"iv"));
    add("terraza-interior",bar,484,563,1.75,180);

    const museum=[box(0,0,11,31,19,11,"iv"),box(0,0,2,31,20,2,"stoneShade"),
      box(-8,20,6,7,1,6,"sandstoneGray"),box(-8,22,12,8,2,1.5,"stoneShade")];
    arch(museum,-8,21,0,6,4.3,1.5,"ink");
    museum.push(box(-8,22,10.5,4,1,1,"stoneShade"));
    for(const x of [-25,-9,8,24]){
      museum.push(box(x,19,17,3,1,4,"umber"),box(x,20,18,.7,1,3,"tea"));
      if(x!==-9)museum.push(box(x,19,6,3,1,4,"wood"));
      balcony(museum,x,20,13,5);
    }
    for(const y of [-11,1,13])museum.push(box(-31,y,15,1,2,3,"deep"));
    roof(museum,0,0,23,34,23,8);
    add("casa-del-alabado",museum,153,474,1.84);
  }

  function ladera(add){
    // 大聖堂の後ろはピチンチャ山の裾。坂の途中で屋根を段違いに重ねる。
    const loft=[box(-8,1,10,24,21,10,"iv"),box(24,-5,7,8,14,7,"tan"),
      box(-6,22,3,25,1,3,"stoneShade"),box(5,22,6,4,1,6,"deepTeal")];
    for(const x of [-25,-12,1,11])loft.push(box(x,22,15,2,1,3,"umber"));
    for(const y of [-13,1,12])loft.push(box(-32,y,15,1,2,3,"deepTeal"));
    roof(loft,-8,2,21,26,23,6,"tea");
    roof(loft,24,-6,15,10,18,5);
    add("tejas-del-huerto",loft,-120,-8,1.73);
    const annex=[box(0,-5,8,23,23,8,"tan"),box(0,21,3,23,3,3,"stoneShade"),
      box(0,18,9,20,1,6,"wood"),box(5,19,6,5,1,6,"ink"),
      rod(-20,22,4,-20,22,14,1,"umber"),rod(19,22,4,19,22,14,1,"umber")];
    annex.push(box(-23,-4,5,1,5,5,"deepTeal"),box(-23,-4,12,1,7,.8,"iv"));
    roof(annex,0,-12,17,25,18,5);
    roof(annex,0,14,15,25,12,3,"clay");
    add("alpendre",annex,-120,87,1.45);

    const tall=[box(0,0,11,32,23,11,"iv"),box(-11,23,5,6,1,5,"deepTeal"),
      box(11,23,5,5,1,5,"umber"),box(0,24,12,32,2,.7,"tea")];
    for(const x of [-24,-12,0,12,24])tall.push(box(x,23,17,3,1,4,"bronze"));
    for(const x of [-17,13])balcony(tall,x,24,12,9);
    for(const y of [-14,0,14])tall.push(box(-32,y,14,1,2,5,"wood"),box(-33,y,14,1,.7,5,"iv"));
    roof(tall,0,2,23,34,24,7);
    add("casas-de-la-cuesta",tall,-118,233,1.68);
    const stairHouse=[box(0,2,7,22,23,7,"clay"),box(-10,25,6,3,1,6,"wood"),
      box(10,25,9,4,1,3,"umber"),box(0,25,1,22,1,1,"stoneShade")];
    for(const y of [-13,0,12])stairHouse.push(box(-22,y,8,1,3,3,"deep"),box(-23,y,4,1,4,.7,"tan"));
    roof(stairHouse,0,0,15,24,28,6);
    add("casa-sobre-el-muro",stairHouse,-238,74,1.8);

    // 南北の両端には石段に沿って細長い棟が続く。
    const lodge=[box(0,0,7,13,30,7,"iv"),box(0,30,5,5,1,5,"umber"),
      box(0,31,11,7,1,1,"sandstoneGray"),box(0,30,14,5,1,4,"iv")];
    for(const y of [-18,-9,5,17])lodge.push(box(-13,y,9,1,1.5,2.8,"bronze"));
    for(let k=0;k<=6;k++)lodge.push(box(0,0,14+k,15-k*2,32,1,"redTile"));
    add("crujia-de-cantuna",lodge,-5,278,1.46);
    const porch=[box(0,0,5,15,27,5,"iv"),box(0,27,3,15,1,3,"sandstoneGray"),
      box(0,28,4,4,1,4,"umber"),box(0,0,11,16,29,1,"tea")];
    for(const y of [-20,-10,0,10,20])porch.push(box(-15,y,6,.8,2,3,"deep"));
    porch.push(box(-15,0,4,1,3,4,"umber"),box(-15,0,9,1,5,.8,"sandstoneGray"),
      box(-15,0,1,.8,26,1,"stoneShade"));
    for(let i=0;i<4;i++)porch.push(box(0,0,12+i,16-i*4,29,1,"clay"));
    add("taller-del-atrio",porch,84,276.5,1.39);
    const cloisterDoor=[box(0,0,9,14,30,9,"iv"),box(0,29,8,8,2,8,"stoneShade"),
      box(0,30,5,5,1,5,"umber"),box(0,29,17,10,2,1,"ash")];
    for(let i=0;i<6;i++)cloisterDoor.push(box(0,0,19+i,16-i*2.6,32,.7,"redTile"));
    for(const y of [-17,-4,10,20])cloisterDoor.push(box(-14,y,10,1,2,4,"deepTeal"),
      box(-14,y,6,1,3,.8,"tan"));
    cloisterDoor.push(box(-14,0,1.5,1,29,1.5,"stoneShade"));
    add("porterillo-del-norte",cloisterDoor,89,-276.5,1.42);

    const smith=[box(0,0,10,18,22,10,"ash"),box(0,0,2,18,23,2,"stoneShade"),
      box(0,23,8,9,1,8,"umber"),rod(0,24,1,0,24,15,.8,"bronze"),
      box(0,24,16,11,2,1,"iv")];
    for(const y of [-15,-6,6,15])smith.push(box(-18,y,13,1,2,4,"deep"));
    roof(smith,0,0,21,21,24,6,"tea");
    add("taller-de-cuenca",smith,58,402,1.63);
    const wallGarden=[box(0,0,3,23,4,3,"sandstoneGray"),box(0,0,7,24,5,1,"redTile"),
      rod(-9,6,0,-13,5,12,2,"wood"),oval(-12,7,13,10,9,8,"moss"),oval(-4,5,17,11,8,7,"lime"),
      oval(9,-5,10,12,7,5,"moss"),oval(12,-6,13,9,5,3,"gum")];
    add("tapia-de-bolivar",wallGarden,154,393,1.49,-90);
    const patio=[box(-12,-3,7,15,24,7,"iv"),box(12,-18,5,11,9,5,"tan"),
      box(-12,21,5,4,1,5,"deepTeal"),box(-27,3,7,1,3,3,"deep"),
      box(14,17,3,13,2,3,"iv"),oval(11,6,6,9,9,5,"moss"),oval(8,1,10,6,6,4,"lime")];
    for(const y of [-17,-7,5,14])patio.push(box(-27,y,8,1,2,3,"wood"));
    roof(patio,-12,-3,15,17,26,7,"clay");
    roof(patio,13,-18,11,13,11,4);
    add("patio-de-san-roque",patio,153,576,1.6);
  }

  function bolivar(add){
    const fonda=[box(0,0,10,31,23,10,"tan"),box(0,0,2,31,24,2,"sandstoneGray"),
      box(0,0,11,32,24,1,"iv"),box(0,-23,10,6,1,10,"wood"),
      box(-31,0,10,1,14,6,"iv"),box(-32,0,9,1,6,6,"deepTeal")];
    for(const x of [-24,-12,0,12,24]){
      fonda.push(box(x,23,5,3,1,5,"deep"),box(x,23,16,3,1,3,"deepTeal"),
        box(x,-23,16,3,1,3,"deep"),box(x,-24,16,.6,.75,3,"tan"));
    }
    for(const x of [-20,20]){
      balcony(fonda,x,-24,11,8,-1);
      fonda.push(oval(x,-27,15,7,2,2,"moss"),oval(x+3,-28,16,3,2,2,"red"));
    }
    roof(fonda,0,0,21,34,27,8,"tea");
    fonda.push(box(-8,11,28,3,3,4,"iv"),box(-8,11,32,4,4,1,"redTile"));
    add("fonda-de-bolivar",fonda,560,412,2,-90);

    const linens=[box(-10,-5,9,18,21,9,"iv"),box(16,7,6,9,9,6,"ash"),
      box(-28,-3,10,1,14,4,"wood"),box(-29,-6,10,1,4,3,"deepTeal"),
      box(-10,16,6,4,1,6,"umber"),box(15,-1,6,4,1,5,"ink")];
    roof(linens,-10,-6,19,20,23,6);
    roof(linens,16,7,13,11,11,4,"tea");
    linens.push(rod(-27,19,0,-27,19,15,1,"wood"),rod(22,21,0,22,21,13,1,"wood"),
      rod(-27,19,14,22,21,13,.8,"charcoal"),box(-15,19,10,6,1,4,"iv"),
      box(-2,20,10,3,1,4,"pink"),box(10,21,9,6,1,4,"sea"));
    add("patio-del-tendedero",linens,567,538,1.96);

    const tienda=[box(0,0,8,25,21,8,"iv"),box(0,0,1,25,22,1,"slate"),
      box(0,0,16,26,22,1,"umber"),box(11,-19,20,9,1,4,"iv"),box(11,-20,20,5,1,2,"deepTeal")];
    for(const x of [-17,0,17]){
      tienda.push(box(x,21,6,5,1,6,"wood"),box(x,-21,7,4,1,6,"cobalt"),
        box(x,-22,7,.75,.7,6,"ice"),box(x,-22,9,4,.7,.7,"slate"));
    }
    for(const y of [-13,-3,11])tienda.push(box(-25,y,9,1,3,4,"deepTeal"));
    roof(tienda,0,0,17,28,24,8);
    tienda.push(rod(0,-23,19,11,-23,25,1.4,"clay"),rod(11,-23,25,21,-23,19,1.4,"clay"));
    add("puertas-de-anil",tienda,742,409,1.97,-90);

    const shop=[box(-8,0,12,21,21,12,"apr"),box(21,-6,8,9,15,8,"iv"),
      box(-8,-21,4,21,1,4,"tan"),box(-8,-21,13,21,2,1,"iv")];
    for(const x of [-23,-13,-3,7]){
      shop.push(box(x,-21,19,3,1,4,"deepTeal"),box(x,21,18,3,1,4,"umber"),
        box(x,21,6,3,1,5,"deep"));
      if(x!==-3)shop.push(box(x,-22,6,3,1,5,"umber"));
    }
    balcony(shop,-8,-22,13,19,-1);
    for(const y of [-14,0,14])shop.push(box(-29,y,19,1,3,4,"deep"),
      box(-29,y,6,1,3,5,"wood"),box(-30,y,12,1,6,.8,"iv"));
    roof(shop,-8,0,25,23,24,6,"clay");
    roof(shop,21,-6,17,10,17,5);
    add("mirador-de-benalcazar",shop,866,409,2,-90);

    const courtyard=[box(0,0,4,33,3,4,"iv"),box(-25,10,4,8,8,4,"clay"),box(0,0,9,33,4,1,"redTile"),
      rod(17,8,0,15,7,21,2.5,"wood"),rod(15,7,15,6,10,22,1.6,"umber"),
      oval(5,10,22,12,10,8,"moss"),oval(17,7,24,14,12,9,"lime"),
      oval(19,-2,19,11,8,6,"moss"),oval(-10,-4,9,13,8,6,"moss"),
      oval(-12,-4,13,7,7,4,"berry"),oval(-24,4,12,8,5,4,"red")];
    add("flor-del-patio",courtyard,762,527,2,90);

    const lowEaves=[box(0,-8,6,33,18,6,"iv"),box(0,9,5,33,1,5,"wood"),
      box(0,14,2,33,5,2,"slate"),box(0,16,4,33,3,.65,"iv")];
    for(const x of [-30,-15,0,15,30])lowEaves.push(rod(x,17,3,x,17,12,.95,"umber"),
      box(x,9,6,3,1,4,"ink"));
    lowEaves.push(box(33,-7,6,1,4,5,"wood"),box(33,-7,11,1,6,1,"tan"));
    roof(lowEaves,0,-2,13,34,24,6,"tea");
    add("corredor-de-la-cuesta",lowEaves,330,684,1.98,90);

    const home=[box(-7,0,9,24,24,9,"iv"),box(22,5,6,7,14,6,"tan"),
      box(-17,24,5,4,1,5,"umber"),box(3,24,6,5,1,6,"wood"),
      box(-31,-9,7,1,4,4,"deepTeal")];
    for(const x of [-23,-10,3,14])home.push(box(x,24,14,2,1,3,"slate"));
    balcony(home,-10,25,11,6);
    for(const y of [-18,-6,7,18])home.push(box(-31,y,13,1,2,3,"deepTeal"),
      box(-32,y,10,.8,3,.8,"wood"));
    roof(home,-7,0,19,26,27,7);
    roof(home,21,5,13,10,16,4,"clay");
    add("casa-del-alero",home,465,692,1.98);

    const groves=[rod(12,-11,0,10,-12,17,2,"wood"),rod(-15,7,0,-18,8,23,1.7,"wood"),
      oval(-11,3,7,18,10,7,"moss"),oval(-21,8,19,9,9,11,"moss"),oval(-15,9,27,8,8,9,"lime"),
      oval(5,-11,18,15,14,10,"moss"),oval(17,-7,22,11,11,8,"lime"),
      oval(12,10,6,15,10,6,"moss"),oval(9,13,11,9,8,4,"apr"),oval(23,13,9,6,5,3,"red")];
    add("huerto-en-terraza",groves,591,698,1.98);

    const claywork=[box(0,0,9,26,19,9,"clay"),box(0,0,2,26,20,2,"tan"),
      box(0,20,6,5,1,6,"deepTeal"),box(26,2,8,1,3,5,"deep")];
    for(const x of [-17,0,17])claywork.push(box(x,19,14,3,1,2,"bronze"));
    claywork.push(box(-26,-5,6,1,3,5,"deep"),box(-26,7,8,1,3,4,"umber"));
    roof(claywork,0,0,19,29,22,5);
    add("tejar",claywork,322,827,2.17);

    const cornerPatio=[box(9,-12,10,21,16,10,"tan"),box(-19,1,7,7,27,7,"iv"),
      box(12,4,6,5,1,6,"wood"),box(-19,28,6,4,1,6,"deepTeal"),
      oval(0,15,6,10,10,5,"moss"),oval(6,15,10,7,5,4,"gum")];
    for(const y of [-18,-8,4,16])cornerPatio.push(box(-26,y,8,1,2.2,3.5,"deepTeal"),
      box(-27,y,4,1,3.5,.6,"sandstoneGray"));
    cornerPatio.push(box(-26,0,1,1,26,1,"stoneShade"));
    roof(cornerPatio,9,-12,21,23,18,6,"clay");
    for(let i=0;i<6;i++)cornerPatio.push(box(-19,1,14+i,10-i*1.5,29,.7,"redTile"));
    add("cubiertas-de-la-loma",cornerPatio,478,831,2.18);
  }

  function sucre(add){
    // 往来の多い北側。通りに向かって開く店、帽子を並べた棚と格子の張り出し窓。
    const montecristi=[box(0,-5,11,30,19,11,"iv"),box(0,14,2,30,1,2,"sandstoneGray"),
      box(0,14,6,19,1,6,"charcoal"),box(0,17,11,22,4,1,"wood"),
      box(0,16,5,18,2,1,"tan"),box(0,16,2,18,1,.8,"tea"),
      box(-25,15,6,3,1,5,"deepTeal"),box(26,14,6,3,1,5,"umber")];
    for(const x of [-14,-5,5,14]){
      montecristi.push(oval(x,18,6,4,3,1,"tan"),taper(x,18,7,2,2.4,1.7,.8,x<0?"iv":"gold"),
        box(x,20,7,2,.5,.6,"bronze"));
    }
    for(const x of [-23,-8,8,23]){
      montecristi.push(box(x,14,17,4,1,4,"umber"),box(x,15,17,3,.7,3,"steel"),
        box(x,16,17,.6,1,4,"wood"));
    }
    balcony(montecristi,0,16,13,13);
    roof(montecristi,0,-5,23,33,23,6,"redTile");
    add("sombreros-de-montecristi",montecristi,508,-389,2.02,90);

    const casona=[box(0,0,13,29,20,13,"tan"),box(0,20,2,29,1,2,"stoneShade"),
      box(0,20,13,30,2,1,"iv"),box(0,21,25,30,2,1,"iv"),
      box(-8,23,19,17,4,5,"umber"),box(-8,27,19,16,1,4,"deepTeal")];
    for(const x of [-24,-12,0,12,24])arch(casona,x,21,0,7,3.8,1.1,x===0?"ink":"umber");
    for(const x of [-23,-18,-13,-8,-3,2,7])casona.push(box(x,28,19,.6,.7,4,"tea"));
    for(const y of [-13,-3,9])casona.push(box(-29,y,7,1,2,4,"bronze"),box(-29,y,19,1,3,4,"deepTeal"));
    casona.push(box(19,20,19,4,1,4,"deep"),box(-8,24,25,19,6,1,"clay"));
    balcony(casona,19,22,14,6);
    roof(casona,0,0,27,32,23,7,"tea");
    add("balcon-cerrado",casona,636,-396,2.04,90);

    const bookshop=[box(-12,-2,10,18,20,10,"iv"),box(18,-5,8,12,17,8,"apr"),
      box(-12,18,11,18,2,1,"tea"),box(-12,18,5,14,1,4,"deep"),
      box(18,12,5,8,1,5,"deepTeal"),box(18,14,11,10,4,1,"tan")];
    for(const x of [-24,-12,0])bookshop.push(box(x,19,16,3,1,3,"cobalt"),box(x,19,6,1,1,4,"wood"));
    for(const x of [-20,-16,-8,-5])bookshop.push(box(x,20,5,1,1,2,x%4?"red":"gold"));
    roof(bookshop,-12,-2,21,20,22,5);
    roof(bookshop,18,-5,17,14,19,7,"clay");
    add("libreria-de-sucre",bookshop,764,-388,1.97,90);

    const bank=[box(0,0,14,31,23,14,"iv"),box(0,0,2,31,24,2,"sandstoneGray"),
      box(0,0,14,32,24,1,"tan"),box(0,24,7,9,1,7,"stoneShade"),
      box(0,25,5,6,1,5,"ink"),box(-28,26,10,2.5,1,3,"cobalt"),
      box(-28,27,10,1,1,1.5,"iv"),box(0,0,28,32,24,1,"ash")];
    for(const x of [-24,-12,0,12,24]){
      arch(bank,x,23,17,23,3,1,"deepTeal");
      bank.push(box(x,24,21,.7,.7,4,"tan"));
      if(Math.abs(x)>9)bank.push(box(x,24,7,2.7,1,4,"umber"));
    }
    for(const y of [-17,-5,8,18])bank.push(box(31,y,7,1,3,4,"bronze"),
      box(31,y,21,1,3,4,"deep"),box(32,y,21,.7,.7,4,"iv"));
    balcony(bank,0,24,15,28);
    bank.push(box(32,0,15,2,22,1,"sandstoneGray"),rod(34,-20,20,34,20,20,1,"bronze"));
    for(const y of [-20,-10,0,10,20])bank.push(rod(34,y,15,34,y,20,.8,"bronze"));
    for(let i=0;i<=8;i++)bank.push(box(0,0,29+i,34-i*2,25-i*3,.6,"redTile"));
    bank.push(box(0,0,38,18,1,.8,"clay"));
    add("estacion-san-francisco",bank,894,-397,1.98,90);

    const azotea=[box(2,-1,10,28,25,10,"iv"),box(2,-1,21,30,27,1,"sandstoneGray"),
      box(2,-1,22,28,25,1,"tea"),box(10,-10,26,15,10,4,"tan"),
      box(15,0,26,4,1,3,"umber"),box(2,24,24,29,1,2,"iv"),
      box(-9,8,24,6,4,2,"wood"),oval(-18,-9,25,8,7,6,"moss")];
    for(const x of [-16,-6,6,18])azotea.push(box(x,24,14,3,1,4,"slate"),box(x,24,6,3,1,4,"wood"));
    for(const y of [-18,-6,5,16])azotea.push(box(30,y,7,1,3,5,"umber"),
      box(30,y,15,1,2,3,"slate"),box(31,y,11,1,4,.7,"ash"));
    azotea.push(oval(25,11,24,7,10,4,"moss"),oval(29,15,24,5,8,3,"gum"));
    roof(azotea,10,-10,31,17,13,4);
    add("azotea-de-sucre",azotea,533,-603,2.13,90);

    const hillside=[box(7,-2,11,21,25,11,"clay"),box(-20,4,7,7,19,7,"iv"),
      box(20,23,8,4,1,6,"wood"),box(-20,23,6,3,1,5,"umber")];
    for(const x of [-6,6,18])hillside.push(box(x,23,17,3,1,4,"iv"),box(x,24,17,2,1,3,"deepTeal"));
    roof(hillside,7,-2,23,23,28,8,"tea");
    roof(hillside,-21,5,15,9,22,4);
    add("tejas-de-la-ladera",hillside,757,-600,2.14,90);

    const corner=[box(0,0,10,27,26,10,"iv"),box(0,26,2,27,1,2,"stoneShade"),
      box(14,26,6,4,1,6,"umber"),box(-11,26,7,6,1,6,"bronze"),
      box(-27,-12,11,1,3,4,"deep"),box(-27,8,11,1,3,4,"deep")];
    for(const x of [-21,-8,8,21])corner.push(box(x,26,16,2,1,3,"wood"));
    balcony(corner,-13,26,12,13);
    roof(corner,0,14,21,30,15,6,"clay");
    roof(corner,0,-15,21,30,14,6);
    add("casa-de-los-aleros-dobles",corner,893,-609,2.08,90);
  }

  function benalcazar(add){
    // ラ・コンパニアの翼廊。緑釉の瓦を肋で分け、大ドームの周りに側廊の採光塔を残す。
    const dome=[box(0,0,11,27,26,11,"iv"),box(0,0,21,30,28,1,"tan"),
      box(0,0,23,29,27,.8,"iv"),taper(0,-1,23,9,17,17,1,"iv"),
      taper(0,-1,31,2,19,19,1,"sandstoneGray"),oval(0,-1,33,18,18,14,"sea")];
    for(let i=0;i<12;i++){
      const a=i*Math.PI/6,c=Math.cos(a),s=Math.sin(a);
      dome.push(rod(c*17,s*17-1,25,c*17,s*17-1,29,1.28,"deepTeal"));
      for(let j=0;j<4;j++){
        const b=j*Math.PI/8,d=(j+1)*Math.PI/8;
        dome.push(rod(c*18*Math.cos(b),s*18*Math.cos(b)-1,33+14*Math.sin(b),
          c*18*Math.cos(d),s*18*Math.cos(d)-1,33+14*Math.sin(d),.78,i%2?"patina":"foam"));
      }
    }
    dome.push(taper(0,-1,46,2,5.5,4.5,1,"ash"),taper(0,-1,48,5,3.6,3.6,1,"iv"),
      box(0,2,50,1,1,2,"deepTeal"),box(3,-1,50,1,1,2,"deep"),
      taper(0,-1,53,4,5,.8,1,"patina"),rod(0,-1,56,0,-1,62,.7,"bronze"),
      rod(-2,-1,60,2,-1,60,.7,"gold"));
    for(const [x,y] of [[-20,16],[18,17],[21,-18]])dome.push(
      taper(x,y,23,3,8,8,1,"tan"),oval(x,y,26,8,8,6,"patina"),
      taper(x,y,31,3,2,2,1,"iv"),oval(x,y,34,2.6,2.6,2,"sea"));
    for(const x of [-21,-7,7,21])arch(dome,x,26,8,15,2.8,1,"stoneShade");
    for(const y of [-18,-6,6,18])dome.push(box(27,y,12,1,3,5,"wood"),box(28,y,12,.8,.8,5,"tan"));
    add("cupulas-de-la-compania",dome,1134,-145,1.79);

    const prensa=[box(0,0,12,30,17,12,"tan"),box(0,0,1.5,30,18,1.5,"sandstoneGray"),
      box(0,0,14,31,18,1,"iv"),box(0,18,11,23,1,2,"iv")];
    for(const x of [-21,-7,7,21]){
      prensa.push(box(x,18,5,4,1,5,"umber"),box(x,18,19,3,1,4,"deepTeal"),
        box(x,-17,6,3,1,5,"wood"),box(x,-17,19,4,1,4,"deepTeal"),box(x,-18,19,.7,1,4,"iv"),
        box(x,-18,20,4,1,.6,"tan"));
    }
    for(const y of [-10,0,10])prensa.push(box(30,y,7,1,3,4,"bronze"),box(30,y,19,1,3,4,"deep"));
    balcony(prensa,-13,-18,14,12,-1);
    balcony(prensa,13,-18,14,12,-1);
    roof(prensa,0,0,25,33,20,6);
    add("prensa-catolica",prensa,1145,-32,1.93,180);

    const ventana=[box(0,0,9,28,17,9,"iv"),box(0,-17,2,28,1,2,"ash"),
      box(-4,-18,10,8,1,8,"tan"),box(-4,-19,8,4,1,7,"deepTeal"),
      box(-4,-20,9,.8,.7,7,"wood"),box(10,17,7,4,1,7,"umber")];
    for(const x of [-22,13,23])ventana.push(box(x,-17,12,2,1,4,"deep"),box(x,-18,12,.6,.7,4,"iv"));
    for(const y of [-9,7])ventana.push(box(28,y,10,1,3,4,"deepTeal"));
    roof(ventana,0,0,19,30,20,6,"clay");
    add("casa-de-los-lazos",ventana,1146,90,2.08,180);

    const fond=[box(-6,-2,7,23,17,7,"iv"),box(22,4,10,6,11,10,"slate"),
      box(23,4,21,8,13,1,"ash"),box(-6,-19,2,23,1,2,"sandstoneGray"),
      box(-14,-19,7,4,1,5,"wood"),box(5,-19,6,6,1,6,"umber"),
      box(22,-7,13,3,1,4,"ink"),box(28,3,12,1,3,4,"deep")];
    roof(fond,-6,-2,15,26,20,6,"tea");
    add("esquina-de-bolivar",fond,1143,221,2.05,180);

    const orangeTree=[box(-4,0,3,2,27,3,"tan"),box(-4,0,7,3,27,1,"redTile"),
      rod(11,-5,0,10,-5,20,2,"wood"),rod(10,-5,13,17,4,18,1.8,"wood"),
      oval(10,-9,18,13,11,10,"moss"),oval(14,-6,23,10,12,8,"lime"),
      oval(14,3,19,13,9,9,"moss"),oval(12,15,5,12,9,5,"moss"),
      oval(-12,14,4,10,8,4,"moss"),oval(-14,12,8,7,5,3,"berry")];
    for(const [x,y,z] of [[7,-6,29],[21,3,24],[25,6,20],[10,8,25]])orangeTree.push(oval(x,y,z,2,2,2,"sun"));
    add("naranjo-de-la-tapia",orangeTree,1254,12,1.95,90);

    const rear=[box(0,0,9,31,21,9,"tan"),box(0,21,10,31,1,1,"iv"),
      box(-15,21,6,5,1,6,"umber"),box(11,21,5,4,1,5,"wood"),
      box(31,4,10,1,3,5,"bronze")];
    for(const x of [-23,-8,8,23])rear.push(box(x,21,14,3,1,3,"deepTeal"));
    for(const y of [-14,-3,10])rear.push(box(-31,y,11,1,3,4,"deepTeal"),
      box(-32,y,6,1,4,.8,"iv"),box(-32,y,11,1,.6,4,"tea"));
    rear.push(box(-31,0,2,1,21,2,"sandstoneGray"),box(-31,17,6,1,3,6,"wood"));
    roof(rear,0,0,19,33,24,6);
    add("callejon-del-mercado",rear,1271,185,2.13);

    const gallery=[box(-3,0,7,21,24,7,"iv"),box(-3,0,16,24,26,2,"tea"),
      box(-3,0,18,24,26,1,"redTile"),box(18,0,7,1,21,7,"deepTeal")];
    for(const y of [-22,-10,2,14,24])gallery.push(rod(22,y,0,22,y,16,1.35,"tan"));
    gallery.push(box(22,0,1,2,24,1,"sandstoneGray"),box(-3,-24,9,12,1,4,"wood"));
    for(const y of [-17,-6,7,17])gallery.push(box(-24,y,9,1,3,4,"umber"),
      box(-25,y,9,1,2,3,"deepTeal"),box(-26,y,9,.65,.6,3,"tan"));
    gallery.push(box(-24,0,2,1,24,2,"sandstoneGray"),box(-2,24,8,5,1.4,8,"deep"),
      box(10,24,9,3,1,4,"wood"),box(-16,24,9,3,1,4,"wood"));
    roof(gallery,-2,0,19,25,28,8);
    gallery.push(box(-12,-4,26,3,3,4,"tan"),box(-12,-4,31,4,4,1,"redTile"));
    add("zaguan-del-sur",gallery,1157,394,2.09);
    const annex=[box(0,0,12,31,24,12,"iv"),box(0,10,25,32,15,1,"tea"),
      box(0,0,3,31,25,3,"sandstoneGray")];
    for(const y of [-16,0,16])annex.push(box(-31,y,14,1,3,4,"bronze"),box(31,y,14,1,3,4,"deep"));
    for(const x of [-23,-9,7,21])annex.push(box(x,24,7,4,1,5,"wood"),
      box(x,24,18,3,1,4,"deepTeal"),box(x,25,18,.7,.8,4,"tan"));
    balcony(annex,-14,25,13,12);
    balcony(annex,14,25,13,12);
    roof(annex,0,-12,25,33,14,6,"clay");
    roof(annex,0,13,24,33,14,5);
    add("tejas-de-benalcazar",annex,1406,226,2.16,90);
  }


  function jardines(add){
    // 広場の縁に沿う背の低い石の腰掛け。
    const seat=[box(-17,0,3,4,5,3,"stoneShade"),box(15,0,3,4,5,3,"stoneShade"),
      box(0,0,6,24,6,1,"sandstoneGray"),box(0,0,7,25,6,.7,"ash")];
    add("banco-de-sucre",seat,687,-239,1.4,90);
    const rest=[box(-11,0,2,12,5,2,"stoneShade"),box(12,0,3,9,5,3,"sandstoneGray"),
      box(-11,0,5,13,6,1,"ash"),box(12,0,6,10,6,.8,"iv"),
      box(25,-1,3,3,3,3,"stoneShade"),oval(25,-1,7,3.2,3.2,3,"sandstoneGray")];
    add("asiento-de-bolivar",rest,750,255,1.52,-90);

    const pots=[taper(-6,-10,0,7,3,6,1,"tea"),taper(5,4,0,5,3,4,1,"clay"),
      oval(-7,-10,9,8,7,5,"moss"),oval(-8,-10,12,5,6,3,"berry"),
      oval(5,4,7,6,6,4,"lime"),oval(4,4,10,4,4,2,"sun"),
      box(1,13,2,8,6,2,"sandstoneGray"),box(1,13,6,6,4,2,"wood")];
    add("tiestos-del-cafe",pots,334,286,1.36);

    const grape=[box(-10,0,5,14,5,5,"iv"),box(-10,0,11,16,6,1,"clay"),
      box(10,15,5,5,19,5,"tan"),box(10,15,11,6,20,1,"redTile"),
      rod(13,-8,0,12,-9,17,1.8,"wood"),oval(12,-8,19,13,11,10,"moss"),
      oval(16,-10,25,9,9,7,"lime"),oval(-6,4,13,12,7,6,"moss"),
      oval(-9,5,17,10,6,4,"gum"),oval(7,10,13,6,10,4,"berry")];
    add("buganvilla-del-muro",grape,594,824,1.78,90);
    const sideGarden=[box(0,-22,4,29,3,4,"iv"),box(0,-22,9,30,4,1,"tea"),
      box(19,0,3,3,22,3,"sandstoneGray"),
      rod(-4,0,0,-11,0,14,2,"wood"),rod(-10,0,13,-1,-5,21,1.8,"umber"),
      oval(-17,3,16,12,12,10,"moss"),oval(-4,-7,22,12,10,9,"moss"),
      oval(-13,-3,25,10,9,8,"lime"),oval(10,0,8,9,9,7,"moss"),
      oval(9,3,13,6,7,4,"red"),oval(-8,13,5,12,8,5,"lime")];
    add("frutales-de-bolivar",sideGarden,758,694,1.94,90);

    const terraced=[box(-7,-8,9,22,17,9,"iv"),box(20,1,6,6,24,6,"tan"),
      box(-4,9,6,4,1,6,"deepTeal"),box(-20,9,9,3,1,4,"wood"),
      box(20,25,6,3,1,5,"umber"),box(-7,-25,2,22,1,2,"stoneShade")];
    for(const y of [-18,-6,4])terraced.push(box(-29,y,10,1,3,4,"deepTeal"),
      box(-30,y,6,1,4,.8,"tan"));
    roof(terraced,-7,-8,19,25,20,7);
    for(let i=0;i<5;i++)terraced.push(box(20,1,13+i,9-i*2,26,1,"tea"));
    add("casa-de-la-terraza",terraced,886,691,1.83);

    const bower=[box(-7,-7,4,19,4,4,"tan"),box(-7,-7,9,20,5,1,"redTile"),
      rod(9,-5,0,9,0,21,1.8,"wood"),oval(9,0,17,8,10,13,"moss"),
      oval(8,0,30,6,8,11,"lime"),oval(-10,1,10,8,11,7,"moss"),oval(-11,4,14,6,8,3,"gum")];
    add("patio-de-la-escalera",bower,616,-595,1.43);
  }

  const fort=sanFrancisco();
  registerRegionalField(withJapanFortEntrance({
    country:"latam",id:6,key:"quito",place:"エクアドル",
    name:"キトの白い双塔とサン・フランシスコ広場",
    site:"キト旧市街・サン・フランシスコ広場",
    landmark:"サン・フランシスコ教会",
    description:"キトの旧市街にある石だたみの広場。二つの扇を合わせたような石段を上ると、白い塔が二つ並ぶ教会がある。石段のわきには工芸品を売る店があり、修道院の中庭にはヤシの木が育っている。",
    sources:[
      ["エクアドル文化遺産研究所｜西面の構成・前庭の断面","https://www.patrimoniocultural.gob.ec/wp-content/uploads/2023/03/LIBRO-SAN-FRANCISCO.pdf#page=27"],
      ["キト建築ガイド第1巻｜聖堂・カントゥーニャ礼拝堂の平面図","https://www.juntadeandalucia.es/export/drupaljda/guia_quito_1.pdf#page=123"],
      ["カサ・ガンゴテナ旧市街図｜広場と隣の街区","https://www.casagangotena.com/wp-content/uploads/2023/09/mapa.pdf#page=2"],
      ["セルバンテス文化センター｜前庭の石欄干と二階回廊","https://cvc.cervantes.es/artes/ciudades_patrimonio/quito/paseo/igl_francisco.htm"],
      ["セルバンテス文化センター写真解説｜二つの扇と中央窓","https://cvc.cervantes.es/artes/ciudades_patrimonio/quito/paseo/acc-igl_francisco.htm"],
      ["キト市『El Quiteño』2025年3月号｜双塔と石造正面","https://www.quito.gob.ec/wp-content/uploads/2025/03/El_quiteno_marzo_2025.pdf#page=2"],
      ["エル・テレグラフォ紙｜塔の機械時計","https://www.eltelegrafo.com.ec/noticias/quito/1/don-gus-pone-a-punto-el-reloj-de-la-iglesia-de-san-francisco"],
      ["ピチンチャ県観光案内｜広場から見上げる斜面","https://pichinchaesturismo.com/es-ec/pichincha/quito/iglesias-templos/iglesia-san-francisco-quito-agep2bjkh"],
      ["エル・コメルシオ紙｜広場の境界と水盤の移転","https://www.elcomercio.com/actualidad/quito/plaza-sanfrancisco-quito-metro-historia/"],
      ["キト地下鉄｜復旧した石畳とベナルカサル通り","https://metrodequito.gob.ec/zona-metro-plaza-san-francisco/"],
      ["キト地下鉄｜旧銀行を使う北東角の駅入口","https://metrodequito.gob.ec/una-casa-patrimonial-sera-el-ingreso-a-la-estacion-san-francisco/"],
      ["カサ・ガンゴテナ街歩き案内｜帽子店とティアンゲス","https://www.casagangotena.com/es/blog/actividades/la-vida-y-la-gente-de-plaza-san-francisco/"],
      ["カサ・ガンゴテナ館内案内｜二方向のテラスと庭","https://www.casagangotena.com/es/blog/alojamiento/que-tipos-de-espacios-tiene-casa-gangotena/"],
      ["カサ・ガンゴテナ修復記録｜ガラス屋根の温室","https://www.casagangotena.com/es/blog/alojamiento/la-historia-de-restauracion/"],
      ["カサ・デル・アラバド美術館｜石のまぐさと玄関廊","https://alabado.org/el-alabado/"],
      ["UNACEM建築写真集｜アラバド邸の屋根と鉄の手すり","https://unacem.com.ec/obras-emblematicas/wp-content/uploads/2022/05/Obras-Emblematicas-001.pdf#page=9"],
      ["サレジアナ工科大学資料｜広場沿いの町家の色","https://dspace.ups.edu.ec/bitstream/123456789/2547/1/TESIS_COMPLETA_empastado.pdf#page=46"],
      ["キト市写真集｜町家の向こうの緑釉ドーム","https://alamys.org/wp-content/files_mf/1471879114MunicipioQUITO.pdf#page=33"],
      ["セルバンテス文化センター｜ラ・コンパニアの側廊と採光塔","https://cvc.cervantes.es/artes/ciudades_patrimonio/quito/paseo/igl_compania.htm"],
      ["SightUnpacked 広場の写真案内｜石の腰掛けと東側の家並み","https://www.sightunpacked.com/destinations/ecuador/quito/plaza-san-francisco/"]
    ],terrain,fort,fortScale,
    build(art,{renderer,model,stamp,sceneryFrame}){
      const ground=terrain.build(renderer,art.camera);
      const scene=createFieldScenery(ground,sceneryFrame,terrain.color,art.camera.pitch);
      model("san-francisco",fort,heading);
      function add(name,parts,u,v,size,turn=0){
        model(name,parts);
        scene.place(name,u,v,size,heading+turn);
      }
      atrium(add);
      cloister(add);
      palacio(add);
      ladera(add);
      bolivar(add);
      sucre(add);
      benalcazar(add);
      jardines(add);
      return {...scene,terrain:ground,name:this.name,description:this.description,hasMotion:false,
        drawEnemyFort(ctx,x,y,scale){stamp(ctx,"san-francisco",x,y,scale*fortScale);}
      };
    }
  },threshold*fortScale));
})();
