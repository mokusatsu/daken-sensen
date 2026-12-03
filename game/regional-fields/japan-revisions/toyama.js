"use strict";

registerJapanFieldRevision("toyama", base => withJapanFortEntrance({
  ...base,
  fortScale: 1.64,
  fort: base.fort.flatMap(part => part === "b 0 16 11 5 1 7 .6 deep"
    ? ["b 0 14.5 10.5 4.5 3 6.5 .3 void", "b 0 11 10.5 4 .75 6.5 .3 deep"]
    : [part]),
  terrain: {
    ...base.terrain,
    colors: {...base.terrain.colors, paving: "#c3beb0"},
    features: [
      ...base.terrain.features,
      {shape: "area", points: [[-362,-282],[-338,-295],[-307,-276],[-287,-255],[-295,-235],[-327,-245],[-357,-264]],
        level: 35, edge: 6, material: "paving"},
    ],
  },
}, 47));
