"use strict";

registerJapanFieldRevision("yamaguchi", base => {
  const river = [
    [-1100,-153],[-842,-60],[-675,-1],[-553,50],[-457,106],[-340,167],
    [-267,219],[-224,259],[-208,295],[-208,393],[-196,455],[-166,526],
    [-103,586],[-28,627],[114,653],[263,634],[402,591],[548,530],[708,436],[930,369],[1100,354],
  ];
  const bridgeScale = 1.8, bridgeAngle = -9;
  const bridgeYaw = bridgeAngle*Math.PI/180;
  const bridgePoint = offset => [-208+offset*Math.cos(bridgeYaw),338+offset*Math.sin(bridgeYaw)];
  const joints = [-150,-93,-31,31,93,150];
  // 各径間の基準は河床の標高14。桁橋の外端で標高35の舗道に着く。
  const landing = (35-14)/bridgeScale;
  const spring = 15.4;
  const bridge = joints.slice(0,-1).map((start,span) => {
    const end = joints[span+1], middle = (start+end)/2;
    const localX = fraction => (end-start)*(fraction-.5)/bridgeScale;
    const endSpan = span === 0 || span === 4;
    function deck(fraction) {
      const arch = Math.sin(Math.PI*fraction);
      if (span === 0) return landing+(spring-landing)*fraction+2.5*arch;
      if (span === 4) return spring+(landing-spring)*fraction+2.5*arch;
      return spring+9.5*arch;
    }
    const parts = [];
    for (let index=0; index<10; index++) {
      const from = index/10, to = (index+1)/10;
      const x = localX(from), nextX = localX(to), z = deck(from), nextZ = deck(to);
      const radius = (nextX-x)/2+.34;
      parts.push(`b ${(x+nextX)/2} 0 ${deck((from+to)/2)} ${radius} 5.1 .9 0 tan`);
      for (const side of [-5,5]) {
        parts.push(
          `l ${x} ${side} ${z-2.4} ${nextX} ${side} ${nextZ-2.4} 1.58 wood`,
          `l ${x} ${side} ${z-.4} ${nextX} ${side} ${nextZ-.4} 1 tea`,
          `l ${x} ${side} ${z+3.1} ${nextX} ${side} ${nextZ+3.1} .72 tan`,
        );
        if (index%2 === 0) parts.push(`l ${x} ${side} ${z} ${x} ${side} ${z+3.15} .67 wood`);
      }
    }
    if (endSpan) {
      const bank = localX(span === 0 ? 0 : 1);
      parts.push(`b ${bank} 0 ${(landing-1)/2} 3.1 6.4 ${(landing-1)/2} .42 slate`,
        `b ${bank} 0 ${landing-.5} 2.6 5.8 .7 0 steel`);
      for (const fraction of [.36,.66]) {
        const x = localX(fraction), z = deck(fraction)-2;
        for (const y of [-3.55,3.55]) {
          parts.push(`l ${x} ${y} 0 ${x} ${y} ${z} 1 wood`);
        }
        parts.push(`l ${x} -4.8 ${z} ${x} 4.8 ${z} 1.12 tea`);
      }
    }
    return {
      label: `錦帯橋の第${span+1}橋`,
      at: [[...bridgePoint(middle),bridgeScale]],
      angle: bridgeAngle,
      parts,
    };
  });
  bridge.push({
    label: "錦帯橋の石積橋脚",
    angle: bridgeAngle,
    at: joints.slice(1,-1).map(offset=>[...bridgePoint(offset),bridgeScale]),
    parts: [
      "b 0 0 .7 6.9 9 1.1 2.1 slate",
      "b 0 0 2.8 5.8 8.1 2.1 2.2 steel",
      "b 0 0 6.5 5.2 7.5 2.2 2.1 steel",
      "b 0 0 10.2 4.6 6.8 2.1 2 steel",
      "b 0 0 12.8 5.4 7.25 1.05 .75 ash",
      "b 0 0 14 4.5 5.8 .75 .2 wood",
      "b -2 7 4.2 1.55 .85 .52 .1 ash", "b 1 6.5 8 1.42 .72 .49 .1 ash",
    ],
  });

  const townApproach = [bridgePoint(-149),[-393,370],[-443,387],[-507,413],[-582,439],[-676,457],[-817,468]];
  const townLane = [[-507,413],[-488,462],[-466,511],[-454,568]];
  const parkApproach = [bridgePoint(149),bridgePoint(170),[-23,341],[-11,375],[20,413],[57,452],
    [92,490],[124,521],[166,557],[225,586],[281,587],[322,561]];
  const gardenWalk = [[92,490],[114,468],[147,445],[183,452],[233,473],[271,513],[290,552],[281,587]];
  const pond = [[130,470],[151,455],[186,462],[226,482],[255,514],[268,546],[247,565],
    [212,558],[180,536],[149,500]];
  const irisRows = [[[159,491],[180,512],[208,535]],[[205,481],[222,498],[241,523]],[[240,542],[250,548]]];
  const area = (points,material,level,edge) => ({shape:"area",points,material,level,edge});
  const line = (points,width,material,level,edge) => ({shape:"line",points,width,material,level,edge});
  const fortYaw = 309*Math.PI/180;
  const fortApron = [[-49,-72],[-49,72],[78,72],[78,-72]].map(([u,v])=>[
    (500-u)*Math.sin(fortYaw)-v*Math.cos(fortYaw),
    (u-500)*Math.cos(fortYaw)-v*Math.sin(fortYaw),
  ]);
  const terrain = {
    ...base.terrain,
    colors: {...base.terrain.colors, pavement:"#d9c5a1", pavingEdge:"#aa9778"},
    features: [
      ...base.terrain.features.filter(feature=>feature.shape === "ridge"),
      area(fortApron,"ground",35,17),
      line(river,147,"bank",24,22),
      line(river,133,"shallows",14,10),
      line(river,109,"water",14,8),
      area([[-506,122],[-466,139],[-425,174],[-389,206],[-360,260],[-354,307],[-378,304],
        [-403,263],[-448,230],[-489,199],[-535,171]],"gravel",22,13),
      area([[-390,390],[-361,380],[-344,406],[-318,447],[-291,479],[-270,513],[-286,539],
        [-329,515],[-364,483],[-393,439]],"gravel",24,14),
      area([[-850,364],[-741,367],[-656,355],[-565,309],[-506,290],[-446,269],[-390,294],[-361,354],
        [-389,404],[-407,453],[-453,529],[-531,570],[-679,593],[-842,536]],"townClay",35,17),
      area([[-55,334],[-13,341],[41,365],[107,400],[171,424],[246,451],[300,500],
        [330,560],[303,604],[243,635],[169,620],[86,584],[34,548],[-1,515],[-42,464]],"gardenLawn",35,14),
      area(pond,"moatStone",29,12),
      area([[143,474],[154,466],[184,474],[218,491],[243,518],[255,541],[245,553],
        [214,547],[185,529],[155,495]],"moat",23,8),
      ...irisRows.map(points=>line(points,6,"irisGrass",26,3)),
      line(townLane,15,"pavingEdge",35,5),
      line(townLane,9,"pavement",35,3),
      line(townApproach,24,"pavingEdge",35,5),
      line(townApproach,15,"pavement",35,4),
      line(parkApproach,18,"pavingEdge",35,5),
      line(parkApproach,13,"pavement",35,4),
      line(gardenWalk,9,"pavement",35,4),
      line([[349,522],[432,477],[509,431],[595,372],[679,324],[773,279]],10,"path",35,4),
    ],
  };

  const place = (label,at) => ({...base.props.find(prop=>prop.label===label),at});
  const props = [
    ...bridge,
    place("上流に浮かぶ屋形舟",[[-390,143,1.36,28]]),
    place("火籠を掲げた鵜舟",[[-174,479,1.46,66]]),
    place("錦川を泳ぐ鵜",[[-232,508,1.25,62]]),
    place("河原の丸石",[[-474,176,1.12,43],[-388,257,1.06,352],[-337,460,1.12,25]]),
    place("礫州の小石",[[-516,128,.94,42],[-422,230,1.04,26],[-366,294,.82,8],[-327,493,1.13,23]]),
    place("錦帯橋下の桜",[[-449,279,1.03,21],[50,391,1.0,348],[110,448,1.01,36]]),
    place("河岸の若い桜",[[-529,245,.84,346],[-502,251,.77,35],[-478,267,.92,356]]),
    place("橋詰の木造三階旅館",[[-425,319,1.22,341],[-444,456,1.17,158],[-649,388,1.13,340]]),
    place("錦見の町家と蔵",[[-515,350,1.11,339],[-588,380,1.18,344],[-542,468,1.12,158],
      [-640,502,1.15,168],[-731,421,1.15,353],[-765,518,1.1,172]]),
    place("大明小路の門と前庭",[[-517,545,1.04,332],[-417,518,1.02,160],[-712,560,1.06,354]]),
    place("堀割に張り出す錦雲閣",[[254,583,1.14,-18]]),
    place("香川家長屋門",[[57,452,1.24,-43]]),
    {...base.props.find(prop=>prop.label==="長屋門の塀"),runs:[[[4,500],[25,482]],[[89,422],[115,407],[144,406]]]},
    {...base.props.find(prop=>prop.label==="吉香花菖蒲園の畝"),runs:irisRows},
    place("池を囲む庭木",[[32,513,1.04,28],[90,567,1.07,342],[130,608,1.12,15],[244,610,1.08,350],
      [301,625,1.2,47],[338,607,1.06,333]]),
    place("城山の雑木林",[[-562,-277,1.14,21],[-530,-252,.98,347],[-489,-301,1.2,42],[-172,-451,1,336],
      [-133,-430,1.19,23],[-98,-405,.95,347],[-35,-333,1.1,33],[117,-319,1.09,0],[202,-329,1.16,349],
      [233,-301,1.06,33],[264,-310,.91,64],[525,-284,1.11,22],[563,-258,1.17,51],[611,-274,1.02,13]]),
    place("森の縁の木立",[[-540,-222,1.02,1],[-491,-245,1.13,39],[-454,-277,.94,42],[-60,-358,1.06,325],
      [94,-286,.91,16],[167,-278,1.09,38],[274,-262,1.04,13],[319,-173,1.03,19],
      [378,-164,.94,343],[426,-232,1.04,52],[551,-217,1.08,37],
      [589,-200,.94,3],[628,-232,1.06,62]]),
    place("裏小路の庭木",[[-569,537,.91,9],[-611,570,1,18],[-390,558,.9,41],[-711,582,1.03,27]]),
    place("錦川の下流の葦",[[-347,490,1.04,62],[-303,531,.94,50],[-227,577,.93,48],
      [383,527,1.14,329],[456,493,1.02,339],[542,465,1.10,328],[662,396,1.03,329]]),
    place("下流の河畔林",[[483,418,1.13,347],[549,382,1.1,333],[603,344,1.13,332],[675,301,1.11,352]]),
  ];
  return withJapanFortEntrance({
    ...base, terrain, props, fortScale: 1.63,
    description: "錦見の町家が並ぶ通りと横山の吉香公園を、錦川に架かる五連の錦帯橋が結ぶ。横山の橋詰から道をたどると香川家長屋門と花菖蒲の園地があり、城山の森に岩国城が立つ。",
  }, 54.5);
});
