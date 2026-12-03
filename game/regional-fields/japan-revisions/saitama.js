"use strict";

registerJapanFieldRevision("saitama", base => withJapanFortEntrance({
  ...base,
  fortScale: 1.62,
  props: base.props.map(prop => prop.label === "一番街の蔵造りの商家" ? {
    ...prop,
    at: prop.at.map(point => point[0] === 32 ? [32, -257, ...point.slice(2)] : point),
  } : prop),
}, 45));
