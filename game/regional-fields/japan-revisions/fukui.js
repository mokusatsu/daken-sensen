"use strict";

registerJapanFieldRevision("fukui", base => {
  const eastCoast = ([side, depth, ...placement]) => [
    side, depth + Math.min(110, Math.max(0, (side + 258) * 1.05), Math.max(0, (356 - side) * .60)), ...placement,
  ];
  const coastProps = new Set(["断崖の岩柱", "波打ち際の柱状節理", "崖の上の風になびく草"]);
  const coastMaterials = new Set(["water", "shelf", "fissure"]);
  const features = base.terrain.features.map(feature => {
    if (coastMaterials.has(feature.material)) return {...feature, points: feature.points.map(eastCoast)};
    if (feature.shape !== "ridge" || feature.points[0][0] < -258) return feature;
    const broad = feature.width > 40;
    return {...feature, points: feature.points.map(eastCoast), width: broad ? 56 : 28, level: broad ? 65 : 60};
  });
  const landingWalk = [[-236,-187],[-222,-137],[-223,-79],[-245,-27],[-278,16],[-298,54],[-299,86],[-310,119]];

  return withJapanFortEntrance({
    ...base,
    terrain: {
      ...base.terrain,
      colors: {...base.terrain.colors, walk: "#b7ad98"},
      features: [
        ...features,
        {shape: "line", points: landingWalk, width: 12, level: 35, edge: 4, material: "walk"},
        {shape: "area", points: [[-328,106],[-316,101],[-299,104],[-289,115],[-298,128],[-317,129]],
          level: 35, edge: 4, material: "walk"},
      ],
    },
    fortScale: 1.60,
    props: base.props.map(prop => {
      if (coastProps.has(prop.label)) return {...prop, at: prop.at.map(eastCoast)};
      if (prop.label === "東尋坊観光遊覧船") return {...prop, at: [prop.at[0], eastCoast(prop.at[1])]};
      return prop;
    }),
  }, 44);
});
