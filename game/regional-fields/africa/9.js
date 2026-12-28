"use strict";

(() => {
  const heading=battleArt.camera.heading, yaw=heading*Math.PI/180;
  const sin=Math.sin(yaw), cos=Math.cos(yaw);
  // 南の出入口から南西へ曲がる街路を望む。東端の控え壁をカメラから見える側に置く。
  const b=(x,y,z,w,d,h,c,r=0)=>["b",x,y,z,w,d,h,r,c].join(" ");
  const o=(x,y,z,w,d,h,c)=>["e",x,y,z,w,d,h,c].join(" ");
  const rod=(...args)=>"l "+args.join(" ");
  const mosque=[b(0,-17,10,31,14,10,"iv",1),b(0,-17,2,32,15,2,"tan"),
    b(0,-17,21,32,15,1,"foam"),b(0,-17,22,28,11,1,"tan"),
    b(0,-2,7,5,2,7,"tea"),b(0,-1,6,3,2,6,"ink"),o(0,-1,12,3,2,3,"ink")];
  function spire(x,y,base,rise,r){
    for(let j=0;j<rise;j+=2){
      const a=r*(1-.77*j/rise);
      mosque.push(b(x,y,base+j+1,a,a,1,"iv",1));
      if(j%8===2){
        mosque.push(rod(x-a-3,y,base+j,x+a+3,y,base+j,.84,"wood"),
          rod(x,y-a-3,base+j,x,y+a+3,base+j,.84,"wood"));
      }
    }
    mosque.push(o(x,y,base+rise+1,1.6,1.6,2,"tan"));
  }
  spire(-10,-17,19,38,9);
  spire(23,-16,19,27,7);
  for(const x of [-28,-19,-10,10,19,28]){
    mosque.push(b(x,-3,10,2,3,10,"foam"),b(x,-3,23,1,2,4,"iv"));
    if(Math.abs(x)!==28)mosque.push(b(x-4,-2,14,1,1,2,"deep"));
  }
  for(const y of [-6,-13,-20,-27]){
    mosque.push(b(-31,y,9,3,2,9,"iv"),b(-31,y,21,2,1,5,"foam"));
    for(const z of [7,15,20])mosque.push(b(-33,y,z,2,.8,.7,"wood"));
  }
  const features=[];
  function trace(material,points,width=0,level=35,edge=4){
    features.push({shape:width?"line":"area",material,width,level,edge,points:points.map(([u,v])=>[-(u-500)*sin-v*cos,(u-500)*cos-v*sin])});
  }
  // 礼拝堂前の広場へ、街区ごとに曲がる路地が合流する。
  trace("plaster",[[-82,-229],[135,-207],[266,-103],[231,104],[126,210],[-66,169],[-144,11]]);
  trace("grove",[[24,235],[298,200],[312,432],[141,560],[-133,378]],0,38,32);
  trace("brick",[[264,-654],[584,-601],[712,-315],[469,-208],[272,-253]],0,42,14);
  trace("earth",[[627,278],[891,221],[1136,268],[1087,669],[863,612],[616,418]],0,38.5,22);
  trace("grove",[[862,-302],[983,-612],[1307,-467],[1326,-219],[1014,-168]]);
  trace("earth",[[-73,-131],[1,-81],[104,-96],[168,-70],[223,28],[213,102],[95,156],[-30,126]],6);
  // 大モスク前の曲がった幹線から、窯の横と市場の間を抜ける路地を分ける。
  // 旧市街の中庭の縁は段差を作らず、日干しれんがと土の色で描き分ける。
  trace("ochre",[[198,-226],[662,-252],[744,-171],[781,-38],[602,-18],[417,82],[296,64],[242,-42]]);
  trace("earth",[[281,-198],[425,-207],[446,-41],[327,-24]],0,35,2);
  trace("plaster",[[315,-167],[396,-172],[400,-79],[348,-69]]);
  trace("grove",[[456,-202],[643,-221],[675,-98],[530,-69],[468,-87]]);
  trace("silt",[[505,-171],[611,-187],[626,-124],[514,-113],[505,-171]],10,35,1);
  trace("ochre",[[387,103],[603,51],[786,-87],[1042,54],[955,204],[630,197],[455,264]]);
  trace("earth",[[638,76],[778,-31],[886,30],[831,146],[696,159]]);
  trace("plaster",[[689,74],[778,14],[832,48],[802,109],[721,118]]);
  trace("grove",[[70,173],[255,118],[391,171],[331,246],[163,253]]);
  trace("silt",[[422,-238],[458,-41],[492,61],[529,219]],22,35,3);
  trace("silt",[[233,-3],[419,-34],[726,-86],[937,-310]],16,35,3);
  const bazaar=[[19,-701],[80,-377],[178,-194],[203,-79],[286,48],[386,83],[609,49],[792,-93],[877,-86],[1066,82],[1294,29]];
  trace("earth",bazaar,47,35,2);
  trace("dust",bazaar,32,35,2);
  const north=fieldStreet(160,-365,-4),south=fieldStreet(-66,345,8),kiln=fieldStreet(340,671,0),east=fieldStreet(1195,-404,90);
  function street(axis,length){
    const points=[0,length].map(d=>axis.lot(d,0,1).slice(0,2));
    trace("ochre",points,44,35,4);
    trace("dust",points,25,35,4);
  }
  street(north,1038);street(south,1274);street(kiln,610);street(east,928);
  for(const alley of [[[258,-32],[303,-221],[303,-375]],[[755,-407],[755,-160],[792,-93]],
    [[230,387],[253,215],[386,83]],[[627,711],[627,442],[564,233],[411,52]],[[937,486],[976,211],[1066,82]]])
    trace("silt",alley,17,35,4);
  trace("plaster",[[31,6],[79,-88],[167,-91],[270,-15],[200,57],[121,113],[37,80]]);
  // 旧市街の裾を曲がる川と、窯の間を抜ける土の小径。
  const bank=[[-350,216],[-193,376],[-64,467],[78,543],[173,623],[321,691],[390,840],[712,1140]];
  trace("grove",bank,81,21,8);
  trace("sandbank",bank,57,12,4);
  trace("stream",bank,46,7,3);
  trace("grove",[[645,86],[698,107],[779,91],[804,163],[647,174],[612,152]]);
  trace("grove",[[254,-101],[346,-146],[371,-92],[308,-53]]);
  trace("rock",[[678,-688],[765,-570],[837,-527],[926,-483]],23,22,10);
  trace("earth",[[642,-692],[710,-519],[766,-484],[863,-474]],10,48,6);
  const terrain={type:"town",base:"land",features,colors:{ground:"#dba775",sky:"#ccab87",rock:"#8b624d",brick:"#c18a5e",
    stream:"#508b84",sandbank:"#d1b780",grove:"#acac63",plaster:"#eac99a",silt:"#d3a077",ochre:"#c28c64",dust:"#e0b388",earth:"#b67852"},
    walkableMaterials:["ground","plaster","grove","dust","ochre","silt","earth"]};
  registerRegionalField({country:"africa",id:9,place:"ブルキナファソ",key:"sya",
    name:"ボボ・ディウラッソの大モスクと旧市街",site:"ジュラソバの大モスクとシヤの土造りの街区",
    landmark:"木の梁が突き出す白い塔と、東の壁を支える列状の控え壁",
    description:"白い大モスクの南側を出発点に、広場から赤土の路地へ進む。陸屋根が連なる旧市街を広場の両脇へ寄せ、曲がりくねった道を中庭まで広げた。木陰には日よけの付いた店が並ぶ。",
    sources:[["Archnet｜礼拝室の長辺、東側の控え壁と塔の位置","https://www.archnet.org/sites/18886"],
      ["ユネスコ｜シヤの土壁と連続する陸屋根、二本の川に挟まれた旧市街","https://whc.unesco.org/fr/listesindicatives/6941/"],
      ["大モスク修復調査｜外壁・広場と塔の写真","https://edition-efua.acaref.net/wp-content/uploads/sites/6/2025/09/16.-Romuald-TCHIBOZO.pdf#page=16"]],
    terrain,fort:mosque,fortScale:1.78,
    build(art,{model,stamp,renderer,sceneryFrame}){
      const g=createJapanLandscape(renderer,art.camera,terrain,9);
      const scene=createFieldScenery(g,sceneryFrame,terrain.colors.sky,art.camera.pitch);
      model("dioulassoba",mosque);
      // 屋上の低い縁、木の水抜き、壁の小窓はそれぞれの中庭へ向ける。
      model("compound",[b(-13,0,10,18,29,10,"clay"),b(17,-15,8,14,14,8,"tea"),
        b(-13,0,20,18,29,1,"tan"),b(17,-15,17,14,14,1,"apr"),
        b(-13,28,22,18,1,2,"tea"),b(-30,0,22,1,28,2,"tea"),
        b(-22,29,7,4,1,7,"wood"),b(-22,30,5,3,1,5,"ink"),b(-4,29,13,3,1,3,"deep"),
        b(-31,11,12,1,3,2,"wood"),b(-31,-8,12,1,3,2,"wood"),
        b(30,10,4,1,19,4,"tan"),b(9,28,4,7,1,4,"clay"),b(28,28,4,3,1,4,"clay"),
        b(5,12,2,3,15,2,"tan"),b(6,6,6,3,9,2,"tan"),b(6,2,10,3,5,2,"tan")]);
      model("loft",[b(0,0,9,30,19,9,"tea"),b(0,0,18,31,20,1,"tan"),
        b(8,-3,26,19,15,8,"apr"),b(8,-3,34,20,16,1,"clay"),b(8,-3,35,17,13,1,"tan"),
        b(5,19,7,4,1,7,"deep"),b(-21,19,11,4,1,3,"wood"),b(17,12,26,3,1,4,"deep"),
        b(0,12,26,3,1,3,"wood"),b(-11,-5,26,1,4,3,"wood"),b(-30,0,12,1,3,2,"ink"),
        b(-22,0,21,7,14,2,"wood"),b(31,4,11,1,5,3,"wood")]);
      model("kilns",[b(0,0,6,30,18,6,"clay"),b(0,0,12,30,19,1,"tan"),
        b(-3,18,5,4,1,5,"ink"),b(15,18,8,3,1,2,"wood"),b(-31,4,6,1,3,4,"wood"),
        o(-10,22,4,5,5,5,"tea"),o(-22,23,3,4,5,4,"apr"),o(-20,6,15,7,6,2,"gold")]);
      model("stall",[b(0,-6,6,21,9,6,"wood"),b(0,0,17,23,18,1,"red"),
        b(-12,0,18,4,18,1,"gold"),b(4,0,18,4,18,1,"apr"),b(-20,14,8,1,1,8,"wood"),
        b(20,14,8,1,1,8,"wood"),b(0,10,3,19,4,3,"tea"),o(-9,10,6,6,4,3,"lime"),o(6,10,7,6,3,4,"sun")]);
      model("shade",[rod(0,0,0,1,0,20,3,"wood"),rod(1,0,12,19,0,25,2,"tea"),
        rod(1,0,12,-17,4,24,2,"wood"),o(-13,4,24,18,15,7,"moss"),o(15,3,26,18,15,9,"lime"),
        o(0,-6,31,24,17,10,"moss"),o(-5,-2,37,16,13,6,"lime")]);
      model("silo",["t 0 0 2 17 7 10 1 tan","t 0 0 19 13 14 1 1 gold",b(0,9,12,3,1,3,"wood"),b(0,0,2,6,6,2,"tea")]);
      const put=(name,u,v,s,a=0)=>scene.place(name,u,v,s,heading+a);
      // 沿道距離と道の中心からの後退量を指定する。角地も所属する街区の向きを保つ。
      function row(axis,offset,lots){
        for(const [d,name,size] of lots)put(name,...axis.lot(d,offset,size));
      }
      row(north,-89,[[57,"kilns",1.52],[186,"loft",1.67],[302,"compound",1.48],[414,"shade",1.29],
        [509,"loft",1.64],[614,"silo",1.31],[699,"compound",1.59],[826,"kilns",1.49],[922,"loft",1.53]]);
      row(north,87,[[38,"shade",1.35],[230,"compound",1.46],[337,"stall",1.32],[428,"stall",1.22],
        [506,"kilns",1.42],[705,"loft",1.61],[822,"compound",1.51],[936,"shade",1.44]]);
      row(south,-86,[[8,"loft",1.51],[125,"shade",1.16],[220,"stall",1.17],[400,"stall",1.21],[477,"stall",1.26],
        [557,"kilns",1.39],[786,"loft",1.54],[901,"compound",1.51],[1106,"shade",1.3]]);
      row(south,84,[[84,"shade",1.19],[185,"shade",1.51],[291,"shade",1.27],[392,"silo",1.39],
        [480,"shade",1.75],[596,"shade",1.36],[773,"shade",1.43],[868,"kilns",1.36],[968,"compound",1.42],[1098,"loft",1.49]]);
      row(kiln,75,[[113,"kilns",1.36],[216,"kilns",1.51],[403,"compound",1.56],[527,"shade",1.55]]);
      row(east,82,[[215,"loft",1.45],[321,"compound",1.48],[592,"stall",1.32],[692,"kilns",1.44]]);
      row(east,-83,[[31,"shade",1.63],[149,"loft",1.65],[267,"compound",1.49],[379,"silo",1.31],[570,"loft",1.57],[681,"shade",1.31],[796,"compound",1.58]]);
      for(const [u,v,size] of [[-114,148,1.48],[337,564,1.25],[481,-566,1.27],[889,-587,1.51],[66,-243,1.21],[1084,619,1.57]])put("shade",u,v,size);
      const shift=11;
      return {...scene,terrain:g,name:this.name,description:this.description,
        drawEnemyFort(ctx,x,y,scale){stamp(ctx,"dioulassoba",x+shift*sin*scale,y-shift*cos*art.camera.pitch*scale,scale*1.78);}};
    }
  });
})();
