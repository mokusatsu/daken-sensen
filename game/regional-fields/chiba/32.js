"use strict";

(() => {
  const {box,oval,rod,taper}=fieldShapes;
  const heading=battleArt.camera.heading,fortScale=1.02;
  const {noise,hash}=createFieldTerrainGrid();
  const colors={soil:"#927b67",lawn:"#829e70",shade:"#58765d",leaf:"#71926b",rock:"#8c8980",
    crag:"#777770",ledge:"#9d968b",moss:"#637d5d",asphalt:"#8c8a84",verge:"#b7b09e",
    paving:"#b8afa0",joint:"#a3998a",steps:"#c1b7aa",court:"#c8bcab",brick:"#ac8475"};
  function sample(u,v){
    const n=noise(u/70,v/59),grain=noise(u/15,v/16);
    let z=0,material=n>.54?"lawn":"soil";
    const upper=-v-280+24*Math.sin(u/86)+15*(n-.5);
    if(upper>0){
      z=3.5*Math.min(11,Math.floor(upper/31));
      material=grain>.78?"crag":n>.59?"shade":"rock";
      if(upper>155&&grain>.39)material=n>.51?"leaf":"moss";
    }
    const lower=v-365+19*Math.cos(u/112);
    if(lower>0){z=3.5*Math.min(6,Math.floor(lower/44));material=n>.51?"leaf":"lawn";}
    // 成東下町から延びる道と、山のふもとで折れる参詣路。
    const road=v-26*Math.sin((u+36)/148);
    if(Math.abs(road)<59&&u>96){material=Math.abs(road)<43?"asphalt":"verge";z=0;}
    const gateCourt=Math.hypot((u+7)/1.38,(v-3)/1.08);
    if(gateCourt<114){material=gateCourt>101?"brick":grain>.86?"joint":"court";z=0;}
    const approach=Math.abs(u-(461+.24*v))<18&&v>20&&v<473;
    if(approach){material="paving";z=0;}
    const forecourt=Math.hypot((u-587)/1.3,(v-477)/.85);
    if(forecourt<85){material=forecourt>73?"joint":"paving";z=0;}
    const upperWalk=-363-28*Math.sin(u/101);
    if(u>150&&u<1210&&Math.abs(v-upperWalk)<17){material="steps";z=3.5*Math.min(8,Math.max(0,Math.floor((-v-280)/31)));}
    const hillConnector=Math.abs(u-(739-.21*v))<16&&v<road&&v>upperWalk;
    if(hillConnector){material="steps";z=3.5*Math.min(8,Math.max(0,Math.floor((-v-280)/31)));}
    if(u>=-22&&u<=1115&&Math.abs(v)<=252)z=0;
    return {z,material};
  }
  const terrain={base:"land",color:colors.soil,colors,sample,features:[],
    walkableMaterials:new Set(["soil","lawn","shade","leaf","rock","crag","ledge","moss","asphalt","verge","paving","joint","steps","court","brick"]),
    build(renderer,camera){return bakeRegionalSurface(renderer,camera,this,406,19,[.71,.8,.9,1,1.1,1.2,1.28]);}};
  // 石塚山の岩盤、石垣、朱塗りの懸造と仁王門をひとつの立体にする。
  const temple=[taper(0,-45,0,37,48,29,.82,"ash"),oval(-24,-30,14,31,24,13,"slate"),
    oval(25,-45,17,28,21,16,"ash"),box(0,-29,29,43,30,5,"slate"),
    box(0,-22,38,46,31,2,"red"),box(0,-17,43,44,30,2,"wood"),
    box(-29,-16,54,12,24,10,"red"),box(30,-16,54,11,24,10,"red"),
    box(0,-42,53,34,3,10,"red"),box(0,12,54,37,2,9,"red"),
    box(0,15,53,17,2,10,"deep"),box(0,18,61,21,3,3,"gold")];
  for(const x of [-34,-17,0,17,34])for(const y of [-39,-8,16]){
    if(x===0&&y===16)continue;
    temple.push(rod(x,y,7,x,y,42,2.1,"red"));
  }
  for(const y of [-37,-11,17])temple.push(rod(-40,y,21,40,y,21,1.8,"red"),rod(-40,y,32,40,y,32,1.5,"red"));
  for(const x of [-45,45])temple.push(rod(x,-43,43,x,14,43,1.7,"red"),rod(x,-43,50,x,14,50,1.2,"gold"));
  temple.push(rod(-45,17,46,45,17,46,1.8,"red"),rod(-45,17,51,45,17,51,1.2,"gold"));
  // 瓦の大屋根は連続する斜面を一枚ずつ描き、中央に入母屋の破風を重ねる。
  for(let x=-47;x<=47;x+=3.5){
    temple.push(rod(x,18,66,x,-19,78,2.1,"slate"),rod(x,-19,78,x,-53,66,2.1,"deep"));
  }
  temple.push(rod(-48,-18,79,48,-18,79,2.2,"ink"),
    rod(-48,19,66,48,19,66,1.8,"steel"),rod(-47,-53,66,47,-53,66,1.8,"steel"),
    rod(-28,20,67,0,25,76,2,"ink"),rod(28,20,67,0,25,76,2,"ink"),
    box(0,22,67,16,3,2,"red"));
  // 門から正面の石段を上がると、柱に支えられた回廊へ達する。
  for(let i=0;i<10;i++)temple.push(box(0,73-i*5,3+i*3.5,13,3,1.8,i%3===0?"ash":"iv"));
  temple.push(rod(-20,78,0,-20,78,30,2.7,"red"),rod(20,78,0,20,78,30,2.7,"red"),
    box(0,78,29,24,5,4,"red"),box(0,78,35,26,7,2,"slate"),
    rod(-25,78,37,0,78,43,2,"deep"),rod(25,78,37,0,78,43,2,"deep"),
    box(-12,78,13,3,2,10,"wood"),box(12,78,13,3,2,10,"wood"));
  const cherry=[rod(0,0,0,2,-2,29,3,"wood"),rod(1,-1,20,-18,6,33,1.9,"wood"),
    rod(2,-2,21,18,-5,35,1.8,"wood"),oval(-17,5,35,19,15,12,"pink"),
    oval(14,-5,38,18,15,10,"iv"),oval(2,4,43,21,14,10,"pink")];
  const oak=[rod(0,0,0,0,0,39,4,"wood"),rod(0,0,23,-18,6,35,2.2,"wood"),
    oval(-16,6,41,21,16,13,"moss"),oval(19,-4,42,22,16,14,"lime"),
    oval(0,-3,54,20,17,11,"moss")];
  const cedar=[rod(0,0,0,0,0,43,3.8,"wood"),taper(0,0,15,47,17,3,1,"moss"),
    taper(0,0,29,35,13,2,1,"lime")];
  const rockFace=[oval(-20,-7,11,24,14,11,"ash"),taper(12,3,1,32,20,8,.7,"slate"),
    oval(20,-9,14,17,11,9,"ash"),rod(-35,3,3,-27,-12,31,1.5,"deep")];
  const rockSpire=[taper(-10,-5,0,43,21,5,.7,"slate"),oval(16,2,8,16,11,10,"ash"),
    rod(-25,4,4,-18,-12,32,1.4,"deep"),oval(23,-7,2,8,8,3,"moss")];
  const rockShelf=[oval(-26,-4,5,23,12,6,"slate"),oval(1,3,9,26,15,10,"ash"),
    box(23,-8,7,16,8,4,"slate"),rod(-37,7,5,28,7,5,1.3,"deep")];
  const hillsideBrush=[taper(-23,0,1,18,8,2,.8,"moss"),taper(-8,-5,2,23,9,2,.8,"lime"),
    oval(12,3,7,17,12,7,"moss"),oval(27,-7,4,12,9,5,"lime")];
  const footAzalea=[oval(-22,0,6,16,12,7,"moss"),oval(3,-4,8,21,14,8,"lime"),
    oval(21,6,6,15,11,6,"moss"),oval(-16,-3,12,5,4,2,"pink"),
    oval(8,-10,14,6,4,2,"iv"),oval(24,2,10,4,4,2,"pink")];
  const oldLantern=[box(0,0,2,8,7,2,"ash"),rod(0,0,3,0,0,20,2.4,"slate"),
    box(0,0,23,8,7,3,"iv"),box(0,0,28,11,10,2,"slate"),
    taper(0,0,30,6,9,1,1,"ash")];
  const handwash=[box(0,0,4,25,15,4,"ash"),box(0,0,9,21,13,2,"slate"),
    box(0,0,11,17,9,1,"sea"),rod(-20,-7,2,-20,-7,30,2,"red"),
    rod(20,-7,2,20,-7,30,2,"red"),box(0,-7,34,26,16,2,"deep"),
    rod(-27,9,31,0,9,39,2,"slate"),rod(27,9,31,0,9,39,2,"slate")];
  const stoneRetaining=[box(0,0,5,44,7,5,"ash"),box(-31,0,11,13,9,6,"slate"),
    box(11,-2,10,21,8,5,"ash"),rod(-43,6,3,43,6,3,1.4,"deep")];
  registerRegionalField(withJapanFortEntrance({country:"chiba",id:32,key:"sammu",place:"山武市",
    name:"浪切不動院と石塚山",site:"成東の石塚山中腹に建つ浪切不動院と、麓から続く参道",
    landmark:"朱塗りの懸造本堂、石積みと通し柱、瓦の入母屋屋根、仁王門と石段",
    description:"成東下町から参道を進むと、石塚山の岩の上に朱塗りの浪切不動院が姿を見せます。仁王門をくぐって石段を上ると、回廊から九十九里平野の眺めが開けます。",
    sources:[["山武市教育委員会｜岩上の懸造・石積み・26本の柱・入母屋屋根","https://www.city.sammu.lg.jp/kyouiku/bunkazai-rekishi/bunkazai/shi-shitei/page001487.html"],
      ["千葉県公式観光｜朱色の山門と本堂・成東の眺望","https://maruchiba.jp/spot/detail_10247.html"],
      ["広報さんむ｜崖に張り出す本堂の現地写真","https://www.city.sammu.lg.jp/data/doc/1639983823_doc_10_0.pdf#page=25"],
      ["山武市観光協会｜石塚山中腹の本堂","https://sammukanko.jp/attraction/245/"]],
    terrain,fort:temple,fortScale,
    build(art,{renderer,model,sceneryFrame}){
      const ground=terrain.build(renderer,art.camera),scene=createFieldScenery(ground,sceneryFrame,colors.soil,art.camera.pitch);
      const templeVolume=renderer.sculpt(temple.join(";"),1,1,{radius:104,height:83});
      const templeSprite=document.createElement("canvas");renderer.drawStack(templeSprite,templeVolume,heading);
      for(const [name,shape] of [["石塚山の桜",cherry],["山の広葉樹",oak],["石塚山の杉",cedar],
        ["露出した岩",rockFace],["高い岩峰",rockSpire],["石塚山の岩棚",rockShelf],
        ["山裾の下草",hillsideBrush],["参道のツツジ",footAzalea],
        ["参道の石灯籠",oldLantern],["手水舎",handwash],["石積みの縁",stoneRetaining]])model(name,shape);
      const put=(name,u,v,size=1,angle=heading)=>scene.place(name,u,v,size,angle);
      for(const [u,v,s] of [[165,-411,1.16],[420,-412,1.32],[668,-424,1.44],[954,-415,1.21],[1168,-416,1.36]])put("山の広葉樹",u,v,s,heading+7);
      for(const [u,v,s] of [[313,-441,1.25],[758,-455,1.37],[1037,-466,1.18],[1179,-548,1.1]])put("石塚山の杉",u,v,s,heading-12);
      for(const [u,v,s] of [[243,472,1.38],[745,512,1.27],[1047,438,1.18],[114,611,1.14]])put("石塚山の桜",u,v,s,heading+20);
      for(const [u,v,s] of [[245,-493,1.1],[511,-483,1.25],[856,-474,1.06],[1108,-504,1.17]])put("露出した岩",u,v,s,heading-13);
      put("高い岩峰",584,-514,1.23,heading+21);
      put("石塚山の岩棚",913,-529,1.3,heading-19);
      for(const [u,v,s] of [[196,-358,1.1],[349,-377,1.23],[701,-380,1.14],[808,-536,1.09],[994,-364,1.17],[1151,-370,1.25]])put("山裾の下草",u,v,s,heading+11);
      for(const [u,v,s] of [[149,358,1.13],[423,382,1.2],[659,345,1.06],[893,406,1.25],[1136,553,1.11]])put("参道のツツジ",u,v,s,heading-7);
      put("手水舎",617,525,1.3,heading-90);
      for(const [u,v] of [[227,319],[375,343],[741,347],[974,298]])put("参道の石灯籠",u,v,.96,heading);
      put("石積みの縁",210,-305,1.32,heading+90);
      put("石積みの縁",1092,-365,1.15,heading+90);
      return {...scene,terrain:ground,name:this.name,description:this.description,hasMotion:false,
        drawEnemyFort(ctx,x,y,scale){
          const size=scale*fortScale,frame=ctx.fortCut?document.createElement("canvas"):templeSprite;
          if(ctx.fortCut){
            renderer.drawStack(frame,templeVolume,heading,{removeBottom:Math.floor(templeVolume.count*ctx.fortCut.progress)});
            ctx.fortCut.stamped=true;
          }
          ctx.drawImage(frame,Math.round(x-templeVolume.frameHalf*size),Math.round(y-templeVolume.floor*size),
            Math.round(frame.width*size),Math.round(frame.height*size));
        }};
    }},91));
})();
