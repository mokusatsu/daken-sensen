// Times and playback speeds refer to the original performance.
function cut(source, duration, start = 0, take = 0, edit = {}) {
  return {source, duration, start, take, ...edit};
}
export const sampleCuts = {
  pad:cut("padded-blow",.23), leather:cut("leather-strap-flex",.12,.01),
  stalk:cut("snap-green-stalk",.23,.014), leaf:cut("isolated-dry-maize-leaf",.43,.04,1),
  flame:cut("flame-bloom",.66,.044,0,{highpassHz:155}), embers:cut("isolated-hearth-wood",.67,1.40,1,{highpassHz:550}),
  splash:cut("isolated-swimmer-entry",.52,.345), drops:cut("water-drops-from-spout",.42,0,1),
  ice:cut("milestone-ice",.32,.113), fissure:cut("frozen-fissure",.42,.53),
  glass:cut("glass-bow",.58,.23), mind:cut("mind-resonance",.52,.07),
  dragon:cut("dragon-throat",.71,.22), lion:cut("natural-lion",.58,.39,2,{speed:.87}),
  dragonJaw:cut("drake-jaw",.84,0,0,{speed:.86,highpassHz:39}), dragonKing:cut("drake-bellow",1.32,0,0,{speed:.86,highpassHz:38}),
  dragonChest:cut("natural-bear",.86,.18,1,{speed:.83,highpassHz:42,cutoffHz:1750}),
  dragonLanding:cut("drake-landing",.92,0,0,{speed:.83,highpassHz:39,cutoffHz:1100}),
  bells:cut("bell-tree",.62,.215), chime:cut("bell-high",.49),

  coilChop:cut("tesla-stream",.26,0,0,{string:"guitar-low",stringMs:64}),
  railArc:cut("arc-runner",.36,0,0,{string:"amp-slide",stringMs:115}),
  pickArc:cut("tesla-point",.28,0,0,{string:"guitar-mid",stringMs:75}),
  backArc:cut("gap-snap",.27,0,0,{string:"guitar-high",stringMs:67}),
  needleArc:cut("arc-needle",.47,0,0,{string:"amp-harmonic",stringMs:115}),
  breakerArc:cut("breaker-burst",.67,0,0,{string:"guitar-low",stringMs:134}),
  sparkBite:cut("gap-snap",.21), sparkTip:cut("tesla-point",.25),
  thunderClap:cut("isolated-thunder-attack",.70), thunderFork:cut("thunder-fork",.91), thunderRoll:cut("atlas-thunder-roll",1.06,0,0,{cutoffHz:2100}),
  liveArc:cut("recorded-arc",.41,.66,0,{highpassHz:730}),

  cricket:cut("field-cricket",.36,0,0,{highpassHz:2000}), shell:cut("beetle-shell",.32),
  mosquito:cut("field-mosquito",.38,0,0,{highpassHz:340,cutoffHz:1650}), grasshopper:cut("field-grasshopper",.33,0,0,{highpassHz:3100}),
  grasshopperBack:cut("field-grasshopper",.30,.32,0,{highpassHz:2700}), katydid:cut("field-katydid",.42,0,0,{highpassHz:2700}),
  hive:cut("inside-beehive-loop",.82,.83), bumble:cut("field-bumblebee",.59,0,0,{highpassHz:85}),
  cicada:cut("field-cicada",.95,0,0,{highpassHz:1350}), mole:cut("burrow-song",.64,0,0,{highpassHz:850,cutoffHz:3100}),
  longhorn:cut("bark-longhorn",.53,0,0,{highpassHz:410}),
  sparrow:cut("natural-sparrow",.32), swallow:cut("swallow-call",.43,0,0,{highpassHz:1100}),
  wing:cut("field-wings",.39,.07,1), wingBeat:cut("field-bird-flutter",.43,.105,1),
  owl:cut("natural-owl",.61,0,0,{highpassHz:120}), softWing:cut("owl-wing",.43),
  flock:cut("geese-warning-flock",.76), goose:cut("goose-single-honk",.39),
  redtail:cut("redtail-call",.66,0,0,{highpassHz:580}), falcon:cut("falcon-call",.55,0,0,{highpassHz:800}),
  eagle:cut("eagle-call",.85,0,0,{highpassHz:400}), crow:cut("natural-crow",.52),
  gravel:cut("natural-gravel",.44,0,0,{cutoffHz:3100}), chips:cut("pebble-skid",.52,0,0,{cutoffHz:4200}),
  grind:cut("natural-gravel-drag",.52,.015,1,{cutoffHz:2100}), gravelDrop:cut("loose-gravel-landing",.55,0,0,{cutoffHz:2600}),
  rockPile:cut("rock-pile-impact",.44,0,0,{cutoffHz:2250}), rockTurn:cut("tumbling-stone",.45,4.15,0,{speed:.82,cutoffHz:1500}),
  basalt:cut("basalt-crush",.56,0,0,{cutoffHz:2300}), boulder:cut("boulder-stop",.59,0,0,{cutoffHz:1550}),
  bedrock:cut("atlas-stone",.79,.045,0,{speed:.52,cutoffHz:400}),
  woodSnap:cut("dry-branch-snap",.30),
  quake:cut("fault-rumble",1.04,0,0,{cutoffHz:1900}), fault:cut("fault-split",.87), sink:cut("fault-sink",.86,0,0,{cutoffHz:2350}),
  quakeBed:cut("fault-rumble",1.04,0,0,{cutoffHz:1900,compression:{thresholdDb:-22,ratio:4,releaseMs:80}}),
  subsoil:cut("earth-heave",.75,.52,0,{speed:.77,cutoffHz:700}), rubble:cut("mixed-rubble-footstep",.44,0,0,{cutoffHz:2000}),
  soilThump:cut("ground-piston",.72,0,0,{speed:.86,highpassHz:38,cutoffHz:520}),
  plateSlip:cut("ground-shear",1.05,0,0,{speed:.89,highpassHz:39,cutoffHz:880}),
  caveIn:cut("ground-subsidence",1.27,0,0,{speed:.84,highpassHz:36,cutoffHz:1150}),

  squirt:cut("venom-jet",.34,0,0,{cutoffHz:3100}), suck:cut("slime-suck",.22),
  wetSpray:cut("splat-spray",.51,.067,0,{cutoffHz:3450}), wetChunk:cut("splat-thick",.40,.112,0,{speed:.87,cutoffHz:2550}),
  wetFold:cut("splat-fold",.59,.20,0,{cutoffHz:3000}), wetRope:cut("splat-rope",.64,.108,0,{cutoffHz:2800}),
  wetPinch:cut("splat-pinch",.28,.161,0,{cutoffHz:2950}),
  smallBubbles:cut("pool-bubbling",.49,.626,0,{speed:1.08}), deepBubbles:cut("pool-bubbling",.71,.884,0,{speed:.83}),
  acid:cut("venom-froth",.57,0,0,{highpassHz:1450,cutoffHz:4700}),
  jab:cut("fist-leather",.33), cross:cut("fist-cross",.45), body:cut("fist-body",.48),
  knuckle:cut("fist-knuckle",.35), slam:cut("fist-slam",.68), hook:cut("hook-body",.38),
  upper:cut("uppercut",.30), block:cut("gauntlet-block",.30),
  vault:cut("steel-vault",1.03), forge:cut("steel-forge",.64), anchor:cut("steel-drag",.70), ironDoor:cut("heavy-metal-door-slam",.68,0,0,{speed:.74}),
  hatch:cut("field-heavy-hatch",.49,.15,0,{speed:.82}), beam:cut("isolated-rail-bend",.60,0,0,{speed:.69,cutoffHz:3400}),
  bolt:cut("chain-rattle-short",.29,0,0,{speed:.79}), plate:cut("response-metal-pressure",.75,0,0,{speed:.80}),
  blade:cut("cloak-slice",.35,.17), cloak:cut("isolated-cloth-pass",.21,0,2), snare:cut("night-trap",.27), whip:cut("night-whip",.43),
  bark:cut("dog-double-bark",.63,.04,0,{speed:.77,cutoffHz:3100}),
  growl:cut("natural-wolf",.63,0,0,{speed:.85}), latch:cut("door-chain-latch-slide",.31,0,0,{speed:.87}),
  wail:cut("crypt-voice",.78), well:cut("crypt-wind",.83), cryptLid:cut("crypt-lid",.47),
  breath:cut("ghost-exhale",.59,.16), timber:cut("barn-timber-creak",.53), hinge:cut("cupboard-door-creak",.42),
};

