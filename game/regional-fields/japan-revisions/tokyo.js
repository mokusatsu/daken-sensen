"use strict";

registerJapanFieldRevision("tokyo", base => withJapanFortEntrance({
  ...base,
  fortScale: 1.64,
  terrain: {
    ...base.terrain,
    features: [...base.terrain.features, {
      shape: "area",
      points: [[-415, -310], [-376, -279], [-376, -268], [-390, -251], [-430, -284], [-431, -300]],
      material: "precinct", level: 35, edge: 5,
    }],
  },
  props: base.props.map(prop => prop.label === "芝公園のクスノキの大木" ? {
    ...prop,
    at: prop.at.map(([x, y, ...rest]) => {
      if (x === -177) return [-225, 316, ...rest];
      if (x === -132) return [-69, 363, ...rest];
      return [x, y, ...rest];
    }),
  } : prop),
}, 55));
