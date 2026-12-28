"use strict";

(() => {
  const heading=battleArt.camera.heading,fortScale=1.38;
  const box=(x,y,z,rx,ry,rz,m,r=0)=>`b ${x} ${y} ${z} ${rx} ${ry} ${rz} ${r} ${m}`;
  const oval=(x,y,z,rx,ry,rz,m)=>`e ${x} ${y} ${z} ${rx} ${ry} ${rz} ${m}`;
  const rod=(x,y,z,ex,ey,ez,r,m)=>`l ${x} ${y} ${z} ${ex} ${ey} ${ez} ${r} ${m}`;
  const taper=(x,y,z,h,lo,hi,d,m)=>`t ${x} ${y} ${z} ${h} ${lo} ${hi} ${d} ${m}`;
  const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
  const smooth=(a,b,n)=>{const t=clamp((n-a)/(b-a),0,1);return t*t*(3-2*t);};

  // 十字路をまたぐ四面門。円弧の外側だけを石で積む。
  function severanArch(){
    const p=[];
    // 交差する二つの通りに同じ半円アーチを開け、外周に迫石を回す。
    for(const x of [-22,22])for(const y of [-22,22]){
      p.push(box(x,y,19,7,7,19,"tan"),box(x,y,3,8,8,3,"tea"));
      for(const [i,j] of [[x,Math.sign(y)*30],[Math.sign(x)*30,y]]){
        p.push(oval(i,j,16,2.6,2.6,14,"iv"),box(i,j,5,3,3,2,"iv"),box(i,j,29,4,4,2,"iv"));
      }
    }
    for(let z=18;z<=39;z++){
      const inside=Math.sqrt(Math.max(0,225-(z-18)**2));
      const outside=Math.sqrt(Math.max(0,400-(z-18)**2));
      for(const a of [-1,1])for(const b of [-1,1]){
        const w=(16-inside)/2,t=(inside+w)*b;
        p.push(box(t,22*a,z,w,7,1,"tan"),box(22*a,t,z,7,w,1,"tan"));
        if(outside>inside){
          const r=(outside-inside)/2,m=(inside+r)*b;
          p.push(box(m,29*a,z,r,2,1,"iv"),box(29*a,m,z,2,r,1,"iv"));
        }
      }
    }
    p.push(box(0,0,40,31,31,2,"iv"),box(0,0,46,29,29,4,"tan"),box(0,0,51,31,31,1,"iv"));
    for(const a of [-30,30]){
      p.push(box(0,a,36,2,2,4,"tea"),box(a,0,36,2,2,4,"tea"));
      for(let i=-24;i<=24;i+=6)p.push(box(i,a,46,1,1,2,"iv"),box(a,i,46,1,1,2,"iv"));
      for(const b of [-1,1])p.push(rod(27*b,a,52,12*b,a,60,2,"iv"),rod(a,27*b,52,a,12*b,60,2,"iv"));
    }
    return p;
  }

  function marbleColumn(broken=false){
    const h=broken?19:31,p=[oval(0,0,1.5,7,7,1.5,"tan"),oval(0,0,4,5.4,5.4,1.3,"iv")];
    for(let z=5;z<h-3;z+=3)p.push(oval(0,0,z+1.5,3.1,3.1,1.6,z%6?"iv":"tan"));
    p.push(oval(0,0,h-1,5.2,5.2,1.5,"tan"),box(0,0,h+1,6,6,1.1,"iv"));
    if(!broken)p.push(oval(0,0,h+3,5.9,5.9,1.2,"tan"));
    return p;
  }
  function forumWall(){
    const p=[box(0,0,6,30,3,6,"tan"),box(0,0,13,31,4,1,"iv")];
    for(const x of [-22,-11,0,11,22])p.push(box(x,0,17,3,4,4,"iv"),box(x,0,21,4,5,1,"tan"));
    return p;
  }
  function ruinHouse(){return [box(0,0,5,22,14,5,"tan"),box(0,0,11,20,12,2,"iv"),box(-9,14,10,5,1,6,"deep"),box(11,-8,16,6,7,2,"tan"),oval(-11,-6,16,8,7,4,"iv")];}
  function oliveTree(){return [rod(0,0,0,-3,2,17,3,"wood"),rod(-3,2,13,-12,-4,22,2,"wood"),rod(-2,2,13,13,5,22,2,"wood"),oval(-9,-3,23,14,12,10,"moss"),oval(10,4,22,15,13,10,"lime"),oval(0,1,30,16,14,9,"moss")];}
  function fallenCapital(){return [oval(0,0,4,17,8,4,"iv"),box(0,0,9,13,8,2,"tan"),oval(-5,1,12,9,6,3,"iv")];}
  function shoreRock(){return [oval(-7,-2,4,13,10,4,"tan"),oval(7,1,6,14,11,6,"tea"),oval(0,4,10,8,7,3,"iv")];}
  function portico(){
    const p=[box(0,0,3,38,8,3,"tan"),box(0,-1,25,40,4,3,"iv"),box(0,0,29,42,6,1.6,"tan")];
    for(const x of [-30,-10,10,30])p.push(oval(x,0,3,4,4,2,"tan"),oval(x,0,13,2.4,2.4,10,"iv"),oval(x,0,24,5,5,2,"tan"));
    p.push(box(-39,0,14,2,5,14,"tea"),box(39,0,9,2,5,9,"tea"));return p;
  }
  function basilicaRuin(){
    const p=[box(0,-8,3,36,19,3,"tan"),box(0,-12,10,33,16,5,"iv"),box(0,-28,17,35,3,2,"tan")];
    for(const x of [-24,-8,8,24])p.push(box(x,-29,13,4,2,12,"iv"),oval(x,-29,25,4,2,4,"tan"));
    p.push(box(-35,-5,14,3,16,14,"tea"),box(35,-5,10,3,16,10,"tea"),box(0,7,8,7,2,8,"deep"));return p;
  }
  function oliveGrove(){return [rod(-14,0,0,-16,1,18,2.3,"wood"),rod(15,2,0,10,0,22,2.6,"wood"),rod(0,-5,0,3,-2,16,2.1,"wood"),
    oval(-16,0,23,15,13,11,"moss"),oval(14,3,26,17,14,12,"lime"),oval(1,-4,20,14,12,9,"moss"),oval(0,1,34,27,19,9,"lime")];}
  function marketArcade(){return [box(0,0,3,34,9,3,"tan"),box(0,-1,15,35,5,3,"iv"),
    ...[-24,-8,8,24].flatMap(x=>[box(x,0,8,3,4,8,"iv"),oval(x,0,17,3,4,3,"tan")]),box(0,6,8,7,1,7,"deep")];}
  function courtyardRuin(){
    const p=[box(0,0,2,31,24,2,"tan"),box(0,0,4,29,22,1,"iv")];
    for(const [x,y,w,d,h] of [[-21,-14,10,8,13],[19,-14,11,8,16],[-21,14,10,8,10],[19,14,11,8,14],[0,-20,11,5,11]])p.push(box(x,y,h/2+3,w,d,h/2,"iv"),box(x,y,h+4,w+1,d+1,1,"tan"));
    p.push(box(0,0,5,9,7,3,"deep"),oval(0,0,8,8,6,1,"iv"));return p;
  }
  function bathBlocks(){
    const p=[box(0,0,3,29,18,3,"tan"),box(0,-8,11,27,7,5,"iv")];
    for(const x of [-18,0,18])p.push(box(x,-15,9,5,3,9,"iv"),oval(x,-15,18,5,3,4,"tan"));
    p.push(box(-19,12,8,5,5,8,"tea"),box(18,12,12,5,5,12,"tea"),oval(0,11,7,11,5,2,"deep"));return p;
  }

  function leptisTerrain(){
    const colors={pave:"#bdb5a1",joint:"#888174",marble:"#d7d0ba",sand:"#d1bb8c",earth:"#aa936c",grass:"#8d9a67",olive:"#728756",ruin:"#9c8d75",coast:"#9ab6ad",sea:"#4e8a9b",foam:"#8fc0bf",sky:"#a9b6ae"};
    const wet=new Set(["sea","foam"]),walkableMaterials=new Set(["pave","joint","marble","sand","earth","grass"]),{noise,hash}=createFieldTerrainGrid();
    const paving=(u,v,size=30)=>{const row=Math.floor((v+210)/18),offset=(row&1)*size/2;return ((u+offset)%size+size)%size<2.4||((v+210)%18+18)%18<2?"joint":"pave";};
    function sample(u,v){
      const broad=noise(u/125,v/94),grain=noise(u/19,v/24);
      const coast=-455+115*Math.exp(-(((u-792)/179)**2))+57*Math.sin(u/144)+35*(broad-.5);
      const apron=v-coast;
      if(apron<10)return {z:-14,material:apron>-12?"foam":"sea"};
      if(apron<48)return {z:-10+(apron-10)*.26,material:"coast"};
      const axis=Math.min(Math.abs(v)*.63,Math.abs(u-686),Math.abs(u-108),Math.abs(u-1033),Math.abs(v+288)*1.95);
      let z=0,material=broad+.33*grain>.79?"grass":grain>.55?"earth":"sand";
      if(axis<48||Math.abs(v)<158&&u>156&&u<630&&grain+.5*broad>.39)
        material=axis>41&&axis<47?"marble":paving(u,v,37);
      if(axis>=48&&(v>335||v< -280||u>1020||u< -64)){
        z=Math.floor(broad*3)*3.5;
        if(broad>.65)material="olive";
        if(v>370&&v<749&&u> -114&&u<974&&Math.abs(u-686)>44){
          const x=(u+114)%146,y=(v-370)%110;
          if((x<10&&y>19||y<9&&x<99||x>77&&x<85&&y<47)&&grain>.18){
            z+=10+10*broad;material=grain>.58?"marble":"ruin";
          }else if(grain>.53)material="earth";
        }
      }
      // 柱廊の向かいに、舞台と放射状の階段で分かれる半円の客席を置く。
      const dx=u-334,dy=v-332,radius=Math.hypot(dx,dy);
      const pier=Math.abs(Math.sin(18*Math.atan2(dy,dx)))<.34;
      if(dy>=0&&radius<(pier?299:290)){
        const aisle=Math.abs(Math.sin(6*Math.atan2(dy,dx)))*radius<11;
        const tier=Math.max(0,Math.floor((radius-94)/19));
        z=tier*5.25;
        material=radius<94?"marble":aisle?"joint":radius>274?pier?"marble":"ruin":(radius-94)%19<6?"marble":"pave";
      }
      if(Math.abs(dx)<232&&v>266&&v<333){
        z=7;
        material=v<279||Math.abs(dx)>218?"ruin":"marble";
      }
      return {z,material};
    }
    const shades=[.78,.88,.95,1,1.07,1.15,1.23];
    return {base:"land",color:colors.pave,floorColor:colors.pave,colors,walkableMaterials,sample,features:[],isWater:(u,v)=>wet.has(sample(u,v).material),
      build(renderer,camera){
        const grid=createFieldTerrainGrid(412,3.5),{cell,half,width,area}=grid,origin=27,palette={},names=[],values={};
        for(const [name,hex]of Object.entries(colors)){const rgb=parseInt(hex.slice(1),16),c=[rgb>>16,rgb>>8&255,rgb&255];values[name]=shades.map(s=>c.reduce((r,x)=>(r<<8)|Math.min(255,Math.round(x*s)),0));palette[name]=grid.ramp(...values[name]);values[name].forEach((_,i)=>names[palette[name]+i]=name);}
        const heights=new Uint8Array(area),tops=new Uint8Array(area),sides=new Uint8Array(area);let highest=origin;
        for(let r=0;r<width;r++)for(let c=0;c<width;c++){const i=r*width+c,u=500+(r-half)*cell,v=(half-c)*cell,{z,material}=sample(u,v);heights[i]=origin+Math.round(z/cell);highest=Math.max(highest,heights[i]);tops[i]=palette[material]+3;sides[i]=palette[wet.has(material)?"sea":material]+1;}
        const surface={...renderer,drawStack(canvas,volume,angle,options){return renderer.drawStack(canvas,volume,angle,{...options,surface:true});}},baked=bakeFieldTerrain(surface,camera,grid,origin,heights,tops,highest,(_r,_c,i)=>sides[i]);
        baked.materialAt=(u,v)=>{const r=Math.round((u-500)/cell)+half,c=half-Math.round(v/cell);return r>=0&&r<width&&c>=0&&c<width?names[tops[r*width+c]]:null;};
        const waterColors=new Set([...wet].map(name=>values[name][3]));let lastView,mask;
        baked.waterMask=(ctx,view)=>{if(lastView===view)return mask;const px=new Uint32Array(ctx.getImageData(0,0,view.width,view.height).data.buffer);mask=new Uint8Array(px.length);for(let i=0;i<px.length;i++){const rgb=((px[i]&255)<<16)|(px[i]&0xff00)|((px[i]>>>16)&255);if(waterColors.has(rgb))mask[i]=1;}lastView=view;return mask;};
        return baked;
      }};
  }

  const terrain=leptisTerrain(),fort=severanArch();
  registerRegionalField({
    country:"africa",id:3,key:"libya",place:"リビア",name:"レプティス・マグナ、セプティミウス・セウェルス凱旋門とフォルム",
    site:"レプティス・マグナのセウェルス凱旋門、フォルムと海側の古代街区",
    landmark:"四面に開くセプティミウス・セウェルス凱旋門、石畳の交差路、列柱とフォルムの遺構",
    description:"レプティス・マグナの四面門を敵拠点にし、門の西面中央の開口を進軍口にした。フォルムの石畳を十列の水平な道として残し、両側には列柱、低い壁、倒れた柱頭、住居跡を地形の区画に合わせて配置した。海は右奥の港側の外縁に限り、草地とオリーブの斜面は遺構の外へ段階的に広げている。",
    sources:[
      ["UNESCO｜レプティス・マグナ（港、フォルム、バシリカ、凱旋門、街区）","https://whc.unesco.org/en/list/183"],
      ["UNESCO｜北アフリカのローマ美術（レプティスの海港都市とオリーブ畑）","https://whc.unesco.org/document/6056#page=13"],
      ["UNESCO｜レプティス・マグナの保全報告（ワディ・レブダの港と都市の形成）","https://whc.unesco.org/document/167062#page=5"],
      ["Kenyon College｜レプティス・マグナの劇場","https://digital.kenyon.edu/baly/1052/"],
      ["Judaism and Rome｜交差点の四面門と八本の円柱","https://heurist.huma-num.fr/heurist/judaism_and_rome/tpl/public-record/958"],
      ["OpenStreetMap｜レプティス・マグナ","https://www.openstreetmap.org/#map=16/32.6380/14.2923"],
    ],
    terrain,fort,fortScale,
    build(art,{renderer,model,stamp,sceneryFrame}){
      const ground=terrain.build(renderer,art.camera),scene=createFieldScenery(ground,sceneryFrame,terrain.color,art.camera.pitch);
      model("severan-arch",fort);model("marble-column",marbleColumn());model("broken-column",marbleColumn(true));model("forum-wall",forumWall());model("ruin-house",ruinHouse());model("olive-tree",oliveTree());model("fallen-capital",fallenCapital());model("shore-rock",shoreRock());model("portico",portico());model("basilica-ruin",basilicaRuin());model("olive-grove",oliveGrove());model("market-arcade",marketArcade());model("courtyard-ruin",courtyardRuin());model("bath-blocks",bathBlocks());
      const put=(n,u,v,s=1,a=heading,stretch=1)=>scene.place(n,u,v,s,a,undefined,stretch);
      // 通りに沿った柱廊と欠けた柱列、直交する公衆浴場の区画。
      for(const u of [169,206,245,284,362,401,440,479,518,557,596,635,743,819,858])
        put([206,401,557,743].includes(u)?"broken-column":"marble-column",u,306,1.16);
      for(const u of [175,254,333,412,491,570,764,843,922])put("portico",u,-240,1.05,heading+90);
      for(const [u,v] of [[293,-341],[441,-341],[596,-341],[930,-341]])put("basilica-ruin",u,v,1.04,heading+90);
      for(const v of [-217,-121])put("basilica-ruin",1104,v,1.04,heading+180);
      for(const [u,v] of [[-39,407],[822,421],[233,641],[1120,124]])put("courtyard-ruin",u,v,1.08,heading+(u>1050?180:-90));
      for(const [u,v] of [[24,637],[938,327]])put("bath-blocks",u,v,1.12,heading+(u>900?0:-90));
      for(const [u,v] of [[-64,306],[527,645],[381,646],[895,385],[1133,235],[511,-337]])put("olive-grove",u,v,1.09);
      for(const [u,v] of [[25,345],[750,372],[808,530],[1117,-37]])put("fallen-capital",u,v,1);
      for(const [u,v] of [[-53,553],[173,720],[316,749],[612,618],[880,477],[1208,133],[1201,-232],[35,-245]])put("olive-tree",u,v,1.25);
      return {...scene,terrain:ground,name:this.name,description:this.description,hasMotion:true,
        paintMotion(ctx,view,time){
          if(time==null)return;
          const mask=ground.waterMask(ctx,view);
          const dot=fieldSeaPixel(view,mask);
          ctx.save();
          // 砕波が浅瀬に達すると幅が広がり、細かい泡に分かれて引く。
          const w=view.width;
          ctx.fillStyle="#e4fff6";
          for(let x=0;x<w;x++){
            let edge=0;
            while(edge<view.height&&mask[edge*w+x])edge++;
            if(!edge)continue;
            const phase=(time*.245+1+.10*Math.sin(x*.025)+.035*Math.cos(x*.069))%1;
            const back=phase<.7?1-phase/.7:(phase-.7)/.3;
            const crest=Math.round(edge-3-back*46);
            ctx.globalAlpha=.18+.52*Math.sin(phase*Math.PI);
            for(let y=Math.max(0,crest-11);y<edge&&y<crest+7;y++){
              const d=y-crest;
              if(mask[y*w+x]&&(Math.abs(d)<1+3*phase||d<0&&Math.sin(x*.37+y*.64+time)> .83))dot(ctx,x,y);
            }
          }
          ctx.restore();
        },
        drawEnemyFort(ctx,x,y,scale){stamp(ctx,"severan-arch",x+46*Math.sin(heading*Math.PI/180)*scale,y-46*Math.cos(heading*Math.PI/180)*art.camera.pitch*scale,scale*fortScale);}};
    }
  });
})();
