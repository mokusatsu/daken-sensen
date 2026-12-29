"use strict";

(() => {
  const {box,oval,rod,taper}=fieldShapes,heading=battleArt.camera.heading,fortScale=1.37;
  function hayashiHouse(){
    const p=[box(0,-7,2,43,25,2,"ash"),box(0,-7,13,40,22,11,"iv"),
      box(29,-19,3,18,15,3,"ash"),box(29,-19,13,16,13,10,"wood"),
      box(0,20,4,44,7,2,"tan"),box(0,27,3,48,3,1,"wood"),
      box(0,16,15,13,1,11,"deep"),box(-10,16,15,4,1,11,"iv"),
      box(10,16,15,4,1,11,"iv"),box(-24,16,15,4,1,10,"iv"),
      box(24,16,15,4,1,10,"iv"),
      box(0,-7,26,48,30,4,"wood"),taper(0,-7,27,18,43,7,.64,"gold"),
      rod(-29,-7,44,29,-7,44,2,"tea"),rod(-36,12,32,0,12,45,1.3,"tea"),
      rod(0,12,45,36,12,32,1.3,"tea"),
      box(-33,10,24,22,17,3,"wood"),taper(-33,10,25,15,20,3,.7,"gold"),
      rod(-45,10,39,-23,10,39,1.3,"tea"),
      rod(-45,20,28,0,20,44,1.4,"tan"),rod(0,20,44,45,20,28,1.4,"tan"),
      rod(-43,-31,29,0,-31,44,1.1,"tan"),rod(0,-31,44,43,-31,29,1.1,"tan")];
    for(const x of [-35,-22,22,35])p.push(rod(x,23,2,x,23,24,1.5,"wood"));
    for(const y of [-24,-10,4])p.push(box(-40,y,15,1,4,9,"iv"));
    p.push(box(41,-17,16,1,5,9,"iv"),box(29,-3,13,7,1,10,"deep"),
      box(29,0,3,9,3,1,"tan"));
    return p;
  }
  const colors={walk:"#b8ae8e",border:"#a0977c",court:"#bbad91",garden:"#8ca36d",
    grass:"#8eaa70",clover:"#9eb17d",mound:"#7e9a69",grove:"#66855e",
    bank:"#a4a176",bund:"#b8a978",stubble:"#aeb87d",rice:"#8ba96d",
    paddy:"#6fa49a",paddyDark:"#5c918c",ditch:"#5d8d8b",stone:"#b9b8a5"};
  const wet=new Set(["paddy","paddyDark","ditch"]),{noise}=createFieldTerrainGrid();
  const uCuts=[-30,161,358,579,812,1038,1300],vCuts=[205,330,463,620];
  function distanceToCut(value,cuts){return Math.min(...cuts.map(c=>Math.abs(value-c)));}
  function sample(u,v){
    const n=noise(u/73,v/88),fine=noise(u/17,v/19);
    let z=0,material=n>.53?"grass":"clover";
    if(v<-205){z=3.5*Math.min(3,Math.floor((-v-205)/76)+1);material=n>.5?"grove":"mound";}
    if(v>205){
      const edge=distanceToCut(u,uCuts)<12||distanceToCut(v,vCuts)<11;
      const col=uCuts.findIndex(c=>c>u),row=vCuts.findIndex(c=>c>v);
      z=edge?0:-3.5;
      material=edge?"bund":col===2||row===2?fine>.68?"stubble":"rice":
        fine>.78?"rice":fine>.56?"paddyDark":"paddy";
      if(v>598)material=n>.48?"bank":"rice";
    }
    if(v>247&&v<263&&u>210){z=-7;material="ditch";}
    const center=8*Math.sin(u/142)+4*Math.sin(u/49);
    if(Math.abs(v-center)<39){z=0;material=Math.abs(v-center)<32?"walk":"border";}
    if(u<153&&Math.abs(v)<108){z=0;material="court";}
    if(Math.abs(u-334)<18&&v<0&&v>-250){z=0;material="walk";}
    if(Math.abs(u-334)<18&&v<=-250&&v>-344){z=7;material="walk";}
    if(Math.abs(u-585)<17&&v>0&&v<265){z=0;material="walk";}
    if(u>283&&u<386&&v<-258&&v>-352){z=7;material="court";}
    if(u>327&&u<443&&Math.abs(v-(-294-.66*(u-327)))<19){z=7;material="walk";}
    if(u>393&&u<481&&v<-340&&v>-430){z=7;material="court";}
    if(u>531&&u<641&&v>231&&v<315){z=0;material="court";}
    return {z,material};
  }
  const terrain={base:"land",color:colors.grass,colors,sample,features:[],
    walkableMaterials:new Set(["walk","border","court","garden","grass","clover","mound","grove","bank","bund","stubble","rice","stone"]),
    isWater:(u,v)=>wet.has(sample(u,v).material),
    build(renderer,camera){return bakeRegionalSurface(renderer,camera,this,410,22,[.7,.81,.92,1,1.09,1.18,1.26],wet,"paddy");}};
  const fort=hayashiHouse(),waterPixels=new WeakMap();
  registerRegionalField(withJapanFortEntrance({country:"chiba",id:28,key:"asahi",place:"旭市",
    name:"大原幽学の旧林家と水田",site:"旭市長部・大原幽学遺跡史跡公園",
    landmark:"茅葺きの母屋と書院が連なる旧林家住宅",
    description:"旧林家住宅の茅葺き屋根を見ながら園路を歩くと、銅板葺きの大原幽学旧宅と白壁の記念館が見えます。椿の植えられた丘の先には、幽学が整えた水田が続きます。",
    sources:[
      ["千葉県｜旧林家住宅の茅葺き母屋と書院","https://www.pref.chiba.lg.jp/kyouiku/bunkazai/bunkazai/p111-031.html"],
      ["千葉県｜方形の水田区画と用水路","https://www.pref.chiba.lg.jp/kyouiku/bunkazai/bunkazai/n411-018.html"],
      ["旭市｜旧宅の銅板屋根と下屋","https://www.city.asahi.lg.jp/uploaded/attachment/12087.pdf#page=5"],
      ["旭市｜記念館の外観と建物概要","https://www.city.asahi.lg.jp/uploaded/attachment/3321.pdf#page=3"],
      ["旭市｜史跡公園と椿の植栽","https://www.city.asahi.lg.jp/soshiki/14/2404.html"]],
    terrain,fort,fortScale,
    build(art,{renderer,model,sceneryFrame}){
      const ground=terrain.build(renderer,art.camera),scene=createFieldScenery(ground,sceneryFrame,terrain.color,art.camera.pitch);
      const volume=renderer.sculpt(fort.join(";"),1,1,{radius:70,height:52}),sprite=document.createElement("canvas");
      renderer.drawStack(sprite,volume,heading);
      model("椿の母樹",[rod(0,0,0,0,0,35,3,"wood"),oval(-13,0,28,16,14,13,"moss"),
        oval(13,3,31,16,15,12,"lime"),oval(0,-5,42,15,13,7,"moss"),
        oval(-15,5,28,3,3,2,"pink"),oval(13,10,34,3,3,2,"pink")]);
      model("椿の生け垣",[oval(-21,0,8,12,10,8,"moss"),oval(-3,2,12,16,12,10,"lime"),
        oval(21,0,8,12,10,7,"moss"),oval(-18,8,12,3,3,2,"pink"),
        oval(3,9,15,3,3,2,"pink"),oval(22,5,11,3,3,2,"pink")]);
      model("大原幽学旧宅",[box(0,0,2,45,26,2,"ash"),box(0,0,11,40,20,9,"wood"),
        box(0,19,3,43,5,2,"tan"),box(0,22,8,17,1,9,"deep"),
        box(-23,20,11,2,2,14,"wood"),box(23,20,11,2,2,14,"wood"),
        box(-11,21,11,3,1,13,"wood"),box(11,21,11,3,1,13,"wood"),
        box(-17,21,12,6,1,9,"iv"),box(17,21,12,6,1,9,"iv"),
        box(0,0,19,49,31,2,"steel"),box(0,0,22,44,27,2,"moss"),
        box(0,0,25,37,22,2,"moss"),box(0,0,28,28,16,2,"moss"),
        box(0,0,31,18,6,1,"steel"),rod(-49,31,20,-18,0,32,1.1,"slate"),
        rod(49,31,20,18,0,32,1.1,"slate"),rod(-49,-31,20,-18,0,32,1,"steel"),
        rod(49,-31,20,18,0,32,1,"steel"),rod(-18,0,32,18,0,32,1.2,"slate")]);
      model("大原幽学記念館",[box(0,0,2,60,31,3,"ash"),box(0,-2,13,54,27,11,"iv"),
        box(0,-4,26,52,23,12,"iv"),box(0,13,23,56,2,2,"slate"),
        box(-17,26,16,9,1,18,"ash"),box(17,26,16,9,1,18,"ash"),
        box(-17,26,16,6,2,12,"deep"),box(17,26,16,6,2,12,"deep"),
        box(0,27,13,12,1,17,"deep"),box(-8,27,13,2,2,17,"iv"),
        box(8,27,13,2,2,17,"iv"),box(0,27,26,23,3,3,"iv"),
        box(-56,-15,16,2,7,9,"deep"),box(-56,8,16,2,7,9,"deep"),
        box(56,-15,16,2,7,9,"deep"),box(56,8,16,2,7,9,"deep"),
        box(-54,-14,30,2,6,6,"deep"),box(-54,7,30,2,6,6,"deep"),
        box(54,-14,30,2,6,6,"deep"),box(54,7,30,2,6,6,"deep"),
        rod(-59,-4,7,-59,-4,34,1,"iv"),rod(59,-4,7,59,-4,34,1,"iv"),
        box(0,-4,39,61,31,3,"slate"),taper(0,-4,40,13,57,5,.7,"slate"),
        rod(-32,14,36,0,14,44,1.2,"deep"),rod(0,14,44,32,14,36,1.2,"deep"),
        box(0,20,30,23,10,5,"iv"),taper(0,20,35,9,25,4,.55,"slate"),
        box(0,32,3,25,9,2,"ash"),box(0,29,5,20,6,2,"iv"),
        rod(-13,29,2,-13,29,12,1,"ash"),rod(13,29,2,13,29,12,1,"ash")]);
      model("田の水見台",[box(0,0,2,21,10,2,"tan"),rod(-16,-6,2,-16,-6,16,1.5,"wood"),
        rod(16,-6,2,16,-6,16,1.5,"wood"),rod(-16,-6,16,16,-6,16,1,"wood"),
        box(0,0,6,12,7,1,"ash")]);
      model("稲束と畦",[oval(-19,0,3,8,8,3,"tea"),taper(-19,0,5,18,7,2,1,"gold"),
        oval(13,4,3,8,8,3,"tea"),taper(13,4,5,16,6,2,1,"lime"),
        rod(-31,-9,1,32,-9,1,1,"wood")]);
      model("水田の案内板",[rod(0,0,0,0,0,26,1.7,"wood"),box(0,0,29,17,3,9,"tan"),
        box(0,2,29,13,1,5,"iv"),box(0,-5,2,11,7,2,"ash")]);
      model("椿の若木",[rod(0,0,0,2,0,23,2,"wood"),oval(-8,1,20,12,10,9,"moss"),
        oval(10,0,23,10,9,9,"lime"),oval(1,8,25,2,2,2,"pink")]);
      model("畑際の柳",[rod(0,0,0,2,0,37,2.6,"wood"),oval(1,0,37,12,10,7,"lime"),
        rod(-4,0,36,-19,3,15,1,"moss"),rod(8,0,37,22,2,13,1,"moss")]);
      model("椿の花群",[rod(-12,0,0,-12,0,18,2,"wood"),rod(16,2,0,16,2,24,1.8,"wood"),
        oval(-14,1,20,12,11,9,"moss"),oval(16,2,26,13,12,10,"lime"),
        oval(-17,8,23,3,3,2,"pink"),oval(12,9,29,3,3,2,"pink"),
        oval(24,5,24,3,3,2,"pink")]);
      model("屋敷際の椿",[rod(0,0,0,0,0,29,2.6,"wood"),oval(-10,1,25,15,13,10,"lime"),
        oval(13,-2,27,13,12,11,"moss"),oval(0,8,35,11,9,5,"lime"),
        oval(-15,8,28,3,3,2,"pink"),oval(15,4,28,3,3,2,"pink")]);
      model("奥の茶畑と椿",[oval(-19,0,5,13,9,5,"moss"),oval(15,-1,7,15,10,6,"lime"),
        rod(0,0,0,0,0,26,2,"wood"),oval(0,0,26,12,10,9,"moss"),
        oval(-4,7,29,3,3,2,"pink")]);
      model("屋敷の古いケヤキ",[rod(0,0,0,1,0,44,3.6,"wood"),rod(0,0,29,-18,4,39,1.5,"wood"),
        oval(-16,4,39,15,13,10,"moss"),oval(17,-2,40,15,12,11,"lime"),
        oval(0,0,46,15,12,7,"moss")]);
      model("早苗の浅い田",[rod(-28,0,0,-28,0,14,1.3,"lime"),rod(-17,5,0,-19,5,19,1.3,"moss"),
        rod(-7,-4,0,-4,-4,17,1.2,"lime"),rod(5,3,0,4,3,23,1.2,"moss"),
        rod(16,-3,0,19,-3,16,1.3,"lime"),rod(28,4,0,27,4,18,1.2,"moss"),
        oval(-17,5,19,3,3,2,"lime"),oval(5,3,23,3,3,2,"lime")]);
      model("青田の密な株",[taper(-26,-4,1,22,5,1,1,"moss"),taper(-15,5,1,25,6,1,1,"lime"),
        taper(-3,-3,1,20,5,1,1,"moss"),taper(10,4,1,28,6,1,1,"lime"),
        taper(24,-5,1,24,5,1,1,"moss"),rod(-30,7,0,28,7,0,1,"wood")]);
      model("穂の出た稲列",[rod(-27,-3,0,-28,-3,30,1.3,"lime"),rod(-17,3,0,-15,3,26,1.2,"moss"),
        rod(-5,-5,0,-4,-5,33,1.2,"lime"),rod(10,4,0,12,4,28,1.2,"moss"),
        rod(25,-2,0,23,-2,31,1.2,"lime"),oval(-28,-3,31,3,2,5,"gold"),
        oval(-4,-5,34,3,2,5,"tea"),oval(23,-2,32,3,2,5,"gold")]);
      model("成長途中の稲",[taper(-24,0,1,19,4,1,1,"lime"),taper(-13,-5,1,24,5,1,1,"moss"),
        taper(0,5,1,27,5,1,1,"lime"),taper(12,-3,1,21,4,1,1,"moss"),
        taper(27,4,1,25,5,1,1,"lime"),oval(0,5,29,3,2,2,"gold")]);
      model("黄稲の一画",[taper(-28,2,1,27,5,1,1,"gold"),taper(-18,-4,1,31,6,1,1,"tea"),
        taper(-6,5,1,25,5,1,1,"gold"),taper(7,-3,1,29,5,1,1,"lime"),
        taper(19,4,1,32,6,1,1,"gold"),taper(29,-3,1,24,5,1,1,"tea")]);
      model("水際の若稲",[rod(-27,0,0,-26,0,18,1.1,"moss"),rod(-16,5,0,-18,5,16,1.2,"lime"),
        rod(-5,-4,0,-5,-4,21,1.1,"moss"),rod(6,5,0,9,5,17,1.2,"lime"),
        rod(17,-3,0,16,-3,23,1.1,"moss"),rod(28,4,0,27,4,19,1.1,"lime"),
        oval(-25,0,19,4,2,2,"lime"),oval(17,-3,24,4,2,2,"moss")]);
      model("田の育ち違い",[taper(-26,-4,1,14,4,1,1,"lime"),taper(-16,3,1,17,4,1,1,"moss"),
        rod(-3,-3,0,-4,-3,31,1.3,"lime"),oval(-4,-3,32,3,2,4,"gold"),
        rod(9,4,0,10,4,28,1.2,"moss"),taper(23,-2,1,23,5,1,1,"lime")]);
      model("畦際の刈り株",[oval(-25,0,3,7,6,3,"tea"),rod(-25,0,3,-27,0,12,1.4,"gold"),
        oval(-9,4,3,8,7,3,"tea"),rod(-9,4,3,-7,4,15,1.4,"gold"),
        oval(9,-4,3,8,7,3,"tea"),rod(9,-4,3,10,-4,11,1.4,"gold"),
        oval(26,2,3,7,6,3,"tea"),rod(26,2,3,27,2,14,1.3,"gold")]);
      model("水面の短い早苗",[oval(-28,-3,5,6,5,5,"lime"),oval(-20,7,4,5,5,4,"moss"),
        oval(-11,-5,6,7,5,5,"lime"),oval(-2,4,5,7,5,5,"moss"),
        oval(9,-2,4,6,5,4,"lime"),oval(18,6,6,7,6,5,"moss"),
        oval(29,-4,5,6,5,4,"lime")]);
      model("畦内の青い稲面",[oval(-30,4,6,8,6,6,"moss"),oval(-21,-6,5,7,6,5,"lime"),
        oval(-10,2,7,8,7,6,"moss"),oval(2,-3,6,8,6,6,"lime"),
        oval(13,7,5,7,5,5,"moss"),oval(23,-4,7,8,6,6,"lime"),
        oval(30,5,4,5,4,4,"moss")]);
      model("苗が伸びる田筋",[oval(-27,-5,5,7,5,5,"lime"),oval(-18,4,7,7,6,6,"moss"),
        oval(-7,-3,8,8,6,6,"lime"),oval(4,6,5,6,5,4,"moss"),
        oval(15,-4,7,8,6,5,"lime"),oval(27,3,6,7,5,6,"moss"),
        rod(-22,3,5,-23,3,13,.9,"lime"),rod(15,-4,7,17,-4,15,.9,"moss")]);
      model("黄みの混じる青田",[oval(-29,4,5,6,5,4,"lime"),oval(-18,-5,8,8,6,6,"gold"),
        oval(-7,5,6,6,6,5,"moss"),oval(3,-4,7,7,6,5,"lime"),
        oval(15,4,9,8,7,6,"gold"),oval(28,-3,5,6,5,5,"moss"),
        oval(22,8,4,4,4,3,"tea")]);
      model("刈り跡と残る稲",[oval(-29,0,3,6,5,3,"tea"),oval(-19,5,4,7,5,4,"gold"),
        oval(-8,-4,3,5,5,3,"tea"),oval(2,4,4,6,5,4,"gold"),
        oval(12,-3,7,7,6,6,"moss"),oval(25,3,6,8,6,5,"lime"),
        rod(-16,-4,2,-15,-4,11,.8,"gold")]);
      model("水田の緑の島",[oval(-25,-4,5,9,8,5,"moss"),oval(-14,6,6,8,7,5,"lime"),
        oval(-3,-5,4,7,6,4,"moss"),oval(7,5,6,8,7,5,"lime"),
        oval(20,-4,5,9,7,5,"moss"),oval(29,6,4,5,4,3,"lime")]);
      model("用水際の苗と藻",[oval(-30,0,3,7,6,3,"moss"),oval(-20,-6,6,6,5,5,"lime"),
        oval(-9,5,5,7,6,4,"moss"),oval(2,-4,8,8,6,6,"lime"),
        oval(15,4,6,7,6,5,"moss"),oval(28,-3,5,7,5,4,"lime"),
        oval(14,-9,1,5,4,1,"tea")]);
      scene.place("大原幽学旧宅",335,-292,1.02,heading+90);
      scene.place("大原幽学記念館",432,-383,1.08,heading-21);
      scene.place("椿の母樹",95,-390,1.48,heading+17);
      scene.place("椿の生け垣",583,-358,1.4,heading-29);
      scene.place("椿の若木",872,-394,1.4,heading+12);
      scene.place("畑際の柳",1112,-385,1.38,heading-14);
      scene.place("椿の花群",690,-391,1.38,heading+21);
      scene.place("屋敷際の椿",821,-272,1.39,heading-17);
      scene.place("奥の茶畑と椿",1064,-276,1.43,heading+8);
      scene.place("屋敷の古いケヤキ",976,-410,1.42,heading-22);
      scene.place("田の水見台",585,278,1.1,heading-90);
      scene.place("稲束と畦",321,385,1.2,heading+8);
      scene.place("水田の案内板",760,345,1.05,heading-90);
      scene.place("早苗の浅い田",116,283,1.48,heading-9);
      scene.place("青田の密な株",254,285,1.42,heading+7);
      scene.place("穂の出た稲列",409,354,1.39,heading-12);
      scene.place("成長途中の稲",671,369,1.43,heading+15);
      scene.place("黄稲の一画",1039,379,1.39,heading-7);
      scene.place("水際の若稲",177,391,1.45,heading+13);
      scene.place("田の育ち違い",490,393,1.44,heading-16);
      scene.place("畦際の刈り株",867,403,1.41,heading+9);
      scene.place("水面の短い早苗",54,366,1.54,heading-8,undefined,1.8);
      scene.place("畦内の青い稲面",232,436,1.55,heading+11,undefined,1.7);
      scene.place("苗が伸びる田筋",584,429,1.54,heading-16,undefined,1.9);
      scene.place("黄みの混じる青田",967,424,1.51,heading+8,undefined,1.8);
      scene.place("刈り跡と残る稲",182,511,1.55,heading-11,undefined,1.8);
      scene.place("水田の緑の島",460,529,1.58,heading+13,undefined,1.9);
      scene.place("用水際の苗と藻",740,515,1.54,heading-9,undefined,1.8);
      return {...scene,terrain:ground,name:this.name,description:this.description,hasMotion:true,
        drawEnemyFort(ctx,x,y,scale){
          const size=scale*fortScale,frame=ctx.fortCut?document.createElement("canvas"):sprite;
          if(ctx.fortCut){renderer.drawStack(frame,volume,heading,{removeBottom:Math.floor(volume.count*ctx.fortCut.progress)});ctx.fortCut.stamped=true;}
          ctx.drawImage(frame,Math.round(x-volume.frameHalf*size),Math.round(y-volume.floor*size),Math.round(frame.width*size),Math.round(frame.height*size));
        },
        paintMotion(ctx,view,t){
          if(t==null)return;
          const mask=ground.waterMask(ctx,view),dot=fieldSeaPixel(view,mask);
          if(!waterPixels.has(view)){
            const cells=[],step=3.5*view.scale;
            for(let row=0;row*step<view.height;row++)for(let col=0;col*step<view.width;col++){
              const x=(Math.round(col*step)+Math.round((col+1)*step))>>1;
              const y=(Math.round(row*step)+Math.round((row+1)*step))>>1;
              if(mask[y*view.width+x])cells.push([x,y]);
            }
            waterPixels.set(view,cells);
          }
          ctx.save();ctx.fillStyle="rgba(215,244,220,.28)";
          for(const [x,y] of waterPixels.get(view))if(Math.sin(x*.17+y*.11-t*4.7)>.96)dot(ctx,x,y);
          ctx.restore();
        }};
    }},41*fortScale));
})();
