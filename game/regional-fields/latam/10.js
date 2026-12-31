"use strict";

(() => {
  const {box, rod, oval, taper} = fieldShapes;
  const heading = battleArt.camera.heading;
  const fortScale = 1.52;

  // 国会議事堂。正面の斜路の軸に入口を合わせ、広い下院側へ屋上面を張り出す。
  function congress() {
    const p = [
      box(7,-45,1,69,16,1,"steel"),
      box(7,-45,6,68,16,4,"deepTeal"),
      box(7,-44,11,70,18,1,"ash"),
      box(7,-44,12,71,18,.7,"iv"),
      box(7,-44,13,69,16,.5,"ash")
    ];
    // カーテンウォール。黒の間だけ奥へ引き、細い方立を両端まで通す。
    for(let x=-60;x<=72;x+=6) {
      if(Math.abs(x)<10) continue;
      p.push(box(x,-29,6,2,.6,3,x%24===0?"steel":"sky"),
        box(x-3,-28,5,.6,.7,5,"ash"));
    }
    for(const y of [-57,-51,-45,-39,-33])
      p.push(box(-61,y,6,.8,2,3,"sea"),box(-62,y-3,5,.6,.6,5,"iv"));
    p.push(box(0,-28,5,9,2,5,"void"),box(0,-31,6,10,.65,4,"ink"),
      box(0,-28,10,11,3,1,"iv"),box(-9,-28,5,1,1,5,"iv"),box(9,-28,5,1,1,5,"iv"),
      box(0,-30,2,9,3,1,"slate"),box(5,-30,6,2,.6,3,"deepTeal"),
      box(-5,-30,6,2,.6,3,"deepTeal"));

    // 上院は伏せた球冠。基部の陰を手前に残し、明るい側ほど細く積む。
    p.push(taper(-41,-43,13,1,16,16,1,"slate"),
      taper(-41,-45,14,1,15.6,15.3,1,"steel"));
    for(let z=0;z<=12;z++) {
      const r=15*Math.sqrt(1-(z/12.5)**2);
      const shade=z<3?"steel":z<7?"ash":"iv";
      p.push(taper(-41,-45,z+15,.9,r,r,1,shade));
      if(z>=3) {
        const inset=Math.max(0,5.6-z*.46);
        p.push(taper(-41+inset*.55,-45-inset*.62,z+15,.9,r-inset,r-inset,1,"foam"));
      }
    }

    // 下院は上へ開く薄い鉢。内側には縁の陰を落とし、底面を低く収める。
    p.push(taper(47,-43,13,1,12,11,.94,"steel"),taper(48,-45,14,2,5,11,.92,"slate"),
      taper(48,-45,16,3,11,14,.92,"steel"),
      taper(48,-45,19,4,14,17,.92,"ash"),
      taper(48,-45,23,3,17,19,.92,"iv"),
      taper(48,-45,26,1,19,19,.92,"foam"),
      taper(48,-45,19,9,3,17,.92,"void"),
      taper(48,-45,19,6,6,16,.92,"steel"),taper(48,-45,21,5,4,15,.92,"void"),
      oval(48,-45,21,8,7,1,"ash"));
    // 二塔の石張りの妻壁と、ガラスの側面に刻む水平窓。中層で連絡橋を渡す。
    for(const x of [-10,11]) {
      p.push(box(x,-61,27,3,4,27,"iv"),box(x,-61,54,3,4,.8,"foam"),
        box(x-3,-61,31,.7,3,22,"deepTeal"));
      for(let z=12;z<53;z+=3)
        p.push(box(x-3,-61,z,.75,3,.56,z%9===0?"sky":"steel"));
      p.push(box(x,-57,31,1.5,.5,21,"foam"),
        box(x+3,-57,30,.55,.65,22,"ash"),
        box(x,-61,55,2,2,.55,"steel"));
    }
    p.push(box(0,-61,31,8,2,2,"steel"),box(0,-59,31,8,.65,1,"deepTeal"),
      box(0,-61,33,8,2,.7,"iv"),box(0,-61,29,8,2,.6,"iv"));

    // 白大理石の斜路と屋上へ分かれる細い斜路。中央の敷居は地表まで下げる。
    for(let d=2;d<=30;d++) {
      const upper = (d-2)*.46, lower = (d-2)*.10;
      p.push(box(-2,-d,lower,6,.7,.72,"iv"));
      if(d>=7) p.push(box(6,-d,upper,2,.7,.9,"iv"));
      if(d>8 && d<28) p.push(box(-8,-d,lower+1,.5,.6,.7,"steel"));
    }
    p.push(rod(8,-27,12,8,-6,2,.82,"foam"),
      rod(4,-27,12,4,-6,2,.82,"ash"),box(6,-19,4,.8,1.3,4,"steel"),
      box(0,-3,.2,8,1,.7,"foam"));
    return p;
  }

  // 外務省。十四連のアーチを二間ずつにまとめ、露出した柱の奥にガラス壁を引く。
  function itamaraty() {
    const p = [box(0,0,1,26,26,1,"steel"),box(0,0,9,24,24,8,"deepTeal"),
      box(0,0,8,25,25,.7,"ash"),box(0,0,15,26,26,3,"ink")];
    const spans = [-31,-23,-14,-4.5,4.5,14,23,31];
    for(const sign of [-1,1]) {
      const edge = 31*sign;
      p.push(box(0,edge,10,32,1.5,10,"iv"),box(edge,0,10,1.5,32,10,"iv"),
        box(0,27*sign,14,27,1.3,5,"deep"),box(27*sign,0,14,1.3,27,5,"deep"));
      for(let i=1;i<spans.length;i++) {
        const a=spans[i-1], b=spans[i], x=(a+b)/2, r=(b-a)/2-1.12;
        p.push(box(x,edge,5.5,r,2.5,5.5,"void"),oval(x,edge,11,r,4.5,5,"void"),
          box(edge,x,5.5,2.5,r,5.5,"void"),oval(edge,x,11,4.5,r,5,"void"));
        if(i===1) continue;
        p.push(rod(a,edge,0,a,edge,11,1.1,"iv"),rod(edge,a,0,edge,a,11,1.1,"iv"));
        p.push(box(a,24*sign,6,.55,.7,5,"steel"),box(24*sign,a,6,.7,.55,5,"steel"));
      }
    }
    p.push(box(0,0,20,32,32,1,"iv"),box(0,0,21,30,30,.65,"ash"),
      box(0,0,22,29,29,.6,"steel"),box(-1,-5,22,20,16,.8,"foam"),
      box(0,29,1,5,4,1,"iv"),box(0,25,5,5,1.2,4,"ink"),
      box(-16,-22,23,9,2,.8,"iv"),box(17,4,23,2,15,.7,"iv"));
    for(let x=-18;x<=14;x+=4) p.push(box(x,-4,23,.54,13,.56,"ash"));
    return p;
  }

  // 司法省の西面は奥行きの異なる縦の日よけ、北面は九つの丸アーチ。
  function justice() {
    const p = [box(0,0,1,25,24,1,"ash"),box(0,0,10,23,22,10,"deepTeal")];
    for(const z of [4,8,12,16,20]) p.push(box(0,0,z,24,23,.55,"steel"));
    for(let x=-20;x<=20;x+=5) p.push(box(x,-22,11,.6,.8,9,"sky"));
    p.push(box(0,-27,12,28,1.1,12,"ash"));
    for(let i=0;i<9;i++) {
      const mid=-24+6*i;
      p.push(box(mid,-27,8,2.3,2,8,"void"),oval(mid,-27,16,2.4,2.8,4,"void"),
        box(mid-3,26,11,.8,1,11,"iv"),box(mid-1,26,21,1.3,1,1.3,"iv"),
        box(mid-2,26,19,.8,1,1.3,"iv"));
    }
    p.push(box(27,26,11,1,1,11,"iv"));
    for(const [y,reach,offset] of [[-24,5,-2],[-19,5,-2],[-14,6,-2],[-9,7,-1],
      [-5,7,-1],[0,6,1],[4,6,1],[8,6,2],[13,6,2],[19,5,2],[24,5,2]]) {
      for(let t=0;t<=reach;t++)
        p.push(box(-24-t,y+offset*t/reach,11,.75,.78,11,"iv"));
    }
    for(const y of [-24,-16,-8,0,8,16,24]) p.push(box(29,y,11,1,1,11,"iv"));
    for(const [x,z] of [[-24,6],[-18,15],[-12,9],[6,17],[12,7],[24,12]])
      p.push(box(x,28,z,1.5,5,.8,"ash"),box(x,29,z+1,1,5,.5,"sea"));
    p.push(box(0,0,22,31,28,1.1,"iv"),box(0,0,23,29,26,.7,"ash"),
      box(-3,-1,24,21,18,.7,"steel"),box(5,4,25,8,6,1,"iv"),
      box(-14,6,25,3,9,.6,"ash"),box(8,-13,25,11,1,.7,"foam"));
    return p;
  }

  // 北列のR棟。東の二つの入口とは反対の西面に、外階段の塔が二本立つ。
  function transportBlock() {
    const p = [box(0,0,20,32,8,20,"deepTeal"),box(0,0,40,34,9,1,"iv"),
      box(0,0,41,31,7,.6,"steel"),box(12,-1,42,8,5,1,"ash"),
      box(-23,1,42,4,4,1,"iv"),box(-12,-3,42,5,2,1,"slate")];
    for(const x of [-32,32]) p.push(box(x,0,20,1.3,9,20,"iv"),
      box(x,6,21,1.5,.65,17,"ash"),box(x,-7,20,1.5,.6,20,"steel"));
    for(let z=4;z<39;z+=4) p.push(box(0,0,z,30,8,.51,"steel"));
    for(let x=-30;x<=30;x+=3) p.push(box(x,9,22,.7,1,17,"sea"));
    for(const x of [-17,17]) {
      p.push(box(x,12,19,3.5,4,19,"ash"),box(x,16,19,2.7,.6,18,"steel"),
        box(x,12,39,4,4,1,"iv"),box(x,-11,4,6,4,.9,"iv"),
        box(x,-8,2,4,1,2,"ink"),box(x-5,-14,2,.8,.8,2,"steel"),
        box(x+5,-14,2,.8,.8,2,"steel"));
    }
    p.push(box(-33,0,8,.75,5,.6,"gold"),box(-33,-2,6,.75,3,.5,"gold"));
    return p;
  }

  // 鉱山エネルギー省のあるU棟。階段室は内部に収まり、屋上の一部に太陽光パネルが載る。
  function energyBlock() {
    const p = [box(0,0,20,31,8,20,"deepTeal"),box(0,0,40,33,9,1,"foam"),
      box(-32,0,20,1,8,20,"iv"),box(32,0,20,1,8,20,"ash"),
      box(0,-8,20,30,.7,18,"sky"),box(19,0,42,6,4,1,"steel"),
      box(10,3,42,3,2,1,"ash"),box(-32,-2,6,1.5,4,.7,"gold")];
    for(const z of [6,10,14,18,22,26,30,34,38]) p.push(box(0,8,z,30,.7,.57,"steel"));
    for(let x=-29;x<31;x+=3) p.push(box(x,9,21,.77,1.2,18,"sea"));
    for(const x of [-26,-19,-12,-5,2]) {
      p.push(box(x,-3,42,2.8,2,.6,"cobalt"),box(x,3,42,2.8,2,.6,"deepTeal"),
        box(x,0,42,2.8,.5,.6,"steel"));
    }
    for(const x of [-14,14]) p.push(box(x,-13,4,5,5,1,"iv"),
      box(x,-8,2,4,.7,2,"ink"),box(x-4,-16,2,.8,.8,2,"ash"),box(x+4,-16,2,.8,.8,2,"ash"));
    return p;
  }

  // 南列のG棟は北の大通りに妻面を向ける。
  function healthBlock() {
    const p = [box(0,0,19,32,8,19,"deepTeal"),box(0,0,39,33,9,1,"ash"),
      box(-32,0,19,1,9,19,"iv"),box(32,0,19,1,9,19,"iv"),
      box(0,0,40,31,7,.6,"steel"),box(-10,1,41,11,5,1,"iv"),
      box(17,-1,41,6,5,1,"ash"),box(-33,0,6,.7,5,.7,"gold")];
    for(const z of [5,9,13,17,21,25,29,33,37]) p.push(box(0,0,z,30,8,.6,"sky"));
    for(let x=-30;x<=30;x+=3) p.push(box(x,9,20,.55,1,17,"sea"));
    for(const x of [-19,19]) p.push(box(x,12,18,3,4,18,"steel"),
      box(x,16,18,2.5,.7,18,"ash"),box(x,12,37,3.5,4,.8,"iv"),
      box(x,-8,2,4,.8,2,"ink"),box(x,-13,4,5,5,.8,"iv"),
      box(x-4,-17,2,.7,.7,2,"slate"),box(x+4,-17,2,.7,.7,2,"slate"));
    for(const x of [-16,-10,-4]) p.push(oval(x,0,42,2.3,2.3,.8,"slate"));
    return p;
  }

  // 三権広場の市立博物館。階段を片側の支持体に納め、白い展示室を長く跳ね出す。
  const cityMuseum = [
    box(6,0,4,6,4,4,"ash"),box(-2,0,4,1.8,4,4,"steel"),
    box(9,0,3,3,4.6,3,"deepTeal"),box(0,0,8,30,4.5,1,"steel"),
    box(0,0,12,30,4.5,3.5,"iv"),box(0,0,16,30,4.5,.5,"foam"),
    box(0,0,17,28,3,.7,"ash"),box(14,0,1,4,4,.65,"iv"),
    box(12,0,2,2.6,4,.6,"steel"),box(11,0,3,1.7,4,.5,"iv")
  ];

  const candangos = [box(0,0,1,13,6,1,"stoneShade"),box(0,0,2,12,5,.6,"steel")];
  for(const x of [-5,5]) candangos.push(
    rod(x-4,-1,2,x,0,12,1.25,"bronze"),rod(x+3,2,2,x,0,12,1.2,"bronze"),
    rod(x,0,12,x-1,0,21,1.7,"bronze"),oval(x-1,0,23,2,2,2.6,"bronze"),
    rod(x-1,0,19,x-4,1,16,1.1,"bronze"),rod(x,0,19,x+4,0,15,1.05,"bronze"));
  candangos.push(rod(-10,0,2,-9,1,24,.8,"patina"),rod(10,1,2,9,0,24,.8,"patina"));

  const annex = [box(0,0,8,32,16,8,"slate"),box(0,0,8,33,17,1,"iv"),
    box(0,0,16,34,18,1,"ash"),box(1,-2,17,31,14,.6,"steel"),
    box(-20,-7,18,8,4,.6,"iv"),box(7,0,18,11,7,.7,"foam"),
    box(0,16,4,5,1,4,"deepTeal"),box(0,20,8,8,4,1,"iv")];
  for(const x of [-30,-26,-22,-18,-14,-10,10,14,18,22,26,30])
    annex.push(box(x,16,8,.75,1,7,"ash"));
  for(const y of [-12,-6,0,6,12]) annex.push(box(-32,y,8,.75,2,7,"sea"));

  // 水面の白い石彫。五つの塊の間から水と空が抜ける。
  const meteor = [taper(0,0,0,2,5,4,1,"steel"),rod(-3,-1,3,-6,-2,11,2.8,"iv"),
    rod(-6,-2,11,-1,-3,15,2.7,"foam"),rod(0,-3,15,6,0,11,2.4,"iv"),
    rod(6,0,11,4,4,5,2.7,"ash"),rod(4,4,5,-2,3,3,2.5,"iv"),
    rod(0,3,10,2,3,15,1.7,"iv")];

  const ipe = [
    rod(1,0,0,-2,1,17,2,"wood"),rod(-2,1,17,-6,1,23,1.7,"umber"),
    rod(-6,1,23,-19,1,27,1.2,"wood"),rod(-3,1,16,8,-4,24,1.6,"wood"),
    rod(8,-4,24,13,-8,34,1.2,"umber"),rod(6,-3,24,20,3,27,1.2,"wood"),
    rod(-6,2,21,-4,11,31,1.4,"wood"),rod(-3,1,22,-2,-5,35,1.1,"umber"),
    oval(-17,-1,29,9,7,5,"sun"),oval(14,-6,33,9,8,6,"gold"),
    oval(-13,6,33,9,7,5,"gold"),oval(-4,-5,36,11,9,6,"gold"),
    oval(3,6,30,7,8,4,"sun"),oval(20,4,29,7,6,5,"gold"),
    oval(-20,-3,32,4,4,3,"gold"),oval(11,-6,38,5,5,3,"gold"),
    oval(-8,9,36,4,3,3,"gold"),oval(3,-3,40,5,5,3,"gold")
  ];
  const roseIpe = [
    rod(0,0,0,1,2,13,2.3,"umber"),rod(1,2,12,-9,3,26,1.5,"wood"),
    rod(0,2,12,11,8,25,1.7,"wood"),rod(-5,3,20,-16,-7,23,1.2,"wood"),
    rod(2,3,15,5,-3,31,1.7,"wood"),rod(7,6,21,19,-2,25,1.1,"umber"),
    oval(-13,4,28,11,9,6,"berry"),oval(15,4,27,10,12,6,"gum"),
    oval(0,-5,33,12,9,6,"pink"),oval(-16,-7,25,7,8,4,"gum"),
    oval(-6,9,31,8,6,4,"pink"),oval(11,-3,32,7,6,5,"gum"),
    oval(-11,1,35,5,4,4,"gum"),oval(4,7,29,7,5,5,"berry")
  ];
  const umbrella = [
    rod(0,-1,0,1,1,14,2.8,"wood"),rod(1,1,11,18,-3,22,2,"wood"),
    rod(0,1,12,-17,-2,19,2.1,"umber"),rod(-8,-1,15,-10,9,22,1.7,"wood"),
    rod(1,1,17,0,-11,25,1.8,"wood"),oval(-19,0,21,13,11,6,"moss"),
    oval(16,-4,23,15,11,7,"moss"),oval(-3,8,25,20,12,6,"moss"),
    oval(1,-10,28,18,10,7,"lime"),oval(-15,4,27,13,12,6,"moss"),
    oval(12,7,27,13,9,5,"lime"),oval(-4,-2,31,12,9,5,"moss")
  ];
  const palm = [taper(0,0,0,25,2.5,1,1,"wood"),oval(0,0,25,3,4,5,"moss")];
  for(const [x,y,z,c] of [[-17,6,20,"moss"],[-8,-14,24,"lime"],[16,-6,24,"moss"],
    [10,12,20,"moss"],[1,14,24,"lime"],[-13,-4,28,"lime"],[12,3,29,"lime"]]) {
    palm.push(rod(0,0,26,x*.6,y*.6,30,2.5,c),rod(x*.6,y*.6,30,x,y,z,1.8,c));
  }
  const bromelia = [
    oval(0,0,2,13,8,2,"moss"),rod(0,2,1,-10,5,9,2.6,"lime"),
    rod(-2,1,2,-5,-6,10,2.1,"moss"),rod(2,2,1,10,-4,12,2.1,"lime"),
    rod(-1,1,2,2,4,12,1.3,"red"),oval(2,4,12,2,2,3,"sun"),
    rod(6,-1,2,14,3,7,2.3,"moss"),rod(-6,1,2,-15,-1,6,2.1,"moss")
  ];
  const lamp = [box(0,0,1,2,2,1,"slate"),rod(0,0,1,0,0,22,1.1,"steel"),
    rod(0,0,22,-7,0,26,.88,"steel"),rod(0,0,22,6,0,26,.88,"steel"),
    box(-8,0,26,3,1,.9,"iv"),box(8,0,26,3,1,.9,"iv")];
  const stop = [box(0,0,1,23,7,1,"ash"),box(0,-5,7,20,1,5,"deepTeal"),
    box(0,-6,7,14,.6,4,"sky"),box(0,0,14,24,7,1,"iv"),
    box(-10,-1,4,8,2,1,"wood"),box(12,1,7,2,3,6,"slate"),
    box(10,1,9,.7,2,3,"sun"),box(-20,-3,7,1,1,7,"steel"),
    box(18,-3,7,1,1,7,"steel")];

  // 州旗の配色と紋章の位置を低解像度の面にまとめる。
  function standard(stripes, marks) {
    const p=[box(0,0,1,2.2,2.2,1.4,"ash"),rod(0,0,1,0,0,26,.94,"steel"),
      oval(0,0,27,1.2,1.2,1.4,"gold")];
    stripes.forEach((c,i) => {
      const h=8/stripes.length;
      p.push(box(-6,0,25-h*(i+.5),5.5,.75,h/2,c));
    });
    return p.concat(marks);
  }
  const standards = [
    standard(["sky","iv","pink"],[box(-6,1,21,2,.8,.4,"cobalt")]),
    standard(["iv","red","iv","red"],[box(-3,1,23,2,.8,2,"cobalt"),box(-3,2,23,.7,.5,.7,"iv")]),
    standard(["iv"],[rod(-4,.7,19,-6,.7,23,.82,"red"),rod(-6,.7,23,-8,.7,19,.82,"red"),
      rod(-4,.7,19,-8,.7,19,.7,"red")]),
    standard(["red","iv","red","iv","red"],[box(-3,1,23,2,.8,2,"cobalt")]),
    standard(["red"],[rod(-1,.7,24,-11,.7,18,.86,"iv"),box(-6,1,21,1,1,1,"cobalt")]),
    standard(["gold","moss","gold","moss","gold"],[box(-4,1,23,2,1,2,"cobalt")]),
    standard(["iv"],[box(-6,1,21,2.5,1,2.5,"gold"),box(-6,2,21,.6,.6,2,"moss"),box(-6,2,21,2,.6,.6,"moss")])
  ];

  const palette = {
    grass:"#92b75d",cut:"#9abd65",field:"#a6bb69",shade:"#729851",green:"#568862",
    grove:"#47765c",earth:"#bc805e",trail:"#c7b675",sand:"#d9c887",garden:"#9abc5c",
    rose:"#cb737d",flowers:"#e3b942",pool:"#489eaa",glassWater:"#7fc7bf",
    bankWater:"#337e92",pad:"#68a86b",clay:"#bf7352",turf:"#71a565",
    paving:"#cec5b3",tile:"#e2d9c6",rim:"#eee8d5",joint:"#aaa9a2",
    path:"#d7d1bb",curb:"#c7c9be",road:"#72798a",asphalt:"#656b7a",
    stripe:"#e8e6ce",crossing:"#e2ddca",edging:"#edc167",riser:"#9b948b",
    shadow:"#8a9097",stone:"#bab9ad",apron:"#c8bca8"
  };
  const wet = new Set(["pool","glassWater","bankWater"]);
  const walkableMaterials = new Set(["grass","cut","shade","field","trail","sand","paving","tile","rim",
    "joint","path","curb","road","asphalt","stripe","crossing","edging","stone","apron"]);
  const {noise} = createFieldTerrainGrid();
  const pond = (distance,grain) => distance<10?"bankWater":grain>.71?"glassWater":"pool";
  const ovalDistance = (x,y,rx,ry) => x*x/(rx*rx)+y*y/(ry*ry);
  const boulevard = 330;
  const alameda = 397;
  const justiceU = 516;
  const foreignU = 593;

  function garden(u,v,grain) {
    const north=v>0;
    const a=Math.abs(v);
    const du=u-(north?justiceU:foreignU);
    const side=Math.abs(du);
    const b=north?575:537;
    const front=north?508:466;
    const back=north?642:608;
    const z=10.5;
    const waterEdge=north?Math.min(u-383,663-u,a-421,665-a):Math.min(u-454,747-u,a-411,648-a);
    if(waterEdge>=-7) {
      const pier=north?76:72;
      if(side<=pier && a>=front && a<=back)
        return {z,material:side>pier-5?"rim":"stone"};
      if((side<=12 && a<=front+4) || (a>=back && side<20)) return {z,material:side>9?"curb":"rim"};
      if(waterEdge<0) return {z,material:"rim"};
      // 司法省の曲線花壇と、イタマラチ宮の水面にせり出す植栽島。
      const island=north?
        Math.min(ovalDistance(u-425,a-471,23,42),ovalDistance(u-449,a-448,28,14),
          ovalDistance(u-610,a-452,34,13),ovalDistance(u-635,a-483,15,42),
          ovalDistance(u-622,a-593,24,48)):
        Math.min(ovalDistance(u-502,a-459,36,17),ovalDistance(u-491,a-482,17,30),
          ovalDistance(u-699,a-553,24,56),ovalDistance(u-683,a-595,22,17));
      if(island<=1) return {z,material:island>.8?"green":grain>.56?"garden":"turf"};
      if(!north && Math.hypot(u-647,a-439)<12) return {z,material:"shadow"};
      if(north && a>=back) return {z,material:"paving"};
      let material=pond(waterEdge,grain);
      if(side<pier && a<front && a>front-35) {
        const run=du*.83+(front-a)*.28+grain*6;
        material=grain<.24?"bankWater":Math.abs(run%12)<3?"glassWater":"pool";
      }
      if(island<1.55 && grain>.48) material="pad";
      return {z:z-3.5,material};
    }
    if(a<front && side<=14) return {z,material:"tile"};
    if(north && a>664 && side<20) return {z,material:"path"};
    return null;
  }

  function esplanade(u,v) {
    const a=Math.abs(v), north=v>0;
    const au=Math.abs(u-alameda);
    const fine=noise(u/11,v/13);
    const field=noise(u/99,v/124);
    let z=0;
    let material=field>.77?"field":((Math.floor((v+2)/37)&1)?"cut":"grass");
    if(a<280) {
      if(u< -87) z=-Math.min(24.5,3.5*Math.ceil((-87-u)/22));
      if(u< -10) {
        material=a<168?"stone":field>.44?"green":"shade";
        if(a<164 && a>133 && u<-86) material="riser";
        if(u<-105 && a<127) {
          material=a>120 || Math.abs(u+206)<4?"joint":"paving";
          if(u>-166 && a<90) material=(Math.floor(u/14)&1)?"tile":"stone";
          if(u<-219 && (Math.abs((v+135)%49)<3.5 || Math.abs((u+507)%56)<3.5)) material="apron";
          if(u<-219 && a>117) material="curb";
        }
      }
      if(u>=-76 && u<20 && a<128) material="apron";
      // 塔を抱く池と手前の浅い水鏡は別の水盤。
      const lake=Math.min(u+85,-26-u,143-a);
      if(lake>-6 && !(u>-39 && a<38))
        return lake>=0?{z:-7,material:pond(lake,fine)}:{z:0,material:"rim"};
      const mirror=Math.min(u-34,50-u,a-19,124-a);
      if(mirror>=-4) return mirror>=0?
        {z:-3.5,material:fine>.5?"glassWater":"pool"}:{z:0,material:"rim"};

      if(u>=20 && u<380) {
        const fan=Math.max(17,61-(u-74)*.21);
        if(u<99 && a<137 || a<=fan || u>285 && a<18+(u-285)*.54) {
          material=(Math.floor((v+150)/10)&1)?"tile":"paving";
          if(Math.abs(a-fan)<4 || u<99 && a>129) material="rim";
          if(u<99 && Math.abs((u+14)%28)<3.5 && a>50) material="joint";
        }
        if(a>130 && u<225 && Math.abs(a-(u*.56+92))<6) material="path";
        if(u>136 && u<354 && Math.abs(a-(u-132)*.93)<5) material="trail";
      }
      if(u>442) {
        // 歩道から芝生を斜めに横切る踏み跡。政庁の正面で外周の道に合流する。
        const west=(north?845:872);
        const diagonal=(u-448)*245/(west-448);
        if(u<=west && Math.abs(a-diagonal)<5+fine*3) material=fine>.55?"sand":"trail";
        if(u<510 && a<53-(u-442)*.74) material="path";
        if(a>60 && Math.abs(a-225)<6 && u>west-40) material="path";
        if(u>900 && Math.abs(a-(u-922)*.82)<6 && a<226) material="trail";
      }
      if(a>197) {
        z=3.5*Math.min(3,Math.floor((a-197)/21));
        if((u<330 || u>452) && a<274 && material!=="trail" && material!=="path")
          material=field>.57?"shade":fine>.72?"field":"grass";
      }
      if(au<=51) {
        material=au>44?"curb":au>36?"tile":"path";
        if(a>180 && au<35 && au>32) material="joint";
        if(au<22) {
          // 広場に接する横断部は芝生の縁まで歩行者に開き、中央だけ縞の舗装を残す。
          if(a<42) material=Math.floor((u-375)/7)%2===0?"crossing":"road";
          else if(a<188) material=a<49 || au>17?"rim":a>179?"curb":"stone";
          else if(a<197 || au>18) material="stripe";
          else material=au<2 && a%42<20?"edging":"road";
        }
      }
    }
    if(a>=268 && a<396) {
      const distance=Math.abs(a-boulevard);
      const cross=Math.min(Math.abs(u-(north?justiceU:foreignU)), Math.abs(u-(north?845:872)));
      z=10.5;
      if(distance>43) {
        const corner=Math.min(au-22,63-Math.abs(a-287));
        const curve=Math.hypot(au-47,a-262);
        if(a<287 && (au<22 || (au<47 && curve>25))) material="road";
        else if(a<287 && corner<20 && au<47 && curve>18) material="curb";
        else if(distance<50) material="curb";
        else if(cross<15) material="tile";
        else if(a<279) material="path";
        else material=a<386?"shade":"path";
      } else {
        material=a>344?"asphalt":"road";
        const direction=north?1:-1;
        if(cross<16) material=(Math.floor((a-286)/7)&1)?"stripe":"road";
        else if(au<24 && a<345) material="road";
        else if(distance>39) material="stripe";
        else if(Math.abs(a-344)<2.2) material="edging";
        else if(Math.abs(a-316)<2 && (u+480)%35<18) material="stripe";
        else if(au>65 && cross>45) {
          const step=direction*(u-(u<350?152:u<955?689:1131));
          const across=a-329;
          if((Math.abs(across)<2 && step>=-18 && step<=9) ||
             (step>=1 && step<=11 && Math.abs(across)<(12-step)*.81)) material="stripe";
        }
      }
      return {z,material};
    }
    if(a>=396) {
      z=10.5;
      if(a<676 && u>(north?372:444) && u<(north?672:760)) {
        const site=garden(u,v,fine);
        if(site) return site;
      }
      const court=north?516:593;
      const ministryU=north?821:844;
      const office=Math.min(Math.abs(u-ministryU),Math.abs(u-1027));
      material=field>.58?"green":fine<.29?"shade":"turf";
      if(a<418 || a>678 && a<703) material=a%28<4?"joint":"path";
      if(u<366 && a>457 && field<.37) material="grove";
      if(north && u<396) {
        const walk=350-52*Math.sin((a-405)*.014);
        if(Math.abs(u-walk)<11) material="path";
        else if(u<walk && u>walk-22) material=fine>.45?"flowers":"green";
        else if(u<walk-32 && a>495) material=field>.51?"grove":"green";
      }
      if((north && u>671 || !north && u>753) && a<675) {
        if(a<=438 || office<32 || a>627 && a<651) material=office<32?"stone":"tile";
        if(a>=448 && a<620 && office>34) {
          if(Math.abs(office-58)<8) material="path";
          else if(office<47) material=field>.36?"garden":"shade";
          else if(office>76 && fine>.37) material="flowers";
        }
        if(Math.abs(u-(north?845:872))<12 && a<650) material="paving";
        if(Math.abs(a-535)<11 && u>ministryU-30 && office>24) material="path";
      }
      if(north && a>696 && a<835 && Math.abs(u-421)<85) material="stone";
      if(a>=686 && u<850 && Math.abs(u-court)<18) material="tile";
      if(north && a>700 && u>585 && u<609) material="path";
      if(a>823) {
        z+=3.5*Math.floor(Math.max(0,Math.min(7,(a-823)/29+field)));
        material=field>.45?"grove":"green";
        if(a<873 && Math.abs(a-847+15*Math.cos(u/110))<10) material="earth";
      }
      if(a>487 && a<564 && u>57 && u<279)
        material=Math.abs(512-a+.2*(u-158))<22?"rose":"garden";
    }
    return {z,material};
  }

  const terrain = {
    base:"land",color:palette.grass,floorColor:palette.grass,colors:palette,features:[],
    walkableMaterials,sample:esplanade,
    isWater(u,v) {return wet.has(esplanade(u,v).material);},
    build(renderer,camera) {
      return bakeRegionalSurface(renderer,camera,this,385,9,[.73,.84,.92,1,1.09,1.17,1.27],wet,"bankWater");
    }
  };

  function layOut(ground,model,sceneryFrame) {
    const scene = createFieldScenery(ground,sceneryFrame,palette.grass,battleArt.camera.pitch);
    const place=(name,u,v,scale=1,turn=0)=>scene.place(name,u,v,scale,heading+turn);
    model("itamaraty",itamaraty());
    model("justica",justice());
    model("bloco-r",transportBlock());
    model("bloco-u",energyBlock());
    model("bloco-g",healthBlock());
    model("anexo",annex);
    model("museu-da-cidade",cityMuseum);
    model("candangos",candangos);
    model("meteoro",meteor);
    model("ipe-amarelo",ipe);
    model("ipe-rosa",roseIpe);
    model("copa",umbrella);
    model("buriti",palm);
    model("bromelia",bromelia);
    model("eixo-luz",lamp);
    model("parada",stop);

    // +v が北側。N1 と S1 の両側で向かい合う二つの宮殿。
    const falls = [[-24,6],[-18,15],[-12,9],[6,17],[12,7],[24,12]].map(([x,z])=>
      [[x,33,z+1],[x,35,z],[x,36,z*.6],[x,37,-1.4]]);
    scene.place("justica",justiceU,575,2.38,heading-90,{type:"waterfall",width:1.1,paths:falls});
    place("itamaraty",foreignU,-537,2.1,90);
    place("meteoro",647,-439,1.48,-20);
    place("anexo",421,763,1.87,-90);
    place("museu-da-cidade",-243,-9,1.57,180);
    place("candangos",-239,92,1.1,90);
    place("bloco-r",821,530,2.4);
    place("bloco-g",844,-536,2.32);
    place("bloco-u",1027,549,2.46);

    for(const [u,v,s] of [[425,461,1.08],[449,448,.86],[616,452,.76],[635,488,1.04],
      [496,-460,1.05],[696,-540,1.18],[692,-585,.98],[625,602,.92]])
      place("bromelia",u,v,s);
    for(const [u,v,s] of [[624,575,1.04],[425,487,.99],[498,-483,.95],[701,-576,1.14]])
      place("buriti",u,v,s);

    // 州旗通りの両脇には横断歩道から見通しを残す。
    const flagStations=[-271,-249,-227,-205,253,268,283];
    standards.forEach((flag,index)=>{
      const name="estado-"+index;
      model(name,flag);
      place(name,433,flagStations[index],.82,57);
    });
    for(const [u,v] of [[79,276],[302,276],[565,276],[779,276],[1008,276],[1265,276],
      [159,-276],[337,-276],[546,-276],[774,-276],[992,-276],[1154,-276]])
      place("eixo-luz",u,v,1.13);
    place("parada",693,406,1.24,-90);
    place("parada",317,-405,1.32,90);

    // 林縁と花壇に沿う樹群。道路の外側に乾季のイペーが混じる。
    for(const [u,v,s] of [[-128,180,1.14],[-32,234,1.09],[-75,-195,1.21],[-19,-247,1.15],
      [123,437,1.38],[223,466,1.17],[38,556,1.34],[179,583,1.33],[308,650,1.11],
      [255,732,1.29],[287,803,1.4],[356,899,1.29],[503,901,1.52],[579,858,1.08],
      [528,794,1.32],[691,744,1.47],[755,714,1.36],[781,604,.9],[940,597,1.23],
      [1110,461,1.03],[1197,501,1.31],[1315,457,1.19],[1445,515,1.34],
      [170,-440,1.24],[248,-504,1.31],[387,-478,.97],[415,-589,1.21],
      [528,-718,1.04],[692,-713,1.36],[798,-603,.84],[928,-603,1.15],[1098,-465,1.05]])
      place("copa",u,v,s);
    for(const [u,v,s] of [[56,459,1.26],[267,546,1.39],[362,697,1.08],[457,858,1.28],
      [621,776,1.18],[685,567,1.01],[773,475,1],[949,466,1.22],[1170,430,1.23],
      [1325,553,1.31],[149,-220,.92],[365,-439,1.09],[798,-467,.95],[985,-475,1.16]])
      place("ipe-amarelo",u,v,s);
    for(const [u,v,s] of [[37,235,.94],[161,493,1.35],[204,630,1.21],[308,863,1.15],
      [545,746,1.43],[736,571,.95],[1249,446,1.33],[241,-433,1.18],[886,-470,.98]])
      place("ipe-rosa",u,v,s);
    for(const [u,v,s] of [[101,489,1.31],[191,553,1.29],[254,594,1.04],[180,708,1.38],
      [314,695,1.13],[377,835,1.54],[557,856,1.26],[647,734,1.27],[688,628,1.32],
      [738,465,1.08],[912,489,.95],[1094,557,1.07],[1135,438,1.09],
      [152,-467,1.17],[288,-461,1.44],[416,-441,1.21],[719,-708,1.19],[800,-517,1.25]])
      place("buriti",u,v,s);
    for(const [u,v,s] of [[147,535,1.15],[215,528,1.18],[270,606,.85],[268,491,1.08],
      [263,657,1.05],[564,730,1.2],[568,769,.92],[694,533,1.11],[726,507,1.27],
      [729,602,.83],[922,575,1.01],[944,493,.95],[1195,446,1.15],[1298,501,1.11],
      [226,-466,1.36],[404,-485,1.18],[765,-574,.72],[924,-569,1.05]])
      place("bromelia",u,v,s);
    return scene;
  }

  const fort=congress();
  registerRegionalField(withJapanFortEntrance({
    country:"latam",id:10,place:"ブラジル",
    name:"ブラジリアの国会議事堂と州旗通り",
    site:"ブラジリア連邦区・中央官庁街と三権広場",
    landmark:"ブラジル国会議事堂",
    description:"ブラジルの首都ブラジリアでは、国会議事堂の前から長い芝生がのびています。大通りをはさんで向かい合うのは、水の庭がある司法省と、白いアーチに囲まれたイタマラチ宮。雨の少ない季節には、イペーの木が黄色やピンクの花を咲かせます。",
    sources:[
      ["下院｜官庁街の突き当たりと28階の二棟","https://www2.camara.leg.br/comunicacao/a-camara/visiteacamara/palacio-do-congresso-nacional"],
      ["下院｜上院と下院の左右、高さの比較","https://www.camara.leg.br/internet/agencia/infograficos-html5/posse_deputados/"],
      ["下院｜伏せた上院と空に向かって開く下院","https://www.camara.leg.br/noticias/1150059-palacio-do-congresso-nacional-completa-65-anos-nesta-segunda-feira/"],
      ["上院｜塔の連絡橋、斜路の正面写真","https://www2.congressonacional.leg.br/visite/arquivos/livreto-portugues#page=6"],
      ["下院バーチャル見学｜黒の間へ上る大理石の斜路","https://www.camara.leg.br/internet/visitaVirtual/portugues/edificioPrincipal/salaoNegro/salaoNegroConteudo.html"],
      ["上院設備資料｜国会基壇の平面図と縁の薄い床版","https://www6g.senado.leg.br/transparencia/licitacoes-e-contratos/sadcon/convocacoes-publicas/1/detalhamento/1#page=1"],
      ["ブラジリア大学｜西側立面と儀礼斜路の架構","https://repositorio.unb.br/bitstream/10482/31662/1/2017_ElcioGomesdaSilva.pdf#page=128"],
      ["ブラジリア大学｜二つの水盤、擁壁、塔の石張り","https://repositorio.unb.br/bitstream/10482/37347/1/2019_BrunaBarbosadeLima.pdf#page=99"],
      ["国会見学ガイド｜州旗通りと黒の間への経路","https://www2.congressonacional.leg.br/visite/arquivos/guia-visitante.pdf/#page=1"],
      ["連邦区公文書館｜州旗通りと議事堂の位置","https://atom.arquivopublico.df.gov.br/index.php/alameda-dos-estados?listLimit=10&sf_culture=pt&sort=referenceCode&sortDir=asc&subjects=7332"],
      ["観光省｜官庁街と南北二本の大通りの位置図","https://www.gov.br/turismo/pt-br/acesso-a-informacao/acoes-e-programas/planos/plano-de-logistica-sustentavel-pls-2025-2027/anexo-iv-pgrs-mme-e-mtur.pdf#page=21"],
      ["連邦政府｜官庁棟の緑の日よけ、二列の歩道","https://www.gov.br/servicoscompartilhados/pt-br/acesso-a-informacao/assuntos/CentraldeConteudo/guias-e-manuais/arquivos/GuiadoEsplanadaViva.pdf/%40%40display-file/file#page=27"],
      ["連邦区広報局｜N1・S1の進行方向と専用車線","https://www.agenciabrasilia.df.gov.br/w/eixo-monumental-vai-ganhar-faixas-exclusivas"],
      ["連邦区都市開発局｜中央芝生と建物前の空地","https://www.seduh.df.gov.br/documents/8133848/9911768/AP01_UP-01_Esplanada-dos-Minist%25C3%25A9rios-e-Pra%25C3%25A7a-dos-Tr%25C3%25AAs-Poderes.pdf#page=6"],
      ["Vitruvius｜両宮殿のアーチ、司法省の西面、下院の曲面","https://vitruvius.com.br/revistas/read/arquitextos/14.161/4913"],
      ["ブラジリア大学｜外務省の地上階平面・水鏡を渡る北斜路","https://repositorio.unb.br/bitstream/10482/17473/1/EVENTO_AcessibilidadeAutenticidadeePatrim%C3%B4nio.pdf#page=7"],
      ["司法省｜向かい合う二宮殿とブルレ・マルクスの水庭","https://www.gov.br/mj/pt-br/acesso-a-informacao/institucional/visita-guiada/visita-guiada"],
      ["連邦区広報局｜外務省の石彫と司法省の樋","https://www.agenciabrasilia.df.gov.br/w/conheca-os-melhores-pontos-do-turismo-civico-de-brasilia"],
      ["Brasília na Trilha｜外務省の外周と水生植物","https://www.brasilianatrilha.com/palacio-itamaraty-brasilia-df/"],
      ["連邦区広報局｜乾季のイペーの花色と同時開花","https://agenciabrasilia.df.gov.br/w/floracao-simultanea-de-ipes-embeleza-as-ruas-do-distrito-federal"],
      ["国立歴史芸術遺産院｜官庁棟の東西面、階段塔、棟の案内文字","https://www.gov.br/iphan/pt-br/superintendencias/distrito-federal/manual_orientativo_conjunto_ministerios_anexos.pdf#page=16"],
      ["鉱山エネルギー省｜U棟の白い屋上と発電パネル","https://www.gov.br/mme/pt-br/assuntos/conselhos-e-comites/cice-sge/arquivos/sge-001-manual-de-gestao-da-energia-rev-001.pdf#page=10"],
      ["全国運輸連合会｜R棟・U棟・G棟と二つの宮殿の並び","https://cdn.cnt.org.br/diretorioVirtual/3bc856b8-77af-49b7-a4f7-8bcba9dbfcae.pdf#page=8"],
      ["連邦区公文書館｜市立博物館の二本の支持部と大理石","https://atom.arquivopublico.df.gov.br/index.php/museu-hist-rico-de-bras-lia-bras-lia-df?listLimit=10&places=3730&sf_culture=pt&sort=referenceCode&sortDir=desc"],
      ["ブラジリア大学｜三権広場の施設配置と開拓者像の正面","https://repositorio.unb.br/bitstream/10482/9947/1/2011_LudmilaDiasFernandes.pdf#page=193"]
    ],terrain,fort,fortScale,
    build(art,{renderer,model,sceneryFrame}) {
      const ground=terrain.build(renderer,art.camera);
      const scene=layOut(ground,model,sceneryFrame);
      const congressStack=renderer.sculpt(fort.join(";"),1,1,{radius:81,height:59});
      const palace=document.createElement("canvas");
      renderer.drawStack(palace,congressStack,heading);
      return {
        ...scene,name:this.name,description:this.description,terrain:ground,hasMotion:true,
        paintMotion(ctx,view,time) {
          if(time!=null) {
            const mask=ground.waterMask(ctx,view);
            const ripple=fieldSeaPixel(view,mask);
            ctx.save();
            ctx.fillStyle="#d7f3e9";
            for(let y=0;y<view.height;y++) for(let x=0;x<view.width;x++) {
              if(!mask[y*view.width+x]) continue;
              const phase=Math.sin(y*.41+time*2.1+Math.sin(x*.067+y*.15)*.72);
              if(phase>.92 && Math.cos(x*.19-y*.32-time)>.15) {
                ctx.globalAlpha=.34*(phase-.92)/.08;
                ripple(ctx,x,y);
              }
            }
            ctx.restore();
          }
          scene.paintMotion(ctx,view,time);
        },
        drawEnemyFort(ctx,x,y,scale) {
          let canvas=palace;
          if(ctx.fortCut) {
            canvas=document.createElement("canvas");
            renderer.drawStack(canvas,congressStack,heading,
              {removeBottom:Math.floor(congressStack.count*ctx.fortCut.progress)});
            ctx.fortCut.stamped=true;
          }
          const size=scale*fortScale;
          ctx.drawImage(canvas,Math.round(x-congressStack.frameHalf*size),Math.round(y-congressStack.floor*size),
            Math.round(canvas.width*size),Math.round(canvas.height*size));
        }
      };
    }
  },3.5));
})();
