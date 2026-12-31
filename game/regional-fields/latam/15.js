"use strict";

(() => {
  const {box,oval,rod,taper}=fieldShapes;
  const {heading}=battleArt.camera, fortScale=1.78;

  // マラヴァル通りに面する東玄関。南の回廊から丸い塔の足元まで庇が回る。
  function milleFleurs(){
    const p=[
      box(0,-3,1,30,21,1,"steel",1),box(0,-3,3,30,21,1,"iv"),
      box(0,-4,16,25,16,12,"foam"),box(0,-4,16,26,17,1,"steel"),
      box(0,-4,29,26,17,1,"iv"),
      box(0,-21,10,20,2,6,"ice"),box(0,-23,16,23,3,1,"slate")
    ];
    for(const y of [-15,-7,1]){
      p.push(box(-25,y,10,1,2.5,5,"deepTeal"),box(-25,y,23,1,2.5,4,"cobalt"),
        box(-26,y,23,1,1.3,3,"sky"),box(-27,y,27,2,3.2,.7,"steel"),
        box(-26,y,18,1,3,.6,"iv"),box(25,y,22,1,2.4,4,"sky"),
        box(25,y,10,1,2.4,4,"deepTeal"));
    }
    for(const y of [-21,-13,-5,3]){
      p.push(rod(-30,y,4,-30,y,15,.85,"iv"),rod(-30,y,11,-30,y+3,14,1,"ice"),
        rod(-30,y,12,-30,y-2,14,.85,"ice"),box(-30,y,5,1,1,2,"steel"),
        rod(30,y,4,30,y,15,1,"iv"));
    }
    for(const x of [-29,29]){
      p.push(box(x,-9,8,.7,13,.6,"iv"),box(x,-9,15,3,14,1,"slate"),
        box(x*.94,-9,17,2,14,1,"steel"),box(x*.9,-9,18,1,14,.6,"ice"));
    }
    // 灰色の寄棟と、軒高の異なる東西棟の交差。
    p.push(box(0,-5,30,28,18,1,"slate"));
    for(let z=0;z<9;z++){
      p.push(box(0,-5,31+z,27-z*1.25,17-z*1.88,.55,z===0?"deep":"steel"));
    }
    p.push(rod(-17,-5,40,17,-5,40,1,"slate"),
      rod(-27,-22,31,-17,-5,40,.9,"slate"),rod(-27,12,31,-17,-5,40,.9,"slate"));
    // 一階の庇は塔と出窓の下を一続きに回る。柱の奥に縦長の開口が並ぶ。
    for(const x of [-27,-18,18,27]){
      p.push(box(x,12,9,3,1,5,"deepTeal"),rod(x,18,3,x,18,14,1,"steel"),
        rod(x,18,11,x-3,18,14,.8,"iv"),rod(x,18,11,x+3,18,14,.8,"iv"));
    }
    for(const x of [-21,21])p.push(box(x,14,14,12,7,.9,"deep"),
      box(x,14,15,11,6,.6,"slate"),box(x,14,16,10,5,.6,"slate"),
      box(x,18,7,9,.8,.65,"iv"),box(x,18,4,9,.8,.6,"steel"));
    // 左の塔は二層の窓を細い日除けで分け、その上に円錐屋根を載せる。
    p.push(taper(-22,11,17,19,8.5,8.5,1,"foam"),taper(-22,11,17,2,9,9,1,"ice"));
    for(const [dx,dy] of [[-8,-3],[-8,3],[-4,8],[2,8],[7,5]]){
      p.push(rod(-22+dx,11+dy,21,-22+dx,11+dy,25,1.6,"deepTeal"),
        rod(-22+dx,11+dy,30,-22+dx,11+dy,33,1.55,"deep"),
        rod(-22+dx,11+dy,30,-22+dx,11+dy,32,1.16,"steel"));
    }
    p.push(taper(-22,11,26,1,11,9,1,"slate"),taper(-22,11,36,1,10,10,1,"deep"),
      taper(-22,11,37,16,10,2,1,"slate"),taper(-22,11,53,2,4,2,1,"deep"),
      taper(-22,11,55,3,2,1,1,"slate"),rod(-22,11,57,-22,11,61,.85,"bronze"),
      rod(-24,11,60,-20,11,60,.68,"bronze"));
    // 北側の出窓は深い日除けを挟んで、低い多面屋根に納める。
    p.push(box(21,10,24,9,8,7,"foam",3),box(21,10,17,9,8,1,"ice",1));
    for(const [x,y] of [[14,16],[20,18],[26,17],[30,12]]){
      p.push(box(x,y,22,1.7,1,3,"deepTeal"),box(x,y,29,1.7,1,1,"slate"));
    }
    p.push(box(21,10,26,11,10,.8,"slate",.75),box(21,10,32,10,9,1,"deep",1),
      box(21,10,33,9,8,.6,"steel"),rod(14,16,35,28,16,35,.72,"bronze"));
    for(const x of [14,21,28])p.push(rod(x,16,33,x,16,36,.75,"patina"));
    // 白い縁の急な切妻。破風の木組みは屋根面よりも手前。
    p.push(box(0,13,23,11,4,7,"ice"),box(0,17,23,6,1,5,"deepTeal"));
    for(let i=0;i<19;i++){
      const edge=13-i*.66;
      p.push(box(0,6,30+i,edge,12,.55,"foam"),
        box(-edge,7,30+i,1.1,13,.6,"slate"),box(edge,7,30+i,1.1,13,.6,"steel"));
    }
    p.push(rod(0,-6,49,0,20,49,.9,"slate"),rod(-13,20,30,0,20,49,1,"iv"),
      rod(13,20,30,0,20,49,1,"iv"),rod(0,20,32,0,20,46,.8,"slate"),
      box(0,20,32,10,1,.6,"steel"),box(0,20,38,6,1,.7,"slate"),
      box(0,18,29,12,2,1,"iv"),
      box(0,18,23,.7,.7,5,"iv"),box(0,17,16,12,4,1,"steel"),
      box(0,21,17,12,1,.7,"iv"),box(0,21,21,12,.8,.9,"iv"));
    for(let x=-10;x<=10;x+=4)p.push(rod(x,21,17,x,21,21,.9,"steel"));
    for(const s of [-1,1])p.push(box(3*s,20,38,.65,1,5,"slate"),box(7*s,20,35,.65,1,2,"slate"));
    p.push(box(0,17,23,9,1,3,"deepTeal"),box(0,18,23,.7,1,5,"iv"),
      box(0,19,26,10,.9,.65,"iv"),rod(-4,19,27,-4,19,20,.8,"iv"),
      rod(4,19,27,4,19,20,.8,"iv"),box(0,19,27,10,1,.6,"slate"));
    p.push(box(0,13,9,9,1,7,"umber"),box(0,14,8,6.5,1,7.6,"ink"),
      box(0,16,2,9,4,1,"steel"),box(0,20,1,10,2,1,"iv"),box(0,23,.4,11,1,.5,"ash"));
    for(const x of [-10,10]){
      p.push(box(x,19,5,1.6,1.6,2,"steel"),rod(x,19,6,x,19,16,1,"iv"),
        rod(x,19,12,x*.65,19,16,.9,"iv"),rod(x,19,12,x,15,16,.9,"iv"),
        box(x,19,14,1.5,1.5,1,"ice"),box(x*.78,15,9,1,1,5,"tea"));
    }
    p.push(box(0,23,1,5,2.8,1.1,"void"));
    return p;
  }

  const colors={
    lawn:"#a8bd69",blade:"#9db862",fresh:"#91ae60",hay:"#b4bf73",straw:"#bfbe7d",
    turf:"#93b46b",mown:"#98b96c",under:"#799955",leaf:"#71905a",orchard:"#89a25b",
    shade:"#618652",roots:"#a6905e",grassEdge:"#aeb167",path:"#c4b482",grit:"#bba575",
    paving:"#d2be9e",mortar:"#b6a68e",wall:"#e0dac7",gravel:"#e1cda7",terracotta:"#bd8566",
    verge:"#849356",gutter:"#676b74",asphalt:"#85818a",tar:"#7e7e87",lanes:"#efdfb3",
    zebra:"#e8e4cf",pink:"#e2a993",lemon:"#e5c962",chalk:"#dde3bd",crease:"#f8efcf",
    clay:"#c9a574",dust:"#c6b37e",brick:"#b97255",mulch:"#8c784e",bed:"#a6b744"
  };
  const {noise,hash}=createFieldTerrainGrid();
  const trees=[
    [305,410,79,67,"pink"],[308,597,90,83,"lemon"],[389,762,93,101,"pink"],
    [325,-261,61,75,"lemon"],[399,-417,82,80,"pink"],[469,-548,84,95,"leaf"],
    [477,575,78,75,"leaf"],[542,755,105,84,"leaf"],[450,479,81,76,"leaf"],
    [1170,103,82,67,"pink"],[1273,-64,116,103,"leaf"],[1325,220,73,83,"lemon"],
    [1118,385,110,80,"leaf"],[958,503,84,77,"lemon"],[501,-240,67,71,"leaf"],
    [580,-633,66,95,"lemon"],[874,-582,105,94,"leaf"],[1051,-212,69,80,"pink"]
  ];
  // 歩道の出口から生じる踏み分け。乾季の草が疎らな帯に、さらに細い土の筋が入る。
  const paths=[
    [[265,0],[352,5],[425,36],[525,79],[631,94],[708,89],[824,52],[937,-2],[1116,-45],[1472,-208]],
    [[267,-151],[331,-149],[457,-206],[487,-288],[496,-388],[549,-538],[638,-638],[801,-742]],
    [[352,5],[395,-53],[457,-206],[581,-204],[767,-208],[895,-197],[1030,-124],[1116,-45]],
    [[267,322],[353,305],[447,275],[530,235],[548,163],[525,79]],
    [[353,305],[388,464],[413,539],[518,612],[612,642],[744,667],[827,630]],
    [[530,235],[630,205],[773,200],[903,249],[979,336],[993,438],[965,528],[827,630]],
    [[937,-2],[952,123],[960,236],[979,336],[1152,264],[1372,319]]
  ];
  const footsteps=indexTerrainFeatures(paths.map(points=>({shape:"path",points,width:16,edge:16})));
  const walkableMaterials=new Set(["lawn","blade","fresh","hay","straw","grassEdge","path","grit",
    "paving","mortar","wall","gravel","terracotta","verge","gutter","asphalt","tar","lanes","zebra",
    "orchard","under","leaf","shade","roots","pink","lemon","mulch","bed"]);

  // +u を東とし、通りの西に屋敷の前庭、東にピッチ・ウォークを通す。
  function sample(u,v){
    const coarse=noise((u+53)/133,(v+17)/106),fine=noise(u/21,v/22);
    const grain=hash(Math.floor(u/3.5),Math.floor(v/3.5)),abs=Math.abs;
    let z=0,material;
    if(u<124){
      material=coarse>.66?"orchard":fine>.54?"under":"fresh";
      const dr=abs(v-238);
      if(dr<31)return {z,material:dr>25?"mortar":dr>20?"paving":dr<2&&u%42>19?"lanes":"tar"};
      if(u< -155)return {z:3.5,material:coarse>.5?"leaf":"shade"};
      if(u< -80&&abs(v)<114)material=fine>.65?"paving":"mortar";
      const yard=abs(v-151),castle=abs(v+154),college=abs(v-339);
      if( (u>5&&abs(v)<79) || (u> -2&&yard<57) || (u>8&&castle<64) || (u> -15&&college<69) ){
        material=grain>.72?"blade":"lawn";
      }
      const loop=Math.hypot((u-70)*1.6,v*.82);
      if(loop<48||u>45&&abs(v)<18||u>8&&yard<12||u>20&&castle<13||u> -10&&college<17)
        material=grain>.86?"paving":"gravel";
      if(loop>32&&loop<38)material="terracotta";
      if(u>103&&abs(v)<80&&abs(v)>21){
        const d=Math.hypot(117-u,(abs(v)-22)%27-13);
        if(d<13)material=d<10?(grain<.1?"lemon":"mulch"):"bed";
      }
      if(abs(u-119)<2&&abs(v)>21&&yard>13&&castle>14&&college>21)material="wall";
      if(abs(u-114)<3&&v>368&&v<427)material="brick";
      if(abs(v-80)<3||abs(v+83)<3)material=u<104?"shade":"verge";
      if(u< -25&&abs(v)>90&&coarse<.3)material="leaf";
      if(u< -130&&abs(v)>134)z=3.5;
      return {z,material};
    }
    if(u<283){
      const college=abs(v-339),front=abs(v),cross=front<=32||college<=20;
      const edge=abs(u-191);
      if(u<154&&abs(v-238)<20)return {z,material:"tar"};
      if(u<144||u>=240&&u<276){
        if(cross||abs(v+154)<13||abs(v-151)<12)return {z,material:"gravel"};
        material=abs(v)%27<3||abs(u-260)<2?"mortar":"paving";
      }else if(u>=276){
        material=front<10||abs(v+151)<9||abs(v-322)<8?"path":grain>.67?"fresh":"verge";
      }else if(edge>=42){
        material=cross?"paving":edge>45?"wall":"gutter";
      }else{
        material=grain>.8?"tar":"asphalt";
        if(cross){
          if(abs((u-191)%14)<4)material="zebra";
        }else if(abs(edge-14)<2&&abs(v)%44<23)material="lanes";
        else if(edge>37&&abs(v-238)>25)material="zebra";
      }
      return {z,material};
    }
    // 草地の起伏は外周の窪みと木立の根元に限る。
    const hollow=Math.hypot((u-435)/180,(v+503)/185);
    if(hollow<1.2)z=hollow<.72?-7:-3.5;
    if(u>1010&&v>300)z=3.5*Math.max(0,Math.min(3,Math.floor((v-302-30*Math.sin(u/84)-Math.max(0,1170-u))/93)));
    const dry=.64*coarse+.30*fine+.06*grain;
    material=dry>.79?"straw":dry>.64?"hay":dry>.42?"lawn":dry>.24?"blade":"fresh";
    for(const road of footsteps(u,v)){
      const w=road.weight(u,v)+.23*(fine-.5)+.1*(grain-.5);
      if(w>.69)material=grain<.21?"grit":"path";
      else if(w>.32)material="grassEdge";
    }
    // 北の練習場。ゴールの支柱とゴールラインの座標を合わせる。
    const a=abs(u-759),b=abs(v+387);
    if(a<209&&b<145){
      material=Math.floor((u-548)/32)%2?"turf":"mown";
      if(a>166&&Math.hypot((a-191)*.85,b)<26+fine*7)material="dust";
      const circle=Math.hypot(a,b);
      if(abs(a-198)<2.2&&b<134||abs(b-132)<2.2&&a<199||
          a<198&&b<132&&(a<2||abs(circle-40)<2.2||circle<4||
          abs(a-143)<2.1&&b<77||a>143&&abs(b-76)<2.2||
          abs(a-178)<2&&b<42||a>178&&abs(b-41)<2||Math.hypot(a-162,b)<3.6))
        material="chalk";
    }
    // 南のクリケット場。境界ロープの内側に短く刈った楕円と土のピッチを残す。
    const east=abs(u-734),south=abs(v-426),bound=Math.hypot(east,south*1.13);
    if(bound<203){
      material=fine>.75?"mown":coarse>.57?"lawn":"turf";
      if(abs(bound-195)<2.3)material="chalk";
      if(east<15&&south<70)material=grain>.73?"dust":"clay";
      if((abs(south-51)<2||abs(south-42)<2)&&east<18||abs(east-13)<2&&south>42&&south<61)material="crease";
    }
    if(v>190||v< -190||u>1020){
      for(const [x,y,rx,ry,blossom] of trees){
        if(abs(u-x)>rx+9||abs(v-y)>ry+9)continue;
        const d=Math.hypot((u-x)/rx,(v-y)/ry)+.18*(fine-.5);
        if(d>1||bound<199||a<201&&b<136)continue;
        if(d<.17)material="roots";
        else if(blossom!=="leaf"&&grain<.36*(1-d)+.04)material=blossom;
        else if(d<.53)material="shade";
        else if(d<.81)material="leaf";
        else material="under";
      }
    }
    return {z,material};
  }
  const terrain={
    base:"land",features:[],colors,color:colors.lawn,sample,walkableMaterials,
    build(renderer,camera){
      return bakeRegionalSurface(renderer,camera,this,412,4,[.7,.81,.92,1,1.09,1.18,1.26]);
    }
  };

  function maravalEstates(add){
    // 通りの北隣。ルームオアの腰折れ屋根には丸い屋根窓が並ぶ。
    const roomor=[
      box(0,-1,1,31,17,1,"tan"),box(0,-3,13,28,12,11,"apr"),
      box(0,-3,14,29,13,1,"iv"),box(0,11,12,32,5,1,"iv"),
      box(0,14,24,33,5,1,"iv"),box(0,16,15,32,.9,.8,"bronze"),
      box(0,16,12,32,.8,.7,"deepTeal"),box(0,9,6,5,1,6,"deep"),
      box(0,-1,25,33,18,1,"redTile")
    ];
    for(let z=0;z<10;z++){
      const d=z<6?z*.42:2.4+(z-6)*2.1;
      roomor.push(box(0,-1,26+z,32-d,17-d,.6,z<6?"redTile":"clay"));
    }
    for(const x of [-26,-13,0,13,26]){
      roomor.push(box(x,10,19,3,1,4,"deepTeal"),oval(x,10,22,3,1,2,"deepTeal"),
        box(x,16,29,3,1.5,3,"iv"),oval(x,16,32,3,1.5,2,"iv"),
        box(x,18,30,1,1,2,"sky"));
      if(x)roomor.push(box(x,10,6,3,1,4,"deepTeal"));
    }
    for(const x of [-31,-20,-7,7,20,31]){
      roomor.push(rod(x,16,2,x,16,24,1,"iv"),rod(x,16,18,x+3,16,23,.9,"iv"),
        rod(x,16,18,x-3,16,23,.9,"iv"),rod(x,16,7,x+3,16,11,.85,"iv"));
    }
    for(const x of [-28,28]){
      roomor.push(box(x,7,25,5,7,4,"iv"),taper(x,8,29,8,7,3,1,"redTile"),
        oval(x,8,38,2,2,2,"tea"));
    }
    for(const y of [-11,-3,5]){
      roomor.push(box(-28,y,7,1,2,4,"deepTeal"),box(-28,y,19,1,2,4,"cobalt"),
        rod(-31,y,1,-31,y,24,1,"iv"));
    }
    add("アンバード邸の屋根窓と鉄のバルコニー",roomor,30,-154,1.18);

    // 南隣は左右に張り出した妻と、三方へ折り返すヘイズ・コートのベランダ。
    const hayes=[
      box(0,-2,2,30,20,2,"sandstoneGray"),box(0,-3,15,24,14,12,"iv"),
      box(0,-3,15,30,20,1,"steel"),box(0,-3,26,31,21,1,"deep"),
      box(0,12,10,4,1,6,"umber"),box(0,12,20,4,1,4,"deepTeal"),
      box(0,17,2,7,3,1,"iv"),box(0,21,1,8,2,1,"ash")
    ];
    for(let z=0;z<12;z++)hayes.push(box(0,-5,27+z,30-z*.35,19-z*1.6,.6,"slate"));
    for(const x of [-15,15]){
      hayes.push(box(x,11,22,9,6,5,"foam"),box(x,13,27,10,7,1,"iv"));
      for(let z=0;z<14;z++){
        const span=10-.7*z;
        hayes.push(box(x,9,28+z,span,9,.55,"iv"),
          box(x-span,8,28+z,1,12,.6,"slate"),box(x+span,8,28+z,1,12,.6,"slate"));
      }
      hayes.push(rod(x-10,20,28,x,20,42,.95,"steel"),rod(x+10,20,28,x,20,42,.95,"steel"),
        box(x,19,32,2,1,2,"patina"),box(x,19,20,7,1,.7,"steel"));
      for(const dx of [-4,3])hayes.push(box(x+dx,18,23,2,1,3.1,"deepTeal"),
        box(x+dx,12,10,2,1,4,"patina"));
    }
    for(const x of [-29,-21,-13,-6,6,13,21,29]){
      hayes.push(rod(x,17,3,x,17,14,1,"iv"),box(x,17,13,2,1.3,1,"iv"));
    }
    for(const y of [-19,-10,0,10]){
      hayes.push(rod(-29,y,3,-29,y,25,.9,"iv"),box(-24,y,9,1,2,4,"deepTeal"),
        box(-24,y,21,1,2,3,"slate"));
    }
    hayes.push(rod(-29,-20,19,-29,16,19,.9,"iv"),rod(-29,-20,7,-29,16,7,.8,"iv"),
      box(0,17,15,30,1,.65,"iv"),rod(-26,-5,39,26,-5,39,.9,"deep"));
    add("ヘイズ・コートの双切妻と回廊",hayes,11,151,1.56);

    // 赤い校舎。塔のすぐ下に登校口があり、南側にも時計の文字盤を向ける。
    const qrc=[
      box(0,-3,1,33,14,1,"slate"),box(0,-4,14,32,12,12,"redTile"),
      box(0,-4,4,33,13,1,"steel"),box(0,-4,14,33,13,1,"steel"),
      box(0,-4,25,34,14,1,"ash"),box(0,-4,27,34,14,1,"deep")
    ];
    for(let z=0;z<7;z++)qrc.push(box(0,-5,28+z,33-z,13-z*1.8,.6,"slate"));
    for(const x of [-27,-19,-11,11,19,27]){
      for(const z of [8,19]){
        qrc.push(oval(x,9,z+2,2.4,1,2.6,"deepTeal"),box(x,9,z,2.3,1,2.3,"deepTeal"),
          box(x,10,z-3,3,1,.6,"steel"));
      }
      qrc.push(box(x-3,9,14,.9,1,11,"ash"));
    }
    for(const y of [-12,-4,4]){
      qrc.push(box(-32,y,9,1,1.7,3,"ink"),box(-32,y,20,1,1.7,3,"deepTeal"),
        box(-33,y,24,1,2,.55,"iv"));
    }
    qrc.push(box(0,8,19,8,8,18,"redTile"),box(0,15,7,5,1,6,"ink"),
      oval(0,15,12,5,1,4,"ink"),box(0,16,17,8,1,.8,"steel"),
      box(0,9,26,9,9,1,"steel"),box(0,9,38,9,9,1,"ash"),
      box(0,9,42,8,8,5,"clay"),box(0,9,48,9,9,1,"slate"));
    for(const x of [-7,7]){
      for(const y of [2,16])qrc.push(box(x,y,24,1.2,1.2,23,"steel"),
        box(x,y,42,1.6,1.6,5,"ash"),oval(x,y,49,1.5,1.5,2,"iv"));
    }
    for(const x of [-3,3]){
      qrc.push(box(x,16,22,1.3,1,3,"cobalt"),box(x,17,42,1.4,1,3,"deep"),
        box(-8,9+x,42,1,1.4,3,"deep"));
    }
    qrc.push(oval(0,17,32,5.5,1,5.5,"charcoal"),oval(-8,9,32,1,5.5,5.5,"charcoal"),
      oval(0,18,32,4.6,1.1,4.6,"iv"),oval(-9,9,32,1.1,4.6,4.6,"iv"),
      rod(0,19,35,0,19,32,.7,"charcoal"),rod(0,19,32,3,19,31,.7,"charcoal"),
      rod(-10,9,35,-10,9,32,.7,"charcoal"),rod(-10,9,32,-10,6,31,.7,"charcoal"),
      oval(0,9,50,8,8,7,"red"),taper(0,9,54,5,6,1,1,"redTile"),
      rod(0,9,57,0,9,61,1,"bronze"),oval(0,9,61,1,1,1,"gold"));
    add("クイーンズ・ロイヤル・カレッジの時計塔",qrc,22,339,2.03);

    const mews=[
      box(0,0,7,31,12,7,"foam"),box(-13,13,6,5,1,6,"wood"),box(16,13,8,9,1,4,"deepTeal"),
      box(16,14,8,1,1,4,"iv"),box(-31,0,8,1,5,4,"steel"),box(0,0,14,33,14,1,"slate"),
      box(-10,-2,15,23,12,1,"steel"),box(-11,-3,17,21,9,1,"steel"),
      box(-12,-4,19,19,6,1,"steel"),box(-12,-5,21,17,3,1,"slate"),
      box(24,-2,18,9,11,3,"iv"),box(24,-2,22,10,12,1,"deepTeal"),
      box(24,-2,24,6,9,1,"patina"),box(24,-2,26,3,6,1,"patina")
    ];
    add("旧厩の敷地に建つミューズ別棟",mews,-89,-15,1.54);

    const southGate=[box(0,0,1,31,1.5,1,"steel"),box(0,0,9,31,1,.8,"bronze")];
    for(let x=-30;x<31;x+=5)southGate.push(rod(x,0,1,x,0,11,.73,"charcoal"));
    southGate.push(box(-31,0,7,2,2,7,"ash"),box(-31,0,14,3,3,1,"iv"),oval(-31,0,17,2,2,2,"iv"));
    add("校門北の鉄柵と灯柱",southGate,117,288,1.03);
    const collegeWalk=[
      box(-29,0,7,2.5,2.5,7,"steel"),box(-29,0,14,3,3,1,"iv"),
      oval(-29,0,17,2,2,2,"iv"),box(-13,0,8,10,2,5,"deepTeal"),
      box(-13,0,14,11,3,1,"steel"),box(-13,2,9,8,.6,.75,"gold"),
      box(-13,2,6,4,.7,.55,"iv"),box(13,0,3,15,2,3,"tan")
    ];
    add("時計塔への道の脇の校名板",collegeWalk,117,394,1.2);
  }

  function housesGarden(add){
    add("ミューズの裏のマンゴー",[
      rod(2,2,1,-5,0,22,4.2,"umber"),rod(-5,0,19,-19,4,28,2.2,"wood"),
      rod(-5,0,17,20,1,21,2,"umber"),rod(-5,0,21,3,-5,35,2.6,"umber"),
      oval(-19,4,30,12,11,11,"moss"),oval(19,3,29,14,13,12,"moss"),
      oval(-5,-12,36,19,14,12,"moss"),oval(8,8,34,14,14,10,"lime"),
      oval(-5,4,44,14,10,8,"moss"),oval(-21,14,23,2.6,2.6,3,"sun"),
      oval(-15,14,21,2,2,3,"gold"),oval(21,14,24,2.5,2,3,"tea")
    ],-156,57,1.73,18);
    add("南塀の斑入り低木とブーゲンビリア",[
      box(0,-1,5,29,1,5,"tan"),rod(-10,2,5,0,2,17,1,"wood"),rod(0,2,17,10,2,5,1,"wood"),
      rod(-19,1,0,-14,1,11,1.4,"wood"),rod(-14,1,10,10,1,14,1,"wood"),
      oval(-15,2,11,9,4,5,"moss"),oval(-7,4,14,9,4,4,"berry"),
      oval(1,3,16,6,4,5,"pink"),oval(12,2,13,8,3,4,"berry"),
      oval(-24,4,4,7,4,4,"lime"),oval(19,4,4,13,5,5,"moss"),
      oval(9,4,3,7,4,3,"lime"),oval(21,6,7,3,2,2,"iv")
    ],10,79,1.13,90);
    add("司教館の庭のプルメリア",[
      rod(-3,-3,0,1,0,13,3,"wood"),rod(1,0,13,13,5,25,2.2,"wood"),
      rod(13,5,25,11,6,34,1.2,"wood"),rod(13,5,24,25,5,28,1.6,"tan"),
      rod(0,0,12,-21,-4,22,1.7,"wood"),rod(-20,-4,22,-25,3,30,1.6,"tan"),
      rod(-5,0,14,-8,-10,31,2,"wood"),oval(12,6,33,9,6,4,"moss"),
      oval(23,5,30,8,7,6,"lime"),oval(-7,-9,33,14,8,7,"moss"),
      oval(-22,3,29,10,7,7,"moss"),oval(-11,4,31,7,7,4,"lime"),
      oval(7,5,36,4,3,2,"iv"),oval(24,9,32,3,3,3,"iv"),oval(-25,8,31,4,3,3,"iv"),
      oval(-12,4,35,3,3,2,"iv"),oval(8,-8,2,9,5,3,"moss")
    ],34,198,1.03,-8);
    add("校舎裏手のヤシと木陰",[
      rod(-9,0,1,-8,-2,18,3.1,"tan"),rod(-8,-2,18,-3,0,44,2.3,"wood"),
      rod(-3,0,44,-23,3,47,2.4,"moss"),rod(-23,3,47,-33,6,39,2,"lime"),
      rod(-3,0,44,16,-8,50,3.1,"moss"),rod(16,-8,50,24,-12,43,2.1,"moss"),
      rod(-3,0,44,18,9,44,3.5,"lime"),rod(18,9,44,24,10,36,2,"moss"),
      rod(-3,0,44,0,16,49,3.4,"moss"),rod(0,16,49,6,28,39,2.6,"moss"),
      rod(-3,0,44,-14,-7,55,3.3,"lime"),rod(-3,0,44,-17,13,42,3,"moss"),
      rod(-17,13,42,-20,19,35,2,"moss"),oval(-18,0,4,13,8,5,"moss"),
      oval(9,2,7,18,8,7,"lime"),oval(19,0,9,10,7,7,"moss")
    ],-81,318,1.55,13);
    add("北の庭の木立",[
      rod(-12,0,0,-12,1,24,3,"umber"),rod(-12,0,16,-22,-2,24,2,"umber"),
      rod(12,0,0,18,0,32,3.4,"wood"),rod(16,1,18,4,4,32,2,"wood"),
      oval(-23,-2,26,10,9,9,"moss"),oval(-10,2,29,13,11,11,"lime"),
      oval(15,0,37,18,14,15,"moss"),oval(7,3,46,10,9,9,"lime"),
      oval(-1,-2,3,13,8,4,"moss")
    ],-66,-165,1.34,5);
    add("アンバード邸北端の白門柱",[
      box(0,0,1,26,2,1,"iv"),box(-22,0,10,2,2,9,"tan"),box(-22,0,20,3,3,1,"iv"),
      box(24,0,8,2,2,7,"tan"),box(24,0,16,3,3,1,"iv"),
      rod(-20,0,10,22,0,10,1.1,"patina"),rod(-20,0,5,22,0,5,.9,"bronze"),
      oval(-8,-4,7,11,6,7,"moss"),oval(8,-3,4,10,5,4,"lime")
    ],116,-240,1.26);
    add("並木の端の細葉のヤシ",[
      rod(6,3,0,2,4,30,2.7,"sandstoneGray"),rod(2,4,30,0,3,45,2,"lime"),
      rod(0,3,45,-20,8,53,2.7,"moss"),rod(-20,8,53,-30,11,46,1.8,"moss"),
      rod(0,3,45,-4,-13,52,2.3,"lime"),rod(-4,-13,52,-7,-24,48,2.1,"moss"),
      rod(0,3,45,13,1,54,3,"lime"),rod(13,1,54,29,-1,49,2.1,"moss"),
      rod(0,3,45,12,14,47,3,"moss"),rod(12,14,47,23,24,37,1.5,"moss"),
      rod(0,3,45,-16,3,45,2.4,"lime"),rod(-16,3,45,-21,-2,36,1.8,"moss"),
      oval(4,4,43,3,3,3,"gold"),oval(-9,0,4,11,5,5,"moss")
    ],71,-261,1.44,4);
  }

  function westWalk(add){
    // 西側のココナツ売り。透かしのある金属の骨組みに、冷蔵箱と果実台を載せる。
    const coconut=[
      box(0,0,6,18,8,3,"deepTeal"),box(0,0,9,19,9,1,"tea"),
      box(5,9,6,10,.8,2.4,"sea"),box(-10,9,6,4,.8,2,"gold"),
      box(-10,-3,13,6,4,3,"ice"),box(-10,-3,17,7,5,.6,"iv"),
      box(3,5,11,13,4,1,"tan"),box(7,0,13,8,4,1,"wood")
    ];
    for(const x of [-15,15]){
      coconut.push(oval(x,8,4,4,1.6,4,"charcoal"),oval(x,9,4,2,1,2,"steel"),
        oval(x,-8,4,4,1.6,4,"bronze"),rod(x,8,8,x,8,23,1,"patina"),
        rod(x,-8,8,x,-8,23,1,"patina"),rod(x,8,17,x*.6,8,23,.85,"gold"),
        rod(x,8,18,x,2,23,.86,"gold"),rod(x,-8,18,x,-2,23,.86,"gold"));
    }
    for(const [x,y,z,c] of [[-8,6,13,"gold"],[-4,4,14,"moss"],[0,6,14,"lime"],
      [5,6,14,"gold"],[9,6,14,"lime"],[13,5,14,"moss"],[3,-1,16,"lime"],
      [8,0,16,"gold"],[12,-2,15,"lime"],[8,2,18,"sun"]]){
      coconut.push(oval(x,y,z,2.3,2,2.6,c));
    }
    coconut.push(box(0,0,23,21,11,1,"deepTeal"),box(0,0,25,20,9,1,"sea"),
      box(0,0,27,18,6,1,"ice"),rod(-19,0,29,19,0,29,1.25,"cobalt"),
      box(-21,0,24,1,10,1,"gold"),box(21,0,24,1,10,1,"gold"),
      rod(-14,9,22,14,9,22,.85,"gold"),oval(-24,3,2,5,4,2,"tan"),
      oval(-22,4,4,2.8,2.8,2,"lime"),oval(-27,2,4,2.5,2,2,"sun"));
    add("カレッジ向かいのココナツ売り",coconut,298,338,1.62,180);
    add("園路沿いの閉じた売り台",[
      box(0,0,7,17,9,4,"redTile"),box(-1,0,11,19,10,1,"wood"),
      box(0,-4,16,17,3,5,"clay"),box(0,5,14,16,1,3,"tan"),
      rod(-16,8,8,-16,8,23,1,"charcoal"),rod(16,8,8,16,8,23,1,"charcoal"),
      rod(-16,8,18,-11,8,22,1,"iv"),rod(16,8,18,11,8,22,1,"iv"),
      box(0,0,22,21,12,1,"sun"),box(0,0,24,19,8,1,"red"),
      box(0,0,26,18,5,1,"redTile"),box(-21,0,4,4,7,4,"patina"),
      oval(-12,9,4,4,1,4,"bronze"),oval(13,9,4,4,1,4,"bronze"),
      oval(-11,-9,4,4,1,4,"bronze"),oval(12,-9,4,4,1,4,"bronze")
    ],299,516,1.43,180);
    add("街路樹の下のベンチとくず入れ",[
      box(-8,0,5,16,4,1,"redTile"),box(-8,-4,10,16,1,2,"wood"),
      rod(-21,-4,0,-21,-4,12,1.2,"patina"),rod(4,-4,0,4,-4,12,1.2,"patina"),
      rod(-21,3,0,-21,3,5,1.2,"patina"),rod(4,3,0,4,3,5,1.2,"patina"),
      taper(16,1,0,12,4,5,1,"deepTeal"),taper(16,1,12,2,5,4,1,"sea"),
      oval(16,1,14,3,3,.7,"charcoal")
    ],297,258,1.25,180);
    add("プイの下の木製の案内板",[
      rod(-9,0,0,-9,0,21,1.2,"wood"),rod(9,0,0,9,0,21,1.2,"wood"),
      box(0,0,15,12,1,6,"patina"),box(0,1,15,9,.7,4,"iv"),
      box(-3,2,16,4,.6,2,"moss"),box(5,2,14,2,.6,2,"sea"),
      box(0,0,21,13,3,1,"tea")
    ],296,-351,1.19,180);
    add("歩道にかかるプイの薄紅の花房",[
      rod(-3,0,0,-4,1,20,4.8,"umber"),rod(-3,0,1,-18,5,1,2,"wood"),
      rod(-3,0,1,11,-6,1,2,"wood"),rod(-4,1,17,-19,3,28,3.2,"umber"),
      rod(-19,3,27,-27,-2,36,1.8,"wood"),rod(-17,3,27,-16,9,37,1.75,"wood"),
      rod(-4,1,15,14,2,27,3,"umber"),rod(14,2,27,26,9,31,2,"wood"),
      rod(13,2,26,15,-10,39,1.8,"wood"),rod(1,1,19,-1,-5,42,2,"wood"),
      rod(-2,-4,32,8,-6,39,1.6,"wood"),rod(-1,-3,33,-13,-12,42,1.3,"wood"),
      oval(-25,0,37,10,10,7,"berry"),oval(-22,8,38,9,8,6,"pink"),
      oval(-13,10,39,8,7,6,"gum"),oval(-12,-11,43,10,9,7,"pink"),
      oval(1,-6,45,12,12,9,"pink"),oval(11,-10,41,10,8,6,"gum"),
      oval(19,-6,39,10,8,8,"pink"),oval(26,7,33,9,10,6,"berry"),
      oval(19,11,34,10,8,5,"pink"),oval(6,7,39,7,7,5,"moss"),
      oval(-27,6,41,5,5,3,"pink"),oval(-7,6,43,7,5,5,"pink"),
      oval(1,1,52,6,5,4,"gum"),oval(14,-4,45,6,6,4,"pink"),
      oval(26,11,37,5,4,3,"gum"),oval(19,5,2,5,3,2,"pink")
    ],305,410,1.66,-11);
    add("太い二又から咲く黄色いプイ",[
      rod(2,-1,0,0,0,14,5,"sandstoneGray"),rod(0,0,12,10,3,30,3.6,"umber"),
      rod(0,1,13,-16,-3,34,3,"wood"),rod(7,3,23,24,4,35,2.2,"wood"),
      rod(9,3,28,5,6,43,2.1,"wood"),rod(22,4,34,27,11,43,1.4,"umber"),
      rod(-16,-3,33,-23,3,39,1.9,"wood"),rod(-11,0,26,-5,12,35,1.6,"umber"),
      rod(-16,-3,33,-15,-6,47,1.5,"wood"),rod(-15,-6,39,1,-9,52,1.4,"wood"),
      oval(-25,3,39,9,9,6,"sun"),oval(-24,5,43,9,6,5,"gold"),
      oval(-16,-8,47,10,11,8,"gold"),oval(-8,-1,48,8,9,6,"sun"),
      oval(1,-9,51,11,9,9,"gold"),oval(1,9,43,12,9,7,"sun"),
      oval(7,8,48,10,7,6,"gold"),oval(-9,14,38,10,7,6,"gold"),
      oval(17,0,38,9,9,6,"lime"),oval(24,8,42,11,9,7,"gold"),
      oval(28,3,38,6,6,5,"sun"),oval(11,-10,45,9,9,8,"gold"),
      oval(-18,9,4,9,5,4,"moss"),oval(-10,7,3,7,5,3,"lime")
    ],308,597,1.99,21);
    add("南端から芝へ傾く桃色の古木",[
      rod(-11,-1,1,-7,-2,21,5,"umber"),rod(-10,-1,1,-26,3,1,2.1,"umber"),
      rod(-7,-2,21,13,-2,37,3.3,"wood"),rod(10,-3,34,24,5,34,2,"wood"),
      rod(0,-2,25,7,14,34,2,"wood"),rod(-7,-1,18,-19,2,27,2.6,"umber"),
      rod(-19,2,27,-25,9,34,1.7,"wood"),rod(-18,2,25,-10,-7,36,1.5,"wood"),
      rod(12,-3,37,17,-8,47,1.6,"wood"),rod(13,-2,37,2,-3,44,1.7,"wood"),
      oval(-23,8,34,10,9,6,"gum"),oval(-13,-7,38,13,9,9,"berry"),
      oval(-12,0,40,11,9,7,"pink"),oval(1,-5,45,13,12,7,"gum"),
      oval(14,-8,48,10,12,7,"pink"),oval(18,-4,46,11,8,6,"gum"),
      oval(24,7,37,11,8,7,"pink"),oval(12,9,34,7,9,5,"moss"),
      oval(5,12,37,9,9,7,"pink"),oval(-4,15,39,6,6,5,"gum"),
      oval(-19,7,39,6,6,5,"pink"),oval(24,10,43,5,6,4,"gum")
    ],389,762,2.36,-14);
    add("自転車を寄せた歩道柵",[
      rod(-18,-3,1,-18,-3,16,1.2,"steel"),rod(18,-3,1,18,-3,16,1.2,"steel"),
      rod(-18,-3,16,18,-3,16,1.1,"steel"),"r -11 2 7 6 1.1 y charcoal","r 11 2 7 6 1.1 y charcoal",
      rod(-11,2,7,0,2,7,1.2,"red"),rod(-11,2,7,-3,2,15,.9,"red"),
      rod(-3,2,15,0,2,7,1,"redTile"),rod(-3,2,15,7,2,15,1,"red"),
      rod(0,2,7,7,2,15,1,"red"),rod(11,2,7,7,2,18,.9,"steel"),
      rod(7,0,18,7,6,18,1,"charcoal"),box(-4,2,16,2,1,1,"ink")
    ],295,460,1.04);
    add("北の小径に落花を散らすプイ",[
      rod(0,3,0,5,1,24,3.5,"wood"),rod(5,1,24,-3,-3,39,2.3,"wood"),
      rod(4,1,20,-14,6,25,2.3,"umber"),rod(-14,6,25,-25,13,32,1.3,"wood"),
      rod(-15,6,25,-19,-3,35,1.6,"wood"),rod(5,0,22,20,-2,27,2.1,"umber"),
      rod(20,-2,27,26,4,36,1.5,"wood"),rod(0,0,32,12,5,37,1.5,"wood"),
      oval(-24,13,34,8,8,6,"sun"),oval(-19,-2,36,12,10,7,"gold"),
      oval(-14,8,34,8,6,5,"gold"),oval(-4,-4,41,10,9,8,"sun"),
      oval(-5,1,45,9,8,6,"gold"),oval(8,4,40,8,9,6,"gold"),
      oval(20,-1,32,10,9,6,"gold"),oval(25,3,37,9,6,6,"sun"),
      oval(19,6,37,7,8,6,"gold")
    ],325,-261,1.6,4);
    add("窪地の広がる花枝",[
      rod(-1,0,0,0,-2,17,4,"sandstoneGray"),rod(0,-2,14,-15,-8,31,3,"umber"),
      rod(-15,-8,31,-23,-9,39,1.8,"wood"),rod(-11,-6,25,-27,8,27,1.7,"wood"),
      rod(0,-2,16,22,-1,30,2.7,"umber"),rod(17,-1,27,22,9,39,1.7,"wood"),
      rod(5,0,19,4,0,36,2,"wood"),rod(5,0,33,-5,4,39,1.4,"wood"),
      oval(-22,-8,41,11,10,6,"pink"),oval(-16,4,34,10,11,6,"gum"),
      oval(-26,9,31,8,7,5,"berry"),oval(-6,5,41,11,12,7,"pink"),
      oval(4,2,38,11,12,7,"berry"),oval(15,-9,34,13,10,7,"gum"),
      oval(24,-1,32,10,7,5,"pink"),oval(23,10,40,10,8,7,"pink"),
      oval(16,9,44,6,6,6,"gum"),oval(-10,7,43,6,6,6,"gum"),
      oval(-7,-12,40,9,7,6,"moss")
    ],399,-417,1.56,22);
  }

  function cricketAndFootball(add){
    // 芝の西端は奥へ張った網。反対側は支え棒を斜めに下ろす可動枠。
    const westGoal=[
      rod(-21,0,0,-21,0,16,1.3,"iv"),rod(21,0,0,21,0,16,1.3,"iv"),
      rod(-21,0,16,21,0,16,1.35,"iv"),rod(-21,-11,0,21,-11,0,1,"steel"),
      rod(-21,-6,15,21,-6,15,.7,"steel")
    ];
    for(const x of [-21,21]){
      westGoal.push(rod(x,0,16,x,-6,15,.95,"iv"),rod(x,-6,15,x,-11,0,.95,"steel"),
        rod(x,-11,0,x,0,0,1,"steel"));
    }
    for(const x of [-15,-8,0,8,15])westGoal.push(rod(x,0,16,x,-6,15,.68,"foam"),rod(x,-6,15,x,-11,0,.65,"foam"));
    westGoal.push(rod(-21,-9,6,21,-9,6,.6,"foam"),rod(-21,-7,11,21,-7,11,.6,"foam"));
    add("西ゴールの丸柱と網",westGoal,561,-387,1.29);
    const eastGoal=[
      rod(-21,0,0,-21,0,16,1.3,"iv"),rod(21,0,0,21,0,16,1.3,"iv"),
      rod(-21,0,16,21,0,16,1.35,"iv"),rod(-21,-10,0,21,-10,0,1,"deepTeal"),
      rod(21,-10,0,21,0,0,1,"steel"),rod(-21,-10,0,-21,0,0,1,"steel"),
      rod(21,-10,0,21,0,16,1,"steel"),rod(-21,-10,0,-21,0,16,1,"steel"),
      rod(-21,-6,7,21,-6,7,.85,"foam")
    ];
    for(const x of [-13,-4,4,13])eastGoal.push(rod(x,-10,0,x,0,16,.75,"foam"));
    eastGoal.push(oval(14,-7,2,2.6,2.6,2.6,"iv"),oval(14,-5,2,1,1,1,"ink"));
    add("東ゴールとボール",eastGoal,957,-387,1.29,180);
    add("サイドライン脇の給水台",[
      rod(-21,0,0,-21,0,7,1.5,"steel"),rod(15,0,0,15,0,7,1.5,"steel"),
      box(-3,0,7,23,5,1,"wood"),box(-14,0,12,7,4,4,"red"),
      box(-14,0,16,7,5,1,"iv"),taper(6,0,8,10,4,4,1,"sun"),taper(6,0,18,2,4,4,1,"foam"),
      box(25,-1,5,6,6,5,"sky"),box(25,-1,11,6,6,1,"iv"),oval(-28,5,2,4,5,2,"deepTeal")
    ],735,-547,1.34,90);
    add("練習場のコーンとボールかご",[
      box(7,0,2,9,6,1,"deepTeal"),
      box(7,0,8,9,6,1,"patina"),rod(0,5,2,0,5,8,1,"steel"),rod(14,5,2,14,5,8,1,"steel"),
      oval(2,-1,10,3.2,3.2,3.2,"iv"),oval(11,1,10,3.5,3.5,3.5,"gold"),
      oval(7,0,14,3.4,3.4,3.4,"foam"),oval(7,1,16,1,1,1,"ink"),
      box(-22,2,.7,4,4,.6,"redTile"),taper(-22,2,0,8,4,1,1,"sun"),
      box(-10,-1,.7,4,4,.6,"red"),taper(-10,-1,0,11,4,1,1,"red")
    ],844,-227,1.25,90);
    add("芝脇の控えベンチ",[
      box(0,1,5,28,4,1,"tea"),rod(-22,-1,0,-22,-1,5,1.7,"patina"),
      rod(22,-1,0,22,-1,5,1.7,"patina"),rod(-22,-2,0,-22,-6,10,1,"patina"),
      rod(22,-2,0,22,-6,10,1,"patina"),box(0,-6,10,28,1,2,"wood"),
      box(-13,2,7,5,4,1,"ice"),box(-13,5,4,5,1,3,"sky"),oval(12,5,3,6,4,3,"cobalt")
    ],716,-225,1.27,-90);

    // 一対のウィケットは南北の白いクリースの中央。各3本の柱の頭にベイルを渡す。
    const wickets=[];
    for(const x of [-5,0,5])wickets.push(rod(x,0,0,x,0,12,.88,"iv"));
    wickets.push(rod(-5,0,12,5,0,12,.81,"tan"));
    add("クリケットの北のウィケット",wickets,734,375,1.14,90);
    add("南のウィケットと革の球",[
      rod(-5,0,0,-5,0,12,.94,"tan"),rod(0,0,0,0,0,12,.9,"iv"),
      rod(5,0,0,5,0,12,.94,"tan"),rod(-5,0,12,5,0,12,.84,"iv"),oval(9,4,1.5,2,2,2,"redTile")
    ],734,477,1.14,-90);
    add("バットを置いた用具袋",[
      box(-4,3,4,12,5,4,"cobalt",2),box(-5,3,8,7,2,1,"ice"),
      rod(-7,2,8,-4,2,12,.9,"deep"),rod(-4,2,12,1,2,8,.9,"deep"),
      rod(-16,5,1,-4,5,13,2.5,"tan"),rod(-4,5,13,1,5,18,1.1,"red"),
      oval(12,-3,5,5,5,5,"deepTeal"),box(12,2,5,5,3,1,"patina"),
      box(20,5,2,3,7,2,"iv"),box(27,5,2,3,7,2,"foam")
    ],531,319,1.51,-10);
    add("クリケット場の得点板",[
      rod(-20,0,0,-20,0,24,1.7,"wood"),rod(20,0,0,20,0,24,1.7,"wood"),
      rod(-20,0,17,-20,-9,0,1.2,"wood"),rod(20,0,17,20,-9,0,1.2,"wood"),
      box(0,0,17,23,1,10,"deepTeal"),box(0,0,27,24,3,1,"patina"),
      box(0,2,22,19,.8,.7,"gold"),box(-12,2,15,5,1,4,"ink"),
      box(4,2,15,5,1,4,"ink"),box(15,2,15,3,1,4,"ink"),
      box(-14,3,15,1,1,3,"iv"),box(-10,3,15,1,1,3,"iv"),
      box(3,3,15,2,1,3,"iv"),box(3,4,15,.7,.5,1,"patina"),
      box(15,3,15,.8,1,3,"iv")
    ],490,396,1.42,1);
    add("楕円の南の青い日よけ",[
      rod(-22,-12,0,-22,-12,25,1.1,"steel"),rod(22,-12,0,22,-12,25,1.1,"steel"),
      rod(-22,12,0,-22,12,25,1.1,"steel"),rod(22,12,0,22,12,25,1.1,"steel"),
      box(0,0,24,25,15,1,"cobalt"),box(0,0,26,23,13,1,"sky"),
      box(0,0,28,19,10,1,"cobalt"),box(0,0,30,15,7,1,"sky"),
      box(0,0,32,11,4,1,"ice"),rod(-10,0,33,10,0,33,1,"iv"),
      box(-5,-3,7,15,5,1,"tan"),rod(-18,-3,0,-18,-3,7,1,"steel"),
      rod(8,-3,0,8,-3,7,1,"steel"),box(-10,-3,11,5,4,3,"red"),box(-10,-3,15,5,4,1,"iv"),
      box(14,5,4,6,5,4,"sea"),box(14,5,9,6,5,1,"iv")
    ],632,627,1.77,-90);
    add("アウトフィールドの休憩席",[
      box(-8,1,5,19,5,1,"steel"),box(-8,-4,9,19,1,2,"deepTeal"),
      rod(-24,1,0,-24,1,5,1.5,"patina"),rod(8,1,0,8,1,5,1.5,"patina"),
      oval(-13,4,8,6,4,3,"iv"),box(22,-1,6,6,6,6,"redTile"),box(22,-1,12,7,7,1,"iv")
    ],777,622,1.46,-90);
  }

  function shadeTrees(add){
    // 西の園路から芝の縁へ枝を張り出すサマン。低い幹から何本も水平に分岐する。
    add("得点板の脇のサマン",[
      rod(-2,0,0,1,0,14,5,"umber"),rod(-2,1,2,-18,8,0,2,"umber"),
      rod(-2,1,1,10,-8,1,2.5,"wood"),rod(0,0,10,-18,1,22,3,"umber"),
      rod(-18,1,22,-27,-4,29,2.5,"wood"),rod(-18,1,22,-21,15,27,1.6,"wood"),
      rod(0,0,11,13,6,18,2.8,"wood"),rod(13,6,18,28,8,26,2,"umber"),
      rod(10,5,17,8,20,25,1.6,"wood"),rod(1,0,14,7,-12,25,2.7,"wood"),
      rod(6,-10,23,21,-14,31,1.5,"umber"),rod(4,-9,22,-2,-14,33,1.8,"umber"),
      oval(-22,-4,29,13,13,7,"moss"),oval(-19,13,29,15,11,6,"moss"),
      oval(-6,19,28,13,9,5,"lime"),oval(10,19,28,13,10,6,"moss"),
      oval(23,6,28,12,14,6,"moss"),oval(19,-10,33,14,11,7,"lime"),
      oval(0,-10,36,20,17,8,"moss"),oval(-8,5,33,15,12,6,"lime"),
      oval(11,0,34,13,13,6,"moss"),oval(-22,-6,34,11,9,5,"lime"),
      oval(-1,-9,41,13,10,5,"lime"),oval(-26,0,4,7,6,4,"moss")
    ],450,479,1.91,51);
    add("南園路の曲がった二本のヤシ",[
      rod(-13,2,0,-6,1,21,2.9,"wood"),rod(-6,1,21,-9,0,45,2.2,"tan"),
      rod(-9,0,44,-24,4,51,2.4,"moss"),rod(-24,4,51,-33,5,43,1.9,"lime"),
      rod(-9,0,44,-15,18,50,3,"lime"),rod(-15,18,50,-17,24,41,2.3,"moss"),
      rod(-9,0,44,9,-12,48,2.6,"moss"),rod(9,-12,48,13,-17,43,1.8,"lime"),
      rod(-9,0,44,7,6,48,3.2,"lime"),rod(7,6,48,12,7,39,1.5,"moss"),
      rod(-9,0,44,-18,-15,57,3.3,"moss"),rod(-9,0,44,-28,-2,42,2.4,"moss"),
      rod(-9,0,44,-13,5,37,2.3,"moss"),oval(-8,2,43,3,3,3,"gold"),
      rod(0,0,0,12,-4,18,2.7,"wood"),rod(12,-4,18,14,-3,31,2.1,"tan"),
      rod(14,-3,31,0,5,36,2.4,"moss"),rod(0,5,36,-6,10,28,1.9,"moss"),
      rod(14,-3,31,22,7,35,2.6,"lime"),rod(22,7,35,28,15,30,2.1,"moss"),
      rod(14,-3,31,30,-10,29,2.7,"moss"),rod(14,-3,31,8,-10,43,2.6,"lime"),
      rod(14,-3,31,14,12,27,2.4,"moss"),oval(11,4,3,11,6,5,"lime"),
      oval(22,0,7,9,7,7,"moss"),oval(-18,-3,4,12,7,6,"moss")
    ],477,575,1.66,37);
    add("大枝の下のピクニック席",[
      rod(5,-3,0,2,-3,19,5.2,"umber"),rod(4,-3,0,23,-3,1,2.4,"umber"),
      rod(2,-3,4,-13,-4,1,2,"wood"),rod(3,-2,17,-12,-3,26,3.2,"umber"),
      rod(-12,-3,26,-28,4,29,1.7,"wood"),rod(-12,-3,26,-14,-16,37,2.1,"wood"),
      rod(2,-3,12,16,-6,28,3,"wood"),rod(16,-6,28,27,-13,30,2.1,"umber"),
      rod(9,-5,20,18,15,29,2.1,"wood"),rod(3,-3,19,2,3,38,2.8,"wood"),
      oval(-24,6,31,11,13,8,"moss"),oval(-13,-9,36,16,12,8,"moss"),
      oval(-13,-14,41,11,9,6,"lime"),oval(6,-13,35,12,13,11,"moss"),
      oval(23,-7,32,12,13,8,"moss"),oval(25,-3,36,9,8,5,"lime"),
      oval(18,11,30,13,11,8,"moss"),oval(2,4,38,17,16,10,"lime"),
      oval(-10,11,36,11,9,7,"moss"),oval(-19,13,32,10,8,6,"lime"),
      box(-10,17,8,15,5,1,"tan"),box(-10,24,4,16,2,1,"wood"),
      rod(-20,15,0,-20,17,8,1,"wood"),rod(0,15,0,0,17,8,1,"wood"),
      rod(-20,24,0,-20,24,4,1,"umber"),rod(0,24,0,0,24,4,1,"umber")
    ],542,755,2.15,39);
    add("練習場の角の若いサマン",[
      rod(0,2,0,0,1,21,3.6,"umber"),rod(0,1,17,-13,-6,29,2,"umber"),
      rod(-13,-6,29,-25,1,32,1.6,"wood"),rod(-13,-6,29,-6,-11,39,1.3,"wood"),
      rod(0,1,17,20,6,29,2.1,"wood"),rod(6,1,21,9,-8,37,2,"wood"),
      oval(-21,1,34,12,13,7,"moss"),oval(-6,-11,39,13,10,9,"lime"),
      oval(11,-5,38,13,10,8,"moss"),oval(20,7,31,12,11,8,"lime"),
      oval(4,6,35,13,12,6,"moss"),oval(-12,12,31,10,7,6,"lime"),
      oval(-5,3,4,8,7,4,"moss")
    ],501,-240,1.31,7);
    add("窪地の底から立つ木立",[
      rod(-12,0,0,-18,3,19,3.7,"wood"),rod(-16,3,13,-26,7,20,2,"wood"),
      rod(4,0,0,7,-4,22,3,"umber"),rod(4,0,0,21,6,14,2.2,"wood"),
      oval(-22,5,21,12,13,9,"moss"),oval(-9,1,26,14,13,9,"lime"),
      oval(7,-4,29,16,15,12,"moss"),oval(20,4,21,14,11,10,"moss"),
      oval(24,7,25,9,7,7,"lime"),oval(15,8,6,7,5,4,"moss"),
      oval(3,9,4,9,6,5,"lime")
    ],469,-548,1.88,-17);
    add("北の草原に枝を突き出すプイ",[
      rod(3,-3,0,4,0,16,3,"wood"),rod(4,0,16,-15,0,21,2.3,"umber"),
      rod(-15,0,21,-26,4,27,1.8,"wood"),rod(4,0,14,20,-7,27,2,"wood"),
      rod(0,1,16,2,12,31,1.6,"umber"),oval(20,-6,28,10,10,8,"gold"),
      oval(9,-3,34,11,9,8,"lime"),oval(2,11,32,12,9,7,"gold"),
      oval(-13,2,28,12,7,5,"sun"),oval(-23,5,28,10,8,6,"gold"),
      oval(-5,3,33,8,7,5,"gold")
    ],580,-633,1.66,-29);
    add("ゴール裏の高木と根張り",[
      rod(1,3,0,0,0,29,5,"umber"),rod(0,0,6,-23,5,1,2.1,"wood"),
      rod(0,1,6,9,14,1,2,"umber"),rod(2,3,20,17,3,36,3.5,"wood"),
      rod(17,3,36,22,16,45,2,"wood"),rod(0,0,27,-16,-3,36,3,"wood"),
      rod(-16,-3,36,-25,4,42,1.6,"wood"),rod(1,0,25,8,-11,45,2.8,"wood"),
      oval(8,-10,44,18,10,10,"lime"),oval(18,8,42,16,15,11,"moss"),
      oval(22,14,48,11,11,8,"lime"),oval(-23,1,43,11,12,8,"moss"),
      oval(-12,-9,47,12,12,8,"moss"),oval(-10,8,42,14,10,8,"lime"),
      oval(6,5,49,13,12,11,"moss"),oval(5,-1,55,9,9,6,"lime"),
      oval(-24,0,5,10,9,6,"moss"),oval(-14,-1,4,9,6,5,"lime")
    ],874,-582,2.11,32);
    add("練習帰りの小道の桃色のプイ",[
      rod(4,6,0,7,1,19,3.6,"wood"),rod(7,1,19,20,9,29,2.7,"wood"),
      rod(6,0,16,-10,4,28,2.4,"umber"),rod(-10,4,28,-26,1,32,1.5,"wood"),
      rod(-5,3,23,-5,10,35,1.4,"wood"),rod(6,1,19,4,-9,40,2,"wood"),
      rod(4,-7,33,-11,-14,36,1.4,"wood"),rod(6,-2,27,22,-15,32,1.4,"wood"),
      oval(19,9,31,13,9,6,"gum"),oval(24,-14,34,9,9,7,"berry"),
      oval(13,-8,38,9,9,8,"pink"),oval(2,-10,42,10,9,7,"gum"),
      oval(-13,-10,38,11,11,7,"pink"),oval(-23,2,34,10,11,7,"pink"),
      oval(-7,10,36,13,9,7,"berry"),oval(-4,11,39,9,9,7,"pink"),
      oval(9,9,36,8,8,5,"lime")
    ],1051,-212,1.45,58);
    add("クリケット場を望む黄花の大枝",[
      rod(11,1,0,1,-1,18,4.4,"wood"),rod(4,-1,16,-12,2,29,3.2,"umber"),
      rod(-11,2,28,-27,9,33,1.9,"wood"),rod(-10,2,27,-12,-11,42,2.4,"wood"),
      rod(1,0,18,10,8,28,2.8,"umber"),rod(10,8,27,20,13,36,1.6,"wood"),
      rod(10,8,27,29,-1,32,2.1,"wood"),rod(2,-1,16,-2,-6,39,2.4,"wood"),
      rod(-2,-5,30,9,-11,43,1.7,"wood"),rod(-2,-4,33,-13,-4,38,1.6,"wood"),
      oval(-24,8,34,10,9,6,"sun"),oval(-18,12,38,10,8,6,"gold"),
      oval(-8,-4,39,14,10,6,"gold"),oval(-14,-12,44,11,10,7,"sun"),
      oval(-18,-9,48,8,9,5,"gold"),oval(8,-11,43,11,12,7,"gold"),
      oval(25,-2,34,10,8,6,"lime"),oval(21,8,36,10,9,6,"sun"),
      oval(16,13,39,8,8,6,"gold"),oval(4,7,36,9,11,6,"gold"),
      oval(-1,-5,48,7,8,5,"gold"),oval(-21,0,39,7,7,5,"gold")
    ],958,503,2.04,31);
    add("観戦席裏の根を張ったサマン",[
      rod(0,2,4,-25,8,1,2.8,"umber"),rod(3,1,6,27,2,1,2.2,"wood"),
      rod(0,1,0,-4,0,19,5.6,"umber"),rod(-3,1,16,-22,0,25,4,"wood"),
      rod(-20,0,25,-28,-8,31,2.3,"wood"),rod(-4,0,17,-6,19,27,2.1,"umber"),
      rod(-3,0,12,18,4,21,3.4,"wood"),rod(18,4,21,25,13,30,2.3,"umber"),
      rod(2,0,13,3,-9,31,3.1,"wood"),rod(2,-9,25,18,-11,35,1.8,"wood"),
      oval(-21,-8,32,14,14,7,"moss"),oval(-15,6,30,15,13,6,"moss"),
      oval(-8,17,29,15,11,5,"lime"),oval(7,18,27,15,10,6,"moss"),
      oval(20,10,32,15,10,6,"moss"),oval(21,10,36,11,9,5,"lime"),
      oval(15,-11,36,14,12,7,"moss"),oval(-1,-13,35,16,12,7,"lime"),
      oval(-4,3,33,17,13,7,"moss"),oval(-19,-2,37,12,10,6,"lime"),
      oval(0,1,39,10,11,5,"lime")
    ],1118,385,2.31,53);
    add("東へ伸びる小道のプイ",[
      rod(-4,0,0,-1,0,22,4,"wood"),rod(-2,1,18,-15,6,35,2.8,"umber"),
      rod(-13,4,30,-28,0,33,1.8,"wood"),rod(-15,6,35,-12,15,44,1.8,"wood"),
      rod(-1,0,21,19,2,27,3,"wood"),rod(16,1,26,22,9,37,1.6,"wood"),
      rod(17,0,27,27,-6,31,2,"wood"),rod(-2,0,18,2,-9,44,2.1,"wood"),
      rod(2,-8,36,-15,-13,41,1.4,"wood"),rod(2,-7,34,11,-8,42,1.7,"wood"),
      oval(-24,-1,34,11,11,6,"gum"),oval(-17,8,40,10,9,7,"pink"),
      oval(-10,14,44,9,8,6,"gum"),oval(-14,-11,42,10,12,7,"pink"),
      oval(2,-9,46,13,11,8,"gum"),oval(11,-7,43,9,10,7,"pink"),
      oval(24,-6,33,10,9,6,"pink"),oval(17,7,36,10,7,6,"berry"),
      oval(21,9,39,8,7,5,"pink"),oval(0,3,40,9,7,6,"moss"),
      oval(7,0,46,6,6,5,"pink"),oval(-10,1,35,5,8,6,"berry")
    ],1170,103,1.91,30);
    add("芝の向こうの広葉樹と実生",[
      rod(6,3,0,9,3,18,4.8,"umber"),rod(9,3,18,-4,-6,36,3,"wood"),
      rod(8,3,14,24,3,29,2.8,"umber"),rod(1,1,28,-16,7,35,2.1,"wood"),
      rod(-3,-4,33,-5,-12,49,2.5,"umber"),rod(9,3,16,10,8,43,3.3,"wood"),
      oval(-17,6,37,14,15,10,"moss"),oval(-8,-10,48,16,13,12,"moss"),
      oval(-10,-10,54,12,11,8,"lime"),oval(13,7,42,15,13,12,"moss"),
      oval(11,7,49,14,12,9,"lime"),oval(21,2,32,12,11,11,"moss"),
      oval(17,-8,38,11,9,10,"lime"),oval(-3,11,42,11,10,9,"moss"),
      rod(-23,0,0,-21,1,21,2,"wood"),rod(-22,0,10,-30,2,18,1,"wood"),
      oval(-27,3,18,8,8,7,"lime"),oval(-18,0,23,8,8,8,"moss"),
      oval(-10,9,4,9,7,5,"lime"),oval(-24,6,5,7,7,5,"moss")
    ],1273,-64,2.19,61);
    add("手前の草地にかぶさる黄花のプイ",[
      rod(-8,2,0,-6,1,23,4.2,"wood"),rod(-6,1,22,-17,11,31,2.2,"umber"),
      rod(-6,1,18,-25,-5,29,2.6,"wood"),rod(-5,0,19,9,-12,32,2.1,"wood"),
      rod(9,-12,32,10,-12,43,1.7,"wood"),rod(-6,1,15,17,6,29,2.7,"wood"),
      rod(17,6,29,26,10,37,1.6,"wood"),rod(17,5,28,23,-5,33,1.2,"wood"),
      oval(-23,-3,32,11,9,7,"lime"),oval(-17,10,32,13,12,7,"gold"),
      oval(-6,3,36,11,13,8,"sun"),oval(-10,4,41,10,9,6,"gold"),
      oval(8,-11,42,13,10,9,"gold"),oval(24,-4,34,11,11,7,"gold"),
      oval(20,10,37,13,10,6,"sun"),oval(27,9,41,7,7,6,"gold"),
      oval(9,6,34,7,9,5,"gold"),oval(-21,10,8,9,7,7,"moss")
    ],1325,220,1.92,53);
    add("芝の縁の赤いパラソルと折り畳み椅子",[
      taper(-7,0,0,2,6,5,1,"steel"),rod(-7,0,1,-7,0,28,1,"patina"),
      taper(-7,0,24,3,20,17,1,"redTile"),taper(-7,0,27,4,17,7,1,"red"),
      taper(-7,0,31,3,7,1,1,"iv"),
      rod(-7,0,33,-25,0,25,.8,"iv"),rod(-7,0,33,-7,18,25,.8,"iv"),
      rod(-7,0,33,11,0,25,.8,"iv"),rod(-7,0,33,-7,-18,25,.8,"iv"),
      box(10,-1,6,6,6,1,"ice"),box(10,-7,11,6,1,5,"sky"),
      rod(4,-6,0,4,4,6,.8,"steel"),rod(4,4,0,4,-6,6,.9,"steel"),
      rod(16,-6,0,16,4,6,.8,"steel"),rod(16,4,0,16,-6,6,.9,"steel"),
      box(-18,0,4,6,7,4,"cobalt"),box(-18,0,9,6,7,1,"ice"),
      taper(-16,1,10,4,2,2,1,"sun")
    ],1076,221,1.62,-65);
  }
  const fort=milleFleurs();
  registerRegionalField(withJapanFortEntrance({
    country:"latam",id:15,place:"トリニダード・トバゴ",
    name:"プイの花咲くクイーンズ・パーク・サバンナ",
    site:"トリニダード島ポートオブスペイン・クイーンズ・パーク・サバンナ西側とマラヴァル通り",
    landmark:"ミル・フルール邸",
    description:"首都ポートオブスペインのクイーンズ・パーク・サバンナは、クリケットやサッカーを楽しめる大きな公園です。乾季にはプイの木に桃色や黄色の花が咲きます。ココナツ売りの屋台から通りを見渡すと、時計塔のある学校や、丸い塔を持つミル・フルール邸が並んでいます。",
    sources:[
      ["トリニダード・トバゴ国立トラスト｜邸宅の鋳鉄の柱と石段","https://nationaltrust.tt/location/mille-fleurs/"],
      ["文化・地域開発省｜左右の異なる塔と玄関の急屋根","https://mccd.gov.tt/minister-gadsby-dolly-delivers-the-feature-address-and-the-handing-over-ceremony-of-mille-fleurs/"],
      ["国立トラスト年報 2023–24｜円錐塔と張り出し窓、外壁の色","https://nationaltrust.tt/wp-content/uploads/2025/04/ANNUAL-REPORT-2023-2024-1.pdf#page=24"],
      ["国立トラスト年報 2022–23｜玄関の木戸と白い手すり","https://nationaltrust.tt/home/wp-content/uploads/2025/04/ANNUAL-REPORT-2022-2023.pdf#page=43"],
      ["国立トラストの文化財調査手引｜前庭の通路と中央の破風","https://nationaltrust.tt/home/wp-content/uploads/2025/03/GUIDELINES-FOR-PREPARING-DOSSIERS-NTTT.pdf#page=23"],
      ["トリニダード園芸クラブ｜門の両側の花壇と南塀の植栽計画","https://thegardencluboftrinidad.com/aug24-meeting-at-mille-fleur/"],
      ["UDeCOTT｜本館の裏に建つミューズ別棟","https://udecott.com/projects/restoration-of-mille-fleurs-estate/"],
      ["Mapcarta・OpenStreetMap｜ミル・フルール邸の敷地","https://mapcarta.com/W544423638"],
      ["Mapcarta・OpenStreetMap｜南隣のヘイズ・コートの位置","https://mapcarta.com/W117671748"],
      ["Mapcarta・OpenStreetMap｜北隣のアンバード邸の位置","https://mapcarta.com/W117651562"],
      ["Mapcarta・OpenStreetMap｜カレッジとヘイズ・コートの間隔","https://mapcarta.com/29765578"],
      ["トリニダード観光局｜カレッジの時計塔と公園沿いの歴史建築","https://tourismtrinidad.tt/wp-content/uploads/2026/05/The-Spirit-of-Trinidad-MAY-19-final-LR.pdf#page=26"],
      ["We Heritage｜ヘイズ・コートの二つの切妻とベランダ","https://nationaltrust.tt/wp-content/uploads/2023/03/NEWSLETTER-MAR-2023.pdf#page=5"],
      ["Newsday｜七つの建物の並びとアンバード邸の屋根窓","https://newsday.co.tt/2022/05/10/the-most-magnificent-a-7-year-construction/"],
      ["Trinidad Guardian｜外周の舗装路とプイ、サマンの並木","https://www.guardian.co.tt/article/to-queens-park-savannah-with-love-6.2.1288197.cfc757bc12"],
      ["Trinidad Guardian｜平らな芝地とクリケット、サッカーの競技場","https://www.guardian.co.tt/news/five-places-in-tt-named-after-title-of-the-queen-6.2.1543355.64737e0521"],
      ["Newsday｜3月のマラヴァル通りと園内に咲く二色のプイ","https://newsday.co.tt/2024/03/21/pouis-in-full-bloom/"],
      ["GASCO News｜プイの太い枝と芝に散る花びら","https://ngc.co.tt/wp-content/uploads/2023/08/GASCO-News-Vol33-No2-June-2023.pdf#page=39"],
      ["Shrewdies｜西側歩道の金属製屋台と黄緑のココナツ","https://shrewdies.com/blog/lemniscate/having-a-coconut-in-maraval-road-on-the-western-side-of-the-queens-park-savannah"],
      ["Newsday｜カレッジの向かいで営業するココナツ売り","https://newsday.co.tt/2020/08/25/coconut-vendor-thanks-public-as-needed-raised-in-one-day/"],
      ["LittleT889・Wikimedia Commons｜修復後の正面、塔下の庇と切妻の木組み","https://commons.wikimedia.org/wiki/File:National_Trust_of_Trinidad_and_Tobago.jpg"]
    ],
    terrain,fort,fortScale,
    build(art,{renderer,model,stamp,sceneryFrame}){
      const ground=terrain.build(renderer,art.camera);
      const scene=createFieldScenery(ground,sceneryFrame,terrain.color,art.camera.pitch);
      function add(label,parts,u,v,size,angle=0){
        model(label,parts);
        scene.place(label,u,v,size,heading+angle);
      }
      maravalEstates(add);
      housesGarden(add);
      westWalk(add);
      cricketAndFootball(add);
      shadeTrees(add);
      model("ミル・フルール邸",fort);
      return {...scene,terrain:ground,name:this.name,description:this.description,
        drawEnemyFort(ctx,x,y,scale){stamp(ctx,"ミル・フルール邸",x,y,scale*fortScale);}};
    }
  },25*fortScale));
})();
