"use strict";

registerJapanFieldRevision("saga", base => {
  const fortScale = 1.57;
  const props = base.props.map(prop => prop.label === "高床倉庫" ? {
    ...prop, at: prop.at.map(point => point[0] === -232 ? [-237, 193, ...point.slice(2)] : point),
  } : prop);
  return withJapanFortEntrance({...base, fortScale, props}, 33*fortScale);
});