// Every vector acts on the selected material. Its path and pressure remain audible without a separate role track.
function vector(label, gesture, params) {
  return {label,gesture,speed:1,limit:.60,body:0,width:0,pan:[0,0],pressure:[1,.78,.36],...params};
}
export const vectors = {
  m:vector("点打","短く弾いて、その場で切る。",{speed:1.04,limit:.37,pressure:[1,.87,.55,.18]}),
  w:vector("受け止め","正面でぶつかり、押し返す。",{speed:.96,limit:.61,body:.30,pressure:[.98,.80,1,.52,.17]}),
  r:vector("突進","片側から鋭く走り抜ける。",{speed:1.17,limit:.28,body:-.12,pan:[-.48,.43],pressure:[1,.88,.57,.13]}),
  s:vector("二連撃","左右から交互に二度打つ。",{speed:1.06,limit:.29,pressure:[1,.81,.46,.12]}),
  l:vector("貫通","一点を刺し抜き、細い余韻を引く。",{speed:1.09,limit:.47,pan:[.10,-.03],pressure:[1,.67,.42,.25]}),
  a:vector("拡散","着弾点から両側へ広がる。",{limit:.84,width:.78,pressure:[.93,1,.72,.44,.18]}),
  b:vector("圧壊","低い重心で正面から押しつぶす。",{speed:.87,limit:.72,body:.55,pressure:[1,.98,.88,.60,.20]}),
  h:vector("直撃","一撃で叩き落とし、深く残響する。",{speed:.91,limit:1.12,body:.33,width:.29,pressure:[1,.90,.80,.63,.32]}),
  c:vector("拘束","横から絡み、引っかかってほどける。",{limit:.66,pan:[.32,-.26],pressure:[1,.68,.94,.36,.72,.29]}),
  u:vector("直進","中距離をまっすぐ通す。",{speed:1.01,limit:.63,pan:[-.09,.06],pressure:[.99,.91,.70,.47]}),
};

