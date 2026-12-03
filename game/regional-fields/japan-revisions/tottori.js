"use strict";

registerJapanFieldRevision("tottori", base => {
  const seaDepths = new Map([[-382, -406], [-205, -432], [-48, -435]]);
  const cafeSite = {
    shape: "area", material: "sand", level: 35, edge: 22,
    points: [[-389, -386], [-368, -387], [-296, -326], [-283, -287],
      [-340, -216], [-370, -207], [-455, -272], [-463, -297]],
  };
  const lakeside = new Map([
    ["砂丘と池のクロマツ林", new Map([[121, [97, 439]], [315, [390, 401]], [379, [423, 353]]])],
    ["湖畔林の縁", new Map([[202, [128, 423]], [293, [335, 389]]])],
    ["湖畔の弁天堂", new Map([[171, [76, 482]]])],
  ]);
  const fortScale = 1.6;
  return withJapanFortEntrance({
    ...base,
    fortScale,
    terrain: {
      ...base.terrain,
      features: [
        ...base.terrain.features.map(feature => {
          if (feature.material !== "water" && feature.material !== "strand" &&
              !(feature.material === "beach" && feature.shape === "line")) return feature;
          return {...feature, points: feature.points.map(([x, y]) => [x, seaDepths.get(x) ?? y])};
        }),
        cafeSite,
      ],
    },
    props: base.props.map(prop => {
      const positions = lakeside.get(prop.label);
      if (!positions) return prop;
      return {...prop, at: prop.at.map(([x, y, ...style]) => [...(positions.get(x) ?? [x, y]), ...style])};
    }),
  }, 52, 4 * fortScale);
});
