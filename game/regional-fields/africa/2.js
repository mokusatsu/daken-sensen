"use strict";

(() => {
  const heading=battleArt.camera.heading, fortScale=1.52;
  const box=(x,y,z,rx,ry,rz,m,r=0)=>`b ${x} ${y} ${z} ${rx} ${ry} ${rz} ${r} ${m}`;
  const oval=(x,y,z,rx,ry,rz,m)=>`e ${x} ${y} ${z} ${rx} ${ry} ${rz} ${m}`;
  const rod=(x,y,z,ex,ey,ez,r,m)=>`l ${x} ${y} ${z} ${ex} ${ey} ${ez} ${r} ${m}`;
  const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
  const smooth=(a,b,n)=>{const t=clamp((n-a)/(b-a),0,1);return t*t*(3-2*t);};

  // 中央の階段上の三つのアーチ、その左右に細い双塔を据える。
  function ketchaouaMosque(){
    const p=[box(0,-8,16,29,19,16,"iv"),box(0,-8,32,29,20,1,"tan"),oval(0,-11,33,16,15,11,"steel"),
      rod(0,-11,44,0,-11,48,1,"gold"),box(0,11,20,20,3,11,"iv"),box(0,13,22,19,2,1,"tan")];
    for(let i=0;i<8;i++)p.push(box(0,29-i*2,i*.56+.6,19,1,i*.56+.6,i%2?"ash":"iv"));
    for(const x of [-12,0,12]){
      p.push(box(x,15,14,4,1,5,"deep"),oval(x,15,18,4,1,4,"deep"),
        box(x,15,27,2,1,3,"slate"),oval(x,15,30,2,1,2,"slate"));
    }
    for(const x of [-18,-6,6,18])p.push(box(x,16,16,1,1,7,"foam"),box(x,16,22,2,1,1,"iv"));
    for(const x of [-26,26]){
      p.push(box(x,8,18,7,7,18,"tan",2),box(x,8,35,8,8,1,"iv"),
        box(x,8,42,5,5,6,"iv",2),box(x,8,48,6,6,1,"tan"),oval(x,8,50,5,5,5,"slate"),
        rod(x,8,54,x,8,59,.8,"gold"));
      for(const z of [12,25,42]){
        p.push(box(x,14,z,1,1,4,"deep"),box(x-6,8,z,1,1,4,"wood"),box(x,8,z+5,7,7,.7,"iv",1));
      }
    }
    for(let y=-21;y<0;y+=9)p.push(box(-29,y,21,1,2,6,"wood"),oval(-29,y,27,1,2,3,"slate"));
    return p;
  }

  function courtyardHouse(kind) {
    const [w,d,h,wall,roof]=[[28,18,25,"iv","tea"],[32,16,22,"foam","slate"],[24,22,31,"iv","ash"],[31,14,23,"apr","tan"],[20,23,34,"iv","slate"]][kind];
    const p=[box(0,0,h/2,w,d,h/2,wall),box(0,0,h+1,w+1,d+1,1,roof),box(0,d+1,5,6,1,5,"deep")];
    for(const side of [-1,1]) for(let i=-1;i<=1;i++) {
      const x=i*w*.54; p.push(box(x,side*(d+.45),h*.55,3,.5,4,"slate"));
      if(kind===2&&i!==0)p.push(box(x,side*(d+.7),h*.82,3.6,.7,3,"tea"));
    }
    for(const side of [-1,1]){
      for(const y of [-d*.5,d*.5])p.push(box(side*w,y,h*.52,1,2.4,4,kind===4?"sea":"slate"));
      p.push(box(0,side*d,h+3,w,1,2,"iv"));
    }
    if(kind===4||kind===0)p.push(box(6,-3,h+5,9,9,4,"iv"),box(5,6,h+5,3,1,3,"wood"));
    if(kind===0){p.push(box(-w*.66,0,h*.55,.8,d+1,h*.4,"tan"),box(w*.66,0,h*.55,.8,d+1,h*.4,"tan"));}
    if(kind===1){p.push(box(0,0,h+4,w*.68,d*.68,3,"slate"),box(0,0,h+7,w*.37,d*.37,1,"ash"));}
    if(kind===2||kind===4){for(let y=-d*.55;y<=d*.55;y+=d*.55)p.push(box(-w-.3,y,h*.65,.6,4,6,"tan"));}
    if(kind===3){p.push(box(0,-d-.6,h*.45,w*.62,.6,3.3,"deep"),box(0,-d-.9,h*.66,w*.74,.45,1,"iv"));}
    return p;
  }

  function cypress(){return [rod(0,0,0,0,0,26,1.6,"wood"),oval(0,0,15,7,7,14,"moss"),oval(0,0,27,5,5,15,"lime")];}
  function orangeTree(){return [rod(0,0,0,-2,1,17,2.5,"wood"),oval(-8,0,19,12,11,10,"moss"),oval(7,0,21,12,12,11,"lime"),oval(1,-3,29,11,10,8,"moss")];}
  function awning(){return [box(0,0,1.5,20,10,1.5,"wood"),box(0,0,14,20,10,1.4,"tea"),
    ...[-18,18].flatMap(x=>[rod(x,-8,0,x,-8,14,1.2,"wood"),rod(x,8,0,x,8,14,1.2,"wood")])];}

  function casbahTerrain(){
    const colors={plaza:"#c7baa0",joint:"#978b77",limestone:"#d1c3a7",stucco:"#c9ba9b",roof:"#9f7659",terrace:"#ab956e",shadow:"#776a5b",grass:"#849267",shrub:"#697f51",sea:"#4c8da0",foam:"#80b3bb",sky:"#aab8b5"};
    const water=new Set(["sea","foam"]),walkableMaterials=new Set(["plaza","joint","limestone","stucco","terrace","grass"]),{noise,hash}=createFieldTerrainGrid();
    const joint=(u,v,wide=31,high=17)=>((u+(Math.floor(v/high)&1)*wide*.5)%wide+wide)%wide<2||((v%high)+high)%high<2;
    function sample(u,v){
      const broad=noise(u/102,v/91),grain=noise(u/19,v/21);
      const seaLine=-443+48*Math.sin((u-205)/174)+15*(broad-.5);
      const shore=v-seaLine;
      if(shore<0)return {z:-21,material:grain>.79?"foam":"sea"};
      if(shore<14)return {z:7,material:"limestone"};
      if(shore<49)return {z:0,material:shore<24?"joint":"terrace"};
      if(v< -208)return {z:0,material:Math.abs(v+302)<14||Math.abs(u-583)<25?"plaza":"limestone"};
      if(v>221){
        // 石段の踊り場ごとに左右の平場とつなぐ。擁壁は各街区の縁を通す。
        const stair=Math.min(Math.abs(u-330),Math.abs(u-806),Math.abs(u-61));
        const depth=v-222,band=Math.floor(depth/85),offset=depth%85;
        if(stair<28)return {z:3.5*(band*5+Math.floor(offset/17)),material:offset%17<6?"joint":"limestone"};
        if(stair<34)return {z:3.5*(2+band*5+Math.floor(offset/17)),material:"terrace"};
        return {z:band*17.5,material:offset>70?"terrace":offset>64?"joint":broad>.54?"stucco":"plaza"};
      }
      const road=Math.abs(v+46*Math.sin((u-146)/159));
      const cross=Math.abs(u-330-v*.26);
      const circle=Math.hypot((u-227)*.81,v);
      const treeLane=(Math.abs(v)>135&&cross>42&&u>266&&u<940);
      const material=circle<101?Math.abs(circle-79)<6?"terrace":"limestone":
        road<39||cross<32||Math.abs(u-806)<26?joint(u,v,39,18)?"joint":"plaza":
        treeLane&&grain+.4*broad>.69?"grass":broad>.56?"stucco":"limestone";
      return {z:0,material};
    }
    const shades=[.78,.88,.95,1,1.07,1.15,1.23];
    return {base:"land",color:colors.plaza,floorColor:colors.plaza,colors,walkableMaterials,sample,features:[],isWater:(u,v)=>water.has(sample(u,v).material),
      build(renderer,camera){
        const grid=createFieldTerrainGrid(412,3.5),{cell,half,width,area}=grid,origin=29,palette={},names=[],values={};
        for(const [name,hex] of Object.entries(colors)){const rgb=parseInt(hex.slice(1),16),c=[rgb>>16,rgb>>8&255,rgb&255];values[name]=shades.map(s=>c.reduce((r,x)=>(r<<8)|Math.min(255,Math.round(x*s)),0));palette[name]=grid.ramp(...values[name]);values[name].forEach((_,i)=>names[palette[name]+i]=name);}
        const heights=new Uint8Array(area),tops=new Uint8Array(area),sides=new Uint8Array(area);let highest=origin;
        for(let r=0;r<width;r++)for(let c=0;c<width;c++){const i=r*width+c,u=500+(r-half)*cell,v=(half-c)*cell,{z,material}=sample(u,v);heights[i]=origin+Math.round(z/cell);highest=Math.max(highest,heights[i]);tops[i]=palette[material]+3;sides[i]=palette[water.has(material)?"sea":material]+1;}
        const surface={...renderer,drawStack(canvas,volume,angle,options){return renderer.drawStack(canvas,volume,angle,{...options,surface:true});}},baked=bakeFieldTerrain(surface,camera,grid,origin,heights,tops,highest,(_r,_c,i)=>sides[i]);
        baked.materialAt=(u,v)=>{const r=Math.round((u-500)/cell)+half,c=half-Math.round(v/cell);return r>=0&&r<width&&c>=0&&c<width?names[tops[r*width+c]]:null;};
        const waterColors=new Set([...water].map(name=>values[name][3]));let lastView,mask;
        baked.waterMask=(ctx,view)=>{if(lastView===view)return mask;const pixels=new Uint32Array(ctx.getImageData(0,0,view.width,view.height).data.buffer);mask=new Uint8Array(pixels.length);for(let i=0;i<pixels.length;i++){const rgb=((pixels[i]&255)<<16)|(pixels[i]&0xff00)|((pixels[i]>>>16)&255);if(waterColors.has(rgb))mask[i]=1;}lastView=view;return mask;};
        return baked;
      }};
  }

  const terrain=casbahTerrain(),fort=ketchaouaMosque();
  registerRegionalField({
    country:"africa",id:2,key:"algeria",place:"アルジェリア",name:"アルジェのカスバ、ケチャワ・モスク前の階段街",
    site:"アルジェ旧市街カスバ・ケチャワ・モスクと海側の小広場",
    landmark:"ケチャワ・モスク正面の三連アーチ、二本の塔、海側広場へ下る石段",
    description:"ケチャワ・モスクの三連アーチから石段を下りる。カスバの白壁の家々と地中海の間にある広場を広げ、丘の住宅街を手前の段々の敷地に、海側の通りを奥の護岸に寄せた。",
    sources:[
      ["アンドレ・レーモン撮影｜正面の三連アーチ、双塔と石段","https://commons.wikimedia.org/wiki/File:Fonds_Andr%C3%A9_Raymond_(1925-2011)_-_Alg%C3%A9rie_-_Alger_-_Mosqu%C3%A9e_Ketchaoua_(M%C3%A9diHAL_4444873).jpg"],
      ["UNESCO｜アルジェのカスバ（海岸、急な地形、家屋・宮殿・モスク・スーク）","https://whc.unesco.org/en/list/565/"],
      ["アルジェリア文化省｜保護文化財の一覧（ケチャワ・モスク）","https://www.m-culture.gov.dz/images/DCRPC/LBCP_PDF/16-Alger.pdf#page=6"],
      ["UNESCO｜カスバ保全資料（密な都市組織、土・石・木材）","https://whc.unesco.org/uploads/activities/documents/activity-21-21.pdf#page=52"],
      ["OpenStreetMap｜ケチャワ・モスク周辺","https://www.openstreetmap.org/#map=18/36.7848/3.0595"],
    ],
    terrain,fort,fortScale,
    build(art,{renderer,model,stamp,sceneryFrame}){
      const ground=terrain.build(renderer,art.camera),scene=createFieldScenery(ground,sceneryFrame,terrain.color,art.camera.pitch);
      model("ketchaoua",fort);model("casbah-house-a",courtyardHouse(0));model("casbah-house-b",courtyardHouse(1));model("casbah-house-c",courtyardHouse(2));model("casbah-house-d",courtyardHouse(3));model("casbah-house-e",courtyardHouse(4));model("cypress",cypress());model("orange-tree",orangeTree());model("market-awning",awning());
      const put=(name,u,v,s=1,a=heading,stretch=1)=>scene.place(name,u,v,s,a,undefined,stretch);
      const homes=["casbah-house-a","casbah-house-b","casbah-house-c","casbah-house-d","casbah-house-e"];
      const rows=[
        [-244,[[31,2],[117,0],[219,3],[310,4],[390,2],[474,0],[682,3],[773,1],[879,2],[988,4],[1073,0],[1162,1],[1255,3]]],
        [-321,[[93,3],[195,1],[294,0],[401,3],[534,4],[647,2],[751,0],[844,4],[951,1],[1051,0],[1143,2]]],
        [264,[[-77,4],[6,2],[138,3],[236,0],[414,1],[536,3],[664,0],[737,3],[883,0],[997,1],[1119,3],[1224,0]]],
        [346,[[-42,0],[132,4],[217,2],[409,0],[512,4],[612,2],[706,3],[914,1],[1023,0],[1104,4],[1212,1]]],
        [432,[[6,4],[156,2],[251,3],[427,4],[530,1],[633,3],[728,2],[896,3],[999,0],[1093,2]]],
        [515,[[133,3],[221,2],[424,0],[529,2],[617,4],[714,3],[888,1],[1007,0]]],
        [604,[[214,0],[416,1],[509,3],[610,2],[691,0],[883,2]]],
        [690,[[232,1],[426,4],[515,3],[621,0],[713,2],[910,3]]],
        [777,[[227,3],[435,1],[556,0],[678,4],[905,2]]]
      ];
      for(const [v,row] of rows)for(const [u,k] of row){
        const size=v===264?.86:v===346?1.24:v<0?1.27:1.46;
        put(homes[k],u,v,size,heading+(v>0?90:-90));
      }
      for(const [u,v,k,a] of [[-55,95,3,3],[-63,194,1,8],[-68,-129,0,7],[-92,-213,4,4],
        [1090,-124,4,178],[1110,-37,2,178],[1127,72,0,178],[1142,168,3,178],[1231,-97,1,178],[1237,31,4,178]])
        put(homes[k],u,v,1.38,heading+a);
      for(const [u,v] of [[-21,322],[271,358],[451,-321],[595,-250],[859,363],[1072,90],[1198,198],[266,609],[686,687]])put("cypress",u,v,1.24,heading);
      for(const [u,v] of [[471,297],[591,295],[935,-227],[9,-145],[1055,154],[1016,43],[659,506],[156,693]])put("orange-tree",u,v,1.06,heading);
      for(const [u,v] of [[542,-241],[590,-321],[1039,197],[36,201]])put("market-awning",u,v,.96,heading+90);
      const yaw=heading*Math.PI/180;
      return {...scene,terrain:ground,name:this.name,description:this.description,hasMotion:true,
        paintMotion(ctx,view,time){
          if(time==null)return;
          const mask=ground.waterMask(ctx,view),w=view.width;
          const dot=fieldSeaPixel(view,mask);
          ctx.save();
          // 岸壁に近い水面で輪が順次広がり、外側から消える。
          ctx.fillStyle="#d8f9fa";
          for(const [cx,cy,start,period] of [[.84,.105,0,4.6],[.68,.047,1.75,3.7],[.945,.214,2.8,5.3]]){
            const phase=((time+start)%period)/period;
            const x0=Math.floor(cx*w),y0=Math.floor(cy*view.height),radius=(.005+.079*phase)*w;
            ctx.globalAlpha=.77*Math.sin(Math.PI*phase)**.6;
            for(let dy=-Math.ceil(radius*.42);dy<=radius*.42;dy++){
              const y=y0+dy;
              if(y<0||y>=view.height)continue;
              for(let dx=-Math.floor(radius);dx<=radius;dx++){
                const x=x0+dx;
                if(x<0||x>=w||!mask[y*w+x])continue;
                const delta=radius-Math.sqrt(dx*dx+dy*dy*6.25);
                if(delta>=0&&delta<4||delta>12&&delta<15&&dy>0)dot(ctx,x,y);
              }
            }
          }
          ctx.restore();
        },
        drawEnemyFort(ctx,x,y,scale){stamp(ctx,"ketchaoua",x+55*Math.sin(yaw)*scale,y-55*Math.cos(yaw)*art.camera.pitch*scale,scale*fortScale);}};
    }
  });
})();
