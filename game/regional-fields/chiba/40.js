"use strict";

(() => {
  const {box,oval,rod,taper}=fieldShapes,heading=battleArt.camera.heading,fortScale=.85;
  function insectDome(){
    const p=[
      oval(0,-3,1,47,33,1,"tan"),
      rod(-23,-17,1,-21,-17,34,3.5,"wood"),rod(-21,-17,27,-32,-17,38,1.4,"wood"),
      oval(-30,-18,37,10,8,7,"moss"),oval(-18,-15,42,12,9,8,"moss"),
      rod(20,-22,1,18,-22,35,4,"wood"),rod(18,-22,29,31,-23,39,1.5,"wood"),
      oval(11,-23,39,12,9,8,"moss"),oval(29,-24,41,11,8,7,"moss"),
      rod(-7,-6,1,-5,-6,27,3,"wood"),oval(-10,-7,31,9,7,6,"moss"),
      oval(2,-8,34,8,7,6,"lime"),
      box(0,39,1,21,7,1,"ash"),box(0,40,9,10,1,15,"deep"),
      box(-16,38,17,4,5,17,"moss"),box(16,38,17,4,5,17,"moss"),
      rod(-16,38,34,-14,38,41,3.5,"lime"),
      rod(-14,38,41,-8,38,46,3.5,"moss"),
      rod(-8,38,46,8,38,46,3.5,"lime"),
      rod(8,38,46,14,38,41,3.5,"moss"),
      rod(14,38,41,16,38,34,3.5,"lime"),
      oval(0,49,50,12,2,4,"gold"),
      box(-15,42,15,2,1,5,"sky"),box(15,42,17,2,1,6,"red"),
      rod(-11,43,29,11,43,29,1.1,"sky"),
      rod(0,43,4,0,43,29,1.1,"lime"),
      rod(-12,41,4,-12,41,31,1.3,"lime"),rod(12,41,4,12,41,31,1.3,"lime")];
    // 細い線を交差させ、木立が見える網の天井と側面にする。
    const roofHeight=(x,y)=>47+Math.abs(x)*.29+Math.abs(y)*.11;
    for(const y of [-29,-17,-3,12,26]){
      for(const [a,b] of [[-46,-24],[-24,0],[0,24],[24,46]]){
        p.push(rod(a,y,roofHeight(a,y),b,y,roofHeight(b,y),.85,y===-29||y===26?"sea":"sky"));
      }
    }
    for(const x of [-46,-31,-16,0,17,32,46]){
      for(const [a,b] of [[-29,-3],[-3,26]]){
        p.push(rod(x,a,roofHeight(x,a),x,b,roofHeight(x,b),.7,"sea"));
      }
    }
    for(const y of [-29,26]){
      for(const x of [-46,-30,-16,17,31,46]){
        if(y===26&&Math.abs(x)<20)continue;
        p.push(rod(x,y,3,x,y,roofHeight(x,y),.65,"sea"));
      }
      for(const z of [14,28,43]){
        p.push(rod(-46,y,z,-19,y,z,.65,"sea"),rod(19,y,z,46,y,z,.65,"sea"));
        if(y===-29)p.push(rod(-19,y,z,19,y,z,.65,"sea"));
      }
    }
    for(const x of [-46,46]){
      for(const y of [-29,-14,1,13,26])p.push(rod(x,y,3,x,y,roofHeight(x,y),.65,"sea"));
      for(const z of [13,27,41])p.push(rod(x,-29,z,x,26,z,.65,"sea"));
    }
    for(const [x,y] of [[-46,-29],[46,-29],[-46,26],[46,26]]){
      p.push(rod(x,y,0,x,y,roofHeight(x,y)+3,2.6,"steel"));
      p.push(oval(x,y,roofHeight(x,y)+4,3,3,2,"iv"));
    }
    p.push(rod(-46,-29,roofHeight(-46,-29),-46,26,roofHeight(-46,26),1.15,"steel"),
      rod(46,-29,roofHeight(46,-29),46,26,roofHeight(46,26),1.15,"steel"));
    return p;
  }
  const colors={walk:"#b5b5a5",joint:"#969f8d",plaza:"#c8c6b7",lawn:"#99b07f",
    grass:"#8fa874",shade:"#779366",slope:"#6d8964",grove:"#5d7d5c",
    trail:"#aea78e",bank:"#b0a999",pebble:"#a39f94",mud:"#8f9a8c",
    shore:"#8c9d9b",crest:"#b7ae91",riprap:"#939b91",drain:"#7b9187",sea:"#5d9aab",deepSea:"#4b899e",glint:"#a5c6c7"};
  const wet=new Set(["sea","deepSea","glint"]),{noise}=createFieldTerrainGrid();
  function sample(u,v){
    const n=noise(u/91,v/84),f=noise(u/19,v/21);
    const inlet=Math.exp(-(((u-560)/190)**2));
    const shore=370-55*inlet+31*Math.sin(u/191)+14*Math.sin(u/47)+(noise(u/34,2)-.5)*14;
    let z=0,material=n>.5?"grass":"lawn";
    if(v< -224){const d=-224-v;
      z=3.5*Math.min(6,Math.floor(d/49)+1);
      material=n>.58?"grove":n>.27?"slope":"shade";
      if(d<22)material="crest";
    }
    if(v>202&&v<shore){const d=v-202;
      z=-3.5*Math.min(5,Math.floor(d/47)+1);
      material=d<31?"crest":d<93?f>.5?"riprap":"bank":
        n>.55?"shade":"slope";
    }
    if(v>=shore-29&&v<shore){z=-14;
      material=f>.48?"riprap":"pebble";
    }
    if(v>=shore){const d=v-shore;
      z=-3.5*Math.min(9,Math.floor(d/29)+5);
      material=d<16?"shore":d<33?"mud":
        f>.77?"glint":n>.53?"sea":"deepSea";
    }
    const center=9*Math.sin(u/153)+5*Math.sin(u/51);
    if(Math.abs(v-center)<42){z=0;material=Math.abs(v-center)<34?"crest":"joint";}
    if(u<165&&Math.abs(v)<109){z=0;material="plaza";}
    if(Math.abs(u-375)<18&&v>0&&v<356){z=v>270?-10.5:v>202?-3.5:0;material="trail";}
    if(Math.abs(u-320)<17&&v<0&&v>-327){z=v<-290?10.5:v<-246?7:v<-224?3.5:0;material="trail";}
    if(Math.abs(u-780)<19&&v<0&&v>-351){z=v<-290?10.5:v<-246?7:v<-224?3.5:0;material="trail";}
    if(u>286&&u<917){const hillPath=-315+19*Math.sin(u/128);
      if(Math.abs(v-hillPath)<17){z=10.5;material="trail";}
      const shorePath=Math.max(222,shore-115+9*Math.sin(u/68));
      if(Math.abs(v-shorePath)<16){z=-7;material="trail";}}
    if(Math.abs(u-890)<17&&v>0&&v<250){z=v>202?-3.5:0;material="trail";}
    if(u>321&&u<426&&v>315&&v<383){z=-10.5;material="plaza";}
    if(u>721&&u<839&&v< -290&&v> -384){z=10.5;material="plaza";}
    return {z,material};
  }
  const terrain={base:"land",color:colors.lawn,colors,sample,features:[],
    walkableMaterials:new Set(["walk","joint","plaza","lawn","grass","shade","slope","grove","trail","bank","pebble","mud","shore","crest","riprap","drain"]),
    isWater:(u,v)=>wet.has(sample(u,v).material),
    build(renderer,camera){return bakeRegionalSurface(renderer,camera,this,412,22,[.7,.81,.92,1,1.09,1.18,1.26],wet,"sea");}};
  const fort=insectDome(),waveCells=new WeakMap();
  registerRegionalField(withJapanFortEntrance({country:"chiba",id:40,key:"nagara",place:"長柄町",
    name:"長柄ダムの桜と昆虫ドーム",site:"長柄町山之郷・長柄ダムと都市農村交流センター",
    landmark:"木立の中に立つ都市農村交流センターの昆虫ドーム",
    description:"長柄ダムの市津湖に沿って遊歩道を歩くと、春は桜並木が続きます。湖畔の都市農村交流センターには昆虫ドームもあります。",
    sources:[
      ["千葉県観光｜市津湖の周遊道と桜・交流センター","https://maruchiba.jp/spot/detail_10283.html"],
      ["長柄町｜長柄ダムと湖畔の遊歩道・桜","https://www.town.nagara.chiba.jp/greentourism/nogyo/camp.html"],
      ["長柄町｜都市農村交流センターと昆虫ドーム","https://www.town.nagara.chiba.jp/uploaded/attachment/1429.pdf#page=4"],
      ["長柄町｜アースダムと丘陵の地形","https://www.town.nagara.chiba.jp/soshiki/1/74.html"]],
    terrain,fort,fortScale,
    build(art,{renderer,model,sceneryFrame}){
      const ground=terrain.build(renderer,art.camera),scene=createFieldScenery(ground,sceneryFrame,terrain.color,art.camera.pitch);
      const volume=renderer.sculpt(fort.join(";"),1,1,{radius:63,height:73}),sprite=document.createElement("canvas");
      renderer.drawStack(sprite,volume,heading);
      model("桜の水辺観察台",[box(0,0,2,25,13,2,"tan"),rod(-22,-11,2,-22,-11,16,1.5,"wood"),
        rod(22,-11,2,22,-11,16,1.5,"wood"),rod(-22,-11,15,22,-11,15,1,"wood"),
        box(0,1,5,12,7,1,"ash")]);
      model("交流センター受付棟",[box(0,0,2,34,22,2,"ash"),
        box(0,0,13,32,20,11,"iv"),
        box(0,-15,27,36,10,2,"wood"),box(0,-8,30,36,9,2,"tea"),
        box(0,-1,33,36,9,2,"tea"),box(0,6,30,36,9,2,"wood"),
        box(0,14,27,36,9,2,"tea"),
        rod(-36,-1,34,36,-1,34,1.4,"wood"),
        box(0,20,10,8,1,9,"deep"),box(-14,20,12,5,1,7,"sky"),
        box(14,20,12,5,1,7,"sky"),box(0,24,19,15,7,1.5,"steel"),
        rod(-14,28,2,-14,28,18,1.2,"steel"),rod(14,28,2,14,28,18,1.2,"steel")]);
      model("湖畔の案内板",[box(0,0,2,10,8,2,"ash"),rod(0,0,2,0,0,24,2,"wood"),
        box(0,0,29,21,3,9,"tan"),box(0,2,29,16,1,5,"iv")]);
      model("丘の斜幹古桜",[
        rod(0,0,0,6,1,21,4.5,"wood"),rod(6,1,21,-22,-1,39,2.1,"wood"),
        rod(-22,-1,39,-35,-5,34,1.3,"wood"),rod(6,1,22,27,3,31,2.1,"wood"),
        rod(27,3,31,35,6,39,1.1,"wood"),
        oval(-34,-5,36,9,7,5,"pink"),oval(-21,-2,43,10,7,5,"iv"),
        oval(-5,0,46,10,6,4,"pink"),oval(26,4,33,10,7,5,"iv"),
        oval(37,6,41,6,5,4,"pink"),oval(-30,9,3,6,4,2,"pink")]);
      model("桜の枝門",[
        rod(-25,0,0,-27,0,34,3.6,"wood"),rod(24,0,0,22,0,28,3.1,"wood"),
        rod(-27,0,34,-6,0,46,1.8,"wood"),rod(22,0,28,7,0,43,1.6,"wood"),
        rod(-6,0,46,7,0,43,1.2,"wood"),
        oval(-32,1,37,10,7,6,"iv"),oval(-15,-1,45,10,7,5,"pink"),
        oval(4,0,48,9,6,5,"iv"),oval(22,0,39,9,7,5,"pink"),
        oval(31,1,31,6,5,4,"iv"),oval(-18,9,3,5,4,2,"pink")]);
      model("丘の枝垂れ桜",[
        rod(0,0,0,-4,0,39,3.8,"wood"),rod(-4,0,34,-25,2,43,1.5,"wood"),
        rod(-4,0,36,22,-3,44,1.5,"wood"),oval(0,-1,48,21,9,5,"pink"),
        oval(-25,2,44,8,6,5,"iv"),oval(22,-3,45,8,6,5,"pink"),
        rod(-29,2,43,-31,2,18,1.1,"pink"),rod(-19,2,47,-18,2,13,1.2,"iv"),
        rod(-7,0,51,-6,0,21,1.3,"pink"),rod(10,-2,49,12,-2,17,1.2,"iv"),
        rod(27,-3,44,29,-3,21,1.1,"pink")]);
      model("岩ぎわの八重桜",[
        box(-18,7,2,9,7,3,"ash"),box(2,10,2,13,6,4,"tan"),
        box(21,8,2,8,5,3,"ash"),rod(1,-3,1,-5,-3,26,4.1,"wood"),
        rod(-5,-3,25,-26,-2,36,1.7,"wood"),rod(-3,-3,24,18,-2,38,1.7,"wood"),
        oval(-27,-2,37,11,8,6,"red"),oval(-10,-2,42,12,8,6,"pink"),
        oval(14,-2,42,11,8,6,"iv"),oval(30,-1,38,9,6,5,"pink")]);
      model("岸の花筏と根",[
        rod(-8,0,1,-26,8,1,1.6,"wood"),rod(-8,0,1,11,12,1,1.7,"wood"),
        rod(-8,0,1,-5,0,33,3.3,"wood"),rod(-5,0,28,23,-2,38,1.6,"wood"),
        oval(24,-2,39,10,7,5,"iv"),oval(7,-2,43,9,7,5,"pink"),
        oval(-13,0,36,9,6,5,"pink"),oval(-28,7,4,6,4,2,"iv"),
        oval(19,13,2,7,4,2,"pink"),oval(31,12,2,5,4,2,"iv")]);
      model("斜面の芽吹き山桜",[
        rod(-3,0,0,3,0,25,3.2,"wood"),rod(3,0,25,-25,2,35,1.5,"wood"),
        rod(3,0,26,19,-3,39,1.5,"wood"),rod(3,0,29,5,1,45,1.2,"wood"),
        oval(-24,2,38,10,7,5,"lime"),oval(-6,1,45,9,7,5,"iv"),
        oval(14,-3,41,9,7,5,"pink"),oval(27,-3,35,6,5,4,"lime"),
        oval(-29,9,2,5,4,2,"pink")]);
      model("薄紅の里桜と花道",[
        box(0,12,1,31,5,1,"tan"),rod(3,-6,0,-2,-6,31,3.6,"wood"),
        rod(-2,-6,28,-26,-8,40,1.7,"wood"),rod(-1,-6,31,20,-6,35,1.6,"wood"),
        oval(-28,-8,42,9,7,5,"pink"),oval(-12,-7,45,12,8,5,"iv"),
        oval(8,-6,42,10,7,5,"pink"),oval(22,-6,36,8,6,5,"iv"),
        oval(-16,14,2,5,3,2,"pink"),oval(19,15,2,6,3,2,"iv")]);
      model("丘の三本若桜",[
        rod(-27,0,0,-29,0,24,2.4,"wood"),rod(-1,1,0,4,1,32,2.7,"wood"),
        rod(25,-3,0,22,-3,21,2.2,"wood"),rod(4,1,24,15,2,30,1.1,"wood"),
        oval(-30,0,25,8,6,5,"iv"),oval(-18,0,30,7,5,4,"pink"),
        oval(2,1,35,9,7,5,"pink"),oval(17,2,31,7,5,4,"iv"),
        oval(22,-3,23,7,5,4,"pink"),oval(31,-3,19,5,4,3,"iv")]);
      model("湖岸のヨシと護岸",[
        box(-23,8,2,9,6,3,"tan"),box(2,10,2,12,5,3,"ash"),
        box(23,8,2,7,6,3,"tan"),rod(-29,-4,0,-30,-4,25,1.2,"moss"),
        rod(-18,-2,0,-15,-2,30,1.3,"lime"),rod(-4,-5,0,-3,-5,22,1.1,"moss"),
        rod(12,-3,0,14,-3,27,1.2,"lime"),rod(26,-4,0,27,-4,21,1.1,"moss"),
        oval(-15,-2,31,3,2,4,"tea")]);
      model("里山の丸太ベンチ",[
        rod(-27,0,4,27,0,4,3.5,"wood"),rod(-22,-7,0,-22,-7,6,1.5,"wood"),
        rod(22,-7,0,22,-7,6,1.5,"wood"),oval(-29,0,4,4,4,4,"tea"),
        oval(29,0,4,4,4,4,"tea")]);
      model("クヌギと下草",[
        rod(-2,0,0,0,0,41,5,"wood"),rod(0,0,28,-28,3,38,1.7,"wood"),
        rod(0,0,31,22,-4,46,1.9,"wood"),
        taper(-27,3,42,12,15,1,.68,"moss"),taper(-6,1,49,14,16,1,.7,"lime"),
        taper(22,-4,49,13,17,1,.7,"moss"),oval(-25,12,5,10,7,4,"lime")]);
      model("堤の石積み水路",[
        box(-25,0,2,9,8,4,"ash"),box(-8,4,3,11,7,5,"tan"),
        box(10,8,2,10,8,4,"ash"),box(27,13,2,7,6,3,"tan"),
        rod(-32,-8,1,29,20,1,1.4,"steel"),oval(-13,-6,6,8,6,4,"moss"),
        oval(24,2,5,9,6,4,"lime")]);
      model("堤の巡視柵",[
        rod(-33,0,0,-33,0,21,1.5,"wood"),rod(-8,2,0,-8,2,19,1.5,"wood"),
        rod(17,4,0,17,4,18,1.5,"wood"),rod(33,6,0,33,6,20,1.5,"wood"),
        rod(-33,0,18,33,6,17,1.5,"wood"),rod(-34,0,8,33,6,8,1,"wood"),
        oval(-24,-8,4,8,6,3,"moss"),oval(9,-7,4,10,6,3,"lime")]);
      model("斜面の山桜",[
        rod(-3,0,0,1,0,35,3.8,"wood"),rod(1,0,27,-28,3,33,1.7,"wood"),
        rod(1,0,28,23,-3,44,1.8,"wood"),
        taper(-27,3,36,12,12,1,.65,"lime"),oval(-18,3,38,9,6,5,"pink"),
        oval(7,0,47,11,7,5,"iv"),oval(24,-3,46,9,7,5,"pink"),
        oval(-29,11,5,8,6,3,"moss")]);
      model("堤の見晴らし桜",[
        rod(-25,12,5,18,12,5,3,"wood"),rod(-20,7,0,-20,7,8,1.5,"wood"),
        rod(15,7,0,15,7,8,1.5,"wood"),
        rod(17,-7,0,11,-7,29,3.7,"wood"),rod(11,-7,26,-20,-4,39,1.7,"wood"),
        rod(11,-7,26,33,-9,35,1.5,"wood"),
        oval(-21,-4,40,11,8,5,"iv"),oval(4,-5,43,10,7,5,"pink"),
        oval(30,-9,37,9,7,5,"iv")]);
      model("尾根の二本桜",[
        rod(-19,0,0,-23,0,37,3.1,"wood"),rod(19,-3,0,17,-3,28,2.8,"wood"),
        rod(-23,0,29,-35,2,42,1.4,"wood"),rod(17,-3,20,32,-4,35,1.2,"wood"),
        oval(-35,2,43,8,6,5,"pink"),oval(-17,0,42,10,7,6,"iv"),
        oval(3,-1,37,8,6,5,"pink"),oval(30,-4,37,7,5,4,"iv"),
        oval(17,-3,29,8,6,5,"pink")]);
      model("花びらとススキ",[
        rod(-28,-2,0,-28,-2,23,1.1,"moss"),rod(-14,3,0,-12,3,28,1,"lime"),
        oval(-12,3,29,3,2,4,"tea"),rod(5,-3,0,8,-3,22,1.1,"moss"),
        rod(23,2,0,23,2,25,1,"lime"),oval(23,2,26,3,2,4,"iv"),
        oval(-21,12,1,6,4,2,"pink"),oval(6,11,1,5,3,2,"iv")]);
      scene.place("桜の水辺観察台",375,350,1.12,heading-90);
      scene.place("交流センター受付棟",780,-335,1.1,heading+90);
      scene.place("湖畔の案内板",640,-361,1.05,heading-90);
      scene.place("丘の斜幹古桜",209,-383,1.47,heading+23);
      scene.place("桜の枝門",475,-401,1.5,heading-9);
      scene.place("丘の枝垂れ桜",767,-433,1.45,heading+11);
      scene.place("岩ぎわの八重桜",977,-360,1.48,heading-17);
      scene.place("岸の花筏と根",1127,280,1.46,heading+7);
      scene.place("斜面の芽吹き山桜",360,-451,1.43,heading-12);
      scene.place("薄紅の里桜と花道",660,-430,1.46,heading+7);
      scene.place("丘の三本若桜",890,-370,1.45,heading-18);
      scene.place("湖岸のヨシと護岸",597,285,1.15,heading+13);
      scene.place("里山の丸太ベンチ",540,-367,1.15,heading+90);
      scene.place("クヌギと下草",1060,-420,1.47,heading-22);
      scene.place("堤の石積み水路",1005,275,1.43,heading-16);
      scene.place("堤の巡視柵",1091,245,1.45,heading+22);
      scene.place("斜面の山桜",278,-405,1.48,heading+15);
      scene.place("堤の見晴らし桜",581,-430,1.49,heading-12);
      scene.place("尾根の二本桜",906,-470,1.46,heading+9);
      scene.place("花びらとススキ",121,-354,1.36,heading-17);
      return {...scene,terrain:ground,name:this.name,description:this.description,hasMotion:true,
        drawEnemyFort(ctx,x,y,scale){
          const size=scale*fortScale,frame=ctx.fortCut?document.createElement("canvas"):sprite;
          if(ctx.fortCut){renderer.drawStack(frame,volume,heading,{removeBottom:Math.floor(volume.count*ctx.fortCut.progress)});ctx.fortCut.stamped=true;}
          ctx.drawImage(frame,Math.round(x-volume.frameHalf*size),Math.round(y-volume.floor*size),Math.round(frame.width*size),Math.round(frame.height*size));
        },
        paintMotion(ctx,view,t){
          if(t==null)return;
          const mask=ground.waterMask(ctx,view),dot=fieldSeaPixel(view,mask);
          if(!waveCells.has(view)){
            const cells=[],step=3.5*view.scale;
            for(let row=0;row*step<view.height;row++)for(let col=0;col*step<view.width;col++){
              const x=(Math.round(col*step)+Math.round((col+1)*step))>>1;
              const y=(Math.round(row*step)+Math.round((row+1)*step))>>1;
              if(mask[y*view.width+x])cells.push([x,y]);
            }
            waveCells.set(view,cells);
          }
          ctx.save();ctx.fillStyle="rgba(225,247,241,.42)";
          for(const [x,y] of waveCells.get(view)){
            const wave=y*.082-x*.009-t*2.5+Math.sin(x*.026)*.25;
            if(Math.sin(wave)>.91&&Math.cos(x*.082+y*.031-t*.48)>-.36)dot(ctx,x,y);
          }
          ctx.restore();
        }};
    }},49*fortScale));
})();
