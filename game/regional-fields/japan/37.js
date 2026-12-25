"use strict";

(() => {
  const gallery = ["t 0 -2 0 2 28 27 .85 ash", "t 0 -3 2 1 15 14 .78 moss"];
    const sections = 72;
    for (let section = 0; section < sections; section++) {
      const angle = section * 2 * Math.PI / sections;
      const dx = Math.cos(angle), dy = Math.sin(angle);
      const bend = 1 + .22 * Math.cos(3 * (angle - Math.PI / 2)) + .052 * Math.cos(2 * angle - .45);
      const x = 21 * bend * dx, y = 17 * bend * dy - 3;
      const floor = 3 + 2.4 * (1 - dy);
      const roof = 18 + 4.5 * Math.cos(angle + .7) + 3.5 * Math.sin(2 * angle - .7);
      const height = (roof - floor) / 2;
      gallery.push(
        `b ${x} ${y} ${floor - 1} 4.4 4.4 ${floor - 1} .9 ash`,
        `l ${x - 5.6 * dx} ${y - 5.6 * dy} ${roof - 1} ${x + 5.6 * dx} ${y + 5.6 * dy} ${roof + 1} 1.7 ${section % 4 === 0 ? "ash" : "steel"}`,
      );
      for (const edge of [-1, 1]) {
        const px = x + 4.2 * dx * edge, py = y + 4.2 * dy * edge;
        const material = section % 3 === 0 ? "steel" : section % 3 === 1 ? "sky" : "ice";
        gallery.push(`b ${px} ${py} ${floor + height} 1.6 1.6 ${height} .45 ${material}`);
        if (section % 4 === 0) gallery.push(`l ${px} ${py} ${floor} ${px} ${py} ${roof} .85 deep`);
      }
    }
    gallery.push(
      "b 0 22 8 4 .9 5 .6 deep", "b -1.6 23 8 1.2 .8 3.7 .4 ice", "b 1.6 23 8 1.2 .8 3.7 .4 sky",
      "b 0 23 2.6 5 3 1.5 .5 ash", "b 0 26 1 5 2.8 1 .5 steel",
      "e -8 -1 3 4 4 2 moss", "e 7 -7 3 4.7 3.8 2 lime", "b -1 4 3 6 2 1 .8 tan",
    );

    const walls = ["b 0 -1 2 20 9 2 1 slate", "b 0 -2 5 5 5 2 .8 tan"];
    for (const side of [-1, 1]) {
      walls.push(`b ${side * 13} -1 7 7 9 6 1 slate`, `b ${side * 13} -2 14 7 7 3 1 moss`);
      walls.push(`b ${side * 9} -3 16 3 6 4 .8 ash`, `b ${side * 9} -3 20 3.4 6.4 1.3 .8 slate`);
      for (let course = 0; course < 4; course++) {
        for (let stone = 0; stone < 3; stone++) {
          const x = side * (8 + 4.2 * stone + (course % 2) * .6);
          walls.push(`b ${x} ${8 - course * .65} ${2.3 + 3.15 * course} 2.1 1.2 1.6 .7 ${stone % 2 ? "ash" : "steel"}`);
        }
      }
    }
    walls.push("b 0 0 8 5 4 1.1 .5 wood", "b 0 4 4.5 5 1 3.3 .3 deep");
    const rampart = [
      "b 0 0 3.4 15 4.5 3.4 0 slate", "b 0 -1.7 6.7 15 4.5 1.3 0 moss",
      "b 0 -.25 7.6 15 3.2 1.1 0 steel", "l -15 -.5 8.4 15 -.5 8.4 .7 ash",
    ];
    for (const [height, offset] of [[1.8, 0], [4.7, 2.5]]) {
      for (let x = -12 + offset; x < 14; x += 5) {
        rampart.push(`b ${x} 4.6 ${height} 2.3 1 1.35 .65 ${x < 0 ? "steel" : "ash"}`);
      }
    }
    const rampartEnd = ["b 0 0 3 4.3 4.8 3 1 slate", "b .8 -1 6 4 3.7 1 .7 steel", "e -1 -2 7 3.4 2.4 1.2 moss"];

    const rock = [
      "b 0 0 2 20 12 2.6 2 slate", "b -2 -2 5 17 11 1.7 1 slate",
      "b -5 -3 7 14 9 1.2 1 ash", "b -6 -4 9 13 9 1.3 .8 slate",
      "b -3 -4 11 12 8 1.4 1 steel", "b -4 -5 13 9 6 1.2 .9 ash",
      "b -6 -6 15 7 4.8 1.4 .9 slate", "b 6 8 4 8 4 1.4 .9 steel",
      "e -11 -7 16 4 3 1.7 moss", "e 10 3 7 3.5 2.6 1.2 moss",
    ];
    const jizo = ["b 0 0 0 16 6 1 1 slate"];
    for (const [x, z] of [[-10, 10], [0, 12], [10, 9]]) {
      jizo.push(
        `b ${x} 0 2 4 3.8 2 .8 ash`, `t ${x} 0 4 ${z - 4} 3.5 2 .77 slate`,
        `e ${x} 0 ${z + 2.3} 2.7 2.4 3 ash`, `b ${x} 2 ${z - 2} 2.1 .8 2.3 .5 red`,
      );
    }
    const clumps = [
      "l -8 -1 0 -11 -3 9 1.65 wood", "l 4 0 0 6 0 13 1.7 wood", "l 11 4 0 12 2 8 1.6 wood",
      "e -11 -2 9 8 6 4.8 moss", "e -3 -2 11 8 7 4.8 moss", "e 7 0 13 9 7 5 moss",
      "e 13 2 9 8 5 3.7 moss", "e -11 -3 11 6 4 3 moss", "e 8 -2 16 6 4 2.4 lime",
    ];
    function tiledRoof(width, depth, eaves, rise) {
      const parts = [];
      for (let layer = 0; layer <= rise; layer++) {
        const slope = (layer / rise) ** .78;
        parts.push(`b 0 -2 ${eaves + layer} ${width * (1 - .4 * slope)} ${depth * (1 - .9 * slope)} .72 .55 ${layer === 0 ? "deep" : "slate"}`);
      }
      parts.push(`l ${-width * .61} -2 ${eaves + rise} ${width * .61} -2 ${eaves + rise} 1.2 deep`);
      return parts;
    }
    const temple = [
      "b 0 0 2 28 18 2 1 slate", "b 0 13 5 25 7 1.6 .5 ash", "b 0 20 2 9 4 1.4 .6 steel",
      "b 0 -3 12 23 13 7 .7 wood", "b 0 10 12 14 1.5 6.8 .25 deep",
      "l -26 12 18 26 12 18 1.2 red", "l -26 11 17 26 11 17 1.15 deep",
      "l -23 -12 18 23 -12 18 1.25 red", "l -24 12 5 24 12 5 .85 tea",
    ];
    for (const x of [-23, -15, -5, 5, 15, 23]) {
      temple.push(`l ${x} 11 5 ${x} 11 18 1.06 red`, `b ${x} 11 17 2.2 2.4 .85 .4 red`);
    }
    for (const side of [-1, 1]) {
      for (const y of [-10, -2, 6]) temple.push(`b ${side * 23} ${y} 14 1.1 2.7 2 .3 ink`);
      temple.push(`a 18 ${side * 15} 20 30 ${side * 15} 22 1.05 slate`);
    }
    temple.push(...tiledRoof(30, 17.5, 20, 13));
    const templeGate = ["b 0 0 1 24 10 1 .6 slate", "b 0 0 2.1 11 11 .8 .4 ash", "b 0 0 16 22.5 8.5 2.3 .6 wood"];
    for (const x of [-19, -10, 10, 19]) {
      for (const y of [-5, 5]) templeGate.push(`b ${x} ${y} 8.5 1.65 1.55 7.4 .3 red`, `b ${x} ${y} 14.7 2.8 2.15 .9 .45 red`);
    }
    templeGate.push("k 14 1 7 3.5 2.5 5.3 deep", ...tiledRoof(25, 11, 18, 8));
    const bellTower = [
      "b 0 0 1.7 12 9 1.7 .75 slate", "b 0 0 3.9 9.5 7 1 .5 ash", "l 0 0 12 0 0 18 .62 wood",
      "t 0 0 7 6 4.6 3.2 .9 moss", "r 0 0 7.5 4.3 .75 z steel", ...tiledRoof(12, 10, 18, 6),
    ];
    for (const x of [-8, 8]) for (const y of [-5, 5]) bellTower.push(`l ${x} ${y} 4 ${x} ${y} 18 1 wood`);
    const lantern = ["b 0 0 1 4 4 1 .7 slate", "t 0 0 2 7 2.4 1.45 .9 ash", "b 0 0 10 3.1 2.8 1.8 .55 steel",
      "b 0 2.6 10 1.3 .55 1.1 .2 deep", "t 0 0 11 3 4.2 1.15 .85 ash", "e 0 0 14 1.1 1.1 1.2 steel"];
    const forest = [
      "l -12 3 0 -10 -3 26 2.5 wood", "l -10 -3 12 -19 -1 23 1.6 wood", "l -9 -3 12 -1 -4 27 1.8 tea",
      "e -18 -5 24 10 8 8 moss", "e -7 -5 28 10 10 9 moss", "e -13 1 31 9 9 7 moss",
      "l 12 4 0 10 0 25 2.4 wood", "l 12 4 9 21 1 21 1.65 wood", "e 17 1 23 11 7 5 moss",
      "e 7 -1 27 11 8 6 moss", "e 9 -4 31 7 6 4 lime", "e -13 -7 33 6 6 4 lime",
    ];
    const pine = [
      "l 0 0 0 -4 1 12 2.25 wood", "l -4 1 12 2 -2 28 1.8 wood", "l -1 -1 17 -15 2 22 1.5 tea",
      "l 0 -1 22 14 -3 26 1.25 wood", "e -14 2 23 10 6 3.3 moss", "e 13 -3 27 10 6 4.3 moss",
      "e 1 -3 31 11 7 4.1 moss", "e -1 -3 33 7 5 2.5 lime", "e 14 -5 29 5 4 2.2 moss",
    ];
    const outlook = [
      "t 0 0 0 2.5 19 18 1 slate", "t 0 0 2.5 1 18 17 1 ash", "l 0 0 3 0 0 19 2.2 wood",
      "r 0 0 5.2 7.6 1.05 z tea", "t 0 0 18 3 20 14 1 deep", "t 0 0 21 5 14 2.2 1 slate",
    ];
    const rail = ["l -12 0 0 -12 0 8 .9 steel", "l -12 0 7 12 0 7 .65 steel", "l -12 0 3.5 12 0 3.5 .55 slate"];
    const bench = ["b -7 0 1.5 1 3.5 1.5 .3 slate", "b 7 0 1.5 1 3.5 1.5 .3 slate",
      "b 0 0 3.4 10 3.4 .72 .5 wood", "l -8 -2 3 -8 -2 7 .65 deep", "l 8 -2 3 8 -2 7 .65 deep", "b 0 -2.5 6.5 10 .6 1 .3 tea"];
    const grass = ["e -9 0 .4 5.6 3.3 .8 moss", "e 8 -2 .5 5.9 2.7 .9 moss", "l -9 0 0 -11 1 2.7 .8 moss",
      "l 7 -1 0 9 -2 3.3 .79 lime", "e 1 0 .6 3 2.35 1 steel", "e 13 2 .6 2.5 1.6 1.15 moss"];
    const tallOak = [
      "l 0 3 0 -2 -2 31 3.3 wood", "l -1 1 13 -18 -5 30 2.4 wood", "l -3 0 15 17 0 34 2.2 tea",
      "e -14 -5 32 15 12 9 moss", "e 10 -4 36 15 12 10 moss", "e -6 3 34 16 13 9 moss",
      "e -11 -7 40 9 8 6 lime", "e 12 -7 43 8 7 4.5 moss", "e 19 1 36 7 7 5 moss",
    ];
    const undergrowth = [
      "e -12 0 4.5 10 7 5 moss", "e -3 -5 6.3 10 7 6 moss", "e 10 0 5.3 11 8 5 moss",
      "e -10 -1 8 6 4.6 3 moss", "e 7 -5 9 6 5 3 lime", "e 17 1 3.7 5.5 5 4 moss",
    ];
    const teaHouse = [
      "b 0 -3 2.6 29 16 2.6 .6 slate", "b 0 -3 6 28.5 15.5 1.3 .55 tan", "b 0 -7 13 26 10 6 .45 tea",
      "b 0 3 13 25 1.1 4.6 .28 ice", "b 18 3 11 3.2 1.15 5 .2 wood", "b 11 -2 19.5 17 15 1.1 .5 deep",
      "b -11 -8 21 17.5 11.9 1.3 .55 slate", "b 0 12 5.6 28 8.8 1.4 .55 wood", "b 13 21 3.7 8 3 1.25 .52 ash",
      "b 13 24 2 8.2 3.1 1.4 .6 slate", "b 28 -3 4.2 3 12.6 1.2 .45 ash",
    ];
    for (const x of [-23, -15, -7, 1, 9, 17, 25]) teaHouse.push(`l ${x} 4 8 ${x} 4 18 .89 wood`);
    const teaSeat = ["l 0 0 0 0 0 5.7 .93 wood", "t 0 0 5 1 4.5 4.3 1 tan",
      "b -7 0 2 2.7 3 1.2 .4 wood", "b 7 0 2 2.7 3 1.2 .4 wood", "e 0 0 6.1 1.2 1.2 .71 foam"];
    const waystone = ["b 0 0 1 5.1 4.2 1 .7 slate", "b 0 0 5.4 3 2.5 4.4 1 ash", "b 0 2.6 5.8 1.6 .58 2.35 .45 deep"];

    const baseField = ({
      id: 37, key: "kagawa", prefecture: "香川県", name: "屋島の台地",
      site: "高松市・屋島南嶺", landmark: "やしまーる",
      description: "屋嶋城の石垣を回る道が、屋島寺の朱塗りの本堂や木立へ続く。台地の縁には瀬戸内の島々を望む茶屋と展望所がある。敵拠点はやしまーるのガラス回廊。",
      sources: [
        ["文化遺産オンライン・屋島の溶岩台地と畳石", "https://online.bunka.go.jp/heritages/detail/163791"],
        ["香川県観光協会・やしまーる", "https://www.my-kagawa.jp/point/4144"],
        ["高松市・やしまーるの施設写真", "https://www.city.takamatsu.kagawa.jp/kurashi/shinotorikumi/machidukuri/kenchiku/koji/reiwa4jisseki/yashima-ru.html"],
        ["高松市・屋嶋城の城門地区", "https://www.city.takamatsu.kagawa.jp/kurashi/kosodate/bunka/bunkazai/chosa/yashimajo/jomon.html"],
        ["香川県観光協会・屋島寺の遍路道", "https://www.my-kagawa.jp/course/4145/"],
        ["高松市・屋島の地質断面図と案内図", "https://www.city.takamatsu.kagawa.jp/kurashi/kosodate/bunka/bunkazai/kako/kako.files/20736_L88_2-2.pdf"],
        ["四国森林管理局・屋島の北嶺と南嶺の地図", "https://www.rinya.maff.go.jp/shikoku/policy/business/route_map/yasima/index.html"],
        ["高松市・屋島山上の位置図", "https://www.city.takamatsu.kagawa.jp/kurashi/shinotorikumi/keikaku/sonota/yashima/kyoten/kondan.files/21647_L12_soan.pdf#page=8"],
        ["高松市・屋島寺本堂の屋根と丹塗", "https://www.city.takamatsu.kagawa.jp/smph/kurashi/kosodate/bunka/bunkazai/shiteibunkazai/kenzo/yashima.html"],
        ["環境省・屋島の展望広場と園路", "https://chushikoku.env.go.jp/shikoku/content/900127949.pdf#page=7"],
        ["四国森林管理局・屋島風景林の植生", "https://www.rinya.maff.go.jp/shikoku/kanri/yashima.html"],
        ["れいがん茶屋・山上の眺めとテラス席", "https://reigan-chyaya.com/home/"],
      ],
      terrain: {
        type: "islands", base: "land",
        colors: {
          ground: "#a0aa7b", water: "#739fa9", rock: "#726875", plant: "#678458", path: "#b7aa93", sky: "#c8dbdb",
          basalt: "#686475", tuff: "#9b9292", talus: "#7d8d70", paleIsland: "#7f9b8e", island: "#617d70", shallows: "#8aaca5",
          woodland: "#788e66", meadow: "#96a272", shrineGravel: "#b4a78f", stonePaving: "#c3b9a3", parkPath: "#b4ab92",
        },
        forms: [],
        features: [
          {shape: "area", material: "water", level: 0, edge: 10, points: [
            [-930, -853], [943, -850], [943, 317], [811, 230], [702, 175], [648, 65], [581, 18], [612, -57],
            [556, -125], [487, -159], [455, -236], [344, -263], [274, -241], [213, -251], [133, -322],
            [42, -341], [-39, -407], [-129, -396], [-208, -467], [-307, -490], [-392, -428], [-503, -479], [-930, -462],
          ]},
          {shape: "area", material: "shallows", level: 4, edge: 7, points: [
            [411, -246], [481, -261], [525, -211], [537, -152], [569, -120], [606, -110], [631, -39], [617, -9],
            [593, 36], [566, -1], [553, -53], [515, -89], [491, -145], [452, -177],
          ]},
          {shape: "area", material: "paleIsland", level: 18, edge: 13, points: [
            [-126, -573], [-80, -570], [-43, -550], [6, -551], [65, -515], [92, -490], [64, -478],
            [25, -498], [-26, -487], [-66, -508], [-97, -506], [-118, -538],
          ]},
          {shape: "area", material: "paleIsland", level: 23, edge: 11, points: [
            [311, -530], [369, -555], [406, -530], [460, -541], [523, -541], [571, -524], [603, -487],
            [573, -458], [521, -477], [460, -453], [420, -480], [365, -470], [334, -494],
          ]},
          {shape: "area", material: "island", level: 29, edge: 14, points: [
            [161, -460], [190, -477], [231, -470], [275, -450], [293, -415], [277, -381], [234, -369],
            [195, -391], [173, -421],
          ]},
          {shape: "ridge", material: "island", level: 47, width: 40, edge: 8,
            points: [[202, -448], [225, -429], [245, -408], [253, -388]]},
          {shape: "area", material: "island", level: 30, edge: 17, points: [
            [425, -402], [470, -424], [532, -409], [556, -375], [614, -356], [638, -325], [615, -300],
            [576, -306], [547, -332], [480, -342], [447, -362],
          ]},
          {shape: "ridge", material: "island", level: 55, width: 42, edge: 9,
            points: [[466, -392], [516, -376], [557, -352], [605, -335]]},
          {shape: "area", material: "island", level: 24, edge: 13, points: [
            [673, -258], [706, -298], [764, -298], [807, -271], [853, -253], [932, -257], [935, -200],
            [873, -184], [827, -202], [763, -197], [717, -208], [685, -228],
          ]},
          {shape: "area", material: "talus", level: 47, edge: 38, points: [
            [-883, 36], [-694, 25], [-606, 56], [-553, 88], [-481, 85], [-409, 121], [-337, 147],
            [-290, 196], [-221, 231], [-172, 235], [-89, 304], [-74, 358], [-146, 394], [-246, 382],
            [-311, 364], [-368, 331], [-432, 306], [-511, 253], [-595, 246], [-685, 275], [-881, 267],
          ]},
          {shape: "area", material: "basalt", level: 71, edge: 5, points: [
            [-883, 60], [-702, 52], [-619, 74], [-566, 107], [-481, 109], [-427, 128], [-393, 156],
            [-330, 159], [-295, 204], [-238, 242], [-189, 255], [-129, 304], [-129, 335], [-167, 353],
            [-237, 346], [-302, 326], [-366, 297], [-419, 281], [-478, 247], [-562, 226], [-621, 222],
            [-700, 241], [-886, 229],
          ]},
          {shape: "area", material: "plant", level: 72, edge: 6, points: [
            [-882, 68], [-702, 58], [-625, 82], [-566, 114], [-487, 115], [-437, 133], [-400, 161],
            [-334, 167], [-306, 207], [-244, 249], [-195, 261], [-137, 306], [-144, 330], [-172, 342],
            [-236, 338], [-304, 318], [-360, 287], [-420, 273], [-480, 238], [-560, 218], [-619, 212],
            [-702, 232], [-888, 220],
          ]},
          {shape: "line", material: "tuff", level: 54, width: 7, edge: 3,
            points: [[-692, 260], [-622, 241], [-564, 245], [-500, 262], [-440, 298], [-368, 315], [-308, 344], [-235, 367], [-151, 370]]},
          {shape: "area", material: "basalt", level: 66, edge: 8, points: [
            [204, -234], [239, -261], [298, -250], [357, -222], [417, -210], [469, -155],
            [475, -106], [437, -91], [373, -122], [319, -121], [276, -170], [233, -185],
          ]},
          {shape: "area", material: "plant", level: 67, edge: 12, points: [
            [224, -222], [244, -245], [291, -237], [354, -208], [410, -197], [452, -157],
            [459, -113], [434, -103], [371, -134], [325, -132], [283, -180], [241, -191],
          ]},
          {shape: "line", material: "path", level: 72, width: 6, edge: 3,
            points: [[-555, 133], [-486, 152], [-436, 170], [-382, 166], [-339, 193], [-290, 217], [-249, 264], [-195, 294], [-158, 315]]},
          {shape: "area", material: "woodland", level: 35, edge: 28, points: [
            [-236, -355], [-189, -348], [-157, -365], [-69, -379], [-18, -359], [49, -328], [43, -274], [-12, -232],
            [-77, -218], [-114, -246], [-155, -244], [-188, -285], [-223, -298],
          ]},
          {shape: "area", material: "shrineGravel", level: 35, edge: 10, points: [
            [-6, -313], [91, -323], [179, -298], [191, -245], [166, -194], [73, -187], [11, -205], [-19, -247],
          ]},
          {shape: "line", material: "stonePaving", level: 35, width: 15, edge: 4,
            points: [[70, -291], [86, -241], [93, -214], [104, -189], [130, -153], [170, -132], [218, -126], [249, -119]]},
          {shape: "line", material: "stonePaving", level: 63, width: 11, edge: 8,
            points: [[331, -175], [375, -151], [410, -140], [448, -124]]},
          {shape: "line", material: "parkPath", level: 35, width: 9, edge: 5,
            points: [[-380, -229], [-327, -208], [-265, -199], [-213, -219], [-161, -250], [-112, -261], [-63, -254], [-19, -246], [62, -238]]},
          {shape: "area", material: "stonePaving", level: 35, edge: 12, points: [
            [-623, -293], [-575, -316], [-518, -305], [-488, -273], [-501, -230], [-554, -215], [-605, -218], [-631, -253],
          ]},
          {shape: "line", material: "parkPath", level: 35, width: 10, edge: 5,
            points: [[-610, -394], [-595, -349], [-562, -303], [-544, -255], [-518, -221], [-452, -212], [-404, -223], [-380, -229]]},
          {shape: "area", material: "woodland", level: 35, edge: 26, points: [
            [-756, -412], [-669, -430], [-614, -412], [-605, -368], [-652, -335], [-645, -284], [-679, -261], [-744, -291],
          ]},
          {shape: "area", material: "woodland", level: 35, edge: 30, points: [
            [-706, 431], [-628, 377], [-576, 408], [-528, 389], [-462, 420], [-407, 459], [-337, 466],
            [-294, 505], [-340, 572], [-414, 626], [-527, 655], [-648, 632], [-732, 557],
          ]},
          {shape: "line", material: "parkPath", level: 35, width: 9, edge: 4,
            points: [[-662, 551], [-567, 523], [-493, 520], [-435, 531], [-385, 502], [-349, 472], [-307, 465],
              [-273, 429], [-239, 400], [-202, 374]]},
          {shape: "line", material: "parkPath", level: 35, width: 6, edge: 3,
            points: [[-493, 520], [-499, 483], [-474, 443], [-417, 427], [-369, 424], [-324, 405]]},
          {shape: "area", material: "woodland", level: 35, edge: 28, points: [
            [-209, 409], [-152, 382], [-65, 397], [-10, 442], [46, 459], [110, 432], [191, 441], [235, 499], [257, 562],
            [222, 660], [82, 744], [-86, 700], [-193, 560],
          ]},
          {shape: "area", material: "meadow", level: 35, edge: 24, points: [
            [263, 391], [338, 363], [407, 352], [497, 334], [562, 367], [590, 435], [489, 502], [381, 514], [291, 488],
          ]},
          {shape: "line", material: "parkPath", level: 35, width: 11, edge: 5,
            points: [[-202, 374], [-146, 414], [-84, 451], [-18, 468], [62, 465], [132, 444], [205, 430], [293, 430],
              [361, 403], [416, 369], [474, 345], [561, 325], [664, 263], [791, 214]]},
          {shape: "line", material: "parkPath", level: 35, width: 8, edge: 5,
            points: [[-203, 374], [-169, 335], [-124, 301], [-70, 272], [-14, 248], [31, 203], [80, 156], [143, 110], [191, 85]]},
          {shape: "area", material: "meadow", level: 35, edge: 17, points: [
            [-119, 69], [-70, 75], [-55, 111], [-78, 140], [-144, 133], [-158, 109],
          ]},
          {shape: "area", material: "meadow", level: 35, edge: 20, points: [
            [21, -66], [86, -92], [157, -74], [183, -22], [158, 11], [94, 4], [44, -12],
          ]},
        ],
      },
      fort: gallery, fortScale: 1.92,
      props: [
        {label: "屋嶋城の懸門", parts: walls, at: [[-365, 222, 1.28, 23]]},
        {label: "斜面をたどる屋嶋城の石垣", parts: rampart, span: 30, at: [], runs: [
          [[-535, 184], [-496, 197], [-459, 211], [-419, 208], [-388, 212]],
          [[-342, 231], [-318, 245], [-288, 250], [-263, 269]],
        ]},
        {label: "城壁の折れと端", parts: rampartEnd, at: [
          [-535, 184, .96, 19], [-459, 211, 1, 6], [-419, 208, .86, 4], [-318, 245, .9, 22], [-263, 269, .84, 31],
        ]},
        {label: "板状に割れた畳石", parts: rock, at: [
          [-589, 171, .73, 334], [-573, 183, 1.08, 344], [-551, 192, .62, 355],
          [-238, 303, .96, 13], [-209, 311, .62, 21], [297, -212, 1.03, 342], [320, -197, .67, 349],
        ]},
        {label: "遍路道の地蔵", parts: jizo, at: [[-507, 139, 1.04, 15]]},
        {label: "崖に育つウバメガシ", parts: clumps, at: [
          [-642, 171, 1.14, 18], [-609, 157, .99, 22], [-586, 144, .81, 6], [-563, 138, .65, 347],
          [-475, 232, .86, 10], [-447, 236, 1.01, 32], [-432, 248, .86, 48],
          [-164, 325, .95, 13], [-151, 309, .78, 68], [338, -169, .72, 22], [368, -160, 1.02, 35],
          [399, -139, 1.04, 25], [422, -130, .9, 16], [438, -128, .72, 37],
        ]},
        {label: "屋島寺の本堂", parts: temple, at: [[68, -279, 1.42, -12]]},
        {label: "屋島寺の門", parts: templeGate, at: [[92, -214, 1.22, -19]]},
        {label: "境内の鐘楼", parts: bellTower, at: [[-3, -270, 1.11, -10]]},
        {label: "参道の石灯籠", parts: lantern, at: [
          [49, -242, .89, -12], [106, -252, .93, -12], [72, -190, .82, -15], [116, -204, .86, -20], [134, -222, .75, -17],
        ]},
        {label: "山上の広葉樹林", parts: forest, at: [
          [-192, -438, 1.22, 18], [-147, -395, 1.41, -32], [-111, -369, 1.05, 27], [-72, -333, 1.37, 77],
          [-53, -310, 1.16, 38], [-28, -318, 1.07, 43], [6, -342, 1.22, 65], [62, -333, .88, 56],
          [162, -272, 1.06, 43], [209, -227, 1.25, 76], [249, -228, 1.05, -12], [268, -244, .89, 11],
          [307, -222, 1.08, 35], [331, -196, .89, 54], [374, -183, .96, 18],
          [-634, 112, 1.37, 12], [-595, 100, 1.08, 55], [-552, 107, 1.1, -14],
          [-672, -352, 1.17, 39], [-643, -389, 1.3, 71], [-620, -367, 1.04, 19], [-662, -294, 1.11, 28], [-607, -294, .83, 15],
          [-634, 486, 1.16, 29], [-607, 464, 1.08, 64], [-582, 434, .97, 29], [-560, 468, 1.16, 76], [-611, 582, 1.21, 55],
          [-524, 575, 1.12, 38], [-458, 518, 1.03, -14], [-407, 555, 1.25, 51], [-420, 491, .96, 83], [-362, 527, 1.22, 16],
          [-226, 462, 1.18, 65], [-194, 451, .95, -13], [-162, 499, 1.27, 52], [-112, 515, .87, 31], [-135, 456, 1.05, 74],
          [122, 492, .89, -14], [170, 482, 1.26, 29], [211, 529, 1.05, 62], [251, 550, 1.3, 41],
          [280, 515, 1.08, 72], [308, 550, .83, 37], [485, 435, .99, 10], [527, 479, 1.21, 72], [572, 436, .96, 16],
        ]},
        {label: "山上に残るマツ", parts: pine, at: [
          [-579, 155, 1.24, 14], [-450, 146, 1.12, 5], [-222, 248, .92, 28], [-126, 333, 1.04, -17],
          [123, -290, .96, -12], [188, -269, 1.03, 63], [378, -140, .97, 84],
          [-217, 485, 1.12, -26], [-111, 411, .98, 28], [-49, 499, .81, -18],
          [239, 489, 1.16, -29], [314, 449, 1.06, 44], [557, 388, 1.13, 52], [606, 346, .89, 11],
          [-652, 421, 1.25, -18], [-541, 424, .95, 43], [-488, 576, 1.14, 62], [-346, 472, .83, 73],
          [-545, -378, 1.08, 32], [-499, -304, .95, -16],
        ]},
        {label: "岩の上の展望休憩所", parts: outlook, at: [[447, -133, 1.27, 58]]},
        {label: "展望地の柵", parts: rail, span: 24, runs: [[[411, -199], [438, -173], [461, -147], [471, -117], [455, -100]]]},
        {label: "園路と展望地の腰掛け", parts: bench, at: [
          [419, -156, .91, 47], [447, -108, .87, 59], [-141, 404, 1.03, 28], [-65, 439, 1, 16], [141, 431, .95, -12], [293, 446, .92, -10],
          [-506, 485, 1.05, 18], [-404, 425, .93, 13], [-556, -338, 1.03, 28],
        ]},
        {label: "獅子の霊巌を望む茶屋", parts: teaHouse, at: [[-552, -269, 1.43, 18]]},
        {label: "茶屋の展望席", parts: teaSeat, at: [[-505, -246, 1.05, 25], [-521, -226, 1.02, 23], [-577, -222, 1.07, 12]]},
        {label: "茶屋の先の柵", parts: rail, span: 24, runs: [[[-643, -395], [-617, -409], [-588, -411], [-563, -393]]]},
        {label: "園路の分岐を示す石標", parts: waystone, at: [[-521, -201, 1.06, 14], [-514, 521, 1.02, 32], [-333, 461, 1.04, 24], [-193, 389, .96, 47], [171, 453, .87, 19]]},
        {label: "木立に重なる大きな広葉樹", parts: tallOak, at: [
          [-681, -329, 1.22, 12], [-621, -348, 1.19, 63], [-577, -357, 1.04, 25], [-126, -382, 1.2, 12], [-34, -353, 1.14, 31],
          [-630, 443, 1.28, 52], [-571, 475, 1.26, 13], [-595, 547, 1.33, 24], [-505, 572, 1.25, 108], [-417, 517, 1.17, 71],
          [-199, 490, 1.25, 66], [-163, 531, 1.16, 23], [169, 521, 1.31, 32], [247, 515, 1.29, 44], [536, 453, 1.25, 28],
        ]},
        {label: "木陰の灌木", parts: undergrowth, at: [
          [-639, -341, 1.22, 16], [-598, -345, .95, 123], [-571, -321, .86, 47], [-471, -267, 1.05, 78],
          [-628, 469, 1.18, 65], [-548, 437, .86, 43], [-520, 471, 1.14, 87], [-581, 587, 1.18, 16],
          [-476, 553, 1.12, 12], [-447, 485, 1.05, 55], [-381, 472, .85, 67], [-339, 526, 1, 57], [-391, 551, .93, 35],
          [-214, 425, .99, 42], [-181, 467, 1.02, 79], [-123, 473, .93, 36], [-96, 512, 1.07, 54],
          [85, 493, .83, 25], [145, 466, 1.07, 33], [200, 499, 1.01, 52], [229, 548, .92, 65],
          [294, 500, 1.04, 41], [468, 447, .98, 37], [575, 472, 1.12, 59],
        ]},
        {label: "石まじりの下草", parts: grass, at: [
          [-389, -162, .64, 11], [-347, -151, .72, -12], [-315, -128, .65, 24], [-266, -153, .87, -7], [-243, -138, .73, 17],
          [-142, 102, .94, 8], [-124, 118, .85, 22], [-102, 112, .78, 35], [-73, 110, .64, -15], [-52, 126, .72, 46],
          [69, -59, .76, -12], [93, -73, .69, 33], [112, -63, .84, 22], [138, -37, .8, 15], [156, -22, .67, 58],
          [-126, 285, .94, 23], [-98, 272, .83, -26], [-56, 252, .88, 10], [-25, 234, .7, 14],
          [-157, 378, .94, 16], [-95, 402, .79, 53], [-70, 438, .9, 12], [-35, 446, .81, -8],
          [54, 444, .8, 23], [104, 430, .84, 48], [202, 448, .89, 13], [228, 454, .79, -31],
          [344, 444, .86, 30], [369, 435, .89, 44], [394, 423, .65, 58], [437, 374, .69, 24], [483, 373, .7, 21],
        ]},
      ],
    });

  const finalField = (base => {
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
  })(baseField);
  registerRegionalField({...finalField, country: "japan"}, {previewBase: {...baseField, country: "japan"}});
})();
