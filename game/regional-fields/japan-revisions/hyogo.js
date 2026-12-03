"use strict";

registerJapanFieldRevision("hyogo", base => {
  const fortWalk = [[-289,173],[-287,143],[-282,106],[-279,58],[-283,12],
    [-295,-49],[-308,-108],[-321,-181],[-329,-267]];
  const hishiWalk = [[-282,106],[-321,83],[-377,80],[-416,49],[-451,26],[-488,9],[-492,-31],[-484,-66],[-466,-103]];
  const townWalk = [[-282,106],[-193,105],[-67,96],[52,81],[178,53],[298,27],
    [424,12],[504,-12],[557,-53],[565,-101],[554,-138]];
  const outerApproach = [[-389,349],[-368,309],[-342,265]];
  const outerWalk = [[-368,309],[-330,323],[-310,355],[-269,404],[-206,442],[-139,469],[-67,497],
    [37,554],[148,605],[268,654],[387,705],[524,804],[680,910]];
  const castleCourt = [[-477,-292],[-441,-343],[-389,-401],[-359,-404],[-323,-382],[-287,-340],
    [-282,-308],[-319,-267],[-373,-209],[-412,-219],[-453,-256]];
  const castleSlope = [[-497,-289],[-472,-354],[-425,-399],[-382,-426],[-340,-424],[-294,-391],
    [-262,-343],[-259,-303],[-289,-268],[-351,-202],[-385,-184],[-431,-203],[-476,-245]];
  const walkway = (points, width, material="path") => ({shape:"line", points, width, material, level:35, edge:4});
  const innerMoat = base.terrain.features.find(feature => feature.material === "moatBed").points;
  const moatLine = points => points.map(([side, depth]) => [side, depth + Math.max(0, 20 - Math.abs(side - 179) / 6)]);

  const placements = new Map([
    ["二の丸の菱の門", [[-488,9,1.16,326]]],
    ["桜門橋", [[-315,218,1.52,30]]],
    ["桜門橋の石造橋台", [[-294,178,.94,30],[-339,259,.94,30]]],
  ]);
  const trees = new Map([
    ["姫山と堀端のモミジ", new Map([
      ["-109,-338", [-143,-421]], ["-105,234", [-109,260]], ["38,298", [19,354]], ["90,333", [54,382]],
    ])],
    ["三の丸のソメイヨシノ", new Map([
      ["-60,-323", [-61,-371]], ["-477,-98", [-493,-77]], ["-475,-34", [-515,-30]],
      ["-456,4", [-507,25]], ["-416,37", [-426,83]], ["-254,111", [-254,155]],
      ["-235,140", [-231,192]], ["-200,169", [-195,220]], ["-176,207", [-169,236]],
    ])],
    ["西の丸のしだれ桜", new Map([["-218,162", [-215,205]]])],
  ]);

  return withJapanFortEntrance({
    ...base,
    fortScale:1.76,
    terrain: {
      ...base.terrain,
      colors:{...base.terrain.colors, path:"#c5b292", townEarth:"#b6a587", bankWalk:"#aaa084", castleCourt:"#a7a086"},
      features:[
        ...base.terrain.features.flatMap(feature => {
          if (feature.points === innerMoat) return [{...feature, points:moatLine(innerMoat)}];
          if (feature.shape === "line" && feature.material === "rock") {
            return [{...feature, points:[[-555,-199],[-490,-179],[-470,-139],[-467,-96],[-453,-60]]}];
          }
          if (feature.material === "path" || feature.points[0][0] === -287 && feature.material === "gardenPaving") {
            return [];
          }
          if (feature.material === "townEarth" && feature.width === 16) return [{...feature, width:19}];
          return [feature];
        }),
        {shape:"area", points:castleSlope, level:42, material:"plant", edge:30},
        {shape:"area", points:castleCourt, level:35, material:"castleCourt", edge:8},
        walkway(hishiWalk, 11, "gardenPaving"),
        walkway(townWalk, 11, "townEarth"),
        walkway(fortWalk, 15),
        walkway(outerWalk, 10, "bankWalk"),
        walkway(outerApproach, 14),
      ],
    },
    props:base.props.map(prop => {
      if (prop.label === "三の丸の内堀石垣") return {...prop, runs:prop.runs.map(moatLine)};
      if (prop.label === "西の丸の百間廊下") {
        const [southRun, ...runs] = prop.runs;
        return {...prop, runs:[[...southRun.slice(0,-1), [-469,-83]], ...runs]};
      }
      if (placements.has(prop.label)) return {...prop, at:placements.get(prop.label)};
      const movedTrees = trees.get(prop.label);
      if (!movedTrees) return prop;
      const at = prop.at.map(([side, depth, ...rest]) => [
        ...(movedTrees.get(`${side},${depth}`) ?? [side, depth]), ...rest,
      ]);
      return {...prop, at};
    }),
  }, 60);
});
