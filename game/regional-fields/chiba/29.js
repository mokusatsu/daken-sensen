"use strict";

(() => {
  const {box,oval,rod,taper}=fieldShapes,heading=battleArt.camera.heading,fortScale=1;
  function inuboLighthouse(){
    const p=[box(0,0,2,26,25,2,"ash"),oval(0,0,7,17,16,5,"iv"),
      box(0,18,10,24,13,9,"iv"),box(0,27,4,13,5,2,"ash"),
      box(0,26,11,7,1,10,"deep"),box(-15,18,13,3,1,8,"iv"),
      box(15,18,13,3,1,8,"iv"),box(0,18,24,27,14,3,"iv"),
      rod(0,-3,9,0,-3,82,12.7,"iv"),rod(0,-3,9,0,-3,82,1.1,"ash"),
      oval(0,-3,81,16,15,3,"ash"),oval(0,-3,85,17,16,3,"slate"),
      rod(0,-3,88,0,-3,98,10,"sky"),oval(0,-3,101,13,12,3,"steel"),
      taper(0,-3,104,8,13,1,1,"slate"),rod(0,-3,111,0,-3,117,1.5,"steel"),
      oval(0,-3,89,18,17,1,"steel"),rod(-18,-3,96,18,-3,96,1,"steel"),
      rod(-14,-14,96,14,-14,96,1,"steel"),rod(-14,8,96,14,8,96,1,"steel")];
    for(const x of [-11,-5,5,11])p.push(rod(x,6,86,x,6,98,1,"steel"));
    p.push(box(-11,4,57,2,1,4,"ash"),box(8,6,42,2,1,4,"ash"),
      box(-2,7,28,2,1,4,"ash"),box(9,5,72,2,1,4,"ash"));
    return p;
  }
  const colors={path:"#b8b2a4",edge:"#958f83",plaza:"#c6c0b1",grass:"#9eae8a",
    saltGrass:"#a7b39b",rock:"#9a9b96",rockDark:"#777e80",strata:"#aaa49b",
    ledge:"#8d9290",sand:"#c2b9a4",pebble:"#a6a8a0",foam:"#9fbfc5",
    sea:"#4b8294",deepSea:"#397384",pool:"#739ea4",wall:"#d3cdc0"};
  const wet=new Set(["sea","deepSea","foam","pool"]),{noise}=createFieldTerrainGrid();
  function sample(u,v){
    const n=noise(u/83,v/89),f=noise(u/17,v/15),w=Math.sin(u/169)*19+Math.cos(u/63)*8+(noise(u/29,3)-.5)*38;
    const coastFar=-302+w,coastNear=317-w*.58;
    let z=0,material=n>.54?"grass":"saltGrass";
    if(v<coastFar||v>coastNear){
      const d=v<coastFar?coastFar-v:v-coastNear;
      z=-3.5*Math.min(9,Math.floor(d/26)+1);
      material=d<15?"ledge":d<73?f>.54?"strata":"rock":d<145?f>.66?"pebble":"rockDark":f>.68?"foam":"deepSea";
      if(d>118&&d<160&&n>.62)material="pool";
      if(d>178)material=f>.8?"foam":"sea";
    }
    if(v<-170&&v>coastFar){material=f>.7?"strata":n>.38?"rock":"pebble";}
    if(v>180&&v<coastNear){material=f>.69?"strata":n>.42?"pebble":"rock";}
    const center=5*Math.sin(u/136)+3*Math.sin(u/47);
    if(Math.abs(v-center)<39){z=0;material=Math.abs(v-center)<32?"path":"edge";}
    if(u<152&&Math.abs(v)<102){z=0;material="plaza";}
    if(Math.abs(u-338)<18&&v<0&&v>-312){z=0;material="path";}
    if(Math.abs(u-298)<17&&v>0&&v<298){z=0;material="path";}
    if(Math.abs(u-682)<17&&v>0&&v<296){z=0;material="path";}
    if(Math.abs(u-338)<62&&Math.abs(v+289)<50){z=0;material="plaza";}
    if(Math.abs(u-298)<56&&Math.abs(v-281)<46){z=0;material="plaza";}
    if(Math.abs(u-682)<52&&Math.abs(v-281)<45){z=0;material="plaza";}
    return {z,material};
  }
  const terrain={base:"land",color:colors.grass,colors,sample,features:[],
    walkableMaterials:new Set(["path","edge","plaza","grass","saltGrass","rock","rockDark","strata","ledge","sand","pebble","wall"]),
    isWater:(u,v)=>wet.has(sample(u,v).material),
    build(renderer,camera){return bakeRegionalSurface(renderer,camera,this,414,22,[.7,.81,.92,1,1.09,1.18,1.26],wet,"sea");}};
  const fort=inuboLighthouse(),seaPixels=new WeakMap();
  registerRegionalField(withJapanFortEntrance({country:"chiba",id:29,key:"choshi",place:"銚子市",
    name:"犬吠埼灯台と岩礁",site:"銚子市犬吠埼・犬吠埼灯台",
    landmark:"白い円筒塔と灯室を持つ犬吠埼灯台",
    description:"犬吠埼灯台の周りには、太平洋へ突き出す岩場と海食崖が続きます。そばには白いかまぼこ屋根の旧霧笛舎も残っています。",
    sources:[
      ["銚子市観光｜灯台と岩礁に囲まれた犬吠埼","https://www.choshikanko.com/kankoDB/%E7%8A%AC%E5%90%A0%E5%9F%BC%E7%81%AF%E5%8F%B0/"],
      ["銚子市｜霧信号所と灯台附属施設","https://www.city.choshi.chiba.jp/edu/sg-guide/page210157.html"],
      ["文化庁｜白い円筒塔と半円形の附属舎","https://www.bunka.go.jp/seisaku/bunkashingikai/sokai/sokai_10/51/pdf/shiryo_5_2.pdf#page=7"],
      ["銚子ジオパーク｜犬吠埼の白亜紀の地層","https://www.choshi-geopark.jp/file/panflet.pdf#page=6"]],
    terrain,fort,fortScale,
    build(art,{renderer,model,sceneryFrame}){
      const ground=terrain.build(renderer,art.camera),scene=createFieldScenery(ground,sceneryFrame,terrain.color,art.camera.pitch);
      const volume=renderer.sculpt(fort.join(";"),1,1,{radius:54,height:122}),sprite=document.createElement("canvas");
      renderer.drawStack(sprite,volume,heading);
      model("犬吠埼灯台の旧霧笛舎",[box(0,0,2,34,16,2,"ash"),
        box(0,0,15,31,12,12,"iv"),box(0,0,5,32,13,2,"ash"),
        rod(-20,0,29,20,0,29,13,"iv"),
        rod(-20,0,42,20,0,42,.8,"ash"),
        rod(0,-12,31,0,-9,37,.8,"ash"),rod(0,-9,37,0,-5,41,.8,"ash"),
        rod(0,-5,41,0,0,42.5,.8,"ash"),rod(0,0,42.5,0,5,41,.8,"ash"),
        rod(0,5,41,0,9,37,.8,"ash"),rod(0,9,37,0,12,31,.8,"ash"),
        box(-17,13,17,4,1,7,"steel"),box(-17,14,17,2.7,1,5.8,"sky"),
        box(-3,13,17,4,1,7,"steel"),box(-3,14,17,2.7,1,5.8,"sky"),
        box(11,13,17,4,1,7,"steel"),box(11,14,17,2.7,1,5.8,"sky"),
        box(25,13,14,5,1,10,"deep"),box(25,14,14,3.5,1,8.5,"iv"),
        rod(18,-1,41,20,-1,51,2.5,"steel"),oval(20,-1,53,6.2,5.2,2.6,"steel"),
        oval(20,-1,55,4.5,3.8,1,"deep")]);
      model("灯台守の倉庫",[box(0,0,2,21,17,2,"ash"),box(0,0,15,19,15,12,"iv"),
        box(0,0,27,24,19,2,"slate"),box(0,0,30,13,9,2,"slate"),
        box(0,16,14,9,1,10,"wood"),box(-15,16,15,3,1,5,"deep")]);
      model("犬吠埼の白い丸型郵便箱",[box(0,0,2,11,10,2,"ash"),
        rod(0,0,3,0,0,23,4.8,"iv"),oval(0,0,23,7.5,7,1,"steel"),
        oval(0,0,26,7.5,7,4,"iv"),box(0,7,20,6,1,1.5,"deep"),
        box(0,6.8,13,5,1,4,"ash")]);
      model("白亜紀の地層標",[box(0,0,2,17,8,2,"ash"),box(0,0,19,15,6,15,"tan"),
        box(0,7,19,11,1,9,"iv"),box(0,0,35,17,8,1,"slate")]);
      model("磯のクロマツ",[rod(2,0,0,4,0,35,3,"wood"),rod(4,0,20,-19,3,29,1.8,"wood"),
        oval(-20,3,30,16,11,7,"moss"),oval(20,-2,35,15,11,8,"lime"),
        oval(4,0,42,14,11,6,"moss")]);
      model("海食崖の松",[rod(0,0,0,-4,0,30,2.8,"wood"),rod(-4,0,22,-22,4,35,1.6,"wood"),
        oval(-21,4,36,15,10,7,"moss"),oval(13,-3,37,13,10,6,"lime")]);
      model("崖上のススキ",[rod(-25,0,0,-24,0,21,1.2,"moss"),rod(-14,4,0,-13,4,28,1.1,"lime"),
        rod(-1,-4,0,-3,-4,24,1,"moss"),rod(12,3,0,13,3,19,1.2,"lime"),
        rod(25,-2,0,23,-2,25,1,"moss"),oval(-13,4,29,3,2,4,"gold"),
        oval(23,-2,27,3,2,4,"tan")]);
      model("岩場の海鳥",[rod(-4,0,0,-4,0,16,1,"gold"),rod(4,0,0,4,0,16,1,"gold"),
        oval(0,0,21,9,7,6,"iv"),oval(8,1,25,5,4,4,"iv"),
        rod(11,3,25,17,3,24,1,"gold"),oval(-8,-1,23,4,3,4,"steel")]);
      model("磯の角礫",[oval(-16,0,5,13,10,6,"ash"),oval(13,5,3,11,7,4,"slate"),
        oval(0,-11,4,9,8,4,"tea"),box(-17,4,10,7,2,1,"iv")]);
      model("白亜紀の斜め岩層",[box(-18,0,3,13,9,3,"ash"),box(3,-5,7,17,11,7,"slate"),
        box(23,5,4,12,8,4,"ash"),rod(-31,-10,7,30,11,10,1.5,"iv"),
        rod(-25,-8,3,25,9,5,1.3,"tea")]);
      model("潮に削られた岩塊",[oval(-18,2,5,17,13,5,"slate"),oval(9,-4,9,19,15,10,"ash"),
        oval(26,6,3,10,8,3,"tea"),rod(-5,-12,11,21,-8,11,1.5,"iv")]);
      model("波打ち際の岩棚",[box(-18,-4,2,16,11,2,"ash"),box(8,4,5,21,13,4,"slate"),
        box(27,-8,8,11,9,7,"tea"),rod(-31,9,4,28,9,7,1.3,"iv")]);
      model("小さな海食柱",[oval(-17,0,5,14,10,5,"ash"),rod(14,-2,3,14,-2,22,6,"slate"),
        oval(14,-2,23,8,7,3,"ash"),oval(27,5,3,9,7,3,"tea")]);
      model("崖縁の割れ岩",[box(-19,0,4,15,12,4,"slate"),box(9,-3,7,21,11,7,"ash"),
        box(27,7,3,9,8,3,"tea"),rod(-29,9,8,18,9,10,1.5,"iv")]);
      model("海風のハマ草",[rod(-27,0,0,-28,0,20,1.2,"moss"),rod(-16,4,0,-16,4,25,1.2,"lime"),
        rod(-3,-4,0,-5,-4,17,1.2,"moss"),rod(10,5,0,12,5,22,1.1,"lime"),
        rod(25,-3,0,24,-3,26,1.1,"moss"),oval(24,-3,27,3,2,3,"gold")]);
      model("岩上の浜菊",[oval(-20,0,4,12,8,5,"moss"),rod(-3,4,0,-3,4,22,1,"lime"),
        oval(-3,4,23,5,4,3,"iv"),rod(14,-2,0,16,-2,18,1.1,"moss"),
        oval(16,-2,19,5,4,3,"iv"),oval(0,-6,3,11,8,4,"lime")]);
      scene.place("犬吠埼灯台の旧霧笛舎",338,-289,1.18,heading+90);
      scene.place("灯台守の倉庫",298,281,1.09,heading-90);
      scene.place("白亜紀の地層標",682,281,1.04,heading-90);
      scene.place("犬吠埼の白い丸型郵便箱",183,-237,1.13,heading+12);
      scene.place("磯のクロマツ",576,-368,1.38,heading-22);
      scene.place("海食崖の松",954,-340,1.39,heading+18);
      scene.place("崖上のススキ",839,378,1.27,heading-8);
      scene.place("岩場の海鳥",866,-384,1.23,heading+29);
      scene.place("磯の角礫",1070,393,1.38,heading-19);
      scene.place("白亜紀の斜め岩層",214,-306,1.36,heading-16);
      scene.place("潮に削られた岩塊",743,-384,1.41,heading+23);
      scene.place("波打ち際の岩棚",1127,-344,1.39,heading-31);
      scene.place("小さな海食柱",462,379,1.42,heading+15);
      scene.place("崖縁の割れ岩",978,342,1.39,heading-8);
      scene.place("海風のハマ草",696,385,1.3,heading-11);
      scene.place("岩上の浜菊",854,-231,1.28,heading+26);
      return {...scene,terrain:ground,name:this.name,description:this.description,hasMotion:true,
        drawEnemyFort(ctx,x,y,scale){
          const size=scale*fortScale,frame=ctx.fortCut?document.createElement("canvas"):sprite;
          if(ctx.fortCut){renderer.drawStack(frame,volume,heading,{removeBottom:Math.floor(volume.count*ctx.fortCut.progress)});ctx.fortCut.stamped=true;}
          ctx.drawImage(frame,Math.round(x-volume.frameHalf*size),Math.round(y-volume.floor*size),Math.round(frame.width*size),Math.round(frame.height*size));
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
          ctx.save();ctx.fillStyle="rgba(229,248,245,.38)";
          for(const [x,y] of seaPixels.get(view))if(Math.sin(x*.13-y*.1-t*5.5+Math.sin(y*.04))>.955)dot(ctx,x,y);
          ctx.restore();
        }};
    }},36*fortScale));
})();
