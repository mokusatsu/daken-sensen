"use strict";

registerJapanFieldRevision("iwate", base => withJapanFortEntrance({
  ...base,
  terrain: {
    ...base.terrain,
    colors: {
      ...base.terrain.colors,
      ground: "#92a666", meadow: "#a5b46f", foothill: "#768786", rock: "#6f8194", snow: "#dfe9e9",
    },
    forms: [
      ["hill", 416, -240, 436, 177, 57, "plant"],
      ["hill", 171, -236, 159, 112, 66, "foothill"],
      ["hill", 550, -230, 198, 151, 78, "foothill"],
      ["hill", 342, -189, 218, 134, 125, "rock"],
      ["ridge", 269, -199, 142, 108, 108, "rock"],
      ["ridge", 432, -212, 157, 95, 109, "rock"],
      ["hill", 320, -195, 59, 56, 140, "snow"],
      ["hill", 359, -194, 58, 53, 140, "snow"],
      ["hill", 300, -168, 15, 53, 126, "snow"],
      ["hill", 369, -158, 17, 52, 132, "snow"],
      ["hill", 395, -166, 19, 53, 127, "snow"],
      ["hill", 438, -170, 17, 46, 117, "snow"],
    ],
    features: [
      ...base.terrain.features.map(feature => feature.material === "windbreak" && feature.points[0][0] > 0 ? {
        ...feature, points: [[345, -29], [377, -31], [489, -43], [575, -67], [657, -78], [790, -51]], width: 40,
      } : feature),
      {shape: "area", points: [[-407, -325], [-380, -352], [-320, -310], [-303, -273], [-338, -261], [-407, -303]],
        material: "apron", level: 35, edge: 8},
    ],
  },
  fort: [
    ...base.fort,
    "b 0 18 11 5.7 4.3 7.2 .3 void", "b 0 14 11 5.2 .7 7 .2 deep",
    "l -6 17 4 -6 17 18 .9 iv", "l 6 17 4 6 17 18 .9 iv", "l -6 17 18 6 17 18 .95 iv",
  ],
  props: base.props.map(prop => prop.label === "小岩井の一本桜" ? {
    ...prop,
    parts: [
      ...prop.parts.slice(1),
      "l -1 0 9 -12 5 20 2.1 wood", "l -12 5 20 -21 6 25 1.2 tea",
      "l 4 0 16 18 1 27 1.7 wood", "e -20 5 26 6 5 4 iv", "e 17 2 29 6 5.6 4 foam",
      "e -14 7 22 6 4 3 pink", "e 3 6 30 8 5 4 iv", "e 7 -4 34 5 4 3 foam",
    ],
    at: [[-136, 302, 1.72, 7]],
  } : prop),
}, 43));
