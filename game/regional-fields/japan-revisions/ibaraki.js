"use strict";

registerJapanFieldRevision("ibaraki", base => {
  const point = ([forward, across]) => [
    .777 * (forward - 500) - .629 * across,
    .629 * (forward - 500) + .777 * across,
  ];
  const precinct = [[-61, -75], [-55, -83], [32, -85], [75, -44], [91, -21],
    [89, 33], [54, 58], [31, 81], [-43, 84], [-61, 70]].map(point);
  const approach = [[49, 0], [72, 0], [88, 11], [90, 21]].map(point);

  return withJapanFortEntrance({
    ...base,
    terrain: {
      ...base.terrain,
      colors: {...base.terrain.colors, shrineCourt: "#aea58b"},
      features: [
        ...base.terrain.features,
        {shape: "area", points: precinct, material: "shrineCourt", level: 35, edge: 15},
        {shape: "line", points: approach, material: "path", level: 35, width: 10, edge: 4},
      ],
    },
    props: base.props.map(prop => prop.label === "筑波山梅林の白梅"
      ? {...prop, at: prop.at.map(([side, depth, size, angle]) =>
        side === -253 && depth === 221 ? [-256, 225, size, angle] : [side, depth, size, angle])}
      : prop),
  }, 65);
});
