"use strict";

registerJapanFieldRevision("okinawa", base => withJapanFortEntrance({
  ...base,
  build(art, kit) {
    const shore = {
      coastalThicket: {735: [735, 240, 1]},
      cycad: {112: [108, 227], 904: [904, 229], 924: [925, 239]},
      open: {143: [199, 241, .66]},
      closed: {215: [234, 244, .66]},
    };
    const makeScenery = createFieldScenery;
    // 崖上の平場にシーサーを並べ、ソテツと低木を海側の縁に寄せる。
    createFieldScenery = (...args) => {
      const scenery = makeScenery(...args);
      const place = scenery.place;
      scenery.place = (name, u, v, size, ...details) => {
        const [nextU, nextV, nextSize = size] = shore[name]?.[u] ?? [u, v];
        place(name, nextU, nextV, nextSize, ...details);
      };
      return scenery;
    };
    try {
      const field = base.build(art, kit);
      return {...field, drawEnemyFort(ctx, x, y, scale) {
        field.drawEnemyFort(ctx, x, y, scale * .86);
      }};
    } finally {
      createFieldScenery = makeScenery;
    }
  },
}, 54));
