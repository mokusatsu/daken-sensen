"use strict";

(() => {
  const {heading, pitch} = battleArt.camera;
  const yaw = heading * Math.PI / 180, sin = Math.sin(yaw), cos = Math.cos(yaw);
  const grade = 35, landing = 7, water = 0, waterColor = "#546f7d";
  const gate = battleArt.fieldLayout.forts[0];
  const westFacing = (heading + 270) % 360, eastFacing = (heading + 90) % 360;
  const sides = [-1, 1];
  // 北玄関の +y は u の正方向。北東側から見るため、−v が西の崖と川岸。
  const site = ([u, v, ...rest]) => [-(u - 500) * sin - v * cos, (u - 500) * cos - v * sin, ...rest];
  const area = (material, path, level = grade, edge = 5) =>
    ({shape: "area", material, points: path.map(site), level, edge});
  const line = (material, path, width, level = grade, edge = 3) =>
    ({shape: "line", material, points: path.map(site), width, level, edge});
  const prop = (label, parts, at) => ({label, parts, at: at.map(site)});
  const run = (label, parts, span, paths, surface = false) =>
    ({label, parts, span, surface, runs: paths.map(path => path.map(site))});
  const box = (x, y, z, w, d, h, color) => `b ${x} ${y} ${z} ${w} ${d} ${h} .08 ${color}`;
  const oval = (x, y, z, w, d, h, color) => `e ${x} ${y} ${z} ${w} ${d} ${h} ${color}`;
  const shaft = (x, y, z, h, bottom, top, color) => `t ${x} ${y} ${z} ${h} ${bottom} ${top} 1 ${color}`;
  const rod = (a, b, r, color) => `l ${a.join(" ")} ${b.join(" ")} ${r} ${color}`;

  function hipRoof(y, z, w, d, rise, color) {
    return [box(0,y,z-.4,w+.55,d+.55,.62,"deep"),
      ...Array.from({length: rise}, (_, i) =>
        box(0,y,z+i,w-i*(w-2)/rise,d-i*(d-2)/rise,.57,color))];
  }

  function frontWindow(x, y, z, w = 2.15, h = 3.15, shutters = true) {
    return [box(x,y,z,w+.45,.5,h+.5,"iv"),box(x,y+.42,z,w,.45,h,"deep"),
      box(x,y+.85,z+.1,.38,.43,h,"ash"),box(x,y+.86,z,w,.43,.37,"ash"),
      box(x,y+.62,z-h-.58,w+.5,.63,.47,"iv"),
      ...(shutters ? [-1,1].map(s => box(x+s*(w+.92),y+.26,z,.64,.6,h+.07,"ink")) : [])];
  }

  function rearWindow(x, y, z, width, height) {
    return [box(x,y-.55,z,width+.62,.76,height+.5,"tan"),box(x,y-1.29,z,width,.65,height,"ink"),
      box(x,y-1.59,z-height-.29,width+.51,.69,.51,"wood"),box(x,y-1.78,z,width,.61,.34,"ash")];
  }

  function porchDoor(z) {
    return [box(0,-16.45,z,3.89,.68,4.65,"ash"),box(0,-15.88,z-.33,2.51,.68,3.95,"ink"),
      ...sides.map(s => box(s*3.18,-15.48,z-.3,.62,.55,3.73,"deep")),
      box(0,-15.1,z-.27,.36,.45,3.43,"tan"),
      oval(0,-16.15,z+4.46,3.84,.85,1.67,"iv"),oval(0,-15.39,z+4.38,3.14,.68,1.18,"deep"),
      box(0,-14.89,z+4.41,.34,.42,.97,"ash")];
  }

  const fort = [
    box(0,-38.7,2.9,22.1,21.48,3.0,"tea"),box(0,-38.7,15.8,21.8,21.22,11.1,"red"),
    box(0,-17.1,16.22,13.12,.78,10.65,"wood"),
    box(0,-38.7,26.43,22.42,21.65,.78,"iv"),box(0,-38.7,27.54,22.53,21.76,.69,"ash"),
    ...hipRoof(-38.7,28.5,22.65,21.96,11,"slate"),
    box(0,-38.7,39.13,6.25,6.1,.65,"ash"),box(0,-38.7,39.76,5.88,5.73,.46,"deep"),
    ...sides.flatMap(s => [
      box(s*5.95,-38.7,41,.51,6.18,.47,"iv"),box(0,-38.7+s*5.88,41,6.15,.51,.47,"iv"),
      ...[-4.4,0,4.4].flatMap(d => [
        box(s*5.95,-38.7+d,40.48,.47,.4,.7,"iv"),box(d,-38.7+s*5.88,40.48,.41,.47,.7,"iv")]),
      ...[-48,-29].flatMap(y => [box(s*15.6,y,35.28,1.54,1.68,4.8,"red"),
        box(s*15.6,y,40.03,1.84,1.96,.58,"tea"),box(s*15.6,y,40.62,1.18,1.28,.42,"ink")]),
      ...[11.05,21.25].flatMap(z => frontWindow(s*17.7,-17.35,z,1.85,3.07)),
      ...[11.25,21.3].flatMap(z => [-53.45,-44,-34.55,-24.95].flatMap(y => [
        box(s*21.94,y,z,.56,2.21,3.59,"iv"),box(s*22.43,y,z,.54,1.76,2.94,"deep"),
        box(s*22.78,y,z,.36,.37,2.93,"ash"),box(s*22.77,y,z,.37,1.74,.38,"ash"),
        ...sides.map(t => box(s*22.62,y+t*2.59,z,.48,.65,3.14,"ink")),
        box(s*22.68,y,z-3.19,.67,2.47,.56,"iv")
      ])),
    ]),
    ...[7.6,15.4,24.1].flatMap((z,i) => [-52,-43,-34,-25].map((y,j) =>
      box(-22.07,y+(i%2)*2,z,.34,2.4,.43,(i+j)%2 ? "tea" : "clay"))),
    box(0,-13.07,2.64,14.0,4.23,2.81,"red"),box(0,-12.79,5.68,14.18,4.71,.62,"iv"),
    ...sides.map(s => box(s*8.85,-8.84,2.2,2.1,.59,1.77,"deep")),
    // 庭から柱廊の床（z=6）まで、踏面の下も煉瓦で積む。
    ...Array.from({length: 6}, (_, i) => box(0,-3-i,i/2,5.76-i*.31,.58,i/2+.22,"red")),
    ...sides.flatMap(s => [
      rod([s*5.02,-3.64,1.58],[s*3.64,-8.83,7.18],.57,"ink"),
      rod([s*5.02,-3.64,0],[s*5.02,-3.64,1.58],.56,"ink"),
      rod([s*3.89,-7.64,4.04],[s*3.89,-7.64,5.85],.59,"ink"),
    ]),
    ...porchDoor(10.32), ...porchDoor(21.35),
    ...[11.25,21.35].flatMap(z => sides.flatMap(s => frontWindow(s*8.65,-16.92,z,1.65,2.98,false))),
    box(0,-14.23,16.1,14.15,3.91,.64,"ash"),box(0,-14.23,16.71,14.18,3.91,.52,"wood"),
    box(0,-11.42,18.61,13.38,.61,.57,"ink"),
    ...[-11.9,-9.9,-7.9,-5.9,-3.9,-1.9,.1,2.1,4.1,6.1,8.1,10.1,12.1].map(x =>
      box(x,-11.42,17.67,.48,.58,.96,"ink")),
    ...[-12.4,-4.5,4.5,12.4].flatMap(x => [box(x,-9.38,6.38,1.71,1.64,.8,"iv"),
      shaft(x,-9.38,7,19.58,1.49,1.27,"iv"),box(x,-9.38,26.47,1.74,1.68,.66,"iv")]),
    box(0,-12.83,27.22,14.68,5.63,.73,"ash"),box(0,-12.66,28.3,15.13,5.81,.61,"iv"),
    ...Array.from({length: 8}, (_, i) => {
      const width = Math.max(1.18,14.83-i*1.97);
      return [box(0,-12.77,28.84+i,width,5.52,.57,"slate"),box(0,-6.84,28.84+i,width,.67,.57,"iv")];
    }).flat(),
    ...sides.map(s => rod([s*14.83,-6.14,28.53],[0,-6.14,36.29],.85,"iv")),
    oval(0,-6.13,32.02,4.16,.78,2.23,"ash"),oval(0,-5.5,32.08,3.61,.81,1.77,"deep"),
    box(0,-5.02,32.08,.42,.33,1.47,"iv"),box(0,-4.97,32.01,2.91,.38,.39,"ash"),
    box(0,-62.1,3.1,21.9,3.85,3.12,"tea"),box(0,-62.1,5.98,22,4.09,.59,"iv"),
    ...[-19,-11.4,-3.8,3.8,11.4,19].map(x => shaft(x,-65,6.35,19.4,1.21,.94,"iv")),
    box(0,-62.1,26.31,22.21,3.99,.69,"iv"),
  ];
  const fortColors = {
    iv: ["#a39e8d", "#e4dfca", "#fff7df"], ash: ["#817c78", "#b0ab9d", "#d5cbbb"],
    red: ["#6d3734", "#a35045", "#cf755a"], tea: ["#52392e", "#795245", "#a67656"],
    clay: ["#7c4d3d", "#a46e53", "#cf9170"], tan: ["#655048", "#9a7f62", "#bc9d7b"],
    slate: ["#535a58", "#646c69", "#858783"], steel: ["#5b686c", "#7b9191", "#a9b6aa"],
    deep: ["#282f32", "#3c4441", "#5a6260"], ink: ["#202528", "#303735", "#454e47"],
    wood: ["#584b42", "#897b65", "#b1a48a"],
  };

  function shop(w, h, brick, roof, balcony = false) {
    const windows = [-w*.61,w*.61];
    return [box(0,0,.66,w+.25,8.55,.72,"tea"),box(0,-.7,h/2,w,8.4,h/2,brick),
      box(0,7.94,3.58,2.1,.7,3.4,"iv"),box(0,8.49,3.54,1.43,.56,3.03,"ink"),
      box(0,8.88,4.94,.92,.36,.81,"sun"),box(0,9.13,.32,2.45,1.29,.39,"wood"),
      ...windows.flatMap(x => [...frontWindow(x,7.69,4.56,2.48,2.55,false),
        ...frontWindow(x,7.79,h-4.27,1.8,2.38,balcony),
        box(x,8.13,3.35,1.81,.39,1.09,"tan"),box(x,8.53,3.47,1.45,.41,.84,"sun")]),
      ...Array.from({length: 4}, (_, i) =>
        box(0,11.29-i*.97,7.36+i*.64,w+.82,1.13,.58,roof)),
      ...sides.map(s => rod([s*(w-.85),11.15,0],[s*(w-.85),11.15,7.61],.57,"tea")),
      box(0,7.05,h+.15,w+.49,1.31,.56,"tea"),box(0,0,h-.7,w+.1,8.65,.75,"deep"),
      ...(balcony ? [box(0,8.75,h-8.2,w+.38,1.91,.55,"wood"),
        box(0,10.53,h-6.73,w+.31,.42,.46,"ink"),
        ...[-.8,-.6,-.4,-.2,0,.2,.4,.6,.8].map(f => box(w*f,10.53,h-7.24,.42,.4,.89,"ink")),
        box(0,7.95,h-4.02,1.46,.62,2.6,"deep"),box(w*.57,-4.88,h+.56,1.2,1.27,3,"red"),
        box(w*.57,-4.88,h+3.65,1.5,1.56,.54,"tea"),box(3.09,-10.18,3.86,3.01,.86,3.81,"wood"),
        box(3.09,-11.06,3.84,2.37,.71,3.27,"deep"),box(3.09,-11.32,.55,3.2,1.64,.62,"tea"),
        rod([-w-.58,-7.2,h-1.9],[-w-.58,-7.2,1.5],.63,"deep"),
        box(-w-.4,-3.51,6.61,.64,1.1,.93,"tea")] : hipRoof(-.6,h-.27,w+.17,8.81,4,roof)),
      ...windows.flatMap(x => rearWindow(x,-9.02,h-5.1,1.42,2.22)),
      box(-w*.39,-9.77,3.13,1.66,.74,2.91,"ink"),box(-w*.39,-10.71,.51,2.22,1.65,.57,"wood"),
      box(w+.04,-4.15,.79,.48,3.7,.63,"tea"),
      ...[-.81,-.55,-.29,0,.29,.55,.81].map(f => box(f*w,7.88,h-.95,.62,.43,.38,"tan")),
    ];
  }

  const timberAnnex = [box(0,0,5.87,5.12,7.45,5.89,"slate"),
    ...[2.6,4.43,6.26,8.1,9.94].map(z => box(0,7.48,z,5.11,.58,.35,"ash")),
    ...[2.6,4.43,6.26,8.1,9.94].map(z => box(0,-7.45,z,5.11,.55,.35,"steel")),
    box(0,7.66,2.93,2.84,.61,2.72,"wood"),box(0,8.04,2.83,1.65,.49,2.59,"deep"),
    box(0,8.21,4.71,.93,.41,.73,"sun"),...frontWindow(0,7.69,8.52,1.56,1.65,false),
    ...rearWindow(0,-7.48,8.22,1.22,1.47),box(1.55,-7.89,3.18,1.25,.61,2.68,"wood"),
    ...hipRoof(0,11.73,5.51,7.81,4,"deep")];
  const riversideInn = [box(0,0,.57,17,9.98,.61,"tea"),box(0,0,8.51,16.68,9.6,8.41,"tea"),
    ...hipRoof(0,17,17.22,10.1,8,"slate"),box(6.7,-2.1,22.5,1.51,1.62,3.26,"red"),
    ...[-11,-3.66,3.66,11].flatMap(x => frontWindow(x,9.57,12.51,1.58,2.69)),
    ...[-10,0,9].flatMap(x => rearWindow(x,-9.63,11.74,1.77,2.73)),
    ...[-5.5,3.31].flatMap(y => [box(-17.17,y,11.1,.79,2.1,2.7,"tan"),box(-18.01,y,11.1,.71,1.58,2.19,"ink"),
      box(-18.51,y,8.52,.65,2.08,.53,"wood")]),
    box(-17.74,5.15,4.36,.63,1.6,2.51,"deep"),
    box(5.5,-10.02,3.38,2.41,.76,3.19,"tan"),box(5.5,-10.97,3.33,1.91,.73,3.0,"ink"),
    box(5.5,-12.68,.66,4.68,2.92,.67,"wood"),box(5.5,-12.43,6.66,4.78,2.62,.62,"deep"),
    box(5.5,-10.95,7.18,4.68,1.47,.7,"slate"),
    ...[1.78,9.19].map(x => rod([x,-14.26,.62],[x,-14.26,6.64],.63,"wood")),
    ...[-10,0,8.45].flatMap(x => frontWindow(x,9.65,4.63,2.45,2.48,false)),
    box(13.7,9.55,3.34,2.19,.63,3.29,"iv"),box(13.7,10.03,3.28,1.59,.57,2.94,"deep"),
    box(0,12.45,6.82,16.91,3.51,.66,"deep"),box(0,12.51,.68,16.63,3.67,.61,"wood"),
    ...[-15,-5,6.24,15.5].map(x => rod([x,15.53,.55],[x,15.53,6.87],.68,"wood"))];
  const steppedGable = [box(0,0,7.51,14.6,9.16,7.51,"red"),box(0,0,15,14.58,9.36,.62,"tea"),
    ...[0,1,2,3,4,5].flatMap(i => [box(0,0,15.74+i,14.17,8.83-i*1.34,.62,"slate"),
      ...sides.map(s => box(s*14.43,0,16.01+i,1.01,9.3-i*1.27,.69,"tea"))]),
    ...[-7.48,6.6].flatMap(x => rearWindow(x,-9.17,10.53,1.68,2.48)),
    ...[-5.21,4.7].flatMap(y => [box(-14.96,y,9.84,.73,1.91,2.54,"tan"),box(-15.68,y,9.84,.66,1.44,2.18,"deep")]),
    box(-15.32,0,17.2,.96,2.28,1.58,"deep"),
    ...[-6.61,5.98].flatMap(y => [box(-15.36,y,14.38,.61,.48,1.12,"ink"),box(-15.43,y,14.38,.6,1.04,.4,"ink")]),
    box(-1.4,-9.71,3.32,2.66,.63,3.07,"wood"),box(-1.4,-10.43,3.34,2.13,.61,2.77,"deep"),
    box(-1.4,-11.36,.51,3.45,1.9,.63,"tea"),box(-1.4,-11.42,6.78,3.75,2.03,.62,"deep")];
  const cornerStore = [box(0,0,.72,13.18,8.8,.77,"wood"),box(0,0,5.14,13.02,8.66,4.98,"clay"),
    box(0,7.21,10.66,13.22,1.87,.79,"tea"),box(0,-.92,10.2,13.3,8.02,.67,"slate"),
    ...[-8.4,.22].flatMap(x => [box(x,8.71,4.31,3.02,.55,2.56,"ash"),box(x,9.1,4.28,2.61,.53,2.21,"deep"),
      box(x,9.58,3.37,2.17,.39,.8,"gold"),box(x,9.58,4.24,.44,.41,1.87,"tea")]),
    box(7.51,8.87,3.22,2.29,.81,3.31,"tan"),box(7.51,9.39,3.24,1.53,.47,2.79,"ink"),
    box(-3.2,10.62,6.58,10.05,2.34,.68,"slate"),box(-3.2,12.5,6.06,10.05,.55,.71,"deep"),
    box(0,-8.54,3.09,3.82,.55,2.66,"tea"),box(0,-8.89,3.24,3.25,.51,2.34,"ink"),
    ...[-8.36,8.2].flatMap(x => rearWindow(x,-8.58,5.28,1.59,1.97))];

  const kitchen = [box(0,0,5.11,8.45,16.6,5.13,"tea"),...hipRoof(0,10.29,8.67,16.72,5,"slate"),
    ...[-8.5,7.3].flatMap(y => [box(0,y,15,1.7,1.75,2.71,"red"),box(0,y,17.65,2,2,.54,"tea")]),
    ...[-4.1,4.1].flatMap(x => frontWindow(x,16.55,6.25,1.49,2.25,false)),
    ...[-10,-1,8.9].flatMap(y => [box(-8.37,y,6.39,.57,1.6,2.4,"clay"),box(-8.78,y,6.31,.51,1.23,1.92,"deep")]),
    box(1.52,17.2,2.72,1.68,.63,2.52,"deep"),box(0,17.4,.51,7.8,1.79,.5,"clay")];
  const cottage = [box(0,0,5.61,12,9.1,5.64,"tea"),...hipRoof(0,11.1,12.1,9.35,6,"slate"),
    ...[-7.1,7.1].flatMap(x => frontWindow(x,9.05,6.3,1.78,2.46)),
    box(0,9.23,3.58,2.47,.52,3.35,"iv"),box(0,9.72,3.56,1.71,.49,3.1,"deep"),
    box(0,11.25,7.35,9.6,2.89,.71,"iv"),box(0,11.66,.55,9.35,2.54,.59,"clay"),
    ...[-8.65,-3.24,3.24,8.65].map(x => rod([x,13.27,0],[x,13.27,7.42],.56,"iv"))];
  const woodHouse = [box(0,0,.55,10.5,11.05,.65,"tea"),box(0,0,5.25,10.1,10.62,4.98,"ash"),
    ...[2.9,4.81,6.72,8.68].map(z => box(0,10.54,z,10.09,.62,.41,"iv")),
    ...[-5.6,5.6].flatMap(x=>frontWindow(x,10.7,6.38,1.62,2.65)),
    ...[-4.95,5.42].flatMap(x => rearWindow(x,-10.63,6.11,1.52,2.17)),
    box(0,-11.71,3.13,1.64,.73,2.96,"wood"),
    box(0,10.79,3.34,1.56,.59,3.08,"deep"),box(0,11.55,.29,4.6,1.47,.43,"wood"),
    ...Array.from({length: 7}, (_, i) => box(0,0,10.31+i,10.6-i*1.45,11.25,.61,"deep")),
    box(4.39,-3.53,15,1.23,1.38,3.82,"red"),box(4.39,-3.53,18.85,1.58,1.64,.5,"tea")];
  const townhouse = [box(0,0,8.5,15.29,12.9,8.55,"red"),...hipRoof(0,17,15.69,13.35,5,"slate"),
    ...[-10.1,-3.12,4.22,11].flatMap(x => frontWindow(x,12.9,13.18,1.36,2.82)),
    ...[-9.45,-3.25,3.06].flatMap(x => frontWindow(x,13.04,4.45,2.37,2.6,false)),
    ...[-8.96,-1.3,7.88].flatMap(x => rearWindow(x,-12.92,12.2,1.75,2.72)),
    box(2.41,-13.37,3.84,2.63,.81,3.46,"tan"),box(2.41,-14.24,3.84,2.08,.74,3.24,"deep"),
    box(2.41,-15.15,.62,3.15,2.78,.64,"tea"),box(2.41,-14.81,7.33,3.63,2.6,.61,"slate"),
    box(10.41,13.09,4.04,2.49,.6,3.68,"tan"),box(10.41,13.74,3.87,1.59,.47,3.41,"ink"),
    box(0,14.36,8.77,15.66,2.26,.67,"wood"),box(0,16.23,10.31,15.71,.49,.45,"ink"),
    ...[-13.7,-11.4,-9.1,-6.8,-4.5,-2.2,0,2.2,4.5,6.8,9.1,11.4,13.7].map(x => box(x,16.23,9.85,.4,.45,.86,"ink"))];
  const oak = [shaft(0,0,0,12,1.55,.95,"tea"),rod([0,0,5],[-5.4,1.6,13.7],1.25,"wood"),
    rod([0,0,6],[6,-2.6,13.2],1.19,"wood"),oval(-5.1,1.72,13.1,5.65,4.73,4.48,"moss"),
    oval(4.6,-3,14.7,6.44,5.6,4.55,"moss"),oval(-.5,1.08,18.1,7.95,6.46,4.83,"moss"),
    oval(-3.4,2.93,18.94,3.97,3.03,3.11,"lime"),oval(5.47,1.82,17.87,4.47,3.94,3.07,"moss")];
  const myrtle = [shaft(0,0,0,9,1,.51,"wood"),rod([0,0,3],[-3,1.45,9],.67,"tea"),
    rod([0,0,3],[3.55,-1.68,10],.67,"wood"),
    ...[[-3.3,1.57,9.43],[2.8,-2.1,10.05],[-.35,1.6,12.15],[3.31,1.65,10.2]].flatMap(([x,y,z],i) => [
      oval(x,y,z,3.35,3.15,2.68,"moss"),oval(x-.51,y+.38,z+1.51,2.13,1.73,1.24,i%2 ? "berry" : "pink")])];
  const hedge = [oval(-1.93,0,1.17,2.82,2.06,1.65,"moss"),oval(1.92,.19,1.19,2.85,1.95,1.62,"moss"),
    oval(.41,-.48,1.98,2.87,1.53,.95,"lime")];
  const flowers = [oval(0,0,1.5,3.55,2.31,1.37,"moss"),
    ...[[-1.6,.45],[1.74,1.1],[.08,-1.04]].map(([x,y],i) => oval(x,y,2.85,1.1,.94,.88,i===1 ? "iv" : "pink"))];
  const fence = [box(0,0,.64,12.05,1.8,.72,"red"),box(0,0,6.72,12.05,.71,.55,"ink"),
    box(0,0,2.24,12.05,.59,.52,"ink"),box(0,0,4.2,1.25,1.24,3.58,"deep"),
    oval(0,0,7.8,1.43,1.39,.96,"deep"),
    ...[-10,-7,-4,4,7,10].map(x => box(x,0,4.24,.55,.7,2.39,"ink"))];
  const gardenWall = [box(0,0,2,13.3,2.08,2.13,"tea"),box(0,0,4.22,13.42,2.42,.55,"clay"),
    ...[-10.5,-4,2.8,9.2].map(x => box(x,2.14,2.13,.37,.42,1.14,"wood"))];
  const planks = Array.from({length: 9}, (_, i) => box(-15+i*3.75,0,.15,1.72,22.4,.31,i%4===0 ? "tea" : "wood"));
  const dock = [box(0,1,3.87,5.8,22.7,.85,"wood"),box(0,22,3.91,15.52,5.85,.83,"wood"),
    ...[-15.1,-8.5,0,8.5,15.1].map(x => box(x,22,4.8,.48,5.76,.37,"tan")),
    ...[-18,-9,0,9,17].map(y => box(0,y,4.76,5.76,.44,.33,"tan")),
    ...sides.flatMap(s => [box(s*13.4,24,3.5,.92,.93,3.77,"tea"),box(s*5.31,10,2.61,.74,.76,2.8,"wood"),
      box(s*5.25,-12,3.34,.72,.75,3.42,"tea")])];
  const bench = [box(0,0,1.7,3.95,1.32,.59,"wood"),box(0,-.97,3.22,4.04,.53,.91,"tan"),
    ...[-2.63,2.63].map(x => box(x,-.3,.76,.52,.86,.87,"deep"))];
  const lamp = [shaft(0,0,0,9,1.6,.52,"deep"),box(0,0,10.31,1.22,1.16,1.42,"gold"),
    box(0,0,11.81,1.43,1.39,.57,"ink"),oval(0,0,12.63,.58,.58,.69,"deep")];
  const arbor = [box(0,0,.49,6,4.32,.53,"tan"),
    ...sides.flatMap(x => sides.map(y => rod([x*5.34,y*3.6,.55],[x*5.34,y*3.6,6.28],.63,"wood"))),
    ...[-4.9,-2.45,0,2.45,4.9].map(x => rod([x,-4.31,6.4],[x,4.31,6.4],.59,"iv")),
    box(-2.84,0,6.73,3.09,4.1,.72,"moss"),oval(-4.44,-2.3,6.12,2.57,2.09,1.39,"lime")];

  const rim = [[-680,-284],[-410,-263],[-135,-278],[50,-283],[190,-274],[294,-281],[417,-304],
    [527,-294],[650,-279],[720,-268],[847,-287],[956,-311],[1129,-318],[1680,-326]];
  const shelf = [[-680,-337],[-410,-322],[-135,-328],[56,-341],[183,-325],[295,-337],[419,-356],
    [528,-346],[650,-329],[735,-323],[863,-334],[967,-361],[1152,-372],[1680,-390]];
  const bluffFoot = [[-680,-392],[-410,-381],[-126,-385],[50,-373],[181,-365],[291,-385],[415,-393],
    [530,-392],[652,-378],[744,-366],[855,-380],[971,-398],[1152,-407],[1680,-429]];
  const shore = [[-680,-585],[-395,-601],[-105,-584],[63,-559],[193,-544],[293,-546],[412,-553],
    [505,-552],[596,-569],[697,-572],[809,-555],[952,-535],[1148,-558],[1425,-600],[1680,-634]];
  const westOf = path => [...path,[path.at(-1)[0],-1290],[path[0][0],-1290]];
  const offset = (path, distance) => path.map(([u,v]) => [u,v+distance]);
  const broadway = [[-280,-202],[-96,-211],[64,-210],[179,-210],[323,-215],[469,-221],
    [598,-217],[722,-217],[856,-228],[1012,-251],[1430,-261]];
  const walk = [[-220,-251],[-62,-248],[102,-250],[241,-251],[370,-264],[510,-263],
    [636,-244],[714,-241],[843,-252],[976,-280],[1260,-282]];
  const southRail = [[32,-267],[156,-269],[270,-270],[377,-282],[507,-282],[618,-267],[665,-262]];
  const northRail = [[740,-261],[844,-274],[957,-296],[1078,-296],[1260,-304]];
  const boardwalk = [[225,-485],[289,-492],[384,-494],[474,-488],[552,-500],[631,-507],[684,-510]];
  const silver = [[735,-219,grade],[710,-243,grade],[681,-274,33],[656,-309,28],
    [638,-341,20],[620,-367,13.5],[607,-397,landing],[625,-438,landing],[658,-471,landing],[665,-501,landing]];
  const slope = silver.slice(1).map((point, i) =>
    line("silverPaving", [silver[i],point],20,(silver[i][2]+point[2])/2,7));
  const canal = [[-245,328],[-22,326],[167,332],[359,348],[560,349],[736,357],[924,363],[1280,350],[1670,353]];
  const orleans = [[157,-211],[150,-127],[149,0],[151,148],[156,331],[161,484],[162,599]];
  const stateStreet = [[723,0],[746,84],[768,199],[776,357],[782,479],[794,622]];
  const upperStreet = [[-269,599],[-44,596],[162,599],[328,583],[538,590],[794,622],[1083,607],[1390,588]];
  const upperAlleys = [[[377,350],[382,444],[387,518],[389,586]],
    [[621,351],[622,463],[611,520],[606,599]],[[978,359],[970,461],[983,565],[989,611]],
    [[-98,482],[161,484],[248,485],[382,444]],[[388,485],[493,496],[622,463],[735,471],[783,482]],
    [[782,479],[893,491],[966,464],[1049,485],[1162,486]]];
  const approach = [[gate-9,0],[145,0],[190,11],[295,18],[415,19],[563,4],[714,1],[820,-1],[952,0]];
  const landingWalk = [[480,-484],[481,-513],[480,-540],[481,-559]];
  const bankLots = [[207,-389],[285,-393],[388,-385],[485,-385],[539,-392],[601,-389],[653,-402],
    [695,-447],[689,-538],[596,-546],[490,-532],[378,-529],[247,-530],[205,-504]];
  const flowerBeds = [[-28,101],[14,123],[98,263],[231,271],[325,259],[397,251],[462,262],
    [512,267],[613,263],[683,276],[874,272],[917,264]];
  const trees = [[69,-310,1.25,21],[140,-298,1.21,18],[226,-320,1.06,27],[311,-328,1.16,36],
    [372,-328,1.05,28],[494,-329,1.1,63],[542,-320,1.15,17],[585,-318,1.03,23],
    [725,-303,1.13,14],[784,-330,1.27,51],[865,-340,1.23,75],[957,-353,1.19,46],[1045,-327,1.35,74],
    [-131,133,1.35,3],[-45,168,1.25,31],[-22,261,1.32,14],[28,445,1.45,57],[113,440,1.54,27],
    [204,285,1.34,66],[250,446,1.45,27],[309,487,1.44,37],[412,472,1.45,64],[454,281,1.29,67],
    [517,535,1.55,32],[567,290,1.16,74],[666,491,1.49,50],[693,531,1.4,67],[741,291,1.25,21],
    [826,458,1.47,23],[880,493,1.45,51],[959,516,1.52,75],[1012,291,1.35,12],[1093,417,1.42,76]];

  const rippleTracks = [
    [242,-565,13],[290,-609,11],[341,-575,13],[399,-615,15],[454,-563,12],[498,-602,16],
    [554,-590,13],[607,-620,18],[662,-598,14],[725,-616,16],[782,-575,15],[850,-619,17],
    [899,-570,14],[954,-608,15],[1010,-566,16],[1071,-615,13],[1115,-596,18],
    [378,-676,17],[455,-704,19],[520,-651,22],[579,-741,16],[648,-708,20],[701,-682,21],
    [770,-731,21],[815,-660,20],[885,-735,22],[945,-704,18],[998,-669,15],
    [555,-855,21],[642,-810,19],[709,-846,22],[777,-786,16],[873,-841,19],[1005,-812,17],
  ];

  function riverRipples(field) {
    const rgb = Number.parseInt(waterColor.slice(1),16);
    const red = rgb>>>16, green = (rgb>>>8)&255, blue = rgb&255;
    let cache;
    return (ctx, scene, seconds) => {
      if (seconds === null) return;
      const {width, height, scale, middle} = scene;
      if (cache?.scene !== scene) {
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const bare = canvas.getContext("2d", {willReadFrequently: true});
        // 既に作った地形の同じ画角を使い、景物が覆った画素を除く。
        field.paintTerrain(bare,scene);
        const terrain = new Uint32Array(bare.getImageData(0,0,width,height).data.buffer);
        const scenery = new Uint32Array(ctx.getImageData(0,0,width,height).data.buffer);
        const open = new Uint8Array(terrain.length);
        for (let i = 0; i < open.length; i++) {
          const color = terrain[i], b = color>>>16 & 255;
          open[i] = color === scenery[i] && b > 0 &&
            Math.abs((color&255)*blue-b*red)<=(blue+red)/2 &&
            Math.abs((color>>>8&255)*blue-b*green)<=(blue+green)/2;
        }
        const tracks = rippleTracks.map(([u,v,length]) => {
          const [x,y] = site([u,v]);
          return [width/2+x*scale,middle+(y*pitch+grade-water)*scale,length*scale];
        });
        cache = {scene, open, tracks};
      }
      ctx.save();
      ctx.fillStyle = "#aac4c5";
      cache.tracks.forEach(([x,y,length],i) => {
        const phase = (seconds*.21+i*.37)%1;
        const drift = (phase-.5)*20*scale;
        const span = Math.ceil(length*(.52+phase*.48));
        ctx.globalAlpha = .44*Math.sin(Math.PI*phase);
        for (let j = -span; j <= span; j++) {
          const px = Math.floor(x+sin*drift+j), py = Math.floor(y-cos*pitch*drift-j*cos*pitch/sin);
          if (px>=0 && px<width && py>=0 && py<height && cache.open[py*width+px]) ctx.fillRect(px,py,1,1);
        }
      });
      ctx.restore();
    };
  }

  registerRegionalField({
    country: "usa", id: 28, key: "mississippi", place: "ミシシッピ州", name: "ナチェズのロザリー邸と川岸",
    site: "ミシシッピ州ナチェズ、ロザリー邸・歴史地区アンダー・ザ・ヒル",
    landmark: "ロザリー邸の北正玄関",
    description: "ナチェズのロザリー邸はミシシッピ川を見下ろす崖の上に立つ。赤煉瓦の館の北玄関では、白い四本柱が楕円窓の付いた破風を支える。北東から眺めると、手前にキャナル通りの庭と家並み、邸宅の向こうにブロードウェイ通りと崖沿いの遊歩道が見える。西へ曲がるシルバー通りの先には、川を向く煉瓦の店と板敷きの歩道、船着き場が並ぶ。邸宅から川までの距離と崖の高さを一画面に収めた。",
    sources: [
      ["Visit Natchez・市街と遊歩道の地図", "https://visitnatchez.org/wp-content/uploads/Downtown-Walking-Driving-Map-2025.pdf#page=2"],
      ["米国立公園局・ロザリー邸の正面と敷地図", "https://npgallery.nps.gov/GetAsset/6c3db9b1-bb4d-4085-9e01-63848bf3f33e#page=13"],
      ["米国立公園局・ブロードウェイ通りとキャナル通りの敷地図", "https://npgallery.nps.gov/GetAsset/6c3db9b1-bb4d-4085-9e01-63848bf3f33e#page=14"],
      ["州公文書館・邸宅の正面と航空写真", "https://mshistorynow.mdah.ms.gov/issue/the-architecture-of-rosalie"],
      ["米国立公園局・崖上から川岸へ下りる道", "https://home.nps.gov/thingstodo/natchez-civil-war-sites-driving-tour.htm"],
      ["州観光局・崖上の歩道と川岸の店", "https://visitmississippi.org/experiences/eat-stay-play-natchez/"],
      ["Visit Natchez・アンダー・ザ・ヒルのサルーン", "https://visitnatchez.org/listing/under-the-hill-saloon/"],
      ["州公文書館・シルバー通りの商店と煉瓦の側壁", "https://www.apps.mdah.ms.gov/nom/dist/55.pdf#page=22"],
      ["米国立公園局・上町のウィリアム・ジョンソン邸", "https://www.nps.gov/natc/learn/historyculture/places.htm"],
      ["州地質調査所・崖と河岸段丘の地質図", "https://www.mdeq.ms.gov/wp-content/uploads/2022/12/OF_336_Natchez_31091E4.pdf"],
    ],
    fort, fortScale: 1.92,
    build(art, kit) {
      const field = buildJapanField(art,kit,this);
      const volume = kit.renderer.sculpt(fort.join(";"),1,1,{radius:71,height:48});
      const canvas = document.createElement("canvas"), pixelColors = [0];
      for (const [material, tones] of Object.entries(fortColors)) {
        const top = Math.max(...kit.renderer.sculpt(box(0,0,1,2,2,1,material)).data);
        tones.forEach((hex,i) => {
          const rgb = Number.parseInt(hex.slice(1),16);
          pixelColors[top-2+i] = (0xff000000 | ((rgb&255)<<16) | (rgb&0xff00) | (rgb>>>16))>>>0;
        });
      }
      kit.renderer.drawStack(canvas,{...volume,pixelColors},heading);
      field.drawEnemyFort = (ctx,x,y,scale) => {
        const size = scale*this.fortScale;
        ctx.drawImage(canvas,Math.round(x-volume.frameHalf*size),Math.round(y-volume.floor*size),
          Math.round(canvas.width*size),Math.round(canvas.height*size));
      };
      field.hasMotion = true;
      field.paintMotion = riverRipples(field);
      return field;
    },
    terrain: {
      type: "park", base: "land", path: "stone", horizon: -785,
      walkableMaterials: ["ground","upperLawn","gardenGrass","gardenPaving","brickPaving","townPaving","curbPaving","silverPaving"],
      colors: {
        sky: "#a3b1b2", haze: "#7d9490", ground: "#8a9a61", upperLawn: "#a0a96a",
        gardenGrass: "#83995b", woodland: "#5d7752", planting: "#69794d",
        rock: "#856247", loessCliff: "#a5855c", slopeGround: "#6f784c", toeCliff: "#927553",
        bankGrass: "#7d865a", bankYard: "#a28e6d", shoreSand: "#a69879", riverWater: waterColor,
        townPaving: "#8d8274", curbPaving: "#b9ac90", brickPaving: "#ae8a70", gardenPaving: "#c0ad8f",
        silverPaving: "#9c8e7a", timberYard: "#a0876e", yardPaving: "#aaa08a",
      },
      features: [
        area("woodland", [[-420,569],[-120,576],[117,540],[337,548],[514,541],[704,569],[906,556],
          [1100,548],[1435,557],[1640,695],[1680,1100],[-550,1048]],grade,27),
        area("upperLawn", [[-155,-138],[76,-156],[223,-137],[406,-145],[568,-137],[746,-149],[981,-122],
          [1101,-47],[1070,110],[925,167],[754,186],[574,177],[383,193],[213,176],[60,162],[-133,144]],grade,18),
        area("gardenGrass", [[-193,-118],[-164,-197],[-61,-205],[36,-199],[74,-162],[52,-87],[-60,-73]],grade,14),
        area("gardenGrass", [[-195,49],[-150,197],[-35,218],[95,198],[164,159],[141,116],[68,94],[-73,79]],grade,14),
        area("gardenGrass", [[170,203],[314,201],[356,281],[341,320],[175,319]],grade,9),
        area("gardenGrass", [[381,226],[485,216],[605,217],[712,237],[716,326],[379,324]],grade,12),
        area("gardenGrass", [[802,213],[934,221],[1026,243],[1045,330],[811,330]],grade,13),
        area("gardenGrass", [[-123,373],[132,377],[145,454],[81,475],[-107,466]],grade,9),
        area("gardenGrass", [[186,377],[358,383],[361,453],[231,470],[177,453]],grade,11),
        area("gardenGrass", [[397,382],[596,382],[602,452],[519,476],[403,466]],grade,11),
        area("gardenGrass", [[644,384],[759,385],[765,461],[660,487],[643,459]],grade,12),
        area("gardenGrass", [[819,390],[938,389],[1050,399],[1064,501],[842,507]],grade,13),
        area("loessCliff",westOf(rim),24.5,31),
        area("slopeGround",westOf(shelf),14,24),
        area("toeCliff",westOf(bluffFoot),landing,12),
        area("bankGrass",westOf(offset(bluffFoot,-16)),landing,13),
        area("bankYard",bankLots,landing,6),
        area("shoreSand",westOf(offset(shore,19)),3.5,14),
        area("riverWater",westOf(shore),water,6),
        line("curbPaving",upperStreet,23), line("townPaving",upperStreet,15),
        ...upperAlleys.map(path => line("yardPaving",path,10)),
        line("curbPaving",canal,30), line("townPaving",canal,20),
        line("curbPaving",orleans,20), line("townPaving",orleans,13),
        line("curbPaving",stateStreet,18), line("townPaving",stateStreet,12),
        ...[[51,371,412],[132,287,305],[231,309,326],[312,310,327],[431,372,411],
          [526,319,340],[605,295,330],[704,318,343],[854,338,357],[923,387,415],[996,332,350]].map(([u,v0,v1]) =>
          line("gardenPaving",[[u,v0],[u,v1]],6)),
        line("brickPaving",[[395,313],[394,240],[473,234],[550,232],[641,238],[680,267],[680,323],[549,319],[395,313]],8),
        line("gardenPaving",[[492,233],[493,270],[552,281],[630,280],[680,267]],7),
        line("gardenPaving",[[459,314],[464,282],[493,270]],7),
        line("gardenPaving",[[201,313],[199,249],[240,236],[280,247],[287,284],[310,304]],7),
        line("curbPaving",broadway,21), line("townPaving",broadway,13),
        line("brickPaving",walk,18), line("gardenPaving",walk,13),
        line("brickPaving",[[-117,74],[-54,121],[11,126],[70,121],[112,99],[144,58],[149,0],
          [141,-56],[115,-99],[59,-125],[8,-121],[-66,-103]],10),
        line("yardPaving",[[-121,-209],[-94,-175],[-58,-153],[-30,-81],[-21,-33]],9),
        line("gardenPaving",approach,13),
        line("gardenPaving",[[305,18],[326,86],[348,151],[367,203],[394,241]],10),
        line("gardenPaving",[[550,6],[566,66],[594,128],[635,165],[657,206],[680,267]],9),
        line("gardenPaving",[[444,16],[465,-46],[498,-99],[527,-144],[568,-186],[600,-221],[636,-244]],10),
        area("brickPaving",[[gate-7,-33],[117,-35],[147,-27],[163,-13],[163,14],[143,32],[108,39],[gate-9,35]],grade,4),
        line("yardPaving",[[278,-401],[405,-398],[515,-406],[601,-400],[608,-397]],9,landing,5),
        line("timberYard",boardwalk,23,landing,3),
        ...slope,
        line("silverPaving",[[181,-466],[251,-468],[383,-470],[480,-470],[570,-477],[658,-481],[743,-474],[935,-461]],12,landing,4),
        line("shoreSand",[[482,-401],[481,-439],[480,-484]],13,landing,4),
        line("shoreSand",landingWalk,13,3.5,6),
      ],
    },
    props: [
      prop("ロザリー邸の南西にある旧台所",kitchen,[[-35,-164,1.43,heading-7]]),
      run("旧台所と煉瓦の中庭",gardenWall,26,[[[-96,-183],[-70,-186],[-34,-186],[-13,-181]],
        [[-87,-159],[-61,-126],[-45,-103]],[[1,-189],[26,-187],[47,-183]]]),
      run("邸宅東側の庭を囲う煉瓦塀",gardenWall,26,[[[-114,158],[-91,198],[-22,195],[50,196]],
        [[62,227],[105,229],[139,222]],[[176,307],[175,271],[193,240]]]),
      prop("庭の刈り込みと花壇",hedge,flowerBeds.map(([u,v],i) => [u,v,1.15,heading+i*16])),
      prop("庭と崖上花壇の花",flowers,[[14,123,1.2,32],[89,260,1.24,40],[111,262,1.13,29],[180,229,1.21,24],
        [218,269,1.24,65],[231,275,1.21,73],[253,275,1.31,18],[266,275,1.18,52],[336,278,1.18,62],
        [435,254,1.28,49],[463,263,1.27,57],[493,275,1.18,31],[524,266,1.32,47],[548,272,1.17,63],
        [578,273,1.23,27],[601,269,1.23,28],[619,263,1.17,41],[636,263,1.31,62],[691,285,1.1,75],
        [833,236,1.23,26],[853,243,1.31,46],[874,268,1.26,61],[896,273,1.18,66],
        [157,-250,1.1,52],[271,-249,1.12,67],[351,-259,1.2,62],[533,-249,1.14,39]]),
      prop("上町の庭の蔓棚",arbor,[[274,245,1.68,eastFacing],[485,293,1.69,eastFacing],
        [634,295,1.61,eastFacing],[892,259,1.57,eastFacing]]),
      prop("キャナル通りの柱廊付きの家",cottage,[[129,286,1.69,eastFacing],[309,305,1.92,eastFacing],
        [866,309,1.85,eastFacing],[946,409,1.8,westFacing]]),
      prop("切妻屋根と下見板の家",woodHouse,[[55,411,1.8,westFacing],[229,309,1.68,eastFacing],
        [432,408,1.85,westFacing],[603,294,1.72,eastFacing],[723,427,1.86,westFacing],
        [812,441,1.56,westFacing],[986,313,1.64,eastFacing]]),
      prop("上町の間口の狭い寄棟商家",shop(10.7,14.5,"tea","deep"),[[265,409,1.71,westFacing],
        [490,414,1.79,westFacing],[702,312,1.81,eastFacing],[1039,410,1.69,westFacing]]),
      prop("上町の煉瓦商家と鉄の二階回廊",townhouse,[[530,306,1.93,eastFacing],[579,408,1.84,westFacing],
        [854,413,1.76,westFacing]]),
      run("上町の区画を囲う煉瓦塀",gardenWall,26,[[[183,382],[185,447],[212,453],[241,455]],
        [[267,436],[317,437],[318,406]],[[361,381],[361,434],[371,454]],
        [[405,422],[410,450],[470,459],[483,453]],[[528,432],[526,453],[582,460],[603,458]],
        [[645,399],[650,452],[676,456],[720,457]],[[831,431],[838,473],[888,477],[903,449]],
        [[928,453],[960,454],[968,437]],[[998,424],[1002,463],[1080,474]],
        [[383,310],[380,262],[393,245],[443,238]],[[520,240],[566,240],[608,239]],[[672,290],[676,322]]]),
      run("崖上の遊歩道の煉瓦縁と黒い鉄柵",fence,24,[southRail,northRail]),
      prop("崖上と中腹の広葉樹",oak,trees),
      prop("桃色のサルスベリ",myrtle,[[58,-249,1.24,37],[182,-251,1.22,46],[232,-248,1.21,43],
        [400,-259,1.22,68],[551,-251,1.21,44],[820,-246,1.3,26],[942,-267,1.34,52],
        [115,248,1.24,63],[235,255,1.27,51],[374,260,1.21,45],[612,286,1.29,37],[871,240,1.28,34]]),
      prop("遊歩道の腰掛け",bench,[[97,-249,1.26,41],[331,-270,1.31,42],[481,-269,1.27,42],
        [925,-267,1.25,41],[230,254,1.25,41],[513,250,1.27,41],[656,287,1.22,41]]),
      prop("崖上の街灯",lamp,[[80,-260,1.09,42],[283,-260,1.13,42],[520,-271,1.12,42],[755,-251,1.12,41]]),
      prop("川岸の商店と段形切妻",steppedGable,[[291,-435,1.94,westFacing]]),
      prop("川岸の商店と深い寄棟屋根",riversideInn,[[417,-437,1.98,westFacing]]),
      prop("川岸の板張りの細い店",timberAnnex,[[337,-434,1.67,westFacing-2]]),
      prop("アンダー・ザ・ヒル・サルーンの鉄のバルコニー",shop(14,19.4,"red","slate",true),
        [[367,-434,2.02,westFacing]]),
      prop("川岸の商店と低い庇",cornerStore,[[529,-432,1.79,westFacing],[625,-450,1.75,westFacing-6]]),
      prop("シルバー通りの赤煉瓦と小ぶりの寄棟屋根",shop(11.7,16.5,"tea","slate"),[[569,-440,1.93,westFacing+2]]),
      run("川岸の店から続く板敷きの歩道",planks,33.75,[boardwalk],true),
      prop("川岸の係留桟橋",dock,[[481,-565,1.23,westFacing]]),
    ],
  });
})();
