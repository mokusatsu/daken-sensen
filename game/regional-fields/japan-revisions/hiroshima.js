"use strict";

registerJapanFieldRevision("hiroshima", base => {
  const beach = base.terrain.features.find(feature => feature.shape === "line" && feature.material === "beach");
  const shore = [
    ...beach.points.filter(([x]) => x <= 114),
    [145, 392], [178, 421], [219, 436], [264, 432], [310, 414], [362, 397], [416, 390], [472, 392],
    ...beach.points.filter(([x]) => x >= 522),
  ];
  const shallows = [
    [130, 395], [162, 424], [198, 445], [238, 451], [279, 444], [321, 429], [362, 413],
    [384, 421], [348, 448], [299, 470], [251, 481], [209, 479], [170, 465], [140, 440], [123, 417],
  ];
  const shrineClearing = {
    shape: "area", material: "forest", level: 35, edge: 21,
    points: [[-407, -390], [-374, -399], [-343, -379], [-311, -347], [-279, -305], [-292, -271],
      [-326, -227], [-367, -212], [-414, -235], [-456, -271], [-469, -312], [-450, -350]],
  };
  const shrineCourt = {
    shape: "area", material: "townGravel", level: 35, edge: 8,
    points: [[-398, -367], [-374, -374], [-351, -359], [-328, -336], [-305, -305], [-314, -280],
      [-339, -248], [-369, -237], [-403, -254], [-434, -280], [-443, -310], [-429, -338]],
  };

  return withJapanFortEntrance({
    ...base,
    terrain: {
      ...base.terrain,
      features: [...base.terrain.features.map(feature => {
        if (feature === beach) return {...feature, points: shore};
        if (feature.material === "water") return {...feature, points: [...shore, ...feature.points.slice(-2)]};
        if (feature.material === "shoalWater" && feature.points[0][0] > 0) {
          return {...feature, points: shallows};
        }
        return feature;
      }), shrineClearing, shrineCourt],
    },
    props: base.props.map(prop => {
      if (prop.label === "弥山の林の深いところ") return {
        ...prop,
        at: prop.at.map(point => point[0] === -167 ? [-12, -315, ...point.slice(2)] : point),
      };
      if (prop.label === "西松原の松") return {...prop, at: [[20, 336, 1.03, 24], [64, 348, .84, 66]]};
      if (prop.label === "康頼灯籠") return {...prop, at: [[-288, 100, 1.25]]};
      return prop;
    }),
  }, 63);
});
