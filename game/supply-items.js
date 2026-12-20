"use strict";
const Supplies = (()=>{
  const RARITY_ORDER = ["ssr", "sr", "r"];
  const RARITY_META = {
    ssr: {label: "特級", tint: "#f4c95d", rate: 5},
    sr: {label: "上級", tint: "#9ee3c7", rate: 30},
    r: {label: "標準", tint: "#a4acaf", rate: 65},
  };

  const ITEMS = [
    // 特級 (5% = レンジャー徽章 1.0% + 特務勲章 4.0%)
    {
      id: "ranger_badge",
      name: "レンジャー徽章",
      rarity: "ssr",
      rarityLabel: "特級",
      category: "growth",
      categoryLabel: "育成・即時",
      weight: 1,
      shortEffect: "手持ちの最大Lvまで引き上げ",
      detailEffect: "選択した仲間のLvを、手持ち全体の最大Lvまで引き上げる。",
    },
    {
      id: "elite_medal",
      name: "特務勲章",
      rarity: "ssr",
      rarityLabel: "特級",
      category: "growth",
      categoryLabel: "育成・即時",
      weight: 4,
      shortEffect: "選択したキャラのLvを +5",
      detailEffect: "選択した仲間のLvを5上げる。",
    },
    // 上級 (30% = 6種 × 5.0%)
    {
      id: "apc",
      name: "兵員輸送車",
      rarity: "sr",
      rarityLabel: "上級",
      category: "combat",
      categoryLabel: "戦闘持ち込み",
      weight: 5,
      shortEffect: "初回「補給」で味方増援を展開",
      detailEffect: "1戦につき最初の「補給」で、通常効果に加え自陣に迫った敵を中央まで押し戻し、増援を前線に送る。味方が15体の間は発令できない。",
    },
    {
      id: "regiment_flag",
      name: "連隊旗",
      rarity: "sr",
      rarityLabel: "上級",
      category: "combat",
      categoryLabel: "戦闘持ち込み",
      weight: 5,
      shortEffect: "味方攻撃力 ×1.5（総攻撃と乗算）",
      detailEffect: "戦闘中、味方全体の攻撃力を1.5倍にする。号令「総攻撃」と重ねるとさらに威力が上がる。",
    },
    {
      id: "training_kit",
      name: "訓練キット",
      rarity: "sr",
      rarityLabel: "上級",
      category: "growth",
      categoryLabel: "育成・即時",
      weight: 5,
      shortEffect: "選択したキャラのLvを +2",
      detailEffect: "選択した仲間のLvを2上げる。",
    },
    {
      id: "tactical_manual",
      name: "戦訓教範",
      rarity: "sr",
      rarityLabel: "上級",
      category: "growth",
      categoryLabel: "育成・即時",
      weight: 5,
      shortEffect: "最前線に応じたXPを即時獲得",
      detailEffect: "制圧済みの最前線拠点に応じた経験値（XP）を即時に獲得する。",
    },
    {
      id: "battle_report",
      name: "戦闘詳報",
      rarity: "sr",
      rarityLabel: "上級",
      category: "combat",
      categoryLabel: "戦闘持ち込み",
      weight: 5,
      shortEffect: "勝利時の獲得XPを 2倍",
      detailEffect: "勝利時に獲得する経験値（XP）を2倍にする。",
    },
    {
      id: "tactical_radio",
      name: "戦術無線機",
      rarity: "sr",
      rarityLabel: "上級",
      category: "combat",
      categoryLabel: "戦闘持ち込み",
      weight: 5,
      shortEffect: "開戦時から指揮ゲージ満タン",
      detailEffect: "開戦時から指揮ゲージ満タンで開始し、序盤から号令を発令できる。",
    },
    // 標準 (65% = 5種 × 13.0%)
    {
      id: "field_notebook",
      name: "野戦手帳",
      rarity: "r",
      rarityLabel: "標準",
      category: "growth",
      categoryLabel: "育成・即時",
      weight: 13,
      shortEffect: "選択したキャラのLvを +1",
      detailEffect: "選択した仲間のLvを1上げる。",
    },
    {
      id: "field_kitchen",
      name: "野戦炊事車",
      rarity: "r",
      rarityLabel: "標準",
      category: "combat",
      categoryLabel: "戦闘持ち込み",
      weight: 13,
      shortEffect: "開戦時の出撃コストMAX（720）",
      detailEffect: "開戦時の出撃コストを上限まで満たした状態で開始する。",
    },
    {
      id: "dispatch_bike",
      name: "伝令バイク",
      rarity: "r",
      rarityLabel: "標準",
      category: "combat",
      categoryLabel: "戦闘持ち込み",
      weight: 13,
      shortEffect: "味方の再出撃クールタイム半減",
      detailEffect: "戦闘中、味方全員の再出撃時間を半分にする。",
    },
    {
      id: "precision_sight",
      name: "精密照準器",
      rarity: "r",
      rarityLabel: "標準",
      category: "combat",
      categoryLabel: "戦闘持ち込み",
      weight: 13,
      shortEffect: "タイプミス3回をノーミス扱い",
      detailEffect: "ミスをすると1回分を消費し、次に正しい文字を打つまで何度ミスしてもノーミス扱いになる。1戦につき3回まで。",
    },
    {
      id: "barbed_wire",
      name: "鉄条網",
      rarity: "r",
      rarityLabel: "標準",
      category: "combat",
      categoryLabel: "戦闘持ち込み",
      weight: 13,
      shortEffect: "30秒間 敵の移動速度を半減",
      detailEffect: "開戦から30秒間、敵全体の移動速度を半減させる（妨害役の減速とも重なる）。",
    },
  ];

  const ITEM_BY_ID = new Map(ITEMS.map(item => [item.id, item]));
  const TOTAL_WEIGHT = ITEMS.reduce((sum, item) => sum + item.weight, 0);
  const SSR_ITEMS = ITEMS.filter(item => item.rarity === "ssr");
  const SSR_TOTAL_WEIGHT = SSR_ITEMS.reduce((sum, item) => sum + item.weight, 0);

  function rollSingle(rng = Math.random) {
    let roll = rng() * TOTAL_WEIGHT;
    for (const item of ITEMS) {
      if (roll < item.weight) return item;
      roll -= item.weight;
    }
    return ITEMS[ITEMS.length - 1];
  }

  function rollGuaranteedSsr(rng = Math.random) {
    let roll = rng() * SSR_TOTAL_WEIGHT;
    for (const item of SSR_ITEMS) {
      if (roll < item.weight) return item;
      roll -= item.weight;
    }
    return SSR_ITEMS[SSR_ITEMS.length - 1];
  }


  function draw(session,count){
    session.sync();
    const state=session.state;
    if(![1,10].includes(count)||state.tickets<count)return [];
    const results=Array.from({length:count},(_,i)=>({
      item:i===9?rollGuaranteedSsr():rollSingle(), guaranteed:i===9
    }));
    state.tickets-=count;
    for(const {item} of results)state.inventory[item.id]=(state.inventory[item.id]||0)+1;
    session.save();
    return results;
  }
  return {ITEMS,ITEM_BY_ID,RARITY_ORDER,RARITY_META,draw};
})();
