"use strict";

registerJapanFieldRevision("yamanashi", base => {
  const summitSide = 236, summitDepth = -211;
  // 忍野からの眺めでは、頂の両脇を急に落とし、麓ほど裾を広く引く。
  const contours = [
    // 標高、左端、右端、奥、手前、境目の斜面幅、素材
    [42, -8, 671, -272, -118, 43, "fujiMeadow"],
    [50, 7, 615, -268, -137, 34, "fujiFoot"],
    [61, 29, 566, -263, -151, 27, "fujiForest"],
    [72, 49, 522, -259, -165, 24, "fujiForest"],
    [84, 72, 475, -255, -175, 22, "fujiRock"],
    [96, 94, 429, -253, -184, 19, "fujiRock"],
    [108, 117, 391, -253, -190, 17, "fujiRock"],
    [118, 144, 358, -252, -191, 19, "snowShade"],
    [129, 158, 331, -246, -193, 15, "snowShade"],
    [140, 171, 314, -240, -194, 11, "snow"],
    [150, 186, 294, -232, -198, 9, "snow"],
    [160, 202, 277, -226, -201, 8, "snow"],
    [169, 218, 261, -221, -204, 5, "snow"],
  ].map(([level, left, right, back, front, edge, material]) => ({
    shape: "area", level, edge, material,
    points: Array.from({length: 32}, (_, index) => {
      const angle = index * Math.PI / 16;
      const x = Math.cos(angle), y = Math.sin(angle);
      const folds = 1 + .042 * Math.sin(7 * angle + .5) + .026 * Math.cos(11 * angle);
      // 雪は谷に沿って麓側へ伸びる。岩の出た尾根に挟まれた下端ほど長さを変える。
      const snowFingers = material === "snowShade" && y > 0
        ? 1 + .19 * Math.sin(9 * angle + .7) + .09 * Math.cos(5 * angle)
        : 1;
      const side = summitSide + x * (x < 0 ? summitSide - left : right - summitSide) * folds;
      const depth = summitDepth + y * (y < 0 ? summitDepth - back : front - summitDepth) * folds * snowFingers;
      return [side, depth - Math.max(0, 60 - side) * .28];
    }),
  }));

  const millAt = [-368, 199, 1.38, 18];
  const millGround = 7; // 水車小屋が立つハンノキ林の地面と、戦場面との高低差。
  const spokeCount = 8, wheelFrameCount = 6;
  const wheelFrames = Array.from({length: wheelFrameCount}, (_, frame) => {
    const parts = ["r 12 5 11 9 1.3 y tea", "r 12 2 11 9 1.3 y wood"];
    for (let spoke = 0; spoke < spokeCount; spoke++) {
      const angle = (spoke + frame / wheelFrameCount) * 2 * Math.PI / spokeCount;
      const x = 12 + 8.6 * Math.cos(angle), z = 11 + 8.6 * Math.sin(angle);
      parts.push(`l 12 5 11 ${x} 5 ${z} .8 wood`, `l ${x} 2 ${z} ${x} 5 ${z} 1 tea`);
    }
    return parts;
  });

  return withJapanFortEntrance({
    ...base,
    description: "新名庄川と阿原川のそばに湧水池が集まり、水車小屋や茅葺きの家が建つ。田の畦の先には出口池が離れ、盆地の奥には忍野から見上げる富士山の長い裾野が広がる。",
    sources: [...base.sources, ["国土交通省 関東の富士見百景 忍野村からの富士", "https://www.ktr.mlit.go.jp/chiiki/fujimi0117.html"]],
    terrain: {
      ...base.terrain,
      horizon: -228,
      colors: {
        ...base.terrain.colors,
        fujiMeadow: "#97a675", fujiFoot: "#829981", fujiForest: "#708b88", fujiRock: "#6886a2",
        snowShade: "#a9c2db", snow: "#e6eff4", yard: "#c0ad84",
      },
      forms: base.terrain.forms.filter(([shape, side]) => shape === "hill" && side < 0),
      features: [
        ...contours,
        {shape: "area", points: [[-399, -299], [-332, -319], [-293, -292], [-276, -250],
          [-295, -216], [-349, -219], [-394, -256]], material: "yard", level: 35, edge: 18},
        ...base.terrain.features,
        {shape: "line", points: [[-350, 226], [-346, 214], [-345, 201]], width: 4, material: "water", level: 27, edge: 3},
        {shape: "line", points: [[-674, -139], [-625, -130], [-594, -125]], width: 7, material: "path", level: 38, edge: 5},
        {shape: "line", points: [[-521, -117], [-494, -89], [-469, -45], [-462, -14]], width: 7, material: "path", level: 35, edge: 5},
      ],
    },
    fort: base.fort.map(part => part.startsWith("b 10 1") ? part.replace("b 10 ", "b 0 ") : part),
    fortScale: 1.72,
    props: [
      ...base.props.map(prop => {
        if (prop.label === "茅葺きの水車小屋") {
          return {...prop, at: [millAt], parts: prop.parts.slice(0, -2 * spokeCount)
            .filter(part => !part.startsWith("r 12 "))};
        }
        if (prop.label === "忍草浅間神社の社殿") {
          return {...prop, at: [[-462, -13, 1.08, 338]]};
        }
        if (prop.label === "忍草浅間神社のイチイ") {
          return {...prop, at: [
            [-534, -50, .88, 22], [-521, -37, 1.07, 56], [-510, -54, .94, 31], [-499, -17, 1.02, 8],
            [-469, 21, .93, 73], [-520, 13, .9, 330], [-429, 38, 1.01, 31],
          ]};
        }
        if (prop.label === "霊場の石碑") {
          return {...prop, at: [[-437, 203, .95], [-247, 222, 1.04], [-87, 248, 1.16], [462, 366, .91]]};
        }
        return prop;
      }),
      {label: "湧池の波紋", parts: ["e 0 0 .5 1.8 1.6 1 sea"], at: [[-278, 157, 1, 0]],
        motion: {type: "waterfall", width: .85, paths: [
          [[-7, -1, 1.2], [-4, -3, 1.2], [2, -4, 1.2], [6, -3, 1.2]],
          [[-7, 4, 1.2], [-2, 5, 1.2], [4, 4, 1.2], [8, 2, 1.2]],
        ]}},
      {label: "水車に沿う流れ", parts: ["e 0 0 .5 1.8 1.6 1 sea"], at: [[-346, 214, 1, 0]],
        motion: {type: "waterfall", width: .85, points: [[1, -12, 1.4], [0, 0, 1.4], [-3, 9, 1.4]]}},
      {label: "北麓の針葉樹", parts: [
        "l 0 0 0 1 0 25 1.2 wood", "t 0 0 6 25 8.5 .4 .86 moss",
        "t 0 -1 12 18 6.7 .3 .84 moss", "t -1 1 10 12 4.4 .2 .8 lime",
      ], at: [[437, -113, .73, 21], [456, -101, .87, 51], [482, -102, .76, 36], [502, -111, .91, 9],
        [524, -87, .69, 59], [555, -90, .84, 13], [577, -69, .79, 41], [600, -71, .68, 16]]},
    ],
    build(art, kit) {
      const field = buildJapanField(art, kit, this);
      const [side, depth, scale, heading] = millAt;
      const names = wheelFrames.map((parts, index) => {
        const name = "水車の羽根 " + index;
        kit.model(name, parts, heading);
        return name;
      });
      return {...field, paintMotion(ctx, scene, seconds) {
        field.paintMotion(ctx, scene, seconds);
        const index = seconds === null ? 0 : Math.floor(seconds * 6) % names.length;
        const wheel = kit.sceneryFrame(names[index], heading, scale * scene.scale);
        const unit = scale * scene.scale / wheel.resolution;
        const x = scene.width / 2 + side * scene.scale;
        const y = scene.middle + (depth * art.camera.pitch - millGround) * scene.scale;
        ctx.save();
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(wheel.canvas, Math.round(x - wheel.x * unit), Math.round(y - wheel.y * unit),
          Math.round(wheel.canvas.width * unit), Math.round(wheel.canvas.height * unit));
        ctx.restore();
      }};
    },
  }, 44);
});
