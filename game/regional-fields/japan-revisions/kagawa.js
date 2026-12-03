"use strict";

registerJapanFieldRevision("kagawa", base => {
  // 中庭を囲む回廊の中心線。東の入口から北西の展示室、南西の展望部へ回る。
  // 横、奥行き、床高、屋根の半幅、軒から棟までの高さ。
  const outline = [
    [0, 20, 0, 4.4, 1.3], [10, 22, .8, 4.8, 2.3], [21, 18, 2, 5.8, 2.8],
    [20, 10, 2.5, 5.3, 2.2], [12, 3, 3, 4, 1.4], [13, -3, 3.5, 3.9, 1.8],
    [24, -10, 4, 4.9, 2.4], [28, -17, 4.5, 6.1, 2.8], [20, -24, 5, 6.1, 2.7],
    [10, -22, 4.8, 4.4, 2.1], [3, -16, 4, 4.2, 1.6], [-4, -16, 3.5, 4.2, 1.8],
    [-15, -21, 3.2, 5.1, 2.7], [-26, -19, 3.2, 5.7, 2.5], [-29, -11, 2.6, 5, 2],
    [-24, -5, 2, 4.3, 1.6], [-17, 1, 1.5, 4.1, 1.5], [-22, 10, 1, 4.8, 2.2],
    [-20, 17, .8, 5, 2.4], [-10, 21, 0, 4.5, 1.6],
  ];
  const stations = outline.flatMap((_, index) => {
    const [previous, start, end, next] = [-1, 0, 1, 2].map(offset =>
      outline[(index + offset + outline.length) % outline.length]);
    const steps = Math.ceil(Math.hypot(end[0] - start[0], end[1] - start[1]) / 2.5);
    return Array.from({length: steps}, (_, step) => {
      const t = step / steps;
      return start.map((value, axis) => {
        const a = previous[axis], b = end[axis], c = next[axis];
        return value + .5 * t * ((b - a) + t * ((2*a - 5*value + 4*b - c) + t * (3*value - 3*b + c - a)));
      });
    });
  });
  const sections = stations.map(([x, y, floor, halfWidth, rise], index) => {
    const previous = stations[(index + stations.length - 1) % stations.length];
    const next = stations[(index + 1) % stations.length];
    const dx = next[0] - previous[0], dy = next[1] - previous[1];
    const length = Math.hypot(dx, dy);
    return {x, y, floor, halfWidth, rise, nx: -dy / length, ny: dx / length};
  });
  const gallery = [];
  const eaves = 6.9;
  const roofWidth = section => section.halfWidth * .88;
  const point = (section, across, height) => [
    section.x + section.nx * across,
    section.y + section.ny * across,
    Math.max(0, section.floor + height),
  ];
  function rod(start, end, radius, material) {
    gallery.push(`l ${[...start, ...end].map(value => value.toFixed(2)).join(" ")} ${radius} ${material}`);
  }
  sections.forEach((start, index) => {
    const end = sections[(index + 1) % sections.length];
    for (let band = -2; band <= 2; band++) {
      rod(point(start, (roofWidth(start) - 1) * band / 2, -.6),
        point(end, (roofWidth(end) - 1) * band / 2, -.6), 1.15, "ash");
    }
    for (let band = -5; band <= 5; band++) {
      const across = band / 5, fold = 1 - Math.abs(across);
      const material = (index + Math.abs(band) * 3) % 9 < 2 ? "ash" : "steel";
      rod(point(start, roofWidth(start) * across, eaves + fold * start.rise),
        point(end, roofWidth(end) * across, eaves + fold * end.rise), 1.06, material);
    }
    for (const side of [-1, 1]) {
      const a = (roofWidth(start) - .7) * side, b = (roofWidth(end) - .7) * side;
      rod(point(start, roofWidth(start) * side, eaves - .9),
        point(end, roofWidth(end) * side, eaves - .9), .84, "slate");
      const entrance = side > 0 && Math.abs((start.x + end.x) / 2) < 4.7 && start.y + end.y > 35;
      if (entrance) continue;
      const panorama = start.x + end.x > 43 && start.y + end.y < -30;
      for (let row = 1; row <= 6; row++) {
        const glass = row < 2 || (index % 7 < 2 && row > 3) ? "steel" : "ice";
        rod(point(start, a, row), point(end, b, row), .86, panorama ? "ash" : glass);
      }
      if (index % 2 === 0 && !panorama) {
        rod(point(start, a, 0), point(start, a, eaves - .7), .66, "steel");
      }
      if (index % 5 === 0 && start.floor > 1.5) {
        const [x, y] = point(start, a, 0);
        rod([x, y, 0], point(start, a, 0), .86, "steel");
      }
    }
  });

  const threshold = 27, fortScale = 2.16;
  gallery.push(
    "b 0 26 0 5.5 2 .45 0 ash", `l -5 ${threshold} 0 5 ${threshold} 0 .68 steel`,
    "b 0 21.9 3 4.5 .85 3 .2 deep", "b 0 22.7 3.2 3.7 .55 2.6 .2 steel",
    "l 0 23 0 0 23 6 .57 slate", "a 4.8 23.8 0 4.8 23.8 6.5 .85 slate", "b 0 23.8 6.5 5 .7 .65 0 slate",
    "b -28.5 -22.5 3.1 6.5 5.4 .8 1.5 ash", "l -34 -18.5 6.1 -34 -23 6.1 .7 slate",
    "l -34 -23 6.1 -29 -27 6.1 .7 slate", "l -29 -27 6.1 -23 -27 6.1 .7 steel",
    "l -34 -18.5 3.1 -34 -18.5 6.1 .72 steel", "l -34 -23 3.1 -34 -23 6.1 .72 steel",
    "l -29 -27 3.1 -29 -27 6.1 .72 steel", "l -23 -27 3.1 -23 -27 6.1 .72 steel",
    "l -33 -21 0 -33 -21 3.2 .86 steel", "l -26 -26 0 -26 -26 3.2 .86 steel",
    "l -12 1 0 -5 3 0 .85 tan", "l -5 3 0 6 2 0 .85 tan", "l 6 2 0 12 -1 0 .85 tan",
  );

  const relocated = new Map([
    ["-3,-270", [-3, -288]], ["72,-190", [76, -209]],
    ["-147,-395", [-59, -368]], ["170,482", [147, 542]],
    ["169,521", [170, 593]], ["247,515", [281, 609]],
    ["-389,-162", [-456, -79]], ["-347,-151", [-432, -46]], ["-315,-128", [-397, -26]],
    ["-266,-153", [-390, 0]], ["-243,-138", [-359, 5]],
    ["-142,102", [-181, 151]], ["-124,118", [-168, 173]], ["-102,112", [-149, 170]],
    ["-73,110", [-140, 192]], ["-52,126", [-109, 196]],
    ["69,-59", [158, -169]], ["93,-73", [176, -176]], ["112,-63", [179, -146]],
    ["138,-37", [214, -131]], ["156,-22", [224, -107]],
  ]);
  const props = base.props.map(prop => prop.at ? {...prop, at: prop.at.map(placement => {
    const [x, y, ...style] = placement;
    const position = relocated.get(`${x},${y}`);
    return position ? [...position, ...style] : placement;
  })} : prop);

  return withJapanFortEntrance({
    ...base,
    description: "屋嶋城の石垣を回る道が、屋島寺の朱塗りの本堂や木立へ続く。台地の縁には瀬戸内の島々を望む茶屋と展望所がある。敵拠点は庵治石の屋根とガラス回廊が中庭を囲むやしまーる。",
    sources: [...base.sources, ["SUO・やしまーるの外観と空撮", "https://suosuo.jp/works/yashimaru/"]],
    fort: gallery, fortScale, props,
  }, threshold * fortScale);
});
