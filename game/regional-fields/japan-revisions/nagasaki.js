"use strict";

registerJapanFieldRevision("nagasaki", base => {
  const fortScale = 1.76;
  const railway = [[-906,-382],[-591,-384],[-464,-367],[-374,-388],[-292,-425],[-213,-434],
    [-137,-421],[-56,-398],[29,-366],[80,-321],[126,-297],[285,-297],[392,-250],[543,-201],[708,-124],[915,-70]];
  const terrain = {
    ...base.terrain,
    features: base.terrain.features.map(feature => feature.material === "street" && feature.points[0][0] === -906 ? {
      ...feature, points: railway,
    } : feature),
  };
  const props = base.props.map(prop => {
    if (prop.label === "大浦海岸通りの線路") return {...prop, runs: [railway]};
    if (prop.label === "長崎の路面電車") return {...prop, at: [[170, -297, 1.28]]};
    if (prop.label === "大浦の煉瓦倉庫街") return {
      ...prop, at: prop.at.map(point => point[0] === -69 ? [-60, -353, ...point.slice(2)] : point),
    };
    if (prop.label === "南山手の石造洋館") return {
      ...prop, at: prop.at.map(point => point[0] === 231 ? [183, 526, ...point.slice(2)] : point),
    };
    if (prop.label === "坂の煉瓦塀と洋館の囲い庭") return {
      ...prop, at: prop.at.map(point => point[0] === 94 ? [91, 535, ...point.slice(2)] : point),
    };
    return prop;
  });
  return withJapanFortEntrance({...base, fortScale, terrain, props}, 35*fortScale);
});
