"use strict";

registerJapanFieldRevision("yamagata", base => {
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
});
