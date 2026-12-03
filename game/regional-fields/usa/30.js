"use strict";

function buildAnselmoWorkshops({heading,box,rod,oval,area,line}) {
  const props=[];
  function building(label,u,v,size,shape) {
    const parts=[];
    const unit=value=>Math.round(value/size*100)/100;
    const point=(a,b,h)=>[unit(-b),unit(a),unit(h)];
    const block=(a,b,h,ra,rb,rh,color,round=0)=>parts.push(
      box(...point(a,b,h),unit(rb),unit(ra),unit(rh),color,unit(round)));
    const bar=(a,b,r,color)=>parts.push(rod(...point(...a),...point(...b),unit(r),color));
    const stone=(a,b,h,ra,rb,rh,color)=>parts.push(
      oval(...point(a,b,h),unit(rb),unit(ra),unit(rh),color));
    const slab=(a,b,ra,rb,h,color)=>block(a,b,h/2,ra,rb,h/2,color);
    function gable(a,b,ra,rb,eave,rise,ridge,roof,wall) {
      const half=ridge==="u" ? rb : ra;
      const slice=(offset,z,width,height,color)=>ridge==="u"
        ? block(a,b+offset,z,ra,width,height,color)
        : block(a+offset,b,z,width,rb,height,color);
      const sections=Math.ceil(rise/size);
      if(wall) for(let i=0;i<sections;i++) {
        const t=i/sections;
        slice(0,eave+rise*(t+.33/sections),Math.max(size*.36,half*(1-t)-2.05),size*.66,wall);
      }
      const courses=Math.ceil(half/(size*.85)), step=half/courses;
      for(let i=-courses;i<=courses;i++) {
        const t=i/courses;
        slice(i*step,eave+rise*(1-Math.abs(t))+1.20,step*.57+size*.32,size*.93,roof);
      }
    }
    function face(axis,dir,wall,along,h,w,rh,color,depth=1.1) {
      const n=wall+dir*depth;
      if(axis==="u") block(n,along,h,.95,w,rh,color);
      else block(along,n,h,w,.95,rh,color);
    }
    function opening(axis,dir,wall,along,h,w,rh,{frame="tan",fill="deep",cross=false}={}) {
      face(axis,dir,wall,along,h,w+1.15,rh+.95,frame);
      face(axis,dir,wall,along,h,w,rh,fill,2.03);
      if(cross) face(axis,dir,wall,along,h,w,.58,frame,2.73);
    }
    shape({block,slab,bar,stone,gable,face,opening});
    props.push({label,parts,at:[[u,v,size,heading]]});
  }

  building("アンセルモ鉱山の更衣棟",222,485,1.94,({block,slab,bar,gable,face,opening})=>{
    slab(-2,-7,53,22,3.4,"ash");
    block(-2,-7,19.4,52,21,16.8,"deep",.5);
    gable(-2,-7,55,23.5,36.2,10.6,"u","deep","deep");
    slab(-22,18,32,12,2.7,"ash");
    block(-22,18,15.2,31,11.6,13.0,"wood");
    gable(-22,18,33.4,13.1,27.5,8.8,"u","slate","wood");
    for(const a of [-46,-29,-10]) {
      opening("v",1,29.4,a,22.5,5.5,6.2,{frame:"wood",fill:"tan",cross:true});
      face("v",1,29.4,a,8.5,5.2,4,"deep");
    }
    for(const a of [4,36]) opening("v",1,14,a,26,7,7,{frame:"wood",fill:"tan",cross:true});
    for(const b of [-21,-9,4]) opening("u",1,50,b,27,3.6,6.5,{frame:"wood",fill:"tan",cross:true});
    opening("v",1,14,19,31.8,5.7,8.2,{frame:"tan",fill:"deep"});
    block(19,26,24.1,7.5,14.4,1.2,"wood");
    for(let i=0;i<9;i++) {
      const a=56-i*4.05, top=1.65+i*2.78;
      block(a,38,top-.75,2.9,6.2,1.06,i%3===1?"wood":"tan");
      if(i%3===0) for(const b of [32.8,43.3])
        bar([a,b,top-.25],[a,b,top+7],.78,"wood");
    }
    for(const b of [32.8,43.3]) {
      bar([57,b,8.8],[19,b,31.7],.84,"wood");
      bar([22,b,24],[22,b,32],.89,"wood");
    }
    bar([17,40,0],[17,40,24],1.15,"wood");
    bar([25,34,0],[25,34,23.6],1.10,"wood");
    bar([17,37,2],[23,39,23],.85,"tea");
    for(const a of [-52,-21,20,46]) face("v",1,14,a,16.1,.67,15.15,"wood");
    for(const b of [-26,10]) bar([-53,b,35.6],[51,b,35.6],.73,"wood");
  });

  building("屋根窓のある補助巻上機棟",221,385,1.34,({block,slab,bar,gable,face,opening})=>{
    slab(-2,-3,30.5,28.5,3.4,"ash");
    block(-2,-3,13.8,30,28,10.9,"tea");
    gable(-2,-3,32,29.4,23.3,7.8,"v","slate","tea");
    block(-2,-2.2,34.65,6.0,20.9,5.45,"wood");
    gable(-2,-2.2,7.3,22.3,39.5,3.95,"v","deep","wood");
    for(const dir of [-1,1]) for(const b of [-18.4,-10.4,-2.4,5.6,13.6])
      opening("u",dir,-2+dir*6,b,35.4,2.48,2.75,{frame:"ash",fill:"steel"});
    // 南の小さい切妻と、玄関だけに掛かる庇。
    gable(17,-11,11,8.3,27.0,4.8,"u","slate","wood");
    opening("u",1,28,-11,8.4,5.45,7.25,{frame:"tan",fill:"deep"});
    gable(32.5,-11,4.8,7.0,16.7,3.65,"u","slate","wood");
    bar([30.8,-17.2,13.4],[35.4,-17.2,16.2],.78,"wood");
    bar([30.8,-4.8,13.4],[35.4,-4.8,16.2],.78,"wood");
    block(31,-11,1.4,4.1,6.7,1.4,"ash");
    for(const b of [3,17]) opening("u",1,28,b,11.1,4.0,4.8,{frame:"wood",fill:"steel",cross:true});
    for(const b of [-18,0,16]) opening("u",-1,-32,b,11.4,4.67,5.3,{frame:"tan",fill:"deep",cross:true});
    for(const a of [-18,7]) opening("v",1,25,a,11.2,4.67,5.7,{frame:"tan",fill:"steel",cross:true});
    for(const b of [-25,21]) face("u",1,28,b,15.2,.76,7.75,"wood");
  });

  building("赤い横板の大工小屋",353,600,1.40,({block,slab,bar,gable,face,opening})=>{
    slab(-7,0,28.5,33.8,17.8,"wood");
    gable(-7,0,29.6,35.4,17.3,11.0,"v","deep","wood");
    slab(25,6,10.7,27,12.4,"tea");
    for(let i=0;i<6;i++) block(16.3+3.6*i,6,16.5-1.09*i,2.1,28,.91,"slate");
    for(const height of [3.8,7.1,10.7,14.1]) {
      face("u",-1,-35.5,0,height,32,.55,"tea");
      face("v",1,33.8,-8,height,27,.57,height===10.7?"tea":"clay");
      face("u",1,35.7,6,height*.79,24,.51,"wood");
    }
    for(const b of [-26,-12,1,14,26]) opening("u",-1,-35.5,b,10.8,2.75,5.5,
      {frame:"ash",fill:b===26?"tan":"tea"});
    for(const a of [-21,3]) opening("v",1,33.8,a,20.4,2.1,2.55,{frame:"tan",fill:"deep"});
    opening("v",1,33.8,-4.2,6.6,9.35,6.45,{frame:"tan",fill:"wood",cross:true});
    for(const a of [-8.5,1.1]) face("v",1,33.8,a,5.8,2.35,4.6,a<0?"tea":"tan",3.02);
    opening("v",-1,-33.8,13.1,7.6,9.7,7.45,{frame:"tan",fill:"deep"});
    bar([3.1,-37.2,15.9],[24.6,-37.2,15.9],.72,"wood");
    block(-4.2,35.8,.87,10.1,3.45,.87,"tan");
    block(13.1,-36.0,.83,10.2,3.15,.83,"tan");
    for(const a of [7,20]) opening("u",1,35.7,a===7?-13:18,7.4,3.0,3.4,{frame:"wood",fill:"tea"});
  });

  const garages=[
    ["北",159,-339,14.5,23.0,16.5,5.8,"wood","deep"],
    ["中",193,-350,11.3,21.7,14.2,6.1,"tea","slate"],
    ["南",227,-359,12.9,21.3,14.8,5.3,"clay","deep"],
  ];
  for(const [which,u,v,ru,rv,eave,rise,wall,roof] of garages) {
    building(`木造車庫 ${which}`,u,v,1.08,({block,slab,bar,gable,face,opening})=>{
      slab(0,0,ru,rv,eave,wall);
      gable(0,0,ru+.9,rv+1.2,eave-.6,rise,"v",roof,wall);
      opening("v",1,rv,0,6.2,ru*.7,5.9,{frame:"moss",fill:"moss",cross:true});
      face("v",1,rv,ru*.025,5.8,.63,5.65,"deep",3.0);
      bar([-ru*.64,rv+2.5,2.1],[ru*.64,rv+2.5,11.2],.61,"wood");
      for(const z of [4.0,7.9,12.1]) face("u",1,ru,-1,z,rv-2,.46,which==="中"?"wood":"tea");
      block(0,rv+1.15,.41,ru*.76,2.6,.55,"ash");
    });
  }

  building("南北に細長い計時係事務所",310,-320,1.78,({block,slab,bar,gable,face,opening})=>{
    slab(-2,0,54.7,20.2,2.5,"ash");
    block(-2,0,10.85,53.6,19.8,8.7,"tea",.43);
    gable(-2,0,55.5,21.6,18.6,8.4,"u","slate","tea");
    for(const [u,width,color] of [[-47,3.1,"deep"],[-32,4.6,"steel"],[-10,4.8,"deep"],[9,4.0,"steel"],[31,4.8,"deep"],[43,3.1,"steel"]])
      opening("v",1,19.8,u,10.7,width,4.3,{frame:"moss",fill:color,cross:true});
    opening("v",1,19.8,19.5,7.4,4.3,6.7,{frame:"moss",fill:"deep"});
    block(19.5,21.8,1.15,5.65,3.0,1.15,"ash");
    opening("u",1,51.6,-1.7,8.4,4.6,7.3,{frame:"moss",fill:"deep"});
    opening("u",1,51.6,11.4,10.2,3.3,4.8,{frame:"moss",fill:"steel",cross:true});
    opening("u",1,51.6,-12,9.8,2.8,4.35,{frame:"moss",fill:"deep"});
    for(let i=0;i<3;i++) block(61-i*2.85,-1.7,(i+1)*.53,2.3,6.15,(i+1)*.53,"ash");
    for(const b of [-7.8,4.4]) {
      bar([53.7,b,2.7],[53.7,b,9.9],.66,"wood");
      bar([62.1,b,.85],[62.1,b,6.0],.67,"wood");
      bar([53.7,b,9.8],[62.5,b,6.1],.62,"wood");
    }
    for(const u of [-34,-15,18,37]) block(u,1.35,28.65,1.35,1.55,2.3,"deep");
    face("v",1,19.8,0,17.5,49.6,.62,"wood");
  });

  building("小さな技師事務所",260,-412,1.12,({block,slab,gable,opening})=>{
    slab(0,0,16.4,19.2,2.1,"ash");
    block(0,0,8.45,16,19,7.2,"wood");
    gable(0,0,17.9,20.9,15,6.5,"v","slate","wood");
    opening("v",1,19,-5.4,6.7,3.45,5.9,{frame:"tan",fill:"deep"});
    opening("v",1,19,7.3,9.1,3.0,3.5,{frame:"tan",fill:"steel",cross:true});
    opening("u",1,16,1.6,8.6,3.9,3.5,{frame:"wood",fill:"deep"});
    block(-5.4,22,1.02,5.0,2.9,1.02,"ash");
  });

  building("東西に長い板金の機械工場",491,-386,1.72,({block,slab,bar,stone,gable,face,opening})=>{
    slab(0,-1,34.6,51.0,2.3,"ash");
    block(0,-1,12.65,34.1,50.6,10.75,"slate");
    gable(0,-1,36.4,53.8,22.45,12.9,"v","deep","slate");
    for(const dir of [-1,1]) {
      for(const v of [-40,-22,0,23,38]) opening("u",dir,dir*34.1,v,12.2,4.4,5.2,{frame:"wood",fill:"steel",cross:true});
      for(const v of [-48,-33,-11,13,32,47]) face("u",dir,dir*34.1,v,12.1,.61,9.4,"wood");
    }
    opening("v",1,49.6,-1.8,10.0,12.2,9.6,{frame:"wood",fill:"deep"});
    face("v",1,49.6,-1.8,10.1,.74,9.4,"wood",3.0);
    bar([-12.5,52,2.5],[8.2,52,15.7],.7,"wood");
    block(-1.8,51.7,.9,13,3.0,.9,"ash");
    for(const [u,v] of [[6,21],[-9,13]]) {
      block(u,v,32.2,1.8,1.9,2.84,"deep");
      stone(u,v,35.2,2.4,2.7,.94,"ash");
    }
  });

  const features=[
    area("yard",[[159,366],[170,468],[175,508],[218,525],[264,534],[299,552],[313,614],[318,644],
      [386,649],[415,624],[420,573],[439,522],[440,481],[419,421],[363,412],[294,355],[242,326],[186,338]],8),
    area("yard",[[112,-281],[141,-366],[200,-403],[243,-446],[274,-445],[323,-414],[380,-374],
      [450,-439],[489,-454],[532,-443],[547,-401],[543,-332],[519,-284],[448,-264],[335,-259],
      [257,-242],[210,-254],[155,-246]],8),
    line("gravel",[[192,210],[223,254],[239,294],[275,349],[274,366],[268,378]],11,3.8),
    line("dust",[[258,429],[279,442],[291,489],[294,518],[307,552],[305,608],[312,639],[346,647]],9.2,3.2),
    line("gravel",[[258,529],[278,524],[296,526],[308,553],[307,622],[314,641],[350,644]],6.7,2.6),
    line("gravel",[[366,565],[382,553],[397,527],[402,487],[420,437]],8,3.2),
    line("gravel",[[106,-96],[128,-169],[139,-216],[169,-268],[221,-290],[262,-279],
      [321,-280],[366,-284],[419,-306],[478,-312],[489,-324]],10.5,3.8),
    line("dust",[[228,-307],[245,-317],[247,-347],[246,-372],[251,-383],[255,-390]],4.3,2.05),
    line("dust",[[370,-320],[383,-306],[391,-289]],6.9,3.2),
    line("track",[[198,219],[222,254],[239,282],[263,326]],2.4,1.1),
    line("track",[[189,224],[213,260],[232,294],[255,336]],2.0,1.05),
    line("track",[[185,-275],[224,-282],[264,-273],[313,-273],[342,-270]],2.2,1.5),
    line("track",[[197,-281],[232,-289],[267,-281],[309,-284],[344,-281]],2.0,1.4),
    line("track",[[427,-302],[451,-309],[475,-308]],2.05,1.25),
    line("track",[[426,-316],[450,-318],[476,-319]],1.85,1.2),
    line("gravel",[[278,523],[292,523]],8.5,3,-7),
    line("gravel",[[254,374],[267,374],[277,374]],8.6,3,-10.5),
    line("dust",[[349,632],[349,646]],12,3,-17.5),
    line("gravel",[[366,565],[375,556],[379,550]],11.2,2.6,-17.5),
    line("gravel",[[159,-318],[161,-300],[163,-284]],9,3,-3.5),
    line("gravel",[[193,-331],[194,-312],[194,-290]],8.45,3,-7),
    line("gravel",[[227,-341],[227,-324],[226,-305]],8.5,3,-7),
    line("gravel",[[330,-303],[331,-288]],7.7,3,-7),
    line("gravel",[[361,-322],[371,-322],[380,-318]],8.3,3,-7),
    line("gravel",[[255,-393],[253,-380]],5.6,2.2,-10.5),
    line("gravel",[[489,-340],[489,-327],[489,-314]],13,3,-21),
  ];
  const sources=[
    ["郡の鉱山施設図と作業棟の位置","https://www.co.silverbow.mt.us/DocumentCenter/View/34994/Butte-Mines-Reclamation-Protection-Phase-V--Bidding-Doc-Final-5925?bidId=#page=24"],
    ["郡の大工小屋の戸口と板壁の写真","https://www.co.silverbow.mt.us/DocumentCenter/View/34994/Butte-Mines-Reclamation-Protection-Phase-V--Bidding-Doc-Final-5925?bidId=#page=30"],
    ["州史跡台帳の更衣棟・大工小屋・車庫","https://dnrc.mt.gov/_docs/environmental-documents/cardd/Butte-Mining-District-Phase-V-2-2.pdf#page=109"],
    ["米国議会図書館・西側の作業棟と外階段","https://tile.loc.gov/storage-services/service/pnp/habshaer/mt/mt0000/mt0095/photos/101156pv.jpg"],
    ["米国議会図書館・計時係事務所の南妻と西側","https://tile.loc.gov/storage-services/service/pnp/habshaer/mt/mt0000/mt0095/photos/101158pv.jpg"],
  ];

  function shadeFrames(sceneryFrame) {
    const pack=hex=>{
      const rgb=Number.parseInt(hex,16);
      return (0xff000000|((rgb&255)<<16)|(rgb&0xff00)|(rgb>>>16))>>>0;
    };
    const finished=new WeakMap(), agedWood=new Set(props.slice(0,7).map(prop=>prop.label));
    const palette=new Map([
      [["30273c","49435c","686282"],["38312b","514942","696158"]],
      [["4f4a65","74758f","a2a6bb"],["4e4841","67635b","938d7e"]],
      [["6f4850","a36c56","d6a276"],["533e34","725648","957464"]],
      [["7c4f45","b97853","dfa977"],["603e32","824f42","a76d57"]],
      [["995741","cf8662","efb387"],["795046","9c6251","b57e69"]],
      [["996d64","ca9e7c","efd2a7"],["745b4a","977963","bca184"]],
    ].flatMap(([from,to])=>from.map((color,i)=>[pack(color),pack(to[i])])));
    return (label,...args)=>{
      const frame=sceneryFrame(label,...args);
      if(!agedWood.has(label))return frame;
      if(!finished.has(frame)) {
        const pixels=frame.pixels.slice(), rgba=new Uint32Array(pixels.buffer);
        for(let i=0;i<rgba.length;i++) rgba[i]=palette.get(rgba[i])??rgba[i];
        finished.set(frame,{...frame,pixels});
      }
      return finished.get(frame);
    };
  }
  return {props,features,sources,shadeFrames};
}

