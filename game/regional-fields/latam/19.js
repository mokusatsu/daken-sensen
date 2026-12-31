"use strict";

(() => {
  const {box,oval,rod,taper}=fieldShapes;
  const {noise,clamp,hash}=createFieldTerrainGrid();
  const heading=battleArt.camera.heading,fortScale=1.84;
  const ease=t=>t<=0?0:t>=1?1:t*t*(3-2*t);

  // 主室の両側に小部屋がある木造家屋。正面の下屋は敷居の両脇だけに柱を立てる。
  function antiqueHouse(){
    const p=[
      box(0,-6,2,28,17,2,"umber"),box(0,-6,12,27,16,10,"tea"),
      box(0,-6,21,28,17,1,"umber"),
      box(0,10,9,7,2,9,"deep"),box(0,12,8,5,1,8,"ink"),
      box(0,12,17,8,1,1,"tan"),box(0,13,1,7,5,1,"wood"),
      box(-18,16,1,10,6,1,"tea"),box(18,16,1,10,6,1,"tea")
    ];
    for(let y=-21;y<=8;y+=4)p.push(box(-27,y,11,.6,.6,8,"wood"));
    for(const x of [-26,-20,-14,-8,8,14,20,26])p.push(box(x,10,11,.65,.7,9,"wood"));
    for(const sign of [-1,1]){
      const x=sign*17;
      p.push(box(x,11,11,5,1,6,"tan"),box(x,12,11,4,1,5,"deepTeal"),
        box(x,12,5,6,1,1,"iv"),box(x-6,13,11,2,1,5,"sea"),box(x+6,13,11,2,1,5,"sea"),
        box(sign*7,12,9,1,1,9,"tan"),box(sign*26,19,10,1,1,10,"umber"),
        rod(sign*26,19,13,sign*20,19,20,1.2,"tan"),box(sign*12,20,10,1,1,10,"wood"),
        box(sign*25,15,6,1,5,1,"wood"));
      for(const z of [9,13])p.push(box(x,13,z,3,.5,.6,"patina"));
    }
    // 妻側の通風窓と、軒下から下げた水入れ。
    p.push(box(-28,-9,11,1,6,6,"tan"),box(-29,-9,11,1,5,5,"deepTeal"),
      box(-29,-17,11,1,2,5,"sea"),box(-29,-1,11,1,2,5,"sea"),
      box(-30,-9,10,.65,4,.6,"patina"),box(-30,-9,13,.65,4,.6,"patina"),
      box(-29,-9,5,1,7,1,"iv"),rod(-21,19,18,-21,19,12,.8,"umber"),
      oval(-21,19,11,1.7,1.7,2,"tea"),oval(-21,19,8,3.4,3.3,3,"gold"),
      box(21,20,4,3,3,3,"clay"),rod(21,20,6,23,19,12,1.4,"moss"),
      rod(20,20,6,17,20,10,1.4,"lime"));
    for(let i=0;i<20;i++){
      const y=20-i;
      p.push(box(0,-6,22+i,27,y,1,i%4===0?"wood":"tea"));
    }
    p.push(box(-28,-6,29,1,5,3,"umber"));
    for(const z of [27,30,33])p.push(box(-29,-6,z,1,5,.6,"tan"));
    for(const sign of [-1,1]){
      for(let i=0;i<=22;i++){
        const y=-6+sign*i;
        p.push(box(0,y,43-i,31,.75,.9,i===22?"umber":"redTile"));
      }
      for(const x of [-29,-22,-14,-6,3,12,21,30])
        p.push(rod(x,-6,43,x,-6+sign*21,22,.83,"clay"));
      p.push(rod(-31,-6,43,-31,-6+sign*22,21,1.1,"iv"));
    }
    p.push(box(0,-6,44,32,1,1,"redTile"),box(0,20,19,28,1,1,"umber"));
    for(let i=0;i<=11;i++)p.push(box(0,13+i,23-i*.36,30,.85,1,"clay"));
    p.push(box(0,24,18,30,1,1,"tan"));
    for(const x of [-27,-19,-10,0,10,19,27])p.push(rod(x,13,24,x,24,20,.9,"redTile"));
    return p;
  }

  const colors={
    highSky:"#87c9dd",air:"#a2d8df",haze:"#c3e5dc",silver:"#deedd8",
    farSlope:"#7097a0",gully:"#446d76",basin:"#38696b",rain:"#376751",laurel:"#527b53",
    thicket:"#658641",elfin:"#799642",buttress:"#7f7972",scar:"#a9a18a",shadowRock:"#54585e",
    bracken:"#638943",fringe:"#72954c",fern:"#82a14b",grass:"#91af5b",herb:"#a4bc65",
    sage:"#b4c670",loam:"#9d694c",clay:"#b88054",track:"#d3a36b",dust:"#e0b979",
    litter:"#c19959",root:"#76513e",plank:"#b57e51",wood:"#885742",stone:"#a5947c",
    plantain:"#537b41",pine:"#698844",tilth:"#9f7850",yard:"#ba895c",husk:"#c69466"
  };

  // 西の谷を挟む二峰。頂部から岩脈に沿って張り出す肩と谷筋を別々にたどる。
  function pitons(u,v,leaf,stone){
    const dx=u-279,dy=v+300,px=u-632,py=v+318;
    const broadX=dx-.22*dy, broadY=dy+.26*dx;
    const shoulder=Math.hypot(broadX/(broadX<0?202:169),broadY/(broadY<0?185:132));
    const ravine=Math.sin((broadX-.23*broadY)*.062+1.7*leaf)+.6*Math.cos(broadY/19+stone*1.7);
    const ledge=1-Math.min(1,Math.abs(broadX+55+.19*broadY)/50);
    const gros=158-149*Math.pow(shoulder,1.08)+
      Math.min(1,shoulder*4)*(10*ravine+24*(leaf-.5)+12*(stone-.5)+ledge*22);
    const spur=px+.25*py,cut=py-.21*px;
    const spine=Math.hypot(spur/(spur<0?105:132),cut/(cut<0?159:124));
    const seam=Math.sin((spur+.36*cut)*.096+1.9*leaf)+.44*Math.sin(spur*.18-cut*.07+stone*2.5);
    const petit=253-246*Math.pow(spine,.95)+Math.min(1,spine*5)*
      (seam*13+16*(stone-.5)+28*(leaf-.5)+12*Math.sin(cut/20));
    const ridgeV=-327-35*Math.sin((u-327)/124)-14*Math.sin(u/43);
    const ridge=95-56*Math.abs((v-ridgeV)/99)-.18*Math.abs(u-458)+41*(leaf-.5)+20*(stone-.5);
    const shoulderLow=80-Math.hypot((u-130)*.37,(v+306)*.52)+36*(leaf-.5);
    const apron=85-Math.hypot((u-767)*.48,(v+281)*.55)+41*(stone-.5);
    const h=Math.max(gros,petit,ridge,shoulderLow,apron);
    if(h>1){
      let material;
      if(h===petit){
        const wall=seam+.8*stone;
        material=spine<.115?"elfin":wall<-.83?"shadowRock":
          (Math.abs(spur-.31*cut+11)<15+stone*7&&spine<.86)?"scar":
          wall<.12&&cut>4?"buttress":wall>1.1?"thicket":leaf>.39?"laurel":"rain";
      }else if(h===gros){
        const bluff=ravine+stone;
        material=shoulder<.115?"elfin":(bluff<-.56&&broadY>8)?"buttress":
          bluff<-.04&&broadX>4?"shadowRock":stone>.72?"thicket":leaf>.48?"laurel":"rain";
      }else{
        material=leaf>.68?"laurel":h<32?"gully":h<53?"basin":stone>.36?"rain":"thicket";
      }
      return {z:h-108.5,material};
    }
    // 谷の向こうに霞む裾野。雲の高さは投影した地平線にそろえる。
    const side=.77715*(u-500)-.62932*v,depth=.62932*(u-500)+.77715*v;
    const edge=depth+490+58*Math.sin(side/115)+27*leaf+22*stone;
    if(edge>0)return {z:-108.5,material:edge<68?"farSlope":edge<139?"gully":"basin"};
    const cloud=noise((side+80)/143,depth/22)+.47*stone;
    return {z:-108.5,material:cloud>1.12?"silver":edge> -78?"haze":edge> -159?"air":"highSky"};
  }

  // 果樹園を下る周回路、尾根の道から張り出す見晴らし台、木段の上下の踊り場。
  const walks=indexTerrainFeatures([
    {shape:"strip",width:21,edge:9,points:[[145,1],[218,79],[232,159],[246,242],[222,294],
      [201,331],[219,369],[219,420],[228,468],[287,496],[357,552],[416,606],[482,628],[530,623],[530,585]]},
    {shape:"strip",width:16,edge:6,points:[[218,371],[189,357],[155,351]]},
    {shape:"strip",width:20,edge:7,points:[[270,-34],[219,-81],[163,-143],[139,-215],[135,-265]]},
    {shape:"strip",width:24,edge:9,points:[[618,51],[574,124],[547,186],[530,243],[530,358]]},
    {shape:"strip",width:18,edge:8,points:[[530,623],[595,624],[701,533],[787,496],[832,449],
      [855,384],[846,298],[807,181],[768,34]]},
    {shape:"strip",width:16,edge:9,points:[[865,-4],[949,-98],[1029,-107],[1148,-60],[1225,30],[1330,86],[1414,140],[1501,142],[1618,185]]}
  ]);
  function terrainAt(u,v){
    const wide=noise(u/92+16,v/81), leaf=noise(u/37,v/36+29),stone=noise(u/11+63,v/14);
    const fleck=hash(Math.round(u/3.5),Math.round(v/3.5));
    const rim=-211-11*Math.cos(u/82)-24*wide-10*leaf-112*Math.exp(-(((u-135)/83)**2))
      -44*Math.exp(-(((u-764)/300)**2));
    let z=0,material=wide>.68?"herb":wide+leaf<.66?"fern":"grass";
    if(v<rim){
      const edge=rim-v;
      const peaks=pitons(u,v,leaf,stone);
      const bank=-edge*(1.94-.6*wide);
      if(bank<peaks.z)return peaks;
      return {z:bank,material:edge<13?"bracken":edge<44?(leaf>.62?"buttress":"laurel"):"rain"};
    }
    if(v< -209){
      if(Math.abs(u-135)<=51&&v<=-237){
        if(v>=-293)return {z:7,material:(Math.round(v/3.5)&3)===0?"wood":"plank"};
        z=7*(1-ease((-293-v)/13));
      }else if(Math.abs(u-135)<55&&v< -217){
        z=Math.min(7,(-217-v)*.35);
      }
      material=v<rim+12?"bracken":leaf>.57?"fringe":"fern";
    }
    if(u< -24&&v>rim){
      z+=ease((-u-24)/220)*(15+68*wide+20*leaf)*(1-ease((v-65)/146));
      if(u< -23-57*leaf+11*Math.sin(v/35))material=wide>.64?"thicket":leaf>.57?"laurel":"bracken";
    }
    if(v>209){
      const bed=clamp((v-403)/192,0,1), fold=ease((v-420)/273);
      const slope=-38.5*bed+fold*(26*(wide-.5)+12*(leaf-.5)-12);
      const rise=3.5*clamp(Math.floor((v-210)/10.5),0,10);
      const steps=clamp(Math.floor((v-381.5)/10.5)+1,0,21);
      const terrace=rise-steps*3.5;
      const d=Math.abs(u-530);
      const knoll=ease((182-d+12*leaf)/121);
      z=slope+(terrace-slope)*knoll;
      if(v>315&&v<382&&d<51)return {z:35,material:stone>.63?"dust":"track"};
      if(v>=381.5&&v<602&&d<29){
        return {z:terrace,material:Math.round(v/3.5)%3===1?"root":leaf>.61?"dust":"track"};
      }
      if(v>220.5&&v<=315&&d<=23)
        return {z:rise,material:Math.round(v/3.5)%3===0?"stone":"track"};
      if(d<48&&v<598)material=stone>.64?"thicket":"bracken";
      if(u<245&&v<432&&v>267){
        const yard=Math.hypot((u-134)/74,(v-353)/71);
        const mill=Math.hypot((u-177)/28,(v-400)/26);
        if(yard<1||mill<1)return {z:0,material:leaf>.71?"clay":stone>.36?"yard":"husk"};
      }
      if(v>340&&d>60){
        const contour=v+.18*u+23*Math.sin(u/101)+11*wide;
        const row=contour-25*Math.floor(contour/25);
        if((u<408&&v>493)||(u>653&&u<888&&v<546&&v>366)){
          material=row<5?"tilth":row<10?"plantain":stone>.57?"fringe":"pine";
        }else material=leaf+stone>1.27?"fringe":"fern";
      }
      if(v>613)material=wide>.62?"rain":leaf>.54?"laurel":"thicket";
    }
    if(u>964){
      const advance=u-964-28*Math.sin((v+6)/85);
      if(advance>0){
        const beds=advance+.09*v+8*wide;
        z-=3.5*clamp(Math.floor(advance/73),0,12);
        const row=beds-22*Math.floor(beds/22);
        material=advance<22?"fern":row<6?"tilth":row<11?"plantain":leaf>.4?"pine":"bracken";
        if(advance>308)material=leaf>.45?"laurel":"thicket";
      }
    }
    if(v>rim+5&&v<=209&&u>=-24&&u<964){
      if(leaf+wide>1.4)material="sage";
      if(fleck>.955&&stone>.48)material="herb";
      if(fleck<.055)material="fringe";
      const ds=Math.hypot((u-72)/88,v/59);
      if(ds<1+.16*(leaf-.5))return {z:0,material:leaf>.63?"litter":stone>.64?"dust":"track"};
      const t=clamp((u-76)/849,0,1);
      const center=-58*Math.sin(2*Math.PI*t)+12*Math.sin(4*Math.PI*t)+10*Math.sin(Math.PI*t);
      const along=Math.abs(v-center-9*(wide-.5));
      const width=28+10*wide+5*stone;
      if(u>75&&u<966&&along<width+12){
        if(along<width-7)material=stone>.65&&fleck<.57?"dust":"track";
        else if(along<width)material=leaf>.52?"litter":"clay";
        else if(fleck>.31)material="litter";
      }
    }
    for(const strip of walks(u,v)){
      const w=strip.weight(u,v);
      if(w>.54)material=stone>.69?"dust":"track";
      else if(w>.17+.19*fleck)material="litter";
    }
    return {z,material};
  }
  const terrain={
    base:"land",colors,color:colors.haze,features:[],sample:terrainAt,
    walkableMaterials:new Set(["grass","fern","herb","sage","fringe","track","dust","clay","litter"]),
    build(renderer,camera){return bakeRegionalSurface(renderer,camera,this,332,33,[.73,.84,.93,1,1.08,1.16,1.24]);}
  };

  function lookout(){
    const p=[box(0,-16,10,30,1,1,"wood"),box(0,-16,5,30,1,1,"tea"),
      box(-24,1,4,3,10,1,"tea"),box(-27,1,8,1,10,1,"tan")];
    for(const side of [-1,1]){
      p.push(rod(side*29,-16,10,side*29,14,10,1.15,"wood"),
        rod(side*29,-16,5,side*29,14,5,1,"tea"),
        rod(side*29,13,0,side*29,13,11,1.25,"umber"),
        rod(side*29,-15,0,side*29,3,10,.9,"tan"));
    }
    for(const x of [-29,-9,12,29])p.push(rod(x,-16,0,x,-16,11,1.3,"umber"));
    for(const y of [-9,10])p.push(box(-24,y,2,2,1,2,"umber"));
    return p;
  }

  function cassavaShed(){
    const p=[
      box(-9,1,5,12,10,5,"sandstoneGray"),box(-10,11,4,6,1,4,"charcoal"),
      oval(-9,0,11,13,12,1.9,"charcoal"),oval(-7,0,13,8,7,1,"gold"),
      box(15,-7,9,8,6,1.5,"tan"),taper(16,4,0,9,4,7,1,"wood"),
      oval(16,4,10,6,6,1.3,"iv"),rod(14,2,9,20,-3,21,1.5,"tea"),
      box(0,-16,14,26,1,13,"wood"),box(0,-14,18,23,1,1,"tan"),
      box(0,-16,27,28,2,2,"umber"),box(0,16,24,28,1,1,"umber"),
      rod(-25,-15,26,-25,16,24,1.5,"tea"),rod(25,-15,26,25,16,24,1.5,"tea")
    ];
    for(const x of [-25,25]){
      p.push(rod(x,-16,0,x,-16,26,2,"umber"),rod(x,16,0,x,16,25,1.8,"wood"),
        rod(x,15,16,x,7,24,1.5,"tea"),rod(x,16,18,x*.68,16,24,1.5,"tan"));
    }
    for(const y of [-13,-4])p.push(box(15,y,4,7,1,4,"tea"));
    for(let i=0;i<=16;i++)p.push(box(0,-2,24+i,31-i*.55,22-i*1.25,.95,
      (i===0||i===6||i===12)?"wood":"tan"));
    p.push(box(0,-2,41,23,2,1,"tea"));
    return p;
  }

  // 葉脈の弓なりの曲線に沿って面を広げ、先端では細く折り下げる。
  function blade(x,y,z,ex,ey,ez,arch,width,tint){
    const p=[],d=Math.hypot(ex-x,ey-y)||1;
    let prev=[x,y,z];
    for(let i=1;i<=7;i++){
      const t=i/7,cx=x+(ex-x)*t,cy=y+(ey-y)*t,cz=z+(ez-z)*t+arch*4*t*(1-t);
      const r=width*Math.sin(Math.PI*t)**.76;
      const a=-(ey-y)*r/d,b=(ex-x)*r/d;
      p.push(rod(...prev,cx,cy,cz,1.25,tint),
        rod(cx-a,cy-b,cz-.26*r,cx+a,cy+b,cz+.08*r,1.6,tint));
      prev=[cx,cy,cz];
    }
    return p;
  }
  function ridgeFarm(set){
    set("若いバナナと紫の花房",710,338,1.13,6,[
      rod(-5,4,0,-3,1,34,3.6,"moss"),rod(8,-8,0,10,-7,23,2.3,"lime"),
      ...blade(-3,1,26,-27,-8,29,11,6.5,"moss"),...blade(-3,1,29,15,-15,46,5,7,"lime"),
      ...blade(-3,1,30,-5,-12,53,6,5,"moss"),...blade(-3,1,29,-20,19,21,12,7,"lime"),
      ...blade(-3,1,32,23,6,23,14,6,"moss"),...blade(10,-7,23,32,-6,15,10,5,"lime"),
      ...blade(9,-7,21,24,-25,32,6,6,"moss"),...blade(11,-8,21,9,11,14,9,5,"moss"),
      rod(-3,0,30,-11,-7,22,1.8,"moss"),oval(-11,-7,20,4,4,6,"lime"),
      oval(-12,-7,12,2.8,3,5,"berry")
    ]);
    set("パイナップル畑の大株",1060,121,1.12,25,[
      ...blade(-8,2,1,-29,6,14,6,3.8,"moss"),...blade(-7,2,1,-21,-12,24,5,3,"lime"),
      ...blade(-8,3,1,-19,23,12,6,4,"moss"),...blade(-7,2,2,2,-22,16,8,4,"moss"),
      ...blade(-8,2,2,4,13,17,5,3,"lime"),...blade(-7,2,2,3,-8,21,3,3,"lime"),
      rod(-7,3,0,-8,3,16,2,"moss"),oval(-8,3,16,4.4,4.5,6.5,"sun"),
      rod(-8,3,21,-12,1,27,1.4,"moss"),rod(-8,3,21,-6,4,29,1.6,"lime"),
      rod(-8,3,21,-3,5,26,1.3,"moss"),
      ...blade(16,-1,0,27,-18,13,6,3,"lime"),...blade(16,-1,0,31,8,12,4,3.8,"moss"),
      ...blade(16,-1,1,10,-21,14,8,3,"moss"),...blade(16,-1,2,14,20,10,5,3,"lime"),
      rod(16,-1,0,17,0,13,3,"moss"),oval(17,0,15,4,4,6,"gold"),
      rod(17,0,19,14,-3,25,1.6,"moss"),rod(17,0,18,21,1,26,1.6,"lime")
    ]);
    set("ヘリコニアの赤い苞",395,313,1.04,-18,[
      ...blade(2,1,1,-19,2,20,6,4.8,"moss"),...blade(3,0,2,24,11,13,8,6,"moss"),
      ...blade(-2,3,2,1,-17,22,6,5,"lime"),...blade(1,1,3,-13,20,11,8,3,"moss"),
      rod(0,0,0,-4,0,27,1.1,"moss"),rod(5,3,0,12,6,22,1,"moss"),
      rod(-4,0,14,-11,0,20,2,"red"),rod(-4,0,18,2,-2,24,2,"sun"),
      rod(-4,0,22,-9,0,28,2,"red"),rod(-4,0,24,0,0,30,1.6,"sun"),
      rod(10,6,13,17,6,18,2,"red"),rod(11,6,18,7,5,22,1.8,"sun"),rod(12,6,20,16,6,25,1.5,"red")
    ]);
    set("木段のトーチジンジャー",422,418,1.2,46,[
      ...blade(-6,3,1,-24,10,19,6,4,"moss"),...blade(-5,1,0,5,-19,22,7,5,"moss"),
      ...blade(5,-4,1,25,-8,17,8,5,"lime"),...blade(0,6,0,15,21,12,6,4,"moss"),
      rod(-6,0,0,-12,-2,29,1.2,"moss"),taper(-12,-2,28,4,2,5,1,"berry"),
      oval(-12,-2,33,4,4,3,"pink"),oval(-12,-2,36,2,2,2,"red"),
      rod(0,7,1,5,10,23,1.4,"moss"),oval(5,10,23,4,4,3,"red"),oval(5,10,26,2,2,3,"pink"),
      rod(5,0,1,15,-3,29,1.3,"lime"),oval(15,-3,30,3.5,3,4,"berry"),oval(15,-3,33,2,2,2,"pink")
    ]);
    set("手前のマンゴー",275,628,1.63,-21,[
      rod(0,0,0,-4,-2,26,4.8,"umber"),rod(-4,-2,21,-23,4,30,2.7,"wood"),
      rod(-3,-1,14,14,7,24,3,"wood"),rod(15,7,24,23,5,29,2,"umber"),
      rod(-2,0,18,-1,-18,37,2.4,"tea"),oval(-19,7,32,16,14,10,"moss"),
      oval(-12,-10,35,20,16,11,"deepTeal"),oval(19,9,31,16,15,11,"moss"),
      oval(1,-16,40,18,14,13,"moss"),oval(6,7,38,23,16,12,"moss"),
      oval(-8,4,46,16,14,10,"lime"),oval(20,-6,42,13,12,9,"moss"),
      oval(17,21,25,2,2,3,"sun"),oval(-19,16,25,2,2,3,"gold"),oval(-24,13,25,2.2,2.2,3.6,"sun")
    ]);
    set("幹に実のなるヒョウタンノキ",79,442,1.24,77,[
      rod(-2,0,1,0,0,27,3,"wood"),rod(-1,2,16,-19,4,32,2.3,"umber"),
      rod(-10,3,25,-20,-7,28,1.8,"tea"),rod(0,0,20,15,2,37,2.7,"wood"),
      rod(15,2,37,26,0,39,1.6,"wood"),oval(-20,-7,35,13,14,11,"moss"),
      oval(-16,10,34,13,13,8,"lime"),oval(1,-6,40,16,14,13,"moss"),
      oval(15,5,42,14,10,10,"lime"),oval(24,1,36,10,9,8,"moss"),
      oval(4,1,13,4.5,4,5,"lime"),oval(-13,6,19,4,4,4.5,"gold"),oval(9,5,24,5,5,6,"moss")
    ]);
    set("段畑のサワーソップ",894,411,1.44,13,[
      rod(0,0,0,2,1,34,3.5,"wood"),rod(1,0,16,-13,-1,27,2.4,"umber"),
      rod(2,1,22,13,5,30,2,"tea"),oval(-17,-4,29,12,13,12,"moss"),
      oval(13,7,35,15,11,13,"moss"),oval(-7,6,39,15,13,15,"moss"),
      oval(6,-3,46,12,12,11,"lime"),oval(5,-11,32,13,12,14,"moss"),
      oval(-11,7,22,3.3,3.2,6,"lime"),oval(13,10,21,4,3,6,"lime")
    ]);
    set("分かれ道のグアバ",293,342,1.22,42,[
      rod(0,0,0,2,-2,17,3.3,"tea"),rod(1,-1,8,14,1,23,2.5,"tan"),
      rod(2,-2,15,-12,-3,26,1.8,"wood"),rod(2,-2,15,2,-14,29,2.2,"tea"),
      oval(-17,0,29,15,14,11,"moss"),oval(-6,4,31,12,13,12,"lime"),
      oval(11,-2,28,16,17,12,"moss"),oval(1,-11,36,16,12,9,"moss"),
      oval(-17,11,25,2.5,2.5,2.3,"gold"),oval(-10,14,28,1.8,2,1.8,"sun"),
      oval(17,10,29,2.5,2,2.2,"gold")
    ]);
    set("カサバ小屋裏のパパイヤ",17,266,1.25,12,[
      rod(0,0,0,5,-1,32,3.2,"tea"),rod(5,-1,29,3,-1,45,2.4,"lime"),
      rod(3,-1,41,-15,-10,49,1.2,"lime"),rod(3,-1,42,22,-7,48,1.25,"moss"),
      rod(3,-1,40,-14,12,43,1.4,"moss"),rod(3,-1,41,18,15,42,1.3,"lime"),
      oval(-16,-10,48,10,8,4,"moss"),oval(-23,-8,46,6,7,4,"moss"),
      oval(21,-8,48,12,9,5,"moss"),oval(18,16,41,10,9,4,"lime"),
      oval(-14,13,43,12,8,5,"moss"),oval(0,1,51,12,14,6,"lime"),
      oval(0,2,35,3,3,5,"moss"),oval(4,4,32,3,3,5,"lime"),oval(9,0,34,3.4,3,5,"sun")
    ]);
    set("菜園の唐辛子とオクラ",650,456,1.27,-18,[
      rod(-12,0,1,-15,0,25,1.5,"moss"),oval(-21,2,15,8,5,4,"lime"),
      oval(-8,2,22,8,5,4,"moss"),rod(-15,1,14,-11,0,23,1.8,"lime"),
      rod(-15,1,19,-19,0,28,1.7,"moss"),oval(12,-7,9,13,12,9,"moss"),
      oval(17,5,12,11,9,8,"lime"),oval(7,6,12,8,9,7,"moss"),
      rod(17,14,13,16,15,9,1.5,"red"),rod(9,12,17,8,13,12,1.5,"sun"),
      rod(3,11,12,1,13,8,1.5,"red")
    ]);
  }

  function hillside(set){
    set("農家の庭のホウオウボク",-96,106,1.51,-8,[
      rod(-1,0,0,2,-3,21,4.1,"umber"),rod(2,-3,14,-21,1,37,3,"wood"),
      rod(2,-3,17,18,8,28,3.5,"tea"),rod(15,7,25,26,3,39,2,"wood"),
      rod(0,-3,19,6,-19,36,2.3,"umber"),rod(-10,1,28,-10,15,32,2,"wood"),
      oval(-19,2,36,16,15,7,"moss"),oval(-8,11,36,17,13,9,"moss"),
      oval(18,5,39,17,16,8,"moss"),oval(7,-13,41,20,18,9,"moss"),
      oval(22,6,44,11,10,6,"red"),oval(6,-14,48,14,11,6,"red"),
      oval(-17,-4,41,14,13,6,"red"),oval(-11,13,41,11,10,6,"sun"),
      oval(-1,3,45,16,11,7,"red"),oval(14,14,42,10,7,4,"redTile")
    ]);
    set("谷側のパンノキ",43,-226,.73,-22,[
      rod(0,0,0,-2,0,23,3.4,"umber"),rod(0,1,15,-13,-4,31,2.3,"wood"),
      rod(-2,0,21,12,3,28,2.6,"wood"),oval(-15,-4,29,16,13,12,"moss"),
      oval(9,4,30,16,16,12,"moss"),oval(-4,0,40,14,12,10,"lime"),
      oval(10,-9,38,12,14,8,"moss"),oval(15,11,22,3,3,3,"lime")
    ]);
    set("クレオールの庭の大きな葉",-40,185,1.04,18,[
      ...blade(-4,5,0,-27,1,15,7,6,"moss"),...blade(-2,5,1,-11,23,13,10,5,"lime"),
      ...blade(-5,3,1,13,20,22,6,5,"moss"),...blade(-3,3,3,-8,-16,28,7,7,"lime"),
      ...blade(7,0,0,29,-7,14,7,6,"moss"),...blade(7,0,1,16,-20,22,8,6,"moss")
    ]);
    set("展望台の脇のハイビスカス",219,-241,.92,-10,[
      rod(0,0,0,-2,-2,18,1.8,"moss"),oval(-12,1,12,14,13,10,"moss"),
      oval(8,1,10,16,14,10,"moss"),oval(4,-4,19,14,11,7,"lime"),
      oval(-12,9,19,3.5,4,3,"red"),oval(16,9,16,3.7,4,3.3,"red"),
      oval(8,-3,25,3,3,2.5,"pink"),oval(-17,9,13,2,2,2,"sun")
    ]);
    set("西の草地のシダ",413,-221,.96,-41,[
      ...blade(0,0,0,-21,3,7,9,3.6,"lime"),...blade(1,1,1,-17,-12,11,5,4,"moss"),
      ...blade(0,0,0,22,-3,5,9,4,"lime"),...blade(0,0,1,8,17,6,6,5,"moss"),
      rod(-4,0,0,-6,-1,22,1.6,"moss"),oval(-5,0,21,3,3,3,"lime")
    ]);
    set("崖際の香草と石",557,-218,1.12,35,[
      oval(-13,2,3,11,8,5,"sandstoneGray"),oval(-2,0,5,8,8,7,"stoneShade"),
      rod(8,-4,0,11,2,22,2,"moss"),rod(7,0,0,1,1,18,1.6,"lime"),
      rod(7,0,0,18,9,16,1.8,"moss"),rod(11,2,0,14,-4,24,1.3,"lime"),
      oval(18,-8,7,8,7,8,"moss"),oval(24,-4,5,6,6,6,"lime")
    ]);
    set("鞍部の見えるカシューナッツの木",686,-230,1.12,-35,[
      rod(0,0,0,-9,1,23,3.1,"wood"),rod(-8,1,18,-23,-5,25,2.1,"tea"),
      rod(-3,0,10,12,6,19,2.3,"wood"),rod(11,6,19,23,0,24,2.2,"umber"),
      oval(-19,-3,28,15,13,9,"moss"),oval(-5,-7,32,15,15,12,"moss"),
      oval(12,5,26,19,14,11,"moss"),oval(21,0,29,12,10,8,"lime"),
      oval(-2,8,32,14,10,7,"lime"),oval(14,17,22,1.8,2,3,"red"),
      oval(10,16,24,2,2,3,"sun"),oval(-14,8,25,2.4,2,3,"sun")
    ]);
    set("火山岩に根付いたアロエ",813,-231,1.11,-14,[
      oval(4,1,3,18,12,5,"stoneShade"),oval(9,-2,8,11,10,5,"sandstoneGray"),
      rod(-11,5,4,-26,12,17,2.1,"moss"),rod(-11,5,4,-16,0,24,2.3,"lime"),
      rod(-11,5,4,-1,12,19,2,"moss"),rod(-11,5,4,-28,-9,11,1.9,"lime"),
      rod(-11,5,4,-19,18,12,2,"lime"),rod(-11,5,4,-2,0,23,1.8,"moss")
    ]);
    set("畑上のアボカド",965,-231,1.51,-9,[
      rod(0,0,0,1,0,29,3.4,"umber"),rod(1,0,19,14,-11,27,2.5,"tea"),
      rod(0,0,13,-7,7,22,2.8,"wood"),rod(-7,7,21,-16,7,26,1.8,"tea"),
      oval(13,-9,31,15,16,14,"moss"),oval(-15,10,29,14,11,10,"moss"),
      oval(6,9,31,15,13,15,"deepTeal"),oval(-8,-8,39,17,14,14,"moss"),
      oval(0,-3,47,15,11,9,"lime"),oval(9,8,42,11,11,9,"moss")
    ]);
    set("北のバナナと巻き葉",1109,-19,1.37,29,[
      rod(-5,-6,0,-6,-5,25,3.8,"lime"),rod(4,3,0,6,6,33,4.1,"moss"),
      ...blade(-6,-5,24,-27,-12,21,14,7,"moss"),...blade(-6,-5,21,-21,10,35,8,7,"lime"),
      ...blade(-6,-5,23,3,-25,32,8,6,"moss"),...blade(6,6,32,-10,23,24,12,7,"moss"),
      ...blade(6,6,30,26,16,33,11,6,"lime"),...blade(6,6,32,26,-9,23,14,7,"moss"),
      ...blade(6,6,33,9,-4,53,5,5,"lime"),rod(9,0,32,9,-1,52,1.2,"moss"),
      oval(-8,-3,19,4,4,5,"gold")
    ]);
    const palm=[
      rod(1,0,0,4,-1,18,3.8,"umber"),rod(4,-1,16,2,1,34,3.2,"wood"),
      rod(2,1,32,-4,3,46,2.7,"tan"),oval(-4,3,44,4,5,3,"moss")
    ];
    for(const [x,y,h,sag,w,m] of [[-31,5,32,10,4,"moss"],[-23,23,39,12,4,"lime"],
      [-22,-17,45,10,4,"moss"],[-6,-24,38,13,5,"lime"],[21,-14,38,11,4,"moss"],
      [28,9,42,12,5,"lime"],[13,28,30,12,5,"moss"],[2,9,56,4,3,"lime"]]){
      palm.push(...blade(-4,3,45,x,y,h,sag,w,m));
    }
    palm.push(oval(-9,7,42,3,3,3.6,"gold"),oval(-3,8,42,3,3,3,"tea"),oval(-7,1,40,3,3,3,"lime"));
    set("丘の北端のココヤシ",1260,103,1.64,-14,palm);
    set("東斜面のベニノキ",1141,267,1.39,33,[
      rod(-1,0,0,-1,0,17,2.7,"wood"),rod(-1,0,9,-18,2,24,2.4,"wood"),
      rod(-1,0,16,15,-4,26,2.3,"tea"),oval(-17,0,24,14,14,11,"moss"),
      oval(12,-3,28,15,13,12,"moss"),oval(-3,2,29,14,14,13,"lime"),
      oval(7,8,23,13,12,8,"moss"),oval(-17,4,33,5,4,4,"red"),
      oval(-2,6,40,5,4,4,"red"),oval(8,18,25,5,4,4,"redTile"),
      oval(19,4,35,4.6,4,4.3,"red")
    ]);
    set("土手のキャッサバ",1005,351,1.38,-35,[
      rod(0,1,0,4,3,22,1.8,"tea"),rod(3,1,12,-12,-4,17,1.3,"moss"),
      rod(2,2,13,15,4,20,1.6,"moss"),rod(-2,2,6,-9,11,13,1.5,"moss"),
      oval(-10,-5,19,10,7,3,"moss"),oval(-15,-5,18,4,11,3,"moss"),
      oval(15,5,21,11,4,4,"lime"),oval(15,5,22,5,10,3,"lime"),
      oval(3,2,25,12,5,4,"moss"),oval(3,1,25,5,12,4,"moss"),
      oval(-9,11,14,9,7,3,"lime")
    ]);
    set("山裾に重なる樹冠",558,792,1.83,60,[
      rod(0,0,0,-7,0,34,5,"umber"),rod(-6,0,25,18,4,39,3,"wood"),
      oval(15,4,42,19,17,16,"moss"),oval(-14,-5,35,21,16,17,"moss"),
      oval(10,-13,41,18,20,15,"deepTeal"),oval(-1,8,39,19,17,16,"moss"),
      oval(-11,-13,47,15,15,12,"lime")
    ]);
    set("高みのパッションフルーツ棚",1272,-77,1.39,94,[
      rod(-28,-4,0,-28,-4,18,1.6,"wood"),rod(28,-4,0,28,-4,19,1.7,"tea"),
      rod(-27,-4,17,28,-4,18,1.3,"umber"),rod(0,-4,0,-2,-4,19,1.4,"umber"),
      oval(-15,0,18,16,11,7,"moss"),oval(3,-4,19,16,11,8,"lime"),oval(18,-3,19,15,10,6,"moss"),
      oval(21,1,11,2,2,3,"plum"),oval(-10,6,10,2.3,2.5,3,"plum")
    ]);
  }

  function trail(set){
    set("カイ・カサヴの焼き場",132,353,1.52,12,cassavaShed());
    set("木鉢とすりこぎ",179,401,1.12,-8,[
      taper(4,0,0,10,5,10,.82,"tea"),oval(4,0,10,9,7,1.8,"umber"),
      oval(5,1,11,6,5,1.3,"tan"),rod(6,1,11,15,3,26,1.8,"wood"),
      rod(-19,4,1,-11,14,2,2.5,"tea"),rod(-16,1,2,-6,10,2,2.4,"wood"),
      rod(-15,2,4,-8,13,4,2.5,"tan")
    ]);
    set("西の張り出し展望台",135,-265,1.6,90,lookout());
    set("丸太段の道標",597,372,1.17,65,[
      rod(0,0,0,0,0,22,1.6,"umber"),box(-3,0,18,13,1,3,"wood"),
      rod(-15,0,20,-18,0,18,1.55,"tea"),rod(-15,0,16,-18,0,18,1.55,"tea"),
      box(-7,1,18,4,1,.65,"iv"),box(4,1,18,3,1,.65,"tan"),
      box(4,0,11,10,1,2.4,"moss"),box(1,1,11,4,1,.8,"iv")
    ]);
    // 段の傾きは踏み面10.5に対して高さ3.5。手すりは丸太五段ごとに柱を共有する。
    for(const [u,side] of [[498.5,"南"],[561.5,"北"]]){
      for(let i=0;i<4;i++){
        const p=[rod(0,0,0,0,0,10,1.25,"wood"),rod(0,0,10,30,0,20,1.05,"tan")];
        if(side==="南")p.push(rod(0,0,5,30,0,15,1,"umber"));
        else p.push(rod(1,0,1,13,0,14,1,"wood"));
        if(i===3)p.push(rod(30,0,10,30,0,20,1.3,"wood"));
        set("丸太段の"+side+"手すり"+(i+1),u,596.75-52.5*i,1.75,0,p);
      }
    }
    set("踊り場の腰掛け",490,348,1.05,0,[
      box(0,0,6,21,4,1.5,"tea"),box(0,-4,12,21,1,2,"wood"),
      rod(-15,0,0,-15,-3,12,1.5,"umber"),rod(15,0,0,15,-3,12,1.5,"umber"),
      rod(-15,3,0,-15,3,6,1.5,"wood"),rod(15,3,0,15,3,6,1.5,"wood")
    ]);
    set("山道の槍葉とつる草",390,645,1.31,26,[
      oval(-6,-7,6,16,11,8,"moss"),oval(13,0,8,15,15,9,"lime"),
      ...blade(0,5,2,-24,-12,23,9,5,"moss"),...blade(-3,3,2,3,22,26,9,5,"moss"),
      ...blade(0,0,3,-17,21,13,9,6,"lime"),...blade(0,0,3,20,-13,22,9,5,"moss")
    ]);
    set("小径の縁の赤土と溶岩",695,470,1.19,-27,[
      oval(-14,3,8,14,12,10,"stoneShade"),oval(5,0,4,13,9,7,"sandstoneGray"),
      oval(18,-4,4,7,11,6,"umber"),rod(5,2,0,-1,9,17,1.8,"moss"),
      rod(6,1,0,16,5,16,1.5,"moss"),rod(4,3,2,5,4,20,1.8,"lime")
    ]);
    set("畝端の籠と収穫物",1043,235,1.22,-14,[
      taper(-4,0,0,11,7,11,.78,"tea"),oval(-4,0,11,10,8,1,"umber"),
      oval(-8,1,12,4,3,4,"lime"),oval(1,1,12,4,4,5,"sun"),oval(-4,4,11,4,4,4,"gold"),
      rod(-12,-1,10,-8,-1,18,1,"tan"),rod(-8,-1,18,1,-1,18,1,"tan"),
      rod(1,-1,18,5,-1,10,1,"tan"),oval(13,1,4,5,6,4,"moss"),oval(17,6,3,5,5,3,"lime")
    ]);
  }

  // 反り返った剣状の葉。株ごとに葉先の方向と伸び方を変える。
  function spines(x,y,tips){
    const p=[];
    for(const [a,b,h,tint] of tips){
      const mx=x+(a-x)*.46,my=y+(b-y)*.46,mz=h*.75;
      p.push(rod(x,y,1,mx,my,mz,2.25,tint),rod(mx,my,mz,a,b,h,1.3,tint));
    }
    return p;
  }

  function lowerOrchard(set){
    set("木段の下の青いパイナップル",393,493,1.29,-19,[
      ...spines(-9,1,[[-30,3,12,"moss"],[-24,-13,17,"lime"],[-7,-16,23,"moss"],
        [-20,18,13,"lime"],[-29,12,8,"moss"],[-9,21,16,"moss"],[5,9,22,"lime"],[1,-13,20,"moss"]]),
      rod(-9,1,0,-10,2,16,2.1,"moss"),oval(-10,2,20,5,5,7,"lime"),
      rod(-10,2,25,-15,0,33,1.4,"moss"),rod(-10,2,25,-9,3,34,2,"lime"),
      rod(-10,2,25,-3,8,31,1.5,"moss"),
      ...spines(14,-4,[[12,-23,13,"moss"],[4,-12,16,"lime"],[23,-20,18,"moss"],
        [32,-4,8,"lime"],[22,10,13,"moss"],[11,14,12,"lime"],[15,-6,19,"moss"]])
    ]);
    set("丸太段の山側のショウガ",608,557,1.39,3,[
      ...blade(-6,5,1,-23,11,13,7,5,"moss"),...blade(-6,0,0,-12,-23,19,5,6,"lime"),
      ...blade(-5,2,2,-22,-11,23,8,6,"moss"),...blade(6,0,1,23,-4,14,7,4,"moss"),
      ...blade(6,1,0,14,21,12,6,5,"lime"),rod(-4,3,0,5,2,23,1.8,"moss"),
      oval(6,2,25,3.4,3.6,6,"red"),oval(4,3,26,2,2,3,"pink"),
      rod(8,0,0,18,2,18,1.4,"moss"),oval(19,2,20,3,3,5,"red")
    ]);
    set("稜線の下のバナナの株立ち",145,548,1.47,-11,[
      rod(0,0,0,-5,2,38,4.1,"moss"),rod(5,-6,0,12,-9,22,3,"lime"),
      ...blade(-5,2,35,14,21,18,19,7,"moss"),...blade(-6,2,37,-25,16,47,7,6,"lime"),
      ...blade(-5,2,38,-13,-20,46,8,7,"moss"),...blade(-6,2,36,15,-13,49,3,7,"lime"),
      ...blade(12,-9,22,20,-26,33,4,5,"moss"),...blade(12,-9,21,29,0,18,9,5,"lime"),
      ...blade(12,-9,21,6,9,9,10,6,"moss"),
      rod(-6,2,35,-17,-3,40,1.4,"moss"),rod(-17,-3,40,-32,-9,31,1.4,"moss"),
      rod(-12,-2,38,-14,5,35,2.2,"lime"),rod(-17,-3,40,-19,5,37,2.1,"lime"),
      rod(-21,-5,38,-25,3,33,2,"moss"),rod(-25,-6,35,-28,0,29,1.5,"moss"),
      oval(-8,1,28,5,4,6,"gold"),oval(-10,1,23,4,4,5,"sun")
    ]);
    set("カサバ小屋脇の根菜の葉",23,359,1.19,67,[
      rod(-12,5,1,-15,7,17,1.3,"moss"),oval(-17,5,19,11,7,5,"moss"),
      rod(-9,4,1,-11,-11,17,1.2,"moss"),oval(-10,-12,18,9,10,4,"lime"),
      rod(5,1,1,16,8,12,1.8,"lime"),oval(15,8,13,13,7,4,"moss"),
      rod(5,1,1,15,-9,19,1.5,"moss"),oval(16,-8,20,11,9,5,"moss"),
      oval(1,-4,13,12,9,6,"lime")
    ]);
    set("ホウオウボクの奥の常緑林",-190,162,1.6,42,[
      rod(0,0,0,-1,3,30,4.5,"umber"),rod(-1,3,23,-18,2,35,3,"wood"),
      rod(0,3,19,17,7,33,2.5,"wood"),oval(-16,-3,32,18,15,15,"deepTeal"),
      oval(13,2,35,21,18,17,"moss"),oval(-2,14,34,21,17,13,"moss"),
      oval(-5,-11,43,19,19,17,"moss"),oval(10,-4,49,15,13,12,"lime")
    ]);
    set("畑の入り口のサクランボの茂み",-115,226,1.39,13,[
      rod(0,0,0,7,0,19,2.7,"wood"),rod(-8,-5,0,-15,-5,17,2.8,"tea"),
      oval(-14,-5,20,20,15,13,"moss"),oval(8,1,20,18,17,16,"moss"),
      oval(17,-6,24,13,11,12,"lime"),oval(-1,1,28,16,14,13,"moss"),
      oval(-6,10,23,9,10,8,"lime"),oval(-10,-4,34,10,9,8,"moss"),
      oval(6,13,25,2.4,2.4,3,"red"),oval(10,14,24,2.4,2.4,3,"red"),
      oval(-11,18,20,2,2,3,"redTile")
    ]);
    set("家の妻側に咲くハイビスカス",-45,59,1.36,28,[
      oval(0,0,9,16,15,11,"moss"),oval(-9,11,13,13,10,11,"lime"),
      oval(9,-3,16,12,11,12,"moss"),oval(5,12,12,9,9,10,"moss"),
      oval(-9,8,22,4,4,4,"red"),oval(-17,13,17,3.3,3.5,3.3,"sun"),
      oval(3,13,19,4.5,4,4,"red"),oval(11,1,25,4,4,3,"pink"),
      oval(-12,16,22,1.6,1.5,2,"gold"),oval(6,16,20,1.5,2,1.5,"gold")
    ]);
    set("家の裏のパパイヤの若木",14,-157,1.12,-4,[
      rod(-1,-2,0,3,0,24,2.7,"moss"),rod(3,0,23,-17,-5,32,1.4,"moss"),
      rod(3,0,23,18,2,30,1.3,"lime"),rod(3,0,26,-2,14,28,1.5,"moss"),
      oval(-15,-4,32,11,7,4,"lime"),oval(-2,15,27,10,8,4,"moss"),
      oval(17,2,30,10,9,4,"moss"),oval(3,0,35,11,11,6,"lime"),
      oval(5,4,20,3,3,5,"moss"),oval(-1,4,19,2.5,2.5,4,"gold")
    ]);
    set("農園の縁のグアバの若木",772,365,1.17,11,[
      rod(-3,0,0,5,1,20,2,"tea"),rod(1,0,6,-12,4,14,1.8,"wood"),
      oval(-9,5,17,14,10,11,"moss"),oval(10,-3,20,13,13,11,"lime"),
      oval(4,5,26,12,10,9,"moss"),oval(-9,-5,26,9,8,8,"lime"),
      oval(8,13,19,2.2,2,2.8,"sun"),oval(-10,11,24,2.3,2.3,2.4,"gold")
    ]);
    set("外に広がるアロエ",924,350,1.1,6,[
      ...spines(0,1,[[-24,5,12,"moss"],[-17,-17,19,"lime"],[12,-22,18,"moss"],[16,16,17,"moss"],
        [-8,18,13,"lime"],[-3,-8,24,"lime"],[1,10,20,"moss"],[24,3,7,"lime"]]),
      rod(0,0,2,-5,-3,28,1,"moss"),oval(-5,-3,29,2,2,5,"red")
    ]);
    set("南斜面の実生の木と大葉",331,759,1.5,5,[
      rod(-2,-5,0,-7,-5,30,3.7,"umber"),rod(-4,-5,20,-21,-1,33,2.3,"wood"),
      rod(-6,-4,22,6,-2,29,2,"tea"),oval(-19,7,34,15,14,13,"moss"),
      oval(1,0,36,18,17,16,"deepTeal"),oval(-10,-7,43,17,15,14,"moss"),
      oval(7,-8,42,12,14,11,"lime"),...blade(13,10,0,28,0,19,6,6,"moss"),
      ...blade(13,10,1,27,21,8,8,6,"lime"),...blade(13,10,2,-4,14,17,7,5,"moss")
    ]);
    set("小径の曲がり角の大葉",668,655,1.68,-22,[
      ...blade(-10,0,1,-20,18,19,8,5,"moss"),...blade(-10,0,1,-32,-9,13,8,5,"moss"),
      ...blade(-10,-1,1,-2,-21,24,7,5,"lime"),...blade(7,3,1,30,12,24,7,6,"moss"),
      ...blade(9,6,0,20,-14,18,12,8,"moss"),...blade(3,3,1,6,23,22,8,6,"lime")
    ]);
    set("朝日を受けた黄熟のパイナップル",1111,70,1.19,28,[
      ...spines(2,0,[[-28,-4,17,"moss"],[-20,12,21,"lime"],[-12,-22,22,"lime"],
        [5,-24,20,"moss"],[27,-12,12,"moss"],[31,2,9,"lime"],[16,19,17,"moss"],[-2,24,11,"moss"]]),
      rod(2,0,0,0,1,20,2.4,"moss"),oval(0,2,20,6,6,9,"sun"),
      oval(-2,6,20,3,2,6,"gold"),rod(0,2,27,-5,6,35,2.2,"moss"),
      rod(1,2,27,3,1,39,1.9,"lime"),rod(1,2,26,8,3,35,1.6,"moss")
    ]);
    set("畝の二株のパイナップル",1110,184,1.23,-19,[
      ...spines(-13,1,[[-32,9,9,"moss"],[-31,-9,12,"lime"],[-17,-21,16,"moss"],
        [1,-10,17,"moss"],[-14,21,10,"lime"],[4,10,14,"moss"]]),
      oval(-13,1,14,4.8,5,8,"gold"),rod(-13,2,19,-18,4,27,1.9,"moss"),
      rod(-13,1,18,-13,-1,29,2,"lime"),rod(-12,1,18,-8,3,25,1.9,"moss"),
      ...spines(16,2,[[7,18,14,"moss"],[6,-15,18,"lime"],[18,-24,13,"moss"],
        [32,14,10,"moss"],[25,-13,18,"moss"],[15,20,14,"lime"]]),
      rod(16,2,1,18,2,15,2.4,"moss"),oval(18,1,15,4,5,6,"lime"),
      rod(18,1,20,14,-2,27,1.9,"moss"),rod(18,1,20,21,2,29,1.9,"lime")
    ]);
    set("畝下の小さな株と赤い花",1209,191,1.26,29,[
      ...spines(-12,1,[[-31,5,7,"lime"],[-22,-17,15,"moss"],[0,-12,16,"moss"],
        [-15,23,11,"moss"],[-23,18,11,"lime"],[-12,-4,23,"lime"]]),
      ...spines(11,-3,[[5,19,12,"moss"],[21,13,17,"lime"],[30,-9,15,"lime"],
        [9,-20,18,"moss"],[22,-14,25,"moss"],[2,-13,9,"moss"]]),
      rod(11,-3,1,12,-3,16,2.5,"moss"),oval(12,-3,18,5,5,6,"red"),
      rod(12,-3,21,8,0,26,1.5,"lime"),rod(12,-3,21,16,-5,28,1.4,"moss")
    ]);
    set("畝を回り込む道のバナナ",1322,180,1.54,-35,[
      rod(0,0,0,-4,1,22,3.8,"moss"),rod(-4,1,21,-1,5,38,3.2,"lime"),
      ...blade(0,4,36,-26,10,19,17,8,"moss"),...blade(-1,5,37,14,-19,45,7,7,"lime"),
      ...blade(-1,5,35,-18,-14,43,8,6,"moss"),...blade(-1,5,34,23,22,16,17,7,"moss"),
      ...blade(0,4,34,6,20,40,9,7,"lime"),
      rod(0,3,35,14,1,42,2,"moss"),rod(14,1,42,31,-6,36,1.4,"moss"),
      rod(11,2,41,13,-5,39,2.5,"lime"),rod(13,1,40,17,10,38,2.3,"lime"),
      rod(18,0,40,22,8,36,2,"lime"),rod(22,-2,39,26,5,34,2.4,"moss"),
      rod(23,-2,39,21,-10,34,2,"lime"),rod(27,-5,37,30,2,31,1.7,"moss")
    ]);
    set("北の畑のグアバと若葉",1329,26,1.51,-14,[
      rod(0,0,1,-7,-3,30,4,"tea"),rod(-1,0,12,16,4,25,2.8,"umber"),
      rod(-7,-3,24,-21,-4,29,2.3,"wood"),oval(-16,-5,32,17,17,14,"moss"),
      oval(14,5,29,18,14,13,"moss"),oval(7,-2,38,15,17,14,"lime"),
      oval(-5,10,33,14,14,14,"moss"),oval(17,-4,37,14,12,10,"moss"),
      oval(-11,21,29,2.7,2.7,3,"gold"),oval(23,13,24,2.5,2.3,3,"sun")
    ]);
    set("キャッサバ畑の親株",1062,-165,1.34,45,[
      rod(0,0,0,-2,0,23,2.3,"wood"),rod(-1,0,6,-16,5,15,1.7,"moss"),
      rod(-1,0,12,17,-2,17,1.5,"moss"),rod(-2,1,20,-15,-12,25,1.5,"lime"),
      oval(-14,-9,27,11,7,4,"moss"),oval(-19,3,18,10,6,5,"lime"),
      oval(-15,5,18,6,11,4,"lime"),oval(3,1,23,9,11,6,"moss"),
      oval(14,0,20,13,7,5,"moss"),oval(17,-5,21,7,12,5,"moss")
    ]);
    set("果樹林の境のパンノキ",1192,-131,1.67,-31,[
      rod(0,0,0,2,2,24,4,"umber"),rod(1,1,17,-15,6,29,2.5,"tea"),
      rod(2,2,23,17,-1,34,2.8,"wood"),oval(-17,4,31,16,16,12,"moss"),
      oval(11,2,33,20,19,15,"deepTeal"),oval(16,-8,39,15,12,12,"moss"),
      oval(-6,1,45,17,16,13,"moss"),oval(4,13,43,12,14,11,"lime"),
      oval(-9,16,29,4,4,4,"lime"),oval(0,18,32,4,4,4,"moss")
    ]);
  }

  const fort=antiqueHouse();
  registerRegionalField(withJapanFortEntrance({
    country:"latam",id:19,key:"tet-paul",place:"セントルシア",
    name:"ピトン二峰とテット・ポールの丸太段",
    site:"スフリエール南部、シャトー・ベレールのテット・ポール自然歩道",
    landmark:"外開きの雨戸と深い庇のあるクレオールの伝統家屋",
    description:"カサバを焼く小屋から果樹の間を抜けると、斜面に丸太の階段が続きます。尾根の展望台からは、裾の広いグロ・ピトンと鋭くそびえるプティ・ピトン、その間をつなぐピトン・ミタンの稜線が見えます。",
    sources:[
      ["テット・ポール自然歩道｜伝統家屋、農園、展望地点","https://www.thetetpaulnaturetrail.com/"],
      ["テット・ポール自然歩道｜坂の上の入口と眺望","https://www.thetetpaulnaturetrail.com/what-to-do-at-tet-paul"],
      ["Guide to Saint Lucia｜カサバ小屋と果樹のある歩道","https://guidetostlucia.com/listing/tet-paul-nature-trail/"],
      ["UNESCO 世界遺産センター｜二つの溶岩ドームとピトン・ミタン","https://whc.unesco.org/en/list/1161/"],
      ["スミソニアン協会｜カリブ海の火山と二峰の岩肌","https://volcano.si.edu/volcanolist_countries.cfm?country=Saint+Lucia"],
      ["セントルシア観光局・UNESCO｜山裾の幅と山頂林","https://artsandculture.google.com/story/pitons-management-area-saint-lucia/mwWBiDNiQF3V1g"],
      ["ピトン保護区｜地形図と森林の分布","https://biopama.org/wp-content/uploads/2018/07/inline-files_Day-3-Resource-1-PMA-Brochure-FACTS-19-01-15.pdf#page=2"],
      ["AroundUs｜自然歩道の位置","https://aroundus.com/p/171422880-tet-paul-nature-trail"],
      ["Mapcarta・OpenStreetMap｜グロ・ピトン山頂","https://mapcarta.com/19499042"],
      ["Mapcarta・OpenStreetMap｜プティ・ピトン山頂","https://mapcarta.com/19498732"],
      ["Wikiloc｜シャトー・ベレールの周回記録","https://www.wikiloc.com/hiking-trails/tet-paul-nature-trail-245693710"],
      ["Uncommon Caribbean｜見晴らし台を経て登る木段","https://www.uncommoncaribbean.com/st-lucia/tet-paul-nature-trail/"],
      ["All At Sea｜斜面に丸太を埋めた段道","https://www.allatsea.net/wp-content/uploads/2016/01/all-at-sea-caribbean-0216.pdf#page=62"],
      ["EnezGreen｜クレオールの木造家屋、鎧戸、畑と木柵","https://www.enezgreen.com/en/guided-hiking-tour-with-tet-paul-nature-trail/"],
      ["Doyle Guides｜崖際の足場とひょうたんの水入れ","https://doyleguides.com/st-lucia-soufriere-tet-paul/"],
      ["On the Go with Ashley｜農園の花木とカサバの実演","https://onthegowithashley.com/hiking-tet-paul-nature-trail-one-of-the-best-hikes-in-st-lucia/"],
      ["The Silk Route｜木造三室の家とヘリコニアの記録","https://www.the-silk-route.co.uk/stlucia.htm"],
      ["Heather on her travels｜高い道とパイナップル畑","https://www.heatheronhertravels.com/st-lucia-botanical-gardens/"],
      ["Tim Cannon｜セントルシアのキャッサバ焼き板","https://www.timcannon.com/blog/day-9-st-lucia-dec-29"],
      ["Countries and Their Cultures｜島の木造家屋と通風窓","https://www.everyculture.com/No-Sa/Saint-Lucia.html"]
    ],
    terrain,fort,fortScale,
    build(art,{renderer,model,stamp,sceneryFrame}){
      const ground=terrain.build(renderer,art.camera);
      const scene=createFieldScenery(ground,sceneryFrame,terrain.color,art.camera.pitch);
      model("テット・ポールの伝統家屋",fort,heading);
      function set(label,u,v,size,angle,parts){
        model(label,parts);
        scene.place(label,u,v,size,heading+angle);
      }
      trail(set);
      ridgeFarm(set);
      hillside(set);
      lowerOrchard(set);
      return {...scene,terrain:ground,name:this.name,description:this.description,
        drawEnemyFort(ctx,x,y,scale){stamp(ctx,"テット・ポールの伝統家屋",x,y,scale*fortScale);}
      };
    }
  },24*fortScale));
})();
