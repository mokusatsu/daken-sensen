"use strict";

registerJapanFieldRevision("miyagi", base => withJapanFortEntrance({
  ...base,
  terrain: {
    ...base.terrain,
    features: [
      ...base.terrain.features.map(feature => feature.shape === "ridge" && feature.points[0][1] < 0 ? {
        ...feature, width: 113,
        points: [[-663, -510], [-477, -474], [-361, -486], [-246, -469], [-101, -455], [44, -364],
          [207, -320], [361, -278], [537, -222]],
      } : feature),
      {shape: "line", points: [[-418, -339], [-372, -301], [-329, -267]], width: 19, material: "path", level: 35, edge: 6},
      {shape: "line", points: [[-325, 1], [-328, 14], [-331, 23]], width: 13, material: "path", level: 35, edge: 3},
      {shape: "line", points: [[-390, 101], [-395, 105], [-408, 118]], width: 12, material: "coastalRock", level: 31.5, edge: 4},
    ],
  },
  fort: [
    ...base.fort,
    "b 0 18 17 4.8 4.4 9 .4 void", "b 0 13 17 4.5 .8 9 .3 deep",
    "l -6 18 8 -6 18 27 .95 tea", "l 6 18 8 6 18 27 .95 tea", "l -6 18 27 6 18 27 1.15 tan",
  ],
  props: base.props.map(prop => {
    if (prop.label === "朱塗りの透かし橋") return {
      ...prop,
      at: [[-362, 63, 1.57, 38]],
      parts: [
        ...prop.parts,
        ...prop.parts.filter(part => part.startsWith("a 10 "))
          .map(part => part.replace(/^a 10 (\S+) (\S+) 10 /, "a -10 $1 $2 -10 ")),
        "a -8 -22 0 -8 -22 22 1.9 deep", "a -8 21 0 -8 21 22 1.9 deep",
      ],
    };
    if (prop.label === "島のクロマツ") return {...prop, at: prop.at.map(([side, depth, ...rest]) => {
      if (side === -415) return [-425, 126, ...rest];
      if (side === -29) return [-35, 348, ...rest];
      return [side, depth, ...rest];
    })};
    if (prop.label === "磯の小さな松と草地") return {...prop, at: prop.at.map(([side, depth, ...rest]) => side === -414 ? [-431, 105, ...rest] : [side, depth, ...rest])};
    return prop;
  }),
}, 63));
