"use strict";

(() => {
  const {box,oval,rod,taper}=fieldShapes;
  const {noise}=createFieldTerrainGrid();
  const fortScale=1.78, tideLevel=-24.5;
  const colors={
    atlantic:"#295175",sound:"#266884",current:"#318297",tide:"#50a8a8",shallows:"#84c9ba",
    breakers:"#e0f2e9",wash:"#a6ded8",holdfast:"#4a5644",kelp:"#968448",
    wrack:"#50494a",reef:"#515960",fault:"#6d6966",stone:"#938778",quartzite:"#b9ac95",
    vein:"#d3c6ab",ochre:"#ac805e",lichen:"#c0ab61",
    sand:"#f4e7cd",strand:"#d4c9ad",drift:"#dfc489",till:"#b39d62",
    grass:"#a5b06d",pasture:"#91a262",dune:"#bfba73",rush:"#6f8559",heath:"#7f9158",
    peat:"#7a614c",clay:"#a38463",slack:"#637d62",
    gravel:"#c2b6a2",rut:"#948875",path:"#d9bb82",chalk:"#ddd0b3",footing:"#9c9688"
  };
  const water=new Set(["atlantic","sound","current","tide","shallows","breakers","wash","holdfast","kelp"]);
  const clamp=a=>Math.max(0,Math.min(1,a));
  // 岬の東端から西へ、海岸線と道の屈曲点を進軍座標でたどる。
  function profile(points){
    const grades=points.slice(1).map(([x,y],i)=>(y-points[i][1])/(x-points[i][0]));
    return u=>{
      let a=0,b=points.length-1;
      while(b-a>1){
        const m=(a+b)>>1;
        if(points[m][0]>u)b=m;
        else a=m;
      }
      return points[a][1]+(u-points[a][0])*grades[a];
    };
  }
  const north=profile([[-238,-53],[-168,28],[-134,59],[-105,126],[-39,142],[-9,217],
    [41,266],[108,278],[159,260],[183,314],[233,328],[262,390],[318,397],[358,428],
    [409,409],[460,398],[507,349],[559,325],[594,319],[663,336],[715,390],
    [746,447],[773,452],[816,525],[929,555],[1021,586],[1150,731],[1454,866]]);
  const south=profile([[-231,40],[-179,-35],[-135,-75],[-118,-145],[-72,-159],[-41,-225],
    [32,-243],[93,-272],[129,-330],[171,-362],[221,-439],[292,-429],[335,-447],
    [396,-408],[444,-333],[489,-298],[531,-282],[587,-295],[622,-322],[664,-388],
    [715,-411],[778,-424],[822,-381],[893,-364],[943,-314],[1014,-332],[1123,-433],
    [1174,-487],[1361,-548]]);
  const service=profile([[64,0],[102,0],[159,27],[249,87],[361,128],[418,134],[506,123],
    [611,96],[703,79],[795,77],[920,86],[1094,116],[1249,117],[1498,72]]);
  const coastPath=profile([[143,18],[175,106],[210,192],[277,252],[356,285],[436,278],
    [522,239],[610,224],[688,244],[762,294],[825,350],[951,378],[1070,419],[1205,538],[1468,610]]);
  const surfPath=profile([[103,-3],[137,-79],[191,-155],[230,-213],[266,-252],[317,-262],
    [382,-260],[439,-239],[476,-210],[541,-188],[608,-196],[684,-252],[747,-278],
    [817,-281],[937,-226],[1020,-227],[1120,-283],[1352,-421]]);

  function sample(u,v){
    const broad=noise((u-v*.45)/86,(v+u*.45)/57);
    const grit=noise(u/11,v/10),broken=noise((u+.48*v)/34,(v-u*.48)/17);
    const northBank=north(u)-v,southBank=v-south(u);
    const d=Math.min(northBank,southBank)+(broken-.5)*21+(grit-.5)*10+(broad-.5)*15;
    // 北の白浜と南側の小さな入江。浜の両端では砂から露岩へ徐々に移る。
    const white=clamp((northBank<southBank?120-Math.abs(u-586):62-Math.abs(u-526))/46+(broken-.5)*.46);
    if(d<45){
      // 斜交する岩の層。先端の細い裂け目は低い棚と沖の離れ岩にも続く。
      const cut=u+.61*v+(broad-.5)*35+(grit-.5)*6, cleft=cut/42+noise(v/112,u/96)*.73;
      const ledge=cleft-Math.floor(cleft),strata=noise(cut/12,(v-.3*u)/63);
      const finger=Math.max(0,(strata-.34)*65+(ledge-.45)*20+(broken-.45)*19);
      let reach=d+finger*(1-white);
      // 沖で割れた三つの岩列。北側の浅瀬には大きな板と小さな転石が残る。
      let out=-1000;
      if(u<160 && v<325){
        out=Math.max(20-Math.abs(u+312+.36*v)*.78-Math.abs(v-54)*.23,
          27-Math.abs(u+228+.54*v)-Math.abs(v-126)*.36,
          14-Math.abs(u+186+.22*v)-Math.abs(v-209)*.4);
      } else if(v>370){
        out=Math.max(34-Math.abs(u-311+.58*(v-542))*.84-Math.abs(v-542)*.32,
          23-Math.abs(u-194+.48*(v-507))-.59*Math.abs(v-507),
          35-Math.abs(u-756+.48*(v-608))-.53*Math.abs(v-608),
          22-Math.abs(u-428+.65*(v-753))-.22*Math.abs(v-753),
          15-Math.abs(u-381+.27*(v-808))-.35*Math.abs(v-808));
      } else if(v<-330){
        out=Math.max(28-Math.abs(u-521-.47*(v+464))*.85-.21*Math.abs(v+464),
          18-Math.abs(u-451-.33*(v+510))-.43*Math.abs(v+510),
          39-Math.abs(v+559+.28*(u-751))-.285*Math.abs(u-751),
          16-Math.abs(v+669+.12*(u-626))-.34*Math.abs(u-626),
          27-Math.abs(v+499+.5*(u-1011))-.34*Math.abs(u-1011));
      }
      out+=finger*.44-9+(broken-.5)*13;
      const offshore=out>reach;
      reach=Math.max(reach,out);
      if(reach<0){
        const depth=-reach,along=.777*u-.629*v,across=.629*u+.777*v;
        const rip=noise(along/63,across/25),cap=noise((along+16*rip)/34,across/8);
        const swell=depth+(rip-.5)*Math.min(depth+26,112)+(broad-.5)*42+(cap-.5)*23;
        const foam=depth+grit*6;
        let material=foam<9 || (foam<18 && grit>.71)?"breakers":
          foam<16 || (depth<41 && broken>.77) || (rip>.54&&cap>.86&&swell<141)?"wash":
          swell<31?"shallows":swell<67?"tide":swell<114?"current":swell<190 || cap+rip>1.36?"sound":"atlantic";
        // オオウキモの葉を、岩の風下でたわむ長い暗色の筋にする。
        if(depth>15&&depth<164&&white<.7){
          const swath=noise(along/94,across/54);
          const ribbon=noise(along/47,(across+29*broad+10*broken+12*Math.sin(along/41))/8);
          if(swath*1.23+ribbon*.75-depth*.001>1.265)
            material=ribbon>.77?"kelp":"holdfast";
        }
        return {z:tideLevel,material};
      }
      if(white>.48&&!offshore){
        return {z:tideLevel*(1-clamp(reach/55)),material:
          reach<12+grit*5?"strand":grit>.90?"chalk":"sand"};
      }
      const crack=ledge<.12 && broken<.8;
      const step=clamp((reach+strata*8-6)/53);
      const level=tideLevel+3.5+step*21+(strata-.5)*8-(crack?5:0);
      const flatTop=offshore && Math.abs(u-741)<47 && Math.abs(v+556+.28*(u-741))<19;
      const z=flatTop?-7:Math.min(0,Math.max(tideLevel+3.5,level),offshore?-7:0);
      let material=reach<6?"wrack":reach<14?"reef":crack?"fault":
        ledge>.85&&strata>.4?"vein":strata>.62?"quartzite":strata>.37?"stone":"fault";
      if(reach>11 && broken>.75)material=grit<.43?"ochre":"lichen";
      return {z,material};
    }

    const heath=noise((u+v)/56,(u-v)/22);
    const ley=heath+.55*broad+.22*grit;
    let material=ley<.46?"heath":ley<.75?"pasture":ley<1.11?"grass":ley<1.37?"dune":"till";
    let z=0;
    if(d<92){
      if(d<62+(heath-.47)*29)material=white>.44?"sand":broken>.58?"quartzite":grit>.7?"stone":"till";
      else if(grit>.76)material="drift";
    }
    if(v>223){
      const beach=clamp(1-Math.abs(u-567+.26*(v-292))/206);
      if(beach>.28 && d<64+beach*49+heath*17)material=heath>.58?"dune":heath>.35?"drift":"sand";
      // 迎風側の砂丘から、砂丘間の低い湿地と露出した泥炭へ。
      const ridge=clamp(1-Math.abs(v-338-(u-717)*.31)/110);
      const root=clamp(1-Math.abs(u-873)/246);
      z=(11+19*broad)*root*ridge*clamp((d-48)/45);
    }
    if(u>882 && v>160){
      const pool=(u-1032+.39*(v-302))**2/14100+(v-295-25*Math.sin((u-946)*.032))**2/4240+
        (broken-.5)*.79+(heath-.6)*.56+(grit-.5)*.33;
      if(pool<1.53){
        const inner=clamp((1.55-pool)*1.5);
        z+=(Math.min(0,pool*8-8)-z)*inner;
        material=pool<.44?grit>.64?"pasture":"slack":pool<.85?"rush":heath>.54?"peat":grit>.44?"clay":"till";
      }
    }
    // 旧住宅の基礎面と新しい管理道。開口の前だけ砂利に切り替わる。
    const access=Math.abs(service(u)-v);
    if(u>=51&&access<21+broken*4){
      z=0;
      material=access>19?"footing":Math.abs(access-11)<2.9&&grit<.8?"rut":grit>.81?"chalk":"gravel";
    }
    if(u>142&&Math.abs(v-coastPath(u)+4*(broad-.5))<12+grit*3){
      const lane=Math.abs(v-coastPath(u));
      material=lane<3&&grit<.72?"dune":lane>11?"till":"path";
    }
    if(u>101&&Math.abs(v-surfPath(u)+7*(broad-.5))<11+broken*5)
      material=broken<.28?"till":"path";
    if((u-60)**2/10504+v*v/5290<1){
      const seam=Math.abs(v);
      const base=u>74&&u<137&&seam>24&&seam<55;
      material=base?(u<82||u>130||seam<30||seam>49?"footing":grit>.62?"gravel":"chalk"):
        grit>.74?"rut":"gravel";
    }
    if((u-314)**2+(v+306)**2<47*47){
      z=0;
      material=grit>.8?"footing":"chalk";
    }
    return {z,material};
  }

  const terrain={
    base:"land",features:[],colors,color:colors.atlantic,sample,
    walkableMaterials:new Set(["grass","pasture","heath","dune","till","footing","gravel","rut","path","chalk","drift","quartzite","stone","sand"]),
    isWater:(u,v)=>water.has(sample(u,v).material),
    build(renderer,camera){
      return bakeRegionalSurface(renderer,camera,this,414,14,[.71,.81,.9,1,1.08,1.16,1.24],water,"sound");
    }
  };

  function pembrokeLight(){
    const p=[
      taper(0,0,0,2,12.8,12.2,1,"sandstoneGray"),
      taper(0,0,2,1,11.4,11.4,1,"steel"),
      taper(0,0,3,18,10.1,9,1,"charcoal"),
      taper(0,0,3,2,10.8,10.4,1,"stoneShade"),
      taper(0,0,21,18,9,7.9,1,"iv"),
      taper(0,0,39,1,8.3,9,1,"bronze"),
      // 螺旋階段の採光窓と、鉄板の継ぎ目に流れた錆。
      box(-9.5,0,15,1,1.45,2.1,"stoneShade"),box(-10,0,15,.52,.94,1.4,"steel"),
      box(-6.4,5.8,25,1.7,1.7,2,"ash"),box(-7.5,6.9,25,1.51,1.36,1.05,"charcoal"),
      box(-6,5.3,35,1.5,1.55,2,"ash"),box(-7.1,6.4,35,1.18,1.18,1.05,"charcoal"),
      rod(-8,.8,39,-8.3,.9,35,.55,"tan"),
      rod(-.2,8.8,23,-.3,8.6,27,.55,"tan"),
      // 原点前方の金属扉と、戸の左右に分かれた短い手すり。
      box(0,10,7.7,5,1.15,6.8,"steel"),box(0,10.6,7.1,3.75,1.15,6.1,"ink"),
      box(0,11.4,14.7,5.2,1.7,.65,"bronze"),
      box(0,11,1,6,2,1,"sandstoneGray"),box(0,13,0,5.6,1,.7,"ash")
    ];
    for(const x of [-5,5])p.push(rod(x,11,7,x,13.5,5.2,.75,"steel"),
      rod(x,13.5,5.2,x,13.5,1,.72,"steel"));
    // 伸びた鉄の腕が灯室より一回り広い外廊下を受ける。
    for(let i=0;i<12;i++){
      const a=i*Math.PI/6,c=Math.cos(a),s=Math.sin(a);
      p.push(rod(c*8,s*8,37,c*13,s*13,40,.85,"charcoal"),
        rod(c*13,s*13,41,c*13,s*13,47,.84,"charcoal"));
    }
    p.push(taper(0,0,40,1.4,13.4,13.4,1,"charcoal"),"r 0 0 47 13 .76 z bronze",
      taper(0,0,41,4,8.4,7.6,1,"bronze"),taper(0,0,45,9,7.5,7.5,1,"ice"),
      rod(-3,6.5,46,-3,6.5,53,1.1,"foam"));
    for(let i=0;i<6;i++){
      const a=i*2*Math.PI/6+.48;
      for(const delta of [-1.047,1.047])p.push(rod(8.2*Math.cos(a),8.2*Math.sin(a),45,
        8.2*Math.cos(a+delta),8.2*Math.sin(a+delta),54,.94,"charcoal"));
    }
    p.push(taper(0,0,54,1,9,9,1,"bronze"),taper(0,0,55,4,8.6,2.4,1,"charcoal"),
      oval(0,0,59,2.35,2.35,1.6,"patina"),rod(0,0,59,0,0,62,.8,"bronze"),
      rod(-3.2,2.2,61,2.6,-1.7,61,.68,"bronze"),box(-2.6,1.8,61,.8,.7,1,"tea"));
    return p;
  }

  // スクリュー軸を陸側からのぞくと北東の海に向く。各羽根はねじれて外側で広がる。
  const conveyor=[
    taper(0,0,0,2.5,29,28,.78,"sandstoneGray"),taper(0,0,2.5,1.5,27,26,.77,"ash"),
    rod(0,-16,4,0,-4,24,3,"bronze"),rod(0,-14,24,0,4,24,5.2,"bronze"),
    rod(-4,0,26,-14,1,38,3.7,"bronze"),
    oval(-16,-1,38,10.3,3.2,9.6,"umber"),oval(-13,1,41,9.8,3.2,8.7,"tea"),
    rod(-24,3,38,-17,4,45,1.7,"tan"),rod(-18,4.4,45,-12,4.6,48,1.2,"gold"),
    rod(-14,4,34,-8,2,28,2,"umber"),rod(-15,3.6,42,-9,3,44,1,"tan"),
    rod(2,1,28,14,-1,39,4.6,"tea"),oval(16,-2,40,10,4.5,11,"umber"),
    oval(13,1,43,10.5,2.5,8.3,"tea"),rod(8,3,50,19,2.5,49,1.4,"tan"),
    rod(15,3,44,19,3,43,1.1,"gold"),rod(19,2,49,24,2,43,1.1,"gold"),
    rod(3,0,22,15,-1,13,3.5,"tea"),oval(19,-1,13,7,4,8.7,"umber"),
    oval(17,1,11,6,2.9,6.7,"tea"),rod(18,3,18,22,4,11,1.4,"tan"),
    rod(-3,0,20,-14,-1,10,4.3,"bronze"),oval(-17,-2,10,9.1,3.5,5.6,"tea"),
    oval(-20,1,12,6.8,3,8,"tea"),rod(-9,3,16,-17,3,8,1.47,"tan"),rod(-26,1.5,14,-21,2.8,18,1.35,"gold"),
    rod(0,0,25,0,8.3,25,6.7,"bronze"),"r 0 9 25 6.2 1.82 y tan",
    box(0,14,25,6,3.5,5.8,"void"),oval(0,10,25,5.25,1.3,5.25,"charcoal"),
    "r 0 10.5 25 6.3 1.38 y bronze",box(0,12,25,.82,1.1,4,"tan"),
    box(0,12,25,4,1.1,.82,"tan"),
    // 方位盤、献花、記念の銘板
    taper(0,13,4,1.45,7.6,7.6,1,"patina"),"r 0 13 5.7 6.6 1 z gold",
    rod(0,8,6,0,18,6,.84,"iv"),rod(-5,13,6,5,13,6,.75,"iv"),
    "r -15 10 5 4.6 1.9 z berry",oval(-17,12,6,3,2,1.6,"red"),
    rod(18,11,4,18,11,13,1.3,"bronze"),box(18,11,13,5,2.5,.9,"charcoal"),
    rod(15,11,14,21,11,14,.8,"gold")
  ];

  const whiteGander=[
    rod(-5,-2,1,-4,-2,11,1.36,"sun"),rod(2,3,.5,1,3,9,1.22,"sun"),
    oval(-3,-2,1,4,1.7,1,"gold"),oval(4,3,.6,4,2,1,"sun"),
    oval(-12,.6,12,6,4.5,2.3,"foam"),oval(-1,0,12,13,6.9,7.6,"iv"),
    oval(-4,4,14,11,4.2,5.7,"foam"),rod(-12,6,12,-7,8,11,1.2,"ash"),
    oval(8,0,15,5,5,6.4,"iv"),rod(9,0,18,8,.6,25,3.2,"iv"),
    oval(10,1.1,27.4,5.2,4.6,4.9,"iv"),rod(14,1,27,19,1.2,26,1.7,"charcoal"),
    oval(11.4,5.4,28.4,1.26,1,1.1,"ink")
  ];
  const feedingGoose=[
    rod(1,-2,1,4,-2,9,1.2,"gold"),rod(-1,3,1,1,3,8,1.4,"sun"),
    oval(-3,3,.8,3.8,2,1,"sun"),oval(2,-2,.8,2.9,1.9,.8,"gold"),
    rod(8,0,13,17,-1,18,3.6,"iv"),oval(3,0,11,12,7,7.2,"iv"),
    oval(3,1,14.4,11.7,6.8,6.1,"umber"),oval(6,5,15,9,3.3,4.4,"charcoal"),
    rod(-6,5,8,-5,6,15,1.1,"charcoal"),rod(-2,6,7,-1.5,7.5,15,.94,"umber"),
    rod(2,6.5,6,2.6,7,11,1,"bronze"),rod(-6,0,14,-12,1,11,3.6,"umber"),
    rod(-12,1,11,-15,2,6,3.1,"charcoal"),oval(-17,2,5.7,4.6,3.9,4,"umber"),
    oval(-19,5.4,6.6,1.05,.85,1,"ink"),rod(-20,3,4,-24,3,2,1.5,"apr"),
    rod(-14,5,6,-12,5,8,.81,"iv")
  ];

  const seaLion=[
    oval(4,0,6,17,7.4,6.9,"wood"),rod(5,0,6,19,0,4,4.9,"umber"),
    rod(16,.5,3,27,5,1,2.3,"bronze"),rod(17,-1,3,29,-3,1,2.2,"charcoal"),
    oval(-7,0,10.6,10.6,8.8,11,"umber"),rod(-6,-3,13,-10,-10,2,3.1,"bronze"),
    rod(-5,6,13,-11,10,3,2.6,"charcoal"),rod(-11,10,3,-19,11,1,2,"bronze"),
    rod(-9,.4,13,-13,.2,22,8.5,"umber"),oval(-12.4,.5,22,8.5,7.6,8.1,"bronze"),
    oval(-16,1,27,7.1,7.2,6.9,"wood"),oval(-15,7,28,1.3,1.25,1.8,"umber"),
    oval(-21.8,2,25.5,5.4,5.9,3.7,"tan"),oval(-26,3,27,2.5,4.1,2.1,"charcoal"),
    oval(-18.5,7.4,29,1.57,1.6,1.72,"ink"),rod(-24,6,24,-21,7,24,.96,"umber")
  ];

  const keeperFence=[
    box(-31,0,9,2,2,10,"sandstoneGray"),box(-30,.4,17,1,2,3,"tan"),
    rod(-5,1,0,-7,1,24,2.4,"wood"),rod(-6.6,1.8,12,-7.6,1.8,23,1.42,"sandstoneGray"),
    box(23,-1,10.5,2.2,2.6,11.4,"stoneShade"),box(22,-.4,19,1.4,2.4,3.2,"ash"),
    rod(-31,1,14,-7,1,16,.72,"bronze"),rod(-7,1,16,23,-1,16,.71,"bronze"),
    rod(-30,1,8,-6,1,9,.63,"patina"),rod(-5,1,9,23,-1,9,.68,"patina"),
    rod(23,-1,15,32,0,1,1.64,"wood"),oval(-26,3,2,7,6,3,"patina"),
    rod(-30,3,1,-19,4,7,1.4,"moss")
  ];
  const dolphinPanel=[
    box(-18,0,12,2,2,12,"wood"),box(18,0,12,2,2,12,"wood"),
    rod(17,0,16,17,-11,1,1.4,"umber"),rod(-17,0,16,-17,-11,1,1.4,"umber"),
    box(0,0,24,26,2,13,"patina"),box(0,2,24,24,1,11.3,"ice"),
    box(0,3,32,23,1,2.3,"iv"),box(-7,4,32,12,.5,.7,"deepTeal"),
    rod(-18,4,23,-8,4,26,1.9,"slate"),rod(-8,4,26,3,4,21,1.6,"deepTeal"),
    rod(-8,4,26,-5,4,29,.94,"deepTeal"),rod(3,4,21,6,4,24,1.1,"slate"),
    box(16,4,22,5,.7,6,"sky"),rod(13,5,23,19,5,24,1.3,"iv"),
    box(-8,4,16,12,.75,.8,"foam"),box(0,0,37.5,26.7,3,1,"umber")
  ];

  function ledges(put){
    put("岬の鼻を横切る砂岩の板",-99,23,1.23,331,[
      oval(-4,0,3,21,13,4,"stoneShade"),
      "v -9 1 6 19 12 10 sandstoneGray",rod(-24,2,5,-4,3,14,3.5,"sandstoneGray"),
      rod(-16,6,8,-3,7,13,1.1,"ash"),rod(-23,3,6,-6,5,13,1,"tan"),
      oval(14,-5,6,13,8,7,"sandstoneGray"),oval(21,2,5,8,9,6,"stoneShade"),
      rod(11,-8,12,22,-7,6,1.8,"iv"),oval(5,6,4,6,5,4,"patina")
    ]);
    put("北岸の斜めに割れた崖",28,197,1.1,351,[
      oval(0,0,2,14,9,4,"stoneShade"),rod(-15,1,5,9,1,14,6,"sandstoneGray"),
      rod(-19,4,3,6,3,16,2,"tan"),rod(-16,8,4,7,7,13,1.6,"ash"),
      "v 10 2 12 12 12 10 sandstoneGray",rod(1,11,6,9,10,17,2,"stoneShade"),
      rod(11,-3,18,15,-1,16,1.4,"gold"),oval(20,-3,5,8,10,6,"patina")
    ]);
    put("暖色の地衣に覆われた西の割れ目",207,266,1.15,4,[
      oval(-5,1,5,15,10,5.5,"stoneShade"),"v -9 -3 7 13 10 8 sandstoneGray",
      rod(-18,2,9,-9,1,14,2.1,"tan"),oval(-11,1,14,5,3,1.5,"gold"),
      rod(1,-7,4,14,7,8,4.3,"charcoal"),rod(7,-7,10,15,3,14,3.5,"sandstoneGray"),
      oval(17,7,5,7,4,5,"stoneShade"),rod(-4,9,6,-15,7,9,1.2,"moss")
    ]);
    put("ケルプが絡む沖の割れ石",309,546,1.07,350,[
      "v -6 1 7 16 11 9 stoneShade",box(-8,0,4,8,5,4,"stoneShade",2),
      rod(-15,2,9,-7,2,13,2.2,"sandstoneGray"),"v 12 -1 5 12 8 8 patina",
      rod(-17,6,6,-8,4,11,1.6,"umber"),rod(-8,4,11,4,8,4,1.2,"umber"),
      rod(4,8,4,15,7,6,1,"gold"),rod(10,3,8,15,1,11,1.6,"sandstoneGray")
    ]);
    put("南の小湾を仕切る岩脈",532,-462,1.07,68,[
      oval(0,0,4,18,9,5,"stoneShade"),
      rod(-19,2,6,-4,0,19,5.6,"sandstoneGray"),
      rod(-13,6,6,-3,5,17,1.6,"tan"),rod(-7,7,5,1,6,14,2.2,"ash"),
      rod(1,4,7,11,2,13,5.3,"stoneShade"),"v 12 2 10 9 9 11 sandstoneGray",
      rod(11,4,20,16,3,14,1,"ash"),oval(22,1,5,6,4,5.1,"bronze")
    ]);
    put("海から突き上がった石英質の層",839,-326,1.29,25,[
      oval(-7,0,4,12,7,4.5,"sandstoneGray"),
      rod(-13,2,3,-9,-4,13,4.1,"patina"),rod(-2,1,4,3,-3,22,5.7,"sandstoneGray"),
      rod(-6,2,8,-2,-1,22,1.45,"iv"),rod(8,1,4,13,-2,19,5,"stoneShade"),
      rod(10,5,4,16,1,20,2,"tan"),rod(17,0,2,23,-2,15,3.8,"sandstoneGray"),
      rod(18,2,11,21,1,17,1.34,"ash"),oval(5,4,3,8,8,3,"patina")
    ]);
    put("砂丘の下の段になった岩盤",743,370,1.12,322,[
      oval(-2,1,3,22,9,4,"stoneShade"),box(-9,2,6,12,9,4.4,"sandstoneGray",3),
      box(-4,1,11,11,7,2,"ash",1.6),rod(-11,5,13,2,4,15,2.4,"sandstoneGray"),
      rod(-13,7.7,8,6,7,9,1.2,"tan"),oval(11,1,7,9,9,7,"stoneShade"),
      rod(9,4,12,15,3,9,1.55,"gold"),oval(22,-2,3,8,6,3,"sandstoneGray"),
      oval(-23,6,3,7.5,5,3.8,"patina")
    ]);
  }

  function capeGrasses(put){
    // 風を受けた葉は根元・折れ・葉先を別々に取り、古い葉を外側に残す。
    put("灯台裏の海風に伏したブルーグラス",-74,-31,1.08,334,[
      oval(-7,2,3,15,8,4,"patina"),oval(14,-4,2,12,7,3,"moss"),
      oval(-4,0,5,13,9,6,"moss"),rod(-2,4,4,2,-11,16,1.42,"patina"),
      rod(-11,4,2,-18,-8,14,2.1,"moss"),rod(-18,-8,14,-24,-18,10,1.5,"lime"),
      rod(-7,5,2,-7,-9,18,3,"moss"),rod(-7,-9,18,-9,-21,20,1.3,"gold"),
      rod(-5,3,3,7,-8,16,1.6,"moss"),rod(7,-8,16,10,-21,14,1.1,"tan"),
      rod(-8,6,3,-17,2,12,1.8,"lime"),rod(-3,4,2,5,1,9,1.6,"lime"),
      rod(11,-2,2,17,-7,12,2,"patina"),rod(17,-7,12,26,-18,8,1.4,"lime"),
      rod(18,0,2,20,-13,14,1.6,"moss")
    ]);
    put("東端の乾いたタソック",-82,82,.99,332,[
      oval(1,0,5,13,10,6,"umber"),oval(0,0,9,14,11,8,"tan"),
      oval(-2,-7,13,15,10,8,"moss"),rod(-9,-4,13,-8,-17,26,1.6,"lime"),
      rod(-4,-6,13,-17,-19,21,2.4,"patina"),rod(8,-3,15,11,-13,24,2,"moss"),
      rod(-6,1,10,-18,4,13,3,"moss"),rod(-18,4,13,-28,5,3,1.7,"tan"),
      rod(-3,4,8,-13,-10,21,3.3,"moss"),rod(-13,-10,21,-26,-18,17,1.9,"lime"),
      rod(4,7,10,2,-8,27,3,"lime"),rod(2,-8,27,6,-22,29,1.5,"gold"),
      rod(6,7,8,16,-12,21,2.7,"moss"),rod(16,-12,21,25,-20,13,1.6,"lime"),
      rod(4,9,6,17,4,17,2.2,"gold"),rod(17,4,17,26,2,6,2.1,"tan"),
      rod(-5,7,8,-15,-4,15,1.75,"moss"),rod(4,8,10,11,-5,21,2.1,"moss"),
      rod(-4,10,6,-8,6,18,2,"lime"),rod(-10,9,4,-19,4,11,1.5,"tan")
    ]);
    put("柵足の短い穂と這う葉",-8,177,.91,326,[
      oval(2,1,4,17,6,4.5,"moss"),oval(13,-5,2,13,9,4,"patina"),
      rod(-10,1,2,-15,-6,16,1.8,"moss"),rod(-15,-6,16,-15,-11,20,2,"gold"),
      rod(-6,5,3,0,-5,13,2,"lime"),rod(4,3,2,13,-5,18,1.5,"moss"),
      rod(13,-5,18,16,-10,22,1.4,"tan"),rod(12,0,1,23,-8,9,1.7,"lime"),
      rod(-8,3,4,-24,2,8,1.6,"patina"),oval(-19,0,5,8,4,3,"moss")
    ]);
    put("北の岩棚の根に残る草",187,249,.93,333,[
      oval(-8,2,3,10,6,4,"moss"),rod(-10,1,3,-17,-9,13,1.6,"moss"),
      rod(-17,-9,13,-22,-16,12,1.3,"gold"),rod(-6,2,4,-5,-6,19,1.9,"lime"),
      rod(-1,3,4,10,-3,12,1.6,"patina"),rod(6,2,2,10,-5,15,1.2,"lime"),
      oval(14,2,2,11,6,3,"sandstoneGray"),rod(12,3,3,19,-2,9,1.6,"moss")
    ]);
    put("海藻の浜の砂を押さえる株",458,331,1.15,336,[
      oval(-16,0,3,13,8,4,"moss"),oval(5,3,4,12,8,5,"wood"),oval(18,-2,3,9,7,3,"patina"),
      oval(1,-3,7,12,9,7,"moss"),rod(1,6,4,1,-11,21,1.8,"patina"),
      rod(-14,1,4,-5,-9,18,1.5,"moss"),rod(11,-3,6,16,-12,19,1.81,"gold"),
      rod(-19,0,1,-25,-7,10,2,"patina"),rod(-15,4,3,-13,-2,15,2,"lime"),
      rod(-13,-2,15,-14,-10,18,1.5,"tan"),rod(-12,1,2,-1,-6,12,2.2,"moss"),
      rod(2,6,4,-4,-6,18,2.2,"moss"),rod(-4,-6,18,-1,-15,17,1.6,"gold"),
      rod(5,6,3,8,-4,22,2.2,"moss"),rod(8,-4,22,12,-14,25,1.25,"lime"),
      rod(6,8,2,14,4,12,1.8,"gold"),rod(15,3,1,24,-12,15,2,"moss"),
      rod(22,0,1,30,-5,8,1.6,"lime")
    ]);
    put("白浜から芽を出す穂",577,270,1.1,333,[
      rod(-14,3,0,-16,-8,9,1.5,"moss"),rod(-16,-8,9,-13,-19,16,1.1,"tan"),
      rod(-12,3,0,-6,-5,14,1.2,"moss"),rod(-13,2,0,-3,0,6,1.5,"lime"),
      oval(15,0,1,9,5,2,"tan"),rod(11,-1,1,10,-8,17,1.4,"moss"),
      rod(10,-8,17,12,-12,22,1.7,"gold"),rod(16,2,1,21,-6,14,1.4,"lime"),
      rod(19,3,1,25,-3,8,1.4,"wood")
    ]);

    put("白砂の尾根の黄緑のタソック",714,311,1.35,342,[
      oval(5,1,6,15,11,8,"umber"),oval(5,2,10,14,11,11,"tan"),
      oval(-6,-3,12,15,14,10,"patina"),oval(4,-6,20,16,11,11,"moss"),
      rod(-1,-4,12,-19,-13,23,4.3,"moss"),rod(-19,-13,23,-31,-19,21,2.5,"lime"),
      rod(2,4,13,-6,-10,29,3.4,"moss"),rod(-6,-10,29,-15,-22,30,2.1,"lime"),
      rod(3,-1,14,5,-14,33,3.6,"lime"),rod(5,-14,33,0,-27,34,1.9,"gold"),
      rod(8,5,14,16,-8,28,2.9,"moss"),rod(16,-8,28,17,-22,26,1.8,"lime"),
      rod(14,3,11,21,-8,21,2.8,"lime"),rod(21,-8,21,29,-11,12,2,"tan"),
      rod(4,8,9,-1,-1,21,2.8,"lime"),rod(6,10,7,13,2,19,2.55,"moss"),
      rod(-5,6,11,-18,4,19,2.2,"gold"),rod(-18,4,19,-25,7,6,2,"tan"),
      rod(14,6,10,23,1,14,2.4,"tan"),rod(23,1,14,28,3,4,1.74,"wood"),
      rod(-9,9,6,-13,-2,14,1.9,"moss"),rod(5,11,5,4,8,13,1.51,"gold")
    ]);
    put("風で砂が抜けた草の根",814,417,1.24,313,[
      oval(-8,-7,7,13,10,8,"wood"),oval(6,3,5,16,9,6,"tan"),
      rod(-7,1,7,-26,-1,4,3.2,"umber"),rod(-9,-4,13,-23,-8,15,2.7,"patina"),
      rod(-6,-1,10,-11,-15,20,2,"moss"),rod(-11,-15,20,-17,-26,21,1.8,"lime"),
      rod(-7,4,8,1,-4,21,3,"moss"),rod(1,-4,21,-4,-12,28,2,"gold"),
      rod(2,5,4,13,-8,15,2.6,"lime"),rod(16,7,4,23,-4,12,1.7,"moss"),
      rod(3,8,7,18,11,3,2.1,"wood"),rod(-3,3,8,-10,9,3,1.4,"tan"),
      oval(25,-1,2,6.5,5.8,3,"moss")
    ]);
    put("湿原西縁のスゲと淡黄の花",945,311,1.16,355,[
      oval(0,1,2,21,12,4,"patina"),oval(-4,2,5,14,9,5.2,"moss"),
      rod(-14,0,2,-24,-2,13,1.8,"moss"),rod(-10,4,4,-15,-8,20,1.7,"lime"),
      rod(-4,3,5,-2,-3,24,1.2,"moss"),oval(-2,-3,24,3,2,3.6,"gold"),
      rod(-4,6,4,-11,-2,15,1.8,"patina"),rod(2,5,3,5,-3,16,2,"moss"),
      rod(8,2,2,15,-4,20,1.4,"moss"),oval(15,-4,20,3.4,2.5,3,"iv"),
      oval(14,-3,19,2,1.3,2.5,"gold"),rod(12,2,4,19,-3,16,1.6,"lime"),
      rod(16,3,3,26,0,10,1.4,"patina"),rod(2,10,2,7,6,10,1.5,"lime")
    ]);
    put("泥炭の際の刈り跡状の枯れ葉",1030,343,1.02,346,[
      oval(-19,-4,3,13.4,8,4.2,"patina"),oval(-5,4,2.8,8,6,4,"umber"),
      rod(-20,-3,3,-24,-8,16,1.35,"moss"),rod(-22,-3,3,-31,-4,11,1.1,"tan"),
      rod(-11,-1,2,-15,-2,10,1.48,"gold"),rod(-4,5,4,-9,4,15,1.5,"wood"),
      rod(-2,4,3,2,-3,12,1.3,"moss"),rod(1,5,1,10,-3,8,1.5,"lime"),
      oval(22,1,2,9,7,3,"moss"),rod(19,4,1,13,-3,11,1.5,"patina"),
      rod(24,1,2,26,-6,13,1.4,"gold")
    ]);
    put("くぼ地を囲む細い穂の帯",1097,252,1.25,347,[
      oval(3,-2,3,19,12,5,"patina"),oval(-19,0,2,9,7,3,"moss"),
      rod(-22,1,2,-27,-5,16,1.7,"lime"),rod(-18,1,1,-16,-7,14,1.5,"moss"),
      rod(-11,4,4,-18,-10,19,1.6,"moss"),rod(-9,3,2,-5,-4,22,1.31,"moss"),
      rod(-5,-4,22,-6,-7,27,1.9,"tan"),rod(0,4,2,-2,-5,17,1.8,"lime"),
      rod(3,3,3,1,-11,19,1.7,"moss"),rod(8,6,1,7,-7,25,1.2,"moss"),
      rod(7,-7,25,5,-11,30,1.68,"gold"),rod(11,5,2,15,-9,17,1.72,"lime"),
      rod(13,2,4,21,-2,22,1.75,"moss"),rod(20,-1,3,29,-10,12,1.58,"tan"),
      rod(5,8,3,9,8,11,2,"moss")
    ]);
    put("砂丘に連なる低い草の塚",911,459,1.36,347,[
      oval(-9,1,5,16,12,8,"wood"),oval(12,-5,7,15,13,9,"patina"),
      rod(-10,1,9,-20,-5,20,2.9,"moss"),rod(-20,-5,20,-28,-13,17,2,"gold"),
      rod(-7,3,7,-13,-9,24,2.1,"lime"),rod(-12,3,7,-17,2,17,2.1,"tan"),
      rod(-7,5,9,-2,-7,19,2,"moss"),rod(-1,4,5,8,-5,17,2.8,"lime"),
      rod(10,0,8,10,-10,19,2,"moss"),rod(16,-1,10,22,-12,20,2.1,"moss"),
      rod(17,1,5,28,-6,12,1.6,"lime"),rod(12,3,5,19,3,11,2,"gold"),
      oval(-19,8,3,8,5,3,"moss"),oval(-24,4,3,7,5,3,"sandstoneGray")
    ]);
    put("砂利道の西の草むら",1218,191,1.27,327,[
      oval(11,-3,6,18,12,9,"moss"),oval(16,3,3,11,9,6,"patina"),
      oval(-13,-2,3,12,7,4,"wood"),rod(-12,1,4,-23,-10,13,2,"lime"),
      rod(-15,-1,4,-13,-9,20,2,"moss"),rod(-13,-9,20,-14,-19,22,1.5,"gold"),
      rod(-7,2,3,-4,-11,15,2,"lime"),rod(3,4,4,-1,-18,21,2.3,"moss"),
      rod(7,2,9,9,-11,24,3,"lime"),rod(9,-11,24,5,-22,28,1.5,"gold"),
      rod(14,4,6,17,-9,19,2.4,"moss"),rod(13,2,8,25,-4,15,2,"tan"),
      rod(24,0,5,30,-8,9,2.4,"moss")
    ]);
  }

  function southernHeadland(put){
    put("旧灯台の南の風衝草原",6,-165,1.15,344,[
      oval(-16,-1,4,11,9,5,"patina"),oval(-4,4,6,15,10,7,"moss"),
      oval(7,-1,5,14,10,7,"wood"),oval(11,-5,10,15,8,7,"moss"),
      rod(-15,0,4,-23,-5,12,2,"moss"),rod(-17,4,5,-13,-1,14,1.55,"lime"),
      rod(-7,6,7,-11,-5,16,2.4,"moss"),rod(-11,-5,16,-22,-10,17,1.2,"gold"),
      rod(0,6,7,-2,-6,19,2.2,"lime"),rod(1,1,7,7,-6,18,1.7,"patina"),
      rod(12,5,7,12,-10,21,2.1,"moss"),rod(12,-10,21,9,-16,24,1.27,"tan"),
      rod(9,5,6,18,1,17,2.3,"lime"),rod(15,4,4,24,0,11,1.75,"moss"),
      rod(8,7,5,18,8,4,2.4,"tan"),oval(27,1,3,6.5,6,3.9,"sandstoneGray")
    ]);
    put("南東へ続く旧柵の礎石",62,-216,.99,311,[
      oval(-10,4,3,14,7,3.8,"stoneShade"),box(-6,1,5,8,6,4,"sandstoneGray",2),
      box(-4,1,12,2.6,2,6,"wood",.3),rod(-6,3,12,-7,2,18,1.4,"ash"),
      oval(12,-1,3,12,8,3.75,"patina"),rod(9,2,3,6,-8,11,1.4,"lime"),
      rod(13,4,3,18,-3,12,1.61,"moss"),rod(16,-2,2,26,-9,7,2,"lime")
    ]);
    put("風にほどける穂の束",159,-265,1.29,328,[
      oval(0,-3,5,17,12,7,"moss"),oval(6,4,4,12,8,6,"patina"),
      rod(-12,3,3,-22,-4,14,2.65,"moss"),rod(-22,-4,14,-30,-14,10,1.6,"gold"),
      rod(-9,2,3,-14,-10,20,3,"lime"),rod(-14,-10,20,-21,-18,20,1.65,"tan"),
      rod(-3,7,5,-8,-9,17,3.2,"moss"),rod(-8,-9,17,-16,-21,23,1.7,"gold"),
      rod(4,1,7,-1,-10,25,2.5,"moss"),rod(-1,-10,25,-6,-22,29,1.57,"gold"),
      rod(7,6,5,11,-7,21,2,"lime"),rod(11,-7,21,9,-18,22,1.4,"tan"),
      rod(11,5,3,20,-4,14,1.84,"moss"),rod(20,-4,14,22,-16,14,1.1,"gold"),
      rod(-1,6,3,13,5,12,1.91,"lime"),rod(5,5,2,21,2,5,1.8,"tan")
    ]);
    put("記念碑のそばの低い岩棚",378,-349,.95,12,[
      oval(-6,1,3,16,9,4.2,"stoneShade"),oval(6,0,5,14,10,5.5,"sandstoneGray"),
      rod(-12,0,6,-2,-4,10,1.6,"ash"),oval(18,3,4,9,6,4,"patina"),
      rod(15,4,4,13,2,12,1.4,"moss"),rod(21,1,3,28,-3,9,1.2,"lime"),
      oval(-22,0,3,6.5,4.5,3.5,"tan")
    ]);
    put("入江の短い芝と海浜の小花",418,-294,.96,356,[
      oval(-9,2,4,12,8,5,"moss"),oval(9,-2,3,14,10,5,"patina"),
      rod(-17,4,2,-22,-4,11,1.7,"lime"),rod(-5,4,5,-10,-9,14,1.8,"moss"),
      oval(-11,-9,15,3.1,3.5,2.3,"iv"),rod(3,6,3,8,-2,12,1.9,"lime"),
      rod(9,3,4,14,-6,9,2,"moss"),oval(13,-5,11,3,3,2.6,"gold"),
      oval(24,-1,2,6,4,2.8,"moss")
    ]);
    put("南浜に突き出す褐色の泥炭",650,-298,1.17,350,[
      oval(-12,2,3,17,11,4,"umber"),rod(-22,-1,5,-3,-3,9,4,"wood"),
      rod(-24,2,8,-2,-1,12,1.9,"moss"),rod(-5,1,11,6,-7,19,2.5,"patina"),
      rod(-8,4,10,-16,-1,18,2.1,"lime"),oval(10,0,4,13,8,5,"patina"),
      rod(10,-1,6,5,-8,17,2,"moss"),rod(11,4,3,19,-4,11,2,"lime"),
      oval(25,0,2,6,4,3,"sandstoneGray")
    ]);
    put("南浜の張り出しに残ったタソック",713,-348,1.29,341,[
      oval(0,0,8,14,13,10,"wood"),oval(-6,1,10,13,11,10,"tan"),
      oval(-2,-5,17,17,12,10,"moss"),oval(10,-7,12,12,10,8,"patina"),
      rod(-10,5,11,-18,-6,21,3.5,"moss"),rod(-18,-6,21,-30,-13,19,1.87,"lime"),
      rod(-6,6,12,-10,-8,26,2.8,"lime"),rod(-10,-8,26,-22,-18,28,2.15,"gold"),
      rod(-2,5,11,-1,-11,28,2.9,"moss"),rod(-1,-11,28,-7,-21,36,1.67,"lime"),
      rod(3,8,12,5,-9,25,2.33,"moss"),rod(7,2,14,14,-6,24,2.72,"lime"),
      rod(14,-6,24,12,-16,29,1.37,"tan"),rod(11,3,11,21,-4,17,2.77,"moss"),
      rod(21,-4,17,28,1,10,1.6,"tan"),rod(7,8,7,16,4,16,2.8,"gold"),
      rod(-6,8,5,-12,3,17,2.4,"tan"),rod(1,9,6,-4,2,17,2.4,"moss"),
      rod(6,12,3,4,8,12,1.5,"wood")
    ]);
    put("草の間からのぞく薄い砂岩",787,-352,1.01,21,[
      "v -11 1 5 16 12 7 sandstoneGray",rod(-20,3,7,-9,0,12,1.36,"ash"),
      "v 4 -3 6 11 8 9 stoneShade",rod(2,-6,11,9,2,10,1.2,"gold"),
      oval(17,0,4,11,8,5.4,"moss"),rod(8,2,3,9,-5,13,2.13,"patina"),
      rod(19,0,5,18,-8,12,1.97,"lime"),rod(20,-2,3,29,-8,9,1.47,"moss")
    ]);
    put("南岸の藻の打ち上がった段丘",1003,-277,1.1,348,[
      oval(3,2,3,24,10,4,"patina"),oval(11,0,5,14,10,6,"sandstoneGray"),
      rod(-23,2,3,-10,-7,7,2.6,"umber"),rod(-22,2,3,-13,10,3,1.9,"tea"),
      rod(-11,8,4,5,8,6,2,"bronze"),rod(-14,9,3,-9,5,8,1.22,"gold"),
      rod(-8,-4,5,3,-2,8,2.3,"moss"),rod(-3,-4,4,-13,-13,17,1.9,"lime"),
      rod(7,-5,7,14,-8,13,1.8,"tan"),oval(22,7,2,7,4,3,"stoneShade")
    ]);
    put("海風に曲がる高い種穂",1090,-209,1.26,333,[
      oval(-4,-1,5,18,10,7,"moss"),oval(15,5,3,12,7,4,"patina"),
      rod(-16,2,3,-17,-8,18,1.54,"lime"),rod(-17,-8,18,-23,-14,23,1.73,"tan"),
      rod(-12,4,5,-4,-11,20,2.1,"moss"),rod(-7,0,7,-14,-12,27,2.1,"patina"),
      rod(-14,-12,27,-21,-21,32,1.96,"gold"),rod(2,6,7,1,-14,23,1.7,"lime"),
      rod(4,0,9,11,-7,24,2.44,"moss"),rod(11,-7,24,8,-16,30,1.8,"gold"),
      rod(10,0,3,19,-7,14,2.24,"moss"),rod(17,4,4,26,0,14,1.74,"lime"),
      rod(12,5,4,15,-3,10,2.05,"tan")
    ]);
  }

  // 海岸で折れ曲がる短い波頭。岸と景物を除いた水面だけに描く。
  function southAtlantic(ground){
    const waves=new WeakMap();
    return (ctx,view,seconds)=>{
      if(seconds==null)return;
      const mask=ground.waterMask(ctx,view),dot=fieldSeaPixel(view,mask);
      if(!waves.has(mask)){
        const runs=[[],[]],step=3.5*view.scale;
        for(let j=0;j*step<view.height;j++){
          const y=(Math.round(j*step)+Math.min(view.height,Math.round((j+1)*step)))>>1;
          for(let i=0;i*step<view.width;i++){
            const x=(Math.round(i*step)+Math.min(view.width,Math.round((i+1)*step)))>>1;
            if(!mask[y*view.width+x])continue;
            const sea=noise(i/9,j/2.6),gap=noise(i/19,j/11);
            if(sea<.38||gap<.24)continue;
            const group=gap>.53?0:1;
            const bend=3.8*Math.sin(i*.079)+5.4*noise(i/30,j/18);
            const phase=j*.72+i*.11+bend+sea;
            runs[group].push([x,y,phase,5.1*gap+sea*.8]);
          }
        }
        waves.set(mask,runs);
      }
      ctx.save();
      const runs=waves.get(mask);
      for(let k=0;k<runs.length;k++){
        ctx.fillStyle=k?"rgba(167,222,225,.26)":"rgba(244,251,234,.40)";
        const advance=seconds*(k?2.55:3.21);
        for(const [x,y,phase,swing] of runs[k]){
          if(Math.cos(phase+advance+.62*Math.sin(seconds*.71+swing))>.942)dot(ctx,x,y);
        }
      }
      ctx.restore();
    };
  }

  const fort=pembrokeLight();
  registerRegionalField(withJapanFortEntrance({
    country:"latam",id:13,place:"フォークランド諸島",name:"ペンブローク岬の白帯の灯台",
    site:"東フォークランド島・ペンブローク岬",landmark:"旧ペンブローク岬灯台",
    description:"ペンブローク岬はフォークランド諸島の東の端です。風の強い草原を抜けると、白い砂浜と岩だらけの海岸が続きます。岩場で海藻を食べるシロコバシガンは、雄が真っ白で、雌には細かいしま模様があります。",
    sources:[
      ["Serge Ouachée｜灯台の外観・白帯の上下に並ぶ採光窓","https://commons.wikimedia.org/wiki/File:Pembroke_Lighthouse.jpg"],
      ["フォークランド諸島博物館｜再建後の白帯と灯台の高さ","https://falklands-museum.com/cape-pembroke-lighthouse"],
      ["Trinity House｜1959年調査・灯室の菱形ガラスと回廊","https://nationalarchives.gov.fk/jdownloads/Shipping%20-%20Lighthouses%20Beacons%20and%20Navigation%20Aids/R-SHI-CAP-1-1.%20Colonial%20Lights%20Falkland%20Islands.%20Cape%20Pembroke%20Lighthouse%20and%20Mengeary%20Point.%20Report%20on%20condition%20of%20lighthouse%20stations%20following%201959%20survey.pdf#page=2"],
      ["フォークランド諸島公文書館｜塔身の組立図と玄関の開口","https://nationalarchives.gov.fk/jdownloads/Shipping%20-%20Lighthouses%20Beacons%20and%20Navigation%20Aids/R-SHI-CAP-1-4.%20Plans%20of%20Cape%20Pembroke%20Lighthouse%20-%20circa%20January%201964.pdf#page=15"],
      ["Trinity House｜1983年現地調査・塔の入口室と砂地","https://www.nationalarchives.gov.fk/jdownloads/Shipping%20-%20Lighthouses%20Beacons%20and%20Navigation%20Aids/R-SHI-CAP-1-2.%20Falkland%20Islands.%20Reports%20on%20Cape%20Pembroke%20Lighthouse%20and%20Navigation%20Aids%20in%20Port%20William%20and%20Stanley%20Harbour.%20November%201983.pdf#page=8"],
      ["Trinity House｜2018年の外観写真と塔脚の金属扉","https://www.trinityhouse.co.uk/asset/3230/download?1538408507=#page=11"],
      ["フォークランド諸島政府｜管理道路と灯台敷地の航空写真","https://www.legislation.gov.fk/download/pdf/8cf42032-aa69-4dd9-b3bd-f1992a34f659/ccf13041-6840-408b-ad71-e36d89aeeeda/fisl-2024-2_2024-06-19.pdf#page=4"],
      ["海事当局｜港湾案内の旧灯台と現役の灯火","https://www.falklandislands.com/downloads/Harbour%20and%20Ports%20information%20booklet%202025.pdf#page=37"],
      ["観光局｜岬の散策図とスクリューの写真","https://www.falklandislands.com/downloads/CapePembroke_GypsyCove.pdf#page=2"],
      ["観光局｜サーフ湾方面の岩礁、白浜、灯台と記念碑の位置","https://www.falklandislands.com/downloads/Stanley%20-%20Around%20Surf%20Bay.pdf#page=1"],
      ["観光局｜アトランティック・コンベヤー号記念碑の軸の向き","https://www.falklandislands.com/things-to-do/atlantic-conveyor-memorial-p675971"],
      ["Trinity House｜記念碑に添えられた方位盤","https://www.trinityhouse.co.uk/asset/2888/download?1505827193=#page=47"],
      ["Royal Fleet Auxiliary｜青銅の羽根と献花の写真記録","https://rfaa.uk/wp-content/uploads/2023/01/2007-12-Gunline.pdf#page=11"],
      ["諸島政府｜スタンリー共有地の西風、砂丘と海鳥","https://www.gov.fk/environment/wp-content/uploads/sites/6/2025/09/A-Management-Plan-for-Stanley-Common-2019-2024.pdf#page=11"],
      ["英国南極調査所｜岬の砂岩に由来する海浜の砂","https://nora.nerc.ac.uk/id/eprint/509210/1/The%20geology%20of%20the%20Falkland%20Islands%20-%20BAS%20Scientific%20Report%2076.pdf#page=34"],
      ["英国自然環境研究会議｜岬に露出する板状の斜交層理","https://nora.nerc.ac.uk/id/eprint/514068/1/FI-TRSEreview.pdf#page=65"],
      ["Falklands Conservation｜砂丘のくぼ地と湿った草原","https://falklandsconservation.com/wp-content/uploads/2020/07/Important-Plant-Areas-of-the-Falkland-Islands.pdf#page=35"],
      ["Falklands Conservation｜旧灯台の周りのブルーグラス","https://falklandsconservation.com/wp-content/uploads/2020/07/Leaflet-Advice-for-planting-bluegrass-and-other-species-from-tillers-1.pdf#page=3"],
      ["キュー王立植物園｜岬のタソックと植生回復試験の写真","https://www.kew.org/sites/default/files/Samara%2032_web.pdf#page=8"],
      ["Sailing SOUTH｜岩の間に浮かぶケルプと海の色","https://sailing-south-2024.com/en/logbook-en/falkland-islands-beaches/"],
      ["Falklands South Atlantic｜シロコバシガンの雌雄と採食場所","https://www.falklands-southatlantic.com/bird%20kelp%20goose.html"],
      ["観光局｜オタリアの休み方と雄のたてがみ","https://www.falklandislands.com/things-to-do/seals-whales-and-dolphins?p=1"]
    ],
    terrain,fort,fortScale,
    build(art,{renderer,model,stamp,sceneryFrame}){
      const ground=terrain.build(renderer,art.camera);
      const scene=createFieldScenery(ground,sceneryFrame,terrain.color,art.camera.pitch);
      model("旧ペンブローク岬灯台",fort,art.camera.heading);
      function put(name,u,v,scale,angle,parts){
        model(name,parts,angle);
        scene.place(name,u,v,scale,angle);
      }
      put("アトランティック・コンベヤー号の記念碑",314,-306,1.31,art.camera.heading+17,conveyor);
      put("灯台守の家の旧柵",8,107,1.20,art.camera.heading,keeperFence);
      put("北岸のイルカ観察案内板",859,302,1.17,art.camera.heading+90+Math.atan2(28,126)*180/Math.PI,dolphinPanel);
      put("岩浜で見張るシロコバシガンの雄",326,345,1.05,-13,whiteGander);
      put("海藻をついばむシロコバシガンの雌",388,355,1.04,7,feedingGoose);
      put("離れ岩に上がったオタリア",741,-556,1.29,art.camera.heading+90+Math.atan(-.28)*180/Math.PI,seaLion);
      ledges(put);
      capeGrasses(put);
      southernHeadland(put);
      return {...scene,terrain:ground,name:this.name,description:this.description,
        hasMotion:true,paintMotion:southAtlantic(ground),
        drawEnemyFort(ctx,x,y,scale){stamp(ctx,"旧ペンブローク岬灯台",x,y,scale*fortScale);}
      };
    }
  },16*fortScale+4));
})();
