"use strict";

(() => {
  const {box, oval, rod, taper} = fieldShapes;
  const heading = battleArt.camera.heading, fortScale = 1.86;
  const {noise, hash} = createFieldTerrainGrid(1);
  const clamp = x => Math.max(0, Math.min(1, x));
  const ease = x => { x=clamp(x); return x*x*(3-2*x); };
  const {abs, sin, cos, max, min, floor} = Math;

  // パレスティナの未舗装路から農園の庭、喫茶と精製場へ道が分かれる。
  const via = v => 868-.32*v+87*sin((v+44)/156);
  const garden = u => 46*sin((u-480)/109)*ease((u-110)/125);
  const terrace = v => 170+48*sin((v+5)/82);
  const millPath = v => 395+31*sin((v+95)/68);
  const descent = v => 338+72*sin((v-308)/117)+.20*(v-392);
  const fincaLane = u => -133-25*sin((u-900)/131);
  const pullout = [via(357)+57,357];
  const colors = {
    meadow:"#a6bc66", clover:"#94ae59", sprout:"#b5c773", turf:"#86a754", sward:"#869d48",
    grass:"#71954a", bracken:"#588244", leaf:"#467943", grove:"#315d42", hollow:"#274c3c",
    cherry:"#bd4733", fruit:"#e77439", blossom:"#e1d981", earth:"#946133", ridge:"#906f40",
    loam:"#ae7143", ochre:"#cb9059", sand:"#dca769", dust:"#e9bf84", gravel:"#bd8653",
    brick:"#c4764d", tile:"#da8c62", mortar:"#a96147", clay:"#bb754b", cobble:"#ddba8f",
    shade:"#567252", slab:"#e0b888", joints:"#b28a65"
  };
  const walkableMaterials = new Set(["meadow","clover","sprout","turf","sward","grass",
    "ochre","sand","dust","gravel","loam","ridge","brick","tile","mortar","clay","cobble","earth","slab","joints"]);

  function sample(u,v) {
    const moss = noise(u/81+23,v/64), tufts = noise(u/18,v/13+7);
    const grain = hash(floor(u/3.5),floor(v/3.5));
    const road = u-via(v), slip = v-garden(u);
    const fore = v-285-46*sin((u+52)/105)-28*cos(u/53)-114*ease((257-u)/168);
    const rear = -v-260-132*ease((291-abs(u-431))/152)-32*sin(u/75);
    const east = u-1035-52*cos((v+100)/76);
    const grove = u<-65 ? (-65-u)*.18 : 0;
    const pull = ((u-pullout[0])*.78+(v-pullout[1])*.63)**2/44**2+
      ((v-pullout[1])*.78-(u-pullout[0])*.63)**2/70**2;
    // 尾根の奥で登り、手前は谷へ下る。両斜面の起伏から別々に植え筋を引く。
    let z=0, branch=0, across=0, along=0;
    if (rear>0) {
      z=min(74,rear*(.215+.058*cos(u/108))+(moss-.5)*13*ease(rear/46));
      branch=1; across=rear+(moss-.5)*20+15*sin((u+rear*.18)/56);
      along=u+.07*v+13*sin(v/68);
    } else if (fore>0) {
      z=-min(76,fore*(.196+.063*sin(u/138))+(moss-.5)*22*ease(fore/72));
      branch=2; across=fore*(.98+.13*cos(u/192))+(moss-.5)*26+12*cos((u+fore*.24)/49);
      along=u+sin(v/91)*25;
    } else if (east>0 && v>-283) {
      z=min(36,east*.16)*ease((v+283)/95)*ease((abs(v+77)-182)/95)*ease(min(-fore,-rear)/137);
      branch=3; across=east+64*cos((v+120)/123)+moss*24;
      along=v-28*sin(u/89);
    }
    if (grove) z=max(z,min(48,grove));
    if (u>981 && u<1212 && v>-315 && v<-110)
      z*=ease(max(abs(u-1094)-69,abs(v+222)-50)/38);
    const crown = min(1,max(0,(abs(v)-107)/144));
    const green = .55*moss+.28*tufts+.17*grain-.23*crown+.06*sin(u/39+v/76);
    let material = green>.685 ? "sprout" : green>.5 ? "meadow" : green>.31 ? "clover"
      : green>.14 ? "turf" : "sward";
    // 畑は裸土、葉の張り出し、赤くなった実を同じ等高線上に積み分ける。
    if (branch && pull>1.45 && (branch!==3 || v>40 || v<-288) && abs(road)>54) {
      const edge = branch===1 ? rear : branch===2 ? fore : east;
      const spacing = branch===1 ? 37 : branch===2 ? 45 : 34;
      const a = across/spacing, f = a-floor(a);
      const swell = noise(along/23+24,floor(a)*6+branch);
      const bed = min(f,1-f)*spacing+4*tufts-5*swell;
      const margin = branch===2 ? abs(u-descent(v))-12 : branch===1 ? abs(u-591-56*cos(v/84))-13 : 54;
      const woods = (branch===2 && u<181+44*sin(v/82)) || (branch===1 && u<211+34*cos(v/109)) || edge>493;
      if (woods) {
        material = green>.32 ? "leaf" : green>.17 ? "grove" : "shade";
        z+=tufts*4;
      } else if (margin<2 && edge>3) {
        material = margin<-5 ? (tufts>.68 ? "sand" : "ochre") : "ridge";
      } else if (edge>5 && bed<13 && margin>5) {
        const canopy=clamp((15-bed)/13)*(.7+.3*swell)*ease((abs(road)-54)/26)*ease((edge-5)/18);
        z+=canopy*(branch===2 ? 8 : 6);
        material=bed>10 ? "hollow" : bed>6 ? "grove" : swell+tufts>1.31 ? "grass" : tufts<.28 ? "grove" : "leaf";
        if (bed<7 && grain>.9 && swell>.46) material=grain>.97 ? "fruit" : "cherry";
      } else if (edge>5) material = tufts>.68 ? "sward" : moss>.58 ? "ridge" : "bracken";
    }
    // 待避所は畝の高さまで均して四輪を同一面に載せる。
    if (pull<5) z*=ease((pull-1.45)/3.55);
    // 進入路の砂利と二条のわだち。カーブでは車幅を路面の法線方向に合わせる。
    const width = Math.hypot(1,-.32+.558*cos((v+44)/156));
    const lane = abs(road)/width;
    const drive = u>122 && u<via(v)+2 ? abs(slip) : 1000;
    const side = u>via(v)-2 ? abs(v-fincaLane(u)) : 1000;
    const roadEdge = min(lane-34,drive-36,side-18);
    if (roadEdge<9+tufts*6 || pull<1.16) {
      const rut = min(abs(lane-17),abs(drive-16));
      material = roadEdge>3+tufts*3 && pull>1 ? (tufts>.45 ? "grass" : "ridge")
        : roadEdge>0 && pull>1 ? "loam"
        : rut<3+2*tufts ? (grain>.28 ? "gravel" : "ochre")
        : roadEdge< -28 && moss>.60 ? "ochre" : tufts+grain*.26> .90 ? "dust" : grain<.11 ? "ochre" : "sand";
    }
    // 左手の喫茶へ続く庭と、反対側にある荷受け場の踏み固めた土。
    const mill = max(abs(u-437)-160,abs(v+282)-72);
    const turn = (v>=-254 && v<garden(u)) ? abs(u-millPath(v)) : 600;
    if (mill<12 || turn<19) material=mill>3 && turn>14 ? "ridge" :
      (moss+grain*.18>.66 ? "cobble" : tufts>.62 ? "gravel" : "ochre");
    const guest = max(abs(u-60)-63,abs(v-326)-57);
    const tea = min(v>2 && v<327 ? abs(u-terrace(v)) : 700,u>=61 && u<=140 ? abs(v-325) : 700);
    if (tea<13 || guest<9) {
      material = tea>10 && guest>6 ? "clay" : grain>.8 ? "dust" : "cobble";
    }
    const foot = abs(u-descent(v));
    if (v>=193 && v<492 && foot<13) material=foot>10 ? "ridge" : tufts>.48 ? "sand" : "ochre";
    if (v>garden(u)+31 && v<193 && abs(u-(descent(193)-.38*(193-v)))<12) material=grain>.77 ? "ochre" : "sand";
    // 曲線の進入路だけは中央に草を残した二列の敷板で、外の土道に合流する。
    if (u>132 && u<via(v)-43 && abs(slip)<32) {
      const track=abs(slip)/Math.hypot(1,.422*cos((u-480)/109));
      material = track<8 ? (tufts>.6 ? "meadow" : "clover") :
        track<23 ? ((u+slip*.32*cos((u-480)/109)+30)%14<3 ? "joints" : grain>.82 ? "cobble" : "slab")
        : track<27 ? "gravel" : "ochre";
    }
    if (u>-33 && u<143 && abs(v)<73-.23*(u-59)) {
      const joint=floor((v+90)/13);
      material = u<70 ? "clay" : (u+joint%2*10+51)%21<2.9 || (v+130)%13<2 ? "mortar" :
        grain>.65 ? "tile" : "brick";
    }
    return {z,material};
  }
  const terrain = {
    base:"land", color:colors.grass, floorColor:colors.grass, colors, walkableMaterials,
    features:[], sample, isWater:()=>false,
    build(renderer,camera) {
      // 実の色は樹冠の一段だけ。畝の下へは暗い葉と土の色を引き継ぐ。
      const grid=createFieldTerrainGrid(376,3.5), {width,half,area,cell}=grid;
      const palette={}, names=[], top=new Uint8Array(area), heights=new Uint8Array(area);
      const wall=new Uint8Array(area), origin=24;
      for (const [key,hex] of Object.entries(colors)) {
        const rgb=parseInt(hex.slice(1),16);
        const ramp=[.73,.83,.92,1,1.08,1.17,1.25].map(k=>
          [rgb>>16,(rgb>>8)&255,rgb&255].reduce((n,x)=>(n<<8)+min(255,Math.round(x*k)),0));
        palette[key]=grid.ramp(...ramp);
        names[palette[key]+3]=key;
      }
      let high=origin;
      for (let row=0;row<width;row++) for (let col=0;col<width;col++) {
        const i=row*width+col;
        const {z,material}=sample(500+(row-half)*cell,(half-col)*cell);
        heights[i]=origin+Math.round(z/cell);
        high=max(high,heights[i]);
        top[i]=palette[material]+3;
        wall[i]=(material==="cherry" || material==="fruit" ? palette.leaf : palette[material])+1;
      }
      const flat={...renderer,drawStack:(c,s,a,o)=>renderer.drawStack(c,s,a,{...o,surface:true})};
      const ground=bakeFieldTerrain(flat,camera,grid,origin,heights,top,high,(_r,_c,i,h)=>
        h<heights[i]-2 ? palette.earth+1 : wall[i]);
      ground.materialAt=(u,v)=>names[top[(half+Math.round((u-500)/cell))*width+half-Math.round(v/cell)]];
      return ground;
    }
  };


  // 傾斜地の主屋。低い庭に開く戸を原点に合わせ、その左に回廊下の客席が続く。
  function casa() {
    const p = [
      box(-6,-3,1,24,19,1,"wood"),box(7,-4,9,15,16,7.5,"iv"),
      box(7,-4,3,15.2,16.4,2.2,"redTile"),box(20,-1,8,9,14,8,"sandstoneGray"),
      box(0,13,8,7,1,8,"red"),box(0,14,7,5.7,.75,7,"ink"),
      box(0,14,14.5,7,1,.75,"umber"),
      box(-18,-14,9,10,6,7,"iv"),box(-18,-7,9,10,1,5,"deepTeal"),
      box(-16,-2,6,8,3,2,"tea"),box(-17,8,5,4,3,1,"tan"),
      box(-17,8,3,1,1,2,"wood"),box(-22,9,4,1,2,3,"clay"),
      box(-11,9,4,1,2,3,"clay"),box(-19,15,3.5,10,1,1,"redTile")
    ];
    for (const x of [-29,-8,8]) p.push(box(x,15,8,1,1,8,"iv"),box(x,15,3,1.2,1.2,3,"redTile"));
    for (const y of [-19,-8,4]) p.push(box(-29,y,8,1,1,8,"iv"),box(-29,y,3,1,1,3,"redTile"));
    // 東の高い側へ短い外階段を付ける。
    for (let j=0;j<7;j++) p.push(box(12+j*2,14,j+1,1,3,j+1,"ash"));
    p.push(rod(10,17,6,24,17,19,.8,"red"),box(23,17,16,.8,.75,4,"deepTeal"),
      box(0,-2,16,30,21,1,"deepTeal"),box(0,-2,17,30,21,.65,"red"),
      box(0,-3,25,22,15,8,"iv"),box(0,-3,19,22.4,15.3,1.6,"redTile"),
      box(0,-3,32,23,16,1,"umber"));
    for (const [x,w,sill] of [[-18,2,22],[-10,3,18],[-2,3,18],[7,2,22],[16,3,18]]) {
      p.push(box(x,13,24,w+.6,1,6.5,"redTile"),
        box(x,14,(30+sill)/2,w-.5,.6,(30-sill)/2,x===-10 || sill===22 ? "ink" : "wood"));
      if (x!==-10) p.push(box(x,15,25,.55,.6,4,"redTile"));
    }
    for (const y of [-12,-2,7]) p.push(box(-22.6,y,25,.8,3,5.8,"red"),
      box(-23.4,y,25,.7,2,4.4,"deepTeal"),box(-24,y,25,.6,.5,4.4,"redTile"),
      box(-24,y,20,.8,3.6,.65,"redTile"));
    for (const x of [-29,-20,-11,-1,9,19,29]) p.push(box(x,18,25,.86,.85,8,"redTile"),
      box(x,18,32,1.65,1,1,"wood"),rod(x,18,29,x+(x<0 ? 3 : -3),18,33,.6,"red"));
    for (const y of [-21,-8,5]) p.push(box(-29,y,25,1,1,8,"redTile"),box(29,y,25,1,1,8,"redTile"));
    p.push(box(0,18,22,29,1,.72,"red"),box(-29,-2,22,1,20,.75,"red"),
      box(0,19,17,30,.75,.65,"redTile"),box(-29,-2,17,1,20,.5,"redTile"));
    for (let x=-27;x<=27;x+=3) p.push(box(x,18,19.5,.5,.6,2.4,"deepTeal"));
    for (let y=-18;y<=16;y+=3) p.push(box(-29,y,19.5,.7,.5,2.4,"deepTeal"));
    // 瓦の平面を棟へすぼめ、四隅の隅棟に明るい丸瓦をかぶせる。
    p.push(box(0,-2,33,33,24,1,"umber"),box(0,-2,34,34,25,1,"redTile"));
    for (let h=0;h<11;h++) {
      const length=33.4-2.25*h, depth=24-2.15*h;
      p.push(box(0,-2,35+h,length,depth,.6,h===3 || h===8 ? "redTile" : "tea"));
      for (let x=-30;x<=31;x+=4)
        if (abs(x)<length-1) p.push(box(x,-2+depth-.7,35+h,.45,1.2,.55,"clay"));
      for (let y=-23;y<=19;y+=4)
        if (abs(y+2)<depth-1) p.push(box(1-length,y,35+h,1.2,.5,.55,"redTile"));
    }
    for (const d of [-1,1]) p.push(rod(d*33,22,35,d*10,-2,46,.96,"clay"),
      rod(d*33,-26,35,d*10,-2,46,.93,"redTile"));
    p.push(rod(-11,-2,46,11,-2,46,1.18,"redTile"));
    for (const [x,y,c] of [[-24,19,"pink"],[13,19,"gold"],[-30,-12,"red"]])
      p.push(taper(x,y,20,3,1,2,1,"clay"),oval(x,y,23,2.5,2,1.5,"moss"),oval(x-1,y+.5,24,1.55,1.6,1.3,c));
    return p;
  }
  const fort = casa();

  // 片側を開けた水洗精製場。黄色い投入口の下から果肉除去機へ落とす。
  function beneficio() {
    const p = [
      box(0,0,1,30,17,1,"sandstoneGray"),box(-19,-3,13,10,13,11,"iv"),
      box(-19,-3,5,10.5,13.6,3,"sea"),box(-19,11,10,5,1,9,"deepTeal"),
      box(-20,12,10,3.2,1,9,"wood"),box(-19,12,19,6,1,1,"sun"),
      box(-30,-2,13,1,6,5,"sea"),box(-30,-2,13,1,4,3,"deepTeal"),
      box(11,-15,12,18,1,11,"wood"),box(28,-4,12,1,12,11,"wood"),
      box(8,4,4,8,7,2,"umber"), box(11,5,9,5,5,4,"redTile"),
      box(11,5,12,4,4,2,"red"),taper(11,5,14,6,3,8,.75,"sun"),
      oval(11,5,20,7,5,1,"redTile"),oval(5,5,10,2,5,5,"steel"),
      box(22,9,5,6,6,3,"ash"),box(22,9,8,4.5,4,.5,"deepTeal"),
      box(0,0,24,32,19,1,"umber")
    ];
    for (const x of [-28,-8,27]) p.push(box(x,14,12,1.3,1.4,11,"wood"),
      rod(x,14,18,x+(x===27 ? -5 : 5),14,23,1,"wood"));
    // 折板の招き屋根。荷受け側に長い庇が出る。
    for (let h=0;h<9;h++) p.push(box(0,-.5-h,25+h,33,21-h*2.3,.66,"patina"));
    for (let x=-30;x<=31;x+=6) p.push(rod(x,20,25,x,-9,33,.86,"steel"));
    p.push(box(0,-9,34,33,1,1,"steel"));
    return p;
  }

  // 覆いの下に風を通す乾燥棚。手前は覆いの外へ引き出した箕。
  function marquesina() {
    const p=[];
    for (const x of [-29,-10,10,29]) {
      for (const y of [-13,13]) p.push(rod(x,y,0,x,y,16,1.15,"umber"));
      for (let j=-3;j<3;j++) {
        const py=5*j, ny=5*(j+1);
        p.push(rod(x,py,24-.036*py*py,x,ny,24-.036*ny*ny,1,"steel"));
      }
    }
    for (const z of [6,12]) {
      p.push(box(0,0,z,31,14,1,"tea"));
      for (const x of [-20,0,20]) p.push(box(x,0,z+1,8,12,.6,
        z===6 ? x===0 ? "tan" : "gold" : x>0 ? "redTile" : "red"));
    }
    for (let y=-15;y<=15;y+=2) p.push(box(0,y,23.6-.036*y*y,31,1,.56,"glass"));
    p.push(rod(-31,0,24,31,0,24,.9,"foam"),rod(-31,15,16,31,15,16,1,"wood"));
    return p;
  }
  const trays = [
    box(0,0,7,26,11,1.7,"wood"),box(-13,0,9,11,9,.6,"berry"),box(12,0,9,11,9,.6,"tan"),
    box(-13,2,10,11,1,.74,"redTile"),box(-11,-4,10,9,1,.65,"red"), box(12,-3,10,10,1,.6,"gold"),
    box(23,0,10,1,11,1,"umber"),box(0,0,10,1,11,1,"umber"),
    ...[-22,22].flatMap(x=>[-8,8].map(y=>box(x,y,3,1.4,1.4,3,"wood"))),
    rod(15,-7,11,7,15,15,1,"wood"),rod(10,-9,11,20,-5,11,.9,"umber")
  ];
  const baskets = [
    taper(-7,1,0,11,5,7,.82,"tea"),oval(-7,1,11,7,5.7,1.8,"red"),
    oval(-9,2,12,3.7,3,1.5,"berry"),rod(-13,1,10,-11,1,15,1,"wood"),
    rod(-11,1,15,-3,1,15,1,"wood"),rod(-3,1,15,0,1,10,1,"wood"),
    oval(6,-7,9,7,6,10,"tan"),oval(6,-6,18,4,4,2,"wood"),oval(6,-6,21,3,4,2,"tan"),
    oval(11,3,7,6,6,8,"tea"),oval(11,3,14,3,3,1,"umber")
  ];

  // 展望デッキの喫茶。片流れの背の高い側から樹林を望む。
  function balcony() {
    const p = [box(0,1,3,30,23,2,"wood"),box(0,-13,12,27,8,10,"iv"),
      box(0,-4,14,23,1,7,"deepTeal"),box(0,-1,9,24,3,2,"tea"),
      box(-27,-12,13,1,7,7,"redTile"), box(21,-4,16,3,2,5,"steel"),
      box(-10,0,12,4,2,1,"iv"),box(-13,0,13,1,1,1,"red"),
      box(-29,0,10,.75,22,1,"wood"),box(29,0,10,.75,22,1,"wood"),
      box(-19,22,10,10,1,1,"wood"),box(19,22,10,10,1,1,"wood")];
    for (const x of [-28,28]) {
      for (const y of [-19,13]) p.push(rod(x,y,4,x,y,y<0 ? 21 : 29,1.5,"umber"));
      for (let y=-16;y<24;y+=5) p.push(box(x,y,7,.8,.8,3,"deepTeal"));
    }
    for (let h=0;h<9;h++) p.push(box(0,-21+4.3*h,21+h,32,2.4,1,"redTile"));
    for (const x of [-24,-9,7,24]) p.push(rod(x,-23,22,x,16,31,.9,"tea"));
    p.push(box(0,15,29,32,1,1.5,"iv"),box(0,23,1,7,4,1,"tea"),
      rod(-17,15,29,-17,15,24,.8,"umber"),oval(-17,15,21,7,1.5,4,"tan"),
      rod(-28,22,11,-9,22,11,1,"red"),rod(10,22,11,28,22,11,1,"red"));
    for (const x of [-16,14]) p.push(rod(x,11,5,x,11,11,1.2,"wood"),
      oval(x,11,12,5,5,1,"sun"),oval(x,12,14,1.4,1.4,1.4,"iv"));
    return p;
  }


  function willys() {
    const p=[
      box(0,-2,6,12,21,2,"charcoal"),box(0,-4,10,12,19,3,"red"),
      box(0,16,13,10,9,4,"red"),box(0,15,17,10,8,1,"red"),
      box(0,25,12,7,1,4,"charcoal"),box(0,26,7,15,1.5,1,"steel"),
      box(0,-23,13,12,1,4,"red"),box(0,-26,14,6,2,6,"charcoal",4),
      box(0,-28,14,3,1,3,"steel",2), box(0,-11,14,10,8,3,"umber"),
      box(0,5,22,11,1,6,"redTile"),box(0,6,22,10,1,4.6,"ice"),
      box(0,7,22,.75,.8,4.8,"redTile"),box(0,-9,28,13,16,1.6,"tan",1)
    ];
    for (const x of [-12,12]) {
      p.push(rod(x,6,14,x,6,28,1,"red"),rod(x,-22,14,x,-22,28,1,"redTile"),
        rod(x,-12,13,x,-12,28,.9,"umber"),box(x,14,13,3,8,1,"red"),
        box(x,-14,13,3,8,1,"red"),box(x,-9,31,.8,15,.8,"charcoal"),
        oval(x*.75,25,14,2.5,1,2.5,"iv"),rod(x,3,17,x*1.35,4,20,.75,"steel"),
        oval(x*1.35,4,21,1.1,1.1,2,"deep"));
      for (const y of [-15,15]) p.push(box(x,y,6,3,6,6,"charcoal",3),
        oval(x*1.23,y,6,1,3.4,3.4,"ash"),oval(x*1.30,y,6,.9,1.8,1.8,"umber"));
    }
    for (const x of [-5,-2,1,4]) p.push(box(x,26,12,.52,.65,3,"red"));
    for (const y of [-23,-14,-5,4]) p.push(box(0,y,31,12,.75,.65,"steel"));
    p.push(oval(-4,-14,34,6,7,3.5,"tea"),box(5,-10,34,4,7,3,"sun",1),
      rod(-11,-13,36,10,-13,36,.8,"wood"));
    return p;
  }

  // パレスティナの脇道。主屋より低い、青い腰壁と張り出し窓の農家。
  function casaVecina() {
    const p=[box(0,0,1,29,17,1,"sandstoneGray"),box(0,-4,11,27,12,10,"iv"),
      box(0,-4,4,28,13,3,"cobalt"),box(3,9,10,6,1,9,"sea"),
      box(3,10,10,4,.7,8,"deepTeal"),box(-17,10,11,7,3,6,"sky"),
      box(-17,13,12,6,.85,4,"ink"),box(-17,14,11,1,.7,4,"sea"),
      box(-17,13,6,8,2,1,"sun"),box(19,9,13,5,1,5,"sea"),
      box(19,10,13,4,1,4,"deepTeal"),box(19,11,13,.6,1,4,"sky"),
      box(-28,-4,12,1,5,5,"sea"),box(-29,-4,12,.85,4,4,"deep"),
      box(0,0,21,31,19,1,"umber")];
    for (const x of [-26,-5,12,27]) p.push(box(x,15,11,1.3,1.3,10,"sea"),
      box(x,15,4,1.65,1.65,2,"sky"));
    for (let i=0;i<10;i++) p.push(box(0,0,22+i,32-i*.45,19-i*1.96,.85,
      i===2 || i===7 ? "redTile" : "clay"));
    p.push(rod(-29,0,32,29,0,32,1.2,"redTile"),box(-17,8,21,9,12,1,"tea"));
    for (let j=0;j<6;j++) p.push(box(-17,8,22+j,9-1.43*j,12,.7,"redTile"));
    return p;
  }
  const lamp=[box(0,0,3,3.5,3.5,3,"gold"),rod(0,0,5,0,0,32,1.2,"redTile"),
    taper(0,0,30,6,1.8,4.5,1,"iv"),oval(0,0,36,5,5,1.5,"wood"),oval(0,0,38,1,1,1,"umber")];
  const gardenSign=[box(0,0,10,12,1.5,6,"tan"),rod(-8,0,0,-8,0,17,1,"wood"),
    rod(8,0,0,8,0,17,1,"wood"),box(0,0,17,14,3,1,"redTile"),
    oval(0,1.5,11,4,1,3,"umber"),rod(-1,2.2,9,1,2.2,13,.7,"tan")];
  const table=[rod(0,0,0,0,0,10,1.6,"charcoal"),oval(0,0,11,8,8,1.4,"tea"),
    oval(2,1,13,1.7,1.7,1.4,"iv"),box(11,0,6,3.5,4,.9,"wood"),
    box(14,0,10,1,4,4,"umber"),box(11,0,3,1.6,2,3,"charcoal"),
    box(-7,-9,6,4,3.5,.9,"wood"),box(-7,-12,10,4,1,4,"umber"),box(-7,-9,3,2,1.6,3,"charcoal")];

  // 細い竹の節、幹から離れて垂れる枝葉と、竹林の若い稈。
  const guadual=[];
  for (const [x,y,a,b,z] of [[-10,0,-23,7,48],[-8,-5,-9,-12,55],[-3,4,-9,11,41],
    [0,-6,6,-15,58],[3,7,16,11,48],[7,-1,28,1,40],[11,1,13,-1,55]]) {
    guadual.push(rod(x,y,0,a,b,z,1.45,"moss"));
    for (let k=1;k<6;k++) guadual.push(oval(x+(a-x)*k/6,y+(b-y)*k/6,z*k/6,1.55,1.55,.75,"lime"));
    guadual.push(rod(a,b,z-6,a+(a<0?-5:4),b+4,z-1,1,"moss"),
      oval(a,b,z,7,5,3.7,a===6 || a===-9 ? "lime" : "moss"),
      oval(a-.5,b+4,z-5,4.6,4,5,"moss"));
  }
  const canes = [rod(-3,-4,0,-15,-4,36,1.8,"moss"),rod(-1,0,0,-2,7,45,1.6,"lime"),
    rod(2,2,0,17,4,38,1.7,"moss"),rod(5,-2,0,10,-7,30,1.5,"moss"),
    oval(-11,-4,33,12,5,4,"moss"),oval(-19,-3,31,4,4,6,"lime"),
    oval(4,8,42,11,5,5,"moss"),oval(15,5,36,7,5,6,"lime"),
    oval(9,-5,30,10,7,5,"moss"),oval(-3,4,21,5,6,4,"moss")];

  // バナナの裂けた葉。葉柄の先から幅を持たせ、中央の脈より両端を下げる。
  function platanera() {
    const p=[rod(-2,0,0,1,0,25,3.4,"tea"),rod(0,1,3,2,1,33,1.9,"lime"),
      rod(1,0,25,-4,3,23,1.2,"moss"),oval(-4,4,20,3.7,3.2,5,"gold"),
      oval(-4,4,15,1.6,1.5,3,"berry")];
    for (const [x,y,h,z,span,col] of [[-31,-4,40,27,5,"moss"],[-17,22,40,23,5,"lime"],
      [6,29,36,18,4,"moss"],[28,10,43,26,5,"moss"],[21,-17,39,22,4,"lime"],
      [-3,-23,47,37,4,"moss"],[-9,6,49,47,3,"lime"]]) {
      const len=Math.hypot(x,y);
      let prev=[1,0,28];
      for (let i=1;i<=8;i++) {
        const a=i/8, ax=1+(x-1)*a,ay=y*a,az=28+(z-28)*a+(h-(28+z)*.5)*4*a*(1-a);
        const w=span*sin(a*Math.PI*.96);
        p.push(rod(...prev,ax,ay,az,1.4,col),
          rod(ax,ay,az,ax-y*w/len,ay+x*w/len,az-1.6,1.65,col));
        if (i!==5 || x>0) p.push(rod(ax,ay,az,ax+y*w/len,ay-x*w/len,az-2,1.55,col));
        prev=[ax,ay,az];
      }
    }
    return p;
  }
  const youngBanana = [
    rod(0,0,0,3,0,19,2.6,"moss"),rod(3,0,18,-10,2,28,2,"lime"),rod(-10,2,28,-22,5,24,3.3,"lime"),
    rod(3,0,18,14,-3,26,3,"moss"),rod(14,-3,26,25,-6,17,2.5,"moss"),
    rod(3,0,18,0,2,37,2.8,"lime"),rod(3,0,18,6,14,24,3.4,"moss"),
    rod(6,14,24,11,20,16,2.2,"moss"),rod(2,0,14,-7,-12,21,3.3,"moss"),
    rod(-7,-12,21,-15,-16,13,2.5,"moss"),rod(-8,-4,0,-11,-4,16,1.6,"tea"),
    oval(-16,-3,17,7,4,3,"moss"),rod(-11,-4,14,-6,-3,26,2.1,"lime")];
  const guava = [
    rod(-1,-1,0,2,0,22,3.3,"wood"),rod(0,0,11,-16,-8,27,2.4,"wood"),
    rod(2,0,16,21,3,25,1.7,"tea"),rod(2,0,20,7,-8,36,1.7,"wood"),
    oval(-15,-6,27,16,14,10,"moss"),oval(12,6,26,19,12,9,"moss"),
    oval(-3,5,36,18,17,10,"moss"),oval(13,-10,37,16,11,8,"lime"),
    oval(-11,-4,41,10,11,6,"lime"),oval(-16,7,26,2.6,2,2,"sun"),oval(13,16,26,2.2,2,2.5,"gold")];
  const sombrio = [
    rod(0,0,0,-3,1,34,3.1,"wood"),rod(-3,1,22,-22,8,37,2,"wood"),
    rod(-3,1,28,20,3,43,2.1,"wood"),rod(-4,2,25,3,-14,45,1.8,"wood"),
    oval(1,-11,46,25,16,7,"moss"),oval(-17,8,39,17,12,6,"moss"),
    oval(18,4,44,16,16,6,"moss"),oval(3,10,48,20,15,5,"lime"),
    oval(10,-5,51,16,11,5,"moss"),oval(-14,-3,49,15,10,4,"lime")];
  const amarillo = [
    rod(2,0,0,0,-2,28,3,"umber"),rod(0,-1,18,-20,6,34,2.2,"wood"),
    rod(0,-2,24,12,-8,41,1.6,"wood"),rod(0,-2,20,12,10,33,2,"umber"),
    rod(9,7,30,24,9,39,1.4,"wood"),oval(-18,5,36,14,9,9,"gold"),
    oval(-7,-7,42,15,14,10,"sun"),oval(-16,-9,45,11,7,7,"gold"),oval(12,10,36,14,11,8,"sun"),
    oval(22,7,43,10,9,7,"gold"),oval(9,-5,46,13,14,10,"gold"),oval(1,8,46,11,8,5,"sun")];
  const cafeto = [
    rod(0,0,0,-1,0,23,1.6,"umber"),rod(0,0,7,-11,1,15,1.1,"wood"),
    rod(0,0,12,8,5,20,1.1,"wood"),oval(-7,-1,11,9,7,5,"deepTeal"),
    oval(8,1,12,8,8,5,"moss"),oval(-3,4,18,11,7,5,"moss"),
    oval(5,-5,21,8,8,5,"moss"),oval(0,1,25,7,6,4,"lime"),
    oval(-9,8,16,3,2,2,"red"),oval(-5,9,15,1.8,2,2,"redTile"),
    oval(7,7,12,2,2,2,"red"),oval(-6,-5,20,2,2,2,"sun")];
  const chapola = [
    rod(-6,-1,0,-9,-2,14,1.3,"wood"),rod(7,3,0,8,5,18,1.5,"umber"),
    oval(-9,1,12,8,6,5,"moss"),oval(8,5,11,8,7,5,"deepTeal"),
    oval(-6,-3,16,7,6,4,"lime"),oval(6,4,17,7,7,5,"moss"),
    oval(10,5,21,5,4,3,"lime"),oval(7,10,15,2.6,2,2,"red")];
  const hortensias = [oval(-12,1,6,10,8,6,"moss"),oval(3,-4,7,9,8,7,"deepTeal"),oval(13,4,5,9,7,5,"moss"),
    oval(-14,2,11,5,4,4,"lil"),oval(-5,4,10,3.6,4,4,"foam"),oval(3,-6,13,4,5,4,"pink"),
    oval(8,-1,11,4,4,3,"iv"),oval(14,6,8,3,3,4,"pink")];
  const ginger = [rod(0,0,0,-10,-5,13,2.4,"moss"),rod(0,0,0,9,1,18,2.2,"lime"),
    rod(0,0,0,1,7,15,2.2,"moss"),rod(-2,0,0,-3,0,22,1.4,"moss"),oval(-3,0,21,2.2,2,4,"red"),
    rod(1,0,2,6,-6,23,1,"moss"),oval(6,-6,22,2.3,2.2,4,"sun"),oval(-5,3,5,8,7,4,"moss")];

  registerRegionalField(withJapanFortEntrance({
    country:"latam", id:1, key:"salento-el-ocaso", place:"コロンビア",
    name:"サレントのコーヒー農園とパレスティナの坂道",
    site:"キンディオ県サレント・パレスティナ地区のエル・オカソ農園",
    landmark:"エル・オカソ農園の主屋",
    description:"赤い手すりの家から庭を抜けると、山の斜面にコーヒーの木が列を作っている。大きなバナナの葉の下で熟した赤い実は、作業小屋のそばの棚に広げて天日で干す。",
    sources:[
      ["El Ocaso公式｜パレスティナの進入路とウィリス","https://web.fincaelocasosalento.com/"],
      ["El Ocaso公式｜主屋と庭に面する客室","https://web.fincaelocasosalento.com/hotel/"],
      ["El Ocaso公式｜コーヒーと日陰樹の林","https://web.fincaelocasosalento.com/actividades/"],
      ["El Ocaso公式｜荷受け、精製、乾燥の手順","https://web.fincaelocasosalento.com/coffee-tours/"],
      ["El Ocaso公式｜農園の展望カフェ","https://web.fincaelocasosalento.com/coffee-house/"],
      ["Turismo Quindío｜主屋の回廊、花の庭と竹林への小道","https://turismoquindio.com/hoteles/finca-el-ocaso-salento/"],
      ["Rutas del Paisaje Cultural Cafetero｜高台とキンディオ川の距離","https://rutas.terabi.com/alojamientos/finca-el-ocaso-salento/"],
      ["Mapcarta｜見学地点と南西の隣接農園","https://mapcarta.com/es/N4981374326"],
      ["Mapcarta｜見学地点と売店の方位","https://mapcarta.com/es/N14077437970"],
      ["Mapcarta｜コーヒーハウスの位置","https://mapcarta.com/es/N4285290939"],
      ["Caracol Radio｜パレスティナの収穫と試飲","https://caracol.com.co/radio/2021/10/19/nacional/1634654791_402905.html"],
      ["Where Is My Kiwi｜庭の高低差、主屋の正面とカフェの欄干","https://www.whereismykiwi.com/es/la-mejor-finca-cafetera-que-visitar-en-salento/"],
      ["De Una Colombia Tours｜瓦屋根と木柱、庭の黄色い木","https://www.deunacolombia.com/mustSee/MustSee-14days-Bogota-CoffeeRegion-Medellin-Cartagena-MucuraIsland-Cartagena.pdf#page=6"],
      ["Practical Wanderlust｜二条の敷板と混植された作物","https://practicalwanderlust.com/visiting-a-colombian-coffee-farm/"],
      ["Cenicafé｜起伏に合わせた植え筋の図","https://biblioteca.cenicafe.org/bitstream/10778/834/1/Establecimiento%20plantaciones.pdf#page=7"],
      ["Cenicafé｜等高線栽培とバナナの列","https://www.cenicafe.org/es/publications/44367%20Conservaci%C3%B3n%20espannol%20baja.pdf#page=147"],
      ["Cenicafé｜弓形屋根と色の異なる乾燥中の実","https://publicaciones.cenicafe.org/index.php/memorias/article/download/523/667#page=17"],
      ["Cenicafé｜網の棚と通気の仕組み","https://biblioteca.cenicafe.org/handle/10778/380"],
      ["Viajando con Venga, Ciao｜集落の車道の幅","https://www.viajandoconvengaciao.com/tour-del-cafe-colombia/"],
      ["Esri World Imagery｜主屋、東の別棟と南の細長い屋根","https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/18/127699/76024"],
      ["Esri World Imagery｜北西のキンディオ川と敷地の向き","https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/17/63849/38012"],
      ["Where Is My Kiwi・正面写真｜下の戸、回廊下の客席と外階段","https://www.whereismykiwi.com/wp-content/uploads/2020/04/finca-el-ocaso-xl.jpg"],
      ["Practical Wanderlust・坂の写真｜前庭からの進入路と赤い外灯","https://practicalwanderlust.com/wp-content/uploads/2019/12/Colombia-coffee-farm-in-Salento-Colombia.jpg"]
    ], terrain, fort, fortScale,
    build(art,{renderer,model,sceneryFrame,stamp}) {
      const ground=terrain.build(renderer,art.camera);
      const scene=createFieldScenery(ground,sceneryFrame,terrain.color,art.camera.pitch);
      const place=(name,u,v,scale=1,angle=0)=>scene.place(name,u,v,scale,heading+angle);
      model("casa-ocaso",fort);
      model("beneficiadero",beneficio());
      model("marquesina",marquesina());
      model("paseras",trays);
      model("canastos",baskets);
      model("cafe-mirador",balcony());
      model("willys",willys());
      model("casa-palestina",casaVecina());
      model("farol",lamp); model("letrero",gardenSign); model("mesita",table);
      model("guadual",guadual); model("renuevos",canes);
      model("platanera",platanera()); model("colino",youngBanana);
      model("guayabo",guava); model("sombrio",sombrio); model("amarillo",amarillo);
      model("cafeto",cafeto); model("chapola",chapola);
      model("hortensias",hortensias); model("jengibre",ginger);

      // 庭とその先の展望デッキ。庭は二本の小径をまたぐように広がる。
      place("cafe-mirador",51,327,1.53);
      place("mesita",106,289,1.13,24);
      place("mesita",113,368,1.13,-54);
      place("letrero",122,245,1.07,20);
      place("farol",-10,137,1.2,-5);
      place("amarillo",-79,163,1.85,78);
      place("platanera",-121,43,1.47,132);
      place("chapola",-64,88,1.15,36);
      place("sombrio",-95,257,1.96,42);
      place("guayabo",5,234,1.28,-24);
      place("hortensias",18,124,1.45,17);
      place("hortensias",11,182,1.14,-31);
      place("jengibre",20,82,1.16,48);
      place("jengibre",39,219,1.16,-40);
      place("jengibre",136,413,1.34,32);
      place("hortensias",173,345,1.26,82);
      place("chapola",203,290,1.09,18);
      place("colino",206,362,1.31,-30);
      place("guadual",49,451,1.44,-64);
      place("renuevos",29,409,1.17,39);
      place("guadual",126,569,1.61,11);
      place("renuevos",144,494,1.34,-79);
      place("sombrio",185,667,1.93,21);
      place("guayabo",216,800,1.42,77);

      // 乾燥棚と作業棟は前の通路に長辺をそろえる。
      place("beneficiadero",345,-303,1.48,90);
      place("marquesina",510,-302,1.73,90);
      place("canastos",343,-240,1.23,49);
      place("paseras",493,-234,1.43,90);
      place("farol",190,-221,1.13);
      place("hortensias",220,-231,1.24,69);
      place("guayabo",104,-224,1.4,23);
      place("renuevos",167,-321,1.47,-53);
      place("guadual",29,-218,1.21,18);
      place("cafeto",257,-290,1.33,-13);
      place("jengibre",276,-214,.95,113);
      place("chapola",568,-227,1.16,58);
      place("platanera",603,-296,1.35,25);
      place("jengibre",633,-237,1.24,65);
      place("colino",639,-344,1.21,174);
      place("guayabo",622,-432,1.61,-22);
      place("chapola",662,-235,1.18,42);
      place("cafeto",699,-256,1.04,105);
      place("sombrio",784,-389,1.71,-66);
      place("platanera",813,-296,1.24,61);
      place("chapola",793,-225,1.31,52);
      place("guadual",905,-492,1.36,9);
      place("renuevos",951,-524,1.69,-17);
      place("colino",871,-440,1.5,32);
      place("guayabo",747,-578,1.37,14);

      // 谷へ向かって畑の縁を縫う作業路。竹林の出口から混植へ切り替わる。
      place("platanera",274,430,1.58,113);
      place("cafeto",276,351,1.38,74);
      place("chapola",241,399,1.18,32);
      place("guayabo",321,517,1.41,84);
      place("colino",252,557,1.59,14);
      place("cafeto",231,617,1.4,146);
      place("platanera",351,710,1.42,8);
      place("chapola",315,675,1.31,42);
      place("sombrio",422,854,2.06,76);
      place("guadual",518,854,1.8,-27);
      place("jengibre",285,279,1.15,14);
      place("chapola",343,286,1.36,13);
      place("cafeto",397,282,1.16,-36);
      place("platanera",500,386,1.39,-16);
      place("colino",468,350,1.14,-86);
      place("cafeto",520,318,1.35,26);
      place("chapola",553,295,1.27,65);
      place("guayabo",630,344,1.31,23);
      place("jengibre",673,299,1.24,37);
      place("cafeto",728,278,1.17,-48);
      place("guadual",664,623,1.53,9);
      place("renuevos",636,689,1.29,-69);
      place("guayabo",743,558,1.56,-36);
      place("platanera",791,514,1.44,47);

      // 車は道路の接線を向き、合流部を避けて待避所の平場に駐める。
      const direction=Math.atan2(1,-.32+.558*cos((pullout[1]+44)/156))*180/Math.PI;
      place("willys",...pullout,1.35,direction);
      place("letrero",760,321,.97,-68);
      place("cafeto",951,307,1.41,-18);
      place("chapola",921,287,1.16,46);
      place("sombrio",1026,387,1.86,82);
      place("colino",1019,273,1.15,76);
      place("platanera",1110,333,1.58,-52);
      place("cafeto",1125,227,1.26,132);
      place("guadual",1237,197,1.47,39);
      place("guayabo",1283,268,1.71,-52);
      place("casa-palestina",1062,-222,1.62,89);
      place("mesita",990,-184,1.04,100);
      place("guayabo",956,-249,1.57,-41);
      place("jengibre",975,-208,1.06,21);
      place("guadual",1062,-374,1.57,-53);
      place("colino",1022,-316,1.3,67);
      place("platanera",1152,-328,1.5,51);
      place("cafeto",1179,-229,1.36,-54);
      place("sombrio",1261,-100,1.66,-29);
      place("platanera",1187,-43,1.29,13);
      place("chapola",1171,32,1.23,-68);
      place("guayabo",1277,53,1.42,46);

      return {...scene, terrain:ground, name:this.name, description:this.description, hasMotion:false,
        drawEnemyFort(ctx,x,y,scale){stamp(ctx,"casa-ocaso",x,y,scale*fortScale);}};
    }
  },22.5*fortScale));
})();
