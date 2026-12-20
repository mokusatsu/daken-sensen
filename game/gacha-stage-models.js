// 補給ガチャ演出用 3D Sprite-Stacking モデル定義（軍用輸送・空挺投下機材）

const GachaStageModels = (() => {
  const OPEN_ANIM_FPS = 8;
  const OPEN_FRAME_MS = 1000 / OPEN_ANIM_FPS;

  const CRATE_PALETTES = {
    r: {
      bodyColor: "moss",
      panelColor: "lime",
      strapColor: "tan",
      cornerColor: "deep",
      latchColor: "ash",
      beaconColor: "iv",
      glowColor: "iv",
      floorRim: "steel",
      floorMid: "ash",
      floorCore: "iv",
    },
    sr: {
      bodyColor: "slate",
      panelColor: "sea",
      strapColor: "foam",
      cornerColor: "steel",
      latchColor: "ice",
      beaconColor: "ice",
      glowColor: "ice",
      floorRim: "sea",
      floorMid: "ice",
      floorCore: "foam",
    },
    ssr: {
      bodyColor: "deep",
      panelColor: "ink",
      strapColor: "gold",
      cornerColor: "gold",
      latchColor: "gold",
      beaconColor: "sun",
      glowColor: "sun",
      floorRim: "sun",
      floorMid: "gold",
      floorCore: "iv",
    },
  };

  function crateSkidBase() {
    return [
      // A-22 CDS 衝撃吸収スキッドボード（底部ランナー＋デッキ）
      "b -12 0 3 3 16 2 0 wood",
      "b 0 0 3 3 16 2 0 wood",
      "b 12 0 3 3 16 2 0 wood",
      "b 0 0 6 17 17 2 0 tan",
      "b 0 0 8 15 15 1 0 ink",
    ];
  }

  function crateRecipe(palette) {
    const { bodyColor, panelColor, strapColor, cornerColor, latchColor, beaconColor } = palette;
    return {
      defaultAngle: 332,
      bounds: { radius: 36, height: 64 },
      recipe: [
        ...crateSkidBase(),

        // コンテナ本体
        `b 0 0 18 14 14 10 2 ${bodyColor}`,
        `b 0 0 19 12 12 8 1 ${panelColor}`,

        // 四隅の補強コーナー＆天面ハッチ
        `b -13 -13 18 1 1 10 0 ${cornerColor}`,
        `b 13 -13 18 1 1 10 0 ${cornerColor}`,
        `b -13 13 18 1 1 10 0 ${cornerColor}`,
        `b 13 13 18 1 1 10 0 ${cornerColor}`,
        `b 0 0 28 9 9 1 1 ${cornerColor}`,

        // クロス巻きウェビング・スリングベルト
        `b 0 0 18 15 1 11 0 ${strapColor}`,
        `b 0 0 18 1 15 11 0 ${strapColor}`,
        `b 0 0 11 15 15 1 0 ${strapColor}`,
        `b 0 0 26 15 15 1 0 ${strapColor}`,

        // 正面・背面のラッチ金具＆ステンシルプレート
        `b 0 14 19 5 1 2 0 ${latchColor}`,
        `b 0 -14 19 5 1 2 0 ${latchColor}`,
        `b 14 0 19 1 5 2 0 ${latchColor}`,
        `b -14 0 19 1 5 2 0 ${latchColor}`,

        // 上部吊り下げシャックル＆発光ビーコン
        `b 0 0 30 4 4 2 0 ${cornerColor}`,
        `r 0 0 35 4 1 x ${latchColor}`,
        `e 0 0 33 4 4 3 ${beaconColor}`,
      ],
    };
  }

  function crateOpenRecipe(palette, frameIndex) {
    const {
      bodyColor,
      panelColor,
      strapColor,
      cornerColor,
      latchColor,
      beaconColor,
      floorRim,
      floorMid,
      floorCore,
    } = palette;
    const base = crateSkidBase();
    if (frameIndex === 0) {
      // Frame 0: ラッチ跳ね外れ・上蓋浮き
      return {
        defaultAngle: 332,
        bounds: { radius: 40, height: 64 },
        recipe: [
          ...base,
          `b 0 0 17 14 14 9 2 ${bodyColor}`,
          `b 0 0 17 12 12 7 1 ${panelColor}`,
          `b -13 -13 17 1 1 9 0 ${cornerColor}`,
          `b 13 -13 17 1 1 9 0 ${cornerColor}`,
          `b -13 13 17 1 1 9 0 ${cornerColor}`,
          `b 13 13 17 1 1 9 0 ${cornerColor}`,
          // 外れたスリング帯＆外側へ弾けたラッチ
          `b 0 0 11 16 16 1 0 ${strapColor}`,
          `b 0 0 24 16 16 1 0 ${strapColor}`,
          `b 0 16 18 5 1.5 2 0 ${latchColor}`,
          `b 0 -16 18 5 1.5 2 0 ${latchColor}`,
          `b 16 0 18 1.5 5 2 0 ${latchColor}`,
          `b -16 0 18 1.5 5 2 0 ${latchColor}`,
          // 浮いた蓋下の隙間シャドウ
          "b 0 0 27 12 12 1 0 ink",
          // わずかに浮いた上蓋＋シャックル
          `b 0 0 30 14 14 2.5 1 ${bodyColor}`,
          `b 0 0 32 9 9 1 1 ${cornerColor}`,
          `b 0 0 34 4 4 2 0 ${cornerColor}`,
          `r 0 0 39 4 1 x ${latchColor}`,
          `e 0 0 37 4 4 3 ${beaconColor}`,
        ],
      };
    }
    if (frameIndex === 1) {
      // Frame 1: 梱包ベルト四方飛散・上蓋上昇・内部空洞露出
      return {
        defaultAngle: 332,
        bounds: { radius: 40, height: 64 },
        recipe: [
          ...base,
          `b 0 0 17 14 14 9 2 ${bodyColor}`,
          `b 0 0 17 12 12 7 1 ${panelColor}`,
          "k 0 0 21 11 11 8 void",
          `b 0 0 12 11 11 0.5 0 ${floorRim}`,
          `b 0 0 12 8 8 0.5 0 ${floorMid}`,
          `b 0 0 12 5 5 0.5 0 ${floorCore}`,
          `b -13 -13 17 1 1 9 0 ${cornerColor}`,
          `b 13 -13 17 1 1 9 0 ${cornerColor}`,
          `b -13 13 17 1 1 9 0 ${cornerColor}`,
          `b 13 13 17 1 1 9 0 ${cornerColor}`,
          // 弾け飛んだバンドと金具
          `b 0 19 14 6 1 1.5 0 ${strapColor}`,
          `b 0 -19 14 6 1 1.5 0 ${strapColor}`,
          `b 19 0 14 1 6 1.5 0 ${strapColor}`,
          `b -19 0 14 1 6 1.5 0 ${strapColor}`,
          // 高く浮き上がった上蓋
          `b 0 0 38 14 14 2 1 ${bodyColor}`,
          `b 0 0 40 9 9 1 1 ${cornerColor}`,
          `b 0 0 42 4 4 2 0 ${cornerColor}`,
          `r 0 0 47 4 1 x ${latchColor}`,
          `e 0 0 45 4 4 3 ${beaconColor}`,
        ],
      };
    }
    if (frameIndex === 2) {
      // Frame 2: 四方壁ヒンジ開き始め・上蓋後方へ跳ね飛び
      return {
        defaultAngle: 332,
        bounds: { radius: 40, height: 64 },
        recipe: [
          ...base,
          `b 0 0 10 13 13 1 0 ${floorRim}`,
          `b 0 0 11 10 10 0.5 0 ${floorMid}`,
          `b 0 0 11 6 6 0.5 0 ${floorCore}`,
          // 45°開き始めた四方の壁
          `b 0 15 14 12 2 4 1 ${bodyColor}`,
          `b 0 18 18 11 2 3 0 ${panelColor}`,
          `b 0 20 19 4 1 2 0 ${latchColor}`,
          `b 0 -15 14 12 2 4 1 ${bodyColor}`,
          `b 0 -18 18 11 2 3 0 ${panelColor}`,
          `b 0 -20 19 4 1 2 0 ${latchColor}`,
          `b 15 0 14 2 12 4 1 ${bodyColor}`,
          `b 18 0 18 2 11 3 0 ${panelColor}`,
          `b 20 0 19 1 4 2 0 ${latchColor}`,
          `b -15 0 14 2 12 4 1 ${bodyColor}`,
          `b -18 0 18 2 11 3 0 ${panelColor}`,
          `b -20 0 19 1 4 2 0 ${latchColor}`,
          // 後方へ吹き飛ぶ上蓋（角型ハッチ）
          `b 0 -12 46 11 8 1.5 1 ${bodyColor}`,
          `b 0 -14 48 11 7 1.5 1 ${bodyColor}`,
          `b 0 -14 50 7 5 1 1 ${cornerColor}`,
          `e 0 -14 52 3 3 2 ${beaconColor}`,
        ],
      };
    }
    if (frameIndex === 3) {
      // Frame 3: 四方壁の展開途中
      return {
        defaultAngle: 332,
        bounds: { radius: 40, height: 64 },
        recipe: [
          ...base,
          `b 0 0 10 13 13 1 0 ${floorRim}`,
          `b 0 0 11 10 10 0.5 0 ${floorMid}`,
          `b 0 0 11 6 6 0.5 0 ${floorCore}`,
          // ほぼ水平まで展開した四方壁
          `b 0 21 11 10 8 2 1 ${bodyColor}`,
          `b 0 21 12 8 6 1 0 ${panelColor}`,
          `b 0 27 11 5 2 2 0 ${latchColor}`,
          `b 0 -21 11 10 8 2 1 ${bodyColor}`,
          `b 0 -21 12 8 6 1 0 ${panelColor}`,
          `b 0 -27 11 5 2 2 0 ${latchColor}`,
          `b 21 0 11 8 10 2 1 ${bodyColor}`,
          `b 21 0 12 6 8 1 0 ${panelColor}`,
          `b 27 0 11 2 5 2 0 ${latchColor}`,
          `b -21 0 11 8 10 2 1 ${bodyColor}`,
          `b -21 0 12 6 8 1 0 ${panelColor}`,
          `b -27 0 11 2 5 2 0 ${latchColor}`,
        ],
      };
    }
    // Frame 4: 四方パネル全開（接地展開台座）
    return {
      defaultAngle: 332,
      bounds: { radius: 40, height: 64 },
      recipe: [
        ...base,
        `b 0 0 10 13 13 1 0 ${floorRim}`,
        `b 0 0 11 10 10 0.5 0 ${floorMid}`,
        `b 0 0 11 6 6 0.5 0 ${floorCore}`,
        // 完全に地面へ開いた四方パネル
        `b 0 23 10 10 8 1.5 1 ${bodyColor}`,
        `b 0 23 11 8 6 1 0 ${panelColor}`,
        `b 0 29 10 5 2 1.5 0 ${latchColor}`,
        `b 0 -23 10 10 8 1.5 1 ${bodyColor}`,
        `b 0 -23 11 8 6 1 0 ${panelColor}`,
        `b 0 -29 10 5 2 1.5 0 ${latchColor}`,
        `b 23 0 10 8 10 1.5 1 ${bodyColor}`,
        `b 23 0 11 6 8 1 0 ${panelColor}`,
        `b 29 0 10 2 5 1.5 0 ${latchColor}`,
        `b -23 0 10 8 10 1.5 1 ${bodyColor}`,
        `b -23 0 11 6 8 1 0 ${panelColor}`,
        `b -29 0 10 2 5 1.5 0 ${latchColor}`,
      ],
    };
  }

  function chuteRecipe({ mainColor, accentColor, shroudColor, swivelColor }) {
    return {
      defaultAngle: 336,
      bounds: { radius: 40, height: 64 },
      recipe: [
        // G-12E フラットサーキュラー傘体（外側ドーム＋内側中空彫り込み）
        `e 0 0 42 29 29 14 ${mainColor}`,
        "k 0 0 36 26 26 11 void",
        "k 0 0 24 31 31 8 void",
        // 頂部アペックスの引き込みディンプル＋補強リング
        "k 0 0 56 8 8 4 void",
        `r 0 0 53 7 2 z ${accentColor}`,
        // スカートのアクセント帯
        `r 0 0 37 28 2 z ${accentColor}`,
        // 放射状ゴア補強リブ
        `l -27 0 37 0 0 53 1 ${accentColor}`,
        `l 27 0 37 0 0 53 1 ${accentColor}`,
        `l 0 -27 37 0 0 53 1 ${accentColor}`,
        `l 0 27 37 0 0 53 1 ${accentColor}`,
        // 8本の収束シュラウドライン（傘縁→合流クレビス）
        `l -26 0 36 -2 0 10 1 ${shroudColor}`,
        `l 26 0 36 2 0 10 1 ${shroudColor}`,
        `l 0 -26 36 0 -2 10 1 ${shroudColor}`,
        `l 0 26 36 0 2 10 1 ${shroudColor}`,
        `l -18 -18 36 -1 -1 10 1 ${shroudColor}`,
        `l 18 -18 36 1 -1 10 1 ${shroudColor}`,
        `l -18 18 36 -1 1 10 1 ${shroudColor}`,
        `l 18 18 36 1 1 10 1 ${shroudColor}`,
        // ライザー合流スイベル金具
        `b 0 0 9 3 3 3 1 ${swivelColor}`,
        `r 0 0 5 3 1 x ${swivelColor}`,
      ],
    };
  }

  function smokeRecipe({ bodyColor, capColor, bandColor, accentBand, ringColor }) {
    return {
      defaultAngle: 332,
      bounds: { radius: 36, height: 64 },
      recipe: [
        // M18 発煙手榴弾 本体円筒
        `e 0 0 19 10 10 15 ${bodyColor}`,
        `b 0 0 19 10 10 12 4 ${bodyColor}`,
        "b 0 0 5 10 10 2 2 deep",
        // 上下クリンプ溝＋識別帯
        `r 0 0 12 10 2 z ${accentBand}`,
        `r 0 0 26 10 2 z ${bandColor}`,
        // 着色トップキャップ（煙色識別・円筒ドーム）
        `e 0 0 32 10 10 5 ${capColor}`,
        `e 0 0 34 8 8 3 ${capColor}`,
        // 排気孔（上面暗部）
        "b -4 0 37 2 2 1 0 ink",
        "b 4 0 37 2 2 1 0 ink",
        // M201A1 信管ネック＋安全レバー（スプーン）
        "b 0 0 40 3 3 4 1 steel",
        "l 0 0 43 9 2 41 2 steel",
        "l 9 2 41 11 3 17 2 ash",
        // プルピン＋指掛けリング
        "l -2 0 40 -7 0 40 1 steel",
        `r -10 0 40 4 1 y ${ringColor}`,
      ],
    };
  }

  const MODELS = {
    transport_c130: {
      name: "C-130H 戦術輸送機",
      defaultAngle: 325,
      flyAngle: 252,
      bounds: { radius: 40, height: 64 },
      recipe: [
        // 主胴体（+y が機首、-y が後部カーゴランプ）
        "b 0 -1 27 7 20 7 4 moss",
        "b 0 2 29 6 16 5 3 lime",
        "b 0 -2 23 6 18 3 2 slate",
        // 機首ノーズコーン＋コックピット風防＋黒レドーム
        "e 0 19 26 6 8 6 moss",
        "e 0 27 25 3 4 3 ink",
        "b 0 17 30 5 4 2 1 deep",
        "b 0 18 30 4 3 1 0 sky",
        // 主脚格納スポンソン（胴体下側面の膨らみ）
        "b -7 -2 22 2 9 3 1 deep",
        "b 7 -2 22 2 9 3 1 deep",
        // 後部跳ね上げ尾部＋貨物ランプ扉
        "l 0 -14 26 0 -29 31 5 slate",
        "b 0 -20 24 4 6 2 1 ink",
        // 高翼配置の主翼（胴体上部に直線テーパー翼）
        "b 0 2 33 38 6 2 1 moss",
        "b -18 1 33 17 5 1 0 lime",
        "b 18 1 33 17 5 1 0 lime",
        "b 0 3 31 35 4 1 0 slate",
        // 外翼パイロン＋補助タンク（-y側やや細）
        "b -31 3 30 2 5 2 1 slate",
        "b 31 3 30 2 5 2 1 slate",
        // 4発ターボプロップ・ナセル（左右2基ずつ）
        "b -13 6 30 2 6 2 1 slate",
        "b 13 6 30 2 6 2 1 slate",
        "b -24 5 30 2 6 2 1 slate",
        "b 24 5 30 2 6 2 1 slate",
        // エンジン先端スピナー＋プロペラ回転円板
        "e -13 13 30 2 2 2 steel",
        "e 13 13 30 2 2 2 steel",
        "e -24 12 30 2 2 2 steel",
        "e 24 12 30 2 2 2 steel",
        "e -13 15 30 1 1 1 ash",
        "e 13 15 30 1 1 1 ash",
        "e -24 14 30 1 1 1 ash",
        "e 24 14 30 1 1 1 ash",
        "r -13 14 30 5 1 y ash",
        "r 13 14 30 5 1 y ash",
        "r -24 13 30 5 1 y ash",
        "r 24 13 30 5 1 y ash",
        // 水平尾翼＋背の高い垂直尾翼
        "b 0 -26 32 14 3 1 1 slate",
        "b 0 -27 32 12 2 1 0 moss",
        "l 0 -21 32 0 -28 49 2 moss",
        "l 0 -24 34 0 -29 48 1 lime",
        "b 0 -28 48 1 2 2 0 red",
      ],
    },

    supply_crate_r: {
      name: "A-22 投下コンテナ（標準）",
      ...crateRecipe(CRATE_PALETTES.r),
    },

    supply_crate_sr: {
      name: "A-22 特製コンテナ（上級）",
      ...crateRecipe(CRATE_PALETTES.sr),
    },

    supply_crate_ssr: {
      name: "A-22 厳封特級コンテナ（特級）",
      ...crateRecipe(CRATE_PALETTES.ssr),
    },

    ...Object.fromEntries(
      ["r", "sr", "ssr"].flatMap(tier =>
        Array.from({ length: 5 }, (_, frameIndex) => [
          `supply_crate_${tier}_open_${frameIndex}`,
          {
            name: `A-22 投下コンテナ開披 #${frameIndex + 1}`,
            ...crateOpenRecipe(CRATE_PALETTES[tier], frameIndex),
          },
        ])
      )
    ),

    cargo_chute_r: {
      name: "G-12E 貨物パラシュート（標準）",
      ...chuteRecipe({
        mainColor: "moss",
        accentColor: "lime",
        shroudColor: "tan",
        swivelColor: "steel",
      }),
    },

    cargo_chute_sr: {
      name: "G-12E 貨物パラシュート（上級）",
      ...chuteRecipe({
        mainColor: "iv",
        accentColor: "sea",
        shroudColor: "foam",
        swivelColor: "steel",
      }),
    },

    cargo_chute_ssr: {
      name: "G-12E 貨物パラシュート（特級）",
      ...chuteRecipe({
        mainColor: "gold",
        accentColor: "red",
        shroudColor: "sun",
        swivelColor: "gold",
      }),
    },

    smoke_flare_r: {
      name: "M18 発煙筒（白煙・標準）",
      ...smokeRecipe({
        bodyColor: "moss",
        capColor: "iv",
        bandColor: "ash",
        accentBand: "deep",
        ringColor: "steel",
      }),
    },

    smoke_flare_sr: {
      name: "M18 発煙筒（碧煙・上級）",
      ...smokeRecipe({
        bodyColor: "slate",
        capColor: "sea",
        bandColor: "foam",
        accentBand: "sea",
        ringColor: "gold",
      }),
    },

    smoke_flare_ssr: {
      name: "M18 発煙筒（金煙・特級）",
      ...smokeRecipe({
        bodyColor: "deep",
        capColor: "sun",
        bandColor: "gold",
        accentBand: "red",
        ringColor: "gold",
      }),
    },
  };

  let engine = null;
  const spriteCache = new Map();
  const crateViewLocked = new Set();

  function getEngine() {
    if (!engine) engine = createCharacterSprites(0.65);
    return engine;
  }

  function ensureSprite(id) {
    const model = MODELS[id];
    if (!model) throw new Error("不明な演出モデルID: " + id);
    if (!spriteCache.has(id)) {
      const recipeText = Array.isArray(model.recipe) ? model.recipe.join(";") : model.recipe;
      spriteCache.set(id, getEngine().sculpt(recipeText, 1, 1, model.bounds));
    }
    return spriteCache.get(id);
  }

  function ensureCrateGroupView(tier) {
    if (crateViewLocked.has(tier)) return;
    crateViewLocked.add(tier);
    const ids = [`supply_crate_${tier}`, ...openFrameIds(tier)];
    const sprites = ids.map(ensureSprite);
    const maxCount = Math.max(...sprites.map(s => s.count));
    const sharedRadii = new Float32Array(maxCount).fill(-1);
    for (const s of sprites) {
      for (let z = 0; z < s.radii.length; z++) {
        if (s.radii[z] >= 0) sharedRadii[z] = Math.max(sharedRadii[z], s.radii[z]);
      }
    }
    const view = getEngine().projection(sharedRadii);
    for (const s of sprites) Object.assign(s, view);
  }

  function getSprite(id) {
    const match = /^supply_crate_(r|sr|ssr)(?:_open_\d)?$/.exec(id);
    if (match) ensureCrateGroupView(match[1]);
    return ensureSprite(id);
  }

  function paint(canvas, id, angle = MODELS[id]?.defaultAngle ?? 332) {
    if (!canvas || !MODELS[id]) return;
    getEngine().drawStack(canvas, getSprite(id), angle);
  }

  function openFrameIds(tier) {
    const key = CRATE_PALETTES[tier] ? tier : "r";
    return [0, 1, 2, 3, 4].map(i => `supply_crate_${key}_open_${i}`);
  }

  function warmOpenFrames(tier) {
    ensureCrateGroupView(CRATE_PALETTES[tier] ? tier : "r");
  }

  return { MODELS, OPEN_ANIM_FPS, OPEN_FRAME_MS, openFrameIds, warmOpenFrames, getSprite, paint };
})();

if (typeof module !== "undefined") module.exports = GachaStageModels;
