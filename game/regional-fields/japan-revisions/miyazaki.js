"use strict";

registerJapanFieldRevision("miyazaki", base => {
  const fort = base.fort.map(part => part === "b 0 28 1 12 5 1 0 slate" ? "b 0 28 .5 12 5 .5 0 slate" : part);
  const grove = {
    "ビロウの群落": {125: [54,476], 177: [150,471]},
    "ビロウの若木と下草": {"-443": [-468,-270], 144: [124,438], 180: [178,470]},
    "タブノキの木立": {111: [76,431], 153: [99,468], 198: [204,494]},
  };
  const props = base.props.map(prop => {
    const points = grove[prop.label];
    if (!points) return prop;
    return {...prop, at: prop.at.map(point => points[point[0]] ? [...points[point[0]], ...point.slice(2)] : point)};
  });
  return withJapanFortEntrance({...base, fort, props}, 31.5*(base.fortScale ?? 1.83));
});
