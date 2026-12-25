"use strict";

(() => {
  function ginzanInn(width, depth, floors, wall, timber, form) {
    const roof=3+floors*10;
    const glass=form==="gable" ? ["steel","ink","ash","deep","steel"] : form==="gallery" ?
      ["deep","tan","tea","ash","ink"] : ["ash","deep","wood","tan","ink"];
    const parts=[
      `b 0 0 2 ${width} ${depth} 2 1 slate`,
      `b 0 -1 ${roof/2+1} ${width-1} ${depth-1} ${roof/2-1} .75 ${wall}`,
      `b 0 ${depth+1} 2 6.5 4 1.5 .55 ash`, `b 0 ${depth-.1} 7 4.5 1.2 5 .55 ink`,
      `b 0 ${depth+2} 10 7 4 1 1 ${timber}`, `b 0 ${depth+.8} 9 4.5 .75 1.4 0 clay`,
    ];
    for(let floor=0;floor<floors;floor++) {
      const z=6+10*floor;
      const bays=Math.floor((width-4)/4);
      for(const side of [-1,1]) {
        const y=side*depth;
        parts.push(`b 0 ${y*.92} ${z+4.6} ${width} 1.9 .8 .4 ${timber}`, `b 0 ${y} ${z-3} ${width} 1.3 .7 .3 ${timber}`);
        for(let bay=-bays;bay<=bays;bay++) {
          if(!bay && !floor && side===1) continue;
          const x=bay*3.8, pane=glass[(bay+floor+bays)%glass.length];
          parts.push(`b ${x} ${y} ${z+.5} 1.45 .85 2.5 .25 ${pane}`,
            `l ${x} ${y+side*.7} ${z-2} ${x} ${y+side*.7} ${z+3} .43 ${timber}`);
        }
        if(floor && side===1) {
          parts.push(`b 0 ${depth+2} ${z-3.1} ${width+.6} 2.8 .82 .4 ${timber}`,
            `l ${-width} ${depth+4} ${z-.8} ${width} ${depth+4} ${z-.8} .72 ${timber}`);
          for(let post=-width+1;post<width;post+=5)
            parts.push(`l ${post} ${depth+4} ${z-3} ${post} ${depth+4} ${z-.7} .67 ${timber}`);
        }
      }
      for(const side of [-1,1]) {
        for(const y of [-depth*.55,0,depth*.52])
          parts.push(`b ${side*width} ${y} ${z+1} .92 2.3 2.4 .2 ${glass[floor%glass.length]}`);
        parts.push(`b ${side*width} 0 ${z-3} 1.1 ${depth} .72 .27 ${timber}`);
      }
    }
    parts.push(`a ${width-1} ${depth-1} 2 ${width-1} ${depth-1} ${roof} 1.25 ${timber}`,
      `a ${width-1} ${1-depth} 2 ${width-1} ${1-depth} ${roof} 1.25 ${timber}`,
      `b 0 0 ${roof} ${width+2} ${depth+3} 1.2 .7 deep`);
    const hip=form==="gable" ? .23 : form==="gallery" ? .47 : 1.12;
    for(let z=0;z<9;z++) {
      const cover=z<(form==="gallery" ? 4 : 2) ? "slate" : z%4===0 ? "ice" : "foam";
      parts.push(`b 0 0 ${roof+1+z} ${width+1-z*hip} ${depth+2-z*(depth+1)/9} 1 .55 ${cover}`);
    }
    parts.push(`b 0 0 ${roof+10} ${width*.72} 1.6 .75 .45 foam`);
    if(form==="gable") {
      // 白漆喰の妻と張り出した破風を、川から正対して見える面に置く。
      for(let z=0;z<15;z++) {
        const half=14.5-z*.94;
        parts.push(`b 0 ${depth-4} ${roof+1+z} ${half} 8 1 .38 ${wall}`,
          `b 0 ${depth-4} ${roof+2+z} ${half+2} 9 .75 .37 ${z<4 ? "slate" : "foam"}`);
      }
      parts.push(`b 0 ${depth+4} ${roof+4} 2.7 .9 2.5 .5 deep`,
        `v -7 ${depth+.8} ${roof-4} 2 .72 1.5 tea`, `v 7 ${depth+.8} ${roof-4} 2 .72 1.5 tea`,
        `b 0 ${depth+2} ${roof-7} 6 2 1.3 .65 slate`);
    }
    if(form==="gallery") {
      parts.push(`b 0 ${depth+3} 17 ${width-1.5} 4.8 4 .55 ${timber}`,
        `b 0 ${depth+7} 17 ${width-3} 1.2 2.5 .45 ${wall}`,
        `b 0 ${-depth-2} 17 ${width-2} 3.4 3.3 .4 ${timber}`,
        `b 0 ${-depth-5} 17 ${width-3.6} 1 2 .25 ${wall}`);
      for(let x=5-width;x<width-1;x+=5.8)
        parts.push(`b ${x} ${depth+8} 17 1 1 2.8 0 ${timber}`, `b ${x} ${-depth-6} 17 .9 .8 2.3 0 ${timber}`);
      for(let z=0;z<5;z++) {
        parts.push(`b 0 ${depth+7-z} ${20+z} ${width+2-z*.6} 3.5 .8 .48 ${z<2 ? "deep" : "ice"}`,
          `b 0 ${-depth-5+z} ${20+z} ${width+1-z*.52} 3 .85 .38 ${z<2 ? "slate" : "foam"}`);
      }
    }
    return parts;
  }

  function ginzanFrontage(frontages) {
    return frontages.map(([side,depth,scale,angle,setback]) => {
      const bearing=angle*Math.PI/180;
      return [side+Math.sin(bearing)*setback,depth-Math.cos(bearing)*setback,scale,angle];
    });
  }

  const baseField = ({
    id: 6,
    key: "yamagata",
    prefecture: "山形県",
    name: "銀山温泉",
    site: "尾花沢市 銀山温泉",
    landmark: "能登屋旅館本館",
    description: "雪をかぶった三層・四層の木造旅館が銀山川の両岸に軒を連ねる。ガス灯に沿って石畳を歩くと白銀橋に出る。川上の岩壁からは白銀の滝が流れ落ちる。",
    sources: [
      ["文化遺産データベース 能登屋旅館本館", "https://online.bunka.go.jp/db/heritages/detail/137391"],
      ["尾花沢市 銀山温泉", "https://www.city.obanazawa.yamagata.jp/kanko/kankochi/1346"],
      ["尾花沢市観光物産協会 銀山温泉観光情報", "https://obanazawa-kankou.jp/ginzan-onsen/"],
      ["山形県景観物語 しろがね橋から見る銀山温泉街", "https://keikan.pref.yamagata.jp/vp_011/"],
      ["尾花沢市 尾花沢の自然 銀山周辺", "https://www.city.obanazawa.yamagata.jp/kanko/nature/1396"],
      ["銀山温泉組合 銀山温泉周辺図", "https://www.ginzanonsen.jp/files/index/map01.pdf"],
    ],
    terrain: (() => {
      const river = [[-920, 92], [-718, 105], [-600, 108], [-523, 146], [-445, 140], [-394, 128], [-338, 152], [-268, 213], [-191, 245], [-123, 252], [-47, 289], [18, 356], [93, 426], [200, 477], [282, 546], [422, 653], [577, 842]];
      const gorge = river.slice(0, 6);
      const townReach = river.slice(5);
      return {
        type: "valley",
        base: "land",
        colors: {
          ground: "#d4d2d9", water: "#39657b", rock: "#716b79", plant: "#63786f", path: "#baa69c", sky: "#b9b5c9",
          wall: "#655f72", frost: "#dce4e4", shallows: "#618a99", walkwayPaving: "#c0bbc2",
          roadPaving: "#b8b1aa", stonework: "#91929f",
        },
        forms: [],
        features: [
          // 川床の上下流で川幅を変え、岩の谷から旅館の並ぶ河岸へつなぐ。
          {shape: "ridge", points: [[-418, -431], [-218, -395], [-28, -384], [100, -317], [220, -259], [365, -232], [491, -170], [650, -93], [876, -115]], width: 131, level: 98, material: "rock", edge: 14},
          {shape: "ridge", points: [[60, -403], [171, -348], [274, -309], [402, -265], [524, -229], [640, -140]], width: 70, level: 108, material: "plant", edge: 13},
          {shape: "ridge", points: [[252, -286], [350, -250], [468, -189]], width: 46, level: 102, material: "frost", edge: 9},
          {shape: "ridge", points: [[-895, 298], [-682, 301], [-557, 329], [-447, 355], [-337, 380], [-285, 432], [-137, 499], [-24, 640], [123, 762]], width: 118, level: 79, material: "rock", edge: 17},
          {shape: "ridge", points: [[-833, 357], [-649, 356], [-515, 393], [-406, 423], [-294, 484], [-159, 569], [-2, 713]], width: 88, level: 79, material: "frost", edge: 14},
          {shape: "area", points: [[-648, 109], [-592, 94], [-539, 99], [-505, 130], [-516, 181], [-551, 197], [-608, 162]], level: 46, material: "wall", edge: 9},
          {shape: "line", points: river, width: 53, material: "wall", level: 29, edge: 13},
          {shape: "line", points: gorge, width: 18, material: "shallows", level: 23, edge: 6},
          {shape: "line", points: gorge, width: 13, material: "water", level: 18, edge: 4},
          {shape: "line", points: townReach, width: 38, material: "shallows", level: 19, edge: 6},
          {shape: "line", points: townReach, width: 28, material: "water", level: 15, edge: 5},
          {shape: "line", points: [[-439, 95], [-394, 89], [-348, 98], [-285, 154], [-220, 195], [-171, 208], [-106, 205], [-35, 239], [36, 310], [118, 380], [231, 438], [304,482]], width: 14, material: "walkwayPaving", level: 35, edge: 3},
          {shape: "line", points: [[-488, 177], [-449, 185], [-400, 172], [-351, 199], [-290, 250], [-203, 285], [-126, 296], [-74, 329], [-12, 392], [58, 463], [178, 527], [255,580]], width: 13, material: "roadPaving", level: 37, edge: 3.5},
          {shape: "line", points: [[-386,182],[-381,170]], width: 8, material: "stonework", level: 35, edge: 2},
          {shape: "line", points: [[-179,206],[-158,209]], width: 9, material: "stonework", level: 35, edge: 2},
          {shape: "line", points: [[-76,326],[-69,318]], width: 8, material: "stonework", level: 35, edge: 2},
          {shape: "line", points: [[-449, -358], [-324, -263], [-217, -161], [-105, -95], [-57, -10], [48, 46], [192, 163], [320, 254], [520, 412]], width: 25, material: "path", level: 35, edge: 8},
        ],
      };
    })(),
    fort: [
      "b 0 0 2 28 18 2 1 slate",
      "b 0 0 18 26 15 16 1 tea",
      "b 0 15 19 25 .8 13 .5 tan",
      "b 0 16 9 23 1.2 3.5 0 sun",
      "b 0 16 20 23 1.2 3.5 0 gold",
      "b 0 16 29 23 1.2 3.5 0 sun",
      ...[-21, -15, -9, -3, 3, 9, 15, 21].map(x => `b ${x} 17 20 1.1 1 14 0 wood`),
      "b 0 17 15 27 2 .9 .2 wood",
      "b 0 17 25 27 2 .9 .2 wood",
      "b 0 1 35 30 19 1.5 1 deep",
      "b 0 0 38 28 15 1.5 .7 slate",
      "b 0 0 41 26 10 1.5 .5 slate",
      "b 0 0 43 25 5 1.3 .3 slate",
      "b -5 -2 44 19 4 1.2 .9 foam",
      "b 0 -4 46 10 9 6 .8 tea",
      "b 0 5 47 8 1 3 0 gold",
      "b 0 6 47 1 1 4 0 wood",
      "b 0 -4 52 13 11 1.4 1 deep",
      "b 0 -4 55 11 8 1.5 .7 slate",
      "b 0 -4 58 9 4 1.5 .7 slate",
      "b 0 -5 60 8 2 .9 .5 foam",
      "b 0 21 2 10 6 2 0 ash",
      "b 0 20 9 7 4 5 .4 deep",
      "b 0 24 9 5 1 4 0 gold",
      "b 0 25 9 .8 .8 4 0 wood",
      "a 8 24 4 8 24 21 1 wood",
      "b 0 22 15 11 6 1.4 .5 tea",
      "b 0 27 20 11 .8 .8 .4 wood",
      ...[-9, -5, 0, 5, 9].map(x => `l ${x} 27 16 ${x} 27 20 .7 wood`),
      "b 0 18 30 2 1 4 .5 red",
    ],
    props: [
      {
        label: "川岸のガス灯",
        parts: [
          "b 0 0 1 2.8 2.5 1 .65 slate", "t 0 0 1 5 1.6 1 .85 deep",
          "l 0 0 3 0 0 19 .86 deep", "e 0 0 18 2 1.8 1.6 ink",
          "t 0 0 18.8 5 1.6 2.55 .87 gold", "t 0 0 23.6 1.6 2.8 1.1 .9 deep",
          "l 0 0 24 0 0 26 .68 deep",
        ],
        at: [[-425,103,.89],[-353,108,.86],[-294,157,.92],[-237,192,.89],[-177,214,.94],[-92,224,.87],[-22,261,.91],
          [57,337,.9],[131,396,.93],[204,442,.91],[-422,180,.87],[-316,229,.92],[-217,281,.93],[-106,310,.88],[-36,377,.88],[77,473,.86]],
      },
      {
        label: "白銀橋",
        parts: [
          "b 0 0 16 33 6 2 .8 slate", "b 0 0 18 33 5 1 .7 ash",
          "a 26 -5 0 26 -5 17 2 slate", "a 26 5 0 26 5 17 2 slate",
          "l -32 -5 24 32 -5 24 1.25 ash", "l -32 5 24 32 5 24 1.25 ash",
          ...[-32, -24, -16, -8, 0, 8, 16, 24, 32].flatMap(x => [
            `l ${x} -5 18 ${x} -5 24 .9 slate`, `l ${x} 5 18 ${x} 5 24 .9 slate`,
          ]),
        ],
        at: [[-191, 245, 1.32]],
      },
      {
        label: "銀山川の歩道橋",
        parts: [
          "b 0 0 15 31 5 2 .5 wood", "b 0 0 17 31 4.7 1 .55 tan", "a 22 4 0 22 4 16 1.45 slate",
          ...[-5,5].flatMap(y => [`l -30 ${y} 22 30 ${y} 22 1 tea`,
            ...[-29,-19,-9,1,11,21,30].map(x => `l ${x} ${y} 17 ${x} ${y} 23 .8 wood`)]),
        ],
        at: [[-366,141,1.27,293],[-46,291,1.28,313]],
      },
      {
        label: "川に面する三層の木造旅館",
        parts: ginzanInn(24,13,3,"wood","deep","hip"),
        at: ginzanFrontage([[-422,93,1.03,7,33],[-230,189,1.13,29,35],[17,291,1.09,41,33],[158,402,1.11,29,33],
          [-432,181,1.07,170,50],[-287,253,1.08,208,46],[83,478,1.13,216,54]]),
      },
      {
        label: "白壁の四層旅館",
        parts: ginzanInn(21,14,4,"iv","slate","gable"),
        at: ginzanFrontage([[-359,97,1.07,22,33],[-118,205,1.12,14,35],[99,364,1.09,40,36],[253,454,1.06,30,35],
          [-345,205,1.04,215,52],[-3,401,1.03,225,54]]),
      },
      {
        label: "二階が張り出す木造旅館",
        parts: ginzanInn(26,12,3,"tan","berry","gallery"),
        at: ginzanFrontage([[-291,147,1.07,38,33],[-54,233,1.09,30,35],[208,428,1.02,26,41],
          [-152,292,1.11,198,47],[-56,346,1.08,226,50],[164,517,1.06,209,52]]),
      },
      {
        label: "雪の積もる谷の杉",
        parts: [
          "l 0 0 0 -2 0 38 2.25 tea", "t 0 0 10 16 11 .7 .83 moss", "t -1 0 17 15 8.9 .65 .84 moss",
          "t -2 0 24 14 6.6 .36 .9 moss", "t -2.5 0 29 10 4.7 .35 .88 ice",
          "e -5 2 19 7.5 5 1.8 foam", "e 4 -3 23 5.3 4.9 1.7 ice", "e -4 1 28 5.5 4.2 1.35 foam",
          "e -1 -1 36 3.2 3 1.8 foam", "e 0 0 0 5.5 4.8 1.5 ice",
        ],
        at: [[-640,6,1.01,98],[-602,-31,1.2,342],[-573,39,.92,28],[-521,8,1.16,264],[-489,-45,.86,172],[-444,-7,1.04,98],
          [-592,218,1.16,172],[-568,266,1.18,28],[-520,271,1.06,98],[-478,301,1.18,342],[-441,325,1,28],[-416,376,1.16,264],
          [-371,343,1.06,172],[-338,382,.83,98],[-299,423,1.1,342],[-256,506,.92,28],[-227,479,1.14,264],[-187,546,1.02,172],
          [-152,561,1.16,98],[-108,579,.89,342],[-63,591,1.13,264],[-28,605,1.04,172],[19,627,1.05,98],[72,638,1.18,28],
          [-253,-344,.92,98],[-235,-299,1.07,342],[-206,-357,1.01,28],[-150,-298,1.09,172],[-93,-264,1.02,342],[-42,-298,1.06,264],
          [17,-227,1.18,28],[44,-309,.91,172],[66,-258,1.15,98],[88,-241,.89,264],[124,-205,1.07,98],[211,-188,.94,342],
          [270,-148,1.13,264],[305,-202,1.17,28],[324,-159,1.05,98],[369,-125,1.15,28],[431,-112,1.09,172],[465,-159,.88,98],
          [493,-140,.99,342],[539,-94,1.14,264],[604,-92,1.13,28],[621,-63,.88,98],[652,-41,1.08,342]],
      },
      {
        label: "白銀の滝",
        parts: [
          "b 0 0 9 19 12 9 3 slate", "b 3 -1 20 15 10 11 2 deep",
          "b -2 -2 31 12 9 4 2 slate", "b -7 0 33 7 8 3 2 foam",
        ],
        motion: {type: "waterfall", points: [[2, -6, 36], [1, 7, 32], [1, 11, 19], [2, 14, 2.5]], width: 6},
        at: [[-530, 144, 1.4]],
      },
    ],
  });

  const finalField = (base => {
    // 川沿いの地形と建物に同じ座標変換をかけ、橋のたもとを両岸の歩道へつなぐ。
    function downstream([side, depth], clearance) {
      const drift = Math.min(84, Math.max(0, (side + 270) * .31));
      const valley = Math.min(1, Math.max(0, (side + 507) / 112));
      const foreground = Math.min(1, Math.max(0, (side + 530) / 225)) * 96;
      return [side-Math.round(.629*foreground + 36*valley), depth+Math.round(drift + valley*(clearance-31) + .777*foreground)];
    }
    const upperBank = point => downstream(point, 0);
    const riverbed = point => downstream(point, 52);
    const lowerBank = point => downstream(point, 118);
    const bankPaths = ["walkwayPaving", "roadPaving"].map(material =>
      base.terrain.features.find(feature => feature.material === material).points);
    const walks = [bankPaths[0].map(upperBank), bankPaths[1].map(lowerBank)];
    const frontage = [
      [[-429, 0, 1.06], [-373, 1, 1.08], [-318, 2, 1.02], [-264, 0, 1.08], [-210, 1, 1.04], [-158, 2, 1.02],
        [-105, 0, 1.1], [-55, 1, 1.04], [-5, 2, 1.04], [46, 0, 1.07], [99, 1, 1.04], [151, 2, 1.05], [206, 0, 1.03], [260, 1, 1.05]],
      [[-439, 1, 1.02], [-386, 0, 1.05], [-330, 2, 1.04], [-277, 1, 1.08], [-223, 0, 1.08], [-169, 2, 1.02],
        [-115, 0, 1.02], [-61, 1, 1.08], [-10, 2, 1.05], [42, 0, 1.08]],
    ];
    const inns = ["川に面する三層の木造旅館", "白壁の四層旅館", "二階が張り出す木造旅館"];
    function innPlacement(station, style, size, bank) {
      const axis = bankPaths[bank];
      const index = axis.findIndex(([x]) => station < x);
      const t = (station-axis[index-1][0])/(axis[index][0]-axis[index-1][0]);
      const [[x0,y0],[x1,y1]] = walks[bank].slice(index-1,index+1);
      const side = x0 + (x1-x0)*t, depth = y0 + (y1-y0)*t;
      const angle = Math.atan2(y1-y0,x1-x0) * 180 / Math.PI + bank * 180;
      const setback = [29, 29, 31][style];
      return ginzanFrontage([[side, depth, bank ? size*.9 : size, angle, setback]])[0];
    }

    const crossings = [
      {label: "白銀橋", from: [-166, 207], to: [-207, 284], rail: "slate", deck: "ash", width: 12},
      {label: "銀山川上流の歩道橋", from: [-346, 100], to: [-383, 180], rail: "wood", deck: "tan", width: 10},
      {label: "銀山川下流の歩道橋", from: [-23, 249], to: [-74, 329], rail: "tea", deck: "tan", width: 10},
    ].map(bridge => ({...bridge, from: upperBank(bridge.from), to: lowerBank(bridge.to)}));
    function bridgeModel({label, from, to, rail, deck, width: worldWidth}) {
      const span = 32;
      const dx = to[0]-from[0], dy = to[1]-from[1];
      const size = Math.hypot(dx,dy)/(2*span), angle = Math.atan2(dy,dx)*180/Math.PI;
      const width = worldWidth/size, railing = 10/size;
      const height = x => (21 + 4*(1-(x/span)**2)) / size;
      return {
        label,
        parts: [
          ...Array.from({length: 16}, (_, i) => {
            const x = -span + 2 + i*4;
            return `b ${x} 0 ${height(x)-.85} 2.1 ${width} 1 .25 ${deck}`;
          }),
          ...[-width, width].flatMap(y => [
            ...[-32,-24,-16,-8,0,8,16,24].map(x => `l ${x} ${y} ${height(x)+railing} ${x+8} ${y} ${height(x+8)+railing} .65 ${rail}`),
            ...[-32,-24,-16,-8,0,8,16,24,32].map(x => `l ${x} ${y} ${height(x)-1} ${x} ${y} ${height(x)+railing} .65 ${rail}`),
            ...[-17,17].map(x => `l ${x} ${y} 0 ${x} ${y} ${height(x)-1} 1.55 slate`),
          ]),
        ],
        at: [[(from[0]+to[0])/2,(from[1]+to[1])/2,size,angle]],
      };
    }

    return withJapanFortEntrance({
      ...base,
      terrain: {
        ...base.terrain,
        features: [
          ...base.terrain.features.flatMap(feature => {
            if (feature.shape === "ridge") {
              if (feature.points[0][1] > 0) return [{...feature, points: feature.points.map(point => downstream(point, 65))}];
              if (feature.material === "rock") return [{...feature, width: 116,
                points: [[-522, -498], [-362, -514], [-229, -525], [-84, -450], [91, -363], [245, -300], [394, -257],
                  [515, -199], [650, -119], [876, -115]]}];
            }
            if (feature.shape === "line" && ["wall", "water", "shallows"].includes(feature.material)) {
              return [{...feature, points: feature.points.map(riverbed), width: feature.width + (feature.width >= 28 ? 18 : 0)}];
            }
            if (feature.material === "walkwayPaving") return [{...feature, points: walks[0]}];
            if (feature.material === "roadPaving") return [{...feature, points: walks[1], level: 35}];
            return feature.material === "stonework" ? [] : [feature];
          }),
          ...crossings.flatMap(({from,to}) => [[from,to],[to,from]].map(([start,end]) => ({
            shape: "line", points: [[start[0]-(end[0]-start[0])*.11, start[1]-(end[1]-start[1])*.11],
              [start[0]+(end[0]-start[0])*.045, start[1]+(end[1]-start[1])*.045]],
            width: 8, material: "stonework", level: 35, edge: 2,
          }))),
        ],
      },
      fortScale: 1.65,
      fort: [
        ...base.fort,
        "b 0 24 9 4.6 4.6 5 .35 void", "b 0 19 9 4.2 .6 5 .25 deep",
        "l -5 24 4 -5 24 14 .65 wood", "l 5 24 4 5 24 14 .65 wood",
      ],
      props: [
        ...base.props.filter(prop => !["白銀橋", "銀山川の歩道橋"].includes(prop.label)).map(prop => {
          const style = inns.indexOf(prop.label);
          if (style >= 0) return {...prop, at: frontage.flatMap((row, bank) => row.filter(([, kind]) => kind === style)
            .map(([side, kind, size]) => innPlacement(side, kind, size, bank)))};
          if (prop.label === "川岸のガス灯") return {...prop, at: prop.at.map(([side, depth, size], index) =>
            [...(index < 10 ? upperBank : lowerBank)([side, depth]), size])};
          if (prop.label === "雪の積もる谷の杉") return {...prop, at: prop.at.map(([side, depth, ...rest]) =>
            depth < 0 && side > -260 && side < 170 ? [side, depth-156, ...rest] :
              depth > 150 && side > -483 ? [...downstream([side, depth], 66), ...rest] : [side, depth, ...rest])};
          return prop;
        }),
        ...crossings.map(bridgeModel),
      ],
    }, 46);
  })(baseField);
  registerRegionalField({...finalField, country: "japan"}, {previewBase: {...baseField, country: "japan"}});
})();