function createMontanaMineEquipment({box,rod,oval,field,terrainZ}) {
  const [side,depth]=field([0,0]), [left,forward]=field([0,-1]);
  const angle=Math.atan2(forward-depth,left-side)*180/Math.PI;
  const props=[];
  const blend=(a,b,t)=>a+(b-a)*t;
  const between=(a,b,t)=>a.map((n,i)=>blend(n,b[i],t));
  const railU=550, railEast=466, railWest=648, gauge=4.5, railSize=1.6, railBase=-21;
  const railZ=v=>blend(-15,-8,(v-railEast)/(railWest-railEast));
  const transferFrom=[300.85,378.508,80.05], transferTo=[460,535,133.5];
  const routeLength=Math.hypot(transferTo[0]-transferFrom[0],transferTo[1]-transferFrom[1]);
  const transferDirection=transferTo.slice(0,2).map((n,i)=>(n-transferFrom[i])/routeLength);

  function piece(label,u,v,base,size,draw) {
    const parts=[];
    const xyz=([a,b,z])=>[(v-b)/size,(a-u)/size,(z-base)/size];
    const tools={
      block:(p,a,b,h,material,round=0)=>
        parts.push(box(...xyz(p),b/size,a/size,h/size,material,round/size)),
      beam:(a,b,r,material)=>parts.push(rod(...xyz(a),...xyz(b),r/size,material)),
      ellipse:(p,a,b,h,material)=>parts.push(oval(...xyz(p),b/size,a/size,h/size,material)),
      rim:(p,r,w,plane,material)=>parts.push(["r",...xyz(p),r/size,w/size,plane,material].join(" ")),
    };
    draw(tools);
    props.push({label,parts,surface:true,at:[[u,v,size,angle,undefined,1,base-terrainZ(u,v)]]});
  }

  function footing({block},u,v,ground,width,height) {
    block([u,v,ground+.4],width,width,1.65,"tan",.36);
    block([u,v,ground+height/2],width*.70,width*.70,height/2,"ash",.32);
    block([u,v,ground+height],width*.49,width*.49,.72,"deep");
  }

  function sheave({rim,beam,ellipse},u,v,z,r,color,direction) {
    const [du,dv]=direction??[1,0];
    const at=(distance,height)=>[u+du*distance,v+dv*distance,z+height];
    if(direction) {
      const onWheel=i=>at(r*Math.cos(i*Math.PI/8),r*Math.sin(i*Math.PI/8));
      for(let i=0;i<16;i++) beam(onWheel(i),onWheel(i+1),1.2,color);
    } else {
      rim([u,v,z],r,Math.max(1.12,r*.17),"x",color);
    }
    ellipse([u,v,z],r*.25,1.78,r*.25,"deep");
    beam(at(-r*.73,-r*.60),at(r*.73,r*.60),.86,color);
    if(r>7) beam(at(-r*.62,r*.69),at(r*.62,-r*.69),.74,"deep");
  }

  function idler(u,v,top,halfSpan,staggered) {
    const signs=[[-1,-1],[-1,1],[1,1],[1,-1]];
    const feet=signs.map(([a,b])=>[u+a*halfSpan,v+b*(halfSpan+.6)]);
    const bearings=feet.map(([a,b])=>terrainZ(a,b));
    const deck=top-13;
    const heads=signs.map(([a,b])=>[u+a*halfSpan*.64,v+b*halfSpan*.77,deck]);
    const start=feet.map(([a,b],i)=>[a,b,bearings[i]+2.55]);
    piece(staggered?"北の低い遊動滑車櫓":"南の高い遊動滑車櫓",u,v,Math.min(...bearings)-2,
      staggered?1.48:1.73,tools=>{
        const {block,beam}=tools;
        for(let i=0;i<4;i++) {
          footing(tools,...feet[i],bearings[i],3.7,2.55);
          beam(start[i],heads[i],staggered?1.63:1.97,i%2?"deep":"wood");
          beam(heads[i],[heads[i][0],heads[i][1],top],1.32,"wood");
        }
        const rails=[.06,.30,.54,.77,1];
        for(let tier=0;tier<rails.length;tier++) {
          const ring=start.map((p,i)=>between(p,heads[i],rails[tier]));
          for(let i=0;i<4;i++) {
            const j=(i+1)%4;
            beam(ring[i],ring[j],1.06,tier===4?"deep":"wood");
            if(!tier) continue;
            const a=between(start[i],heads[i],rails[tier-1]);
            const b=between(start[j],heads[j],rails[tier-1]);
            beam(a,ring[j],.94,"wood");
            if(i%2===0 || tier%2===0) beam(b,ring[i],.89,"deep");
          }
        }
        for(let i=0;i<4;i++) {
          const a=heads[i], b=heads[(i+1)%4];
          beam([a[0],a[1],top],[b[0],b[1],top-(i%2?1.3:0)],1.25,"wood");
        }
        for(const sign of [-1,1]) {
          const z=deck+(staggered?sign*4.4:0), w=v+sign*halfSpan*.51;
          block([u,w,z],halfSpan*.79,halfSpan*.53,1.09,"deep");
          beam([u+halfSpan*.76,w-halfSpan*.52,z+3.2],[u+halfSpan*.76,w+halfSpan*.52,z+3.2],1.03,"deep");
          sheave(tools,u-1.15,w,z+5.05,staggered?3.85:4.62,"wood",
            !staggered && sign===1 ? transferDirection : undefined);
        }
      });
  }

  idler(151,323,60,8.65,true);
  idler(302,373,88,10.8,false);

  const headFoot=[[355,481],[355,543],[468,543],[468,481]];
  const headGround=headFoot.map(([u,v])=>terrainZ(u,v));
  const crest=[[448,487,122],[448,537,122],[470,537,122],[470,487,122]];
  const foot=headFoot.map(([u,v],i)=>[u,v,headGround[i]+3.45]);
  const truss=(i,z)=>between(foot[i],crest[i],(z-foot[i][2])/(122-foot[i][2]));
  for(const [start,u,label] of [[0,355,"控え脚"],[2,468,"竪坑側"]]) {
    const base=Math.min(headGround[start],headGround[start+1])-2.5;
    piece(`主巻上櫓の${label}の基礎`,u,512,base,1.6,tools=>{
      for(const i of [start,start+1]) footing(tools,...headFoot[i],headGround[i],7,3.45);
      if(start===2) {
        tools.block([469,512,-8],10.2,15.8,8.4,"deep");
        tools.block([472,512,1.35],8.1,14.7,.81,"wood");
      }
    });
  }
  for(const [tiers,u,base,label] of [
    [[-9,17,47],411.5,Math.min(...headGround)-2.5,"下段"],
    [[47,76,102,122],438,43.85,"上段"],
  ]) {
    const first=tiers[0]===-9, start=tiers[0], end=tiers.at(-1);
    piece(`アンセルモの鋼製主巻上櫓 ${label}`,u,512,base,1.73,({beam})=>{
      for(let i=0;i<4;i++) {
        const bottom=first?foot[i]:truss(i,start-1.85);
        const top=truss(i,end);
        const outer=i===0 || i===3?-1:1;
        beam(bottom,top,i<2?3.12:2.61,"deep");
        beam([bottom[0]+.58,bottom[1]+outer*1.6,bottom[2]],
          [top[0]+.32,top[1]+outer,top[2]],1.0,"slate");
      }
      for(let tier=0;tier<tiers.length;tier++) {
        const z=tiers[tier];
        for(let i=0;i<4;i++) {
          const j=(i+1)%4;
          beam(truss(i,z),truss(j,z),i%2?1.88:1.51,"deep");
          if(!tier) continue;
          const lower=tiers[tier-1];
          beam(truss(i,lower),truss(j,z),1.37,i%2?"deep":"wood");
          if(i<2) beam(truss(j,lower),truss(i,z),1.16,"deep");
        }
      }
      for(const inset of [2.5,9.25]) {
        const a=first?foot[1]:truss(1,start), b=truss(1,end);
        beam([a[0]+.9,a[1]-inset,a[2]+1.1],[b[0]+.9,b[1]-inset,b[2]+1.1],.88,"slate");
      }
      for(let z=start;z<end;z+=8) {
        const [u,v]=truss(1,z);
        beam([u+.9,v-9.25,z+1.1],[u+.9,v-2.05,z+1.1],.85,"slate");
      }
    });
  }
  piece("主巻上櫓の三輪・歩廊・旗竿",461,512,98.15,1.73,tools=>{
    const {block,beam}=tools;
    const top=144;
    block([460,512,121],13.6,31,2.35,"deep");
    block([460,512,123.25],13.8,30.5,.95,"slate");
    for(const v of [483,541]) {
      for(const u of [446,472]) {
        beam([u,v,122],[u,v,128],1.18,"deep");
        beam([u+1.5,v+Math.sign(512-v)*2.8,123],
          [u+3.1,v+Math.sign(512-v)*5.8,top],1.77,"deep");
      }
      beam([446,v,128],[472,v,128],1.05,"deep");
      beam([450,v+Math.sign(512-v)*6,top],[475,v+Math.sign(512-v)*6,top],1.85,"deep");
    }
    for(const u of [450,475]) beam([u,489,top],[u,535,top],1.94,"deep");
    for(const v of [489,512,535]) {
      const turns=v===transferTo[1], r=turns?8.35:8.65;
      sheave(tools,460,v,133.5,r,"wood",turns?transferDirection:undefined);
      const end=turns ? [460+transferDirection[0]*r,v+transferDirection[1]*r] : [460+r,v];
      beam([460,v-5,133.5],[460,v+5,133.5],.95,"slate");
      beam([...end,133.5],[...end,100],1.03,"deep");
    }
    beam([462,518,top],[462.9,518,165],1.11,"steel");
    for(const [z,w,material] of [[159.3,6,"red"],[161.2,6.7,"iv"],[163.0,7.0,"red"]])
      block([462.5,518+w,z],1.12,w,.91,material);
    block([462.8,521.4,162.2],1.2,3.6,1.5,"slate");
  });

  // 地上で残存を確かめられる櫓の間に、操業時の用途を示す短い区間だけを描く。
  const transferTilt=Math.atan2(transferTo[2]+8.35-transferFrom[2]-4.62,routeLength);
  const tangent=(p,r)=>[
    p[0]-r*transferDirection[0]*Math.sin(transferTilt),
    p[1]-r*transferDirection[1]*Math.sin(transferTilt),
    p[2]+r*Math.cos(transferTilt),
  ];
  const fromRim=tangent(transferFrom,4.62), toRim=tangent(transferTo,8.35);
  const cablePoint=t=>{
    const p=between(fromRim,toRim,t);
    p[2]-=5.6*t*(1-t);
    return p;
  };
  for(let i=0;i<3;i++) {
    const a=cablePoint(i/3), b=cablePoint((i+1)/3), [u,v]=between(a,b,.5);
    piece(`遊動滑車から主櫓への復元索 ${i+1}`,u,v,a[2]-2.5,1.65,({beam})=>{
      beam(a,b,1.27,"deep");
    });
  }

  const tippleFoot=[[531,484],[531,541],[565,484],[565,541]];
  const tippleGround=tippleFoot.map(([u,v])=>terrainZ(u,v));
  piece("積込口と段状の鉱石樋",518,512,Math.min(...tippleGround)-2.1,1.73,tools=>{
    const {block,beam}=tools;
    for(let i=0;i<tippleFoot.length;i++) {
      const [u,v]=tippleFoot[i], ground=tippleGround[i];
      footing(tools,u,v,ground,4.4,2.8);
      beam([u,v,ground+2.4],[u,v,12],1.95,"deep");
    }
    for(const u of [531,565]) {
      beam([u,484,10],[u,541,10],2.1,"deep");
      beam([u,484,1.6],[u,504,10.5],1.32,"wood");
      beam([u,541,1.6],[u,522,10.5],1.32,"wood");
    }
    const roofSections=[
      [471,496,492,536,25,76,68],
      [494,531,486,544,10,59,37],
      [529,564,481,543,8,34,23],
    ];
    for(const [start,end,east,west,bottom,high,low] of roofSections) {
      const strips=Math.ceil((end-start)/4.5), width=(end-start)/strips;
      for(let i=0;i<strips;i++) {
        const u=start+width*(i+.5), peak=blend(high,low,(i+.5)/strips);
        block([u,(west+east)/2,(peak+bottom)/2],width*.54,(west-east)/2,(peak-bottom)/2,"deep");
        block([u,(west+east)/2,peak],width*.55,(west-east)/2+.9,1.28,"deep");
        if(i%2===0)
          block([u,west+.55,(peak+bottom)/2],.63,.77,(peak-bottom)/2-1,"wood");
      }
    }
    for(const u of [503,516]) {
      block([u,546.1,26],4.5,2.75,7.7,"wood");
      block([u,546.8,32.8],4.8,2.9,1.2,"slate");
    }
    block([555,515,10.1],9.0,31.4,1.43,"wood");
    block([555,492,28.5],8,7.1,8.3,"wood");
    block([561.8,491.5,30.9],1.1,3.7,3.3,"ink");
    block([555.5,492,36.8],9.6,8.2,1.62,"slate");
    for(const z of [13.8,17.7]) beam([564,484,z],[564,541,z],.98,"slate");
    for(const v of [484,504,523,541]) beam([564,v,10.2],[564,v,18.3],1.02,"deep");
    for(const v of [537,543]) beam([565,v,tippleGround[3]+1],[569,v,12],1.01,"wood");
    for(let z=tippleGround[3]+3;z<12;z+=3.6)
      beam([565.7,537,z],[565.7,543,z],.91,"slate");
  });

  for(let n=0;n<5;n++) {
    const lo=blend(railEast,railWest,n/5), hi=blend(railEast,railWest,(n+1)/5);
    piece(`BA&Pの展示引込線 ${n+1}`,railU,(lo+hi)/2,railBase,railSize,({block})=>{
      for(let v=railEast+2.6;v<hi;v+=5.5) {
        if(v<lo) continue;
        block([railU,v,railZ(v)-1.78],8.6,1.14,.72,"wood");
      }
      const bay=(hi-lo)/6;
      for(let i=0;i<6;i++) {
        const v=lo+(i+.5)*bay;
        for(const sign of [-1,1])
          block([railU+sign*gauge,v,railZ(v)-.35],1.24,bay*.53,.74,"slate");
      }
    });
  }

  function trucks({block,ellipse},v,wheelOffsets) {
    for(const offset of wheelOffsets) {
      const at=v+offset, top=railZ(at);
      for(const sign of [-1,1]) {
        const u=railU+sign*gauge;
        ellipse([u,at,top+2.13],1.62,2.68,2.81,"ink");
        ellipse([u+sign*.62,at,top+2.39],.91,1.25,1.34,"slate");
      }
      block([railU,at,top+3.15],4,1.25,1,"deep");
    }
  }

  const locomotiveV=626, boosterV=590;
  piece("BA&P 47号電気機関車",railU,locomotiveV,railBase,railSize,tools=>{
    const {block,beam,ellipse}=tools, v=locomotiveV, z=railZ(v), u=railU;
    trucks(tools,v,[-14.6,-8.7,8.7,14.6]);
    block([u,v,z+4.55],7.82,19.8,1.47,"ink",.48);
    block([u,v,z+11.49],8.18,17.45,6.12,"deep",.37);
    block([u,v,z+18.1],8.49,18.1,1.28,"slate",.78);
    block([u,v,z+19.19],6.4,17.0,.74,"deep",.41);
    for(const sign of [-1,1]) {
      const face=u+sign*8.48;
      for(const offset of [-14.25,14.25]) {
        block([face,v+offset,z+15.02],.79,2.52,2.52,"slate");
        block([face+sign*.37,v+offset,z+15.15],.98,1.8,1.49,"ink");
      }
      for(const offset of [-14.25,14.25]) block([face,v+offset,z+9.1],.92,1.33,1.77,"ink");
      block([face,v+.65,z+19.50],.84,13.9,.58,"slate");
      block([u+sign*9.52,v,z+11.68],1.075,11.01,5.72,"ink");
      beam([u+sign*6.45,v+18.0,z+5.35],[u+sign*6.45,v+18.0,z+11.8],.85,"slate");
      block([u+sign*4.37,v+17.65,z+14.35],2.42,.91,2.05,"ink");
      block([u+sign*4.37,v+18.17,z+15.25],1.95,.62,1.03,"slate");
      const offset=sign*3.15, mast=v+8;
      for(const [a,b] of [[[-3.7,20],[-5.4,24.2]],[[-5.4,24.2],[.6,29.4]],
        [[.6,29.4],[5.9,24.2]],[[5.9,24.2],[3.1,20]]])
        beam([u+offset,mast+a[0],z+a[1]],[u+offset,mast+b[0],z+b[1]],1.03,"red");
    }
    beam([u-4,v+8.6,z+29.6],[u+4,v+8.6,z+29.6],.91,"red");
    beam([u-3.4,v+10,z+20.4],[u+3.4,v+10,z+20.4],1.26,"red");
    ellipse([u,v+18.1,z+16.1],1.32,1.11,1.42,"ash");
    block([u,v+19.8,z+4.36],4.88,1.35,.94,"deep");
  });

  const cabNumber=[["101","101","111","001","001"],["111","001","001","010","100"]];
  for(const sign of [-1,1]) for(let numeral=0;numeral<cabNumber.length;numeral++) {
    const u=railU+sign*10.03, v=locomotiveV+sign*(numeral===0?4.82:-4.82);
    const top=railZ(locomotiveV)+16.25+(v-locomotiveV)*.28;
    piece(`47号の白い車番 ${sign} ${numeral}`,u,v,top-9.1,.181,({block})=>{
      for(let row=0;row<5;row++) for(let col=0;col<3;col++) {
        if(cabNumber[numeral][row][col]!=="1") continue;
        const shift=sign*(1-col)*2.58;
        block([u,v+shift,top-row*1.79+shift*.28],.71,1.20,.93,"iv");
      }
    });
  }

  piece("BA&P T-1補助動力車",railU,boosterV,railBase,railSize,tools=>{
    const {block,beam}=tools, v=boosterV, z=railZ(v), u=railU;
    trucks(tools,v,[-8.5,-4.55,4.55,8.5]);
    block([u,v,z+4.22],7.45,12.65,1.26,"ink",.34);
    block([u,v+.55,z+6.4],6.95,10.24,1.75,"deep",.27);
    block([u,v+2.1,z+8.52],5.75,5.98,1.37,"wood");
    block([u,v+2.1,z+9.7],5.9,6.1,.65,"slate");
    for(const sign of [-1,1]) {
      const side=u+sign*5.95;
      for(const height of [6.9,8.5,9.9]) block([side,v+2.1,z+height],.64,6.12,.42,"wood");
      for(const offset of [-11.8,11.8])
        beam([u+sign*6.05,v+offset,z+4.1],[u+sign*6.05,v+offset,z+8],.87,"slate");
    }
    beam([u,v+11.8,z+4.3],[u,v+17.0,z+4.5],1.14,"deep");
  });
  return props;
}

