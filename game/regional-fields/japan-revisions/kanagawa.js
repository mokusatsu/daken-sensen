"use strict";

registerJapanFieldRevision("kanagawa", base => withJapanFortEntrance({
  ...base,
  props: base.props.map(prop => {
    if (prop.label === "旧横浜港駅プラットホーム") return {...prop, at: [[51, 382, 1.38]], angle: 12};
    if (prop.label === "赤レンガパークの並木") {
      return {...prop, at: prop.at.map(([x, y, ...rest]) => {
        if (x === 27) return [6, 410, ...rest];
        if (x === 63) return [70, 446, ...rest];
        return [x, y, ...rest];
      })};
    }
    return prop;
  }),
}, 60));
