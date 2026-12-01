"use strict";

const EvolutionBodies = (() => {
  // 初期の胴を運転席・頭・中心の道具として受け継ぐ。図鑑と戦闘は同じ立体を使う。
  const families = {
    press: [1, 80], crossing: [3, 9, 17], roof: [188], post: [5, 19], freight: [10, 37, 171, 193],
    drive: [11, 24], ridge: [16], claw: [25, 43, 67, 72, 169], clocks: [20, 40],
    kiln: [21, 48], feathers: [23, 157, 181], flue: [28, 46, 57], fan: [29, 56],
    lattice: [98, 100, 197], grill: [33], helmet: [34, 140, 163], mallet: [35], harbor: [45],
    keys: [186], piano: [159], stars: [160], flasks: [174, 176], scope: [178],
    cork: [180], serpent: [187, 200], lantern: [190], spring: [195],
    vane: [103], battery: [109], mirrors: [148], buoy: [44], swing: [74],
    foxtail: [86], snowhare: [124], paperbird: [172], pillow: [192],
  };
  const familyById = new Map(Object.entries(families).flatMap(([name, ids]) => ids.map(id => [id, name])));
  const descriptions = {
    press: ["長いてこを押すと、ばねに載った胴が上下する。", "太い支柱に押し台を通し、頭上の大輪を回して押し下げる。"],
    crossing: ["片側を軸に、長い縞の腕木を斜めに掲げる。", "二本の石脚の間に門が開き、上には大きな横木が渡る。"],
    roof: ["反り返った瓦の長靴が育ち、足首に青い結び紐を巻く。", "四本の瓦脚で屋根を支え、両端の軒を大きく反らせる。"],
    grill: ["二枚の焼き網を本のように開き、赤くなった炭をはさむ。", "分厚いれんがを積んだ炉に大きな網を渡し、上火で串をあぶる。"],
    post: ["胴を載せた台車の口が開き、斜めに突き出た受け台が荷物を受ける。", "張り出した屋根の下に大小の投入口が並ぶ。"],
    freight: ["大きな片輪と長い柄のついた荷車を引き受ける。", "車輪を連ねた台車に荷棚を高く組み、端の巻上げ機で積み込む。"],
    drive: ["低い車体にまたがり、前後の車輪で地面を蹴る。", "太い車輪が並ぶ長い車体に育ち、背中に大きな動力機を積む。"],
    ridge: ["片側に大きく傾いた岩峰と太い石の足が育つ。", "三つの岩峰を背負い、二本の太い岩腕で踏ん張る。"],
    claw: ["低く腰を落とし、体ほどもある片方のはさみを振り上げる。", "高い肩から両方の大ばさみを開き、六本の脚で体を支える。"],
    clocks: ["背の鐘を片腕でつるし、下に振り子を揺らす。", "大きな時計台がそびえ、文字盤の下に長い振り子が揺れる。"],
    kiln: ["炉を横向きに広げ、曲がった煙突と大きな火格子を構える。", "二つの背高い煙突が煙を上げ、中央の炉口が赤く光る。"],
    feathers: ["長い二本脚で立ち、低い位置から横に翼を張る。", "太い翼の付け根を持ち上げ、背よりも高い翼端と長い尾を広げる。"],
    flue: ["大きく曲がった筒が片側から伸び、ラッパの口を上に開く。", "太さの違う三本の管が段になって並び、それぞれの口が大きく開く。"],
    fan: ["片側に持ち手を立て、骨の透ける扇を開く。", "頭上に巨大な半円の扇が開き、幾本もの骨が要から伸びる。"],
    lattice: ["片側から三角に組んだ櫓が高く伸びる。", "両側の太い柱に二段の橋桁を渡し、対角線に太い筋交いを通す。"],
    helmet: ["額を守る横に広い冠と、体を支える胴鎧が育つ。", "張り出した肩に重い袖鎧を下げ、兜の上に二本の大きな角を構える。"],
    mallet: ["太い柄を斜めに握り、重い頭を肩の上に担ぐ。", "両側の大きな道具を肩より高く構え、太い脚で重さを受ける。"],
    harbor: ["低い舟底に座り、大きな錨を片側に斜めに掲げる。", "広い甲板に大きな双錨と高い帆柱を構える。"],
    keys: ["片手に、背丈ほどある歯つきの鍵を掲げる。", "大きな錠前の胴に、鍵束を左右に広げる。"],
    piano: ["長い脚で鍵盤台を支え、二つ折りの楽譜を大きく開ける。", "二段の鍵盤と高い共鳴管を持つ大きな演奏台になる。"],
    stars: ["斜めに大きな望遠筒を掲げ、三脚に身を預ける。", "丸い星見台の天球を二重の輪が取り巻き、天頂に星が輝く。"],
    flasks: ["丸底の反応槽と小さな管を片側に連ねる。", "二つの反応槽が管でつながり、背に高い蒸留塔がそびえる。"],
    scope: ["観察台の横から関節腕を伸ばし、顔より大きな丸いレンズをかざす。", "二つの接眼鏡が大きく分かれ、分厚い観察台の上に並ぶ。"],
    cork: ["箱の横の車輪を回すと、ばねが大きな栓を真上へ押し上げる。", "背の高さまで伸びる大栓を、二本の押し腕で挟み込む。"],
    serpent: ["長い胴を低く伸ばし、後ろへ大きく曲がった尾と前脚が育つ。", "太い胴を大きく起こし、枝角の間に冠を掲げる。"],
    lantern: ["曲がった竿の先に灯籠をつるして歩く。", "二つの吊り灯籠の間に、大きな屋根の常夜灯がともる。"],
    spring: ["湯口が岩場から斜めに伸び、温かい水を小さな湯船に注ぐ。", "岩山の頂から湯気が立ち、二つの湯口が大きな露天風呂へ流れ込む。"],
    vane: ["長い風見の矢が片側に張り出し、三脚の上で向きを変える。", "高い支柱の上で大きな方位板と四方の風見が回る。"],
    battery: ["低い蓄電台に大きな手回し輪を構える。", "二本の電極塔が立ち、頭上で稲妻が折れ曲がる。"],
    mirrors: ["片側に持ち手の長い丸鏡を掲げる。", "背の高い中央鏡から両袖の鏡を開き、三面鏡の胴になる。"],
    buoy: ["大小ふたつの浮き輪を腰でつなぎ、海面をすべる。", "大きな縦の浮き輪に二つの子浮き輪をつなぎ、丸い救命筏になる。"],
    swing: ["枝から桃色の布を垂らし、低いハンモックを揺らす。", "木いちごの屋根の下、二本のつるに大きな揺りかごをつるす。"],
    foxtail: ["小さな鉢から一本の長い穂が横にしなる。", "背より高い二本の茎を広げ、ふわふわの金色の穂を実らせる。"],
    snowhare: ["ふわふわの雪玉に乗り、片耳と桃色のマフラーをなびかせる。", "長い耳を高くそろえ、丸いしっぽと大きな後ろ足で雪原を跳ねる。"],
    paperbird: ["折り目のついた白い羽が大きく横に開く。", "二段の白い翼と長い尾羽を広げ、鳥のように舞い上がる。"],
    pillow: ["まるい二つの枕がちがう向きに折り重なる。", "三段のふかふかの枕から、小さな寝息の雲が立ち上る。"],
  };
  const individualLooks = {
    9: ["しま模様の腕木を斜めに立て、先にまるい合図板をつける。", descriptions.crossing[1]],
    10: ["大きな片輪にかばんを二つ積み、ひとつは内張りが見えるまで口を開く。", descriptions.freight[1]],
    17: ["横に赤い回転腕がつき、切符の先まで腕木を持ち上げる。", descriptions.crossing[1]],
    37: ["灰の塊を積んだ手押し車になり、赤い灰かきを背に差す。", descriptions.freight[1]],
    56: ["両端を巻いた海図を帆のように掲げる。青い航路の先に赤い印がのぞく。", descriptions.fan[1]],
    67: ["片方のさやがはさみのように開き、丸い豆が三つ並ぶ。", descriptions.claw[1]],
    72: ["腰を落とし、片方の大きな爪で背丈ほどあるシャベルを振るう。", descriptions.claw[1]],
    80: ["石臼の口に太い杵を差し、斜めに構えて木の実を挽く。", "大きな挽き石を支柱で挟み、頭上の回し輪で力をかける。"],
    100: ["もとの足場を高く立て、横に長い登りばしごを広げる。", "二本の高い柱に幾段もの足場板を渡し、最上段に見張りの目印を立てる。"],
    176: ["丸底の水槽の上で、広く開いた氷色のじょうごがしずくを集める。", descriptions.flasks[1]],
    187: [descriptions.serpent[0], "太い胴を起こし、枝角を高く掲げる。長くなった口ひげが左右にそよぐ。"],
    197: [descriptions.lattice[0], "太い梁が二段の柱をつなぎ、反り返った大屋根を支える。"],
  };

  function fittedCore(unit, base, pedestal, expression) {
    const [cx, cy, cz, width, height] = pedestal;
    const scale = Math.min(width / (base.halfWidth * 2 + 1), height / base.count, 1.22);
    return placeRecipe(unit.recipe, cx, cy, cz, scale, expression);
  }

  function placeRecipe(recipe, cx, cy, cz, scale = 1, expression) {
    const parts = [];
    for (const command of recipe.split(";")) {
      const [kind, ...tokens] = command.trim().split(/\s+/);
      const color = tokens.pop();
      if (kind === "f") {
        const [x, z, gap] = tokens.map(Number);
        const spacing = scale === 1 && expression === undefined ? gap : Math.max(2,gap*scale);
        parts.push(["f", cx+x*scale, cz+z*scale, spacing, expression ?? color].join(" "));
        continue;
      }
      const op = kind === "a" ? "l" : kind === "k" ? "e" : kind;
      for (const side of kind === "a" || kind === "k" ? [-1,1] : [1]) {
        const args = tokens.map((value,i) => {
          if (op === "r" && i === 5 || op === "t" && i === 6) return value;
          const n = Number(value) * scale;
          if (i === 0 || op === "l" && i === 3) return cx+side*n;
          if (i === 1 || op === "l" && i === 4) return cy+n;
          if (i === 2 || op === "l" && i === 5) return cz+n;
          return n;
        });
        parts.push([op,...args,color].join(" "));
      }
    }
    return parts;
  }

  function build(unit, line, stage, base, retainBody = false) {
    const family = familyById.get(unit.id);
    if (!family) return;
    const final = stage === 2;
    const parts = [];
    const add = (...commands) => parts.push(...commands);
    let mid = [6,1,9,27,30];
    let mature = [0,2,13,35,35];
    let travel = unit.travel;
    const wheel = (x,y,z,r) => add(`l ${x} ${y-3} ${z} ${x} ${y+3} ${z} ${r} deep`,
      `r ${x} ${y+4} ${z} ${r-2} 1.8 y trim`,`e ${x} ${y+5} ${z} 3 2 3 main`);
    const beam = (x1,y1,z1,x2,y2,z2,r,material) => add(["l",x1,y1,z1,x2,y2,z2,r,material].join(" "));
    const feet = () => add("k 14 1 4 7 9 4 deep", "a 10 -1 18 14 0 6 5 main");
    const faceDetails = [];
    let inheritedTools;
    const lamp = (x,y,z,r) => add(`t ${x} ${y} ${z} ${r*1.6} ${r*.82} ${r} .85 trim`,
      `t ${x} ${y} ${z+r*1.6} 4 ${r+3} 3 .85 main`,`r ${x} ${y} ${z+1} ${r*.82} 1.5 z main`);
    switch (family) {
      case "press":
        mid=[6,2,18,28,26]; mature=[0,3,12,32,29];
        if (unit.id === 80 && !final) {
          mid=[10,2,8,28,30];
          add("t -6 0 2 17 11 18 .8 slate","r -6 0 19 15 3 z main","e -6 0 19 11 8 2 deep",
            "l -6 0 18 -21 0 40 4 wood","l -17 0 34 -22 0 42 6 trim");
        } else if (!final) {
          add("b 0 0 4 20 11 4 2 main","r 6 1 10 7 2 z trim","r 6 1 15 7 2 z trim","l 6 1 6 6 1 21 4 steel",
            "l 12 -2 20 -20 -2 36 3.2 deep","e -21 -2 37 5 5 5 trim");
        } else {
          add("b 0 1 5 27 15 5 3 main","b 0 1 11 22 12 2 1 trim","a 21 -3 9 21 -3 43 4 main",
            "b 0 -3 43 25 7 5 2 main","l 0 -3 34 0 -3 48 4 steel","r 0 -3 51 9 3 y trim","k 22 0 12 6 7 3 deep");
        }
        if (unit.id===80 && final) add("t 0 2 9 8 18 18 .75 ash","r 0 2 17 17 2 z main","t 0 -3 34 6 10 10 .85 trim");
        break;
      case "crossing":
        mid=[9,3,4,30,32]; mature=[0,2,10,29,30];
        if (!final) {
          add("b 0 0 5 21 10 5 2 main","b -15 0 13 5 7 9 2 main","e -15 6 16 4 3 4 trim",
            "l -15 0 16 -29 0 43 3.4 main","l -20 0 26 -22 0 31 3.6 iv","l -25 0 36 -27 0 40 3.6 iv");
          if(unit.id===9) add("l -19 0 24 -21 0 29 3.7 deep","l -25 0 36 -27 0 40 3.7 deep",
            "l -26 0 40 -26 3 40 6 sun","b -26 5 40 4 1 1 1 iv");
          if(unit.id===17) add("l -15 4 17 -23 8 29 3.2 red","l -15 4 17 -24 9 12 3.2 red",
            "l -15 4 17 -6 7 14 3.2 red","b -25 -1 40 7 3 6 2 sea","b -25 2 42 4 1 1 0 iv");
        } else {
          feet();
          const crossbeam="b 0 0 44 30 8 5 2 main";
          add("a 23 0 7 23 0 44 5.5 main",crossbeam,"b 0 1 50 25 6 2 1 trim",
            "k 23 6 24 5 3 11 trim","b 0 -4 8 24 6 4 2 main","k 23 0 7 9 10 6 deep","k 23 2 50 5 5 4 main");
          if (retainBody && unit.id===3) inheritedTools={stripe:{recipe:crossbeam.replace("main",line.main),origin:[0,0,44]}};
        }
        break;
      case "post":
        mid=[6,0,12,31,32]; mature=[0,3,14,35,32]; travel=final ? "stride" : "roll";
        if (!final) {
          wheel(-9,3,9,9); wheel(13,1,6,6);
          add("b 0 -1 13 21 9 4 2 main","l -5 5 16 -23 6 25 3 main","b -21 5 26 6 9 2 1 trim",
            "b 9 -5 19 8 7 6 2 main");
        } else {
          feet();
          add("b 0 -3 13 25 11 6 2 main","b 0 -6 27 26 7 13 3 main","b 0 -5 44 30 12 4 2 main",
            "b 0 -5 49 24 10 3 2 trim","k 21 1 31 7 3 6 trim","k 21 4 32 5 1.5 2 deep",
            "k 22 3 14 6 5 5 main","b 0 -3 53 14 2 3 1 main");
        }
        break;
      case "freight":
        mid=[8,-1,12,32,32]; mature=[10,3,15,29,33]; travel="roll";
        if (!final) {
          wheel(6,6,11,10); add("b 3 -1 14 18 9 4 3 main","l -5 -1 14 -26 -2 31 2.5 trim","e -26 -2 31 4 3 3 main",
            "b 16 -5 21 3 9 10 2 trim");
          if(unit.id===10) {
            mid=[9,1,13,31,33];
            add("b -13 -4 24 8 4 11 3 tea","b -13 0 24 6 2 8 2 iv","b -13 2 24 7 1 2 1 trim",
              "b -11 3 12 10 7 3 2 main","r -13 -4 36 5 2 y trim");
          }
          if(unit.id===37) {
            wheel(-13,5,8,7);
            add("b -10 0 15 10 8 5 3 main","v -13 -1 23 6 5 7 ash","v -5 -3 24 5 4 5 slate",
              "l -10 -2 21 -17 -2 38 2.5 wood","v -18 -2 40 6 3 6 trim");
          }
        } else {
          for(const x of [-20,0,20]) wheel(x,6,8,8);
          add("b 0 -1 15 29 10 4 2 main","b -12 -3 26 12 8 8 3 trim","b -10 -4 40 10 7 6 2 main",
            "l -25 -5 15 -25 -5 51 3 main","l -25 -5 51 -6 -5 53 3 trim","l -6 -5 53 -6 -5 45 1.8 deep",
            "b -13 5 27 2 1 7 1 main","b -10 3 40 2 1 5 1 trim");
        }
        break;
      case "drive":
        mid=[4,0,12,29,27]; mature=[8,1,17,31,31]; travel="roll";
        if (!final) {
          wheel(-16,2,9,9); wheel(16,2,8,8);
          add("b 0 -1 12 21 7 3 3 main","l -16 0 10 -7 0 23 3 trim","l -7 0 23 -14 0 26 2.5 main",
            "b 14 -4 16 8 6 3 2 trim");
        } else {
          for(const x of [-22,-3,17]) wheel(x,5,8,x===17?10:8);
          add("b -1 -2 16 28 10 5 3 main","b -11 -4 25 14 8 7 3 main","t -21 -4 28 16 5 4 1 deep",
            "r -21 -4 44 5 2 z trim","t -10 -4 27 10 4 4 1 main","b 14 -4 44 15 9 3 2 trim",
            "l 25 -3 20 25 -3 43 2.5 main","b 2 8 15 29 2 2 1 trim");
        }
        break;
      case "ridge":
        mid=[7,3,6,31,32]; mature=[0,5,14,33,30];
        feet();
        if (!final) add("v -13 -2 17 14 10 17 main","l -15 -2 16 -23 -4 32 6 main","v -23 -4 35 7 5 10 trim");
        else add("k 20 -1 19 11 10 13 main","a 15 -1 32 25 5 17 6 main","v -21 -3 38 11 9 16 main",
          "v 21 -3 37 10 8 15 main","v 0 -8 42 15 10 18 main","v 0 -8 53 7 5 8 trim","k 25 5 15 6 6 7 trim");
        break;
      case "claw":
        mid=[7,0,8,29,30]; mature=[0,0,16,32,31];
        for (const x of final ? [6,15,23] : [6,14]) add(`a ${x-3} -1 13 ${x+4} 2 3 2.8 main`);
        for (const s of final ? [-1,1] : [-1]) {
          const x = s*(final ? 24:19), h=final ? 33:20;
          beam(s*5,-2,final ? 23:13,x,0,h,5,"main");
          add(`e ${x} 0 ${h} 7 7 8 main`);
          beam(x,1,h,x+s*6,1,h+12,4,"main");
          beam(x+s*6,1,h+12,x+s*2,3,h+19,3,"trim");
          beam(x,1,h,x-s*6,3,h+10,3.4,"trim");
        }
        if(final) add("e 0 -3 18 20 11 10 main","k 16 2 16 7 7 5 trim");
        if(!final && unit.id===67) {
          add("l -15 3 19 -24 3 39 4 moss","l -23 2 24 -29 2 41 3 main",
            "e -18 6 24 4 4 4 lime","e -21 6 30 4 4 4 lime","e -24 6 36 4 4 4 lime");
        }
        if(!final && unit.id===72) add("l -14 2 14 -24 2 39 2.8 wood","b -23 2 37 7 3 7 3 steel","v -19 2 31 7 3 6 steel");
        break;
      case "clocks":
        mid=[9,2,5,27,31]; mature=[0,3,6,27,27];
        if (!final) {
          add("b 0 -1 4 21 9 4 2 main","l -17 -2 5 -17 -2 39 3.5 main","l -17 -2 39 -3 -2 40 3 trim",
            "t -5 -2 26 11 7 3 .85 trim","e -5 -2 24 3 3 3 deep","l -18 1 32 -23 2 14 1.8 trim","e -23 2 12 4 3 4 trim");
        } else {
          add("b 0 -3 6 24 12 5 2 main","a 17 -5 10 17 -5 44 4 main","b 0 -5 41 21 8 6 3 main",
            "l 0 -5 37 8 -5 16 2 trim","e 8 -4 16 6 4 6 trim","l -3 -4 47 -3 0 47 12 trim",
            "l -3 1 47 -3 2 47 9 iv","l -3 3 47 -3 3 53 1.5 deep","l -3 3 47 2 3 44 1.5 deep",
            "b -3 -4 58 13 6 2 1 main","k 17 -5 46 4 6 4 trim");
        }
        break;
      case "kiln":
        mid=[8,3,6,28,30]; mature=[0,4,8,33,30]; feet();
        if (!final) add("b -8 -2 15 13 8 9 4 main","t -16 -3 19 17 5 5 1 main","l -16 -3 36 -24 -3 36 4.5 main",
          "r -17 -3 29 5 1.6 z trim","b -12 6 15 7 2 5 1 deep","b -12 8 15 5 1 2 1 red");
        else {
          add("b 0 -5 18 24 12 11 4 main","b 0 -4 32 23 9 4 2 trim","k 21 3 19 7 4 9 main");
          for(const [x,h] of [[-18,47],[17,41]]) add(`t ${x} -6 23 ${h-23} 7 5 1 main`,`r ${x} -6 ${h} 6 2 z trim`,
            `e ${x+1} -6 ${h+5} 5 5 4 ash`,`e ${x-2} -7 ${h+10} 4 4 4 iv`);
        }
        break;
      case "feathers":
        mid=[3,2,15,26,27]; mature=[0,3,13,33,34]; travel=final ? "glide" : "stride";
        if(!final) add("a 5 0 20 9 3 4 2.5 main","k 9 5 3 4 6 2 trim","a 3 -2 21 23 -4 18 4 main",
          "a 23 -4 18 27 -6 24 2.5 trim","k 17 -3 18 9 4 4 main");
        else {
          add("e 0 -3 23 14 10 13 main","a 4 -2 22 24 -6 37 6 main","a 24 -6 37 28 -7 49 4 trim",
            "a 1 -4 20 8 -20 7 4 main","a 8 -20 7 13 -23 4 3 trim","k 6 4 11 4 4 4 trim");
          for(const [x,h] of [[28,45],[24,39],[19,32]]) {
            if(unit.id===157) add(`k ${x-2} -5 ${h-3} 7 4 8 main`,`a ${x-4} -3 ${h-9} ${x+2} -4 ${h+3} 2 trim`);
            else add(`v ${x} -5 ${h} 5 4 10 main`,`v -${x} -5 ${h} 5 4 10 main`,`a ${x-2} -2 ${h-4} ${x+1} -3 ${h+4} 1.5 trim`);
          }
        }
        if(unit.id===157 && !final) {
          mid=[2,2,14,32,33];
          add("a 3 -2 23 16 -4 30 3 main","a 16 -4 30 27 -4 26 3 main","k 11 -4 23 8 4 7 main",
            "k 21 -4 24 8 4 5 main","a 3 1 23 16 -1 30 1.8 trim","a 16 -1 30 26 -1 26 1.6 trim");
        }
        break;
      case "flue":
        mid=[9,4,5,30,30]; mature=[1,5,8,32,30];
        if(!final) add("b 1 -2 6 20 10 5 3 main","l 1 -2 10 -12 -2 10 5 main","l -12 -2 10 -22 -2 22 5 main",
          "t -22 -2 20 12 5 9 .9 main","r -22 -2 32 9 2 z trim","e -22 -2 32 6 5 1 deep");
        else {
          feet(); add("b 0 -5 12 24 9 7 3 main","b 0 -6 28 24 4 3 1 trim");
          for(const [x,h,r] of [[-21,38,6],[0,52,7],[20,44,6]])
            add(`l ${x} -6 14 ${x} -6 ${h-7} ${r} main`,`t ${x} -6 ${h-8} 8 ${r} ${r+3} 1 main`,
              `r ${x} -6 ${h} ${r+2} 2 z trim`,`e ${x} -6 ${h+1} ${r} ${r} 1 deep`);
        }
        break;
      case "fan":
        mid=[9,2,5,28,32]; mature=[0,3,8,32,31]; feet();
        if(!final && unit.id===56) {
          mid=[9,2,5,28,32];
          add("l -18 -1 6 -18 -1 38 3 wood","b -14 -1 32 12 2 9 1 iv","l -27 -1 22 -27 -1 41 3 tea",
            "l -2 -1 22 -2 -1 41 3 tea","l -22 2 28 -14 2 34 1.5 sea","l -13 2 32 -9 2 28 1.4 red","l -13 2 28 -9 2 32 1.4 red");
        } else if(!final) {
          add("l 0 0 10 -11 0 18 3 main");
          for(const [x,h] of [[-27,25],[-23,33],[-14,39],[-6,36]]) {
            beam(-10,-2,16,x,-3,h,3.5,"main"); add(`v ${x} -3 ${h} 5 3 7 trim`);
          }
        } else {
          add("l 0 -5 13 0 -5 30 5 main");
          for(const [x,h] of [[-28,38],[-21,46],[-10,52],[0,55],[10,52],[21,46],[28,38]]) {
            beam(0,-5,23,x,-6,h,4.5,"main"); add(`v ${x} -6 ${h} 6 4 7 main`);
            beam(x*.30,-2,32,x,-2,h,1.6,"trim");
          }
        }
        break;
      case "lattice":
        mid=[8,4,5,30,32]; mature=[3,5,5,33,32];
        if (!final) add("b 0 -2 4 22 9 4 2 main","l -22 -3 6 -22 -3 44 3 main","l -22 -3 44 0 -3 7 3 trim",
          "b -17 -3 25 6 3 2 1 main","b -21 -3 43 7 5 2 1 main");
        else {
          add("b 0 -3 6 27 10 4 2 main","a 24 -4 8 20 -4 54 4 main","a 22 -4 13 3 -4 33 2.5 trim",
            "a 20 -4 50 3 -4 33 2.5 trim","b 0 -4 33 24 5 3 1 main","b 0 -4 54 28 7 4 2 main",
            "k 23 -4 7 7 8 5 deep","k 18 -4 57 4 4 4 trim");
        }
        if(unit.id===100) {
          if(!final) {
            mid=[6,3,6,37,52];
            add("l -28 0 5 -18 0 45 2.5 wood","l -19 0 5 -9 0 45 2.5 wood","b -8 -2 44 10 6 3 1 main");
            for(let n=0;n<5;n++) beam(-27+n*2,0,10+n*7,-17+n*2,0,10+n*7,1.7,"trim");
          } else add("b 0 -4 21 24 7 3 1 wood","b 0 -4 42 25 8 3 1 wood","a 21 1 54 26 3 59 2.5 trim",
            "l -23 2 29 -16 2 44 2 trim","l 9 -5 52 9 -5 60 2.2 deep","b 14 -5 59 6 2 3 1 sun");
        }
        if(final && unit.id===197) add("t 0 -5 48 10 27 7 .62 clay","b 0 -5 50 28 9 2 2 wood",
          "a 23 -5 50 30 -5 55 3 clay","b 0 -5 58 14 4 2 1 wood");
        break;
      case "grill":
        mid=[9,4,6,24,26]; mature=[4,5,8,27,26];
        if(!final) {
          add("a 13 1 12 16 2 3 3 slate","b 0 0 14 20 10 4 2 main","b 0 0 18 17 8 2 1 deep",
            "k 12 3 19 4 3 2 red","b -11 -6 30 10 2 10 1 main","b -11 -6 30 7 3 7 1 void");
          for(const x of [-15,-11,-7]) beam(x,-6,21,x,-6,39,1.3,"trim");
          for(const h of [25,30,35]) beam(-20,-6,h,-2,-6,h,1.2,"trim");
        } else {
          add("b 0 -1 9 26 13 8 3 clay","b 0 2 12 19 12 5 2 deep","b 0 4 11 15 10 2 1 red","b 0 -2 21 28 14 3 2 main",
            "t -21 -8 23 22 6 5 1 slate","r -21 -8 45 6 2 z trim","e -21 -8 52 5 5 4 ash","l -12 -7 23 -12 -7 39 3 main",
            "l 19 -7 23 19 -7 39 3 main","l -15 -7 39 23 -7 39 2.5 trim","k 14 -7 39 4 4 4 wood","e 4 -7 39 4 4 4 moss");
          for(const x of [-20,-14,-8,-2,4,10,16,22]) beam(x,-11,24,x,9,24,1.3,"trim");
        }
        break;
      case "roof":
        mid=[11,2,13,30,29]; mature=[1,5,9,30,30];
        if(!final) add("b 0 0 7 19 10 6 4 clay","b -12 0 11 14 10 5 4 main","l -22 0 10 -27 0 18 4.5 main",
          "b 10 -1 17 10 9 8 3 steel","r 10 -1 23 10 2 z sky","b -2 0 10 6 11 2 1 trim");
        else add("k 20 7 7 7 7 6 clay","k 20 -8 7 7 7 6 clay","a 19 -4 10 16 -4 40 4.5 wood",
          "b 0 -4 36 26 11 5 2 wood","t 0 -4 39 12 29 10 .65 slate","a 20 -4 40 30 -4 47 3.5 sky",
          "b 0 -4 51 14 5 3 2 sky","k 13 -4 54 4 4 4 steel");
        break;
      case "helmet":
        mid=[1,3,15,28,28]; mature=[0,4,20,32,29]; feet();
        if(!final) add("b 0 -1 15 14 7 6 3 main","b 0 -1 38 20 8 3 2 main","b 0 -1 42 13 7 3 2 trim",
          "l -17 0 38 -27 0 46 3 main","v -27 0 47 4 3 7 trim");
        else add("e 0 -1 24 21 12 16 main","k 20 1 28 10 9 8 main","k 22 3 20 7 8 6 trim",
          "b 0 0 47 22 10 4 2 main","a 12 -1 48 24 -1 55 4 trim","a 24 -1 55 26 0 59 2.5 trim","v 0 4 52 5 3 6 trim");
        break;
      case "mallet":
        mid=[8,1,8,28,30]; mature=[0,2,17,32,32]; feet();
        if(!final) add("l 7 3 13 -18 2 33 3 wood","b -18 2 34 9 7 6 3 main","e -22 2 37 6 5 5 trim");
        else {
          add("e 0 -2 21 18 10 12 main","a 9 0 25 22 3 30 5 main");
          for(const s of [-1,1]) {
            beam(s*23,2,21,s*20,0,55,2.6,"wood");
            for(const [h,c] of [[36,"main"],[44,"trim"],[52,"iv"]]) add(`e ${s*20} 0 ${h} 6 5 5 ${c}`);
          }
        }
        break;
      case "harbor":
        mid=[8,1,9,29,29]; mature=[2,2,12,32,31]; travel="slide";
        add(`e 0 -1 8 ${final?29:21} ${final?14:10} 8 main`,`b 0 -1 12 ${final?26:19} 8 2 1 trim`);
        for(const s of final?[-1,1]:[-1]) {
          const x=s*(final?24:20),h=final?33:25;
          beam(x,2,h+9,x-s*4,2,h-8,2.8,"trim");
          beam(x-s*10,2,h-3,x-s*4,2,h-8,2.5,"trim"); beam(x+s*3,2,h-3,x-s*4,2,h-8,2.5,"trim");
          add(`r ${x} 2 ${h+10} 4 1.5 y main`);
        }
        if(final) add("l -8 -7 11 -8 -7 54 3 main","b 0 -7 50 10 2 5 1 trim","v -6 -6 37 9 3 10 iv");
        break;
      case "keys":
        mid=[8,2,6,30,33]; mature=[0,3,15,33,35]; feet();
        for(const s of final?[-1,1]:[-1]) {
          const x=s*(final?25:20),h=final?47:37;
          add(`r ${x} -1 ${h} 7 2.8 y trim`);
          beam(x,-1,h-6,x-s*5,0,12,2.6,"trim");
          beam(x-s*4,0,15,x-s*11,0,15,2.2,"trim");
          beam(x-s*4,0,21,x-s*9,0,21,2.2,"trim");
        }
        if(final) add("b 0 -3 21 18 10 12 4 main","r 0 -4 39 13 3 y trim","b 0 3 14 9 3 3 1 trim");
        break;
      case "piano":
        mid=[6,-2,10,32,27]; mature=[5,-2,18,31,32];
        add("a 14 4 12 17 6 3 3 deep","k 17 6 3 4 4 3 trim");
        const keyboard=(x,y,z,w) => {
          add(`b ${x} ${y} ${z} ${w} 6 3 2 main`,`b ${x} ${y+3} ${z+2} ${w-2} 4 1.5 1 iv`);
          for(let k=x-w+5;k<x+w-2;k+=5) add(`b ${k} ${y+1} ${z+4} 1 3 1 0 deep`);
        };
        keyboard(0,6,final?17:13,final?27:21);
        if(!final) add("l -13 -5 15 -13 -5 37 2.5 trim","b -16 -4 32 7 2 8 1 iv","b -2 -5 34 7 2 9 1 iv",
          "b -16 -1 34 4 1 1 0 deep","b -16 -1 30 3 1 1 0 deep","b -2 -2 36 4 1 1 0 deep","e -3 -2 31 2 1 2 deep");
        else {
          keyboard(-1,2,24,23);
          for(const [x,h] of [[-22,44],[-14,53],[-6,58],[4,50],[13,42]]) add(`l ${x} -9 18 ${x} -9 ${h} 3.5 trim`,`r ${x} -9 ${h} 3.5 1.2 z iv`);
        }
        break;
      case "stars":
        mid=[9,2,5,26,31]; mature=[0,5,6,31,29];
        if(!final) add("a 6 -3 20 15 1 3 2.5 main","l 0 -2 22 -4 -2 30 4 main",
          "l 3 -2 24 -22 -2 43 5 main","l -15 -2 38 -21 -2 43 7 trim","e -24 -2 45 4 5 4 sky");
        else add("b 0 -3 6 25 12 5 3 main","e 0 -5 18 24 13 11 main","l 0 -5 21 0 -5 37 4 trim",
          "e 0 -6 39 10 8 10 sky","r 0 -6 39 18 2.8 y trim","r 0 -6 39 19 2.8 z main",
          "a 20 -6 21 20 -6 40 2.5 trim","v 0 -5 56 5 3 6 trim","v 0 -5 56 7 2 3 trim");
        break;
      case "flasks":
        mid=[9,3,7,27,31]; mature=[0,4,8,30,32]; feet();
        for(const s of final?[-1,1]:[-1]) {
          const x=s*(final?21:17),h=final?24:19;
          add(`e ${x} -2 ${h} 10 9 12 main`,`e ${x} -1 ${h-3} 9 9 7 trim`,
            `t ${x} -2 ${h+5} 12 6 4 1 main`,`r ${x} -2 ${h+17} 5 1.8 z trim`);
        }
        if(final) add("b 0 -6 10 24 7 4 2 main","a 21 -3 39 4 -7 45 2.5 trim",
          "t 0 -7 26 24 6 5 1 main","r 0 -7 50 6 2 z trim","e 0 -7 57 5 5 4 foam");
        else add("l -16 -3 34 -8 -4 39 2.5 trim","l -8 -4 39 6 -4 27 2.5 trim");
        if(unit.id===176 && !final) {
          mid=[9,2,8,32,33];
          add("l -15 -3 34 -21 -3 42 2.8 sky","t -21 -3 40 7 3 9 .9 ice","r -21 -3 47 9 2 z trim",
            "r -16 -3 26 8 1.8 z sky");
        }
        if(unit.id===174 && final) add("t 0 -7 42 11 9 6 1 trim","e 0 -7 54 6 6 5 ice","r 0 -7 45 9 2 z main");
        break;
      case "scope":
        mid=[10,2,7,26,27]; mature=[0,3,5,30,26];
        if (!final) {
          add("b 0 1 5 22 11 4 3 main","b 4 1 13 16 9 2 1 trim","b -10 3 15 6 6 1 1 iv",
            "l 10 -4 7 0 -4 26 3 deep","l 0 -4 26 -12 -3 33 3 trim","e -14 -3 34 12 3 12 sky",
            "r -14 -3 34 12 3 y main","l -21 0 35 -16 0 41 2 iv","r -1 -3 24 4 1.8 y main");
        } else {
          add("b 0 1 5 26 13 5 3 main","b 2 0 18 20 9 2 1 trim");
          for(const s of [-1,1]) {
            const x=s*19;
            beam(x,1,8,x,-4,37,5,"main"); beam(x,-4,37,x-s*8,-4,46,4,"main");
            beam(x-s*14,2,38,x+s*4,-3,52,4.8,"deep");
            add(`e ${x+s*4} -3 52 6 5 5 trim`,`e ${x-s*14} 3 37 4 3 4 sky`);
          }
          add("r 0 -5 31 10 3 y main","b 0 -6 12 20 6 3 2 main","e 0 3 20 6 5 3 sky",
            "k 23 -3 53 7 6 5 deep","k 24 0 55 5 3 3 sky","a 20 -3 42 23 -3 51 3.5 trim");
        }
        break;
      case "cork":
        mid=null; mature=[0,5,5,31,29];
        add(`b 0 -1 5 ${final?26:21} 11 5 2 main`);
        if(!final) add("b 0 0 13 14 9 8 3 plum","b 0 0 21 13 8 2 1 main","l 1 -1 23 -5 -1 27 2.7 steel","l -5 -1 27 5 -1 31 2.7 steel",
          "l 5 -1 31 -4 -1 35 2.7 steel","t 0 -1 35 12 6 10 .9 tea","t 0 -1 44 4 9 10 .9 tan",
          "l -9 0 13 -22 1 19 2.5 steel","r -22 1 21 7 2.5 y red","e -22 2 21 3 3 3 gold","f 0 14 4 stern");
        else add("a 23 -2 8 23 -2 41 4 main","a 23 -2 41 14 -2 48 4 trim","l 0 -5 21 0 -5 43 5 steel",
          "r 0 -5 30 9 3 z trim","r 0 -5 37 9 3 z trim","t 0 -5 41 15 9 14 .9 tea","t 0 -5 53 4 13 14 .9 tan");
        break;
      case "serpent":
        mid=[13,4,11,26,27]; mature=[2,4,29,30,25];
        if(!final) add("l 10 -1 14 -4 -2 12 7 main","l -4 -2 12 -15 -3 18 6 main","l -15 -3 18 -22 0 13 4 main",
          "l -22 0 13 -26 1 21 2.8 trim","a 5 0 13 10 5 4 3 main","k 10 6 3 4 5 3 trim","v -9 -4 20 4 3 5 trim");
        else add("e -5 -3 14 16 11 11 main","l -13 -3 13 -24 1 16 6 main","l -24 1 16 -28 0 27 4 main",
          "v -28 0 31 4 3 6 trim","l -1 -3 18 4 -1 37 9 main","a 5 2 19 15 6 5 5 main","k 15 7 4 6 6 4 trim",
          "a 7 -2 46 18 -5 54 3.5 trim","a 18 -5 54 20 -4 59 2.5 trim","a 15 -4 52 12 -3 58 2 trim","v 0 0 54 4 3 7 trim");
        if(unit.id===187 && final) {
          add("e 4 5 44 9 7 8 main","b 5 10 43 7 6 4 3 iv","l 1 12 42 -12 9 47 2.2 trim",
            "l 9 12 42 21 9 46 2.2 trim","r -20 -1 23 8 3 y main","e 1 8 27 5 3 5 trim","e -2 6 20 5 3 4 trim");
          faceDetails.push("f 4 46 4 fierce");
        }
        break;
      case "lantern":
        mid=[9,4,5,27,29]; mature=[0,5,9,33,33]; feet();
        if(!final) {add("l 6 -2 12 -6 -2 42 3 main","l -6 -2 42 -22 -2 39 3 main","l -22 -2 39 -22 -2 31 2 trim"); lamp(-22,-2,16,7);}
        else {
          add("b 0 -4 15 21 9 5 2 main","a 18 -5 16 15 -5 45 3.5 main","t 0 -4 43 10 23 5 .72 main",
            "e 0 -4 55 4 4 4 trim","a 10 -5 40 24 -4 37 3 main");
          lamp(23,-4,20,6); lamp(-23,-4,20,6);
        }
        break;
      case "spring":
        mid=[9,4,7,28,28]; mature=[0,6,9,30,30];
        add(`e 0 0 8 ${final?27:21} ${final?15:11} 8 main`,`e 0 2 12 ${final?23:17} 9 3 sky`);
        if(!final) {
          mid=[9,3,9,29,31];
          add("v -16 -4 23 12 9 18 main","l -16 -5 34 -25 0 38 4.5 trim","l -25 1 36 -25 3 19 4 ice",
            "e -23 2 16 7 5 4 foam","e -16 -4 43 6 5 6 foam","e -12 -4 50 4 4 4 iv");
        }
        else add("v 0 -8 29 18 11 23 main","v -18 -5 25 12 10 18 main","v 18 -5 25 12 10 17 main",
          "a 17 -4 31 22 1 29 4 trim","a 22 1 28 22 4 16 2.5 ice",
          "e 0 -8 51 7 6 4 foam","e 4 -8 56 5 5 4 iv","e -4 -8 59 4 4 3 foam");
        break;
      case "vane":
        mid=[8,2,10,27,28]; mature=[2,2,16,30,31]; feet();
        if(!final) add("l -10 -2 9 -10 -2 35 3 main","l -24 -2 33 5 -2 33 2.8 trim",
          "v -24 -2 33 7 3 5 main","b 4 -2 36 5 2 5 1 trim","e -10 -2 39 4 3 4 trim");
        else add("b 0 -4 21 19 8 4 2 main","l 0 -5 18 0 -5 51 4 main","r 0 -5 41 18 2.5 z trim",
          "l -26 -5 43 26 -5 43 2.5 main","l 0 -22 43 0 12 43 2.5 main","v -27 -5 43 6 3 6 trim",
          "v 27 -5 43 6 3 6 trim","v 0 -22 43 4 6 5 trim","v 0 -5 54 4 4 7 trim");
        break;
      case "battery":
        mid=[7,1,8,30,31]; mature=[0,5,10,34,32]; feet();
        if(!final) add("b 0 -2 9 20 10 5 2 main","r -17 1 24 12 3 y trim","l -17 1 24 -17 1 36 2 main",
          "l -27 1 21 -7 1 26 2 main","l -17 -3 24 -17 5 24 3 deep");
        else {
          add("b 0 -4 14 24 11 7 3 main","a 20 -4 16 20 -4 44 4 main","k 20 -4 46 7 7 7 trim",
            "l -17 -4 49 -4 -4 55 2.4 trim","l -4 -4 55 -6 -4 49 2.4 trim","l -6 -4 49 16 -4 53 2.4 trim");
          for(const h of [24,31,38]) for(const x of [-20,20]) add(`r ${x} -4 ${h} 6 1.7 z trim`);
        }
        break;
      case "mirrors":
        mid=[8,2,5,30,33]; mature=[0,4,6,31,32]; feet();
        if(!final) add("l -10 0 10 -18 0 30 2.8 trim","e -20 0 33 9 3 11 main","e -20 2 33 7 2 9 ice","r -20 1 33 8 1.5 y trim");
        else {
          for(const [x,h,rx,rz] of [[-22,26,9,15],[0,35,14,20],[22,26,9,15]]) {
            add(`b ${x} -5 ${h} ${rx} 4 ${rz} 4 main`,`b ${x} -2 ${h} ${rx-2} 2 ${rz-2} 3 ice`);
            beam(x-rx+4,1,h-2,x+rx-4,1,h+rz-5,1.3,"iv");
          }
          add("b 0 -3 11 26 7 3 2 trim","v 0 -5 56 5 3 5 trim");
        }
        break;
      case "buoy":
        mid=[7,2,9,25,23]; mature=[0,5,9,27,24]; travel="slide";
        if(!final) add("r 5 -1 8 14 5 z main","r -15 2 10 9 3.5 y trim","l -13 0 9 8 0 8 2 foam",
          "e -23 1 10 3 3 3 iv","e -15 1 18 3 3 3 iv");
        else add("r 0 -5 34 17 5 y main","r -20 1 14 9 3.5 y trim","r 20 1 14 9 3.5 y trim",
          "r 0 0 9 21 4 z main","e 0 -4 50 5 5 4 iv","k 16 -5 34 4 5 5 iv","r 0 -5 34 11 1.6 y trim");
        break;
      case "swing":
        mid=[7,2,7,22,24]; mature=[0,3,11,24,26]; travel="slide";
        if(!final) add("l 15 -2 3 15 -3 37 3 wood","l 15 -3 37 -16 -3 34 3 moss","l -16 -3 32 -21 1 14 1.8 moss",
          "l 11 -2 35 8 2 12 1.8 moss","l -21 1 14 -9 2 8 4 main","l -9 2 8 8 2 12 4 main","e -17 -2 36 6 3 4 moss");
        else add("a 23 -2 3 23 -3 42 3.5 wood","b 0 -3 43 25 6 3 3 wood","k 15 -3 48 13 7 5 moss",
          "k 20 1 43 4 3 4 berry","e -9 1 44 4 3 4 red","a 16 -2 42 16 1 18 1.8 moss",
          "e 0 1 13 20 9 7 main","e 0 2 16 17 7 4 trim","k 18 2 18 5 5 4 main");
        break;
      case "foxtail":
        mid=[7,2,5,24,23]; mature=[0,2,7,29,27];
        if(!final) add("t 2 -2 2 12 7 12 .8 tea","l 3 -3 12 -10 -2 31 2 moss","l -10 -2 31 -22 -3 36 2 moss",
          "l -15 -3 33 -24 -3 38 5 trim");
        else add("t 0 -3 2 17 11 18 .8 tea","a 3 -5 16 12 -5 38 2.8 moss","a 12 -5 38 24 -4 46 2.5 moss",
          "a 16 -4 39 25 -4 48 6 gold","k 14 -3 24 8 4 4 moss","e 0 -3 47 5 5 7 trim","l 0 -5 19 0 -4 45 2.5 moss");
        break;
      case "snowhare":
        mid=null; mature=[1,4,11,27,27]; travel="hop";
        if(!final) add("e -1 -1 13 15 13 13 ice","e -2 0 15 14 13 11 foam","e -2 1 20 12 10 6 iv",
          "e 4 0 28 8 7 8 foam","e 5 2 34 9 7 8 iv","l 2 -1 38 -10 -2 43 3.8 iv",
          "l -10 -2 43 -15 -2 39 3.8 iv","l 8 -1 39 10 -2 46 3.5 iv","l 9 0 40 10 0 45 1.5 pink",
          "r 4 0 28 7 2 z pink","l -2 -2 29 -15 -4 33 2.8 pink","e -17 -4 34 5 3 3 pink",
          "k 7 5 24 4 4 3 foam","f 5 34 3 wink");
        else add("e -2 -1 20 16 12 17 foam","k 13 3 6 9 9 6 foam","e -17 -7 17 7 7 7 iv",
          "a 5 -3 29 11 -4 48 4.7 foam","a 11 -4 48 14 -3 54 4 foam","a 6 0 35 12 -1 49 2.2 pink",
          "k 8 8 18 5 4 5 foam");
        break;
      case "paperbird":
        mid=[5,3,9,26,23]; mature=[0,3,15,30,25]; travel="glide";
        if(!final) add("a 2 -1 19 22 -4 24 3.5 iv","v -18 -3 23 12 4 5 foam","v 18 -3 23 10 3 4 ice",
          "l 0 -5 14 -8 -12 9 3 iv","v -9 -13 8 8 4 4 sky");
        else add("e 0 -2 23 11 9 9 foam","a 3 -3 24 20 -5 38 4 iv","a 20 -5 38 27 -5 48 3 iv",
          "k 16 -5 31 9 4 10 foam","v -25 -5 41 6 3 11 iv","v 25 -5 41 6 3 11 iv",
          "a 13 -1 26 24 -2 39 1.7 sky","a 2 -5 19 10 -17 7 4 iv","k 11 -18 7 5 4 6 sky");
        if(!final) add("v -24 -4 27 7 4 8 ice","a 3 -4 16 12 -12 12 3 sky","v 9 -12 12 7 3 4 sky");
        break;
      case "pillow":
        mid=[5,3,10,27,25]; mature=[0,4,16,29,25];
        if(!final) add("b -4 0 7 18 11 6 5 sky","b -7 -2 14 15 9 5 5 iv","e -20 0 8 5 5 5 sky",
          "e 12 -3 13 5 5 5 iv","b -9 8 8 7 2 1 1 ice");
        else add("b 0 0 8 25 15 8 7 sky","b -3 -2 20 21 12 7 6 iv","b 2 -4 32 17 10 6 6 sky",
          "k 22 0 9 5 6 5 sky","k 17 -2 20 5 5 4 iv","e -12 -5 42 6 5 4 foam",
          "e -15 -6 49 4 4 4 foam","e -19 -5 56 3 3 3 iv");
        break;
      default: throw new Error("未登録の進化体型 " + family);
    }
    const structure = parts.map(part => part.replace(/\b(main|trim)\b/g, color => line[color]));
    const expression = line.path === "stout" ? (final ? "fierce" : "stern") : (final ? "grin" : "wink");
    const pedestal = final ? mature : mid;
    const core = pedestal ? fittedCore(unit, base, pedestal, expression) : [];
    let inheritedBody;
    if (retainBody) {
      inheritedBody={recipe:core.join(";"), origin:pedestal.slice(0,3)};
      // 耳はウサギの体に残る。紙鳥の翼や竜の角のように転用する部位は別に組む。
      if (family==="snowhare") inheritedBody={recipe:[...structure,...core].join(";"), origin:[0,0,0]};
    }
    return {...unit, name: line.names[stage-1], recipe: [...structure,...core,...faceDetails].join(";"), travel, inheritedBody, inheritedTools};
  }

  return {build, fittedCore, placeRecipe, looks: id => individualLooks[id] ?? descriptions[familyById.get(id)]};
})();
