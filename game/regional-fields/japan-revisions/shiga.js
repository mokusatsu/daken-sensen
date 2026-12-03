"use strict";

registerJapanFieldRevision("shiga", base => {
  const lakeMaterials = new Set(["water", "shoalWater", "beach"]);
  const shorePlants = new Set(["松原浜の松林", "松原浜の若松", "浜辺の草"]);
  const shapeShore = ([side, depth, ...rest]) => [
    side, depth - Math.max(0, 38 - Math.abs(side + 91) * .145), ...rest,
  ];
  const wallEnd = ([side, depth, ...rest]) => {
    if (side === 32) return [28,316,...rest];
    if (side === 65) return [60,351,...rest];
    return [side,depth,...rest];
  };

  return withJapanFortEntrance({
    ...base,
    fortScale: 1.55,
    fort: [
      ...base.fort.map(part => part.replace(/^b -4 (15 18|17 12|21 8|25 4) /, "b 0 $1 ")),
      "b 0 28 1.5 6.4 3 1.5 0 ash",
    ],
    terrain: {
      ...base.terrain,
      features: base.terrain.features.map(feature => {
        if (lakeMaterials.has(feature.material)) return {...feature, points: feature.points.map(shapeShore)};
        if (feature.shape === "ridge" && feature.level === 80) {
          return {...feature, points: [[-667,-211],[-585,-177],[-521,-102],[-467,-28],[-407,32],[-353,85],[-302,110]],
            width: 86, level: 71};
        }
        if (feature.material === "path" && feature.points[0][0] === -259) {
          return {...feature, points: [[-259,192],[-243,152],[-274,101],[-337,40],[-336,-40],[-324,-116],
            [-316,-174],[-324,-215],[-329,-267]]};
        }
        return feature;
      }),
    },
    props: base.props.map(prop => {
      if (shorePlants.has(prop.label)) return {...prop, at: prop.at.map(shapeShore)};
      if (prop.label === "内堀の石垣") return {...prop, runs: prop.runs.map(run => run.map(wallEnd))};
      if (prop.label === "石垣の隅石") return {...prop, at: prop.at.map(wallEnd)};
      if (prop.label === "表御殿の敷石" || prop.label === "表御殿の座敷棟") {
        return {...prop, at: prop.at.map(([side,depth,...rest]) =>
          [side, depth + (side > -490 ? 33 : 0), ...rest])};
      }
      if (prop.label === "池畔と御殿裏の庭木") {
        return {...prop, at: prop.at.map(point => {
          if (point[0] === -462) return [-420,97,.96,52];
          if (point[0] === -452) return [-441,47,.81,-48];
          if (point[0] === 231) return [199,495,.94,77];
          if (point[0] === 182) return [171,470,.96,22];
          return point;
        })};
      }
      return prop;
    }),
  }, 49);
});