(() => {
  const {heading, pitch}=battleArt.camera;
  const yaw=heading*Math.PI/180, sin=Math.sin(yaw), cos=Math.cos(yaw);
  const [gate, ally]=battleArt.fieldLayout.forts;
  const clamp=(n, lo, hi)=>Math.min(hi, Math.max(lo, n));
  const mix=(a, b, t)=>a+(b-a)*t;
  const ease=n=>{const t=clamp(n, 0, 1); return t*t*(3-2*t);};
  const field=([u,v])=>[-(u-500)*sin-v*cos, (u-500)*cos-v*sin];
  const box=(x,y,z,rx,ry,rz,material,round=0)=>`b ${x} ${y} ${z} ${rx} ${ry} ${rz} ${round} ${material}`;
  const rod=(x,y,z,ex,ey,ez,r,material)=>`l ${x} ${y} ${z} ${ex} ${ey} ${ez} ${r} ${material}`;
  const oval=(x,y,z,rx,ry,rz,material)=>`e ${x} ${y} ${z} ${rx} ${ry} ${rz} ${material}`;
  const face=(material,points,edge=4,level=null)=>({shape:"area",material,points:points.map(field),edge,level});
  const line=(material,points,width,edge=4,level=null)=>({shape:"line",material,points:points.map(field),width,edge,level});
  const rect=(u0,u1,v0,v1)=>[[u0,v0],[u1,v0],[u1,v1],[u0,v1]];

  function profile(points,x,column=1) {
    for(let i=1;i<points.length;i++) {
      if(x>points[i][0])continue;
      const a=points[i-1], b=points[i];
      return mix(a[column],b[column],clamp((x-a[0])/(b[0]-a[0]),0,1));
    }
    return points.at(-1)[column];
  }

  function closest(u,v,path) {
    let distance=Infinity, z=0;
    for(let i=1;i<path.length;i++) {
      const [a,b,start]=path[i-1], [e,f,end]=path[i];
      const du=e-a,dv=f-b;
      const t=clamp(((u-a)*du+(v-b)*dv)/(du*du+dv*dv),0,1);
      const next=(u-a-du*t)**2+(v-b-dv*t)**2;
      if(next>=distance)continue;
      distance=next;
      z=mix(start,end,t);
    }
    return [Math.sqrt(distance),z];
  }

  // 西の鉄道跡は高い路盤を通り、通りを渡る直前に鉱山の段まで下る。
  const trail=[[-655,177,39],[-360,197,25],[-170,219,14],[-56,240,7],[40,286,5],
    [102,437,4],[170,575,0],[232,614,-3.5],[292,649,-7],[349,705,-10.5],
    [431,730,-14],[518,735,-17.5],[557,726,-17.5],[584,713,-19.5],[627,752,-22],[798,841,-24.5],
    [895,889,-28],[985,978,-35],[1180,1150,-49]];
  const excelsior=[[-410,943,9],[-165,899,0],[55,862,-4],[319,807,-11],[514,738,-17],
    [584,713,-19.5],[845,665,-31],[1010,615,-43],[1091,596,-46],[1290,568,-49],[1645,504,-59]];
  const caledonia=[[1137,-1115,-45],[1107,-822,-41],[1084,-455,-40],[1077,-260,-44],
    [1081,-82,-45],[1086,224,-47],[1091,596,-46],[1114,926,-49],[1148,1160,-54]];
  const eastStreet=[[194,-689,-29],[345,-653,-31.5],[490,-622,-35],[629,-594,-35],
    [797,-570,-38.5],[936,-540,-42],[1016,-492,-42],[1084,-455,-40]];
  const eastAlley=[[170,-868,-26],[390,-835,-28],[530,-798,-31.5],[718,-766,-35],
    [849,-734,-38],[963,-653,-41],[1052,-478,-41],[1084,-455,-40]];
  const southAlley=[[1248,-257,-50],[1237,-63,-49],[1243,261,-50],[1250,347,-50],[1240,550,-49]];
  const yardTrack=[[66,0],[109,-9],[182,-34],[264,-62],[361,-84],[448,-91],
    [548,-69],[626,-36],[727,-15]];
  const westFence=[[-94,180],[-16,216],[48,252],[109,421],[170,544],[237,570],[289,610],
    [327,665],[393,674],[453,682],[526,685],[558,676],[592,656]];
  const eastFence=[[62,-382],[121,-394],[185,-407],[233,-447],[317,-463],[438,-478],
    [525,-483],[593,-492],[631,-485]];
  const southFenceWest=[[592,656],[615,553],[640,450],[652,329],[661,242]];
  const southFenceEast=[[631,-485],[628,-403],[610,-320],[603,-245]];

  const colors={
    sky:"#99957b", upland:"#ad9e79", dry:"#ada06e", grass:"#a19c64", sage:"#8d925e",
    lowerGrass:"#91865a", cut:"#9e8a63", bench:"#b49b72", soil:"#a58c67", dust:"#cdb78e",
    yard:"#b6a281", gravel:"#bba782", track:"#a49374", ballast:"#9e8d77", shoulder:"#ada28a",
    pavement:"#7f7c75", road:"#747872", apron:"#dbc6a3", stripe:"#ded3b3", lawn:"#8e9365",
    garden:"#839065", walk:"#acaa92", lot:"#aaa284",
  };
  const passable=["dry","grass","sage","dust","yard","gravel","track","apron"];

  const yardGrade=[[-650,31],[-235,16],[-95,5],[90,0],[210,-6],[341,-12],
    [485,-18],[615,-22],[800,-23],[1000,-30],[1655,-35]];
  const eastScarp=[[-655,372],[-280,390],[-100,402],[84,418],[193,442],
    [320,465],[486,470],[590,481],[705,451],[815,409],[960,374],[1655,337]];
  const lumberSlope=[[-655,51],[-260,48],[-73,39],[57,30],[155,14],[249,0]];
  const southScarp=[[-1155,881],[-685,802],[-521,731],[-435,764],[-329,843],
    [-235,936],[-156,1009],[87,1011],[214,982],[338,938],[468,866],[610,802],
    [784,747],[978,768],[1155,816]];

  function landHeight(u,v,wide,grain) {
    const west=v>220, east=v< -221;
    const edgeFactor=ease((Math.abs(v)-208)/91);
    const yardFloor=profile(yardGrade,u);
    let z=edgeFactor*(yardFloor+(wide-.5)*3.3), material=wide>.63?"dry":wide<.32?"sage":"grass";
    if(west) {
      const outside=profile(trail,u), crest=profile(trail,u,2);
      const d=v-outside;
      const inner=1-ease((Math.abs(d)-22)/(d<0?83:114));
      z=mix(z,crest,inner);
      z+=ease((d-42)/138)*(u<165?13:4)*(wide-.13);
      if(d< -24 && d> -77 && u<553)material=grain>.52?"cut":"bench";
      if(Math.abs(d)<28)material="shoulder";
      if(d>31 && u<470)material=wide>.54?"upland":"dry";
    }
    if(east) {
      // 操業平場の東縁は作業棟を回り、機械工場の先で南の法面に曲がる。
      const breakV=profile(eastScarp,u);
      const down=-v-breakV+11*(wide-.5), drop=ease((down+4)/112);
      const housingFloor=profile(eastStreet,u,2);
      const seam=profile(lumberSlope,u);
      const rise=ease((-v-317)/238)*ease((271-u)/250);
      z=mix(z,housingFloor+.035*Math.min(0,690+v),drop) + rise*seam;
      if(down>2 && down<96)material=down>57?"lowerGrass":grain>.54?"cut":"dry";
      if(down>94)material=wide>.54?"grass":"lowerGrass";
      if(rise>.3 && down<138)material=grain>.51?"upland":"bench";
    }
    // 折れた南縁は東の法面につながり、カレドニア通りより高い草地を残す。
    const southEdge=profile(southScarp,v);
    const southDrop=ease((u-southEdge+(wide-.5)*9)/142);
    if(southDrop>0) {
      const streetZ=-43-.014*Math.max(0,u-1050)-.011*Math.abs(v);
      z=mix(z,streetZ+(wide-.5)*3,southDrop);
      if(southDrop<.82)material=wide>.64?"bench":"lowerGrass";
    }
    return [z,material];
  }

  const railBedZ=v=>-17.5+7*clamp((v-466)/182,0,1);
  const yardPads=[
    [-105,75,-59,155,0],
    [161,287,450,523,-7],[184,263,348,417,-10.5],[311,395,554,638,-17.5],
    [139,179,-368,-310,-3.5],[175,211,-377,-323,-7],[210,245,-387,-332,-7],
    [250,371,-347,-293,-7],[238,283,-438,-387,-10.5],[449,533,-445,-327,-21],
    [136,166,308,338,-7],[285,320,354,391,-14],
    [344,367,470,494,-21],[344,367,531,555,-21],[456,479,470,494,-21],[456,479,531,555,-21],
  ];
  const stoneFootprint=yardPads.slice(1).map(([u0,u1,v0,v1,z])=>face("yard",rect(u0-5,u1+5,v0-5,v1+5),4,z));
  stoneFootprint.unshift(face("gravel",rect(-108,82,-63,158),5,0));

  const homesOnHillside=[
    ["porch",333,-602,1.21,-90,-28],["brick",412,-583,1.12,-90,-31.5],
    ["gable",481,-567,1.27,-90,-35],["porch",568,-545,1.26,-90,-35],
    ["gable",267,-729,1.14,90,-28],["porch",351,-704,1.28,90,-31.5],
    ["brick",433,-689,1.21,90,-31.5],["gable",508,-669,1.25,90,-35],
    ["brick",588,-646,1.32,90,-35],["porch",669,-630,1.15,90,-35],
    ["gable",729,-625,1.27,90,-38.5],["brick",798,-618,1.17,90,-38.5],
    ["gable",410,-786,1.09,-90,-28],["porch",503,-750,1.11,-90,-31.5],
    ["porch",1160,95,1.29,180,-49],["gable",1157,181,1.21,180,-49],
    ["brick",1159,270,1.32,180,-49],["porch",1185,349,1.20,180,-49],
  ];
  const gardenSheds=[[357,-565,.86,heading-88],[457,-535,.78,heading-92],
    [518,-720,.82,heading+91],[615,-703,.79,heading+89],[688,-581,.69,heading+93],
    [732,-676,.82,heading+102],[1213,147,.82,heading+181],[1229,276,.83,heading+180]];

  function streetsAndLots() {
    const surface=[line("lot",southAlley,7.4,3)];
    for(const route of [excelsior,caledonia,eastStreet,eastAlley]) {
      const local=route===eastStreet || route===eastAlley;
      surface.push(line("shoulder",route,local?24:27,4),line("road",route,local?17:19,3));
    }
    for(const shift of [-22,23])surface.push(line("walk",eastStreet.slice(0,-2).map(([u,v])=>[u,v+shift]),2.4,1.1));
    surface.push(line("lowerGrass",[[-14,276],[74,374],[110,470],[155,558],[192,595],
      [228,619],[293,658],[353,723],[391,740]],10,5));
    surface.push(line("bench",[[110,388],[182,530],[276,579],[351,660],[419,691],[502,692]],9,5));
    surface.push(line("shoulder",trail,16,3),line("pavement",trail,8.8,2.4));
    for(let i=-2;i<=2;i++)surface.push(line("stripe",[[574+i*5,698+i],[594+i*5,728+i]],1.75,.55));
    for(const [kind,u,v,size,angle,z] of homesOnHillside) {
      const southern=angle===180;
      const span=(southern?26:31)*size, depth=(southern?29:24)*size;
      const faceU=Number(southern)*-1, faceV=southern?0:Math.sign(angle);
      surface.push(face("lot",rect(u-span-6,u+span+6,v-depth-5,v+depth+5),6),
        face(kind==="brick"?"garden":"lawn",rect(u-span,u+span,v-depth,v+depth),5,z),
        line("walk",[[u+faceU*10,v+faceV*9],[u+faceU*53,v+faceV*37]],3,1));
      if(kind==="porch") {
        surface.push(line("lot",[[u+16+faceU*9,v+17+faceV*10],[u+16+faceU*46,v+17+faceV*31]],5,2));
      } else {
        const backU=u-faceU*26, backV=v-faceV*21;
        surface.push(face("dry",rect(backU-12,backU+11,backV-9,backV+9),3));
      }
    }
    return surface;
  }

  const surfaces=[
    face("yard",[[-88,-171],[82,-220],[205,-259],[333,-279],[469,-260],[608,-226],
      [649,-128],[612,83],[557,145],[457,189],[279,229],[146,205],[-64,152]],19),
    face("yard",[[97,217],[162,275],[154,403],[216,491],[277,533],[316,645],[400,652],
      [498,666],[571,644],[629,524],[653,331],[602,226],[401,207],[235,181]],15),
    face("yard",[[88,-211],[103,-391],[242,-444],[421,-471],[525,-465],[612,-385],
      [596,-286],[523,-222],[378,-219],[170,-187]],13),
    face("dry",[[612,-178],[697,-209],[788,-177],[942,-196],[1000,-159],
      [1012,164],[891,185],[746,209],[642,144]],15),
    line("gravel",yardTrack,28,12),line("dust",yardTrack,16,7),
    face("apron",[[61,-12],[86,-12],[100,-7],[100,7],[86,12],[61,12]],3,0),
    line("ballast",[[550,455],[550,657]],15,5),
    ...[-11,10].map(shift=>line("track",yardTrack.slice(-4).map(([u,v])=>[u,v+shift]).concat([[803,-5+shift*.82],[852,shift*.58]]),2.3,1)),
    ...streetsAndLots(),
  ];
  function buildTerrain(renderer,camera,features) {
    const grid=createFieldTerrainGrid();
    const {cell,half,width,area,noise,hash,ramp}=grid;
    const court=29, lights=[.69,.78,.87,.95,1,1.06,1.14,1.22];
    const names=[], ramps={};
    for(const [name,color] of Object.entries(colors)) {
      const rgb=Number.parseInt(color.slice(1),16), rgbChannels=[rgb>>>16,rgb>>8&255,rgb&255];
      const offset=ramp(...lights.map(light=>rgbChannels.reduce((value,channel)=>(value<<8)|clamp(Math.round(channel*light),0,255),0)));
      ramps[name]=offset;
      for(let i=0;i<lights.length;i++) names[offset+i]=name;
    }
    const Index=grid.pixelColors.length>255?Uint16Array:Uint8Array;
    const heights=new Uint8Array(area), top=new Index(area), wall=new Index(area);
    const getFeatures=indexTerrainFeatures(features);
    const gradeBounds=[excelsior,caledonia,eastStreet,eastAlley,southAlley,trail].map(points=>{
      const us=points.map(([u])=>u), vs=points.map(([,v])=>v);
      return [points,Math.min(...us)-39,Math.max(...us)+39,Math.min(...vs)-39,Math.max(...vs)+39];
    });
    let highest=court;
    for(let row=0;row<width;row++) {
      const u=500+(row-half)*cell;
      for(let col=0;col<width;col++) {
        const v=(half-col)*cell, i=row*width+col;
        const wide=noise(u/103+14,v/91-3), detail=noise(u/24+8,v/29+7), grain=hash(row,col);
        let [z,material]=landHeight(u,v,wide,grain);
        for(const [route,minU,maxU,minV,maxV] of gradeBounds) {
          if(u<minU || u>maxU || v<minV || v>maxV)continue;
          const [distance,level]=closest(u,v,route);
          if(distance<38) {
            const crest=route===trail?11:route===southAlley?8:23;
            z=mix(z,level,1-ease((distance-crest)/(route===trail?24:14)));
          }
        }
        const [side,depth]=field([u,v]);
        for(const patch of getFeatures(side,depth)) {
          const weight=patch.weight(side,depth);
          if(weight<.37)continue;
          if(weight>.47)material=patch.material;
          if(patch.level!==null)z=mix(z,patch.level,ease((weight-.37)/.46));
        }
        if(u>529 && u<572 && v>451 && v<661) {
          const weight=(1-ease((Math.abs(u-550)-12)/10))*ease((v-451)/13)*ease((661-v)/12);
          z=mix(z,railBedZ(v),weight);
        }
        if(u>=gate-25 && u<=ally+26 && Math.abs(v)<=201) {
          z=0;
          if(!passable.includes(material))material="grass";
        }
        let tone=4+(wide>.62?1:0)-(detail<.34?1:0);
        if(/^(road|pavement)$/.test(material))tone=4+(detail>.72?1:0)-(grain<.045?1:0);
        else if(/^(yard|dust|gravel|track|ballast)$/.test(material))tone+=(grain>.92?1:0)-(grain<.08?1:0);
        else if(grain>.91 && detail>.45)tone++;
        else if(grain<.061 && wide<.54)tone--;
        const offset=ramps[material];
        if(offset===undefined) throw new Error(`モンタナの地形素材が未定義です ${material}`);
        top[i]=offset+clamp(tone,0,lights.length-1);
        wall[i]=/^(gravel|yard|dust|pavement|road|shoulder|ballast|track|apron)$/.test(material)?ramps.soil:offset;
        heights[i]=clamp(Math.round(z/cell)+court,1,70);
        highest=Math.max(highest,heights[i]);
      }
    }
    for(let row=2;row<width-2;row++)for(let col=2;col<width-2;col++) {
      const i=row*width+col, tone=(top[i]-1)%lights.length;
      const gradient=(heights[i+2]-heights[i-2]-heights[i+2*width]+heights[i-2*width])*.31;
      top[i]+=clamp(tone+clamp(Math.round(gradient),-2,1),0,lights.length-1)-tone;
    }
    const surfaceRenderer={...renderer,drawStack(canvas,volume,angle,options) {
      return renderer.drawStack(canvas,volume,angle,{...options,surface:true});
    }};
    const ground=bakeFieldTerrain(surfaceRenderer,camera,grid,court,heights,top,highest,(row,col,i,z)=>
      wall[i]+2+(hash((row+z)>>2,col>>2)>.5?1:0));
    ground.materialAt=(u,v)=>names[top[(Math.round((u-500)/cell)+half)*width+half-Math.round(v/cell)]]??"sky";
    return ground;
  }

  function housesAndTrees() {
    const props=[];
    for(const [kind,wall,roof,trim] of [["porch","iv","deep","ash"],["brick","tea","slate","tan"],
      ["gable","ash","moss","iv"]]) {
      const parts=[box(0,0,1,16,14,1.2,"tan"),box(0,0,7,15.5,13.5,5.5,wall)];
      const peak=kind==="brick"?18:21;
      for(let z=13;z<=peak;z++) {
        const width=17-(z-13)*(16/(peak-13));
        const depth=kind==="brick"?15-(z-13)*.60:15;
        parts.push(box(0,0,z,width,depth,.55,roof));
        if(z<peak)parts.push(box(0,13.2,z,width-1.2,1,.52,wall));
      }
      for(const x of [-10,8]) {
        parts.push(box(x,13.8,7.5,2.3,.65,2.9,trim),box(x,14.1,7.6,1.38,.71,2.05,"deep"),
          box(x,-13.8,7.4,2,.6,2.4,"deep"));
      }
      parts.push(box(-1,13.9,4.7,2.3,.7,3.55,"deep"),box(15.5,-6,7.6,.62,2.35,2.9,"deep"),
        box(-15.5,4,7.6,.62,2.45,2.7,"deep"));
      if(kind==="porch") {
        parts.push(box(0,17,2.1,12,4.4,1.3,"tan"),box(0,17.8,11.75,13,5,.77,"slate"));
        for(const x of [-10,10])parts.push(rod(x,20,2,x,20,11,1,trim));
      }
      if(kind==="brick")parts.push(box(-8,-4,16.5,1.5,1.5,4.2,"clay"));
      props.push({label:`下の住宅街の切妻住宅 ${kind}`,parts,at:homesOnHillside.filter(([type])=>kind===type)
        .map(([,u,v,size,angle])=>[u,v,size,heading+angle])});
    }
    const foliage=[rod(0,0,0,0,0,13,1.35,"wood"),oval(-3,1,14,6.5,4,5,"moss"),
      oval(3,-2,13,6,5.4,5,"moss"),oval(-.8,0,18,5.1,4.7,5.5,"moss")];
    const shrub=[oval(0,0,2,4,3.4,3,"moss"),oval(-3,2,2.4,3.5,2.8,2.5,"moss"),oval(3,-3,2,2,3,1.9,"lime")];
    const shed=[box(0,0,4.1,9,7,4.5,"tan"),box(0,7,3.2,2.1,.8,3.4,"wood"),
      box(0,0,9,10,8,.85,"slate"),box(0,-1.5,10.7,10,6.5,.8,"slate")];
    return [...props,{label:"裏庭の小さな物置",parts:shed,at:gardenSheds},
      {label:"住宅の落葉樹",parts:foliage,at:[
      [308,-716,1.14,351],[401,-621,.91,313],[464,-727,1.13,322],[520,-602,1.08,355],
      [605,-697,.91,332],[697,-681,1.19,298],[729,-589,1.18,323],[771,-660,1.02,321],
      [811,-510,1.03,322],[933,-505,.86,321],[1120,274,.99,278],[1197,313,1.19,292],
    ]},{label:"乾いた路肩の低木",parts:shrub,at:[
      [96,506,1.07,319],[168,593,.87,321],[202,613,1.21,325],[213,624,1.08,310],
      [258,657,1.08,338],[309,699,.95,317],[386,738,1.25,341],[397,744,.9,331],
      [418,761,1.05,287],[535,770,.92,331],[602,685,1.24,331],[734,752,.86,337],
      [748,346,1.16,309],[820,373,1.08,315],[735,-406,1.14,309],[591,-520,.82,303],
      [648,-549,.74,299],[359,-470,.84,323],[194,-471,.95,326],
    ]}];
  }

  function fenceProps(terrainZ) {
    const props=[];
    for(const [run,route] of [westFence,eastFence,southFenceWest,southFenceEast].entries()) {
      for(let i=1;i<route.length;i++) {
        const [a,b]=route[i-1], [c,d]=route[i];
        const segments=Math.ceil(Math.hypot(c-a,d-b)/71);
        for(let step=0;step<segments;step++) {
          const start=[mix(a,c,step/segments),mix(b,d,step/segments)];
          const end=[mix(a,c,(step+1)/segments),mix(b,d,(step+1)/segments)];
          const u=(start[0]+end[0])/2,v=(start[1]+end[1])/2, size=1.38;
          const base=Math.min(terrainZ(...start),terrainZ(...end),terrainZ(u,v))-1.4;
          const postCount=Math.ceil(Math.hypot(end[0]-start[0],end[1]-start[1])/17);
          const points=Array.from({length:postCount+1},(_,n)=>{
            const uu=mix(start[0],end[0],n/postCount),vv=mix(start[1],end[1],n/postCount);
            return [-(vv-v)/size,(uu-u)/size,(terrainZ(uu,vv)-base)/size];
          });
          const atHeight=([x,y,z],h)=>[x,y,z+h/size];
          const parts=points.map(p=>rod(...atHeight(p,-1.2),...atHeight(p,10.6),.74,"slate"));
          for(let n=1;n<points.length;n++) {
            const left=points[n-1], right=points[n];
            parts.push(rod(...atHeight(left,9),...atHeight(right,9),.62,"slate"),
              rod(...atHeight(left,2.5),...atHeight(right,2.5),.53,"slate"));
            if(run===0 || run===1)parts.push(rod(...atHeight(left,2.8),...atHeight(right,8.9),.39,"deep"));
          }
          props.push({label:`敷地柵 ${run}-${i}-${step}`,parts,surface:true,
            at:[[u,v,size,heading,null,1,base-terrainZ(u,v)]]});
        }
      }
    }
    return props;
  }

  const fortScale=2.72, fortOrigin=[-10,48];
  const modelPoint=(u,v,z)=>[-(v-fortOrigin[1])/fortScale,(u-fortOrigin[0])/fortScale,z/fortScale];
  const solid=(u0,u1,v0,v1,z0,z1,material)=>box(...modelPoint((u0+u1)/2,(v0+v1)/2,(z0+z1)/2),
    (v1-v0)/(2*fortScale),(u1-u0)/(2*fortScale),(z1-z0)/(2*fortScale),material);
  const bar=(u,v,z,e,f,t,r,material)=>rod(...modelPoint(u,v,z),...modelPoint(e,f,t),r/fortScale,material);
  const ellipse=(u,v,z,ru,rv,rz,material)=>oval(...modelPoint(u,v,z),rv/fortScale,ru/fortScale,rz/fortScale,material);
  const fort=[];

  // 背面の暖房棟と鋼板の主屋を別の高さでつなぐ。
  fort.push(solid(-94,-53,-42,36,0,4,"tan"),solid(-94,-52,-42,35,4,27,"ash"),
    solid(-96,-51,-44,37,26,29,"deep"),solid(-96,-51,-44,37,29,31,"slate"),
    solid(-86,-79,-19,-10,30,41,"clay"),solid(-87.5,-78,-20,-9,40,43,"deep"),
    solid(-65,62,-45,141,0,11,"tan"),solid(-62,62,-44,140,9,42,"steel"));

  for(let v=-41;v<140;v+=5.4) {
    const tint=Math.round((v+41)/5.4)%5===1?"steel":"ice";
    fort.push(solid(60.8,63.1,v-.8,v+1.4,11,40,tint));
  }
  for(let u=-58;u<60;u+=5.5)fort.push(solid(u-1,u+1,138.7,141,11,40,"ice"));

  const windows=[[-32,8.3],[-7,8.3],[19,8.5],[47,6.7],[127,6.6]];
  for(const [v,w] of windows) {
    const inner=w-2.15;
    fort.push(solid(61,64,v-w,v+w,13,32,"gold"),ellipse(62.3,v,31.7,1.9,w,6.3,"gold"),
      solid(62.5,64.7,v-inner,v+inner,15.2,31.5,"deep"),ellipse(63.8,v,31.1,1.35,inner,4.6,"deep"));
    fort.push(solid(63.2,65.4,v-.89,v+.83,16,35.1,"gold"),
      solid(63.1,65.2,v-inner,v+inner,24,25.8,"gold"),solid(62.5,66,v-w,v+w,12.2,14.6,"tan"));
  }
  for(const [v,z] of [[81,23.6],[104,30.1]])fort.push(solid(61,64,v-5.6,v+5.6,z-1.4,z+1.5,"ash"),
    solid(61.8,65,v-4,v+4,z-.83,z+.83,"deep"));
  for(const u of [-39,-9,22]) {
    fort.push(solid(u-7,u+7,138.5,141.3,16,27,"ash"),solid(u-5.2,u+5.2,140.4,142.8,17.5,26,"deep"),
      solid(u-5,u+5,141.4,143.1,20.8,22.5,"steel"));
  }
  for(let z=42;z<=63;z+=fortScale) {
    const t=(z-41)/22;
    const north=mix(-65,-4,t), south=mix(65,-4,t);
    fort.push(solid(north,south,-47,143,z-1.42,z+1.44,"slate"));
  }
  for(const v of [-29,16,51,89,121])fort.push(bar(63,v,42,-4,v,62,1.33,"moss"),
    bar(-64,v,42,-4,v,62,1.33,"moss"));
  fort.push(bar(-4,-46,63,-4,143,63,1.45,"moss"),bar(64,-47,41,64,143,41,1.1,"deep"),
    bar(64,142,41,-4,142,63,1.32,"moss"),bar(-65,142,41,-4,142,63,1.32,"slate"));

  for(const v of [0,111]) {
    fort.push(solid(53,65.6,v-6.8,v+6.8,0,16.4,"void"),solid(55.5,58.2,v-6.5,v+6.5,0,16.1,"ink"),
      solid(59.4,65,v-7.7,v-5.2,0,16.3,"wood"),solid(59.4,65,v+5.2,v+7.7,0,16.3,"wood"),
      solid(61,65.9,v-8.2,v+8.2,14.7,17,"tan"));
    fort.push(bar(62,v-9.5,9,67.9,v-9.5,15.5,1.32,"wood"),bar(62,v+9.5,9,67.9,v+9.5,15.5,1.32,"wood"));
    for(let k=0;k<4;k++)fort.push(solid(60.4,69.5,v-11+k*2.45,v+11-k*2.45,16+k*2.72,19+k*2.72,"deep"));
    fort.push(bar(69,v-11.5,17.3,69,v,26.4,1.48,"ash"),bar(69,v+11.5,17.3,69,v,26.4,1.48,"ash"));
  }
  fort.push(solid(61,67.8,-8.1,8.1,0,2.6,"tan"),solid(61,68.9,103,119,0,3.1,"tan"),
    solid(61.1,63.9,107,115,6,12.7,"wood"));

  function fortPalette(renderer) {
    const palette=[0];
    const shades={tan:["#8d816a","#b1a58a","#d2c4a2"],ash:["#726a59","#a39c85","#c0b8a0"],
      steel:["#343c36","#505b52","#626c60"],ice:["#3b443d","#566358","#6f786a"],
      slate:["#525f58","#66736a","#78847a"],gold:["#725741","#9d825d","#baa177"],
      moss:["#536458","#6b7e73","#819389"],deep:["#272a27","#373f3b","#4c524a"],
      ink:["#221e1b","#312d27","#4e4b41"],wood:["#38312a","#564935","#73644d"],clay:["#644c3c","#896653","#9e7c64"]};
    for(const [name,tones] of Object.entries(shades)) {
      const brightest=Math.max(...renderer.sculpt(box(0,0,1,1,1,1,name)).data);
      tones.forEach((color,i)=>{
        const n=Number.parseInt(color.slice(1),16);
        palette[brightest-2+i]=(0xff000000|((n&255)<<16)|(n&0xff00)|(n>>>16))>>>0;
      });
    }
    return palette;
  }

  const workshops=buildAnselmoWorkshops({heading,box,rod,oval,area:face,line});
  const terrain={base:"land",colors,walkableMaterials:passable,features:[...surfaces,...workshops.features,...stoneFootprint]};
  const sources=[
    ["モンタナ州史跡台帳・主巻上機棟の南玄関と鋼櫓","https://dnrc.mt.gov/_docs/environmental-documents/cardd/Butte-Mining-District-Phase-V-2-2.pdf#page=107"],
    ["米国議会図書館・アンセルモ鉱山の建物と巻上櫓の写真","https://www.loc.gov/item/mt0095/"],
    ["Story of Butte・巻上機棟の窓列と操業時の索の写真","https://storyofbutte.org/items/show/3398"],
    ["Cassie Scheidecker・2025年5月の巻上機棟と計時係事務所の写真","https://storyofbutte.org/files/fullsize/8f9d00416cd1413e3a05a1acb8bde91a.jpg"],
    ["Cassie Scheidecker・2025年5月の車庫の写真","https://storyofbutte.org/files/fullsize/ecadac44f6f5f3023133a4ac2af0710b.jpg"],
    ["米国農務省・2025年9月18日の航空写真","https://apps.geo.fpac.usda.gov/geo-imagery/rest/services/naip/conus_naip/ImageServer/query?where=OBJECTID%3D88910&outFields=Name%2Cyear_ts%2CQQDATE&returnGeometry=false&f=pjson"],
    ["米国地質調査所・3DEP裸地標高","https://elevation.nationalmap.gov/arcgis/rest/services/3DEPElevation/ImageServer"],
    ["Larry Myhre・2024年10月撮影の巻上櫓と旧鉄道跡","https://www.flickr.com/photos/larrymyhre/54430499219"],
    ["Cosmos Mariner・2024年7月撮影の展示車両","https://www.hmdb.org/PhotoFullSize.asp?PhotoID=966077"],
    ...workshops.sources,
  ];

  registerRegionalField({
    country:"usa",id:30,key:"montana",place:"モンタナ州",name:"アンセルモ鉱山跡",
    site:"ビュート、アンセルモ鉱山跡とBA&Pヒル・トレイル",
    landmark:"アンセルモ鉱山・主巻上機棟の南玄関",
    description:"大きな切妻屋根の主巻上機棟から南の砂利道を抜け、草地へ。旧鉄道の路盤に沿う遊歩道の内側に、鋼の巻上櫓、鉱石積込櫓、展示車両が残る。反対側の作業棟を過ぎると、草の法面の下に切妻屋根の住宅が並ぶ。中庭と草地の間をならし、両側に設備を広げた。遊動滑車から主櫓への短い索は操業当時の写真に基づく。",
    sources,terrain,fort,fortScale,props:[],
    build(art,{renderer,model,sceneryFrame}) {
      const ground=buildTerrain(renderer,art.camera,terrain.features), terrainZ=ground.elevation;
      let offset=0;
      const scenery=createFieldScenery({...ground,elevation:(u,v)=>terrainZ(u,v)+offset},workshops.shadeFrames(sceneryFrame),colors.sky,pitch);
      const equipment=createMontanaMineEquipment({box,rod,oval,field,terrainZ});
      for(const {label,parts,at,surface} of [...housesAndTrees(),...fenceProps(terrainZ),...workshops.props,...equipment]) {
        model(label,parts,heading,surface);
        for(const [u,v,size,angle,motion,stretch,zOffset=0] of at) {
          offset=zOffset;
          scenery.place(label,u,v,size,angle,motion,stretch);
        }
      }
      offset=0;
      const volume=renderer.sculpt(fort.join(";"),1,1,{radius:38,height:42});
      const canvas=document.createElement("canvas");
      renderer.drawStack(canvas,{...volume,pixelColors:fortPalette(renderer)},heading);
      const [fX,fY]=field(fortOrigin), [gateX,gateY]=field([gate,0]);
      return {...scenery,name:this.name,description:this.description,terrain:ground,
        drawEnemyFort(ctx,x,y,scale) {
          const size=fortScale*scale;
          ctx.drawImage(canvas,Math.round(x+(fX-gateX)*scale-volume.frameHalf*size),
            Math.round(y+(fY-gateY)*pitch*scale-volume.floor*size),Math.round(canvas.width*size),Math.round(canvas.height*size));
        },
      };
    },
  });
})();