function attack(label, contact, texture = null, mix = 0, options = {}) {
  return {label,contact,texture,mix,...options};
}
function family(description, muffledHz, attacks) {
  return {description,muffledHz,attacks};
}
function shared(contact, texture, mix, labels) {
  return Object.fromEntries(Object.keys(vectors).map((role,i)=>[role,attack(labels[i],contact,texture,mix)]));
}

export const materials = {
  N:family("革張りの的がへこむ、短く鈍い手応え。",1400,shared("pad","leather",.23,
    ["小突き","受け身","体当たり","往復打ち","一点打ち","振り払い","押し込み","重い直撃","引っかけ","打ち込み"])),
  G:family("青い茎の折れと、ちぎれた葉の擦れ。",2200,shared("stalk","leaf",.46,
    ["種の弾","茎の盾","走る若葉","二つの実","茎の針","葉の吹雪","根の締め付け","大枝の落下","絡みつく蔓","枝の一突き"])),
  F:family("空気を押す炎の噴き出しと、はぜる火の粉。",1550,shared("flame","embers",.68,
    ["火の粉","火壁","走り火","二連火花","火の矢","広がる火炎","火柱","業火","とぐろを巻く火","火炎弾"])),
  W:family("水面を破る飛沫と、散って落ちる水滴。",2650,shared("splash","drops",.33,
    ["水滴弾","水の壁","急流","二段しぶき","水の針","扇の飛沫","波の圧力","大波","渦潮","水の柱"])),
  E:family("火花が弾け、電流が歪んで走る放電と、空気を裂く雷鳴。",2300,{
    m:attack("刻む火花","coilChop","sparkBite",.73),
    w:attack("雷・壁を打つ轟き","thunderRoll","thunderClap",.58),
    r:attack("走る電弧","railArc","liveArc",.68),
    s:attack("往復する火花","pickArc","sparkBite",.44,{second:"backArc"}),
    l:attack("針先の放電","needleArc","sparkTip",.72),
    a:attack("雷・枝分かれ","thunderFork","liveArc",.54),
    b:attack("雷・地を打つ圧","thunderClap","thunderRoll",.90),
    h:attack("雷・頭上の落雷","thunderFork","thunderRoll",.94),
    c:attack("雷・地を這う稲妻","liveArc","thunderFork",.84),
    u:attack("うなる雷撃","breakerArc","thunderClap",.41,{tail:"liveArc",tailGain:.44}),
  }),
  B:family("虫ごとの声、羽ばたき、脚や鞘翅の動き。",3200,{
    m:attack("コオロギ","cricket"), w:attack("クワガタ・鞘翅","shell"),
    r:attack("蚊","mosquito"), s:attack("バッタ","grasshopper",null,0,{second:"grasshopperBack"}),
    l:attack("キリギリスの仲間","katydid"), a:attack("ミツバチの群れ","hive"),
    b:attack("マルハナバチ","bumble"), h:attack("ミンミンゼミ","cicada"),
    c:attack("ケラ・地中の声","mole"), u:attack("カミキリムシ・樹皮","longhorn"),
  }),
  V:family("小鳥の一声、大きな翼の風圧、猛禽が切り込む声。",2400,{
    m:attack("スズメのひと跳び","sparrow","wingBeat",.18), w:attack("フクロウの翼","softWing","owl",.69),
    r:attack("ツバメの低空飛行","swallow","wing",.26), s:attack("羽の往復打ち","wingBeat","sparrow",.16,{second:"wing"}),
    l:attack("ハヤブサの急降下","falcon","wing",.18), a:attack("ガンの編隊","flock","wingBeat",.38),
    b:attack("ガンの翼圧","goose","softWing",.79), h:attack("オジロワシの強襲","eagle","softWing",.53),
    c:attack("カラスの威嚇","crow","wingBeat",.17), u:attack("アカオノスリの旋回","redtail","wing",.25),
  }),
  R:family("乾いた小石、割れる玄武岩、擦れて崩れる巨岩。",1480,{
    m:attack("豆砂利","gravel","chips",.53), w:attack("岩壁のきしみ","basalt","grind",.51),
    r:attack("滑る頁岩","chips","grind",.41), s:attack("角石の二打","rockPile","gravel",.44,{second:"basalt"}),
    l:attack("石片の直撃","rockPile","chips",.32), a:attack("斜面の落石","gravelDrop","chips",.76),
    b:attack("岩塊の圧砕","boulder","bedrock",.53,{tail:"gravel",tailGain:.65}),
    h:attack("巨岩の崩落","rockTurn","bedrock",.66,{tail:"gravelDrop",tailGain:.91}),
    c:attack("砕石の擦れ","grind","gravelDrop",.69), u:attack("ごつごつした転石","basalt","rockTurn",.55),
  }),
  P:family("毒液が噴き、粘った液塊の中で泡がつぶれ、腐食音が残る。",1350,{
    m:attack("毒の飛沫","wetFold","smallBubbles",.51,{tail:"acid",tailGain:.15}), w:attack("泡立つ粘膜","wetRope","deepBubbles",.72,{tail:"acid",tailGain:.19}),
    r:attack("一筋の毒噴射","wetRope","smallBubbles",.80,{tail:"squirt",tailGain:.29}), s:attack("二連の毒吐き","wetPinch","smallBubbles",.41,{second:"wetFold",tail:"acid",tailGain:.14}),
    l:attack("毒針の一滴","wetPinch","suck",.52,{tail:"acid",tailGain:.14}), a:attack("腐食液の飛散","wetSpray","deepBubbles",.83,{tail:"acid",tailGain:.29}),
    b:attack("重い毒の塊","wetChunk","deepBubbles",.92,{tail:"acid",tailGain:.15}), h:attack("毒沼の噴出","deepBubbles","wetRope",1.04,{tail:"acid",tailGain:.27}),
    c:attack("溶かす粘液","wetFold","suck",.88,{tail:"acid",tailGain:.36}), u:attack("毒の液柱","wetRope","smallBubbles",.61,{tail:"acid",tailGain:.19}),
  }),
  D:family("足元を突き上げる土圧に、地層のずれと長い地響きが重なる。",890,{
    m:attack("直下の突き上げ","soilThump","fault",.50), w:attack("隆起する断層","plateSlip","quake",.77,{tail:"subsoil",tailGain:.68}),
    r:attack("走る地割れ","soilThump","fault",.73,{tail:"plateSlip",tailGain:.83}),
    s:attack("二度の余震","soilThump","quake",.71,{second:"caveIn"}),
    l:attack("深く裂ける地層","plateSlip","soilThump",.93,{tail:"woodSnap",tailGain:.37}),
    a:attack("広がる震源","plateSlip","soilThump",1.02,{tail:"rubble",tailGain:.61}),
    b:attack("地層の圧壊","caveIn","subsoil",.93,{tail:"plateSlip",tailGain:.70}),
    h:attack("大地震","soilThump","fault",.38,{tail:"quakeBed",tailGain:1}),
    c:attack("沈む地盤","sink","plateSlip",1.05,{tail:"grind",tailGain:.39}),
    u:attack("迫る地震波","plateSlip","quake",.80,{tail:"fault",tailGain:.49}),
  }),
  I:family("薄氷がピシッと割れ、枝分かれした亀裂が走る。",3200,shared("ice","fissure",.57,
    ["小氷片","氷壁","氷の走線","二つの氷片","氷針","氷晶の散弾","氷塊","氷棚の崩落","凍てつく裂け目","氷の槍"])),
  K:family("革のグローブが食い込み、詰まった肉厚のある打撃が返る。",1550,{
    m:attack("重いジャブ","jab","hook",.49), w:attack("腕で受ける強打","block","body",.72),
    r:attack("踏み込みストレート","cross","knuckle",.57), s:attack("ワンツー","jab","knuckle",.55,{second:"cross"}),
    l:attack("拳の芯を当てる","knuckle","cross",.67), a:attack("大きな胴フック","hook","slam",.72),
    b:attack("ボディーブロー","body","hook",.88), h:attack("重いアッパー","upper","slam",.99),
    c:attack("短い脇腹打ち","block","hook",.71), u:attack("腰を入れたクロス","cross","body",.70),
  }),
  S:family("ガラスの縁が共鳴し、空中で二つの響きがうなる。",2950,shared("glass","mind",.41,
    ["念の粒","念の壁","念動の走線","二重の念波","思念の針","波紋","念圧","共鳴の渦","思考の干渉","念動弾"])),
  H:family("封じた石棺、井戸の底、壁を抜けて返る声。",1550,{
    m:attack("霊のささやき","breath","well",.46), w:attack("石棺の呻き","cryptLid","wail",1.13,{tail:"well",tailGain:.65}),
    r:attack("通り抜ける亡霊","wail","breath",.72), s:attack("戸を叩く霊","hinge","breath",.56,{second:"cryptLid"}),
    l:attack("遠井戸の呼び声","well","wail",.67), a:attack("回廊の合唱","wail","well",.88),
    b:attack("地下室の扉","timber","cryptLid",.81), h:attack("石室の慟哭","wail","cryptLid",.84),
    c:attack("耳元の残留思念","breath","hinge",.58), u:attack("壁越しの霊声","well","breath",.67),
  }),
  L:family("獣の胸と喉が震える。巨竜の一撃では、顎の唸りと着地の衝撃が深く響く。",1500,{
    ...shared("dragon","lion",.33,["小さな牙","竜の守り","飛竜の突進","二連の牙","竜牙","咆哮の輪","顎の圧力","竜王の咆哮","喉の威嚇","竜の息吹"]),
    b:attack("竜顎の圧砕","dragonJaw","dragonChest",.88,{tail:"dragon",tailGain:.57,settle:1.18}),
    h:attack("竜王の咆哮","dragonKing","dragonLanding",.93,{tail:"dragonChest",tailGain:.78}),
  }),
  A:family("灯の消えた路地に、罠の牙、革鞭、猟犬が迫る。",1500,{
    m:attack("路地の隠し罠","snare","cloak",.51), w:attack("牙の門","growl","latch",.78,{tail:"bark",tailGain:.69}),
    r:attack("闇を裂く革鞭","whip","cloak",.48), s:attack("影の二連刃","blade","snare",.59,{second:"whip"}),
    l:attack("暗がりの一閃","blade","snare",.92,{tail:"latch",tailGain:.55}), a:attack("影の猟犬たち","growl","bark",.91),
    b:attack("黒犬の噛み締め","bark","growl",.65,{tail:"snare",tailGain:.81}),
    h:attack("夜の獣の襲撃","growl","whip",.77,{tail:"bark",tailGain:.92}),
    c:attack("締まる拘束罠","latch","snare",.89), u:attack("闇討ち","snare","blade",.44,{tail:"latch",tailGain:.45}),
  }),
  M:family("分厚い鋼板、打ち込む太いボルト、重く鳴る金庫扉。",2100,{
    m:attack("鋼のボルト","hatch","forge",.54), w:attack("鋼鉄の隔壁","vault","ironDoor",.75),
    r:attack("滑走する鋼材","anchor","bolt",.38), s:attack("鋼板の二打","forge","plate",.68,{second:"ironDoor"}),
    l:attack("鉄芯の打ち込み","forge","hatch",.79), a:attack("鉄橋の共振","plate","beam",.80),
    b:attack("厚板の圧締","ironDoor","vault",.89), h:attack("鍛造プレス","vault","forge",.98),
    c:attack("錨の引きずり","anchor","beam",.77), u:attack("鋼桁への一撃","forge","ironDoor",.76),
  }),
  Y:family("小さな鈴が重なり、高い音からほどける。",4050,shared("bells","chime",.37,
    ["光の粒","妖精の守り","光の尾","二つの星","星の針","星のひろがり","光の結晶","星の雨","惑いの光","光弾"])),
};
