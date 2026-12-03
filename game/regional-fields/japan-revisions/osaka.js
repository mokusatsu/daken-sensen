"use strict";

registerJapanFieldRevision("osaka", base => {
  const fortScale = 1.9;
  const stairSide = 14, stairLanding = 21.5;
  const fort = [
    ...[-14, 14].flatMap(y => [-14, 14].flatMap(x => [
      `b ${x} ${y} 1 3.2 3.2 1 .6 slate`,
      `b ${x} ${y} 2.8 2.5 2.5 1.8 .5 ash`,
      `b ${x} ${y} 4.4 2.5 2.5 .55 .3 deep`,
    ])),
    "b 0 0 28 3.6 3.6 12 .85 slate", "b 0 0 29 2.6 2.6 11 .8 steel",
    "b -19 -4 8.5 3.5 4.6 8.5 .75 ash", "b -19 -4 17.5 3.6 4.8 1 .55 foam",
    "b -19 .7 9 2.4 .75 7 .45 deep", "l -19 1.4 3 -19 1.4 15 .6 steel",
    "b -12.5 -4 16.5 7 2.2 1.2 .65 ash",
    // 塔を支える斜材と二つの展望階。
    ...base.fort.slice(8),

    // 地下階段の覆いと街路側の踊り場。
    ...[-4.2, 4.2].flatMap(dx => [
      `b ${stairSide + dx} 15.2 3.9 1.15 3.3 3.9 .45 steel`,
      `b ${stairSide + dx} 18.1 3.7 .76 .8 3.7 .28 gold`,
    ]),
    `b ${stairSide} 12 3.7 3.4 .8 3.7 .4 ink`,
    `b ${stairSide} 15.6 7.8 5.4 3.2 1.2 .55 steel`,
    `b ${stairSide} 18.6 7.9 5 .68 1 .3 iv`,
    `b ${stairSide} 19 8 3.3 .32 .52 .18 red`,
    `b ${stairSide + 2.8} 15.2 9.8 .9 .85 1.8 .38 red`,
    ...["deep", "slate", "steel", "ash"].map((color, i) =>
      `b ${stairSide} ${14 + i * 1.5} 0 3.5 .78 .4 .2 ${color}`),
    `b ${stairSide} 20.5 0 3.5 1 .36 .2 ash`,
  ];

  const angle = battleArt.camera.heading * Math.PI / 180;
  const sin = Math.sin(angle), cos = Math.cos(angle);
  const gate = battleArt.fieldLayout.forts[0];
  function onGround([x, y]) {
    const run = gate - 500 + (y - stairLanding) * fortScale;
    const across = (stairSide - x) * fortScale;
    return [-run * sin - across * cos, run * cos - across * sin];
  }
  const tower = onGround([0, 0]);
  const walk = [[8,-22], [18,-21], [22,-14], [22,23], [17,29], [8,26]];
  const paving = [-1, 1].map(side => ({
    shape: "area", points: walk.map(([x, y]) => onGround([x * side, y])),
    material: "sidewalk", level: 35, edge: 4,
  }));
  const stationOffset = 72;
  const outward = ([x, y, ...rest], offset) => [x - offset * cos, y - offset * sin, ...rest];
  const moveStation = point => outward(point, stationOffset);
  // 市場からの軌道は恵美須町の停留場に向けて緩く曲がる。
  function moveTrack(point) {
    const t = Math.min(1, Math.max(0, (point[0] + 40) / 144));
    return outward(point, stationOffset * t * t * (3 - 2 * t));
  }
  const curvePoints = [[-4,420], [32,427], [68,434]];
  const terrain = {...base.terrain, features: [
    ...base.terrain.features
      .filter(feature => feature.shape !== "area" || feature.material !== "path")
      .map(feature => {
        if (feature.material === "platformPaving") return {...feature, points: feature.points.map(moveStation)};
        if (feature.material === "trackbed") return {...feature, points: feature.points
          .flatMap(point => point[0] === 104 ? [...curvePoints, point] : [point]).map(moveTrack)};
        return {...feature, points: feature.points.map(([x, y]) => x === -329 && y === -267 ? tower : [x, y])};
      }),
    ...paving,
  ]};
  const storefronts = new Map([
    ["新世界の角商店", [[-231,119], [-223,175,.99]]],
    ["横丁の居酒屋", [[-223,174], [-231,119,.8]]],
    ["新世界の串かつ店", [[-227,149], [-227.5,144,.99]]],
  ]);
  const props = base.props.map(prop => {
    if (prop.label.startsWith("恵美須町")) return {...prop, at: prop.at.map(moveStation)};
    if (prop.label === "阪堺線の軌道") return {...prop, at: prop.at.map(([x, y, scale]) => {
      const [x0, y0] = moveTrack([x - 18, y - 3.5]);
      const [x1, y1] = moveTrack([x + 18, y + 3.5]);
      return [...moveTrack([x, y]), scale, Math.round(Math.atan2(y1 - y0, x1 - x0) * 180 / Math.PI)];
    })};
    const move = storefronts.get(prop.label);
    if (!move) return prop;
    const [[fromX, fromY], to] = move;
    return {...prop, at: prop.at.map(([x, y, scale, angle]) =>
      Math.round(x) === fromX && Math.round(y) === fromY ? [...to, angle] : [x, y, scale, angle])};
  });

  return withJapanFortEntrance({...base, terrain, fort, fortScale, props},
    stairLanding * fortScale, stairSide * fortScale);
});
