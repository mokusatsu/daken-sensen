"use strict";

registerJapanFieldRevision("niigata", base => withJapanFortEntrance({
  ...base,
  fort: base.fort.flatMap(part => part === "b 27 28.2 5 4 1 4 0 deep"
    ? ["b 27 28 4.5 4.5 1.8 4.4 .35 void", "b 27 27 4.5 4.3 .8 4 .25 deep"]
    : [part]),
  terrain: {
    ...base.terrain,
    features: [
      ...base.terrain.features,
      {shape: "area", points: [[-515,-290],[-487,-335],[-447,-366],[-393,-366],[-356,-327],
        [-340,-300],[-348,-258],[-372,-217],[-425,-211],[-471,-224],[-501,-248]],
        level: 35, edge: 12, material: "ground"},
      {shape: "area", points: [[-376,-277],[-350,-292],[-323,-287],[-299,-267],[-284,-235],[-307,-226],[-344,-247],[-376,-262]],
        level: 35, edge: 8, material: "path"},
    ],
  },
}, 61.5, 27 * 1.83));
