"use strict";

registerJapanFieldRevision("mie", base => {
  const bridgeShift = 64;
  const approach = [[-242,437],[-261,457],[-277,481],[-299,506],[-335,527],[-379,546],
    [-428,565],[-477,593],[-539,618],[-610,633],[-700,683]];
  const innerApproach = [[-105,267],[-72,239],[-53,205],[-47,151],[-58,101],[-98,51],[-148,0],
    [-219,-54],[-260,-110],[-297,-192],[-332,-263]];
  const riverBend = ([side, depth, ...placement]) => [
    side, depth + Math.max(0, Math.min(32, (-235 - side) * .38),
      Math.min(bridgeShift, (side + 459) * .34, (188 - side) * .26)), ...placement,
  ];
  const waterLevel = 7;
  const line = (points, width, level, material, edge = 4) => ({shape: "line", points, width, level, material, edge});
  const currents = [
    [[-651,-107],[-596,-82],[-548,-56],[-518,-34]],
    [[-472,9],[-439,36],[-406,67]],
    [[-381,82],[-348,111],[-314,142],[-287,177]],
    [[-254,207],[-212,246],[-173,280],[-131,315],[-99,341]],
    [[-50,371],[-14,398],[25,427],[68,454],[116,483]],
    [[153,502],[197,520],[240,533],[284,539]],
    [[312,546],[360,548],[406,541],[448,530]],
    [[480,512],[520,491],[551,464],[584,430]],
    [[608,393],[631,349],[650,299],[661,247]],
    [[674,184],[681,126],[691,65]],
  ].map(points => line(points.map(riverBend), 5, waterLevel, "currentWater", 3));
  const flowRuns = [currents[0], currents[4], currents[5]];
  const features = base.terrain.features.flatMap(feature => {
    const [side, depth] = feature.points[0];
    if (feature.shape === "ridge") {
      if (feature.material === "forest") {
        return {...feature, points: [[-111,-493],[16,-431],...feature.points.slice(2)]};
      }
      if (depth < 0) {
        return {...feature, points: [[-25,-386],[93,-302],...feature.points.slice(2)]};
      }
      return [
        {...feature, points: [[-757,236],[-639,254],[-555,305],[-474,363],[-421,425],[-416,474],[-469,514]],
          width: 94, level: 64},
        {...feature, points: [[-184,441],[-167,478],[-121,533],[-82,591]], width: 68, level: 58},
      ];
    }
    if (feature.material === "path") {
      if (depth === 373) return line(approach, 19, 35, "path", 6);
      if (depth === 203) return {...feature, points: innerApproach};
      return {...feature, points: [[-53,205],[-36,247],[-18,291],[10,335],[47,370]]};
    }
    if (feature.material === "water" && side < -400) return [{...feature, points: feature.points.map(riverBend)}, ...currents];
    if (["shallows", "gravelSand", "cobble"].includes(feature.material)) return {...feature, points: feature.points.map(riverBend)};
    return feature;
  });
  const grovePlacements = new Map([
    ["-137,-368", [-109,-421]], ["-63,-337", [-63,-362]],
    ["-348,485", [-402,494]], ["-373,530", [-454,500]],
    ["-313,543", [-204,580]], ["-273,565", [-245,588]],
  ]);
  const props = base.props.map(prop => {
    if (prop.label.startsWith("宇治橋") || prop.label === "参道脇の手水舎") {
      return {...prop, at: prop.at.map(([side, depth, ...placement]) => [side, depth + bridgeShift, ...placement])};
    }
    switch (prop.label) {
      case "神路山の杉林と森の若木":
        return {...prop, at: prop.at.map(([side, depth, ...placement]) => [
          ...(grovePlacements.get(side+","+depth) ?? [side, depth]), ...placement,
        ])};
      case "参道に面した神楽殿":
        return {...prop, at: [[-285,105,1.13,26]]};
      case "参集殿と参道の休み所":
        return {...prop, at: [[-207,149,1.05,31],[-376,11,1,33]]};
      case "神宮林の杉と檜":
      case "神宮林の楠":
        return {...prop, at: prop.at.map(([side, depth, ...placement]) => [
          side, side > -210 && depth > 410 ? depth + 24 : depth, ...placement,
        ])};
      case "神苑の松":
        return {...prop, at: [[92,412,.82,35],[130,439,.85,179],[159,452,.88,-37],...prop.at.slice(3)]};
      case "川辺の葦":
        return {...prop, at: prop.at.map(point => riverBend(point[0] === -259 ? [-287,346,...point.slice(2)] : point))};
      case "社殿を結ぶ玉砂利":
        return {...prop, runs: [
          prop.runs[0], [[-403,-8],[-356,23],[-312,57],[-263,91],[-220,128],[-175,170],[-137,213],[-115,256]],
          prop.runs[2],
        ]};
      default:
        return prop;
    }
  });

  return withJapanFortEntrance({
    ...base,
    terrain: {
      ...base.terrain,
      colors: {...base.terrain.colors, water: "#34777b", currentWater: "#4b8686", shallows: "#6c9e91"},
      features,
    },
    fortScale: 1.60,
    props,
    build(art, kit) {
      const field = buildJapanField(art, kit, this);
      const waterDrop = 10 * createFieldTerrainGrid().cell - waterLevel;
      const {pitch} = art.camera;
      return {...field, hasMotion: true, paintMotion(ctx, scene, seconds) {
        field.paintMotion(ctx, scene, seconds);
        const {width, middle, scale} = scene;
        ctx.save();
        ctx.strokeStyle = "rgba(167, 208, 197, .32)";
        ctx.lineWidth = Math.max(1, 1.4 * scale);
        ctx.setLineDash([9 * scale, 19 * scale]);
        for (const [index, {points}] of flowRuns.entries()) {
          ctx.lineDashOffset = -((seconds ?? 0) * 15 + index * 11) * scale;
          ctx.beginPath();
          for (const [side, depth] of points) {
            ctx.lineTo(width / 2 + side * scale, middle + (depth * pitch + waterDrop) * scale);
          }
          ctx.stroke();
        }
        ctx.restore();
      }};
    },
  }, 46);
});
