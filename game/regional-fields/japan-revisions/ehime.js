"use strict";

registerJapanFieldRevision("ehime", base => {
  const grass = [
    [-286, 74, .77, 54], [-253, 89, .95, 28], [-238, 100, .85, 123], [-221, 109, .71, 45], [-205, 118, .76, 137],
    [-154, 165, .9, 35], [-131, 181, .84, 63], [-110, 199, .83, 122], [-90, 216, .86, 14], [-67, 235, .73, 57],
    [30, -279, .73, 105], [45, -259, .85, 37], [64, -257, 1.1, 53], [78, -241, .86, 27], [103, -228, .78, 65],
    [-17, 283, .85, 23], [11, 297, 1, 75], [25, 317, .89, 13], [50, 326, .9, 102], [53, 353, .91, 53],
    [152, 424, .86, 33], [183, 442, .88, 13], [207, 459, 1.04, 76], [232, 475, .95, 47], [249, 479, .85, 135],
  ];

  return withJapanFortEntrance({
    ...base,
    fortScale: 1.76,
    props: base.props.map(prop => {
      if (prop.label === "農道わきの草むら") return {...prop, at: grass};
      if (prop.label === "段畑を守るヨシの列") return {
        ...prop,
        at: prop.at.map(point => point[0] === -348 ? [-346, 83, ...point.slice(2)] : point),
      };
      if (prop.label === "岬の林の下の茂み") return {
        ...prop,
        at: prop.at.map(point => {
          if (point[0] === -69) return [-76, -328, ...point.slice(2)];
          if (point[0] === -30) return [-38, -300, ...point.slice(2)];
          return point;
        }),
      };
      return prop;
    }),
  }, 57.2);
});
