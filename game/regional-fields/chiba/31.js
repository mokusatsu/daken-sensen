"use strict";

(() => {
  const {box,oval,rod,taper}=fieldShapes;
  const heading=battleArt.camera.heading,fortScale=1.34;
  const {noise,hash}=createFieldTerrainGrid();
  const colors={sod:"#91ad70",lawn:"#a9ba78",dune:"#b0b68a",pine:"#668470",
    path:"#c5bca7",tile:"#d5c6ae",joint:"#aeaa9b",edge:"#9b9b91",road:"#92988e",
    sand:"#d8c69e",drySand:"#e5d1a6",shingle:"#bcbda9",foam:"#9bcac3",
    shallows:"#68a9b5",sea:"#4b819d",deep:"#3e718f",river:"#568d9d",stone:"#9d9b8b"};
  const wet=new Set(["shallows","sea","deep","river"]);
  function coast(u){return -470+17*Math.sin(u/76)+12*Math.cos(u/131)+11*(noise(u/36,-8)-.5);}
  function riverCenter(v){return 1210+.37*(v+290)+17*Math.sin(v/113);}
  function sample(u,v){
    const broad=noise(u/75,v/68),fine=noise(u/12,v/13);
    const shore=coast(u),waterDepth=shore-v;
    const mouth=Math.abs(u-riverCenter(v))-(53+Math.max(0,-v-290)*.045);
    if(v<shore)return {z:-35,material:waterDepth<20?"shallows":fine>.79?"sea":"deep"};
    if(v< -287&&mouth<0)return {z:-31.5,material:mouth> -15?"shallows":"river"};
    let z=0,material=broad>.62?"lawn":"sod";
    const sandBand=v-shore;
    if(sandBand<141){
      material=sandBand<23?"shingle":fine>.71?"drySand":"sand";
      z=sandBand<30?0:3.5*Math.min(5,Math.floor((sandBand-30)/23));
    }else if(v< -325)material=broad>.48?"dune":"sod";
    if(v>383){
      z=3.5*Math.min(6,Math.max(0,Math.floor((v-383+11*Math.sin(u/67))/33)));
      material=broad>.57?"pine":"lawn";
    }
    // 草の小丘と海辺のテラスをつなぐタイル道。端の道は自然に画面外へ続く。
    const terrace=Math.hypot((u-15)/1.27,(v+45)/1.17);
    if(terrace<112){material=terrace>96?"edge":fine>.83?"joint":"tile";z=0;}
    const shorePath=-323+21*Math.sin((u-150)/135)+8*Math.cos(u/74);
    if(u> -125&&u<1245&&Math.abs(v-shorePath)<24){material=Math.abs(v-shorePath)<18?"path":"edge";z=0;}
    const access=Math.abs(u-(288+.16*v))<19&&v<20&&v>shorePath;
    if(access){material="path";z=0;}
    const beachAccess=Math.abs(u-(626-.13*(v+320)))<15&&v<shorePath&&v>shore+37;
    if(beachAccess){material="tile";z=0;}
    const grovePath=431+34*Math.sin((u-82)/127)+13*Math.cos(u/74);
    if(u>80&&u<1215&&Math.abs(v-grovePath)<17){material=Math.abs(v-grovePath)<12?"path":"edge";z=0;}
    if(Math.abs(u-(305-.12*v))<15&&v>45&&v<grovePath){material="path";z=0;}
    const drive=v-22*Math.sin((u-100)/160);
    if(Math.abs(drive)<45&&u>107){material=Math.abs(drive)<35?"road":"edge";z=0;}
    if(u>=-25&&u<1125&&Math.abs(v)<=252)z=0;
    return {z,material};
  }
  const terrain={base:"land",color:colors.sod,colors,sample,features:[],
    walkableMaterials:new Set(["sod","lawn","dune","pine","path","tile","joint","edge","road","sand","drySand","shingle","stone"]),
    isWater:(u,v)=>wet.has(sample(u,v).material),
    build(renderer,camera){return bakeRegionalSurface(renderer,camera,this,408,17,[.72,.82,.93,1,1.08,1.16,1.23],wet,"sea");}};
  // 屋形海岸の展望丘にある白い東屋。四角い小屋ではなく、開いた柱間と円錐屋根で識別する。
  const gazebo=[oval(0,-8,3,43,37,3,"moss"),oval(0,-8,9,37,32,2,"iv"),
    oval(0,-8,12,35,30,1,"tea"),box(0,26,3,20,13,2,"ash"),
    box(0,20,6,18,10,2,"iv"),box(0,13,9,16,9,2,"tea")];
  for(let i=0;i<8;i++){
    const a=i*Math.PI/4,x=27*Math.cos(a),y=-8+24*Math.sin(a);
    gazebo.push(rod(x,y,12,x,y,47,2.4,"iv"));
    if(i%2===0)gazebo.push(rod(x,y,40,0,-8,53,1.4,"ash"));
  }
  gazebo.push(oval(0,-8,48,36,32,2,"steel"),taper(0,-8,49,17,33,2,1,"slate"),
    rod(0,-8,63,0,-8,69,1.5,"iv"),oval(0,-8,70,3,3,2,"tea"),
    box(-15,-8,17,3,16,3,"wood"),box(15,-8,17,3,16,3,"wood"));
  for(const x of [-16,16])gazebo.push(rod(x,19,14,x,19,37,1.3,"iv"));
  const bentPine=[rod(2,0,0,4,-1,24,3.2,"wood"),rod(4,-1,24,-13,-5,38,2.5,"wood"),
    rod(4,-1,24,19,4,35,2,"wood"),oval(-18,-6,38,17,12,7,"moss"),
    oval(16,4,37,16,12,8,"lime"),oval(-4,-3,44,18,13,6,"moss")];
  const lowPine=[rod(0,0,0,2,0,29,3,"wood"),rod(1,0,19,-15,6,26,2,"wood"),
    oval(-14,6,29,17,14,8,"lime"),oval(11,-4,34,19,13,9,"moss"),
    oval(-3,-7,42,14,13,6,"lime")];
  const youngPine=[rod(0,0,0,4,-3,26,2.5,"wood"),rod(3,-3,20,-13,-5,29,1.4,"wood"),
    rod(3,-3,20,15,-8,34,1.4,"wood"),oval(-12,-5,31,13,9,6,"moss"),
    oval(14,-8,35,15,10,7,"lime"),oval(1,-3,39,10,9,5,"moss")];
  const coastalShrub=[oval(-21,0,6,15,11,7,"moss"),oval(5,-6,7,21,14,9,"lime"),
    oval(27,5,5,14,11,6,"moss"),taper(-29,13,1,15,5,1,1,"lime"),
    taper(17,13,0,18,6,1,1,"moss")];
  const duneGrass=[taper(-17,0,0,18,5,1,1,"lime"),taper(-3,5,0,24,6,1,1,"moss"),
    taper(11,-3,0,16,5,1,1,"tan"),rod(-20,2,3,-25,3,15,1,"tea")];
  const beachFlowers=[oval(-17,0,3,10,7,2,"lime"),oval(14,4,3,11,8,2,"tan"),
    rod(-16,0,1,-16,0,10,1,"moss"),rod(14,3,1,14,3,9,1,"moss"),
    oval(-16,0,11,4,4,2,"pink"),oval(14,3,10,5,4,2,"pink")];
  const bench=[box(0,0,9,26,3,3,"wood"),box(0,-5,16,26,2,5,"wood"),
    rod(-19,0,0,-19,0,9,2,"steel"),rod(19,0,0,19,0,9,2,"steel")];
  const picnic=[box(0,0,18,27,13,2,"wood"),box(0,0,15,23,10,2,"tea"),
    rod(-21,-6,1,-21,-6,18,2,"wood"),rod(21,6,1,21,6,18,2,"wood"),
    box(0,-22,9,26,3,2,"wood"),box(0,22,9,26,3,2,"wood")];
  const surfRack=[rod(-22,0,0,-22,0,20,2,"wood"),rod(22,0,0,22,0,20,2,"wood"),
    rod(-22,0,17,22,0,17,1.8,"wood"),oval(-10,-3,12,3,13,11,"sea"),
    oval(11,-3,12,3,13,11,"iv"),rod(-10,-3,3,-10,-3,23,1,"tea")];
  const seaSteps=[box(0,0,2,25,16,2,"ash"),box(0,8,5,25,8,2,"iv"),
    box(0,13,8,25,3,2,"iv"),rod(-24,-15,0,-24,13,9,1.5,"steel"),
    rod(24,-15,0,24,13,9,1.5,"steel")];
  registerRegionalField(withJapanFortEntrance({country:"chiba",id:31,key:"yokoshibahikari",place:"横芝光町",
    name:"屋形海岸とマリンピアくりやまがわ",site:"屋形海岸、マリンピアくりやまがわの展望丘と栗山川河口",
    landmark:"白い展望東屋、タイル敷きの散歩道、緩傾斜護岸、ハマヒルガオと太平洋の水面",
    description:"屋形海岸のマリンピアくりやまがわには芝生広場と小高い展望丘があり、東屋から九十九里浜を望めます。タイル敷きの道の先は砂浜と太平洋。栗山川河口も海岸沿いを少し進んだ場所にあります。",
    sources:[["横芝光町｜展望台と緩傾斜護岸","https://www.town.yokoshibahikari.chiba.jp/soshiki/8/1398.html"],
      ["横芝光町｜海コースの芝生広場・タイル道・河口","https://www.town.yokoshibahikari.chiba.jp/site/yokoshibahikari-navi/8716.html"],
      ["横芝光町町勢要覧｜東屋・階段・ハマヒルガオの写真","https://www.town.yokoshibahikari.chiba.jp/uploaded/attachment/31308.pdf#page=5"],
      ["千葉県｜河口と屋形海岸の位置図","https://www.pref.chiba.lg.jp/cs-sanbu/documents/kuriyamagawagyokou.pdf#page=1"]],
    terrain,fort:gazebo,fortScale,
    build(art,{renderer,model,stamp,sceneryFrame}){
      const ground=terrain.build(renderer,art.camera),scene=createFieldScenery(ground,sceneryFrame,colors.sod,art.camera.pitch);
      for(const [name,shape] of [["海岸の展望東屋",gazebo],["風を受けたクロマツ",bentPine],["芝生のクロマツ",lowPine],
        ["クロマツの若木",youngPine],["海浜の灌木",coastalShrub],["芝生の休憩卓",picnic],
        ["砂丘の草",duneGrass],["ハマヒルガオ",beachFlowers],["海を向くベンチ",bench],
        ["海辺のボードラック",surfRack],["浜への階段",seaSteps]])model(name,shape);
      const put=(name,u,v,size=1,angle=heading)=>scene.place(name,u,v,size,angle);
      for(const [u,v,s] of [[164,433,1.26],[436,496,1.43],[877,458,1.23],[1104,556,1.37]])put("風を受けたクロマツ",u,v,s,heading+12);
      for(const [u,v,s] of [[25,565,1.38],[536,540,1.11],[719,495,1.47],[985,620,1.2]])put("芝生のクロマツ",u,v,s,heading-17);
      for(const [u,v,s] of [[107,-393,.93],[328,-405,1.2],[496,-415,1.06],[763,-389,1.16],[904,-402,.92]])put("砂丘の草",u,v,s,heading+9);
      for(const [u,v,s] of [[74,-423,1.18],[221,-437,.99],[556,-418,1.22],[726,-431,1.1],[940,-415,1.25]])put("ハマヒルガオ",u,v,s,heading);
      for(const [u,v,s] of [[100,342,1.14],[482,575,1.08],[786,363,1.28],[1168,538,1.17]])put("クロマツの若木",u,v,s,heading+18);
      for(const [u,v,s] of [[179,554,1.12],[405,344,1.29],[592,637,1.03],[865,580,1.2],[1085,357,1.31]])put("海浜の灌木",u,v,s,heading-11);
      put("芝生の休憩卓",610,526,1.15,heading+90);
      for(const [u,v,s] of [[395,-378,1.22],[721,-391,1.14],[1005,-351,1.3]])put("海を向くベンチ",u,v,s,heading+90);
      put("海辺のボードラック",914,-389,1.27,heading-90);
      put("浜への階段",635,-395,1.25,heading);
      return {...scene,terrain:ground,name:this.name,description:this.description,hasMotion:true,
        paintMotion(ctx,view,time){
          if(time==null)return;
          const mask=ground.waterMask(ctx,view),dot=fieldSeaPixel(view,mask),cell=3.5*view.scale;
          ctx.save();ctx.fillStyle="#d5eee9";
          for(let row=0;row*cell<view.height;row++)for(let col=0;col*cell<view.width;col++){
            const x=Math.round((col+.5)*cell),y=Math.round((row+.5)*cell);
            if(x>=view.width||y>=view.height||!mask[y*view.width+x])continue;
            const phase=Math.sin(col*.49-row*.24-time*3.7)+Math.cos(col*.17+row*.33+time*2.3);
            if(phase>1.08){ctx.globalAlpha=.43+.22*Math.sin(time*2+row*.31);dot(ctx,x,y);}
          }
          ctx.restore();
        },
        drawEnemyFort(ctx,x,y,scale){stamp(ctx,"海岸の展望東屋",x,y,scale*fortScale);}};
    }},48));
})();
