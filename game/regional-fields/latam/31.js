"use strict";

(() => {
  const {box,oval,rod,taper}=fieldShapes;
  const heading=battleArt.camera.heading, fortScale=1.61, landing=42;
  // 第26号建造物の下段は北から東に1°15′、球戯場の長軸は西に6°31′。
  const skew=-(7+46/60), c=Math.cos(skew*Math.PI/180), s=Math.sin(skew*Math.PI/180);
  const court=(west,north)=>[312+c*west-s*north,457+s*west+c*north];

  const colors={
    grass:"#99b865",shamrock:"#84aa5e",straw:"#b5c77c",rush:"#6f975e",
    leaves:"#577d52",shade:"#406a4b",fronds:"#65955c",bare:"#95784d",
    duff:"#af8a51",orchid:"#c29a4a",loam:"#705c40",dapple:"#648441",
    dust:"#d9b775",sand:"#e0c488",sienna:"#c29d62",earth:"#ac894e",
    tuff:"#a8a99a",salt:"#c3bda3",block:"#959a87",seam:"#737e69",lichen:"#809357",
    gray:"#b2b09a",carving:"#616e5d",flint:"#777d6a",chalk:"#d6ccaf"
  };
  const {noise,hash}=createFieldTerrainGrid();
  const walkableMaterials=new Set(["grass","shamrock","straw","rush","leaves","shade","fronds","bare",
    "dust","sand","sienna","earth","tuff","salt","block","gray"]);
  const mod=(x,p)=>x-p*Math.floor(x/p);
  function stone(a,b,fleck){
    const row=Math.floor(b/12), offset=a+(row&1?10:0), tint=hash(Math.floor(offset/21),row);
    if(fleck>.77&&tint<.39)return "lichen";
    if(mod(offset,21)<2.2||mod(b,12)<1.1)return tint<.4?"seam":"block";
    return tint<.18?"block":tint<.55?"tuff":tint<.83?"gray":"salt";
  }

  // 球戯場の中央は芝。外へ向かって斜壁、鳥頭を載せる縁、上の小神殿の床と続く。
  function ballcourt(q,t,n,fleck) {
    const across=Math.abs(q), along=Math.abs(t);
    if(along>165||across>183)return;
    if(across<34){
      const mark=(q/15)**2+((t-Math.round(t/113)*113)/15)**2;
      return {z:mark<1?3.5:0,material:mark<.23?"salt":mark<.62?"carving":mark<1?"gray":across>28?"seam":n<.43?"grass":"straw"};
    }
    const edge=Math.min(165-along,183-across);
    if(edge<0)return;
    const incline=Math.max(0,Math.min(8,Math.floor((across-34)/8)+1,Math.floor(edge/5)+1));
    let material=stone(t,across,fleck),steps=incline;
    if(across<101&&along<130) {
      if(along<7.5){
        steps++;
        material=mod(across,13)<5?"carving":"salt";
      }else if(across<40)material="carving";
      else if(mod(across-34,24)<3)material="salt";
    }
    if(across>=98&&across<107&&along<134){
      material=along<7?"flint":"chalk";
      steps=9;
    }else if(across>=107&&across<151&&along<132) {
      steps=9;
      material=fleck>.71?"lichen":n<.22?"block":material;
    }
    if(steps<3&&fleck>.71)material="lichen";
    return {z:steps*3.5,material};
  }

  // 北階段を中央に残し、長い段丘の西端を折り返して王宮地区への脇道を通す。
  function acropolis(u,v,n,fleck){
    const x=u-465, rise=-v-213;
    const west=764+Math.min(25,Math.max(0,rise-120)*.4);
    const dist=Math.min(rise,west-u,(193-u)*-.9+rise+68);
    if(rise<0||u>west||v< -615)return;
    const stair=Math.abs(x)<59&&rise<=112,cheek=Math.abs(x)>=59&&Math.abs(x)<72;
    if(!stair&&dist<22)return;
    let height,material=stone(u,v,fleck);
    if(stair) {
      height=Math.min(12,1+Math.floor(rise/9));
      material=mod(rise,9)<3?"flint":n>.64?"salt":"gray";
    }else if(cheek&&rise<=112) {
      height=Math.min(13,2+Math.floor(rise/9));
      material=mod(rise,18)<4?"block":"chalk";
    }else {
      const wall=dist-22;
      height=Math.min(12,3+3*Math.floor(wall/23));
      if(wall<110){
        if(mod(wall,23)<4)material=fleck>.66?"lichen":"gray";
        else if(fleck>.57)material=n>.51?"rush":"lichen";
        else if(mod(wall,23)>18)material="seam";
      }else if(v< -420||x< -148||x>160)material=n>.42?"rush":fleck>.6?"lichen":"leaves";
    }
    return {z:height*3.5,material};
  }

  // 板根の間は褐色の土、枝先までは散った葉が草に交じる。
  const roots=[
    [-185,78,99,100,0],[-111,174,101,84,0],[-47,333,79,65,0],
    [826,-320,101,92,0],[978,-309,76,62,0],[1150,-177,95,79,3],
    [692,457,94,72,0],[875,398,90,69,0],[840,603,110,88,4],[1005,515,84,105,6],
    [1294,547,122,112,9],[1277,258,103,88,8],[1350,134,84,64,2],
    [1142,254,79,74,1],[946,-529,112,89,1],[1082,141,46,41,0]
  ];
  function sample(u,v){
    const n=noise((u-61)/89,(v+14)/98), fleck=noise((u+43)/22,(v-8)/19);
    const q=(u-312)*c+(v-457)*s, t=(v-457)*c-(u-312)*s;
    if(t> -166&&t<166){
      const play=ballcourt(q,t,n,fleck);
      if(play)return play;
    }
    if(v< -213){
      const courtWall=acropolis(u,v,n,fleck);
      if(courtWall)return courtWall;
    }
    if(Math.abs(u-465)<22&&Math.abs(v+201)<14)return {z:0,material:fleck>.65?"salt":"block"};
    // 四方に階段を持つ大広場南端の第4号建造物。
    const north=t-316, west=q-35;
    if(Math.max(Math.abs(west),Math.abs(north))<110){
      const depth=110-Math.max(Math.abs(west),Math.abs(north));
      const flight=Math.min(Math.abs(west),Math.abs(north))<24;
      const steps=flight?Math.min(12,1+Math.floor(depth/7)):Math.min(12,3*Math.floor((depth+6)/21));
      return {z:steps*3.5,material:flight?"salt":steps===0?"earth":fleck>.75?"lichen":stone(q,t,fleck)};
    }

    // 西側の森へ抜ける踏み跡。広場の途中で北の球戯場と南の石段へ分かれる。
    const trail=10+Math.sin((u-170)*.011)*18+Math.sin(u*.006-1.4)*25;
    const main=Math.abs(v-trail)-28-11*Math.cos((u-126)*.01);
    const crossing=Math.abs(u-(357-112*Math.sin(v/122)))-20;
    const approach=Math.max(Math.abs(v)-68,Math.abs(u-66)-86);
    const bend=88*Math.exp(-(((v+326)/87)**2));
    const south=Math.abs(u-809+33*Math.sin(v/111)-bend)-23;
    const forestEdge=652+84*Math.sin((v-84)/97);
    const grove=Math.abs(u-forestEdge)-18;
    let track=Math.min(main,approach);
    if(v> -225&&v<320)track=Math.min(track,crossing);
    if(v<0)track=Math.min(track,south);
    if(v>0)track=Math.min(track,grove);
    if(v>535&&u<forestEdge)track=Math.min(track,Math.abs(t-190)-23);
    if(v< -119&&v>= -235&&u<845)track=Math.min(track,Math.abs(v+167)-15);
    if(v>201&&v<303&&u<forestEdge)track=Math.min(track,Math.abs(v-249+Math.sin(u/102)*12)-16);

    const border=Math.max((u-1038+35*Math.sin(v/61))*.87,(-u-81+v*.14),
      Math.min((v-319)*1.15,(u-753)+73*Math.sin(v*.023)),
      Math.min(u-825+106*Math.sin(v*.013),-v-245),-v-600,v-900);
    const fringe=border+46*(n-.44)+19*(fleck-.5);
    const rise=Math.min(Math.max(0,fringe-48),Math.max(0,track-15));
    let z=3.5*Math.min(16,Math.floor(rise*(.033+.036*n)));
    const mix=.73*n+.27*fleck,grit=hash(Math.floor(u/5),Math.floor(v/6));
    let material=mix<.28?"rush":mix<.52?"shamrock":mix>.73?"straw":"grass";
    if(fringe> -45)material=mix>.56?"rush":"fronds";
    if(fringe>22)material=mix<.35?"shade":mix>.7?"fronds":"leaves";
    if(fringe>35&&fleck<.24)material=grit<.33?"earth":"bare";
    if(v> -165&&v<165&&u<195&&u> -53&&Math.abs(v)<84&&Math.abs(u-74)<80)
      material=Math.abs(v)>65?"block":(fleck>.62?"salt":grit<.12?"block":"tuff");
    else if(track<25+31*(fleck-.5)){
      material=mix>.55?"straw":grit>.75?"sienna":mix>.38?"earth":"shamrock";
      if(track<7+21*(fleck-.5))material=mix>.61?"sand":mix<.32?"sienna":"dust";
      if(track<0&&grit>.93)material=fleck>.5?"sienna":"sand";
    }
    if(track>14&&(u< -50||u>1000||v>300||v< -215)){
      let mulch=5,level=0;
      for(const [x,y,w,d,floor] of roots){
        if(Math.abs(u-x)>w*1.35||Math.abs(v-y)>d*1.35)continue;
        const distance=((u-x)/w)**2+((v-y)/d)**2;
        if(distance<mulch){mulch=distance;level=floor;}
      }
      // 幹と板根の周りは根が張った土でまとめ、斜面の元の高さへつなぐ。
      const skirt=Math.min(1,Math.max(0,(1.18-mulch)*1.45),(track-14)/24);
      z=3.5*Math.round(z/3.5*(1-skirt)+level*skirt);
      mulch+=.46*(fleck-.5)+.27*(n-.5);
      if(mulch<1.2){
        if(mulch<.4)material=grit>.85?"duff":fleck>.4?"loam":"bare";
        else material=fleck<.36?"shade":grit<.05?"orchid":grit<.19?"duff":n>.45?"dapple":"leaves";
      }
    }
    return {z,material};
  }
  const terrain={
    base:"land",color:colors.grass,floorColor:colors.leaves,
    colors,sample,walkableMaterials,features:[],isWater:()=>false,
    build(renderer,camera){
      return bakeRegionalSurface(renderer,camera,this,342,4,[.7,.83,.91,1,1.08,1.17,1.25]);
    }
  };

  // 西面。積み直した石の明暗、袖の大石、中央の王の姿を別々の厚みで刻む。
  function hieroglyphicStairway(){
    const p=[];
    const courses=[
      [0,6,52,14,-36],[6,5,49,10,-35],[11,7,46,5,-34],[18,6,41,0,-33],
      [24,5,38,-5,-32],[29,6,34,-10,-31],[35,5,31,-15,-30]
    ];
    for(const [z,h,w,f,b] of courses){
      const center=(f+b)/2,d=(f-b)/2;
      p.push(box(0,center,z+h/2,w,d,h/2,"stoneShade"),
        box(0,center,z+1+h/2,w-1,d-1,h/2-1,"sandstoneGray"),
        box(0,center,z+h-.5,w,d,.75,"sandstoneGray"));
      for(const side of [-1,1]){
        const edge=side*w;
        for(let y=b+1;y<f-3;y+=7){
          const split=((y+z+3)%4===0?2:0);
          p.push(box(edge-side,y+2,z+h*.58,1,2.7,h*.29,split?"patina":"sandstoneGray"));
        }
        for(let x=23;x<w-3;x+=7)p.push(
          box(side*x,f,z+h*.45,2.8,1,h*.34,(x+z)%3===1?"patina":"sandstoneGray"));
      }
    }
    p.push(box(-43,3,6,7,5,1,"moss"),box(-35,-3,18,4,3,1,"patina"),
      box(37,-8,23,4,4,1,"moss"),box(-26,-25,35,6,4,1,"patina"),
      box(15,-23,41,15,7,1,"stoneShade"),box(-17,-22,41,13,8,1,"sandstoneGray"),
      box(-17,-26,44,8,3,2,"patina"),box(-11,-26,46,5,3,2,"sandstoneGray"),
      box(5,-27,43,10,2,2,"sandstoneGray"),box(12,-27,46,4,2,2,"stoneShade"),
      box(22,-22,43,5,4,1.5,"moss"),box(-21,-22,43,6,2,1,"moss"));
    // 段鼻に残るグリフの大小と欠けを細かい凹凸にまとめる。
    const blocks=[
      [-11,-7,-1,6,9],[-10,-6,-3,1,8,12],[-12,-8,-1,2,7,11],[-10,-7,0,6,10],
      [-12,-6,-3,3,9,12],[-11,-8,-2,2,5,10],[-9,-6,-3,1,7,11],[-12,-8,-5,4,8],
      [-9,-5,1,4,10],[-10,-7,-1,3,7],[-12,-8,-3,1,6,11],[-10,-6,0,7,11],
      [-11,-7,-2,3,8,12],[-12,-6,-1,4,9],[-10,-6,-3,0,4,10],[-11,-5,1,7,12]
    ];
    for(let i=0;i<blocks.length;i++){
      const y=33-3*i,z=2.5*i;
      p.push(box(0,y-3,z/2+1,14,4,z/2+1,"stoneShade"),
        box(0,y-1,z+2,14,2,.6,"sandstoneGray"));
      for(const x of blocks[i])p.push(box(x,y+1,z+1,Math.abs(x%3)===1?1:.55,.8,.65,
        (x+i)%5===0?"patina":(x+i)%4===0?"tan":"sandstoneGray"));
      for(const k of [-1,1]){
        p.push(box(18*k,y-4,z/2+2,4,6,z/2+2,"patina"),
          box(18*k,y-1,z+4,4,2,1.15,i===4||i===10?"stoneShade":"sandstoneGray"),
          box(15*k,y-2,z+4,1,2,1,"stoneShade"));
        if(i===1||i===5||i===9||i===14)p.push(box(19*k,y,z+5,2,1,1,"tan"));
      }
    }
    for(const [y,z,w,crest] of [[25,8,4,3],[14,17,3,2],[3,26,3.5,3],[-7,34,3,1],[-16,41,3,2]]){
      const knee=w+1;
      p.push(box(0,y+1,z,w+2,4,1.8,"stoneShade",1),
        oval(-knee,y+4,z+1.5,2.6,2.5,1.8,"sandstoneGray"),
        oval(knee,y+4,z+1.5,2.6,2.5,1.8,"sandstoneGray"),
        box(0,y+5,z+1,3,1,1,"tan",.8),
        oval(0,y+1,z+4,w+2,3,3.2,"patina"),box(0,y+4,z+4,2,1,2,"stoneShade"),
        rod(-knee,y+2,z+6,-knee-1,y+4,z+3,1.6,"sandstoneGray"),
        rod(knee,y+2,z+6,knee+1,y+4,z+3,1.6,"sandstoneGray"),
        rod(-knee,y+4,z+3,-2,y+5,z+4,1.3,"tan"),
        rod(knee,y+4,z+3,2,y+5,z+4,1.3,"tan"),
        oval(-1,y+2,z+8,3.5,3.2,2.8,"charcoal"),
        oval(-1,y+4,z+8,2.5,2,2.5,"tan"),
        box(-2,y+5,z+8,1.5,.65,.6,"stoneShade"),
        box(-1,y+6,z+7,.6,.8,1,"tan"),
        box(-1,y+2,z+10,3.5,2.5,1,"sandstoneGray",1),
        oval(-1,y+2,z+11,1.8,2.5,.4+crest*.36,"ash"));
    }
    // 最下段から広場に出る部分。南北の脇石の間には平らな踊り場を残す。
    p.push(box(-18,33,3,5,5,3,"stoneShade"),box(18,33,3,5,5,3,"stoneShade"),
      box(-18,34,7,6,4,1,"sandstoneGray"),box(18,34,7,6,4,1,"sandstoneGray"),
      box(0,36,1,12,2,1,"patina"),box(0,35,2,12,1,.5,"sandstoneGray"));
    // 石碑Mの上部の冠、蛇の笏を持つ両手。手前は動物形の祭壇。
    p.push(box(-37,23,1,9,8,1,"stoneShade"),box(-37,23,13,6,4,12,"patina",1.5),
      box(-37,23,24,7,5,2,"sandstoneGray",1.4),box(-38,23,27,4,3,2,"stoneShade",1),
      box(-37,27,18,4,2,5,"stoneShade"),oval(-37,29,18,2.7,1.9,3,"tan"),
      box(-37,29,22,5,1,1,"sandstoneGray"),rod(-42,29,13,-32,29,11,1.6,"tan"),
      oval(-42,29,14,1.7,1,2,"sandstoneGray"),oval(-32,29,13,1.5,1,2,"sandstoneGray"),
      box(-37,28,6,3,1,3,"sandstoneGray"),box(-43,23,14,1,2,8,"sandstoneGray"),
      box(-37,35,2,7,4,2,"stoneShade"),oval(-36,34,5,7,4,3,"sandstoneGray"),
      box(-38,38,5,4,1,1,"charcoal"),oval(-42,36,6,2,2,2,"tan"),
      oval(-33,36,6,2,2,2,"tan"),box(-36,38,3,5,1,1,"tan"));
    return p;
  }

  // 手前に広がる翼と反り返った尾は東棟の壁に残る鳥の浮彫。
  const birdHouse=[
    box(0,0,2,33,11,2,"stoneShade"),box(0,-1,5,32,11,1,"sandstoneGray"),
    box(-23,-1,13,8,8,7,"patina"),box(-26,0,19,5,7,3,"sandstoneGray"),
    box(1,-2,19,10,8,13,"stoneShade"),box(1,-2,32,12,9,2,"sandstoneGray"),
    box(23,1,10,8,7,5,"stoneShade"),box(24,3,15,6,4,2,"patina"),
    box(19,-5,11,2,4,6,"sandstoneGray"),
    box(1,7,22,10,2,8,"charcoal"),
    rod(-15,11,28,-3,11,22,2.7,"iv"),rod(17,11,28,5,11,22,2.7,"iv"),
    rod(-12,11,22,-4,11,18,1.7,"tan"),rod(14,11,22,6,11,18,1.7,"tan"),
    oval(1,12,23,5,5,6,"sandstoneGray"),oval(1,16,21,3,2,4,"tan"),
    oval(-2,15,25,1.6,1.5,1.5,"charcoal"),oval(4,15,25,1.5,1.5,1.5,"charcoal"),
    rod(-2,11,16,-7,10,11,1.8,"iv"),rod(4,11,16,9,10,11,1.8,"iv"),
    box(1,11,14,1,1,5,"tan"),box(-9,-6,9,2,2,3,"moss"),
    oval(-28,1,22,4,3,1.5,"moss")
  ];
  const westRoom=[
    box(0,0,2,34,9,2,"patina"),box(0,0,5,34,10,1,"sandstoneGray"),
    box(-4,-5,9,21,3,3,"stoneShade"),box(-14,-5,13,11,3,2,"sandstoneGray"),
    box(-17,1,14,5,8,8,"patina"),box(-17,1,22,6,8,1,"sandstoneGray"),
    box(-19,-1,24,4,7,1,"moss"),box(18,0,11,7,7,5,"stoneShade"),
    box(18,0,16,7,7,1,"sandstoneGray"),box(1,6,9,3,3,3,"sandstoneGray"),
    box(-27,7,10,4,2,4,"stoneShade"),box(25,-5,8,5,3,2,"sandstoneGray")
  ];
  const westEnd=[
    box(0,0,2,29,9,2,"stoneShade"),box(0,0,5,30,9,1,"sandstoneGray"),
    box(3,-4,9,20,4,3,"stoneShade"),box(-8,-5,13,9,3,2,"patina"),
    box(12,3,10,5,6,5,"sandstoneGray"),box(21,-5,8,7,3,2,"moss"),
    box(-22,0,8,4,6,2,"patina")
  ];
  function macawHead(bill,cap){
    return [box(0,-2,2,9,5,2,"stoneShade"),oval(0,0,10,8,6,8,"sandstoneGray"),
      oval(0,4,11,6,3,5,cap),oval(0,7,10,3.7,3,4,"sandstoneGray"),
      oval(0,9,7,2,1.5,2,bill),oval(-5.5,4,12,1.5,2,1.4,"charcoal"),
      oval(5.5,4,12,1.5,2,1.4,"charcoal"),rod(-7,1,8,-5,4,6,1.4,"sandstoneGray"),
      rod(7,1,8,5,4,6,1.4,"sandstoneGray")];
  }

  // 上の回廊の壁は中央を東西に切り、手前の北階段から抜ける通り芯を残す。
  const lintelEast=[
    box(-18,4,3,15,20,3,"stoneShade"),box(15,3,3,17,21,3,"sandstoneGray"),
    box(-25,8,14,7,14,8,"patina"),box(-25,11,21,8,12,2,"sandstoneGray"),
    box(-23,13,25,5,9,2,"stoneShade"),box(-21,12,27,3,9,1,"moss"),
    box(4,12,18,10,11,12,"stoneShade"),box(3,12,30,12,11,1.5,"sandstoneGray"),
    box(-1,18,33,5,6,2,"patina"),box(7,23,18,4,1,7,"sandstoneGray"),
    box(16,8,10,4,12,4,"patina"),box(25,17,13,5,6,7,"sandstoneGray"),
    box(-14,-15,10,18,4,4,"stoneShade"),box(-9,-15,15,9,4,1,"sandstoneGray"),
    box(24,-14,12,8,5,6,"patina"),box(22,-14,20,7,5,2,"sandstoneGray")
  ];
  const lintelWest=[
    box(0,0,3,33,19,3,"patina"),box(0,0,6,34,19,1,"sandstoneGray"),
    box(-23,7,17,9,12,10,"stoneShade"),box(-22,8,27,9,11,1,"sandstoneGray"),
    box(-22,20,17,5,1,5,"patina"),
    box(5,14,12,6,5,6,"sandstoneGray"),box(10,13,16,3,5,4,"patina"),
    box(22,5,12,8,4,5,"stoneShade"),box(26,11,9,5,7,3,"moss"),
    box(7,-15,11,23,4,4,"stoneShade"),box(18,-14,16,10,4,1,"sandstoneGray"),
    box(-7,-14,16,9,4,2,"patina")
  ];
  const stelaN=[
    box(0,0,2,11,9,2,"stoneShade"),box(0,0,5,9,7,1,"sandstoneGray"),
    box(0,0,22,6,5,17,"patina",1),box(0,0,39,7,6,3,"sandstoneGray",1),
    box(0,0,43,5,4,2,"stoneShade"),box(0,0,45,2,4,1,"sandstoneGray"),
    oval(0,5,30,5,2,6,"stoneShade"),oval(0,7,29,3,1.5,4,"tan"),
    box(0,6,34,6,1,1,"sandstoneGray"),box(0,-5,24,4,1,9,"sandstoneGray"),
    oval(0,-6,28,3,2,3,"tan"),rod(-6,7,22,1,7,17,1.4,"sandstoneGray"),
    rod(6,7,22,-1,7,17,1.4,"sandstoneGray"),box(0,6,11,3,1,4,"tan"),
    box(6,1,15,2,2,6,"sandstoneGray"),box(-6,1,15,2,2,5,"sandstoneGray"),
    oval(-7,3,29,1.6,3,4,"sandstoneGray"),oval(7,3,29,1.6,3,4,"sandstoneGray")
  ];
  const cornerHead=[
    box(0,0,4,14,10,4,"patina",2),oval(-1,1,14,13,9,10,"sandstoneGray"),
    oval(-10,5,12,6,5,7,"stoneShade"),oval(10,4,13,5,5,6,"stoneShade"),
    box(-2,8,15,8,3,2,"stoneShade"),oval(-2,11,13,3,3,6,"tan"),
    box(-1,9,8,7,2,1,"charcoal"),box(-1,8,5,8,2,2,"sandstoneGray"),
    box(0,2,22,12,7,2,"stoneShade",1),box(-3,1,25,9,6,1,"moss")
  ];
  const eastWall=[
    box(-6,-4,3,26,11,3,"stoneShade"),box(15,7,3,16,12,3,"patina"),
    box(-4,-4,8,29,8,2,"sandstoneGray"),box(-21,-3,12,11,7,2,"patina"),
    box(-28,-8,16,6,4,2,"sandstoneGray"),box(18,4,11,11,7,5,"stoneShade"),
    box(20,5,16,9,7,1,"sandstoneGray"),oval(12,7,16,6,5,2,"moss"),
    box(24,-9,13,4,4,3,"sandstoneGray")
  ];
  const brokenDais=[
    box(0,-6,1,23,8,1,"sandstoneGray"),box(0,5,2,24,7,2,"patina"),
    box(-17,4,5,6,6,1,"sandstoneGray"),box(10,-3,5,9,6,3,"stoneShade"),
    box(9,-2,8,8,5,1,"sandstoneGray"),oval(-7,8,5,6,4,2,"moss")
  ];

  // 根際から枝先までの線を残したグアナカステ。水平に張る枝の先で葉が傘状に開く。
  const guanacaste=[
    taper(0,0,0,13,9,4,1.1,"umber"),rod(0,0,7,-3,1,27,4,"wood"),
    rod(-3,1,25,-11,-6,38,3.2,"umber"),rod(-10,-6,37,-20,-10,43,2,"wood"),
    rod(-5,0,28,-21,3,34,2.5,"wood"),rod(-21,3,34,-24,12,39,1.6,"umber"),
    rod(-2,0,21,12,6,34,3,"umber"),rod(11,6,34,22,2,37,2.2,"wood"),
    rod(11,6,34,15,16,42,1.7,"wood"),rod(2,2,26,5,-10,42,2.5,"wood"),
    rod(5,-10,42,0,-10,49,2,"umber"),rod(5,-10,39,19,-14,45,1.7,"wood"),
    rod(-1,3,13,-14,11,1,2.4,"wood"),rod(0,2,9,16,4,1,2,"umber"),
    rod(-3,-1,12,-10,-13,1,2,"umber"),rod(2,0,12,7,-8,0,1.7,"wood"),
    rod(-2,0,21,0,14,28,2.2,"wood"),rod(0,14,28,10,24,30,1.7,"umber"),
    oval(-18,-9,42,15,12,6,"patina"),oval(-19,9,39,14,11,6,"patina"),
    oval(17,6,40,16,17,6,"patina"),oval(6,-8,46,23,15,8,"moss"),
    oval(-21,7,44,13,13,5,"moss"),oval(-16,-11,47,16,10,6,"moss"),
    oval(-14,17,43,11,9,4,"moss"),oval(3,11,44,17,13,6,"moss"),
    oval(20,-7,47,12,10,5,"moss"),oval(20,13,45,13,10,5,"moss"),
    oval(-9,-7,53,17,13,5,"moss"),oval(8,2,51,15,13,5,"moss"),
    oval(-16,5,49,10,8,3,"lime"),oval(15,-8,50,9,7,3,"lime"),
    oval(-6,-8,56,11,9,3,"lime"),oval(-24,8,44,6,5,2,"lime"),
    // 枝に止まるベニコンゴウインコ。垂れた尾と青い初列風切。
    rod(8,21,32,4,22,19,1.2,"red"),rod(9,22,31,7,22,22,1.2,"cobalt"),
    oval(8,22,35,3,3,5,"red"),oval(6,24,34,2,2,3,"gold"),
    rod(6,24,33,5,24,29,1.4,"sky"),oval(9,22,39,3,3,3,"red"),
    oval(11,23,39,1.7,2,1.7,"iv"),oval(13,22,38,1.5,1,2,"charcoal")
  ];

  const ceiba=[
    rod(-1,0,3,1,-3,24,4,"stoneShade"),rod(1,-3,24,-4,-4,42,3,"patina"),
    rod(-2,-4,33,9,0,47,2.5,"stoneShade"),rod(9,0,47,20,2,50,1.8,"umber"),
    rod(-2,-4,39,-18,4,47,2.7,"patina"),rod(0,0,29,-3,16,38,1.7,"stoneShade"),
    rod(0,-2,20,18,-2,1,2.6,"patina"),rod(0,-1,13,16,7,0,2,"stoneShade"),
    rod(0,0,18,-12,10,0,2.5,"stoneShade"),rod(0,-1,18,-12,-10,1,2.4,"patina"),
    rod(0,-1,12,2,16,1,2.4,"sandstoneGray"),taper(0,0,0,18,9,2,1,"patina"),
    oval(-3,16,41,12,10,6,"moss"),oval(-17,6,47,15,12,6,"patina"),
    oval(-18,3,51,13,14,7,"moss"),oval(-5,-7,51,16,11,8,"moss"),
    oval(17,0,51,16,12,6,"moss"),oval(9,5,55,12,13,5,"lime"),
    oval(-7,-10,56,11,10,5,"moss"),oval(-14,8,52,9,7,4,"lime")
  ];

  const figRoots=[
    taper(-5,3,0,20,10,3,.8,"wood"),rod(-4,3,0,-8,1,35,3,"umber"),
    rod(-4,1,0,6,2,31,2.5,"wood"),rod(-6,5,10,-16,15,2,2.6,"umber"),
    rod(-6,1,8,8,12,2,2.3,"wood"),rod(8,12,2,15,19,1,1.7,"umber"),
    rod(-7,0,12,-13,-13,1,2.2,"wood"),rod(4,0,21,19,-3,26,3,"umber"),
    rod(19,-3,26,22,10,31,2.1,"wood"),rod(7,0,25,14,13,34,2,"wood"),
    rod(-5,2,24,-22,0,27,2.1,"wood"),rod(-11,1,31,-16,-7,40,2.6,"umber"),
    rod(-5,4,19,-15,12,27,1.8,"wood"),rod(14,14,32,15,15,17,.8,"patina"),
    rod(15,15,17,13,15,15,.8,"patina"),oval(13,15,17,1.6,1,3,"moss"),
    oval(-17,-8,40,17,12,9,"patina"),oval(1,2,37,20,17,12,"moss"),
    oval(21,3,33,12,17,10,"patina"),oval(22,-3,39,12,11,9,"moss"),
    oval(-15,13,32,14,13,9,"moss"),oval(-22,-5,44,12,11,7,"moss"),
    oval(4,13,43,13,10,10,"moss"),oval(3,-7,48,12,13,9,"lime"),
    oval(-15,-9,48,9,12,7,"lime"),oval(18,-8,43,9,9,6,"moss")
  ];

  const acacia=[
    rod(-10,4,0,-14,6,19,3,"umber"),rod(-14,6,19,-8,7,32,2,"wood"),
    rod(-14,6,20,-26,0,25,1.6,"wood"),rod(-10,7,26,4,15,31,2,"wood"),
    rod(12,-4,0,16,-10,26,2,"wood"),rod(16,-10,24,11,-11,36,2,"umber"),
    rod(16,-10,23,26,-10,31,2,"wood"),rod(15,-9,14,6,2,21,1.4,"wood"),
    oval(-23,2,28,11,12,6,"patina"),oval(-8,8,32,16,14,7,"moss"),
    oval(6,13,32,11,10,5,"moss"),oval(6,1,23,10,11,6,"patina"),
    oval(22,-7,32,12,14,7,"moss"),oval(7,-11,38,15,11,7,"moss"),
    oval(10,-14,43,9,8,4,"lime"),oval(-14,10,37,12,7,4,"lime"),
    oval(19,-4,35,9,8,6,"lime")
  ];

  const lowBank=[
    box(-9,-3,3,18,5,3,"stoneShade"),box(-15,-4,7,9,5,1,"sandstoneGray"),
    box(14,3,3,8,7,3,"patina"),rod(13,-2,0,25,-3,12,2,"wood"),
    rod(16,-3,2,7,-4,17,1.7,"wood"),oval(12,-1,15,10,11,8,"moss"),
    oval(24,-3,13,10,10,8,"patina"),oval(26,-3,18,8,8,5,"moss"),
    oval(3,7,11,11,7,5,"lime"),oval(-8,-9,9,11,7,4,"moss"),
    rod(-24,5,0,-30,5,12,1.4,"moss"),rod(-24,5,0,-20,9,10,1.7,"lime"),
    rod(-23,5,0,-18,0,13,1.6,"moss"),rod(-22,5,0,-12,8,5,1.3,"moss")
  ];

  const streamFig=[
    rod(-18,-5,0,-22,-5,25,2,"umber"),rod(-23,-5,20,-10,-2,37,2,"wood"),
    rod(-15,-4,28,-20,7,34,1.7,"wood"),rod(-6,5,0,-1,7,32,2.5,"wood"),
    rod(-1,7,27,15,9,41,2,"umber"),rod(19,-10,1,22,-8,23,2,"umber"),
    oval(-20,5,33,15,15,12,"patina"),oval(-12,-9,39,15,14,10,"moss"),
    oval(0,5,35,15,15,14,"moss"),oval(14,10,42,17,14,10,"moss"),
    oval(20,-10,26,14,17,12,"patina"),oval(21,-7,32,12,12,11,"moss"),
    oval(4,7,49,13,12,7,"lime"),oval(-22,4,39,8,10,9,"moss")
  ];
  const smallAvocado=[
    rod(-3,0,0,-3,-3,19,2.7,"wood"),rod(-2,0,12,10,4,23,2,"umber"),
    rod(-3,0,16,-13,3,25,1.8,"wood"),oval(-9,1,24,15,16,12,"patina"),
    oval(9,4,22,13,12,11,"moss"),oval(-5,-5,36,14,12,12,"moss"),
    oval(-16,4,31,10,10,8,"moss"),oval(1,-2,42,10,10,9,"lime")
  ];
  const redPerch=[
    rod(1,-7,0,-5,-3,13,4,"umber"),rod(-5,-3,13,-16,0,23,3,"wood"),
    rod(-13,0,20,-22,-5,27,1.6,"umber"),rod(-9,0,18,18,8,23,2,"wood"),
    rod(5,5,21,9,12,20,1.6,"umber"),rod(16,7,23,25,6,30,1.6,"wood"),
    oval(-23,-6,28,11,10,6,"moss"),oval(-22,-5,32,8,7,4,"lime"),
    oval(25,7,31,8,8,5,"moss"),rod(2,2,0,12,-8,2,1.8,"umber"),
    rod(0,1,0,-15,10,1,2.5,"wood"),oval(4,4,3,9,6,4,"patina"),
    rod(9,11,22,3,13,7,1.3,"red"),rod(10,12,22,6,14,10,1.3,"cobalt"),
    oval(10,12,26,4,4,6,"red"),oval(8,15,26,3,2,4,"gold"),
    rod(7,15,24,6,15,19,2,"sky"),oval(10,12,31,3.6,3.8,4,"red"),
    oval(8,14,31,2.4,2.3,2.5,"iv"),oval(6,14,30,2.3,2.2,2.6,"charcoal"),
    oval(9,16,32,1,1,.8,"ink")
  ];

  const leaves=[
    rod(-8,0,0,-15,-2,24,1.7,"moss"),rod(-8,1,0,-21,8,17,2,"moss"),
    rod(-8,1,0,-21,-9,12,1.8,"lime"),rod(-8,2,0,2,12,15,2,"moss"),
    rod(-8,2,0,-4,-1,27,1.8,"lime"),rod(-7,2,2,8,-7,21,2,"moss"),
    rod(12,4,0,17,12,16,1.8,"lime"),rod(12,4,0,24,5,13,2,"moss"),
    rod(12,4,0,11,0,18,1.7,"moss"),oval(-10,-1,5,11,6,5,"patina"),
    oval(3,-3,5,11,6,6,"moss"),oval(15,7,4,8,4,4,"moss"),
    rod(-7,1,9,-10,2,17,1.3,"red"),rod(14,4,9,17,6,12,1.4,"sun")
  ];
  const bromeliad=[
    rod(-11,-2,1,-17,0,15,1.7,"moss"),rod(-10,-2,1,-10,3,22,2,"lime"),
    rod(-11,-2,1,-4,-5,16,2.1,"moss"),rod(-11,-2,1,-20,-11,10,2,"moss"),
    rod(-10,-2,2,-4,4,9,1.9,"lime"),rod(8,6,0,15,7,12,1.9,"moss"),
    rod(10,4,0,4,8,11,1.7,"moss"),rod(8,6,0,12,-4,13,1.8,"lime"),
    rod(-9,-1,8,-8,-2,17,2,"red"),oval(7,4,11,2,2,4,"sun"),
    oval(0,-9,6,9,7,5,"patina"),oval(-19,5,4,6,6,4,"moss")
  ];
  const rubble=[
    box(-10,1,4,8,7,4,"patina",2),box(-13,0,9,6,5,1,"sandstoneGray"),
    box(0,-5,5,6,5,5,"sandstoneGray",1),box(0,-3,11,4,5,1,"moss"),
    box(10,3,3,6,6,3,"stoneShade"),oval(14,6,5,5,5,3,"moss"),
    oval(-6,-4,9,5,4,2,"moss")
  ];
  const broadLeaf=[
    rod(4,3,0,3,0,13,2,"wood"),rod(3,3,2,-7,7,14,1.8,"moss"),
    rod(-7,7,14,-18,12,16,2.9,"moss"),rod(4,4,4,13,6,18,2.7,"lime"),
    rod(13,6,18,21,6,20,2.6,"lime"),rod(4,3,0,9,-6,24,2.6,"moss"),
    rod(4,2,0,-6,-7,22,2,"moss"),rod(-6,-7,22,-13,-8,25,2.3,"lime"),
    oval(3,1,4,12,11,6,"patina"),oval(-10,1,5,10,6,4,"moss"),
    oval(-6,6,6,6,6,4,"lime")
  ];


  // 大階段の後ろの林。倒れかけた木の間から球戯場へ小道が抜ける。
  const eastFork=[
    taper(-4,4,0,16,7,2,.9,"umber"),rod(-4,4,9,-8,3,25,3,"wood"),
    rod(-6,5,12,-19,14,1,2.2,"wood"),rod(-4,4,7,5,-9,1,2.6,"umber"),
    rod(-8,3,22,-23,8,34,2.3,"umber"),rod(-8,3,22,7,-1,42,3,"wood"),
    rod(2,0,32,21,8,39,2.1,"wood"),rod(-5,1,23,1,18,33,1.8,"umber"),
    rod(-22,8,33,-26,13,42,1.6,"patina"),rod(5,-1,34,12,-12,42,2,"wood"),
    oval(13,-11,40,15,18,7,"deepTeal"),oval(-13,-2,38,19,13,10,"patina"),
    oval(19,8,39,14,13,7,"patina"),oval(-2,18,34,13,11,5,"moss"),
    oval(-23,12,42,11,12,6,"moss"),oval(2,-7,45,22,18,8,"moss"),
    oval(21,1,44,13,10,6,"moss"),oval(-13,6,46,15,12,8,"moss"),
    oval(4,9,46,13,16,7,"moss"),oval(-10,9,51,12,9,4,"lime"),
    oval(7,-11,51,11,9,4,"lime"),oval(-25,13,45,6,8,3,"lime"),
    rod(19,16,38,18,16,28,1,"patina"),rod(18,16,28,15,16,24,1,"moss"),
    oval(16,16,25,2,2,3,"moss")
  ];
  const splitStump=[
    rod(0,0,2,1,0,14,4,"umber"),rod(0,0,6,-16,-12,11,3,"wood"),
    rod(-16,-12,11,-23,-16,20,2,"umber"),rod(2,0,3,-9,14,1,2,"wood"),
    rod(1,0,10,12,4,19,3,"wood"),rod(12,4,19,17,13,31,2,"wood"),
    rod(9,3,14,25,0,23,2.3,"umber"),rod(2,0,4,16,-7,1,2,"umber"),
    oval(-18,-12,20,14,14,9,"patina"),oval(-13,-14,25,14,12,7,"moss"),
    oval(17,13,31,16,15,7,"moss"),oval(23,-4,24,11,11,8,"patina"),
    oval(16,-3,27,12,13,7,"moss"),oval(7,14,32,12,10,7,"lime"),
    oval(-8,7,10,16,10,7,"moss"),oval(-19,3,12,12,11,9,"moss"),
    oval(-15,8,17,8,7,5,"lime")
  ];
  const easternSapling=[
    rod(-6,2,0,-8,-4,20,1.6,"wood"),rod(-7,-3,14,-20,0,23,1.4,"umber"),
    rod(-8,-4,19,1,-6,26,1.5,"wood"),rod(-8,-4,19,-12,-2,33,1.5,"umber"),
    oval(-19,-1,26,11,9,6,"patina"),oval(1,-4,27,12,8,7,"moss"),
    oval(-10,-1,34,12,10,8,"moss"),oval(-10,2,39,7,6,5,"lime"),
    rod(10,2,0,14,6,14,1.8,"wood"),rod(14,6,14,24,10,22,1,"wood"),
    oval(16,5,19,12,14,8,"moss"),oval(23,11,24,8,8,6,"lime"),
    oval(-17,9,5,11,8,6,"patina"),oval(-8,9,7,10,6,6,"moss")
  ];
  const windfall=[
    rod(-23,1,4,3,-2,4,4.2,"umber"),rod(-16,-1,4,-22,3,13,2.2,"wood"),
    rod(-22,3,12,-30,2,18,1.4,"umber"),rod(-8,0,5,-2,-1,15,2.5,"wood"),
    rod(-7,-3,6,3,-2,6,2.1,"moss"),rod(-23,0,4,-22,-10,9,1.6,"patina"),
    oval(4,-2,4,2,4,4,"tan"),oval(-21,4,9,9,8,4,"moss"),
    oval(-13,8,8,8,5,4,"lime"),box(18,5,2,6,4,2,"patina"),
    oval(17,5,5,8,4,3,"moss")
  ];

  // 西の見学路の曲がり角。枝を低く広げる木と、倒木を越えて伸びる若木。
  const clearingTree=[
    rod(-4,1,0,0,3,19,3.5,"umber"),rod(-1,3,16,5,6,30,3,"wood"),
    rod(5,6,27,21,3,33,1.8,"umber"),rod(5,6,27,8,15,39,2,"wood"),
    rod(-1,1,15,-16,-8,28,2.5,"wood"),rod(-10,-3,22,-19,3,36,2,"wood"),
    rod(-14,0,28,-3,-1,39,1.6,"umber"),rod(-4,1,8,-18,0,1,2,"wood"),
    rod(-1,3,5,4,11,1,1.6,"wood"),rod(-2,1,4,11,-8,1,1.6,"umber"),
    oval(-16,-4,30,15,14,8,"deepTeal"),oval(17,7,35,16,14,7,"patina"),
    oval(7,-2,38,21,16,10,"moss"),oval(-18,6,37,16,13,8,"moss"),
    oval(-10,-10,39,15,13,10,"moss"),oval(16,14,39,12,9,6,"moss"),
    oval(10,5,45,14,15,7,"lime"),oval(-10,-4,46,12,11,8,"moss"),
    oval(-16,5,42,11,9,6,"lime")
  ];
  const fernLog=[
    rod(-25,-8,1,7,-5,6,3.6,"umber"),rod(-24,-7,4,-8,-4,6,2,"moss"),
    rod(4,-6,5,21,1,13,2,"wood"),rod(11,-2,9,8,1,22,2,"wood"),
    oval(8,-1,25,12,9,7,"moss"),oval(19,1,16,12,9,6,"patina"),
    oval(21,3,20,10,9,5,"lime"),oval(-15,5,7,16,7,5,"patina"),
    oval(-24,7,11,10,9,5,"moss"),rod(-6,5,1,0,4,13,1.8,"moss"),
    rod(-6,5,1,4,14,7,2,"lime"),rod(-6,5,2,-12,2,17,2,"moss"),
    rod(-6,5,8,-5,7,16,1.5,"sun")
  ];

  // 北西の斜面では太い板根と細い幹が重なり、間に緑の濃い低木が入る。
  const basinFig=[
    taper(-2,0,0,18,9,3,1.5,"umber"),rod(-2,0,2,4,-6,28,4,"wood"),
    rod(2,-3,24,-15,-9,41,3,"wood"),rod(-4,-6,32,-18,7,38,2,"umber"),
    rod(4,-6,25,20,-1,39,2.6,"wood"),rod(8,-4,30,1,12,44,2,"umber"),
    rod(0,1,12,-12,15,0,2.7,"wood"),rod(-3,0,10,-24,-1,1,3,"umber"),
    rod(0,1,9,11,10,0,2.7,"wood"),rod(3,-2,19,18,-8,0,2.8,"umber"),
    oval(-19,-9,40,14,12,7,"patina"),oval(10,-6,40,23,14,9,"deepTeal"),
    oval(-17,7,39,17,14,7,"patina"),oval(21,0,44,13,12,8,"moss"),
    oval(7,11,46,17,15,8,"moss"),oval(-14,-6,47,18,16,9,"moss"),
    oval(-16,11,45,14,14,9,"moss"),oval(1,-7,51,18,15,8,"moss"),
    oval(-13,6,53,10,10,4,"lime"),oval(13,10,52,10,9,5,"lime"),
    oval(-1,-12,57,14,10,4,"lime"),oval(11,-5,55,10,10,5,"moss"),
    oval(-17,1,10,12,9,6,"moss"),oval(-21,7,8,8,9,6,"patina")
  ];
  const leafThicket=[
    rod(-15,3,0,-10,-2,21,1.7,"umber"),rod(10,1,0,14,4,15,2.2,"wood"),
    oval(-20,-6,16,14,13,10,"deepTeal"),oval(-10,2,23,14,14,12,"moss"),
    oval(0,-10,17,13,14,12,"patina"),oval(10,7,16,17,13,11,"moss"),
    oval(22,0,15,12,10,7,"patina"),oval(15,3,21,11,9,5,"lime"),
    oval(-16,-4,26,10,10,8,"lime"),oval(-21,9,11,12,11,8,"moss"),
    oval(9,-8,22,11,9,5,"moss"),oval(15,-12,21,7,8,4,"moss"),
    rod(1,9,1,5,18,19,2,"moss"),rod(0,9,2,-8,15,19,2,"lime"),
    rod(1,9,5,-1,14,15,1.5,"red")
  ];
  const slopingGrove=[
    rod(-18,-1,0,-21,3,17,2.8,"umber"),rod(-21,3,17,-15,2,26,2,"wood"),
    rod(-20,4,16,-26,12,24,1.8,"wood"),rod(3,0,0,-1,-1,36,2.4,"wood"),
    rod(0,1,25,12,-6,33,1.8,"umber"),rod(1,0,20,-12,8,32,1.5,"umber"),
    rod(19,0,0,24,2,20,2,"umber"),rod(21,2,14,15,7,22,1.7,"wood"),
    oval(-23,8,26,11,11,8,"moss"),oval(-15,-4,25,14,11,10,"patina"),
    oval(19,2,23,15,14,10,"moss"),oval(15,-8,35,16,14,10,"patina"),
    oval(0,1,37,17,14,12,"moss"),oval(3,-1,46,11,9,8,"lime"),
    oval(-12,7,34,11,15,8,"moss"),oval(22,4,32,10,8,6,"lime"),
    oval(16,-11,39,11,11,7,"moss"),oval(-22,2,7,10,10,6,"patina")
  ];
  const ravineBough=[
    rod(-15,-6,0,-12,-5,20,3.3,"wood"),rod(-12,-5,20,0,-2,30,2.8,"umber"),
    rod(-9,-3,23,-17,10,32,2.1,"wood"),rod(-1,-2,30,16,-3,33,2.5,"wood"),
    rod(12,-3,32,23,6,36,1.7,"umber"),rod(-12,-6,12,-24,-5,15,1.5,"umber"),
    rod(-14,-2,8,0,11,1,2.2,"umber"),rod(-12,-5,14,-4,-15,1,2.1,"wood"),
    oval(-22,7,34,12,12,8,"moss"),oval(0,4,31,17,13,8,"patina"),
    oval(18,4,36,16,12,7,"moss"),oval(4,-7,38,19,18,7,"moss"),
    oval(14,8,40,11,10,6,"lime"),oval(-3,-6,44,14,9,5,"moss"),
    oval(-24,-6,16,10,11,6,"moss"),oval(-22,-7,21,7,6,4,"lime"),
    oval(-13,-1,41,9,12,5,"moss")
  ];
  const valleyCrown=[
    rod(0,0,0,4,0,18,4,"umber"),rod(3,0,13,14,-4,30,2,"wood"),
    rod(2,0,15,-13,3,25,2.8,"wood"),rod(-10,3,22,-7,11,36,2.6,"umber"),
    rod(0,0,13,1,-15,30,2,"wood"),oval(3,-11,31,19,18,10,"patina"),
    oval(17,1,30,17,16,10,"moss"),oval(-16,3,28,18,17,9,"deepTeal"),
    oval(-12,13,36,17,14,9,"moss"),oval(-1,-4,40,19,15,10,"moss"),
    oval(18,-9,40,14,11,8,"moss"),oval(-15,3,44,12,11,9,"moss"),
    oval(4,4,47,14,10,7,"lime"),oval(-19,13,44,10,9,5,"lime")
  ];
  const bentTrunk=[
    rod(-3,-5,1,-12,-5,29,3,"umber"),rod(-11,-4,26,-4,2,44,2.4,"wood"),
    rod(-10,-5,23,10,2,32,2.3,"wood"),rod(8,1,32,20,7,30,1.8,"umber"),
    rod(-8,-5,19,-21,0,27,2.8,"wood"),rod(-3,-5,9,10,-5,1,2.5,"umber"),
    oval(-15,-5,38,17,16,10,"patina"),oval(17,1,31,16,16,9,"patina"),
    oval(18,5,36,13,14,7,"moss"),oval(6,-5,39,15,15,11,"moss"),
    oval(-22,0,31,12,12,9,"moss"),oval(-10,5,45,14,12,12,"moss"),
    oval(-1,4,50,11,11,10,"lime"),oval(-18,-7,44,8,12,8,"moss"),
    oval(16,-7,40,11,10,6,"lime")
  ];
  const liana=[
    rod(-15,-3,0,-19,6,19,2,"wood"),rod(-19,6,19,-8,8,31,2,"umber"),
    rod(13,6,1,17,2,26,3,"wood"),rod(16,3,14,21,-7,27,1.9,"wood"),
    rod(-16,7,24,1,8,21,1.6,"patina"),rod(1,8,21,11,8,25,1.5,"patina"),
    rod(10,8,25,12,12,18,1.5,"moss"),oval(-14,9,32,14,13,9,"moss"),
    oval(-22,1,23,12,15,8,"patina"),oval(-5,5,30,14,9,7,"moss"),
    oval(16,-1,30,15,13,9,"moss"),oval(22,-8,35,9,12,8,"lime"),
    oval(16,12,25,11,10,9,"patina"),oval(6,12,19,9,9,6,"moss"),
    oval(0,1,6,14,11,5,"moss"),oval(-8,1,36,8,10,7,"lime")
  ];

  const fort=hieroglyphicStairway();
  registerRegionalField(withJapanFortEntrance({
    country:"latam",id:31,key:"copan",place:"ホンジュラス",
    name:"コパンの象形文字の階段と球戯場",
    site:"コパン・ルイナスのマヤ遺跡公園、象形文字の階段の広場",
    landmark:"第26号建造物の象形文字の階段",
    description:"石段の一段一段に、だれがいつ王になったのか、マヤの人々が文字で刻んだよ。球戯場の両側に並ぶのは、コンゴウインコの頭をかたどった石。木の枝にも赤いインコがいるよ。",
    sources:[
      ["ホンジュラス人類学歴史研究所｜第26号建造物と浮彫","https://ihah.hn/parque-arqueologico-copan/"],
      ["ユネスコ｜コパンの王の石碑と大階段","https://artsandculture.google.com/story/sitio-maya-de-cop%C3%A1n-honduras-unesco/VQVxlz4CRiGTRQ?hl=es-419"],
      ["ゲティ保存研究所・IHAH｜配置図、階段の測量、緑色凝灰岩","https://media.getty.edu/Text/07302ff4-8e58-56ba-958c-bd70aad1d42b.pdf"],
      ["Yaxkin｜広場・大階段と球戯場の方位実測表","https://tzibalnaah.unah.edu.hn/bitstream/handle/123456789/12653/Ryaxkin1976-03.pdf?isAllowed=y&sequence=2"],
      ["ホンジュラス国立自治大学『Ciencias Espaciales』｜第11号建造物の北階段","https://camjol.info/index.php/CE/article/download/2557/2310/8479"],
      ["ハーバード大学ピーボディー博物館｜広場とアクロポリスの境","https://peabody.harvard.edu/tunnel-conservation-plan-2020"],
      ["コパン遺跡配置図｜東西の中庭とコパン川旧流路","https://eugeniaenah.wordpress.com/wp-content/uploads/2013/11/copan.pdf"],
      ["Maya Ruins｜南北の祭祀軸と広場のつながり","https://mayaruins.com/copan/copan_map.html"],
      ["『Manual de los Monumentos de Copán』｜石碑M・Nと双頭の祭壇","https://www.famsi.org/research/copan/monuments/CopanMonumentManualPart6.pdf"],
      ["Maya Ruins｜大階段中央の王像と両袖の石彫","https://mayaruins.com/copan/a1_1138.html"],
      ["Maya Ruins｜第11号建造物の通廊と東麓の頭部","https://mayaruins.com/copan/a1_1150.html"],
      ["FLAAR Mesoamérica｜球戯場の斜壁と鳥頭の写真","https://flaar-mesoamerica.org/wp-content/uploads/2023/12/Copan-maya-ballcourt-architecture-Scarlet-macaw-logo-goalstones-photos-forweb-2023-10-04-NH.pdf"],
      ["メキシコ国立自治大学｜球戯場の標石と彫刻の分布","https://tesiunamdocumentos.dgb.unam.mx/ppt1997/0118936/0118936.pdf"],
      ["Maya Ruins｜東棟の翼の浮彫と両斜面の標石","https://mayaruins.com/copan/a1_1079.html"],
      ["Pablo R. Bedrossian｜見学路とグアナカステの大木","https://pablobedrossian.com/2017/02/11/como-visitar-las-ruinas-mayas-de-copan-por-pablo-r-bedrossian/"],
      ["El Heraldo｜アクロポリスのセイバと園内の鳥","https://www.elheraldo.hn/tierraadentro/parque-arqueologico-de-copan-testigo-de-la-grandeza-de-los-mayas-MDEH865595"],
      ["Macaw Mountain｜コパンのベニコンゴウインコ","https://www.macawmountain.org/sobre-nosotros/"],
      ["Un Mundo Por Recorrer｜木に止まる赤いインコと石の標識","https://unmundoporrecorrer.wordpress.com/2014/03/07/las-ruinas-mayas-de-copan/"],
      ["Mi Cámara｜階段西面、球戯場の南北位置と彫刻","https://micamara.es/sitio-arqueologico-de-copan/"]
    ],
    terrain,fort,fortScale,
    build(art,{renderer,model,sceneryFrame}){
      const ground=terrain.build(renderer,art.camera);
      const scene=createFieldScenery(ground,sceneryFrame,terrain.color,art.camera.pitch);
      const place=(name,parts,u,v,size,angle=0)=>{
        model(name,parts);
        scene.place(name,u,v,size,heading+angle);
      };
      const atCourt=(name,parts,q,t,size,angle=0)=>place(name,parts,...court(q,t),size,skew+angle);
      atCourt("東棟の鳥の浮彫",birdHouse,-132,39,1.48);
      atCourt("西棟の通路",westRoom,134,37,1.29,180);
      atCourt("西棟南端",westEnd,133,-52,1.24,180);
      atCourt("東棟南端の腰壁",eastWall,-128,-61,1.14);
      atCourt("東斜面・南の頭像",macawHead("stoneShade","patina"),-105,-113,1.03);
      atCourt("東斜面・中央の頭像",macawHead("tan","stoneShade"),-105,0,1.21);
      atCourt("東斜面・北の頭像",macawHead("patina","stoneShade"),-105,113,1.12);
      atCourt("西斜面・南の頭像",macawHead("patina","sandstoneGray"),105,-113,.99,180);
      atCourt("西斜面・中央の頭像",macawHead("stoneShade","tan"),105,0,1.16,180);
      atCourt("西斜面・北の頭像",macawHead("sandstoneGray","patina"),105,113,1.08,180);
      atCourt("第4号建造物の頂部",brokenDais,35,316,1.1);
      place("第11号建造物の東廊",lintelEast,405,-356,1.26,90);
      place("第11号建造物の西廊",lintelWest,525,-356,1.34,90);
      place("石碑N",stelaN,466,-218,1.25,90);
      place("東麓のパワトゥンの頭",cornerHead,304,-219,1.17,73);

      place("グアナカステ",guanacaste,826,-320,2.65,-13);
      place("セイバ",ceiba,619,-382,1.72,4);
      place("北の板根",figRoots,692,457,2.05,39);
      place("林縁の双幹",acacia,875,398,1.86,-27);
      place("倒木のベニコンゴウインコ",redPerch,626,541,1.66,8);
      place("斜面の常緑樹",streamFig,946,-529,2.54,-34);
      place("広場西の若木",smallAvocado,978,-309,1.84,-18);
      place("草に埋まる西の石組",lowBank,538,383,1.15,64);
      place("第11号建造物の礫",rubble,620,-213,1.11,77);

      place("階段裏の二股の大木",eastFork,-111,174,2.36,21);
      place("東のひこばえ",splitStump,-185,78,2.34,-21);
      place("東の二本の若木",easternSapling,-47,333,1.72,15);
      place("落枝の苔",windfall,-67,116,1.2,-23);
      place("林床の花穂",leaves,62,-228,1.24,113);
      place("張り出す木陰",clearingTree,1150,-177,2.21,12);
      place("林道脇のシダ",fernLog,1050,-231,1.76,74);
      place("大木の下の赤い花",bromeliad,926,-244,1.26,-32);
      place("北西の板根の森",basinFig,1294,547,2.68,17);
      place("広場寄りの林床",leafThicket,840,603,1.97,14);
      place("林を抜ける道の新芽",broadLeaf,682,547,1.33,-20);
      place("斜面の三本の木",slopingGrove,1005,515,2.21,83);
      place("谷へ伸びる横枝",ravineBough,1142,254,1.8,53);
      place("西の森の樹冠",valleyCrown,1277,258,2.84,41);
      place("西の林道の曲がり木",bentTrunk,1350,134,2.23,-37);
      place("木から垂れるつる",liana,1082,141,1.31,-17);

      const pyramid=renderer.sculpt(fort.join(";"),1,1,{radius:54,height:55});
      const frame=document.createElement("canvas");
      renderer.drawStack(frame,pyramid,heading);
      return {...scene,terrain:ground,name:this.name,description:this.description,
        drawEnemyFort(ctx,x,y,scale){
          let sprite=frame;
          if(ctx.fortCut){
            sprite=document.createElement("canvas");
            renderer.drawStack(sprite,pyramid,heading,{removeBottom:Math.floor(pyramid.count*ctx.fortCut.progress)});
            ctx.fortCut.stamped=true;
          }
          const size=scale*fortScale;
          ctx.drawImage(sprite,Math.round(x-pyramid.frameHalf*size),Math.round(y-pyramid.floor*size),
            Math.round(sprite.width*size),Math.round(sprite.height*size));
        }
      };
    }
  },landing*fortScale));
})();
