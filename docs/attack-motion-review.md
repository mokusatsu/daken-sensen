# 攻撃モーションの割り当て確認

初期200体と追加100体を対象に、第1・第2・第3・スーパーの各形態について、攻撃の予備動作から打点、復帰まで11コマを確認。初期200体のスーパー形態は別案・固有モチーフを使用。方向の判断が分かれた車体、照射面、武器は側面や逆陣営からの見え方も照合した。

第1〜第3形態は共通の動作名を使い、武器の位置に応じて形態ごとに動きを左右反転する。モデルと顔の左右は変えない。表の「ミラー」は初撃を反転する形態番号で、4はスーパー形態を表す。

## 分布

第1〜第3形態を1系統につき1件、スーパー形態を別に1件として集計。近接5役割では前への移動が横への移動より大きいことを打点で確認した。

|動作|第1〜3 変更前|変更後|スーパー 変更前|変更後|
|---|---:|---:|---:|---:|
|たいあたり|45|38|26|18|
|のしかかり|21|17|34|28|
|フェンシング|14|13|13|11|
|走り幅跳び|2|1|2|1|
|三段跳び|5|5|1|2|
|二段跳び|27|25|13|13|
|跳ね上げ|29|28|21|20|
|回転突進|13|12|22|15|
|前方宙返り|5|3|3|5|
|ひねり宙返り|0|1|2|1|
|ハードル走|13|11|7|3|
|スパイク|3|3|10|9|
|ひねり打ち|27|25|19|18|
|踏みしめ|22|18|60|41|
|後方宙返り|3|3|1|1|
|側方宙返り|3|3|1|1|
|ピボット|4|4|24|23|
|バランスターン|5|5|6|6|
|大跳躍|5|2|5|4|
|シャッセ|7|7|3|2|
|背面跳び|1|1|0|0|
|反動ステップ|16|15|11|13|
|ウィービング|3|2|1|1|
|ジグザグ|5|5|0|0|
|サイドステップ|5|6|0|0|
|旋回ステップ|3|3|2|2|
|ブロック|1|2|0|3|
|左右の振り子|13|12|13|14|
|急降下|0|2|0|4|
|低空滑空|0|6|0|6|
|ホバリング突き|0|4|0|1|
|空中反動|0|3|0|2|
|すくい上げ飛行|0|4|0|1|
|旋回降下|0|1|0|4|
|滑走突進|0|3|0|9|
|押し出し|0|4|0|8|
|溜め放ち|0|3|0|8|
|ドリル突進|0|0|0|2|
|計|300|300|300|300|

## 変更一覧

### 1　武器の位置・攻撃方向・回転軸

