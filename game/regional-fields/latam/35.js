"use strict";

(() => {
  const {box,oval,taper,rod}=fieldShapes;
  const heading=battleArt.camera.heading, fortScale=1.98, porch=35;
  const juarez=655, eje=-407, madero=736, venus=[403,607];
  const {noise,hash}=createFieldTerrainGrid();
  const colors={
    piedra:"#cfc2b4", losa:"#d9cfc1", junta:"#bcafa7", cenefa:"#a28c84", borde:"#e9dbc2",
    basalto:"#847978", cantera:"#b8948c", andador:"#d6c7b5", marmol:"#e5d7c3", granito:"#afa59e",
    concreto:"#b9b3af", umbral:"#a39993", asfalto:"#636475", carril:"#737584", blanco:"#e1ded7",
    ocre:"#deb36a", cebra:"#d4d4c8", vado:"#908d90", acera:"#cbc1b8", laja:"#c3aea4", adoquin:"#ae9b95",
    pasto:"#8fae61", prado:"#a5bd73", jardin:"#799759", mirto:"#51724d", boj:"#658950",
    tierra:"#797050", flor:"#9981b0", lila:"#bd9acc", sombra:"#618763", hoja:"#77985d",
    mineral:"#b8b9b1", tezontle:"#926b67", pared:"#8c8980"
  };
  const walkableMaterials=new Set(["piedra","losa","junta","cenefa","borde","basalto","cantera",
    "andador","marmol","granito","concreto","umbral","blanco","cebra","vado","acera","laja","adoquin","mineral","tezontle"]);
  const repeat=(v,size)=>Math.abs(v-size*Math.round(v/size));
  function garden(u,d){
    // 矩形の縁に、渦巻く刈り込みと二つの円い結び目を収める。
    const a=Math.abs(u-329),b=Math.abs(d-278);
    const edge=Math.min(123-a,70-b,176-a-b);
    if(edge<0)return null;
    if(edge<5)return {z:3.5,material:"borde"};
    if(edge<10)return {z:3.5,material:"tierra"};
    const curl=Math.hypot(a-56,d-278),bud=Math.hypot(a-58,d-275);
    const hedge=edge<17||Math.abs(curl-39)<6||bud<14||
      Math.abs(d-278-24*Math.sin((u-329)*.042))<5&&a<47;
    if(hedge)return {z:10.5,material:edge<17||curl>40?"mirto":"boj"};
    return {z:3.5,material:curl>43?"pasto":bud<21?"flor":"prado"};
  }
  function alameda(u,v){
    const x=u-venus[0],y=v-venus[1],r=Math.hypot(x,y);
    const block=Math.min(v-416,565-u);
    const walk=Math.min(Math.abs(.76*x+.65*y),Math.abs(.76*x-.65*y),
      Math.abs(u-230)-6,Math.abs(v-799),r-62,block);
    if(r<62)return {z:0,material:r>56?"cantera":r>49?"marmol":"granito"};
    if(walk<17)return {z:0,material:walk>12?"borde":repeat(u+v,27)<2?"andador":"marmol"};
    if(walk<22)return {z:3.5,material:"mineral"};
    const fleck=hash(Math.floor(u/4),Math.floor(v/4)),shade=noise(u/67,v/58);
    const tint=shade>.61?"prado":shade>.38?"pasto":fleck>.33?"jardin":"hoja";
    return {z:3.5,material:walk<29?"mirto":block<78&&fleck>.78?"lila":walk<37&&fleck>.66?"flor":tint};
  }
  function sample(u,v){
    const side=Math.abs(v), j=u-juarez, e=v-eje;
    const slab=hash(Math.floor(u/24),Math.floor(v/17));
    // 東西のフアレス通りと南北のエヘ・セントラル。マデロ側は歩行者通り。
    if(Math.abs(e)<42){
      const across=Math.abs(u-madero)<32||Math.abs(u-403)<21;
      const paint=repeat(v+4,14)<4.9;
      return {z:0,material:across?(paint?"blanco":"carril"):
        Math.abs(e)>37?"basalto":Math.abs(e+26)<2.4?"ocre":
        Math.abs(e-8)<2.1&&repeat(u,37)<11?"blanco":"asfalto"};
    }
    if(Math.abs(j)<43&&e>=42){
      const across=side<=205||Math.abs(v-393)<22||Math.abs(v+320)<20;
      const paint=repeat(j,15)<3.9;
      return {z:0,material:across?(paint?"cebra":"vado"):
        Math.abs(j)>=39?"basalto":Math.abs(j+17)<2.4?"ocre":
        Math.abs(j-12)<2.5&&repeat(v,43)<12?"blanco":"carril"};
    }
    if(e< -42){
      if(Math.abs(u-madero)<35)return {z:0,material:Math.abs(u-madero)>30?"basalto":
        repeat(v,32)<2?"cantera":slab>.7?"marmol":"andador"};
      if(e> -62||Math.abs(u-403)<24||Math.abs(v+577)<15)
        return {z:0,material:repeat(u,30)<2?"granito":"acera"};
      return {z:0,material:slab>.54?"umbral":"concreto"};
    }
    if(u>=juarez+43){
      if(u<juarez+58)return {z:0,material:side<204?"borde":side<211?"ocre":"mineral"};
      if(side>200){
        const a=Math.abs(u-879),b=Math.abs(side-248);
        if(v>0&&a<128&&b<33&&a+b<149){
          if(a>121||b>27||a+b>143)return {z:3.5,material:"mineral"};
          return {z:3.5,material:slab>.76?"pasto":"sombra"};
        }
        if(v<0&&u>924&&u<1034&&side>207&&side<240){
          return {z:3.5,material:u<930||u>1028||side<211||side>236?"mineral":"sombra"};
        }
        if(v>302&&u>810){
          if(Math.abs(v-600)<10||Math.abs(u-1106)<20)return {z:0,material:"granito"};
          if(u>927&&u<1026&&v>403&&v<507)
            return {z:0,material:repeat(u,21)<3||repeat(v,21)<3?"borde":"cantera"};
          return {z:0,material:slab>.65?"laja":"concreto"};
        }
      }
      if(u>1106){
        if(Math.abs(u-1243)<20||Math.abs(v-179)<15)return {z:0,material:"adoquin"};
        if(u>1310&&u<1394&&v>30&&v<152)
          return {z:0,material:repeat(u,24)<3||repeat(v,24)<3?"marmol":"jardin"};
        return {z:0,material:slab>.52?"laja":"concreto"};
      }
      const curb=repeat(u-731,84), ribbon=repeat(v,109);
      return {z:0,material:side>184&&side<193?"tezontle":ribbon<4?"adoquin":
        curb<4?"borde":slab>.68?"acera":"laja"};
    }
    if(v>390&&u<588)return alameda(u,v);
    if(v>360||u>573)return {z:0,material:repeat(v,36)<2?"granito":
      Math.abs(u-601)<3||Math.abs(v-379)<3?"borde":slab>.6?"acera":"concreto"};
    if(side>204&&u>202&&u<455){
      const parterre=garden(u,side);
      if(parterre)return parterre;
    }
    // 白い柱廊から広がる扇状の敷石。半円の目地を左右の植え込みの縁まで通す。
    const r=Math.hypot(u-63,v*.97);
    const broad=repeat(r-26,92),small=repeat(r-26,23);
    const radial=repeat(Math.atan2(v,u-63),Math.PI/12)*r;
    let material=slab>.55?"piedra":"losa";
    if(u<0&&side>78){
      const s=Math.hypot((u+46)*.78,side-200);
      if(s<101)return {z:s>94?3.5:0,material:s>94?"borde":s>76?"mirto":s>57?"pasto":s>51?"cantera":"jardin"};
    }
    if(u>73&&r<506&&side<206){
      if(broad<4.6)material="cenefa";
      else if(broad<10)material="borde";
      else if(small<1.65||radial<1.7)material="junta";
    }else if(repeat(v+(Math.floor(u/18)%2)*13,32)<1.8)material="junta";
    if((side>193&&side<198)||(u>552&&u<560))material="cantera";
    if(side>201&&side<206||u>564&&u<570)material="borde";
    return {z:0,material};
  }
  const terrain={
    base:"land",color:colors.piedra,floorColor:colors.piedra,colors,walkableMaterials,
    sample,features:[],isWater:()=>false,
    build(renderer,camera){return bakeRegionalSurface(renderer,camera,this,375,2,[.72,.82,.92,1,1.09,1.18,1.26]);}
  };

  function bellasArtes(){
    const p=[];
    // 舞台上の矩形の塔と、両側の低い楽屋棟。西面の中央にも小さな玄関がある。
    p.push(box(0,-6,1,32,26,1,"ash"),box(0,-9,11,30,22,10,"iv"),
      box(0,-10,5,31,22,1,"ash"),box(0,-12,20,31,20,1,"ash"),
      box(0,-10,22,32,23,1,"iv"),box(0,-11,23,30,21,.6,"steel"),
      box(0,-18,26,19,13,5,"ash"),box(0,-17,29,20,14,1,"iv"),
      box(0,-17,32,21,14,.8,"iv"),box(0,-17,33,19,12,.8,"steel"),
      box(0,-17,34,12,9,.8,"ash"));
    for(const sign of [-1,1]){
      for(const y of [-28,-21,-13,-5]){
        p.push(box(30*sign,y,12,1,2,5,"slate"),oval(31*sign,y,16,1,2,2,"deep"),
          box(31*sign,y,12,1,.6,5,"iv"),box(31*sign,y-3,12,1,1,6,"iv"),
          box(19*sign,y,26,.7,2,1.8,"slate"));
      }
      p.push(box(sign*31,-13,8,2,6,8,"iv"),oval(sign*33,-13,10,1,5,6,"ash"),
        oval(sign*34,-13,9,1,3,4,"deep"),box(sign*34,-13,5,1,3,4,"deep"),
        box(sign*33,-13,7,2,5,1,"iv"),box(sign*33,-13,1,2,6,1,"ash"),
        box(sign*31,-24,13,1,1.7,5,"deep"),box(sign*31,-4,13,1,2,5,"slate"),
        box(sign*31,-24,6,1,2,1,"steel"),box(sign*31,-4,6,1,2,1,"steel"));
      for(const y of [-26,-20,-14,-8,-2])p.push(box(sign*31,y,18,1,2,1,"slate"));
    }
    // 白大理石の前面。翼棟の端は丸窓、内側は人物像を挟む縦長の窓。
    p.push(box(0,9,11,32,11,11,"iv"),box(0,9,2,33,12,1,"ash"),
      box(0,10,20,33,12,1,"ash"),box(0,10,22,34,12,1,"iv"),
      box(0,10,24,31,10,1,"ash"),box(0,10,25,32,10,.6,"iv"));
    for(const sign of [-1,1]){
      const end=27*sign, niche=18*sign;
      p.push(box(end,21,10,5,1,10,"ash"),oval(end,22,12,4,1,5,"slate"),
        box(end,22,7,3,1,5,"deep"),box(end,23,8,.65,.7,6,"steel"),
        box(end,23,15,1,1,2,"iv"),box(end,23,10,4,.8,.55,"iv"),
        box(niche,21,11,3,1,7,"slate"),box(niche,22,10,.7,1,7,"steel"),
        box(niche,23,4,2,2,3,"iv"),rod(niche,24,7,niche+sign,24,12,1.6,"ash"),
        oval(niche+sign,24,14,1.3,1.2,1.4,"iv"));
      for(const x of [13,22,32])p.push(taper(x*sign,22,1,17,1.7,1.25,1,"iv"),
        box(x*sign,22,2,2,2,1.5,"ash"),box(x*sign,22,18,2,2,1,"iv"));
      for(const y of [1,8,15])p.push(box(32*sign,y,11,1,2,6,"deep"),
        oval(33*sign,y,15,1,2,3,"slate"),box(33*sign,y,11,1,.65,6,"iv"),
        box(33*sign,y-3,12,1,1,8,"iv"));
      for(const x of [18,23,28,32])p.push(box(x*sign,21,23,1,1,1.4,"iv"));
    }
    // 三連の鉄扉は一段奥へ。半円の庇とそれを支える柱の間から広場へ出る。
    p.push(box(0,21,13,13,4,13,"iv"),oval(0,23,18,13,3,12,"iv"),
      oval(0,25,18,11,1.8,10,"slate"),oval(0,26,18,9,1.5,8,"cobalt"),
      box(0,26,8,11,1,8,"ash"),box(0,27,7,10,1,7,"deep"),
      box(0,28,5,4,1,5,"ink"),box(0,28,12,10,1,1,"bronze"),
      box(0,28,11,10,1,.75,"gold"));
    for(const x of [-7,-4,0,4,7]){
      const high=18+Math.sqrt(73-x*x);
      p.push(rod(x,27,17,x,27,high,.7,"sky"));
    }
    for(const x of [-9,-4,4,9])p.push(box(x,28,6,.7,1,6,"bronze"));
    for(const x of [-13,-10,-6,6,10,13]){
      const y=Math.round(24+6*Math.sqrt(1-(x/14)**2));
      p.push(box(x,y,1,1.6,1.5,1,"ash"),taper(x,y,2,10,1.25,1.1,1,"iv"),
        box(x,y,12,1.6,1.6,1,"iv"));
    }
    p.push(taper(0,24,12,1,14,14,.56,"slate"),taper(0,24,14,1,14,13,.56,"iv"),
      taper(0,24,16,1,12,12,.55,"steel"));
    for(let i=0;i<=14;i++){
      const a=i*Math.PI/14;
      p.push(rod(12*Math.cos(a),24+6.5*Math.sin(a),16,12*Math.cos(a),24+6.5*Math.sin(a),17.2,.6,"iv"));
      if(i<14){
        const b=(i+1)*Math.PI/14;
        p.push(rod(11*Math.cos(a),27,18+10*Math.sin(a),
          11*Math.cos(b),27,18+10*Math.sin(b),1.4,"slate"),
          rod(12*Math.cos(a),27,18+11*Math.sin(a),
          12*Math.cos(b),27,18+11*Math.sin(b),1,"iv"));
      }
    }
    for(const sign of [-1,1]){
      p.push(rod(0,28,19,sign*6,28,21,.85,"iv"),rod(sign*3,28,18,sign*7,28,19,.8,"ash"),
        rod(sign*8,27,24,sign*13,26,28,1.1,"iv"),oval(sign*11,26,24,2,2,2.8,"iv"));
    }
    p.push(oval(0,28,20,1.4,1,3,"iv"),oval(0,28,24,1.2,1,1.1,"iv"),
      box(0,26,28,4,1,1,"iv"));
    // 低い両脇の陶板屋根と、中央の大きなドーム。裾は赤く、頂部ほど黄が強い。
    function cupola(cx,cy,z,rx,ry,rise,ribs){
      const ratio=ry/rx;
      p.push(taper(cx,cy,z-3,2,rx+.5,rx,ratio,"ash"),taper(cx,cy,z-1,1,rx+1,rx+1,ratio,"iv"));
      const rim=t=>rx*Math.sqrt(1-t*t);
      for(let level=0;level<rise;level++){
        const h=level/rise;
        const tile=h<.17?"redTile":h<.38?"red":h<.8?"sun":"gold";
        p.push(taper(cx,cy,z+level,1,rim(h),Math.max(2,rim((level+1)/rise)),ratio,tile));
      }
      for(let i=0;i<ribs;i++){
        const a=(i+.5)*Math.PI*2/ribs;
        const arc=t=>[cx+rx*Math.cos(a)*Math.cos(t),cy+ry*Math.sin(a)*Math.cos(t),z+rise*Math.sin(t)];
        for(let k=0;k<4;k++)p.push(rod(...arc(k*Math.PI/8),...arc((k+1)*Math.PI/8),
          rx>10?.84:.66,i%2===0?"redTile":"gold"));
      }
    }
    for(const sign of [-1,1]){
      cupola(23*sign,9,27,8.3,10,7,9);
      p.push(oval(23*sign,9,34,2.3,2,1,"bronze"));
    }
    cupola(0,10,30,14,13.5,13,14);
    p.push(taper(0,10,42,2,5,3,1,"bronze"));
    for(const side of [-1,1]){
      p.push(rod(3*side,9,43,2*side,10,47,1.3,"patina"),
        rod(side*3,10,44,side*5,10,47,1,"bronze"),
        rod(0,10,49,side*5,10,51,1,"bronze"),rod(side*3,10,49,side*5,10,49,.8,"bronze"));
    }
    p.push(oval(0,10,48,2,1.8,2,"bronze"),oval(-1,10,50,1.2,1,1,"gold"),
      rod(1,10,49,6,13,51,1.1,"patina"),rod(-1,10,49,-6,7,51,1.1,"patina"));
    return p;
  }

  // 天馬の台座は広い二段の白石。騎手の姿勢と翼、前脚は四群で異なる。
  function pegasus(neck,foreleg,paw,wing,crest,tail,torch){
    const p=[box(0,0,1,18,11,1,"ash",1),box(0,0,3,16,10,1,"iv"),
      box(0,0,8,14,8,4,"iv",1),box(0,8,8,7,1,2,"ash"),
      box(0,0,12,15,9,1,"ash"),box(0,0,14,16,10,1,"iv"),
      oval(0,0,16,14,7,2,"patina"),oval(-4,0,22,6,4,6,"bronze"),
      rod(-8,-2,22,-10,-3,16,1.8,"bronze"),rod(-5,3,20,-3,5,16,1.7,"bronze"),
      rod(-9,0,23,...tail,2,"patina"),rod(...tail,-14,2,16,1.2,"bronze"),
      rod(-4,0,23,6,0,27,4,"bronze"),oval(5,0,27,4,4,5,"patina"),
      rod(6,0,28,...neck,3,"bronze"),rod(...neck,neck[0]+5,-1,neck[2]-2,2,"patina"),
      rod(neck[0]-1,0,neck[2],neck[0]-2,0,neck[2]+3,1,"bronze"),
      rod(7,2,27,...foreleg,1.65,"bronze"),rod(...foreleg,...paw,1.25,"bronze"),
      rod(6,-3,26,13,-3,25,1.5,"patina"),rod(13,-3,25,15,-4,21,1.25,"bronze"),
      rod(0,0,27,crest,0,33,2,"patina"),oval(crest,0,36,1.9,2,2,"bronze"),
      rod(crest,0,32,...torch,1.1,"bronze"),rod(crest,1,31,7,2,31,1,"patina"),
      oval(1,5,20,2,2,4,"bronze"),oval(1,5,25,1.5,1.5,1.8,"patina")];
    for(const [back,height,spread] of wing){
      p.push(rod(2,0,27,back*.56,spread,height-4,2.3,"patina"),
        rod(back*.56,spread,height-4,back,spread+1,height,1.3,"bronze"),
        rod(back*.6,spread,height-7,back-3,spread+1,height-3,1.4,"patina"),
        rod(-1,spread*.6,28,back-4,spread,height-7,1.3,"bronze"));
    }
    return p;
  }

  function fountain(){
    const stone=[taper(0,0,0,2,34,33,1,"ash"),taper(0,0,2,2,32,34,1,"iv"),
      taper(0,0,4,1,34,34,1,"tan"),taper(0,0,4,1,30,30,1,"sea"),
      taper(0,0,5,1,27,26,1,"sky"),taper(0,0,6,3,11,9,1,"ash"),
      taper(0,0,9,5,7,5,1,"slate"),taper(0,0,14,2,7,8,1,"ash"),
      taper(0,0,16,1,8,7,1,"patina"),taper(-1,0,17,10,4,2,1,"patina"),
      oval(-1,0,28,2.3,2,4,"bronze"),oval(-2,0,33,1.9,2,2.4,"patina"),
      rod(-2,0,30,-6,1,27,1.3,"patina"),rod(-6,1,27,-1,2,24,1,"patina"),
      rod(0,0,29,5,0,31,1,"bronze"),rod(5,0,31,3,0,35,1,"patina"),
      oval(4,0,22,2.5,2.5,3.6,"patina"),oval(5,0,27,1.7,1.7,1.8,"bronze"),
      rod(4,1,23,8,3,25,1.2,"patina"),rod(4,-1,23,7,-4,28,1,"bronze")];
    const paths=[];
    // 一周する細い湧き口から、それぞれの内側へ着水する短い水の弧。
    for(let i=0;i<9;i++){
      const a=Math.PI*2*i/9,x=Math.cos(a),y=Math.sin(a);
      stone.push(oval(24*x,24*y,6,1.9,1.9,1,"foam"));
      const h=i%3===0?10:6;
      paths.push([0,.25,.5,.75,1].map(t=>[(24-9*t)*x,(24-9*t)*y,6+4*t*(1-t)*h]));
    }
    return {stone,motion:{type:"fountain",width:1.35,paths}};
  }

  const lampara=[
    box(0,0,1,5,5,1,"ash"),taper(0,0,2,8,3.2,1.7,1,"patina"),
    rod(0,0,9,0,0,35,1.4,"bronze"),taper(0,0,24,4,2,3,1,"patina"),
    rod(0,0,26,-7,0,31,1.3,"patina"),rod(0,0,26,7,0,31,1.3,"patina"),
    oval(-7,0,33,2.4,2.4,3,"iv"),oval(7,0,33,2.4,2.4,3,"iv"),oval(0,0,37,3.2,3.2,4,"iv"),
    taper(0,0,40,2,3,1,1,"bronze")];
  const ironSeat=[box(-13,0,4,1.6,4,4,"patina"),box(13,0,4,1.6,4,4,"patina"),
    box(0,0,8,16,5,1,"wood"),box(0,4,12,16,1,2,"patina"),box(0,4,16,16,1,1,"bronze"),
    rod(-15,-4,9,-15,4,13,1.2,"patina"),rod(15,-4,9,15,4,13,1.2,"patina")];
  const semaforo=[taper(0,0,0,4,3,2,1,"slate"),rod(0,0,3,0,0,30,1.65,"gold"),
    box(0,0,29,3,2,6,"charcoal"),box(0,2,32,1.55,1,1.6,"red"),box(0,2,26,1.5,1,1.5,"patina"),
    box(0,0,34,4,3,.8,"deep"),box(0,0,17,4,2,4,"bronze"),box(0,2,17,2,1,2,"lime")];

  function jacaranda(){
    const p=[rod(-3,0,0,-1,0,20,3.2,"umber"),rod(-1,0,17,-12,1,36,2.2,"wood"),
      rod(0,0,20,8,-6,38,2.4,"umber"),rod(-1,0,18,17,7,33,2.1,"wood"),
      rod(8,-6,32,-5,-1,47,1.65,"wood"),rod(-11,1,31,-22,-6,37,1.7,"umber"),
      rod(-11,1,31,-10,15,38,1.9,"wood"),rod(15,6,32,26,3,40,1.5,"wood")];
    for(const [x,y,z,w,d,h] of [[-21,-7,41,12,10,9],[-12,14,39,13,13,8],
      [2,4,43,14,17,10],[16,11,39,13,11,8],[23,1,43,11,10,7],
      [14,-12,45,15,11,9],[-10,-6,49,14,14,9],[0,8,50,10,10,8]]){
      p.push(oval(x,y,z-2,w,d,h,"plum"),oval(x-1,y+1,z+3,w-1,d,h-2,"lil"),
        oval(x-4,y+1,z+6,w*.48,d*.65,3,"lil"));
    }
    p.push(oval(17,17,33,6,4,3,"moss"),oval(-27,-12,38,5,4,4,"plum"),
      oval(-9,22,43,6,5,4,"lil"),oval(14,-16,52,5,5,3,"lil"),oval(22,11,43,5,6,5,"lil"));
    return p;
  }
  const forkedBloom=[
    rod(1,-3,0,-1,0,24,3.1,"umber"),rod(-1,0,21,14,1,36,2.3,"wood"),
    rod(-1,0,16,-8,3,27,2.9,"wood"),rod(-8,3,27,-17,2,43,1.7,"umber"),
    rod(-8,3,25,-4,13,35,1.8,"umber"),rod(0,0,25,4,-4,45,2.2,"wood"),
    oval(-20,0,43,12,14,8,"plum"),oval(-16,-2,49,13,14,7,"lil"),
    oval(3,-10,48,17,14,9,"plum"),oval(7,-6,54,12,12,7,"lil"),
    oval(17,2,37,14,11,8,"plum"),oval(21,-1,44,10,12,7,"lil"),
    oval(0,12,39,15,13,9,"plum"),oval(-3,13,45,14,13,7,"lil"),
    oval(-16,9,42,9,8,6,"lil"),oval(-23,10,46,6,6,4,"lil"),
    oval(7,17,41,8,6,4,"moss"),oval(-10,4,51,7,7,6,"lil")];
  const youngBloom=[
    rod(0,0,0,1,1,18,2.2,"umber"),rod(0,1,15,12,2,28,1.4,"wood"),
    rod(1,1,14,-4,-6,27,1.6,"wood"),rod(-4,-5,25,-15,-8,30,1.6,"umber"),
    oval(-13,-7,31,11,9,7,"plum"),oval(-11,-5,36,12,9,6,"lil"),
    oval(11,3,29,13,12,6,"moss"),oval(8,5,33,12,11,8,"plum"),
    oval(13,6,37,10,8,6,"lil"),oval(-3,6,38,11,11,8,"lil"),
    oval(-7,13,43,7,5,4,"lil"),oval(-16,1,37,5,6,4,"lil")];
  const fresno=[
    rod(-1,1,0,0,1,34,3.6,"umber"),rod(1,1,23,16,-3,37,2.6,"wood"),
    rod(-1,1,20,-15,5,30,2.1,"wood"),rod(-7,3,23,-1,14,36,1.7,"umber"),
    oval(0,-9,40,24,15,16,"moss"),oval(16,-2,39,16,16,13,"moss"),
    oval(-17,2,35,14,16,12,"moss"),oval(1,12,39,21,16,14,"moss"),
    oval(-13,-5,47,13,12,10,"lime"),oval(10,-6,50,14,12,10,"moss"),
    oval(8,1,53,11,12,7,"lime"),oval(-3,12,46,13,10,7,"moss"),
    oval(-20,10,39,8,7,7,"lime"),oval(20,5,43,8,10,7,"moss")];
  const pollard=[rod(0,0,0,0,0,24,2.8,"wood"),rod(0,0,16,10,3,25,1.5,"umber"),
    rod(0,0,13,-11,2,22,1.8,"wood"),oval(0,0,27,19,16,12,"moss"),
    oval(-10,-3,30,12,11,9,"moss"),oval(8,4,34,13,10,8,"lime"),
    oval(1,-6,36,11,11,9,"moss")];
  const undergrowth=[oval(0,0,3,20,9,3,"moss"),rod(-14,0,2,-9,3,11,2,"lime"),
    rod(-13,1,3,-20,0,8,1.7,"moss"),oval(-9,3,12,3,3,3,"lil"),
    oval(8,1,6,12,8,5,"moss"),rod(7,0,4,11,-2,14,1,"moss"),
    oval(11,-2,14,3,3,2,"iv"),oval(-1,4,8,5,4,3,"plum")];

  // マデロ通り南角のガラス塔。時計帯の上で水平断面を絞り、鉄塔まで一本につなぐ。
  function latinoamericana(){
    const p=[box(0,0,2,15,15,2,"slate"),box(0,0,8,15,15,5,"steel"),
      box(0,0,13,16,16,.8,"iv"),box(0,0,15,11,11,2,"sky"),
      box(0,0,17,12,12,.7,"steel"),box(0,0,29,8,8,12,"sky")];
    for(const z of [5,8,11])p.push(box(0,0,z,15,15,1,"cobalt"),box(0,0,z+1,15,15,.45,"steel"));
    for(const x of [-13,-7,0,7,13])p.push(box(x,15,6,.8,1,6,"steel"),box(15,x,6,1,.8,6,"steel"));
    p.push(box(0,16,3,6,1,3,"deepTeal"),box(0,17,3,4,1,3,"ink"),
      box(0,18,3,.6,.55,3,"gold"),box(0,18,7,7,4,.7,"iv"),
      box(0,21,6,7,1,.6,"gold"));
    for(let z=19;z<=41;z+=2)p.push(box(0,0,z,8,8,.48,"cobalt"));
    for(const i of [-8,-3,3,8])p.push(box(i,8,30,.5,.6,12,"steel"),box(8,i,30,.6,.5,12,"steel"));
    p.push(box(0,0,42,9,9,.75,"steel"),box(0,0,44,8,8,1,"deepTeal"),
      box(0,0,46,8,8,.6,"iv"),box(0,0,47,6,6,1,"sky"),
      box(0,0,48,6,6,.6,"steel"),box(0,0,49,4,4,1,"slate"),
      box(0,0,50,4,4,1,"steel"),taper(0,0,51,5,2.5,1,.9,"slate"),
      rod(0,0,55,0,0,60,.8,"steel"),rod(0,0,60,0,0,61,.8,"red"),
      rod(-5,2,48,-5,2,53,.6,"deep"),rod(4,1,49,4,1,52,.75,"slate"));
    for(const i of [-6,-4,-1,2,5])p.push(box(i,8,44,.75,.6,.6,"sun"),box(8,i,44,.55,.6,.6,"gold"));
    return p;
  }
  function guardiola(){
    const p=[box(0,0,19,30,25,19,"ash",2),box(0,0,3,30,25,3,"slate"),
      box(0,0,8,31,26,1.5,"iv"),box(0,0,37,31,26,1.5,"iv"),
      box(0,0,40,27,22,2,"ash"),box(2,0,43,19,17,1.5,"steel"),
      box(1,-7,46,6,5,2,"iv")];
    for(let z=12;z<=35;z+=5){
      p.push(box(0,25,z,26,1,1.4,"slate"),box(30,0,z,1,21,1.4,"deep"));
      for(const x of [-21,-14,-7,0,7,14,21])p.push(box(x,26,z,1,1,1.6,"iv"));
      for(const y of [-14,-7,0,7,14])p.push(box(31,y,z,1,1,1.6,"ash"));
    }
    p.push(box(0,26,4,6,1,4,"deep"),box(0,29,8,9,4,.85,"steel"));
    for(const x of [-25,-16,-7,7,16,25])p.push(box(x,26,4,1,1,4,"iv"));
    return p;
  }
  function banco(){
    const p=[box(0,0,16,30,24,16,"tan"),box(0,1,1,31,25,1,"ash"),
      box(0,1,10,31,25,1,"iv"),box(0,1,27,31,25,1,"iv"),box(0,1,32,32,26,1,"iv"),
      box(1,-2,34,25,18,1,"ash"),box(0,25,8,8,2,8,"deep"),
      oval(0,25,15,8,2,6,"slate")];
    for(const x of [-25,-16,16,25]){
      p.push(box(x,25,5,3,1,4,"deep"),oval(x,25,8,3,1,2,"slate"),
        box(x,25,19,2,1,6,"slate"),box(x,25,29,2,1,1,"deep"));
    }
    for(const x of [-21,-12,12,21]){
      p.push(taper(x,26,11,15,1.6,1.4,1,"iv"),box(x,26,26,2,2,1,"ash"));
    }
    for(const y of [-19,-13,-7,-1,5,11,17])p.push(box(-30,y,5,1,1.6,3,"deep"),
      box(-30,y,19,1,1.6,6,"slate"),box(-31,y,18,1,1.8,1,"iv"));
    for(const side of [-1,1])p.push(rod(side*8,27,23,side*5,27,26,1.7,"iv"),
      oval(side*7,27,27,1.7,1.7,2,"iv"));
    p.push(box(0,26,25,5,1,2,"ash"),box(0,27,23,10,2,.7,"iv"));
    return p;
  }
  function azulejos(){
    const p=[box(0,0,13,32,25,13,"ice"),box(0,0,2,32,26,2,"stoneShade"),
      box(0,0,12,33,26,.8,"tan"),box(0,0,26,33,26,.8,"tan"),
      box(0,0,27,30,22,.8,"redTile"),box(0,0,28,14,12,1,"steel"),
      box(0,0,29,12,10,1,"ice")];
    for(let z=5;z<26;z+=3){
      for(let x=-30+z%2*2;x<=30;x+=4)p.push(box(x,25,z,1,.6,1,"cobalt"));
      for(let y=-23+z%2*2;y<24;y+=4)p.push(box(-32,y,z,.65,1,1,"cobalt"));
    }
    for(const x of [-26,-15,0,15,26]){
      p.push(box(x,26,7,x?3:6,1,5,"tan"),box(x,27,6,x?2:4,1,x?4:6,"deep"),
        box(x,26,19,4,1,5,"tan"),box(x,27,19,2,1,4,"slate"),
        box(x,28,14,5,2,.65,"tan"),box(x,30,16,5,.8,.8,"bronze"),
        oval(x,25,26,4,1.4,2.5,"tan"),oval(x,25,30,1.4,1.4,2,"cobalt"));
    }
    for(const y of [-18,-7,4,15]){
      p.push(box(-33,y,18,1,4,5,"tan"),box(-34,y,18,.8,2,4,"deep"),
        box(-34,y,14,.8,5,1,"bronze"),box(-33,y,7,1,2,3,"slate"),
        oval(-32,y,29,1,1,2,"cobalt"));
    }
    p.push(box(-32,25,14,2,2,13,"tan"),oval(-32,25,29,2,2,3,"iv"),
      box(0,28,21,1,1,3,"wood"),oval(0,26,28,4,2,4,"tan"),oval(0,28,29,1.5,1,2,"iv"));
    return p;
  }

  // フアレス通りの向かい。隅の高い段塔から西の別館と屋上喫茶へ。
  function nacional(){
    const p=[box(0,0,16,26,22,16,"tan"),box(0,0,4,27,23,4,"stoneShade"),
      box(0,0,9,28,24,1,"iv"),box(0,0,32,27,23,1,"ash"),
      box(-4,2,37,20,18,4,"iv"),box(-7,6,43,14,12,2,"tan"),
      box(-9,7,46,11,10,1,"iv"),box(-11,8,50,8,7,4,"tan"),
      box(-11,8,54,6,6,1,"iv"),taper(-11,8,55,4,5,3,1,"patina")];
    for(const x of [-22,-15,-8,-1,6,13,20]){
      p.push(box(x,-22,5,2,1,3,"deep"),box(x,22,5,2,1,3,"deep"));
      for(const z of [13,18,23,28]){
        p.push(box(x,-22,z,2,1,1.55,"slate"),box(x,22,z,2,1,1.55,"slate"));
      }
      p.push(box(x-3,-23,21,1,.8,11,"iv"),box(x-3,23,21,1,.8,11,"iv"));
    }
    for(const y of [-17,-10,-3,4,11,18]){
      p.push(box(27,y,5,1,2,3,"steel"));
      for(const z of [13,18,23,28])p.push(box(26,y,z,1,2,1.5,"deep"));
      p.push(box(27,y-3,21,1,1,11,"iv"));
    }
    for(const x of [-18,-11,-4,3,10])p.push(box(x,-16,37,2,1,2,"slate"));
    for(const x of [-14,-10,-6])p.push(box(x,1,50,1,1,3,"slate"));
    p.push(box(0,24,4,6,1,4,"deep"),box(0,26,9,11,4,1,"steel"));
    return p;
  }
  function terraza(){
    const p=[box(0,0,17,32,21,17,"ash"),box(0,0,5,33,22,4,"deepTeal"),
      box(0,0,9,34,23,1,"iv"),box(0,0,34,34,23,1,"iv"),
      box(0,0,35,31,20,.75,"tan"),box(0,-7,38,27,10,3,"redTile"),
      box(0,-7,42,28,10,1,"iv")];
    for(const z of [13,18,23,28,32])p.push(box(0,0,z,32,21,1.35,"steel"),
      box(0,-21,z,30,1,1.3,"slate"),box(32,0,z,1,20,1.3,"sky"),
      box(0,21,z,29,1,1.4,"slate"));
    for(const x of [-27,-17,-8,1,10,19,28])p.push(box(x,-22,21,1,1,12,"iv"),
      box(x,22,21,1,1,12,"iv"),box(x,22,4,1,1,4,"steel"));
    for(const x of [-19,2,22])p.push(rod(x,12,35,x,12,41,.8,"bronze"),
      taper(x,12,41,3,7,1,1,"red"),oval(x,12,44,1.5,1.5,1,"iv"));
    return p;
  }
  function galeria(){
    const p=[box(0,0,12,31,21,12,"clay"),box(0,0,3,32,22,3,"redTile"),
      box(0,0,24,33,23,1,"tan"),box(0,0,25,30,20,.65,"redTile"),
      box(3,5,27,13,7,2,"iv"),box(3,5,30,15,9,1,"steel")];
    for(const x of [-24,-12,0,12,24]){
      p.push(box(x,-22,6,4,1,5,"deep"),oval(x,-22,10,4,1,4,"deep"),
        box(x,-22,18,3,1,4,"iv"),box(x,-23,18,2,1,3,"slate"),
        box(x,-24,14,4,2,.7,"tan"),box(x,-26,16,4,.8,.75,"bronze"),
        box(x,22,6,4,1,5,"slate"),box(x,23,11,5,4,1,"red"),
        box(x,22,18,3,1,3,"deep"));
    }
    for(const y of [-15,-5,5,15])p.push(box(31,y,17,1,3,4,"tan"),
      box(32,y,17,1,2,3,"deep"),box(31,y,6,1,2,4,"slate"));
    return p;
  }
  const esquina=[
    box(0,0,14,22,23,14,"iv"),box(0,0,4,23,24,4,"tan"),
    box(0,0,10,23,24,1,"redTile"),box(0,0,27,24,25,1,"iv"),
    box(0,0,28,22,22,.6,"slate"),box(10,-10,31,10,10,3,"ash"),
    taper(11,-10,34,5,6,5,1,"deepTeal"),oval(11,-10,39,5,5,2,"deepTeal"),
    box(0,-24,6,14,1,4,"deep"),box(0,24,6,15,1,5,"deep"),
    box(0,26,11,21,5,1,"patina"),box(0,-23,18,20,1,4,"steel"),
    box(0,23,18,20,1,4,"sky"),box(22,0,18,1,21,4,"steel"),
    ...[-17,-8,1,10,19].flatMap(i=>[box(i,-24,18,1,1,6,"iv"),box(i,24,18,1,1,6,"iv"),
      box(23,i,18,1,1,6,"iv"),box(23,i,5,1,2,4,"slate")])];


  // ロペス通りの角。白い五層の水平窓、庇のある店舗、奥の赤い棟の間に中庭が開く。
  function lopez(){
    const p=[box(0,0,18,27,22,18,"iv",2),box(0,0,4,26,21,4,"deepTeal"),
      box(0,3,8,30,23,1,"tan",1),box(0,1,10,28,22,1,"iv"),
      box(0,0,36,28,23,1,"iv"),box(0,0,37,25,20,.75,"ash"),
      box(5,-4,39,11,7,2,"steel"),box(5,-4,42,12,8,1,"iv"),
      taper(-15,8,38,4,4,4,1,"slate"),taper(-15,8,42,2,4,3,1,"deep")];
    for(const z of [13,18,23,28,33]){
      p.push(box(0,0,z,27,22,1.4,"steel",1),box(0,-22,z,24,1,1.35,"slate"),
        box(27,0,z,1,19,1.4,"deepTeal"),box(0,22,z,24,1,1.4,"sky"));
    }
    for(const x of [-22,-10,4,17,24])p.push(box(x,-22,22,.8,1,13,"iv"),
      box(x,22,4,1.4,1,4,"iv"),box(x,-22,4,1,1,4,"tan"));
    for(const y of [-17,-3,11,18])p.push(box(27,y,22,1,1,13,"iv"));
    p.push(box(17,23,4,5,1,4,"ink"),box(17,24,4,.7,1,4,"gold"),
      box(17,27,9,8,5,1,"sea"),box(17,31,9,8,1,.7,"iv"),
      box(-13,-23,4,6,1,4,"ink"),box(-13,-24,4,.8,1,4,"tan"),
      box(-13,-25,8,8,4,1,"patina"));
    return p;
  }
  function casaRoja(){
    const p=[box(0,0,16,28,22,16,"redTile"),box(0,0,1,29,23,1,"slate"),
      box(0,0,11,29,23,1,"tan"),box(0,0,30,29,23,.8,"tan"),
      box(0,0,33,30,24,1,"iv"),box(0,0,34,26,20,.6,"clay"),
      box(-12,-4,36,9,12,2,"redTile"),box(-12,-4,39,10,13,1,"iv")];
    for(const x of [-21,-7,7,21]){
      for(const z of [16,25])p.push(box(x,22,z,4,1,4,"tan"),box(x,23,z,2.4,.9,3,"deep"),
        box(x,24,z-3,4,2,.8,"iv"),box(x,26,z-1,4,.8,.7,"bronze"));
      p.push(box(x,22,5,4,1,4,"slate"),oval(x,22,8,4,1,2,"deep"));
    }
    for(const y of [-14,-5,5,14]){
      p.push(box(28,y,6,1,2,4,"deep"),box(28,y,16,1,2,3,"steel"),box(28,y,25,1,2,3,"slate"));
    }
    for(const x of [5,17])p.push(taper(x,9,35,6,4,4,1,"charcoal"),oval(x,9,41,4,4,1.6,"stoneShade"));
    return p;
  }
  const cafeLateral=[
    box(0,0,12,22,22,12,"tan"),box(0,0,2,23,23,2,"stoneShade"),
    box(0,0,10,24,24,1,"iv"),box(0,0,24,24,24,1,"iv"),
    box(0,0,25,21,21,.5,"clay"),box(2,-2,26,12,14,.7,"patina"),
    box(2,-2,27,10,12,.55,"sky"),box(-1,23,5,17,1,5,"deepTeal"),
    box(-1,-22,5,17,1,4,"deep"),box(22,0,5,1,18,3,"slate"),
    ...[-15,-5,5,15].flatMap(x=>[box(x,-22,17,3,1,4,"iv"),box(x,-23,17,2,1,3,"deep"),
      box(22,x,17,1,3,4,"slate"),box(x,22,17,3,1,4,"deep"),
      box(x,26,10,5,6,1,"moss"),box(x,29,10,2,3,1,"iv")])];
  const horno=[
    box(0,0,8,23,30,8,"tan"),box(0,0,17,24,31,1,"iv"),box(0,0,18,22,29,.6,"redTile"),
    box(9,-8,20,9,17,2,"clay"),box(9,-8,23,10,18,1,"tan"),
    box(-12,22,24,4,4,6,"redTile"),box(-12,22,30,5,5,1,"ash"),
    box(-12,22,31,3,3,1,"charcoal"),box(-7,-11,20,5,11,2,"steel"),
    ...[-24,-12,0,12,24].flatMap(y=>[box(23,y,8,1,3,5,"slate"),box(-23,y,8,1,3,5,"deep")]),
    box(0,30,5,6,1,5,"deep"),box(0,32,12,10,3,1,"red")];
  const corredor=[
    box(0,0,7,32,13,7,"clay"),box(0,0,15,33,14,1,"tan"),
    box(0,0,16,31,12,.65,"redTile"),box(0,-8,19,31,3,3,"tan"),
    box(0,-8,22,32,4,1,"iv"),
    ...[-26,-13,0,13,26].flatMap(x=>[box(x,13,4,4,1,4,"deepTeal"),
      oval(x,13,8,4,1,4,"deepTeal"),box(x,15,12,4,2,1,"tan"),
      box(x,-13,6,4,1,4,"slate"),box(x,-13,11,5,1,.7,"ash")])];
  const sombrilla=[rod(0,0,0,0,0,17,1.1,"bronze"),taper(0,0,7,1,7,7,1,"iv"),
    taper(0,0,15,5,13,1,1,"sun"),oval(0,0,20,2,2,1,"redTile"),
    box(-11,0,4,2.8,3,4,"wood"),box(10,0,4,2.8,3,4,"wood")];
  function pasaje(){
    const p=[box(0,0,11,31,28,11,"ash"),box(0,0,5,31,28,5,"redTile"),
      box(0,0,10,33,30,1,"tan"),box(0,0,22,32,29,1,"iv"),
      box(0,0,23,30,27,.65,"slate")];
    for(const x of [-19,0,19])p.push(box(x,0,25,8,24,1,"steel"),
      box(x-1,0,27,6,23,1,"ice"),box(x-3,0,29,4,22,1,"iv"),
      box(x,-28,6,6,1,5,"deepTeal"),box(x,28,6,6,1,5,"deep"),
      box(x,30,10,8,4,1,"red"),box(x,-29,16,7,1,3,"slate"));
    for(const y of [-20,-10,0,10,20])p.push(box(31,y,16,1,3,3,"deepTeal"),
      box(31,y,6,1,3,4,"slate"),box(32,y,11,1,4,1,"iv"));
    return p;
  }
  // 路地に向くホテルの裏階段、屋上の水槽と引っ込んだ中庭。
  function hotel(){
    const p=[box(0,0,23,28,26,23,"tan",1),box(0,0,5,29,27,5,"redTile"),
      box(0,0,11,31,29,1,"iv"),box(0,0,45,30,28,1,"iv"),
      box(0,0,46,27,25,.7,"ash"),box(-9,0,49,13,14,3,"iv"),
      box(-9,0,52,14,15,1,"clay"),box(18,-6,50,6,8,4,"ash"),
      taper(16,13,47,6,5,5,1,"deepTeal"),oval(16,13,53,5,5,2,"patina")];
    for(let z=15;z<43;z+=8){
      for(const x of [-21,-11,0,11,21])p.push(box(x,-26,z,3,1,3,"slate"),
        box(x,-27,z-3,3,1,.55,"iv"),box(x,26,z,3,1,3,"steel"));
      for(const y of [-20,-7,7,20])p.push(box(28,y,z,1,4,2.5,"deep"),
        box(29,y,z-3,1,5,.6,"iv"));
    }
    for(const i of [-22,-13,-4,5,14,23])p.push(box(i,-27,5,3,1,4,"deep"),
      box(i,27,5,3,1,4,"slate"));
    p.push(box(0,29,7,11,4,1,"patina"),box(0,27,4,7,1,4,"deepTeal"),
      box(12,-27,25,2.5,2,18,"ash"));
    return p;
  }
  function patio(){
    const p=[box(0,0,1,32,28,1,"tan"),box(0,-18,16,32,10,16,"clay"),
      box(0,-18,32,33,11,1,"tan"),box(0,-18,33,31,9,.55,"redTile"),
      box(0,19,10,32,9,10,"tan"),box(0,19,20,33,10,1,"iv"),
      box(0,19,21,31,8,1,"redTile"),box(-24,0,13,8,11,13,"redTile"),
      box(24,0,13,8,11,13,"clay"),box(24,0,26,9,12,1,"tan"),
      box(-24,0,26,9,12,1,"iv"),box(0,0,2,14,8,.6,"iv"),oval(1,0,3,8,5,1,"moss"),
      box(0,28,5,6,1,5,"deep"),oval(0,28,10,6,1,5,"deep")];
    for(const x of [-26,-16,-5,6,17,27]){
      p.push(box(x,-28,7,3,1,4,"deep"),box(x,-28,18,3,1,4,"slate"),
        box(x,-29,14,3.5,1,.9,"iv"),box(x,-28,27,3,1,2,"steel"),
        box(x,-8,20,2,1,3,"deep"),box(x,28,15,2,1,3,"slate"));
    }
    for(const y of [-22,-12,-1,11,21])p.push(box(32,y,9,1,3,4,"deepTeal"),
      box(32,y,16,1,3,2,"slate"));
    return p;
  }
  const torreCorta=[
    box(0,0,13,20,21,13,"tan"),box(0,0,4,21,22,4,"patina"),
    box(0,0,9,22,23,1,"iv"),box(0,0,26,21,22,1,"iv"),
    box(0,0,27,19,20,.7,"redTile"),box(-11,9,29,7,8,2,"ash"),
    box(3,-9,30,10,6,3,"iv"),taper(3,-9,33,4,4,4,1,"patina"),
    box(0,-21,17,18,1,5,"slate"),box(0,21,17,18,1,5,"deep"),
    box(20,0,17,1,20,5,"sky"),box(0,23,8,12,4,1,"sea"),
    ...[-15,-8,-1,6,13].flatMap(x=>[box(x,-22,17,1,1,7,"tan"),box(21,x,17,1,1,7,"iv"),
      box(x,22,17,1,1,6,"iv"),box(x,-22,4,2,1,3,"steel")])];
  const imprenta=[
    box(0,0,12,24,30,12,"iv"),box(0,0,4,24,30,4,"deepTeal"),
    box(0,0,9,25,31,1,"tan"),box(0,0,24,25,31,1,"iv"),
    box(0,0,25,23,29,.6,"steel"),box(-6,-2,29,11,22,4,"ash"),
    box(-6,-2,33,12,23,.8,"slate"),box(13,13,28,5,10,3,"slate"),
    box(13,13,31,4,9,.75,"steel"),box(13,-18,29,6,9,4,"iv"),
    box(0,-30,16,20,1,4,"sky"),box(0,30,16,20,1,4,"deepTeal"),
    ...[-23,-13,-3,7,17,25].flatMap(y=>[box(24,y,16,1,3,4,"slate"),
      box(24,y,4,1,3,3,"steel"),box(25,y,12,1,4,.8,"tan")]),
    box(3,-31,4,6,1,4,"ink"),box(3,-32,4,1,.65,4,"gold"),
    box(3,-32,9,9,3,1,"red"),box(0,31,4,5,1,4,"ink"),box(0,32,4,.8,1,4,"tan")];
  const despacho=[
    box(0,0,14,30,15,14,"ash"),box(0,0,4,31,16,4,"tan"),
    box(0,0,9,32,17,1,"iv"),box(0,0,27,32,17,1,"iv"),
    box(0,0,28,30,15,.7,"redTile"),box(-13,1,30,12,9,2,"clay"),
    box(-13,1,33,13,10,1,"tan"),box(17,5,31,6,6,3,"steel"),
    ...[-23,-12,0,12,23].flatMap(i=>[box(i,16,5,4,1,4,"deep"),
      box(i,15,16,4,1,4,"cobalt"),box(i,15,23,4,1,2,"slate"),
      box(i,-15,18,4,1,5,"steel"),box(i,-16,13,5,1,.7,"iv")]),
    box(30,1,17,1,10,4,"slate"),box(30,1,5,1,9,3,"deepTeal")];

  const hotelAla=[
    box(0,0,17,28,24,17,"ash"),box(0,0,5,29,25,5,"tan"),
    box(0,0,11,30,25,1,"iv"),box(0,0,33,30,25,1,"iv"),
    box(0,0,34,28,24,.9,"slate"),box(-4,4,38,14,14,4,"iv"),
    box(-4,4,43,15,15,1,"steel"),box(-5,5,44,11,11,1,"sky"),
    box(20,-12,39,5,8,5,"tan"),box(20,-12,45,6,9,1,"iv"),
    ...[-20,-10,0,10,20].flatMap(x=>[box(x,-24,18,3,1,4,"deep"),box(x,-24,28,3,1,3,"slate"),
      box(28,x,23,1,3,8,"steel"),box(28,x,24,1,4,1,"iv"),
      box(x,24,22,3,1,7,"slate"),box(x,24,5,3,1,4,"patina")])];
  const vecindad=[
    box(0,0,11,31,20,11,"clay"),box(0,0,3,32,21,3,"tan"),
    box(0,0,22,32,21,1,"iv"),box(0,0,23,30,19,.8,"redTile"),
    box(-19,3,25,8,12,2,"tan"),box(-19,3,28,9,13,1,"iv"),
    box(3,4,25,7,9,2,"steel"),box(3,4,27,6,8,.7,"ice"),
    taper(23,-7,24,6,4,4,1,"bronze"),oval(23,-7,30,4,4,2,"slate"),
    ...[-25,-15,-5,5,15,25].flatMap(x=>[box(x,-20,13,3,1,5,"iv"),box(x,-21,13,2,1,4,"slate"),
      box(x,20,15,3,1,5,"deep"),box(x,20,5,2,1,4,"steel")]),
    box(31,3,15,1,13,3,"patina"),box(31,3,7,1,12,3,"deep")];
  function mercado(){
    const p=[box(0,0,14,30,27,14,"wood"),box(0,0,3,31,28,3,"redTile"),
      box(0,0,10,32,29,1,"tan"),box(0,0,27,32,29,1,"iv"),
      box(0,0,28,30,27,.7,"tan"),box(0,0,30,16,18,2,"steel"),
      box(0,0,33,14,15,1,"ice")];
    for(const x of [-24,-12,0,12,24]){
      p.push(box(x,-27,17,4,1,6,"tan"),box(x,-28,18,3,1,5,"deep"),
        box(x,27,6,4,1,5,"patina"),box(x,27,17,3,1,5,"slate"),
        box(x,29,11,5,3,.75,"sun"));
    }
    for(const y of [-20,-7,7,20])p.push(box(30,y,18,1,4,4,"deep"),
      box(31,y,15,1,5,1,"tan"),box(30,y,6,1,3,4,"slate"));
    for(const x of [-9,0,9])p.push(box(x,0,34,.8,15,.6,"steel"));
    return p;
  }
  const almacen=[
    box(0,0,14,30,24,14,"steel"),box(0,0,28,31,25,1,"iv"),
    box(0,0,29,29,23,.7,"slate"),box(10,-11,33,13,9,4,"ash"),
    box(10,-11,37,14,10,.8,"iv"),box(11,10,34,15,7,5,"steel"),
    box(11,10,39,16,8,.65,"iv"),box(-18,-2,32,6,15,3,"ash"),
    ...[-21,-8,5,18].flatMap(x=>[box(x,-24,14,4,1,8,"deepTeal"),
      box(x,24,12,3,1,9,"slate"),box(x,25,13,3,1,1,"iv")]),
    box(30,0,16,1,21,5,"cobalt"),box(30,0,7,1,21,3,"deep"),
    box(31,6,5,1,9,5,"charcoal"),box(32,6,5,1,1,5,"slate"),
    box(33,6,11,2,11,1,"sun"),box(31,-15,4,1,3,4,"deepTeal")];
  const taller=[
    box(0,0,13,27,29,13,"clay"),box(0,0,9,28,30,1,"tan"),box(0,0,25,28,30,1,"iv"),
    box(0,0,26,26,28,.7,"slate"),box(-11,0,28,10,25,2,"redTile"),
    box(-11,0,30,7,24,1,"tan"),box(-11,0,33,4,24,2,"iv"),
    box(13,1,29,8,19,3,"steel"),box(13,1,32,5,19,1,"sky"),
    ...[-18,-6,6,18].flatMap(x=>[box(x,-29,15,3,1,4,"deepTeal"),
      box(x,-29,5,3,1,3,"deep"),box(x,29,16,4,1,5,"slate"),box(x,29,6,3,1,4,"bronze")])];
  const alero=[
    box(0,0,8,32,17,8,"tan"),box(0,0,16,34,19,1,"iv"),
    box(0,0,17,32,17,.8,"redTile"),box(14,-4,20,12,8,3,"clay"),
    box(14,-4,23,13,9,.7,"iv"),box(-11,0,20,8,11,3,"ash"),
    ...[-25,-12,1,14,27].flatMap(i=>[box(i,17,7,4,1,5,"deepTeal"),
      box(i,-17,7,4,1,5,"slate"),box(i,19,13,5,3,1,"tan")])];

  const fort=bellasArtes();
  registerRegionalField(withJapanFortEntrance({
    country:"latam", id:35, key:"mexico", place:"メキシコ",
    name:"ベジャス・アルテス宮殿と紫の花の並木道",
    site:"メキシコシティ歴史地区・ベジャス・アルテス宮殿前広場とアラメダ公園",
    landmark:"ベジャス・アルテス宮殿",
    description:"オレンジ色に輝く三つのドームの下は、音楽やバレエを楽しむ白い大理石の宮殿。広場には翼を広げた天馬が四頭いる。春になると、隣のアラメダ公園ではジャカランダの花が並木道を紫に染める。",
    sources:[
      ["メキシコ市歴史地区管理局｜宮殿とアラメダ、銀行、展望塔の街区図","https://www.autoridadcentrohistorico.cdmx.gob.mx/storage/app/media/mapacentrohistorico.pdf#page=1"],
      ["クアウテモック区｜南正面の立面、柱廊、入口、銀行の方位","https://cuauhtemoc.cdmx.gob.mx/wp-content/uploads/2021/09/centro_completo_baja.pdf#page=146"],
      ["宮殿美術館｜アーチ両肩の像、大理石の彫刻、頂部の鷲","https://museopalaciodebellasartes.inba.gob.mx/wp-content/uploads/2023/09/Guia-Familiar-Arquitectura-Interactiva-2.pdf#page=8"],
      ["メキシコ国立自治大学美学研究所｜琥珀色の三つの陶製ドームと外周飾り","https://www.esteticas.unam.mx/revista_imagenes/inmediato/inm_fernandez01.html"],
      ["国立芸術文学院｜玄関の鉄扉、レリーフとテラスの彫刻","https://inba.gob.mx/prensa/21567/memoria-de-arte-y-arquitectura-recorrido-por-los-detalles-art-iacutesticos-interiores-y-exteriores-del-palacio-de-bellas-artes"],
      ["Palabra de Clío『広場と庭園』｜前庭の空撮、ドームの色帯、公園の舗装","https://palabradeclio.com.mx/src_pdf/Plaza_y_jardines.pdf#page=65"],
      ["メキシコ政府『メキシコ盆地』正面俯瞰写真｜両側の刈り込みと石の台","https://www.gob.mx/cms/uploads/attachment/file/56213/valle-de-mexico-OCDE.pdf#page=4"],
      ["メキシコ国立自治大学『公共空間と造形芸術』｜天馬四群の材質と台座","https://tesiunamdocumentos.dgb.unam.mx/ptd2018/abril/0772404/0772404.pdf#page=42"],
      ["メキシコ国立自治大学｜アラメダの長軸、斜めの園路と三角の芝地","https://tesiunamdocumentos.dgb.unam.mx/pd2008/0623529/0623529.pdf#page=85"],
      ["メキシコ市アラメダ管理計画｜噴水の位置、外周のジャカランダと園内植生","https://www.transparencia.cdmx.gob.mx/storage/app/uploads/public/5d9/f94/f68/5d9f94f68ff9a167659525.pdf#page=21"],
      ["歴史地区情報誌『Km Cero』139号｜園内の彫像噴水の配置と写真","https://centrohistorico.cdmx.gob.mx/storage/app/media/Km%20cero/KmCero139_Agosto2020.pdf#page=7"],
      ["メキシコ市観光局 ジャカランダ特集｜春の花色と開花時期","https://www.turismo.cdmx.gob.mx/storage/app/media/2026/guias_jacarandas/GACETA%20EDICION%20JACARANDA.pdf#page=6"],
      ["La Prensa 写真報道｜マデロ歩行者通りとエヘ・セントラルの横断歩道","https://oem.com.mx/la-prensa/metropoli/el-cruce-latino-el-paso-mas-transitado-de-latinoamerica-fotorreportaje-33479159"],
      ["メキシコ市観光局｜ラテンアメリカ塔の展望階と所在地","https://mexicocity.cdmx.gob.mx/venues/torre-latinoamericana/"],
      ["メキシコ市政府計画書 写真｜塔の青灰の窓帯、後退する頂部、アンテナ","https://www.proyectos.sedema.cdmx.gob.mx/datos/storage/app/media/docpub/GobiernoCDMX/Plan_Gob_2019-2024.pdf#page=114"],
      ["メキシコ市観光局｜グアルディオラ別館の階数とマデロ通り側の位置","https://mexicocity.cdmx.gob.mx/venues/edificio-guardiola/"],
      ["プエブラ・アメリカス大学｜青いタラベラの家の手すり、壺飾りと波形の胸壁","https://contexto.udlap.mx/wp-content/uploads/2024/09/Las-casas-de-elite-en-la-Nueva-Espana-CONTEXTO-UDLAP.pdf#page=10"],
      ["メキシコ市観光局｜メキシコ銀行の石造正面と別館との関係","https://mexicocity.cdmx.gob.mx/venues/bank-of-mexico/"],
      ["メキシコ国立自治大学｜ラ・ナシオナルの街角の二面と階段状の塔","https://tesiunamdocumentos.dgb.unam.mx/ptd2015/mayo/0729158/0729158.pdf#page=29"],
      ["メキシコ市観光局｜フアレス通り南のラ・ナシオナルと西隣の別館","https://mexicocity.cdmx.gob.mx/venues/edificio-la-nacional/"],
      ["メキシコ国立自治大学 アラメダ回廊の変遷｜ロペス通りの白い事務所と赤茶色の奥棟","https://tesiunamdocumentos.dgb.unam.mx/ptd2015/noviembre/0737989/0737989.pdf#page=50"],
      ["メキシコ国立自治大学 Docomomo México｜ロペス通り角の庇、低層の商店と五層の事務所","https://www.esteticas.unam.mx/Docomomo/boletin28/bolver2010.pdf#page=2"]
    ],
    terrain,fort,fortScale,
    build(art,{renderer,model,sceneryFrame,stamp}){
      const ground=terrain.build(renderer,art.camera);
      const scene=createFieldScenery(ground,sceneryFrame,terrain.color,art.camera.pitch);
      const put=(name,u,v,size=1,turn=0,motion)=>scene.place(name,u,v,size,heading+turn,motion);
      model("bellas-artes",fort);
      model("pegaso-alba",pegasus([9,0,35],[13,4,29],[16,4,24],
        [[-11,43,-6],[-17,39,6]],-2,[-16,-3,22],[2,1,39]));
      model("pegaso-lira",pegasus([11,0,34],[11,4,28],[15,4,27],
        [[-18,37,-6],[-9,44,5]],1,[-14,0,19],[4,1,36]));
      model("pegaso-viento",pegasus([7,0,36],[13,5,26],[12,4,22],
        [[-7,43,-7],[-17,42,5]],-3,[-15,-2,23],[-6,3,38]));
      model("pegaso-vuelo",pegasus([10,0,35],[14,4,30],[18,3,28],
        [[-14,40,-6],[-21,36,7]],2,[-13,3,21],[6,2,37]));
      model("farola",lampara);
      model("banco-hierro",ironSeat);
      model("semaforo",semaforo);
      model("jacaranda",jacaranda());
      model("jacaranda-bifurcada",forkedBloom);
      model("jacaranda-joven",youngBloom);
      model("fresno",fresno);
      model("copa-baja",pollard);
      model("agapanto",undergrowth);
      const fountainGroup=fountain();
      model("venus-y-cefiros",fountainGroup.stone);
      model("torre-latinoamericana",latinoamericana());
      model("guardiola",guardiola());
      model("banco-de-mexico",banco());
      model("azulejos",azulejos());
      model("la-nacional",nacional());
      model("anexo-juarez",terraza());
      model("galeria",galeria());
      model("esquina",esquina);
      model("lopez",lopez());
      model("cafe",cafeLateral);
      model("casa-roja",casaRoja());
      model("horno",horno);
      model("corredor",corredor);
      model("sombrilla",sombrilla);
      model("pasaje",pasaje());
      model("hotel",hotel());
      model("patio",patio());
      model("torre-corta",torreCorta);
      model("imprenta",imprenta);
      model("despacho",despacho);
      model("ala-hotel",hotelAla);
      model("vecindad",vecindad);
      model("mercado",mercado());
      model("almacen",almacen);
      model("taller",taller);
      model("alero",alero);

      // 玄関軸に面した二対。背の高い翼と馬の頭を別々に読める向きにする。
      put("pegaso-alba",164,316,1.25,41);
      put("pegaso-lira",164,-276,1.08,219);
      put("pegaso-viento",499,321,1.27,61);
      put("pegaso-vuelo",499,-276,1.2,242);
      for(const [u,v,s] of [[79,279,1.02],[79,-235,.98],[280,365,.95],[433,365,.97],
        [287,-335,.9],[425,-335,.92],[584,460,.91],[585,735,.9],[206,605,.95]])
        put("farola",u,v,s,44);

      // 側庭、西の並木道、対角園路の広がり。噴水の正面から水盤までを空ける。
      put("venus-y-cefiros",...venus,1.39,29,fountainGroup.motion);
      for(const [name,u,v,s,turn] of [
        ["fresno",-130,80,1.17,0],["jacaranda",-71,167,1.33,-16],
        ["copa-baja",-111,239,1.3,55],["copa-baja",10,207,1.09,50],
        ["jacaranda-joven",9,-176,1.01,12],["copa-baja",30,-244,.87,0],
        ["jacaranda-bifurcada",35,459,1.51,-23],["jacaranda",103,470,1.13,7],
        ["jacaranda-joven",173,446,1.16,31],["fresno",148,548,1.5,5],
        ["fresno",178,630,1.07,49],["fresno",292,573,1.26,25],
        ["jacaranda",311,449,1.34,-17],["jacaranda-bifurcada",392,469,.91,0],
        ["jacaranda",470,452,1.37,30],["jacaranda-joven",524,524,1.03,12],
        ["jacaranda-bifurcada",532,593,1.08,47],["jacaranda",532,692,1.13,0],
        ["copa-baja",500,628,.87,-41],["fresno",413,753,1.17,20],
        ["copa-baja",354,766,1.32,65],["fresno",352,848,1.42,-25],
        ["copa-baja",287,677,1.38,62],["jacaranda-bifurcada",514,849,1.21,8],
        ["fresno",439,903,1.23,72],["jacaranda",539,925,1.4,20]
      ])put(name,u,v,s,turn);
      for(const [u,v,s,t] of [[-28,150,.96,27],[169,494,1.04,-11],[271,629,1.1,57],
        [332,485,.78,-18],[440,500,1.09,-66],[507,551,1.11,46],[537,636,.9,88],
        [355,714,1.07,25],[461,765,1.15,-35],[484,877,1.2,5]])put("agapanto",u,v,s,t);
      for(const [u,v,turn] of [[330,608,180],[408,681,90],[419,532,-90],[193,510,180],
        [532,370,90],[549,-338,-90]])put("banco-hierro",u,v,.97,turn);

      // エヘ・セントラルの東側。5月5日通りとマデロ通りは別々の街区を切る。
      put("banco-de-mexico",335,-515,1.6);
      put("guardiola",621,-516,1.58,90);
      put("azulejos",655,-646,1.59);
      put("torre-latinoamericana",836,-511,2.39,90);
      put("esquina",941,-506,1.59,90);
      // 隣り合う二棟の間口だけを圧縮し、北側の歩道へ正面をそろえる。
      scene.place("la-nacional",834,-311,1.62,heading+180,undefined,.77);
      scene.place("anexo-juarez",831,-233,1.59,heading+180,undefined,.67);
      put("lopez",883,350,1.46,180);
      put("galeria",885,451,1.65,180);
      put("cafe",886,542,1.47,180);
      put("casa-roja",982,357,1.6,90);
      put("horno",974,543,1.46,-90);
      put("corredor",1054,448,1.79,180);
      put("sombrilla",985,465,1.12,14);
      put("pasaje",877,675,1.98,180);
      put("hotel",1165,-105,1.78,180);
      put("patio",1168,16,1.82,180);
      put("torre-corta",1168,121,1.79,180);
      put("imprenta",1164,259,1.8,180);
      put("despacho",493,-514,1.53,90);
      put("ala-hotel",1310,-5,1.72,180);
      put("vecindad",1304,109,1.66,180);
      put("mercado",1320,265,1.87,180);
      put("almacen",1442,101,1.89,180);
      put("taller",1447,261,1.94,180);
      put("alero",1250,395,1.84,-90);
      put("copa-baja",1358,65,1.21,11);
      put("copa-baja",1387,110,1.18,-16);
      put("jacaranda-joven",1307,390,1.25,44);
      put("agapanto",1331,352,1.27,17);
      put("fresno",1192,369,1.16,22);
      put("farola",1217,319,.93,46);
      put("banco-hierro",1082,330,.98,-90);
      for(const [u,v,t] of [[598,274,180],[599,-218,180],[711,278,0],[710,-221,0],
        [779,-351,90],[693,-461,-90],[374,-354,90]])put("semaforo",u,v,1.04,t);

      // 横断歩道の先の低い植栽。手前側では木の代わりに腰掛けと花を挟む。
      for(const [u,v,s,t] of [[942,-221,.87,6],[1007,-223,.92,38],[1057,-257,1.19,60]])
        put("copa-baja",u,v,s,t);
      for(const [u,v,s,t] of [[785,241,.96,87],[859,253,.87,86],[946,243,1,94],
        [976,-222,.74,72],[1095,-273,1,104]])put("agapanto",u,v,s,t);
      put("banco-hierro",819,245,.9,90);
      put("banco-hierro",900,245,.97,90);
      put("farola",760,323,1.09,30);
      put("farola",1005,326,1,30);
      put("jacaranda-joven",733,487,1.31,-34);
      put("copa-baja",743,605,1.22,45);
      put("fresno",797,691,1.34,18);
      put("copa-baja",968,419,1.14,33);
      put("jacaranda-joven",1104,369,1.19,21);
      put("fresno",1156,465,1.48,-17);
      put("jacaranda",-251,-57,1.43,38);
      put("copa-baja",-221,38,1.41,-21);
      put("jacaranda-bifurcada",-194,17,1.07,60);
      put("fresno",-269,120,1.33,-34);
      put("copa-baja",-151,-22,.94,33);
      put("jacaranda-joven",-112,-154,1.34,29);
      put("jacaranda-joven",548,-650,1.19,40);
      put("copa-baja",454,-567,.93,12);
      return {...scene,terrain:ground,name:this.name,description:this.description,
        drawEnemyFort(ctx,x,y,scale){stamp(ctx,"bellas-artes",x,y,scale*fortScale);}};
    }
  },porch*fortScale));
})();
