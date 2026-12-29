"use strict";

(() => {
  const {box,oval,rod}=fieldShapes,heading=battleArt.camera.heading,fortScale=.9;
  const {noise}=createFieldTerrainGrid(),wet=new Set(["pond","glint"]);
  const colors={walk:"#c5b899",edge:"#a69d85",bank:"#9ba98a",turf:"#8ca77a",
    lawn:"#a8bd89",grove:"#627f61",shadow:"#547458",slope:"#779665",
    dry:"#c5b590",clay:"#a89476",reed:"#839d69",pond:"#618f9b",
    glint:"#7eabb0",deep:"#4e7d8c",step:"#8a9c76"};
  const lane=u=>6*Math.sin((u+70)/150);
  function banks(u){
    const p=(u-242)/393,span=Math.sqrt(Math.max(0,1-p*p));
    // 小中池の手前の堤は中央が奥へ大きく弧を描く。
    const near=-259-102*span+29*p+9*Math.sin(u/43);
    return {near,far:near-312*span,span};
  }
  function sample(u,v){
    const n=noise(u/90,v/78),f=noise(u/18,v/17),dv=v-lane(u);
    const {near,far,span}=banks(u);
    let material=n>.52?"turf":"lawn",z=0;
    if(Math.abs(dv)<46)material=Math.abs(dv)<35?"walk":"edge";
    else if(v<0){
      if(span>.04&&v<near&&v>far){
        z=-3.5;material=f>.82?"glint":n<.3?"deep":"pond";
      }else if(span>.04&&Math.abs(v-near)<24){
        material=f>.53?"bank":"reed";z=3.5;
      }else if(span>.04&&v<far){
        const climb=far-v;
        z=3.5*Math.min(12,Math.floor(climb/24)+1);
        material=n>.48?"grove":"shadow";
      }else if(v< -236){
        z=3.5*Math.min(4,Math.floor((-v-236)/40));
        material=n>.48?"bank":"slope";
      }
    }else if(v>260){
      const west=Math.hypot((u-319)/292,(v-422)/186);
      const east=Math.hypot((u-1008)/267,(v-463)/188);
      const rise=Math.max(0,1-west,1-east);
      if(rise>0){
        z=3.5*Math.min(8,Math.floor(rise*10));
        material=n>.48?"grove":"slope";
      }else material=n>.57?"turf":"lawn";
      const glade=Math.hypot((u-655)/205,(v-390)/105);
      if(glade<1){z=3.5;material=n>.55?"dry":"lawn";}
    }
    // 池の弧に沿う堤と、木立に囲まれた広場の周回路。
    const rim=near+37;
    if(span>.05&&u>10&&u<634&&Math.abs(v-rim)<15){z=v< -226?3.5:0;material="walk";}
    const loop=Math.hypot((u-650)/371,(v-408)/151);
    if(v>260&&Math.abs(loop-1)<.073){z=3.5;material="walk";}
    if(Math.abs(u-(386+30*Math.sin(v/95)))<14&&v< -40&&v>rim){
      z=v< -228?3.5:0;material="walk";
    }
    for(const [x,phase,finish] of [[355,1,326],[888,-1,313]]){
      if(Math.abs(u-(x+phase*27*Math.sin(v/94)))<15&&v>51&&v<finish){
      z=v>275?3.5:0;material="walk";
      }
    }
    if(u>267&&u<296&&v>339&&v<456){
      z=3.5*Math.min(7,Math.floor((v-339)/15)+1);
      material="step";
    }
    if(Math.abs(dv)<52){z=0;material=Math.abs(dv)<35?"walk":"edge";}
    return {z,material};
  }
  const terrain={base:"land",color:colors.lawn,floorColor:colors.walk,colors,sample,features:[],
    walkableMaterials:new Set(Object.keys(colors).filter(x=>!wet.has(x))),
    isWater:(u,v)=>wet.has(sample(u,v).material),
    build(renderer,camera){return bakeRegionalSurface(renderer,camera,this,410,21,[.72,.84,.94,1,1.09,1.17,1.26],wet,"pond");}};

  // 青緑の側壁が丘の斜面を大きく回り込み、細いローラー面が連続する。
  const slideCourse=[
    [-7,-8,53],[33,-19,51],[75,-25,48],[117,-27,45],[155,-23,41],
    [185,-15,37],[201,-2,32],[201,13,27],[182,25,21],[146,26,15],
    [108,22,9],[70,18,4]
  ];
  const roller=[
    rod(-24,-25,0,-24,-25,52,2.5,"moss"),rod(11,-25,0,11,-25,52,2.5,"lime"),
    rod(-24,7,0,-24,7,52,2.5,"lime"),rod(11,7,0,11,7,52,2.5,"moss"),
    box(-7,-9,53,21,20,2,"sea"),box(-7,-9,55,15,14,1,"steel"),
    rod(-24,-25,60,11,-25,60,1.8,"sea"),rod(-24,7,60,11,7,60,1.8,"sea"),
    rod(-24,-25,53,-24,-25,60,1.7,"sea"),rod(11,-25,53,11,-25,60,1.7,"sea"),
    rod(-24,7,53,-24,7,60,1.7,"sea"),
    rod(-36,25,0,-24,7,52,1.8,"lime"),rod(-29,25,0,-17,7,52,1.8,"moss"),
    rod(-35,17,18,-27,17,18,1.2,"sea"),rod(-30,12,35,-22,12,35,1.2,"sea")
  ];
  for(let i=0;i<slideCourse.length-1;i++){
    const [ax,ay,az]=slideCourse[i],[bx,by,bz]=slideCourse[i+1];
    const dx=bx-ax,dy=by-ay,len=Math.hypot(dx,dy),nx=-dy/len,ny=dx/len;
    roller.push(rod(ax,ay,az,bx,by,bz,6.2,"sea"));
    roller.push(rod(ax,ay,az+1.8,bx,by,bz+1.8,4.2,"steel"));
    for(const side of [-1,1]){
      const ox=nx*7.3*side,oy=ny*7.3*side;
      roller.push(rod(ax+ox,ay+oy,az+3,bx+ox,by+oy,bz+3,2.6,"sea"));
      roller.push(rod(ax+ox,ay+oy,az+8,bx+ox,by+oy,bz+8,1.5,"iv"));
      roller.push(rod(bx+ox,by+oy,bz+3,bx+ox,by+oy,bz+8,1.3,"sea"));
    }
    const rollers=Math.max(2,Math.round(len/9));
    for(let j=1;j<=rollers;j++){
      const t=j/(rollers+1),x=ax+dx*t,y=ay+dy*t,z=az+(bz-az)*t+2.8;
      roller.push(rod(x-nx*4.8,y-ny*4.8,z,x+nx*4.8,y+ny*4.8,z,1.05,j%3?"iv":"steel"));
    }
  }
  for(const i of [1,3,5,7,9,10]){
    const [x,y,z]=slideCourse[i];
    roller.push(rod(x-6,y,0,x-6,y,z-1,2.2,i%2?"lime":"moss"));
    roller.push(rod(x+6,y,0,x+6,y,z-1,2.2,i%2?"moss":"lime"));
    if(i<10)roller.push(rod(x-6,y,Math.max(6,z*.45),x+6,y,Math.max(6,z*.45),1.5,"moss"));
  }
  roller.push(box(70,22,2,16,9,2,"sea"));
  const playYard=[
    rod(-25,-24,0,-25,-24,37,2.5,"gold"),rod(23,-24,0,23,-24,37,2.5,"sea"),
    rod(-25,3,0,-25,3,37,2.5,"sea"),rod(23,3,0,23,3,37,2.5,"gold"),
    rod(35,-18,0,35,-18,30,2.2,"gold"),rod(35,8,0,35,8,30,2.2,"sea"),
    box(-1,-11,32,32,19,2.8,"gold"),box(31,-5,26,12,14,2,"sea"),
    rod(-25,-24,37,23,-24,37,2,"sea"),rod(-25,3,37,23,3,37,2,"gold"),
    rod(-25,-24,37,-25,3,37,2,"sea"),rod(23,-24,37,35,-18,30,2,"gold"),
    rod(23,3,37,35,8,30,2,"sea"),
    rod(-38,-12,0,-25,-12,31,1.9,"gold"),rod(-34,-12,0,-21,-12,31,1.9,"sea"),
    rod(-38,-12,12,-34,-12,12,1.2,"gold"),rod(-33,-12,23,-29,-12,23,1.2,"sea"),
    rod(-20,7,31,-20,43,2,2.7,"sea"),rod(19,7,31,19,43,2,2.7,"sea")
  ];
  // 複合遊具の幅広い青いすべり面。
  for(let i=0;i<=12;i++){
    const t=i/12,y=7+36*t,z=31-29*t-2.4*Math.sin(Math.PI*t);
    playYard.push(rod(-18,y,z,17,y,z,2.5,i<10?"sea":"deep"));
    if(i%3===0)playYard.push(rod(-21,y,z+2,-18,y,z+2,1.5,"steel"));
  }
  playYard.push(rod(-20,43,2,19,43,2,3,"deep"));
  const bankBench=[box(0,0,8,18,4,2,"wood"),box(0,-4,13,18,1,5,"tea"),
    rod(-13,0,0,-13,0,8,1.7,"wood"),rod(13,0,0,13,0,8,1.7,"wood")];
  const birdSign=[rod(-11,0,0,-11,0,27,1.6,"wood"),rod(10,0,0,10,0,27,1.6,"wood"),
    box(0,1,21,16,2,11,"tan"),box(0,1,29,19,3,2,"tea"),
    oval(-5,4,21,3,3,2,"sea"),rod(1,4,21,7,4,21,1,"deep")];
  const pondRail=[rod(-34,0,12,34,0,12,1.4,"wood"),
    rod(-31,0,0,-31,0,12,1.3,"wood"),rod(0,0,0,0,0,12,1.3,"wood"),
    rod(32,0,0,32,0,12,1.3,"wood")];
  const seaPixels=new WeakMap();
  registerRegionalField(withJapanFortEntrance({country:"chiba",id:35,key:"oamishirasato",place:"大網白里市",
    name:"小中池公園の水辺と長いすべり台",site:"大網白里市小中・小中池公園",
    landmark:"丘から下るローラーすべり台、弧を描く池の堤と桜の木立",
    description:"小中池の堤を歩くと、水面と周囲の樹林が広がります。園路は桜の木立と遊具広場を巡り、長いローラーすべり台の丘へ続きます。",
    sources:[["大網白里市｜小中池公園、すべり台、桜並木と堤の園路","https://www.city.oamishirasato.lg.jp/0000011840.html"],
      ["大網白里市｜公園の地形と池・遊具配置図","https://www.city.oamishirasato.lg.jp/cmsfiles/contents/0000009/9080/201807_saiseibikousou.pdf#page=9"],
      ["大網白里市｜池を囲む樹林と園路","https://www.city.oamishirasato.lg.jp/cmsfiles/contents/0000014/14522/kihonkeikaku.pdf#page=1"],
      ["大網白里市｜関東ふれあいの道と桜のトンネル","https://www.city.oamishirasato.lg.jp/0000007771.html"]],
    terrain,fort:roller,fortScale,
    build(art,{renderer,model,sceneryFrame}){
      const ground=terrain.build(renderer,art.camera),scene=createFieldScenery(ground,sceneryFrame,colors.lawn,art.camera.pitch);
      const volume=renderer.sculpt(roller.join(";"),1,1,{radius:292,height:78}),sprite=document.createElement("canvas");
      renderer.drawStack(sprite,volume,heading);
      model("大型複合遊具",playYard);model("池畔の腰掛け",bankBench);
      model("野鳥の案内",birdSign);model("堤の手すり",pondRail);
      model("桜・広枝",[rod(0,0,0,0,0,42,3.2,"wood"),rod(0,0,27,-27,3,43,1.8,"wood"),
        rod(0,0,29,24,-4,47,1.7,"wood"),oval(-29,3,45,25,16,11,"pink"),
        oval(24,-4,49,22,14,10,"apr"),oval(1,0,58,25,16,9,"iv")]);
      model("桜・双冠",[rod(-5,0,0,-3,0,38,3,"wood"),rod(-3,0,21,19,3,42,1.6,"wood"),
        oval(-15,-4,46,23,17,11,"iv"),oval(24,3,47,21,15,10,"pink"),oval(4,1,57,21,14,8,"apr")]);
      model("桜・片枝",[rod(0,0,0,2,0,45,3,"wood"),rod(0,0,27,-32,2,44,2,"wood"),
        oval(-32,2,48,27,16,10,"pink"),oval(3,-4,58,22,15,9,"iv"),oval(16,6,42,12,10,8,"apr")]);
      model("桜・低枝",[rod(0,0,0,-2,0,34,3.6,"wood"),rod(-2,0,21,30,-2,35,2,"wood"),
        oval(-16,1,41,22,15,11,"apr"),oval(25,-2,39,25,15,10,"pink"),oval(2,2,52,22,13,9,"iv")]);
      model("山桜・高木",[rod(0,0,0,0,0,53,3.1,"wood"),rod(0,0,35,-21,3,54,1.7,"wood"),
        oval(-20,3,59,20,15,9,"pink"),oval(20,-3,60,20,14,10,"iv"),oval(1,0,70,24,15,8,"apr")]);
      model("コナラ・三股",[rod(0,0,0,0,0,42,3.7,"wood"),rod(0,0,23,-24,1,43,1.9,"wood"),
        rod(0,0,26,25,3,47,1.6,"wood"),oval(-23,1,47,24,17,11,"moss"),
        oval(25,3,51,23,15,10,"lime"),oval(0,-2,61,22,15,10,"moss")]);
      model("コナラ・深冠",[rod(0,0,0,0,0,35,4.1,"wood"),oval(-17,2,41,25,20,14,"moss"),
        oval(20,-2,47,22,17,11,"lime"),oval(0,1,55,24,18,11,"moss")]);
      model("ケヤキ・伸枝",[rod(0,0,0,0,0,51,3.8,"wood"),rod(0,0,31,-27,3,56,1.8,"wood"),
        rod(0,0,35,22,-4,59,1.7,"wood"),oval(-25,3,59,22,15,10,"moss"),
        oval(24,-4,62,21,14,10,"lime"),oval(0,0,71,20,13,8,"moss")]);
      model("モミジ・斜幹",[rod(0,0,0,7,0,39,3,"wood"),rod(5,0,22,-17,4,42,1.5,"wood"),
        oval(-17,4,45,20,15,10,"apr"),oval(17,-1,48,18,14,10,"gold"),oval(3,0,56,19,13,8,"tea")]);
      model("水辺の葦",[rod(-9,0,0,-11,-2,22,1.2,"moss"),rod(2,1,0,5,2,27,1,"moss"),
        rod(13,-2,0,11,-1,19,1.2,"moss"),oval(-11,-2,25,3,3,4,"tea"),oval(5,2,29,3,3,4,"tan")]);
      const put=(name,u,v,s=1,a=heading)=>scene.place(name,u,v,s,a);
      put("大型複合遊具",610,385,1.24,heading+90);
      put("池畔の腰掛け",395,-301,1.1,heading+14);
      put("野鳥の案内",548,-257,1.14,heading-12);
      put("堤の手すり",225,-330,1.13,heading);
      put("桜・広枝",135,372,1.22,heading+8);
      put("桜・双冠",260,474,1.14,heading-12);
      put("桜・片枝",445,423,1.24,heading+18);
      put("桜・低枝",790,483,1.18,heading-5);
      put("山桜・高木",1050,425,1.16,heading+13);
      put("コナラ・三股",168,460,1.18,heading-4);
      put("コナラ・深冠",375,495,1.2,heading+11);
      put("ケヤキ・伸枝",926,421,1.12,heading-9);
      put("モミジ・斜幹",1100,489,1.12,heading+16);
      put("水辺の葦",495,-310,1.05,heading);
      return {...scene,terrain:ground,name:this.name,description:this.description,hasMotion:true,
        drawEnemyFort(ctx,x,y,scale){
          const size=scale*fortScale,frame=ctx.fortCut?document.createElement("canvas"):sprite;
          if(ctx.fortCut){renderer.drawStack(frame,volume,heading,{removeBottom:Math.floor(volume.count*ctx.fortCut.progress)});ctx.fortCut.stamped=true;}
          ctx.drawImage(frame,Math.round(x-volume.frameHalf*size),Math.round(y-volume.floor*size),
            Math.round(frame.width*size),Math.round(frame.height*size));
        },
        paintMotion(ctx,view,t){
          if(t==null)return;
          const mask=ground.waterMask(ctx,view),dot=fieldSeaPixel(view,mask);
          if(!seaPixels.has(view)){
            const cells=[],step=3.5*view.scale;
            for(let row=0;row*step<view.height;row++)for(let col=0;col*step<view.width;col++){
              const x=(Math.round(col*step)+Math.round((col+1)*step))>>1;
              const y=(Math.round(row*step)+Math.round((row+1)*step))>>1;
              if(mask[y*view.width+x])cells.push([x,y]);
            }
            seaPixels.set(view,cells);
          }
          ctx.save();ctx.fillStyle="rgba(199,236,239,.16)";
          for(const [x,y] of seaPixels.get(view))dot(ctx,x,y);
          ctx.fillStyle="rgba(231,250,247,.35)";
          for(const [x,y] of seaPixels.get(view))
            if(Math.sin(x*.092+y*.13-t*4.4+Math.cos(y*.041))>.64)dot(ctx,x,y);
          ctx.restore();
        }};
    }},45*fortScale));
})();
