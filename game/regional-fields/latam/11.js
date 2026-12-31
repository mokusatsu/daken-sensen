"use strict";

(() => {
  const {box,oval,rod,taper}=fieldShapes;
  const {heading}=battleArt.camera, fortScale=1.94;
  const {noise,hash}=createFieldTerrainGrid();
  const clamp=x=>Math.min(1,Math.max(0,x));
  const ringU=336,ringV=458,radius=134;

  // 曲がり目ごとの接線を両側の区間でそろえる。
  function course(knots){
    const slopes=knots.map((p,i)=>{
      const [a,b]=knots[Math.max(i-1,0)], [c,d]=knots[Math.min(i+1,knots.length-1)];
      return (d-b)/(c-a);
    });
    return x=>{
      if(x<=knots[0][0])return knots[0][1];
      let i=1;
      while(i<knots.length&&x>knots[i][0])i++;
      if(i===knots.length)return knots[i-1][1];
      const [a,b]=knots[i-1],[c,d]=knots[i], t=(x-a)/(c-a);
      return b+(d-b)*t*t*(3-2*t)+(c-a)*t*(1-t)*((1-t)*slopes[i-1]-t*slopes[i]);
    };
  }
  // 屋敷から放牧地へ向かう砂利道。川側と家畜囲いに向かう道は両側で枝分かれする。
  const drive=course([[0,0],[108,0],[196,18],[302,48],[396,18],[520,-37],[645,-48],[802,14],
    [930,0],[1026,-21],[1124,-7],[1248,55],[1470,128]]);
  const ford=course([[-1100,384],[-760,482],[-602,544],[-484,582],[-356,584],[-237,555],
    [-128,489],[-35,511]]);
  const cattleWay=course([[42,287],[139,333],[233,311],[322,336],[398,346]]);
  const hoofTrail=course([[318,270],[424,280],[519,347],[655,393],[762,368],[882,326],
    [985,282],[1054,168],[1079,65],[1083,-18]]);
  const watercourse=course([[-680,-398],[-45,-457],[173,-375],[328,-445],[428,-420],[510,-450],
    [607,-425],[678,-355],[804,-338],[881,-379],[977,-420],[1102,-367],[1265,-431],[1850,-512]]);
  const colors={
    pasture:"#9bb956",clover:"#84ab53",alfalfa:"#729e50",sward:"#a9c566",straw:"#c4bf62",
    seed:"#d8cd78",rush:"#5e935b",grove:"#527f54",bank:"#839a5b",stone:"#b6a584",
    yard:"#c19965",hoof:"#b5a263",soil:"#b8895b",track:"#d5af76",grit:"#e5c28b",
    gravel:"#cda26d",patio:"#dca67e",tile:"#c18362",verge:"#afac61",bloom:"#f3db86",
    wetSand:"#b4a781",water:"#438e95",inlet:"#62ab9e",pool:"#357684",riffle:"#84bfaa",
    ford:"#b9b4a3",edge:"#90887b",limewash:"#d9d1b8"
  };
  const wet=new Set(["water","inlet","pool","riffle"]);
  const walkableMaterials=new Set(Object.keys(colors).filter(m=>!wet.has(m)));
  function sample(u,v){
    const patch=noise(u/111+4.7,(v+.13*u)/85), seed=noise((u-.31*v)/21,(v+.45*u)/15);
    const fleck=hash(Math.floor(u/3.5),Math.floor(v/3.5));
    let z=0;
    let material=patch+.29*seed>.975?"straw":patch+.3*seed>.8?"sward":
      patch+.25*seed<.34?"alfalfa":patch+.23*seed<.56?"clover":"pasture";
    if(patch>.76&&seed>.57&&fleck>.64)material="seed";
    else if(fleck>.982&&seed>.67)material="bloom";

    if(v< -194){
      const w=watercourse(u), shoulder=34+12*Math.cos((u-730)/79)+12*noise(u/50,5);
      const d=v-w, margin=Math.abs(d)-shoulder+6*(seed-.5)+7*(patch-.5);
      const way=Math.abs(u-ford(v));
      // 渡り道は水面より一段高い。一枚の路面から川の両岸へ緩く上る。
      if(way<19&&margin<20){
        const z=-10.5+10.5*clamp(margin/20);
        return {z,material:way>15?"edge":Math.abs(v+420)%22<3.4?"limewash":"ford"};
      }
      if(margin<0){
        const shallow=margin> -11 || (u>673&&u<776&&d<0&&margin> -21);
        const seam=Math.sin((d+u*.14)*.24+patch*6.5);
        return {z:-14,material:shallow?seam>.82?"riffle":"inlet":margin< -23&&seam<.2?"pool":"water"};
      }
      if(margin<20)return {z:-10.5*(1-margin/20),material:margin<7?"wetSand":seed>.54?"stone":"bank"};
      if(margin<35)material=seed>.6?"rush":"bank";
      else if(margin<69&&patch<.49)material=patch<.32?"grove":"rush";
      if(d<0){
        z=clamp((margin-33)/143)*clamp((way-42)/86)*(22+29*patch);
        if(z>18&&patch>.61)material=seed>.59?"seed":"straw";
      }else if(u>746&&u<1150){
        z=clamp((Math.min(margin-28,-v-206))/53)*(9+patch*8);
      }
    }

    // 石囲いの周囲は踏み固めた平場。後ろの牧草地はなだらかに高くなる。
    if(v>205){
      const r=Math.hypot(u-ringU,v-ringV);
      if(r<radius+8){
        const apron=r>radius-20;
        material=apron?(fleck<.38?"hoof":"yard"):patch+.21*seed>.73?"verge":
          seed>.54?"hoof":fleck<.29?"gravel":"yard";
        if(r>radius-5&&r<radius+6&&Math.abs(u-ringU)>31)material="stone";
      }else{
        const crest=1-((u-634)/366)**2-((v-685)/253)**2;
        const slope=1-((u-120)/216)**2-((v-698)/236)**2;
        z=Math.max(0,crest*37,slope*25)*clamp((r-radius-28)/93);
        if(crest>.22||slope>.1)material=patch>.51?seed>.55?"seed":"straw":seed>.43?"sward":"pasture";
      }
    }
    if(u>315&&u<1084&&v> -18){
      const trail=Math.abs(v-hoofTrail(u));
      if(trail<6+5*seed+10*clamp((u-995)/69))material=fleck>.74?"verge":"hoof";
    }
    // 正門の内側。芝の中庭を回廊に沿った素焼きの床が囲む。
    if(u<80){
      const patio=Math.max(Math.abs(u+33)-95,Math.abs(v+2)-116);
      if(patio<4&&Math.abs(v)<91&&u<65){
        material=Math.abs(v)>84||Math.abs(u+40)>90?"patio":fleck<.22?"track":"grit";
      }else if(patio<4){
        material=patio> -17||Math.abs(v)<20||Math.abs(u+43)<14?
          Math.floor(u/9+v/10)%3===0?"tile":"patio":"clover";
      }else if(patio<33)material=seed>.61?"pasture":"sward";
      else if(u<20&&v<350&&v> -320)material=patch>.63?"alfalfa":seed>.44?"grove":"rush";
    }
    if(u>1075&&u<1310&&v> -75&&v<232){
      const yard=Math.max(Math.abs(u-1196)-114,Math.abs(v-72)-129);
      if(yard<3+10*seed)material=patch>.71?"verge":fleck>.78?"hoof":"yard";
    }
    let half=19+4*patch+Math.max(0,1-Math.abs(u-125)/70)*17;
    let dist=u>=66?Math.abs(v-drive(u)):Infinity;
    if(v< -25&&u>340&&u<690){
      const q=Math.abs(u-ford(v));
      if(q<dist){dist=q;half=18;}
    }
    if(v>43&&v<398&&u>198&&u<421){
      const q=Math.abs(u-cattleWay(v));
      if(q<dist){dist=q;half=16+8*clamp((v-254)/63);}
    }
    if(dist<half+6*(seed-.5)){
      const rut=Math.abs(dist-.55*half);
      material=rut<3.2?fleck>.67?"track":"grit":dist>half-4?"gravel":
        dist<4&&patch>.5&&u>153?"verge":fleck<.15?"soil":"track";
    }else if(dist<half+8*seed+4)material=seed>.43?"verge":"hoof";
    return {z,material};
  }
  const terrain={base:"land",features:[],colors,walkableMaterials,color:colors.pasture,
    floorColor:colors.pasture,sample,isWater:(u,v)=>wet.has(sample(u,v).material),
    build(renderer,camera){
      return bakeRegionalSurface(renderer,camera,this,377,7,[.72,.83,.93,1,1.07,1.16,1.25],wet,"pool");
    }};

  // 中庭の鉄門を開いた姿。左右の袖壁に青白タイルの長椅子を据える。
  function porton(){
    const p=[box(0,-5,16,21,3.8,16,"iv"),box(0,-5,30,22,4.9,1,"ash"),
      box(0,-5,31,22,5,1,"iv")];
    for(const sign of [-1,1]){
      const post=sign*17;
      p.push(box(post,-4,14,5,4,14,"iv"),box(post,-4,4,5,4,4,"cobalt"),
        box(post,-4,8,5.5,4.5,.75,"sky"),box(post,-4,9,5.5,4.5,.65,"iv"),
        box(post,-4,17,5.6,4.6,1,"ash"),box(post,-4,18,5.8,4.6,.65,"iv"),
        box(sign*28,-7,6,6.6,2,6,"iv"), box(sign*28,-5,4,6.6,2,4,"cobalt"),
        box(sign*28,-4,3,6.8,3,1,"ice"),box(sign*28,-5,8,6.9,1.3,.8,"sky"),
        box(sign*28,-7,12,7,2.6,.8,"iv"),box(sign*33,-6,7,2,3,7,"iv"),
        box(sign*33,-6,14,2,3,.6,"ash"),oval(sign*33,-6,16,2,2,2,"iv"));
      for(let k=0;k<5;k++)for(let j=0;j<3;j++){
        p.push(box(sign*(13+2*k),0,1+2*j,.6,.65,.6,(k+j)%2?"ice":"iv"));
        if(k<4)p.push(box(sign*(23+2*k),-3,5+2*j,.6,.6,.6,(k+j)%2?"sky":"iv"));
      }
      // 黄板、灯火と黒い鋳鉄の腕金。
      p.push(box(post,0,13,3,.9,2.2,"umber"),box(post,1,13,2.4,.5,1.7,"gold"),
        rod(post,0,21,post,3,24,.9,"charcoal"),rod(post,3,24,post,3,22,1,"charcoal"),
        box(post,3,21,1.7,1.5,2.1,"charcoal"),box(post,4,21,1,.7,1.3,"sun"),
        box(post-1,3,21,.6,.75,1.35,"gold"),taper(post,3,23,2,2.5,.6,1,"charcoal"));
      // 門扉は敷居より奥へ折り返す。
      for(const z of [2,7,16])p.push(rod(sign*12,-7,z,sign*10,-19,z,1,"charcoal"));
      for(let j=0;j<=4;j++)p.push(rod(sign*(12-.5*j),-7-j*3,1,sign*(12-.5*j),-7-j*3,18,.7,"bronze"));
    }
    const width=[21,20,19,17,14,12,11,10,10,9,9,8,7,5,3];
    width.forEach((r,i)=>{
      p.push(box(0,-5,32+i,r,3.5,.55,"iv"));
      for(const side of [-1,1])p.push(box(side*r,-5,33+i,1.2,4.6,.65,"ash"),
        box(side*r,-5,34+i,1.5,4.5,.65,"iv"));
    });
    p.push(oval(0,-1,38,7,2.5,6.4,"gold"),oval(0,0,38,5.6,2.4,5,"cobalt"),
      rod(-2,2,38,2,2,38,.85,"iv"),oval(0,2,41,1.1,1.1,1.1,"gold"));
    // 壁の厚みまで円弧を抜き、内輪と要石を残す。
    for(let rise=0;rise<14;rise++){
      const span=Math.sqrt(14*14-rise*rise);
      p.push(box(0,-1,16+rise,span,1,.55,"ash"));
    }
    for(let rise=0;rise<13;rise++){
      const span=Math.sqrt(13*13-rise*rise);
      p.push(box(0,-1,16+rise,span,1.5,.55,"iv"));
    }
    p.push(box(0,-5,8,11.5,7,8.1,"void"),box(0,0,30,2,1.3,2.5,"iv"));
    for(let rise=0;rise<12;rise++){
      const width=Math.sqrt(11.7**2-rise**2);
      p.push(box(0,-5.5,16+rise,width+1.1,3.5,.55,"deep"),
        box(0,-5,16+rise,width,7,.55,"void"));
    }
    // アーチの見込みに沿って折りたたんだ黒い扉。中央は中庭まで開けておく。
    for(const sign of [-1,1]){
      p.push(box(12*sign,-9,8,1,8,8,"charcoal"),
        box(11*sign,-9,5,.65,8,.65,"bronze"),box(11*sign,-9,14,.65,8,.65,"bronze"));
    }
    // 門脇から中庭に沿って折れる小棟と丸瓦。
    p.push(box(-27,-20,8,6,12,8,"iv"),box(-33,-22,8,1,4,6,"cobalt"),
      box(-33,-22,9,1.1,3,3.9,"deep"),box(-34,-22,8,1,4,.6,"ash"),
      box(-27,-21,16.5,8,13,1,"umber"),box(27,-22,9,6,13,9,"iv"),
      box(27,-9,9,3,1,8,"deep"),box(27,-22,18.5,8,13,1,"wood"));
    for(let level=0;level<6;level++){
      p.push(box(-27,-21,17+level,8-level*1.35,13-level*.6,.6,level===1?"clay":"redTile"),
        box(27,-22,19+level,8-level*1.35,13-level*.55,.6,level===2?"clay":"redTile"));
    }
    p.push(rod(-27,-32,23,-27,-11,23,1,"clay"),rod(27,-32,25,27,-12,25,1,"clay"));
    return p;
  }
  const fort=porton();

  function casaGrande(){
    const p=[box(0,-5,13,32,13,13,"iv"),box(0,9,1.7,33,10,1.7,"clay"),
      box(0,14,14,32,2,12,"iv"),box(0,8,24,32,9,2,"tan")];
    for(const x of [-24,-8,8,24]){
      p.push(box(x,14,8,6.3,4,5,"void"),oval(x,14,13,6.3,7,7,"void"),
        box(x,8,11,4.8,1,8,"umber"),box(x,10,11,3.8,1.5,7.2,"deep"),
        box(x,13.4,8,6,1,5.1,"deep"),oval(x,13.5,13,6,1.8,6,"deep"),
        box(x,14.3,9,2.2,.7,6,"umber"),box(x,15,13,3.5,.55,.55,"wood"));
    }
    for(const x of [-31,-16,0,16,31])p.push(box(x,14,11,1.5,2.5,8,"iv"),
      box(x,14,4,2.3,2.4,1,"ash"),box(x,14,13,2.2,2.4,.7,"iv"));
    p.push(box(-32,-7,11,1,5,7,"cobalt"),box(-33,-7,11,1,3.8,6,"deep"),
      box(-33,-7,5,.9,5,.7,"ash"),box(-33,-7,11,1,4,.8,"wood"),
      box(0,0,25,34,20,1,"wood"));
    for(let i=0;i<=10;i++){
      p.push(box(0,-2,26+i,34-.6*i,21-i*2,.6,i%5===0?"clay":"redTile"));
    }
    for(const x of [-28,-20,-12,-4,4,12,20,28])p.push(rod(x,18,26,x,-1,36,.72,"clay"));
    p.push(rod(-29,-2,37,28,-2,37,1,"clay"));
    // 中央の二階に細い手すりのある縦長窓。両脇には平屋の回廊を残す。
    p.push(box(0,-2,34,18,13,11,"iv"),box(0,11,30,18,2,1.4,"tan"));
    for(const x of [-12,0,12])p.push(box(x,11,38,3.7,1,6,"deepTeal"),
      box(x,12,38,1.9,.7,5,"deep"),box(x,13,38,.55,.6,5,"steel"),
      box(x,13,33,4.4,2,1,"ash"),rod(x-4,14,36,x+4,14,36,.72,"charcoal"));
    p.push(box(-18,-2,39,1,5,4,"deepTeal"),box(-18,-2,39,1,.8,4,"iv"),
      box(0,-2,45,20,15,1,"wood"));
    for(let i=0;i<8;i++)p.push(box(0,-2,46+i,21-i*1.7,16-i*2,.6,i===3?"clay":"redTile"));
    p.push(rod(-10,-2,54,10,-2,54,.9,"clay"));
    return p;
  }
  // 砂利の中庭にある青いタイルの水盤と素焼きの鉢。
  const taza=[
    taper(0,0,0,3,17,17,1,"cobalt"),taper(0,0,3,1,17,17,1,"iv"),
    taper(0,0,3,2,13,13,1,"sky"),taper(0,0,5,6,3,2,1,"cobalt"),
    taper(0,0,9,4,3,7,1,"clay"),taper(0,0,12,2,6,5,1,"redTile")
  ];
  for(let i=0;i<15;i++){
    const a=i*2*Math.PI/15;
    taza.push(oval(16.7*Math.cos(a),16.7*Math.sin(a),1.7,1.1,1.1,1.2,"ice"));
  }

  // 毛刈り小屋。引き戸のすき間に柵がのぞく。採光窓は妻側まで回す。
  function esquila(){
    const p=[box(0,-2,14,32,18,14,"iv"),box(0,-2,3,33,18.5,3,"sandstoneGray"),
      box(0,0,14,12,18,14,"void"),box(0,-16,13,12,1,13,"umber"),
      box(0,14,25,15,2,2,"wood"),box(0,16,24,34,1,1.5,"umber")];
    for(const x of [-20,20]){
      p.push(box(x,17,12,8,1.6,11,"deepTeal"),box(x,19,12,7,1,10,"patina"),
        box(x,20,4,7,.6,.9,"steel"),box(x,20,20,7,.6,.9,"steel"),
        rod(x-6,20,4,x+6,20,20,.9,"steel"));
    }
    for(const x of [-9,0,9])p.push(box(x,0,6,1,1,6,"wood"));
    for(const z of [4,10])p.push(box(0,0,z,11,1,1,"tea"));
    for(const y of [-12,0,11])p.push(box(32,y,17,1,4,4,"patina"),box(33,y,17,1,3,3,"deep"),
      box(34,y,17,.5,.5,3,"steel"));
    for(let i=0;i<=12;i++){
      if(i<11)p.push(box(0,-2,27+i,32,18-i*1.65,.65,"iv"));
      p.push(box(0,-2,27+i,34,22-i*1.8,.65,"slate"),
        box(0,-13+i*.9,27+i,34,11-i*.9,.65,"steel"));
    }
    p.push(box(0,-2,40,35,1.7,.8,"steel"),box(32,-2,30,1,4,2,"umber"),
      rod(-33,20,27,33,20,27,1,"stoneShade"));
    for(const x of [-34,-21,-8,5,18,32])p.push(rod(x,20,28,x,-2,40,.95,"steel"));
    return p;
  }

  const woolBales=[
    box(-12,-6,6,10,9,6,"tan",2),box(10,-6,6,10,9,6,"iv",2),box(1,11,6,11,7,6,"ash",2),
    box(-2,-6,18,10,8,6,"iv",2),box(-7,-6,18,1,8.6,6.4,"wood"),
    box(3,-6,18,1,8.6,6.4,"wood"),box(-4,11,6,1,7.5,6.4,"umber"),
    box(6,11,6,1,7.5,6.4,"umber"),box(14,-6,6,1,9.6,6.3,"tea")
  ];
  const rails=[box(-29,0,9,2,2,9,"umber"),box(29,0,9,2,2,9,"wood"),
    box(0,0,8,1.6,1.6,8,"wood"),box(0,1,6,31,1,1.1,"tea"),box(0,1,13,31,1,1.2,"tan")];

  // 石積みは一周を折れ点で分け、下段から上段へ石の目地をずらす。
  const enclosure=[[-36,-129],[-83,-106],[-119,-62],[-133,-13],[-127,40],
    [-101,87],[-62,119],[-10,134],[44,125],[89,100],[118,60],[134,5],
    [128,-43],[100,-88],[72,-114],[36,-129]].map(([u,v])=>[ringU+u,ringV+v]);
  function masonry(section){
    const p=[box(0,0,5,30,5,5,"stoneShade")];
    for(let row=0;row<3;row++){
      let x=-31, j=0;
      while(x<30){
        let next=x+8+Math.floor(10*hash(71*section+j,11*row+5));
        if(next>26)next=31;
        const stone=hash(j*19+section,43*row-6);
        const m=stone<.23?"stoneShade":stone<.64?"sandstoneGray":stone<.83?"tan":"steel";
        p.push(box((x+next)/2,0,2.2+row*4,(next-x)/2,6-row*.75,2.1+stone*.6,m,1.2));
        x=next;j++;
      }
    }
    return p;
  }
  const posts=[box(0,0,11,2.6,2.6,11,"umber"),box(0,0,21,3,3,1,"tan"),
    box(0,0,13,2.9,2.9,.9,"bronze"),box(0,0,5,2.9,2.9,.9,"bronze")];

  // ヘレフォード牛。草に鼻先をつける牛と、首をひねって子をみる親牛。
  const grazing=[
    rod(-14,-5,13,-18,-5,2,2.2,"iv"),rod(-13,6,14,-13,7,1,2.3,"iv"),
    rod(10,-5,13,10,-5,2,2.1,"iv"),rod(11,5,12,15,5,2,2,"iv"),
    oval(-1,0,14,16,7,6,"iv"),box(-2,0,19,15,8,7,"redTile",5),
    oval(-13,0,18,8,8,10,"redTile"),oval(9,0,19,9,8,8,"redTile"),
    rod(9,0,19,19,1,13,6.2,"redTile"),rod(13,0,25,20,0,17,2.4,"iv"),
    oval(21,1,10,5.5,5.4,7,"iv"),oval(25,1,5,4.3,5,4,"iv"),oval(27,1,3,3,4.4,2.6,"apr"),
    oval(23,6,11,1.3,1.2,1.3,"charcoal"),oval(23,-4,11,1.2,1.2,1.2,"ink"),
    rod(20,4,14,18,9,15,1.8,"redTile"),rod(20,-2,14,19,-7,15,1.8,"wood"),
    box(18,9,13,1,1,1.4,"gold"),rod(-20,0,21,-22,2,10,1.6,"redTile"),
    rod(-22,2,10,-24,3,6,1.45,"iv")
  ];
  const cow=[
    rod(-12,-6,14,-16,-6,2,2.1,"iv"),rod(-13,5,13,-12,6,1.7,2.4,"iv"),
    rod(10,-5,17,8,-5,2,2.1,"iv"),rod(12,6,14,13,6,1.7,2.3,"iv"),
    oval(-2,0,15,17,8.3,6,"iv"),oval(-7,0,10,5,5,3,"apr"),
    box(-2,0,20,16,8.2,7,"redTile",5),oval(-13,0,18,7.5,8,9,"redTile"),
    oval(10,0,20,8.5,8,9,"redTile"),rod(12,0,23,16,5,26,6,"redTile"),
    rod(10,-2,27,15,1,30,2.6,"iv"),oval(15,8,26,6.5,6,7,"iv"),
    oval(17,12,23,5.5,4,5.5,"iv"),oval(17,15,21,4.5,3,2.8,"apr"),
    oval(12,13,26,1.4,1.5,1.6,"charcoal"),oval(21,12,26,1.5,1.5,1.6,"charcoal"),
    rod(10,8,29,5,10,31,2,"redTile"),rod(20,7,29,25,5,30,2.1,"redTile"),
    box(6,11,29,1.2,1,1.8,"gold"),rod(-18,0,23,-24,2,13,1.2,"tea"),
    rod(-24,2,13,-25,1,7,1.8,"iv")
  ];
  const calf=[
    rod(-10,-3,10,-11,-4,1,1.6,"iv"),rod(-7,4,12,-8,5,1,1.7,"iv"),
    rod(6,-4,13,4,-4,1,1.6,"iv"),rod(7,4,13,9,4,1,1.6,"iv"),
    oval(0,0,12,11,5,5,"iv"),oval(-1,0,15,13,6,6,"tea"),
    oval(6,0,15,6,6,6,"redTile"),rod(7,0,17,12,2,20,4,"clay"),
    oval(13,2,20,4.6,4.3,5,"iv"),oval(16,3,17,3.3,3.9,3,"iv"),
    oval(18,3,16,2,3.1,1.8,"apr"),box(15,6,20,.9,1,1.1,"ink"),
    rod(12,4,22,10,9,24,1.6,"tea"),rod(12,-1,22,10,-5,23,1.6,"tea"),
    rod(-12,0,17,-14,3,9,1.1,"iv")
  ];
  const bull=[
    rod(-13,-5,15,-16,-6,2,2.6,"iv"),rod(-15,6,16,-12,6,2,2.8,"iv"),
    rod(10,-6,14,14,-6,2,2.6,"iv"),rod(12,6,17,10,6,2,2.8,"iv"),
    oval(0,0,15,18,9,7,"iv"),box(0,0,21,17,9,7.5,"redTile",5),
    oval(12,0,19,8.6,9,10,"redTile"),oval(-12,0,20,10,9.5,11,"redTile"),
    oval(-18,0,22,8,8,8.5,"redTile"),rod(-14,0,30,-23,0,28,2.5,"iv"),
    oval(-22,1,21,6.8,6.5,8.5,"iv"),oval(-27,3,18,4.8,5,5,"iv"),
    oval(-29,4,17,3,5,3.5,"apr"),oval(-24,7,23,1.5,1.4,1.6,"charcoal"),
    rod(-20,4,26,-17,11,28,2.3,"redTile"),rod(-22,-3,26,-20,-10,28,2,"redTile"),
    box(-18,10,25,1,1,1.4,"sun"),rod(18,0,25,22,1,9,1.4,"wood"),
    rod(22,1,9,25,3,5,1.8,"iv")
  ];
  const lying=[
    oval(1,0,6,18,10,6,"iv"),rod(-10,6,2,-21,8,2,2.3,"iv"),
    box(1,0,10,15,9,7,"redTile",6),oval(11,0,10,9,9,8,"redTile"),
    oval(-12,0,12,8,8,9,"tea"),rod(-11,0,15,-17,4,18,5,"redTile"),
    oval(-18,6,18,6,6,7,"iv"),oval(-22,9,15,5,5,4.5,"iv"),
    oval(-24,11,14,3,3,2.5,"apr"),rod(-16,8,22,-10,14,22,2,"redTile"),
    rod(-19,1,22,-21,-4,23,1.7,"tea"),oval(-19,11,19,1.4,1.5,1.5,"ink")
  ];
  const fleece=[
    rod(-18,-4,1,-18,-4,9,1.5,"umber"),rod(-6,-5,1,-6,-5,9,1.8,"wood"),
    oval(-12,-5,11,12,7,7,"iv"),oval(-17,-6,14,5,6,6,"iv"),oval(-5,-4,14,6,6,5,"iv"),
    oval(1,-2,12,4.6,4,5,"tan"),rod(0,0,16,-2,4,15,1.3,"wood"),
    rod(8,8,1,8,8,7,1.25,"wood"),rod(17,9,1,17,9,7,1.4,"wood"),
    oval(13,8,8,9,5.5,6,"foam"),oval(18,9,10,4.5,5,4.6,"iv"),
    oval(21,11,7,3.6,3.7,4,"tan"),rod(20,13,10,18,16,11,1.4,"wood")
  ];

  function gardenPalm(){
    const p=[taper(0,0,0,38,4.7,2.7,1,"wood"),oval(0,0,39,6,6,7,"tea"),
      rod(-1,1,40,-9,4,56,2.3,"moss"),rod(1,0,41,4,-2,58,2,"lime")];
    for(const z of [7,14,21,28,34])p.push(taper(0,0,z,2,4.9-z*.04,4-z*.04,1,"tan"));
    for(const [deg,len,tip,dip] of [[10,28,41,51],[54,19,33,45],[88,24,43,54],[147,26,35,48],
      [176,29,42,52],[222,19,40,49],[260,27,47,55],[311,23,37,47],[340,13,32,42]]){
      const a=deg*Math.PI/180,x=len*Math.cos(a),y=len*Math.sin(a);
      p.push(rod(0,0,43,x*.46,y*.46,dip,2.4,"moss"),
        rod(x*.46,y*.46,dip,x,y,tip,2.1,tip>39?"lime":"moss"));
      for(const n of [.4,.62,.81]){
        const z=dip-Math.max(0,(n-.46)/.54)*(dip-tip);
        for(const s of [-1,1])p.push(rod(x*n,y*n,z,x*(n+.14)+s*y*.16,
          y*(n+.14)-s*x*.16,z-(n>.7?7:4),1.5,s<0?"moss":"lime"));
      }
    }
    return p;
  }

  const eucalyptus=[
    rod(-2,0,1,-5,1,25,3.7,"sandstoneGray"),rod(-4,1,19,3,0,44,2.7,"ash"),
    rod(-4,1,24,-18,1,40,2.1,"ash"),rod(0,1,33,13,7,37,2,"iv"),
    rod(-5,2,12,-5,1,29,1.3,"iv"),rod(6,3,35,18,4,48,1.7,"sandstoneGray"),
    oval(-18,-1,41,12,12,8,"patina"),oval(-10,-2,45,14,12,9,"moss"),
    oval(13,6,43,12,11,8,"deepTeal"),oval(20,3,49,11,9,9,"moss"),
    oval(9,-6,50,14,12,9,"moss"),oval(1,1,54,12,12,8,"moss"),
    oval(-9,4,54,9,8,5,"lime"),oval(17,6,54,6,6,4,"lime")
  ];
  const saplings=[
    rod(-10,0,0,-14,1,29,2.1,"steel"),rod(-14,0,20,-6,2,35,1.5,"iv"),
    rod(8,-2,0,14,-4,33,2.4,"sandstoneGray"),rod(12,-3,25,5,4,40,2,"ash"),
    rod(5,0,0,4,0,29,1.7,"iv"),oval(-15,0,29,9,7,10,"moss"),
    oval(-8,5,37,10,9,7,"moss"),oval(15,-6,34,11,10,12,"deepTeal"),
    oval(7,3,41,11,10,10,"moss"),oval(17,3,46,8,7,6,"moss"),
    oval(-13,-1,39,7,5,4,"lime")
  ];
  const shadeTree=[
    taper(0,0,0,17,9,5,1,"umber"),rod(0,1,8,-14,2,25,4.3,"wood"),
    rod(-8,1,20,-23,3,26,3,"umber"),rod(0,0,12,16,4,23,4,"wood"),
    rod(9,3,21,22,0,29,3,"umber"),rod(-3,0,16,1,-7,29,3,"tea"),
    oval(-20,5,28,14,15,10,"moss"),oval(-11,-10,31,17,15,11,"moss"),
    oval(5,6,29,18,18,8,"patina"),oval(20,3,31,14,15,10,"moss"),
    oval(14,-12,35,16,13,9,"moss"),oval(-6,6,37,16,16,10,"moss"),
    oval(3,-7,40,16,14,8,"lime"),oval(-24,7,34,8,10,5,"lime"),
    oval(15,9,38,12,10,6,"lime")
  ];
  // 川岸から立ち上がるセイボ。低く分枝した枝の先に赤い花房がつく。
  const ceibo=[
    rod(0,0,0,-9,3,17,3.4,"umber"),rod(-8,3,15,-20,0,20,2.4,"wood"),
    rod(1,0,1,12,-4,12,3.2,"wood"),rod(12,-4,11,18,1,22,2.7,"umber"),
    rod(-3,1,8,5,0,27,2.9,"wood"),oval(-18,1,22,14,11,8,"moss"),
    oval(-7,-4,26,16,13,10,"moss"),oval(12,2,21,17,14,7,"patina"),
    oval(20,0,25,12,10,8,"moss"),oval(1,4,31,13,10,8,"moss"),
    oval(-16,7,26,8,7,4,"lime"),oval(14,-6,31,10,7,4,"lime"),
    oval(-26,2,25,4,4,5,"redTile"),oval(-21,3,30,5,4,3,"red"),
    oval(-9,-4,35,7,4,3,"redTile"),oval(-12,-4,36,3.8,3,3,"red"),
    oval(1,8,35,4,5,5,"red"),oval(8,6,37,4,4,4,"redTile"),
    oval(18,9,28,5,4,3.4,"red"),oval(24,6,30,3,3,5,"redTile")
  ];
  const rushes=[
    oval(-5,0,3,15,8,3,"moss"),rod(-15,1,0,-19,0,13,1.4,"lime"),
    rod(-8,0,0,-8,-3,17,1.4,"moss"),rod(-6,0,0,-2,3,15,1.2,"lime"),
    rod(5,3,0,3,1,18,1.2,"moss"),rod(6,4,1,11,3,14,1.3,"lime"),
    rod(13,0,0,20,-1,8,1.7,"moss"),oval(-8,-3,17,1.3,1.2,3,"tea"),
    oval(3,1,18,1.6,1.4,3,"gold")
  ];
  const outcrop=[
    oval(-9,3,4,12,10,5,"stoneShade"),box(-8,2,8,11,8,6,"sandstoneGray",4),
    box(6,-3,5,10,10,5,"sandstoneGray",3),oval(12,6,3,9,7,4,"tan"),
    oval(-20,-7,5,6,7,5,"slate"),rod(-17,8,0,-21,10,12,1.6,"moss"),
    rod(-18,8,0,-15,9,8,1.2,"lime"),oval(22,-3,2,6,5,3,"moss")
  ];
  const blades=[
    oval(-5,0,2,10,6,2.8,"moss"),rod(-7,1,1,-15,3,10,1.6,"lime"),
    rod(-3,0,0,-5,-1,14,1.5,"moss"),rod(-2,0,1,3,3,9,1.3,"lime"),
    rod(6,3,0,13,5,12,1.2,"gold"),rod(7,1,0,11,0,9,1.7,"lime"),
    oval(14,4,13,2.3,1.5,2.4,"tan")
  ];
  const wildflowers=[
    oval(0,-1,3,9,8,3,"moss"),oval(-10,3,3,6,4,3,"lime"),
    rod(-4,-3,3,-7,-5,9,1.2,"moss"),oval(-8,-4,10,2.7,3,2.1,"gold"),
    rod(3,2,2,6,4,8,1.2,"moss"),oval(6,4,9,2.4,2.7,1.7,"iv"),
    oval(2,2,8,2.6,2.7,2,"sun"),oval(-11,3,7,2.8,2,2.3,"gold")
  ];

  registerRegionalField(withJapanFortEntrance({
    country:"latam",id:11,key:"san-pedro-de-timote",place:"ウルグアイ",
    name:"サン・ペドロ・デ・ティモテ牧場と白い顔の牛",
    site:"フロリダ県セロ・コロラド近郊、サン・ペドロ・デ・ティモテ牧場",
    landmark:"サン・ペドロ・デ・ティモテ牧場の正門",
    description:"ウルグアイの草原には、牛を集めるために石を積んで作った囲いが残る。この牧場で大切に育てられたヘレフォード牛は、赤茶色の体に白い顔が目印。ユーカリの木立を抜ける道が、ティモテ川の浅瀬を渡る。",
    sources:[
      ["文化教育省｜国史跡の母屋・庭園・毛刈り小屋・石囲い","https://www.gub.uy/ministerio-educacion-cultura/sites/ministerio-educacion-cultura/files/2021-08/FLORIDA.pdf#page=2"],
      ["サン・ペドロ・デ・ティモテ｜川の渡り道とユーカリ林","https://www.sanpedrodetimote.com/_files/ugd/a6ccf4_5b67ebb0441249be95307d30480a60a3.pdf#page=1"],
      ["Mapcarta｜母屋とセロ・コロラドの位置関係","https://mapcarta.com/es/N3277772787"],
      ["El País｜農場への砂利道と岩の出る草地","https://www.elpais.com.uy/informacion/sabor-gauchesco"],
      ["CAMBADU Hoy 257号｜門の紋章、腰壁のタイル、連続アーチの写真","https://www.cambadu.com.uy/cambadu-hoy/257.pdf#page=40"],
      ["in 誌｜大門と庭木、放牧地の写真","https://www.playavik.com/upload/iblock/71e/MagMayoTravel_June2011.pdf#page=3"],
      ["Banco de Seguros del Estado｜瓦と母屋の回廊","https://www.bse.com.uy/almanaques/flips/2023/flipbook.pdf#page=128"],
      ["CIPETUR｜展望部と中庭、鉄門","https://www.cipetur.com/index.php/noticias/item/790-un-recorrido-por-el-departamento-de-florida-a-pura-historia"],
      ["Florida Noticias｜母屋の背後の樹林と現在の土地利用","https://floridanoticias.com.uy/estancia-turistica-san-pedro-de-timote-un-lugar-con-historia-tradicion-y-tranquilidad/"],
      ["サン・ペドロ・デ・ティモテ｜林の乗馬道と庭の散策","https://www.sanpedrodetimote.com/actividades"],
      ["Pintando el Uruguay｜母屋、庭園、牛囲いの訪問記","https://pintandoeluruguay.blogspot.com/2009/06/florida-cerro-colorado.html"],
      ["ウルグアイ国立獣医学アカデミー｜石積みの家畜囲い","https://academiadeveterinaria.uy/wp-content/uploads/2024/04/Sienra-Corrales-de-Piedra.pdf#page=5"],
      ["Aconteceres｜円形の石囲いの構造","https://aconteceres.uy/cercos-de-piedra/"],
      ["Foro Rural｜牧草地の改良、ヘレフォード牛とユーカリの植林","https://fororural.com/san-pedro-del-timote-la-historia-de-una-estancia-emblematica/"],
      ["Guru’Guay｜春の子牛、毛刈りの時季と日陰の中庭","https://www.guruguay.com/es/hotel-san-pedro-de-timote/"],
      ["El Observador｜牧場で扱われた無角のヘレフォード種","https://www.elobservador.com.uy/nota/la-coronilla-hara-su-40-remate-el-jueves-23-2014101616220"],
      ["ウルグアイ・ヘレフォード協会｜毛色と体つき","https://www.hereford.org.uy/la-raza-3"],
      ["Puesto Blanco｜草を食む群れと耳標の写真","https://puestoblanco.uy/uploads/remates/1654188395_824f26aeb98dac565995.pdf#page=1"],
      ["国立農牧研究所 INIA｜ヘレフォード種の顔と背の形","https://www.inia.uy/sites/default/files/publications/2026-09/PAMPA-Manual-juego-2026.pdf#page=18"],
      ["国立人類学博物館｜川岸のセイボの樹形と開花期","https://www.mna.gub.uy/innovaportal/file/124306/1/patrimonio-botanico---ceibo.pdf#page=1"],
      ["Wikimedia Commons｜屋敷門から主棟を望む中庭と水盤の写真","https://commons.wikimedia.org/wiki/File:Port%C3%B3n_de_la_entrada_al_casco_de_San_Pedro_de_Timote._Estancia_ubicada_en_el_departamento_de_Florida..JPG"]
    ],terrain,fort,fortScale,
    build(art,{renderer,model,stamp,sceneryFrame}){
      const ground=terrain.build(renderer,art.camera);
      const scene=createFieldScenery(ground,sceneryFrame,terrain.color,art.camera.pitch);
      const catalog={porton:fort,casaGrande:casaGrande(),taza,esquila:esquila(),woolBales,rails,posts,
        grazing,cow,calf,bull,lying,fleece,gardenPalm:gardenPalm(),eucalyptus,saplings,shadeTree,
        ceibo,rushes,outcrop,blades,wildflowers};
      for(const [name,parts] of Object.entries(catalog))model(name,parts);
      const along=(name,[u,v],[u1,v1],scale,span)=>{
        const du=u1-u,dv=v1-v, distance=Math.hypot(du,dv);
        const angle=heading+90+Math.atan2(dv,du)*180/Math.PI;
        const count=Math.ceil(distance/(span*scale));
        for(let i=0;i<count;i++){
          const fraction=(i+.5)/count;
          scene.place(name,u+du*fraction,v+dv*fraction,scale,angle,undefined,(distance/count+2)/(span*scale));
        }
      };
      for(let i=1;i<enclosure.length;i++){
        const name="manga"+i;
        model(name,masonry(i));
        along(name,enclosure[i-1],enclosure[i],1,62);
      }
      for(const [u,v] of [enclosure[0],enclosure[enclosure.length-1]])scene.place("posts",u,v,1.13,heading);
      const sheepPen=[[1172,62],[1120,62],[1120,177],[1263,177],[1263,99],[1220,83]];
      for(let i=1;i<sheepPen.length;i++)along("rails",sheepPen[i-1],sheepPen[i],1.08,62);
      for(const [name,u,v,size,angle=heading] of [
        // 白い屋敷門から回廊の芝庭へ。
        ["casaGrande",-95,17,1.28],
        ["taza",-36,47,1.06],
        ["gardenPalm",-77,114,0.79,22],
        ["gardenPalm",-43,-74,0.78,92],
        ["gardenPalm",6,194,1.24,18],
        ["gardenPalm",12,-159,0.93,86],
        ["shadeTree",-192,80,1.68,177],
        ["eucalyptus",-123,237,1.5,4],
        ["saplings",-52,291,1.25,48],
        ["ceibo",-59,208,1.05,28],
        ["wildflowers",36,217,0.96,-15],
        ["outcrop",11,303,0.9,7],
        ["shadeTree",98,394,1.56,36],
        ["wildflowers",29,241,1.25],
        ["wildflowers",-34,142,1.04],
        ["blades",111,288,1.08,12],
        ["wildflowers",163,341,0.92],
        ["blades",161,249,0.83],
        ["outcrop",71,-259,1.3,7],
        // ティモテ川沿いの低木と渡り道の向こうのユーカリ林。
        ["ceibo",131,-293,1.12,6],
        ["saplings",211,-285,1.18,41],
        ["eucalyptus",257,-274,1.14,21],
        ["rushes",300,-365,0.92,27],
        ["blades",349,-330,1.25,107],
        ["ceibo",375,-342,1.18,198],
        ["outcrop",449,-366,1.18,0],
        ["rushes",493,-388,1.09,4],
        ["blades",406,-301,0.91,102],
        ["outcrop",340,-541,1.11],
        ["rushes",420,-492,0.93,51],
        ["saplings",470,-503,1.12,29],
        ["eucalyptus",510,-546,1.32,22],
        ["saplings",495,-615,1.31,20],
        ["eucalyptus",599,-578,1.54,34],
        ["eucalyptus",652,-547,1.36,10],
        ["saplings",671,-478,1,50],
        ["outcrop",631,-318,0.75],
        ["rushes",659,-305,0.97],
        ["ceibo",697,-253,0.95,13],
        ["rushes",740,-260,0.8,8],
        ["blades",805,-239,1.09,6],
        ["wildflowers",845,-244,0.9],
        ["outcrop",896,-298,1.15,15],
        ["rushes",929,-343,1.12,34],
        ["eucalyptus",992,-307,1.42,121],
        ["saplings",1044,-294,1.06,2],
        ["rushes",722,-425,0.77,86],
        ["rushes",724,-403,0.8,86],
        ["outcrop",770,-411,0.94,36],
        ["ceibo",817,-444,1.21,46],
        ["shadeTree",897,-510,1.41,63],
        ["saplings",802,-562,1.28,3],
        ["eucalyptus",738,-513,1.51,50],
        ["blades",909,-478,1.21,10],
        ["eucalyptus",764,-627,1.3,4],
        ["blades",283,-225,0.79,32],
        ["wildflowers",445,-241,1.02],
        // 囲いの内外と、牧草地をたどる親子。
        ["bull",295,442,1.04,11],
        ["lying",368,502,1.02,199],
        ["grazing",392,410,1,6],
        ["cow",591,373,1.21,9],
        ["calf",647,365,1.11,172],
        ["grazing",731,316,1.08,157],
        ["lying",782,400,0.97,29],
        ["bull",977,292,1.18,325],
        ["calf",189,300,0.97,127],
        ["cow",233,270,1.02,20],
        ["grazing",154,518,0.93,14],
        ["cow",553,740,1.13,190],
        ["lying",426,739,1,2],
        ["calf",488,730,0.97,2],
        // 丘に残る岩と穂、木陰。
        ["outcrop",145,594,1.16,35],
        ["blades",226,651,1.44,167],
        ["saplings",293,756,1.51,51],
        ["shadeTree",353,844,1.97,154],
        ["wildflowers",332,679,1.15,6],
        ["outcrop",442,866,1.47,21],
        ["blades",466,848,1.32,166],
        ["wildflowers",545,844,1.28,32],
        ["blades",615,758,1.5,130],
        ["blades",587,711,1,35],
        ["wildflowers",561,655,1.1,13],
        ["outcrop",744,708,1.08,115],
        ["blades",950,517,1.37,8],
        ["blades",1107,363,1.12,105],
        ["eucalyptus",172,678,1.78,68],
        ["blades",69,479,1.11,86],
        ["outcrop",506,547,1.1,65],
        ["blades",455,605,0.8,30],
        ["wildflowers",532,478,1.27,58],
        ["shadeTree",651,616,1.9,0],
        ["saplings",770,599,1.25,53],
        ["blades",534,272,0.91,169],
        ["blades",521,421,0.84,56],
        ["outcrop",604,279,0.96,9],
        ["wildflowers",670,303,1.02],
        ["blades",704,462,1.17,10],
        ["outcrop",879,402,1.14,18],
        ["wildflowers",899,439,1.01],
        ["blades",823,301,1.03],
        ["blades",820,487,1.3,92],
        ["eucalyptus",980,428,1.65,8],
        ["saplings",1040,525,1.12,72],
        // 小屋の引き戸から作業場を挟んで羊の囲いへ。
        ["esquila",1154,-84,1.78,heading+90],
        ["woolBales",1058,-74,1,51],
        ["fleece",1176,95,1,3],
        ["fleece",1246,118,0.97,174],
        ["fleece",1160,145,1.02,155],
        ["saplings",1270,-89,1.27,15],
        ["eucalyptus",1349,-14,1.42,19],
        ["shadeTree",1376,178,1.4,22],
        ["blades",1065,122,1.1,59],
        ["wildflowers",1153,222,1.2,32],
        ["outcrop",1330,36,0.9,22]
      ])scene.place(name,u,v,size,angle);

      const waveCache=new WeakMap();
      return {...scene,terrain:ground,name:this.name,description:this.description,hasMotion:true,
        paintMotion(ctx,view,time){
          if(time==null)return;
          const mask=ground.waterMask(ctx,view), dot=fieldSeaPixel(view,mask);
          let ripples=waveCache.get(mask);
          if(!ripples){
            ripples=[];
            for(let i=0;i<mask.length;i++){
              if(!mask[i])continue;
              const x=i%view.width,y=Math.floor(i/view.width),a=x/view.scale,b=y/view.scale;
              const bend=b*.69-a*.16+2.6*Math.sin(a*.037+b*.026);
              ripples.push([x,y,bend,a*.09+b*.17,1.4+.23*Math.cos(a*.011)]);
            }
            waveCache.set(mask,ripples);
          }
          ctx.save();
          ctx.fillStyle="#d4efe0";
          ctx.globalAlpha=.44;
          for(const [x,y,bend,line,rate] of ripples){
            if(Math.sin(bend*.36-time*rate)>.87&&Math.sin(line-time*.86)>.33)dot(ctx,x,y);
          }
          ctx.restore();
        },
        drawEnemyFort(ctx,x,y,scale){stamp(ctx,"porton",x,y,scale*fortScale);}
      };
    }
  },0));
})();