|図鑑ID・第1形態名|第1〜3|スーパー|ミラー|
|---|---|---|---|
|[6 朝刊ころげ](http://localhost:8197/preview/super-form-guide.html?unit=6&edition=motif&attack=1)|回転突進|たいあたり → 滑走突進|1・2|
|[12 輪ゴムうず](http://localhost:8197/preview/super-form-guide.html?unit=12&edition=motif&attack=1)|回転突進|ピボット|1・2・3|
|[13 くつひも号](http://localhost:8197/preview/super-form-guide.html?unit=13&edition=motif&attack=1)|シャッセ|大跳躍|1・2|
|[14 台所どら丸](http://localhost:8197/preview/super-form-guide.html?unit=14&edition=motif&attack=1)|のしかかり|ひねり打ち|4|
|[15 口笛すずまる](http://localhost:8197/preview/super-form-guide.html?unit=15&edition=motif&attack=1)|シャッセ|左右の振り子|2・4|
|[16 すみっこ塩袋](http://localhost:8197/preview/super-form-guide.html?unit=16&edition=motif&attack=1)|シャッセ|左右の振り子|2・4|
|[20 まちどけい大将](http://localhost:8197/preview/super-form-guide.html?unit=20&edition=motif&attack=1)|ひねり打ち|踏みしめ|1・2・3|
|[25 一味ばさみ](http://localhost:8197/preview/super-form-guide.html?unit=25&edition=motif&attack=1)|フェンシング|ひねり打ち|4|
|[28 曲がり煙管](http://localhost:8197/preview/super-form-guide.html?unit=28&edition=motif&attack=1)|左右の振り子|踏みしめ → 溜め放ち|1・2・3|
|[29 火あおぎ団長](http://localhost:8197/preview/super-form-guide.html?unit=29&edition=motif&attack=1)|左右の振り子|旋回ステップ|1・2・3・4|
|[32 かまど巻貝](http://localhost:8197/preview/super-form-guide.html?unit=32&edition=motif&attack=1)|回転突進|のしかかり|1・2・3|
|[33 網目こがし](http://localhost:8197/preview/super-form-guide.html?unit=33&edition=motif&attack=1)|ひねり打ち|ピボット|2・3|
|[34 面かぶり火花](http://localhost:8197/preview/super-form-guide.html?unit=34&edition=motif&attack=1)|スパイク|スパイク|1・3・4|
|[35 団子あぶり名人](http://localhost:8197/preview/super-form-guide.html?unit=35&edition=motif&attack=1)|ひねり打ち|フェンシング|1|
|[38 けむり道化](http://localhost:8197/preview/super-form-guide.html?unit=38&edition=motif&attack=1)|側方宙返り|ウィービング|4|
|[40 閉店鉄板ベル](http://localhost:8197/preview/super-form-guide.html?unit=40&edition=motif&attack=1)|踏みしめ|左右の振り子|4|
|[43 つめ研ぎハサミ](http://localhost:8197/preview/super-form-guide.html?unit=43&edition=motif&attack=1)|ひねり打ち|跳ね上げ|1・2・3|
|[45 錨ひき三郎](http://localhost:8197/preview/super-form-guide.html?unit=45&edition=motif&attack=1)|たいあたり|たいあたり → 滑走突進|—|
|[47 網うち帆っこ](http://localhost:8197/preview/super-form-guide.html?unit=47&edition=motif&attack=1)|サイドステップ|スパイク|1|
|[49 斜めオール](http://localhost:8197/preview/super-form-guide.html?unit=49&edition=motif&attack=1)|ひねり打ち|たいあたり|1・2・3|
|[69 手押しカブト](http://localhost:8197/preview/super-form-guide.html?unit=69&edition=motif&attack=1)|たいあたり|跳ね上げ → 押し出し|—|
|[72 根っこモグ](http://localhost:8197/preview/super-form-guide.html?unit=72&edition=motif&attack=1)|跳ね上げ|跳ね上げ|2・4|
|[87 採石ゴロ車](http://localhost:8197/preview/super-form-guide.html?unit=87&edition=motif&attack=1)|たいあたり|たいあたり → 滑走突進|—|
|[93 片手てこ太](http://localhost:8197/preview/super-form-guide.html?unit=93&edition=motif&attack=1)|跳ね上げ|跳ね上げ|1・2・3|
|[95 杭うちカンカン](http://localhost:8197/preview/super-form-guide.html?unit=95&edition=motif&attack=1)|跳ね上げ|のしかかり|1・2・3|
|[97 夕日プリズマ](http://localhost:8197/preview/super-form-guide.html?unit=97&edition=motif&attack=1)|バランスターン|大跳躍 → 空中反動|1・2|
|[99 てこの峡谷砲](http://localhost:8197/preview/super-form-guide.html?unit=99&edition=motif&attack=1)|反動ステップ → 溜め放ち|跳ね上げ → 溜め放ち|—|
|[106 風切りパタ札](http://localhost:8197/preview/super-form-guide.html?unit=106&edition=motif&attack=1)|ひねり打ち|回転突進|1・2|
|[110 コードこより](http://localhost:8197/preview/super-form-guide.html?unit=110&edition=motif&attack=1)|ひねり打ち|ピボット|2・3|
|[113 避雷ぐし](http://localhost:8197/preview/super-form-guide.html?unit=113&edition=motif&attack=1)|左右の振り子 → 溜め放ち|ひねり打ち → 溜め放ち|—|
|[120 電線ロケット店長](http://localhost:8197/preview/super-form-guide.html?unit=120&edition=motif&attack=1)|反動ステップ|跳ね上げ → 低空滑空|—|
|[125 霜ふきポット](http://localhost:8197/preview/super-form-guide.html?unit=125&edition=motif&attack=1)|反動ステップ|ピボット|4|
|[130 雪まみれ鼻スコ](http://localhost:8197/preview/super-form-guide.html?unit=130&edition=motif&attack=1)|跳ね上げ|回転突進 → ドリル突進|—|
|[136 眠気カチ割り](http://localhost:8197/preview/super-form-guide.html?unit=136&edition=motif&attack=1)|左右の振り子|ひねり打ち|4|
|[151 無拍子メトロ](http://localhost:8197/preview/super-form-guide.html?unit=151&edition=motif&attack=1)|ひねり打ち|ひねり打ち|3|
|[155 拍手もらい太鼓](http://localhost:8197/preview/super-form-guide.html?unit=155&edition=motif&attack=1)|のしかかり|ひねり打ち → スパイク|4|
|[183 宿札クビナガ](http://localhost:8197/preview/super-form-guide.html?unit=183&edition=motif&attack=1)|ひねり打ち|左右の振り子|2・3|
|[186 鍵ならしイタチ](http://localhost:8197/preview/super-form-guide.html?unit=186&edition=motif&attack=1)|たいあたり|ひねり打ち|4|
|[190 夜道のランタン竜](http://localhost:8197/preview/super-form-guide.html?unit=190&edition=motif&attack=1)|旋回ステップ|ひねり打ち → 溜め放ち|—|
|[195 山びこ湯守](http://localhost:8197/preview/super-form-guide.html?unit=195&edition=motif&attack=1)|跳ね上げ|踏みしめ|2|
|[196 七曲がり案内竜](http://localhost:8197/preview/super-form-guide.html?unit=196&edition=motif&attack=1)|ひねり打ち|ピボット|2|
|[198 のぞき火の茶釜](http://localhost:8197/preview/super-form-guide.html?unit=198&edition=motif&attack=1)|跳ね上げ|のしかかり|1|
|[220 ずんぐりバオ](http://localhost:8197/preview/super-form-guide.html?unit=220&edition=motif&attack=1)|踏みしめ|ひねり打ち|4|
|[235 うとうとモカ](http://localhost:8197/preview/super-form-guide.html?unit=235&edition=motif&attack=1)|回転突進|ピボット|3|
|[250 木の実つつき](http://localhost:8197/preview/super-form-guide.html?unit=250&edition=motif&attack=1)|フェンシング|回転突進 → ドリル突進|—|
|[255 にらめっこ匙](http://localhost:8197/preview/super-form-guide.html?unit=255&edition=motif&attack=1)|左右の振り子|左右の振り子|1・2・3・4|
|[258 さかさ鱗竜](http://localhost:8197/preview/super-form-guide.html?unit=258&edition=motif&attack=1)|ひねり打ち → 溜め放ち|反動ステップ|—|
|[272 一本突き見習い](http://localhost:8197/preview/super-form-guide.html?unit=272&edition=motif&attack=1)|フェンシング|スパイク|4|
|[292 手上げはにわ](http://localhost:8197/preview/super-form-guide.html?unit=292&edition=motif&attack=1)|シャッセ|踏みしめ|1・3|

### 2　打点の読みやすさ・重さ・前進量

|図鑑ID・第1形態名|第1〜3|スーパー|ミラー|
|---|---|---|---|
|[10 待合カバン長](http://localhost:8197/preview/super-form-guide.html?unit=10&edition=motif&attack=1)|のしかかり|たいあたり → 滑走突進|—|
|[18 水たまり看守](http://localhost:8197/preview/super-form-guide.html?unit=18&edition=motif&attack=1)|のしかかり → 押し出し|踏みしめ → のしかかり|—|
|[21 窯もり](http://localhost:8197/preview/super-form-guide.html?unit=21&edition=motif&attack=1)|踏みしめ → のしかかり|のしかかり → 押し出し|—|
|[37 火山灰ハコブ](http://localhost:8197/preview/super-form-guide.html?unit=37&edition=motif&attack=1)|たいあたり → 滑走突進|たいあたり → 溜め放ち|—|
|[39 湯たんぽ黙々](http://localhost:8197/preview/super-form-guide.html?unit=39&edition=motif&attack=1)|のしかかり → 跳ね上げ|踏みしめ → 溜め放ち|—|
|[48 そこなしバケツ](http://localhost:8197/preview/super-form-guide.html?unit=48&edition=motif&attack=1)|跳ね上げ → スパイク|のしかかり → 溜め放ち|—|
|[54 雨粒測り](http://localhost:8197/preview/super-form-guide.html?unit=54&edition=motif&attack=1)|踏みしめ → ブロック|反動ステップ|—|
|[60 桟橋ドッシリ](http://localhost:8197/preview/super-form-guide.html?unit=60&edition=motif&attack=1)|たいあたり → 滑走突進|踏みしめ → 押し出し|—|
|[68 空鉢えらそう](http://localhost:8197/preview/super-form-guide.html?unit=68&edition=motif&attack=1)|のしかかり → 跳ね上げ|踏みしめ → 押し出し|—|
|[73 つる縄おけい](http://localhost:8197/preview/super-form-guide.html?unit=73&edition=motif&attack=1)|左右の振り子|踏みしめ → 溜め放ち|—|
|[84 転てこヤスリ](http://localhost:8197/preview/super-form-guide.html?unit=84&edition=motif&attack=1)|たいあたり → ハードル走|回転突進 → 滑走突進|—|
|[86 調整ねこじゃらし](http://localhost:8197/preview/super-form-guide.html?unit=86&edition=motif&attack=1)|ウィービング → サイドステップ|シャッセ → 左右の振り子|—|
|[98 崩れ止め枠王](http://localhost:8197/preview/super-form-guide.html?unit=98&edition=motif&attack=1)|のしかかり → 押し出し|踏みしめ → のしかかり|—|
|[102 伝線スズメ](http://localhost:8197/preview/super-form-guide.html?unit=102&edition=motif&attack=1)|ハードル走 → ホバリング突き|跳ね上げ → 低空滑空|—|
|[109 蓄雷キューブ](http://localhost:8197/preview/super-form-guide.html?unit=109&edition=motif&attack=1)|踏みしめ → 押し出し|回転突進 → たいあたり|—|
|[114 風つかみミトン](http://localhost:8197/preview/super-form-guide.html?unit=114&edition=motif&attack=1)|跳ね上げ → たいあたり|スパイク|—|
|[126 耳の雪はたき](http://localhost:8197/preview/super-form-guide.html?unit=126&edition=motif&attack=1)|たいあたり → 三段跳び|二段跳び|—|
|[127 融けぎわ岩塩](http://localhost:8197/preview/super-form-guide.html?unit=127&edition=motif&attack=1)|たいあたり → 押し出し|たいあたり → 滑走突進|—|
|[128 冷蔵線トコトコ](http://localhost:8197/preview/super-form-guide.html?unit=128&edition=motif&attack=1)|たいあたり → 滑走突進|たいあたり → 滑走突進|—|
|[147 カギ穴チラ見](http://localhost:8197/preview/super-form-guide.html?unit=147&edition=motif&attack=1)|フェンシング → ハードル走|たいあたり → フェンシング|—|
|[160 星くずの最後列](http://localhost:8197/preview/super-form-guide.html?unit=160&edition=motif&attack=1)|のしかかり|踏みしめ → 押し出し|—|
|[165 試料のミミズ員](http://localhost:8197/preview/super-form-guide.html?unit=165&edition=motif&attack=1)|跳ね上げ|フェンシング → 三段跳び|—|
|[168 すみの胞子傘](http://localhost:8197/preview/super-form-guide.html?unit=168&edition=motif&attack=1)|二段跳び|ピボット → ブロック|—|
|[176 フラスコ沼の主](http://localhost:8197/preview/super-form-guide.html?unit=176&edition=motif&attack=1)|のしかかり|踏みしめ → 二段跳び|—|
|[180 ゴム栓はじき](http://localhost:8197/preview/super-form-guide.html?unit=180&edition=motif&attack=1)|跳ね上げ|のしかかり → 跳ね上げ|—|
|[197 母屋の梁ゴロウ](http://localhost:8197/preview/super-form-guide.html?unit=197&edition=motif&attack=1)|踏みしめ → のしかかり|のしかかり → 押し出し|—|
|[202 みみ砂コン](http://localhost:8197/preview/super-form-guide.html?unit=202&edition=motif&attack=1)|三段跳び → ハードル走|回転突進 → 走り幅跳び|—|
|[207 ふみ金コツ](http://localhost:8197/preview/super-form-guide.html?unit=207&edition=motif&attack=1)|のしかかり → 三段跳び|二段跳び → のしかかり|—|
|[211 しぶきピピ](http://localhost:8197/preview/super-form-guide.html?unit=211&edition=motif&attack=1)|ハードル走 → 低空滑空|走り幅跳び → 急降下|—|
|[218 すな足コブ](http://localhost:8197/preview/super-form-guide.html?unit=218&edition=motif&attack=1)|たいあたり|のしかかり → 押し出し|—|
|[224 しま足ピコ](http://localhost:8197/preview/super-form-guide.html?unit=224&edition=motif&attack=1)|ハードル走|たいあたり → 滑走突進|—|
|[238 きょろりん](http://localhost:8197/preview/super-form-guide.html?unit=238&edition=motif&attack=1)|ジグザグ|ピボット → 反動ステップ|—|
|[256 ひと跳びナイト](http://localhost:8197/preview/super-form-guide.html?unit=256&edition=motif&attack=1)|三段跳び → 走り幅跳び|走り幅跳び → 急降下|—|
|[267 紅つぶ果竜](http://localhost:8197/preview/super-form-guide.html?unit=267&edition=motif&attack=1)|跳ね上げ → たいあたり|のしかかり → 押し出し|—|
|[287 黒石すり足](http://localhost:8197/preview/super-form-guide.html?unit=287&edition=motif&attack=1)|たいあたり → ハードル走|フェンシング → 滑走突進|—|

### 3　飛行などのモチーフと動作の分布

|図鑑ID・第1形態名|第1〜3|スーパー|ミラー|
|---|---|---|---|
|[2 半券ポコ](http://localhost:8197/preview/super-form-guide.html?unit=2&edition=motif&attack=1)|二段跳び|跳ね上げ → すくい上げ飛行|—|
|[11 三輪タクポン](http://localhost:8197/preview/super-form-guide.html?unit=11&edition=motif&attack=1)|たいあたり|ハードル走 → 低空滑空|—|
|[23 炭羽がらす](http://localhost:8197/preview/super-form-guide.html?unit=23&edition=motif&attack=1)|ハードル走 → 低空滑空|スパイク → 急降下|—|
|[56 海図まき](http://localhost:8197/preview/super-form-guide.html?unit=56&edition=motif&attack=1)|ひねり打ち|踏みしめ → ピボット|—|
|[58 汽笛のしぶき](http://localhost:8197/preview/super-form-guide.html?unit=58&edition=motif&attack=1)|反動ステップ|踏みしめ → 反動ステップ|—|
|[79 落ち葉トンボ](http://localhost:8197/preview/super-form-guide.html?unit=79&edition=motif&attack=1)|ハードル走 → ホバリング突き|ひねり宙返り → 旋回降下|—|
|[92 ビー玉バウンド](http://localhost:8197/preview/super-form-guide.html?unit=92&edition=motif&attack=1)|前方宙返り → ひねり宙返り|回転突進 → 前方宙返り|—|
|[104 雲またぎ郵便](http://localhost:8197/preview/super-form-guide.html?unit=104&edition=motif&attack=1)|大跳躍 → 空中反動|大跳躍|—|
|[108 しっぽプロペラ](http://localhost:8197/preview/super-form-guide.html?unit=108&edition=motif&attack=1)|回転突進 → 低空滑空|たいあたり|—|
|[112 消え灯信号](http://localhost:8197/preview/super-form-guide.html?unit=112&edition=motif&attack=1)|踏みしめ|踏みしめ → ブロック|—|
|[118 凧つなぎニロ](http://localhost:8197/preview/super-form-guide.html?unit=118&edition=motif&attack=1)|走り幅跳び → すくい上げ飛行|回転突進 → 旋回降下|—|
|[137 穴釣りシロしん](http://localhost:8197/preview/super-form-guide.html?unit=137&edition=motif&attack=1)|フェンシング|踏みしめ → フェンシング|—|
|[157 幕間コウモリ](http://localhost:8197/preview/super-form-guide.html?unit=157&edition=motif&attack=1)|前方宙返り → 急降下|ひねり宙返り|—|
|[172 羽根のろ紙](http://localhost:8197/preview/super-form-guide.html?unit=172&edition=motif&attack=1)|ハードル走 → 旋回降下|二段跳び → 低空滑空|—|
|[174 緑光フタゴ瓶](http://localhost:8197/preview/super-form-guide.html?unit=174&edition=motif&attack=1)|ひねり打ち|踏みしめ → 回転突進|—|
|[181 折り竜スジ太](http://localhost:8197/preview/super-form-guide.html?unit=181&edition=motif&attack=1)|ハードル走 → すくい上げ飛行|フェンシング → 低空滑空|—|
|[184 寝巻き番頭](http://localhost:8197/preview/super-form-guide.html?unit=184&edition=motif&attack=1)|二段跳び|のしかかり → 前方宙返り|—|
|[200 終点巻雲竜](http://localhost:8197/preview/super-form-guide.html?unit=200&edition=motif&attack=1)|大跳躍 → 空中反動|踏みしめ|—|
|[201 土玉ころり](http://localhost:8197/preview/super-form-guide.html?unit=201&edition=motif&attack=1)|前方宙返り|スパイク → 空中反動|—|
|[208 幹っこカカ](http://localhost:8197/preview/super-form-guide.html?unit=208&edition=motif&attack=1)|たいあたり → 低空滑空|のしかかり|—|
|[212 ことん杼](http://localhost:8197/preview/super-form-guide.html?unit=212&edition=motif&attack=1)|たいあたり|ハードル走 → 低空滑空|—|
|[213 はりポツ](http://localhost:8197/preview/super-form-guide.html?unit=213&edition=motif&attack=1)|跳ね上げ|のしかかり → 二段跳び|—|
|[223 まねっこヨウ](http://localhost:8197/preview/super-form-guide.html?unit=223&edition=motif&attack=1)|ひねり打ち → すくい上げ飛行|ピボット|—|
|[229 くるり芯](http://localhost:8197/preview/super-form-guide.html?unit=229&edition=motif&attack=1)|回転突進|回転突進 → 旋回降下|—|
|[233 みつのポン](http://localhost:8197/preview/super-form-guide.html?unit=233&edition=motif&attack=1)|二段跳び → ホバリング突き|のしかかり|—|
|[236 じっとクツ](http://localhost:8197/preview/super-form-guide.html?unit=236&edition=motif&attack=1)|踏みしめ|踏みしめ → 跳ね上げ|—|
|[239 こすりコロ](http://localhost:8197/preview/super-form-guide.html?unit=239&edition=motif&attack=1)|ひねり打ち|踏みしめ → ひねり打ち|—|
|[251 葉っぱの仕立て屋](http://localhost:8197/preview/super-form-guide.html?unit=251&edition=motif&attack=1)|ひねり打ち|のしかかり → ひねり打ち|—|
|[252 ほっぺ満タン](http://localhost:8197/preview/super-form-guide.html?unit=252&edition=motif&attack=1)|跳ね上げ|踏みしめ → 跳ね上げ|—|
|[259 小銭かかえ竜](http://localhost:8197/preview/super-form-guide.html?unit=259&edition=motif&attack=1)|たいあたり|踏みしめ → 跳ね上げ|—|
|[262 なみだ拾い鳥](http://localhost:8197/preview/super-form-guide.html?unit=262&edition=motif&attack=1)|スパイク → すくい上げ飛行|ハードル走 → ホバリング突き|—|
|[274 かみなり角竜](http://localhost:8197/preview/super-form-guide.html?unit=274&edition=motif&attack=1)|跳ね上げ|踏みしめ → ブロック|—|
|[279 まぶたホタル](http://localhost:8197/preview/super-form-guide.html?unit=279&edition=motif&attack=1)|大跳躍 → 空中反動|ピボット|—|
|[281 壁ぎわ百足竜](http://localhost:8197/preview/super-form-guide.html?unit=281&edition=motif&attack=1)|ハードル走|フェンシング → ハードル走|—|
|[283 四つ星てんとう](http://localhost:8197/preview/super-form-guide.html?unit=283&edition=motif&attack=1)|たいあたり → ホバリング突き|二段跳び|—|
|[284 軒先の石鬼](http://localhost:8197/preview/super-form-guide.html?unit=284&edition=motif&attack=1)|のしかかり → 急降下|スパイク|—|
|[285 折り目ひらり](http://localhost:8197/preview/super-form-guide.html?unit=285&edition=motif&attack=1)|二段跳び → 低空滑空|ハードル走 → 旋回降下|—|
|[295 目かくしモモンガ](http://localhost:8197/preview/super-form-guide.html?unit=295&edition=motif&attack=1)|走り幅跳び → 低空滑空|ハードル走 → 急降下|—|
