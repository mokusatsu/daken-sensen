"use strict";

registerJapanFieldRevision("nara", base => {
  const moveTempleFront = ([side, depth, ...rest]) => [side - 48, depth + 63, ...rest];
  const courtyard = [[-651,-193],[-595,-232],[-495,-278],[-394,-295],[-320,-281],[-285,-242],
    [-310,-151],[-364,-55],[-345,34],[-361,86],[-435,70],[-504,14],[-562,-59],[-613,-119]];
  const approach = [[-617,38],[-568,28],[-539,3],[-512,-30],[-477,-86],[-437,-140],
    [-395,-191],[-355,-237],[-329,-267],[-300,-244]];

  return withJapanFortEntrance({
    ...base,
    fortScale: 1.54,
    terrain: {
      ...base.terrain,
      features: base.terrain.features.map(feature => {
        if (feature.material === "courtPaving") return {...feature, points: courtyard, edge: 14};
        if (feature.material === "path" && feature.points[0][0] === -547) {
          return {...feature, points: approach};
        }
        return feature;
      }),
    },
    props: base.props.map(prop => {
      if (prop.label === "東大寺の中門") return {...prop, at: prop.at.map(moveTempleFront)};
      if (prop.label === "東大寺大仏殿の廻廊") {
        return {...prop, runs: prop.runs.map(run => run.map(moveTempleFront))};
      }
      if (prop.label === "奈良公園の鹿") {
        return {...prop, at: prop.at.map(point => point[0] === 81 ? [47,404,1.07] : point)};
      }
      return prop;
    }),
  }, 51);
});
