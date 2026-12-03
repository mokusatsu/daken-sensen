"use strict";

registerJapanFieldRevision("kochi", base => {
  const coastalPlants = [
    [-248, 101, .91, 53], [-222, 112, 1.12, 24], [-206, 137, .85, 43], [-183, 148, .9, 18],
    [-110, 212, .9, 43], [-68, 237, 1.08, 28], [-47, 249, 1.12, 23], [-22, 272, .77, 56],
    [55, 328, .92, 51], [75, 350, 1.06, 29], [384, 5, .91, 13], [405, 45, .88, 45],
    [144, 403, .84, 69], [172, 426, 1.08, 65], [200, 452, 1.06, 34],
  ];
  const grovePositions = new Map([
    [-409, [-416, 43, 1.26, 64]], [-380, [-388, 57, 1.05, 33]],
    [-347, [-361, 74, 1.10, 58]], [-307, [-311, 100, .90, 44]],
  ]);

  return withJapanFortEntrance({
    ...base,
    fortScale: 1.75,
    props: base.props.map(prop => {
      if (prop.label === "海風を受ける低い草地") return {
        ...prop,
        at: [...prop.at.slice(0, 8), ...coastalPlants, ...prop.at.slice(23)],
      };
      if (prop.label === "アコウを交える亜熱帯性樹林") return {
        ...prop,
        at: prop.at.map(point => grovePositions.get(point[0]) ?? point),
      };
      return prop;
    }),
  }, 53.4);
});
