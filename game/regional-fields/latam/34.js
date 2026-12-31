"use strict";

(() => {
  const {box,oval,rod,taper}=fieldShapes;
  const {noise,hash}=createFieldTerrainGrid();
  const fortScale=1.73, threshold=24;
  const sea={
    pit:"#092454",navy:"#0b3167",indigo:"#0e457f",drop:"#116698",pass:"#108d9e",
    lagoon:"#1aadb3",bank:"#43cec1",aqua:"#76e3cb",sandbar:"#aeedd3",froth:"#edfff0",
    algae:"#348b83",patch:"#4c8071",head:"#899669",horn:"#c7bc82",cap:"#e2d6a0",
    ocean:"#114e79",offshore:"#197697",breakwater:"#459eaa"
  };
  const colors={...sea,
    tideLine:"#d2bc8d",beach:"#f4e1b2",shell:"#fff2d0",coralSand:"#e7cf99",rubble:"#c29f70",
    track:"#f4dca9",fineSand:"#f9e6bc",sunlit:"#e8d39c",leafMould:"#b9b17a",wildGrass:"#a7b76e",
    beachVine:"#8da75d",cover:"#709451",sedge:"#b9c87d",roots:"#697f48",thicket:"#4f784b"
  };
  const wet=new Set(Object.keys(sea));
  const walkableMaterials=new Set(Object.keys(colors).filter(name=>!wet.has(name)));

  // 島の長軸は東から西。北岸に入る礁湖と南の小湾の位置は少しずれる。
  function shoreline(knots){
    const slopes=knots.map((p,i)=>{
      const a=knots[Math.max(0,i-1)],b=knots[Math.min(knots.length-1,i+1)];
      return (b[1]-a[1])/(b[0]-a[0]);
    });
    return u=>{
      let i=1;
      while(i<knots.length-1 && u>knots[i][0])i++;
      const a=knots[i-1],b=knots[i],span=b[0]-a[0];
      const t=Math.min(1,Math.max(0,(u-a[0])/span)),s=1-t;
      return a[1]*s*s*(1+2*t)+b[1]*t*t*(1+2*s)+span*s*t*(s*slopes[i-1]-t*slopes[i]);
    };
  }
  const north=shoreline([[-500,6],[-350,102],[-190,228],[-124,297],[-22,361],[67,335],
    [144,297],[210,281],[325,237],[455,224],[555,235],[644,274],[709,327],[816,414],
    [940,455],[1050,478],[1140,455],[1240,395],[1345,282],[1420,182],[1515,16]]);
  const south=shoreline([[-500,6],[-341,-90],[-134,-249],[44,-358],[141,-345],[251,-278],
    [323,-262],[420,-289],[544,-331],[630,-349],[708,-342],[868,-376],[985,-360],
    [1120,-381],[1244,-336],[1386,-200],[1515,16]]);
  const sandTrail=indexTerrainFeatures([
    {shape:"path",width:18,edge:8,points:[[148,294],[148,228],[162,180],[143,109],[153,41],[149,4]]},
    {shape:"path",width:15,edge:6,points:[[143,109],[66,144],[-7,165],[-103,138]]},
    {shape:"path",width:17,edge:9,points:[[261,-15],[312,-94],[315,-151],[366,-212],[386,-283]]},
    {shape:"path",width:19,edge:7,points:[[667,8],[712,-51],[785,-86],[814,-147],[879,-183],[886,-247]]},
    {shape:"path",width:11,edge:6,points:[[1064,-39],[1135,-35],[1192,16],[1240,111],[1270,200],[1358,248]]}
  ]);
  // 礁湖の水面は一続き。陥没地の内壁、浅い砂棚、サンゴの頂部で色が変わる。
  function blueHole(x,y,grain,cloud){
    const radius=Math.sqrt(x*x+y*y);
    const rim=radius+(grain-.5)*6+(cloud-.5)*11;
    if(rim<176){
      const shadow=noise((x+.45*y+52)/152,(y-.41*x-72)/98);
      if(radius+18*shadow>178)return "indigo";
      return shadow*.16+(radius-12*cloud+.13*y)/285+grain*.035>.55?"navy":"pit";
    }
    const east=x<0 && Math.abs(y-6+(x+189)*.17)<11+grain*10;
    const northCut=y>0 && Math.abs(x+14-(y-175)*.23)<10+cloud*13;
    if(rim<191)return rim<182+grain*6?"indigo":"drop";
    if(east || northCut)return rim<210?"drop":rim<262?"pass":null;
    const fan=noise(x/43,y/38),polyp=noise(x/10,y/9);
    const cut=rim-207-11*(fan-.5);
    if(cut<0)return cut< -9?"pass":grain>.59?"bank":"lagoon";
    const edge=62+31*(fan-.5)+14*(grain-.5)+7*Math.sin((x-2*y)/68);
    if(cut>edge+24)return null;
    const crown=.53*fan+.28*grain+.19*polyp-.008*Math.abs(cut-29);
    if(cut>edge)return crown>.42?"algae":grain>.5?"bank":"lagoon";
    if(cut<9+polyp*5)return grain>.65?"sandbar":grain>.27?"aqua":"bank";
    if(crown>.49){
      if(polyp>.77)return "cap";
      return polyp>.46?"horn":grain>.47?"head":"patch";
    }
    if(crown>.31)return polyp>.65?"sandbar":polyp>.47?"head":fan>.53?"patch":"algae";
    return grain>.62?"sandbar":fan>.42?"aqua":"bank";
  }
  function reef(u,v,shore,cloud,grain){
    if(v>175 && u>141 && u<795){
      const inner=blueHole(u-468,v-527,grain,cloud);
      if(inner)return inner;
    }
    if(shore<9+grain*8)return grain>.47?"froth":"sandbar";
    if(shore<24+cloud*10)return grain>.64?"aqua":"sandbar";
    const patch=noise(u/45+v/98,v/37);
    // 南岸沖の外礁。枝分かれする浅い溝を、外海側から崩れる波が横切る。
    if(v<0){
      const spur=noise((u+v*.28)/18,v/79);
      const lip=-v-452-.091*u+41*Math.cos(u/158)+14*Math.sin(u/48)+36*(patch-.5)+13*(grain-.5);
      if(lip>46){
        if(lip<81+24*(spur-.5))return "offshore";
        return cloud>.76 && grain>.18?"offshore":"ocean";
      }
      if(lip>17)return patch>.56 && grain>.45?"aqua":spur>.51?"breakwater":"offshore";
      if(lip>2 || (lip> -11 && grain>.63))return grain>.21?"froth":"sandbar";
      if(lip> -62-(spur-.5)*67){
        if(spur>.65)return patch>.58?"cap":grain>.48?"horn":"head";
        if(spur>.33)return grain>.63?"sandbar":grain>.3?"patch":"algae";
        return patch>.5?"bank":"aqua";
      }
    }
    const garden=.34*cloud+.52*patch+.14*grain;
    if(shore>68 && garden>.68)return grain>.72?"head":patch>.81?"patch":"algae";
    if(shore<44+16*patch)return "aqua";
    if(shore<94+31*cloud)return patch>.66?"bank":"aqua";
    return garden<.29?"aqua":garden<.49?"bank":cloud<.23?"pass":"lagoon";
  }
  function sample(u,v){
    const cloud=noise((u+341)/122,(v+84)/105),grain=noise((v-u*.3)/14,u/16);
    const drift=12*(noise(u/52,v/44)-.5)+6*(grain-.5);
    const shore=Math.min(north(u)-v,v-south(u))+drift;
    if(shore<0)return {z:-7,material:reef(u,v,-shore,cloud,grain)};
    const speck=hash(Math.round(u/3.5),Math.round(v/3.5));
    if(shore<10+5*grain)return {z:-3.5,material:speck>.86?"shell":"tideLine"};
    if(shore<24+cloud*8){
      const rubble=u<427 && v<0;
      return {z:0,material:speck>(rubble ? .66 : .91)?"rubble":grain>.57?"shell":"beach"};
    }
    const bend=19*Math.sin((u-76)/105)-10*Math.sin((u-76)/48);
    const lane=Math.abs(v-bend);
    const width=(42+20*cloud+16*Math.cos((u-183)/139)+9*grain)*Math.min(1,Math.max(0,(1172-u)/142));
    const branch=sandTrail(u,v).some(b=>b.weight(u,v)>.34+grain*.34);
    const court=(u-95)**2*.7+v*v<12300+2360*grain;
    if(branch || lane<width || court){
      const worn=lane-width*.54+18*grain;
      return {z:0,material:speck>.962?"coralSand":branch || worn<5 || court?"fineSand":"track"};
    }
    // 西では木立が道にせり出し、東のヤシの木陰には砂がのぞく。
    const edge=Math.max(0,Math.min(1,(shore-31+9*grain)/57));
    const west=Math.max(0,Math.min(1,(u-426+178*(cloud-.5))/440));
    const growth=edge*(.39*noise(u/48,v/61)+.57*cloud+.16*grain+west*.32+
      (u>1130 ? .17 : 0)+Math.min(.12,(lane-width)/665));
    let material;
    if(growth>1.04)material=grain>.53?"thicket":"roots";
    else if(growth>.88)material=grain>.43?"cover":"beachVine";
    else if(growth>.75)material=grain>.65?"sedge":"wildGrass";
    else if(growth>.6)material=grain>.52?"leafMould":"sunlit";
    else if(growth>.42)material=speck>.79?"leafMould":"sunlit";
    else if(shore<56+18*grain)material=grain>.48?"beach":speck>.8?"shell":"coralSand";
    else material=speck>.94?"rubble":grain>.42?"coralSand":"sunlit";
    return {z:0,material};
  }
  const terrain={base:"land",color:sea.lagoon,floorColor:colors.beach,colors,sample,walkableMaterials,
    isWater:(u,v)=>wet.has(sample(u,v).material),
    build(renderer,camera){
      return bakeRegionalSurface(renderer,camera,this,333,3,[.69,.81,.92,1,1.07,1.18,1.25],wet,"offshore");
    }};

  // 自然解説の案内所。入口の庇を支える二本の緑の柱の間は砂地のままにする。
  function interpretiveCentre(){
    const p=[
      box(0,-5,11,27,18,11,"iv"),box(0,-5,1.5,27.5,18.5,1.5,"deepTeal"),
      box(0,-5,4,27.5,18.5,1,"sea"),box(0,-5,21,28,19,1,"deepTeal"),
      box(0,10,8,8,9,9,"void"),box(0,1,8,8,1,8,"ink"),
      box(-6,6,7,1.5,5,7,"deep"),box(6,7,7,1,6,7,"wood"),
      box(0,14,17,10,1,1.5,"sea"),
      box(0,-5,23,32,22,1,"iv")
    ];
    for(const x of [-27,27]){
      for(const y of [-23,13])p.push(box(x,y,11,1,1,11,"deepTeal"));
      for(const y of [-14,3]){
        p.push(box(x,y,12,1,6.5,6,"deepTeal"),box(x+Math.sign(x),y,12,1,5,4.5,"deep"),
          box(x+Math.sign(x)*2,y,12,1,1,5,"iv"),
          box(x+Math.sign(x)*2,y,7,1.5,7,1,"sea"),
          box(x+Math.sign(x)*3,y,17,2,6,1,"moss"),box(x+Math.sign(x)*2,y,19,1,6.5,1,"sea"));
        for(const z of [10,14])p.push(box(x+Math.sign(x)*2,y,z,.75,5,.5,"steel"));
      }
    }
    for(const side of [-1,1]){
      p.push(box(9*side,14,8,1.3,1.4,8,"deepTeal"),box(side*19,14,12,5,1,6,"sea"),
        box(side*19,15,12,3.5,1,4.5,"deepTeal"),box(side*19,16,7,5.5,1,1,"iv"),
        box(side*19,16,13,3,1,1,"steel"),box(side*25,15,12,1,1,5.5,"moss"));
    }
    // 赤い波板の大屋根は正面の妻に通風口を開け、入口だけに小さい差し掛けを出す。
    for(let i=0;i<=16;i++){
      const w=32-2*i;
      if(w>4)p.push(box(0,-5,24+i,w-4,18,.7,"iv"));
      p.push(box(-w,-5,24+i,1.7,23,1,"red"),box(w,-5,24+i,1.7,23,1,"red"));
    }
    for(const x of [-32,32]){
      p.push(rod(x,18,24,0,18,40,1.1,"deepTeal"),rod(x,17,23,0,17,39,1,"iv"),
        rod(x,-28,24,x,18,24,1.1,"redTile"));
      for(const y of [-23,-12,-2,8,15])p.push(rod(x,y,25,0,y,41,.85,"redTile"));
    }
    p.push(rod(0,-29,41,0,19,41,1.5,"red"),
      box(0,14,29,6,1,3.5,"deepTeal"),box(0,15,29,5,1,2.5,"moss"),
      box(0,16,30,4.5,1,.55,"deepTeal"),box(0,16,28,4.5,1,.55,"deepTeal"),
      box(0,18,20,14,6,1,"deepTeal"),box(0,25,20,15,1,1,"iv"));
    for(const s of [-1,1])p.push(box(12*s,22,10,1,1,10,"sea"),
      box(12*s,22,3,1.7,1.7,3,"deepTeal"),rod(12*s,22,14,7*s,22,19,1,"deepTeal"),
      rod(12*s,22,14,12*s,17,20,1,"deepTeal"));
    for(let i=0;i<5;i++)p.push(box(0,25-i*2.5,21+i,15-i,1.6,.9,"red"));
    // ひさしの鳥の絵看板。小窓や格子に紛れないよう一枚の青地に置く。
    p.push(box(0,25,17.5,8,1,2.5,"deepTeal"),
      rod(-5,26,19,0,26,17,.83,"iv"),rod(0,26,17,5,26,19,.83,"iv"));
    return p;
  }

  const station=[
    box(1,-4,5,24,14,2,"wood"),box(1,-5,15,23,13,8,"foam"),
    box(-22,-6,15,1,6,5,"deepTeal"),box(-23,-6,15,.8,1,5,"ice"),
    box(-8,9,14,4,1,7,"deepTeal"),box(9,9,15,7,1,4,"cobalt"),
    box(9,10,15,1,1,4,"iv"),box(1,12,6,24,6,1,"tan"),
    box(-8,19,4,6,2,2,"wood"),box(-8,23,2,6,2,2,"tan"),
    box(1,0,23,27,20,1.5,"steel"),box(2,0,25,26,19,1,"sky"),
    box(1,0,27,21,15,1,"sky"),box(1,0,29,16,10,1.2,"sky"),
    box(2,0,31,11,6,1.2,"sky"),box(2,0,33,7,2,1,"ice"),
    box(10,17,11,12,1,1,"iv"),rod(-21,17,11,-17,17,11,1.2,"iv"),
    rod(-22,18,1,-22,17,22,1.4,"sea"),rod(22,17,0,22,17,22,1.4,"sea"),
    rod(1,17,0,1,17,22,1.4,"sea"),box(-21,-15,2,2,2,2,"wood"),
    box(23,-14,2,2,2,2,"wood"),box(-22,3,2,2,2,2,"wood"),box(22,4,2,2,2,2,"wood")
  ];
  const picnicRoof=[
    rod(-22,-12,0,-22,-12,22,1.6,"wood"),rod(22,-12,0,22,-12,22,1.6,"wood"),
    rod(-22,12,0,-22,12,22,1.6,"wood"),rod(22,12,0,22,12,22,1.6,"wood"),
    box(0,0,14,15,5,1,"tan"),box(-9,0,7,1,4,7,"tea"),box(9,0,7,1,4,7,"tea"),
    box(-9,0,6,1.6,10,1,"tea"),box(9,0,6,1.6,10,1,"tea"),
    box(0,-8,8,18,2,1.4,"wood"),box(0,8,8,18,2,1.4,"wood"),
    box(0,0,22,26,16,1,"umber"),box(0,0,24,26,16,1,"tan"),
    box(0,0,26,23,12,1,"tea"),box(0,0,28,20,9,1,"tan"),
    box(0,0,30,17,6,1,"wood"),box(0,0,32,13,3,1,"tan")
  ];
  const diningBench=[
    box(0,0,11,19,5,1.5,"tan"),box(0,9,6,19,2,1,"tea"),box(0,-9,6,19,2,1,"tea"),
    rod(-12,-8,0,-12,4,10,1.8,"wood"),rod(-12,8,0,-12,-4,10,1.8,"wood"),
    rod(12,-8,0,12,4,10,1.8,"wood"),rod(12,8,0,12,-4,10,1.8,"wood"),
    box(-12,0,4,1,11,1,"wood"),box(12,0,4,1,11,1,"wood"),
    box(9,1,15,3,2,2.5,"cobalt"),box(9,1,18,3,2,1,"iv")
  ];
  const directions=[
    rod(0,0,0,0,0,24,1.7,"wood"),box(3,-1,21,11,1,2.5,"deepTeal"),
    box(-3,1,15,11,1,2.4,"sea"),box(4,0,21,5,1,.75,"iv"),
    box(-3,2,15,5,1,.8,"iv"),box(-15,1,15,1,1,1,"sea"),box(15,-1,21,1,1,1,"deepTeal")
  ];

  // 北の浜から張り出す木桟橋。地面に載る付け根から船着き場まで床面は同じ標高。
  function jetty(){
    const root=[box(0,0,5,32,11,1,"wood")];
    const reach=[box(0,0,5,32,11,1,"wood")];
    const head=[box(13,0,5,19,11,1,"wood"),box(-19,0,5,13,35,1,"wood")];
    for(let x=-30;x<32;x+=4){
      root.push(box(x,0,6.5,1.6,11,1,x%12===2?"tan":"iv"));
      reach.push(box(x,0,6.5,1.6,11,1,x%16===6?"tan":"foam"));
      head.push(box(x,0,6.5,1.6,x< -6?35:11,1,x%16===-10?"tan":"iv"));
    }
    for(const [p,posts] of [
      [root,[[-19,-10],[-19,10],[4,-10],[4,10]]],
      [reach,[[17,10],[17,-10],[-12,10],[-12,-10]]],
      [head,[[22,-10],[22,10],[-28,-31],[-28,30],[-8,-31],[-8,29]]]
    ])for(const [x,y] of posts)p.push(rod(x,y,0,x,y,12,1.8,"wood"),oval(x,y,12,2,2,1.5,"iv"));
    head.push(box(-16,23,9,5,4,2,"sea"),box(-16,23,12,5,4,1,"foam"),
      box(-29,5,8,2,3,1,"deepTeal"),box(-29,-7,8,2,2,1,"deepTeal"));
    return [root,reach,head];
  }
  const [beachWalk,slattedWalk,diveLanding]=jetty();
  const launch=[
    oval(0,0,3,32,9,4,"deepTeal"),oval(0,0,5,32,9,4,"iv"),
    oval(-3,0,8,26,7,3,"sea"),box(-27,0,6,2,8,3,"ice"),
    box(-29,0,6,2,5,2,"deep"),box(-32,0,8,2.5,4,4,"steel"),
    box(-15,0,9,2,7,1.5,"iv"),box(-3,0,9,2,7,1.5,"iv"),box(14,0,9,2,6,1,"iv"),
    rod(-20,6,7,-16,6,18,1,"steel"),rod(-20,-6,7,-16,-6,18,1,"steel"),
    rod(7,-6,7,4,-6,18,1,"steel"),rod(7,6,7,4,6,18,1,"steel"),
    box(-6,0,18,13,8,1,"cobalt"),box(-5,0,19,10,7,1,"sky"),
    box(9,0,11,2,4,3,"foam"),box(9,1,15,1,4,1.5,"ice")
  ];
  const diveBoat=[
    oval(-1,0,2,33,10,3,"cobalt"),oval(-1,0,5,33,11,3.5,"iv"),
    box(-12,0,6,17,9,2,"iv"),box(-20,0,9,8,7,1,"steel"),
    rod(-29,-8,8,-13,-8,8,1,"iv"),rod(-29,8,8,-13,8,8,1,"iv"),
    box(-29,0,9,1,8,1.5,"foam"),box(4,0,11,11,9,4,"foam"),
    box(3,0,14,12,9,2.5,"deepTeal"),box(4,0,14,1,10,3,"iv"),
    box(1,0,18,16,10,1.5,"iv"),box(5,1,21,6,5,1.5,"sky"),
    rod(3,0,22,3,0,30,1,"iv"),box(0,0,28,3,1,2,"red"),
    rod(-27,6,10,-24,6,17,1,"steel"),rod(-27,-6,10,-24,-6,17,1,"steel"),
    box(-19,0,17,9,8,1.2,"gold"),rod(29,0,6,29,0,9,1,"iv")
  ];
  const beachedKayak=[
    oval(-4,0,3,29,6,3.4,"sun"),rod(-14,-1,3,-32,0,7,1.7,"sun"),rod(18,0,3,32,0,7,1.9,"sun"),
    oval(20,0,4,10,4,2,"gold"),oval(-8,0,6,6,3.6,1.8,"umber"),oval(8,0,6,6,3,1.5,"umber"),
    rod(-9,-12,5,12,10,8,1,"wood"),oval(-11,-14,5,4,3,1,"redTile"),oval(14,12,8,4,3,1,"redTile")
  ];
  // 観察台の階段は森の内側へ下りる。開口の左右だけに手すりを立てる。
  function birdDeck(){
    const deck=[
      box(-2,-14,27,22,15,1.5,"wood"),box(-2,-14,29,22,15,1,"tan"),
      rod(-20,-26,1,15,-26,27,1.5,"tea"),rod(16,-26,1,-20,-26,27,1.5,"tea"),
      rod(-20,-25,1,-20,-2,26,1.5,"tea"),rod(-20,-2,1,-20,-25,26,1.5,"tea"),
      rod(-22,-27,38,18,-27,38,1.2,"tan"),rod(-22,-27,34,18,-27,34,1,"wood"),
      rod(-22,-27,38,-22,0,38,1.3,"tan"),rod(18,-27,38,18,0,38,1.3,"tan"),
      rod(-22,-27,34,-22,0,34,1.3,"wood"),rod(18,-27,34,18,0,34,1.3,"wood"),
      rod(-22,-1,38,-7,-1,38,1.2,"tan"),rod(10,-1,38,18,-1,38,1.2,"tan"),
      rod(-22,-1,34,-7,-1,34,1,"wood"),rod(10,-1,34,18,-1,34,1,"wood")
    ];
    for(const x of [-22,18])for(const y of [-27,0])deck.push(box(x,y,19,1.5,1.5,19,"wood"));
    for(const x of [-7,10])deck.push(rod(x,-1,29,x,30,2,1.8,"wood"),
      rod(x,0,29,x,0,38,1.5,"wood"),rod(x,16,14,x,16,24,1.1,"wood"),
      rod(x,30,0,x,30,11,1.3,"wood"),rod(x,-1,38,x,30,11,1.1,"tan"));
    for(let i=0;i<11;i++)deck.push(box(1.5,2+2.8*i,27-2.5*i,8,1.5,1.2,"tan"));
    return deck;
  }

  // 各ココヤシは、風に曲がった幹の折れ点と、葉ごとの頂点・葉先を指定する。
  function coconut(stem,leaves){
    const p=[];
    for(let i=1;i<stem.length;i++){
      const a=stem[i-1],b=stem[i];
      p.push(rod(...a,...b,3.6-i*.48,i===1?"wood":"tan"),
        rod(b[0],b[1],b[2]-2,...b,3.85-i*.45,"tea"));
    }
    const [x,y,z]=stem[stem.length-1];
    for(const [a,b,c,tx,ty,tz,color] of leaves){
      const dx=tx-x,dy=ty-y,span=Math.sqrt(dx*dx+dy*dy);
      p.push(rod(x,y,z,a,b,c,2.6,color),rod(a,b,c,tx,ty,tz,1.7,color));
      for(let n=0;n<4;n++){
        const q=n*.21;
        const xx=a+(tx-a)*q,yy=b+(ty-b)*q,zz=c+(tz-c)*q;
        const w=(n===3?2.3:4.4)/span;
        for(const s of [-1,1])p.push(rod(xx,yy,zz,xx+.14*dx-s*w*dy,yy+.14*dy+s*w*dx,
          zz-(n===3?3:5),1.37,color));
      }
    }
    p.push(oval(x-2,y+2,z-3,3,3,3,"tea"),oval(x+2,y+1,z-3,3,3,3,"gold"),
      oval(x-1,y-2,z-5,3,3,3,"wood"));
    return p;
  }
  const landingPalm=coconut([[6,-2,0],[5,-2,12],[0,0,28],[-5,3,44]],[
    [-17,2,55,-33,0,43,"moss"],[-16,12,50,-22,28,37,"lime"],[-1,16,53,6,30,32,"moss"],
    [14,7,52,30,10,38,"moss"],[12,-9,57,19,-24,46,"lime"],[-1,-11,60,-3,-21,49,"moss"],
    [-17,-10,52,-27,-20,38,"deepTeal"],[-12,6,43,-16,12,21,"moss"]
  ]);
  const crookPalm=coconut([[-18,0,0],[-8,0,12],[3,1,24],[11,3,35]],[
    [6,-12,43,4,-27,36,"moss"],[-7,0,41,-27,-6,31,"lime"],
    [1,11,44,-12,24,27,"moss"],[16,17,43,24,26,25,"moss"],
    [25,-2,47,33,-8,32,"lime"],[25,11,38,30,20,19,"deepTeal"],
    [9,4,36,1,9,15,"moss"]
  ]);
  const fringePalm=coconut([[14,3,0],[11,1,18],[6,0,34],[5,-2,48]],[
    [21,-8,57,32,-16,48,"lime"],[19,8,54,27,15,34,"moss"],
    [4,15,56,-1,27,45,"lime"],[-14,11,53,-28,21,38,"moss"],
    [-14,-6,59,-29,-13,45,"moss"],[-3,-15,55,-9,-26,34,"deepTeal"],
    [8,-15,56,15,-28,39,"moss"],[-1,7,50,-6,16,27,"moss"]
  ]);
  const covePalm=coconut([[4,-9,0],[0,-3,9],[-3,4,19],[-1,9,32]],[
    [-17,1,41,-31,3,31,"lime"],[-7,-7,48,-9,-23,40,"moss"],
    [14,-5,37,23,-17,22,"moss"],[15,7,43,32,9,36,"lime"],
    [8,21,38,16,32,19,"moss"],[-11,20,40,-24,29,24,"moss"]
  ]);
  const windPalm=coconut([[12,-10,0],[12,-7,14],[7,-6,31],[-6,-4,47]],[
    [11,-13,56,27,-21,44,"lime"],[12,-1,53,26,5,36,"moss"],[-1,8,57,3,23,43,"lime"],
    [-12,11,55,-20,24,36,"moss"],[-23,7,51,-33,11,41,"deepTeal"],
    [-16,-10,57,-31,-23,49,"moss"],[-8,-18,55,-13,-29,40,"lime"],
    [-4,-8,43,3,-11,28,"wood"]
  ]);
  const palmSapling=[
    taper(0,0,0,10,5,2,1,"wood"),rod(0,0,9,5,3,30,2,"moss"),
    rod(0,0,9,15,-5,21,2.4,"lime"),rod(15,-5,21,26,-9,12,2.6,"lime"),
    rod(0,0,9,-9,12,15,3,"moss"),rod(-9,12,15,-20,18,8,2,"moss"),
    rod(0,0,9,-12,-7,23,2,"moss"),rod(-12,-7,23,-22,-11,14,2.8,"moss"),
    rod(0,0,9,2,-15,17,2.8,"lime"),rod(2,-15,17,-1,-26,9,2.5,"lime"),
    rod(0,0,9,10,12,16,3,"moss"),rod(10,12,16,18,21,7,3,"moss"),
    oval(-5,-4,3,5,4,3,"tea"),oval(8,4,3,4,3,3,"wood")
  ];
  // ジリコテの林。枝の上の親鳥、巣を見下ろす親鳥、翼を少し広げた個体。
  const lookoutBranch=[
    rod(-7,-2,0,-6,-3,18,4.5,"wood"),rod(-6,-3,12,9,0,29,2.5,"tea"),
    rod(-6,-3,14,-20,-8,24,3,"wood"),rod(-15,-4,23,-18,14,28,2,"wood"),
    oval(-16,-8,22,15,12,10,"deepTeal"),oval(-22,2,28,12,11,7,"moss"),
    oval(4,-11,22,15,10,11,"moss"),oval(16,2,20,14,11,9,"moss"),
    oval(-8,10,18,18,13,8,"moss"),oval(-18,14,24,12,10,7,"lime"),
    oval(20,11,21,10,8,6,"lime"),oval(-15,-1,31,8,7,5,"moss"),
    oval(-25,9,30,3,3,2.5,"sun"),oval(-17,15,31,3,2,2,"red"),oval(20,13,27,3,3,2,"sun"),
    rod(5,0,28,14,6,34,2,"wood"),rod(14,6,34,25,7,34,1.6,"tea"),
    rod(12,6,34,12,6,40,1.6,"red"),rod(17,7,34,17,7,39,1.6,"red"),
    rod(11,5,35,15,9,34,1.2,"red"),rod(16,5,35,19,9,34,1.2,"red"),
    oval(14,5,43,9,6,7,"iv"),rod(18,6,43,21,5,51,4,"iv"),
    oval(21,5,53,5.5,5,5.5,"iv"),oval(24,9,54,1.5,1.1,1.5,"ink"),
    rod(25,6,52,33,7,49,1.65,"sky"),rod(25,6,53,30,7,51,1.7,"ice"),
    rod(11,7,44,-2,5,41,2,"foam"),oval(11,9,44,8,2.5,4,"foam"),
    rod(11,10,44,0,9,42,2.1,"ink")
  ];
  const brood=[
    rod(5,-3,0,6,0,12,4.5,"wood"),rod(6,0,12,-11,1,27,3,"wood"),
    rod(5,0,11,19,-5,25,2.7,"wood"),rod(0,-2,19,3,-15,26,2.5,"wood"),
    oval(4,-15,25,14,11,9,"moss"),oval(-11,-3,17,18,15,9,"deepTeal"),
    oval(-18,5,23,13,14,9,"moss"),oval(15,2,19,16,14,10,"moss"),
    oval(6,14,16,13,11,10,"moss"),oval(17,-10,28,13,10,9,"lime"),
    oval(20,12,24,13,10,7,"moss"),oval(-16,13,23,13,6,5,"lime"),
    oval(-12,16,27,3,2,2,"sun"),oval(-21,11,29,3,3,2,"red"),oval(22,12,30,4,3,2,"sun"),
    rod(-16,3,27,-11,4,34,2.7,"wood"),rod(-12,3,33,17,7,33,2.3,"tea"),
    oval(-8,6,34,11,7,3,"wood"),rod(-19,8,36,1,4,36,1.4,"tan"),
    rod(-11,-1,34,2,10,36,1.5,"tea"),rod(-16,10,35,-4,10,36,1.3,"tan"),
    oval(-11,7,39,5.8,4.7,5.6,"foam"),oval(-10,7,43,4,4,4,"iv"),
    rod(-7,7,43,-3,8,45,1.3,"ice"),oval(-9,10,44,1.3,1,1.2,"ink"),
    rod(9,7,34,10,6,40,1.6,"red"),rod(14,6,34,14,6,39,1.5,"red"),
    rod(15,4,43,26,6,47,1.9,"iv"),oval(12,4,45,10,6,7,"iv"),
    oval(15,9,46,8,2,4,"foam"),rod(16,10,46,25,9,47,2,"ink"),
    rod(8,5,46,5,6,50,4,"iv"),oval(2,7,50,5,5,5,"iv"),
    oval(0,11,51,1.3,1.1,1.45,"ink"),rod(-2,8,49,-6,8,44,1.5,"sky")
  ];
  const openWing=[
    rod(-7,0,0,-5,1,17,4,"wood"),rod(-5,0,15,0,5,28,3,"wood"),
    rod(-4,0,15,17,-7,19,2,"tea"),rod(-6,1,13,-16,13,20,3,"wood"),
    oval(0,-6,14,18,13,10,"deepTeal"),oval(14,-9,18,18,11,8,"moss"),
    oval(17,6,18,14,11,8,"lime"),oval(-17,6,17,15,14,10,"moss"),
    oval(1,16,15,16,11,8,"moss"),oval(8,17,20,9,8,5,"moss"),
    oval(-17,-6,22,15,10,7,"lime"),oval(17,12,25,3,3,2.5,"sun"),
    oval(25,7,22,3,3,3,"red"),oval(-11,-10,27,4,3,2,"sun"),
    rod(-12,9,26,6,2,29,2,"wood"),rod(-5,7,28,-4,6,34,1.7,"red"),rod(2,5,28,2,5,34,1.7,"red"),
    oval(-1,5,38,6,7,7,"iv"),rod(-2,4,36,-5,-5,43,2.6,"iv"),
    rod(0,8,41,4,8,50,3.6,"iv"),oval(4,8,51,4.5,4.5,5,"iv"),
    oval(6,12,52,1.4,1,1.4,"ink"),rod(7,9,53,15,10,60,1.7,"ice"),
    rod(-4,4,40,-14,2,48,3.8,"iv"),rod(-14,2,48,-22,2,46,3.4,"iv"),
    rod(-21,2,46,-29,3,34,2.4,"ink"),rod(-18,4,43,-25,6,32,2,"ink"),
    rod(3,4,40,13,0,46,3.5,"iv"),rod(12,0,46,21,1,43,3.5,"iv"),
    rod(20,1,43,28,2,33,2.5,"ink"),rod(17,4,43,24,6,33,2,"ink")
  ];
  const gumboLimbo=[
    rod(-5,4,0,-5,3,19,5,"tea"),rod(-4,3,13,4,6,30,4,"clay"),
    rod(-4,4,18,-19,7,32,3.2,"tea"),rod(1,5,25,17,-4,39,3.6,"tea"),
    rod(3,6,28,6,14,40,2.2,"clay"),rod(4,4,25,-7,-12,34,2.4,"wood"),
    rod(-17,6,28,-26,-4,37,2,"wood"),oval(-20,7,32,13,11,8,"deepTeal"),
    oval(-18,-6,37,15,11,8,"moss"),oval(-4,-11,39,15,13,9,"moss"),
    oval(17,-4,38,16,14,10,"moss"),oval(11,-9,43,11,12,7,"lime"),
    oval(7,13,37,13,11,10,"moss"),oval(23,6,34,11,13,6,"deepTeal"),
    oval(-6,8,42,16,10,7,"moss"),oval(-15,12,40,10,7,6,"lime")
  ];
  const blossoms=[
    rod(-8,3,0,0,1,17,4,"wood"),rod(2,0,10,15,8,21,3.5,"wood"),
    rod(-1,2,14,-16,-13,22,3.2,"wood"),oval(-16,-13,22,15,12,9,"moss"),
    oval(1,0,19,22,16,13,"deepTeal"),oval(-17,9,19,17,13,9,"moss"),
    oval(13,9,24,15,14,10,"moss"),oval(20,-7,18,13,12,9,"moss"),
    oval(-2,-3,30,16,13,9,"moss"),oval(5,-11,35,10,7,5,"lime"),
    oval(-8,14,24,12,9,6,"lime"),oval(18,14,27,8,9,6,"lime"),
    oval(-19,12,27,4,4,3,"sun"),oval(-15,14,26,3,3,3,"red"),
    oval(-4,-1,38,4,3,3,"sun"),oval(4,-9,40,3.2,2,2,"red"),
    oval(16,15,32,4,4,3,"sun"),oval(20,9,31,3,3,3,"red"),
    oval(26,-6,25,3,3,3,"sun"),oval(-24,-12,29,3,4,2,"sun")
  ];
  const seaGrape=[
    rod(-2,3,0,7,-4,11,2.4,"wood"),oval(9,-7,12,13,10,8,"deepTeal"),
    oval(-9,-2,9,12,11,8,"moss"),oval(-17,11,6,11,8,6,"moss"),
    oval(-6,-6,16,9,8,6,"moss"),oval(15,5,10,13,8,7,"moss"),
    oval(5,10,6,9,9,6,"lime"),oval(2,0,14,10,9,6,"lime"),oval(-18,7,13,7,6,4,"lime"),
    oval(17,12,12,2.4,2.4,3,"berry"),oval(12,11,14,2,2,3,"berry")
  ];
  const lilyPatch=[
    oval(11,2,5,12,8,5,"moss"),oval(-10,-4,6,14,11,6,"moss"),oval(-2,5,6,11,10,5,"lime"),
    rod(-10,0,4,-21,5,13,1.6,"moss"),rod(-9,0,4,-15,-10,17,2,"lime"),
    rod(-8,1,6,-7,1,18,1,"moss"),rod(11,4,5,14,4,14,1,"moss"),
    oval(-8,1,17,4.5,3.5,2.5,"iv"),oval(-10,3,18,2,2,2.5,"foam"),
    oval(13,3,14,3.4,3.2,2,"iv"),oval(17,4,13,2.5,2,2,"foam")
  ];
  const wrack=[
    rod(-27,5,2,-5,6,3,2.7,"tan"),rod(-7,6,3,16,1,3,2.4,"tan"),
    rod(-6,6,3,-12,12,7,1.8,"tea"),rod(9,3,3,23,-7,6,2.2,"tan"),
    rod(11,1,3,20,5,6,1.4,"wood"),oval(23,10,4,4,3,4,"tea"),oval(-18,-9,3,5,4,3,"wood")
  ];

  function sunOnWater(ground){
    const ripples=new WeakMap();
    return (ctx,view,time)=>{
      if(time==null)return;
      const mask=ground.waterMask(ctx,view);
      let points=ripples.get(mask);
      if(!points){
        const step=3.5*view.scale;
        const mid=i=>(Math.round(i*step)+Math.round((i+1)*step))>>1;
        const rows=Math.floor(view.height/step),cols=Math.floor(view.width/step);
        const line=Array.from({length:cols},(_,i)=>mid(i));
        points=[];
        for(let j=1;j<rows;j++)for(let i=4;i<cols-5;i+=7+Math.floor(hash(j,i)*12)){
          const y=mid(j);
          if(!mask[y*view.width+line[i]] || hash(j+1,i+2)<.36)continue;
          points.push({line,i,y,phase:hash(i,j)*8,speed:.43+hash(i-1,j)*.42});
        }
        ripples.set(mask,points);
      }
      const paint=fieldSeaPixel(view,mask);
      ctx.save();
      ctx.fillStyle="#dcfff5";
      for(const {line,i,y,phase,speed} of points){
        const t=(time*speed+phase)%1;
        if(t>.3)continue;
        const glint=Math.sin(t*Math.PI/.3);
        const index=i+Math.floor(t*8);
        ctx.globalAlpha=.32*glint;
        paint(ctx,line[index],y);
        if(glint>.46)paint(ctx,line[index-1],y);
        if(glint>.86)paint(ctx,line[index+1],y);
      }
      ctx.restore();
    };
  }

  const fort=interpretiveCentre();
  registerRegionalField(withJapanFortEntrance({
    country:"latam",id:34,place:"ベリーズ",name:"グレートブルーホールと海鳥の島",
    site:"ライトハウス・リーフ環礁のハーフムーン・キーとグレートブルーホール",
    landmark:"ハーフムーン・キー自然保護区の案内所",
    description:"ハーフムーン・キーの森では、アカアシカツオドリが木の枝に巣をかける。島から船で北へ進むと、浅い海にサンゴがぐるりと輪を描く。真ん中の濃い青は、海底に開いた深さ約120メートルの大穴だ。",
    sources:[
      ["BAS・Wildtracks『管理計画 2008–2013』写真38｜案内所の外装","https://rris.biopama.org/sites/default/files/2021-02/HMCNM%20BHNM%202008%20-%202013.pdf#page=95"],
      ["BAS・Wildtracks『管理計画 2017–2021』施設図版｜桟橋・案内所・保護官詰所","https://tools.thecpag.org/sites/default/files/2021-02/HMCNM%20BHNM%202017_2021.pdf#page=18"],
      ["ベリーズ沿岸域管理局｜島の東西の植生と低い海岸","https://www.coastalzonebelize.org/wp-content/uploads/2021/01/Lighthouse-Reef-Atoll-Coastal-Zone-Management-Guidelines-1.pdf#page=40"],
      ["ベリーズ観光局｜ハーフムーン・キーの白砂浜と野鳥保護区","https://www.travelbelize.org/attraction/half-moon-caye/"],
      ["米州機構・BAS『ReefFix』｜浅海の海草床と海岸林","https://www.oas.org/en/sedi/DSD/Biodiversity/ReefFix/Belize/Belize%20--%20ReefFix%20Project.Final%20Report_BAS.12.10.18.pdf#page=15"],
      ["Svuda pođi｜中央の船着き場とヤシ陰の食卓","https://www.svudapodji.com/en/mesoamerica-2008-39/"],
      ["McGee Travel Tales｜案内標識から観察台へ続く砂道","https://mcgeetraveltales.com/2019/09/18/belize-half-moon-caye-natural-monument/"],
      ["Ambergris Caye『Belize National Parks』｜白色型の営巣期と海浜植物","https://ambergriscaye.com/pages/town/parkhalfmooncaye.html"],
      ["Island Expeditions｜ジリコテの橙花と枝の巣、観察台","https://www.islandexpeditions.com/belize-vacations-blog/nesting-colony-half-moon-caye/"],
      ["コーネル大学鳥類研究所｜アカアシカツオドリの嘴と風切羽","https://www.allaboutbirds.org/guide/red-footed_booby/id"],
      ["iTravel Belize｜鳥の繁殖地の樹冠と貝殻の浜","https://itravelbelize.com/booby-bird-half-moon-caye-belize/"],
      ["ベリーズ観光局｜グレートブルーホールの円形の開口","https://www.travelbelize.org/attraction/blue-hole/"],
      ["Island Expeditions｜島から北へ約6海里の航路","https://www.islandexpeditions.com/belize-vacations-blog/great-blue-hole-natural-wonder/"],
      ["NASA 地球観測衛星EO-1｜浅い環礁と砕ける波の筋","https://science.nasa.gov/earth/earth-observatory/great-blue-hole-belize-37741/"],
      ["Gischler ほか『Marine Geology』図1｜空撮と南北断面","https://www.limnogeology.ethz.ch/GischlerMarine.pdf#page=3"],
      ["MIT Mission 2005｜船が通る北と東の切れ目","https://web.mit.edu/12.000/www/m2005/atlantisonewebsites/Research/location.htm"],
      ["National Geographic｜上空から見た円の色と小型船","https://www.nationalgeographic.com/science/article/belize-restores-coral-reefs-oil-drilling-ban-environment"],
      ["BAS『Protected Areas』第5章｜島の東と南のサンゴ","https://producciones-hamaca.com/book-contents/bashistory/Chapter5-Protected.pdf#page=10"]
    ],
    terrain,fort,fortScale,
    build(art,{renderer,model,stamp,sceneryFrame}){
      const ground=terrain.build(renderer,art.camera);
      const scene=createFieldScenery(ground,sceneryFrame,terrain.color,art.camera.pitch);
      const yaw=art.camera.heading;
      model("interpretive-centre",fort,yaw);
      function place(name,parts,anchors,surface=false){
        model(name,parts,yaw,surface);
        for(const [u,v,size,angle=yaw] of anchors)scene.place(name,u,v,size,angle);
      }

      // 案内所の東は、桟橋から来た客がヤシの木陰で休む場所。
      place("ranger-station",station,[[-83,98,1.31,yaw+16]]);
      place("picnic-shelter",picnicRoof,[[-67,229,1.13,yaw-9]]);
      place("bench-with-cooler",diningBench,[[24,211,1.03,23],[326,-226,.98,yaw+93],[455,-219,1.08,18]]);
      place("interpretive-sign",directions,[[198,250,1.02,22]]);
      place("yellow-kayak",beachedKayak,[[244,236,1,19]]);
      place("jetty-shore",beachWalk,[[148,300,1]],true);
      place("jetty-outer",slattedWalk,[[148,364,1]],true);
      place("landing",diveLanding,[[148,428,1]],true);
      place("reserve-launch",launch,[[147,474,1.02,yaw+90]]);
      place("dive-boat",diveBoat,[[458,654,.78,-23]]);

      place("landing-palm",landingPalm,[[-172,75,1.23,12],[71,294,.96,57],[507,-280,1.34,-14]]);
      place("bent-palm",crookPalm,[[-159,182,1.36,118],[18,293,1.15,0],[288,-239,1.05,54],[548,-248,1.04,159]]);
      place("fringe-palm",fringePalm,[[-89,-17,.99,25],[220,-244,1.17,103],[611,-285,1.32,4]]);
      place("cove-coconut",covePalm,[[-79,277,1.07,130],[131,-225,.91,131],[441,-252,1.27,-41]]);
      place("wind-palm",windPalm,[[-189,9,.81,40],[5,-152,.75,-57],[422,-252,1.24,3]]);
      place("coconut-shoots",palmSapling,[[-6,116,.96,90],[-121,254,.85,18],[271,-245,.77,17],[604,-219,1.13,-37]]);
      place("coral-wrack",wrack,[[310,218,.83,yaw+90],[475,-282,.83,yaw+90],[641,-306,1.02,69]]);

      // 砂道の曲がり角。階段下から樹冠の高さへ上がると繁殖地を見渡せる。
      place("bird-platform",birdDeck(),[[886,-279,1.37,yaw+90]]);
      place("gumbo-limbo",gumboLimbo,[[736,-295,1.43,13],[946,-326,1.31,98],[1080,-233,1.49,56],
        [1160,-96,1.41,118],[940,366,1.27,15],[1164,381,1.47,-61],[1220,152,1.42,-12]]);
      place("ziricote",blossoms,[[691,-244,1.18,5],[786,-232,1.09,128],[1019,-238,1.28,55],
        [1121,-165,1.36,16],[1102,-55,1.36,164],[1223,-44,1.45,4],[1343,61,1.35,113],
        [804,345,1.19,44],[1110,301,1.39,6],[1157,245,1.3,113],[1263,278,1.38,173]]);
      place("white-phase-booby",lookoutBranch,[[863,389,1.47,4],[978,-267,1.23,-11]]);
      place("booby-display",openWing,[[980,421,1.46,-7]]);
      place("twigs-and-chick",brood,[[1081,390,1.49,8],[818,-306,1.31,7]]);
      place("sea-grape",seaGrape,[[580,-258,.99,37],[659,-221,1.09,121],[744,-235,.93,40],
        [948,-222,1,0],[1049,-159,1.27,56],[1078,94,1.29,172],[1170,103,1.21,48],
        [1312,162,1.47,13],[1242,62,1.2,48],[1137,150,1.45,109],[1021,331,1.45,7],
        [920,305,1.18,60],[735,303,1.16,1]]);
      place("spider-lily",lilyPatch,[[183,-269,.94,147],[413,-218,.81,yaw+90],[564,-295,1.11,28],
        [677,-306,1.12,101],[803,-271,1,158],[1010,-319,.94,11],
        [669,258,.95,49],[783,306,1.1,96],[1103,224,1.27,6],[1281,119,1.18,11]]);

      return {...scene,terrain:ground,name:this.name,description:this.description,
        hasMotion:true,paintMotion:sunOnWater(ground),
        drawEnemyFort(ctx,x,y,scale){stamp(ctx,"interpretive-centre",x,y,fortScale*scale);}
      };
    }
  },fortScale*threshold));
})();
