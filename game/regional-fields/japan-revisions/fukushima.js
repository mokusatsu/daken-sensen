"use strict";

registerJapanFieldRevision("fukushima", base => {
  const streetOffset = 50;
  const alongStreet = new Set([
    "街道の奥側の茅葺き民家", "街道の手前側の茅葺き民家",
    "間口の広い宿", "深い軒の茅葺き民家",
    "雪灯籠", "雪まつりのかまくら", "街道沿いの水路",
  ]);
  const foregroundTrees = new Set(["宿場を囲む雪林", "畑の雪をかぶった木立"]);
  const move = ([side, depth, ...placement], offset = streetOffset) =>
    [side - .629 * offset, depth + .777 * offset, ...placement];

  return withJapanFortEntrance({
    ...base,
    terrain: {
      ...base.terrain,
      features: base.terrain.features.map(feature => {
        if (feature.shape === "ridge" && feature.material === "snow") {
          return {...feature, points: feature.points.map(point => move(point, 68))};
        }
        if (feature.shape === "line") {
          const approach = feature.material === "packedSnow" && feature.width === 25;
          return {...feature, points: feature.points.map((point, index) =>
            move(point, approach ? streetOffset * index / (feature.points.length - 1) : streetOffset))};
        }
        if (feature.shape === "area" && feature.edge === 8 &&
            ["houseSnow", "yardSnow"].includes(feature.material)) {
          return {...feature, points: feature.points.map(point => move(point))};
        }
        return feature;
      }),
    },
    props: base.props.map(prop => {
      if (alongStreet.has(prop.label)) return {...prop, at: prop.at.map(placement => move(placement))};
      if (foregroundTrees.has(prop.label)) {
        return {...prop, at: prop.at.map(placement => placement[1] > 0 ? move(placement, 68) : placement)};
      }
      return prop;
    }),
  }, 64);
});
