"use strict";

registerJapanFieldRevision("chiba", base => withJapanFortEntrance({
  ...base,
  fortScale: 1.65,
  props: base.props.map(prop => prop.label === "風を受けて低く育つ松" ? {
    ...prop,
    at: prop.at.map(point => point[0] === -62 ? [-62, -308, ...point.slice(2)] : point),
  } : prop),
  terrain: {
    ...base.terrain,
    // 基壇の下をならし、構内の小道につなぐ。
    features: [...base.terrain.features, {
      shape: "area",
      points: [[-360, -347], [-336, -327], [-336, -318], [-381, -262],
        [-390, -260], [-414, -280], [-414, -289], [-369, -345]],
      material: "ground", level: 35, edge: 5,
    }],
  },
}, 46));
