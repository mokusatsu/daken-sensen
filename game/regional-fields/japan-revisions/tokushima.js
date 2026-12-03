"use strict";

registerJapanFieldRevision("tokushima", base => {
  // 谷の斜面の上端から川下へ、低い河岸段丘をつなぐ。
  const riverShelf = {
    shape: "area", material: "plant", level: 39, edge: 28,
    points: [
      [-380, -55], [-407, 6], [-392, 34], [-357, 77], [-319, 111], [-258, 164], [-188, 217],
      [-131, 272], [-68, 314], [-2, 354], [64, 391], [119, 418], [165, 444], [200, 458], [226, 456],
      [252, 426], [185, 372], [116, 313], [46, 259], [-20, 203], [-91, 151], [-159, 94],
      [-223, 47], [-289, -14], [-344, -47],
    ],
  };
  const houseTerrace = {
    shape: "area", material: "forest", level: 35, edge: 21,
    points: [[-396, -383], [-367, -395], [-329, -373], [-295, -340], [-270, -306], [-278, -273],
      [-325, -220], [-349, -211], [-405, -225], [-438, -248], [-464, -287], [-466, -321], [-437, -359]],
  };
  const houseYard = {
    shape: "area", material: "dryPlot", level: 35, edge: 8,
    points: [[-389, -361], [-368, -370], [-340, -354], [-316, -330], [-297, -305], [-303, -281],
      [-337, -242], [-355, -236], [-396, -246], [-420, -263], [-439, -291], [-440, -316], [-419, -344]],
  };
  const yardPath = {
    shape: "line", material: "villagePath", level: 35, width: 7, edge: 4,
    points: [[-330, -269], [-323, -247], [-337, -228], [-356, -211]],
  };
  const grass = [
    [-379, -1, .97, 23], [-340, 21, .88, 31], [-299, 50, 1.03, 48], [-286, 75, .86, 32],
    [-212, 132, 1.03, 13], [-196, 148, 1.12, 33], [-183, 169, .96, 43], [-163, 188, 1.03, 67], [-140, 200, .73, 26],
    [132, -196, .83, 23], [151, -170, .98, 12], [171, -152, 1.09, 46], [191, -147, .93, 29],
    [-44, 268, 1.03, 48], [-25, 291, 1.08, 23], [1, 308, .99, 61], [16, 330, .9, 38],
  ];

  return withJapanFortEntrance({
    ...base,
    terrain: {
      ...base.terrain,
      features: [
        ...base.terrain.features.flatMap(feature => feature.shape === "ridge" && feature.level === 83
          ? [feature, riverShelf] : [feature]),
        houseTerrace, houseYard, yardPath,
      ],
    },
    props: base.props.map(prop => {
      if (prop.label === "里道のまわりの下草") return {...prop, at: grass};
      if (prop.label === "斜面の茅葺き民家") return {
        ...prop,
        at: prop.at.map(point => point[0] === -328 ? [-338, 91, ...point.slice(2)] : point),
      };
      return prop;
    }),
  }, 42);
});
