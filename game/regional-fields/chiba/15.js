"use strict";

(() => {
  const {box,oval,rod}=fieldShapes,heading=battleArt.camera.heading,fortScale=1.43;
  const {noise}=createFieldTerrainGrid(),ripples=new WeakMap();
  const colors={lawn:"#95b577",grove:"#63865f",leaf:"#7fa46a",path:"#cbbda3",edge:"#a99d86",
    plaza:"#d8c8ad",flower:"#d8849a",cosmos:"#e8a4a7",buckwheat:"#ae657d",hedge:"#63834f",
    loam:"#a38e71",shore:"#b6a78a",reed:"#819e77",water:"#638f99",glint:"#8bb9b8",deepWater:"#4c798b"};
  const wet=new Set(["water","glint","deepWater"]);
  function pond(u,v){
    const n=noise(u/115,v/87);
    const du=(u-696)/456,dv=(v-485-26*Math.sin((u+91)/163))/(170+25*(n-.5));
    return (du*du+dv*dv-1)*140;
  }
  function sample(u,v){
    const n=noise(u/103,v/83),f=noise(u/18,v/20),d=pond(u,v);
    let z=0,material=n>.54?"lawn":"leaf";
    if(v< -290){z=3.5*Math.min(7,Math.floor((-v-290)/54));material=n>.51?"grove":"leaf";}
    if(v>297){z=-3.5*Math.min(5,Math.floor((v-297)/42));material=f>.57?"lawn":"loam";}
    if(d<25){
      if(d<0){z=-21;material=d< -26?"deepWater":f>.53?"glint":"water";}
      else if(d<12){z=-14;material="reed";}
      else {z=-7;material="shore";}
    }
    // 広い園路から水際の散策路と花壇の小径に抜ける。
    if(Math.abs(v)<92){z=0;material=Math.abs(v)<66?"path":"edge";}
    if(Math.abs(v+157)<17){z=0;material="path";}
    if(Math.abs(v-222)<17&&d>29){z=0;material="path";}
    const flowerBand=v+247+15*Math.sin(u/145);
    if(u>43&&u<1220&&flowerBand> -41&&flowerBand<27){
      material=flowerBand< -13?f>.45?"cosmos":"flower":f>.41?"buckwheat":"loam";
    }
    if(u>54&&u<184&&v>122&&v<315)material=f>.53?"flower":"loam";
    if(u>205&&u<321&&v> -363&&v< -291)material=f>.49?"flower":"loam";
    if(u>1189&&u<1345&&v< -330&&v> -605)material=f>.52?"cosmos":"loam";
    if(Math.abs(u-418)<15&&v> -402&&v<235){z=0;material="path";}
    if(Math.abs(u-782)<15&&v> -353&&v<244){z=0;material="path";}
    if(Math.abs(u-1110)<15&&v> -418&&v<235){z=0;material="path";}
    return {z,material};
  }
  const terrain={base:"land",color:colors.lawn,floorColor:colors.path,colors,sample,features:[],
    walkableMaterials:new Set(["lawn","grove","leaf","path","edge","plaza","flower","cosmos","buckwheat","hedge","loam","shore","reed"]),
    isWater:(u,v)=>wet.has(sample(u,v).material),
    build(renderer,camera){return bakeRegionalSurface(renderer,camera,this,403,20,[.7,.82,.93,1,1.09,1.18,1.26],wet,"water");}};

  // 総ガラス張りの文化館。長い棟の斜面と白い骨組みを正面・側面に見せる。
  function glassHall(){
    const p=[box(0,-7,2,46,31,2,"ink"),box(0,-7,21,42,27,19,"sky"),
      box(-37,-11,14,12,21,12,"ice"),box(38,-16,13,11,15,11,"iv"),
      box(0,20,11,9,3,10,"deep"),box(0,24,24,14,3,3,"iv"),
      box(0,28,2,17,6,1,"ash"),box(0,29,30,18,7,2,"steel")];
    for(let k=0;k<9;k++)p.push(box(0,-7,42+k*3,46-k*5,31,1.5,k%3===0?"steel":k%2?"ice":"sky"));
    for(const y of [-31,-16,0,16,23]){
      p.push(rod(-46,y,42,0,y,69,1.5,"steel"));
      p.push(rod(0,y,69,46,y,42,1.5,"steel"));
    }
    for(const x of [-36,-24,-12,12,24,36]){
      p.push(box(x,21,23,5,1,15,"ice"));
      p.push(box(x+5,22,23,1,1.5,18,"steel"));
      p.push(box(x,-35,24,4,1,13,"ice"));
    }
    for(const y of [-26,-14,-2,10,19])for(const side of [-1,1]){
      p.push(box(side*43,y,23,1,5,13,"ice"));
      p.push(box(side*44,y+5,23,1.5,1,18,"steel"));
    }
    for(const x of [-34,-20,-6,8,22,36])p.push(box(x,-38,23,5,1,13,"sea"));
    for(const x of [-41,-27,-13,1,15,29,43])p.push(box(x,-39,23,1,1,18,"steel"));
    for(const y of [-27,-13,1,15])for(const side of [-1,1])p.push(box(side*46,y,23,1,5,13,"sea"));
    for(const z of [10,25,40]){
      p.push(box(0,22,z,43,1.5,1,"steel"));
      p.push(box(0,-39,z,42,1,1,"iv"));
      p.push(box(-47,-7,z,1,28,1,"iv"));
      p.push(box(47,-7,z,1,28,1,"iv"));
    }
    p.push(box(0,22,37,44,4,2,"steel"),box(0,26,34,15,5,2,"iv"));
    return p;
  }
  const lecture=[box(0,-2,2,38,22,2,"ash"),box(0,-2,17,36,20,15,"iv"),
    box(0,-2,33,40,24,2,"steel"),box(0,18,9,9,2,8,"deep"),box(0,21,27,39,3,2,"wood")];
  for(const x of [-26,-13,13,26])lecture.push(box(x,19,19,5,1,7,"sky"));
  for(const y of [-14,0,13])lecture.push(box(-39,y,19,1,4,7,"sky"));
  const conservatory=[box(0,0,2,29,19,2,"ash"),box(0,0,14,26,17,12,"iv"),
    box(0,17,8,7,1,7,"deep"),box(0,0,28,31,20,2,"steel"),box(0,0,32,25,15,2,"sky"),
    box(0,0,36,18,9,2,"steel"),box(0,0,39,9,4,2,"sky")];
  for(const x of [-18,-8,8,18])conservatory.push(box(x,18,18,4,1,6,"sky"));
  const roseArch=[rod(-19,0,0,-19,0,35,2,"wood"),rod(19,0,0,19,0,35,2,"wood"),
    rod(-19,0,35,0,0,43,2,"wood"),rod(0,0,43,19,0,35,2,"wood"),
    oval(-18,2,30,9,8,8,"red"),oval(12,1,39,9,8,6,"pink"),
    oval(2,-1,44,12,7,5,"moss")];
  const cosmosPatch=[oval(-21,2,5,25,14,5,"moss"),oval(16,-4,5,22,16,5,"lime"),
    rod(-34,-6,0,-38,-6,22,1,"moss"),oval(-38,-6,23,6,5,3,"pink"),
    rod(-22,7,0,-17,7,27,1,"lime"),oval(-17,7,28,5,5,3,"iv"),
    rod(-8,-9,0,-5,-9,20,1,"moss"),oval(-5,-9,21,6,5,3,"apr"),
    rod(5,4,0,9,4,26,1,"moss"),oval(9,4,27,6,5,3,"pink"),
    rod(23,-7,0,25,-7,19,1,"lime"),oval(25,-7,20,6,5,3,"iv"),
    rod(37,7,0,36,7,23,1,"moss"),oval(36,7,24,5,5,3,"pink"),
    oval(-26,-3,15,5,5,3,"gold"),oval(18,10,16,5,5,3,"apr")];
  const roseBed=[oval(-20,0,6,24,14,6,"moss"),oval(18,4,6,24,15,6,"lime"),
    rod(-38,1,0,-39,1,21,1,"moss"),oval(-39,1,22,7,6,4,"red"),
    rod(-23,-8,0,-19,-8,25,1,"moss"),oval(-19,-8,26,6,6,4,"pink"),
    rod(-7,9,0,-8,9,17,1,"lime"),oval(-8,9,18,7,6,4,"apr"),
    rod(9,-9,0,11,-9,24,1,"moss"),oval(11,-9,25,7,6,4,"red"),
    rod(24,8,0,27,8,21,1,"moss"),oval(27,8,22,6,6,4,"pink"),
    rod(40,-2,0,43,-2,19,1,"lime"),oval(43,-2,20,6,5,4,"red")];
  const yellowBorder=[oval(-25,-4,4,22,12,4,"lime"),oval(14,4,5,27,16,5,"moss"),
    rod(-40,2,0,-42,2,16,1,"moss"),oval(-42,2,17,6,5,3,"sun"),
    rod(-26,-8,0,-23,-8,22,1,"lime"),oval(-23,-8,23,5,5,3,"gold"),
    rod(-9,7,0,-7,7,19,1,"moss"),oval(-7,7,20,6,5,3,"sun"),
    rod(8,-11,0,10,-11,26,1,"lime"),oval(10,-11,27,5,5,3,"gold"),
    rod(29,4,0,31,4,18,1,"moss"),oval(31,4,19,7,5,3,"sun"),
    rod(43,-7,0,44,-7,21,1,"lime"),oval(44,-7,22,5,5,3,"gold")];
  const buckwheatBed=[oval(-22,3,5,27,16,5,"moss"),oval(23,-5,4,22,14,4,"lime"),
    rod(-39,-7,0,-37,-7,17,1,"moss"),oval(-37,-7,18,6,5,3,"pink"),
    rod(-25,9,0,-29,9,23,1,"moss"),oval(-29,9,24,6,5,3,"red"),
    rod(-10,-4,0,-7,-4,20,1,"lime"),oval(-7,-4,21,7,6,3,"apr"),
    rod(7,10,0,9,10,25,1,"moss"),oval(9,10,26,6,5,3,"pink"),
    rod(24,0,0,28,0,21,1,"lime"),oval(28,0,22,7,6,3,"red"),
    oval(42,-11,17,6,5,3,"pink")];
  const whiteBorder=[oval(-29,3,6,22,13,5,"moss"),oval(11,-3,6,31,16,6,"lime"),
    rod(-41,0,0,-43,0,24,1,"lime"),oval(-43,0,25,6,6,3,"iv"),
    rod(-23,-10,0,-21,-10,20,1,"moss"),oval(-21,-10,21,6,5,3,"iv"),
    rod(-9,10,0,-6,10,27,1,"moss"),oval(-6,10,28,7,6,3,"pink"),
    rod(9,-9,0,14,-9,22,1,"lime"),oval(14,-9,23,6,6,3,"iv"),
    rod(28,8,0,32,8,18,1,"moss"),oval(32,8,19,6,5,3,"apr"),
    rod(44,-2,0,44,-2,23,1,"lime"),oval(44,-2,24,5,5,3,"iv")];
  const pondFlowers=[oval(-21,3,5,21,15,5,"moss"),oval(18,-2,5,22,17,5,"lime"),
    rod(-30,-6,0,-32,-6,20,1,"moss"),oval(-32,-6,21,5,6,3,"gold"),
    rod(-18,10,0,-14,10,23,1,"lime"),oval(-14,10,24,6,5,3,"pink"),
    rod(3,-9,0,4,-9,18,1,"moss"),oval(4,-9,19,7,6,3,"iv"),
    rod(19,9,0,23,9,25,1,"moss"),oval(23,9,26,6,5,3,"sun"),
    rod(35,-6,0,37,-6,21,1,"lime"),oval(37,-6,22,6,5,3,"pink")];
  roseBed.push(oval(-33,8,12,6,5,3,"pink"),oval(-29,-4,14,7,5,3,"red"),
    oval(-15,3,14,6,5,3,"apr"),oval(-2,-10,16,6,5,3,"pink"),
    oval(3,9,13,7,6,3,"red"),oval(18,0,15,6,5,3,"pink"),
    oval(31,-7,14,7,5,3,"apr"),oval(39,10,12,6,5,3,"red"));
  yellowBorder.push(oval(-34,-8,12,6,5,3,"gold"),oval(-31,9,13,6,5,3,"sun"),
    oval(-16,1,16,7,5,3,"gold"),oval(-3,-12,13,6,5,3,"sun"),
    oval(3,9,12,6,5,3,"gold"),oval(18,-3,15,6,5,3,"sun"),
    oval(25,11,14,7,5,3,"gold"),oval(38,1,13,6,5,3,"sun"));
  cosmosPatch.push(oval(-31,11,13,5,5,3,"iv"),oval(-22,-3,16,6,5,3,"pink"),
    oval(-14,-10,14,6,5,3,"apr"),oval(0,12,17,5,5,3,"iv"),
    oval(14,-3,13,6,5,3,"pink"),oval(22,8,15,5,5,3,"iv"),
    oval(33,-10,14,6,5,3,"apr"),oval(39,1,17,5,5,3,"pink"));
  buckwheatBed.push(oval(-31,2,12,6,6,3,"red"),oval(-19,-11,16,7,5,3,"pink"),
    oval(-11,11,14,6,5,3,"apr"),oval(2,-4,15,6,5,3,"red"),
    oval(15,12,14,7,6,3,"pink"),oval(19,-10,13,6,5,3,"red"),
    oval(35,1,15,6,5,3,"apr"),oval(41,10,12,5,5,3,"pink"));
  whiteBorder.push(oval(-37,9,13,6,5,3,"iv"),oval(-27,-3,17,7,5,3,"iv"),
    oval(-15,13,13,6,5,3,"pink"),oval(-12,-10,15,6,5,3,"iv"),
    oval(3,2,15,7,6,3,"iv"),oval(18,10,17,6,5,3,"apr"),
    oval(24,-8,14,7,5,3,"iv"),oval(38,5,13,6,5,3,"iv"));
  const reeds=[rod(-13,0,0,-14,0,24,1,"moss"),rod(-5,4,0,-3,4,33,1,"lime"),
    rod(8,-5,0,9,-5,27,1,"moss"),rod(17,3,0,16,3,20,1,"lime"),
    oval(-14,0,25,2,2,6,"tea"),oval(-3,4,34,2,2,6,"tea"),oval(9,-5,28,2,2,6,"tea")];
  const cherry=[rod(0,0,0,-2,0,31,3,"wood"),rod(-2,0,20,-16,3,35,1.5,"wood"),
    oval(-17,3,38,16,13,9,"pink"),oval(11,-4,38,18,15,10,"iv"),oval(0,9,45,13,11,7,"pink")];
  const zelkova=[rod(0,0,0,1,1,38,3.5,"wood"),rod(0,1,23,-20,6,43,2,"wood"),
    oval(-19,6,43,18,16,12,"moss"),oval(16,-8,46,17,15,13,"lime"),oval(1,9,53,15,12,9,"moss")];
  const dogwood=[rod(0,0,0,4,0,25,2.4,"wood"),rod(4,0,19,-12,4,31,1.5,"wood"),
    oval(-13,3,33,13,10,8,"iv"),oval(11,-5,33,14,11,9,"lime"),oval(1,6,40,12,11,8,"iv")];
  const watersideDeck=[box(0,0,2,34,12,2,"wood"),box(0,-12,13,36,2,2,"wood"),
    ...[-31,0,31].flatMap(x=>[box(x,-12,7,2,2,7,"wood"),box(x,12,5,2,2,5,"wood")])];
  const bench=[box(0,0,6,18,5,2,"wood"),box(0,-5,15,18,2,7,"wood"),
    box(-14,0,3,2,5,3,"steel"),box(14,0,3,2,5,3,"steel")];
  const fort=glassHall();
  registerRegionalField(withJapanFortEntrance({country:"chiba",id:15,key:"inzai",place:"印西市",
    name:"北総花の丘公園と花と緑の文化館",site:"印西市原山・北総花の丘公園Bゾーン",
    landmark:"総ガラス張りの花と緑の文化館、花の園路と修景池",
    description:"花と緑の文化館は、壁一面がガラス張り。芝生広場を抜ける園路には色とりどりの花が咲き、修景池には小さな波紋が広がります。",
    sources:[
      ["千葉県｜花と緑の文化館の外観と園内図","https://www.pref.chiba.lg.jp/kouen/toshikouen/guidemap/documents/parkguide.pdf#page=15"],
      ["千葉県｜総ガラス張りの文化館と公園の水辺","https://www.pref.chiba.lg.jp/kouen/toshikouen/guidemap/hokusou/"],
      ["北総花の丘公園｜Bゾーンの施設と修景池の案内図","https://hayashi-lce.jp/hokusou/relays/download/67/440/114/0/?file=%2Ffiles%2Flibs%2F855%2F%2F202403291543303441.pdf#page=2"],
      ["PARKFUL｜修景池、花壇、文化館の現地写真","https://parkful.net/2018/11/hokusou-hananooka-park/"]],
    terrain,fort,fortScale,
    build(art,{renderer,model,sceneryFrame}){
      const ground=terrain.build(renderer,art.camera),scene=createFieldScenery(ground,sceneryFrame,colors.lawn,art.camera.pitch);
      const glasshouse=renderer.sculpt(fort.join(";"),1,1,{radius:70,height:76});
      const glasshouseSprite=document.createElement("canvas");
      renderer.drawStack(glasshouseSprite,glasshouse,heading);
      for(const [n,p] of [["講習棟",lecture],["緑の相談所",conservatory],["バラのアーチ",roseArch],
        ["コスモス",cosmosPatch],["バラ花壇",roseBed],["黄花花壇",yellowBorder],["赤そば花壇",buckwheatBed],
        ["白花花壇",whiteBorder],["池畔の花",pondFlowers],["池畔の葦",reeds],["桜",cherry],["欅",zelkova],["花水木",dogwood],
        ["池畔のデッキ",watersideDeck],["園路ベンチ",bench]])model(n,p);
      const put=(n,u,v,s=1,a=heading)=>scene.place(n,u,v,s,a);
      put("講習棟",418,-451,1.21,heading);
      put("緑の相談所",1082,-466,1.26,heading);
      put("バラのアーチ",185,-307,1.26,heading);
      put("バラ花壇",91,-263,1.13,heading-8);
      put("黄花花壇",263,-330,1.51,heading+3);
      put("コスモス",592,-276,1.65,heading+7);
      put("赤そば花壇",923,-248,1.24,heading-4);
      put("白花花壇",1216,-265,1.49,heading+8);
      put("池畔の花",315,320,1.2,heading+14);
      put("池畔の葦",1220,436,1.21,heading-16);
      put("桜",84,-450,1.3,heading);
      put("欅",1178,-342,1.22,heading);
      put("花水木",246,383,1.18,heading);
      put("池畔のデッキ",1078,316,1.02,heading-10);
      put("園路ベンチ",87,287,1.1,heading+11);
      return {...scene,terrain:ground,name:this.name,description:this.description,hasMotion:true,
        drawEnemyFort(ctx,x,y,scale){
          const size=scale*fortScale,frame=ctx.fortCut?document.createElement("canvas"):glasshouseSprite;
          if(ctx.fortCut){
            renderer.drawStack(frame,glasshouse,heading,{removeBottom:Math.floor(glasshouse.count*ctx.fortCut.progress)});
            ctx.fortCut.stamped=true;
          }
          ctx.drawImage(frame,Math.round(x-glasshouse.frameHalf*size),Math.round(y-glasshouse.floor*size),
            Math.round(frame.width*size),Math.round(frame.height*size));
        },
        paintMotion(ctx,view,time){
          if(time==null)return;
          const mask=ground.waterMask(ctx,view),dot=fieldSeaPixel(view,mask);
          if(!ripples.has(view)){
            const cells=[],step=3.5*view.scale;
            let left=view.width,right=0,top=view.height,bottom=0;
            for(let row=0;row*step<view.height;row++)for(let col=0;col*step<view.width;col++){
              const x=(Math.round(col*step)+Math.round((col+1)*step))>>1;
              const y=(Math.round(row*step)+Math.round((row+1)*step))>>1;
              if(!mask[y*view.width+x])continue;
              cells.push([x,y]);
              left=Math.min(left,x);right=Math.max(right,x);
              top=Math.min(top,y);bottom=Math.max(bottom,y);
            }
            const impacts=[[.23,.43],[.53,.56],[.78,.46]].map(([rx,ry])=>{
              const tx=left+(right-left)*rx,ty=top+(bottom-top)*ry;
              let nearest=cells[0],distance=Infinity;
              for(const cell of cells){
                const d=(cell[0]-tx)**2+(cell[1]-ty)**2;
                if(d<distance){distance=d;nearest=cell;}
              }
              return nearest;
            });
            const rings=cells.map(([x,y])=>[x,y,...impacts.map(([cx,cy])=>Math.hypot(x-cx,(y-cy)*1.55))]);
            ripples.set(view,{rings,step});
          }
          const {rings,step}=ripples.get(view);
          const events=[{speed:21,period:108,phase:4},{speed:17,period:93,phase:38},{speed:24,period:121,phase:67}];
          ctx.save();ctx.fillStyle="#d3f1e5";
          for(let i=0;i<events.length;i++){
            const event=events[i],radius=8+(time*event.speed+event.phase)%event.period;
            ctx.globalAlpha=.68-.28*radius/(event.period+8);
            for(const [x,y,d0,d1,d2] of rings){
              const distance=i===0?d0:i===1?d1:d2;
              if(Math.abs(distance-radius)<step*.78||radius>30&&Math.abs(distance-radius+19)<step*.55)
                dot(ctx,x,y);
            }
          }
          ctx.restore();
        }};
    }},40*fortScale));
})();
