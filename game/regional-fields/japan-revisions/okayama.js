"use strict";

registerJapanFieldRevision("okayama", base => withJapanFortEntrance({
  ...base,
  props: base.props.map(prop => {
    if (prop.label === "なまこ壁の白い蔵") return {
      ...prop,
      at: [[-331, 40, .81, 37], [-206, 146, .84, 24], prop.at[2]],
    };
    if (prop.label === "格子戸の町家") return {
      ...prop,
      at: [[-248, 112, .86, 35], [180, -147, .94, 352], prop.at[2]],
    };
    return prop;
  }),
}, 61));
