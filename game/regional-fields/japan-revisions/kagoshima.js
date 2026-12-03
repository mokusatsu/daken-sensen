"use strict";

registerJapanFieldRevision("kagoshima", base => withJapanFortEntrance({
  ...base,
  build(art, kit) {
    const backFromCourt = {
      pine: {55: 30, 164: 29},
      clippedAzalea: {"-115": 24, "-13": 8, 64: 27, 146: 8, 208: 21},
    };
    const angle = art.camera.heading * Math.PI / 180;
    const sin = Math.sin(angle), cos = Math.cos(angle);
    const makeScenery = createFieldScenery;
    // 同期して組み立てるこの庭園の景物だけに配置を適用する。
    createFieldScenery = (...args) => {
      const scenery = makeScenery(...args);
      const place = scenery.place;
      scenery.place = (name, u, v, ...details) => {
        // 海岸沿いの植栽は、岸と平行な位置を保って広場の縁から離す。
        const side = Math.round(-(u - 500) * sin - v * cos);
        const back = v < -180 ? backFromCourt[name]?.[side] ?? 0 : 0;
        place(name, u - back * cos, v + back * sin, ...details);
      };
      return scenery;
    };
    try {
      const field = base.build(art, kit);
      return {...field, drawEnemyFort(ctx, x, y, scale) {
        field.drawEnemyFort(ctx, x, y, scale * .84);
      }};
    } finally {
      createFieldScenery = makeScenery;
    }
  },
}, 51));
