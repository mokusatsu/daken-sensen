"use strict";

registerJapanFieldRevision("shimane", base => {
  const bronzeGate = [-318, 114];
  const pineWalkStart = [-272, 140];
  const shrineCourt = {
    shape: "area", material: "shrineYard", level: 35, edge: 22,
    points: [[-400, -385], [-380, -389], [-304, -324], [-297, -286],
      [-344, -218], [-385, -210], [-463, -272], [-469, -301]],
  };
  const shrineGrounds = new Map([
    ["参道に枝を広げる松", new Map([[-234, [-267, 153]], [-162, [-202, 204]], [57, [25, 372]]])],
    ["参道の背の高い松", new Map([[-215, [-222, 180]], [-110, [-117, 268]], [-42, [-81, 303]]])],
    ["参道の若い松", new Map([[-133, [-144, 188]]])],
    ["出雲大社の銅鳥居", new Map([[-297, bronzeGate]])],
    ["十九社の連なる扉", new Map([[-483, [-516, -130]]])],
    ["八雲山の社叢", new Map([[-429, [-455, -334]]])],
  ]);
  const fortScale = 1.58;
  return withJapanFortEntrance({
    ...base,
    fortScale,
    terrain: {
      ...base.terrain,
      features: base.terrain.features.flatMap(feature => {
        if (feature.shape !== "line") return [feature];
        const [start] = feature.points;
        if (start[0] === -326) {
          const points = [[-330, -267], ...feature.points.slice(0, 3), [-321, 43], bronzeGate, pineWalkStart];
          return [shrineCourt, {...feature, points}];
        }
        if (start[0] === -280) return [{...feature, points: [pineWalkStart, ...feature.points.slice(1)]}];
        return [feature];
      }),
    },
    props: base.props.map(prop => {
      const positions = shrineGrounds.get(prop.label);
      if (!positions) return prop;
      return {...prop, at: prop.at.map(([x, y, ...style]) => [...(positions.get(x) ?? [x, y]), ...style])};
    }),
  }, 55, 8 * fortScale);
});
