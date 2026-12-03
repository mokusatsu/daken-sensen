"use strict";

registerJapanFieldRevision("akita", base => withJapanFortEntrance({
  ...base,
  terrain: {
    ...base.terrain,
    features: [...base.terrain.features,
      {shape: "line", points: [[238, 473], [220, 500], [205, 521], [202, 547]], width: 11, material: "merchantPath", level: 35, edge: 4},
    ],
  },
  fort: [
    ...base.fort.filter(part => part !== "b 0 23 2 10 6 2 .8 ash"),
    "b 0 19 2 8 8 2 .2 void",
    "a -11 20 2 -11 20 26 2.1 wood", "a -10 10 2 -10 10 24 1.6 tea",
    "a -11 20 17 -10 10 17 1.5 wood", "l -10 20 19 10 20 19 .9 tea",
    "b -11 17 1 3.4 3.5 1 .45 slate", "b 11 17 1 3.4 3.5 1 .45 slate",
  ],
  props: base.props.map(prop => {
    if (prop.label === "シダレザクラ") return {...prop, at: prop.at.map(([side, depth, ...rest]) =>
      [side, depth + (side === -274 ? 15 : side === 57 ? 26 : 0), ...rest])};
    if (prop.label === "安藤醸造の煉瓦蔵座敷") return {...prop, at: [[203, 528, 1.33, 15]]};
    return prop;
  }),
}, 46));
