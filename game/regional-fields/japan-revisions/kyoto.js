"use strict";

registerJapanFieldRevision("kyoto", base => {
  const templeTerrace = [[-350,151],[-318,174],[-283,188],[-254,204],[-231,220],[-207,227],[-179,246]];
  const pagodaPath = [[-136,456],[-71,476],[-7,481],[39,500],[73,518],[107,515],[138,497],[165,506]];
  const moves = new Map([
    ["鐘楼", new Map([[-438,[-454,-230]]])],
    ["子安塔", new Map([[79,[73,518]]])],
    ["泰産寺の小堂", new Map([[145,[138,497]]])],
    ["谷の阿弥陀堂と釈迦堂", new Map([[-263,[-254,205]]])],
    ["紅葉の林", new Map([[-381,[-392,138]],[-354,[-361,149]],[-319,[-317,164]],[-269,[-275,278]],
      [111,[111,575]],[159,[160,588]],[187,[187,541]],[216,[220,580]],[247,[251,589]]])],
    ["谷沿いの黄葉と下草", new Map([[154,[162,545]],[186,[180,512]],[214,[223,553]]])],
    ["音羽山の秋の木立", new Map([[-230,[-230,-459]],[92,[95,610]],[179,[174,637]],
      [222,[211,606]],[268,[278,620]]])],
  ]);
  const paving = (points, level, width=20) => ({shape:"line",points,width,level,edge:5,material:"trail"});

  return withJapanFortEntrance({
    ...base,
    fortScale: 1.53,
    fort: [
      ...base.fort.flatMap(part => part === "l -25 25 7 25 25 7 1.05 wood"
        ? ["l -25 25 7 -6 25 7 1.05 wood", "l 6 25 7 25 25 7 1.05 wood"]
        : [part]),
      "l -5 25 1 -5 25 12 1.25 tea", "l 5 25 1 5 25 12 1.25 tea",
      "l -5 25 11 5 25 11 1.15 wood", "b 0 25 1.8 5.6 2.3 1.8 0 tan",
      "b 0 28 1.3 5.7 2.5 1.3 0 ash", "b 0 31 .7 6.2 2 .7 0 slate",
    ],
    terrain: {
      ...base.terrain,
      features: [
        ...base.terrain.features.map(feature => {
          if (feature.material === "leaf" && feature.points[0][0] === -256) {
            return {...feature, points: [[-256,393],[-175,431],[-64,465],[82,485],[168,514],[233,531]]};
          }
          if (feature.material === "path" && feature.points[0][0] === -136) {
            return {...feature, points: pagodaPath, level: 58};
          }
          return feature;
        }),
        paving([[-351,151],[-318,166],[-279,191],[-254,205],[-235,214]], 48, 18),
        paving([[54,518],[92,518]], 58, 26),
        paving([[126,497],[150,497]], 58, 20),
        {shape:"line", points:[[-344,-176],[-339,-210],[-333,-245],[-329,-267]],
          width:9, level:35, edge:4, material:"path"},
      ],
    },
    props: base.props.map(prop => {
      if (prop.label === "境内の石敷きと石段") return {...prop, runs: [prop.runs[0], templeTerrace]};
      const sites = moves.get(prop.label);
      return sites ? {...prop, at: prop.at.map(([side,depth,...rest]) =>
        [...(sites.get(side) ?? [side,depth]),...rest])} : prop;
    }),
  }, 50.5);
});
