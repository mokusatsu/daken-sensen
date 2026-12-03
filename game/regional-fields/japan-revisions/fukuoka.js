"use strict";

registerJapanFieldRevision("fukuoka", base => {
  const fortScale = 1.72;
  const oldSteps = new Set([
    "b 0 25 2.5 7 7 2.5 1 slate",
    "b 0 24 4 6.8 5 1 0 ash",
    "b 0 30 1.3 7 3 1.3 1 ash",
  ]);
  const fort = [
    ...base.fort.filter(part => !oldSteps.has(part)),
    "b 0 20 3 6.8 2 1 0 ash",
    "b 0 22 1.5 6.8 1.5 .5 0 slate",
    "b 0 24 .5 6.8 1.5 .5 0 ash",
  ];
  const quay = {
    shape: "area", material: "pier", level: 35, edge: 6,
    points: [[-431,-309],[-415,-342],[-390,-358],[-377,-376],[-348,-380],[-342,-345],[-352,-320],[-378,-297],[-411,-296]],
  };
  const bridgeAngle = 86, bridgeYaw = bridgeAngle*Math.PI/180;
  const bridgePlace = (offset, scale, angle) => [
    -120+offset*Math.cos(bridgeYaw), 275+offset*Math.sin(bridgeYaw), scale, angle,
  ];
  const props = base.props.map(prop => {
    if (prop.label === "掘割に架かる石橋") return {
      ...prop, at: [prop.at[0], bridgePlace(0, 1.34, bridgeAngle)],
    };
    if (prop.label === "石橋の取付坂") return {
      ...prop, at: [...prop.at.slice(0,2), bridgePlace(54, 1.2, bridgeAngle+180), bridgePlace(-54, 1.2, bridgeAngle)],
    };
    if (prop.label === "竿をさす船頭とどんこ舟") return {
      ...prop, at: prop.at.map(point => {
        if (point[0] === -164) return [-176, 275, ...point.slice(2)];
        if (point[0] === -82) return [-71, 277, ...point.slice(2)];
        return point;
      }),
    };
    if (prop.label === "城下町の瓦屋根") return {
      ...prop, at: prop.at.map(point => point[0] === -456 ? [-475, -280, ...point.slice(2)] : point),
    };
    if (prop.label === "水辺の舟小屋") return {
      ...prop, at: prop.at.map(point => point[0] === -410 ? [-448, -343, ...point.slice(2)] : point),
    };
    return prop;
  });
  return withJapanFortEntrance({
    ...base, fortScale, fort, props,
    terrain: {...base.terrain, features: [...base.terrain.features, quay]},
  }, 24.5*fortScale);
});
