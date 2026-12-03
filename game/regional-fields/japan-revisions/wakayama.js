"use strict";

registerJapanFieldRevision("wakayama", base => {
  const entrance = [[-96, 624], [-112, 592], [-140, 550]];
  const lowerFlight = [-140, 550, 42];
  const landingFoot = [-255, 377, 70];
  const landingTop = [-324, 333, 70];
  const upperFlight = [-426, 192, 91];
  const landing = [landingFoot, [-281, 347], landingTop];
  const upperRoad = [upperFlight, [-443, 154], [-455, 117], [-474, 80], [-506, 64]];
  const pagodaCourt = [[-447,-288],[-420,-334],[-381,-374],[-355,-381],[-324,-366],[-298,-335],
    [-295,-306],[-316,-276],[-354,-236],[-389,-231],[-426,-253]];
  const pagodaSlope = [[-480,-278],[-451,-343],[-406,-392],[-366,-412],[-324,-392],[-282,-350],
    [-271,-309],[-292,-265],[-336,-222],[-391,-213],[-444,-230]];

  const line = (points, width, material, level, edge=3) => ({shape:"line", points, width, material, level, edge});
  const area = (points, material, level, edge=3) => ({shape:"area", points, material, level, edge});

  function stoneSteps([x, y, foot], [endX, endY, top], count) {
    const length = Math.hypot(endX - x, endY - y);
    const tx = (endX - x) / length, ty = (endY - y) / length;
    const point = (along, across) => [x + tx * along - ty * across, y + ty * along + tx * across];
    return Array.from({length:count}, (_, i) => {
      const start = i * length / count - 2, end = (i + 1) * length / count + 2;
      const half = i % 3 === 1 ? 22 : 24;
      const seam = [-9, 6, -3, 12][i % 4];
      const level = foot + (top - foot) * (i + 1) / count;
      const slab = (a, b, left, right, material) => area([
        point(a, left), point(b, left + .7), point(b, right), point(a, right - .7),
      ], material, level, 1.2);
      return [
        slab(start, end, -half, half, "stonePaving"),
        slab(start + 5, end, seam - 2, seam + 2, "stepStonework"),
        slab(start + 6, end, i % 2 ? -half : half - 7, i % 2 ? -half + 7 : half, "mossPaving"),
        slab(start, start + 5, -half, half, "stepStonework"),
      ];
    }).flat();
  }

  const terrace = [
    ["ridge", -515, 248, 164, 207, 35, "shadowForest"],
    ["ridge", -361, 519, 173, 179, 34, "plant"],
  ];
  const routeMaterials = new Set(["moss", "path", "stonePaving", "mossPaving", "stepStonework", "courtyard"]);
  const valley = base.terrain.features.filter(feature => !routeMaterials.has(feature.material) &&
    !(feature.shape === "ridge" && feature.points[0][1] > 0));

  const forest = base.props.find(prop => prop.label === "那智原始林の木立");
  const foregroundForest = [
    [-626,112,1.04,112],[-595,162,1.02,342],[-563,183,.95,209],[-536,215,1.09,31],
    [-514,257,.98,291],[-486,303,1.06,112],[-466,351,.94,209],[-453,392,1.07,342],
    [-418,430,1.05,112],[-394,468,.94,31],[-363,504,.98,291],[-338,546,1.04,209],
    [-295,600,.99,342],[-252,639,.94,31],[-216,683,1.12,209],[-157,689,.94,342],
    [-437,106,.96,291],[-409,86,.98,31],[-385,112,1.12,209],[-351,132,1.03,342],
    [-323,159,1.09,112],[-305,193,.90,291],[-270,208,1,31],[-240,245,.93,209],
    [-214,275,1.02,342],[-187,308,.95,112],[-154,333,1.08,291],[-124,375,1.03,31],
    [-94,399,.93,209],[-57,426,1.05,342],[-22,457,.96,112],[19,482,1.09,291],
    [58,510,1.01,31],[102,538,1.08,209],[145,568,1.02,342],[189,592,1.07,112],
    [234,621,1,291],[276,653,1.05,31],[323,690,1.08,209],
  ];

  const placements = new Map([
    ["那智山の朱鳥居", [[-455,117,1.03,338]]],
    ["大門坂入口の夫婦杉", [[-220,656,1.59,27],[-57,576,1.47,250]]],
    ["石畳沿いの杉", [
      [-559,101,.94,291],[-535,152,1.04,112],[-510,215,.94,209],[-471,281,.81,31],
      [-450,331,.82,342],[-428,382,.86,112],[-382,429,.86,291],[-348,469,.96,209],
      [-318,516,.91,342],[-282,557,.94,112],[-236,592,.87,31],
      [-411,154,.99,291],[-385,192,1.02,31],[-364,224,.94,342],[-327,263,1.06,112],
      [-282,284,1.07,31],[-242,307,.96,291],[-205,342,.91,342],[-181,385,1.06,112],
      [-155,420,1.02,209],[-126,461,.93,31],[-93,488,1.12,112],[-65,526,.94,291],
    ]],
    [forest.label, [...forest.at.filter(([, depth]) => depth < 0), ...foregroundForest]],
  ]);

  return withJapanFortEntrance({
    ...base,
    terrain: {
      ...base.terrain,
      path:"stone",
      colors:{...base.terrain.colors, forestMoss:"#617a51", path:"#aaa594", stonePaving:"#b6b1a0",
        mossPaving:"#839375", stepStonework:"#6e766a", courtyard:"#a7a08f", pagodaPaving:"#9d9a87"},
      forms:[...base.terrain.forms, ...terrace],
      features:[
        ...valley,
        area(pagodaSlope, "forestMoss", 48, 29),
        area(pagodaCourt, "pagodaPaving", 35, 8),
        {shape:"ridge", points:[[-839,178],[-653,166],[-583,235],[-520,338],[-442,452],
          [-346,568],[-223,705],[-102,779],[196,857]], width:146, level:66, material:"shadowForest"},
        {shape:"ridge", points:[[-504,46],[-449,85],[-390,126],[-322,194],[-233,269],[-158,363],
          [-59,446],[91,534],[269,628],[463,750]], width:86, level:62, material:"plant"},
        line(entrance, 54, "forestMoss", 39, 22),
        line([lowerFlight, landingFoot], 39, "forestMoss", 45, 14),
        line(landing, 46, "forestMoss", 67, 15),
        line([landingTop, upperFlight], 39, "forestMoss", 73, 13),
        line(upperRoad, 46, "forestMoss", 89, 18),
        area([[-134,615],[-120,638],[-81,643],[-63,623],[-71,600],[-112,587]], "mossPaving", 42),
        line(entrance, 22, "stonePaving", 42, 3.5),
        line(landing, 27, "stonePaving", 70, 3.5),
        line(landing, 10, "mossPaving", 70, 5),
        line(upperRoad, 21, "stonePaving", 91, 3.5),
        area([[-571,28],[-560,-12],[-533,-24],[-494,-23],[-470,-11],[-464,16],[-460,41],
          [-474,68],[-507,83],[-551,68]], "courtyard", 91, 5),
        ...stoneSteps(lowerFlight, landingFoot, 8),
        ...stoneSteps(landingTop, upperFlight, 6),
        line([[-480,47],[-478,11]], 14, "path", 83, 5),
        line([[-478,11],[-475,-13],[-474,-32]], 13, "path", 67, 5),
        line([[-474,-32],[-469,-56],[-445,-104],[-406,-159],[-367,-195]], 13, "path", 49, 5),
        line([[-367,-195],[-348,-228],[-329,-267]], 13, "path", 35, 5),
      ],
    },
    props:base.props.map(prop => placements.has(prop.label) ? {...prop, at:placements.get(prop.label)} : prop),
  }, 60);
});
