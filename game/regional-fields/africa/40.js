"use strict";

(()=>{
  const {oval,box,rod,taper}=fieldShapes;
  // ルアクは柱の間を開け、入口の両側だけ軒を持ち上げる。
  const luak=[taper(0,0,0,4,34,31,.91,"clay"),oval(0,0,4,29,26,2,"tea"),
    rod(0,0,3,0,0,49,2,"wood"),taper(0,0,22,23,35,4,.91,"tan"),
    taper(0,0,21,3,36,34,.91,"wood"),taper(0,0,31,3,24,21,.91,"tea"),
    taper(0,0,39,6,14,5,.91,"gold"),oval(0,0,45,6,6,4,"tea")];
  for(let j=0;j<16;j++){
    const a=(j+.5)*Math.PI/8,x=Math.sin(a),y=Math.cos(a);
    luak.push(rod(34*x,31*y,24,4*x,4*y,45,1,j%2?"tea":"gold"));
    if(y>.85)continue;
    luak.push(rod(28*x,25*y,2,29*x,26*y,24,1.9,"wood"));
    if(y<.05||x<-.8)luak.push(rod(26*x,23*y,10,26*x,23*y,19,5.3,x<-.7?"sea":"clay"));
  }
  for(const x of [-11,11]){
    luak.push(rod(x,29,1,x,29,26,2,"wood"),rod(x*1.6,29,21,0,32,32,2,"tan"),
      rod(x*1.6,24,22,0,26,33,3,"gold"),rod(x,30,19,0,31,28,1,"iv"));
  }
  luak.push(oval(-16,26,13,4,4,6,"gold"),rod(-16,26,17,-16,26,22,1,"wood"),
    box(0,29,2,10,6,2,"tan"),rod(8,29,21,18,23,19,1,"wood"),oval(16,26,14,4,4,5,"clay"));
  // 牛囲いの杭をつないだ入口に、長角牛を象徴する一対の角を配した創作の門。
  const stockade=[oval(0,0,2,42,29,3,"tea"),oval(0,1,4,38,26,2,"ash"),
    box(0,15,5,13,16,2,"tan"),box(0,6,29,26,4,4,"wood"),
    box(0,7,34,23,5,2,"clay"),oval(0,12,34,10,5,8,"iv"),oval(0,15,29,6,4,5,"tan")];
  for(const s of [-1,1]){
    stockade.push(rod(17*s,6,3,17*s,6,39,4,"wood"),rod(17*s,6,11,17*s,6,15,4.5,"gold"),
      rod(17*s,6,23,17*s,6,25,4.5,"tan"),rod(17*s,6,38,17*s,6,41,4,"red"),
      rod(5*s,10,37,23*s,10+7*s,43,4,"iv"),rod(23*s,10+7*s,43,32*s,10+12*s,52,3,"iv"),
      rod(32*s,10+12*s,52,34*s,9+14*s,57,1.8,"tea"),oval(5*s,16,35,1.5,1,2,"deep"));
    for(let j=0;j<6;j++){
      const x=s*(21+Math.min(j,3)*5),y=5-5*j;
      stockade.push(rod(x,y,2,x,y,17+j%3*2,3.4,j%2?"tan":"tea"));
    }
    stockade.push(rod(19*s,7,14,37*s,-9,14,1.6,"wood"),rod(37*s,-9,14,37*s,-21,14,1.6,"wood"));
  }
  const flank=[oval(0,0,15,15,7,8,"iv"),oval(8,0,19,6,6,7,"iv"),rod(11,0,15,18,0,21,5,"iv"),
    oval(19,0,20,6,5,5,"tan"),oval(22,0,18,4,4,3,"tea"),rod(-14,0,17,-17,1,6,1,"wood")];
  for(const y of [-4,4]){
    flank.push(rod(-10,y,13,-11,y,1,1.8,"ash"),rod(10,y,12,10,y,1,1.6,"iv"),
      rod(18,y,23,15,y*3,26,1.8,"iv"),rod(15,y*3,26,18,y*4,37,1.4,"iv"));
  }
  const grazing=[oval(0,0,14,16,7,8,"clay"),oval(7,1,16,9,7,6,"iv"),rod(11,0,16,20,0,5,5,"tea"),
    oval(22,0,5,7,4,5,"clay"),rod(-15,0,15,-18,3,5,1,"deep"),rod(16,-4,8,22,-13,15,1.6,"tan"),
    rod(16,4,8,22,13,15,1.6,"tan"),rod(-12,4,12,-9,5,1,2,"wood"),rod(-12,-4,13,-14,-4,1,2,"tea"),
    rod(10,-4,12,9,-5,1,2,"tea"),rod(10,4,12,13,4,1,2,"iv")];
  const calf=[oval(-2,0,8,11,6,5,"iv"),oval(-5,3,8,5,4,5,"tea"),oval(7,0,12,5,5,5,"iv"),
    oval(11,0,11,3,4,3,"tea"),box(7,0,15,2,8,1,"tan"),rod(-9,0,5,-15,1,3,2,"tan")];
  const hut=[taper(0,0,0,17,17,16,1,"clay"),box(0,15,6,4,2,7,"deep"),
    taper(0,0,15,3,22,21,1,"wood"),taper(0,0,18,19,21,2,1,"tan"),oval(0,0,37,3,3,4,"wood")];
  const hearth=[oval(0,0,2,19,16,2,"ash"),oval(-2,-1,4,11,8,2,"slate"),
    rod(-15,9,0,-14,8,18,1.6,"wood"),rod(13,-11,0,15,-10,14,2,"tea"),rod(-8,-14,1,-11,-11,12,1.8,"wood")];
  const rack=[rod(-12,0,1,-10,0,23,2,"wood"),rod(12,0,1,11,0,24,2,"wood"),rod(-16,0,20,17,0,20,2,"tea"),
    oval(-5,0,13,5,5,6,"tan"),oval(5,0,10,4,4,6,"gold"),rod(5,0,12,5,0,20,1,"wood")];
  const fig=[taper(0,0,0,35,7,3,1,"tea"),rod(1,0,12,-24,4,32,4,"wood"),rod(2,0,23,19,8,39,4,"wood"),
    oval(-25,2,34,23,20,10,"moss"),oval(20,4,41,26,22,12,"lime"),oval(-9,-15,45,29,23,15,"moss"),
    oval(-14,-12,55,18,17,7,"lime"),oval(0,17,37,21,13,10,"moss")];
  const sedge=[];
  for(const [x,y,z] of [[-16,1,15],[1,-5,22],[10,7,18],[14,-5,12],[-6,7,10]]){
    sedge.push(rod(x*.6,y,0,x,y,z,1.6,"moss"),oval(x,y,z,5,4,3,"lime"));
  }
  const {noise}=createFieldTerrainGrid();
  const colors={clay:"#b78158",hoof:"#ba966d",ash:"#cec0ab",dust:"#d7b384",straw:"#b0a65c",
    meadow:"#88a652",rush:"#53834b",loam:"#816449",mud:"#82764e",oxbow:"#44878a",shallow:"#64a79a",shade:"#446549"};
  const pools=new Set(["oxbow","shallow"]);
  function shore(u){
    return 484-185*Math.exp(-(((u-257)/217)**2))+79*Math.cos(u/129)+22*Math.sin(u/37);
  }
  const fires=[[50,-316],[327,-279],[753,-326],[798,396],[974,403]];
  function sample(u,v){
    const fleck=noise(u/15,v/12),broad=noise(u/78,v/66),s=shore(u)-v+22*(fleck-.5)+42*(broad-.5);
    if(v>229&&s<58){
      if(s<0)return {material:s< -35-50*noise(u/80,v/63)||noise(u/54,v/80)<.26?"oxbow":"shallow",z:-17.5};
      return {material:s<14?"mud":"rush",z:Math.min(0,-14+3.5*Math.floor(s/10))};
    }
    const hollow=-v-463+58*Math.cos(u/84)+40*broad;
    if(hollow>0)return {material:hollow>68&&broad>.38?"shade":fleck>.6?"meadow":"rush",z:-Math.min(5,Math.floor(hollow/21))*3.5};
    const yard=Math.min(Math.hypot((u-234)*.76,v+282)-204,Math.hypot(u-786,(v+315)*1.4)-171,
      Math.hypot((u-927)*.85,v-420)-169,Math.hypot(u,v)-109)+20*broad;
    let m=yard<0?"hoof":yard<18?"clay":broad+fleck*.23>.62?"meadow":"straw";
    const drive=v-54*Math.sin(u/142)+21*Math.sin(u/62);
    const fork=(v+300)*.72;
    if(Math.abs(drive)<40+fleck*19||v<40&&Math.abs(u-339-fork)<24||v>0&&Math.abs(u-549-v*.68)<30){
      const line=Math.abs(drive+7*Math.cos(u/42));
      m=line>13&&line<21&&broad>.42?"hoof":fleck>.72?"hoof":"dust";
    }
    if(yard>32&&m==="straw"&&fleck>.58)m="meadow";
    if(yard<0)for(const [x,y] of fires)if(Math.hypot(u-x,v-y)<39+11*fleck)m="ash";
    return {z:0,material:m};
  }
  const terrain={base:"land",color:colors.meadow,floorColor:colors.meadow,features:[],colors,sample,
    walkableMaterials:new Set(["meadow","straw","clay","hoof","dust","ash","rush"]),
    build(renderer,camera){return bakeRegionalSurface(renderer,camera,this,396,18,[.76,.87,.95,1,1.06,1.15,1.24],pools,"mud");}};
  registerRegionalField(withJapanFortEntrance({
    country:"africa",id:40,key:"south-sudan",place:"南スーダン",name:"ボルの草屋根の牛舎と水辺の牛群",
    site:"ジョングレイ州ボル郡コルニャンの集落と氾濫原",
    landmark:"長角牛をモチーフにした牛囲いの門、ディンカの草屋根の牛舎ルアクとひょうたん掛け",
    description:"長い角を持つ牛のそばに、脚を折って休む子牛がいる。家族が一緒に柱を立てて草でふく牛舎はルアクと呼ばれ、飼う牛の数に合わせて大きさが変わる。",
    sources:[
      ["SPARC｜ジョングレイ州コルニャンの牛舎の構造と利用","https://www.sparc-knowledge.org/node/272/printable/print"],
      ["ピットリバーズ博物館｜ルアクの開いた側面と入口、軒先のひょうたん","https://southernsudan.prm.ox.ac.uk/details/2005.51.320/index.html"],
      ["ピットリバーズ博物館｜ボルの牛囲いの杭と灰の跡","https://southernsudan.prm.ox.ac.uk/details/1967.26.215/"],
      ["FES｜ボルの牧畜と洪水","https://library.fes.de/pdf-files/bueros/suedsudan/20819.pdf"]
    ],
    terrain,fort:stockade,fortScale:1.43,
    build(art,{renderer,model,stamp,sceneryFrame}){
      const land=terrain.build(renderer,art.camera),scene=createFieldScenery(land,sceneryFrame,colors.meadow,art.camera.pitch);
      model("cattle-gate",stockade);
      graze("草屋根の牛舎",luak,[[468,-416,1.4,95]]);
      function graze(label,parts,places){
        model(label,parts);
        for(const [u,v,k,a] of places)scene.place(label,u,v,k,art.camera.heading+a);
      }
      graze("長角牛",flank,[[112,-270,1.64,67],[250,-321,1.57,114],[414,-287,1.43,-64],[686,-267,1.61,66],[849,-313,1.74,114],[688,368,1.64,50],[867,357,1.53,-68],[1041,395,1.44,109]]);
      graze("草を食む牛",grazing,[[-23,-274,1.37,30],[191,-330,1.46,15],[306,-375,1.5,102],[595,-347,1.51,69],[792,-246,1.44,-17],[550,328,1.42,95],[731,432,1.51,-87],[951,321,1.47,37],[1121,271,1.48,147]]);
      graze("子牛",calf,[[146,-228,1.48,46],[207,-250,1.4,12],[386,-231,1.42,62],[723,-244,1.51,52],[879,401,1.4,-63],[612,376,1.56,70]]);
      graze("灰の炉跡",hearth,fires.map(([x,y])=>[x,y,1.36,x%140]));
      graze("家族の住まい",hut,[[92,-423,1.53,45],[187,-472,1.42,55],[954,-338,1.55,75],[1168,-157,1.62,188],[1189,-62,1.38,169]]);
      graze("ひょうたん掛け",rack,[[127,-367,1.27,24],[509,-334,1.4,107],[948,-248,1.41,73],[1101,-95,1.39,156]]);
      graze("木陰",fig,[[4,-395,1.35,15],[373,-451,1.48,63],[639,-477,1.26,33],[812,-428,1.52,120],[1108,-310,1.42,45],[1205,111,1.51,37],[1102,416,1.44,87],[857,490,1.16,35],[-27,404,1.45,69],[49,338,1.33,172],[-178,260,1.5,31],[-124,323,1.44,59],[121,-544,1.55,75],[294,-568,1.56,14],[544,-547,1.32,43],[728,-539,1.54,130],[1020,-487,1.32,44],[1194,-405,1.46,29]]);
      const reeds=[];
      for(let x=-170;x<=1300;x+=37+Math.round(23*noise(x/23,5))){
        const y=Math.floor(shore(x)-35);
        if(y>257&&sample(x,y).material==="rush")reeds.push([x,y,1.12+.4*noise(x/15,6),x%181]);
      }
      graze("水際の草",sedge,reeds);
      return {...scene,name:this.name,description:this.description,terrain:land,hasMotion:true,
        drawEnemyFort(ctx,x,y,k){stamp(ctx,"cattle-gate",x,y,k*1.43);},
        paintMotion(ctx,view,time){
          if(time===null)return;
          const wet=land.waterMask(ctx,view),w=view.width,h=view.height;
          ctx.save();
          // 氾濫原の緩い流れに乗り、小さな浮き草の群れが水辺を横切る。
          const unit=w/880;
          for(let j=0;j<21;j++){
            const u=((j*137+time*(11+j%5))%520)-75;
            const v=h/unit-16-((j*43)%144)+11*Math.sin(time*.57+j)+u*.09;
            for(let leaf=0;leaf<6+j%6;leaf++){
              const phase=j*7+leaf*2.4;
              const dx=leaf*2.8+3*Math.sin(phase+time*.54),dy=Math.cos(phase)*(4+leaf*.41);
              const x0=Math.round((u+dx)*unit),y0=Math.round((v+dy)*unit);
              for(let b=-3;b<=4;b++)for(let a=-6;a<=6;a++){
                if(a*a+4*b*b>34)continue;
                const x=x0+a,y=y0+b;
                if(x<0||x>=w||y<0||y>=h||!wet[y*w+x])continue;
                ctx.fillStyle=b>1?"#315e50":b<0&&a<2?"#bfc878":leaf%3?"#88a355":"#66834b";
                ctx.fillRect(x,y,1,1);
              }
            }
            ctx.fillStyle="#b6d8bf";
            for(let k=0;k<2;k++)for(let a=0;a<20;a++){
              const x=Math.floor((u-a)*unit),y=Math.floor((v+6-k*11+Math.sin(time*1.9+a*.15+j)*1.5)*unit);
              if(x>=0&&x<w&&y>=0&&y<h&&wet[y*w+x]&&a<13+4*Math.sin(time+j+k))ctx.fillRect(x,y,1,1);
            }
          }
          ctx.restore();
        }};
    }
  },68));
})();
