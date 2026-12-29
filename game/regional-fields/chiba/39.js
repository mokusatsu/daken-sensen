"use strict";

(() => {
  const {box,oval,rod,taper}=fieldShapes,heading=battleArt.camera.heading,fortScale=1.29;
  function mutsuzawaStation(){
    const p=[box(-31,-7,2,42,26,2,"ash"),box(-31,-7,12,39,23,10,"iv"),
      box(36,-5,2,35,27,2,"ash"),box(36,-5,12,33,24,10,"iv"),
      box(0,-1,4,18,26,3,"ash"),box(0,-1,18,17,24,14,"sky"),
      box(-31,-7,24,45,28,3,"slate"),box(36,-5,24,38,29,3,"slate"),
      box(0,-1,34,20,26,3,"steel"),box(0,26,3,17,5,2,"tan"),
      box(0,28,14,12,1,17,"deep"),box(-48,20,13,8,1,12,"sky"),
      box(-31,20,13,8,1,12,"sky"),box(-14,20,13,7,1,12,"sky"),
      box(22,20,13,8,1,11,"sky"),box(41,20,13,9,1,11,"sky"),
      box(60,20,13,7,1,11,"sky"),
      box(-45,-31,13,7,1,11,"sky"),box(-22,-31,13,8,1,11,"sky"),
      box(25,-32,13,8,1,11,"sky"),box(50,-32,13,8,1,11,"sky"),
      box(-61,20,14,3,1,14,"wood"),box(-55,20,14,2,1,14,"lime"),
      box(-19,20,14,2,1,14,"wood"),box(27,20,14,2,1,14,"lime"),
      box(54,20,14,2,1,14,"wood"),
      box(0,22,29,23,7,2,"iv"),box(0,30,24,25,2,2,"wood"),
      rod(-65,22,25,-18,22,25,1.1,"iv"),rod(19,23,25,66,23,25,1.1,"iv")];
    for(const x of [-40,-18,18,40])p.push(rod(x,29,3,x,29,22,1,"wood"));
    return p;
  }
  const colors={walk:"#b7afa0",joint:"#9e9689",court:"#cac3b6",asphalt:"#777e80",
    stripe:"#d4d0bb",garden:"#9eaa88",lawn:"#8eab76",grass:"#8da46e",
    olive:"#718e68",hill:"#789866",slope:"#68845c",rice:"#bbbd74",
    riceGold:"#c9b577",field:"#b1a77d",bund:"#988e6b",bank:"#808b68"};
  const {noise}=createFieldTerrainGrid();
  function sample(u,v){
    const n=noise(u/91,v/83),f=noise(u/17,v/21);
    let z=0,material=n>.52?"lawn":"grass";
    if(v<-220){const slope=-v-220+13*Math.sin(u/79)+8*Math.sin(u/29);
      z=-3.5*Math.min(4,Math.floor(slope/82)+1);
      const contour=((slope%113)+113)%113;
      material=contour<9?"bund":n>.59?"riceGold":f>.67?"field":"rice";}
    if(u>159+19*Math.sin(v/83)&&u<908+32*Math.sin(v/97)&&v<-235){
      z=3.5*Math.min(4,Math.floor((-v-235)/71)+1);
      material=n>.57?"olive":n>.28?"hill":"slope";
    }
    if(v>244){z=3.5*Math.min(5,Math.floor((v-244)/61)+1);
      material=n>.56?"olive":n>.28?"hill":"slope";}
    if(u>205&&u<938&&v>151&&v<245){z=0;
      material=Math.abs((u+24)%61-30)<2&&v>179&&v<227?"stripe":"asphalt";}
    const center=8*Math.sin(u/145)+5*Math.sin(u/47);
    if(Math.abs(v-center)<40){z=0;material=Math.abs(v-center)<33?"walk":"joint";}
    if(u<180&&Math.abs(v)<138){z=0;material="court";}
    if(Math.abs(u-348)<19&&v<0&&v>-334){z=v<-300?7:v<-220?3.5:0;material="walk";}
    if(Math.abs(u-292)<18&&v>0&&v<390){z=0;material="walk";}
    if(Math.abs(u-550)<20&&v>0&&v<361){z=v>244?3.5:0;material="walk";}
    if(Math.abs(u-920)<19&&v>0&&v<356){z=v>244?3.5:0;material="walk";}
    if(Math.abs(u-965)<17&&v<0&&v>-366){z=v<-242?3.5:0;material="walk";}
    if(u>285&&u<412&&v<-320&&v>-406){z=7;material="court";}
    if(u>248&&u<341&&v>350&&v<433){z=0;material="court";}
    if(u>486&&u<624&&v>316&&v<401){z=7;material="court";}
    if(u>859&&u<982&&v>310&&v<398){z=7;material="court";}
    return {z,material};
  }
  const terrain={base:"land",color:colors.lawn,colors,sample,features:[],
    walkableMaterials:new Set(["walk","joint","court","asphalt","stripe","garden","lawn","grass","olive","hill","slope","rice","riceGold","field","bund","bank"]),
    isWater:()=>false,build(renderer,camera){return bakeRegionalSurface(renderer,camera,this,411,22,[.7,.81,.92,1,1.09,1.17,1.25]);}};
  const fort=mutsuzawaStation();
  registerRegionalField(withJapanFortEntrance({country:"chiba",id:39,key:"mutsuzawa",place:"睦沢町",
    name:"道の駅むつざわとオリーブの丘",site:"睦沢町森・道の駅むつざわ つどいの郷",
    landmark:"低く長い白い建物と中央のガラス入口を持つ道の駅",
    description:"道の駅むつざわの入口には直売所や温泉への案内が並びます。建物の外へ出ると、芝生広場とオリーブの植わる丘、田園の景色が広がります。",
    sources:[
      ["千葉県｜平屋の道の駅と中央入口・木質材","https://www.pref.chiba.lg.jp/kenchiku/bunka/documents/chiba-kenchikubunka-vol27.pdf#page=10"],
      ["千葉県｜白い外壁と木目・緑の外装、直売所と温泉","https://www.pref.chiba.lg.jp/ryuhan/chokubai/guidebook/documents/2022chokubai2-7.pdf#page=2"],
      ["千葉県観光｜市場と地場産の天然温泉","https://maruchiba.jp/corporate/material/detail_10304.html"],
      ["道の駅むつざわ｜オリーブの小山・芝生広場・カフェ","https://mutsuzawa-swt.jp/facility_olive"],
      ["睦沢町｜河川沿いの農地と里山","https://www.town.mutsuzawa.chiba.jp/kankou/osirase/about-town-mutsuzawa.html"]],
    terrain,fort,fortScale,
    build(art,{renderer,model,sceneryFrame}){
      const ground=terrain.build(renderer,art.camera),scene=createFieldScenery(ground,sceneryFrame,terrain.color,art.camera.pitch);
      const volume=renderer.sculpt(fort.join(";"),1,1,{radius:82,height:45}),sprite=document.createElement("canvas");
      renderer.drawStack(sprite,volume,heading);
      model("花卉の小温室",[box(0,0,2,25,17,2,"ash"),box(0,0,14,23,15,11,"sky"),
        taper(0,0,24,15,22,3,.68,"ice"),rod(-25,0,2,-25,0,28,1.5,"steel"),
        rod(25,0,2,25,0,28,1.5,"steel"),box(0,16,12,8,1,9,"deep"),
        rod(-24,0,25,24,0,25,1,"steel")]);
      model("オリーブの丘のカフェ",[box(0,0,2,25,16,2,"ash"),box(0,0,13,23,14,10,"wood"),
        box(0,0,25,30,19,2,"tea"),box(0,0,29,18,11,2,"slate"),
        box(0,15,12,9,1,9,"sky"),box(0,20,3,13,4,2,"tan"),
        box(-17,15,13,5,1,6,"sky"),box(18,15,13,5,1,6,"sky")]);
      model("丘のバーベキュー屋根",[rod(-22,-13,1,-22,-13,26,2,"wood"),rod(22,-13,1,22,-13,26,2,"wood"),
        rod(-22,13,1,-22,13,26,2,"wood"),rod(22,13,1,22,13,26,2,"wood"),
        box(0,0,29,28,18,3,"tea"),rod(-26,0,34,26,0,34,1.6,"wood"),
        box(0,0,7,13,7,3,"ash")]);
      model("案内塔とバス停",[box(0,0,2,13,11,2,"ash"),rod(0,0,2,0,0,37,2,"steel"),
        box(0,0,32,20,5,8,"iv"),box(0,4,32,14,1,5,"lime"),
        rod(-18,-7,2,-18,-7,21,1.6,"steel"),box(-18,-7,24,11,6,2,"slate")]);
      model("直売所の野菜箱",[box(-18,0,3,12,9,3,"wood"),oval(-18,0,8,8,6,5,"lime"),
        box(3,3,3,12,9,3,"tea"),oval(3,3,8,8,6,5,"red"),
        box(23,-5,3,9,7,3,"wood"),oval(23,-5,8,6,5,5,"gold")]);
      model("石輪の古オリーブ",[
        oval(0,0,1,32,23,2,"tea"),box(-20,-8,2,9,5,3,"ash"),box(17,-12,2,7,6,3,"ash"),
        box(-24,9,2,6,5,3,"tan"),box(21,10,2,8,5,3,"ash"),
        rod(-3,0,1,8,1,16,4.7,"wood"),rod(8,1,16,-10,3,34,3.1,"wood"),
        rod(8,1,17,24,-4,29,2,"wood"),rod(-10,3,34,-31,5,38,1.3,"wood"),
        oval(-29,5,39,10,8,6,"moss"),oval(-13,2,42,12,7,6,"lime"),
        oval(7,-3,39,9,7,5,"moss"),oval(24,-4,34,10,8,6,"moss"),
        oval(-12,9,32,3,2,2,"deep"),oval(20,1,35,3,2,2,"deep")]);
      model("収穫梯子の木",[
        rod(1,0,0,-5,0,26,4.1,"wood"),rod(-5,0,26,-28,2,40,1.7,"wood"),
        rod(-3,0,25,20,-3,39,1.8,"wood"),
        oval(-29,2,40,12,6,5,"moss"),oval(-14,3,45,11,8,5,"lime"),
        oval(8,-2,44,13,7,5,"moss"),oval(24,-3,38,10,6,5,"lime"),
        rod(10,14,0,23,9,37,1.6,"wood"),rod(18,15,0,30,10,37,1.6,"wood"),
        rod(15,13,8,22,11,8,1,"iv"),rod(17,12,16,25,10,16,1,"iv"),
        rod(19,12,24,27,10,24,1,"iv"),box(-25,13,3,8,6,5,"tea"),
        oval(-25,13,8,6,4,3,"deep")]);
      model("斜面の苗床",[
        box(0,0,2,32,17,2,"wood"),box(-18,0,5,12,8,4,"tea"),
        box(14,-5,5,10,7,4,"tea"),box(15,9,5,11,6,4,"tea"),
        rod(-19,0,8,-23,0,23,1.4,"wood"),rod(14,-5,8,12,-5,29,1.5,"wood"),
        rod(15,9,8,19,9,20,1.3,"wood"),oval(-25,1,22,7,5,5,"moss"),
        oval(9,-5,29,7,5,5,"lime"),oval(19,9,20,6,4,5,"moss"),
        rod(-33,-14,2,30,-14,2,1.2,"iv")]);
      model("石垣の大株",[
        box(-16,11,2,13,7,4,"ash"),box(0,10,4,14,7,5,"tan"),
        box(17,12,3,12,7,4,"ash"),box(-4,2,3,19,6,3,"tea"),
        rod(4,-3,1,-5,-3,18,5.1,"wood"),rod(-5,-3,18,-24,-1,28,2.4,"wood"),
        rod(-5,-3,19,13,-10,34,2,"wood"),rod(13,-10,34,32,-10,38,1.2,"wood"),
        oval(-26,-1,30,10,7,5,"moss"),oval(-12,-4,35,9,8,6,"lime"),
        oval(11,-10,38,11,7,6,"moss"),oval(31,-10,40,8,6,4,"lime")]);
      model("丘の観景ベンチ",[
        rod(-30,13,6,22,13,6,3,"wood"),rod(-25,7,2,-25,7,8,1.7,"wood"),
        rod(17,7,2,17,7,8,1.7,"wood"),rod(-27,8,16,21,8,16,2.3,"wood"),
        rod(20,-12,0,15,-12,34,4.3,"wood"),rod(15,-12,23,-13,-12,42,1.4,"wood"),
        rod(16,-12,27,34,-15,37,1.5,"wood"),
        oval(-15,-11,39,12,8,5,"moss"),oval(3,-13,44,11,7,5,"lime"),
        oval(28,-15,40,10,7,5,"moss")]);
      model("温室脇の苗鉢",[
        box(-21,-4,3,11,8,4,"tea"),box(1,3,3,10,7,4,"wood"),
        box(22,-6,3,9,8,4,"tea"),rod(-22,-4,7,-26,-4,22,1.3,"wood"),
        rod(1,3,7,7,3,25,1.4,"wood"),rod(22,-6,7,18,-6,19,1.3,"wood"),
        oval(-28,-4,22,8,5,5,"moss"),oval(9,3,25,8,5,6,"lime"),
        oval(17,-6,19,7,5,4,"moss"),rod(-34,17,0,32,17,0,1.6,"wood")]);
      model("畦の稲架",[
        rod(-29,0,0,-29,0,29,1.7,"wood"),rod(30,0,0,30,0,28,1.7,"wood"),
        rod(-31,0,25,31,0,25,1.8,"wood"),rod(-24,1,22,-20,3,7,3,"gold"),
        rod(-13,1,23,-9,-2,6,3.2,"tea"),rod(1,1,22,3,3,9,3,"gold"),
        rod(15,1,22,18,-2,6,3.1,"tea"),rod(27,1,22,24,3,8,3,"gold"),
        oval(-2,13,3,19,7,3,"tea")]);
      model("葉ものの区画",[
        box(0,0,2,33,15,2,"tea"),rod(-30,-15,2,30,-15,2,1.3,"wood"),
        oval(-24,-2,7,7,8,5,"moss"),oval(-12,5,9,6,8,6,"lime"),
        oval(1,-4,6,8,7,5,"moss"),oval(15,4,8,7,8,6,"lime"),
        oval(27,-3,6,5,7,5,"moss")]);
      model("根上がりのオリーブ",[
        rod(-3,0,1,-25,8,2,1.6,"wood"),rod(-3,0,1,23,7,2,1.7,"wood"),
        rod(-3,0,1,5,-3,29,5,"wood"),rod(5,-3,29,-16,-6,40,2.2,"wood"),
        rod(5,-3,29,29,-1,37,2,"wood"),
        oval(-22,-6,41,11,7,5,"moss"),oval(-5,-7,45,9,8,6,"lime"),
        oval(16,-3,42,10,7,5,"moss"),oval(30,-1,39,7,5,4,"lime"),
        oval(-30,9,4,8,6,3,"tea")]);
      model("編み籠と剪定木",[
        rod(-8,-5,0,-12,-5,31,4,"wood"),rod(-12,-5,29,-30,-2,32,1.7,"wood"),
        rod(-11,-5,27,9,-10,38,1.8,"wood"),
        oval(-30,-2,34,10,6,5,"moss"),oval(-15,-3,39,9,6,5,"lime"),
        oval(8,-9,39,11,7,5,"moss"),oval(25,-9,37,8,5,4,"lime"),
        box(23,13,5,11,7,6,"tea"),rod(11,13,9,31,13,9,1.5,"wood"),
        oval(23,13,12,8,5,3,"deep")]);
      model("丘腹の三本樹",[
        rod(-28,-2,0,-30,-2,21,2.4,"wood"),rod(-5,4,0,-8,4,34,3.1,"wood"),
        rod(24,-4,0,19,-4,27,2.5,"wood"),
        rod(-8,4,25,5,2,32,1.3,"wood"),rod(19,-4,19,31,-5,25,1.2,"wood"),
        oval(-31,-2,24,8,5,5,"lime"),oval(-17,4,35,8,7,5,"moss"),
        oval(2,2,36,9,5,5,"lime"),oval(17,-4,30,8,6,5,"moss"),
        oval(31,-5,27,6,4,4,"lime"),box(4,13,2,23,5,2,"tea")]);
      model("野草と支柱の小木",[
        rod(-2,-3,0,8,-3,25,2.7,"wood"),rod(8,-3,21,-11,-4,29,1.3,"wood"),
        rod(-18,7,0,-18,7,30,1.2,"wood"),rod(-18,7,27,8,-3,16,1,"wood"),
        oval(-13,-4,30,8,6,5,"moss"),oval(5,-5,32,9,6,5,"lime"),
        oval(16,-3,26,7,5,4,"moss"),oval(-29,-8,5,8,6,4,"lime"),
        oval(27,9,4,8,6,3,"moss"),oval(11,10,5,5,4,3,"iv")]);
      model("二段の植え畝",[
        box(-8,-6,2,28,9,2,"tea"),box(10,10,5,24,7,3,"tea"),
        rod(-25,-5,2,-25,-5,19,1.8,"wood"),rod(-5,-5,2,-2,-5,24,2.3,"wood"),
        rod(23,9,5,21,9,18,1.7,"wood"),
        oval(-27,-5,20,7,5,4,"moss"),oval(1,-5,26,8,6,5,"lime"),
        oval(20,9,19,7,5,4,"moss"),oval(-15,13,7,6,4,3,"iv")]);
      model("角の風除け列",[
        rod(-30,-10,0,31,-10,0,1.4,"wood"),
        rod(-27,-10,0,-29,-10,27,2.8,"wood"),rod(-4,-10,0,-1,-10,21,2.3,"wood"),
        rod(27,-10,0,24,-10,32,3.1,"wood"),
        oval(-31,-10,29,8,6,5,"moss"),oval(-1,-10,23,7,5,4,"lime"),
        oval(22,-10,34,9,7,5,"moss"),oval(32,-8,29,6,5,4,"lime"),
        box(0,15,2,29,4,2,"ash")]);
      model("ケヤキと竹",[
        rod(-12,0,0,-17,0,44,4,"wood"),rod(-17,0,27,-31,2,42,1.8,"wood"),
        rod(-17,0,25,8,-2,43,2,"wood"),
        oval(-33,2,41,10,9,7,"moss"),oval(-14,0,47,12,9,7,"lime"),
        oval(11,-2,44,11,8,7,"moss"),
        rod(18,9,0,17,9,39,1.5,"wood"),rod(26,12,0,28,12,34,1.3,"wood"),
        taper(17,9,40,7,10,1,.65,"lime"),taper(28,12,35,6,8,1,.65,"moss")]);
      scene.place("花卉の小温室",348,-362,1.12,heading+90);
      scene.place("オリーブの丘のカフェ",550,355,1.1,heading-90);
      scene.place("丘のバーベキュー屋根",920,352,1.13,heading-90);
      scene.place("案内塔とバス停",292,392,1.11,heading-43);
      scene.place("石輪の古オリーブ",206,-363,1.62,heading-14);
      scene.place("収穫梯子の木",472,-382,1.63,heading+19);
      scene.place("斜面の苗床",616,-358,1.56,heading-7);
      scene.place("石垣の大株",839,-368,1.6,heading-11);
      scene.place("丘の観景ベンチ",1048,-349,1.5,heading+17);
      scene.place("温室脇の苗鉢",316,-458,1.5,heading+13);
      scene.place("畦の稲架",1030,-484,1.38,heading-10);
      scene.place("葉ものの区画",1190,-420,1.37,heading+16);
      scene.place("根上がりのオリーブ",151,413,1.53,heading-15);
      scene.place("編み籠と剪定木",406,394,1.49,heading-21);
      scene.place("丘腹の三本樹",589,475,1.5,heading+11);
      scene.place("野草と支柱の小木",859,459,1.52,heading-19);
      scene.place("二段の植え畝",680,477,1.53,heading+14);
      scene.place("角の風除け列",987,471,1.54,heading+26);
      scene.place("ケヤキと竹",1184,375,1.44,heading+24);
      return {...scene,terrain:ground,name:this.name,description:this.description,
        drawEnemyFort(ctx,x,y,scale){
          const size=scale*fortScale,frame=ctx.fortCut?document.createElement("canvas"):sprite;
          if(ctx.fortCut){renderer.drawStack(frame,volume,heading,{removeBottom:Math.floor(volume.count*ctx.fortCut.progress)});ctx.fortCut.stamped=true;}
          ctx.drawImage(frame,Math.round(x-volume.frameHalf*size),Math.round(y-volume.floor*size),Math.round(frame.width*size),Math.round(frame.height*size));
        }};
    }},39*fortScale));
})();
