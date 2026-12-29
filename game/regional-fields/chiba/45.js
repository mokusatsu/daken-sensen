"use strict";
(() => {
  const {box,oval,rod}=fieldShapes;
  const heading=battleArt.camera.heading;
  const {noise}=createFieldTerrainGrid();
  const colors={meadow:"#94a36e",grass:"#82985e",fern:"#6f8753",canopy:"#4b704c",thicket:"#597b50",
    shale:"#a08d73",lamina:"#b3a187",ledge:"#887968",wetStone:"#6a7471",grain:"#baae93",
    court:"#d1c3a3",path:"#b7a98e",curb:"#d1cdb6",deck:"#b2b7ac",joint:"#9c9e96",
    rockPool:"#579c9f",tidalWater:"#5caaa8",shelfWater:"#47878f",sea:"#346e88",deepSea:"#2e5e7b",swellWater:"#3c7892"};
  const wet=new Set(["rockPool","tidalWater","shelfWater","sea","deepSea","swellWater"]);
  const walks=new Set(["meadow","grass","fern","court","path","curb","deck","joint"]);
  const inlet=(u)=>278+103*Math.exp(-(((u-275)/166)**2))-67*Math.exp(-(((u-713)/169)**2))
    +37*Math.exp(-(((u-1060)/205)**2))+13*Math.sin(u/67)+8*Math.sin(u/34);
  const westInlet=(u,v)=>Math.min(52-u-((v-8)/23)**2+3*Math.sin(v/27),192-Math.abs(v-8));
  const hillside=(u)=>-249-75*Math.exp(-(((u-602)/175)**2))+27*Math.sin((u+60)/94);
  const route=[[67,-56],[136,-151],[265,-213],[399,-238],[544,-248],[695,-262],[866,-268],[976,-286],[1280,-369]];
  const promontory=[[265,-213],[223,-106],[190,10],[213,123],[266,219],[314,291],[336,348]];
  const museumWalk=[[518,-246],[518,-310]];
  const lookoutWalk=[[314,291],[386,305],[451,266]];
  const gateWalk=[[691,-262],[713,-317]];

  function distanceTo(u,v,points) {
    let nearest=Infinity;
    for(let index=1;index<points.length;index++){
      const [x,y]=points[index-1], [endX,endY]=points[index];
      const du=endX-x, dv=endY-y;
      const t=Math.max(0,Math.min(1,((u-x)*du+(v-y)*dv)/(du*du+dv*dv)));
      nearest=Math.min(nearest,(u-x-t*du)**2+(v-y-t*dv)**2);
    }
    return Math.sqrt(nearest);
  }

  function sample(u,v) {
    const tuft=noise(u/31,v/27), body=noise((u+181)/73,v/55);
    const shore=inlet(u)+9*(tuft-.5);
    const offshore=Math.max(v-shore,westInlet(u,v));
    const pier=Math.abs(v)<13&&u>45&&u<148;
    if(offshore>0&&!pier){
      const ribs=Math.cos((v-2*u*.32)/11+.8*Math.sin(u/73))+Math.sin(u/31)*.36;
      if(v>shore&&offshore<73+22*Math.cos(u/54)&&ribs>.34+offshore*.007){
        const exposed=offshore<38&&ribs>.75;
        return {z:exposed?-3.5:-7,material:exposed?(tuft>.48?"lamina":"shale"):"wetStone"};
      }
      const reef=(u-398)**2/7900+(v-432)**2/1010;
      const point=(u-154)**2/2030+(v-433)**2/2900;
      if((reef<1||point<1)&&ribs>-.34)return {z:-3.5,material:tuft>.55?"ledge":"wetStone"};
      const material=offshore<34?(ribs>0?"rockPool":"tidalWater"):
        offshore<105?(body>.55?"tidalWater":"shelfWater"):
        offshore<225?(body>.59?"swellWater":"sea"):(body>.62?"sea":"deepSea");
      return {z:-10.5,material};
    }
    if(pier)return {z:0,material:Math.abs(v)>10?"curb":Math.floor(u/14)%5?"deck":"joint"};
    if(u>=57&&u<=946&&Math.abs(v)<=190){
      const turnout=24+13*Math.exp(-(((u-235)/116)**2))+6*Math.sin(u/95);
      if(u<190&&Math.abs(v)<turnout)return {z:0,material:"deck"};
      if(Math.abs(v)<turnout||distanceTo(u,v,promontory)<10)return {z:0,material:"path"};
      return {z:0,material:body>.6?"fern":tuft>.46?"grass":"meadow"};
    }
    if(shore-v<28){
      if(v>inlet(u)-12-5*Math.sin(u/13)&&u>360&&u<560)return {z:-10.5,material:"rockPool"};
      const band=Math.floor((u*.18+v*.67)/5);
      return {z:shore-v<8?-7:-3.5,material:band%4===0?"lamina":tuft>.47?"shale":"ledge"};
    }
    const museumPad=u>459&&u<577&&v>-368&&v<-301;
    const gatePad=u>685&&u<748&&v>-344&&v<-306;
    if(museumPad||gatePad)return {z:0,material:tuft>.66?"grain":"court"};
    const path=distanceTo(u,v,route);
    const spur=Math.min(distanceTo(u,v,promontory),distanceTo(u,v,museumWalk),
      distanceTo(u,v,lookoutWalk),distanceTo(u,v,gateWalk));
    if(path<15||spur<9)return {z:0,material:path>12&&spur>=9?"curb":"path"};
    const behind=hillside(u)-v;
    const rise=Math.max(0,Math.min(13,Math.floor((behind+12*(body-.45))/11)));
    const cliff=Math.max(0,Math.min(6,Math.floor((v-187)/13),Math.floor((shore-28-v)/8)));
    if(behind>11){
      const rock=behind<51&&tuft<.47;
      return {z:rise*3.5,material:rock?(rise%3===1?"lamina":"shale"):body>.48?"canopy":"thicket"};
    }
    const turf=cliff>2&&tuft<.46?"shale":body>.56?"fern":tuft>.48?"grass":"meadow";
    return {z:cliff*3.5,material:turf};
  }

  const terrain={base:"land",color:colors.deepSea,floorColor:colors.meadow,colors,features:[],sample,
    walkableMaterials:walks,isWater:(u,v)=>wet.has(sample(u,v).material),
    build(renderer,camera){return bakeRegionalSurface(renderer,camera,this,407,20,[.66,.77,.89,1,1.09,1.18,1.27],wet,"wetStone");}};

  // 沖の観察室から、鋼製橋脚で支えた細い連絡橋が岸へ伸びる。
  const fortScale=1.03;
  const towerY=-72;
  const fort=[oval(0,towerY,1,21,20,2.1,"sea"),oval(0,towerY,4,19,18,3.4,"steel"),
    oval(0,towerY,8,18,17,2.5,"ash"),oval(0,towerY,33,16,15.4,2.2,"ash"),
    box(0,-55,24,6.4,6,2.8,"ash"),box(0,-56,30,5.6,2.4,6,"deep"),
    box(0,-53.5,34,5.7,3.1,1,"iv"),rod(-8,-73,15,-8,-74,31,1.05,"steel")];
  for(let z=9;z<=34;z++){
    const radius=z<14?14.6-(z-9)*.52:z<30?11.9:12+(z-30)*1.32;
    fort.push(oval(0,towerY,z,radius,radius,.68,z===14?"steel":z<13?"ash":"iv"));
  }
  for(const a of [-.32,.02,.38,.72,1.02,1.39,1.73,2.10,2.43,2.78,3.12,3.47]){
    const x=Math.cos(a)*18.8, y=towerY+Math.sin(a)*17.9;
    fort.push(oval(x,y,5.3,1.8,1.65,1.42,"deep"),oval(x*.984,towerY+(y-towerY)*.992,6.1,1.58,1.32,.62,"sea"));
  }

  fort.push(oval(0,towerY,37,22.4,20.8,2.4,"iv"),oval(0,towerY,41,22.6,20.7,4.4,"deep"));
  for(let index=0;index<16;index++){
    const a=(index+.1)*Math.PI/8, b=a+.22;
    const x=Math.cos(a)*22.3, y=towerY+Math.sin(a)*20.7;
    fort.push(rod(x,y,38.5,x*.97,towerY+(y-towerY)*.97,46,1.05,"iv"),
      rod(Math.cos(b)*22.3,towerY+Math.sin(b)*20.6,42,Math.cos(b+.07)*22.3,towerY+Math.sin(b+.07)*20.6,43,.95,index%3===1?"steel":"sky"));
  }
  const roof=[[46,25,23.5,"ash"],[48,25,23.4,"iv"],[50,23.3,21.8,"iv"],[52,19.2,18.1,"iv"],
    [53.5,14,13.2,"iv"],[54.3,7.7,7.5,"ash"]];
  for(const [z,xRadius,yRadius,color] of roof)fort.push(oval(0,towerY,z,xRadius,yRadius,1.25,color));
  fort.push(oval(0,towerY,55.7,3.2,3.2,.9,"steel"));

  const spans=[[-59,0,24],[-34,0,24],[-10,0,22],[13,0,19],[31,1.5,12],[40,1.5,8]];
  for(let index=1;index<spans.length;index++){
    const [y0,x0,z0]=spans[index-1], [y1,x1,z1]=spans[index];
    for(let y=y0;y<=y1;y++){
      const rate=(y-y0)/(y1-y0), x=x0+(x1-x0)*rate, z=z0+(z1-z0)*rate;
      fort.push(box(x,y,z,6,.6,.93,"ash"));
    }
    for(const side of [-1,1]){
      const a=x0+side*5.7,b=x1+side*5.7;
      const railEnd=y1===40?3.5:7;
      fort.push(rod(a,y0,z0+7,b,y1,z1+railEnd,.94,"clay"),
        rod(a,y0,z0+3.4,b,y1,z1+Math.min(railEnd,3.4),.65,"tea"),
        rod(a,y0,z0-1.4,b,y1,z1-1.4,1.25,"slate"));
      for(let y=y0+4;y<y1;y+=6){
        const rate=(y-y0)/(y1-y0), x=a+(b-a)*rate, z=z0+(z1-z0)*rate;
        fort.push(rod(x,y,z,x,y,z+6.1,.63,"clay"));
      }
    }
  }

  for(const [y,x,height] of [[-48,0,24],[-22,0,23],[3,0,20],[26,1,14]]){
    const steel=y<20;
    fort.push(box(x,y,height-2.2,7.9,1.7,1.05,steel?"steel":"ash"));
    for(const side of [-1,1]){
      const support=x+side*5.05;
      fort.push(rod(support,y,0,support,y,height-2,steel?1.25:2,steel?"slate":"ash"));
    }
    if(steel)fort.push(rod(x-5.05,y,5,x+5.05,y,height-3,.8,"steel"),
      rod(x+5.05,y,5,x-5.05,y,height-3,.8,"steel"));
  }

  const museum=[box(0,1,2,23,12,2,"ash"),box(-6,-1,10,16,10,7,"steel"),
    box(15,-4,8,8,7,6,"ash"),box(-5,11,10,15,1,7,"deep"),box(14,7,9,8,4,5,"sea"),
    box(3,13,2,8,5,1.3,"iv"),box(7,14,7,4.5,1,4.6,"deep"),box(18,-11,8,4,1,3,"slate"),
    rod(-23,-8,8,-23,9,8,1,"iv"),rod(-20,-12,11,10,-12,11,1.4,"sky")];
  for(let slice=-11;slice<=13;slice++){
    const z=15+10*Math.sqrt(1-((slice+1)/15)**2);
    museum.push(box(-6,slice,z,18,.64,1.3,"iv"),box(14,slice*.58,15+(z-15)*.51,9,.68,1.1,"ash"));
    if(slice%5===0)museum.push(box(-23,slice,z-.6,1,.74,1.4,"steel"));
  }
  for(const x of [-19,-11,-3,5,13,20])museum.push(rod(x,11,3,x,11,18,1,"iv"));
  museum.push(box(1,-11,7,5,1,3.2,"deep"),box(-13,-11,7,4.6,1,3.2,"sea"),
    rod(22,-9,4,22,-9,11,1,"slate"),box(20,11,6,5,1,2.8,"sky"));

  const ticket=[box(-3,-1,1,11,6,1,"ash"),box(-4,-1,7,8,5,6,"slate"),
    box(-4,4,8,6,1,3,"deep"),box(-4,5,5,8,1.2,.9,"wood"),box(7,1,4,2,3,4,"iv"),
    box(-2,-1,13,12,7,1,"ash"),rod(-12,-6,13,9,-6,17,2,"slate"),
    box(-2,4,12,10,3,1,"iv"),box(-2,-6,8,4,1,2,"sea"),box(8,0,10,1,4,1,"ink")];
  const notice=[box(-1,0,1,9,3,1,"slate"),rod(-6,0,0,-6,0,14,1,"wood"),rod(6,0,0,6,0,14,1,"wood"),
    box(0,0,13,8,1.7,4,"ash"),box(0,2,13,7,.8,3,"deep"),box(-3,3,13,2,.8,1.5,"sky"),
    rod(1,3,14,4,3,14,1,"iv"),rod(1,-2,11,3,-3,15,1,"wood")];
  const guard=[rod(-21,0,1,-21,0,8,1,"slate"),rod(0,0,0,0,0,8,1,"slate"),rod(17,-4,0,17,-4,8,1,"slate"),
    rod(-21,0,7,0,0,7,1,"wood"),rod(0,0,7,17,-4,7,1,"wood"),rod(-21,0,4,0,0,4,.85,"ash"),rod(0,0,4,17,-4,4,.85,"ash")];

  const vegetation=[
    ["岬先端のクロマツ",360,319,1.49,heading+18,[rod(0,0,0,-5,-3,17,2.3,"wood"),rod(-5,-3,13,-16,-3,25,1.8,"tea"),rod(-4,-4,16,5,6,23,1.2,"wood"),oval(-17,-2,26,13,7,5,"moss"),oval(-8,-7,24,9,7,4,"lime"),oval(5,6,24,8,7,4,"moss")]],
    ["磯の縁のトベラ",238,300,1.34,heading,[rod(-6,0,0,-9,-4,10,1,"wood"),rod(5,1,0,3,7,8,1.1,"tea"),oval(-9,-3,10,9,7,6,"moss"),oval(5,5,8,8,9,5,"lime"),oval(0,-2,6,7,5,6,"moss")]],
    ["大きく枝を広げた松",279,335,1.5,heading-13,[rod(0,1,0,4,-4,26,2.7,"wood"),rod(2,-3,17,-15,1,26,1.8,"tea"),rod(4,-3,21,14,-8,33,1.3,"wood"),oval(-15,1,28,14,8,5,"moss"),oval(12,-9,34,15,8,6,"moss"),oval(0,-1,31,11,8,6,"lime")]],
    ["海風に低く伏すツバキ",502,258,1.47,heading-4,[rod(-9,3,0,-14,1,9,1.3,"wood"),rod(-2,1,0,0,-5,11,1.7,"tea"),rod(10,-3,0,10,0,8,1.2,"wood"),oval(-14,0,9,9,8,5,"moss"),oval(0,-3,12,12,7,7,"moss"),oval(13,0,8,8,7,6,"moss"),oval(-5,-4,16,2,2,1,"red")]],
    ["入り江へ傾く若松",183,328,1.26,heading+16,[rod(-2,0,0,4,3,24,2.1,"tea"),rod(2,3,17,15,5,25,1.3,"wood"),oval(13,5,26,14,7,6,"moss"),oval(3,3,29,8,6,4,"lime"),oval(-8,1,21,7,6,4,"moss")]],
    ["潮だまりの草とハマカンゾウ",558,236,1.21,heading,[rod(-7,3,0,-13,2,9,.8,"lime"),rod(2,1,0,5,1,13,.9,"moss"),rod(9,4,0,11,8,8,1,"moss"),rod(-5,0,0,-2,-6,8,1.1,"moss"),oval(5,1,14,2.7,2,1.4,"gold")]],
    ["岸辺に張るウバメガシ",1102,278,1.38,heading+9,[rod(0,0,0,2,2,24,2.2,"wood"),rod(1,1,13,-12,-2,18,1.35,"tea"),oval(-14,-2,22,11,8,8,"moss"),oval(3,2,25,11,10,9,"moss"),oval(12,3,18,10,9,6,"moss"),oval(2,-2,29,7,5,4,"lime")]],
    ["崖下の岩と草",1048,263,1.31,heading+7,[oval(0,1,3,11,7,4,"slate"),oval(-6,-2,5,7,5,4,"steel"),oval(8,3,1,6,5,2,"ash"),rod(-7,-1,0,-8,-6,8,1,"moss"),rod(11,5,0,15,5,6,.8,"moss")]],
    ["博物館裏のシイ",597,-397,1.5,heading,[rod(0,0,0,-2,0,29,2.6,"wood"),rod(1,0,15,13,-2,24,1.3,"tea"),oval(-6,0,28,15,11,12,"moss"),oval(12,-2,26,10,10,8,"moss"),oval(-4,-4,35,11,8,6,"lime")]],
    ["谷を覆う双幹のカシ",665,-392,1.52,heading+8,[rod(-6,4,0,-13,3,24,2.3,"wood"),rod(7,-5,0,10,-3,30,2.7,"tea"),oval(-13,3,26,12,11,8,"moss"),oval(9,-4,32,15,13,12,"moss"),oval(12,0,37,9,7,5,"lime"),oval(-1,3,20,10,8,6,"moss")]],
    ["尾根の若いクロマツ",748,-419,1.44,heading-8,[rod(1,0,0,-4,-2,25,2,"wood"),rod(-1,0,12,-16,1,21,1.2,"tea"),oval(-15,1,21,8,5,5,"moss"),oval(-3,-2,26,11,8,6,"lime"),oval(6,0,23,8,8,5,"moss")]],
    ["岬の赤い実のマサキ",791,-341,1.46,heading,[rod(-12,1,0,-10,2,13,1,"tea"),rod(7,2,0,9,-2,16,1.7,"wood"),oval(-11,0,13,10,7,6,"moss"),oval(7,-2,15,12,8,7,"moss"),oval(0,4,12,9,7,5,"lime"),oval(8,2,20,2,2,1,"red"),oval(-11,-3,17,1.5,2,1,"red")]],
    ["海を望む三つ又のシイ",888,-369,1.57,heading+12,[rod(0,0,0,2,-3,33,2.5,"wood"),rod(1,0,11,-15,5,22,1.5,"tea"),rod(1,-3,20,14,2,34,1.6,"wood"),oval(-16,6,25,12,10,10,"moss"),oval(2,-3,35,13,11,11,"moss"),oval(15,2,36,12,10,9,"lime")]],
    ["散策路脇のひこばえ",954,-337,1.42,heading-20,[oval(-11,-2,8,8,9,8,"moss"),oval(4,0,10,9,8,9,"moss"),oval(13,-4,6,7,7,6,"lime"),rod(4,0,0,6,0,11,1,"tea")]],
    ["外側斜面の丸い樹冠",1008,-407,1.5,heading,[rod(0,0,0,-2,3,23,2.1,"tea"),oval(-5,1,25,15,14,12,"moss"),oval(9,5,26,10,10,8,"moss"),oval(-6,4,30,9,8,6,"lime")]]
  ];

  function waves(ground,art) {
    const cellsByView=new WeakMap(), yaw=art.camera.heading*Math.PI/180;
    const sin=Math.sin(yaw), cos=Math.cos(yaw), pitch=art.camera.pitch;
    const tints=["rgba(20,70,104,.19)","rgba(43,112,139,.08)","rgba(155,216,211,.17)",
      "rgba(203,238,218,.35)","rgba(239,249,230,.59)"];
    return (ctx,view,time)=>{
      if(time==null)return;
      const mask=ground.waterMask(ctx,view), dot=fieldSeaPixel(view,mask);
      if(!cellsByView.has(view)){
        const cells=[], step=3.5*view.scale;
        for(let row=0;row*step<view.height;row++)for(let column=0;column*step<view.width;column++){
          const x=(Math.round(column*step)+Math.min(view.width,Math.round((column+1)*step)))>>1;
          const y=(Math.round(row*step)+Math.min(view.height,Math.round((row+1)*step)))>>1;
          if(!mask[y*view.width+x])continue;
          const side=(x-view.width/2)/view.scale, depth=(y-view.middle-10.5*view.scale)/(pitch*view.scale);
          const u=500-side*sin+depth*cos, v=-side*cos-depth*sin;
          const distance=Math.max(v-inlet(u),westInlet(u,v));
          const near=Math.exp(-Math.abs(distance)/169);
          cells.push({x,y,phase:distance/23+u*.009*(1-near)+.38*Math.sin(u/34),cross:u/38+v/78,near});
        }
        cellsByView.set(view,cells);
      }
      ctx.save();
      let previous=-1;
      for(const {x,y,phase,cross,near} of cellsByView.get(view)){
        const crest=Math.sin(phase+time*(2.8+near*.84))+.14*Math.sin(cross+time*.92);
        const tint=crest<-.39?0:crest<.31?1:crest<.74?2:crest<.94||near<.33?3:4;
        if(tint!==previous){ctx.fillStyle=tints[tint];previous=tint;}
        dot(ctx,x,y);
      }
      ctx.restore();
    };
  }

  registerRegionalField(withJapanFortEntrance({country:"chiba",id:45,key:"katsuura",place:"勝浦市",
    name:"波の打ち寄せる勝浦海中公園",
    site:"勝浦市吉尾のかつうら海中公園と、鵜原理想郷へ続く岩の海岸",
    landmark:"沖に立つ海中展望塔と細長い連絡橋、磯の潮だまり、海の博物館の白い曲面屋根",
    description:"吉尾の磯では、潮が引くと岩のくぼみに海水が残り、カニや小魚が見つかります。岸から長い連絡橋を渡ると白い海中展望塔があり、らせん階段を下りた先の窓から海の中をのぞけます。",
    fortDescription:"海中展望塔は沖合にあり、岸と細い連絡橋でつながっています。橋は海の上では鋼製の脚に支えられ、塔の海中展望室には魚を観察できる横長の窓が並びます。",
    sources:[
      ["千葉県公式観光サイト｜海中展望塔と沖へ伸びる桟橋","https://maruchiba.jp/spot/detail_10392.html"],
      ["千葉県公式観光サイト｜海中展望塔の外観写真","https://maruchiba.jp/photo/detail_5052.html"],
      ["千葉県市町村職員共済組合｜海上の連絡橋と展望塔の航空写真","https://www.c-scskyousai.or.jp/member/07_dayori/701/pdf/2508_no584.pdf#page=1"],
      ["日本建設機械施工協会｜連絡橋の橋脚と海中展望室の構造","https://jcmanet.or.jp/bunken/wp-content/uploads/1979/jcma-1979_12.pdf#page=56"],
      ["千葉県立中央博物館分館｜磯の地形模型と潮間帯","https://www.chiba-muse.or.jp/UMIHAKU/about/page-1517805032277/page-1517811392504/"],
      ["千葉県｜海の博物館の外観写真","https://www.pref.chiba.lg.jp/suisan/suisanbutsu/documents/2022p20-23jr.pdf#page=2"],
      ["勝浦市｜鵜原理想郷の入江、崖と海岸の植生","https://www.city.katsuura.lg.jp/page/1164.html"]
    ],terrain,fort,fortScale,
    build(art,{renderer,model,sceneryFrame}) {
      const ground=terrain.build(renderer,art.camera);
      const scene=createFieldScenery(ground,sceneryFrame,colors.deepSea,art.camera.pitch);
      const tower=renderer.sculpt(fort.join(";"),1,1,{radius:102,height:64});
      const sprite=document.createElement("canvas");
      renderer.drawStack(sprite,tower,heading);
      model("海の博物館",museum);scene.place("海の博物館",518,-337,1.88,heading+90);
      model("展望塔の観覧券売場",ticket);scene.place("展望塔の観覧券売場",713,-327,1.36,heading+90);
      model("岬の案内板",notice);scene.place("岬の案内板",246,264,1.29,heading-90);
      model("磯を見る手すり",guard);scene.place("磯を見る手すり",450,298,1.16,heading+92);
      for(const [name,u,v,size,angle,parts] of vegetation){model(name,parts);scene.place(name,u,v,size,angle);}
      return {...scene,terrain:ground,name:this.name,description:this.description,hasMotion:true,paintMotion:waves(ground,art),
        drawEnemyFort(ctx,x,y,scale){
          const size=scale*fortScale, frame=ctx.fortCut?document.createElement("canvas"):sprite;
          if(ctx.fortCut){renderer.drawStack(frame,tower,heading,{removeBottom:Math.floor(tower.count*ctx.fortCut.progress)});ctx.fortCut.stamped=true;}
          ctx.drawImage(frame,Math.round(x-tower.frameHalf*size),Math.round(y+9*scale-tower.floor*size),
            Math.round(frame.width*size),Math.round(frame.height*size));
        }
      };
    }
  },60));
})();
