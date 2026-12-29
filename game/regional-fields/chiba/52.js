"use strict";

(() => {
  const {box,oval,rod}=fieldShapes,heading=battleArt.camera.heading,fortScale=1.23;
  const {noise}=createFieldTerrainGrid(),riceCells=new WeakMap();
  const colors={meadow:"#88a56b",newLeaf:"#9ab478",grove:"#60845e",fern:"#74986a",
    redEarth:"#a48f6f",bank:"#b6a47a",bund:"#aabd79",verge:"#9baf76",
    rice:"#749c80",mirror:"#6e9fa0",skyRice:"#96b6a6",deepRice:"#608f90",
    lane:"#baad8d",trail:"#cab89b",court:"#c6b79d",stone:"#a7a994",
    wildflower:"#bfbd82",hillShadow:"#5e7856"};
  const wet=new Set(["rice","mirror","skyRice","deepRice"]);
  const plotCuts=[
    [161,429,804,1131],[137,486,756,1093],[206,523,873,1164],
    [184,459,821,1081],[125,381,698,1037],[222,547,906,1209],
    [152,472,771,1124],[198,411,846,1059],[129,505,715,1180],
    [243,556,894,1218],[181,438,806,1097],[115,368,742,1161]
  ];
  function terracePhase(u,v){
    const bend=34*Math.sin((u-175)/154)+13*Math.sin(u/68)+11*(noise(u/126,v/138)-.5);
    return (v-258-bend)/57;
  }
  function sample(u,v){
    const n=noise(u/87,v/72),fine=noise(u/16,v/17);
    let z=0,material=n>.54?"meadow":"newLeaf";
    if(v< -283){
      const crest=-v-283+17*Math.sin(u/92);
      z=3.5*Math.min(13,Math.floor(Math.max(0,crest)/25));
      material=n>.58?"grove":fine>.71?"fern":"hillShadow";
      if(fine>.86)material="redEarth";
    }
    const phase=terracePhase(u,v);
    if(v>245&&phase>0){
      const level=Math.min(11,Math.floor(phase)),fraction=phase-level;
      const separation=plotCuts[level].some(cut=>Math.abs(u-cut-7*Math.sin(v/71))<7);
      if(fraction<.19||separation){
        z=-10.5*level;material=fraction<.07?"redEarth":n>.5?"bund":"bank";
      }else{
        z=-10.5*level-3.5;
        material=fine>.72?"skyRice":n>.57?"mirror":fine<.2?"deepRice":"rice";
      }
    }
    // 畔へは入らず、展望広場から棚田を見下ろす周回道をたどる。
    const scenicRoad=-12+21*Math.sin(u/166);
    if(Math.abs(v-scenicRoad)<25){z=0;material=Math.abs(v-scenicRoad)<19?"lane":"verge";}
    if(Math.abs(v+184)<17&&u>165&&u<1290){
      z=Math.max(0,z);material="trail";
    }
    if(Math.abs(u-537)<24&&v> -395&&v< -365){material="court";}
    if(Math.abs(u-537)<16&&v> -365&&v< -184){material="trail";}
    if(Math.abs(u-1103)<15&&v> -425&&v< -184){material="trail";}
    if(u> -80&&u<270&&v> -101&&v<98){z=0;material=n>.56?"court":"stone";}
    if(Math.abs(u-76)<16&&v>16&&v<244){z=0;material="trail";}
    if(Math.abs(u-409)<16&&v>scenicRoad&&v<232){z=0;material="trail";}
    if(Math.abs(u-1018)<18&&v>scenicRoad&&v<231){z=0;material="trail";}
    if(Math.abs(v-222-12*Math.sin(u/139))<13&&v<245){z=0;material="trail";}
    return {z,material};
  }
  const terrain={base:"land",color:colors.meadow,floorColor:colors.lane,colors,sample,features:[],
    walkableMaterials:new Set(["meadow","newLeaf","grove","fern","redEarth","bank","bund","verge","lane","trail","court","stone","wildflower","hillShadow"]),
    isWater:(u,v)=>wet.has(sample(u,v).material),
    build(renderer,camera){return bakeRegionalSurface(renderer,camera,this,410,36,[.68,.79,.9,1,1.09,1.19,1.3],wet,"water");}};

  // 移築された古民家の低い瓦屋根、縁側、格子戸、玄関を別々の厚みで造形する。
  function gonbei(){
    const p=[box(0,-5,2,51,33,2,"ash"),box(0,-5,7,48,30,4,"wood"),
      box(0,-5,22,46,28,14,"iv"),box(-39,-15,19,20,20,14,"wood"),
      box(0,32,5,51,10,3,"wood"),box(0,40,3,54,4,2,"tan"),
      box(0,-38,6,45,5,3,"wood"),box(50,-5,6,6,31,2,"wood"),
      box(-50,-5,6,6,31,2,"wood")];
    for(const [x,y,rx,ry,eave,ridge] of [[0,-5,57,39,38,52],[-40,-15,25,24,34,43]]){
      p.push(box(x,y,eave,rx,ry,2,"ink"));
      for(let z=eave+2;z<=ridge;z+=3.5){
        const t=(z-eave)/(ridge-eave);
        p.push(box(x,y,z,rx-3-t*(rx-11),ry-2-t*9,1.8,z%7<3.5?"slate":"steel"));
      }
      p.push(rod(x,y-ry+3,ridge,x,y+ry-3,ridge,1.6,"ink"));
      p.push(rod(x-rx,y+ry,eave,x,y+ry,ridge,1.4,"ink"));
      p.push(rod(x,y+ry,ridge,x+rx,y+ry,eave,1.4,"ink"));
    }
    for(const x of [-43,-28,-15,15,28,43]){
      p.push(box(x,30,22,5,1.5,10,"deep"),box(x+5,31,22,1,1,12,"wood"));
      p.push(rod(x,41,6,x,41,36,1.5,"wood"));
    }
    for(const y of [-28,-12,8,22]){
      p.push(box(-47,y,22,1,6,10,"deep"),box(48,y,22,1,5,9,"deep"));
    }
    for(const x of [-29,-15,15,29])p.push(box(x,-35,23,5,1,9,"deep"));
    p.push(box(0,32,16,11,2,15,"wood"),box(0,36,2,17,8,2,"ash"),
      box(0,42,31,18,12,2,"slate"),rod(-19,44,31,0,44,40,1.5,"ink"),
      rod(0,44,40,19,44,31,1.5,"ink"),box(0,45,17,10,1,8,"deep"),
      box(-3,46,24,1,1,1,"iv"),box(3,46,24,1,1,1,"iv"));
    for(const x of [-53,-17,17,53])p.push(rod(x,41,6,x,41,34,1.2,"wood"));
    return p;
  }
  const fort=gonbei();
  const tanadaClub=[box(0,0,3,42,27,3,"ash"),box(0,0,19,39,24,16,"iv"),
    box(0,24,9,42,9,2,"wood"),box(0,31,6,44,4,2,"tan"),
    box(0,0,37,45,29,3,"ink"),box(0,0,40,36,23,2,"slate"),
    box(0,30,25,14,2,13,"deep"),box(0,35,35,27,4,3,"red"),
    box(0,36,36,23,1,2,"iv"),box(-32,28,21,6,1,8,"sea"),
    box(32,28,21,6,1,8,"sea"),box(-40,-3,20,1,7,9,"sea"),
    box(40,-3,20,1,7,9,"sea"),box(0,-24,19,8,1,9,"sea")];
  for(const x of [-38,-15,15,38])tanadaClub.push(rod(x,29,3,x,29,34,1.6,"wood"));
  const broadleaf=[rod(-15,0,0,-19,2,37,3,"wood"),rod(15,-7,0,20,-8,31,2.8,"wood"),
    oval(-25,4,42,24,20,14,"moss"),oval(20,-8,39,20,18,13,"lime"),
    oval(0,9,52,19,16,10,"moss")];
  const oak=[rod(0,0,0,6,0,41,4,"wood"),rod(5,0,28,-29,8,47,2,"wood"),
    rod(6,0,31,29,-8,49,2,"wood"),oval(-32,8,53,24,17,12,"moss"),
    oval(31,-8,55,25,18,13,"lime"),oval(6,6,63,24,17,12,"moss")];
  const cedar=[rod(0,0,0,0,0,59,2.8,"wood"),oval(0,0,34,15,14,26,"moss"),
    oval(-3,3,50,12,12,19,"lime")];
  const ridgeThicket=[rod(-25,3,0,-30,3,33,2,"wood"),rod(0,-7,0,2,-7,45,3,"wood"),
    rod(23,9,0,29,9,30,2,"wood"),oval(-31,5,39,19,14,10,"lime"),
    oval(1,-7,51,20,18,14,"moss"),oval(30,9,36,20,14,12,"lime")];
  const edgeFlowers=[oval(-23,2,4,21,12,4,"moss"),oval(16,-3,5,19,11,4,"lime"),
    rod(-29,-3,0,-32,-3,16,1,"moss"),oval(-32,-3,17,5,4,2,"gold"),
    rod(-12,8,0,-8,8,20,1,"lime"),oval(-8,8,21,4,4,2,"iv"),
    rod(14,-7,0,17,-7,18,1,"moss"),oval(17,-7,19,5,5,2,"sun"),
    rod(27,6,0,30,6,15,1,"lime"),oval(30,6,16,4,4,2,"iv")];
  const fieldBoard=[box(0,0,2,10,7,2,"ash"),rod(0,0,2,0,0,30,2,"wood"),
    box(0,2,31,28,3,11,"wood"),box(0,5,31,24,1,7,"iv"),
    box(-5,6,31,5,1,2,"moss"),box(6,6,31,5,1,2,"sea")];
  const overlookBench=[box(0,0,6,24,6,2,"wood"),box(0,-6,16,24,2,8,"wood"),
    rod(-20,0,0,-20,0,9,1.5,"steel"),rod(20,0,0,20,0,9,1.5,"steel")];
  const terraceMarker=[rod(0,0,0,0,0,26,1.5,"wood"),box(0,0,27,14,4,5,"wood"),
    box(0,4,28,10,1,2,"iv")];
  registerRegionalField(withJapanFortEntrance({country:"chiba",id:52,key:"kamogawa",place:"鴨川市",
    name:"大山千枚田と棚田カフェごんべい",site:"鴨川市平塚・大山千枚田",
    landmark:"土の畦が曲線を描く天水田、展望広場、移築した古民家カフェ",
    description:"展望広場から見下ろす大山千枚田では、大小さまざまな田が斜面に沿って重なります。春は雨水をためた田が空を映し、丘の上には棚田倶楽部と古民家カフェがあります。",
    sources:[["鴨川市｜大山千枚田の展望広場と375枚の棚田","https://www.city.kamogawa.lg.jp/site/kamogawa-kanko/821.html"],
      ["千葉県観光｜急斜面の棚田と春の水面","https://maruchiba.jp/spot/detail_10374.html"],
      ["農林水産省｜大山千枚田の土羽と棚田カフェ","https://www.maff.go.jp/j/nousin/tanada/attach/pdf/nintei-28.pdf#page=1"],
      ["大山千枚田保存会｜375枚の天水田と交流施設","https://senmaida.com/the-oyama-senmaida-hozonkai/"],
      ["棚田カフェごんべい｜移築古民家の縁側と客室","https://tanada-gonbei.com/"]],
    terrain,fort,fortScale,
    build(art,{renderer,model,sceneryFrame}){
      const ground=terrain.build(renderer,art.camera),scene=createFieldScenery(ground,sceneryFrame,colors.meadow,art.camera.pitch);
      const volume=renderer.sculpt(fort.join(";"),1,1,{radius:81,height:59}),sprite=document.createElement("canvas");
      renderer.drawStack(sprite,volume,heading);
      for(const [name,shape] of [["棚田倶楽部",tanadaClub],["里山の広葉樹",broadleaf],
        ["山裾の樫",oak],["尾根の杉",cedar],["斜面の雑木",ridgeThicket],
        ["畦の草花",edgeFlowers],["棚田案内板",fieldBoard],["展望腰掛",overlookBench],
        ["畦札",terraceMarker]])model(name,shape);
      const put=(name,u,v,s=1,a=heading)=>scene.place(name,u,v,s,a);
      put("棚田倶楽部",537,-423,1.22,heading+90);
      put("棚田案内板",346,-258,1.05,heading+11);
      put("展望腰掛",243,246,.85,heading+90);
      put("展望腰掛",1090,204,.98,heading-90);
      put("畦の草花",210,-337,.81,heading+12);
      put("畦の草花",798,-333,.92,heading-19);
      put("畦札",472,286,1.01,heading);
      put("里山の広葉樹",151,-465,1.33,heading+8);
      put("山裾の樫",310,-493,1.16,heading-17);
      put("尾根の杉",705,-513,1.33,heading+6);
      put("斜面の雑木",877,-483,1.3,heading+19);
      put("山裾の樫",1118,-494,1.22,heading+14);
      put("里山の広葉樹",1295,-441,1.09,heading-13);
      return {...scene,terrain:ground,name:this.name,description:this.description,hasMotion:true,
        drawEnemyFort(ctx,x,y,scale){
          const size=scale*fortScale,frame=ctx.fortCut?document.createElement("canvas"):sprite;
          if(ctx.fortCut){
            renderer.drawStack(frame,volume,heading,{removeBottom:Math.floor(volume.count*ctx.fortCut.progress)});
            ctx.fortCut.stamped=true;
          }
          ctx.drawImage(frame,Math.round(x-volume.frameHalf*size),Math.round(y-volume.floor*size),
            Math.round(frame.width*size),Math.round(frame.height*size));
        },
        paintMotion(ctx,view,time){
          if(time==null)return;
          const mask=ground.waterMask(ctx,view),dot=fieldSeaPixel(view,mask);
          if(!riceCells.has(view)){
            const cells=[],step=3.5*view.scale;
            for(let row=0;row*step<view.height;row++)for(let col=0;col*step<view.width;col++){
              const x=(Math.round(col*step)+Math.round((col+1)*step))>>1;
              const y=(Math.round(row*step)+Math.round((row+1)*step))>>1;
              if(mask[y*view.width+x])cells.push([x,y]);
            }
            riceCells.set(view,cells);
          }
          ctx.save();ctx.fillStyle="#d5e8d4";ctx.globalAlpha=.59;
          for(const [x,y] of riceCells.get(view)){
            const breeze=Math.sin(x*.125+y*.092-time*2.6+Math.sin(y/31)*.65);
            const glimmer=Math.cos(x*.091-y*.074+time*.73);
            if(breeze>.67&&glimmer>-.2)dot(ctx,x,y);
          }
          ctx.restore();
        }};
    }},59*fortScale));
})();
