"use strict";

(() => {
  const {box,oval,rod}=fieldShapes,heading=battleArt.camera.heading,fortScale=1.12;
  function tsurigasakiTorii(){
    const p=[box(-28,0,3,7,7,3,"ash"),box(28,0,3,7,7,3,"ash")];
    for(const x of [-28,28]){
      p.push(rod(x,0,6,x,0,61,4.5,"iv"),box(x,0,27,7,7,3,"iv"));
      p.push(box(x,0,7,9,9,3,"iv"),box(x,0,60,6,7,4,"iv"));
    }
    p.push(box(0,0,53,38,5,5,"iv"),box(0,0,67,43,7,4,"iv"));
    p.push(box(0,0,72,45,7,2,"ash"),box(0,0,57,10,2,7,"umber"));
    p.push(box(0,3,57,6,1,4,"gold"));
    for(const x of [-37,37])p.push(box(x,0,71,6,8,3,"iv"));
    p.push(box(0,0,3,42,13,2,"ash"));
    return p;
  }
  function stellaFacility(){
    const p=[box(0,0,3,34,25,3,"ash"),box(-12,0,17,20,22,14,"ash"),box(22,-5,15,11,18,12,"ash")];
    p.push(box(-13,23,15,18,2,11,"glass"),box(20,17,14,11,2,9,"deep"));
    p.push(box(-16,24,28,23,5,3,"ash"),box(20,19,25,13,4,3,"ash"));
    p.push(box(0,-24,27,36,2,5,"ash"),box(0,0,31,35,26,3,"iv"));
    for(const x of [-28,-18,-6,6,18,29])p.push(box(x,-26,16,1,2,9,"glass"));
    p.push(box(29,2,20,2,12,8,"sky"),box(-34,-6,17,2,12,10,"ash"));
    p.push(box(-13,30,3,19,6,2,"ash"));
    return p;
  }
  function surfBoardRack(){
    const p=[box(0,0,2,25,9,2,"umber"),rod(-22,0,2,-22,0,34,1.4,"umber"),rod(22,0,2,22,0,34,1.4,"umber")];
    p.push(box(0,0,13,24,2,2,"umber"),box(0,0,29,24,2,2,"umber"));
    p.push(oval(-13,1,20,4,2,18,"sky"),oval(-3,1,22,4,2,19,"iv"),oval(8,1,21,4,2,18,"sun"));
    p.push(box(-13,3,22,1,1,14,"iv"),box(8,3,22,1,1,13,"iv"));
    return p;
  }
  function boardPair(){
    return [oval(-8,0,3,5,18,2,"sea"),oval(10,3,3,5,19,2,"pink"),
      box(-8,0,4,1,13,1,"iv"),box(10,3,4,1,14,1,"iv"),
      rod(-8,15,2,-8,18,6,1,"charcoal"),rod(10,18,2,10,20,6,1,"charcoal")];
  }
  function surfMarker(){
    return [box(0,0,2,13,8,2,"ash"),rod(-9,0,4,-9,0,38,1.8,"umber"),rod(9,0,4,9,0,38,1.8,"umber"),
      box(0,0,35,12,2,10,"sea"),box(0,2,37,8,1,4,"iv"),box(0,2,30,7,1,2,"gold")];
  }
  function duneFence(){
    const p=[];
    for(const [x,h] of [[-29,18],[-15,17],[0,19],[15,16],[29,18]])p.push(rod(x,0,1,x,0,h,1.3,"umber"));
    p.push(rod(-29,0,13,29,0,12,1.1,"umber"),rod(-29,0,7,29,0,6,1.1,"umber"));
    return p;
  }
  function duneGrass(){
    const p=[oval(0,0,2,22,11,2,"tan")];
    for(const [x,y,h] of [[-18,-3,17],[-11,4,22],[-1,-4,25],[10,3,19],[19,-1,23]]){
      p.push(rod(x,y,2,x+3,y,h,1,"lime"),rod(x,y,2,x-3,y,h-4,1,"moss"));
    }
    return p;
  }
  function coastalPine(){
    return [rod(0,0,0,-3,0,44,3.5,"umber"),rod(-3,0,32,-29,-8,47,1.8,"umber"),rod(-3,0,34,20,7,46,1.8,"umber"),
      oval(-26,-8,49,21,13,8,"moss"),oval(20,6,48,19,12,7,"moss"),oval(-5,0,56,22,14,8,"moss")];
  }
  function beachShrub(){
    return [oval(0,0,2,20,15,3,"moss"),oval(-12,1,12,12,9,6,"lime"),oval(11,-3,14,14,11,6,"moss"),
      oval(1,8,18,12,8,5,"lime"),oval(16,7,9,7,5,3,"moss")];
  }
  function driftwood(){
    return [rod(-24,0,3,21,3,6,3.2,"umber"),rod(-4,0,5,-13,13,14,1.8,"umber"),
      rod(9,2,5,19,-11,15,1.6,"umber"),oval(-23,0,3,5,4,2,"ash")];
  }
  function promenadeSign(){
    return [rod(-15,0,0,-15,0,30,1.7,"umber"),rod(15,0,0,15,0,30,1.7,"umber"),
      box(0,0,25,19,2,9,"umber"),box(0,2,26,15,1,5,"iv"),box(0,2,20,11,1,2,"sea")];
  }

  const colors={dune:"#bea782",sand:"#d7c3a0",drySand:"#e2cea8",wetSand:"#adbaa9",foreshore:"#a9c2b5",wrack:"#9d9b78",
    pine:"#6d865b",scrub:"#869b67",grass:"#b2ad77",path:"#c8b9a1",boardwalk:"#ad9577",parking:"#999d9a",
    stripe:"#d9d8ca",plaza:"#c4b9a5",shore:"#78b1b6",foam:"#d3e7d8",sea:"#438394",deepSea:"#36758b",ripple:"#6ba9b0"};
  const wet=new Set(["shore","foam","sea","deepSea","ripple"]),walkableMaterials=new Set(Object.keys(colors).filter(k=>!wet.has(k)));
  const {noise}=createFieldTerrainGrid();
  function distSeg(u,v,x0,y0,x1,y1){
    const t=Math.max(0,Math.min(1,((u-x0)*(x1-x0)+(v-y0)*(y1-y0))/((x1-x0)**2+(y1-y0)**2)));
    return Math.hypot(u-(x0+(x1-x0)*t),v-(y0+(y1-y0)*t));
  }
  function sample(u,v){
    const n=noise(u/123,v/91),f=noise(u/15,v/18),shore=452+20*Math.sin(u/151)+9*Math.sin(u/49);
    let z=0,material=n>.48?"sand":"drySand";
    if(v< -250){z=3.5*Math.min(6,Math.floor((-v-250)/58));material=n>.5?"pine":"scrub";}
    if(v>185&&v<shore-48){material=n>.54?"sand":"drySand";z=3.5*Math.min(3,Math.floor((v-185)/77));}
    if(v>=shore-48&&v<shore){z=-3.5*Math.min(3,Math.floor((v-shore+48)/16));material=f>.69?"foreshore":"wetSand";}
    if(v>=shore){
      z=-17.5;
      const from=v-shore;
      if(from<38)material=f>.51?"foam":"shore";
      else if(from<124)material=f>.64?"ripple":"sea";
      else material=f>.71?"ripple":"deepSea";
      const breaker=Math.sin((from-35)/28+u/69)+.27*Math.sin(u/21+from/43);
      if(from>24&&from<255&&breaker>.85)material="foam";
    }
    if(v< -290&&u>320&&u<920){material=n>.48?"pine":"scrub";}
    // 駐車場から海へ向かう二本の砂の導線と、鳥居のある広場。
    if(v< -165&&v> -265&&u>50&&u<1040){material="parking";z=0;}
    if(Math.abs(v+205)<2&&u>65&&u<1030){material="stripe";z=0;}
    if(u>865&&u<1120&&v> -70&&v<125){material="plaza";z=0;}
    for(const [[x0,y0],[x1,y1],w] of [
      [[235,45],[231,365],19],[[707,52],[730,367],15],[[555,-226],[570,-75],14],[[935,-215],[956,-65],15]
    ])if(distSeg(u,v,x0,y0,x1,y1)<w){material=v>180?"boardwalk":"path";z=0;}
    if(v>215&&v<305){
      const dunes=[[109,270,98,33],[411,258,111,39],[885,268,124,36]];
      for(const [x,y,rx,ry] of dunes)if(((u-x)/rx)**2+((v-y)/ry)**2<1&&f>.43){material="grass";z=3.5;break;}
    }
    if(v>shore-102&&v<shore-51&&f>.82)material="wrack";
    if(Math.abs(v)<56){material=Math.abs(v)<42?"path":"plaza";z=0;}
    if(u>=48&&u<=975&&Math.abs(v)<=185){z=0;if(wet.has(material))material="sand";}
    return {z,material};
  }
  const terrain={base:"land",color:colors.sand,floorColor:colors.sand,colors,walkableMaterials,sample,features:[],
    isWater:(u,v)=>wet.has(sample(u,v).material),
    build(renderer,camera){return bakeRegionalSurface(renderer,camera,this,412,28,[.76,.86,.94,1,1.07,1.15,1.24],wet,"wetSand");}};
  const fort=tsurigasakiTorii();
  registerRegionalField(withJapanFortEntrance({
    country:"chiba",id:38,key:"ichinomiya",place:"一宮町",name:"釣ヶ崎海岸の白い鳥居と波乗りの浜",
    site:"一宮町東浪見・釣ヶ崎海岸の鳥居、釣ヶ崎園地と海岸施設",
    landmark:"浜の白い鳥居、九十九里浜南端の波と砂浜、コンクリート造の釣ヶ崎海岸施設",
    description:"釣ヶ崎海岸には白い鳥居が立ち、九十九里浜の南端に波が打ち寄せる。広場から浜へ出ると、サーファーが親しむ波乗りの景色が広がる。",
    sources:[
      ["一宮町｜釣ヶ崎海岸の波と祭礼、海辺の鳥居","https://www.town.ichinomiya.chiba.jp/machizukuri/2/408.html"],
      ["千葉県｜釣ヶ崎園地の広場と駐車場","https://www.pref.chiba.lg.jp/shizen/kouen/shizenkouen/kouenshisetsu-annai/tsurigasaki-enchi.html"],
      ["一宮町｜ステラ釣ヶ崎のコンクリート造とシャワー施設","https://www.town.ichinomiya.chiba.jp/machizukuri/2/424.html"],
      ["一宮町｜海沿いのサーフポイントと白い鳥居","https://surftown.town.ichinomiya.chiba.jp/about.html"]
    ],terrain,fort,fortScale,
    build(art,{renderer,model,sceneryFrame}){
      const ground=terrain.build(renderer,art.camera),scene=createFieldScenery(ground,sceneryFrame,terrain.color,art.camera.pitch);
      const volume=renderer.sculpt(fort.join(";"),1,1,{radius:52,height:80}),canvas=document.createElement("canvas");
      renderer.drawStack(canvas,volume,heading);
      model("chiba-ichinomiya-stella",stellaFacility());model("chiba-ichinomiya-rack",surfBoardRack());
      model("chiba-ichinomiya-boards",boardPair());model("chiba-ichinomiya-marker",surfMarker());
      model("chiba-ichinomiya-fence",duneFence());model("chiba-ichinomiya-grass",duneGrass());
      model("chiba-ichinomiya-pine",coastalPine());model("chiba-ichinomiya-shrub",beachShrub());
      model("chiba-ichinomiya-drift",driftwood());model("chiba-ichinomiya-sign",promenadeSign());
      const put=(name,u,v,size=1,angle=heading)=>scene.place("chiba-ichinomiya-"+name,u,v,size,angle);
      put("stella",579,-309,1.04,heading+90);put("rack",842,-294,.89,heading+90);
      put("marker",1042,242,.76);put("sign",66,246,.78);
      put("boards",105,330,.94);put("boards",973,342,.82);
      put("fence",82,279,.87,heading+90);put("fence",425,292,.82,heading+90);put("fence",891,292,.85,heading+90);
      put("grass",146,286,.89);put("grass",489,304,.8);put("grass",1035,301,.84);
      put("pine",101,-402,.88);put("pine",367,-439,.83);put("pine",1045,-434,.78);
      put("shrub",690,-384,.81);put("shrub",1117,-335,.77);
      put("drift",323,409,.78);put("drift",785,388,.72);
      return {...scene,terrain:ground,name:this.name,description:this.description,hasMotion:true,
        paintMotion(ctx,view,time){
          if(time==null)return;
          const mask=ground.waterMask(ctx,view),dot=fieldSeaPixel(view,mask),w=view.width;
          ctx.save();ctx.fillStyle="#e5eee4";ctx.globalAlpha=.4;
          for(let y=0;y<view.height;y++)for(let x=0;x<w;x++){
            if(!mask[y*w+x])continue;
            const r=(x*.38+y*.31-time*21+5*Math.sin(x*.07))%81;
            if(r>=0&&r<3)dot(ctx,x,y);
          }
          ctx.restore();
        },
        drawEnemyFort(ctx,x,y,scale){const s=scale*fortScale;
          ctx.drawImage(canvas,x-volume.frameHalf*s,y-volume.floor*s,canvas.width*s,canvas.height*s);}
      };
    }
  },20*fortScale+25));
})();
