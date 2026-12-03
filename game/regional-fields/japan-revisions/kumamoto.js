"use strict";

registerJapanFieldRevision("kumamoto", base => {
  const fortScale = 1.58;
  const heading = 309*Math.PI/180, sin = Math.sin(heading), cos = Math.cos(heading);
  const place = (u, v, ...rest) => [-(u-500)*sin-v*cos, (u-500)*cos-v*sin, ...rest];
  const wallBank = [157,450,677,891].map(u => place(u, 257));
  const terrain = {
    ...base.terrain,
    features: base.terrain.features.map(feature => feature.material === "rock" && feature.shape === "line" && feature.width === 15 ? {
      ...feature, points: wallBank,
    } : feature),
  };
  const camphorBank = [[199,365],[246,378],[295,366]];
  const props = base.props.map(prop => {
    if (prop.label === "坪井川沿いの長塀") return {
      ...prop, at: prop.at.map((point, index) => place(174+index*46, 257, ...point.slice(2))),
    };
    if (prop.label === "城内のイチョウ") return {
      ...prop, at: [place(348, -251, ...prop.at[0].slice(2)), ...prop.at.slice(1)],
    };
    if (prop.label === "城と川辺のクスノキ") return {
      ...prop, at: prop.at.map((point, index) => camphorBank[index-3] ? place(...camphorBank[index-3], ...point.slice(2)) : point),
    };
    return prop;
  });
  return withJapanFortEntrance({...base, fortScale, terrain, props}, 34*fortScale, -9*fortScale);
});
