"use strict";

registerJapanFieldRevision("oita", base => {
  const fortScale = 1.61;
  const shifts = {
    "切妻の平屋": {"-207": [-222,145], "-95": [-58,-367]},
    "鉄輪の共同浴場": {"-255": [-257,138]},
    "板張りの商店": {"-203": [-195,184]},
    "軒の低い木造家屋": {55: [52,369]},
  };
  const props = base.props.map(prop => {
    const points = shifts[prop.label];
    if (points) return {...prop, at: prop.at.map(point => points[point[0]] ? [...points[point[0]], ...point.slice(2)] : point)};
    if (prop.label === "別府石の石垣") return {
      ...prop, runs: prop.runs.map(run => run[0][0] === -141 ? run.map(([x,y]) => [x,y-11]) : run),
    };
    return prop;
  });
  return withJapanFortEntrance({...base, fortScale, props}, 31*fortScale, -6*fortScale);
});
