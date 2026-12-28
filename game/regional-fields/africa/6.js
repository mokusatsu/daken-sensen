"use strict";

(() => {
  const heading=battleArt.camera.heading, theta=heading*Math.PI/180;
  const sin=Math.sin(theta),cos=Math.cos(theta);
  const block=(...v)=>"b "+v.join(" "), limb=(...v)=>"l "+v.join(" "), oval=(...v)=>"e "+v.join(" ");
  const wall=[];
  // 外周の各柱間に垂直脚と円弧を渡し、奥の傷んだ上段だけを低くする。
  const bays=18, turn=Math.PI*2/bays;
  const point=(i,r,z)=>[r*Math.sin(i*turn),.824*r*Math.cos(i*turn),z];
  function beam(i,j,r,z,thick,stone){
    wall.push(limb(...point(i,r,z),...point(j,r,z),thick,stone));
  }
  for(let k=0;k<bays;k++){
    const i=k-.5,j=k+.5;
    const levels=k===7?2:3;
    for(let ring=0;ring<5;ring++){
      if(k===0||k===9)continue;
      const radius=15+ring*2.65;
      wall.push(limb(...point(i,radius,1),...point(i,radius,2+ring*3),2,"tea"));
      beam(i,j,radius,2+ring*3,2.4,ring%2?"clay":"tan");
    }
    for(let deck=0;deck<levels;deck++){
      const z=deck*12;
      for(const t of [i,j]){
        wall.push(limb(...point(t,31,z),...point(t,31,z+8),2,"tan"));
        wall.push(limb(...point(t,33,z),...point(t,33,z+7),1.2,"iv"));
        wall.push(limb(...point(t,30,z+7),...point(t,33,z+7),1.55,"tan"));
      }
      for(let a=0;a<=8;a++){
        const t=k+.36*Math.cos(a*Math.PI/8), h=z+6+4*Math.sin(a*Math.PI/8);
        wall.push(limb(...point(t,29,h),...point(t,32,h),1.42,deck===2?"tan":"clay"));
      }
      beam(i,j,31,z+11,1.7,"tan");
      beam(i,j,33,z+11.5,1,"iv");
      if(deck!==0||k!==0)beam(i,j,27,z+3,2.9,"wood");
    }
  }
  wall.push(block(0,28,9,8,2,9,0,"tan"),oval(0,28,17,8,2,6,"iv"),
    block(0,30,6,5,1,6,0,"ink"),oval(0,30,12,5,1,6,"ink"),
    block(-7,30,8,1,1,8,0,"iv"),block(7,30,8,1,1,8,0,"iv"));
  const features=[];
  function shape(material,level,points,width=0,edge=2){
    features.push({shape:width?"line":"area",width,level,material,edge,points:
      points.map(([u,v])=>[-(u-500)*sin-v*cos,(u-500)*cos-v*sin])});
  }
  const ovalWalk=(a,d)=>Array.from({length:37},(_,n)=>[19+a*Math.cos(n*Math.PI/18),d*Math.sin(n*Math.PI/18)]);
  shape("paving",35,ovalWalk(275,269).slice(1));
  shape("border",35,ovalWalk(225,208),6);
  shape("limestone",35,ovalWalk(135,145).slice(1));
  shape("cobble",35,[[37,8],[248,-2],[503,-4],[833,74],[1203,58]],42);
  shape("plaza",35,[[224,-169],[431,-154],[531,-128],[603,-53],[535,87],[432,174],[275,150]],0,9);
  const laneStart=[535,381],laneEnd=[588,721];
  const slope=(laneEnd[0]-laneStart[0])/(laneEnd[1]-laneStart[1]);
  const roadside=v=>laneStart[0]+(v-laneStart[1])*slope;
  const frontage=180-Math.atan(slope)*180/Math.PI;
  shape("path",35,[[446,-675],[455,-334],[395,-103],[398,149],laneStart,laneEnd],31,8);
  shape("plaza",35,[[roadside(402)+25,402],[roadside(674)+25,674],
    [roadside(674)+99,674],[roadside(402)+99,402]],0,4);
  shape("border",35,[[263,2],[356,5],[399,-37],[441,4],[397,46],[356,5]],5);
  shape("ochre",35,[[554,-165],[717,-177],[982,-164],[1260,-248],[1341,78],[994,163],[681,127],[514,53]]);
  shape("paving",35,[[369,5],[512,15],[756,-28],[1141,-95]],18);
  // 手前は住宅遺構の中庭。モザイク床と仕切り壁は同じ平面図から描く。
  shape("paving",39,[[102,305],[426,305],[426,739],[102,739]]);
  shape("border",39,[[130,404],[397,404],[397,640],[130,640],[130,404]],12);
  shape("tile",39,[[159,435],[369,435],[369,615],[159,615]]);
  shape("border",39,[[264,442],[362,525],[264,609],[166,525],[264,442]],9);
  shape("plaza",39,[[264,470],[325,525],[264,580],[203,525]]);
  for(let row=0;row<7;row++)for(let col=0;col<8;col++){
    const u=174+25*col,v=449+25*row;
    if(Math.abs(u-264)+Math.abs(v-525)<54 || row===0&&col>5)continue;
    shape((col+row)%2?"paving":"border",39,[[u-11,v],[u,v-11],[u+11,v],[u,v+11]]);
  }
  shape("tile",39,[[236,525],[265,499],[294,525],[265,551],[236,525]],6);
  shape("limestone",46,[[313,434],[370,434],[370,493],[344,476],[346,452]]);
  for(const edge of [[[100,370],[100,304],[206,304]],[[266,304],[430,304],[430,475]],
    [[430,530],[430,747],[100,747],[100,423]],[[100,404],[198,404]],[[318,404],[430,404]],
    [[100,639],[346,639]],[[217,639],[217,747]],[[326,639],[326,747]]])shape("limestone",54,edge,6);
  // 畑の畝とオリーブの列を同じ斜めの畑境に合わせる。
  const plots=[[533,-278,1120,-692],[705,278,1447,642]];
  const olives=[];
  for(const [start,near,end,far] of plots){
    const direction=Math.sign(near);
    const tilt=u=>direction*(u-start)*.16;
    const poly=[[start,near],[end,near+tilt(end)],[end,far+tilt(end)],[start,far]];
    shape("grass",38,poly,0,19);
    shape("lawn",40,[...poly,poly[0]],10,6);
    for(let v=near+direction*52;Math.abs(v)<Math.abs(far)-23;v+=direction*94){
      shape("furrow",38,[[start+17,v],[end-17,v+tilt(end)]],18,7);
      for(let u=start+49;u<end-26;u+=94){
        if((u+v)%11===0)continue;
        olives.push([u,v+tilt(u)]);
      }
    }
  }
  shape("limestone",43,[[527,-268],[1122,-363],[1235,-393]],7);
  shape("limestone",41,[[707,264],[1467,386]],6);
  shape("plaza",35,[[517,-174],[1121,-261],[1241,-306],[1250,-372],[520,-258]]);
  // 闘技場の東側は、石道に正対する商店列と背後の住宅列を分ける。直交する路地で二つを結ぶ。
  shape("path",36,[[254,-462],[1118,-462]],46,9);
  shape("paving",36,[[254,-409],[1118,-409]],13,5);
  shape("path",36,[[1054,-496],[1054,156]],38,8);
  shape("plaza",36,[[990,-499],[1118,-499],[1118,-367],[990,-367]],0,7);
  const terrain={type:"town",base:"land",path:"stone",features,
    colors:{ground:"#cfb586",rock:"#99704d",sky:"#e6cca7",paving:"#dfc79e",border:"#b58362",
      tile:"#76938b",plaza:"#ead4aa",limestone:"#deb887",cobble:"#d3a778",path:"#bb9066",ochre:"#cfa172",
      grass:"#acaf60",lawn:"#859255",furrow:"#bb975d"},
    walkableMaterials:["ground","paving","border","plaza","limestone","cobble","path","ochre"]};
  registerRegionalField({
    country:"africa",id:6,key:"tunisia",place:"チュニジア",name:"エル・ジェムの円形闘技場とオリーブ平原",
    site:"チュニジア中部、古代ティスドルスの円形闘技場と考古学公園",
    landmark:"外周に三段のアーチを重ねた楕円形の観客席と、外壁の大きな出入口",
    description:"闘技場のアーチを抜け、外壁を巡る石畳から町の広場へ出る。低い建物の先にオリーブ畑を寄せ、考古学公園の邸宅跡を手前に移した。中庭の青い床にはモザイクのひし形を描いた。",
    sources:[["ユネスコ｜独立した外周壁、楕円の長短軸と周囲の建物の高さ","https://whc.unesco.org/en/list/38/"],
      ["チュニジア文化遺産振興庁｜柱とアーチ、階段席、軸線の配置","https://www.patrimoinedetunisie.com.tn/en/monuments/the-amphitheatre-of-thysdrus-el-jem/overview/"],
      ["チュニジア文化遺産振興庁｜考古学公園の住宅と床モザイク","https://www.patrimoinedetunisie.com.tn/en/museums/the-el-jem-museum/overview/"]],
    terrain,fort:wall,fortScale:1.99,
    build(art,{model,stamp,renderer,sceneryFrame}){
      const g=createJapanLandscape(renderer,art.camera,terrain,6);
      const scene=createFieldScenery(g,sceneryFrame,terrain.colors.sky,art.camera.pitch);
      model("thysdrus",wall);
      model("olive",[limb(0,0,0,-4,2,12,3,"wood"),limb(-4,2,11,7,3,18,2,"wood"),limb(-3,0,9,-10,-2,19,2,"tea"),
        oval(-9,-4,21,13,11,9,"moss"),oval(8,4,20,11,11,8,"moss"),oval(0,1,26,14,11,6,"lime")]);
      model("pollard",[limb(0,0,0,4,-3,10,3,"tea"),oval(7,-1,15,13,12,8,"moss"),oval(-6,2,19,9,11,9,"moss")]);
      const inStreetBlock=(u,v)=>(u>=245&&u<=1130&&v>=-590&&v<=-332)||Math.abs(u-1054)<82&&v>=-505&&v<=174;
      for(const [u,v] of olives){
        if(inStreetBlock(u,v))continue;
        const t=Math.sin(u*3+v*.17);
        scene.place(t>.6?"pollard":"olive",u,v,1.36+.24*t,heading+t*101);
      }
      model("column",["t 0 0 0 3 6 6 1 tan","t 0 0 3 24 4 3 1 iv","t 0 0 27 4 5 6 1 foam"]);
      model("shaft",["t 0 0 0 4 6 6 1 tan","t 0 0 4 8 4 4 1 iv"]);
      for(const [u,v] of [[138,442],[138,494],[138,546],[138,598],[185,409],[240,409],[295,409],[350,409],[393,441],[393,492],[393,543],[393,594],[296,643],[351,643]])
        scene.place(u===138||v===492||v===409&&u!==240?"column":"shaft",u,v,1.46,heading);
      model("cafe",[block(0,0,9,33,16,9,0,"iv"),block(0,0,19,34,17,1,0,"foam"),
        block(0,0,21,31,14,1,0,"tan"),block(0,16,6,21,1,6,0,"wood"),block(0,21,13,28,6,1,0,"sky"),
        block(-33,0,10,1,4,5,0,"sky"),block(12,-16,10,8,1,4,0,"sky"),block(12,-17,5,10,1,1,0,"foam"),
        block(-14,-16,12,4,1,3,0,"steel"),...[-24,-8,8,24].map(x=>block(x,26,7,1,1,7,0,"iv"))]);
      model("souk",[block(0,0,10,29,14,10,0,"apr"),block(0,0,20,30,15,1,0,"iv"),
        block(0,-5,23,13,9,2,0,"tan"),block(-16,-14,14,5,1,2,0,"tea"),block(-2,-14,14,5,1,2,0,"tea"),
        block(29,2,10,1,4,5,0,"wood"),...[-18,0,18].flatMap(x=>[block(x,14,6,5,1,6,0,"tea"),oval(x,14,12,5,1,4,"wood")])]);
      model("domus",[block(0,0,9,27,16,9,0,"tan"),block(0,0,19,29,18,1,0,"iv"),
        block(0,0,22,24,13,2,0,"tea"),block(0,17,7,5,1,7,0,"deep"),block(-17,17,13,4,1,3,0,"sky"),
        block(17,17,13,4,1,3,0,"sky"),block(-28,-5,11,1,6,6,0,"tea"),block(28,-5,11,1,6,6,0,"tea")]);
      model("cypress",[limb(0,0,0,0,0,13,2,"wood"),oval(0,0,20,6,6,18,"moss"),oval(0,0,34,4,4,12,"moss")]);
      // 東西道 (theta=0) の南列は -v 側へ、北列は +v 側へ入口を向ける。
      const southFacing=heading+270,northFacing=heading+90;
      const southFront=[
        ["souk",310,-386,1.34],["domus",531,-386,1.26],["cafe",639,-386,1.29],
        ["domus",744,-386,1.25],["souk",889,-386,1.33]
      ];
      const northFront=[
        ["cafe",379,-537,1.2],["domus",535,-537,1.18],["souk",691,-537,1.24],["domus",848,-537,1.19]
      ];
      for(const [name,u,v,s] of southFront)scene.place(name,u,v,s,southFacing);
      for(const [name,u,v,s] of northFront)scene.place(name,u,v,s,northFacing);
      // 並木は街路の端にだけ置き、店先・進軍帯の前へ出さない。
      for(const [u,v,s] of [[220,-502,1.12],[333,-574,1.04],[492,-575,1.08],[650,-575,1.04],[808,-575,1.1],[965,-568,1.03],
        [1114,-309,1.06],[1114,-159,1.03],[1114,-10,1.08],[-47,218,1.14],[-83,271,1.09],[-129,313,1.11],
        [436,325,1.08],[468,407,1.1],[494,524,1.05],[548,658,1.06]])scene.place("cypress",u,v,s,heading);
      const apron=71;
      return {...scene,terrain:g,name:this.name,description:this.description,
        drawEnemyFort(ctx,x,y,scale){stamp(ctx,"thysdrus",x+sin*apron*scale,y-cos*art.camera.pitch*apron*scale,scale*1.99);}};
    }
  });
})();
