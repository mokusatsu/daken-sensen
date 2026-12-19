"use strict";

// 断面の列から曲面を張る。隣の断面で幅・傾き・曲率を独立に変えられる。
function motifSkin(rows, material, thickness = .95) {
  const parts = [];
  for (let j=1;j<rows.length;j++) {
    const prev=rows[j-1], next=rows[j];
    for(let i=1;i<next.length;i++) {
      const color=typeof material==="function" ? material(j-1,i-1) : material;
      if (!color) continue;
      const a=prev[i-1], b=prev[i], c=next[i], d=next[i-1];
      parts.push(`tri ${color} ${thickness} ${a} ${b} ${c}`,`tri ${color} ${thickness} ${a} ${d} ${c}`);
    }
  }
  return parts.join(";");
}

// 縦位置ごとに輪郭、中心、断面の丸みを指定する。
function motifShell(profile, color, sides=20, power=1) {
  const curve=t=>Math.sign(t)*Math.abs(t)**power;
  return motifSkin(profile.map(([z,w,d,x=0,y=0])=>
    Array.from({length:sides+1},(_,i)=>{
      const a=i*2*Math.PI/sides;
      return [x+w*curve(Math.cos(a)),y+d*curve(Math.sin(a)),z];
    })),color);
}

// 系統IDごとの物語と造形。体の取付点は第3形態と同じボクセル単位。
// 入道もくもく丸。眼を囲む雲の壁から四筋の雲を巻き出し、外側ほど傾きを緩める。
function typhoonCloudBands() {
  const parts = [];
  const shape = (op, coords, color) => parts.push([op,...coords.map(n => Number(n.toFixed(1))),color].join(" "));
  const tau = Math.PI*2;
  for (let i=0; i<18; i++) {
    const a=tau*i/18, x=18*Math.cos(a), y=18*Math.sin(a), z=52-y*.48;
    shape("e",[x,y-4,z-4,8,8,7],"sky");
    shape("e",[x,y-4,z+1,7,7,7+i%3],i%3===0 ? "iv" : "foam");
  }
  for (let arm=0;arm<4;arm++) {
    const start=arm*Math.PI/2+.14;
    const swirl=[];
    for (let i=0; i<=28; i++) {
      const t=i/28, a=start+t*2.4, r=24+35*t**1.4;
      const x=r*Math.cos(a), y=r*Math.sin(a)-4, z=51-y*(.49-.36*t)+6*t;
      const w=9-5.5*t+2*Math.sin(Math.PI*t);
      shape("e",[x,y,z-3,w+1,w+1,w*.93],"sky");
      shape("e",[x,y,z,w,w,w*.92],"ice");
      if (i>=5 && i<=23) {
        const inner=r-w*.67;
        swirl.push([inner*Math.cos(a),inner*Math.sin(a)-4,z+w*.86].map(n=>n.toFixed(1)).join(','));
      }
      if (i%3===1 && i<28) {
        const h=w*(1.05+.23*Math.sin(i*1.7));
        shape("e",[x,y,z+3,h,h,h*.94],"foam");
        shape("e",[x+4*Math.cos(a),y+4*Math.sin(a),z+5,h*.78,h*.75,h*.8],"iv");
      }
    }
    parts.push("s sky 2.3 "+swirl.join(" "));
  }
  for (const d of [-1,1]) {
    shape("e",[d*17,25,22,13,11,12],"ice");
    shape("e",[d*17,30,28,11,10,11],"iv");
    shape("e",[d*26,18,30,11,11,10],"foam");
  }
  for(const [x,y,z] of [[-22,28,18],[-13,29,12],[15,28,14],[26,23,22]]){
    shape("v",[x,y,z-6,3,3,7],"sky");
    shape("e",[x,y,z-8,3,3,4],"sky");
  }
  return parts.join(";");
}

// 屋根は円周に沿って重ねたわら束。入口の束だけを外し、軒の奥まで空間を残す。
function thatchedShelter() {
  const parts = [];
  const pitch = Math.PI * 2 / 18;
  function point(angle, radius, z) {
    return [Math.round(Math.sin(angle)*radius),Math.round(Math.cos(angle)*radius*.83)-3,z];
  }
  for (const [tier, [top, bottom, inner, outer]] of [[36,4,23,42],[51,24,12,32],[59,39,3,21]].entries()) {
    for (let i=0; i<18; i++) {
      const a = (i + (tier % 2)*.5)*pitch;
      if (tier === 0 && Math.cos(a) > .79) continue;
      const left = point(a-pitch*.65,inner,top);
      const right = point(a+pitch*.65,inner,top);
      const eaveL = point(a-pitch*.59,outer,bottom+4);
      const eaveR = point(a+pitch*.59,outer,bottom+4);
      const tip = point(a,outer+2,bottom+(i%3));
      const straw = ["tea","tan","gold","tan","tea","gold"][i%6];
      parts.push(`tri ${straw} 1.3 ${left} ${right} ${eaveL}`,
        `tri ${straw} 1.3 ${eaveL} ${right} ${eaveR}`,
        `tri ${straw} 1.2 ${eaveL} ${eaveR} ${tip}`,
        `s ${i%2 ? "tea" : "tan"} 1.1 ${point(a,inner+1,top)} ${tip}`);
    }
  }
  // 一間だけわらを払って土間を開け、割り木で戸口を支える。小庇は正面へせり出す。
  parts.push("p wood 8 2 -21,2 21,2 20,21 12,30 0,36 -12,30 -20,21",
    "p deep 11 1.3 -17,3 17,3 16,19 10,27 0,32 -10,27 -16,19",
    "s wood 2.6 -18,31,3 -18,31,22 -11,31,29 0,31,35 11,31,29 18,31,22 18,31,3",
    "l -18 21 23 -18 32 22 2.1 wood","l 18 21 23 18 32 22 2.1 wood",
    "l 0 18 39 0 35 34 2.3 wood",
    "e 0 32 2 21 7 2 clay","e 0 39 1 17 5 1.5 tan");
  for (const side of [-1,1]) {
    for (let i=0;i<7;i++) {
      const x=side*(i*2.8+1), y=34+(i%2), z=35-i*1.7;
      parts.push(`l ${x} 19 ${z+6} ${x} ${y} ${z} 2.25 ${i%3 ? "tan" : "tea"}`);
    }
  }
  parts.push("s wood 3 -23,23,4 -17,21,22 -9,19,30 0,18,33 9,19,30 17,21,22 23,23,4",
    "l -8 -6 53 7 -1 65 2.4 wood", "l 8 -5 53 -6 -1 64 2.2 wood", "r 0 -3 58 5 1.6 z moss");
  return parts.join(";");
}

// 葉脈を稜線にして左右の葉身を張る。先端と葉柄の高さをずらし、葉先から雨を落とす。
function leafParasol() {
  const rib = [[-43,-4,44],[-30,-3,50],[-12,-2,56],[10,0,59],[28,4,55],[41,7,48]];
  const widths = [0,14,24,26,18,0];
  const parts = [];
  for (const side of [-1,1]) {
    const rim = rib.map(([x,y,z],i) => [x-3,y+side*widths[i],z-widths[i]*.36]);
    for (let i=0;i<rib.length-1;i++) {
      const color = (i+(side===1 ? 1 : 0))%3 === 0 ? "moss" : "lime";
      if (widths[i]) parts.push(`tri ${color} 1.2 ${rib[i]} ${rim[i]} ${rib[i+1]}`);
      if (widths[i+1]) parts.push(`tri ${color} 1.2 ${rim[i]} ${rim[i+1]} ${rib[i+1]}`);
      if (widths[i+1]) parts.push(`s moss 1.1 ${rib[i]} ${rim[i+1]}`);
    }
  }
  parts.push(`s moss 2 ${rib.join(" ")}`, "s wood 2.8 10,0,59 8,1,40 5,2,18 5,3,8 1,3,4 -4,3,7");
  return parts.join(";");
}

const SuperMotifDesigns = {
  1: { // 大印奉行
    title:"スタンプ機",
    story:"大印奉行は大きな朱印を紙へ押し下げ、長い通行帳を下の送り台へ流す。一度の踏み込みで百人ぶんの通行札に同じ印が入り、列は止まらず通れる。",
    flavor:"夜明け前の広場に、まだ湿った朱の丸が一本の川のように続いていた。",
    gearScale:1.16,
    voxelBounds: {radius: 72, height: 102},
    body:[0,4,20],
    back:[
      "b 0 -7 7 44 23 4 2 tea",
      "b -34 -7 29 5 8 29 2 slate;b 34 -7 29 5 8 29 2 slate",
      "b 0 -7 51 25 8 8 3 red",
      "b 0 -7 66 7 7 13 3 wood;e 0 -7 80 18 11 6 wood",
      "b 0 -7 23 32 13 2 1 iv;r 0 -7 24 12 2 z red",
      "l -25 -7 31 25 -7 31 1.7 red",
    ].join(";"),
    front:"b 0 8 13 31 7 2 1 iv;s ink 1 -20,9,14 -10,9,14 0,9,14 10,9,14 20,9,14",
  },
  2: { // 満席ポコリーナ
    title: "案内天使",
    story: "桃色の切り取り線を翼の端に残した半券を左右へ開く。羽ばたくたびに席番の光が並び、迷った客を空いている一席へ導く。",
    flavor: "翼を閉じると、今日の最後の半券だけが胸元で小さく光った。",
    body: [0,4,19],
    gearScale: 1.04,
    battleTurn: 112,
    back:[
      motifSkin([[6,21,16],[9,20,15],[16,15,11],[24,12,9],[29,12,7]].map(([z,w,d],k)=>
        Array.from({length:49},(_,i)=>{
          const a=i*Math.PI/24,fold=Math.cos(8*a)*(1-k/4);
          return [(w+2*fold)*Math.sin(a),1+(d+2*fold)*Math.cos(a),z-fold];
        })),j=>j===0?"pink":"iv"),
      ...[-1,1].flatMap(s=>[0,1,2,3].map(n=>
        motifSkin([[0,2],[.25,7],[.58,8],[.82,5],[1,0]].map(([t,w])=>{
          const x=9+(42-7*n)*t,z=32+(21-12*n)*t-7*Math.sin(Math.PI*t);
          const y=-3+n*2-6*t*t;
          return Array.from({length:17},(_,i)=>{
            const a=i*Math.PI/8,h=w*Math.cos(a);
            return [s*(x-h*(.8-.13*n)),y+w*.55*Math.sin(a),z+h];
          });
        }),(j,i)=>i===8||i===7?"ice":j===0?"pink":"foam"))),
      "r 0 2 65 14 1.8 z gold",
    ].join(";"),
    front:[
      ...[-1,1].map(s=>motifSkin([[1,49,2],[6,50,4],[13,52,7],[16,53,7],[18,53,4],[18,53,0]].map(([x,z,r])=>
        Array.from({length:17},(_,i)=>[s*x,6+r*.72*Math.sin(i*Math.PI/8),z+r*Math.cos(i*Math.PI/8)])),
        (j,i)=>j===3?"ice":i===4?"sea":"sky")),
      "e 0 9 49 4 4 4 sky;v 0 11 24 4 2 4 gold"
    ].join(";"),
  },
  3: { // 街角の大門標
    title:"踏切ゲート",
    story:"二本の信号柱から赤白の遮断棒が伸び、道をまたいで止まる。棒が上がると、門標は左右どちらの道が開いたかを光で知らせる。",
    flavor:"朝の一番乗りは、遮断棒が上がる音だけで道の先のパン屋を当てる。",
    gearScale:1.15,
    body:[-2,8,35],
    back:[
      "b -34 0 23 7 10 24 2 slate;b 34 0 23 7 10 24 2 slate",
      "b -34 0 47 11 12 5 2 deep;b 34 0 47 11 12 5 2 deep",
      "e -34 8 50 4 2.8 4 red;e 34 8 50 4 2.8 4 red",
      "e -34 8 42 4 2.8 4 sun;e 34 8 42 4 2.8 4 sun",
      "l -34 0 40 34 0 40 2.2 steel",
      "l -31 4 34 -16 4 34 2.8 red;l -16 4 34 0 4 34 2.8 iv;l 0 4 34 16 4 34 2.8 red;l 16 4 34 31 4 34 2.8 iv",
      "l -18 -48 3 -18 48 3 2.2 steel;l 18 -48 3 18 48 3 2.2 steel",
      "l -35 -36 2 35 -36 2 2.2 wood;l -35 -18 2 35 -18 2 2.2 wood;l -35 0 2 35 0 2 2.2 wood;l -35 18 2 35 18 2 2.2 wood;l -35 36 2 35 36 2 2.2 wood",
    ].join(";"),
    front:"",
  },
  4: { // 辻払いの大親方
    title: "清掃車",
    story: "足もとの二枚の円盤ブラシが、石畳に沿って内向きに回る。藁の間から集まった葉と砂は、太い吸い込み管をのぼって後ろの荷箱に収まる。",
    flavor: "落ち葉のあった通りに、丸い掃き跡が二つずつ続いている。",
    body: [-18,0,17],
    gearScale: 1.3,
    voxelBounds: {radius:90,height:106},
    back: [
      "b 1 0 12 29 12 5 2 slate;b 18 0 24 15 13 11 3 sea;b 18 0 34 16 13 2 1 steel",
      "b -12 0 19 11 11 6 2 sky;b -12 0 36 13 12 2 1 iv;b -1 0 28 2 10 9 1 sky",
      "l -23 -10 22 -23 -10 35 1.3 slate;l -23 10 22 -23 10 35 1.3 slate;e -8 0 39 3 3 3 apr",
      "l -28 8 10 -18 10 14 3 steel;l -18 10 14 6 11 21 3 steel",
      ...[-1,1].flatMap(side => [-15,21].map(x =>
        `e ${x} ${side*13} 8 7 3 7 deep;e ${x} ${side*15.7} 8 3 1 3 steel`)),
      ...[-14,14].flatMap(y => [
        `l -20 ${Math.sign(y)*8} 13 -37 ${y} 7 2.5 slate;t -37 ${y} 2 4 13 10 1 tea;e -37 ${y} 6 9 9 2 gold;e -37 ${y} 8 4 4 2 steel`,
        ...Array.from({length:20},(_,i) => {
          const a=i*Math.PI/10;
          const tipX=(-37+15*Math.cos(a+.12)).toFixed(2), tipY=(y+15*Math.sin(a+.12)).toFixed(2);
          return `l ${(-37+9*Math.cos(a)).toFixed(2)} ${(y+9*Math.sin(a)).toFixed(2)} 5 ${tipX} ${tipY} 1.4 1.25 ${i%2 ? "sun" : "tan"}`;
        }),
      ]),
    ].join(";"),
    front: "",
  },
  5: { // 特配の郵便城
    fittings:null,
    title:"郵便ポスト",
    story:"丸い屋根の赤い郵便ポストは、深い投函口で町じゅうの手紙を集める。白い封筒が口へ滑り込むと、朝の集荷まで大切に預かる。",
    flavor:"最後の手紙が入ると、屋根の金色の印がひとつ光る。",
    gearScale:1.18,
    body:[0,4,20],
    back:[
      "b 0 -7 26 27 16 24 4 red;e 0 -7 51 27 16 17 red",
      "b 0 -7 4 22 14 4 2 steel",
      "l -22 -7 13 -22 -7 50 1.8 gold;l 22 -7 13 22 -7 50 1.8 gold",
      "e 0 -7 67 6 4 6 gold",
    ].join(";"),
    front:[
      "b 0 10 48 20 2.5 3 1 ink",
      "p iv 13 1.6 -15,50 15,50 15,62 -15,62",
      "s red 1.2 -12,14,51 0,14,57 12,14,51",
    ].join(";"),
  },
  6: { // 号外おおころがし
    title:"新聞印刷機",
    story:"太い二本の胴が白い紙を巻き込み、赤い大見出しの号外を一枚ずつ刷る。刷り上がった紙は前へ長く垂れ、通りの人がそのまま手に取れる。",
    flavor:"二本の胴が同じ速さで回った朝だけ、天気欄の雲がまっすぐ並ぶ。",
    body:[0,-8,16],
    // 二本の水平ローラーから、刷りたての一枚が前の足元へ続く。
    back:[
      "b 0 -5 8 47 18 4 2 tea",
      "b -38 -5 28 6 8 27 2 slate;b 38 -5 28 6 8 27 2 slate",
      "e 0 -5 51 37 6 6 steel;e 0 -5 34 37 6 6 deep",
      "e -38 -5 51 9 9 9 slate;e 38 -5 51 9 9 9 slate",
      "e -38 -5 34 9 9 9 slate;e 38 -5 34 9 9 9 slate",
      "r -38 -5 51 8 1.6 x deep;r 38 -5 51 8 1.6 x deep",
      "r -38 -5 34 8 1.6 x steel;r 38 -5 34 8 1.6 x steel",
      "l -32 -5 42 -32 -5 16 2.3 steel;l 32 -5 42 32 -5 16 2.3 steel",
    ].join(";"),
    front:[
      "tri iv 1 -28,-1,30 28,-1,30 -31,13,7",
      "tri iv 1 28,-1,30 31,13,7 -31,13,7",
      "l -25 2 25 25 2 25 1.8 red",
      "l -24 5 20 24 5 20 1.2 ink",
      "l -22 7 15 22 7 15 1.2 ink",
      "l -20 9 11 20 9 11 1.2 ink",
    ].join(";"),
  },
  7: { // お茶会マグレット
    battleTurn:97,
    title:"ティーカップ",
    story:"マグの取っ手に花の茎を通し、薄い花弁の茶托にちょこんと座る。冷めた最後の一口にも香りを移せる。",
    flavor:"流しの前の人が座るまで、取っ手の花は開かない。最後の人にいちばん香るお茶を出す。",
    body:[0,5,12],
    back:[
      "e 0 -5 5 38 27 3 pink;e 0 -5 8 33 23 2 foam",
      "t 0 -5 10 30 17 25 .78 iv",
      "e 0 -5 40 24 18 3 tea;r 0 -5 41 24 2 z tan",
      "r 29 0 25 13 2.4 y tan",
      "e -12 -5 45 5 3 3 pink;e -5 -5 46 4 3 3 pink;l -12 -5 43 -17 -5 35 1.3 moss",
    ].join(";"),
    front:"s tan 1.3 -18,5,39 -9,5,42 0,5,43 9,5,42 18,5,39",
  },
  8: { // 疾走バブーシュ
    title: "ジャンプシューズ",
    story: "空色の甲の下に、弓のようにたわむ大きな靴底を張った。踏み込んだ勢いをそのまま返し、段差も水たまりも軽く越えて走る。",
    flavor: "着地のあとに残る二つの丸い跡は、いつも次の跳び場所を指している。",
    body: [-17,7,12],
    faceSurface: "e -17 11 17 11 4 7 sky",
    gearScale: 1.12,
    battleTurn: 108,
    back:[
      "b -17 1 5 13 29 3 2 foam;b 17 1 5 13 29 3 2 foam",
      "b -17 0 14 11 19 7 3 sky;b 17 0 14 11 19 7 3 sky",
      "b -17 -13 16 10 8 10 3 deep;b 17 -13 16 10 8 10 3 deep",
      "e -17 17 9 12 13 4 sky;e 17 17 9 12 13 4 sky",
      "e -17 20 10 11 9 3 foam;e 17 20 10 11 9 3 foam",
      "r -17 -1 25 7 1.5 z ink;r 17 -1 25 7 1.5 z ink",
      "b 0 -14 7 5 8 2 1 steel",
      "s steel 1.8 -17,-20,5 -17,-12,1 -17,-4,5 -17,4,1 -17,12,5;s steel 1.8 17,-20,5 17,-12,1 17,-4,5 17,4,1 17,12,5",
    ].join(";"),
    front:"s iv 1.8 -28,22,18 -20,22,13 -12,22,18 -6,22,13;s iv 1.8 6,22,18 14,22,13 22,22,18 28,22,13;s red 1.4 -28,22,13 -20,22,10 -12,22,13;s red 1.4 6,22,13 14,22,10 22,22,13",
  },
  9: { // 大通りの縞陣頭
    title: "商店街ゲート",
    story: "白黒の縞が二本の門柱を登り、商店街の名を掲げる大きなアーチになった。門の真ん中で客を迎え、帰りの道も覚えていてくれる。",
    flavor: "最後のお客が門をくぐると、両端の明かりがようやく目を閉じる。",
    body: [0,8,7],
    gearScale: 1.22,
    battleTurn: 121,
    back:[
      "b -34 -2 22 8 11 22 2 iv;b 34 -2 22 8 11 22 2 iv",
      "b -34 -2 44 15 13 5 2 tea;b 34 -2 44 15 13 5 2 tea",
      "b -34 -2 12 10 12 3 1 slate;b 34 -2 12 10 12 3 1 slate",
      "b -34 7 38 15 4 4 1 red;b 34 7 38 15 4 4 1 red",
      "b -34 8 24 9 2 8 1 deep;b 34 8 24 9 2 8 1 deep",
      "e -34 10 28 3 1.5 3 sun;e 34 10 28 3 1.5 3 sun",
      "s sea 3 -34,-2,47 -26,-2,56 -14,-2,62 0,-2,64 14,-2,62 26,-2,56 34,-2,47",
      "s gold 1.6 -31,1,48 -23,1,55 -12,1,60 0,1,62 12,1,60 23,1,55 31,1,48",
      "b 0 -2 58 25 7 6 2 tea;e -18 7 58 4 3 4 sun;e 0 7 61 4 3 4 sun;e 18 7 58 4 3 4 sun",
    ].join(";"),
    front:[
      "l -44 9 35 -44 9 42 2.4 iv;l -34 9 35 -34 9 42 2.4 iv;l -24 9 35 -24 9 42 2.4 iv",
      "l 24 9 35 24 9 42 2.4 iv;l 34 9 35 34 9 42 2.4 iv;l 44 9 35 44 9 42 2.4 iv",
      "e -34 10 49 4 2 5 sun;e 34 10 49 4 2 5 sun",
    ].join(";"),
  },
  10: { // 百里の大行李
    title: "電気機関車",
    story: "百里の荷を運んだ行李が、青い電気機関車の先頭に収まった。後ろに連ねた貨車まで留め金を確かめてから、朝の一番線を出ていく。",
    flavor: "先頭の取っ手には、いちばん遠くから届いた荷札が結んである。",
    body: [-20,6,5],
    faceSurface: "b 0 14 18 11 5 9 3 iv",
    gearScale: 0.99,
    voxelBounds: {radius:88,height:100},
    battleTurn: 108,
    back: [
      "l -64 -20 3 64 -20 3 2.2 deep;l -64 20 3 64 20 3 2.2 deep",
      "l -54 -34 2 -54 34 2 2.5 wood;l -28 -34 2 -28 34 2 2.5 wood;l -2 -34 2 -2 34 2 2.5 wood;l 24 -34 2 24 34 2 2.5 wood;l 50 -34 2 50 34 2 2.5 wood",
      "b 0 0 12 57 17 6 3 deep",
      "b -18 0 24 34 16 13 4 sky;b 18 0 27 26 16 16 4 sky",
      "b 31 0 44 16 14 8 2 red;r 31 0 53 7 1.8 y gold",
      "l 17 -17 44 45 -17 44 2.2 gold;l 17 17 44 45 17 44 2.2 gold",
      "e -40 -15 7 5 5 6 deep;e -40 15 7 5 5 6 deep;e -13 -15 7 5 5 6 deep;e -13 15 7 5 5 6 deep;e 15 -15 7 5 5 6 deep;e 15 15 7 5 5 6 deep;e 42 -15 7 5 5 6 deep;e 42 15 7 5 5 6 deep",
      "b -45 0 20 5 15 11 2 sky;b -42 0 34 5 13 5 1 iv",
      "b -15 0 38 7 6 2 1 deep;l -15 0 38 -15 0 43 2 steel;l -15 0 43 -25 0 50 1.8 steel;l -25 0 50 -15 0 57 1.8 steel;l -15 0 57 -5 0 50 1.8 steel;l -5 0 50 -15 0 43 1.8 steel",
    ].join(";"),
    front: [
      "e -50 -10 20 3 2.5 3 sun;e -50 10 20 3 2.5 3 sun",
      "b -40 -17 25 24 1.5 9 1 sky;b -40 17 25 24 1.5 9 1 sky",
      "e -40 -15 7 4 3 4 steel;e -40 15 7 4 3 4 steel;e -13 -15 7 4 3 4 steel;e -13 15 7 4 3 4 steel;e 15 -15 7 4 3 4 steel;e 15 15 7 4 3 4 steel;e 42 -15 7 4 3 4 steel;e 42 15 7 4 3 4 steel",
    ].join(";"),
  },
  11: { // 街道王タクガン
    title: "飛行機",
    story: "屋根の行灯と三輪を残した客席から長い主翼が開く。渋滞する街道を飛び越え、いつもの停留所へ降りてくる。",
    flavor: "帰りの乗客は、窓の下に見つけた自分の家を何度も指さした。",
    body: [0,25,18],
    faceSurface: "e 0 17 15 12 5 9 foam",
    gearScale: 1.44,
    battleTurn: 105,
    back: `e 0 -7 17 12 29 9 sun;e 0 -26 20 5 15 5 sun;tri gold 1.45 -5,12,17 -51,-8,22 -43,-20,20;tri sun 1.45 -5,12,17 -43,-20,20 -5,-11,15;
      l -46 -9 21 -42 -17 20 1.8 red;tri sun 1.45 0,-27,21 -17,-36,22 0,-38,20;l -8 5 15 -13 5 6 1.7 steel;e -13 5 5 3.3 3.3 4.8 deep;
      tri gold 1.45 5,12,17 51,-8,22 43,-20,20;tri sun 1.45 5,12,17 43,-20,20 5,-11,15;l 46 -9 21 42 -17 20 1.8 red;
      tri sun 1.45 0,-27,21 17,-36,22 0,-38,20;l 8 5 15 13 5 6 1.7 steel;e 13 5 5 3.3 3.3 4.8 deep;tri red 2.1 0,-20,22 0,-36,41 0,-38,20;
      e 0 26 15 3.3 3.7 3.3 slate;s wood 1.8 -8,27,23 0,28,15 8,27,7;l 0 18 17 0 27 15 2 slate;l -5 -5 19 -34 -10 21 3 sun;l 5 -5 19 34 -10 21 3 sun`,
    front: "",
  },
  12: { // 大渦わごむ丸
    title: "五輪",
    story: "仲間から青、黒、赤、緑の輪を預かり、自分の黄色い輪ゴムに通した。五つの輪を張ると、町の運動会に大きな跳び輪の門ができる。",
    flavor: "一番よく弾む黄色の輪を選んだ子には、こっそり足で拍子を取ってやる。",
    body: [-13,0,1],
    bodyPigments: {"r lil":"sun"},
    gearScale: 1,
    battleTurn: 128,
    back: "r -26 -1 39 14 2.8 y sky;r 0 -2 39 14 2.8 y ink;r 26 -1 39 14 2.8 y red;r 13 -1 19 14.4 2.9 y moss",
    front: "",
  },
  13: { // 花むすび特急
    title: "四枚羽の天使",
    story: "花結びの左右から二対の翼がほどけた。大きな上の翼は風を受け、小さな下の翼は靴ひもの先を揺らして、そっと着地する。",
    flavor: "舞い降りた石畳に、四枚の羽の影が花の形を結んだ。",
    body: [0,4,26],
    faceSurface: "e 0 4 19 11 5 10 foam",
    bodyPigments: {"t wood":"foam","r plum":"lil","r gum":"pink","l lil":"foam","l iv":"foam"},
    gearScale: 1,
    battleTurn: 121,
    // 丸い顔と長い衣の背から、上下一対ずつの羽を開く四枚羽の天使。
    back:"e -31 -4 43 22 6 13 foam;e 31 -4 43 22 6 13 foam;e -26 -4 18 18 5 10 ice;e 26 -4 18 18 5 10 ice;l -8 0 43 -26 -4 43 4 foam;l 8 0 43 26 -4 43 4 foam;l -8 0 27 -22 -4 22 3 ice;l 8 0 27 22 -4 22 3 ice",
    front:"e 0 2 25 12 7 13 iv;t 0 2 8 31 15 8 .82 iv;r 0 4 65 14 1.8 y gold;s sky 1.8 -44,4,42 -29,4,52 -15,4,48;s sky 1.8 44,4,42 29,4,52 15,4,48;l -15 4 48 -23 -4 43 3 sky;s gold 1.6 -11,4,37 -21,4,28 -29,4,21;s gold 1.6 11,4,37 21,4,28 29,4,21",
  },
  14: { // まんまる大銅鑼
    title: "銅鑼",
    story: "左右の小太鼓で拍子を取り、二本のばちを振り上げて大銅鑼を鳴らす。長く尾を引く音に合わせ、仲間が一斉に踏み出す。",
    flavor: "トコトコ、ドーン。遠くの台所で、鍋ぶたが一枚だけ返事をした。",
    body: [0,0,27],
    omitBodyParts: ["k deep","e iv","l wood","e red","e sun","f wow"],
    bodyPigments: {"r tea":"deep"},
    gearScale: 1,
    battleTurn: 106,
    back: [
      // 裏のくぼみから縁を折り返して打面へ。
      motifSkin([[0,5],[12,4],[22,1],[29,-2],[30,-8],[31,-9],[32,-8],[32,0],[31,2],[25,3],[23,4],[18,5],[13,7],[0,8]].map(([r,y])=>
        Array.from({length:49},(_,i)=>[r*Math.cos(i*Math.PI/24),y,48+r*Math.sin(i*Math.PI/24)])),
        (j,i)=>j<3?"tan":j<9?"deep":j===9?"tan":i%12<3?"sun":"gold"),
      motifSkin(Array.from({length:25},(_,i)=>{
        const x=4*(i-12),z=86+6*(x/48)**6;
        return [[x,-7,z-4],[x,1,z-4],[x,2,z],[x,1,z+3],[x,-7,z+3],[x,-8,z],[x,-7,z-4]];
      }),(j,i)=>j===0||j===23||i===2?"gold":"red"),
      ...[-1,1].flatMap(s=>[
        motifShell([[2,7,17],[5,8,18],[9,6,12],[12,4,5],[19,4,4],[21,5,5],[25,4,4],[77,3,3],[79,5,5],[83,5,5],[88,3,3]].map(([z,w,d])=>[z,w,d,s*39,-3]),
          j=>j===1||j===5||j===8?"gold":j<3?"tea":"red",16,.65),
        `s iv 1.6 ${s*16},3,73 ${s*12},2,86 ${s*12},-7,87 ${s*16},-6,73`
      ])
    ].join(";"),
    front: [
      "e 0 11 47 14 4 13 sun;e 0 15 43 3.5 1.6 4 ink;e 0 16 41 2 1 1.6 gum",
      ...[-1,1].map(s=>`e ${6*s} 15 51 2.7 1.8 4 ink;e ${6*s-1} 17 53 1 1 1 foam;e ${10*s} 14 46 2.5 1 1.6 pink`),
      ...[-1,1].flatMap(s=>{
        const x=s*30;
        return [
          motifShell([[3,0],[3,12],[5,13],[8,13],[10,12],[16,14],[22,12],[24,13],[27,13],[28,11],[28,0]].map(([z,r])=>[z,r,r,x,13]),
            (j,i)=>j===3||j===6?"tea":j===4||j===5?i%5?"red":"berry":"iv",30),
          ...Array.from({length:14},(_,i)=>{
            const a=i*Math.PI/7;
            return `e ${x+13*Math.cos(a)} ${13+13*Math.sin(a)} 25 1.1 1.1 1.2 deep`;
          }),
          `s red 2.5 ${s*39},0,30 ${s*39},13,30`,
          motifSkin([[28,0],[29,4],[31,4],[33,2],[44,2],[46,4],[48,6],[54,6],[56,4],[57,0]].map(([z,r])=>
            Array.from({length:17},(_,i)=>{
              const a=i*Math.PI/8;
              return [s*(58-.62*z+r*Math.cos(a)),13+r*Math.sin(a),z+.62*r*Math.cos(a)];
            })),j=>j===2||j===5?"gold":j<2?"red":j<5?"wood":"deep")
        ];
      })
    ].join(";"),
  },
  15: { // 鈴歌ひびき姫
    title: "三つの鈴",
    story: "鼻歌をひとつ歌うと、水色の羽が弓なりにしなる。左右の大きな鈴が低い音を添えて、真ん中の小さな鈴と三声で歌う。",
    flavor: "夕暮れの空に、帰り道が三つ。最後のひと声は、どの道を飛んでも聞こえる。",
    body: [0,9,0],
    battleTurn: 110,
    gearScale: 1,
    back: (() => {
      const parts = [];
      for (const side of [-1,1]) {
        // 翼の付け根から伸びる羽軸を反らせ、先端で鈴を吊る。
        parts.push(motifSkin([[5,24,3],[10,34,3],[14,44,3],[19,51,3],[29,54,2.6],[36,51,2],[38,50,.4]].map(([x,z,w])=>
          Array.from({length:17},(_,i)=>{
            const a=i*Math.PI/8;
            return [side*(x+w*Math.cos(a)),w*Math.sin(a),z+w*Math.cos(a)*(x-17)/13];
          })),(_,i)=>i===4?"ice":"sky"));
        for (let j=0;j<3;j++) {
          parts.push(motifSkin([[0,1],[.25,4],[.58,5],[.86,3],[1,.45]].map(([t,w])=>{
            const x=9+(9+2*j)*t,y=6-(20-j*5)*t,z=14+(4-j*3)*t-4*Math.sin(t*Math.PI);
            return [[side*x,y-w,z-w],[side*x,y+1,z],[side*x,y+w,z+w],[side*x,y-3,z],[side*x,y-w,z-w]];
          }),(_,i)=>i===0?"ice":j===2?"lil":"sky"));
        }
      }
      parts.push("s sky 2.5 -20,0,51 -11,0,47 0,0,47 11,0,47 20,0,51");
      // 鈴口をゆるく波打たせ、内側まで折り返す。
      for (const side of [-1,0,1]) {
        const x=side*32,top=side?47:46,k=side ? .96 : .62;
        if (side) parts.push(`r ${x} 0 50 4 1.6 y gold`);
        parts.push(motifSkin([[0,.4],[2,6],[6,9],[10,10],[15,10],[19,13],[20,15],[22,15],[22,12],[20,11],[15,9],[8,6],[6,.4]].map(([h,r])=>
          Array.from({length:37},(_,i)=>{
            const a=i*Math.PI/18,flute=Math.cos(6*a)*(h/23)**3;
            return [x+k*((r+flute)*Math.cos(a)+side*h*.07),k*(r+flute)*Math.sin(a),top-k*(h+flute*.42)];
          })),(j,i)=>j>=8?"tan":j>=6?"sky":j===5?"ice":j===2?"tan":"gold"));
        const z=top-k*29;
        parts.push(`l ${x} 0 ${top-9} ${x+side*2} 3 ${z} 1.5 tan;e ${x+side*2} 3 ${z} ${4*k} ${4*k} ${4*k} tan`);
      }
      return parts.join(";");
    })(),
    front: "",
  },
  16: { // 白峰の塩蔵守
    title: "塩入れ",
    story: "両肩の白い峰から、ひと振りぶんの岩塩を削り出す。赤い紐をきゅっと締めておじぎをすると、細かな塩がまんべんなく降りそそぐ。",
    flavor: "市場の干物には大きく一礼。おむすびひとつには、ほんの少しだけうなずく。",
    body: [0,19,21],
    omitBodyParts: ["r red","l red"],
    gearScale: 1,
    battleTurn: 106,
    back: (() => {
      // 瓶の厚底から肩にかけて八角の面を絞り、首で丸くする。
      const sides=[[-.56,1],[.56,1],[1,.56],[1,-.56],[.56,-1],[-.56,-1],[-1,-.56],[-1,.56],[-.56,1]];
      const parts=[
        motifSkin([[8,19,15],[10,23,18],[14,23,18],[16,22,17],[44,21,16],[49,20,15],[56,14,12],[61,14,12]].map(([z,w,d])=>
          sides.map(([x,y])=>[w*x,d*y,z])),(j,i)=>j<2?"ice":j===2||j===5?"foam":i%2?"foam":"iv"),
        motifShell([[57,14,13],[61,16,15],[63,19,18],[66,19,18],[67,18,17],[76,18,17],[78,17,16],[80,14,13],[81,.5,.5]],
          (j,i)=>j===3?"slate":j===4&&i%2?"ice":j===7?"foam":"steel",36),
        motifShell([[8,.5,.5],[8,20,16],[11,20,16]],"ice",12,.65),
        "r 0 0 58 15 1.8 z red",
        "s ice 1.5 -6,-17,37 -3,-17,40 4,-17,40 7,-17,37 7,-17,34 4,-17,32 -4,-17,30 -7,-17,27 -7,-17,24 -4,-17,21 4,-17,21 7,-17,24"
      ];
      for (const s of [-1,1]) {
        parts.push(motifShell([[1,8,10,4],[3,9,11,4],[7,8,10,3],[11,6,7,1]].map(([z,w,d,y])=>[z,w,d,s*14,y]),j=>j===0?"ink":"deep",12,.58));
        // 両肩に張り出す岩塩。結晶の傾きに沿って平らな割れ面をつなぐ。
        parts.push(motifSkin([[13,21,6,7],[19,26,12,12],[30,27,12,13],[41,30,10,10],[49,31,8,7],[61,30,.6,1]].map(([z,x,w,d],j)=>
          [[-1,0,0],[-.6,1,2],[.45,1,-2],[1,.15,-4],[.75,-.8,1],[-.45,-1,3],[-1,0,0]].map(([u,v,h])=>
            [s*(x+w*u),v*d,z+(j===5?0:h)])),(j,i)=>j===4||j===0?"ice":i===1||i===4?"iv":"foam"));
        parts.push(motifShell([[14,5,5],[17,8,7],[24,8,7],[30,4,4],[33,1,2]].map(([z,w,d])=>[z,w,d,s*30,11]),j=>j<2?"ice":"foam",7));
      }
      return parts.join(";");
    })(),
    front: [
      "s red 2.1 -14,6,58 -9,13,56 4,16,55 10,14,56 15,4,58;s red 2 6,16,55 12,19,52 16,18,46;s berry 1.8 6,16,55 5,19,50 8,20,47",
      ...[[0,0],[-10,0],[10,0],[-5,8],[5,8],[-5,-8],[5,-8]].map(([x,y])=>
        motifShell([[79,2.6],[80,2.6],[81,1.9],[80,1.55],[80,.4]].map(([z,r])=>[z,r,r,x,y]),j=>j<2?"foam":"ink",12))
    ].join(";"),
  },
  17: { // 鉄門の切符改め
    title: "駅改札",
    story: "六つの腰高い改札箱が三本の通路を作る。切符を入れると赤い羽根が開き、顔の下を人波がそれぞれのホームへ通っていく。",
    flavor: "三つの通路が同時に鳴ると、駅前の鳩まで同じ方向へ歩き出す。",
    body: [0,2,21],
    faceSurface: "b 0 17 15 12 4 9 2 iv",
    gearScale: 1.14,
    battleTurn: 112,
    // 六つの改札箱を、床レールと連続する上部の駅名板で一体の改札にする。
    back:"b -39 -6 19 5 14 15 2 deep;b -23 -6 19 5 14 15 2 deep;b -9 -6 19 5 14 15 2 deep;b 9 -6 19 5 14 15 2 deep;b 23 -6 19 5 14 15 2 deep;b 39 -6 19 5 14 15 2 deep;b 0 -6 6 49 14 3 2 deep;b 0 -6 37 49 14 5 2 steel;b 0 -6 47 49 14 6 2 iv;l -44 -6 37 -44 -6 52 2.5 steel;l 44 -6 37 44 -6 52 2.5 steel",
    front:"b -39 7 20 5 3 12 1 steel;b -23 7 20 5 3 12 1 steel;b -9 7 20 5 3 12 1 steel;b 9 7 20 5 3 12 1 steel;b 23 7 20 5 3 12 1 steel;b 39 7 20 5 3 12 1 steel;b 0 7 47 47 3 5 1 deep;l -34 9 25 -28 9 25 1.8 red;l -4 9 25 4 9 25 1.8 red;l 26 9 25 34 9 25 1.8 red;e -39 9 34 2.5 2 2.5 sun;e -23 9 34 2.5 2 2.5 sun;e -9 9 34 2.5 2 2.5 sun;e 9 9 34 2.5 2 2.5 sun;e 23 9 34 2.5 2 2.5 sun;e 39 9 34 2.5 2 2.5 sun",
  },
  18: { // 大沼どろん将
    title: "ハス池",
    story: "扇形の殻にためていた雨水を両脇から流し、長靴のまわりに小さなハス池を作る。干上がった沼から連れてきたおたまじゃくしが、葉の陰へ泳ぎ出す。",
    flavor: "長靴をそっと引き上げた。つま先の跡に、もう小さな尾が三つ揺れていた。",
    body: [0,5,7],
    retainWholeBody: true,
    fittings: {"t moss":[0,-1,3],"t lime":[0,-1,3]},
    gearScale: 1,
    faceSurface: "e 0 9 23 13 5 10 ice",
    battleTurn: 110,
    back: (() => {
      const parts=[];
      // 岸の浅瀬から長靴のそばへ、波紋ごとに水面を持ち上げる。
      const rings=[[.02,2],[.89,2],[1,4],[.98,6],[.91,6],[.86,5],[.76,6],[.63,6],[.57,7],[.53,6],[.38,6],[.32,8],[.02,7]];
      parts.push(motifSkin(rings.map(([r,z])=>Array.from({length:65},(_,i)=>{
        const a=i*Math.PI/32,k=r*(1+.05*Math.cos(5*a)+.035*Math.sin(3*a));
        return [55*k*Math.cos(a),41*k*Math.sin(a),z+.6*Math.cos(4*a+r*10)];
      })),(j,i)=>j<3?"sea":j===3||j===7||j===10?i%13<4?"foam":"ice":"sky"));
      for(const s of [-1,1]){
        parts.push(motifSkin([[22,-5,48,2],[27,-5,46,3],[32,-7,40,4],[36,-9,32,4],[38,-9,20,3],[41,-8,10,6],[46,-7,6,9]].map(([x,y,z,w])=>
          Array.from({length:17},(_,i)=>{
            const a=i*Math.PI/8;
            return [s*(x+2*Math.cos(a)),y+w*Math.sin(a),z+2*Math.cos(a)];
          })),(j,i)=>j>=5?"foam":i%4===0?"foam":"ice"));
      }
      return parts.join(";");
    })(),
    front: (() => {
      const parts=[];
      for(const [x,y,r,turn] of [[-35,11,14,2],[33,12,12,0],[19,-25,10,1],[-26,-20,10,4]]){
        parts.push(motifSkin([.04,.36,.83,1].map(t=>Array.from({length:29},(_,i)=>{
          const a=i*5.95/28+turn;
          return [x+r*t*Math.cos(a),y+r*t*.8*Math.sin(a),7+t*t*(3+1.4*Math.sin(5*a))];
        })),(j,i)=>i%4===0?"lime":"moss"));
      }
      // 外弁は反らせ、内弁は花芯を包むように立てる。
      for(let i=0;i<14;i++){
        const a=i<8 ? i*Math.PI/4 : (i-8)*Math.PI/3+.39,inner=i>=8;
        parts.push(motifSkin([[0,.5],[.25,4],[.56,5],[.83,3],[1,.25]].map(([t,w])=>
          [-1,-.5,0,.5,1].map(q=>{
            const r=(inner?7:14)*t+2*Math.sin(Math.PI*t)+q*q;
            return [-35+r*Math.cos(a)-w*q*Math.sin(a),11+r*Math.sin(a)+w*q*Math.cos(a),8+t*t*(inner?17:10)+3*q*q*t];
          })),(j,k)=>j===0?"iv":j===3?"gum":k===0||k===3?"pink":"iv"));
      }
      parts.push("e -35 11 20 4 4 4 sun");
      for(const [x,y,a] of [[-6,29,.25],[13,-23,2.7],[31,-14,1.1]]){
        const at=(u,v)=>[x+u*Math.cos(a)-v*Math.sin(a),y+u*Math.sin(a)+v*Math.cos(a),8];
        parts.push(`e ${x} ${y} 8 2.7 2.7 1.4 deep;s slate 1 ${at(1,0)} ${at(5,1)} ${at(8,-1)}`);
      }
      for(const [x,y,z,h] of [[-47,6,23,6],[43,14,22,7],[21,28,15,5],[-20,31,13,4],[9,-33,14,5]]){
        parts.push(`v ${x} ${y} ${z} 2.5 2.5 ${h*.7} sun;s foam 1 ${x},${y},${z-h} ${x},${y},${z+h};s foam 1 ${x-h*.7},${y},${z} ${x+h*.7},${y},${z};s foam 1 ${x},${y-h*.7},${z} ${x},${y+h*.7},${z}`);
      }
      return parts.join(";");
    })(),
  },
  19: { // 街区の回収要塞
    title: "ごみ収集車",
    story: "街角のごみ箱は、車輪のついた大きな回収車になった。後ろの口が開くと、ごみ箱自身が蓋を上げて街じゅうの荷を受け入れる。",
    flavor: "朝の角を曲がる音で、ごみ出しを忘れた寝坊助が飛び起きる。",
    body: [-4,2,52],
    gearScale: 1.34,
    battleTurn: 111,
    back: `e -26 -12 7 6.6 3.2 6.6 deep;e -26 -10.1 7 3.76 2 3.76 steel;e -26 10 7 6.6 3.2 6.6 deep;e -26 11.9 7 3.76 2 3.76 steel;
      e 12 -12 7 6.6 3.2 6.6 deep;e 12 -10.1 7 3.76 2 3.76 steel;e 12 10 7 6.6 3.2 6.6 deep;e 12 11.9 7 3.76 2 3.76 steel;
      b -4 -2 10 34 11 3 1 slate;b -26 -2 19 10 10 10 3 sea;b -26 -2 30 10 11 2 2 foam;b -26 8 24 7 1.5 4 1 deep;b -36 -2 23 1.3 6 3.5 1 sky;
      b -26 9 17 6 1.1 0.9 1 iv;e -35 7 14 2 2 1.5 gold;p sea -3 11 -15,13 -15,31 -10,37 9,37 18,30 21,18 15,13;
      p foam 8.4 1 -14,20 16,20 15,23 -14,23;l -11 9 13 -11 9 34 1.4 steel;l 10 9 13 10 9 34 1.4 steel;
      p deep -5 8 15,23 23,13 34,16 32,9 19,8 13,16;s sun 1.9 12,-13,32 20,-13,26 26,-13,16;s sun 1.9 12,3,32 20,3,26 26,3,16`,
    front: "",
  },
  20: { // 街を刻む大時計
    title: "時計塔",
    story: "街時計の文字盤が大時計塔の四方に開いた。針が十二時で重なると、広場の向こうの屋根まで鐘の音が届く。",
    flavor: "パンを出す手も新聞を畳む手も、今日は四つの時計の下でぴたりと合った。",
    body: [0,6,49],
    gearScale: 1.11,
    battleTurn: 109,
    voxelBounds: {"radius":72,"height":103},
    back: `b 0 -4 3 17 13 3 1 tea;b 0 -4 23 12 10 20 1 tan;b -12 -14 23 1.7 1.7 19 1 gold;b -12 6 23 1.7 1.7 19 1 gold;
      b 12 -14 23 1.7 1.7 19 1 gold;b 12 6 23 1.7 1.7 19 1 gold;b -7 6.4 24 1.7 1 13 0 wood;tri wood 0.95 -9,5.4,38 -5,5.4,38 -7,6.4,41;
      tri wood 0.95 -5,5.4,38 -5,7.4,38 -7,6.4,41;tri wood 0.95 -5,7.4,38 -9,7.4,38 -7,6.4,41;tri wood 0.95 -9,7.4,38 -9,5.4,38 -7,6.4,41;
      b 0 6.4 24 1.7 1 13 0 wood;tri wood 0.95 -2,5.4,38 2,5.4,38 0,6.4,41;tri wood 0.95 2,5.4,38 2,7.4,38 0,6.4,41;
      tri wood 0.95 2,7.4,38 -2,7.4,38 0,6.4,41;tri wood 0.95 -2,7.4,38 -2,5.4,38 0,6.4,41;b 7 6.4 24 1.7 1 13 0 wood;
      tri wood 0.95 5,5.4,38 9,5.4,38 7,6.4,41;tri wood 0.95 9,5.4,38 9,7.4,38 7,6.4,41;tri wood 0.95 9,7.4,38 5,7.4,38 7,6.4,41;
      tri wood 0.95 5,7.4,38 5,5.4,38 7,6.4,41;b 0 -4 43 16 14 2.4 1 gold;b 0 -4 52 14 12 9 1 tan;e 0 -17 53.5 8 1.4 8 iv;
      l 0 -18.5 54 0 -18.5 59 0.9 deep;l 0 -18.5 54 -4 -18.5 52 0.85 deep;e -14 -4 53.5 1.9 8 8 iv;l -16 -4 54 -16 -4 59 0.9 deep;
      l -16 -4 54 -16 0 52 0.85 deep;e 14 -4 53.5 1.9 8 8 iv;l 16 -4 54 16 -4 59 0.9 deep;l 16 -4 54 16 0 52 0.85 deep;
      b 0 -4 63 16 13 2 1 gold;tri slate 0.95 -15.8,-16.8,65 -10.2,-16.8,65 -13,-14,74;tri deep 0.95 -10.2,-16.8,65 -10.2,-11.2,65 -13,-14,74;
      tri slate 0.95 -10.2,-11.2,65 -15.8,-11.2,65 -13,-14,74;tri deep 0.95 -15.8,-11.2,65 -15.8,-16.8,65 -13,-14,74;
      tri slate 0.95 -15.8,3.2,65 -10.2,3.2,65 -13,6,74;tri deep 0.95 -10.2,3.2,65 -10.2,8.8,65 -13,6,74;
      tri slate 0.95 -10.2,8.8,65 -15.8,8.8,65 -13,6,74;tri deep 0.95 -15.8,8.8,65 -15.8,3.2,65 -13,6,74;
      tri slate 0.95 10.2,-16.8,65 15.8,-16.8,65 13,-14,74;tri deep 0.95 15.8,-16.8,65 15.8,-11.2,65 13,-14,74;
      tri slate 0.95 15.8,-11.2,65 10.2,-11.2,65 13,-14,74;tri deep 0.95 10.2,-11.2,65 10.2,-16.8,65 13,-14,74;
      tri slate 0.95 10.2,3.2,65 15.8,3.2,65 13,6,74;tri deep 0.95 15.8,3.2,65 15.8,8.8,65 13,6,74;
      tri slate 0.95 15.8,8.8,65 10.2,8.8,65 13,6,74;tri deep 0.95 10.2,8.8,65 10.2,3.2,65 13,6,74;b 0 -4 68 9 8 3 1 slate;
      tri deep 0.95 -10,-13,70 10,-13,70 0,-4,86;tri slate 0.95 10,-13,70 10,5,70 0,-4,86;tri deep 0.95 10,5,70 -10,5,70 0,-4,86;
      tri slate 0.95 -10,5,70 -10,-13,70 0,-4,86;l 0 -4 85 0 -4 90 1 gold`,
    front: "e 0 9 52 8 3 8 iv;f 0 52 4 calm",
  },
  21: { // 登り窯の火将
    title: "キューポラ",
    story: "薪窯の火が背の高い炉を駆け上がる。胴を一周する管から風を送り込むと、湯口から鉄が流れ出す。",
    flavor: "鉄が流れ始めると、町じゅうの鋳型が口を開けて待っている。",
    body: [-5,20,8],
    battleTurn: 110,
    gearScale: 1.35,
    voxelBounds: {radius: 81, height: 115},
    back: motifShell([[11,0],[11,17],[15,19],[23,20],[34,21],[45,19],[58,18],[62,19],[65,16],[75,14],[76,11],[67,10]].map(([z,r])=>[z,r,r,0,-8]),
      (j,i)=>j===10?"ink":j>6?"steel":i%5?"slate":"deep")+ `;r 0 -8 76 14 2 z deep;e 0 -8 76 11 11 1 ink;
      r 0 -8 15 19 2 z deep;r 0 -8 52 19 2 z deep;r 0 -8 63 18 1.5 z deep;
      r 0 -8 34 24 3 z steel;s steel 3 -24,-8,34 -30,-9,34 -34,-13,41 -34,-13,57;
      l 0 -32 34 0 -25 26 3 steel;l 24 -8 34 17 -8 26 3 steel;l -24 -8 34 -17 -8 26 3 steel;
      s deep 2 -16,-20,4 -12,-20,12 10,-20,12 16,-20,4;s deep 2 -17,4,4 -12,4,12 12,4,12 17,4,4;
      l -13 -20 2 -13 -20 15 4 deep;l 13 -20 2 13 -20 15 4 deep;l 13 4 2 13 4 15 4 deep;l -13 4 2 -13 4 15 4 deep;
      p deep 10 2 -9,44 -9,52 -5,56 5,56 9,52 9,44;e 0 12 49 6 1.3 4 red;e 0 13 48 4 1 2 sun`,
    front: `s deep 4 13,2,21 24,7,17 37,12,15;s red 2.8 13,3,24 24,7,20 37,12,18 40,13,14 42,15,4;
      s sun 1.5 13,5,25 24,9,21 37,14,19 41,15,14 43,17,4;e 43 15 2 10 6 2 apr;e 43 16 3 7 4 1 sun`,
  },
  22: { // 焼きたてコロネッタ
    title: "コロネ",
    story: "白いクリームのコロネが半周くるりと巻くと、隣にチョココロネが焼き上がる。ふっくら膨らんだ生地がくっついて、二つで一緒に駆け出す。",
    flavor: "焼きたてのうちは、片方が笑うたびに隣のチョコが少しとろける。",
    body: [-22,23,11],
    omitBodyParts: ["l tea","e tea","e tan","k tea"],
    gearScale: 1,
    battleTurn: 146,
    back: (() => {
      const parts=[];
      for (const side of [-1,1]) {
        // 太い巻き口を斜め前に向け、奥へ行くほど細くなる一本の生地。
        const point=(u,a,r)=>{
          const size=side>0?1.13:.9,x=size*r*Math.cos(a),z=size*r*Math.sin(a);
          const along=u+.25*z;
          return side>0
            ? [-12-.34*along+.94*x,24-.94*along-.34*x,32-.32*u+z]
            : [21-.47*along+.89*x,17-.89*along-.47*x,27-.32*u+z];
        };
        const rows=[];
        for(let i=0;i<=72;i++){
          const t=i/72,u=(side>0?57:46)*t;
          rows.push(Array.from({length:33},(_,j)=>{
            const a=j*Math.PI/16,phase=2*Math.PI*((side>0?3.25:2.25)*t+.85*t*t)+a;
            const rise=Math.pow(.5+.5*Math.cos(phase),.45);
            const swell=(2.1+1.45*Math.sin(a))*(1-.45*t);
            const r=(16-11*t+swell*rise)*Math.min(1,Math.sqrt((1-t)*12+.01));
            return point(u,a,r);
          }));
        }
        parts.push(motifSkin(rows,(i,j)=>{
          const t=(i+.5)/72,phase=2*Math.PI*((side>0?3.25:2.25)*t+.85*t*t)+(j+.5)*Math.PI/16;
          if(side<0&&i<16&&j>0&&j<16) return "wood";
          if(Math.cos(phase)<-.91) return "iv";
          return j>1&&j<15&&Math.cos(phase)>-.55?"tea":"tan";
        }));
        if(side<0){
          for(const [i,j] of [[3,6],[7,9],[10,4],[12,7],[5,11],[9,13]]){
            parts.push(`l ${rows[i][j].join(" ")} ${rows[i+3][j+1].join(" ")} 1.3 ${i%2?"pink":"iv"}`);
          }
        }
        const lip=[rows[0],...[[-3,16],[-5,13],[-5,10],[-3,9],[2,9]].map(([u,r])=>
          Array.from({length:33},(_,j)=>point(u,j*Math.PI/16,r)))];
        parts.push(motifSkin(lip,(i,j)=>side<0&&j<16&&i<3?"wood":i===0&&j<16?"tea":i<3?"tan":"iv"));
        if(side<0) parts.push(motifSkin([[3,10],[-4,9],[-7,7],[-9,4],[-10,.4]].map(([u,r],i)=>
          Array.from({length:33},(_,j)=>{
            const a=j*Math.PI/16;
            return point(u,a,r*(1+.1*Math.sin(6*a+i)));
          })),(i,j)=>i===2&&j<8?"tea":"wood"));
      }
      return parts.join(";");
    })(),
    front: "e -12 21 6 7 8 6 tea;e 14 16 6 7 8 6 tea",
  },
  23: { // 熾火の大鴉
    title: "鴉",
    story: "翼を高く掲げ、風切羽の間に風を通してふわりと降り立つ。翼の奥で守ってきた熾火が、羽先まで赤く透ける。",
    flavor: "朝いちばんのかまどに火を届けたあと、灰の上に細い爪の跡が残った。",
    gearScale: 1,
    voxelBounds: {radius: 86, height: 104},
    body: [0,0,15],
    omitBodyParts: ["e tea","e sun","l ink","f fierce"],
    battleTurn: 98,
    back: (() => {
      // 羽軸を境に両側の羽弁を湾曲させ、先端に向かって細くする。
      function feather(base,tip,width,side,heat=0,tail=false) {
        const rows=[[0,.38],[.26,.9],[.54,1],[.77,.76],[.93,.38],[1,.025]];
        return motifSkin(rows.map(([t,w])=>{
          const bend=Math.sin(Math.PI*t);
          const [x,y,z]=base.map((v,i)=>v+(tip[i]-v)*t);
          return [-1,-.52,0,.6,1].map(q=>{
            const b=q*w*width;
            return tail ? [x+b,y+q*2,z+3*bend-q*q*2] :
              [side*(x+3*bend-b*.6),y+5*bend-q*q*2.3+b*.48,z+4*bend+b*.8];
          });
        }),(j,i)=>heat&&j===3&&i===1?"apr":heat&&j>=3&&i===2?"red":heat&&j===2&&i===1?"berry":i===0||i===3?"ink":"deep",1.25);
      }
      const parts=[];
      for(let i=-3;i<=3;i++) parts.push(feather([i*2,-9,31],[i*7,-53+Math.abs(i)*3,15+Math.abs(i)*1.5],6,1,0,true));
      parts.push(motifShell([[16,4,7,-5],[19,11,14,-5],[27,16,22,-6],[36,19,22,-3],[44,18,19,1],[50,14,15,6],[57,12,12,10],[60,8,8,11]].map(([z,w,d,y])=>[z,w,d,0,y]),(j,i)=>i%6===0&&j<4?"deep":"ink",24));
      for(const s of [-1,1]){
        // 肩から手首へ続く翼の前縁。先の長い初列風切は一枚ずつ開く。
        parts.push(motifSkin([[10,1,40,10],[18,0,45,12],[30,-5,49,11],[41,-4,58,8],[49,-6,64,4],[53,-9,66,1]].map(([x,y,z,w])=>
          Array.from({length:17},(_,i)=>[s*x,y+w*.72*Math.cos(i*Math.PI/8),z+w*Math.sin(i*Math.PI/8)])),(j,i)=>i<6?"deep":"ink"));
        [[55,-10,89],[65,-14,84],[72,-17,76],[75,-20,66],[73,-23,56],[67,-25,47],[59,-27,40],[50,-28,35],[40,-28,32],[30,-26,30]].forEach((tip,i)=>{
          parts.push(feather([Math.max(12,40-i*3),-4,56-i*2],tip,i<5?7:8,s,i<6));
        });
        for(let i=0;i<6;i++) parts.push(feather([13+i*4,4,44+i*2.4],[25+i*5,-14,30+i*4.6],5,s));
        const lead=s>0?4:-3;
        parts.push(`s deep 3.2 ${s*8},0,25 ${s*10},7,18 ${s*11},3,12 ${s*12},${10+lead},5`);
        for(const toe of [-1,0,1]){
          const x=12*s+toe*6,y=lead+(toe?20:24);
          parts.push(`s slate 1.65 ${12*s},${10+lead},5 ${x},${y-3},4 ${x},${y},3;s ink 1 ${x},${y},3 ${x},${y+2},1`);
        }
        parts.push(`s ink 1.7 ${12*s},${10+lead},5 ${14*s},${4+lead},4 ${15*s},${1+lead},2`);
      }
      return parts.join(";");
    })(),
    front: (() => {
      const parts=[motifShell([[43,8,9,11],[48,14,13,12],[55,17,16,13],[63,16,16,13],[69,13,13,12],[73,8,9,11],[74,.6,1,10]].map(([z,w,d,y])=>[z,w,d,0,y]),(j,i)=>j>3||i%12===0?"deep":"ink",24)];
      // 隆起した額の下で上嘴を厚くし、嘴先だけを下へ曲げる。
      for(const upper of [true,false]){
        parts.push(motifSkin([[21,11,56,7],[28,10,55,7],[35,8,54,6],[43,5,53,4],[49,2,51,2],[52,.45,49,.4]].map(([y,w,z,h])=>
          Array.from({length:13},(_,i)=>{
            const a=i*Math.PI/12;
            return [w*Math.cos(a),y,z+(upper?h:-h*.64)*Math.sin(a)+(upper?0:-1.3)];
          })),(_,i)=>upper&&i===5?"slate":upper&&i>=3&&i<9?"deep":"ink"));
      }
      for(const s of [-1,1]){
        for(let i=0;i<3;i++){
          parts.push(motifSkin([[0,2],[.3,5],[.65,4],[1,.3]].map(([t,w])=>{
            const x=s*(7+i*3-4*t),y=22-i*2+3*Math.sin(t*Math.PI),z=51-i*3-15*t;
            return [[x-w,y-3,z],[x,y,z+1],[x+w,y-3,z]];
          }),(_,j)=>j?"ink":"deep"));
        }
        parts.push(`e ${s*11} 25 62 5.1 4.2 5.2 sun;e ${s*11} 27 62 3.5 2.9 3.8 ink;e ${s*10} 30 63 1.55 1.3 1.55 foam`,
          `s deep 2.1 ${s*6},27,65 ${s*12},24,67 ${s*15},20,66;s berry 1 ${s*9},29,54 ${s*7},35,53 ${s*4},43,52`);
      }
      return parts.join(";");
    })(),
  },
  24: { // 蒸気圧の鉄将
    title: "新幹線",
    story: "蒸気をためて走り出すと、アイロンの先が白い団子鼻に変わる。青い帯が横丁をひと回りする間に、敷き詰めた布のしわがすっかり伸びる。",
    flavor: "始発の合図は、糊のきいたシーツが風にはためく音。",
    body: [0,78,14],
    omitBodyParts: ["v red","r deep","b steel","l ink"],
    gearScale: 1,
    voxelBounds: {radius:100,height:100},
    back: (() => {
      // 後端から鼻先まで、床下・窓帯・肩・屋根を同じ断面列でつなぐ。
      const sections=[
        [-78,22,9,52],[-75,25,7,55],[-67,25,7,55],[8,25,7,55],
        [20,25,7,56],[29,25,7,55],[36,25,7,52],[42,24,7,47],
        [48,23,7,42],[59,22,7,38],[68,20,8,34],[74,17,10,32],
        [78,13,13,30],[80,9,15,28],[81,3,19,25]
      ];
      const edge=([y,w,b,h],s)=>[
        [0,y,b],[s*w*.78,y,b],[s*w*.94,y,b+2],[s*w,y,b+(h-b)*.18],
        [s*w,y,b+(h-b)*.25+Math.min((h-b)*.2,Math.max(0,y-48)*.16)],[s*w,y,b+(h-b)*.48],[s*w,y,b+(h-b)*.75],
        [s*w*.96,y,b+(h-b)*.84],[s*w*.80,y,b+(h-b)*.94],[s*w*.48,y,h-1],[0,y,h]
      ];
      const parts=["b 0 -21 31 25 56 23 10 iv","e 0 36 27 23 33 17 iv","e 0 61 22 19 18 11 iv",
        "b 0 -21 36 25 56 5 2 sky"];
      for(const s of [-1,1]){
        parts.push(motifSkin(sections.map(row=>edge(row,s)),(j,i)=>{
          if(i<2) return j<8?"slate":"sky";
          if(i===2||i===3) return "sky";
          if(i===5&&j<6) return "sky";
          return i>7?"foam":"iv";
        },1.4));
        // 客室の窓を青帯の内側に収める。
        for(const y of [-66,-53,-40,-27,-14,-1]){
          parts.push(motifSkin([[-4,3],[-3,4],[3,4],[4,3]].map(([d,h])=>
            [[s*26.3,y+d,36-h],[s*26.3,y+d,36+h]]),"ink",.85));
        }
        parts.push(`s steel 1.1 ${s*26},10,19 ${s*26},10,43 ${s*25},11,47 ${s*25},21,47 ${s*26},22,43 ${s*26},22,19 ${s*26},10,19`,
          `s deep 2.5 ${s*26},16,33 ${s*26},16,40`);
        // 運転室正面の窓は、屋根の丸みに沿って側面へ折り込む。
        parts.push(motifSkin([[1,50,40,36,54],[10,49,40,35,54],[17,46,39,33,52],[21,41,40,31,49],[24,36,39,28,46],[26,27,38,26,44]].map(([x,y,z,u,v])=>
          [[s*x,y,z],[s*x,u,v]]),j=>j===3?"slate":"deep",1.2));
        // 先頭の左右灯と、床下に引き込んだ二組の台車。
        parts.push(`e ${s*15} 73 24 5 4 5 slate;e ${s*15} 75 24 4 3 4 sun;e ${s*15} 77 25 1.6 1 1.6 foam`);
        for(const y of [-64,-43,16,37]){
          parts.push(motifSkin([[14,.5],[14,7],[17,7],[19,6],[19,3],[20,2.8],[20,.5]].map(([x,r])=>
            Array.from({length:17},(_,i)=>[s*x,y+r*Math.cos(i*Math.PI/8),7+r*Math.sin(i*Math.PI/8)])),j=>j>3?"steel":"ink"));
        }
      }
      const end=sections[0];
      parts.push("s iv 1.3 0,51,40 0,37,54");
      parts.push(motifSkin([-1,1].map(s=>edge(end,s).slice(1,-1)),(_,i)=>i===4?"sky":i<2?"slate":"iv"),
        "tri iv .95 -10.56,-78,51 0,-78,52 10.56,-78,51",
        "s steel 2 -8,-79,10 -8,-79,37 -6,-79,40 6,-79,40 8,-79,37 8,-79,10",
        "p deep -79 1 -6,11 6,11 6,37 -6,37");
      return parts.join(";");
    })(),
    front: "",
  },
  25: { // 七味の大鋏
    title:"はさみ",
    story:"二枚の銀の刃を大きく開き、赤い実を半分に切る。下の二つの丸い持ち手を動かすと、中央の金の留め金が回る。",
    flavor:"鋏が鳴るたび、空に散った種が屋台の湯気へ吸い込まれていった。",
    gearScale:1.48,
    voxelBounds: {radius: 82, height: 122},
    body:[-1,5,18],
    back:`p steel -4 1.4 -4,32 -12,38 -37,78 -5,49 3,37;p iv -4 1.1 -11,40 -37,78 -5,49;p steel 0 1.4 4,32 12,38 37,78 5,49 -3,37;p iv 1 1 11,40 37,78 5,49;e 0 -4 35 10 8 10 gold;l -13 -4 19 0 -4 35 6 red;l 13 -4 19 0 -4 35 6 red;
      l -13 -4 19 -13 4 19 6 red;l 13 -4 19 13 4 19 6 red;l 0 -4 35 0 4 35 7 gold`,
    front:`
      e -13 5 18 9 2 9 red;e 13 5 18 9 2 9 red;e -13 6 18 4 2 4 void;e 13 6 18 4 2 4 void;e 0 6 35 6 2 6 sun`,
  },
  26: { // 大腹の汽笛釜
    title: "電気ポット",
    story: "やかんの注ぎ口を胸元に引き寄せ、花柄の胴に湯を蓄える。頭のボタンをひと押しすれば、傾けずにお茶を注げる。",
    flavor: "最後の一杯になると、花の隣の水位窓が夕焼け色になる。",
    body: [0,16,5],
    gearScale: 1.26,
    battleTurn: 98,
    back: motifShell([[1,0],[1,20],[4,22],[7,21],[9,20],[41,21],[46,22],[49,20],[51,18],[53,20],[56,18],[58,12],[58,0]].map(([z,r])=>[z,r,r,0,-6]),
      (j,i)=>j<=2||j===8||j===9?"deep":j<6?"iv":j===10?"foam":"steel",32)+`;e 0 -6 57 13 13 3 foam;e 0 -6 60 9 9 2 red;
      s deep 2.5 -21,-6,43 -23,-11,57 -20,-15,66 -13,-16,70 13,-16,70 20,-15,66 23,-11,57 21,-6,43;
      e -21 -6 42 3 4 4 gold;e 21 -6 42 3 4 4 gold;
       `+motifShell([[36,3,3,0,31],[46,4,4,0,31],[47,6,9,0,23],[50,9,12,0,21],[55,9,11,0,19],[57,5,8,0,16],[57,0,0,0,16]],j=>j?"deep":"steel",14,.68)+`;
      l 0 15 26 0 15 41 2.5 steel;l 0 17 27 0 17 38 1.4 sky`,
    front: [-1,1].flatMap(side => {
      const x=side*15;
      return [`s moss 1.2 ${x},9,15 ${x+side*2},8,22 ${x},9,31`,
        `e ${x+side*3} 6 20 3 2 2 lime`, `e ${x} 9 34 3 2 5 red`,
        `e ${x-3*side} 12 31 3 2 3 apr`, `e ${x+3*side} 6 31 3 2 3 apr`,
        `e ${x} 10 29 3 2 3 red`,`e ${x} 11 32 2 2 2 sun`];
    }).join(";"),
  },
  27: { // 不夜の灯台長
    title: "ランタン",
    story: "夜回りの小さな灯が、風を味方につけるランタンになった。両脇の赤い管を下りた空気が芯に届き、海風が吹く夜にも港の道を照らす。",
    flavor: "夜回りが戻るころ、町の窓に残った小さな火がひとつずつランタンへうなずき返す。",
    battleTurn: 101,
    gearScale: 1,
    voxelBounds: {radius: 58, height: 166},
    body: [0,18,26],
    omitBodyParts: ["t slate","t sky","v red","e sun","e gold"],
    back: (() => {
      const parts=[];
      // 巻き縁、タンク、火口、ガラスのホヤ、通気筒を同軸で積む。
      const lathe=profile=>profile.slice(1).forEach(([top,r],i)=>{
        const [base,b,color]=profile[i];
        parts.push(`t 0 0 ${base} ${top-base} ${b} ${r} 1 ${color}`);
      });
      lathe([[1,26,"deep"],[3,30,"deep"],[5,30,"red"],[7,28,"red"],
        [14,27,"red"],[15,27,"tea"],[17,25,"red"],[18,25,"red"],[22,18,"red"],[22.5,11,"deep"],
        [27,11,"gold"],[29,18,"deep"],[32,18]]);
      lathe([[32,15,"apr"],[35,20,"sun"],[39,23,"gold"],[47,24,"gold"],[55,23,"gold"],
        [65,20,"gold"],[73,19,"gold"],[77,20]]);
      lathe([[75,20,"deep"],[78,23,"red"],[79,22,"red"],[82,16,"tea"],[84,15,"red"],
        [94,15,"deep"],[95,18,"red"],[98,18,"red"],[105,17,"red"],[106,13,"deep"],
        [111,12,"deep"],[112,19,"gold"],[113,19,"red"],[116,10,"red"],[117,1]]);
      for(let i=0;i<12;i++){
        const a=Math.PI*i/6;
        parts.push(`e ${15*Math.cos(a)} ${15*Math.sin(a)} 89 1.6 1.6 2.2 ink`);
      }
      for(const s of [-1,1]){
        const path=(color,r,points)=>parts.push(`s ${color} ${r} `+points.map(([x,y,z])=>[x*s,y,z]).join(" "));
        path("red",4.3,[[16,0,19],[28,0,22],[33,0,26],[35,0,32],[29,0,91],[27,0,96],[23,0,99],[16,0,99]]);
        parts.push(`e ${s*29} 0 96 5 5 5 deep;e ${s*29} 4 96 3 2 3 gold`);
        path("deep",1.65,[[29,3,96],[36,2,100],[35,1,122],[32,0,134],[25,0,143],[14,0,150],[0,0,153]]);
        path("gold",1.4,[[5,0,116],[8,0,124],[7,0,128],[4,0,130],[0,0,130]]);
        // 保護線は背面で交差し、正面は火口の下を回る。
        path("deep",1.1,[[34,0,32],[23,10,31],[13,16,32],[0,18,32]]);
        path("deep",1.1,[[34,0,32],[23,-10,36],[16,-19,45],[0,-24,57],[-15,-15,66],[-21,0,70],[-16,14,73],[0,20,75]]);
        path("iv",1.35,[[16,14,39],[19,15,46],[18,14,55],[15,12,65]]);
      }
      parts.push("r 0 0 6 29 1.3 z gold;r 0 0 96 18 1.3 z gold",
        "s tea 3 -12,0,150 0,0,153 12,0,150",
        "l 12 16 16 15 21 21 5.5 deep;l 15 21 21 16 23 23 5 gold");
      return parts.join(";");
    })(),
    front: "",
  },
  28: { // 紫煙の管頭領
    title: "五本煙突",
    story: "低い工場の屋根から、五本の煙突がまっすぐ立つ。それぞれの先で白い煙が丸くほどける。",
    flavor: "朝の一番高い管からだけ、昨日より少し甘い煙が出た。",
    body: [0,17,20],
    gearScale: 1.15,
    battleTurn: 112,
    voxelBounds: {radius: 72, height: 109},
    back: `b 0 -8 17 42 20 11 4 clay;b 0 -8 29 38 18 6 3 deep;r 0 -9 29 35 2 y steel;
      l -24 -8 28 -24 -8 55 7 deep;l -12 -8 28 -12 -8 62 7 deep;l 0 -8 28 0 -8 69 7 deep;l 12 -8 28 12 -8 62 7 deep;l 24 -8 28 24 -8 55 7 deep;
      r -24 -8 55 8 2 y steel;r -12 -8 62 8 2 y steel;r 0 -8 69 8 2 y steel;r 12 -8 62 8 2 y steel;r 24 -8 55 8 2 y steel;
      e -24 -8 64 7 6 7 ash;e -12 -8 71 7 6 7 ash;e 0 -8 78 7 6 7 ash;e 12 -8 71 7 6 7 ash;e 24 -8 64 7 6 7 ash`,
    front: `b 0 3 18 40 2 10 1 clay;r 0 3 29 35 1.8 y steel;
      e -24 2 55 5 2 4 void;e -12 2 62 5 2 4 void;e 0 2 69 5 2 4 void;e 12 2 62 5 2 4 void;e 24 2 55 5 2 4 void;e 0 3 20 12 2 6 sun`,
  },
  29: { // 炉風の大団扇
    title:"七枚扇子",
    story:"七枚の大きな扇面が一つの要から開き、炉へ風を送る。柄をひねると、七つの火が順に息を始める。",
    flavor:"扇が一度ひらくと、七つの炉口の赤が花びらみたいに順番にふくらんだ。",
    gearScale:1.42,
    body:[4,5,15],
    back:"p red -5 3 0,19 -36,25 -31,37 -7,28;p apr -5 3 0,19 -30,38 -22,49 -5,29;p sun -5 3 0,19 -14,50 -4,57 2,30;p red -5 3 0,19 -3,57 8,56 6,30;p sun -5 3 0,19 9,56 18,50 6,30;p apr -5 3 0,19 22,49 31,38 5,29;p red -5 3 0,19 31,37 36,25 7,28;s red 3 -36,-5,25 -30,-5,38 -21,-5,49 -4,-5,57 8,-5,56 21,-5,49 30,-5,38 36,-5,25;l 0 -4 19 -34 -4 26 2 wood;l 0 -4 19 -28 -4 39 2 wood;l 0 -4 19 -12 -4 51 2 wood;l 0 -4 19 4 -4 57 2 wood;l 0 -4 19 18 -4 50 2 wood;l 0 -4 19 30 -4 38 2 wood;l 0 -4 19 35 -4 26 2 wood;e 0 -3 20 9 8 8 gold;r 0 -4 20 7 2 y gold;l 0 -4 18 0 -4 1 4 wood",
    front:"s sky 2.2 -32,-2,24 -23,0,28 -14,2,29;s sky 2.2 32,-2,24 23,0,28 14,2,29;s foam 1.8 -26,-1,36 -18,1,40 -11,2,39;s foam 1.8 26,-1,36 18,1,40 11,2,39;e -22 -2 13 3 2 3 sun;e 0 -2 11 3 2 3 sun;e 22 -2 13 3 2 3 sun",
  },
  30: { // 黒炭だるま蔵
    title: "石油ストーブ",
    story: "炭を運んでいた丸い体が、仲間の集まるストーブになった。前と後ろの窓からのぞく火が、背中合わせに座った仲間まで暖める。",
    flavor: "雪の朝、小窓の前に集まった靴だけが先に乾いた。",
    body: [0,10,14],
    faceSurface: "b 0 13 14 12 4 8 4 iv",
    omitBodyParts: ["k deep","b slate","b wood","b ash","e deep","v ink","v slate"],
    gearScale: 1,
    battleTurn: 101,
    voxelBounds: {radius: 56, height: 110},
    back: (() => {
      // 置台から燃焼筒、天板までの断面。
      const profile=[
        [1,36,"ink"],[3,40,"deep"],[5,40,"ink"],[6,34,"ink"],
        [8,34,"deep"],[19,34,"deep"],[22,31,"ink"],[23,23,"slate"],
        [25,22,"ink"],[35,22,"deep"],[37,24,"ink"],[40,24,"tea"],
        [42,19,"red"],[48,19,"sun"],[65,19,"red"],[70,19,"tea"],
        [72,21,"ink"],[76,24,"deep"],[79,24,"ink"],[80,30,"slate"],
        [82,30,"deep"],[84,28,"ink"],[85,23,"deep"],[86,22]
      ];
      const parts=profile.slice(1).map(([top,r],i)=>{
        const [base,b,color]=profile[i];
        return `t 0 0 ${base} ${top-base} ${b} ${r} 1 ${color}`;
      });
      // 黒い外筒の正面と背面に火の見える窓を開ける。
      parts.push("t 0 0 40 9 23 23 1 deep;t 0 0 67 6 23 23 1 deep");
      for(let i=0;i<32;i++){
        const a=i*Math.PI/16, x=Math.sin(a), y=Math.cos(a);
        if(Math.abs(x)>.63) parts.push(`l ${21*x} ${21*y} 48 ${21*x} ${21*y} 68 2.6 deep`);
      }
      for(const s of [-1,1]){
        parts.push(`s slate 1.4 -15,${s*17},49 -8,${s*22},49 0,${s*23},49 8,${s*22},49 15,${s*17},49 15,${s*17},67 8,${s*22},67 0,${s*23},67 -8,${s*22},67 -15,${s*17},67 -15,${s*17},49`);
      }
      for(let i=0;i<16;i++){
        const a=(i+.5)*Math.PI/8, x=Math.sin(a), y=Math.cos(a);
        // 縦格子を上下の縁へ折り返す。
        const rail=[[24,37],[29,39],[29,76],[27,80]];
        parts.push("s steel 1 "+rail.map(([r,z])=>[r*x,r*y,z]).join(" "),
          `l ${22*x} ${22*y} 84 ${26*x} ${26*y} 83 1.35 ink`,
          `l ${22*x} ${22*y} 28 ${22*x} ${22*y} 32 1.2 slate`,
          `l ${19*x} ${19*y} 50 ${19*x} ${19*y} ${59+6*Math.cos(i*2)} 2 gold`);
      }
      for(const z of [40,47,75]) parts.push(`r 0 0 ${z} 29 1 z slate`);
      parts.push("r 0 0 7 34 1 z slate;r 0 0 85 18 1 z slate",
        "l -15 19 22 -17 22 26 5 steel;l -17 22 26 -18 24 27 4 deep;l -18 26 28 -18 26 30 1 red",
        "t 19 17 21 2 5 5 1 steel;t 19 17 23 2 4 4 1 ink");
      return parts.join(";");
    })(),
    front: "",
  },
  31: { // 灯し星マッチカ
    title: "マッチ",
    story: "妹たちに届けた小さな星が、今夜はマッチカのもとに帰ってきた。ひとつに重なった火は、星の形に大きく開いて夜道を照らす。",
    flavor: "マッチ箱のすきまから、妹たちがいっせいに「見えた！」と手を振った。",
    voxelBounds: {radius: 68, height: 128},
    body: [0,14,0],
    faceSurface: "e 0 0 38 12 9 13 red;e 0 6 37 9 5 8 iv",
    gearScale: 1,
    battleTurn: 108,
    back: (() => {
      const parts=["e 0 7 59 12 5 13 iv;e 0 -14 59 10 4 11 iv"];
      // 五つの先端を丸め、中心に向かって両面をふくらませる。
      const rim=[[0,40],[3,38],[13,17],[36,14],[39,11],[38,8],[21,-8],
        [26,-31],[24,-34],[21,-34],[0,-23],[-21,-34],[-24,-34],[-26,-31],
        [-21,-8],[-38,8],[-39,11],[-36,14],[-13,17],[-3,38],[0,40]];
      const layers=[[-18,.02,"iv"],[-17,.44,"gold"],[-14,.76,"sun"],[-10,.94,"red"],
        [-6,1,"red"],[-2,.94,"sun"],[2,.76,"gold"],[6,.54,"iv"],[10,.32,"iv"],[11,.02]];
      parts.push(motifSkin(layers.map(([y,k])=>rim.map(([x,z])=>[x*k,y,59+z*k])),j=>layers[j][2],1.35));
      // 火の尾は星の先から細くなりながら風下へなびく。
      const flame=(rows,color)=>parts.push(motifShell(rows.map(([x,y,z,r])=>[z-1,r,r*.83,x,y]),color,16));
      flame([[0,9,40,8],[0,9,50,13],[-2,10,57,11],[-3,11,64,7],[1,10,73,3],[2,9,79,.5]],"gold");
      flame([[0,16,46,5],[-1,16,53,8],[-3,16,59,5],[-2,15,66,.5]],"iv");
      flame([[0,-7,78,9],[-3,-7,88,12],[-4,-6,96,10],[0,-5,104,7],[6,-4,111,4],[7,-4,123,.6]],"sun");
      flame([[0,1,81,5],[-3,1,90,7],[-4,1,96,5],[0,1,103,2],[1,1,107,.5]],"gold");
      for(const s of [-1,1]){
        flame([[s*25,-6,63,6],[s*32,-6,69,7],[s*37,-7,76,5],[s*38,-8,88,.5]],"red");
        flame([[s*25,0,66,4],[s*31,-1,70,5],[s*35,-3,76,3],[s*38,-6,83,.5]],"sun");
        parts.push(`v ${s*25} 3 66 4 3 6 iv`);
      }
      return parts.join(";");
    })(),
    front: "",
  },
  32: { // 火の輪うず貝
    title: "火の巻貝",
    story: "背負った貝殻が大きく巻き、奥の火を渦に沿って運ぶ。最後のひと巻きから、湯気が輪になって飛び出す。",
    flavor: "一周するたびに、ぱちんと栗のはぜる音がする。",
    body: [-20,15,0],
    gearScale: 1.12,
    retainWholeBody: true,
    battleTurn: 104,
    back: (() => {
      const rows=Array.from({length:113},(_,i)=>{
        const angle=i*Math.PI/28,radius=2+26*(i/112)**1.6;
        return Array.from({length:17},(_,j)=>{
          const a=j*Math.PI/8,d=radius+(2+radius*.39)*Math.cos(a);
          return [d*Math.cos(angle),-6+(15-radius*.17)*Math.sin(a),34+d*Math.sin(angle)];
        });
      });
      return motifSkin(rows,(i,j)=>i%11===1?"iv":j%8<2?"clay":"apr",1.15);
    })(),
    front: `s red 4 29,-5,34 33,-6,44 29,-6,53 34,-6,63;s sun 2 29,-1,34 33,-2,44 29,-2,53;
      s foam 1.5 33,-6,65 27,-6,71 18,-6,71 15,-6,66 20,-6,63 24,-6,66`,
  },
  33: { // 炉端の大格子
    title:"回転焼き網",
    story:"開いた焼き網の下に赤い炭火を並べ、横の取っ手で網を回す。串は格子の上でゆっくり焼ける。",
    flavor:"夜市の最後の串が金色になった時、筒の内側から古い噂まで香ばしく聞こえた。",
    gearScale:1.3,
    body:[50,18,16],
    faceSurface:"e 0 8 22 8 5 7 iv",
    back:`b 0 -7 17 31 18 4 2 ink;b 0 -7 22 28 15 3 1 deep;
      e -18 -12 26 6 5 3 red;e -6 -12 27 6 5 3 apr;e 7 -12 26 6 5 3 red;e 19 -12 27 6 5 3 sun;
      e -12 0 27 6 5 3 apr;e 1 0 26 6 5 3 red;e 14 0 27 6 5 3 sun;
      l -27 -20 19 -27 -20 7 2.8 steel;l 27 -20 19 27 -20 7 2.8 steel;l -27 6 19 -27 6 7 2.8 steel;l 27 6 19 27 6 7 2.8 steel`,
    front:`s steel 2.6 -31,-21,34 31,-21,34 31,7,34 -31,7,34 -31,-21,34;
      l -27 -15 34 27 -15 34 1.4 steel;l -27 -7 34 27 -7 34 1.4 steel;l -27 1 34 27 1 34 1.4 steel;
      l -20 -19 34 -20 5 34 1.4 steel;l -10 -19 34 -10 5 34 1.4 steel;l 0 -19 34 0 5 34 1.4 steel;l 10 -19 34 10 5 34 1.4 steel;l 20 -19 34 20 5 34 1.4 steel;
      s wood 1.5 -25,-12,39 25,-12,39;e -11 -12 39 4 2 3 apr;e 1 -12 39 4 2 3 sun;e 13 -12 39 4 2 3 apr;
      s wood 1.5 -25,0,39 25,0,39;e -12 0 39 4 2 3 sun;e 0 0 39 4 2 3 apr;e 12 0 39 4 2 3 sun;
      l -31 -7 34 -44 -7 34 2.2 wood;e -46 -7 34 4 3 4 wood`,
  },
  34: { // 鉄面の鍛冶頭
    title: "鍛冶屋の大槌",
    story: "水色ののぞき窓を残した鉄面で火色を読み、右手で支えた大槌を肩より高く掲げる。厚い鉄も一打で平らになり、まわりに火花が短く散る。",
    flavor: "槌の音が止まると、面の窓には真新しい星が一つだけ映っていた。",
    body: [0,4,20],
    gearScale: 1,
    voxelBounds: {radius:92,height:130},
    battleTurn: 111,
    back: `e 0 -1 24 21 12 16 slate;
      k 20 1 28 10 9 8 slate;
      k 22 3 20 7 8 6 sun;
      b 0 0 47 22 10 4 2 slate;
      a 12 -1 48 24 -1 55 4 sun;
      a 24 -1 55 26 0 59 2.5 sun;
      v 0 4 52 5 3 6 sun;
      l 12 8 32 35 -5 60 4.6 wood;
      b 36 -5 65 24 14 14 3 steel;
      b 36 -5 65 16 16 14 4 ash;
      b 36 -5 65 8 17 16 4 deep`,
    front: `e 11 8 32 4.8 3.8 3.8 sun;
      b 36 3 65 18 2.2 9 2 foam;
      s sun 1.8 21,3,53 26,4,58 21,3,62;
      s gold 1.4 47,3,54 52,4,59 47,3,64`,
  },
  35: { // 炭床の串奉行
    title:"串焼き",
    story:"炭床を離れた奉行が、両手で特大の串焼きを掲げる。ひと振りでたれがじゅっと香り、遠くの仲間まで駆け足になる。",
    flavor:"旗を振るより早く、串焼きをひと振り。夜店の前にはたちまち行列ができる。",
    gearScale:1,
    body:[0,4,16],
    omitBodyParts:["e deep","r red","l wood","e moss","e pink","e apr","f fierce"],
    battleTurn:118,
    voxelBounds:{radius:110,height:124},
    back:(()=>{
      const parts=["e 0 0 14 21 14 13 deep;t 0 0 5 13 21 19 .74 wood",
        "k 11 3 4 8 10 4 ink;k 11 6 6 7 8 3 slate",
        "e 0 4 31 19 18 19 iv;r 0 4 42 16 2.5 z red",
        "s red 2.8 -10,-8,42 -18,-14,40 -23,-15,35;s red 2.6 -10,-8,42 -18,-12,45 -23,-13,46",
        "b 0 14 12 10 2 7 2 deep;l -8 16 8 8 16 8 1 gold"];
      // 焼き上がった一本を、具の外側で支える。
      const point=(t,u=0,v=0)=>[t*.95-u*.16,v+17-.09*t,85+t*.16+u*.98];
      for(const s of [-1,1]){
        const palm=point(s*60);
        parts.push(`s wood 6 ${s*15},0,19 ${s*34},4,24 ${s*48},${palm[1]*.83},48 ${palm}`,
          `l ${s*16} 0 19 ${s*31} 0 24 10 deep`,
          `l ${s*30} 0 23 ${s*35} 0 26 10 slate`,
          `e ${palm.join(" ")} 7 7 7 iv`,`e ${s*50} ${palm[1]+4} ${palm[2]-3} 4 4 5 iv`);
      }
      const line=(a,b,r,c)=>parts.push(`l ${point(...a).join(" ")} ${point(...b).join(" ")} ${r} ${c}`);
      line([-93],[79],2.4,"gold");
      line([-93],[-69],3.3,"tea");
      line([79],[85],1.35,"tea");
      for(const [i,t] of [-37,0,37].entries()){
        const d=i===1?-1:1;
        const lump=(a,u,v,x,y,z,c)=>parts.push(`e ${point(t+a,u,v).join(" ")} ${x} ${y} ${z} ${c}`);
        parts.push(`b ${point(t).join(" ")} 11 12 11 6 clay`);
        lump(-2,6*d,1,9,11,8,"tea");
        lump(2,-6*d,2,8,10,9,"clay");
        lump(4,0,-5,10,7,6,"tea");
        for(const a of [-5,2]){
          line([t+a-2,11,-7],[t+a+2,11,8],1.6,"wood");
          line([t+a+2,11,8],[t+a+2,6,12],1.55,"ink");
          line([t+a+2,6,12],[t+a+3,-4,12],1.55,"ink");
          line([t+a-2,9,-9],[t+a-2,0,-12],1.55,"ink");
        }
        for(const v of [-1,1]){
          line([t-4,-6*d,v*10],[t-1,-2*d,v*11],1.65,"wood");
          line([t+2,3*d,v*10],[t+5,7*d,v*8],1.45,"wood");
          line([t+3,-4*d,v*11],[t+5,-1*d,v*10],1.2,"gold");
        }
        line([t-6,11*d,0],[t+1,12*d,4],1.8,"wood");
        line([t+8,-6,5],[t+9,-1,7],1.5,"wood");
        line([t+8,3,-6],[t+8,6,-5],1.35,"gold");
      }
      for(const t of [-18,18]){
        const c=t<0?"red":"moss";
        for(const u of [-5,5]){
          for(const v of [-5,5]){
            const a=point(t,u,v);
            parts.push(`e ${a.join(" ")} 5.6 8 8 ${c}`);
          }
        }
        line([t,10,0],[t,11,7],1.4,t<0?"apr":"lime");
        line([t,0,12],[t,7,12],1.3,"wood");
      }
      return parts.join(";");
    })(),
    front:"f 0 31 6 fierce",
  },
  36: { // 花もようの陶姫
    title: "陶花",
    story: "白い肌に描かれた花のひとつが、釉薬を押し上げて桃色のばらになった。花びらが開くたび、陶姫の中にしまった春の香りがこぼれる。",
    flavor: "雨の夜、ふたをそっと持ち上げると、しまっておいた花見の日の笑い声がする。",
    body: [0,0,9],
    omitBodyParts: ["e plum","l lil"],
    gearScale: 1,
    battleTurn: 115,
    voxelBounds: {radius:56,height:100},
    back: (() => {
      // 高台、丸胴、金縁を挟んで浅くふくらむ蓋。
      const profile=[
        [1,17,"plum"],[3,19,"gold"],[5,19,"iv"],[8,25,"iv"],[13,29,"iv"],
        [20,31,"iv"],[28,31,"iv"],[34,30,"ice"],[36,31,"gold"],[38,32,"plum"],
        [39,32,"gold"],[41,34,"foam"],[43,33,"ice"],[45,30,"foam"],
        [49,25,"foam"],[52,18,"foam"],[54,9,"foam"],[55,1]
      ];
      const parts=profile.slice(1).map(([top,r],i)=>{
        const [base,b,color]=profile[i];
        return `t 0 0 ${base} ${top-base} ${b} ${r} 1 ${color}`;
      });
      const tau=2*Math.PI;
      // 胴に沿う小花と葉。顔の前は白く空ける。
      for(let i=1;i<8;i++){
        const a=Math.PI+(i-4)*.70, z=i%2?24:20;
        const dot=(u,h,r,c)=>{
          const t=a+u/31;
          parts.push(`e ${30*Math.sin(t)} ${30*Math.cos(t)} ${z+h} ${r} ${r} ${r} ${c}`);
        };
        for(let j=0;j<5;j++) dot(4*Math.sin(j*tau/5),4*Math.cos(j*tau/5),3.4,i%2?"ice":"lil");
        dot(0,0,3.6,"pink");
        dot(8,-3,2.5,"sea");
        dot(11,-1,2,"sea");
      }
      // 花弁の付け根を絞り、左右を内へ巻き、先だけ外へ返す。
      const petal=(angle,rows,color,lip)=>{
        const c=Math.cos(angle),s=Math.sin(angle);
        parts.push(motifSkin(rows.map(([r,w,z,bow,drop])=>
          Array.from({length:9},(_,j)=>{
            const t=(j-4)/4, d=r-bow*t*t;
            return [d*c-w*t*s,d*s+w*t*c,z-drop*t*t+.9*t];
          })),j=>j===rows.length-2?lip:color,1.55));
      };
      for(let i=0;i<5;i++) petal(i*tau/5+.3,
        [[3,2,54,0,0],[15,7,52,2,2],[24,8,49,2,3],[31,5,47,2,2],[35,.6,48,0,0]],"moss","lime");
      for(let i=0;i<7;i++) petal(i*tau/7,
        [[4,3,51,0,0],[13,9,52,2,2],[21,13,57,4,3],[26,14,65,5,5],[30,11,69,5,4],[32,6,70,3,2]],"pink","iv");
      for(let i=0;i<5;i++) petal(i*tau/5+.4,
        [[3,3,54,0,0],[11,9,60,2,2],[16,13,69,5,4],[17,13,77,6,5],[20,8,81,4,3]],"pink","apr");
      for(let i=0;i<3;i++) petal(i*tau/3+.9,
        [[2,2,58,0,0],[7,6,69,3,1],[10,10,77,5,4],[9,9,84,5,4],[11,5,86,3,2]],"berry","pink");
      parts.push("e 0 0 74 7 7 10 pink;e 0 0 83 4 4 3 gold");
      return parts.join(";");
    })(),
    front: "a 4 31 26 8 30 24 1.45 ink;a 8 30 24 12 28 26 1.45 ink;k 13 28 20 3 1.6 2 pink;s ink 1.25 -3,31,20 0,31,18 3,31,20",
  },
  37: { // 噴煙の運搬王
    title: "灰運び大八車",
    story: "山から届いた灰を二つの木桶に分け、大きな車輪の真上に積んだ。長い引き棒をひょいと上げれば、畑までの坂道も軽々と越えてゆく。",
    flavor: "荷台が軽くなるころ、車輪の跡には春の麦が先に顔を出した。",
    body: [0,42,39],
    omitBodyParts: ["f fierce","l clay","t slate"],
    gearScale: 1,
    voxelBounds: {radius:110,height:108},
    back: (() => {
      const parts=["l -39 -15 31 39 -15 31 3.5 deep"];
      // 左右の長柄を車台の桁と一続きにし、横木でつなぐ。
      for(const y of [-60,-39,-15,9,30,48,87]){
        parts.push(`b 0 ${y} 35 ${y>43?19:24} 2 2 1 tea`);
      }
      for(const s of [-1,1]){
        const x=31*s;
        parts.push(`b ${18*s} -10 35 3 55 3 1 wood`,
          `s wood 2.8 ${18*s},39,35 ${18*s},77,35 ${18*s},97,35`,
          `l ${18*s} 83 35 ${18*s} 97 35 3.1 tea`,
          `b ${18*s} -15 31 5 7 5 1 deep`);
        for(const y of [-59,9,43,84]) parts.push(`b ${18*s} ${y} 35 3.4 1.6 3.4 1 slate`);
        // 木の輪の外周に鉄を巻き、十六本の輻を甑から放射状に渡す。
        parts.push(`r ${x} -15 31 29 2.3 x deep;r ${x} -15 31 26.5 2.7 x tea`);
        for(let i=0;i<16;i++){
          const a=i*Math.PI/8;
          parts.push(`l ${x} -15 31 ${x} ${-15+26*Math.cos(a)} ${31+26*Math.sin(a)} 1.35 tan`);
        }
        parts.push(`l ${25*s} -15 31 ${36*s} -15 31 6.5 wood`,
          `l ${35*s} -15 31 ${38*s} -15 31 5 deep`,
          `l ${38*s} -15 31 ${40*s} -15 31 2.5 steel`);
        for(const dx of [5,15]) parts.push(`b ${s*dx} -6 39 4.7 56 1.5 .6 tea`);
      }
      // 灰桶の板を一枚ずつ外へ傾け、上下を箍で締める。
      for(const y of [-39,2]){
        parts.push(`t 0 ${y} 40 19 15 18 1 wood`);
        for(let i=0;i<16;i++){
          const a=i*Math.PI/8, c=Math.cos(a), s=Math.sin(a);
          parts.push(`l ${14*c} ${y+14*s} 42 ${17*c} ${y+17*s} 61 3.1 ${i%2?"tea":"wood"}`);
        }
        const sign=y<0?-1:1;
        parts.push(`r 0 ${y} 46 18 1.55 z slate;r 0 ${y} 57 19.5 1.55 z deep`,
          `e 0 ${y} 60 17 17 6 slate;e ${-4*sign} ${y+sign} 64 11 12 ${y<0?8:6} ash;e ${6*sign} ${y-3} 64 8 10 5 slate`,
          `v ${-6*sign} ${y-6} 68 4 4 3 slate;v ${4*sign} ${y+4} 67 5 4 3 slate`);
      }
      // 荷台の桁に結んだ縄で桶の動きを止める。
      for(const s of [-1,1]){
        for(const y of [-39,2]){
          parts.push(`s tan 1.15 ${s*20},${y-15},37 ${s*20},${y-3},54 ${s*20},${y+3},54 ${s*20},${y+15},37`);
        }
      }
      return parts.join(";");
    })(),
    front: "t 0 42 42 22 14 17 .94 iv;t 0 42 64 3 18 18 .94 slate;e 0 42 67 15 14 2 deep;l -2 42 68 15 39 83 3 clay;k 6 56 55 2.4 2 3 deep;a 4 57 56 10 54 59 1.65 deep;k 10 53 51 2 2 1.4 apr;s deep 1.2 -3,56,49 0,57,51 3,56,49;f 0 54 6 fierce",
  },
  38: { // 雲衣のピエレット
    title: "ピエロ帽子",
    story: "紫と桃色の二股帽子を、頭よりずっと大きくした。二本の長い先には、金の鈴が一つずつ揺れる。",
    flavor: "お辞儀のたび、帽子の尾の先だけが客席へもう一度手を振った。",
    body: [4,4,9],
    gearScale: 1,
    battleTurn: 107,
    back: `e 4 0 26 20 13 7 lil;r 4 0 24 18 2 z plum;
      s lil 5 -5,0,28 -18,0,42 -33,0,36;s pink 5 13,0,28 26,0,42 38,0,36;
      e -33 0 36 6 6 6 gold;e 38 0 36 6 6 6 gold`,
    front: "",
  },
  39: { // 大福ゆたんぽ
    title: "湯たんぽ",
    story: "平たい胴に深い波が広がった。溝に沿って熱を逃がし、布団の端まで温める。",
    flavor: "雪がやむころには、小さな手袋が二組乾いていた。",
    body: [0,13,4],
    gearScale: 1.12,
    retainWholeBody: true,
    battleTurn: 95,
    back: motifShell([[2,0,0],[2,22,6],[5,29,10],[16,33,11],[32,33,11],[42,28,10],[48,20,9],[50,12,8],[51,7,6],[54,6,6],[55,11,7],[58,11,7],[59,5,4],[59,0,0]]
      .map(([z,w,d])=>[z,w,d,0,-5]),j=>j>8?"gold":j<3?"berry":"red",32,.73),
    front: ["r 0 -5 54 8 1 z tea",...[-1,1].map(side=>motifSkin(Array.from({length:31},(_,i)=>{
      const z=9+i*1.23,w=30-Math.max(0,z-37)*.76;
      return Array.from({length:21},(_,j)=>{
        const a=j*Math.PI/20;
        return [w*Math.cos(a),-5+side*Math.sin(a)*(13+1.6*Math.cos(i*Math.PI/3)),z];
      });
    }),i=>i%6===3?"berry":i%6===0?"apr":"red"))].join(";"),
  },
  40: { // 横丁の終業楼
    title: "鐘楼",
    story: "閉店を告げていた小さな鐘が、横丁のお寺の鐘楼になった。店じまいを終えた最後の一人が撞木を引くと、瓦屋根の下から町じゅうに一日の終わりが響き渡る。",
    flavor: "ひとつ鳴れば、暖簾が下りる。余韻が消えるころ、猫たちが裏口に並ぶ。",
    gearScale: 0.65,
    battleTurn: 111,
    body: [0,10,19],
    omitBodyParts: ["e deep","b steel","t tea","e gold","e ink","f fierce"],
    voxelBounds: {radius:105,height:183},
    back: (() => {
      const parts=["b 0 0 3 50 39 3 2 slate;b 0 0 7 48 37 2 1 steel;b 0 44 2 19 8 2 1 slate;b 0 41 5 17 5 1.5 1 steel"];
      for(const x of [-36,-12,12,36]) parts.push(`b ${x} 0 9 11.7 36 1 1 steel`);
      // 石の基壇と、上端を内に寄せた四本柱。
      for(const s of [-1,1]){
        for(const t of [-1,1]){
          const x=39*s,y=28*t;
          parts.push(`t ${x} ${y} 8 4 8 7 1 slate;t ${x} ${y} 12 4 7 6 1 steel`,
            `l ${x} ${y} 16 ${34*s} ${24*t} 106 4.4 wood`,
            `b ${34*s} ${24*t} 106 9 6 3 1 tea;b ${34*s} ${24*t} 111 6 10 3 1 wood`);
        }
        parts.push(`b 0 ${24*s} 101 43 3 3 1 wood;b ${34*s} 0 101 3 33 3 1 wood`,
          `b 0 ${24*s} 114 48 4 3 1 tea;b ${34*s} 0 114 4 38 3 1 tea`);
      }
      // 吊り梁、竜頭、梵鐘の肩から駒の爪まで。
      parts.push("b 0 0 109 41 5 5 1 wood;l 0 0 108 0 0 89 3 deep;r 0 0 81 9 2.5 y tea",
        "e 0 0 67 19 19 10 deep;t 0 0 43 24 23 19 1 deep;t 0 0 37 6 26 23 1 deep;t 0 0 31 6 30 26 1 slate",
        "r 0 0 31 30 1.7 z tea;r 0 0 37 26 1.2 z tea;r 0 0 55 20 1.4 z gold;r 0 0 66 19 1.5 z tea");
      for(let i=0;i<16;i++){
        const a=i*Math.PI/8;
        for(const z of [57,62]){
          parts.push(`e ${19*Math.cos(a)} ${19*Math.sin(a)} ${z} 2.2 2.2 2.2 slate`);
        }
      }
      // 撞木は右の柱間を通し、両端を梁から吊るす。
      parts.push("l 26 0 46 89 0 46 6 tea;l 87 0 46 90 0 46 5 tan",
        "b 53 0 109 29 3 3 1 wood;l 35 -24 94 60 0 108 2.5 wood;l 35 24 94 60 0 108 2.5 wood");
      parts.push("s tan 1.1 79,0,46 79,0,18 76,0,15 73,0,18 73,0,46");
      for(const x of [32,77]) parts.push(`s tan 1.4 ${x},-2,108 ${x},-6,46 ${x},0,40 ${x},6,46 ${x},2,108`,
        `l ${x-1} 0 46 ${x+1} 0 46 6.2 wood`);
      // 入母屋の下屋。四隅ほど軒先を反らせる。
      for(const s of [-1,1]){
        for(const side of [false,true]){
          const rows=[[58,45,114,7],[50,37,116,5],[41,28,120,3],[30,17,128,1]].map(([w,d,z,k])=>
            Array.from({length:17},(_,i)=>{
              const u=(i-8)/8;
              return side?[s*w,d*u,z+k*u**4]:[w*u,s*d,z+k*u**4];
            }));
          parts.push(motifSkin(rows,"slate",2));
          for(let i=0;i<=16;i+=2) parts.push("s deep 1.25 "+rows.map(row=>{
            const [x,y,z]=row[i];
            return [x,y,z+1.7];
          }).join(" "));
          parts.push("s deep 2 "+rows[0].join(" "),"s tea 1.6 "+rows[0].map(([x,y,z])=>[x,y,z-3]).join(" "));
        }
        const upper=[[17,128],[10,135],[4,143],[0,149]].map(([y,z])=>
          Array.from({length:13},(_,i)=>[(i-6)*5,s*y,z+2*((i-6)/6)**4]));
        parts.push(motifSkin(upper,"slate",2));
        for(let i=0;i<=12;i++) parts.push("s deep 1.15 "+upper.map(row=>[...row[i].slice(0,2),row[i][2]+1.7]).join(" "));
        parts.push(`tri iv 2 ${s*27},-17,127 ${s*27},0,148 ${s*27},17,127`,
          `s wood 2 ${s*30},-17,128 ${s*30},0,149 ${s*30},17,128`);
      }
      parts.push("s deep 3 -33,0,153 -24,0,150 24,0,150 33,0,153;k 32 0 154 3 3 4 slate");
      return parts.join(";");
    })(),
    front: "",
    fixedFront: "e 0 13 30 15 5 11 red;e 0 15 30 13 4 10 iv;k 5 18 31 2.3 1.4 2.7 deep;k 9 17 28 2 1.2 1.4 apr;f 0 30 5 fierce",
  },
  41: { // 真珠の大貝座
    title: "真珠貝",
    story: "扇のような殻を開き、波打つ殻の縁に大小の真珠をちりばめる。",
    flavor: "ひと粒ずつ月を映すので、満月の晩はことさら明るい。",
    body: [0,4,4],
    gearScale: 1.14,
    retainWholeBody: true,
    back: motifSkin(Array.from({length:49},(_,j)=>{
      const t=j/8-3,x=10*t,z=68-t*t*2.5,y=.5+4.5*Math.cos(t*Math.PI+Math.PI);
      return [[x*.4,-6,21],[x*.78,-13+3*Math.cos(t*6),z*.68],[x,-8,z-9],[x,y,z-4]];
    }),(j,i)=>i===2?"lil":j%8<4?"ice":"sky")+";"+Array.from({length:7},(_,i)=>{
      const x=(i-3)*10,z=68-Math.pow(i-3,2)*2.5,r=[4,6,4,8,4,6,4][i];
      return `e ${x} ${5-i%2*9} ${z} ${r} ${r} ${r} foam;e ${x-1} ${5-i%2*9+r*.73} ${z+r*.5} 1.7 1.7 1.7 iv`;
    }).join(";"),
    front: "",
  },
  42: { // 海風ベルリーナ
    title: "風鈴",
    story: "頭の上の泡がひとつになって、波模様の風鈴になった。桃色の短冊が潮風をつかむと、港の向こうまで船の帰りを知らせる音が届く。",
    flavor: "風の弱い日にも、短冊だけが遠い船の気配へ先に傾いた。",
    body: [-1,9,46],
    omitBodyParts: ["f wow"],
    gearScale: 1,
    battleTurn: 108,
    voxelBounds: {radius:58,height:169},
    back: (() => {
      const parts=[];
      // 風鈴の口から肩にかけて丸くふくらむ断面。
      const profile=[[70,31,"sea"],[72,31,"sky"],[76,31,"sky"],[82,33,"sky"],
        [89,34,"ice"],[96,33,"ice"],[103,30,"ice"],[109,25,"ice"],
        [114,18,"foam"],[117,10,"foam"],[118,3]];
      for(let i=1;i<profile.length;i++){
        const [z,r,color]=profile[i-1], [top,end]=profile[i];
        parts.push(`t 0 0 ${z+19} ${top-z} ${r} ${end} 1 ${color}`);
      }
      parts.push("r 0 0 90 31 1.5 z gold;t 0 0 87 2 28 31 1 sea",
        "t 0 0 136 3 7 5 1 gold;e 0 0 141 4 4 4 sea",
        "s sea 1.6 0,0,141 -5,0,148 -6,0,155 -4,0,159 0,0,161 4,0,159 6,0,155 5,0,148 0,0,141");
      // 波頭と泡は胴の曲率に沿わせる。
      const surface=(angle,z)=>{
        const i=profile.findIndex(([h])=>h>=z);
        const [h,r]=profile[i-1],[top,end]=profile[i];
        const d=r+(end-r)*(z-h)/(top-h);
        return [d*Math.sin(angle),d*Math.cos(angle),z+19];
      };
      for(let i=0;i<6;i++){
        const a=i*Math.PI/3;
        const curve=(points,c,r)=>parts.push(`s ${c} ${r} `+points.map(([u,z])=>surface(a+u,z)).join(" "));
        curve([[-.54,80],[-.33,79],[-.16,81],[0,86],[.13,88],[.24,87],[.27,84],[.2,83]],"foam",1.7);
        curve([[-.54,77],[-.28,76],[-.11,78],[.04,82],[.11,83]],"sea",1.45);
        for(const [u,z,r] of [[-.22,91,2],[0,97,3.3],[.24,101,1.6]]){
          parts.push(`e ${surface(a+u,z).join(" ")} ${r} ${r} ${r} foam`);
        }
      }
      // 背と尾びれを別の曲線で描いた金魚。
      for(const a of [-.26,Math.PI-.26]){
        const stroke=(points,c,r)=>parts.push(`s ${c} ${r} `+points.map(([u,z])=>surface(a+u,z)).join(" "));
        stroke([[-.12,100],[0,101],[.13,100]],"red",3.5);
        stroke([[.1,100],[.22,98],[.32,97],[.43,99],[.5,102]],"apr",2);
        stroke([[.31,97],[.42,94],[.52,94]],"red",1.8);
        stroke([[.02,102],[.11,105],[.17,105]],"red",1.5);
        const [x,y,z]=surface(a-.13,101);
        parts.push(`e ${x*1.11} ${y*1.11} ${z} 1.35 1.35 1.35 ink`);
      }
      // 舌から一本の糸を下ろし、短冊の先を風下に返す。
      parts.push("l 0 10 53 0 10 32 1.25 tea;e 0 10 40 5 5 5 gold");
      const paper=[[33,0,10,0],[26,-1,9,1],[17,-5,5,2],[9,-11,2,3],[3,-15,1,3]];
      parts.push(motifSkin(paper.map(([z,x,y,k])=>[-1,0,1].map(u=>
        [x+u*8,y+u*k,z-u*k*.5])),j=>j===3?"berry":"pink",1.35));
      parts.push("s iv 1.2 -2,11,28 -4,9,22 -7,7,17;e 0 11 31 1.6 1.5 1.6 gold");
      return parts.join(";");
    })(),
    front: "t 0 9 50 14 16 9 .78 sky;k 14 11 59 5 6 5 ice;e 0 9 71 21 18 18 foam;k 11 24 68 3.4 2.2 2 pink;k 7 26 73 2.4 1.4 3.5 deep;f 0 71 7 wow",
  },
  43: { // 潮切りの双鋏
    title: "大爪ガニ",
    story: "片方のはさみが白い扇のように広がる。内側に並ぶ歯で海藻を押さえ、鋭い先で断ち切る。",
    flavor: "潮が引くと、浜に白い扇がひとつずつ開く。",
    body: [0,7,5],
    gearScale: 1.12,
    retainWholeBody: true,
    battleTurn: 113,
    voxelBounds: {radius: 86, height: 100},
    back: (() => {
      const claw=profile=>motifSkin(profile.map(([x,z,h,w,y])=>
        [[x,y-w,z],[x,y-w*.6,z+h*.76],[x,y,z+h],[x,y+w*.7,z+h*.55],
         [x,y+w,z],[x,y+w*.55,z-h*.8],[x,y,z-h],[x,y-w*.72,z-h*.54],[x,y-w,z]]),
        (j,i)=>j<2?(i<3?"apr":"red"):i===4?"foam":"iv");
      return [claw([[-16,24,3,3,-3],[-27,32,8,7,-2],[-38,39,13,9,0],[-50,46,4,6,2],[-60,45,2,3,4],[-66,40,0,0,6]]),
        claw([[-20,26,3,3,-2],[-30,32,9,7,-1],[-39,30,6,9,0],[-50,27,4,6,2],[-60,29,2,3,4],[-65,34,0,0,6]]),
        "s red 3 -10,-1,21 -25,-4,15 -32,-4,29",
        ...[-1,1].flatMap(s=>[0,1,2].map(i=>`s red 1.8 ${s*10},${i*6-7},15 ${s*(22+i*4)},${i*7-10},18 ${s*(29+i*4)},${i*9-11},3`))
      ].join(";");
    })(),
    front: "",
  },
  44: { // 七つ波の浮き丸
    title: "あひる浮き輪",
    story: "白いあひるの首につながる大きな浮き輪が、波の上で仲間を持ち上げる。輪の真ん中は小さな客席になる。",
    flavor: "白い首が振り向くたび、浮き輪はゆっくり波を追い越した。",
    body: [0,8,15],
    faceSurface: "e 0 8 18.6 12 4 8 foam",
    gearScale: 1.12,
    battleTurn: 89,
    back: `r 0 -8 19 30 7 z pink;r 0 -8 19 22 2.4 z iv;e -24 -8 21 10 8 8 foam;
      l 15 -8 22 22 -8 46 8 foam;e 27 -8 55 11 9 11 foam;e 37 -7 54 7 4 4 sun;e 30 0 59 1.7 1.2 1.7 ink;
      l 6 -9 21 16 -9 28 4 foam;s foam 1.6 -24,-4,21 -31,-4,26 -35,-4,23`,
    front: "",
  },
  45: { // 双錨の港大将
    title: "タンカー",
    story: "船いっぱいに油を積み、二つの錨を下ろして沖の桟橋にぴたりと寄せる。甲板を走る銀の管を通って、横丁の灯りが一晩ぶんずつ陸へ渡る。",
    flavor: "二つの錨が沈むと、海に二つの月が揺れた。",
    voxelBounds: {radius: 97, height: 100},
    body: [77,0,26],
    gearScale: 1.30,
    faceSurface: "e -2 6 11 13 6 11 foam",
    battleTurn: 115,
    back:
      motifSkin([[4,8,54,-49],[9,15,66,-57],[17,18,65,-57],[24,19,64,-55],[27,17,63,-54],[28,.5,62,-54]].map(([z,w,bow,stern])=>
        [[bow,0,z],[bow-6,w*.55,z],[37,w*.91,z],[9,w,z],[-35,w,z],[stern,w*.66,z],[stern,0,z],[stern,-w*.66,z],[-35,-w,z],[9,-w,z],[37,-w*.91,z],[bow-6,-w*.55,z],[bow,0,z]]),
        j=>["deep","sea","sea","foam","slate"][j],1.2)+`;
      b -35 0 56 17 14 3 2 foam;b -35 0 48 15 12 6 2 deep;b -35 0 39 15 12 5 2 foam;l -47 -11 31 -47 -11 54 1.7 iv;l -47 11 31 -47 11 54 1.7 iv;l -25 -11 31 -25 -11 54 1.7 iv;l -25 11 31 -25 11 54 1.7 iv;
      b -35 0 31 15 12 3 1 foam;
      s foam 2.6 60,-13,10 67,-6,8 71,0,10 67,6,8 60,13,10;`+
      (()=>{
        // 甲板中央を通る送油管と両舷の接続口。
        const parts=[];
        for(const y of [-5,0,5]){
          const end=y===0?47:39;
          parts.push(`s steel 1.55 -17,${y},28 -17,${y},32 -14,${y},34 ${end-3},${y},34 ${end},${y},31 ${end},${y},28`);
        }
        for(const x of [-12,0,17,33]){
          parts.push(`b ${x} 0 30 1.3 8 2 1 deep`);
        }
        for(const s of [-1,1]){
          for(const x of [4,10]){
            parts.push(`s foam 1.5 ${x},${s*5},34 ${x},${s*9},36 ${x},${s*16},36`,
              `l ${x} ${s*15} 36 ${x} ${s*17} 36 2.5 red`,
              `b ${x} ${s*14} 31 1.5 1.5 3 1 slate`);
          }
          for(const x of [-8,25]){
            parts.push(`t ${x} ${s*11} 28 2 4 4 1 deep;t ${x} ${s*11} 30 1.5 3 3 1 steel`);
          }
          parts.push(`s foam .85 -16,${s*16},32 33,${s*16},32 47,${s*13},32 55,${s*9},32`);
          for(const x of [-16,-5,18,33,47,55]){
            const y=s*(x===55?9:x===47?13:16);
            parts.push(`l ${x} ${y} 27 ${x} ${y} 32 .9 foam`);
          }
        }
        // ホースを吊る小型クレーン。
        parts.push("t 18 -10 28 5 4 3 1 slate;t 18 -10 33 11 2.6 2.6 1 gold",
          "s gold 1.8 18,-10,43 14,-10,46 2,-10,46",
          "l 18 -10 37 10 -10 46 1.1 tea;l 2 -10 46 2 -10 40 .85 deep");
        return parts.join(";");
      })(),
    front: "",
  },
  46: { // 沖渡し大水樋
    title: "送水樋",
    story: "三つの汲み口が受けた水を、船大工の組んだ長い木樋に流す。港を離れかけた船にも、先端から真水が届く。",
    flavor: "朝一番の水が樋を走ると、波止場に並んだ空の桶が順番に鳴りだす。",
    body: [3,6,10],
    retainWholeBody: true,
    gearScale: 1.06,
    voxelBounds: {radius: 145, height: 90},
    back: [
      "b 0 0 3 19 21 3 2 slate",
      "s sea 4 0,-5,12 4,-11,20 15,-10,23 25,-10,21",
      "l 17 -10 22 75 -10 16 7 tan",
      "e 98 -10 2.4 13 15 2.4 sea;e 106 -6 2.6 10 8 1.8 sky;e 99 -17 2.6 7 9 1.8 sky",
      ...[-1,1].flatMap(side => {
        const rim=-10+side*12, foot=-10+side*6;
        return [
          "s wood 2.4 15,"+rim+",29 36,"+rim+",27 58,"+rim+",24 75,"+rim+",22",
          "tri tan 1.4 15,"+rim+",29 75,"+rim+",22 75,"+foot+",12",
          "tri tan 1.4 15,"+rim+",29 75,"+foot+",12 15,"+foot+",18",
          "l 34 "+rim+" 19 31 "+(rim+side*2)+" 2 2 wood",
          "l 60 "+rim+" 14 63 "+(rim+side*2)+" 2 2 wood",
        ];
      }),
    ].join(";"),
    front: [
      "s sky 5.5 16,-10,27 35,-10,25 58,-10,22 76,-10,20 86,-10,18 92,-10,14 96,-10,8 98,-10,4",
      ...[-1,1].map(side => {
        const y=-10+side*4;
        return "s ice 2 20,"+y+",28 38,"+y+",27 57,"+y+",24 76,"+y+",22 86,"+y+",19 93,"+y+",14 99,"+y+",5";
      }),
      "s ice 1.7 97,-10,4 102,-16,11 106,-19,7;s foam 1.5 98,-9,4 102,-3,10 107,-1,5;e 105 -19 10 2 2 2 ice;e 109 -2 7 1.7 1.6 2 foam",
    ].join(";"),
  },
  47: { // 七色帆の網姫
    title: "金魚すくい",
    story: "大きな丸網の中で、金魚が一匹だけ尾をひるがえす。すくい上げた網は、小さな舟へ静かに下ろされる。",
    flavor: "金魚は丸い網の中で、帆より先に風を感じた。",
    body: [0,7,12],
    omitBodyParts: ["l tan","r gold","f grin"],
    gearScale: 1.16,
    battleTurn: 101,
    voxelBounds: {radius:83,height:118},
    back: (() => {
      // 舷からポイの中心へ向かう軸上で、柄は外枠の手前まで。
      const parts=[];
      const point=t=>[32-.48*t,10,66-.877*t];
      const grip=(t,u,r)=>parts.push(`l ${point(t).join(" ")} ${point(u).join(" ")} ${r} red`);
      grip(25,52,2.35);
      grip(24,27,3.4);
      parts.push("r 32 10 66 23 2.4 y red");
      parts.push("e 30 12 66 10 2.8 6.5 apr;e 26 13 67 6 2.4 6 red;e 24 15 69 1.5 1 1.5 ink",
        "s red 2.3 37,12,66 41,12,67 45,12,71 48,12,72",
        "s red 2.1 37,12,66 42,12,64 46,12,60 48,12,60",
        "s apr 2 29,12,70 34,12,74 36,12,73");
      // 裏面に金魚や柄が突き抜けないよう、枠の内側に薄紙を張る。
      for(let z=-21;z<=21;z++){
        const w=Math.sqrt(22*22-z*z);
        parts.push(`b 32 9.6 ${66+z} ${w} 1.3 .65 0 foam`);
      }
      return parts.join(";");
    })(),
    front: "e 0 15 24 9.5 5 8.5 foam;f 0 24 3.4 grin",
  },
  48: { // 海溝の汲み主
    title: "井戸つるべ",
    story: "海の底まで届く綱を手に入れた。石積みの井戸から青いバケツが顔を出すたび、港の魚市場にひんやりした風が吹く。",
    flavor: "井戸の暗い丸の中に、昼の空だけが小さく映った。",
    gearScale: 0.8,
    battleTurn: 111,
    voxelBounds: {radius:85,height:154},
    body: [0,3,33],
    omitBodyParts: ["e deep","e sea","r steel","f fierce"],
    back: (() => {
      const parts=["t 0 0 0 36 38 38 1 deep;t 0 0 3 36 29 29 1 void",
        "t 0 0 4 7 28 28 1 sky"];
      // 段ごとに目地を半分ずらす。笠石は内外へ張り出す。
      for(let row=0;row<4;row++){
        const cap=row===3,n=cap?12:14;
        for(let i=0;i<n;i++){
          const a=(i+(row%2)*.5)*2*Math.PI/n;
          const color=cap?(i%3?"steel":"ash"):["slate","steel","slate","ash","steel"][(i+2*row)%5];
          for(let j=0;j<=5;j++){
            const angle=a+(j/5-.5)*(2*Math.PI/n-.15);
            const pt=r=>[r*Math.sin(angle),r*Math.cos(angle),row*10+5];
            parts.push(`l ${pt(cap?31:34).join(" ")} ${pt(cap?39:36).join(" ")} 4.65 ${color}`);
          }
        }
      }
      parts.push("t 0 0 11 21 31 31 1 deep;t 0 0 11 21 28 28 1 void");
      // 木柱と巻き胴。右端の把手が軸を回す。
      for(const s of [-1,1]){
        const x=36*s;
        parts.push(`b ${x} 0 74 4 5 41 1 wood;b ${x} 0 43 5 6 3 1 deep`,
          `b ${x} 0 89 5 6 6 1 tea;l ${x} 0 86 ${x} 0 127 3 wood`,
          `s tea 2.5 ${x},-22,108 ${x},0,127 ${x},22,108`,
          `b ${x} 0 110 3 25 2 1 wood`,
          `l ${x} 0 98 ${s*22} 0 112 2.4 tea`);
      }
      parts.push("b 0 0 113 40 3 3 1 wood;l -43 0 85 48 0 85 3.4 deep",
        "l -29 0 85 29 0 85 5.5 tea;l 47 0 85 47 0 71 2.5 deep;l 47 0 71 60 0 71 2.7 tea",
        "l 0 6 84 0 6 76 1.5 tan");
      for(let x=-9;x<=9;x+=3) parts.push(`r ${x} 0 85 6 1.55 x tan`);
      // 一枚ずつ重ねた切妻屋根。
      for(const s of [-1,1]){
        for(let i=0;i<4;i++){
          const y=i*6,z=130-i*5;
          parts.push(motifSkin([[0,1],[7,-5]].map(([dy,dz])=>
            [[-46,s*(y+dy),z+dz],[46,s*(y+dy),z+dz]]),i%2?"clay":"red",1.55));
          parts.push(`l -46 ${s*(y+7)} ${z-5} 46 ${s*(y+7)} ${z-5} 1.2 wood`);
        }
      }
      parts.push("l -47 0 132 47 0 132 2.5 wood");
      return parts.join(";");
    })(),
    front: "",
    fixedFront: "t 0 3 31 17 10 13 .93 sky;t 0 3 48 3 14 14 .93 steel;t 0 3 51 1 11 11 .92 deep;s steel 1.5 -13,3,47 -11,3,56 -6,4,61 0,5,62 6,4,61 11,3,56 13,3,47;e 0 13 40 10 3 8 foam;f 0 40 4 fierce",
  },
  49: { // 潮を分ける櫂頭
    title: "外輪船",
    story: "青い船腹の横で、大きな水かき車が川を押す。丸い車輪が一回まわるたび、船は白い波を残して進む。",
    flavor: "水車のしぶきが、朝日を小さな丸に砕いた。",
    voxelBounds: {radius: 91, height: 100},
    body: [40,-5,26],
    gearScale: 1,
    omitBodyParts: ["k deep","l sea","l wood","e tan","l gold"],
    faceSurface: "e -5 8 21 13 5 12 foam",
    back: (() => {
      const parts=[motifSkin([[3,10,51,-48],[9,17,63,-55],[20,21,68,-57],[24,21,68,-57],[27,20,67,-56]].map(([z,w,bow,stern])=>
        [[bow,0,z+5],[48,w*.68,z+1],[24,w,z],[-34,w,z],[stern,w*.65,z+1],[stern,0,z+1],[stern,-w*.65,z+1],[-34,-w,z],[24,-w,z],[48,-w*.68,z+1],[bow,0,z+5]]),
        j=>["deep","sea","sky","iv"][j],1.2),
        "h wood 26 1.5 65,0 48,13 24,19 -34,19 -55,12 -55,-12 -34,-19 24,-19 48,-13",
        "l 0 -38 25 0 38 25 3 steel"];
      // 二枚の輪の間に水かき板を渡す。
      for(const side of [-1,1]){
        const y=side*36;
        parts.push(`b 0 ${side*20} 25 6 3 5 2 deep;r 0 ${y} 25 18 1.9 y wood;r 0 ${side*24} 25 18 1.6 y tea`);
        for(let i=0;i<10;i++){
          const a=(i+.5)*Math.PI/5,x=Math.sin(a),z=Math.cos(a);
          parts.push(`l 0 ${y} 25 ${18*x} ${y} ${25+18*z} 1.25 wood`);
          for(const r of [16,18,20,22]) parts.push(`l ${r*x} ${side*23} ${25+r*z} ${r*x} ${side*37} ${25+r*z} 1.45 ${i%2?"tea":"clay"}`);
        }
        parts.push(`l 0 ${y} 25 0 ${side*39} 25 4.5 tea;e 0 ${side*40} 25 2.6 1.5 2.6 gold`);
        for(const x of [-46,-36,-26]) parts.push(`l ${x} ${side*12} 28 ${x} ${side*12} 49 1.5 wood`);
        parts.push(`s wood 1.4 -53,${side*13},36 -34,${side*18},36 -19,${side*18},36`);
        for(const x of [-51,-34,-20]) parts.push(`l ${x} ${side*(x===-51?13:18)} 27 ${x} ${side*(x===-51?13:18)} 36 1 iv`);
        for(const x of [-41,-31]) parts.push(`b ${x} ${side*11} 42 4 1 4 1 deep`);
      }
      parts.push("b -36 0 35 12 12 7 2 iv;b -36 0 42 11 11 6 2 deep;b -36 0 48 13 13 1 1 iv",
        motifSkin([-16,-10,0,10,16].map(y=>[[-52,y,54-y*y/60],[-20,y,54-y*y/60]]),"sea",1.65),
        "t -10 0 28 5 8 6 1 tea;t -10 0 33 29 5 6 1 deep;t -10 0 52 5 6 6 1 red;t -10 0 62 3 7 7 1 steel;t -10 0 65 1 5 5 1 deep");
      // 船首に立つ櫂頭の背で、二本の櫂を交差させる。
      for(const s of [-1,1]){
        parts.push(`l 30 ${-10*s} 31 30 ${17*s} 59 1.85 wood`,
          `l 30 ${14*s} 56 30 ${22*s} 65 4.4 tan`,
          `l 34 ${14*s} 56 34 ${22*s} 65 1.6 sea`);
      }
      parts.push("e 42 -6 30 6 5 4 deep;e 42 6 30 6 5 4 deep;e 39 0 37 11 13 4 sea;h deep 3 1 51,0 48,7 24,10 -34,10 -48,7 -48,-7 -34,-10 24,-10 48,-7");
      return parts.join(";");
    })(),
    front: "",
  },
  50: { // 満月くらげ提灯
    title: "クラゲ",
    story: "傘に放射状の朱の縞が灯る。長い触手をなびかせ、海中に光の道を描く。",
    flavor: "浜から見ると、赤い花火が海の中でゆっくりひらく。",
    body: [0,22,11],
    gearScale: 1.17,
    battleTurn: 89,
    back: [motifSkin([[0,69],[14,67],[23,63],[30,56],[33,48],[33,43],[30,39],[25,42],[11,45],[0,46]].map(([r,z],j)=>
      Array.from({length:49},(_,i)=>{
        const a=i*Math.PI/24,fold=Math.cos(16*a)*Math.pow(r/33,3);
        return [(r+fold)*Math.cos(a),.84*(r+fold)*Math.sin(a),z+(j>=5?fold*2:0)];
      })),j=>j<5?"foam":j<7?"pink":"lil"),...Array.from({length:16},(_,i)=>{
      const a=i*Math.PI/8,pt=(r,z,d=0)=>[r*Math.cos(a)+d,r*.84*Math.sin(a),z].join(",");
      return ["s "+(i%2?"pink":"gum")+" 1.55 "+[[3,69],[14,67],[23,63],[30,56],[33,48],[33,43]].map(([r,z])=>pt(r,z)).join(" "),
        
        Math.sin(a)>.5?"":"s "+(i%2?"gum":"lil")+" 1.1 "+[40,33,25,17,10,3+i%4*4].map((z,j)=>pt(26-j,z,Math.sin(i+j*1.6)*3)).join(" ")].join(";");
    })].join(";"),
    front: "",
  },
  51: { // まんまる海底樽
    title: "海底樽",
    story: "鉄輪を締め直して樽をひとまわり広げ、上に大きな丸窓を開けた。砂に半分埋もれた貝まで、手を伸ばせば届きそうに見える。",
    flavor: "昼寝から目を覚ますと、窓の砂にヒトデの足跡がひとつ増えていた。",
    body: [0,0,1],
    gearScale: 1.16,
    battleTurn: 121,
    back: `t 0 0 2 8 17.5 24 0.88 wood;t 0 0 10 19 24 24 0.88 clay;t 0 0 29 9 24 20 0.88 wood;t 0 0 8 3 24 24 0.91 slate;
      t 0 0 28 3 24 24 0.91 slate;e 0 20 19 11 11 12 void;e 0 0 38 20 17.5 2 steel;e 0 0 39 18 15 1.4 sea;e -4 1 40 12 7 0.9 tan;
      e -6 -3 40.7 6 4 0.85 ice;l -1 4 41 4 4 41.2 1.1 red;l -1 4 41 0.55 8.76 41.2 1.1 red;l -1 4 41 -5.05 6.94 41.2 1.1 red;
      l -1 4 41 -5.05 1.06 41.2 1.1 red;l -1 4 41 0.55 -0.76 41.2 1.1 red;e 7 -3 41 4 2.7 2 pink;l 7 -1 41 5 -4 42 0.65 iv;
      l 7 -1 41 7 -4 42 0.65 iv;l 7 -1 41 9 -4 42 0.65 iv;s foam 1 -14,-3,40.5 -11,-8,40.5 -7,-10,40.5`,
    front: "",
  },
  52: { // 花あわシャボネット
    title: "泡ダリア",
    story: "丸いせっけんから一輪だけ大きな泡のダリアを咲かせる。虹色の花びらは洗い終えた皿を包み、最後の水滴まで光らせる。",
    flavor: "市場じゅうの泡が消えたあと、大輪だけが夕日をひとつ抱えていた。",
    body: [-6,-4,5],
    omitBodyParts: ["f wink"],
    fittings: {"e foam":[0,7,6],"e iv":[0,7,6],"e ice":[0,6,6]},
    gearScale: 1.16,
    battleTurn: 95,
    back: `b -5 -8 16 27 19 10 7 sea;e -5 -9 25 24 15 5 ice;e -5 -10 50 12 7 10 gold;
      e -5 -10 69 12 7 9 pink;e -25 -10 61 12 7 8 gum;e 15 -10 61 12 7 8 pink;
      e -31 -10 43 11 7 8 pink;e 21 -10 43 11 7 8 gum;e -25 -10 27 10 6 7 gum;e 15 -10 27 10 6 7 pink;
      e -34 -10 32 5 4 5 foam;e 25 -10 34 5 4 5 foam;s foam 2.4 -25,-9,27 -31,-9,43 -25,-9,61 -5,-9,69 15,-9,61 21,-9,43 15,-9,27`,
    front: "f -5 16 5.6 wink",
  },
  53: { // 沖駆け波大将
    title: "水中翼船",
    story: "水の上に細い翼を出した青い船が、船体を浮かせて進む。荒い波の上でも、白い船腹は高く静かに走る。",
    flavor: "水中翼が海を切るたび、白い波だけが先に走った。",
    body: [-32,0,47],
    gearScale: 1,
    voxelBounds: {radius: 100, height: 112},
    omitBodyParts: ["e sky","l iv","a tan","k deep"],
    faceSurface: "e 0 10 20 12 5 10 foam",
    back: (() => {
      // 船底から舷端にかけて幅を広げ、船首側を反り上げる。
      const sections=[
        [23,2,-56,60],[29,14,-68,69],[36,20,-77,73],
        [39,22,-80,74],[46,23,-82,74],[48,22,-82,74]
      ].map(([z,w,bow,stern])=>[
        [bow,0,z+6],[-61,w*.61,z+2],[-40,w*.94,z],[-14,w,z],
        [49,w,z],[stern,w*.81,z],[stern,0,z],[stern,-w*.81,z],
        [49,-w,z],[-14,-w,z],[-40,-w*.94,z],[-61,-w*.61,z+2],[bow,0,z+6]
      ]);
      const deck=sections.at(-1);
      const parts=[motifSkin(sections,j=>["deep","sea","sky","foam","sea"][j],1.2),
        `tri iv 1.1 ${deck[0]} ${deck[11]} ${deck[1]}`,
        motifSkin(deck.slice(1,6).map((p,i)=>[p,deck[11-i]]),"iv",1.1),
        "b 10 0 51 46 17 3 3 foam;b 14 0 57 43 16 4 3 deep;b 14 0 62 44 17 2 2 foam",
        "b -15 0 68 15 13 6 4 sky;b -17 0 74 16 14 2 2 foam",
        "l -32 -13 77 -32 13 77 2.4 gold;l -79 0 54 -79 0 59 1.1 steel",
        "b 25 0 65 13 8 1 1 steel"];
      for(let x=15;x<=35;x+=4) parts.push(`l ${x} -7 66 ${x} 7 66 1.2 iv`);
      for(const s of [-1,1]){
        parts.push(`l -32 ${s*13} 75 -32 ${s*13} 80 1.8 sky`,
          `l -14 ${s*13} 64 -16 ${s*13} 74 1.2 foam;l -3 ${s*12} 64 -5 ${s*13} 74 1.2 foam`);
        for(let x=-24;x<=52;x+=10) parts.push(`l ${x} ${16*s} 53 ${x+2} ${16*s} 61 1.35 foam`);
        parts.push(`s steel 1.1 -79,0,59 -60,${s*13},56 -43,${s*19},54`,
          `l -60 ${s*13} 50 -60 ${s*13} 56 1 steel;l -43 ${s*19} 48 -43 ${s*19} 54 1 steel`,
          `l 47 ${s*11} 32 54 ${s*11} 5 3.5 deep`);
      }
      // 船首は中央の支柱、船尾は左右の支柱で翼を支える。
      parts.push("l -63 0 32 -54 0 5 4 deep;l -68 0 36 -60 0 8 1.7 steel");
      for(const [x,span] of [[-54,37],[54,43]]){
        const rows=[-1,-.85,-.35,0,.35,.85,1].map(t=>{
          const r=Math.abs(t),y=span*t,z=4+3*r*r;
          return [[x-9+13*r,y,z],[x-4+10*r,y,z+1.8*(1-r)],[x+8,y,z]];
        });
        parts.push(motifSkin(rows,j=>j===0||j===5?"gold":"steel",1.45));
      }
      return parts.join(";");
    })(),
    front: "",
  },
  54: { // 豪雨の測候塔
    title:"大雨量計",
    story:"広いじょうごが雨を集め、透明な目盛り筒へ落とす。青い水位が上がるほど、町に強い雨を知らせる。",
    flavor:"目盛りの青が一本上がるたび、窓を閉める音が増えた。",
    gearScale:1,
    body:[0,0,6],
    voxelBounds:{radius:64,height:128},
    omitBodyParts:["l gold","f fierce"],
    back:(()=>{
      const parts=[
        "t 0 0 1 5 25 26 1 slate;t 0 0 6 6 26 20 1 steel;t 0 0 12 4 20 19 1 deep",
        "t 0 0 16 37 18 18 1 sky;t 0 0 53 23 18 18 1 ice;r 0 0 53 17.5 1.3 z sea",
        "t 0 0 75 5 20 20 1 steel;t 0 0 80 4 19 14 1 deep",
        // 受水口の内側を落とし込み、中央に集水孔を開ける。
        "t 0 0 83 17 13 34 1 sky;t 0 0 100 8 34 34 1 sea;t 0 0 103 3 34 34 1 gold",
        "t 0 0 94 8 8 33 1 steel;t 0 0 102 7 32 32 1 steel",
        "t 0 0 95 8 6 30 1 void;t 0 0 103 9 31 31 1 void;r 0 0 108 33 1.9 z ice",
        "t 0 0 93 3 7 7 1 deep;t 0 0 96 4 6 6 1 void"
      ];
      for(const s of [-1,1]){
        parts.push(`l ${s*18} 0 12 ${s*18} 0 78 1.5 steel`,
          `l ${s*16} 8 19 ${s*16} 8 71 1 foam`);
        // 正面と背面に長短の目盛りを刻む。
        for(let i=0;i<=10;i++){
          const z=20+5*i,x=i%2===0?10:13;
          parts.push(`s ${i===8?"red":"deep"} 1.1 ${16*s},${8*s},${z} ${14*s},${11*s},${z} ${x*s},${Math.sqrt(324-x*x)*s},${z}`);
        }
      }
      for(let i=0;i<6;i++){
        const a=i*Math.PI/3;
        parts.push(`t ${21*Math.cos(a)} ${21*Math.sin(a)} 8 3 1.8 1.6 1 slate`);
      }
      // 水位を示す浮きと背面のしずく印。
      parts.push("e 0 -18 37 6 1.5 6 ice;t 0 -18 38 10 6 0 .22 ice",
        "s gold 1.5 9,16,53 14,12,53 16,8,53");
      return parts.join(";");
    })(),
    front:"e 0 12 37 13 7.5 11 foam;f 0 38 5.5 fierce",
  },
  55: { // お星さまの海馬
    title: "三つ星",
    story: "額の星を合図に、冠の三つの星が順番に灯る。",
    flavor: "迷子の稚魚には、どの星も帰り道を教えてくれる。",
    body: [0,0,3],
    gearScale: 1,
    retainWholeBody: true,
    voxelBounds: {radius: 72, height: 108},
    back: ["s gold 2 -32,0,53 -18,-6,61 0,-9,55 18,-6,61 32,0,53;l 0 -9 44 0 -9 74 3 gold",
      ...[-1,0,1].map(s=>{
        const x=s*31,z=s?54:77,scale=s?.82:1.15;
        const pt=(a,r,h)=>{
          const dx=scale*r*Math.sin(a),tilt=s*.69;
          return [x+dx*Math.cos(tilt)-h*Math.sin(tilt),-8+dx*Math.sin(tilt)+h*Math.cos(tilt),z+scale*r*Math.cos(a)];
        };
        return [motifSkin([[-11,0],[-8,7],[0,10],[8,7],[12,0]].map(([h,r])=>Array.from({length:11},(_,i)=>pt(i*Math.PI/5,r,h))),j=>j===3?"foam":"gold"),
          ...Array.from({length:5},(_,i)=>motifSkin([[5,6,8],[9,6,7],[15,3,4],[20,0,0]].map(([r,w,d])=>
            [[-w,0],[0,d],[w,0],[0,-d],[-w,0]].map(([u,h])=>pt(i*Math.PI*.4+Math.atan2(u,r),Math.hypot(r,u),h))),
            (_,j)=>j===0?"sun":"gold"))].join(";");
      })].join(";"),
    front: "",
  },
  56: { // 大洋の海図頭
    title: "レーダー皿",
    story: "大きな凹面のレーダー皿が、回転台の上でゆっくり空を掃く。中央の受信棒へ戻る緑の光が、霧の沖の船影を拾う。",
    flavor: "緑の線が一周するたび、帰る船の灯が一つ増えた。",
    voxelBounds: {radius: 76, height: 136},
    body: [0,8,4],
    omitBodyParts: ["l iv","b iv","f fierce"],
    gearScale: 0.91,
    battleTurn: 118,
    back: (() => {
      const parts=[
        "t 0 0 1 6 29 27 .9 deep;t 0 0 7 4 27 24 .9 gold;t 0 0 11 18 24 21 .9 sky",
        "t 0 0 29 4 22 22 .9 steel;t 0 0 33 4 19 18 1 deep;t 0 0 37 3 21 21 1 tan",
        "l 0 -5 38 0 -21 72 8 steel;l -15 -21 71 15 -21 71 5 deep"
      ];
      for(const s of [-1,1]){
        parts.push(`s slate 4 ${s*13},1,39 ${s*13},-14,50 ${s*13},-21,71`,
          `l ${s*13} -21 71 ${s*17} -21 71 6 gold`,
          `l ${s*13} -21 71 ${s*18} -21 71 3 deep`);
      }
      // 皿の局所座標で曲面と補強材をそろえ、開口を上に傾ける。
      const point=(r,a,offset=0)=>{
        const h=r*Math.cos(a),d=r*r/112+offset;
        return [r*Math.sin(a),-13+.88*d-.475*h,78+.475*d+.88*h].map(n=>+n.toFixed(2));
      };
      const ring=(r,d)=>Array.from({length:41},(_,i)=>point(r,i*Math.PI/20,d));
      parts.push(motifSkin([2,10,19,27,34,40,44].map(r=>ring(r,0)),"ice",1.4),
        `s gold 2.1 ${ring(44,0).join(" ")}`,
        `s steel 1.6 ${ring(31,-3).join(" ")}`,
        "l 0 -21 71 0 -19 75 8 slate");
      for(let i=0;i<10;i++){
        const a=i*Math.PI/5;
        parts.push(`s ${i%2?"steel":"tan"} 1.65 ${[6,20,31,42].map(r=>point(r,a,-2.7)).join(" ")}`);
      }
      for(const a of [0,2*Math.PI/3,-2*Math.PI/3]){
        parts.push(`l ${point(38,a).join(" ")} ${point(0,0,34).join(" ")} 1.7 slate`);
      }
      parts.push("l 0 12 91 0 19 95 5 deep;l 0 18 95 0 22 97 4 lime",
        `s lime 1.6 ${[0,10,19,27,34,40].map(r=>point(r,1.02,1.5)).join(" ")}`);
      return parts.join(";");
    })(),
    front: "",
    fixedFront: "e 0 15 18 13 6 10 foam;f 0 19 5 fierce",
  },
  57: { // 潮流の墨問屋
    title: "大筆",
    story: "大きな白い手紙に、太い筆で黒い宛名を書く。墨の文字は海の向こうからも読め、船へ行き先を知らせる。",
    flavor: "筆の一画が乾く前に、島から返事の旗が上がった。",
    body: [-24,0,8],
    retainWholeBody: true,
    omitBodyParts: ["f fierce"],
    gearScale: 1,
    voxelBounds: {radius: 94, height: 144},
    battleTurn: 113,
    back: `h iv 2 1.5 -6,10 58,1 69,43 5,53;
      s deep 4 -12,0,17 0,1,28 10,5,48 22,7,59 30,6,58;
      s plum 4.5 -9,2,14 1,10,20 9,17,36 19,21,45 30,20,46`,
    front: (() => {
      const parts=["e -24 4 21 14 9 14 plum;e -24 11 21 11 4 10 foam;f -24 22 4.8 fierce",
        "h ink 4 .6 10,29 16,26 27,29 39,27 48,21 54,12 51,25 43,33 28,37 17,35",
        "h ink 4 .6 11,28 14,21 19,18 36,17 21,21 16,26 15,30",
        "h red 4 .75 53,34 60,33 61,39 54,40"];
      // 紙に接した穂先から軸へ、毛束の曲がりと太さを断面ごとに変える。
      const profile=[
        [4,13,29,2],[7,20,28,4],[14,28,24,7],[24,31,20,11],
        [31,30,18,12],[39,28,15,10],[44,27,14,10]
      ];
      for(let i=1;i<profile.length;i++){
        const [z,x,y,r]=profile[i-1], [end,u,v,w]=profile[i];
        for(let h=z;h<end;h++){
          const t=(h-z)/(end-z),radius=r+(w-r)*t;
          const color=h<26?"ink":h<29?"deep":h<32?"tan":"iv";
          parts.push(`t ${x+(u-x)*t} ${y+(v-y)*t} ${h} 1 ${radius} ${radius} 1 ${color}`);
        }
      }
      for(let i=0;i<12;i++){
        const a=i*Math.PI/6;
        const strand=(x,y,z,r)=>[x+r*Math.sin(a),y+r*Math.cos(a),z].join(",");
        parts.push(`s ${i%3===0?"deep":"tan"} 1 ${strand(31,20,25,10.8)} ${strand(30,18,31,11.7)} ${strand(28,15,39,i%3===0?8:9.6)}`);
      }
      const axis=z=>[27-(z-44)*.18,14-(z-44)*.29,z].join(" ");
      for(const [a,b,r,c] of [[44,51,10,"ink"],[52,55,9,"gold"],[56,105,7,"wood"],[106,109,7,"gold"],[110,113,7,"ink"]]){
        for(let z=a;z<=b;z++) parts.push(`t ${axis(z)} 1 ${r} ${r} 1 ${c}`);
      }
      parts.push("s red 1.6 14,-6,113 11,-7,121 13,-8,126 18,-8,128 22,-7,124 21,-6,119 17,-6,113",
        "s plum 3.6 30,20,46 36,16,47 36,10,48",
        "s deep 3.4 30,6,58 30,12,59 23,17,60 17,15,59");
      return parts.join(";");
    })(),
  },
  58: { // 霧港の号笛長
    title: "汽笛船",
    story: "丸窓の船橋を背負って、霧の港へ漕ぎ出す。煙突の横の真鍮笛を鳴らすと、向こう岸の船が長い汽笛で応える。",
    flavor: "港の子どもたちは、霧で何も見えない朝にも、あの一声で船が帰ってきたとわかる。",
    body: [12,0,19],
    gearScale: 1.12,
    voxelBounds: {radius: 84, height: 96},
    back: (() => {
      // 吃水から舷側へ一続きに膨らむ船殻。船首は前へ反り、船尾は丸く閉じる。
      const stations = [[-56,2],[-51,12],[-40,18],[-21,21],[7,21],[28,17],[46,10],[60,1]];
      const hull = [];
      for (let z=3; z<=21; z+=2) {
        const t=(z-3)/18;
        const edge=stations.map(([x,w])=>[x*(.77+.23*t),w*(.24+.76*Math.sqrt(t))]);
        const outline=edge.concat(edge.slice().reverse().map(([x,y])=>[x,-y]));
        const paint=z<9 ? "red" : z<17 ? "deep" : z<21 ? "iv" : "tan";
        hull.push("h "+paint+" "+z+" 1.1 "+outline.map(p=>p.map(n=>n.toFixed(2)).join(",")).join(" "));
      }
      return hull.join(";");
    })(),
    front: [
      ...(() => {
        // 後ろに傾く煙突。外筒、縁、はしごを同じ中心線に沿わせる。
        const axis=z=>-28-(z-22)*.12;
        const stack=["t -28 0 21 3 13 13 1 slate;t -28 0 24 6 11 8 1 deep"];
        for(let i=0;i<8;i++){
          const a=i*Math.PI/4;
          stack.push(`t ${-28+11.5*Math.cos(a)} ${11.5*Math.sin(a)} 24 1.5 1 1 1 steel`);
        }
        for(let z=29;z<67;z++){
          const color=z>=44&&z<54?"red":z>=54?"ink":"deep";
          stack.push(`t ${axis(z)} 0 ${z} 1 8.5 8.5 1 ${color}`);
        }
        for(const [z,r,c] of [[30,8.7,"slate"],[43,8.6,"iv"],[55,8.6,"iv"],[64,9,"deep"],[67,9,"slate"]]){
          stack.push(`r ${axis(z)} 0 ${z} ${r} 1.25 z ${c}`);
        }
        stack.push(`t ${axis(67)} 0 60 10 6.4 6.4 1 void`);
        for(const y of [-3,3]){
          stack.push(`l ${axis(27)-10} ${y} 27 ${axis(63)-10} ${y} 63 .95 steel`);
          for(const z of [30,60]) stack.push(`l ${axis(z)-7} ${y} ${z} ${axis(z)-10} ${y} ${z} 1 slate`);
        }
        for(let z=29;z<=62;z+=5) stack.push(`l ${axis(z)-10} -3 ${z} ${axis(z)-10} 3 ${z} .8 steel`);
        return stack;
      })(),
      "l -25 0 42 -16 0 42 2.3 gold;t -16 0 40 13 3.8 3.8 1 gold;t -16 0 52 6 3.5 6 1 gold;e -16 0 58 3.9 3.9 1 ink",
      "s foam 1.3 31,-15,25 42,-11,26 53,-5,28 60,0,29 53,5,28 42,11,26 31,15,25",
      ...[-1,1].map(side=>"l 38 "+side*12+" 21 38 "+side*12+" 26 1.2 steel"),
      ...[-1,1].flatMap(side=>[3,14].map(x=>"e "+x+" "+side*15+" 42 4 1.6 4 ink;e "+x+" "+side*16+" 42 2.5 1 2.6 ice")),
      ...[-1,1].map(side=>"r -18 "+side*19+" 22 4.2 1.6 y red;l -18 "+side*18+" 25 -18 "+side*18+" 28 1.2 tan"),
    ].join(";"),
  },
  59: { // 荒波くだきの磯山
    title:"潮吹き岩",
    story:"黒い岩場の三つの穴から、高さの違う白い潮がまっすぐ吹き上がる。沖の船は三本の水柱を目印に荒波を避ける。",
    flavor:"いちばん高い潮柱が月を切ると、沖から短い汽笛が返った。",
    gearScale:1,
    body:[1,2,6],
    fittings:{"e berry":[0,0,-18], "e pink":[0,0,-20], "v red":[0,0,-25], "l apr":[0,0,-25], "l pink":[0,0,-25], "e iv":[0,0,-18]},
    faceSurface:"e 0 15 18 12 3 8 foam",
    back:[...[
      [-23,-9,18,15,24],[1,-9,19,17,30],[27,-9,17,14,25],
      [-41,-6,11,9,16],[42,-4,10,9,13],[-19,1,10,10,17],[21,0,10,9,15]
    ].map(([x,y,w,d,h],k)=>motifSkin([[2,1],[h*.54,.92],[h,.53],[h-2,.13]].map(([z,r],j)=>
      Array.from({length:8},(_,i)=>{
        const a=(i%7)*2*Math.PI/7+k*.7+j*.16;
        return [x+w*r*Math.cos(a)-j,y+d*r*Math.sin(a),z+(j===1||j===2?Math.sin(3*a)*3:0)];
      })),(j,i)=>["slate","deep","ink","slate","deep","slate","steel"][(k+j+i)%7],1.25)),
      `e -24 -8 24 8 5 2 void;e 1 -8 29 10 6 2 void;e 26 -8 24 8 5 2 void;
      s sky 4.5 -24,-9,23 -29,-9,30 -30,-9,36 -25,-9,41;s foam 3.3 -25,-9,41 -21,-9,45;
      s foam 4 1,-9,28 1,-9,42 0,-9,57 3,-9,69;s ice 2 -2,-8,39 -4,-10,59 -11,-9,69;s foam 2 4,-9,42 9,-10,58 15,-9,63;e -13 -8 74 2 2 3 ice;e 6 -8 76 2 2 2 foam;
      s sky 4.5 26,-9,23 32,-9,30 35,-9,37 31,-9,43;s foam 3.3 31,-9,43 27,-9,47;
      s sea 3.5 -46,-11,6 -31,-11,9 -15,-11,6 1,-11,9 17,-11,6 33,-11,9 47,-11,6`].join(";"),
    front:"",
  },
  60: { // 大波止の橋守
    title:"浮桟橋",
    story:"四本の杭の間に、太い板を並べた浮桟橋が伸びる。青い綱で船を止めると、潮が上がっても荷車は渡れる。",
    flavor:"板が波に上下しても、桟橋は港の入口をまっすぐ指していた。",
    gearScale:1.22,
    body:[0,7,10],
    faceSurface:"e 0 15 15 11 3 7 foam",
    back:`b 0 -10 20 48 17 4 2 wood;b 0 -10 25 45 15 2 1 tan;
      e -27 -9 8 15 9 6 sea;e 0 -9 8 17 10 6 sea;e 27 -9 8 15 9 6 sea;
      l -39 -10 19 -39 -10 39 2.4 wood;l 39 -10 19 39 -10 39 2.4 wood;
      s sky 1.8 -39,-10,34 -25,-10,29 -12,-10,33;s sky 1.8 39,-10,34 25,-10,29 12,-10,33;
      e -19 -9 28 3 2 2 gold;e 19 -9 28 3 2 2 gold;s sea 3.5 -52,-11,5 -35,-11,9 -17,-11,5 0,-11,9 17,-11,5 35,-11,9 52,-11,5`,
    front:"",
  },
  61: { // 花畑のかぶ姫
    title:"子かぶの花日傘",
    story:"葉の間に咲いた一輪が、お昼どきになるとゆっくり開く。桃色の花びらの下へ子かぶが寄り、親かぶは茎を少し傾けてふたりを日陰に入れる。",
    flavor:"八百屋の前でお昼寝中。花びらから白いほっぺがはみ出すたびに、日傘がそちらへ傾く。",
    body:[0,3,3],
    back:"s moss 3 -1,-3,19 1,-8,30 -2,-9,43 -4,-7,47;p moss -6 3 -2,29 -18,35 -25,32 -18,25 -3,24;p lime -7 3 0,31 9,40 19,42 16,35 4,29;e -4 -11 53 8 6 6 gum;e -4 -16 57 8 6 6 pink;e -4 -19 60 5 4 4 pink;l -4 -7 53 -4 -12 60 1.4 apr;e -12 -7 50 8 6 6 gum;e -18 -8 51 8 6 6 pink;e -22 -9 52 5 4 4 pink;l -9 -4 51 -17 -5 54 1.4 apr;e -9 0 44 8 6 6 gum;e -13 4 41 8 6 6 pink;e -15 6 39 5 4 4 pink;l -7 0 48 -12 6 44 1.4 apr;e 1 0 44 8 6 6 gum;e 5 4 41 8 6 6 pink;e 7 6 39 5 4 4 pink;l -1 0 48 4 6 44 1.4 apr;e 4 -7 50 8 6 6 gum;e 10 -8 51 8 6 6 pink;e 14 -9 52 5 4 4 pink;l 1 -4 51 9 -5 54 1.4 apr;e -4 -2 51 7 5 5 gold;e -6 1 53 2 2 2 sun;e -1 1 51 2 2 2 sun",
    front:"a 8.55 3 10 19 5 12 2 moss;k 19 6 12 8 7 8 iv;v -19 6 6 4 4 6 iv;v 19 6 6 4 4 6 iv;a 19 5 18 24 5 25 2 moss;k 25 5 25 5 3 3 lime;f -19 13 2 doze;f 19 13 2 doze",
  },
  62: { // まどろみ大苔玉
    title: "大苔玉",
    story: "丸い苔玉をひと回り大きく育て、寝ぐせの先に一輪だけ花を咲かせた。ふかふかの苔の丸に埋もれて、昼寝を続ける。",
    flavor: "花が一輪開くと、苔玉のてっぺんにも小さな春が増える。",
    body: [-4,21,28],
    gearScale: 1.3,
    battleTurn: 88,
    back: `e -4 -8 12 36 26 8 tea;e -4 -8 15 30 21 4 iv;
      e -4 -5 34 31 28 30 moss;e -4 -4 36 25 22 24 lime;e -5 -1 40 16 14 18 moss;
      s wood 2.2 -3,-5,49 1,-5,55 8,-4,62 16,-3,63;e 17 -3 64 8 5 8 pink;e 9 -4 65 5 4 6 gum;e 22 -3 64 5 4 5 pink;
      s lime 1.5 -19,-3,17 -15,-3,27 -12,-2,41 -4,-1,49`,
    front: "",
  },
  63: { // 畝渡りの水番長
    title: "回転スプリンクラー",
    story: "太い支柱の上で十字の散水管がゆっくり回り、四つの口から水の弧を遠い畝まで届ける。",
    flavor: "夕方の畑に、水の円がいくつも重なった。",
    voxelBounds: {radius: 102, height: 108},
    body: [0,0,8],
    gearScale: 1,
    battleTurn: 131,
    faceSurface: "e 0 9 20 12 5 10 foam",
    back: (() => {
      const parts=[
        "t 0 0 1 5 23 21 .86 deep;t 0 0 6 3 21 19 .86 sea;r 0 0 9 17 2 z moss;t 0 0 11 4 11 10 .85 moss",
        "t 0 0 38 5 10 9 1 sea;t 0 0 43 20 7 7 1 steel;r 0 0 49 7 1.5 z deep;r 0 0 56 7 1.5 z gold",
        "t 0 0 62 4 11 11 1 gold;t 0 0 66 10 10 10 1 moss;t 0 0 76 4 11 9 1 gold",
        "t 0 0 80 3 6 5 1 deep;e 0 0 83 4 4 2 steel"
      ];
      for(let i=0;i<4;i++){
        const a=(i+.28)*Math.PI/2,c=Math.cos(a),s=Math.sin(a);
        const pt=(u,v,z)=>[c*u-s*v,s*u+c*v,z].map(n=>+n.toFixed(2));
        const pipe=(color,r,...path)=>parts.push(`s ${color} ${r} ${path.map(p=>pt(...p)).join(" ")}`);
        pipe("sea",3.6,[8,0,71],[32,0,71],[37,2,72],[40,7,74]);
        pipe("gold",4.5,[11,0,71],[14,0,71]);
        pipe("steel",4,[29,0,71],[31,0,71]);
        pipe("gold",4.5,[40,7,74],[42,11,76]);
        pipe("deep",3.6,[42,11,76],[43,13,77]);
        // 水束を二筋に分け、落下するにつれてしずくの間隔を広げる。
        for(const j of [0,1]){
          const arc=t=>[43+(j?8:22)*t,13+(j?51:59)*t,77+(j?32:48)*t-(j?91:110)*t*t];
          pipe(j?"ice":"sky",j?1.2:1.9,...Array.from({length:10},(_,k)=>arc(k*.07)));
          for(const t of [.69,.77,.87,.99]){
            const [x,y,z]=pt(...arc(t)),r=j?1.4:2;
            parts.push(`e ${x} ${y} ${z} ${r} ${r} ${r*1.55} ${j?"ice":"sky"}`);
          }
        }
      }
      return parts.join(";");
    })(),
    front: "",
  },
  64: { // 百発の種まき頭
    title: "大型播種機",
    story: "大きな漏斗に集めた種を五本の管へ落とし、接地した鋤で切った畝へ一列ずつまく。",
    flavor: "夜明けの畑に、種の点線が地平線まで続いていた。",
    body: [0,29,17],
    gearScale: 1,
    voxelBounds: {radius: 88, height: 94},
    back: (() => {
      const parts=[
        "h moss 16 2 -35,-5 35,-5 35,11 15,25 12,38 -12,38 -15,25 -35,11",
        "l -45 0 16 45 0 16 3 steel;l -19 27 10 19 27 10 2 steel",
        "l -32 -27 12 32 -27 12 2.5 deep"
      ];
      for(const s of [-1,1]){
        const x=32*s;
        parts.push(`l ${s*10} 27 16 ${s*10} 27 10 3 steel`);
        parts.push(`s moss 3 ${x},-27,12 ${x},0,16 ${s*12},26,14`,
          `l ${x} 0 16 ${x} -7 38 3.2 tea;l ${x} 0 16 ${x} 6 38 2.4 tea`);
        // 車軸は進行方向に直交。タイヤの外側に金色のハブを置く。
        for(const [offset,y,r,w] of [[45,0,16,5],[19,27,10,3]]){
          const hub=offset*s;
          parts.push(`e ${hub} ${y} ${r} ${w*.85} ${r*.7} ${r*.7} slate`,
            `r ${hub} ${y} ${r} ${r-w} ${w} x ink`,
            `e ${hub+s*w*.7} ${y} ${r} 2 ${r*.4} ${r*.4} gold`,
            `e ${hub+s*w} ${y} ${r} 1.6 2.5 2.5 deep`);
          for(let i=0;i<12;i++){
            const a=i*Math.PI/6,u=y+(r-1)*Math.cos(a),v=r+(r-1)*Math.sin(a);
            parts.push(`l ${hub-w*.64} ${u} ${v} ${hub+w*.64} ${u} ${v} 1.4 deep`);
          }
        }
      }
      // 角を落とした種箱。内壁と縁は同じ輪郭から作る。
      const tray=(z,w,d,color)=>parts.push(`h ${color} ${z} .75 ${-w+4},${-d} ${w-4},${-d} ${w},${4-d} ${w},${d-4} ${w-4},${d} ${4-w},${d} ${-w},${d-4} ${-w},${4-d}`);
      for(let z=32;z<=59;z++){
        const k=Math.min(1,(z-32)/19),lip=z>=57?1:0;
        tray(z,32+10*k+lip,6+11*k+lip,z>=57?"tea":z>=51?"moss":z>=48?"lime":"wood");
        if(z>=51) tray(z,39,14,"void");
      }
      for(let i=-2;i<=2;i++){
        const x=i*14;
        for(const y of [-8,0,8]) for(const dx of [-3,3]){
          const h=53+(y===0?1:0)+Math.cos(i*7+y+dx);
          parts.push(`e ${x+dx} ${y} ${h} 4.4 4.6 4 ${(i+y+dx)%3?"gold":"lime"}`);
        }
        parts.push(`b ${x} -3 31 5 5 3 1 deep`,
          `s gold 2.6 ${x},-5,31 ${x},-13,27 ${x},-19,16 ${x},-27,11`,
          `l ${x} -27 13 ${x} -30 5 2.6 steel`,
          `s slate 2.3 ${x},-23,7 ${x},-27,3 ${x},-35,2.5`,
          `e ${x} -32 6 1.6 2 1.5 gold`);
      }
      return parts.join(";");
    })(),
    front: "",
  },
  65: { // 木もれび傘屋さん
    title: "葉傘",
    story: "雨上がりには葉先と葉先を虹がつなぐ。大きな一枚葉の葉脈が、雨を受け止める傘骨になった。雨粒は葉先へ集まり、曲がった葉柄を握る手の少し先で地面に落ちる。",
    flavor: "雨宿りのお客は、葉先から落ちるしずくの音で昼寝する。",
    body: [-13,12,5],
    gearScale: 1.3,
    battleTurn: 121,
    voxelBounds: {radius: 72, height: 124},
    back: [leafParasol(), ...["red","apr","sun","lime","sea","sky","lil"].map((color,i)=>
      "s "+color+" 1.35 "+Array.from({length:27},(_,j)=>{
        const a=j*Math.PI/26,r=39-2.05*i;
        return [r*Math.cos(a),-6,47+r*Math.sin(a)].join(",");
      }).join(" "))].join(";"),
    front: "",
  },
  66: { // 森砦のみの守
    title: "みの小屋",
    story: "編んだみのを肩から大きく広げ、わら束を丸く三段に葺いた。森に雨が来ると、門番が軒から顔を出し、旅人を乾いたわらの中に迎える。",
    flavor: "雨粒がわらの穂先を伝う。入口には、小さな長靴が一足ずつ増えていく。",
    gearScale: 1.28,
    battleTurn: 116,
    body: [0,24,3],
    back: thatchedShelter(),
    front: "",
  },
  67: { // 双莢の連打頭
    title: "回転豆莢",
    story: "左右の腕で、豆の詰まった大きな莢をくるりと返す。片方が空になるころには、もう片方の豆が熟している。",
    flavor: "右の莢がぱちん、左の莢がぱちん。畝の向こうで、子どもたちが手を打ってまねをする。",
    body: [11,0,17],
    omitBodyParts: ["f fierce"],
    gearScale: 1,
    voxelBounds: {radius: 92, height: 110},
    back: (() => {
      // +Xが正面。莢の背を丸め、両縁を手前へ起こす。
      const parts=["e -2 0 20 17 25 14 moss;e 8 0 24 11 17 13 lime"];
      for(const s of [-1,1]){
        for(let i=0;i<3;i++){
          const x=12-i*14;
          parts.push(`s moss 4 ${x*.55},${s*15},18 ${x},${s*25},15 ${x*1.25},${s*31},4`,
            `e ${x} ${s*25} 15 5 5 5 lime`);
        }
        parts.push(`s moss 6 0,${s*15},23 -3,${s*26},31 1,${s*33},41`,
          `e 1 ${s*33} 41 9 10 10 moss;r 7 ${s*33} 41 7 1.6 x gold`,
          `s moss 3 10,${s*32},38 12,${s*36},42 13,${s*47},42`);
        const path=[[32,38,2],[37,42,9],[44,51,12],[49,63,12],[49,75,10],[45,84,6],[38,91,1]];
        const rows=path.map(([y,z,w],i)=>{
          const a=path[Math.max(0,i-1)],b=path[Math.min(path.length-1,i+1)];
          const angle=Math.atan2(b[0]-a[0],b[1]-a[1]);
          return [-1,-.7,0,.7,1].map(t=>[9-w*.98*(1-t*t),s*(y+t*w*Math.cos(angle)),z-t*w*Math.sin(angle)]);
        });
        parts.push(motifSkin(rows,"moss",1.8));
        for(const k of [0,4]) parts.push(`s moss 1.75 ${rows.map(row=>row[k]).join(" ")}`);

        for(const [y,z,r] of [[39,47,6],[46,58,7.5],[49,71,7],[45,82,5]]){
          parts.push(`e 1 ${s*y} ${z} ${r*.85} ${r+1} ${r+1} moss`,
            `e 10 ${s*y} ${z} ${r} ${r} ${r} lime;e ${10+r*.78} ${s*(y-1)} ${z+r*.4} 1.6 2 1.5 iv`);
        }
        parts.push(`s sea 1.4 -4,${s*34},40 -5,${s*39},47 -6,${s*46},58 -5,${s*49},71 -3,${s*45},82 9,${s*38},91`);
        parts.push(`s moss 1.7 9,${s*38},91 8,${s*32},95 6,${s*27},93 6,${s*27},89 7,${s*30},89`);
      }
      return parts.join(";");
    })(),
    front: "e 16 0 25 6 13 10 foam;f 0 26 5 fierce",
  },
  68: { // 大庭園の鉢主
    title: "黒松盆栽",
    story: "ようやく顔を出したあの芽が、太い幹をくねらせる黒松になった。鉢主が庭の真ん中に立つと、よくそろった枝の下で小鳥たちが羽を休める。",
    flavor: "曲がり幹の下で、いつもの鉢主は五年ぶんの水やりを思い出していた。",
    body: [0,0,0],
    gearScale: 1.1,
    battleTurn: 110,
    back: `l 0 -18 34 -7 -18 49 5 wood;l -7 -18 49 1 -18 61 4 wood;l -5 -18 47 -29 -18 52 3.6 wood;l -1 -18 57 28 -18 61 3.6 wood;
      l 0 -18 62 -17 -18 68 2.5 wood;l 3 -18 62 23 -18 70 2.5 wood;e -29 -18 53 17 8 4 deep;e -27 -18 54 15 7 4 moss;e 27 -18 62 20 9 5 deep;
      e 25 -18 63 18 8 5 moss;e -5 -18 70 16 7 5 deep;e -4 -18 71 14 6 4 moss;s lime 2 -38,-17,53 -29,-17,57 -18,-17,54;
      s lime 2 18,-17,63 29,-17,66 40,-17,62`,
    front: `s wood 2 0,4,37 -7,4,51 1,4,63;s moss 2.6 -39,4,53 -28,4,57 -16,4,54;s moss 2.6 16,4,63 28,4,66 40,4,62;
      s moss 2.2 -17,4,70 -5,4,73 8,4,71`,
  },
  69: { // 角押し大甲将
    title: "フォークリフト",
    story: "二本の角を地面すれすれまで下ろし、荷箱の下にそっと差し込む。背中の重い甲羅で釣り合いをとれば、山積みの木箱もひと押しで持ち上がる。",
    flavor: "角に残った木箱の跡を、帰り道の子どもたちが数えた。",
    voxelBounds: {radius: 106, height: 105},
    body: [-1,0,23],
    gearScale: 1/1.40,
    omitBodyParts: ["l deep","a steel"],
    faceSurface: "e 0 21 18 13 6 10 foam",
    back: (() => {
      const parts=[
        "h ink 12 5 -51,-14 -44,-22 18,-22 22,-16 22,16 18,22 -44,22 -51,14",
        "h gold 21 5 -53,-13 -44,-23 12,-23 20,-17 20,17 12,23 -44,23 -53,13",
        "e -34 0 27 20 22 14 moss;b -18 0 30 5 16 9 4 deep",
        "b -50 0 22 4 16 5 3 deep;s deep 1.5 -54,0,26 -51,0,34 -44,0,39 -35,0,41 -24,0,39 -19,0,35",
        "l 21 -20 66 21 20 66 2.8 deep;l 25 -21 17 25 21 17 3.4 steel;l 25 -20 25 25 20 25 2.5 deep"
      ];
      for(const s of [-1,1]){
        // 前輪と後輪の中心を車軸で結び、側面にタイヤとハブを重ねる。
        for(const [x,r] of [[9,14],[-37,11]]){
          const y=22*s;
          parts.push(`l ${x} 0 ${r} ${x} ${y} ${r} 3.5 deep;r ${x} ${y} ${r} ${r-4.5} 4.5 y ink`,
            `e ${x} ${y} ${r} ${r*.64} 4 ${r*.64} slate;e ${x} ${26*s} ${r} ${r*.43} 1.6 ${r*.43} gold;e ${x} ${27*s} ${r} 2 1.5 2 deep`);
          for(let i=0;i<12;i++){
            const a=i*Math.PI/6,u=x+(r-1)*Math.sin(a),v=r+(r-1)*Math.cos(a);
            parts.push(`l ${u} ${y-3} ${v} ${u} ${y+3} ${v} 1.2 deep`);
          }
        }
        const side=19*s;
        parts.push(`s deep 2.4 -31,${side},29 -26,${side},58 -21,${side},62 8,${side},62 12,${side},26`,
          `l 21 ${side} 12 21 ${side} 66 3.2 deep;l 24 ${side} 18 24 ${side} 62 1.6 steel`,
          `l 12 ${side} 22 21 ${side} 36 2.5 slate;b 24 ${side} 21 4 4 7 1 slate`,
          `e -52 ${s*11} 24 3 4 2 red;e 16 ${side} 29 3 4 3 iv`,
          `b -15 ${s*23} 15 8 2.5 1.5 1 steel;b 8 ${s*16} 63 3 4 3 1 deep;e 11 ${s*16} 63 1.5 3 2 iv`,
          `s lime 1.25 -51,${s*6},32 -45,${s*12},36 -36,${s*14},38 -27,${s*13},37`);
        const y=13*s;
        parts.push(`b 29 ${y} 17 2.5 4 11 1 gold;b 49 ${y} 8 21 4 2 1 gold`,
          `p gold ${y} 4 68,6 82,6 82,7 68,10`);
      }
      for(const x of [-21,-12,-3,7]) parts.push(`l ${x} -19 62 ${x} 19 62 1.8 slate`);
      return parts.join(";");
    })(),
    front: "",
  },
  70: { // 朝露の大きのこ
    title: "水盤きのこ",
    story: "赤い斑点傘を大きな水盤に反らせ、朝露をたっぷりためる。小鳥が水浴びできる水面を、太い白い軸が支える。",
    flavor: "傘の水盤で一羽が羽をふるうと、森の朝もきらめいた。",
    body: [9,6,0],
    omitBodyParts: ["f grin"],
    gearScale: 1.3,
    battleTurn: 109,
    back: `t -6 -8 3 34 9 8 .94 iv;e -6 -8 6 13 12 6 tan;t -6 -8 5 8 12 9 .94 iv;
      e -6 -8 40 34 22 7 red;e -6 -8 36 26 17 4 iv;
      e -6 -8 47 25 15 4 void;t -6 -8 43 1.5 22 23 .59 sky;
      s ice .85 -22,-12,44.7 -16,-15,44.7 -9,-16,44.7;s ice .8 6,-1,44.7 10,-3,44.7;
      e -33 -8 44 4 3 1.8 iv;e 21 -8 44 4 3 1.8 iv;
      e -17 -24 44 4 2.6 1.7 iv;e 7 -24 44 3 2.5 1.7 iv;
      e -18 8 44 4 2.6 1.7 iv;e 5 8 44 3 2.5 1.7 iv`,
    front: "f 6.9 8.8 3.6 grin",
  },
  71: { // 竹林の笛姫
    title: "パンフルート",
    story: "笹笛を、口を滑らせて鳴らす六本の竹笛に育てた。低い音から高い音まで、森の奥へひとつの旋律を届ける。",
    flavor: "いちばん短い竹筒が鳴ると、朝の小鳥が先に返事をする。",
    body: [-5,-8,17],
    gearScale: 1.32,
    battleTurn: 101,
    back: `b -30 -19 19 5.5 5.5 13 2 moss;b -19 -19 23 5.5 5.5 17 2 lime;b -8 -19 27 5.5 5.5 21 2 moss;
      b 3 -19 31 5.5 5.5 25 2 lime;b 14 -19 35 5.5 5.5 29 2 moss;b 25 -19 39 5.5 5.5 33 2 lime;
      l -33 -20 12 28 -20 32 2.2 wood;s gold 2.2 -31,-18,30 -19,-18,34 -8,-18,38 3,-18,42 14,-18,46 25,-18,50`,
    front: `e -30 -13 32 3.8 2 3.8 void;e -19 -13 40 3.8 2 3.8 void;e -8 -13 48 3.8 2 3.8 void;
      e 3 -13 56 3.8 2 3.8 void;e 14 -13 64 3.8 2 3.8 void;e 25 -13 72 3.8 2 3.8 void;
      s gold 2.2 -31,-13,30 -19,-13,34 -8,-13,38 3,-13,42 14,-13,46 25,-13,50`,
  },
  72: { // 根道の大穴親方
    title: "スコップ",
    story: "一本の長い柄の先に丸い剣先を入れ、太い根ごと土を大きくすくい上げる。",
    flavor: "土をひとすくいするたび、地下道まで焼きいもの匂いが届いた。",
    voxelBounds: {radius: 76, height: 126},
    body: [-21,-9,17],
    gearScale: 1.4,
    battleTurn: 121,
    back: `tri slate 1 0,-23,3 -21,-12,22 0,-21,22;tri steel 1 0,-23,3 0,-21,22 21,-12,22;
      tri slate 1 -21,-12,22 -21,-10,38 0,-18,34;tri slate 1 -21,-12,22 0,-18,34 0,-21,22;
      tri steel 1 21,-12,22 0,-21,22 0,-18,34;tri steel 1 21,-12,22 0,-18,34 21,-10,38;
      l 0 -18 29 0 -12 43 3 steel;l 0 -12 41 0 -4 75 3.1 wood;
      s wood 2.5 0,-4,74 -8,-3,80 -8,-2,85 8,-2,85 8,-3,80 0,-4,74`,
    front: "",
  },
  73: { // 百結びの縄頭
    title: "つり橋",
    story: "谷の両岸に草色のつるを渡し、一本ずつ縄を結んで踏み板を吊った。白い体が橋の中央で見守り、仲間は谷を越えて帰れる。",
    flavor: "つり橋を渡る一歩ごとに、結び目の花が一つずつ揺れた。",
    body: [5,21,6],
    omitBodyParts: ["k wood","r moss","l lime","e lime"],
    gearScale: 0.91,
    voxelBounds: {radius: 96, height: 108},
    battleTurn: 114,
    back: (() => {
      const parts=[];
      const deck=x=>21+7*(x/60)**2;
      const cable=x=>42+34*(x/60)**2;
      const xs=Array.from({length:11},(_,i)=>(i-5)*12);
      for(let x=-72;x<=72;x+=8){
        const z=deck(Math.min(60,Math.abs(x)));
        parts.push(`b ${x} 0 ${z} 3.55 18 2 1 ${x%16?"tan":"wood"}`);
      }
      for(const side of [-1,1]){
        const y=side*16;
        const line=(height,r,color)=>parts.push(`s ${color} ${r} ${xs.map(x=>[x,y,height(x)]).join(" ")}`);
        line(x=>deck(x)-2,2.2,"tea");
        line(cable,2.6,"moss");
        for(const x of xs){
          const top=cable(x),base=deck(x);
          if(Math.abs(x)===60){
            parts.push(`t ${x} ${y} 1 81 5.6 4.3 1 wood;t ${x} ${y} 0 9 7 6 1 slate`,
              `t ${x} ${y} 82 1 3 3 1 tan`,
              `l ${x} ${y} ${top} ${Math.sign(x)*76} ${y} 28 2 moss`);
            for(const z of [26,30,73,77]) parts.push(`r ${x} ${y} ${z} 5.1 1.6 z lime`);
            parts.push(`e ${Math.sign(x)*75} ${y} 28 3.5 3.4 3.5 lime`);
          }else{
            parts.push(`l ${x} ${y} ${base-2} ${x} ${y} ${top} 1.55 tea`,
              `e ${x} ${y} ${top} 3.1 3 3.2 lime;e ${x} ${y} ${base} 2.3 2.6 3 moss`);
            if(Math.abs(x)===36){
              for(const [dx,dz] of [[-2,0],[2,0],[0,-2],[0,2]]) parts.push(`e ${x+dx} ${y+side*2.8} ${top+dz} 1.8 1.5 1.8 iv`);
              parts.push(`e ${x} ${y+side*4} ${top} 1.6 1.4 1.6 gold`);
            }
          }
        }
      }
      for(const x of [-60,60]) parts.push(`l ${x} -20 24 ${x} 20 24 3.5 tea`);
      parts.push("k 6 24 11 4.8 4.8 3.8 wood","s moss 2.6 -12,16,43 -10,21,39 0,22,37 10,21,39 12,16,43");
      return parts.join(";");
    })(),
    front: "",
  },
  74: { // 木いちご揺りかご
    title: "ハンモック",
    story: "木いちご色の布を二本の枝の間に渡す。両端のひもがぴんと張ると、真ん中が眠るのにちょうどいい深さになる。",
    flavor: "風が止んでも、寝息に合わせて少しだけ揺れる。",
    body: [0,1,15],
    gearScale: 1.19,
    voxelBounds: {radius: 80, height: 100},
    battleTurn: 101,
    back: (()=>{
      const parts=[];
      for(const side of [-1,1]){
        const x=side*53;
        parts.push(`s wood 3 ${side*44},0,3 ${x},0,38 ${x},0,61;l ${side*32} -16 35 ${side*32} 16 35 1.7 tan`);
        for(const sign of [-1,1])parts.push(motifSkin([0,.3,.6,1].map(t=>{
          const u=x+sign*13*t,z=61+Math.sin(t*3)*6-t*3,w=6*Math.sin(t*Math.PI);
          return [[u,-w,z-2],[u,0,z],[u,w,z-2]];
        }),sign>0?"lime":"moss"));
        for(let y=-15;y<=15;y+=5)parts.push(`l ${x} 0 55 ${side*32} ${y} 35 1 iv`);
      }
      for(let y=-15;y<=15;y+=2){
        const row=Array.from({length:17},(_,j)=>[(j-8)*4,y,12+23*((j-8)/8)**2+5*(y/15)**2*(1-((j-8)/8)**2)]);
        parts.push("s "+["berry","red","pink","iv"][Math.floor((y+15)/4)%4]+" 1.55 "+row.join(" "));
      }
      return parts.join(";");
    })(),
    front: "",
  },
  75: { // まんまる西瓜座
    title: "西瓜ウォーターベッド",
    story: "縞のある丸い西瓜の皮を、浅い水をたたえる寝台にした。白い枕へ顔を預けると、水面がゆっくり揺れて背中を支える。",
    flavor: "白い枕の端だけが、寝返りのたびに少しだけ濡れた。",
    body: [0,-13,46],
    gearScale: 1,
    battleTurn: 91,
    voxelBounds: {radius: 82, height: 90},
    faceSurface: "e 0 10 16 13 5 9 iv",
    back: (() => {
      // 皮の断面に沿って縞を走らせ、切り口で止める。
      const parts=[];
      const edge=z=>56*Math.sqrt(1-((z-39)/40)**2);
      const point=(r,a,z)=>[r*Math.cos(a),.85*r*Math.sin(a),z].map(n=>+n.toFixed(2));
      for(let z=1;z<36;z++) parts.push(`t 0 0 ${z} 1 ${edge(z)} ${edge(z+1)} .85 lime`);
      for(let i=0;i<14;i++){
        const a=i*Math.PI/7;
        const stripe=(z,delta)=>point(edge(z)-.8,a+delta+.035*Math.sin(.41*z+i),z);
        for(const delta of [-.042,0,.042]){
          const path=[2,5,9,13,17,21,25,29,33,35].map(z=>stripe(z,delta));
          parts.push(`s moss 1.8 ${path.join(" ")}`);
        }
      }
      parts.push("t 0 0 36 2 55 54 .85 iv;t 0 0 38 2 51 50 .85 red;t 0 0 40 1 48 47 .85 red",
        "b 0 0 43 23 28 5 5 sky;e 0 -17 50 24 12 7 iv;k 17 -17 51 8 11 7 foam",
        "s ice 1.2 -22,25,44 -16,28,44 16,28,44 22,25,44");
      for(let i=0;i<18;i++){
        const a=(i+.5)*Math.PI/9;
        parts.push(`l ${point(40,a,41).join(" ")} ${point(43,a,41).join(" ")} 1.9 ink`,
          `l ${point(38,a,41).join(" ")} ${point(41,a,41).join(" ")} 1 ink`);
      }
      // 頭側の弓形の柵と、足元の低い柵。
      for(const s of [-1,1]){
        const y=s*27,z=s<0?64:51;
        parts.push(`a 21 ${y} 41 21 ${y} ${z} 2.3 wood;k 21 ${y} ${z} 3.4 3.4 3.4 gold`,
          `s tan 2.2 -21,${y},${z-2} -12,${y},${z} 0,${y},${z+1} 12,${y},${z} 21,${y},${z-2}`);
        for(let x=-14;x<=14;x+=7) parts.push(`l ${x} ${y} 43 ${x} ${y} ${z} 1.3 tan`);
      }
      return parts.join(";");
    })(),
    front: "e 0 10 48 23 14 6 sky;k 9 20 50 5 5 4 tea;s foam 2 -21,2,52 -13,3,54 0,4,54 13,3,54 21,2,52;k 14 3 55 4 4 3.5 iv;s ice 1.2 -19,14,51 -10,15,53 0,15,54 10,15,53 19,14,51",
  },
  76: { // 年輪の測り守
    title: "量水標",
    story: "川底に根を張り、年輪を刻んだ体で水かさを測る。水面が赤い目盛りに届くと、大声で森じゅうに知らせる。",
    flavor: "川の水が一目盛り上がると、川辺の小鳥まで高い枝へ移った。",
    voxelBounds: {radius: 82, height: 138},
    body: [0,0,64],
    gearScale: 1,
    battleTurn: 118,
    omitBodyParts: ["k wood","l tea","r red"],
    back: (() => {
      const parts=[
        "e 0 0 6 49 35 6 slate;t 0 0 6 6 48 45 .7 sea;t 0 0 12 2 45 43 .7 sky",
        "s ice 1.3 -28,8,14 -19,14,14 -8,16,14;s ice 1.2 13,-15,14 24,-12,14 29,-7,14",
        "e -33 -7 12 12 11 10 slate;e -34 -9 19 10 9 5 moss;e -39 4 11 7 7 6 steel;e 36 11 12 8 7 6 slate;e 37 11 16 7 5 4 moss",
        "b 0 0 49 15 7 44 3 wood;b 0 0 101 15 8 3 2 tea;b 0 0 104 15 8 2 2 lime",
        "b 0 0 77 15 8 3 1 tea;b 0 0 72 14 8 2 1 red"
      ];
      // 正面と背面の目盛りは木柱に埋め込み、長い線に数字を合わせる。
      const digits=["010110010010111","111001111100111","111001111001111"];
      for(const s of [-1,1]){
        const y=s*9;
        parts.push(`b 0 ${s*6} 42 12 2 28 1 iv`);
        for(let i=0;i<=10;i++){
          const w=i%5===0?6:3;
          parts.push(`b ${s*(12-w)} ${y} ${26+i*3.5} ${w} 1 .55 0 ${i>=8?"red":"deep"}`);
        }
        digits.forEach((glyph,i)=>{
          for(let k=0;k<glyph.length;k++) if(glyph[k]==="1"){
            parts.push(`b ${s*(-6+(k%3-1)*2)} ${y} ${31+i*17.5-2.5*Math.floor(k/3)} 1 1.15 1 0 deep`);
          }
        });
      }
      return parts.join(";");
    })(),
    front: "e 0 6 89 12 4 10 foam;e 0 0 14 34 26 4 sky;s foam 1.5 -23,9,16 -16,12,18 -9,13,20 -2,13,18 7,12,19 16,11,17 20,6,16;s foam 1.5 14,-12,17 17,-6,18 18,3,18 14,11,18;b 0 0 20 15 10 1.6 1 red",
  },
  77: { // 丸冠の樫の実王
    title: "どんぐり",
    story: "冠の芽が育ち、大きなどんぐりの帽子を押し上げる。広がった若葉で仲間を雨から守る。",
    flavor: "帽子の編み目を数えているうちに、また一枚、葉が開く。",
    body: [0,24,4],
    gearScale: 1.15,
    faceSurface: "e 0 6 16 10 4 9 tan",
    battleTurn: 115,
    retainWholeBody: true,
    back: [motifShell([[2,0],[7,8],[16,16],[28,21],[42,22],[47,23],[51,17],[54,0]].map(([z,r])=>[z,r,r*.88,0,-7]),"tea"),
      motifSkin(Array.from({length:9},(_,i)=>Array.from({length:49},(_,j)=>{
        const a=j*Math.PI/24,r=30*Math.cos(i*.19)+1.5*Math.sin(a*12+i*3);
        return [r*Math.cos(a),r*.88*Math.sin(a)-7,43+15*Math.sin(i*.19)+Math.sin(a*12+i*3)];
      })),(i,j)=>(i+Math.floor(j/2))%2?"wood":"tan"),
      "s moss 2 0,-7,55 1,-6,63 6,-7,70",...[-1,1].map(s=>motifSkin([0,.3,.6,.8,1].map(t=>{
        const x=1+s*33*t,z=63+9*Math.sin(t*2.9)+s*t*5,w=12*Math.sin(t*Math.PI);
        return [[x,-7-w,z-4],[x,-7,z],[x,-7+w,z-5]];
      }),(_,i)=>i?"lime":"moss"))].join(";"),
    front: "",
  },
  78: { // 大玉割りの巨石
    title: "割れた西瓜",
    story: "石の一振りで真っ二つに割った大玉を、両肩で軽々と支える。",
    flavor: "どちらが甘いか聞くと、もう半分ずつに割ってくれる。",
    body: [0,8,3],
    gearScale: 1.15,
    retainWholeBody: true,
    battleTurn: 107,
    back: [-1,1].map(s=>{
      const pt=(u,v,h)=>[s*(28+u*.85-h*.52),-6+h*.85+u*.52,36+v];
      const ring=(r,h)=>Array.from({length:33},(_,j)=>pt(r*Math.cos(j*Math.PI/16),r*Math.sin(j*Math.PI/16),h));
      return [motifSkin([[0,-25],[13,-21],[21,-14],[25,-5],[25,0],[22,0],[20,0],[0,0]].map(([r,h])=>ring(r,h)),
        (i,j)=>i===6?"red":i===5?"iv":i===4?"lime":j%4<2?"moss":"lime"),
        ...Array.from({length:8},(_,j)=>{
          const a=j*Math.PI/4;
          return "l "+pt(11*Math.cos(a),11*Math.sin(a),1).join(" ")+" "+pt(14*Math.cos(a),14*Math.sin(a),1).join(" ")+" 1.2 ink";
        })].join(";");
    }).join(";"),
    front: "",
  },
  79: { // 秋空の四翼将
    title: "カエデトンボ",
    story: "赤いカエデの葉翼を頭上へ二対ひらき、長い尾で空中の姿勢を保つ。風が止まっても、葉の上でぴたりと静止できる。",
    flavor: "夕方の水面には、四枚の羽だけが細い十字に映った。",
    voxelBounds: {radius: 104, height: 112},
    body: [0,10,14],
    gearScale: 1,
    battleTurn: 126,
    omitBodyParts: ["k moss","k lime","l sea","f fierce"],
    back: (() => {
      const parts=["e 0 6 35 11 19 11 clay;e 0 20 36 12 10 10 apr",
        "s tea 5 0,1,35 0,-24,37 0,-47,41 0,-65,46",
        "s red 3.5 0,-9,39 0,-30,41 0,-52,45 0,-67,48"];
      for(let i=0;i<6;i++){
        const y=-16-i*9;
        parts.push(`e 0 ${y} ${36+i*1.7} 5.3 1.7 5.3 ${i%2?"gold":"clay"}`);
      }
      // 前翅は前へ、後翅は尾の側へ開き、中央の葉脈を少し高くする。
      for(const s of [-1,1]) for(const fore of [true,false]){
        const wing=(x,w)=>[
          s*x,(fore?13:-2)+(fore ? .31 : -.58)*x+w,
          (fore?38:40)+(fore ? .19 : .36)*x+4*Math.sin(x/20)-Math.abs(w)*.23
        ];
        const profile=fore?
          [[5,2,2],[21,5,6],[35,9,10],[46,14,13],[48,9,8],[60,12,10],[61,6,6],[78,.6,.6]]:
          [[5,2,2],[17,7,7],[29,14,11],[37,19,15],[40,10,8],[51,16,14],[54,7,6],[66,.6,.6]];
        const rows=profile.map(([x,a,b])=>[wing(x,-a),wing(x,0),wing(x,b)]);
        parts.push(motifSkin(rows,(j,k)=>j<1?"tea":k===0?"clay":fore?"apr":"red",1.15),
          `s gold 1.2 ${rows.map(r=>r[1].map((n,i)=>i===2?n+1:n)).join(" ")}`);
        for(const i of [3,5]) for(const k of [0,2]){
          const [x,y,z]=rows[i-2][1];
          parts.push(`s sun 1.1 ${x},${y},${z+1} ${rows[i][k]}`);
        }
      }
      return parts.join(";");
    })(),
    front: "k 9 25 40 5 5 5 red;e 0 28 34 9 4 6 iv;f 0 34 3.7 fierce",
  },
  80: { // 森ごと挽く大臼
    title: "唐臼",
    story: "踏み木の向こうで木の杵が持ち上がる。重い杵が石臼のくぼみに落ち、硬い実をひと息に砕く。",
    flavor: "どすん、と響くたびに森のリスが一歩近づく。",
    body: [-12,16,5],
    gearScale: 1.23,
    voxelBounds: {radius: 78, height: 100},
    battleTurn: 149,
    back: [motifShell([[2,0],[2,15],[5,19],[15,21],[21,23],[23,17],[19,13],[10,6],[10,0]].map(([z,r])=>[z,r,r*.91,30,-8]),(i,j)=>i>4?"deep":i===4?"steel":j%3?"slate":"deep",15,.84),
      motifShell([[30,0],[30,8],[32,10],[37,10],[41,7],[46,5],[63,5],[69,4],[69,0]].map(([z,r])=>[z,r,r,30,-8]),j=>j<2?"tan":"wood"),
      motifSkin([[-52,6,10],[-34,17,7],[-8,34,5],[30,63,7],[38,69,4]].map(([x,z,w])=>[[x,-8-w,z-4],[x,-8+w,z-4],[x,-8+w,z+4],[x,-8-w,z+4],[x,-8-w,z-4]]),(_,i)=>i===2?"tan":"wood"),
      ...[-18,2].map(y=>motifShell([[1,10],[5,9],[30,5],[37,5],[40,2],[40,0]].map(([z,r])=>[z,r,r*.65,-8,y]),"wood",8,.48)),
      ...Array.from({length:15},(_,i)=>`e ${30+11*Math.cos(i*2.4)} ${-8+10*Math.sin(i*2.4)} ${23+i%4} 3 3 3 tan`),
      "b -52 -8 6 1 10 4 .5 tan;b 38 -8 69 1 4 4 .5 tan;l -8 -24 34 -8 8 34 3 slate"].join(";"),
    front: "",
  },
  81: { // 玉石まんじゅう
    title: "飛び石",
    story: "丸い体を流れの中でぴたりと止めると、両岸から玉石が一つずつ顔を出す。小さな足でも、跳ねて渡れるほどの間隔だ。",
    flavor: "夕方には、石の背の小さな水たまりが同じ空を映す。",
    body: [0,-14,12],
    retainWholeBody: true,
    omitBodyParts: ["v ash","b ash","l slate","e steel","f calm","k wood"],
    gearScale: 1,
    voxelBounds: {radius: 101, height: 92},
    battleTurn: 102,
    back: (() => {
      const parts=[];
      // 岸と岸の間を流れる沢。川幅と流れの向きを少しずつ変える。
      for(let y=-42;y<=42;y++){
        const x=6*Math.sin(y/16),w=68*Math.sqrt(1-(Math.max(0,Math.abs(y)-14)/29)**2)+2*Math.sin(y/6);
        parts.push(`b ${x} ${y} 4 ${w} .7 2 0 sea;b ${x} ${y} 6 ${w-1} .7 1 0 sky`);
      }
      // 石の水際を絞り、上面には丸みのある踏み面を残す。
      const stone=(x,y,w,d,h,shade)=>{
        parts.push(`e ${x} ${y} 7 ${w+3} ${d+2} 1.5 ice;t ${x} ${y} 2 ${h-6} ${w*.85} ${w} ${d/w} slate`,
          `e ${x} ${y} ${h-4} ${w} ${d} 4.6 ${shade}`,
          `e ${x-2} ${y+1} ${h} ${w*.6} ${d*.45} 1.2 steel;e ${x+4} ${y-5} ${h-1} 4 3 1.8 moss`);
      };
      stone(-52,0,11,11,13,"slate");
      stone(-28,11,11,10,14,"slate");
      stone(0,17,12,10,14,"slate");
      stone(28,10,11,10,14,"slate");
      stone(52,0,11,11,13,"slate");
      for(const s of [-1,1]){
        const x=s*69,y=s*6;
        parts.push(`e ${x} ${y} 6 16 33 6 tea;e ${x} ${y} 10 15 32 5 moss`,
          `e ${x} ${y-11} 13 8 12 3 lime;e ${x+5*s} ${y+9} 11 6 8 4 slate`);
        parts.push(`e ${x-s*4} ${y+20} 13 7 7 4 steel;e ${x+s*2} ${y-24} 11 6 6 5 slate`);
        for(const dx of [-6,0,6]) parts.push(`l ${x} ${y-11} 14 ${x+dx} ${y-14} ${dx?22:26} 1.7 moss`);
      }
      parts.push("s moss 1.2 -71,6,13 -73,6,20 -71,7,25",
        "e -74 7 25 3 2 2 iv;e -68 7 25 3 2 2 iv;e -71 5 26 2 3 2 iv;e -71 9 26 2 3 2 iv;e -71 8 27 2 2 2 gold",
        "s foam 1 -8,27,7 0,29,8 9,27,7;s ice 1.2 10,-26,7 8,-19,7 13,-13,7");
      for(const [x,y] of [[-44,8],[-18,-15],[20,13],[43,-10]]){
        parts.push(`s ice 1.1 ${x},${y-13},7 ${x+2},${y-4},7 ${x},${y+4},7 ${x+1},${y+14},7`);
      }
      stone(0,-14,18,13,11,"slate");
      return parts.join(";");
    })(),
    front: "k 6 -10 15 5 6 4 tan;e 0 -15 22 13 10 7 ash;k 22 -15 27 4 6 5 moss;k 21 -13 30 3 3 2 lime;e 0 -7 26 15 10 12 ash;e 0 0 26 11 5 9 iv;f 0 26 4.4 calm",
  },
  82: { // 段積み石垣王
    title: "石のアーチ橋",
    story: "段積み石垣王は、ずらしていた石を高く弧に組む石橋になった。左右の太い橋脚から石の輪が持ち上がり、中央の要石が谷の両岸へ重みを分けている。",
    flavor: "橋の真ん中で一番小さな石工が手を振った。昔の石垣より遠くへ、返事の声が届いた。",
    body: [0,11,45],
    voxelBounds: {radius: 80, height: 112},
    gearScale: 0.94,
    battleTurn: 115,
    back: [
      'b 0 -15 66 21 2.5 2.5 1 slate',
      ...[-1,1].flatMap(side => [
        `b ${side*44} 0 4 15 21 4 2 slate`,
        `b ${side*44} 0 10 14 19 3 1 ash`,
        `p slate 0 16 ${side*31},13 ${side*57},13 ${side*57},44 ${side*17},54 ${side*17},39`,
        ...[17,25,33,41].map((z,i) =>
          `b ${side*(49-i)} 0 ${z} ${8+i} 17 4 1 ${i%2?'slate':'steel'}`),
        ...[-15,15].flatMap(y => [
          ...[20,39,55].map(x =>
            `b ${side*x} ${y} ${61-x*.15} 3 3 7 1 ash`),
          `s slate 2.4 ${side*18},${y},66 ${side*40},${y},63 ${side*59},${y},59`,
          `b ${side*55} ${y} 61 4 4 2 1 tan`,
          `t ${side*55} ${y} 63 4 4 1 1 gold`,
        ]),
      ]),
      ...Array.from({length:15},(_,i)=>{
        const edge = (j,r) => {
          const a=j*Math.PI/15;
          return `${(r*Math.cos(a)).toFixed(2)},${(13+r*.91*Math.sin(a)).toFixed(2)}`;
        };
        const inner=i===7?27:31, outer=i===7?48:43;
        return `p ${i===7?'gold':i%2?'ash':'slate'} 0 ${i===7?21:i%2?19:18} ${edge(i,inner)} ${edge(i,outer)} ${edge(i+1,outer)} ${edge(i+1,inner)}`;
      }),
      ...[-1,1].flatMap(side=>[
        `p slate 0 17 0,49 ${side*59},41 ${side*59},47 0,56`,
        ...Array.from({length:5},(_,i)=>{
          const x=i*12+6;
          return `b ${x*side} 0 ${56-x*.15} 6 19 2 1 ${i%2?'ash':'tan'}`;
        }),
      ]),
    ].join(';'),
    omitBodyParts: ['b ash','f fierce','b gold'],
    front: "",
    fixedFront: `b 0 12 84 18 12 10 3 ash;b -12 8 95 7 5 2 1 gold;f 0 84 8 fierce`,
  },
  83: { // 星描きパステル
    title: "虹",
    story: "星描きパステルは、ふたつの星をリボンの先でくるりと回す。星がこぼした七色の粉で、雲から雲へ大きな虹を描く。",
    flavor: "虹を描きおえると、リボンの星をひと振り。雲のほっぺにも、きらりとひとつずつ。",
    body: [0,10,11],
    gearScale: 1,
    battleTurn: 111,
    omitBodyParts: ['e lil','e foam','f grin','t iv'],
    back: [
      ...['pink','apr','gold','foam','ice','sky','lil'].map((color,i)=>{
        const r=55-i*3.6;
        const arc=Array.from({length:25},(_,j)=>{
          const a=j*Math.PI/24;
          return [r*Math.cos(a),-3-11*Math.sin(a),12+1.13*r*Math.sin(a)].map(n=>n.toFixed(2)).join(',');
        });
        return `s ${color} 3.4 ${arc.join(' ')}`;
      }),
      'e 0 2 7 49 19 7 ice;e 0 6 10 29 16 6 iv',
      'k 41 -3 12 14 14 12 iv;k 53 1 9 10 10 8 foam;k 32 5 9 13 12 9 iv',
      'k 45 9 10 9 8 7 iv;k 23 14 9 10 9 7 foam;k 9 17 8 11 8 6 iv',
      ...[-1,1].flatMap(d=>[
        `s pink 3 ${d*4},10,45 ${d*14},9,50 ${d*20},9,53 ${d*23},10,51 ${d*24},11,45 ${d*22},12,40 ${d*15},12,41 ${d*4},11,45`,
        `s pink 2.7 ${d*6},10,45 ${d*14},10,40 ${d*19},11,34 ${d*20},12,28 ${d*17},14,25`,
        `v ${d*17} 15 24 5 3 7 pink;v ${d*17} 15 24 7 2 4 pink;e ${d*17} 17 24 2 1.5 2 iv`,
        `v ${d*43} 16 15 4 2 6 gold;v ${d*43} 16 15 6 2 3 gold`,
      ]),
    ].join(';'),
    front: `t 0 10 12 30 10 10 .92 iv;t 0 10 14 4 10.5 10.5 .92 lil;v 0 14 46 9 5 12 pink;v 0 14 46 12 4 8 pink;
      p gold 19 2 0,55 2.5,49 9,49 4,44 5.5,38 0,41 -5.5,38 -4,44 -9,49 -2.5,49;e -1 21 48 2 1 2 iv;
      k 7 17 27 2 1.5 1.3 pink;f 0 30 5 grin`,
  },
  84: { // 稜線の研磨長
    title: "回転砥石",
    story: "稜線の研磨長は、背負っていた砥石を大きな輪に組み直した。両手で抱えた鉄の棒を回る石にそっと当てると、山の稜線が映るほどぴかぴかになる。",
    flavor: "砥石が回るたび、削れた火花が一粒だけ谷へ落ちる。朝にはその場所に小さな光る石ができていた。",
    body: [-36,-4,30],
    gearScale: 1,
    battleTurn: 145,
    omitBodyParts: ['l steel','b ash','l slate','f fierce'],
    back: [
      motifShell([[1,54,25,-3],[5,55,26,-3],[10,51,22,-3],[11,50,21,-3]],'deep',24,.32),
      'b -3 0 6 50 21 5 4 deep',
      'b -32 3 11 23 16 2 2 steel;b 17 -6 12 29 16 3 2 slate',
      ...[-18,16].flatMap(y=>[
        `p steel ${y} 4 -6,12 31,12 22,45 17,49 8,49 3,45`,
        `p deep ${y} 5 4,16 21,16 13,36`,
        `b 13 ${y} 14 22 6 3 2 ash`,
      ]),
      'l 13 -21 45 13 -24 45 9 deep;l 13 16 45 13 21 45 7 wood',
      ...Array.from({length:17},(_,i)=>{
        const x=(i-8)*2.75, h=Math.sqrt(23*23-x*x);
        return `b ${13+x} 0 45 1.65 10 ${h} 0 steel`;
      }),
      motifSkin([[24,-10],[27,-8],[27,8],[24,10]].map(([r,y])=>
        Array.from({length:41},(_,i)=>[13+r*Math.cos(i*Math.PI/20),y,45+r*Math.sin(i*Math.PI/20)])),
        j=>['ash','slate','ash'][j]),
      'l 13 -26 45 13 24 45 4 gold',
      'l -45 -3 27 -49 0 17 4 deep;l -34 -3 27 -30 0 17 4 deep',
      'b -49 1 16 7 9 4 3 deep;b -30 1 16 7 9 4 3 deep',
      't -40 -4 22 16 12 10 .88 slate;t -40 -4 32 5 11 12 .9 sun',
      'e -40 -4 54 13 12 7 sun;b -37 4 54 13 7 2 2 gold',
      'l -51 -2 37 -46 12 29 4 steel;l -30 -3 37 -26 8 38 4 steel',
      'p slate 10 4 -55,21 -14,39 -13,46 -55,28;p ash 10 4.4 -55,26 -13,44 -13,46 -55,28',
      'e -46 14 28 5 5 5 sun;e -27 13 37 5 5 5 sun',
    ].join(';'),
    front: `f -40 47 6 fierce;
      l -13 12 45 -22 14 71 2 sun;l -13 13 45 -11 14 65 1.5 gold;l -13 14 45 -24 16 56 1.5 gold;
      v -13 15 45 4 2 10 iv;v -13 15 45 9 2 4 iv;v -24 15 76 2 2 4 sun;v -10 14 69 2 2 3 gold`,
  },
  85: { // 鋼顎の締め頭
    title: "パイプレンチ",
    story: "赤い柄の付け根のねじで、黒いあごの開きを変える。上下の歯がかみ合えば、つるつるした管も逃さない。",
    flavor: "歯の間に残ったしずくが、朝日を受けて光る。",
    body: [-11,12,5],
    gearScale: 1.13,
    faceSurface: "e 0 9 18 11 4 8 foam",
    battleTurn: 119,
    back: (()=>{
      const pt=(u,y,v)=>[-42+.83*u-.55*v,y,9+.55*u+.83*v];
      const forged=(sections,color)=>motifSkin(sections.map(([u,v,w,d])=>
        [[-w,-d*.65],[-w*.8,-d],[w*.8,-d],[w,-d*.65],[w,d*.65],[w*.8,d],[-w*.8,d],[-w,d*.65],[-w,-d*.65]].map(([a,b])=>pt(u,b,v+a))),color);
      const parts=[forged([[3,0,5,3],[12,0,7,3],[25,0,5,2],[55,0,7,3],[60,2,11,6],[75,3,12,6],[78,3,10,5],[78,3,0,0]],"red"),
        forged([[49,10,3,4],[94,10,4,5],[94,-1,15,5],[100,-1,15,5],[104,1,12,4],[105,4,7,2],[106,4,0,0]],"ink"),
        forged([[68,-5,7,4],[74,-6,10,6],[78,-6,10,5],[79,-6,0,0]],"steel"),
        "r -42 0 9 5 2.2 y red"];
      for(const y of [-3,3])for(const v of [-5,5])parts.push( "s red 2.1 "+[11,32,57].map(u=>pt(u,y,v)).join(" "));
      for(let u=55;u<=66;u+=2)parts.push("s steel 1.3 "+[pt(u,-6,6),pt(u,6,6),pt(u,6,16),pt(u,-6,16),pt(u,-6,6)].join(" "));
      for(let v=-15;v<5;v+=3)for(const u of [78,94])parts.push("s slate 1.2 "+[pt(u,-5,v),pt(u===78?80:92,0,v),pt(u,5,v)].join(" "));
      return parts.join(";");
    })(),
    front: "",
  },
  86: { // 金穂じゃらりん
    title: "猫じゃらし",
    story: "鉢から伸びた金色の穂が、風を受けて大きくしなる。",
    flavor: "ひとふりするたび、塀の上に猫が一匹増える。",
    body: [0,2,2],
    gearScale: 1.15,
    retainWholeBody: true,
    back: [-1,0,1].map(s=>{
      const p=t=>[s*(13+27*t),-6+6*t,37+46*t-24*t*t+17*(1-Math.abs(s))*t];
      const parts=[`s moss 1.6 0,-6,10 ${p(0)} ${p(.4)} ${p(.7)} ${p(1)}`];
      for(let i=0;i<18;i++){
        const t=i/20+.1,[x,y,z]=p(t),w=2+6*Math.sin(t*Math.PI);
        for(let j=0;j<6;j++){
          const a=j*Math.PI/3+i*2;
          parts.push(`l ${x} ${y} ${z} ${x+s*4+w*Math.cos(a)*(1-Math.abs(s))} ${y+w*Math.sin(a)} ${z+3+w*Math.cos(a)*s} 1.15 ${j%2?"gold":"sun"}`);
        }
      }
      return parts.join(";");
    }).join(";"),
    front: "",
  },
  87: { // 大理石の車輪王
    title: "ダンプカー",
    story: "車輪に力がみなぎり、背負った石ごと荷台を傾ける。採石場の一日分の石を一度に降ろせる。",
    flavor: "がらがらと岩を降ろしたあと、荷台に小さな水晶が一粒残った。",
    body: [0,37,1],
    gearScale: 1.24,
    battleTurn: 96,
    back: (()=>{
      const parts=["b 0 0 17 20 34 4 3 deep","b 0 23 30 18 11 11 3 gold","b 0 28 36 17 8 5 2 deep"];
      for(const side of [-1,1]){
        const bed=[[-43,26,22],[-31,21,21],[14,24,20],[19,47,24],[38,47,24]];
        parts.push(motifSkin(bed.map(([y,z,w],i)=>[[0,y,z],[side*w,y,z],[side*(w+4),y,z+(i<3?19:2)],[side*(w+2),y,z+(i<3?20:3)]]),(_,i)=>["tea","gold","sun"][i]));
        for(const y of [-24,23]){
          parts.push(motifSkin([[15,0],[15,11],[18,14],[27,14],[29,10],[29,6],[30,6],[30,0]].map(([x,r])=>Array.from({length:25},(_,i)=>[x*side,y+r*Math.sin(i*Math.PI/12),15+r*Math.cos(i*Math.PI/12)])),(i,j)=>i>=5?"gold":i===2&&j%2?"slate":"ink"));
        }
      }
      for(const [x,y,h] of [[-11,-22,50],[9,-13,48],[-8,3,40],[10,-30,45]])parts.push(motifShell([[26,13,13,x,y],[h-8,12,12,x,y],[h,5,6,x-3,y],[h,0,0,x-3,y]],(i,j)=>j%3?"slate":"steel",7));
      return parts.join(";");
    })(),
    front: "",
  },
  88: { // ばね結びペコリーナ
    title: "びっくり箱",
    story: "リボンをほどくと、花びらのようなふたが開いてばねが伸びる。",
    flavor: "中から聞こえるくすくす笑いだけは、ふたを閉めても隠せない。",
    body: [0,1,56],
    gearScale: 1.15,
    voxelBounds: {radius: 75, height: 123},
    back: [motifShell([[2,0,0],[2,23,17],[5,26,19],[9,23,16],[22,25,18],[26,28,21],[29,28,21],[29,24,17],[21,22,15],[20,0,0]],
      (i,j)=>i===2||i===5?"gold":i>6?"plum":j%6<2?"pink":"gum",24,.48),
      "s steel 2 "+Array.from({length:89},(_,i)=>[10*Math.sin(i*.29),9*Math.cos(i*.29),23+i*.45]).join(" "),
      ...[-1,1].map(s=>motifSkin([0,.25,.55,.85,1].map(t=>{
        const x=s*(26+18*t),w=17*Math.sqrt(1-t*t),z=28+13*t-16*t*t;
        return [[x,-w,z],[x,0,z+5],[x,w,z]];
      }),(_,i)=>i?"gum":"pink",1.3))].join(";"),
    front: "",
  },
  89: { // 石算盤の勘定頭
    title: "得点板",
    story: "石算盤の勘定頭は、石の玉を大きな数字札に返す競技場の得点板になった。珠をひと払いすると遠い席からも点が読め、町の運動会の声が同じ数字へ集まる。",
    flavor: "最後の数字が裏返ると、山の向こうの客席からも一拍遅れて歓声が返ってきた。",
    body: [0,13,0],
    gearScale: 1.1,
    battleTurn: 117,
    back: `l -38 0 8 -38 0 72 4 wood;l 38 0 8 38 0 72 4 wood;l -43 0 73 43 0 73 4 steel;
      b -22 0 53 10 4 14 2 iv;b 0 0 53 10 4 14 2 ash;b 22 0 53 10 4 14 2 iv;
      r -22 -7 68 7 2 y gold;r 0 -7 68 7 2 y gold;r 22 -7 68 7 2 y gold;
      l -22 -7 68 -22 -4 64 2 steel;l 0 -7 68 0 -4 64 2 steel;l 22 -7 68 22 -4 64 2 steel`,
    front: `b -22 7 62 6 1.5 1.5 1 red;b -16 7 57 1.5 1.5 4 1 red;b -22 7 53 6 1.5 1.5 1 red;b -16 7 49 1.5 1.5 4 1 red;b -22 7 44 6 1.5 1.5 1 red;
      b 0 7 62 6 1.5 1.5 1 sun;b -6 7 57 1.5 1.5 4 1 sun;b 6 7 57 1.5 1.5 4 1 sun;b 0 7 53 6 1.5 1.5 1 sun;b -6 7 49 1.5 1.5 4 1 sun;b 6 7 49 1.5 1.5 4 1 sun;b 0 7 44 6 1.5 1.5 1 sun;
      b 22 7 62 2 1.5 1.5 1 deep;b 22 7 53 2 1.5 1.5 1 deep;b 22 7 44 2 1.5 1.5 1 deep;
      e -38 7 14 3 3 3 red;e 38 7 14 3 3 3 red`,
  },
  90: { // 整地の地ならし王
    title: "ロードローラー",
    story: "整地の地ならし王は、胴幅いっぱいの太い前輪で砂を締めるロードローラーになった。一往復で足跡の残る広場を平らにし、祭りの輪がどこまでも丸く広がる。",
    flavor: "大きな前輪が通ったあと、砂の上には最初の足跡だけが残った。そこから今夜の踊りが始まる。",
    body: [0,-4,29],
    gearScale: 1,
    omitBodyParts: ['b slate','k steel','f fierce'],
    back: [
      // 一本の鋼輪。円周に沿った断面を左右の軸受まで通す。
      ...Array.from({length:35},(_,i)=>{
        const h=Math.sqrt(17.5**2-(i-17)**2);
        return `b 0 31 ${i+1} 37 ${h.toFixed(2)} .6 0 steel`;
      }),
      'b 0 -13 21 19 27 6 4 deep;b 0 -7 28 25 17 3 2 sun',
      'b 0 -18 41 13 4 9 4 wood;b 0 -29 25 19 16 7 4 sun;b 0 -29 32 18 15 4 3 gold',
      'b 0 -44 26 13 2 6 2 deep;b 0 -45 17 21 3 3 2 slate',
      ...[22,25,28,31].map(z=>`b 0 -46 ${z} 12 1 .7 .4 steel`),
      'k 16 -44 28 2 2 3 red;l 14 -27 33 14 -27 47 2.5 slate;l 14 -27 46 14 -30 49 2.5 deep',
      ...[-1,1].flatMap(d=>[
        `r ${37*d} 31 18 15 2 x ash;r ${38*d} 31 18 10 2 x slate`,
        `l ${20*d} -5 23 ${41*d} 13 19 4 sun;l ${41*d} 13 19 ${41*d} 32 18 4 sun`,
        `l ${37*d} 31 18 ${43*d} 31 18 6 gold;e ${44*d} 31 18 2 3 3 deep`,
        `l ${40*d} 31 19 ${39*d} 44 32 2.2 gold`,
        `r ${23*d} -26 16 10 5.5 x deep;l ${18*d} -26 16 ${29*d} -26 16 8 slate`,
        `r ${31*d} -26 16 6 2 x gold;e ${34*d} -26 16 3 4 4 sun`,
        ...Array.from({length:16},(_,i)=>{
          const a=i*Math.PI/8, y=-26+14*Math.cos(a), z=16+14*Math.sin(a);
          return `l ${18*d} ${y} ${z} ${28*d} ${y+1.5*Math.sin(a)} ${z-1.5*Math.cos(a)} 2.1 ink`;
        }),
        `s sun 2 ${26*d},-42,28 ${26*d},-36,34 ${26*d},-16,34 ${26*d},-10,28`,
        `b ${22*d} -26 34 5 10 2 1 gold`,
      ]),
      'b 0 44 33 40 2 1.5 1 slate;b 0 10 38 20 5 4 2 clay;k 16 15 39 3 2 3 iv',
      'l 0 10 39 0 8 45 2 slate;r 0 8 45 10 1.8 z deep',
      'k 15 -6 60 6 5 6 tea;k 15 -2 60 3 2 3 tan',
      'e 0 -7 65 15 12 6 sun;b 0 -2 64 16 9 2 2 gold',
    ].join(';'),
    front: 'k 12 9 45 4 4 4 tan;e 0 3 51 7 4 5 iv;e 0 7 54 2.6 2 1.8 ink;f 0 55 6 fierce',
  },
  91: { // 岩盤めくりの主
    title: "地層",
    story: "地中の岩を押し上げると、昔の川底が波打つ縞になって現れた。",
    flavor: "白い層から貝が出た。山の上にも海の記憶がある。",
    body: [1,17,4],
    gearScale: 1.24,
    battleTurn: 108,
    voxelBounds: {radius: 73, height: 118},
    back: motifSkin(Array.from({length:12},(_,i)=>Array.from({length:37},(_,j)=>{
      const a=j*Math.PI/18,r=i===11?0:1-.025*i+.05*Math.sin(j*4+i);
      const x=47*r*Math.cos(a),y=20*r*Math.sin(a)-6;
      return [x,y,2+i*(4.6+.25*Math.cos(a))+Math.min(i/4,1)*(9*Math.sin(x/10+y/17)+x*.3+(x>8?-7:0))];
    })),i=>["deep","slate","clay","tan","wood","iv","tea","clay","tan","deep","slate"][i],1.3),
    front: "",
  },
  92: { // 天球ビーだまる
    title: "天球儀",
    story: "青いビー玉を囲む星の軌道が傾き、星の動きを写す天球儀になった。",
    flavor: "いちばん小さな星を目で追ううちに、東の空が白くなった。",
    body: [0,-1,35],
    gearScale: 1,
    omitBodyParts: ['k iv','f grin'],
    battleTurn: 113,
    voxelBounds: {radius: 76, height: 116},
    back: [
      't 0 0 0 4 27 27 .8 deep;t 0 0 4 2 27 25 .8 gold;t 0 0 6 5 25 13 .8 plum',
      't 0 0 11 3 14 9 .8 gold;t 0 0 14 6 9 6 .8 deep;r 0 0 15 8 1.5 z gold',
      'r 0 0 54 36 2.5 y gold;r 0 0 54 33 1.2 y wood',
      ...Array.from({length:36},(_,i)=>{
        const a=i*Math.PI/18;
        const mark=r=>[r*Math.cos(a),2,54+r*Math.sin(a)].join(' ');
        return `l ${mark(i%3?35:33)} ${mark(37)} 1 ${i%3?'wood':'iv'}`;
      }),
      'l -12 0 20 12 0 88 2.5 gold;e -12 0 20 4 4 4 sun;e 12 0 88 4 4 4 sun',
      'e 0 0 54 22 22 22 sky',
      ...[-1,1].map(d=>`s gold 2.2 ${d*8},0,13 ${d*21},0,17 ${d*34},0,29 ${d*41},0,44 ${d*41},0,54 ${d*36},0,54`),
      'k 40 0 54 5 4 5 gold;k 40 3 54 3 2 3 lil',
      ...[[-1.8,'gold'],[0,'lil'],[1.8,'gold']].map(([offset,color])=>{
        const arc=Array.from({length:49},(_,i)=>{
          const a=i*Math.PI/24;
          return [30*Math.cos(a),27*Math.sin(a),54+offset-12*Math.sin(a)-7*Math.cos(a)].map(n=>n.toFixed(2)).join(',');
        });
        return `s ${color} 1.5 ${arc.join(' ')}`;
      }),
      'l -30 0 61 -35 0 62 2 gold;l 30 0 47 35 0 46 2 gold',
      ...Array.from({length:8},(_,i)=>{
        const a=i*Math.PI/4;
        return `e ${20*Math.cos(a)} ${16*Math.sin(a)} 9 2.5 2.5 1.7 ${i%2?'gold':'ice'}`;
      }),
      'e -25 15 53 5 5 5 lil;e 24 -16 55 5 5 5 sun',
      // 背面に星を結び、柄杓の輪郭を球面に沿わせる。
      ...[[15,-11],[11,-7],[6,-7],[2,-3],[-10,-2],[-8,-10],[0,-11],[2,-3]].flatMap(([x,z],i,stars)=>{
        const point=([u,v])=>[u,-Math.sqrt(22**2-u*u-v*v),54+v].join(' ');
        return [
          ...(i?[`l ${point(stars[i-1])} ${point([x,z])} 1.25 ice`]:[]),
          `e ${point([x,z])} 1.8 1.8 1.8 ${i%3?'iv':'gold'}`,
        ];
      }),
      'v 0 0 94 5 4 10 gold;v 0 0 94 9 4 4 gold;v 0 3 94 3 2 5 iv',
    ].join(';'),
    front: `e -10 13 68 5 3 4 ice;e -11 15 69 3 2 2 iv;e -15 14 63 2 2 2 iv;v 15 14 63 2 2 5 iv;v 15 14 63 4 2 2 iv;
      s ice 1.5 9,8,72 15,10,66 19,9,59;
      k 9 19 54 2 1.5 1.5 pink;f 0 59 6 grin`,
  },
  93: { // 万力てこの大親方
    title: "ジャッキ",
    story: "横ねじを回して左右の支点を引き寄せると、ひし形の腕が立ち上がり、重い梁を持ち上げる。",
    flavor: "ハンドル一回りで、梁の下に小さな通り道ができた。",
    body: [0,12,3],
    gearScale: 1.22,
    battleTurn: 117,
    back: [motifShell([[2,0,0],[2,26,15],[5,27,15],[8,18,11],[10,11,8],[10,0,0]],j=>j===2?"steel":"slate",16,.42),
      ...[-1,1].flatMap(side=>[-1,1].map(up=>motifSkin([[0,9],[.18,7],[.74,6],[1,8]].map(([t,w])=>{
        const x=side*(30-25*t),z=34+up*25*t;
        return [[x,-w,z-3],[x,-w,z+3],[x,-w+2,z+3],[x,-w+2,z],[x,w-2,z],[x,w-2,z+3],[x,w,z+3],[x,w,z-3],[x,-w,z-3]];
      }),(_,i)=>i===3?"ink":up>0?"steel":"slate"))),
      "l -34 0 34 38 0 34 2.3 deep;r 40 0 34 5 1.5 y gold;s wood 1.8 40,0,34 45,4,34 45,4,22 45,15,22",
      ...[-30,30].map(x=>`l ${x} -11 34 ${x} 11 34 4 gold`),
      ...Array.from({length:18},(_,i)=>`r ${i*3-26} 0 34 2.6 .8 x steel`),
      motifShell([[56,7,5],[60,16,8],[64,17,8],[64,0,0]],"deep",12,.48)].join(";"),
    front: "",
  },
  94: { // 鋼雨傘の衛士長
    title: "和傘",
    story: "鉄の傘骨が放射状に伸び、仲間を覆う大傘を開く。内側に渡した糸が風の力を分け合う。",
    flavor: "傘の真下に立つと、雨音がきれいな輪になって聞こえる。",
    body: [0,6,3],
    gearScale: 1.2,
    retainWholeBody: true,
    battleTurn: 104,
    back: [motifSkin([0,11,26,30,36,44].map(r=>Array.from({length:49},(_,i)=>{
      const a=i*Math.PI/24;
      return [r*Math.cos(a),r*Math.sin(a),74-r*.35-r*r*.004-(i%2)*r*.045];
    })),(i,j)=>i===3?"iv":i===2?"red":j%4<2?"steel":"slate"),
      "l 0 0 12 0 0 78 2 wood",
      ...Array.from({length:24},(_,i)=>{
        const a=i*Math.PI/12,p=(r,z)=>[r*Math.cos(a),r*Math.sin(a),z];
        return `s tan 1 0,0,74 ${p(24,63)} ${p(44,51)};s gold .85 0,0,39 ${p(24,63)}`;
      })].join(";"),
    front: "",
  },
  95: { // 岩盤の大槌長
    title: "杭打ち機",
    story: "滑車で赤い大槌を引き上げ、二本の案内柱に沿って杭の頭へ落とす。",
    flavor: "一打のあと、谷の向こうからもう一打返ってくる。",
    body: [-17,23,14],
    gearScale: 1.18,
    battleTurn: 151,
    voxelBounds: {radius: 73, height: 111},
    back: [...[-1,1].map(side=>motifSkin([[11,1],[13,1],[21,1],[22,.7],[22,0]].map(([x,s])=>Array.from({length:25},(_,i)=>{
      const a=i*Math.PI/12;
      return [x*side,s*(22*Math.cos(a)+7*Math.sign(Math.cos(a)))-6,10+s*8*Math.sin(a)];
    })),(j,i)=>j===1&&i%2?"ink":"slate")),
      motifShell([[14,18,27],[20,21,26],[25,19,22],[26,12,18],[26,0,0]].map(([z,w,d])=>[z,w,d,0,-6]),"sky",12,.55),
      ...[-1,1].map(s=>`s deep 2 ${s*9},-24,23 ${s*6},22,72 ${s*6},22,5;l ${s*6} 22 70 ${s*6} 22 82 2 steel`),
      "l -8 22 81 8 22 81 4 gold;s ink 1 0,-26,22 0,22,85 0,29,83 0,29,61;l 0 29 2 0 29 41 4.5 wood",
      motifShell([[40,5],[43,10],[47,11],[49,8],[61,8],[63,5],[63,0]].map(([z,r])=>[z,r,r*.8,0,29]),j=>j===1?"slate":"red",12,.65)].join(";"),
    front: "",
  },
  96: { // 晶洞の丸耳守
    title: "ラッパ",
    story: "紫の水晶の間から集音ラッパを開き、鉱脈を伝う小さな響きを拾う。",
    flavor: "洞窟の奥で結晶が育つ音は、氷をかき混ぜる音に似ている。",
    body: [14,23,4],
    faceSurface: "e 0 10 25 10 4 9 ash",
    gearScale: 1.22,
    voxelBounds: {radius: 80, height: 100},
    back: [motifSkin([[-19,4,23],[-8,5,31],[8,8,37],[21,14,40],[30,23,43],[32,23,43],[29,20,43],[20,12,40],[8,5,37],[-4,1,32]].map(([x,r,z])=>Array.from({length:25},(_,i)=>{
        const a=i*Math.PI/12;
        return [x-r*.23*Math.sin(a),-16+r*Math.cos(a),z+7+r*Math.sin(a)];
      })),(j,i)=>j===4?"gold":j>=6?"deep":i%4?"ice":"foam"),
      ...[[-23,-7,26],[-12,-20,39],[-7,-5,20],[4,-18,23],[8,9,22],[10,16,21]].map(([x,y,h])=>
        motifShell([[1,11,9,x,y],[h*.63,9,8,x-3,y],[h,0,0,x-7,y+3]],(j,i)=>["plum","lil","steel","plum","ash","lil"][i],6))].join(";"),
    front: "",
  },
  97: { // 夕映えプリズミア
    title: "蝶",
    story: "夕映えプリズミアは、透明な羽で夕日を受ける大きな蝶になる。四枚の色ガラスの羽が光を分け、地面へ花びらのような虹の斑点を落とす。",
    flavor: "最後の光が羽の端へ来ると、桃色の斑点だけが家へ帰る道を少し先まで照らした。",
    body: [0,5,18],
    voxelBounds: {radius: 76, height: 112},
    gearScale: 1,
    battleTurn: 113,
    omitBodyParts: ['f calm'],
    back: [
      'e 0 -2 43 8 8 21 plum;e 0 -3 28 6 6 11 lil',
      ...[-1,1].flatMap(d=>[true,false].flatMap(upper=>{
        const edge=upper
          ? [[23,81],[33,88],[46,92],[55,91],[59,86],[58,78],[55,73],[56,67],[52,60],[48,58],[48,53],[43,48],[32,44]]
          : [[34,45],[44,42],[49,36],[50,30],[47,25],[43,23],[43,18],[39,13],[33,12],[28,5],[25,12],[18,14],[12,21]];
        const bands=upper?['gold','apr','pink','gum','plum']:['ice','sky','lil','pink','plum'];
        const rows=[.04,.34,.63,.81,.93,1].map(t=>edge.map(([x,z],i)=>{
          const u=i/(edge.length-1);
          const y=upper?-4-20*t*t+10*u*t: -4+12*t*t-6*u*t;
          return [d*(4+(x-4)*t),y,(upper?52:42)-u*9+(z-(upper?52:42)+u*9)*t];
        }));
        const parts=[motifSkin(rows,(j,i)=>j===2&&i>=3&&i<9?upper?'apr':'ice':bands[j],1.4)];
        for(const i of [0,3,6,9,12]){
          parts.push('s plum 1.65 '+rows.map(row=>row[i].join(',')).join(' '));
        }
        for(const i of [2,5,8,11]){
          parts.push('e '+rows[4][i].join(' ')+' 2 2 2 iv');
        }
        const [x,y,z]=rows[2][5];
        parts.push(`v ${x} ${y} ${z} 5 4 8 ${upper?'pink':'lil'}`,
          `v ${x} ${y} ${z} 8 4 5 ${upper?'pink':'lil'}`,
          `e ${x} ${y} ${z} 2.5 4.5 2.5 iv`);
        return parts;
      })),
      ...[-1,1].flatMap(d=>[
        `s plum 1.8 ${4*d},1,57 ${5*d},0,76 ${7*d},-3,90 ${10*d},-5,96 ${13*d},-5,97 ${15*d},-5,94`,
        `e ${15*d} -5 94 3 3 3 apr`,
      ]),
    ].join(';'),
    front: `v 0 10 66 8 4 11 apr;v 0 10 66 11 4 7 apr;e 0 14 66 3 2 3 iv;
      e 0 12 45 11 4 10 iv;k 8 15 42 2.5 1.5 1.5 pink;f 0 46 6 calm`,
  },
  98: { // 岩稜の支保王
    title: "坑道",
    story: "岩の割れ目を木の枠で押し広げ、鉱車の通る坑道を守る。",
    flavor: "坑道の向こうに灯りが見えると、帰りの鉱車の音がする。",
    body: [19,16,4],
    gearScale: 1.09,
    battleTurn: 110,
    back: [motifSkin(Array.from({length:17},(_,j)=>{
        const a=j*Math.PI/16,x=Math.cos(a),z=Math.sin(a),r=45+4*Math.sin(j*4);
        return [[x*19,10,z*41+2],[x*19,-31,z*41+2],[x*(r-6),-32,z*(r+16)+2],[x*r,-15,z*(r+22)+2],[x*(r+4),4,z*(r+17)+2],[x*(r-7),10,z*(r+10)+2],[x*19,10,z*41+2]];
      }),(j,i)=>i===0?"ink":["deep","slate","steel","slate"][(j+i)%4],1.5),
      ...[-1,1].map(s=>`b ${s*20} 12 22 3 4 21 1 wood;l ${s*20} 15 28 ${s*8} 15 40 2 tan;l ${s*7} -35 3 ${s*7} 31 3 1.6 steel`),
      "b 0 13 43 27 5 4 1 wood",...Array.from({length:8},(_,i)=>`b 0 ${i*9-34} 1 12 2 1 .5 wood`)].join(";"),
    front: "",
  },
  99: { // 大峡谷の岩砲台
    title: "投石器",
    story: "山の岩を大きな木の匙に迎え入れ、谷の向こうへ届ける。",
    flavor: "岩が届いた向こう岸から、山びこがひとつ返ってきた。",
    body: [30,14,7],
    gearScale: 1.22,
    faceSurface: "e -3.4 10 27.2 12 5 10 iv",
    voxelBounds: {radius: 72, height: 108},
    back: [...[-14,14].flatMap(y=>[
      `b 0 ${y} 6 38 4 4 .6 wood`,
      ...[-1,1].map(s=>motifSkin([[28,7,5],[15,25,4],[4,44,3],[1,50,2]].map(([x,z,w])=>
        [[x*s-w,y-3,z],[x*s+w,y-3,z],[x*s+w,y+3,z],[x*s-w,y+3,z],[x*s-w,y-3,z]]),(_,i)=>i%2?"wood":"tan")),
      ...[-27,27].map(x=>`b ${x} ${y} 7 2 5 5 .4 slate`)]),
      "b 28 0 6 4 14 4 .4 tea;b -28 0 6 4 14 4 .4 tea;b 1 0 41 3 20 3 .4 slate",
      motifSkin([[25,16,5],[0,41,4],[-27,62,3],[-34,66,7]].map(([x,z,w])=>[[x-w,-w,z],[x+w,-w,z],[x+w,w,z],[x-w,w,z],[x-w,-w,z]]),"wood"),
      motifShell([[59,5,5,-30],[63,13,12,-32],[67,15,14,-32],[68,12,11,-32]],"tan",8,.65),
      motifShell([[65,10,10,-32],[73,12,11,-31],[81,6,5,-34],[82,0,0,-34]],(j,i)=>i%2?"slate":"steel",7)].join(";"),
    front: "",
  },
  100: { // 雲突きの足場楼
    title:"らせん足場",
    story:"雲突きの足場楼は、地面の踏段から雲の腹まで木の螺旋足場を組み、雨樋の穴を空の上で直す。最上段に立つ職人が板を踏むたび、雲の雨音と点検歌が階段を下りて町へ届く。",
    flavor:"雲の下から見た子は、雨粒のあいだを上る黄色い安全帽だけを星のように数えた。",
    gearScale:1.33,
    body:[-10,10,32],
    back:"e 5 -19 50 20 11 10 foam;e 22 -18 48 16 10 10 iv;e -12 -18 47 14 9 9 foam;e 9 -25 53 13 3 7 ice;e 5 -17 43 16 7 5 sky;s steel 3 -20,-17,44 -7,-17,41 7,-17,41 20,-17,43 33,-17,40;s ice 1.5 -20,-20,42 -7,-20,39 7,-20,39 20,-20,41 33,-20,38;l -17 -21 40 -20 -21 24 1.7 sky;e -20 -21 20 3 2 4 sea;l 3 -21 41 0 -21 27 1.8 ice;e 0 -21 23 3 2 4 sky;l 24 -21 40 27 -21 28 1.7 sky;e 27 -21 24 3 2 4 sea;h wood 3.0 1.4 -14.9,-5.1 -32.9,-3.9 -31.9,-12.0 -14.5,-8.5;l -31.9 -7.9 3.0 -32.9 -8.0 11.0 1.3 wood;h tan 6.7 1.4 -14.4,-8.8 -31.4,-13.3 -26.2,-20.4 -12.2,-11.8;h wood 10.4 1.4 -11.9,-12.1 -25.1,-21.5 -16.5,-26.4 -8.3,-14.2;l -20.5 -23.6 10.4 -21.1 -24.2 18.4 1.3 wood;h tan 14.1 1.4 -7.9,-14.3 -14.9,-26.9 -4.4,-28.8 -3.4,-15.1;h wood 17.8 1.4 -3.0,-15.1 -2.6,-28.8 7.9,-27.2 1.5,-14.5;l 2.5 -27.6 17.8 2.7 -28.4 25.8 1.3 wood;h tan 21.5 1.4 1.9,-14.3 9.5,-26.7 18.3,-22.0 5.6,-12.3;h wood 25.2 1.4 5.9,-12.1 19.5,-21.1 25.1,-14.1 8.3,-9.1;l 21.9 -17.4 25.2 22.7 -17.7 33.2 1.3 wood;h tan 28.9 1.4 8.4,-8.8 25.6,-12.8 26.9,-4.7 9.0,-5.4;h wood 32.6 1.4 8.9,-5.0 26.8,-3.3 23.7,4.5 7.6,-1.7;l 24.7 0.4 32.6 25.7 0.7 40.6 1.3 wood;h tan 36.3 1.4 7.4,-1.4 22.8,5.6 15.8,11.8 4.4,1.2;h wood 40.0 1.4 4.0,1.4 14.3,12.6 4.6,16.1 -0.1,2.8;l 9.3 14.0 40.0 9.7 14.7 48.0 1.3 wood;h tan 43.7 1.4 -0.5,2.9 2.9,16.4 -7.9,16.5 -5.1,3.0;h wood 47.4 1.4 -5.5,2.9 -9.6,16.2 -19.5,13.1 -9.7,1.6;l -14.3 14.3 47.4 -14.7 15.0 55.4 1.3 wood;s wood 2.5 -18.9,-7.1,1.6 -17.0,-11.9,5.3 -12.6,-15.7,9.0 -6.6,-17.8,12.7 0.1,-17.9,16.4 6.2,-16.0,20.1 10.7,-12.3,23.8 12.9,-7.5,27.5 12.3,-2.4,31.2 9.1,2.0,34.9 3.8,5.0,38.6 -2.7,6.2,42.3 -9.3,5.2,46.0;s gold 1.25 -32.9,-8.0,11.0 -29.2,-17.1,14.7 -21.1,-24.2,18.4 -9.7,-28.2,22.1 2.7,-28.4,25.8 14.2,-24.7,29.5 22.7,-17.7,33.2 26.8,-8.8,36.9 25.7,0.7,40.6 19.6,9.0,44.3 9.7,14.7,48.0 -2.5,16.8,51.7 -14.7,15.0,55.4;b -9 7 48 12 6 2 1 wood;s wood 2 -6,5,46 4,-3,43 13,-14,44",
    front:"b -10 5 48 9 6 3 1 wood;l -17 5 48 -17 5 59 1.7 steel;l -3 5 48 -3 5 59 1.7 steel;l -17 5 59 -3 5 59 1.7 steel",
  },
  101: { // 空いっぱい大ふうせん
    title: "熱気球",
    story: "縫い合わせた布に暖かい空気が満ち、かごごと屋根を離れる。",
    flavor: "雲のすき間からのぞく屋根は、どれも切手の大きさだった。",
    body: [0,12,-12],
    gearScale: 1.17,
    voxelBounds: {radius: 77, height: 125},
    back: [motifSkin([[30,8],[43,19],[53,27],[65,33],[75,34],[86,29],[94,19],[98,9],[99,0]].map(([z,r])=>Array.from({length:49},(_,i)=>{
        const a=i*Math.PI/24,d=r*(1-.05*Math.cos(i*Math.PI/2));
        return [d*Math.cos(a),d*Math.sin(a),z];
      })),(j,i)=>j===0?"gold":["red","iv","sky","ice"][Math.floor(i/4)%4]),
      motifShell([[2,0,0],[2,12,9],[13,15,12],[16,16,13],[17,13,10],[6,11,8]],(j,i)=>j===2?"wood":i%2?"tea":"tan",24,.55),
      ...[-1,1].flatMap(x=>[-1,1].map(y=>`l ${x*12} ${y*11} 15 ${x*6} ${y*5} 32 1.3 wood`))].join(";"),
    front: "",
  },
  102: { // 空歌スズメッタ
    title: "鳥の巣",
    story: "細い茎を電線に絡め、風にもほどけない巣を編む。中には柔らかな羽毛を敷いた。",
    flavor: "朝一番に電線が揺れると、巣から三つの返事がする。",
    body: [0,17,17],
    gearScale: 1.19,
    battleTurn: 105,
    back: ["l -51 0 5 51 0 5 2.1 red","e -14 -6 26 8 7 11 foam","e 5 -12 28 8 7 12 iv","e 17 0 26 7 7 10 foam",
      ...Array.from({length:85},(_,i)=>{
        const k=i%10;
        const path=Array.from({length:9},(_,j)=>{
          const a=i*2.4+j*.26,r=22+1.65*k+Math.cos(a*5+i)*2+Math.abs(j-4)*.75;
          return [r*Math.cos(a),.78*r*Math.sin(a),6+k*1.9+3*Math.sin(a*2+i)+Math.abs(j-4)];
        });
        return "s "+["tan","tea","wood","clay"][i%4]+" 1.35 "+path.join(" ");
      })].join(";"),
    front: "",
  },
  103: { // 四方見の風将
    title:"風見鶏",
    story: "四方見の風将の小さな風見矢に、立派な尾羽を持つ鶏が宿った。尾羽に風を受けると矢ごとくるりと向きを変え、風船便の出発を知らせる。",
    flavor: "朝一番に鳴くのは、お日さまが昇ったとき。二度目に鳴くのは、郵便屋さんの背中を押す風が吹いたとき。",
    gearScale: 1,
    battleTurn: 113,
    voxelBounds: {radius: 76, height: 128},
    body: [2,2,16],
    retainWholeBody: true,
    omitBodyParts: ['t slate','l wood','v gold','b red','e iv','f fierce'],
    back: [
      'l 0 -5 21 0 -5 53 5 slate;e 0 -5 52 6 6 6 gold',
      'l -41 -5 57 43 -5 57 2.5 wood',
      'p gold -5 2 30,47 56,57 30,67 35,57',
      'p sea -5 2 -51,47 -35,47 -24,57 -35,67 -51,67 -41,57',
      's ice 1.4 -45,-3,65 -36,-3,57 -45,-3,49',
      'l -7 -5 54 -5 -5 68 2.4 sun;l 8 -5 54 5 -5 68 2.4 sun',
      'l -9 -4 58 -2 -4 58 2.2 gold;l 6 -4 58 13 -4 58 2.2 gold',
      's deep 4 -11,-5,76 -20,-5,87 -29,-5,91 -37,-5,89 -44,-5,80',
      'l -44 -5 80 -46 -5 74 2.5 deep;l -46 -5 74 -45 -5 69 1.5 deep',
      's sea 3.5 -12,-3,74 -22,-3,82 -31,-3,83 -38,-3,78 -40,-3,71',
      's sky 3 -14,-4,72 -22,-4,76 -29,-4,75 -34,-4,69',
      'e 0 -5 75 18 12 13 iv;e 11 -5 81 10 10 15 iv;e 15 -5 94 11 10 11 iv',
      ...[-1,1].flatMap(d=>[
        `e -5 ${d*10-5} 76 12 4 8 sea`,
        ...[0,1,2].map(i=>`l ${-17+i*3} ${d*12-5} ${78-i*4} ${-4+i*3} ${d*12-5} ${81-i*3} 2.4 ${['sky','sea','deep'][i]}`),
        `e 21 ${d*7-5} 96 2.2 2.2 2.8 ink;e 22 ${d*8.5-5} 97 1 1 1 iv`,
      ]),
      'e 8 -5 103 4 4 6 red;e 14 -5 106 4 4 7 red;e 20 -5 104 4 4 6 red',
      'e 23 -5 86 4 4 6 red;v 27 -5 93 9 5 5 sun',
    ].join(';'),
    front: '',
  },
  104: { // 虹結びのお空便
    battleTurn:110,
    title:"封筒",
    story:"虹結びのお空便が手紙にハートの封を押すと、虹色の縁から水色の羽がひらく。青いリボンをなびかせ、手紙と一緒に宛先まで飛んでいく。",
    flavor:"雨粒がひとつ封に残った。受け取った手のひらにだけ、ちいさな虹がかかった。",
    body: [0,-4,37],
    gearScale: 1,
    omitBodyParts: ['e ash','b tan','l sun','k ice','a sky','f low'],
    back: [
      ...[-1,1].flatMap(d=>[0,1,2].flatMap(i=>{
        const rows=[[0,3],[.3,6],[.6,6.5],[.85,4],[1,.8]].map(([t,w])=>{
          const x=30+t*(32-4*i), y=2-(12-3*i)*t*t, z=39-i*5+t*(25-10*i)-4*Math.sin(t*Math.PI);
          return [[d*x,y,z-w],[d*x,y+2,z+w*.35],[d*x,y,z+w]];
        });
        return [motifSkin(rows,(_,k)=>k?'foam':'ice',1.8),
          's sky 1.7 '+rows.map(row=>row[0].join(',')).join(' ')];
      })),
      'a 2 -7 71 18 -10 80 3.5 sky;a 18 -10 80 20 -9 71 3.5 sky;a 20 -9 71 3 -7 70 2.5 ice',
      'a 4 -8 70 15 -10 58 2.6 sky;k 15 -10 58 3.5 3 3 ice',
      'e 0 -2 71 6 5 5 sky;e -1 2 72 2 2 2 iv',
    ].join(';'),
    front: (()=>{
      const paper=(x,z,offset=0)=>[x,8-x*x/190+offset,z+x*x/288];
      const xs=Array.from({length:25},(_,i)=>i*3-36);
      const parts=[
        motifSkin([10,20,30,40,50].map(z=>xs.map(x=>paper(x,z))),'iv',2.3),
        motifSkin([0,.5,1].map(t=>xs.map(x=>paper(x,50-t*(22-.55*Math.abs(x)),2.5))),'foam',1.4),
        's sky 1.7 '+xs.map(x=>paper(x,28+.55*Math.abs(x),4)).join(' '),
        'k 10 10 50 4.5 5 4.5 iv;k 7 4 58 2 1.5 1.5 pink;f 0 62 5 grin',
        'k 3.5 14 30 4.5 3 4.5 pink;p pink 14 2.5 -8,30 0,21 8,30;e -4 17 31 1.5 1 1.5 iv',
        'b -20 0 44 6 2 6 1 pink;v -20 -2 44 3 1 4 iv;v -20 -2 44 4 1 2 iv',
      ];
      for(const d of [-1,1]){
        parts.push('s ice 1.4 '+[36,30,24,18,12,8].map(x=>paper(d*x,10+(36-x)*.8,2.5)).join(' '));
        for(const [i,color] of ['pink','apr','gold','sea','sky','lil'].entries()){
          const x=d*(i*5+4);
          parts.push('l '+paper(x,12,2).join(' ')+' '+paper(x+d*2,15,2.8).join(' ')+' 1.6 '+color);
        }
      }
      for(const z of [22,28,34]){
        parts.push('s slate 1 '+xs.filter(x=>x>=-12&&x<=18).map(x=>paper(x,z,-2.6)).join(' '));
      }
      return parts.join(';');
    })(),
  },
  105: { // 鳴雷の変電将
    title:"変電柱",
    story: "鳴雷の変電将は、電柱の上から街を見守る丸い変圧器になった。雷雲が近づくと、頭の二本の碍子が金色に光り、軒先の灯りを守る。",
    flavor: "夕暮れの通りに、ぶうんと低い鼻歌が響く。窓にひとつずつ灯りがともるたび、丸いほっぺが少しずつ温かくなる。",
    gearScale: 1,
    battleTurn: 97,
    voxelBounds: {radius: 80, height: 128},
    body: [0,10,36],
    omitBodyParts: ['k deep','b slate','b ash'],
    back: [
      't 0 -17 0 5 13 12 1 slate;t 0 -17 5 107 7 4.5 1 steel',
      't 0 -17 6 10 8 8 1 deep;t 0 -17 10 3 8.5 8.5 1 sun;t 0 -17 17 3 7.5 7.5 1 sun',
      'b 0 -17 102 40 4 3 1.5 slate;a 0 -17 87 22 -17 101 1.6 steel',
      'b 0 -17 101 7 6 5 1 steel;e 0 -11 101 2 2 2 deep',
      ...[-33,0,33].flatMap(x=>[
        `l ${x} -17 104 ${x} -17 117 2.5 slate`,
        ...[107,111,115].map(z=>`t ${x} -17 ${z} 2.5 5 3 1 iv`),
      ]),
      ...[-33,0,33].map(x=>
        `s deep 1.35 ${x+22},-55,110 ${x+11},-36,115 ${x},-17,118 ${x-11},2,115 ${x-22},21,110`),
      'k 9 6 75 6 6 2 slate;k 9 6 77 5 5 2 sun',
      ...[43,65].flatMap(z=>[
        `r 0 -17 ${z} 6 2 z slate`,
        `b 0 -10 ${z} 10 5 2 1 deep`,
        `k 8 -7 ${z} 2 3 3 steel`,
      ]),
      't 0 10 38 3 17 20 1 slate;t 0 10 41 30 20 20 1 steel',
      'r 0 10 42 20 1.5 z slate;r 0 10 69 20 1.5 z slate',
      't 0 10 70 2 22 22 1 ash;t 0 10 72 2 22 18 1 steel',
      'k 18 12 67 4 3 5 slate;k 19 12 68 3 3.5 2 ash',
      ...[-1,1].flatMap(d=>[
        `s deep 1.5 ${d*9},6,86 ${d*13},6,93 ${d*20-4},5,93 ${d*27-9},3,99 ${d*33-11},2,115`,
        `s slate 1.7 ${d*19},12,56 ${d*24},12,54 ${d*25},9,46 ${d*23},2,41 ${d*15},-9,39 ${d*5},-17,42`,
        `l ${d*17} 12 56 ${d*23} 12 56 3 iv`,
      ]),
    ].join(';'),
    front: '',
  },
  106: { // 烈風の札大将
    battleTurn: 115,
    title: "風車",
    story: "烈風の札大将は、手元の二枚の札で風を読み、背中の八枚の帆で風をつかむ。紅白の札が一斉に回りだすと、遠くの港からも嵐の合図が見える。",
    flavor: "風のない朝は、二枚の札でそっとあおぐ。くるりとひと回り。港でいちばん早い風だ。",
    gearScale: 1,
    body: [0,10,5],
    voxelBounds: {radius: 74, height: 132},
    back: [
      's wood 3.5 0,4,19 0,0,33 0,0,67;l 0 -21 67 0 2 67 4 gold',
      'r 0 -12 67 9 3 y deep;e 0 -12 67 10 7 10 gold',
      ...Array.from({length:8},(_,i)=>{
        const a=i*Math.PI/4+.18;
        const point=([r,t,y])=>[
          r*Math.cos(a)-t*.77*Math.sin(a),
          -13+(y+13)*.65,
          67+r*Math.sin(a)+t*.77*Math.cos(a),
        ];
        const rows=[
          [[5,-1,-14],[6,1,-11],[6,2,-9],[5,3,-8]],
          [[20,-4,-20],[21,3,-15],[18,8,-7],[14,9,-3]],
          [[36,-8,-24],[35,3,-18],[31,12,-9],[23,14,-2]],
          [[49,-12,-25],[46,1,-20],[40,13,-13],[31,19,-6]],
          [[54,-13,-24],[49,1,-20],[42,13,-15],[34,20,-10]],
        ].map(row=>row.map(point));
        return [
          motifSkin(rows,(j,k)=>j===3?'gold':(i%2?['apr','iv','foam']:['clay','red','apr'])[k],1.35),
          's '+(i%2?'red':'iv')+' 1.4 '+rows.map(row=>row[0].join(',')).join(' '),
          's sun 1.3 '+rows.map(row=>row[3].join(',')).join(' '),
        ].join(';');
      }),
      'e 0 -22 67 7 4 7 red;e 0 -26 67 4 2 4 gold',
      'e 0 -3 67 9 4 9 red;r 0 -1 67 8 1 y gold;e 0 1 67 5 3 5 gold',
      'a 5 6 31 24 4 42 4 iv;a 9 8 32 23 7 40 1.5 red;k 20 6 34 5 4 5 iv',
    ].join(';'),
    front: `k 18 16 32 4 1 1 iv;k 18 16 22 4 1 1 iv;
      v -18 16 27 3 1.5 4 gold;v 18 16 27 3 1.5 4 gold;
      v 0 10 41 6 4 9 red`,
  },
  107: { // 入道もくもく丸
    battleTurn:150,
    title:"台風",
    story:"ひと口の水を夕立にしていた雲が、海から湿った風を巻き取る。頬の上に青空の眼がひらき、そこからほどける四筋の雲が、離れた村々に順々に雨を届ける。",
    flavor:"田んぼの端から雨音が近づき、ふっと静かになった。見上げた丸い青空の向こうで、もう隣の村の屋根が鳴っている。",
    body: [0,32,2],
    voxelBounds: {radius: 88, height: 112},
    omitBodyParts: ['k sky','l sky'],
    faceSurface: 'e 0 12 22.8 15 6 13 iv',
    back: typhoonCloudBands(),
    front:"",
  },
  108: { // 天翔けの尾翼長
    title:"二艘の曳航船",
    story:"先頭の小さな曳航船が、一本の太い綱で樽を積んだ荷船を引く。二つの船首は同じ方を向き、雲の港へまっすぐ進む。",
    flavor:"雲の桟橋へ近づくと、後ろの荷船の丸い樽も先頭艇と同じ速さで近づいた。",
    gearScale: 1,
    voxelBounds: {radius: 84, height: 92},
    body: [0,39,10],
    omitBodyParts: ['e sky','k steel','l slate','l red','e gold','f fierce'],
    back: (()=>{
      const parts=[];
      // 船底から舷側へ幅を広げ、両船の舳先を進行方向へ絞る。
      function hull(y,w,length,paint,deck) {
        for(const [z,h,k,color] of [[4,3,.72,'clay'],[9,3,.89,paint],[14,3,.98,paint],[17,1.5,1,'deep'],[19,1,.91,deck]]){
          const edge=[[0,1],[.5,.8],[.87,.5],[1,.18],[1,-.7],[.83,-.94],[0,-1]];
          const outline=[...edge,...edge.slice(1,-1).reverse().map(([x,v])=>[-x,v])];
          const points=outline.map(([x,v])=>[x*w*k,y+v*length*(.48+.52*k)].map(n=>n.toFixed(1)).join(','));
          parts.push(`h ${color} ${z} ${h} ${points.join(' ')}`);
        }
      }
      hull(36,20,30,'sky','iv');
      hull(-41,21,27,'wood','tan');
      parts.push(
        'b 0 36 28 14 10 9 3 sky;b 0 36 35 14.8 10.5 4 2 deep;b 0 36 40 16 12 2 2 iv',
        'b 0 36 42 14 10 1 1 red;k 15 36 35 1 1 4 iv;k 14 28 35 1 1 4 iv;k 14 44 35 1 1 4 iv;b 0 26 35 1 1 4 1 iv',
        't 0 22 20 23 5 4 1 slate;t 0 22 43 7 4 4 1 red;t 0 22 50 2 5 5 1 deep',
        'l 0 37 43 0 37 61 1.4 wood;p red 37 1.5 0,61 15,59 11,55 15,52 0,52',
        'a 13 33 21 30 25 36 3.5 sky;a 14 34 24 28 27 37 1.6 gold;k 22 29 26 5 3 3 ice',
        'l -15 14 32 15 14 32 2.5 red;k 15 14 33 2 2 4 red;e 0 14 32 4 4 4 gold;l 0 16 19 0 14 32 2.5 slate',
        't 0 10 19 6 3 3 1 deep;t 0 -21 19 6 3 3 1 deep',
        's gold 2 0,10,23 0,1,19 0,-7,18 0,-15,20 0,-21,23',
      );
      for(const d of [-1,1]){
        for(const y of [21,41,-38,-55]){
          parts.push(`r ${d*(y>0?20:21)} ${y} 14 4 1.8 x deep`);
        }
        parts.push(`s iv 1 ${d*12},12,19 ${d*12},12,25 ${d*17},18,25 ${d*17},18,20`);
        parts.push(`s wood 1.7 ${d*17},-64,22 ${d*19},-56,22 ${d*19},-37,22 ${d*13},-26,22 0,-16,21`);
        for(const y of [-36,-54]){
          const x=d*8.5;
          parts.push(`t ${x} ${y} 20 9 6.5 8 1 tea;t ${x} ${y} 29 9 8 6.5 1 tea`,
            `t ${x} ${y} 38 1 6 6 1 tan;r ${x} ${y} 38 6 1 z wood`,
            ...[24,34].map(z=>`r ${x} ${y} ${z} 7.2 1.2 z slate`));
        }
      }
      return parts.join(';');
    })(),
    front: 'e 0 51 28 12 8 11 iv;f 0 30 5 fierce',
  },
  109: { // 雷蔵の蓄電城
    title: "はずみ車",
    story: "重い輪が回るたび、曲がった支柱を通って雷の力が足元の電池にたまる。",
    flavor: "夕方に回した輪が、夜明けの工房を照らしていた。",
    body: [0,19,17],
    gearScale: 1.28,
    faceSurface: "b 0 8 17 8 4 7 2 iv",
    battleTurn: 102,
    back: ["r 0 -5 39 31 4 y steel;r 0 0 39 27 2 y gold;r 0 -9 39 31 4 y slate;r 0 -4 39 12 2 y steel;l 0 -18 39 0 14 39 6 deep",
      ...Array.from({length:8},(_,i)=>{
        const a=i*Math.PI/4;
        return motifSkin([6,13,24,30].map(r=>{
          const b=a+r*.01;
          return [-1,1].map(s=>[r*Math.cos(b+s*1.8/r),-4,r*Math.sin(b+s*3/r)+39]);
        }),"steel",1.8);
      }),...[-16,11].map(y=>motifSkin([[1,34,7],[5,32,6],[8,23,4],[15,14,3],[31,8,4],[42,7,5],[46,3,3]].map(([z,w,d])=>
        [[-w,y-d,z],[w,y-d,z],[w,y+d,z],[-w,y+d,z],[-w,y-d,z]]),j=>j===1?"gold":"slate")),
      "b 0 0 3 12 14 2 1 deep",...[-25,25].map(x=>`s steel 2 ${x},-16,6 ${x},11,6 ${x*.66},11,14`)].join(";"),
    front: "",
  },
  110: { // まきまき電線玉
    title: "コードリール",
    story: "輪の溝をたどって黄色のコードが巻き取られる。最後に紫のプラグが取っ手に引っかかる。",
    flavor: "片づけ上手の秘密は、ひと巻きごとに少しずつ横へずれること。",
    body: [0,18,18],
    gearScale: 1.12,
    faceSurface: "e 0 5 18 10 3 10 iv",
    battleTurn: 97,
    voxelBounds: {radius: 76, height: 100},
    back: ["s ink 2.2 -24,-14,3 -24,-16,32 -13,-15,70 13,-15,70 24,-16,32 24,-14,3 24,16,3 -24,16,3 -24,-14,3",
      "l -10 -15 71 10 -15 71 3 plum",
      ...[-1,1].map(s=>motifSkin([[0,12],[19,12],[24,16],[28,16],[29,13],[27,11],[24,11],[18,9],[0,9]].map(([r,y])=>Array.from({length:33},(_,i)=>[r*Math.cos(i*Math.PI/16),s*y,36+r*Math.sin(i*Math.PI/16)])),j=>j===2?"steel":"deep")),
      "s gold 2.25 "+Array.from({length:146},(_,i)=>[22*Math.cos(i*.26),-10+20*i/145,36+22*Math.sin(i*.26)]).join(" "),
      "s sun 2.4 22,10,36 34,8,24 39,19,19 42,23,31;b 42 23 35 7 4 8 2 plum;l 38 23 42 38 23 53 1.6 steel;l 46 23 42 46 23 53 1.6 steel",
      ...[-1,1].flatMap(s=>[-1,1].map(q=>`r ${s*14} 16 ${36+q*12} 5 1.4 y iv;l ${s*14-2} 17 ${34+q*12} ${s*14-2} 17 ${38+q*12} 1 ink;l ${s*14+2} 17 ${34+q*12} ${s*14+2} 17 ${38+q*12} 1 ink`))].join(";"),
    front: "",
  },
  111: { // 雷雲の大導師
    title: "パイプオルガン",
    story: "鍵盤からコイルへ電気が走る。左右の長い管から低音が、中央の短い管から高音が響く。",
    flavor: "雷の日は、鍵盤に触れる前から低いドが鳴る。",
    body: [0,6,24],
    gearScale: 1.06,
    voxelBounds: {radius: 75, height: 116},
    battleTurn: 111,
    back: [motifShell([[1,39,17],[5,41,19],[9,38,15],[23,37,14],[27,41,17],[29,40,17],[29,0,0]].map(([z,w,d])=>[z,w,d,0,-5]),j=>j===1?"gold":"wood",16,.4),
      ...Array.from({length:11},(_,i)=>{
        const x=(i-5)*7,h=57+Math.abs(i-5)*7;
        return motifShell([[26,1],[33,2],[38,3],[40,3],[h-3,3],[h,3.5],[h,2],[h-5,2]].map(([z,r])=>[z,r,r,x,-11]),j=>j===2||j===6?"ink":j===4?"gold":"steel",10);
      }),...[-1,1].map(s=>"s gold 1.5 "+Array.from({length:122},(_,i)=>[s*26+8*Math.cos(i*.34),1+7*Math.sin(i*.34),30+i*.26]).join(" ")),
      "b 0 20 23 35 8 2 1 deep",...Array.from({length:21},(_,i)=>{
        const x=3*i-30;
        return `b ${x} 21 26 1.4 7 1 .3 iv`+([2,6].includes(i%7)?"":`;b ${x+1} 19 28 1 4 1 .2 ink`);
      })].join(";"),
    front: "",
  },
  112: { // 夜空の灯列長
    title: "信号機",
    story: "三色の灯を背の高い支柱に移し、曲がり角の先にも合図を届ける。",
    flavor: "霧の深い朝、最初に見えるのは黄色いまばたきだ。",
    body: [0,15,23],
    gearScale: 1.41,
    omitBodyParts: ["b slate"],
    battleTurn: 118,
    back: [motifShell([[1,0],[1,21],[4,23],[6,19],[7,14],[13,10],[15,7],[24,6],[25,11],[28,11],[29,0]].map(([z,r])=>[z,r,r*.8]),(j,i)=>j===2?"gold":i%3?"slate":"deep",18),
      ...[-1,1].map(s=>motifShell([[18,5],[22,6],[54,5],[57,6],[62,2],[62,0]].map(([z,r])=>[z,r,r,s*18,0]),"slate",8,.65)),
      ...[0,1,2].flatMap(i=>{
        const z=28+i*9.4;
        return [
          motifSkin([7,10,12].map(y=>Array.from({length:13},(_,j)=>[7*Math.cos(j*Math.PI/12),y,z+(7-y*.06)*Math.sin(j*Math.PI/12)])),"deep",1.3)];
      }),"b 0 -4 44 16 5 23 4 slate"].join(";"),
    front: "",
  },
  113: { // 天雷の櫛頭領
    title:"くし",
    story:"三つ又の避雷ぐしは、雲の枝を一本ずつほどく大櫛になった。粗い歯が雨を通して雷だけを拾い、遠い工場へ安全な道筋で流し分ける。",
    flavor:"雨上がり、金色の歯に残った一筋の光が、川のようにゆっくり根元へ戻っていった。",
    gearScale: 1,
    battleTurn: 114,
    body: [0,5,36],
    omitBodyParts: ['b steel','l steel','a steel','k gold','e gold'],
    back: (()=>{
      const parts=[];
      // 歯元を一直線にそろえ、両端の親歯だけ厚くする。
      const bow=x=>-x*x/370;
      for(let i=-6;i<=6;i++){
        const x=i*8, y=bow(x), outer=Math.abs(i)===6;
        if(!outer){
          parts.push(`t ${x} ${y} 6 33 1.45 2.55 1 gold`,
            `e ${x} ${y} 6 1.45 1.45 1.8 gold`);
          continue;
        }
        const w=3.6, tip=3;
        parts.push(motifShell([
          [tip,.65,.75,x,y+2],[tip+3,w*.65,1.5,x,y+1],
          [30,w,2.6,x,y],[41,w+.45,3.4,x,y],
        ],'gold',10,.84));
      }
      const arch=Array.from({length:37},(_,i)=>{
        const a=i*Math.PI/36;
        return [53*Math.cos(a),39+27*Math.sin(a)];
      });
      const rows=arch.map(([x,z])=>{
        const y=bow(x);
        return [[x,y-4,38],[x,y-5,z],[x,y,z+2],[x,y+5,z],[x,y+4,38],[x,y-4,38]];
      });
      parts.push(motifSkin(rows,j=>j===1||j===2?'gold':'clay',1.3));
      for(const d of [-1,1]){
        parts.push('s gold 1.5 '+arch.map(([x,z])=>[x,bow(x)+d*5,z].join(',')).join(' '),
          's sun 1.3 '+arch.map(([x])=>[x,bow(x)+d*4,39].join(',')).join(' '));
        for(const side of [-1,1]){
          const line=[[14,50],[26,55],[23,48],[40,49],[33,44]];
          parts.push('s gold 1.5 '+line.map(([x,z])=>[side*x,bow(x)+d*5,z].join(',')).join(' '));
        }
      }
      parts.push('v 0 -6 53 7 2 11 gold;v 0 -8 53 4 1 7 sea');
      return parts.join(';');
    })(),
    front: 'a 4 1 64 11 1 73 2 steel;l 0 1 64 0 1 77 2 steel;k 11 1 74 3 3 3 gold;e 0 1 78 3 3 3 gold',
  },
  114: { // 大空の双手将
    title: "ミトン",
    story: "編み目をふっくら膨らませたミトンで、冷たい風まで受け止める。",
    flavor: "手を合わせると、冬の風が少しぬるくなる。",
    body: [0,10,3],
    gearScale: 1.14,
    battleTurn: 106,
    back: [-1,1].flatMap(s=>[
      motifShell([[8,9,6],[9,13,7],[17,13,8],[20,11,7],[28,14,9],[43,15,9],[52,13,8],[59,8,5],[61,0,0]].map(([z,w,d])=>[z,w,d,s*(27+z*.16),-5]),(j,i)=>j<3?i%2?"foam":"ice":j===3?"gum":"pink"),
      motifShell([[23,2,2,24],[29,6,6,19],[40,6,5,12],[46,4,4,10],[48,0,0,10]].map(([z,w,d,x])=>[z,w,d,s*x,1]),"gum"),
      ...[-1,1].map(sign=>`s iv 1.1 ${s*31-9},3,${41+sign*3} ${s*31},5,41 ${s*31+9},3,${41-sign*3}`),
      `l ${s*31} 5 33 ${s*31} 5 49 1.1 iv;s ice 2 0,0,10 ${s*13},-2,6 ${s*24},-4,10`
    ]).join(";"),
    front: "",
  },
  115: { // おひさまチャージャ
    title: "ひまわりランプ",
    story: "おひさまチャージャは、昼の光を花びらいっぱいに集める。日が沈むと、ひまわりの真ん中と葉の下のランプに、ためておいた光を分ける。",
    flavor: "帰り道の最後のひとりが角を曲がると、左右の灯りもひとつずつ、おやすみなさい。",
    voxelBounds: {radius: 76, height: 132},
    body: [0,0,1],
    gearScale: 1,
    battleTurn: 120,
    omitBodyParts: ['k deep','e sun','f doze'],
    back: [
      't 0 0 0 4 17 16 1 steel;t 0 0 4 3 16 11 1 sky;r 0 0 25 10 1.5 z sky',
      'v 0 10 16 4 1.5 5 gold;l 0 0 29 0 -6 75 4 moss',
      ...[-1,1].flatMap(d=>[
        `s moss 2.7 0,-2,33 ${d*15},1,41 ${d*27},4,43 ${d*34},6,40 ${d*36},6,34`,
        motifSkin([[4,34,1],[15,39,6],[26,44,9],[38,50,6],[48,58,.6]].map(([x,z,w])=>
          [[d*x,-2-w,z-2],[d*x,-2,z+2],[d*x,-2+w,z-1]]),(_,i)=>i?'lime':'moss',1.8),
        `t ${d*36} 6 27 7 11 4.5 .9 sun;r ${d*36} 6 27 10.5 1.8 z sky`,
        ...[-1,1].flatMap(u=>[-1,1].map(v=>
          `l ${d*36+u*6} ${6+v*6} 26 ${d*36+u*4} ${6+v*4} 11 1.3 deep`)),
        `t ${d*36} 6 11 15 5.5 8 1 iv;t ${d*36} 6 8 4 5 8 1 sky;e ${d*36} 6 8 3 3 3 gold;t ${d*36} 6 33 3 5 4 1 steel`,
      ]),
      'e 0 -7 76 19 9 19 moss',
      ...Array.from({length:16},(_,i)=>{
        const a=i*Math.PI/8, c=Math.cos(a), s=Math.sin(a);
        const petal=(r,w,y)=>[r*c-w*s,y,76+r*s+w*c];
        const rows=[[13,3,0],[22,7,2],[30,7,4],[36,4,3],[40,.6,0]].map(([r,w,y])=>{
          const depth=y+(i%2?-6:0);
          return [petal(r,-w,depth),petal(r,0,depth+3),petal(r,w,depth)];
        });
        return motifSkin(rows,(j,k)=>j===0?'apr':k?'gold':'sun',1.8);
      }),
      'e 0 3 76 22 9 22 wood;r 0 10 76 16 2 y gold',
      ...Array.from({length:20},(_,i)=>{
        const a=i*Math.PI/10;
        return `e ${19*Math.cos(a)} 8 ${76+19*Math.sin(a)} 2 2 2 ${i%2?'tea':'tan'}`;
      }),
    ].join(';'),
    front: 'e 0 11 76 15 10 15 iv;k 9 18 74 2.5 2 1.5 pink;f 0 78 6 doze',
  },
  116: { // 荷揚げ大滑車
    title: "ロープウェイ",
    story: "一本の太い索に、窓の大きな赤い搬器が下がる。荷札を付けた手紙は、雲の谷を越えて向こうの受取場まで揺れずに届く。",
    flavor: "雲の切れ間を通るときだけ、窓の中の封かんがきらりと見える。",
    gearScale: 1,
    voxelBounds: {radius: 86, height: 140},
    body: [8,19,11],
    omitBodyParts: ['k slate','l wood','l steel','r gold','l slate','r red'],
    back: [
      'b 0 0 9 27 15 5 5 slate;b 0 0 21 35 21 14 13 red',
      'b 0 0 32 38 23 4 4 iv;b 0 0 45 37 22 13 9 deep;b 0 0 45 37.5 22.5 10 8 ice',
      'b 0 0 58 39 24 4 4 red;b 0 0 61 36 21 4 4 iv;b 0 0 64 24 14 3 3 steel',
      'b 0 0 68 16 9 3 3 deep;l -68 0 90 68 0 122 1.7 deep;l 0 0 68 0 0 98 3.8 steel',
      'b 0 -22 21 14 1.5 8 1.5 iv;s red 1.3 -13,-24,28 0,-24,18 13,-24,28',
      ...[-1,1].flatMap(d=>[
        `l ${d*12} 23 34 ${d*12} 23 55 1.8 deep;l ${d*12} -23 34 ${d*12} -23 55 1.8 deep`,
        `l ${d*37} 0 34 ${d*37} 0 55 1.6 deep;l ${d*36} 0 13 ${d*36} 0 32 1 slate`,
        `l ${d*37} 4 21 ${d*37} 4 27 1.5 gold`,
        `l ${d*18} 24 38 ${d*24} 24 51 1.3 iv;l ${d*38} -10 40 ${d*38} -5 50 1 iv`,
        `l ${d*11} 0 69 0 0 80 2.5 steel`,
        ...[-1,1].map(h=>`s slate 2.4 ${d*20},${h*6},${117+d*5} ${d*20},${h*6},${100+d*5} 0,${h*6},100 0,${h*6},94`),
        `r ${d*20} 0 ${117+d*5} 10 2.6 y gold;l ${d*20} -8 ${117+d*5} ${d*20} 8 ${117+d*5} 3.5 deep`,
        ...[0,1,2].map(i=>{
          const x=10*Math.cos(i*Math.PI/3), z=10*Math.sin(i*Math.PI/3);
          return `l ${d*20-x} 0 ${117+d*5-z} ${d*20+x} 0 ${117+d*5+z} 1.4 gold`;
        }),
        `e ${d*20} 8 ${117+d*5} 2.5 1.5 2.5 sun;e ${d*20} -8 ${117+d*5} 2.5 1.5 2.5 sun`,
      ]),
    ].join(';'),
    front: 'l -27 20 23 -10 21 23 1.6 gold;l 27 20 23 10 21 23 1.6 gold;e 0 0 98 5 8 5 gold',
  },
  117: { // 天気読みの円盤翁
    title: "天気時計",
    story: "朝一番、赤い長針が太陽と雨雲のどちらかを指す。畑の仲間は青い短針を見て、空模様が変わる時刻を知る。",
    flavor: "両方の針が真上で重なると、翁はにっこり。お天気雨のあとには、きっと虹が出る。",
    gearScale: 1,
    voxelBounds: {radius: 76, height: 132},
    body: [0,0,57],
    omitBodyParts: ['k deep','b steel','e iv','l sky','k foam','f low'],
    back: [
      'e 0 -3 51 41 15 41 steel;r 0 -6 51 37 5 y deep;r 0 2 51 38 5 y sky',
      'e 0 8 51 38 5 38 iv;r 0 10 51 37 3 y gold;r 0 10 51 33.5 1.5 y deep',
      'r 0 -15 51 26 2 y slate;l 0 -16 51 0 -23 51 4 gold;r -6 -23 51 6 2 y gold;r 6 -23 51 6 2 y gold',
      't 0 0 96 5 10 10 .85 steel',
      ...[-1,1].flatMap(d=>[
        `l ${d*17} 0 17 ${d*25} 0 5 4 deep;e ${d*25} 0 4 8 10 4 slate`,
        `l ${d*22} 0 79 ${d*35} 0 100 5 gold`,
      ]),
      'e -36 0 102 13 9 13 apr;e -36 5 102 11 6 11 sun',
      ...Array.from({length:8},(_,i)=>{
        const a=i*Math.PI/4, x=Math.sin(a), z=Math.cos(a);
        return `l ${-36+12*x} 0 ${102+12*z} ${-36+19*x} 0 ${102+19*z} 2.3 apr`;
      }),
      'e 36 0 104 22 10 9 sky;e 36 0 111 12 11 12 foam;e 24 0 105 10 9 9 foam;e 48 0 105 11 9 10 foam;e 36 4 104 16 7 7 foam',
      ...[31,41,51].map(x=>`l ${x} 2 98 ${x-3} 2 87 1.8 sky;e ${x-3} 2 87 2.8 2.5 3.5 sky`),
    ].join(';'),
    front: [
      ...Array.from({length:12},(_,i)=>{
        const a=i*Math.PI/6, x=Math.sin(a), z=Math.cos(a), r=i%3?27:25;
        return `l ${x*r} 12 ${51+z*r} ${x*30} 12 ${51+z*30} ${i%3?1.4:2.1} deep`;
      }),
      'l 0 14 51 14 13 63 2.6 deep;l 0 14 51 -15 13 71 2.2 red;e 0 16 51 4 2 4 gold;e 0 18 51 1.6 1 1.6 deep;k 10 13 42 3.3 2 4 deep;k 9 15 44 1 1 1 iv;k 15 12 36 3 1.5 1.7 apr;e 0 12 36 4 2 2.7 deep;f 0 40 10 grin',
    ].join(';'),
  },
  118: { // 空むすびニロ姫
    title: "リボン凧",
    story: "二枚の凧をリボンのように結んだ。風をつかむと、長い帯の先までふわりと浮く。",
    flavor: "凧のしっぽに小さな雲が結ばれていた。",
    body: [0,10,6],
    gearScale: 1.13,
    retainWholeBody: true,
    battleTurn: 111,
    back: [-1,1].flatMap(s=>[
      motifSkin([[0,0],[.3,9],[.6,13],[.85,12],[1,0]].map(([t,w])=>{
        const x=s*(4+38*t),y=-6-7*Math.sin(t*3.14),z=29+t*21;
        return [[x,y,z-w],[x,y+7,z],[x,y,z+w]];
      }),(j,i)=>j===2?"iv":i?"pink":"gum"),
      motifSkin(Array.from({length:14},(_,i)=>{
        const x=s*(11+i*2.6),y=-10+6*Math.sin(i*.6),z=29-i*1.65+4*Math.sin(i*.65);
        return [[x,y,z-3],[x,y+2,z+3]];
      }),j=>j===10?"iv":"pink"),
      `s gold 1.1 0,3,48 0,0,30 ${s*22},-12,39 ${s*42},-6,50`]).join(";"),
    front: "",
  },
  119: { // 高架の大橋脚
    title: "アーチ橋",
    story: "橋桁を弓なりに持ち上げ、下を帆船が抜けられる石橋にした。",
    flavor: "穏やかな朝は、水面の橋と合わせてまん丸になる。",
    body: [0,11,45],
    gearScale: 1.27,
    battleTurn: 114,
    voxelBounds: {radius: 80, height: 112},
    back: [motifSkin(Array.from({length:25},(_,i)=>{
      const a=i*Math.PI/24,x=44*Math.cos(a),z=34*Math.sin(a)+3,h=22+24*Math.sin(a);
      return [[x,-14,z],[x,14,z],[x*1.16,15,z*1.18],[x*1.16,14,h],[x*1.16,-14,h],[x*1.16,-15,z*1.18],[x,-14,z]];
    }),(j,i)=>i===0?"deep":i===3?"tan":i%2?j%2?"ash":"steel":"slate",1.2),
      ...[-14,14].flatMap(y=>[
        "s wood 1.6 "+Array.from({length:25},(_,i)=>[51*Math.cos(i*Math.PI/24),y,32+24*Math.sin(i*Math.PI/24)]).join(" "),
        ...Array.from({length:9},(_,i)=>{
          const a=i*Math.PI/8,x=51*Math.cos(a),z=22+24*Math.sin(a);
          return `l ${x} ${y} ${z} ${x} ${y} ${z+11} 1.5 wood`;
        })])].join(";"),
    front: "",
  },
  120: { // 成層圏の推進王
    title: "スペースシャトル",
    story: "機首の左右に薄い翼を広げ、風に乗って町の滑走路まで帰れるようになった。",
    flavor: "雲を抜けると、翼の下に見慣れた赤い屋根があった。",
    body: [0,54,19],
    gearScale: 1.35,
    faceSurface: "e 0 14 29 11 5 9 foam",
    voxelBounds: {radius: 90, height: 106},
    back: [motifSkin([[-41,14,12],[-25,12,13],[18,12,12],[31,12,12],[43,11,9],[49,6,5],[50,0,0]].map(([y,w,h])=>Array.from({length:21},(_,i)=>{
        const a=i*Math.PI/10;
        return [w*Math.cos(a),y,31+h*Math.sin(a)];
      })),(j,i)=>i>10?"deep":j===3&&i>1&&i<9?"ink":j>=4?"deep":"iv"),
      ...[-1,1].map(s=>motifSkin([[7,31,-37,24],[18,8,-36,24],[33,-9,-35,23],[49,-26,-32,24]].map(([x,a,b,z])=>[[s*x,a,z],[s*x,a-2,z+1],[s*x,(a+b)/2,z+2],[s*x,b+3,z],[s*x,b,z]]),(_,i)=>i===0||i===3?"deep":"iv",.85)),
      motifSkin([[0,-13,39],[0,-39,40],[0,-49,62]].map(([x,y,z],i)=>[[x,y,z],[x,y-[26,12,8][i],z+1]]),"deep"),
      ...[-1,0,1].map(s=>`l ${s*9} -36 ${s?27:37} ${s*11} -47 ${s?27:37} 6 slate;r ${s*11} -48 ${s?27:37} 5 1.3 y deep`)].join(";"),
    front: "s deep 1.5 -10,26,37 -5,30,41 5,30,41 10,26,37;l 0 21 43 0 -25 44 .85 steel",
  },
  121: { // 花氷のポンティーヌ
    title: "いちごパフェ",
    story: "花氷を脚つきのグラスに積み、いちごとクリームを交互に重ねる。",
    flavor: "ひとさじごとに、違う春の味がする。",
    body: [0,17,13],
    gearScale: 1.14,
    voxelBounds: {radius: 76, height: 117},
    back: [motifShell([[2,0],[2,17],[4,16],[7,5],[15,4],[20,12],[37,18],[46,24],[50,24],[51,19],[51,0]].map(([z,r])=>[z,r,r]),j=>["ice","foam","ice","foam","sky","pink","iv","red","ice","iv"][j]),
      "s iv 6 "+Array.from({length:100},(_,i)=>{
        const r=14-i*.14;
        return [r*Math.cos(i*.23),r*Math.sin(i*.23),52+i*.29];
      }).join(" "),
      ...Array.from({length:6},(_,i)=>{
        const a=i*Math.PI/3,x=18*Math.cos(a),y=18*Math.sin(a);
        return motifShell([[48,1],[56,6],[61,5],[63,3],[64,0]].map(([z,r])=>[z,r,r,x,y]),j=>j===3?"moss":"red",10);
      }),"e 3 0 85 5 5 5 berry;s moss 1 3,0,89 5,1,94 9,1,96"].join(";"),
    front: "",
  },
  122: { // 豪雪割りの鉄頭
    title: "除雪車",
    story: "カーブした赤い板が雪をすくい、左右の道端へ流す。大きなタイヤが新雪に深い溝を残す。",
    flavor: "坂道に一本、朝刊のための道ができた。",
    body: [-10,21,28],
    gearScale: 1.1,
    faceSurface: "e 0 14 25 11 4 9 foam",
    voxelBounds: {radius: 80, height: 100},
    back: [motifShell([[12,23,36],[21,25,38],[26,23,35],[27,20,22],[45,18,19],[49,22,21],[51,0,0]].map(([z,w,d])=>[z,w,d,0,z<27?-8:0]),j=>["deep","sky","steel","deep","sky","sky"][j],16,.43),
      ...[-1,1].flatMap(s=>[-27,19].map(y=>motifSkin([[18,0],[18,13],[23,15],[32,15],[34,11],[34,7],[35,0]].map(([x,r])=>Array.from({length:21},(_,i)=>[s*x,y+r*Math.cos(i*Math.PI/10),16+r*Math.sin(i*Math.PI/10)])),(j,i)=>j>=4?"steel":i%2?"ink":"deep"))),
      ...[-1,1].flatMap(s=>[`e ${s*14} 11 53 4 4 3 gold;l ${s*15} 24 16 ${s*27} 47 13 3 slate`,
        motifSkin([[2,59],[5,58],[14,53],[23,54],[29,58]].map(([z,y])=>[0,16,35,49].map(x=>[x*s,y-x*.32,z+x*.08])),j=>j===0?"steel":"red",1.5)])].join(";"),
    front: "",
  },
  123: { // 氷瀑の大尖塔
    title: "噴水",
    story: "つららの先から噴き上げた水が、二段の水盤へ弧を描いて凍る。",
    flavor: "水音がやんだ後にも、虹だけは残っていた。",
    body: [0,31,10],
    gearScale: 1.13,
    battleTurn: 108,
    back: [motifShell([[2,0],[2,29],[6,36],[12,39],[14,36],[13,34],[12,0]].map(([z,r])=>[z,r,r]),j=>j===5?"sky":j>2?"foam":"steel"),
      motifShell([[12,13],[15,10],[31,6],[36,17],[41,21],[42,18],[41,0]].map(([z,r])=>[z,r,r]),j=>j===5?"sky":"ice"),
      ...Array.from({length:10},(_,i)=>{
        const a=i*Math.PI/5,r=i%2?16:32;
        return "s "+(i%2?"foam":"sky")+" 1.9 "+Array.from({length:14},(_,j)=>{
          const t=j/13;
          return [r*Math.cos(a)*t,r*Math.sin(a)*t,52+(i%2?64:116)*t*(1-t)-(i%2?11:39)*t];
        }).join(" ");
      }),"s ice 4 0,0,38 0,0,62 0,0,79"].join(";"),
    front: "",
  },
  124: { // 粉雪うさみみ姫
    title: "耳当て",
    story: "長耳の付け根から編み上げた耳当てが、両頬を包み込む。",
    flavor: "粉雪の朝には耳の内側だけ春の色をしている。",
    body: [0,4,7],
    gearScale: 1.14,
    retainWholeBody: true,
    battleTurn: 112,
    back: [motifSkin(Array.from({length:29},(_,i)=>{
        const a=i*Math.PI/28;
        return [[30,-6],[34,-8],[36,0],[33,6],[30,5],[30,-6]].map(([r,y])=>[r*Math.cos(a),y,26+r*1.35*Math.sin(a)]);
      }),(_,i)=>i===2?"lil":"ice"),
      ...[-1,1].map(s=>motifSkin([[0,-10],[12,-8],[18,-2],[18,7],[13,13],[9,14],[0,15]].map(([r,y])=>Array.from({length:41},(_,j)=>{
        const a=j*Math.PI/20,d=r*(1+.14*Math.cos(10*a+y*.17));
        return [s*29+d*Math.cos(a),y,24+d*Math.sin(a)];
      })),j=>j===4?"ice":j===5?"pink":"foam"))].join(";"),
    front: [...[-1,1].map(s=>"s gum 1.45 "+Array.from({length:61},(_,i)=>{
      const a=i*Math.PI/60,r=33+s*2.3*Math.sin(14*a);
      return [r*Math.cos(a),5+s*1.2*Math.cos(14*a),26+r*1.35*Math.sin(a)];
    }).join(" ")),...[-1,1].flatMap(s=>Array.from({length:6},(_,i)=>{
      const a=i*Math.PI/3;
      return `s iv 1.2 ${s*29},16,24 ${s*29+7*Math.cos(a)},16,${24+7*Math.sin(a)}`;
    }))].join(";"),
  },
  125: { // 大腹の雪釜
    title: "かき氷",
    story: "霜釜で削った雪の山に、いちごの蜜をたっぷりかける。",
    flavor: "スプーンを持つ手が止まると、山のてっぺんが少し低くなった。",
    body: [0,25,3],
    gearScale: 1.18,
    faceSurface: "e 0 8 23 12 5 9 ice",
    battleTurn: 111,
    back: [motifShell([[2,0],[2,17],[5,16],[9,11],[17,24],[28,32],[31,34],[32,31],[30,0]].map(([z,r])=>[z,r,r*.8]),(j,i)=>j===5?"foam":i%3?"ice":"sky"),
      motifSkin([[30,31],[37,30],[43,26],[50,23],[57,18],[62,12],[65,5],[66,0]].map(([z,r],j)=>Array.from({length:41},(_,i)=>{
        const a=i*Math.PI/20,d=r+1.5*Math.sin(13*a+j*4);
        return [d*Math.cos(a),d*.8*Math.sin(a),z+2*Math.cos(a*11+j)];
      })),(j,i)=>j<2+i%3?"foam":j===2+i%3?"pink":"red"),
      "s steel 1.6 19,-8,36 31,-10,56 42,-11,74;l 39 -11 70 43 -11 76 3 steel"].join(";"),
    front: "",
  },
  126: { // 雪うさリボネット
    title: "雪うさぎ",
    story: "粉雪を集めたしっぽがふわりと広がる。笹の葉の長耳を立てて、足あとを雪で掃き清める。",
    flavor: "耳についた粉雪が落ちると、足あとが一つだけ戻った。",
    body: [2,27,21],
    gearScale: 1.16,
    faceSurface: "e -3 7 18 12 4 10 foam",
    omitBodyParts: ["l deep","l ice","e iv","e foam","k deep"],
    battleTurn: 100,
    back: [motifShell([[2,0,0],[2,21,23],[7,25,26],[16,24,24],[21,19,19],[27,17,15],[35,22,19],[42,21,17],[50,12,12],[51,0,0]].map(([z,w,d])=>[z,w,d,0,z>26?6:-3]),"foam"),
      ...[-1,1].map(s=>motifSkin([[0,2],[.24,9],[.55,10],[.8,6],[1,0]].map(([t,w])=>{
        const x=s*(8+19*t),z=42+35*t,y=9-17*t*t;
        return [[x-w,y-2,z],[x-w*.6,y,z],[x,y+3,z+1],[x+w*.6,y,z],[x+w,y-2,z]];
      }),(_,i)=>i===1||i===2?"pink":"iv")),
      motifSkin([[9,0],[13,10],[19,12],[24,9],[27,5],[28,0]].map(([z,r])=>Array.from({length:33},(_,i)=>{
        const a=i*Math.PI/16,d=r*(1+.1*Math.cos(8*a));
        return [d*Math.cos(a),d*Math.sin(a)-29,z];
      })),"iv")].join(";"),
    front: [-1,1].map(s=>motifShell([[2,1],[4,7],[7,8],[11,6],[14,0]].map(([z,r])=>[z,r,r*1.45,s*14,20]),"iv")).join(";"),
  },
  127: { // 凍岩塩の巨将
    title: "塩まき車",
    story: "すり鉢状の荷台から車体の後ろの円盤へ、砕いた岩塩を少しずつ落とす。走ったあとには扇形に塩が広がる。",
    flavor: "明け方の橋に、淡い桃色の足あとを残す。",
    body: [0,33,18],
    gearScale: 1.13,
    voxelBounds: {radius: 83, height: 100},
    back: [motifShell([[10,19,36],[17,24,38],[21,22,36],[22,0,0]],"slate",12,.48),
      motifShell([[20,18,11],[30,21,13],[44,18,11],[47,21,14],[48,0,0]].map(([z,w,d])=>[z,w,d,0,25]),j=>j===1?"deep":"gold",12,.42),
      motifShell([[17,7,13],[24,11,19],[43,24,26],[46,24,26],[46,21,23],[51,14,17],[54,0,0]].map(([z,w,d])=>[z,w,d,0,-16]),j=>j===2?"steel":j>=4?"iv":"apr",16,.57),
      ...[-1,1].flatMap(s=>[-25,24].map(y=>motifSkin([[17,0],[18,10],[26,11],[28,8],[28,5],[29,0]].map(([x,r])=>Array.from({length:17},(_,i)=>[s*x,y+r*Math.cos(i*Math.PI/8),12+r*Math.sin(i*Math.PI/8)])),j=>j<4?"ink":"steel"))),
      "s slate 3 0,-28,23 0,-44,16 0,-45,9;t 0 -45 6 3 12 11 1 steel",
      ...Array.from({length:31},(_,i)=>`e ${i*2-30} ${-53-8*Math.cos(i*.35)} ${2+i%4} 1.7 1.7 1.7 foam`)].join(";"),
    front: "",
  },
  128: { // 氷原の冷蔵機関車
    title: "牛乳タンク列車",
    story: "青い機関車が引くのは、赤いふたの牛乳瓶が目印のタンク車。氷原を越えるあいだも、牛乳が凍らないように温度を調節している。",
    flavor: "タンクの横を朝日が走ると、遠い牧場の白さまで一緒に光った。",
    body: [-39,0,16],
    omitBodyParts: ['k deep','b steel','b foam','b red','b sky'],
    faceSurface: "e 0 17 20 14 5 14 foam",
    fittings: {'k gold':[0,-1,-5]},
    gearScale: 0.93,
    voxelBounds: {radius: 98, height: 90},
    back: [
      ...Array.from({length:9},(_,i)=>`b ${i*19-76} 0 2 3 24 2 1 wood`),
      'l -80 -16 5 80 -16 5 2 steel;l -80 16 5 80 16 5 2 steel',
      'b -39 0 23 29 20 4 3 deep;b 39 0 23 33 20 3 2 deep',
      'l -13 0 21 9 0 21 3 steel;b -2 0 21 4 6 4 2 gold',
      'b -27 0 41 14 19 16 4 sky;b -27 0 52 13 19.5 9 3 deep;b -27 0 52 10 20 6 2 ice',
      'b -14 0 51 2 15 7 2 deep;b -12 -7 51 1 5 5 1 ice;b -12 7 51 1 5 5 1 ice;b -27 0 62 17 22 3 3 deep;b -27 0 65 15 20 2 2 foam',
      'l -52 0 39 -37 0 39 15 sky;r -57 0 39 14 2 x gold;b 39 0 27 23 13 3 2 steel',
      't -50 0 51 10 5 7 1 deep;t -50 0 60 3 8 8 1 steel;t -50 0 63 1 5 5 1 deep',
      't -38 11 52 7 2.5 2.5 1 gold;t -38 11 58 3 3 4 1 gold;b -67 0 21 3 22 3 2 red;l -69 0 16 -72 0 16 3 steel',
      'l 27 0 44 51 0 44 19 foam;r 20 0 44 17 2 x sky;r 58 0 44 17 2 x sky',
      't 39 0 61 5 10 9 1 steel;t 39 0 66 3 11 11 1 sky;l 35 0 70 43 0 70 2 deep',
      ...[-1,1].flatMap(d=>[
        ...[-54,-26,19,59].map(x=>
          `e ${x} ${d*16} 15 9 4 9 deep;r ${x} ${d*19} 15 6 1.6 y steel;e ${x} ${d*20} 15 3 2 3 gold`),
        `l -54 ${d*21} 15 -26 ${d*21} 15 1.7 red;l -27 ${d*20} 44 -27 ${d*20} 59 1.6 deep`,
        `b -27 ${d*19} 35 9 1 8 1 steel;b -27 ${d*20} 35 7 1 7 1 sky;l -24 ${d*21} 37 -21 ${d*21} 37 1.2 gold`,
        `b -41 ${d*10} 53 2 7 6 2 deep;b -43 ${d*10} 53 1 5 4 1 ice`,
        `e 29 ${d*9} 59 6 5 3 deep;e 53 ${d*10} 58 4 5 3 deep;e 25 ${d*15} 51 6 4 6 deep;e 29 ${d*15} 55 5 3 4 deep;e 55 ${d*16} 40 6 4 7 deep;e 51 ${d*16} 35 5 3 4 deep`,
        `e 39 ${d*18} 44 11 3.5 14 deep;b 39 ${d*22} 41 5 1.5 6 1.5 foam;t 39 ${d*22} 46 4 5 2 .32 foam;b 39 ${d*22} 51 2.5 1.4 2 1 foam;l 36 ${d*22} 54 42 ${d*22} 54 1.6 red`,
      ]),
    ].join(';'),
    front: 'r 67 0 44 9 2 x steel;e 69 0 44 2 8 8 sky;l 70 0 42 74 0 42 2 steel;l 74 0 42 74 0 36 2 steel',
  },
  129: { // 結界の氷格子
    title: "パイプオルガン",
    story: "結界の氷格子は、白鍵と黒鍵の上に太い管が並ぶ大きなパイプオルガンになった。低い管から高い管へ順に鳴らすと、谷の奥まで和音が届く。",
    flavor: "最後の高音が消えてからも、いちばん長い管だけは少し遅れて震えていた。",
    gearScale: 1.14,
    voxelBounds: {radius: 74, height: 112},
    body: [0, -1, 19],
    faceSurface: "e 0 7 20 14 3 9 foam",
    back: `b 0 -18 10 43 11 8 3 wood;b 0 -16 22 36 8 7 2 iv;
      t -28 -15 10 42 6 6 1 ice;t -14 -15 10 50 6 6 1 sky;t 0 -15 10 58 6 6 1 ice;
      t 14 -15 10 66 6 6 1 sky;t 28 -15 10 74 6 6 1 ice;
      r -28 -15 52 6 1.8 z deep;r -14 -15 60 6 1.8 z deep;r 0 -15 68 6 1.8 z deep;
      r 14 -15 76 6 1.8 z deep;r 28 -15 84 6 1.8 z deep;s gold 1.4 -34,-17,23 -17,-17,26 0,-17,24 17,-17,26 34,-17,23`,
    front: [
      'b 0 -4 16 40 7 6 2 wood;b 0 6 13 42 15 3 2 wood;b 0 11 16 39 10 1 1 deep',
      ...[-1,1].flatMap(d=>[
        `s wood 3 ${d*39},-14,6 ${d*39},4,6 ${d*39},16,13`,
        `b ${d*40} 10 17 2.5 12 4 2 wood;l ${d*40} 0 21 ${d*40} 18 21 1 gold`,
      ]),
      ...Array.from({length:14},(_,i)=>`b ${(i-6.5)*5.4} 12 18 2.4 9 1.6 .6 iv`),
      ...[-6,-5,-3,-2,-1,1,2,4,5,6].map(i=>`b ${i*5.4} 8 21 1.6 5.5 1.7 .7 deep`),
      'b 0 -4 25 21 6 6 1 wood;s gold 1.5 -19,2,26 -10,3,29 0,2,27 10,3,29 19,2,26',
    ].join(';'),
  },
  130: { // 氷河掘りの鼻親方
    title:"掘削ドリル",
    story:"鼻先から伸びたねじ刃は、雪をかくたび谷の外へ押し出す。救助の旗が揺れる方へ一晩掘り進むと、朝には隊商のそりが通れる道が一本開いている。",
    flavor:"白い断面に赤い荷札が見えた朝、鼻の鈴は掘り口より先に鳴っていた。",
    gearScale:1,
    body:[-13,-1,38],
    omitBodyParts:['k deep','l tea','b slate','r gum'],
    voxelBounds: {radius: 112, height: 100},
    back:[
      'b -28 0 24 34 24 9 7 slate;b -57 0 20 5 21 4 2 deep;e -39 0 39 25 24 19 sky',
      'l -32 0 34 9 0 34 19 deep;r 7 0 34 19 3 x gold;r 12 0 34 17 3 x slate',
      'e -14 0 52 21 17 13 steel;e -15 0 77 18 20 9 sky;e -13 0 76 19 22 2.5 gold',
      'l -4 0 81 3 0 81 5 slate;e 4 0 81 3 4 4 sun',
      ...[-1,1].flatMap(d=>[
        `e -61 ${d*10} 36 3 5 4 deep;e -63 ${d*10} 36 2 4 3 red`,
        `b -28 ${d*22} 13 34 7 13 7 deep`,
        ...[-49,-28,-7].map(x=>
          `e ${x} ${d*29} 13 9 2 9 steel;r ${x} ${d*31} 13 7 1.6 y slate;e ${x} ${d*31} 13 3 2 3 gold`),
        ...Array.from({length:8},(_,i)=>`b ${-53+i*7} ${d*22} 25 2.5 8 1.5 1 slate;b ${-53+i*7} ${d*22} 2 2.5 8 1.5 1 slate`),
        `l -42 ${d*20} 35 -9 ${d*20} 35 4 steel;l -16 ${d*20} 35 3 ${d*18} 35 3 gold`,
        ...[-47,-41,-35].map(x=>`l ${x} ${d*22} 39 ${x+3} ${d*21} 47 1.5 deep`),
      ]),
    ].join(';'),
    front:[
      ...Array.from({length:39},(_,i)=>{
        const radius=16-i*.4;
        return `e ${13+2*i} 0 34 2.5 ${radius} ${radius} slate`;
      }),
      motifSkin(Array.from({length:96},(_,i)=>{
        const t=i/96, a=t*7*Math.PI, r=1-t;
        const edge=(dx,radius)=>[14+75*t+dx*r,Math.cos(a)*radius*r,34+Math.sin(a)*radius*r];
        return [edge(-6,14),edge(-1,24),edge(1,24),edge(6,14)];
      }),(_,k)=>['steel','foam','ice'][k],1.25),
    ].join(';'),
  },
  131: { // 玉露すくいの大鉢
    title: "蓮の葉",
    story: "葉脈に沿って転がる露を、くぼんだ葉の真ん中に集める。",
    flavor: "水玉をのぞき込むと、空と自分の丸い顔が映った。",
    body: [0,6,10],
    gearScale: 1.18,
    battleTurn: 102,
    back: (()=>{
      const point=(i,t)=>{
        const a=1.77+i*(Math.PI*2-.4)/48,r=t*(43+2*Math.sin(6*a)+Math.cos(a*9));
        return [r*Math.cos(a),r*.88*Math.sin(a),7+t*t*(8+4*Math.sin(4*a))+t*Math.sin(a*12)];
      };
      return [motifSkin(Array.from({length:49},(_,i)=>[0,.32,.67,1].map(t=>point(i,t))),(i,j)=>i%4===0&&j===2?"moss":"lime",.75),
        ...Array.from({length:13},(_,j)=>"s moss .85 "+[.05,.45,.72,.99].map(t=>point(j*4,t)).join(" ")),
        "e -23 2 16 6 6 5 ice;e 21 -4 15 4 4 4 foam"].join(";");
    })(),
    front: "",
  },
  132: { // 銀盤くるり大玉
    title: "床みがき機",
    story: "銀盤を滑っていた足元に、円を描くブラシが広がった。長い取っ手で向きを変え、氷を磨き上げる。",
    flavor: "ブラシが通った跡には、窓の星まで丸く映った。",
    body: [0,13,17],
    gearScale: 1.24,
    voxelBounds: {radius: 72, height: 100},
    back: [motifShell([[5,0],[5,28],[8,33],[12,34],[15,30],[17,22],[21,16],[30,14],[32,0]].map(([z,r])=>[z,r,r]),j=>j<3?"deep":j===4?"ice":"steel"),
      ...Array.from({length:52},(_,i)=>{
        const a=i*Math.PI/26;
        return `l ${30*Math.cos(a)} ${30*Math.sin(a)} 7 ${32*Math.cos(a+.08)} ${32*Math.sin(a+.08)} 2 1.8 slate`;
      }),"s steel 3 0,-19,14 0,-24,28 0,-48,60;l -18 -48 60 18 -48 60 3.6 deep;s berry 1.5 16,-48,59 20,-45,56 17,-38,47 7,-34,43 4,-28,19"].join(";"),
    front: "",
  },
  133: { // 極寒の測温塔
    title: "大温度計",
    story: "極寒の測温塔は、丸い赤い球から一本の液柱が伸びる大温度計になった。横の目盛りを見れば、夜の冷たさがひと目で分かる。",
    flavor: "赤い液が一目盛り下がるたび、町の息が白くなっていった。",
    gearScale: 1,
    voxelBounds: {radius: 58, height: 122},
    body: [0,0,45],
    omitBodyParts: ['b iv','e ice','e red','l red','l ink','k slate'],
    back: [
      'k 13 0 5 10 11 5 slate;e 0 2 24 23 10 22 sky',
      'b 0 0 59 17 9 38 7 sky;e 0 0 28 17 9 19 sky;e 0 0 94 17 9 15 sky',
      'b 0 5 59 15 6 37 5 iv;e 0 5 94 15 6 13 iv',
      'e 0 6 24 21 13 19 foam;l 0 10 26 0 10 81 5.5 ice',
    ].join(';'),
    front: [
      'e 0 11 24 16 12 15 red;l 0 14 26 0 14 69 3.5 red',
      'e -7 21 29 3 1.5 3.5 foam;l -2 17 36 -2 17 68 .8 apr',
      ...Array.from({length:9},(_,i)=>{
        const z=42+5*i;
        return `l ${i%2?10:7} 10 ${z} 13 10 ${z} 1.2 deep`;
      }),
    ].join(';'),
  },
  134: { // 氷路のそり大将
    title: "帆そり",
    story: "木のそりに大きな三角帆を張った。北風を受けてぐんと加速しても、反り返った二本の滑走板が雪の起伏を軽々と越えていく。",
    flavor: "帆がふくらむと、そりの跡だけが海の航路みたいに長く残った。",
    body: [0,14,22],
    gearScale: 1,
    omitBodyParts: ['a wood','b tan','a sky','k gold'],
    voxelBounds: {radius: 88, height: 122},
    back: [
      ...[-1,1].flatMap(d=>{
        const x=d*23;
        return [
          ...[-2,0,2].map(k=>`s sky 2.5 ${x+k},-61,6 ${x+k},-52,3 ${x+k},38,3 ${x+k},50,6 ${x+k},60,15 ${x+k},65,26`),
          `s ice 1.6 ${x},-61,7 ${x},-52,5 ${x},39,5 ${x},51,8 ${x},60,17 ${x},64,26`,
          `s red 3 ${x},62,19 ${x},65,26`,
          ...[-22,22].map(y=>`l ${x} ${y*1.4} 5 ${d*16} ${y} 28 3 wood;e ${d*18} ${y} 27 2 2 2 gold`),
        ];
      }),
      ...[-22,22].map(y=>`l -17 ${y} 27 17 ${y} 27 3 wood`),
      ...[-1,0,1].map(i=>`b ${i*10} 0 31 4.5 28 2 1.5 ${i?'wood':'tan'}`),
      'l 17 -22 27 17 22 27 2 wood;l -17 -22 27 -17 22 27 2 wood',
      'l 17 -11 27 17 -11 101 2.5 tea;e 17 -11 102 3 3 3 gold',
      'l 17 -11 38 -34 -41 42 2 wood;l -34 -41 42 -17 -22 27 1.2 tea;l 17 -11 90 17 -22 27 1 tea',
      motifSkin(Array.from({length:13},(_,j)=>{
        const h=j/12, w=1-.97*h;
        return Array.from({length:11},(_,i)=>{
          const u=i/10, billow=12*Math.sin(Math.PI*u)*w;
          return [17-(51*u+billow*.5)*w,-11-30*u*w+billow,39+58*h+4*u*w];
        });
      }),(j,i)=>i===9||j===0?'deep':j===2||j===8?'gold':j<2||j>8?'sky':'foam',1.7),
      'tri red 1.3 17,-11,101 17,-11,92 -3,-22,99',
    ].join(';'),
    front: 'a 8 14 41 19 16 48 2.2 sky;k 19 16 48 2.7 2.7 2.7 gold;a 19 16 48 23 63 22 1.2 red;s red 1.4 -23,63,22 -13,64,18 0,65,16 13,64,18 23,63,22',
  },
  135: { // 星降りジェラート
    title: "星のアイスケーキ",
    story: "星降りジェラートは、夜明けの空を水色と桃色のアイスに閉じ込めた。てっぺんの星がとけると、甘い光がひとすじ、白いクリームを伝って落ちる。",
    flavor: "歌が終わるたび、いちばん上の星が少しだけ近づいた。",
    body: [0,0,9],
    omitBodyParts: ['k wood','b iv','b sky','b pink','e red','e berry','l steel','e iv'],
    gearScale: 1,
    voxelBounds: {radius: 66, height: 118},
    battleTurn: 96,
    back: [
      'k 13 0 4 9 10 4 wood;t 0 0 6 4 30 33 1 tan;r 0 0 10 32 2 z gold',
      't 0 0 10 9 32 33 1 sky;t 0 0 19 14 33 33 1 iv;t 0 0 33 10 33 32 1 pink',
      'e 0 0 42 33 33 5 iv',
      ...Array.from({length:20},(_,i)=>{
        const a=i*Math.PI/10, x=Math.cos(a), y=Math.sin(a);
        return `e ${30*x} ${30*y} 42 5.3 5.3 ${i%3?3.5:6} iv;e ${31*x} ${31*y} 12 3 3 2 ice`;
      }),
      'e 0 -6 54 22 20 19 ice',
      ...Array.from({length:12},(_,i)=>{
        const a=i*Math.PI/6;
        return `e ${19*Math.cos(a)} ${-6+17*Math.sin(a)} 48 6 6 ${i%2?5:7} ice`;
      }),
      ...[-1,1].flatMap(d=>[
        `e ${d*20} 12 50 8 8 8 pink;e ${d*14} 20 50 6 6 7 red;e ${d*22} 14 55 4 4 4 berry`,
        `e ${d*15} 23 55 1.8 1.8 1.8 iv;l ${d*14} 20 56 ${d*17} 18 61 1 moss`,
      ]),
      ...[-1,1].flatMap(d=>[
        `s pink 2.2 0,15,53 ${d*9},14,61 ${d*15},10,63 ${d*16},11,57 ${d*10},15,53 0,15,53`,
        `s ice 2 0,16,53 ${d*7},22,48 ${d*8},31,44 ${d*11},33,38`,
        `e ${d*16} -20 52 7 7 8 iv;e ${d*17} -20 57 5 5 6 iv;e ${d*15} -20 61 3 3 4 iv`,
      ]),
      'e 0 16 54 5 4 5 berry;e -1 19 56 1.5 1.5 1.5 iv',
      ...[-1,1].map(d=>motifSkin(Array.from({length:11},(_,i)=>{
        const a=i*Math.PI/5, r=i%2?11:22;
        return [[Math.sin(a),-6+d*9,84+Math.cos(a)],...[.55,1].map((s,j)=>
          [s*r*Math.sin(a),-6+d*(j?1:7),84+s*r*Math.cos(a)])];
      }),(_,k)=>k?'sun':'gold',1.8)),
    ].join(';'),
    front: 'k 10 31 25 2.5 1.5 1.4 pink;e -4 2 88 2 1.5 2 iv',
  },
  136: { // 流氷くだきの両腕
    title: "氷の手のこ",
    story: "両腕は、穴のあいた木の持ち手と一枚の長い刃を持つ大きな手のこになった。青い刃を押し引きすると、流氷がまっすぐな板に切り分かれる。",
    flavor: "最後のひと引きのあと、氷の粉だけが白い線のように残った。",
    gearScale: 1,
    battleTurn: 106,
    body: [-24,5,0],
    fittings: {'k deep':[-3,0,0]},
    omitBodyParts: ['l steel','b slate','b ash','t gold'],
    voxelBounds: {radius: 90, height: 104},
    back: [
      'p sky 0 3 -30,42 70,60 76,78 -30,73',
      'p ice 0 3.3 -28,49 71,65 75,77 -28,72',
      'l -29 0 73 76 0 78 1.8 foam',
      ...Array.from({length:9},(_,i)=>{
        const x=-20+10*i, z=43.8+1.8*i;
        return `p sky 0 2.8 ${x},${z+1} ${x+10},${z+2.8} ${x+2},${z-11};p ice 0 3 ${x+1},${z} ${x+8},${z+1} ${x+2},${z-10}`;
      }),
      ...[-1,1].flatMap(d=>[
        ...[0,1,2].map(i=>{
          const dx=8*Math.sin(i*Math.PI/3), dz=8*Math.cos(i*Math.PI/3);
          return `l ${-9-dx} ${d*3.6} ${61-dz} ${-9+dx} ${d*3.6} ${61+dz} 1.2 sky`;
        }),
        `p foam ${d*3.3} .6 2,55 12,56 26,74 16,74;p foam ${d*3.3} .6 18,58 22,59 34,75 30,75`,
        `e 65 ${d*3.5} 70 3 1 3 slate;e 65 ${d*4} 70 1.7 1 1.7 iv`,
      ]),
      's wood 5 -28,0,68 -42,0,73 -61,0,72 -66,0,66 -55,0,43 -49,0,40 -30,0,47',
      's tea 3.8 -61,0,71 -65,0,66 -54,0,44 -49,0,42 -30,0,48',
      'p wood 0 5 -43,71 -23,76 -19,68 -25,45 -35,40 -44,47 -38,53 -36,63',
      'p tea 0 5.4 -42,70 -24,74 -21,68 -27,46 -36,43 -41,47 -35,54 -34,64',
      ...[-1,1].map(d=>`e -29 ${d*5} 66 3 1.8 3 gold;e -33 ${d*5} 51 3 1.8 3 gold`),
      's deep 3.5 -38,5,21 -49,6,27 -57,4,47;s deep 3.5 -16,5,20 -9,6,28 -26,8,44',
      'e -57 4 47 6 6 6 slate;e -26 9 44 6 6 6 slate',
    ].join(';'),
    front: 'e -57 8 47 5 3 4 ice;e -26 13 44 5 3 4 ice',
  },
  137: { // 雪玉の釣り名人
    title: "釣り小屋",
    story: "そりの上の小屋が風を防いでくれる。扉を開ければすぐ足元に釣り穴がある。",
    flavor: "戸口の鈴が一度だけ鳴ると、氷の下の魚が向きを変えた。",
    body: [-6,17,7],
    gearScale: 1.13,
    faceSurface: "e 0 6 20 12 3 8 foam",
    battleTurn: 106,
    back: [...[-1,1].flatMap(s=>[
        motifSkin([[0,65],[9,59],[23,47],[34,42]].map(([x,z])=>[[-36,z+1],[-22,z+2],[4,z],[22,z+3]].map(([y,h])=>[s*x,y,h])),(_,i)=>i===2?"foam":"ice",2),
        `s wood 2 ${s*19},-34,4 ${s*19},20,4 ${s*19},33,7 ${s*19},37,13`,
        ...Array.from({length:8},(_,i)=>`l ${s*26} -31 ${9+5*i} ${s*26} 17 ${9+5*i} 3 ${i%2?"tea":"wood"}`)]),
      "b 0 -29 28 26 2 22 1 tea;b 18 14 27 9 2 20 1 tan;b -21 14 27 5 2 20 1 tan;b 0 15 46 26 3 3 1 wood;p wood 14 2 -24,47 24,47 0,63",
      "s clay 1.6 3,22,20 18,35,40 30,39,42;l 30 39 42 30 39 4 .85 ink;r 30 39 3 11 2 z ice;e 30 39 2 10 10 2 deep"].join(";"),
    front: "",
  },
  138: { // 極光の点灯長
    title: "オーロラ",
    story: "小さなスイッチが夜空の端までつながり、緑から紫へ色を変える光の幕を開く。",
    flavor: "星の間を渡る光は、朝まで一度も同じ形にならなかった。",
    body: [0,9,4],
    gearScale: 1.16,
    battleTurn: 113,
    voxelBounds: {radius: 80, height: 120},
    back: [motifSkin(Array.from({length:81},(_,i)=>{
        const x=i*1.32-53,y=-9+12*Math.sin(i*.155)+5*Math.cos(i*.27),z=29+12*Math.cos(i*.12)+4*Math.sin(i*.26),h=34+9*Math.cos(i*.19)+3*Math.sin(i*1.5);
        return [[x,y,z],[x+1,y-1,z+4],[x+3,y,z+12],[x+6,y+1,z+h*.8],[x+8,y+2,z+h]];
      }),(i,j)=>["foam",i%5?"lime":"foam",i%4?"sea":"ice",i%4?"lil":"ice"][j],1.2),
      "s lil 1.2 -16,1,20 -22,-4,26 -26,-8,35;s ice 1.2 14,0,20 21,-6,25 26,-6,33"].join(";"),
    front: "",
  },
  139: { // 吹雪越えの大雪舎
    title: "雪原救急車",
    story: "短い青い運転台の後ろに、担架が入る白い救急箱を一体で載せた。四輪とそり板で雪を越え、屋根の丸い赤色灯と赤い十字を目印に駆けつける。",
    flavor: "橙の窓が二つ灯ると、吹雪の向こうの足あとが家へ向かい始めた。",
    body: [0, 26, 24],
    gearScale: 1.08,
    voxelBounds: {radius: 82, height: 106},
    back: [
      'b 0 -10 10 25 39 7 3 deep',
      ...[-1,1].flatMap(d=>[-22,15].map(y=>
        `e ${d*25} ${y} 12 5 10 10 deep;e ${d*30} ${y} 12 1.8 5 5 steel`
      )),
      'l -23 -48 4 -23 43 4 2.8 steel;l 23 -48 4 23 43 4 2.8 steel',
      's steel 2.8 -23,-48,4 -23,30,4 -17,44,9 -7,51,9;s steel 2.8 23,-48,4 23,30,4 17,44,9 7,51,9',
      'b 0 -17 27 24 24 17 4 foam;b 0 -17 38 25 25 2.5 1 red',
      'e 0 17 19 18 14 8 sky;e 0 32 14 18 5 6 slate',
      'b -24 -17 43 3 14 7 1 sky;b 24 -17 43 3 14 7 1 sky',
      'e -10 16 49 6 4 5 red;e 10 16 49 6 4 5 red',
      'b 0 -17 44 5 18 1 0 red;b 0 -17 44 16 5 1 0 red',
    ].join(';'),
    front: "s deep 2.4 -17,32,12 -12,40,11 0,42,11 12,40,11 17,32,12;e -14 35 18 3 3 3 sun;e 14 35 18 3 3 3 sun;s ice 2.4 -20,45,7 -11,52,9 -3,55,9;s ice 2.4 20,45,7 11,52,9 3,55,9",
  },
  140: { // 永久凍土の番将
    title: "大きな冷凍庫",
    story: "厚い扉を開くと、霜のついた棚に角氷と凍った魚が並び、扉のポケットからアイスバーが顔を出す。どれにしようか迷っていると、上段から番将がにらみをきかせる。",
    flavor: "明日の暑さに備えて取っておいた氷の隣で、銀色の魚が眠っている。",
    body: [-12,0,53],
    omitBodyParts: ['e steel','b ash','b ice','b deep','l steel','b slate','f fierce'],
    gearScale: 0.89,
    battleTurn: 143,
    voxelBounds: {radius: 104, height: 114},
    back: [
      'b -13 -4 48 29 21 44 5 steel;b -13 0 36 25 23 28 2 void;b -13 -19 36 24 2 28 1 slate',
      'b -13 -3 6 27 19 3 2 slate;b -13 13 65 27 5 2 1 slate',
      ...[-1,1].flatMap(d=>[
        `b ${-13+d*23} -4 3 4 17 3 2 deep`,
        `s ice 3 ${-13+d*16},14,89 ${-13+d*24},14,93 ${-13+d*29},14,100`,
        `l ${-13+d*19} -26 18 ${-13+d*19} -26 79 1.6 slate`,
      ]),
      ...Array.from({length:9},(_,i)=>`l -32 -26 ${19+i*7} 6 -26 ${19+i*7} 1.3 slate`),
      'b -13 14 80 29 7 13 4 ice;b -13 20 70 22 2 1.5 1 steel',
      'b -13 0 17 23 16 8 2 sky;b -13 15 17 23 2 7 2 sky;b -13 17 20 10 1 1.5 1 slate',
      ...[26,44].map(z=>`b -13 -1 ${z} 25 18 1.5 1 foam`),
      'e -17 7 35 15 8 7 sky;e -17 10 33 13 6 4 ice;e -25 14 37 1.7 1.5 1.7 deep',
      'p sky 7 3 -6,35 5,42 4,35 5,29;p steel 7 2 -22,40 -12,45 -10,40',
      'b -13 4 49 20 12 3 2 sky;b -13 14 50 21 2 3 1 ice',
      ...[-26,-13,0].map(x=>`b ${x} 8 56 5 5 5 1.5 ice;l ${x-3} 13 57 ${x} 13 60 1 foam`),
      'b -13 17 63 24 2 2 2 foam',
      ...[-33,-28,-23,-9,-4,1,6].map((x,i)=>{
        const h=[7,12,6,5,9,14,8][i];
        return `t ${x} 18 ${64-h} ${h} .4 3 1 ice`;
      }),
      ...[0,1,2].map(i=>{
        const x=6*Math.sin(i*Math.PI/3),z=6*Math.cos(i*Math.PI/3);
        return `l ${-31-x} 21 ${80-z} ${-31+x} 21 ${80+z} 1.3 foam`;
      }),
    ].join(';'),
    front: [
      't 15 17 8 55 3.5 3.5 1 slate',
      ...[15,54].map(z=>`t 15 17 ${z-6} 12 5 5 1 steel`),
      ...[[4,51,-5,5,36,24,'steel'],[4,51,4,7,36,25,'slate'],[5,50,6,8,36,23,'foam'],
          ...[19,40].flatMap(z=>[[10,46,7,15,z,0.5,'ice'],[8,48,14,16,z+3,3,'sky']])]
        .map(([a,b,c,d,z,h,color])=>{
          const point=(u,v)=>[15+.8*u-.6*v,17+.6*u+.8*v];
          const [x,y]=point(a,(c+d)/2), [X,Y]=point(b,(c+d)/2);
          return Array.from({length:h*2+1},(_,i)=>{
            return `l ${x} ${y} ${z-h+i} ${X} ${Y} ${z-h+i} ${(d-c)/2} ${color}`;
          }).join(';');
        }),
      ...['pink','gold','lil'].map((color,i)=>{
        const x=21+9.6*i, y=34+7.2*i;
        return `l ${x} ${y} 41 ${x} ${y} 50 1.5 tan;l ${x} ${y} 50 ${x} ${y} 56 4 ${color}`;
      }),
      ...Array.from({length:6},(_,i)=>{
        const a=i*Math.PI/3;
        const tip=(r,side=0)=>{
          const u=24+r*Math.sin(a)+side*Math.cos(a);
          return [18+.8*u,13+.6*u,40+r*Math.cos(a)-side*Math.sin(a)];
        };
        return `s foam 1.4 ${tip(0)} ${tip(13)};s foam 1.1 ${tip(10,-3)} ${tip(7)} ${tip(10,3)}`;
      }),
      's slate 2 55,41,23 60,35,23 60,35,52 55,41,52',
    ].join(';'),
    fixedFront: 'l -14 19 67 -10 19 67 1.3 deep;f -12 71 6 fierce',
  },
  141: { // 大暗幕の幕引き
    title: "舞台幕",
    story: "暗幕を左右に引き上げ、ひだを金の房でまとめる。幕のすき間が大きな舞台に変わる。",
    flavor: "客席が静まると、金の房もぴたりと止まる。",
    body: [0,5,6],
    gearScale: 1.06,
    retainWholeBody: true,
    battleTurn: 112,
    back: ["l -47 -5 69 47 -5 69 2.5 gold",
      motifSkin(Array.from({length:65},(_,i)=>{
        const t=i/64,x=90*t-45,z=69-13*Math.abs(Math.sin(t*Math.PI*3));
        return [[x,-3,69],[x,3+Math.sin(i)*2,z],[x,3,z-2]];
      }),(_,j)=>j?"gold":"plum"),
      ...[-1,1].flatMap(s=>[
        motifSkin([[67,9],[55,14],[42,23],[26,34],[22,34],[9,24],[3,20]].map(([z,start],j)=>Array.from({length:25},(_,i)=>{
          const t=i/24;
          return [s*(start+(46-start)*t),-4+Math.cos(i*Math.PI/3)*(j===3?2:5),z+(j===6?Math.sin(t*7)*2:0)];
        })),(j,i)=>j===3?"gold":i%6<3?"plum":"deep",1.1),
        `s gold 1.4 ${s*44},1,23 ${s*33},3,20 ${s*32},4,13;t ${s*32} 4 8 6 3 1 1 gold`]),
      motifShell([[1,38,12],[4,46,17],[6,45,17],[6,0,0]],"wood",16,.56)].join(";"),
    front: "",
  },
  142: { // 千秋楽の照明塔
    title: "大スポットライト",
    story: "ひとつの大きな灯体を銀のヨークで支え、三脚の高いスタンドに載せる。黄色いレンズは役者ひとりへまっすぐ光を送る。",
    flavor: "灯がつくと、床に丸い光が落ちた。",
    voxelBounds: {radius: 73, height: 107},
    body: [0,13,48],
    faceSurface: "e 0 14 48 8 2 8 sun",
    gearScale: 1.35,
    back: `e 0 -5 48 19 19 18 steel;e 0 -18 48 15 8 15 deep;
      s steel 3 -20,-7,48 -25,-7,38 -23,-7,26 0,-7,22 23,-7,26 25,-7,38 20,-7,48;
      l 0 -7 23 0 -7 8 3.6 steel;l 0 -7 9 -27 -22 3 2.4 steel;l 0 -7 9 27 -22 3 2.4 steel;l 0 -7 9 0 17 3 2.4 steel;
      e -27 -22 3 4 3 2 steel;e 27 -22 3 4 3 2 steel;e 0 17 3 4 3 2 steel`,
    front: `r 0 14 48 16 2.5 y gold;e 0 16 48 13 1.8 13 sun;e 0 17 48 8 1 8 foam;
      e -20 4 48 4 2 4 gold;e 20 4 48 4 2 4 gold;s sun 1.6 -9,16,48 0,18,55 9,16,48`,
  },
  143: { // 花糸マリオネット
    title: "操り人形",
    story: "リボンの糸が十字の操作棒につながり、片手を上げると反対の足で軽くステップを踏む。",
    flavor: "幕が下りた後のおじぎが、いちばん上手だ。",
    body: [0,4,16],
    gearScale: 1.18,
    omitBodyParts: ["l wood","l tan","a tan","k iv"],
    battleTurn: 99,
    back: ["b 0 0 76 33 2 2 .6 wood;b 0 0 77 2 18 2 .6 tan",
      motifSkin([[12,22],[15,23],[20,17],[29,10],[33,8]].map(([z,r])=>Array.from({length:41},(_,i)=>{
        const a=i*Math.PI/20,d=r*(1+.08*Math.cos(a*10));
        return [d*Math.cos(a),d*.68*Math.sin(a),z+1.5*Math.sin(a*5)];
      })),(j,i)=>j===0?"iv":i%4<2?"gum":"pink"),
      ...[-1,1].map(s=>{
        const z=35+s*10;
        return `s tan 2.4 ${s*8},1,34 ${s*19},3,30 ${s*29},4,${z};e ${s*29} 4 ${z} 4 4 4 iv;l ${s*29} 4 ${z} ${s*30} 0 76 .85 slate;l ${s*12} 3 ${6+s*3} ${s*12} 0 76 .85 slate;l ${s*9} 0 15 ${s*12} 3 ${6+s*3} 2.5 tan;e ${s*12} 5 ${6+s*3} 4 6 3 berry`;
      })].join(";"),
    front: "",
  },
  144: { // 花舞台のベルベ姫
    title: "お城",
    story: "紙冠の折り目がほどけ、小さな姫を囲んで塔と城門が立ち上がる。",
    flavor: "本を閉じる前に、最後の窓から手を振ってくれる。",
    body: [0,16,5],
    gearScale: 1.06,
    voxelBounds: {radius: 74, height: 119},
    battleTurn: 111,
    back: [[[-32,0,49],[0,-13,65],[32,0,49]].map(([x,y,h])=>[
      motifShell([[2,14],[8,12],[h-9,10],[h-4,13],[h,13],[h,0]].map(([z,r])=>[z,r,r,x,y]),(j,i)=>j===2?"gold":i%2?"iv":"foam",8),
      motifShell([[h,16,16,x,y],[h+7,10,10,x,y],[h+24,0,0,x,y]],(j,i)=>i%2?"pink":"gum",8),
      `e ${x} ${y+10} ${h-17} 3 2 6 deep;l ${x} ${y} ${h+22} ${x} ${y} ${h+30} 1 gold;tri red 1 ${x},${y},${h+30} ${x+11},${y},${h+27} ${x},${y},${h+24}`].join(";")).join(";"),
      motifSkin(Array.from({length:17},(_,i)=>{
        const a=i*Math.PI/16,x=28*Math.cos(a),z=36+3*(i%2);
        return [[x,0,4],[x,10,4+27*Math.sin(a)],[x,10,z],[x,0,z],[x,0,4]];
      }),(_,j)=>j===2?"gold":"iv")].join(";"),
    front: "",
  },
  145: { // 花火玉カーニバル
    title: "紙の花",
    story: "折り畳んだ色紙が一枚ずつ開き、大輪の花が咲く。",
    flavor: "花びらの裏に、小さな折り鶴が隠れていた。",
    body: [0,17,27],
    gearScale: 1.11,
    voxelBounds: {radius: 73, height: 111},
    faceSurface: "e 0 12 21 14 4 12 sun",
    battleTurn: 108,
    back: Array.from({length:13},(_,i)=>{
      const outer=i<8,a=outer?i*Math.PI/4:i*Math.PI*.4+.24;
      return motifSkin([[6,1,0],[20,9,-7],[32,14,-5],[40,12,2],[45,5,7],[46,0,8]].map(([r,w,y])=>
        [-1,-.5,0,.5,1].map(t=>{
          const d=outer?1:.68;
          return [d*(r*Math.cos(a)-w*t*Math.sin(a)),y+(outer?-6:7)+5*t*t,46+d*(r*Math.sin(a)+w*t*Math.cos(a))];
        })),(j,k)=>outer?(i%2?"pink":"foam"):k%2?"gum":"pink",.87);
    }).join(";"),
    front: "",
  },
  146: { // 大銀幕の映写将
    title: "映写機",
    story: "二つのリールに渡したフィルムがレンズの奥を走る。小さな一こまが大きな銀幕いっぱいに広がる。",
    flavor: "上映が終わると、最後のひと巻きだけゆっくり回る。",
    body: [-12,9,8],
    gearScale: 1.21,
    faceSurface: "e 0 8 26 10 3 9 iv",
    battleTurn: 102,
    back: [motifShell([[4,23,13],[8,31,16],[15,29,15],[21,27,14],[45,31,15],[50,28,13],[50,0,0]].map(([z,w,d])=>[z,w,d,0,-4]),j=>j===1?"slate":"deep",20,.43),
      ...[-1,1].flatMap(s=>[
        `r ${s*17} -4 63 15 2.4 y ink;l ${s*17} -8 63 ${s*17} 0 63 4 gold`,
        ...Array.from({length:6},(_,i)=>`l ${s*17} -4 63 ${s*17+14*Math.cos(i*Math.PI/3)} -4 ${63+14*Math.sin(i*Math.PI/3)} 1.5 steel`)]),
      motifSkin([[9,12],[12,14],[17,11],[22,12],[24,10],[22,7],[22,0]].map(([y,r])=>Array.from({length:25},(_,i)=>[10+r*Math.cos(i*Math.PI/12),y,34+r*Math.sin(i*Math.PI/12)])),j=>j===3?"gold":j===5?"ice":"slate")].join(";"),
    front: "",
  },
  147: { // 月窓のぞき丸
    title: "双眼鏡",
    story: "二枚の大きなレンズの間に、両方の焦点を合わせるねじができた。",
    flavor: "月に向けた左右の窓に、同じ星がひとつずつ映る。",
    body: [0,12,3],
    gearScale: 1.22,
    back: ["l -21 0 32 21 0 32 5 gold;r 0 0 32 7 2 y deep",
      ...[-1,1].map(s=>motifSkin([[-36,0,15],[-36,9,15],[-28,9,15],[-24,13,17],[-7,14,18],[3,11,20],[19,15,23],[25,16,23],[28,15,23],[28,12,23],[26,11,23],[27,0,23]].map(([y,r,x])=>Array.from({length:25},(_,i)=>{
        const a=i*Math.PI/12;
        return [s*x+r*Math.cos(a),y,37+r*Math.sin(a)];
      })),(j,i)=>j===10?"sky":j===8||j===2?"gold":j===4&&i%2?"slate":"deep")),
      ...[-1,1].map(s=>`s foam 1.3 ${23*s-6},28,38 ${23*s},28,44 ${23*s+3},28,44`)].join(";"),
    front: "",
  },
  148: { // 大鏡の楽屋守
    title: "三面鏡",
    story: "左右の鏡を手前に開けば、後ろで結んだリボンまで映る。脚を曲げておじぎの角度も確かめる。",
    flavor: "鏡の中の三人が、同時に笑った。",
    body: [0,15,9],
    gearScale: 1.14,
    faceSurface: "e 0 10 18 9 3 8 foam",
    battleTurn: 107,
    back: [motifShell([[11,37,14],[15,44,17],[19,46,18],[21,41,16],[21,0,0]],j=>j===1?"gold":"wood",24,.58),
      ...[-1,1].flatMap(s=>[-1,1].map(t=>`s tea 2.5 ${s*33},${t*9},15 ${s*38},${t*12},9 ${s*36},${t*13},4 ${s*40},${t*14},2`)),
      ...[-1,0,1].map(s=>motifSkin([[0,0],[.88,2],[.91,3],[1,2],[1,-1],[.91,-3],[0,-3]].map(([r,d])=>Array.from({length:33},(_,i)=>{
        const a=i*Math.PI/16,x=(s?13:19)*r*Math.cos(a);
        return [s*30+x,-7+Math.abs(s)*7+s*x*.66+d,48+r*(s?26:33)*Math.sin(a)];
      })),(j,i)=>j===0?(i%9?"ice":"foam"):j===2?"sun":"gold"))].join(";"),
    front: "",
  },
  149: { // 舞台踏みの足音長
    title: "タップ靴",
    story: "つま先とかかとに銀の板を張り、甲を金色のひもで結んだ。一歩で高い音と低い音を打ち分ける。",
    flavor: "最後の一歩だけ、拍手より先に響いた。",
    body: [-27,-6,24],
    gearScale: 1.28,
    faceSurface: "e 10 1 26 10 9 14 iv",
    battleTurn: 112,
    omitBodyParts: ["e plum","e deep","b lil","b slate","a iv"],
    back: [-1,1].flatMap(s=>[
      motifSkin([[-29,3,27],[-26,10,30],[-12,12,31],[-5,12,28],[8,13,19],[22,15,16],[34,12,14],[39,6,11],[40,0,7]].map(([y,w,h])=>[[0,7],[-1,7],[-1,9],[-.93,12],[-.64,h-1],[0,h],[.64,h-1],[.93,12],[1,9],[1,6],[0,6]].map(([u,z])=>[s*(16+y*.08)+w*u,y,z])),(_,i)=>i<2||i>7?"deep":i===2?"slate":"plum"),
      motifShell([[1,10,10],[4,11,11],[8,11,11],[8,0,0]].map(([z,w,d])=>[z,w,d,s*14,-18]),j=>j?"ink":"steel",12,.58),
      `e ${s*15} -16 30 7 7 2 ink;e ${s*18} 30 6 12 10 3 steel;r ${s*15} -16 30 8 1.8 z deep`,
      ...[0,5,10].flatMap(y=>[-1,1].map(q=>`l ${s*16+6*q} ${y-5} ${28-y*.6} ${s*16-6*q} ${y+1} ${24-y*.6} 1.1 gold`))
    ]).join(";"),
    front: "",
  },
  150: { // 満員御礼ふく丸
    title: "巾着袋",
    story: "袋いっぱいの拍手を逃がさないように、赤い口ひもをきゅっと絞った。",
    flavor: "結び目を緩めると、昨日の満席の客席が聞こえる。",
    body: [0,24,11],
    gearScale: 1.16,
    battleTurn: 104,
    back: [motifSkin([[2,0],[3,21],[10,30],[24,33],[37,28],[52,11],[55,10],[66,21],[67,18],[57,7]].map(([z,r],j)=>Array.from({length:49},(_,i)=>{
        const a=i*Math.PI/24,fold=Math.sin(8*a+j*.2),w=r+fold*Math.min(3,j*.46);
        return [w*Math.cos(a),w*.81*Math.sin(a),z+(j>=7?fold*3:0)];
      })),(j,i)=>j===5?"gold":j>=7?"berry":i%6<2?"berry":"red"),
      "r 0 0 54 13 2 z gold",...[-1,1].map(s=>`s gold 1.8 0,12,54 ${s*17},13,61 ${s*24},13,54 ${s*14},15,49 0,12,54 ${s*18},19,43 ${s*25},14,30;t ${s*25} 14 22 9 4 1 .8 sun`)].join(";"),
    front: "",
  },
  151: { // 大指揮の振り子塔
    title: "メトロノーム",
    story: "目盛りに沿って重りを滑らせると、長い金の振り子が楽団の拍子を刻む。",
    flavor: "演奏が終わっても、一人だけ拍手の速さを測っている。",
    body: [0,16,4],
    gearScale: 1.21,
    omitBodyParts: ["l gold","b red","t tan"],
    faceSurface: "e 0 10 12 10 3 8 iv",
    battleTurn: 113,
    back: [motifShell([[2,0,0],[2,25,19],[6,27,20],[10,23,18],[63,9,9],[74,7,7],[75,0,0]],j=>j===2?"gold":"wood",12,.36),
      motifSkin([[11,18,19],[26,14,17],[62,6,10],[70,5,9]].map(([z,w,y])=>[[-w,y,z],[0,y+1,z],[w,y,z]]),"ink"),
      ...Array.from({length:12},(_,i)=>`l ${i%3?-3:-5} ${18-i*.7} ${28+i*3.5} 4 ${18-i*.7} ${28+i*3.5} .7 iv`),
      "l 0 14 21 0 24 21 3 gold;l 0 23 21 32 23 74 1.5 gold;b 20 23 55 5 3 4 1 red;e 0 23 21 5 2 5 gold"].join(";"),
    front: "",
  },
  152: { // 座付きのおばけ姫
    title: "八分音符",
    story: "音符をひとつ背に乗せると、裾が波打ち、旗の先まで歌声が流れる。",
    flavor: "歌い終わっても、裾だけはまだ踊っている。",
    body: [-6,10,9],
    gearScale: 1.14,
    retainWholeBody: true,
    battleTurn: 109,
    back: [
      motifSkin(Array.from({length:15},(_,i)=>{
        const t=i/14;
        return Array.from({length:41},(_,j)=>{
          const a=j*Math.PI/20,w=Math.cos(8*a+2*t),r=10+t*t*(17+4*w);
          return [-6+r*Math.sin(a),7+r*.73*Math.cos(a),31-24*t+t*t*(4*w-3*Math.sin(a))];
        });
      }),(j,i)=>j>=12?"lil":i%5===2?"ice":"foam"),
      motifShell([[17,0],[14,9],[17,15],[24,17],[31,14],[36,8],[38,0]].map(([z,r])=>[z,r,r*.62,-10+(z-24)*.45,-5]),"plum"),
      "s deep 3 4,-6,25 4,-6,78",
      motifSkin([[4,-6,78,1],[7,-6,74,5],[16,-3,68,8],[30,1,62,9],[37,4,54,7],[38,6,45,5],[34,8,39,3],[28,8,34,0]].map(([x,y,z,w])=>
        [[x-w,y,z-w],[x-w*.55,y+4,z-w*.55],[x,y+6,z],[x+w,y,z+w],[x,y-5,z],[x-w,y,z-w]]),(_,i)=>["plum","lil","plum","deep","plum"][i])
    ].join(";"),
    front: "",
  },
  153: { // 劇場の大風琴
    title: "アコーディオン",
    story: "赤い二つの箱を、太い蛇腹でつなぐ。白い鍵盤と金のボタンを押すと、ひだが大きく伸び縮みして音を出す。",
    flavor: "白と黒のひだが開くたび、低い音が一つ膨らんだ。",
    body: [0,17,3],
    gearScale: 0.85,
    battleTurn: 102,
    voxelBounds: {radius: 90, height: 96},
    omitBodyParts: ['l ink'],
    fittings: {'l gold':[0,9,0], 'l sun':[0,9,0]},
    back: [
      'b 0 0 39 35 13 26 3 deep',
      ...Array.from({length:8},(_,i)=>{
        const x=i*9-31.5;
        return [
          `b ${x} 0 39 4 15 27 3 berry`,
          `b ${x} 0 39 3 17 29 3 deep;b ${x} 0 39 2 19 31 2 slate`,
          `b ${x} 0 39 1.2 20 32 1.2 iv`,
        ].join(';');
      }),
      ...[-1,1].flatMap(d=>[
        `b ${d*48} 0 39 15 22 36 6 berry;b ${d*48} 1 40 14 22 34 5 red`,
        `b ${d*35} 0 39 2 23 33 2 gold;b ${d*39} 0 39 1 23 32 1 tea`,
        `b ${d*48} 0 4 11 17 4 3 wood`,
        `s wood 2.6 ${d*55},-20,66 ${d*54},-29,60 ${d*49},-33,40 ${d*50},-29,18 ${d*55},-20,12`,
        ...[12,66].map(z=>`e ${d*55} -22 ${z} 3 2 3 gold`),
        ...[-12,-6,0,6,12].map(y=>{
          const span=20-Math.abs(y)*.8;
          return `l ${d*62} ${y} ${39-span} ${d*62} ${y} ${39+span} 1.7 deep`;
        }),
        ...[12,66].map(z=>`e ${d*62} 0 ${z} 2 3 3 gold`),
      ]),
    ].join(';'),
    front: [
      'b -50 23 39 11 3 32 2 deep',
      ...Array.from({length:14},(_,i)=>`b -50 26 ${10.4+i*4.4} 10 2 1.95 .45 iv`),
      ...[1,2,4,5,6,8,9,11,12,13].map(i=>`b -46 29 ${8.2+i*4.4} 5.8 1.8 1.25 .6 ink`),
      'b 50 22 39 10 2 30 2 berry',
      ...Array.from({length:3},(_,i)=>Array.from({length:7},(_,j)=>
        `e ${43+i*7} 25 ${14+j*7.7+i*2} 2.3 2.1 2.3 gold`).join(';')),
      ...[[-12,40],[-6,50],[0,57],[6,50],[12,40]].map(([x,z])=>
        `t ${x} 22 ${z} 3 3 3.6 1 gold;t ${x} 22 ${z+3} 1 2 2 1 wood;l ${x-1} 25 ${z-4} ${x+1} 25 ${z-4} 1 wood;l ${x-1} 25.5 33 ${x-1} 25.5 ${z-6} .85 iv`),
      'b 0 21 30 17 4 3 2 wood;l -15 26 31 15 26 31 1.6 gold',
    ].join(';'),
  },
  154: { // 回廊の大額将
    title: "額縁舞台",
    story: "回廊の大額将が金の額を広げると、赤い幕が左右に開く。絵の中から一歩踏み出し、足元の明かりを浴びて最初のせりふを告げる。",
    flavor: "額縁の中で、白い雲が一つ動いた。",
    body: [3,10,11],
    omitBodyParts: ['b gold','b void','k wood'],
    gearScale: 0.82,
    battleTurn: 114,
    voxelBounds: {radius: 88, height: 116},
    back: [
      'b 0 -17 45 46 3 36 2 wood;b 0 -14 45 41 2 33 1 sky',
      'e -16 -11 52 10 2 3 foam;e -18 -11 54 5 2 4 foam;e 16 -11 43 8 2 3 foam',
      'p ice -11 1 -40,14 -40,24 -15,41 0,29 22,39 40,20 40,14',
      'p lil -9 1 -40,14 -40,31 -18,21 6,35 25,25 40,30 40,14',
      'b 0 0 7 51 24 6 3 wood;e 0 19 8 44 16 6 tea',
      ...Array.from({length:7},(_,i)=>`b 0 ${i*6-18} 13 49 2.9 1.5 .6 ${i%2?'tan':'tea'}`),
      'e 0 19 13 43 15 2 tan;b 0 3 80 51 22 5 3 wood;b 0 21 80 52 4 5 2 gold',
      'b 0 -1 86 49 18 2 2 tea;b 0 -1 88 45 15 2 2 wood',
      ...[-1,1].flatMap(d=>[
        `b ${d*45} 1 46 5 21 36 2 wood;b ${d*45} 21 46 5 4 34 2 gold`,
        `l ${d*45} 26 19 ${d*45} 26 72 2 tea;b ${d*45} 22 17 7 5 4 1 sun;b ${d*45} 22 74 7 5 4 1 sun`,
        `b ${d*50} -1 33 2 12 20 1 deep;e ${d*50} -1 53 2 12 12 deep`,
        `s tan 1.8 ${d*52},-14,13 ${d*52},-14,53 ${d*52},-10,62 ${d*52},-1,66 ${d*52},8,62 ${d*52},12,53 ${d*52},12,13`,
        ...[-1,1].map(h=>`s berry 3.5 ${d*52},${-1+6*h},57 ${d*52},${-1+9*h},36 ${d*52},${-1+7*h},17`),
        `e ${d*52} -1 56 3 10 5 red;e ${d*54} -1 64 2 3 3 gold;b ${d*51} -1 13 5 15 2 1 tea`,
        `l ${d*39} -21 17 ${d*39} -21 78 2 tan`,
        `l 0 -21 46 ${d*38} -21 75 2 tea;l 0 -21 46 ${d*38} -21 16 2 tea`,
        ...Array.from({length:5},(_,i)=>{
          const x=40-i*5;
          return `s ${i%2?'berry':'red'} 4 ${d*x},15,76 ${d*(x+3)},15,60 ${d*(34-i*2)},16,38 ${d*(39-i*3)},16,18`;
        }),
        `l ${d*24} 20 38 ${d*39} 20 41 2 gold;s gold 1.4 ${d*27},20,38 ${d*23},22,35 ${d*23},22,30;e ${d*23} 22 29 2 2 3 sun`,
        `s gold 2.1 0,20,84 ${d*11},20,91 ${d*24},20,86 ${d*40},20,83`,
      ]),
      ...[-26,0,26].map(x=>`e ${x} 20 73 16 5 11 berry;e ${x} 21 76 16 5 10 red;s gold 1.4 ${x-13},24,72 ${x-8},25,67 ${x},25,65 ${x+8},25,67 ${x+13},24,72`),
      ...[-26,0,26].flatMap(x=>[-7,0,7].map(i=>
        `l ${x+i} 25 79 ${x+i*.8} 26 ${i?72:69} 1.4 berry`)),
      'p sun 24 3 0,101 4,93 13,92 6,86 8,77 0,82 -8,77 -6,86 -13,92 -4,93;e 0 27 89 4 2 4 gold',
      'k 6 11 17 5 6 3 wood;t 0 10 18 11 12 7 .8 plum;r 0 10 26 8 2 z gold',
    ].join(';'),
    front: Array.from({length:7},(_,i)=>{
      const x=(i-3)*11, y=33-x*x/95;
      return `e ${x} ${y} 13 4 3 3 wood;e ${x} ${y} 15 3 2.5 2.5 sun`;
    }).join(';'),
  },
  155: { // 大喝采の鼓丸
    title: "でんでん太鼓",
    story: "短いばちが二つのひも玉になり、柄をくるりと返すだけで表と裏が交互に鳴る。",
    flavor: "一度回すと、ちゃんと二つ返事が返ってくる。",
    body: [0,0,48],
    gearScale: 1.12,
    omitBodyParts: ["a red","a sun","k deep","k ink","l ink","t plum","t red","t iv"],
    faceSurface: "e 0 9 19 14 4 12 iv",
    battleTurn: 112,
    voxelBounds: {radius: 78, height: 109},
    back: [motifSkin([[-9,0],[-9,23],[-10,26],[-7,28],[0,26],[7,28],[10,26],[9,23],[9,0]].map(([y,r])=>Array.from({length:41},(_,i)=>[r*Math.cos(i*Math.PI/20),y,60+r*Math.sin(i*Math.PI/20)])),j=>j===0||j===7?"iv":j===3||j===4?"tea":"red"),
      ...Array.from({length:16},(_,i)=>`e ${25*Math.cos(i*Math.PI/8)} 10 ${60+25*Math.sin(i*Math.PI/8)} 1.4 1.4 1.4 gold`),
      "r 0 10 60 17 1.2 y red;l 0 0 4 0 0 37 3.5 wood;r 0 0 31 4 1.5 z gold",
      ...[-1,1].map(s=>`s red 1.4 ${27*s},0,60 ${39*s},${s*5},63 ${51*s},${s*9},58;e ${51*s} ${s*9} 58 6 6 6 red`)].join(";"),
    front: "",
  },
  156: { // 書き割り大山王
    title:"書き割りの山車",
    story:"雪の山を三台の車に載せ、木のつっかえ棒で峰を立てたまま舞台へ運ぶ。車を開いて谷を作れば、役者が奥へ消えた声も峰から峰へ返ってくる。",
    flavor:"車輪がひとつ回るたび、白い頂が客席のほうへ少しだけ近づいた。",
    gearScale:1,
    body:[-12,12,14],
    faceSurface:"e 0 3 4 8 2 7 foam",
    back:"b 0 0 8 42 16 5 2 wood;r -30 0 5 7 2 y deep;r -10 0 5 7 2 y deep;r 10 0 5 7 2 y deep;r 30 0 5 7 2 y deep;t -25 0 12 32 16 4 .8 slate;t 0 0 12 43 18 5 .8 moss;t 25 0 12 30 14 4 .8 slate;v -25 0 45 8 5 11 ice;v 0 0 57 10 6 13 foam;v 25 0 43 7 5 10 ice;l -31 0 12 -25 0 42 3 wood;l -17 0 12 -4 0 51 3.2 wood;l 17 0 12 24 0 40 3 wood",
    front:"r -30 15 5 7 2 y deep;r -10 15 5 7 2 y deep;r 10 15 5 7 2 y deep;r 30 15 5 7 2 y deep;l -39 14 6 39 14 6 2.2 steel;l -39 14 12 39 14 12 2.2 steel;l -32 14 10 -25 14 39 2.1 wood;l -17 14 10 -3 14 51 2.3 wood;l 17 14 10 24 14 39 2.1 wood;s tea 1.5 -32,14,10 -25,15,25 -24,14,39;s tea 1.5 -17,14,10 -6,15,30 -3,14,51;s tea 1.5 17,14,10 23,15,25 24,14,39;s foam 1.8 -35,14,33 -24,15,48 -13,14,34;s foam 2 -14,14,47 0,15,61 13,14,47;s foam 1.8 14,14,34 25,15,48 36,14,33",
  },
  157: { // 夜天幕の翼座長
    title: "コウモリ",
    story: "長い指を扇のように開くと、幕のように薄い翼に風がはらむ。",
    flavor: "舞台の灯りを横切ったのに、羽音を聞いた人はひとりもいなかった。",
    body: [0,0,12],
    gearScale: 1.1,
    retainWholeBody: true,
    battleTurn: 103,
    back: [-1,1].map(side=>{
      const wrist=[side*26,1,56];
      const tips=[[10,-3,19],[29,-6,11],[50,-7,18],[61,-3,35],[47,0,50],[26,1,56],[9,1,36]].map(([x,y,z])=>[side*x,y,z]);
      const hem=tips.slice(1).flatMap((b,i)=>{
        const a=tips[i];
        return [a,[(a[0]+b[0])/2,(a[1]+b[1])/2+4,(a[2]+b[2])/2+(i<3?8:2)]];
      }).concat([tips.at(-1)]);
      return [motifSkin([0,.45,1].map(t=>hem.map(p=>p.map((v,i)=>wrist[i]*(1-t)+v*t+(i===1?Math.sin(t*Math.PI)*4:0)))),(j,i)=>i>=8?"ink":"plum",.8),
        ...tips.slice(0,5).map(p=>`s ink 1.3 ${wrist} ${(wrist[0]+p[0])/2},${(wrist[1]+p[1])/2+4},${(wrist[2]+p[2])/2} ${p}`),
        `s ink 2 ${side*9},1,32 ${wrist} ${tips[4]} ${tips[3]}`].join(";");
    }).join(";"),
    front: "",
  },
  158: { // 一番星のプリマ
    title: "星の杖",
    story: "まっすぐな紫の杖の先に、大きな金の五つ星を掲げる。星を高く持ち上げると、白いマントも同じ方へなびく。",
    flavor: "杖を振ると、五つの先が順に光った。",
    voxelBounds: {radius: 72, height: 116},
    body: [0,3,8],
    // 紫の足と旧ステッキ（軸・星の二面）を外し、杖は一本にする。
    omitBodyParts: ["k plum","l plum","v gold","v sun"],
    gearScale: 1.16,
    back: [motifShell([[7,0],[8,3],[9,3.4],[11,2.5],[45,2.5],[46,4],[49,3],[51,5],[56,8],[59,6]].map(([z,r])=>[z,r,r,4.7,2.5]),j=>j<2||j>=4?"gold":"plum",12),
      "s lil 0.9 5,5,10 5,5,44"].join(";"),
    front: (() => {
      const point=(angle,r,y)=>[4.7+r*Math.sin(angle),2.5+y,70+r*Math.cos(angle)];
      const rays=Array.from({length:5},(_,i)=>{
        const a=i*Math.PI*2/5;
        return motifSkin([[6,7,10],[10,7,9],[15,4.5,6],[21,2,3],[25,0,0]].map(([r,w,d])=>{
          const p=(x,y)=>point(a+Math.atan2(x,r),Math.hypot(r,x),y);
          return [p(-w,0),p(-w*.75,d*.5),p(0,d),p(w*.75,d*.5),p(w,0),p(w*.7,-d*.55),p(0,-d),p(-w*.7,-d*.55),p(-w,0)];
        }),(_,j)=>["gold","sun","gold","tan","gold","sun","gold","tan"][j]);
      });
      const jewel=motifSkin([[-14,0],[-10,7],[-6,11],[6,11],[9,10],[11,8],[15,5],[16,0]].map(([y,r])=>
        Array.from({length:11},(_,i)=>point(i*Math.PI/5,r,y))),
        (j,i)=>j<4?"gold":j===4?"sun":j===6?"foam":i%2?"lil":"plum");
      return [...rays,jewel].join(";");
    })(),
  },
  159: { // 終曲の大鍵盤王
    title: "グランドピアノ",
    story: "丸く張り出す黒い尾に、斜めに開いた蓋を立てる。白黒の鍵盤と三本の脚で、ひと目で大きなピアノだと分かる。",
    flavor: "開いた蓋の内側で、金の弦が小さく震えた。",
    body: [0,39,16],
    voxelBounds: {radius: 84, height: 115},
    gearScale: 1.15,
    battleTurn: 161,
    faceSurface: "e 0 14 16 13 4 9 foam",
    back: (() => {
      const rim=[[-30,22],[-30,-40],[-27,-51],[-19,-57],[-8,-56],[1,-50],[6,-39],[8,-24],[14,-13],[25,-6],[30,2],[30,22]];
      const edge=[...rim,rim[0]];
        const side=motifSkin([[22,.88],[24,.98],[28,1],[38,1],[39,.96],[36,.93]].map(([z,s])=>
          edge.map(([x,y])=>[x*s,y*s,z])),j=>j===3?"slate":"ink",1.1);
        const soundboard=motifSkin(rim.slice(3).map(([x,y])=>[[-29,y,34],[x*.93,y*.95,34]]),"tan");
      const lid=([x,y])=>[x*.87-4,y,39+(x+30)*.67].join(",");
      const parts=[side,soundboard,"s gold 1.5 -27,18,36 -26,-44,36 -19,-50,36 -9,-48,36 1,-34,36 6,-13,36 24,1,36 26,18,36 -27,18,36",
          "l -23 -42 36 -13 16 36 1.4 gold","l -6 -32 36 6 17 36 1.3 gold",
        "l 23 7 36 18 6 76 1.5 wood","b 0 28 28 32 8 3 2 deep","b 0 28 32 30 6 1.3 .5 iv"];
      for(let i=2;i<rim.length;i++) parts.push(`tri deep 1.3 ${lid(rim[0])} ${lid(rim[i-1])} ${lid(rim[i])}`);
      for(const [x,y] of [[-26,22],[26,22],[-18,-46]]) parts.push(motifShell([[4,2],[19,3],[23,5],[25,5]].map(([z,r])=>[z,r,r,x,y]),"ink",8,.56),`e ${x} ${y} 3 4 3 2.5 gold`);
      for(let i=0;i<14;i++){
        const x=-24+i*3.3, tail=-46+i*3.5;
        parts.push(`l ${x} 15 37.5 ${x-2} ${tail} 37.5 .68 sun`);
      }
      for(let i=0;i<21;i++){
        const x=-29+i*2.8;
        parts.push(`l ${x} 23 33.4 ${x} 34 33.4 .45 slate`);
        if (![2,6].includes(i%7)) parts.push(`b ${x+1} 25 34.5 .9 3.5 1 .4 ink`);
      }
      return parts.join(";");
    })(),
    front: `l -4 11 24 -4 14 7 1.7 gold;l 4 11 24 4 14 7 1.7 gold;b 0 15 7 6 3 1.5 .8 gold`,
  },
  160: { // 天井桟敷の星将
    title: "観覧車",
    story: "天井桟敷の星将は、空色の座席を金の大輪へ吊るし、順番に空のいちばん高い席まで運ぶ。回るたび、星くずは客のひざへ一粒ずつ落ちてくる。",
    flavor: "一番上の席から見ると、劇場の拍手も小さな星座になっていた。",
    body: [-16,21,1],
    gearScale: 1.23,
    faceSurface: "e 0 2 16 11 2 9 foam",
    back: `r 0 0 42 31 3.2 y gold;l 0 0 42 0 0 72 2.1 gold;l 0 0 42 26 0 59 2.1 gold;l 0 0 42 31 0 42 2.1 gold;
      l 0 0 42 26 0 25 2.1 gold;l 0 0 42 0 0 12 2.1 gold;l 0 0 42 -26 0 25 2.1 gold;l 0 0 42 -31 0 42 2.1 gold;l 0 0 42 -26 0 59 2.1 gold;
      b -30 0 42 8 10 7 2 sea;b 0 0 72 8 10 7 2 sea;b 30 0 42 8 10 7 2 sea;b 0 0 12 8 10 7 2 sea;
      l 0 -15 42 0 15 42 3.2 steel;` + [-1,1].map(side => {
        const foot=side*21, hub=side*14;
        const parts=[`e 0 ${hub} 42 5 3 5 gold`,`l -22 ${foot} 4 22 ${foot} 4 1.8 slate`];
        for(const leg of [-1,1]){
          const x=leg*25;
          parts.push(`t ${x} ${foot} 0 4 7 5 .87 slate`,
            `l ${x} ${foot} 4 0 ${hub} 42 2.6 sea`,
            `l ${x-leg*4} ${foot} 4 0 ${hub} 40 1.4 sky`);
          if(side===1) parts.push(`l ${x} -21 3 ${x} 21 3 1.7 steel`);
        }
        return parts.join(";");
      }).join(";"),
    front: "r 0 0 42 8 1.8 y sun;e -30 10 42 3 1.8 3 foam;e 0 10 72 3 1.8 3 sun;e 30 10 42 3 1.8 3 foam;s ice 1.5 -23,10,65 -13,11,69 0,11,71 13,11,69 23,10,65",
  },
  161: { // 長呼吸の管博士
    title: "笛吹きケトル",
    story: "小さな試験管で生まれた蒸気を、底の広いケトルにためる。注ぎ口の笛が鳴ったらお茶の時間だ。",
    flavor: "湯気の最後のひと息だけ、半音高い。",
    body: [-6,25,9],
    gearScale: 1.22,
    faceSurface: "e 0 7 20 10 4 9 foam",
    battleTurn: 107,
    back: [motifShell([[2,0],[2,23],[4,28],[12,32],[20,31],[28,26],[34,18],[35,14],[37,17],[39,13],[41,6],[41,0]].map(([z,r])=>[z,r,r*.85,0,-5]),j=>j<2?"deep":j<7?"steel":j===7?"gold":"slate"),
      motifSkin([[21,17,9],[30,21,8],[36,28,6],[41,38,5],[46,44,6],[47,45,3],[44,42,3]].map(([x,z,r])=>Array.from({length:17},(_,i)=>{
        const a=i*Math.PI/8;
        return [x+r*.8*Math.cos(a),-5+r*Math.sin(a),z-r*.6*Math.cos(a)];
      })),j=>j===4?"gold":j===5?"ink":"steel"),
      "s deep 3.5 -25,-6,28 -29,-6,46 -25,-6,58 -17,-6,65 0,-6,68 17,-6,65 25,-6,58 29,-6,46 25,-6,28",
      "s wood 4 -17,-6,65 0,-6,68 17,-6,65;e 0 -5 43 6 6 4 deep;s foam 1.4 46,-5,49 43,-5,54 47,-5,60 46,-5,65"].join(";"),
    front: "",
  },
  162: { // まんまる混合釜
    title: "絵の具パレット",
    story: "親指を通すくぼみの周りに絵の具を並べ、毛先で色を混ぜる。",
    flavor: "朝にはなかった夕焼け色が、筆の先に残った。",
    body: [0,15,5],
    gearScale: 1.18,
    battleTurn: 105,
    faceSurface: "e 0 10 20 11 5 9 iv",
    back: [motifSkin(Array.from({length:49},(_,i)=>{
        const a=i*Math.PI/24,x=41*Math.cos(a),z=39+30*Math.sin(a)+5*Math.sin(2*a);
        return [[-21+8*Math.cos(a),-3,40+9*Math.sin(a)],[(x-21)/2,-6,(z+40)/2],[x,-3,z],[x*.97,-7,z],[-21+8*Math.cos(a),-8,40+9*Math.sin(a)]];
      }),(_,i)=>i===2?"wood":"tan"),
      ...["red","apr","sun","moss","sky","plum"].map((color,i)=>{
        const a=i*.73-1.35;
        return `e ${30*Math.cos(a)} 0 ${40+21*Math.sin(a)+4*Math.sin(a*2)} 5 4 5 ${color}`;
      }),"l -20 6 5 30 6 59 2 wood;l 27 6 56 34 6 64 3 steel;s deep 3 34,6,64 37,6,70 37,6,74"].join(";"),
    front: "",
  },
  163: { // 実験棟の防護将
    title: "空気清浄機",
    story: "実験棟の防護将は、足元の小さな穴から粉じんを吸い込み、フィルターを通した空気を頭上へ送り出す。青いゴーグルの下の明かりが緑に変わると、実験を再開できる。",
    flavor: "色粉が舞う実験の日は、帰りぎわにフィルターを開けると小さな虹が見つかる。",
    gearScale: 1,
    battleTurn: 108,
    body: [0,23,40],
    omitBodyParts: ['e slate','e iv','e ash','r plum','e steel','e deep'],
    voxelBounds: {radius: 68, height: 92},
    back: [
      't 0 0 0 5 24 27 1 slate;t 0 0 5 4 26 29 1 steel',
      't 0 0 9 32 29 29 1 foam;t 0 0 41 2 29 29 1 sea',
      't 0 0 43 33 29 28 1 foam;t 0 0 76 3 28 26 1 steel',
      ...Array.from({length:7},(_,j)=>Array.from({length:32},(_,i)=>{
        const a=(i+j%2*.5)*Math.PI/16;
        return `e ${28.3*Math.cos(a)} ${28.3*Math.sin(a)} ${12+j*4.25} 1.5 1.5 1.5 deep`;
      }).join(';')),
      't 0 0 78 1 24 24 1 deep;r 0 0 79 25 2 z ice',
      ...Array.from({length:12},(_,i)=>{
        const a=i*Math.PI/6, point=(r,b)=>[r*Math.cos(a+b),r*Math.sin(a+b),80];
        return `s steel 1.25 ${point(5,0)} ${point(15,.18)} ${point(24,.52)}`;
      }),
      't 0 0 79 2 6 6 1 steel;r 0 0 80 5 1 z sea',
      'b 0 -28 61 9 1.5 2 1.5 slate;b 0 -29 62 8 1 1 1 steel',
    ].join(';'),
    front: [
      'e 0 26 60 14 5 13 deep;r 0 28 60 13 1.5 y sea',
      'k 5 30 62 4.5 2.5 4.5 sky;k 5 32 62 2 1.5 2.5 ink;s foam 1.2 -2,31,57 0,31,56 2,31,57',
      'l -6 29 50 6 29 50 1.5 lime;s ice 1.5 -19,20,73 -15,24,70 -9,27,69;s ice 1.5 19,20,73 15,24,70 9,27,69',
    ].join(';'),
  },
  164: { // 鈴つきシャーレ姫
    title: "鈴のガラスドーム",
    story: "丸い台の上に厚いガラスのドームをかぶせ、小さな芽を風から守る。てっぺんの金の鈴は、芽が開く朝だけ細く鳴る。",
    flavor: "鈴が一度鳴ると、いちばん小さな葉が先におじぎをした。",
    body: [0,0,0],
    gearScale: 1,
    battleTurn: 115,
    voxelBounds: {radius: 60, height: 138},
    omitBodyParts: ['t ice','t foam','e pink','e lime','e gum','f low'],
    back: [
      't 0 0 31 32 30 30 1 glass;e 0 0 63 30 30 28 glass;t 0 0 30 33 28 28 1 void;e 0 0 63 28 28 26 void',
      't 0 0 1 5 26 29 1 lil;t 0 0 5 24 29 34 1 ice;r 0 0 7 29 2 z gold',
      't 0 0 29 4 34 34 1 foam;r 0 0 32 33 2 z gold;r 0 0 35 30 1.8 z ice',
      'e 0 0 34 25 25 5 lime;s moss 2.3 0,0,37 -3,0,50 1,0,64',
      ...[-1,1].map(d=>motifSkin([[0,40,1],[7,47,6],[15,51,8],[21,57,.5]].map(([x,z,w])=>
        [[d*x-2,-w,z+8],[d*x-2,0,z+11],[d*x-2,w,z+8]]),(_,i)=>i?'lime':'moss',1.4)),
      'e 1 0 67 7 7 10 pink;k 5 3 65 5 5 8 gum;e 0 4 64 5 5 7 pink',
      ...Array.from({length:8},(_,i)=>{
        const a=i*Math.PI/4;
        return `e ${18*Math.cos(a)} ${18*Math.sin(a)} 39 4.5 4.5 3.5 ${i%2?'iv':'pink'}`;
      }),
      't 0 0 89 5 10 6 1 gold;e 0 0 95 4 4 5 tea',
      't 0 0 98 12 14 8 1 sun;e 0 0 110 8 8 7 gold;r 0 0 98 14 2 z gold;e 0 10 96 3 3 3 tea;r 0 0 119 4 1.8 y gold',
      's pink 2.4 0,0,92 -20,0,98 -24,0,94 -20,0,89 0,0,92 20,0,98 24,0,94 20,0,89 0,0,92;e 0 6 93 4 4 4 berry',
    ].join(';'),
    front: 'e 0 30 17 20 6 12 foam;k 13 34 16 3 2 2 pink;k 7 35 21 2.6 2 3.5 deep;k 7 37 22 1 1 1 iv;s deep 1.3 -4,36,16 -2,36,14 2,36,14 4,36,16;s foam 1.5 -23,15,74 -19,15,79 -13,15,84;l 24 18 41 24 18 52 1.4 foam;f 0 19 7 grin',
  },
  165: { // 花壇のにょろりん
    title: "チューリップ",
    story: "土をほぐした跡から三色のつぼみが伸びる。長い葉が雨を集めて根へ運ぶ。",
    flavor: "土の中まで、花の色が透けてきた。",
    body: [0,14,3],
    gearScale: 1.17,
    battleTurn: 109,
    voxelBounds: {radius: 76, height: 109},
    back: [motifShell([[2,0,0],[2,20,11],[6,28,15],[17,35,18],[19,37,19],[23,36,19],[23,31,14],[22,0,0]],j=>j===4?"iv":j===6?"wood":"clay",24,.75),
      ...[-1,0,1].flatMap(s=>{
        const x=s*24,z=s===0?63:50;
        return [`s moss 2 ${s*18},0,22 ${x},-3,${z}`,
          ...[-1,1].map(q=>motifSkin([0,.4,.75,1].map(t=>{
            const u=s*18+q*t*14,h=21+22*t,w=6*Math.sin(t*Math.PI);
            return [[u-w,2,h],[u,6,h],[u+w,1,h]];
          }),q>0?"lime":"moss")),
          ...Array.from({length:6},(_,i)=>motifSkin([[0,2],[5,9],[13,11],[21,10]].map(([h,r])=>[-1,0,1].map(q=>{
            const a=i*Math.PI/3+q*.59;
            return [x+r*Math.cos(a),-3+r*Math.sin(a),z+h-(h===21?Math.abs(q)*6:0)];
          })),["red","gold","gum"][s+1],1.25))];
      })].join(";"),
    front: "",
  },
  166: { // 泡玉の大ふいご
    title: "シャボン玉ハンマー",
    story: "ひだのある頭が縮むと、両端の輪からしゃぼん玉が膨らむ。",
    flavor: "一打ごとに屋根の上の空が一つずつ増える。",
    body: [-21,6,4],
    gearScale: 1.21,
    battleTurn: 99,
    voxelBounds: {radius: 74, height: 116},
    back: [motifSkin([[-29,5,4],[-24,15,5],[-6,46,3],[0,62,6]].map(([x,z,r])=>Array.from({length:13},(_,i)=>[x+r*Math.cos(i*Math.PI/6),r*Math.sin(i*Math.PI/6),z])),"tea"),
      motifSkin([[-31,0],[-31,13],[-29,15],[-23,14],[-22,11],[-14,10],[-8,13],[6,13],[11,11],[15,11],[17,14],[22,16],[24,17],[25,16],[27,16],[29,15],[29,10]].map(([x,r])=>Array.from({length:21},(_,i)=>[x,r*Math.cos(i*Math.PI/10),63+r*Math.sin(i*Math.PI/10)])),j=>j<3||j>12?"ice":j%2?"gold":"apr"),
      ...[[37,69,9],[31,83,5],[49,80,5]].map(([x,z,r])=>`e ${x} 1 ${z} ${r} ${r} ${r} ice;r ${x} 2 ${z} ${r} 1 y pink;e ${x-2} ${r} ${z+2} 2 1 2 foam`)].join(";"),
    front: "",
  },
  167: { // 白雲のまゆ玉
    title: "毛糸玉",
    story: "まゆからほどいた白い糸を、向きを変えながら巻き上げる。二本の針で雲のようなマフラーを編む。",
    flavor: "ほどけた糸の先で、猫が寝ていた。",
    body: [0,26,3],
    gearScale: 1.23,
    battleTurn: 100,
    voxelBounds: {radius: 75, height: 110},
    back: ["l -25 -6 7 22 -6 78 1.6 tea;l 26 -9 9 -22 -9 78 1.6 wood;e 22 -6 78 3 3 3 tan;e -22 -9 78 3 3 3 tan",
      ...Array.from({length:42},(_,i)=>{
        const a=Math.floor(i/7)*1.05,b=(i%7-3)*4.4,r=Math.sqrt((28+i*.1)**2-b*b);
        return "s "+["iv","foam","ice","lil","foam","lil"][Math.floor(i/7)]+" 2.5 "+Array.from({length:33},(_,j)=>{
          const t=j*Math.PI/16,x=r*Math.sin(t);
          return [x*Math.cos(a)-b*Math.sin(a),r*Math.cos(t)-4,34+x*Math.sin(a)+b*Math.cos(a)];
        }).join(" ");
      }),"s lil 2 12,10,8 27,11,3 37,5,2 43,11,2 39,21,2 30,23,2"].join(";"),
    front: "",
  },
  168: { // 菌庭の傘将軍
    title: "きのこ",
    story: "紫の傘が大きく開き、裏に並んだひだから胞子が風に乗る。太くなった石づきは土をしっかり抱いている。",
    flavor: "雨の翌朝、傘の影に小さな紫の屋根が増えていた。",
    body: [0,23,7],
    gearScale: 1.21,
    faceSurface: "e 0 10 18 11 5 9 foam",
    battleTurn: 110,
    back: [motifShell([[2,0],[2,14],[6,18],[12,17],[18,12],[49,11],[57,13],[60,17]].map(([z,r])=>[z,r,r*.93]),(j,i)=>j<3?i%2?"tan":"tea":i%5?"iv":"ash",30),
      motifSkin([[0,69],[10,70],[22,67],[32,61],[39,55],[41,51],[40,49],[34,49],[22,51],[11,48]].map(([r,z])=>Array.from({length:65},(_,i)=>{
        const a=i*Math.PI/32,d=r*(1+.023*Math.sin(a*7));
        return [d*Math.cos(a),d*Math.sin(a),z+7+(Math.sin(5*a)+1.4*Math.cos(a*3))*r/40];
      })),(j,i)=>j<5?"plum":j===5?"lil":i%2?"lil":"ash"),
      ...Array.from({length:32},(_,i)=>{
        const a=i*Math.PI/16;
        return "s lil .95 "+[[12,46],[22,49],[35,47],[40,50]].map(([r,z])=>[r*Math.cos(a),r*Math.sin(a),z+7+Math.sin(5*a)+Math.cos(3*a)]).join(" ");
      })].join(";"),
    front: "",
  },
  169: { // 墨縄の大工蟻
    title: "アリ",
    story: "肘のように折れた触角で木目をたどり、六本の脚を踏ん張って材木を運ぶ。",
    flavor: "木くずの上に、小さな足あとが二列続く。",
    body: [0,39,18],
    gearScale: 1.2,
    battleTurn: 90,
    faceSurface: "e 0 6 8 9 4 7 ash",
    back: [motifSkin([[-44,0,35],[-39,11,34],[-28,16,31],[-17,14,29],[-10,5,26],[-6,4,26],[0,9,25],[11,10,24],[15,6,23],[19,13,24],[28,14,24],[35,9,23],[37,0,22]].map(([y,r,z])=>Array.from({length:17},(_,i)=>[r*Math.cos(i*Math.PI/8),y,z+r*.91*Math.sin(i*Math.PI/8)])),j=>j<4&&j%2?"deep":j===5?"slate":"ink"),
      ...[-1,1].flatMap(s=>[
        `s deep 1.6 ${s*7},28,33 ${s*18},32,49 ${s*27},40,45;e ${s*27} 40 45 2.5 2.5 3 slate`,
        ...[-1,0,1].map(i=>`s ink 2.3 ${s*6},${6+i*5},22 ${s*17},${5+i*14},19 ${s*23},${4+i*21},26 ${s*32},${5+i*28},4 ${s*36},${7+i*29},2`)
      ])].join(";"),
    front: "",
  },
  170: { // 磁鉄の大鱗玉
    title: "馬蹄磁石",
    story: "うろこを重ねて平たい鋼の帯を曲げ、両端に落とし物のねじを集める。",
    flavor: "左右の端が小さく鳴った。最後のねじも見つかったらしい。",
    body: [0,6,8],
    gearScale: 1.23,
    voxelBounds: {radius: 72, height: 114},
    battleTurn: 110,
    back: [-1,1].map(s=>motifSkin([...Array.from({length:17},(_,i)=>[Math.sin(i*Math.PI/32),Math.cos(i*Math.PI/32),32]),[1,0,50],[1,0,54],[1,0,66],[1,0,69]].map(([u,v,z],j)=>{
        const k=j===20?1:j===19||j===17?-1.5:1.8*v;
        return [[19+k,-7],[20+k,-8],[31-k,-8],[32-k,-7],[32-k,7],[31-k,8],[20+k,8],[19+k,7],[19+k,-7]].map(([r,y])=>[s*r*u,y,z-r*v+2]);
      }),(j,i)=>j>=18?"steel":i===1||i===5||i===3||i===7?s>0?"sky":"red":s>0?"deep":"berry")+
      `;h steel 71 1 ${s*20},-7 ${s*31},-7 ${s*31},7 ${s*20},7`).join(";"),
    front: [-1,1].map(s=>[
      motifShell([[70,5],[72,4],[73,2],[74,3],[76,2],[77,3],[79,2],[80,3],[82,2],[83,6],[86,6],[87,4],[87,0]].map(([z,r])=>[z,r,r,s*(25+(z-70)*.32),1]),j=>j%2?"steel":"slate",12),
      `s deep 1.2 ${s*27},1,87 ${s*34},1,87;s foam 1.3 ${s*22},9,45 ${s*29},9,45`,
      s<0?"s foam 1.3 -25,9,41 -25,9,49":""
    ].join(";")).join(";"),
  },
  171: { // 標本庫の袋守
    title: "虫眼鏡",
    story: "把手を肩に掛けた大きな虫眼鏡で、標本の葉に隠れた細い筋をたどる。",
    flavor: "一枚の葉の上にも、いくつもの分かれ道があった。",
    body: [-15,6,3],
    gearScale: 1.23,
    voxelBounds: {radius: 74, height: 104},
    back: [motifSkin([[0,-4],[15,-3],[23,-1],[24,-4],[28,-4],[29,0],[28,4],[24,4],[23,1],[16,3],[0,5]].map(([r,y])=>Array.from({length:41},(_,i)=>[11+r*Math.cos(i*Math.PI/20),y,51+r*Math.sin(i*Math.PI/20)])),j=>j<2||j>7?"ice":j===4?"wood":"gold"),
      motifSkin([[-38,5,0],[-37,6,5],[-33,10,8],[-29,13,8],[-24,17,6],[-18,22,5],[-15,26,6],[-13,28,8],[-11,31,7],[-7,35,4]].map(([x,z,r])=>Array.from({length:13},(_,i)=>{
        const a=i*Math.PI/6;
        return [x+r*.7*Math.cos(a),r*Math.sin(a),z-r*.7*Math.cos(a)];
      })),j=>j===2||j>=6?"gold":"wood"),
      "s foam 2 -6,4,54 -2,4,62 6,4,67;s foam 1.3 21,4,37 26,4,43"].join(";"),
    front: [
      ...[-1,1].map(s=>motifSkin(Array.from({length:13},(_,i)=>{
        const t=i/12,x=1+22*t,z=37+29*t,w=s*11*Math.sin(Math.PI*t);
        return [[x,5,z],[x-w*.45,10,z+w*.35],[x-w,6,z+w*.75]];
      }),(_,j)=>j?"moss":"lime")),
      "s tea 1.2 -2,8,33 11,9,50 22,7,65;s gold 1 10,10,49 0,8,50;s gold 1 13,10,53 21,8,55"
    ].join(";"),
  },
  172: { // 白羽のフィルティア
    title: "紙の蝶",
    story: "ろ紙の羽が吸い上げた色が四枚の羽に広がり、水に溶けた色を模様で知らせる。",
    flavor: "雨のあとだけ、羽に小さな虹がかかる。",
    body: [0,4,17],
    gearScale: 1.17,
    retainWholeBody: true,
    battleTurn: 108,
    back: [-1,1].flatMap(s=>[[[2,31,0],[12,42,10],[23,48,16],[36,56,15],[45,64,8],[47,67,0]],[[4,31,0],[14,23,9],[24,18,12],[33,15,6],[34,12,0]]].map((rows,j)=>
      motifSkin(rows.map(([x,z,w])=>[-1,-.55,-.2,0,.45,1].map((t,i)=>[s*x,-x*.37+Math.cos(t*3)*5+i%2*2,z+t*w])),
        (a,b)=>a===3?"lil":b===2?j?"sky":"gum":b%2?"foam":"ice"))).join(";"),
    front: "",
  },
  173: { // 虹光の集光長
    title: "カメラ",
    story: "石けん膜の曲がりを写し取った大きなレンズで、画面の端まで一度に撮れるようになった。",
    flavor: "一枚の写真に、左の虹と右の虹がつながっていた。",
    body: [-27,23,10],
    gearScale: 1.29,
    faceSurface: "e 0 5 16 10 3 9 iv",
    back: [motifShell([[5,0,0],[5,31,11],[9,36,15],[37,36,15],[42,33,13],[43,0,0]],j=>j===3||j===1?"steel":"ink",24,.29),
      motifShell([[42,17,12],[52,10,10],[54,9,8],[54,0,0]],"deep",12,.45),
      "b 0 10 48 7 2 3 1 ice;t -24 3 42 4 6 6 1 steel;t -24 3 46 3 4 4 1 red",
      motifSkin([[12,18],[17,19],[20,16],[24,17],[29,17],[33,16],[34,13],[32,12],[35,8],[37,0]].map(([y,r])=>Array.from({length:33},(_,i)=>[6+r*Math.cos(i*Math.PI/16),y,25+r*Math.sin(i*Math.PI/16)])),(j,i)=>j===5?"gold":j===7?"deep":j===8?"sky":j===3&&i%2?"slate":"ink"),
      "s foam 1.4 1,36,26 3,36,30 7,36,31"].join(";"),
    front: "",
  },
  174: { // 緑光の調合長
    title:"緑の砂時計",
    story:"上の瓶に満ちた緑の光は、細いくびれを通って下の空いた瓶へ一粒ずつ落ちる。二つの瓶の明るさが入れ替わるたび、調合室の次の時間が静かに始まる。",
    flavor:"光の粒が一列になって落ちると、下の瓶だけが朝の窓みたいに明るくなった。",
    body:[0,0,0],
    gearScale:1,
    battleTurn:111,
    voxelBounds: {radius: 64, height: 136},
    omitBodyParts: ['t lime','t moss','t sea','t foam','l lil','l plum','f fierce'],
    back:[
      't 0 0 1 4 36 39 1 wood;t 0 0 5 14 39 37 1 moss;r 0 0 6 38 1.6 z gold;r 0 0 19 37 2 z gold',
      't 0 0 19 4 37 29 1 tea;t 0 0 22 4 23 24 1 gold',
      ...[-1,1].flatMap(d=>{
        const profile=[[0,4],[5,5],[17,19],[25,24],[32,24],[38,21]];
        return profile.slice(1).map(([z,r],i)=>{
          const [prevZ,prevR]=profile[i];
          return d>0 ? `t 0 0 ${63+prevZ} ${z-prevZ} ${prevR} ${r} 1 glass`
            : `t 0 0 ${63-z} ${z-prevZ} ${r} ${prevR} 1 glass`;
        });
      }),
      'r 0 0 63 4 1.5 z gold;t 0 0 26 6 20 22 1 sea;t 0 0 31 7 22 13 1 moss;t 0 0 38 12 13 1 1 lime',
      't 0 0 66 17 1 19 1 lime;t 0 0 82 4 18 21 1 moss;t 0 0 86 1 21 21 1 lime;l 0 0 49 0 0 68 1.8 lime',
      's foam 1.2 -18,15,33 -18,15,38 -15,14,44;s foam 1.2 16,14,83 18,15,89 18,15,94',
      ...[52,57,62,67].map(z=>`e 0 0 ${z} 2 2 2 gold`),
      ...[-1,1].flatMap(d=>[
        `l ${d*31} -11 18 ${d*31} -11 106 3 wood`,
        ...[24,96].map(z=>`t ${d*31} -11 ${z} 8 4 4 1 gold;r ${d*31} -11 ${z+4} 4 1 z tea`),
        `e ${d*31} -11 63 5 5 7 gold;e ${d*31} -7 63 3 2 4 sea`,
      ]),
      't 0 0 100 4 23 25 1 gold;t 0 0 103 4 35 39 1 tea;t 0 0 107 6 39 37 1 moss;r 0 0 112 37 2 z gold',
      't 0 0 113 3 33 28 1 wood;r 0 0 116 14 2 z gold;e 0 0 117 13 13 4 sea;v 0 0 121 7 7 8 ice',
    ].join(';'),
    front: 'e 0 35 15 21 8 13 lime;f 0 15 8 fierce',
  },
  175: { // 精密天秤の秤将
    title: "天秤",
    story: "一本の針を挟んで浅い量皿を吊り下げた。三方向に張った細い鎖がわずかな重さの違いを伝える。",
    flavor: "羽根一枚の重さは、針をほんの少しだけ動かした。",
    body: [0,7,5],
    gearScale: 1.26,
    battleTurn: 114,
    back: [motifShell([[1,0],[1,23],[4,25],[7,21],[9,14],[13,11],[16,7],[21,5],[47,3],[50,6],[55,3],[60,0]].map(([z,r])=>[z,r,r*.76,0,-5]),j=>j%3?"gold":"tea",18),
      "s wood 2.4 -34,-5,51 -20,-5,55 0,-5,53 20,-5,55 34,-5,51;l 0 -1 51 0 -1 65 1.3 red",
      ...[-1,1].flatMap(s=>[
        motifShell([[24,0],[25,7],[29,15],[31,15],[31,13],[27,6],[26,0]].map(([z,r])=>[z,r,r,s*32,-5]),j=>j<3?"gold":"iv"),
        ...[0,2.094,4.189].map(a=>`l ${s*32} -5 51 ${s*32+14*Math.cos(a)} ${-5+14*Math.sin(a)} 31 1 steel`)])].join(";"),
    front: "",
  },
  176: { // 深沼の実験王
    title: "テラリウム",
    story: "フラスコの底に土を敷き、苔と小さな森を育てる。葉から落ちたしずくは再び根に戻る。",
    flavor: "朝露が一滴、森の端から端まで流れた。",
    body: [0,29,12],
    gearScale: 1.21,
    faceSurface: "e 0 6 11 10 4 9 foam",
    battleTurn: 107,
    back: [motifShell([[2,0],[2,24],[8,29],[13,31],[16,31],[17,0]].map(([z,r])=>[z,r,r*.82]),j=>j===4?"moss":j===2?"tea":"wood"),
      ...Array.from({length:10},(_,i)=>{
        const a=i*Math.PI/5;
        return "s ice 1.1 "+[[29,11],[35,25],[34,39],[26,52],[13,62],[13,69]].map(([r,z])=>[r*Math.cos(a),r*.82*Math.sin(a),z]).join(" ");
      }),"r 0 0 68 13 2 z foam;t 0 0 68 6 12 14 1 tan",
      ...[[-14,-6,42],[6,-8,47],[19,3,36]].flatMap(([x,y,h])=>[
        `l ${x} ${y} 15 ${x} ${y} ${h} 2 wood`,
        ...[0,1,2].map(j=>motifShell([[h-17+j*7,10-j*2],[h-11+j*7,7-j*2],[h-4+j*7,0]].map(([z,r])=>[z,r,r,x,y]),j===1?"lime":"moss",9))])].join(";"),
    front: "",
  },
  177: { // 七色試験の旗頭
    title:"大漁旗",
    story:"高い竿から、魚の目印を大きく染めた旗が風を受けてはためく。白と赤の魚は、沖にいる船からも一目で見つかる。",
    flavor:"風が止まっても、旗の色だけは対岸の窓から読めた。",
    body:[-25,3,14],
    gearScale:1.36,
    battleTurn:90,
    voxelBounds:{radius:84,height:112},
    back:`l -31 -17 8 -31 -17 70 3.7 wood;l -31 -17 9 -25 -5 14 3.7 wood;e -31 -17 71 5 3 5 gold;
      tri sea 1.35 -28,-17,24 -8,-23,22 -28,-17,63;tri sea 1.35 -28,-17,63 -8,-23,22 -8,-23,59;
      tri sea 1.35 -8,-23,22 14,-16,25 -8,-23,59;tri sea 1.35 -8,-23,59 14,-16,25 14,-16,64;
      tri sea 1.35 14,-16,25 35,-8,24 14,-16,64;tri sea 1.35 14,-16,64 35,-8,24 35,-8,59;
      tri sea 1.35 35,-8,24 43,-11,28 35,-8,59;tri sea 1.35 35,-8,59 43,-11,28 43,-11,55;
      s gold 1.15 -28,-17,63 -8,-23,59 14,-16,64 35,-8,59 43,-11,55;
      s gold 1.15 -28,-17,24 -8,-23,22 14,-16,25 35,-8,24 43,-11,28;s gold 1.15 43,-11,55 43,-11,28;
      l -31 -17 60 -28 -17 61 1.3 gold;l -31 -17 27 -28 -17 25 1.3 gold;
      tri foam 1.05 -16,-22.2,43 3,-20.7,54 24,-13.2,43;tri foam 1.05 -16,-22.2,43 24,-13.2,43 3,-20.7,32;
      tri red 1.05 24,-13.2,43 39,-10.1,55 39,-10.1,31;e -9 -23.6 46 2.4 .72 2.4 ink;e -9 -24.15 46 .85 .42 .85 foam`,
    front:`tri foam 1.05 -16,-19.4,43 3,-17.9,54 24,-10.4,43;tri foam 1.05 -16,-19.4,43 24,-10.4,43 3,-17.9,32;
      tri red 1.05 24,-10.4,43 39,-7.3,55 39,-7.3,31;e -9 -20.4 46 2.4 .72 2.4 ink;e -9 -19.85 46 .85 .42 .85 foam`,
  },
  178: { // 微界を見通す観測塔
    title: "顕微鏡",
    story: "対物レンズをくるりと切り替え、標本に光を集める。砂粒の角までくっきり見える。",
    flavor: "一粒の砂の中にも、小さな山脈があった。",
    body: [-5,20,6],
    gearScale: 1.21,
    battleTurn: 148,
    voxelBounds: {radius: 76, height: 121},
    faceSurface: "e -4 6 12 9 3 7 foam",
    back: [motifShell([[1,0,0],[1,30,19],[6,33,20],[9,29,17],[11,0,0]],j=>j===1?"slate":"iv",20,.64),
      motifSkin([[-13,9,12],[-23,24,9],[-27,43,7],[-24,56,7],[-14,65,6],[3,66,5],[12,64,5]].map(([x,z,r])=>Array.from({length:17},(_,i)=>[x+r*Math.cos(i*Math.PI/8),-5+8*Math.sin(i*Math.PI/8),z+r*Math.cos(i*Math.PI/8)*(x< -19?.1:1)])),"steel",1.3),
      "l -23 -16 46 -23 10 46 7 deep;r -23 10 46 5 1 y steel;b 6 -4 32 24 14 2 1 deep;b 10 -4 35 13 6 1 1 ice;l -3 -12 36 9 -10 36 1 steel",
      "l 10 -5 58 10 -5 70 8 iv;l 10 -5 69 20 -5 84 5 slate;l 17 -5 80 23 -5 89 6 ink;t 10 -5 54 5 11 8 1 deep",
      "l 10 -5 54 10 -5 40 2.7 gold;l 4 -5 54 -1 -5 45 2.5 steel;l 16 -5 54 22 -5 46 2.5 steel;l 10 -6 11 10 -6 22 2 slate;e 10 -6 21 8 7 2 ice"].join(";"),
    front: "",
  },
  179: { // 星しずくウルル
    title: "洗眼器",
    story: "左右のノズルから二本の水の弧を描く。水は深い鉢に戻り、星の形の泡を残す。",
    flavor: "水が落ちるたび、鉢の底の星が揺れた。",
    body: [0,14,5],
    gearScale: 1.25,
    voxelBounds: {radius: 72, height: 110},
    battleTurn: 108,
    back: [motifShell([[2,0],[2,21],[6,19],[9,10],[14,6],[26,6],[29,15],[34,26],[40,32],[43,33],[44,30],[38,25],[34,13],[34,0]].map(([z,r])=>[z,r,r*.76]),j=>j<6?"sea":j===9?"moss":j>10?"ice":"foam"),
      ...[-1,1].flatMap(s=>[
        `s steel 2.5 0,-5,22 ${s*34},-5,30 ${s*34},-5,46 ${s*24},-5,49;l ${s*25} -5 49 ${s*21} -5 53 4 moss`,
        "s sky 1.7 "+Array.from({length:17},(_,i)=>{
          const t=i/16;
          return [s*(20-17*t),-5+t*11,54+74*t*(1-t)-18*t];
        }).join(" ")])].join(";"),
    front: "s steel 1.8 0,0,6 18,14,4 24,22,4;b 25 22 4 7 4 1 1 red;l 0 -17 26 0 -17 74 1.8 steel;b 0 -17 72 13 2 10 1 moss;l 0 -14 66 0 -14 78 2 foam;l -6 -14 72 6 -14 72 2 foam",
  },
  180: { // 圧力蔵の栓頭領
    title: "間欠泉",
    story: "岩の下に湯気をため、一気に栓を押し上げる。湯柱が落ちたあとの池には、小さな虹が残る。",
    flavor: "静かな池にひと泡浮いたら、そろそろ次の出番だ。",
    body: [0,29,10],
    gearScale: 1.19,
    voxelBounds: {radius: 72, height: 118},
    faceSurface: "e 0 3 11 10 4 8 foam",
    battleTurn: 106,
    back: [motifSkin([[0,2],[33,2],[38,8],[27,16],[22,13],[0,13]].map(([r,z],j)=>Array.from({length:33},(_,i)=>{
        const a=i*Math.PI/16,d=r*(1+.1*Math.cos(7*a+j));
        return [d*Math.cos(a),d*.84*Math.sin(a),z+(j===3?3*Math.cos(5*a):0)];
      })),(j,i)=>j===4?"sea":i%3?"slate":"deep"),
      ...Array.from({length:19},(_,i)=>{
        const a=i*2.4,h=42+i*2;
        return "s "+["ice","foam","sky"][i%3]+" 1.9 "+Array.from({length:12},(_,j)=>{
          const t=j/11,r=6+(3+4*Math.sin(i*13))*Math.pow(t,5)+2*Math.sin(i+j*2);
          return [r*Math.cos(a),r*Math.sin(a),12+h*(1-(1-1.11*t)**2)];
        }).join(" ");
      })].join(";"),
    front: "s foam 2.5 5,0,68 13,-3,74 12,-4,83 6,-3,87;s foam 2 -4,2,70 -13,1,81 -11,1,92;e -14 0 72 2 2 3 ice",
  },
  181: { // 千折りの翼竜将
    title: "紙飛行機",
    story: "封書を深く谷折りにして翼を張る。両端を少しだけ上へ折り返すと、長い道のりもまっすぐ飛べる。",
    flavor: "宛名の町が見えると、赤い封がきらりと光る。",
    body: [0,5,28],
    gearScale: 1.19,
    faceSurface: "e 0 6 16 9 3 8 foam",
    voxelBounds: {radius: 81, height: 99},
    back: [-1,1].flatMap(s=>[
      motifSkin([[55,0,31],[18,16,29],[-16,33,27],[-44,50,25]].map(([y,w,z])=>[[0,y,z-w*.43],[s*w*.14,y,z+4],[s*w*.38,y,z+w*.21+4],[s*w*.8,y,z+w*.14],[s*w,y,z+w*.4],[s*w*.91,y+1,z+w*.19],[s*w*.75,y+1,z+w*.05]]),(_,j)=>j===0?"ash":j===1?"iv":"foam",.82),
      `s red 1 0,55,31 ${s*16},18,35 ${s*33},-16,40 ${s*50},-44,45;s tea 1 0,55,31 ${s*7},-44,29`,
      motifSkin([[55,0,31],[24,12,31],[-12,21,31],[-35,26,30]].map(([y,w,z])=>[[0,y,z-w*.77],[s*w*.4,y,z-w*.46],[s*w,y,z],[s*w*.25,y,z-1]]),(_,j)=>j===1?"foam":"ash",.8),
      `tri gold .9 ${s*6},-31,30 ${s*20},-32,32 ${s*11},-15,32`]).join(";"),
    front: "e 0 -24 37 6 5 2 red",
  },
  182: { // お茶屋のどら姫
    title: "屋台",
    story: "どら焼きの皮を思わせるひさしを広げ、焼きたてを店先に並べる。",
    flavor: "雨宿りの客が帰るころ、包みの底はまだ温かい。",
    body: [0,9,23],
    gearScale: 1.16,
    battleTurn: 113,
    back: [motifShell([[6,29,12],[10,34,16],[23,34,16],[25,39,19],[27,0,0]],(j,i)=>j===1&&i%2?"wood":"tea",24,.33),
      ...[-1,1].flatMap(s=>[`l ${s*33} 0 15 ${s*33} 0 74 2.3 wood;r ${s*25} 15 9 8 2 y deep`,
        ...[-1,1].map(j=>`e ${s*24} ${j*10} 29 9 7 2 tan;e ${s*24} ${j*10} 31 8 7 2 plum;e ${s*24} ${j*10} 33 9 7 3 tea`)]),
      motifSkin(Array.from({length:41},(_,i)=>{
        const x=2*i-40,h=79-3*(x/40)**2;
        return [[x,-20,h-9],[x,-9,h],[x,0,h+1],[x,13,h-2],[x,21,h-8],[x,22,h-15-3*Math.sin(i*Math.PI/5)**2]];
      }),j=>Math.floor(j/5)%2?"red":"iv",1.3)].join(";"),
    front: "",
  },
  183: { // 峠見張りの札竜
    title: "のれん",
    story: "藍染めの布を三枚に分けて宿の軒先に掛ける。風が吹くと、宿の印がふわりと持ち上がる。",
    flavor: "最後の客がくぐったあと、布のすそが小さくおじぎした。",
    body: [5,6,1],
    gearScale: 1.17,
    battleTurn: 112,
    back: ["l -51 -5 69 51 -5 69 2 wood",...[-1,0,1].flatMap(s=>{
      const x=s*30;
      return [motifSkin([0,.3,.7,1].map(t=>Array.from({length:17},(_,i)=>{
        const u=i/8-1;
        return [x+u*14+s*t*t*3,-5+2*Math.cos(u*6)+5*t*t,67-t*(40+3*Math.cos(u*3)-s)];
      })),"deep",1.1),
        ...[-9,9].map(d=>`s deep 2.5 ${x+d},-6,64 ${x+d},-6,70 ${x+d},-3,67`),
        `r ${x} 1 49 8 1.3 y iv;s iv 1.3 ${x-4},1,47 ${x},1,53 ${x+4},1,47;l ${x-13} 3 31 ${x+13} 3 31 1 foam`];
    })].join(";"),
    front: "",
  },
  184: { // 夢むすび若おかみ
    title: "おくるみ",
    story: "寝巻きのすそを折り上げ、左右からやさしくくるむ。顔を出すところだけ丸く残した。",
    flavor: "眠る前に聞いた子守歌を、朝まで布が覚えている。",
    body: [0,7,22],
    gearScale: 1.14,
    faceSurface: "e -3 8 25 11 4 10 iv",
    battleTurn: 104,
    back: [motifShell([[2,0],[4,12],[12,19],[36,23],[50,21],[59,17],[65,11],[68,0]].map(([z,r])=>[z,r,r*.73,0,-4]),"ice"),
      ...[-1,1].map(s=>motifSkin(Array.from({length:13},(_,i)=>{
        const t=i/12,x=s*(22-42*t),y=17*Math.sin(t*Math.PI)+s*2,z=51-30*t;
        return [[x,y,z],[x,y+1,z-3],[x*.86,y+1,z-11],[x*.69,y*.89,z-18]];
      }),(_,j)=>j===0?"iv":s>0?"pink":"lil",1.4)),
      "s foam 3 -20,2,44 -20,3,56 -14,4,64 0,4,69 14,4,64 20,3,56 20,2,45"].join(";"),
    front: "",
  },
  185: { // 峠の大岩まる竜
    title: "峠の石ベンチ",
    story: "歩き疲れた足音が近づくと、丸い背を長い一枚岩に伸ばす。荷を降ろした旅人が並んで座ると、鼻先だけが得意げに動く。",
    flavor: "峠の腰掛けがくしゃみした。旅人の足がそろって宙に浮いた。",
    body: [0,5,27],
    gearScale: 1.1,
    back: `b 0 -13 9 38 14 6 2 ash;b 0 -14 18 34 12 5 2 slate;b 0 -21 29 37 6 9 2 slate;
      e -29 -13 8 6 10 7 steel;e 29 -13 8 6 10 7 steel;s moss 2 -33,-12,21 -17,-13,24 0,-13,22 17,-13,24 33,-12,21`,
    front: `b 0 2 16 34 3 5 1 ash;e -27 3 10 5 2 4 steel;e 27 3 10 5 2 4 steel;s moss 1.25 -26,3,21 -12,3,23 0,3,22 12,3,23 26,3,21`,
  },
  186: { // 蔵開きの鍵頭
    title: "宿の大親鍵",
    story: "宿ごとに違う鍵山を一本の親鍵にそろえた。金色の軸を肩で回せば、長く閉まっていた蔵の扉まで軽くなる。",
    flavor: "最後のひと山を選ぶときだけ、鍵屋はそっと耳を澄ませる。",
    body: [-33,5,17],
    gearScale: 1,
    battleTurn: 113,
    voxelBounds: {radius:86,height:104},
    omitBodyParts: ['e deep','f fierce','e iv','e plum','l deep','r steel','l gold','r gold'],
    back: [
      'r -34 0 41 27 5 y gold;r -34 0 41 22 2.4 y sun;r -34 -4 41 26 2 y deep',
      ...[-1,1].map(d=>`r ${-34+d*31} -2 53 10 3.6 y deep;r ${-34+d*31} -2 53 7 1.6 y gold`),
      'l -7 0 41 71 0 41 6 gold;l 6 5 42 60 5 42 1.6 sun;l 6 -5 42 60 -5 42 1.6 sun',
      ...[-5,3,43,67].map(x=>`r ${x} 0 41 6 2.4 x sun`),
      'e -1 0 41 6 10 11 deep;e -1 9 41 4 2 5 gold;e -1 10 41 3 2 3 sea',
      'p gold 0 4 39,40 65,40 65,12 61,9 56,9 56,21 51,21 51,15 45,15 45,27 39,27',
      'l 41 0 32 63 0 32 4.5 sun;l 46 4 26 60 4 26 1.2 tea;l 46 -4 26 60 -4 26 1.2 tea;l 72 0 41 76 0 41 4 sun',
      's deep 5 -37,0,25 -48,-10,22 -63,-12,20 -74,-10,27 -77,-7,34;e -77 -8 35 5 5 7 iv',
      'e -33 8 27 12 13 15 slate;e -33 17 26 9 5 11 iv',
      ...[-1,1].map(d=>`e ${-33+9*d} 13 17 6 8 5 deep;e ${-33+10*d} 8 55 5 5 6 deep;e ${-33+10*d} 12 55 3 2 4 plum`),
      'e -33 9 43 14 13 14 iv;e -33 21 40 8 8 6 iv;e -33 28 42 3 2 2 deep;e -33 6 49 14 10 10 slate',
      'l -25 13 31 -9 9 40 4 slate;e -9 9 40 5 5 5 deep;l -42 12 31 -46 12 22 4 slate;e -46 12 22 5 5 5 deep',
    ].join(';'),
    front: "f -33 44 6 fierce",
  },
  187: { // 宿紋の長ひげ竜
    title: "金印",
    story: "輪を描く竜の背が金のつまみになった。ひげが紙の端をそろえ、宿の印をまっすぐ押す。",
    flavor: "帳場の隅で、次のお客を待つ金のうろこが光る。",
    body: [0,20,42],
    gearScale: 1.28,
    retainWholeBody: true,
    battleTurn: 103,
    back: [motifShell([[2,0],[2,29],[6,30],[8,28],[18,28],[21,30],[24,24],[25,0]].map(([z,r])=>[z,r,r*.84]),j=>j===2?"tea":j===4?"sun":"gold",32,.28),
      motifSkin(Array.from({length:31},(_,i)=>{
        const a=i*Math.PI/30,r=8+2*Math.sin(i*2);
        return Array.from({length:13},(_,j)=>{
          const t=j*Math.PI/6;
          return [(17+r*Math.cos(t))*Math.cos(a),-4+r*Math.sin(t),24+(24+r*Math.cos(t))*Math.sin(a)];
        });
      }),(i,j)=>i%4===0?"tan":j%3?"gold":"sun"),
      ...[-1,1].map(s=>`s tea 1.2 ${s*3},24,10 ${s*19},24,10 ${s*19},24,16 ${s*12},24,16 ${s*12},24,13`)].join(";"),
    front: "",
  },
  188: { // 千里越えの瓦将
    title: "石段",
    story: "瓦の足跡が、低い道から高い峠へ一段ずつ大きな石段になる。左右の手すりにつかまれば、ぬかるみの谷でも旅人はまっすぐ上まで登れる。",
    flavor: "最後の一段だけ、雨上がりの空を映して青く光った。",
    body: [0,-10,35],
    gearScale: 0.85,
    battleTurn: 105,
    voxelBounds: {radius:78,height:124},
    back: [
      ...Array.from({length:4},(_,row)=>{
        const far=37-row*14, z=5+row*8;
        const joints=[-40,-23+row%2*8,-4+row%2*8,15+row%2*8].filter(y=>y<far).concat(far);
        return [-1,1].flatMap(d=>joints.slice(1).map((end,j)=>
          `b ${d*33} ${(joints[j]+end)/2} ${z} 5 ${(end-joints[j])/2-.35} 4 1.2 ${(row+j)%2?'slate':'deep'}`
        )).join(';');
      }),
      ...Array.from({length:4},(_,row)=>{
        const seams=row%2 ? [-29,-13,10,29] : [-29,-21,0,19,29];
        return seams.slice(1).map((end,j)=>
          `b ${(seams[j]+end)/2} -35 ${5+row*8} ${(end-seams[j])/2-.3} 5 4 1.2 ${(row+j)%3?'slate':'deep'}`
        ).join(';');
      }),
      ...Array.from({length:5},(_,i)=>{
        const y=44-14*i, z=5+i*8;
        const seams=i%2 ? [-34,-16,8,34] : [-34,-25,-2,21,34];
        return [
          `b 0 ${y} ${z-2} 34 7.5 3 1 deep`,
          ...seams.slice(1).map((end,j)=>`b ${(seams[j]+end)/2} ${y} ${z+1} ${(end-seams[j])/2-.35} 7.5 3 1.3 ${i===0?'sky':(i+j)%3?'steel':'slate'}`),
          ...[-1,1].map(d=>`b ${d*34} ${y} ${z} 5 7.5 5 1.6 slate`),
        ].join(';');
      }),
      'b 0 -28 36 38 12 5 2 slate;b 0 -28 40 37 12 1 1 steel',
      ...[-1,1].flatMap(d=>{
        const x=d*34;
        return [
          ...[0,2,4].map(i=>{
            const y=44-i*14,z=9+i*8;
            return `t ${x} ${y} ${z-1} 6 5 3 1 steel;l ${x} ${y} ${z} ${x} ${y} ${z+19} 2.7 wood;t ${x} ${y} ${z+17} 3 4 4 1 gold;e ${x} ${y} ${z+21} 3 3 4 deep`;
          }),
          ...[7,15].map(h=>`l ${x} 47 ${7+h} ${x} -19 ${45+h} ${h===7?1.5:2.6} clay`),
          ...[-32,-18].map(y=>`t ${d*25} ${y} 40 6 6 4 1 steel;l ${d*25} ${y} 45 ${d*25} ${y} 77 3.8 wood;t ${d*25} ${y} 70 4 5 5 1 clay`),
          `l ${x} -19 60 ${d*25} -19 60 2.6 clay;l ${x} -19 52 ${d*25} -19 52 1.5 clay`,
          `l ${d*25} -39 77 ${d*25} -9 77 4 wood`,
        ];
      }),
      'l -32 -18 75 32 -18 75 4 clay;l -32 -32 75 32 -32 75 4 clay',
      ...Array.from({length:15},(_,i)=>{
        const x=(i-7)*5, lift=Math.max(0,Math.abs(x)-24)*.52;
        return [-1,1].map(d=>`s slate 3.3 ${x},${-25+d*22},${79+lift} ${x},${-25+d*13},${81+lift} ${x},-25,${90+lift*.5};e ${x} ${-25+d*22} ${79+lift} 2.5 3.7 2.5 steel`).join(';');
      }),
      's sky 3.6 -38,-25,99 -29,-25,94 29,-25,94 38,-25,99',
    ].join(';'),
    front: "",
  },
  189: { // 街道一の早駕籠
    title: "人力車",
    story: "駕籠の棒を下ろして引き手にし、大きな二輪で客席を支える。幌を張れば雨の日も走れる。",
    flavor: "車輪のすき間に、次の町が見え隠れする。",
    body: [18,0,27],
    gearScale: 1.19,
    voxelBounds: {radius: 76, height: 100},
    back: [motifSkin([[-27,53],[-21,26],[-16,21],[15,21],[21,10],[29,9]].map(([x,z])=>[[-18,5],[-15,1],[0,0],[15,1],[18,5]].map(([y,h])=>[x,y,z+h])),"berry",2),
      motifSkin([[-26,26],[-32,48],[-29,59],[-17,66],[2,66],[10,65]].map(([x,z])=>Array.from({length:13},(_,i)=>[x,(i-6)*3.6,z-i%2-7*((i-6)/6)**2])),(j,i)=>i%3?"ink":"slate"),
      "l -5 -27 20 -5 27 20 2.8 wood",...[-1,1].flatMap(s=>[
        `r -5 ${s*24} 21 19 2 y ink`,
        `s wood 2 -23,${s*16},27 0,${s*16},18 40,${s*14},9 55,${s*14},11;s gold 1.4 -24,${s*18},46 9,${s*18},25 15,${s*18},58`,
        ...Array.from({length:12},(_,i)=>`l -5 ${s*24} 21 ${-5+18*Math.cos(i*Math.PI/6)} ${s*24} ${21+18*Math.sin(i*Math.PI/6)} 1 tan`)])].join(";"),
    front: "",
  },
  190: { // 街道を照らす灯竜
    title: "探照灯",
    story: "銀の反射鏡を抱えた灯が首を振り、遠い曲がり角まで光を届ける。",
    flavor: "街道の石が一枚ずつ金色になると、宿はもうすぐだ。",
    body: [-16,20,8],
    faceSurface: "e 0 8 17 10 4 9 iv",
    gearScale: 1.25,
    back: [motifShell([[2,0],[2,24],[5,26],[8,21],[11,16],[15,12],[16,0]].map(([z,r])=>[z,r,r*.8]),j=>j===2?"gold":"slate"),
      "s deep 3 -28,0,48 -28,0,25 -16,0,16 16,0,16 28,0,25 28,0,48",
      motifSkin([[-27,0],[-24,12],[-15,20],[6,22],[12,25],[16,25],[16,22],[12,22],[2,16],[-3,0]].map(([y,r])=>Array.from({length:33},(_,i)=>[r*Math.cos(i*Math.PI/16),y,49+r*Math.sin(i*Math.PI/16)])),(j,i)=>j>=6?"steel":j===5?"gold":j===2&&i%2?"deep":"slate"),
      "e 0 7 49 17 12 17 sun;e 0 16 49 11 5 11 foam;l -32 0 49 -20 0 49 4 gold;l 20 0 49 32 0 49 4 gold",
      ...[-1,1].map(s=>`l ${s*8} 17 29 ${s*8} 17 69 1 deep;l -20 17 ${49+s*8} 20 17 ${49+s*8} 1 deep`)].join(";"),
    front: "",
  },
  191: { // 夢ごこちブランケット
    title: "寝袋",
    story: "寝袋の口を顔の周りで絞ると、ふっくらした縫い目に温かい空気がたまる。",
    flavor: "ジッパーを引く手まで眠り込んでしまった。",
    body: [0,19,44],
    gearScale: 1.14,
    faceSurface: "e 0 10 18 15 5 13 foam",
    battleTurn: 108,
    back: [
      motifSkin(Array.from({length:49},(_,j)=>{
        const t=j/48,z=2+t*79;
        return Array.from({length:41},(_,i)=>{
          const a=(i-20)*Math.PI/20,quilting=Math.abs(Math.sin(4*a+6*Math.PI*t)*Math.sin(4*a-6*Math.PI*t));
          const r=(18+6*Math.sin(t*2.7))*Math.sin(t*Math.PI)**.24*(.87+.19*quilting);
          return [r*Math.sin(a),r*.72*Math.cos(a)-6*t,z-4*Math.cos(a)*t];
        });
      }),(j,i)=>j<5?"deep":i===0||i===39?"ice":"sky"),
      motifSkin([[13,19,55],[15,21,55],[19,20,55],[22,14,53],[24,8,49],[23,4,44]].map(([r,y,z])=>
        Array.from({length:41},(_,i)=>[r*Math.sin(i*Math.PI/20),y+3*Math.cos(i*Math.PI/20),z+r*Math.cos(i*Math.PI/20)])),j=>j<3?"foam":"lil"),
      ...[-1,1].map(s=>motifSkin([[0,15,20,2],[0,20,33,7],[6,24,41,12],[16,19,45,9],[23,12,50,0]].map(([x,y,z,w])=>
        [[s*x,y,z],[s*(x+w*.4),y+4,z-5],[s*(x+w),y,z-10],[s*(x+w*.4),y-3,z-6],[s*x,y,z]]),(_,i)=>i===0?"foam":"lil")),
      "s deep 1.8 0,12,5 0,17,20 0,21,33;r 0 24 29 4 1.5 y gold"
    ].join(";"),
    front: "",
  },
  192: { // 雲まくら大福竜
    title: "抱き枕",
    story: "長い雲を眠り猫の形に縫い、眠る人の背中に沿う抱き枕になる。",
    flavor: "目を覚ますと、昨日より少しだけ空に近かった。",
    body: [0,9,10],
    gearScale: 1.26,
    faceSurface: "e 0 4 15 13 3 8 pink",
    battleTurn: 106,
    back: [
      motifSkin([[-49,0,25,0,0],[-46,1,26,11,10],[-39,0,26,17,17],[-31,-3,24,17,17],[-26,-5,22,13,11],[-22,-6,22,16,14],[-15,-7,21,17,15],[0,-8,20,19,16],[18,-6,20,17,13],[25,-4,21,15,11],[32,0,21,17,17],[40,3,21,15,16],[46,4,19,9,10],[48,4,18,0,0]].map(([x,y,z,w,h])=>
        Array.from({length:33},(_,i)=>{
          const a=i*Math.PI/16,k=1+.045*Math.cos(6*a+x*.07);
          return [x,y+w*k*Math.cos(a),z+h*k*Math.sin(a)];
        })),(j,i)=>j===4||i===8?"pink":i>16?"ice":"foam"),
      ...[-41,-29].map(x=>motifShell([[37,6,6,x,1],[40,5,4,x,2],[49,0,0,x+(x+35)*.6,4]],(j,i)=>i<5?"pink":"foam")),
      "s deep 1 -44,14,27 -41,17,25 -38,17,27;s deep 1 -33,17,27 -30,16,25 -27,13,27;s gum 1.3 -36,18,23 -34,18,23",
      motifSkin([[37,11,16,5],[44,14,14,7],[48,19,16,7],[47,25,21,6],[41,29,26,6],[34,29,27,5],[29,26,24,4],[29,23,20,2],[30,22,19,0]].map(([x,y,z,r],i)=>Array.from({length:17},(_,j)=>{
        const a=j*Math.PI/8;
        return [x+r*Math.sin(a)*Math.sin(i*.65),y+r*Math.cos(a),z+r*Math.sin(a)*Math.cos(i*.65)];
      })),j=>j%3?"ice":"lil")
    ].join(";"),
    front: "",
  },
  193: { // 千軒渡りの影宿主
    title: "月影テント",
    story: "地面に伸ばした紫の影を持ち上げ、旅人が横になれる三角の天幕を張る。月明かりが差すほうへ入口を開けて待っている。",
    flavor: "夜明けの旅人が振り返ると、宿はもう足元の影に畳まれていた。",
    body: [5,18,0],
    faceSurface: "b -5 6 27 10 4 9 2 iv",
    gearScale: 1.19,
    battleTurn: 121,
    back: `b 0 0 3 35 27 2 1 deep;
      tri plum 1.35 -35,-28,4 -35,28,4 0,-28,54;tri plum 1.35 0,-28,54 -35,28,4 0,28,54;
      tri deep 1.35 35,-28,4 35,28,4 0,-28,54;tri deep 1.35 0,-28,54 35,28,4 0,28,54;
      b 0 11 8 18 7 2 1 iv;l 0 0 54 0 0 58 2 lil`,
    front: "l -35 28 4 0 28 54 2 lil;l 0 28 54 35 28 4 2 lil;l -35 -28 4 0 -28 54 2 lil;l 0 -28 54 35 -28 4 2 lil",
  },
  194: { // 大鈴のたま竜
    title: "釣り鐘",
    story: "吊り環の下で裾を広げた鐘が、赤い舌を揺らす。ひとたび鳴れば峠を越えて響きが届く。",
    flavor: "夕暮れの一打ちは、宿の湯気より早く谷へ降りた。",
    body: [0,20,22],
    gearScale: 1.21,
    faceSurface: "e 1 9 32 13 6 11 iv;k 8 7 41 3 4 6 sky",
    battleTurn: 113,
    voxelBounds: {radius: 75, height: 108},
    back: [motifShell([[65,0],[64,10],[60,16],[54,19],[43,20],[29,23],[20,29],[17,34],[13,36],[11,33],[14,29],[22,24],[38,18],[56,12],[57,0]].map(([z,r])=>[z,r,r]),(j,i)=>j>=9?"tea":j===3||j===7?"tan":i%7?"gold":"sun",32),
      "r 0 0 72 9 2.5 y gold;l 0 0 40 0 0 8 2.5 wood;e 0 0 8 7 7 7 red;r 0 0 26 25 1 z tan;r 0 0 30 23 1 z tan"].join(";"),
    front: "",
  },
  195: { // 山脈の源泉竜
    battleTurn:107,
    title:"段々の温泉",
    story:"白い首の泉孔から湧いた湯は、乳白の石灰華を一段ずつ育て、谷いっぱいの浅い湯棚へ広がる。丸いくぼみごとに温度が変わるので、遠くの客も好きな湯加減の棚に降りていける。",
    flavor:"朝日が一番上の湯だまりに触れると、下の百の湯だまりまで同じ空の色になる。",
    gearScale:0.85,
    voxelBounds:{radius:76,height:122},
    body: [-18,25,11],
    omitBodyParts:['b slate','t sky','t sea','e iv','e ice','l ice','e foam','e ash','f fierce'],
    back:[
      ...[
        [15,[[-46,-26],[4,-43],[46,-27],[57,3],[49,25],[37,34],[29,48],[9,52],[-8,48],[-27,52],[-48,40],[-53,18],[-61,8]]],
        [32,[[-46,-29],[-14,-44],[21,-44],[46,-27],[53,-8],[45,12],[29,22],[13,17],[1,7],[-13,12],[-36,10],[-53,-4]]],
        [49,[[-31,-34],[-9,-49],[26,-39],[38,-25],[29,-9],[11,-5],[-5,-10],[-27,-6],[-39,-16]]],
      ].flatMap(([z,points],i)=>{
        const outline=(factor)=>points.map(([x,y])=>`${x*factor},${y*factor-i*13*(1-factor)}`).join(' ');
        return [
          `h ${i?'iv':'slate'} ${z-9} 6 ${outline(.95)}`,
          `h foam ${z-4} 3.6 ${outline(1)}`,
          `h sea ${z} 1 ${outline(.87)}`,
          ...points.map(([x,y],j)=>{
            const [u,v]=points[(j+1)%points.length];
            return `l ${x} ${y} ${z} ${u} ${v} ${z} 2.3 iv`;
          }),
        ];
      }),
      'v 0 -38 62 21 15 28 moss;v -24 -30 52 16 14 22 moss;v 25 -31 51 18 14 24 moss',
      'v 0 -38 82 8 6 10 sea;v -24 -30 69 6 5 7 sea;v 25 -31 69 7 6 8 sea',
      ...[[-18,-7,49],[28,21,32]].flatMap(([x,y,z])=>[-3,0,3].map(dx=>
        `s ${dx?'sky':'ice'} 2 ${x+dx},${y-5},${z} ${x+dx},${y+3},${z+1} ${x+dx},${y+6},${z-15} ${x+dx},${y+9},${z-16}`)),
      's sea 8 19,37,15 7,42,19 -6,40,20 -19,33,23 -23,29,33 -22,31,44 -20,34,52;s iv 5 7,47,17 -6,46,18 -19,40,21 -23,36,32 -22,38,44 -20,39,50',
      's foam 3 13,-16,50 17,-12,59 12,-18,69 17,-13,78;s foam 2.5 24,-16,50 28,-12,59 24,-17,67;s foam 2.2 4,-16,50 7,-12,57 4,-16,63',
      'l 33 4 30 33 4 54 2.6 wood;b 33 4 55 14 2.5 11 2 tea;l 19 4 66 47 4 66 2 wood',
      's iv 1.4 24,7,53 26,7,50 33,7,49 40,7,50 42,7,53',
      ...[27,33,39].map(x=>`s iv 1.2 ${x},7,54 ${x-1},7,57 ${x+1},7,60 ${x},7,63`),
      'v 11 37 25 4 3 5 gold;v 1 36 27 4 3 6 gold;v -10 33 28 4 3 6 gold;s deep 3 16,35,19 6,38,25 -6,36,26 -17,29,29 -20,22,35 -19,25,48;s ice 1.5 -30,33,16 -27,39,16 -20,41,16 -11,40,16 -7,37,16;s ice 1 19,31,16 24,34,16 32,34,16 36,31,16',
      ...[[-47,23,15],[41,24,15],[5,48,15],[-36,4,32],[35,6,32],[-24,-11,49]].map(([x,y,z])=>
        `e ${x} ${y} ${z} 8 6 6 slate;e ${x-6} ${y+2} ${z} 5 5 4 steel;e ${x+7} ${y-2} ${z} 5 6 4 ash`),
    ].join(';'),
    front:'',
    fixedFront:[
      'e -17 29 41 12 10 7 sea;e -17 32 48 14 11 11 iv;e -17 40 45 9 8 6 foam',
      ...[-1,1].map(d=>`s gold 2 ${-17+d*7},29,55 ${-17+d*11},25,63 ${-17+d*11},21,69;l ${-17+d*11} 25 63 ${-17+d*16} 25 65 1.6 gold;l ${-17+d*10} 31 51 ${-17+d*18} 24 55 3 sea;s ice 1.6 ${-17+d*7},43,45 ${-17+d*17},43,48 ${-17+d*21},41,53`),
      'b -17 34 58 8 5 2 2 foam;l -23 39 59 -11 39 59 1 sky',
      'f -17 49 5 fierce',
    ].join(';'),
  },
  196: { // 千曲がりの道案内竜
    title: "らせん階段",
    story: "竜が体を伸ばすと、足元から背中へ階段が巻き上がる。手すりをたどれば道案内の竜が待つ踊り場に着く。",
    flavor: "頂上の一段だけ、雲の上の宿へ続いていた。",
    body: [0,0,71],
    gearScale: 1.08,
    retainWholeBody: true,
    voxelBounds: {radius: 77, height: 148},
    battleTurn: 108,
    back: (()=>{
      const parts=["t 0 0 1 69 5 4 1 wood"],rail=[];
      const point=(i,r,z)=>[r*Math.cos(i*Math.PI/8+.56),r*Math.sin(i*Math.PI/8+.56),z];
      for(let i=0;i<=20;i++){
        const z=3+i*3.3;
        rail.push(point(i,31,z+14));
        if(i%2===0)parts.push(`l ${point(i,31,z-1).join(" ")} ${point(i,31,z+14).join(" ")} 1.3 deep`);
        if(i===20)break;
        const edge=[point(i,3,z),point(i,33,z),point(i+.5,33,z),point(i+1,33,z),point(i+1,3,z)];
        parts.push(`h ${i%2?"tan":"tea"} ${z} 1.25 ${edge.map(([x,y])=>[x,y]).join(" ")}`,
          `s wood 1.25 ${point(i+1,3,z+1.5)} ${point(i+1,33,z+1.5)}`);
      }
      parts.push("s wood 1.55 "+rail.join(" "),"t 0 0 66 3 15 18 1 tea");
      return parts.join(";");
    })(),
    front: "",
  },
  197: { // 大伽藍の梁竜王
    title:"木組みの屋根",
    story:"胴の梁は雨の重みを読むたびに肋の筋交いを締め、百間続く屋根を四脚で持ち上げる。片足を踏み替えるだけで歪んだ柱まで戻るので、下では大勢の旅人が眠ったまま朝を待てる。",
    flavor:"強い雨音が梁を走ると、木の竜は一度だけ肩を上げて屋根を静かに戻した。",
    gearScale:1.34,
    body:[10,7,36],
    back:`l -30 -23 4 -30 -23 39 4.5 wood;l 30 -23 4 30 -23 39 4.5 wood;l -30 23 4 -30 23 39 4.5 wood;l 30 23 4 30 23 39 4.5 wood;
      l -34 0 54 34 0 54 4 clay;
      tri clay 1.45 -40,-29,39 -40,29,39 0,-29,60;tri clay 1.45 0,-29,60 -40,29,39 0,29,60;
      tri clay 1.45 40,-29,39 40,29,39 0,-29,60;tri clay 1.45 0,-29,60 40,29,39 0,29,60;
      l -24 -30 47 -24 30 47 2 tan;l 24 -30 47 24 30 47 2 tan;l -40 -30 39 40 -30 39 2 wood;l -40 30 39 40 30 39 2 wood`,
    front:"l -40 29 39 0 29 60 2.2 clay;l 0 29 60 40 29 39 2.2 clay;e -20 25 45 2.5 2 2.5 sky;e 20 25 45 2.5 2 2.5 sky",
  },
  198: { // 満腹おこげ茶釜
    title: "羽釜",
    story: "お腹の鍔でかまどに腰掛け、ふっくら炊けた米にしゃもじを差す。湯気が細くなったら食べごろだ。",
    flavor: "鍔に落ちた米粒を、釜のしっぽがひとつずつ数えていた。",
    body: [0,31,15],
    gearScale: 1.24,
    voxelBounds: {radius: 74, height: 108},
    faceSurface: "e 0 8 22 12 6 10 iv",
    battleTurn: 103,
    back: [motifShell([[2,0],[3,10],[8,19],[17,24],[25,26],[26,37],[29,37],[30,26],[40,28],[42,30],[44,29],[44,0]].map(([z,r])=>[z,r,r]),j=>j===5||j===9?"steel":"deep",32),
      motifSkin(Array.from({length:13},(_,i)=>{
        const t=i*Math.PI/24;
        return Array.from({length:49},(_,j)=>{
          const a=j*Math.PI/24,r=26*Math.cos(t),k=Math.cos(a*11+3*i)*Math.cos(4*i)*1.7;
          return [r*Math.sin(a),r*Math.cos(a),43+13*Math.sin(t)+k];
        });
      }),(i,j)=>(i*5+j*11)%7?"foam":"iv"),
      motifSkin([[48,12,6,2],[51,13,10,3],[58,16,11,3],[64,19,8,2.5],[68,21,3,2],[78,27,3,2],[82,29,4,2],[84,30,0,0]].map(([z,x,w,d])=>
        Array.from({length:17},(_,i)=>{
          const a=i*Math.PI/8;
          return [x+w*Math.sin(a),-8+d*Math.cos(a)+w*.27*Math.sin(a)**2,z-.45*w*Math.sin(a)];
        })),(_,i)=>i>8?"wood":"tan"),
      ...[-1,1].map(s=>motifSkin(Array.from({length:12},(_,i)=>{
        const t=i/11,x=-10+s*8+4*Math.sin(7*t),w=3*Math.sin(Math.PI*t);
        return [[x-w,0,51+t*26],[x,2,51+t*26],[x+w,1,51+t*26]];
      }),"ice"))].join(";"),
    front: "",
  },
  199: { // 月夜のベル車掌
    title: "寝台列車",
    story: "三日月を大きな寝台の窓にした車両が、夜の線路を静かに走る。下の台車がレールを刻み、赤帽の車掌は先頭で小さなベルを鳴らして眠りを守る。",
    flavor: "最終便の窓には、朝まで消えない星が一つ映っていた。",
    voxelBounds:{radius:96,height:120},
    body: [-50,5,27],
    gearScale:0.76,
    back:[
      ...[-1,1].flatMap(d=>[
        `l -86 ${d*24} 4 86 ${d*24} 4 2 steel`,
        ...[-48,-26,34,56].map(x=>`e ${x} ${d*24} 15 11 4 11 deep;r ${x} ${d*27} 15 8 1.8 y steel;e ${x} ${d*29} 15 4 2 4 gold`),
        ...[-37,45].map(x=>`l ${x-11} ${d*30} 15 ${x+11} ${d*30} 15 1.8 tea`),
        `l -65 ${d*29} 26 63 ${d*29} 26 2 gold;l -64 ${d*27} 34 62 ${d*27} 34 2 sun`,
      ]),
      ...Array.from({length:9},(_,i)=>`l ${i*20-80} -32 2 ${i*20-80} 32 2 2 wood`),
      'b 0 0 22 68 27 4 3 deep;b -3 0 30 71 29 5 4 plum;b -73 0 26 4 29 3 3 gold',
      'b -43 0 50 7 28 20 5 plum;b -32 0 61 6 26 16 5 deep',
      ...[-1,1].flatMap(d=>[
        `l -53 ${d*24} 34 -53 ${d*24} 77 2.5 gold;t -61 ${d*24} 53 13 9 4 .94 plum;r -61 ${d*24} 53 9 1.7 z gold;e -61 ${d*24} 50 3 3 4 gold`,
        `e -71 ${d*23} 34 5 5 5 gold;e -75 ${d*23} 34 3 4 4 iv`,
        `b -33 ${d*27} 53 17 3 19 4 plum;r -33 ${d*31} 54 15 2 y gold;e -33 ${d*31} 54 10 1.5 10 sun;e ${-33+5*d} ${d*32} 56 8 1.4 9 plum`,
        `l -12 ${d*26} 35 60 ${d*26} 35 2 gold;l -12 ${d*26} 36 -12 ${d*26} 45 2 gold;l -12 ${d*26} 45 60 ${d*26} 45 2 gold`,
        `l 60 ${d*25} 33 60 ${d*25} 60 3 plum;e 60 ${d*25} 61 4 4 5 gold`,
      ]),
      ...Array.from({length:17},(_,i)=>{
        const y=(i-8)*4, z=89-y*y/75;
        return `l -67 ${y} ${z} -16 ${y} ${z} 3 ${i%4===0?'lil':'plum'};l -68 ${y} ${z-2} -68 ${y} ${z+1} 2.7 gold`;
      }),
      'e -33 0 70 14 26 18 plum;e -20 0 69 3 19 14 lil;e -18 0 69 2 16 11 deep;l -16 0 59 -16 0 79 1.4 gold;l -16 -16 69 -16 16 69 1.4 gold',
      'l -61 -25 78 -61 25 78 2.5 gold;l -61 -24 65 -61 -24 78 2 gold;l -61 24 65 -61 24 78 2 gold',
      ...[-1,1].map(d=>`l -67 ${d*32} 75 -16 ${d*32} 75 2 gold;e 66 ${d*20} 32 3 4 4 gold;e 68 ${d*20} 32 2 3 3 berry`),
      'b 18 0 38 42 24 5 4 iv;b 60 0 47 5 26 15 5 plum;e 60 0 59 5 25 9 plum',
      'b 43 0 49 12 20 7 6 foam;e 44 0 53 11 18 5 iv;b 3 0 46 26 23 7 6 berry;b 25 0 48 5 24 7 4 iv',
      ...[-15,-5,5,15].map(y=>`l -16 ${y} 52 19 ${y} 52 3.8 pink`),
    ].join(';'),
    front:"r 65 0 48 12 1.6 x gold;e 66 0 48 1.5 8 8 sun;e 67 4 50 1.5 7 7 plum",
  },
  200: { // 天路を束ねる巻雲王
    title:"雲の乗換駅",
    story:"三つの雲のホームに敷いた線路を、枝角の信号で別々に切り替える。低い通勤雲、中継の客雲、夜行の大雲は、屋根の下でぶつからず行き先だけを替えて終点へ滑る。",
    flavor:"朝焼けの一番上を走る雲だけが、王のアナウンスに少し遅れて「終点です」と返した。",
    gearScale:0.95,
    voxelBounds: {radius: 74, height: 100},
    body: [-5,36,24],
    faceSurface: "e -4 6 16 7 4 6 iv",
    back:`e 0 0 9 52 40 7 foam;e -39 8 14 17 20 8 ice;e 39 8 14 17 20 8 ice;e -26 -24 14 20 14 8 sky;e 26 -24 14 20 14 8 sky;
      b 0 0 21 47 35 4 1 sky;b 0 0 25 43 31 2 1 ice;
      l -24 -38 29 -24 36 29 1.7 slate;l -14 -38 29 -14 36 29 1.7 slate;l -5 -38 29 -5 36 29 1.7 slate;
      l 5 -38 29 5 36 29 1.7 slate;l 14 -38 29 14 36 29 1.7 slate;l 24 -38 29 24 36 29 1.7 slate;
      l -31 -29 27 31 -29 27 1.3 wood;l -31 -14 27 31 -14 27 1.3 wood;l -31 1 27 31 1 27 1.3 wood;l -31 16 27 31 16 27 1.3 wood;l -31 31 27 31 31 27 1.3 wood;
      l -35 -25 25 -35 -25 55 2.1 plum;l 35 -25 25 35 -25 55 2.1 plum;l -35 25 25 -35 25 55 2.1 plum;l 35 25 25 35 25 55 2.1 plum;
      b 0 0 57 49 38 5 1 plum;b 0 0 62 44 33 2 1 ice`,
    front:`r 0 39 57 8 1.8 y gold;e 0 40 57 5 2 5 ice;s plum 1.2 0,42,57 0,42,62;
      e -19 29 35 3 2 3 gold;e 0 29 35 3 2 3 gold;e 19 29 35 3 2 3 gold;
      s foam 1.5 -47,5,18 -42,9,23 -35,6,24;s foam 1.5 47,5,18 42,9,23 35,6,24`,
  },
};

"use strict";

const SuperMotifModels = (() => {
  // 第3形態の顔は+Yを向く。移動・放水・照射の前後があるものも、この軸を前とする。
  // 元レシピで横（X）へ描かれていた機体だけを、顔を先頭に置いたまま正面軸へ回す。
  // 形に前後がない道具、左右対称の翼、建物はここに入れない。
  const forwardProfiles = {
    // 車両の鼻、放水口、発射口、照射面が旧レシピのどちらのX端にあったかで符号を決める。
    4: "cw", 10: "cw", 19: "ccw", 45: "ccw", 46: "ccw", 49: "ccw", 53: "cw", 58: "ccw",
    67: "ccw", 69: "ccw", 96: "ccw", 99: "ccw", 128: "cw", 130: "ccw",
    189: "ccw", 199: "cw",
  };
  // すでに+Yへ造形されている車体、照射面、観察レンズも、戦場では前方が敵へ向く角度を使う。
  const battleDirectionalIds = new Set([
    4,10,11,19,24,37,45,46,49,53,58,64,67,69,90,96,99,
    108,120,122,127,128,130,132,134,139,142,146,147,156,171,173,181,189,190,199,
  ]);
  // 正面軸へ回した結果、図鑑の斜め視点で第3形態より細く見える機体は道具側だけを補う。
  const forwardScale = {10:1.12,19:1.06,46:1.06,67:1.04,69:1.40};
  // 先頭へ回した胴が荷物や車体の内側に入らないよう、前方へ逃がす。
  // #10 の顔は機関車の先頭窓の中央へ置き、側面の台車に食い込ませない。
  const forwardBodyOffsets = {10:[-6,12,5]};

  function turnPoint(x, y, turn) {
    return turn === "ccw" ? [-y,x] : [y,-x];
  }

  function turnShape(shape, turn) {
    const [op,...source] = shape.split(" ");
    const material = source.pop();
    const result = (type, ...args) => [type,...args,material].join(" ");
    if (op === "b" || op === "e" || op === "v") {
      const [x,y,z,rx,ry,rz,...rest] = source.map(Number);
      const [nextX,nextY] = turnPoint(x,y,turn);
      return result(op,nextX,nextY,z,ry,rx,rz,...rest);
    }
    if (op === "l") {
      const [x,y,z,endX,endY,endZ,radius] = source.map(Number);
      const [nextX,nextY] = turnPoint(x,y,turn);
      const [nextEndX,nextEndY] = turnPoint(endX,endY,turn);
      return result(op,nextX,nextY,z,nextEndX,nextEndY,endZ,radius);
    }
    if (op === "r") {
      const [x,y,z,radius,tube,plane] = source;
      const [nextX,nextY] = turnPoint(Number(x),Number(y),turn);
      const nextPlane = plane === "x" ? "y" : plane === "y" ? "x" : plane;
      return result(op,nextX,nextY,z,radius,tube,nextPlane);
    }
    if (op === "t") {
      const [x,y,base,height,lower,upper,depth] = source.map(Number);
      const [nextX,nextY] = turnPoint(x,y,turn);
      // taper の半径はX方向で、Y方向は半径×depth。90度回した後も断面を保つ。
      return result(op,nextX,nextY,base,height,lower*depth,upper*depth,1/depth);
    }
    if (op === "k") {
      const [x,y,z,rx,ry,rz] = source.map(Number);
      return [-x,x].map(centerX => {
        const [nextX,nextY] = turnPoint(centerX,y,turn);
        return result("e",nextX,nextY,z,ry,rx,rz);
      });
    }
    if (op === "a") {
      const [x,y,z,endX,endY,endZ,radius] = source.map(Number);
      return [-1,1].map(side => {
        const [nextX,nextY] = turnPoint(side*x,y,turn);
        const [nextEndX,nextEndY] = turnPoint(side*endX,endY,turn);
        return result("l",nextX,nextY,z,nextEndX,nextEndY,endZ,radius);
      });
    }
    // 前後を持つ付加物に表情は置かない。想定外の記法は壊さず残して検査で拾う。
    return result(op,...source);
  }

  function turnShapes(shapes, turn) {
    return shapes.flatMap(shape => turnShape(shape,turn));
  }

  function turnedAnchor(anchor, turn, offset = [0,0,0]) {
    const [x,y,z] = anchor;
    const [nextX,nextY] = turnPoint(x,y,turn);
    return [nextX+offset[0],nextY+offset[1],z+offset[2]];
  }

  function bodyAnchor(unitId) {
    const design = SuperMotifDesigns[unitId];
    const turn = forwardProfiles[unitId];
    return turn ? turnedAnchor(design.body,turn,forwardBodyOffsets[unitId]) : [...design.body];
  }

  // 多角形の面をボクセル幅の帯に切り、既存の断面レンダラーに渡す。
  function polygon(plane, color, offset, thickness, vertices) {
    const rows = vertices.map(point => point[1]);
    const low = Math.min(...rows), high = Math.max(...rows);
    const outlines = [];
    for (let row = Math.ceil(low); row <= high; row++) {
      const sample = Math.min(Math.max(row, low + .0001), high - .0001);
      const cuts = [];
      vertices.forEach(([x, y], i) => {
        const [nextX, nextY] = vertices[(i + 1) % vertices.length];
        if ((y > sample) !== (nextY > sample)) cuts.push(x + (nextX - x) * (sample - y) / (nextY - y));
      });
      cuts.sort((a, b) => a - b);
      for (let i = 0; i + 1 < cuts.length; i += 2) {
        const x = ((cuts[i] + cuts[i+1]) / 2).toFixed(3);
        const width = Math.max(.5, (cuts[i+1] - cuts[i]) / 2).toFixed(3);
        outlines.push(plane === "p"
          ? `b ${x} ${offset} ${row} ${width} ${thickness} .55 0 ${color}`
          : `b ${x} ${row} ${offset} ${width} .55 ${thickness} 0 ${color}`);
      }
    }
    return outlines;
  }

  function expand(recipe, scale) {
    return recipe.split(";").map(shape => shape.trim()).filter(Boolean).flatMap(shape => {
      const [op, color, ...args] = shape.split(/\s+/);
      if (op === "tri") {
        const [a,b,c] = args.slice(1).map(point => point.split(",").map(n => Number(n)*scale));
        const distance = (p,q) => Math.hypot(...p.map((n,i) => q[i]-n));
        const strips = Math.max(1,Math.ceil(Math.max(distance(a,c),distance(b,c))/1.6));
        const at = (p,k) => p.map((n,i) => (n+(c[i]-n)*k).toFixed(2)).join(" ");
        return Array.from({length:strips+1},(_,i) =>
          `l ${at(a,i/strips)} ${at(b,i/strips)} ${args[0]*scale} ${color}`);
      }
      if (op === "p" || op === "h") {
        const vertices = args.slice(2).map(pair => pair.split(",").map(n => Number(n)*scale));
        return polygon(op, color, args[0]*scale, args[1]*scale, vertices);
      }
      if (op === "s") {
        const points = args.slice(1).map(point => point.split(",").map(n => Number(n)*scale).join(" "));
        return points.slice(1).map((point, i) => `l ${points[i]} ${point} ${args[0]*scale} ${color}`);
      }
      return scale === 1 ? [shape] : EvolutionBodies.placeRecipe(shape,0,0,0,scale);
    });
  }

  // 胴の縦軸を横向きに寝かせる。表情は機体のこちら側に正立して残す。
  function horizontalBody(recipe, origin, anchor) {
    const [cx,cy,cz] = anchor;
    const local = EvolutionBodies.placeRecipe(recipe,...origin.map(n => -n));
    return local.flatMap(part => {
      const [op,...tokens] = part.split(" ");
      const material = tokens.pop();
      const shape = (type,...args) => [type,...args,material].join(" ");
      if (op === "f") {
        const [faceX,faceZ,gap] = tokens.map(Number);
        return [shape("f",cx-faceZ,cz+faceX,gap)];
      }
      const [x,y,z,a,b,c,extra] = tokens.map(Number);
      if (op === "l") return [shape(op,cx-z,cy+y,cz+x,cx-c,cy+b,cz+a,extra)];
      if (op === "r") {
        const plane = {x:"z",y:"y",z:"x"}[tokens[5]];
        return [shape(op,cx-z,cy+y,cz+x,a,b,plane)];
      }
      if (op === "t") {
        const result = [];
        // 既存レシピの円錐台は垂直専用。元の半径と長さを保つ横断面に置き換える。
        for (let u=Math.ceil(cx-z-a); u<=Math.floor(cx-z); u++) {
          const r = b+(c-b)*(cx-z-u)/a;
          result.push(shape("e",u,cy+y,cz+x,.6,r*extra,r));
        }
        return result;
      }
      const args = [cx-z,cy+y,cz+x,c,b,a];
      if (op === "b") args.push(extra);
      return [shape(op,...args)];
    });
  }

  function mountBody(design, mature, anchor = design.body) {
    const {origin} = mature.inheritedBody;
    let recipe = design.retainWholeBody ? mature.recipe : mature.inheritedBody.recipe;
    if (design.omitBodyParts) {
      recipe = recipe.split(";").filter(part => {
        const tokens = part.trim().split(/\s+/);
        return !design.omitBodyParts.includes(tokens[0]+" "+tokens.at(-1));
      }).join(";");
    }
    const offset = anchor.map((value, axis) => Math.round(value - origin[axis]));
    const body = design.horizontalBody ? horizontalBody(recipe,origin,anchor) : EvolutionBodies.placeRecipe(recipe,...offset);
    if (!design.fittings && !design.faceSurface && !design.bodyPigments) return body;
    return body.flatMap(part => {
      const tokens = part.split(" ");
      if (tokens[0] === "f" && design.faceSurface) {
        return [...EvolutionBodies.placeRecipe(design.faceSurface, ...anchor), part];
      }
      const key = tokens[0]+" "+tokens.at(-1);
      const pigment = design.bodyPigments?.[key];
      if (pigment) tokens[tokens.length-1] = pigment;
      const fitted = pigment ? tokens.join(" ") : part;
      const shift = design.fittings?.[key];
      return shift ? EvolutionBodies.placeRecipe(fitted, ...shift) : [fitted];
    });
  }

  function model(unit, mature) {
    const design = SuperMotifDesigns[unit.id];
    const turn = forwardProfiles[unit.id];
    const body = mountBody(design,mature,bodyAnchor(unit.id));
    // 表情は前面の窓・甲板をすべて積んだ後に刻む。先に刻むと後続の前面材が目と口を塗りつぶす。
    const bodyFace = body.filter(part => part.startsWith("f "));
    const bodySolid = body.filter(part => !part.startsWith("f "));
    const scale = (design.gearScale ?? 1) * (forwardScale[unit.id] ?? 1);
    const back = expand(design.back,scale), front = expand(design.front,scale);
    // 外装に直接描く顔も、継承した胴と同じく原寸で取り付ける。
    if (design.fixedFront) front.push(...expand(design.fixedFront,1));
    const sections = turn
      ? [...turnShapes(back,turn), ...bodySolid, ...turnShapes(front,turn), ...bodyFace]
      : [...back, ...bodySolid, ...front, ...bodyFace];
    // 断面用の作業領域だけを広げる。投影時の1ボクセルの大きさは第3形態と共通。
    const voxelBounds = design.voxelBounds ?? {radius:Math.max(72,Math.ceil(scale*54)),height:Math.max(100,Math.ceil(scale*76))};
    return {...unit, name:"スーパー"+mature.name, recipe:sections.join(";"), voxelBounds};
  }

  function teamHeading(cameraHeading, team) {
    return (cameraHeading + team * 180) % 360;
  }

  // 保存済みの造形レビュー画像と同じ角度で寸法と画像を照合する。
  function reviewAngle(unitId, alliedHeading) {
    if (battleDirectionalIds.has(unitId)) return (alliedHeading + 10 + 360) % 360;
    return (alliedHeading - (SuperMotifDesigns[unitId].battleTurn ?? 75) + 360) % 360;
  }

  return {model, teamHeading, reviewAngle, bodyAnchor, forwardProfiles, battleDirectionalIds};
})();

const chibaModels = [
  {"id":1,"key":1,"style":"stamp","type":["N"]},
  {"id":2,"key":2,"style":"petal","type":["N"]},
  {"id":3,"key":3,"style":"bolt","type":["N","M"]},
  {"id":4,"key":4,"style":"iron","type":["N","V"]},
  {"id":5,"key":5,"style":"stamp","type":["M"]},
  {"id":6,"key":6,"style":"stamp","type":["N","V"]},
  {"id":7,"key":7,"style":"spiral","type":["N","F"]},
  {"id":8,"key":8,"style":"bolt","type":["N"]},
  {"id":9,"key":9,"style":"strata","type":["N","D"]},
  {"id":10,"key":10,"style":"iron","type":["M"]},
  {"id":11,"key":11,"style":"bolt","type":["M","E"]},
  {"id":12,"key":12,"style":"spiral","type":["N"]},
  {"id":13,"key":13,"style":"petal","type":["N","Y"]},
  {"id":14,"key":14,"style":"echo","type":["M"]},
  {"id":15,"key":15,"style":"echo","type":["V"]},
  {"id":16,"key":16,"style":"petal","type":["R"]},
  {"id":17,"key":17,"style":"stamp","type":["M","K"]},
  {"id":18,"key":18,"style":"leaf","type":["W","D"]},
  {"id":19,"key":19,"style":"iron","type":["M","A"]},
  {"id":20,"key":20,"style":"spiral","type":["M","S"]},
  {"id":21,"key":21,"style":"radial","type":["F","R"]},
  {"id":22,"key":22,"style":"spiral","type":["F","N"]},
  {"id":23,"key":23,"style":"bolt","type":["F","V"]},
  {"id":24,"key":24,"style":"bolt","type":["F","E"]},
  {"id":25,"key":25,"style":"bolt","type":["F","P"]},
  {"id":26,"key":26,"style":"swell","type":["F","W"]},
  {"id":27,"key":27,"style":"radial","type":["F","H"]},
  {"id":28,"key":28,"style":"vent","type":["F","M"]},
  {"id":29,"key":29,"style":"petal","type":["F","V"]},
  {"id":30,"key":30,"style":"radial","type":["F","R"]},
  {"id":31,"key":31,"style":"bolt","type":["F"]},
  {"id":32,"key":32,"style":"spiral","type":["F","R"]},
  {"id":33,"key":33,"style":"spiral","type":["F","M"]},
  {"id":34,"key":34,"style":"iron","type":["M","E"]},
  {"id":35,"key":35,"style":"radial","type":["F","K"]},
  {"id":36,"key":36,"style":"leaf","type":["F","P"]},
  {"id":37,"key":37,"style":"iron","type":["F","D"]},
  {"id":38,"key":38,"style":"petal","type":["F","Y"]},
  {"id":39,"key":39,"style":"swell","type":["F","W"]},
  {"id":40,"key":40,"style":"echo","type":["F","M"]},
  {"id":41,"key":41,"style":"leaf","type":["W","R"]},
  {"id":42,"key":42,"style":"echo","type":["W"]},
  {"id":43,"key":43,"style":"iron","type":["W","M"]},
  {"id":44,"key":44,"style":"swell","type":["W"]},
  {"id":45,"key":45,"style":"iron","type":["W","M"]},
  {"id":46,"key":46,"style":"swell","type":["W","M"]},
  {"id":47,"key":47,"style":"petal","type":["W","V"]},
  {"id":48,"key":48,"style":"spiral","type":["W","D"]},
  {"id":49,"key":49,"style":"spiral","type":["W","K"]},
  {"id":50,"key":50,"style":"swell","type":["W","H"]},
  {"id":51,"key":51,"style":"swell","type":["W","R"]},
  {"id":52,"key":52,"style":"swell","type":["W","Y"]},
  {"id":53,"key":53,"style":"bolt","type":["W","V"]},
  {"id":54,"key":54,"style":"swell","type":["W","E"]},
  {"id":55,"key":55,"style":"radial","type":["W","L"]},
  {"id":56,"key":56,"style":"spiral","type":["W","S"]},
  {"id":57,"key":57,"style":"stamp","type":["W","P"]},
  {"id":58,"key":58,"style":"vent","type":["W","E"]},
  {"id":59,"key":59,"style":"vent","type":["W","R"]},
  {"id":60,"key":60,"style":"strata","type":["W","D"]},
  {"id":61,"key":61,"style":"petal","type":["G","D"]},
  {"id":62,"key":62,"style":"leaf","type":["G","R"]},
  {"id":63,"key":63,"style":"spiral","type":["W","G"]},
  {"id":64,"key":64,"style":"leaf","type":["G"]},
  {"id":65,"key":65,"style":"leaf","type":["G","V"]},
  {"id":66,"key":66,"style":"leaf","type":["B","G"]},
  {"id":67,"key":67,"style":"spiral","type":["G"]},
  {"id":68,"key":68,"style":"leaf","type":["G","R"]},
  {"id":69,"key":69,"style":"iron","type":["B","M"]},
  {"id":70,"key":70,"style":"leaf","type":["G","P"]},
  {"id":71,"key":71,"style":"echo","type":["B","V"]},
  {"id":72,"key":72,"style":"iron","type":["D","K"]},
  {"id":73,"key":73,"style":"strata","type":["G","K"]},
  {"id":74,"key":74,"style":"petal","type":["G","Y"]},
  {"id":75,"key":75,"style":"swell","type":["G","W"]},
  {"id":76,"key":76,"style":"swell","type":["G","S"]},
  {"id":77,"key":77,"style":"leaf","type":["G"]},
  {"id":78,"key":78,"style":"radial","type":["R","K"]},
  {"id":79,"key":79,"style":"petal","type":["B","V"]},
  {"id":80,"key":80,"style":"stamp","type":["G","D"]},
  {"id":81,"key":81,"style":"strata","type":["R"]},
  {"id":82,"key":82,"style":"strata","type":["R","D"]},
  {"id":83,"key":83,"style":"radial","type":["R"]},
  {"id":84,"key":84,"style":"spiral","type":["M","R"]},
  {"id":85,"key":85,"style":"iron","type":["M","K"]},
  {"id":86,"key":86,"style":"petal","type":["M","K"]},
  {"id":87,"key":87,"style":"iron","type":["R","D"]},
  {"id":88,"key":88,"style":"radial","type":["M"]},
  {"id":89,"key":89,"style":"stamp","type":["R","S"]},
  {"id":90,"key":90,"style":"iron","type":["D"]},
  {"id":91,"key":91,"style":"strata","type":["R","D"]},
  {"id":92,"key":92,"style":"spiral","type":["R"]},
  {"id":93,"key":93,"style":"iron","type":["D","K"]},
  {"id":94,"key":94,"style":"leaf","type":["M","R"]},
  {"id":95,"key":95,"style":"stamp","type":["M","K"]},
  {"id":96,"key":96,"style":"echo","type":["R","S"]},
  {"id":97,"key":97,"style":"petal","type":["R","Y"]},
  {"id":98,"key":98,"style":"iron","type":["M","D"]},
  {"id":99,"key":99,"style":"iron","type":["R","M"]},
  {"id":100,"key":100,"style":"strata","type":["D","M"]},
  {"id":101,"key":101,"style":"swell","type":["V"]},
  {"id":102,"key":102,"style":"leaf","type":["E","V"]},
  {"id":103,"key":103,"style":"spiral","type":["V","M"]},
  {"id":104,"key":104,"style":"stamp","type":["V"]},
  {"id":105,"key":105,"style":"bolt","type":["E","M"]},
  {"id":106,"key":106,"style":"spiral","type":["V"]},
  {"id":107,"key":107,"style":"spiral","type":["W","V"]},
  {"id":108,"key":108,"style":"swell","type":["V","E"]},
  {"id":109,"key":109,"style":"spiral","type":["E","R"]},
  {"id":110,"key":110,"style":"spiral","type":["E"]},
  {"id":111,"key":111,"style":"echo","type":["E","S"]},
  {"id":112,"key":112,"style":"bolt","type":["E","V"]},
  {"id":113,"key":113,"style":"bolt","type":["E","M"]},
  {"id":114,"key":114,"style":"petal","type":["V","K"]},
  {"id":115,"key":115,"style":"radial","type":["E"]},
  {"id":116,"key":116,"style":"bolt","type":["V","M"]},
  {"id":117,"key":117,"style":"spiral","type":["V","S"]},
  {"id":118,"key":118,"style":"petal","type":["V","Y"]},
  {"id":119,"key":119,"style":"strata","type":["V","D"]},
  {"id":120,"key":120,"style":"bolt","type":["E","F"]},
  {"id":121,"key":121,"style":"petal","type":["I"]},
  {"id":122,"key":122,"style":"iron","type":["I","D"]},
  {"id":123,"key":123,"style":"vent","type":["I","V"]},
  {"id":124,"key":124,"style":"petal","type":["I"]},
  {"id":125,"key":125,"style":"petal","type":["I","W"]},
  {"id":126,"key":126,"style":"petal","type":["I","N"]},
  {"id":127,"key":127,"style":"radial","type":["I","R"]},
  {"id":128,"key":128,"style":"iron","type":["I","M"]},
  {"id":129,"key":129,"style":"echo","type":["I","H"]},
  {"id":130,"key":130,"style":"spiral","type":["I","D"]},
  {"id":131,"key":131,"style":"leaf","type":["I","W"]},
  {"id":132,"key":132,"style":"spiral","type":["I","R"]},
  {"id":133,"key":133,"style":"swell","type":["I","S"]},
  {"id":134,"key":134,"style":"bolt","type":["I","K"]},
  {"id":135,"key":135,"style":"radial","type":["I","Y"]},
  {"id":136,"key":136,"style":"bolt","type":["I","K"]},
  {"id":137,"key":137,"style":"strata","type":["I","W"]},
  {"id":138,"key":138,"style":"spiral","type":["I","E"]},
  {"id":139,"key":139,"style":"bolt","type":["I","V"]},
  {"id":140,"key":140,"style":"iron","type":["I","M"]},
  {"id":141,"key":141,"style":"petal","type":["H","A"]},
  {"id":142,"key":142,"style":"radial","type":["H","M"]},
  {"id":143,"key":143,"style":"spiral","type":["H","Y"]},
  {"id":144,"key":144,"style":"strata","type":["Y","A"]},
  {"id":145,"key":145,"style":"petal","type":["Y","V"]},
  {"id":146,"key":146,"style":"radial","type":["M","S"]},
  {"id":147,"key":147,"style":"radial","type":["H","A"]},
  {"id":148,"key":148,"style":"radial","type":["S","Y"]},
  {"id":149,"key":149,"style":"stamp","type":["H"]},
  {"id":150,"key":150,"style":"swell","type":["N","Y"]},
  {"id":151,"key":151,"style":"echo","type":["S","M"]},
  {"id":152,"key":152,"style":"echo","type":["H","Y"]},
  {"id":153,"key":153,"style":"swell","type":["S","Y"]},
  {"id":154,"key":154,"style":"leaf","type":["S","H"]},
  {"id":155,"key":155,"style":"echo","type":["N","K"]},
  {"id":156,"key":156,"style":"iron","type":["H","R"]},
  {"id":157,"key":157,"style":"bolt","type":["A","V"]},
  {"id":158,"key":158,"style":"radial","type":["S","Y"]},
  {"id":159,"key":159,"style":"echo","type":["S","H"]},
  {"id":160,"key":160,"style":"spiral","type":["Y","H"]},
  {"id":161,"key":161,"style":"vent","type":["P"]},
  {"id":162,"key":162,"style":"petal","type":["P","W"]},
  {"id":163,"key":163,"style":"spiral","type":["P","M"]},
  {"id":164,"key":164,"style":"swell","type":["P","B"]},
  {"id":165,"key":165,"style":"leaf","type":["B","D"]},
  {"id":166,"key":166,"style":"swell","type":["P","B"]},
  {"id":167,"key":167,"style":"spiral","type":["B","P"]},
  {"id":168,"key":168,"style":"leaf","type":["P","G"]},
  {"id":169,"key":169,"style":"leaf","type":["B","D"]},
  {"id":170,"key":170,"style":"bolt","type":["B","E"]},
  {"id":171,"key":171,"style":"radial","type":["P","S"]},
  {"id":172,"key":172,"style":"petal","type":["B","V"]},
  {"id":173,"key":173,"style":"radial","type":["P","E"]},
  {"id":174,"key":174,"style":"spiral","type":["P","G"]},
  {"id":175,"key":175,"style":"iron","type":["P","M"]},
  {"id":176,"key":176,"style":"leaf","type":["P","H"]},
  {"id":177,"key":177,"style":"petal","type":["P","V"]},
  {"id":178,"key":178,"style":"radial","type":["M","S"]},
  {"id":179,"key":179,"style":"vent","type":["P","B"]},
  {"id":180,"key":180,"style":"vent","type":["P","K"]},
  {"id":181,"key":181,"style":"bolt","type":["L","V"]},
  {"id":182,"key":182,"style":"leaf","type":["L","Y"]},
  {"id":183,"key":183,"style":"petal","type":["L","N"]},
  {"id":184,"key":184,"style":"petal","type":["A"]},
  {"id":185,"key":185,"style":"iron","type":["L","R"]},
  {"id":186,"key":186,"style":"spiral","type":["A","M"]},
  {"id":187,"key":187,"style":"stamp","type":["L","S"]},
  {"id":188,"key":188,"style":"strata","type":["D","K"]},
  {"id":189,"key":189,"style":"bolt","type":["V","K"]},
  {"id":190,"key":190,"style":"radial","type":["L","F"]},
  {"id":191,"key":191,"style":"spiral","type":["Y","I"]},
  {"id":192,"key":192,"style":"swell","type":["L","K"]},
  {"id":193,"key":193,"style":"leaf","type":["H","A"]},
  {"id":194,"key":194,"style":"echo","type":["L","M"]},
  {"id":195,"key":195,"style":"swell","type":["L","W"]},
  {"id":196,"key":196,"style":"strata","type":["L","D"]},
  {"id":197,"key":197,"style":"strata","type":["L","R"]},
  {"id":198,"key":198,"style":"vent","type":["A","F"]},
  {"id":199,"key":199,"style":"iron","type":["A","Y"]},
  {"id":200,"key":200,"style":"swell","type":["L","H"]},
  {"id":201,"key":201,"style":"radial","recipe":"e 0 -6 62 3 1.6 3 sun;e 0 -6 63 2.66 1.6 2.66 sun;e 0 -6 64 2.32 1.6 2.32 sun;e 0 -6 65 1.98 1.6 1.98 sun;e 0 -6 66 1.64 1.6 1.64 sun;e 0 -6 67 1.3 1.6 1.3 sun;e 0 -6 68 0.96 1.6 0.96 sun;e 0 -6 69 0.62 1.6 0.62 sun;e 7 -6 60.12 3 1.6 3 gold;e 7.5 -6 60.99 2.66 1.6 2.66 gold;e 8 -6 61.86 2.32 1.6 2.32 gold;e 8.5 -6 62.72 1.98 1.6 1.98 gold;e 9 -6 63.59 1.64 1.6 1.64 gold;e 9.5 -6 64.45 1.3 1.6 1.3 gold;e 10 -6 65.32 0.96 1.6 0.96 gold;e 10.5 -6 66.19 0.62 1.6 0.62 gold;e 12.12 -6 55 3 1.6 3 sun;e 12.99 -6 55.5 2.66 1.6 2.66 sun;e 13.86 -6 56 2.32 1.6 2.32 sun;e 14.72 -6 56.5 1.98 1.6 1.98 sun;e 15.59 -6 57 1.64 1.6 1.64 sun;e 16.45 -6 57.5 1.3 1.6 1.3 sun;e 17.32 -6 58 0.96 1.6 0.96 sun;e 18.19 -6 58.5 0.62 1.6 0.62 sun;e 14 -6 48 3 1.6 3 gold;e 15 -6 48 2.66 1.6 2.66 gold;e 16 -6 48 2.32 1.6 2.32 gold;e 17 -6 48 1.98 1.6 1.98 gold;e 18 -6 48 1.64 1.6 1.64 gold;e 19 -6 48 1.3 1.6 1.3 gold;e 20 -6 48 0.96 1.6 0.96 gold;e 21 -6 48 0.62 1.6 0.62 gold;e 12.12 -6 41 3 1.6 3 sun;e 12.99 -6 40.5 2.66 1.6 2.66 sun;e 13.86 -6 40 2.32 1.6 2.32 sun;e 14.72 -6 39.5 1.98 1.6 1.98 sun;e 15.59 -6 39 1.64 1.6 1.64 sun;e 16.45 -6 38.5 1.3 1.6 1.3 sun;e 17.32 -6 38 0.96 1.6 0.96 sun;e 18.19 -6 37.5 0.62 1.6 0.62 sun;e 7 -6 35.88 3 1.6 3 gold;e 7.5 -6 35.01 2.66 1.6 2.66 gold;e 8 -6 34.14 2.32 1.6 2.32 gold;e 8.5 -6 33.28 1.98 1.6 1.98 gold;e 9 -6 32.41 1.64 1.6 1.64 gold;e 9.5 -6 31.55 1.3 1.6 1.3 gold;e 10 -6 30.68 0.96 1.6 0.96 gold;e 10.5 -6 29.81 0.62 1.6 0.62 gold;e 0 -6 34 3 1.6 3 sun;e 0 -6 33 2.66 1.6 2.66 sun;e 0 -6 32 2.32 1.6 2.32 sun;e 0 -6 31 1.98 1.6 1.98 sun;e 0 -6 30 1.64 1.6 1.64 sun;e 0 -6 29 1.3 1.6 1.3 sun;e 0 -6 28 0.96 1.6 0.96 sun;e 0 -6 27 0.62 1.6 0.62 sun;e -7 -6 35.88 3 1.6 3 gold;e -7.5 -6 35.01 2.66 1.6 2.66 gold;e -8 -6 34.14 2.32 1.6 2.32 gold;e -8.5 -6 33.28 1.98 1.6 1.98 gold;e -9 -6 32.41 1.64 1.6 1.64 gold;e -9.5 -6 31.55 1.3 1.6 1.3 gold;e -10 -6 30.68 0.96 1.6 0.96 gold;e -10.5 -6 29.81 0.62 1.6 0.62 gold;e -12.12 -6 41 3 1.6 3 sun;e -12.99 -6 40.5 2.66 1.6 2.66 sun;e -13.86 -6 40 2.32 1.6 2.32 sun;e -14.72 -6 39.5 1.98 1.6 1.98 sun;e -15.59 -6 39 1.64 1.6 1.64 sun;e -16.45 -6 38.5 1.3 1.6 1.3 sun;e -17.32 -6 38 0.96 1.6 0.96 sun;e -18.19 -6 37.5 0.62 1.6 0.62 sun;e -14 -6 48 3 1.6 3 gold;e -15 -6 48 2.66 1.6 2.66 gold;e -16 -6 48 2.32 1.6 2.32 gold;e -17 -6 48 1.98 1.6 1.98 gold;e -18 -6 48 1.64 1.6 1.64 gold;e -19 -6 48 1.3 1.6 1.3 gold;e -20 -6 48 0.96 1.6 0.96 gold;e -21 -6 48 0.62 1.6 0.62 gold;e -12.12 -6 55 3 1.6 3 sun;e -12.99 -6 55.5 2.66 1.6 2.66 sun;e -13.86 -6 56 2.32 1.6 2.32 sun;e -14.72 -6 56.5 1.98 1.6 1.98 sun;e -15.59 -6 57 1.64 1.6 1.64 sun;e -16.45 -6 57.5 1.3 1.6 1.3 sun;e -17.32 -6 58 0.96 1.6 0.96 sun;e -18.19 -6 58.5 0.62 1.6 0.62 sun;e -7 -6 60.12 3 1.6 3 gold;e -7.5 -6 60.99 2.66 1.6 2.66 gold;e -8 -6 61.86 2.32 1.6 2.32 gold;e -8.5 -6 62.72 1.98 1.6 1.98 gold;e -9 -6 63.59 1.64 1.6 1.64 gold;e -9.5 -6 64.45 1.3 1.6 1.3 gold;e -10 -6 65.32 0.96 1.6 0.96 gold;e -10.5 -6 66.19 0.62 1.6 0.62 gold;e 0 -6 48 14 4 14 sun;r 0 -4 48 12 2 y gold;e 0 -3 48 10 2 10 apr;l -9 -6 24 -39 -5 44 2.4 sky;e -39 -5 44 2.6 2.6 2.6 gold;l -9 -6 24 -37 -5 39 2.4 sea;e -37 -5 39 2.6 2.6 2.6 gold;l -9 -6 24 -35 -5 34 2.4 sky;e -35 -5 34 2.6 2.6 2.6 gold;l -9 -6 24 -33 -5 29 2.4 sea;e -33 -5 29 2.6 2.6 2.6 gold;l -9 -6 24 -31 -5 24 2.4 sky;e -31 -5 24 2.6 2.6 2.6 gold;l -9 -6 24 -29 -5 19 2.4 sea;e -29 -5 19 2.6 2.6 2.6 gold;l -6 -5 25 -24 -5 33 2.6 gold;l -24 -5 33 -39 -5 44 2.6 gold;l 9 -6 24 39 -5 44 2.4 sky;e 39 -5 44 2.6 2.6 2.6 gold;l 9 -6 24 37 -5 39 2.4 sea;e 37 -5 39 2.6 2.6 2.6 gold;l 9 -6 24 35 -5 34 2.4 sky;e 35 -5 34 2.6 2.6 2.6 gold;l 9 -6 24 33 -5 29 2.4 sea;e 33 -5 29 2.6 2.6 2.6 gold;l 9 -6 24 31 -5 24 2.4 sky;e 31 -5 24 2.6 2.6 2.6 gold;l 9 -6 24 29 -5 19 2.4 sea;e 29 -5 19 2.6 2.6 2.6 gold;l 6 -5 25 24 -5 33 2.6 gold;l 24 -5 33 39 -5 44 2.6 gold;e 0 -3 24 12 13 15 deep;k 5 -4 27 6 11 12 sea;l 0 4 33 0 -11 32 1.3 gold;l -7 9 22 -14 12 18 2.1 deep;l -14 12 18 -16 15 3 2.1 deep;e -16 16 2 3 4 2 gold;l -7 -1 22 -16 2 18 2.1 deep;l -16 2 18 -18 5 3 2.1 deep;e -18 6 2 3 4 2 gold;l -8 -9 24 -14 -12 31 2.5 sea;l -14 -12 31 -9.24 -4 38.9 2.5 sea;l 7 9 22 14 12 18 2.1 deep;l 14 12 18 16 15 3 2.1 deep;e 16 16 2 3 4 2 gold;l 7 -1 22 16 2 18 2.1 deep;l 16 2 18 18 5 3 2.1 deep;e 18 6 2 3 4 2 gold;l 8 -9 24 14 -12 31 2.5 sea;l 14 -12 31 9.24 -4 38.9 2.5 sea;e 0 15 17 10 8 8 sea;a 5 15 22 9 16 28 1.6 gold;e 0 19 24 3 3 3 sun;e 0 20 17 9 5 7 ice;f 0 17 4 wow","type":["B","V"],"voxelBounds":{"radius":48,"height":82}},
  {"id":202,"key":202,"style":"spiral","recipe":"e -31 0 32 1.1 5 1.1 gold;e -30 0 25 1.1 5 1.1 gold;e -30 0 26 1.1 5 1.1 gold;e -30 0 27 1.1 5 1.1 gold;e -30 0 28 1.1 5 1.1 gold;e -30 0 29 1.1 5 1.1 gold;e -30 0 30 1.1 5 1.1 gold;e -30 0 31 1.1 5 1.1 gold;e -30 0 32 1.1 5 1.1 gold;e -30 0 33 1.1 5 1.1 gold;e -30 0 34 1.1 5 1.1 gold;e -30 0 35 1.1 5 1.1 gold;e -30 0 36 1.1 5 1.1 gold;e -30 0 37 1.1 5 1.1 gold;e -30 0 38 1.1 5 1.1 gold;e -30 0 39 1.1 5 1.1 gold;e -29 0 22 1.1 5 1.1 gold;e -29 0 23 1.1 5 1.1 gold;e -29 0 24 1.1 5 1.1 gold;e -29 0 25 1.1 5 1.1 gold;e -29 0 26 1.1 5 1.1 gold;e -29 0 27 1.1 5 1.1 gold;e -29 0 28 1.1 5 1.1 gold;e -29 0 29 1.1 5 1.1 gold;e -29 0 30 1.1 5 1.1 gold;e -29 0 31 1.1 5 1.1 gold;e -29 0 32 1.1 5 1.1 gold;e -29 0 33 1.1 5 1.1 gold;e -29 0 34 1.1 5 1.1 gold;e -29 0 35 1.1 5 1.1 gold;e -29 0 36 1.1 5 1.1 gold;e -29 0 37 1.1 5 1.1 gold;e -29 0 38 1.1 5 1.1 gold;e -29 0 39 1.1 5 1.1 gold;e -29 0 40 1.1 5 1.1 gold;e -29 0 41 1.1 5 1.1 gold;e -29 0 42 1.1 5 1.1 gold;e -28 0 19 1.1 5 1.1 gold;e -28 0 20 1.1 5 1.1 gold;e -28 0 21 1.1 5 1.1 gold;e -28 0 22 1.1 5 1.1 gold;e -28 0 23 1.1 5 1.1 gold;e -28 0 24 1.1 5 1.1 gold;e -28 0 25 1.1 5 1.1 gold;e -28 0 26 1.1 5 1.1 gold;e -28 0 27 1.1 5 1.1 gold;e -28 0 28 1.1 5 1.1 gold;e -28 0 29 1.1 5 1.1 gold;e -28 0 30 1.1 5 1.1 gold;e -28 0 31 1.1 5 1.1 gold;e -28 0 32 1.1 5 1.1 gold;e -28 0 33 1.1 5 1.1 gold;e -28 0 34 1.1 5 1.1 gold;e -28 0 35 1.1 5 1.1 gold;e -28 0 36 1.1 5 1.1 gold;e -28 0 37 1.1 5 1.1 gold;e -28 0 38 1.1 5 1.1 gold;e -28 0 39 1.1 5 1.1 gold;e -28 0 40 1.1 5 1.1 gold;e -28 0 41 1.1 5 1.1 gold;e -28 0 42 1.1 5 1.1 gold;e -28 0 43 1.1 5 1.1 gold;e -28 0 44 1.1 5 1.1 gold;e -28 0 45 1.1 5 1.1 gold;e -27 0 17 1.1 5 1.1 gold;e -27 0 18 1.1 5 1.1 gold;e -27 0 19 1.1 5 1.1 gold;e -27 0 20 1.1 5 1.1 gold;e -27 0 21 1.1 5 1.1 gold;e -27 0 22 1.1 5 1.1 gold;e -27 0 23 1.1 5 1.1 gold;e -27 0 24 1.1 5 1.1 gold;e -27 0 25 1.1 5 1.1 gold;e -27 0 26 1.1 5 1.1 gold;e -27 0 27 1.1 5 1.1 gold;e -27 0 28 1.1 5 1.1 gold;e -27 0 29 1.1 5 1.1 gold;e -27 0 30 1.1 5 1.1 gold;e -27 0 31 1.1 5 1.1 gold;e -27 0 32 1.1 5 1.1 gold;e -27 0 33 1.1 5 1.1 gold;e -27 0 34 1.1 5 1.1 gold;e -27 0 35 1.1 5 1.1 gold;e -27 0 36 1.1 5 1.1 gold;e -27 0 37 1.1 5 1.1 gold;e -27 0 38 1.1 5 1.1 gold;e -27 0 39 1.1 5 1.1 gold;e -27 0 40 1.1 5 1.1 gold;e -27 0 41 1.1 5 1.1 gold;e -27 0 42 1.1 5 1.1 gold;e -27 0 43 1.1 5 1.1 gold;e -27 0 44 1.1 5 1.1 gold;e -27 0 45 1.1 5 1.1 gold;e -27 0 46 1.1 5 1.1 gold;e -27 0 47 1.1 5 1.1 gold;e -26 0 16 1.1 5 1.1 gold;e -26 0 17 1.1 5 1.1 gold;e -26 0 18 1.1 5 1.1 gold;e -26 0 19 1.1 5 1.1 gold;e -26 0 20 1.1 5 1.1 gold;e -26 0 21 1.1 5 1.1 gold;e -26 0 22 1.1 5 1.1 gold;e -26 0 23 1.1 5 1.1 gold;e -26 0 24 1.1 5 1.1 gold;e -26 0 25 1.1 5 1.1 gold;e -26 0 26 1.1 5 1.1 gold;e -26 0 27 1.1 5 1.1 gold;e -26 0 28 1.1 5 1.1 gold;e -26 0 29 1.1 5 1.1 gold;e -26 0 30 1.1 5 1.1 gold;e -26 0 31 1.1 5 1.1 gold;e -26 0 32 1.1 5 1.1 gold;e -26 0 33 1.1 5 1.1 gold;e -26 0 34 1.1 5 1.1 gold;e -26 0 35 1.1 5 1.1 gold;e -26 0 36 1.1 5 1.1 gold;e -26 0 37 1.1 5 1.1 gold;e -26 0 38 1.1 5 1.1 gold;e -26 0 39 1.1 5 1.1 gold;e -26 0 40 1.1 5 1.1 gold;e -26 0 41 1.1 5 1.1 gold;e -26 0 42 1.1 5 1.1 gold;e -26 0 43 1.1 5 1.1 gold;e -26 0 44 1.1 5 1.1 gold;e -26 0 45 1.1 5 1.1 gold;e -26 0 46 1.1 5 1.1 gold;e -26 0 47 1.1 5 1.1 gold;e -26 0 48 1.1 5 1.1 gold;e -25 0 14 1.1 5 1.1 gold;e -25 0 15 1.1 5 1.1 gold;e -25 0 16 1.1 5 1.1 gold;e -25 0 17 1.1 5 1.1 gold;e -25 0 18 1.1 5 1.1 gold;e -25 0 19 1.1 5 1.1 gold;e -25 0 20 1.1 5 1.1 gold;e -25 0 21 1.1 5 1.1 gold;e -25 0 22 1.1 5 1.1 gold;e -25 0 23 1.1 5 1.1 gold;e -25 0 24 1.1 5 1.1 gold;e -25 0 25 1.1 5 1.1 gold;e -25 0 26 1.1 5 1.1 gold;e -25 0 27 1.1 5 1.1 gold;e -25 0 28 1.1 5 1.1 gold;e -25 0 29 1.1 5 1.1 gold;e -25 0 30 1.1 5 1.1 gold;e -25 0 31 1.1 5 1.1 gold;e -25 0 32 1.1 5 1.1 gold;e -25 0 33 1.1 5 1.1 gold;e -25 0 34 1.1 5 1.1 gold;e -25 0 35 1.1 5 1.1 gold;e -25 0 36 1.1 5 1.1 gold;e -24 0 13 1.1 5 1.1 gold;e -24 0 14 1.1 5 1.1 gold;e -24 0 15 1.1 5 1.1 gold;e -24 0 16 1.1 5 1.1 gold;e -24 0 17 1.1 5 1.1 gold;e -24 0 18 1.1 5 1.1 gold;e -24 0 19 1.1 5 1.1 gold;e -24 0 20 1.1 5 1.1 gold;e -24 0 21 1.1 5 1.1 gold;e -24 0 22 1.1 5 1.1 gold;e -24 0 23 1.1 5 1.1 gold;e -24 0 24 1.1 5 1.1 gold;e -24 0 25 1.1 5 1.1 gold;e -24 0 26 1.1 5 1.1 gold;e -24 0 27 1.1 5 1.1 gold;e -24 0 28 1.1 5 1.1 gold;e -24 0 29 1.1 5 1.1 gold;e -24 0 30 1.1 5 1.1 gold;e -24 0 31 1.1 5 1.1 gold;e -24 0 32 1.1 5 1.1 gold;e -24 0 33 1.1 5 1.1 gold;e -23 0 12 1.1 5 1.1 gold;e -23 0 13 1.1 5 1.1 gold;e -23 0 14 1.1 5 1.1 gold;e -23 0 15 1.1 5 1.1 gold;e -23 0 16 1.1 5 1.1 gold;e -23 0 17 1.1 5 1.1 gold;e -23 0 18 1.1 5 1.1 gold;e -23 0 19 1.1 5 1.1 gold;e -23 0 20 1.1 5 1.1 gold;e -23 0 21 1.1 5 1.1 gold;e -23 0 22 1.1 5 1.1 gold;e -23 0 23 1.1 5 1.1 gold;e -23 0 24 1.1 5 1.1 gold;e -23 0 25 1.1 5 1.1 gold;e -23 0 26 1.1 5 1.1 gold;e -23 0 27 1.1 5 1.1 gold;e -23 0 28 1.1 5 1.1 gold;e -23 0 29 1.1 5 1.1 gold;e -23 0 30 1.1 5 1.1 gold;e -22 0 11 1.1 5 1.1 gold;e -22 0 12 1.1 5 1.1 gold;e -22 0 13 1.1 5 1.1 gold;e -22 0 14 1.1 5 1.1 gold;e -22 0 15 1.1 5 1.1 gold;e -22 0 16 1.1 5 1.1 gold;e -22 0 17 1.1 5 1.1 gold;e -22 0 18 1.1 5 1.1 gold;e -22 0 19 1.1 5 1.1 gold;e -22 0 20 1.1 5 1.1 gold;e -22 0 21 1.1 5 1.1 gold;e -22 0 22 1.1 5 1.1 gold;e -22 0 23 1.1 5 1.1 gold;e -22 0 24 1.1 5 1.1 gold;e -22 0 25 1.1 5 1.1 gold;e -22 0 26 1.1 5 1.1 gold;e -22 0 27 1.1 5 1.1 gold;e -22 0 28 1.1 5 1.1 gold;e -22 0 29 1.1 5 1.1 gold;e -21 0 10 1.1 5 1.1 gold;e -21 0 11 1.1 5 1.1 gold;e -21 0 12 1.1 5 1.1 gold;e -21 0 13 1.1 5 1.1 gold;e -21 0 14 1.1 5 1.1 gold;e -21 0 15 1.1 5 1.1 gold;e -21 0 16 1.1 5 1.1 gold;e -21 0 17 1.1 5 1.1 gold;e -21 0 18 1.1 5 1.1 gold;e -21 0 19 1.1 5 1.1 gold;e -21 0 20 1.1 5 1.1 gold;e -21 0 21 1.1 5 1.1 gold;e -21 0 22 1.1 5 1.1 gold;e -21 0 23 1.1 5 1.1 gold;e -21 0 24 1.1 5 1.1 gold;e -21 0 25 1.1 5 1.1 gold;e -21 0 26 1.1 5 1.1 gold;e -21 0 27 1.1 5 1.1 gold;e -20 0 9 1.1 5 1.1 gold;e -20 0 10 1.1 5 1.1 gold;e -20 0 11 1.1 5 1.1 gold;e -20 0 12 1.1 5 1.1 gold;e -20 0 13 1.1 5 1.1 gold;e -20 0 14 1.1 5 1.1 gold;e -20 0 15 1.1 5 1.1 gold;e -20 0 16 1.1 5 1.1 gold;e -20 0 17 1.1 5 1.1 gold;e -20 0 18 1.1 5 1.1 gold;e -20 0 19 1.1 5 1.1 gold;e -20 0 20 1.1 5 1.1 gold;e -20 0 21 1.1 5 1.1 gold;e -20 0 22 1.1 5 1.1 gold;e -20 0 23 1.1 5 1.1 gold;e -20 0 24 1.1 5 1.1 gold;e -20 0 25 1.1 5 1.1 gold;e -20 0 26 1.1 5 1.1 gold;e -19 0 8 1.1 5 1.1 gold;e -19 0 9 1.1 5 1.1 gold;e -19 0 10 1.1 5 1.1 gold;e -19 0 11 1.1 5 1.1 gold;e -19 0 12 1.1 5 1.1 gold;e -19 0 13 1.1 5 1.1 gold;e -19 0 14 1.1 5 1.1 gold;e -19 0 15 1.1 5 1.1 gold;e -19 0 16 1.1 5 1.1 gold;e -19 0 17 1.1 5 1.1 gold;e -19 0 18 1.1 5 1.1 gold;e -19 0 19 1.1 5 1.1 gold;e -19 0 20 1.1 5 1.1 gold;e -19 0 21 1.1 5 1.1 gold;e -19 0 22 1.1 5 1.1 gold;e -19 0 23 1.1 5 1.1 gold;e -19 0 24 1.1 5 1.1 gold;e -18 0 7 1.1 5 1.1 gold;e -18 0 8 1.1 5 1.1 gold;e -18 0 9 1.1 5 1.1 gold;e -18 0 10 1.1 5 1.1 gold;e -18 0 11 1.1 5 1.1 gold;e -18 0 12 1.1 5 1.1 gold;e -18 0 13 1.1 5 1.1 gold;e -18 0 14 1.1 5 1.1 gold;e -18 0 15 1.1 5 1.1 gold;e -18 0 16 1.1 5 1.1 gold;e -18 0 17 1.1 5 1.1 gold;e -18 0 18 1.1 5 1.1 gold;e -18 0 19 1.1 5 1.1 gold;e -18 0 20 1.1 5 1.1 gold;e -18 0 21 1.1 5 1.1 gold;e -18 0 22 1.1 5 1.1 gold;e -18 0 23 1.1 5 1.1 gold;e -17 0 7 1.1 5 1.1 gold;e -17 0 8 1.1 5 1.1 gold;e -17 0 9 1.1 5 1.1 gold;e -17 0 10 1.1 5 1.1 gold;e -17 0 11 1.1 5 1.1 gold;e -17 0 12 1.1 5 1.1 gold;e -17 0 13 1.1 5 1.1 gold;e -17 0 14 1.1 5 1.1 gold;e -17 0 15 1.1 5 1.1 gold;e -17 0 16 1.1 5 1.1 gold;e -17 0 17 1.1 5 1.1 gold;e -17 0 18 1.1 5 1.1 gold;e -17 0 19 1.1 5 1.1 gold;e -17 0 20 1.1 5 1.1 gold;e -17 0 21 1.1 5 1.1 gold;e -17 0 22 1.1 5 1.1 gold;e -16 0 6 1.1 5 1.1 gold;e -16 0 7 1.1 5 1.1 gold;e -16 0 8 1.1 5 1.1 gold;e -16 0 9 1.1 5 1.1 gold;e -16 0 10 1.1 5 1.1 gold;e -16 0 11 1.1 5 1.1 gold;e -16 0 12 1.1 5 1.1 gold;e -16 0 13 1.1 5 1.1 gold;e -16 0 14 1.1 5 1.1 gold;e -16 0 15 1.1 5 1.1 gold;e -16 0 16 1.1 5 1.1 gold;e -16 0 17 1.1 5 1.1 gold;e -16 0 18 1.1 5 1.1 gold;e -16 0 19 1.1 5 1.1 gold;e -16 0 20 1.1 5 1.1 gold;e -16 0 21 1.1 5 1.1 gold;e -15 0 5 1.1 5 1.1 gold;e -15 0 6 1.1 5 1.1 gold;e -15 0 7 1.1 5 1.1 gold;e -15 0 8 1.1 5 1.1 gold;e -15 0 9 1.1 5 1.1 gold;e -15 0 10 1.1 5 1.1 gold;e -15 0 11 1.1 5 1.1 gold;e -15 0 12 1.1 5 1.1 gold;e -15 0 13 1.1 5 1.1 gold;e -15 0 14 1.1 5 1.1 gold;e -15 0 15 1.1 5 1.1 gold;e -15 0 16 1.1 5 1.1 gold;e -15 0 17 1.1 5 1.1 gold;e -15 0 18 1.1 5 1.1 gold;e -15 0 19 1.1 5 1.1 gold;e -15 0 20 1.1 5 1.1 gold;e -14 0 5 1.1 5 1.1 gold;e -14 0 6 1.1 5 1.1 gold;e -14 0 7 1.1 5 1.1 gold;e -14 0 8 1.1 5 1.1 gold;e -14 0 9 1.1 5 1.1 gold;e -14 0 10 1.1 5 1.1 gold;e -14 0 11 1.1 5 1.1 gold;e -14 0 12 1.1 5 1.1 gold;e -14 0 13 1.1 5 1.1 gold;e -14 0 14 1.1 5 1.1 gold;e -14 0 15 1.1 5 1.1 gold;e -14 0 16 1.1 5 1.1 gold;e -14 0 17 1.1 5 1.1 gold;e -14 0 18 1.1 5 1.1 gold;e -14 0 19 1.1 5 1.1 gold;e -14 0 20 1.1 5 1.1 gold;e -13 0 4 1.1 5 1.1 gold;e -13 0 5 1.1 5 1.1 gold;e -13 0 6 1.1 5 1.1 gold;e -13 0 7 1.1 5 1.1 gold;e -13 0 8 1.1 5 1.1 gold;e -13 0 9 1.1 5 1.1 gold;e -13 0 10 1.1 5 1.1 gold;e -13 0 11 1.1 5 1.1 gold;e -13 0 12 1.1 5 1.1 gold;e -13 0 13 1.1 5 1.1 gold;e -13 0 14 1.1 5 1.1 gold;e -13 0 15 1.1 5 1.1 gold;e -13 0 16 1.1 5 1.1 gold;e -13 0 17 1.1 5 1.1 gold;e -13 0 18 1.1 5 1.1 gold;e -13 0 19 1.1 5 1.1 gold;e -12 0 4 1.1 5 1.1 gold;e -12 0 5 1.1 5 1.1 gold;e -12 0 6 1.1 5 1.1 gold;e -12 0 7 1.1 5 1.1 gold;e -12 0 8 1.1 5 1.1 gold;e -12 0 9 1.1 5 1.1 gold;e -12 0 10 1.1 5 1.1 gold;e -12 0 11 1.1 5 1.1 gold;e -12 0 12 1.1 5 1.1 gold;e -12 0 13 1.1 5 1.1 gold;e -12 0 14 1.1 5 1.1 gold;e -12 0 15 1.1 5 1.1 gold;e -12 0 16 1.1 5 1.1 gold;e -12 0 17 1.1 5 1.1 gold;e -12 0 18 1.1 5 1.1 gold;e -11 0 4 1.1 5 1.1 gold;e -11 0 5 1.1 5 1.1 gold;e -11 0 6 1.1 5 1.1 gold;e -11 0 7 1.1 5 1.1 gold;e -11 0 8 1.1 5 1.1 gold;e -11 0 9 1.1 5 1.1 gold;e -11 0 10 1.1 5 1.1 gold;e -11 0 11 1.1 5 1.1 gold;e -11 0 12 1.1 5 1.1 gold;e -11 0 13 1.1 5 1.1 gold;e -11 0 14 1.1 5 1.1 gold;e -11 0 15 1.1 5 1.1 gold;e -11 0 16 1.1 5 1.1 gold;e -11 0 17 1.1 5 1.1 gold;e -11 0 18 1.1 5 1.1 gold;e -10 0 3 1.1 5 1.1 gold;e -10 0 4 1.1 5 1.1 gold;e -10 0 5 1.1 5 1.1 gold;e -10 0 6 1.1 5 1.1 gold;e -10 0 7 1.1 5 1.1 gold;e -10 0 8 1.1 5 1.1 gold;e -10 0 9 1.1 5 1.1 gold;e -10 0 10 1.1 5 1.1 gold;e -10 0 11 1.1 5 1.1 gold;e -10 0 12 1.1 5 1.1 gold;e -10 0 13 1.1 5 1.1 gold;e -10 0 14 1.1 5 1.1 gold;e -10 0 15 1.1 5 1.1 gold;e -10 0 16 1.1 5 1.1 gold;e -10 0 17 1.1 5 1.1 gold;e -9 0 3 1.1 5 1.1 gold;e -9 0 4 1.1 5 1.1 gold;e -9 0 5 1.1 5 1.1 gold;e -9 0 6 1.1 5 1.1 gold;e -9 0 7 1.1 5 1.1 gold;e -9 0 8 1.1 5 1.1 gold;e -9 0 9 1.1 5 1.1 gold;e -9 0 10 1.1 5 1.1 gold;e -9 0 11 1.1 5 1.1 gold;e -9 0 12 1.1 5 1.1 gold;e -9 0 13 1.1 5 1.1 gold;e -9 0 14 1.1 5 1.1 gold;e -9 0 15 1.1 5 1.1 gold;e -9 0 16 1.1 5 1.1 gold;e -8 0 3 1.1 5 1.1 gold;e -8 0 4 1.1 5 1.1 gold;e -8 0 5 1.1 5 1.1 gold;e -8 0 6 1.1 5 1.1 gold;e -8 0 7 1.1 5 1.1 gold;e -8 0 8 1.1 5 1.1 gold;e -8 0 9 1.1 5 1.1 gold;e -8 0 10 1.1 5 1.1 gold;e -8 0 11 1.1 5 1.1 gold;e -8 0 12 1.1 5 1.1 gold;e -8 0 13 1.1 5 1.1 gold;e -8 0 14 1.1 5 1.1 gold;e -8 0 15 1.1 5 1.1 gold;e -8 0 16 1.1 5 1.1 gold;e -7 0 2 1.1 5 1.1 gold;e -7 0 3 1.1 5 1.1 gold;e -7 0 4 1.1 5 1.1 gold;e -7 0 5 1.1 5 1.1 gold;e -7 0 6 1.1 5 1.1 gold;e -7 0 7 1.1 5 1.1 gold;e -7 0 8 1.1 5 1.1 gold;e -7 0 9 1.1 5 1.1 gold;e -7 0 10 1.1 5 1.1 gold;e -7 0 11 1.1 5 1.1 gold;e -7 0 12 1.1 5 1.1 gold;e -7 0 13 1.1 5 1.1 gold;e -7 0 14 1.1 5 1.1 gold;e -7 0 15 1.1 5 1.1 gold;e -7 0 16 1.1 5 1.1 gold;e -6 0 2 1.1 5 1.1 gold;e -6 0 3 1.1 5 1.1 gold;e -6 0 4 1.1 5 1.1 gold;e -6 0 5 1.1 5 1.1 gold;e -6 0 6 1.1 5 1.1 gold;e -6 0 7 1.1 5 1.1 gold;e -6 0 8 1.1 5 1.1 gold;e -6 0 9 1.1 5 1.1 gold;e -6 0 10 1.1 5 1.1 gold;e -6 0 11 1.1 5 1.1 gold;e -6 0 12 1.1 5 1.1 gold;e -6 0 13 1.1 5 1.1 gold;e -6 0 14 1.1 5 1.1 gold;e -6 0 15 1.1 5 1.1 gold;e -5 0 2 1.1 5 1.1 gold;e -5 0 3 1.1 5 1.1 gold;e -5 0 4 1.1 5 1.1 gold;e -5 0 5 1.1 5 1.1 gold;e -5 0 6 1.1 5 1.1 gold;e -5 0 7 1.1 5 1.1 gold;e -5 0 8 1.1 5 1.1 gold;e -5 0 9 1.1 5 1.1 gold;e -5 0 10 1.1 5 1.1 gold;e -5 0 11 1.1 5 1.1 gold;e -5 0 12 1.1 5 1.1 gold;e -5 0 13 1.1 5 1.1 gold;e -5 0 14 1.1 5 1.1 gold;e -5 0 15 1.1 5 1.1 gold;e -4 0 2 1.1 5 1.1 gold;e -4 0 3 1.1 5 1.1 gold;e -4 0 4 1.1 5 1.1 gold;e -4 0 5 1.1 5 1.1 gold;e -4 0 6 1.1 5 1.1 gold;e -4 0 7 1.1 5 1.1 gold;e -4 0 8 1.1 5 1.1 gold;e -4 0 9 1.1 5 1.1 gold;e -4 0 10 1.1 5 1.1 gold;e -4 0 11 1.1 5 1.1 gold;e -4 0 12 1.1 5 1.1 gold;e -4 0 13 1.1 5 1.1 gold;e -4 0 14 1.1 5 1.1 gold;e -4 0 15 1.1 5 1.1 gold;e -3 0 2 1.1 5 1.1 gold;e -3 0 3 1.1 5 1.1 gold;e -3 0 4 1.1 5 1.1 gold;e -3 0 5 1.1 5 1.1 gold;e -3 0 6 1.1 5 1.1 gold;e -3 0 7 1.1 5 1.1 gold;e -3 0 8 1.1 5 1.1 gold;e -3 0 9 1.1 5 1.1 gold;e -3 0 10 1.1 5 1.1 gold;e -3 0 11 1.1 5 1.1 gold;e -3 0 12 1.1 5 1.1 gold;e -3 0 13 1.1 5 1.1 gold;e -3 0 14 1.1 5 1.1 gold;e -2 0 2 1.1 5 1.1 gold;e -2 0 3 1.1 5 1.1 gold;e -2 0 4 1.1 5 1.1 gold;e -2 0 5 1.1 5 1.1 gold;e -2 0 6 1.1 5 1.1 gold;e -2 0 7 1.1 5 1.1 gold;e -2 0 8 1.1 5 1.1 gold;e -2 0 9 1.1 5 1.1 gold;e -2 0 10 1.1 5 1.1 gold;e -2 0 11 1.1 5 1.1 gold;e -2 0 12 1.1 5 1.1 gold;e -2 0 13 1.1 5 1.1 gold;e -2 0 14 1.1 5 1.1 gold;e -1 0 2 1.1 5 1.1 gold;e -1 0 3 1.1 5 1.1 gold;e -1 0 4 1.1 5 1.1 gold;e -1 0 5 1.1 5 1.1 gold;e -1 0 6 1.1 5 1.1 gold;e -1 0 7 1.1 5 1.1 gold;e -1 0 8 1.1 5 1.1 gold;e -1 0 9 1.1 5 1.1 gold;e -1 0 10 1.1 5 1.1 gold;e -1 0 11 1.1 5 1.1 gold;e -1 0 12 1.1 5 1.1 gold;e -1 0 13 1.1 5 1.1 gold;e -1 0 14 1.1 5 1.1 gold;e 0 0 1 1.1 5 1.1 gold;e 0 0 2 1.1 5 1.1 gold;e 0 0 3 1.1 5 1.1 gold;e 0 0 4 1.1 5 1.1 gold;e 0 0 5 1.1 5 1.1 gold;e 0 0 6 1.1 5 1.1 gold;e 0 0 7 1.1 5 1.1 gold;e 0 0 8 1.1 5 1.1 gold;e 0 0 9 1.1 5 1.1 gold;e 0 0 10 1.1 5 1.1 gold;e 0 0 11 1.1 5 1.1 gold;e 0 0 12 1.1 5 1.1 gold;e 0 0 13 1.1 5 1.1 gold;e 0 0 14 1.1 5 1.1 gold;e 1 0 2 1.1 5 1.1 gold;e 1 0 3 1.1 5 1.1 gold;e 1 0 4 1.1 5 1.1 gold;e 1 0 5 1.1 5 1.1 gold;e 1 0 6 1.1 5 1.1 gold;e 1 0 7 1.1 5 1.1 gold;e 1 0 8 1.1 5 1.1 gold;e 1 0 9 1.1 5 1.1 gold;e 1 0 10 1.1 5 1.1 gold;e 1 0 11 1.1 5 1.1 gold;e 1 0 12 1.1 5 1.1 gold;e 1 0 13 1.1 5 1.1 gold;e 1 0 14 1.1 5 1.1 gold;e 2 0 2 1.1 5 1.1 gold;e 2 0 3 1.1 5 1.1 gold;e 2 0 4 1.1 5 1.1 gold;e 2 0 5 1.1 5 1.1 gold;e 2 0 6 1.1 5 1.1 gold;e 2 0 7 1.1 5 1.1 gold;e 2 0 8 1.1 5 1.1 gold;e 2 0 9 1.1 5 1.1 gold;e 2 0 10 1.1 5 1.1 gold;e 2 0 11 1.1 5 1.1 gold;e 2 0 12 1.1 5 1.1 gold;e 2 0 13 1.1 5 1.1 gold;e 2 0 14 1.1 5 1.1 gold;e 3 0 2 1.1 5 1.1 gold;e 3 0 3 1.1 5 1.1 gold;e 3 0 4 1.1 5 1.1 gold;e 3 0 5 1.1 5 1.1 gold;e 3 0 6 1.1 5 1.1 gold;e 3 0 7 1.1 5 1.1 gold;e 3 0 8 1.1 5 1.1 gold;e 3 0 9 1.1 5 1.1 gold;e 3 0 10 1.1 5 1.1 gold;e 3 0 11 1.1 5 1.1 gold;e 3 0 12 1.1 5 1.1 gold;e 3 0 13 1.1 5 1.1 gold;e 3 0 14 1.1 5 1.1 gold;e 4 0 2 1.1 5 1.1 gold;e 4 0 3 1.1 5 1.1 gold;e 4 0 4 1.1 5 1.1 gold;e 4 0 5 1.1 5 1.1 gold;e 4 0 6 1.1 5 1.1 gold;e 4 0 7 1.1 5 1.1 gold;e 4 0 8 1.1 5 1.1 gold;e 4 0 9 1.1 5 1.1 gold;e 4 0 10 1.1 5 1.1 gold;e 4 0 11 1.1 5 1.1 gold;e 4 0 12 1.1 5 1.1 gold;e 4 0 13 1.1 5 1.1 gold;e 4 0 14 1.1 5 1.1 gold;e 5 0 2 1.1 5 1.1 gold;e 5 0 3 1.1 5 1.1 gold;e 5 0 4 1.1 5 1.1 gold;e 5 0 5 1.1 5 1.1 gold;e 5 0 6 1.1 5 1.1 gold;e 5 0 7 1.1 5 1.1 gold;e 5 0 8 1.1 5 1.1 gold;e 5 0 9 1.1 5 1.1 gold;e 5 0 10 1.1 5 1.1 gold;e 5 0 11 1.1 5 1.1 gold;e 5 0 12 1.1 5 1.1 gold;e 5 0 13 1.1 5 1.1 gold;e 5 0 14 1.1 5 1.1 gold;e 6 0 2 1.1 5 1.1 gold;e 6 0 3 1.1 5 1.1 gold;e 6 0 4 1.1 5 1.1 gold;e 6 0 5 1.1 5 1.1 gold;e 6 0 6 1.1 5 1.1 gold;e 6 0 7 1.1 5 1.1 gold;e 6 0 8 1.1 5 1.1 gold;e 6 0 9 1.1 5 1.1 gold;e 6 0 10 1.1 5 1.1 gold;e 6 0 11 1.1 5 1.1 gold;e 6 0 12 1.1 5 1.1 gold;e 6 0 13 1.1 5 1.1 gold;e 6 0 14 1.1 5 1.1 gold;e 7 0 2 1.1 5 1.1 gold;e 7 0 3 1.1 5 1.1 gold;e 7 0 4 1.1 5 1.1 gold;e 7 0 5 1.1 5 1.1 gold;e 7 0 6 1.1 5 1.1 gold;e 7 0 7 1.1 5 1.1 gold;e 7 0 8 1.1 5 1.1 gold;e 7 0 9 1.1 5 1.1 gold;e 7 0 10 1.1 5 1.1 gold;e 7 0 11 1.1 5 1.1 gold;e 7 0 12 1.1 5 1.1 gold;e 7 0 13 1.1 5 1.1 gold;e 7 0 14 1.1 5 1.1 gold;e 8 0 3 1.1 5 1.1 gold;e 8 0 4 1.1 5 1.1 gold;e 8 0 5 1.1 5 1.1 gold;e 8 0 6 1.1 5 1.1 gold;e 8 0 7 1.1 5 1.1 gold;e 8 0 8 1.1 5 1.1 gold;e 8 0 9 1.1 5 1.1 gold;e 8 0 10 1.1 5 1.1 gold;e 8 0 11 1.1 5 1.1 gold;e 8 0 12 1.1 5 1.1 gold;e 8 0 13 1.1 5 1.1 gold;e 8 0 14 1.1 5 1.1 gold;e 9 0 3 1.1 5 1.1 gold;e 9 0 4 1.1 5 1.1 gold;e 9 0 5 1.1 5 1.1 gold;e 9 0 6 1.1 5 1.1 gold;e 9 0 7 1.1 5 1.1 gold;e 9 0 8 1.1 5 1.1 gold;e 9 0 9 1.1 5 1.1 gold;e 9 0 10 1.1 5 1.1 gold;e 9 0 11 1.1 5 1.1 gold;e 9 0 12 1.1 5 1.1 gold;e 9 0 13 1.1 5 1.1 gold;e 9 0 14 1.1 5 1.1 gold;e 10 0 3 1.1 5 1.1 gold;e 10 0 4 1.1 5 1.1 gold;e 10 0 5 1.1 5 1.1 gold;e 10 0 6 1.1 5 1.1 gold;e 10 0 7 1.1 5 1.1 gold;e 10 0 8 1.1 5 1.1 gold;e 10 0 9 1.1 5 1.1 gold;e 10 0 10 1.1 5 1.1 gold;e 10 0 11 1.1 5 1.1 gold;e 10 0 12 1.1 5 1.1 gold;e 10 0 13 1.1 5 1.1 gold;e 10 0 14 1.1 5 1.1 gold;e 11 0 4 1.1 5 1.1 gold;e 11 0 5 1.1 5 1.1 gold;e 11 0 6 1.1 5 1.1 gold;e 11 0 7 1.1 5 1.1 gold;e 11 0 8 1.1 5 1.1 gold;e 11 0 9 1.1 5 1.1 gold;e 11 0 10 1.1 5 1.1 gold;e 11 0 11 1.1 5 1.1 gold;e 11 0 12 1.1 5 1.1 gold;e 11 0 13 1.1 5 1.1 gold;e 11 0 14 1.1 5 1.1 gold;e 12 0 4 1.1 5 1.1 gold;e 12 0 5 1.1 5 1.1 gold;e 12 0 6 1.1 5 1.1 gold;e 12 0 7 1.1 5 1.1 gold;e 12 0 8 1.1 5 1.1 gold;e 12 0 9 1.1 5 1.1 gold;e 12 0 10 1.1 5 1.1 gold;e 12 0 11 1.1 5 1.1 gold;e 12 0 12 1.1 5 1.1 gold;e 12 0 13 1.1 5 1.1 gold;e 12 0 14 1.1 5 1.1 gold;e 12 0 15 1.1 5 1.1 gold;e 13 0 4 1.1 5 1.1 gold;e 13 0 5 1.1 5 1.1 gold;e 13 0 6 1.1 5 1.1 gold;e 13 0 7 1.1 5 1.1 gold;e 13 0 8 1.1 5 1.1 gold;e 13 0 9 1.1 5 1.1 gold;e 13 0 10 1.1 5 1.1 gold;e 13 0 11 1.1 5 1.1 gold;e 13 0 12 1.1 5 1.1 gold;e 13 0 13 1.1 5 1.1 gold;e 13 0 14 1.1 5 1.1 gold;e 13 0 15 1.1 5 1.1 gold;e 14 0 5 1.1 5 1.1 gold;e 14 0 6 1.1 5 1.1 gold;e 14 0 7 1.1 5 1.1 gold;e 14 0 8 1.1 5 1.1 gold;e 14 0 9 1.1 5 1.1 gold;e 14 0 10 1.1 5 1.1 gold;e 14 0 11 1.1 5 1.1 gold;e 14 0 12 1.1 5 1.1 gold;e 14 0 13 1.1 5 1.1 gold;e 14 0 14 1.1 5 1.1 gold;e 14 0 15 1.1 5 1.1 gold;e 15 0 5 1.1 5 1.1 gold;e 15 0 6 1.1 5 1.1 gold;e 15 0 7 1.1 5 1.1 gold;e 15 0 8 1.1 5 1.1 gold;e 15 0 9 1.1 5 1.1 gold;e 15 0 10 1.1 5 1.1 gold;e 15 0 11 1.1 5 1.1 gold;e 15 0 12 1.1 5 1.1 gold;e 15 0 13 1.1 5 1.1 gold;e 15 0 14 1.1 5 1.1 gold;e 15 0 15 1.1 5 1.1 gold;e 15 0 16 1.1 5 1.1 gold;e 16 0 6 1.1 5 1.1 gold;e 16 0 7 1.1 5 1.1 gold;e 16 0 8 1.1 5 1.1 gold;e 16 0 9 1.1 5 1.1 gold;e 16 0 10 1.1 5 1.1 gold;e 16 0 11 1.1 5 1.1 gold;e 16 0 12 1.1 5 1.1 gold;e 16 0 13 1.1 5 1.1 gold;e 16 0 14 1.1 5 1.1 gold;e 16 0 15 1.1 5 1.1 gold;e 16 0 16 1.1 5 1.1 gold;e 17 0 7 1.1 5 1.1 gold;e 17 0 8 1.1 5 1.1 gold;e 17 0 9 1.1 5 1.1 gold;e 17 0 10 1.1 5 1.1 gold;e 17 0 11 1.1 5 1.1 gold;e 17 0 12 1.1 5 1.1 gold;e 17 0 13 1.1 5 1.1 gold;e 17 0 14 1.1 5 1.1 gold;e 17 0 15 1.1 5 1.1 gold;e 17 0 16 1.1 5 1.1 gold;e 18 0 7 1.1 5 1.1 gold;e 18 0 8 1.1 5 1.1 gold;e 18 0 9 1.1 5 1.1 gold;e 18 0 10 1.1 5 1.1 gold;e 18 0 11 1.1 5 1.1 gold;e 18 0 12 1.1 5 1.1 gold;e 18 0 13 1.1 5 1.1 gold;e 18 0 14 1.1 5 1.1 gold;e 18 0 15 1.1 5 1.1 gold;e 18 0 16 1.1 5 1.1 gold;e 18 0 17 1.1 5 1.1 gold;e 19 0 8 1.1 5 1.1 gold;e 19 0 9 1.1 5 1.1 gold;e 19 0 10 1.1 5 1.1 gold;e 19 0 11 1.1 5 1.1 gold;e 19 0 12 1.1 5 1.1 gold;e 19 0 13 1.1 5 1.1 gold;e 19 0 14 1.1 5 1.1 gold;e 19 0 15 1.1 5 1.1 gold;e 19 0 16 1.1 5 1.1 gold;e 19 0 17 1.1 5 1.1 gold;e 19 0 18 1.1 5 1.1 gold;e 20 0 9 1.1 5 1.1 gold;e 20 0 10 1.1 5 1.1 gold;e 20 0 11 1.1 5 1.1 gold;e 20 0 12 1.1 5 1.1 gold;e 20 0 13 1.1 5 1.1 gold;e 20 0 14 1.1 5 1.1 gold;e 20 0 15 1.1 5 1.1 gold;e 20 0 16 1.1 5 1.1 gold;e 20 0 17 1.1 5 1.1 gold;e 20 0 18 1.1 5 1.1 gold;e 21 0 10 1.1 5 1.1 gold;e 21 0 11 1.1 5 1.1 gold;e 21 0 12 1.1 5 1.1 gold;e 21 0 13 1.1 5 1.1 gold;e 21 0 14 1.1 5 1.1 gold;e 21 0 15 1.1 5 1.1 gold;e 21 0 16 1.1 5 1.1 gold;e 21 0 17 1.1 5 1.1 gold;e 21 0 18 1.1 5 1.1 gold;e 21 0 19 1.1 5 1.1 gold;e 22 0 11 1.1 5 1.1 gold;e 22 0 12 1.1 5 1.1 gold;e 22 0 13 1.1 5 1.1 gold;e 22 0 14 1.1 5 1.1 gold;e 22 0 15 1.1 5 1.1 gold;e 22 0 16 1.1 5 1.1 gold;e 22 0 17 1.1 5 1.1 gold;e 22 0 18 1.1 5 1.1 gold;e 22 0 19 1.1 5 1.1 gold;e 22 0 20 1.1 5 1.1 gold;e 23 0 12 1.1 5 1.1 gold;e 23 0 13 1.1 5 1.1 gold;e 23 0 14 1.1 5 1.1 gold;e 23 0 15 1.1 5 1.1 gold;e 23 0 16 1.1 5 1.1 gold;e 23 0 17 1.1 5 1.1 gold;e 23 0 18 1.1 5 1.1 gold;e 23 0 19 1.1 5 1.1 gold;e 23 0 20 1.1 5 1.1 gold;e 24 0 13 1.1 5 1.1 gold;e 24 0 14 1.1 5 1.1 gold;e 24 0 15 1.1 5 1.1 gold;e 24 0 16 1.1 5 1.1 gold;e 24 0 17 1.1 5 1.1 gold;e 24 0 18 1.1 5 1.1 gold;e 24 0 19 1.1 5 1.1 gold;e 24 0 20 1.1 5 1.1 gold;e 24 0 21 1.1 5 1.1 gold;e 25 0 14 1.1 5 1.1 gold;e 25 0 15 1.1 5 1.1 gold;e 25 0 16 1.1 5 1.1 gold;e 25 0 17 1.1 5 1.1 gold;e 25 0 18 1.1 5 1.1 gold;e 25 0 19 1.1 5 1.1 gold;e 25 0 20 1.1 5 1.1 gold;e 25 0 21 1.1 5 1.1 gold;e 25 0 22 1.1 5 1.1 gold;e 26 0 16 1.1 5 1.1 gold;e 26 0 17 1.1 5 1.1 gold;e 26 0 18 1.1 5 1.1 gold;e 26 0 19 1.1 5 1.1 gold;e 26 0 20 1.1 5 1.1 gold;e 26 0 21 1.1 5 1.1 gold;e 26 0 22 1.1 5 1.1 gold;e 26 0 23 1.1 5 1.1 gold;e 27 0 17 1.1 5 1.1 gold;e 27 0 18 1.1 5 1.1 gold;e 27 0 19 1.1 5 1.1 gold;e 27 0 20 1.1 5 1.1 gold;e 27 0 21 1.1 5 1.1 gold;e 27 0 22 1.1 5 1.1 gold;e 27 0 23 1.1 5 1.1 gold;e 27 0 24 1.1 5 1.1 gold;e 28 0 19 1.1 5 1.1 gold;e 28 0 20 1.1 5 1.1 gold;e 28 0 21 1.1 5 1.1 gold;e 28 0 22 1.1 5 1.1 gold;e 28 0 23 1.1 5 1.1 gold;e 28 0 24 1.1 5 1.1 gold;e 28 0 25 1.1 5 1.1 gold;e 28 0 26 1.1 5 1.1 gold;e 29 0 22 1.1 5 1.1 gold;e 29 0 23 1.1 5 1.1 gold;e 29 0 24 1.1 5 1.1 gold;e 29 0 25 1.1 5 1.1 gold;e 29 0 26 1.1 5 1.1 gold;e 29 0 27 1.1 5 1.1 gold;e 30 0 25 1.1 5 1.1 gold;e 30 0 26 1.1 5 1.1 gold;e 30 0 27 1.1 5 1.1 gold;e 30 0 28 1.1 5 1.1 gold;e 30 0 29 1.1 5 1.1 gold;l -28 0 42 -28 0 31 1 sun;v -28 0 29 3 2 5 iv;l 0 -6 17 12 -13 17 6 tan;l 12 -13 17 17 -6 16 6 tan;e 17 -3 16 5 6 5 iv;e 0 -3 20 10 10 10 tan;e 0 5 19 7 5 8 iv;k 6 6 12 4 5 3 iv;e -8 -1 28 9.3 3.6 1.4 tan;e -8 1.4 28 6.42 2 1.2 red;e -8.37 -1 29 8.8 3.48 1.4 tan;e -8.37 1.4 29 6.07 1.94 1.2 red;e -8.75 -1 30 8.3 3.35 1.4 tan;e -8.75 1.4 30 5.73 1.88 1.2 red;e -9.12 -1 31 7.8 3.23 1.4 tan;e -9.12 1.4 31 5.38 1.81 1.2 red;e -9.5 -1 32 7.3 3.1 1.4 tan;e -9.5 1.4 32 5.04 1.75 1.2 red;e -9.87 -1 33 6.8 2.98 1.4 tan;e -9.87 1.4 33 4.69 1.69 1.2 red;e -10.25 -1 34 6.3 2.85 1.4 tan;e -10.25 1.4 34 4.35 1.63 1.2 red;e -10.62 -1 35 5.8 2.73 1.4 tan;e -10.62 1.4 35 4 1.56 1.2 red;e -11 -1 36 5.3 2.6 1.4 tan;e -11 1.4 36 3.66 1.5 1.2 apr;e -11.37 -1 37 4.8 2.48 1.4 tan;e -11.37 1.4 37 3.31 1.44 1.2 apr;e -11.75 -1 38 4.3 2.35 1.4 tan;e -11.75 1.4 38 2.97 1.38 1.2 apr;e -12.12 -1 39 3.8 2.23 1.4 tan;e -12.12 1.4 39 2.62 1.31 1.2 apr;e -12.5 -1 40 3.3 2.1 1.4 iv;e -12.87 -1 41 2.8 1.98 1.4 iv;e -13.25 -1 42 2.3 1.85 1.4 iv;e -13.62 -1 43 1.8 1.73 1.4 iv;e -14 -1 44 1.3 1.6 1.4 iv;e 8 -1 28 9.3 3.6 1.4 tan;e 8 1.4 28 6.42 2 1.2 red;e 8.38 -1 29 8.8 3.48 1.4 tan;e 8.38 1.4 29 6.07 1.94 1.2 red;e 8.75 -1 30 8.3 3.35 1.4 tan;e 8.75 1.4 30 5.73 1.88 1.2 red;e 9.13 -1 31 7.8 3.23 1.4 tan;e 9.13 1.4 31 5.38 1.81 1.2 red;e 9.5 -1 32 7.3 3.1 1.4 tan;e 9.5 1.4 32 5.04 1.75 1.2 red;e 9.88 -1 33 6.8 2.98 1.4 tan;e 9.88 1.4 33 4.69 1.69 1.2 red;e 10.25 -1 34 6.3 2.85 1.4 tan;e 10.25 1.4 34 4.35 1.63 1.2 red;e 10.63 -1 35 5.8 2.73 1.4 tan;e 10.63 1.4 35 4 1.56 1.2 red;e 11 -1 36 5.3 2.6 1.4 tan;e 11 1.4 36 3.66 1.5 1.2 apr;e 11.38 -1 37 4.8 2.48 1.4 tan;e 11.38 1.4 37 3.31 1.44 1.2 apr;e 11.75 -1 38 4.3 2.35 1.4 tan;e 11.75 1.4 38 2.97 1.38 1.2 apr;e 12.13 -1 39 3.8 2.23 1.4 tan;e 12.13 1.4 39 2.62 1.31 1.2 apr;e 12.5 -1 40 3.3 2.1 1.4 iv;e 12.88 -1 41 2.8 1.98 1.4 iv;e 13.25 -1 42 2.3 1.85 1.4 iv;e 13.63 -1 43 1.8 1.73 1.4 iv;e 14 -1 44 1.3 1.6 1.4 iv;e 0 4 24 13 10 10 tan;k 6 9 22 6 5 5 iv;k 8 13 22 2 1 1 pink;e 0 8 32 3 2 2 iv;f 0 24 5 grin;e 0 14 24 1.6 1.3 1.2 ink","type":["D","Y"],"voxelBounds":{"radius":48,"height":82}},
  {"id":203,"key":203,"style":"swell","recipe":"t 0 0 0 3 14 14 1 sea;t 0 0 3 34 12 19 1 sun;t 0 0 23 12 16 19 1 apr;r 0 0 36 19 1.5 z iv;e 0 0 36 18 18 1.5 gold;b 7 0 38 4 4 3 1 ice;b 0.01 7 38 4 4 3 1 ice;b -7 0.01 38 4 4 3 1 ice;b -0.02 -7 38 4 4 3 1 ice;l 6 1 35 12 1 53 2.2 red;l 12 1 53 25 1 58 2.2 red;e 7.5 1 39 2.6 2.6 1.3 iv;e 8.8 1 43 2.6 2.6 1.3 iv;e 10.1 1 47 2.6 2.6 1.3 iv;e 11.4 1 51 2.6 2.6 1.3 iv;e -16 6 36 11 2 11 sun;r -16 8 36 10 1.5 y gold;l -16 8 36 -7 8 36 0.8 iv;l -16 8 36 -9.63 8 42.36 0.8 iv;l -16 8 36 -15.99 8 45 0.8 iv;l -16 8 36 -22.36 8 42.37 0.8 iv;l -16 8 36 -25 8 36.01 0.8 iv;l -16 8 36 -22.38 8 29.65 0.8 iv;l -16 8 36 -16.02 8 27 0.8 iv;l -16 8 36 -9.65 8 29.62 0.8 iv;e 0 10 13 10 9 10 clay;l -4 10 8 -14 15 5 2 wood;l 4 10 8 14 15 5 2 wood;f 0 13 4 grin;l -5 -6 36 -12 -6 50 2 tea;l -12 -6 50 2 -6 46 2.5 moss;l -12 -6 50 -3.28 4.95 46 2.5 moss;l -12 -6 50 -15.13 7.65 46 2.5 moss;l -12 -6 50 -24.62 0.06 46 2.5 moss;l -12 -6 50 -24.6 -12.09 46 2.5 moss;l -12 -6 50 -15.09 -19.66 46 2.5 moss;l -12 -6 50 -3.24 -16.92 46 2.5 moss","type":["G","W"],"voxelBounds":{"radius":48,"height":82}},
  {"id":204,"key":282,"style":"spiral","recipe":"e 0 -4 10 13 13 10 tea;e 0 5 17 11 9 10 apr;f 0 17 4 wink;a 6 8 11 19 13 15 2.6 wood;a 19 13 15 18 13 26 2 wood;r 0 0 4 20 4 z gold;e -19 10 24 1.7 1.7 1.7 gold;e 19 10 24 1.7 1.7 1.7 gold;e -20.8 9 24.55 1.7 1.7 1.7 sun;e 20.8 9 24.55 1.7 1.7 1.7 sun;e -22.6 8 24.2 1.7 1.7 1.7 gold;e 22.6 8 24.2 1.7 1.7 1.7 gold;e -24.4 7 22.95 1.7 1.7 1.7 sun;e 24.4 7 22.95 1.7 1.7 1.7 sun;e -26.2 6 20.8 1.7 1.7 1.7 gold;e 26.2 6 20.8 1.7 1.7 1.7 gold;e -28 5 17.75 1.7 1.7 1.7 sun;e 28 5 17.75 1.7 1.7 1.7 sun;e -29.8 4 13.8 1.7 1.7 1.7 gold;e 29.8 4 13.8 1.7 1.7 1.7 gold;t 0 -14 1 6 20 20 1 wood;r 0 -14 4 20 1.6 z gold;t 0 -14 56 6 20 20 1 wood;r 0 -14 59 20 1.6 z gold;l -18 -23 6 -18 -23 57 1.8 tea;e -18 -23 9 3 3 3 gold;e -18 -23 54 3 3 3 gold;l -18 -5 6 -18 -5 57 1.8 tea;e -18 -5 9 3 3 3 gold;e -18 -5 54 3 3 3 gold;l 18 -23 6 18 -23 57 1.8 tea;e 18 -23 9 3 3 3 gold;e 18 -23 54 3 3 3 gold;l 18 -5 6 18 -5 57 1.8 tea;e 18 -5 9 3 3 3 gold;e 18 -5 54 3 3 3 gold;e 0 -14 18 14 13 14 glass;e 0 -14 45 14 13 14 glass;t 0 -14 7 12 13 1 1 sun;t 0 -14 32 14 1 13 1 clay;r 0 -14 31 4 2 z gold;l 0 -14 18 0 -14 33 1.2 sun;r 0 0 2 18 2 z gold;r 0 0 4 21 2 z tea;r 0 0 6 24 2 z gold;r 0 -14 62 17 2 z gold;e 0 -14 62 11 11 2 sun;v 0 -14 66 5 5 6 red;k 18 -5 31 4 4 4 gold","type":["B","D"],"voxelBounds":{"radius":48,"height":82}},
  {"id":205,"key":205,"style":"spiral","recipe":"e 0 -8 10 13 15 9 moss;l 0 -14 9 6 -23 7 4 moss;l 6 -23 7 15 -25 6 4 moss;l 15 -25 6 19 -21 5 4 moss;k 12 -7 4 5 7 4 lime;k 5 -5 17 3 3 3 lime;k 5 -10 16 3 3 3 lime;k 5 -15 15 3 3 3 lime;k 5 -20 14 3 3 3 lime;b 0 11 11 10 13 4 3 lime;b 0 12 15 8 12 1 1 berry;e 0 1 17 13 11 10 moss;e 0 3 17 10 2.4 4 moss;e 0 4 16.92 10 2.4 4 moss;e 0 5 16.84 10 2.4 4 moss;t -8 5 9.84 5 0.5 2 1 iv;t -8 4 14 4 1.7 0.3 1 iv;t 8 5 9.84 5 0.5 2 1 iv;t 8 4 14 4 1.7 0.3 1 iv;e 0 6 16.76 10 2.4 4 moss;e 0 7 16.68 10 2.4 4 moss;e 0 8 16.6 10 2.4 4 moss;e 0 9 16.52 10 2.4 4 moss;e 0 10 16.44 10 2.4 4 moss;t -8 10 9.44 5 0.5 2 1 iv;t -8 9 14 4 1.7 0.3 1 iv;t 8 10 9.44 5 0.5 2 1 iv;t 8 9 14 4 1.7 0.3 1 iv;e 0 11 16.36 10 2.4 4 moss;e 0 12 16.28 10 2.4 4 moss;e 0 13 16.2 10 2.4 4 moss;e 0 14 16.12 10 2.4 4 moss;e 0 15 16.04 10 2.4 4 moss;t -8 15 9.04 5 0.5 2 1 iv;t -8 14 14 4 1.7 0.3 1 iv;t 8 15 9.04 5 0.5 2 1 iv;t 8 14 14 4 1.7 0.3 1 iv;e 0 16 15.96 10 2.4 4 moss;e 0 17 15.88 10 2.4 4 moss;e 0 18 15.8 10 2.4 4 moss;e 0 19 15.72 10 2.4 4 moss;e 0 20 15.64 10 2.4 4 moss;t -8 20 8.64 5 0.5 2 1 iv;t -8 19 14 4 1.7 0.3 1 iv;t 8 20 8.64 5 0.5 2 1 iv;t 8 19 14 4 1.7 0.3 1 iv;e 0 21 15.56 10 2.4 4 moss;e 0 22 15.48 10 2.4 4 moss;e 0 23 15.4 10 2.4 4 moss;e 0 24 15.32 10 2.4 4 moss;k 5 23 19 2.5 3 2 lime;k 5 24 20 1.2 1.4 1 ink;k 12 -1 7 4 5 3 lime;a 10 -9 9 16 -12 4 3 moss;k 7 4 24 5 5 6 lime;k 7 8 25 3.4 2 4 iv;k 7 10 25 1.6 1 2.5 ink;k 9 -6 20 3 4 10 tea;l 0 -18 37 0 2 37 3 wood;r 0 -14 37 22 2.3 y wood;e 0 -14 37 5 3 5 gold;l 0 -14 37 0 -14 59 1.4 tea;l 0 -18 59 0 0 59 1.6 tan;l 0 -18 60 0 0 60 1.6 tan;l 0 -18 61 0 0 61 1.6 tan;l 0 -18 62 0 0 62 1.6 tan;l 0 -18 63 0 0 63 1.6 tan;l 0 -18 64 0 0 64 1.6 tan;e 0 -12 59 1.5 1.5 1.5 gold;l 0 -14 37 15.56 -14 52.56 1.4 tea;l 15.56 -18 52.56 15.56 0 52.56 1.6 tan;l 16.26 -18 53.26 16.26 0 53.26 1.6 tan;l 16.97 -18 53.97 16.97 0 53.97 1.6 tan;l 17.68 -18 54.68 17.68 0 54.68 1.6 tan;l 18.38 -18 55.38 18.38 0 55.38 1.6 tan;l 19.09 -18 56.09 19.09 0 56.09 1.6 tan;e 15.56 -12 52.56 1.5 1.5 1.5 gold;l 0 -14 37 22 -14 37 1.4 tea;l 22 -18 37 22 0 37 1.6 tan;l 23 -18 37 23 0 37 1.6 tan;l 24 -18 37 24 0 37 1.6 tan;l 25 -18 37 25 0 37 1.6 tan;l 26 -18 37 26 0 37 1.6 tan;l 27 -18 37 27 0 37 1.6 tan;e 22 -12 37 1.5 1.5 1.5 gold;l 0 -14 37 15.56 -14 21.44 1.4 tea;l 15.56 -18 21.44 15.56 0 21.44 1.6 tan;l 16.26 -18 20.74 16.26 0 20.74 1.6 tan;l 16.97 -18 20.03 16.97 0 20.03 1.6 tan;l 17.68 -18 19.32 17.68 0 19.32 1.6 tan;l 18.38 -18 18.62 18.38 0 18.62 1.6 tan;l 19.09 -18 17.91 19.09 0 17.91 1.6 tan;e 15.56 -12 21.44 1.5 1.5 1.5 gold;l 0 -14 37 0 -14 15 1.4 tea;l 0 -18 15 0 0 15 1.6 tan;l 0 -18 14 0 0 14 1.6 tan;l 0 -18 13 0 0 13 1.6 tan;l 0 -18 12 0 0 12 1.6 tan;l 0 -18 11 0 0 11 1.6 tan;l 0 -18 10 0 0 10 1.6 tan;e 0 -12 15 1.5 1.5 1.5 gold;l 0 -14 37 -15.56 -14 21.44 1.4 tea;l -15.56 -18 21.44 -15.56 0 21.44 1.6 tan;l -16.26 -18 20.74 -16.26 0 20.74 1.6 tan;l -16.97 -18 20.03 -16.97 0 20.03 1.6 tan;l -17.68 -18 19.32 -17.68 0 19.32 1.6 tan;l -18.38 -18 18.62 -18.38 0 18.62 1.6 tan;l -19.09 -18 17.91 -19.09 0 17.91 1.6 tan;e -15.56 -12 21.44 1.5 1.5 1.5 gold;l 0 -14 37 -22 -14 37 1.4 tea;l -22 -18 37 -22 0 37 1.6 tan;l -23 -18 37 -23 0 37 1.6 tan;l -24 -18 37 -24 0 37 1.6 tan;l -25 -18 37 -25 0 37 1.6 tan;l -26 -18 37 -26 0 37 1.6 tan;l -27 -18 37 -27 0 37 1.6 tan;e -22 -12 37 1.5 1.5 1.5 gold;l 0 -14 37 -15.56 -14 52.56 1.4 tea;l -15.56 -18 52.56 -15.56 0 52.56 1.6 tan;l -16.26 -18 53.26 -16.26 0 53.26 1.6 tan;l -16.97 -18 53.97 -16.97 0 53.97 1.6 tan;l -17.68 -18 54.68 -17.68 0 54.68 1.6 tan;l -18.38 -18 55.38 -18.38 0 55.38 1.6 tan;l -19.09 -18 56.09 -19.09 0 56.09 1.6 tan;e -15.56 -12 52.56 1.5 1.5 1.5 gold;r 0 -3 37 22 2.3 y wood;e 0 -3 37 5 3 5 gold;l 0 -3 37 0 -3 59 1.4 tea;l 0 -18 59 0 0 59 1.6 tan;l 0 -18 60 0 0 60 1.6 tan;l 0 -18 61 0 0 61 1.6 tan;l 0 -18 62 0 0 62 1.6 tan;l 0 -18 63 0 0 63 1.6 tan;l 0 -18 64 0 0 64 1.6 tan;e 0 -1 59 1.5 1.5 1.5 gold;l 0 -3 37 15.56 -3 52.56 1.4 tea;l 15.56 -18 52.56 15.56 0 52.56 1.6 tan;l 16.26 -18 53.26 16.26 0 53.26 1.6 tan;l 16.97 -18 53.97 16.97 0 53.97 1.6 tan;l 17.68 -18 54.68 17.68 0 54.68 1.6 tan;l 18.38 -18 55.38 18.38 0 55.38 1.6 tan;l 19.09 -18 56.09 19.09 0 56.09 1.6 tan;e 15.56 -1 52.56 1.5 1.5 1.5 gold;l 0 -3 37 22 -3 37 1.4 tea;l 22 -18 37 22 0 37 1.6 tan;l 23 -18 37 23 0 37 1.6 tan;l 24 -18 37 24 0 37 1.6 tan;l 25 -18 37 25 0 37 1.6 tan;l 26 -18 37 26 0 37 1.6 tan;l 27 -18 37 27 0 37 1.6 tan;e 22 -1 37 1.5 1.5 1.5 gold;l 0 -3 37 15.56 -3 21.44 1.4 tea;l 15.56 -18 21.44 15.56 0 21.44 1.6 tan;l 16.26 -18 20.74 16.26 0 20.74 1.6 tan;l 16.97 -18 20.03 16.97 0 20.03 1.6 tan;l 17.68 -18 19.32 17.68 0 19.32 1.6 tan;l 18.38 -18 18.62 18.38 0 18.62 1.6 tan;l 19.09 -18 17.91 19.09 0 17.91 1.6 tan;e 15.56 -1 21.44 1.5 1.5 1.5 gold;l 0 -3 37 0 -3 15 1.4 tea;l 0 -18 15 0 0 15 1.6 tan;l 0 -18 14 0 0 14 1.6 tan;l 0 -18 13 0 0 13 1.6 tan;l 0 -18 12 0 0 12 1.6 tan;l 0 -18 11 0 0 11 1.6 tan;l 0 -18 10 0 0 10 1.6 tan;e 0 -1 15 1.5 1.5 1.5 gold;l 0 -3 37 -15.56 -3 21.44 1.4 tea;l -15.56 -18 21.44 -15.56 0 21.44 1.6 tan;l -16.26 -18 20.74 -16.26 0 20.74 1.6 tan;l -16.97 -18 20.03 -16.97 0 20.03 1.6 tan;l -17.68 -18 19.32 -17.68 0 19.32 1.6 tan;l -18.38 -18 18.62 -18.38 0 18.62 1.6 tan;l -19.09 -18 17.91 -19.09 0 17.91 1.6 tan;e -15.56 -1 21.44 1.5 1.5 1.5 gold;l 0 -3 37 -22 -3 37 1.4 tea;l -22 -18 37 -22 0 37 1.6 tan;l -23 -18 37 -23 0 37 1.6 tan;l -24 -18 37 -24 0 37 1.6 tan;l -25 -18 37 -25 0 37 1.6 tan;l -26 -18 37 -26 0 37 1.6 tan;l -27 -18 37 -27 0 37 1.6 tan;e -22 -1 37 1.5 1.5 1.5 gold;l 0 -3 37 -15.56 -3 52.56 1.4 tea;l -15.56 -18 52.56 -15.56 0 52.56 1.6 tan;l -16.26 -18 53.26 -16.26 0 53.26 1.6 tan;l -16.97 -18 53.97 -16.97 0 53.97 1.6 tan;l -17.68 -18 54.68 -17.68 0 54.68 1.6 tan;l -18.38 -18 55.38 -18.38 0 55.38 1.6 tan;l -19.09 -18 56.09 -19.09 0 56.09 1.6 tan;e -15.56 -1 52.56 1.5 1.5 1.5 gold;l -26 -9 37 -29 -8 29 1.6 sky;l -29 -8 29 -29 -5 6 1.6 sky;e -27 -5 5 4 5 3 ice;l -25 -9 37 -28 -8 29 1.6 ice;l -28 -8 29 -28 -5 6 1.6 ice;e -25 -5 5 4 5 3 ice;l -24 -9 37 -27 -8 29 1.6 sky;l -27 -8 29 -27 -5 6 1.6 sky;e -23 -5 5 4 5 3 ice;l -23 -9 37 -26 -8 29 1.6 sky;l -26 -8 29 -26 -5 6 1.6 sky;e -21 -5 5 4 5 3 ice;e 0 -3 2 32 19 2 sky;l -20 -8 4 -27 -3 9 2 ice;l -27 -3 9 -32 -5 6 2 ice;l 20 -8 4 27 -3 9 2 ice;l 27 -3 9 32 -5 6 2 ice","type":["W","A"],"voxelBounds":{"radius":48,"height":82}},
  {"id":206,"key":256,"style":"bolt","recipe":"t 0 0 0 9 16 10 1 deep;r 0 0 8 11 2 z gold;l 0 -4 10 0 0 27 9 iv;e 0 6 30 11 9 10 iv;f 0 30 4 stern;e 0 13 23 7 6 4 ash;k 6 1 40 3 3 6 iv;e 0 -9 17 4 6 5 plum;e 0 -9 22 4 6 5 plum;e 0 -9 27 4 6 5 plum;e 0 -9 32 4 6 5 plum;e 0 -9 37 4 6 5 plum;a 6 -4 28 35 -4 43 3.1 ice;a 6 -4 28 32 -6 38 3.1 ice;a 6 -4 28 29 -8 33 3.1 ice;a 6 -4 28 26 -10 28 3.1 ice;a 6 -4 28 23 -12 23 3.1 ice;l 0 -6 36 0 -16 38 3 plum;l 0 -6 32 0 -18 33 3 plum;l 0 -6 28 0 -20 28 3 plum;l 0 -6 24 0 -22 23 3 plum;a 9 3 17 17 8 30 4 ash;a 17 8 30 22 12 23 3.6 iv;k 22 12 22 4 4 4 deep;v 0 8 39 4 3 7 gold;a 9 -4 27 39 -5 39 3 foam;a 9 -4 27 35 -5 44 3 foam;a 9 -4 27 31 -5 49 3 foam;a 9 -4 27 27 -5 54 3 foam;a 9 -4 27 23 -5 59 3 foam;a 5 -3 20 30 -8 37 2.5 gold","type":["S","V"],"voxelBounds":{"radius":48,"height":82}},
  {"id":207,"key":206,"style":"vent","recipe":"e 0 0 9 31 26 9 tea;e 26 0 7 6 5 6 wood;e 25 0 10 7 7 2.8 clay;e 24.45 0 11 6.86 6.86 2.8 clay;e 23.9 0 12 6.72 6.72 2.8 clay;e 23.35 0 13 6.58 6.58 2.8 clay;e 22.8 0 14 6.44 6.44 2.8 clay;e 22.25 0 15 6.3 6.3 2.8 clay;e 21.7 0 16 6.16 6.16 2.8 clay;e 21.15 0 17 6.02 6.02 2.8 clay;e 20.6 0 18 5.88 5.88 2.8 clay;e 20.05 0 19 5.74 5.74 2.8 clay;e 19.5 0 20 5.6 5.6 2.8 clay;e 18.95 0 21 5.46 5.46 2.8 clay;e 18.4 0 22 5.32 5.32 2.8 clay;e 17.85 0 23 5.18 5.18 2.8 clay;e 17.3 0 24 5.04 5.04 2.8 clay;e 16.75 0 25 4.9 4.9 2.8 clay;e 16.2 0 26 4.76 4.76 2.8 clay;e 15.65 0 27 4.62 4.62 2.8 clay;e 15.1 0 28 4.48 4.48 2.8 clay;e 14.55 0 29 4.34 4.34 2.8 clay;e 14 0 30 4.2 4.2 2.8 clay;e 13.45 0 31 4.06 4.06 2.8 clay;e 12.9 0 32 3.92 3.92 2.8 clay;e 12.35 0 33 3.78 3.78 2.8 clay;e 11.8 0 34 3.64 3.64 2.8 clay;e 11.25 0 35 3.5 3.5 2.8 clay;e 10.7 0 36 3.36 3.36 2.8 clay;e 10.15 0 37 3.22 3.22 2.8 clay;e 9.6 0 38 3.08 3.08 2.8 clay;e 23.43 9.55 7 6 5 6 clay;e 22.52 8.89 10 7 7 2.8 tea;e 22.03 8.7 11 6.86 6.86 2.8 tea;e 21.53 8.5 12 6.72 6.72 2.8 tea;e 21.04 8.31 13 6.58 6.58 2.8 tea;e 20.54 8.11 14 6.44 6.44 2.8 tea;e 20.05 7.92 15 6.3 6.3 2.8 tea;e 19.55 7.72 16 6.16 6.16 2.8 tea;e 19.06 7.52 17 6.02 6.02 2.8 tea;e 18.56 7.33 18 5.88 5.88 2.8 tea;e 18.06 7.13 19 5.74 5.74 2.8 tea;e 17.57 6.94 20 5.6 5.6 2.8 tea;e 17.07 6.74 21 5.46 5.46 2.8 tea;e 16.58 6.55 22 5.32 5.32 2.8 tea;e 16.08 6.35 23 5.18 5.18 2.8 tea;e 15.59 6.16 24 5.04 5.04 2.8 tea;e 15.09 5.96 25 4.9 4.9 2.8 tea;e 14.6 5.76 26 4.76 4.76 2.8 tea;e 14.1 5.57 27 4.62 4.62 2.8 tea;e 13.6 5.37 28 4.48 4.48 2.8 tea;e 13.11 5.18 29 4.34 4.34 2.8 tea;e 12.61 4.98 30 4.2 4.2 2.8 tea;e 12.12 4.79 31 4.06 4.06 2.8 tea;e 11.62 4.59 32 3.92 3.92 2.8 tea;e 11.13 4.39 33 3.78 3.78 2.8 tea;e 10.63 4.2 34 3.64 3.64 2.8 tea;e 10.14 4 35 3.5 3.5 2.8 tea;e 9.64 3.81 36 3.36 3.36 2.8 tea;e 9.14 3.61 37 3.22 3.22 2.8 tea;e 8.65 3.42 38 3.08 3.08 2.8 tea;e 16.21 17.2 7 6 5 6 wood;e 15.59 16.03 10 7 7 2.8 tea;e 15.24 15.67 11 6.86 6.86 2.8 tea;e 14.9 15.32 12 6.72 6.72 2.8 tea;e 14.56 14.97 13 6.58 6.58 2.8 tea;e 14.22 14.62 14 6.44 6.44 2.8 tea;e 13.87 14.26 15 6.3 6.3 2.8 tea;e 13.53 13.91 16 6.16 6.16 2.8 tea;e 13.19 13.56 17 6.02 6.02 2.8 tea;e 12.84 13.21 18 5.88 5.88 2.8 tea;e 12.5 12.85 19 5.74 5.74 2.8 tea;e 12.16 12.5 20 5.6 5.6 2.8 tea;e 11.82 12.15 21 5.46 5.46 2.8 tea;e 11.47 11.8 22 5.32 5.32 2.8 tea;e 11.13 11.44 23 5.18 5.18 2.8 tea;e 10.79 11.09 24 5.04 5.04 2.8 tea;e 10.44 10.74 25 4.9 4.9 2.8 tea;e 10.1 10.39 26 4.76 4.76 2.8 tea;e 9.76 10.03 27 4.62 4.62 2.8 tea;e 9.41 9.68 28 4.48 4.48 2.8 tea;e 9.07 9.33 29 4.34 4.34 2.8 tea;e 8.73 8.98 30 4.2 4.2 2.8 tea;e 8.39 8.62 31 4.06 4.06 2.8 tea;e 8.04 8.27 32 3.92 3.92 2.8 tea;e 7.7 7.92 33 3.78 3.78 2.8 tea;e 7.36 7.57 34 3.64 3.64 2.8 tea;e 7.01 7.21 35 3.5 3.5 2.8 tea;e 6.67 6.86 36 3.36 3.36 2.8 tea;e 6.33 6.51 37 3.22 3.22 2.8 tea;e 5.99 6.15 38 3.08 3.08 2.8 tea;e 5.79 21.45 7 6 5 6 clay;e 5.56 19.99 10 7 7 2.8 clay;e 5.44 19.55 11 6.86 6.86 2.8 clay;e 5.32 19.11 12 6.72 6.72 2.8 clay;e 5.2 18.67 13 6.58 6.58 2.8 clay;e 5.07 18.23 14 6.44 6.44 2.8 clay;e 4.95 17.79 15 6.3 6.3 2.8 clay;e 4.83 17.35 16 6.16 6.16 2.8 clay;e 4.71 16.91 17 6.02 6.02 2.8 clay;e 4.58 16.47 18 5.88 5.88 2.8 clay;e 4.46 16.03 19 5.74 5.74 2.8 clay;e 4.34 15.59 20 5.6 5.6 2.8 clay;e 4.22 15.15 21 5.46 5.46 2.8 clay;e 4.09 14.71 22 5.32 5.32 2.8 clay;e 3.97 14.27 23 5.18 5.18 2.8 clay;e 3.85 13.83 24 5.04 5.04 2.8 clay;e 3.73 13.39 25 4.9 4.9 2.8 clay;e 3.6 12.95 26 4.76 4.76 2.8 clay;e 3.48 12.51 27 4.62 4.62 2.8 clay;e 3.36 12.07 28 4.48 4.48 2.8 clay;e 3.24 11.63 29 4.34 4.34 2.8 clay;e 3.12 11.19 30 4.2 4.2 2.8 clay;e 2.99 10.75 31 4.06 4.06 2.8 clay;e 2.87 10.31 32 3.92 3.92 2.8 clay;e 2.75 9.87 33 3.78 3.78 2.8 clay;e 2.63 9.43 34 3.64 3.64 2.8 clay;e 2.5 8.99 35 3.5 3.5 2.8 clay;e 2.38 8.55 36 3.36 3.36 2.8 clay;e 2.26 8.11 37 3.22 3.22 2.8 clay;e 2.14 7.67 38 3.08 3.08 2.8 clay;e -5.79 21.45 7 6 5 6 wood;e -5.56 19.99 10 7 7 2.8 tea;e -5.44 19.55 11 6.86 6.86 2.8 tea;e -5.32 19.11 12 6.72 6.72 2.8 tea;e -5.2 18.67 13 6.58 6.58 2.8 tea;e -5.07 18.23 14 6.44 6.44 2.8 tea;e -4.95 17.79 15 6.3 6.3 2.8 tea;e -4.83 17.35 16 6.16 6.16 2.8 tea;e -4.71 16.91 17 6.02 6.02 2.8 tea;e -4.58 16.47 18 5.88 5.88 2.8 tea;e -4.46 16.03 19 5.74 5.74 2.8 tea;e -4.34 15.59 20 5.6 5.6 2.8 tea;e -4.22 15.15 21 5.46 5.46 2.8 tea;e -4.09 14.71 22 5.32 5.32 2.8 tea;e -3.97 14.27 23 5.18 5.18 2.8 tea;e -3.85 13.83 24 5.04 5.04 2.8 tea;e -3.73 13.39 25 4.9 4.9 2.8 tea;e -3.6 12.95 26 4.76 4.76 2.8 tea;e -3.48 12.51 27 4.62 4.62 2.8 tea;e -3.36 12.07 28 4.48 4.48 2.8 tea;e -3.24 11.63 29 4.34 4.34 2.8 tea;e -3.12 11.19 30 4.2 4.2 2.8 tea;e -2.99 10.75 31 4.06 4.06 2.8 tea;e -2.87 10.31 32 3.92 3.92 2.8 tea;e -2.75 9.87 33 3.78 3.78 2.8 tea;e -2.63 9.43 34 3.64 3.64 2.8 tea;e -2.5 8.99 35 3.5 3.5 2.8 tea;e -2.38 8.55 36 3.36 3.36 2.8 tea;e -2.26 8.11 37 3.22 3.22 2.8 tea;e -2.14 7.67 38 3.08 3.08 2.8 tea;e -16.21 17.2 7 6 5 6 clay;e -15.59 16.03 10 7 7 2.8 tea;e -15.24 15.67 11 6.86 6.86 2.8 tea;e -14.9 15.32 12 6.72 6.72 2.8 tea;e -14.56 14.97 13 6.58 6.58 2.8 tea;e -14.22 14.62 14 6.44 6.44 2.8 tea;e -13.87 14.26 15 6.3 6.3 2.8 tea;e -13.53 13.91 16 6.16 6.16 2.8 tea;e -13.19 13.56 17 6.02 6.02 2.8 tea;e -12.84 13.21 18 5.88 5.88 2.8 tea;e -12.5 12.85 19 5.74 5.74 2.8 tea;e -12.16 12.5 20 5.6 5.6 2.8 tea;e -11.82 12.15 21 5.46 5.46 2.8 tea;e -11.47 11.8 22 5.32 5.32 2.8 tea;e -11.13 11.44 23 5.18 5.18 2.8 tea;e -10.79 11.09 24 5.04 5.04 2.8 tea;e -10.44 10.74 25 4.9 4.9 2.8 tea;e -10.1 10.39 26 4.76 4.76 2.8 tea;e -9.76 10.03 27 4.62 4.62 2.8 tea;e -9.41 9.68 28 4.48 4.48 2.8 tea;e -9.07 9.33 29 4.34 4.34 2.8 tea;e -8.73 8.98 30 4.2 4.2 2.8 tea;e -8.39 8.62 31 4.06 4.06 2.8 tea;e -8.04 8.27 32 3.92 3.92 2.8 tea;e -7.7 7.92 33 3.78 3.78 2.8 tea;e -7.36 7.57 34 3.64 3.64 2.8 tea;e -7.01 7.21 35 3.5 3.5 2.8 tea;e -6.67 6.86 36 3.36 3.36 2.8 tea;e -6.33 6.51 37 3.22 3.22 2.8 tea;e -5.99 6.15 38 3.08 3.08 2.8 tea;e -23.43 9.55 7 6 5 6 wood;e -22.52 8.89 10 7 7 2.8 clay;e -22.03 8.7 11 6.86 6.86 2.8 clay;e -21.53 8.5 12 6.72 6.72 2.8 clay;e -21.04 8.31 13 6.58 6.58 2.8 clay;e -20.54 8.11 14 6.44 6.44 2.8 clay;e -20.05 7.92 15 6.3 6.3 2.8 clay;e -19.55 7.72 16 6.16 6.16 2.8 clay;e -19.06 7.52 17 6.02 6.02 2.8 clay;e -18.56 7.33 18 5.88 5.88 2.8 clay;e -18.06 7.13 19 5.74 5.74 2.8 clay;e -17.57 6.94 20 5.6 5.6 2.8 clay;e -17.07 6.74 21 5.46 5.46 2.8 clay;e -16.58 6.55 22 5.32 5.32 2.8 clay;e -16.08 6.35 23 5.18 5.18 2.8 clay;e -15.59 6.16 24 5.04 5.04 2.8 clay;e -15.09 5.96 25 4.9 4.9 2.8 clay;e -14.6 5.76 26 4.76 4.76 2.8 clay;e -14.1 5.57 27 4.62 4.62 2.8 clay;e -13.6 5.37 28 4.48 4.48 2.8 clay;e -13.11 5.18 29 4.34 4.34 2.8 clay;e -12.61 4.98 30 4.2 4.2 2.8 clay;e -12.12 4.79 31 4.06 4.06 2.8 clay;e -11.62 4.59 32 3.92 3.92 2.8 clay;e -11.13 4.39 33 3.78 3.78 2.8 clay;e -10.63 4.2 34 3.64 3.64 2.8 clay;e -10.14 4 35 3.5 3.5 2.8 clay;e -9.64 3.81 36 3.36 3.36 2.8 clay;e -9.14 3.61 37 3.22 3.22 2.8 clay;e -8.65 3.42 38 3.08 3.08 2.8 clay;e -26 0 7 6 5 6 clay;e -25 0 10 7 7 2.8 tea;e -24.45 0 11 6.86 6.86 2.8 tea;e -23.9 0 12 6.72 6.72 2.8 tea;e -23.35 0 13 6.58 6.58 2.8 tea;e -22.8 0 14 6.44 6.44 2.8 tea;e -22.25 0 15 6.3 6.3 2.8 tea;e -21.7 0 16 6.16 6.16 2.8 tea;e -21.15 0 17 6.02 6.02 2.8 tea;e -20.6 0 18 5.88 5.88 2.8 tea;e -20.05 0 19 5.74 5.74 2.8 tea;e -19.5 0 20 5.6 5.6 2.8 tea;e -18.95 0 21 5.46 5.46 2.8 tea;e -18.4 0 22 5.32 5.32 2.8 tea;e -17.85 0 23 5.18 5.18 2.8 tea;e -17.3 0 24 5.04 5.04 2.8 tea;e -16.75 0 25 4.9 4.9 2.8 tea;e -16.2 0 26 4.76 4.76 2.8 tea;e -15.65 0 27 4.62 4.62 2.8 tea;e -15.1 0 28 4.48 4.48 2.8 tea;e -14.55 0 29 4.34 4.34 2.8 tea;e -14 0 30 4.2 4.2 2.8 tea;e -13.45 0 31 4.06 4.06 2.8 tea;e -12.9 0 32 3.92 3.92 2.8 tea;e -12.35 0 33 3.78 3.78 2.8 tea;e -11.8 0 34 3.64 3.64 2.8 tea;e -11.25 0 35 3.5 3.5 2.8 tea;e -10.7 0 36 3.36 3.36 2.8 tea;e -10.15 0 37 3.22 3.22 2.8 tea;e -9.6 0 38 3.08 3.08 2.8 tea;e -23.43 -9.55 7 6 5 6 wood;e -22.52 -8.89 10 7 7 2.8 tea;e -22.03 -8.7 11 6.86 6.86 2.8 tea;e -21.53 -8.5 12 6.72 6.72 2.8 tea;e -21.04 -8.31 13 6.58 6.58 2.8 tea;e -20.54 -8.11 14 6.44 6.44 2.8 tea;e -20.05 -7.92 15 6.3 6.3 2.8 tea;e -19.55 -7.72 16 6.16 6.16 2.8 tea;e -19.06 -7.52 17 6.02 6.02 2.8 tea;e -18.56 -7.33 18 5.88 5.88 2.8 tea;e -18.06 -7.13 19 5.74 5.74 2.8 tea;e -17.57 -6.94 20 5.6 5.6 2.8 tea;e -17.07 -6.74 21 5.46 5.46 2.8 tea;e -16.58 -6.55 22 5.32 5.32 2.8 tea;e -16.08 -6.35 23 5.18 5.18 2.8 tea;e -15.59 -6.16 24 5.04 5.04 2.8 tea;e -15.09 -5.96 25 4.9 4.9 2.8 tea;e -14.6 -5.76 26 4.76 4.76 2.8 tea;e -14.1 -5.57 27 4.62 4.62 2.8 tea;e -13.6 -5.37 28 4.48 4.48 2.8 tea;e -13.11 -5.18 29 4.34 4.34 2.8 tea;e -12.61 -4.98 30 4.2 4.2 2.8 tea;e -12.12 -4.79 31 4.06 4.06 2.8 tea;e -11.62 -4.59 32 3.92 3.92 2.8 tea;e -11.13 -4.39 33 3.78 3.78 2.8 tea;e -10.63 -4.2 34 3.64 3.64 2.8 tea;e -10.14 -4 35 3.5 3.5 2.8 tea;e -9.64 -3.81 36 3.36 3.36 2.8 tea;e -9.14 -3.61 37 3.22 3.22 2.8 tea;e -8.65 -3.42 38 3.08 3.08 2.8 tea;e -16.21 -17.2 7 6 5 6 clay;e -15.59 -16.03 10 7 7 2.8 clay;e -15.24 -15.67 11 6.86 6.86 2.8 clay;e -14.9 -15.32 12 6.72 6.72 2.8 clay;e -14.56 -14.97 13 6.58 6.58 2.8 clay;e -14.22 -14.62 14 6.44 6.44 2.8 clay;e -13.87 -14.26 15 6.3 6.3 2.8 clay;e -13.53 -13.91 16 6.16 6.16 2.8 clay;e -13.19 -13.56 17 6.02 6.02 2.8 clay;e -12.84 -13.21 18 5.88 5.88 2.8 clay;e -12.5 -12.85 19 5.74 5.74 2.8 clay;e -12.16 -12.5 20 5.6 5.6 2.8 clay;e -11.82 -12.15 21 5.46 5.46 2.8 clay;e -11.47 -11.8 22 5.32 5.32 2.8 clay;e -11.13 -11.44 23 5.18 5.18 2.8 clay;e -10.79 -11.09 24 5.04 5.04 2.8 clay;e -10.44 -10.74 25 4.9 4.9 2.8 clay;e -10.1 -10.39 26 4.76 4.76 2.8 clay;e -9.76 -10.03 27 4.62 4.62 2.8 clay;e -9.41 -9.68 28 4.48 4.48 2.8 clay;e -9.07 -9.33 29 4.34 4.34 2.8 clay;e -8.73 -8.98 30 4.2 4.2 2.8 clay;e -8.39 -8.62 31 4.06 4.06 2.8 clay;e -8.04 -8.27 32 3.92 3.92 2.8 clay;e -7.7 -7.92 33 3.78 3.78 2.8 clay;e -7.36 -7.57 34 3.64 3.64 2.8 clay;e -7.01 -7.21 35 3.5 3.5 2.8 clay;e -6.67 -6.86 36 3.36 3.36 2.8 clay;e -6.33 -6.51 37 3.22 3.22 2.8 clay;e -5.99 -6.15 38 3.08 3.08 2.8 clay;e -5.79 -21.45 7 6 5 6 wood;e -5.56 -19.99 10 7 7 2.8 tea;e -5.44 -19.55 11 6.86 6.86 2.8 tea;e -5.32 -19.11 12 6.72 6.72 2.8 tea;e -5.2 -18.67 13 6.58 6.58 2.8 tea;e -5.07 -18.23 14 6.44 6.44 2.8 tea;e -4.95 -17.79 15 6.3 6.3 2.8 tea;e -4.83 -17.35 16 6.16 6.16 2.8 tea;e -4.71 -16.91 17 6.02 6.02 2.8 tea;e -4.58 -16.47 18 5.88 5.88 2.8 tea;e -4.46 -16.03 19 5.74 5.74 2.8 tea;e -4.34 -15.59 20 5.6 5.6 2.8 tea;e -4.22 -15.15 21 5.46 5.46 2.8 tea;e -4.09 -14.71 22 5.32 5.32 2.8 tea;e -3.97 -14.27 23 5.18 5.18 2.8 tea;e -3.85 -13.83 24 5.04 5.04 2.8 tea;e -3.73 -13.39 25 4.9 4.9 2.8 tea;e -3.6 -12.95 26 4.76 4.76 2.8 tea;e -3.48 -12.51 27 4.62 4.62 2.8 tea;e -3.36 -12.07 28 4.48 4.48 2.8 tea;e -3.24 -11.63 29 4.34 4.34 2.8 tea;e -3.12 -11.19 30 4.2 4.2 2.8 tea;e -2.99 -10.75 31 4.06 4.06 2.8 tea;e -2.87 -10.31 32 3.92 3.92 2.8 tea;e -2.75 -9.87 33 3.78 3.78 2.8 tea;e -2.63 -9.43 34 3.64 3.64 2.8 tea;e -2.5 -8.99 35 3.5 3.5 2.8 tea;e -2.38 -8.55 36 3.36 3.36 2.8 tea;e -2.26 -8.11 37 3.22 3.22 2.8 tea;e -2.14 -7.67 38 3.08 3.08 2.8 tea;e 5.79 -21.45 7 6 5 6 clay;e 5.56 -19.99 10 7 7 2.8 tea;e 5.44 -19.55 11 6.86 6.86 2.8 tea;e 5.32 -19.11 12 6.72 6.72 2.8 tea;e 5.2 -18.67 13 6.58 6.58 2.8 tea;e 5.07 -18.23 14 6.44 6.44 2.8 tea;e 4.95 -17.79 15 6.3 6.3 2.8 tea;e 4.83 -17.35 16 6.16 6.16 2.8 tea;e 4.71 -16.91 17 6.02 6.02 2.8 tea;e 4.58 -16.47 18 5.88 5.88 2.8 tea;e 4.46 -16.03 19 5.74 5.74 2.8 tea;e 4.34 -15.59 20 5.6 5.6 2.8 tea;e 4.22 -15.15 21 5.46 5.46 2.8 tea;e 4.09 -14.71 22 5.32 5.32 2.8 tea;e 3.97 -14.27 23 5.18 5.18 2.8 tea;e 3.85 -13.83 24 5.04 5.04 2.8 tea;e 3.73 -13.39 25 4.9 4.9 2.8 tea;e 3.6 -12.95 26 4.76 4.76 2.8 tea;e 3.48 -12.51 27 4.62 4.62 2.8 tea;e 3.36 -12.07 28 4.48 4.48 2.8 tea;e 3.24 -11.63 29 4.34 4.34 2.8 tea;e 3.12 -11.19 30 4.2 4.2 2.8 tea;e 2.99 -10.75 31 4.06 4.06 2.8 tea;e 2.87 -10.31 32 3.92 3.92 2.8 tea;e 2.75 -9.87 33 3.78 3.78 2.8 tea;e 2.63 -9.43 34 3.64 3.64 2.8 tea;e 2.5 -8.99 35 3.5 3.5 2.8 tea;e 2.38 -8.55 36 3.36 3.36 2.8 tea;e 2.26 -8.11 37 3.22 3.22 2.8 tea;e 2.14 -7.67 38 3.08 3.08 2.8 tea;e 16.21 -17.2 7 6 5 6 wood;e 15.59 -16.03 10 7 7 2.8 clay;e 15.24 -15.67 11 6.86 6.86 2.8 clay;e 14.9 -15.32 12 6.72 6.72 2.8 clay;e 14.56 -14.97 13 6.58 6.58 2.8 clay;e 14.22 -14.62 14 6.44 6.44 2.8 clay;e 13.87 -14.26 15 6.3 6.3 2.8 clay;e 13.53 -13.91 16 6.16 6.16 2.8 clay;e 13.19 -13.56 17 6.02 6.02 2.8 clay;e 12.84 -13.21 18 5.88 5.88 2.8 clay;e 12.5 -12.85 19 5.74 5.74 2.8 clay;e 12.16 -12.5 20 5.6 5.6 2.8 clay;e 11.82 -12.15 21 5.46 5.46 2.8 clay;e 11.47 -11.8 22 5.32 5.32 2.8 clay;e 11.13 -11.44 23 5.18 5.18 2.8 clay;e 10.79 -11.09 24 5.04 5.04 2.8 clay;e 10.44 -10.74 25 4.9 4.9 2.8 clay;e 10.1 -10.39 26 4.76 4.76 2.8 clay;e 9.76 -10.03 27 4.62 4.62 2.8 clay;e 9.41 -9.68 28 4.48 4.48 2.8 clay;e 9.07 -9.33 29 4.34 4.34 2.8 clay;e 8.73 -8.98 30 4.2 4.2 2.8 clay;e 8.39 -8.62 31 4.06 4.06 2.8 clay;e 8.04 -8.27 32 3.92 3.92 2.8 clay;e 7.7 -7.92 33 3.78 3.78 2.8 clay;e 7.36 -7.57 34 3.64 3.64 2.8 clay;e 7.01 -7.21 35 3.5 3.5 2.8 clay;e 6.67 -6.86 36 3.36 3.36 2.8 clay;e 6.33 -6.51 37 3.22 3.22 2.8 clay;e 5.99 -6.15 38 3.08 3.08 2.8 clay;e 23.43 -9.55 7 6 5 6 clay;e 22.52 -8.89 10 7 7 2.8 tea;e 22.03 -8.7 11 6.86 6.86 2.8 tea;e 21.53 -8.5 12 6.72 6.72 2.8 tea;e 21.04 -8.31 13 6.58 6.58 2.8 tea;e 20.54 -8.11 14 6.44 6.44 2.8 tea;e 20.05 -7.92 15 6.3 6.3 2.8 tea;e 19.55 -7.72 16 6.16 6.16 2.8 tea;e 19.06 -7.52 17 6.02 6.02 2.8 tea;e 18.56 -7.33 18 5.88 5.88 2.8 tea;e 18.06 -7.13 19 5.74 5.74 2.8 tea;e 17.57 -6.94 20 5.6 5.6 2.8 tea;e 17.07 -6.74 21 5.46 5.46 2.8 tea;e 16.58 -6.55 22 5.32 5.32 2.8 tea;e 16.08 -6.35 23 5.18 5.18 2.8 tea;e 15.59 -6.16 24 5.04 5.04 2.8 tea;e 15.09 -5.96 25 4.9 4.9 2.8 tea;e 14.6 -5.76 26 4.76 4.76 2.8 tea;e 14.1 -5.57 27 4.62 4.62 2.8 tea;e 13.6 -5.37 28 4.48 4.48 2.8 tea;e 13.11 -5.18 29 4.34 4.34 2.8 tea;e 12.61 -4.98 30 4.2 4.2 2.8 tea;e 12.12 -4.79 31 4.06 4.06 2.8 tea;e 11.62 -4.59 32 3.92 3.92 2.8 tea;e 11.13 -4.39 33 3.78 3.78 2.8 tea;e 10.63 -4.2 34 3.64 3.64 2.8 tea;e 10.14 -4 35 3.5 3.5 2.8 tea;e 9.64 -3.81 36 3.36 3.36 2.8 tea;e 9.14 -3.61 37 3.22 3.22 2.8 tea;e 8.65 -3.42 38 3.08 3.08 2.8 tea;e 0 0 38 13 11 3 red;r 0 0 39 10 2 z sun;e 11 0 39 2.5 2.5 2 red;e 13 0 40 1.2 1.2 1.5 sun;e 11.6 0.37 38 2.5 2.5 2 red;e 13.6 0.43 39 1.2 1.2 1.5 sun;e 12.19 0.67 37 2.5 2.5 2 red;e 14.19 0.78 38 1.2 1.2 1.5 sun;e 12.79 0.84 36 2.5 2.5 2 red;e 14.78 0.97 37 1.2 1.2 1.5 sun;e 13.4 0.8 35 2.5 2.5 2 red;e 15.4 0.92 36 1.2 1.2 1.5 sun;e 14.03 0.55 34 2.5 2.5 2 red;e 16.03 0.63 35 1.2 1.2 1.5 sun;e 14.66 0.14 33 2.5 2.5 2 red;e 16.66 0.15 34 1.2 1.2 1.5 sun;e 15.26 -0.35 32 2.5 2.5 2 red;e 17.26 -0.4 33 1.2 1.2 1.5 sun;e 15.85 -0.79 31 2.5 2.5 2 red;e 17.85 -0.89 32 1.2 1.2 1.5 sun;e 16.44 -1.06 30 2.5 2.5 2 red;e 18.43 -1.18 31 1.2 1.2 1.5 sun;e 17.05 -1.07 29 2.5 2.5 2 red;e 19.04 -1.2 30 1.2 1.2 1.5 sun;e 17.68 -0.82 28 2.5 2.5 2 red;e 19.68 -0.91 29 1.2 1.2 1.5 sun;e 18.32 -0.34 27 2.5 2.5 2 red;e 20.31 -0.37 28 1.2 1.2 1.5 sun;e 18.93 0.27 26 2.5 2.5 2 red;e 20.93 0.3 27 1.2 1.2 1.5 sun;e 1 0 39 4 4 4 sun;e 1.32 0 40.68 3.86 3.86 3.86 sun;e 1.64 0 42.3 3.72 3.72 3.72 sun;e 1.96 0 43.88 3.58 3.58 3.58 sun;e 2.28 0 45.4 3.44 3.44 3.44 sun;e 2.6 0 46.88 3.3 3.3 3.3 sun;e 2.92 0 48.3 3.16 3.16 3.16 sun;e 3.24 0 49.68 3.02 3.02 3.02 sun;e 3.56 0 51 2.88 2.88 2.88 sun;e 3.88 0 52.28 2.74 2.74 2.74 sun;e 4.2 0 53.5 2.6 2.6 2.6 sun;e 4.52 0 54.68 2.46 2.46 2.46 sun;e 4.84 0 55.8 2.32 2.32 2.32 sun;e 5.16 0 56.87 2.18 2.18 2.18 sun;e 5.48 0 57.9 2.04 2.04 2.04 sun;e 5.8 0 58.88 1.9 1.9 1.9 sun;e 6.12 0 59.8 1.76 1.76 1.76 sun;e 6.44 0 60.68 1.62 1.62 1.62 sun;e 6.76 0 61.5 1.48 1.48 1.48 sun;e 6.85 7.05 39 2.5 2.5 2 red;e 8.1 8.34 40 1.2 1.2 1.5 sun;e 6.88 7.67 38 2.5 2.5 2 red;e 8.07 8.99 39 1.2 1.2 1.5 sun;e 6.96 8.24 37 2.5 2.5 2 red;e 8.09 9.59 38 1.2 1.2 1.5 sun;e 7.17 8.72 36 2.5 2.5 2 red;e 8.29 10.08 37 1.2 1.2 1.5 sun;e 7.59 9.1 35 2.5 2.5 2 red;e 8.72 10.45 36 1.2 1.2 1.5 sun;e 8.22 9.34 34 2.5 2.5 2 red;e 9.39 10.67 35 1.2 1.2 1.5 sun;e 9.01 9.49 33 2.5 2.5 2 red;e 10.23 10.78 34 1.2 1.2 1.5 sun;e 9.85 9.57 32 2.5 2.5 2 red;e 11.14 10.82 33 1.2 1.2 1.5 sun;e 10.63 9.67 31 2.5 2.5 2 red;e 11.97 10.89 32 1.2 1.2 1.5 sun;e 11.25 9.88 30 2.5 2.5 2 red;e 12.62 11.08 31 1.2 1.2 1.5 sun;e 11.65 10.26 29 2.5 2.5 2 red;e 13.01 11.46 30 1.2 1.2 1.5 sun;e 11.8 10.83 28 2.5 2.5 2 red;e 13.13 12.05 29 1.2 1.2 1.5 sun;e 11.73 11.54 27 2.5 2.5 2 red;e 13.01 12.8 28 1.2 1.2 1.5 sun;e 11.54 12.3 26 2.5 2.5 2 red;e 12.76 13.6 27 1.2 1.2 1.5 sun;e 11.36 13.04 25 2.5 2.5 2 red;e 12.52 14.37 26 1.2 1.2 1.5 sun;e 11.34 13.66 24 2.5 2.5 2 red;e 12.47 15.01 25 1.2 1.2 1.5 sun;e 11.61 14.11 23 2.5 2.5 2 red;e 12.73 15.47 24 1.2 1.2 1.5 sun;e 12.22 14.37 22 2.5 2.5 2 red;e 13.37 15.72 23 1.2 1.2 1.5 sun;e 0.62 0.78 39 4 4 4 red;e 1.18 1.49 40.92 3.86 3.86 3.86 red;e 1.74 2.19 42.68 3.72 3.72 3.72 red;e 2.31 2.89 44.28 3.58 3.58 3.58 red;e 2.87 3.6 45.72 3.44 3.44 3.44 red;e 3.43 4.3 47 3.3 3.3 3.3 red;e 3.99 5.01 48.12 3.16 3.16 3.16 red;e 4.55 5.71 49.08 3.02 3.02 3.02 red;e 5.11 6.41 49.88 2.88 2.88 2.88 red;e 5.67 7.12 50.52 2.74 2.74 2.74 red;e 6.23 7.82 51 2.6 2.6 2.6 red;e 6.79 8.52 51.32 2.46 2.46 2.46 red;e 7.35 9.23 51.48 2.32 2.32 2.32 red;e 7.91 9.93 51.48 2.18 2.18 2.18 red;e 8.48 10.64 51.32 2.04 2.04 2.04 red;e 9.04 11.34 51 1.9 1.9 1.9 red;e 9.6 12.04 50.52 1.76 1.76 1.76 red;e 10.16 12.75 49.88 1.62 1.62 1.62 red;e 10.72 13.45 49.08 1.48 1.48 1.48 red;e -2.46 8.79 39 2.5 2.5 2 red;e -2.9 10.39 40 1.2 1.2 1.5 sun;e -3.02 9.19 38 2.5 2.5 2 red;e -3.55 10.77 39 1.2 1.2 1.5 sun;e -3.52 9.59 37 2.5 2.5 2 red;e -4.1 11.17 38 1.2 1.2 1.5 sun;e -3.85 10.04 36 2.5 2.5 2 red;e -4.45 11.6 37 1.2 1.2 1.5 sun;e -3.95 10.54 35 2.5 2.5 2 red;e -4.53 12.1 36 1.2 1.2 1.5 sun;e -3.79 11.09 34 2.5 2.5 2 red;e -4.33 12.67 35 1.2 1.2 1.5 sun;e -3.43 11.69 33 2.5 2.5 2 red;e -3.9 13.28 34 1.2 1.2 1.5 sun;e -2.99 12.28 32 2.5 2.5 2 red;e -3.38 13.89 33 1.2 1.2 1.5 sun;e -2.6 12.85 31 2.5 2.5 2 red;e -2.93 14.46 32 1.2 1.2 1.5 sun;e -2.42 13.38 30 2.5 2.5 2 red;e -2.71 15 31 1.2 1.2 1.5 sun;e -2.53 13.87 29 2.5 2.5 2 red;e -2.83 15.49 30 1.2 1.2 1.5 sun;e -2.97 14.32 28 2.5 2.5 2 red;e -3.31 15.93 29 1.2 1.2 1.5 sun;e -3.69 14.71 27 2.5 2.5 2 red;e -4.09 16.32 28 1.2 1.2 1.5 sun;e -4.54 15.07 26 2.5 2.5 2 red;e -5.02 16.66 27 1.2 1.2 1.5 sun;e -5.36 15.41 25 2.5 2.5 2 red;e -5.91 16.99 26 1.2 1.2 1.5 sun;e -5.96 15.78 24 2.5 2.5 2 red;e -6.55 17.35 25 1.2 1.2 1.5 sun;e -6.22 16.24 23 2.5 2.5 2 red;e -6.82 17.81 24 1.2 1.2 1.5 sun;e -6.09 16.8 22 2.5 2.5 2 red;e -6.66 18.37 23 1.2 1.2 1.5 sun;e -5.61 17.43 21 2.5 2.5 2 red;e -6.12 19.01 22 1.2 1.2 1.5 sun;e -4.91 18.08 20 2.5 2.5 2 red;e -5.35 19.68 21 1.2 1.2 1.5 sun;e -4.19 18.71 19 2.5 2.5 2 red;e -4.55 20.32 20 1.2 1.2 1.5 sun;e -3.67 19.29 18 2.5 2.5 2 red;e -3.98 20.91 19 1.2 1.2 1.5 sun;e -0.22 0.97 39 4 4 4 sun;e -0.29 1.29 40.68 3.86 3.86 3.86 sun;e -0.37 1.6 42.3 3.72 3.72 3.72 sun;e -0.44 1.91 43.88 3.58 3.58 3.58 sun;e -0.51 2.22 45.4 3.44 3.44 3.44 sun;e -0.58 2.53 46.88 3.3 3.3 3.3 sun;e -0.65 2.85 48.3 3.16 3.16 3.16 sun;e -0.72 3.16 49.68 3.02 3.02 3.02 sun;e -0.79 3.47 51 2.88 2.88 2.88 sun;e -0.87 3.78 52.28 2.74 2.74 2.74 sun;e -0.94 4.09 53.5 2.6 2.6 2.6 sun;e -1.01 4.41 54.68 2.46 2.46 2.46 sun;e -1.08 4.72 55.8 2.32 2.32 2.32 sun;e -1.15 5.03 56.87 2.18 2.18 2.18 sun;e -1.22 5.34 57.9 2.04 2.04 2.04 sun;e -1.3 5.65 58.88 1.9 1.9 1.9 sun;e -1.37 5.97 59.8 1.76 1.76 1.76 sun;e -1.44 6.28 60.68 1.62 1.62 1.62 sun;e -1.51 6.59 61.5 1.48 1.48 1.48 sun;e -9.92 3.9 39 2.5 2.5 2 red;e -11.72 4.61 40 1.2 1.2 1.5 sun;e -10.65 3.79 38 2.5 2.5 2 red;e -12.49 4.44 39 1.2 1.2 1.5 sun;e -11.35 3.72 37 2.5 2.5 2 red;e -13.2 4.33 38 1.2 1.2 1.5 sun;e -11.97 3.78 36 2.5 2.5 2 red;e -13.84 4.37 37 1.2 1.2 1.5 sun;e -12.51 4.04 35 2.5 2.5 2 red;e -14.37 4.64 36 1.2 1.2 1.5 sun;e -12.94 4.48 34 2.5 2.5 2 red;e -14.78 5.12 35 1.2 1.2 1.5 sun;e -13.29 5.08 33 2.5 2.5 2 red;e -15.1 5.77 34 1.2 1.2 1.5 sun;e -13.57 5.73 32 2.5 2.5 2 red;e -15.35 6.48 33 1.2 1.2 1.5 sun;e -13.87 6.34 31 2.5 2.5 2 red;e -15.62 7.13 32 1.2 1.2 1.5 sun;e -14.26 6.79 30 2.5 2.5 2 red;e -15.99 7.61 31 1.2 1.2 1.5 sun;e -14.8 7.02 29 2.5 2.5 2 red;e -16.53 7.84 30 1.2 1.2 1.5 sun;e -15.51 7.01 28 2.5 2.5 2 red;e -17.26 7.81 29 1.2 1.2 1.5 sun;e -16.33 6.8 27 2.5 2.5 2 red;e -18.12 7.55 28 1.2 1.2 1.5 sun;e -17.2 6.48 26 2.5 2.5 2 red;e -19.02 7.16 27 1.2 1.2 1.5 sun;e -0.9 0.43 39 4 4 4 red;e -1.71 0.82 40.92 3.86 3.86 3.86 red;e -2.52 1.21 42.68 3.72 3.72 3.72 red;e -3.34 1.6 44.28 3.58 3.58 3.58 red;e -4.15 1.99 45.72 3.44 3.44 3.44 red;e -4.96 2.38 47 3.3 3.3 3.3 red;e -5.77 2.77 48.12 3.16 3.16 3.16 red;e -6.58 3.16 49.08 3.02 3.02 3.02 red;e -7.39 3.55 49.88 2.88 2.88 2.88 red;e -8.2 3.94 50.52 2.74 2.74 2.74 red;e -9.01 4.33 51 2.6 2.6 2.6 red;e -9.83 4.72 51.32 2.46 2.46 2.46 red;e -10.64 5.11 51.48 2.32 2.32 2.32 red;e -11.45 5.5 51.48 2.18 2.18 2.18 red;e -12.26 5.89 51.32 2.04 2.04 2.04 red;e -13.07 6.28 51 1.9 1.9 1.9 red;e -13.88 6.67 50.52 1.76 1.76 1.76 red;e -14.69 7.05 49.88 1.62 1.62 1.62 red;e -15.51 7.44 49.08 1.48 1.48 1.48 red;e -9.9 -3.93 39 2.5 2.5 2 red;e -11.7 -4.64 40 1.2 1.2 1.5 sun;e -10.25 -4.47 38 2.5 2.5 2 red;e -12.02 -5.24 39 1.2 1.2 1.5 sun;e -10.62 -4.96 37 2.5 2.5 2 red;e -12.36 -5.77 38 1.2 1.2 1.5 sun;e -11.07 -5.32 36 2.5 2.5 2 red;e -12.79 -6.15 37 1.2 1.2 1.5 sun;e -11.64 -5.51 35 2.5 2.5 2 red;e -13.37 -6.33 36 1.2 1.2 1.5 sun;e -12.34 -5.51 34 2.5 2.5 2 red;e -14.1 -6.29 35 1.2 1.2 1.5 sun;e -13.13 -5.36 33 2.5 2.5 2 red;e -14.92 -6.09 34 1.2 1.2 1.5 sun;e -13.93 -5.13 32 2.5 2.5 2 red;e -15.75 -5.8 33 1.2 1.2 1.5 sun;e -14.69 -4.95 31 2.5 2.5 2 red;e -16.54 -5.57 32 1.2 1.2 1.5 sun;e -15.36 -4.92 30 2.5 2.5 2 red;e -17.22 -5.51 31 1.2 1.2 1.5 sun;e -15.92 -5.12 29 2.5 2.5 2 red;e -17.78 -5.72 30 1.2 1.2 1.5 sun;e -16.35 -5.57 28 2.5 2.5 2 red;e -18.2 -6.2 29 1.2 1.2 1.5 sun;e -16.67 -6.24 27 2.5 2.5 2 red;e -18.49 -6.92 28 1.2 1.2 1.5 sun;e -16.9 -7 26 2.5 2.5 2 red;e -18.68 -7.74 27 1.2 1.2 1.5 sun;e -17.12 -7.72 25 2.5 2.5 2 red;e -18.87 -8.51 26 1.2 1.2 1.5 sun;e -17.43 -8.29 24 2.5 2.5 2 red;e -19.16 -9.11 25 1.2 1.2 1.5 sun;e -17.92 -8.6 23 2.5 2.5 2 red;e -19.64 -9.43 24 1.2 1.2 1.5 sun;e -18.61 -8.62 22 2.5 2.5 2 red;e -20.35 -9.43 23 1.2 1.2 1.5 sun;e -0.9 -0.44 39 4 4 4 sun;e -1.19 -0.57 40.68 3.86 3.86 3.86 sun;e -1.48 -0.71 42.3 3.72 3.72 3.72 sun;e -1.76 -0.85 43.88 3.58 3.58 3.58 sun;e -2.05 -0.99 45.4 3.44 3.44 3.44 sun;e -2.34 -1.13 46.88 3.3 3.3 3.3 sun;e -2.63 -1.27 48.3 3.16 3.16 3.16 sun;e -2.92 -1.41 49.68 3.02 3.02 3.02 sun;e -3.2 -1.55 51 2.88 2.88 2.88 sun;e -3.49 -1.69 52.28 2.74 2.74 2.74 sun;e -3.78 -1.83 53.5 2.6 2.6 2.6 sun;e -4.07 -1.97 54.68 2.46 2.46 2.46 sun;e -4.36 -2.11 55.8 2.32 2.32 2.32 sun;e -4.65 -2.25 56.87 2.18 2.18 2.18 sun;e -4.93 -2.39 57.9 2.04 2.04 2.04 sun;e -5.22 -2.52 58.88 1.9 1.9 1.9 sun;e -5.51 -2.66 59.8 1.76 1.76 1.76 sun;e -5.8 -2.8 60.68 1.62 1.62 1.62 sun;e -6.09 -2.94 61.5 1.48 1.48 1.48 sun;e -2.43 -8.8 39 2.5 2.5 2 red;e -2.87 -10.4 40 1.2 1.2 1.5 sun;e -2.12 -9.36 38 2.5 2.5 2 red;e -2.49 -10.97 39 1.2 1.2 1.5 sun;e -1.89 -9.9 37 2.5 2.5 2 red;e -2.2 -11.52 38 1.2 1.2 1.5 sun;e -1.82 -10.41 36 2.5 2.5 2 red;e -2.11 -12.04 37 1.2 1.2 1.5 sun;e -2 -10.9 35 2.5 2.5 2 red;e -2.3 -12.52 36 1.2 1.2 1.5 sun;e -2.44 -11.35 34 2.5 2.5 2 red;e -2.79 -12.96 35 1.2 1.2 1.5 sun;e -3.07 -11.75 33 2.5 2.5 2 red;e -3.49 -13.36 34 1.2 1.2 1.5 sun;e -3.78 -12.13 32 2.5 2.5 2 red;e -4.28 -13.72 33 1.2 1.2 1.5 sun;e -4.43 -12.5 31 2.5 2.5 2 red;e -4.99 -14.08 32 1.2 1.2 1.5 sun;e -4.88 -12.92 30 2.5 2.5 2 red;e -5.47 -14.48 31 1.2 1.2 1.5 sun;e -5.04 -13.4 29 2.5 2.5 2 red;e -5.63 -14.97 30 1.2 1.2 1.5 sun;e -4.87 -13.96 28 2.5 2.5 2 red;e -5.42 -15.54 29 1.2 1.2 1.5 sun;e -4.44 -14.57 27 2.5 2.5 2 red;e -4.92 -16.17 28 1.2 1.2 1.5 sun;e -3.86 -15.2 26 2.5 2.5 2 red;e -4.26 -16.8 27 1.2 1.2 1.5 sun;e -3.3 -15.79 25 2.5 2.5 2 red;e -3.64 -17.41 26 1.2 1.2 1.5 sun;e -2.96 -16.34 24 2.5 2.5 2 red;e -3.25 -17.97 25 1.2 1.2 1.5 sun;e -2.96 -16.85 23 2.5 2.5 2 red;e -3.25 -18.47 24 1.2 1.2 1.5 sun;e -3.37 -17.3 22 2.5 2.5 2 red;e -3.69 -18.92 23 1.2 1.2 1.5 sun;e -4.14 -17.7 21 2.5 2.5 2 red;e -4.52 -19.31 22 1.2 1.2 1.5 sun;e -5.11 -18.04 20 2.5 2.5 2 red;e -5.57 -19.64 21 1.2 1.2 1.5 sun;e -6.1 -18.36 19 2.5 2.5 2 red;e -6.62 -19.94 20 1.2 1.2 1.5 sun;e -6.87 -18.69 18 2.5 2.5 2 red;e -7.45 -20.26 19 1.2 1.2 1.5 sun;e -0.22 -0.98 39 4 4 4 red;e -0.42 -1.85 40.92 3.86 3.86 3.86 red;e -0.62 -2.73 42.68 3.72 3.72 3.72 red;e -0.82 -3.61 44.28 3.58 3.58 3.58 red;e -1.01 -4.49 45.72 3.44 3.44 3.44 red;e -1.21 -5.36 47 3.3 3.3 3.3 red;e -1.41 -6.24 48.12 3.16 3.16 3.16 red;e -1.61 -7.12 49.08 3.02 3.02 3.02 red;e -1.81 -8 49.88 2.88 2.88 2.88 red;e -2.01 -8.88 50.52 2.74 2.74 2.74 red;e -2.21 -9.75 51 2.6 2.6 2.6 red;e -2.4 -10.63 51.32 2.46 2.46 2.46 red;e -2.6 -11.51 51.48 2.32 2.32 2.32 red;e -2.8 -12.39 51.48 2.18 2.18 2.18 red;e -3 -13.27 51.32 2.04 2.04 2.04 red;e -3.2 -14.14 51 1.9 1.9 1.9 red;e -3.4 -15.02 50.52 1.76 1.76 1.76 red;e -3.6 -15.9 49.88 1.62 1.62 1.62 red;e -3.79 -16.78 49.08 1.48 1.48 1.48 red;e 6.88 -7.04 39 2.5 2.5 2 red;e 8.13 -8.32 40 1.2 1.2 1.5 sun;e 7.6 -7.2 38 2.5 2.5 2 red;e 8.91 -8.43 39 1.2 1.2 1.5 sun;e 8.27 -7.38 37 2.5 2.5 2 red;e 9.62 -8.59 38 1.2 1.2 1.5 sun;e 8.8 -7.66 36 2.5 2.5 2 red;e 10.17 -8.85 37 1.2 1.2 1.5 sun;e 9.15 -8.08 35 2.5 2.5 2 red;e 10.51 -9.28 36 1.2 1.2 1.5 sun;e 9.3 -8.63 34 2.5 2.5 2 red;e 10.63 -9.86 35 1.2 1.2 1.5 sun;e 9.3 -9.29 33 2.5 2.5 2 red;e 10.56 -10.56 34 1.2 1.2 1.5 sun;e 9.21 -9.99 32 2.5 2.5 2 red;e 10.42 -11.29 33 1.2 1.2 1.5 sun;e 9.16 -10.64 31 2.5 2.5 2 red;e 10.32 -11.97 32 1.2 1.2 1.5 sun;e 9.28 -11.18 30 2.5 2.5 2 red;e 10.4 -12.54 31 1.2 1.2 1.5 sun;e 9.64 -11.58 29 2.5 2.5 2 red;e 10.77 -12.94 30 1.2 1.2 1.5 sun;e 10.28 -11.83 28 2.5 2.5 2 red;e 11.44 -13.16 29 1.2 1.2 1.5 sun;e 11.13 -11.93 27 2.5 2.5 2 red;e 12.35 -13.23 28 1.2 1.2 1.5 sun;e 12.09 -11.94 26 2.5 2.5 2 red;e 13.37 -13.21 27 1.2 1.2 1.5 sun;e 0.63 -0.78 39 4 4 4 sun;e 0.83 -1.03 40.68 3.86 3.86 3.86 sun;e 1.03 -1.28 42.3 3.72 3.72 3.72 sun;e 1.23 -1.53 43.88 3.58 3.58 3.58 sun;e 1.43 -1.78 45.4 3.44 3.44 3.44 sun;e 1.63 -2.03 46.88 3.3 3.3 3.3 sun;e 1.83 -2.28 48.3 3.16 3.16 3.16 sun;e 2.03 -2.53 49.68 3.02 3.02 3.02 sun;e 2.23 -2.78 51 2.88 2.88 2.88 sun;e 2.43 -3.03 52.28 2.74 2.74 2.74 sun;e 2.63 -3.28 53.5 2.6 2.6 2.6 sun;e 2.83 -3.53 54.68 2.46 2.46 2.46 sun;e 3.03 -3.78 55.8 2.32 2.32 2.32 sun;e 3.23 -4.03 56.87 2.18 2.18 2.18 sun;e 3.43 -4.28 57.9 2.04 2.04 2.04 sun;e 3.63 -4.53 58.88 1.9 1.9 1.9 sun;e 3.83 -4.78 59.8 1.76 1.76 1.76 sun;e 4.03 -5.03 60.68 1.62 1.62 1.62 sun;e 4.23 -5.27 61.5 1.48 1.48 1.48 sun;e 0 0 62 10 9 7 slate;k 9 0 66 10 9 7 ash;e 0 0 71 12 10 7 ash;e 0 21 12 13 7 9 clay;f 0 12 5 grin","type":["F","R"],"voxelBounds":{"radius":48,"height":82}},
  {"id":208,"key":212,"style":"petal","recipe":"e -34 -19 40.5 1.3 1.8 1.6 red;e -34 -17 39.54 1.3 1.8 1.6 red;e -34 -15 38.58 1.3 1.8 1.6 red;e -34 -13 37.62 1.3 1.8 1.6 red;e -34 -11 36.66 1.3 1.8 1.6 red;e -34 -9 35.7 1.3 1.8 1.6 red;e -34 -7 34.74 1.3 1.8 1.6 red;e -34 -5 33.78 1.3 1.8 1.6 red;e -34 -3 32.82 1.3 1.8 1.6 red;e -34 -1 31.86 1.3 1.8 1.6 red;e -34 1 30.9 1.3 1.8 1.6 red;e -34 3 29.94 1.3 1.8 1.6 red;e -34 5 28.98 1.3 1.8 1.6 red;e -34 7 28.02 1.3 1.8 1.6 red;e -34 9 27.06 1.3 1.8 1.6 red;e -34 11 26.1 1.3 1.8 1.6 red;e -34 13 25.14 1.3 1.8 1.6 red;e -34 15 24.18 1.3 1.8 1.6 red;e -34 17 23.22 1.3 1.8 1.6 red;e -34 19 22.26 1.3 1.8 1.6 red;e -34 18 20.74 1.4 2 3 sea;e -33 -19 39.94 1.3 1.8 1.6 red;e -33 -17 38.98 1.3 1.8 1.6 red;e -33 -15 38.02 1.3 1.8 1.6 red;e -33 -13 37.06 1.3 1.8 1.6 red;e -33 -11 36.1 1.3 1.8 1.6 red;e -33 -9 35.14 1.3 1.8 1.6 red;e -33 -7 34.18 1.3 1.8 1.6 red;e -33 -5 33.22 1.3 1.8 1.6 red;e -33 -3 32.26 1.3 1.8 1.6 red;e -33 -1 31.3 1.3 1.8 1.6 red;e -33 1 30.34 1.3 1.8 1.6 red;e -33 3 29.38 1.3 1.8 1.6 red;e -33 5 28.42 1.3 1.8 1.6 red;e -33 7 27.46 1.3 1.8 1.6 red;e -33 9 26.5 1.3 1.8 1.6 red;e -33 11 25.54 1.3 1.8 1.6 red;e -33 13 24.58 1.3 1.8 1.6 red;e -33 15 23.62 1.3 1.8 1.6 red;e -33 17 22.66 1.3 1.8 1.6 red;e -33 19 21.7 1.3 1.8 1.6 red;e -33 18 20.18 1.4 2 3 sea;e -32 -19 39.34 1.3 1.8 1.6 red;e -32 -17 38.38 1.3 1.8 1.6 gold;e -32 -15 37.42 1.3 1.8 1.6 gold;e -32 -13 36.46 1.3 1.8 1.6 gold;e -32 -11 35.5 1.3 1.8 1.6 gold;e -32 -9 34.54 1.3 1.8 1.6 gold;e -32 -7 33.58 1.3 1.8 1.6 gold;e -32 -5 32.62 1.3 1.8 1.6 gold;e -32 -3 31.66 1.3 1.8 1.6 gold;e -32 -1 30.7 1.3 1.8 1.6 gold;e -32 1 29.74 1.3 1.8 1.6 gold;e -32 3 28.78 1.3 1.8 1.6 gold;e -32 5 27.82 1.3 1.8 1.6 gold;e -32 7 26.86 1.3 1.8 1.6 gold;e -32 9 25.9 1.3 1.8 1.6 gold;e -32 11 24.94 1.3 1.8 1.6 gold;e -32 13 23.98 1.3 1.8 1.6 gold;e -32 15 23.02 1.3 1.8 1.6 gold;e -32 17 22.06 1.3 1.8 1.6 gold;e -32 19 21.1 1.3 1.8 1.6 red;e -32 18 19.58 1.4 2 3 sea;e -31 -19 38.71 1.3 1.8 1.6 red;e -31 -17 37.75 1.3 1.8 1.6 gold;e -31 -15 36.79 1.3 1.8 1.6 gold;e -31 -13 35.83 1.3 1.8 1.6 gold;e -31 -11 34.87 1.3 1.8 1.6 gold;e -31 -9 33.91 1.3 1.8 1.6 gold;e -31 -7 32.95 1.3 1.8 1.6 gold;e -31 -5 31.99 1.3 1.8 1.6 gold;e -31 -3 31.03 1.3 1.8 1.6 gold;e -31 -1 30.07 1.3 1.8 1.6 gold;e -31 1 29.11 1.3 1.8 1.6 gold;e -31 3 28.15 1.3 1.8 1.6 gold;e -31 5 27.19 1.3 1.8 1.6 gold;e -31 7 26.23 1.3 1.8 1.6 gold;e -31 9 25.27 1.3 1.8 1.6 gold;e -31 11 24.31 1.3 1.8 1.6 gold;e -31 13 23.35 1.3 1.8 1.6 gold;e -31 15 22.39 1.3 1.8 1.6 gold;e -31 17 21.43 1.3 1.8 1.6 gold;e -31 19 20.47 1.3 1.8 1.6 red;e -31 18 18.95 1.4 2 3 sea;e -30 -19 38.07 1.3 1.8 1.6 red;e -30 -17 37.11 1.3 1.8 1.6 gold;e -30 -15 36.15 1.3 1.8 1.6 sea;e -30 -13 35.19 1.3 1.8 1.6 sea;e -30 -11 34.23 1.3 1.8 1.6 sea;e -30 -9 33.27 1.3 1.8 1.6 sea;e -30 -7 32.31 1.3 1.8 1.6 sea;e -30 -5 31.35 1.3 1.8 1.6 sea;e -30 -3 30.39 1.3 1.8 1.6 sea;e -30 -1 29.43 1.3 1.8 1.6 sea;e -30 1 28.47 1.3 1.8 1.6 sea;e -30 3 27.51 1.3 1.8 1.6 sea;e -30 5 26.55 1.3 1.8 1.6 sea;e -30 7 25.59 1.3 1.8 1.6 sea;e -30 9 24.63 1.3 1.8 1.6 sea;e -30 11 23.67 1.3 1.8 1.6 sea;e -30 13 22.71 1.3 1.8 1.6 sea;e -30 15 21.75 1.3 1.8 1.6 sea;e -30 17 20.79 1.3 1.8 1.6 gold;e -30 19 19.83 1.3 1.8 1.6 red;e -30 18 18.31 1.4 2 3 sea;e -29 -19 37.41 1.3 1.8 1.6 red;e -29 -17 36.45 1.3 1.8 1.6 gold;e -29 -15 35.49 1.3 1.8 1.6 sea;e -29 -13 34.53 1.3 1.8 1.6 sea;e -29 -11 33.57 1.3 1.8 1.6 sea;e -29 -9 32.61 1.3 1.8 1.6 sea;e -29 -7 31.65 1.3 1.8 1.6 sea;e -29 -5 30.69 1.3 1.8 1.6 sea;e -29 -3 29.73 1.3 1.8 1.6 sea;e -29 -1 28.77 1.3 1.8 1.6 sea;e -29 1 27.81 1.3 1.8 1.6 sea;e -29 3 26.85 1.3 1.8 1.6 sea;e -29 5 25.89 1.3 1.8 1.6 sea;e -29 7 24.93 1.3 1.8 1.6 sea;e -29 9 23.97 1.3 1.8 1.6 sea;e -29 11 23.01 1.3 1.8 1.6 sea;e -29 13 22.05 1.3 1.8 1.6 sea;e -29 15 21.09 1.3 1.8 1.6 sea;e -29 17 20.13 1.3 1.8 1.6 gold;e -29 19 19.17 1.3 1.8 1.6 red;e -29 18 17.65 1.4 2 3 sea;e -28 -19 36.75 1.3 1.8 1.6 red;e -28 -17 35.79 1.3 1.8 1.6 gold;e -28 -15 34.83 1.3 1.8 1.6 sea;e -28 -13 33.87 1.3 1.8 1.6 deep;e -28 -11 32.91 1.3 1.8 1.6 deep;e -28 -9 31.95 1.3 1.8 1.6 deep;e -28 -7 30.99 1.3 1.8 1.6 deep;e -28 -5 30.03 1.3 1.8 1.6 deep;e -28 -3 29.07 1.3 1.8 1.6 deep;e -28 -1 28.11 1.3 1.8 1.6 deep;e -28 1 27.15 1.3 1.8 1.6 deep;e -28 3 26.19 1.3 1.8 1.6 deep;e -28 5 25.23 1.3 1.8 1.6 deep;e -28 7 24.27 1.3 1.8 1.6 deep;e -28 9 23.31 1.3 1.8 1.6 deep;e -28 11 22.35 1.3 1.8 1.6 deep;e -28 13 21.39 1.3 1.8 1.6 deep;e -28 15 20.43 1.3 1.8 1.6 sea;e -28 17 19.47 1.3 1.8 1.6 gold;e -28 19 18.51 1.3 1.8 1.6 red;e -28 18 16.99 1.4 2 3 sea;e -27 -19 36.1 1.3 1.8 1.6 red;e -27 -17 35.14 1.3 1.8 1.6 gold;e -27 -15 34.18 1.3 1.8 1.6 sea;e -27 -13 33.22 1.3 1.8 1.6 deep;e -27 -11 32.26 1.3 1.8 1.6 deep;e -27 -9 31.3 1.3 1.8 1.6 deep;e -27 -7 30.34 1.3 1.8 1.6 deep;e -27 -5 29.38 1.3 1.8 1.6 deep;e -27 -3 28.42 1.3 1.8 1.6 deep;e -27 -1 27.46 1.3 1.8 1.6 deep;e -27 1 26.5 1.3 1.8 1.6 deep;e -27 3 25.54 1.3 1.8 1.6 deep;e -27 5 24.58 1.3 1.8 1.6 deep;e -27 7 23.62 1.3 1.8 1.6 deep;e -27 9 22.66 1.3 1.8 1.6 deep;e -27 11 21.7 1.3 1.8 1.6 deep;e -27 13 20.74 1.3 1.8 1.6 deep;e -27 15 19.78 1.3 1.8 1.6 sea;e -27 17 18.82 1.3 1.8 1.6 gold;e -27 19 17.86 1.3 1.8 1.6 red;e -27 18 16.34 1.4 2 3 sea;e -26 -19 35.45 1.3 1.8 1.6 red;e -26 -17 34.49 1.3 1.8 1.6 gold;e -26 -15 33.53 1.3 1.8 1.6 sea;e -26 -13 32.57 1.3 1.8 1.6 deep;e -26 -11 31.61 1.3 1.8 1.6 deep;e -26 -9 30.65 1.3 1.8 1.6 deep;e -26 -7 29.69 1.3 1.8 1.6 deep;e -26 -5 28.73 1.3 1.8 1.6 deep;e -26 -3 27.77 1.3 1.8 1.6 deep;e -26 -1 26.81 1.3 1.8 1.6 deep;e -26 1 25.85 1.3 1.8 1.6 deep;e -26 3 24.89 1.3 1.8 1.6 deep;e -26 5 23.93 1.3 1.8 1.6 deep;e -26 7 22.97 1.3 1.8 1.6 deep;e -26 9 22.01 1.3 1.8 1.6 deep;e -26 11 21.05 1.3 1.8 1.6 deep;e -26 13 20.09 1.3 1.8 1.6 deep;e -26 15 19.13 1.3 1.8 1.6 sea;e -26 17 18.17 1.3 1.8 1.6 gold;e -26 19 17.21 1.3 1.8 1.6 red;e -26 18 15.69 1.4 2 3 sea;e -25 -19 34.83 1.3 1.8 1.6 red;e -25 -17 33.87 1.3 1.8 1.6 gold;e -25 -15 32.91 1.3 1.8 1.6 sea;e -25 -13 31.95 1.3 1.8 1.6 deep;e -25 -11 30.99 1.3 1.8 1.6 deep;e -25 -9 30.03 1.3 1.8 1.6 deep;e -25 -7 29.07 1.3 1.8 1.6 deep;e -25 -5 28.11 1.3 1.8 1.6 deep;e -25 -3 27.15 1.3 1.8 1.6 deep;e -25 -1 26.19 1.3 1.8 1.6 deep;e -25 1 25.23 1.3 1.8 1.6 deep;e -25 3 24.27 1.3 1.8 1.6 deep;e -25 5 23.31 1.3 1.8 1.6 deep;e -25 7 22.35 1.3 1.8 1.6 deep;e -25 9 21.39 1.3 1.8 1.6 deep;e -25 11 20.43 1.3 1.8 1.6 deep;e -25 13 19.47 1.3 1.8 1.6 deep;e -25 15 18.51 1.3 1.8 1.6 sea;e -25 17 17.55 1.3 1.8 1.6 gold;e -25 19 16.59 1.3 1.8 1.6 red;e -25 18 15.07 1.4 2 3 sea;e -24 -19 34.24 1.3 1.8 1.6 red;e -24 -17 33.28 1.3 1.8 1.6 gold;e -24 -15 32.32 1.3 1.8 1.6 sea;e -24 -13 31.36 1.3 1.8 1.6 deep;e -24 -11 30.4 1.3 1.8 1.6 deep;e -24 -9 29.44 1.3 1.8 1.6 deep;e -24 -7 28.48 1.3 1.8 1.6 deep;e -24 -5 27.52 1.3 1.8 1.6 deep;e -24 -3 26.56 1.3 1.8 1.6 deep;e -24 -1 25.6 1.3 1.8 1.6 deep;e -24 1 24.64 1.3 1.8 1.6 deep;e -24 3 23.68 1.3 1.8 1.6 deep;e -24 5 22.72 1.3 1.8 1.6 deep;e -24 7 21.76 1.3 1.8 1.6 deep;e -24 9 20.8 1.3 1.8 1.6 deep;e -24 11 19.84 1.3 1.8 1.6 deep;e -24 13 18.88 1.3 1.8 1.6 deep;e -24 15 17.92 1.3 1.8 1.6 sea;e -24 17 16.96 1.3 1.8 1.6 gold;e -24 19 16 1.3 1.8 1.6 red;e -24 18 14.48 1.4 2 3 sea;e -23 -19 33.67 1.3 1.8 1.6 red;e -23 -17 32.71 1.3 1.8 1.6 gold;e -23 -15 31.75 1.3 1.8 1.6 sea;e -23 -13 30.79 1.3 1.8 1.6 deep;e -23 -11 29.83 1.3 1.8 1.6 deep;e -23 -9 28.87 1.3 1.8 1.6 deep;e -23 -7 27.91 1.3 1.8 1.6 deep;e -23 -5 26.95 1.3 1.8 1.6 deep;e -23 -3 25.99 1.3 1.8 1.6 deep;e -23 -1 25.03 1.3 1.8 1.6 deep;e -23 1 24.07 1.3 1.8 1.6 deep;e -23 3 23.11 1.3 1.8 1.6 deep;e -23 5 22.15 1.3 1.8 1.6 deep;e -23 7 21.19 1.3 1.8 1.6 deep;e -23 9 20.23 1.3 1.8 1.6 deep;e -23 11 19.27 1.3 1.8 1.6 deep;e -23 13 18.31 1.3 1.8 1.6 deep;e -23 15 17.35 1.3 1.8 1.6 sea;e -23 17 16.39 1.3 1.8 1.6 gold;e -23 19 15.43 1.3 1.8 1.6 red;e -23 18 13.91 1.4 2 3 sea;e -22 -19 33.16 1.3 1.8 1.6 red;e -22 -17 32.2 1.3 1.8 1.6 gold;e -22 -15 31.24 1.3 1.8 1.6 sea;e -22 -13 30.28 1.3 1.8 1.6 deep;e -22 -11 29.32 1.3 1.8 1.6 deep;e -22 -9 28.36 1.3 1.8 1.6 deep;e -22 -7 27.4 1.3 1.8 1.6 deep;e -22 -5 26.44 1.3 1.8 1.6 deep;e -22 -3 25.48 1.3 1.8 1.6 deep;e -22 -1 24.52 1.3 1.8 1.6 deep;e -22 1 23.56 1.3 1.8 1.6 deep;e -22 3 22.6 1.3 1.8 1.6 deep;e -22 5 21.64 1.3 1.8 1.6 deep;e -22 7 20.68 1.3 1.8 1.6 deep;e -22 9 19.72 1.3 1.8 1.6 deep;e -22 11 18.76 1.3 1.8 1.6 deep;e -22 13 17.8 1.3 1.8 1.6 deep;e -22 15 16.84 1.3 1.8 1.6 sea;e -22 17 15.88 1.3 1.8 1.6 gold;e -22 19 14.92 1.3 1.8 1.6 red;e -22 18 13.4 1.4 2 3 sea;e -21 -19 32.69 1.3 1.8 1.6 red;e -21 -17 31.73 1.3 1.8 1.6 gold;e -21 -15 30.77 1.3 1.8 1.6 sea;e -21 -13 29.81 1.3 1.8 1.6 deep;e -21 -11 28.85 1.3 1.8 1.6 deep;e -21 -9 27.89 1.3 1.8 1.6 deep;e -21 -7 26.93 1.3 1.8 1.6 deep;e -21 -5 25.97 1.3 1.8 1.6 deep;e -21 -3 25.01 1.3 1.8 1.6 deep;e -21 -1 24.05 1.3 1.8 1.6 deep;e -21 1 23.09 1.3 1.8 1.6 deep;e -21 3 22.13 1.3 1.8 1.6 deep;e -21 5 21.17 1.3 1.8 1.6 deep;e -21 7 20.21 1.3 1.8 1.6 deep;e -21 9 19.25 1.3 1.8 1.6 deep;e -21 11 18.29 1.3 1.8 1.6 deep;e -21 13 17.33 1.3 1.8 1.6 deep;e -21 15 16.37 1.3 1.8 1.6 sea;e -21 17 15.41 1.3 1.8 1.6 gold;e -21 19 14.45 1.3 1.8 1.6 red;e -21 18 12.93 1.4 2 3 sea;e -20 -19 32.27 1.3 1.8 1.6 red;e -20 -17 31.31 1.3 1.8 1.6 gold;e -20 -15 30.35 1.3 1.8 1.6 sea;e -20 -13 29.39 1.3 1.8 1.6 deep;e -20 -11 28.43 1.3 1.8 1.6 deep;e -20 -9 27.47 1.3 1.8 1.6 deep;e -20 -7 26.51 1.3 1.8 1.6 deep;e -20 -5 25.55 1.3 1.8 1.6 deep;e -20 -3 24.59 1.3 1.8 1.6 deep;e -20 -1 23.63 1.3 1.8 1.6 deep;e -20 1 22.67 1.3 1.8 1.6 deep;e -20 3 21.71 1.3 1.8 1.6 deep;e -20 5 20.75 1.3 1.8 1.6 deep;e -20 7 19.79 1.3 1.8 1.6 deep;e -20 9 18.83 1.3 1.8 1.6 deep;e -20 11 17.87 1.3 1.8 1.6 deep;e -20 13 16.91 1.3 1.8 1.6 deep;e -20 15 15.95 1.3 1.8 1.6 sea;e -20 17 14.99 1.3 1.8 1.6 gold;e -20 19 14.03 1.3 1.8 1.6 red;e -20 18 12.51 1.4 2 3 sea;e -19 -19 31.91 1.3 1.8 1.6 red;e -19 -17 30.95 1.3 1.8 1.6 gold;e -19 -15 29.99 1.3 1.8 1.6 sea;e -19 -13 29.03 1.3 1.8 1.6 deep;e -19 -11 28.07 1.3 1.8 1.6 deep;e -19 -9 27.11 1.3 1.8 1.6 deep;e -19 -7 26.15 1.3 1.8 1.6 deep;e -19 -5 25.19 1.3 1.8 1.6 deep;e -19 -3 24.23 1.3 1.8 1.6 deep;e -19 -1 23.27 1.3 1.8 1.6 deep;e -19 1 22.31 1.3 1.8 1.6 deep;e -19 3 21.35 1.3 1.8 1.6 deep;e -19 5 20.39 1.3 1.8 1.6 deep;e -19 7 19.43 1.3 1.8 1.6 deep;e -19 9 18.47 1.3 1.8 1.6 deep;e -19 11 17.51 1.3 1.8 1.6 deep;e -19 13 16.55 1.3 1.8 1.6 deep;e -19 15 15.59 1.3 1.8 1.6 sea;e -19 17 14.63 1.3 1.8 1.6 gold;e -19 19 13.67 1.3 1.8 1.6 red;e -19 18 12.15 1.4 2 3 sea;e -18 -19 31.62 1.3 1.8 1.6 red;e -18 -17 30.66 1.3 1.8 1.6 gold;e -18 -15 29.7 1.3 1.8 1.6 sea;e -18 -13 28.74 1.3 1.8 1.6 deep;e -18 -11 27.78 1.3 1.8 1.6 deep;e -18 -9 26.82 1.3 1.8 1.6 deep;e -18 -7 25.86 1.3 1.8 1.6 deep;e -18 -5 24.9 1.3 1.8 1.6 deep;e -18 -3 23.94 1.3 1.8 1.6 deep;e -18 -1 22.98 1.3 1.8 1.6 deep;e -18 1 22.02 1.3 1.8 1.6 deep;e -18 3 21.06 1.3 1.8 1.6 deep;e -18 5 20.1 1.3 1.8 1.6 deep;e -18 7 19.14 1.3 1.8 1.6 deep;e -18 9 18.18 1.3 1.8 1.6 deep;e -18 11 17.22 1.3 1.8 1.6 deep;e -18 13 16.26 1.3 1.8 1.6 deep;e -18 15 15.3 1.3 1.8 1.6 sea;e -18 17 14.34 1.3 1.8 1.6 gold;e -18 19 13.38 1.3 1.8 1.6 red;e -18 18 11.86 1.4 2 3 sea;e -17 -19 31.39 1.3 1.8 1.6 red;e -17 -17 30.43 1.3 1.8 1.6 gold;e -17 -15 29.47 1.3 1.8 1.6 sea;e -17 -13 28.51 1.3 1.8 1.6 deep;e -17 -11 27.55 1.3 1.8 1.6 deep;e -17 -9 26.59 1.3 1.8 1.6 deep;e -17 -7 25.63 1.3 1.8 1.6 deep;e -17 -5 24.67 1.3 1.8 1.6 deep;e -17 -3 23.71 1.3 1.8 1.6 deep;e -17 -1 22.75 1.3 1.8 1.6 deep;e -17 1 21.79 1.3 1.8 1.6 deep;e -17 3 20.83 1.3 1.8 1.6 deep;e -17 5 19.87 1.3 1.8 1.6 deep;e -17 7 18.91 1.3 1.8 1.6 deep;e -17 9 17.95 1.3 1.8 1.6 deep;e -17 11 16.99 1.3 1.8 1.6 deep;e -17 13 16.03 1.3 1.8 1.6 deep;e -17 15 15.07 1.3 1.8 1.6 sea;e -17 17 14.11 1.3 1.8 1.6 gold;e -17 19 13.15 1.3 1.8 1.6 red;e -17 18 11.63 1.4 2 3 sea;e -16 -19 31.23 1.3 1.8 1.6 red;e -16 -17 30.27 1.3 1.8 1.6 gold;e -16 -15 29.31 1.3 1.8 1.6 sea;e -16 -13 28.35 1.3 1.8 1.6 deep;e -16 -11 27.39 1.3 1.8 1.6 deep;e -16 -9 26.43 1.3 1.8 1.6 deep;e -16 -7 25.47 1.3 1.8 1.6 deep;e -16 -5 24.51 1.3 1.8 1.6 deep;e -16 -3 23.55 1.3 1.8 1.6 deep;e -16 -1 22.59 1.3 1.8 1.6 deep;e -16 1 21.63 1.3 1.8 1.6 deep;e -16 3 20.67 1.3 1.8 1.6 deep;e -16 5 19.71 1.3 1.8 1.6 deep;e -16 7 18.75 1.3 1.8 1.6 deep;e -16 9 17.79 1.3 1.8 1.6 deep;e -16 11 16.83 1.3 1.8 1.6 deep;e -16 13 15.87 1.3 1.8 1.6 deep;e -16 15 14.91 1.3 1.8 1.6 sea;e -16 17 13.95 1.3 1.8 1.6 gold;e -16 19 12.99 1.3 1.8 1.6 red;e -16 18 11.47 1.4 2 3 sea;e -15 -19 31.14 1.3 1.8 1.6 red;e -15 -17 30.18 1.3 1.8 1.6 gold;e -15 -15 29.22 1.3 1.8 1.6 sea;e -15 -13 28.26 1.3 1.8 1.6 deep;e -15 -11 27.3 1.3 1.8 1.6 deep;e -15 -9 26.34 1.3 1.8 1.6 deep;e -15 -7 25.38 1.3 1.8 1.6 deep;e -15 -5 24.42 1.3 1.8 1.6 deep;e -15 -3 23.46 1.3 1.8 1.6 deep;e -15 -1 22.5 1.3 1.8 1.6 deep;e -15 1 21.54 1.3 1.8 1.6 deep;e -15 3 20.58 1.3 1.8 1.6 deep;e -15 5 19.62 1.3 1.8 1.6 deep;e -15 7 18.66 1.3 1.8 1.6 deep;e -15 9 17.7 1.3 1.8 1.6 deep;e -15 11 16.74 1.3 1.8 1.6 deep;e -15 13 15.78 1.3 1.8 1.6 deep;e -15 15 14.82 1.3 1.8 1.6 sea;e -15 17 13.86 1.3 1.8 1.6 gold;e -15 19 12.9 1.3 1.8 1.6 red;e -15 18 11.38 1.4 2 3 sea;e -14 -19 31.12 1.3 1.8 1.6 red;e -14 -17 30.16 1.3 1.8 1.6 gold;e -14 -15 29.2 1.3 1.8 1.6 sea;e -14 -13 28.24 1.3 1.8 1.6 deep;e -14 -11 27.28 1.3 1.8 1.6 deep;e -14 -9 26.32 1.3 1.8 1.6 deep;e -14 -7 25.36 1.3 1.8 1.6 deep;e -14 -5 24.4 1.3 1.8 1.6 deep;e -14 -3 23.44 1.3 1.8 1.6 deep;e -14 -1 22.48 1.3 1.8 1.6 deep;e -14 1 21.52 1.3 1.8 1.6 deep;e -14 3 20.56 1.3 1.8 1.6 deep;e -14 5 19.6 1.3 1.8 1.6 deep;e -14 7 18.64 1.3 1.8 1.6 deep;e -14 9 17.68 1.3 1.8 1.6 deep;e -14 11 16.72 1.3 1.8 1.6 deep;e -14 13 15.76 1.3 1.8 1.6 deep;e -14 15 14.8 1.3 1.8 1.6 sea;e -14 17 13.84 1.3 1.8 1.6 gold;e -14 19 12.88 1.3 1.8 1.6 red;e -14 18 11.36 1.4 2 3 sea;e -13 -19 31.18 1.3 1.8 1.6 red;e -13 -17 30.22 1.3 1.8 1.6 gold;e -13 -15 29.26 1.3 1.8 1.6 sea;e -13 -13 28.3 1.3 1.8 1.6 deep;e -13 -11 27.34 1.3 1.8 1.6 deep;e -13 -9 26.38 1.3 1.8 1.6 deep;e -13 -7 25.42 1.3 1.8 1.6 deep;e -13 -5 24.46 1.3 1.8 1.6 deep;e -13 -3 23.5 1.3 1.8 1.6 deep;e -13 -1 22.54 1.3 1.8 1.6 iv;e -13 1 21.58 1.3 1.8 1.6 iv;e -13 3 20.62 1.3 1.8 1.6 deep;e -13 5 19.66 1.3 1.8 1.6 deep;e -13 7 18.7 1.3 1.8 1.6 deep;e -13 9 17.74 1.3 1.8 1.6 deep;e -13 11 16.78 1.3 1.8 1.6 deep;e -13 13 15.82 1.3 1.8 1.6 deep;e -13 15 14.86 1.3 1.8 1.6 sea;e -13 17 13.9 1.3 1.8 1.6 gold;e -13 19 12.94 1.3 1.8 1.6 red;e -13 18 11.42 1.4 2 3 sea;e -12 -19 31.31 1.3 1.8 1.6 red;e -12 -17 30.35 1.3 1.8 1.6 gold;e -12 -15 29.39 1.3 1.8 1.6 sea;e -12 -13 28.43 1.3 1.8 1.6 deep;e -12 -11 27.47 1.3 1.8 1.6 deep;e -12 -9 26.51 1.3 1.8 1.6 deep;e -12 -7 25.55 1.3 1.8 1.6 deep;e -12 -5 24.59 1.3 1.8 1.6 deep;e -12 -3 23.63 1.3 1.8 1.6 deep;e -12 -1 22.67 1.3 1.8 1.6 iv;e -12 1 21.71 1.3 1.8 1.6 iv;e -12 3 20.75 1.3 1.8 1.6 deep;e -12 5 19.79 1.3 1.8 1.6 deep;e -12 7 18.83 1.3 1.8 1.6 deep;e -12 9 17.87 1.3 1.8 1.6 deep;e -12 11 16.91 1.3 1.8 1.6 deep;e -12 13 15.95 1.3 1.8 1.6 deep;e -12 15 14.99 1.3 1.8 1.6 sea;e -12 17 14.03 1.3 1.8 1.6 gold;e -12 19 13.07 1.3 1.8 1.6 red;e -12 18 11.55 1.4 2 3 sea;e -11 -19 31.51 1.3 1.8 1.6 red;e -11 -17 30.55 1.3 1.8 1.6 gold;e -11 -15 29.59 1.3 1.8 1.6 sea;e -11 -13 28.63 1.3 1.8 1.6 deep;e -11 -11 27.67 1.3 1.8 1.6 deep;e -11 -9 26.71 1.3 1.8 1.6 deep;e -11 -7 25.75 1.3 1.8 1.6 deep;e -11 -5 24.79 1.3 1.8 1.6 deep;e -11 -3 23.83 1.3 1.8 1.6 deep;e -11 -1 22.87 1.3 1.8 1.6 iv;e -11 1 21.91 1.3 1.8 1.6 iv;e -11 3 20.95 1.3 1.8 1.6 deep;e -11 5 19.99 1.3 1.8 1.6 deep;e -11 7 19.03 1.3 1.8 1.6 deep;e -11 9 18.07 1.3 1.8 1.6 deep;e -11 11 17.11 1.3 1.8 1.6 deep;e -11 13 16.15 1.3 1.8 1.6 deep;e -11 15 15.19 1.3 1.8 1.6 sea;e -11 17 14.23 1.3 1.8 1.6 gold;e -11 19 13.27 1.3 1.8 1.6 red;e -11 18 11.75 1.4 2 3 sea;e -10 -19 31.77 1.3 1.8 1.6 red;e -10 -17 30.81 1.3 1.8 1.6 gold;e -10 -15 29.85 1.3 1.8 1.6 sea;e -10 -13 28.89 1.3 1.8 1.6 deep;e -10 -11 27.93 1.3 1.8 1.6 deep;e -10 -9 26.97 1.3 1.8 1.6 deep;e -10 -7 26.01 1.3 1.8 1.6 deep;e -10 -5 25.05 1.3 1.8 1.6 deep;e -10 -3 24.09 1.3 1.8 1.6 iv;e -10 -1 23.13 1.3 1.8 1.6 red;e -10 1 22.17 1.3 1.8 1.6 red;e -10 3 21.21 1.3 1.8 1.6 iv;e -10 5 20.25 1.3 1.8 1.6 deep;e -10 7 19.29 1.3 1.8 1.6 deep;e -10 9 18.33 1.3 1.8 1.6 deep;e -10 11 17.37 1.3 1.8 1.6 deep;e -10 13 16.41 1.3 1.8 1.6 deep;e -10 15 15.45 1.3 1.8 1.6 sea;e -10 17 14.49 1.3 1.8 1.6 gold;e -10 19 13.53 1.3 1.8 1.6 red;e -10 18 12.01 1.4 2 3 sea;e -9 -19 32.1 1.3 1.8 1.6 red;e -9 -17 31.14 1.3 1.8 1.6 gold;e -9 -15 30.18 1.3 1.8 1.6 sea;e -9 -13 29.22 1.3 1.8 1.6 deep;e -9 -11 28.26 1.3 1.8 1.6 deep;e -9 -9 27.3 1.3 1.8 1.6 deep;e -9 -7 26.34 1.3 1.8 1.6 deep;e -9 -5 25.38 1.3 1.8 1.6 deep;e -9 -3 24.42 1.3 1.8 1.6 iv;e -9 -1 23.46 1.3 1.8 1.6 red;e -9 1 22.5 1.3 1.8 1.6 red;e -9 3 21.54 1.3 1.8 1.6 iv;e -9 5 20.58 1.3 1.8 1.6 deep;e -9 7 19.62 1.3 1.8 1.6 deep;e -9 9 18.66 1.3 1.8 1.6 deep;e -9 11 17.7 1.3 1.8 1.6 deep;e -9 13 16.74 1.3 1.8 1.6 deep;e -9 15 15.78 1.3 1.8 1.6 sea;e -9 17 14.82 1.3 1.8 1.6 gold;e -9 19 13.86 1.3 1.8 1.6 red;e -9 18 12.34 1.4 2 3 sea;e -8 -19 32.5 1.3 1.8 1.6 red;e -8 -17 31.54 1.3 1.8 1.6 gold;e -8 -15 30.58 1.3 1.8 1.6 sea;e -8 -13 29.62 1.3 1.8 1.6 deep;e -8 -11 28.66 1.3 1.8 1.6 deep;e -8 -9 27.7 1.3 1.8 1.6 deep;e -8 -7 26.74 1.3 1.8 1.6 deep;e -8 -5 25.78 1.3 1.8 1.6 deep;e -8 -3 24.82 1.3 1.8 1.6 iv;e -8 -1 23.86 1.3 1.8 1.6 red;e -8 1 22.9 1.3 1.8 1.6 red;e -8 3 21.94 1.3 1.8 1.6 iv;e -8 5 20.98 1.3 1.8 1.6 deep;e -8 7 20.02 1.3 1.8 1.6 deep;e -8 9 19.06 1.3 1.8 1.6 deep;e -8 11 18.1 1.3 1.8 1.6 deep;e -8 13 17.14 1.3 1.8 1.6 deep;e -8 15 16.18 1.3 1.8 1.6 sea;e -8 17 15.22 1.3 1.8 1.6 gold;e -8 19 14.26 1.3 1.8 1.6 red;e -8 18 12.74 1.4 2 3 sea;e -7 -19 32.94 1.3 1.8 1.6 red;e -7 -17 31.98 1.3 1.8 1.6 gold;e -7 -15 31.02 1.3 1.8 1.6 sea;e -7 -13 30.06 1.3 1.8 1.6 deep;e -7 -11 29.1 1.3 1.8 1.6 deep;e -7 -9 28.14 1.3 1.8 1.6 deep;e -7 -7 27.18 1.3 1.8 1.6 deep;e -7 -5 26.22 1.3 1.8 1.6 iv;e -7 -3 25.26 1.3 1.8 1.6 red;e -7 -1 24.3 1.3 1.8 1.6 red;e -7 1 23.34 1.3 1.8 1.6 red;e -7 3 22.38 1.3 1.8 1.6 red;e -7 5 21.42 1.3 1.8 1.6 iv;e -7 7 20.46 1.3 1.8 1.6 deep;e -7 9 19.5 1.3 1.8 1.6 deep;e -7 11 18.54 1.3 1.8 1.6 deep;e -7 13 17.58 1.3 1.8 1.6 deep;e -7 15 16.62 1.3 1.8 1.6 sea;e -7 17 15.66 1.3 1.8 1.6 gold;e -7 19 14.7 1.3 1.8 1.6 red;e -7 18 13.18 1.4 2 3 sea;e -6 -19 33.44 1.3 1.8 1.6 red;e -6 -17 32.48 1.3 1.8 1.6 gold;e -6 -15 31.52 1.3 1.8 1.6 sea;e -6 -13 30.56 1.3 1.8 1.6 deep;e -6 -11 29.6 1.3 1.8 1.6 deep;e -6 -9 28.64 1.3 1.8 1.6 deep;e -6 -7 27.68 1.3 1.8 1.6 deep;e -6 -5 26.72 1.3 1.8 1.6 iv;e -6 -3 25.76 1.3 1.8 1.6 red;e -6 -1 24.8 1.3 1.8 1.6 gold;e -6 1 23.84 1.3 1.8 1.6 gold;e -6 3 22.88 1.3 1.8 1.6 red;e -6 5 21.92 1.3 1.8 1.6 iv;e -6 7 20.96 1.3 1.8 1.6 deep;e -6 9 20 1.3 1.8 1.6 deep;e -6 11 19.04 1.3 1.8 1.6 deep;e -6 13 18.08 1.3 1.8 1.6 deep;e -6 15 17.12 1.3 1.8 1.6 sea;e -6 17 16.16 1.3 1.8 1.6 gold;e -6 19 15.2 1.3 1.8 1.6 red;e -6 18 13.68 1.4 2 3 sea;e -5 -19 33.98 1.3 1.8 1.6 red;e -5 -17 33.02 1.3 1.8 1.6 gold;e -5 -15 32.06 1.3 1.8 1.6 sea;e -5 -13 31.1 1.3 1.8 1.6 deep;e -5 -11 30.14 1.3 1.8 1.6 deep;e -5 -9 29.18 1.3 1.8 1.6 deep;e -5 -7 28.22 1.3 1.8 1.6 deep;e -5 -5 27.26 1.3 1.8 1.6 iv;e -5 -3 26.3 1.3 1.8 1.6 red;e -5 -1 25.34 1.3 1.8 1.6 gold;e -5 1 24.38 1.3 1.8 1.6 gold;e -5 3 23.42 1.3 1.8 1.6 red;e -5 5 22.46 1.3 1.8 1.6 iv;e -5 7 21.5 1.3 1.8 1.6 deep;e -5 9 20.54 1.3 1.8 1.6 deep;e -5 11 19.58 1.3 1.8 1.6 deep;e -5 13 18.62 1.3 1.8 1.6 deep;e -5 15 17.66 1.3 1.8 1.6 sea;e -5 17 16.7 1.3 1.8 1.6 gold;e -5 19 15.74 1.3 1.8 1.6 red;e -5 18 14.22 1.4 2 3 sea;e -4 -19 34.56 1.3 1.8 1.6 red;e -4 -17 33.6 1.3 1.8 1.6 gold;e -4 -15 32.64 1.3 1.8 1.6 sea;e -4 -13 31.68 1.3 1.8 1.6 deep;e -4 -11 30.72 1.3 1.8 1.6 deep;e -4 -9 29.76 1.3 1.8 1.6 deep;e -4 -7 28.8 1.3 1.8 1.6 iv;e -4 -5 27.84 1.3 1.8 1.6 red;e -4 -3 26.88 1.3 1.8 1.6 red;e -4 -1 25.92 1.3 1.8 1.6 gold;e -4 1 24.96 1.3 1.8 1.6 gold;e -4 3 24 1.3 1.8 1.6 red;e -4 5 23.04 1.3 1.8 1.6 red;e -4 7 22.08 1.3 1.8 1.6 iv;e -4 9 21.12 1.3 1.8 1.6 deep;e -4 11 20.16 1.3 1.8 1.6 deep;e -4 13 19.2 1.3 1.8 1.6 deep;e -4 15 18.24 1.3 1.8 1.6 sea;e -4 17 17.28 1.3 1.8 1.6 gold;e -4 19 16.32 1.3 1.8 1.6 red;e -4 18 14.8 1.4 2 3 sea;e -3 -19 35.18 1.3 1.8 1.6 red;e -3 -17 34.22 1.3 1.8 1.6 gold;e -3 -15 33.26 1.3 1.8 1.6 sea;e -3 -13 32.3 1.3 1.8 1.6 deep;e -3 -11 31.34 1.3 1.8 1.6 deep;e -3 -9 30.38 1.3 1.8 1.6 deep;e -3 -7 29.42 1.3 1.8 1.6 iv;e -3 -5 28.46 1.3 1.8 1.6 red;e -3 -3 27.5 1.3 1.8 1.6 gold;e -3 -1 26.54 1.3 1.8 1.6 gold;e -3 1 25.58 1.3 1.8 1.6 gold;e -3 3 24.62 1.3 1.8 1.6 gold;e -3 5 23.66 1.3 1.8 1.6 red;e -3 7 22.7 1.3 1.8 1.6 iv;e -3 9 21.74 1.3 1.8 1.6 deep;e -3 11 20.78 1.3 1.8 1.6 deep;e -3 13 19.82 1.3 1.8 1.6 deep;e -3 15 18.86 1.3 1.8 1.6 sea;e -3 17 17.9 1.3 1.8 1.6 gold;e -3 19 16.94 1.3 1.8 1.6 red;e -3 18 15.42 1.4 2 3 sea;e -2 -19 35.81 1.3 1.8 1.6 red;e -2 -17 34.85 1.3 1.8 1.6 gold;e -2 -15 33.89 1.3 1.8 1.6 sea;e -2 -13 32.93 1.3 1.8 1.6 deep;e -2 -11 31.97 1.3 1.8 1.6 deep;e -2 -9 31.01 1.3 1.8 1.6 deep;e -2 -7 30.05 1.3 1.8 1.6 iv;e -2 -5 29.09 1.3 1.8 1.6 red;e -2 -3 28.13 1.3 1.8 1.6 gold;e -2 -1 27.17 1.3 1.8 1.6 gold;e -2 1 26.21 1.3 1.8 1.6 gold;e -2 3 25.25 1.3 1.8 1.6 gold;e -2 5 24.29 1.3 1.8 1.6 red;e -2 7 23.33 1.3 1.8 1.6 iv;e -2 9 22.37 1.3 1.8 1.6 deep;e -2 11 21.41 1.3 1.8 1.6 deep;e -2 13 20.45 1.3 1.8 1.6 deep;e -2 15 19.49 1.3 1.8 1.6 sea;e -2 17 18.53 1.3 1.8 1.6 gold;e -2 19 17.57 1.3 1.8 1.6 red;e -2 18 16.05 1.4 2 3 sea;e -1 -19 36.46 1.3 1.8 1.6 red;e -1 -17 35.5 1.3 1.8 1.6 gold;e -1 -15 34.54 1.3 1.8 1.6 sea;e -1 -13 33.58 1.3 1.8 1.6 deep;e -1 -11 32.62 1.3 1.8 1.6 deep;e -1 -9 31.66 1.3 1.8 1.6 iv;e -1 -7 30.7 1.3 1.8 1.6 red;e -1 -5 29.74 1.3 1.8 1.6 red;e -1 -3 28.78 1.3 1.8 1.6 gold;e -1 -1 27.82 1.3 1.8 1.6 gold;e -1 1 26.86 1.3 1.8 1.6 gold;e -1 3 25.9 1.3 1.8 1.6 gold;e -1 5 24.94 1.3 1.8 1.6 red;e -1 7 23.98 1.3 1.8 1.6 red;e -1 9 23.02 1.3 1.8 1.6 iv;e -1 11 22.06 1.3 1.8 1.6 deep;e -1 13 21.1 1.3 1.8 1.6 deep;e -1 15 20.14 1.3 1.8 1.6 sea;e -1 17 19.18 1.3 1.8 1.6 gold;e -1 19 18.22 1.3 1.8 1.6 red;e -1 18 16.7 1.4 2 3 sea;e 0 -19 37.12 1.3 1.8 1.6 red;e 0 -17 36.16 1.3 1.8 1.6 gold;e 0 -15 35.2 1.3 1.8 1.6 sea;e 0 -13 34.24 1.3 1.8 1.6 deep;e 0 -11 33.28 1.3 1.8 1.6 deep;e 0 -9 32.32 1.3 1.8 1.6 iv;e 0 -7 31.36 1.3 1.8 1.6 red;e 0 -5 30.4 1.3 1.8 1.6 red;e 0 -3 29.44 1.3 1.8 1.6 gold;e 0 -1 28.48 1.3 1.8 1.6 gold;e 0 1 27.52 1.3 1.8 1.6 gold;e 0 3 26.56 1.3 1.8 1.6 gold;e 0 5 25.6 1.3 1.8 1.6 red;e 0 7 24.64 1.3 1.8 1.6 red;e 0 9 23.68 1.3 1.8 1.6 iv;e 0 11 22.72 1.3 1.8 1.6 deep;e 0 13 21.76 1.3 1.8 1.6 deep;e 0 15 20.8 1.3 1.8 1.6 sea;e 0 17 19.84 1.3 1.8 1.6 gold;e 0 19 18.88 1.3 1.8 1.6 red;e 0 18 17.36 1.4 2 3 sea;e 1 -19 37.78 1.3 1.8 1.6 red;e 1 -17 36.82 1.3 1.8 1.6 gold;e 1 -15 35.86 1.3 1.8 1.6 sea;e 1 -13 34.9 1.3 1.8 1.6 deep;e 1 -11 33.94 1.3 1.8 1.6 deep;e 1 -9 32.98 1.3 1.8 1.6 iv;e 1 -7 32.02 1.3 1.8 1.6 red;e 1 -5 31.06 1.3 1.8 1.6 red;e 1 -3 30.1 1.3 1.8 1.6 gold;e 1 -1 29.14 1.3 1.8 1.6 gold;e 1 1 28.18 1.3 1.8 1.6 gold;e 1 3 27.22 1.3 1.8 1.6 gold;e 1 5 26.26 1.3 1.8 1.6 red;e 1 7 25.3 1.3 1.8 1.6 red;e 1 9 24.34 1.3 1.8 1.6 iv;e 1 11 23.38 1.3 1.8 1.6 deep;e 1 13 22.42 1.3 1.8 1.6 deep;e 1 15 21.46 1.3 1.8 1.6 sea;e 1 17 20.5 1.3 1.8 1.6 gold;e 1 19 19.54 1.3 1.8 1.6 red;e 1 18 18.02 1.4 2 3 sea;e 2 -19 38.43 1.3 1.8 1.6 red;e 2 -17 37.47 1.3 1.8 1.6 gold;e 2 -15 36.51 1.3 1.8 1.6 sea;e 2 -13 35.55 1.3 1.8 1.6 deep;e 2 -11 34.59 1.3 1.8 1.6 deep;e 2 -9 33.63 1.3 1.8 1.6 deep;e 2 -7 32.67 1.3 1.8 1.6 iv;e 2 -5 31.71 1.3 1.8 1.6 red;e 2 -3 30.75 1.3 1.8 1.6 gold;e 2 -1 29.79 1.3 1.8 1.6 gold;e 2 1 28.83 1.3 1.8 1.6 gold;e 2 3 27.87 1.3 1.8 1.6 gold;e 2 5 26.91 1.3 1.8 1.6 red;e 2 7 25.95 1.3 1.8 1.6 iv;e 2 9 24.99 1.3 1.8 1.6 deep;e 2 11 24.03 1.3 1.8 1.6 deep;e 2 13 23.07 1.3 1.8 1.6 deep;e 2 15 22.11 1.3 1.8 1.6 sea;e 2 17 21.15 1.3 1.8 1.6 gold;e 2 19 20.19 1.3 1.8 1.6 red;e 2 18 18.67 1.4 2 3 sea;e 3 -19 39.06 1.3 1.8 1.6 red;e 3 -17 38.1 1.3 1.8 1.6 gold;e 3 -15 37.14 1.3 1.8 1.6 sea;e 3 -13 36.18 1.3 1.8 1.6 deep;e 3 -11 35.22 1.3 1.8 1.6 deep;e 3 -9 34.26 1.3 1.8 1.6 deep;e 3 -7 33.3 1.3 1.8 1.6 iv;e 3 -5 32.34 1.3 1.8 1.6 red;e 3 -3 31.38 1.3 1.8 1.6 gold;e 3 -1 30.42 1.3 1.8 1.6 gold;e 3 1 29.46 1.3 1.8 1.6 gold;e 3 3 28.5 1.3 1.8 1.6 gold;e 3 5 27.54 1.3 1.8 1.6 red;e 3 7 26.58 1.3 1.8 1.6 iv;e 3 9 25.62 1.3 1.8 1.6 deep;e 3 11 24.66 1.3 1.8 1.6 deep;e 3 13 23.7 1.3 1.8 1.6 deep;e 3 15 22.74 1.3 1.8 1.6 sea;e 3 17 21.78 1.3 1.8 1.6 gold;e 3 19 20.82 1.3 1.8 1.6 red;e 3 18 19.3 1.4 2 3 sea;e 4 -19 39.68 1.3 1.8 1.6 red;e 4 -17 38.72 1.3 1.8 1.6 gold;e 4 -15 37.76 1.3 1.8 1.6 sea;e 4 -13 36.8 1.3 1.8 1.6 deep;e 4 -11 35.84 1.3 1.8 1.6 deep;e 4 -9 34.88 1.3 1.8 1.6 deep;e 4 -7 33.92 1.3 1.8 1.6 iv;e 4 -5 32.96 1.3 1.8 1.6 red;e 4 -3 32 1.3 1.8 1.6 red;e 4 -1 31.04 1.3 1.8 1.6 gold;e 4 1 30.08 1.3 1.8 1.6 gold;e 4 3 29.12 1.3 1.8 1.6 red;e 4 5 28.16 1.3 1.8 1.6 red;e 4 7 27.2 1.3 1.8 1.6 iv;e 4 9 26.24 1.3 1.8 1.6 deep;e 4 11 25.28 1.3 1.8 1.6 deep;e 4 13 24.32 1.3 1.8 1.6 deep;e 4 15 23.36 1.3 1.8 1.6 sea;e 4 17 22.4 1.3 1.8 1.6 gold;e 4 19 21.44 1.3 1.8 1.6 red;e 4 18 19.92 1.4 2 3 sea;e 5 -19 40.26 1.3 1.8 1.6 red;e 5 -17 39.3 1.3 1.8 1.6 gold;e 5 -15 38.34 1.3 1.8 1.6 sea;e 5 -13 37.38 1.3 1.8 1.6 deep;e 5 -11 36.42 1.3 1.8 1.6 deep;e 5 -9 35.46 1.3 1.8 1.6 deep;e 5 -7 34.5 1.3 1.8 1.6 deep;e 5 -5 33.54 1.3 1.8 1.6 iv;e 5 -3 32.58 1.3 1.8 1.6 red;e 5 -1 31.62 1.3 1.8 1.6 gold;e 5 1 30.66 1.3 1.8 1.6 gold;e 5 3 29.7 1.3 1.8 1.6 red;e 5 5 28.74 1.3 1.8 1.6 iv;e 5 7 27.78 1.3 1.8 1.6 deep;e 5 9 26.82 1.3 1.8 1.6 deep;e 5 11 25.86 1.3 1.8 1.6 deep;e 5 13 24.9 1.3 1.8 1.6 deep;e 5 15 23.94 1.3 1.8 1.6 sea;e 5 17 22.98 1.3 1.8 1.6 gold;e 5 19 22.02 1.3 1.8 1.6 red;e 5 18 20.5 1.4 2 3 sea;e 6 -19 40.8 1.3 1.8 1.6 red;e 6 -17 39.84 1.3 1.8 1.6 gold;e 6 -15 38.88 1.3 1.8 1.6 sea;e 6 -13 37.92 1.3 1.8 1.6 deep;e 6 -11 36.96 1.3 1.8 1.6 deep;e 6 -9 36 1.3 1.8 1.6 deep;e 6 -7 35.04 1.3 1.8 1.6 deep;e 6 -5 34.08 1.3 1.8 1.6 iv;e 6 -3 33.12 1.3 1.8 1.6 red;e 6 -1 32.16 1.3 1.8 1.6 gold;e 6 1 31.2 1.3 1.8 1.6 gold;e 6 3 30.24 1.3 1.8 1.6 red;e 6 5 29.28 1.3 1.8 1.6 iv;e 6 7 28.32 1.3 1.8 1.6 deep;e 6 9 27.36 1.3 1.8 1.6 deep;e 6 11 26.4 1.3 1.8 1.6 deep;e 6 13 25.44 1.3 1.8 1.6 deep;e 6 15 24.48 1.3 1.8 1.6 sea;e 6 17 23.52 1.3 1.8 1.6 gold;e 6 19 22.56 1.3 1.8 1.6 red;e 6 18 21.04 1.4 2 3 sea;e 7 -19 41.3 1.3 1.8 1.6 red;e 7 -17 40.34 1.3 1.8 1.6 gold;e 7 -15 39.38 1.3 1.8 1.6 sea;e 7 -13 38.42 1.3 1.8 1.6 deep;e 7 -11 37.46 1.3 1.8 1.6 deep;e 7 -9 36.5 1.3 1.8 1.6 deep;e 7 -7 35.54 1.3 1.8 1.6 deep;e 7 -5 34.58 1.3 1.8 1.6 iv;e 7 -3 33.62 1.3 1.8 1.6 red;e 7 -1 32.66 1.3 1.8 1.6 red;e 7 1 31.7 1.3 1.8 1.6 red;e 7 3 30.74 1.3 1.8 1.6 red;e 7 5 29.78 1.3 1.8 1.6 iv;e 7 7 28.82 1.3 1.8 1.6 deep;e 7 9 27.86 1.3 1.8 1.6 deep;e 7 11 26.9 1.3 1.8 1.6 deep;e 7 13 25.94 1.3 1.8 1.6 deep;e 7 15 24.98 1.3 1.8 1.6 sea;e 7 17 24.02 1.3 1.8 1.6 gold;e 7 19 23.06 1.3 1.8 1.6 red;e 7 18 21.54 1.4 2 3 sea;e 8 -19 41.74 1.3 1.8 1.6 red;e 8 -17 40.78 1.3 1.8 1.6 gold;e 8 -15 39.82 1.3 1.8 1.6 sea;e 8 -13 38.86 1.3 1.8 1.6 deep;e 8 -11 37.9 1.3 1.8 1.6 deep;e 8 -9 36.94 1.3 1.8 1.6 deep;e 8 -7 35.98 1.3 1.8 1.6 deep;e 8 -5 35.02 1.3 1.8 1.6 deep;e 8 -3 34.06 1.3 1.8 1.6 iv;e 8 -1 33.1 1.3 1.8 1.6 red;e 8 1 32.14 1.3 1.8 1.6 red;e 8 3 31.18 1.3 1.8 1.6 iv;e 8 5 30.22 1.3 1.8 1.6 deep;e 8 7 29.26 1.3 1.8 1.6 deep;e 8 9 28.3 1.3 1.8 1.6 deep;e 8 11 27.34 1.3 1.8 1.6 deep;e 8 13 26.38 1.3 1.8 1.6 deep;e 8 15 25.42 1.3 1.8 1.6 sea;e 8 17 24.46 1.3 1.8 1.6 gold;e 8 19 23.5 1.3 1.8 1.6 red;e 8 18 21.98 1.4 2 3 sea;e 9 -19 42.14 1.3 1.8 1.6 red;e 9 -17 41.18 1.3 1.8 1.6 gold;e 9 -15 40.22 1.3 1.8 1.6 sea;e 9 -13 39.26 1.3 1.8 1.6 deep;e 9 -11 38.3 1.3 1.8 1.6 deep;e 9 -9 37.34 1.3 1.8 1.6 deep;e 9 -7 36.38 1.3 1.8 1.6 deep;e 9 -5 35.42 1.3 1.8 1.6 deep;e 9 -3 34.46 1.3 1.8 1.6 iv;e 9 -1 33.5 1.3 1.8 1.6 red;e 9 1 32.54 1.3 1.8 1.6 red;e 9 3 31.58 1.3 1.8 1.6 iv;e 9 5 30.62 1.3 1.8 1.6 deep;e 9 7 29.66 1.3 1.8 1.6 deep;e 9 9 28.7 1.3 1.8 1.6 deep;e 9 11 27.74 1.3 1.8 1.6 deep;e 9 13 26.78 1.3 1.8 1.6 deep;e 9 15 25.82 1.3 1.8 1.6 sea;e 9 17 24.86 1.3 1.8 1.6 gold;e 9 19 23.9 1.3 1.8 1.6 red;e 9 18 22.38 1.4 2 3 sea;e 10 -19 42.47 1.3 1.8 1.6 red;e 10 -17 41.51 1.3 1.8 1.6 gold;e 10 -15 40.55 1.3 1.8 1.6 sea;e 10 -13 39.59 1.3 1.8 1.6 deep;e 10 -11 38.63 1.3 1.8 1.6 deep;e 10 -9 37.67 1.3 1.8 1.6 deep;e 10 -7 36.71 1.3 1.8 1.6 deep;e 10 -5 35.75 1.3 1.8 1.6 deep;e 10 -3 34.79 1.3 1.8 1.6 iv;e 10 -1 33.83 1.3 1.8 1.6 red;e 10 1 32.87 1.3 1.8 1.6 red;e 10 3 31.91 1.3 1.8 1.6 iv;e 10 5 30.95 1.3 1.8 1.6 deep;e 10 7 29.99 1.3 1.8 1.6 deep;e 10 9 29.03 1.3 1.8 1.6 deep;e 10 11 28.07 1.3 1.8 1.6 deep;e 10 13 27.11 1.3 1.8 1.6 deep;e 10 15 26.15 1.3 1.8 1.6 sea;e 10 17 25.19 1.3 1.8 1.6 gold;e 10 19 24.23 1.3 1.8 1.6 red;e 10 18 22.71 1.4 2 3 sea;e 11 -19 42.73 1.3 1.8 1.6 red;e 11 -17 41.77 1.3 1.8 1.6 gold;e 11 -15 40.81 1.3 1.8 1.6 sea;e 11 -13 39.85 1.3 1.8 1.6 deep;e 11 -11 38.89 1.3 1.8 1.6 deep;e 11 -9 37.93 1.3 1.8 1.6 deep;e 11 -7 36.97 1.3 1.8 1.6 deep;e 11 -5 36.01 1.3 1.8 1.6 deep;e 11 -3 35.05 1.3 1.8 1.6 deep;e 11 -1 34.09 1.3 1.8 1.6 iv;e 11 1 33.13 1.3 1.8 1.6 iv;e 11 3 32.17 1.3 1.8 1.6 deep;e 11 5 31.21 1.3 1.8 1.6 deep;e 11 7 30.25 1.3 1.8 1.6 deep;e 11 9 29.29 1.3 1.8 1.6 deep;e 11 11 28.33 1.3 1.8 1.6 deep;e 11 13 27.37 1.3 1.8 1.6 deep;e 11 15 26.41 1.3 1.8 1.6 sea;e 11 17 25.45 1.3 1.8 1.6 gold;e 11 19 24.49 1.3 1.8 1.6 red;e 11 18 22.97 1.4 2 3 sea;e 12 -19 42.93 1.3 1.8 1.6 red;e 12 -17 41.97 1.3 1.8 1.6 gold;e 12 -15 41.01 1.3 1.8 1.6 sea;e 12 -13 40.05 1.3 1.8 1.6 deep;e 12 -11 39.09 1.3 1.8 1.6 deep;e 12 -9 38.13 1.3 1.8 1.6 deep;e 12 -7 37.17 1.3 1.8 1.6 deep;e 12 -5 36.21 1.3 1.8 1.6 deep;e 12 -3 35.25 1.3 1.8 1.6 deep;e 12 -1 34.29 1.3 1.8 1.6 iv;e 12 1 33.33 1.3 1.8 1.6 iv;e 12 3 32.37 1.3 1.8 1.6 deep;e 12 5 31.41 1.3 1.8 1.6 deep;e 12 7 30.45 1.3 1.8 1.6 deep;e 12 9 29.49 1.3 1.8 1.6 deep;e 12 11 28.53 1.3 1.8 1.6 deep;e 12 13 27.57 1.3 1.8 1.6 deep;e 12 15 26.61 1.3 1.8 1.6 sea;e 12 17 25.65 1.3 1.8 1.6 gold;e 12 19 24.69 1.3 1.8 1.6 red;e 12 18 23.17 1.4 2 3 sea;e 13 -19 43.06 1.3 1.8 1.6 red;e 13 -17 42.1 1.3 1.8 1.6 gold;e 13 -15 41.14 1.3 1.8 1.6 sea;e 13 -13 40.18 1.3 1.8 1.6 deep;e 13 -11 39.22 1.3 1.8 1.6 deep;e 13 -9 38.26 1.3 1.8 1.6 deep;e 13 -7 37.3 1.3 1.8 1.6 deep;e 13 -5 36.34 1.3 1.8 1.6 deep;e 13 -3 35.38 1.3 1.8 1.6 deep;e 13 -1 34.42 1.3 1.8 1.6 iv;e 13 1 33.46 1.3 1.8 1.6 iv;e 13 3 32.5 1.3 1.8 1.6 deep;e 13 5 31.54 1.3 1.8 1.6 deep;e 13 7 30.58 1.3 1.8 1.6 deep;e 13 9 29.62 1.3 1.8 1.6 deep;e 13 11 28.66 1.3 1.8 1.6 deep;e 13 13 27.7 1.3 1.8 1.6 deep;e 13 15 26.74 1.3 1.8 1.6 sea;e 13 17 25.78 1.3 1.8 1.6 gold;e 13 19 24.82 1.3 1.8 1.6 red;e 13 18 23.3 1.4 2 3 sea;e 14 -19 43.12 1.3 1.8 1.6 red;e 14 -17 42.16 1.3 1.8 1.6 gold;e 14 -15 41.2 1.3 1.8 1.6 sea;e 14 -13 40.24 1.3 1.8 1.6 deep;e 14 -11 39.28 1.3 1.8 1.6 deep;e 14 -9 38.32 1.3 1.8 1.6 deep;e 14 -7 37.36 1.3 1.8 1.6 deep;e 14 -5 36.4 1.3 1.8 1.6 deep;e 14 -3 35.44 1.3 1.8 1.6 deep;e 14 -1 34.48 1.3 1.8 1.6 deep;e 14 1 33.52 1.3 1.8 1.6 deep;e 14 3 32.56 1.3 1.8 1.6 deep;e 14 5 31.6 1.3 1.8 1.6 deep;e 14 7 30.64 1.3 1.8 1.6 deep;e 14 9 29.68 1.3 1.8 1.6 deep;e 14 11 28.72 1.3 1.8 1.6 deep;e 14 13 27.76 1.3 1.8 1.6 deep;e 14 15 26.8 1.3 1.8 1.6 sea;e 14 17 25.84 1.3 1.8 1.6 gold;e 14 19 24.88 1.3 1.8 1.6 red;e 14 18 23.36 1.4 2 3 sea;e 15 -19 43.1 1.3 1.8 1.6 red;e 15 -17 42.14 1.3 1.8 1.6 gold;e 15 -15 41.18 1.3 1.8 1.6 sea;e 15 -13 40.22 1.3 1.8 1.6 deep;e 15 -11 39.26 1.3 1.8 1.6 deep;e 15 -9 38.3 1.3 1.8 1.6 deep;e 15 -7 37.34 1.3 1.8 1.6 deep;e 15 -5 36.38 1.3 1.8 1.6 deep;e 15 -3 35.42 1.3 1.8 1.6 deep;e 15 -1 34.46 1.3 1.8 1.6 deep;e 15 1 33.5 1.3 1.8 1.6 deep;e 15 3 32.54 1.3 1.8 1.6 deep;e 15 5 31.58 1.3 1.8 1.6 deep;e 15 7 30.62 1.3 1.8 1.6 deep;e 15 9 29.66 1.3 1.8 1.6 deep;e 15 11 28.7 1.3 1.8 1.6 deep;e 15 13 27.74 1.3 1.8 1.6 deep;e 15 15 26.78 1.3 1.8 1.6 sea;e 15 17 25.82 1.3 1.8 1.6 gold;e 15 19 24.86 1.3 1.8 1.6 red;e 15 18 23.34 1.4 2 3 sea;e 16 -19 43.01 1.3 1.8 1.6 red;e 16 -17 42.05 1.3 1.8 1.6 gold;e 16 -15 41.09 1.3 1.8 1.6 sea;e 16 -13 40.13 1.3 1.8 1.6 deep;e 16 -11 39.17 1.3 1.8 1.6 deep;e 16 -9 38.21 1.3 1.8 1.6 deep;e 16 -7 37.25 1.3 1.8 1.6 deep;e 16 -5 36.29 1.3 1.8 1.6 deep;e 16 -3 35.33 1.3 1.8 1.6 deep;e 16 -1 34.37 1.3 1.8 1.6 deep;e 16 1 33.41 1.3 1.8 1.6 deep;e 16 3 32.45 1.3 1.8 1.6 deep;e 16 5 31.49 1.3 1.8 1.6 deep;e 16 7 30.53 1.3 1.8 1.6 deep;e 16 9 29.57 1.3 1.8 1.6 deep;e 16 11 28.61 1.3 1.8 1.6 deep;e 16 13 27.65 1.3 1.8 1.6 deep;e 16 15 26.69 1.3 1.8 1.6 sea;e 16 17 25.73 1.3 1.8 1.6 gold;e 16 19 24.77 1.3 1.8 1.6 red;e 16 18 23.25 1.4 2 3 sea;e 17 -19 42.85 1.3 1.8 1.6 red;e 17 -17 41.89 1.3 1.8 1.6 gold;e 17 -15 40.93 1.3 1.8 1.6 sea;e 17 -13 39.97 1.3 1.8 1.6 deep;e 17 -11 39.01 1.3 1.8 1.6 deep;e 17 -9 38.05 1.3 1.8 1.6 deep;e 17 -7 37.09 1.3 1.8 1.6 deep;e 17 -5 36.13 1.3 1.8 1.6 deep;e 17 -3 35.17 1.3 1.8 1.6 deep;e 17 -1 34.21 1.3 1.8 1.6 deep;e 17 1 33.25 1.3 1.8 1.6 deep;e 17 3 32.29 1.3 1.8 1.6 deep;e 17 5 31.33 1.3 1.8 1.6 deep;e 17 7 30.37 1.3 1.8 1.6 deep;e 17 9 29.41 1.3 1.8 1.6 deep;e 17 11 28.45 1.3 1.8 1.6 deep;e 17 13 27.49 1.3 1.8 1.6 deep;e 17 15 26.53 1.3 1.8 1.6 sea;e 17 17 25.57 1.3 1.8 1.6 gold;e 17 19 24.61 1.3 1.8 1.6 red;e 17 18 23.09 1.4 2 3 sea;e 18 -19 42.62 1.3 1.8 1.6 red;e 18 -17 41.66 1.3 1.8 1.6 gold;e 18 -15 40.7 1.3 1.8 1.6 sea;e 18 -13 39.74 1.3 1.8 1.6 deep;e 18 -11 38.78 1.3 1.8 1.6 deep;e 18 -9 37.82 1.3 1.8 1.6 deep;e 18 -7 36.86 1.3 1.8 1.6 deep;e 18 -5 35.9 1.3 1.8 1.6 deep;e 18 -3 34.94 1.3 1.8 1.6 deep;e 18 -1 33.98 1.3 1.8 1.6 deep;e 18 1 33.02 1.3 1.8 1.6 deep;e 18 3 32.06 1.3 1.8 1.6 deep;e 18 5 31.1 1.3 1.8 1.6 deep;e 18 7 30.14 1.3 1.8 1.6 deep;e 18 9 29.18 1.3 1.8 1.6 deep;e 18 11 28.22 1.3 1.8 1.6 deep;e 18 13 27.26 1.3 1.8 1.6 deep;e 18 15 26.3 1.3 1.8 1.6 sea;e 18 17 25.34 1.3 1.8 1.6 gold;e 18 19 24.38 1.3 1.8 1.6 red;e 18 18 22.86 1.4 2 3 sea;e 19 -19 42.33 1.3 1.8 1.6 red;e 19 -17 41.37 1.3 1.8 1.6 gold;e 19 -15 40.41 1.3 1.8 1.6 sea;e 19 -13 39.45 1.3 1.8 1.6 deep;e 19 -11 38.49 1.3 1.8 1.6 deep;e 19 -9 37.53 1.3 1.8 1.6 deep;e 19 -7 36.57 1.3 1.8 1.6 deep;e 19 -5 35.61 1.3 1.8 1.6 deep;e 19 -3 34.65 1.3 1.8 1.6 deep;e 19 -1 33.69 1.3 1.8 1.6 deep;e 19 1 32.73 1.3 1.8 1.6 deep;e 19 3 31.77 1.3 1.8 1.6 deep;e 19 5 30.81 1.3 1.8 1.6 deep;e 19 7 29.85 1.3 1.8 1.6 deep;e 19 9 28.89 1.3 1.8 1.6 deep;e 19 11 27.93 1.3 1.8 1.6 deep;e 19 13 26.97 1.3 1.8 1.6 deep;e 19 15 26.01 1.3 1.8 1.6 sea;e 19 17 25.05 1.3 1.8 1.6 gold;e 19 19 24.09 1.3 1.8 1.6 red;e 19 18 22.57 1.4 2 3 sea;e 20 -19 41.97 1.3 1.8 1.6 red;e 20 -17 41.01 1.3 1.8 1.6 gold;e 20 -15 40.05 1.3 1.8 1.6 sea;e 20 -13 39.09 1.3 1.8 1.6 deep;e 20 -11 38.13 1.3 1.8 1.6 deep;e 20 -9 37.17 1.3 1.8 1.6 deep;e 20 -7 36.21 1.3 1.8 1.6 deep;e 20 -5 35.25 1.3 1.8 1.6 deep;e 20 -3 34.29 1.3 1.8 1.6 deep;e 20 -1 33.33 1.3 1.8 1.6 deep;e 20 1 32.37 1.3 1.8 1.6 deep;e 20 3 31.41 1.3 1.8 1.6 deep;e 20 5 30.45 1.3 1.8 1.6 deep;e 20 7 29.49 1.3 1.8 1.6 deep;e 20 9 28.53 1.3 1.8 1.6 deep;e 20 11 27.57 1.3 1.8 1.6 deep;e 20 13 26.61 1.3 1.8 1.6 deep;e 20 15 25.65 1.3 1.8 1.6 sea;e 20 17 24.69 1.3 1.8 1.6 gold;e 20 19 23.73 1.3 1.8 1.6 red;e 20 18 22.21 1.4 2 3 sea;e 21 -19 41.55 1.3 1.8 1.6 red;e 21 -17 40.59 1.3 1.8 1.6 gold;e 21 -15 39.63 1.3 1.8 1.6 sea;e 21 -13 38.67 1.3 1.8 1.6 deep;e 21 -11 37.71 1.3 1.8 1.6 deep;e 21 -9 36.75 1.3 1.8 1.6 deep;e 21 -7 35.79 1.3 1.8 1.6 deep;e 21 -5 34.83 1.3 1.8 1.6 deep;e 21 -3 33.87 1.3 1.8 1.6 deep;e 21 -1 32.91 1.3 1.8 1.6 deep;e 21 1 31.95 1.3 1.8 1.6 deep;e 21 3 30.99 1.3 1.8 1.6 deep;e 21 5 30.03 1.3 1.8 1.6 deep;e 21 7 29.07 1.3 1.8 1.6 deep;e 21 9 28.11 1.3 1.8 1.6 deep;e 21 11 27.15 1.3 1.8 1.6 deep;e 21 13 26.19 1.3 1.8 1.6 deep;e 21 15 25.23 1.3 1.8 1.6 sea;e 21 17 24.27 1.3 1.8 1.6 gold;e 21 19 23.31 1.3 1.8 1.6 red;e 21 18 21.79 1.4 2 3 sea;e 22 -19 41.08 1.3 1.8 1.6 red;e 22 -17 40.12 1.3 1.8 1.6 gold;e 22 -15 39.16 1.3 1.8 1.6 sea;e 22 -13 38.2 1.3 1.8 1.6 deep;e 22 -11 37.24 1.3 1.8 1.6 deep;e 22 -9 36.28 1.3 1.8 1.6 deep;e 22 -7 35.32 1.3 1.8 1.6 deep;e 22 -5 34.36 1.3 1.8 1.6 deep;e 22 -3 33.4 1.3 1.8 1.6 deep;e 22 -1 32.44 1.3 1.8 1.6 deep;e 22 1 31.48 1.3 1.8 1.6 deep;e 22 3 30.52 1.3 1.8 1.6 deep;e 22 5 29.56 1.3 1.8 1.6 deep;e 22 7 28.6 1.3 1.8 1.6 deep;e 22 9 27.64 1.3 1.8 1.6 deep;e 22 11 26.68 1.3 1.8 1.6 deep;e 22 13 25.72 1.3 1.8 1.6 deep;e 22 15 24.76 1.3 1.8 1.6 sea;e 22 17 23.8 1.3 1.8 1.6 gold;e 22 19 22.84 1.3 1.8 1.6 red;e 22 18 21.32 1.4 2 3 sea;e 23 -19 40.57 1.3 1.8 1.6 red;e 23 -17 39.61 1.3 1.8 1.6 gold;e 23 -15 38.65 1.3 1.8 1.6 sea;e 23 -13 37.69 1.3 1.8 1.6 deep;e 23 -11 36.73 1.3 1.8 1.6 deep;e 23 -9 35.77 1.3 1.8 1.6 deep;e 23 -7 34.81 1.3 1.8 1.6 deep;e 23 -5 33.85 1.3 1.8 1.6 deep;e 23 -3 32.89 1.3 1.8 1.6 deep;e 23 -1 31.93 1.3 1.8 1.6 deep;e 23 1 30.97 1.3 1.8 1.6 deep;e 23 3 30.01 1.3 1.8 1.6 deep;e 23 5 29.05 1.3 1.8 1.6 deep;e 23 7 28.09 1.3 1.8 1.6 deep;e 23 9 27.13 1.3 1.8 1.6 deep;e 23 11 26.17 1.3 1.8 1.6 deep;e 23 13 25.21 1.3 1.8 1.6 deep;e 23 15 24.25 1.3 1.8 1.6 sea;e 23 17 23.29 1.3 1.8 1.6 gold;e 23 19 22.33 1.3 1.8 1.6 red;e 23 18 20.81 1.4 2 3 sea;e 24 -19 40 1.3 1.8 1.6 red;e 24 -17 39.04 1.3 1.8 1.6 gold;e 24 -15 38.08 1.3 1.8 1.6 sea;e 24 -13 37.12 1.3 1.8 1.6 deep;e 24 -11 36.16 1.3 1.8 1.6 deep;e 24 -9 35.2 1.3 1.8 1.6 deep;e 24 -7 34.24 1.3 1.8 1.6 deep;e 24 -5 33.28 1.3 1.8 1.6 deep;e 24 -3 32.32 1.3 1.8 1.6 deep;e 24 -1 31.36 1.3 1.8 1.6 deep;e 24 1 30.4 1.3 1.8 1.6 deep;e 24 3 29.44 1.3 1.8 1.6 deep;e 24 5 28.48 1.3 1.8 1.6 deep;e 24 7 27.52 1.3 1.8 1.6 deep;e 24 9 26.56 1.3 1.8 1.6 deep;e 24 11 25.6 1.3 1.8 1.6 deep;e 24 13 24.64 1.3 1.8 1.6 deep;e 24 15 23.68 1.3 1.8 1.6 sea;e 24 17 22.72 1.3 1.8 1.6 gold;e 24 19 21.76 1.3 1.8 1.6 red;e 24 18 20.24 1.4 2 3 sea;e 25 -19 39.41 1.3 1.8 1.6 red;e 25 -17 38.45 1.3 1.8 1.6 gold;e 25 -15 37.49 1.3 1.8 1.6 sea;e 25 -13 36.53 1.3 1.8 1.6 deep;e 25 -11 35.57 1.3 1.8 1.6 deep;e 25 -9 34.61 1.3 1.8 1.6 deep;e 25 -7 33.65 1.3 1.8 1.6 deep;e 25 -5 32.69 1.3 1.8 1.6 deep;e 25 -3 31.73 1.3 1.8 1.6 deep;e 25 -1 30.77 1.3 1.8 1.6 deep;e 25 1 29.81 1.3 1.8 1.6 deep;e 25 3 28.85 1.3 1.8 1.6 deep;e 25 5 27.89 1.3 1.8 1.6 deep;e 25 7 26.93 1.3 1.8 1.6 deep;e 25 9 25.97 1.3 1.8 1.6 deep;e 25 11 25.01 1.3 1.8 1.6 deep;e 25 13 24.05 1.3 1.8 1.6 deep;e 25 15 23.09 1.3 1.8 1.6 sea;e 25 17 22.13 1.3 1.8 1.6 gold;e 25 19 21.17 1.3 1.8 1.6 red;e 25 18 19.65 1.4 2 3 sea;e 26 -19 38.79 1.3 1.8 1.6 red;e 26 -17 37.83 1.3 1.8 1.6 gold;e 26 -15 36.87 1.3 1.8 1.6 sea;e 26 -13 35.91 1.3 1.8 1.6 deep;e 26 -11 34.95 1.3 1.8 1.6 deep;e 26 -9 33.99 1.3 1.8 1.6 deep;e 26 -7 33.03 1.3 1.8 1.6 deep;e 26 -5 32.07 1.3 1.8 1.6 deep;e 26 -3 31.11 1.3 1.8 1.6 deep;e 26 -1 30.15 1.3 1.8 1.6 deep;e 26 1 29.19 1.3 1.8 1.6 deep;e 26 3 28.23 1.3 1.8 1.6 deep;e 26 5 27.27 1.3 1.8 1.6 deep;e 26 7 26.31 1.3 1.8 1.6 deep;e 26 9 25.35 1.3 1.8 1.6 deep;e 26 11 24.39 1.3 1.8 1.6 deep;e 26 13 23.43 1.3 1.8 1.6 deep;e 26 15 22.47 1.3 1.8 1.6 sea;e 26 17 21.51 1.3 1.8 1.6 gold;e 26 19 20.55 1.3 1.8 1.6 red;e 26 18 19.03 1.4 2 3 sea;e 27 -19 38.14 1.3 1.8 1.6 red;e 27 -17 37.18 1.3 1.8 1.6 gold;e 27 -15 36.22 1.3 1.8 1.6 sea;e 27 -13 35.26 1.3 1.8 1.6 deep;e 27 -11 34.3 1.3 1.8 1.6 deep;e 27 -9 33.34 1.3 1.8 1.6 deep;e 27 -7 32.38 1.3 1.8 1.6 deep;e 27 -5 31.42 1.3 1.8 1.6 deep;e 27 -3 30.46 1.3 1.8 1.6 deep;e 27 -1 29.5 1.3 1.8 1.6 deep;e 27 1 28.54 1.3 1.8 1.6 deep;e 27 3 27.58 1.3 1.8 1.6 deep;e 27 5 26.62 1.3 1.8 1.6 deep;e 27 7 25.66 1.3 1.8 1.6 deep;e 27 9 24.7 1.3 1.8 1.6 deep;e 27 11 23.74 1.3 1.8 1.6 deep;e 27 13 22.78 1.3 1.8 1.6 deep;e 27 15 21.82 1.3 1.8 1.6 sea;e 27 17 20.86 1.3 1.8 1.6 gold;e 27 19 19.9 1.3 1.8 1.6 red;e 27 18 18.38 1.4 2 3 sea;e 28 -19 37.49 1.3 1.8 1.6 red;e 28 -17 36.53 1.3 1.8 1.6 gold;e 28 -15 35.57 1.3 1.8 1.6 sea;e 28 -13 34.61 1.3 1.8 1.6 deep;e 28 -11 33.65 1.3 1.8 1.6 deep;e 28 -9 32.69 1.3 1.8 1.6 deep;e 28 -7 31.73 1.3 1.8 1.6 deep;e 28 -5 30.77 1.3 1.8 1.6 deep;e 28 -3 29.81 1.3 1.8 1.6 deep;e 28 -1 28.85 1.3 1.8 1.6 deep;e 28 1 27.89 1.3 1.8 1.6 deep;e 28 3 26.93 1.3 1.8 1.6 deep;e 28 5 25.97 1.3 1.8 1.6 deep;e 28 7 25.01 1.3 1.8 1.6 deep;e 28 9 24.05 1.3 1.8 1.6 deep;e 28 11 23.09 1.3 1.8 1.6 deep;e 28 13 22.13 1.3 1.8 1.6 deep;e 28 15 21.17 1.3 1.8 1.6 sea;e 28 17 20.21 1.3 1.8 1.6 gold;e 28 19 19.25 1.3 1.8 1.6 red;e 28 18 17.73 1.4 2 3 sea;e 29 -19 36.83 1.3 1.8 1.6 red;e 29 -17 35.87 1.3 1.8 1.6 gold;e 29 -15 34.91 1.3 1.8 1.6 sea;e 29 -13 33.95 1.3 1.8 1.6 sea;e 29 -11 32.99 1.3 1.8 1.6 sea;e 29 -9 32.03 1.3 1.8 1.6 sea;e 29 -7 31.07 1.3 1.8 1.6 sea;e 29 -5 30.11 1.3 1.8 1.6 sea;e 29 -3 29.15 1.3 1.8 1.6 sea;e 29 -1 28.19 1.3 1.8 1.6 sea;e 29 1 27.23 1.3 1.8 1.6 sea;e 29 3 26.27 1.3 1.8 1.6 sea;e 29 5 25.31 1.3 1.8 1.6 sea;e 29 7 24.35 1.3 1.8 1.6 sea;e 29 9 23.39 1.3 1.8 1.6 sea;e 29 11 22.43 1.3 1.8 1.6 sea;e 29 13 21.47 1.3 1.8 1.6 sea;e 29 15 20.51 1.3 1.8 1.6 sea;e 29 17 19.55 1.3 1.8 1.6 gold;e 29 19 18.59 1.3 1.8 1.6 red;e 29 18 17.07 1.4 2 3 sea;e 30 -19 36.17 1.3 1.8 1.6 red;e 30 -17 35.21 1.3 1.8 1.6 gold;e 30 -15 34.25 1.3 1.8 1.6 sea;e 30 -13 33.29 1.3 1.8 1.6 sea;e 30 -11 32.33 1.3 1.8 1.6 sea;e 30 -9 31.37 1.3 1.8 1.6 sea;e 30 -7 30.41 1.3 1.8 1.6 sea;e 30 -5 29.45 1.3 1.8 1.6 sea;e 30 -3 28.49 1.3 1.8 1.6 sea;e 30 -1 27.53 1.3 1.8 1.6 sea;e 30 1 26.57 1.3 1.8 1.6 sea;e 30 3 25.61 1.3 1.8 1.6 sea;e 30 5 24.65 1.3 1.8 1.6 sea;e 30 7 23.69 1.3 1.8 1.6 sea;e 30 9 22.73 1.3 1.8 1.6 sea;e 30 11 21.77 1.3 1.8 1.6 sea;e 30 13 20.81 1.3 1.8 1.6 sea;e 30 15 19.85 1.3 1.8 1.6 sea;e 30 17 18.89 1.3 1.8 1.6 gold;e 30 19 17.93 1.3 1.8 1.6 red;e 30 18 16.41 1.4 2 3 sea;e 31 -19 35.53 1.3 1.8 1.6 red;e 31 -17 34.57 1.3 1.8 1.6 gold;e 31 -15 33.61 1.3 1.8 1.6 gold;e 31 -13 32.65 1.3 1.8 1.6 gold;e 31 -11 31.69 1.3 1.8 1.6 gold;e 31 -9 30.73 1.3 1.8 1.6 gold;e 31 -7 29.77 1.3 1.8 1.6 gold;e 31 -5 28.81 1.3 1.8 1.6 gold;e 31 -3 27.85 1.3 1.8 1.6 gold;e 31 -1 26.89 1.3 1.8 1.6 gold;e 31 1 25.93 1.3 1.8 1.6 gold;e 31 3 24.97 1.3 1.8 1.6 gold;e 31 5 24.01 1.3 1.8 1.6 gold;e 31 7 23.05 1.3 1.8 1.6 gold;e 31 9 22.09 1.3 1.8 1.6 gold;e 31 11 21.13 1.3 1.8 1.6 gold;e 31 13 20.17 1.3 1.8 1.6 gold;e 31 15 19.21 1.3 1.8 1.6 gold;e 31 17 18.25 1.3 1.8 1.6 gold;e 31 19 17.29 1.3 1.8 1.6 red;e 31 18 15.77 1.4 2 3 sea;e 32 -19 34.9 1.3 1.8 1.6 red;e 32 -17 33.94 1.3 1.8 1.6 gold;e 32 -15 32.98 1.3 1.8 1.6 gold;e 32 -13 32.02 1.3 1.8 1.6 gold;e 32 -11 31.06 1.3 1.8 1.6 gold;e 32 -9 30.1 1.3 1.8 1.6 gold;e 32 -7 29.14 1.3 1.8 1.6 gold;e 32 -5 28.18 1.3 1.8 1.6 gold;e 32 -3 27.22 1.3 1.8 1.6 gold;e 32 -1 26.26 1.3 1.8 1.6 gold;e 32 1 25.3 1.3 1.8 1.6 gold;e 32 3 24.34 1.3 1.8 1.6 gold;e 32 5 23.38 1.3 1.8 1.6 gold;e 32 7 22.42 1.3 1.8 1.6 gold;e 32 9 21.46 1.3 1.8 1.6 gold;e 32 11 20.5 1.3 1.8 1.6 gold;e 32 13 19.54 1.3 1.8 1.6 gold;e 32 15 18.58 1.3 1.8 1.6 gold;e 32 17 17.62 1.3 1.8 1.6 gold;e 32 19 16.66 1.3 1.8 1.6 red;e 32 18 15.14 1.4 2 3 sea;e 33 -19 34.3 1.3 1.8 1.6 red;e 33 -17 33.34 1.3 1.8 1.6 red;e 33 -15 32.38 1.3 1.8 1.6 red;e 33 -13 31.42 1.3 1.8 1.6 red;e 33 -11 30.46 1.3 1.8 1.6 red;e 33 -9 29.5 1.3 1.8 1.6 red;e 33 -7 28.54 1.3 1.8 1.6 red;e 33 -5 27.58 1.3 1.8 1.6 red;e 33 -3 26.62 1.3 1.8 1.6 red;e 33 -1 25.66 1.3 1.8 1.6 red;e 33 1 24.7 1.3 1.8 1.6 red;e 33 3 23.74 1.3 1.8 1.6 red;e 33 5 22.78 1.3 1.8 1.6 red;e 33 7 21.82 1.3 1.8 1.6 red;e 33 9 20.86 1.3 1.8 1.6 red;e 33 11 19.9 1.3 1.8 1.6 red;e 33 13 18.94 1.3 1.8 1.6 red;e 33 15 17.98 1.3 1.8 1.6 red;e 33 17 17.02 1.3 1.8 1.6 red;e 33 19 16.06 1.3 1.8 1.6 red;e 33 18 14.54 1.4 2 3 sea;e 34 -19 33.74 1.3 1.8 1.6 red;e 34 -17 32.78 1.3 1.8 1.6 red;e 34 -15 31.82 1.3 1.8 1.6 red;e 34 -13 30.86 1.3 1.8 1.6 red;e 34 -11 29.9 1.3 1.8 1.6 red;e 34 -9 28.94 1.3 1.8 1.6 red;e 34 -7 27.98 1.3 1.8 1.6 red;e 34 -5 27.02 1.3 1.8 1.6 red;e 34 -3 26.06 1.3 1.8 1.6 red;e 34 -1 25.1 1.3 1.8 1.6 red;e 34 1 24.14 1.3 1.8 1.6 red;e 34 3 23.18 1.3 1.8 1.6 red;e 34 5 22.22 1.3 1.8 1.6 red;e 34 7 21.26 1.3 1.8 1.6 red;e 34 9 20.3 1.3 1.8 1.6 red;e 34 11 19.34 1.3 1.8 1.6 red;e 34 13 18.38 1.3 1.8 1.6 red;e 34 15 17.42 1.3 1.8 1.6 red;e 34 17 16.46 1.3 1.8 1.6 red;e 34 19 15.5 1.3 1.8 1.6 red;e 34 18 13.98 1.4 2 3 sea;l -34 -18 40.02 -39 -18 37.02 1.2 gold;e -39 -18 35.02 1.6 1.6 3 red;l -34 -14 38.1 -39 -14 35.1 1.2 gold;e -39 -14 33.1 1.6 1.6 3 sun;l -34 -10 36.18 -39 -10 33.18 1.2 gold;e -39 -10 31.18 1.6 1.6 3 sun;l -34 -6 34.26 -39 -6 31.26 1.2 gold;e -39 -6 29.26 1.6 1.6 3 red;l -34 -2 32.34 -39 -2 29.34 1.2 gold;e -39 -2 27.34 1.6 1.6 3 sun;l -34 2 30.42 -39 2 27.42 1.2 gold;e -39 2 25.42 1.6 1.6 3 sun;l -34 6 28.5 -39 6 25.5 1.2 gold;e -39 6 23.5 1.6 1.6 3 red;l -34 10 26.58 -39 10 23.58 1.2 gold;e -39 10 21.58 1.6 1.6 3 sun;l -34 14 24.66 -39 14 21.66 1.2 gold;e -39 14 19.66 1.6 1.6 3 sun;l -34 18 22.74 -39 18 19.74 1.2 gold;e -39 18 17.74 1.6 1.6 3 red;l 34 -18 33.26 39 -18 30.26 1.2 gold;e 39 -18 28.26 1.6 1.6 3 red;l 34 -14 31.34 39 -14 28.34 1.2 gold;e 39 -14 26.34 1.6 1.6 3 sun;l 34 -10 29.42 39 -10 26.42 1.2 gold;e 39 -10 24.42 1.6 1.6 3 sun;l 34 -6 27.5 39 -6 24.5 1.2 gold;e 39 -6 22.5 1.6 1.6 3 red;l 34 -2 25.58 39 -2 22.58 1.2 gold;e 39 -2 20.58 1.6 1.6 3 sun;l 34 2 23.66 39 2 20.66 1.2 gold;e 39 2 18.66 1.6 1.6 3 sun;l 34 6 21.74 39 6 18.74 1.2 gold;e 39 6 16.74 1.6 1.6 3 red;l 34 10 19.82 39 10 16.82 1.2 gold;e 39 10 14.82 1.6 1.6 3 sun;l 34 14 17.9 39 14 14.9 1.2 gold;e 39 14 12.9 1.6 1.6 3 sun;l 34 18 15.98 39 18 12.98 1.2 gold;e 39 18 10.98 1.6 1.6 3 red;e 0 20 20 12 6 9 sea;k 8 25 18 1.5 1.5 1 gold;f 0 20 5 grin","type":["N","V"],"voxelBounds":{"radius":48,"height":82}},
  {"id":209,"key":210,"style":"radial","recipe":"e 0 0 4 23 20 4 pink;e 0 13 5 3 3 2 gum;e 0 14 5.03 3.87 3.87 2 gum;e 0 15 5.14 4.7 4.7 2 gum;e 0 16 5.31 5.45 5.45 2 gum;e 0 17 5.54 6.08 6.08 2 gum;e 0 18 5.85 6.56 6.56 2 gum;e 0 19 6.22 6.87 6.87 2 gum;e 0 20 6.67 7 7 2 gum;e 0 21 7.18 6.93 6.93 2 gum;e 0 22 7.75 6.67 6.67 2 gum;e 0 23 8.4 6.23 6.23 2 gum;e 0 24 9.11 5.64 5.64 2 gum;e 0 25 9.9 4.92 4.92 2 gum;e 0 26 10.75 4.11 4.11 2 gum;e 0 27 11.66 3.25 3.25 2 gum;e 7.64 10.52 5 3 3 2 pink;e 8.23 11.33 5.03 3.87 3.87 2 pink;e 8.82 12.14 5.14 4.7 4.7 2 pink;e 9.4 12.94 5.31 5.45 5.45 2 pink;e 9.99 13.75 5.54 6.08 6.08 2 pink;e 10.58 14.56 5.85 6.56 6.56 2 pink;e 11.17 15.37 6.22 6.87 6.87 2 pink;e 11.76 16.18 6.67 7 7 2 pink;e 12.34 16.99 7.18 6.93 6.93 2 pink;e 12.93 17.8 7.75 6.67 6.67 2 pink;e 13.52 18.61 8.4 6.23 6.23 2 pink;e 14.11 19.42 9.11 5.64 5.64 2 pink;e 14.69 20.23 9.9 4.92 4.92 2 pink;e 15.28 21.03 10.75 4.11 4.11 2 pink;e 15.87 21.84 11.66 3.25 3.25 2 pink;e 12.36 4.02 5 3 3 2 gum;e 13.31 4.33 5.03 3.87 3.87 2 gum;e 14.27 4.64 5.14 4.7 4.7 2 gum;e 15.22 4.94 5.31 5.45 5.45 2 gum;e 16.17 5.25 5.54 6.08 6.08 2 gum;e 17.12 5.56 5.85 6.56 6.56 2 gum;e 18.07 5.87 6.22 6.87 6.87 2 gum;e 19.02 6.18 6.67 7 7 2 gum;e 19.97 6.49 7.18 6.93 6.93 2 gum;e 20.92 6.8 7.75 6.67 6.67 2 gum;e 21.87 7.11 8.4 6.23 6.23 2 gum;e 22.83 7.42 9.11 5.64 5.64 2 gum;e 23.78 7.73 9.9 4.92 4.92 2 gum;e 24.73 8.04 10.75 4.11 4.11 2 gum;e 25.68 8.34 11.66 3.25 3.25 2 gum;e 12.36 -4.02 5 3 3 2 pink;e 13.32 -4.33 5.03 3.87 3.87 2 pink;e 14.27 -4.63 5.14 4.7 4.7 2 pink;e 15.22 -4.94 5.31 5.45 5.45 2 pink;e 16.17 -5.25 5.54 6.08 6.08 2 pink;e 17.12 -5.56 5.85 6.56 6.56 2 pink;e 18.07 -5.87 6.22 6.87 6.87 2 pink;e 19.02 -6.18 6.67 7 7 2 pink;e 19.97 -6.49 7.18 6.93 6.93 2 pink;e 20.92 -6.8 7.75 6.67 6.67 2 pink;e 21.87 -7.11 8.4 6.23 6.23 2 pink;e 22.83 -7.42 9.11 5.64 5.64 2 pink;e 23.78 -7.72 9.9 4.92 4.92 2 pink;e 24.73 -8.03 10.75 4.11 4.11 2 pink;e 25.68 -8.34 11.66 3.25 3.25 2 pink;e 7.64 -10.52 5 3 3 2 gum;e 8.23 -11.33 5.03 3.87 3.87 2 gum;e 8.82 -12.13 5.14 4.7 4.7 2 gum;e 9.41 -12.94 5.31 5.45 5.45 2 gum;e 9.99 -13.75 5.54 6.08 6.08 2 gum;e 10.58 -14.56 5.85 6.56 6.56 2 gum;e 11.17 -15.37 6.22 6.87 6.87 2 gum;e 11.76 -16.18 6.67 7 7 2 gum;e 12.34 -16.99 7.18 6.93 6.93 2 gum;e 12.93 -17.8 7.75 6.67 6.67 2 gum;e 13.52 -18.61 8.4 6.23 6.23 2 gum;e 14.11 -19.42 9.11 5.64 5.64 2 gum;e 14.7 -20.22 9.9 4.92 4.92 2 gum;e 15.28 -21.03 10.75 4.11 4.11 2 gum;e 15.87 -21.84 11.66 3.25 3.25 2 gum;e 0 -13 5 3 3 2 pink;e 0 -14 5.03 3.87 3.87 2 pink;e 0 -15 5.14 4.7 4.7 2 pink;e 0 -16 5.31 5.45 5.45 2 pink;e 0 -17 5.54 6.08 6.08 2 pink;e 0 -18 5.85 6.56 6.56 2 pink;e 0 -19 6.22 6.87 6.87 2 pink;e 0 -20 6.67 7 7 2 pink;e 0 -21 7.18 6.93 6.93 2 pink;e 0 -22 7.75 6.67 6.67 2 pink;e 0 -23 8.4 6.23 6.23 2 pink;e 0 -24 9.11 5.64 5.64 2 pink;e 0 -25 9.9 4.92 4.92 2 pink;e 0 -26 10.75 4.11 4.11 2 pink;e 0 -27 11.66 3.25 3.25 2 pink;e -7.64 -10.52 5 3 3 2 gum;e -8.23 -11.33 5.03 3.87 3.87 2 gum;e -8.82 -12.14 5.14 4.7 4.7 2 gum;e -9.4 -12.95 5.31 5.45 5.45 2 gum;e -9.99 -13.75 5.54 6.08 6.08 2 gum;e -10.58 -14.56 5.85 6.56 6.56 2 gum;e -11.17 -15.37 6.22 6.87 6.87 2 gum;e -11.75 -16.18 6.67 7 7 2 gum;e -12.34 -16.99 7.18 6.93 6.93 2 gum;e -12.93 -17.8 7.75 6.67 6.67 2 gum;e -13.52 -18.61 8.4 6.23 6.23 2 gum;e -14.1 -19.42 9.11 5.64 5.64 2 gum;e -14.69 -20.23 9.9 4.92 4.92 2 gum;e -15.28 -21.04 10.75 4.11 4.11 2 gum;e -15.87 -21.85 11.66 3.25 3.25 2 gum;e -12.36 -4.02 5 3 3 2 pink;e -13.31 -4.33 5.03 3.87 3.87 2 pink;e -14.27 -4.64 5.14 4.7 4.7 2 pink;e -15.22 -4.95 5.31 5.45 5.45 2 pink;e -16.17 -5.26 5.54 6.08 6.08 2 pink;e -17.12 -5.56 5.85 6.56 6.56 2 pink;e -18.07 -5.87 6.22 6.87 6.87 2 pink;e -19.02 -6.18 6.67 7 7 2 pink;e -19.97 -6.49 7.18 6.93 6.93 2 pink;e -20.92 -6.8 7.75 6.67 6.67 2 pink;e -21.87 -7.11 8.4 6.23 6.23 2 pink;e -22.82 -7.42 9.11 5.64 5.64 2 pink;e -23.78 -7.73 9.9 4.92 4.92 2 pink;e -24.73 -8.04 10.75 4.11 4.11 2 pink;e -25.68 -8.35 11.66 3.25 3.25 2 pink;e -12.36 4.02 5 3 3 2 gum;e -13.32 4.32 5.03 3.87 3.87 2 gum;e -14.27 4.63 5.14 4.7 4.7 2 gum;e -15.22 4.94 5.31 5.45 5.45 2 gum;e -16.17 5.25 5.54 6.08 6.08 2 gum;e -17.12 5.56 5.85 6.56 6.56 2 gum;e -18.07 5.87 6.22 6.87 6.87 2 gum;e -19.02 6.18 6.67 7 7 2 gum;e -19.97 6.49 7.18 6.93 6.93 2 gum;e -20.92 6.8 7.75 6.67 6.67 2 gum;e -21.88 7.1 8.4 6.23 6.23 2 gum;e -22.83 7.41 9.11 5.64 5.64 2 gum;e -23.78 7.72 9.9 4.92 4.92 2 gum;e -24.73 8.03 10.75 4.11 4.11 2 gum;e -25.68 8.34 11.66 3.25 3.25 2 gum;e -7.64 10.52 5 3 3 2 pink;e -8.23 11.32 5.03 3.87 3.87 2 pink;e -8.82 12.13 5.14 4.7 4.7 2 pink;e -9.41 12.94 5.31 5.45 5.45 2 pink;e -9.99 13.75 5.54 6.08 6.08 2 pink;e -10.58 14.56 5.85 6.56 6.56 2 pink;e -11.17 15.37 6.22 6.87 6.87 2 pink;e -11.76 16.18 6.67 7 7 2 pink;e -12.35 16.99 7.18 6.93 6.93 2 pink;e -12.93 17.8 7.75 6.67 6.67 2 pink;e -13.52 18.61 8.4 6.23 6.23 2 pink;e -14.11 19.41 9.11 5.64 5.64 2 pink;e -14.7 20.22 9.9 4.92 4.92 2 pink;e -15.29 21.03 10.75 4.11 4.11 2 pink;e -15.87 21.84 11.66 3.25 3.25 2 pink;t 0 0 6 35 14 14 1 iv;e 0 0 41 14 14 2 tan;r 0 0 41 13 1.8 z iv;l 0 13 41 0 13 37 2.2 foam;l 6.5 11.26 41 6.5 11.26 30 2.2 foam;l 11.26 6.49 41 11.26 6.49 32 2.2 foam;l 13 -0.02 41 13 -0.02 34 2.2 foam;l 11.25 -6.52 41 11.25 -6.52 36 2.2 foam;l 6.48 -11.27 41 6.48 -11.27 29 2.2 foam;l -0.03 -13 41 -0.03 -13 31 2.2 foam;l -6.53 -11.24 41 -6.53 -11.24 33 2.2 foam;l -11.28 -6.46 41 -11.28 -6.46 35 2.2 foam;l -13 0.05 41 -13 0.05 37 2.2 foam;l -11.23 6.55 41 -11.23 6.55 30 2.2 foam;l -6.45 11.29 41 -6.45 11.29 32 2.2 foam;l 0 0 41 1 0 49 1.3 wood;e 0 0 46 1 0.78 1.6 apr;e 0 4 46 0.61 3 1.7 sun;e 0.01 0 47 4 3.12 1.6 apr;e 0.18 4 47 2.44 3 1.7 sun;e 0.05 0 48 5.59 4.36 1.6 apr;e 0.36 4 48 3.41 3 1.7 sun;e 0.12 0 49 6.75 5.27 1.6 apr;e 0.54 4 49 4.12 3 1.7 sun;e 0.21 0 50 7.61 5.94 1.6 apr;e 0.72 4 50 4.64 3 1.7 sun;e 0.33 0 51 8.24 6.42 1.6 apr;e 0.9 4 51 5.02 3 1.7 sun;e 0.47 0 52 8.66 6.75 1.6 apr;e 1.08 4 52 5.28 3 1.7 sun;e 0.64 0 53 8.9 6.95 1.6 apr;e 1.26 4 53 5.43 3 1.7 sun;e 0.83 0 54 9 7.02 1.6 apr;e 1.44 4 54 5.49 3 1.7 sun;e 1.05 0 55 8.96 6.99 1.6 apr;e 1.62 4 55 5.46 3 1.7 sun;e 1.3 0 56 8.79 6.86 1.6 apr;e 1.8 4 56 5.36 3 1.7 sun;e 1.57 0 57 8.53 6.65 1.6 apr;e 1.98 4 57 5.2 3 1.7 sun;e 1.87 0 58 8.17 6.37 1.6 apr;e 2.16 4 58 4.98 3 1.7 sun;e 2.2 0 59 7.72 6.02 1.6 apr;e 2.34 4 59 4.71 3 1.7 sun;e 2.55 0 60 7.21 5.62 1.6 apr;e 2.52 4 60 4.4 3 1.7 sun;e 2.93 0 61 6.64 5.18 1.6 apr;e 2.7 4 61 4.05 3 1.7 sun;e 3.33 0 62 6.02 4.69 1.6 apr;e 3.76 0 63 5.36 4.18 1.6 apr;e 4.21 0 64 4.66 3.64 1.6 apr;e 4.69 0 65 3.95 3.08 1.6 apr;e 5.2 0 66 3.22 2.51 1.6 apr;e 5.73 0 67 2.48 1.93 1.6 apr;e 6.29 0 68 1.74 1.35 1.6 apr;e 6.88 0 69 1 0.78 1.6 apr;e 0 12 20 11 4 9 pink;k 7 15 18 2 1 1 gum;f 0 20 4 grin","type":["N","F"],"voxelBounds":{"radius":48,"height":82}},
  {"id":210,"key":208,"style":"stamp","recipe":"b 0 0 31 19 3 29 2 wood;b -12 3 29 5.6 2 5.6 1 tea;b -12 5 29 4.5 1.4 4.5 1 wood;l -15 6 32 -9 6 32 1 tan;b -12 3 41 5.6 2 5.6 1 tea;b -12 5 41 4.5 1.4 4.5 1 wood;l -15 6 44 -9 6 44 1 tan;b -12 3 53 5.6 2 5.6 1 tea;b -12 5 53 4.5 1.4 4.5 1 wood;l -15 6 56 -9 6 56 1 tan;b 0 3 29 5.6 2 5.6 1 tea;b 0 5 29 4.5 1.4 4.5 1 wood;l -3 6 32 3 6 32 1 tan;b 0 3 41 5.6 2 5.6 1 tea;b 0 5 41 4.5 1.4 4.5 1 wood;l -3 6 44 3 6 44 1 tan;b 0 3 53 5.6 2 5.6 1 tea;b 0 5 53 4.5 1.4 4.5 1 wood;l -3 6 56 3 6 56 1 tan;b 12 3 29 5.6 2 5.6 1 tea;b 12 5 29 4.5 1.4 4.5 1 wood;l 9 6 32 15 6 32 1 tan;b 12 3 41 5.6 2 5.6 1 tea;b 12 5 41 4.5 1.4 4.5 1 wood;l 9 6 44 15 6 44 1 tan;b 12 3 53 5.6 2 5.6 1 tea;b 12 5 53 4.5 1.4 4.5 1 wood;l 9 6 56 15 6 56 1 tan;b 0 0 13 20 6 12 2 red;l -19 5 21 -19 5 31.83 1.5 gold;l -19 5 31.83 -19 10 26.83 1.4 sun;e -19 10 26.83 1.2 1 1 iv;e -19 0 2 1 6 1 gold;l -18 5 21 -18 5 32.93 1.5 gold;l -18 5 32.93 -18 10 27.93 1.4 sun;e -18 10 27.93 1.2 1 1 iv;e -18 0 2 1 6 2 gold;l -17 5 21 -17 5 32.39 1.5 gold;l -17 5 32.39 -17 10 27.39 1.4 sun;e -17 10 27.39 1.2 1 1 iv;e -17 0 2 1 6 1 gold;l -16 5 21 -16 5 30.52 1.5 gold;l -16 5 30.52 -16 10 25.52 1.4 sun;e -16 10 25.52 1.2 1 1 iv;e -16 0 2 1 6 2 gold;l -15 5 21 -15 5 30.64 1.5 gold;l -15 5 30.64 -15 10 25.64 1.4 sun;e -15 10 25.64 1.2 1 1 iv;e -15 0 2 1 6 1 gold;l -14 5 21 -14 5 31.57 1.5 gold;l -14 5 31.57 -14 10 26.57 1.4 sun;e -14 10 26.57 1.2 1 1 iv;e -14 0 2 1 6 2 gold;l -13 5 21 -13 5 30.31 1.5 gold;l -13 5 30.31 -13 10 25.31 1.4 sun;e -13 10 25.31 1.2 1 1 iv;e -13 0 2 1 6 1 gold;l -12 5 21 -12 5 28.8 1.5 gold;l -12 5 28.8 -12 10 23.8 1.4 sun;e -12 10 23.8 1.2 1 1 iv;e -12 0 2 1 6 2 gold;l -11 5 21 -11 5 29.55 1.5 gold;l -11 5 29.55 -11 10 24.55 1.4 sun;e -11 10 24.55 1.2 1 1 iv;e -11 0 2 1 6 1 gold;l -10 5 21 -10 5 29.96 1.5 gold;l -10 5 29.96 -10 10 24.96 1.4 sun;e -10 10 24.96 1.2 1 1 iv;e -10 0 2 1 6 2 gold;l -9 5 21 -9 5 28.2 1.5 gold;l -9 5 28.2 -9 10 23.2 1.4 sun;e -9 10 23.2 1.2 1 1 iv;e -9 0 2 1 6 1 gold;l -8 5 21 -8 5 27.34 1.5 gold;l -8 5 27.34 -8 10 22.34 1.4 sun;e -8 10 22.34 1.2 1 1 iv;e -8 0 2 1 6 2 gold;l -7 5 21 -7 5 28.42 1.5 gold;l -7 5 28.42 -7 10 23.42 1.4 sun;e -7 10 23.42 1.2 1 1 iv;e -7 0 2 1 6 1 gold;l -6 5 21 -6 5 28.1 1.5 gold;l -6 5 28.1 -6 10 23.1 1.4 sun;e -6 10 23.1 1.2 1 1 iv;e -6 0 2 1 6 2 gold;l -5 5 21 -5 5 26.2 1.5 gold;l -5 5 26.2 -5 10 21.2 1.4 sun;e -5 10 21.2 1.2 1 1 iv;e -5 0 2 1 6 1 gold;l -4 5 21 -4 5 26.11 1.5 gold;l -4 5 26.11 -4 10 21.11 1.4 sun;e -4 10 21.11 1.2 1 1 iv;e -4 0 2 1 6 2 gold;l -3 5 21 -3 5 27.13 1.5 gold;l -3 5 27.13 -3 10 22.13 1.4 sun;e -3 10 22.13 1.2 1 1 iv;e -3 0 2 1 6 1 gold;l -2 5 21 -2 5 26.06 1.5 gold;l -2 5 26.06 -2 10 21.06 1.4 sun;e -2 10 21.06 1.2 1 1 iv;e -2 0 2 1 6 2 gold;l -1 5 21 -1 5 24.41 1.5 gold;l -1 5 24.41 -1 10 19.41 1.4 sun;e -1 10 19.41 1.2 1 1 iv;e -1 0 2 1 6 1 gold;l 0 5 21 0 5 25 1.5 gold;l 0 5 25 0 10 20 1.4 sun;e 0 10 20 1.2 1 1 iv;e 0 0 2 1 6 2 gold;l 1 5 21 1 5 26.39 1.5 gold;l 1 5 26.39 1 10 21.39 1.4 sun;e 1 10 21.39 1.2 1 1 iv;e 1 0 2 1 6 1 gold;l 2 5 21 2 5 25.54 1.5 gold;l 2 5 25.54 2 10 20.54 1.4 sun;e 2 10 20.54 1.2 1 1 iv;e 2 0 2 1 6 2 gold;l 3 5 21 3 5 25.27 1.5 gold;l 3 5 25.27 3 10 20.27 1.4 sun;e 3 10 20.27 1.2 1 1 iv;e 3 0 2 1 6 1 gold;l 4 5 21 4 5 27.09 1.5 gold;l 4 5 27.09 4 10 22.09 1.4 sun;e 4 10 22.09 1.2 1 1 iv;e 4 0 2 1 6 2 gold;l 5 5 21 5 5 27.8 1.5 gold;l 5 5 27.8 5 10 22.8 1.4 sun;e 5 10 22.8 1.2 1 1 iv;e 5 0 2 1 6 1 gold;l 6 5 21 6 5 26.7 1.5 gold;l 6 5 26.7 6 10 21.7 1.4 sun;e 6 10 21.7 1.2 1 1 iv;e 6 0 2 1 6 2 gold;l 7 5 21 7 5 27.18 1.5 gold;l 7 5 27.18 7 10 22.18 1.4 sun;e 7 10 22.18 1.2 1 1 iv;e 7 0 2 1 6 1 gold;l 8 5 21 8 5 29.06 1.5 gold;l 8 5 29.06 8 10 24.06 1.4 sun;e 8 10 24.06 1.2 1 1 iv;e 8 0 2 1 6 2 gold;l 9 5 21 9 5 29 1.5 gold;l 9 5 29 9 10 24 1.4 sun;e 9 10 24 1.2 1 1 iv;e 9 0 2 1 6 1 gold;l 10 5 21 10 5 28.04 1.5 gold;l 10 5 28.04 10 10 23.04 1.4 sun;e 10 10 23.04 1.2 1 1 iv;e 10 0 2 1 6 2 gold;l 11 5 21 11 5 29.25 1.5 gold;l 11 5 29.25 11 10 24.25 1.4 sun;e 11 10 24.25 1.2 1 1 iv;e 11 0 2 1 6 1 gold;l 12 5 21 12 5 30.8 1.5 gold;l 12 5 30.8 12 10 25.8 1.4 sun;e 12 10 25.8 1.2 1 1 iv;e 12 0 2 1 6 2 gold;l 13 5 21 13 5 30.09 1.5 gold;l 13 5 30.09 13 10 25.09 1.4 sun;e 13 10 25.09 1.2 1 1 iv;e 13 0 2 1 6 1 gold;l 14 5 21 14 5 29.63 1.5 gold;l 14 5 29.63 14 10 24.63 1.4 sun;e 14 10 24.63 1.2 1 1 iv;e 14 0 2 1 6 2 gold;l 15 5 21 15 5 31.36 1.5 gold;l 15 5 31.36 15 10 26.36 1.4 sun;e 15 10 26.36 1.2 1 1 iv;e 15 0 2 1 6 1 gold;l 16 5 21 16 5 32.28 1.5 gold;l 16 5 32.28 16 10 27.28 1.4 sun;e 16 10 27.28 1.2 1 1 iv;e 16 0 2 1 6 2 gold;l 17 5 21 17 5 31.21 1.5 gold;l 17 5 31.21 17 10 26.21 1.4 sun;e 17 10 26.21 1.2 1 1 iv;e 17 0 2 1 6 1 gold;l 18 5 21 18 5 31.47 1.5 gold;l 18 5 31.47 18 10 26.47 1.4 sun;e 18 10 26.47 1.2 1 1 iv;e 18 0 2 1 6 2 gold;l 19 5 21 19 5 33.37 1.5 gold;l 19 5 33.37 19 10 28.37 1.4 sun;e 19 10 28.37 1.2 1 1 iv;e 19 0 2 1 6 1 gold;e 0 6 12 11 3 8 sun;k 7 8 10 2 1 1 pink;f 0 12 4 grin","type":["G"],"voxelBounds":{"radius":48,"height":82}},
  {"id":211,"key":211,"style":"swell","recipe":"e 0 0 68 2 2 3 iv;e 0 1.64 67.95 2.48 2.48 3 iv;e 0 3.27 67.8 2.95 2.95 3 iv;e 0 4.88 67.54 3.42 3.42 3 iv;e 0 6.48 67.18 3.89 3.89 3 iv;e 0 8.04 66.73 4.34 4.34 3 iv;e 0 9.56 66.18 4.79 4.79 3 iv;e 0 11.04 65.53 5.22 5.22 3 iv;e 0 12.47 64.8 5.64 5.64 3 iv;e 0 13.84 63.97 6.04 6.04 3 iv;e 0 15.15 63.07 6.42 6.42 3 iv;e 0 16.38 62.08 6.78 6.78 3 iv;e 0 17.54 61.02 7.12 7.12 3 iv;e 0 18.62 59.88 7.43 7.43 3 iv;e 0 19.61 58.69 7.72 7.72 3 iv;e 0 20.51 57.43 7.98 7.98 3 iv;e 0 21.31 56.12 8.22 8.22 3 iv;e 0 22.01 54.76 8.42 8.42 3 iv;e 0 22.61 53.37 8.6 8.6 3 iv;e 0 23.11 51.94 8.74 8.74 3 iv;e 0 23.5 50.48 8.85 8.85 3 iv;e 0 23.78 49 8.93 8.93 3 iv;e 0 23.94 47.5 8.98 8.98 3 iv;e 0 24 46 9 9 3 iv;l 0 24 45 0 6 17 1 gold;e 0 24 45 2 2 2 gum;e 0 0 68 2 2 3 pink;e 0.96 1.33 67.95 2.48 2.48 3 pink;e 1.92 2.64 67.8 2.95 2.95 3 pink;e 2.87 3.95 67.54 3.42 3.42 3 pink;e 3.81 5.24 67.18 3.89 3.89 3 pink;e 4.72 6.5 66.73 4.34 4.34 3 pink;e 5.62 7.74 66.18 4.79 4.79 3 pink;e 6.49 8.93 65.53 5.22 5.22 3 pink;e 7.33 10.09 64.8 5.64 5.64 3 pink;e 8.14 11.2 63.97 6.04 6.04 3 pink;e 8.9 12.25 63.07 6.42 6.42 3 pink;e 9.63 13.25 62.08 6.78 6.78 3 pink;e 10.31 14.19 61.02 7.12 7.12 3 pink;e 10.94 15.06 59.88 7.43 7.43 3 pink;e 11.52 15.86 58.69 7.72 7.72 3 pink;e 12.05 16.59 57.43 7.98 7.98 3 pink;e 12.53 17.24 56.12 8.22 8.22 3 pink;e 12.94 17.81 54.76 8.42 8.42 3 pink;e 13.29 18.3 53.37 8.6 8.6 3 pink;e 13.58 18.7 51.94 8.74 8.74 3 pink;e 13.81 19.01 50.48 8.85 8.85 3 pink;e 13.98 19.24 49 8.93 8.93 3 pink;e 14.07 19.37 47.5 8.98 8.98 3 pink;e 14.11 19.42 46 9 9 3 pink;l 14.11 19.42 45 4.7 4.85 17 1 gold;e 14.11 19.42 45 2 2 2 gum;e 0 0 68 2 2 3 iv;e 1.56 0.51 67.95 2.48 2.48 3 iv;e 3.11 1.01 67.8 2.95 2.95 3 iv;e 4.64 1.51 67.54 3.42 3.42 3 iv;e 6.16 2 67.18 3.89 3.89 3 iv;e 7.64 2.48 66.73 4.34 4.34 3 iv;e 9.09 2.95 66.18 4.79 4.79 3 iv;e 10.5 3.41 65.53 5.22 5.22 3 iv;e 11.86 3.85 64.8 5.64 5.64 3 iv;e 13.16 4.28 63.97 6.04 6.04 3 iv;e 14.4 4.68 63.07 6.42 6.42 3 iv;e 15.58 5.06 62.08 6.78 6.78 3 iv;e 16.68 5.42 61.02 7.12 7.12 3 iv;e 17.71 5.75 59.88 7.43 7.43 3 iv;e 18.65 6.06 58.69 7.72 7.72 3 iv;e 19.5 6.34 57.43 7.98 7.98 3 iv;e 20.27 6.58 56.12 8.22 8.22 3 iv;e 20.94 6.8 54.76 8.42 8.42 3 iv;e 21.51 6.99 53.37 8.6 8.6 3 iv;e 21.98 7.14 51.94 8.74 8.74 3 iv;e 22.35 7.26 50.48 8.85 8.85 3 iv;e 22.61 7.35 49 8.93 8.93 3 iv;e 22.77 7.4 47.5 8.98 8.98 3 iv;e 22.83 7.42 46 9 9 3 iv;l 22.83 7.42 45 7.61 1.85 17 1 gold;e 22.83 7.42 45 2 2 2 gum;e 0 0 68 2 2 3 pink;e 1.56 -0.51 67.95 2.48 2.48 3 pink;e 3.11 -1.01 67.8 2.95 2.95 3 pink;e 4.64 -1.51 67.54 3.42 3.42 3 pink;e 6.16 -2 67.18 3.89 3.89 3 pink;e 7.64 -2.48 66.73 4.34 4.34 3 pink;e 9.09 -2.95 66.18 4.79 4.79 3 pink;e 10.5 -3.41 65.53 5.22 5.22 3 pink;e 11.86 -3.85 64.8 5.64 5.64 3 pink;e 13.16 -4.28 63.97 6.04 6.04 3 pink;e 14.4 -4.68 63.07 6.42 6.42 3 pink;e 15.58 -5.06 62.08 6.78 6.78 3 pink;e 16.68 -5.42 61.02 7.12 7.12 3 pink;e 17.71 -5.75 59.88 7.43 7.43 3 pink;e 18.65 -6.06 58.69 7.72 7.72 3 pink;e 19.5 -6.34 57.43 7.98 7.98 3 pink;e 20.27 -6.58 56.12 8.22 8.22 3 pink;e 20.94 -6.8 54.76 8.42 8.42 3 pink;e 21.51 -6.99 53.37 8.6 8.6 3 pink;e 21.98 -7.14 51.94 8.74 8.74 3 pink;e 22.35 -7.26 50.48 8.85 8.85 3 pink;e 22.61 -7.35 49 8.93 8.93 3 pink;e 22.77 -7.4 47.5 8.98 8.98 3 pink;e 22.83 -7.42 46 9 9 3 pink;l 22.83 -7.42 45 7.61 -1.85 17 1 gold;e 22.83 -7.42 45 2 2 2 gum;e 0 0 68 2 2 3 iv;e 0.96 -1.33 67.95 2.48 2.48 3 iv;e 1.92 -2.64 67.8 2.95 2.95 3 iv;e 2.87 -3.95 67.54 3.42 3.42 3 iv;e 3.81 -5.24 67.18 3.89 3.89 3 iv;e 4.72 -6.5 66.73 4.34 4.34 3 iv;e 5.62 -7.74 66.18 4.79 4.79 3 iv;e 6.49 -8.93 65.53 5.22 5.22 3 iv;e 7.33 -10.09 64.8 5.64 5.64 3 iv;e 8.14 -11.2 63.97 6.04 6.04 3 iv;e 8.9 -12.25 63.07 6.42 6.42 3 iv;e 9.63 -13.25 62.08 6.78 6.78 3 iv;e 10.31 -14.19 61.02 7.12 7.12 3 iv;e 10.94 -15.06 59.88 7.43 7.43 3 iv;e 11.52 -15.86 58.69 7.72 7.72 3 iv;e 12.05 -16.59 57.43 7.98 7.98 3 iv;e 12.53 -17.24 56.12 8.22 8.22 3 iv;e 12.94 -17.81 54.76 8.42 8.42 3 iv;e 13.29 -18.3 53.37 8.6 8.6 3 iv;e 13.58 -18.7 51.94 8.74 8.74 3 iv;e 13.81 -19.01 50.48 8.85 8.85 3 iv;e 13.98 -19.24 49 8.93 8.93 3 iv;e 14.07 -19.37 47.5 8.98 8.98 3 iv;e 14.11 -19.42 46 9 9 3 iv;l 14.11 -19.42 45 4.7 -4.85 17 1 gold;e 14.11 -19.42 45 2 2 2 gum;e 0 0 68 2 2 3 pink;e 0 -1.64 67.95 2.48 2.48 3 pink;e 0 -3.27 67.8 2.95 2.95 3 pink;e 0 -4.88 67.54 3.42 3.42 3 pink;e 0 -6.48 67.18 3.89 3.89 3 pink;e 0 -8.04 66.73 4.34 4.34 3 pink;e 0 -9.56 66.18 4.79 4.79 3 pink;e 0 -11.04 65.53 5.22 5.22 3 pink;e 0 -12.47 64.8 5.64 5.64 3 pink;e 0 -13.84 63.97 6.04 6.04 3 pink;e 0 -15.15 63.07 6.42 6.42 3 pink;e 0 -16.38 62.08 6.78 6.78 3 pink;e 0 -17.54 61.02 7.12 7.12 3 pink;e 0 -18.62 59.88 7.43 7.43 3 pink;e 0 -19.61 58.69 7.72 7.72 3 pink;e 0 -20.51 57.43 7.98 7.98 3 pink;e 0 -21.31 56.12 8.22 8.22 3 pink;e 0 -22.01 54.76 8.42 8.42 3 pink;e 0 -22.61 53.37 8.6 8.6 3 pink;e 0 -23.11 51.94 8.74 8.74 3 pink;e 0 -23.5 50.48 8.85 8.85 3 pink;e 0 -23.78 49 8.93 8.93 3 pink;e 0 -23.94 47.5 8.98 8.98 3 pink;e 0 -24 46 9 9 3 pink;l 0 -24 45 0 -6 17 1 gold;e 0 -24 45 2 2 2 gum;e 0 0 68 2 2 3 iv;e -0.96 -1.33 67.95 2.48 2.48 3 iv;e -1.92 -2.64 67.8 2.95 2.95 3 iv;e -2.87 -3.95 67.54 3.42 3.42 3 iv;e -3.81 -5.24 67.18 3.89 3.89 3 iv;e -4.72 -6.5 66.73 4.34 4.34 3 iv;e -5.62 -7.74 66.18 4.79 4.79 3 iv;e -6.49 -8.93 65.53 5.22 5.22 3 iv;e -7.33 -10.09 64.8 5.64 5.64 3 iv;e -8.14 -11.2 63.97 6.04 6.04 3 iv;e -8.9 -12.25 63.07 6.42 6.42 3 iv;e -9.63 -13.25 62.08 6.78 6.78 3 iv;e -10.31 -14.19 61.02 7.12 7.12 3 iv;e -10.94 -15.06 59.88 7.43 7.43 3 iv;e -11.52 -15.86 58.69 7.72 7.72 3 iv;e -12.05 -16.59 57.43 7.98 7.98 3 iv;e -12.53 -17.24 56.12 8.22 8.22 3 iv;e -12.94 -17.81 54.76 8.42 8.42 3 iv;e -13.29 -18.3 53.37 8.6 8.6 3 iv;e -13.58 -18.7 51.94 8.74 8.74 3 iv;e -13.81 -19.01 50.48 8.85 8.85 3 iv;e -13.98 -19.24 49 8.93 8.93 3 iv;e -14.07 -19.37 47.5 8.98 8.98 3 iv;e -14.11 -19.42 46 9 9 3 iv;l -14.11 -19.42 45 -4.7 -4.85 17 1 gold;e -14.11 -19.42 45 2 2 2 gum;e 0 0 68 2 2 3 pink;e -1.56 -0.51 67.95 2.48 2.48 3 pink;e -3.11 -1.01 67.8 2.95 2.95 3 pink;e -4.64 -1.51 67.54 3.42 3.42 3 pink;e -6.16 -2 67.18 3.89 3.89 3 pink;e -7.64 -2.48 66.73 4.34 4.34 3 pink;e -9.09 -2.95 66.18 4.79 4.79 3 pink;e -10.5 -3.41 65.53 5.22 5.22 3 pink;e -11.86 -3.85 64.8 5.64 5.64 3 pink;e -13.16 -4.28 63.97 6.04 6.04 3 pink;e -14.4 -4.68 63.07 6.42 6.42 3 pink;e -15.58 -5.06 62.08 6.78 6.78 3 pink;e -16.68 -5.42 61.02 7.12 7.12 3 pink;e -17.71 -5.75 59.88 7.43 7.43 3 pink;e -18.65 -6.06 58.69 7.72 7.72 3 pink;e -19.5 -6.34 57.43 7.98 7.98 3 pink;e -20.27 -6.58 56.12 8.22 8.22 3 pink;e -20.94 -6.8 54.76 8.42 8.42 3 pink;e -21.51 -6.99 53.37 8.6 8.6 3 pink;e -21.98 -7.14 51.94 8.74 8.74 3 pink;e -22.35 -7.26 50.48 8.85 8.85 3 pink;e -22.61 -7.35 49 8.93 8.93 3 pink;e -22.77 -7.4 47.5 8.98 8.98 3 pink;e -22.83 -7.42 46 9 9 3 pink;l -22.83 -7.42 45 -7.61 -1.85 17 1 gold;e -22.83 -7.42 45 2 2 2 gum;e 0 0 68 2 2 3 iv;e -1.56 0.51 67.95 2.48 2.48 3 iv;e -3.11 1.01 67.8 2.95 2.95 3 iv;e -4.64 1.51 67.54 3.42 3.42 3 iv;e -6.16 2 67.18 3.89 3.89 3 iv;e -7.64 2.48 66.73 4.34 4.34 3 iv;e -9.09 2.95 66.18 4.79 4.79 3 iv;e -10.5 3.41 65.53 5.22 5.22 3 iv;e -11.86 3.85 64.8 5.64 5.64 3 iv;e -13.16 4.28 63.97 6.04 6.04 3 iv;e -14.4 4.68 63.07 6.42 6.42 3 iv;e -15.58 5.06 62.08 6.78 6.78 3 iv;e -16.68 5.42 61.02 7.12 7.12 3 iv;e -17.71 5.75 59.88 7.43 7.43 3 iv;e -18.65 6.06 58.69 7.72 7.72 3 iv;e -19.5 6.34 57.43 7.98 7.98 3 iv;e -20.27 6.58 56.12 8.22 8.22 3 iv;e -20.94 6.8 54.76 8.42 8.42 3 iv;e -21.51 6.99 53.37 8.6 8.6 3 iv;e -21.98 7.14 51.94 8.74 8.74 3 iv;e -22.35 7.26 50.48 8.85 8.85 3 iv;e -22.61 7.35 49 8.93 8.93 3 iv;e -22.77 7.4 47.5 8.98 8.98 3 iv;e -22.83 7.42 46 9 9 3 iv;l -22.83 7.42 45 -7.61 1.85 17 1 gold;e -22.83 7.42 45 2 2 2 gum;e 0 0 68 2 2 3 pink;e -0.96 1.33 67.95 2.48 2.48 3 pink;e -1.92 2.64 67.8 2.95 2.95 3 pink;e -2.87 3.95 67.54 3.42 3.42 3 pink;e -3.81 5.24 67.18 3.89 3.89 3 pink;e -4.72 6.5 66.73 4.34 4.34 3 pink;e -5.62 7.74 66.18 4.79 4.79 3 pink;e -6.49 8.93 65.53 5.22 5.22 3 pink;e -7.33 10.09 64.8 5.64 5.64 3 pink;e -8.14 11.2 63.97 6.04 6.04 3 pink;e -8.9 12.25 63.07 6.42 6.42 3 pink;e -9.63 13.25 62.08 6.78 6.78 3 pink;e -10.31 14.19 61.02 7.12 7.12 3 pink;e -10.94 15.06 59.88 7.43 7.43 3 pink;e -11.52 15.86 58.69 7.72 7.72 3 pink;e -12.05 16.59 57.43 7.98 7.98 3 pink;e -12.53 17.24 56.12 8.22 8.22 3 pink;e -12.94 17.81 54.76 8.42 8.42 3 pink;e -13.29 18.3 53.37 8.6 8.6 3 pink;e -13.58 18.7 51.94 8.74 8.74 3 pink;e -13.81 19.01 50.48 8.85 8.85 3 pink;e -13.98 19.24 49 8.93 8.93 3 pink;e -14.07 19.37 47.5 8.98 8.98 3 pink;e -14.11 19.42 46 9 9 3 pink;l -14.11 19.42 45 -4.7 4.85 17 1 gold;e -14.11 19.42 45 2 2 2 gum;e 0 0 69 4 4 2 gold;k 10 0 14 4 7 3 pink;e 0 0 14 10 15 9 sky;e 0 4 12 10 13 7 foam;e 0 9 15 10 9 8 ice;e 0 4 20 8 10 4 sky;l 0 -9 14 0 -18 12 4 sky;e 0 -16 12 1.6 3 3 sea;e 0 -16 12 1.6 3 3 sea;e 0 -17 12.91 1.6 2.78 2.78 sea;e 0 -17 10.83 1.6 2.78 2.78 sea;e 0 -18 13.82 1.6 2.56 2.56 sea;e 0 -18 9.66 1.6 2.56 2.56 sea;e 0 -19 14.73 1.6 2.34 2.34 sea;e 0 -19 8.49 1.6 2.34 2.34 sea;e 0 -20 15.64 1.6 2.12 2.12 sea;e 0 -20 7.32 1.6 2.12 2.12 sea;e 0 -21 16.55 1.6 1.9 1.9 sea;e 0 -21 6.15 1.6 1.9 1.9 sea;e 0 -22 17.46 1.6 1.68 1.68 sea;e 0 -22 4.98 1.6 1.68 1.68 sea;e 0 -23 18.37 1.6 1.46 1.46 sea;e 0 -23 3.81 1.6 1.46 1.46 sea;e 0 -24 19.28 1.6 1.24 1.24 sea;e 0 -24 2.64 1.6 1.24 1.24 sea;l 0 -3 20 0 -9 26 2.4 sea;k 5 -8 10 5 7 2 lil;k 7 15 14 1.7 1 1.1 pink;f 0 15 4 grin","type":["W","V"],"voxelBounds":{"radius":48,"height":82}},
  {"id":212,"key":270,"style":"leaf","recipe":"e 0 0 13 12 12 12 sun;f 0 13 4 wow;k 7 -2 21 8 8 8 iv;e -20 4 24 5 5 5 iv;e -10 4 30 5 5 5 iv;e 0 4 36 5 5 5 iv;e 10 4 30 5 5 5 iv;e 20 4 24 5 5 5 iv;a 24 0 1 24 0 44 2 wood;l 0 0 54 25 0 44 4.6 iv;l 0 0 54 23.49 8.55 44 4.6 red;l 0 0 54 19.15 16.07 44 4.6 iv;l 0 0 54 12.5 21.65 44 4.6 red;l 0 0 54 4.34 24.62 44 4.6 iv;l 0 0 54 -4.34 24.62 44 4.6 red;l 0 0 54 -12.5 21.65 44 4.6 iv;l 0 0 54 -19.15 16.07 44 4.6 red;l 0 0 54 -23.49 8.55 44 4.6 iv;l 0 0 54 -25 0 44 4.6 red;l 0 0 54 -23.49 -8.55 44 4.6 iv;l 0 0 54 -19.15 -16.07 44 4.6 red;l 0 0 54 -12.5 -21.65 44 4.6 iv;l 0 0 54 -4.34 -24.62 44 4.6 red;l 0 0 54 4.34 -24.62 44 4.6 iv;l 0 0 54 12.5 -21.65 44 4.6 red;l 0 0 54 19.15 -16.07 44 4.6 iv;l 0 0 54 23.49 -8.55 44 4.6 red;a 9 6 42 9 6 30 1 tea;l -10 6 30 10 6 30 2 wood;k 17 0 16 6 6 7 iv;k 24 0 26 5 6 5 gold;l 0 0 55 0 0 70 1.6 wood;e 2 0 67 2 1.5 6 red;e 4 0 67 2 1.5 5 red;e 6 0 67 2 1.5 4 red;e 8 0 67 2 1.5 3 red;e 10 0 67 2 1.5 2 red;e 12 0 67 2 1.5 1 red;e 26 0 41 7 5 5 red;e 22.52 13 41 7 5 5 iv;e 13 22.52 41 7 5 5 red;e 0 26 41 7 5 5 iv;e -13 22.52 41 7 5 5 red;e -22.52 13 41 7 5 5 iv;e -26 0 41 7 5 5 red;e -22.52 -13 41 7 5 5 iv;e -13 -22.52 41 7 5 5 red;e 0 -26 41 7 5 5 iv;e 13 -22.52 41 7 5 5 red;e 22.52 -13 41 7 5 5 iv;a 24 0 1 32 0 38 2 red;l 0 18 48 0 18 54 1.38 gold;l 0 18 48 -5.71 18 49.85 1.38 gold;l 0 18 48 -3.53 18 43.15 1.38 gold;l 0 18 48 3.53 18 43.15 1.38 gold;l 0 18 48 5.71 18 49.85 1.38 gold;e 0 18 48 3.42 2 3.42 gold","type":["F","S"],"voxelBounds":{"radius":48,"height":82}},
  {"id":213,"key":213,"style":"radial","recipe":"t 0 0 0 7 17 22 0.88 wood;r 0 0 7 20 2 z gold;e 0 0 15 24 22 15 red;e 0 0 30 1 1 1 berry;e 0 1.83 29.94 1 1 1 berry;e 0 3.65 29.77 1 1 1 berry;e 0 5.44 29.49 1 1 1 berry;e 0 7.18 29.1 1 1 1 berry;e 0 8.87 28.59 1 1 1 berry;e 0 10.5 27.99 1 1 1 berry;e 0 12.05 27.29 1 1 1 berry;e 0 13.5 26.49 1 1 1 berry;e 0 14.85 25.61 1 1 1 berry;e 0 16.09 24.64 1 1 1 berry;e 0 17.2 23.6 1 1 1 berry;e 0 18.19 22.5 1 1 1 berry;e 0 19.03 21.34 1 1 1 berry;e 0 19.73 20.13 1 1 1 berry;e 0 20.28 18.88 1 1 1 berry;e 0 20.68 17.6 1 1 1 berry;e 0 20.92 16.31 1 1 1 berry;e 0 21 15 1 1 1 berry;l 0 9 21 0 21 42 1.15 steel;e 0 21 42 3.5 3.5 3.5 lime;e 0 0 30 1 1 1 berry;e 1.42 1.29 29.94 1 1 1 berry;e 2.82 2.58 29.77 1 1 1 berry;e 4.21 3.84 29.49 1 1 1 berry;e 5.56 5.08 29.1 1 1 1 berry;e 6.87 6.28 28.59 1 1 1 berry;e 8.13 7.42 27.99 1 1 1 berry;e 9.33 8.52 27.29 1 1 1 berry;e 10.45 9.54 26.49 1 1 1 berry;e 11.5 10.5 25.61 1 1 1 berry;e 12.46 11.38 24.64 1 1 1 berry;e 13.32 12.16 23.6 1 1 1 berry;e 14.08 12.86 22.5 1 1 1 berry;e 14.74 13.46 21.34 1 1 1 berry;e 15.28 13.95 20.13 1 1 1 berry;e 15.71 14.34 18.88 1 1 1 berry;e 16.02 14.62 17.6 1 1 1 berry;e 16.2 14.79 16.31 1 1 1 berry;e 16.26 14.85 15 1 1 1 berry;l 7.07 6.36 21 24.04 14.85 54 1.15 steel;e 24.04 14.85 54 3.5 3.5 3.5 sky;e 0 0 30 1 1 1 berry;e 2 0 29.94 1 1 1 berry;e 3.99 0 29.77 1 1 1 berry;e 5.95 0 29.49 1 1 1 berry;e 7.87 0 29.1 1 1 1 berry;e 9.72 0 28.59 1 1 1 berry;e 11.5 0 27.99 1 1 1 berry;e 13.19 0 27.29 1 1 1 berry;e 14.78 0 26.49 1 1 1 berry;e 16.26 0 25.61 1 1 1 berry;e 17.62 0 24.64 1 1 1 berry;e 18.84 0 23.6 1 1 1 berry;e 19.92 0 22.5 1 1 1 berry;e 20.85 0 21.34 1 1 1 berry;e 21.61 0 20.13 1 1 1 berry;e 22.22 0 18.88 1 1 1 berry;e 22.65 0 17.6 1 1 1 berry;e 22.91 0 16.31 1 1 1 berry;e 23 0 15 1 1 1 berry;l 10 0 21 34 0 42 1.15 steel;e 34 0 42 3.5 3.5 3.5 sun;e 0 0 30 1 1 1 berry;e 1.42 -1.29 29.94 1 1 1 berry;e 2.82 -2.58 29.77 1 1 1 berry;e 4.21 -3.84 29.49 1 1 1 berry;e 5.56 -5.08 29.1 1 1 1 berry;e 6.87 -6.28 28.59 1 1 1 berry;e 8.13 -7.42 27.99 1 1 1 berry;e 9.33 -8.52 27.29 1 1 1 berry;e 10.45 -9.54 26.49 1 1 1 berry;e 11.5 -10.5 25.61 1 1 1 berry;e 12.46 -11.38 24.64 1 1 1 berry;e 13.32 -12.16 23.6 1 1 1 berry;e 14.08 -12.86 22.5 1 1 1 berry;e 14.74 -13.46 21.34 1 1 1 berry;e 15.28 -13.95 20.13 1 1 1 berry;e 15.71 -14.34 18.88 1 1 1 berry;e 16.02 -14.62 17.6 1 1 1 berry;e 16.2 -14.79 16.31 1 1 1 berry;e 16.26 -14.85 15 1 1 1 berry;l 7.07 -6.36 21 24.04 -14.85 54 1.15 steel;e 24.04 -14.85 54 3.5 3.5 3.5 pink;e 0 0 30 1 1 1 berry;e 0 -1.83 29.94 1 1 1 berry;e 0 -3.65 29.77 1 1 1 berry;e 0 -5.44 29.49 1 1 1 berry;e 0 -7.18 29.1 1 1 1 berry;e 0 -8.87 28.59 1 1 1 berry;e 0 -10.5 27.99 1 1 1 berry;e 0 -12.05 27.29 1 1 1 berry;e 0 -13.5 26.49 1 1 1 berry;e 0 -14.85 25.61 1 1 1 berry;e 0 -16.09 24.64 1 1 1 berry;e 0 -17.2 23.6 1 1 1 berry;e 0 -18.19 22.5 1 1 1 berry;e 0 -19.03 21.34 1 1 1 berry;e 0 -19.73 20.13 1 1 1 berry;e 0 -20.28 18.88 1 1 1 berry;e 0 -20.68 17.6 1 1 1 berry;e 0 -20.92 16.31 1 1 1 berry;e 0 -21 15 1 1 1 berry;l 0 -9 21 0 -21 42 1.15 steel;e 0 -21 42 3.5 3.5 3.5 lime;e 0 0 30 1 1 1 berry;e -1.42 -1.29 29.94 1 1 1 berry;e -2.82 -2.58 29.77 1 1 1 berry;e -4.21 -3.84 29.49 1 1 1 berry;e -5.56 -5.08 29.1 1 1 1 berry;e -6.87 -6.28 28.59 1 1 1 berry;e -8.13 -7.42 27.99 1 1 1 berry;e -9.33 -8.52 27.29 1 1 1 berry;e -10.45 -9.54 26.49 1 1 1 berry;e -11.5 -10.5 25.61 1 1 1 berry;e -12.46 -11.38 24.64 1 1 1 berry;e -13.32 -12.16 23.6 1 1 1 berry;e -14.08 -12.86 22.5 1 1 1 berry;e -14.74 -13.46 21.34 1 1 1 berry;e -15.28 -13.95 20.13 1 1 1 berry;e -15.71 -14.34 18.88 1 1 1 berry;e -16.02 -14.62 17.6 1 1 1 berry;e -16.2 -14.79 16.31 1 1 1 berry;e -16.26 -14.85 15 1 1 1 berry;l -7.07 -6.36 21 -24.04 -14.85 54 1.15 steel;e -24.04 -14.85 54 3.5 3.5 3.5 sky;e 0 0 30 1 1 1 berry;e -2 0 29.94 1 1 1 berry;e -3.99 0 29.77 1 1 1 berry;e -5.95 0 29.49 1 1 1 berry;e -7.87 0 29.1 1 1 1 berry;e -9.72 0 28.59 1 1 1 berry;e -11.5 0 27.99 1 1 1 berry;e -13.19 0 27.29 1 1 1 berry;e -14.78 0 26.49 1 1 1 berry;e -16.26 0 25.61 1 1 1 berry;e -17.62 0 24.64 1 1 1 berry;e -18.84 0 23.6 1 1 1 berry;e -19.92 0 22.5 1 1 1 berry;e -20.85 0 21.34 1 1 1 berry;e -21.61 0 20.13 1 1 1 berry;e -22.22 0 18.88 1 1 1 berry;e -22.65 0 17.6 1 1 1 berry;e -22.91 0 16.31 1 1 1 berry;e -23 0 15 1 1 1 berry;l -10 0 21 -34 0 42 1.15 steel;e -34 0 42 3.5 3.5 3.5 sun;e 0 0 30 1 1 1 berry;e -1.42 1.29 29.94 1 1 1 berry;e -2.82 2.58 29.77 1 1 1 berry;e -4.21 3.84 29.49 1 1 1 berry;e -5.56 5.08 29.1 1 1 1 berry;e -6.87 6.28 28.59 1 1 1 berry;e -8.13 7.42 27.99 1 1 1 berry;e -9.33 8.52 27.29 1 1 1 berry;e -10.45 9.54 26.49 1 1 1 berry;e -11.5 10.5 25.61 1 1 1 berry;e -12.46 11.38 24.64 1 1 1 berry;e -13.32 12.16 23.6 1 1 1 berry;e -14.08 12.86 22.5 1 1 1 berry;e -14.74 13.46 21.34 1 1 1 berry;e -15.28 13.95 20.13 1 1 1 berry;e -15.71 14.34 18.88 1 1 1 berry;e -16.02 14.62 17.6 1 1 1 berry;e -16.2 14.79 16.31 1 1 1 berry;e -16.26 14.85 15 1 1 1 berry;l -7.07 6.36 21 -24.04 14.85 54 1.15 steel;e -24.04 14.85 54 3.5 3.5 3.5 pink;l 0 -2 23 5 -2 58 1.6 steel;r 5 -2 61 3.4 1.4 y steel;l 6 2 60 5 -5 61 1.1 sky;l 5 -5 61 18 -7 59 1.1 sky;l 18 -7 59 22 -7 51 1.1 sky;l 22 -7 51 23 -6 27 1.1 sky;t 24 -5 13 3 9 9 1 tea;t 24 -5 26 3 9 9 1 tea;t 24 -5 16 10 7 7 1 sky;r 24 -5 17 7 0.9 z sea;r 24 -5 19 7 0.9 z sea;r 24 -5 21 7 0.9 z sea;r 24 -5 23 7 0.9 z sea;e 0 19 16 12 10 10 tea;k 9 19 22 4 4 4 wood;k 9 22 22 2 2 2 apr;e 0 25 14 9 6 6 tan;f 0 16 5 grin;e 0 31 16 2.6 1.6 2 ink","type":["N"],"voxelBounds":{"radius":48,"height":82}},
  {"id":214,"key":209,"style":"leaf","recipe":"e 0 -8 17 1 2.7 1 moss;e 0 -6 17 1 1 1 gold;e -0.82 -8.15 17.09 1.09 2.7 1.09 moss;e -0.82 -6.15 17.09 1 1 1 gold;e -1.63 -8.3 17.17 1.18 2.7 1.18 moss;e -1.63 -6.3 17.17 1 1 1 gold;e -2.45 -8.45 17.26 1.27 2.7 1.27 moss;e -2.45 -6.45 17.26 1 1 1 gold;e -3.27 -8.6 17.35 1.36 2.7 1.36 moss;e -3.27 -6.6 17.35 1 1 1 gold;e -4.08 -8.75 17.43 1.45 2.7 1.45 moss;e -4.08 -6.75 17.43 1 1 1 gold;e -4.9 -8.9 17.52 1.54 2.7 1.54 moss;e -4.9 -6.9 17.52 1 1 1 gold;e -5.72 -9.05 17.61 1.63 2.7 1.63 moss;e -5.72 -7.05 17.61 1 1 1 gold;e -6.54 -9.2 17.69 1.72 2.7 1.72 moss;e -6.54 -7.2 17.69 1 1 1 gold;e -7.35 -9.35 17.78 1.81 2.7 1.81 moss;e -7.35 -7.35 17.78 1 1 1 gold;e -8.17 -9.5 17.87 1.9 2.7 1.9 moss;e -8.17 -7.5 17.87 1 1 1 gold;e -8.99 -9.65 17.95 1.99 2.7 1.99 moss;e -8.99 -7.65 17.95 1 1 1 gold;e -9.8 -9.8 18.04 2.08 2.7 2.08 moss;e -9.8 -7.8 18.04 1 1 1 gold;e -10.62 -9.95 18.13 2.17 2.7 2.17 moss;e -10.62 -7.95 18.13 1 1 1 gold;e -11.44 -10.1 18.21 2.26 2.7 2.26 moss;e -11.44 -8.1 18.21 1 1 1 gold;e -12.25 -10.25 18.3 2.35 2.7 2.35 moss;e -12.25 -8.25 18.3 1 1 1 gold;e -13.07 -10.4 18.39 2.44 2.7 2.44 moss;e -13.07 -8.4 18.39 1 1 1 gold;e -13.89 -10.55 18.47 2.53 2.7 2.53 moss;e -13.89 -8.55 18.47 1 1 1 gold;e -14.7 -10.7 18.56 2.62 2.7 2.62 moss;e -14.7 -8.7 18.56 1 1 1 gold;e -15.52 -10.85 18.65 2.71 2.7 2.71 moss;e -15.52 -8.85 18.65 1 1 1 gold;e -16.34 -11 18.73 2.8 2.7 2.8 moss;e -16.34 -9 18.73 1 1 1 gold;e -17.16 -11.15 18.82 2.89 2.7 2.89 moss;e -17.16 -9.15 18.82 1 1 1 gold;e -17.97 -11.3 18.91 2.98 2.7 2.98 moss;e -17.97 -9.3 18.91 1 1 1 gold;e -18.79 -11.45 18.99 3.07 2.7 3.07 moss;e -18.79 -9.45 18.99 1 1 1 gold;e -19.61 -11.6 19.08 3.16 2.7 3.16 moss;e -19.61 -9.6 19.08 1 1 1 gold;e -20.42 -11.75 19.17 3.25 2.7 3.25 moss;e -20.42 -9.75 19.17 1 1 1 gold;e -21.24 -11.9 19.25 3.34 2.7 3.34 moss;e -21.24 -9.9 19.25 1 1 1 gold;e -22.06 -12.05 19.34 3.43 2.7 3.43 moss;e -22.06 -10.05 19.34 1 1 1 gold;e -22.87 -12.2 19.43 3.52 2.7 3.52 moss;e -22.87 -10.2 19.43 1 1 1 gold;e -23.69 -12.35 19.51 3.61 2.7 3.61 moss;e -23.69 -10.35 19.51 1 1 1 gold;e -24.51 -12.5 19.6 3.7 2.7 3.7 moss;e -24.51 -10.5 19.6 1 1 1 gold;e -25.32 -12.65 19.69 3.79 2.7 3.79 moss;e -25.32 -10.65 19.69 1 1 1 gold;e -26.14 -12.8 19.77 3.88 2.7 3.88 moss;e -26.14 -10.8 19.77 1 1 1 gold;e -26.96 -12.95 19.86 3.97 2.7 3.97 moss;e -26.96 -10.95 19.86 1 1 1 gold;e -27.78 -13.1 19.95 4.06 2.7 4.06 moss;e -27.78 -11.1 19.95 1 1 1 gold;e -28.59 -13.25 20.03 4.15 2.7 4.15 moss;e -28.59 -11.25 20.03 1 1 1 gold;e -29.41 -13.4 20.12 4.24 2.7 4.24 moss;e -29.41 -11.4 20.12 1 1 1 gold;e -30.23 -13.55 20.21 4.33 2.7 4.33 moss;e -30.23 -11.55 20.21 1 1 1 gold;e -31.04 -13.7 20.29 4.42 2.7 4.42 moss;e -31.04 -11.7 20.29 1 1 1 gold;e -31.86 -13.85 20.38 4.51 2.7 4.51 moss;e -31.86 -11.85 20.38 1 1 1 gold;e -32.68 -14 20.47 4.6 2.7 4.6 moss;e -33.49 -14.15 20.55 4.69 2.7 4.69 moss;e -34.31 -14.3 20.64 4.78 2.7 4.78 moss;e -35.13 -14.45 20.73 4.87 2.7 4.87 moss;e -35.94 -14.6 20.81 4.96 2.7 4.96 moss;e -35.94 -12.6 20.81 4.6 1.6 5 gold;e -35.94 -11.6 20.81 3.3 1.4 3.6 sky;e -35.94 -10.6 20.81 2 1 2.4 deep;e -36.76 -14.75 20.9 5.05 2.7 5.05 moss;e -37.58 -14.9 20.99 5.14 2.7 5.14 moss;e -38.39 -15.05 21.07 5.23 2.7 5.23 moss;e 0 -8 17 1 2.7 1 sea;e 0 -6 17 1 1 1 gold;e -0.78 -8.15 17.29 1.09 2.7 1.09 sea;e -0.78 -6.15 17.29 1 1 1 gold;e -1.57 -8.3 17.59 1.18 2.7 1.18 sea;e -1.57 -6.3 17.59 1 1 1 gold;e -2.35 -8.45 17.88 1.27 2.7 1.27 sea;e -2.35 -6.45 17.88 1 1 1 gold;e -3.13 -8.6 18.18 1.36 2.7 1.36 sea;e -3.13 -6.6 18.18 1 1 1 gold;e -3.92 -8.75 18.47 1.45 2.7 1.45 sea;e -3.92 -6.75 18.47 1 1 1 gold;e -4.7 -8.9 18.77 1.54 2.7 1.54 sea;e -4.7 -6.9 18.77 1 1 1 gold;e -5.49 -9.05 19.06 1.63 2.7 1.63 sea;e -5.49 -7.05 19.06 1 1 1 gold;e -6.27 -9.2 19.35 1.72 2.7 1.72 sea;e -6.27 -7.2 19.35 1 1 1 gold;e -7.05 -9.35 19.65 1.81 2.7 1.81 sea;e -7.05 -7.35 19.65 1 1 1 gold;e -7.84 -9.5 19.94 1.9 2.7 1.9 sea;e -7.84 -7.5 19.94 1 1 1 gold;e -8.62 -9.65 20.24 1.99 2.7 1.99 sea;e -8.62 -7.65 20.24 1 1 1 gold;e -9.4 -9.8 20.53 2.08 2.7 2.08 sea;e -9.4 -7.8 20.53 1 1 1 gold;e -10.19 -9.95 20.83 2.17 2.7 2.17 sea;e -10.19 -7.95 20.83 1 1 1 gold;e -10.97 -10.1 21.12 2.26 2.7 2.26 sea;e -10.97 -8.1 21.12 1 1 1 gold;e -11.76 -10.25 21.42 2.35 2.7 2.35 sea;e -11.76 -8.25 21.42 1 1 1 gold;e -12.54 -10.4 21.71 2.44 2.7 2.44 sea;e -12.54 -8.4 21.71 1 1 1 gold;e -13.32 -10.55 22 2.53 2.7 2.53 sea;e -13.32 -8.55 22 1 1 1 gold;e -14.11 -10.7 22.3 2.62 2.7 2.62 sea;e -14.11 -8.7 22.3 1 1 1 gold;e -14.89 -10.85 22.59 2.71 2.7 2.71 sea;e -14.89 -8.85 22.59 1 1 1 gold;e -15.67 -11 22.89 2.8 2.7 2.8 sea;e -15.67 -9 22.89 1 1 1 gold;e -16.46 -11.15 23.18 2.89 2.7 2.89 sea;e -16.46 -9.15 23.18 1 1 1 gold;e -17.24 -11.3 23.48 2.98 2.7 2.98 sea;e -17.24 -9.3 23.48 1 1 1 gold;e -18.02 -11.45 23.77 3.07 2.7 3.07 sea;e -18.02 -9.45 23.77 1 1 1 gold;e -18.81 -11.6 24.06 3.16 2.7 3.16 sea;e -18.81 -9.6 24.06 1 1 1 gold;e -19.59 -11.75 24.36 3.25 2.7 3.25 sea;e -19.59 -9.75 24.36 1 1 1 gold;e -20.38 -11.9 24.65 3.34 2.7 3.34 sea;e -20.38 -9.9 24.65 1 1 1 gold;e -21.16 -12.05 24.95 3.43 2.7 3.43 sea;e -21.16 -10.05 24.95 1 1 1 gold;e -21.94 -12.2 25.24 3.52 2.7 3.52 sea;e -21.94 -10.2 25.24 1 1 1 gold;e -22.73 -12.35 25.54 3.61 2.7 3.61 sea;e -22.73 -10.35 25.54 1 1 1 gold;e -23.51 -12.5 25.83 3.7 2.7 3.7 sea;e -23.51 -10.5 25.83 1 1 1 gold;e -24.29 -12.65 26.13 3.79 2.7 3.79 sea;e -24.29 -10.65 26.13 1 1 1 gold;e -25.08 -12.8 26.42 3.88 2.7 3.88 sea;e -25.08 -10.8 26.42 1 1 1 gold;e -25.86 -12.95 26.71 3.97 2.7 3.97 sea;e -25.86 -10.95 26.71 1 1 1 gold;e -26.64 -13.1 27.01 4.06 2.7 4.06 sea;e -26.64 -11.1 27.01 1 1 1 gold;e -27.43 -13.25 27.3 4.15 2.7 4.15 sea;e -27.43 -11.25 27.3 1 1 1 gold;e -28.21 -13.4 27.6 4.24 2.7 4.24 sea;e -28.21 -11.4 27.6 1 1 1 gold;e -29 -13.55 27.89 4.33 2.7 4.33 sea;e -29 -11.55 27.89 1 1 1 gold;e -29.78 -13.7 28.19 4.42 2.7 4.42 sea;e -29.78 -11.7 28.19 1 1 1 gold;e -30.56 -13.85 28.48 4.51 2.7 4.51 sea;e -30.56 -11.85 28.48 1 1 1 gold;e -31.35 -14 28.77 4.6 2.7 4.6 sea;e -32.13 -14.15 29.07 4.69 2.7 4.69 sea;e -32.91 -14.3 29.36 4.78 2.7 4.78 sea;e -33.7 -14.45 29.66 4.87 2.7 4.87 sea;e -34.48 -14.6 29.95 4.96 2.7 4.96 sea;e -34.48 -12.6 29.95 4.6 1.6 5 gold;e -34.48 -11.6 29.95 3.3 1.4 3.6 sky;e -34.48 -10.6 29.95 2 1 2.4 deep;e -35.27 -14.75 30.25 5.05 2.7 5.05 sea;e -36.05 -14.9 30.54 5.14 2.7 5.14 sea;e -36.83 -15.05 30.84 5.23 2.7 5.23 sea;e 0 -8 17 1 2.7 1 moss;e 0 -6 17 1 1 1 gold;e -0.72 -8.15 17.49 1.09 2.7 1.09 moss;e -0.72 -6.15 17.49 1 1 1 gold;e -1.43 -8.3 17.98 1.18 2.7 1.18 moss;e -1.43 -6.3 17.98 1 1 1 gold;e -2.15 -8.45 18.47 1.27 2.7 1.27 moss;e -2.15 -6.45 18.47 1 1 1 gold;e -2.86 -8.6 18.96 1.36 2.7 1.36 moss;e -2.86 -6.6 18.96 1 1 1 gold;e -3.58 -8.75 19.44 1.45 2.7 1.45 moss;e -3.58 -6.75 19.44 1 1 1 gold;e -4.29 -8.9 19.93 1.54 2.7 1.54 moss;e -4.29 -6.9 19.93 1 1 1 gold;e -5.01 -9.05 20.42 1.63 2.7 1.63 moss;e -5.01 -7.05 20.42 1 1 1 gold;e -5.72 -9.2 20.91 1.72 2.7 1.72 moss;e -5.72 -7.2 20.91 1 1 1 gold;e -6.44 -9.35 21.4 1.81 2.7 1.81 moss;e -6.44 -7.35 21.4 1 1 1 gold;e -7.15 -9.5 21.89 1.9 2.7 1.9 moss;e -7.15 -7.5 21.89 1 1 1 gold;e -7.87 -9.65 22.38 1.99 2.7 1.99 moss;e -7.87 -7.65 22.38 1 1 1 gold;e -8.58 -9.8 22.87 2.08 2.7 2.08 moss;e -8.58 -7.8 22.87 1 1 1 gold;e -9.3 -9.95 23.36 2.17 2.7 2.17 moss;e -9.3 -7.95 23.36 1 1 1 gold;e -10.01 -10.1 23.84 2.26 2.7 2.26 moss;e -10.01 -8.1 23.84 1 1 1 gold;e -10.73 -10.25 24.33 2.35 2.7 2.35 moss;e -10.73 -8.25 24.33 1 1 1 gold;e -11.45 -10.4 24.82 2.44 2.7 2.44 moss;e -11.45 -8.4 24.82 1 1 1 gold;e -12.16 -10.55 25.31 2.53 2.7 2.53 moss;e -12.16 -8.55 25.31 1 1 1 gold;e -12.88 -10.7 25.8 2.62 2.7 2.62 moss;e -12.88 -8.7 25.8 1 1 1 gold;e -13.59 -10.85 26.29 2.71 2.7 2.71 moss;e -13.59 -8.85 26.29 1 1 1 gold;e -14.31 -11 26.78 2.8 2.7 2.8 moss;e -14.31 -9 26.78 1 1 1 gold;e -15.02 -11.15 27.27 2.89 2.7 2.89 moss;e -15.02 -9.15 27.27 1 1 1 gold;e -15.74 -11.3 27.76 2.98 2.7 2.98 moss;e -15.74 -9.3 27.76 1 1 1 gold;e -16.45 -11.45 28.24 3.07 2.7 3.07 moss;e -16.45 -9.45 28.24 1 1 1 gold;e -17.17 -11.6 28.73 3.16 2.7 3.16 moss;e -17.17 -9.6 28.73 1 1 1 gold;e -17.88 -11.75 29.22 3.25 2.7 3.25 moss;e -17.88 -9.75 29.22 1 1 1 gold;e -18.6 -11.9 29.71 3.34 2.7 3.34 moss;e -18.6 -9.9 29.71 1 1 1 gold;e -19.31 -12.05 30.2 3.43 2.7 3.43 moss;e -19.31 -10.05 30.2 1 1 1 gold;e -20.03 -12.2 30.69 3.52 2.7 3.52 moss;e -20.03 -10.2 30.69 1 1 1 gold;e -20.74 -12.35 31.18 3.61 2.7 3.61 moss;e -20.74 -10.35 31.18 1 1 1 gold;e -21.46 -12.5 31.67 3.7 2.7 3.7 moss;e -21.46 -10.5 31.67 1 1 1 gold;e -22.18 -12.65 32.16 3.79 2.7 3.79 moss;e -22.18 -10.65 32.16 1 1 1 gold;e -22.89 -12.8 32.64 3.88 2.7 3.88 moss;e -22.89 -10.8 32.64 1 1 1 gold;e -23.61 -12.95 33.13 3.97 2.7 3.97 moss;e -23.61 -10.95 33.13 1 1 1 gold;e -24.32 -13.1 33.62 4.06 2.7 4.06 moss;e -24.32 -11.1 33.62 1 1 1 gold;e -25.04 -13.25 34.11 4.15 2.7 4.15 moss;e -25.04 -11.25 34.11 1 1 1 gold;e -25.75 -13.4 34.6 4.24 2.7 4.24 moss;e -25.75 -11.4 34.6 1 1 1 gold;e -26.47 -13.55 35.09 4.33 2.7 4.33 moss;e -26.47 -11.55 35.09 1 1 1 gold;e -27.18 -13.7 35.58 4.42 2.7 4.42 moss;e -27.18 -11.7 35.58 1 1 1 gold;e -27.9 -13.85 36.07 4.51 2.7 4.51 moss;e -27.9 -11.85 36.07 1 1 1 gold;e -28.61 -14 36.55 4.6 2.7 4.6 moss;e -29.33 -14.15 37.04 4.69 2.7 4.69 moss;e -30.04 -14.3 37.53 4.78 2.7 4.78 moss;e -30.76 -14.45 38.02 4.87 2.7 4.87 moss;e -31.47 -14.6 38.51 4.96 2.7 4.96 moss;e -31.47 -12.6 38.51 4.6 1.6 5 gold;e -31.47 -11.6 38.51 3.3 1.4 3.6 sky;e -31.47 -10.6 38.51 2 1 2.4 deep;e -32.19 -14.75 39 5.05 2.7 5.05 moss;e -32.91 -14.9 39.49 5.14 2.7 5.14 moss;e -33.62 -15.05 39.98 5.23 2.7 5.23 moss;e 0 -8 17 1 2.7 1 sea;e 0 -6 17 1 1 1 gold;e -0.61 -8.15 17.66 1.09 2.7 1.09 sea;e -0.61 -6.15 17.66 1 1 1 gold;e -1.23 -8.3 18.32 1.18 2.7 1.18 sea;e -1.23 -6.3 18.32 1 1 1 gold;e -1.84 -8.45 18.98 1.27 2.7 1.27 sea;e -1.84 -6.45 18.98 1 1 1 gold;e -2.46 -8.6 19.65 1.36 2.7 1.36 sea;e -2.46 -6.6 19.65 1 1 1 gold;e -3.07 -8.75 20.31 1.45 2.7 1.45 sea;e -3.07 -6.75 20.31 1 1 1 gold;e -3.69 -8.9 20.97 1.54 2.7 1.54 sea;e -3.69 -6.9 20.97 1 1 1 gold;e -4.3 -9.05 21.63 1.63 2.7 1.63 sea;e -4.3 -7.05 21.63 1 1 1 gold;e -4.92 -9.2 22.29 1.72 2.7 1.72 sea;e -4.92 -7.2 22.29 1 1 1 gold;e -5.53 -9.35 22.95 1.81 2.7 1.81 sea;e -5.53 -7.35 22.95 1 1 1 gold;e -6.15 -9.5 23.61 1.9 2.7 1.9 sea;e -6.15 -7.5 23.61 1 1 1 gold;e -6.76 -9.65 24.28 1.99 2.7 1.99 sea;e -6.76 -7.65 24.28 1 1 1 gold;e -7.38 -9.8 24.94 2.08 2.7 2.08 sea;e -7.38 -7.8 24.94 1 1 1 gold;e -7.99 -9.95 25.6 2.17 2.7 2.17 sea;e -7.99 -7.95 25.6 1 1 1 gold;e -8.61 -10.1 26.26 2.26 2.7 2.26 sea;e -8.61 -8.1 26.26 1 1 1 gold;e -9.22 -10.25 26.92 2.35 2.7 2.35 sea;e -9.22 -8.25 26.92 1 1 1 gold;e -9.84 -10.4 27.58 2.44 2.7 2.44 sea;e -9.84 -8.4 27.58 1 1 1 gold;e -10.45 -10.55 28.25 2.53 2.7 2.53 sea;e -10.45 -8.55 28.25 1 1 1 gold;e -11.07 -10.7 28.91 2.62 2.7 2.62 sea;e -11.07 -8.7 28.91 1 1 1 gold;e -11.68 -10.85 29.57 2.71 2.7 2.71 sea;e -11.68 -8.85 29.57 1 1 1 gold;e -12.3 -11 30.23 2.8 2.7 2.8 sea;e -12.3 -9 30.23 1 1 1 gold;e -12.91 -11.15 30.89 2.89 2.7 2.89 sea;e -12.91 -9.15 30.89 1 1 1 gold;e -13.53 -11.3 31.55 2.98 2.7 2.98 sea;e -13.53 -9.3 31.55 1 1 1 gold;e -14.14 -11.45 32.21 3.07 2.7 3.07 sea;e -14.14 -9.45 32.21 1 1 1 gold;e -14.76 -11.6 32.88 3.16 2.7 3.16 sea;e -14.76 -9.6 32.88 1 1 1 gold;e -15.37 -11.75 33.54 3.25 2.7 3.25 sea;e -15.37 -9.75 33.54 1 1 1 gold;e -15.99 -11.9 34.2 3.34 2.7 3.34 sea;e -15.99 -9.9 34.2 1 1 1 gold;e -16.6 -12.05 34.86 3.43 2.7 3.43 sea;e -16.6 -10.05 34.86 1 1 1 gold;e -17.22 -12.2 35.52 3.52 2.7 3.52 sea;e -17.22 -10.2 35.52 1 1 1 gold;e -17.83 -12.35 36.18 3.61 2.7 3.61 sea;e -17.83 -10.35 36.18 1 1 1 gold;e -18.45 -12.5 36.84 3.7 2.7 3.7 sea;e -18.45 -10.5 36.84 1 1 1 gold;e -19.06 -12.65 37.51 3.79 2.7 3.79 sea;e -19.06 -10.65 37.51 1 1 1 gold;e -19.68 -12.8 38.17 3.88 2.7 3.88 sea;e -19.68 -10.8 38.17 1 1 1 gold;e -20.29 -12.95 38.83 3.97 2.7 3.97 sea;e -20.29 -10.95 38.83 1 1 1 gold;e -20.91 -13.1 39.49 4.06 2.7 4.06 sea;e -20.91 -11.1 39.49 1 1 1 gold;e -21.52 -13.25 40.15 4.15 2.7 4.15 sea;e -21.52 -11.25 40.15 1 1 1 gold;e -22.14 -13.4 40.81 4.24 2.7 4.24 sea;e -22.14 -11.4 40.81 1 1 1 gold;e -22.75 -13.55 41.47 4.33 2.7 4.33 sea;e -22.75 -11.55 41.47 1 1 1 gold;e -23.37 -13.7 42.14 4.42 2.7 4.42 sea;e -23.37 -11.7 42.14 1 1 1 gold;e -23.98 -13.85 42.8 4.51 2.7 4.51 sea;e -23.98 -11.85 42.8 1 1 1 gold;e -24.6 -14 43.46 4.6 2.7 4.6 sea;e -25.21 -14.15 44.12 4.69 2.7 4.69 sea;e -25.83 -14.3 44.78 4.78 2.7 4.78 sea;e -26.44 -14.45 45.44 4.87 2.7 4.87 sea;e -27.06 -14.6 46.11 4.96 2.7 4.96 sea;e -27.06 -12.6 46.11 4.6 1.6 5 gold;e -27.06 -11.6 46.11 3.3 1.4 3.6 sky;e -27.06 -10.6 46.11 2 1 2.4 deep;e -27.67 -14.75 46.77 5.05 2.7 5.05 sea;e -28.29 -14.9 47.43 5.14 2.7 5.14 sea;e -28.9 -15.05 48.09 5.23 2.7 5.23 sea;e 0 -8 17 1 2.7 1 moss;e 0 -6 17 1 1 1 gold;e -0.49 -8.15 17.8 1.09 2.7 1.09 moss;e -0.49 -6.15 17.8 1 1 1 gold;e -0.97 -8.3 18.61 1.18 2.7 1.18 moss;e -0.97 -6.3 18.61 1 1 1 gold;e -1.46 -8.45 19.41 1.27 2.7 1.27 moss;e -1.46 -6.45 19.41 1 1 1 gold;e -1.95 -8.6 20.22 1.36 2.7 1.36 moss;e -1.95 -6.6 20.22 1 1 1 gold;e -2.44 -8.75 21.02 1.45 2.7 1.45 moss;e -2.44 -6.75 21.02 1 1 1 gold;e -2.92 -8.9 21.83 1.54 2.7 1.54 moss;e -2.92 -6.9 21.83 1 1 1 gold;e -3.41 -9.05 22.63 1.63 2.7 1.63 moss;e -3.41 -7.05 22.63 1 1 1 gold;e -3.9 -9.2 23.44 1.72 2.7 1.72 moss;e -3.9 -7.2 23.44 1 1 1 gold;e -4.38 -9.35 24.24 1.81 2.7 1.81 moss;e -4.38 -7.35 24.24 1 1 1 gold;e -4.87 -9.5 25.04 1.9 2.7 1.9 moss;e -4.87 -7.5 25.04 1 1 1 gold;e -5.36 -9.65 25.85 1.99 2.7 1.99 moss;e -5.36 -7.65 25.85 1 1 1 gold;e -5.84 -9.8 26.65 2.08 2.7 2.08 moss;e -5.84 -7.8 26.65 1 1 1 gold;e -6.33 -9.95 27.46 2.17 2.7 2.17 moss;e -6.33 -7.95 27.46 1 1 1 gold;e -6.82 -10.1 28.26 2.26 2.7 2.26 moss;e -6.82 -8.1 28.26 1 1 1 gold;e -7.31 -10.25 29.07 2.35 2.7 2.35 moss;e -7.31 -8.25 29.07 1 1 1 gold;e -7.79 -10.4 29.87 2.44 2.7 2.44 moss;e -7.79 -8.4 29.87 1 1 1 gold;e -8.28 -10.55 30.68 2.53 2.7 2.53 moss;e -8.28 -8.55 30.68 1 1 1 gold;e -8.77 -10.7 31.48 2.62 2.7 2.62 moss;e -8.77 -8.7 31.48 1 1 1 gold;e -9.25 -10.85 32.29 2.71 2.7 2.71 moss;e -9.25 -8.85 32.29 1 1 1 gold;e -9.74 -11 33.09 2.8 2.7 2.8 moss;e -9.74 -9 33.09 1 1 1 gold;e -10.23 -11.15 33.89 2.89 2.7 2.89 moss;e -10.23 -9.15 33.89 1 1 1 gold;e -10.72 -11.3 34.7 2.98 2.7 2.98 moss;e -10.72 -9.3 34.7 1 1 1 gold;e -11.2 -11.45 35.5 3.07 2.7 3.07 moss;e -11.2 -9.45 35.5 1 1 1 gold;e -11.69 -11.6 36.31 3.16 2.7 3.16 moss;e -11.69 -9.6 36.31 1 1 1 gold;e -12.18 -11.75 37.11 3.25 2.7 3.25 moss;e -12.18 -9.75 37.11 1 1 1 gold;e -12.66 -11.9 37.92 3.34 2.7 3.34 moss;e -12.66 -9.9 37.92 1 1 1 gold;e -13.15 -12.05 38.72 3.43 2.7 3.43 moss;e -13.15 -10.05 38.72 1 1 1 gold;e -13.64 -12.2 39.53 3.52 2.7 3.52 moss;e -13.64 -10.2 39.53 1 1 1 gold;e -14.12 -12.35 40.33 3.61 2.7 3.61 moss;e -14.12 -10.35 40.33 1 1 1 gold;e -14.61 -12.5 41.13 3.7 2.7 3.7 moss;e -14.61 -10.5 41.13 1 1 1 gold;e -15.1 -12.65 41.94 3.79 2.7 3.79 moss;e -15.1 -10.65 41.94 1 1 1 gold;e -15.59 -12.8 42.74 3.88 2.7 3.88 moss;e -15.59 -10.8 42.74 1 1 1 gold;e -16.07 -12.95 43.55 3.97 2.7 3.97 moss;e -16.07 -10.95 43.55 1 1 1 gold;e -16.56 -13.1 44.35 4.06 2.7 4.06 moss;e -16.56 -11.1 44.35 1 1 1 gold;e -17.05 -13.25 45.16 4.15 2.7 4.15 moss;e -17.05 -11.25 45.16 1 1 1 gold;e -17.53 -13.4 45.96 4.24 2.7 4.24 moss;e -17.53 -11.4 45.96 1 1 1 gold;e -18.02 -13.55 46.77 4.33 2.7 4.33 moss;e -18.02 -11.55 46.77 1 1 1 gold;e -18.51 -13.7 47.57 4.42 2.7 4.42 moss;e -18.51 -11.7 47.57 1 1 1 gold;e -19 -13.85 48.37 4.51 2.7 4.51 moss;e -19 -11.85 48.37 1 1 1 gold;e -19.48 -14 49.18 4.6 2.7 4.6 moss;e -19.97 -14.15 49.98 4.69 2.7 4.69 moss;e -20.46 -14.3 50.79 4.78 2.7 4.78 moss;e -20.94 -14.45 51.59 4.87 2.7 4.87 moss;e -21.43 -14.6 52.4 4.96 2.7 4.96 moss;e -21.43 -12.6 52.4 4.6 1.6 5 gold;e -21.43 -11.6 52.4 3.3 1.4 3.6 sky;e -21.43 -10.6 52.4 2 1 2.4 deep;e -21.92 -14.75 53.2 5.05 2.7 5.05 moss;e -22.41 -14.9 54.01 5.14 2.7 5.14 moss;e -22.89 -15.05 54.81 5.23 2.7 5.23 moss;e 0 -8 17 1 2.7 1 sea;e 0 -6 17 1 1 1 gold;e -0.34 -8.15 17.91 1.09 2.7 1.09 sea;e -0.34 -6.15 17.91 1 1 1 gold;e -0.67 -8.3 18.82 1.18 2.7 1.18 sea;e -0.67 -6.3 18.82 1 1 1 gold;e -1.01 -8.45 19.73 1.27 2.7 1.27 sea;e -1.01 -6.45 19.73 1 1 1 gold;e -1.35 -8.6 20.65 1.36 2.7 1.36 sea;e -1.35 -6.6 20.65 1 1 1 gold;e -1.69 -8.75 21.56 1.45 2.7 1.45 sea;e -1.69 -6.75 21.56 1 1 1 gold;e -2.02 -8.9 22.47 1.54 2.7 1.54 sea;e -2.02 -6.9 22.47 1 1 1 gold;e -2.36 -9.05 23.38 1.63 2.7 1.63 sea;e -2.36 -7.05 23.38 1 1 1 gold;e -2.7 -9.2 24.29 1.72 2.7 1.72 sea;e -2.7 -7.2 24.29 1 1 1 gold;e -3.04 -9.35 25.2 1.81 2.7 1.81 sea;e -3.04 -7.35 25.2 1 1 1 gold;e -3.37 -9.5 26.11 1.9 2.7 1.9 sea;e -3.37 -7.5 26.11 1 1 1 gold;e -3.71 -9.65 27.03 1.99 2.7 1.99 sea;e -3.71 -7.65 27.03 1 1 1 gold;e -4.05 -9.8 27.94 2.08 2.7 2.08 sea;e -4.05 -7.8 27.94 1 1 1 gold;e -4.39 -9.95 28.85 2.17 2.7 2.17 sea;e -4.39 -7.95 28.85 1 1 1 gold;e -4.72 -10.1 29.76 2.26 2.7 2.26 sea;e -4.72 -8.1 29.76 1 1 1 gold;e -5.06 -10.25 30.67 2.35 2.7 2.35 sea;e -5.06 -8.25 30.67 1 1 1 gold;e -5.4 -10.4 31.58 2.44 2.7 2.44 sea;e -5.4 -8.4 31.58 1 1 1 gold;e -5.74 -10.55 32.49 2.53 2.7 2.53 sea;e -5.74 -8.55 32.49 1 1 1 gold;e -6.07 -10.7 33.41 2.62 2.7 2.62 sea;e -6.07 -8.7 33.41 1 1 1 gold;e -6.41 -10.85 34.32 2.71 2.7 2.71 sea;e -6.41 -8.85 34.32 1 1 1 gold;e -6.75 -11 35.23 2.8 2.7 2.8 sea;e -6.75 -9 35.23 1 1 1 gold;e -7.08 -11.15 36.14 2.89 2.7 2.89 sea;e -7.08 -9.15 36.14 1 1 1 gold;e -7.42 -11.3 37.05 2.98 2.7 2.98 sea;e -7.42 -9.3 37.05 1 1 1 gold;e -7.76 -11.45 37.96 3.07 2.7 3.07 sea;e -7.76 -9.45 37.96 1 1 1 gold;e -8.1 -11.6 38.87 3.16 2.7 3.16 sea;e -8.1 -9.6 38.87 1 1 1 gold;e -8.43 -11.75 39.79 3.25 2.7 3.25 sea;e -8.43 -9.75 39.79 1 1 1 gold;e -8.77 -11.9 40.7 3.34 2.7 3.34 sea;e -8.77 -9.9 40.7 1 1 1 gold;e -9.11 -12.05 41.61 3.43 2.7 3.43 sea;e -9.11 -10.05 41.61 1 1 1 gold;e -9.45 -12.2 42.52 3.52 2.7 3.52 sea;e -9.45 -10.2 42.52 1 1 1 gold;e -9.78 -12.35 43.43 3.61 2.7 3.61 sea;e -9.78 -10.35 43.43 1 1 1 gold;e -10.12 -12.5 44.34 3.7 2.7 3.7 sea;e -10.12 -10.5 44.34 1 1 1 gold;e -10.46 -12.65 45.25 3.79 2.7 3.79 sea;e -10.46 -10.65 45.25 1 1 1 gold;e -10.8 -12.8 46.17 3.88 2.7 3.88 sea;e -10.8 -10.8 46.17 1 1 1 gold;e -11.13 -12.95 47.08 3.97 2.7 3.97 sea;e -11.13 -10.95 47.08 1 1 1 gold;e -11.47 -13.1 47.99 4.06 2.7 4.06 sea;e -11.47 -11.1 47.99 1 1 1 gold;e -11.81 -13.25 48.9 4.15 2.7 4.15 sea;e -11.81 -11.25 48.9 1 1 1 gold;e -12.14 -13.4 49.81 4.24 2.7 4.24 sea;e -12.14 -11.4 49.81 1 1 1 gold;e -12.48 -13.55 50.72 4.33 2.7 4.33 sea;e -12.48 -11.55 50.72 1 1 1 gold;e -12.82 -13.7 51.64 4.42 2.7 4.42 sea;e -12.82 -11.7 51.64 1 1 1 gold;e -13.16 -13.85 52.55 4.51 2.7 4.51 sea;e -13.16 -11.85 52.55 1 1 1 gold;e -13.49 -14 53.46 4.6 2.7 4.6 sea;e -13.83 -14.15 54.37 4.69 2.7 4.69 sea;e -14.17 -14.3 55.28 4.78 2.7 4.78 sea;e -14.51 -14.45 56.19 4.87 2.7 4.87 sea;e -14.84 -14.6 57.1 4.96 2.7 4.96 sea;e -14.84 -12.6 57.1 4.6 1.6 5 gold;e -14.84 -11.6 57.1 3.3 1.4 3.6 sky;e -14.84 -10.6 57.1 2 1 2.4 deep;e -15.18 -14.75 58.02 5.05 2.7 5.05 sea;e -15.52 -14.9 58.93 5.14 2.7 5.14 sea;e -15.86 -15.05 59.84 5.23 2.7 5.23 sea;e 0 -8 17 1 2.7 1 moss;e 0 -6 17 1 1 1 gold;e -0.17 -8.15 17.98 1.09 2.7 1.09 moss;e -0.17 -6.15 17.98 1 1 1 gold;e -0.35 -8.3 18.96 1.18 2.7 1.18 moss;e -0.35 -6.3 18.96 1 1 1 gold;e -0.52 -8.45 19.93 1.27 2.7 1.27 moss;e -0.52 -6.45 19.93 1 1 1 gold;e -0.69 -8.6 20.91 1.36 2.7 1.36 moss;e -0.69 -6.6 20.91 1 1 1 gold;e -0.86 -8.75 21.89 1.45 2.7 1.45 moss;e -0.86 -6.75 21.89 1 1 1 gold;e -1.04 -8.9 22.87 1.54 2.7 1.54 moss;e -1.04 -6.9 22.87 1 1 1 gold;e -1.21 -9.05 23.84 1.63 2.7 1.63 moss;e -1.21 -7.05 23.84 1 1 1 gold;e -1.38 -9.2 24.82 1.72 2.7 1.72 moss;e -1.38 -7.2 24.82 1 1 1 gold;e -1.55 -9.35 25.8 1.81 2.7 1.81 moss;e -1.55 -7.35 25.8 1 1 1 gold;e -1.73 -9.5 26.78 1.9 2.7 1.9 moss;e -1.73 -7.5 26.78 1 1 1 gold;e -1.9 -9.65 27.75 1.99 2.7 1.99 moss;e -1.9 -7.65 27.75 1 1 1 gold;e -2.07 -9.8 28.73 2.08 2.7 2.08 moss;e -2.07 -7.8 28.73 1 1 1 gold;e -2.24 -9.95 29.71 2.17 2.7 2.17 moss;e -2.24 -7.95 29.71 1 1 1 gold;e -2.42 -10.1 30.69 2.26 2.7 2.26 moss;e -2.42 -8.1 30.69 1 1 1 gold;e -2.59 -10.25 31.66 2.35 2.7 2.35 moss;e -2.59 -8.25 31.66 1 1 1 gold;e -2.76 -10.4 32.64 2.44 2.7 2.44 moss;e -2.76 -8.4 32.64 1 1 1 gold;e -2.93 -10.55 33.62 2.53 2.7 2.53 moss;e -2.93 -8.55 33.62 1 1 1 gold;e -3.11 -10.7 34.6 2.62 2.7 2.62 moss;e -3.11 -8.7 34.6 1 1 1 gold;e -3.28 -10.85 35.57 2.71 2.7 2.71 moss;e -3.28 -8.85 35.57 1 1 1 gold;e -3.45 -11 36.55 2.8 2.7 2.8 moss;e -3.45 -9 36.55 1 1 1 gold;e -3.62 -11.15 37.53 2.89 2.7 2.89 moss;e -3.62 -9.15 37.53 1 1 1 gold;e -3.8 -11.3 38.51 2.98 2.7 2.98 moss;e -3.8 -9.3 38.51 1 1 1 gold;e -3.97 -11.45 39.49 3.07 2.7 3.07 moss;e -3.97 -9.45 39.49 1 1 1 gold;e -4.14 -11.6 40.46 3.16 2.7 3.16 moss;e -4.14 -9.6 40.46 1 1 1 gold;e -4.31 -11.75 41.44 3.25 2.7 3.25 moss;e -4.31 -9.75 41.44 1 1 1 gold;e -4.49 -11.9 42.42 3.34 2.7 3.34 moss;e -4.49 -9.9 42.42 1 1 1 gold;e -4.66 -12.05 43.4 3.43 2.7 3.43 moss;e -4.66 -10.05 43.4 1 1 1 gold;e -4.83 -12.2 44.37 3.52 2.7 3.52 moss;e -4.83 -10.2 44.37 1 1 1 gold;e -5 -12.35 45.35 3.61 2.7 3.61 moss;e -5 -10.35 45.35 1 1 1 gold;e -5.18 -12.5 46.33 3.7 2.7 3.7 moss;e -5.18 -10.5 46.33 1 1 1 gold;e -5.35 -12.65 47.31 3.79 2.7 3.79 moss;e -5.35 -10.65 47.31 1 1 1 gold;e -5.52 -12.8 48.28 3.88 2.7 3.88 moss;e -5.52 -10.8 48.28 1 1 1 gold;e -5.69 -12.95 49.26 3.97 2.7 3.97 moss;e -5.69 -10.95 49.26 1 1 1 gold;e -5.87 -13.1 50.24 4.06 2.7 4.06 moss;e -5.87 -11.1 50.24 1 1 1 gold;e -6.04 -13.25 51.22 4.15 2.7 4.15 moss;e -6.04 -11.25 51.22 1 1 1 gold;e -6.21 -13.4 52.19 4.24 2.7 4.24 moss;e -6.21 -11.4 52.19 1 1 1 gold;e -6.38 -13.55 53.17 4.33 2.7 4.33 moss;e -6.38 -11.55 53.17 1 1 1 gold;e -6.56 -13.7 54.15 4.42 2.7 4.42 moss;e -6.56 -11.7 54.15 1 1 1 gold;e -6.73 -13.85 55.13 4.51 2.7 4.51 moss;e -6.73 -11.85 55.13 1 1 1 gold;e -6.9 -14 56.1 4.6 2.7 4.6 moss;e -7.07 -14.15 57.08 4.69 2.7 4.69 moss;e -7.25 -14.3 58.06 4.78 2.7 4.78 moss;e -7.42 -14.45 59.04 4.87 2.7 4.87 moss;e -7.59 -14.6 60.01 4.96 2.7 4.96 moss;e -7.59 -12.6 60.01 4.6 1.6 5 gold;e -7.59 -11.6 60.01 3.3 1.4 3.6 sky;e -7.59 -10.6 60.01 2 1 2.4 deep;e -7.76 -14.75 60.99 5.05 2.7 5.05 moss;e -7.94 -14.9 61.97 5.14 2.7 5.14 moss;e -8.11 -15.05 62.95 5.23 2.7 5.23 moss;e 0 -8 17 1 2.7 1 sea;e 0 -6 17 1 1 1 gold;e 0 -8.15 18 1.09 2.7 1.09 sea;e 0 -6.15 18 1 1 1 gold;e 0 -8.3 19 1.18 2.7 1.18 sea;e 0 -6.3 19 1 1 1 gold;e 0 -8.45 20 1.27 2.7 1.27 sea;e 0 -6.45 20 1 1 1 gold;e 0 -8.6 21 1.36 2.7 1.36 sea;e 0 -6.6 21 1 1 1 gold;e 0 -8.75 22 1.45 2.7 1.45 sea;e 0 -6.75 22 1 1 1 gold;e 0 -8.9 23 1.54 2.7 1.54 sea;e 0 -6.9 23 1 1 1 gold;e 0 -9.05 24 1.63 2.7 1.63 sea;e 0 -7.05 24 1 1 1 gold;e 0 -9.2 25 1.72 2.7 1.72 sea;e 0 -7.2 25 1 1 1 gold;e 0 -9.35 26 1.81 2.7 1.81 sea;e 0 -7.35 26 1 1 1 gold;e 0 -9.5 27 1.9 2.7 1.9 sea;e 0 -7.5 27 1 1 1 gold;e 0 -9.65 28 1.99 2.7 1.99 sea;e 0 -7.65 28 1 1 1 gold;e 0 -9.8 29 2.08 2.7 2.08 sea;e 0 -7.8 29 1 1 1 gold;e 0 -9.95 30 2.17 2.7 2.17 sea;e 0 -7.95 30 1 1 1 gold;e 0 -10.1 31 2.26 2.7 2.26 sea;e 0 -8.1 31 1 1 1 gold;e 0 -10.25 32 2.35 2.7 2.35 sea;e 0 -8.25 32 1 1 1 gold;e 0 -10.4 33 2.44 2.7 2.44 sea;e 0 -8.4 33 1 1 1 gold;e 0 -10.55 34 2.53 2.7 2.53 sea;e 0 -8.55 34 1 1 1 gold;e 0 -10.7 35 2.62 2.7 2.62 sea;e 0 -8.7 35 1 1 1 gold;e 0 -10.85 36 2.71 2.7 2.71 sea;e 0 -8.85 36 1 1 1 gold;e 0 -11 37 2.8 2.7 2.8 sea;e 0 -9 37 1 1 1 gold;e 0 -11.15 38 2.89 2.7 2.89 sea;e 0 -9.15 38 1 1 1 gold;e 0 -11.3 39 2.98 2.7 2.98 sea;e 0 -9.3 39 1 1 1 gold;e 0 -11.45 40 3.07 2.7 3.07 sea;e 0 -9.45 40 1 1 1 gold;e 0 -11.6 41 3.16 2.7 3.16 sea;e 0 -9.6 41 1 1 1 gold;e 0 -11.75 42 3.25 2.7 3.25 sea;e 0 -9.75 42 1 1 1 gold;e 0 -11.9 43 3.34 2.7 3.34 sea;e 0 -9.9 43 1 1 1 gold;e 0 -12.05 44 3.43 2.7 3.43 sea;e 0 -10.05 44 1 1 1 gold;e 0 -12.2 45 3.52 2.7 3.52 sea;e 0 -10.2 45 1 1 1 gold;e 0 -12.35 46 3.61 2.7 3.61 sea;e 0 -10.35 46 1 1 1 gold;e 0 -12.5 47 3.7 2.7 3.7 sea;e 0 -10.5 47 1 1 1 gold;e 0 -12.65 48 3.79 2.7 3.79 sea;e 0 -10.65 48 1 1 1 gold;e 0 -12.8 49 3.88 2.7 3.88 sea;e 0 -10.8 49 1 1 1 gold;e 0 -12.95 50 3.97 2.7 3.97 sea;e 0 -10.95 50 1 1 1 gold;e 0 -13.1 51 4.06 2.7 4.06 sea;e 0 -11.1 51 1 1 1 gold;e 0 -13.25 52 4.15 2.7 4.15 sea;e 0 -11.25 52 1 1 1 gold;e 0 -13.4 53 4.24 2.7 4.24 sea;e 0 -11.4 53 1 1 1 gold;e 0 -13.55 54 4.33 2.7 4.33 sea;e 0 -11.55 54 1 1 1 gold;e 0 -13.7 55 4.42 2.7 4.42 sea;e 0 -11.7 55 1 1 1 gold;e 0 -13.85 56 4.51 2.7 4.51 sea;e 0 -11.85 56 1 1 1 gold;e 0 -14 57 4.6 2.7 4.6 sea;e 0 -14.15 58 4.69 2.7 4.69 sea;e 0 -14.3 59 4.78 2.7 4.78 sea;e 0 -14.45 60 4.87 2.7 4.87 sea;e 0 -14.6 61 4.96 2.7 4.96 sea;e 0 -12.6 61 4.6 1.6 5 gold;e 0 -11.6 61 3.3 1.4 3.6 sky;e 0 -10.6 61 2 1 2.4 deep;e 0 -14.75 62 5.05 2.7 5.05 sea;e 0 -14.9 63 5.14 2.7 5.14 sea;e 0 -15.05 64 5.23 2.7 5.23 sea;e 0 -8 17 1 2.7 1 moss;e 0 -6 17 1 1 1 gold;e 0.17 -8.15 17.98 1.09 2.7 1.09 moss;e 0.17 -6.15 17.98 1 1 1 gold;e 0.35 -8.3 18.96 1.18 2.7 1.18 moss;e 0.35 -6.3 18.96 1 1 1 gold;e 0.52 -8.45 19.93 1.27 2.7 1.27 moss;e 0.52 -6.45 19.93 1 1 1 gold;e 0.69 -8.6 20.91 1.36 2.7 1.36 moss;e 0.69 -6.6 20.91 1 1 1 gold;e 0.86 -8.75 21.89 1.45 2.7 1.45 moss;e 0.86 -6.75 21.89 1 1 1 gold;e 1.04 -8.9 22.87 1.54 2.7 1.54 moss;e 1.04 -6.9 22.87 1 1 1 gold;e 1.21 -9.05 23.84 1.63 2.7 1.63 moss;e 1.21 -7.05 23.84 1 1 1 gold;e 1.38 -9.2 24.82 1.72 2.7 1.72 moss;e 1.38 -7.2 24.82 1 1 1 gold;e 1.55 -9.35 25.8 1.81 2.7 1.81 moss;e 1.55 -7.35 25.8 1 1 1 gold;e 1.73 -9.5 26.78 1.9 2.7 1.9 moss;e 1.73 -7.5 26.78 1 1 1 gold;e 1.9 -9.65 27.75 1.99 2.7 1.99 moss;e 1.9 -7.65 27.75 1 1 1 gold;e 2.07 -9.8 28.73 2.08 2.7 2.08 moss;e 2.07 -7.8 28.73 1 1 1 gold;e 2.24 -9.95 29.71 2.17 2.7 2.17 moss;e 2.24 -7.95 29.71 1 1 1 gold;e 2.42 -10.1 30.69 2.26 2.7 2.26 moss;e 2.42 -8.1 30.69 1 1 1 gold;e 2.59 -10.25 31.66 2.35 2.7 2.35 moss;e 2.59 -8.25 31.66 1 1 1 gold;e 2.76 -10.4 32.64 2.44 2.7 2.44 moss;e 2.76 -8.4 32.64 1 1 1 gold;e 2.93 -10.55 33.62 2.53 2.7 2.53 moss;e 2.93 -8.55 33.62 1 1 1 gold;e 3.11 -10.7 34.6 2.62 2.7 2.62 moss;e 3.11 -8.7 34.6 1 1 1 gold;e 3.28 -10.85 35.57 2.71 2.7 2.71 moss;e 3.28 -8.85 35.57 1 1 1 gold;e 3.45 -11 36.55 2.8 2.7 2.8 moss;e 3.45 -9 36.55 1 1 1 gold;e 3.62 -11.15 37.53 2.89 2.7 2.89 moss;e 3.62 -9.15 37.53 1 1 1 gold;e 3.8 -11.3 38.51 2.98 2.7 2.98 moss;e 3.8 -9.3 38.51 1 1 1 gold;e 3.97 -11.45 39.49 3.07 2.7 3.07 moss;e 3.97 -9.45 39.49 1 1 1 gold;e 4.14 -11.6 40.46 3.16 2.7 3.16 moss;e 4.14 -9.6 40.46 1 1 1 gold;e 4.31 -11.75 41.44 3.25 2.7 3.25 moss;e 4.31 -9.75 41.44 1 1 1 gold;e 4.49 -11.9 42.42 3.34 2.7 3.34 moss;e 4.49 -9.9 42.42 1 1 1 gold;e 4.66 -12.05 43.4 3.43 2.7 3.43 moss;e 4.66 -10.05 43.4 1 1 1 gold;e 4.83 -12.2 44.37 3.52 2.7 3.52 moss;e 4.83 -10.2 44.37 1 1 1 gold;e 5 -12.35 45.35 3.61 2.7 3.61 moss;e 5 -10.35 45.35 1 1 1 gold;e 5.18 -12.5 46.33 3.7 2.7 3.7 moss;e 5.18 -10.5 46.33 1 1 1 gold;e 5.35 -12.65 47.31 3.79 2.7 3.79 moss;e 5.35 -10.65 47.31 1 1 1 gold;e 5.52 -12.8 48.28 3.88 2.7 3.88 moss;e 5.52 -10.8 48.28 1 1 1 gold;e 5.69 -12.95 49.26 3.97 2.7 3.97 moss;e 5.69 -10.95 49.26 1 1 1 gold;e 5.87 -13.1 50.24 4.06 2.7 4.06 moss;e 5.87 -11.1 50.24 1 1 1 gold;e 6.04 -13.25 51.22 4.15 2.7 4.15 moss;e 6.04 -11.25 51.22 1 1 1 gold;e 6.21 -13.4 52.19 4.24 2.7 4.24 moss;e 6.21 -11.4 52.19 1 1 1 gold;e 6.38 -13.55 53.17 4.33 2.7 4.33 moss;e 6.38 -11.55 53.17 1 1 1 gold;e 6.56 -13.7 54.15 4.42 2.7 4.42 moss;e 6.56 -11.7 54.15 1 1 1 gold;e 6.73 -13.85 55.13 4.51 2.7 4.51 moss;e 6.73 -11.85 55.13 1 1 1 gold;e 6.9 -14 56.1 4.6 2.7 4.6 moss;e 7.07 -14.15 57.08 4.69 2.7 4.69 moss;e 7.25 -14.3 58.06 4.78 2.7 4.78 moss;e 7.42 -14.45 59.04 4.87 2.7 4.87 moss;e 7.59 -14.6 60.01 4.96 2.7 4.96 moss;e 7.59 -12.6 60.01 4.6 1.6 5 gold;e 7.59 -11.6 60.01 3.3 1.4 3.6 sky;e 7.59 -10.6 60.01 2 1 2.4 deep;e 7.76 -14.75 60.99 5.05 2.7 5.05 moss;e 7.94 -14.9 61.97 5.14 2.7 5.14 moss;e 8.11 -15.05 62.95 5.23 2.7 5.23 moss;e 0 -8 17 1 2.7 1 sea;e 0 -6 17 1 1 1 gold;e 0.34 -8.15 17.91 1.09 2.7 1.09 sea;e 0.34 -6.15 17.91 1 1 1 gold;e 0.67 -8.3 18.82 1.18 2.7 1.18 sea;e 0.67 -6.3 18.82 1 1 1 gold;e 1.01 -8.45 19.73 1.27 2.7 1.27 sea;e 1.01 -6.45 19.73 1 1 1 gold;e 1.35 -8.6 20.65 1.36 2.7 1.36 sea;e 1.35 -6.6 20.65 1 1 1 gold;e 1.69 -8.75 21.56 1.45 2.7 1.45 sea;e 1.69 -6.75 21.56 1 1 1 gold;e 2.02 -8.9 22.47 1.54 2.7 1.54 sea;e 2.02 -6.9 22.47 1 1 1 gold;e 2.36 -9.05 23.38 1.63 2.7 1.63 sea;e 2.36 -7.05 23.38 1 1 1 gold;e 2.7 -9.2 24.29 1.72 2.7 1.72 sea;e 2.7 -7.2 24.29 1 1 1 gold;e 3.04 -9.35 25.2 1.81 2.7 1.81 sea;e 3.04 -7.35 25.2 1 1 1 gold;e 3.37 -9.5 26.11 1.9 2.7 1.9 sea;e 3.37 -7.5 26.11 1 1 1 gold;e 3.71 -9.65 27.03 1.99 2.7 1.99 sea;e 3.71 -7.65 27.03 1 1 1 gold;e 4.05 -9.8 27.94 2.08 2.7 2.08 sea;e 4.05 -7.8 27.94 1 1 1 gold;e 4.39 -9.95 28.85 2.17 2.7 2.17 sea;e 4.39 -7.95 28.85 1 1 1 gold;e 4.72 -10.1 29.76 2.26 2.7 2.26 sea;e 4.72 -8.1 29.76 1 1 1 gold;e 5.06 -10.25 30.67 2.35 2.7 2.35 sea;e 5.06 -8.25 30.67 1 1 1 gold;e 5.4 -10.4 31.58 2.44 2.7 2.44 sea;e 5.4 -8.4 31.58 1 1 1 gold;e 5.74 -10.55 32.49 2.53 2.7 2.53 sea;e 5.74 -8.55 32.49 1 1 1 gold;e 6.07 -10.7 33.41 2.62 2.7 2.62 sea;e 6.07 -8.7 33.41 1 1 1 gold;e 6.41 -10.85 34.32 2.71 2.7 2.71 sea;e 6.41 -8.85 34.32 1 1 1 gold;e 6.75 -11 35.23 2.8 2.7 2.8 sea;e 6.75 -9 35.23 1 1 1 gold;e 7.08 -11.15 36.14 2.89 2.7 2.89 sea;e 7.08 -9.15 36.14 1 1 1 gold;e 7.42 -11.3 37.05 2.98 2.7 2.98 sea;e 7.42 -9.3 37.05 1 1 1 gold;e 7.76 -11.45 37.96 3.07 2.7 3.07 sea;e 7.76 -9.45 37.96 1 1 1 gold;e 8.1 -11.6 38.87 3.16 2.7 3.16 sea;e 8.1 -9.6 38.87 1 1 1 gold;e 8.43 -11.75 39.79 3.25 2.7 3.25 sea;e 8.43 -9.75 39.79 1 1 1 gold;e 8.77 -11.9 40.7 3.34 2.7 3.34 sea;e 8.77 -9.9 40.7 1 1 1 gold;e 9.11 -12.05 41.61 3.43 2.7 3.43 sea;e 9.11 -10.05 41.61 1 1 1 gold;e 9.45 -12.2 42.52 3.52 2.7 3.52 sea;e 9.45 -10.2 42.52 1 1 1 gold;e 9.78 -12.35 43.43 3.61 2.7 3.61 sea;e 9.78 -10.35 43.43 1 1 1 gold;e 10.12 -12.5 44.34 3.7 2.7 3.7 sea;e 10.12 -10.5 44.34 1 1 1 gold;e 10.46 -12.65 45.25 3.79 2.7 3.79 sea;e 10.46 -10.65 45.25 1 1 1 gold;e 10.8 -12.8 46.17 3.88 2.7 3.88 sea;e 10.8 -10.8 46.17 1 1 1 gold;e 11.13 -12.95 47.08 3.97 2.7 3.97 sea;e 11.13 -10.95 47.08 1 1 1 gold;e 11.47 -13.1 47.99 4.06 2.7 4.06 sea;e 11.47 -11.1 47.99 1 1 1 gold;e 11.81 -13.25 48.9 4.15 2.7 4.15 sea;e 11.81 -11.25 48.9 1 1 1 gold;e 12.14 -13.4 49.81 4.24 2.7 4.24 sea;e 12.14 -11.4 49.81 1 1 1 gold;e 12.48 -13.55 50.72 4.33 2.7 4.33 sea;e 12.48 -11.55 50.72 1 1 1 gold;e 12.82 -13.7 51.64 4.42 2.7 4.42 sea;e 12.82 -11.7 51.64 1 1 1 gold;e 13.16 -13.85 52.55 4.51 2.7 4.51 sea;e 13.16 -11.85 52.55 1 1 1 gold;e 13.49 -14 53.46 4.6 2.7 4.6 sea;e 13.83 -14.15 54.37 4.69 2.7 4.69 sea;e 14.17 -14.3 55.28 4.78 2.7 4.78 sea;e 14.51 -14.45 56.19 4.87 2.7 4.87 sea;e 14.84 -14.6 57.1 4.96 2.7 4.96 sea;e 14.84 -12.6 57.1 4.6 1.6 5 gold;e 14.84 -11.6 57.1 3.3 1.4 3.6 sky;e 14.84 -10.6 57.1 2 1 2.4 deep;e 15.18 -14.75 58.02 5.05 2.7 5.05 sea;e 15.52 -14.9 58.93 5.14 2.7 5.14 sea;e 15.86 -15.05 59.84 5.23 2.7 5.23 sea;e 0 -8 17 1 2.7 1 moss;e 0 -6 17 1 1 1 gold;e 0.49 -8.15 17.8 1.09 2.7 1.09 moss;e 0.49 -6.15 17.8 1 1 1 gold;e 0.97 -8.3 18.61 1.18 2.7 1.18 moss;e 0.97 -6.3 18.61 1 1 1 gold;e 1.46 -8.45 19.41 1.27 2.7 1.27 moss;e 1.46 -6.45 19.41 1 1 1 gold;e 1.95 -8.6 20.22 1.36 2.7 1.36 moss;e 1.95 -6.6 20.22 1 1 1 gold;e 2.44 -8.75 21.02 1.45 2.7 1.45 moss;e 2.44 -6.75 21.02 1 1 1 gold;e 2.92 -8.9 21.83 1.54 2.7 1.54 moss;e 2.92 -6.9 21.83 1 1 1 gold;e 3.41 -9.05 22.63 1.63 2.7 1.63 moss;e 3.41 -7.05 22.63 1 1 1 gold;e 3.9 -9.2 23.44 1.72 2.7 1.72 moss;e 3.9 -7.2 23.44 1 1 1 gold;e 4.38 -9.35 24.24 1.81 2.7 1.81 moss;e 4.38 -7.35 24.24 1 1 1 gold;e 4.87 -9.5 25.04 1.9 2.7 1.9 moss;e 4.87 -7.5 25.04 1 1 1 gold;e 5.36 -9.65 25.85 1.99 2.7 1.99 moss;e 5.36 -7.65 25.85 1 1 1 gold;e 5.84 -9.8 26.65 2.08 2.7 2.08 moss;e 5.84 -7.8 26.65 1 1 1 gold;e 6.33 -9.95 27.46 2.17 2.7 2.17 moss;e 6.33 -7.95 27.46 1 1 1 gold;e 6.82 -10.1 28.26 2.26 2.7 2.26 moss;e 6.82 -8.1 28.26 1 1 1 gold;e 7.31 -10.25 29.07 2.35 2.7 2.35 moss;e 7.31 -8.25 29.07 1 1 1 gold;e 7.79 -10.4 29.87 2.44 2.7 2.44 moss;e 7.79 -8.4 29.87 1 1 1 gold;e 8.28 -10.55 30.68 2.53 2.7 2.53 moss;e 8.28 -8.55 30.68 1 1 1 gold;e 8.77 -10.7 31.48 2.62 2.7 2.62 moss;e 8.77 -8.7 31.48 1 1 1 gold;e 9.25 -10.85 32.29 2.71 2.7 2.71 moss;e 9.25 -8.85 32.29 1 1 1 gold;e 9.74 -11 33.09 2.8 2.7 2.8 moss;e 9.74 -9 33.09 1 1 1 gold;e 10.23 -11.15 33.89 2.89 2.7 2.89 moss;e 10.23 -9.15 33.89 1 1 1 gold;e 10.72 -11.3 34.7 2.98 2.7 2.98 moss;e 10.72 -9.3 34.7 1 1 1 gold;e 11.2 -11.45 35.5 3.07 2.7 3.07 moss;e 11.2 -9.45 35.5 1 1 1 gold;e 11.69 -11.6 36.31 3.16 2.7 3.16 moss;e 11.69 -9.6 36.31 1 1 1 gold;e 12.18 -11.75 37.11 3.25 2.7 3.25 moss;e 12.18 -9.75 37.11 1 1 1 gold;e 12.66 -11.9 37.92 3.34 2.7 3.34 moss;e 12.66 -9.9 37.92 1 1 1 gold;e 13.15 -12.05 38.72 3.43 2.7 3.43 moss;e 13.15 -10.05 38.72 1 1 1 gold;e 13.64 -12.2 39.53 3.52 2.7 3.52 moss;e 13.64 -10.2 39.53 1 1 1 gold;e 14.12 -12.35 40.33 3.61 2.7 3.61 moss;e 14.12 -10.35 40.33 1 1 1 gold;e 14.61 -12.5 41.13 3.7 2.7 3.7 moss;e 14.61 -10.5 41.13 1 1 1 gold;e 15.1 -12.65 41.94 3.79 2.7 3.79 moss;e 15.1 -10.65 41.94 1 1 1 gold;e 15.59 -12.8 42.74 3.88 2.7 3.88 moss;e 15.59 -10.8 42.74 1 1 1 gold;e 16.07 -12.95 43.55 3.97 2.7 3.97 moss;e 16.07 -10.95 43.55 1 1 1 gold;e 16.56 -13.1 44.35 4.06 2.7 4.06 moss;e 16.56 -11.1 44.35 1 1 1 gold;e 17.05 -13.25 45.16 4.15 2.7 4.15 moss;e 17.05 -11.25 45.16 1 1 1 gold;e 17.53 -13.4 45.96 4.24 2.7 4.24 moss;e 17.53 -11.4 45.96 1 1 1 gold;e 18.02 -13.55 46.77 4.33 2.7 4.33 moss;e 18.02 -11.55 46.77 1 1 1 gold;e 18.51 -13.7 47.57 4.42 2.7 4.42 moss;e 18.51 -11.7 47.57 1 1 1 gold;e 19 -13.85 48.37 4.51 2.7 4.51 moss;e 19 -11.85 48.37 1 1 1 gold;e 19.48 -14 49.18 4.6 2.7 4.6 moss;e 19.97 -14.15 49.98 4.69 2.7 4.69 moss;e 20.46 -14.3 50.79 4.78 2.7 4.78 moss;e 20.94 -14.45 51.59 4.87 2.7 4.87 moss;e 21.43 -14.6 52.4 4.96 2.7 4.96 moss;e 21.43 -12.6 52.4 4.6 1.6 5 gold;e 21.43 -11.6 52.4 3.3 1.4 3.6 sky;e 21.43 -10.6 52.4 2 1 2.4 deep;e 21.92 -14.75 53.2 5.05 2.7 5.05 moss;e 22.41 -14.9 54.01 5.14 2.7 5.14 moss;e 22.89 -15.05 54.81 5.23 2.7 5.23 moss;e 0 -8 17 1 2.7 1 sea;e 0 -6 17 1 1 1 gold;e 0.61 -8.15 17.66 1.09 2.7 1.09 sea;e 0.61 -6.15 17.66 1 1 1 gold;e 1.23 -8.3 18.32 1.18 2.7 1.18 sea;e 1.23 -6.3 18.32 1 1 1 gold;e 1.84 -8.45 18.98 1.27 2.7 1.27 sea;e 1.84 -6.45 18.98 1 1 1 gold;e 2.46 -8.6 19.65 1.36 2.7 1.36 sea;e 2.46 -6.6 19.65 1 1 1 gold;e 3.07 -8.75 20.31 1.45 2.7 1.45 sea;e 3.07 -6.75 20.31 1 1 1 gold;e 3.69 -8.9 20.97 1.54 2.7 1.54 sea;e 3.69 -6.9 20.97 1 1 1 gold;e 4.3 -9.05 21.63 1.63 2.7 1.63 sea;e 4.3 -7.05 21.63 1 1 1 gold;e 4.92 -9.2 22.29 1.72 2.7 1.72 sea;e 4.92 -7.2 22.29 1 1 1 gold;e 5.53 -9.35 22.95 1.81 2.7 1.81 sea;e 5.53 -7.35 22.95 1 1 1 gold;e 6.15 -9.5 23.61 1.9 2.7 1.9 sea;e 6.15 -7.5 23.61 1 1 1 gold;e 6.76 -9.65 24.28 1.99 2.7 1.99 sea;e 6.76 -7.65 24.28 1 1 1 gold;e 7.38 -9.8 24.94 2.08 2.7 2.08 sea;e 7.38 -7.8 24.94 1 1 1 gold;e 7.99 -9.95 25.6 2.17 2.7 2.17 sea;e 7.99 -7.95 25.6 1 1 1 gold;e 8.61 -10.1 26.26 2.26 2.7 2.26 sea;e 8.61 -8.1 26.26 1 1 1 gold;e 9.22 -10.25 26.92 2.35 2.7 2.35 sea;e 9.22 -8.25 26.92 1 1 1 gold;e 9.84 -10.4 27.58 2.44 2.7 2.44 sea;e 9.84 -8.4 27.58 1 1 1 gold;e 10.45 -10.55 28.25 2.53 2.7 2.53 sea;e 10.45 -8.55 28.25 1 1 1 gold;e 11.07 -10.7 28.91 2.62 2.7 2.62 sea;e 11.07 -8.7 28.91 1 1 1 gold;e 11.68 -10.85 29.57 2.71 2.7 2.71 sea;e 11.68 -8.85 29.57 1 1 1 gold;e 12.3 -11 30.23 2.8 2.7 2.8 sea;e 12.3 -9 30.23 1 1 1 gold;e 12.91 -11.15 30.89 2.89 2.7 2.89 sea;e 12.91 -9.15 30.89 1 1 1 gold;e 13.53 -11.3 31.55 2.98 2.7 2.98 sea;e 13.53 -9.3 31.55 1 1 1 gold;e 14.14 -11.45 32.21 3.07 2.7 3.07 sea;e 14.14 -9.45 32.21 1 1 1 gold;e 14.76 -11.6 32.88 3.16 2.7 3.16 sea;e 14.76 -9.6 32.88 1 1 1 gold;e 15.37 -11.75 33.54 3.25 2.7 3.25 sea;e 15.37 -9.75 33.54 1 1 1 gold;e 15.99 -11.9 34.2 3.34 2.7 3.34 sea;e 15.99 -9.9 34.2 1 1 1 gold;e 16.6 -12.05 34.86 3.43 2.7 3.43 sea;e 16.6 -10.05 34.86 1 1 1 gold;e 17.22 -12.2 35.52 3.52 2.7 3.52 sea;e 17.22 -10.2 35.52 1 1 1 gold;e 17.83 -12.35 36.18 3.61 2.7 3.61 sea;e 17.83 -10.35 36.18 1 1 1 gold;e 18.45 -12.5 36.84 3.7 2.7 3.7 sea;e 18.45 -10.5 36.84 1 1 1 gold;e 19.06 -12.65 37.51 3.79 2.7 3.79 sea;e 19.06 -10.65 37.51 1 1 1 gold;e 19.68 -12.8 38.17 3.88 2.7 3.88 sea;e 19.68 -10.8 38.17 1 1 1 gold;e 20.29 -12.95 38.83 3.97 2.7 3.97 sea;e 20.29 -10.95 38.83 1 1 1 gold;e 20.91 -13.1 39.49 4.06 2.7 4.06 sea;e 20.91 -11.1 39.49 1 1 1 gold;e 21.52 -13.25 40.15 4.15 2.7 4.15 sea;e 21.52 -11.25 40.15 1 1 1 gold;e 22.14 -13.4 40.81 4.24 2.7 4.24 sea;e 22.14 -11.4 40.81 1 1 1 gold;e 22.75 -13.55 41.47 4.33 2.7 4.33 sea;e 22.75 -11.55 41.47 1 1 1 gold;e 23.37 -13.7 42.14 4.42 2.7 4.42 sea;e 23.37 -11.7 42.14 1 1 1 gold;e 23.98 -13.85 42.8 4.51 2.7 4.51 sea;e 23.98 -11.85 42.8 1 1 1 gold;e 24.6 -14 43.46 4.6 2.7 4.6 sea;e 25.21 -14.15 44.12 4.69 2.7 4.69 sea;e 25.83 -14.3 44.78 4.78 2.7 4.78 sea;e 26.44 -14.45 45.44 4.87 2.7 4.87 sea;e 27.06 -14.6 46.11 4.96 2.7 4.96 sea;e 27.06 -12.6 46.11 4.6 1.6 5 gold;e 27.06 -11.6 46.11 3.3 1.4 3.6 sky;e 27.06 -10.6 46.11 2 1 2.4 deep;e 27.67 -14.75 46.77 5.05 2.7 5.05 sea;e 28.29 -14.9 47.43 5.14 2.7 5.14 sea;e 28.9 -15.05 48.09 5.23 2.7 5.23 sea;e 0 -8 17 1 2.7 1 moss;e 0 -6 17 1 1 1 gold;e 0.72 -8.15 17.49 1.09 2.7 1.09 moss;e 0.72 -6.15 17.49 1 1 1 gold;e 1.43 -8.3 17.98 1.18 2.7 1.18 moss;e 1.43 -6.3 17.98 1 1 1 gold;e 2.15 -8.45 18.47 1.27 2.7 1.27 moss;e 2.15 -6.45 18.47 1 1 1 gold;e 2.86 -8.6 18.96 1.36 2.7 1.36 moss;e 2.86 -6.6 18.96 1 1 1 gold;e 3.58 -8.75 19.44 1.45 2.7 1.45 moss;e 3.58 -6.75 19.44 1 1 1 gold;e 4.29 -8.9 19.93 1.54 2.7 1.54 moss;e 4.29 -6.9 19.93 1 1 1 gold;e 5.01 -9.05 20.42 1.63 2.7 1.63 moss;e 5.01 -7.05 20.42 1 1 1 gold;e 5.72 -9.2 20.91 1.72 2.7 1.72 moss;e 5.72 -7.2 20.91 1 1 1 gold;e 6.44 -9.35 21.4 1.81 2.7 1.81 moss;e 6.44 -7.35 21.4 1 1 1 gold;e 7.15 -9.5 21.89 1.9 2.7 1.9 moss;e 7.15 -7.5 21.89 1 1 1 gold;e 7.87 -9.65 22.38 1.99 2.7 1.99 moss;e 7.87 -7.65 22.38 1 1 1 gold;e 8.58 -9.8 22.87 2.08 2.7 2.08 moss;e 8.58 -7.8 22.87 1 1 1 gold;e 9.3 -9.95 23.36 2.17 2.7 2.17 moss;e 9.3 -7.95 23.36 1 1 1 gold;e 10.01 -10.1 23.84 2.26 2.7 2.26 moss;e 10.01 -8.1 23.84 1 1 1 gold;e 10.73 -10.25 24.33 2.35 2.7 2.35 moss;e 10.73 -8.25 24.33 1 1 1 gold;e 11.45 -10.4 24.82 2.44 2.7 2.44 moss;e 11.45 -8.4 24.82 1 1 1 gold;e 12.16 -10.55 25.31 2.53 2.7 2.53 moss;e 12.16 -8.55 25.31 1 1 1 gold;e 12.88 -10.7 25.8 2.62 2.7 2.62 moss;e 12.88 -8.7 25.8 1 1 1 gold;e 13.59 -10.85 26.29 2.71 2.7 2.71 moss;e 13.59 -8.85 26.29 1 1 1 gold;e 14.31 -11 26.78 2.8 2.7 2.8 moss;e 14.31 -9 26.78 1 1 1 gold;e 15.02 -11.15 27.27 2.89 2.7 2.89 moss;e 15.02 -9.15 27.27 1 1 1 gold;e 15.74 -11.3 27.76 2.98 2.7 2.98 moss;e 15.74 -9.3 27.76 1 1 1 gold;e 16.45 -11.45 28.24 3.07 2.7 3.07 moss;e 16.45 -9.45 28.24 1 1 1 gold;e 17.17 -11.6 28.73 3.16 2.7 3.16 moss;e 17.17 -9.6 28.73 1 1 1 gold;e 17.88 -11.75 29.22 3.25 2.7 3.25 moss;e 17.88 -9.75 29.22 1 1 1 gold;e 18.6 -11.9 29.71 3.34 2.7 3.34 moss;e 18.6 -9.9 29.71 1 1 1 gold;e 19.31 -12.05 30.2 3.43 2.7 3.43 moss;e 19.31 -10.05 30.2 1 1 1 gold;e 20.03 -12.2 30.69 3.52 2.7 3.52 moss;e 20.03 -10.2 30.69 1 1 1 gold;e 20.74 -12.35 31.18 3.61 2.7 3.61 moss;e 20.74 -10.35 31.18 1 1 1 gold;e 21.46 -12.5 31.67 3.7 2.7 3.7 moss;e 21.46 -10.5 31.67 1 1 1 gold;e 22.18 -12.65 32.16 3.79 2.7 3.79 moss;e 22.18 -10.65 32.16 1 1 1 gold;e 22.89 -12.8 32.64 3.88 2.7 3.88 moss;e 22.89 -10.8 32.64 1 1 1 gold;e 23.61 -12.95 33.13 3.97 2.7 3.97 moss;e 23.61 -10.95 33.13 1 1 1 gold;e 24.32 -13.1 33.62 4.06 2.7 4.06 moss;e 24.32 -11.1 33.62 1 1 1 gold;e 25.04 -13.25 34.11 4.15 2.7 4.15 moss;e 25.04 -11.25 34.11 1 1 1 gold;e 25.75 -13.4 34.6 4.24 2.7 4.24 moss;e 25.75 -11.4 34.6 1 1 1 gold;e 26.47 -13.55 35.09 4.33 2.7 4.33 moss;e 26.47 -11.55 35.09 1 1 1 gold;e 27.18 -13.7 35.58 4.42 2.7 4.42 moss;e 27.18 -11.7 35.58 1 1 1 gold;e 27.9 -13.85 36.07 4.51 2.7 4.51 moss;e 27.9 -11.85 36.07 1 1 1 gold;e 28.61 -14 36.55 4.6 2.7 4.6 moss;e 29.33 -14.15 37.04 4.69 2.7 4.69 moss;e 30.04 -14.3 37.53 4.78 2.7 4.78 moss;e 30.76 -14.45 38.02 4.87 2.7 4.87 moss;e 31.47 -14.6 38.51 4.96 2.7 4.96 moss;e 31.47 -12.6 38.51 4.6 1.6 5 gold;e 31.47 -11.6 38.51 3.3 1.4 3.6 sky;e 31.47 -10.6 38.51 2 1 2.4 deep;e 32.19 -14.75 39 5.05 2.7 5.05 moss;e 32.91 -14.9 39.49 5.14 2.7 5.14 moss;e 33.62 -15.05 39.98 5.23 2.7 5.23 moss;e 0 -8 17 1 2.7 1 sea;e 0 -6 17 1 1 1 gold;e 0.78 -8.15 17.29 1.09 2.7 1.09 sea;e 0.78 -6.15 17.29 1 1 1 gold;e 1.57 -8.3 17.59 1.18 2.7 1.18 sea;e 1.57 -6.3 17.59 1 1 1 gold;e 2.35 -8.45 17.88 1.27 2.7 1.27 sea;e 2.35 -6.45 17.88 1 1 1 gold;e 3.13 -8.6 18.18 1.36 2.7 1.36 sea;e 3.13 -6.6 18.18 1 1 1 gold;e 3.92 -8.75 18.47 1.45 2.7 1.45 sea;e 3.92 -6.75 18.47 1 1 1 gold;e 4.7 -8.9 18.77 1.54 2.7 1.54 sea;e 4.7 -6.9 18.77 1 1 1 gold;e 5.49 -9.05 19.06 1.63 2.7 1.63 sea;e 5.49 -7.05 19.06 1 1 1 gold;e 6.27 -9.2 19.35 1.72 2.7 1.72 sea;e 6.27 -7.2 19.35 1 1 1 gold;e 7.05 -9.35 19.65 1.81 2.7 1.81 sea;e 7.05 -7.35 19.65 1 1 1 gold;e 7.84 -9.5 19.94 1.9 2.7 1.9 sea;e 7.84 -7.5 19.94 1 1 1 gold;e 8.62 -9.65 20.24 1.99 2.7 1.99 sea;e 8.62 -7.65 20.24 1 1 1 gold;e 9.4 -9.8 20.53 2.08 2.7 2.08 sea;e 9.4 -7.8 20.53 1 1 1 gold;e 10.19 -9.95 20.83 2.17 2.7 2.17 sea;e 10.19 -7.95 20.83 1 1 1 gold;e 10.97 -10.1 21.12 2.26 2.7 2.26 sea;e 10.97 -8.1 21.12 1 1 1 gold;e 11.76 -10.25 21.42 2.35 2.7 2.35 sea;e 11.76 -8.25 21.42 1 1 1 gold;e 12.54 -10.4 21.71 2.44 2.7 2.44 sea;e 12.54 -8.4 21.71 1 1 1 gold;e 13.32 -10.55 22 2.53 2.7 2.53 sea;e 13.32 -8.55 22 1 1 1 gold;e 14.11 -10.7 22.3 2.62 2.7 2.62 sea;e 14.11 -8.7 22.3 1 1 1 gold;e 14.89 -10.85 22.59 2.71 2.7 2.71 sea;e 14.89 -8.85 22.59 1 1 1 gold;e 15.67 -11 22.89 2.8 2.7 2.8 sea;e 15.67 -9 22.89 1 1 1 gold;e 16.46 -11.15 23.18 2.89 2.7 2.89 sea;e 16.46 -9.15 23.18 1 1 1 gold;e 17.24 -11.3 23.48 2.98 2.7 2.98 sea;e 17.24 -9.3 23.48 1 1 1 gold;e 18.02 -11.45 23.77 3.07 2.7 3.07 sea;e 18.02 -9.45 23.77 1 1 1 gold;e 18.81 -11.6 24.06 3.16 2.7 3.16 sea;e 18.81 -9.6 24.06 1 1 1 gold;e 19.59 -11.75 24.36 3.25 2.7 3.25 sea;e 19.59 -9.75 24.36 1 1 1 gold;e 20.38 -11.9 24.65 3.34 2.7 3.34 sea;e 20.38 -9.9 24.65 1 1 1 gold;e 21.16 -12.05 24.95 3.43 2.7 3.43 sea;e 21.16 -10.05 24.95 1 1 1 gold;e 21.94 -12.2 25.24 3.52 2.7 3.52 sea;e 21.94 -10.2 25.24 1 1 1 gold;e 22.73 -12.35 25.54 3.61 2.7 3.61 sea;e 22.73 -10.35 25.54 1 1 1 gold;e 23.51 -12.5 25.83 3.7 2.7 3.7 sea;e 23.51 -10.5 25.83 1 1 1 gold;e 24.29 -12.65 26.13 3.79 2.7 3.79 sea;e 24.29 -10.65 26.13 1 1 1 gold;e 25.08 -12.8 26.42 3.88 2.7 3.88 sea;e 25.08 -10.8 26.42 1 1 1 gold;e 25.86 -12.95 26.71 3.97 2.7 3.97 sea;e 25.86 -10.95 26.71 1 1 1 gold;e 26.64 -13.1 27.01 4.06 2.7 4.06 sea;e 26.64 -11.1 27.01 1 1 1 gold;e 27.43 -13.25 27.3 4.15 2.7 4.15 sea;e 27.43 -11.25 27.3 1 1 1 gold;e 28.21 -13.4 27.6 4.24 2.7 4.24 sea;e 28.21 -11.4 27.6 1 1 1 gold;e 29 -13.55 27.89 4.33 2.7 4.33 sea;e 29 -11.55 27.89 1 1 1 gold;e 29.78 -13.7 28.19 4.42 2.7 4.42 sea;e 29.78 -11.7 28.19 1 1 1 gold;e 30.56 -13.85 28.48 4.51 2.7 4.51 sea;e 30.56 -11.85 28.48 1 1 1 gold;e 31.35 -14 28.77 4.6 2.7 4.6 sea;e 32.13 -14.15 29.07 4.69 2.7 4.69 sea;e 32.91 -14.3 29.36 4.78 2.7 4.78 sea;e 33.7 -14.45 29.66 4.87 2.7 4.87 sea;e 34.48 -14.6 29.95 4.96 2.7 4.96 sea;e 34.48 -12.6 29.95 4.6 1.6 5 gold;e 34.48 -11.6 29.95 3.3 1.4 3.6 sky;e 34.48 -10.6 29.95 2 1 2.4 deep;e 35.27 -14.75 30.25 5.05 2.7 5.05 sea;e 36.05 -14.9 30.54 5.14 2.7 5.14 sea;e 36.83 -15.05 30.84 5.23 2.7 5.23 sea;e 0 -8 17 1 2.7 1 moss;e 0 -6 17 1 1 1 gold;e 0.82 -8.15 17.09 1.09 2.7 1.09 moss;e 0.82 -6.15 17.09 1 1 1 gold;e 1.63 -8.3 17.17 1.18 2.7 1.18 moss;e 1.63 -6.3 17.17 1 1 1 gold;e 2.45 -8.45 17.26 1.27 2.7 1.27 moss;e 2.45 -6.45 17.26 1 1 1 gold;e 3.27 -8.6 17.35 1.36 2.7 1.36 moss;e 3.27 -6.6 17.35 1 1 1 gold;e 4.08 -8.75 17.43 1.45 2.7 1.45 moss;e 4.08 -6.75 17.43 1 1 1 gold;e 4.9 -8.9 17.52 1.54 2.7 1.54 moss;e 4.9 -6.9 17.52 1 1 1 gold;e 5.72 -9.05 17.61 1.63 2.7 1.63 moss;e 5.72 -7.05 17.61 1 1 1 gold;e 6.54 -9.2 17.69 1.72 2.7 1.72 moss;e 6.54 -7.2 17.69 1 1 1 gold;e 7.35 -9.35 17.78 1.81 2.7 1.81 moss;e 7.35 -7.35 17.78 1 1 1 gold;e 8.17 -9.5 17.87 1.9 2.7 1.9 moss;e 8.17 -7.5 17.87 1 1 1 gold;e 8.99 -9.65 17.95 1.99 2.7 1.99 moss;e 8.99 -7.65 17.95 1 1 1 gold;e 9.8 -9.8 18.04 2.08 2.7 2.08 moss;e 9.8 -7.8 18.04 1 1 1 gold;e 10.62 -9.95 18.13 2.17 2.7 2.17 moss;e 10.62 -7.95 18.13 1 1 1 gold;e 11.44 -10.1 18.21 2.26 2.7 2.26 moss;e 11.44 -8.1 18.21 1 1 1 gold;e 12.25 -10.25 18.3 2.35 2.7 2.35 moss;e 12.25 -8.25 18.3 1 1 1 gold;e 13.07 -10.4 18.39 2.44 2.7 2.44 moss;e 13.07 -8.4 18.39 1 1 1 gold;e 13.89 -10.55 18.47 2.53 2.7 2.53 moss;e 13.89 -8.55 18.47 1 1 1 gold;e 14.7 -10.7 18.56 2.62 2.7 2.62 moss;e 14.7 -8.7 18.56 1 1 1 gold;e 15.52 -10.85 18.65 2.71 2.7 2.71 moss;e 15.52 -8.85 18.65 1 1 1 gold;e 16.34 -11 18.73 2.8 2.7 2.8 moss;e 16.34 -9 18.73 1 1 1 gold;e 17.16 -11.15 18.82 2.89 2.7 2.89 moss;e 17.16 -9.15 18.82 1 1 1 gold;e 17.97 -11.3 18.91 2.98 2.7 2.98 moss;e 17.97 -9.3 18.91 1 1 1 gold;e 18.79 -11.45 18.99 3.07 2.7 3.07 moss;e 18.79 -9.45 18.99 1 1 1 gold;e 19.61 -11.6 19.08 3.16 2.7 3.16 moss;e 19.61 -9.6 19.08 1 1 1 gold;e 20.42 -11.75 19.17 3.25 2.7 3.25 moss;e 20.42 -9.75 19.17 1 1 1 gold;e 21.24 -11.9 19.25 3.34 2.7 3.34 moss;e 21.24 -9.9 19.25 1 1 1 gold;e 22.06 -12.05 19.34 3.43 2.7 3.43 moss;e 22.06 -10.05 19.34 1 1 1 gold;e 22.87 -12.2 19.43 3.52 2.7 3.52 moss;e 22.87 -10.2 19.43 1 1 1 gold;e 23.69 -12.35 19.51 3.61 2.7 3.61 moss;e 23.69 -10.35 19.51 1 1 1 gold;e 24.51 -12.5 19.6 3.7 2.7 3.7 moss;e 24.51 -10.5 19.6 1 1 1 gold;e 25.32 -12.65 19.69 3.79 2.7 3.79 moss;e 25.32 -10.65 19.69 1 1 1 gold;e 26.14 -12.8 19.77 3.88 2.7 3.88 moss;e 26.14 -10.8 19.77 1 1 1 gold;e 26.96 -12.95 19.86 3.97 2.7 3.97 moss;e 26.96 -10.95 19.86 1 1 1 gold;e 27.78 -13.1 19.95 4.06 2.7 4.06 moss;e 27.78 -11.1 19.95 1 1 1 gold;e 28.59 -13.25 20.03 4.15 2.7 4.15 moss;e 28.59 -11.25 20.03 1 1 1 gold;e 29.41 -13.4 20.12 4.24 2.7 4.24 moss;e 29.41 -11.4 20.12 1 1 1 gold;e 30.23 -13.55 20.21 4.33 2.7 4.33 moss;e 30.23 -11.55 20.21 1 1 1 gold;e 31.04 -13.7 20.29 4.42 2.7 4.42 moss;e 31.04 -11.7 20.29 1 1 1 gold;e 31.86 -13.85 20.38 4.51 2.7 4.51 moss;e 31.86 -11.85 20.38 1 1 1 gold;e 32.68 -14 20.47 4.6 2.7 4.6 moss;e 33.49 -14.15 20.55 4.69 2.7 4.69 moss;e 34.31 -14.3 20.64 4.78 2.7 4.78 moss;e 35.13 -14.45 20.73 4.87 2.7 4.87 moss;e 35.94 -14.6 20.81 4.96 2.7 4.96 moss;e 35.94 -12.6 20.81 4.6 1.6 5 gold;e 35.94 -11.6 20.81 3.3 1.4 3.6 sky;e 35.94 -10.6 20.81 2 1 2.4 deep;e 36.76 -14.75 20.9 5.05 2.7 5.05 moss;e 37.58 -14.9 20.99 5.14 2.7 5.14 moss;e 38.39 -15.05 21.07 5.23 2.7 5.23 moss;k 5 4 2 3 6 2 gold;a 5 1 3 5 1 11 1.6 gold;e 0 1 17 12 13 11 sea;k 10 2 17 5 10 8 deep;l 0 5 19 0 11 36 6 deep;e 0 12 37 10 9 9 deep;l -11 15 27 11 15 27 1.6 tea;k 11 15 27 2 2 2 sea;l -9 16 27 -4.05 13 10 0.85 gold;l -6 16 27 -2.7 13 10 0.85 gold;l -3 16 27 -1.35 13 10 0.85 gold;l 0 16 27 0 13 10 0.85 gold;l 3 16 27 1.35 13 10 0.85 gold;l 6 16 27 2.7 13 10 0.85 gold;l 9 16 27 4.05 13 10 0.85 gold;e 0 18 37 12 5 11 iv;e 0 22 37 9 4 8 tea;f 0 37 4 grin;l 0 11 44 -6 11 53 1.4 gold;e -6 11 53 2.5 2.5 2.5 sky;l 0 11 44 0 11 53 1.4 gold;e 0 11 53 2.5 2.5 2.5 sky;l 0 11 44 6 11 53 1.4 gold;e 6 11 53 2.5 2.5 2.5 sky","type":["S","N"],"voxelBounds":{"radius":48,"height":82}},
  {"id":215,"key":215,"style":"swell","recipe":"b 0 0 26 23 6 23 4 wood;k 11.04 0 43.94 15.18 6 14.49 wood;b 0 3 26 22 3 22 4 tea;k 10.56 3 43.16 14.52 3 13.86 tea;b 0 5 27 19 3 19 4 iv;k 9.12 5 41.82 12.54 3 11.97 iv;b 0 7 27 15 3 15 4 tan;k 7.2 7 38.7 9.9 3 9.45 tan;l -12 10 37 -3 10 35 1.2 gold;l -3 10 35 10 10 38 1.2 gold;l -12 10 41 -3 10 39 1.2 gold;l -3 10 39 10 10 42 1.2 gold;l -12 10 45 -3 10 43 1.2 gold;l -3 10 43 10 10 46 1.2 gold;e 6 12 45 6 3 4 gold;e 0 10 24 9 5 7 sun;e 0 11 34 6 4 6 gold;k 6 12 39 5 3 2 lime;f 0 24 4 grin;k 11 0 3 6 6 3 wood","type":["G","D"],"voxelBounds":{"radius":48,"height":82}},
  {"id":216,"key":280,"style":"echo","recipe":"e 0 0 17 12 10 16 clay;e 0 6 24 11 9 10 tea;f 0 24 4 wow;a 8 0 8 16 6 13 2 wood;a 8 0 15 16 6 20 2 wood;a 8 0 22 16 6 27 2 wood;k 9 -7 26 6 5 14 tea;e 0 -9 28 4 4 9 ink;l -18 -13 16 -18 -13 41 2.9 gold;e -18 -13 41 3.2 3.2 1.5 iv;e -18 -13 42 1.9 1.9 1.9 wood;l -12 -13 16 -12 -13 44 2.9 sun;e -12 -13 44 3.2 3.2 1.5 iv;e -12 -13 45 1.9 1.9 1.9 wood;l -6 -13 16 -6 -13 47 2.9 gold;e -6 -13 47 3.2 3.2 1.5 iv;e -6 -13 48 1.9 1.9 1.9 wood;l 0 -13 16 0 -13 50 2.9 sun;e 0 -13 50 3.2 3.2 1.5 iv;e 0 -13 51 1.9 1.9 1.9 wood;l 6 -13 16 6 -13 53 2.9 gold;e 6 -13 53 3.2 3.2 1.5 iv;e 6 -13 54 1.9 1.9 1.9 wood;l 12 -13 16 12 -13 56 2.9 sun;e 12 -13 56 3.2 3.2 1.5 iv;e 12 -13 57 1.9 1.9 1.9 wood;l 18 -13 16 18 -13 59 2.9 gold;e 18 -13 59 3.2 3.2 1.5 iv;e 18 -13 60 1.9 1.9 1.9 wood;l -20 -10 27 20 -10 27 1.6 wood;l -20 -16 27 20 -16 27 1.6 wood;l -20 -10 37 20 -10 37 1.6 wood;l -20 -16 37 20 -16 37 1.6 wood;a 5 -4 20 16 -6 34 4 clay;a 16 -6 34 22 -4 40 2 tea;k 14 -3 24 6 5 10 tea;k 12 -1 29 3 3 8 wood;l -22 -10 36 22 -10 36 2 red;a 20 -10 36 25 -8 28 2 gold;k 25 -8 22 4 4 8 red;a 5 -12 14 26 -11 10 3 wood","type":["B","H"],"voxelBounds":{"radius":48,"height":82}},
  {"id":217,"key":259,"style":"radial","recipe":"b 0 -7 12 22 15 11 3 wood;b 0 -22 31 22 5 17 4 clay;e 0 -22 46 22 5 9 wood;k 15 -17 33 2 2 19 gold;b 0 -17 47 17 2 2 1 gold;v 0 -14 47 5 2 6 red;b 0 9 9 5 2 6 1 gold;e 0 -4 25 16 15 14 lime;a 6 8 36 10 5 48 2.3 gold;k 10 10 34 4 3 5 lime;e 0 15 27 8 6 5 foam;e 0 10 31 11 9 10 lime;f 0 31 4 stern;e -14 10 15 6 6 2 gold;e -10 10 16 6 6 2 gold;e -6 10 17 6 6 2 gold;e -2 10 15 6 6 2 gold;e 2 10 16 6 6 2 gold;e 6 10 17 6 6 2 gold;e 10 10 15 6 6 2 gold;e 14 10 16 6 6 2 gold;l 0 -15 25 19 -11 25 4 moss;l 19 -11 25 23 8 19 4 moss;l 23 8 19 12 19 16 4 moss;k 18 8 13 8 8 1.7 gold;k 18 8 16 8 8 1.7 sun;k 18 8 19 8 8 1.7 gold;k 18 8 22 8 8 1.7 sun;k 18 8 25 8 8 1.7 gold;l 20 -9 25 26 4 30 4 moss;l 26 4 30 27 17 27 4 moss;l 27 17 27 17 23 20 4 moss;k 24 -8 15 3 15 9 wood;k 22 4 15 3 4 12 gold;v 0 16 16 6 4 6 red;v -19 -16 49 5 4 7 ice;v 0 -16 54 5 4 7 red;v 19 -16 49 5 4 7 ice","type":["L","M"],"voxelBounds":{"radius":48,"height":82}},
  {"id":218,"key":218,"style":"iron","recipe":"b 0 -1 1 22 37 1.5 1 tan;b 0 -1 3 21 36 1.5 1 tan;b 0 -1 5 20 35 1.5 1 tan;k 20 -30 4 1 1 2 tea;k 20 -20 4 1 1 2 tea;k 20 -10 4 1 1 2 tea;k 20 0 4 1 1 2 tea;k 20 10 4 1 1 2 tea;k 20 20 4 1 1 2 tea;k 20 30 4 1 1 2 tea;e 0 -10 17 15 22 12 tan;e 0 -16 25 10 11 7 gold;k 12 -20 13 7 12 7 gold;k 10 4 19 7 10 12 tan;k 10 17 11 6 15 5 gold;k 10 30 10 7 6 5 tan;k 6.4 34 9 1.7 2.4 2.4 gold;k 10 34 9 1.7 2.4 2.4 gold;k 13.6 34 9 1.7 2.4 2.4 gold;e 0 7 26 14 12 15 gold;e 0 8 28 15 12 2 deep;e 0 8 30 14.4 12 2 gold;e 0 8 32 13.8 12 2 deep;e 0 8 34 13.2 12 2 gold;e 0 8 36 12.6 12 2 deep;e 0 6 29 14 10 2 deep;k 9 11 29 5 6 2 deep;e 0 6 30 14.84 10 2 deep;k 9.84 11 30 5 6 2 deep;e 0 6 31 15.67 10 2 deep;k 10.67 11 31 5 6 2 deep;e 0 6 32 16.48 10 2 gold;k 11.48 11 32 5 6 2 gold;e 0 6 33 17.26 10 2 gold;k 12.26 11 33 5 6 2 gold;e 0 6 34 18.01 10 2 deep;k 13.01 11 34 5 6 2 deep;e 0 6 35 18.71 10 2 deep;k 13.71 11 35 5 6 2 deep;e 0 6 36 19.36 10 2 deep;k 14.36 11 36 5 6 2 deep;e 0 6 37 19.96 10 2 gold;k 14.96 11 37 5 6 2 gold;e 0 6 38 20.48 10 2 gold;k 15.48 11 38 5 6 2 gold;e 0 6 39 20.94 10 2 deep;k 15.94 11 39 5 6 2 deep;e 0 6 40 21.32 10 2 deep;k 16.32 11 40 5 6 2 deep;e 0 6 41 21.62 10 2 deep;k 16.62 11 41 5 6 2 deep;e 0 6 42 21.83 10 2 gold;k 16.83 11 42 5 6 2 gold;e 0 6 43 21.96 10 2 gold;k 16.96 11 43 5 6 2 gold;e 0 6 44 22 10 2 deep;k 17 11 44 5 6 2 deep;e 0 6 45 21.95 10 2 deep;k 16.95 11 45 5 6 2 deep;e 0 6 46 21.82 10 2 deep;k 16.82 11 46 5 6 2 deep;e 0 6 47 21.6 10 2 gold;k 16.6 11 47 5 6 2 gold;e 0 6 48 21.29 10 2 gold;k 16.29 11 48 5 6 2 gold;e 0 6 49 20.91 10 2 deep;k 15.91 11 49 5 6 2 deep;e 0 6 50 20.44 10 2 deep;k 15.44 11 50 5 6 2 deep;e 0 6 51 19.91 10 2 deep;k 14.91 11 51 5 6 2 deep;e 0 6 52 19.31 10 2 gold;k 14.31 11 52 5 6 2 gold;e 0 6 53 18.66 10 2 gold;k 13.66 11 53 5 6 2 gold;e 0 6 54 17.95 10 2 deep;k 12.95 11 54 5 6 2 deep;e 0 6 55 17.2 10 2 deep;k 12.2 11 55 5 6 2 deep;e 0 6 56 16.41 10 2 deep;k 11.41 11 56 5 6 2 deep;e 0 6 57 15.6 10 2 gold;k 10.6 11 57 5 6 2 gold;e 0 6 58 14.77 10 2 gold;k 9.77 11 58 5 6 2 gold;e 0 6 59 13.93 10 2 deep;k 8.93 11 59 5 6 2 deep;e 0 7 59 15 11 4 gold;e 0 15 46 12 10 12 tan;k 8 16 55 3 3 4 tea;e 0 23 43 8 7 5 tan;e 0 28 42 7 4 4 apr;k 3 31 44 1.3 1 1 wood;l -3 31 41 3 31 41 1 wood;b 0 19 56 14 2 2 1 sun;e 0 22 58 3 3 5 sea;f 0 49 5 grin","type":["D","S"],"voxelBounds":{"radius":48,"height":82}},
  {"id":219,"key":219,"style":"spiral","recipe":"e -2 1 3 3 5 3 pink;l -2 1 5 0 0 31 2.3 apr;l -4 3 5 0 3 8 1 pink;l 0 3 8 -4 3 11 1 pink;l -4 3 11 0 3 14 1 pink;l 0 3 14 -4 3 17 1 pink;l 3 0 31 17 -3 19 2.4 apr;l 17 -3 19 27 -5 33 2.4 apr;l 27 -5 33 33 -6 37 2.7 pink;e 0 0 37 10 9 13 deep;e 0 4 40 9 7 10 pink;e 0 7 36 2.8 2.8 2 pink;e 0 8 35.77 2.8 2.8 2 pink;e 0 9 35.5 2.8 2.8 2 pink;e 0 10 35.21 2.8 2.8 2 pink;e 0 11 34.9 2.8 2.8 2 pink;e 0 12 34.55 2.8 2.8 2 pink;e 0 13 34.18 2.8 2.8 2 pink;e 0 14 33.77 2.8 2.8 2 pink;e 0 15 33.34 2.8 2.8 2 pink;e 0 16 32.89 2.8 2.8 2 pink;e 0 17 32.4 2.8 2.8 2 pink;e 0 18 31.89 2.8 2.8 2 pink;e 0 19 31.34 2.8 2.8 2 pink;e 0 20 30.77 2.8 2.8 2 pink;e 0 21 30.18 2.8 2.8 2 pink;e 0 22 29.55 2.8 2.8 2 pink;e 0 22 30 2.6 2.6 1.5 iv;e 1.37 6.87 35.38 2.8 2.8 2 gum;e 1.56 7.85 35.15 2.8 2.8 2 gum;e 1.76 8.83 34.89 2.8 2.8 2 gum;e 1.95 9.81 34.6 2.8 2.8 2 gum;e 2.15 10.79 34.28 2.8 2.8 2 gum;e 2.34 11.77 33.93 2.8 2.8 2 gum;e 2.54 12.75 33.56 2.8 2.8 2 gum;e 2.73 13.73 33.16 2.8 2.8 2 gum;e 2.93 14.71 32.73 2.8 2.8 2 gum;e 3.12 15.69 32.27 2.8 2.8 2 gum;e 3.32 16.67 31.78 2.8 2.8 2 gum;e 3.51 17.65 31.27 2.8 2.8 2 gum;e 3.71 18.63 30.73 2.8 2.8 2 gum;e 3.9 19.62 30.16 2.8 2.8 2 gum;e 4.1 20.6 29.56 2.8 2.8 2 gum;e 4.29 21.58 28.93 2.8 2.8 2 gum;e 4.29 21.58 29.38 2.6 2.6 1.5 iv;e 2.68 6.47 34.29 2.8 2.8 2 pink;e 3.06 7.39 34.06 2.8 2.8 2 pink;e 3.44 8.31 33.8 2.8 2.8 2 pink;e 3.83 9.24 33.51 2.8 2.8 2 pink;e 4.21 10.16 33.19 2.8 2.8 2 pink;e 4.59 11.09 32.84 2.8 2.8 2 pink;e 4.97 12.01 32.47 2.8 2.8 2 pink;e 5.36 12.93 32.07 2.8 2.8 2 pink;e 5.74 13.86 31.64 2.8 2.8 2 pink;e 6.12 14.78 31.18 2.8 2.8 2 pink;e 6.51 15.71 30.69 2.8 2.8 2 pink;e 6.89 16.63 30.18 2.8 2.8 2 pink;e 7.27 17.55 29.64 2.8 2.8 2 pink;e 7.65 18.48 29.07 2.8 2.8 2 pink;e 8.04 19.4 28.47 2.8 2.8 2 pink;e 8.42 20.33 27.84 2.8 2.8 2 pink;e 8.42 20.33 28.29 2.6 2.6 1.5 iv;e 3.89 5.82 34.08 2.8 2.8 2 gum;e 4.44 6.65 33.84 2.8 2.8 2 gum;e 5 7.48 33.58 2.8 2.8 2 gum;e 5.56 8.31 33.29 2.8 2.8 2 gum;e 6.11 9.15 32.97 2.8 2.8 2 gum;e 6.67 9.98 32.63 2.8 2.8 2 gum;e 7.22 10.81 32.25 2.8 2.8 2 gum;e 7.78 11.64 31.85 2.8 2.8 2 gum;e 8.33 12.47 31.42 2.8 2.8 2 gum;e 8.89 13.3 30.96 2.8 2.8 2 gum;e 9.44 14.13 30.48 2.8 2.8 2 gum;e 10 14.97 29.96 2.8 2.8 2 gum;e 10.56 15.8 29.42 2.8 2.8 2 gum;e 11.11 16.63 28.85 2.8 2.8 2 gum;e 11.67 17.46 28.25 2.8 2.8 2 gum;e 12.22 18.29 27.63 2.8 2.8 2 gum;e 12.22 18.29 28.08 2.6 2.6 1.5 iv;e 4.95 4.95 35 2.8 2.8 2 pink;e 5.66 5.66 34.77 2.8 2.8 2 pink;e 6.36 6.36 34.5 2.8 2.8 2 pink;e 7.07 7.07 34.21 2.8 2.8 2 pink;e 7.78 7.78 33.9 2.8 2.8 2 pink;e 8.49 8.49 33.55 2.8 2.8 2 pink;e 9.19 9.19 33.18 2.8 2.8 2 pink;e 9.9 9.9 32.77 2.8 2.8 2 pink;e 10.61 10.61 32.34 2.8 2.8 2 pink;e 11.31 11.31 31.89 2.8 2.8 2 pink;e 12.02 12.02 31.4 2.8 2.8 2 pink;e 12.73 12.73 30.89 2.8 2.8 2 pink;e 13.44 13.44 30.34 2.8 2.8 2 pink;e 14.14 14.14 29.77 2.8 2.8 2 pink;e 14.85 14.85 29.18 2.8 2.8 2 pink;e 15.56 15.56 28.55 2.8 2.8 2 pink;e 15.56 15.56 29 2.6 2.6 1.5 iv;e 5.82 3.89 35.92 2.8 2.8 2 gum;e 6.65 4.44 35.69 2.8 2.8 2 gum;e 7.48 5 35.43 2.8 2.8 2 gum;e 8.31 5.56 35.14 2.8 2.8 2 gum;e 9.15 6.11 34.82 2.8 2.8 2 gum;e 9.98 6.67 34.47 2.8 2.8 2 gum;e 10.81 7.22 34.1 2.8 2.8 2 gum;e 11.64 7.78 33.7 2.8 2.8 2 gum;e 12.47 8.33 33.27 2.8 2.8 2 gum;e 13.3 8.89 32.81 2.8 2.8 2 gum;e 14.13 9.44 32.32 2.8 2.8 2 gum;e 14.97 10 31.81 2.8 2.8 2 gum;e 15.8 10.56 31.27 2.8 2.8 2 gum;e 16.63 11.11 30.7 2.8 2.8 2 gum;e 17.46 11.67 30.1 2.8 2.8 2 gum;e 18.29 12.22 29.47 2.8 2.8 2 gum;e 18.29 12.22 29.92 2.6 2.6 1.5 iv;e 6.47 2.68 35.71 2.8 2.8 2 pink;e 7.39 3.06 35.47 2.8 2.8 2 pink;e 8.31 3.44 35.21 2.8 2.8 2 pink;e 9.24 3.83 34.92 2.8 2.8 2 pink;e 10.16 4.21 34.6 2.8 2.8 2 pink;e 11.09 4.59 34.26 2.8 2.8 2 pink;e 12.01 4.97 33.88 2.8 2.8 2 pink;e 12.93 5.36 33.48 2.8 2.8 2 pink;e 13.86 5.74 33.05 2.8 2.8 2 pink;e 14.78 6.12 32.59 2.8 2.8 2 pink;e 15.71 6.51 32.11 2.8 2.8 2 pink;e 16.63 6.89 31.59 2.8 2.8 2 pink;e 17.55 7.27 31.05 2.8 2.8 2 pink;e 18.48 7.65 30.48 2.8 2.8 2 pink;e 19.4 8.04 29.88 2.8 2.8 2 pink;e 20.33 8.42 29.26 2.8 2.8 2 pink;e 20.33 8.42 29.71 2.6 2.6 1.5 iv;e 6.87 1.37 34.62 2.8 2.8 2 gum;e 7.85 1.56 34.38 2.8 2.8 2 gum;e 8.83 1.76 34.12 2.8 2.8 2 gum;e 9.81 1.95 33.83 2.8 2.8 2 gum;e 10.79 2.15 33.51 2.8 2.8 2 gum;e 11.77 2.34 33.17 2.8 2.8 2 gum;e 12.75 2.54 32.79 2.8 2.8 2 gum;e 13.73 2.73 32.39 2.8 2.8 2 gum;e 14.71 2.93 31.96 2.8 2.8 2 gum;e 15.69 3.12 31.5 2.8 2.8 2 gum;e 16.67 3.32 31.02 2.8 2.8 2 gum;e 17.65 3.51 30.5 2.8 2.8 2 gum;e 18.63 3.71 29.96 2.8 2.8 2 gum;e 19.62 3.9 29.39 2.8 2.8 2 gum;e 20.6 4.1 28.79 2.8 2.8 2 gum;e 21.58 4.29 28.17 2.8 2.8 2 gum;e 21.58 4.29 28.62 2.6 2.6 1.5 iv;e 7 0 34 2.8 2.8 2 pink;e 8 0 33.77 2.8 2.8 2 pink;e 9 0 33.5 2.8 2.8 2 pink;e 10 0 33.21 2.8 2.8 2 pink;e 11 0 32.9 2.8 2.8 2 pink;e 12 0 32.55 2.8 2.8 2 pink;e 13 0 32.18 2.8 2.8 2 pink;e 14 0 31.77 2.8 2.8 2 pink;e 15 0 31.34 2.8 2.8 2 pink;e 16 0 30.89 2.8 2.8 2 pink;e 17 0 30.4 2.8 2.8 2 pink;e 18 0 29.89 2.8 2.8 2 pink;e 19 0 29.34 2.8 2.8 2 pink;e 20 0 28.77 2.8 2.8 2 pink;e 21 0 28.18 2.8 2.8 2 pink;e 22 0 27.55 2.8 2.8 2 pink;e 22 0 28 2.6 2.6 1.5 iv;e 6.87 -1.37 34.62 2.8 2.8 2 gum;e 7.85 -1.56 34.38 2.8 2.8 2 gum;e 8.83 -1.76 34.12 2.8 2.8 2 gum;e 9.81 -1.95 33.83 2.8 2.8 2 gum;e 10.79 -2.15 33.51 2.8 2.8 2 gum;e 11.77 -2.34 33.17 2.8 2.8 2 gum;e 12.75 -2.54 32.79 2.8 2.8 2 gum;e 13.73 -2.73 32.39 2.8 2.8 2 gum;e 14.71 -2.93 31.96 2.8 2.8 2 gum;e 15.69 -3.12 31.5 2.8 2.8 2 gum;e 16.67 -3.32 31.02 2.8 2.8 2 gum;e 17.65 -3.51 30.5 2.8 2.8 2 gum;e 18.63 -3.71 29.96 2.8 2.8 2 gum;e 19.62 -3.9 29.39 2.8 2.8 2 gum;e 20.6 -4.1 28.79 2.8 2.8 2 gum;e 21.58 -4.29 28.17 2.8 2.8 2 gum;e 21.58 -4.29 28.62 2.6 2.6 1.5 iv;e 6.47 -2.68 35.71 2.8 2.8 2 pink;e 7.39 -3.06 35.47 2.8 2.8 2 pink;e 8.31 -3.44 35.21 2.8 2.8 2 pink;e 9.24 -3.83 34.92 2.8 2.8 2 pink;e 10.16 -4.21 34.6 2.8 2.8 2 pink;e 11.09 -4.59 34.26 2.8 2.8 2 pink;e 12.01 -4.97 33.88 2.8 2.8 2 pink;e 12.93 -5.36 33.48 2.8 2.8 2 pink;e 13.86 -5.74 33.05 2.8 2.8 2 pink;e 14.78 -6.12 32.59 2.8 2.8 2 pink;e 15.71 -6.51 32.11 2.8 2.8 2 pink;e 16.63 -6.89 31.59 2.8 2.8 2 pink;e 17.55 -7.27 31.05 2.8 2.8 2 pink;e 18.48 -7.65 30.48 2.8 2.8 2 pink;e 19.4 -8.04 29.88 2.8 2.8 2 pink;e 20.33 -8.42 29.26 2.8 2.8 2 pink;e 20.33 -8.42 29.71 2.6 2.6 1.5 iv;e 5.82 -3.89 35.92 2.8 2.8 2 gum;e 6.65 -4.44 35.69 2.8 2.8 2 gum;e 7.48 -5 35.43 2.8 2.8 2 gum;e 8.31 -5.56 35.14 2.8 2.8 2 gum;e 9.15 -6.11 34.82 2.8 2.8 2 gum;e 9.98 -6.67 34.47 2.8 2.8 2 gum;e 10.81 -7.22 34.1 2.8 2.8 2 gum;e 11.64 -7.78 33.7 2.8 2.8 2 gum;e 12.47 -8.33 33.27 2.8 2.8 2 gum;e 13.3 -8.89 32.81 2.8 2.8 2 gum;e 14.13 -9.44 32.32 2.8 2.8 2 gum;e 14.97 -10 31.81 2.8 2.8 2 gum;e 15.8 -10.56 31.27 2.8 2.8 2 gum;e 16.63 -11.11 30.7 2.8 2.8 2 gum;e 17.46 -11.67 30.1 2.8 2.8 2 gum;e 18.29 -12.22 29.47 2.8 2.8 2 gum;e 18.29 -12.22 29.92 2.6 2.6 1.5 iv;e 4.95 -4.95 35 2.8 2.8 2 pink;e 5.66 -5.66 34.77 2.8 2.8 2 pink;e 6.36 -6.36 34.5 2.8 2.8 2 pink;e 7.07 -7.07 34.21 2.8 2.8 2 pink;e 7.78 -7.78 33.9 2.8 2.8 2 pink;e 8.49 -8.49 33.55 2.8 2.8 2 pink;e 9.19 -9.19 33.18 2.8 2.8 2 pink;e 9.9 -9.9 32.77 2.8 2.8 2 pink;e 10.61 -10.61 32.34 2.8 2.8 2 pink;e 11.31 -11.31 31.89 2.8 2.8 2 pink;e 12.02 -12.02 31.4 2.8 2.8 2 pink;e 12.73 -12.73 30.89 2.8 2.8 2 pink;e 13.44 -13.44 30.34 2.8 2.8 2 pink;e 14.14 -14.14 29.77 2.8 2.8 2 pink;e 14.85 -14.85 29.18 2.8 2.8 2 pink;e 15.56 -15.56 28.55 2.8 2.8 2 pink;e 15.56 -15.56 29 2.6 2.6 1.5 iv;e 3.89 -5.82 34.08 2.8 2.8 2 gum;e 4.44 -6.65 33.84 2.8 2.8 2 gum;e 5 -7.48 33.58 2.8 2.8 2 gum;e 5.56 -8.31 33.29 2.8 2.8 2 gum;e 6.11 -9.15 32.97 2.8 2.8 2 gum;e 6.67 -9.98 32.63 2.8 2.8 2 gum;e 7.22 -10.81 32.25 2.8 2.8 2 gum;e 7.78 -11.64 31.85 2.8 2.8 2 gum;e 8.33 -12.47 31.42 2.8 2.8 2 gum;e 8.89 -13.3 30.96 2.8 2.8 2 gum;e 9.44 -14.13 30.48 2.8 2.8 2 gum;e 10 -14.97 29.96 2.8 2.8 2 gum;e 10.56 -15.8 29.42 2.8 2.8 2 gum;e 11.11 -16.63 28.85 2.8 2.8 2 gum;e 11.67 -17.46 28.25 2.8 2.8 2 gum;e 12.22 -18.29 27.63 2.8 2.8 2 gum;e 12.22 -18.29 28.08 2.6 2.6 1.5 iv;e 2.68 -6.47 34.29 2.8 2.8 2 pink;e 3.06 -7.39 34.06 2.8 2.8 2 pink;e 3.44 -8.31 33.8 2.8 2.8 2 pink;e 3.83 -9.24 33.51 2.8 2.8 2 pink;e 4.21 -10.16 33.19 2.8 2.8 2 pink;e 4.59 -11.09 32.84 2.8 2.8 2 pink;e 4.97 -12.01 32.47 2.8 2.8 2 pink;e 5.36 -12.93 32.07 2.8 2.8 2 pink;e 5.74 -13.86 31.64 2.8 2.8 2 pink;e 6.12 -14.78 31.18 2.8 2.8 2 pink;e 6.51 -15.71 30.69 2.8 2.8 2 pink;e 6.89 -16.63 30.18 2.8 2.8 2 pink;e 7.27 -17.55 29.64 2.8 2.8 2 pink;e 7.65 -18.48 29.07 2.8 2.8 2 pink;e 8.04 -19.4 28.47 2.8 2.8 2 pink;e 8.42 -20.33 27.84 2.8 2.8 2 pink;e 8.42 -20.33 28.29 2.6 2.6 1.5 iv;e 1.37 -6.87 35.38 2.8 2.8 2 gum;e 1.56 -7.85 35.15 2.8 2.8 2 gum;e 1.76 -8.83 34.89 2.8 2.8 2 gum;e 1.95 -9.81 34.6 2.8 2.8 2 gum;e 2.15 -10.79 34.28 2.8 2.8 2 gum;e 2.34 -11.77 33.93 2.8 2.8 2 gum;e 2.54 -12.75 33.56 2.8 2.8 2 gum;e 2.73 -13.73 33.16 2.8 2.8 2 gum;e 2.93 -14.71 32.73 2.8 2.8 2 gum;e 3.12 -15.69 32.27 2.8 2.8 2 gum;e 3.32 -16.67 31.78 2.8 2.8 2 gum;e 3.51 -17.65 31.27 2.8 2.8 2 gum;e 3.71 -18.63 30.73 2.8 2.8 2 gum;e 3.9 -19.62 30.16 2.8 2.8 2 gum;e 4.1 -20.6 29.56 2.8 2.8 2 gum;e 4.29 -21.58 28.93 2.8 2.8 2 gum;e 4.29 -21.58 29.38 2.6 2.6 1.5 iv;e 0 -7 36 2.8 2.8 2 pink;e 0 -8 35.77 2.8 2.8 2 pink;e 0 -9 35.5 2.8 2.8 2 pink;e 0 -10 35.21 2.8 2.8 2 pink;e 0 -11 34.9 2.8 2.8 2 pink;e 0 -12 34.55 2.8 2.8 2 pink;e 0 -13 34.18 2.8 2.8 2 pink;e 0 -14 33.77 2.8 2.8 2 pink;e 0 -15 33.34 2.8 2.8 2 pink;e 0 -16 32.89 2.8 2.8 2 pink;e 0 -17 32.4 2.8 2.8 2 pink;e 0 -18 31.89 2.8 2.8 2 pink;e 0 -19 31.34 2.8 2.8 2 pink;e 0 -20 30.77 2.8 2.8 2 pink;e 0 -21 30.18 2.8 2.8 2 pink;e 0 -22 29.55 2.8 2.8 2 pink;e 0 -22 30 2.6 2.6 1.5 iv;e -1.37 -6.87 35.38 2.8 2.8 2 gum;e -1.56 -7.85 35.15 2.8 2.8 2 gum;e -1.76 -8.83 34.89 2.8 2.8 2 gum;e -1.95 -9.81 34.6 2.8 2.8 2 gum;e -2.15 -10.79 34.28 2.8 2.8 2 gum;e -2.34 -11.77 33.93 2.8 2.8 2 gum;e -2.54 -12.75 33.56 2.8 2.8 2 gum;e -2.73 -13.73 33.16 2.8 2.8 2 gum;e -2.93 -14.71 32.73 2.8 2.8 2 gum;e -3.12 -15.69 32.27 2.8 2.8 2 gum;e -3.32 -16.67 31.78 2.8 2.8 2 gum;e -3.51 -17.65 31.27 2.8 2.8 2 gum;e -3.71 -18.63 30.73 2.8 2.8 2 gum;e -3.9 -19.62 30.16 2.8 2.8 2 gum;e -4.1 -20.6 29.56 2.8 2.8 2 gum;e -4.29 -21.58 28.93 2.8 2.8 2 gum;e -4.29 -21.58 29.38 2.6 2.6 1.5 iv;e -2.68 -6.47 34.29 2.8 2.8 2 pink;e -3.06 -7.39 34.06 2.8 2.8 2 pink;e -3.44 -8.31 33.8 2.8 2.8 2 pink;e -3.83 -9.24 33.51 2.8 2.8 2 pink;e -4.21 -10.16 33.19 2.8 2.8 2 pink;e -4.59 -11.09 32.84 2.8 2.8 2 pink;e -4.97 -12.01 32.47 2.8 2.8 2 pink;e -5.36 -12.93 32.07 2.8 2.8 2 pink;e -5.74 -13.86 31.64 2.8 2.8 2 pink;e -6.12 -14.78 31.18 2.8 2.8 2 pink;e -6.51 -15.71 30.69 2.8 2.8 2 pink;e -6.89 -16.63 30.18 2.8 2.8 2 pink;e -7.27 -17.55 29.64 2.8 2.8 2 pink;e -7.65 -18.48 29.07 2.8 2.8 2 pink;e -8.04 -19.4 28.47 2.8 2.8 2 pink;e -8.42 -20.33 27.84 2.8 2.8 2 pink;e -8.42 -20.33 28.29 2.6 2.6 1.5 iv;e -3.89 -5.82 34.08 2.8 2.8 2 gum;e -4.44 -6.65 33.84 2.8 2.8 2 gum;e -5 -7.48 33.58 2.8 2.8 2 gum;e -5.56 -8.31 33.29 2.8 2.8 2 gum;e -6.11 -9.15 32.97 2.8 2.8 2 gum;e -6.67 -9.98 32.63 2.8 2.8 2 gum;e -7.22 -10.81 32.25 2.8 2.8 2 gum;e -7.78 -11.64 31.85 2.8 2.8 2 gum;e -8.33 -12.47 31.42 2.8 2.8 2 gum;e -8.89 -13.3 30.96 2.8 2.8 2 gum;e -9.44 -14.13 30.48 2.8 2.8 2 gum;e -10 -14.97 29.96 2.8 2.8 2 gum;e -10.56 -15.8 29.42 2.8 2.8 2 gum;e -11.11 -16.63 28.85 2.8 2.8 2 gum;e -11.67 -17.46 28.25 2.8 2.8 2 gum;e -12.22 -18.29 27.63 2.8 2.8 2 gum;e -12.22 -18.29 28.08 2.6 2.6 1.5 iv;e -4.95 -4.95 35 2.8 2.8 2 pink;e -5.66 -5.66 34.77 2.8 2.8 2 pink;e -6.36 -6.36 34.5 2.8 2.8 2 pink;e -7.07 -7.07 34.21 2.8 2.8 2 pink;e -7.78 -7.78 33.9 2.8 2.8 2 pink;e -8.49 -8.49 33.55 2.8 2.8 2 pink;e -9.19 -9.19 33.18 2.8 2.8 2 pink;e -9.9 -9.9 32.77 2.8 2.8 2 pink;e -10.61 -10.61 32.34 2.8 2.8 2 pink;e -11.31 -11.31 31.89 2.8 2.8 2 pink;e -12.02 -12.02 31.4 2.8 2.8 2 pink;e -12.73 -12.73 30.89 2.8 2.8 2 pink;e -13.44 -13.44 30.34 2.8 2.8 2 pink;e -14.14 -14.14 29.77 2.8 2.8 2 pink;e -14.85 -14.85 29.18 2.8 2.8 2 pink;e -15.56 -15.56 28.55 2.8 2.8 2 pink;e -15.56 -15.56 29 2.6 2.6 1.5 iv;e -5.82 -3.89 35.92 2.8 2.8 2 gum;e -6.65 -4.44 35.69 2.8 2.8 2 gum;e -7.48 -5 35.43 2.8 2.8 2 gum;e -8.31 -5.56 35.14 2.8 2.8 2 gum;e -9.15 -6.11 34.82 2.8 2.8 2 gum;e -9.98 -6.67 34.47 2.8 2.8 2 gum;e -10.81 -7.22 34.1 2.8 2.8 2 gum;e -11.64 -7.78 33.7 2.8 2.8 2 gum;e -12.47 -8.33 33.27 2.8 2.8 2 gum;e -13.3 -8.89 32.81 2.8 2.8 2 gum;e -14.13 -9.44 32.32 2.8 2.8 2 gum;e -14.97 -10 31.81 2.8 2.8 2 gum;e -15.8 -10.56 31.27 2.8 2.8 2 gum;e -16.63 -11.11 30.7 2.8 2.8 2 gum;e -17.46 -11.67 30.1 2.8 2.8 2 gum;e -18.29 -12.22 29.47 2.8 2.8 2 gum;e -18.29 -12.22 29.92 2.6 2.6 1.5 iv;e -6.47 -2.68 35.71 2.8 2.8 2 pink;e -7.39 -3.06 35.47 2.8 2.8 2 pink;e -8.31 -3.44 35.21 2.8 2.8 2 pink;e -9.24 -3.83 34.92 2.8 2.8 2 pink;e -10.16 -4.21 34.6 2.8 2.8 2 pink;e -11.09 -4.59 34.26 2.8 2.8 2 pink;e -12.01 -4.97 33.88 2.8 2.8 2 pink;e -12.93 -5.36 33.48 2.8 2.8 2 pink;e -13.86 -5.74 33.05 2.8 2.8 2 pink;e -14.78 -6.12 32.59 2.8 2.8 2 pink;e -15.71 -6.51 32.11 2.8 2.8 2 pink;e -16.63 -6.89 31.59 2.8 2.8 2 pink;e -17.55 -7.27 31.05 2.8 2.8 2 pink;e -18.48 -7.65 30.48 2.8 2.8 2 pink;e -19.4 -8.04 29.88 2.8 2.8 2 pink;e -20.33 -8.42 29.26 2.8 2.8 2 pink;e -20.33 -8.42 29.71 2.6 2.6 1.5 iv;e -6.87 -1.37 34.62 2.8 2.8 2 gum;e -7.85 -1.56 34.38 2.8 2.8 2 gum;e -8.83 -1.76 34.12 2.8 2.8 2 gum;e -9.81 -1.95 33.83 2.8 2.8 2 gum;e -10.79 -2.15 33.51 2.8 2.8 2 gum;e -11.77 -2.34 33.17 2.8 2.8 2 gum;e -12.75 -2.54 32.79 2.8 2.8 2 gum;e -13.73 -2.73 32.39 2.8 2.8 2 gum;e -14.71 -2.93 31.96 2.8 2.8 2 gum;e -15.69 -3.12 31.5 2.8 2.8 2 gum;e -16.67 -3.32 31.02 2.8 2.8 2 gum;e -17.65 -3.51 30.5 2.8 2.8 2 gum;e -18.63 -3.71 29.96 2.8 2.8 2 gum;e -19.62 -3.9 29.39 2.8 2.8 2 gum;e -20.6 -4.1 28.79 2.8 2.8 2 gum;e -21.58 -4.29 28.17 2.8 2.8 2 gum;e -21.58 -4.29 28.62 2.6 2.6 1.5 iv;e -7 0 34 2.8 2.8 2 pink;e -8 0 33.77 2.8 2.8 2 pink;e -9 0 33.5 2.8 2.8 2 pink;e -10 0 33.21 2.8 2.8 2 pink;e -11 0 32.9 2.8 2.8 2 pink;e -12 0 32.55 2.8 2.8 2 pink;e -13 0 32.18 2.8 2.8 2 pink;e -14 0 31.77 2.8 2.8 2 pink;e -15 0 31.34 2.8 2.8 2 pink;e -16 0 30.89 2.8 2.8 2 pink;e -17 0 30.4 2.8 2.8 2 pink;e -18 0 29.89 2.8 2.8 2 pink;e -19 0 29.34 2.8 2.8 2 pink;e -20 0 28.77 2.8 2.8 2 pink;e -21 0 28.18 2.8 2.8 2 pink;e -22 0 27.55 2.8 2.8 2 pink;e -22 0 28 2.6 2.6 1.5 iv;e -6.87 1.37 34.62 2.8 2.8 2 gum;e -7.85 1.56 34.38 2.8 2.8 2 gum;e -8.83 1.76 34.12 2.8 2.8 2 gum;e -9.81 1.95 33.83 2.8 2.8 2 gum;e -10.79 2.15 33.51 2.8 2.8 2 gum;e -11.77 2.34 33.17 2.8 2.8 2 gum;e -12.75 2.54 32.79 2.8 2.8 2 gum;e -13.73 2.73 32.39 2.8 2.8 2 gum;e -14.71 2.93 31.96 2.8 2.8 2 gum;e -15.69 3.12 31.5 2.8 2.8 2 gum;e -16.67 3.32 31.02 2.8 2.8 2 gum;e -17.65 3.51 30.5 2.8 2.8 2 gum;e -18.63 3.71 29.96 2.8 2.8 2 gum;e -19.62 3.9 29.39 2.8 2.8 2 gum;e -20.6 4.1 28.79 2.8 2.8 2 gum;e -21.58 4.29 28.17 2.8 2.8 2 gum;e -21.58 4.29 28.62 2.6 2.6 1.5 iv;e -6.47 2.68 35.71 2.8 2.8 2 pink;e -7.39 3.06 35.47 2.8 2.8 2 pink;e -8.31 3.44 35.21 2.8 2.8 2 pink;e -9.24 3.83 34.92 2.8 2.8 2 pink;e -10.16 4.21 34.6 2.8 2.8 2 pink;e -11.09 4.59 34.26 2.8 2.8 2 pink;e -12.01 4.97 33.88 2.8 2.8 2 pink;e -12.93 5.36 33.48 2.8 2.8 2 pink;e -13.86 5.74 33.05 2.8 2.8 2 pink;e -14.78 6.12 32.59 2.8 2.8 2 pink;e -15.71 6.51 32.11 2.8 2.8 2 pink;e -16.63 6.89 31.59 2.8 2.8 2 pink;e -17.55 7.27 31.05 2.8 2.8 2 pink;e -18.48 7.65 30.48 2.8 2.8 2 pink;e -19.4 8.04 29.88 2.8 2.8 2 pink;e -20.33 8.42 29.26 2.8 2.8 2 pink;e -20.33 8.42 29.71 2.6 2.6 1.5 iv;e -5.82 3.89 35.92 2.8 2.8 2 gum;e -6.65 4.44 35.69 2.8 2.8 2 gum;e -7.48 5 35.43 2.8 2.8 2 gum;e -8.31 5.56 35.14 2.8 2.8 2 gum;e -9.15 6.11 34.82 2.8 2.8 2 gum;e -9.98 6.67 34.47 2.8 2.8 2 gum;e -10.81 7.22 34.1 2.8 2.8 2 gum;e -11.64 7.78 33.7 2.8 2.8 2 gum;e -12.47 8.33 33.27 2.8 2.8 2 gum;e -13.3 8.89 32.81 2.8 2.8 2 gum;e -14.13 9.44 32.32 2.8 2.8 2 gum;e -14.97 10 31.81 2.8 2.8 2 gum;e -15.8 10.56 31.27 2.8 2.8 2 gum;e -16.63 11.11 30.7 2.8 2.8 2 gum;e -17.46 11.67 30.1 2.8 2.8 2 gum;e -18.29 12.22 29.47 2.8 2.8 2 gum;e -18.29 12.22 29.92 2.6 2.6 1.5 iv;e -4.95 4.95 35 2.8 2.8 2 pink;e -5.66 5.66 34.77 2.8 2.8 2 pink;e -6.36 6.36 34.5 2.8 2.8 2 pink;e -7.07 7.07 34.21 2.8 2.8 2 pink;e -7.78 7.78 33.9 2.8 2.8 2 pink;e -8.49 8.49 33.55 2.8 2.8 2 pink;e -9.19 9.19 33.18 2.8 2.8 2 pink;e -9.9 9.9 32.77 2.8 2.8 2 pink;e -10.61 10.61 32.34 2.8 2.8 2 pink;e -11.31 11.31 31.89 2.8 2.8 2 pink;e -12.02 12.02 31.4 2.8 2.8 2 pink;e -12.73 12.73 30.89 2.8 2.8 2 pink;e -13.44 13.44 30.34 2.8 2.8 2 pink;e -14.14 14.14 29.77 2.8 2.8 2 pink;e -14.85 14.85 29.18 2.8 2.8 2 pink;e -15.56 15.56 28.55 2.8 2.8 2 pink;e -15.56 15.56 29 2.6 2.6 1.5 iv;e -3.89 5.82 34.08 2.8 2.8 2 gum;e -4.44 6.65 33.84 2.8 2.8 2 gum;e -5 7.48 33.58 2.8 2.8 2 gum;e -5.56 8.31 33.29 2.8 2.8 2 gum;e -6.11 9.15 32.97 2.8 2.8 2 gum;e -6.67 9.98 32.63 2.8 2.8 2 gum;e -7.22 10.81 32.25 2.8 2.8 2 gum;e -7.78 11.64 31.85 2.8 2.8 2 gum;e -8.33 12.47 31.42 2.8 2.8 2 gum;e -8.89 13.3 30.96 2.8 2.8 2 gum;e -9.44 14.13 30.48 2.8 2.8 2 gum;e -10 14.97 29.96 2.8 2.8 2 gum;e -10.56 15.8 29.42 2.8 2.8 2 gum;e -11.11 16.63 28.85 2.8 2.8 2 gum;e -11.67 17.46 28.25 2.8 2.8 2 gum;e -12.22 18.29 27.63 2.8 2.8 2 gum;e -12.22 18.29 28.08 2.6 2.6 1.5 iv;e -2.68 6.47 34.29 2.8 2.8 2 pink;e -3.06 7.39 34.06 2.8 2.8 2 pink;e -3.44 8.31 33.8 2.8 2.8 2 pink;e -3.83 9.24 33.51 2.8 2.8 2 pink;e -4.21 10.16 33.19 2.8 2.8 2 pink;e -4.59 11.09 32.84 2.8 2.8 2 pink;e -4.97 12.01 32.47 2.8 2.8 2 pink;e -5.36 12.93 32.07 2.8 2.8 2 pink;e -5.74 13.86 31.64 2.8 2.8 2 pink;e -6.12 14.78 31.18 2.8 2.8 2 pink;e -6.51 15.71 30.69 2.8 2.8 2 pink;e -6.89 16.63 30.18 2.8 2.8 2 pink;e -7.27 17.55 29.64 2.8 2.8 2 pink;e -7.65 18.48 29.07 2.8 2.8 2 pink;e -8.04 19.4 28.47 2.8 2.8 2 pink;e -8.42 20.33 27.84 2.8 2.8 2 pink;e -8.42 20.33 28.29 2.6 2.6 1.5 iv;e -1.37 6.87 35.38 2.8 2.8 2 gum;e -1.56 7.85 35.15 2.8 2.8 2 gum;e -1.76 8.83 34.89 2.8 2.8 2 gum;e -1.95 9.81 34.6 2.8 2.8 2 gum;e -2.15 10.79 34.28 2.8 2.8 2 gum;e -2.34 11.77 33.93 2.8 2.8 2 gum;e -2.54 12.75 33.56 2.8 2.8 2 gum;e -2.73 13.73 33.16 2.8 2.8 2 gum;e -2.93 14.71 32.73 2.8 2.8 2 gum;e -3.12 15.69 32.27 2.8 2.8 2 gum;e -3.32 16.67 31.78 2.8 2.8 2 gum;e -3.51 17.65 31.27 2.8 2.8 2 gum;e -3.71 18.63 30.73 2.8 2.8 2 gum;e -3.9 19.62 30.16 2.8 2.8 2 gum;e -4.1 20.6 29.56 2.8 2.8 2 gum;e -4.29 21.58 28.93 2.8 2.8 2 gum;e -4.29 21.58 29.38 2.6 2.6 1.5 iv;l 0 3 43 -3 5 52 3 apr;l -3 5 52 -7 4 59 3 apr;l -7 0 45 -16 0 38 2.6 slate;l -16 0 38 -34 -1 32 2 iv;l -7 0 45 -16 0 39 2.6 slate;l -16 0 39 -32 -2 35.6 2 foam;l -7 0 45 -16 0 40 2.6 slate;l -16 0 40 -30 -3 39.2 2 iv;l -7 0 45 -16 0 41 2.6 slate;l -16 0 41 -28 -4 42.8 2 foam;l -7 0 45 -16 0 42 2.6 slate;l -16 0 42 -26 -5 46.4 2 iv;l 7 0 45 16 0 52 2.6 slate;l 16 0 52 34 -1 54 2 iv;l 7 0 45 16 0 53 2.6 slate;l 16 0 53 32 -2 57.6 2 foam;l 7 0 45 16 0 54 2.6 slate;l 16 0 54 30 -3 61.2 2 iv;l 7 0 45 16 0 55 2.6 slate;l 16 0 55 28 -4 64.8 2 foam;l 7 0 45 16 0 56 2.6 slate;l 16 0 56 26 -5 68.4 2 iv;e -7 5 60 9 8 8 iv;e -10 1 68 5 5 5 deep;l -16 5 67 -5 7 67 1.6 gold;e -11 7 69 2 2 3 pink;f -7 60 4 grin;e -7 13 59 4 4 2 sun","type":["N","K"],"voxelBounds":{"radius":48,"height":82}},
  {"id":220,"key":220,"style":"leaf","recipe":"t -4 0 1 32 18 16 0.89 sea;r -4 0 3 17 1.6 z gold;r -4 0 30 16 1.6 z gold;e -4 0 33 16 14 3 sea;e -4 0 35 10 9 1.5 deep;e 10 0 32 2.4 3 2.6 wood;e 9.93 0 33.96 2.4 3 2.6 wood;e 9.73 0 35.9 2.4 3 2.6 wood;e 9.4 0 37.81 2.4 3 2.6 wood;e 8.93 0 39.65 2.4 3 2.6 wood;e 8.35 0 41.43 2.4 3 2.6 wood;e 7.64 0 43.11 2.4 3 2.6 wood;e 6.82 0 44.69 2.4 3 2.6 wood;e 5.9 0 46.14 2.4 3 2.6 wood;e 4.88 0 47.46 2.4 3 2.6 wood;e 3.78 0 48.63 2.4 3 2.6 wood;e 2.6 0 49.64 2.4 3 2.6 wood;e 1.36 0 50.48 2.4 3 2.6 wood;e 0.06 0 51.14 2.4 3 2.6 wood;e -1.27 0 51.62 2.4 3 2.6 wood;e -2.63 0 51.9 2.4 3 2.6 wood;e -4 0 52 2.4 3 2.6 wood;e -5.37 0 51.9 2.4 3 2.6 wood;e -6.73 0 51.62 2.4 3 2.6 wood;e -8.06 0 51.14 2.4 3 2.6 wood;e -9.36 0 50.48 2.4 3 2.6 wood;e -10.6 0 49.64 2.4 3 2.6 wood;e -11.78 0 48.63 2.4 3 2.6 wood;e -12.88 0 47.46 2.4 3 2.6 wood;e -13.9 0 46.14 2.4 3 2.6 wood;e -14.82 0 44.69 2.4 3 2.6 wood;e -15.64 0 43.11 2.4 3 2.6 wood;e -16.35 0 41.43 2.4 3 2.6 wood;e -16.93 0 39.65 2.4 3 2.6 wood;e -17.4 0 37.81 2.4 3 2.6 wood;e -17.73 0 35.9 2.4 3 2.6 wood;e -17.93 0 33.96 2.4 3 2.6 wood;e -18 0 32 2.4 3 2.6 wood;e -18 0 30 2.4 3 2.4 sea;e -20.09 0 29.9 2.4 3 2.4 sea;e -22.14 0 29.59 2.4 3 2.4 sea;e -24.12 0 29.09 2.4 3 2.4 sea;e -26 0 28.39 2.4 3 2.4 sea;e -27.74 0 27.52 2.4 3 2.4 sea;e -29.31 0 26.49 2.4 3 2.4 sea;e -30.69 0 25.31 2.4 3 2.4 sea;e -31.86 0 24 2.4 3 2.4 sea;e -32.78 0 22.59 2.4 3 2.4 sea;e -33.45 0 21.11 2.4 3 2.4 sea;e -33.86 0 19.57 2.4 3 2.4 sea;e -34 0 18 2.4 3 2.4 sea;e -33.86 0 16.43 2.4 3 2.4 sea;e -33.45 0 14.89 2.4 3 2.4 sea;e -32.78 0 13.41 2.4 3 2.4 sea;e -31.86 0 12 2.4 3 2.4 sea;e -30.69 0 10.69 2.4 3 2.4 sea;e -29.31 0 9.51 2.4 3 2.4 sea;e -27.74 0 8.48 2.4 3 2.4 sea;e -26 0 7.61 2.4 3 2.4 sea;e -24.12 0 6.91 2.4 3 2.4 sea;e -22.14 0 6.41 2.4 3 2.4 sea;e -20.09 0 6.1 2.4 3 2.4 sea;e -18 0 6 2.4 3 2.4 sea;e 8 0 10 6 6 6 sea;e 9 0 11 5.85 5.85 5.85 sea;e 10 0 12 5.7 5.7 5.7 sea;e 11 0 13 5.55 5.55 5.55 sea;e 12 0 14 5.4 5.4 5.4 sea;e 13 0 15 5.25 5.25 5.25 sea;e 14 0 16 5.1 5.1 5.1 sea;e 15 0 17 4.95 4.95 4.95 sea;e 16 0 18 4.8 4.8 4.8 sea;e 17 0 19 4.65 4.65 4.65 sea;e 18 0 20 4.5 4.5 4.5 sea;e 19 0 21 4.35 4.35 4.35 sea;e 20 0 22 4.2 4.2 4.2 sea;e 21 0 23 4.05 4.05 4.05 sea;e 22 0 24 3.9 3.9 3.9 sea;e 23 0 25 3.75 3.75 3.75 sea;e 24 0 26 3.6 3.6 3.6 sea;e 25 0 27 3.45 3.45 3.45 sea;e 26 0 28 3.3 3.3 3.3 sea;e 27 0 29 3.15 3.15 3.15 sea;e 28 0 30 3 3 3 sea;e 29 0 31 2.85 2.85 2.85 sea;e 30 0 32 2.7 2.7 2.7 sea;e 31 0 33 2.55 2.55 2.55 sea;e 32 0 34 2.4 2.4 2.4 sea;e 33 0 35 2.25 2.25 2.25 sea;e 34 0 36 2.1 2.1 2.1 sea;e 28.56 0 41.44 2 1 2 gold;e 30.56 0 43.44 1.2 1 1.2 tan;e 29.24 0 40.76 2 4 2 gold;e 31.24 0 42.76 1.2 4 1.2 tan;e 29.92 0 40.08 2 5.39 2 gold;e 31.92 0 42.08 1.2 5.39 1.2 tan;e 30.6 0 39.4 2 6.32 2 gold;e 32.6 0 41.4 1.2 6.32 1.2 tan;e 31.28 0 38.72 2 7 2 gold;e 33.28 0 40.72 1.2 7 1.2 tan;e 31.96 0 38.04 2 7.48 2 gold;e 33.96 0 40.04 1.2 7.48 1.2 tan;e 32.64 0 37.36 2 7.81 2 gold;e 34.64 0 39.36 1.2 7.81 1.2 tan;e 33.32 0 36.68 2 8 2 gold;e 35.32 0 38.68 1.2 8 1.2 tan;e 34 0 36 2 8.06 2 gold;e 36 0 38 1.2 8.06 1.2 tan;e 34.68 0 35.32 2 8 2 gold;e 36.68 0 37.32 1.2 8 1.2 tan;e 35.36 0 34.64 2 7.81 2 gold;e 37.36 0 36.64 1.2 7.81 1.2 tan;e 36.04 0 33.96 2 7.48 2 gold;e 38.04 0 35.96 1.2 7.48 1.2 tan;e 36.72 0 33.28 2 7 2 gold;e 38.72 0 35.28 1.2 7 1.2 tan;e 37.4 0 32.6 2 6.32 2 gold;e 39.4 0 34.6 1.2 6.32 1.2 tan;e 38.08 0 31.92 2 5.39 2 gold;e 40.08 0 33.92 1.2 5.39 1.2 tan;e 38.76 0 31.24 2 4 2 gold;e 40.76 0 33.24 1.2 4 1.2 tan;e 39.44 0 30.56 2 1 2 gold;e 41.44 0 32.56 1.2 1 1.2 tan;e 33 -3 43 1 1 1 wood;e 33 0 43 1 1 1 wood;e 33 3 43 1 1 1 wood;e 35 -6 41 1 1 1 wood;e 35 -3 41 1 1 1 wood;e 35 0 41 1 1 1 wood;e 35 3 41 1 1 1 wood;e 35 6 41 1 1 1 wood;e 37 -6 39 1 1 1 wood;e 37 -3 39 1 1 1 wood;e 37 0 39 1 1 1 wood;e 37 3 39 1 1 1 wood;e 37 6 39 1 1 1 wood;e 39 -6 37 1 1 1 wood;e 39 -3 37 1 1 1 wood;e 39 0 37 1 1 1 wood;e 39 3 37 1 1 1 wood;e 39 6 37 1 1 1 wood;e 41 -3 35 1 1 1 wood;e 41 0 35 1 1 1 wood;e 41 3 35 1 1 1 wood;e -6 1 52 7 4 3 moss;e 2 1 55 6 4 3 lime;e -4 12 17 12 5 10 tan;f -4 17 5 grin","type":["G","W"],"voxelBounds":{"radius":48,"height":82}},
  {"id":221,"key":250,"style":"spiral","recipe":"a 6 -5 8 14 -8 10 1.6 wood;a 14 -8 10 17 -10 2 1.6 wood;a 6 0 8 14 0 10 1.6 wood;a 14 0 10 17 0 2 1.6 wood;a 6 5 8 14 8 10 1.6 wood;a 14 8 10 17 10 2 1.6 wood;e 0 -5 14 14 15 13 tea;e 0 10 14 11 9 10 gold;f 0 14 4 wow;l 0 15 10 0 37 5 4 steel;a 2 20 10 11 22 14 1.3 wood;a 11 22 14 14 17 20 1.3 wood;k 14 17 20 2 2 2.4 deep;e 0 -2 22 17 14 14 clay;e 0 -3 32 17 14 6 wood;e 14 -3 32 3.5 3 2.4 tea;e 12.4 2.58 32 3.5 3 2.4 tea;e 7.95 6.88 32 3.5 3 2.4 tea;e 1.69 8.91 32 3.5 3 2.4 tea;e -4.96 8.22 32 3.5 3 2.4 tea;e -10.48 4.96 32 3.5 3 2.4 tea;e -13.59 -0.13 32 3.5 3 2.4 tea;e -13.59 -5.87 32 3.5 3 2.4 tea;e -10.48 -10.96 32 3.5 3 2.4 tea;e -4.96 -14.22 32 3.5 3 2.4 tea;e 1.69 -14.91 32 3.5 3 2.4 tea;e 7.95 -12.88 32 3.5 3 2.4 tea;e 12.4 -8.58 32 3.5 3 2.4 tea;l 0 -2 34 4 0 42 2 tea;e 0 16 13 1.6 1.6 1.6 gold;e 3.37 17 10.98 1.6 1.6 1.6 gold;e 3.64 18 6.98 1.6 1.6 1.6 gold;e 0.56 19 4.5 1.6 1.6 1.6 gold;e -3.03 20 5.67 1.6 1.6 1.6 gold;e -3.84 21 9.23 1.6 1.6 1.6 gold;e -1.12 22 11.76 1.6 1.6 1.6 gold;e 2.63 23 10.76 1.6 1.6 1.6 gold;e 3.96 24 6.98 1.6 1.6 1.6 gold;e 1.65 25 3.74 1.6 1.6 1.6 gold;e -2.18 26 3.84 1.6 1.6 1.6 gold;e -4 27 7.04 1.6 1.6 1.6 gold;e -2.15 28 10.22 1.6 1.6 1.6 gold;e 1.68 29 10.29 1.6 1.6 1.6 gold;e 3.96 30 7.03 1.6 1.6 1.6 gold;e 2.6 31 3.26 1.6 1.6 1.6 gold;e -1.15 32 2.29 1.6 1.6 1.6 gold;e -3.85 33 4.84 1.6 1.6 1.6 gold;e -3 34 8.4 1.6 1.6 1.6 gold;e 0.6 35 9.53 1.6 1.6 1.6 gold;e 3.65 36 7.03 1.6 1.6 1.6 gold;e 3.35 37 3.03 1.6 1.6 1.6 gold;r 0 0 40 13 3 z steel;b 15 0 40 3 3 3 1 gold;b 12.14 8.82 40 3 3 3 1 gold;b 4.64 14.27 40 3 3 3 1 gold;b -4.64 14.27 40 3 3 3 1 gold;b -12.14 8.82 40 3 3 3 1 gold;b -15 0 40 3 3 3 1 gold;b -12.14 -8.82 40 3 3 3 1 gold;b -4.64 -14.27 40 3 3 3 1 gold;b 4.64 -14.27 40 3 3 3 1 gold;b 12.14 -8.82 40 3 3 3 1 gold;l 0 0 41 0 0 53 2.8 steel;l 0 0 53 -21 0 53 2.8 steel;l -21 0 53 -21 0 63 2.8 steel;e -21 0 62 5 5 8 red;k 18 0 24 5 6 6 gold","type":["B","M"],"voxelBounds":{"radius":48,"height":82}},
  {"id":222,"key":222,"style":"petal","recipe":"l 0 0 22 0 0 22 1.3 lime;l 0 0 22 0 0 22 1.3 sea;l -0.84 -0.25 23 0 -0.25 23 1.3 lime;l 0 -0.25 23 0.84 -0.25 23 1.3 sea;l -1.69 -0.5 24 0 -0.5 24 1.3 lime;l 0 -0.5 24 1.69 -0.5 24 1.3 sea;l -2.53 -0.75 25 0 -0.75 25 1.3 lime;l 0 -0.75 25 2.53 -0.75 25 1.3 sea;l -3.37 -1 26 0 -1 26 1.3 lime;l 0 -1 26 3.38 -1 26 1.3 sea;l -4.22 -1.25 27 0 -1.25 27 1.3 lime;l 0 -1.25 27 4.22 -1.25 27 1.3 sea;l -5.06 -1.5 28 0 -1.5 28 1.3 lime;l 0 -1.5 28 5.06 -1.5 28 1.3 sea;l -5.91 -1.75 29 0 -1.75 29 1.3 lime;l 0 -1.75 29 5.91 -1.75 29 1.3 sea;l -6.75 -2 30 0 -2 30 1.3 lime;l 0 -2 30 6.75 -2 30 1.3 sea;l -7.59 -2.25 31 0 -2.25 31 1.3 lime;l 0 -2.25 31 7.59 -2.25 31 1.3 sea;l -8.44 -2.5 32 0 -2.5 32 1.3 lime;l 0 -2.5 32 8.44 -2.5 32 1.3 sea;l -9.28 -2.75 33 0 -2.75 33 1.3 lime;l 0 -2.75 33 9.28 -2.75 33 1.3 sea;l -10.12 -3 34 0 -3 34 1.3 lime;l 0 -3 34 10.13 -3 34 1.3 sea;l -10.97 -3.25 35 0 -3.25 35 1.3 lime;l 0 -3.25 35 10.97 -3.25 35 1.3 sea;l -11.81 -3.5 36 0 -3.5 36 1.3 lime;l 0 -3.5 36 11.81 -3.5 36 1.3 sea;l -12.66 -3.75 37 0 -3.75 37 1.3 lime;l 0 -3.75 37 12.66 -3.75 37 1.3 sea;l -13.5 -4 38 0 -4 38 1.3 lime;l 0 -4 38 13.5 -4 38 1.3 sea;l -14.34 -4.25 39 0 -4.25 39 1.3 lime;l 0 -4.25 39 14.34 -4.25 39 1.3 sea;l -15.19 -4.5 40 0 -4.5 40 1.3 lime;l 0 -4.5 40 15.19 -4.5 40 1.3 sea;l -16.03 -4.75 41 0 -4.75 41 1.3 lime;l 0 -4.75 41 16.03 -4.75 41 1.3 sea;l -16.87 -5 42 0 -5 42 1.3 lime;l 0 -5 42 16.88 -5 42 1.3 sea;l -17.72 -5.25 43 0 -5.25 43 1.3 lime;l 0 -5.25 43 17.72 -5.25 43 1.3 sea;l -18.56 -5.5 44 0 -5.5 44 1.3 lime;l 0 -5.5 44 18.56 -5.5 44 1.3 sea;l -19.41 -5.75 45 0 -5.75 45 1.3 lime;l 0 -5.75 45 19.41 -5.75 45 1.3 sea;l -20.25 -6 46 0 -6 46 1.3 lime;l 0 -6 46 20.25 -6 46 1.3 sea;l -21.09 -6.25 47 0 -6.25 47 1.3 lime;l 0 -6.25 47 21.09 -6.25 47 1.3 sea;l -21.94 -6.5 48 0 -6.5 48 1.3 lime;l 0 -6.5 48 21.94 -6.5 48 1.3 sea;l -22.78 -6.75 49 0 -6.75 49 1.3 lime;l 0 -6.75 49 22.78 -6.75 49 1.3 sea;l -23.62 -7 50 0 -7 50 1.3 lime;l 0 -7 50 23.63 -7 50 1.3 sea;l -24.47 -7.25 51 0 -7.25 51 1.3 lime;l 0 -7.25 51 24.47 -7.25 51 1.3 sea;l -25.31 -7.5 52 0 -7.5 52 1.3 lime;l 0 -7.5 52 25.31 -7.5 52 1.3 sea;l -26.16 -7.75 53 0 -7.75 53 1.3 lime;l 0 -7.75 53 26.16 -7.75 53 1.3 sea;l -27 -8 54 0 -8 54 1.3 sun;l 0 -8 54 27 -8 54 1.3 moss;l -25.58 -8.25 55 0 -8.25 55 1.3 sun;l 0 -8.25 55 25.58 -8.25 55 1.3 moss;l -24.16 -8.5 56 0 -8.5 56 1.3 sun;l 0 -8.5 56 24.16 -8.5 56 1.3 moss;l -22.74 -8.75 57 0 -8.75 57 1.3 sun;l 0 -8.75 57 22.74 -8.75 57 1.3 moss;l -21.32 -9 58 0 -9 58 1.3 sun;l 0 -9 58 21.32 -9 58 1.3 moss;l -19.89 -9.25 59 0 -9.25 59 1.3 sun;l 0 -9.25 59 19.89 -9.25 59 1.3 moss;l -18.47 -9.5 60 0 -9.5 60 1.3 sun;l 0 -9.5 60 18.47 -9.5 60 1.3 moss;l -17.05 -9.75 61 0 -9.75 61 1.3 sun;l 0 -9.75 61 17.05 -9.75 61 1.3 moss;l -15.63 -10 62 0 -10 62 1.3 sun;l 0 -10 62 15.63 -10 62 1.3 moss;l -14.21 -10.25 63 0 -10.25 63 1.3 sun;l 0 -10.25 63 14.21 -10.25 63 1.3 moss;l -12.79 -10.5 64 0 -10.5 64 1.3 sun;l 0 -10.5 64 12.79 -10.5 64 1.3 moss;l -11.37 -10.75 65 0 -10.75 65 1.3 sun;l 0 -10.75 65 11.37 -10.75 65 1.3 moss;l -9.95 -11 66 0 -11 66 1.3 sun;l 0 -11 66 9.95 -11 66 1.3 moss;l -8.53 -11.25 67 0 -11.25 67 1.3 sun;l 0 -11.25 67 8.53 -11.25 67 1.3 moss;l -7.11 -11.5 68 0 -11.5 68 1.3 sun;l 0 -11.5 68 7.11 -11.5 68 1.3 moss;l -5.68 -11.75 69 0 -11.75 69 1.3 sun;l 0 -11.75 69 5.68 -11.75 69 1.3 moss;l -4.26 -12 70 0 -12 70 1.3 sun;l 0 -12 70 4.26 -12 70 1.3 moss;l -2.84 -12.25 71 0 -12.25 71 1.3 sun;l 0 -12.25 71 2.84 -12.25 71 1.3 moss;l -1.42 -12.5 72 0 -12.5 72 1.3 sun;l 0 -12.5 72 1.42 -12.5 72 1.3 moss;l 0 -12.75 73 0 -12.75 73 1.3 sun;l 0 -12.75 73 0 -12.75 73 1.3 moss;l 0 0 22 -27 -8 54 1.5 gold;l -27 -8 54 0 -13 73 1.5 gold;l 0 -9 54 -27 -9 54 1.2 tea;l 0 0 22 27 -8 54 1.5 gold;l 27 -8 54 0 -13 73 1.5 gold;l 0 -9 54 27 -9 54 1.2 tea;l 0 -1 22 0 -14 73 1.2 tea;l 0 -5 52 0 -5 69 1 iv;l 0 -5 52 0.44 -5 68.19 1 iv;l 0 -5 52 0.88 -5 67.38 1 iv;l 0 -5 52 1.32 -5 66.57 1 iv;l 0 -5 52 1.76 -5 65.76 1 iv;l 0 -5 52 2.2 -5 64.95 1 iv;l 0 -5 52 2.65 -5 64.14 1 iv;l 0 -5 52 3.09 -5 63.33 1 iv;l 0 -5 52 3.53 -5 62.52 1 iv;l 0 -5 52 3.97 -5 61.71 1 iv;l 0 -5 52 4.41 -5 60.9 1 iv;l 0 -5 52 4.85 -5 60.09 1 iv;l 0 -5 52 5.29 -5 59.28 1 iv;l 0 -5 52 5.29 -5 59.28 1 iv;l 0 -5 52 6.2 -5 59.11 1 iv;l 0 -5 52 7.1 -5 58.94 1 iv;l 0 -5 52 8.01 -5 58.77 1 iv;l 0 -5 52 8.92 -5 58.61 1 iv;l 0 -5 52 9.82 -5 58.44 1 iv;l 0 -5 52 10.73 -5 58.27 1 iv;l 0 -5 52 11.64 -5 58.1 1 iv;l 0 -5 52 12.54 -5 57.93 1 iv;l 0 -5 52 13.45 -5 57.76 1 iv;l 0 -5 52 14.35 -5 57.59 1 iv;l 0 -5 52 15.26 -5 57.42 1 iv;l 0 -5 52 16.17 -5 57.25 1 iv;l 0 -5 52 16.17 -5 57.25 1 iv;l 0 -5 52 15.53 -5 56.58 1 iv;l 0 -5 52 14.9 -5 55.91 1 iv;l 0 -5 52 14.27 -5 55.24 1 iv;l 0 -5 52 13.63 -5 54.58 1 iv;l 0 -5 52 13 -5 53.91 1 iv;l 0 -5 52 12.36 -5 53.24 1 iv;l 0 -5 52 11.73 -5 52.57 1 iv;l 0 -5 52 11.1 -5 51.9 1 iv;l 0 -5 52 10.46 -5 51.23 1 iv;l 0 -5 52 9.83 -5 50.56 1 iv;l 0 -5 52 9.19 -5 49.89 1 iv;l 0 -5 52 8.56 -5 49.22 1 iv;l 0 -5 52 8.56 -5 49.22 1 iv;l 0 -5 52 8.68 -5 48.3 1 iv;l 0 -5 52 8.8 -5 47.39 1 iv;l 0 -5 52 8.92 -5 46.48 1 iv;l 0 -5 52 9.04 -5 45.56 1 iv;l 0 -5 52 9.16 -5 44.65 1 iv;l 0 -5 52 9.28 -5 43.73 1 iv;l 0 -5 52 9.4 -5 42.82 1 iv;l 0 -5 52 9.51 -5 41.9 1 iv;l 0 -5 52 9.63 -5 40.99 1 iv;l 0 -5 52 9.75 -5 40.08 1 iv;l 0 -5 52 9.87 -5 39.16 1 iv;l 0 -5 52 9.99 -5 38.25 1 iv;l 0 -5 52 9.99 -5 38.25 1 iv;l 0 -5 52 9.16 -5 38.64 1 iv;l 0 -5 52 8.33 -5 39.04 1 iv;l 0 -5 52 7.49 -5 39.44 1 iv;l 0 -5 52 6.66 -5 39.83 1 iv;l 0 -5 52 5.83 -5 40.23 1 iv;l 0 -5 52 5 -5 40.62 1 iv;l 0 -5 52 4.16 -5 41.02 1 iv;l 0 -5 52 3.33 -5 41.42 1 iv;l 0 -5 52 2.5 -5 41.81 1 iv;l 0 -5 52 1.67 -5 42.21 1 iv;l 0 -5 52 0.83 -5 42.6 1 iv;l 0 -5 52 0 -5 43 1 iv;l 0 -5 52 0 -5 43 1 iv;l 0 -5 52 -0.83 -5 42.6 1 iv;l 0 -5 52 -1.67 -5 42.21 1 iv;l 0 -5 52 -2.5 -5 41.81 1 iv;l 0 -5 52 -3.33 -5 41.42 1 iv;l 0 -5 52 -4.16 -5 41.02 1 iv;l 0 -5 52 -5 -5 40.62 1 iv;l 0 -5 52 -5.83 -5 40.23 1 iv;l 0 -5 52 -6.66 -5 39.83 1 iv;l 0 -5 52 -7.49 -5 39.44 1 iv;l 0 -5 52 -8.33 -5 39.04 1 iv;l 0 -5 52 -9.16 -5 38.64 1 iv;l 0 -5 52 -9.99 -5 38.25 1 iv;l 0 -5 52 -9.99 -5 38.25 1 iv;l 0 -5 52 -9.87 -5 39.16 1 iv;l 0 -5 52 -9.75 -5 40.08 1 iv;l 0 -5 52 -9.63 -5 40.99 1 iv;l 0 -5 52 -9.51 -5 41.9 1 iv;l 0 -5 52 -9.4 -5 42.82 1 iv;l 0 -5 52 -9.28 -5 43.73 1 iv;l 0 -5 52 -9.16 -5 44.65 1 iv;l 0 -5 52 -9.04 -5 45.56 1 iv;l 0 -5 52 -8.92 -5 46.48 1 iv;l 0 -5 52 -8.8 -5 47.39 1 iv;l 0 -5 52 -8.68 -5 48.3 1 iv;l 0 -5 52 -8.56 -5 49.22 1 iv;l 0 -5 52 -8.56 -5 49.22 1 iv;l 0 -5 52 -9.19 -5 49.89 1 iv;l 0 -5 52 -9.83 -5 50.56 1 iv;l 0 -5 52 -10.46 -5 51.23 1 iv;l 0 -5 52 -11.1 -5 51.9 1 iv;l 0 -5 52 -11.73 -5 52.57 1 iv;l 0 -5 52 -12.36 -5 53.24 1 iv;l 0 -5 52 -13 -5 53.91 1 iv;l 0 -5 52 -13.63 -5 54.58 1 iv;l 0 -5 52 -14.27 -5 55.24 1 iv;l 0 -5 52 -14.9 -5 55.91 1 iv;l 0 -5 52 -15.53 -5 56.58 1 iv;l 0 -5 52 -16.17 -5 57.25 1 iv;l 0 -5 52 -16.17 -5 57.25 1 iv;l 0 -5 52 -15.26 -5 57.42 1 iv;l 0 -5 52 -14.35 -5 57.59 1 iv;l 0 -5 52 -13.45 -5 57.76 1 iv;l 0 -5 52 -12.54 -5 57.93 1 iv;l 0 -5 52 -11.64 -5 58.1 1 iv;l 0 -5 52 -10.73 -5 58.27 1 iv;l 0 -5 52 -9.82 -5 58.44 1 iv;l 0 -5 52 -8.92 -5 58.61 1 iv;l 0 -5 52 -8.01 -5 58.77 1 iv;l 0 -5 52 -7.1 -5 58.94 1 iv;l 0 -5 52 -6.2 -5 59.11 1 iv;l 0 -5 52 -5.29 -5 59.28 1 iv;l 0 -5 52 -5.29 -5 59.28 1 iv;l 0 -5 52 -4.85 -5 60.09 1 iv;l 0 -5 52 -4.41 -5 60.9 1 iv;l 0 -5 52 -3.97 -5 61.71 1 iv;l 0 -5 52 -3.53 -5 62.52 1 iv;l 0 -5 52 -3.09 -5 63.33 1 iv;l 0 -5 52 -2.65 -5 64.14 1 iv;l 0 -5 52 -2.2 -5 64.95 1 iv;l 0 -5 52 -1.76 -5 65.76 1 iv;l 0 -5 52 -1.32 -5 66.57 1 iv;l 0 -5 52 -0.88 -5 67.38 1 iv;l 0 -5 52 -0.44 -5 68.19 1 iv;l 0 -5 52 0 -5 69 1 iv;e 0 -2 52 10 4 9 lime;f 0 52 4 wow;e 0 1 22 1.25 1.25 1.25 iv;e 2.12 1 21.48 1.25 1.25 1.25 iv;e 4.16 1 20.96 1.25 1.25 1.25 iv;e 6.07 1 20.44 1.25 1.25 1.25 iv;e 7.77 1 19.92 1.25 1.25 1.25 iv;e 9.23 1 19.4 1.25 1.25 1.25 iv;l 9.23 1 19.4 5.23 1 17.4 2 gold;l 9.23 1 19.4 13.23 1 21.4 2 gold;e 10.39 1 18.88 1.25 1.25 1.25 iv;e 11.25 1 18.36 1.25 1.25 1.25 iv;e 11.78 1 17.84 1.25 1.25 1.25 iv;e 12.02 1 17.32 1.25 1.25 1.25 iv;e 11.97 1 16.8 1.25 1.25 1.25 iv;e 11.7 1 16.28 1.25 1.25 1.25 iv;e 11.23 1 15.76 1.25 1.25 1.25 iv;e 10.66 1 15.24 1.25 1.25 1.25 iv;e 10.03 1 14.72 1.25 1.25 1.25 iv;e 9.43 1 14.2 1.25 1.25 1.25 iv;e 8.92 1 13.68 1.25 1.25 1.25 iv;l 8.92 1 13.68 4.92 1 11.68 2 red;l 8.92 1 13.68 12.92 1 15.68 2 red;e 8.58 1 13.16 1.25 1.25 1.25 iv;e 8.46 1 12.64 1.25 1.25 1.25 iv;e 8.6 1 12.12 1.25 1.25 1.25 iv;e 9.04 1 11.6 1.25 1.25 1.25 iv;e 9.79 1 11.08 1.25 1.25 1.25 iv;e 10.86 1 10.56 1.25 1.25 1.25 iv;e 12.22 1 10.04 1.25 1.25 1.25 iv;e 13.85 1 9.52 1.25 1.25 1.25 iv;e 15.7 1 9 1.25 1.25 1.25 iv;e 17.71 1 8.48 1.25 1.25 1.25 iv;e 19.81 1 7.96 1.25 1.25 1.25 iv;l 19.81 1 7.96 15.81 1 5.96 2 gold;l 19.81 1 7.96 23.81 1 9.96 2 gold;e 21.94 1 7.44 1.25 1.25 1.25 iv;e 24.01 1 6.92 1.25 1.25 1.25 iv;e 25.97 1 6.4 1.25 1.25 1.25 iv;e 27.75 1 5.88 1.25 1.25 1.25 iv;e 29.28 1 5.36 1.25 1.25 1.25 iv;e 30.54 1 4.84 1.25 1.25 1.25 iv;e 31.5 1 4.32 1.25 1.25 1.25 iv;e 32.14 1 3.8 1.25 1.25 1.25 iv","type":["G","V"],"voxelBounds":{"radius":48,"height":82}},
  {"id":223,"key":273,"style":"mist","recipe":"b 0 0 15 17 10 14 4 wood;b -2 9 15 13 3 11 3 slate;b -2 12 7 11 1 1 1 steel;b -2 12 10 11 1 1 1 ash;b -2 12 13 11 1 1 1 steel;b -2 12 16 11 1 1 1 ash;b -2 12 19 11 1 1 1 steel;b -2 12 22 11 1 1 1 ash;e 13 10 12 2.5 2 2.5 gold;e 13 10 21 2.5 2 2.5 gold;a 0 0 28 12 0 40 1.5 deep;e 0 13 18 10 6 9 foam;k 15 13 12 4 5 4 ice;f 0 18 4 wow;k 20 -1 22 7 7 20 plum;t -20 -1 40 16 11 1 1 deep;t 20 -1 40 16 11 1 1 deep;k 20 6 16 4 2 5 sun;k 20 8 16 1 1 5 wood;k 20 8 16 4 1 1 wood;k 20 6 32 4 2 5 sun;k 20 8 32 1 1 5 wood;k 20 8 32 4 1 1 wood;k 20 0 40 9 9 2 slate;k 20 -1 56 2 2 3 gold;e 0 -2 34 13 5 8 plum;e 0 3 35 5 2 5 gold;a 9 10 17 21 12 24 3.7 foam;k 23 12 27 5 4 6 ice;k 20 12 32 1.4 2 3 foam;k 23 12 32 1.4 2 3 foam;k 26 12 32 1.4 2 3 foam;t 0 -6 33 24 17 1 0.7 plum;v 0 -4 55 4 3 7 gold;a 25 -3 31 32 -4 26 2 wood;k 32 -4 24 5 5 7 sun","type":["E","H"],"voxelBounds":{"radius":48,"height":82}},
  {"id":224,"key":229,"style":"spiral","recipe":"e 0 0 30 24 24 10 slate;e 0 0 36 35 35 6 steel;r 0 0 36 34 2.5 z red;e 0 0 40 26 26 6 sea;e 0 0 44 17 17 15 sky;e -7 11 52 4 2 3 ice;r 0 0 43 17 1.8 z gold;e 0 34 36 2.5 2.5 2.5 iv;e 13.01 31.41 36 2.5 2.5 2.5 sun;e 24.04 24.04 36 2.5 2.5 2.5 iv;e 31.41 13.01 36 2.5 2.5 2.5 sun;e 34 0 36 2.5 2.5 2.5 iv;e 31.41 -13.01 36 2.5 2.5 2.5 sun;e 24.04 -24.04 36 2.5 2.5 2.5 iv;e 13.01 -31.41 36 2.5 2.5 2.5 sun;e 0 -34 36 2.5 2.5 2.5 iv;e -13.01 -31.41 36 2.5 2.5 2.5 sun;e -24.04 -24.04 36 2.5 2.5 2.5 iv;e -31.41 -13.01 36 2.5 2.5 2.5 sun;e -34 0 36 2.5 2.5 2.5 iv;e -31.41 13.01 36 2.5 2.5 2.5 sun;e -24.04 24.04 36 2.5 2.5 2.5 iv;e -13.01 31.41 36 2.5 2.5 2.5 sun;r 0 0 23 13 1.2 z gold;r 0 0 17 11 1.2 z ice;r 0 0 11 14 1.2 z ice;r 0 0 5 18 1.2 z ice;e 0 11 48 11 6 9 red;f 0 48 5 grin","type":["N","V"],"voxelBounds":{"radius":48,"height":82}},
  {"id":225,"key":279,"style":"petal","recipe":"e 0 -5 13 10 13 11 gold;e 0 4 20 11 9 10 lil;f 0 20 4 doze;a 4 3 27 8 5 34 1.5 plum;k 15 -7 18 10 6 12 ice;r 0 -10 24 26 2 y sun;l 25 -10 24 0 -10 49 1.3 iv;l 17.68 -10 41.68 -17.68 -10 41.68 1.3 iv;l 0 -10 49 -25 -10 24 1.3 iv;l -17.68 -10 41.68 -17.68 -10 6.32 1.3 iv;l -25 -10 24 0 -10 -1 1.3 iv;l -17.68 -10 6.32 17.68 -10 6.32 1.3 iv;l 0 -10 -1 25 -10 24 1.3 iv;l 17.68 -10 6.32 17.68 -10 41.68 1.3 iv;k 24 -10 8 3 3 8 pink;a 6 -6 20 23 -4 31 2 foam;k 18 -7 14 7 4 5 sky;r 0 -11 28 28 2 y wood;e 28 -10 28 3 3 3 pink;e 22.65 -10 44.46 3 3 3 sea;e 8.65 -10 54.63 3 3 3 pink;e -8.65 -10 54.63 3 3 3 sea;e -22.65 -10 44.46 3 3 3 pink;e -28 -10 28 3 3 3 sea;e -22.65 -10 11.54 3 3 3 pink;e -8.65 -10 1.37 3 3 3 sea;e 8.65 -10 1.37 3 3 3 pink;e 22.65 -10 11.54 3 3 3 sea;a 21 -9 11 32 -7 6 1.6 gold;k 32 -7 10 4 3 9 sea","type":["B","S"],"voxelBounds":{"radius":48,"height":82}},
  {"id":226,"key":223,"style":"spiral","recipe":"b 0 0 6 25 18 5 4 deep;b 0 -15 19.2 23 1.6 11.2 1.3 red;b 0 -14 18.92 23 1.6 10.92 1.3 red;b 0 -13 18.64 23 1.6 10.64 1.3 red;b 0 -12 18.36 23 1.6 10.36 1.3 red;b 0 -11 18.08 23 1.6 10.08 1.3 red;b 0 -10 17.8 23 1.6 9.8 1.3 red;b 0 -9 17.52 23 1.6 9.52 1.3 red;b 0 -8 17.24 23 1.6 9.24 1.3 red;b 0 -7 16.96 23 1.6 8.96 1.3 red;b 0 -6 16.68 23 1.6 8.68 1.3 red;b 0 -5 16.4 23 1.6 8.4 1.3 red;b 0 -4 16.12 23 1.6 8.12 1.3 red;b 0 -3 15.84 23 1.6 7.84 1.3 red;b 0 -2 15.56 23 1.6 7.56 1.3 red;b 0 -1 15.28 23 1.6 7.28 1.3 red;b 0 0 15 23 1.6 7 1.3 red;b 0 1 14.72 23 1.6 6.72 1.3 red;b 0 2 14.44 23 1.6 6.44 1.3 red;b 0 3 14.16 23 1.6 6.16 1.3 red;b 0 4 13.88 23 1.6 5.88 1.3 red;b 0 5 13.6 23 1.6 5.6 1.3 red;b 0 6 13.32 23 1.6 5.32 1.3 red;b 0 7 13.04 23 1.6 5.04 1.3 red;b 0 8 12.76 23 1.6 4.76 1.3 red;b 0 9 12.48 23 1.6 4.48 1.3 red;b 0 10 12.2 23 1.6 4.2 1.3 red;b 0 11 11.92 23 1.6 3.92 1.3 red;b 0 12 11.64 23 1.6 3.64 1.3 red;b 0 13 11.36 23 1.6 3.36 1.3 red;b 0 14 11.08 23 1.6 3.08 1.3 red;b 0 15 10.8 23 1.6 2.8 1.3 red;b 0 16 10.52 23 1.6 2.52 1.3 red;b 0 -9 28 22 7 5 3 berry;k 16 -9 34 4 6 6 red;l 0 5 20 0 19 12.16 1.6 iv;l 0 5 20 1.83 18.88 12.23 1.6 iv;l 0 5 20 3.62 18.52 12.43 1.6 iv;l 0 5 20 5.36 17.93 12.76 1.6 iv;l 0 5 20 7 17.12 13.21 1.6 iv;l 0 5 20 8.52 16.11 13.78 1.6 iv;l 0 5 20 9.9 14.9 14.46 1.6 iv;l 0 5 20 11.11 13.52 15.23 1.6 iv;l 0 5 20 12.12 12 16.08 1.6 iv;l 0 5 20 12.93 10.36 17 1.6 iv;l 0 5 20 13.52 8.62 17.97 1.6 iv;l 0 5 20 13.88 6.83 18.98 1.6 iv;l 0 5 20 14 5 20 1.6 iv;l 0 5 20 13.88 3.17 21.02 1.6 iv;l 0 5 20 13.52 1.38 22.03 1.6 iv;l 0 5 20 12.93 -0.36 23 1.6 iv;l 0 5 20 12.12 -2 23.92 1.6 iv;l 0 5 20 11.11 -3.52 24.77 1.6 iv;l 0 5 20 9.9 -4.9 25.54 1.6 iv;l 0 5 20 8.52 -6.11 26.22 1.6 iv;l 0 5 20 7 -7.12 26.79 1.6 iv;l 0 5 20 5.36 -7.93 27.24 1.6 iv;l 0 5 20 3.62 -8.52 27.57 1.6 iv;l 0 5 20 1.83 -8.88 27.77 1.6 iv;l 0 5 20 0 -9 27.84 1.6 iv;l 0 5 20 -1.83 -8.88 27.77 1.6 iv;l 0 5 20 -3.62 -8.52 27.57 1.6 iv;l 0 5 20 -5.36 -7.93 27.24 1.6 iv;l 0 5 20 -7 -7.12 26.79 1.6 iv;l 0 5 20 -8.52 -6.11 26.22 1.6 iv;l 0 5 20 -9.9 -4.9 25.54 1.6 iv;l 0 5 20 -11.11 -3.52 24.77 1.6 iv;l 0 5 20 -12.12 -2 23.92 1.6 iv;l 0 5 20 -12.93 -0.36 23 1.6 iv;l 0 5 20 -13.52 1.38 22.03 1.6 iv;l 0 5 20 -13.88 3.17 21.02 1.6 iv;l 0 5 20 -14 5 20 1.6 iv;l 0 5 20 -13.88 6.83 18.98 1.6 iv;l 0 5 20 -13.52 8.62 17.97 1.6 iv;l 0 5 20 -12.93 10.36 17 1.6 iv;l 0 5 20 -12.12 12 16.08 1.6 iv;l 0 5 20 -11.11 13.52 15.23 1.6 iv;l 0 5 20 -9.9 14.9 14.46 1.6 iv;l 0 5 20 -8.52 16.11 13.78 1.6 iv;l 0 5 20 -7 17.12 13.21 1.6 iv;l 0 5 20 -5.36 17.93 12.76 1.6 iv;l 0 5 20 -3.62 18.52 12.43 1.6 iv;l 0 5 20 -1.83 18.88 12.23 1.6 iv;e 0 16.5 14.84 2.2 2 1.8 deep;e 6.47 14.4 16.02 2.2 2 1.8 deep;e 10.46 8.9 19.1 2.2 2 1.8 deep;e 10.46 2.1 22.9 2.2 2 1.8 deep;e 6.47 -3.4 25.98 2.2 2 1.8 deep;e 0 -5.5 27.16 2.2 2 1.8 deep;e -6.47 -3.4 25.98 2.2 2 1.8 deep;e -10.46 2.1 22.9 2.2 2 1.8 deep;e -10.46 8.9 19.1 2.2 2 1.8 deep;e -6.47 14.4 16.02 2.2 2 1.8 deep;e 0 6 22 7 6 3 gold;l -25 -8 38 -19 -8 45 4.6 deep;l -19 -8 45 -12 -8 47 4.6 deep;l -12 -8 47 12 -8 47 4.6 deep;l 12 -8 47 19 -8 45 4.6 deep;l 19 -8 45 25 -8 38 4.6 deep;k 25 -8 37 8 8 6 slate;k 25 -8 34 8 8 2 ink;e 0 -5 48 11 10 10 slate;k 4 1 48 6 5 6 foam;k 7 3 47 2 1.6 1 apr;f 0 48 5 wow;e 0 5 48 3.5 3 3 deep;l 0 5 49 1 8 48 1.8 ink;l 1 8 48 2 9 45 1.8 ink;e -29.5 -7 37 1.3 1.3 1.3 ink;e -30.01 -5.56 36.5 1.3 1.3 1.3 ink;e -31.33 -4.61 36 1.3 1.3 1.3 ink;e -32.93 -4.45 35.5 1.3 1.3 1.3 ink;e -34.14 -5.05 35 1.3 1.3 1.3 ink;e -34.49 -6.07 34.5 1.3 1.3 1.3 ink;e -33.81 -7 34 1.3 1.3 1.3 ink;e -32.4 -7.36 33.5 1.3 1.3 1.3 ink;e -30.83 -6.93 33 1.3 1.3 1.3 ink;e -29.73 -5.77 32.5 1.3 1.3 1.3 ink;e -29.56 -4.27 32 1.3 1.3 1.3 ink;e -30.38 -2.95 31.5 1.3 1.3 1.3 ink;e -31.87 -2.24 31 1.3 1.3 1.3 ink;e -33.4 -2.35 30.5 1.3 1.3 1.3 ink;e -34.37 -3.14 30 1.3 1.3 1.3 ink;e -34.37 -4.19 29.5 1.3 1.3 1.3 ink;e -33.4 -4.98 29 1.3 1.3 1.3 ink;e -31.86 -5.09 28.5 1.3 1.3 1.3 ink;e -30.38 -4.38 28 1.3 1.3 1.3 ink;e -29.56 -3.06 27.5 1.3 1.3 1.3 ink;e -29.73 -1.56 27 1.3 1.3 1.3 ink;e -30.83 -0.4 26.5 1.3 1.3 1.3 ink;e -32.41 0.03 26 1.3 1.3 1.3 ink;e -33.82 -0.34 25.5 1.3 1.3 1.3 ink;e -34.49 -1.26 25 1.3 1.3 1.3 ink;e -34.14 -2.28 24.5 1.3 1.3 1.3 ink;e -32.92 -2.88 24 1.3 1.3 1.3 ink;e -31.33 -2.72 23.5 1.3 1.3 1.3 ink;e -30.01 -1.77 23 1.3 1.3 1.3 ink;e -29.5 -0.33 22.5 1.3 1.3 1.3 ink;e -30.01 1.11 22 1.3 1.3 1.3 ink;e -31.33 2.06 21.5 1.3 1.3 1.3 ink;e -32.93 2.22 21 1.3 1.3 1.3 ink;e -34.14 1.62 20.5 1.3 1.3 1.3 ink;e -34.49 0.6 20 1.3 1.3 1.3 ink;e -33.81 -0.33 19.5 1.3 1.3 1.3 ink;e -32.4 -0.69 19 1.3 1.3 1.3 ink;e -30.83 -0.26 18.5 1.3 1.3 1.3 ink;e -29.73 0.9 18 1.3 1.3 1.3 ink;e -29.56 2.4 17.5 1.3 1.3 1.3 ink;e -30.38 3.73 17 1.3 1.3 1.3 ink;e -31.87 4.43 16.5 1.3 1.3 1.3 ink;e -33.4 4.31 16 1.3 1.3 1.3 ink;e -34.37 3.53 15.5 1.3 1.3 1.3 ink;e -34.37 2.48 15 1.3 1.3 1.3 ink;e -33.4 1.69 14.5 1.3 1.3 1.3 ink;e -31.86 1.58 14 1.3 1.3 1.3 ink;e -30.38 2.29 13.5 1.3 1.3 1.3 ink;e -29.56 3.61 13 1.3 1.3 1.3 ink;e -29.73 5.11 12.5 1.3 1.3 1.3 ink;e -30.83 6.27 12 1.3 1.3 1.3 ink;e -32.41 6.7 11.5 1.3 1.3 1.3 ink;e -33.82 6.33 11 1.3 1.3 1.3 ink;e -34.49 5.4 10.5 1.3 1.3 1.3 ink;e -34.14 4.39 10 1.3 1.3 1.3 ink;e -32.92 3.79 9.5 1.3 1.3 1.3 ink;e -31.33 3.95 9 1.3 1.3 1.3 ink;e -30.01 4.9 8.5 1.3 1.3 1.3 ink;e -29.5 6.34 8 1.3 1.3 1.3 ink;e -30.01 7.78 7.5 1.3 1.3 1.3 ink;e -31.33 8.73 7 1.3 1.3 1.3 ink;e -32.93 8.89 6.5 1.3 1.3 1.3 ink;l -32 7 7 -23 7 7 1.6 ink","type":["V","S"],"voxelBounds":{"radius":48,"height":82}},
  {"id":227,"key":225,"style":"echo","recipe":"e 0 -8 30 16 12 19 deep;k 12 -6 13 7 8 10 slate;k 17 -6 38 9 10 10 slate;e 0 -3 54 14 11 13 ink;k 12 -1 55 4 4 5 slate;e 0 5 54 11 7 9 ash;e 0 10 51 8 5 5 steel;a 1 9 59 8 9 61 2 deep;f 0 55 5 fierce;k 2.5 14 52 1 1 1 ink;e 0 10 15 15 1.3 15 red;e 0 11 15 15 1.3 15 red;e 0 12 15 15 1.3 15 red;e 0 13 15 15 1.3 15 red;e 0 14 15 15 1.3 15 red;e 0 15 15 15 1.3 15 red;e 0 16 15 15 1.3 15 red;e 0 17 15 15 1.3 15 red;e 0 18 15 15 1.3 15 red;e 0 19 15 15 1.3 15 red;e 0 20 15 15 1.3 15 red;e 0 21 15 15 1.3 15 red;e 0 22 15 15 1.3 15 red;e 0 23 15 15 1.3 15 red;e 0 24 15 15 1.3 15 red;e 0 25 15 15 1.3 15 red;e 0 26 15 15 1.3 15 red;r 0 10 15 14 1.6 y steel;e 0 26 15 14 2.5 14 iv;r 0 26 15 14 1.6 y steel;e 0 28 15 5 1 5 deep;l 0 11 30 0 25 30 1 steel;l 8.82 11 27.14 8.82 25 27.14 1 steel;l 14.27 11 19.64 14.27 25 19.64 1 steel;l 14.27 11 10.36 14.27 25 10.36 1 steel;l 8.82 11 2.86 8.82 25 2.86 1 steel;l 0 11 0 0 25 0 1 steel;l -8.82 11 2.86 -8.82 25 2.86 1 steel;l -14.27 11 10.36 -14.27 25 10.36 1 steel;l -14.27 11 19.64 -14.27 25 19.64 1 steel;l -8.82 11 27.14 -8.82 25 27.14 1 steel;l -18 -6 37 -24 5 35 6 deep;e -23 8 37 6 6 6 slate;l -26 6 34 -14 17 43 1.9 tan;e -14 17 43 2 2 2 gold;t -13 16 22 11 9 9 1 berry;r -13 16 22 9 1 z steel;r -13 16 33 9 1 z steel;e -13 16 33 9 9 1 iv;l -19 16 23 -19 16 1 1.2 steel;l -30 -6 1 -30 -6 37 1.4 steel;l -30 -6 10 -36 0 1 1 steel;l -30 -6 10 -30 -13 1 1 steel;l -30 -6 10 -24 0 1 1 steel;e -30 -6 33 12 12 1.5 gold;e -30 -6 34 4 4 2 sun;l 18 -6 37 24 5 35 6 deep;e 23 8 37 6 6 6 slate;l 26 6 34 14 17 53 1.9 tan;e 14 17 53 2 2 2 gold;t 13 16 22 11 9 9 1 berry;r 13 16 22 9 1 z steel;r 13 16 33 9 1 z steel;e 13 16 33 9 9 1 iv;l 19 16 23 19 16 1 1.2 steel;l 30 -6 1 30 -6 45 1.4 steel;l 30 -6 10 24 0 1 1 steel;l 30 -6 10 30 -13 1 1 steel;l 30 -6 10 36 0 1 1 steel;e 30 -6 41 12 12 1.5 gold;e 30 -6 42 4 4 2 sun","type":["K","S"],"voxelBounds":{"radius":48,"height":82}},
  {"id":228,"key":214,"style":"strata","recipe":"e 0 0 2 33 25 2 sky;l -16 -12 4 -16 -12 31 3 wood;l -16 -12 17 -17 -16 12 2 tea;l -17 -16 12 -19 -20 3 2 tea;l -16 -12 17 -21 -12 12 2 tea;l -21 -12 12 -24 -12 3 2 tea;l -16 -12 17 -25 -8 12 2 tea;l -25 -8 12 -29 -4 3 2 tea;l -16 12 4 -16 12 31 3 wood;l -16 12 17 -17 8 12 2 tea;l -17 8 12 -19 4 3 2 tea;l -16 12 17 -21 12 12 2 tea;l -21 12 12 -24 12 3 2 tea;l -16 12 17 -25 16 12 2 tea;l -25 16 12 -29 20 3 2 tea;l -16 -12 9 -16 12 24 2 wood;l 16 -12 4 16 -12 31 3 wood;l 16 -12 17 17 -16 12 2 tea;l 17 -16 12 19 -20 3 2 tea;l 16 -12 17 21 -12 12 2 tea;l 21 -12 12 24 -12 3 2 tea;l 16 -12 17 25 -8 12 2 tea;l 25 -8 12 29 -4 3 2 tea;l 16 12 4 16 12 31 3 wood;l 16 12 17 17 8 12 2 tea;l 17 8 12 19 4 3 2 tea;l 16 12 17 21 12 12 2 tea;l 21 12 12 24 12 3 2 tea;l 16 12 17 25 16 12 2 tea;l 25 16 12 29 20 3 2 tea;l 16 -12 9 16 12 24 2 wood;b -20 0 26 1.95 20 2 1 tea;b -16 0 26 1.95 20 2 1 tea;b -12 0 26 1.95 20 2 1 tea;b -8 0 26 1.95 20 2 1 tea;b -4 0 26 1.95 20 2 1 tea;b 0 0 26 1.95 20 2 1 tea;b 4 0 26 1.95 20 2 1 tea;b 8 0 26 1.95 20 2 1 tea;b 12 0 26 1.95 20 2 1 tea;b 16 0 26 1.95 20 2 1 tea;b 20 0 26 1.95 20 2 1 tea;b 0 -3 29 17 13 1.5 1 clay;b 0 -3 32 17 13 1.5 1 tea;b 0 -3 35 17 13 1.5 1 clay;b 0 -3 38 17 13 1.5 1 tea;b 0 -3 41 17 13 1.5 1 clay;b 0 -3 44 17 13 1.5 1 tea;b -24 -3 43.84 1.3 19 2 1 lime;e -24 16 43.84 1.4 2 2 gold;b -23 -3 44.68 1.3 19 2 1 moss;e -23 16 44.68 1.4 2 2 gold;b -22 -3 45.52 1.3 19 2 1 moss;e -22 16 45.52 1.4 2 2 gold;b -21 -3 46.36 1.3 19 2 1 moss;e -21 16 46.36 1.4 2 2 gold;b -20 -3 47.2 1.3 19 2 1 lime;e -20 16 47.2 1.4 2 2 gold;b -19 -3 48.04 1.3 19 2 1 moss;l -19 11 45 -19 11 46.04 1.4 tea;e -19 16 48.04 1.4 2 2 gold;b -18 -3 48.88 1.3 19 2 1 moss;l -18 11 45 -18 11 46.88 1.4 tea;e -18 16 48.88 1.4 2 2 gold;b -17 -3 49.72 1.3 19 2 1 moss;l -17 11 45 -17 11 47.72 1.4 tea;e -17 16 49.72 1.4 2 2 gold;b -16 -3 50.56 1.3 19 2 1 lime;l -16 11 45 -16 11 48.56 1.4 tea;e -16 16 50.56 1.4 2 2 gold;b -15 -3 51.4 1.3 19 2 1 moss;l -15 11 45 -15 11 49.4 1.4 tea;e -15 16 51.4 1.4 2 2 gold;b -14 -3 52.24 1.3 19 2 1 moss;l -14 11 45 -14 11 50.24 1.4 tea;e -14 16 52.24 1.4 2 2 gold;b -13 -3 53.08 1.3 19 2 1 moss;l -13 11 45 -13 11 51.08 1.4 tea;e -13 16 53.08 1.4 2 2 gold;b -12 -3 53.92 1.3 19 2 1 lime;l -12 11 45 -12 11 51.92 1.4 tea;e -12 16 53.92 1.4 2 2 gold;b -11 -3 54.76 1.3 19 2 1 moss;l -11 11 45 -11 11 52.76 1.4 tea;e -11 16 54.76 1.4 2 2 gold;b -10 -3 55.6 1.3 19 2 1 moss;l -10 11 45 -10 11 53.6 1.4 tea;e -10 16 55.6 1.4 2 2 gold;b -9 -3 56.44 1.3 19 2 1 moss;l -9 11 45 -9 11 54.44 1.4 tea;e -9 16 56.44 1.4 2 2 gold;b -8 -3 57.28 1.3 19 2 1 lime;l -8 11 45 -8 11 55.28 1.4 tea;e -8 16 57.28 1.4 2 2 gold;b -7 -3 58.12 1.3 19 2 1 moss;l -7 11 45 -7 11 56.12 1.4 tea;e -7 16 58.12 1.4 2 2 gold;b -6 -3 58.96 1.3 19 2 1 moss;l -6 11 45 -6 11 56.96 1.4 tea;e -6 16 58.96 1.4 2 2 gold;b -5 -3 59.8 1.3 19 2 1 moss;l -5 11 45 -5 11 57.8 1.4 tea;e -5 16 59.8 1.4 2 2 gold;b -4 -3 60.64 1.3 19 2 1 lime;l -4 11 45 -4 11 58.64 1.4 tea;e -4 16 60.64 1.4 2 2 gold;b -3 -3 61.48 1.3 19 2 1 moss;l -3 11 45 -3 11 59.48 1.4 tea;e -3 16 61.48 1.4 2 2 gold;b -2 -3 62.32 1.3 19 2 1 moss;l -2 11 45 -2 11 60.32 1.4 tea;e -2 16 62.32 1.4 2 2 gold;b -1 -3 63.16 1.3 19 2 1 moss;l -1 11 45 -1 11 61.16 1.4 tea;e -1 16 63.16 1.4 2 2 gold;b 0 -3 64 1.3 19 2 1 lime;l 0 11 45 0 11 62 1.4 tea;e 0 16 64 1.4 2 2 gold;b 1 -3 63.16 1.3 19 2 1 moss;l 1 11 45 1 11 61.16 1.4 tea;e 1 16 63.16 1.4 2 2 gold;b 2 -3 62.32 1.3 19 2 1 moss;l 2 11 45 2 11 60.32 1.4 tea;e 2 16 62.32 1.4 2 2 gold;b 3 -3 61.48 1.3 19 2 1 moss;l 3 11 45 3 11 59.48 1.4 tea;e 3 16 61.48 1.4 2 2 gold;b 4 -3 60.64 1.3 19 2 1 lime;l 4 11 45 4 11 58.64 1.4 tea;e 4 16 60.64 1.4 2 2 gold;b 5 -3 59.8 1.3 19 2 1 moss;l 5 11 45 5 11 57.8 1.4 tea;e 5 16 59.8 1.4 2 2 gold;b 6 -3 58.96 1.3 19 2 1 moss;l 6 11 45 6 11 56.96 1.4 tea;e 6 16 58.96 1.4 2 2 gold;b 7 -3 58.12 1.3 19 2 1 moss;l 7 11 45 7 11 56.12 1.4 tea;e 7 16 58.12 1.4 2 2 gold;b 8 -3 57.28 1.3 19 2 1 lime;l 8 11 45 8 11 55.28 1.4 tea;e 8 16 57.28 1.4 2 2 gold;b 9 -3 56.44 1.3 19 2 1 moss;l 9 11 45 9 11 54.44 1.4 tea;e 9 16 56.44 1.4 2 2 gold;b 10 -3 55.6 1.3 19 2 1 moss;l 10 11 45 10 11 53.6 1.4 tea;e 10 16 55.6 1.4 2 2 gold;b 11 -3 54.76 1.3 19 2 1 moss;l 11 11 45 11 11 52.76 1.4 tea;e 11 16 54.76 1.4 2 2 gold;b 12 -3 53.92 1.3 19 2 1 lime;l 12 11 45 12 11 51.92 1.4 tea;e 12 16 53.92 1.4 2 2 gold;b 13 -3 53.08 1.3 19 2 1 moss;l 13 11 45 13 11 51.08 1.4 tea;e 13 16 53.08 1.4 2 2 gold;b 14 -3 52.24 1.3 19 2 1 moss;l 14 11 45 14 11 50.24 1.4 tea;e 14 16 52.24 1.4 2 2 gold;b 15 -3 51.4 1.3 19 2 1 moss;l 15 11 45 15 11 49.4 1.4 tea;e 15 16 51.4 1.4 2 2 gold;b 16 -3 50.56 1.3 19 2 1 lime;l 16 11 45 16 11 48.56 1.4 tea;e 16 16 50.56 1.4 2 2 gold;b 17 -3 49.72 1.3 19 2 1 moss;l 17 11 45 17 11 47.72 1.4 tea;e 17 16 49.72 1.4 2 2 gold;b 18 -3 48.88 1.3 19 2 1 moss;l 18 11 45 18 11 46.88 1.4 tea;e 18 16 48.88 1.4 2 2 gold;b 19 -3 48.04 1.3 19 2 1 moss;l 19 11 45 19 11 46.04 1.4 tea;e 19 16 48.04 1.4 2 2 gold;b 20 -3 47.2 1.3 19 2 1 lime;e 20 16 47.2 1.4 2 2 gold;b 21 -3 46.36 1.3 19 2 1 moss;e 21 16 46.36 1.4 2 2 gold;b 22 -3 45.52 1.3 19 2 1 moss;e 22 16 45.52 1.4 2 2 gold;b 23 -3 44.68 1.3 19 2 1 moss;e 23 16 44.68 1.4 2 2 gold;b 24 -3 43.84 1.3 19 2 1 lime;e 24 16 43.84 1.4 2 2 gold;l 0 -23 65 0 18 65 2.2 wood;k 11 11 38 4 2 5 deep;k 11 13 38 3 1 4 sun;a 11 14 34 11 14 42 1 wood;a 0 13 53 11 16 58 2 wood;k 10 16 59 7 4 3 moss;k 6 18 60 5 3 3 lime;e 0 15 48 10 9 10 tea;e 0 20 48 10 8 9 tan;f 0 49 5 wow;b 0 11 35 5 2 8 2 wood;e 3 13 35 1 1 1 gold;a 5 19 27 5 32 4 1.5 wood;l -5 20 25 5 20 25 1.2 tan;l -5 22 21.4 5 22 21.4 1.2 tan;l -5 24 17.8 5 24 17.8 1.2 tan;l -5 26 14.2 5 26 14.2 1.2 tan;l -5 28 10.6 5 28 10.6 1.2 tan;l -5 30 7 5 30 7 1.2 tan","type":["G","W"],"voxelBounds":{"radius":48,"height":82}},
  {"id":229,"key":251,"style":"petal","recipe":"e 0 -4 13 10 11 10 red;e 0 5 22 11 9 10 apr;f 0 22 4 grin;a 4 4 25 8 5 36 1.4 plum;e 0 14 5 20 7 3 lime;k 14 16 9 5 7 6 moss;e 0 17 9 4.5 4.5 4.5 iv;k 10 18 10 5 8 5 lime;a 15 16 9 23 1 44 1.6 moss;l -31 0 47 0 0 41 3 wood;l 0 0 41 31 0 47 3 wood;k 27 0 51 7 4 5 lime;e 0 1 45.84 2.76 1.92 2.76 pink;e -3.65 1 43.19 2.76 1.92 2.76 pink;e -2.26 1 38.89 2.76 1.92 2.76 pink;e 2.26 1 38.89 2.76 1.92 2.76 pink;e 3.65 1 43.19 2.76 1.92 2.76 pink;e 0 2.56 42 2.28 2.28 2.28 sun;a 5 2 18 19 9 24 2 plum;a 19 9 24 17 15 15 2 plum;e -16 15 18 1.7 7 1.7 moss;e -18.26 15 17.3 1.7 7 1.7 moss;e -19.73 15 15.45 1.7 7 1.7 moss;e -19.9 15 13.09 1.7 7 1.7 moss;e -18.7 15 11.05 1.7 7 1.7 moss;e -16.56 15 10.04 1.7 7 1.7 lime;e -14.23 15 10.41 1.7 7 1.7 lime;e -12.51 15 12.04 1.7 7 1.7 lime;e -12.02 15 14.35 1.7 7 1.7 lime;e -12.91 15 16.54 1.7 7 1.7 lime;e 16 15 18 1.7 7 1.7 moss;e 18.26 15 17.3 1.7 7 1.7 moss;e 19.73 15 15.45 1.7 7 1.7 moss;e 19.9 15 13.09 1.7 7 1.7 moss;e 18.7 15 11.05 1.7 7 1.7 moss;e 16.56 15 10.04 1.7 7 1.7 lime;e 14.23 15 10.41 1.7 7 1.7 lime;e 12.51 15 12.04 1.7 7 1.7 lime;e 12.02 15 14.35 1.7 7 1.7 lime;e 12.91 15 16.54 1.7 7 1.7 lime;l 0 0 42 -15 -4 55 2 wood;l -15 -4 55 -31 -6 60 2 wood;e -29 -5 63.48 3.22 2.24 3.22 iv;e -33.26 -5 60.38 3.22 2.24 3.22 iv;e -31.63 -5 55.38 3.22 2.24 3.22 iv;e -26.37 -5 55.38 3.22 2.24 3.22 iv;e -24.74 -5 60.38 3.22 2.24 3.22 iv;e -29 -3.18 59 2.66 2.66 2.66 sun;e -18 -4 57.2 2.3 1.6 2.3 pink;e -21.04 -4 54.99 2.3 1.6 2.3 pink;e -19.88 -4 51.41 2.3 1.6 2.3 pink;e -16.12 -4 51.41 2.3 1.6 2.3 pink;e -14.96 -4 54.99 2.3 1.6 2.3 pink;e -18 -2.7 54 1.9 1.9 1.9 sun;l 0 0 42 15 -4 55 2 wood;l 15 -4 55 31 -6 60 2 wood;e 29 -5 63.48 3.22 2.24 3.22 iv;e 24.74 -5 60.38 3.22 2.24 3.22 iv;e 26.37 -5 55.38 3.22 2.24 3.22 iv;e 31.63 -5 55.38 3.22 2.24 3.22 iv;e 33.26 -5 60.38 3.22 2.24 3.22 iv;e 29 -3.18 59 2.66 2.66 2.66 sun;e 18 -4 57.2 2.3 1.6 2.3 pink;e 14.96 -4 54.99 2.3 1.6 2.3 pink;e 16.12 -4 51.41 2.3 1.6 2.3 pink;e 19.88 -4 51.41 2.3 1.6 2.3 pink;e 21.04 -4 54.99 2.3 1.6 2.3 pink;e 18 -2.7 54 1.9 1.9 1.9 sun;k 30 0 46 8 5 4 moss","type":["B","G"],"voxelBounds":{"radius":48,"height":82}},
  {"id":230,"key":267,"style":"leaf","recipe":"e 0 -2 15 16 14 15 pink;a 11 -3 6 19 -6 14 3 lime;a 11 -3 12 19 -6 20 3 lime;a 11 -3 18 19 -6 26 3 lime;l 0 0 18 0 5 37 7 moss;l 0 -4 35 29 -6 35 4 apr;l 0 -4 35 26.13 -6 46.28 4 iv;l 0 -4 35 18.08 -6 55.33 4 apr;l 0 -4 35 6.45 -6 60.35 4 iv;l 0 -4 35 -6.45 -6 60.35 4 apr;l 0 -4 35 -18.08 -6 55.33 4 iv;l 0 -4 35 -26.13 -6 46.28 4 apr;l 0 -4 35 -29 -6 35 4 iv;l 0 -4 35 -26.13 -6 23.72 4 apr;l 0 -4 35 -18.08 -6 14.67 4 iv;l 0 -4 35 -6.45 -6 9.65 4 apr;l 0 -4 35 6.45 -6 9.65 4 iv;l 0 -4 35 18.08 -6 14.67 4 apr;l 0 -4 35 26.13 -6 23.72 4 iv;a 6 5 42 10 2 54 2.3 gold;k 10 7 40 4 3 5 lime;e 0 12 33 8 6 5 foam;e 0 7 37 11 9 10 lime;f 0 37 4 stern;l 9 -5 35 26 1 35 4 foam;v 32 -7 35 5 4 6 pink;e 16 3 35 2 2 2 gold;l 7.57 -5 39.87 21.87 1 49.06 4 foam;v 26.92 -7 51.76 5 4 6 pink;e 13.46 3 43.65 2 2 2 gold;l 3.74 -5 43.19 10.8 1 58.65 4 foam;v 13.29 -7 63.2 5 4 6 pink;e 6.65 3 49.55 2 2 2 gold;l -1.28 -5 43.91 -3.7 1 60.74 4 foam;v -4.55 -7 65.68 5 4 6 pink;e -2.28 3 50.84 2 2 2 gold;l -5.89 -5 41.8 -17.03 1 54.65 4 foam;v -20.96 -7 58.43 5 4 6 pink;e -10.48 3 47.09 2 2 2 gold;l -8.64 -5 37.54 -24.95 1 42.33 4 foam;v -30.7 -7 43.73 5 4 6 pink;e -15.35 3 39.51 2 2 2 gold;l -8.64 -5 32.46 -24.95 1 27.67 4 foam;v -30.7 -7 26.27 5 4 6 pink;e -15.35 3 30.49 2 2 2 gold;l -5.89 -5 28.2 -17.03 1 15.35 4 foam;v -20.96 -7 11.57 5 4 6 pink;e -10.48 3 22.91 2 2 2 gold;l -1.28 -5 26.09 -3.7 1 9.26 4 foam;v -4.55 -7 4.32 5 4 6 pink;e -2.28 3 19.16 2 2 2 gold;l 3.74 -5 26.81 10.8 1 11.35 4 foam;v 13.29 -7 6.8 5 4 6 pink;e 6.65 3 20.45 2 2 2 gold;l 7.57 -5 30.13 21.87 1 20.94 4 foam;v 26.92 -7 18.24 5 4 6 pink;e 13.46 3 26.35 2 2 2 gold","type":["G","L"],"voxelBounds":{"radius":48,"height":82}},
  {"id":231,"key":227,"style":"radial","recipe":"b 0 0 4 24 16 2.1 1 wood;b 0 0 8 24 16 2.1 1 tea;b 0 0 12 24 16 2.1 1 wood;b 0 0 16 24 16 2.1 1 tea;b 0 0 20 24 16 2.1 1 wood;b 0 0 3 25 17 1.8 1 gold;b 0 0 21 25 17 1.8 1 gold;b -17 0 12 2 18 10 1 gold;b 17 0 12 2 18 10 1 gold;b 0 18 17 6 2 6 1 sun;e 0 20 18 2 1.5 2 ink;l 0 20 17 0 20 14 1 ink;l -24 -15 21 24 -15 21 1.5 wood;k 17 -15 21 2 2 1.5 gold;k 24 -15 21 2 2 1.5 gold;l -24 -15.94 22 24 -15.94 22 1.5 tea;k 17 -15.94 22 2 2 1.5 gold;k 24 -15.94 22 2 2 1.5 gold;l -24 -16.87 23 24 -16.87 23 1.5 tea;k 17 -16.87 23 2 2 1.5 gold;k 24 -16.87 23 2 2 1.5 gold;l -24 -17.78 24 24 -17.78 24 1.5 tea;k 17 -17.78 24 2 2 1.5 gold;k 24 -17.78 24 2 2 1.5 gold;l -24 -18.67 25 24 -18.67 25 1.5 tea;k 17 -18.67 25 2 2 1.5 gold;k 24 -18.67 25 2 2 1.5 gold;l -24 -19.53 26 24 -19.53 26 1.5 tea;k 17 -19.53 26 2 2 1.5 gold;k 24 -19.53 26 2 2 1.5 gold;l -24 -20.36 27 24 -20.36 27 1.5 wood;k 17 -20.36 27 2 2 1.5 gold;k 24 -20.36 27 2 2 1.5 gold;l -24 -21.15 28 24 -21.15 28 1.5 tea;k 17 -21.15 28 2 2 1.5 gold;k 24 -21.15 28 2 2 1.5 gold;l -24 -21.88 29 24 -21.88 29 1.5 tea;k 17 -21.88 29 2 2 1.5 gold;k 24 -21.88 29 2 2 1.5 gold;l -24 -22.57 30 24 -22.57 30 1.5 tea;k 17 -22.57 30 2 2 1.5 gold;k 24 -22.57 30 2 2 1.5 gold;l -24 -23.19 31 24 -23.19 31 1.5 tea;k 17 -23.19 31 2 2 1.5 gold;k 24 -23.19 31 2 2 1.5 gold;l -24 -23.76 32 24 -23.76 32 1.5 tea;k 17 -23.76 32 2 2 1.5 gold;k 24 -23.76 32 2 2 1.5 gold;l -24 -24.25 33 24 -24.25 33 1.5 wood;k 17 -24.25 33 2 2 1.5 gold;k 24 -24.25 33 2 2 1.5 gold;l -24 -24.69 34 24 -24.69 34 1.5 tea;k 17 -24.69 34 2 2 1.5 gold;k 24 -24.69 34 2 2 1.5 gold;l -24 -25.05 35 24 -25.05 35 1.5 tea;k 17 -25.05 35 2 2 1.5 gold;k 24 -25.05 35 2 2 1.5 gold;l -24 -25.34 36 24 -25.34 36 1.5 tea;k 17 -25.34 36 2 2 1.5 gold;k 24 -25.34 36 2 2 1.5 gold;l -24 -25.57 37 24 -25.57 37 1.5 tea;k 17 -25.57 37 2 2 1.5 gold;k 24 -25.57 37 2 2 1.5 gold;l -24 -25.72 38 24 -25.72 38 1.5 tea;k 17 -25.72 38 2 2 1.5 gold;k 24 -25.72 38 2 2 1.5 gold;l -24 -25.81 39 24 -25.81 39 1.5 wood;k 17 -25.81 39 2 2 1.5 gold;k 24 -25.81 39 2 2 1.5 gold;l -24 -25.83 40 24 -25.83 40 1.5 tea;k 17 -25.83 40 2 2 1.5 gold;k 24 -25.83 40 2 2 1.5 gold;l -24 -25.79 41 24 -25.79 41 1.5 tea;k 17 -25.79 41 2 2 1.5 gold;k 24 -25.79 41 2 2 1.5 gold;l -24 -25.69 42 24 -25.69 42 1.5 tea;k 17 -25.69 42 2 2 1.5 gold;k 24 -25.69 42 2 2 1.5 gold;l -24 -25.54 43 24 -25.54 43 1.5 tea;k 17 -25.54 43 2 2 1.5 gold;k 24 -25.54 43 2 2 1.5 gold;l -24 -25.34 44 24 -25.34 44 1.5 tea;k 17 -25.34 44 2 2 1.5 gold;k 24 -25.34 44 2 2 1.5 gold;l -24 -25.09 45 24 -25.09 45 1.5 wood;k 17 -25.09 45 2 2 1.5 gold;k 24 -25.09 45 2 2 1.5 gold;l -24 -24.81 46 24 -24.81 46 1.5 tea;k 17 -24.81 46 2 2 1.5 gold;k 24 -24.81 46 2 2 1.5 gold;l -24 -24.5 47 24 -24.5 47 1.5 tea;k 17 -24.5 47 2 2 1.5 gold;k 24 -24.5 47 2 2 1.5 gold;l -24 -24.17 48 24 -24.17 48 1.5 tea;k 17 -24.17 48 2 2 1.5 gold;k 24 -24.17 48 2 2 1.5 gold;l -24 -23.82 49 24 -23.82 49 1.5 tea;k 17 -23.82 49 2 2 1.5 gold;k 24 -23.82 49 2 2 1.5 gold;l -24 -23.47 50 24 -23.47 50 1.5 tea;k 17 -23.47 50 2 2 1.5 gold;k 24 -23.47 50 2 2 1.5 gold;l -24 -23 50 24 -23 50 2 gold;e 0 0 29 4 4 1.9 sun;e 2.24 -1.52 28.05 4 4 1.9 gold;e -4.68 0.25 27.66 4 4 1.9 gold;e 4.56 2.17 27.36 4 4 1.9 sun;e -1.16 -4.05 27.1 4 4 1.9 gold;e -3.98 3.88 26.88 4 4 1.9 gold;e 7.85 -1.31 26.68 4 4 1.9 sun;e -7.8 -2.51 26.49 4 4 1.9 gold;e 3.22 5.46 26.32 4 4 1.9 gold;e 3.8 -5.7 26.15 4 4 1.9 sun;e -9.51 2.76 26 4 4 1.9 gold;e 10.51 2.04 25.85 4 4 1.9 gold;e -5.77 -6.16 25.71 4 4 1.9 sun;e -2.56 7.24 25.58 4 4 1.9 gold;e 10.16 -4.43 25.45 4 4 1.9 gold;e -12.75 -1.02 25.33 4 4 1.9 sun;e 8.57 6.28 25.21 4 4 1.9 gold;e 0.56 -8.47 25.09 4 4 1.9 gold;e -9.93 6.19 24.98 4 4 1.9 sun;e 14.46 -0.42 24.86 4 4 1.9 gold;e -11.41 -5.88 24.76 4 4 1.9 gold;e 2.04 9.33 24.65 4 4 1.9 sun;e 8.88 -7.92 24.55 4 4 1.9 gold;e -15.53 2.17 24.45 4 4 1.9 gold;e 14.12 5 24.35 4 4 1.9 sun;e -5.06 -9.79 24.26 4 4 1.9 gold;e -7.09 9.52 24.16 4 4 1.9 gold;e 15.91 -4.13 24.07 4 4 1.9 sun;e -16.54 -3.67 23.98 4 4 1.9 gold;e 8.34 9.79 23.89 4 4 1.9 gold;e 4.62 -10.89 23.8 4 4 1.9 sun;e -15.54 6.2 23.72 4 4 1.9 gold;e 18.52 1.96 23.63 4 4 1.9 gold;e -11.7 -9.33 23.55 4 4 1.9 sun;e -1.57 11.95 23.47 4 4 1.9 gold;e 14.4 -8.27 23.39 4 4 1.9 gold;e -19.92 0.08 23.31 4 4 1.9 sun;e 14.98 8.39 23.23 4 4 1.9 gold;e -1.92 -12.62 23.15 4 4 1.9 gold;e -12.51 10.24 23.08 4 4 1.9 sun;k 16 9 26 3 3 4 sea;e 0 -6 36 15 13 14 lil;e 0 7 42 14 12 11 lil;k 7 13 50 5 5 5 lil;k 7 16 51 3 2.5 3.5 iv;k 7 18 51 1.7 1.4 2.4 ink;e 0 16 38 12 9 5 plum;e 0 18 41 13 9 6 gum;k 5 23 45 2.6 3 2.1 gum;k 5 24 46 1.3 1.6 1 ink;k 7 24 37 1.6 2 4 iv;l -8 5 47 -12 5 54 2.5 plum;e -12 5 54 3.8 3 3.8 lil;e -12 7 54 2.4 1.5 2.4 pink;l 8 5 47 12 5 54 2.5 plum;e 12 5 54 3.8 3 3.8 lil;e 12 7 54 2.4 1.5 2.4 pink","type":["W","K"],"voxelBounds":{"radius":48,"height":82}},
  {"id":232,"key":224,"style":"bolt","recipe":"a 10 -18 2 10 -18 39 2.4 wood;k 10 -18 5 2.6 2.6 1.2 iv;k 10 -18 10 2.6 2.6 1.2 iv;k 10 -18 15 2.6 2.6 1.2 iv;k 10 -18 20 2.6 2.6 1.2 iv;k 10 -18 25 2.6 2.6 1.2 iv;k 10 -18 30 2.6 2.6 1.2 iv;k 10 -18 35 2.6 2.6 1.2 iv;a 10 2 2 10 2 39 2.4 wood;k 10 2 5 2.6 2.6 1.2 iv;k 10 2 10 2.6 2.6 1.2 iv;k 10 2 15 2.6 2.6 1.2 iv;k 10 2 20 2.6 2.6 1.2 iv;k 10 2 25 2.6 2.6 1.2 iv;k 10 2 30 2.6 2.6 1.2 iv;k 10 2 35 2.6 2.6 1.2 iv;l -10 -18 4 10 -18 4 1.6 tan;l -10 -18 9 10 -18 9 1.6 tan;l -10 -18 14 10 -18 14 1.6 tan;l -10 -18 19 10 -18 19 1.6 tan;l -10 -18 24 10 -18 24 1.6 tan;l -10 -18 29 10 -18 29 1.6 tan;l -10 -18 34 10 -18 34 1.6 tan;b 0 -8 37 13 13 2 2 wood;l -10 -2 38 10 -2 38 1.6 lil;k 10 -2 40 2.3 1.8 3.8 plum;l -10 -1 37.94 10 -1 37.94 1.6 lil;k 10 -1 39.94 2.3 1.8 3.8 plum;l -10 0 37.78 10 0 37.78 1.6 lil;k 10 0 39.78 2.3 1.8 3.8 plum;l -10 1 37.5 10 1 37.5 1.6 lil;k 10 1 39.5 2.3 1.8 3.8 plum;l -10 2 37.13 10 2 37.13 1.6 lil;k 10 2 39.13 2.3 1.8 3.8 plum;l -10 3 36.67 10 3 36.67 1.6 lil;k 10 3 38.67 2.3 1.8 3.8 plum;l -10 4 36.12 10 4 36.12 1.6 lil;k 10 4 38.12 2.3 1.8 3.8 plum;l -10 5 35.48 10 5 35.48 1.6 lil;k 10 5 37.48 2.3 1.8 3.8 plum;l -10 6 34.77 10 6 34.77 1.6 lil;k 10 6 36.77 2.3 1.8 3.8 plum;l -10 7 33.99 10 7 33.99 1.6 lil;k 10 7 35.99 2.3 1.8 3.8 plum;l -10 8 33.14 10 8 33.14 1.6 lil;k 10 8 35.14 2.3 1.8 3.8 plum;l -10 9 32.23 10 9 32.23 1.6 lil;k 10 9 34.23 2.3 1.8 3.8 plum;l -10 10 31.26 10 10 31.26 1.6 lil;k 10 10 33.26 2.3 1.8 3.8 plum;l -10 11 30.24 10 11 30.24 1.6 lil;k 10 11 32.24 2.3 1.8 3.8 plum;l -10 12 29.19 10 12 29.19 1.6 lil;k 10 12 31.19 2.3 1.8 3.8 plum;l -10 13 28.09 10 13 28.09 1.6 lil;k 10 13 30.09 2.3 1.8 3.8 plum;l -10 14 26.96 10 14 26.96 1.6 lil;k 10 14 28.96 2.3 1.8 3.8 plum;l -10 15 25.8 10 15 25.8 1.6 lil;k 10 15 27.8 2.3 1.8 3.8 plum;l -10 16 24.62 10 16 24.62 1.6 lil;k 10 16 26.62 2.3 1.8 3.8 plum;l -10 17 23.42 10 17 23.42 1.6 lil;k 10 17 25.42 2.3 1.8 3.8 plum;l -10 18 22.21 10 18 22.21 1.6 lil;k 10 18 24.21 2.3 1.8 3.8 plum;l -10 19 21 10 19 21 1.6 lil;k 10 19 23 2.3 1.8 3.8 plum;l -10 20 19.79 10 20 19.79 1.6 lil;k 10 20 21.79 2.3 1.8 3.8 plum;l -10 21 18.58 10 21 18.58 1.6 lil;k 10 21 20.58 2.3 1.8 3.8 plum;l -10 22 17.38 10 22 17.38 1.6 lil;k 10 22 19.38 2.3 1.8 3.8 plum;l -10 23 16.2 10 23 16.2 1.6 lil;k 10 23 18.2 2.3 1.8 3.8 plum;l -10 24 15.04 10 24 15.04 1.6 lil;k 10 24 17.04 2.3 1.8 3.8 plum;l -10 25 13.91 10 25 13.91 1.6 lil;k 10 25 15.91 2.3 1.8 3.8 plum;l -10 26 12.81 10 26 12.81 1.6 lil;k 10 26 14.81 2.3 1.8 3.8 plum;l -10 27 11.76 10 27 11.76 1.6 lil;k 10 27 13.76 2.3 1.8 3.8 plum;l -10 28 10.74 10 28 10.74 1.6 lil;k 10 28 12.74 2.3 1.8 3.8 plum;l -10 29 9.77 10 29 9.77 1.6 lil;k 10 29 11.77 2.3 1.8 3.8 plum;l -10 30 8.86 10 30 8.86 1.6 lil;k 10 30 10.86 2.3 1.8 3.8 plum;l -10 31 8.01 10 31 8.01 1.6 lil;k 10 31 10.01 2.3 1.8 3.8 plum;l -10 32 7.23 10 32 7.23 1.6 lil;k 10 32 9.23 2.3 1.8 3.8 plum;l -10 33 6.52 10 33 6.52 1.6 lil;k 10 33 8.52 2.3 1.8 3.8 plum;l -10 34 5.88 10 34 5.88 1.6 lil;k 10 34 7.88 2.3 1.8 3.8 plum;l -10 35 5.33 10 35 5.33 1.6 lil;k 10 35 7.33 2.3 1.8 3.8 plum;l -10 36 4.87 10 36 4.87 1.6 lil;k 10 36 6.87 2.3 1.8 3.8 plum;l -10 37 4.5 10 37 4.5 1.6 lil;k 10 37 6.5 2.3 1.8 3.8 plum;l -10 38 4.22 10 38 4.22 1.6 lil;k 10 38 6.22 2.3 1.8 3.8 plum;l -10 39 4.06 10 39 4.06 1.6 lil;k 10 39 6.06 2.3 1.8 3.8 plum;l -10 40 4 10 40 4 1.6 lil;k 10 40 6 2.3 1.8 3.8 plum;l -10 -18 37 -10 -18 46 1.9 tan;l -10 -18 46 -10 -8 46 1.9 tan;l -10 -8 46 -10 -3 38 1.9 tan;l 10 -18 37 10 -18 46 1.9 tan;l 10 -18 46 10 -8 46 1.9 tan;l 10 -8 46 10 -3 38 1.9 tan;e 0 -2 48 9 9 8 tea;k 5 2 48 4 5 5 iv;l -5 -4 52 -14 -5 59 3.8 wood;l -7 -1 54 -14 -2 59 2.1 apr;l -3 -5 53 -3 -7 58 1.5 deep;l 5 -4 52 14 -5 59 3.8 wood;l 7 -1 54 14 -2 59 2.1 apr;l 3 -5 53 3 -7 58 1.5 deep;e 0 6 45 6 5 4 ash;f 0 48 5 grin;k 2 10 46 1 1 1 ink;l 0 8 43 0 10 31 3 lil","type":["N","G"],"voxelBounds":{"radius":48,"height":82}},
  {"id":233,"key":235,"style":"spiral","recipe":"b 0 0 15 17 15 14 3 tea;b 0 0 3 19 17 2 2 wood;b 0 0 29 19 17 2 2 wood;l -15 -14 4 -15 -14 27 1.7 gold;l -15 14 4 -15 14 27 1.7 gold;l 15 -14 4 15 -14 27 1.7 gold;l 15 14 4 15 14 27 1.7 gold;b 0 16 15 13 2 10 2 wood;b 0 18 15 12 2 9 2 tan;e 0 19 16 12 3 10 wood;l -1 22 25 1 22 18 1 deep;l 1 22 18 -1 22 9 1 deep;e -6 22 18 4 2.5 5.5 iv;e -6 24 18 3.4 1.5 4.8 gold;e -6 25 18 2.2 1.4 4 ink;e -5 26 19.3 1 1 1 iv;e -8 22 13 1.8 1 1 apr;e 6 22 18 4 2.5 5.5 iv;e 6 24 18 3.4 1.5 4.8 gold;e 6 25 18 2.2 1.4 4 ink;e 7 26 19.3 1 1 1 iv;e 8 22 13 1.8 1 1 apr;l -2 23 12 0 23 11 0.85 ink;l 0 23 11 2 23 12 0.85 ink;e 0 0 31 14 14 6 slate;r 0 0 32 14 1.5 z gold;t 0 0 34 13 6 19 1 tea;r 0 0 47 19 1.6 z gold;e 0 0 47 18 18 1 wood;e 13 0 48 3 4 2 tea;l 13 -2 50 13 2 50 0.7 wood;e 11.26 6.5 48 3 4 2 tea;l 11.26 4.5 50 11.26 8.5 50 0.7 wood;e 6.5 11.26 48 3 4 2 tea;l 6.5 9.26 50 6.5 13.26 50 0.7 wood;e 0 13 48 3 4 2 tea;l 0 11 50 0 15 50 0.7 wood;e -6.5 11.26 48 3 4 2 tea;l -6.5 9.26 50 -6.5 13.26 50 0.7 wood;e -11.26 6.5 48 3 4 2 tea;l -11.26 4.5 50 -11.26 8.5 50 0.7 wood;e -13 0 48 3 4 2 tea;l -13 -2 50 -13 2 50 0.7 wood;e -11.26 -6.5 48 3 4 2 tea;l -11.26 -8.5 50 -11.26 -4.5 50 0.7 wood;e -6.5 -11.26 48 3 4 2 tea;l -6.5 -13.26 50 -6.5 -9.26 50 0.7 wood;e 0 -13 48 3 4 2 tea;l 0 -15 50 0 -11 50 0.7 wood;e 6.5 -11.26 48 3 4 2 tea;l 6.5 -13.26 50 6.5 -9.26 50 0.7 wood;e 11.26 -6.5 48 3 4 2 tea;l 11.26 -8.5 50 11.26 -4.5 50 0.7 wood;l 0 0 47 0 0 59 2 slate;e 0 0 58 4 4 3 gold;l 0 0 58 10 0 58 1.8 steel;l 10 0 58 17 0 62 1.8 steel;l 17 0 62 29 0 62 1.8 steel;e 29 0 62 3 3 2 gold;l 29 0 62 29 0 69 1.7 slate;e 29 0 70 5 5 6 wood","type":["G","F"],"voxelBounds":{"radius":48,"height":82}},
  {"id":234,"key":286,"style":"swell","recipe":"e 0 0 11 19 16 11 gold;f 0 12 5 low;k 11 0 19 5 6 3 wood;e 0 -4 21 5 5 5 lil;e 8.41 -4 25 5 5 5 lil;e 9.09 -4 29 5 5 5 lil;e 1.41 -4 33 5 5 5 lil;e -7.57 -4 37 5 5 5 lil;e -9.59 -4 41 5 5 5 lil;r 0 0 4 25 4 z ash;e 22 0 15 6 6 8 deep;e -19.82 9.55 15 6 6 8 deep;e -19.82 -9.55 15 6 6 8 deep;e -4.9 -21.45 15 6 6 8 deep;e 13.72 -17.2 15 6 6 8 deep;e 0 0 25 10 9 4 iv;e 0 0 28 6 6 6 sun;l 10 -4 21 14 -4 31 3 foam;l 14 -4 31 2 -4 39 3 foam;k 16 1 18 4 4 7 sun;e -20 -15 32 8 7 9 ash;e -10 -15 28 8 7 9 ash;e 0 -15 24 8 7 9 ash;e 10 -15 28 8 7 9 ash;e 20 -15 32 8 7 9 ash;e 0 -12 37 13 7 12 iv;e 0 -5 39 8 8 8 sun;k 5 -12 46 5 4 5 foam","type":["R","P"],"voxelBounds":{"radius":48,"height":82}},
  {"id":235,"key":288,"style":"iron","recipe":"a 6 -10.5 8 14 -15 10 1.6 wood;a 14 -15 10 17 -18 2 1.6 wood;a 6 -5.5 8 14 -7 10 1.6 wood;a 14 -7 10 17 -8 2 1.6 wood;a 6 -0.5 8 14 1 10 1.6 wood;a 14 1 10 17 2 2 1.6 wood;a 6 4.5 8 14 9 10 1.6 wood;a 14 9 10 17 12 2 1.6 wood;e 0 -5 10 12 15 9 clay;e 0 8 14 11 9 10 apr;f 0 14 4 stern;a 8 2 10 17 17 12 3 tea;k 17 18 12 6 8 5 red;k 13 24 13 3 5 3 red;l 0 -14 10 0 -22 18 4 clay;l 0 -22 18 0 -20 34 4 clay;l 0 -20 34 0 -7 43 4 clay;l 0 -7 43 0 3 40 4 clay;v 0 5 37 4 5 8 plum;a 17 -7 2 3 -7 41 3 wood;e 0 2 45 13 11 4 wood;e 0 1 54 10 10 10 lil;a 29 -1 8 6 -7 40 3 wood;a 28 2 7 28 -20 7 3 wood;r -28 -9 9 9 2 x tea;e -28 -9 9 4 4 4 gold;r 28 -9 9 9 2 x tea;e 28 -9 9 4 4 4 gold;l -27 -1 8 0 0 47 1.6 gold;l 0 0 47 27 -1 8 1.6 gold;k 8 3 58 5 5 6 plum","type":["P","D"],"voxelBounds":{"radius":48,"height":82}},
  {"id":236,"key":230,"style":"bolt","recipe":"b 0 0 8 11 30 4 4 deep;e 0 -26 16.12 8.1 2 8.34 sun;e 0 -25 16 7.72 2 8.25 sun;k 5.25 -25 21.75 1.5 1.8 1.4 ink;e 0 -24 15.88 7.41 2 8.16 sun;e 0 -23 15.76 7.19 2 8.07 sun;e 0 -22 15.64 7.05 2 7.98 sun;e 0 -21 15.52 7 2 7.89 sun;e 0 -20 15.4 7.04 2 7.8 sun;k 4.79 -20 20.8 1.5 1.8 1.4 ink;e 0 -19 15.28 7.17 2 7.71 sun;e 0 -18 15.16 7.38 2 7.62 sun;e 0 -17 15.04 7.68 2 7.53 sun;e 0 -16 14.92 8.05 2 7.44 sun;e 0 -15 14.8 8.49 2 7.35 sun;k 5.77 -15 19.85 1.5 1.8 1.4 ink;e 0 -14 14.68 8.98 2 7.26 sun;e 0 -13 14.56 9.52 2 7.17 sun;e 0 -12 14.44 10.09 2 7.08 sun;e 0 -11 14.32 10.68 2 6.99 sun;e 0 -10 14.2 11.28 2 6.9 sun;k 7.67 -10 18.9 1.5 1.8 1.4 ink;e 0 -9 14.08 11.88 2 6.81 sun;e 0 -8 13.96 12.45 2 6.72 sun;e 0 -7 13.84 12.99 2 6.63 sun;e 0 -6 13.72 13.49 2 6.54 sun;e 0 -5 13.6 13.93 2 6.45 sun;k 9.47 -5 17.95 1.5 1.8 1.4 ink;e 0 -4 13.48 14.3 2 6.36 sun;e 0 -3 13.36 14.6 2 6.27 sun;e 0 -2 13.24 14.82 2 6.18 sun;e 0 -1 13.12 14.96 2 6.09 sun;e 0 0 13 15 2 6 sun;k 10.2 0 17 1.5 1.8 1.4 ink;e 0 1 12.88 14.96 2 5.91 sun;e 0 2 12.76 14.82 2 5.82 sun;e 0 3 12.64 12.19 2 5.73 sun;e 0 4 12.52 11.92 2 5.64 sun;e 0 5 12.4 11.65 2 5.55 sun;k 7.92 5 16.05 1.5 1.8 1.4 ink;e 0 6 12.28 11.38 2 5.46 sun;e 0 7 12.16 11.11 2 5.37 sun;e 0 8 12.04 10.84 2 5.28 sun;e 0 9 11.92 10.57 2 5.19 sun;e 0 10 11.8 10.3 2 5.1 sun;k 7 10 15.1 1.5 1.8 1.4 ink;e 0 11 11.68 10.03 2 5.01 sun;e 0 12 11.56 9.76 2 4.92 sun;e 0 13 11.44 9.49 2 4.83 sun;e 0 14 11.32 9.22 2 4.74 sun;e 0 15 11.2 8.95 2 4.65 sun;k 6.09 15 14.15 1.5 1.8 1.4 ink;e 0 16 11.08 8.68 2 4.56 sun;e 0 17 10.96 8.41 2 4.47 sun;e 0 18 10.84 8.14 2 4.38 sun;e 0 19 10.72 7.87 2 4.29 sun;e 0 20 10.6 7.6 2 4.2 sun;k 5.17 20 13.2 1.5 1.8 1.4 ink;e 0 21 10.48 7.33 2 4.11 sun;e 0 22 10.36 7.06 2 4.02 sun;e 0 23 10.24 6.79 2 3.93 sun;e 0 24 10.12 6.52 2 3.84 sun;e 0 25 10 6.25 2 3.75 sun;k 4.25 25 12.25 1.5 1.8 1.4 ink;e 0 26 9.88 5.98 2 3.66 sun;e 0 27 9.76 5.71 2 3.57 sun;e 0 28 9.64 5.44 2 3.48 sun;e 0 29 9.52 5.17 2 3.39 sun;e 0 30 9.4 4.9 2 3.3 sun;k 3.33 30 11.3 1.5 1.8 1.4 ink;e 0 31 9.28 4.63 2 3.21 sun;e 0 32 9.16 4.36 2 3.12 sun;e 0 33 9.04 4.09 2 3.03 sun;l -20 -20 11 20 -20 11 2.5 slate;k 20 -20 11 6.5 11 11 ink;k 16 -20 11 2 11 11 deep;k 17 -20 11 2 11 11 deep;k 18 -20 11 2 11 11 deep;k 19 -20 11 2 11 11 deep;k 20 -20 11 2 11 11 deep;k 21 -20 11 2 11 11 deep;k 22 -20 11 2 11 11 deep;k 23 -20 11 2 11 11 deep;k 24 -20 11 2 11 11 deep;k 26 -20 11 1.5 7.04 7.04 gold;k 27 -20 11 1 3.96 3.96 steel;r -25 -20 11 8.91 1 x iv;r 25 -20 11 8.91 1 x iv;l -20 21 9 20 21 9 2.5 slate;k 20 21 9 6.5 9 9 ink;k 16 21 9 2 9 9 deep;k 17 21 9 2 9 9 deep;k 18 21 9 2 9 9 deep;k 19 21 9 2 9 9 deep;k 20 21 9 2 9 9 deep;k 21 21 9 2 9 9 deep;k 22 21 9 2 9 9 deep;k 23 21 9 2 9 9 deep;k 24 21 9 2 9 9 deep;k 26 21 9 1.5 5.76 5.76 gold;k 27 21 9 1 3.24 3.24 steel;r -25 21 9 7.29 1 x iv;r 25 21 9 7.29 1 x iv;b 0 34 5 17 3 1.5 1 deep;k 17 34 6 1 4 3 red;k 9 -27 20 2 3 9 deep;b 0 -27 29 22 4 2 1 red;b -14 -27 29 2 4 2 1 iv;b -7 -27 29 2 4 2 1 iv;b 0 -27 29 2 4 2 1 iv;b 7 -27 29 2 4 2 1 iv;b 14 -27 29 2 4 2 1 iv;e 0 2 24 12 11 10 sun;k 8 0 32 4 4 4 deep;k 8 3 32 2 2 2 apr;k 4 10 22 5 4 4 iv;f 0 26 5 grin;e 0 14 24 2 1.5 1.5 ink;l -6 11 26 -7 12 22 1.1 deep;l 6 11 26 7 12 22 1.1 deep","type":["N","M"],"voxelBounds":{"radius":48,"height":82}},
  {"id":237,"key":252,"style":"swell","recipe":"e 0 0 32 21 18 21 sea;e 0 7 30 14 14 12 foam;f 0 34 5 wow;k 16 0 32 5 7 3 sun;k 5 -19 32 6 4 8 sky;k 8 -2 42 3 4 3 deep;l 14 0 32 26 0 32 2 steel;e 26 0 32 3.5 3.5 3.5 red;l 11.33 0 40.23 21.03 0 48.46 2 steel;e 21.03 0 48.46 3.5 3.5 3.5 red;l 4.33 0 45.31 8.03 0 58.63 2 steel;e 8.03 0 58.63 3.5 3.5 3.5 red;l -4.33 0 45.31 -8.03 0 58.63 2 steel;e -8.03 0 58.63 3.5 3.5 3.5 red;l -11.33 0 40.23 -21.03 0 48.46 2 steel;e -21.03 0 48.46 3.5 3.5 3.5 red;l -14 0 32 -26 0 32 2 steel;e -26 0 32 3.5 3.5 3.5 red;l -11.33 0 23.77 -21.03 0 15.54 2 steel;e -21.03 0 15.54 3.5 3.5 3.5 red;l -4.33 0 18.69 -8.03 0 15 2 steel;e -8.03 0 15 3.5 3.5 3.5 red;l 4.33 0 18.69 8.03 0 15 2 steel;e 8.03 0 15 3.5 3.5 3.5 red;l 11.33 0 23.77 21.03 0 15.54 2 steel;e 21.03 0 15.54 3.5 3.5 3.5 red;r 0 0 3 3 1.6 y deep;r 0 0 7 3 1.6 x deep;r 0 0 11 3 1.6 y deep;r 0 0 20 18 2 z steel;l 15 0 32 31 0 38 3 steel;e 31 0 38 4 4 4 red;l -15 0 32 -31 0 38 3 steel;e -31 0 38 4 4 4 red;l -10.61 -10.61 32 -21.92 -21.92 38 3 steel;e -21.92 -21.92 38 4 4 4 red;l 0 -15 32 0 -31 38 3 steel;e 0 -31 38 4 4 4 red;l 10.61 -10.61 32 21.92 -21.92 38 3 steel;e 21.92 -21.92 38 4 4 4 red;a 3 0 10 16 0 2 2.4 deep;k 17 0 4 4 4 4 steel","type":["P","M"],"voxelBounds":{"radius":48,"height":82}},
  {"id":238,"key":239,"style":"echo","recipe":"l 0 0 1 0 0 6 1.5 deep;e 0 0 13 17 7 12 wood;e 0 0 35 14 7 10 wood;e 0 1 23 8 6 9 wood;l -8.24 6 3 8.24 6 3 1.6 clay;k 8.24 6 3 1.7 2 1.7 gold;l -9.9 6 4 9.9 6 4 1.6 clay;k 9.9 6 4 1.7 2 1.7 gold;l -11.2 6 5 11.2 6 5 1.6 clay;k 11.2 6 5 1.7 2 1.7 gold;l -12.26 6 6 12.26 6 6 1.6 clay;k 12.26 6 6 1.7 2 1.7 gold;l -13.13 6 7 13.13 6 7 1.6 clay;k 13.13 6 7 1.7 2 1.7 gold;l -13.86 6 8 13.86 6 8 1.6 clay;k 13.86 6 8 1.7 2 1.7 gold;l -14.46 6 9 14.46 6 9 1.6 clay;k 14.46 6 9 1.7 2 1.7 gold;l -14.94 6 10 14.94 6 10 1.6 clay;k 14.94 6 10 1.7 2 1.7 gold;l -15.33 6 11 15.33 6 11 1.6 clay;k 15.33 6 11 1.7 2 1.7 gold;l -15.63 6 12 15.63 6 12 1.6 clay;k 15.63 6 12 1.7 2 1.7 gold;l -15.84 6 13 15.84 6 13 1.6 clay;k 15.84 6 13 1.7 2 1.7 gold;l -15.96 6 14 15.96 6 14 1.6 clay;k 15.96 6 14 1.7 2 1.7 gold;l -16 6 15 16 6 15 1.6 clay;k 16 6 15 1.7 2 1.7 gold;l -15.96 6 16 15.96 6 16 1.6 clay;k 15.96 6 16 1.7 2 1.7 gold;l -15.84 6 17 15.84 6 17 1.6 clay;k 15.84 6 17 1.7 2 1.7 gold;l -14.8 6 18 14.8 6 18 1.6 clay;k 14.8 6 18 1.7 2 1.7 gold;l -13.5 6 19 13.5 6 19 1.6 clay;k 13.5 6 19 1.7 2 1.7 gold;l -12.2 6 20 12.2 6 20 1.6 clay;k 12.2 6 20 1.7 2 1.7 gold;l -10.9 6 21 10.9 6 21 1.6 clay;k 10.9 6 21 1.7 2 1.7 gold;l -9.6 6 22 9.6 6 22 1.6 clay;k 9.6 6 22 1.7 2 1.7 gold;l -6.93 6 23 6.93 6 23 1.6 clay;k 6.93 6 23 1.7 2 1.7 gold;l -7 6 24 7 6 24 1.6 clay;k 7 6 24 1.7 2 1.7 gold;l -8.3 6 25 8.3 6 25 1.6 clay;k 8.3 6 25 1.7 2 1.7 gold;l -9.6 6 26 9.6 6 26 1.6 clay;k 9.6 6 26 1.7 2 1.7 gold;l -10.9 6 27 10.9 6 27 1.6 clay;k 10.9 6 27 1.7 2 1.7 gold;l -11.53 6 28 11.53 6 28 1.6 clay;k 11.53 6 28 1.7 2 1.7 gold;l -12 6 29 12 6 29 1.6 clay;k 12 6 29 1.7 2 1.7 gold;l -12.37 6 30 12.37 6 30 1.6 clay;k 12.37 6 30 1.7 2 1.7 gold;l -12.65 6 31 12.65 6 31 1.6 clay;k 12.65 6 31 1.7 2 1.7 gold;l -12.85 6 32 12.85 6 32 1.6 clay;k 12.85 6 32 1.7 2 1.7 gold;l -12.96 6 33 12.96 6 33 1.6 clay;k 12.96 6 33 1.7 2 1.7 gold;l -13 6 34 13 6 34 1.6 clay;k 13 6 34 1.7 2 1.7 gold;l -12.96 6 35 12.96 6 35 1.6 clay;k 12.96 6 35 1.7 2 1.7 gold;l -12.85 6 36 12.85 6 36 1.6 clay;k 12.85 6 36 1.7 2 1.7 gold;l -12.65 6 37 12.65 6 37 1.6 clay;k 12.65 6 37 1.7 2 1.7 gold;l -12.37 6 38 12.37 6 38 1.6 clay;k 12.37 6 38 1.7 2 1.7 gold;l -12 6 39 12 6 39 1.6 clay;k 12 6 39 1.7 2 1.7 gold;l -11.53 6 40 11.53 6 40 1.6 clay;k 11.53 6 40 1.7 2 1.7 gold;l -10.95 6 41 10.95 6 41 1.6 clay;k 10.95 6 41 1.7 2 1.7 gold;l -10.25 6 42 10.25 6 42 1.6 clay;k 10.25 6 42 1.7 2 1.7 gold;l 0 0 31 0 0 65 3.4 tea;e 0 0 68 5 4 6 wood;l 0 0 57 -7 0 57 1.3 deep;e -7 0 57 2 2 2 ink;l 0 0 60 7 0 60 1.3 deep;e 7 0 60 2 2 2 ink;l 0 0 63 -7 0 63 1.3 deep;e -7 0 63 2 2 2 ink;l 0 0 66 7 0 66 1.3 deep;e 7 0 66 2 2 2 ink;b 0 6 44 3 2 14 1 deep;b 0 8 21 7 2 1.6 1 tan;l -6 8 29 -9 8 28 1 ink;l -9 8 28 -7 8 17 1 ink;l -7 8 17 -10 8 16 1 ink;l 6 8 29 9 8 28 1 ink;l 9 8 28 7 8 17 1 ink;l 7 8 17 10 8 16 1 ink;l -2 10 11 -1.6 8 58 0.7 iv;l 0 10 11 0 8 58 0.7 iv;l 2 10 11 1.6 8 58 0.7 iv;e 0 9 10 11 5 8 tan;f 0 10 5 wow;l -26 12 17 24 12 41 1.5 wood;l -26 12 14 24 12 38 0.8 iv;l -26 12 14 -20 12 18 2 deep;l 24 12 38 24 12 41 1 tea;l -12 2 25 -19 5 22 2 wood;l -19 5 22 -17 12 21 2 wood;l 12 2 25 19 5 22 2 wood;l 19 5 22 17 12 37 2 wood","type":["B","S"],"voxelBounds":{"radius":48,"height":82}},
  {"id":239,"key":233,"style":"spiral","recipe":"e 0 0 21 22 21 21 tea;t 0 0 1 6 15 19 1 wood;t 0 0 32 9 18 18 1 clay;r 0 0 40 18 2 z wood;e 0 0 41 17 17 2 sun;r 0 0 39 18 2 z gold;l 0 18 40 0 20.34 28 2 sun;e 0 20.34 28 2.2 2.2 2.4 gold;l 4.31 17.48 40 4.87 19.75 36 2 sun;e 4.87 19.75 36 2.2 2.2 2.4 gold;l 8.37 15.94 40 9.45 18.01 36 2 sun;e 9.45 18.01 36 2.2 2.2 2.4 gold;l 11.94 13.47 40 13.49 15.22 36 2 sun;e 13.49 15.22 36 2.2 2.2 2.4 gold;l 14.81 10.23 40 16.74 11.55 36 2 sun;e 16.74 11.55 36 2.2 2.2 2.4 gold;l 16.83 6.38 40 19.02 7.21 28 2 sun;e 19.02 7.21 28 2.2 2.2 2.4 gold;l 17.87 2.17 40 20.19 2.45 36 2 sun;e 20.19 2.45 36 2.2 2.2 2.4 gold;l 17.87 -2.17 40 20.19 -2.45 36 2 sun;e 20.19 -2.45 36 2.2 2.2 2.4 gold;l 16.83 -6.38 40 19.02 -7.21 36 2 sun;e 19.02 -7.21 36 2.2 2.2 2.4 gold;l 14.81 -10.23 40 16.74 -11.55 36 2 sun;e 16.74 -11.55 36 2.2 2.2 2.4 gold;l 11.94 -13.47 40 13.49 -15.22 28 2 sun;e 13.49 -15.22 28 2.2 2.2 2.4 gold;l 8.37 -15.94 40 9.45 -18.01 36 2 sun;e 9.45 -18.01 36 2.2 2.2 2.4 gold;l 4.31 -17.48 40 4.87 -19.75 36 2 sun;e 4.87 -19.75 36 2.2 2.2 2.4 gold;l 0 -18 40 0 -20.34 36 2 sun;e 0 -20.34 36 2.2 2.2 2.4 gold;l -4.31 -17.48 40 -4.87 -19.75 36 2 sun;e -4.87 -19.75 36 2.2 2.2 2.4 gold;l -8.37 -15.94 40 -9.45 -18.01 28 2 sun;e -9.45 -18.01 28 2.2 2.2 2.4 gold;l -11.94 -13.47 40 -13.49 -15.22 36 2 sun;e -13.49 -15.22 36 2.2 2.2 2.4 gold;l -14.81 -10.23 40 -16.74 -11.55 36 2 sun;e -16.74 -11.55 36 2.2 2.2 2.4 gold;l -16.83 -6.38 40 -19.02 -7.21 36 2 sun;e -19.02 -7.21 36 2.2 2.2 2.4 gold;l -17.87 -2.17 40 -20.19 -2.45 36 2 sun;e -20.19 -2.45 36 2.2 2.2 2.4 gold;l -17.87 2.17 40 -20.19 2.45 28 2 sun;e -20.19 2.45 28 2.2 2.2 2.4 gold;l -16.83 6.38 40 -19.02 7.21 36 2 sun;e -19.02 7.21 36 2.2 2.2 2.4 gold;l -14.81 10.23 40 -16.74 11.55 36 2 sun;e -16.74 11.55 36 2.2 2.2 2.4 gold;l -11.94 13.47 40 -13.49 15.22 36 2 sun;e -13.49 15.22 36 2.2 2.2 2.4 gold;l -8.37 15.94 40 -9.45 18.01 36 2 sun;e -9.45 18.01 36 2.2 2.2 2.4 gold;l -4.31 17.48 40 -4.87 19.75 28 2 sun;e -4.87 19.75 28 2.2 2.2 2.4 gold;e 0 17 19 13 7 11 gold;k 7 22 18 2 1.5 1.4 pink;f 0 19 5 wink;l -8 20 9 8 20 9 1 deep;l -8 20 11 8 20 11 1 sun;l -8 20 13 8 20 13 1 deep;l 5 0 39 29 0 66 2 wood;l 18 0 54 23 0 49 1.4 tan;l 18 0 54 22.87 1.56 49.13 1.4 tan;l 18 0 54 22.5 3.04 49.5 1.4 tan;l 18 0 54 21.91 4.36 50.09 1.4 tan;l 18 0 54 21.12 5.47 50.88 1.4 tan;l 18 0 54 20.17 6.31 51.83 1.4 tan;l 18 0 54 19.11 6.82 52.89 1.4 tan;l 18 0 54 18 7 54 1.4 tan;l 18 0 54 16.89 6.82 55.11 1.4 tan;l 18 0 54 15.83 6.31 56.17 1.4 tan;l 18 0 54 14.88 5.47 57.12 1.4 tan;l 18 0 54 14.09 4.36 57.91 1.4 tan;l 18 0 54 13.5 3.04 58.5 1.4 tan;l 18 0 54 13.13 1.56 58.87 1.4 tan;l 18 0 54 13 0 59 1.4 tan;l 18 0 54 13.13 -1.56 58.87 1.4 tan;l 18 0 54 13.5 -3.04 58.5 1.4 tan;l 18 0 54 14.09 -4.36 57.91 1.4 tan;l 18 0 54 14.88 -5.47 57.12 1.4 tan;l 18 0 54 15.83 -6.31 56.17 1.4 tan;l 18 0 54 16.89 -6.82 55.11 1.4 tan;l 18 0 54 18 -7 54 1.4 tan;l 18 0 54 19.11 -6.82 52.89 1.4 tan;l 18 0 54 20.17 -6.31 51.83 1.4 tan;l 18 0 54 21.12 -5.47 50.88 1.4 tan;l 18 0 54 21.91 -4.36 50.09 1.4 tan;l 18 0 54 22.5 -3.04 49.5 1.4 tan;l 18 0 54 22.87 -1.56 49.13 1.4 tan;l 20.6 0 56.9 25.6 0 51.9 1.4 tan;l 20.6 0 56.9 25.47 1.56 52.03 1.4 tan;l 20.6 0 56.9 25.1 3.04 52.4 1.4 tan;l 20.6 0 56.9 24.51 4.36 52.99 1.4 tan;l 20.6 0 56.9 23.72 5.47 53.78 1.4 tan;l 20.6 0 56.9 22.77 6.31 54.73 1.4 tan;l 20.6 0 56.9 21.71 6.82 55.79 1.4 tan;l 20.6 0 56.9 20.6 7 56.9 1.4 tan;l 20.6 0 56.9 19.49 6.82 58.01 1.4 tan;l 20.6 0 56.9 18.43 6.31 59.07 1.4 tan;l 20.6 0 56.9 17.48 5.47 60.02 1.4 tan;l 20.6 0 56.9 16.69 4.36 60.81 1.4 tan;l 20.6 0 56.9 16.1 3.04 61.4 1.4 tan;l 20.6 0 56.9 15.73 1.56 61.77 1.4 tan;l 20.6 0 56.9 15.6 0 61.9 1.4 tan;l 20.6 0 56.9 15.73 -1.56 61.77 1.4 tan;l 20.6 0 56.9 16.1 -3.04 61.4 1.4 tan;l 20.6 0 56.9 16.69 -4.36 60.81 1.4 tan;l 20.6 0 56.9 17.48 -5.47 60.02 1.4 tan;l 20.6 0 56.9 18.43 -6.31 59.07 1.4 tan;l 20.6 0 56.9 19.49 -6.82 58.01 1.4 tan;l 20.6 0 56.9 20.6 -7 56.9 1.4 tan;l 20.6 0 56.9 21.71 -6.82 55.79 1.4 tan;l 20.6 0 56.9 22.77 -6.31 54.73 1.4 tan;l 20.6 0 56.9 23.72 -5.47 53.78 1.4 tan;l 20.6 0 56.9 24.51 -4.36 52.99 1.4 tan;l 20.6 0 56.9 25.1 -3.04 52.4 1.4 tan;l 20.6 0 56.9 25.47 -1.56 52.03 1.4 tan;l 23.2 0 59.8 28.2 0 54.8 1.4 tan;l 23.2 0 59.8 28.07 1.56 54.93 1.4 tan;l 23.2 0 59.8 27.7 3.04 55.3 1.4 tan;l 23.2 0 59.8 27.11 4.36 55.89 1.4 tan;l 23.2 0 59.8 26.32 5.47 56.68 1.4 tan;l 23.2 0 59.8 25.37 6.31 57.63 1.4 tan;l 23.2 0 59.8 24.31 6.82 58.69 1.4 tan;l 23.2 0 59.8 23.2 7 59.8 1.4 tan;l 23.2 0 59.8 22.09 6.82 60.91 1.4 tan;l 23.2 0 59.8 21.03 6.31 61.97 1.4 tan;l 23.2 0 59.8 20.08 5.47 62.92 1.4 tan;l 23.2 0 59.8 19.29 4.36 63.71 1.4 tan;l 23.2 0 59.8 18.7 3.04 64.3 1.4 tan;l 23.2 0 59.8 18.33 1.56 64.67 1.4 tan;l 23.2 0 59.8 18.2 0 64.8 1.4 tan;l 23.2 0 59.8 18.33 -1.56 64.67 1.4 tan;l 23.2 0 59.8 18.7 -3.04 64.3 1.4 tan;l 23.2 0 59.8 19.29 -4.36 63.71 1.4 tan;l 23.2 0 59.8 20.08 -5.47 62.92 1.4 tan;l 23.2 0 59.8 21.03 -6.31 61.97 1.4 tan;l 23.2 0 59.8 22.09 -6.82 60.91 1.4 tan;l 23.2 0 59.8 23.2 -7 59.8 1.4 tan;l 23.2 0 59.8 24.31 -6.82 58.69 1.4 tan;l 23.2 0 59.8 25.37 -6.31 57.63 1.4 tan;l 23.2 0 59.8 26.32 -5.47 56.68 1.4 tan;l 23.2 0 59.8 27.11 -4.36 55.89 1.4 tan;l 23.2 0 59.8 27.7 -3.04 55.3 1.4 tan;l 23.2 0 59.8 28.07 -1.56 54.93 1.4 tan;l 25.8 0 62.7 30.8 0 57.7 1.4 tan;l 25.8 0 62.7 30.67 1.56 57.83 1.4 tan;l 25.8 0 62.7 30.3 3.04 58.2 1.4 tan;l 25.8 0 62.7 29.71 4.36 58.79 1.4 tan;l 25.8 0 62.7 28.92 5.47 59.58 1.4 tan;l 25.8 0 62.7 27.97 6.31 60.53 1.4 tan;l 25.8 0 62.7 26.91 6.82 61.59 1.4 tan;l 25.8 0 62.7 25.8 7 62.7 1.4 tan;l 25.8 0 62.7 24.69 6.82 63.81 1.4 tan;l 25.8 0 62.7 23.63 6.31 64.87 1.4 tan;l 25.8 0 62.7 22.68 5.47 65.82 1.4 tan;l 25.8 0 62.7 21.89 4.36 66.61 1.4 tan;l 25.8 0 62.7 21.3 3.04 67.2 1.4 tan;l 25.8 0 62.7 20.93 1.56 67.57 1.4 tan;l 25.8 0 62.7 20.8 0 67.7 1.4 tan;l 25.8 0 62.7 20.93 -1.56 67.57 1.4 tan;l 25.8 0 62.7 21.3 -3.04 67.2 1.4 tan;l 25.8 0 62.7 21.89 -4.36 66.61 1.4 tan;l 25.8 0 62.7 22.68 -5.47 65.82 1.4 tan;l 25.8 0 62.7 23.63 -6.31 64.87 1.4 tan;l 25.8 0 62.7 24.69 -6.82 63.81 1.4 tan;l 25.8 0 62.7 25.8 -7 62.7 1.4 tan;l 25.8 0 62.7 26.91 -6.82 61.59 1.4 tan;l 25.8 0 62.7 27.97 -6.31 60.53 1.4 tan;l 25.8 0 62.7 28.92 -5.47 59.58 1.4 tan;l 25.8 0 62.7 29.71 -4.36 58.79 1.4 tan;l 25.8 0 62.7 30.3 -3.04 58.2 1.4 tan;l 25.8 0 62.7 30.67 -1.56 57.83 1.4 tan;l 28.4 0 65.6 33.4 0 60.6 1.4 tan;l 28.4 0 65.6 33.27 1.56 60.73 1.4 tan;l 28.4 0 65.6 32.9 3.04 61.1 1.4 tan;l 28.4 0 65.6 32.31 4.36 61.69 1.4 tan;l 28.4 0 65.6 31.52 5.47 62.48 1.4 tan;l 28.4 0 65.6 30.57 6.31 63.43 1.4 tan;l 28.4 0 65.6 29.51 6.82 64.49 1.4 tan;l 28.4 0 65.6 28.4 7 65.6 1.4 tan;l 28.4 0 65.6 27.29 6.82 66.71 1.4 tan;l 28.4 0 65.6 26.23 6.31 67.77 1.4 tan;l 28.4 0 65.6 25.28 5.47 68.72 1.4 tan;l 28.4 0 65.6 24.49 4.36 69.51 1.4 tan;l 28.4 0 65.6 23.9 3.04 70.1 1.4 tan;l 28.4 0 65.6 23.53 1.56 70.47 1.4 tan;l 28.4 0 65.6 23.4 0 70.6 1.4 tan;l 28.4 0 65.6 23.53 -1.56 70.47 1.4 tan;l 28.4 0 65.6 23.9 -3.04 70.1 1.4 tan;l 28.4 0 65.6 24.49 -4.36 69.51 1.4 tan;l 28.4 0 65.6 25.28 -5.47 68.72 1.4 tan;l 28.4 0 65.6 26.23 -6.31 67.77 1.4 tan;l 28.4 0 65.6 27.29 -6.82 66.71 1.4 tan;l 28.4 0 65.6 28.4 -7 65.6 1.4 tan;l 28.4 0 65.6 29.51 -6.82 64.49 1.4 tan;l 28.4 0 65.6 30.57 -6.31 63.43 1.4 tan;l 28.4 0 65.6 31.52 -5.47 62.48 1.4 tan;l 28.4 0 65.6 32.31 -4.36 61.69 1.4 tan;l 28.4 0 65.6 32.9 -3.04 61.1 1.4 tan;l 28.4 0 65.6 33.27 -1.56 60.73 1.4 tan;l 14 2 54 14 2 43 1.5 sun","type":["B","V"],"voxelBounds":{"radius":48,"height":82}},
  {"id":240,"key":236,"style":"iron","recipe":"e -13 -23 8 6 2 8 ink;e -13 -22 8 6 2 8 ink;e -13 -21 8 6 2 8 ink;e -13 -20 8 6 2 8 ink;e -13 -19 8 6 2 8 ink;e -13 -18 8 6 2 8 ink;e -13 -17 8 6 2 8 ink;e -13 -16 8 6 2 8 ink;e -13 -15 8 6 2 8 ink;e -13 -14 8 6 2 8 ink;e -13 -13 8 6 2 8 ink;e -13 -12 8 6 2 8 ink;e -13 -11 8 6 2 8 ink;e -13 -10 8 6 2 8 ink;e -13 -9 8 6 2 8 ink;e -13 -8 8 6 2 8 ink;e -13 -7 8 6 2 8 ink;e -13 -6 8 6 2 8 ink;e -13 -5 8 6 2 8 ink;e -13 -4 8 6 2 8 ink;e -13 -3 8 6 2 8 ink;e -13 -2 8 6 2 8 ink;e -13 -1 8 6 2 8 ink;e -13 0 8 6 2 8 ink;e -13 1 8 6 2 8 ink;e -13 2 8 6 2 8 ink;e -13 3 8 6 2 8 ink;e -13 4 8 6 2 8 ink;e -13 5 8 6 2 8 ink;e -13 6 8 6 2 8 ink;e -13 7 8 6 2 8 ink;e -13 8 8 6 2 8 ink;e -13 9 8 6 2 8 ink;e -13 10 8 6 2 8 ink;e -13 11 8 6 2 8 ink;l -18 -23 15 -8 -23 15 1.3 slate;e -18 -23 3 1.5 1 3 slate;e -18 -23 8 1.5 1 3 slate;e -18 -23 13 1.5 1 3 slate;l -18 -19 15 -8 -19 15 1.3 slate;e -18 -19 3 1.5 1 3 slate;e -18 -19 8 1.5 1 3 slate;e -18 -19 13 1.5 1 3 slate;l -18 -15 15 -8 -15 15 1.3 slate;e -18 -15 3 1.5 1 3 slate;e -18 -15 8 1.5 1 3 slate;e -18 -15 13 1.5 1 3 slate;l -18 -11 15 -8 -11 15 1.3 slate;e -18 -11 3 1.5 1 3 slate;e -18 -11 8 1.5 1 3 slate;e -18 -11 13 1.5 1 3 slate;l -18 -7 15 -8 -7 15 1.3 slate;e -18 -7 3 1.5 1 3 slate;e -18 -7 8 1.5 1 3 slate;e -18 -7 13 1.5 1 3 slate;l -18 -3 15 -8 -3 15 1.3 slate;e -18 -3 3 1.5 1 3 slate;e -18 -3 8 1.5 1 3 slate;e -18 -3 13 1.5 1 3 slate;l -18 1 15 -8 1 15 1.3 slate;e -18 1 3 1.5 1 3 slate;e -18 1 8 1.5 1 3 slate;e -18 1 13 1.5 1 3 slate;l -18 5 15 -8 5 15 1.3 slate;e -18 5 3 1.5 1 3 slate;e -18 5 8 1.5 1 3 slate;e -18 5 13 1.5 1 3 slate;l -18 9 15 -8 9 15 1.3 slate;e -18 9 3 1.5 1 3 slate;e -18 9 8 1.5 1 3 slate;e -18 9 13 1.5 1 3 slate;e -19 -22 8 1.5 3.5 4 steel;e -19 -14 8 1.5 3.5 4 steel;e -19 -6 8 1.5 3.5 4 steel;e -19 2 8 1.5 3.5 4 steel;e -19 10 8 1.5 3.5 4 steel;e 13 -23 8 6 2 8 ink;e 13 -22 8 6 2 8 ink;e 13 -21 8 6 2 8 ink;e 13 -20 8 6 2 8 ink;e 13 -19 8 6 2 8 ink;e 13 -18 8 6 2 8 ink;e 13 -17 8 6 2 8 ink;e 13 -16 8 6 2 8 ink;e 13 -15 8 6 2 8 ink;e 13 -14 8 6 2 8 ink;e 13 -13 8 6 2 8 ink;e 13 -12 8 6 2 8 ink;e 13 -11 8 6 2 8 ink;e 13 -10 8 6 2 8 ink;e 13 -9 8 6 2 8 ink;e 13 -8 8 6 2 8 ink;e 13 -7 8 6 2 8 ink;e 13 -6 8 6 2 8 ink;e 13 -5 8 6 2 8 ink;e 13 -4 8 6 2 8 ink;e 13 -3 8 6 2 8 ink;e 13 -2 8 6 2 8 ink;e 13 -1 8 6 2 8 ink;e 13 0 8 6 2 8 ink;e 13 1 8 6 2 8 ink;e 13 2 8 6 2 8 ink;e 13 3 8 6 2 8 ink;e 13 4 8 6 2 8 ink;e 13 5 8 6 2 8 ink;e 13 6 8 6 2 8 ink;e 13 7 8 6 2 8 ink;e 13 8 8 6 2 8 ink;e 13 9 8 6 2 8 ink;e 13 10 8 6 2 8 ink;e 13 11 8 6 2 8 ink;l 8 -23 15 18 -23 15 1.3 slate;e 18 -23 3 1.5 1 3 slate;e 18 -23 8 1.5 1 3 slate;e 18 -23 13 1.5 1 3 slate;l 8 -19 15 18 -19 15 1.3 slate;e 18 -19 3 1.5 1 3 slate;e 18 -19 8 1.5 1 3 slate;e 18 -19 13 1.5 1 3 slate;l 8 -15 15 18 -15 15 1.3 slate;e 18 -15 3 1.5 1 3 slate;e 18 -15 8 1.5 1 3 slate;e 18 -15 13 1.5 1 3 slate;l 8 -11 15 18 -11 15 1.3 slate;e 18 -11 3 1.5 1 3 slate;e 18 -11 8 1.5 1 3 slate;e 18 -11 13 1.5 1 3 slate;l 8 -7 15 18 -7 15 1.3 slate;e 18 -7 3 1.5 1 3 slate;e 18 -7 8 1.5 1 3 slate;e 18 -7 13 1.5 1 3 slate;l 8 -3 15 18 -3 15 1.3 slate;e 18 -3 3 1.5 1 3 slate;e 18 -3 8 1.5 1 3 slate;e 18 -3 13 1.5 1 3 slate;l 8 1 15 18 1 15 1.3 slate;e 18 1 3 1.5 1 3 slate;e 18 1 8 1.5 1 3 slate;e 18 1 13 1.5 1 3 slate;l 8 5 15 18 5 15 1.3 slate;e 18 5 3 1.5 1 3 slate;e 18 5 8 1.5 1 3 slate;e 18 5 13 1.5 1 3 slate;l 8 9 15 18 9 15 1.3 slate;e 18 9 3 1.5 1 3 slate;e 18 9 8 1.5 1 3 slate;e 18 9 13 1.5 1 3 slate;e 19 -22 8 1.5 3.5 4 steel;e 19 -14 8 1.5 3.5 4 steel;e 19 -6 8 1.5 3.5 4 steel;e 19 2 8 1.5 3.5 4 steel;e 19 10 8 1.5 3.5 4 steel;t 0 -6 13 7 14 14 1 slate;b 0 -9 23 19 17 5 3 gold;b 0 -19 30 18 7 6 3 sun;l -14 -26 26 14 -26 26 1 slate;l -14 -26 28 14 -26 28 1 slate;l -14 -26 30 14 -26 30 1 slate;l -14 -26 32 14 -26 32 1 slate;l -14 -26 34 14 -26 34 1 slate;b -10 -4 37 10 11 12 3 sea;b -10 -4 48 11 12 2 2 gold;b -10 6 38 9 2 7 2 ice;e -16 8 39 4 3 4 iv;e -16 10 39 2 1.8 2.4 deep;e -4 8 39 4 3 4 iv;e -4 10 39 2 1.8 2.4 deep;e -10 11 32 7 6 3 tea;e -10 11 35 7 6 2 tan;l -16 15 34 -4 15 34 1 wood;l 9 -4 27 9 9 62 4.2 sun;l 9 9 62 9 30 38 4.2 sun;l 9 30 38 9 32 16 4.2 sun;l 9 5 26 9 13 50 2 steel;l 9 13 62 9 31 43 1.7 slate;l 4 -4 27 14 -4 27 4 slate;l 3 -4 27 15 -4 27 2.3 gold;l 4 9 62 14 9 62 4 slate;l 3 9 62 15 9 62 2.3 gold;l 4 30 38 14 30 38 4 slate;l 3 30 38 15 30 38 2.3 gold;l 4 32 16 14 32 16 4 slate;l 3 32 16 15 32 16 2.3 gold;l 0 26 4 18 26 4 1.5 slate;l 0 26 4 0 30 15 1.5 steel;l 18 26 4 18 30 15 1.5 steel;l 0 27.05 4.05 18 27.05 4.05 1.5 slate;l 0 27.05 4.05 0 30 15 1.5 steel;l 18 27.05 4.05 18 30 15 1.5 steel;l 0 28.08 4.22 18 28.08 4.22 1.5 slate;l 0 28.08 4.22 0 30 15 1.5 steel;l 18 28.08 4.22 18 30 15 1.5 steel;l 0 29.09 4.49 18 29.09 4.49 1.5 slate;l 0 29.09 4.49 0 30 15 1.5 steel;l 18 29.09 4.49 18 30 15 1.5 steel;l 0 30.07 4.86 18 30.07 4.86 1.5 slate;l 0 30.07 4.86 0 30 15 1.5 steel;l 18 30.07 4.86 18 30 15 1.5 steel;l 0 31 5.34 18 31 5.34 1.5 slate;l 0 31 5.34 0 30 15 1.5 steel;l 18 31 5.34 18 30 15 1.5 steel;l 0 31.88 5.91 18 31.88 5.91 1.5 slate;l 0 31.88 5.91 0 30 15 1.5 steel;l 18 31.88 5.91 18 30 15 1.5 steel;l 0 32.69 6.57 18 32.69 6.57 1.5 slate;l 0 32.69 6.57 0 30 15 1.5 steel;l 18 32.69 6.57 18 30 15 1.5 steel;l 0 33.43 7.31 18 33.43 7.31 1.5 slate;l 0 33.43 7.31 0 30 15 1.5 steel;l 18 33.43 7.31 18 30 15 1.5 steel;l 0 34.09 8.12 18 34.09 8.12 1.5 slate;l 0 34.09 8.12 0 30 15 1.5 steel;l 18 34.09 8.12 18 30 15 1.5 steel;l 0 34.66 9 18 34.66 9 1.5 slate;l 0 34.66 9 0 30 15 1.5 steel;l 18 34.66 9 18 30 15 1.5 steel;l 0 35.14 9.93 18 35.14 9.93 1.5 slate;l 0 35.14 9.93 0 30 15 1.5 steel;l 18 35.14 9.93 18 30 15 1.5 steel;l 0 35.51 10.91 18 35.51 10.91 1.5 slate;l 0 35.51 10.91 0 30 15 1.5 steel;l 18 35.51 10.91 18 30 15 1.5 steel;l 0 35.78 11.92 18 35.78 11.92 1.5 slate;l 0 35.78 11.92 0 30 15 1.5 steel;l 18 35.78 11.92 18 30 15 1.5 steel;l 0 35.95 12.95 18 35.95 12.95 1.5 slate;l 0 35.95 12.95 0 30 15 1.5 steel;l 18 35.95 12.95 18 30 15 1.5 steel;l 0 36 14 18 36 14 1.5 slate;l 0 36 14 0 30 15 1.5 steel;l 18 36 14 18 30 15 1.5 steel;l 0 35.95 15.05 18 35.95 15.05 1.5 slate;l 0 35.95 15.05 0 30 15 1.5 steel;l 18 35.95 15.05 18 30 15 1.5 steel;l 0 35.78 16.08 18 35.78 16.08 1.5 slate;l 0 35.78 16.08 0 30 15 1.5 steel;l 18 35.78 16.08 18 30 15 1.5 steel;l 0 35.51 17.09 18 35.51 17.09 1.5 slate;l 0 35.51 17.09 0 30 15 1.5 steel;l 18 35.51 17.09 18 30 15 1.5 steel;l 1 27 4 1 21 3 1.5 tan;l 5 27 4 5 21 3 1.5 tan;l 9 27 4 9 21 3 1.5 tan;l 13 27 4 13 21 3 1.5 tan;l 17 27 4 17 21 3 1.5 tan","type":["V","W"],"voxelBounds":{"radius":48,"height":82}},
  {"id":241,"key":240,"style":"radial","recipe":"e 0 -1 26 2.9 2.9 2.9 gold;e -0.7 1 27 1 1 1 foam;e 5.04 -1.09 26.35 2.9 2.9 2.9 iv;e 4.34 0.91 27.35 1 1 1 foam;e 9.92 -1.36 27.39 2.9 2.9 2.9 iv;e 9.22 0.64 28.39 1 1 1 foam;e 14.5 -1.8 29.08 2.9 2.9 2.9 gold;e 13.8 0.2 30.08 1 1 1 foam;e 18.64 -2.4 31.38 2.9 2.9 2.9 iv;e 17.94 -0.4 32.38 1 1 1 foam;e 22.22 -3.14 34.22 2.9 2.9 2.9 iv;e 21.52 -1.14 35.22 1 1 1 foam;e 25.11 -4 37.5 2.9 2.9 2.9 gold;e 24.41 -2 38.5 1 1 1 foam;e 27.25 -4.95 41.13 2.9 2.9 2.9 iv;e 26.55 -2.95 42.13 1 1 1 foam;e 28.56 -5.96 45.01 2.9 2.9 2.9 iv;e 27.86 -3.96 46.01 1 1 1 foam;e 29 -7 49 2.9 2.9 2.9 gold;e 28.3 -5 50 1 1 1 foam;e 28.56 -8.04 52.99 2.9 2.9 2.9 iv;e 27.86 -6.04 53.99 1 1 1 foam;e 27.25 -9.05 56.87 2.9 2.9 2.9 iv;e 26.55 -7.05 57.87 1 1 1 foam;e 25.11 -10 60.5 2.9 2.9 2.9 gold;e 24.41 -8 61.5 1 1 1 foam;e 22.22 -10.86 63.78 2.9 2.9 2.9 iv;e 21.52 -8.86 64.78 1 1 1 foam;e 18.64 -11.6 66.62 2.9 2.9 2.9 iv;e 17.94 -9.6 67.62 1 1 1 foam;e 14.5 -12.2 68.92 2.9 2.9 2.9 gold;e 13.8 -10.2 69.92 1 1 1 foam;e 9.92 -12.64 70.61 2.9 2.9 2.9 iv;e 9.22 -10.64 71.61 1 1 1 foam;e 5.04 -12.91 71.65 2.9 2.9 2.9 iv;e 4.34 -10.91 72.65 1 1 1 foam;e 0 -13 72 2.9 2.9 2.9 gold;e -0.7 -11 73 1 1 1 foam;e -5.04 -12.91 71.65 2.9 2.9 2.9 iv;e -5.74 -10.91 72.65 1 1 1 foam;e -9.92 -12.64 70.61 2.9 2.9 2.9 iv;e -10.62 -10.64 71.61 1 1 1 foam;e -14.5 -12.2 68.92 2.9 2.9 2.9 gold;e -15.2 -10.2 69.92 1 1 1 foam;e -18.64 -11.6 66.62 2.9 2.9 2.9 iv;e -19.34 -9.6 67.62 1 1 1 foam;e -22.22 -10.86 63.78 2.9 2.9 2.9 iv;e -22.92 -8.86 64.78 1 1 1 foam;e -25.11 -10 60.5 2.9 2.9 2.9 gold;e -25.81 -8 61.5 1 1 1 foam;e -27.25 -9.05 56.87 2.9 2.9 2.9 iv;e -27.95 -7.05 57.87 1 1 1 foam;e -28.56 -8.04 52.99 2.9 2.9 2.9 iv;e -29.26 -6.04 53.99 1 1 1 foam;e -29 -7 49 2.9 2.9 2.9 gold;e -29.7 -5 50 1 1 1 foam;e -28.56 -5.96 45.01 2.9 2.9 2.9 iv;e -29.26 -3.96 46.01 1 1 1 foam;e -27.25 -4.95 41.13 2.9 2.9 2.9 iv;e -27.95 -2.95 42.13 1 1 1 foam;e -25.11 -4 37.5 2.9 2.9 2.9 gold;e -25.81 -2 38.5 1 1 1 foam;e -22.22 -3.14 34.22 2.9 2.9 2.9 iv;e -22.92 -1.14 35.22 1 1 1 foam;e -18.64 -2.4 31.38 2.9 2.9 2.9 iv;e -19.34 -0.4 32.38 1 1 1 foam;e -14.5 -1.8 29.08 2.9 2.9 2.9 gold;e -15.2 0.2 30.08 1 1 1 foam;e -9.92 -1.36 27.39 2.9 2.9 2.9 iv;e -10.62 0.64 28.39 1 1 1 foam;e -5.04 -1.09 26.35 2.9 2.9 2.9 iv;e -5.74 0.91 27.35 1 1 1 foam;r 0 0 27 5 1.6 y gold;e 0 1 14 15 7 14 gold;r 0 4 14 13 1.7 y sun;e 0 7 12 10 7 8 gold;k 6 12 11 2 1 1 apr;f 0 12 4 grin;l -6 9 19 5 9 22 1 moss;e 3 10 21 5 2 2.5 lime","type":["G","R"],"voxelBounds":{"radius":48,"height":82}},
  {"id":242,"key":241,"style":"radial","recipe":"b 0 0 5 17 14 5 2 wood;b 0 14 5 10 1 3 1 gold;t 0 0 10 5 13 5 1 gold;t 0 0 15 9 5 4 1 sun;r 0 0 20 5 1.5 z gold;t 0 0 23 1.5 5 5.3 1 sun;t 0 0 24 1.5 7.07 7.37 1 sun;t 0 0 25 1.5 8.45 8.75 1 sun;t 0 0 26 1.5 9.62 9.92 1 sun;t 0 0 27 1.5 10.68 10.98 1 sun;t 0 0 28 1.5 11.64 11.94 1 sun;t 0 0 29 1.5 12.52 12.82 1 sun;t 0 0 30 1.5 13.34 13.64 1 gold;t 0 0 31 1.5 14.11 14.41 1 gold;t 0 0 32 1.5 14.82 15.12 1 gold;t 0 0 33 1.5 15.48 15.78 1 gold;t 0 0 34 1.5 16.1 16.4 1 gold;t 0 0 35 1.5 16.67 16.97 1 gold;t 0 0 36 1.5 17.2 17.5 1 gold;t 0 0 37 1.5 17.69 17.99 1 gold;t 0 0 38 1.5 18.15 18.45 1 gold;t 0 0 39 1.5 18.56 18.86 1 gold;t 0 0 40 1.5 18.94 19.24 1 gold;t 0 0 41 1.5 19.29 19.59 1 gold;t 0 0 42 1.5 19.6 19.9 1 gold;t 0 0 43 1.5 19.87 20.17 1 gold;t 0 0 44 1.5 20.12 20.42 1 gold;t 0 0 45 1.5 20.33 20.63 1 gold;t 0 0 46 1.5 20.51 20.81 1 gold;t 0 0 47 1.5 20.66 20.96 1 gold;t 0 0 48 1.5 20.79 21.09 1 gold;t 0 0 49 1.5 20.88 21.18 1 gold;t 0 0 50 1.5 20.95 21.25 1 gold;t 0 0 51 1.5 20.99 21.29 1 gold;t 0 0 52 1.5 21 21.3 1 gold;t 0 0 29 25 9 20 1 void;r 0 0 52 21 1.6 z sun;t 0 0 47 1 17 17 1 sky;l -19 0 46 -30 0 49 2.6 gold;l -30 0 49 -36 0 45 2.6 gold;l -36 0 45 -35 0 36 2.6 gold;l -35 0 36 -29 0 30 2.6 gold;l -29 0 30 -14 0 27 2.6 gold;l -30 0 49 -34 0 53 2.4 tan;l -34 0 53 -32 1 58 1.6 iv;e -19 0 46 3 3 4 sun;l 19 0 46 30 0 49 2.6 gold;l 30 0 49 36 0 45 2.6 gold;l 36 0 45 35 0 36 2.6 gold;l 35 0 36 29 0 30 2.6 gold;l 29 0 30 14 0 27 2.6 gold;l 30 0 49 34 0 53 2.4 tan;l 34 0 53 32 1 58 1.6 iv;e 19 0 46 3 3 4 sun;e 0 18 39 10 6 9 wood;e 0 23 35 7 6 6 slate;k 3 28 34 1.4 1.5 1.2 ink;k 5 23 42 2.8 2.4 2.8 iv;k 5 25 42 1.4 1.2 1.8 ink;l -4 22 33 -4 20 27 1.7 ink;l -2 22 33 -2 20 26 1.7 ink;l 0 22 33 0 20 25 1.7 ink;l 2 22 33 2 20 26 1.7 ink;l 4 22 33 4 20 27 1.7 ink","type":["N","W"],"voxelBounds":{"radius":48,"height":82}},
  {"id":243,"key":298,"style":"mist","recipe":"e 0 -4 15 14 13 14 plum;a 6 3 30 10 0 42 2.3 gold;k 10 5 28 4 3 5 lil;e 0 10 21 8 6 5 foam;e 0 5 25 11 9 10 lil;f 0 25 4 stern;l 0 13 19 0 24 14 2 red;a 0 24 14 19 21 9 2 red;k 20 19 6 7 6 6 slate;e -20 12 20 9 8 11 lime;t -20 12 28 7 5 3 1 gold;e -20 12 36 5 5 5 ice;e 20 12 20 9 8 11 pink;t 20 12 28 7 5 3 1 gold;e 20 12 36 5 5 5 ice;a 19 21 9 27 14 12 2 red;k 26 13 7 7 7 7 ash;l -20 12 34 -30 9 40 1.6 gold;l -30 9 40 -33 4 35 1.6 gold;e -33 5 33 5 4 7 lime;r -20 12 26 8 1.5 z gold;l -20 12 36 -12 7 45 2.2 lime;l -12 7 45 -25 3 50 2.2 lime;l -25 3 50 -20 0 56 2.2 lime;e -20 1 58.2 2.3 1.6 2.3 lime;e -23.04 1 55.99 2.3 1.6 2.3 lime;e -21.88 1 52.41 2.3 1.6 2.3 lime;e -18.12 1 52.41 2.3 1.6 2.3 lime;e -16.96 1 55.99 2.3 1.6 2.3 lime;e -20 2.3 55 1.9 1.9 1.9 sun;l 20 12 34 30 9 40 1.6 gold;l 30 9 40 33 4 35 1.6 gold;e 33 5 33 5 4 7 pink;r 20 12 26 8 1.5 z gold;l 20 12 36 12 7 45 2.2 pink;l 12 7 45 25 3 50 2.2 pink;l 25 3 50 20 0 56 2.2 pink;e 20 1 58.2 2.3 1.6 2.3 pink;e 16.96 1 55.99 2.3 1.6 2.3 pink;e 18.12 1 52.41 2.3 1.6 2.3 pink;e 21.88 1 52.41 2.3 1.6 2.3 pink;e 23.04 1 55.99 2.3 1.6 2.3 pink;e 20 2.3 55 1.9 1.9 1.9 sun","type":["L","P"],"voxelBounds":{"radius":48,"height":82}},
  {"id":244,"key":237,"style":"spiral","recipe":"e -5 -8 17 21 22 15 plum;e -5 -10 24 20 21 14 lil;e -5 -8 12 21 21 7 deep;e -24 -11 11 4 11 11 deep;e -27 -11 11 2 8 8 steel;e -29 -11 11 1 4 4 lil;e -24 0 25 6 4 9 slate;e -24 3 25 4 2 6 pink;e 14 -11 11 4 11 11 deep;e 17 -11 11 2 8 8 steel;e 19 -11 11 1 4 4 lil;e 14 0 25 6 4 9 slate;e 14 3 25 4 2 6 pink;l -15 -12 34 -14 -12 43 2.3 deep;l -14 -12 43 4 -12 43 2.3 deep;l 4 -12 43 5 -12 34 2.3 deep;e -5 2 24 14 10 11 steel;e -12 10 26 3 2 3 iv;e -12 12 26 1.6 1 2 ink;e 2 10 26 3 2 3 iv;e 2 12 26 1.6 1 2 ink;r -5 12 19 5 2 y gold;e -5 12 19 4 4 4 steel;e -4.97 13.34 18.02 3.4 3.4 3.4 slate;e -4.87 14.66 17.06 3.4 3.4 3.4 slate;e -4.72 15.97 16.14 4 4 4 steel;e -4.5 17.25 15.3 3.4 3.4 3.4 slate;e -4.22 18.49 14.55 3.4 3.4 3.4 slate;e -3.88 19.69 13.91 4 4 4 steel;e -3.48 20.83 13.39 3.4 3.4 3.4 slate;e -3.02 21.92 13.03 3.4 3.4 3.4 slate;e -2.51 22.93 12.82 4 4 4 steel;e -1.94 23.87 12.79 3.4 3.4 3.4 slate;e -1.33 24.72 12.93 3.4 3.4 3.4 slate;e -0.66 25.49 13.26 4 4 4 steel;e 0.05 26.16 13.78 3.4 3.4 3.4 slate;e 0.8 26.73 14.49 3.4 3.4 3.4 slate;e 1.6 27.2 15.39 4 4 4 steel;e 2.43 27.56 16.46 3.4 3.4 3.4 slate;e 3.29 27.82 17.71 3.4 3.4 3.4 slate;e 4.19 27.96 19.11 4 4 4 steel;e 5.11 28 20.67 3.4 3.4 3.4 slate;e 6.06 27.92 22.35 3.4 3.4 3.4 slate;e 7.02 27.73 24.14 4 4 4 steel;e 8 27.43 26.02 3.4 3.4 3.4 slate;e 8.99 27.02 27.98 3.4 3.4 3.4 slate;e 10 26.51 29.98 4 4 4 steel;e 11 25.9 32 3.4 3.4 3.4 slate;e 12 25.19 34.02 3.4 3.4 3.4 slate;e 13.01 24.39 36.02 4 4 4 steel;e 14 23.5 37.98 3.4 3.4 3.4 slate;e 14.98 22.53 39.86 3.4 3.4 3.4 slate;e 15.94 21.49 41.65 4 4 4 steel;e 16.89 20.38 43.33 3.4 3.4 3.4 slate;e 17.81 19.21 44.89 3.4 3.4 3.4 slate;e 18.71 17.99 46.29 4 4 4 steel;e 19.57 16.73 47.54 3.4 3.4 3.4 slate;e 20.4 15.44 48.61 3.4 3.4 3.4 slate;e 21.2 14.12 49.51 4 4 4 steel;e 21.95 12.79 50.22 3.4 3.4 3.4 slate;e 22.66 11.46 50.74 3.4 3.4 3.4 slate;e 23.33 10.12 51.07 4 4 4 steel;e 23.94 8.8 51.21 3.4 3.4 3.4 slate;e 24.51 7.51 51.18 3.4 3.4 3.4 slate;e 25.02 6.24 50.97 4 4 4 steel;e 25.48 5.02 50.61 3.4 3.4 3.4 slate;e 25.88 3.84 50.09 3.4 3.4 3.4 slate;e 26.22 2.72 49.45 4 4 4 steel;e 26.5 1.66 48.7 3.4 3.4 3.4 slate;e 26.72 0.68 47.86 3.4 3.4 3.4 slate;e 26.87 -0.23 46.94 4 4 4 steel;e 26.97 -1.04 45.98 3.4 3.4 3.4 slate;e 27 -1.77 45 3.4 3.4 3.4 slate;l 27 -2 45 15 29 6 2.6 iv;l 27 -2 45 24 6 35 3.5 deep;b 15 30 5 16 5 4 2 plum;b 15 30 2 17 6 2 1 deep;l 3 34 6 27 34 6 1.2 lil","type":["D","E"],"voxelBounds":{"radius":48,"height":82}},
  {"id":245,"key":281,"style":"swell","recipe":"e 0 -16 4 8 7 7 red;l -5 -16 4 -23 -19 0 2 wood;l 5 -16 4 23 -19 0 2 wood;e 6.46 -12 9 8 7 7 clay;l 1.46 -12 9 -16.54 -15 5 2 wood;l 11.46 -12 9 29.46 -15 5 2 wood;e 9 -8 14 8 7 7 red;l 4 -8 14 -14 -11 10 2 wood;l 14 -8 14 32 -11 10 2 wood;e 6.08 -4 19 8 7 7 clay;l 1.08 -4 19 -16.92 -7 15 2 wood;l 11.08 -4 19 29.08 -7 15 2 wood;e -0.53 0 24 8 7 7 red;l -5.53 0 24 -23.53 -3 20 2 wood;l 4.47 0 24 22.47 -3 20 2 wood;e -6.81 4 29 8 7 7 clay;l -11.81 4 29 -29.81 1 25 2 wood;l -1.81 4 29 16.19 1 25 2 wood;e -8.97 8 34 8 7 7 red;l -13.97 8 34 -31.97 5 30 2 wood;l -3.97 8 34 14.03 5 30 2 wood;e -5.68 12 39 8 7 7 clay;l -10.68 12 39 -28.68 9 35 2 wood;l -0.68 12 39 17.32 9 35 2 wood;e 1.05 16 44 8 7 7 red;l -3.95 16 44 -21.95 13 40 2 wood;l 6.05 16 44 24.05 13 40 2 wood;e 7.14 20 49 8 7 7 clay;l 2.14 20 49 -15.86 17 45 2 wood;l 12.14 20 49 30.14 17 45 2 wood;a 6 22 59 10 19 71 2.3 gold;k 10 24 57 4 3 5 sun;e 0 29 50 8 6 5 foam;e 0 24 54 11 9 10 sun;f 0 54 4 stern;k 17 9 38 7 6 6 foam;k 21 9 42 7 6 6 foam;k 25 9 38 7 6 6 foam;k 29 9 42 7 6 6 foam;k 11 2 8 7 8 6 ice;k 11 -1 12 6 7 6 foam;k 17 2 10 7 8 6 ice;k 17 -1 14 6 7 6 foam;k 23 2 12 7 8 6 ice;k 23 -1 16 6 7 6 foam;k 29 2 14 7 8 6 ice;k 29 -1 18 6 7 6 foam;a 7 23 56 26 11 66 2 gold;a 26 11 66 35 10 61 2 gold","type":["B","V"],"voxelBounds":{"radius":48,"height":82}},
  {"id":246,"key":242,"style":"spiral","recipe":"e 0 -2 5 11 35 5 tan;l 0 14 6 0 26 22 9 tan;e 0 27 22 12 10 10 tan;l -6 29 28 -12 33 44 2 tea;e -12 33 44 3.4 3.4 3.4 clay;l 6 29 28 12 33 44 2 tea;e 12 33 44 3.4 3.4 3.4 clay;e 0 30 22 12 10 10 tan;e -6 36 27.4 1 1 1 tea;e -3 36 28.6 1 1 1 tea;e 0 36 29 1 1 1 tea;e 3 36 28.6 1 1 1 tea;e 6 36 27.4 1 1 1 tea;e 0 36 22 10 6 7 tan;k 7 40 21 2 1.5 1.2 apr;f 0 22 4 grin;e 0 -7 24 16 19 19 wood;l -6.54 -7 6 6.54 -7 6 3.3 tan;k 6.54 -7 6 3.6 3.6 3.6 clay;l -6.78 -4.62 6.32 6.78 -4.62 6.32 3.3 tan;k 6.78 -4.62 6.32 3.6 3.6 3.6 clay;l -7.01 -2.32 6.95 7.01 -2.32 6.95 3.3 tan;k 7.01 -2.32 6.95 3.6 3.6 3.6 clay;l -7.23 -0.15 7.88 7.23 -0.15 7.88 3.3 tan;k 7.23 -0.15 7.88 3.6 3.6 3.6 clay;l -7.45 1.87 9.07 7.45 1.87 9.07 3.3 tan;k 7.45 1.87 9.07 3.6 3.6 3.6 clay;l -7.65 3.68 10.52 7.65 3.68 10.52 3.3 tan;k 7.65 3.68 10.52 3.6 3.6 3.6 clay;l -7.85 5.27 12.18 7.85 5.27 12.18 3.3 tan;k 7.85 5.27 12.18 3.6 3.6 3.6 clay;l -8.05 6.61 14.02 8.05 6.61 14.02 3.3 tan;k 8.05 6.61 14.02 3.6 3.6 3.6 clay;l -8.23 7.68 16 8.23 7.68 16 3.3 tan;k 8.23 7.68 16 3.6 3.6 3.6 clay;l -8.41 8.47 18.09 8.41 8.47 18.09 3.3 tan;k 8.41 8.47 18.09 3.6 3.6 3.6 clay;l -8.59 8.97 20.25 8.59 8.97 20.25 3.3 tan;k 8.59 8.97 20.25 3.6 3.6 3.6 clay;l -8.75 9.16 22.43 8.75 9.16 22.43 3.3 tan;k 8.75 9.16 22.43 3.6 3.6 3.6 clay;l -8.92 9.07 24.6 8.92 9.07 24.6 3.3 tan;k 8.92 9.07 24.6 3.6 3.6 3.6 clay;l -9.08 8.69 26.71 9.08 8.69 26.71 3.3 tan;k 9.08 8.69 26.71 3.6 3.6 3.6 clay;l -9.24 8.03 28.74 9.24 8.03 28.74 3.3 tan;k 9.24 8.03 28.74 3.6 3.6 3.6 clay;l -9.39 7.12 30.63 9.39 7.12 30.63 3.3 tan;k 9.39 7.12 30.63 3.6 3.6 3.6 clay;l -9.53 5.97 32.37 9.53 5.97 32.37 3.3 tan;k 9.53 5.97 32.37 3.6 3.6 3.6 clay;l -9.68 4.62 33.93 9.68 4.62 33.93 3.3 tan;k 9.68 4.62 33.93 3.6 3.6 3.6 clay;l -9.82 3.08 35.27 9.82 3.08 35.27 3.3 tan;k 9.82 3.08 35.27 3.6 3.6 3.6 clay;l -9.96 1.39 36.38 9.96 1.39 36.38 3.3 tan;k 9.96 1.39 36.38 3.6 3.6 3.6 clay;l -10.09 -0.41 37.25 10.09 -0.41 37.25 3.3 tan;k 10.09 -0.41 37.25 3.6 3.6 3.6 clay;l -10.22 -2.29 37.86 10.22 -2.29 37.86 3.3 tan;k 10.22 -2.29 37.86 3.6 3.6 3.6 clay;l -10.35 -4.21 38.21 10.35 -4.21 38.21 3.3 tan;k 10.35 -4.21 38.21 3.6 3.6 3.6 clay;l -10.47 -6.15 38.29 10.47 -6.15 38.29 3.3 tan;k 10.47 -6.15 38.29 3.6 3.6 3.6 clay;l -10.59 -8.05 38.12 10.59 -8.05 38.12 3.3 tan;k 10.59 -8.05 38.12 3.6 3.6 3.6 clay;l -10.71 -9.9 37.7 10.71 -9.9 37.7 3.3 tan;k 10.71 -9.9 37.7 3.6 3.6 3.6 clay;l -10.83 -11.65 37.04 10.83 -11.65 37.04 3.3 tan;k 10.83 -11.65 37.04 3.6 3.6 3.6 clay;l -10.94 -13.27 36.16 10.94 -13.27 36.16 3.3 tan;k 10.94 -13.27 36.16 3.6 3.6 3.6 clay;l -11.05 -14.75 35.08 11.05 -14.75 35.08 3.3 tan;k 11.05 -14.75 35.08 3.6 3.6 3.6 clay;l -11.16 -16.05 33.83 11.16 -16.05 33.83 3.3 tan;k 11.16 -16.05 33.83 3.6 3.6 3.6 clay;l -11.27 -17.16 32.43 11.27 -17.16 32.43 3.3 tan;k 11.27 -17.16 32.43 3.6 3.6 3.6 clay;l -11.37 -18.06 30.91 11.37 -18.06 30.91 3.3 tan;k 11.37 -18.06 30.91 3.6 3.6 3.6 clay;l -11.48 -18.74 29.3 11.48 -18.74 29.3 3.3 tan;k 11.48 -18.74 29.3 3.6 3.6 3.6 clay;l -11.58 -19.19 27.64 11.58 -19.19 27.64 3.3 tan;k 11.58 -19.19 27.64 3.6 3.6 3.6 clay;l -11.67 -19.41 25.96 11.67 -19.41 25.96 3.3 tan;k 11.67 -19.41 25.96 3.6 3.6 3.6 clay;l -11.77 -19.4 24.28 11.77 -19.4 24.28 3.3 tan;k 11.77 -19.4 24.28 3.6 3.6 3.6 clay;l -11.86 -19.16 22.64 11.86 -19.16 22.64 3.3 tan;k 11.86 -19.16 22.64 3.6 3.6 3.6 clay;l -11.95 -18.72 21.06 11.95 -18.72 21.06 3.3 tan;k 11.95 -18.72 21.06 3.6 3.6 3.6 clay;l -12.04 -18.07 19.58 12.04 -18.07 19.58 3.3 tan;k 12.04 -18.07 19.58 3.6 3.6 3.6 clay;l -12.13 -17.24 18.22 12.13 -17.24 18.22 3.3 tan;k 12.13 -17.24 18.22 3.6 3.6 3.6 clay;l -12.22 -16.25 17 12.22 -16.25 17 3.3 tan;k 12.22 -16.25 17 3.6 3.6 3.6 clay;l -12.3 -15.12 15.94 12.3 -15.12 15.94 3.3 tan;k 12.3 -15.12 15.94 3.6 3.6 3.6 clay;l -12.39 -13.87 15.06 12.39 -13.87 15.06 3.3 tan;k 12.39 -13.87 15.06 3.6 3.6 3.6 clay;l -12.47 -12.54 14.36 12.47 -12.54 14.36 3.3 tan;k 12.47 -12.54 14.36 3.6 3.6 3.6 clay;l -12.55 -11.14 13.85 12.55 -11.14 13.85 3.3 tan;k 12.55 -11.14 13.85 3.6 3.6 3.6 clay;l -12.62 -9.71 13.54 12.62 -9.71 13.54 3.3 tan;k 12.62 -9.71 13.54 3.6 3.6 3.6 clay;l -12.7 -8.27 13.44 12.7 -8.27 13.44 3.3 tan;k 12.7 -8.27 13.44 3.6 3.6 3.6 clay;l -12.78 -6.84 13.52 12.78 -6.84 13.52 3.3 tan;k 12.78 -6.84 13.52 3.6 3.6 3.6 clay;l -12.85 -5.47 13.79 12.85 -5.47 13.79 3.3 tan;k 12.85 -5.47 13.79 3.6 3.6 3.6 clay;l -12.92 -4.16 14.24 12.92 -4.16 14.24 3.3 tan;k 12.92 -4.16 14.24 3.6 3.6 3.6 clay;l -12.99 -2.95 14.86 12.99 -2.95 14.86 3.3 tan;k 12.99 -2.95 14.86 3.6 3.6 3.6 clay;l -13.06 -1.85 15.62 13.06 -1.85 15.62 3.3 tan;k 13.06 -1.85 15.62 3.6 3.6 3.6 clay;l -13.13 -0.88 16.5 13.13 -0.88 16.5 3.3 tan;k 13.13 -0.88 16.5 3.6 3.6 3.6 clay;l -13.19 -0.05 17.5 13.19 -0.05 17.5 3.3 tan;k 13.19 -0.05 17.5 3.6 3.6 3.6 clay;l -13.26 0.63 18.58 13.26 0.63 18.58 3.3 tan;k 13.26 0.63 18.58 3.6 3.6 3.6 clay;l -13.32 1.14 19.72 13.32 1.14 19.72 3.3 tan;k 13.32 1.14 19.72 3.6 3.6 3.6 clay;l -13.38 1.49 20.9 13.38 1.49 20.9 3.3 tan;k 13.38 1.49 20.9 3.6 3.6 3.6 clay;l -13.44 1.67 22.1 13.44 1.67 22.1 3.3 tan;k 13.44 1.67 22.1 3.6 3.6 3.6 clay;l -13.5 1.69 23.29 13.5 1.69 23.29 3.3 tan;k 13.5 1.69 23.29 3.6 3.6 3.6 clay;l -13.56 1.55 24.45 13.56 1.55 24.45 3.3 tan;k 13.56 1.55 24.45 3.6 3.6 3.6 clay;l -13.61 1.26 25.55 13.61 1.26 25.55 3.3 tan;k 13.61 1.26 25.55 3.6 3.6 3.6 clay;l -13.67 0.82 26.59 13.67 0.82 26.59 3.3 tan;k 13.67 0.82 26.59 3.6 3.6 3.6 clay;l -13.72 0.26 27.54 13.72 0.26 27.54 3.3 tan;k 13.72 0.26 27.54 3.6 3.6 3.6 clay;l -13.77 -0.41 28.39 13.77 -0.41 28.39 3.3 tan;k 13.77 -0.41 28.39 3.6 3.6 3.6 clay;l -13.82 -1.18 29.13 13.82 -1.18 29.13 3.3 tan;k 13.82 -1.18 29.13 3.6 3.6 3.6 clay;l -13.87 -2.02 29.74 13.87 -2.02 29.74 3.3 tan;k 13.87 -2.02 29.74 3.6 3.6 3.6 clay;l -13.92 -2.92 30.22 13.92 -2.92 30.22 3.3 tan;k 13.92 -2.92 30.22 3.6 3.6 3.6 clay;l -13.97 -3.85 30.57 13.97 -3.85 30.57 3.3 tan;k 13.97 -3.85 30.57 3.6 3.6 3.6 clay;l -14.02 -4.81 30.77 14.02 -4.81 30.77 3.3 tan;k 14.02 -4.81 30.77 3.6 3.6 3.6 clay;l -14.06 -5.76 30.85 14.06 -5.76 30.85 3.3 tan;k 14.06 -5.76 30.85 3.6 3.6 3.6 clay;l -14.11 -6.7 30.79 14.11 -6.7 30.79 3.3 tan;k 14.11 -6.7 30.79 3.6 3.6 3.6 clay;l -14.15 -7.59 30.61 14.15 -7.59 30.61 3.3 tan;k 14.15 -7.59 30.61 3.6 3.6 3.6 clay;l -14.19 -8.43 30.32 14.19 -8.43 30.32 3.3 tan;k 14.19 -8.43 30.32 3.6 3.6 3.6 clay;l -14.23 -9.21 29.92 14.23 -9.21 29.92 3.3 tan;k 14.23 -9.21 29.92 3.6 3.6 3.6 clay;l -14.27 -9.91 29.43 14.27 -9.91 29.43 3.3 tan;k 14.27 -9.91 29.43 3.6 3.6 3.6 clay;l -14.31 -10.51 28.86 14.31 -10.51 28.86 3.3 tan;k 14.31 -10.51 28.86 3.6 3.6 3.6 clay;l -14.35 -11.02 28.24 14.35 -11.02 28.24 3.3 tan;k 14.35 -11.02 28.24 3.6 3.6 3.6 clay;l -14.38 -11.43 27.56 14.38 -11.43 27.56 3.3 tan;k 14.38 -11.43 27.56 3.6 3.6 3.6 clay;l -14.42 -11.72 26.85 14.42 -11.72 26.85 3.3 tan;k 14.42 -11.72 26.85 3.6 3.6 3.6 clay;l -14.45 -11.92 26.13 14.45 -11.92 26.13 3.3 tan;k 14.45 -11.92 26.13 3.6 3.6 3.6 clay;l -14.48 -12 25.41 14.48 -12 25.41 3.3 tan;k 14.48 -12 25.41 3.6 3.6 3.6 clay;l -14.52 -11.99 24.71 14.52 -11.99 24.71 3.3 tan;k 14.52 -11.99 24.71 3.6 3.6 3.6 clay;l -14.55 -11.88 24.04 14.55 -11.88 24.04 3.3 tan;k 14.55 -11.88 24.04 3.6 3.6 3.6 clay;l -14.58 -11.68 23.4 14.58 -11.68 23.4 3.3 tan;k 14.58 -11.68 23.4 3.6 3.6 3.6 clay;l -14.6 -11.41 22.83 14.6 -11.41 22.83 3.3 tan;k 14.6 -11.41 22.83 3.6 3.6 3.6 clay;l -14.63 -11.06 22.31 14.63 -11.06 22.31 3.3 tan;k 14.63 -11.06 22.31 3.6 3.6 3.6 clay;l -14.66 -10.66 21.86 14.66 -10.66 21.86 3.3 tan;k 14.66 -10.66 21.86 3.6 3.6 3.6 clay;l -14.68 -10.22 21.49 14.68 -10.22 21.49 3.3 tan;k 14.68 -10.22 21.49 3.6 3.6 3.6 clay;l -14.71 -9.74 21.2 14.71 -9.74 21.2 3.3 tan;k 14.71 -9.74 21.2 3.6 3.6 3.6 clay;l -14.73 -9.25 20.98 14.73 -9.25 20.98 3.3 tan;k 14.73 -9.25 20.98 3.6 3.6 3.6 clay;l -14.75 -8.75 20.85 14.75 -8.75 20.85 3.3 tan;k 14.75 -8.75 20.85 3.6 3.6 3.6 clay;l -14.78 -8.25 20.8 14.78 -8.25 20.8 3.3 tan;k 14.78 -8.25 20.8 3.6 3.6 3.6 clay;l -14.8 -7.77 20.81 14.8 -7.77 20.81 3.3 tan;k 14.8 -7.77 20.81 3.6 3.6 3.6 clay;l -14.82 -7.33 20.9 14.82 -7.33 20.9 3.3 tan;k 14.82 -7.33 20.9 3.6 3.6 3.6 clay;l -14.83 -6.91 21.04 14.83 -6.91 21.04 3.3 tan;k 14.83 -6.91 21.04 3.6 3.6 3.6 clay;l -14.85 -6.54 21.24 14.85 -6.54 21.24 3.3 tan;k 14.85 -6.54 21.24 3.6 3.6 3.6 clay;l -14.87 -6.23 21.48 14.87 -6.23 21.48 3.3 tan;k 14.87 -6.23 21.48 3.6 3.6 3.6 clay;l -14.88 -5.96 21.75 14.88 -5.96 21.75 3.3 tan;k 14.88 -5.96 21.75 3.6 3.6 3.6 clay;l -14.9 -5.76 22.04 14.9 -5.76 22.04 3.3 tan;k 14.9 -5.76 22.04 3.6 3.6 3.6 clay;l -14.91 -5.61 22.35 14.91 -5.61 22.35 3.3 tan;k 14.91 -5.61 22.35 3.6 3.6 3.6 clay;l -14.92 -5.52 22.66 14.92 -5.52 22.66 3.3 tan;k 14.92 -5.52 22.66 3.6 3.6 3.6 clay;l -14.94 -5.48 22.96 14.94 -5.48 22.96 3.3 tan;k 14.94 -5.48 22.96 3.6 3.6 3.6 clay;l -14.95 -5.5 23.24 14.95 -5.5 23.24 3.3 tan;k 14.95 -5.5 23.24 3.6 3.6 3.6 clay;l -14.96 -5.56 23.5 14.96 -5.56 23.5 3.3 tan;k 14.96 -5.56 23.5 3.6 3.6 3.6 clay;l -14.97 -5.67 23.73 14.97 -5.67 23.73 3.3 tan;k 14.97 -5.67 23.73 3.6 3.6 3.6 clay","type":["N","F"],"voxelBounds":{"radius":48,"height":82}},
  {"id":247,"key":243,"style":"radial","recipe":"b 0 0 12 16 14 11 3 red;b 0 0 3 17 15 2 2 gold;b 0 0 22 17 15 2 2 gold;k 14 0 12 2 14 10 sun;e 0 14 12 10 3 8 tan;k 8 15 17 3 2 3 wood;k 5 16 13 4 3 4 wood;k 5 18 13 2 2 2.5 ink;k 5 20 14 1 1 1 iv;e 0 18 10 5 4 4 iv;e 0 21 12 1.8 1.5 1.4 deep;b 0 0 24 13 11 1 2 deep;l -16 -14 23 16 -14 23 1.6 sun;l -16 -14.48 23.91 16 -14.48 23.91 1.6 red;l -16 -14.96 24.82 16 -14.96 24.82 1.6 red;l -16 -15.44 25.73 16 -15.44 25.73 1.6 red;l -16 -15.92 26.64 16 -15.92 26.64 1.6 red;l -16 -16.4 27.55 16 -16.4 27.55 1.6 red;l -16 -16.88 28.46 16 -16.88 28.46 1.6 red;l -16 -17.36 29.37 16 -17.36 29.37 1.6 red;l -16 -17.84 30.28 16 -17.84 30.28 1.6 red;l -16 -18.32 31.19 16 -18.32 31.19 1.6 red;l -16 -18.8 32.1 16 -18.8 32.1 1.6 red;l -16 -19.28 33.01 16 -19.28 33.01 1.6 red;l -16 -19.76 33.92 16 -19.76 33.92 1.6 red;l -16 -20.24 34.83 16 -20.24 34.83 1.6 red;l -16 -20.72 35.74 16 -20.72 35.74 1.6 red;l -16 -21.2 36.65 16 -21.2 36.65 1.6 red;l -16 -21.68 37.56 16 -21.68 37.56 1.6 red;l -16 -22.16 38.47 16 -22.16 38.47 1.6 red;l -16 -22.64 39.38 16 -22.64 39.38 1.6 red;l -16 -23.12 40.29 16 -23.12 40.29 1.6 red;l -16 -23.6 41.2 16 -23.6 41.2 1.6 red;l -16 -24.08 42.11 16 -24.08 42.11 1.6 red;l -16 -24.56 43.02 16 -24.56 43.02 1.6 sun;l -16 -25.04 43.93 16 -25.04 43.93 1.6 red;l 0 7 24 1.81 6.76 24.24 1.6 steel;l 1.81 6.76 24.24 3.5 6.06 24.48 1.6 steel;l 3.5 6.06 24.48 4.95 4.95 24.72 1.6 steel;l 4.95 4.95 24.72 6.06 3.5 24.96 1.6 steel;l 6.06 3.5 24.96 6.76 1.81 25.2 1.6 steel;l 6.76 1.81 25.2 7 0 25.44 1.6 steel;l 7 0 25.44 6.76 -1.81 25.68 1.6 steel;l 6.76 -1.81 25.68 6.06 -3.5 25.92 1.6 steel;l 6.06 -3.5 25.92 4.95 -4.95 26.16 1.6 steel;l 4.95 -4.95 26.16 3.5 -6.06 26.4 1.6 steel;l 3.5 -6.06 26.4 1.81 -6.76 26.64 1.6 steel;l 1.81 -6.76 26.64 0 -7 26.88 1.6 steel;l 0 -7 26.88 -1.81 -6.76 27.12 1.6 steel;l -1.81 -6.76 27.12 -3.5 -6.06 27.36 1.6 steel;l -3.5 -6.06 27.36 -4.95 -4.95 27.6 1.6 steel;l -4.95 -4.95 27.6 -6.06 -3.5 27.84 1.6 steel;l -6.06 -3.5 27.84 -6.76 -1.81 28.08 1.6 steel;l -6.76 -1.81 28.08 -7 0 28.32 1.6 steel;l -7 0 28.32 -6.76 1.81 28.56 1.6 steel;l -6.76 1.81 28.56 -6.06 3.5 28.8 1.6 steel;l -6.06 3.5 28.8 -4.95 4.95 29.04 1.6 steel;l -4.95 4.95 29.04 -3.5 6.06 29.28 1.6 steel;l -3.5 6.06 29.28 -1.81 6.76 29.52 1.6 steel;l -1.81 6.76 29.52 0 7 29.76 1.6 steel;l 0 7 29.76 1.81 6.76 30 1.6 steel;l 1.81 6.76 30 3.5 6.06 30.24 1.6 steel;l 3.5 6.06 30.24 4.95 4.95 30.48 1.6 steel;l 4.95 4.95 30.48 6.06 3.5 30.72 1.6 steel;l 6.06 3.5 30.72 6.76 1.81 30.96 1.6 steel;l 6.76 1.81 30.96 7 0 31.2 1.6 steel;l 7 0 31.2 6.76 -1.81 31.44 1.6 steel;l 6.76 -1.81 31.44 6.06 -3.5 31.68 1.6 steel;l 6.06 -3.5 31.68 4.95 -4.95 31.92 1.6 steel;l 4.95 -4.95 31.92 3.5 -6.06 32.16 1.6 steel;l 3.5 -6.06 32.16 1.81 -6.76 32.4 1.6 steel;l 1.81 -6.76 32.4 0 -7 32.64 1.6 steel;l 0 -7 32.64 -1.81 -6.76 32.88 1.6 steel;l -1.81 -6.76 32.88 -3.5 -6.06 33.12 1.6 steel;l -3.5 -6.06 33.12 -4.95 -4.95 33.36 1.6 steel;l -4.95 -4.95 33.36 -6.06 -3.5 33.6 1.6 steel;l -6.06 -3.5 33.6 -6.76 -1.81 33.84 1.6 steel;l -6.76 -1.81 33.84 -7 0 34.08 1.6 steel;l -7 0 34.08 -6.76 1.81 34.32 1.6 steel;l -6.76 1.81 34.32 -6.06 3.5 34.56 1.6 steel;l -6.06 3.5 34.56 -4.95 4.95 34.8 1.6 steel;l -4.95 4.95 34.8 -3.5 6.06 35.04 1.6 steel;l -3.5 6.06 35.04 -1.81 6.76 35.28 1.6 steel;l -1.81 6.76 35.28 0 7 35.52 1.6 steel;l 0 7 35.52 1.81 6.76 35.76 1.6 steel;l 1.81 6.76 35.76 3.5 6.06 36 1.6 steel;l 3.5 6.06 36 4.95 4.95 36.24 1.6 steel;l 4.95 4.95 36.24 6.06 3.5 36.48 1.6 steel;l 6.06 3.5 36.48 6.76 1.81 36.72 1.6 steel;l 6.76 1.81 36.72 7 0 36.96 1.6 steel;l 7 0 36.96 6.76 -1.81 37.2 1.6 steel;l 6.76 -1.81 37.2 6.06 -3.5 37.44 1.6 steel;l 6.06 -3.5 37.44 4.95 -4.95 37.68 1.6 steel;l 4.95 -4.95 37.68 3.5 -6.06 37.92 1.6 steel;l 3.5 -6.06 37.92 1.81 -6.76 38.16 1.6 steel;l 1.81 -6.76 38.16 0 -7 38.4 1.6 steel;l 0 -7 38.4 -1.81 -6.76 38.64 1.6 steel;l -1.81 -6.76 38.64 -3.5 -6.06 38.88 1.6 steel;l -3.5 -6.06 38.88 -4.95 -4.95 39.12 1.6 steel;l -4.95 -4.95 39.12 -6.06 -3.5 39.36 1.6 steel;l -6.06 -3.5 39.36 -6.76 -1.81 39.6 1.6 steel;l -6.76 -1.81 39.6 -7 0 39.84 1.6 steel;l -7 0 39.84 -6.76 1.81 40.08 1.6 steel;l -6.76 1.81 40.08 -6.06 3.5 40.32 1.6 steel;l -6.06 3.5 40.32 -4.95 4.95 40.56 1.6 steel;l -4.95 4.95 40.56 -3.5 6.06 40.8 1.6 steel;l -3.5 6.06 40.8 -1.81 6.76 41.04 1.6 steel;l -1.81 6.76 41.04 0 7 41.28 1.6 steel;l 0 7 41.28 1.81 6.76 41.52 1.6 steel;l 1.81 6.76 41.52 3.5 6.06 41.76 1.6 steel;l 3.5 6.06 41.76 4.95 4.95 42 1.6 steel;l 4.95 4.95 42 6.06 3.5 42.24 1.6 steel;l 6.06 3.5 42.24 6.76 1.81 42.48 1.6 steel;l 6.76 1.81 42.48 7 0 42.72 1.6 steel;l 7 0 42.72 6.76 -1.81 42.96 1.6 steel;l 6.76 -1.81 42.96 6.06 -3.5 43.2 1.6 steel;l 6.06 -3.5 43.2 4.95 -4.95 43.44 1.6 steel;l 4.95 -4.95 43.44 3.5 -6.06 43.68 1.6 steel;l 3.5 -6.06 43.68 1.81 -6.76 43.92 1.6 steel;l 1.81 -6.76 43.92 0 -7 44.16 1.6 steel;l 0 -7 44.16 -1.81 -6.76 44.4 1.6 steel;l -1.81 -6.76 44.4 -3.5 -6.06 44.64 1.6 steel;l -3.5 -6.06 44.64 -4.95 -4.95 44.88 1.6 steel;l -4.95 -4.95 44.88 -6.06 -3.5 45.12 1.6 steel;l -6.06 -3.5 45.12 -6.76 -1.81 45.36 1.6 steel;l -6.76 -1.81 45.36 -7 0 45.6 1.6 steel;l -7 0 45.6 -6.76 1.81 45.84 1.6 steel;l -6.76 1.81 45.84 -6.06 3.5 46.08 1.6 steel;l -6.06 3.5 46.08 -4.95 4.95 46.32 1.6 steel;l -4.95 4.95 46.32 -3.5 6.06 46.56 1.6 steel;l -3.5 6.06 46.56 -1.81 6.76 46.8 1.6 steel;l -1.81 6.76 46.8 0 7 47.04 1.6 steel;e 0 0 48 8 7 7 tan;a 5 0 47 15 1 53 2.4 tea;k 15 1 53 3 3 3 tan;e 0 0 57 7.5 6.5 6.5 tan;k 6 0 60 2.3 2.2 2.3 wood;k 3 5 58 2.6 2 2.4 iv;k 3 7 58 1.3 1 1.6 ink;e 0 6 56 3 2 2 iv;e 0 8 57 1 1 1 ink","type":["N","M"],"voxelBounds":{"radius":48,"height":82}},
  {"id":248,"key":244,"style":"petal","recipe":"e 0 0 32 16 11 24 red;b 0 0 20 14 10 10 6 red;l -10 0 17 -27 0 34 6 red;e -27 0 34 6 6 7 red;b 0 0 8 13 10 6 4 iv;l -12 -10 4 -12 -10 12 1.6 foam;l -8 -10 4 -8 -10 12 1.6 foam;l -4 -10 4 -4 -10 12 1.6 foam;l 0 -10 4 0 -10 12 1.6 foam;l 4 -10 4 4 -10 12 1.6 foam;l 8 -10 4 8 -10 12 1.6 foam;l 12 -10 4 12 -10 12 1.6 foam;l -12 10 4 -12 10 12 1.6 foam;l -8 10 4 -8 10 12 1.6 foam;l -4 10 4 -4 10 12 1.6 foam;l 0 10 4 0 10 12 1.6 foam;l 4 10 4 4 10 12 1.6 foam;l 8 10 4 8 10 12 1.6 foam;l 12 10 4 12 10 12 1.6 foam;b 0 0 3 14 11 2 2 iv;b 0 0 13 14 11 2 2 iv;l -15 -6.61 38 -12 -7.21 35 1.3 iv;l -12 -7.21 35 -9 -6.61 38 1.3 iv;l -15 6.61 38 -12 7.21 35 1.3 iv;l -12 7.21 35 -9 6.61 38 1.3 iv;l -9 -9.27 38 -6 -9.87 35 1.3 iv;l -6 -9.87 35 -3 -9.27 38 1.3 iv;l -9 9.27 38 -6 9.87 35 1.3 iv;l -6 9.87 35 -3 9.27 38 1.3 iv;l -3 -10 38 0 -10.6 35 1.3 iv;l 0 -10.6 35 3 -10 38 1.3 iv;l -3 10 38 0 10.6 35 1.3 iv;l 0 10.6 35 3 10 38 1.3 iv;l 3 -9.27 38 6 -9.87 35 1.3 iv;l 6 -9.87 35 9 -9.27 38 1.3 iv;l 3 9.27 38 6 9.87 35 1.3 iv;l 6 9.87 35 9 9.27 38 1.3 iv;l 9 -6.61 38 12 -7.21 35 1.3 iv;l 12 -7.21 35 15 -6.61 38 1.3 iv;l 9 6.61 38 12 7.21 35 1.3 iv;l 12 7.21 35 15 6.61 38 1.3 iv;e 0 11 26 10 3 9 slate;k 5 11 35 5 3 3 iv;e 0 12 36 4 3 3 foam;k 10 11 27 3 2 2 tan;e 0 13 23 7 2 5 tan;k 4 13 28 3 2 3.2 iv;f 0 26 4 wink;e 9 9 15 3.5 2 3.5 gold;e 8 11 15 0.8 0.8 0.8 ink;e 10 11 15 0.8 0.8 0.8 ink","type":["N","E"],"voxelBounds":{"radius":48,"height":82}},
  {"id":249,"key":245,"style":"bolt","recipe":"e 0 23 16 6.54 4 5.62 steel;e 0 24 13.25 5.95 4 3.53 iv;e 0 22 16 7.11 4 6.12 steel;e 0 23 13.01 6.47 4 3.84 iv;e 0 21 16 7.66 4 6.58 steel;e 0 22 12.78 6.97 4 4.13 iv;e 0 20 16 8.17 4 7.03 steel;e 0 21 12.57 7.44 4 4.41 iv;e 0 19 16 8.66 4 7.45 steel;e 0 20 12.36 7.88 4 4.68 iv;e 0 18 16 9.11 4 7.84 steel;e 0 19 12.17 8.29 4 4.92 iv;e 0 17 16 9.54 4 8.2 steel;e 0 18 11.99 8.68 4 5.15 iv;e 0 16 16 9.93 4 8.54 steel;e 0 17 11.83 9.03 4 5.36 iv;e 0 15 16 10.28 4 8.84 steel;e 0 16 11.68 9.35 4 5.55 iv;e 0 14 16 10.6 4 9.11 steel;e 0 15 11.55 9.64 4 5.72 iv;e 0 13 16 10.88 4 9.36 steel;e 0 14 11.43 9.9 4 5.88 iv;e 0 12 16 11.13 4 9.57 steel;e 0 13 11.33 10.13 4 6.01 iv;e 0 11 16 11.34 4 9.75 steel;e 0 12 11.24 10.32 4 6.12 iv;e 0 10 16 11.52 4 9.91 steel;e 0 11 11.16 10.48 4 6.22 iv;e 0 9 16 11.66 4 10.03 steel;e 0 10 11.1 10.61 4 6.3 iv;e 0 8 16 11.77 4 10.12 steel;e 0 9 11.06 10.71 4 6.35 iv;e 0 7 16 11.84 4 10.18 steel;e 0 8 11.03 10.77 4 6.39 iv;e 0 6 16 11.88 4 10.21 steel;e 0 7 11.01 10.81 4 6.41 iv;e 0 5 16 11.88 4 10.22 steel;e 0 6 11.01 10.81 4 6.42 iv;e 0 4 16 11.86 4 10.2 steel;e 0 5 11.02 10.79 4 6.4 iv;e 0 3 16 11.8 4 10.15 steel;e 0 4 11.04 10.74 4 6.37 iv;e 0 2 16 11.71 4 10.07 steel;e 0 3 11.08 10.66 4 6.33 iv;e 0 1 16 11.6 4 9.98 steel;e 0 2 11.13 10.56 4 6.26 iv;e 0 0 16 11.46 4 9.85 steel;e 0 1 11.19 10.43 4 6.19 iv;e 0 -1 16 11.29 4 9.71 steel;e 0 0 11.26 10.28 4 6.1 iv;e 0 -2 16 11.1 4 9.55 steel;e 0 -1 11.34 10.1 4 5.99 iv;e 0 -3 16 10.89 4 9.37 steel;e 0 -2 11.43 9.91 4 5.88 iv;e 0 -4 16 10.66 4 9.17 steel;e 0 -3 11.52 9.7 4 5.76 iv;e 0 -5 16 10.41 4 8.95 steel;e 0 -4 11.63 9.47 4 5.62 iv;e 0 -6 16 10.14 4 8.72 steel;e 0 -5 11.74 9.23 4 5.48 iv;e 0 -7 16 9.86 4 8.48 steel;e 0 -6 11.86 8.97 4 5.32 iv;e 0 -8 16 9.56 4 8.22 steel;e 0 -7 11.98 8.7 4 5.16 iv;e 0 -9 16 9.26 4 7.96 steel;e 0 -8 12.11 8.43 4 5 iv;e 0 -10 16 8.94 4 7.69 steel;e 0 -9 12.24 8.14 4 4.83 iv;e 0 -11 16 8.62 4 7.42 steel;e 0 -10 12.38 7.85 4 4.66 iv;e 0 -12 16 8.3 4 7.14 steel;e 0 -11 12.52 7.55 4 4.48 iv;e 0 -13 16 7.97 4 6.85 steel;e 0 -12 12.65 7.25 4 4.3 iv;e 0 -14 16 7.64 4 6.57 steel;e 0 -13 12.79 6.95 4 4.12 iv;e 0 -15 16 7.31 4 6.29 steel;e 0 -14 12.93 6.65 4 3.95 iv;e 0 -16 16 6.98 4 6 steel;e 0 -15 13.07 6.35 4 3.77 iv;e 0 -17 16 6.66 4 5.73 steel;e 0 -16 13.2 6.06 4 3.6 iv;e 0 -18 16 6.34 4 5.45 steel;e 0 -17 13.34 5.77 4 3.43 iv;e 0 -19 16 6.03 4 5.19 steel;e 0 -18 13.47 5.49 4 3.26 iv;e 0 -20 16 5.73 4 4.93 steel;e 0 -19 13.59 5.22 4 3.1 iv;e 0 -21 16 5.44 4 4.68 steel;e 0 -20 13.71 4.95 4 2.94 iv;e 0 -22 16 5.17 4 4.44 steel;e 0 -21 13.83 4.7 4 2.79 iv;e 0 -23 16 4.9 4 4.22 steel;e 0 -22 13.94 4.46 4 2.65 iv;e 0 -24 16 4.65 4 4 steel;e 0 -23 14.05 4.23 4 2.51 iv;e 0 -25 16 4.42 4 3.8 steel;e 0 -24 14.14 4.02 4 2.39 iv;e 0 -3 24 4 11 2 slate;k 9 3 14 2 10 3 steel;e 0 -24 16 2.5 6 2 steel;e 0 -24 16 2.5 6 2 steel;e 0 -3.5 25 3.83 10.44 2 slate;k 10 2.2 13.78 2 9.5 2.89 steel;e 0 -24.56 17 2.44 5.72 2 steel;e 0 -24.44 15.28 2.44 5.72 2 steel;e 0 -4 26 3.67 9.89 2 slate;k 11 1.4 13.56 2 9 2.78 steel;e 0 -25.11 18 2.39 5.44 2 steel;e 0 -24.89 14.56 2.39 5.44 2 steel;e 0 -4.5 27 3.5 9.33 2 slate;k 12 0.6 13.34 2 8.5 2.67 steel;e 0 -25.67 19 2.33 5.17 2 steel;e 0 -25.33 13.84 2.33 5.17 2 steel;e 0 -5 28 3.33 8.78 2 slate;k 13 -0.2 13.12 2 8 2.56 steel;e 0 -26.22 20 2.28 4.89 2 steel;e 0 -25.78 13.12 2.28 4.89 2 steel;e 0 -5.5 29 3.17 8.22 2 slate;k 14 -1 12.9 2 7.5 2.44 steel;e 0 -26.78 21 2.22 4.61 2 steel;e 0 -26.22 12.4 2.22 4.61 2 steel;e 0 -6 30 3 7.67 2 slate;k 15 -1.8 12.68 2 7 2.33 steel;e 0 -27.33 22 2.17 4.33 2 steel;e 0 -26.67 11.68 2.17 4.33 2 steel;e 0 -6.5 31 2.83 7.11 2 slate;k 16 -2.6 12.46 2 6.5 2.22 steel;e 0 -27.89 23 2.11 4.06 2 steel;e 0 -27.11 10.96 2.11 4.06 2 steel;e 0 -7 32 2.67 6.56 2 slate;k 17 -3.4 12.24 2 6 2.11 steel;e 0 -28.44 24 2.06 3.78 2 steel;e 0 -27.56 10.24 2.06 3.78 2 steel;e 0 -7.5 33 2.5 6 2 slate;k 18 -4.2 12.02 2 5.5 2 steel;e 0 -29 25 2 3.5 2 steel;e 0 -28 9.52 2 3.5 2 steel;e 0 -8 34 2.33 5.44 2 slate;k 19 -5 11.8 2 5 1.89 steel;e 0 -29.56 26 1.94 3.22 2 steel;e 0 -28.44 8.8 1.94 3.22 2 steel;e 0 -8.5 35 2.17 4.89 2 slate;k 20 -5.8 11.58 2 4.5 1.78 steel;e 0 -30.11 27 1.89 2.94 2 steel;e 0 -28.89 8.08 1.89 2.94 2 steel;e 0 -9 36 2 4.33 2 slate;k 21 -6.6 11.36 2 4 1.67 steel;e 0 -30.67 28 1.83 2.67 2 steel;e 0 -29.33 7.36 1.83 2.67 2 steel;e 0 -9.5 37 1.83 3.78 2 slate;k 22 -7.4 11.14 2 3.5 1.56 steel;e 0 -31.22 29 1.78 2.39 2 steel;e 0 -29.78 6.64 1.78 2.39 2 steel;e 0 -10 38 1.67 3.22 2 slate;k 23 -8.2 10.92 2 3 1.44 steel;e 0 -31.78 30 1.72 2.11 2 steel;e 0 -30.22 5.92 1.72 2.11 2 steel;e 0 -10.5 39 1.5 2.67 2 slate;k 24 -9 10.7 2 2.5 1.33 steel;e 0 -32.33 31 1.67 1.83 2 steel;e 0 -30.67 5.2 1.67 1.83 2 steel;e 0 -11 40 1.33 2.11 2 slate;k 25 -9.8 10.48 2 2 1.22 steel;e 0 -32.89 32 1.61 1.56 2 steel;e 0 -31.11 4.48 1.61 1.56 2 steel;e 0 -11.5 41 1.17 1.56 2 slate;k 26 -10.6 10.26 2 1.5 1.11 steel;e 0 -33.44 33 1.56 1.28 2 steel;e 0 -31.56 3.76 1.56 1.28 2 steel;e 0 -12 42 1 1 2 slate;k 27 -11.4 10.04 2 1 1 steel;e 0 -34 34 1.5 1 2 steel;e 0 -32 3.04 1.5 1 2 steel;e 0 16 16 11 11 8 tan;k 6 19 21 4 4 4 gold;k 6 22 22 2 1.6 2 ink;k 6 23 23 0.9 0.9 0.9 iv;e 0 21 14 10 7 6 iv;k 3 27 16 1 1 1 wood;e -8 23.54 14.56 1.4 1.7 2 deep;e -7 24.35 13.96 1.4 1.7 2 deep;e -6 25.06 13.44 1.4 1.7 2 deep;e -6 26.06 14.44 1 1 1.6 iv;e -5 25.65 13 1.4 1.7 2 deep;e -4 26.14 12.64 1.4 1.7 2 deep;e -3 26.51 12.36 1.4 1.7 2 deep;e -3 27.51 13.36 1 1 1.6 iv;e -2 26.78 12.16 1.4 1.7 2 deep;e -1 26.95 12.04 1.4 1.7 2 deep;e 0 27 12 1.4 1.7 2 deep;e 0 28 13 1 1 1.6 iv;e 1 26.95 12.04 1.4 1.7 2 deep;e 2 26.78 12.16 1.4 1.7 2 deep;e 3 26.51 12.36 1.4 1.7 2 deep;e 3 27.51 13.36 1 1 1.6 iv;e 4 26.14 12.64 1.4 1.7 2 deep;e 5 25.65 13 1.4 1.7 2 deep;e 6 25.06 13.44 1.4 1.7 2 deep;e 6 26.06 14.44 1 1 1.6 iv;e 7 24.35 13.96 1.4 1.7 2 deep;e 8 23.54 14.56 1.4 1.7 2 deep;l -12 9 18 -12 8 14 1 deep;l -12 6 18 -12 5 14 1 deep;l -12 3 18 -12 2 14 1 deep;l 12 9 18 12 8 14 1 deep;l 12 6 18 12 5 14 1 deep;l 12 3 18 12 2 14 1 deep","type":["D","A"],"voxelBounds":{"radius":48,"height":82}},
  {"id":250,"key":246,"style":"swell","recipe":"l 0 0 2 0 0 42 2.7 tan;l 0 0 2 0 0 32 2.8 iv;e 0 0 37 15 15 9 pink;e 11 0 37 9 9 9 gum;e 5.5 9.53 40.46 9 9 9 gum;e -5.5 9.53 33.54 9 9 9 gum;e -11 0.01 37 9 9 9 gum;e -5.51 -9.52 40.47 9 9 9 gum;e 5.49 -9.53 33.54 9 9 9 gum;e 0 0 42 18 18 9 pink;e 13.42 4 44.19 9 9 9 gum;e 3.24 13.62 43.8 9 9 9 gum;e -10.17 9.62 38.01 9 9 9 gum;e -13.42 -4 44.19 9 9 9 gum;e -3.25 -13.62 43.81 9 9 9 gum;e 10.17 -9.63 38.01 9 9 9 gum;e 0 0 47 20 20 9 pink;e 13.38 8.77 50.67 9 9 9 pink;e -0.9 15.97 46.55 9 9 9 pink;e -14.28 7.21 43.78 9 9 9 pink;e -13.39 -8.76 50.67 9 9 9 pink;e 0.89 -15.98 46.56 9 9 9 pink;e 14.28 -7.22 43.78 9 9 9 pink;e 0 0 52 20 20 9 pink;e 10.32 12.23 55.94 9 9 9 pink;e -5.43 15.05 49.45 9 9 9 pink;e -15.75 2.83 50.61 9 9 9 pink;e -10.32 -12.22 55.94 9 9 9 pink;e 5.42 -15.05 49.45 9 9 9 pink;e 15.75 -2.84 50.6 9 9 9 pink;e 0 0 57 17 17 9 pink;e 5.19 11.92 59.93 9 9 9 pink;e -7.72 10.46 53.18 9 9 9 pink;e -12.92 -1.46 57.89 9 9 9 pink;e -5.2 -11.92 59.93 9 9 9 pink;e 7.72 -10.46 53.18 9 9 9 pink;e 12.92 1.45 57.89 9 9 9 pink;e 0 0 62 11 11 9 pink;e 0.84 6.95 62.96 9 9 9 iv;e -5.6 4.21 58.16 9 9 9 iv;e -6.44 -2.74 64.88 9 9 9 iv;e -0.85 -6.95 62.96 9 9 9 iv;e 5.59 -4.21 58.16 9 9 9 iv;e 6.44 2.74 64.88 9 9 9 iv;e 0 26 49 10 8 8 lime;k 7 31 48 2 1 1 apr;f 0 49 4 grin;e -10 26 60 2 2 2 pink;e -7.15 26 57.93 2 2 2 pink;e -8.24 26 54.57 2 2 2 pink;e -11.77 26 54.57 2 2 2 pink;e -12.85 26 57.93 2 2 2 pink;e -10 28 57 1.6 1 1.6 gold","type":["G"],"voxelBounds":{"radius":48,"height":82}},
  {"id":251,"key":247,"style":"swell","recipe":"e 0 0 25 11 10 16 deep;e 0 6 25 8 6 12 iv;t 0 0 18 4 12 12 1 ink;b 0 12 20 3 1 2 1 gold;e -6 -11 28 5 6 16 gold;l -6 -11 42 -6 -11 46 2 steel;r -6 -11 21 5 1.5 z deep;r -6 -11 34 5 1.5 z deep;l -6 -1 18 -8 2 6 4 deep;e -8 0 5 4 2 2 sea;e -8.45 1 4.88 4.22 2 2 sky;e -8.9 2 4.76 4.44 2 2 sky;e -9.35 3 4.64 4.66 2 2 sky;e -9.8 4 4.52 4.88 2 2 sky;e -10.25 5 4.4 5.1 2 2 sky;e -10.7 6 4.28 5.32 2 2 sky;e -11.15 7 4.16 5.54 2 2 sky;e -11.6 8 4.04 5.76 2 2 sky;e -12.05 9 3.92 5.98 2 2 sky;e -12.5 10 3.8 6.2 2 2 sky;e -12.95 11 3.68 6.42 2 2 sky;e -13.4 12 3.56 6.64 2 2 sky;e -13.85 13 3.44 6.86 2 2 sky;e -14.3 14 3.32 7.08 2 2 sky;e -14.75 15 3.2 7.3 2 2 sky;e -15.2 16 3.08 7.52 2 2 sky;e -15.65 17 2.96 7.74 2 2 sea;e -16.1 18 2.84 7.96 2 2 sky;l -10 0 32 -17 4 21 4 deep;l -7 6 34 -8 8 22 1.75 sea;e 6 -11 28 5 6 16 gold;l 6 -11 42 6 -11 46 2 steel;r 6 -11 21 5 1.5 z deep;r 6 -11 34 5 1.5 z deep;l 6 -1 18 8 2 6 4 deep;e 8 0 5 4 2 2 sea;e 8.45 1 4.88 4.22 2 2 sky;e 8.9 2 4.76 4.44 2 2 sky;e 9.35 3 4.64 4.66 2 2 sky;e 9.8 4 4.52 4.88 2 2 sky;e 10.25 5 4.4 5.1 2 2 sky;e 10.7 6 4.28 5.32 2 2 sky;e 11.15 7 4.16 5.54 2 2 sky;e 11.6 8 4.04 5.76 2 2 sky;e 12.05 9 3.92 5.98 2 2 sky;e 12.5 10 3.8 6.2 2 2 sky;e 12.95 11 3.68 6.42 2 2 sky;e 13.4 12 3.56 6.64 2 2 sky;e 13.85 13 3.44 6.86 2 2 sky;e 14.3 14 3.32 7.08 2 2 sky;e 14.75 15 3.2 7.3 2 2 sky;e 15.2 16 3.08 7.52 2 2 sky;e 15.65 17 2.96 7.74 2 2 sea;e 16.1 18 2.84 7.96 2 2 sky;l 10 0 32 17 4 21 4 deep;l 7 6 34 8 8 22 1.75 sea;e 0 2 42 10 10 10 ink;k 4 7 42 5.4 5.4 6.5 iv;k 6 10 46 2 1.5 1.5 pink;f 0 42 4 wow;l 0 10 41 0 15 40 2 sun;k 5 7 52 5 3 4 sea;k 5 9 52 3.6 2 2.6 sky;k 4 11 53 1.6 1 1 iv;l -10 6 52 10 6 52 1.5 sea;l 9 5 42 14 4 43 2 sky;l 14 4 43 15 4 57 2 sky;l 15 4 57 18 4 61 2 sky;l 18 4 61 22 4 61 2 sky;l 19 4 61 22 4 61 2.4 red;l -6 -11 46 -15 -10 43 1.7 slate;l -15 -10 43 -18 1 31 1.7 slate;l -18 1 31 -11 13 30 1.7 slate;l -11 13 30 -7 13 34 1.7 slate;e -7 13 34 3 2 3 steel","type":["W"],"voxelBounds":{"radius":48,"height":82}},
  {"id":252,"key":274,"style":"bolt","recipe":"k 9 2 5 6 7 5 deep;e 0 -3 17 14 12 14 sky;a 6 3 32 10 0 44 2.3 gold;k 10 5 30 4 3 5 sun;e 0 10 23 8 6 5 foam;e 0 5 27 11 9 10 sun;f 0 27 4 stern;a 7 1 33 16 2 44 3 gold;l -16 2 44 -4 9 41 2 ice;l -4 9 41 -7 11 48 2 ice;l -7 11 48 16 2 44 2 ice;a 0 0 25 23 0 50 5 red;a 23 0 50 23 0 63 5 red;k 23 0 63 5 5 5 steel;k 29 0 39 1.6 2 1.8 slate;k 30.68 0 44 1.6 2 1.8 slate;k 30.82 0 49 1.6 2 1.8 slate;k 29.28 0 54 1.6 2 1.8 slate;k 27.49 0 59 1.6 2 1.8 slate;a 13 0 40 25 -1 49 3 gold;a 25 -1 49 21 0 55 2.4 sun;l -21 0 55 0 2 46 2.2 ice;l 0 2 46 -6 3 56 2.2 ice;l -6 3 56 21 0 55 2.2 ice;l -23 0 65 0 0 69 2.5 gold;l 0 0 69 -6 0 60 2.5 gold;l -6 0 60 23 0 65 2.5 gold;a 13 0 32 32 -5 26 3.6 sky;k 32 -5 27 5 5 6 steel","type":["E","L"],"voxelBounds":{"radius":48,"height":82}},
  {"id":253,"key":262,"style":"radial","recipe":"e 0 0 16 16 15 15 sky;e 0 9 17 12 9 12 ice;f 0 18 5 grin;v 0 18 16 3 4 2 sun;k 14 0 16 6 9 9 sea;k 3 -2 31 3 4 5 sky;k 16 9 8 5 5 5 foam;e 31 7 26 4 4 4 foam;e 29.13 7 33.52 4 4 4 foam;e 23.75 7 40.14 4 4 4 foam;e 15.5 7 45.05 4 4 4 foam;e 5.38 7 47.67 4 4 4 foam;e -5.38 7 47.67 4 4 4 foam;e -15.5 7 45.05 4 4 4 foam;e -23.75 7 40.14 4 4 4 foam;e -29.13 7 33.52 4 4 4 foam;e -31 7 26 4 4 4 foam;e -29.13 7 18.48 4 4 4 foam;e -23.75 7 11.86 4 4 4 foam;e -15.5 7 6.95 4 4 4 foam;e -5.38 7 4.33 4 4 4 foam;e 5.38 7 4.33 4 4 4 foam;e 15.5 7 6.95 4 4 4 foam;e 23.75 7 11.86 4 4 4 foam;e 29.13 7 18.48 4 4 4 foam;e 0 12 48.48 3.22 2.24 3.22 pink;e -4.26 12 45.38 3.22 2.24 3.22 pink;e -2.63 12 40.38 3.22 2.24 3.22 pink;e 2.63 12 40.38 3.22 2.24 3.22 pink;e 4.26 12 45.38 3.22 2.24 3.22 pink;e 0 13.82 44 2.66 2.66 2.66 sun;a 10 0 15 28 -3 29 3.3 sea;a 10 0 15 25 -3 24 3.3 sky;a 10 0 15 22 -3 19 3.3 sea;a 10 0 15 19 -3 14 3.3 sky;k 19 6 12 4 4 4 foam;v 0 12 47 5 4 10 ice;e -22 11 43.84 2.76 1.92 2.76 pink;e -25.65 11 41.19 2.76 1.92 2.76 pink;e -24.26 11 36.89 2.76 1.92 2.76 pink;e -19.74 11 36.89 2.76 1.92 2.76 pink;e -18.35 11 41.19 2.76 1.92 2.76 pink;e -22 12.56 40 2.28 2.28 2.28 sun;e 22 11 43.84 2.76 1.92 2.76 pink;e 18.35 11 41.19 2.76 1.92 2.76 pink;e 19.74 11 36.89 2.76 1.92 2.76 pink;e 24.26 11 36.89 2.76 1.92 2.76 pink;e 25.65 11 41.19 2.76 1.92 2.76 pink;e 22 12.56 40 2.28 2.28 2.28 sun;a 18 5 19 33 1 39 3 sky","type":["Y"],"voxelBounds":{"radius":48,"height":82}},
  {"id":254,"key":231,"style":"radial","recipe":"l 0 0 34 5.67 25.37 3 2.5 slate;e 5.67 25.37 2 3.6 3.6 2 deep;l 0 0 20 3.69 16.49 14 1.2 gold;l 0 0 34 19.14 -17.6 3 2.5 slate;e 19.14 -17.6 2 3.6 3.6 2 deep;l 0 0 20 12.44 -11.44 14 1.2 gold;l 0 0 34 -24.81 -7.77 3 2.5 slate;e -24.81 -7.77 2 3.6 3.6 2 deep;l 0 0 20 -16.13 -5.05 14 1.2 gold;t 0 0 19 17 2 3 1 slate;e 0 0 35 10 9 6 sea;l -25.16 -18.7 32.4 -26.44 -19.66 36.06 1.35 gold;l -25.16 -18.7 32.4 -26.84 -19.09 36.01 1.35 gold;l -25.16 -18.7 32.4 -27.18 -18.51 35.84 1.35 gold;l -25.16 -18.7 32.4 -27.47 -17.93 35.57 1.35 gold;l -25.16 -18.7 32.4 -27.68 -17.38 35.21 1.35 gold;l -25.16 -18.7 32.4 -27.82 -16.87 34.76 1.35 gold;l -25.16 -18.7 32.4 -27.88 -16.41 34.23 1.35 gold;l -25.16 -18.7 32.4 -27.85 -16.02 33.65 1.35 gold;l -25.16 -18.7 32.4 -27.75 -15.72 33.04 1.35 gold;l -25.16 -18.7 32.4 -27.56 -15.5 32.4 1.35 gold;l -25.16 -18.7 32.4 -27.3 -15.38 31.76 1.35 gold;l -25.16 -18.7 32.4 -26.98 -15.36 31.15 1.35 gold;l -25.16 -18.7 32.4 -26.6 -15.45 30.57 1.35 gold;l -25.16 -18.7 32.4 -26.18 -15.63 30.04 1.35 gold;l -25.16 -18.7 32.4 -25.72 -15.91 29.59 1.35 gold;l -25.16 -18.7 32.4 -25.25 -16.27 29.23 1.35 gold;l -25.16 -18.7 32.4 -24.78 -16.7 28.96 1.35 gold;l -25.16 -18.7 32.4 -24.32 -17.2 28.79 1.35 gold;l -25.16 -18.7 32.4 -23.88 -17.74 28.74 1.35 gold;l -25.16 -18.7 32.4 -23.48 -18.31 28.79 1.35 gold;l -25.16 -18.7 32.4 -23.14 -18.89 28.96 1.35 gold;l -25.16 -18.7 32.4 -22.85 -19.47 29.23 1.35 gold;l -25.16 -18.7 32.4 -22.64 -20.02 29.59 1.35 gold;l -25.16 -18.7 32.4 -22.5 -20.53 30.04 1.35 gold;l -25.16 -18.7 32.4 -22.44 -20.99 30.57 1.35 gold;l -25.16 -18.7 32.4 -22.47 -21.38 31.15 1.35 gold;l -25.16 -18.7 32.4 -22.57 -21.68 31.76 1.35 gold;l -25.16 -18.7 32.4 -22.76 -21.9 32.4 1.35 gold;l -25.16 -18.7 32.4 -23.02 -22.02 33.04 1.35 gold;l -25.16 -18.7 32.4 -23.34 -22.04 33.65 1.35 gold;l -25.16 -18.7 32.4 -23.72 -21.95 34.23 1.35 gold;l -25.16 -18.7 32.4 -24.14 -21.77 34.76 1.35 gold;l -25.16 -18.7 32.4 -24.6 -21.49 35.21 1.35 gold;l -25.16 -18.7 32.4 -25.07 -21.13 35.57 1.35 gold;l -25.16 -18.7 32.4 -25.54 -20.7 35.84 1.35 gold;l -25.16 -18.7 32.4 -26 -20.2 36.01 1.35 gold;l -24.42 -18.15 32.8 -25.7 -19.11 36.46 1.35 deep;l -24.42 -18.15 32.8 -26.1 -18.54 36.41 1.35 deep;l -24.42 -18.15 32.8 -26.44 -17.96 36.24 1.35 deep;l -24.42 -18.15 32.8 -26.73 -17.38 35.97 1.35 deep;l -24.42 -18.15 32.8 -26.94 -16.83 35.61 1.35 deep;l -24.42 -18.15 32.8 -27.08 -16.32 35.16 1.35 deep;l -24.42 -18.15 32.8 -27.14 -15.86 34.63 1.35 deep;l -24.42 -18.15 32.8 -27.11 -15.47 34.05 1.35 deep;l -24.42 -18.15 32.8 -27.01 -15.17 33.44 1.35 deep;l -24.42 -18.15 32.8 -26.82 -14.95 32.8 1.35 deep;l -24.42 -18.15 32.8 -26.56 -14.83 32.16 1.35 deep;l -24.42 -18.15 32.8 -26.24 -14.81 31.55 1.35 deep;l -24.42 -18.15 32.8 -25.86 -14.9 30.97 1.35 deep;l -24.42 -18.15 32.8 -25.44 -15.08 30.44 1.35 deep;l -24.42 -18.15 32.8 -24.98 -15.36 29.99 1.35 deep;l -24.42 -18.15 32.8 -24.51 -15.72 29.63 1.35 deep;l -24.42 -18.15 32.8 -24.04 -16.15 29.36 1.35 deep;l -24.42 -18.15 32.8 -23.58 -16.65 29.19 1.35 deep;l -24.42 -18.15 32.8 -23.14 -17.19 29.14 1.35 deep;l -24.42 -18.15 32.8 -22.74 -17.76 29.19 1.35 deep;l -24.42 -18.15 32.8 -22.4 -18.34 29.36 1.35 deep;l -24.42 -18.15 32.8 -22.11 -18.92 29.63 1.35 deep;l -24.42 -18.15 32.8 -21.9 -19.47 29.99 1.35 deep;l -24.42 -18.15 32.8 -21.76 -19.98 30.44 1.35 deep;l -24.42 -18.15 32.8 -21.7 -20.44 30.97 1.35 deep;l -24.42 -18.15 32.8 -21.73 -20.83 31.55 1.35 deep;l -24.42 -18.15 32.8 -21.83 -21.13 32.16 1.35 deep;l -24.42 -18.15 32.8 -22.02 -21.35 32.8 1.35 deep;l -24.42 -18.15 32.8 -22.28 -21.47 33.44 1.35 deep;l -24.42 -18.15 32.8 -22.6 -21.49 34.05 1.35 deep;l -24.42 -18.15 32.8 -22.98 -21.4 34.63 1.35 deep;l -24.42 -18.15 32.8 -23.4 -21.22 35.16 1.35 deep;l -24.42 -18.15 32.8 -23.86 -20.94 35.61 1.35 deep;l -24.42 -18.15 32.8 -24.33 -20.58 35.97 1.35 deep;l -24.42 -18.15 32.8 -24.8 -20.15 36.24 1.35 deep;l -24.42 -18.15 32.8 -25.26 -19.65 36.41 1.35 deep;l -23.68 -17.6 33.2 -24.96 -18.56 36.86 1.35 deep;l -23.68 -17.6 33.2 -25.36 -17.99 36.81 1.35 deep;l -23.68 -17.6 33.2 -25.7 -17.41 36.64 1.35 deep;l -23.68 -17.6 33.2 -25.99 -16.83 36.37 1.35 deep;l -23.68 -17.6 33.2 -26.2 -16.28 36.01 1.35 deep;l -23.68 -17.6 33.2 -26.34 -15.77 35.56 1.35 deep;l -23.68 -17.6 33.2 -26.4 -15.31 35.03 1.35 deep;l -23.68 -17.6 33.2 -26.37 -14.92 34.45 1.35 deep;l -23.68 -17.6 33.2 -26.27 -14.62 33.84 1.35 deep;l -23.68 -17.6 33.2 -26.08 -14.4 33.2 1.35 deep;l -23.68 -17.6 33.2 -25.82 -14.28 32.56 1.35 deep;l -23.68 -17.6 33.2 -25.5 -14.26 31.95 1.35 deep;l -23.68 -17.6 33.2 -25.12 -14.35 31.37 1.35 deep;l -23.68 -17.6 33.2 -24.7 -14.53 30.84 1.35 deep;l -23.68 -17.6 33.2 -24.24 -14.81 30.39 1.35 deep;l -23.68 -17.6 33.2 -23.77 -15.17 30.03 1.35 deep;l -23.68 -17.6 33.2 -23.3 -15.6 29.76 1.35 deep;l -23.68 -17.6 33.2 -22.84 -16.1 29.59 1.35 deep;l -23.68 -17.6 33.2 -22.4 -16.64 29.54 1.35 deep;l -23.68 -17.6 33.2 -22 -17.21 29.59 1.35 deep;l -23.68 -17.6 33.2 -21.66 -17.79 29.76 1.35 deep;l -23.68 -17.6 33.2 -21.37 -18.37 30.03 1.35 deep;l -23.68 -17.6 33.2 -21.16 -18.92 30.39 1.35 deep;l -23.68 -17.6 33.2 -21.02 -19.43 30.84 1.35 deep;l -23.68 -17.6 33.2 -20.96 -19.89 31.37 1.35 deep;l -23.68 -17.6 33.2 -20.99 -20.28 31.95 1.35 deep;l -23.68 -17.6 33.2 -21.09 -20.58 32.56 1.35 deep;l -23.68 -17.6 33.2 -21.28 -20.8 33.2 1.35 deep;l -23.68 -17.6 33.2 -21.54 -20.92 33.84 1.35 deep;l -23.68 -17.6 33.2 -21.86 -20.94 34.45 1.35 deep;l -23.68 -17.6 33.2 -22.24 -20.85 35.03 1.35 deep;l -23.68 -17.6 33.2 -22.66 -20.67 35.56 1.35 deep;l -23.68 -17.6 33.2 -23.12 -20.39 36.01 1.35 deep;l -23.68 -17.6 33.2 -23.59 -20.03 36.37 1.35 deep;l -23.68 -17.6 33.2 -24.06 -19.6 36.64 1.35 deep;l -23.68 -17.6 33.2 -24.52 -19.1 36.81 1.35 deep;l -22.94 -17.05 33.6 -24.22 -18.01 37.26 1.35 deep;l -22.94 -17.05 33.6 -24.62 -17.44 37.21 1.35 deep;l -22.94 -17.05 33.6 -24.96 -16.86 37.04 1.35 deep;l -22.94 -17.05 33.6 -25.25 -16.28 36.77 1.35 deep;l -22.94 -17.05 33.6 -25.46 -15.73 36.41 1.35 deep;l -22.94 -17.05 33.6 -25.6 -15.22 35.96 1.35 deep;l -22.94 -17.05 33.6 -25.66 -14.76 35.43 1.35 deep;l -22.94 -17.05 33.6 -25.63 -14.37 34.85 1.35 deep;l -22.94 -17.05 33.6 -25.53 -14.07 34.24 1.35 deep;l -22.94 -17.05 33.6 -25.34 -13.85 33.6 1.35 deep;l -22.94 -17.05 33.6 -25.08 -13.73 32.96 1.35 deep;l -22.94 -17.05 33.6 -24.76 -13.71 32.35 1.35 deep;l -22.94 -17.05 33.6 -24.38 -13.8 31.77 1.35 deep;l -22.94 -17.05 33.6 -23.96 -13.98 31.24 1.35 deep;l -22.94 -17.05 33.6 -23.5 -14.26 30.79 1.35 deep;l -22.94 -17.05 33.6 -23.03 -14.62 30.43 1.35 deep;l -22.94 -17.05 33.6 -22.56 -15.05 30.16 1.35 deep;l -22.94 -17.05 33.6 -22.1 -15.55 29.99 1.35 deep;l -22.94 -17.05 33.6 -21.66 -16.09 29.94 1.35 deep;l -22.94 -17.05 33.6 -21.26 -16.66 29.99 1.35 deep;l -22.94 -17.05 33.6 -20.92 -17.24 30.16 1.35 deep;l -22.94 -17.05 33.6 -20.63 -17.82 30.43 1.35 deep;l -22.94 -17.05 33.6 -20.42 -18.37 30.79 1.35 deep;l -22.94 -17.05 33.6 -20.28 -18.88 31.24 1.35 deep;l -22.94 -17.05 33.6 -20.22 -19.34 31.77 1.35 deep;l -22.94 -17.05 33.6 -20.25 -19.73 32.35 1.35 deep;l -22.94 -17.05 33.6 -20.35 -20.03 32.96 1.35 deep;l -22.94 -17.05 33.6 -20.54 -20.25 33.6 1.35 deep;l -22.94 -17.05 33.6 -20.8 -20.37 34.24 1.35 deep;l -22.94 -17.05 33.6 -21.12 -20.39 34.85 1.35 deep;l -22.94 -17.05 33.6 -21.5 -20.3 35.43 1.35 deep;l -22.94 -17.05 33.6 -21.92 -20.12 35.96 1.35 deep;l -22.94 -17.05 33.6 -22.38 -19.84 36.41 1.35 deep;l -22.94 -17.05 33.6 -22.85 -19.48 36.77 1.35 deep;l -22.94 -17.05 33.6 -23.32 -19.05 37.04 1.35 deep;l -22.94 -17.05 33.6 -23.78 -18.55 37.21 1.35 deep;l -22.2 -16.5 34 -23.48 -17.46 37.66 1.35 deep;l -22.2 -16.5 34 -23.88 -16.89 37.61 1.35 deep;l -22.2 -16.5 34 -24.22 -16.31 37.44 1.35 deep;l -22.2 -16.5 34 -24.51 -15.73 37.17 1.35 deep;l -22.2 -16.5 34 -24.72 -15.18 36.81 1.35 deep;l -22.2 -16.5 34 -24.86 -14.67 36.36 1.35 deep;l -22.2 -16.5 34 -24.92 -14.21 35.83 1.35 deep;l -22.2 -16.5 34 -24.89 -13.82 35.25 1.35 deep;l -22.2 -16.5 34 -24.79 -13.52 34.64 1.35 deep;l -22.2 -16.5 34 -24.6 -13.3 34 1.35 deep;l -22.2 -16.5 34 -24.34 -13.18 33.36 1.35 deep;l -22.2 -16.5 34 -24.02 -13.16 32.75 1.35 deep;l -22.2 -16.5 34 -23.64 -13.25 32.17 1.35 deep;l -22.2 -16.5 34 -23.22 -13.43 31.64 1.35 deep;l -22.2 -16.5 34 -22.76 -13.71 31.19 1.35 deep;l -22.2 -16.5 34 -22.29 -14.07 30.83 1.35 deep;l -22.2 -16.5 34 -21.82 -14.5 30.56 1.35 deep;l -22.2 -16.5 34 -21.36 -15 30.39 1.35 deep;l -22.2 -16.5 34 -20.92 -15.54 30.34 1.35 deep;l -22.2 -16.5 34 -20.52 -16.11 30.39 1.35 deep;l -22.2 -16.5 34 -20.18 -16.69 30.56 1.35 deep;l -22.2 -16.5 34 -19.89 -17.27 30.83 1.35 deep;l -22.2 -16.5 34 -19.68 -17.82 31.19 1.35 deep;l -22.2 -16.5 34 -19.54 -18.33 31.64 1.35 deep;l -22.2 -16.5 34 -19.48 -18.79 32.17 1.35 deep;l -22.2 -16.5 34 -19.51 -19.18 32.75 1.35 deep;l -22.2 -16.5 34 -19.61 -19.48 33.36 1.35 deep;l -22.2 -16.5 34 -19.8 -19.7 34 1.35 deep;l -22.2 -16.5 34 -20.06 -19.82 34.64 1.35 deep;l -22.2 -16.5 34 -20.38 -19.84 35.25 1.35 deep;l -22.2 -16.5 34 -20.76 -19.75 35.83 1.35 deep;l -22.2 -16.5 34 -21.18 -19.57 36.36 1.35 deep;l -22.2 -16.5 34 -21.64 -19.29 36.81 1.35 deep;l -22.2 -16.5 34 -22.11 -18.93 37.17 1.35 deep;l -22.2 -16.5 34 -22.58 -18.5 37.44 1.35 deep;l -22.2 -16.5 34 -23.04 -18 37.61 1.35 deep;l -21.46 -15.95 34.4 -22.74 -16.91 38.06 1.35 deep;l -21.46 -15.95 34.4 -23.14 -16.34 38.01 1.35 deep;l -21.46 -15.95 34.4 -23.48 -15.76 37.84 1.35 deep;l -21.46 -15.95 34.4 -23.77 -15.18 37.57 1.35 deep;l -21.46 -15.95 34.4 -23.98 -14.63 37.21 1.35 deep;l -21.46 -15.95 34.4 -24.12 -14.12 36.76 1.35 deep;l -21.46 -15.95 34.4 -24.18 -13.66 36.23 1.35 deep;l -21.46 -15.95 34.4 -24.15 -13.27 35.65 1.35 deep;l -21.46 -15.95 34.4 -24.05 -12.97 35.04 1.35 deep;l -21.46 -15.95 34.4 -23.86 -12.75 34.4 1.35 deep;l -21.46 -15.95 34.4 -23.6 -12.63 33.76 1.35 deep;l -21.46 -15.95 34.4 -23.28 -12.61 33.15 1.35 deep;l -21.46 -15.95 34.4 -22.9 -12.7 32.57 1.35 deep;l -21.46 -15.95 34.4 -22.48 -12.88 32.04 1.35 deep;l -21.46 -15.95 34.4 -22.02 -13.16 31.59 1.35 deep;l -21.46 -15.95 34.4 -21.55 -13.52 31.23 1.35 deep;l -21.46 -15.95 34.4 -21.08 -13.95 30.96 1.35 deep;l -21.46 -15.95 34.4 -20.62 -14.45 30.79 1.35 deep;l -21.46 -15.95 34.4 -20.18 -14.99 30.74 1.35 deep;l -21.46 -15.95 34.4 -19.78 -15.56 30.79 1.35 deep;l -21.46 -15.95 34.4 -19.44 -16.14 30.96 1.35 deep;l -21.46 -15.95 34.4 -19.15 -16.72 31.23 1.35 deep;l -21.46 -15.95 34.4 -18.94 -17.27 31.59 1.35 deep;l -21.46 -15.95 34.4 -18.8 -17.78 32.04 1.35 deep;l -21.46 -15.95 34.4 -18.74 -18.24 32.57 1.35 deep;l -21.46 -15.95 34.4 -18.77 -18.63 33.15 1.35 deep;l -21.46 -15.95 34.4 -18.87 -18.93 33.76 1.35 deep;l -21.46 -15.95 34.4 -19.06 -19.15 34.4 1.35 deep;l -21.46 -15.95 34.4 -19.32 -19.27 35.04 1.35 deep;l -21.46 -15.95 34.4 -19.64 -19.29 35.65 1.35 deep;l -21.46 -15.95 34.4 -20.02 -19.2 36.23 1.35 deep;l -21.46 -15.95 34.4 -20.44 -19.02 36.76 1.35 deep;l -21.46 -15.95 34.4 -20.9 -18.74 37.21 1.35 deep;l -21.46 -15.95 34.4 -21.37 -18.38 37.57 1.35 deep;l -21.46 -15.95 34.4 -21.84 -17.95 37.84 1.35 deep;l -21.46 -15.95 34.4 -22.3 -17.45 38.01 1.35 deep;l -20.72 -15.4 34.8 -22 -16.36 38.46 1.35 deep;l -20.72 -15.4 34.8 -22.4 -15.79 38.41 1.35 deep;l -20.72 -15.4 34.8 -22.74 -15.21 38.24 1.35 deep;l -20.72 -15.4 34.8 -23.03 -14.63 37.97 1.35 deep;l -20.72 -15.4 34.8 -23.24 -14.08 37.61 1.35 deep;l -20.72 -15.4 34.8 -23.38 -13.57 37.16 1.35 deep;l -20.72 -15.4 34.8 -23.44 -13.11 36.63 1.35 deep;l -20.72 -15.4 34.8 -23.41 -12.72 36.05 1.35 deep;l -20.72 -15.4 34.8 -23.31 -12.42 35.44 1.35 deep;l -20.72 -15.4 34.8 -23.12 -12.2 34.8 1.35 deep;l -20.72 -15.4 34.8 -22.86 -12.08 34.16 1.35 deep;l -20.72 -15.4 34.8 -22.54 -12.06 33.55 1.35 deep;l -20.72 -15.4 34.8 -22.16 -12.15 32.97 1.35 deep;l -20.72 -15.4 34.8 -21.74 -12.33 32.44 1.35 deep;l -20.72 -15.4 34.8 -21.28 -12.61 31.99 1.35 deep;l -20.72 -15.4 34.8 -20.81 -12.97 31.63 1.35 deep;l -20.72 -15.4 34.8 -20.34 -13.4 31.36 1.35 deep;l -20.72 -15.4 34.8 -19.88 -13.9 31.19 1.35 deep;l -20.72 -15.4 34.8 -19.44 -14.44 31.14 1.35 deep;l -20.72 -15.4 34.8 -19.04 -15.01 31.19 1.35 deep;l -20.72 -15.4 34.8 -18.7 -15.59 31.36 1.35 deep;l -20.72 -15.4 34.8 -18.41 -16.17 31.63 1.35 deep;l -20.72 -15.4 34.8 -18.2 -16.72 31.99 1.35 deep;l -20.72 -15.4 34.8 -18.06 -17.23 32.44 1.35 deep;l -20.72 -15.4 34.8 -18 -17.69 32.97 1.35 deep;l -20.72 -15.4 34.8 -18.03 -18.08 33.55 1.35 deep;l -20.72 -15.4 34.8 -18.13 -18.38 34.16 1.35 deep;l -20.72 -15.4 34.8 -18.32 -18.6 34.8 1.35 deep;l -20.72 -15.4 34.8 -18.58 -18.72 35.44 1.35 deep;l -20.72 -15.4 34.8 -18.9 -18.74 36.05 1.35 deep;l -20.72 -15.4 34.8 -19.28 -18.65 36.63 1.35 deep;l -20.72 -15.4 34.8 -19.7 -18.47 37.16 1.35 deep;l -20.72 -15.4 34.8 -20.16 -18.19 37.61 1.35 deep;l -20.72 -15.4 34.8 -20.63 -17.83 37.97 1.35 deep;l -20.72 -15.4 34.8 -21.1 -17.4 38.24 1.35 deep;l -20.72 -15.4 34.8 -21.56 -16.9 38.41 1.35 deep;l -19.98 -14.85 35.2 -21.26 -15.81 38.86 1.35 deep;l -19.98 -14.85 35.2 -21.66 -15.24 38.81 1.35 deep;l -19.98 -14.85 35.2 -22 -14.66 38.64 1.35 deep;l -19.98 -14.85 35.2 -22.29 -14.08 38.37 1.35 deep;l -19.98 -14.85 35.2 -22.5 -13.53 38.01 1.35 deep;l -19.98 -14.85 35.2 -22.64 -13.02 37.56 1.35 deep;l -19.98 -14.85 35.2 -22.7 -12.56 37.03 1.35 deep;l -19.98 -14.85 35.2 -22.67 -12.17 36.45 1.35 deep;l -19.98 -14.85 35.2 -22.57 -11.87 35.84 1.35 deep;l -19.98 -14.85 35.2 -22.38 -11.65 35.2 1.35 deep;l -19.98 -14.85 35.2 -22.12 -11.53 34.56 1.35 deep;l -19.98 -14.85 35.2 -21.8 -11.51 33.95 1.35 deep;l -19.98 -14.85 35.2 -21.42 -11.6 33.37 1.35 deep;l -19.98 -14.85 35.2 -21 -11.78 32.84 1.35 deep;l -19.98 -14.85 35.2 -20.54 -12.06 32.39 1.35 deep;l -19.98 -14.85 35.2 -20.07 -12.42 32.03 1.35 deep;l -19.98 -14.85 35.2 -19.6 -12.85 31.76 1.35 deep;l -19.98 -14.85 35.2 -19.14 -13.35 31.59 1.35 deep;l -19.98 -14.85 35.2 -18.7 -13.89 31.54 1.35 deep;l -19.98 -14.85 35.2 -18.3 -14.46 31.59 1.35 deep;l -19.98 -14.85 35.2 -17.96 -15.04 31.76 1.35 deep;l -19.98 -14.85 35.2 -17.67 -15.62 32.03 1.35 deep;l -19.98 -14.85 35.2 -17.46 -16.17 32.39 1.35 deep;l -19.98 -14.85 35.2 -17.32 -16.68 32.84 1.35 deep;l -19.98 -14.85 35.2 -17.26 -17.14 33.37 1.35 deep;l -19.98 -14.85 35.2 -17.29 -17.53 33.95 1.35 deep;l -19.98 -14.85 35.2 -17.39 -17.83 34.56 1.35 deep;l -19.98 -14.85 35.2 -17.58 -18.05 35.2 1.35 deep;l -19.98 -14.85 35.2 -17.84 -18.17 35.84 1.35 deep;l -19.98 -14.85 35.2 -18.16 -18.19 36.45 1.35 deep;l -19.98 -14.85 35.2 -18.54 -18.1 37.03 1.35 deep;l -19.98 -14.85 35.2 -18.96 -17.92 37.56 1.35 deep;l -19.98 -14.85 35.2 -19.42 -17.64 38.01 1.35 deep;l -19.98 -14.85 35.2 -19.89 -17.28 38.37 1.35 deep;l -19.98 -14.85 35.2 -20.36 -16.85 38.64 1.35 deep;l -19.98 -14.85 35.2 -20.82 -16.35 38.81 1.35 deep;l -19.24 -14.3 35.6 -20.52 -15.26 39.26 1.35 deep;l -19.24 -14.3 35.6 -20.92 -14.69 39.21 1.35 deep;l -19.24 -14.3 35.6 -21.26 -14.11 39.04 1.35 deep;l -19.24 -14.3 35.6 -21.55 -13.53 38.77 1.35 deep;l -19.24 -14.3 35.6 -21.76 -12.98 38.41 1.35 deep;l -19.24 -14.3 35.6 -21.9 -12.47 37.96 1.35 deep;l -19.24 -14.3 35.6 -21.96 -12.01 37.43 1.35 deep;l -19.24 -14.3 35.6 -21.93 -11.62 36.85 1.35 deep;l -19.24 -14.3 35.6 -21.83 -11.32 36.24 1.35 deep;l -19.24 -14.3 35.6 -21.64 -11.1 35.6 1.35 deep;l -19.24 -14.3 35.6 -21.38 -10.98 34.96 1.35 deep;l -19.24 -14.3 35.6 -21.06 -10.96 34.35 1.35 deep;l -19.24 -14.3 35.6 -20.68 -11.05 33.77 1.35 deep;l -19.24 -14.3 35.6 -20.26 -11.23 33.24 1.35 deep;l -19.24 -14.3 35.6 -19.8 -11.51 32.79 1.35 deep;l -19.24 -14.3 35.6 -19.33 -11.87 32.43 1.35 deep;l -19.24 -14.3 35.6 -18.86 -12.3 32.16 1.35 deep;l -19.24 -14.3 35.6 -18.4 -12.8 31.99 1.35 deep;l -19.24 -14.3 35.6 -17.96 -13.34 31.94 1.35 deep;l -19.24 -14.3 35.6 -17.56 -13.91 31.99 1.35 deep;l -19.24 -14.3 35.6 -17.22 -14.49 32.16 1.35 deep;l -19.24 -14.3 35.6 -16.93 -15.07 32.43 1.35 deep;l -19.24 -14.3 35.6 -16.72 -15.62 32.79 1.35 deep;l -19.24 -14.3 35.6 -16.58 -16.13 33.24 1.35 deep;l -19.24 -14.3 35.6 -16.52 -16.59 33.77 1.35 deep;l -19.24 -14.3 35.6 -16.55 -16.98 34.35 1.35 deep;l -19.24 -14.3 35.6 -16.65 -17.28 34.96 1.35 deep;l -19.24 -14.3 35.6 -16.84 -17.5 35.6 1.35 deep;l -19.24 -14.3 35.6 -17.1 -17.62 36.24 1.35 deep;l -19.24 -14.3 35.6 -17.42 -17.64 36.85 1.35 deep;l -19.24 -14.3 35.6 -17.8 -17.55 37.43 1.35 deep;l -19.24 -14.3 35.6 -18.22 -17.37 37.96 1.35 deep;l -19.24 -14.3 35.6 -18.68 -17.09 38.41 1.35 deep;l -19.24 -14.3 35.6 -19.15 -16.73 38.77 1.35 deep;l -19.24 -14.3 35.6 -19.62 -16.3 39.04 1.35 deep;l -19.24 -14.3 35.6 -20.08 -15.8 39.21 1.35 deep;l -18.5 -13.75 36 -19.78 -14.71 39.66 1.35 deep;l -18.5 -13.75 36 -20.18 -14.14 39.61 1.35 deep;l -18.5 -13.75 36 -20.52 -13.56 39.44 1.35 deep;l -18.5 -13.75 36 -20.81 -12.98 39.17 1.35 deep;l -18.5 -13.75 36 -21.02 -12.43 38.81 1.35 deep;l -18.5 -13.75 36 -21.16 -11.92 38.36 1.35 deep;l -18.5 -13.75 36 -21.22 -11.46 37.83 1.35 deep;l -18.5 -13.75 36 -21.19 -11.07 37.25 1.35 deep;l -18.5 -13.75 36 -21.09 -10.77 36.64 1.35 deep;l -18.5 -13.75 36 -20.9 -10.55 36 1.35 deep;l -18.5 -13.75 36 -20.64 -10.43 35.36 1.35 deep;l -18.5 -13.75 36 -20.32 -10.41 34.75 1.35 deep;l -18.5 -13.75 36 -19.94 -10.5 34.17 1.35 deep;l -18.5 -13.75 36 -19.52 -10.68 33.64 1.35 deep;l -18.5 -13.75 36 -19.06 -10.96 33.19 1.35 deep;l -18.5 -13.75 36 -18.59 -11.32 32.83 1.35 deep;l -18.5 -13.75 36 -18.12 -11.75 32.56 1.35 deep;l -18.5 -13.75 36 -17.66 -12.25 32.39 1.35 deep;l -18.5 -13.75 36 -17.22 -12.79 32.34 1.35 deep;l -18.5 -13.75 36 -16.82 -13.36 32.39 1.35 deep;l -18.5 -13.75 36 -16.48 -13.94 32.56 1.35 deep;l -18.5 -13.75 36 -16.19 -14.52 32.83 1.35 deep;l -18.5 -13.75 36 -15.98 -15.07 33.19 1.35 deep;l -18.5 -13.75 36 -15.84 -15.58 33.64 1.35 deep;l -18.5 -13.75 36 -15.78 -16.04 34.17 1.35 deep;l -18.5 -13.75 36 -15.81 -16.43 34.75 1.35 deep;l -18.5 -13.75 36 -15.91 -16.73 35.36 1.35 deep;l -18.5 -13.75 36 -16.1 -16.95 36 1.35 deep;l -18.5 -13.75 36 -16.36 -17.07 36.64 1.35 deep;l -18.5 -13.75 36 -16.68 -17.09 37.25 1.35 deep;l -18.5 -13.75 36 -17.06 -17 37.83 1.35 deep;l -18.5 -13.75 36 -17.48 -16.82 38.36 1.35 deep;l -18.5 -13.75 36 -17.94 -16.54 38.81 1.35 deep;l -18.5 -13.75 36 -18.41 -16.18 39.17 1.35 deep;l -18.5 -13.75 36 -18.88 -15.75 39.44 1.35 deep;l -18.5 -13.75 36 -19.34 -15.25 39.61 1.35 deep;l -17.76 -13.2 36.4 -19.04 -14.16 40.06 1.35 deep;l -17.76 -13.2 36.4 -19.44 -13.59 40.01 1.35 deep;l -17.76 -13.2 36.4 -19.78 -13.01 39.84 1.35 deep;l -17.76 -13.2 36.4 -20.07 -12.43 39.57 1.35 deep;l -17.76 -13.2 36.4 -20.28 -11.88 39.21 1.35 deep;l -17.76 -13.2 36.4 -20.42 -11.37 38.76 1.35 deep;l -17.76 -13.2 36.4 -20.48 -10.91 38.23 1.35 deep;l -17.76 -13.2 36.4 -20.45 -10.52 37.65 1.35 deep;l -17.76 -13.2 36.4 -20.35 -10.22 37.04 1.35 deep;l -17.76 -13.2 36.4 -20.16 -10 36.4 1.35 deep;l -17.76 -13.2 36.4 -19.9 -9.88 35.76 1.35 deep;l -17.76 -13.2 36.4 -19.58 -9.86 35.15 1.35 deep;l -17.76 -13.2 36.4 -19.2 -9.95 34.57 1.35 deep;l -17.76 -13.2 36.4 -18.78 -10.13 34.04 1.35 deep;l -17.76 -13.2 36.4 -18.32 -10.41 33.59 1.35 deep;l -17.76 -13.2 36.4 -17.85 -10.77 33.23 1.35 deep;l -17.76 -13.2 36.4 -17.38 -11.2 32.96 1.35 deep;l -17.76 -13.2 36.4 -16.92 -11.7 32.79 1.35 deep;l -17.76 -13.2 36.4 -16.48 -12.24 32.74 1.35 deep;l -17.76 -13.2 36.4 -16.08 -12.81 32.79 1.35 deep;l -17.76 -13.2 36.4 -15.74 -13.39 32.96 1.35 deep;l -17.76 -13.2 36.4 -15.45 -13.97 33.23 1.35 deep;l -17.76 -13.2 36.4 -15.24 -14.52 33.59 1.35 deep;l -17.76 -13.2 36.4 -15.1 -15.03 34.04 1.35 deep;l -17.76 -13.2 36.4 -15.04 -15.49 34.57 1.35 deep;l -17.76 -13.2 36.4 -15.07 -15.88 35.15 1.35 deep;l -17.76 -13.2 36.4 -15.17 -16.18 35.76 1.35 deep;l -17.76 -13.2 36.4 -15.36 -16.4 36.4 1.35 deep;l -17.76 -13.2 36.4 -15.62 -16.52 37.04 1.35 deep;l -17.76 -13.2 36.4 -15.94 -16.54 37.65 1.35 deep;l -17.76 -13.2 36.4 -16.32 -16.45 38.23 1.35 deep;l -17.76 -13.2 36.4 -16.74 -16.27 38.76 1.35 deep;l -17.76 -13.2 36.4 -17.2 -15.99 39.21 1.35 deep;l -17.76 -13.2 36.4 -17.67 -15.63 39.57 1.35 deep;l -17.76 -13.2 36.4 -18.14 -15.2 39.84 1.35 deep;l -17.76 -13.2 36.4 -18.6 -14.7 40.01 1.35 deep;l -17.02 -12.65 36.8 -19.26 -14.33 43.21 1.35 gold;l -17.02 -12.65 36.8 -19.96 -13.33 43.11 1.35 gold;l -17.02 -12.65 36.8 -20.56 -12.31 42.83 1.35 gold;l -17.02 -12.65 36.8 -21.06 -11.3 42.35 1.35 gold;l -17.02 -12.65 36.8 -21.44 -10.34 41.71 1.35 gold;l -17.02 -12.65 36.8 -21.68 -9.44 40.92 1.35 gold;l -17.02 -12.65 36.8 -21.78 -8.64 40.01 1.35 gold;l -17.02 -12.65 36.8 -21.73 -7.96 38.99 1.35 gold;l -17.02 -12.65 36.8 -21.55 -7.43 37.91 1.35 gold;l -17.02 -12.65 36.8 -21.22 -7.05 36.8 1.35 gold;l -17.02 -12.65 36.8 -20.77 -6.84 35.69 1.35 gold;l -17.02 -12.65 36.8 -20.2 -6.81 34.61 1.35 gold;l -17.02 -12.65 36.8 -19.54 -6.96 33.59 1.35 gold;l -17.02 -12.65 36.8 -18.8 -7.28 32.68 1.35 gold;l -17.02 -12.65 36.8 -18 -7.76 31.89 1.35 gold;l -17.02 -12.65 36.8 -17.18 -8.4 31.25 1.35 gold;l -17.02 -12.65 36.8 -16.35 -9.16 30.77 1.35 gold;l -17.02 -12.65 36.8 -15.54 -10.02 30.49 1.35 gold;l -17.02 -12.65 36.8 -14.78 -10.97 30.39 1.35 gold;l -17.02 -12.65 36.8 -14.08 -11.97 30.49 1.35 gold;l -17.02 -12.65 36.8 -13.48 -12.99 30.77 1.35 gold;l -17.02 -12.65 36.8 -12.98 -14 31.25 1.35 gold;l -17.02 -12.65 36.8 -12.6 -14.96 31.89 1.35 gold;l -17.02 -12.65 36.8 -12.36 -15.86 32.68 1.35 gold;l -17.02 -12.65 36.8 -12.26 -16.66 33.59 1.35 gold;l -17.02 -12.65 36.8 -12.31 -17.34 34.61 1.35 gold;l -17.02 -12.65 36.8 -12.49 -17.87 35.69 1.35 gold;l -17.02 -12.65 36.8 -12.82 -18.25 36.8 1.35 gold;l -17.02 -12.65 36.8 -13.27 -18.46 37.91 1.35 gold;l -17.02 -12.65 36.8 -13.84 -18.49 38.99 1.35 gold;l -17.02 -12.65 36.8 -14.5 -18.34 40.01 1.35 gold;l -17.02 -12.65 36.8 -15.24 -18.02 40.92 1.35 gold;l -17.02 -12.65 36.8 -16.04 -17.54 41.71 1.35 gold;l -17.02 -12.65 36.8 -16.86 -16.9 42.35 1.35 gold;l -17.02 -12.65 36.8 -17.69 -16.14 42.83 1.35 gold;l -17.02 -12.65 36.8 -18.5 -15.28 43.11 1.35 gold;l -16.28 -12.1 37.2 -18.52 -13.78 43.61 1.35 steel;l -16.28 -12.1 37.2 -19.22 -12.78 43.51 1.35 steel;l -16.28 -12.1 37.2 -19.82 -11.76 43.23 1.35 steel;l -16.28 -12.1 37.2 -20.32 -10.75 42.75 1.35 steel;l -16.28 -12.1 37.2 -20.7 -9.79 42.11 1.35 steel;l -16.28 -12.1 37.2 -20.94 -8.89 41.32 1.35 steel;l -16.28 -12.1 37.2 -21.04 -8.09 40.41 1.35 steel;l -16.28 -12.1 37.2 -20.99 -7.41 39.39 1.35 steel;l -16.28 -12.1 37.2 -20.81 -6.88 38.31 1.35 steel;l -16.28 -12.1 37.2 -20.48 -6.5 37.2 1.35 steel;l -16.28 -12.1 37.2 -20.03 -6.29 36.09 1.35 steel;l -16.28 -12.1 37.2 -19.46 -6.26 35.01 1.35 steel;l -16.28 -12.1 37.2 -18.8 -6.41 33.99 1.35 steel;l -16.28 -12.1 37.2 -18.06 -6.73 33.08 1.35 steel;l -16.28 -12.1 37.2 -17.26 -7.21 32.29 1.35 steel;l -16.28 -12.1 37.2 -16.44 -7.85 31.65 1.35 steel;l -16.28 -12.1 37.2 -15.61 -8.61 31.17 1.35 steel;l -16.28 -12.1 37.2 -14.8 -9.47 30.89 1.35 steel;l -16.28 -12.1 37.2 -14.04 -10.42 30.79 1.35 steel;l -16.28 -12.1 37.2 -13.34 -11.42 30.89 1.35 steel;l -16.28 -12.1 37.2 -12.74 -12.44 31.17 1.35 steel;l -16.28 -12.1 37.2 -12.24 -13.45 31.65 1.35 steel;l -16.28 -12.1 37.2 -11.86 -14.41 32.29 1.35 steel;l -16.28 -12.1 37.2 -11.62 -15.31 33.08 1.35 steel;l -16.28 -12.1 37.2 -11.52 -16.11 33.99 1.35 steel;l -16.28 -12.1 37.2 -11.57 -16.79 35.01 1.35 steel;l -16.28 -12.1 37.2 -11.75 -17.32 36.09 1.35 steel;l -16.28 -12.1 37.2 -12.08 -17.7 37.2 1.35 steel;l -16.28 -12.1 37.2 -12.53 -17.91 38.31 1.35 steel;l -16.28 -12.1 37.2 -13.1 -17.94 39.39 1.35 steel;l -16.28 -12.1 37.2 -13.76 -17.79 40.41 1.35 steel;l -16.28 -12.1 37.2 -14.5 -17.47 41.32 1.35 steel;l -16.28 -12.1 37.2 -15.3 -16.99 42.11 1.35 steel;l -16.28 -12.1 37.2 -16.12 -16.35 42.75 1.35 steel;l -16.28 -12.1 37.2 -16.95 -15.59 43.23 1.35 steel;l -16.28 -12.1 37.2 -17.76 -14.73 43.51 1.35 steel;l -15.54 -11.55 37.6 -17.78 -13.23 44.01 1.35 steel;l -15.54 -11.55 37.6 -18.48 -12.23 43.91 1.35 steel;l -15.54 -11.55 37.6 -19.08 -11.21 43.63 1.35 steel;l -15.54 -11.55 37.6 -19.58 -10.2 43.15 1.35 steel;l -15.54 -11.55 37.6 -19.96 -9.24 42.51 1.35 steel;l -15.54 -11.55 37.6 -20.2 -8.34 41.72 1.35 steel;l -15.54 -11.55 37.6 -20.3 -7.54 40.81 1.35 steel;l -15.54 -11.55 37.6 -20.25 -6.86 39.79 1.35 steel;l -15.54 -11.55 37.6 -20.07 -6.33 38.71 1.35 steel;l -15.54 -11.55 37.6 -19.74 -5.95 37.6 1.35 steel;l -15.54 -11.55 37.6 -19.29 -5.74 36.49 1.35 steel;l -15.54 -11.55 37.6 -18.72 -5.71 35.41 1.35 steel;l -15.54 -11.55 37.6 -18.06 -5.86 34.39 1.35 steel;l -15.54 -11.55 37.6 -17.32 -6.18 33.48 1.35 steel;l -15.54 -11.55 37.6 -16.52 -6.66 32.69 1.35 steel;l -15.54 -11.55 37.6 -15.7 -7.3 32.05 1.35 steel;l -15.54 -11.55 37.6 -14.87 -8.06 31.57 1.35 steel;l -15.54 -11.55 37.6 -14.06 -8.92 31.29 1.35 steel;l -15.54 -11.55 37.6 -13.3 -9.87 31.19 1.35 steel;l -15.54 -11.55 37.6 -12.6 -10.87 31.29 1.35 steel;l -15.54 -11.55 37.6 -12 -11.89 31.57 1.35 steel;l -15.54 -11.55 37.6 -11.5 -12.9 32.05 1.35 steel;l -15.54 -11.55 37.6 -11.12 -13.86 32.69 1.35 steel;l -15.54 -11.55 37.6 -10.88 -14.76 33.48 1.35 steel;l -15.54 -11.55 37.6 -10.78 -15.56 34.39 1.35 steel;l -15.54 -11.55 37.6 -10.83 -16.24 35.41 1.35 steel;l -15.54 -11.55 37.6 -11.01 -16.77 36.49 1.35 steel;l -15.54 -11.55 37.6 -11.34 -17.15 37.6 1.35 steel;l -15.54 -11.55 37.6 -11.79 -17.36 38.71 1.35 steel;l -15.54 -11.55 37.6 -12.36 -17.39 39.79 1.35 steel;l -15.54 -11.55 37.6 -13.02 -17.24 40.81 1.35 steel;l -15.54 -11.55 37.6 -13.76 -16.92 41.72 1.35 steel;l -15.54 -11.55 37.6 -14.56 -16.44 42.51 1.35 steel;l -15.54 -11.55 37.6 -15.38 -15.8 43.15 1.35 steel;l -15.54 -11.55 37.6 -16.21 -15.04 43.63 1.35 steel;l -15.54 -11.55 37.6 -17.02 -14.18 43.91 1.35 steel;l -14.8 -11 38 -17.04 -12.68 44.41 1.35 steel;l -14.8 -11 38 -17.74 -11.68 44.31 1.35 steel;l -14.8 -11 38 -18.34 -10.66 44.03 1.35 steel;l -14.8 -11 38 -18.84 -9.65 43.55 1.35 steel;l -14.8 -11 38 -19.22 -8.69 42.91 1.35 steel;l -14.8 -11 38 -19.46 -7.79 42.12 1.35 steel;l -14.8 -11 38 -19.56 -6.99 41.21 1.35 steel;l -14.8 -11 38 -19.51 -6.31 40.19 1.35 steel;l -14.8 -11 38 -19.33 -5.78 39.11 1.35 steel;l -14.8 -11 38 -19 -5.4 38 1.35 steel;l -14.8 -11 38 -18.55 -5.19 36.89 1.35 steel;l -14.8 -11 38 -17.98 -5.16 35.81 1.35 steel;l -14.8 -11 38 -17.32 -5.31 34.79 1.35 steel;l -14.8 -11 38 -16.58 -5.63 33.88 1.35 steel;l -14.8 -11 38 -15.78 -6.11 33.09 1.35 steel;l -14.8 -11 38 -14.96 -6.75 32.45 1.35 steel;l -14.8 -11 38 -14.13 -7.51 31.97 1.35 steel;l -14.8 -11 38 -13.32 -8.37 31.69 1.35 steel;l -14.8 -11 38 -12.56 -9.32 31.59 1.35 steel;l -14.8 -11 38 -11.86 -10.32 31.69 1.35 steel;l -14.8 -11 38 -11.26 -11.34 31.97 1.35 steel;l -14.8 -11 38 -10.76 -12.35 32.45 1.35 steel;l -14.8 -11 38 -10.38 -13.31 33.09 1.35 steel;l -14.8 -11 38 -10.14 -14.21 33.88 1.35 steel;l -14.8 -11 38 -10.04 -15.01 34.79 1.35 steel;l -14.8 -11 38 -10.09 -15.69 35.81 1.35 steel;l -14.8 -11 38 -10.27 -16.22 36.89 1.35 steel;l -14.8 -11 38 -10.6 -16.6 38 1.35 steel;l -14.8 -11 38 -11.05 -16.81 39.11 1.35 steel;l -14.8 -11 38 -11.62 -16.84 40.19 1.35 steel;l -14.8 -11 38 -12.28 -16.69 41.21 1.35 steel;l -14.8 -11 38 -13.02 -16.37 42.12 1.35 steel;l -14.8 -11 38 -13.82 -15.89 42.91 1.35 steel;l -14.8 -11 38 -14.64 -15.25 43.55 1.35 steel;l -14.8 -11 38 -15.47 -14.49 44.03 1.35 steel;l -14.8 -11 38 -16.28 -13.63 44.31 1.35 steel;l -14.06 -10.45 38.4 -16.3 -12.13 44.81 1.35 steel;l -14.06 -10.45 38.4 -17 -11.13 44.71 1.35 steel;l -14.06 -10.45 38.4 -17.6 -10.11 44.43 1.35 steel;l -14.06 -10.45 38.4 -18.1 -9.1 43.95 1.35 steel;l -14.06 -10.45 38.4 -18.48 -8.14 43.31 1.35 steel;l -14.06 -10.45 38.4 -18.72 -7.24 42.52 1.35 steel;l -14.06 -10.45 38.4 -18.82 -6.44 41.61 1.35 steel;l -14.06 -10.45 38.4 -18.77 -5.76 40.59 1.35 steel;l -14.06 -10.45 38.4 -18.59 -5.23 39.51 1.35 steel;l -14.06 -10.45 38.4 -18.26 -4.85 38.4 1.35 steel;l -14.06 -10.45 38.4 -17.81 -4.64 37.29 1.35 steel;l -14.06 -10.45 38.4 -17.24 -4.61 36.21 1.35 steel;l -14.06 -10.45 38.4 -16.58 -4.76 35.19 1.35 steel;l -14.06 -10.45 38.4 -15.84 -5.08 34.28 1.35 steel;l -14.06 -10.45 38.4 -15.04 -5.56 33.49 1.35 steel;l -14.06 -10.45 38.4 -14.22 -6.2 32.85 1.35 steel;l -14.06 -10.45 38.4 -13.39 -6.96 32.37 1.35 steel;l -14.06 -10.45 38.4 -12.58 -7.82 32.09 1.35 steel;l -14.06 -10.45 38.4 -11.82 -8.77 31.99 1.35 steel;l -14.06 -10.45 38.4 -11.12 -9.77 32.09 1.35 steel;l -14.06 -10.45 38.4 -10.52 -10.79 32.37 1.35 steel;l -14.06 -10.45 38.4 -10.02 -11.8 32.85 1.35 steel;l -14.06 -10.45 38.4 -9.64 -12.76 33.49 1.35 steel;l -14.06 -10.45 38.4 -9.4 -13.66 34.28 1.35 steel;l -14.06 -10.45 38.4 -9.3 -14.46 35.19 1.35 steel;l -14.06 -10.45 38.4 -9.35 -15.14 36.21 1.35 steel;l -14.06 -10.45 38.4 -9.53 -15.67 37.29 1.35 steel;l -14.06 -10.45 38.4 -9.86 -16.05 38.4 1.35 steel;l -14.06 -10.45 38.4 -10.31 -16.26 39.51 1.35 steel;l -14.06 -10.45 38.4 -10.88 -16.29 40.59 1.35 steel;l -14.06 -10.45 38.4 -11.54 -16.14 41.61 1.35 steel;l -14.06 -10.45 38.4 -12.28 -15.82 42.52 1.35 steel;l -14.06 -10.45 38.4 -13.08 -15.34 43.31 1.35 steel;l -14.06 -10.45 38.4 -13.9 -14.7 43.95 1.35 steel;l -14.06 -10.45 38.4 -14.73 -13.94 44.43 1.35 steel;l -14.06 -10.45 38.4 -15.54 -13.08 44.71 1.35 steel;l -13.32 -9.9 38.8 -15.56 -11.58 45.21 1.35 steel;l -13.32 -9.9 38.8 -16.26 -10.58 45.11 1.35 steel;l -13.32 -9.9 38.8 -16.86 -9.56 44.83 1.35 steel;l -13.32 -9.9 38.8 -17.36 -8.55 44.35 1.35 steel;l -13.32 -9.9 38.8 -17.74 -7.59 43.71 1.35 steel;l -13.32 -9.9 38.8 -17.98 -6.69 42.92 1.35 steel;l -13.32 -9.9 38.8 -18.08 -5.89 42.01 1.35 steel;l -13.32 -9.9 38.8 -18.03 -5.21 40.99 1.35 steel;l -13.32 -9.9 38.8 -17.85 -4.68 39.91 1.35 steel;l -13.32 -9.9 38.8 -17.52 -4.3 38.8 1.35 steel;l -13.32 -9.9 38.8 -17.07 -4.09 37.69 1.35 steel;l -13.32 -9.9 38.8 -16.5 -4.06 36.61 1.35 steel;l -13.32 -9.9 38.8 -15.84 -4.21 35.59 1.35 steel;l -13.32 -9.9 38.8 -15.1 -4.53 34.68 1.35 steel;l -13.32 -9.9 38.8 -14.3 -5.01 33.89 1.35 steel;l -13.32 -9.9 38.8 -13.48 -5.65 33.25 1.35 steel;l -13.32 -9.9 38.8 -12.65 -6.41 32.77 1.35 steel;l -13.32 -9.9 38.8 -11.84 -7.27 32.49 1.35 steel;l -13.32 -9.9 38.8 -11.08 -8.22 32.39 1.35 steel;l -13.32 -9.9 38.8 -10.38 -9.22 32.49 1.35 steel;l -13.32 -9.9 38.8 -9.78 -10.24 32.77 1.35 steel;l -13.32 -9.9 38.8 -9.28 -11.25 33.25 1.35 steel;l -13.32 -9.9 38.8 -8.9 -12.21 33.89 1.35 steel;l -13.32 -9.9 38.8 -8.66 -13.11 34.68 1.35 steel;l -13.32 -9.9 38.8 -8.56 -13.91 35.59 1.35 steel;l -13.32 -9.9 38.8 -8.61 -14.59 36.61 1.35 steel;l -13.32 -9.9 38.8 -8.79 -15.12 37.69 1.35 steel;l -13.32 -9.9 38.8 -9.12 -15.5 38.8 1.35 steel;l -13.32 -9.9 38.8 -9.57 -15.71 39.91 1.35 steel;l -13.32 -9.9 38.8 -10.14 -15.74 40.99 1.35 steel;l -13.32 -9.9 38.8 -10.8 -15.59 42.01 1.35 steel;l -13.32 -9.9 38.8 -11.54 -15.27 42.92 1.35 steel;l -13.32 -9.9 38.8 -12.34 -14.79 43.71 1.35 steel;l -13.32 -9.9 38.8 -13.16 -14.15 44.35 1.35 steel;l -13.32 -9.9 38.8 -13.99 -13.39 44.83 1.35 steel;l -13.32 -9.9 38.8 -14.8 -12.53 45.11 1.35 steel;l -12.58 -9.35 39.2 -14.82 -11.03 45.61 1.35 steel;l -12.58 -9.35 39.2 -15.52 -10.03 45.51 1.35 steel;l -12.58 -9.35 39.2 -16.12 -9.01 45.23 1.35 steel;l -12.58 -9.35 39.2 -16.62 -8 44.75 1.35 steel;l -12.58 -9.35 39.2 -17 -7.04 44.11 1.35 steel;l -12.58 -9.35 39.2 -17.24 -6.14 43.32 1.35 steel;l -12.58 -9.35 39.2 -17.34 -5.34 42.41 1.35 steel;l -12.58 -9.35 39.2 -17.29 -4.66 41.39 1.35 steel;l -12.58 -9.35 39.2 -17.11 -4.13 40.31 1.35 steel;l -12.58 -9.35 39.2 -16.78 -3.75 39.2 1.35 steel;l -12.58 -9.35 39.2 -16.33 -3.54 38.09 1.35 steel;l -12.58 -9.35 39.2 -15.76 -3.51 37.01 1.35 steel;l -12.58 -9.35 39.2 -15.1 -3.66 35.99 1.35 steel;l -12.58 -9.35 39.2 -14.36 -3.98 35.08 1.35 steel;l -12.58 -9.35 39.2 -13.56 -4.46 34.29 1.35 steel;l -12.58 -9.35 39.2 -12.74 -5.1 33.65 1.35 steel;l -12.58 -9.35 39.2 -11.91 -5.86 33.17 1.35 steel;l -12.58 -9.35 39.2 -11.1 -6.72 32.89 1.35 steel;l -12.58 -9.35 39.2 -10.34 -7.67 32.79 1.35 steel;l -12.58 -9.35 39.2 -9.64 -8.67 32.89 1.35 steel;l -12.58 -9.35 39.2 -9.04 -9.69 33.17 1.35 steel;l -12.58 -9.35 39.2 -8.54 -10.7 33.65 1.35 steel;l -12.58 -9.35 39.2 -8.16 -11.66 34.29 1.35 steel;l -12.58 -9.35 39.2 -7.92 -12.56 35.08 1.35 steel;l -12.58 -9.35 39.2 -7.82 -13.36 35.99 1.35 steel;l -12.58 -9.35 39.2 -7.87 -14.04 37.01 1.35 steel;l -12.58 -9.35 39.2 -8.05 -14.57 38.09 1.35 steel;l -12.58 -9.35 39.2 -8.38 -14.95 39.2 1.35 steel;l -12.58 -9.35 39.2 -8.83 -15.16 40.31 1.35 steel;l -12.58 -9.35 39.2 -9.4 -15.19 41.39 1.35 steel;l -12.58 -9.35 39.2 -10.06 -15.04 42.41 1.35 steel;l -12.58 -9.35 39.2 -10.8 -14.72 43.32 1.35 steel;l -12.58 -9.35 39.2 -11.6 -14.24 44.11 1.35 steel;l -12.58 -9.35 39.2 -12.42 -13.6 44.75 1.35 steel;l -12.58 -9.35 39.2 -13.25 -12.84 45.23 1.35 steel;l -12.58 -9.35 39.2 -14.06 -11.98 45.51 1.35 steel;l -11.84 -8.8 39.6 -14.08 -10.48 46.01 1.35 steel;l -11.84 -8.8 39.6 -14.78 -9.48 45.91 1.35 steel;l -11.84 -8.8 39.6 -15.38 -8.46 45.63 1.35 steel;l -11.84 -8.8 39.6 -15.88 -7.45 45.15 1.35 steel;l -11.84 -8.8 39.6 -16.26 -6.49 44.51 1.35 steel;l -11.84 -8.8 39.6 -16.5 -5.59 43.72 1.35 steel;l -11.84 -8.8 39.6 -16.6 -4.79 42.81 1.35 steel;l -11.84 -8.8 39.6 -16.55 -4.11 41.79 1.35 steel;l -11.84 -8.8 39.6 -16.37 -3.58 40.71 1.35 steel;l -11.84 -8.8 39.6 -16.04 -3.2 39.6 1.35 steel;l -11.84 -8.8 39.6 -15.59 -2.99 38.49 1.35 steel;l -11.84 -8.8 39.6 -15.02 -2.96 37.41 1.35 steel;l -11.84 -8.8 39.6 -14.36 -3.11 36.39 1.35 steel;l -11.84 -8.8 39.6 -13.62 -3.43 35.48 1.35 steel;l -11.84 -8.8 39.6 -12.82 -3.91 34.69 1.35 steel;l -11.84 -8.8 39.6 -12 -4.55 34.05 1.35 steel;l -11.84 -8.8 39.6 -11.17 -5.31 33.57 1.35 steel;l -11.84 -8.8 39.6 -10.36 -6.17 33.29 1.35 steel;l -11.84 -8.8 39.6 -9.6 -7.12 33.19 1.35 steel;l -11.84 -8.8 39.6 -8.9 -8.12 33.29 1.35 steel;l -11.84 -8.8 39.6 -8.3 -9.14 33.57 1.35 steel;l -11.84 -8.8 39.6 -7.8 -10.15 34.05 1.35 steel;l -11.84 -8.8 39.6 -7.42 -11.11 34.69 1.35 steel;l -11.84 -8.8 39.6 -7.18 -12.01 35.48 1.35 steel;l -11.84 -8.8 39.6 -7.08 -12.81 36.39 1.35 steel;l -11.84 -8.8 39.6 -7.13 -13.49 37.41 1.35 steel;l -11.84 -8.8 39.6 -7.31 -14.02 38.49 1.35 steel;l -11.84 -8.8 39.6 -7.64 -14.4 39.6 1.35 steel;l -11.84 -8.8 39.6 -8.09 -14.61 40.71 1.35 steel;l -11.84 -8.8 39.6 -8.66 -14.64 41.79 1.35 steel;l -11.84 -8.8 39.6 -9.32 -14.49 42.81 1.35 steel;l -11.84 -8.8 39.6 -10.06 -14.17 43.72 1.35 steel;l -11.84 -8.8 39.6 -10.86 -13.69 44.51 1.35 steel;l -11.84 -8.8 39.6 -11.68 -13.05 45.15 1.35 steel;l -11.84 -8.8 39.6 -12.51 -12.29 45.63 1.35 steel;l -11.84 -8.8 39.6 -13.32 -11.43 45.91 1.35 steel;l -11.1 -8.25 40 -13.34 -9.93 46.41 1.35 steel;l -11.1 -8.25 40 -14.04 -8.93 46.31 1.35 steel;l -11.1 -8.25 40 -14.64 -7.91 46.03 1.35 steel;l -11.1 -8.25 40 -15.14 -6.9 45.55 1.35 steel;l -11.1 -8.25 40 -15.52 -5.94 44.91 1.35 steel;l -11.1 -8.25 40 -15.76 -5.04 44.12 1.35 steel;l -11.1 -8.25 40 -15.86 -4.24 43.21 1.35 steel;l -11.1 -8.25 40 -15.81 -3.56 42.19 1.35 steel;l -11.1 -8.25 40 -15.63 -3.03 41.11 1.35 steel;l -11.1 -8.25 40 -15.3 -2.65 40 1.35 steel;l -11.1 -8.25 40 -14.85 -2.44 38.89 1.35 steel;l -11.1 -8.25 40 -14.28 -2.41 37.81 1.35 steel;l -11.1 -8.25 40 -13.62 -2.56 36.79 1.35 steel;l -11.1 -8.25 40 -12.88 -2.88 35.88 1.35 steel;l -11.1 -8.25 40 -12.08 -3.36 35.09 1.35 steel;l -11.1 -8.25 40 -11.26 -4 34.45 1.35 steel;l -11.1 -8.25 40 -10.43 -4.76 33.97 1.35 steel;l -11.1 -8.25 40 -9.62 -5.62 33.69 1.35 steel;l -11.1 -8.25 40 -8.86 -6.57 33.59 1.35 steel;l -11.1 -8.25 40 -8.16 -7.57 33.69 1.35 steel;l -11.1 -8.25 40 -7.56 -8.59 33.97 1.35 steel;l -11.1 -8.25 40 -7.06 -9.6 34.45 1.35 steel;l -11.1 -8.25 40 -6.68 -10.56 35.09 1.35 steel;l -11.1 -8.25 40 -6.44 -11.46 35.88 1.35 steel;l -11.1 -8.25 40 -6.34 -12.26 36.79 1.35 steel;l -11.1 -8.25 40 -6.39 -12.94 37.81 1.35 steel;l -11.1 -8.25 40 -6.57 -13.47 38.89 1.35 steel;l -11.1 -8.25 40 -6.9 -13.85 40 1.35 steel;l -11.1 -8.25 40 -7.35 -14.06 41.11 1.35 steel;l -11.1 -8.25 40 -7.92 -14.09 42.19 1.35 steel;l -11.1 -8.25 40 -8.58 -13.94 43.21 1.35 steel;l -11.1 -8.25 40 -9.32 -13.62 44.12 1.35 steel;l -11.1 -8.25 40 -10.12 -13.14 44.91 1.35 steel;l -11.1 -8.25 40 -10.94 -12.5 45.55 1.35 steel;l -11.1 -8.25 40 -11.77 -11.74 46.03 1.35 steel;l -11.1 -8.25 40 -12.58 -10.88 46.31 1.35 steel;l -10.36 -7.7 40.4 -12.6 -9.38 46.81 1.35 steel;l -10.36 -7.7 40.4 -13.3 -8.38 46.71 1.35 steel;l -10.36 -7.7 40.4 -13.9 -7.36 46.43 1.35 steel;l -10.36 -7.7 40.4 -14.4 -6.35 45.95 1.35 steel;l -10.36 -7.7 40.4 -14.78 -5.39 45.31 1.35 steel;l -10.36 -7.7 40.4 -15.02 -4.49 44.52 1.35 steel;l -10.36 -7.7 40.4 -15.12 -3.69 43.61 1.35 steel;l -10.36 -7.7 40.4 -15.07 -3.01 42.59 1.35 steel;l -10.36 -7.7 40.4 -14.89 -2.48 41.51 1.35 steel;l -10.36 -7.7 40.4 -14.56 -2.1 40.4 1.35 steel;l -10.36 -7.7 40.4 -14.11 -1.89 39.29 1.35 steel;l -10.36 -7.7 40.4 -13.54 -1.86 38.21 1.35 steel;l -10.36 -7.7 40.4 -12.88 -2.01 37.19 1.35 steel;l -10.36 -7.7 40.4 -12.14 -2.33 36.28 1.35 steel;l -10.36 -7.7 40.4 -11.34 -2.81 35.49 1.35 steel;l -10.36 -7.7 40.4 -10.52 -3.45 34.85 1.35 steel;l -10.36 -7.7 40.4 -9.69 -4.21 34.37 1.35 steel;l -10.36 -7.7 40.4 -8.88 -5.07 34.09 1.35 steel;l -10.36 -7.7 40.4 -8.12 -6.02 33.99 1.35 steel;l -10.36 -7.7 40.4 -7.42 -7.02 34.09 1.35 steel;l -10.36 -7.7 40.4 -6.82 -8.04 34.37 1.35 steel;l -10.36 -7.7 40.4 -6.32 -9.05 34.85 1.35 steel;l -10.36 -7.7 40.4 -5.94 -10.01 35.49 1.35 steel;l -10.36 -7.7 40.4 -5.7 -10.91 36.28 1.35 steel;l -10.36 -7.7 40.4 -5.6 -11.71 37.19 1.35 steel;l -10.36 -7.7 40.4 -5.65 -12.39 38.21 1.35 steel;l -10.36 -7.7 40.4 -5.83 -12.92 39.29 1.35 steel;l -10.36 -7.7 40.4 -6.16 -13.3 40.4 1.35 steel;l -10.36 -7.7 40.4 -6.61 -13.51 41.51 1.35 steel;l -10.36 -7.7 40.4 -7.18 -13.54 42.59 1.35 steel;l -10.36 -7.7 40.4 -7.84 -13.39 43.61 1.35 steel;l -10.36 -7.7 40.4 -8.58 -13.07 44.52 1.35 steel;l -10.36 -7.7 40.4 -9.38 -12.59 45.31 1.35 steel;l -10.36 -7.7 40.4 -10.2 -11.95 45.95 1.35 steel;l -10.36 -7.7 40.4 -11.03 -11.19 46.43 1.35 steel;l -10.36 -7.7 40.4 -11.84 -10.33 46.71 1.35 steel;l -9.62 -7.15 40.8 -11.86 -8.83 47.21 1.35 steel;l -9.62 -7.15 40.8 -12.56 -7.83 47.11 1.35 steel;l -9.62 -7.15 40.8 -13.16 -6.81 46.83 1.35 steel;l -9.62 -7.15 40.8 -13.66 -5.8 46.35 1.35 steel;l -9.62 -7.15 40.8 -14.04 -4.84 45.71 1.35 steel;l -9.62 -7.15 40.8 -14.28 -3.94 44.92 1.35 steel;l -9.62 -7.15 40.8 -14.38 -3.14 44.01 1.35 steel;l -9.62 -7.15 40.8 -14.33 -2.46 42.99 1.35 steel;l -9.62 -7.15 40.8 -14.15 -1.93 41.91 1.35 steel;l -9.62 -7.15 40.8 -13.82 -1.55 40.8 1.35 steel;l -9.62 -7.15 40.8 -13.37 -1.34 39.69 1.35 steel;l -9.62 -7.15 40.8 -12.8 -1.31 38.61 1.35 steel;l -9.62 -7.15 40.8 -12.14 -1.46 37.59 1.35 steel;l -9.62 -7.15 40.8 -11.4 -1.78 36.68 1.35 steel;l -9.62 -7.15 40.8 -10.6 -2.26 35.89 1.35 steel;l -9.62 -7.15 40.8 -9.78 -2.9 35.25 1.35 steel;l -9.62 -7.15 40.8 -8.95 -3.66 34.77 1.35 steel;l -9.62 -7.15 40.8 -8.14 -4.52 34.49 1.35 steel;l -9.62 -7.15 40.8 -7.38 -5.47 34.39 1.35 steel;l -9.62 -7.15 40.8 -6.68 -6.47 34.49 1.35 steel;l -9.62 -7.15 40.8 -6.08 -7.49 34.77 1.35 steel;l -9.62 -7.15 40.8 -5.58 -8.5 35.25 1.35 steel;l -9.62 -7.15 40.8 -5.2 -9.46 35.89 1.35 steel;l -9.62 -7.15 40.8 -4.96 -10.36 36.68 1.35 steel;l -9.62 -7.15 40.8 -4.86 -11.16 37.59 1.35 steel;l -9.62 -7.15 40.8 -4.91 -11.84 38.61 1.35 steel;l -9.62 -7.15 40.8 -5.09 -12.37 39.69 1.35 steel;l -9.62 -7.15 40.8 -5.42 -12.75 40.8 1.35 steel;l -9.62 -7.15 40.8 -5.87 -12.96 41.91 1.35 steel;l -9.62 -7.15 40.8 -6.44 -12.99 42.99 1.35 steel;l -9.62 -7.15 40.8 -7.1 -12.84 44.01 1.35 steel;l -9.62 -7.15 40.8 -7.84 -12.52 44.92 1.35 steel;l -9.62 -7.15 40.8 -8.64 -12.04 45.71 1.35 steel;l -9.62 -7.15 40.8 -9.46 -11.4 46.35 1.35 steel;l -9.62 -7.15 40.8 -10.29 -10.64 46.83 1.35 steel;l -9.62 -7.15 40.8 -11.1 -9.78 47.11 1.35 steel;l -8.88 -6.6 41.2 -11.12 -8.28 47.61 1.35 steel;l -8.88 -6.6 41.2 -11.82 -7.28 47.51 1.35 steel;l -8.88 -6.6 41.2 -12.42 -6.26 47.23 1.35 steel;l -8.88 -6.6 41.2 -12.92 -5.25 46.75 1.35 steel;l -8.88 -6.6 41.2 -13.3 -4.29 46.11 1.35 steel;l -8.88 -6.6 41.2 -13.54 -3.39 45.32 1.35 steel;l -8.88 -6.6 41.2 -13.64 -2.59 44.41 1.35 steel;l -8.88 -6.6 41.2 -13.59 -1.91 43.39 1.35 steel;l -8.88 -6.6 41.2 -13.41 -1.38 42.31 1.35 steel;l -8.88 -6.6 41.2 -13.08 -1 41.2 1.35 steel;l -8.88 -6.6 41.2 -12.63 -0.79 40.09 1.35 steel;l -8.88 -6.6 41.2 -12.06 -0.76 39.01 1.35 steel;l -8.88 -6.6 41.2 -11.4 -0.91 37.99 1.35 steel;l -8.88 -6.6 41.2 -10.66 -1.23 37.08 1.35 steel;l -8.88 -6.6 41.2 -9.86 -1.71 36.29 1.35 steel;l -8.88 -6.6 41.2 -9.04 -2.35 35.65 1.35 steel;l -8.88 -6.6 41.2 -8.21 -3.11 35.17 1.35 steel;l -8.88 -6.6 41.2 -7.4 -3.97 34.89 1.35 steel;l -8.88 -6.6 41.2 -6.64 -4.92 34.79 1.35 steel;l -8.88 -6.6 41.2 -5.94 -5.92 34.89 1.35 steel;l -8.88 -6.6 41.2 -5.34 -6.94 35.17 1.35 steel;l -8.88 -6.6 41.2 -4.84 -7.95 35.65 1.35 steel;l -8.88 -6.6 41.2 -4.46 -8.91 36.29 1.35 steel;l -8.88 -6.6 41.2 -4.22 -9.81 37.08 1.35 steel;l -8.88 -6.6 41.2 -4.12 -10.61 37.99 1.35 steel;l -8.88 -6.6 41.2 -4.17 -11.29 39.01 1.35 steel;l -8.88 -6.6 41.2 -4.35 -11.82 40.09 1.35 steel;l -8.88 -6.6 41.2 -4.68 -12.2 41.2 1.35 steel;l -8.88 -6.6 41.2 -5.13 -12.41 42.31 1.35 steel;l -8.88 -6.6 41.2 -5.7 -12.44 43.39 1.35 steel;l -8.88 -6.6 41.2 -6.36 -12.29 44.41 1.35 steel;l -8.88 -6.6 41.2 -7.1 -11.97 45.32 1.35 steel;l -8.88 -6.6 41.2 -7.9 -11.49 46.11 1.35 steel;l -8.88 -6.6 41.2 -8.72 -10.85 46.75 1.35 steel;l -8.88 -6.6 41.2 -9.55 -10.09 47.23 1.35 steel;l -8.88 -6.6 41.2 -10.36 -9.23 47.51 1.35 steel;l -8.14 -6.05 41.6 -10.38 -7.73 48.01 1.35 steel;l -8.14 -6.05 41.6 -11.08 -6.73 47.91 1.35 steel;l -8.14 -6.05 41.6 -11.68 -5.71 47.63 1.35 steel;l -8.14 -6.05 41.6 -12.18 -4.7 47.15 1.35 steel;l -8.14 -6.05 41.6 -12.56 -3.74 46.51 1.35 steel;l -8.14 -6.05 41.6 -12.8 -2.84 45.72 1.35 steel;l -8.14 -6.05 41.6 -12.9 -2.04 44.81 1.35 steel;l -8.14 -6.05 41.6 -12.85 -1.36 43.79 1.35 steel;l -8.14 -6.05 41.6 -12.67 -0.83 42.71 1.35 steel;l -8.14 -6.05 41.6 -12.34 -0.45 41.6 1.35 steel;l -8.14 -6.05 41.6 -11.89 -0.24 40.49 1.35 steel;l -8.14 -6.05 41.6 -11.32 -0.21 39.41 1.35 steel;l -8.14 -6.05 41.6 -10.66 -0.36 38.39 1.35 steel;l -8.14 -6.05 41.6 -9.92 -0.68 37.48 1.35 steel;l -8.14 -6.05 41.6 -9.12 -1.16 36.69 1.35 steel;l -8.14 -6.05 41.6 -8.3 -1.8 36.05 1.35 steel;l -8.14 -6.05 41.6 -7.47 -2.56 35.57 1.35 steel;l -8.14 -6.05 41.6 -6.66 -3.42 35.29 1.35 steel;l -8.14 -6.05 41.6 -5.9 -4.37 35.19 1.35 steel;l -8.14 -6.05 41.6 -5.2 -5.37 35.29 1.35 steel;l -8.14 -6.05 41.6 -4.6 -6.39 35.57 1.35 steel;l -8.14 -6.05 41.6 -4.1 -7.4 36.05 1.35 steel;l -8.14 -6.05 41.6 -3.72 -8.36 36.69 1.35 steel;l -8.14 -6.05 41.6 -3.48 -9.26 37.48 1.35 steel;l -8.14 -6.05 41.6 -3.38 -10.06 38.39 1.35 steel;l -8.14 -6.05 41.6 -3.43 -10.74 39.41 1.35 steel;l -8.14 -6.05 41.6 -3.61 -11.27 40.49 1.35 steel;l -8.14 -6.05 41.6 -3.94 -11.65 41.6 1.35 steel;l -8.14 -6.05 41.6 -4.39 -11.86 42.71 1.35 steel;l -8.14 -6.05 41.6 -4.96 -11.89 43.79 1.35 steel;l -8.14 -6.05 41.6 -5.62 -11.74 44.81 1.35 steel;l -8.14 -6.05 41.6 -6.36 -11.42 45.72 1.35 steel;l -8.14 -6.05 41.6 -7.16 -10.94 46.51 1.35 steel;l -8.14 -6.05 41.6 -7.98 -10.3 47.15 1.35 steel;l -8.14 -6.05 41.6 -8.81 -9.54 47.63 1.35 steel;l -8.14 -6.05 41.6 -9.62 -8.68 47.91 1.35 steel;l -7.4 -5.5 42 -10.6 -7.9 51.16 1.35 gold;l -7.4 -5.5 42 -11.59 -6.47 51.02 1.35 gold;l -7.4 -5.5 42 -12.46 -5.02 50.61 1.35 gold;l -7.4 -5.5 42 -13.17 -3.58 49.93 1.35 gold;l -7.4 -5.5 42 -13.71 -2.2 49.02 1.35 gold;l -7.4 -5.5 42 -14.05 -0.91 47.89 1.35 gold;l -7.4 -5.5 42 -14.2 0.23 46.58 1.35 gold;l -7.4 -5.5 42 -14.13 1.2 45.13 1.35 gold;l -7.4 -5.5 42 -13.86 1.96 43.59 1.35 gold;l -7.4 -5.5 42 -13.4 2.5 42 1.35 gold;l -7.4 -5.5 42 -12.75 2.8 40.41 1.35 gold;l -7.4 -5.5 42 -11.94 2.84 38.87 1.35 gold;l -7.4 -5.5 42 -11 2.63 37.42 1.35 gold;l -7.4 -5.5 42 -9.94 2.17 36.11 1.35 gold;l -7.4 -5.5 42 -8.81 1.48 34.98 1.35 gold;l -7.4 -5.5 42 -7.63 0.58 34.07 1.35 gold;l -7.4 -5.5 42 -6.45 -0.51 33.39 1.35 gold;l -7.4 -5.5 42 -5.29 -1.75 32.98 1.35 gold;l -7.4 -5.5 42 -4.2 -3.1 32.84 1.35 gold;l -7.4 -5.5 42 -3.21 -4.53 32.98 1.35 gold;l -7.4 -5.5 42 -2.34 -5.98 33.39 1.35 gold;l -7.4 -5.5 42 -1.63 -7.42 34.07 1.35 gold;l -7.4 -5.5 42 -1.09 -8.8 34.98 1.35 gold;l -7.4 -5.5 42 -0.75 -10.09 36.11 1.35 gold;l -7.4 -5.5 42 -0.6 -11.23 37.42 1.35 gold;l -7.4 -5.5 42 -0.67 -12.2 38.87 1.35 gold;l -7.4 -5.5 42 -0.94 -12.96 40.41 1.35 gold;l -7.4 -5.5 42 -1.4 -13.5 42 1.35 gold;l -7.4 -5.5 42 -2.05 -13.8 43.59 1.35 gold;l -7.4 -5.5 42 -2.86 -13.84 45.13 1.35 gold;l -7.4 -5.5 42 -3.8 -13.63 46.58 1.35 gold;l -7.4 -5.5 42 -4.86 -13.17 47.89 1.35 gold;l -7.4 -5.5 42 -5.99 -12.48 49.02 1.35 gold;l -7.4 -5.5 42 -7.17 -11.58 49.93 1.35 gold;l -7.4 -5.5 42 -8.35 -10.49 50.61 1.35 gold;l -7.4 -5.5 42 -9.51 -9.25 51.02 1.35 gold;l -6.66 -4.95 42.4 -9.86 -7.35 51.56 1.35 slate;l -6.66 -4.95 42.4 -10.85 -5.92 51.42 1.35 slate;l -6.66 -4.95 42.4 -11.72 -4.47 51.01 1.35 slate;l -6.66 -4.95 42.4 -12.43 -3.03 50.33 1.35 slate;l -6.66 -4.95 42.4 -12.97 -1.65 49.42 1.35 slate;l -6.66 -4.95 42.4 -13.31 -0.36 48.29 1.35 slate;l -6.66 -4.95 42.4 -13.46 0.78 46.98 1.35 slate;l -6.66 -4.95 42.4 -13.39 1.75 45.53 1.35 slate;l -6.66 -4.95 42.4 -13.12 2.51 43.99 1.35 slate;l -6.66 -4.95 42.4 -12.66 3.05 42.4 1.35 slate;l -6.66 -4.95 42.4 -12.01 3.35 40.81 1.35 slate;l -6.66 -4.95 42.4 -11.2 3.39 39.27 1.35 slate;l -6.66 -4.95 42.4 -10.26 3.18 37.82 1.35 slate;l -6.66 -4.95 42.4 -9.2 2.72 36.51 1.35 slate;l -6.66 -4.95 42.4 -8.07 2.03 35.38 1.35 slate;l -6.66 -4.95 42.4 -6.89 1.13 34.47 1.35 slate;l -6.66 -4.95 42.4 -5.71 0.04 33.79 1.35 slate;l -6.66 -4.95 42.4 -4.55 -1.2 33.38 1.35 slate;l -6.66 -4.95 42.4 -3.46 -2.55 33.24 1.35 slate;l -6.66 -4.95 42.4 -2.47 -3.98 33.38 1.35 slate;l -6.66 -4.95 42.4 -1.6 -5.43 33.79 1.35 slate;l -6.66 -4.95 42.4 -0.89 -6.87 34.47 1.35 slate;l -6.66 -4.95 42.4 -0.35 -8.25 35.38 1.35 slate;l -6.66 -4.95 42.4 -0.01 -9.54 36.51 1.35 slate;l -6.66 -4.95 42.4 0.14 -10.68 37.82 1.35 slate;l -6.66 -4.95 42.4 0.07 -11.65 39.27 1.35 slate;l -6.66 -4.95 42.4 -0.2 -12.41 40.81 1.35 slate;l -6.66 -4.95 42.4 -0.66 -12.95 42.4 1.35 slate;l -6.66 -4.95 42.4 -1.31 -13.25 43.99 1.35 slate;l -6.66 -4.95 42.4 -2.12 -13.29 45.53 1.35 slate;l -6.66 -4.95 42.4 -3.06 -13.08 46.98 1.35 slate;l -6.66 -4.95 42.4 -4.12 -12.62 48.29 1.35 slate;l -6.66 -4.95 42.4 -5.25 -11.93 49.42 1.35 slate;l -6.66 -4.95 42.4 -6.43 -11.03 50.33 1.35 slate;l -6.66 -4.95 42.4 -7.61 -9.94 51.01 1.35 slate;l -6.66 -4.95 42.4 -8.77 -8.7 51.42 1.35 slate;l -5.92 -4.4 42.8 -9.12 -6.8 51.96 1.35 slate;l -5.92 -4.4 42.8 -10.11 -5.37 51.82 1.35 slate;l -5.92 -4.4 42.8 -10.98 -3.92 51.41 1.35 slate;l -5.92 -4.4 42.8 -11.69 -2.48 50.73 1.35 slate;l -5.92 -4.4 42.8 -12.23 -1.1 49.82 1.35 slate;l -5.92 -4.4 42.8 -12.57 0.19 48.69 1.35 slate;l -5.92 -4.4 42.8 -12.72 1.33 47.38 1.35 slate;l -5.92 -4.4 42.8 -12.65 2.3 45.93 1.35 slate;l -5.92 -4.4 42.8 -12.38 3.06 44.39 1.35 slate;l -5.92 -4.4 42.8 -11.92 3.6 42.8 1.35 slate;l -5.92 -4.4 42.8 -11.27 3.9 41.21 1.35 slate;l -5.92 -4.4 42.8 -10.46 3.94 39.67 1.35 slate;l -5.92 -4.4 42.8 -9.52 3.73 38.22 1.35 slate;l -5.92 -4.4 42.8 -8.46 3.27 36.91 1.35 slate;l -5.92 -4.4 42.8 -7.33 2.58 35.78 1.35 slate;l -5.92 -4.4 42.8 -6.15 1.68 34.87 1.35 slate;l -5.92 -4.4 42.8 -4.97 0.59 34.19 1.35 slate;l -5.92 -4.4 42.8 -3.81 -0.65 33.78 1.35 slate;l -5.92 -4.4 42.8 -2.72 -2 33.64 1.35 slate;l -5.92 -4.4 42.8 -1.73 -3.43 33.78 1.35 slate;l -5.92 -4.4 42.8 -0.86 -4.88 34.19 1.35 slate;l -5.92 -4.4 42.8 -0.15 -6.32 34.87 1.35 slate;l -5.92 -4.4 42.8 0.39 -7.7 35.78 1.35 slate;l -5.92 -4.4 42.8 0.73 -8.99 36.91 1.35 slate;l -5.92 -4.4 42.8 0.88 -10.13 38.22 1.35 slate;l -5.92 -4.4 42.8 0.81 -11.1 39.67 1.35 slate;l -5.92 -4.4 42.8 0.54 -11.86 41.21 1.35 slate;l -5.92 -4.4 42.8 0.08 -12.4 42.8 1.35 slate;l -5.92 -4.4 42.8 -0.57 -12.7 44.39 1.35 slate;l -5.92 -4.4 42.8 -1.38 -12.74 45.93 1.35 slate;l -5.92 -4.4 42.8 -2.32 -12.53 47.38 1.35 slate;l -5.92 -4.4 42.8 -3.38 -12.07 48.69 1.35 slate;l -5.92 -4.4 42.8 -4.51 -11.38 49.82 1.35 slate;l -5.92 -4.4 42.8 -5.69 -10.48 50.73 1.35 slate;l -5.92 -4.4 42.8 -6.87 -9.39 51.41 1.35 slate;l -5.92 -4.4 42.8 -8.03 -8.15 51.82 1.35 slate;l -5.18 -3.85 43.2 -8.38 -6.25 52.36 1.35 slate;l -5.18 -3.85 43.2 -9.37 -4.82 52.22 1.35 slate;l -5.18 -3.85 43.2 -10.24 -3.37 51.81 1.35 slate;l -5.18 -3.85 43.2 -10.95 -1.93 51.13 1.35 slate;l -5.18 -3.85 43.2 -11.49 -0.55 50.22 1.35 slate;l -5.18 -3.85 43.2 -11.83 0.74 49.09 1.35 slate;l -5.18 -3.85 43.2 -11.98 1.88 47.78 1.35 slate;l -5.18 -3.85 43.2 -11.91 2.85 46.33 1.35 slate;l -5.18 -3.85 43.2 -11.64 3.61 44.79 1.35 slate;l -5.18 -3.85 43.2 -11.18 4.15 43.2 1.35 slate;l -5.18 -3.85 43.2 -10.53 4.45 41.61 1.35 slate;l -5.18 -3.85 43.2 -9.72 4.49 40.07 1.35 slate;l -5.18 -3.85 43.2 -8.78 4.28 38.62 1.35 slate;l -5.18 -3.85 43.2 -7.72 3.82 37.31 1.35 slate;l -5.18 -3.85 43.2 -6.59 3.13 36.18 1.35 slate;l -5.18 -3.85 43.2 -5.41 2.23 35.27 1.35 slate;l -5.18 -3.85 43.2 -4.23 1.14 34.59 1.35 slate;l -5.18 -3.85 43.2 -3.07 -0.1 34.18 1.35 slate;l -5.18 -3.85 43.2 -1.98 -1.45 34.04 1.35 slate;l -5.18 -3.85 43.2 -0.99 -2.88 34.18 1.35 slate;l -5.18 -3.85 43.2 -0.12 -4.33 34.59 1.35 slate;l -5.18 -3.85 43.2 0.59 -5.77 35.27 1.35 slate;l -5.18 -3.85 43.2 1.13 -7.15 36.18 1.35 slate;l -5.18 -3.85 43.2 1.47 -8.44 37.31 1.35 slate;l -5.18 -3.85 43.2 1.62 -9.58 38.62 1.35 slate;l -5.18 -3.85 43.2 1.55 -10.55 40.07 1.35 slate;l -5.18 -3.85 43.2 1.28 -11.31 41.61 1.35 slate;l -5.18 -3.85 43.2 0.82 -11.85 43.2 1.35 slate;l -5.18 -3.85 43.2 0.17 -12.15 44.79 1.35 slate;l -5.18 -3.85 43.2 -0.64 -12.19 46.33 1.35 slate;l -5.18 -3.85 43.2 -1.58 -11.98 47.78 1.35 slate;l -5.18 -3.85 43.2 -2.64 -11.52 49.09 1.35 slate;l -5.18 -3.85 43.2 -3.77 -10.83 50.22 1.35 slate;l -5.18 -3.85 43.2 -4.95 -9.93 51.13 1.35 slate;l -5.18 -3.85 43.2 -6.13 -8.84 51.81 1.35 slate;l -5.18 -3.85 43.2 -7.29 -7.6 52.22 1.35 slate;l -4.44 -3.3 43.6 -7.64 -5.7 52.76 1.35 slate;l -4.44 -3.3 43.6 -8.63 -4.27 52.62 1.35 slate;l -4.44 -3.3 43.6 -9.5 -2.82 52.21 1.35 slate;l -4.44 -3.3 43.6 -10.21 -1.38 51.53 1.35 slate;l -4.44 -3.3 43.6 -10.75 0 50.62 1.35 slate;l -4.44 -3.3 43.6 -11.09 1.29 49.49 1.35 slate;l -4.44 -3.3 43.6 -11.24 2.43 48.18 1.35 slate;l -4.44 -3.3 43.6 -11.17 3.4 46.73 1.35 slate;l -4.44 -3.3 43.6 -10.9 4.16 45.19 1.35 slate;l -4.44 -3.3 43.6 -10.44 4.7 43.6 1.35 slate;l -4.44 -3.3 43.6 -9.79 5 42.01 1.35 slate;l -4.44 -3.3 43.6 -8.98 5.04 40.47 1.35 slate;l -4.44 -3.3 43.6 -8.04 4.83 39.02 1.35 slate;l -4.44 -3.3 43.6 -6.98 4.37 37.71 1.35 slate;l -4.44 -3.3 43.6 -5.85 3.68 36.58 1.35 slate;l -4.44 -3.3 43.6 -4.67 2.78 35.67 1.35 slate;l -4.44 -3.3 43.6 -3.49 1.69 34.99 1.35 slate;l -4.44 -3.3 43.6 -2.33 0.45 34.58 1.35 slate;l -4.44 -3.3 43.6 -1.24 -0.9 34.44 1.35 slate;l -4.44 -3.3 43.6 -0.25 -2.33 34.58 1.35 slate;l -4.44 -3.3 43.6 0.62 -3.78 34.99 1.35 slate;l -4.44 -3.3 43.6 1.33 -5.22 35.67 1.35 slate;l -4.44 -3.3 43.6 1.87 -6.6 36.58 1.35 slate;l -4.44 -3.3 43.6 2.21 -7.89 37.71 1.35 slate;l -4.44 -3.3 43.6 2.36 -9.03 39.02 1.35 slate;l -4.44 -3.3 43.6 2.29 -10 40.47 1.35 slate;l -4.44 -3.3 43.6 2.02 -10.76 42.01 1.35 slate;l -4.44 -3.3 43.6 1.56 -11.3 43.6 1.35 slate;l -4.44 -3.3 43.6 0.91 -11.6 45.19 1.35 slate;l -4.44 -3.3 43.6 0.1 -11.64 46.73 1.35 slate;l -4.44 -3.3 43.6 -0.84 -11.43 48.18 1.35 slate;l -4.44 -3.3 43.6 -1.9 -10.97 49.49 1.35 slate;l -4.44 -3.3 43.6 -3.03 -10.28 50.62 1.35 slate;l -4.44 -3.3 43.6 -4.21 -9.38 51.53 1.35 slate;l -4.44 -3.3 43.6 -5.39 -8.29 52.21 1.35 slate;l -4.44 -3.3 43.6 -6.55 -7.05 52.62 1.35 slate;l -3.7 -2.75 44 -6.9 -5.15 53.16 1.35 slate;l -3.7 -2.75 44 -7.89 -3.72 53.02 1.35 slate;l -3.7 -2.75 44 -8.76 -2.27 52.61 1.35 slate;l -3.7 -2.75 44 -9.47 -0.83 51.93 1.35 slate;l -3.7 -2.75 44 -10.01 0.55 51.02 1.35 slate;l -3.7 -2.75 44 -10.35 1.84 49.89 1.35 slate;l -3.7 -2.75 44 -10.5 2.98 48.58 1.35 slate;l -3.7 -2.75 44 -10.43 3.95 47.13 1.35 slate;l -3.7 -2.75 44 -10.16 4.71 45.59 1.35 slate;l -3.7 -2.75 44 -9.7 5.25 44 1.35 slate;l -3.7 -2.75 44 -9.05 5.55 42.41 1.35 slate;l -3.7 -2.75 44 -8.24 5.59 40.87 1.35 slate;l -3.7 -2.75 44 -7.3 5.38 39.42 1.35 slate;l -3.7 -2.75 44 -6.24 4.92 38.11 1.35 slate;l -3.7 -2.75 44 -5.11 4.23 36.98 1.35 slate;l -3.7 -2.75 44 -3.93 3.33 36.07 1.35 slate;l -3.7 -2.75 44 -2.75 2.24 35.39 1.35 slate;l -3.7 -2.75 44 -1.59 1 34.98 1.35 slate;l -3.7 -2.75 44 -0.5 -0.35 34.84 1.35 slate;l -3.7 -2.75 44 0.49 -1.78 34.98 1.35 slate;l -3.7 -2.75 44 1.36 -3.23 35.39 1.35 slate;l -3.7 -2.75 44 2.07 -4.67 36.07 1.35 slate;l -3.7 -2.75 44 2.61 -6.05 36.98 1.35 slate;l -3.7 -2.75 44 2.95 -7.34 38.11 1.35 slate;l -3.7 -2.75 44 3.1 -8.48 39.42 1.35 slate;l -3.7 -2.75 44 3.03 -9.45 40.87 1.35 slate;l -3.7 -2.75 44 2.76 -10.21 42.41 1.35 slate;l -3.7 -2.75 44 2.3 -10.75 44 1.35 slate;l -3.7 -2.75 44 1.65 -11.05 45.59 1.35 slate;l -3.7 -2.75 44 0.84 -11.09 47.13 1.35 slate;l -3.7 -2.75 44 -0.1 -10.88 48.58 1.35 slate;l -3.7 -2.75 44 -1.16 -10.42 49.89 1.35 slate;l -3.7 -2.75 44 -2.29 -9.73 51.02 1.35 slate;l -3.7 -2.75 44 -3.47 -8.83 51.93 1.35 slate;l -3.7 -2.75 44 -4.65 -7.74 52.61 1.35 slate;l -3.7 -2.75 44 -5.81 -6.5 53.02 1.35 slate;l -2.96 -2.2 44.4 -6.16 -4.6 53.56 1.35 slate;l -2.96 -2.2 44.4 -7.15 -3.17 53.42 1.35 slate;l -2.96 -2.2 44.4 -8.02 -1.72 53.01 1.35 slate;l -2.96 -2.2 44.4 -8.73 -0.28 52.33 1.35 slate;l -2.96 -2.2 44.4 -9.27 1.1 51.42 1.35 slate;l -2.96 -2.2 44.4 -9.61 2.39 50.29 1.35 slate;l -2.96 -2.2 44.4 -9.76 3.53 48.98 1.35 slate;l -2.96 -2.2 44.4 -9.69 4.5 47.53 1.35 slate;l -2.96 -2.2 44.4 -9.42 5.26 45.99 1.35 slate;l -2.96 -2.2 44.4 -8.96 5.8 44.4 1.35 slate;l -2.96 -2.2 44.4 -8.31 6.1 42.81 1.35 slate;l -2.96 -2.2 44.4 -7.5 6.14 41.27 1.35 slate;l -2.96 -2.2 44.4 -6.56 5.93 39.82 1.35 slate;l -2.96 -2.2 44.4 -5.5 5.47 38.51 1.35 slate;l -2.96 -2.2 44.4 -4.37 4.78 37.38 1.35 slate;l -2.96 -2.2 44.4 -3.19 3.88 36.47 1.35 slate;l -2.96 -2.2 44.4 -2.01 2.79 35.79 1.35 slate;l -2.96 -2.2 44.4 -0.85 1.55 35.38 1.35 slate;l -2.96 -2.2 44.4 0.24 0.2 35.24 1.35 slate;l -2.96 -2.2 44.4 1.23 -1.23 35.38 1.35 slate;l -2.96 -2.2 44.4 2.1 -2.68 35.79 1.35 slate;l -2.96 -2.2 44.4 2.81 -4.12 36.47 1.35 slate;l -2.96 -2.2 44.4 3.35 -5.5 37.38 1.35 slate;l -2.96 -2.2 44.4 3.69 -6.79 38.51 1.35 slate;l -2.96 -2.2 44.4 3.84 -7.93 39.82 1.35 slate;l -2.96 -2.2 44.4 3.77 -8.9 41.27 1.35 slate;l -2.96 -2.2 44.4 3.5 -9.66 42.81 1.35 slate;l -2.96 -2.2 44.4 3.04 -10.2 44.4 1.35 slate;l -2.96 -2.2 44.4 2.39 -10.5 45.99 1.35 slate;l -2.96 -2.2 44.4 1.58 -10.54 47.53 1.35 slate;l -2.96 -2.2 44.4 0.64 -10.33 48.98 1.35 slate;l -2.96 -2.2 44.4 -0.42 -9.87 50.29 1.35 slate;l -2.96 -2.2 44.4 -1.55 -9.18 51.42 1.35 slate;l -2.96 -2.2 44.4 -2.73 -8.28 52.33 1.35 slate;l -2.96 -2.2 44.4 -3.91 -7.19 53.01 1.35 slate;l -2.96 -2.2 44.4 -5.07 -5.95 53.42 1.35 slate;l -2.22 -1.65 44.8 -5.42 -4.05 53.96 1.35 slate;l -2.22 -1.65 44.8 -6.41 -2.62 53.82 1.35 slate;l -2.22 -1.65 44.8 -7.28 -1.17 53.41 1.35 slate;l -2.22 -1.65 44.8 -7.99 0.27 52.73 1.35 slate;l -2.22 -1.65 44.8 -8.53 1.65 51.82 1.35 slate;l -2.22 -1.65 44.8 -8.87 2.94 50.69 1.35 slate;l -2.22 -1.65 44.8 -9.02 4.08 49.38 1.35 slate;l -2.22 -1.65 44.8 -8.95 5.05 47.93 1.35 slate;l -2.22 -1.65 44.8 -8.68 5.81 46.39 1.35 slate;l -2.22 -1.65 44.8 -8.22 6.35 44.8 1.35 slate;l -2.22 -1.65 44.8 -7.57 6.65 43.21 1.35 slate;l -2.22 -1.65 44.8 -6.76 6.69 41.67 1.35 slate;l -2.22 -1.65 44.8 -5.82 6.48 40.22 1.35 slate;l -2.22 -1.65 44.8 -4.76 6.02 38.91 1.35 slate;l -2.22 -1.65 44.8 -3.63 5.33 37.78 1.35 slate;l -2.22 -1.65 44.8 -2.45 4.43 36.87 1.35 slate;l -2.22 -1.65 44.8 -1.27 3.34 36.19 1.35 slate;l -2.22 -1.65 44.8 -0.11 2.1 35.78 1.35 slate;l -2.22 -1.65 44.8 0.98 0.75 35.64 1.35 slate;l -2.22 -1.65 44.8 1.97 -0.68 35.78 1.35 slate;l -2.22 -1.65 44.8 2.84 -2.13 36.19 1.35 slate;l -2.22 -1.65 44.8 3.55 -3.57 36.87 1.35 slate;l -2.22 -1.65 44.8 4.09 -4.95 37.78 1.35 slate;l -2.22 -1.65 44.8 4.43 -6.24 38.91 1.35 slate;l -2.22 -1.65 44.8 4.58 -7.38 40.22 1.35 slate;l -2.22 -1.65 44.8 4.51 -8.35 41.67 1.35 slate;l -2.22 -1.65 44.8 4.24 -9.11 43.21 1.35 slate;l -2.22 -1.65 44.8 3.78 -9.65 44.8 1.35 slate;l -2.22 -1.65 44.8 3.13 -9.95 46.39 1.35 slate;l -2.22 -1.65 44.8 2.32 -9.99 47.93 1.35 slate;l -2.22 -1.65 44.8 1.38 -9.78 49.38 1.35 slate;l -2.22 -1.65 44.8 0.32 -9.32 50.69 1.35 slate;l -2.22 -1.65 44.8 -0.81 -8.63 51.82 1.35 slate;l -2.22 -1.65 44.8 -1.99 -7.73 52.73 1.35 slate;l -2.22 -1.65 44.8 -3.17 -6.64 53.41 1.35 slate;l -2.22 -1.65 44.8 -4.33 -5.4 53.82 1.35 slate;l -1.48 -1.1 45.2 -4.68 -3.5 54.36 1.35 slate;l -1.48 -1.1 45.2 -5.67 -2.07 54.22 1.35 slate;l -1.48 -1.1 45.2 -6.54 -0.62 53.81 1.35 slate;l -1.48 -1.1 45.2 -7.25 0.82 53.13 1.35 slate;l -1.48 -1.1 45.2 -7.79 2.2 52.22 1.35 slate;l -1.48 -1.1 45.2 -8.13 3.49 51.09 1.35 slate;l -1.48 -1.1 45.2 -8.28 4.63 49.78 1.35 slate;l -1.48 -1.1 45.2 -8.21 5.6 48.33 1.35 slate;l -1.48 -1.1 45.2 -7.94 6.36 46.79 1.35 slate;l -1.48 -1.1 45.2 -7.48 6.9 45.2 1.35 slate;l -1.48 -1.1 45.2 -6.83 7.2 43.61 1.35 slate;l -1.48 -1.1 45.2 -6.02 7.24 42.07 1.35 slate;l -1.48 -1.1 45.2 -5.08 7.03 40.62 1.35 slate;l -1.48 -1.1 45.2 -4.02 6.57 39.31 1.35 slate;l -1.48 -1.1 45.2 -2.89 5.88 38.18 1.35 slate;l -1.48 -1.1 45.2 -1.71 4.98 37.27 1.35 slate;l -1.48 -1.1 45.2 -0.53 3.89 36.59 1.35 slate;l -1.48 -1.1 45.2 0.63 2.65 36.18 1.35 slate;l -1.48 -1.1 45.2 1.72 1.3 36.04 1.35 slate;l -1.48 -1.1 45.2 2.71 -0.13 36.18 1.35 slate;l -1.48 -1.1 45.2 3.58 -1.58 36.59 1.35 slate;l -1.48 -1.1 45.2 4.29 -3.02 37.27 1.35 slate;l -1.48 -1.1 45.2 4.83 -4.4 38.18 1.35 slate;l -1.48 -1.1 45.2 5.17 -5.69 39.31 1.35 slate;l -1.48 -1.1 45.2 5.32 -6.83 40.62 1.35 slate;l -1.48 -1.1 45.2 5.25 -7.8 42.07 1.35 slate;l -1.48 -1.1 45.2 4.98 -8.56 43.61 1.35 slate;l -1.48 -1.1 45.2 4.52 -9.1 45.2 1.35 slate;l -1.48 -1.1 45.2 3.87 -9.4 46.79 1.35 slate;l -1.48 -1.1 45.2 3.06 -9.44 48.33 1.35 slate;l -1.48 -1.1 45.2 2.12 -9.23 49.78 1.35 slate;l -1.48 -1.1 45.2 1.06 -8.77 51.09 1.35 slate;l -1.48 -1.1 45.2 -0.07 -8.08 52.22 1.35 slate;l -1.48 -1.1 45.2 -1.25 -7.18 53.13 1.35 slate;l -1.48 -1.1 45.2 -2.43 -6.09 53.81 1.35 slate;l -1.48 -1.1 45.2 -3.59 -4.85 54.22 1.35 slate;l -0.74 -0.55 45.6 -3.94 -2.95 54.76 1.35 slate;l -0.74 -0.55 45.6 -4.93 -1.52 54.62 1.35 slate;l -0.74 -0.55 45.6 -5.8 -0.07 54.21 1.35 slate;l -0.74 -0.55 45.6 -6.51 1.37 53.53 1.35 slate;l -0.74 -0.55 45.6 -7.05 2.75 52.62 1.35 slate;l -0.74 -0.55 45.6 -7.39 4.04 51.49 1.35 slate;l -0.74 -0.55 45.6 -7.54 5.18 50.18 1.35 slate;l -0.74 -0.55 45.6 -7.47 6.15 48.73 1.35 slate;l -0.74 -0.55 45.6 -7.2 6.91 47.19 1.35 slate;l -0.74 -0.55 45.6 -6.74 7.45 45.6 1.35 slate;l -0.74 -0.55 45.6 -6.09 7.75 44.01 1.35 slate;l -0.74 -0.55 45.6 -5.28 7.79 42.47 1.35 slate;l -0.74 -0.55 45.6 -4.34 7.58 41.02 1.35 slate;l -0.74 -0.55 45.6 -3.28 7.12 39.71 1.35 slate;l -0.74 -0.55 45.6 -2.15 6.43 38.58 1.35 slate;l -0.74 -0.55 45.6 -0.97 5.53 37.67 1.35 slate;l -0.74 -0.55 45.6 0.21 4.44 36.99 1.35 slate;l -0.74 -0.55 45.6 1.37 3.2 36.58 1.35 slate;l -0.74 -0.55 45.6 2.46 1.85 36.44 1.35 slate;l -0.74 -0.55 45.6 3.45 0.42 36.58 1.35 slate;l -0.74 -0.55 45.6 4.32 -1.03 36.99 1.35 slate;l -0.74 -0.55 45.6 5.03 -2.47 37.67 1.35 slate;l -0.74 -0.55 45.6 5.57 -3.85 38.58 1.35 slate;l -0.74 -0.55 45.6 5.91 -5.14 39.71 1.35 slate;l -0.74 -0.55 45.6 6.06 -6.28 41.02 1.35 slate;l -0.74 -0.55 45.6 5.99 -7.25 42.47 1.35 slate;l -0.74 -0.55 45.6 5.72 -8.01 44.01 1.35 slate;l -0.74 -0.55 45.6 5.26 -8.55 45.6 1.35 slate;l -0.74 -0.55 45.6 4.61 -8.85 47.19 1.35 slate;l -0.74 -0.55 45.6 3.8 -8.89 48.73 1.35 slate;l -0.74 -0.55 45.6 2.86 -8.68 50.18 1.35 slate;l -0.74 -0.55 45.6 1.8 -8.22 51.49 1.35 slate;l -0.74 -0.55 45.6 0.67 -7.53 52.62 1.35 slate;l -0.74 -0.55 45.6 -0.51 -6.63 53.53 1.35 slate;l -0.74 -0.55 45.6 -1.69 -5.54 54.21 1.35 slate;l -0.74 -0.55 45.6 -2.85 -4.3 54.62 1.35 slate;l 0 0 46 -3.2 -2.4 55.16 1.35 slate;l 0 0 46 -4.19 -0.97 55.02 1.35 slate;l 0 0 46 -5.06 0.48 54.61 1.35 slate;l 0 0 46 -5.77 1.92 53.93 1.35 slate;l 0 0 46 -6.31 3.3 53.02 1.35 slate;l 0 0 46 -6.65 4.59 51.89 1.35 slate;l 0 0 46 -6.8 5.73 50.58 1.35 slate;l 0 0 46 -6.73 6.7 49.13 1.35 slate;l 0 0 46 -6.46 7.46 47.59 1.35 slate;l 0 0 46 -6 8 46 1.35 slate;l 0 0 46 -5.35 8.3 44.41 1.35 slate;l 0 0 46 -4.54 8.34 42.87 1.35 slate;l 0 0 46 -3.6 8.13 41.42 1.35 slate;l 0 0 46 -2.54 7.67 40.11 1.35 slate;l 0 0 46 -1.41 6.98 38.98 1.35 slate;l 0 0 46 -0.23 6.08 38.07 1.35 slate;l 0 0 46 0.95 4.99 37.39 1.35 slate;l 0 0 46 2.11 3.75 36.98 1.35 slate;l 0 0 46 3.2 2.4 36.84 1.35 slate;l 0 0 46 4.19 0.97 36.98 1.35 slate;l 0 0 46 5.06 -0.48 37.39 1.35 slate;l 0 0 46 5.77 -1.92 38.07 1.35 slate;l 0 0 46 6.31 -3.3 38.98 1.35 slate;l 0 0 46 6.65 -4.59 40.11 1.35 slate;l 0 0 46 6.8 -5.73 41.42 1.35 slate;l 0 0 46 6.73 -6.7 42.87 1.35 slate;l 0 0 46 6.46 -7.46 44.41 1.35 slate;l 0 0 46 6 -8 46 1.35 slate;l 0 0 46 5.35 -8.3 47.59 1.35 slate;l 0 0 46 4.54 -8.34 49.13 1.35 slate;l 0 0 46 3.6 -8.13 50.58 1.35 slate;l 0 0 46 2.54 -7.67 51.89 1.35 slate;l 0 0 46 1.41 -6.98 53.02 1.35 slate;l 0 0 46 0.23 -6.08 53.93 1.35 slate;l 0 0 46 -0.95 -4.99 54.61 1.35 slate;l 0 0 46 -2.11 -3.75 55.02 1.35 slate;l 0.74 0.55 46.4 -2.46 -1.85 55.56 1.35 slate;l 0.74 0.55 46.4 -3.45 -0.42 55.42 1.35 slate;l 0.74 0.55 46.4 -4.32 1.03 55.01 1.35 slate;l 0.74 0.55 46.4 -5.03 2.47 54.33 1.35 slate;l 0.74 0.55 46.4 -5.57 3.85 53.42 1.35 slate;l 0.74 0.55 46.4 -5.91 5.14 52.29 1.35 slate;l 0.74 0.55 46.4 -6.06 6.28 50.98 1.35 slate;l 0.74 0.55 46.4 -5.99 7.25 49.53 1.35 slate;l 0.74 0.55 46.4 -5.72 8.01 47.99 1.35 slate;l 0.74 0.55 46.4 -5.26 8.55 46.4 1.35 slate;l 0.74 0.55 46.4 -4.61 8.85 44.81 1.35 slate;l 0.74 0.55 46.4 -3.8 8.89 43.27 1.35 slate;l 0.74 0.55 46.4 -2.86 8.68 41.82 1.35 slate;l 0.74 0.55 46.4 -1.8 8.22 40.51 1.35 slate;l 0.74 0.55 46.4 -0.67 7.53 39.38 1.35 slate;l 0.74 0.55 46.4 0.51 6.63 38.47 1.35 slate;l 0.74 0.55 46.4 1.69 5.54 37.79 1.35 slate;l 0.74 0.55 46.4 2.85 4.3 37.38 1.35 slate;l 0.74 0.55 46.4 3.94 2.95 37.24 1.35 slate;l 0.74 0.55 46.4 4.93 1.52 37.38 1.35 slate;l 0.74 0.55 46.4 5.8 0.07 37.79 1.35 slate;l 0.74 0.55 46.4 6.51 -1.37 38.47 1.35 slate;l 0.74 0.55 46.4 7.05 -2.75 39.38 1.35 slate;l 0.74 0.55 46.4 7.39 -4.04 40.51 1.35 slate;l 0.74 0.55 46.4 7.54 -5.18 41.82 1.35 slate;l 0.74 0.55 46.4 7.47 -6.15 43.27 1.35 slate;l 0.74 0.55 46.4 7.2 -6.91 44.81 1.35 slate;l 0.74 0.55 46.4 6.74 -7.45 46.4 1.35 slate;l 0.74 0.55 46.4 6.09 -7.75 47.99 1.35 slate;l 0.74 0.55 46.4 5.28 -7.79 49.53 1.35 slate;l 0.74 0.55 46.4 4.34 -7.58 50.98 1.35 slate;l 0.74 0.55 46.4 3.28 -7.12 52.29 1.35 slate;l 0.74 0.55 46.4 2.15 -6.43 53.42 1.35 slate;l 0.74 0.55 46.4 0.97 -5.53 54.33 1.35 slate;l 0.74 0.55 46.4 -0.21 -4.44 55.01 1.35 slate;l 0.74 0.55 46.4 -1.37 -3.2 55.42 1.35 slate;l 1.48 1.1 46.8 -1.72 -1.3 55.96 1.35 slate;l 1.48 1.1 46.8 -2.71 0.13 55.82 1.35 slate;l 1.48 1.1 46.8 -3.58 1.58 55.41 1.35 slate;l 1.48 1.1 46.8 -4.29 3.02 54.73 1.35 slate;l 1.48 1.1 46.8 -4.83 4.4 53.82 1.35 slate;l 1.48 1.1 46.8 -5.17 5.69 52.69 1.35 slate;l 1.48 1.1 46.8 -5.32 6.83 51.38 1.35 slate;l 1.48 1.1 46.8 -5.25 7.8 49.93 1.35 slate;l 1.48 1.1 46.8 -4.98 8.56 48.39 1.35 slate;l 1.48 1.1 46.8 -4.52 9.1 46.8 1.35 slate;l 1.48 1.1 46.8 -3.87 9.4 45.21 1.35 slate;l 1.48 1.1 46.8 -3.06 9.44 43.67 1.35 slate;l 1.48 1.1 46.8 -2.12 9.23 42.22 1.35 slate;l 1.48 1.1 46.8 -1.06 8.77 40.91 1.35 slate;l 1.48 1.1 46.8 0.07 8.08 39.78 1.35 slate;l 1.48 1.1 46.8 1.25 7.18 38.87 1.35 slate;l 1.48 1.1 46.8 2.43 6.09 38.19 1.35 slate;l 1.48 1.1 46.8 3.59 4.85 37.78 1.35 slate;l 1.48 1.1 46.8 4.68 3.5 37.64 1.35 slate;l 1.48 1.1 46.8 5.67 2.07 37.78 1.35 slate;l 1.48 1.1 46.8 6.54 0.62 38.19 1.35 slate;l 1.48 1.1 46.8 7.25 -0.82 38.87 1.35 slate;l 1.48 1.1 46.8 7.79 -2.2 39.78 1.35 slate;l 1.48 1.1 46.8 8.13 -3.49 40.91 1.35 slate;l 1.48 1.1 46.8 8.28 -4.63 42.22 1.35 slate;l 1.48 1.1 46.8 8.21 -5.6 43.67 1.35 slate;l 1.48 1.1 46.8 7.94 -6.36 45.21 1.35 slate;l 1.48 1.1 46.8 7.48 -6.9 46.8 1.35 slate;l 1.48 1.1 46.8 6.83 -7.2 48.39 1.35 slate;l 1.48 1.1 46.8 6.02 -7.24 49.93 1.35 slate;l 1.48 1.1 46.8 5.08 -7.03 51.38 1.35 slate;l 1.48 1.1 46.8 4.02 -6.57 52.69 1.35 slate;l 1.48 1.1 46.8 2.89 -5.88 53.82 1.35 slate;l 1.48 1.1 46.8 1.71 -4.98 54.73 1.35 slate;l 1.48 1.1 46.8 0.53 -3.89 55.41 1.35 slate;l 1.48 1.1 46.8 -0.63 -2.65 55.82 1.35 slate;l 2.22 1.65 47.2 -0.98 -0.75 56.36 1.35 slate;l 2.22 1.65 47.2 -1.97 0.68 56.22 1.35 slate;l 2.22 1.65 47.2 -2.84 2.13 55.81 1.35 slate;l 2.22 1.65 47.2 -3.55 3.57 55.13 1.35 slate;l 2.22 1.65 47.2 -4.09 4.95 54.22 1.35 slate;l 2.22 1.65 47.2 -4.43 6.24 53.09 1.35 slate;l 2.22 1.65 47.2 -4.58 7.38 51.78 1.35 slate;l 2.22 1.65 47.2 -4.51 8.35 50.33 1.35 slate;l 2.22 1.65 47.2 -4.24 9.11 48.79 1.35 slate;l 2.22 1.65 47.2 -3.78 9.65 47.2 1.35 slate;l 2.22 1.65 47.2 -3.13 9.95 45.61 1.35 slate;l 2.22 1.65 47.2 -2.32 9.99 44.07 1.35 slate;l 2.22 1.65 47.2 -1.38 9.78 42.62 1.35 slate;l 2.22 1.65 47.2 -0.32 9.32 41.31 1.35 slate;l 2.22 1.65 47.2 0.81 8.63 40.18 1.35 slate;l 2.22 1.65 47.2 1.99 7.73 39.27 1.35 slate;l 2.22 1.65 47.2 3.17 6.64 38.59 1.35 slate;l 2.22 1.65 47.2 4.33 5.4 38.18 1.35 slate;l 2.22 1.65 47.2 5.42 4.05 38.04 1.35 slate;l 2.22 1.65 47.2 6.41 2.62 38.18 1.35 slate;l 2.22 1.65 47.2 7.28 1.17 38.59 1.35 slate;l 2.22 1.65 47.2 7.99 -0.27 39.27 1.35 slate;l 2.22 1.65 47.2 8.53 -1.65 40.18 1.35 slate;l 2.22 1.65 47.2 8.87 -2.94 41.31 1.35 slate;l 2.22 1.65 47.2 9.02 -4.08 42.62 1.35 slate;l 2.22 1.65 47.2 8.95 -5.05 44.07 1.35 slate;l 2.22 1.65 47.2 8.68 -5.81 45.61 1.35 slate;l 2.22 1.65 47.2 8.22 -6.35 47.2 1.35 slate;l 2.22 1.65 47.2 7.57 -6.65 48.79 1.35 slate;l 2.22 1.65 47.2 6.76 -6.69 50.33 1.35 slate;l 2.22 1.65 47.2 5.82 -6.48 51.78 1.35 slate;l 2.22 1.65 47.2 4.76 -6.02 53.09 1.35 slate;l 2.22 1.65 47.2 3.63 -5.33 54.22 1.35 slate;l 2.22 1.65 47.2 2.45 -4.43 55.13 1.35 slate;l 2.22 1.65 47.2 1.27 -3.34 55.81 1.35 slate;l 2.22 1.65 47.2 0.11 -2.1 56.22 1.35 slate;l 2.96 2.2 47.6 -0.24 -0.2 56.76 1.35 slate;l 2.96 2.2 47.6 -1.23 1.23 56.62 1.35 slate;l 2.96 2.2 47.6 -2.1 2.68 56.21 1.35 slate;l 2.96 2.2 47.6 -2.81 4.12 55.53 1.35 slate;l 2.96 2.2 47.6 -3.35 5.5 54.62 1.35 slate;l 2.96 2.2 47.6 -3.69 6.79 53.49 1.35 slate;l 2.96 2.2 47.6 -3.84 7.93 52.18 1.35 slate;l 2.96 2.2 47.6 -3.77 8.9 50.73 1.35 slate;l 2.96 2.2 47.6 -3.5 9.66 49.19 1.35 slate;l 2.96 2.2 47.6 -3.04 10.2 47.6 1.35 slate;l 2.96 2.2 47.6 -2.39 10.5 46.01 1.35 slate;l 2.96 2.2 47.6 -1.58 10.54 44.47 1.35 slate;l 2.96 2.2 47.6 -0.64 10.33 43.02 1.35 slate;l 2.96 2.2 47.6 0.42 9.87 41.71 1.35 slate;l 2.96 2.2 47.6 1.55 9.18 40.58 1.35 slate;l 2.96 2.2 47.6 2.73 8.28 39.67 1.35 slate;l 2.96 2.2 47.6 3.91 7.19 38.99 1.35 slate;l 2.96 2.2 47.6 5.07 5.95 38.58 1.35 slate;l 2.96 2.2 47.6 6.16 4.6 38.44 1.35 slate;l 2.96 2.2 47.6 7.15 3.17 38.58 1.35 slate;l 2.96 2.2 47.6 8.02 1.72 38.99 1.35 slate;l 2.96 2.2 47.6 8.73 0.28 39.67 1.35 slate;l 2.96 2.2 47.6 9.27 -1.1 40.58 1.35 slate;l 2.96 2.2 47.6 9.61 -2.39 41.71 1.35 slate;l 2.96 2.2 47.6 9.76 -3.53 43.02 1.35 slate;l 2.96 2.2 47.6 9.69 -4.5 44.47 1.35 slate;l 2.96 2.2 47.6 9.42 -5.26 46.01 1.35 slate;l 2.96 2.2 47.6 8.96 -5.8 47.6 1.35 slate;l 2.96 2.2 47.6 8.31 -6.1 49.19 1.35 slate;l 2.96 2.2 47.6 7.5 -6.14 50.73 1.35 slate;l 2.96 2.2 47.6 6.56 -5.93 52.18 1.35 slate;l 2.96 2.2 47.6 5.5 -5.47 53.49 1.35 slate;l 2.96 2.2 47.6 4.37 -4.78 54.62 1.35 slate;l 2.96 2.2 47.6 3.19 -3.88 55.53 1.35 slate;l 2.96 2.2 47.6 2.01 -2.79 56.21 1.35 slate;l 2.96 2.2 47.6 0.85 -1.55 56.62 1.35 slate;l 3.7 2.75 48 0.5 0.35 57.16 1.35 slate;l 3.7 2.75 48 -0.49 1.78 57.02 1.35 slate;l 3.7 2.75 48 -1.36 3.23 56.61 1.35 slate;l 3.7 2.75 48 -2.07 4.67 55.93 1.35 slate;l 3.7 2.75 48 -2.61 6.05 55.02 1.35 slate;l 3.7 2.75 48 -2.95 7.34 53.89 1.35 slate;l 3.7 2.75 48 -3.1 8.48 52.58 1.35 slate;l 3.7 2.75 48 -3.03 9.45 51.13 1.35 slate;l 3.7 2.75 48 -2.76 10.21 49.59 1.35 slate;l 3.7 2.75 48 -2.3 10.75 48 1.35 slate;l 3.7 2.75 48 -1.65 11.05 46.41 1.35 slate;l 3.7 2.75 48 -0.84 11.09 44.87 1.35 slate;l 3.7 2.75 48 0.1 10.88 43.42 1.35 slate;l 3.7 2.75 48 1.16 10.42 42.11 1.35 slate;l 3.7 2.75 48 2.29 9.73 40.98 1.35 slate;l 3.7 2.75 48 3.47 8.83 40.07 1.35 slate;l 3.7 2.75 48 4.65 7.74 39.39 1.35 slate;l 3.7 2.75 48 5.81 6.5 38.98 1.35 slate;l 3.7 2.75 48 6.9 5.15 38.84 1.35 slate;l 3.7 2.75 48 7.89 3.72 38.98 1.35 slate;l 3.7 2.75 48 8.76 2.27 39.39 1.35 slate;l 3.7 2.75 48 9.47 0.83 40.07 1.35 slate;l 3.7 2.75 48 10.01 -0.55 40.98 1.35 slate;l 3.7 2.75 48 10.35 -1.84 42.11 1.35 slate;l 3.7 2.75 48 10.5 -2.98 43.42 1.35 slate;l 3.7 2.75 48 10.43 -3.95 44.87 1.35 slate;l 3.7 2.75 48 10.16 -4.71 46.41 1.35 slate;l 3.7 2.75 48 9.7 -5.25 48 1.35 slate;l 3.7 2.75 48 9.05 -5.55 49.59 1.35 slate;l 3.7 2.75 48 8.24 -5.59 51.13 1.35 slate;l 3.7 2.75 48 7.3 -5.38 52.58 1.35 slate;l 3.7 2.75 48 6.24 -4.92 53.89 1.35 slate;l 3.7 2.75 48 5.11 -4.23 55.02 1.35 slate;l 3.7 2.75 48 3.93 -3.33 55.93 1.35 slate;l 3.7 2.75 48 2.75 -2.24 56.61 1.35 slate;l 3.7 2.75 48 1.59 -1 57.02 1.35 slate;l 4.44 3.3 48.4 1.24 0.9 57.56 1.35 slate;l 4.44 3.3 48.4 0.25 2.33 57.42 1.35 slate;l 4.44 3.3 48.4 -0.62 3.78 57.01 1.35 slate;l 4.44 3.3 48.4 -1.33 5.22 56.33 1.35 slate;l 4.44 3.3 48.4 -1.87 6.6 55.42 1.35 slate;l 4.44 3.3 48.4 -2.21 7.89 54.29 1.35 slate;l 4.44 3.3 48.4 -2.36 9.03 52.98 1.35 slate;l 4.44 3.3 48.4 -2.29 10 51.53 1.35 slate;l 4.44 3.3 48.4 -2.02 10.76 49.99 1.35 slate;l 4.44 3.3 48.4 -1.56 11.3 48.4 1.35 slate;l 4.44 3.3 48.4 -0.91 11.6 46.81 1.35 slate;l 4.44 3.3 48.4 -0.1 11.64 45.27 1.35 slate;l 4.44 3.3 48.4 0.84 11.43 43.82 1.35 slate;l 4.44 3.3 48.4 1.9 10.97 42.51 1.35 slate;l 4.44 3.3 48.4 3.03 10.28 41.38 1.35 slate;l 4.44 3.3 48.4 4.21 9.38 40.47 1.35 slate;l 4.44 3.3 48.4 5.39 8.29 39.79 1.35 slate;l 4.44 3.3 48.4 6.55 7.05 39.38 1.35 slate;l 4.44 3.3 48.4 7.64 5.7 39.24 1.35 slate;l 4.44 3.3 48.4 8.63 4.27 39.38 1.35 slate;l 4.44 3.3 48.4 9.5 2.82 39.79 1.35 slate;l 4.44 3.3 48.4 10.21 1.38 40.47 1.35 slate;l 4.44 3.3 48.4 10.75 0 41.38 1.35 slate;l 4.44 3.3 48.4 11.09 -1.29 42.51 1.35 slate;l 4.44 3.3 48.4 11.24 -2.43 43.82 1.35 slate;l 4.44 3.3 48.4 11.17 -3.4 45.27 1.35 slate;l 4.44 3.3 48.4 10.9 -4.16 46.81 1.35 slate;l 4.44 3.3 48.4 10.44 -4.7 48.4 1.35 slate;l 4.44 3.3 48.4 9.79 -5 49.99 1.35 slate;l 4.44 3.3 48.4 8.98 -5.04 51.53 1.35 slate;l 4.44 3.3 48.4 8.04 -4.83 52.98 1.35 slate;l 4.44 3.3 48.4 6.98 -4.37 54.29 1.35 slate;l 4.44 3.3 48.4 5.85 -3.68 55.42 1.35 slate;l 4.44 3.3 48.4 4.67 -2.78 56.33 1.35 slate;l 4.44 3.3 48.4 3.49 -1.69 57.01 1.35 slate;l 4.44 3.3 48.4 2.33 -0.45 57.42 1.35 slate;l 5.18 3.85 48.8 1.98 1.45 57.96 1.35 slate;l 5.18 3.85 48.8 0.99 2.88 57.82 1.35 slate;l 5.18 3.85 48.8 0.12 4.33 57.41 1.35 slate;l 5.18 3.85 48.8 -0.59 5.77 56.73 1.35 slate;l 5.18 3.85 48.8 -1.13 7.15 55.82 1.35 slate;l 5.18 3.85 48.8 -1.47 8.44 54.69 1.35 slate;l 5.18 3.85 48.8 -1.62 9.58 53.38 1.35 slate;l 5.18 3.85 48.8 -1.55 10.55 51.93 1.35 slate;l 5.18 3.85 48.8 -1.28 11.31 50.39 1.35 slate;l 5.18 3.85 48.8 -0.82 11.85 48.8 1.35 slate;l 5.18 3.85 48.8 -0.17 12.15 47.21 1.35 slate;l 5.18 3.85 48.8 0.64 12.19 45.67 1.35 slate;l 5.18 3.85 48.8 1.58 11.98 44.22 1.35 slate;l 5.18 3.85 48.8 2.64 11.52 42.91 1.35 slate;l 5.18 3.85 48.8 3.77 10.83 41.78 1.35 slate;l 5.18 3.85 48.8 4.95 9.93 40.87 1.35 slate;l 5.18 3.85 48.8 6.13 8.84 40.19 1.35 slate;l 5.18 3.85 48.8 7.29 7.6 39.78 1.35 slate;l 5.18 3.85 48.8 8.38 6.25 39.64 1.35 slate;l 5.18 3.85 48.8 9.37 4.82 39.78 1.35 slate;l 5.18 3.85 48.8 10.24 3.37 40.19 1.35 slate;l 5.18 3.85 48.8 10.95 1.93 40.87 1.35 slate;l 5.18 3.85 48.8 11.49 0.55 41.78 1.35 slate;l 5.18 3.85 48.8 11.83 -0.74 42.91 1.35 slate;l 5.18 3.85 48.8 11.98 -1.88 44.22 1.35 slate;l 5.18 3.85 48.8 11.91 -2.85 45.67 1.35 slate;l 5.18 3.85 48.8 11.64 -3.61 47.21 1.35 slate;l 5.18 3.85 48.8 11.18 -4.15 48.8 1.35 slate;l 5.18 3.85 48.8 10.53 -4.45 50.39 1.35 slate;l 5.18 3.85 48.8 9.72 -4.49 51.93 1.35 slate;l 5.18 3.85 48.8 8.78 -4.28 53.38 1.35 slate;l 5.18 3.85 48.8 7.72 -3.82 54.69 1.35 slate;l 5.18 3.85 48.8 6.59 -3.13 55.82 1.35 slate;l 5.18 3.85 48.8 5.41 -2.23 56.73 1.35 slate;l 5.18 3.85 48.8 4.23 -1.14 57.41 1.35 slate;l 5.18 3.85 48.8 3.07 0.1 57.82 1.35 slate;l 5.92 4.4 49.2 2.72 2 58.36 1.35 slate;l 5.92 4.4 49.2 1.73 3.43 58.22 1.35 slate;l 5.92 4.4 49.2 0.86 4.88 57.81 1.35 slate;l 5.92 4.4 49.2 0.15 6.32 57.13 1.35 slate;l 5.92 4.4 49.2 -0.39 7.7 56.22 1.35 slate;l 5.92 4.4 49.2 -0.73 8.99 55.09 1.35 slate;l 5.92 4.4 49.2 -0.88 10.13 53.78 1.35 slate;l 5.92 4.4 49.2 -0.81 11.1 52.33 1.35 slate;l 5.92 4.4 49.2 -0.54 11.86 50.79 1.35 slate;l 5.92 4.4 49.2 -0.08 12.4 49.2 1.35 slate;l 5.92 4.4 49.2 0.57 12.7 47.61 1.35 slate;l 5.92 4.4 49.2 1.38 12.74 46.07 1.35 slate;l 5.92 4.4 49.2 2.32 12.53 44.62 1.35 slate;l 5.92 4.4 49.2 3.38 12.07 43.31 1.35 slate;l 5.92 4.4 49.2 4.51 11.38 42.18 1.35 slate;l 5.92 4.4 49.2 5.69 10.48 41.27 1.35 slate;l 5.92 4.4 49.2 6.87 9.39 40.59 1.35 slate;l 5.92 4.4 49.2 8.03 8.15 40.18 1.35 slate;l 5.92 4.4 49.2 9.12 6.8 40.04 1.35 slate;l 5.92 4.4 49.2 10.11 5.37 40.18 1.35 slate;l 5.92 4.4 49.2 10.98 3.92 40.59 1.35 slate;l 5.92 4.4 49.2 11.69 2.48 41.27 1.35 slate;l 5.92 4.4 49.2 12.23 1.1 42.18 1.35 slate;l 5.92 4.4 49.2 12.57 -0.19 43.31 1.35 slate;l 5.92 4.4 49.2 12.72 -1.33 44.62 1.35 slate;l 5.92 4.4 49.2 12.65 -2.3 46.07 1.35 slate;l 5.92 4.4 49.2 12.38 -3.06 47.61 1.35 slate;l 5.92 4.4 49.2 11.92 -3.6 49.2 1.35 slate;l 5.92 4.4 49.2 11.27 -3.9 50.79 1.35 slate;l 5.92 4.4 49.2 10.46 -3.94 52.33 1.35 slate;l 5.92 4.4 49.2 9.52 -3.73 53.78 1.35 slate;l 5.92 4.4 49.2 8.46 -3.27 55.09 1.35 slate;l 5.92 4.4 49.2 7.33 -2.58 56.22 1.35 slate;l 5.92 4.4 49.2 6.15 -1.68 57.13 1.35 slate;l 5.92 4.4 49.2 4.97 -0.59 57.81 1.35 slate;l 5.92 4.4 49.2 3.81 0.65 58.22 1.35 slate;l 6.66 4.95 49.6 3.46 2.55 58.76 1.35 slate;l 6.66 4.95 49.6 2.47 3.98 58.62 1.35 slate;l 6.66 4.95 49.6 1.6 5.43 58.21 1.35 slate;l 6.66 4.95 49.6 0.89 6.87 57.53 1.35 slate;l 6.66 4.95 49.6 0.35 8.25 56.62 1.35 slate;l 6.66 4.95 49.6 0.01 9.54 55.49 1.35 slate;l 6.66 4.95 49.6 -0.14 10.68 54.18 1.35 slate;l 6.66 4.95 49.6 -0.07 11.65 52.73 1.35 slate;l 6.66 4.95 49.6 0.2 12.41 51.19 1.35 slate;l 6.66 4.95 49.6 0.66 12.95 49.6 1.35 slate;l 6.66 4.95 49.6 1.31 13.25 48.01 1.35 slate;l 6.66 4.95 49.6 2.12 13.29 46.47 1.35 slate;l 6.66 4.95 49.6 3.06 13.08 45.02 1.35 slate;l 6.66 4.95 49.6 4.12 12.62 43.71 1.35 slate;l 6.66 4.95 49.6 5.25 11.93 42.58 1.35 slate;l 6.66 4.95 49.6 6.43 11.03 41.67 1.35 slate;l 6.66 4.95 49.6 7.61 9.94 40.99 1.35 slate;l 6.66 4.95 49.6 8.77 8.7 40.58 1.35 slate;l 6.66 4.95 49.6 9.86 7.35 40.44 1.35 slate;l 6.66 4.95 49.6 10.85 5.92 40.58 1.35 slate;l 6.66 4.95 49.6 11.72 4.47 40.99 1.35 slate;l 6.66 4.95 49.6 12.43 3.03 41.67 1.35 slate;l 6.66 4.95 49.6 12.97 1.65 42.58 1.35 slate;l 6.66 4.95 49.6 13.31 0.36 43.71 1.35 slate;l 6.66 4.95 49.6 13.46 -0.78 45.02 1.35 slate;l 6.66 4.95 49.6 13.39 -1.75 46.47 1.35 slate;l 6.66 4.95 49.6 13.12 -2.51 48.01 1.35 slate;l 6.66 4.95 49.6 12.66 -3.05 49.6 1.35 slate;l 6.66 4.95 49.6 12.01 -3.35 51.19 1.35 slate;l 6.66 4.95 49.6 11.2 -3.39 52.73 1.35 slate;l 6.66 4.95 49.6 10.26 -3.18 54.18 1.35 slate;l 6.66 4.95 49.6 9.2 -2.72 55.49 1.35 slate;l 6.66 4.95 49.6 8.07 -2.03 56.62 1.35 slate;l 6.66 4.95 49.6 6.89 -1.13 57.53 1.35 slate;l 6.66 4.95 49.6 5.71 -0.04 58.21 1.35 slate;l 6.66 4.95 49.6 4.55 1.2 58.62 1.35 slate;l 7.4 5.5 50 4.2 3.1 59.16 1.35 slate;l 7.4 5.5 50 3.21 4.53 59.02 1.35 slate;l 7.4 5.5 50 2.34 5.98 58.61 1.35 slate;l 7.4 5.5 50 1.63 7.42 57.93 1.35 slate;l 7.4 5.5 50 1.09 8.8 57.02 1.35 slate;l 7.4 5.5 50 0.75 10.09 55.89 1.35 slate;l 7.4 5.5 50 0.6 11.23 54.58 1.35 slate;l 7.4 5.5 50 0.67 12.2 53.13 1.35 slate;l 7.4 5.5 50 0.94 12.96 51.59 1.35 slate;l 7.4 5.5 50 1.4 13.5 50 1.35 slate;l 7.4 5.5 50 2.05 13.8 48.41 1.35 slate;l 7.4 5.5 50 2.86 13.84 46.87 1.35 slate;l 7.4 5.5 50 3.8 13.63 45.42 1.35 slate;l 7.4 5.5 50 4.86 13.17 44.11 1.35 slate;l 7.4 5.5 50 5.99 12.48 42.98 1.35 slate;l 7.4 5.5 50 7.17 11.58 42.07 1.35 slate;l 7.4 5.5 50 8.35 10.49 41.39 1.35 slate;l 7.4 5.5 50 9.51 9.25 40.98 1.35 slate;l 7.4 5.5 50 10.6 7.9 40.84 1.35 slate;l 7.4 5.5 50 11.59 6.47 40.98 1.35 slate;l 7.4 5.5 50 12.46 5.02 41.39 1.35 slate;l 7.4 5.5 50 13.17 3.58 42.07 1.35 slate;l 7.4 5.5 50 13.71 2.2 42.98 1.35 slate;l 7.4 5.5 50 14.05 0.91 44.11 1.35 slate;l 7.4 5.5 50 14.2 -0.23 45.42 1.35 slate;l 7.4 5.5 50 14.13 -1.2 46.87 1.35 slate;l 7.4 5.5 50 13.86 -1.96 48.41 1.35 slate;l 7.4 5.5 50 13.4 -2.5 50 1.35 slate;l 7.4 5.5 50 12.75 -2.8 51.59 1.35 slate;l 7.4 5.5 50 11.94 -2.84 53.13 1.35 slate;l 7.4 5.5 50 11 -2.63 54.58 1.35 slate;l 7.4 5.5 50 9.94 -2.17 55.89 1.35 slate;l 7.4 5.5 50 8.81 -1.48 57.02 1.35 slate;l 7.4 5.5 50 7.63 -0.58 57.93 1.35 slate;l 7.4 5.5 50 6.45 0.51 58.61 1.35 slate;l 7.4 5.5 50 5.29 1.75 59.02 1.35 slate;l 8.14 6.05 50.4 4.94 3.65 59.56 1.35 slate;l 8.14 6.05 50.4 3.95 5.08 59.42 1.35 slate;l 8.14 6.05 50.4 3.08 6.53 59.01 1.35 slate;l 8.14 6.05 50.4 2.37 7.97 58.33 1.35 slate;l 8.14 6.05 50.4 1.83 9.35 57.42 1.35 slate;l 8.14 6.05 50.4 1.49 10.64 56.29 1.35 slate;l 8.14 6.05 50.4 1.34 11.78 54.98 1.35 slate;l 8.14 6.05 50.4 1.41 12.75 53.53 1.35 slate;l 8.14 6.05 50.4 1.68 13.51 51.99 1.35 slate;l 8.14 6.05 50.4 2.14 14.05 50.4 1.35 slate;l 8.14 6.05 50.4 2.79 14.35 48.81 1.35 slate;l 8.14 6.05 50.4 3.6 14.39 47.27 1.35 slate;l 8.14 6.05 50.4 4.54 14.18 45.82 1.35 slate;l 8.14 6.05 50.4 5.6 13.72 44.51 1.35 slate;l 8.14 6.05 50.4 6.73 13.03 43.38 1.35 slate;l 8.14 6.05 50.4 7.91 12.13 42.47 1.35 slate;l 8.14 6.05 50.4 9.09 11.04 41.79 1.35 slate;l 8.14 6.05 50.4 10.25 9.8 41.38 1.35 slate;l 8.14 6.05 50.4 11.34 8.45 41.24 1.35 slate;l 8.14 6.05 50.4 12.33 7.02 41.38 1.35 slate;l 8.14 6.05 50.4 13.2 5.57 41.79 1.35 slate;l 8.14 6.05 50.4 13.91 4.13 42.47 1.35 slate;l 8.14 6.05 50.4 14.45 2.75 43.38 1.35 slate;l 8.14 6.05 50.4 14.79 1.46 44.51 1.35 slate;l 8.14 6.05 50.4 14.94 0.32 45.82 1.35 slate;l 8.14 6.05 50.4 14.87 -0.65 47.27 1.35 slate;l 8.14 6.05 50.4 14.6 -1.41 48.81 1.35 slate;l 8.14 6.05 50.4 14.14 -1.95 50.4 1.35 slate;l 8.14 6.05 50.4 13.49 -2.25 51.99 1.35 slate;l 8.14 6.05 50.4 12.68 -2.29 53.53 1.35 slate;l 8.14 6.05 50.4 11.74 -2.08 54.98 1.35 slate;l 8.14 6.05 50.4 10.68 -1.62 56.29 1.35 slate;l 8.14 6.05 50.4 9.55 -0.93 57.42 1.35 slate;l 8.14 6.05 50.4 8.37 -0.03 58.33 1.35 slate;l 8.14 6.05 50.4 7.19 1.06 59.01 1.35 slate;l 8.14 6.05 50.4 6.03 2.3 59.42 1.35 slate;l 8.88 6.6 50.8 5.68 4.2 59.96 1.35 slate;l 8.88 6.6 50.8 4.69 5.63 59.82 1.35 slate;l 8.88 6.6 50.8 3.82 7.08 59.41 1.35 slate;l 8.88 6.6 50.8 3.11 8.52 58.73 1.35 slate;l 8.88 6.6 50.8 2.57 9.9 57.82 1.35 slate;l 8.88 6.6 50.8 2.23 11.19 56.69 1.35 slate;l 8.88 6.6 50.8 2.08 12.33 55.38 1.35 slate;l 8.88 6.6 50.8 2.15 13.3 53.93 1.35 slate;l 8.88 6.6 50.8 2.42 14.06 52.39 1.35 slate;l 8.88 6.6 50.8 2.88 14.6 50.8 1.35 slate;l 8.88 6.6 50.8 3.53 14.9 49.21 1.35 slate;l 8.88 6.6 50.8 4.34 14.94 47.67 1.35 slate;l 8.88 6.6 50.8 5.28 14.73 46.22 1.35 slate;l 8.88 6.6 50.8 6.34 14.27 44.91 1.35 slate;l 8.88 6.6 50.8 7.47 13.58 43.78 1.35 slate;l 8.88 6.6 50.8 8.65 12.68 42.87 1.35 slate;l 8.88 6.6 50.8 9.83 11.59 42.19 1.35 slate;l 8.88 6.6 50.8 10.99 10.35 41.78 1.35 slate;l 8.88 6.6 50.8 12.08 9 41.64 1.35 slate;l 8.88 6.6 50.8 13.07 7.57 41.78 1.35 slate;l 8.88 6.6 50.8 13.94 6.12 42.19 1.35 slate;l 8.88 6.6 50.8 14.65 4.68 42.87 1.35 slate;l 8.88 6.6 50.8 15.19 3.3 43.78 1.35 slate;l 8.88 6.6 50.8 15.53 2.01 44.91 1.35 slate;l 8.88 6.6 50.8 15.68 0.87 46.22 1.35 slate;l 8.88 6.6 50.8 15.61 -0.1 47.67 1.35 slate;l 8.88 6.6 50.8 15.34 -0.86 49.21 1.35 slate;l 8.88 6.6 50.8 14.88 -1.4 50.8 1.35 slate;l 8.88 6.6 50.8 14.23 -1.7 52.39 1.35 slate;l 8.88 6.6 50.8 13.42 -1.74 53.93 1.35 slate;l 8.88 6.6 50.8 12.48 -1.53 55.38 1.35 slate;l 8.88 6.6 50.8 11.42 -1.07 56.69 1.35 slate;l 8.88 6.6 50.8 10.29 -0.38 57.82 1.35 slate;l 8.88 6.6 50.8 9.11 0.52 58.73 1.35 slate;l 8.88 6.6 50.8 7.93 1.61 59.41 1.35 slate;l 8.88 6.6 50.8 6.77 2.85 59.82 1.35 slate;l 9.62 7.15 51.2 6.42 4.75 60.36 1.35 slate;l 9.62 7.15 51.2 5.43 6.18 60.22 1.35 slate;l 9.62 7.15 51.2 4.56 7.63 59.81 1.35 slate;l 9.62 7.15 51.2 3.85 9.07 59.13 1.35 slate;l 9.62 7.15 51.2 3.31 10.45 58.22 1.35 slate;l 9.62 7.15 51.2 2.97 11.74 57.09 1.35 slate;l 9.62 7.15 51.2 2.82 12.88 55.78 1.35 slate;l 9.62 7.15 51.2 2.89 13.85 54.33 1.35 slate;l 9.62 7.15 51.2 3.16 14.61 52.79 1.35 slate;l 9.62 7.15 51.2 3.62 15.15 51.2 1.35 slate;l 9.62 7.15 51.2 4.27 15.45 49.61 1.35 slate;l 9.62 7.15 51.2 5.08 15.49 48.07 1.35 slate;l 9.62 7.15 51.2 6.02 15.28 46.62 1.35 slate;l 9.62 7.15 51.2 7.08 14.82 45.31 1.35 slate;l 9.62 7.15 51.2 8.21 14.13 44.18 1.35 slate;l 9.62 7.15 51.2 9.39 13.23 43.27 1.35 slate;l 9.62 7.15 51.2 10.57 12.14 42.59 1.35 slate;l 9.62 7.15 51.2 11.73 10.9 42.18 1.35 slate;l 9.62 7.15 51.2 12.82 9.55 42.04 1.35 slate;l 9.62 7.15 51.2 13.81 8.12 42.18 1.35 slate;l 9.62 7.15 51.2 14.68 6.67 42.59 1.35 slate;l 9.62 7.15 51.2 15.39 5.23 43.27 1.35 slate;l 9.62 7.15 51.2 15.93 3.85 44.18 1.35 slate;l 9.62 7.15 51.2 16.27 2.56 45.31 1.35 slate;l 9.62 7.15 51.2 16.42 1.42 46.62 1.35 slate;l 9.62 7.15 51.2 16.35 0.45 48.07 1.35 slate;l 9.62 7.15 51.2 16.08 -0.31 49.61 1.35 slate;l 9.62 7.15 51.2 15.62 -0.85 51.2 1.35 slate;l 9.62 7.15 51.2 14.97 -1.15 52.79 1.35 slate;l 9.62 7.15 51.2 14.16 -1.19 54.33 1.35 slate;l 9.62 7.15 51.2 13.22 -0.98 55.78 1.35 slate;l 9.62 7.15 51.2 12.16 -0.52 57.09 1.35 slate;l 9.62 7.15 51.2 11.03 0.17 58.22 1.35 slate;l 9.62 7.15 51.2 9.85 1.07 59.13 1.35 slate;l 9.62 7.15 51.2 8.67 2.16 59.81 1.35 slate;l 9.62 7.15 51.2 7.51 3.4 60.22 1.35 slate;l 10.36 7.7 51.6 7.16 5.3 60.76 1.35 slate;l 10.36 7.7 51.6 6.17 6.73 60.62 1.35 slate;l 10.36 7.7 51.6 5.3 8.18 60.21 1.35 slate;l 10.36 7.7 51.6 4.59 9.62 59.53 1.35 slate;l 10.36 7.7 51.6 4.05 11 58.62 1.35 slate;l 10.36 7.7 51.6 3.71 12.29 57.49 1.35 slate;l 10.36 7.7 51.6 3.56 13.43 56.18 1.35 slate;l 10.36 7.7 51.6 3.63 14.4 54.73 1.35 slate;l 10.36 7.7 51.6 3.9 15.16 53.19 1.35 slate;l 10.36 7.7 51.6 4.36 15.7 51.6 1.35 slate;l 10.36 7.7 51.6 5.01 16 50.01 1.35 slate;l 10.36 7.7 51.6 5.82 16.04 48.47 1.35 slate;l 10.36 7.7 51.6 6.76 15.83 47.02 1.35 slate;l 10.36 7.7 51.6 7.82 15.37 45.71 1.35 slate;l 10.36 7.7 51.6 8.95 14.68 44.58 1.35 slate;l 10.36 7.7 51.6 10.13 13.78 43.67 1.35 slate;l 10.36 7.7 51.6 11.31 12.69 42.99 1.35 slate;l 10.36 7.7 51.6 12.47 11.45 42.58 1.35 slate;l 10.36 7.7 51.6 13.56 10.1 42.44 1.35 slate;l 10.36 7.7 51.6 14.55 8.67 42.58 1.35 slate;l 10.36 7.7 51.6 15.42 7.22 42.99 1.35 slate;l 10.36 7.7 51.6 16.13 5.78 43.67 1.35 slate;l 10.36 7.7 51.6 16.67 4.4 44.58 1.35 slate;l 10.36 7.7 51.6 17.01 3.11 45.71 1.35 slate;l 10.36 7.7 51.6 17.16 1.97 47.02 1.35 slate;l 10.36 7.7 51.6 17.09 1 48.47 1.35 slate;l 10.36 7.7 51.6 16.82 0.24 50.01 1.35 slate;l 10.36 7.7 51.6 16.36 -0.3 51.6 1.35 slate;l 10.36 7.7 51.6 15.71 -0.6 53.19 1.35 slate;l 10.36 7.7 51.6 14.9 -0.64 54.73 1.35 slate;l 10.36 7.7 51.6 13.96 -0.43 56.18 1.35 slate;l 10.36 7.7 51.6 12.9 0.03 57.49 1.35 slate;l 10.36 7.7 51.6 11.77 0.72 58.62 1.35 slate;l 10.36 7.7 51.6 10.59 1.62 59.53 1.35 slate;l 10.36 7.7 51.6 9.41 2.71 60.21 1.35 slate;l 10.36 7.7 51.6 8.25 3.95 60.62 1.35 slate;l 11.1 8.25 52 7.9 5.85 61.16 1.35 slate;l 11.1 8.25 52 6.91 7.28 61.02 1.35 slate;l 11.1 8.25 52 6.04 8.73 60.61 1.35 slate;l 11.1 8.25 52 5.33 10.17 59.93 1.35 slate;l 11.1 8.25 52 4.79 11.55 59.02 1.35 slate;l 11.1 8.25 52 4.45 12.84 57.89 1.35 slate;l 11.1 8.25 52 4.3 13.98 56.58 1.35 slate;l 11.1 8.25 52 4.37 14.95 55.13 1.35 slate;l 11.1 8.25 52 4.64 15.71 53.59 1.35 slate;l 11.1 8.25 52 5.1 16.25 52 1.35 slate;l 11.1 8.25 52 5.75 16.55 50.41 1.35 slate;l 11.1 8.25 52 6.56 16.59 48.87 1.35 slate;l 11.1 8.25 52 7.5 16.38 47.42 1.35 slate;l 11.1 8.25 52 8.56 15.92 46.11 1.35 slate;l 11.1 8.25 52 9.69 15.23 44.98 1.35 slate;l 11.1 8.25 52 10.87 14.33 44.07 1.35 slate;l 11.1 8.25 52 12.05 13.24 43.39 1.35 slate;l 11.1 8.25 52 13.21 12 42.98 1.35 slate;l 11.1 8.25 52 14.3 10.65 42.84 1.35 slate;l 11.1 8.25 52 15.29 9.22 42.98 1.35 slate;l 11.1 8.25 52 16.16 7.77 43.39 1.35 slate;l 11.1 8.25 52 16.87 6.33 44.07 1.35 slate;l 11.1 8.25 52 17.41 4.95 44.98 1.35 slate;l 11.1 8.25 52 17.75 3.66 46.11 1.35 slate;l 11.1 8.25 52 17.9 2.52 47.42 1.35 slate;l 11.1 8.25 52 17.83 1.55 48.87 1.35 slate;l 11.1 8.25 52 17.56 0.79 50.41 1.35 slate;l 11.1 8.25 52 17.1 0.25 52 1.35 slate;l 11.1 8.25 52 16.45 -0.05 53.59 1.35 slate;l 11.1 8.25 52 15.64 -0.09 55.13 1.35 slate;l 11.1 8.25 52 14.7 0.12 56.58 1.35 slate;l 11.1 8.25 52 13.64 0.58 57.89 1.35 slate;l 11.1 8.25 52 12.51 1.27 59.02 1.35 slate;l 11.1 8.25 52 11.33 2.17 59.93 1.35 slate;l 11.1 8.25 52 10.15 3.26 60.61 1.35 slate;l 11.1 8.25 52 8.99 4.5 61.02 1.35 slate;l 11.84 8.8 52.4 8.64 6.4 61.56 1.35 slate;l 11.84 8.8 52.4 7.65 7.83 61.42 1.35 slate;l 11.84 8.8 52.4 6.78 9.28 61.01 1.35 slate;l 11.84 8.8 52.4 6.07 10.72 60.33 1.35 slate;l 11.84 8.8 52.4 5.53 12.1 59.42 1.35 slate;l 11.84 8.8 52.4 5.19 13.39 58.29 1.35 slate;l 11.84 8.8 52.4 5.04 14.53 56.98 1.35 slate;l 11.84 8.8 52.4 5.11 15.5 55.53 1.35 slate;l 11.84 8.8 52.4 5.38 16.26 53.99 1.35 slate;l 11.84 8.8 52.4 5.84 16.8 52.4 1.35 slate;l 11.84 8.8 52.4 6.49 17.1 50.81 1.35 slate;l 11.84 8.8 52.4 7.3 17.14 49.27 1.35 slate;l 11.84 8.8 52.4 8.24 16.93 47.82 1.35 slate;l 11.84 8.8 52.4 9.3 16.47 46.51 1.35 slate;l 11.84 8.8 52.4 10.43 15.78 45.38 1.35 slate;l 11.84 8.8 52.4 11.61 14.88 44.47 1.35 slate;l 11.84 8.8 52.4 12.79 13.79 43.79 1.35 slate;l 11.84 8.8 52.4 13.95 12.55 43.38 1.35 slate;l 11.84 8.8 52.4 15.04 11.2 43.24 1.35 slate;l 11.84 8.8 52.4 16.03 9.77 43.38 1.35 slate;l 11.84 8.8 52.4 16.9 8.32 43.79 1.35 slate;l 11.84 8.8 52.4 17.61 6.88 44.47 1.35 slate;l 11.84 8.8 52.4 18.15 5.5 45.38 1.35 slate;l 11.84 8.8 52.4 18.49 4.21 46.51 1.35 slate;l 11.84 8.8 52.4 18.64 3.07 47.82 1.35 slate;l 11.84 8.8 52.4 18.57 2.1 49.27 1.35 slate;l 11.84 8.8 52.4 18.3 1.34 50.81 1.35 slate;l 11.84 8.8 52.4 17.84 0.8 52.4 1.35 slate;l 11.84 8.8 52.4 17.19 0.5 53.99 1.35 slate;l 11.84 8.8 52.4 16.38 0.46 55.53 1.35 slate;l 11.84 8.8 52.4 15.44 0.67 56.98 1.35 slate;l 11.84 8.8 52.4 14.38 1.13 58.29 1.35 slate;l 11.84 8.8 52.4 13.25 1.82 59.42 1.35 slate;l 11.84 8.8 52.4 12.07 2.72 60.33 1.35 slate;l 11.84 8.8 52.4 10.89 3.81 61.01 1.35 slate;l 11.84 8.8 52.4 9.73 5.05 61.42 1.35 slate;l 12.58 9.35 52.8 9.38 6.95 61.96 1.35 slate;l 12.58 9.35 52.8 8.39 8.38 61.82 1.35 slate;l 12.58 9.35 52.8 7.52 9.83 61.41 1.35 slate;l 12.58 9.35 52.8 6.81 11.27 60.73 1.35 slate;l 12.58 9.35 52.8 6.27 12.65 59.82 1.35 slate;l 12.58 9.35 52.8 5.93 13.94 58.69 1.35 slate;l 12.58 9.35 52.8 5.78 15.08 57.38 1.35 slate;l 12.58 9.35 52.8 5.85 16.05 55.93 1.35 slate;l 12.58 9.35 52.8 6.12 16.81 54.39 1.35 slate;l 12.58 9.35 52.8 6.58 17.35 52.8 1.35 slate;l 12.58 9.35 52.8 7.23 17.65 51.21 1.35 slate;l 12.58 9.35 52.8 8.04 17.69 49.67 1.35 slate;l 12.58 9.35 52.8 8.98 17.48 48.22 1.35 slate;l 12.58 9.35 52.8 10.04 17.02 46.91 1.35 slate;l 12.58 9.35 52.8 11.17 16.33 45.78 1.35 slate;l 12.58 9.35 52.8 12.35 15.43 44.87 1.35 slate;l 12.58 9.35 52.8 13.53 14.34 44.19 1.35 slate;l 12.58 9.35 52.8 14.69 13.1 43.78 1.35 slate;l 12.58 9.35 52.8 15.78 11.75 43.64 1.35 slate;l 12.58 9.35 52.8 16.77 10.32 43.78 1.35 slate;l 12.58 9.35 52.8 17.64 8.87 44.19 1.35 slate;l 12.58 9.35 52.8 18.35 7.43 44.87 1.35 slate;l 12.58 9.35 52.8 18.89 6.05 45.78 1.35 slate;l 12.58 9.35 52.8 19.23 4.76 46.91 1.35 slate;l 12.58 9.35 52.8 19.38 3.62 48.22 1.35 slate;l 12.58 9.35 52.8 19.31 2.65 49.67 1.35 slate;l 12.58 9.35 52.8 19.04 1.89 51.21 1.35 slate;l 12.58 9.35 52.8 18.58 1.35 52.8 1.35 slate;l 12.58 9.35 52.8 17.93 1.05 54.39 1.35 slate;l 12.58 9.35 52.8 17.12 1.01 55.93 1.35 slate;l 12.58 9.35 52.8 16.18 1.22 57.38 1.35 slate;l 12.58 9.35 52.8 15.12 1.68 58.69 1.35 slate;l 12.58 9.35 52.8 13.99 2.37 59.82 1.35 slate;l 12.58 9.35 52.8 12.81 3.27 60.73 1.35 slate;l 12.58 9.35 52.8 11.63 4.36 61.41 1.35 slate;l 12.58 9.35 52.8 10.47 5.6 61.82 1.35 slate;l 13.32 9.9 53.2 10.12 7.5 62.36 1.35 slate;l 13.32 9.9 53.2 9.13 8.93 62.22 1.35 slate;l 13.32 9.9 53.2 8.26 10.38 61.81 1.35 slate;l 13.32 9.9 53.2 7.55 11.82 61.13 1.35 slate;l 13.32 9.9 53.2 7.01 13.2 60.22 1.35 slate;l 13.32 9.9 53.2 6.67 14.49 59.09 1.35 slate;l 13.32 9.9 53.2 6.52 15.63 57.78 1.35 slate;l 13.32 9.9 53.2 6.59 16.6 56.33 1.35 slate;l 13.32 9.9 53.2 6.86 17.36 54.79 1.35 slate;l 13.32 9.9 53.2 7.32 17.9 53.2 1.35 slate;l 13.32 9.9 53.2 7.97 18.2 51.61 1.35 slate;l 13.32 9.9 53.2 8.78 18.24 50.07 1.35 slate;l 13.32 9.9 53.2 9.72 18.03 48.62 1.35 slate;l 13.32 9.9 53.2 10.78 17.57 47.31 1.35 slate;l 13.32 9.9 53.2 11.91 16.88 46.18 1.35 slate;l 13.32 9.9 53.2 13.09 15.98 45.27 1.35 slate;l 13.32 9.9 53.2 14.27 14.89 44.59 1.35 slate;l 13.32 9.9 53.2 15.43 13.65 44.18 1.35 slate;l 13.32 9.9 53.2 16.52 12.3 44.04 1.35 slate;l 13.32 9.9 53.2 17.51 10.87 44.18 1.35 slate;l 13.32 9.9 53.2 18.38 9.42 44.59 1.35 slate;l 13.32 9.9 53.2 19.09 7.98 45.27 1.35 slate;l 13.32 9.9 53.2 19.63 6.6 46.18 1.35 slate;l 13.32 9.9 53.2 19.97 5.31 47.31 1.35 slate;l 13.32 9.9 53.2 20.12 4.17 48.62 1.35 slate;l 13.32 9.9 53.2 20.05 3.2 50.07 1.35 slate;l 13.32 9.9 53.2 19.78 2.44 51.61 1.35 slate;l 13.32 9.9 53.2 19.32 1.9 53.2 1.35 slate;l 13.32 9.9 53.2 18.67 1.6 54.79 1.35 slate;l 13.32 9.9 53.2 17.86 1.56 56.33 1.35 slate;l 13.32 9.9 53.2 16.92 1.77 57.78 1.35 slate;l 13.32 9.9 53.2 15.86 2.23 59.09 1.35 slate;l 13.32 9.9 53.2 14.73 2.92 60.22 1.35 slate;l 13.32 9.9 53.2 13.55 3.82 61.13 1.35 slate;l 13.32 9.9 53.2 12.37 4.91 61.81 1.35 slate;l 13.32 9.9 53.2 11.21 6.15 62.22 1.35 slate;l 14.06 10.45 53.6 10.86 8.05 62.76 1.35 slate;l 14.06 10.45 53.6 9.87 9.48 62.62 1.35 slate;l 14.06 10.45 53.6 9 10.93 62.21 1.35 slate;l 14.06 10.45 53.6 8.29 12.37 61.53 1.35 slate;l 14.06 10.45 53.6 7.75 13.75 60.62 1.35 slate;l 14.06 10.45 53.6 7.41 15.04 59.49 1.35 slate;l 14.06 10.45 53.6 7.26 16.18 58.18 1.35 slate;l 14.06 10.45 53.6 7.33 17.15 56.73 1.35 slate;l 14.06 10.45 53.6 7.6 17.91 55.19 1.35 slate;l 14.06 10.45 53.6 8.06 18.45 53.6 1.35 slate;l 14.06 10.45 53.6 8.71 18.75 52.01 1.35 slate;l 14.06 10.45 53.6 9.52 18.79 50.47 1.35 slate;l 14.06 10.45 53.6 10.46 18.58 49.02 1.35 slate;l 14.06 10.45 53.6 11.52 18.12 47.71 1.35 slate;l 14.06 10.45 53.6 12.65 17.43 46.58 1.35 slate;l 14.06 10.45 53.6 13.83 16.53 45.67 1.35 slate;l 14.06 10.45 53.6 15.01 15.44 44.99 1.35 slate;l 14.06 10.45 53.6 16.17 14.2 44.58 1.35 slate;l 14.06 10.45 53.6 17.26 12.85 44.44 1.35 slate;l 14.06 10.45 53.6 18.25 11.42 44.58 1.35 slate;l 14.06 10.45 53.6 19.12 9.97 44.99 1.35 slate;l 14.06 10.45 53.6 19.83 8.53 45.67 1.35 slate;l 14.06 10.45 53.6 20.37 7.15 46.58 1.35 slate;l 14.06 10.45 53.6 20.71 5.86 47.71 1.35 slate;l 14.06 10.45 53.6 20.86 4.72 49.02 1.35 slate;l 14.06 10.45 53.6 20.79 3.75 50.47 1.35 slate;l 14.06 10.45 53.6 20.52 2.99 52.01 1.35 slate;l 14.06 10.45 53.6 20.06 2.45 53.6 1.35 slate;l 14.06 10.45 53.6 19.41 2.15 55.19 1.35 slate;l 14.06 10.45 53.6 18.6 2.11 56.73 1.35 slate;l 14.06 10.45 53.6 17.66 2.32 58.18 1.35 slate;l 14.06 10.45 53.6 16.6 2.78 59.49 1.35 slate;l 14.06 10.45 53.6 15.47 3.47 60.62 1.35 slate;l 14.06 10.45 53.6 14.29 4.37 61.53 1.35 slate;l 14.06 10.45 53.6 13.11 5.46 62.21 1.35 slate;l 14.06 10.45 53.6 11.95 6.7 62.62 1.35 slate;l 14.8 11 54 11.6 8.6 63.16 1.35 slate;l 14.8 11 54 10.61 10.03 63.02 1.35 slate;l 14.8 11 54 9.74 11.48 62.61 1.35 slate;l 14.8 11 54 9.03 12.92 61.93 1.35 slate;l 14.8 11 54 8.49 14.3 61.02 1.35 slate;l 14.8 11 54 8.15 15.59 59.89 1.35 slate;l 14.8 11 54 8 16.73 58.58 1.35 slate;l 14.8 11 54 8.07 17.7 57.13 1.35 slate;l 14.8 11 54 8.34 18.46 55.59 1.35 slate;l 14.8 11 54 8.8 19 54 1.35 slate;l 14.8 11 54 9.45 19.3 52.41 1.35 slate;l 14.8 11 54 10.26 19.34 50.87 1.35 slate;l 14.8 11 54 11.2 19.13 49.42 1.35 slate;l 14.8 11 54 12.26 18.67 48.11 1.35 slate;l 14.8 11 54 13.39 17.98 46.98 1.35 slate;l 14.8 11 54 14.57 17.08 46.07 1.35 slate;l 14.8 11 54 15.75 15.99 45.39 1.35 slate;l 14.8 11 54 16.91 14.75 44.98 1.35 slate;l 14.8 11 54 18 13.4 44.84 1.35 slate;l 14.8 11 54 18.99 11.97 44.98 1.35 slate;l 14.8 11 54 19.86 10.52 45.39 1.35 slate;l 14.8 11 54 20.57 9.08 46.07 1.35 slate;l 14.8 11 54 21.11 7.7 46.98 1.35 slate;l 14.8 11 54 21.45 6.41 48.11 1.35 slate;l 14.8 11 54 21.6 5.27 49.42 1.35 slate;l 14.8 11 54 21.53 4.3 50.87 1.35 slate;l 14.8 11 54 21.26 3.54 52.41 1.35 slate;l 14.8 11 54 20.8 3 54 1.35 slate;l 14.8 11 54 20.15 2.7 55.59 1.35 slate;l 14.8 11 54 19.34 2.66 57.13 1.35 slate;l 14.8 11 54 18.4 2.87 58.58 1.35 slate;l 14.8 11 54 17.34 3.33 59.89 1.35 slate;l 14.8 11 54 16.21 4.02 61.02 1.35 slate;l 14.8 11 54 15.03 4.92 61.93 1.35 slate;l 14.8 11 54 13.85 6.01 62.61 1.35 slate;l 14.8 11 54 12.69 7.25 63.02 1.35 slate;l 15.54 11.55 54.4 12.34 9.15 63.56 1.35 gold;l 15.54 11.55 54.4 11.35 10.58 63.42 1.35 gold;l 15.54 11.55 54.4 10.48 12.03 63.01 1.35 gold;l 15.54 11.55 54.4 9.77 13.47 62.33 1.35 gold;l 15.54 11.55 54.4 9.23 14.85 61.42 1.35 gold;l 15.54 11.55 54.4 8.89 16.14 60.29 1.35 gold;l 15.54 11.55 54.4 8.74 17.28 58.98 1.35 gold;l 15.54 11.55 54.4 8.81 18.25 57.53 1.35 gold;l 15.54 11.55 54.4 9.08 19.01 55.99 1.35 gold;l 15.54 11.55 54.4 9.54 19.55 54.4 1.35 gold;l 15.54 11.55 54.4 10.19 19.85 52.81 1.35 gold;l 15.54 11.55 54.4 11 19.89 51.27 1.35 gold;l 15.54 11.55 54.4 11.94 19.68 49.82 1.35 gold;l 15.54 11.55 54.4 13 19.22 48.51 1.35 gold;l 15.54 11.55 54.4 14.13 18.53 47.38 1.35 gold;l 15.54 11.55 54.4 15.31 17.63 46.47 1.35 gold;l 15.54 11.55 54.4 16.49 16.54 45.79 1.35 gold;l 15.54 11.55 54.4 17.65 15.3 45.38 1.35 gold;l 15.54 11.55 54.4 18.74 13.95 45.24 1.35 gold;l 15.54 11.55 54.4 19.73 12.52 45.38 1.35 gold;l 15.54 11.55 54.4 20.6 11.07 45.79 1.35 gold;l 15.54 11.55 54.4 21.31 9.63 46.47 1.35 gold;l 15.54 11.55 54.4 21.85 8.25 47.38 1.35 gold;l 15.54 11.55 54.4 22.19 6.96 48.51 1.35 gold;l 15.54 11.55 54.4 22.34 5.82 49.82 1.35 gold;l 15.54 11.55 54.4 22.27 4.85 51.27 1.35 gold;l 15.54 11.55 54.4 22 4.09 52.81 1.35 gold;l 15.54 11.55 54.4 21.54 3.55 54.4 1.35 gold;l 15.54 11.55 54.4 20.89 3.25 55.99 1.35 gold;l 15.54 11.55 54.4 20.08 3.21 57.53 1.35 gold;l 15.54 11.55 54.4 19.14 3.42 58.98 1.35 gold;l 15.54 11.55 54.4 18.08 3.88 60.29 1.35 gold;l 15.54 11.55 54.4 16.95 4.57 61.42 1.35 gold;l 15.54 11.55 54.4 15.77 5.47 62.33 1.35 gold;l 15.54 11.55 54.4 14.59 6.56 63.01 1.35 gold;l 15.54 11.55 54.4 13.43 7.8 63.42 1.35 gold;l 16.28 12.1 54.8 12.12 8.98 66.71 1.35 sea;l 16.28 12.1 54.8 10.83 10.83 66.53 1.35 sea;l 16.28 12.1 54.8 9.7 12.73 65.99 1.35 sea;l 16.28 12.1 54.8 8.78 14.6 65.11 1.35 sea;l 16.28 12.1 54.8 8.08 16.39 63.92 1.35 sea;l 16.28 12.1 54.8 7.63 18.06 62.45 1.35 sea;l 16.28 12.1 54.8 7.45 19.55 60.75 1.35 sea;l 16.28 12.1 54.8 7.53 20.81 58.87 1.35 sea;l 16.28 12.1 54.8 7.88 21.8 56.87 1.35 sea;l 16.28 12.1 54.8 8.48 22.5 54.8 1.35 sea;l 16.28 12.1 54.8 9.32 22.88 52.73 1.35 sea;l 16.28 12.1 54.8 10.37 22.94 50.73 1.35 sea;l 16.28 12.1 54.8 11.61 22.67 48.85 1.35 sea;l 16.28 12.1 54.8 12.98 22.07 47.15 1.35 sea;l 16.28 12.1 54.8 14.45 21.18 45.68 1.35 sea;l 16.28 12.1 54.8 15.98 20 44.49 1.35 sea;l 16.28 12.1 54.8 17.52 18.59 43.61 1.35 sea;l 16.28 12.1 54.8 19.02 16.98 43.07 1.35 sea;l 16.28 12.1 54.8 20.44 15.22 42.89 1.35 sea;l 16.28 12.1 54.8 21.73 13.37 43.07 1.35 sea;l 16.28 12.1 54.8 22.86 11.47 43.61 1.35 sea;l 16.28 12.1 54.8 23.78 9.6 44.49 1.35 sea;l 16.28 12.1 54.8 24.48 7.81 45.68 1.35 sea;l 16.28 12.1 54.8 24.93 6.14 47.15 1.35 sea;l 16.28 12.1 54.8 25.11 4.65 48.85 1.35 sea;l 16.28 12.1 54.8 25.03 3.39 50.73 1.35 sea;l 16.28 12.1 54.8 24.68 2.4 52.73 1.35 sea;l 16.28 12.1 54.8 24.08 1.7 54.8 1.35 sea;l 16.28 12.1 54.8 23.24 1.32 56.87 1.35 sea;l 16.28 12.1 54.8 22.19 1.26 58.87 1.35 sea;l 16.28 12.1 54.8 20.95 1.53 60.75 1.35 sea;l 16.28 12.1 54.8 19.58 2.13 62.45 1.35 sea;l 16.28 12.1 54.8 18.11 3.02 63.92 1.35 sea;l 16.28 12.1 54.8 16.58 4.2 65.11 1.35 sea;l 16.28 12.1 54.8 15.04 5.61 65.99 1.35 sea;l 16.28 12.1 54.8 13.54 7.22 66.53 1.35 sea;l 17.02 12.65 55.2 12.86 9.53 67.11 1.35 sea;l 17.02 12.65 55.2 11.57 11.38 66.93 1.35 sea;l 17.02 12.65 55.2 10.44 13.28 66.39 1.35 sea;l 17.02 12.65 55.2 9.52 15.15 65.51 1.35 sea;l 17.02 12.65 55.2 8.82 16.94 64.32 1.35 sea;l 17.02 12.65 55.2 8.37 18.61 62.85 1.35 sea;l 17.02 12.65 55.2 8.19 20.1 61.15 1.35 sea;l 17.02 12.65 55.2 8.27 21.36 59.27 1.35 sea;l 17.02 12.65 55.2 8.62 22.35 57.27 1.35 sea;l 17.02 12.65 55.2 9.22 23.05 55.2 1.35 sea;l 17.02 12.65 55.2 10.06 23.43 53.13 1.35 sea;l 17.02 12.65 55.2 11.11 23.49 51.13 1.35 sea;l 17.02 12.65 55.2 12.35 23.22 49.25 1.35 sea;l 17.02 12.65 55.2 13.72 22.62 47.55 1.35 sea;l 17.02 12.65 55.2 15.19 21.73 46.08 1.35 sea;l 17.02 12.65 55.2 16.72 20.55 44.89 1.35 sea;l 17.02 12.65 55.2 18.26 19.14 44.01 1.35 sea;l 17.02 12.65 55.2 19.76 17.53 43.47 1.35 sea;l 17.02 12.65 55.2 21.18 15.77 43.29 1.35 sea;l 17.02 12.65 55.2 22.47 13.92 43.47 1.35 sea;l 17.02 12.65 55.2 23.6 12.02 44.01 1.35 sea;l 17.02 12.65 55.2 24.52 10.15 44.89 1.35 sea;l 17.02 12.65 55.2 25.22 8.36 46.08 1.35 sea;l 17.02 12.65 55.2 25.67 6.69 47.55 1.35 sea;l 17.02 12.65 55.2 25.85 5.2 49.25 1.35 sea;l 17.02 12.65 55.2 25.77 3.94 51.13 1.35 sea;l 17.02 12.65 55.2 25.42 2.95 53.13 1.35 sea;l 17.02 12.65 55.2 24.82 2.25 55.2 1.35 sea;l 17.02 12.65 55.2 23.98 1.87 57.27 1.35 sea;l 17.02 12.65 55.2 22.93 1.81 59.27 1.35 sea;l 17.02 12.65 55.2 21.69 2.08 61.15 1.35 sea;l 17.02 12.65 55.2 20.32 2.68 62.85 1.35 sea;l 17.02 12.65 55.2 18.85 3.57 64.32 1.35 sea;l 17.02 12.65 55.2 17.32 4.75 65.51 1.35 sea;l 17.02 12.65 55.2 15.78 6.16 66.39 1.35 sea;l 17.02 12.65 55.2 14.28 7.77 66.93 1.35 sea;l 17.76 13.2 55.6 13.6 10.08 67.51 1.35 sea;l 17.76 13.2 55.6 12.31 11.93 67.33 1.35 sea;l 17.76 13.2 55.6 11.18 13.83 66.79 1.35 sea;l 17.76 13.2 55.6 10.26 15.7 65.91 1.35 sea;l 17.76 13.2 55.6 9.56 17.49 64.72 1.35 sea;l 17.76 13.2 55.6 9.11 19.16 63.25 1.35 sea;l 17.76 13.2 55.6 8.93 20.65 61.55 1.35 sea;l 17.76 13.2 55.6 9.01 21.91 59.67 1.35 sea;l 17.76 13.2 55.6 9.36 22.9 57.67 1.35 sea;l 17.76 13.2 55.6 9.96 23.6 55.6 1.35 sea;l 17.76 13.2 55.6 10.8 23.98 53.53 1.35 sea;l 17.76 13.2 55.6 11.85 24.04 51.53 1.35 sea;l 17.76 13.2 55.6 13.09 23.77 49.65 1.35 sea;l 17.76 13.2 55.6 14.46 23.17 47.95 1.35 sea;l 17.76 13.2 55.6 15.93 22.28 46.48 1.35 sea;l 17.76 13.2 55.6 17.46 21.1 45.29 1.35 sea;l 17.76 13.2 55.6 19 19.69 44.41 1.35 sea;l 17.76 13.2 55.6 20.5 18.08 43.87 1.35 sea;l 17.76 13.2 55.6 21.92 16.32 43.69 1.35 sea;l 17.76 13.2 55.6 23.21 14.47 43.87 1.35 sea;l 17.76 13.2 55.6 24.34 12.57 44.41 1.35 sea;l 17.76 13.2 55.6 25.26 10.7 45.29 1.35 sea;l 17.76 13.2 55.6 25.96 8.91 46.48 1.35 sea;l 17.76 13.2 55.6 26.41 7.24 47.95 1.35 sea;l 17.76 13.2 55.6 26.59 5.75 49.65 1.35 sea;l 17.76 13.2 55.6 26.51 4.49 51.53 1.35 sea;l 17.76 13.2 55.6 26.16 3.5 53.53 1.35 sea;l 17.76 13.2 55.6 25.56 2.8 55.6 1.35 sea;l 17.76 13.2 55.6 24.72 2.42 57.67 1.35 sea;l 17.76 13.2 55.6 23.67 2.36 59.67 1.35 sea;l 17.76 13.2 55.6 22.43 2.63 61.55 1.35 sea;l 17.76 13.2 55.6 21.06 3.23 63.25 1.35 sea;l 17.76 13.2 55.6 19.59 4.12 64.72 1.35 sea;l 17.76 13.2 55.6 18.06 5.3 65.91 1.35 sea;l 17.76 13.2 55.6 16.52 6.71 66.79 1.35 sea;l 17.76 13.2 55.6 15.02 8.32 67.33 1.35 sea;l 18.5 13.75 56 14.34 10.63 67.91 1.35 sea;l 18.5 13.75 56 13.05 12.48 67.73 1.35 sea;l 18.5 13.75 56 11.92 14.38 67.19 1.35 sea;l 18.5 13.75 56 11 16.25 66.31 1.35 sea;l 18.5 13.75 56 10.3 18.04 65.12 1.35 sea;l 18.5 13.75 56 9.85 19.71 63.65 1.35 sea;l 18.5 13.75 56 9.67 21.2 61.95 1.35 sea;l 18.5 13.75 56 9.75 22.46 60.07 1.35 sea;l 18.5 13.75 56 10.1 23.45 58.07 1.35 sea;l 18.5 13.75 56 10.7 24.15 56 1.35 sea;l 18.5 13.75 56 11.54 24.53 53.93 1.35 sea;l 18.5 13.75 56 12.59 24.59 51.93 1.35 sea;l 18.5 13.75 56 13.83 24.32 50.05 1.35 sea;l 18.5 13.75 56 15.2 23.72 48.35 1.35 sea;l 18.5 13.75 56 16.67 22.83 46.88 1.35 sea;l 18.5 13.75 56 18.2 21.65 45.69 1.35 sea;l 18.5 13.75 56 19.74 20.24 44.81 1.35 sea;l 18.5 13.75 56 21.24 18.63 44.27 1.35 sea;l 18.5 13.75 56 22.66 16.87 44.09 1.35 sea;l 18.5 13.75 56 23.95 15.02 44.27 1.35 sea;l 18.5 13.75 56 25.08 13.12 44.81 1.35 sea;l 18.5 13.75 56 26 11.25 45.69 1.35 sea;l 18.5 13.75 56 26.7 9.46 46.88 1.35 sea;l 18.5 13.75 56 27.15 7.79 48.35 1.35 sea;l 18.5 13.75 56 27.33 6.3 50.05 1.35 sea;l 18.5 13.75 56 27.25 5.04 51.93 1.35 sea;l 18.5 13.75 56 26.9 4.05 53.93 1.35 sea;l 18.5 13.75 56 26.3 3.35 56 1.35 sea;l 18.5 13.75 56 25.46 2.97 58.07 1.35 sea;l 18.5 13.75 56 24.41 2.91 60.07 1.35 sea;l 18.5 13.75 56 23.17 3.18 61.95 1.35 sea;l 18.5 13.75 56 21.8 3.78 63.65 1.35 sea;l 18.5 13.75 56 20.33 4.67 65.12 1.35 sea;l 18.5 13.75 56 18.8 5.85 66.31 1.35 sea;l 18.5 13.75 56 17.26 7.26 67.19 1.35 sea;l 18.5 13.75 56 15.76 8.87 67.73 1.35 sea;l 19.24 14.3 56.4 15.08 11.18 68.31 1.35 sea;l 19.24 14.3 56.4 13.79 13.03 68.13 1.35 sea;l 19.24 14.3 56.4 12.66 14.93 67.59 1.35 sea;l 19.24 14.3 56.4 11.74 16.8 66.71 1.35 sea;l 19.24 14.3 56.4 11.04 18.59 65.52 1.35 sea;l 19.24 14.3 56.4 10.59 20.26 64.05 1.35 sea;l 19.24 14.3 56.4 10.41 21.75 62.35 1.35 sea;l 19.24 14.3 56.4 10.49 23.01 60.47 1.35 sea;l 19.24 14.3 56.4 10.84 24 58.47 1.35 sea;l 19.24 14.3 56.4 11.44 24.7 56.4 1.35 sea;l 19.24 14.3 56.4 12.28 25.08 54.33 1.35 sea;l 19.24 14.3 56.4 13.33 25.14 52.33 1.35 sea;l 19.24 14.3 56.4 14.57 24.87 50.45 1.35 sea;l 19.24 14.3 56.4 15.94 24.27 48.75 1.35 sea;l 19.24 14.3 56.4 17.41 23.38 47.28 1.35 sea;l 19.24 14.3 56.4 18.94 22.2 46.09 1.35 sea;l 19.24 14.3 56.4 20.48 20.79 45.21 1.35 sea;l 19.24 14.3 56.4 21.98 19.18 44.67 1.35 sea;l 19.24 14.3 56.4 23.4 17.42 44.49 1.35 sea;l 19.24 14.3 56.4 24.69 15.57 44.67 1.35 sea;l 19.24 14.3 56.4 25.82 13.67 45.21 1.35 sea;l 19.24 14.3 56.4 26.74 11.8 46.09 1.35 sea;l 19.24 14.3 56.4 27.44 10.01 47.28 1.35 sea;l 19.24 14.3 56.4 27.89 8.34 48.75 1.35 sea;l 19.24 14.3 56.4 28.07 6.85 50.45 1.35 sea;l 19.24 14.3 56.4 27.99 5.59 52.33 1.35 sea;l 19.24 14.3 56.4 27.64 4.6 54.33 1.35 sea;l 19.24 14.3 56.4 27.04 3.9 56.4 1.35 sea;l 19.24 14.3 56.4 26.2 3.52 58.47 1.35 sea;l 19.24 14.3 56.4 25.15 3.46 60.47 1.35 sea;l 19.24 14.3 56.4 23.91 3.73 62.35 1.35 sea;l 19.24 14.3 56.4 22.54 4.33 64.05 1.35 sea;l 19.24 14.3 56.4 21.07 5.22 65.52 1.35 sea;l 19.24 14.3 56.4 19.54 6.4 66.71 1.35 sea;l 19.24 14.3 56.4 18 7.81 67.59 1.35 sea;l 19.24 14.3 56.4 16.5 9.42 68.13 1.35 sea;l 19.98 14.85 56.8 15.82 11.73 68.71 1.35 sea;l 19.98 14.85 56.8 14.53 13.58 68.53 1.35 sea;l 19.98 14.85 56.8 13.4 15.48 67.99 1.35 sea;l 19.98 14.85 56.8 12.48 17.35 67.11 1.35 sea;l 19.98 14.85 56.8 11.78 19.14 65.92 1.35 sea;l 19.98 14.85 56.8 11.33 20.81 64.45 1.35 sea;l 19.98 14.85 56.8 11.15 22.3 62.75 1.35 sea;l 19.98 14.85 56.8 11.23 23.56 60.87 1.35 sea;l 19.98 14.85 56.8 11.58 24.55 58.87 1.35 sea;l 19.98 14.85 56.8 12.18 25.25 56.8 1.35 sea;l 19.98 14.85 56.8 13.02 25.63 54.73 1.35 sea;l 19.98 14.85 56.8 14.07 25.69 52.73 1.35 sea;l 19.98 14.85 56.8 15.31 25.42 50.85 1.35 sea;l 19.98 14.85 56.8 16.68 24.82 49.15 1.35 sea;l 19.98 14.85 56.8 18.15 23.93 47.68 1.35 sea;l 19.98 14.85 56.8 19.68 22.75 46.49 1.35 sea;l 19.98 14.85 56.8 21.22 21.34 45.61 1.35 sea;l 19.98 14.85 56.8 22.72 19.73 45.07 1.35 sea;l 19.98 14.85 56.8 24.14 17.97 44.89 1.35 sea;l 19.98 14.85 56.8 25.43 16.12 45.07 1.35 sea;l 19.98 14.85 56.8 26.56 14.22 45.61 1.35 sea;l 19.98 14.85 56.8 27.48 12.35 46.49 1.35 sea;l 19.98 14.85 56.8 28.18 10.56 47.68 1.35 sea;l 19.98 14.85 56.8 28.63 8.89 49.15 1.35 sea;l 19.98 14.85 56.8 28.81 7.4 50.85 1.35 sea;l 19.98 14.85 56.8 28.73 6.14 52.73 1.35 sea;l 19.98 14.85 56.8 28.38 5.15 54.73 1.35 sea;l 19.98 14.85 56.8 27.78 4.45 56.8 1.35 sea;l 19.98 14.85 56.8 26.94 4.07 58.87 1.35 sea;l 19.98 14.85 56.8 25.89 4.01 60.87 1.35 sea;l 19.98 14.85 56.8 24.65 4.28 62.75 1.35 sea;l 19.98 14.85 56.8 23.28 4.88 64.45 1.35 sea;l 19.98 14.85 56.8 21.81 5.77 65.92 1.35 sea;l 19.98 14.85 56.8 20.28 6.95 67.11 1.35 sea;l 19.98 14.85 56.8 18.74 8.36 67.99 1.35 sea;l 19.98 14.85 56.8 17.24 9.97 68.53 1.35 sea;l 20.72 15.4 57.2 16.56 12.28 69.11 1.35 sea;l 20.72 15.4 57.2 15.27 14.13 68.93 1.35 sea;l 20.72 15.4 57.2 14.14 16.03 68.39 1.35 sea;l 20.72 15.4 57.2 13.22 17.9 67.51 1.35 sea;l 20.72 15.4 57.2 12.52 19.69 66.32 1.35 sea;l 20.72 15.4 57.2 12.07 21.36 64.85 1.35 sea;l 20.72 15.4 57.2 11.89 22.85 63.15 1.35 sea;l 20.72 15.4 57.2 11.97 24.11 61.27 1.35 sea;l 20.72 15.4 57.2 12.32 25.1 59.27 1.35 sea;l 20.72 15.4 57.2 12.92 25.8 57.2 1.35 sea;l 20.72 15.4 57.2 13.76 26.18 55.13 1.35 sea;l 20.72 15.4 57.2 14.81 26.24 53.13 1.35 sea;l 20.72 15.4 57.2 16.05 25.97 51.25 1.35 sea;l 20.72 15.4 57.2 17.42 25.37 49.55 1.35 sea;l 20.72 15.4 57.2 18.89 24.48 48.08 1.35 sea;l 20.72 15.4 57.2 20.42 23.3 46.89 1.35 sea;l 20.72 15.4 57.2 21.96 21.89 46.01 1.35 sea;l 20.72 15.4 57.2 23.46 20.28 45.47 1.35 sea;l 20.72 15.4 57.2 24.88 18.52 45.29 1.35 sea;l 20.72 15.4 57.2 26.17 16.67 45.47 1.35 sea;l 20.72 15.4 57.2 27.3 14.77 46.01 1.35 sea;l 20.72 15.4 57.2 28.22 12.9 46.89 1.35 sea;l 20.72 15.4 57.2 28.92 11.11 48.08 1.35 sea;l 20.72 15.4 57.2 29.37 9.44 49.55 1.35 sea;l 20.72 15.4 57.2 29.55 7.95 51.25 1.35 sea;l 20.72 15.4 57.2 29.47 6.69 53.13 1.35 sea;l 20.72 15.4 57.2 29.12 5.7 55.13 1.35 sea;l 20.72 15.4 57.2 28.52 5 57.2 1.35 sea;l 20.72 15.4 57.2 27.68 4.62 59.27 1.35 sea;l 20.72 15.4 57.2 26.63 4.56 61.27 1.35 sea;l 20.72 15.4 57.2 25.39 4.83 63.15 1.35 sea;l 20.72 15.4 57.2 24.02 5.43 64.85 1.35 sea;l 20.72 15.4 57.2 22.55 6.32 66.32 1.35 sea;l 20.72 15.4 57.2 21.02 7.5 67.51 1.35 sea;l 20.72 15.4 57.2 19.48 8.91 68.39 1.35 sea;l 20.72 15.4 57.2 17.98 10.52 68.93 1.35 sea;l 21.46 15.95 57.6 17.3 12.83 69.51 1.35 sea;l 21.46 15.95 57.6 16.01 14.68 69.33 1.35 sea;l 21.46 15.95 57.6 14.88 16.58 68.79 1.35 sea;l 21.46 15.95 57.6 13.96 18.45 67.91 1.35 sea;l 21.46 15.95 57.6 13.26 20.24 66.72 1.35 sea;l 21.46 15.95 57.6 12.81 21.91 65.25 1.35 sea;l 21.46 15.95 57.6 12.63 23.4 63.55 1.35 sea;l 21.46 15.95 57.6 12.71 24.66 61.67 1.35 sea;l 21.46 15.95 57.6 13.06 25.65 59.67 1.35 sea;l 21.46 15.95 57.6 13.66 26.35 57.6 1.35 sea;l 21.46 15.95 57.6 14.5 26.73 55.53 1.35 sea;l 21.46 15.95 57.6 15.55 26.79 53.53 1.35 sea;l 21.46 15.95 57.6 16.79 26.52 51.65 1.35 sea;l 21.46 15.95 57.6 18.16 25.92 49.95 1.35 sea;l 21.46 15.95 57.6 19.63 25.03 48.48 1.35 sea;l 21.46 15.95 57.6 21.16 23.85 47.29 1.35 sea;l 21.46 15.95 57.6 22.7 22.44 46.41 1.35 sea;l 21.46 15.95 57.6 24.2 20.83 45.87 1.35 sea;l 21.46 15.95 57.6 25.62 19.07 45.69 1.35 sea;l 21.46 15.95 57.6 26.91 17.22 45.87 1.35 sea;l 21.46 15.95 57.6 28.04 15.32 46.41 1.35 sea;l 21.46 15.95 57.6 28.96 13.45 47.29 1.35 sea;l 21.46 15.95 57.6 29.66 11.66 48.48 1.35 sea;l 21.46 15.95 57.6 30.11 9.99 49.95 1.35 sea;l 21.46 15.95 57.6 30.29 8.5 51.65 1.35 sea;l 21.46 15.95 57.6 30.21 7.24 53.53 1.35 sea;l 21.46 15.95 57.6 29.86 6.25 55.53 1.35 sea;l 21.46 15.95 57.6 29.26 5.55 57.6 1.35 sea;l 21.46 15.95 57.6 28.42 5.17 59.67 1.35 sea;l 21.46 15.95 57.6 27.37 5.11 61.67 1.35 sea;l 21.46 15.95 57.6 26.13 5.38 63.55 1.35 sea;l 21.46 15.95 57.6 24.76 5.98 65.25 1.35 sea;l 21.46 15.95 57.6 23.29 6.87 66.72 1.35 sea;l 21.46 15.95 57.6 21.76 8.05 67.91 1.35 sea;l 21.46 15.95 57.6 20.22 9.46 68.79 1.35 sea;l 21.46 15.95 57.6 18.72 11.07 69.33 1.35 sea;l 22.2 16.5 58 18.04 13.38 69.91 1.35 sea;l 22.2 16.5 58 16.75 15.23 69.73 1.35 sea;l 22.2 16.5 58 15.62 17.13 69.19 1.35 sea;l 22.2 16.5 58 14.7 19 68.31 1.35 sea;l 22.2 16.5 58 14 20.79 67.12 1.35 sea;l 22.2 16.5 58 13.55 22.46 65.65 1.35 sea;l 22.2 16.5 58 13.37 23.95 63.95 1.35 sea;l 22.2 16.5 58 13.45 25.21 62.07 1.35 sea;l 22.2 16.5 58 13.8 26.2 60.07 1.35 sea;l 22.2 16.5 58 14.4 26.9 58 1.35 sea;l 22.2 16.5 58 15.24 27.28 55.93 1.35 sea;l 22.2 16.5 58 16.29 27.34 53.93 1.35 sea;l 22.2 16.5 58 17.53 27.07 52.05 1.35 sea;l 22.2 16.5 58 18.9 26.47 50.35 1.35 sea;l 22.2 16.5 58 20.37 25.58 48.88 1.35 sea;l 22.2 16.5 58 21.9 24.4 47.69 1.35 sea;l 22.2 16.5 58 23.44 22.99 46.81 1.35 sea;l 22.2 16.5 58 24.94 21.38 46.27 1.35 sea;l 22.2 16.5 58 26.36 19.62 46.09 1.35 sea;l 22.2 16.5 58 27.65 17.77 46.27 1.35 sea;l 22.2 16.5 58 28.78 15.87 46.81 1.35 sea;l 22.2 16.5 58 29.7 14 47.69 1.35 sea;l 22.2 16.5 58 30.4 12.21 48.88 1.35 sea;l 22.2 16.5 58 30.85 10.54 50.35 1.35 sea;l 22.2 16.5 58 31.03 9.05 52.05 1.35 sea;l 22.2 16.5 58 30.95 7.79 53.93 1.35 sea;l 22.2 16.5 58 30.6 6.8 55.93 1.35 sea;l 22.2 16.5 58 30 6.1 58 1.35 sea;l 22.2 16.5 58 29.16 5.72 60.07 1.35 sea;l 22.2 16.5 58 28.11 5.66 62.07 1.35 sea;l 22.2 16.5 58 26.87 5.93 63.95 1.35 sea;l 22.2 16.5 58 25.5 6.53 65.65 1.35 sea;l 22.2 16.5 58 24.03 7.42 67.12 1.35 sea;l 22.2 16.5 58 22.5 8.6 68.31 1.35 sea;l 22.2 16.5 58 20.96 10.01 69.19 1.35 sea;l 22.2 16.5 58 19.46 11.62 69.73 1.35 sea;l 22.94 17.05 58.4 18.78 13.93 70.31 1.35 gold;l 22.94 17.05 58.4 17.49 15.78 70.13 1.35 gold;l 22.94 17.05 58.4 16.36 17.68 69.59 1.35 gold;l 22.94 17.05 58.4 15.44 19.55 68.71 1.35 gold;l 22.94 17.05 58.4 14.74 21.34 67.52 1.35 gold;l 22.94 17.05 58.4 14.29 23.01 66.05 1.35 gold;l 22.94 17.05 58.4 14.11 24.5 64.35 1.35 gold;l 22.94 17.05 58.4 14.19 25.76 62.47 1.35 gold;l 22.94 17.05 58.4 14.54 26.75 60.47 1.35 gold;l 22.94 17.05 58.4 15.14 27.45 58.4 1.35 gold;l 22.94 17.05 58.4 15.98 27.83 56.33 1.35 gold;l 22.94 17.05 58.4 17.03 27.89 54.33 1.35 gold;l 22.94 17.05 58.4 18.27 27.62 52.45 1.35 gold;l 22.94 17.05 58.4 19.64 27.02 50.75 1.35 gold;l 22.94 17.05 58.4 21.11 26.13 49.28 1.35 gold;l 22.94 17.05 58.4 22.64 24.95 48.09 1.35 gold;l 22.94 17.05 58.4 24.18 23.54 47.21 1.35 gold;l 22.94 17.05 58.4 25.68 21.93 46.67 1.35 gold;l 22.94 17.05 58.4 27.1 20.17 46.49 1.35 gold;l 22.94 17.05 58.4 28.39 18.32 46.67 1.35 gold;l 22.94 17.05 58.4 29.52 16.42 47.21 1.35 gold;l 22.94 17.05 58.4 30.44 14.55 48.09 1.35 gold;l 22.94 17.05 58.4 31.14 12.76 49.28 1.35 gold;l 22.94 17.05 58.4 31.59 11.09 50.75 1.35 gold;l 22.94 17.05 58.4 31.77 9.6 52.45 1.35 gold;l 22.94 17.05 58.4 31.69 8.34 54.33 1.35 gold;l 22.94 17.05 58.4 31.34 7.35 56.33 1.35 gold;l 22.94 17.05 58.4 30.74 6.65 58.4 1.35 gold;l 22.94 17.05 58.4 29.9 6.27 60.47 1.35 gold;l 22.94 17.05 58.4 28.85 6.21 62.47 1.35 gold;l 22.94 17.05 58.4 27.61 6.48 64.35 1.35 gold;l 22.94 17.05 58.4 26.24 7.08 66.05 1.35 gold;l 22.94 17.05 58.4 24.77 7.97 67.52 1.35 gold;l 22.94 17.05 58.4 23.24 9.15 68.71 1.35 gold;l 22.94 17.05 58.4 21.7 10.56 69.59 1.35 gold;l 22.94 17.05 58.4 20.2 12.17 70.13 1.35 gold;l 23.68 17.6 58.8 19.52 14.48 70.71 1.35 sea;l 23.68 17.6 58.8 18.23 16.33 70.53 1.35 sea;l 23.68 17.6 58.8 17.1 18.23 69.99 1.35 sea;l 23.68 17.6 58.8 16.18 20.1 69.11 1.35 sea;l 23.68 17.6 58.8 15.48 21.89 67.92 1.35 sea;l 23.68 17.6 58.8 15.03 23.56 66.45 1.35 sea;l 23.68 17.6 58.8 14.85 25.05 64.75 1.35 sea;l 23.68 17.6 58.8 14.93 26.31 62.87 1.35 sea;l 23.68 17.6 58.8 15.28 27.3 60.87 1.35 sea;l 23.68 17.6 58.8 15.88 28 58.8 1.35 sea;l 23.68 17.6 58.8 16.72 28.38 56.73 1.35 sea;l 23.68 17.6 58.8 17.77 28.44 54.73 1.35 sea;l 23.68 17.6 58.8 19.01 28.17 52.85 1.35 sea;l 23.68 17.6 58.8 20.38 27.57 51.15 1.35 sea;l 23.68 17.6 58.8 21.85 26.68 49.68 1.35 sea;l 23.68 17.6 58.8 23.38 25.5 48.49 1.35 sea;l 23.68 17.6 58.8 24.92 24.09 47.61 1.35 sea;l 23.68 17.6 58.8 26.42 22.48 47.07 1.35 sea;l 23.68 17.6 58.8 27.84 20.72 46.89 1.35 sea;l 23.68 17.6 58.8 29.13 18.87 47.07 1.35 sea;l 23.68 17.6 58.8 30.26 16.97 47.61 1.35 sea;l 23.68 17.6 58.8 31.18 15.1 48.49 1.35 sea;l 23.68 17.6 58.8 31.88 13.31 49.68 1.35 sea;l 23.68 17.6 58.8 32.33 11.64 51.15 1.35 sea;l 23.68 17.6 58.8 32.51 10.15 52.85 1.35 sea;l 23.68 17.6 58.8 32.43 8.89 54.73 1.35 sea;l 23.68 17.6 58.8 32.08 7.9 56.73 1.35 sea;l 23.68 17.6 58.8 31.48 7.2 58.8 1.35 sea;l 23.68 17.6 58.8 30.64 6.82 60.87 1.35 sea;l 23.68 17.6 58.8 29.59 6.76 62.87 1.35 sea;l 23.68 17.6 58.8 28.35 7.03 64.75 1.35 sea;l 23.68 17.6 58.8 26.98 7.63 66.45 1.35 sea;l 23.68 17.6 58.8 25.51 8.52 67.92 1.35 sea;l 23.68 17.6 58.8 23.98 9.7 69.11 1.35 sea;l 23.68 17.6 58.8 22.44 11.11 69.99 1.35 sea;l 23.68 17.6 58.8 20.94 12.72 70.53 1.35 sea;l 24.42 18.15 59.2 20.26 15.03 71.11 1.35 sea;l 24.42 18.15 59.2 18.97 16.88 70.93 1.35 sea;l 24.42 18.15 59.2 17.84 18.78 70.39 1.35 sea;l 24.42 18.15 59.2 16.92 20.65 69.51 1.35 sea;l 24.42 18.15 59.2 16.22 22.44 68.32 1.35 sea;l 24.42 18.15 59.2 15.77 24.11 66.85 1.35 sea;l 24.42 18.15 59.2 15.59 25.6 65.15 1.35 sea;l 24.42 18.15 59.2 15.67 26.86 63.27 1.35 sea;l 24.42 18.15 59.2 16.02 27.85 61.27 1.35 sea;l 24.42 18.15 59.2 16.62 28.55 59.2 1.35 sea;l 24.42 18.15 59.2 17.46 28.93 57.13 1.35 sea;l 24.42 18.15 59.2 18.51 28.99 55.13 1.35 sea;l 24.42 18.15 59.2 19.75 28.72 53.25 1.35 sea;l 24.42 18.15 59.2 21.12 28.12 51.55 1.35 sea;l 24.42 18.15 59.2 22.59 27.23 50.08 1.35 sea;l 24.42 18.15 59.2 24.12 26.05 48.89 1.35 sea;l 24.42 18.15 59.2 25.66 24.64 48.01 1.35 sea;l 24.42 18.15 59.2 27.16 23.03 47.47 1.35 sea;l 24.42 18.15 59.2 28.58 21.27 47.29 1.35 sea;l 24.42 18.15 59.2 29.87 19.42 47.47 1.35 sea;l 24.42 18.15 59.2 31 17.52 48.01 1.35 sea;l 24.42 18.15 59.2 31.92 15.65 48.89 1.35 sea;l 24.42 18.15 59.2 32.62 13.86 50.08 1.35 sea;l 24.42 18.15 59.2 33.07 12.19 51.55 1.35 sea;l 24.42 18.15 59.2 33.25 10.7 53.25 1.35 sea;l 24.42 18.15 59.2 33.17 9.44 55.13 1.35 sea;l 24.42 18.15 59.2 32.82 8.45 57.13 1.35 sea;l 24.42 18.15 59.2 32.22 7.75 59.2 1.35 sea;l 24.42 18.15 59.2 31.38 7.37 61.27 1.35 sea;l 24.42 18.15 59.2 30.33 7.31 63.27 1.35 sea;l 24.42 18.15 59.2 29.09 7.58 65.15 1.35 sea;l 24.42 18.15 59.2 27.72 8.18 66.85 1.35 sea;l 24.42 18.15 59.2 26.25 9.07 68.32 1.35 sea;l 24.42 18.15 59.2 24.72 10.25 69.51 1.35 sea;l 24.42 18.15 59.2 23.18 11.66 70.39 1.35 sea;l 24.42 18.15 59.2 21.68 13.27 70.93 1.35 sea;l 25.16 18.7 59.6 21 15.58 71.51 1.35 sea;l 25.16 18.7 59.6 19.71 17.43 71.33 1.35 sea;l 25.16 18.7 59.6 18.58 19.33 70.79 1.35 sea;l 25.16 18.7 59.6 17.66 21.2 69.91 1.35 sea;l 25.16 18.7 59.6 16.96 22.99 68.72 1.35 sea;l 25.16 18.7 59.6 16.51 24.66 67.25 1.35 sea;l 25.16 18.7 59.6 16.33 26.15 65.55 1.35 sea;l 25.16 18.7 59.6 16.41 27.41 63.67 1.35 sea;l 25.16 18.7 59.6 16.76 28.4 61.67 1.35 sea;l 25.16 18.7 59.6 17.36 29.1 59.6 1.35 sea;l 25.16 18.7 59.6 18.2 29.48 57.53 1.35 sea;l 25.16 18.7 59.6 19.25 29.54 55.53 1.35 sea;l 25.16 18.7 59.6 20.49 29.27 53.65 1.35 sea;l 25.16 18.7 59.6 21.86 28.67 51.95 1.35 sea;l 25.16 18.7 59.6 23.33 27.78 50.48 1.35 sea;l 25.16 18.7 59.6 24.86 26.6 49.29 1.35 sea;l 25.16 18.7 59.6 26.4 25.19 48.41 1.35 sea;l 25.16 18.7 59.6 27.9 23.58 47.87 1.35 sea;l 25.16 18.7 59.6 29.32 21.82 47.69 1.35 sea;l 25.16 18.7 59.6 30.61 19.97 47.87 1.35 sea;l 25.16 18.7 59.6 31.74 18.07 48.41 1.35 sea;l 25.16 18.7 59.6 32.66 16.2 49.29 1.35 sea;l 25.16 18.7 59.6 33.36 14.41 50.48 1.35 sea;l 25.16 18.7 59.6 33.81 12.74 51.95 1.35 sea;l 25.16 18.7 59.6 33.99 11.25 53.65 1.35 sea;l 25.16 18.7 59.6 33.91 9.99 55.53 1.35 sea;l 25.16 18.7 59.6 33.56 9 57.53 1.35 sea;l 25.16 18.7 59.6 32.96 8.3 59.6 1.35 sea;l 25.16 18.7 59.6 32.12 7.92 61.67 1.35 sea;l 25.16 18.7 59.6 31.07 7.86 63.67 1.35 sea;l 25.16 18.7 59.6 29.83 8.13 65.55 1.35 sea;l 25.16 18.7 59.6 28.46 8.73 67.25 1.35 sea;l 25.16 18.7 59.6 26.99 9.62 68.72 1.35 sea;l 25.16 18.7 59.6 25.46 10.8 69.91 1.35 sea;l 25.16 18.7 59.6 23.92 12.21 70.79 1.35 sea;l 25.16 18.7 59.6 22.42 13.82 71.33 1.35 sea;l 25.9 19.25 60 22.38 16.61 70.08 1.1 deep;l 26.64 19.8 60.4 23.76 17.64 68.64 1 sky;l 25.9 19.25 60 21.39 18.02 69.95 1.1 deep;l 26.64 19.8 60.4 22.95 18.79 68.54 1 sky;l 25.9 19.25 60 20.51 19.46 69.58 1.1 deep;l 26.64 19.8 60.4 22.23 19.97 68.24 1 sky;l 25.9 19.25 60 19.77 20.89 68.98 1.1 deep;l 26.64 19.8 60.4 21.62 21.14 67.75 1 sky;l 25.9 19.25 60 19.17 22.29 68.15 1.1 deep;l 26.64 19.8 60.4 21.14 22.28 67.07 1 sky;l 25.9 19.25 60 18.74 23.61 67.12 1.1 deep;l 26.64 19.8 60.4 20.79 23.36 66.23 1 sky;l 25.9 19.25 60 18.49 24.82 65.92 1.1 deep;l 26.64 19.8 60.4 20.58 24.36 65.25 1 sky;l 25.9 19.25 60 18.42 25.89 64.57 1.1 deep;l 26.64 19.8 60.4 20.52 25.23 64.14 1 sky;l 25.9 19.25 60 18.54 26.8 63.11 1.1 deep;l 26.64 19.8 60.4 20.61 25.98 62.95 1 sky;l 25.9 19.25 60 18.83 27.53 61.58 1.1 deep;l 26.64 19.8 60.4 20.86 26.57 61.69 1 sky;l 25.9 19.25 60 19.3 28.05 60 1.1 deep;l 26.64 19.8 60.4 21.24 27 60.4 1 sky;l 25.9 19.25 60 19.93 28.35 58.42 1.1 deep;l 26.64 19.8 60.4 21.76 27.25 59.11 1 sky;l 25.9 19.25 60 20.71 28.44 56.89 1.1 deep;l 26.64 19.8 60.4 22.39 27.32 57.85 1 sky;l 25.9 19.25 60 21.62 28.29 55.43 1.1 deep;l 26.64 19.8 60.4 23.14 27.2 56.66 1 sky;l 25.9 19.25 60 22.63 27.92 54.08 1.1 deep;l 26.64 19.8 60.4 23.96 26.89 55.55 1 sky;l 25.9 19.25 60 23.72 27.34 52.88 1.1 deep;l 26.64 19.8 60.4 24.86 26.42 54.57 1 sky;l 25.9 19.25 60 24.87 26.56 51.85 1.1 deep;l 26.64 19.8 60.4 25.8 25.78 53.73 1 sky;l 25.9 19.25 60 26.04 25.6 51.02 1.1 deep;l 26.64 19.8 60.4 26.75 24.99 53.05 1 sky;l 25.9 19.25 60 27.21 24.48 50.42 1.1 deep;l 26.64 19.8 60.4 27.71 24.08 52.56 1 sky;l 25.9 19.25 60 28.34 23.23 50.05 1.1 deep;l 26.64 19.8 60.4 28.64 23.06 52.26 1 sky;l 25.9 19.25 60 29.42 21.89 49.92 1.1 deep;l 26.64 19.8 60.4 29.52 21.96 52.16 1 sky;l 25.9 19.25 60 30.41 20.48 50.05 1.1 deep;l 26.64 19.8 60.4 30.33 20.81 52.26 1 sky;l 25.9 19.25 60 31.29 19.04 50.42 1.1 deep;l 26.64 19.8 60.4 31.05 19.63 52.56 1 sky;l 25.9 19.25 60 32.03 17.61 51.02 1.1 deep;l 26.64 19.8 60.4 31.66 18.46 53.05 1 sky;l 25.9 19.25 60 32.63 16.21 51.85 1.1 deep;l 26.64 19.8 60.4 32.14 17.32 53.73 1 sky;l 25.9 19.25 60 33.06 14.89 52.88 1.1 deep;l 26.64 19.8 60.4 32.49 16.24 54.57 1 sky;l 25.9 19.25 60 33.31 13.68 54.08 1.1 deep;l 26.64 19.8 60.4 32.7 15.24 55.55 1 sky;l 25.9 19.25 60 33.38 12.61 55.43 1.1 deep;l 26.64 19.8 60.4 32.76 14.37 56.66 1 sky;l 25.9 19.25 60 33.26 11.7 56.89 1.1 deep;l 26.64 19.8 60.4 32.67 13.62 57.85 1 sky;l 25.9 19.25 60 32.97 10.97 58.42 1.1 deep;l 26.64 19.8 60.4 32.42 13.03 59.11 1 sky;l 25.9 19.25 60 32.5 10.45 60 1.1 deep;l 26.64 19.8 60.4 32.04 12.6 60.4 1 sky;l 25.9 19.25 60 31.87 10.15 61.58 1.1 deep;l 26.64 19.8 60.4 31.52 12.35 61.69 1 sky;l 25.9 19.25 60 31.09 10.06 63.11 1.1 deep;l 26.64 19.8 60.4 30.89 12.28 62.95 1 sky;l 25.9 19.25 60 30.18 10.21 64.57 1.1 deep;l 26.64 19.8 60.4 30.14 12.4 64.14 1 sky;l 25.9 19.25 60 29.17 10.58 65.92 1.1 deep;l 26.64 19.8 60.4 29.32 12.71 65.25 1 sky;l 25.9 19.25 60 28.08 11.16 67.12 1.1 deep;l 26.64 19.8 60.4 28.42 13.18 66.23 1 sky;l 25.9 19.25 60 26.93 11.94 68.15 1.1 deep;l 26.64 19.8 60.4 27.48 13.82 67.07 1 sky;l 25.9 19.25 60 25.76 12.9 68.98 1.1 deep;l 26.64 19.8 60.4 26.53 14.61 67.75 1 sky;l 25.9 19.25 60 24.59 14.02 69.58 1.1 deep;l 26.64 19.8 60.4 25.57 15.52 68.24 1 sky;l 25.9 19.25 60 23.46 15.27 69.95 1.1 deep;l 26.64 19.8 60.4 24.64 16.54 68.54 1 sky;e 24.3 21.79 64.46 2 2 2 iv;e -2.13 -9.98 48.55 1.5 1.5 1.5 iv;e -7.64 -5.7 52.76 1.5 1.5 1.5 iv;e -10.21 0.79 48.55 1.5 1.5 1.5 iv;e 2.31 -6.68 50.95 1.5 1.5 1.5 iv;e -3.2 -2.4 55.16 1.5 1.5 1.5 iv;e -5.77 4.09 50.95 1.5 1.5 1.5 iv;e 6.75 -3.38 53.35 1.5 1.5 1.5 iv;e 1.24 0.9 57.56 1.5 1.5 1.5 iv;e -1.33 7.39 53.35 1.5 1.5 1.5 iv;e 11.19 -0.08 55.75 1.5 1.5 1.5 iv;e 5.68 4.2 59.96 1.5 1.5 1.5 iv;e 3.11 10.69 55.75 1.5 1.5 1.5 iv;e 15.63 3.22 58.15 1.5 1.5 1.5 iv;e 10.12 7.5 62.36 1.5 1.5 1.5 iv;e 7.55 13.99 58.15 1.5 1.5 1.5 iv;e 0 12 31 16 12 11 slate;e 0 19 23 16 9 4 foam;k 12 24 37 3.6 3.6 3.8 foam;k 12 27 37 2 2.4 2.8 ink;e 0 27 30 13 2 7 ink;e 0 28 26 8 1.5 1.7 berry;e -8 18 38.4 1.2 1.2 1.2 iv;e -4 18 39.6 1.2 1.2 1.2 iv;e 0 18 40 1.2 1.2 1.2 iv;e 4 18 39.6 1.2 1.2 1.2 iv;e 8 18 38.4 1.2 1.2 1.2 iv;l -11 13 30 -21 5 26 2.7 steel;l 11 13 30 21 5 26 2.7 steel","type":["W","S"],"voxelBounds":{"radius":48,"height":82}},
  {"id":255,"key":248,"style":"spiral","recipe":"r 0 0 19 16 3 x ink;r 0 0 19 13 1.3 x sun;l 0 0 19 0 0 32 0.85 steel;l 0 0 19 0 4.97 31.01 0.85 steel;e 0 3.97 34.5 3 3 3 iv;e 0 5.06 34.18 3 3 3 iv;e 0 6.12 33.78 3 3 3 iv;e 0 7.16 33.31 3 3 3 iv;e 0 8.15 32.77 3 3 3 iv;l 0 0 19 0 9.19 28.19 0.85 steel;l 0 0 19 0 12.01 23.97 0.85 steel;e 0 13.77 27.15 3 3 3 iv;e 0 14.31 26.16 3 3 3 iv;e 0 14.78 25.12 3 3 3 iv;e 0 15.18 24.06 3 3 3 iv;e 0 15.5 22.97 3 3 3 iv;l 0 0 19 0 13 19 0.85 steel;l 0 0 19 0 12.01 14.03 0.85 steel;e 0 15.5 15.03 3 3 3 iv;e 0 15.18 13.94 3 3 3 iv;e 0 14.78 12.88 3 3 3 iv;e 0 14.31 11.84 3 3 3 iv;e 0 13.77 10.85 3 3 3 iv;l 0 0 19 0 9.19 9.81 0.85 steel;l 0 0 19 0 4.97 6.99 0.85 steel;e 0 8.15 5.23 3 3 3 iv;e 0 7.16 4.69 3 3 3 iv;e 0 6.12 4.22 3 3 3 iv;e 0 5.06 3.82 3 3 3 iv;e 0 3.97 3.5 3 3 3 iv;l 0 0 19 0 0 6 0.85 steel;l 0 0 19 0 -4.97 6.99 0.85 steel;e 0 -3.97 3.5 3 3 3 iv;e 0 -5.06 3.82 3 3 3 iv;e 0 -6.12 4.22 3 3 3 iv;e 0 -7.16 4.69 3 3 3 iv;e 0 -8.15 5.23 3 3 3 iv;l 0 0 19 0 -9.19 9.81 0.85 steel;l 0 0 19 0 -12.01 14.03 0.85 steel;e 0 -13.77 10.85 3 3 3 iv;e 0 -14.31 11.84 3 3 3 iv;e 0 -14.78 12.88 3 3 3 iv;e 0 -15.18 13.94 3 3 3 iv;e 0 -15.5 15.03 3 3 3 iv;l 0 0 19 0 -13 19 0.85 steel;l 0 0 19 0 -12.01 23.97 0.85 steel;e 0 -15.5 22.97 3 3 3 iv;e 0 -15.18 24.06 3 3 3 iv;e 0 -14.78 25.12 3 3 3 iv;e 0 -14.31 26.16 3 3 3 iv;e 0 -13.77 27.15 3 3 3 iv;l 0 0 19 0 -9.19 28.19 0.85 steel;l 0 0 19 0 -4.97 31.01 0.85 steel;e 0 -8.15 32.77 3 3 3 iv;e 0 -7.16 33.31 3 3 3 iv;e 0 -6.12 33.78 3 3 3 iv;e 0 -5.06 34.18 3 3 3 iv;e 0 -3.97 34.5 3 3 3 iv;l -4 0 19 -4 0 39 1.5 berry;l -6 0 19 -6 -7 13 1.6 gold;l -4 -7 13 -10 -7 13 1.7 deep;l -4 0 46 -8 -7 17 2.7 steel;e -8 -7 16 4 4 3 deep;l 4 0 19 4 0 39 1.5 berry;l 6 0 19 6 7 25 1.6 gold;l 4 7 25 10 7 25 1.7 deep;l 4 0 46 8 7 29 2.7 steel;e 8 7 28 4 4 3 deep;e 0 0 39 7 9 3 berry;l -6 0 19 6 0 19 2.6 sun;k 6 -2 46 4 6 6 slate;e 0 -1 54 8 7 10 steel;e 0 3 54 6 5 9 iv;l -6 0 58 -23 4 51 2.5 steel;e -23 4 51 2.6 2.6 2.6 deep;l -4 0 69 -8 -3 73 2 ash;l 6 0 58 23 4 65 2.5 steel;e 23 4 65 2.6 2.6 2.6 deep;l 4 0 69 8 -3 73 2 ash;e 0 2 65 11 9 10 iv;k 10 1 69 3.6 3 4 iv;k 10 3 69 2.4 1.5 2.4 pink;k 5 8 66 4.5 3 4.8 deep;k 5 11 66 2.7 1.6 2.8 gold;k 5 12 66 1.5 1 1.7 ink;k 4.5 13 67 1 1 1 iv;e 0 10 62 5 4 4 iv;e 0 14 63 2 1.2 1.6 deep","type":["N"],"voxelBounds":{"radius":48,"height":82}},
  {"id":256,"key":299,"style":"spiral","recipe":"e 0 0 32 7 6 9 pink;e 0 0 45 11 9 10 iv;f 0 45 4 wink;k 8 -2 51 4 5 5 pink;a 4 0 30 17 1 44 2.4 iv;l -3 0 31 -5 0 19 2.6 iv;t 0 0 26 9 13 5 1 ice;l 0 -5 35 0 -12 52 2 gold;r -15 -12 50 15 2 y gold;r 15 -12 50 15 2 y gold;b 0 0 7 25 21 7 5 pink;b 0 0 12 25 21 2 2 gold;b 0 -19 29 25 3 19 5 plum;e 0 -16 32 21 2 15 lil;e -20 -14 45.2 2.3 1.6 2.3 pink;e -23.04 -14 42.99 2.3 1.6 2.3 pink;e -21.88 -14 39.41 2.3 1.6 2.3 pink;e -18.12 -14 39.41 2.3 1.6 2.3 pink;e -16.96 -14 42.99 2.3 1.6 2.3 pink;e -20 -12.7 42 1.9 1.9 1.9 sun;e 20 -14 45.2 2.3 1.6 2.3 pink;e 16.96 -14 42.99 2.3 1.6 2.3 pink;e 18.12 -14 39.41 2.3 1.6 2.3 pink;e 21.88 -14 39.41 2.3 1.6 2.3 pink;e 23.04 -14 42.99 2.3 1.6 2.3 pink;e 20 -12.7 42 1.9 1.9 1.9 sun;k 19 15 3 4 4 3 gold;r 0 0 15 13 2 z gold;v 0 21 8 5 3 5 ice;l -15 14 17 15 14 17 4 gold;e -13 12 21 1 1 1.6 wood;l -13 16 20 -13 22 15 0.95 steel;e -10.4 13 21 1 1 1.6 wood;l -10.4 16 20 -10.4 22 15 0.95 steel;e -7.8 14 21 1 1 1.6 wood;l -7.8 16 20 -7.8 22 15 0.95 steel;e -5.2 12 21 1 1 1.6 wood;l -5.2 16 20 -5.2 22 15 0.95 steel;e -2.6 13 21 1 1 1.6 wood;l -2.6 16 20 -2.6 22 15 0.95 steel;e 0 14 21 1 1 1.6 wood;l 0 16 20 0 22 15 0.95 steel;e 2.6 15 21 1 1 1.6 wood;l 2.6 16 20 2.6 22 15 0.95 steel;e 5.2 16 21 1 1 1.6 wood;l 5.2 16 20 5.2 22 15 0.95 steel;e 7.8 14 21 1 1 1.6 wood;l 7.8 16 20 7.8 22 15 0.95 steel;e 10.4 15 21 1 1 1.6 wood;l 10.4 16 20 10.4 22 15 0.95 steel;e 13 16 21 1 1 1.6 wood;l 13 16 20 13 22 15 0.95 steel;k 16 14 17 2 5 5 tea;l 3 0 32 16 0 27 2.5 iv;l 16 0 27 19 0 34 2 pink;k 17 0 45 3 3 3 pink;e 0 -20 48 21 4 12 plum;e 0 -16 48 18 2 10 lil;v 0 -14 58 5 2 7 ice;e -19 -13 52.84 2.76 1.92 2.76 pink;e -22.65 -13 50.19 2.76 1.92 2.76 pink;e -21.26 -13 45.89 2.76 1.92 2.76 pink;e -16.74 -13 45.89 2.76 1.92 2.76 pink;e -15.35 -13 50.19 2.76 1.92 2.76 pink;e -19 -11.44 49 2.28 2.28 2.28 sun;e 19 -13 52.84 2.76 1.92 2.76 pink;e 15.35 -13 50.19 2.76 1.92 2.76 pink;e 16.74 -13 45.89 2.76 1.92 2.76 pink;e 21.26 -13 45.89 2.76 1.92 2.76 pink;e 22.65 -13 50.19 2.76 1.92 2.76 pink;e 19 -11.44 49 2.28 2.28 2.28 sun","type":["M","Y"],"voxelBounds":{"radius":48,"height":82}},
  {"id":257,"key":216,"style":"spiral","recipe":"k 16 -13 3 4 4 3 deep;k 16 13 3 4 4 3 deep;b 0 0 30 23 18 26 4 ice;b 0 0 56 23 18 2 2 sea;b 0 17 49 22 2 5 2 iv;b -13 19 49 6 1 3 1 steel;l -17 20 50 -9 20 50 1 deep;e 14 20 49 3 2 3 sea;e 13 22 50 1 1 1 gold;e 0 18 26 18 4 18 deep;r 0 22 26 16 2.6 y steel;e 0 22 26 14 3 14 sky;e -9.8 24 21.46 3.5 2 2.6 foam;e -7.17 24 18.42 3.5 2 2.6 iv;e -3.46 24 16.51 3.5 2 2.6 foam;e 0.77 24 16.02 3.5 2 2.6 iv;e 4.88 24 17.04 3.5 2 2.6 foam;e 8.26 24 19.4 3.5 2 2.6 iv;e 10.4 24 22.75 3.5 2 2.6 foam;b 0 24 28 10 3 6 2 tan;f 0 28 4 grin;b 16 22 26 2 2 5 2 iv;l -14 -17 49 -16 -22 46 1.7 slate;l -16 -22 46 -15 -22 13 1.7 slate;l -15 -22 13 0 -22 6 1.7 slate;l 0 -22 6 12 -22 13 1.7 slate;l 12 -22 13 12 -17 22 1.7 slate;l -14 -18 26 4 -18 26 1 steel;l -14 -18 30 4 -18 30 1 steel;l -14 -18 34 4 -18 34 1 steel;l -14 -18 38 4 -18 38 1 steel","type":["W","E"],"voxelBounds":{"radius":48,"height":82}},
  {"id":258,"key":254,"style":"echo","recipe":"e 0 0 18 7 6 9 pink;e 0 0 31 11 9 10 iv;f 0 31 4 wink;k 8 -2 37 4 5 5 pink;a 4 0 16 13 1 21 2.4 iv;l -3 0 15 -5 0 2 3 iv;l 3 0 15 23 0 33 3 iv;t 0 0 12 7 12 6 0.7 lil;l -13 1 21 -19 2 32 1.4 gold;e 7 5 42.2 2.3 1.6 2.3 pink;e 3.96 5 39.99 2.3 1.6 2.3 pink;e 5.12 5 36.41 2.3 1.6 2.3 pink;e 8.88 5 36.41 2.3 1.6 2.3 pink;e 10.04 5 39.99 2.3 1.6 2.3 pink;e 7 6.3 39 1.9 1.9 1.9 sun;r -22 2 26 10 2 y red;l -23 2 26 -16 2 46 2 red;l -16 2 46 -20 2 54 2 red;l -20 2 54 -26 2 46 2 red;l -26 2 46 -18 2 9 2 red;l -18 2 9 -25 2 6 2 red;e 24 1 43 4 4 4 plum;l 27 1 43 27 1 56 1.5 plum;l 23 0 33 29 0 43 2.6 pink;l -23 -8 19 -2 -9 12 1.3 gold;l -2 -9 12 17 -8 15 1.3 gold;l 17 -8 15 34 -6 22 1.3 gold;l -23 -8 24 -2 -9 17 1.3 gold;l -2 -9 17 17 -8 20 1.3 gold;l 17 -8 20 34 -6 27 1.3 gold;l -23 -8 29 -2 -9 22 1.3 gold;l -2 -9 22 17 -8 25 1.3 gold;l 17 -8 25 34 -6 32 1.3 gold;e 12 -7 19 4 4 4 plum;l 15 -7 19 15 -7 33 1.6 plum;l 15 -7 33 24 -6 37 2 plum","type":["K","Y"],"voxelBounds":{"radius":48,"height":82}},
  {"id":259,"key":290,"style":"swell","recipe":"k 5 0 17 11 13 14 lime;e 6 0 17 11 14 14 red;f 0 17 5 wink;l 0 0 27 3 0 36 2 wood;e 8 0 35 7 4 3 moss;e 15 6 22 5 7 6 iv;e 18 6 22 5 7 6 void;b 0 0 3 24 17 3 2 gold;b 0 -15 21 23 2 17 4 glass;k 21 0 20 2 15 17 glass;a 20 12 4 20 12 36 2 gold;a 20 12 36 0 12 44 2 gold;e 0 12 45.84 2.76 1.92 2.76 pink;e -3.65 12 43.19 2.76 1.92 2.76 pink;e -2.26 12 38.89 2.76 1.92 2.76 pink;e 2.26 12 38.89 2.76 1.92 2.76 pink;e 3.65 12 43.19 2.76 1.92 2.76 pink;e 0 13.56 42 2.28 2.28 2.28 sun;l 1 0 31 -13 0 44 2 wood;e -13 0 42 10 3 5 moss;e 10 0 35 11 4 5 lime;e 13 0 24 8 9 7 iv;e 17 0 25 9 9 8 void;e 13 8 5 3 3 3 red;a 0 -11 55 27 -11 34 2 gold;a 26 -11 34 26 0 5 2 gold;e -24 4 18.48 3.22 2.24 3.22 red;e -28.26 4 15.38 3.22 2.24 3.22 red;e -26.63 4 10.38 3.22 2.24 3.22 red;e -21.37 4 10.38 3.22 2.24 3.22 red;e -19.74 4 15.38 3.22 2.24 3.22 red;e -24 5.82 14 2.66 2.66 2.66 sun;e -17 -4 43.2 2.3 1.6 2.3 pink;e -20.04 -4 40.99 2.3 1.6 2.3 pink;e -18.88 -4 37.41 2.3 1.6 2.3 pink;e -15.12 -4 37.41 2.3 1.6 2.3 pink;e -13.96 -4 40.99 2.3 1.6 2.3 pink;e -17 -2.7 40 1.9 1.9 1.9 sun;e 24 4 18.48 3.22 2.24 3.22 red;e 19.74 4 15.38 3.22 2.24 3.22 red;e 21.37 4 10.38 3.22 2.24 3.22 red;e 26.63 4 10.38 3.22 2.24 3.22 red;e 28.26 4 15.38 3.22 2.24 3.22 red;e 24 5.82 14 2.66 2.66 2.66 sun;e 17 -4 43.2 2.3 1.6 2.3 pink;e 13.96 -4 40.99 2.3 1.6 2.3 pink;e 15.12 -4 37.41 2.3 1.6 2.3 pink;e 18.88 -4 37.41 2.3 1.6 2.3 pink;e 20.04 -4 40.99 2.3 1.6 2.3 pink;e 17 -2.7 40 1.9 1.9 1.9 sun;v 0 -11 54 6 4 8 red","type":["P","Y"],"voxelBounds":{"radius":48,"height":82}},
  {"id":260,"key":278,"style":"bolt","recipe":"a 6 -7.5 8 14 -9 10 1.6 moss;a 14 -9 10 17 -10 2 1.6 moss;a 6 -2.5 8 14 -1 10 1.6 moss;a 14 -1 10 17 0 2 1.6 moss;a 3 -5 19 5 -22 8 4 moss;l 0 -8 8 0 0 28 6 lime;e 0 5 30 11 9 10 lime;f 0 30 4 stern;a 5 0 37 10 0 45 1.4 wood;a 3 0 19 20 6 17 3 moss;l -29 9 12 29 9 21 2 wood;l 27 9 21 35 9 25 4 steel;l 35 9 25 39 9 37 4 steel;l -27 9 12 -35 9 7 4 steel;l -35 9 7 -39 9 4 4 steel;l 31 9 21 34 9 23 1.4 iv;l -28 9 11 -31 9 11 1.4 iv;l 32 9 23 35 9 25 1.4 iv;l -29.6 9 10 -32.6 9 10 1.4 iv;l 33 9 25 36 9 27 1.4 iv;l -31.2 9 9 -34.2 9 9 1.4 iv;l 34 9 27 37 9 29 1.4 iv;l -32.8 9 8 -35.8 9 8 1.4 iv;l 35 9 29 38 9 31 1.4 iv;l -34.4 9 7 -37.4 9 7 1.4 iv;l 36 9 31 39 9 33 1.4 iv;l -36 9 6 -39 9 6 1.4 iv;l 37 9 33 40 9 35 1.4 iv;l -37.6 9 5 -40.6 9 5 1.4 iv;a 0 -8 13 9 -23 7 5 lime;a 5 -2 34 11 -2 36 3 moss;l -24 9 12 -26 9 10 1 red;l -25 9 12 -27 9 10 1 gold;l -26 9 12 -28 9 10 1 red;l -27 9 12 -29 9 10 1 gold;l -28 9 12 -30 9 10 1 red;l -29 9 12 -31 9 10 1 gold;l 24 9 20 26 9 20 1 red;l 25 9 20 27 9 20 1 gold;l 26 9 20 28 9 20 1 red;l 27 9 20 29 9 20 1 gold;l 28 9 20 30 9 20 1 red;l 29 9 20 31 9 20 1 gold;l 25 10 21 28 11 10 2 red;l 28 11 10 34 8 5 2 red;a 4 -7 20 15 -13 28 4 lime","type":["B","M"],"voxelBounds":{"radius":48,"height":82}},
  {"id":261,"key":249,"style":"petal","recipe":"e 0 0 19 11 10 11 red;f 0 19 4 wow;l 0 0 26 0 0 39 2 iv;l 0 0 39 4 0 47 2 iv;r 0 0 31 4 2 z pink;a 0 0 27 12 0 36 1.5 sun;l 0 0 26 18.62 7.71 33 1.4 tea;l 18.62 7.71 33 28.64 11.86 9 1.4 tea;l 18.62 7.71 33 28.64 11.86 29 1.3 gold;l 23.77 9.85 21 30.55 7.24 15 1.1 gold;e 30.55 7.24 15 1.6 1.6 1.6 pink;l 23.77 9.85 21 26.73 16.48 15 1.1 gold;e 26.73 16.48 15 1.6 1.6 1.6 pink;e 28.64 11.86 32.84 2.76 1.92 2.76 pink;e 24.99 11.86 30.19 2.76 1.92 2.76 pink;e 26.38 11.86 25.89 2.76 1.92 2.76 pink;e 30.9 11.86 25.89 2.76 1.92 2.76 pink;e 32.29 11.86 30.19 2.76 1.92 2.76 pink;e 28.64 13.42 29 2.28 2.28 2.28 sun;e 28.64 11.86 9 2.5 2.5 2.5 sun;l 0 0 26 -18.62 7.71 33 1.4 tea;l -18.62 7.71 33 -28.64 11.86 9 1.4 tea;l -18.62 7.71 33 -28.64 11.86 29 1.3 gold;l -23.77 9.85 21 -26.73 16.48 15 1.1 gold;e -26.73 16.48 15 1.6 1.6 1.6 pink;l -23.77 9.85 21 -30.55 7.24 15 1.1 gold;e -30.55 7.24 15 1.6 1.6 1.6 pink;e -28.64 11.86 32.84 2.76 1.92 2.76 pink;e -32.29 11.86 30.19 2.76 1.92 2.76 pink;e -30.9 11.86 25.89 2.76 1.92 2.76 pink;e -26.38 11.86 25.89 2.76 1.92 2.76 pink;e -24.99 11.86 30.19 2.76 1.92 2.76 pink;e -28.64 13.42 29 2.28 2.28 2.28 sun;e -28.64 11.86 9 2.5 2.5 2.5 sun;l 0 0 26 -18.62 -7.71 33 1.4 tea;l -18.62 -7.71 33 -28.64 -11.86 12 1.4 tea;l -18.62 -7.71 33 -28.64 -11.86 29 1.3 gold;l -23.77 -9.85 22.5 -30.55 -7.24 18 1.1 gold;e -30.55 -7.24 18 1.6 1.6 1.6 pink;l -23.77 -9.85 22.5 -26.73 -16.48 18 1.1 gold;e -26.73 -16.48 18 1.6 1.6 1.6 pink;e -28.64 -11.86 32.84 2.76 1.92 2.76 pink;e -32.29 -11.86 30.19 2.76 1.92 2.76 pink;e -30.9 -11.86 25.89 2.76 1.92 2.76 pink;e -26.38 -11.86 25.89 2.76 1.92 2.76 pink;e -24.99 -11.86 30.19 2.76 1.92 2.76 pink;e -28.64 -10.3 29 2.28 2.28 2.28 sun;e -28.64 -11.86 12 2.5 2.5 2.5 sun;l 0 0 26 -7.71 -18.62 33 1.4 tea;l -7.71 -18.62 33 -11.86 -28.64 15 1.4 tea;l -7.71 -18.62 33 -11.86 -28.64 29 1.3 gold;l -9.85 -23.77 24 -16.48 -26.73 21 1.1 gold;e -16.48 -26.73 21 1.6 1.6 1.6 pink;l -9.85 -23.77 24 -7.24 -30.55 21 1.1 gold;e -7.24 -30.55 21 1.6 1.6 1.6 pink;e -11.86 -28.64 32.84 2.76 1.92 2.76 pink;e -15.52 -28.64 30.19 2.76 1.92 2.76 pink;e -14.12 -28.64 25.89 2.76 1.92 2.76 pink;e -9.61 -28.64 25.89 2.76 1.92 2.76 pink;e -8.21 -28.64 30.19 2.76 1.92 2.76 pink;e -11.86 -27.08 29 2.28 2.28 2.28 sun;e -11.86 -28.64 15 2.5 2.5 2.5 sun;l 0 0 26 7.71 -18.62 33 1.4 tea;l 7.71 -18.62 33 11.86 -28.64 9 1.4 tea;l 7.71 -18.62 33 11.86 -28.64 29 1.3 gold;l 9.85 -23.77 21 7.24 -30.55 15 1.1 gold;e 7.24 -30.55 15 1.6 1.6 1.6 pink;l 9.85 -23.77 21 16.48 -26.73 15 1.1 gold;e 16.48 -26.73 15 1.6 1.6 1.6 pink;e 11.86 -28.64 32.84 2.76 1.92 2.76 pink;e 8.21 -28.64 30.19 2.76 1.92 2.76 pink;e 9.61 -28.64 25.89 2.76 1.92 2.76 pink;e 14.12 -28.64 25.89 2.76 1.92 2.76 pink;e 15.52 -28.64 30.19 2.76 1.92 2.76 pink;e 11.86 -27.08 29 2.28 2.28 2.28 sun;e 11.86 -28.64 9 2.5 2.5 2.5 sun;l 0 0 26 18.62 -7.71 33 1.4 tea;l 18.62 -7.71 33 28.64 -11.86 12 1.4 tea;l 18.62 -7.71 33 28.64 -11.86 29 1.3 gold;l 23.77 -9.85 22.5 26.73 -16.48 18 1.1 gold;e 26.73 -16.48 18 1.6 1.6 1.6 pink;l 23.77 -9.85 22.5 30.55 -7.24 18 1.1 gold;e 30.55 -7.24 18 1.6 1.6 1.6 pink;e 28.64 -11.86 32.84 2.76 1.92 2.76 pink;e 24.99 -11.86 30.19 2.76 1.92 2.76 pink;e 26.38 -11.86 25.89 2.76 1.92 2.76 pink;e 30.9 -11.86 25.89 2.76 1.92 2.76 pink;e 32.29 -11.86 30.19 2.76 1.92 2.76 pink;e 28.64 -10.3 29 2.28 2.28 2.28 sun;e 28.64 -11.86 12 2.5 2.5 2.5 sun;l -19 -4 36 -7 -5 48 2 wood;l -7 -5 48 3 -4 45 2 wood;l 3 -4 45 17 -3 58 2 wood;l 17 -3 58 26 -4 55 2 wood;e -18 -3 41.48 3.22 2.24 3.22 pink;e -22.26 -3 38.38 3.22 2.24 3.22 pink;e -20.63 -3 33.38 3.22 2.24 3.22 pink;e -15.37 -3 33.38 3.22 2.24 3.22 pink;e -13.74 -3 38.38 3.22 2.24 3.22 pink;e -18 -1.18 37 2.66 2.66 2.66 sun;e -8 -3 52.48 3.22 2.24 3.22 pink;e -12.26 -3 49.38 3.22 2.24 3.22 pink;e -10.63 -3 44.38 3.22 2.24 3.22 pink;e -5.37 -3 44.38 3.22 2.24 3.22 pink;e -3.74 -3 49.38 3.22 2.24 3.22 pink;e -8 -1.18 48 2.66 2.66 2.66 sun;e 6 -3 51.48 3.22 2.24 3.22 pink;e 1.74 -3 48.38 3.22 2.24 3.22 pink;e 3.37 -3 43.38 3.22 2.24 3.22 pink;e 8.63 -3 43.38 3.22 2.24 3.22 pink;e 10.26 -3 48.38 3.22 2.24 3.22 pink;e 6 -1.18 47 2.66 2.66 2.66 sun;e 17 -3 61.48 3.22 2.24 3.22 pink;e 12.74 -3 58.38 3.22 2.24 3.22 pink;e 14.37 -3 53.38 3.22 2.24 3.22 pink;e 19.63 -3 53.38 3.22 2.24 3.22 pink;e 21.26 -3 58.38 3.22 2.24 3.22 pink;e 17 -1.18 57 2.66 2.66 2.66 sun;e 26 -3 59.48 3.22 2.24 3.22 pink;e 21.74 -3 56.38 3.22 2.24 3.22 pink;e 23.37 -3 51.38 3.22 2.24 3.22 pink;e 28.63 -3 51.38 3.22 2.24 3.22 pink;e 30.26 -3 56.38 3.22 2.24 3.22 pink;e 26 -1.18 55 2.66 2.66 2.66 sun;a 23 -2 34 32 -3 43 2 tea;k 32 -3 44 4 4 6 apr","type":["F","G"],"voxelBounds":{"radius":48,"height":82}},
  {"id":262,"key":283,"style":"leaf","recipe":"e 0 -3 14 16 16 14 red;e 0 11 12 11 9 10 apr;f 0 12 4 grin;k 8 -6 24 4 5 4 deep;k 15 -4 18 8 10 6 red;e 6 -2 30 5 3 5 moss;e 0 -2 36 5 3 5 moss;e -6 -2 30 5 3 5 moss;e 0 -2 24 5 3 5 moss;r 0 0 33 23 2 z lime;e 23 0 38.2 2.3 1.6 2.3 iv;e 19.96 0 35.99 2.3 1.6 2.3 iv;e 21.12 0 32.41 2.3 1.6 2.3 iv;e 24.88 0 32.41 2.3 1.6 2.3 iv;e 26.04 0 35.99 2.3 1.6 2.3 iv;e 23 1.3 35 1.9 1.9 1.9 pink;e 17.62 14.78 38.2 2.3 1.6 2.3 iv;e 14.58 14.78 35.99 2.3 1.6 2.3 iv;e 15.74 14.78 32.41 2.3 1.6 2.3 iv;e 19.5 14.78 32.41 2.3 1.6 2.3 iv;e 20.66 14.78 35.99 2.3 1.6 2.3 iv;e 17.62 16.08 35 1.9 1.9 1.9 pink;e 3.99 22.65 38.2 2.3 1.6 2.3 iv;e 0.95 22.65 35.99 2.3 1.6 2.3 iv;e 2.11 22.65 32.41 2.3 1.6 2.3 iv;e 5.87 22.65 32.41 2.3 1.6 2.3 iv;e 7.04 22.65 35.99 2.3 1.6 2.3 iv;e 3.99 23.95 35 1.9 1.9 1.9 pink;e -11.5 19.92 38.2 2.3 1.6 2.3 iv;e -14.54 19.92 35.99 2.3 1.6 2.3 iv;e -13.38 19.92 32.41 2.3 1.6 2.3 iv;e -9.62 19.92 32.41 2.3 1.6 2.3 iv;e -8.46 19.92 35.99 2.3 1.6 2.3 iv;e -11.5 21.22 35 1.9 1.9 1.9 pink;e -21.61 7.87 38.2 2.3 1.6 2.3 iv;e -24.66 7.87 35.99 2.3 1.6 2.3 iv;e -23.49 7.87 32.41 2.3 1.6 2.3 iv;e -19.73 7.87 32.41 2.3 1.6 2.3 iv;e -18.57 7.87 35.99 2.3 1.6 2.3 iv;e -21.61 9.17 35 1.9 1.9 1.9 pink;e -21.61 -7.87 38.2 2.3 1.6 2.3 iv;e -24.66 -7.87 35.99 2.3 1.6 2.3 iv;e -23.49 -7.87 32.41 2.3 1.6 2.3 iv;e -19.73 -7.87 32.41 2.3 1.6 2.3 iv;e -18.57 -7.87 35.99 2.3 1.6 2.3 iv;e -21.61 -6.57 35 1.9 1.9 1.9 pink;e -11.5 -19.92 38.2 2.3 1.6 2.3 iv;e -14.54 -19.92 35.99 2.3 1.6 2.3 iv;e -13.38 -19.92 32.41 2.3 1.6 2.3 iv;e -9.62 -19.92 32.41 2.3 1.6 2.3 iv;e -8.46 -19.92 35.99 2.3 1.6 2.3 iv;e -11.5 -18.62 35 1.9 1.9 1.9 pink;e 3.99 -22.65 38.2 2.3 1.6 2.3 iv;e 0.95 -22.65 35.99 2.3 1.6 2.3 iv;e 2.11 -22.65 32.41 2.3 1.6 2.3 iv;e 5.87 -22.65 32.41 2.3 1.6 2.3 iv;e 7.04 -22.65 35.99 2.3 1.6 2.3 iv;e 3.99 -21.35 35 1.9 1.9 1.9 pink;e 17.62 -14.78 38.2 2.3 1.6 2.3 iv;e 14.58 -14.78 35.99 2.3 1.6 2.3 iv;e 15.74 -14.78 32.41 2.3 1.6 2.3 iv;e 19.5 -14.78 32.41 2.3 1.6 2.3 iv;e 20.66 -14.78 35.99 2.3 1.6 2.3 iv;e 17.62 -13.48 35 1.9 1.9 1.9 pink;k 7 3 25 4 4 4 deep;a 7 -4 20 21 -4 32 6 red;k 21 0 33 4 3 4 deep;a 7 0 18 29 2 15 4 foam;k 22 3 17 8 3 4 ice;l -22 -3 32 -17 -4 47 2 moss;l -17 -4 47 0 -4 55 2 moss;l 22 -3 32 17 -4 47 2 moss;l 17 -4 47 0 -4 55 2 moss;e -18 0 47.84 2.76 1.92 2.76 iv;e -21.65 0 45.19 2.76 1.92 2.76 iv;e -20.26 0 40.89 2.76 1.92 2.76 iv;e -15.74 0 40.89 2.76 1.92 2.76 iv;e -14.35 0 45.19 2.76 1.92 2.76 iv;e -18 1.56 44 2.28 2.28 2.28 sun;e -9 0 52.84 2.76 1.92 2.76 iv;e -12.65 0 50.19 2.76 1.92 2.76 iv;e -11.26 0 45.89 2.76 1.92 2.76 iv;e -6.74 0 45.89 2.76 1.92 2.76 iv;e -5.35 0 50.19 2.76 1.92 2.76 iv;e -9 1.56 49 2.28 2.28 2.28 sun;e 0 0 57.84 2.76 1.92 2.76 iv;e -3.65 0 55.19 2.76 1.92 2.76 iv;e -2.26 0 50.89 2.76 1.92 2.76 iv;e 2.26 0 50.89 2.76 1.92 2.76 iv;e 3.65 0 55.19 2.76 1.92 2.76 iv;e 0 1.56 54 2.28 2.28 2.28 sun;e 9 0 52.84 2.76 1.92 2.76 iv;e 5.35 0 50.19 2.76 1.92 2.76 iv;e 6.74 0 45.89 2.76 1.92 2.76 iv;e 11.26 0 45.89 2.76 1.92 2.76 iv;e 12.65 0 50.19 2.76 1.92 2.76 iv;e 9 1.56 49 2.28 2.28 2.28 sun;e 18 0 47.84 2.76 1.92 2.76 iv;e 14.35 0 45.19 2.76 1.92 2.76 iv;e 15.74 0 40.89 2.76 1.92 2.76 iv;e 20.26 0 40.89 2.76 1.92 2.76 iv;e 21.65 0 45.19 2.76 1.92 2.76 iv;e 18 1.56 44 2.28 2.28 2.28 sun;e 7 -3 39 6 3 6 lime;e 0 -3 46 6 3 6 lime;e -7 -3 39 6 3 6 lime;e 0 -3 32 6 3 6 lime","type":["B","Y"],"voxelBounds":{"radius":48,"height":82}},
  {"id":263,"key":207,"style":"spiral","recipe":"k 11 -35 16.48 2.8 1.5 2.8 tea;k 11 -34 15.72 2.8 1.5 2.8 tea;k 11 -33 14.98 2.8 1.5 2.8 tea;k 11 -32 14.26 2.8 1.5 2.8 tea;k 11 -31 13.57 2.8 1.5 2.8 tea;k 11 -30 12.9 2.8 1.5 2.8 tea;k 11 -29 12.25 2.8 1.5 2.8 tea;k 11 -28 11.62 2.8 1.5 2.8 tea;k 11 -27 11.02 2.8 1.5 2.8 tea;k 11 -26 10.44 2.8 1.5 2.8 tea;k 11 -25 9.88 2.8 1.5 2.8 tea;k 11 -24 9.34 2.8 1.5 2.8 tea;k 11 -23 8.82 2.8 1.5 2.8 tea;k 11 -22 8.32 2.8 1.5 2.8 tea;k 11 -21 7.85 2.8 1.5 2.8 tea;k 11 -20 7.4 2.8 1.5 2.8 tea;k 11 -19 6.97 2.8 1.5 2.8 tea;k 11 -18 6.56 2.8 1.5 2.8 tea;k 11 -17 6.18 2.8 1.5 2.8 tea;k 11 -16 5.82 2.8 1.5 2.8 tea;k 11 -15 5.48 2.8 1.5 2.8 tea;k 11 -14 5.16 2.8 1.5 2.8 tea;k 11 -13 4.86 2.8 1.5 2.8 tea;k 11 -12 4.58 2.8 1.5 2.8 tea;k 11 -11 4.33 2.8 1.5 2.8 tea;k 11 -10 4.1 2.8 1.5 2.8 tea;k 11 -9 3.89 2.8 1.5 2.8 tea;k 11 -8 3.7 2.8 1.5 2.8 tea;k 11 -7 3.54 2.8 1.5 2.8 tea;k 11 -6 3.4 2.8 1.5 2.8 tea;k 11 -5 3.28 2.8 1.5 2.8 tea;k 11 -4 3.18 2.8 1.5 2.8 tea;k 11 -3 3.1 2.8 1.5 2.8 tea;k 11 -2 3.04 2.8 1.5 2.8 tea;k 11 -1 3.01 2.8 1.5 2.8 tea;k 11 0 3 2.8 1.5 2.8 tea;k 11 1 3.01 2.8 1.5 2.8 tea;k 11 2 3.04 2.8 1.5 2.8 tea;k 11 3 3.1 2.8 1.5 2.8 tea;k 11 4 3.18 2.8 1.5 2.8 tea;k 11 5 3.28 2.8 1.5 2.8 tea;k 11 6 3.4 2.8 1.5 2.8 tea;k 11 7 3.54 2.8 1.5 2.8 tea;k 11 8 3.7 2.8 1.5 2.8 tea;k 11 9 3.89 2.8 1.5 2.8 tea;k 11 10 4.1 2.8 1.5 2.8 tea;k 11 11 4.33 2.8 1.5 2.8 tea;k 11 12 4.58 2.8 1.5 2.8 tea;k 11 13 4.86 2.8 1.5 2.8 tea;k 11 14 5.16 2.8 1.5 2.8 tea;k 11 15 5.48 2.8 1.5 2.8 tea;k 11 16 5.82 2.8 1.5 2.8 tea;k 11 17 6.18 2.8 1.5 2.8 tea;k 11 18 6.56 2.8 1.5 2.8 tea;k 11 19 6.97 2.8 1.5 2.8 tea;k 11 20 7.4 2.8 1.5 2.8 tea;k 11 21 7.85 2.8 1.5 2.8 tea;k 11 22 8.32 2.8 1.5 2.8 tea;k 11 23 8.82 2.8 1.5 2.8 tea;k 11 24 9.34 2.8 1.5 2.8 tea;k 11 25 9.88 2.8 1.5 2.8 tea;k 11 26 10.44 2.8 1.5 2.8 tea;k 11 27 11.02 2.8 1.5 2.8 tea;k 11 28 11.62 2.8 1.5 2.8 tea;k 11 29 12.25 2.8 1.5 2.8 tea;k 11 30 12.9 2.8 1.5 2.8 tea;k 11 31 13.57 2.8 1.5 2.8 tea;k 11 32 14.26 2.8 1.5 2.8 tea;k 11 33 14.98 2.8 1.5 2.8 tea;k 11 34 15.72 2.8 1.5 2.8 tea;k 11 35 16.48 2.8 1.5 2.8 tea;a 8 -11 25 11 -20 8 3.6 clay;k 11 -20 9 4 4 3 deep;l -11 -20 8 11 -20 8 2 gold;a 8 11 25 11 20 8 3.6 clay;k 11 20 9 4 4 3 deep;l -11 20 8 11 20 8 2 gold;e 0 0 26 13 23 11 tea;l 0 13 26 0 19 42 8 tea;l 0 19 42 0 22 48 8 tea;e 0 6 33 5 5 5 wood;e 0 8 37 5 5 5 wood;e 0 10 41 5 5 5 wood;e 0 12 45 5 5 5 wood;e 0 14 49 5 5 5 wood;e 0 16 53 5 5 5 wood;e 0 23 48 11 11 10 tea;e 0 32 46 10 6 7 tan;a 6 21 53 9 20 61 2.7 tea;l -10 31 40 -12 30 49 1.65 steel;l -12 30 49 -9 29 55 1.65 steel;l -9 29 55 0 28 58 1.65 steel;l 10 31 40 12 30 49 1.65 steel;l 12 30 49 9 29 55 1.65 steel;l 9 29 55 0 28 58 1.65 steel;k 5 32 52 1.4 1.4 1.4 gold;l -5 33 52 5 33 52 1 iv;k 5 32 54 1.4 1.4 1.4 gold;l -5 33 54 5 33 54 1 iv;k 5 32 56 1.4 1.4 1.4 gold;l -5 33 56 5 33 56 1 iv;f 0 46 5 grin;l -16 19 43 16 19 43 2 gold;k 16 19 43 3 3 3 sea;l 0 -17 29 0 -28 31 4 wood;l 0 -28 31 0 -31 21 4 wood;l 0 -31 21 0 -35 15 4 wood;e 0 -3 34 14 12 5 red;e 0 -4 37 11 10 3 deep;l -12 -3 35 -14 -3 27 2 wood;l -14 -3 27 -14 3 20 1.6 steel;l -14 3 20 -14 3 17 1.6 steel;l -14 3 17 -14 -9 17 1.6 steel;l -14 -9 17 -14 -9 20 1.6 steel;l -14 -9 20 -14 -3 27 1.6 steel;l 12 -3 35 14 -3 27 2 wood;l 14 -3 27 14 3 20 1.6 steel;l 14 3 20 14 3 17 1.6 steel;l 14 3 17 14 -9 17 1.6 steel;l 14 -9 17 14 -9 20 1.6 steel;l 14 -9 20 14 -3 27 1.6 steel","type":["M","V"],"voxelBounds":{"radius":48,"height":82}},
  {"id":264,"key":275,"style":"bolt","recipe":"a 6 -7.5 8 14 -12 10 1.6 deep;a 14 -12 10 17 -15 2 1.6 deep;a 6 -2.5 8 14 -4 10 1.6 deep;a 14 -4 10 17 -5 2 1.6 deep;a 6 2.5 8 14 4 10 1.6 deep;a 14 4 10 17 5 2 1.6 deep;a 6 7.5 8 14 12 10 1.6 deep;a 14 12 10 17 15 2 1.6 deep;e 0 -5 15 15 16 14 plum;e 0 10 14 11 9 10 lil;f 0 14 4 wink;k 3 17 5 2 3 3 steel;l -9 -12 14 -24 -9 20 3 deep;l -24 -9 20 -25 3 33 3 deep;b -25 3 36 5 4 5 2 iv;b -25 3 44 4 2 3 1 steel;b -25 5 45 2 1 1 1 deep;b -25 3 29 3 3 1 1 iv;b -25 3 31 3 3 1 1 ash;b -25 3 33 3 3 1 1 iv;l 9 -12 14 24 -9 20 3 deep;l 24 -9 20 25 3 33 3 deep;b 25 3 36 5 4 5 2 iv;b 25 3 44 4 2 3 1 steel;b 25 5 45 2 1 1 1 deep;b 25 3 29 3 3 1 1 iv;b 25 3 31 3 3 1 1 ash;b 25 3 33 3 3 1 1 iv;e 0 -8 25 20 16 16 plum;b 0 -3 39 14 7 3 2 deep;b -8 -3 42 3 5 2 1 lime;b 0 -3 42 3 5 2 1 lime;b 8 -3 42 3 5 2 1 lime;k 16 -4 30 6 10 6 lil;b 0 -4 45 12 6 2 1 steel;l 2 -5 60 -8 -4 51 3 sun;l -8 -4 51 6 -4 52 3 sun;l 6 -4 52 -2 -4 43 3 sun;k 25 3 32 7 6 2 sky","type":["E","A"],"voxelBounds":{"radius":48,"height":82}},
  {"id":265,"key":295,"style":"mist","recipe":"e 0 0 15 10 9 13 tea;e 0 5 24 11 9 10 apr;f 0 24 4 wink;k 8 2 31 4 4 5 tea;e 0 -10 19 7 9 15 wood;a 6 0 8 17 0 6 3 plum;a 6 0 11 18 0 10 3 plum;a 6 0 14 19 0 14 3 plum;a 6 0 17 20 0 18 3 plum;a 6 0 20 21 0 22 3 plum;a 6 0 23 22 0 26 3 plum;a 6 0 26 23 0 30 3 plum;a 6 0 29 24 0 34 3 plum;l 0 0 8 20 6 3 3 iv;k 17 3 23 7 2 5 iv;k 17 5 23 3 2 4 ink;a 21 0 26 31 0 42 3 pink;a 20 0 33 31 -3 43 5 plum;a 24 0 31 37 0 39 2.5 lil;a 24 0 31 35 0 44 2.5 pink;a 24 0 31 33 0 49 2.5 lil;a 24 0 31 31 0 54 2.5 pink;a 8 4 17 26 3 13 2 gold;k 25 5 12 3 3 5 ice","type":["K","A"],"voxelBounds":{"radius":48,"height":82}},
  {"id":266,"key":292,"style":"strata","recipe":"t 0 0 12 25 11 9 1 clay;e 0 0 38 11 9 10 clay;f 0 38 4 wow;r 0 0 27 10 2 z tea;l -7 0 29 -16 0 31 3.5 clay;l -16 0 31 -22 0 21 3.5 clay;l 7 0 29 16 0 31 3.5 clay;l 16 0 31 22 0 49 3.5 clay;t 0 -10 0 7 25 21 1 moss;t 0 -10 7 7 18 14 1 lime;b 0 3 3 10 2 3 1 moss;b 0 3 8 6 2 3 1 lime;b 0 5 3 10.88 2 3 1 moss;b 0 5 8 6.88 2 3 1 lime;b 0 7 3 11.76 2 3 1 moss;b 0 7 8 7.76 2 3 1 lime;b 0 9 3 12.64 2 3 1 moss;b 0 9 8 8.64 2 3 1 lime;b 0 11 3 13.52 2 3 1 moss;b 0 11 8 9.52 2 3 1 lime;b 0 13 3 14.4 2 3 1 moss;b 0 13 8 10.4 2 3 1 lime;b 0 15 3 15.28 2 3 1 moss;b 0 15 8 11.28 2 3 1 lime;b 0 17 3 16.16 2 3 1 moss;b 0 17 8 12.16 2 3 1 lime;b 0 19 3 17.04 2 3 1 moss;b 0 19 8 13.04 2 3 1 lime;b 0 21 3 17.92 2 3 1 moss;b 0 21 8 13.92 2 3 1 lime;b 0 23 3 18.8 2 3 1 moss;b 0 23 8 14.8 2 3 1 lime;b 0 25 3 19.68 2 3 1 moss;b 0 25 8 15.68 2 3 1 lime;b 0 27 3 20.56 2 3 1 moss;b 0 27 8 16.56 2 3 1 lime;b 0 29 3 21.44 2 3 1 moss;b 0 31 3 22.32 2 3 1 moss;b 0 30 5 6 4 5 2 deep;k 8 30 5 2 4 6 ash;b 0 30 11 10 4 2 1 slate;k 12 8 9 1.6 1.6 3 clay;k 14 13 9 1.6 1.6 3 clay;k 16 18 9 1.6 1.6 3 clay;k 18 23 9 1.6 1.6 3 clay;r 0 0 45 10 2 z tea;k 9 1 38 3 4 4 clay;t -20 -17 2 17 4 4 1 clay;r -20 -17 16 4 1.3 z tea;e -20 -17 19 3 3 1 wood;t 20 -17 2 17 4 4 1 clay;r 20 -17 16 4 1.3 z tea;e 20 -17 19 3 3 1 wood;t -24 -9 2 20 4 4 1 clay;r -24 -9 19 4 1.3 z tea;e -24 -9 22 3 3 1 wood;t 24 -9 2 20 4 4 1 clay;r 24 -9 19 4 1.3 z tea;e 24 -9 22 3 3 1 wood;t -28 -1 2 23 4 4 1 clay;r -28 -1 22 4 1.3 z tea;e -28 -1 25 3 3 1 wood;t 28 -1 2 23 4 4 1 clay;r 28 -1 22 4 1.3 z tea;e 28 -1 25 3 3 1 wood","type":["D","H"],"voxelBounds":{"radius":48,"height":82}},
  {"id":267,"key":265,"style":"radial","recipe":"e 0 6 20 11 9 10 lime;f 0 20 4 grin;e 0 0 6 14 13 5 ice;l 6 0 6 22 0 11 4 moss;l 3 5.2 6 11 19.05 11 4 moss;l -3 5.2 6 -11 19.05 11 4 moss;l -6 0 6 -22 0 11 4 moss;l -3 -5.2 6 -11 -19.05 11 4 moss;l 3 -5.2 6 11 -19.05 11 4 moss;k 5 0 26 5 6 6 foam;l 0 -7 30 23 -7 30 2 ice;l 13 -7 30 18 -7 36 1.6 ice;l 13 -7 30 18 -7 24 1.6 ice;l 0 -7 30 11.5 -7 49.92 2 ice;l 6.5 -7 41.26 3.8 -7 48.59 1.6 ice;l 6.5 -7 41.26 14.2 -7 42.59 1.6 ice;l 0 -7 30 -11.5 -7 49.92 2 ice;l -6.5 -7 41.26 -14.2 -7 42.59 1.6 ice;l -6.5 -7 41.26 -3.8 -7 48.59 1.6 ice;l 0 -7 30 -23 -7 30 2 ice;l -13 -7 30 -18 -7 24 1.6 ice;l -13 -7 30 -18 -7 36 1.6 ice;l 0 -7 30 -11.5 -7 10.08 2 ice;l -6.5 -7 18.74 -3.8 -7 11.41 1.6 ice;l -6.5 -7 18.74 -14.2 -7 17.41 1.6 ice;l 0 -7 30 11.5 -7 10.08 2 ice;l 6.5 -7 18.74 14.2 -7 17.41 1.6 ice;l 6.5 -7 18.74 3.8 -7 11.41 1.6 ice;e 10 -3 32 4 4 4 iv;e 6.23 0.91 30.44 4 4 4 lime;e -2.23 1.87 30.05 4 4 4 lime;e -9.01 -0.83 31.13 4 4 4 lime;e -9.01 -5.17 32.87 4 4 4 iv;e -2.23 -7.87 33.95 4 4 4 iv;e 6.23 -6.91 33.56 4 4 4 iv;v 29 -8 34 4 3 6 foam;l 20 -7 30 29 -8 34 2 sky;v 14.5 -8 59.11 4 3 6 foam;l 10 -7 47.32 14.5 -8 59.11 2 sky;v -14.5 -8 59.11 4 3 6 foam;l -10 -7 47.32 -14.5 -8 59.11 2 sky;v -29 -8 34 4 3 6 foam;l -20 -7 30 -29 -8 34 2 sky;v -14.5 -8 8.89 4 3 6 foam;l -10 -7 12.68 -14.5 -8 8.89 2 sky;v 14.5 -8 8.89 4 3 6 foam;l 10 -7 12.68 14.5 -8 8.89 2 sky","type":["G","I"],"voxelBounds":{"radius":48,"height":82}},
  {"id":268,"key":294,"style":"stamp","recipe":"b 0 0 21 12 11 18 9 tea;r 0 0 9 11 1.5 z wood;l -2 -11 12 2 -11 14 1 gold;l -2 -11 15 2 -11 17 1 gold;l -2 -11 18 2 -11 20 1 gold;l -2 -11 21 2 -11 23 1 gold;l -2 -11 24 2 -11 26 1 gold;l -2 -11 27 2 -11 29 1 gold;f 0 24 5 stern;r 0 0 34 11 2 z red;r 0 0 41 4 1.5 y steel;r 0 0 46 4 1.5 x steel;r 0 0 51 4 1.5 y steel;a 8 1 16 16 10 18 4 glass;k 17 13 20 7 7 7 lil;k 13 17 18 4 4 4 ice;b 0 0 2 26 23 2 2 sky;a 24 -20 2 24 -20 30 2 deep;a 24 -20 30 0 0 53 1.4 steel;k 24 -20 18 3 3 11 sky;l -24 -20 9 24 -20 9 1.1 red;l -24 -20 15 24 -20 15 1.1 iv;l -24 -20 21 24 -20 21 1.1 red;l -24 -20 27 24 -20 27 1.1 iv;a 24 20 2 24 20 30 2 deep;a 24 20 30 0 0 53 1.4 steel;k 24 20 18 3 3 11 red;l -24 20 9 24 20 9 1.1 red;l -24 20 15 24 20 15 1.1 iv;a 24 -20 9 24 20 9 1.1 red;a 24 -20 15 24 20 15 1.1 iv;a 24 -20 21 24 20 21 1.1 red;a 24 -20 27 24 20 27 1.1 iv;k 18 10 15 8 7 4 plum;k 20 13 24 7 6 6 lil;l -24 -20 29 -31 -20 47 2 steel;l -31 -20 47 0 -20 57 2 steel;l 0 -20 57 31 -20 47 2 steel;l 31 -20 47 24 -20 29 2 steel;e -24 -18 46 5 4 5 deep;e -24 -15 46 4 2 4 gold;e -12 -18 50 5 4 5 deep;e -12 -15 50 4 2 4 gold;e 0 -18 54 5 4 5 deep;e 0 -15 54 4 2 4 gold;e 12 -18 50 5 4 5 deep;e 12 -15 50 4 2 4 gold;e 24 -18 46 5 4 5 deep;e 24 -15 46 4 2 4 gold;k 28 -18 35 5 3 8 red","type":["K","H"],"voxelBounds":{"radius":48,"height":82}},
  {"id":269,"key":264,"style":"radial","recipe":"e 0 0 15 18 14 14 sun;k 17 0 15 4 5 5 gold;f 0 15 5 wink;e 0 -1 28 9 5 3 lime;b -9 0 29 4 2 8 1 clay;b 9 0 29 4 2 8 1 steel;l -9 0 36 -9 0 41 2 deep;l -9 0 41 9 0 41 2 deep;l 9 0 41 9 0 36 2 deep;l 0 0 41 0 -9 58 2 steel;l 0 -9 58 0 7 58 2 steel;e 0 14 44 10 10 10 gold;t 0 7 52 12 20 6 0.67 moss;l -9 0 37 -22 0 41 2 red;l -22 0 41 -24 0 26 2 red;l -24 0 26 -16 0 20 2 red;l 9 0 37 22 0 41 2 deep;l 22 0 41 24 0 26 2 deep;l 24 0 26 16 0 20 2 deep;k 22 0 39 4 4 4 gold;l 6 7 64 20 7 52 2 moss;e 20 7 52 2.4 2.4 2.4 sun;l 5.2 10 64 17.32 13.5 52 2 moss;e 17.32 13.5 52 2.4 2.4 2.4 sun;l 3 12.2 64 10 18.26 52 2 moss;e 10 18.26 52 2.4 2.4 2.4 sun;l 0 13 64 0 20 52 2 moss;e 0 20 52 2.4 2.4 2.4 sun;l -3 12.2 64 -10 18.26 52 2 moss;e -10 18.26 52 2.4 2.4 2.4 sun;l -5.2 10 64 -17.32 13.5 52 2 moss;e -17.32 13.5 52 2.4 2.4 2.4 sun;l -6 7 64 -20 7 52 2 moss;e -20 7 52 2.4 2.4 2.4 sun;l -5.2 4 64 -17.32 0.5 52 2 moss;e -17.32 0.5 52 2.4 2.4 2.4 sun;l -3 1.8 64 -10 -4.26 52 2 moss;e -10 -4.26 52 2.4 2.4 2.4 sun;l 0 1 64 0 -6 52 2 moss;e 0 -6 52 2.4 2.4 2.4 sun;l 3 1.8 64 10 -4.26 52 2 moss;e 10 -4.26 52 2.4 2.4 2.4 sun;l 5.2 4 64 17.32 0.5 52 2 moss;e 17.32 0.5 52 2.4 2.4 2.4 sun;e 0 7 64 4 4 4 tea","type":["G","E"],"voxelBounds":{"radius":48,"height":82}},
  {"id":270,"key":269,"style":"vent","recipe":"t 0 0 0 27 11 9 0.8 lime;f 0 13 4 wink;l -6 0 24 -15 0 47 2.4 steel;l -2 0 24 -5 0 47 2.4 steel;l 2 0 24 5 0 47 2.4 steel;l 6 0 24 15 0 47 2.4 steel;r 0 0 31 13 2 z gold;r 0 0 34 13 2 z gold;r 0 0 37 13 2 z gold;r 0 0 40 13 2 z gold;e 0 0 48 7 7 7 red;l 0 0 48 12 0 51 2.5 red;l 12 0 51 23 0 40 2.5 red;l 23 0 40 23 0 11 2.5 red;l 0 0 48 -12 0 51 2.5 red;l -12 0 51 -23 0 40 2.5 red;l -23 0 40 -23 0 11 2.5 red;l 0 0 48 -8.49 -8.49 51 2.5 red;l -8.49 -8.49 51 -16.26 -16.26 40 2.5 red;l -16.26 -16.26 40 -16.26 -16.26 11 2.5 red;l 0 0 48 0 -12 51 2.5 red;l 0 -12 51 0 -23 40 2.5 red;l 0 -23 40 0 -23 11 2.5 red;l 0 0 48 8.49 -8.49 51 2.5 red;l 8.49 -8.49 51 16.26 -16.26 40 2.5 red;l 16.26 -16.26 40 16.26 -16.26 11 2.5 red;e 0 0 3 27 26 4 clay;r 0 0 6 26 2 z iv;l -9 0 34 -13 3 26 1.3 gold;l -13 3 26 -14 8 12 1.3 gold;l -14 8 12 -11 14 7 1.3 gold;l -10 0 34 -15 3 26 1.3 iv;l -15 3 26 -16 8 12 1.3 iv;l -16 8 12 -13 14 7 1.3 iv;l -11 0 34 -17 3 26 1.3 gold;l -17 3 26 -18 8 12 1.3 gold;l -18 8 12 -15 14 7 1.3 gold;l 9 0 34 13 3 26 1.3 gold;l 13 3 26 14 8 12 1.3 gold;l 14 8 12 11 14 7 1.3 gold;l 10 0 34 15 3 26 1.3 iv;l 15 3 26 16 8 12 1.3 iv;l 16 8 12 13 14 7 1.3 iv;l 11 0 34 17 3 26 1.3 gold;l 17 3 26 18 8 12 1.3 gold;l 18 8 12 15 14 7 1.3 gold;l 16 0 29 15.19 3.15 29.7 1.8 sun;l 15.19 3.15 29.7 12.83 5.97 30.4 1.8 sun;l 12.83 5.97 30.4 9.18 8.19 31.1 1.8 sun;l 9.18 8.19 31.1 4.59 9.58 31.8 1.8 sun;l 4.59 9.58 31.8 -0.47 10 32.5 1.8 sun;l -0.47 10 32.5 -5.47 9.4 33.2 1.8 sun;l -5.47 9.4 33.2 -9.93 7.84 33.9 1.8 sun;l -9.93 7.84 33.9 -13.37 5.49 34.6 1.8 sun;l -13.37 5.49 34.6 -15.46 2.59 35.3 1.8 sun;l -15.46 2.59 35.3 -15.97 -0.58 36 1.8 sun;l -15.97 -0.58 36 -14.87 -3.69 36.7 1.8 sun;l -14.87 -3.69 36.7 -12.25 -6.43 37.4 1.8 sun;l -12.25 -6.43 37.4 -8.4 -8.51 38.1 1.8 sun;l -8.4 -8.51 38.1 -3.68 -9.73 38.8 1.8 sun;l -3.68 -9.73 38.8 1.4 -9.96 39.5 1.8 sun;l 1.4 -9.96 39.5 6.34 -9.18 40.2 1.8 sun;l 6.34 -9.18 40.2 10.64 -7.47 40.9 1.8 sun;l 10.64 -7.47 40.9 13.86 -5 41.6 1.8 sun;l 13.86 -5 41.6 15.67 -2.02 42.3 1.8 sun;l 15.67 -2.02 42.3 15.89 1.17 43 1.8 sun;l 15.89 1.17 43 14.5 4.23 43.7 1.8 sun;l 14.5 4.23 43.7 11.63 6.87 44.4 1.8 sun;l 11.63 6.87 44.4 7.59 8.8 45.1 1.8 sun;l 7.59 8.8 45.1 2.77 9.85 45.8 1.8 sun;e 0 0 54 9 9 9 red;k 6 0 62 7 3 3 moss;r 0 0 7 30 3 z red;e 28 0 10 3 3 3 clay;e 21.45 18 10 3 3 3 clay;e 4.86 27.57 10 3 3 3 clay;e -14 24.25 10 3 3 3 clay;e -26.31 9.58 10 3 3 3 clay;e -26.31 -9.58 10 3 3 3 clay;e -14 -24.25 10 3 3 3 clay;e 4.86 -27.57 10 3 3 3 clay;e 21.45 -18 10 3 3 3 clay","type":["G","M"],"voxelBounds":{"radius":48,"height":82}},
  {"id":271,"key":289,"style":"mist","recipe":"e 0 -3 13 15 16 12 deep;e 0 9 17 11 9 10 ash;f 0 17 4 wink;k 8 8 24 4 4 5 deep;e 0 -15 29 11 8 21 deep;k 5 -9 30 3.4 4 19 iv;k 5 -21 30 3.4 4 19 iv;e 0 14 23 2 2 4 iv;b 0 8 24 11 9 2 2 iv;a 7 5 24 18 0 32 2 red;t -21 1 0 29 7 7 1 wood;e -21 1 29 6 6 1 tea;e 15 -3 6 7 7 7 lil;e 19 -3 11 7 7 7 lil;e 23 -3 16 7 7 7 lil;e 27 -3 21 7 7 7 lil;l 3 4 24 18 0 34 3 red;l 18 0 34 30 -2 30 3 red;l 30 -2 30 35 0 39 3 red;a 4 0 14 14 7 19 3 plum;e 8 -9 20 7 7 6 lil;e 12 -9 25 7 7 6 plum;e 16 -9 30 7 7 6 lil;e 20 -9 35 7 7 6 plum;e 24 -9 40 7 7 6 lil;r -21 1 17 7 1.5 z red","type":["P","A"],"voxelBounds":{"radius":48,"height":82}},
  {"id":272,"key":276,"style":"spiral","recipe":"e 0 0 12 11 9 10 lime;f 0 12 4 grin;l 0 0 3 0 0 43 3 moss;k 7 0 27 8 3 4 lime;a 0 0 24 19 0 37 2 moss;l -19 0 36 -19 0 43 1.61 gold;l -19 0 36 -25.66 0 38.16 1.61 gold;l -19 0 36 -23.11 0 30.34 1.61 gold;l -19 0 36 -14.89 0 30.34 1.61 gold;l -19 0 36 -12.34 0 38.16 1.61 gold;e -19 0 36 3.99 2 3.99 gold;l 19 0 36 19 0 43 1.61 gold;l 19 0 36 12.34 0 38.16 1.61 gold;l 19 0 36 14.89 0 30.34 1.61 gold;l 19 0 36 23.11 0 30.34 1.61 gold;l 19 0 36 25.66 0 38.16 1.61 gold;e 19 0 36 3.99 2 3.99 gold;l 0 0 44 0 0 52 1.84 sun;l 0 0 44 -7.61 0 46.47 1.84 sun;l 0 0 44 -4.7 0 37.53 1.84 sun;l 0 0 44 4.7 0 37.53 1.84 sun;l 0 0 44 7.61 0 46.47 1.84 sun;e 0 0 44 4.56 2 4.56 sun;e -33.3 -6 15.12 3 6 2 ice;e -33.3 0 18.12 2 2 2 pink;e -29.6 -6 23.28 3 6 2 ice;e -29.6 0 26.28 2 2 2 iv;e -25.9 -6 30.48 3 6 2 ice;e -25.9 0 33.48 2 2 2 pink;e -22.2 -6 36.72 3 6 2 ice;e -22.2 0 39.72 2 2 2 iv;e -18.5 -6 42 3 6 2 ice;e -18.5 0 45 2 2 2 pink;e -14.8 -6 46.32 3 6 2 ice;e -14.8 0 49.32 2 2 2 iv;e -11.1 -6 49.68 3 6 2 ice;e -11.1 0 52.68 2 2 2 pink;e -7.4 -6 52.08 3 6 2 ice;e -7.4 0 55.08 2 2 2 iv;e -3.7 -6 53.52 3 6 2 ice;e -3.7 0 56.52 2 2 2 pink;e 0 -6 54 3 6 2 ice;e 0 0 57 2 2 2 iv;e 3.7 -6 53.52 3 6 2 ice;e 3.7 0 56.52 2 2 2 pink;e 7.4 -6 52.08 3 6 2 ice;e 7.4 0 55.08 2 2 2 iv;e 11.1 -6 49.68 3 6 2 ice;e 11.1 0 52.68 2 2 2 pink;e 14.8 -6 46.32 3 6 2 ice;e 14.8 0 49.32 2 2 2 iv;e 18.5 -6 42 3 6 2 ice;e 18.5 0 45 2 2 2 pink;e 22.2 -6 36.72 3 6 2 ice;e 22.2 0 39.72 2 2 2 iv;e 25.9 -6 30.48 3 6 2 ice;e 25.9 0 33.48 2 2 2 pink;e 29.6 -6 23.28 3 6 2 ice;e 29.6 0 26.28 2 2 2 iv;e 33.3 -6 15.12 3 6 2 ice;e 33.3 0 18.12 2 2 2 pink;l -32 0 23 -32 0 29 1.38 iv;l -32 0 23 -37.71 0 24.85 1.38 iv;l -32 0 23 -35.53 0 18.15 1.38 iv;l -32 0 23 -28.47 0 18.15 1.38 iv;l -32 0 23 -26.29 0 24.85 1.38 iv;e -32 0 23 3.42 2 3.42 iv;l -35 0 19 -35 0 2 1.6 pink;l -32 0 19 -31 0 4 1.6 ice;l -29 0 19 -27 0 6 1.6 gold;l 32 0 23 32 0 29 1.38 iv;l 32 0 23 26.29 0 24.85 1.38 iv;l 32 0 23 28.47 0 18.15 1.38 iv;l 32 0 23 35.53 0 18.15 1.38 iv;l 32 0 23 37.71 0 24.85 1.38 iv;e 32 0 23 3.42 2 3.42 iv;l 29 0 19 27 0 2 1.6 pink;l 32 0 19 31 0 4 1.6 ice;l 35 0 19 35 0 6 1.6 gold;l 0 -5 61 0 -5 68 1.61 iv;l 0 -5 61 -6.66 -5 63.16 1.61 iv;l 0 -5 61 -4.11 -5 55.34 1.61 iv;l 0 -5 61 4.11 -5 55.34 1.61 iv;l 0 -5 61 6.66 -5 63.16 1.61 iv;e 0 -5 61 3.99 2 3.99 iv","type":["E","Y"],"voxelBounds":{"radius":48,"height":82}},
  {"id":273,"key":266,"style":"mist","recipe":"t 0 0 0 35 11 6 0.8 wood;e 0 0 34 16 10 6 moss;e 0 14 18 11 9 10 foam;f 0 18 4 low;l -12 -2 36 -20 -4 15 2 lime;l -6 -2 36 -10 -4 12 2 lime;l 0 -2 36 0 -4 9 2 lime;l 6 -2 36 10 -4 12 2 lime;l 12 -2 36 20 -4 15 2 lime;a 5 5 12 14 9 28 3 wood;a 0 0 34 26 0 46 3 wood;a 26 0 46 26 0 37 1.5 deep;k 26 0 28 8 7 11 red;k 26 0 19 8 7 1 ink;k 26 0 23 8 7 1 sun;k 26 0 27 8 7 1 sun;k 26 0 31 8 7 1 sun;k 26 0 35 8 7 1 ink;a 0 -1 26 21 -1 43 4 wood;a 5 7 17 18 12 12 3 foam;a 21 0 43 27 1 14 1.7 moss;a 17 0 40 23 1 18 1.7 moss;a 13 0 37 19 1 22 1.7 moss;l -25 -5 44 -9 -5 55 3 wood;l -9 -5 55 6 -5 51 3 wood;l 6 -5 51 16 -5 62 3 wood;a 0 -6 54 8 -7 39 2 lime;a 4 -6 53 12 -7 38 2 lime;a 8 -6 52 16 -7 37 2 lime;a 12 -6 51 20 -7 36 2 lime;a 16 -6 50 24 -7 35 2 lime;k 26 0 13 2 2 6 red;k 26 0 9 4 4 3 gold","type":["G","F"],"voxelBounds":{"radius":48,"height":82}},
  {"id":274,"key":217,"style":"radial","recipe":"r 0 0 23 19 4.5 y gold;r 0 3 23 19 1.6 y sun;e 0 2 10 11 7 9 ice;k 7 7 9 2 1 1 apr;f 0 10 4 wink;l -15 0 35 -8 0 46 3.4 gold;l -6 -3 41 -14 -6 54 1.8 sun;l -6 3 41 -14 6 54 1.8 sun;l 15 0 35 8 0 46 3.4 gold;l 6 -3 41 14 -6 54 1.8 sun;l 6 3 41 14 6 54 1.8 sun;e -3 0 43 1.1 1.29 1.1 sea;e -2 0 43 1.1 1.6 1.1 sea;e -1 0 43 1.1 1.91 1.1 sky;e 0 0 43 1.1 2.22 1.1 sky;e 1 0 43 1.1 1.91 1.1 sky;e 2 0 43 1.1 1.6 1.1 ice;e 3 0 43 1.1 1.29 1.1 ice;e -4 0 44 1.1 1.72 1.1 sea;e -3 0 44 1.1 2.03 1.1 sea;e -2 0 44 1.1 2.34 1.1 sea;e -1 0 44 1.1 2.65 1.1 sky;e 0 0 44 1.1 2.96 1.1 sky;e 1 0 44 1.1 2.65 1.1 sky;e 2 0 44 1.1 2.34 1.1 ice;e 3 0 44 1.1 2.03 1.1 ice;e 4 0 44 1.1 1.72 1.1 ice;e -5 0 45 1.1 2.15 1.1 sea;e -4 0 45 1.1 2.46 1.1 sea;e -3 0 45 1.1 2.77 1.1 sea;e -2 0 45 1.1 3.08 1.1 sky;e -1 0 45 1.1 3.39 1.1 sky;e 0 0 45 1.1 3.7 1.1 sky;e 1 0 45 1.1 3.39 1.1 sky;e 2 0 45 1.1 3.08 1.1 sky;e 3 0 45 1.1 2.77 1.1 ice;e 4 0 45 1.1 2.46 1.1 ice;e 5 0 45 1.1 2.15 1.1 ice;e -6 0 46 1.1 2.58 1.1 sea;e -5 0 46 1.1 2.89 1.1 sea;e -4 0 46 1.1 3.2 1.1 sea;e -3 0 46 1.1 3.51 1.1 sea;e -2 0 46 1.1 3.82 1.1 sky;e -1 0 46 1.1 4.13 1.1 sky;e 0 0 46 1.1 4.44 1.1 sky;e 1 0 46 1.1 4.13 1.1 sky;e 2 0 46 1.1 3.82 1.1 sky;e 3 0 46 1.1 3.51 1.1 ice;e 4 0 46 1.1 3.2 1.1 ice;e 5 0 46 1.1 2.89 1.1 ice;e 6 0 46 1.1 2.58 1.1 ice;e -7 0 47 1.1 3 1.1 sea;e -6 0 47 1.1 3.32 1.1 sea;e -5 0 47 1.1 3.63 1.1 sea;e -4 0 47 1.1 3.94 1.1 sea;e -3 0 47 1.1 4.25 1.1 sky;e -2 0 47 1.1 4.56 1.1 sky;e -1 0 47 1.1 4.87 1.1 sky;e 0 0 47 1.1 5.18 1.1 sky;e 1 0 47 1.1 4.87 1.1 sky;e 2 0 47 1.1 4.56 1.1 sky;e 3 0 47 1.1 4.25 1.1 sky;e 4 0 47 1.1 3.94 1.1 ice;e 5 0 47 1.1 3.63 1.1 ice;e 6 0 47 1.1 3.32 1.1 ice;e 7 0 47 1.1 3 1.1 ice;e -8 0 48 1.1 3.43 1.1 sea;e -7 0 48 1.1 3.74 1.1 sea;e -6 0 48 1.1 4.06 1.1 sea;e -5 0 48 1.1 4.37 1.1 sea;e -4 0 48 1.1 4.68 1.1 sea;e -3 0 48 1.1 4.99 1.1 sky;e -2 0 48 1.1 5.3 1.1 sky;e -1 0 48 1.1 5.61 1.1 sky;e 0 0 48 1.1 5.92 1.1 sky;e 1 0 48 1.1 5.61 1.1 sky;e 2 0 48 1.1 5.3 1.1 sky;e 3 0 48 1.1 4.99 1.1 sky;e 4 0 48 1.1 4.68 1.1 ice;e 5 0 48 1.1 4.37 1.1 ice;e 6 0 48 1.1 4.06 1.1 ice;e 7 0 48 1.1 3.74 1.1 ice;e 8 0 48 1.1 3.43 1.1 ice;e -9 0 49 1.1 3.86 1.1 sea;e -8 0 49 1.1 4.17 1.1 sea;e -7 0 49 1.1 4.48 1.1 sea;e -6 0 49 1.1 4.8 1.1 sea;e -5 0 49 1.1 5.11 1.1 sea;e -4 0 49 1.1 5.42 1.1 sea;e -3 0 49 1.1 5.73 1.1 sky;e -2 0 49 1.1 6.04 1.1 sky;e -1 0 49 1.1 6.35 1.1 sky;e 0 0 49 1.1 6.66 1.1 sky;e 1 0 49 1.1 6.35 1.1 sky;e 2 0 49 1.1 6.04 1.1 sky;e 3 0 49 1.1 5.73 1.1 sky;e 4 0 49 1.1 5.42 1.1 ice;e 5 0 49 1.1 5.11 1.1 ice;e 6 0 49 1.1 4.8 1.1 ice;e 7 0 49 1.1 4.48 1.1 ice;e 8 0 49 1.1 4.17 1.1 ice;e 9 0 49 1.1 3.86 1.1 ice;e -10 0 50 1.1 4.29 1.1 sea;e -9 0 50 1.1 4.6 1.1 sea;e -8 0 50 1.1 4.91 1.1 sea;e -7 0 50 1.1 5.22 1.1 sea;e -6 0 50 1.1 5.54 1.1 sea;e -5 0 50 1.1 5.85 1.1 sea;e -4 0 50 1.1 6.16 1.1 sky;e -3 0 50 1.1 6.47 1.1 sky;e -2 0 50 1.1 6.78 1.1 sky;e -1 0 50 1.1 7.09 1.1 sky;e 0 0 50 1.1 7.4 1.1 sky;e 1 0 50 1.1 7.09 1.1 sky;e 2 0 50 1.1 6.78 1.1 sky;e 3 0 50 1.1 6.47 1.1 sky;e 4 0 50 1.1 6.16 1.1 sky;e 5 0 50 1.1 5.85 1.1 ice;e 6 0 50 1.1 5.54 1.1 ice;e 7 0 50 1.1 5.22 1.1 ice;e 8 0 50 1.1 4.91 1.1 ice;e 9 0 50 1.1 4.6 1.1 ice;e 10 0 50 1.1 4.29 1.1 ice;e -11 0 51 1.1 4.72 1.1 sea;e -10 0 51 1.1 5.03 1.1 sea;e -9 0 51 1.1 5.34 1.1 sea;e -8 0 51 1.1 5.65 1.1 sea;e -7 0 51 1.1 5.96 1.1 sea;e -6 0 51 1.1 6.28 1.1 sea;e -5 0 51 1.1 6.59 1.1 sea;e -4 0 51 1.1 6.9 1.1 sky;e -3 0 51 1.1 7.21 1.1 sky;e -2 0 51 1.1 7.52 1.1 sky;e -1 0 51 1.1 7.83 1.1 sky;e 0 0 51 1.1 8.14 1.1 sky;e 1 0 51 1.1 7.83 1.1 sky;e 2 0 51 1.1 7.52 1.1 sky;e 3 0 51 1.1 7.21 1.1 sky;e 4 0 51 1.1 6.9 1.1 sky;e 5 0 51 1.1 6.59 1.1 ice;e 6 0 51 1.1 6.28 1.1 ice;e 7 0 51 1.1 5.96 1.1 ice;e 8 0 51 1.1 5.65 1.1 ice;e 9 0 51 1.1 5.34 1.1 ice;e 10 0 51 1.1 5.03 1.1 ice;e 11 0 51 1.1 4.72 1.1 ice;e -12 0 52 1.1 5.15 1.1 sea;e -11 0 52 1.1 5.46 1.1 sea;e -10 0 52 1.1 5.77 1.1 sea;e -9 0 52 1.1 6.08 1.1 sea;e -8 0 52 1.1 6.39 1.1 sea;e -7 0 52 1.1 6.7 1.1 sea;e -6 0 52 1.1 7.02 1.1 sea;e -5 0 52 1.1 7.33 1.1 sky;e -4 0 52 1.1 7.64 1.1 sky;e -3 0 52 1.1 7.95 1.1 sky;e -2 0 52 1.1 8.26 1.1 sky;e -1 0 52 1.1 8.57 1.1 sky;e 0 0 52 1.1 8.88 1.1 sky;e 1 0 52 1.1 8.57 1.1 sky;e 2 0 52 1.1 8.26 1.1 sky;e 3 0 52 1.1 7.95 1.1 sky;e 4 0 52 1.1 7.64 1.1 sky;e 5 0 52 1.1 7.33 1.1 sky;e 6 0 52 1.1 7.02 1.1 ice;e 7 0 52 1.1 6.7 1.1 ice;e 8 0 52 1.1 6.39 1.1 ice;e 9 0 52 1.1 6.08 1.1 ice;e 10 0 52 1.1 5.77 1.1 ice;e 11 0 52 1.1 5.46 1.1 ice;e 12 0 52 1.1 5.15 1.1 ice;e -13 0 53 1.1 5.58 1.1 sea;e -12 0 53 1.1 5.89 1.1 sea;e -11 0 53 1.1 6.2 1.1 sea;e -10 0 53 1.1 6.51 1.1 sea;e -9 0 53 1.1 6.82 1.1 sea;e -8 0 53 1.1 7.13 1.1 sea;e -7 0 53 1.1 7.44 1.1 sea;e -6 0 53 1.1 7.76 1.1 sea;e -5 0 53 1.1 8.07 1.1 sky;e -4 0 53 1.1 8.38 1.1 sky;e -3 0 53 1.1 8.69 1.1 sky;e -2 0 53 1.1 9 1.1 sky;e -1 0 53 1.1 9.31 1.1 sky;e 0 0 53 1.1 9.62 1.1 sky;e 1 0 53 1.1 9.31 1.1 sky;e 2 0 53 1.1 9 1.1 sky;e 3 0 53 1.1 8.69 1.1 sky;e 4 0 53 1.1 8.38 1.1 sky;e 5 0 53 1.1 8.07 1.1 sky;e 6 0 53 1.1 7.76 1.1 ice;e 7 0 53 1.1 7.44 1.1 ice;e 8 0 53 1.1 7.13 1.1 ice;e 9 0 53 1.1 6.82 1.1 ice;e 10 0 53 1.1 6.51 1.1 ice;e 11 0 53 1.1 6.2 1.1 ice;e 12 0 53 1.1 5.89 1.1 ice;e 13 0 53 1.1 5.58 1.1 ice;e -14 0 54 1.1 6.01 1.1 sea;e -13 0 54 1.1 6.32 1.1 sea;e -12 0 54 1.1 6.63 1.1 sea;e -11 0 54 1.1 6.94 1.1 sea;e -10 0 54 1.1 7.25 1.1 sea;e -9 0 54 1.1 7.56 1.1 sea;e -8 0 54 1.1 7.87 1.1 sea;e -7 0 54 1.1 8.18 1.1 sea;e -6 0 54 1.1 8.5 1.1 sky;e -5 0 54 1.1 8.81 1.1 sky;e -4 0 54 1.1 9.12 1.1 sky;e -3 0 54 1.1 9.43 1.1 sky;e -2 0 54 1.1 9.74 1.1 sky;e -1 0 54 1.1 10.05 1.1 sky;e 0 0 54 1.1 10.36 1.1 sky;e 1 0 54 1.1 10.05 1.1 sky;e 2 0 54 1.1 9.74 1.1 sky;e 3 0 54 1.1 9.43 1.1 sky;e 4 0 54 1.1 9.12 1.1 sky;e 5 0 54 1.1 8.81 1.1 sky;e 6 0 54 1.1 8.5 1.1 sky;e 7 0 54 1.1 8.18 1.1 ice;e 8 0 54 1.1 7.87 1.1 ice;e 9 0 54 1.1 7.56 1.1 ice;e 10 0 54 1.1 7.25 1.1 ice;e 11 0 54 1.1 6.94 1.1 ice;e 12 0 54 1.1 6.63 1.1 ice;e 13 0 54 1.1 6.32 1.1 ice;e 14 0 54 1.1 6.01 1.1 ice;e -15 0 55 1.1 6.44 1.1 sea;e -14 0 55 1.1 6.75 1.1 sea;e -13 0 55 1.1 7.06 1.1 sea;e -12 0 55 1.1 7.37 1.1 sea;e -11 0 55 1.1 7.68 1.1 sea;e -10 0 55 1.1 7.99 1.1 sea;e -9 0 55 1.1 8.3 1.1 sea;e -8 0 55 1.1 8.61 1.1 sea;e -7 0 55 1.1 8.92 1.1 sea;e -6 0 55 1.1 9.24 1.1 sky;e -5 0 55 1.1 9.55 1.1 sky;e -4 0 55 1.1 9.86 1.1 sky;e -3 0 55 1.1 10.17 1.1 sky;e -2 0 55 1.1 10.48 1.1 sky;e -1 0 55 1.1 10.79 1.1 sky;e 0 0 55 1.1 11.1 1.1 sky;e 1 0 55 1.1 10.79 1.1 sky;e 2 0 55 1.1 10.48 1.1 sky;e 3 0 55 1.1 10.17 1.1 sky;e 4 0 55 1.1 9.86 1.1 sky;e 5 0 55 1.1 9.55 1.1 sky;e 6 0 55 1.1 9.24 1.1 sky;e 7 0 55 1.1 8.92 1.1 ice;e 8 0 55 1.1 8.61 1.1 ice;e 9 0 55 1.1 8.3 1.1 ice;e 10 0 55 1.1 7.99 1.1 ice;e 11 0 55 1.1 7.68 1.1 ice;e 12 0 55 1.1 7.37 1.1 ice;e 13 0 55 1.1 7.06 1.1 ice;e 14 0 55 1.1 6.75 1.1 ice;e 15 0 55 1.1 6.44 1.1 ice;e -16 0 56 1.1 6.87 1.1 sea;e -15 0 56 1.1 7.18 1.1 sea;e -14 0 56 1.1 7.49 1.1 sea;e -13 0 56 1.1 7.8 1.1 sea;e -12 0 56 1.1 8.11 1.1 sea;e -11 0 56 1.1 8.42 1.1 sea;e -10 0 56 1.1 8.73 1.1 sea;e -9 0 56 1.1 9.04 1.1 sea;e -8 0 56 1.1 9.35 1.1 sea;e -7 0 56 1.1 9.66 1.1 sky;e -6 0 56 1.1 9.98 1.1 sky;e -5 0 56 1.1 10.29 1.1 sky;e -4 0 56 1.1 10.6 1.1 sky;e -3 0 56 1.1 10.91 1.1 sky;e -2 0 56 1.1 11.22 1.1 sky;e -1 0 56 1.1 11.53 1.1 sky;e 0 0 56 1.1 11.84 1.1 sky;e 1 0 56 1.1 11.53 1.1 sky;e 2 0 56 1.1 11.22 1.1 sky;e 3 0 56 1.1 10.91 1.1 sky;e 4 0 56 1.1 10.6 1.1 sky;e 5 0 56 1.1 10.29 1.1 sky;e 6 0 56 1.1 9.98 1.1 sky;e 7 0 56 1.1 9.66 1.1 sky;e 8 0 56 1.1 9.35 1.1 ice;e 9 0 56 1.1 9.04 1.1 ice;e 10 0 56 1.1 8.73 1.1 ice;e 11 0 56 1.1 8.42 1.1 ice;e 12 0 56 1.1 8.11 1.1 ice;e 13 0 56 1.1 7.8 1.1 ice;e 14 0 56 1.1 7.49 1.1 ice;e 15 0 56 1.1 7.18 1.1 ice;e 16 0 56 1.1 6.87 1.1 ice;e -17 0 57 1.1 7.3 1.1 ice;e -16 0 57 1.1 7.61 1.1 ice;e -15 0 57 1.1 7.92 1.1 ice;e -14 0 57 1.1 8.23 1.1 ice;e -13 0 57 1.1 8.54 1.1 ice;e -12 0 57 1.1 8.85 1.1 ice;e -11 0 57 1.1 9.16 1.1 ice;e -10 0 57 1.1 9.47 1.1 ice;e -9 0 57 1.1 9.78 1.1 ice;e -8 0 57 1.1 10.09 1.1 ice;e -7 0 57 1.1 10.4 1.1 iv;e -6 0 57 1.1 10.72 1.1 iv;e -5 0 57 1.1 11.03 1.1 iv;e -4 0 57 1.1 11.34 1.1 iv;e -3 0 57 1.1 11.65 1.1 iv;e -2 0 57 1.1 11.96 1.1 iv;e -1 0 57 1.1 12.27 1.1 iv;e 0 0 57 1.1 12.58 1.1 iv;e 1 0 57 1.1 12.27 1.1 iv;e 2 0 57 1.1 11.96 1.1 iv;e 3 0 57 1.1 11.65 1.1 iv;e 4 0 57 1.1 11.34 1.1 iv;e 5 0 57 1.1 11.03 1.1 iv;e 6 0 57 1.1 10.72 1.1 iv;e 7 0 57 1.1 10.4 1.1 iv;e 8 0 57 1.1 10.09 1.1 ice;e 9 0 57 1.1 9.78 1.1 ice;e 10 0 57 1.1 9.47 1.1 ice;e 11 0 57 1.1 9.16 1.1 ice;e 12 0 57 1.1 8.85 1.1 ice;e 13 0 57 1.1 8.54 1.1 ice;e 14 0 57 1.1 8.23 1.1 ice;e 15 0 57 1.1 7.92 1.1 ice;e 16 0 57 1.1 7.61 1.1 ice;e 17 0 57 1.1 7.3 1.1 ice;e -16.1 0 58 1.1 6.91 1.1 ice;e -15.1 0 58 1.1 7.22 1.1 ice;e -14.1 0 58 1.1 7.53 1.1 ice;e -13.1 0 58 1.1 7.84 1.1 ice;e -12.1 0 58 1.1 8.15 1.1 ice;e -11.1 0 58 1.1 8.46 1.1 ice;e -10.1 0 58 1.1 8.77 1.1 ice;e -9.1 0 58 1.1 9.09 1.1 ice;e -8.1 0 58 1.1 9.4 1.1 ice;e -7.1 0 58 1.1 9.71 1.1 ice;e -6.1 0 58 1.1 10.02 1.1 iv;e -5.1 0 58 1.1 10.33 1.1 iv;e -4.1 0 58 1.1 10.64 1.1 iv;e -3.1 0 58 1.1 10.95 1.1 iv;e -2.1 0 58 1.1 11.26 1.1 iv;e -1.1 0 58 1.1 11.57 1.1 iv;e -0.1 0 58 1.1 11.88 1.1 iv;e 0.9 0 58 1.1 11.63 1.1 iv;e 1.9 0 58 1.1 11.32 1.1 iv;e 2.9 0 58 1.1 11.01 1.1 iv;e 3.9 0 58 1.1 10.7 1.1 iv;e 4.9 0 58 1.1 10.39 1.1 iv;e 5.9 0 58 1.1 10.08 1.1 iv;e 6.9 0 58 1.1 9.77 1.1 iv;e 7.9 0 58 1.1 9.46 1.1 ice;e 8.9 0 58 1.1 9.15 1.1 ice;e 9.9 0 58 1.1 8.84 1.1 ice;e 10.9 0 58 1.1 8.53 1.1 ice;e 11.9 0 58 1.1 8.22 1.1 ice;e 12.9 0 58 1.1 7.9 1.1 ice;e 13.9 0 58 1.1 7.59 1.1 ice;e 14.9 0 58 1.1 7.28 1.1 ice;e 15.9 0 58 1.1 6.97 1.1 ice;e -15.2 0 59 1.1 6.52 1.1 ice;e -14.2 0 59 1.1 6.83 1.1 ice;e -13.2 0 59 1.1 7.15 1.1 ice;e -12.2 0 59 1.1 7.46 1.1 ice;e -11.2 0 59 1.1 7.77 1.1 ice;e -10.2 0 59 1.1 8.08 1.1 ice;e -9.2 0 59 1.1 8.39 1.1 ice;e -8.2 0 59 1.1 8.7 1.1 ice;e -7.2 0 59 1.1 9.01 1.1 ice;e -6.2 0 59 1.1 9.32 1.1 iv;e -5.2 0 59 1.1 9.63 1.1 iv;e -4.2 0 59 1.1 9.94 1.1 iv;e -3.2 0 59 1.1 10.25 1.1 iv;e -2.2 0 59 1.1 10.56 1.1 iv;e -1.2 0 59 1.1 10.88 1.1 iv;e -0.2 0 59 1.1 11.19 1.1 iv;e 0.8 0 59 1.1 11 1.1 iv;e 1.8 0 59 1.1 10.69 1.1 iv;e 2.8 0 59 1.1 10.38 1.1 iv;e 3.8 0 59 1.1 10.07 1.1 iv;e 4.8 0 59 1.1 9.76 1.1 iv;e 5.8 0 59 1.1 9.45 1.1 iv;e 6.8 0 59 1.1 9.13 1.1 ice;e 7.8 0 59 1.1 8.82 1.1 ice;e 8.8 0 59 1.1 8.51 1.1 ice;e 9.8 0 59 1.1 8.2 1.1 ice;e 10.8 0 59 1.1 7.89 1.1 ice;e 11.8 0 59 1.1 7.58 1.1 ice;e 12.8 0 59 1.1 7.27 1.1 ice;e 13.8 0 59 1.1 6.96 1.1 ice;e 14.8 0 59 1.1 6.65 1.1 ice;e -14.3 0 60 1.1 6.14 1.1 ice;e -13.3 0 60 1.1 6.45 1.1 ice;e -12.3 0 60 1.1 6.76 1.1 ice;e -11.3 0 60 1.1 7.07 1.1 ice;e -10.3 0 60 1.1 7.38 1.1 ice;e -9.3 0 60 1.1 7.69 1.1 ice;e -8.3 0 60 1.1 8 1.1 ice;e -7.3 0 60 1.1 8.31 1.1 ice;e -6.3 0 60 1.1 8.62 1.1 ice;e -5.3 0 60 1.1 8.93 1.1 iv;e -4.3 0 60 1.1 9.25 1.1 iv;e -3.3 0 60 1.1 9.56 1.1 iv;e -2.3 0 60 1.1 9.87 1.1 iv;e -1.3 0 60 1.1 10.18 1.1 iv;e -0.3 0 60 1.1 10.49 1.1 iv;e 0.7 0 60 1.1 10.36 1.1 iv;e 1.7 0 60 1.1 10.05 1.1 iv;e 2.7 0 60 1.1 9.74 1.1 iv;e 3.7 0 60 1.1 9.43 1.1 iv;e 4.7 0 60 1.1 9.12 1.1 iv;e 5.7 0 60 1.1 8.81 1.1 iv;e 6.7 0 60 1.1 8.5 1.1 ice;e 7.7 0 60 1.1 8.19 1.1 ice;e 8.7 0 60 1.1 7.88 1.1 ice;e 9.7 0 60 1.1 7.57 1.1 ice;e 10.7 0 60 1.1 7.26 1.1 ice;e 11.7 0 60 1.1 6.95 1.1 ice;e 12.7 0 60 1.1 6.63 1.1 ice;e 13.7 0 60 1.1 6.32 1.1 ice;e -13.4 0 61 1.1 5.75 1.1 ice;e -12.4 0 61 1.1 6.06 1.1 ice;e -11.4 0 61 1.1 6.37 1.1 ice;e -10.4 0 61 1.1 6.68 1.1 ice;e -9.4 0 61 1.1 6.99 1.1 ice;e -8.4 0 61 1.1 7.31 1.1 ice;e -7.4 0 61 1.1 7.62 1.1 ice;e -6.4 0 61 1.1 7.93 1.1 ice;e -5.4 0 61 1.1 8.24 1.1 iv;e -4.4 0 61 1.1 8.55 1.1 iv;e -3.4 0 61 1.1 8.86 1.1 iv;e -2.4 0 61 1.1 9.17 1.1 iv;e -1.4 0 61 1.1 9.48 1.1 iv;e -0.4 0 61 1.1 9.79 1.1 iv;e 0.6 0 61 1.1 9.73 1.1 iv;e 1.6 0 61 1.1 9.42 1.1 iv;e 2.6 0 61 1.1 9.11 1.1 iv;e 3.6 0 61 1.1 8.8 1.1 iv;e 4.6 0 61 1.1 8.49 1.1 iv;e 5.6 0 61 1.1 8.18 1.1 iv;e 6.6 0 61 1.1 7.86 1.1 ice;e 7.6 0 61 1.1 7.55 1.1 ice;e 8.6 0 61 1.1 7.24 1.1 ice;e 9.6 0 61 1.1 6.93 1.1 ice;e 10.6 0 61 1.1 6.62 1.1 ice;e 11.6 0 61 1.1 6.31 1.1 ice;e 12.6 0 61 1.1 6 1.1 ice;e -12.5 0 62 1.1 5.37 1.1 ice;e -11.5 0 62 1.1 5.68 1.1 ice;e -10.5 0 62 1.1 5.99 1.1 ice;e -9.5 0 62 1.1 6.3 1.1 ice;e -8.5 0 62 1.1 6.61 1.1 ice;e -7.5 0 62 1.1 6.92 1.1 ice;e -6.5 0 62 1.1 7.23 1.1 ice;e -5.5 0 62 1.1 7.54 1.1 ice;e -4.5 0 62 1.1 7.85 1.1 iv;e -3.5 0 62 1.1 8.16 1.1 iv;e -2.5 0 62 1.1 8.47 1.1 iv;e -1.5 0 62 1.1 8.78 1.1 iv;e -0.5 0 62 1.1 9.09 1.1 iv;e 0.5 0 62 1.1 9.09 1.1 iv;e 1.5 0 62 1.1 8.78 1.1 iv;e 2.5 0 62 1.1 8.47 1.1 iv;e 3.5 0 62 1.1 8.16 1.1 iv;e 4.5 0 62 1.1 7.85 1.1 iv;e 5.5 0 62 1.1 7.54 1.1 ice;e 6.5 0 62 1.1 7.23 1.1 ice;e 7.5 0 62 1.1 6.92 1.1 ice;e 8.5 0 62 1.1 6.61 1.1 ice;e 9.5 0 62 1.1 6.3 1.1 ice;e 10.5 0 62 1.1 5.99 1.1 ice;e 11.5 0 62 1.1 5.68 1.1 ice;e 12.5 0 62 1.1 5.37 1.1 ice;e -11.6 0 63 1.1 4.98 1.1 ice;e -10.6 0 63 1.1 5.29 1.1 ice;e -9.6 0 63 1.1 5.6 1.1 ice;e -8.6 0 63 1.1 5.91 1.1 ice;e -7.6 0 63 1.1 6.22 1.1 ice;e -6.6 0 63 1.1 6.53 1.1 ice;e -5.6 0 63 1.1 6.84 1.1 ice;e -4.6 0 63 1.1 7.15 1.1 iv;e -3.6 0 63 1.1 7.47 1.1 iv;e -2.6 0 63 1.1 7.78 1.1 iv;e -1.6 0 63 1.1 8.09 1.1 iv;e -0.6 0 63 1.1 8.4 1.1 iv;e 0.4 0 63 1.1 8.46 1.1 iv;e 1.4 0 63 1.1 8.15 1.1 iv;e 2.4 0 63 1.1 7.84 1.1 iv;e 3.4 0 63 1.1 7.53 1.1 iv;e 4.4 0 63 1.1 7.22 1.1 iv;e 5.4 0 63 1.1 6.91 1.1 ice;e 6.4 0 63 1.1 6.59 1.1 ice;e 7.4 0 63 1.1 6.28 1.1 ice;e 8.4 0 63 1.1 5.97 1.1 ice;e 9.4 0 63 1.1 5.66 1.1 ice;e 10.4 0 63 1.1 5.35 1.1 ice;e 11.4 0 63 1.1 5.04 1.1 ice;e -10.7 0 64 1.1 4.59 1.1 ice;e -9.7 0 64 1.1 4.9 1.1 ice;e -8.7 0 64 1.1 5.21 1.1 ice;e -7.7 0 64 1.1 5.52 1.1 ice;e -6.7 0 64 1.1 5.84 1.1 ice;e -5.7 0 64 1.1 6.15 1.1 ice;e -4.7 0 64 1.1 6.46 1.1 iv;e -3.7 0 64 1.1 6.77 1.1 iv;e -2.7 0 64 1.1 7.08 1.1 iv;e -1.7 0 64 1.1 7.39 1.1 iv;e -0.7 0 64 1.1 7.7 1.1 iv;e 0.3 0 64 1.1 7.82 1.1 iv;e 1.3 0 64 1.1 7.51 1.1 iv;e 2.3 0 64 1.1 7.2 1.1 iv;e 3.3 0 64 1.1 6.89 1.1 iv;e 4.3 0 64 1.1 6.58 1.1 iv;e 5.3 0 64 1.1 6.27 1.1 ice;e 6.3 0 64 1.1 5.96 1.1 ice;e 7.3 0 64 1.1 5.65 1.1 ice;e 8.3 0 64 1.1 5.34 1.1 ice;e 9.3 0 64 1.1 5.03 1.1 ice;e 10.3 0 64 1.1 4.72 1.1 ice;e -9.8 0 65 1.1 4.21 1.1 ice;e -8.8 0 65 1.1 4.52 1.1 ice;e -7.8 0 65 1.1 4.83 1.1 ice;e -6.8 0 65 1.1 5.14 1.1 ice;e -5.8 0 65 1.1 5.45 1.1 ice;e -4.8 0 65 1.1 5.76 1.1 ice;e -3.8 0 65 1.1 6.07 1.1 iv;e -2.8 0 65 1.1 6.38 1.1 iv;e -1.8 0 65 1.1 6.69 1.1 iv;e -0.8 0 65 1.1 7 1.1 iv;e 0.2 0 65 1.1 7.19 1.1 iv;e 1.2 0 65 1.1 6.88 1.1 iv;e 2.2 0 65 1.1 6.57 1.1 iv;e 3.2 0 65 1.1 6.26 1.1 iv;e 4.2 0 65 1.1 5.95 1.1 iv;e 5.2 0 65 1.1 5.64 1.1 ice;e 6.2 0 65 1.1 5.33 1.1 ice;e 7.2 0 65 1.1 5.01 1.1 ice;e 8.2 0 65 1.1 4.7 1.1 ice;e 9.2 0 65 1.1 4.39 1.1 ice","type":["W","M"],"voxelBounds":{"radius":48,"height":82}},
  {"id":275,"key":285,"style":"petal","recipe":"b 0 0 24 10 3 10 2 iv;f 0 24 4 wink;b 6 0 11 8 3 6 1 foam;b -4 0 4 9 3 4 1 iv;b -8 0 38 8 3 6 1 foam;k 17 -1 28 12 4 7 ice;k 8 -4 23 7 4 4 iv;k 10 -5 24.6 6.68 4 4 iv;k 12 -6 26.2 6.36 4 4 iv;k 14 -7 27.8 6.04 4 4 iv;k 16 -8 29.4 5.72 4 4 iv;k 18 -9 31 5.4 4 4 iv;k 20 -10 32.6 5.08 4 4 iv;k 22 -11 34.2 4.76 4 4 iv;k 24 -12 35.8 4.44 4 4 iv;k 26 -13 37.4 4.12 4 4 iv;k 28 -14 39 3.8 4 4 iv;k 30 -15 40.6 3.48 4 4 iv;k 32 -16 42.2 3.16 4 4 iv;k 34 -17 43.8 2.84 4 4 iv;k 36 -18 45.4 2.52 4 4 iv;l -8 0 39 -14 0 55 2 red;l -14 0 55 -14 12 52 2 red;b -12 0 38 12 3 6 1 iv;b -19 0 47 5 3 8 1 foam;b 12 0 12 8 3 5 1 iv;a 8 0 26 34 -13 49 2 red;v 0 -11 32 9 9 19 iv;l 0 -9 30 19 -16 44 3 ice;l 19 -16 44 28 -17 63 3 ice;v -16 8 51 4 9 3 red","type":["V","H"],"voxelBounds":{"radius":48,"height":82}},
  {"id":276,"key":228,"style":"leaf","recipe":"e 0 0 4 7 6.37 2 gold;e -4 5.6 4 2 1.6 2 sun;e 0 0 5 7.53 6.85 2 gold;e -4 6.02 5 2 1.6 2 sun;e 0.01 0 6 7.99 7.27 2 gold;e -3.99 6.4 6 2 1.6 2 sun;e 0.03 0 7 8.4 7.65 2 gold;e -3.97 6.72 7 2 1.6 2 sun;e 0.06 0 8 8.77 7.98 2 gold;e -3.94 7.01 8 2 1.6 2 sun;e 0.09 0 9 9.08 8.26 2 gold;e -3.91 7.26 9 2 1.6 2 sun;e 0.13 0 10 9.36 8.51 2 gold;e -3.87 7.49 10 2 1.6 2 sun;e 0.18 0 11 9.6 8.73 2 gold;e -3.82 7.68 11 2 1.6 2 sun;e 0.24 0 12 9.81 8.92 2 gold;e -3.76 7.85 12 2 1.6 2 sun;e 0.3 0 13 9.99 9.09 2 gold;e -3.7 7.99 13 2 1.6 2 sun;e 0.37 0 14 10.15 9.23 2 gold;e -3.63 8.12 14 2 1.6 2 sun;e 0.45 0 15 10.28 9.35 2 gold;e -3.55 8.22 15 2 1.6 2 sun;e 0.53 0 16 10.4 9.46 2 gold;e -3.47 8.32 16 2 1.6 2 sun;e 0.62 0 17 10.49 9.55 2 gold;e -3.38 8.4 17 2 1.6 2 sun;e 0.72 0 18 10.58 9.63 2 gold;e -3.28 8.46 18 2 1.6 2 sun;e 0.83 0 19 10.65 9.69 2 gold;e -3.17 8.52 19 2 1.6 2 sun;e 0.95 0 20 10.71 9.75 2 gold;e -3.05 8.57 20 2 1.6 2 sun;e 1.07 0 21 10.76 9.79 2 gold;e -2.93 8.61 21 2 1.6 2 sun;e 1.2 0 22 10.8 9.83 2 gold;e -2.8 8.64 22 2 1.6 2 sun;e 1.33 0 23 10.84 9.86 2 gold;e -2.67 8.67 23 2 1.6 2 sun;e 1.48 0 24 10.86 9.89 2 gold;e 1.63 0 25 10.88 9.9 2 iv;e 1.79 0 26 10.9 9.92 2 iv;e 1.95 0 27 10.91 9.93 2 iv;e 2.13 0 28 10.92 9.93 2 iv;e 2.31 0 29 10.92 9.94 2 iv;e 2.5 0 30 10.92 9.93 2 iv;e 2.69 0 31 10.91 9.93 2 iv;e 2.9 0 32 10.9 9.92 2 iv;e 3.11 0 33 10.88 9.9 2 iv;e 3.32 0 34 10.86 9.88 2 iv;e 3.55 0 35 10.84 9.86 2 iv;e 3.78 0 36 10.81 9.83 2 iv;e 4.02 0 37 10.77 9.8 2 iv;e 4.27 0 38 10.73 9.76 2 iv;e 4.52 0 39 10.68 9.72 2 iv;e 4.79 0 40 10.62 9.66 2 iv;e 5.06 0 41 10.55 9.6 2 iv;e 5.33 0 42 10.47 9.53 2 iv;e 5.62 0 43 10.38 9.45 2 iv;e 5.91 0 44 10.28 9.36 2 iv;e 6.21 0 45 10.17 9.25 2 iv;e 6.52 0 46 10.04 9.14 2 iv;e 6.83 0 47 9.89 9 2 iv;e 7.15 0 48 9.73 8.85 2 iv;e 7.48 0 49 9.55 8.69 2 iv;e 7.82 0 50 9.34 8.5 2 iv;e 8.16 0 51 9.11 8.29 2 iv;e 8.51 0 52 8.86 8.06 2 iv;e 8.87 0 53 8.58 7.81 2 iv;e 9.23 0 54 8.27 7.52 2 iv;e 9.61 0 55 7.92 7.21 2 iv;e 9.99 0 56 7.54 6.86 2 iv;e 10.37 0 57 7.12 6.48 2 iv;e 10.77 0 58 6.66 6.06 2 iv;e 11.17 0 59 6.16 5.6 2 iv;e 11.58 0 60 5.6 5.1 2 iv;e 12 0 61 5 4.55 2 iv;e 0 0 3 6 6 3 tea;e 12 0 61 5 5 3 tan;l -7.09 8.15 22 12.77 5.75 22 2.3 gold;e 2.84 6.95 23.6 2 2 2 sun;l -7.01 8.82 23.19 12.85 6.42 23.19 2.3 gold;e 2.92 7.62 24.79 2 2 2 sun;l -6.93 9.49 24.34 12.93 7.1 24.34 2.3 gold;e 3 8.29 25.94 2 2 2 sun;l -6.85 10.16 25.44 13.01 7.77 25.44 2.3 gold;e 3.08 8.96 27.04 2 2 2 sun;l -6.76 10.83 26.49 13.09 8.44 26.49 2.3 gold;e 3.16 9.64 28.09 2 2 2 sun;l -6.68 11.5 27.47 13.17 9.11 27.47 2.3 gold;e 3.24 10.31 29.07 2 2 2 sun;l -6.6 12.18 28.38 13.24 9.78 28.38 2.3 gold;e 3.32 10.98 29.98 2 2 2 sun;l -6.51 12.85 29.2 13.32 10.46 29.2 2.3 gold;e 3.4 11.65 30.8 2 2 2 sun;l -6.41 13.52 29.93 13.39 11.13 29.93 2.3 gold;e 3.49 12.32 31.53 2 2 2 sun;l -6.32 14.19 30.56 13.45 11.8 30.56 2.3 gold;e 3.57 12.99 32.16 2 2 2 sun;l -6.21 14.85 31.08 13.51 12.48 31.08 2.3 gold;e 3.65 13.67 32.68 2 2 2 sun;l -6.1 15.52 31.48 13.56 13.15 31.48 2.3 gold;e 3.73 14.34 33.08 2 2 2 sun;l -5.98 16.19 31.77 13.6 13.83 31.77 2.3 gold;e 3.81 15.01 33.37 2 2 2 sun;l -5.85 16.85 31.93 13.63 14.51 31.93 2.3 gold;e 3.89 15.68 33.53 2 2 2 sun;l -5.7 17.52 31.96 13.64 15.19 31.96 2.3 gold;e 3.97 16.35 33.56 2 2 2 sun;l -5.54 18.18 31.86 13.64 15.87 31.86 2.3 gold;e 4.05 17.02 33.46 2 2 2 sun;l -5.36 18.84 31.62 13.62 16.55 31.62 2.3 gold;e 4.13 17.7 33.22 2 2 2 sun;l -5.15 19.5 31.25 13.58 17.24 31.25 2.3 gold;e 4.21 18.37 32.85 2 2 2 sun;l -4.93 20.15 30.74 13.52 17.93 30.74 2.3 gold;e 4.3 19.04 32.34 2 2 2 sun;l -4.68 20.8 30.09 13.43 18.62 30.09 2.3 gold;e 4.38 19.71 31.69 2 2 2 sun;l -4.4 21.45 29.31 13.32 19.31 29.31 2.3 gold;e 4.46 20.38 30.91 2 2 2 sun;l -4.09 22.09 28.4 13.17 20.01 28.4 2.3 gold;e 4.54 21.05 30 2 2 2 sun;l -3.74 22.73 27.36 12.98 20.72 27.36 2.3 gold;e 4.62 21.72 28.96 2 2 2 sun;l -3.36 23.37 26.19 12.76 21.43 26.19 2.3 gold;e 4.7 22.4 27.79 2 2 2 sun;l -2.93 24 24.9 12.49 22.14 24.9 2.3 gold;e 4.78 23.07 26.5 2 2 2 sun;l -2.45 24.62 23.5 12.18 22.86 23.5 2.3 gold;e 4.86 23.74 25.1 2 2 2 sun;l -1.93 25.24 21.99 11.82 23.58 21.99 2.3 gold;e 4.94 24.41 23.59 2 2 2 sun;l -1.35 25.85 20.37 11.4 24.31 20.37 2.3 gold;e 5.02 25.08 21.97 2 2 2 sun;l -0.71 26.46 18.67 10.92 25.05 18.67 2.3 gold;e 5.11 25.75 20.27 2 2 2 sun;l -0.01 27.05 16.88 10.39 25.8 16.88 2.3 gold;e 5.19 26.43 18.48 2 2 2 sun;l 0.76 27.64 15.02 9.78 26.55 15.02 2.3 gold;e 5.27 27.1 16.62 2 2 2 sun;l 1.6 28.22 13.09 9.1 27.32 13.09 2.3 gold;e 5.35 27.77 14.69 2 2 2 sun;l 2.51 28.79 11.1 8.35 28.09 11.1 2.3 gold;e 5.43 28.44 12.7 2 2 2 sun;l 3.51 29.35 9.07 7.51 28.87 9.07 2.3 gold;e 5.51 29.11 10.67 2 2 2 sun;l 4.6 29.9 7 6.58 29.66 7 2.3 gold;e 5.59 29.78 8.6 2 2 2 sun;e 5.59 29.78 7 2 2 2 tea;l 13.6 3.8 22 1.6 -12.2 22 2.3 gold;e 7.6 -4.2 23.6 2 2 2 sun;l 14.14 3.39 23.19 2.14 -12.61 23.19 2.3 gold;e 8.14 -4.61 24.79 2 2 2 sun;l 14.68 2.99 24.34 2.68 -13.01 24.34 2.3 gold;e 8.68 -5.01 25.94 2 2 2 sun;l 15.22 2.58 25.44 3.22 -13.42 25.44 2.3 gold;e 9.22 -5.42 27.04 2 2 2 sun;l 15.76 2.17 26.49 3.76 -13.82 26.49 2.3 gold;e 9.76 -5.82 28.09 2 2 2 sun;l 16.3 1.77 27.47 4.31 -14.23 27.47 2.3 gold;e 10.31 -6.23 29.07 2 2 2 sun;l 16.84 1.36 28.38 4.85 -14.63 28.38 2.3 gold;e 10.85 -6.64 29.98 2 2 2 sun;l 17.38 0.94 29.2 5.4 -15.03 29.2 2.3 gold;e 11.39 -7.04 30.8 2 2 2 sun;l 17.91 0.53 29.93 5.94 -15.43 29.93 2.3 gold;e 11.93 -7.45 31.53 2 2 2 sun;l 18.44 0.11 30.56 6.5 -15.82 30.56 2.3 gold;e 12.47 -7.85 32.16 2 2 2 sun;l 18.97 -0.31 31.08 7.05 -16.21 31.08 2.3 gold;e 13.01 -8.26 32.68 2 2 2 sun;l 19.49 -0.75 31.48 7.61 -16.59 31.48 2.3 gold;e 13.55 -8.67 33.08 2 2 2 sun;l 20.01 -1.18 31.77 8.18 -16.96 31.77 2.3 gold;e 14.09 -9.07 33.37 2 2 2 sun;l 20.52 -1.63 31.93 8.75 -17.32 31.93 2.3 gold;e 14.63 -9.48 33.53 2 2 2 sun;l 21.02 -2.09 31.96 9.33 -17.68 31.96 2.3 gold;e 15.18 -9.88 33.56 2 2 2 sun;l 21.51 -2.56 31.86 9.92 -18.02 31.86 2.3 gold;e 15.72 -10.29 33.46 2 2 2 sun;l 21.99 -3.05 31.62 10.52 -18.34 31.62 2.3 gold;e 16.26 -10.7 33.22 2 2 2 sun;l 22.46 -3.55 31.25 11.14 -18.65 31.25 2.3 gold;e 16.8 -11.1 32.85 2 2 2 sun;l 22.92 -4.07 30.74 11.76 -18.94 30.74 2.3 gold;e 17.34 -11.51 32.34 2 2 2 sun;l 23.36 -4.62 30.09 12.41 -19.21 30.09 2.3 gold;e 17.88 -11.91 31.69 2 2 2 sun;l 23.78 -5.18 29.31 13.07 -19.46 29.31 2.3 gold;e 18.42 -12.32 30.91 2 2 2 sun;l 24.18 -5.77 28.4 13.75 -19.68 28.4 2.3 gold;e 18.96 -12.73 30 2 2 2 sun;l 24.56 -6.39 27.36 14.45 -19.87 27.36 2.3 gold;e 19.5 -13.13 28.96 2 2 2 sun;l 24.92 -7.05 26.19 15.18 -20.03 26.19 2.3 gold;e 20.05 -13.54 27.79 2 2 2 sun;l 25.25 -7.73 24.9 15.93 -20.15 24.9 2.3 gold;e 20.59 -13.94 26.5 2 2 2 sun;l 25.55 -8.45 23.5 16.71 -20.24 23.5 2.3 gold;e 21.13 -14.35 25.1 2 2 2 sun;l 25.82 -9.22 21.99 17.52 -20.29 21.99 2.3 gold;e 21.67 -14.75 23.59 2 2 2 sun;l 26.06 -10.02 20.37 18.36 -20.3 20.37 2.3 gold;e 22.21 -15.16 21.97 2 2 2 sun;l 26.27 -10.88 18.67 19.23 -20.25 18.67 2.3 gold;e 22.75 -15.57 20.27 2 2 2 sun;l 26.43 -11.78 16.88 20.15 -20.16 16.88 2.3 gold;e 23.29 -15.97 18.48 2 2 2 sun;l 26.56 -12.74 15.02 21.11 -20.01 15.02 2.3 gold;e 23.83 -16.38 16.62 2 2 2 sun;l 26.64 -13.76 13.09 22.11 -19.81 13.09 2.3 gold;e 24.37 -16.78 14.69 2 2 2 sun;l 26.68 -14.84 11.1 23.15 -19.54 11.1 2.3 gold;e 24.92 -17.19 12.7 2 2 2 sun;l 26.67 -15.99 9.07 24.25 -19.21 9.07 2.3 gold;e 25.46 -17.6 10.67 2 2 2 sun;l 26.6 -17.2 7 25.4 -18.8 7 2.3 gold;e 26 -18 8.6 2 2 2 sun;e 26 -18 7 2 2 2 tea;l -0.51 -11.95 22 -8.36 6.45 22 2.3 gold;e -4.44 -2.75 23.6 2 2 2 sun;l -1.13 -12.21 23.19 -8.99 6.18 23.19 2.3 gold;e -5.06 -3.01 24.79 2 2 2 sun;l -1.75 -12.48 24.34 -9.61 5.92 24.34 2.3 gold;e -5.68 -3.28 25.94 2 2 2 sun;l -2.38 -12.74 25.44 -10.23 5.65 25.44 2.3 gold;e -6.3 -3.55 27.04 2 2 2 sun;l -3 -13.01 26.49 -10.85 5.38 26.49 2.3 gold;e -6.93 -3.81 28.09 2 2 2 sun;l -3.62 -13.27 27.47 -11.47 5.12 27.47 2.3 gold;e -7.55 -4.08 29.07 2 2 2 sun;l -4.25 -13.53 28.38 -12.09 4.85 28.38 2.3 gold;e -8.17 -4.34 29.98 2 2 2 sun;l -4.87 -13.79 29.2 -12.71 4.57 29.2 2.3 gold;e -8.79 -4.61 30.8 2 2 2 sun;l -5.5 -14.05 29.93 -13.33 4.3 29.93 2.3 gold;e -9.41 -4.87 31.53 2 2 2 sun;l -6.13 -14.3 30.56 -13.95 4.02 30.56 2.3 gold;e -10.04 -5.14 32.16 2 2 2 sun;l -6.76 -14.54 31.08 -14.56 3.73 31.08 2.3 gold;e -10.66 -5.41 32.68 2 2 2 sun;l -7.39 -14.78 31.48 -15.17 3.43 31.48 2.3 gold;e -11.28 -5.67 33.08 2 2 2 sun;l -8.03 -15.01 31.77 -15.78 3.13 31.77 2.3 gold;e -11.9 -5.94 33.37 2 2 2 sun;l -8.67 -15.22 31.93 -16.38 2.82 31.93 2.3 gold;e -12.53 -6.2 33.53 2 2 2 sun;l -9.32 -15.43 31.96 -16.97 2.49 31.96 2.3 gold;e -13.15 -6.47 33.56 2 2 2 sun;l -9.98 -15.62 31.86 -17.56 2.15 31.86 2.3 gold;e -13.77 -6.73 33.46 2 2 2 sun;l -10.64 -15.79 31.62 -18.15 1.79 31.62 2.3 gold;e -14.39 -7 33.22 2 2 2 sun;l -11.31 -15.94 31.25 -18.72 1.41 31.25 2.3 gold;e -15.01 -7.27 32.85 2 2 2 sun;l -11.99 -16.08 30.74 -19.29 1.02 30.74 2.3 gold;e -15.64 -7.53 32.34 2 2 2 sun;l -12.68 -16.19 30.09 -19.84 0.59 30.09 2.3 gold;e -16.26 -7.8 31.69 2 2 2 sun;l -13.38 -16.27 29.31 -20.38 0.14 29.31 2.3 gold;e -16.88 -8.06 30.91 2 2 2 sun;l -14.09 -16.32 28.4 -20.91 -0.34 28.4 2.3 gold;e -17.5 -8.33 30 2 2 2 sun;l -14.82 -16.34 27.36 -21.43 -0.85 27.36 2.3 gold;e -18.12 -8.59 28.96 2 2 2 sun;l -15.56 -16.32 26.19 -21.93 -1.4 26.19 2.3 gold;e -18.75 -8.86 27.79 2 2 2 sun;l -16.32 -16.27 24.9 -22.42 -1.98 24.9 2.3 gold;e -19.37 -9.13 26.5 2 2 2 sun;l -17.1 -16.17 23.5 -22.88 -2.61 23.5 2.3 gold;e -19.99 -9.39 25.1 2 2 2 sun;l -17.89 -16.02 21.99 -23.33 -3.29 21.99 2.3 gold;e -20.61 -9.66 23.59 2 2 2 sun;l -18.71 -15.83 20.37 -23.76 -4.02 20.37 2.3 gold;e -21.23 -9.92 21.97 2 2 2 sun;l -19.56 -15.58 18.67 -24.16 -4.8 18.67 2.3 gold;e -21.86 -10.19 20.27 2 2 2 sun;l -20.42 -15.27 16.88 -24.54 -5.64 16.88 2.3 gold;e -22.48 -10.45 18.48 2 2 2 sun;l -21.32 -14.9 15.02 -24.89 -6.54 15.02 2.3 gold;e -23.1 -10.72 16.62 2 2 2 sun;l -22.24 -14.46 13.09 -25.21 -7.51 13.09 2.3 gold;e -23.72 -10.98 14.69 2 2 2 sun;l -23.19 -13.95 11.1 -25.5 -8.55 11.1 2.3 gold;e -24.35 -11.25 12.7 2 2 2 sun;l -24.18 -13.37 9.07 -25.76 -9.66 9.07 2.3 gold;e -24.97 -11.52 10.67 2 2 2 sun;l -25.2 -12.7 7 -25.98 -10.86 7 2.3 gold;e -25.59 -11.78 8.6 2 2 2 sun;e -25.59 -11.78 7 2 2 2 tea;e 6 7 42 9 5 9 lime;e -1 10 40 2 1.5 1.2 pink;e 12 10 40 2 1.5 1.2 pink;f 6 43 4 wink","type":["G","V"],"voxelBounds":{"radius":48,"height":82}},
  {"id":277,"key":268,"style":"iron","recipe":"e 0 0 10 17 14 10 lime;f 0 11 5 stern;e 0 0 17 16 14 3 red;t -12 9 18 7 3 0.6 1 steel;t -6 9 18 7 3 0.6 1 steel;t 0 9 18 7 3 0.6 1 steel;t 6 9 18 7 3 0.6 1 steel;t 12 9 18 7 3 0.6 1 steel;e 0 -11 30 17 5 16 moss;e 0 -6 31 15 3 13 red;l -6 -4 32 -7 1 33 1.1 gold;l -6 1 19 -7 2 23 1.1 gold;l 0 -4 28 0 1 29 1.1 gold;l 0 1 19 0 2 24 1.1 gold;l 6 -4 32 7 1 33 1.1 gold;l 6 1 19 7 2 23 1.1 gold;l -12 -8 32 -19 -3 32 1.6 steel;l -12 -6 25 -18 -2 24 1.6 steel;l 12 -8 32 19 -3 32 1.6 steel;l 12 -6 25 18 -2 24 1.6 steel;l -12 -6 41 -12 1 35 2 steel;l -6 -6 41 -6 1 35 2 steel;l 0 -6 41 0 1 35 2 steel;l 6 -6 41 6 1 35 2 steel;l 12 -6 41 12 1 35 2 steel;k 19 -7 17 5 5 5 deep;r 0 -14 12 8 2 y steel;r 0 -17 12 8 2 y steel;r 0 -20 12 8 2 y steel;r 0 -23 12 8 2 y steel;r 0 -26 12 8 2 y steel;r 0 -29 12 8 2 y steel;e 0 4 20 8 6 2 gold;l -15 -7 16 -29 -7 18 3.6 deep;l -29 -7 18 -29 -7 36 3.6 deep;l -29 -7 36 -21 -7 50 3.6 deep;l -21 -7 50 0 -7 53 3.6 deep;r -24 -3 17 7 2 y steel;v -10 -4 50 3 3 7 steel;v -16 -4 47 3 3 7 steel;v -22 -4 44 3 3 7 steel;l 15 -7 16 29 -7 18 3.6 deep;l 29 -7 18 29 -7 36 3.6 deep;l 29 -7 36 21 -7 50 3.6 deep;l 21 -7 50 0 -7 53 3.6 deep;r 24 -3 17 7 2 y steel;v 10 -4 50 3 3 7 steel;v 16 -4 47 3 3 7 steel;v 22 -4 44 3 3 7 steel;a 25 -6 30 20 0 29 2.4 steel","type":["G","M"],"voxelBounds":{"radius":48,"height":82}},
  {"id":278,"key":271,"style":"bolt","recipe":"e 0 -7 12 7 15 7 deep;e 0 8 15 11 9 10 sky;f 0 15 4 grin;a 4 9 10 10 16 9 1.6 deep;a 10 16 9 7 21 11 1.4 deep;a 4 12 21 9 20 26 1.4 deep;a 4 0 12 23 -12 14 2 deep;a 23 -12 14 25 -17 3 1.5 deep;k 25 -17 2 5 6 2 ice;a 4 0 12 23 12 14 2 deep;a 23 12 14 25 17 3 1.5 deep;k 25 17 2 5 6 2 ice;k 25 -30 3 7 2.5 2.2 red;k 25 -30 5 1.4 2 1 gold;k 25 -28 3 6.87 2.5 2.2 red;k 25 -28 5 1.4 2 1 gold;k 25 -26 3 6.73 2.5 2.2 red;k 25 -26 5 1.4 2 1 gold;k 25 -24 3 6.6 2.5 2.2 red;k 25 -24 5 1.4 2 1 gold;k 25 -22 3 6.47 2.5 2.2 red;k 25 -22 5 1.4 2 1 gold;k 25 -20 3 6.33 2.5 2.2 red;k 25 -20 5 1.4 2 1 gold;k 25 -18 3 6.2 2.5 2.2 red;k 25 -18 5 1.4 2 1 gold;k 25 -16 3 6.07 2.5 2.2 red;k 25 -16 5 1.4 2 1 gold;k 25 -14 3 5.93 2.5 2.2 red;k 25 -14 5 1.4 2 1 gold;k 25 -12 3 5.8 2.5 2.2 red;k 25 -12 5 1.4 2 1 gold;k 25 -10 3 5.67 2.5 2.2 red;k 25 -10 5 1.4 2 1 gold;k 25 -8 3 5.53 2.5 2.2 red;k 25 -8 5 1.4 2 1 gold;k 25 -6 3 5.4 2.5 2.2 red;k 25 -6 5 1.4 2 1 gold;k 25 -4 3 5.27 2.5 2.2 red;k 25 -4 5 1.4 2 1 gold;k 25 -2 3 5.13 2.5 2.2 red;k 25 -2 5 1.4 2 1 gold;k 25 0 3 5 2.5 2.2 red;k 25 0 5 1.4 2 1 gold;k 25 2 3 5.13 2.5 2.2 red;k 25 2 5 1.4 2 1 gold;k 25 4 3 5.27 2.5 2.2 red;k 25 4 5 1.4 2 1 gold;k 25 6 3 5.4 2.5 2.2 red;k 25 6 5 1.4 2 1 gold;k 25 8 3 5.53 2.5 2.2 red;k 25 8 5 1.4 2 1 gold;k 25 10 3 5.67 2.5 2.2 red;k 25 10 5 1.4 2 1 gold;k 25 12 3 5.8 2.5 2.2 red;k 25 12 5 1.4 2 1 gold;k 25 14 3 5.93 2.5 2.2 red;k 25 14 5 1.4 2 1 gold;k 25 16 3 6.07 2.5 2.2 red;k 25 16 5 1.4 2 1 gold;k 25 18 3 6.2 2.5 2.2 red;k 25 18 5 1.4 2 1 gold;k 25 20 3 6.33 2.5 2.2 red;k 25 20 5 1.4 2 1 gold;k 25 22 3 6.47 2.5 2.2 red;k 25 22 5 1.4 2 1 gold;k 25 24 3.25 6.6 2.5 2.2 red;k 25 24 5.25 1.4 2 1 gold;k 25 26 4 6.73 2.5 2.2 red;k 25 26 6 1.4 2 1 gold;k 25 28 5.25 6.87 2.5 2.2 red;k 25 28 7.25 1.4 2 1 iv;k 25 30 7 7 2.5 2.2 red;k 25 30 9 1.4 2 1 iv;k 25 32 9.25 5.83 2.5 2.2 red;k 25 32 11.25 1.4 2 1 iv;k 25 34 12 4.67 2.5 2.2 red;k 25 34 14 1.4 2 1 iv;k 25 -17 6 5 6 3 deep;k 25 -16 8 4 3 2 ice;k 25 17 6 5 6 3 deep;k 25 18 8 4 3 2 ice;a 25 -17 3 28 -29 6 1.6 ice;k 28 -29 6 2 3 2 foam;a 25 -17 3 30 -29 9 1.6 ice;k 30 -29 9 2 3 2 foam;a 25 -17 3 32 -29 12 1.6 ice;k 32 -29 12 2 3 2 foam;a 25 -17 3 34 -29 15 1.6 ice;k 34 -29 15 2 3 2 foam;a 24 -20 4 18 -25 10 2.2 ice;k 18 -25 11 3 4 4 foam;a 24 -20 4 15 -25 13 2.2 sky;k 15 -25 14 3 4 4 foam;a 24 -20 4 12 -25 16 2.2 ice;k 12 -25 17 3 4 4 foam;a 24 -20 4 9 -25 19 2.2 sky;k 9 -25 20 3 4 4 foam;a 24 -20 4 6 -25 22 2.2 ice;k 6 -25 23 3 4 4 foam;a 24 21 5 25 33 15 2 gold","type":["W","B"],"voxelBounds":{"radius":48,"height":82}},
  {"id":279,"key":277,"style":"stamp","recipe":"e 0 0 8 16 21 7 slate;e 0 10 12 11 9 10 ash;f 0 12 4 low;k 9 9 14 7 8 6 steel;a 13 10 13 18 -3 7 2.4 slate;e 0 -14 10 10 9 4 steel;e 0 3 16 5 2.3 4 deep;a 4 3 15 15 -1 10 2.1 ash;a 15 -1 10 18 -4 6 1.6 slate;e 0 -1 15.55 4.7 2.3 4 deep;a 4 -1 14.55 14.2 -5 10 2.1 steel;a 14.2 -5 10 17 -8 6 1.6 slate;e 0 -5 15.1 4.4 2.3 4 deep;a 4 -5 14.1 13.4 -9 10 2.1 ash;a 13.4 -9 10 16 -12 6 1.6 slate;e 0 -9 14.65 4.1 2.3 4 deep;a 4 -9 13.65 12.6 -13 10 2.1 steel;a 12.6 -13 10 15 -16 6 1.6 slate;e 0 -13 14.2 3.8 2.3 4 deep;a 4 -13 13.2 11.8 -17 10 2.1 ash;a 11.8 -17 10 14 -20 6 1.6 slate;e 0 -17 13.75 3.5 2.3 4 deep;a 4 -17 12.75 11 -21 10 2.1 steel;a 11 -21 10 13 -24 6 1.6 slate;l -20 -23 7 -20 -23 33.17 4 slate;l -20 -20 10 -20 -20 31.17 4 ash;l -16 -23 7 -16 -23 39.58 4 slate;l -16 -20 10 -16 -20 37.58 4 ash;l -12 -23 7 -12 -23 43.07 4 slate;l -12 -20 10 -12 -20 41.07 4 ash;l -8 -23 7 -8 -23 42.02 4 slate;l -8 -20 10 -8 -20 40.02 4 ash;l -4 -23 7 -4 -23 46.51 4 slate;l -4 -20 10 -4 -20 44.51 4 ash;l 0 -23 7 0 -23 45 4 slate;l 0 -20 10 0 -20 43 4 ash;l 4 -23 7 4 -23 43.49 4 slate;l 4 -20 10 4 -20 41.49 4 ash;l 8 -23 7 8 -23 45.98 4 slate;l 8 -20 10 8 -20 43.98 4 ash;l 12 -23 7 12 -23 40.93 4 slate;l 12 -20 10 12 -20 38.93 4 ash;l 16 -23 7 16 -23 38.42 4 slate;l 16 -20 10 16 -20 36.42 4 ash;l 20 -23 7 20 -23 36.83 4 slate;l 20 -20 10 20 -20 34.83 4 ash;e 12 -15 33 8 2 9 moss;e -13 -15 22 6 2 5 lime;l -21 -11 29 -12 -11 36 2 sea;l -12 -11 36 2 -11 28 2 sea;l 2 -11 28 12 -11 40 2 sea;l 12 -11 40 19 -11 22 2 sea;l -12 -10 36 -12 -10 41 1.15 gold;l -12 -10 36 -16.76 -10 37.55 1.15 gold;l -12 -10 36 -14.94 -10 31.95 1.15 gold;l -12 -10 36 -9.06 -10 31.95 1.15 gold;l -12 -10 36 -7.24 -10 37.55 1.15 gold;e -12 -10 36 2.85 2 2.85 gold;l -12 -16 36 -12 -10 36 2 gold;l 2 -16 28 2 -11 28 2 sea;a 12 4 11 20 -13 6 2.5 steel;a 20 -13 6 14 -25 4 2 deep;e 0 -21 7 9 8 5 ash;e 0 -2 3 28 25 3 sea;k 20 -6 6 3 6 4 sky;k 21 -4 9 3 5 2 foam;k 22 -3 7 3 6 4 sky;k 23 -1 10 3 5 2 foam;k 24 0 8 3 6 4 sky;k 25 2 11 3 5 2 foam;k 26 3 9 3 6 4 sky;k 27 5 12 3 5 2 foam;k 28 6 10 3 6 4 sky;k 29 8 13 3 5 2 foam;k 30 9 11 3 6 4 sky;k 31 11 14 3 5 2 foam;v 11 -12 42 4 3 10 gold","type":["B","R"],"voxelBounds":{"radius":48,"height":82}},
  {"id":280,"key":221,"style":"petal","recipe":"t 0 0 1 12 12 6 0.8 pink;t 0 0 12 24 6 24 0.72 iv;l 0 4 12 0 17 36 2.4 pink;e 0 17 36 4 3 3 iv;l 2.17 3.6 12 9.98 15.32 36 2.4 gum;e 9.98 15.32 36 4 3 3 iv;l 3.91 2.49 12 17.98 10.6 36 2.4 pink;e 17.98 10.6 36 4 3 3 iv;l 4.87 0.89 12 22.42 3.78 36 2.4 gum;e 22.42 3.78 36 4 3 3 iv;l 4.87 -0.89 12 22.42 -3.78 36 2.4 pink;e 22.42 -3.78 36 4 3 3 iv;l 3.91 -2.49 12 17.98 -10.6 36 2.4 gum;e 17.98 -10.6 36 4 3 3 iv;l 2.17 -3.6 12 9.98 -15.32 36 2.4 pink;e 9.98 -15.32 36 4 3 3 iv;l 0 -4 12 0 -17 36 2.4 gum;e 0 -17 36 4 3 3 iv;l -2.17 -3.6 12 -9.98 -15.32 36 2.4 pink;e -9.98 -15.32 36 4 3 3 iv;l -3.91 -2.49 12 -17.98 -10.6 36 2.4 gum;e -17.98 -10.6 36 4 3 3 iv;l -4.87 -0.89 12 -22.42 -3.78 36 2.4 pink;e -22.42 -3.78 36 4 3 3 iv;l -4.87 0.89 12 -22.42 3.78 36 2.4 gum;e -22.42 3.78 36 4 3 3 iv;l -3.91 2.49 12 -17.98 10.6 36 2.4 pink;e -17.98 10.6 36 4 3 3 iv;l -2.17 3.6 12 -9.98 15.32 36 2.4 gum;e -9.98 15.32 36 4 3 3 iv;l 0 6 13 -13 7 5 2.8 berry;r -7 7 13 5 2 y red;l -10 0 33 -31 0 54 4 moss;l -16 3 34 -34 4 41 3 lime;l 0 6 13 13 7 5 2.8 berry;r 7 7 13 5 2 y red;l 10 0 33 31 0 54 4 moss;l 16 3 34 34 4 41 3 lime;e 0 8 13 4 3 4 gold;l 0 0 21 0 -6 60 2 moss;e 0 -6 66 5 5 5 red;e 5.71 -6 61.85 5 5 5 red;e 3.53 -6 55.15 5 5 5 red;e -3.53 -6 55.15 5 5 5 red;e -5.71 -6 61.85 5 5 5 red;e 0 -2 60 4 3 4 gold;l 0 0 21 -13 -6 53 2 moss;e -13 -6 59 5 5 5 gum;e -7.29 -6 54.85 5 5 5 gum;e -9.47 -6 48.15 5 5 5 gum;e -16.53 -6 48.15 5 5 5 gum;e -18.71 -6 54.85 5 5 5 gum;e -13 -2 53 4 3 4 gold;l 0 0 21 13 -6 53 2 moss;e 13 -6 59 5 5 5 berry;e 18.71 -6 54.85 5 5 5 berry;e 16.53 -6 48.15 5 5 5 berry;e 9.47 -6 48.15 5 5 5 berry;e 7.29 -6 54.85 5 5 5 berry;e 13 -2 53 4 3 4 gold;l 0 0 21 -21 4 43 2 moss;e -21 4 49 5 5 5 berry;e -15.29 4 44.85 5 5 5 berry;e -17.47 4 38.15 5 5 5 berry;e -24.53 4 38.15 5 5 5 berry;e -26.71 4 44.85 5 5 5 berry;e -21 8 43 4 3 4 gold;l 0 0 21 21 4 43 2 moss;e 21 4 49 5 5 5 gum;e 26.71 4 44.85 5 5 5 gum;e 24.53 4 38.15 5 5 5 gum;e 17.47 4 38.15 5 5 5 gum;e 15.29 4 44.85 5 5 5 gum;e 21 8 43 4 3 4 gold;l 0 0 21 0 8 47 2 moss;e 0 8 53 5 5 5 red;e 5.71 8 48.85 5 5 5 red;e 3.53 8 42.15 5 5 5 red;e -3.53 8 42.15 5 5 5 red;e -5.71 8 48.85 5 5 5 red;e 0 12 47 4 3 4 gold;l 0 0 21 -10 12 39 2 moss;e -10 12 45 5 5 5 berry;e -4.29 12 40.85 5 5 5 berry;e -6.47 12 34.15 5 5 5 berry;e -13.53 12 34.15 5 5 5 berry;e -15.71 12 40.85 5 5 5 berry;e -10 16 39 4 3 4 gold;l 0 0 21 10 12 39 2 moss;e 10 12 45 5 5 5 gum;e 15.71 12 40.85 5 5 5 gum;e 13.53 12 34.15 5 5 5 gum;e 6.47 12 34.15 5 5 5 gum;e 4.29 12 40.85 5 5 5 gum;e 10 16 39 4 3 4 gold;e 0 16 27 11 7 9 iv;k 7 21 25 2 1.5 1 pink;f 0 27 4 wink","type":["G","W"],"voxelBounds":{"radius":48,"height":82}},
  {"id":281,"key":261,"style":"leaf","recipe":"k 7 0 10 4 6 9 iv;k 5 0 22 8 9 10 iv;f 0 22 4 grin;k 13 -3 23 6 3 9 pink;b 0 9 5 18 9 4 4 ice;e 11 10 10 5 5 2 gold;l 0 -10 5 -24 -12 23 5 apr;l 0 -10 5 -18 -12 30 5 pink;l 0 -10 5 -12 -12 35 5 apr;l 0 -10 5 -6 -12 38 5 pink;l 0 -10 5 0 -12 39 5 apr;l 0 -10 5 6 -12 38 5 pink;l 0 -10 5 12 -12 35 5 apr;l 0 -10 5 18 -12 30 5 pink;l 0 -10 5 24 -12 23 5 apr;e -13 12 14 6 6 6 foam;a 6 0 16 16 8 12 3 iv;e -18 6 18 10 5 12 ice;k 17 6 8 6 6 4 foam;r 15 10 16 6 2 y sun;l 0 -13 7 -30 -15 29 4 pink;l 0 -13 7 -24 -15 38 4 iv;l 0 -13 7 -18 -15 45 4 pink;l 0 -13 7 -12 -15 50 4 iv;l 0 -13 7 -6 -15 53 4 pink;l 0 -13 7 0 -15 54 4 iv;l 0 -13 7 6 -15 53 4 pink;l 0 -13 7 12 -15 50 4 iv;l 0 -13 7 18 -15 45 4 pink;l 0 -13 7 24 -15 38 4 iv;l 0 -13 7 30 -15 29 4 pink;e 20 0 5 6 5 3 apr;e 16.83 7.03 5 6 5 3 apr;e 8.31 11.83 5 6 5 3 apr;e -2.85 12.87 5 6 5 3 apr;e -13.1 9.82 5 6 5 3 apr;e -19.19 3.66 5 6 5 3 apr;e -19.19 -3.66 5 6 5 3 apr;e -13.1 -9.82 5 6 5 3 apr;e -2.85 -12.87 5 6 5 3 apr;e 8.31 -11.83 5 6 5 3 apr;e 16.83 -7.03 5 6 5 3 apr;e -17 9 20 8 8 8 foam;e 0 -8 55.84 2.76 1.92 2.76 pink;e -3.65 -8 53.19 2.76 1.92 2.76 pink;e -2.26 -8 48.89 2.76 1.92 2.76 pink;e 2.26 -8 48.89 2.76 1.92 2.76 pink;e 3.65 -8 53.19 2.76 1.92 2.76 pink;e 0 -6.44 52 2.28 2.28 2.28 sun","type":["Y"],"voxelBounds":{"radius":48,"height":82}},
  {"id":282,"key":291,"style":"spiral","recipe":"t 0 0 0 18 14 19 1 tea;e 0 15 12 11 6 9 gold;f 0 12 4 doze;e 0 0 18 18 18 3 gold;r 0 0 20 18 2 z wood;e -12 0 21 2 4 1 wood;e -11 4 21 2 1.5 1.2 clay;e -14 -10 21 3 3 2 sun;e -6 -6 21 2 4 1 wood;e -5 -2 21 2 1.5 1.2 clay;e -7 -10 21 3 3 2 sun;e 0 0 21 2 4 1 wood;e 1 4 21 2 1.5 1.2 clay;e 0 -10 21 3 3 2 sun;e 6 6 21 2 4 1 wood;e 7 10 21 2 1.5 1.2 clay;e 7 -10 21 3 3 2 sun;e 12 0 21 2 4 1 wood;e 13 4 21 2 1.5 1.2 clay;e 14 -10 21 3 3 2 sun;e 0 -9 31 23 3 23 plum;r 0 -6 31 23 2 y gold;l -17 -5 32 -6 -5 42 1 iv;l -6 -5 42 7 -5 36 1 iv;l 7 -5 36 13 -5 22 1 iv;l -17 -5 32 -17 -5 36 0.92 sun;l -17 -5 32 -20.8 -5 33.24 0.92 sun;l -17 -5 32 -19.35 -5 28.76 0.92 sun;l -17 -5 32 -14.65 -5 28.76 0.92 sun;l -17 -5 32 -13.2 -5 33.24 0.92 sun;e -17 -5 32 2.28 2 2.28 sun;l -6 -5 42 -6 -5 46 0.92 sun;l -6 -5 42 -9.8 -5 43.24 0.92 sun;l -6 -5 42 -8.35 -5 38.76 0.92 sun;l -6 -5 42 -3.65 -5 38.76 0.92 sun;l -6 -5 42 -2.2 -5 43.24 0.92 sun;e -6 -5 42 2.28 2 2.28 sun;l 7 -5 36 7 -5 40 0.92 sun;l 7 -5 36 3.2 -5 37.24 0.92 sun;l 7 -5 36 4.65 -5 32.76 0.92 sun;l 7 -5 36 9.35 -5 32.76 0.92 sun;l 7 -5 36 10.8 -5 37.24 0.92 sun;e 7 -5 36 2.28 2 2.28 sun;l 13 -5 22 13 -5 26 0.92 sun;l 13 -5 22 9.2 -5 23.24 0.92 sun;l 13 -5 22 10.65 -5 18.76 0.92 sun;l 13 -5 22 15.35 -5 18.76 0.92 sun;l 13 -5 22 16.8 -5 23.24 0.92 sun;e 13 -5 22 2.28 2 2.28 sun;l -12 -8 19 -21 -6 25 2 wood;l -21 -6 25 -21 -5 34 2 wood;e -21 -5 35 5 4 6 gold;e -24 -5 40 1.8 1.8 1.8 tea;e -21 -5 41 1.8 1.8 1.8 tea;e -18 -5 40 1.8 1.8 1.8 tea;l 12 -8 19 21 -6 25 2 wood;l 21 -6 25 21 -5 34 2 wood;e 21 -5 35 5 4 6 gold;e 18 -5 40 1.8 1.8 1.8 tea;e 21 -5 41 1.8 1.8 1.8 tea;e 24 -5 40 1.8 1.8 1.8 tea;v 26 -9 31 3 2 8 gold;v 22.52 -9 44 3 2 4 gold;v 13 -9 53.52 3 2 4 gold;v 0 -9 57 3 2 8 gold;v -13 -9 53.52 3 2 4 gold;v -22.52 -9 44 3 2 4 gold;v -26 -9 31 3 2 8 gold;v -22.52 -9 18 3 2 4 gold;v -13 -9 8.48 3 2 4 gold;v 0 -9 5 3 2 8 gold;v 13 -9 8.48 3 2 4 gold;v 22.52 -9 18 3 2 4 gold;r 0 -10 31 27 1.6 y steel;l 0 -8 61 0 -8 67 1.38 iv;l 0 -8 61 -5.71 -8 62.85 1.38 iv;l 0 -8 61 -3.53 -8 56.15 1.38 iv;l 0 -8 61 3.53 -8 56.15 1.38 iv;l 0 -8 61 5.71 -8 62.85 1.38 iv;e 0 -8 61 3.42 2 3.42 iv","type":["D","S"],"voxelBounds":{"radius":48,"height":82}},
  {"id":283,"key":238,"style":"spiral","recipe":"l 0 0 2 0 0 32 2.8 iv;e 0 0 46 2.1 5 2.1 pink;e 0 0 46 1.5 5 1.5 pink;e 0 0 46 1.5 5 1.5 pink;e 0 0 46 1.5 5 1.5 pink;e 0 0 46 1.5 5 1.5 pink;e 0 0 46 1.5 5 1.5 pink;e 0 0 46 1.5 5 1.5 pink;e 0 0 46 1.5 5 1.5 pink;e 0 0 46 1.5 5 1.5 pink;e 0 0 46 1.5 5 1.5 pink;e 0.34 0 46.02 2.1 5 2.1 pink;e 0.34 0 46.02 1.5 5 1.5 pink;e 0.33 0 46.07 1.5 5 1.5 pink;e 0.32 0 46.11 1.5 5 1.5 pink;e 0.3 0 46.16 1.5 5 1.5 pink;e 0.27 0 46.2 1.5 5 1.5 pink;e 0.24 0 46.23 1.5 5 1.5 pink;e 0.21 0 46.26 1.5 5 1.5 pink;e 0.17 0 46.29 1.5 5 1.5 pink;e 0.13 0 46.31 1.5 5 1.5 pink;e 0.67 0 46.08 2.1 5 2.1 pink;e 0.67 0 46.08 1.5 5 1.5 pink;e 0.65 0 46.17 1.5 5 1.5 pink;e 0.62 0 46.26 1.5 5 1.5 pink;e 0.58 0 46.35 1.5 5 1.5 pink;e 0.52 0 46.42 1.5 5 1.5 pink;e 0.46 0 46.49 1.5 5 1.5 pink;e 0.39 0 46.55 1.5 5 1.5 pink;e 0.31 0 46.6 1.5 5 1.5 pink;e 0.22 0 46.64 1.5 5 1.5 pink;e 1 0 46.18 2.1 5 2.1 pink;e 1 0 46.18 1.5 5 1.5 pink;e 0.96 0 46.32 1.5 5 1.5 pink;e 0.91 0 46.45 1.5 5 1.5 pink;e 0.84 0 46.57 1.5 5 1.5 pink;e 0.75 0 46.68 1.5 5 1.5 pink;e 0.65 0 46.78 1.5 5 1.5 pink;e 0.53 0 46.86 1.5 5 1.5 pink;e 0.4 0 46.93 1.5 5 1.5 pink;e 0.27 0 46.98 1.5 5 1.5 pink;e 1.31 0 46.32 2.1 5 2.1 pink;e 1.31 0 46.32 1.5 5 1.5 pink;e 1.25 0 46.5 1.5 5 1.5 pink;e 1.17 0 46.67 1.5 5 1.5 pink;e 1.07 0 46.83 1.5 5 1.5 pink;e 0.94 0 46.97 1.5 5 1.5 pink;e 0.8 0 47.09 1.5 5 1.5 pink;e 0.64 0 47.19 1.5 5 1.5 pink;e 0.46 0 47.27 1.5 5 1.5 pink;e 0.28 0 47.32 1.5 5 1.5 pink;e 1.61 0 46.5 2.1 5 2.1 pink;e 1.61 0 46.5 1.5 5 1.5 pink;e 1.53 0 46.72 1.5 5 1.5 pink;e 1.41 0 46.92 1.5 5 1.5 pink;e 1.27 0 47.11 1.5 5 1.5 pink;e 1.1 0 47.28 1.5 5 1.5 pink;e 0.91 0 47.42 1.5 5 1.5 pink;e 0.7 0 47.53 1.5 5 1.5 pink;e 0.48 0 47.62 1.5 5 1.5 pink;e 0.25 0 47.67 1.5 5 1.5 pink;e 1.9 0 46.71 2.1 5 2.1 pink;e 1.9 0 46.71 1.5 5 1.5 pink;e 1.78 0 46.97 1.5 5 1.5 pink;e 1.62 0 47.21 1.5 5 1.5 pink;e 1.44 0 47.42 1.5 5 1.5 pink;e 1.23 0 47.61 1.5 5 1.5 pink;e 0.99 0 47.77 1.5 5 1.5 pink;e 0.73 0 47.89 1.5 5 1.5 pink;e 0.46 0 47.97 1.5 5 1.5 pink;e 0.18 0 48.02 1.5 5 1.5 pink;e 2.16 0 46.96 2.1 5 2.1 pink;e 2.16 0 46.96 1.5 5 1.5 pink;e 2 0 47.25 1.5 5 1.5 pink;e 1.81 0 47.52 1.5 5 1.5 pink;e 1.58 0 47.76 1.5 5 1.5 pink;e 1.32 0 47.96 1.5 5 1.5 pink;e 1.03 0 48.13 1.5 5 1.5 pink;e 0.72 0 48.25 1.5 5 1.5 pink;e 0.4 0 48.33 1.5 5 1.5 pink;e 0.07 0 48.36 1.5 5 1.5 pink;e 2.39 0 47.25 2.1 5 2.1 pink;e 2.39 0 47.25 1.5 5 1.5 pink;e 2.2 0 47.57 1.5 5 1.5 pink;e 1.96 0 47.86 1.5 5 1.5 pink;e 1.68 0 48.11 1.5 5 1.5 pink;e 1.37 0 48.33 1.5 5 1.5 pink;e 1.03 0 48.5 1.5 5 1.5 pink;e 0.67 0 48.62 1.5 5 1.5 pink;e 0.3 0 48.68 1.5 5 1.5 pink;e -0.08 0 48.7 1.5 5 1.5 pink;e 2.61 0 47.56 2.1 5 2.1 pink;e 2.61 0 47.56 1.5 5 1.5 pink;e 2.36 0 47.91 1.5 5 1.5 pink;e 2.07 0 48.22 1.5 5 1.5 pink;e 1.74 0 48.49 1.5 5 1.5 pink;e 1.38 0 48.71 1.5 5 1.5 pink;e 0.99 0 48.87 1.5 5 1.5 pink;e 0.58 0 48.98 1.5 5 1.5 pink;e 0.15 0 49.03 1.5 5 1.5 pink;e -0.27 0 49.03 1.5 5 1.5 pink;e 2.79 0 47.91 2.1 5 2.1 pink;e 2.79 0 47.91 1.5 5 1.5 pink;e 2.49 0 48.28 1.5 5 1.5 pink;e 2.15 0 48.6 1.5 5 1.5 pink;e 1.77 0 48.88 1.5 5 1.5 pink;e 1.35 0 49.09 1.5 5 1.5 pink;e 0.9 0 49.25 1.5 5 1.5 pink;e 0.44 0 49.35 1.5 5 1.5 pink;e -0.03 0 49.37 1.5 5 1.5 pink;e -0.5 0 49.34 1.5 5 1.5 pink;e 2.93 0 48.28 2.1 5 2.1 pink;e 2.93 0 48.28 1.5 5 1.5 pink;e 2.59 0 48.66 1.5 5 1.5 pink;e 2.19 0 49 1.5 5 1.5 pink;e 1.75 0 49.27 1.5 5 1.5 pink;e 1.28 0 49.49 1.5 5 1.5 pink;e 0.78 0 49.63 1.5 5 1.5 pink;e 0.26 0 49.7 1.5 5 1.5 pink;e -0.26 0 49.7 1.5 5 1.5 pink;e -0.77 0 49.63 1.5 5 1.5 pink;e 3.04 0 48.67 2.1 5 2.1 pink;e 3.04 0 48.67 1.5 5 1.5 pink;e 2.64 0 49.07 1.5 5 1.5 pink;e 2.19 0 49.41 1.5 5 1.5 pink;e 1.69 0 49.68 1.5 5 1.5 pink;e 1.16 0 49.88 1.5 5 1.5 pink;e 0.61 0 50 1.5 5 1.5 pink;e 0.04 0 50.05 1.5 5 1.5 pink;e -0.52 0 50.02 1.5 5 1.5 pink;e -1.08 0 49.9 1.5 5 1.5 pink;e 3.12 0 49.09 2.1 5 2.1 pink;e 3.12 0 49.09 1.5 5 1.5 pink;e 2.66 0 49.49 1.5 5 1.5 pink;e 2.14 0 49.83 1.5 5 1.5 pink;e 1.59 0 50.09 1.5 5 1.5 pink;e 1 0 50.27 1.5 5 1.5 pink;e 0.4 0 50.37 1.5 5 1.5 pink;e -0.22 0 50.38 1.5 5 1.5 pink;e -0.83 0 50.31 1.5 5 1.5 pink;e -1.42 0 50.15 1.5 5 1.5 pink;e 3.15 0 49.52 2.1 5 2.1 pink;e 3.15 0 49.52 1.5 5 1.5 pink;e 2.63 0 49.92 1.5 5 1.5 pink;e 2.06 0 50.25 1.5 5 1.5 pink;e 1.44 0 50.5 1.5 5 1.5 pink;e 0.8 0 50.66 1.5 5 1.5 pink;e 0.15 0 50.72 1.5 5 1.5 pink;e -0.51 0 50.7 1.5 5 1.5 pink;e -1.17 0 50.58 1.5 5 1.5 pink;e -1.79 0 50.37 1.5 5 1.5 pink;e 3.15 0 49.97 2.1 5 2.1 pink;e 3.15 0 49.97 1.5 5 1.5 pink;e 2.56 0 50.37 1.5 5 1.5 pink;e 1.93 0 50.68 1.5 5 1.5 pink;e 1.26 0 50.9 1.5 5 1.5 pink;e 0.56 0 51.03 1.5 5 1.5 pink;e -0.15 0 51.06 1.5 5 1.5 pink;e -0.85 0 50.99 1.5 5 1.5 pink;e -1.54 0 50.82 1.5 5 1.5 pink;e -2.2 0 50.56 1.5 5 1.5 pink;e 3.1 0 50.42 2.1 5 2.1 pink;e 3.1 0 50.42 1.5 5 1.5 pink;e 2.45 0 50.81 1.5 5 1.5 pink;e 1.75 0 51.11 1.5 5 1.5 pink;e 1.02 0 51.3 1.5 5 1.5 pink;e 0.27 0 51.39 1.5 5 1.5 pink;e -0.48 0 51.38 1.5 5 1.5 pink;e -1.23 0 51.26 1.5 5 1.5 pink;e -1.95 0 51.04 1.5 5 1.5 pink;e -2.63 0 50.71 1.5 5 1.5 pink;e 3 0 50.89 2.1 5 2.1 pink;e 3 0 50.89 1.5 5 1.5 pink;e 2.29 0 51.26 1.5 5 1.5 pink;e 1.53 0 51.53 1.5 5 1.5 pink;e 0.75 0 51.69 1.5 5 1.5 pink;e -0.05 0 51.74 1.5 5 1.5 pink;e -0.85 0 51.67 1.5 5 1.5 pink;e -1.64 0 51.5 1.5 5 1.5 pink;e -2.39 0 51.22 1.5 5 1.5 pink;e -3.09 0 50.83 1.5 5 1.5 pink;e 2.86 0 51.36 2.1 5 2.1 pink;e 2.86 0 51.36 1.5 5 1.5 pink;e 2.09 0 51.71 1.5 5 1.5 pink;e 1.27 0 51.94 1.5 5 1.5 pink;e 0.43 0 52.06 1.5 5 1.5 pink;e -0.42 0 52.06 1.5 5 1.5 pink;e -1.26 0 51.94 1.5 5 1.5 pink;e -2.08 0 51.71 1.5 5 1.5 pink;e -2.85 0 51.36 1.5 5 1.5 pink;e -3.58 0 50.91 1.5 5 1.5 pink;e 2.68 0 51.83 2.1 5 2.1 pink;e 2.68 0 51.83 1.5 5 1.5 pink;e 1.84 0 52.14 1.5 5 1.5 pink;e 0.96 0 52.34 1.5 5 1.5 pink;e 0.07 0 52.41 1.5 5 1.5 pink;e -0.83 0 52.36 1.5 5 1.5 pink;e -1.71 0 52.18 1.5 5 1.5 pink;e -2.55 0 51.88 1.5 5 1.5 pink;e -3.35 0 51.47 1.5 5 1.5 pink;e -4.08 0 50.95 1.5 5 1.5 pink;e 2.45 0 52.29 2.1 5 2.1 pink;e 2.45 0 52.29 1.5 5 1.5 pink;e 1.54 0 52.57 1.5 5 1.5 pink;e 0.61 0 52.72 1.5 5 1.5 pink;e -0.33 0 52.74 1.5 5 1.5 pink;e -1.27 0 52.63 1.5 5 1.5 pink;e -2.18 0 52.39 1.5 5 1.5 pink;e -3.05 0 52.02 1.5 5 1.5 pink;e -3.86 0 51.54 1.5 5 1.5 pink;e -4.6 0 50.94 1.5 5 1.5 pink;e 2.17 0 52.75 2.1 5 2.1 pink;e 2.17 0 52.75 1.5 5 1.5 pink;e 1.2 0 52.98 1.5 5 1.5 pink;e 0.22 0 53.08 1.5 5 1.5 pink;e -0.77 0 53.05 1.5 5 1.5 pink;e -1.75 0 52.87 1.5 5 1.5 pink;e -2.69 0 52.56 1.5 5 1.5 pink;e -3.58 0 52.12 1.5 5 1.5 pink;e -4.4 0 51.56 1.5 5 1.5 pink;e -5.13 0 50.89 1.5 5 1.5 pink;e 1.84 0 53.19 2.1 5 2.1 pink;e 1.84 0 53.19 1.5 5 1.5 pink;e 0.82 0 53.38 1.5 5 1.5 pink;e -0.22 0 53.42 1.5 5 1.5 pink;e -1.25 0 53.32 1.5 5 1.5 pink;e -2.26 0 53.07 1.5 5 1.5 pink;e -3.22 0 52.69 1.5 5 1.5 pink;e -4.13 0 52.17 1.5 5 1.5 pink;e -4.95 0 51.54 1.5 5 1.5 pink;e -5.67 0 50.79 1.5 5 1.5 pink;e 1.47 0 53.62 2.1 5 2.1 pink;e 1.47 0 53.62 1.5 5 1.5 pink;e 0.39 0 53.75 1.5 5 1.5 pink;e -0.69 0 53.73 1.5 5 1.5 pink;e -1.76 0 53.56 1.5 5 1.5 pink;e -2.8 0 53.24 1.5 5 1.5 pink;e -3.78 0 52.78 1.5 5 1.5 pink;e -4.69 0 52.18 1.5 5 1.5 pink;e -5.51 0 51.47 1.5 5 1.5 pink;e -6.22 0 50.65 1.5 5 1.5 pink;e 1.06 0 54.03 2.1 5 2.1 pink;e 1.06 0 54.03 1.5 5 1.5 pink;e -0.07 0 54.1 1.5 5 1.5 pink;e -1.2 0 54.01 1.5 5 1.5 pink;e -2.31 0 53.76 1.5 5 1.5 pink;e -3.37 0 53.37 1.5 5 1.5 pink;e -4.37 0 52.82 1.5 5 1.5 pink;e -5.27 0 52.15 1.5 5 1.5 pink;e -6.08 0 51.35 1.5 5 1.5 pink;e -6.77 0 50.45 1.5 5 1.5 pink;e 0.6 0 54.42 2.1 5 2.1 pink;e 0.6 0 54.42 1.5 5 1.5 pink;e -0.58 0 54.42 1.5 5 1.5 pink;e -1.75 0 54.25 1.5 5 1.5 pink;e -2.89 0 53.93 1.5 5 1.5 pink;e -3.96 0 53.45 1.5 5 1.5 pink;e -4.97 0 52.82 1.5 5 1.5 pink;e -5.87 0 52.06 1.5 5 1.5 pink;e -6.66 0 51.18 1.5 5 1.5 pink;e -7.32 0 50.2 1.5 5 1.5 pink;e 0.09 0 54.77 2.1 5 2.1 pink;e 0.09 0 54.77 1.5 5 1.5 pink;e -1.13 0 54.7 1.5 5 1.5 pink;e -2.33 0 54.46 1.5 5 1.5 pink;e -3.49 0 54.05 1.5 5 1.5 pink;e -4.58 0 53.48 1.5 5 1.5 pink;e -5.58 0 52.77 1.5 5 1.5 pink;e -6.47 0 51.93 1.5 5 1.5 pink;e -7.23 0 50.97 1.5 5 1.5 pink;e -7.86 0 49.91 1.5 5 1.5 pink;e -0.45 0 55.1 2.1 5 2.1 pink;e -0.45 0 55.1 1.5 5 1.5 pink;e -1.71 0 54.95 1.5 5 1.5 pink;e -2.95 0 54.62 1.5 5 1.5 pink;e -4.12 0 54.13 1.5 5 1.5 pink;e -5.21 0 53.47 1.5 5 1.5 pink;e -6.21 0 52.67 1.5 5 1.5 pink;e -7.08 0 51.74 1.5 5 1.5 pink;e -7.81 0 50.7 1.5 5 1.5 pink;e -8.39 0 49.56 1.5 5 1.5 pink;e -1.03 0 55.39 2.1 5 2.1 pink;e -1.03 0 55.39 1.5 5 1.5 pink;e -2.33 0 55.16 1.5 5 1.5 pink;e -3.59 0 54.74 1.5 5 1.5 pink;e -4.77 0 54.16 1.5 5 1.5 pink;e -5.86 0 53.41 1.5 5 1.5 pink;e -6.84 0 52.52 1.5 5 1.5 pink;e -7.68 0 51.5 1.5 5 1.5 pink;e -8.38 0 50.38 1.5 5 1.5 pink;e -8.9 0 49.17 1.5 5 1.5 pink;e -1.65 0 55.65 2.1 5 2.1 pink;e -1.65 0 55.65 1.5 5 1.5 pink;e -2.98 0 55.32 1.5 5 1.5 pink;e -4.25 0 54.82 1.5 5 1.5 pink;e -5.44 0 54.14 1.5 5 1.5 pink;e -6.52 0 53.3 1.5 5 1.5 pink;e -7.48 0 52.32 1.5 5 1.5 pink;e -8.28 0 51.21 1.5 5 1.5 pink;e -8.93 0 50.01 1.5 5 1.5 pink;e -9.4 0 48.72 1.5 5 1.5 pink;e -2.3 0 55.86 2.1 5 2.1 pink;e -2.3 0 55.86 1.5 5 1.5 pink;e -3.65 0 55.44 1.5 5 1.5 pink;e -4.94 0 54.84 1.5 5 1.5 pink;e -6.12 0 54.07 1.5 5 1.5 pink;e -7.19 0 53.13 1.5 5 1.5 pink;e -8.11 0 52.06 1.5 5 1.5 pink;e -8.88 0 50.87 1.5 5 1.5 pink;e -9.47 0 49.58 1.5 5 1.5 pink;e -9.88 0 48.23 1.5 5 1.5 pink;e -2.98 0 56.03 2.1 5 2.1 pink;e -2.98 0 56.03 1.5 5 1.5 pink;e -4.35 0 55.51 1.5 5 1.5 pink;e -5.64 0 54.81 1.5 5 1.5 pink;e -6.81 0 53.94 1.5 5 1.5 pink;e -7.85 0 52.91 1.5 5 1.5 pink;e -8.74 0 51.75 1.5 5 1.5 pink;e -9.46 0 50.47 1.5 5 1.5 pink;e -9.99 0 49.11 1.5 5 1.5 pink;e -10.33 0 47.68 1.5 5 1.5 pink;e -3.7 0 56.15 2.1 5 2.1 pink;e -3.7 0 56.15 1.5 5 1.5 pink;e -5.08 0 55.53 1.5 5 1.5 pink;e -6.36 0 54.73 1.5 5 1.5 pink;e -7.51 0 53.76 1.5 5 1.5 pink;e -8.52 0 52.64 1.5 5 1.5 pink;e -9.36 0 51.38 1.5 5 1.5 pink;e -10.02 0 50.02 1.5 5 1.5 pink;e -10.49 0 48.58 1.5 5 1.5 pink;e -10.74 0 47.1 1.5 5 1.5 pink;e -4.43 0 56.22 2.1 5 2.1 pink;e -4.43 0 56.22 1.5 5 1.5 pink;e -5.81 0 55.5 1.5 5 1.5 pink;e -7.08 0 54.6 1.5 5 1.5 pink;e -8.21 0 53.52 1.5 5 1.5 pink;e -9.18 0 52.3 1.5 5 1.5 pink;e -9.97 0 50.96 1.5 5 1.5 pink;e -10.57 0 49.52 1.5 5 1.5 pink;e -10.95 0 48.01 1.5 5 1.5 pink;e -11.13 0 46.46 1.5 5 1.5 pink;e -5.19 0 56.23 2.1 5 2.1 pink;e -5.19 0 56.23 1.5 5 1.5 pink;e -6.57 0 55.41 1.5 5 1.5 pink;e -7.82 0 54.4 1.5 5 1.5 pink;e -8.91 0 53.23 1.5 5 1.5 pink;e -9.83 0 51.92 1.5 5 1.5 pink;e -10.56 0 50.49 1.5 5 1.5 pink;e -11.08 0 48.97 1.5 5 1.5 pink;e -11.39 0 47.39 1.5 5 1.5 pink;e -11.47 0 45.79 1.5 5 1.5 pink;e -5.96 0 56.2 2.1 5 2.1 pink;e -5.96 0 56.2 1.5 5 1.5 pink;e -7.33 0 55.26 1.5 5 1.5 pink;e -8.55 0 54.15 1.5 5 1.5 pink;e -9.6 0 52.88 1.5 5 1.5 pink;e -10.47 0 51.47 1.5 5 1.5 pink;e -11.13 0 49.96 1.5 5 1.5 pink;e -11.57 0 48.37 1.5 5 1.5 pink;e -11.79 0 46.73 1.5 5 1.5 pink;e -11.78 0 45.07 1.5 5 1.5 pink;e -6.75 0 56.1 2.1 5 2.1 pink;e -6.75 0 56.1 1.5 5 1.5 pink;e -8.1 0 55.06 1.5 5 1.5 pink;e -9.28 0 53.84 1.5 5 1.5 pink;e -10.28 0 52.47 1.5 5 1.5 pink;e -11.09 0 50.97 1.5 5 1.5 pink;e -11.67 0 49.38 1.5 5 1.5 pink;e -12.03 0 47.71 1.5 5 1.5 pink;e -12.15 0 46.02 1.5 5 1.5 pink;e -12.03 0 44.32 1.5 5 1.5 pink;e -7.55 0 55.95 2.1 5 2.1 pink;e -7.55 0 55.95 1.5 5 1.5 pink;e -8.86 0 54.8 1.5 5 1.5 pink;e -10 0 53.47 1.5 5 1.5 pink;e -10.95 0 52 1.5 5 1.5 pink;e -11.68 0 50.42 1.5 5 1.5 pink;e -12.18 0 48.74 1.5 5 1.5 pink;e -12.45 0 47.02 1.5 5 1.5 pink;e -12.47 0 45.27 1.5 5 1.5 pink;e -12.24 0 43.54 1.5 5 1.5 pink;e -8.35 0 55.73 2.1 5 2.1 pink;e -8.35 0 55.73 1.5 5 1.5 pink;e -9.63 0 54.47 1.5 5 1.5 pink;e -10.72 0 53.05 1.5 5 1.5 pink;e -11.59 0 51.48 1.5 5 1.5 pink;e -12.25 0 49.81 1.5 5 1.5 pink;e -12.66 0 48.06 1.5 5 1.5 pink;e -12.82 0 46.28 1.5 5 1.5 pink;e -12.74 0 44.48 1.5 5 1.5 pink;e -12.4 0 42.72 1.5 5 1.5 pink;e -9.16 0 55.46 2.1 5 2.1 pink;e -9.16 0 55.46 1.5 5 1.5 pink;e -10.39 0 54.09 1.5 5 1.5 pink;e -11.41 0 52.56 1.5 5 1.5 pink;e -12.22 0 50.9 1.5 5 1.5 pink;e -12.78 0 49.15 1.5 5 1.5 pink;e -13.09 0 47.33 1.5 5 1.5 pink;e -13.15 0 45.49 1.5 5 1.5 pink;e -12.95 0 43.66 1.5 5 1.5 pink;e -12.5 0 41.88 1.5 5 1.5 pink;e -9.95 0 55.12 2.1 5 2.1 pink;e -9.95 0 55.12 1.5 5 1.5 pink;e -11.13 0 53.64 1.5 5 1.5 pink;e -12.09 0 52.01 1.5 5 1.5 pink;e -12.81 0 50.27 1.5 5 1.5 pink;e -13.28 0 48.44 1.5 5 1.5 pink;e -13.49 0 46.56 1.5 5 1.5 pink;e -13.43 0 44.67 1.5 5 1.5 pink;e -13.12 0 42.81 1.5 5 1.5 pink;e -12.54 0 41.01 1.5 5 1.5 pink;e -10.75 0 54.72 2.1 5 2.1 pink;e -10.75 0 54.72 1.5 5 1.5 pink;e -11.86 0 53.13 1.5 5 1.5 pink;e -12.74 0 51.41 1.5 5 1.5 pink;e -13.37 0 49.58 1.5 5 1.5 pink;e -13.74 0 47.68 1.5 5 1.5 pink;e -13.84 0 45.75 1.5 5 1.5 pink;e -13.66 0 43.82 1.5 5 1.5 pink;e -13.23 0 41.93 1.5 5 1.5 pink;e -12.53 0 40.13 1.5 5 1.5 pink;e -11.52 0 54.25 2.1 5 2.1 pink;e -11.52 0 54.25 1.5 5 1.5 pink;e -12.56 0 52.57 1.5 5 1.5 pink;e -13.36 0 50.75 1.5 5 1.5 pink;e -13.89 0 48.84 1.5 5 1.5 pink;e -14.15 0 46.87 1.5 5 1.5 pink;e -14.13 0 44.89 1.5 5 1.5 pink;e -13.84 0 42.93 1.5 5 1.5 pink;e -13.27 0 41.03 1.5 5 1.5 pink;e -12.45 0 39.22 1.5 5 1.5 pink;e -12.28 0 53.73 2.1 5 2.1 pink;e -12.28 0 53.73 1.5 5 1.5 pink;e -13.24 0 51.94 1.5 5 1.5 pink;e -13.94 0 50.03 1.5 5 1.5 pink;e -14.37 0 48.05 1.5 5 1.5 pink;e -14.51 0 46.02 1.5 5 1.5 pink;e -14.37 0 44 1.5 5 1.5 pink;e -13.95 0 42.01 1.5 5 1.5 pink;e -13.26 0 40.1 1.5 5 1.5 pink;e -12.31 0 38.31 1.5 5 1.5 pink;e -13.02 0 53.14 2.1 5 2.1 pink;e -13.02 0 53.14 1.5 5 1.5 pink;e -13.89 0 51.25 1.5 5 1.5 pink;e -14.49 0 49.26 1.5 5 1.5 pink;e -14.8 0 47.21 1.5 5 1.5 pink;e -14.82 0 45.13 1.5 5 1.5 pink;e -14.56 0 43.07 1.5 5 1.5 pink;e -14.01 0 41.07 1.5 5 1.5 pink;e -13.18 0 39.16 1.5 5 1.5 pink;e -12.1 0 37.39 1.5 5 1.5 pink;e -13.73 0 52.49 2.1 5 2.1 pink;e -13.73 0 52.49 1.5 5 1.5 pink;e -14.5 0 50.51 1.5 5 1.5 pink;e -14.99 0 48.44 1.5 5 1.5 pink;e -15.18 0 46.33 1.5 5 1.5 pink;e -15.08 0 44.21 1.5 5 1.5 pink;e -14.68 0 42.12 1.5 5 1.5 pink;e -14 0 40.11 1.5 5 1.5 pink;e -13.04 0 38.21 1.5 5 1.5 pink;e -11.82 0 36.47 1.5 5 1.5 pink;e -14.41 0 51.78 2.1 5 2.1 pink;e -14.41 0 51.78 1.5 5 1.5 pink;e -15.07 0 49.71 1.5 5 1.5 pink;e -15.44 0 47.57 1.5 5 1.5 pink;e -15.51 0 45.4 1.5 5 1.5 pink;e -15.28 0 43.24 1.5 5 1.5 pink;e -14.74 0 41.14 1.5 5 1.5 pink;e -13.92 0 39.13 1.5 5 1.5 pink;e -12.83 0 37.25 1.5 5 1.5 pink;e -11.48 0 35.55 1.5 5 1.5 pink;e -15.05 0 51.01 2.1 5 2.1 pink;e -15.05 0 51.01 1.5 5 1.5 pink;e -15.6 0 48.86 1.5 5 1.5 pink;e -15.85 0 46.66 1.5 5 1.5 pink;e -15.79 0 44.44 1.5 5 1.5 pink;e -15.41 0 42.25 1.5 5 1.5 pink;e -14.74 0 40.14 1.5 5 1.5 pink;e -13.78 0 38.14 1.5 5 1.5 pink;e -12.55 0 36.29 1.5 5 1.5 pink;e -11.07 0 34.64 1.5 5 1.5 pink;e -15.65 0 50.19 2.1 5 2.1 pink;e -15.65 0 50.19 1.5 5 1.5 pink;e -16.08 0 47.96 1.5 5 1.5 pink;e -16.2 0 45.7 1.5 5 1.5 pink;e -16 0 43.44 1.5 5 1.5 pink;e -15.48 0 41.24 1.5 5 1.5 pink;e -14.67 0 39.12 1.5 5 1.5 pink;e -13.56 0 37.14 1.5 5 1.5 pink;e -12.2 0 35.34 1.5 5 1.5 pink;e -10.59 0 33.74 1.5 5 1.5 pink;e -16.2 0 49.31 2.1 5 2.1 pink;e -16.2 0 49.31 1.5 5 1.5 pink;e -16.51 0 47.02 1.5 5 1.5 pink;e -16.49 0 44.7 1.5 5 1.5 pink;e -16.14 0 42.42 1.5 5 1.5 pink;e -15.49 0 40.2 1.5 5 1.5 pink;e -14.53 0 38.09 1.5 5 1.5 pink;e -13.28 0 36.15 1.5 5 1.5 pink;e -11.78 0 34.39 1.5 5 1.5 pink;e -10.04 0 32.86 1.5 5 1.5 pink;e -16.71 0 48.38 2.1 5 2.1 pink;e -16.71 0 48.38 1.5 5 1.5 pink;e -16.87 0 46.03 1.5 5 1.5 pink;e -16.71 0 43.67 1.5 5 1.5 pink;e -16.23 0 41.36 1.5 5 1.5 pink;e -15.42 0 39.14 1.5 5 1.5 pink;e -14.31 0 37.06 1.5 5 1.5 pink;e -12.92 0 35.15 1.5 5 1.5 pink;e -11.28 0 33.45 1.5 5 1.5 pink;e -9.42 0 32 1.5 5 1.5 pink;e -17.16 0 47.4 2.1 5 2.1 pink;e -17.16 0 47.4 1.5 5 1.5 pink;e -17.18 0 45 1.5 5 1.5 pink;e -16.87 0 42.61 1.5 5 1.5 pink;e -16.24 0 40.29 1.5 5 1.5 pink;e -15.28 0 38.08 1.5 5 1.5 pink;e -14.02 0 36.02 1.5 5 1.5 pink;e -12.5 0 34.16 1.5 5 1.5 pink;e -10.72 0 32.53 1.5 5 1.5 pink;e -8.74 0 31.17 1.5 5 1.5 pink;e -17.55 0 46.38 2.1 5 2.1 pink;e -17.55 0 46.38 1.5 5 1.5 pink;e -17.43 0 43.93 1.5 5 1.5 pink;e -16.97 0 41.52 1.5 5 1.5 pink;e -16.18 0 39.19 1.5 5 1.5 pink;e -15.07 0 37 1.5 5 1.5 pink;e -13.66 0 34.99 1.5 5 1.5 pink;e -11.99 0 33.19 1.5 5 1.5 pink;e -10.09 0 31.64 1.5 5 1.5 pink;e -7.99 0 30.37 1.5 5 1.5 pink;e -17.87 0 45.31 2.1 5 2.1 pink;e -17.87 0 45.31 1.5 5 1.5 pink;e -17.6 0 42.83 1.5 5 1.5 pink;e -16.99 0 40.4 1.5 5 1.5 pink;e -16.04 0 38.08 1.5 5 1.5 pink;e -14.78 0 35.92 1.5 5 1.5 pink;e -13.23 0 33.96 1.5 5 1.5 pink;e -11.42 0 32.23 1.5 5 1.5 pink;e -9.39 0 30.77 1.5 5 1.5 pink;e -7.17 0 29.61 1.5 5 1.5 pink;e -18.14 0 44.21 2.1 5 2.1 pink;e -18.14 0 44.21 1.5 5 1.5 pink;e -17.71 0 41.7 1.5 5 1.5 pink;e -16.94 0 39.27 1.5 5 1.5 pink;e -15.83 0 36.97 1.5 5 1.5 pink;e -14.42 0 34.85 1.5 5 1.5 pink;e -12.72 0 32.95 1.5 5 1.5 pink;e -10.77 0 31.3 1.5 5 1.5 pink;e -8.62 0 29.94 1.5 5 1.5 pink;e -6.29 0 28.89 1.5 5 1.5 pink;e -18.33 0 43.07 2.1 5 2.1 pink;e -18.33 0 43.07 1.5 5 1.5 pink;e -17.74 0 40.54 1.5 5 1.5 pink;e -16.81 0 38.12 1.5 5 1.5 pink;e -15.54 0 35.85 1.5 5 1.5 pink;e -13.97 0 33.78 1.5 5 1.5 pink;e -12.13 0 31.95 1.5 5 1.5 pink;e -10.05 0 30.4 1.5 5 1.5 pink;e -7.78 0 29.15 1.5 5 1.5 pink;e -5.35 0 28.23 1.5 5 1.5 pink;e -18.45 0 41.9 2.1 5 2.1 pink;e -18.45 0 41.9 1.5 5 1.5 pink;e -17.7 0 39.37 1.5 5 1.5 pink;e -16.6 0 36.97 1.5 5 1.5 pink;e -15.18 0 34.74 1.5 5 1.5 pink;e -13.46 0 32.73 1.5 5 1.5 pink;e -11.47 0 30.98 1.5 5 1.5 pink;e -9.27 0 29.53 1.5 5 1.5 pink;e -6.88 0 28.4 1.5 5 1.5 pink;e -4.35 0 27.61 1.5 5 1.5 pink;e -18.5 0 40.71 2.1 5 2.1 pink;e -18.5 0 40.71 1.5 5 1.5 pink;e -17.58 0 38.18 1.5 5 1.5 pink;e -16.32 0 35.81 1.5 5 1.5 pink;e -14.73 0 33.63 1.5 5 1.5 pink;e -12.86 0 31.7 1.5 5 1.5 pink;e -10.74 0 30.04 1.5 5 1.5 pink;e -8.41 0 28.7 1.5 5 1.5 pink;e -5.91 0 27.69 1.5 5 1.5 pink;e -3.3 0 27.05 1.5 5 1.5 pink;e -18.46 0 39.5 2.1 5 2.1 pink;e -18.46 0 39.5 1.5 5 1.5 pink;e -17.38 0 36.99 1.5 5 1.5 pink;e -15.95 0 34.65 1.5 5 1.5 pink;e -14.21 0 32.54 1.5 5 1.5 pink;e -12.19 0 30.69 1.5 5 1.5 pink;e -9.94 0 29.13 1.5 5 1.5 pink;e -7.49 0 27.91 1.5 5 1.5 pink;e -4.89 0 27.05 1.5 5 1.5 pink;e -2.2 0 26.55 1.5 5 1.5 pink;e -18.35 0 38.27 2.1 5 2.1 pink;e -18.35 0 38.27 1.5 5 1.5 pink;e -17.1 0 35.79 1.5 5 1.5 pink;e -15.5 0 33.5 1.5 5 1.5 pink;e -13.61 0 31.46 1.5 5 1.5 pink;e -11.45 0 29.71 1.5 5 1.5 pink;e -9.06 0 28.27 1.5 5 1.5 pink;e -6.5 0 27.18 1.5 5 1.5 pink;e -3.81 0 26.45 1.5 5 1.5 pink;e -1.04 0 26.11 1.5 5 1.5 pink;e -18.16 0 37.04 2.1 5 2.1 pink;e -18.16 0 37.04 1.5 5 1.5 pink;e -16.73 0 34.59 1.5 5 1.5 pink;e -14.98 0 32.37 1.5 5 1.5 pink;e -12.93 0 30.41 1.5 5 1.5 pink;e -10.63 0 28.76 1.5 5 1.5 pink;e -8.12 0 27.45 1.5 5 1.5 pink;e -5.45 0 26.5 1.5 5 1.5 pink;e -2.67 0 25.93 1.5 5 1.5 pink;e 0.15 0 25.75 1.5 5 1.5 pink;e -17.88 0 35.8 2.1 5 2.1 pink;e -17.88 0 35.8 1.5 5 1.5 pink;e -16.28 0 33.4 1.5 5 1.5 pink;e -14.37 0 31.25 1.5 5 1.5 pink;e -12.17 0 29.39 1.5 5 1.5 pink;e -9.73 0 27.86 1.5 5 1.5 pink;e -7.11 0 26.68 1.5 5 1.5 pink;e -4.34 0 25.88 1.5 5 1.5 pink;e -1.49 0 25.47 1.5 5 1.5 pink;e 1.39 0 25.46 1.5 5 1.5 pink;e -17.52 0 34.56 2.1 5 2.1 pink;e -17.52 0 34.56 1.5 5 1.5 pink;e -15.75 0 32.23 1.5 5 1.5 pink;e -13.68 0 30.16 1.5 5 1.5 pink;e -11.33 0 28.41 1.5 5 1.5 pink;e -8.77 0 27 1.5 5 1.5 pink;e -6.03 0 25.96 1.5 5 1.5 pink;e -3.18 0 25.32 1.5 5 1.5 pink;e -0.26 0 25.08 1.5 5 1.5 pink;e 2.66 0 25.25 1.5 5 1.5 pink;e -17.07 0 33.33 2.1 5 2.1 pink;e -17.07 0 33.33 1.5 5 1.5 pink;e -15.14 0 31.07 1.5 5 1.5 pink;e -12.91 0 29.1 1.5 5 1.5 pink;e -10.42 0 27.47 1.5 5 1.5 pink;e -7.74 0 26.19 1.5 5 1.5 pink;e -4.9 0 25.31 1.5 5 1.5 pink;e -1.96 0 24.83 1.5 5 1.5 pink;e 1.01 0 24.76 1.5 5 1.5 pink;e 3.97 0 25.11 1.5 5 1.5 pink;e -16.54 0 32.11 2.1 5 2.1 pink;e -16.54 0 32.11 1.5 5 1.5 pink;e -14.44 0 29.94 1.5 5 1.5 pink;e -12.06 0 28.08 1.5 5 1.5 pink;e -9.44 0 26.57 1.5 5 1.5 pink;e -6.64 0 25.45 1.5 5 1.5 pink;e -3.71 0 24.72 1.5 5 1.5 pink;e -0.7 0 24.41 1.5 5 1.5 pink;e 2.32 0 24.52 1.5 5 1.5 pink;e 5.29 0 25.06 1.5 5 1.5 pink;e -15.93 0 30.91 2.1 5 2.1 pink;e -15.93 0 30.91 1.5 5 1.5 pink;e -13.66 0 28.84 1.5 5 1.5 pink;e -11.14 0 27.1 1.5 5 1.5 pink;e -8.39 0 25.73 1.5 5 1.5 pink;e -5.48 0 24.76 1.5 5 1.5 pink;e -2.46 0 24.2 1.5 5 1.5 pink;e 0.61 0 24.07 1.5 5 1.5 pink;e 3.66 0 24.37 1.5 5 1.5 pink;e 6.64 0 25.09 1.5 5 1.5 pink;e -15.22 0 29.74 2.1 5 2.1 pink;e -15.22 0 29.74 1.5 5 1.5 pink;e -12.8 0 27.77 1.5 5 1.5 pink;e -10.14 0 26.16 1.5 5 1.5 pink;e -7.27 0 24.94 1.5 5 1.5 pink;e -4.26 0 24.14 1.5 5 1.5 pink;e -1.17 0 23.76 1.5 5 1.5 pink;e 1.95 0 23.81 1.5 5 1.5 pink;e 5.03 0 24.3 1.5 5 1.5 pink;e 8.01 0 25.21 1.5 5 1.5 pink;e -14.44 0 28.59 2.1 5 2.1 pink;e -14.44 0 28.59 1.5 5 1.5 pink;e -11.87 0 26.75 1.5 5 1.5 pink;e -9.06 0 25.28 1.5 5 1.5 pink;e -6.08 0 24.22 1.5 5 1.5 pink;e -2.98 0 23.59 1.5 5 1.5 pink;e 0.17 0 23.39 1.5 5 1.5 pink;e 3.33 0 23.63 1.5 5 1.5 pink;e 6.41 0 24.32 1.5 5 1.5 pink;e 9.38 0 25.42 1.5 5 1.5 pink;e -13.57 0 27.49 2.1 5 2.1 pink;e -13.57 0 27.49 1.5 5 1.5 pink;e -10.85 0 25.78 1.5 5 1.5 pink;e -7.92 0 24.46 1.5 5 1.5 pink;e -4.84 0 23.57 1.5 5 1.5 pink;e -1.66 0 23.11 1.5 5 1.5 pink;e 1.55 0 23.1 1.5 5 1.5 pink;e 4.73 0 23.54 1.5 5 1.5 pink;e 7.82 0 24.42 1.5 5 1.5 pink;e 10.75 0 25.72 1.5 5 1.5 pink;e -12.61 0 26.42 2.1 5 2.1 pink;e -12.61 0 26.42 1.5 5 1.5 pink;e -9.76 0 24.86 1.5 5 1.5 pink;e -6.71 0 23.7 1.5 5 1.5 pink;e -3.54 0 22.98 1.5 5 1.5 pink;e -0.29 0 22.71 1.5 5 1.5 pink;e 2.96 0 22.9 1.5 5 1.5 pink;e 6.16 0 23.54 1.5 5 1.5 pink;e 9.23 0 24.62 1.5 5 1.5 pink;e 12.12 0 26.12 1.5 5 1.5 pink;e -11.58 0 25.41 2.1 5 2.1 pink;e -11.58 0 25.41 1.5 5 1.5 pink;e -8.6 0 23.99 1.5 5 1.5 pink;e -5.44 0 23.01 1.5 5 1.5 pink;e -2.18 0 22.48 1.5 5 1.5 pink;e 1.12 0 22.4 1.5 5 1.5 pink;e 4.41 0 22.79 1.5 5 1.5 pink;e 7.6 0 23.63 1.5 5 1.5 pink;e 10.65 0 24.91 1.5 5 1.5 pink;e 13.49 0 26.6 1.5 5 1.5 pink;e -10.47 0 24.45 2.1 5 2.1 pink;e -10.47 0 24.45 1.5 5 1.5 pink;e -7.36 0 23.2 1.5 5 1.5 pink;e -4.11 0 22.39 1.5 5 1.5 pink;e -0.78 0 22.05 1.5 5 1.5 pink;e 2.57 0 22.18 1.5 5 1.5 pink;e 5.87 0 22.77 1.5 5 1.5 pink;e 9.06 0 23.82 1.5 5 1.5 pink;e 12.06 0 25.3 1.5 5 1.5 pink;e 14.84 0 27.18 1.5 5 1.5 pink;e -9.29 0 23.55 2.1 5 2.1 pink;e -9.29 0 23.55 1.5 5 1.5 pink;e -6.07 0 22.47 1.5 5 1.5 pink;e -2.73 0 21.85 1.5 5 1.5 pink;e 0.67 0 21.71 1.5 5 1.5 pink;e 4.05 0 22.04 1.5 5 1.5 pink;e 7.36 0 22.84 1.5 5 1.5 pink;e 10.52 0 24.09 1.5 5 1.5 pink;e 13.47 0 25.78 1.5 5 1.5 pink;e 16.16 0 27.85 1.5 5 1.5 pink;e -8.04 0 22.71 2.1 5 2.1 pink;e -8.04 0 22.71 1.5 5 1.5 pink;e -4.71 0 21.82 1.5 5 1.5 pink;e -1.29 0 21.4 1.5 5 1.5 pink;e 2.16 0 21.46 1.5 5 1.5 pink;e 5.56 0 22 1.5 5 1.5 pink;e 8.85 0 23.01 1.5 5 1.5 pink;e 11.98 0 24.47 1.5 5 1.5 pink;e 14.86 0 26.35 1.5 5 1.5 pink;e 17.46 0 28.62 1.5 5 1.5 pink;e -6.72 0 21.95 2.1 5 2.1 pink;e -6.72 0 21.95 1.5 5 1.5 pink;e -3.3 0 21.24 1.5 5 1.5 pink;e 0.19 0 21.03 1.5 5 1.5 pink;e 3.67 0 21.3 1.5 5 1.5 pink;e 7.08 0 22.05 1.5 5 1.5 pink;e 10.36 0 23.27 1.5 5 1.5 pink;e 13.43 0 24.94 1.5 5 1.5 pink;e 16.23 0 27.02 1.5 5 1.5 pink;e 18.72 0 29.47 1.5 5 1.5 pink;e -5.34 0 21.26 2.1 5 2.1 pink;e -5.34 0 21.26 1.5 5 1.5 pink;e -1.83 0 20.75 1.5 5 1.5 pink;e 1.71 0 20.75 1.5 5 1.5 pink;e 5.22 0 21.23 1.5 5 1.5 pink;e 8.62 0 22.2 1.5 5 1.5 pink;e 11.86 0 23.64 1.5 5 1.5 pink;e 14.86 0 25.51 1.5 5 1.5 pink;e 17.58 0 27.79 1.5 5 1.5 pink;e 19.95 0 30.42 1.5 5 1.5 pink;e -3.89 0 20.65 2.1 5 2.1 pink;e -3.89 0 20.65 1.5 5 1.5 pink;e -0.32 0 20.35 1.5 5 1.5 pink;e 3.26 0 20.56 1.5 5 1.5 pink;e 6.78 0 21.26 1.5 5 1.5 pink;e 10.17 0 22.45 1.5 5 1.5 pink;e 13.35 0 24.1 1.5 5 1.5 pink;e 16.28 0 26.18 1.5 5 1.5 pink;e 18.89 0 28.64 1.5 5 1.5 pink;e 21.12 0 31.45 1.5 5 1.5 pink;e -2.4 0 20.12 2.1 5 2.1 pink;e -2.4 0 20.12 1.5 5 1.5 pink;e 1.24 0 20.04 1.5 5 1.5 pink;e 4.85 0 20.47 1.5 5 1.5 pink;e 8.36 0 21.39 1.5 5 1.5 pink;e 11.71 0 22.8 1.5 5 1.5 pink;e 14.84 0 24.66 1.5 5 1.5 pink;e 17.67 0 26.94 1.5 5 1.5 pink;e 20.16 0 29.59 1.5 5 1.5 pink;e 22.25 0 32.57 1.5 5 1.5 pink;e -0.85 0 19.69 2.1 5 2.1 pink;e -0.85 0 19.69 1.5 5 1.5 pink;e 2.83 0 19.83 1.5 5 1.5 pink;e 6.45 0 20.48 1.5 5 1.5 pink;e 9.95 0 21.63 1.5 5 1.5 pink;e 13.25 0 23.25 1.5 5 1.5 pink;e 16.3 0 25.33 1.5 5 1.5 pink;e 19.02 0 27.8 1.5 5 1.5 pink;e 21.38 0 30.64 1.5 5 1.5 pink;e 23.31 0 33.77 1.5 5 1.5 pink;e 0.74 0 19.35 2.1 5 2.1 pink;e 0.74 0 19.35 1.5 5 1.5 pink;e 4.45 0 19.71 1.5 5 1.5 pink;e 8.07 0 20.59 1.5 5 1.5 pink;e 11.54 0 21.96 1.5 5 1.5 pink;e 14.78 0 23.81 1.5 5 1.5 pink;e 17.73 0 26.09 1.5 5 1.5 pink;e 20.34 0 28.76 1.5 5 1.5 pink;e 22.54 0 31.77 1.5 5 1.5 pink;e 24.31 0 35.05 1.5 5 1.5 pink;e 2.36 0 19.1 2.1 5 2.1 pink;e 2.36 0 19.1 1.5 5 1.5 pink;e 6.09 0 19.7 1.5 5 1.5 pink;e 9.7 0 20.8 1.5 5 1.5 pink;e 13.12 0 22.4 1.5 5 1.5 pink;e 16.29 0 24.47 1.5 5 1.5 pink;e 19.13 0 26.95 1.5 5 1.5 pink;e 21.61 0 29.81 1.5 5 1.5 pink;e 23.65 0 32.98 1.5 5 1.5 pink;e 25.24 0 36.41 1.5 5 1.5 pink;e 0 0 46 2.1 5 2.1 iv;e 0 0 46 1.5 5 1.5 iv;e 0 0 46 1.5 5 1.5 iv;e 0 0 46 1.5 5 1.5 iv;e 0 0 46 1.5 5 1.5 iv;e 0 0 46 1.5 5 1.5 iv;e 0 0 46 1.5 5 1.5 iv;e 0 0 46 1.5 5 1.5 iv;e 0 0 46 1.5 5 1.5 iv;e 0 0 46 1.5 5 1.5 iv;e 0.08 0 46.33 2.1 5 2.1 iv;e 0.08 0 46.33 1.5 5 1.5 iv;e 0.04 0 46.34 1.5 5 1.5 iv;e -0.01 0 46.34 1.5 5 1.5 iv;e -0.06 0 46.33 1.5 5 1.5 iv;e -0.1 0 46.32 1.5 5 1.5 iv;e -0.15 0 46.3 1.5 5 1.5 iv;e -0.19 0 46.28 1.5 5 1.5 iv;e -0.22 0 46.25 1.5 5 1.5 iv;e -0.26 0 46.22 1.5 5 1.5 iv;e 0.13 0 46.66 2.1 5 2.1 iv;e 0.13 0 46.66 1.5 5 1.5 iv;e 0.04 0 46.67 1.5 5 1.5 iv;e -0.06 0 46.67 1.5 5 1.5 iv;e -0.15 0 46.66 1.5 5 1.5 iv;e -0.24 0 46.63 1.5 5 1.5 iv;e -0.33 0 46.59 1.5 5 1.5 iv;e -0.41 0 46.54 1.5 5 1.5 iv;e -0.48 0 46.48 1.5 5 1.5 iv;e -0.54 0 46.41 1.5 5 1.5 iv;e 0.14 0 47 2.1 5 2.1 iv;e 0.14 0 47 1.5 5 1.5 iv;e -0.01 0 47.01 1.5 5 1.5 iv;e -0.15 0 47 1.5 5 1.5 iv;e -0.29 0 46.97 1.5 5 1.5 iv;e -0.42 0 46.92 1.5 5 1.5 iv;e -0.54 0 46.85 1.5 5 1.5 iv;e -0.66 0 46.77 1.5 5 1.5 iv;e -0.76 0 46.67 1.5 5 1.5 iv;e -0.84 0 46.56 1.5 5 1.5 iv;e 0.1 0 47.35 2.1 5 2.1 iv;e 0.1 0 47.35 1.5 5 1.5 iv;e -0.09 0 47.35 1.5 5 1.5 iv;e -0.28 0 47.32 1.5 5 1.5 iv;e -0.46 0 47.27 1.5 5 1.5 iv;e -0.63 0 47.19 1.5 5 1.5 iv;e -0.79 0 47.09 1.5 5 1.5 iv;e -0.94 0 46.97 1.5 5 1.5 iv;e -1.06 0 46.83 1.5 5 1.5 iv;e -1.17 0 46.68 1.5 5 1.5 iv;e 0.02 0 47.69 2.1 5 2.1 iv;e 0.02 0 47.69 1.5 5 1.5 iv;e -0.21 0 47.67 1.5 5 1.5 iv;e -0.44 0 47.63 1.5 5 1.5 iv;e -0.67 0 47.55 1.5 5 1.5 iv;e -0.88 0 47.44 1.5 5 1.5 iv;e -1.07 0 47.31 1.5 5 1.5 iv;e -1.24 0 47.14 1.5 5 1.5 iv;e -1.39 0 46.96 1.5 5 1.5 iv;e -1.51 0 46.76 1.5 5 1.5 iv;e -0.09 0 48.02 2.1 5 2.1 iv;e -0.09 0 48.02 1.5 5 1.5 iv;e -0.37 0 47.99 1.5 5 1.5 iv;e -0.65 0 47.92 1.5 5 1.5 iv;e -0.91 0 47.81 1.5 5 1.5 iv;e -1.15 0 47.66 1.5 5 1.5 iv;e -1.37 0 47.49 1.5 5 1.5 iv;e -1.57 0 47.28 1.5 5 1.5 iv;e -1.73 0 47.05 1.5 5 1.5 iv;e -1.86 0 46.8 1.5 5 1.5 iv;e -0.25 0 48.35 2.1 5 2.1 iv;e -0.25 0 48.35 1.5 5 1.5 iv;e -0.58 0 48.29 1.5 5 1.5 iv;e -0.89 0 48.19 1.5 5 1.5 iv;e -1.19 0 48.04 1.5 5 1.5 iv;e -1.46 0 47.86 1.5 5 1.5 iv;e -1.7 0 47.64 1.5 5 1.5 iv;e -1.92 0 47.38 1.5 5 1.5 iv;e -2.09 0 47.1 1.5 5 1.5 iv;e -2.22 0 46.8 1.5 5 1.5 iv;e -0.45 0 48.66 2.1 5 2.1 iv;e -0.45 0 48.66 1.5 5 1.5 iv;e -0.81 0 48.57 1.5 5 1.5 iv;e -1.17 0 48.44 1.5 5 1.5 iv;e -1.49 0 48.25 1.5 5 1.5 iv;e -1.79 0 48.02 1.5 5 1.5 iv;e -2.06 0 47.75 1.5 5 1.5 iv;e -2.28 0 47.44 1.5 5 1.5 iv;e -2.46 0 47.11 1.5 5 1.5 iv;e -2.59 0 46.76 1.5 5 1.5 iv;e -0.68 0 48.96 2.1 5 2.1 iv;e -0.68 0 48.96 1.5 5 1.5 iv;e -1.09 0 48.84 1.5 5 1.5 iv;e -1.47 0 48.66 1.5 5 1.5 iv;e -1.83 0 48.43 1.5 5 1.5 iv;e -2.15 0 48.15 1.5 5 1.5 iv;e -2.43 0 47.83 1.5 5 1.5 iv;e -2.66 0 47.47 1.5 5 1.5 iv;e -2.84 0 47.08 1.5 5 1.5 iv;e -2.96 0 46.68 1.5 5 1.5 iv;e -0.95 0 49.24 2.1 5 2.1 iv;e -0.95 0 49.24 1.5 5 1.5 iv;e -1.4 0 49.07 1.5 5 1.5 iv;e -1.81 0 48.85 1.5 5 1.5 iv;e -2.19 0 48.57 1.5 5 1.5 iv;e -2.53 0 48.24 1.5 5 1.5 iv;e -2.81 0 47.86 1.5 5 1.5 iv;e -3.05 0 47.45 1.5 5 1.5 iv;e -3.22 0 47.01 1.5 5 1.5 iv;e -3.33 0 46.55 1.5 5 1.5 iv;e -1.26 0 49.49 2.1 5 2.1 iv;e -1.26 0 49.49 1.5 5 1.5 iv;e -1.73 0 49.28 1.5 5 1.5 iv;e -2.18 0 49.01 1.5 5 1.5 iv;e -2.57 0 48.68 1.5 5 1.5 iv;e -2.92 0 48.29 1.5 5 1.5 iv;e -3.21 0 47.86 1.5 5 1.5 iv;e -3.44 0 47.39 1.5 5 1.5 iv;e -3.6 0 46.9 1.5 5 1.5 iv;e -3.69 0 46.39 1.5 5 1.5 iv;e -1.6 0 49.72 2.1 5 2.1 iv;e -1.6 0 49.72 1.5 5 1.5 iv;e -2.1 0 49.46 1.5 5 1.5 iv;e -2.57 0 49.13 1.5 5 1.5 iv;e -2.98 0 48.74 1.5 5 1.5 iv;e -3.33 0 48.3 1.5 5 1.5 iv;e -3.62 0 47.81 1.5 5 1.5 iv;e -3.84 0 47.29 1.5 5 1.5 iv;e -3.98 0 46.74 1.5 5 1.5 iv;e -4.05 0 46.18 1.5 5 1.5 iv;e -1.97 0 49.92 2.1 5 2.1 iv;e -1.97 0 49.92 1.5 5 1.5 iv;e -2.5 0 49.61 1.5 5 1.5 iv;e -2.98 0 49.22 1.5 5 1.5 iv;e -3.4 0 48.77 1.5 5 1.5 iv;e -3.75 0 48.27 1.5 5 1.5 iv;e -4.03 0 47.73 1.5 5 1.5 iv;e -4.23 0 47.15 1.5 5 1.5 iv;e -4.35 0 46.55 1.5 5 1.5 iv;e -4.39 0 45.93 1.5 5 1.5 iv;e -2.37 0 50.09 2.1 5 2.1 iv;e -2.37 0 50.09 1.5 5 1.5 iv;e -2.92 0 49.71 1.5 5 1.5 iv;e -3.41 0 49.27 1.5 5 1.5 iv;e -3.83 0 48.76 1.5 5 1.5 iv;e -4.18 0 48.2 1.5 5 1.5 iv;e -4.45 0 47.6 1.5 5 1.5 iv;e -4.63 0 46.96 1.5 5 1.5 iv;e -4.72 0 46.3 1.5 5 1.5 iv;e -4.71 0 45.64 1.5 5 1.5 iv;e -2.8 0 50.22 2.1 5 2.1 iv;e -2.8 0 50.22 1.5 5 1.5 iv;e -3.36 0 49.79 1.5 5 1.5 iv;e -3.86 0 49.28 1.5 5 1.5 iv;e -4.28 0 48.71 1.5 5 1.5 iv;e -4.61 0 48.09 1.5 5 1.5 iv;e -4.86 0 47.42 1.5 5 1.5 iv;e -5.01 0 46.73 1.5 5 1.5 iv;e -5.06 0 46.02 1.5 5 1.5 iv;e -5.02 0 45.32 1.5 5 1.5 iv;e -3.25 0 50.31 2.1 5 2.1 iv;e -3.25 0 50.31 1.5 5 1.5 iv;e -3.82 0 49.82 1.5 5 1.5 iv;e -4.32 0 49.24 1.5 5 1.5 iv;e -4.73 0 48.61 1.5 5 1.5 iv;e -5.05 0 47.93 1.5 5 1.5 iv;e -5.26 0 47.2 1.5 5 1.5 iv;e -5.38 0 46.46 1.5 5 1.5 iv;e -5.39 0 45.7 1.5 5 1.5 iv;e -5.3 0 44.95 1.5 5 1.5 iv;e -3.72 0 50.37 2.1 5 2.1 iv;e -3.72 0 50.37 1.5 5 1.5 iv;e -4.3 0 49.8 1.5 5 1.5 iv;e -4.78 0 49.17 1.5 5 1.5 iv;e -5.18 0 48.47 1.5 5 1.5 iv;e -5.47 0 47.72 1.5 5 1.5 iv;e -5.66 0 46.94 1.5 5 1.5 iv;e -5.74 0 46.14 1.5 5 1.5 iv;e -5.7 0 45.34 1.5 5 1.5 iv;e -5.55 0 44.55 1.5 5 1.5 iv;e -4.21 0 50.38 2.1 5 2.1 iv;e -4.21 0 50.38 1.5 5 1.5 iv;e -4.78 0 49.75 1.5 5 1.5 iv;e -5.26 0 49.04 1.5 5 1.5 iv;e -5.63 0 48.28 1.5 5 1.5 iv;e -5.89 0 47.47 1.5 5 1.5 iv;e -6.04 0 46.63 1.5 5 1.5 iv;e -6.07 0 45.78 1.5 5 1.5 iv;e -5.98 0 44.94 1.5 5 1.5 iv;e -5.78 0 44.12 1.5 5 1.5 iv;e -4.72 0 50.35 2.1 5 2.1 iv;e -4.72 0 50.35 1.5 5 1.5 iv;e -5.28 0 49.65 1.5 5 1.5 iv;e -5.73 0 48.87 1.5 5 1.5 iv;e -6.08 0 48.05 1.5 5 1.5 iv;e -6.3 0 47.18 1.5 5 1.5 iv;e -6.41 0 46.29 1.5 5 1.5 iv;e -6.38 0 45.39 1.5 5 1.5 iv;e -6.24 0 44.5 1.5 5 1.5 iv;e -5.97 0 43.65 1.5 5 1.5 iv;e -5.23 0 50.27 2.1 5 2.1 iv;e -5.23 0 50.27 1.5 5 1.5 iv;e -5.77 0 49.5 1.5 5 1.5 iv;e -6.21 0 48.66 1.5 5 1.5 iv;e -6.52 0 47.77 1.5 5 1.5 iv;e -6.7 0 46.84 1.5 5 1.5 iv;e -6.75 0 45.9 1.5 5 1.5 iv;e -6.67 0 44.96 1.5 5 1.5 iv;e -6.46 0 44.03 1.5 5 1.5 iv;e -6.12 0 43.15 1.5 5 1.5 iv;e -5.75 0 50.14 2.1 5 2.1 iv;e -5.75 0 50.14 1.5 5 1.5 iv;e -6.27 0 49.3 1.5 5 1.5 iv;e -6.67 0 48.39 1.5 5 1.5 iv;e -6.94 0 47.44 1.5 5 1.5 iv;e -7.07 0 46.46 1.5 5 1.5 iv;e -7.07 0 45.47 1.5 5 1.5 iv;e -6.92 0 44.49 1.5 5 1.5 iv;e -6.64 0 43.53 1.5 5 1.5 iv;e -6.24 0 42.63 1.5 5 1.5 iv;e -6.27 0 49.97 2.1 5 2.1 iv;e -6.27 0 49.97 1.5 5 1.5 iv;e -6.77 0 49.06 1.5 5 1.5 iv;e -7.13 0 48.08 1.5 5 1.5 iv;e -7.35 0 47.07 1.5 5 1.5 iv;e -7.42 0 46.03 1.5 5 1.5 iv;e -7.36 0 45 1.5 5 1.5 iv;e -7.15 0 43.98 1.5 5 1.5 iv;e -6.79 0 43 1.5 5 1.5 iv;e -6.31 0 42.08 1.5 5 1.5 iv;e -6.8 0 49.75 2.1 5 2.1 iv;e -6.8 0 49.75 1.5 5 1.5 iv;e -7.25 0 48.77 1.5 5 1.5 iv;e -7.57 0 47.73 1.5 5 1.5 iv;e -7.73 0 46.66 1.5 5 1.5 iv;e -7.75 0 45.57 1.5 5 1.5 iv;e -7.61 0 44.49 1.5 5 1.5 iv;e -7.33 0 43.44 1.5 5 1.5 iv;e -6.9 0 42.45 1.5 5 1.5 iv;e -6.34 0 41.52 1.5 5 1.5 iv;e -7.31 0 49.48 2.1 5 2.1 iv;e -7.31 0 49.48 1.5 5 1.5 iv;e -7.73 0 48.43 1.5 5 1.5 iv;e -7.99 0 47.33 1.5 5 1.5 iv;e -8.1 0 46.2 1.5 5 1.5 iv;e -8.05 0 45.07 1.5 5 1.5 iv;e -7.84 0 43.95 1.5 5 1.5 iv;e -7.48 0 42.88 1.5 5 1.5 iv;e -6.97 0 41.87 1.5 5 1.5 iv;e -6.32 0 40.94 1.5 5 1.5 iv;e -7.82 0 49.17 2.1 5 2.1 iv;e -7.82 0 49.17 1.5 5 1.5 iv;e -8.19 0 48.04 1.5 5 1.5 iv;e -8.39 0 46.88 1.5 5 1.5 iv;e -8.43 0 45.7 1.5 5 1.5 iv;e -8.31 0 44.53 1.5 5 1.5 iv;e -8.02 0 43.38 1.5 5 1.5 iv;e -7.58 0 42.29 1.5 5 1.5 iv;e -6.99 0 41.27 1.5 5 1.5 iv;e -6.26 0 40.34 1.5 5 1.5 iv;e -8.32 0 48.8 2.1 5 2.1 iv;e -8.32 0 48.8 1.5 5 1.5 iv;e -8.63 0 47.61 1.5 5 1.5 iv;e -8.77 0 46.39 1.5 5 1.5 iv;e -8.74 0 45.16 1.5 5 1.5 iv;e -8.53 0 43.95 1.5 5 1.5 iv;e -8.16 0 42.78 1.5 5 1.5 iv;e -7.64 0 41.67 1.5 5 1.5 iv;e -6.96 0 40.65 1.5 5 1.5 iv;e -6.14 0 39.73 1.5 5 1.5 iv;e -8.8 0 48.38 2.1 5 2.1 iv;e -8.8 0 48.38 1.5 5 1.5 iv;e -9.04 0 47.13 1.5 5 1.5 iv;e -9.11 0 45.86 1.5 5 1.5 iv;e -9 0 44.59 1.5 5 1.5 iv;e -8.72 0 43.35 1.5 5 1.5 iv;e -8.26 0 42.16 1.5 5 1.5 iv;e -7.65 0 41.04 1.5 5 1.5 iv;e -6.88 0 40.02 1.5 5 1.5 iv;e -5.98 0 39.12 1.5 5 1.5 iv;e -9.25 0 47.92 2.1 5 2.1 iv;e -9.25 0 47.92 1.5 5 1.5 iv;e -9.43 0 46.61 1.5 5 1.5 iv;e -9.42 0 45.29 1.5 5 1.5 iv;e -9.23 0 43.98 1.5 5 1.5 iv;e -8.86 0 42.71 1.5 5 1.5 iv;e -8.31 0 41.51 1.5 5 1.5 iv;e -7.61 0 40.39 1.5 5 1.5 iv;e -6.75 0 39.38 1.5 5 1.5 iv;e -5.76 0 38.51 1.5 5 1.5 iv;e -9.69 0 47.41 2.1 5 2.1 iv;e -9.69 0 47.41 1.5 5 1.5 iv;e -9.79 0 46.04 1.5 5 1.5 iv;e -9.7 0 44.68 1.5 5 1.5 iv;e -9.42 0 43.34 1.5 5 1.5 iv;e -8.96 0 42.05 1.5 5 1.5 iv;e -8.32 0 40.84 1.5 5 1.5 iv;e -7.51 0 39.73 1.5 5 1.5 iv;e -6.57 0 38.74 1.5 5 1.5 iv;e -5.49 0 37.9 1.5 5 1.5 iv;e -10.09 0 46.86 2.1 5 2.1 iv;e -10.09 0 46.86 1.5 5 1.5 iv;e -10.11 0 45.44 1.5 5 1.5 iv;e -9.93 0 44.03 1.5 5 1.5 iv;e -9.56 0 42.67 1.5 5 1.5 iv;e -9 0 41.37 1.5 5 1.5 iv;e -8.27 0 40.15 1.5 5 1.5 iv;e -7.37 0 39.06 1.5 5 1.5 iv;e -6.33 0 38.1 1.5 5 1.5 iv;e -5.17 0 37.29 1.5 5 1.5 iv;e -10.46 0 46.26 2.1 5 2.1 iv;e -10.46 0 46.26 1.5 5 1.5 iv;e -10.39 0 44.8 1.5 5 1.5 iv;e -10.12 0 43.36 1.5 5 1.5 iv;e -9.66 0 41.97 1.5 5 1.5 iv;e -9 0 40.66 1.5 5 1.5 iv;e -8.17 0 39.46 1.5 5 1.5 iv;e -7.17 0 38.38 1.5 5 1.5 iv;e -6.04 0 37.46 1.5 5 1.5 iv;e -4.79 0 36.7 1.5 5 1.5 iv;e -10.79 0 45.62 2.1 5 2.1 iv;e -10.79 0 45.62 1.5 5 1.5 iv;e -10.63 0 44.12 1.5 5 1.5 iv;e -10.27 0 42.65 1.5 5 1.5 iv;e -9.7 0 41.25 1.5 5 1.5 iv;e -8.94 0 39.94 1.5 5 1.5 iv;e -8.01 0 38.75 1.5 5 1.5 iv;e -6.92 0 37.71 1.5 5 1.5 iv;e -5.69 0 36.82 1.5 5 1.5 iv;e -4.36 0 36.12 1.5 5 1.5 iv;e -11.09 0 44.94 2.1 5 2.1 iv;e -11.09 0 44.94 1.5 5 1.5 iv;e -10.83 0 43.4 1.5 5 1.5 iv;e -10.36 0 41.92 1.5 5 1.5 iv;e -9.69 0 40.51 1.5 5 1.5 iv;e -8.83 0 39.21 1.5 5 1.5 iv;e -7.8 0 38.05 1.5 5 1.5 iv;e -6.61 0 37.04 1.5 5 1.5 iv;e -5.29 0 36.2 1.5 5 1.5 iv;e -3.88 0 35.56 1.5 5 1.5 iv;e -11.34 0 44.22 2.1 5 2.1 iv;e -11.34 0 44.22 1.5 5 1.5 iv;e -10.98 0 42.66 1.5 5 1.5 iv;e -10.4 0 41.16 1.5 5 1.5 iv;e -9.63 0 39.76 1.5 5 1.5 iv;e -8.66 0 38.47 1.5 5 1.5 iv;e -7.53 0 37.34 1.5 5 1.5 iv;e -6.24 0 36.37 1.5 5 1.5 iv;e -4.84 0 35.6 1.5 5 1.5 iv;e -3.34 0 35.02 1.5 5 1.5 iv;e -11.54 0 43.48 2.1 5 2.1 iv;e -11.54 0 43.48 1.5 5 1.5 iv;e -11.07 0 41.89 1.5 5 1.5 iv;e -10.39 0 40.38 1.5 5 1.5 iv;e -9.51 0 38.99 1.5 5 1.5 iv;e -8.44 0 37.73 1.5 5 1.5 iv;e -7.2 0 36.63 1.5 5 1.5 iv;e -5.82 0 35.72 1.5 5 1.5 iv;e -4.33 0 35.01 1.5 5 1.5 iv;e -2.75 0 34.51 1.5 5 1.5 iv;e -11.69 0 42.7 2.1 5 2.1 iv;e -11.69 0 42.7 1.5 5 1.5 iv;e -11.12 0 41.1 1.5 5 1.5 iv;e -10.32 0 39.59 1.5 5 1.5 iv;e -9.33 0 38.22 1.5 5 1.5 iv;e -8.15 0 36.99 1.5 5 1.5 iv;e -6.81 0 35.94 1.5 5 1.5 iv;e -5.34 0 35.09 1.5 5 1.5 iv;e -3.77 0 34.45 1.5 5 1.5 iv;e -2.12 0 34.04 1.5 5 1.5 iv;e -11.79 0 41.89 2.1 5 2.1 iv;e -11.79 0 41.89 1.5 5 1.5 iv;e -11.1 0 40.28 1.5 5 1.5 iv;e -10.2 0 38.79 1.5 5 1.5 iv;e -9.09 0 37.44 1.5 5 1.5 iv;e -7.81 0 36.25 1.5 5 1.5 iv;e -6.37 0 35.26 1.5 5 1.5 iv;e -4.81 0 34.48 1.5 5 1.5 iv;e -3.15 0 33.92 1.5 5 1.5 iv;e -1.44 0 33.6 1.5 5 1.5 iv;e -11.84 0 41.06 2.1 5 2.1 iv;e -11.84 0 41.06 1.5 5 1.5 iv;e -11.03 0 39.46 1.5 5 1.5 iv;e -10.01 0 37.98 1.5 5 1.5 iv;e -8.79 0 36.66 1.5 5 1.5 iv;e -7.4 0 35.53 1.5 5 1.5 iv;e -5.87 0 34.6 1.5 5 1.5 iv;e -4.22 0 33.89 1.5 5 1.5 iv;e -2.49 0 33.42 1.5 5 1.5 iv;e -0.71 0 33.19 1.5 5 1.5 iv;e -11.82 0 40.21 2.1 5 2.1 iv;e -11.82 0 40.21 1.5 5 1.5 iv;e -10.9 0 38.62 1.5 5 1.5 iv;e -9.76 0 37.17 1.5 5 1.5 iv;e -8.43 0 35.89 1.5 5 1.5 iv;e -6.94 0 34.82 1.5 5 1.5 iv;e -5.31 0 33.96 1.5 5 1.5 iv;e -3.58 0 33.33 1.5 5 1.5 iv;e -1.78 0 32.96 1.5 5 1.5 iv;e 0.06 0 32.84 1.5 5 1.5 iv;e -11.75 0 39.35 2.1 5 2.1 iv;e -11.75 0 39.35 1.5 5 1.5 iv;e -10.7 0 37.77 1.5 5 1.5 iv;e -9.45 0 36.36 1.5 5 1.5 iv;e -8.01 0 35.13 1.5 5 1.5 iv;e -6.42 0 34.12 1.5 5 1.5 iv;e -4.7 0 33.34 1.5 5 1.5 iv;e -2.89 0 32.81 1.5 5 1.5 iv;e -1.02 0 32.54 1.5 5 1.5 iv;e 0.87 0 32.53 1.5 5 1.5 iv;e -11.61 0 38.47 2.1 5 2.1 iv;e -11.61 0 38.47 1.5 5 1.5 iv;e -10.44 0 36.92 1.5 5 1.5 iv;e -9.08 0 35.55 1.5 5 1.5 iv;e -7.53 0 34.39 1.5 5 1.5 iv;e -5.84 0 33.45 1.5 5 1.5 iv;e -4.03 0 32.76 1.5 5 1.5 iv;e -2.14 0 32.33 1.5 5 1.5 iv;e -0.21 0 32.16 1.5 5 1.5 iv;e 1.72 0 32.27 1.5 5 1.5 iv;e -11.41 0 37.59 2.1 5 2.1 iv;e -11.41 0 37.59 1.5 5 1.5 iv;e -10.12 0 36.08 1.5 5 1.5 iv;e -8.64 0 34.76 1.5 5 1.5 iv;e -6.99 0 33.67 1.5 5 1.5 iv;e -5.2 0 32.81 1.5 5 1.5 iv;e -3.31 0 32.22 1.5 5 1.5 iv;e -1.35 0 31.89 1.5 5 1.5 iv;e 0.63 0 31.84 1.5 5 1.5 iv;e 2.6 0 32.07 1.5 5 1.5 iv;e -11.14 0 36.7 2.1 5 2.1 iv;e -11.14 0 36.7 1.5 5 1.5 iv;e -9.74 0 35.24 1.5 5 1.5 iv;e -8.14 0 33.98 1.5 5 1.5 iv;e -6.38 0 32.97 1.5 5 1.5 iv;e -4.5 0 32.2 1.5 5 1.5 iv;e -2.53 0 31.71 1.5 5 1.5 iv;e -0.51 0 31.5 1.5 5 1.5 iv;e 1.52 0 31.57 1.5 5 1.5 iv;e 3.51 0 31.92 1.5 5 1.5 iv;e -10.81 0 35.82 2.1 5 2.1 iv;e -10.81 0 35.82 1.5 5 1.5 iv;e -9.28 0 34.41 1.5 5 1.5 iv;e -7.58 0 33.23 1.5 5 1.5 iv;e -5.72 0 32.3 1.5 5 1.5 iv;e -3.75 0 31.63 1.5 5 1.5 iv;e -1.71 0 31.25 1.5 5 1.5 iv;e 0.37 0 31.15 1.5 5 1.5 iv;e 2.43 0 31.35 1.5 5 1.5 iv;e 4.45 0 31.83 1.5 5 1.5 iv;e -10.41 0 34.94 2.1 5 2.1 iv;e -10.41 0 34.94 1.5 5 1.5 iv;e -8.77 0 33.6 1.5 5 1.5 iv;e -6.95 0 32.5 1.5 5 1.5 iv;e -5 0 31.66 1.5 5 1.5 iv;e -2.95 0 31.1 1.5 5 1.5 iv;e -0.84 0 30.84 1.5 5 1.5 iv;e 1.28 0 30.87 1.5 5 1.5 iv;e 3.38 0 31.19 1.5 5 1.5 iv;e 5.42 0 31.81 1.5 5 1.5 iv;e -9.95 0 34.08 2.1 5 2.1 iv;e -9.95 0 34.08 1.5 5 1.5 iv;e -8.19 0 32.81 1.5 5 1.5 iv;e -6.27 0 31.8 1.5 5 1.5 iv;e -4.22 0 31.06 1.5 5 1.5 iv;e -2.1 0 30.62 1.5 5 1.5 iv;e 0.07 0 30.48 1.5 5 1.5 iv;e 2.24 0 30.64 1.5 5 1.5 iv;e 4.36 0 31.1 1.5 5 1.5 iv;e 6.4 0 31.85 1.5 5 1.5 iv;e -9.41 0 33.23 2.1 5 2.1 iv;e -9.41 0 33.23 1.5 5 1.5 iv;e -7.54 0 32.04 1.5 5 1.5 iv;e -5.52 0 31.13 1.5 5 1.5 iv;e -3.39 0 30.5 1.5 5 1.5 iv;e -1.19 0 30.18 1.5 5 1.5 iv;e 1.02 0 30.17 1.5 5 1.5 iv;e 3.22 0 30.47 1.5 5 1.5 iv;e 5.36 0 31.07 1.5 5 1.5 iv;e 7.39 0 31.96 1.5 5 1.5 iv;e -8.82 0 32.41 2.1 5 2.1 iv;e -8.82 0 32.41 1.5 5 1.5 iv;e -6.83 0 31.31 1.5 5 1.5 iv;e -4.72 0 30.5 1.5 5 1.5 iv;e -2.51 0 30 1.5 5 1.5 iv;e -0.25 0 29.8 1.5 5 1.5 iv;e 2.01 0 29.93 1.5 5 1.5 iv;e 4.24 0 30.36 1.5 5 1.5 iv;e 6.38 0 31.11 1.5 5 1.5 iv;e 8.39 0 32.14 1.5 5 1.5 iv;e -8.15 0 31.61 2.1 5 2.1 iv;e -8.15 0 31.61 1.5 5 1.5 iv;e -6.06 0 30.61 1.5 5 1.5 iv;e -3.86 0 29.92 1.5 5 1.5 iv;e -1.58 0 29.54 1.5 5 1.5 iv;e 0.74 0 29.48 1.5 5 1.5 iv;e 3.04 0 29.74 1.5 5 1.5 iv;e 5.27 0 30.33 1.5 5 1.5 iv;e 7.41 0 31.22 1.5 5 1.5 iv;e 9.4 0 32.39 1.5 5 1.5 iv;e -7.42 0 30.84 2.1 5 2.1 iv;e -7.42 0 30.84 1.5 5 1.5 iv;e -5.23 0 29.96 1.5 5 1.5 iv;e -2.94 0 29.38 1.5 5 1.5 iv;e -0.6 0 29.14 1.5 5 1.5 iv;e 1.76 0 29.22 1.5 5 1.5 iv;e 4.09 0 29.63 1.5 5 1.5 iv;e 6.33 0 30.36 1.5 5 1.5 iv;e 8.45 0 31.39 1.5 5 1.5 iv;e 10.41 0 32.72 1.5 5 1.5 iv;e -6.63 0 30.12 2.1 5 2.1 iv;e -6.63 0 30.12 1.5 5 1.5 iv;e -4.35 0 29.35 1.5 5 1.5 iv;e -1.98 0 28.9 1.5 5 1.5 iv;e 0.42 0 28.79 1.5 5 1.5 iv;e 2.82 0 29.02 1.5 5 1.5 iv;e 5.16 0 29.58 1.5 5 1.5 iv;e 7.4 0 30.46 1.5 5 1.5 iv;e 9.5 0 31.65 1.5 5 1.5 iv;e 11.41 0 33.11 1.5 5 1.5 iv;e -5.78 0 29.43 2.1 5 2.1 iv;e -5.78 0 29.43 1.5 5 1.5 iv;e -3.41 0 28.78 1.5 5 1.5 iv;e -0.97 0 28.48 1.5 5 1.5 iv;e 1.48 0 28.51 1.5 5 1.5 iv;e 3.91 0 28.89 1.5 5 1.5 iv;e 6.26 0 29.6 1.5 5 1.5 iv;e 8.48 0 30.64 1.5 5 1.5 iv;e 10.55 0 31.97 1.5 5 1.5 iv;e 12.4 0 33.58 1.5 5 1.5 iv;e -4.86 0 28.79 2.1 5 2.1 iv;e -4.86 0 28.79 1.5 5 1.5 iv;e -2.41 0 28.28 1.5 5 1.5 iv;e 0.08 0 28.11 1.5 5 1.5 iv;e 2.58 0 28.3 1.5 5 1.5 iv;e 5.02 0 28.83 1.5 5 1.5 iv;e 7.37 0 29.7 1.5 5 1.5 iv;e 9.57 0 30.89 1.5 5 1.5 iv;e 11.59 0 32.37 1.5 5 1.5 iv;e 13.37 0 34.12 1.5 5 1.5 iv;e -3.9 0 28.2 2.1 5 2.1 iv;e -3.9 0 28.2 1.5 5 1.5 iv;e -1.37 0 27.83 1.5 5 1.5 iv;e 1.18 0 27.81 1.5 5 1.5 iv;e 3.7 0 28.16 1.5 5 1.5 iv;e 6.16 0 28.85 1.5 5 1.5 iv;e 8.49 0 29.87 1.5 5 1.5 iv;e 10.66 0 31.22 1.5 5 1.5 iv;e 12.62 0 32.85 1.5 5 1.5 iv;e 14.33 0 34.74 1.5 5 1.5 iv;e -2.87 0 27.66 2.1 5 2.1 iv;e -2.87 0 27.66 1.5 5 1.5 iv;e -0.29 0 27.44 1.5 5 1.5 iv;e 2.31 0 27.58 1.5 5 1.5 iv;e 4.85 0 28.08 1.5 5 1.5 iv;e 7.31 0 28.94 1.5 5 1.5 iv;e 9.62 0 30.12 1.5 5 1.5 iv;e 11.74 0 31.62 1.5 5 1.5 iv;e 13.63 0 33.4 1.5 5 1.5 iv;e 15.26 0 35.42 1.5 5 1.5 iv;e -1.8 0 27.19 2.1 5 2.1 iv;e -1.8 0 27.19 1.5 5 1.5 iv;e 0.84 0 27.12 1.5 5 1.5 iv;e 3.47 0 27.42 1.5 5 1.5 iv;e 6.03 0 28.09 1.5 5 1.5 iv;e 8.47 0 29.1 1.5 5 1.5 iv;e 10.74 0 30.45 1.5 5 1.5 iv;e 12.81 0 32.1 1.5 5 1.5 iv;e 14.62 0 34.03 1.5 5 1.5 iv;e 16.15 0 36.18 1.5 5 1.5 iv;e -0.68 0 26.77 2.1 5 2.1 iv;e -0.68 0 26.77 1.5 5 1.5 iv;e 2.01 0 26.87 1.5 5 1.5 iv;e 4.66 0 27.34 1.5 5 1.5 iv;e 7.22 0 28.17 1.5 5 1.5 iv;e 9.64 0 29.35 1.5 5 1.5 iv;e 11.86 0 30.86 1.5 5 1.5 iv;e 13.86 0 32.66 1.5 5 1.5 iv;e 15.59 0 34.73 1.5 5 1.5 iv;e 17.01 0 37.01 1.5 5 1.5 iv;e 0.48 0 26.43 2.1 5 2.1 iv;e 0.48 0 26.43 1.5 5 1.5 iv;e 3.21 0 26.69 1.5 5 1.5 iv;e 5.87 0 27.33 1.5 5 1.5 iv;e 8.42 0 28.33 1.5 5 1.5 iv;e 10.8 0 29.68 1.5 5 1.5 iv;e 12.98 0 31.34 1.5 5 1.5 iv;e 14.89 0 33.3 1.5 5 1.5 iv;e 16.52 0 35.5 1.5 5 1.5 iv;e 17.82 0 37.91 1.5 5 1.5 iv;e 1.68 0 26.16 2.1 5 2.1 iv;e 1.68 0 26.16 1.5 5 1.5 iv;e 4.44 0 26.59 1.5 5 1.5 iv;e 7.1 0 27.4 1.5 5 1.5 iv;e 9.63 0 28.57 1.5 5 1.5 iv;e 11.97 0 30.08 1.5 5 1.5 iv;e 14.07 0 31.91 1.5 5 1.5 iv;e 15.9 0 34.01 1.5 5 1.5 iv;e 17.42 0 36.35 1.5 5 1.5 iv;e 18.59 0 38.87 1.5 5 1.5 iv;e 2.92 0 25.96 2.1 5 2.1 iv;e 2.92 0 25.96 1.5 5 1.5 iv;e 5.69 0 26.56 1.5 5 1.5 iv;e 8.34 0 27.55 1.5 5 1.5 iv;e 10.84 0 28.89 1.5 5 1.5 iv;e 13.12 0 30.57 1.5 5 1.5 iv;e 15.14 0 32.55 1.5 5 1.5 iv;e 16.87 0 34.8 1.5 5 1.5 iv;e 18.27 0 37.26 1.5 5 1.5 iv;e 19.31 0 39.9 1.5 5 1.5 iv;e 4.18 0 25.84 2.1 5 2.1 iv;e 4.18 0 25.84 1.5 5 1.5 iv;e 6.96 0 26.62 1.5 5 1.5 iv;e 9.59 0 27.78 1.5 5 1.5 iv;e 12.04 0 29.3 1.5 5 1.5 iv;e 14.25 0 31.14 1.5 5 1.5 iv;e 16.19 0 33.28 1.5 5 1.5 iv;e 17.8 0 35.66 1.5 5 1.5 iv;e 19.07 0 38.25 1.5 5 1.5 iv;e 19.97 0 40.98 1.5 5 1.5 iv;e 5.47 0 25.8 2.1 5 2.1 iv;e 5.47 0 25.8 1.5 5 1.5 iv;e 8.24 0 26.76 1.5 5 1.5 iv;e 10.84 0 28.1 1.5 5 1.5 iv;e 13.23 0 29.79 1.5 5 1.5 iv;e 15.36 0 31.8 1.5 5 1.5 iv;e 17.2 0 34.08 1.5 5 1.5 iv;e 18.69 0 36.59 1.5 5 1.5 iv;e 19.82 0 39.29 1.5 5 1.5 iv;e 20.56 0 42.13 1.5 5 1.5 iv;e 6.78 0 25.85 2.1 5 2.1 iv;e 6.78 0 25.85 1.5 5 1.5 iv;e 9.53 0 26.99 1.5 5 1.5 iv;e 12.09 0 28.51 1.5 5 1.5 iv;e 14.41 0 30.36 1.5 5 1.5 iv;e 16.45 0 32.53 1.5 5 1.5 iv;e 18.17 0 34.96 1.5 5 1.5 iv;e 19.53 0 37.6 1.5 5 1.5 iv;e 20.51 0 40.41 1.5 5 1.5 iv;e 21.09 0 43.32 1.5 5 1.5 iv;e 8.1 0 25.98 2.1 5 2.1 iv;e 8.1 0 25.98 1.5 5 1.5 iv;e 10.82 0 27.3 1.5 5 1.5 iv;e 13.32 0 29 1.5 5 1.5 iv;e 15.56 0 31.02 1.5 5 1.5 iv;e 17.5 0 33.34 1.5 5 1.5 iv;e 19.1 0 35.91 1.5 5 1.5 iv;e 20.32 0 38.67 1.5 5 1.5 iv;e 21.14 0 41.58 1.5 5 1.5 iv;e 21.55 0 44.57 1.5 5 1.5 iv;e 9.44 0 26.2 2.1 5 2.1 iv;e 9.44 0 26.2 1.5 5 1.5 iv;e 12.11 0 27.71 1.5 5 1.5 iv;e 14.54 0 29.57 1.5 5 1.5 iv;e 16.69 0 31.76 1.5 5 1.5 iv;e 18.51 0 34.23 1.5 5 1.5 iv;e 19.98 0 36.93 1.5 5 1.5 iv;e 21.05 0 39.81 1.5 5 1.5 iv;e 21.7 0 42.8 1.5 5 1.5 iv;e 21.94 0 45.86 1.5 5 1.5 iv;e 10.77 0 26.5 2.1 5 2.1 iv;e 10.77 0 26.5 1.5 5 1.5 iv;e 13.38 0 28.19 1.5 5 1.5 iv;e 15.74 0 30.24 1.5 5 1.5 iv;e 17.78 0 32.59 1.5 5 1.5 iv;e 19.48 0 35.2 1.5 5 1.5 iv;e 20.8 0 38.02 1.5 5 1.5 iv;e 21.71 0 41 1.5 5 1.5 iv;e 22.19 0 44.08 1.5 5 1.5 iv;e 22.24 0 47.2 1.5 5 1.5 iv;e 12.1 0 26.9 2.1 5 2.1 iv;e 12.1 0 26.9 1.5 5 1.5 iv;e 14.65 0 28.77 1.5 5 1.5 iv;e 16.91 0 30.98 1.5 5 1.5 iv;e 18.84 0 33.49 1.5 5 1.5 iv;e 20.4 0 36.24 1.5 5 1.5 iv;e 21.56 0 39.18 1.5 5 1.5 iv;e 22.3 0 42.26 1.5 5 1.5 iv;e 22.6 0 45.41 1.5 5 1.5 iv;e 22.47 0 48.57 1.5 5 1.5 iv;e 13.42 0 27.38 2.1 5 2.1 iv;e 13.42 0 27.38 1.5 5 1.5 iv;e 15.89 0 29.44 1.5 5 1.5 iv;e 18.04 0 31.82 1.5 5 1.5 iv;e 19.85 0 34.47 1.5 5 1.5 iv;e 21.26 0 37.36 1.5 5 1.5 iv;e 22.26 0 40.41 1.5 5 1.5 iv;e 22.82 0 43.57 1.5 5 1.5 iv;e 22.94 0 46.78 1.5 5 1.5 iv;e 22.6 0 49.97 1.5 5 1.5 iv;e 14.73 0 27.96 2.1 5 2.1 iv;e 14.73 0 27.96 1.5 5 1.5 iv;e 17.1 0 30.19 1.5 5 1.5 iv;e 19.14 0 32.73 1.5 5 1.5 iv;e 20.8 0 35.53 1.5 5 1.5 iv;e 22.06 0 38.54 1.5 5 1.5 iv;e 22.89 0 41.69 1.5 5 1.5 iv;e 23.26 0 44.92 1.5 5 1.5 iv;e 23.19 0 48.18 1.5 5 1.5 iv;e 22.65 0 51.4 1.5 5 1.5 iv;e 16.01 0 28.63 2.1 5 2.1 iv;e 16.01 0 28.63 1.5 5 1.5 iv;e 18.28 0 31.03 1.5 5 1.5 iv;e 20.19 0 33.73 1.5 5 1.5 iv;e 21.7 0 36.67 1.5 5 1.5 iv;e 22.79 0 39.79 1.5 5 1.5 iv;e 23.44 0 43.03 1.5 5 1.5 iv;e 23.62 0 46.33 1.5 5 1.5 iv;e 23.35 0 49.62 1.5 5 1.5 iv;e 22.61 0 52.84 1.5 5 1.5 iv;e 17.27 0 29.38 2.1 5 2.1 iv;e 17.27 0 29.38 1.5 5 1.5 iv;e 19.42 0 31.96 1.5 5 1.5 iv;e 21.19 0 34.8 1.5 5 1.5 iv;e 22.54 0 37.87 1.5 5 1.5 iv;e 23.45 0 41.09 1.5 5 1.5 iv;e 23.91 0 44.42 1.5 5 1.5 iv;e 23.9 0 47.77 1.5 5 1.5 iv;e 23.42 0 51.08 1.5 5 1.5 iv;e 22.48 0 54.3 1.5 5 1.5 iv;e 18.49 0 30.23 2.1 5 2.1 iv;e 18.49 0 30.23 1.5 5 1.5 iv;e 20.51 0 32.97 1.5 5 1.5 iv;e 22.13 0 35.95 1.5 5 1.5 iv;e 23.31 0 39.14 1.5 5 1.5 iv;e 24.04 0 42.46 1.5 5 1.5 iv;e 24.3 0 45.85 1.5 5 1.5 iv;e 24.08 0 49.24 1.5 5 1.5 iv;e 23.39 0 52.57 1.5 5 1.5 iv;e 22.25 0 55.77 1.5 5 1.5 iv;e 19.67 0 31.16 2.1 5 2.1 iv;e 19.67 0 31.16 1.5 5 1.5 iv;e 21.55 0 34.05 1.5 5 1.5 iv;e 23 0 37.18 1.5 5 1.5 iv;e 24.01 0 40.47 1.5 5 1.5 iv;e 24.55 0 43.88 1.5 5 1.5 iv;e 24.6 0 47.33 1.5 5 1.5 iv;e 24.18 0 50.75 1.5 5 1.5 iv;e 23.28 0 54.07 1.5 5 1.5 iv;e 21.92 0 57.24 1.5 5 1.5 iv;e 20.81 0 32.18 2.1 5 2.1 iv;e 20.81 0 32.18 1.5 5 1.5 iv;e 22.53 0 35.22 1.5 5 1.5 iv;e 23.81 0 38.47 1.5 5 1.5 iv;e 24.63 0 41.87 1.5 5 1.5 iv;e 24.97 0 45.35 1.5 5 1.5 iv;e 24.81 0 48.84 1.5 5 1.5 iv;e 24.17 0 52.27 1.5 5 1.5 iv;e 23.06 0 55.58 1.5 5 1.5 iv;e 21.5 0 58.71 1.5 5 1.5 iv;e 21.89 0 33.29 2.1 5 2.1 iv;e 21.89 0 33.29 1.5 5 1.5 iv;e 23.45 0 36.47 1.5 5 1.5 iv;e 24.55 0 39.83 1.5 5 1.5 iv;e 25.17 0 43.32 1.5 5 1.5 iv;e 25.3 0 46.86 1.5 5 1.5 iv;e 24.93 0 50.38 1.5 5 1.5 iv;e 24.08 0 53.81 1.5 5 1.5 iv;e 22.75 0 57.1 1.5 5 1.5 iv;e 20.98 0 60.16 1.5 5 1.5 iv;e 22.91 0 34.47 2.1 5 2.1 iv;e 22.91 0 34.47 1.5 5 1.5 iv;e 24.3 0 37.78 1.5 5 1.5 iv;e 25.21 0 41.25 1.5 5 1.5 iv;e 25.62 0 44.82 1.5 5 1.5 iv;e 25.54 0 48.4 1.5 5 1.5 iv;e 24.95 0 51.94 1.5 5 1.5 iv;e 23.88 0 55.37 1.5 5 1.5 iv;e 22.34 0 58.61 1.5 5 1.5 iv;e 20.36 0 61.6 1.5 5 1.5 iv;e 23.87 0 35.73 2.1 5 2.1 iv;e 23.87 0 35.73 1.5 5 1.5 iv;e 25.07 0 39.16 1.5 5 1.5 iv;e 25.78 0 42.73 1.5 5 1.5 iv;e 25.99 0 46.36 1.5 5 1.5 iv;e 25.68 0 49.98 1.5 5 1.5 iv;e 24.87 0 53.53 1.5 5 1.5 iv;e 23.58 0 56.92 1.5 5 1.5 iv;e 21.83 0 60.11 1.5 5 1.5 iv;e 19.64 0 63.01 1.5 5 1.5 iv;e 24.76 0 37.07 2.1 5 2.1 iv;e 24.76 0 37.07 1.5 5 1.5 iv;e 25.77 0 40.61 1.5 5 1.5 iv;e 26.27 0 44.26 1.5 5 1.5 iv;e 26.25 0 47.94 1.5 5 1.5 iv;e 25.73 0 51.59 1.5 5 1.5 iv;e 24.69 0 55.12 1.5 5 1.5 iv;e 23.18 0 58.48 1.5 5 1.5 iv;e 21.21 0 61.59 1.5 5 1.5 iv;e 18.83 0 64.4 1.5 5 1.5 iv;e 25.58 0 38.47 2.1 5 2.1 iv;e 25.58 0 38.47 1.5 5 1.5 iv;e 26.38 0 42.12 1.5 5 1.5 iv;e 26.66 0 45.84 1.5 5 1.5 iv;e 26.42 0 49.56 1.5 5 1.5 iv;e 25.67 0 53.21 1.5 5 1.5 iv;e 24.41 0 56.72 1.5 5 1.5 iv;e 22.68 0 60.02 1.5 5 1.5 iv;e 20.5 0 63.05 1.5 5 1.5 iv;e 17.92 0 65.74 1.5 5 1.5 iv;e 26.31 0 39.94 2.1 5 2.1 iv;e 26.31 0 39.94 1.5 5 1.5 iv;e 26.9 0 43.68 1.5 5 1.5 iv;e 26.96 0 47.45 1.5 5 1.5 iv;e 26.49 0 51.2 1.5 5 1.5 iv;e 25.51 0 54.85 1.5 5 1.5 iv;e 24.03 0 58.32 1.5 5 1.5 iv;e 22.07 0 61.55 1.5 5 1.5 iv;e 19.69 0 64.48 1.5 5 1.5 iv;e 16.91 0 67.05 1.5 5 1.5 iv;e 0 0 46 2.1 5 2.1 lime;e 0 0 46 1.5 5 1.5 lime;e 0 0 46 1.5 5 1.5 lime;e 0 0 46 1.5 5 1.5 lime;e 0 0 46 1.5 5 1.5 lime;e 0 0 46 1.5 5 1.5 lime;e 0 0 46 1.5 5 1.5 lime;e 0 0 46 1.5 5 1.5 lime;e 0 0 46 1.5 5 1.5 lime;e 0 0 46 1.5 5 1.5 lime;e -0.28 0 46.18 2.1 5 2.1 lime;e -0.28 0 46.18 1.5 5 1.5 lime;e -0.31 0 46.14 1.5 5 1.5 lime;e -0.32 0 46.1 1.5 5 1.5 lime;e -0.33 0 46.05 1.5 5 1.5 lime;e -0.34 0 46 1.5 5 1.5 lime;e -0.33 0 45.96 1.5 5 1.5 lime;e -0.33 0 45.91 1.5 5 1.5 lime;e -0.31 0 45.86 1.5 5 1.5 lime;e -0.29 0 45.82 1.5 5 1.5 lime;e -0.59 0 46.33 2.1 5 2.1 lime;e -0.59 0 46.33 1.5 5 1.5 lime;e -0.63 0 46.24 1.5 5 1.5 lime;e -0.66 0 46.15 1.5 5 1.5 lime;e -0.67 0 46.06 1.5 5 1.5 lime;e -0.67 0 45.96 1.5 5 1.5 lime;e -0.66 0 45.87 1.5 5 1.5 lime;e -0.64 0 45.78 1.5 5 1.5 lime;e -0.6 0 45.69 1.5 5 1.5 lime;e -0.55 0 45.61 1.5 5 1.5 lime;e -0.91 0 46.44 2.1 5 2.1 lime;e -0.91 0 46.44 1.5 5 1.5 lime;e -0.96 0 46.31 1.5 5 1.5 lime;e -1 0 46.17 1.5 5 1.5 lime;e -1.01 0 46.03 1.5 5 1.5 lime;e -1.01 0 45.89 1.5 5 1.5 lime;e -0.98 0 45.75 1.5 5 1.5 lime;e -0.94 0 45.61 1.5 5 1.5 lime;e -0.87 0 45.49 1.5 5 1.5 lime;e -0.79 0 45.37 1.5 5 1.5 lime;e -1.25 0 46.51 2.1 5 2.1 lime;e -1.25 0 46.51 1.5 5 1.5 lime;e -1.31 0 46.33 1.5 5 1.5 lime;e -1.34 0 46.14 1.5 5 1.5 lime;e -1.35 0 45.96 1.5 5 1.5 lime;e -1.33 0 45.77 1.5 5 1.5 lime;e -1.28 0 45.59 1.5 5 1.5 lime;e -1.21 0 45.41 1.5 5 1.5 lime;e -1.12 0 45.25 1.5 5 1.5 lime;e -1 0 45.1 1.5 5 1.5 lime;e -1.6 0 46.54 2.1 5 2.1 lime;e -1.6 0 46.54 1.5 5 1.5 lime;e -1.66 0 46.31 1.5 5 1.5 lime;e -1.69 0 46.08 1.5 5 1.5 lime;e -1.68 0 45.84 1.5 5 1.5 lime;e -1.64 0 45.61 1.5 5 1.5 lime;e -1.57 0 45.39 1.5 5 1.5 lime;e -1.47 0 45.17 1.5 5 1.5 lime;e -1.34 0 44.98 1.5 5 1.5 lime;e -1.18 0 44.8 1.5 5 1.5 lime;e -1.95 0 46.54 2.1 5 2.1 lime;e -1.95 0 46.54 1.5 5 1.5 lime;e -2.01 0 46.26 1.5 5 1.5 lime;e -2.02 0 45.97 1.5 5 1.5 lime;e -2 0 45.69 1.5 5 1.5 lime;e -1.94 0 45.42 1.5 5 1.5 lime;e -1.84 0 45.15 1.5 5 1.5 lime;e -1.7 0 44.9 1.5 5 1.5 lime;e -1.53 0 44.68 1.5 5 1.5 lime;e -1.33 0 44.48 1.5 5 1.5 lime;e -2.31 0 46.49 2.1 5 2.1 lime;e -2.31 0 46.49 1.5 5 1.5 lime;e -2.36 0 46.16 1.5 5 1.5 lime;e -2.36 0 45.83 1.5 5 1.5 lime;e -2.31 0 45.5 1.5 5 1.5 lime;e -2.22 0 45.18 1.5 5 1.5 lime;e -2.08 0 44.88 1.5 5 1.5 lime;e -1.91 0 44.6 1.5 5 1.5 lime;e -1.69 0 44.35 1.5 5 1.5 lime;e -1.45 0 44.13 1.5 5 1.5 lime;e -2.67 0 46.4 2.1 5 2.1 lime;e -2.67 0 46.4 1.5 5 1.5 lime;e -2.7 0 46.02 1.5 5 1.5 lime;e -2.68 0 45.64 1.5 5 1.5 lime;e -2.6 0 45.27 1.5 5 1.5 lime;e -2.47 0 44.92 1.5 5 1.5 lime;e -2.3 0 44.58 1.5 5 1.5 lime;e -2.08 0 44.28 1.5 5 1.5 lime;e -1.82 0 44 1.5 5 1.5 lime;e -1.52 0 43.77 1.5 5 1.5 lime;e -3.03 0 46.27 2.1 5 2.1 lime;e -3.03 0 46.27 1.5 5 1.5 lime;e -3.03 0 45.84 1.5 5 1.5 lime;e -2.98 0 45.42 1.5 5 1.5 lime;e -2.87 0 45.01 1.5 5 1.5 lime;e -2.7 0 44.62 1.5 5 1.5 lime;e -2.49 0 44.25 1.5 5 1.5 lime;e -2.22 0 43.92 1.5 5 1.5 lime;e -1.91 0 43.64 1.5 5 1.5 lime;e -1.56 0 43.39 1.5 5 1.5 lime;e -3.37 0 46.09 2.1 5 2.1 lime;e -3.37 0 46.09 1.5 5 1.5 lime;e -3.35 0 45.62 1.5 5 1.5 lime;e -3.27 0 45.16 1.5 5 1.5 lime;e -3.12 0 44.71 1.5 5 1.5 lime;e -2.91 0 44.29 1.5 5 1.5 lime;e -2.64 0 43.9 1.5 5 1.5 lime;e -2.32 0 43.55 1.5 5 1.5 lime;e -1.96 0 43.25 1.5 5 1.5 lime;e -1.55 0 43 1.5 5 1.5 lime;e -3.71 0 45.88 2.1 5 2.1 lime;e -3.71 0 45.88 1.5 5 1.5 lime;e -3.66 0 45.36 1.5 5 1.5 lime;e -3.53 0 44.86 1.5 5 1.5 lime;e -3.34 0 44.38 1.5 5 1.5 lime;e -3.08 0 43.93 1.5 5 1.5 lime;e -2.76 0 43.52 1.5 5 1.5 lime;e -2.39 0 43.16 1.5 5 1.5 lime;e -1.97 0 42.85 1.5 5 1.5 lime;e -1.51 0 42.61 1.5 5 1.5 lime;e -4.03 0 45.63 2.1 5 2.1 lime;e -4.03 0 45.63 1.5 5 1.5 lime;e -3.94 0 45.07 1.5 5 1.5 lime;e -3.77 0 44.53 1.5 5 1.5 lime;e -3.53 0 44.01 1.5 5 1.5 lime;e -3.22 0 43.54 1.5 5 1.5 lime;e -2.84 0 43.12 1.5 5 1.5 lime;e -2.41 0 42.75 1.5 5 1.5 lime;e -1.94 0 42.44 1.5 5 1.5 lime;e -1.42 0 42.21 1.5 5 1.5 lime;e -4.34 0 45.33 2.1 5 2.1 lime;e -4.34 0 45.33 1.5 5 1.5 lime;e -4.2 0 44.74 1.5 5 1.5 lime;e -3.98 0 44.16 1.5 5 1.5 lime;e -3.69 0 43.62 1.5 5 1.5 lime;e -3.32 0 43.13 1.5 5 1.5 lime;e -2.89 0 42.7 1.5 5 1.5 lime;e -2.4 0 42.33 1.5 5 1.5 lime;e -1.86 0 42.03 1.5 5 1.5 lime;e -1.29 0 41.81 1.5 5 1.5 lime;e -4.62 0 45 2.1 5 2.1 lime;e -4.62 0 45 1.5 5 1.5 lime;e -4.43 0 44.37 1.5 5 1.5 lime;e -4.16 0 43.77 1.5 5 1.5 lime;e -3.81 0 43.21 1.5 5 1.5 lime;e -3.38 0 42.7 1.5 5 1.5 lime;e -2.89 0 42.26 1.5 5 1.5 lime;e -2.34 0 41.9 1.5 5 1.5 lime;e -1.75 0 41.61 1.5 5 1.5 lime;e -1.12 0 41.41 1.5 5 1.5 lime;e -4.88 0 44.64 2.1 5 2.1 lime;e -4.88 0 44.64 1.5 5 1.5 lime;e -4.64 0 43.97 1.5 5 1.5 lime;e -4.31 0 43.34 1.5 5 1.5 lime;e -3.9 0 42.77 1.5 5 1.5 lime;e -3.41 0 42.26 1.5 5 1.5 lime;e -2.85 0 41.82 1.5 5 1.5 lime;e -2.24 0 41.46 1.5 5 1.5 lime;e -1.58 0 41.19 1.5 5 1.5 lime;e -0.9 0 41.02 1.5 5 1.5 lime;e -5.1 0 44.24 2.1 5 2.1 lime;e -5.1 0 44.24 1.5 5 1.5 lime;e -4.81 0 43.54 1.5 5 1.5 lime;e -4.42 0 42.9 1.5 5 1.5 lime;e -3.94 0 42.31 1.5 5 1.5 lime;e -3.39 0 41.8 1.5 5 1.5 lime;e -2.77 0 41.36 1.5 5 1.5 lime;e -2.09 0 41.02 1.5 5 1.5 lime;e -1.38 0 40.78 1.5 5 1.5 lime;e -0.64 0 40.64 1.5 5 1.5 lime;e -5.3 0 43.81 2.1 5 2.1 lime;e -5.3 0 43.81 1.5 5 1.5 lime;e -4.94 0 43.09 1.5 5 1.5 lime;e -4.49 0 42.43 1.5 5 1.5 lime;e -3.95 0 41.83 1.5 5 1.5 lime;e -3.33 0 41.33 1.5 5 1.5 lime;e -2.64 0 40.91 1.5 5 1.5 lime;e -1.9 0 40.59 1.5 5 1.5 lime;e -1.13 0 40.38 1.5 5 1.5 lime;e -0.33 0 40.27 1.5 5 1.5 lime;e -5.46 0 43.34 2.1 5 2.1 lime;e -5.46 0 43.34 1.5 5 1.5 lime;e -5.04 0 42.61 1.5 5 1.5 lime;e -4.52 0 41.94 1.5 5 1.5 lime;e -3.91 0 41.35 1.5 5 1.5 lime;e -3.22 0 40.85 1.5 5 1.5 lime;e -2.47 0 40.45 1.5 5 1.5 lime;e -1.67 0 40.16 1.5 5 1.5 lime;e -0.84 0 39.98 1.5 5 1.5 lime;e 0.01 0 39.93 1.5 5 1.5 lime;e -5.59 0 42.86 2.1 5 2.1 lime;e -5.59 0 42.86 1.5 5 1.5 lime;e -5.1 0 42.11 1.5 5 1.5 lime;e -4.5 0 41.43 1.5 5 1.5 lime;e -3.82 0 40.85 1.5 5 1.5 lime;e -3.07 0 40.37 1.5 5 1.5 lime;e -2.25 0 39.99 1.5 5 1.5 lime;e -1.39 0 39.74 1.5 5 1.5 lime;e -0.5 0 39.61 1.5 5 1.5 lime;e 0.39 0 39.6 1.5 5 1.5 lime;e -5.67 0 42.34 2.1 5 2.1 lime;e -5.67 0 42.34 1.5 5 1.5 lime;e -5.11 0 41.59 1.5 5 1.5 lime;e -4.44 0 40.92 1.5 5 1.5 lime;e -3.69 0 40.35 1.5 5 1.5 lime;e -2.87 0 39.89 1.5 5 1.5 lime;e -1.98 0 39.55 1.5 5 1.5 lime;e -1.06 0 39.33 1.5 5 1.5 lime;e -0.12 0 39.25 1.5 5 1.5 lime;e 0.82 0 39.3 1.5 5 1.5 lime;e -5.72 0 41.81 2.1 5 2.1 lime;e -5.72 0 41.81 1.5 5 1.5 lime;e -5.08 0 41.05 1.5 5 1.5 lime;e -4.34 0 40.39 1.5 5 1.5 lime;e -3.51 0 39.84 1.5 5 1.5 lime;e -2.62 0 39.41 1.5 5 1.5 lime;e -1.67 0 39.11 1.5 5 1.5 lime;e -0.7 0 38.95 1.5 5 1.5 lime;e 0.29 0 38.92 1.5 5 1.5 lime;e 1.28 0 39.03 1.5 5 1.5 lime;e -5.72 0 41.26 2.1 5 2.1 lime;e -5.72 0 41.26 1.5 5 1.5 lime;e -5 0 40.51 1.5 5 1.5 lime;e -4.18 0 39.87 1.5 5 1.5 lime;e -3.29 0 39.34 1.5 5 1.5 lime;e -2.32 0 38.95 1.5 5 1.5 lime;e -1.32 0 38.69 1.5 5 1.5 lime;e -0.28 0 38.58 1.5 5 1.5 lime;e 0.75 0 38.61 1.5 5 1.5 lime;e 1.78 0 38.79 1.5 5 1.5 lime;e -5.67 0 40.7 2.1 5 2.1 lime;e -5.67 0 40.7 1.5 5 1.5 lime;e -4.87 0 39.96 1.5 5 1.5 lime;e -3.98 0 39.34 1.5 5 1.5 lime;e -3.01 0 38.85 1.5 5 1.5 lime;e -1.98 0 38.5 1.5 5 1.5 lime;e -0.92 0 38.29 1.5 5 1.5 lime;e 0.17 0 38.24 1.5 5 1.5 lime;e 1.25 0 38.34 1.5 5 1.5 lime;e 2.31 0 38.59 1.5 5 1.5 lime;e -5.57 0 40.12 2.1 5 2.1 lime;e -5.57 0 40.12 1.5 5 1.5 lime;e -4.7 0 39.4 1.5 5 1.5 lime;e -3.73 0 38.81 1.5 5 1.5 lime;e -2.69 0 38.36 1.5 5 1.5 lime;e -1.6 0 38.06 1.5 5 1.5 lime;e -0.47 0 37.91 1.5 5 1.5 lime;e 0.66 0 37.93 1.5 5 1.5 lime;e 1.78 0 38.1 1.5 5 1.5 lime;e 2.87 0 38.42 1.5 5 1.5 lime;e -5.43 0 39.54 2.1 5 2.1 lime;e -5.43 0 39.54 1.5 5 1.5 lime;e -4.47 0 38.84 1.5 5 1.5 lime;e -3.43 0 38.29 1.5 5 1.5 lime;e -2.32 0 37.89 1.5 5 1.5 lime;e -1.16 0 37.64 1.5 5 1.5 lime;e 0.01 0 37.56 1.5 5 1.5 lime;e 1.19 0 37.65 1.5 5 1.5 lime;e 2.34 0 37.89 1.5 5 1.5 lime;e 3.45 0 38.3 1.5 5 1.5 lime;e -5.23 0 38.95 2.1 5 2.1 lime;e -5.23 0 38.95 1.5 5 1.5 lime;e -4.19 0 38.29 1.5 5 1.5 lime;e -3.08 0 37.78 1.5 5 1.5 lime;e -1.9 0 37.43 1.5 5 1.5 lime;e -0.69 0 37.25 1.5 5 1.5 lime;e 0.54 0 37.24 1.5 5 1.5 lime;e 1.76 0 37.4 1.5 5 1.5 lime;e 2.94 0 37.73 1.5 5 1.5 lime;e 4.06 0 38.22 1.5 5 1.5 lime;e -4.98 0 38.37 2.1 5 2.1 lime;e -4.98 0 38.37 1.5 5 1.5 lime;e -3.87 0 37.75 1.5 5 1.5 lime;e -2.68 0 37.29 1.5 5 1.5 lime;e -1.44 0 37 1.5 5 1.5 lime;e -0.17 0 36.89 1.5 5 1.5 lime;e 1.11 0 36.95 1.5 5 1.5 lime;e 2.36 0 37.2 1.5 5 1.5 lime;e 3.56 0 37.61 1.5 5 1.5 lime;e 4.7 0 38.19 1.5 5 1.5 lime;e -4.68 0 37.79 2.1 5 2.1 lime;e -4.68 0 37.79 1.5 5 1.5 lime;e -3.49 0 37.22 1.5 5 1.5 lime;e -2.23 0 36.82 1.5 5 1.5 lime;e -0.93 0 36.6 1.5 5 1.5 lime;e 0.39 0 36.56 1.5 5 1.5 lime;e 1.71 0 36.71 1.5 5 1.5 lime;e 2.99 0 37.03 1.5 5 1.5 lime;e 4.21 0 37.54 1.5 5 1.5 lime;e 5.35 0 38.21 1.5 5 1.5 lime;e -4.33 0 37.22 2.1 5 2.1 lime;e -4.33 0 37.22 1.5 5 1.5 lime;e -3.06 0 36.7 1.5 5 1.5 lime;e -1.74 0 36.37 1.5 5 1.5 lime;e -0.38 0 36.22 1.5 5 1.5 lime;e 0.99 0 36.26 1.5 5 1.5 lime;e 2.34 0 36.5 1.5 5 1.5 lime;e 3.65 0 36.92 1.5 5 1.5 lime;e 4.88 0 37.51 1.5 5 1.5 lime;e 6.01 0 38.28 1.5 5 1.5 lime;e -3.93 0 36.67 2.1 5 2.1 lime;e -3.93 0 36.67 1.5 5 1.5 lime;e -2.59 0 36.21 1.5 5 1.5 lime;e -1.2 0 35.95 1.5 5 1.5 lime;e 0.22 0 35.88 1.5 5 1.5 lime;e 1.63 0 36.01 1.5 5 1.5 lime;e 3.01 0 36.33 1.5 5 1.5 lime;e 4.33 0 36.85 1.5 5 1.5 lime;e 5.56 0 37.54 1.5 5 1.5 lime;e 6.69 0 38.4 1.5 5 1.5 lime;e -3.47 0 36.13 2.1 5 2.1 lime;e -3.47 0 36.13 1.5 5 1.5 lime;e -2.06 0 35.74 1.5 5 1.5 lime;e -0.61 0 35.56 1.5 5 1.5 lime;e 0.85 0 35.57 1.5 5 1.5 lime;e 2.3 0 35.79 1.5 5 1.5 lime;e 3.7 0 36.21 1.5 5 1.5 lime;e 5.03 0 36.83 1.5 5 1.5 lime;e 6.26 0 37.62 1.5 5 1.5 lime;e 7.37 0 38.57 1.5 5 1.5 lime;e -2.97 0 35.62 2.1 5 2.1 lime;e -2.97 0 35.62 1.5 5 1.5 lime;e -1.49 0 35.3 1.5 5 1.5 lime;e 0.02 0 35.2 1.5 5 1.5 lime;e 1.52 0 35.31 1.5 5 1.5 lime;e 3 0 35.63 1.5 5 1.5 lime;e 4.42 0 36.15 1.5 5 1.5 lime;e 5.75 0 36.86 1.5 5 1.5 lime;e 6.97 0 37.75 1.5 5 1.5 lime;e 8.05 0 38.8 1.5 5 1.5 lime;e -2.41 0 35.13 2.1 5 2.1 lime;e -2.41 0 35.13 1.5 5 1.5 lime;e -0.87 0 34.9 1.5 5 1.5 lime;e 0.69 0 34.88 1.5 5 1.5 lime;e 2.23 0 35.09 1.5 5 1.5 lime;e 3.73 0 35.51 1.5 5 1.5 lime;e 5.16 0 36.13 1.5 5 1.5 lime;e 6.49 0 36.95 1.5 5 1.5 lime;e 7.69 0 37.94 1.5 5 1.5 lime;e 8.74 0 39.09 1.5 5 1.5 lime;e -1.81 0 34.67 2.1 5 2.1 lime;e -1.81 0 34.67 1.5 5 1.5 lime;e -0.21 0 34.53 1.5 5 1.5 lime;e 1.39 0 34.61 1.5 5 1.5 lime;e 2.97 0 34.92 1.5 5 1.5 lime;e 4.49 0 35.44 1.5 5 1.5 lime;e 5.92 0 36.17 1.5 5 1.5 lime;e 7.23 0 37.09 1.5 5 1.5 lime;e 8.4 0 38.19 1.5 5 1.5 lime;e 9.41 0 39.43 1.5 5 1.5 lime;e -1.16 0 34.24 2.1 5 2.1 lime;e -1.16 0 34.24 1.5 5 1.5 lime;e 0.49 0 34.2 1.5 5 1.5 lime;e 2.13 0 34.38 1.5 5 1.5 lime;e 3.73 0 34.79 1.5 5 1.5 lime;e 5.26 0 35.42 1.5 5 1.5 lime;e 6.69 0 36.26 1.5 5 1.5 lime;e 7.98 0 37.29 1.5 5 1.5 lime;e 9.12 0 38.49 1.5 5 1.5 lime;e 10.08 0 39.83 1.5 5 1.5 lime;e -0.47 0 33.86 2.1 5 2.1 lime;e -0.47 0 33.86 1.5 5 1.5 lime;e 1.23 0 33.91 1.5 5 1.5 lime;e 2.91 0 34.2 1.5 5 1.5 lime;e 4.52 0 34.72 1.5 5 1.5 lime;e 6.05 0 35.47 1.5 5 1.5 lime;e 7.46 0 36.41 1.5 5 1.5 lime;e 8.73 0 37.55 1.5 5 1.5 lime;e 9.82 0 38.85 1.5 5 1.5 lime;e 10.72 0 40.29 1.5 5 1.5 lime;e 0.27 0 33.52 2.1 5 2.1 lime;e 0.27 0 33.52 1.5 5 1.5 lime;e 2.01 0 33.68 1.5 5 1.5 lime;e 3.71 0 34.08 1.5 5 1.5 lime;e 5.34 0 34.71 1.5 5 1.5 lime;e 6.86 0 35.57 1.5 5 1.5 lime;e 8.25 0 36.63 1.5 5 1.5 lime;e 9.48 0 37.87 1.5 5 1.5 lime;e 10.52 0 39.27 1.5 5 1.5 lime;e 11.35 0 40.8 1.5 5 1.5 lime;e 1.05 0 33.22 2.1 5 2.1 lime;e 1.05 0 33.22 1.5 5 1.5 lime;e 2.82 0 33.49 1.5 5 1.5 lime;e 4.54 0 34 1.5 5 1.5 lime;e 6.17 0 34.75 1.5 5 1.5 lime;e 7.68 0 35.73 1.5 5 1.5 lime;e 9.03 0 36.9 1.5 5 1.5 lime;e 10.22 0 38.25 1.5 5 1.5 lime;e 11.2 0 39.75 1.5 5 1.5 lime;e 11.96 0 41.37 1.5 5 1.5 lime;e 1.86 0 32.97 2.1 5 2.1 lime;e 1.86 0 32.97 1.5 5 1.5 lime;e 3.66 0 33.36 1.5 5 1.5 lime;e 5.39 0 33.99 1.5 5 1.5 lime;e 7.01 0 34.86 1.5 5 1.5 lime;e 8.5 0 35.95 1.5 5 1.5 lime;e 9.82 0 37.23 1.5 5 1.5 lime;e 10.94 0 38.69 1.5 5 1.5 lime;e 11.86 0 40.28 1.5 5 1.5 lime;e 12.54 0 41.99 1.5 5 1.5 lime;e 2.7 0 32.77 2.1 5 2.1 lime;e 2.7 0 32.77 1.5 5 1.5 lime;e 4.52 0 33.28 1.5 5 1.5 lime;e 6.25 0 34.04 1.5 5 1.5 lime;e 7.86 0 35.03 1.5 5 1.5 lime;e 9.32 0 36.23 1.5 5 1.5 lime;e 10.59 0 37.63 1.5 5 1.5 lime;e 11.65 0 39.18 1.5 5 1.5 lime;e 12.49 0 40.88 1.5 5 1.5 lime;e 13.08 0 42.67 1.5 5 1.5 lime;e 3.58 0 32.63 2.1 5 2.1 lime;e 3.58 0 32.63 1.5 5 1.5 lime;e 5.41 0 33.26 1.5 5 1.5 lime;e 7.13 0 34.14 1.5 5 1.5 lime;e 8.72 0 35.25 1.5 5 1.5 lime;e 10.13 0 36.58 1.5 5 1.5 lime;e 11.35 0 38.08 1.5 5 1.5 lime;e 12.34 0 39.74 1.5 5 1.5 lime;e 13.09 0 41.53 1.5 5 1.5 lime;e 13.59 0 43.4 1.5 5 1.5 lime;e 4.48 0 32.55 2.1 5 2.1 lime;e 4.48 0 32.55 1.5 5 1.5 lime;e 6.31 0 33.31 1.5 5 1.5 lime;e 8.02 0 34.31 1.5 5 1.5 lime;e 9.57 0 35.55 1.5 5 1.5 lime;e 10.94 0 36.99 1.5 5 1.5 lime;e 12.09 0 38.6 1.5 5 1.5 lime;e 13 0 40.36 1.5 5 1.5 lime;e 13.66 0 42.23 1.5 5 1.5 lime;e 14.06 0 44.17 1.5 5 1.5 lime;e 5.4 0 32.53 2.1 5 2.1 lime;e 5.4 0 32.53 1.5 5 1.5 lime;e 7.23 0 33.42 1.5 5 1.5 lime;e 8.92 0 34.55 1.5 5 1.5 lime;e 10.43 0 35.91 1.5 5 1.5 lime;e 11.73 0 37.46 1.5 5 1.5 lime;e 12.81 0 39.18 1.5 5 1.5 lime;e 13.64 0 41.03 1.5 5 1.5 lime;e 14.2 0 42.99 1.5 5 1.5 lime;e 14.48 0 45 1.5 5 1.5 lime;e 6.35 0 32.57 2.1 5 2.1 lime;e 6.35 0 32.57 1.5 5 1.5 lime;e 8.16 0 33.59 1.5 5 1.5 lime;e 9.81 0 34.85 1.5 5 1.5 lime;e 11.27 0 36.33 1.5 5 1.5 lime;e 12.51 0 38 1.5 5 1.5 lime;e 13.5 0 39.82 1.5 5 1.5 lime;e 14.23 0 41.77 1.5 5 1.5 lime;e 14.69 0 43.79 1.5 5 1.5 lime;e 14.85 0 45.86 1.5 5 1.5 lime;e 7.3 0 32.68 2.1 5 2.1 lime;e 7.3 0 32.68 1.5 5 1.5 lime;e 9.09 0 33.83 1.5 5 1.5 lime;e 10.7 0 35.22 1.5 5 1.5 lime;e 12.1 0 36.82 1.5 5 1.5 lime;e 13.26 0 38.6 1.5 5 1.5 lime;e 14.16 0 40.52 1.5 5 1.5 lime;e 14.79 0 42.55 1.5 5 1.5 lime;e 15.13 0 44.65 1.5 5 1.5 lime;e 15.17 0 46.77 1.5 5 1.5 lime;e 8.27 0 32.86 2.1 5 2.1 lime;e 8.27 0 32.86 1.5 5 1.5 lime;e 10.02 0 34.14 1.5 5 1.5 lime;e 11.58 0 35.66 1.5 5 1.5 lime;e 12.91 0 37.37 1.5 5 1.5 lime;e 13.98 0 39.26 1.5 5 1.5 lime;e 14.79 0 41.28 1.5 5 1.5 lime;e 15.3 0 43.39 1.5 5 1.5 lime;e 15.52 0 45.55 1.5 5 1.5 lime;e 15.43 0 47.72 1.5 5 1.5 lime;e 9.24 0 33.1 2.1 5 2.1 lime;e 9.24 0 33.1 1.5 5 1.5 lime;e 10.95 0 34.52 1.5 5 1.5 lime;e 12.44 0 36.16 1.5 5 1.5 lime;e 13.69 0 37.99 1.5 5 1.5 lime;e 14.68 0 39.98 1.5 5 1.5 lime;e 15.37 0 42.09 1.5 5 1.5 lime;e 15.77 0 44.27 1.5 5 1.5 lime;e 15.85 0 46.49 1.5 5 1.5 lime;e 15.63 0 48.7 1.5 5 1.5 lime;e 10.21 0 33.42 2.1 5 2.1 lime;e 10.21 0 33.42 1.5 5 1.5 lime;e 11.86 0 34.97 1.5 5 1.5 lime;e 13.29 0 36.73 1.5 5 1.5 lime;e 14.45 0 38.68 1.5 5 1.5 lime;e 15.33 0 40.76 1.5 5 1.5 lime;e 15.91 0 42.95 1.5 5 1.5 lime;e 16.18 0 45.2 1.5 5 1.5 lime;e 16.13 0 47.47 1.5 5 1.5 lime;e 15.77 0 49.71 1.5 5 1.5 lime;e 11.17 0 33.81 2.1 5 2.1 lime;e 11.17 0 33.81 1.5 5 1.5 lime;e 12.76 0 35.48 1.5 5 1.5 lime;e 14.11 0 37.37 1.5 5 1.5 lime;e 15.17 0 39.42 1.5 5 1.5 lime;e 15.94 0 41.6 1.5 5 1.5 lime;e 16.4 0 43.87 1.5 5 1.5 lime;e 16.54 0 46.18 1.5 5 1.5 lime;e 16.35 0 48.48 1.5 5 1.5 lime;e 15.84 0 50.74 1.5 5 1.5 lime;e 12.12 0 34.26 2.1 5 2.1 lime;e 12.12 0 34.26 1.5 5 1.5 lime;e 13.64 0 36.07 1.5 5 1.5 lime;e 14.9 0 38.07 1.5 5 1.5 lime;e 15.86 0 40.23 1.5 5 1.5 lime;e 16.51 0 42.5 1.5 5 1.5 lime;e 16.83 0 44.83 1.5 5 1.5 lime;e 16.83 0 47.19 1.5 5 1.5 lime;e 16.5 0 49.53 1.5 5 1.5 lime;e 15.85 0 51.8 1.5 5 1.5 lime;e 13.06 0 34.79 2.1 5 2.1 lime;e 13.06 0 34.79 1.5 5 1.5 lime;e 14.5 0 36.72 1.5 5 1.5 lime;e 15.65 0 38.84 1.5 5 1.5 lime;e 16.5 0 41.09 1.5 5 1.5 lime;e 17.02 0 43.44 1.5 5 1.5 lime;e 17.21 0 45.84 1.5 5 1.5 lime;e 17.07 0 48.25 1.5 5 1.5 lime;e 16.59 0 50.6 1.5 5 1.5 lime;e 15.78 0 52.87 1.5 5 1.5 lime;e 13.98 0 35.39 2.1 5 2.1 lime;e 13.98 0 35.39 1.5 5 1.5 lime;e 15.32 0 37.44 1.5 5 1.5 lime;e 16.37 0 39.67 1.5 5 1.5 lime;e 17.09 0 42.01 1.5 5 1.5 lime;e 17.48 0 44.44 1.5 5 1.5 lime;e 17.53 0 46.89 1.5 5 1.5 lime;e 17.23 0 49.33 1.5 5 1.5 lime;e 16.6 0 51.7 1.5 5 1.5 lime;e 15.64 0 53.96 1.5 5 1.5 lime;e 14.87 0 36.06 2.1 5 2.1 lime;e 14.87 0 36.06 1.5 5 1.5 lime;e 16.11 0 38.23 1.5 5 1.5 lime;e 17.04 0 40.56 1.5 5 1.5 lime;e 17.63 0 42.99 1.5 5 1.5 lime;e 17.88 0 45.48 1.5 5 1.5 lime;e 17.78 0 47.98 1.5 5 1.5 lime;e 17.33 0 50.44 1.5 5 1.5 lime;e 16.54 0 52.81 1.5 5 1.5 lime;e 15.43 0 55.06 1.5 5 1.5 lime;e 15.73 0 36.8 2.1 5 2.1 lime;e 15.73 0 36.8 1.5 5 1.5 lime;e 16.86 0 39.08 1.5 5 1.5 lime;e 17.66 0 41.51 1.5 5 1.5 lime;e 18.12 0 44.01 1.5 5 1.5 lime;e 18.22 0 46.56 1.5 5 1.5 lime;e 17.96 0 49.1 1.5 5 1.5 lime;e 17.35 0 51.57 1.5 5 1.5 lime;e 16.4 0 53.94 1.5 5 1.5 lime;e 15.14 0 56.15 1.5 5 1.5 lime;e 16.56 0 37.61 2.1 5 2.1 lime;e 16.56 0 37.61 1.5 5 1.5 lime;e 17.57 0 40 1.5 5 1.5 lime;e 18.23 0 42.51 1.5 5 1.5 lime;e 18.54 0 45.09 1.5 5 1.5 lime;e 18.49 0 47.68 1.5 5 1.5 lime;e 18.07 0 50.25 1.5 5 1.5 lime;e 17.3 0 52.73 1.5 5 1.5 lime;e 16.19 0 55.07 1.5 5 1.5 lime;e 14.77 0 57.25 1.5 5 1.5 lime;e 17.34 0 38.48 2.1 5 2.1 lime;e 17.34 0 38.48 1.5 5 1.5 lime;e 18.22 0 40.97 1.5 5 1.5 lime;e 18.74 0 43.57 1.5 5 1.5 lime;e 18.9 0 46.2 1.5 5 1.5 lime;e 18.69 0 48.84 1.5 5 1.5 lime;e 18.11 0 51.42 1.5 5 1.5 lime;e 17.17 0 53.89 1.5 5 1.5 lime;e 15.9 0 56.21 1.5 5 1.5 lime;e 14.32 0 58.33 1.5 5 1.5 lime;e 18.08 0 39.42 2.1 5 2.1 lime;e 18.08 0 39.42 1.5 5 1.5 lime;e 18.82 0 42.01 1.5 5 1.5 lime;e 19.19 0 44.67 1.5 5 1.5 lime;e 19.19 0 47.36 1.5 5 1.5 lime;e 18.81 0 50.03 1.5 5 1.5 lime;e 18.07 0 52.61 1.5 5 1.5 lime;e 16.97 0 55.07 1.5 5 1.5 lime;e 15.54 0 57.35 1.5 5 1.5 lime;e 13.8 0 59.4 1.5 5 1.5 lime;e 18.76 0 40.42 2.1 5 2.1 lime;e 18.76 0 40.42 1.5 5 1.5 lime;e 19.36 0 43.09 1.5 5 1.5 lime;e 19.57 0 45.82 1.5 5 1.5 lime;e 19.41 0 48.55 1.5 5 1.5 lime;e 18.86 0 51.24 1.5 5 1.5 lime;e 17.95 0 53.82 1.5 5 1.5 lime;e 16.68 0 56.25 1.5 5 1.5 lime;e 15.09 0 58.47 1.5 5 1.5 lime;e 13.2 0 60.46 1.5 5 1.5 lime;e 19.39 0 41.48 2.1 5 2.1 lime;e 19.39 0 41.48 1.5 5 1.5 lime;e 19.83 0 44.23 1.5 5 1.5 lime;e 19.89 0 47.01 1.5 5 1.5 lime;e 19.55 0 49.78 1.5 5 1.5 lime;e 18.83 0 52.47 1.5 5 1.5 lime;e 17.75 0 55.03 1.5 5 1.5 lime;e 16.31 0 57.42 1.5 5 1.5 lime;e 14.56 0 59.58 1.5 5 1.5 lime;e 12.52 0 61.48 1.5 5 1.5 lime;e 19.96 0 42.59 2.1 5 2.1 lime;e 19.96 0 42.59 1.5 5 1.5 lime;e 20.24 0 45.41 1.5 5 1.5 lime;e 20.13 0 48.24 1.5 5 1.5 lime;e 19.62 0 51.03 1.5 5 1.5 lime;e 18.72 0 53.71 1.5 5 1.5 lime;e 17.46 0 56.25 1.5 5 1.5 lime;e 15.86 0 58.59 1.5 5 1.5 lime;e 13.95 0 60.68 1.5 5 1.5 lime;e 11.77 0 62.48 1.5 5 1.5 lime;e 20.46 0 43.76 2.1 5 2.1 lime;e 20.46 0 43.76 1.5 5 1.5 lime;e 20.58 0 46.63 1.5 5 1.5 lime;e 20.29 0 49.5 1.5 5 1.5 lime;e 19.6 0 52.3 1.5 5 1.5 lime;e 18.53 0 54.97 1.5 5 1.5 lime;e 17.1 0 57.47 1.5 5 1.5 lime;e 15.33 0 59.74 1.5 5 1.5 lime;e 13.26 0 61.75 1.5 5 1.5 lime;e 10.94 0 63.44 1.5 5 1.5 lime;e 20.9 0 44.97 2.1 5 2.1 lime;e 20.9 0 44.97 1.5 5 1.5 lime;e 20.84 0 47.9 1.5 5 1.5 lime;e 20.37 0 50.79 1.5 5 1.5 lime;e 19.5 0 53.58 1.5 5 1.5 lime;e 18.25 0 56.23 1.5 5 1.5 lime;e 16.65 0 58.68 1.5 5 1.5 lime;e 14.72 0 60.88 1.5 5 1.5 lime;e 12.5 0 62.78 1.5 5 1.5 lime;e 10.03 0 64.36 1.5 5 1.5 lime;e 21.26 0 46.23 2.1 5 2.1 lime;e 21.26 0 46.23 1.5 5 1.5 lime;e 21.02 0 49.19 1.5 5 1.5 lime;e 20.37 0 52.1 1.5 5 1.5 lime;e 19.32 0 54.88 1.5 5 1.5 lime;e 17.89 0 57.49 1.5 5 1.5 lime;e 16.11 0 59.87 1.5 5 1.5 lime;e 14.02 0 61.99 1.5 5 1.5 lime;e 11.65 0 63.79 1.5 5 1.5 lime;e 9.06 0 65.24 1.5 5 1.5 lime;e 21.55 0 47.53 2.1 5 2.1 lime;e 21.55 0 47.53 1.5 5 1.5 lime;e 21.12 0 50.52 1.5 5 1.5 lime;e 20.28 0 53.42 1.5 5 1.5 lime;e 19.05 0 56.18 1.5 5 1.5 lime;e 17.44 0 58.74 1.5 5 1.5 lime;e 15.49 0 61.05 1.5 5 1.5 lime;e 13.24 0 63.06 1.5 5 1.5 lime;e 10.73 0 64.75 1.5 5 1.5 lime;e 8.01 0 66.06 1.5 5 1.5 lime;e 21.75 0 48.86 2.1 5 2.1 lime;e 21.75 0 48.86 1.5 5 1.5 lime;e 21.14 0 51.87 1.5 5 1.5 lime;e 20.11 0 54.76 1.5 5 1.5 lime;e 18.69 0 57.48 1.5 5 1.5 lime;e 16.91 0 59.98 1.5 5 1.5 lime;e 14.79 0 62.2 1.5 5 1.5 lime;e 12.39 0 64.11 1.5 5 1.5 lime;e 9.74 0 65.66 1.5 5 1.5 lime;e 6.9 0 66.82 1.5 5 1.5 lime;e 21.87 0 50.22 2.1 5 2.1 lime;e 21.87 0 50.22 1.5 5 1.5 lime;e 21.07 0 53.24 1.5 5 1.5 lime;e 19.85 0 56.1 1.5 5 1.5 lime;e 18.25 0 58.78 1.5 5 1.5 lime;e 16.29 0 61.2 1.5 5 1.5 lime;e 14.01 0 63.32 1.5 5 1.5 lime;e 11.45 0 65.11 1.5 5 1.5 lime;e 8.67 0 66.52 1.5 5 1.5 lime;e 5.73 0 67.53 1.5 5 1.5 lime;e 21.9 0 51.61 2.1 5 2.1 lime;e 21.9 0 51.61 1.5 5 1.5 lime;e 20.91 0 54.61 1.5 5 1.5 lime;e 19.5 0 57.45 1.5 5 1.5 lime;e 17.71 0 60.06 1.5 5 1.5 lime;e 15.58 0 62.39 1.5 5 1.5 lime;e 13.14 0 64.4 1.5 5 1.5 lime;e 10.44 0 66.06 1.5 5 1.5 lime;e 7.54 0 67.32 1.5 5 1.5 lime;e 4.49 0 68.16 1.5 5 1.5 lime;e 21.85 0 53.02 2.1 5 2.1 lime;e 21.85 0 53.02 1.5 5 1.5 lime;e 20.66 0 56 1.5 5 1.5 lime;e 19.06 0 58.78 1.5 5 1.5 lime;e 17.09 0 61.32 1.5 5 1.5 lime;e 14.78 0 63.55 1.5 5 1.5 lime;e 12.19 0 65.44 1.5 5 1.5 lime;e 9.36 0 66.96 1.5 5 1.5 lime;e 6.34 0 68.06 1.5 5 1.5 lime;e 3.2 0 68.73 1.5 5 1.5 lime;e 21.7 0 54.44 2.1 5 2.1 lime;e 21.7 0 54.44 1.5 5 1.5 lime;e 20.31 0 57.38 1.5 5 1.5 lime;e 18.53 0 60.11 1.5 5 1.5 lime;e 16.38 0 62.56 1.5 5 1.5 lime;e 13.91 0 64.68 1.5 5 1.5 lime;e 11.16 0 66.44 1.5 5 1.5 lime;e 8.2 0 67.79 1.5 5 1.5 lime;e 5.08 0 68.73 1.5 5 1.5 lime;e 1.86 0 69.21 1.5 5 1.5 lime;e 21.47 0 55.87 2.1 5 2.1 lime;e 21.47 0 55.87 1.5 5 1.5 lime;e 19.88 0 58.77 1.5 5 1.5 lime;e 17.9 0 61.41 1.5 5 1.5 lime;e 15.58 0 63.76 1.5 5 1.5 lime;e 12.95 0 65.76 1.5 5 1.5 lime;e 10.06 0 67.37 1.5 5 1.5 lime;e 6.98 0 68.57 1.5 5 1.5 lime;e 3.76 0 69.32 1.5 5 1.5 lime;e 0.47 0 69.62 1.5 5 1.5 lime;e 21.13 0 57.29 2.1 5 2.1 lime;e 21.13 0 57.29 1.5 5 1.5 lime;e 19.35 0 60.13 1.5 5 1.5 lime;e 17.19 0 62.7 1.5 5 1.5 lime;e 14.69 0 64.93 1.5 5 1.5 lime;e 11.91 0 66.8 1.5 5 1.5 lime;e 8.89 0 68.25 1.5 5 1.5 lime;e 5.7 0 69.28 1.5 5 1.5 lime;e 2.39 0 69.84 1.5 5 1.5 lime;e -0.96 0 69.94 1.5 5 1.5 lime;e 20.71 0 58.72 2.1 5 2.1 lime;e 20.71 0 58.72 1.5 5 1.5 lime;e 18.73 0 61.48 1.5 5 1.5 lime;e 16.38 0 63.95 1.5 5 1.5 lime;e 13.72 0 66.06 1.5 5 1.5 lime;e 10.79 0 67.77 1.5 5 1.5 lime;e 7.64 0 69.07 1.5 5 1.5 lime;e 4.35 0 69.91 1.5 5 1.5 lime;e 0.97 0 70.28 1.5 5 1.5 lime;e -2.43 0 70.18 1.5 5 1.5 lime;e 20.18 0 60.13 2.1 5 2.1 lime;e 20.18 0 60.13 1.5 5 1.5 lime;e 18.01 0 62.81 1.5 5 1.5 lime;e 15.49 0 65.16 1.5 5 1.5 lime;e 12.67 0 67.13 1.5 5 1.5 lime;e 9.59 0 68.69 1.5 5 1.5 lime;e 6.33 0 69.81 1.5 5 1.5 lime;e 2.95 0 70.46 1.5 5 1.5 lime;e -0.49 0 70.63 1.5 5 1.5 lime;e -3.93 0 70.32 1.5 5 1.5 lime;e 19.56 0 61.53 2.1 5 2.1 lime;e 19.56 0 61.53 1.5 5 1.5 lime;e 17.21 0 64.1 1.5 5 1.5 lime;e 14.51 0 66.33 1.5 5 1.5 lime;e 11.53 0 68.15 1.5 5 1.5 lime;e 8.33 0 69.55 1.5 5 1.5 lime;e 4.96 0 70.48 1.5 5 1.5 lime;e 1.5 0 70.93 1.5 5 1.5 lime;e -2 0 70.9 1.5 5 1.5 lime;e -5.45 0 70.37 1.5 5 1.5 lime;e 18.85 0 62.9 2.1 5 2.1 lime;e 18.85 0 62.9 1.5 5 1.5 lime;e 16.31 0 65.36 1.5 5 1.5 lime;e 13.45 0 67.45 1.5 5 1.5 lime;e 10.32 0 69.11 1.5 5 1.5 lime;e 6.99 0 70.33 1.5 5 1.5 lime;e 3.53 0 71.06 1.5 5 1.5 lime;e 0 0 71.31 1.5 5 1.5 lime;e -3.53 0 71.06 1.5 5 1.5 lime;e -7 0 70.33 1.5 5 1.5 lime;e 18.04 0 64.24 2.1 5 2.1 lime;e 18.04 0 64.24 1.5 5 1.5 lime;e 15.32 0 66.57 1.5 5 1.5 lime;e 12.3 0 68.51 1.5 5 1.5 lime;e 9.04 0 70.01 1.5 5 1.5 lime;e 5.6 0 71.03 1.5 5 1.5 lime;e 2.05 0 71.57 1.5 5 1.5 lime;e -1.54 0 71.6 1.5 5 1.5 lime;e -5.1 0 71.14 1.5 5 1.5 lime;e -8.55 0 70.18 1.5 5 1.5 lime;e 17.14 0 65.54 2.1 5 2.1 lime;e 17.14 0 65.54 1.5 5 1.5 lime;e 14.24 0 67.74 1.5 5 1.5 lime;e 11.07 0 69.51 1.5 5 1.5 lime;e 7.68 0 70.83 1.5 5 1.5 lime;e 4.14 0 71.66 1.5 5 1.5 lime;e 0.52 0 71.98 1.5 5 1.5 lime;e -3.11 0 71.8 1.5 5 1.5 lime;e -6.68 0 71.11 1.5 5 1.5 lime;e -10.12 0 69.94 1.5 5 1.5 lime;e 16.14 0 66.8 2.1 5 2.1 lime;e 16.14 0 66.8 1.5 5 1.5 lime;e 13.08 0 68.85 1.5 5 1.5 lime;e 9.76 0 70.45 1.5 5 1.5 lime;e 6.26 0 71.57 1.5 5 1.5 lime;e 2.63 0 72.19 1.5 5 1.5 lime;e -1.05 0 72.3 1.5 5 1.5 lime;e -4.71 0 71.9 1.5 5 1.5 lime;e -8.28 0 70.99 1.5 5 1.5 lime;e -11.69 0 69.59 1.5 5 1.5 lime;e 15.05 0 68.01 2.1 5 2.1 lime;e 15.05 0 68.01 1.5 5 1.5 lime;e 11.84 0 69.89 1.5 5 1.5 lime;e 8.39 0 71.31 1.5 5 1.5 lime;e 4.77 0 72.23 1.5 5 1.5 lime;e 1.07 0 72.64 1.5 5 1.5 lime;e -2.66 0 72.53 1.5 5 1.5 lime;e -6.34 0 71.9 1.5 5 1.5 lime;e -9.89 0 70.76 1.5 5 1.5 lime;e -13.25 0 69.14 1.5 5 1.5 lime;e 13.88 0 69.16 2.1 5 2.1 lime;e 13.88 0 69.16 1.5 5 1.5 lime;e 10.51 0 70.87 1.5 5 1.5 lime;e 6.94 0 72.09 1.5 5 1.5 lime;e 3.23 0 72.81 1.5 5 1.5 lime;e -0.54 0 72.99 1.5 5 1.5 lime;e -4.3 0 72.66 1.5 5 1.5 lime;e -7.98 0 71.79 1.5 5 1.5 lime;e -11.5 0 70.43 1.5 5 1.5 lime;e -14.8 0 68.58 1.5 5 1.5 lime;e 0 0 46 2.1 5 2.1 sun;e 0 0 46 1.5 5 1.5 sun;e 0 0 46 1.5 5 1.5 sun;e 0 0 46 1.5 5 1.5 sun;e 0 0 46 1.5 5 1.5 sun;e 0 0 46 1.5 5 1.5 sun;e 0 0 46 1.5 5 1.5 sun;e 0 0 46 1.5 5 1.5 sun;e 0 0 46 1.5 5 1.5 sun;e 0 0 46 1.5 5 1.5 sun;e -0.26 0 45.79 2.1 5 2.1 sun;e -0.26 0 45.79 1.5 5 1.5 sun;e -0.23 0 45.75 1.5 5 1.5 sun;e -0.19 0 45.72 1.5 5 1.5 sun;e -0.15 0 45.7 1.5 5 1.5 sun;e -0.11 0 45.68 1.5 5 1.5 sun;e -0.06 0 45.67 1.5 5 1.5 sun;e -0.01 0 45.66 1.5 5 1.5 sun;e 0.03 0 45.66 1.5 5 1.5 sun;e 0.08 0 45.67 1.5 5 1.5 sun;e -0.49 0 45.54 2.1 5 2.1 sun;e -0.49 0 45.54 1.5 5 1.5 sun;e -0.43 0 45.48 1.5 5 1.5 sun;e -0.35 0 45.42 1.5 5 1.5 sun;e -0.26 0 45.38 1.5 5 1.5 sun;e -0.17 0 45.35 1.5 5 1.5 sun;e -0.08 0 45.33 1.5 5 1.5 sun;e 0.01 0 45.33 1.5 5 1.5 sun;e 0.11 0 45.33 1.5 5 1.5 sun;e 0.2 0 45.35 1.5 5 1.5 sun;e -0.7 0 45.27 2.1 5 2.1 sun;e -0.7 0 45.27 1.5 5 1.5 sun;e -0.59 0 45.18 1.5 5 1.5 sun;e -0.47 0 45.1 1.5 5 1.5 sun;e -0.34 0 45.05 1.5 5 1.5 sun;e -0.2 0 45.01 1.5 5 1.5 sun;e -0.06 0 44.99 1.5 5 1.5 sun;e 0.08 0 44.99 1.5 5 1.5 sun;e 0.22 0 45.01 1.5 5 1.5 sun;e 0.36 0 45.05 1.5 5 1.5 sun;e -0.87 0 44.97 2.1 5 2.1 sun;e -0.87 0 44.97 1.5 5 1.5 sun;e -0.72 0 44.86 1.5 5 1.5 sun;e -0.55 0 44.77 1.5 5 1.5 sun;e -0.37 0 44.7 1.5 5 1.5 sun;e -0.19 0 44.66 1.5 5 1.5 sun;e 0 0 44.65 1.5 5 1.5 sun;e 0.19 0 44.66 1.5 5 1.5 sun;e 0.37 0 44.7 1.5 5 1.5 sun;e 0.55 0 44.77 1.5 5 1.5 sun;e -1.01 0 44.65 2.1 5 2.1 sun;e -1.01 0 44.65 1.5 5 1.5 sun;e -0.81 0 44.52 1.5 5 1.5 sun;e -0.6 0 44.42 1.5 5 1.5 sun;e -0.37 0 44.35 1.5 5 1.5 sun;e -0.14 0 44.32 1.5 5 1.5 sun;e 0.1 0 44.32 1.5 5 1.5 sun;e 0.33 0 44.35 1.5 5 1.5 sun;e 0.56 0 44.41 1.5 5 1.5 sun;e 0.78 0 44.5 1.5 5 1.5 sun;e -1.11 0 44.31 2.1 5 2.1 sun;e -1.11 0 44.31 1.5 5 1.5 sun;e -0.87 0 44.17 1.5 5 1.5 sun;e -0.6 0 44.07 1.5 5 1.5 sun;e -0.33 0 44 1.5 5 1.5 sun;e -0.04 0 43.98 1.5 5 1.5 sun;e 0.24 0 43.99 1.5 5 1.5 sun;e 0.52 0 44.04 1.5 5 1.5 sun;e 0.79 0 44.13 1.5 5 1.5 sun;e 1.04 0 44.26 1.5 5 1.5 sun;e -1.18 0 43.95 2.1 5 2.1 sun;e -1.18 0 43.95 1.5 5 1.5 sun;e -0.88 0 43.81 1.5 5 1.5 sun;e -0.56 0 43.71 1.5 5 1.5 sun;e -0.24 0 43.65 1.5 5 1.5 sun;e 0.09 0 43.64 1.5 5 1.5 sun;e 0.42 0 43.68 1.5 5 1.5 sun;e 0.74 0 43.76 1.5 5 1.5 sun;e 1.05 0 43.88 1.5 5 1.5 sun;e 1.33 0 44.05 1.5 5 1.5 sun;e -1.2 0 43.58 2.1 5 2.1 sun;e -1.2 0 43.58 1.5 5 1.5 sun;e -0.85 0 43.44 1.5 5 1.5 sun;e -0.49 0 43.34 1.5 5 1.5 sun;e -0.11 0 43.3 1.5 5 1.5 sun;e 0.27 0 43.31 1.5 5 1.5 sun;e 0.64 0 43.38 1.5 5 1.5 sun;e 1 0 43.49 1.5 5 1.5 sun;e 1.34 0 43.66 1.5 5 1.5 sun;e 1.65 0 43.86 1.5 5 1.5 sun;e -1.19 0 43.2 2.1 5 2.1 sun;e -1.19 0 43.2 1.5 5 1.5 sun;e -0.78 0 43.07 1.5 5 1.5 sun;e -0.37 0 42.98 1.5 5 1.5 sun;e 0.06 0 42.96 1.5 5 1.5 sun;e 0.48 0 43 1.5 5 1.5 sun;e 0.89 0 43.1 1.5 5 1.5 sun;e 1.29 0 43.25 1.5 5 1.5 sun;e 1.66 0 43.46 1.5 5 1.5 sun;e 2 0 43.71 1.5 5 1.5 sun;e -1.13 0 42.82 2.1 5 2.1 sun;e -1.13 0 42.82 1.5 5 1.5 sun;e -0.68 0 42.69 1.5 5 1.5 sun;e -0.21 0 42.63 1.5 5 1.5 sun;e 0.27 0 42.64 1.5 5 1.5 sun;e 0.73 0 42.71 1.5 5 1.5 sun;e 1.18 0 42.84 1.5 5 1.5 sun;e 1.61 0 43.04 1.5 5 1.5 sun;e 2.01 0 43.29 1.5 5 1.5 sun;e 2.37 0 43.6 1.5 5 1.5 sun;e -1.03 0 42.43 2.1 5 2.1 sun;e -1.03 0 42.43 1.5 5 1.5 sun;e -0.52 0 42.32 1.5 5 1.5 sun;e -0.01 0 42.29 1.5 5 1.5 sun;e 0.51 0 42.32 1.5 5 1.5 sun;e 1.02 0 42.43 1.5 5 1.5 sun;e 1.51 0 42.61 1.5 5 1.5 sun;e 1.97 0 42.85 1.5 5 1.5 sun;e 2.39 0 43.16 1.5 5 1.5 sun;e 2.76 0 43.52 1.5 5 1.5 sun;e -0.89 0 42.05 2.1 5 2.1 sun;e -0.89 0 42.05 1.5 5 1.5 sun;e -0.33 0 41.96 1.5 5 1.5 sun;e 0.24 0 41.96 1.5 5 1.5 sun;e 0.8 0 42.03 1.5 5 1.5 sun;e 1.35 0 42.18 1.5 5 1.5 sun;e 1.87 0 42.41 1.5 5 1.5 sun;e 2.35 0 42.7 1.5 5 1.5 sun;e 2.79 0 43.06 1.5 5 1.5 sun;e 3.17 0 43.48 1.5 5 1.5 sun;e -0.71 0 41.67 2.1 5 2.1 sun;e -0.71 0 41.67 1.5 5 1.5 sun;e -0.09 0 41.61 1.5 5 1.5 sun;e 0.52 0 41.64 1.5 5 1.5 sun;e 1.12 0 41.76 1.5 5 1.5 sun;e 1.7 0 41.96 1.5 5 1.5 sun;e 2.25 0 42.23 1.5 5 1.5 sun;e 2.75 0 42.58 1.5 5 1.5 sun;e 3.2 0 43 1.5 5 1.5 sun;e 3.59 0 43.48 1.5 5 1.5 sun;e -0.48 0 41.3 2.1 5 2.1 sun;e -0.48 0 41.3 1.5 5 1.5 sun;e 0.18 0 41.28 1.5 5 1.5 sun;e 0.84 0 41.35 1.5 5 1.5 sun;e 1.48 0 41.51 1.5 5 1.5 sun;e 2.09 0 41.76 1.5 5 1.5 sun;e 2.66 0 42.1 1.5 5 1.5 sun;e 3.18 0 42.51 1.5 5 1.5 sun;e 3.64 0 42.98 1.5 5 1.5 sun;e 4.02 0 43.52 1.5 5 1.5 sun;e -0.21 0 40.94 2.1 5 2.1 sun;e -0.21 0 40.94 1.5 5 1.5 sun;e 0.5 0 40.96 1.5 5 1.5 sun;e 1.2 0 41.08 1.5 5 1.5 sun;e 1.87 0 41.3 1.5 5 1.5 sun;e 2.51 0 41.6 1.5 5 1.5 sun;e 3.1 0 42 1.5 5 1.5 sun;e 3.63 0 42.47 1.5 5 1.5 sun;e 4.08 0 43.01 1.5 5 1.5 sun;e 4.46 0 43.61 1.5 5 1.5 sun;e 0.1 0 40.6 2.1 5 2.1 sun;e 0.1 0 40.6 1.5 5 1.5 sun;e 0.85 0 40.67 1.5 5 1.5 sun;e 1.59 0 40.84 1.5 5 1.5 sun;e 2.29 0 41.11 1.5 5 1.5 sun;e 2.95 0 41.48 1.5 5 1.5 sun;e 3.56 0 41.94 1.5 5 1.5 sun;e 4.09 0 42.47 1.5 5 1.5 sun;e 4.54 0 43.08 1.5 5 1.5 sun;e 4.9 0 43.74 1.5 5 1.5 sun;e 0.45 0 40.28 2.1 5 2.1 sun;e 0.45 0 40.28 1.5 5 1.5 sun;e 1.24 0 40.4 1.5 5 1.5 sun;e 2.01 0 40.63 1.5 5 1.5 sun;e 2.74 0 40.96 1.5 5 1.5 sun;e 3.42 0 41.39 1.5 5 1.5 sun;e 4.03 0 41.92 1.5 5 1.5 sun;e 4.56 0 42.52 1.5 5 1.5 sun;e 5 0 43.19 1.5 5 1.5 sun;e 5.34 0 43.91 1.5 5 1.5 sun;e 0.84 0 39.98 2.1 5 2.1 sun;e 0.84 0 39.98 1.5 5 1.5 sun;e 1.67 0 40.16 1.5 5 1.5 sun;e 2.47 0 40.45 1.5 5 1.5 sun;e 3.22 0 40.85 1.5 5 1.5 sun;e 3.91 0 41.35 1.5 5 1.5 sun;e 4.52 0 41.94 1.5 5 1.5 sun;e 5.04 0 42.61 1.5 5 1.5 sun;e 5.46 0 43.35 1.5 5 1.5 sun;e 5.78 0 44.13 1.5 5 1.5 sun;e 1.27 0 39.71 2.1 5 2.1 sun;e 1.27 0 39.71 1.5 5 1.5 sun;e 2.13 0 39.95 1.5 5 1.5 sun;e 2.95 0 40.31 1.5 5 1.5 sun;e 3.72 0 40.78 1.5 5 1.5 sun;e 4.41 0 41.35 1.5 5 1.5 sun;e 5.02 0 42.01 1.5 5 1.5 sun;e 5.53 0 42.75 1.5 5 1.5 sun;e 5.93 0 43.55 1.5 5 1.5 sun;e 6.21 0 44.4 1.5 5 1.5 sun;e 1.73 0 39.47 2.1 5 2.1 sun;e 1.73 0 39.47 1.5 5 1.5 sun;e 2.62 0 39.78 1.5 5 1.5 sun;e 3.46 0 40.21 1.5 5 1.5 sun;e 4.24 0 40.75 1.5 5 1.5 sun;e 4.93 0 41.39 1.5 5 1.5 sun;e 5.52 0 42.12 1.5 5 1.5 sun;e 6.01 0 42.93 1.5 5 1.5 sun;e 6.38 0 43.8 1.5 5 1.5 sun;e 6.63 0 44.71 1.5 5 1.5 sun;e 2.22 0 39.27 2.1 5 2.1 sun;e 2.22 0 39.27 1.5 5 1.5 sun;e 3.14 0 39.64 1.5 5 1.5 sun;e 3.99 0 40.14 1.5 5 1.5 sun;e 4.77 0 40.76 1.5 5 1.5 sun;e 5.46 0 41.48 1.5 5 1.5 sun;e 6.03 0 42.28 1.5 5 1.5 sun;e 6.49 0 43.16 1.5 5 1.5 sun;e 6.83 0 44.09 1.5 5 1.5 sun;e 7.03 0 45.07 1.5 5 1.5 sun;e 2.74 0 39.1 2.1 5 2.1 sun;e 2.74 0 39.1 1.5 5 1.5 sun;e 3.68 0 39.55 1.5 5 1.5 sun;e 4.54 0 40.13 1.5 5 1.5 sun;e 5.32 0 40.82 1.5 5 1.5 sun;e 5.99 0 41.61 1.5 5 1.5 sun;e 6.54 0 42.49 1.5 5 1.5 sun;e 6.97 0 43.44 1.5 5 1.5 sun;e 7.26 0 44.44 1.5 5 1.5 sun;e 7.41 0 45.46 1.5 5 1.5 sun;e 3.3 0 38.97 2.1 5 2.1 sun;e 3.3 0 38.97 1.5 5 1.5 sun;e 4.25 0 39.5 1.5 5 1.5 sun;e 5.11 0 40.16 1.5 5 1.5 sun;e 5.88 0 40.93 1.5 5 1.5 sun;e 6.53 0 41.8 1.5 5 1.5 sun;e 7.05 0 42.75 1.5 5 1.5 sun;e 7.43 0 43.76 1.5 5 1.5 sun;e 7.67 0 44.82 1.5 5 1.5 sun;e 7.76 0 45.91 1.5 5 1.5 sun;e 3.87 0 38.89 2.1 5 2.1 sun;e 3.87 0 38.89 1.5 5 1.5 sun;e 4.83 0 39.5 1.5 5 1.5 sun;e 5.69 0 40.23 1.5 5 1.5 sun;e 6.44 0 41.08 1.5 5 1.5 sun;e 7.06 0 42.03 1.5 5 1.5 sun;e 7.55 0 43.05 1.5 5 1.5 sun;e 7.88 0 44.14 1.5 5 1.5 sun;e 8.07 0 45.25 1.5 5 1.5 sun;e 8.09 0 46.39 1.5 5 1.5 sun;e 4.47 0 38.85 2.1 5 2.1 sun;e 4.47 0 38.85 1.5 5 1.5 sun;e 5.43 0 39.54 1.5 5 1.5 sun;e 6.28 0 40.36 1.5 5 1.5 sun;e 7 0 41.29 1.5 5 1.5 sun;e 7.59 0 42.31 1.5 5 1.5 sun;e 8.03 0 43.41 1.5 5 1.5 sun;e 8.31 0 44.55 1.5 5 1.5 sun;e 8.43 0 45.73 1.5 5 1.5 sun;e 8.39 0 46.91 1.5 5 1.5 sun;e 5.09 0 38.85 2.1 5 2.1 sun;e 5.09 0 38.85 1.5 5 1.5 sun;e 6.04 0 39.63 1.5 5 1.5 sun;e 6.87 0 40.54 1.5 5 1.5 sun;e 7.56 0 41.55 1.5 5 1.5 sun;e 8.11 0 42.65 1.5 5 1.5 sun;e 8.5 0 43.81 1.5 5 1.5 sun;e 8.72 0 45.02 1.5 5 1.5 sun;e 8.77 0 46.24 1.5 5 1.5 sun;e 8.65 0 47.47 1.5 5 1.5 sun;e 5.72 0 38.91 2.1 5 2.1 sun;e 5.72 0 38.91 1.5 5 1.5 sun;e 6.65 0 39.77 1.5 5 1.5 sun;e 7.46 0 40.76 1.5 5 1.5 sun;e 8.12 0 41.86 1.5 5 1.5 sun;e 8.61 0 43.03 1.5 5 1.5 sun;e 8.94 0 44.26 1.5 5 1.5 sun;e 9.1 0 45.52 1.5 5 1.5 sun;e 9.08 0 46.8 1.5 5 1.5 sun;e 8.88 0 48.06 1.5 5 1.5 sun;e 6.36 0 39.01 2.1 5 2.1 sun;e 6.36 0 39.01 1.5 5 1.5 sun;e 7.28 0 39.97 1.5 5 1.5 sun;e 8.05 0 41.04 1.5 5 1.5 sun;e 8.66 0 42.21 1.5 5 1.5 sun;e 9.1 0 43.46 1.5 5 1.5 sun;e 9.37 0 44.75 1.5 5 1.5 sun;e 9.45 0 46.07 1.5 5 1.5 sun;e 9.35 0 47.39 1.5 5 1.5 sun;e 9.06 0 48.68 1.5 5 1.5 sun;e 7.01 0 39.17 2.1 5 2.1 sun;e 7.01 0 39.17 1.5 5 1.5 sun;e 7.9 0 40.22 1.5 5 1.5 sun;e 8.63 0 41.37 1.5 5 1.5 sun;e 9.19 0 42.62 1.5 5 1.5 sun;e 9.57 0 43.94 1.5 5 1.5 sun;e 9.76 0 45.29 1.5 5 1.5 sun;e 9.77 0 46.66 1.5 5 1.5 sun;e 9.58 0 48.02 1.5 5 1.5 sun;e 9.2 0 49.34 1.5 5 1.5 sun;e 7.66 0 39.38 2.1 5 2.1 sun;e 7.66 0 39.38 1.5 5 1.5 sun;e 8.51 0 40.52 1.5 5 1.5 sun;e 9.19 0 41.76 1.5 5 1.5 sun;e 9.7 0 43.08 1.5 5 1.5 sun;e 10.01 0 44.47 1.5 5 1.5 sun;e 10.12 0 45.88 1.5 5 1.5 sun;e 10.04 0 47.29 1.5 5 1.5 sun;e 9.76 0 48.68 1.5 5 1.5 sun;e 9.29 0 50.02 1.5 5 1.5 sun;e 8.32 0 39.65 2.1 5 2.1 sun;e 8.32 0 39.65 1.5 5 1.5 sun;e 9.12 0 40.87 1.5 5 1.5 sun;e 9.75 0 42.2 1.5 5 1.5 sun;e 10.18 0 43.59 1.5 5 1.5 sun;e 10.42 0 45.04 1.5 5 1.5 sun;e 10.45 0 46.5 1.5 5 1.5 sun;e 10.28 0 47.95 1.5 5 1.5 sun;e 9.91 0 49.37 1.5 5 1.5 sun;e 9.34 0 50.72 1.5 5 1.5 sun;e 8.96 0 39.97 2.1 5 2.1 sun;e 8.96 0 39.97 1.5 5 1.5 sun;e 9.71 0 41.28 1.5 5 1.5 sun;e 10.28 0 42.68 1.5 5 1.5 sun;e 10.64 0 44.15 1.5 5 1.5 sun;e 10.79 0 45.65 1.5 5 1.5 sun;e 10.74 0 47.16 1.5 5 1.5 sun;e 10.47 0 48.65 1.5 5 1.5 sun;e 10 0 50.08 1.5 5 1.5 sun;e 9.33 0 51.44 1.5 5 1.5 sun;e 9.6 0 40.35 2.1 5 2.1 sun;e 9.6 0 40.35 1.5 5 1.5 sun;e 10.29 0 41.74 1.5 5 1.5 sun;e 10.79 0 43.22 1.5 5 1.5 sun;e 11.07 0 44.75 1.5 5 1.5 sun;e 11.13 0 46.31 1.5 5 1.5 sun;e 10.98 0 47.86 1.5 5 1.5 sun;e 10.61 0 49.37 1.5 5 1.5 sun;e 10.04 0 50.82 1.5 5 1.5 sun;e 9.27 0 52.18 1.5 5 1.5 sun;e 10.22 0 40.78 2.1 5 2.1 sun;e 10.22 0 40.78 1.5 5 1.5 sun;e 10.85 0 42.26 1.5 5 1.5 sun;e 11.26 0 43.81 1.5 5 1.5 sun;e 11.46 0 45.4 1.5 5 1.5 sun;e 11.43 0 47.01 1.5 5 1.5 sun;e 11.18 0 48.59 1.5 5 1.5 sun;e 10.71 0 50.13 1.5 5 1.5 sun;e 10.03 0 51.58 1.5 5 1.5 sun;e 9.15 0 52.92 1.5 5 1.5 sun;e 10.82 0 41.27 2.1 5 2.1 sun;e 10.82 0 41.27 1.5 5 1.5 sun;e 11.38 0 42.82 1.5 5 1.5 sun;e 11.71 0 44.44 1.5 5 1.5 sun;e 11.81 0 46.09 1.5 5 1.5 sun;e 11.68 0 47.74 1.5 5 1.5 sun;e 11.33 0 49.35 1.5 5 1.5 sun;e 10.75 0 50.9 1.5 5 1.5 sun;e 9.96 0 52.35 1.5 5 1.5 sun;e 8.97 0 53.68 1.5 5 1.5 sun;e 11.4 0 41.81 2.1 5 2.1 sun;e 11.4 0 41.81 1.5 5 1.5 sun;e 11.88 0 43.44 1.5 5 1.5 sun;e 12.12 0 45.12 1.5 5 1.5 sun;e 12.12 0 46.82 1.5 5 1.5 sun;e 11.89 0 48.51 1.5 5 1.5 sun;e 11.42 0 50.14 1.5 5 1.5 sun;e 10.73 0 51.69 1.5 5 1.5 sun;e 9.83 0 53.14 1.5 5 1.5 sun;e 8.74 0 54.44 1.5 5 1.5 sun;e 11.96 0 42.4 2.1 5 2.1 sun;e 11.96 0 42.4 1.5 5 1.5 sun;e 12.34 0 44.11 1.5 5 1.5 sun;e 12.49 0 45.85 1.5 5 1.5 sun;e 12.39 0 47.59 1.5 5 1.5 sun;e 12.04 0 49.3 1.5 5 1.5 sun;e 11.46 0 50.95 1.5 5 1.5 sun;e 10.66 0 52.5 1.5 5 1.5 sun;e 9.65 0 53.93 1.5 5 1.5 sun;e 8.45 0 55.2 1.5 5 1.5 sun;e 12.48 0 43.05 2.1 5 2.1 sun;e 12.48 0 43.05 1.5 5 1.5 sun;e 12.77 0 44.82 1.5 5 1.5 sun;e 12.81 0 46.61 1.5 5 1.5 sun;e 12.6 0 48.39 1.5 5 1.5 sun;e 12.14 0 50.13 1.5 5 1.5 sun;e 11.45 0 51.78 1.5 5 1.5 sun;e 10.53 0 53.32 1.5 5 1.5 sun;e 9.4 0 54.72 1.5 5 1.5 sun;e 8.09 0 55.95 1.5 5 1.5 sun;e 12.97 0 43.74 2.1 5 2.1 sun;e 12.97 0 43.74 1.5 5 1.5 sun;e 13.16 0 45.58 1.5 5 1.5 sun;e 13.09 0 47.42 1.5 5 1.5 sun;e 12.76 0 49.23 1.5 5 1.5 sun;e 12.19 0 50.98 1.5 5 1.5 sun;e 11.37 0 52.63 1.5 5 1.5 sun;e 10.33 0 54.15 1.5 5 1.5 sun;e 9.1 0 55.51 1.5 5 1.5 sun;e 7.68 0 56.69 1.5 5 1.5 sun;e 13.42 0 44.49 2.1 5 2.1 sun;e 13.42 0 44.49 1.5 5 1.5 sun;e 13.49 0 46.38 1.5 5 1.5 sun;e 13.31 0 48.25 1.5 5 1.5 sun;e 12.87 0 50.09 1.5 5 1.5 sun;e 12.17 0 51.85 1.5 5 1.5 sun;e 11.23 0 53.49 1.5 5 1.5 sun;e 10.08 0 54.98 1.5 5 1.5 sun;e 8.73 0 56.3 1.5 5 1.5 sun;e 7.21 0 57.42 1.5 5 1.5 sun;e 13.82 0 45.28 2.1 5 2.1 sun;e 13.82 0 45.28 1.5 5 1.5 sun;e 13.78 0 47.21 1.5 5 1.5 sun;e 13.48 0 49.13 1.5 5 1.5 sun;e 12.91 0 50.98 1.5 5 1.5 sun;e 12.09 0 52.73 1.5 5 1.5 sun;e 11.03 0 54.35 1.5 5 1.5 sun;e 9.76 0 55.81 1.5 5 1.5 sun;e 8.3 0 57.07 1.5 5 1.5 sun;e 6.67 0 58.12 1.5 5 1.5 sun;e 14.17 0 46.11 2.1 5 2.1 sun;e 14.17 0 46.11 1.5 5 1.5 sun;e 14.02 0 48.09 1.5 5 1.5 sun;e 13.59 0 50.02 1.5 5 1.5 sun;e 12.9 0 51.88 1.5 5 1.5 sun;e 11.95 0 53.62 1.5 5 1.5 sun;e 10.77 0 55.22 1.5 5 1.5 sun;e 9.38 0 56.63 1.5 5 1.5 sun;e 7.8 0 57.83 1.5 5 1.5 sun;e 6.08 0 58.81 1.5 5 1.5 sun;e 14.48 0 46.98 2.1 5 2.1 sun;e 14.48 0 46.98 1.5 5 1.5 sun;e 14.2 0 48.99 1.5 5 1.5 sun;e 13.64 0 50.95 1.5 5 1.5 sun;e 12.82 0 52.8 1.5 5 1.5 sun;e 11.75 0 54.52 1.5 5 1.5 sun;e 10.44 0 56.08 1.5 5 1.5 sun;e 8.93 0 57.44 1.5 5 1.5 sun;e 7.25 0 58.57 1.5 5 1.5 sun;e 5.42 0 59.46 1.5 5 1.5 sun;e 14.73 0 47.89 2.1 5 2.1 sun;e 14.73 0 47.89 1.5 5 1.5 sun;e 14.32 0 49.93 1.5 5 1.5 sun;e 13.63 0 51.89 1.5 5 1.5 sun;e 12.68 0 53.73 1.5 5 1.5 sun;e 11.47 0 55.43 1.5 5 1.5 sun;e 10.05 0 56.94 1.5 5 1.5 sun;e 8.42 0 58.23 1.5 5 1.5 sun;e 6.63 0 59.29 1.5 5 1.5 sun;e 4.71 0 60.08 1.5 5 1.5 sun;e 14.92 0 48.84 2.1 5 2.1 sun;e 14.92 0 48.84 1.5 5 1.5 sun;e 14.38 0 50.89 1.5 5 1.5 sun;e 13.56 0 52.85 1.5 5 1.5 sun;e 12.47 0 54.67 1.5 5 1.5 sun;e 11.14 0 56.33 1.5 5 1.5 sun;e 9.58 0 57.78 1.5 5 1.5 sun;e 7.85 0 59 1.5 5 1.5 sun;e 5.96 0 59.97 1.5 5 1.5 sun;e 3.95 0 60.67 1.5 5 1.5 sun;e 15.05 0 49.81 2.1 5 2.1 sun;e 15.05 0 49.81 1.5 5 1.5 sun;e 14.37 0 51.87 1.5 5 1.5 sun;e 13.41 0 53.82 1.5 5 1.5 sun;e 12.19 0 55.61 1.5 5 1.5 sun;e 10.73 0 57.22 1.5 5 1.5 sun;e 9.06 0 58.61 1.5 5 1.5 sun;e 7.21 0 59.75 1.5 5 1.5 sun;e 5.22 0 60.62 1.5 5 1.5 sun;e 3.13 0 61.21 1.5 5 1.5 sun;e 15.12 0 50.81 2.1 5 2.1 sun;e 15.12 0 50.81 1.5 5 1.5 sun;e 14.3 0 52.87 1.5 5 1.5 sun;e 13.2 0 54.8 1.5 5 1.5 sun;e 11.84 0 56.55 1.5 5 1.5 sun;e 10.26 0 58.1 1.5 5 1.5 sun;e 8.47 0 59.41 1.5 5 1.5 sun;e 6.51 0 60.46 1.5 5 1.5 sun;e 4.43 0 61.23 1.5 5 1.5 sun;e 2.26 0 61.7 1.5 5 1.5 sun;e 15.12 0 51.83 2.1 5 2.1 sun;e 15.12 0 51.83 1.5 5 1.5 sun;e 14.16 0 53.88 1.5 5 1.5 sun;e 12.92 0 55.78 1.5 5 1.5 sun;e 11.43 0 57.48 1.5 5 1.5 sun;e 9.71 0 58.97 1.5 5 1.5 sun;e 7.81 0 60.19 1.5 5 1.5 sun;e 5.75 0 61.14 1.5 5 1.5 sun;e 3.58 0 61.8 1.5 5 1.5 sun;e 1.34 0 62.14 1.5 5 1.5 sun;e 15.05 0 52.86 2.1 5 2.1 sun;e 15.05 0 52.86 1.5 5 1.5 sun;e 13.94 0 54.89 1.5 5 1.5 sun;e 12.56 0 56.75 1.5 5 1.5 sun;e 10.94 0 58.4 1.5 5 1.5 sun;e 9.1 0 59.81 1.5 5 1.5 sun;e 7.09 0 60.94 1.5 5 1.5 sun;e 4.93 0 61.78 1.5 5 1.5 sun;e 2.68 0 62.32 1.5 5 1.5 sun;e 0.38 0 62.53 1.5 5 1.5 sun;e 14.91 0 53.91 2.1 5 2.1 sun;e 14.91 0 53.91 1.5 5 1.5 sun;e 13.66 0 55.91 1.5 5 1.5 sun;e 12.14 0 57.72 1.5 5 1.5 sun;e 10.39 0 59.3 1.5 5 1.5 sun;e 8.43 0 60.62 1.5 5 1.5 sun;e 6.31 0 61.65 1.5 5 1.5 sun;e 4.06 0 62.38 1.5 5 1.5 sun;e 1.73 0 62.79 1.5 5 1.5 sun;e -0.62 0 62.86 1.5 5 1.5 sun;e 14.69 0 54.96 2.1 5 2.1 sun;e 14.69 0 54.96 1.5 5 1.5 sun;e 13.3 0 56.93 1.5 5 1.5 sun;e 11.64 0 58.68 1.5 5 1.5 sun;e 9.76 0 60.18 1.5 5 1.5 sun;e 7.69 0 61.4 1.5 5 1.5 sun;e 5.46 0 62.32 1.5 5 1.5 sun;e 3.13 0 62.93 1.5 5 1.5 sun;e 0.74 0 63.2 1.5 5 1.5 sun;e -1.67 0 63.13 1.5 5 1.5 sun;e 14.41 0 56.02 2.1 5 2.1 sun;e 14.41 0 56.02 1.5 5 1.5 sun;e 12.87 0 57.93 1.5 5 1.5 sun;e 11.08 0 59.61 1.5 5 1.5 sun;e 9.07 0 61.03 1.5 5 1.5 sun;e 6.88 0 62.14 1.5 5 1.5 sun;e 4.56 0 62.95 1.5 5 1.5 sun;e 2.15 0 63.42 1.5 5 1.5 sun;e -0.3 0 63.55 1.5 5 1.5 sun;e -2.74 0 63.33 1.5 5 1.5 sun;e 14.04 0 57.08 2.1 5 2.1 sun;e 14.04 0 57.08 1.5 5 1.5 sun;e 12.36 0 58.93 1.5 5 1.5 sun;e 10.44 0 60.53 1.5 5 1.5 sun;e 8.31 0 61.84 1.5 5 1.5 sun;e 6.02 0 62.85 1.5 5 1.5 sun;e 3.61 0 63.52 1.5 5 1.5 sun;e 1.13 0 63.85 1.5 5 1.5 sun;e -1.38 0 63.83 1.5 5 1.5 sun;e -3.85 0 63.47 1.5 5 1.5 sun;e 13.61 0 58.12 2.1 5 2.1 sun;e 13.61 0 58.12 1.5 5 1.5 sun;e 11.78 0 59.9 1.5 5 1.5 sun;e 9.73 0 61.41 1.5 5 1.5 sun;e 7.48 0 62.62 1.5 5 1.5 sun;e 5.09 0 63.5 1.5 5 1.5 sun;e 2.6 0 64.04 1.5 5 1.5 sun;e 0.05 0 64.22 1.5 5 1.5 sun;e -2.49 0 64.05 1.5 5 1.5 sun;e -4.98 0 63.53 1.5 5 1.5 sun;e 13.09 0 59.16 2.1 5 2.1 sun;e 13.09 0 59.16 1.5 5 1.5 sun;e 11.13 0 60.86 1.5 5 1.5 sun;e 8.95 0 62.26 1.5 5 1.5 sun;e 6.59 0 63.35 1.5 5 1.5 sun;e 4.1 0 64.1 1.5 5 1.5 sun;e 1.54 0 64.5 1.5 5 1.5 sun;e -1.06 0 64.53 1.5 5 1.5 sun;e -3.63 0 64.2 1.5 5 1.5 sun;e -6.14 0 63.52 1.5 5 1.5 sun;e 12.5 0 60.17 2.1 5 2.1 sun;e 12.5 0 60.17 1.5 5 1.5 sun;e 10.4 0 61.78 1.5 5 1.5 sun;e 8.1 0 63.08 1.5 5 1.5 sun;e 5.64 0 64.04 1.5 5 1.5 sun;e 3.07 0 64.65 1.5 5 1.5 sun;e 0.43 0 64.9 1.5 5 1.5 sun;e -2.21 0 64.77 1.5 5 1.5 sun;e -4.8 0 64.28 1.5 5 1.5 sun;e -7.31 0 63.43 1.5 5 1.5 sun;e 11.84 0 61.16 2.1 5 2.1 sun;e 11.84 0 61.16 1.5 5 1.5 sun;e 9.61 0 62.67 1.5 5 1.5 sun;e 7.19 0 63.84 1.5 5 1.5 sun;e 4.63 0 64.67 1.5 5 1.5 sun;e 1.98 0 65.14 1.5 5 1.5 sun;e -0.71 0 65.22 1.5 5 1.5 sun;e -3.39 0 64.94 1.5 5 1.5 sun;e -6 0 64.28 1.5 5 1.5 sun;e -8.49 0 63.26 1.5 5 1.5 sun;e 11.1 0 62.12 2.1 5 2.1 sun;e 11.1 0 62.12 1.5 5 1.5 sun;e 8.74 0 63.51 1.5 5 1.5 sun;e 6.21 0 64.56 1.5 5 1.5 sun;e 3.56 0 65.25 1.5 5 1.5 sun;e 0.84 0 65.56 1.5 5 1.5 sun;e -1.9 0 65.48 1.5 5 1.5 sun;e -4.6 0 65.03 1.5 5 1.5 sun;e -7.21 0 64.2 1.5 5 1.5 sun;e -9.68 0 63.02 1.5 5 1.5 sun;e 10.29 0 63.05 2.1 5 2.1 sun;e 10.29 0 63.05 1.5 5 1.5 sun;e 7.81 0 64.32 1.5 5 1.5 sun;e 5.18 0 65.23 1.5 5 1.5 sun;e 2.44 0 65.76 1.5 5 1.5 sun;e -0.34 0 65.91 1.5 5 1.5 sun;e -3.11 0 65.67 1.5 5 1.5 sun;e -5.83 0 65.04 1.5 5 1.5 sun;e -8.43 0 64.04 1.5 5 1.5 sun;e -10.86 0 62.69 1.5 5 1.5 sun;e 9.4 0 63.93 2.1 5 2.1 sun;e 9.4 0 63.93 1.5 5 1.5 sun;e 6.81 0 65.07 1.5 5 1.5 sun;e 4.08 0 65.83 1.5 5 1.5 sun;e 1.27 0 66.21 1.5 5 1.5 sun;e -1.56 0 66.19 1.5 5 1.5 sun;e -4.36 0 65.78 1.5 5 1.5 sun;e -7.08 0 64.97 1.5 5 1.5 sun;e -9.66 0 63.8 1.5 5 1.5 sun;e -12.04 0 62.28 1.5 5 1.5 sun;e 8.45 0 64.77 2.1 5 2.1 sun;e 8.45 0 64.77 1.5 5 1.5 sun;e 5.75 0 65.77 1.5 5 1.5 sun;e 2.93 0 66.38 1.5 5 1.5 sun;e 0.06 0 66.59 1.5 5 1.5 sun;e -2.81 0 66.39 1.5 5 1.5 sun;e -5.63 0 65.8 1.5 5 1.5 sun;e -8.34 0 64.82 1.5 5 1.5 sun;e -10.88 0 63.48 1.5 5 1.5 sun;e -13.22 0 61.79 1.5 5 1.5 sun;e 7.43 0 65.56 2.1 5 2.1 sun;e 7.43 0 65.56 1.5 5 1.5 sun;e 4.63 0 66.41 1.5 5 1.5 sun;e 1.73 0 66.85 1.5 5 1.5 sun;e -1.19 0 66.89 1.5 5 1.5 sun;e -4.1 0 66.52 1.5 5 1.5 sun;e -6.92 0 65.75 1.5 5 1.5 sun;e -9.61 0 64.59 1.5 5 1.5 sun;e -12.11 0 63.07 1.5 5 1.5 sun;e -14.37 0 61.21 1.5 5 1.5 sun;e 6.34 0 66.29 2.1 5 2.1 sun;e 6.34 0 66.29 1.5 5 1.5 sun;e 3.45 0 66.98 1.5 5 1.5 sun;e 0.49 0 67.26 1.5 5 1.5 sun;e -2.48 0 67.12 1.5 5 1.5 sun;e -5.4 0 66.56 1.5 5 1.5 sun;e -8.22 0 65.61 1.5 5 1.5 sun;e -10.88 0 64.27 1.5 5 1.5 sun;e -13.32 0 62.57 1.5 5 1.5 sun;e -15.5 0 60.55 1.5 5 1.5 sun;e 5.2 0 66.97 2.1 5 2.1 sun;e 5.2 0 66.97 1.5 5 1.5 sun;e 2.22 0 67.49 1.5 5 1.5 sun;e -0.8 0 67.59 1.5 5 1.5 sun;e -3.8 0 67.26 1.5 5 1.5 sun;e -6.73 0 66.52 1.5 5 1.5 sun;e -9.53 0 65.38 1.5 5 1.5 sun;e -12.14 0 63.86 1.5 5 1.5 sun;e -14.52 0 61.99 1.5 5 1.5 sun;e -16.61 0 59.81 1.5 5 1.5 sun;e 3.99 0 67.57 2.1 5 2.1 sun;e 3.99 0 67.57 1.5 5 1.5 sun;e 0.94 0 67.92 1.5 5 1.5 sun;e -2.13 0 67.83 1.5 5 1.5 sun;e -5.15 0 67.32 1.5 5 1.5 sun;e -8.08 0 66.4 1.5 5 1.5 sun;e -10.84 0 65.07 1.5 5 1.5 sun;e -13.4 0 63.37 1.5 5 1.5 sun;e -15.69 0 61.33 1.5 5 1.5 sun;e -17.68 0 58.99 1.5 5 1.5 sun;e 2.73 0 68.11 2.1 5 2.1 sun;e 2.73 0 68.11 1.5 5 1.5 sun;e -0.38 0 68.27 1.5 5 1.5 sun;e -3.48 0 68 1.5 5 1.5 sun;e -6.52 0 67.3 1.5 5 1.5 sun;e -9.43 0 66.18 1.5 5 1.5 sun;e -12.15 0 64.67 1.5 5 1.5 sun;e -14.64 0 62.79 1.5 5 1.5 sun;e -16.84 0 60.58 1.5 5 1.5 sun;e -18.71 0 58.09 1.5 5 1.5 sun;e 1.42 0 68.57 2.1 5 2.1 sun;e 1.42 0 68.57 1.5 5 1.5 sun;e -1.74 0 68.55 1.5 5 1.5 sun;e -4.87 0 68.08 1.5 5 1.5 sun;e -7.9 0 67.19 1.5 5 1.5 sun;e -10.78 0 65.88 1.5 5 1.5 sun;e -13.45 0 64.18 1.5 5 1.5 sun;e -15.85 0 62.12 1.5 5 1.5 sun;e -17.95 0 59.75 1.5 5 1.5 sun;e -19.69 0 57.11 1.5 5 1.5 sun;e 0.07 0 68.95 2.1 5 2.1 sun;e 0.07 0 68.95 1.5 5 1.5 sun;e -3.13 0 68.73 1.5 5 1.5 sun;e -6.28 0 68.08 1.5 5 1.5 sun;e -9.3 0 66.98 1.5 5 1.5 sun;e -12.13 0 65.48 1.5 5 1.5 sun;e -14.73 0 63.6 1.5 5 1.5 sun;e -17.04 0 61.37 1.5 5 1.5 sun;e -19.02 0 58.84 1.5 5 1.5 sun;e -20.63 0 56.06 1.5 5 1.5 sun;e -1.33 0 69.25 2.1 5 2.1 sun;e -1.33 0 69.25 1.5 5 1.5 sun;e -4.56 0 68.84 1.5 5 1.5 sun;e -7.7 0 67.98 1.5 5 1.5 sun;e -10.69 0 66.69 1.5 5 1.5 sun;e -13.47 0 64.99 1.5 5 1.5 sun;e -15.99 0 62.93 1.5 5 1.5 sun;e -18.2 0 60.53 1.5 5 1.5 sun;e -20.05 0 57.85 1.5 5 1.5 sun;e -21.51 0 54.93 1.5 5 1.5 sun;e -2.76 0 69.46 2.1 5 2.1 sun;e -2.76 0 69.46 1.5 5 1.5 sun;e -6.01 0 68.85 1.5 5 1.5 sun;e -9.14 0 67.79 1.5 5 1.5 sun;e -12.09 0 66.3 1.5 5 1.5 sun;e -14.8 0 64.41 1.5 5 1.5 sun;e -17.23 0 62.17 1.5 5 1.5 sun;e -19.31 0 59.61 1.5 5 1.5 sun;e -21.02 0 56.78 1.5 5 1.5 sun;e -22.32 0 53.74 1.5 5 1.5 sun;e -4.22 0 69.59 2.1 5 2.1 sun;e -4.22 0 69.59 1.5 5 1.5 sun;e -7.47 0 68.77 1.5 5 1.5 sun;e -10.57 0 67.5 1.5 5 1.5 sun;e -13.47 0 65.82 1.5 5 1.5 sun;e -16.1 0 63.74 1.5 5 1.5 sun;e -18.42 0 61.32 1.5 5 1.5 sun;e -20.38 0 58.6 1.5 5 1.5 sun;e -21.94 0 55.63 1.5 5 1.5 sun;e -23.07 0 52.48 1.5 5 1.5 sun;e -5.71 0 69.62 2.1 5 2.1 sun;e -5.71 0 69.62 1.5 5 1.5 sun;e -8.95 0 68.59 1.5 5 1.5 sun;e -12.01 0 67.12 1.5 5 1.5 sun;e -14.84 0 65.24 1.5 5 1.5 sun;e -17.38 0 62.98 1.5 5 1.5 sun;e -19.58 0 60.39 1.5 5 1.5 sun;e -21.4 0 57.52 1.5 5 1.5 sun;e -22.8 0 54.42 1.5 5 1.5 sun;e -23.75 0 51.16 1.5 5 1.5 sun;e -7.21 0 69.56 2.1 5 2.1 sun;e -7.21 0 69.56 1.5 5 1.5 sun;e -10.43 0 68.32 1.5 5 1.5 sun;e -13.44 0 66.65 1.5 5 1.5 sun;e -16.19 0 64.57 1.5 5 1.5 sun;e -18.62 0 62.13 1.5 5 1.5 sun;e -20.69 0 59.37 1.5 5 1.5 sun;e -22.36 0 56.36 1.5 5 1.5 sun;e -23.58 0 53.13 1.5 5 1.5 sun;e -24.35 0 49.77 1.5 5 1.5 sun;e -8.73 0 69.4 2.1 5 2.1 sun;e -8.73 0 69.4 1.5 5 1.5 sun;e -11.91 0 67.95 1.5 5 1.5 sun;e -14.86 0 66.08 1.5 5 1.5 sun;e -17.51 0 63.81 1.5 5 1.5 sun;e -19.82 0 61.19 1.5 5 1.5 sun;e -21.75 0 58.27 1.5 5 1.5 sun;e -23.25 0 55.12 1.5 5 1.5 sun;e -24.3 0 51.79 1.5 5 1.5 sun;e -24.87 0 48.34 1.5 5 1.5 sun;e -10.25 0 69.14 2.1 5 2.1 sun;e -10.25 0 69.14 1.5 5 1.5 sun;e -13.38 0 67.49 1.5 5 1.5 sun;e -16.25 0 65.41 1.5 5 1.5 sun;e -18.8 0 62.95 1.5 5 1.5 sun;e -20.98 0 60.16 1.5 5 1.5 sun;e -22.75 0 57.1 1.5 5 1.5 sun;e -24.08 0 53.81 1.5 5 1.5 sun;e -24.93 0 50.38 1.5 5 1.5 sun;e -25.3 0 46.85 1.5 5 1.5 sun;e -11.78 0 68.79 2.1 5 2.1 sun;e -11.78 0 68.79 1.5 5 1.5 sun;e -14.84 0 66.92 1.5 5 1.5 sun;e -17.62 0 64.64 1.5 5 1.5 sun;e -20.04 0 62 1.5 5 1.5 sun;e -22.08 0 59.05 1.5 5 1.5 sun;e -23.69 0 55.84 1.5 5 1.5 sun;e -24.83 0 52.44 1.5 5 1.5 sun;e -25.48 0 48.91 1.5 5 1.5 sun;e -25.64 0 45.33 1.5 5 1.5 sun;e -13.29 0 68.33 2.1 5 2.1 sun;e -13.29 0 68.33 1.5 5 1.5 sun;e -16.28 0 66.26 1.5 5 1.5 sun;e -18.95 0 63.79 1.5 5 1.5 sun;e -21.24 0 60.97 1.5 5 1.5 sun;e -23.13 0 57.86 1.5 5 1.5 sun;e -24.55 0 54.51 1.5 5 1.5 sun;e -25.5 0 51 1.5 5 1.5 sun;e -25.95 0 47.4 1.5 5 1.5 sun;e -25.89 0 43.76 1.5 5 1.5 sun;e -14.8 0 67.77 2.1 5 2.1 sun;e -14.8 0 67.77 1.5 5 1.5 sun;e -17.69 0 65.49 1.5 5 1.5 sun;e -20.24 0 62.83 1.5 5 1.5 sun;e -22.39 0 59.84 1.5 5 1.5 sun;e -24.1 0 56.58 1.5 5 1.5 sun;e -25.34 0 53.12 1.5 5 1.5 sun;e -26.09 0 49.51 1.5 5 1.5 sun;e -26.32 0 45.84 1.5 5 1.5 sun;e -26.04 0 42.16 1.5 5 1.5 sun;e -16.28 0 67.11 2.1 5 2.1 sun;e -16.28 0 67.11 1.5 5 1.5 sun;e -19.07 0 64.63 1.5 5 1.5 sun;e -21.48 0 61.79 1.5 5 1.5 sun;e -23.48 0 58.64 1.5 5 1.5 sun;e -25.01 0 55.24 1.5 5 1.5 sun;e -26.06 0 51.66 1.5 5 1.5 sun;e -26.59 0 47.97 1.5 5 1.5 sun;e -26.6 0 44.24 1.5 5 1.5 sun;e -26.1 0 40.54 1.5 5 1.5 sun;e -17.74 0 66.35 2.1 5 2.1 sun;e -17.74 0 66.35 1.5 5 1.5 sun;e -20.41 0 63.68 1.5 5 1.5 sun;e -22.68 0 60.66 1.5 5 1.5 sun;e -24.5 0 57.35 1.5 5 1.5 sun;e -25.84 0 53.82 1.5 5 1.5 sun;e -26.68 0 50.14 1.5 5 1.5 sun;e -27 0 46.37 1.5 5 1.5 sun;e -26.79 0 42.6 1.5 5 1.5 sun;e -26.05 0 38.9 1.5 5 1.5 sun;e 0 0 46 2.1 5 2.1 lil;e 0 0 46 1.5 5 1.5 lil;e 0 0 46 1.5 5 1.5 lil;e 0 0 46 1.5 5 1.5 lil;e 0 0 46 1.5 5 1.5 lil;e 0 0 46 1.5 5 1.5 lil;e 0 0 46 1.5 5 1.5 lil;e 0 0 46 1.5 5 1.5 lil;e 0 0 46 1.5 5 1.5 lil;e 0 0 46 1.5 5 1.5 lil;e 0.12 0 45.69 2.1 5 2.1 lil;e 0.12 0 45.69 1.5 5 1.5 lil;e 0.17 0 45.71 1.5 5 1.5 lil;e 0.21 0 45.73 1.5 5 1.5 lil;e 0.24 0 45.76 1.5 5 1.5 lil;e 0.27 0 45.8 1.5 5 1.5 lil;e 0.3 0 45.84 1.5 5 1.5 lil;e 0.32 0 45.88 1.5 5 1.5 lil;e 0.33 0 45.93 1.5 5 1.5 lil;e 0.34 0 45.97 1.5 5 1.5 lil;e 0.28 0 45.39 2.1 5 2.1 lil;e 0.28 0 45.39 1.5 5 1.5 lil;e 0.37 0 45.43 1.5 5 1.5 lil;e 0.44 0 45.49 1.5 5 1.5 lil;e 0.51 0 45.56 1.5 5 1.5 lil;e 0.57 0 45.63 1.5 5 1.5 lil;e 0.61 0 45.72 1.5 5 1.5 lil;e 0.65 0 45.8 1.5 5 1.5 lil;e 0.67 0 45.9 1.5 5 1.5 lil;e 0.67 0 45.99 1.5 5 1.5 lil;e 0.48 0 45.11 2.1 5 2.1 lil;e 0.48 0 45.11 1.5 5 1.5 lil;e 0.6 0 45.19 1.5 5 1.5 lil;e 0.71 0 45.28 1.5 5 1.5 lil;e 0.8 0 45.38 1.5 5 1.5 lil;e 0.88 0 45.5 1.5 5 1.5 lil;e 0.94 0 45.63 1.5 5 1.5 lil;e 0.98 0 45.76 1.5 5 1.5 lil;e 1.01 0 45.9 1.5 5 1.5 lil;e 1.01 0 46.05 1.5 5 1.5 lil;e 0.71 0 44.85 2.1 5 2.1 lil;e 0.71 0 44.85 1.5 5 1.5 lil;e 0.87 0 44.96 1.5 5 1.5 lil;e 1 0 45.09 1.5 5 1.5 lil;e 1.12 0 45.24 1.5 5 1.5 lil;e 1.21 0 45.41 1.5 5 1.5 lil;e 1.28 0 45.58 1.5 5 1.5 lil;e 1.33 0 45.76 1.5 5 1.5 lil;e 1.35 0 45.95 1.5 5 1.5 lil;e 1.34 0 46.14 1.5 5 1.5 lil;e 0.97 0 44.62 2.1 5 2.1 lil;e 0.97 0 44.62 1.5 5 1.5 lil;e 1.16 0 44.77 1.5 5 1.5 lil;e 1.32 0 44.95 1.5 5 1.5 lil;e 1.45 0 45.14 1.5 5 1.5 lil;e 1.56 0 45.35 1.5 5 1.5 lil;e 1.63 0 45.57 1.5 5 1.5 lil;e 1.68 0 45.81 1.5 5 1.5 lil;e 1.69 0 46.04 1.5 5 1.5 lil;e 1.66 0 46.28 1.5 5 1.5 lil;e 1.27 0 44.42 2.1 5 2.1 lil;e 1.27 0 44.42 1.5 5 1.5 lil;e 1.47 0 44.61 1.5 5 1.5 lil;e 1.65 0 44.83 1.5 5 1.5 lil;e 1.8 0 45.07 1.5 5 1.5 lil;e 1.91 0 45.33 1.5 5 1.5 lil;e 1.99 0 45.61 1.5 5 1.5 lil;e 2.02 0 45.89 1.5 5 1.5 lil;e 2.02 0 46.17 1.5 5 1.5 lil;e 1.97 0 46.45 1.5 5 1.5 lil;e 1.59 0 44.25 2.1 5 2.1 lil;e 1.59 0 44.25 1.5 5 1.5 lil;e 1.81 0 44.49 1.5 5 1.5 lil;e 2.01 0 44.75 1.5 5 1.5 lil;e 2.16 0 45.05 1.5 5 1.5 lil;e 2.27 0 45.36 1.5 5 1.5 lil;e 2.34 0 45.68 1.5 5 1.5 lil;e 2.36 0 46.01 1.5 5 1.5 lil;e 2.34 0 46.34 1.5 5 1.5 lil;e 2.27 0 46.66 1.5 5 1.5 lil;e 1.93 0 44.11 2.1 5 2.1 lil;e 1.93 0 44.11 1.5 5 1.5 lil;e 2.17 0 44.4 1.5 5 1.5 lil;e 2.38 0 44.72 1.5 5 1.5 lil;e 2.53 0 45.06 1.5 5 1.5 lil;e 2.64 0 45.42 1.5 5 1.5 lil;e 2.69 0 45.8 1.5 5 1.5 lil;e 2.69 0 46.17 1.5 5 1.5 lil;e 2.64 0 46.55 1.5 5 1.5 lil;e 2.54 0 46.91 1.5 5 1.5 lil;e 2.29 0 44.01 2.1 5 2.1 lil;e 2.29 0 44.01 1.5 5 1.5 lil;e 2.55 0 44.35 1.5 5 1.5 lil;e 2.75 0 44.72 1.5 5 1.5 lil;e 2.91 0 45.12 1.5 5 1.5 lil;e 3 0 45.53 1.5 5 1.5 lil;e 3.04 0 45.95 1.5 5 1.5 lil;e 3.01 0 46.38 1.5 5 1.5 lil;e 2.93 0 46.8 1.5 5 1.5 lil;e 2.79 0 47.2 1.5 5 1.5 lil;e 2.68 0 43.94 2.1 5 2.1 lil;e 2.68 0 43.94 1.5 5 1.5 lil;e 2.94 0 44.34 1.5 5 1.5 lil;e 3.14 0 44.76 1.5 5 1.5 lil;e 3.28 0 45.21 1.5 5 1.5 lil;e 3.36 0 45.68 1.5 5 1.5 lil;e 3.37 0 46.15 1.5 5 1.5 lil;e 3.32 0 46.62 1.5 5 1.5 lil;e 3.2 0 47.08 1.5 5 1.5 lil;e 3.02 0 47.51 1.5 5 1.5 lil;e 3.07 0 43.92 2.1 5 2.1 lil;e 3.07 0 43.92 1.5 5 1.5 lil;e 3.33 0 44.37 1.5 5 1.5 lil;e 3.53 0 44.85 1.5 5 1.5 lil;e 3.66 0 45.35 1.5 5 1.5 lil;e 3.71 0 45.87 1.5 5 1.5 lil;e 3.69 0 46.39 1.5 5 1.5 lil;e 3.6 0 46.9 1.5 5 1.5 lil;e 3.44 0 47.39 1.5 5 1.5 lil;e 3.21 0 47.86 1.5 5 1.5 lil;e 3.48 0 43.93 2.1 5 2.1 lil;e 3.48 0 43.93 1.5 5 1.5 lil;e 3.74 0 44.44 1.5 5 1.5 lil;e 3.92 0 44.98 1.5 5 1.5 lil;e 4.02 0 45.53 1.5 5 1.5 lil;e 4.05 0 46.1 1.5 5 1.5 lil;e 4 0 46.66 1.5 5 1.5 lil;e 3.86 0 47.22 1.5 5 1.5 lil;e 3.66 0 47.74 1.5 5 1.5 lil;e 3.38 0 48.24 1.5 5 1.5 lil;e 3.9 0 43.99 2.1 5 2.1 lil;e 3.9 0 43.99 1.5 5 1.5 lil;e 4.14 0 44.56 1.5 5 1.5 lil;e 4.3 0 45.15 1.5 5 1.5 lil;e 4.38 0 45.76 1.5 5 1.5 lil;e 4.37 0 46.37 1.5 5 1.5 lil;e 4.28 0 46.98 1.5 5 1.5 lil;e 4.1 0 47.57 1.5 5 1.5 lil;e 3.84 0 48.12 1.5 5 1.5 lil;e 3.51 0 48.64 1.5 5 1.5 lil;e 4.32 0 44.09 2.1 5 2.1 lil;e 4.32 0 44.09 1.5 5 1.5 lil;e 4.55 0 44.72 1.5 5 1.5 lil;e 4.68 0 45.36 1.5 5 1.5 lil;e 4.72 0 46.02 1.5 5 1.5 lil;e 4.68 0 46.68 1.5 5 1.5 lil;e 4.53 0 47.33 1.5 5 1.5 lil;e 4.31 0 47.95 1.5 5 1.5 lil;e 3.99 0 48.53 1.5 5 1.5 lil;e 3.6 0 49.06 1.5 5 1.5 lil;e 4.75 0 44.24 2.1 5 2.1 lil;e 4.75 0 44.24 1.5 5 1.5 lil;e 4.95 0 44.92 1.5 5 1.5 lil;e 5.05 0 45.62 1.5 5 1.5 lil;e 5.05 0 46.33 1.5 5 1.5 lil;e 4.96 0 47.03 1.5 5 1.5 lil;e 4.76 0 47.71 1.5 5 1.5 lil;e 4.48 0 48.36 1.5 5 1.5 lil;e 4.11 0 48.96 1.5 5 1.5 lil;e 3.65 0 49.51 1.5 5 1.5 lil;e 5.17 0 44.43 2.1 5 2.1 lil;e 5.17 0 44.43 1.5 5 1.5 lil;e 5.34 0 45.17 1.5 5 1.5 lil;e 5.4 0 45.92 1.5 5 1.5 lil;e 5.36 0 46.67 1.5 5 1.5 lil;e 5.21 0 47.41 1.5 5 1.5 lil;e 4.96 0 48.13 1.5 5 1.5 lil;e 4.62 0 48.8 1.5 5 1.5 lil;e 4.18 0 49.42 1.5 5 1.5 lil;e 3.66 0 49.97 1.5 5 1.5 lil;e 5.58 0 44.66 2.1 5 2.1 lil;e 5.58 0 44.66 1.5 5 1.5 lil;e 5.71 0 45.45 1.5 5 1.5 lil;e 5.73 0 46.26 1.5 5 1.5 lil;e 5.64 0 47.05 1.5 5 1.5 lil;e 5.44 0 47.83 1.5 5 1.5 lil;e 5.13 0 48.57 1.5 5 1.5 lil;e 4.72 0 49.26 1.5 5 1.5 lil;e 4.22 0 49.89 1.5 5 1.5 lil;e 3.63 0 50.44 1.5 5 1.5 lil;e 5.98 0 44.94 2.1 5 2.1 lil;e 5.98 0 44.94 1.5 5 1.5 lil;e 6.07 0 45.79 1.5 5 1.5 lil;e 6.04 0 46.64 1.5 5 1.5 lil;e 5.89 0 47.47 1.5 5 1.5 lil;e 5.63 0 48.28 1.5 5 1.5 lil;e 5.26 0 49.04 1.5 5 1.5 lil;e 4.78 0 49.75 1.5 5 1.5 lil;e 4.21 0 50.38 1.5 5 1.5 lil;e 3.56 0 50.92 1.5 5 1.5 lil;e 6.37 0 45.26 2.1 5 2.1 lil;e 6.37 0 45.26 1.5 5 1.5 lil;e 6.41 0 46.16 1.5 5 1.5 lil;e 6.33 0 47.05 1.5 5 1.5 lil;e 6.12 0 47.92 1.5 5 1.5 lil;e 5.79 0 48.76 1.5 5 1.5 lil;e 5.35 0 49.54 1.5 5 1.5 lil;e 4.8 0 50.25 1.5 5 1.5 lil;e 4.16 0 50.88 1.5 5 1.5 lil;e 3.44 0 51.41 1.5 5 1.5 lil;e 6.74 0 45.63 2.1 5 2.1 lil;e 6.74 0 45.63 1.5 5 1.5 lil;e 6.73 0 46.57 1.5 5 1.5 lil;e 6.58 0 47.5 1.5 5 1.5 lil;e 6.31 0 48.41 1.5 5 1.5 lil;e 5.91 0 49.26 1.5 5 1.5 lil;e 5.39 0 50.06 1.5 5 1.5 lil;e 4.78 0 50.77 1.5 5 1.5 lil;e 4.06 0 51.39 1.5 5 1.5 lil;e 3.27 0 51.9 1.5 5 1.5 lil;e 7.09 0 46.03 2.1 5 2.1 lil;e 7.09 0 46.03 1.5 5 1.5 lil;e 7.01 0 47.02 1.5 5 1.5 lil;e 6.8 0 47.99 1.5 5 1.5 lil;e 6.46 0 48.92 1.5 5 1.5 lil;e 5.99 0 49.79 1.5 5 1.5 lil;e 5.4 0 50.59 1.5 5 1.5 lil;e 4.71 0 51.3 1.5 5 1.5 lil;e 3.92 0 51.91 1.5 5 1.5 lil;e 3.06 0 52.39 1.5 5 1.5 lil;e 7.41 0 46.48 2.1 5 2.1 lil;e 7.41 0 46.48 1.5 5 1.5 lil;e 7.27 0 47.51 1.5 5 1.5 lil;e 6.99 0 48.51 1.5 5 1.5 lil;e 6.57 0 49.46 1.5 5 1.5 lil;e 6.02 0 50.34 1.5 5 1.5 lil;e 5.36 0 51.14 1.5 5 1.5 lil;e 4.59 0 51.84 1.5 5 1.5 lil;e 3.73 0 52.42 1.5 5 1.5 lil;e 2.8 0 52.88 1.5 5 1.5 lil;e 7.7 0 46.97 2.1 5 2.1 lil;e 7.7 0 46.97 1.5 5 1.5 lil;e 7.49 0 48.03 1.5 5 1.5 lil;e 7.14 0 49.06 1.5 5 1.5 lil;e 6.64 0 50.02 1.5 5 1.5 lil;e 6.01 0 50.91 1.5 5 1.5 lil;e 5.27 0 51.7 1.5 5 1.5 lil;e 4.42 0 52.38 1.5 5 1.5 lil;e 3.49 0 52.93 1.5 5 1.5 lil;e 2.49 0 53.35 1.5 5 1.5 lil;e 7.96 0 47.49 2.1 5 2.1 lil;e 7.96 0 47.49 1.5 5 1.5 lil;e 7.68 0 48.58 1.5 5 1.5 lil;e 7.24 0 49.63 1.5 5 1.5 lil;e 6.66 0 50.61 1.5 5 1.5 lil;e 5.96 0 51.49 1.5 5 1.5 lil;e 5.13 0 52.27 1.5 5 1.5 lil;e 4.21 0 52.92 1.5 5 1.5 lil;e 3.2 0 53.44 1.5 5 1.5 lil;e 2.13 0 53.82 1.5 5 1.5 lil;e 8.19 0 48.05 2.1 5 2.1 lil;e 8.19 0 48.05 1.5 5 1.5 lil;e 7.82 0 49.17 1.5 5 1.5 lil;e 7.3 0 50.23 1.5 5 1.5 lil;e 6.64 0 51.21 1.5 5 1.5 lil;e 5.85 0 52.08 1.5 5 1.5 lil;e 4.94 0 52.84 1.5 5 1.5 lil;e 3.94 0 53.46 1.5 5 1.5 lil;e 2.86 0 53.94 1.5 5 1.5 lil;e 1.73 0 54.26 1.5 5 1.5 lil;e 8.37 0 48.63 2.1 5 2.1 lil;e 8.37 0 48.63 1.5 5 1.5 lil;e 7.92 0 49.78 1.5 5 1.5 lil;e 7.32 0 50.84 1.5 5 1.5 lil;e 6.57 0 51.82 1.5 5 1.5 lil;e 5.69 0 52.68 1.5 5 1.5 lil;e 4.71 0 53.41 1.5 5 1.5 lil;e 3.63 0 53.99 1.5 5 1.5 lil;e 2.48 0 54.42 1.5 5 1.5 lil;e 1.28 0 54.68 1.5 5 1.5 lil;e 8.51 0 49.25 2.1 5 2.1 lil;e 8.51 0 49.25 1.5 5 1.5 lil;e 7.98 0 50.41 1.5 5 1.5 lil;e 7.28 0 51.48 1.5 5 1.5 lil;e 6.45 0 52.44 1.5 5 1.5 lil;e 5.49 0 53.28 1.5 5 1.5 lil;e 4.42 0 53.97 1.5 5 1.5 lil;e 3.26 0 54.51 1.5 5 1.5 lil;e 2.04 0 54.88 1.5 5 1.5 lil;e 0.78 0 55.08 1.5 5 1.5 lil;e 8.61 0 49.89 2.1 5 2.1 lil;e 8.61 0 49.89 1.5 5 1.5 lil;e 7.98 0 51.06 1.5 5 1.5 lil;e 7.2 0 52.12 1.5 5 1.5 lil;e 6.27 0 53.07 1.5 5 1.5 lil;e 5.23 0 53.87 1.5 5 1.5 lil;e 4.08 0 54.53 1.5 5 1.5 lil;e 2.85 0 55.01 1.5 5 1.5 lil;e 1.56 0 55.32 1.5 5 1.5 lil;e 0.25 0 55.45 1.5 5 1.5 lil;e 8.66 0 50.56 2.1 5 2.1 lil;e 8.66 0 50.56 1.5 5 1.5 lil;e 7.94 0 51.73 1.5 5 1.5 lil;e 7.06 0 52.78 1.5 5 1.5 lil;e 6.05 0 53.7 1.5 5 1.5 lil;e 4.91 0 54.46 1.5 5 1.5 lil;e 3.68 0 55.07 1.5 5 1.5 lil;e 2.38 0 55.49 1.5 5 1.5 lil;e 1.04 0 55.73 1.5 5 1.5 lil;e -0.33 0 55.78 1.5 5 1.5 lil;e 8.66 0 51.25 2.1 5 2.1 lil;e 8.66 0 51.25 1.5 5 1.5 lil;e 7.84 0 52.4 1.5 5 1.5 lil;e 6.87 0 53.44 1.5 5 1.5 lil;e 5.77 0 54.32 1.5 5 1.5 lil;e 4.55 0 55.05 1.5 5 1.5 lil;e 3.24 0 55.59 1.5 5 1.5 lil;e 1.87 0 55.95 1.5 5 1.5 lil;e 0.47 0 56.11 1.5 5 1.5 lil;e -0.95 0 56.08 1.5 5 1.5 lil;e 8.61 0 51.95 2.1 5 2.1 lil;e 8.61 0 51.95 1.5 5 1.5 lil;e 7.69 0 53.09 1.5 5 1.5 lil;e 6.63 0 54.1 1.5 5 1.5 lil;e 5.43 0 54.94 1.5 5 1.5 lil;e 4.13 0 55.61 1.5 5 1.5 lil;e 2.75 0 56.09 1.5 5 1.5 lil;e 1.31 0 56.38 1.5 5 1.5 lil;e -0.15 0 56.46 1.5 5 1.5 lil;e -1.61 0 56.34 1.5 5 1.5 lil;e 8.5 0 52.66 2.1 5 2.1 lil;e 8.5 0 52.66 1.5 5 1.5 lil;e 7.49 0 53.78 1.5 5 1.5 lil;e 6.33 0 54.75 1.5 5 1.5 lil;e 5.04 0 55.55 1.5 5 1.5 lil;e 3.66 0 56.16 1.5 5 1.5 lil;e 2.21 0 56.57 1.5 5 1.5 lil;e 0.71 0 56.78 1.5 5 1.5 lil;e -0.8 0 56.77 1.5 5 1.5 lil;e -2.29 0 56.55 1.5 5 1.5 lil;e 8.34 0 53.38 2.1 5 2.1 lil;e 8.34 0 53.38 1.5 5 1.5 lil;e 7.23 0 54.48 1.5 5 1.5 lil;e 5.97 0 55.4 1.5 5 1.5 lil;e 4.6 0 56.14 1.5 5 1.5 lil;e 3.14 0 56.69 1.5 5 1.5 lil;e 1.62 0 57.02 1.5 5 1.5 lil;e 0.07 0 57.14 1.5 5 1.5 lil;e -1.49 0 57.04 1.5 5 1.5 lil;e -3.01 0 56.72 1.5 5 1.5 lil;e 8.12 0 54.11 2.1 5 2.1 lil;e 8.12 0 54.11 1.5 5 1.5 lil;e 6.91 0 55.16 1.5 5 1.5 lil;e 5.56 0 56.04 1.5 5 1.5 lil;e 4.11 0 56.72 1.5 5 1.5 lil;e 2.57 0 57.18 1.5 5 1.5 lil;e 0.99 0 57.43 1.5 5 1.5 lil;e -0.62 0 57.46 1.5 5 1.5 lil;e -2.21 0 57.26 1.5 5 1.5 lil;e -3.76 0 56.84 1.5 5 1.5 lil;e 7.84 0 54.83 2.1 5 2.1 lil;e 7.84 0 54.83 1.5 5 1.5 lil;e 6.53 0 55.84 1.5 5 1.5 lil;e 5.1 0 56.66 1.5 5 1.5 lil;e 3.56 0 57.26 1.5 5 1.5 lil;e 1.95 0 57.65 1.5 5 1.5 lil;e 0.31 0 57.81 1.5 5 1.5 lil;e -1.34 0 57.74 1.5 5 1.5 lil;e -2.97 0 57.43 1.5 5 1.5 lil;e -4.53 0 56.91 1.5 5 1.5 lil;e 7.51 0 55.55 2.1 5 2.1 lil;e 7.51 0 55.55 1.5 5 1.5 lil;e 6.1 0 56.51 1.5 5 1.5 lil;e 4.57 0 57.26 1.5 5 1.5 lil;e 2.96 0 57.78 1.5 5 1.5 lil;e 1.29 0 58.08 1.5 5 1.5 lil;e -0.41 0 58.14 1.5 5 1.5 lil;e -2.1 0 57.97 1.5 5 1.5 lil;e -3.75 0 57.56 1.5 5 1.5 lil;e -5.33 0 56.92 1.5 5 1.5 lil;e 7.11 0 56.26 2.1 5 2.1 lil;e 7.11 0 56.26 1.5 5 1.5 lil;e 5.61 0 57.16 1.5 5 1.5 lil;e 4 0 57.83 1.5 5 1.5 lil;e 2.31 0 58.27 1.5 5 1.5 lil;e 0.57 0 58.47 1.5 5 1.5 lil;e -1.17 0 58.43 1.5 5 1.5 lil;e -2.9 0 58.15 1.5 5 1.5 lil;e -4.56 0 57.62 1.5 5 1.5 lil;e -6.14 0 56.87 1.5 5 1.5 lil;e 6.66 0 56.96 2.1 5 2.1 lil;e 6.66 0 56.96 1.5 5 1.5 lil;e 5.06 0 57.78 1.5 5 1.5 lil;e 3.37 0 58.37 1.5 5 1.5 lil;e 1.61 0 58.72 1.5 5 1.5 lil;e -0.18 0 58.82 1.5 5 1.5 lil;e -1.97 0 58.67 1.5 5 1.5 lil;e -3.72 0 58.27 1.5 5 1.5 lil;e -5.39 0 57.64 1.5 5 1.5 lil;e -6.96 0 56.77 1.5 5 1.5 lil;e 6.15 0 57.64 2.1 5 2.1 lil;e 6.15 0 57.64 1.5 5 1.5 lil;e 4.46 0 58.38 1.5 5 1.5 lil;e 2.69 0 58.88 1.5 5 1.5 lil;e 0.87 0 59.13 1.5 5 1.5 lil;e -0.97 0 59.13 1.5 5 1.5 lil;e -2.8 0 58.86 1.5 5 1.5 lil;e -4.56 0 58.35 1.5 5 1.5 lil;e -6.24 0 57.59 1.5 5 1.5 lil;e -7.8 0 56.6 1.5 5 1.5 lil;e 5.58 0 58.29 2.1 5 2.1 lil;e 5.58 0 58.29 1.5 5 1.5 lil;e 3.81 0 58.95 1.5 5 1.5 lil;e 1.96 0 59.36 1.5 5 1.5 lil;e 0.08 0 59.5 1.5 5 1.5 lil;e -1.8 0 59.38 1.5 5 1.5 lil;e -3.65 0 59 1.5 5 1.5 lil;e -5.43 0 58.36 1.5 5 1.5 lil;e -7.1 0 57.48 1.5 5 1.5 lil;e -8.64 0 56.38 1.5 5 1.5 lil;e 4.95 0 58.92 2.1 5 2.1 lil;e 4.95 0 58.92 1.5 5 1.5 lil;e 3.1 0 59.49 1.5 5 1.5 lil;e 1.19 0 59.79 1.5 5 1.5 lil;e -0.75 0 59.82 1.5 5 1.5 lil;e -2.67 0 59.58 1.5 5 1.5 lil;e -4.54 0 59.07 1.5 5 1.5 lil;e -6.32 0 58.31 1.5 5 1.5 lil;e -7.97 0 57.31 1.5 5 1.5 lil;e -9.47 0 56.09 1.5 5 1.5 lil;e 4.27 0 59.52 2.1 5 2.1 lil;e 4.27 0 59.52 1.5 5 1.5 lil;e 2.34 0 59.98 1.5 5 1.5 lil;e 0.37 0 60.17 1.5 5 1.5 lil;e -1.61 0 60.08 1.5 5 1.5 lil;e -3.56 0 59.72 1.5 5 1.5 lil;e -5.44 0 59.09 1.5 5 1.5 lil;e -7.22 0 58.2 1.5 5 1.5 lil;e -8.85 0 57.08 1.5 5 1.5 lil;e -10.31 0 55.73 1.5 5 1.5 lil;e 3.53 0 60.08 2.1 5 2.1 lil;e 3.53 0 60.08 1.5 5 1.5 lil;e 1.54 0 60.43 1.5 5 1.5 lil;e -0.49 0 60.5 1.5 5 1.5 lil;e -2.51 0 60.29 1.5 5 1.5 lil;e -4.48 0 59.8 1.5 5 1.5 lil;e -6.36 0 59.04 1.5 5 1.5 lil;e -8.12 0 58.03 1.5 5 1.5 lil;e -9.72 0 56.78 1.5 5 1.5 lil;e -11.13 0 55.31 1.5 5 1.5 lil;e 2.75 0 60.59 2.1 5 2.1 lil;e 2.75 0 60.59 1.5 5 1.5 lil;e 0.68 0 60.83 1.5 5 1.5 lil;e -1.39 0 60.78 1.5 5 1.5 lil;e -3.44 0 60.45 1.5 5 1.5 lil;e -5.43 0 59.82 1.5 5 1.5 lil;e -7.3 0 58.93 1.5 5 1.5 lil;e -9.03 0 57.79 1.5 5 1.5 lil;e -10.59 0 56.41 1.5 5 1.5 lil;e -11.94 0 54.83 1.5 5 1.5 lil;e 1.91 0 61.07 2.1 5 2.1 lil;e 1.91 0 61.07 1.5 5 1.5 lil;e -0.21 0 61.19 1.5 5 1.5 lil;e -2.33 0 61.01 1.5 5 1.5 lil;e -4.4 0 60.54 1.5 5 1.5 lil;e -6.39 0 59.78 1.5 5 1.5 lil;e -8.25 0 58.75 1.5 5 1.5 lil;e -9.95 0 57.48 1.5 5 1.5 lil;e -11.45 0 55.98 1.5 5 1.5 lil;e -12.73 0 54.28 1.5 5 1.5 lil;e 1.02 0 61.49 2.1 5 2.1 lil;e 1.02 0 61.49 1.5 5 1.5 lil;e -1.15 0 61.48 1.5 5 1.5 lil;e -3.3 0 61.17 1.5 5 1.5 lil;e -5.38 0 60.56 1.5 5 1.5 lil;e -7.36 0 59.67 1.5 5 1.5 lil;e -9.2 0 58.51 1.5 5 1.5 lil;e -10.85 0 57.1 1.5 5 1.5 lil;e -12.3 0 55.48 1.5 5 1.5 lil;e -13.5 0 53.67 1.5 5 1.5 lil;e 0.09 0 61.86 2.1 5 2.1 lil;e 0.09 0 61.86 1.5 5 1.5 lil;e -2.12 0 61.72 1.5 5 1.5 lil;e -4.29 0 61.27 1.5 5 1.5 lil;e -6.38 0 60.52 1.5 5 1.5 lil;e -8.35 0 59.49 1.5 5 1.5 lil;e -10.15 0 58.19 1.5 5 1.5 lil;e -11.75 0 56.66 1.5 5 1.5 lil;e -13.12 0 54.91 1.5 5 1.5 lil;e -14.24 0 53 1.5 5 1.5 lil;e -0.87 0 62.18 2.1 5 2.1 lil;e -0.87 0 62.18 1.5 5 1.5 lil;e -3.12 0 61.9 1.5 5 1.5 lil;e -5.31 0 61.3 1.5 5 1.5 lil;e -7.39 0 60.41 1.5 5 1.5 lil;e -9.33 0 59.24 1.5 5 1.5 lil;e -11.09 0 57.81 1.5 5 1.5 lil;e -12.63 0 56.15 1.5 5 1.5 lil;e -13.92 0 54.28 1.5 5 1.5 lil;e -14.94 0 52.26 1.5 5 1.5 lil;e -1.88 0 62.43 2.1 5 2.1 lil;e -1.88 0 62.43 1.5 5 1.5 lil;e -4.16 0 62.01 1.5 5 1.5 lil;e -6.35 0 61.27 1.5 5 1.5 lil;e -8.42 0 60.23 1.5 5 1.5 lil;e -10.32 0 58.92 1.5 5 1.5 lil;e -12.02 0 57.35 1.5 5 1.5 lil;e -13.49 0 55.57 1.5 5 1.5 lil;e -14.69 0 53.59 1.5 5 1.5 lil;e -15.61 0 51.46 1.5 5 1.5 lil;e -2.92 0 62.62 2.1 5 2.1 lil;e -2.92 0 62.62 1.5 5 1.5 lil;e -5.21 0 62.05 1.5 5 1.5 lil;e -7.4 0 61.17 1.5 5 1.5 lil;e -9.44 0 59.98 1.5 5 1.5 lil;e -11.3 0 58.53 1.5 5 1.5 lil;e -12.94 0 56.83 1.5 5 1.5 lil;e -14.33 0 54.92 1.5 5 1.5 lil;e -15.43 0 52.83 1.5 5 1.5 lil;e -16.23 0 50.61 1.5 5 1.5 lil;e -3.99 0 62.74 2.1 5 2.1 lil;e -3.99 0 62.74 1.5 5 1.5 lil;e -6.29 0 62.02 1.5 5 1.5 lil;e -8.46 0 60.99 1.5 5 1.5 lil;e -10.47 0 59.66 1.5 5 1.5 lil;e -12.28 0 58.07 1.5 5 1.5 lil;e -13.84 0 56.23 1.5 5 1.5 lil;e -15.13 0 54.2 1.5 5 1.5 lil;e -16.13 0 52.01 1.5 5 1.5 lil;e -16.81 0 49.7 1.5 5 1.5 lil;e -5.09 0 62.8 2.1 5 2.1 lil;e -5.09 0 62.8 1.5 5 1.5 lil;e -7.38 0 61.92 1.5 5 1.5 lil;e -9.53 0 60.74 1.5 5 1.5 lil;e -11.49 0 59.26 1.5 5 1.5 lil;e -13.23 0 57.53 1.5 5 1.5 lil;e -14.71 0 55.57 1.5 5 1.5 lil;e -15.9 0 53.42 1.5 5 1.5 lil;e -16.78 0 51.13 1.5 5 1.5 lil;e -17.33 0 48.74 1.5 5 1.5 lil;e -6.2 0 62.78 2.1 5 2.1 lil;e -6.2 0 62.78 1.5 5 1.5 lil;e -8.48 0 61.75 1.5 5 1.5 lil;e -10.6 0 60.41 1.5 5 1.5 lil;e -12.5 0 58.79 1.5 5 1.5 lil;e -14.17 0 56.92 1.5 5 1.5 lil;e -15.55 0 54.84 1.5 5 1.5 lil;e -16.63 0 52.58 1.5 5 1.5 lil;e -17.39 0 50.2 1.5 5 1.5 lil;e -17.8 0 47.73 1.5 5 1.5 lil;e -7.33 0 62.69 2.1 5 2.1 lil;e -7.33 0 62.69 1.5 5 1.5 lil;e -9.59 0 61.5 1.5 5 1.5 lil;e -11.66 0 60.01 1.5 5 1.5 lil;e -13.5 0 58.25 1.5 5 1.5 lil;e -15.07 0 56.24 1.5 5 1.5 lil;e -16.36 0 54.04 1.5 5 1.5 lil;e -17.32 0 51.68 1.5 5 1.5 lil;e -17.94 0 49.21 1.5 5 1.5 lil;e -18.21 0 46.67 1.5 5 1.5 lil;e -8.47 0 62.52 2.1 5 2.1 lil;e -8.47 0 62.52 1.5 5 1.5 lil;e -10.69 0 61.17 1.5 5 1.5 lil;e -12.71 0 59.53 1.5 5 1.5 lil;e -14.47 0 57.63 1.5 5 1.5 lil;e -15.95 0 55.49 1.5 5 1.5 lil;e -17.12 0 53.17 1.5 5 1.5 lil;e -17.95 0 50.71 1.5 5 1.5 lil;e -18.44 0 48.16 1.5 5 1.5 lil;e -18.56 0 45.57 1.5 5 1.5 lil;e -9.62 0 62.27 2.1 5 2.1 lil;e -9.62 0 62.27 1.5 5 1.5 lil;e -11.8 0 60.77 1.5 5 1.5 lil;e -13.74 0 58.98 1.5 5 1.5 lil;e -15.42 0 56.93 1.5 5 1.5 lil;e -16.79 0 54.67 1.5 5 1.5 lil;e -17.84 0 52.25 1.5 5 1.5 lil;e -18.54 0 49.7 1.5 5 1.5 lil;e -18.87 0 47.07 1.5 5 1.5 lil;e -18.83 0 44.43 1.5 5 1.5 lil;e -10.77 0 61.94 2.1 5 2.1 lil;e -10.77 0 61.94 1.5 5 1.5 lil;e -12.89 0 60.28 1.5 5 1.5 lil;e -14.75 0 58.35 1.5 5 1.5 lil;e -16.33 0 56.17 1.5 5 1.5 lil;e -17.59 0 53.79 1.5 5 1.5 lil;e -18.51 0 51.26 1.5 5 1.5 lil;e -19.06 0 48.62 1.5 5 1.5 lil;e -19.24 0 45.94 1.5 5 1.5 lil;e -19.04 0 43.25 1.5 5 1.5 lil;e -11.91 0 61.54 2.1 5 2.1 lil;e -11.91 0 61.54 1.5 5 1.5 lil;e -13.96 0 59.72 1.5 5 1.5 lil;e -15.74 0 57.64 1.5 5 1.5 lil;e -17.21 0 55.33 1.5 5 1.5 lil;e -18.34 0 52.84 1.5 5 1.5 lil;e -19.12 0 50.21 1.5 5 1.5 lil;e -19.52 0 47.5 1.5 5 1.5 lil;e -19.54 0 44.76 1.5 5 1.5 lil;e -19.17 0 42.05 1.5 5 1.5 lil;e -13.04 0 61.05 2.1 5 2.1 lil;e -13.04 0 61.05 1.5 5 1.5 lil;e -15.01 0 59.08 1.5 5 1.5 lil;e -16.69 0 56.86 1.5 5 1.5 lil;e -18.04 0 54.42 1.5 5 1.5 lil;e -19.04 0 51.82 1.5 5 1.5 lil;e -19.67 0 49.11 1.5 5 1.5 lil;e -19.91 0 46.33 1.5 5 1.5 lil;e -19.76 0 43.55 1.5 5 1.5 lil;e -19.23 0 40.82 1.5 5 1.5 lil;e -14.16 0 60.48 2.1 5 2.1 lil;e -14.16 0 60.48 1.5 5 1.5 lil;e -16.04 0 58.36 1.5 5 1.5 lil;e -17.61 0 56.01 1.5 5 1.5 lil;e -18.83 0 53.45 1.5 5 1.5 lil;e -19.69 0 50.75 1.5 5 1.5 lil;e -20.16 0 47.96 1.5 5 1.5 lil;e -20.23 0 45.13 1.5 5 1.5 lil;e -19.91 0 42.31 1.5 5 1.5 lil;e -19.2 0 39.57 1.5 5 1.5 lil;e -15.25 0 59.83 2.1 5 2.1 lil;e -15.25 0 59.83 1.5 5 1.5 lil;e -17.03 0 57.57 1.5 5 1.5 lil;e -18.48 0 55.08 1.5 5 1.5 lil;e -19.56 0 52.41 1.5 5 1.5 lil;e -20.27 0 49.62 1.5 5 1.5 lil;e -20.57 0 46.76 1.5 5 1.5 lil;e -20.48 0 43.88 1.5 5 1.5 lil;e -19.98 0 41.04 1.5 5 1.5 lil;e -19.09 0 38.3 1.5 5 1.5 lil;e -16.31 0 59.11 2.1 5 2.1 lil;e -16.31 0 59.11 1.5 5 1.5 lil;e -17.98 0 56.7 1.5 5 1.5 lil;e -19.3 0 54.09 1.5 5 1.5 lil;e -20.24 0 51.31 1.5 5 1.5 lil;e -20.78 0 48.44 1.5 5 1.5 lil;e -20.92 0 45.51 1.5 5 1.5 lil;e -20.65 0 42.6 1.5 5 1.5 lil;e -19.97 0 39.75 1.5 5 1.5 lil;e -18.9 0 37.03 1.5 5 1.5 lil;e -17.34 0 58.3 2.1 5 2.1 lil;e -17.34 0 58.3 1.5 5 1.5 lil;e -18.89 0 55.76 1.5 5 1.5 lil;e -20.07 0 53.03 1.5 5 1.5 lil;e -20.85 0 50.16 1.5 5 1.5 lil;e -21.23 0 47.21 1.5 5 1.5 lil;e -21.19 0 44.23 1.5 5 1.5 lil;e -20.73 0 41.29 1.5 5 1.5 lil;e -19.88 0 38.45 1.5 5 1.5 lil;e -18.63 0 35.75 1.5 5 1.5 lil;e -18.34 0 57.41 2.1 5 2.1 lil;e -18.34 0 57.41 1.5 5 1.5 lil;e -19.75 0 54.74 1.5 5 1.5 lil;e -20.78 0 51.9 1.5 5 1.5 lil;e -21.4 0 48.95 1.5 5 1.5 lil;e -21.6 0 45.93 1.5 5 1.5 lil;e -21.38 0 42.92 1.5 5 1.5 lil;e -20.74 0 39.96 1.5 5 1.5 lil;e -19.69 0 37.13 1.5 5 1.5 lil;e -18.26 0 34.47 1.5 5 1.5 lil;e -19.29 0 56.46 2.1 5 2.1 lil;e -19.29 0 56.46 1.5 5 1.5 lil;e -20.56 0 53.66 1.5 5 1.5 lil;e -21.42 0 50.72 1.5 5 1.5 lil;e -21.87 0 47.68 1.5 5 1.5 lil;e -21.89 0 44.61 1.5 5 1.5 lil;e -21.49 0 41.57 1.5 5 1.5 lil;e -20.66 0 38.62 1.5 5 1.5 lil;e -19.43 0 35.81 1.5 5 1.5 lil;e -17.81 0 33.2 1.5 5 1.5 lil;e -20.18 0 55.42 2.1 5 2.1 lil;e -20.18 0 55.42 1.5 5 1.5 lil;e -21.3 0 52.51 1.5 5 1.5 lil;e -22 0 49.48 1.5 5 1.5 lil;e -22.27 0 46.37 1.5 5 1.5 lil;e -22.11 0 43.26 1.5 5 1.5 lil;e -21.51 0 40.2 1.5 5 1.5 lil;e -20.49 0 37.26 1.5 5 1.5 lil;e -19.07 0 34.49 1.5 5 1.5 lil;e -17.28 0 31.94 1.5 5 1.5 lil;e -21.03 0 54.32 2.1 5 2.1 lil;e -21.03 0 54.32 1.5 5 1.5 lil;e -21.98 0 51.3 1.5 5 1.5 lil;e -22.51 0 48.18 1.5 5 1.5 lil;e -22.59 0 45.02 1.5 5 1.5 lil;e -22.23 0 41.88 1.5 5 1.5 lil;e -21.44 0 38.82 1.5 5 1.5 lil;e -20.23 0 35.9 1.5 5 1.5 lil;e -18.62 0 33.17 1.5 5 1.5 lil;e -16.65 0 30.7 1.5 5 1.5 lil;e -21.81 0 53.15 2.1 5 2.1 lil;e -21.81 0 53.15 1.5 5 1.5 lil;e -22.59 0 50.04 1.5 5 1.5 lil;e -22.93 0 46.84 1.5 5 1.5 lil;e -22.83 0 43.64 1.5 5 1.5 lil;e -22.27 0 40.47 1.5 5 1.5 lil;e -21.29 0 37.42 1.5 5 1.5 lil;e -19.88 0 34.53 1.5 5 1.5 lil;e -18.08 0 31.87 1.5 5 1.5 lil;e -15.94 0 29.49 1.5 5 1.5 lil;e -22.52 0 51.91 2.1 5 2.1 lil;e -22.52 0 51.91 1.5 5 1.5 lil;e -23.13 0 48.71 1.5 5 1.5 lil;e -23.28 0 45.46 1.5 5 1.5 lil;e -22.98 0 42.22 1.5 5 1.5 lil;e -22.23 0 39.05 1.5 5 1.5 lil;e -21.04 0 36.01 1.5 5 1.5 lil;e -19.44 0 33.18 1.5 5 1.5 lil;e -17.46 0 30.59 1.5 5 1.5 lil;e -15.14 0 28.3 1.5 5 1.5 lil;e -23.17 0 50.62 2.1 5 2.1 lil;e -23.17 0 50.62 1.5 5 1.5 lil;e -23.59 0 47.34 1.5 5 1.5 lil;e -23.54 0 44.04 1.5 5 1.5 lil;e -23.04 0 40.77 1.5 5 1.5 lil;e -22.08 0 37.61 1.5 5 1.5 lil;e -20.7 0 34.61 1.5 5 1.5 lil;e -18.9 0 31.83 1.5 5 1.5 lil;e -16.74 0 29.33 1.5 5 1.5 lil;e -14.25 0 27.16 1.5 5 1.5 lil;e -23.74 0 49.27 2.1 5 2.1 lil;e -23.74 0 49.27 1.5 5 1.5 lil;e -23.96 0 45.92 1.5 5 1.5 lil;e -23.72 0 42.58 1.5 5 1.5 lil;e -23.01 0 39.3 1.5 5 1.5 lil;e -21.85 0 36.16 1.5 5 1.5 lil;e -20.26 0 33.21 1.5 5 1.5 lil;e -18.28 0 30.5 1.5 5 1.5 lil;e -15.94 0 28.11 1.5 5 1.5 lil;e -13.28 0 26.06 1.5 5 1.5 lil;e -24.23 0 47.86 2.1 5 2.1 lil;e -24.23 0 47.86 1.5 5 1.5 lil;e -24.25 0 44.46 1.5 5 1.5 lil;e -23.8 0 41.1 1.5 5 1.5 lil;e -22.88 0 37.82 1.5 5 1.5 lil;e -21.52 0 34.71 1.5 5 1.5 lil;e -19.73 0 31.82 1.5 5 1.5 lil;e -17.56 0 29.2 1.5 5 1.5 lil;e -15.04 0 26.92 1.5 5 1.5 lil;e -12.23 0 25 1.5 5 1.5 lil;e -24.63 0 46.41 2.1 5 2.1 lil;e -24.63 0 46.41 1.5 5 1.5 lil;e -24.45 0 42.97 1.5 5 1.5 lil;e -23.79 0 39.59 1.5 5 1.5 lil;e -22.66 0 36.33 1.5 5 1.5 lil;e -21.09 0 33.26 1.5 5 1.5 lil;e -19.11 0 30.45 1.5 5 1.5 lil;e -16.75 0 27.93 1.5 5 1.5 lil;e -14.06 0 25.77 1.5 5 1.5 lil;e -11.1 0 24.01 1.5 5 1.5 lil;e -24.95 0 44.92 2.1 5 2.1 lil;e -24.95 0 44.92 1.5 5 1.5 lil;e -24.56 0 41.45 1.5 5 1.5 lil;e -23.68 0 38.07 1.5 5 1.5 lil;e -22.34 0 34.84 1.5 5 1.5 lil;e -20.57 0 31.83 1.5 5 1.5 lil;e -18.39 0 29.1 1.5 5 1.5 lil;e -15.85 0 26.7 1.5 5 1.5 lil;e -13 0 24.68 1.5 5 1.5 lil;e -9.9 0 23.07 1.5 5 1.5 lil;e -25.18 0 43.39 2.1 5 2.1 lil;e -25.18 0 43.39 1.5 5 1.5 lil;e -24.57 0 39.9 1.5 5 1.5 lil;e -23.48 0 36.54 1.5 5 1.5 lil;e -21.93 0 33.35 1.5 5 1.5 lil;e -19.95 0 30.42 1.5 5 1.5 lil;e -17.58 0 27.79 1.5 5 1.5 lil;e -14.86 0 25.51 1.5 5 1.5 lil;e -11.86 0 23.64 1.5 5 1.5 lil;e -8.62 0 22.2 1.5 5 1.5 lil;e -25.31 0 41.83 2.1 5 2.1 lil;e -25.31 0 41.83 1.5 5 1.5 lil;e -24.48 0 38.34 1.5 5 1.5 lil;e -23.17 0 35 1.5 5 1.5 lil;e -21.41 0 31.87 1.5 5 1.5 lil;e -19.23 0 29.02 1.5 5 1.5 lil;e -16.67 0 26.51 1.5 5 1.5 lil;e -13.79 0 24.37 1.5 5 1.5 lil;e -10.64 0 22.66 1.5 5 1.5 lil;e -7.28 0 21.4 1.5 5 1.5 lil;e -25.34 0 40.25 2.1 5 2.1 lil;e -25.34 0 40.25 1.5 5 1.5 lil;e -24.29 0 36.77 1.5 5 1.5 lil;e -22.77 0 33.47 1.5 5 1.5 lil;e -20.79 0 30.41 1.5 5 1.5 lil;e -18.42 0 27.66 1.5 5 1.5 lil;e -15.68 0 25.27 1.5 5 1.5 lil;e -12.63 0 23.29 1.5 5 1.5 lil;e -9.34 0 21.75 1.5 5 1.5 lil;e -5.86 0 20.68 1.5 5 1.5 lil;e -25.28 0 38.64 2.1 5 2.1 lil;e -25.28 0 38.64 1.5 5 1.5 lil;e -24 0 35.19 1.5 5 1.5 lil;e -22.26 0 31.94 1.5 5 1.5 lil;e -20.08 0 28.98 1.5 5 1.5 lil;e -17.51 0 26.34 1.5 5 1.5 lil;e -14.59 0 24.09 1.5 5 1.5 lil;e -11.39 0 22.27 1.5 5 1.5 lil;e -7.97 0 20.91 1.5 5 1.5 lil;e -4.39 0 20.04 1.5 5 1.5 lil;e -25.11 0 37.03 2.1 5 2.1 lil;e -25.11 0 37.03 1.5 5 1.5 lil;e -23.61 0 33.61 1.5 5 1.5 lil;e -21.65 0 30.44 1.5 5 1.5 lil;e -19.27 0 27.57 1.5 5 1.5 lil;e -16.51 0 25.06 1.5 5 1.5 lil;e -13.42 0 22.96 1.5 5 1.5 lil;e -10.08 0 21.32 1.5 5 1.5 lil;e -6.53 0 20.15 1.5 5 1.5 lil;e -2.86 0 19.49 1.5 5 1.5 lil;e -24.83 0 35.41 2.1 5 2.1 lil;e -24.83 0 35.41 1.5 5 1.5 lil;e -23.11 0 32.04 1.5 5 1.5 lil;e -20.94 0 28.96 1.5 5 1.5 lil;e -18.36 0 26.2 1.5 5 1.5 lil;e -15.41 0 23.83 1.5 5 1.5 lil;e -12.17 0 21.9 1.5 5 1.5 lil;e -8.69 0 20.44 1.5 5 1.5 lil;e -5.03 0 19.47 1.5 5 1.5 lil;e -1.28 0 19.03 1.5 5 1.5 lil;e 0 5 44 12 5 9 lime;k 8 8 49 6 5 6 moss;e -6 12 48 4.4 3.5 4.5 iv;e -5 15 48 2.4 1.9 2.7 ink;e -5 16 49 1 1 1 iv;e 10 12 52 4.4 3.5 4.5 iv;e 9 15 52 2.4 1.9 2.7 ink;e 9 16 53 1 1 1 iv;l -4 10 43 0 11 41 1 deep;l 0 11 41 4 10 43 1 deep;k 8 9 43 2 1 1 pink;k 6 1 16 6 3 4 gum;e 0 4 16 3 3 3 pink","type":["N"],"voxelBounds":{"radius":48,"height":82}},
  {"id":284,"key":296,"style":"spiral","recipe":"e 0 0 19 7 6 9 lil;e 0 0 32 11 9 10 iv;f 0 32 4 wink;k 8 -2 38 4 5 5 lil;a 4 0 17 13 1 22 2.4 iv;l -3 0 18 -5 0 5 3 iv;l 3 0 18 11 0 15 3 iv;e 1 0 3 5 5 2 pink;e -3.15 5.71 3 5 5 2 pink;e -9.85 3.53 3 5 5 2 pink;e -9.85 -3.53 3 5 5 2 pink;e -3.15 -5.71 3 5 5 2 pink;e -19 0 17 6 6 6 lil;e -19 0 25 7 7 7 iv;f -19 25 3 wink;k 19 0 11 2 2 5 pink;e 19 0 17 6 6 6 lil;e 19 0 25 7 7 7 iv;f 19 25 3 wink;k 19 0 11 2 2 5 pink;v 23 -9 29 10 3 11 ice;e 23 -5 32.84 2.76 1.92 2.76 pink;e 19.35 -5 30.19 2.76 1.92 2.76 pink;e 20.74 -5 25.89 2.76 1.92 2.76 pink;e 25.26 -5 25.89 2.76 1.92 2.76 pink;e 26.65 -5 30.19 2.76 1.92 2.76 pink;e 23 -3.44 29 2.28 2.28 2.28 sun;v 11.5 -9 48.92 10 3 11 ice;e 11.5 -5 52.76 2.76 1.92 2.76 pink;e 7.85 -5 50.11 2.76 1.92 2.76 pink;e 9.24 -5 45.81 2.76 1.92 2.76 pink;e 13.76 -5 45.81 2.76 1.92 2.76 pink;e 15.15 -5 50.11 2.76 1.92 2.76 pink;e 11.5 -3.44 48.92 2.28 2.28 2.28 sun;v -11.5 -9 48.92 10 3 11 ice;e -11.5 -5 52.76 2.76 1.92 2.76 pink;e -15.15 -5 50.11 2.76 1.92 2.76 pink;e -13.76 -5 45.81 2.76 1.92 2.76 pink;e -9.24 -5 45.81 2.76 1.92 2.76 pink;e -7.85 -5 50.11 2.76 1.92 2.76 pink;e -11.5 -3.44 48.92 2.28 2.28 2.28 sun;v -23 -9 29 10 3 11 ice;e -23 -5 32.84 2.76 1.92 2.76 pink;e -26.65 -5 30.19 2.76 1.92 2.76 pink;e -25.26 -5 25.89 2.76 1.92 2.76 pink;e -20.74 -5 25.89 2.76 1.92 2.76 pink;e -19.35 -5 30.19 2.76 1.92 2.76 pink;e -23 -3.44 29 2.28 2.28 2.28 sun;v -11.5 -9 9.08 10 3 11 ice;e -11.5 -5 12.92 2.76 1.92 2.76 pink;e -15.15 -5 10.27 2.76 1.92 2.76 pink;e -13.76 -5 5.97 2.76 1.92 2.76 pink;e -9.24 -5 5.97 2.76 1.92 2.76 pink;e -7.85 -5 10.27 2.76 1.92 2.76 pink;e -11.5 -3.44 9.08 2.28 2.28 2.28 sun;v 11.5 -9 9.08 10 3 11 ice;e 11.5 -5 12.92 2.76 1.92 2.76 pink;e 7.85 -5 10.27 2.76 1.92 2.76 pink;e 9.24 -5 5.97 2.76 1.92 2.76 pink;e 13.76 -5 5.97 2.76 1.92 2.76 pink;e 15.15 -5 10.27 2.76 1.92 2.76 pink;e 11.5 -3.44 9.08 2.28 2.28 2.28 sun;l 30 -10 29 15 -10 55 2 gold;v 31 -10 29 5 3 6 lil;l 15 -10 54.98 -15.02 -10 54.99 2 gold;v 15.5 -10 55.85 5 3 6 lil;l -15 -10 54.98 -30.02 -10 28.99 2 gold;v -15.5 -10 55.85 5 3 6 lil;l -30 -10 29 -15 -10 3 2 gold;v -31 -10 29 5 3 6 lil;l -15 -10 3.02 15.02 -10 3.01 2 gold;v -15.5 -10 2.15 5 3 6 lil;l 15 -10 3.02 30.02 -10 29.01 2 gold;v 15.5 -10 2.15 5 3 6 lil;e 0 0 47.84 2.76 1.92 2.76 pink;e -3.65 0 45.19 2.76 1.92 2.76 pink;e -2.26 0 40.89 2.76 1.92 2.76 pink;e 2.26 0 40.89 2.76 1.92 2.76 pink;e 3.65 0 45.19 2.76 1.92 2.76 pink;e 0 1.56 44 2.28 2.28 2.28 sun","type":["K","Y"],"voxelBounds":{"radius":48,"height":82}},
  {"id":285,"key":255,"style":"spiral","recipe":"e 0 0 14 13 5 14 steel;e 0 3 14 11 3 12 ice;f 0 14 4 doze;l 0 0 24 0 0 41 3 steel;l 0 0 41 9 0 44 3 steel;l 9 0 44 25 0 39 3 steel;l 25 0 39 25 0 10 3 steel;r 0 0 30 6 2 z plum;e 25 0 9 7 3 8 gold;r 25 2 9 5 1.4 y sun;e -1 0 36 10 4 10 wood;e -1 4 36 8 2 8 iv;l -1 6 36 -6 6 39 1.2 deep;l -1 6 36 2 6 42 1.2 deep;e -1 7 36 1.5 1.5 1.5 gold;r 0 0 14 15 2 y wood;e 14 3 14 1.6 1.6 1.6 gold;e 12.12 3 21 1.6 1.6 1.6 gold;e 7 3 26.12 1.6 1.6 1.6 gold;e 0 3 28 1.6 1.6 1.6 gold;e -7 3 26.12 1.6 1.6 1.6 gold;e -12.12 3 21 1.6 1.6 1.6 gold;e -14 3 14 1.6 1.6 1.6 gold;e -12.12 3 7 1.6 1.6 1.6 gold;e -7 3 1.88 1.6 1.6 1.6 gold;e 0 3 0 1.6 1.6 1.6 gold;e 7 3 1.88 1.6 1.6 1.6 gold;e 12.12 3 7 1.6 1.6 1.6 gold;a 0 -3 32 8 -3 36 2 wood;l -16 -6 7 -16 -6 45 3 wood;l -16 -6 45 0 -6 60 3 wood;l 0 -6 60 16 -6 45 3 wood;l 16 -6 45 16 -6 35 3 wood;a 0 -6 60 21 -6 43 3 tea;e 0 -5 61 4 4 4 gold;r 0 3 36 11 2 y gold;l -19 0 12 -19 0 32 1.4 gold;v -19 0 10 4 3 7 gold","type":["S"],"voxelBounds":{"radius":48,"height":82}},
  {"id":286,"key":272,"style":"bolt","recipe":"e 0 0 18 10 8 11 iv;e 0 0 31 11 9 10 steel;f 0 31 4 stern;r 0 0 24 10 2 z deep;l 6 1 20 15 12 23 3 iv;e 15 12 23 5 5 5 gold;l 15 12 23 15 12 62 1.6 steel;l 15 12 62 -3 8 49 3 sun;l -3 8 49 4 6 60 3 sun;l 4 6 60 -23 4 53 3 sun;a 7 -3 24 22 -6 35 3 sky;l -4 0 15 -17 -12 5 3.6 iv;e -18 -14 4 6 8 4 deep;l 3 0 15 10 13 5 4 iv;e 11 15 4 5 9 4 deep;l -6 1 22 -21 -5 31 3 iv;e -22 -5 31 4 4 4 deep;l 13 10 60 34 3 47 2.4 gold;l 34 3 47 26 3 44 2.4 gold;l 26 3 44 37 1 29 2.4 gold;l -21 4 54 -31 1 37 2.5 ice;l -31 1 37 -25 2 38 2.5 ice;l -25 2 38 -33 1 23 2.5 ice;a 8 0 37 15 0 48 2.4 gold","type":["E","K"],"voxelBounds":{"radius":48,"height":82}},
  {"id":287,"key":263,"style":"leaf","recipe":"b 0 -11 24 21 7 24 6 red;e -14 -6 33 4 4 13 red;e -14 -2 32 1.5 1.5 1.5 wood;e -7 -6 33 4 4 13 red;e -7 -2 32 1.5 1.5 1.5 wood;e 0 -6 33 4 4 13 red;e 0 -2 32 1.5 1.5 1.5 wood;e 7 -6 33 4 4 13 red;e 7 -2 32 1.5 1.5 1.5 wood;e 14 -6 33 4 4 13 red;e 14 -2 32 1.5 1.5 1.5 wood;b 0 -3 42 9 2 4 2 gold;b 0 -1 42 2 1 3 1 wood;k 21 1 12 6 17 10 red;t 23 13 20 11 4 6 1 iv;e 20 18 26 1 1 5 red;e 20 13 31 3 3 3 sun;e 20 15 34 2.4 2.4 2.4 iv;e 23 18 26 1 1 5 red;e 23 13 32 3 3 3 sun;e 23 15 33 2.4 2.4 2.4 iv;e 26 18 26 1 1 5 red;e 26 13 33 3 3 3 sun;e 26 15 32 2.4 2.4 2.4 iv;e 0 0 10 20 17 10 lil;e 0 14 12 12 5 8 lil;f 0 12 4 grin;r 0 0 15 14 4 z plum;a 9 0 17 17 7 32 3 ice;k 17 9 32 5 5 5 foam;k 14 9 36 1.4 2 4 foam;k 17 9 36 1.4 2 4 foam;k 20 9 36 1.4 2 4 foam;a 22 -8 4 26 -8 49 3 wood;l -26 -8 49 0 -8 56 3 gold;l 0 -8 56 26 -8 49 3 gold;e -21 -5 49 2 2 2 iv;e -14 -5 51 2 2 2 iv;e -7 -5 53 2 2 2 iv;e 0 -5 55 2 2 2 iv;e 7 -5 53 2 2 2 iv;e 14 -5 51 2 2 2 iv;e 21 -5 49 2 2 2 iv;l 0 -2 52 0 -2 59 1.61 sun;l 0 -2 52 -6.66 -2 54.16 1.61 sun;l 0 -2 52 -4.11 -2 46.34 1.61 sun;l 0 -2 52 4.11 -2 46.34 1.61 sun;l 0 -2 52 6.66 -2 54.16 1.61 sun;e 0 -2 52 3.99 2 3.99 sun","type":["N","H"],"voxelBounds":{"radius":48,"height":82}},
  {"id":288,"key":284,"style":"swell","recipe":"k 8 6 5 6 8 5 slate;e 0 -2 16 12 9 13 slate;e 0 6 26 11 9 10 steel;f 0 26 4 stern;a 6 2 31 11 0 41 3 ash;a 6 -4 23 30 -4 38 3.1 slate;a 6 -4 23 27 -6 33 3.1 slate;a 6 -4 23 24 -8 28 3.1 slate;a 6 -4 23 21 -10 23 3.1 slate;a 6 -4 23 18 -12 18 3.1 slate;a 0 -6 24 21 6 24 4 steel;a 20 8 23 22 21 4 2 sky;a 22 8 23 24 21 4 2 ice;a 24 8 23 26 21 4 2 sky;k 24 21 4 8 6 3 foam;a 4 -6 24 20 -7 47 3.5 steel;a 20 -7 47 36 -6 50 3 ash;a 19 -5 43 35 -5 47 2.5 sky;a 19 -5 43 32 -5 41 2.5 sky;a 19 -5 43 29 -5 35 2.5 sky;a 19 -5 43 26 -5 29 2.5 sky;a 19 -5 43 23 -5 23 2.5 sky;k 22 5 26 7 7 6 ash;k 22 11 25 5 2 4 deep;a 22 12 25 25 22 6 3 ice","type":["V","W"],"voxelBounds":{"radius":48,"height":82}},
  {"id":289,"key":287,"style":"bolt","recipe":"k 7 1 5 5 7 5 deep;v 0 0 17 16 11 16 slate;e 0 1 25 11 9 10 ash;f 0 25 4 stern;b 0 1 31 12 9 3 3 plum;l 6 0 15 15 6 13 3 deep;v 19 7 21 5 3 14 ink;e -12 9 10 5 5 5 gold;e 0 0 46 5 5 5 gold;l -6 0 16 -18 5 10 3 plum;e -19 4 12 8 6 9 wood;r -19 4 18 5 2 z gold;v 21 7 28 6 3 13 deep;r 0 -9 31 27 2.5 y ice;e 0 -11 31 25 2 25 glass;l -19 0 16 0 0 49 3 gold;l 19 0 16 0 0 49 3 gold;r 0 0 54 6 2 y steel;v 20 3 13 5 3 8 ice","type":["R","A"],"voxelBounds":{"radius":48,"height":82}},
  {"id":290,"key":257,"style":"mist","recipe":"b -2 0 18 10 7 13 4 iv;f 0 20 4 wink;b 0 0 7 7 8 6 2 sky;b 0 0 11 12 8 2 1 red;e 10 6 14 2 2 2 ash;e 12 5 12 2 2 2 ash;e 14 4 10 2 2 2 ash;e 16 3 8 2 2 2 ash;e 18 2 6 2 2 2 ash;e 20 1 4 2 2 2 ash;k 12 0 26 4 5 6 lil;k 14 3 26 1.5 1.5 3 gold;b 0 -9 26 12 2 3 1 lil;k 13 -1 24 4 5 6 lil;k 15 2 24 1.5 1.5 3 gold;b 0 -9.5 24 13 2 3 1 glass;k 14 -2 22 4 5 6 lil;k 16 1 22 1.5 1.5 3 gold;b 0 -10 22 14 2 3 1 glass;k 15 -3 20 4 5 6 lil;k 17 0 20 1.5 1.5 3 gold;b 0 -10.5 20 15 2 3 1 lil;k 16 -4 18 4 5 6 lil;k 18 -1 18 1.5 1.5 3 gold;b 0 -11 18 16 2 3 1 glass;k 17 -5 16 4 5 6 lil;k 19 -2 16 1.5 1.5 3 gold;b 0 -11.5 16 17 2 3 1 glass;k 18 -6 14 4 5 6 lil;k 20 -3 14 1.5 1.5 3 gold;b 0 -12 14 18 2 3 1 lil;k 19 -7 12 4 5 6 lil;k 21 -4 12 1.5 1.5 3 gold;b 0 -12.5 12 19 2 3 1 glass;k 20 -8 10 4 5 6 lil;k 22 -5 10 1.5 1.5 3 gold;b 0 -13 10 20 2 3 1 glass;k 21 -9 8 4 5 6 lil;k 23 -6 8 1.5 1.5 3 gold;b 0 -13.5 8 21 2 3 1 lil;k 22 -10 6 4 5 6 lil;k 24 -7 6 1.5 1.5 3 gold;b 0 -14 6 22 2 3 1 glass;k 23 -11 4 4 5 6 lil;k 25 -8 4 1.5 1.5 3 gold;b 0 -14.5 4 23 2 3 1 glass;t 0 0 28 16 15 2 0.7 plum;l 6 8 32 6 8 37 1.15 gold;l 6 8 32 1.24 8 33.55 1.15 gold;l 6 8 32 3.06 8 27.95 1.15 gold;l 6 8 32 8.94 8 27.95 1.15 gold;l 6 8 32 10.76 8 33.55 1.15 gold;e 6 8 32 2.85 2 2.85 gold;b 0 0 6 13 10 6 2 void;e -11 0 2 2.6 3 2 ash;e -7 0 3 2.6 3 2 ash;e -3 0 4 2.6 3 2 ash;e 1 0 2 2.6 3 2 ash;e 5 0 3 2.6 3 2 ash;e 9 0 4 2.6 3 2 ash;e 13 0 2 2.6 3 2 ash;k 13 0 21 3 4 5 glass;a 7 0 32 25 -1 40 2.6 plum;k 24 -1 40 4 4 5 gold;l -18 0 26 -18 0 29.4 0.78 iv;l -18 0 26 -21.23 0 27.05 0.78 iv;l -18 0 26 -20 0 23.25 0.78 iv;l -18 0 26 -16 0 23.25 0.78 iv;l -18 0 26 -14.77 0 27.05 0.78 iv;e -18 0 26 1.94 2 1.94 iv;l 18 0 26 18 0 29.4 0.78 iv;l 18 0 26 14.77 0 27.05 0.78 iv;l 18 0 26 16 0 23.25 0.78 iv;l 18 0 26 20 0 23.25 0.78 iv;l 18 0 26 21.23 0 27.05 0.78 iv;e 18 0 26 1.94 2 1.94 iv;l -21 0 20 -21 0 23.4 0.78 iv;l -21 0 20 -24.23 0 21.05 0.78 iv;l -21 0 20 -23 0 17.25 0.78 iv;l -21 0 20 -19 0 17.25 0.78 iv;l -21 0 20 -17.77 0 21.05 0.78 iv;e -21 0 20 1.94 2 1.94 iv;l 21 0 20 21 0 23.4 0.78 iv;l 21 0 20 17.77 0 21.05 0.78 iv;l 21 0 20 19 0 17.25 0.78 iv;l 21 0 20 23 0 17.25 0.78 iv;l 21 0 20 24.23 0 21.05 0.78 iv;e 21 0 20 1.94 2 1.94 iv;l -24 0 14 -24 0 17.4 0.78 iv;l -24 0 14 -27.23 0 15.05 0.78 iv;l -24 0 14 -26 0 11.25 0.78 iv;l -24 0 14 -22 0 11.25 0.78 iv;l -24 0 14 -20.77 0 15.05 0.78 iv;e -24 0 14 1.94 2 1.94 iv;l 24 0 14 24 0 17.4 0.78 iv;l 24 0 14 20.77 0 15.05 0.78 iv;l 24 0 14 22 0 11.25 0.78 iv;l 24 0 14 26 0 11.25 0.78 iv;l 24 0 14 27.23 0 15.05 0.78 iv;e 24 0 14 1.94 2 1.94 iv;l -27 0 8 -27 0 11.4 0.78 iv;l -27 0 8 -30.23 0 9.05 0.78 iv;l -27 0 8 -29 0 5.25 0.78 iv;l -27 0 8 -25 0 5.25 0.78 iv;l -27 0 8 -23.77 0 9.05 0.78 iv;e -27 0 8 1.94 2 1.94 iv;l 27 0 8 27 0 11.4 0.78 iv;l 27 0 8 23.77 0 9.05 0.78 iv;l 27 0 8 25 0 5.25 0.78 iv;l 27 0 8 29 0 5.25 0.78 iv;l 27 0 8 30.23 0 9.05 0.78 iv;e 27 0 8 1.94 2 1.94 iv","type":["H"],"voxelBounds":{"radius":48,"height":82}},
  {"id":291,"key":204,"style":"mist","recipe":"t 0 0 1 6 15 7 0.74 gold;e 0 0 14 19 12 10 sun;e 0 0 21 13 9 4 gold;e 0 0 26 4 4 4 sea;r 20 0 18 10 2.6 y gold;e -12 0 14 6 6 6 gold;e -13 0 14.03 5.84 5.84 5.84 gold;e -14 0 14.1 5.68 5.68 5.68 gold;e -15 0 14.23 5.52 5.52 5.52 gold;e -16 0 14.4 5.36 5.36 5.36 gold;e -17 0 14.63 5.2 5.2 5.2 gold;e -18 0 14.9 5.04 5.04 5.04 gold;e -19 0 15.23 4.88 4.88 4.88 gold;e -20 0 15.6 4.72 4.72 4.72 gold;e -21 0 16.02 4.56 4.56 4.56 gold;e -22 0 16.5 4.4 4.4 4.4 gold;e -23 0 17.02 4.24 4.24 4.24 gold;e -24 0 17.6 4.08 4.08 4.08 gold;e -25 0 18.23 3.92 3.92 3.92 gold;e -26 0 18.9 3.76 3.76 3.76 gold;e -27 0 19.63 3.6 3.6 3.6 gold;e -28 0 20.4 3.44 3.44 3.44 gold;e -29 0 21.23 3.28 3.28 3.28 gold;e -30 0 22.1 3.12 3.12 3.12 gold;e -31 0 23.03 2.96 2.96 2.96 gold;e -32 0 24 2.8 2.8 2.8 gold;e -33 0 25.03 2.64 2.64 2.64 gold;e -34 0 26.1 2.48 2.48 2.48 gold;e -35 0 27.23 2.32 2.32 2.32 gold;e -36 0 28.4 2.16 2.16 2.16 gold;e -36 0 29 4 4 1.8 sun;e -36 0 31 1.6 1.6 1.6 glass;e -35.94 0 31.62 1.77 1.77 1.77 glass;e -35.85 0 32.24 1.94 1.94 1.94 glass;e -35.7 0 32.86 2.11 2.11 2.11 glass;e -35.44 0 33.48 2.28 2.28 2.28 glass;e -35.07 0 34.1 2.45 2.45 2.45 glass;e -34.54 0 34.72 2.62 2.62 2.62 glass;e -33.86 0 35.34 2.79 2.79 2.79 glass;e -32.99 0 35.96 2.96 2.96 2.96 glass;e -31.95 0 36.58 3.13 3.13 3.13 glass;e -30.73 0 37.2 3.3 3.3 3.3 glass;e -29.34 0 37.82 3.47 3.47 3.47 glass;e -27.79 0 38.44 3.64 3.64 3.64 glass;e -26.11 0 39.06 3.81 3.81 3.81 glass;e -24.32 0 39.68 3.98 3.98 3.98 glass;e -22.44 0 40.3 4.15 4.15 4.15 glass;e -20.51 0 40.92 4.32 4.32 4.32 glass;e -18.56 0 41.54 4.49 4.49 4.49 glass;e -16.63 0 42.16 4.66 4.66 4.66 glass;e -14.74 0 42.78 4.83 4.83 4.83 glass;e -12.94 0 43.4 5 5 5 glass;e -11.25 0 44.02 5.17 5.17 5.17 glass;e -9.69 0 44.64 5.34 5.34 5.34 glass;e -8.29 0 45.26 5.51 5.51 5.51 glass;e -7.06 0 45.88 5.68 5.68 5.68 glass;e -6 0 46.5 5.85 5.85 5.85 glass;e -5.13 0 47.12 6.02 6.02 6.02 glass;e -4.43 0 47.74 6.19 6.19 6.19 glass;e -3.89 0 48.36 6.36 6.36 6.36 glass;e -3.51 0 48.98 6.53 6.53 6.53 glass;e -3.25 0 49.6 6.7 6.7 6.7 glass;e -3.08 0 50.22 6.87 6.87 6.87 glass;e -2.99 0 50.84 7.04 7.04 7.04 glass;e 1 0 53 14 10 11 ice;k 11 0 50 6 7 6 ice;e 4 -2 61 8 6 5 ice;e 9 -2 65 4 4 4 ice;k 8 8 51 2 1.5 1.4 pink;f 0 53 5 wink","type":["W","S"],"voxelBounds":{"radius":48,"height":82}},
  {"id":292,"key":234,"style":"petal","recipe":"e -33 -10 13.89 1.5 2 2 tea;e -32 -10 13.24 1.5 2 2 tea;e -31 -10 12.61 1.5 2 2 tea;e -30 -10 12 1.5 2 2 tea;e -29 -10 11.41 1.5 2 2 tea;e -28 -10 10.84 1.5 2 2 tea;e -27 -10 10.29 1.5 2 2 tea;e -26 -10 9.76 1.5 2 2 tea;e -25 -10 9.25 1.5 2 2 tea;e -24 -10 8.76 1.5 2 2 tea;e -23 -10 8.29 1.5 2 2 tea;e -22 -10 7.84 1.5 2 2 tea;e -21 -10 7.41 1.5 2 2 tea;e -20 -10 7 1.5 2 2 tea;e -19 -10 6.61 1.5 2 2 tea;e -18 -10 6.24 1.5 2 2 tea;e -17 -10 5.89 1.5 2 2 tea;e -16 -10 5.56 1.5 2 2 tea;e -15 -10 5.25 1.5 2 2 tea;e -14 -10 4.96 1.5 2 2 tea;e -13 -10 4.69 1.5 2 2 tea;e -12 -10 4.44 1.5 2 2 tea;e -11 -10 4.21 1.5 2 2 tea;e -10 -10 4 1.5 2 2 tea;e -9 -10 3.81 1.5 2 2 tea;e -8 -10 3.64 1.5 2 2 tea;e -7 -10 3.49 1.5 2 2 tea;e -6 -10 3.36 1.5 2 2 tea;e -5 -10 3.25 1.5 2 2 tea;e -4 -10 3.16 1.5 2 2 tea;e -3 -10 3.09 1.5 2 2 tea;e -2 -10 3.04 1.5 2 2 tea;e -1 -10 3.01 1.5 2 2 tea;e 0 -10 3 1.5 2 2 tea;e 1 -10 3.01 1.5 2 2 tea;e 2 -10 3.04 1.5 2 2 tea;e 3 -10 3.09 1.5 2 2 tea;e 4 -10 3.16 1.5 2 2 tea;e 5 -10 3.25 1.5 2 2 tea;e 6 -10 3.36 1.5 2 2 tea;e 7 -10 3.49 1.5 2 2 tea;e 8 -10 3.64 1.5 2 2 tea;e 9 -10 3.81 1.5 2 2 tea;e 10 -10 4 1.5 2 2 tea;e 11 -10 4.21 1.5 2 2 tea;e 12 -10 4.44 1.5 2 2 tea;e 13 -10 4.69 1.5 2 2 tea;e 14 -10 4.96 1.5 2 2 tea;e 15 -10 5.25 1.5 2 2 tea;e 16 -10 5.56 1.5 2 2 tea;e 17 -10 5.89 1.5 2 2 tea;e 18 -10 6.24 1.5 2 2 tea;e 19 -10 6.61 1.5 2 2 tea;e 20 -10 7 1.5 2 2 tea;e 21 -10 7.41 1.5 2 2 tea;e 22 -10 7.84 1.5 2 2 tea;e 23 -10 8.29 1.5 2 2 tea;e 24 -10 8.76 1.5 2 2 tea;e 25 -10 9.25 1.5 2 2 tea;e 26 -10 9.76 1.5 2 2 tea;e 27 -10 10.29 1.5 2 2 tea;e 28 -10 10.84 1.5 2 2 tea;e 29 -10 11.41 1.5 2 2 tea;e 30 -10 12 1.5 2 2 tea;e 31 -10 12.61 1.5 2 2 tea;e 32 -10 13.24 1.5 2 2 tea;e 33 -10 13.89 1.5 2 2 tea;l -18 -10 15 -18 -10 30 1.4 iv;l -12 -10 15 -12 -10 30 1.4 iv;l -6 -10 15 -6 -10 30 1.4 iv;l 0 -10 15 0 -10 30 1.4 iv;l 6 -10 15 6 -10 30 1.4 iv;l 12 -10 15 12 -10 30 1.4 iv;l 18 -10 15 18 -10 30 1.4 iv;l -23 -10 30 23 -10 30 2 gum;e -33 10 13.89 1.5 2 2 tea;e -32 10 13.24 1.5 2 2 tea;e -31 10 12.61 1.5 2 2 tea;e -30 10 12 1.5 2 2 tea;e -29 10 11.41 1.5 2 2 tea;e -28 10 10.84 1.5 2 2 tea;e -27 10 10.29 1.5 2 2 tea;e -26 10 9.76 1.5 2 2 tea;e -25 10 9.25 1.5 2 2 tea;e -24 10 8.76 1.5 2 2 tea;e -23 10 8.29 1.5 2 2 tea;e -22 10 7.84 1.5 2 2 tea;e -21 10 7.41 1.5 2 2 tea;e -20 10 7 1.5 2 2 tea;e -19 10 6.61 1.5 2 2 tea;e -18 10 6.24 1.5 2 2 tea;e -17 10 5.89 1.5 2 2 tea;e -16 10 5.56 1.5 2 2 tea;e -15 10 5.25 1.5 2 2 tea;e -14 10 4.96 1.5 2 2 tea;e -13 10 4.69 1.5 2 2 tea;e -12 10 4.44 1.5 2 2 tea;e -11 10 4.21 1.5 2 2 tea;e -10 10 4 1.5 2 2 tea;e -9 10 3.81 1.5 2 2 tea;e -8 10 3.64 1.5 2 2 tea;e -7 10 3.49 1.5 2 2 tea;e -6 10 3.36 1.5 2 2 tea;e -5 10 3.25 1.5 2 2 tea;e -4 10 3.16 1.5 2 2 tea;e -3 10 3.09 1.5 2 2 tea;e -2 10 3.04 1.5 2 2 tea;e -1 10 3.01 1.5 2 2 tea;e 0 10 3 1.5 2 2 tea;e 1 10 3.01 1.5 2 2 tea;e 2 10 3.04 1.5 2 2 tea;e 3 10 3.09 1.5 2 2 tea;e 4 10 3.16 1.5 2 2 tea;e 5 10 3.25 1.5 2 2 tea;e 6 10 3.36 1.5 2 2 tea;e 7 10 3.49 1.5 2 2 tea;e 8 10 3.64 1.5 2 2 tea;e 9 10 3.81 1.5 2 2 tea;e 10 10 4 1.5 2 2 tea;e 11 10 4.21 1.5 2 2 tea;e 12 10 4.44 1.5 2 2 tea;e 13 10 4.69 1.5 2 2 tea;e 14 10 4.96 1.5 2 2 tea;e 15 10 5.25 1.5 2 2 tea;e 16 10 5.56 1.5 2 2 tea;e 17 10 5.89 1.5 2 2 tea;e 18 10 6.24 1.5 2 2 tea;e 19 10 6.61 1.5 2 2 tea;e 20 10 7 1.5 2 2 tea;e 21 10 7.41 1.5 2 2 tea;e 22 10 7.84 1.5 2 2 tea;e 23 10 8.29 1.5 2 2 tea;e 24 10 8.76 1.5 2 2 tea;e 25 10 9.25 1.5 2 2 tea;e 26 10 9.76 1.5 2 2 tea;e 27 10 10.29 1.5 2 2 tea;e 28 10 10.84 1.5 2 2 tea;e 29 10 11.41 1.5 2 2 tea;e 30 10 12 1.5 2 2 tea;e 31 10 12.61 1.5 2 2 tea;e 32 10 13.24 1.5 2 2 tea;e 33 10 13.89 1.5 2 2 tea;l -18 10 15 -18 10 30 1.4 iv;l -12 10 15 -12 10 30 1.4 iv;l -6 10 15 -6 10 30 1.4 iv;l 0 10 15 0 10 30 1.4 iv;l 6 10 15 6 10 30 1.4 iv;l 12 10 15 12 10 30 1.4 iv;l 18 10 15 18 10 30 1.4 iv;l -23 10 30 23 10 30 2 gum;l -22 -10 8 -22 -10 34 2.5 pink;l -22 10 8 -22 10 34 2.5 pink;b -22 0 24 2.2 12 12 2 pink;e -22 0 35 2.5 12 5 gum;e -22 10 36 3 3 3 gold;l 22 -10 8 22 -10 34 2.5 pink;l 22 10 8 22 10 34 2.5 pink;b 22 0 24 2.2 12 12 2 pink;e 22 0 35 2.5 12 5 gum;e 22 10 36 3 3 3 gold;b 0 0 15 23 12 3 2 gum;e 0 0 21 22 11 6 iv;e 0 0 27 17 10 6 pink;e -22 13 36.84 1.4 1.5 2 iv;e -22 12.89 38.93 1.4 1.5 2 iv;e -22 12.56 40.98 1.4 1.5 2 iv;e -22 12.01 42.96 1.4 1.5 2 iv;e -22 11.26 44.84 1.4 1.5 2 iv;e -22 10.31 46.58 1.4 1.5 2 iv;e -22 9.19 48.15 1.4 1.5 2 iv;e -22 7.91 49.53 1.4 1.5 2 iv;e -22 6.5 50.7 1.4 1.5 2 iv;e -22 4.97 51.62 1.4 1.5 2 iv;e -22 3.36 52.29 1.4 1.5 2 iv;e -22 1.7 52.7 1.4 1.5 2 iv;e -22 0 52.84 1.4 1.5 2 iv;e -22 -1.7 52.7 1.4 1.5 2 iv;e -22 -3.36 52.29 1.4 1.5 2 iv;e -22 -4.97 51.62 1.4 1.5 2 iv;e -22 -6.5 50.7 1.4 1.5 2 iv;e -22 -7.91 49.53 1.4 1.5 2 iv;e -22 -9.19 48.15 1.4 1.5 2 iv;e -22 -10.31 46.58 1.4 1.5 2 iv;e -22 -11.26 44.84 1.4 1.5 2 iv;e -22 -12.01 42.96 1.4 1.5 2 iv;e -22 -12.56 40.98 1.4 1.5 2 iv;e -22 -12.89 38.93 1.4 1.5 2 iv;e -22 -13 36.84 1.4 1.5 2 iv;e -21 13 36.61 1.4 1.5 2 pink;e -21 12.89 38.7 1.4 1.5 2 pink;e -21 12.56 40.75 1.4 1.5 2 pink;e -21 12.01 42.73 1.4 1.5 2 pink;e -21 11.26 44.61 1.4 1.5 2 pink;e -21 10.31 46.35 1.4 1.5 2 pink;e -21 9.19 47.92 1.4 1.5 2 pink;e -21 7.91 49.3 1.4 1.5 2 pink;e -21 6.5 50.47 1.4 1.5 2 pink;e -21 4.97 51.39 1.4 1.5 2 pink;e -21 3.36 52.06 1.4 1.5 2 pink;e -21 1.7 52.47 1.4 1.5 2 pink;e -21 0 52.61 1.4 1.5 2 pink;e -21 -1.7 52.47 1.4 1.5 2 pink;e -21 -3.36 52.06 1.4 1.5 2 pink;e -21 -4.97 51.39 1.4 1.5 2 pink;e -21 -6.5 50.47 1.4 1.5 2 pink;e -21 -7.91 49.3 1.4 1.5 2 pink;e -21 -9.19 47.92 1.4 1.5 2 pink;e -21 -10.31 46.35 1.4 1.5 2 pink;e -21 -11.26 44.61 1.4 1.5 2 pink;e -21 -12.01 42.73 1.4 1.5 2 pink;e -21 -12.56 40.75 1.4 1.5 2 pink;e -21 -12.89 38.7 1.4 1.5 2 pink;e -21 -13 36.61 1.4 1.5 2 pink;e -20 13 36.38 1.4 1.5 2 pink;e -20 12.89 38.47 1.4 1.5 2 pink;e -20 12.56 40.52 1.4 1.5 2 pink;e -20 12.01 42.5 1.4 1.5 2 pink;e -20 11.26 44.38 1.4 1.5 2 pink;e -20 10.31 46.12 1.4 1.5 2 pink;e -20 9.19 47.69 1.4 1.5 2 pink;e -20 7.91 49.07 1.4 1.5 2 pink;e -20 6.5 50.24 1.4 1.5 2 pink;e -20 4.97 51.16 1.4 1.5 2 pink;e -20 3.36 51.83 1.4 1.5 2 pink;e -20 1.7 52.24 1.4 1.5 2 pink;e -20 0 52.38 1.4 1.5 2 pink;e -20 -1.7 52.24 1.4 1.5 2 pink;e -20 -3.36 51.83 1.4 1.5 2 pink;e -20 -4.97 51.16 1.4 1.5 2 pink;e -20 -6.5 50.24 1.4 1.5 2 pink;e -20 -7.91 49.07 1.4 1.5 2 pink;e -20 -9.19 47.69 1.4 1.5 2 pink;e -20 -10.31 46.12 1.4 1.5 2 pink;e -20 -11.26 44.38 1.4 1.5 2 pink;e -20 -12.01 42.5 1.4 1.5 2 pink;e -20 -12.56 40.52 1.4 1.5 2 pink;e -20 -12.89 38.47 1.4 1.5 2 pink;e -20 -13 36.38 1.4 1.5 2 pink;e -19 13 36.15 1.4 1.5 2 pink;e -19 12.89 38.24 1.4 1.5 2 pink;e -19 12.56 40.29 1.4 1.5 2 pink;e -19 12.01 42.27 1.4 1.5 2 pink;e -19 11.26 44.15 1.4 1.5 2 pink;e -19 10.31 45.89 1.4 1.5 2 pink;e -19 9.19 47.46 1.4 1.5 2 pink;e -19 7.91 48.84 1.4 1.5 2 pink;e -19 6.5 50.01 1.4 1.5 2 pink;e -19 4.97 50.93 1.4 1.5 2 pink;e -19 3.36 51.6 1.4 1.5 2 pink;e -19 1.7 52.01 1.4 1.5 2 pink;e -19 0 52.15 1.4 1.5 2 pink;e -19 -1.7 52.01 1.4 1.5 2 pink;e -19 -3.36 51.6 1.4 1.5 2 pink;e -19 -4.97 50.93 1.4 1.5 2 pink;e -19 -6.5 50.01 1.4 1.5 2 pink;e -19 -7.91 48.84 1.4 1.5 2 pink;e -19 -9.19 47.46 1.4 1.5 2 pink;e -19 -10.31 45.89 1.4 1.5 2 pink;e -19 -11.26 44.15 1.4 1.5 2 pink;e -19 -12.01 42.27 1.4 1.5 2 pink;e -19 -12.56 40.29 1.4 1.5 2 pink;e -19 -12.89 38.24 1.4 1.5 2 pink;e -19 -13 36.15 1.4 1.5 2 pink;e -18 13 35.92 1.4 1.5 2 iv;e -18 12.89 38.01 1.4 1.5 2 iv;e -18 12.56 40.06 1.4 1.5 2 iv;e -18 12.01 42.04 1.4 1.5 2 iv;e -18 11.26 43.92 1.4 1.5 2 iv;e -18 10.31 45.66 1.4 1.5 2 iv;e -18 9.19 47.23 1.4 1.5 2 iv;e -18 7.91 48.61 1.4 1.5 2 iv;e -18 6.5 49.78 1.4 1.5 2 iv;e -18 4.97 50.7 1.4 1.5 2 iv;e -18 3.36 51.37 1.4 1.5 2 iv;e -18 1.7 51.78 1.4 1.5 2 iv;e -18 0 51.92 1.4 1.5 2 iv;e -18 -1.7 51.78 1.4 1.5 2 iv;e -18 -3.36 51.37 1.4 1.5 2 iv;e -18 -4.97 50.7 1.4 1.5 2 iv;e -18 -6.5 49.78 1.4 1.5 2 iv;e -18 -7.91 48.61 1.4 1.5 2 iv;e -18 -9.19 47.23 1.4 1.5 2 iv;e -18 -10.31 45.66 1.4 1.5 2 iv;e -18 -11.26 43.92 1.4 1.5 2 iv;e -18 -12.01 42.04 1.4 1.5 2 iv;e -18 -12.56 40.06 1.4 1.5 2 iv;e -18 -12.89 38.01 1.4 1.5 2 iv;e -18 -13 35.92 1.4 1.5 2 iv;e -17 13 35.69 1.4 1.5 2 pink;e -17 12.89 37.78 1.4 1.5 2 pink;e -17 12.56 39.83 1.4 1.5 2 pink;e -17 12.01 41.81 1.4 1.5 2 pink;e -17 11.26 43.69 1.4 1.5 2 pink;e -17 10.31 45.43 1.4 1.5 2 pink;e -17 9.19 47 1.4 1.5 2 pink;e -17 7.91 48.38 1.4 1.5 2 pink;e -17 6.5 49.55 1.4 1.5 2 pink;e -17 4.97 50.47 1.4 1.5 2 pink;e -17 3.36 51.14 1.4 1.5 2 pink;e -17 1.7 51.55 1.4 1.5 2 pink;e -17 0 51.69 1.4 1.5 2 pink;e -17 -1.7 51.55 1.4 1.5 2 pink;e -17 -3.36 51.14 1.4 1.5 2 pink;e -17 -4.97 50.47 1.4 1.5 2 pink;e -17 -6.5 49.55 1.4 1.5 2 pink;e -17 -7.91 48.38 1.4 1.5 2 pink;e -17 -9.19 47 1.4 1.5 2 pink;e -17 -10.31 45.43 1.4 1.5 2 pink;e -17 -11.26 43.69 1.4 1.5 2 pink;e -17 -12.01 41.81 1.4 1.5 2 pink;e -17 -12.56 39.83 1.4 1.5 2 pink;e -17 -12.89 37.78 1.4 1.5 2 pink;e -17 -13 35.69 1.4 1.5 2 pink;e -16 13 35.46 1.4 1.5 2 pink;e -16 12.89 37.55 1.4 1.5 2 pink;e -16 12.56 39.6 1.4 1.5 2 pink;e -16 12.01 41.58 1.4 1.5 2 pink;e -16 11.26 43.46 1.4 1.5 2 pink;e -16 10.31 45.2 1.4 1.5 2 pink;e -16 9.19 46.77 1.4 1.5 2 pink;e -16 7.91 48.15 1.4 1.5 2 pink;e -16 6.5 49.32 1.4 1.5 2 pink;e -16 4.97 50.24 1.4 1.5 2 pink;e -16 3.36 50.91 1.4 1.5 2 pink;e -16 1.7 51.32 1.4 1.5 2 pink;e -16 0 51.46 1.4 1.5 2 pink;e -16 -1.7 51.32 1.4 1.5 2 pink;e -16 -3.36 50.91 1.4 1.5 2 pink;e -16 -4.97 50.24 1.4 1.5 2 pink;e -16 -6.5 49.32 1.4 1.5 2 pink;e -16 -7.91 48.15 1.4 1.5 2 pink;e -16 -9.19 46.77 1.4 1.5 2 pink;e -16 -10.31 45.2 1.4 1.5 2 pink;e -16 -11.26 43.46 1.4 1.5 2 pink;e -16 -12.01 41.58 1.4 1.5 2 pink;e -16 -12.56 39.6 1.4 1.5 2 pink;e -16 -12.89 37.55 1.4 1.5 2 pink;e -16 -13 35.46 1.4 1.5 2 pink;e -15 13 35.23 1.4 1.5 2 pink;e -15 12.89 37.32 1.4 1.5 2 pink;e -15 12.56 39.37 1.4 1.5 2 pink;e -15 12.01 41.35 1.4 1.5 2 pink;e -15 11.26 43.23 1.4 1.5 2 pink;e -15 10.31 44.97 1.4 1.5 2 pink;e -15 9.19 46.54 1.4 1.5 2 pink;e -15 7.91 47.92 1.4 1.5 2 pink;e -15 6.5 49.09 1.4 1.5 2 pink;e -15 4.97 50.01 1.4 1.5 2 pink;e -15 3.36 50.68 1.4 1.5 2 pink;e -15 1.7 51.09 1.4 1.5 2 pink;e -15 0 51.23 1.4 1.5 2 pink;e -15 -1.7 51.09 1.4 1.5 2 pink;e -15 -3.36 50.68 1.4 1.5 2 pink;e -15 -4.97 50.01 1.4 1.5 2 pink;e -15 -6.5 49.09 1.4 1.5 2 pink;e -15 -7.91 47.92 1.4 1.5 2 pink;e -15 -9.19 46.54 1.4 1.5 2 pink;e -15 -10.31 44.97 1.4 1.5 2 pink;e -15 -11.26 43.23 1.4 1.5 2 pink;e -15 -12.01 41.35 1.4 1.5 2 pink;e -15 -12.56 39.37 1.4 1.5 2 pink;e -15 -12.89 37.32 1.4 1.5 2 pink;e -15 -13 35.23 1.4 1.5 2 pink;e -14 13 35 1.4 1.5 2 iv;e -14 12.89 37.09 1.4 1.5 2 iv;e -14 12.56 39.14 1.4 1.5 2 iv;e -14 12.01 41.12 1.4 1.5 2 iv;e -14 11.26 43 1.4 1.5 2 iv;e -14 10.31 44.74 1.4 1.5 2 iv;e -14 9.19 46.31 1.4 1.5 2 iv;e -14 7.91 47.69 1.4 1.5 2 iv;e -14 6.5 48.86 1.4 1.5 2 iv;e -14 4.97 49.78 1.4 1.5 2 iv;e -14 3.36 50.45 1.4 1.5 2 iv;e -14 1.7 50.86 1.4 1.5 2 iv;e -14 0 51 1.4 1.5 2 iv;e -14 -1.7 50.86 1.4 1.5 2 iv;e -14 -3.36 50.45 1.4 1.5 2 iv;e -14 -4.97 49.78 1.4 1.5 2 iv;e -14 -6.5 48.86 1.4 1.5 2 iv;e -14 -7.91 47.69 1.4 1.5 2 iv;e -14 -9.19 46.31 1.4 1.5 2 iv;e -14 -10.31 44.74 1.4 1.5 2 iv;e -14 -11.26 43 1.4 1.5 2 iv;e -14 -12.01 41.12 1.4 1.5 2 iv;e -14 -12.56 39.14 1.4 1.5 2 iv;e -14 -12.89 37.09 1.4 1.5 2 iv;e -14 -13 35 1.4 1.5 2 iv;e -13 13 34.77 1.4 1.5 2 pink;e -13 12.89 36.86 1.4 1.5 2 pink;e -13 12.56 38.91 1.4 1.5 2 pink;e -13 12.01 40.89 1.4 1.5 2 pink;e -13 11.26 42.77 1.4 1.5 2 pink;e -13 10.31 44.51 1.4 1.5 2 pink;e -13 9.19 46.08 1.4 1.5 2 pink;e -13 7.91 47.46 1.4 1.5 2 pink;e -13 6.5 48.63 1.4 1.5 2 pink;e -13 4.97 49.55 1.4 1.5 2 pink;e -13 3.36 50.22 1.4 1.5 2 pink;e -13 1.7 50.63 1.4 1.5 2 pink;e -13 0 50.77 1.4 1.5 2 pink;e -13 -1.7 50.63 1.4 1.5 2 pink;e -13 -3.36 50.22 1.4 1.5 2 pink;e -13 -4.97 49.55 1.4 1.5 2 pink;e -13 -6.5 48.63 1.4 1.5 2 pink;e -13 -7.91 47.46 1.4 1.5 2 pink;e -13 -9.19 46.08 1.4 1.5 2 pink;e -13 -10.31 44.51 1.4 1.5 2 pink;e -13 -11.26 42.77 1.4 1.5 2 pink;e -13 -12.01 40.89 1.4 1.5 2 pink;e -13 -12.56 38.91 1.4 1.5 2 pink;e -13 -12.89 36.86 1.4 1.5 2 pink;e -13 -13 34.77 1.4 1.5 2 pink;e -12 13 34.54 1.4 1.5 2 pink;e -12 12.89 36.63 1.4 1.5 2 pink;e -12 12.56 38.68 1.4 1.5 2 pink;e -12 12.01 40.66 1.4 1.5 2 pink;e -12 11.26 42.54 1.4 1.5 2 pink;e -12 10.31 44.28 1.4 1.5 2 pink;e -12 9.19 45.85 1.4 1.5 2 pink;e -12 7.91 47.23 1.4 1.5 2 pink;e -12 6.5 48.4 1.4 1.5 2 pink;e -12 4.97 49.32 1.4 1.5 2 pink;e -12 3.36 49.99 1.4 1.5 2 pink;e -12 1.7 50.4 1.4 1.5 2 pink;e -12 0 50.54 1.4 1.5 2 pink;e -12 -1.7 50.4 1.4 1.5 2 pink;e -12 -3.36 49.99 1.4 1.5 2 pink;e -12 -4.97 49.32 1.4 1.5 2 pink;e -12 -6.5 48.4 1.4 1.5 2 pink;e -12 -7.91 47.23 1.4 1.5 2 pink;e -12 -9.19 45.85 1.4 1.5 2 pink;e -12 -10.31 44.28 1.4 1.5 2 pink;e -12 -11.26 42.54 1.4 1.5 2 pink;e -12 -12.01 40.66 1.4 1.5 2 pink;e -12 -12.56 38.68 1.4 1.5 2 pink;e -12 -12.89 36.63 1.4 1.5 2 pink;e -12 -13 34.54 1.4 1.5 2 pink;e -11 13 34.31 1.4 1.5 2 pink;e -11 12.89 36.4 1.4 1.5 2 pink;e -11 12.56 38.45 1.4 1.5 2 pink;e -11 12.01 40.43 1.4 1.5 2 pink;e -11 11.26 42.31 1.4 1.5 2 pink;e -11 10.31 44.05 1.4 1.5 2 pink;e -11 9.19 45.62 1.4 1.5 2 pink;e -11 7.91 47 1.4 1.5 2 pink;e -11 6.5 48.17 1.4 1.5 2 pink;e -11 4.97 49.09 1.4 1.5 2 pink;e -11 3.36 49.76 1.4 1.5 2 pink;e -11 1.7 50.17 1.4 1.5 2 pink;e -11 0 50.31 1.4 1.5 2 pink;e -11 -1.7 50.17 1.4 1.5 2 pink;e -11 -3.36 49.76 1.4 1.5 2 pink;e -11 -4.97 49.09 1.4 1.5 2 pink;e -11 -6.5 48.17 1.4 1.5 2 pink;e -11 -7.91 47 1.4 1.5 2 pink;e -11 -9.19 45.62 1.4 1.5 2 pink;e -11 -10.31 44.05 1.4 1.5 2 pink;e -11 -11.26 42.31 1.4 1.5 2 pink;e -11 -12.01 40.43 1.4 1.5 2 pink;e -11 -12.56 38.45 1.4 1.5 2 pink;e -11 -12.89 36.4 1.4 1.5 2 pink;e -11 -13 34.31 1.4 1.5 2 pink;e -10 13 34.08 1.4 1.5 2 iv;e -10 12.89 36.17 1.4 1.5 2 iv;e -10 12.56 38.22 1.4 1.5 2 iv;e -10 12.01 40.2 1.4 1.5 2 iv;e -10 11.26 42.08 1.4 1.5 2 iv;e -10 10.31 43.82 1.4 1.5 2 iv;e -10 9.19 45.39 1.4 1.5 2 iv;e -10 7.91 46.77 1.4 1.5 2 iv;e -10 6.5 47.94 1.4 1.5 2 iv;e -10 4.97 48.86 1.4 1.5 2 iv;e -10 3.36 49.53 1.4 1.5 2 iv;e -10 1.7 49.94 1.4 1.5 2 iv;e -10 0 50.08 1.4 1.5 2 iv;e -10 -1.7 49.94 1.4 1.5 2 iv;e -10 -3.36 49.53 1.4 1.5 2 iv;e -10 -4.97 48.86 1.4 1.5 2 iv;e -10 -6.5 47.94 1.4 1.5 2 iv;e -10 -7.91 46.77 1.4 1.5 2 iv;e -10 -9.19 45.39 1.4 1.5 2 iv;e -10 -10.31 43.82 1.4 1.5 2 iv;e -10 -11.26 42.08 1.4 1.5 2 iv;e -10 -12.01 40.2 1.4 1.5 2 iv;e -10 -12.56 38.22 1.4 1.5 2 iv;e -10 -12.89 36.17 1.4 1.5 2 iv;e -10 -13 34.08 1.4 1.5 2 iv;e -9 13 33.85 1.4 1.5 2 pink;e -9 12.89 35.94 1.4 1.5 2 pink;e -9 12.56 37.99 1.4 1.5 2 pink;e -9 12.01 39.97 1.4 1.5 2 pink;e -9 11.26 41.85 1.4 1.5 2 pink;e -9 10.31 43.59 1.4 1.5 2 pink;e -9 9.19 45.16 1.4 1.5 2 pink;e -9 7.91 46.54 1.4 1.5 2 pink;e -9 6.5 47.71 1.4 1.5 2 pink;e -9 4.97 48.63 1.4 1.5 2 pink;e -9 3.36 49.3 1.4 1.5 2 pink;e -9 1.7 49.71 1.4 1.5 2 pink;e -9 0 49.85 1.4 1.5 2 pink;e -9 -1.7 49.71 1.4 1.5 2 pink;e -9 -3.36 49.3 1.4 1.5 2 pink;e -9 -4.97 48.63 1.4 1.5 2 pink;e -9 -6.5 47.71 1.4 1.5 2 pink;e -9 -7.91 46.54 1.4 1.5 2 pink;e -9 -9.19 45.16 1.4 1.5 2 pink;e -9 -10.31 43.59 1.4 1.5 2 pink;e -9 -11.26 41.85 1.4 1.5 2 pink;e -9 -12.01 39.97 1.4 1.5 2 pink;e -9 -12.56 37.99 1.4 1.5 2 pink;e -9 -12.89 35.94 1.4 1.5 2 pink;e -9 -13 33.85 1.4 1.5 2 pink;e -8 13 33.62 1.4 1.5 2 pink;e -8 12.89 35.71 1.4 1.5 2 pink;e -8 12.56 37.76 1.4 1.5 2 pink;e -8 12.01 39.74 1.4 1.5 2 pink;e -8 11.26 41.62 1.4 1.5 2 pink;e -8 10.31 43.36 1.4 1.5 2 pink;e -8 9.19 44.93 1.4 1.5 2 pink;e -8 7.91 46.31 1.4 1.5 2 pink;e -8 6.5 47.48 1.4 1.5 2 pink;e -8 4.97 48.4 1.4 1.5 2 pink;e -8 3.36 49.07 1.4 1.5 2 pink;e -8 1.7 49.48 1.4 1.5 2 pink;e -8 0 49.62 1.4 1.5 2 pink;e -8 -1.7 49.48 1.4 1.5 2 pink;e -8 -3.36 49.07 1.4 1.5 2 pink;e -8 -4.97 48.4 1.4 1.5 2 pink;e -8 -6.5 47.48 1.4 1.5 2 pink;e -8 -7.91 46.31 1.4 1.5 2 pink;e -8 -9.19 44.93 1.4 1.5 2 pink;e -8 -10.31 43.36 1.4 1.5 2 pink;e -8 -11.26 41.62 1.4 1.5 2 pink;e -8 -12.01 39.74 1.4 1.5 2 pink;e -8 -12.56 37.76 1.4 1.5 2 pink;e -8 -12.89 35.71 1.4 1.5 2 pink;e -8 -13 33.62 1.4 1.5 2 pink;e -7 13 33.39 1.4 1.5 2 pink;e -7 12.89 35.48 1.4 1.5 2 pink;e -7 12.56 37.53 1.4 1.5 2 pink;e -7 12.01 39.51 1.4 1.5 2 pink;e -7 11.26 41.39 1.4 1.5 2 pink;e -7 10.31 43.13 1.4 1.5 2 pink;e -7 9.19 44.7 1.4 1.5 2 pink;e -7 7.91 46.08 1.4 1.5 2 pink;e -7 6.5 47.25 1.4 1.5 2 pink;e -7 4.97 48.17 1.4 1.5 2 pink;e -7 3.36 48.84 1.4 1.5 2 pink;e -7 1.7 49.25 1.4 1.5 2 pink;e -7 0 49.39 1.4 1.5 2 pink;e -7 -1.7 49.25 1.4 1.5 2 pink;e -7 -3.36 48.84 1.4 1.5 2 pink;e -7 -4.97 48.17 1.4 1.5 2 pink;e -7 -6.5 47.25 1.4 1.5 2 pink;e -7 -7.91 46.08 1.4 1.5 2 pink;e -7 -9.19 44.7 1.4 1.5 2 pink;e -7 -10.31 43.13 1.4 1.5 2 pink;e -7 -11.26 41.39 1.4 1.5 2 pink;e -7 -12.01 39.51 1.4 1.5 2 pink;e -7 -12.56 37.53 1.4 1.5 2 pink;e -7 -12.89 35.48 1.4 1.5 2 pink;e -7 -13 33.39 1.4 1.5 2 pink;e -6 13 33.16 1.4 1.5 2 iv;e -6 12.89 35.25 1.4 1.5 2 iv;e -6 12.56 37.3 1.4 1.5 2 iv;e -6 12.01 39.28 1.4 1.5 2 iv;e -6 11.26 41.16 1.4 1.5 2 iv;e -6 10.31 42.9 1.4 1.5 2 iv;e -6 9.19 44.47 1.4 1.5 2 iv;e -6 7.91 45.85 1.4 1.5 2 iv;e -6 6.5 47.02 1.4 1.5 2 iv;e -6 4.97 47.94 1.4 1.5 2 iv;e -6 3.36 48.61 1.4 1.5 2 iv;e -6 1.7 49.02 1.4 1.5 2 iv;e -6 0 49.16 1.4 1.5 2 iv;e -6 -1.7 49.02 1.4 1.5 2 iv;e -6 -3.36 48.61 1.4 1.5 2 iv;e -6 -4.97 47.94 1.4 1.5 2 iv;e -6 -6.5 47.02 1.4 1.5 2 iv;e -6 -7.91 45.85 1.4 1.5 2 iv;e -6 -9.19 44.47 1.4 1.5 2 iv;e -6 -10.31 42.9 1.4 1.5 2 iv;e -6 -11.26 41.16 1.4 1.5 2 iv;e -6 -12.01 39.28 1.4 1.5 2 iv;e -6 -12.56 37.3 1.4 1.5 2 iv;e -6 -12.89 35.25 1.4 1.5 2 iv;e -6 -13 33.16 1.4 1.5 2 iv;l 9 0 26 16 0 33 3 pink;l 16 0 33 17 0 46 3 pink;l 17 0 46 10 1 52 3 pink;l 10 1 52 6 1 47 3 pink;e 4 3 43 9 8 8 pink;e 4 8 43 8 5 6 iv;f 4 44 4 doze;l 4 11 42 4 16 41 2.4 apr;l 4 16 41 4 17 37 1.8 ink","type":["W","V"],"voxelBounds":{"radius":48,"height":82}},
  {"id":293,"key":300,"style":"swell","recipe":"e 0 -3 19 14 19 10 foam;e 0 11 23 11 9 10 iv;f 0 23 4 doze;k 16 3 17 7 5 3 ice;a 2 -12 17 20 -15 16 4 ice;a 5 18 21 12 20 19 0.85 slate;k 8 -12 26 2 2 1.5 steel;a 5 18 21 12 20 21 0.85 slate;k 8 -6 26 2 2 1.5 steel;a 5 18 21 12 20 23 0.85 slate;k 8 0 26 2 2 1.5 steel;a 18 -15 16 30 -19 15 2.1 foam;a 18 -15 16 29 -16 17 2.1 ice;a 18 -15 16 28 -13 19 2.1 foam;a 18 -15 16 29 -10 21 2.1 ice;a 18 -15 16 30 -7 23 2.1 foam;e 0 0 2 28 25 3 ice;b 0 0 8 31 19 5 5 sky;k 29 0 16 5 19 7 ice;b 0 -20 21 31 5 15 5 sky;e 0 -20 34 24 5 9 ice;k 29 17 17 6 5 6 foam;k 29 21 17 3 2 3 sky;k 24 12 5 4 4 5 steel;v -20 -16 30 4 3 5 foam;v -10 -16 30 4 3 5 foam;v 0 -16 30 4 3 5 foam;v 10 -16 30 4 3 5 foam;v 20 -16 30 4 3 5 foam;t 0 9 29 6 5 8 1 gold;k 5 9 36 2 2 3 sun;v -22 -19 37 6 4 11 ice;v -11 -19 37 6 4 15 ice;v 0 -19 37 6 4 19 ice;v 11 -19 37 6 4 15 ice;v 22 -19 37 6 4 11 ice;k 30 0 19 4 4 7 foam;v 0 -14 49 5 3 7 gold","type":["I","A"],"voxelBounds":{"radius":48,"height":82}},
  {"id":294,"key":297,"style":"petal","recipe":"e 0 -4 14 16 17 14 iv;k 9 3 5 5 6 5 deep;e 0 11 19 11 9 10 ash;f 0 19 4 doze;k 8 8 27 4 4 5 deep;l 0 16 14 0 23 10 3 slate;l 0 23 10 10 25 7 3 slate;l 10 25 7 17 22 14 3 slate;e 0 -10 26 28 4 20 tea;e -22 -5 29 5 5 5 red;e -11 -5 38 5 5 5 sun;e 0 -5 41 5 5 5 lime;e 11 -5 38 5 5 5 sky;e 22 -5 29 5 5 5 plum;l 17 22 14 24 16 21 3 slate;l 24 16 21 24 11 33 3 slate;e 24 11 34 4 4 4 ash;e 24 11 39 3 3 3 pink;e 20 11 40 3 3 3 sky;e 16 11 41 3 3 3 lime;e 12 11 42 3 3 3 sun;l -17 0 10 -29 2 46 2 wood;v -29 2 48 5 4 10 sky;l 24 10 32 27 7 51 2 wood;v 27 7 54 5 4 8 pink","type":["S","A"],"voxelBounds":{"radius":48,"height":82}},
  {"id":295,"key":253,"style":"stamp","recipe":"k 12 1 6 6 8 6 tea;e 0 0 16 17 12 14 apr;r 0 0 11 13 3 z deep;e 0 0 27 11 9 10 apr;f 0 27 4 stern;e 0 -2 34 11 9 5 ink;l -7 -2 41 7 -2 41 4 ink;r 0 0 12 15 2 z iv;e 0 0 2 32 32 3 clay;e 28 0 5 5 5 3 gold;e 26.63 8.65 5 5 5 3 gold;e 22.65 16.46 5 5 5 3 gold;e 16.46 22.65 5 5 5 3 gold;e 8.65 26.63 5 5 5 3 gold;e 0 28 5 5 5 3 gold;e -8.65 26.63 5 5 5 3 gold;e -16.46 22.65 5 5 5 3 gold;e -22.65 16.46 5 5 5 3 gold;e -26.63 8.65 5 5 5 3 gold;e -28 0 5 5 5 3 gold;e -26.63 -8.65 5 5 5 3 gold;e -22.65 -16.46 5 5 5 3 gold;e -16.46 -22.65 5 5 5 3 gold;e -8.65 -26.63 5 5 5 3 gold;e 0 -28 5 5 5 3 gold;e 8.65 -26.63 5 5 5 3 gold;e 16.46 -22.65 5 5 5 3 gold;e 22.65 -16.46 5 5 5 3 gold;e 26.63 -8.65 5 5 5 3 gold;v -10 16 10 3 2 6 iv;v -5 16 10 3 2 6 iv;v 0 16 10 3 2 6 iv;v 5 16 10 3 2 6 iv;v 10 16 10 3 2 6 iv;a 7 0 13 18 0 9 6 apr;k 19 4 5 7 8 5 tea;l -9 0 19 -23 0 24 5 apr;l -23 0 24 -34 1 31 5 apr;e -34 0 32 6 4 7 apr;r -10 -12 18 10 3 y iv;l 9 0 19 23 0 24 5 apr;l 23 0 24 34 1 31 5 apr;e 34 0 32 6 4 7 apr;r 10 -12 18 10 3 y iv;k 15 -10 14 3 4 7 gold;k 20 -10 14 3 4 7 gold;k 25 -10 14 3 4 7 gold","type":["K","D"],"voxelBounds":{"radius":48,"height":82}},
  {"id":296,"key":260,"style":"spiral","recipe":"b 0 0 17 13 13 13 4 iv;f 0 17 5 wink;e 0 0 30 5 5 1 red;k 13 5 21 1 3 3 deep;k 8 0 4 5 6 4 deep;t 0 0 0 6 22 30 1 wood;r 0 0 6 30 2 z gold;k 13 -5 13 1 3 3 deep;e 0 -15 32 25 3 25 tea;r 0 -14 32 26 3 y wood;l 15 -14 32 23 -14 32 3.4 deep;e 25 -11 32 1.6 1.6 1.6 gold;l 14.27 -14 36.64 21.87 -14 39.11 3.4 red;e 23.78 -11 39.73 1.6 1.6 1.6 gold;l 12.14 -14 40.82 18.61 -14 45.52 3.4 deep;e 20.23 -11 46.69 1.6 1.6 1.6 gold;l 8.82 -14 44.14 13.52 -14 50.61 3.4 red;e 14.69 -11 52.23 1.6 1.6 1.6 gold;l 4.64 -14 46.27 7.11 -14 53.87 3.4 deep;e 7.73 -11 55.78 1.6 1.6 1.6 gold;l 0 -14 47 0 -14 55 3.4 red;e 0 -11 57 1.6 1.6 1.6 gold;l -4.64 -14 46.27 -7.11 -14 53.87 3.4 deep;e -7.73 -11 55.78 1.6 1.6 1.6 gold;l -8.82 -14 44.14 -13.52 -14 50.61 3.4 red;e -14.69 -11 52.23 1.6 1.6 1.6 gold;l -12.14 -14 40.82 -18.61 -14 45.52 3.4 deep;e -20.23 -11 46.69 1.6 1.6 1.6 gold;l -14.27 -14 36.64 -21.87 -14 39.11 3.4 red;e -23.78 -11 39.73 1.6 1.6 1.6 gold;l -15 -14 32 -23 -14 32 3.4 deep;e -25 -11 32 1.6 1.6 1.6 gold;l -14.27 -14 27.36 -21.87 -14 24.89 3.4 red;e -23.78 -11 24.27 1.6 1.6 1.6 gold;l -12.14 -14 23.18 -18.61 -14 18.48 3.4 deep;e -20.23 -11 17.31 1.6 1.6 1.6 gold;l -8.82 -14 19.86 -13.52 -14 13.39 3.4 red;e -14.69 -11 11.77 1.6 1.6 1.6 gold;l -4.64 -14 17.73 -7.11 -14 10.13 3.4 deep;e -7.73 -11 8.22 1.6 1.6 1.6 gold;l 0 -14 17 0 -14 9 3.4 red;e 0 -11 7 1.6 1.6 1.6 gold;l 4.64 -14 17.73 7.11 -14 10.13 3.4 deep;e 7.73 -11 8.22 1.6 1.6 1.6 gold;l 8.82 -14 19.86 13.52 -14 13.39 3.4 red;e 14.69 -11 11.77 1.6 1.6 1.6 gold;l 12.14 -14 23.18 18.61 -14 18.48 3.4 deep;e 20.23 -11 17.31 1.6 1.6 1.6 gold;l 14.27 -14 27.36 21.87 -14 24.89 3.4 red;e 23.78 -11 24.27 1.6 1.6 1.6 gold;e -18 -8 45 4 4 4 iv","type":["A"],"voxelBounds":{"radius":48,"height":82}},
  {"id":297,"key":258,"style":"echo","recipe":"k 9 4 4 6 9 4 wood;e 0 0 16 14 11 14 red;a 6 -1 37 10 -4 49 2.3 gold;k 10 1 35 4 3 5 apr;e 0 6 28 8 6 5 foam;e 0 1 32 11 9 10 apr;f 0 32 4 stern;v 0 11 15 9 4 8 gold;k 9 6 16 7 7 10 clay;v 0 14 16 8 3 10 sun;k 11 -3 22 5 4 8 red;k 11 3 17 6 4 7 clay;k 15 3 21 6 4 7 sun;k 19 3 25 6 4 7 clay;a 10 -1 20 22 -3 37 2.5 gold;k 18 5 25 2 2 8 gold;k 18 5 33 2 2 1 iv;k 22 5 25 2 2 8 gold;k 22 5 33 2 2 1 iv;k 26 5 25 2 2 8 gold;k 26 5 33 2 2 1 iv;a 9 6 12 25 6 16 3 sun;a 25 6 16 21 -7 43 3 gold;a 8 -4 21 21 -7 43 3 gold;t -21 -7 40 18 4 14 1 gold;r -21 -7 58 14 2 z sun;e -21 -7 58 12 12 1.5 wood;t 21 -7 40 18 4 14 1 gold;r 21 -7 58 14 2 z sun;e 21 -7 58 12 12 1.5 wood","type":["L"],"voxelBounds":{"radius":48,"height":82}},
  {"id":298,"key":232,"style":"swell","recipe":"l -11 -7 44 -15 -19 40 3.2 deep;l -15 -19 40 -15 -23 20 3.2 deep;l -15 -23 20 -13 -18 10 3.2 deep;l -13 -18 10 -12 -8 9 3.2 deep;b -20 0 15 6 10 11 4 sea;b -21 0 23 6 10 2 2 gold;l 11 -7 44 15 -19 40 3.2 deep;l 15 -19 40 15 -23 20 3.2 deep;l 15 -23 20 13 -18 10 3.2 deep;l 13 -18 10 12 -8 9 3.2 deep;b 20 0 15 6 10 11 4 sea;b 21 0 23 6 10 2 2 gold;r 0 -3 51 8 2.3 y deep;b 0 0 23 20 13 22 8 sea;e 0 0 42 20 13 11 sea;e 18 8 33 1.8 1.8 1.8 iv;e 17.95 8 34.2 1.8 1.8 1.8 steel;e 17.8 8 35.38 1.8 1.8 1.8 iv;e 17.55 8 36.56 1.8 1.8 1.8 steel;e 17.2 8 37.72 1.8 1.8 1.8 iv;e 16.76 8 38.85 1.8 1.8 1.8 steel;e 16.22 8 39.94 1.8 1.8 1.8 iv;e 15.59 8 41 1.8 1.8 1.8 steel;e 14.87 8 42.01 1.8 1.8 1.8 iv;e 14.07 8 42.98 1.8 1.8 1.8 steel;e 13.19 8 43.88 1.8 1.8 1.8 iv;e 12.24 8 44.73 1.8 1.8 1.8 steel;e 11.22 8 45.51 1.8 1.8 1.8 iv;e 10.14 8 46.22 1.8 1.8 1.8 steel;e 9 8 46.86 1.8 1.8 1.8 iv;e 7.81 8 47.42 1.8 1.8 1.8 steel;e 6.58 8 47.89 1.8 1.8 1.8 iv;e 5.31 8 48.29 1.8 1.8 1.8 steel;e 4.01 8 48.6 1.8 1.8 1.8 iv;e 2.68 8 48.82 1.8 1.8 1.8 steel;e 1.35 8 48.96 1.8 1.8 1.8 iv;e 0 8 49 1.8 1.8 1.8 steel;e -1.35 8 48.96 1.8 1.8 1.8 iv;e -2.68 8 48.82 1.8 1.8 1.8 steel;e -4.01 8 48.6 1.8 1.8 1.8 iv;e -5.31 8 48.29 1.8 1.8 1.8 steel;e -6.58 8 47.89 1.8 1.8 1.8 iv;e -7.81 8 47.42 1.8 1.8 1.8 steel;e -9 8 46.86 1.8 1.8 1.8 iv;e -10.14 8 46.22 1.8 1.8 1.8 steel;e -11.22 8 45.51 1.8 1.8 1.8 iv;e -12.24 8 44.73 1.8 1.8 1.8 steel;e -13.19 8 43.88 1.8 1.8 1.8 iv;e -14.07 8 42.98 1.8 1.8 1.8 steel;e -14.87 8 42.01 1.8 1.8 1.8 iv;e -15.59 8 41 1.8 1.8 1.8 steel;e -16.22 8 39.94 1.8 1.8 1.8 iv;e -16.76 8 38.85 1.8 1.8 1.8 steel;e -17.2 8 37.72 1.8 1.8 1.8 iv;e -17.55 8 36.56 1.8 1.8 1.8 steel;e -17.8 8 35.38 1.8 1.8 1.8 iv;e -17.95 8 34.2 1.8 1.8 1.8 steel;e -18 8 33 1.8 1.8 1.8 iv;k 18 8 28 1.8 1.8 6 steel;b 0 13 18 16 6 13 5 sky;b 0 18 28 15 2 2 1 deep;e -12 20 28 1 1 1 iv;e -10 20 28 1 1 1 iv;e -8 20 28 1 1 1 iv;e -6 20 28 1 1 1 iv;e -4 20 28 1 1 1 iv;e -2 20 28 1 1 1 iv;e 0 20 28 1 1 1 iv;e 2 20 28 1 1 1 iv;e 4 20 28 1 1 1 iv;e 6 20 28 1 1 1 iv;e 8 20 28 1 1 1 iv;e 10 20 28 1 1 1 iv;e 12 20 28 1 1 1 iv;r 10 21 24 3 1.2 y gold;b 0 13 40 5 1 4 1 tan;b 0 19 16 11 4 8 3 steel;k 10 21 16 1.7 2 5 gold;b 0 20 23 5 3 3 2 gold;f 0 16 4 grin","type":["M"],"voxelBounds":{"radius":48,"height":82}},
  {"id":299,"key":226,"style":"swell","recipe":"e 0 -3 19 17 34 15 sun;e 0 -2 14 16 29 10 sea;e 0 21 19 14 13 12 gold;e 0 28 19 12 9 9 foam;f 0 19 5 wow;l -8 33 17 -16 34 18 1.3 deep;l -16 34 18 -21 29 22 1.3 deep;e -14 -16 21 2.6 5 5 deep;e -15.5 -16 21 2 3.5 3.5 sky;e -17 -15 22 1 1 1 iv;e -16 -3 21 2.6 5 5 deep;e -17.5 -3 21 2 3.5 3.5 sky;e -19 -2 22 1 1 1 iv;e -14 10 21 2.6 5 5 deep;e -15.5 10 21 2 3.5 3.5 sky;e -17 11 22 1 1 1 iv;l 8 33 17 16 34 18 1.3 deep;l 16 34 18 21 29 22 1.3 deep;e 14 -16 21 2.6 5 5 deep;e 15.5 -16 21 2 3.5 3.5 sky;e 17 -15 22 1 1 1 iv;e 16 -3 21 2.6 5 5 deep;e 17.5 -3 21 2 3.5 3.5 sky;e 19 -2 22 1 1 1 iv;e 14 10 21 2.6 5 5 deep;e 15.5 10 21 2 3.5 3.5 sky;e 17 11 22 1 1 1 iv;b 0 -4 35 8 10 6 3 gold;b 0 -4 40 9 11 2 2 moss;l 0 -4 40 0 -4 61 3 slate;l 0 -4 61 0 10 61 3.2 slate;r 0 10 61 5 1.5 y red;e 0 10 61 4.4 2 4.4 sky;l 0 -27 20 0 -36 33 3 sea;k 16 -22 19 8 6 1.5 sea;l 0 -31 19 0 -39 19 2.5 tea;l 0 -39 19 0 -39 27 2.4 gold;l 0 -39 19 6.93 -39 15 2.4 gold;l 0 -39 19 -6.93 -39 15 2.4 gold","type":["W","M"],"voxelBounds":{"radius":48,"height":82}},
  {"id":300,"key":293,"style":"swell","recipe":"e 0 -5 13 16 15 13 sky;a 6 4 24 10 1 36 2.3 gold;k 10 6 22 4 3 5 ice;e 0 11 15 8 6 5 foam;e 0 6 19 11 9 10 ice;f 0 19 4 stern;k 11 9 15 7 7 7 foam;e 0 19 56 17 17 17 glass;e -5 26 67 2 2 2 iv;e 0 19 43 13 12 3 iv;t 0 19 44 16 10 1 0.8 sky;t 0 19 53 8 5 1 0.8 iv;e 10 19 54 1.6 1.6 1.6 iv;e 7.07 26.07 54.85 1.6 1.6 1.6 iv;e 0 29 52.32 1.6 1.6 1.6 iv;e -7.07 26.07 56.47 1.6 1.6 1.6 iv;e -10 19 50.78 1.6 1.6 1.6 iv;e -7.07 11.93 57.9 1.6 1.6 1.6 iv;e 0 9 49.49 1.6 1.6 1.6 iv;e 7.07 11.93 59.02 1.6 1.6 1.6 iv;k 16 7 18 6 6 5 foam;r 0 19 43 13 1.6 z ice;r 0 19 42 14 2 z gold;r 0 19 56 17 1.3 y foam;k 10 17 46 4 4 4 moss;k 10 17 49 3 3 4 moss;k 10 17 52 2 2 4 moss;k 18 0 10 6 6 7 sky","type":["I","L"],"voxelBounds":{"radius":48,"height":82}}
];
function chibaModel(unit,renderer) {
  const data=chibaModels[unit.id-1];
  return data.key<=200 ? SuperMotifModels.model(unit,evolvedModel(unit,2,renderer.spriteFor(unit))) : {...unit,...data};
}
