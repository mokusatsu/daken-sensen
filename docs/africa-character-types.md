# アフリカ新規48系統のタイプ

[形態図鑑](../preview/super-form-guide.html?collection=africa&unit=215)で第1〜第3形態とスーパー形態を比較できる。対象はA01〜A48。既存200系統と本編の相性表は対象外。

## 決め方

- [キャラクター生成仕様](character-generation.md)に沿い、第1タイプは体の素材、主な動き、繰り返し使う力から選ぶ。第2タイプは別の特徴を説明できる場合だけ付ける。生息地、配色、かわいさだけでは付けない。
- 第1〜第3形態では同じタイプを使う。スーパー形態でも原則は維持。新たに飛行できる、動力が電気になるなど、戦い方につながる変化がある場合に限って第2タイプを追加・交代する。道具を持ち替えたり姿が変わったりするだけでは変更しない。
- 第1タイプを必ず同じ位置に残し、複合から単タイプに戻さない。単タイプ同士の入れ替え、複合の総入れ替え、順番の反転も認めない。これはアフリカ新規48系統での設計ルール。
- 参考にした公式例は、元のタイプにドラゴンが加わる[メガジュカイン](https://www.pokemon.co.jp/ex/oras/pokemon/14.html)と、ドラゴンを残して第2タイプが変わる[メガチルタリス](https://www.pokemon.co.jp/ex/oras/pokemon/20.html)。
- [系統定義](../preview/africa-forms.js)の第3引数は共通なら文字列、異なる場合は通常とスーパーの順の文字列配列。維持は A15 の `"GD"`、追加は A12 の `["N","NV"]`、交代は A06 の `["FW","FR"]`。演習では変身した個体のカードだけに適用する。

## 系統ごとの判定

[タイプ分布マップ](../preview/africa-type-distribution.html)と同じく、未使用の判定ではタイプの順を区別しない。初期200体の複合は96通り。通常形態では、新規48体で初めて登場する組み合わせが3通りから11通りに増え、合計107通りになる。表中の ★ は初期200体で未使用だった組み合わせ。

通常形態は単タイプ26体から10体、複合22体から38体に変更。スーパー形態への変身は維持35、追加3、交代10。スーパー形態は単タイプ7体、複合41体。単タイプを残すのは、別の能力が読み取れないか、スーパーで初めてその能力が現れる系統。

| 図鑑 | モチーフ | 見直し前の通常 | 第1〜3形態 | スーパー形態 | 判定 | 根拠 |
| --- | --- | --- | --- | --- | --- | --- |
| [A01](../preview/super-form-guide.html?collection=africa&unit=201) | スカラベ | むし・じめん | むし・じめん | むし・ひこう | 交代 | 土玉を蹴り上げる甲虫が、地面を離れて金の翼で朝日を運ぶ。 |
| [A02](../preview/super-form-guide.html?collection=africa&unit=202) | フェネック | じめん | じめん・フェアリー ★ | じめん・フェアリー ★ | 維持 | 砂を防ぐ尾と、耳に集めた月明かりで眠りを誘う力。三日月になっても両方を使う。 |
| [A03](../preview/super-form-guide.html?collection=africa&unit=203) | ナツメヤシ | くさ | くさ・みず | くさ・みず | 維持 | 実の房に水分をためるヤシ。熟れると幹まで果汁で満たし、飲み物として分ける。 |
| [A04](../preview/super-form-guide.html?collection=africa&unit=204) | 逃げ水 | みず・エスパー | みず・エスパー | みず・エスパー | 維持 | 水と幻で道を見せる力はランプになっても同じ。 |
| [A05](../preview/super-form-guide.html?collection=africa&unit=205) | ワニ | みず | みず・あく ★ | みず・あく ★ | 維持 | 水面に目だけ出して待ち伏せ、気付かれる前に大あごで捕らえる。水車でも流れに紛れて獲物を待つ。 |
| [A06](../preview/super-form-guide.html?collection=africa&unit=206) | タジン鍋 | ほのお・みず | ほのお・みず | ほのお・いわ | 交代 | 火を保ち、鍋の蒸気としずくが火山の溶岩と岩に変わる。 |
| [A07](../preview/super-form-guide.html?collection=africa&unit=207) | 馬具のあぶみ | はがね | はがね・ひこう | はがね・ひこう | 維持 | 金属のあぶみが乗り手ごと宙に浮く。木馬でも踏み込みを浮力に変えて跳ぶ。 |
| [A08](../preview/super-form-guide.html?collection=africa&unit=208) | カカオ | くさ | くさ | くさ | 維持 | 豆から作った板チョコ。加熱は加工の一工程で、戦場で火は使わない。 |
| [A09](../preview/super-form-guide.html?collection=africa&unit=209) | コラ（弦楽器） | エスパー | エスパー・ノーマル ★ | エスパー・ノーマル ★ | 維持 | 掛け合いの演奏と、声のように響くひょうたんの生音。飾り羽も同じ胴を鳴らす。 |
| [A10](../preview/super-form-guide.html?collection=africa&unit=210) | シアバター | ノーマル | ノーマル・くさ ★ | ノーマル・ほのお | 交代 | シアの実から取る植物性のバター。ろうそくになると油に火をともし、照らす力に交代。 |
| [A11](../preview/super-form-guide.html?collection=africa&unit=211) | トビウオ | みず・ひこう | みず・ひこう | みず・ひこう | 維持 | 胸びれが傘に変わっても、海風をつかんで波の上を滑る。 |
| [A12](../preview/super-form-guide.html?collection=africa&unit=212) | 細幅の織機 | ノーマル | ノーマル | ノーマル・ひこう | 追加 | 織った布を風に乗せ、空を飛んで仲間を運べるようになる。 |
| [A13](../preview/super-form-guide.html?collection=africa&unit=213) | ヤマアラシ | ノーマル | ノーマル | ノーマル | 維持 | 背中の針を待ち針として使う。針の役目の変化にとどまる。 |
| [A14](../preview/super-form-guide.html?collection=africa&unit=214) | マングローブ | くさ・みず | くさ・みず | くさ・みず | 維持 | 潮の中の根を高床の家の支柱に使う。 |
| [A15](../preview/super-form-guide.html?collection=africa&unit=215) | ピーナツ | くさ・じめん | くさ・じめん | くさ・じめん | 維持 | 地中に実る二粒の豆が力の源。トーストでも地面を割る力を保つ。 |
| [A16](../preview/super-form-guide.html?collection=africa&unit=216) | 木製の洗濯板 | みず | みず・ノーマル ★ | みず・でんき | 交代 | 水を使った手もみ洗いと日用品の洗濯板。ドラムに変身すると電動で洗う。 |
| [A17](../preview/super-form-guide.html?collection=africa&unit=217) | 砂金採りの皿 | みず・はがね | みず・はがね | みず・はがね | 維持 | 川の水で砂金を集める力を金の指輪に引き継ぐ。石は飾り。 |
| [A18](../preview/super-form-guide.html?collection=africa&unit=218) | ラクダ | じめん | じめん | じめん・エスパー ★ | 追加 | 砂に膝をつく運び手。スフィンクスになって初めて、なぞなぞで旅人の知恵を試す。 |
| [A19](../preview/super-form-guide.html?collection=africa&unit=219) | ダチョウ | ノーマル | ノーマル・かくとう | ノーマル・かくとう | 維持 | 長い脚で強く蹴り出し、片足を軸に急旋回する。踊り手も同じ足技を使う。 |
| [A20](../preview/super-form-guide.html?collection=africa&unit=220) | バオバブ | くさ・みず | くさ・みず | くさ・みず | 維持 | 幹に雨をため、枝で畑に水をまく。 |
| [A21](../preview/super-form-guide.html?collection=africa&unit=221) | ローゼルの花茶 | くさ・みず | くさ・みず | くさ・みず | 維持 | 花束に包んだ花をカップに戻すと、また茶をいれられる。 |
| [A22](../preview/super-form-guide.html?collection=africa&unit=222) | オクラ | くさ | くさ | くさ・ひこう | 追加 | 粘る糸で張った膜が風を受け、自力で空に揚がる。 |
| [A23](../preview/super-form-guide.html?collection=africa&unit=223) | ヨウム | ひこう・エスパー | ひこう・エスパー | ひこう・エスパー | 維持 | 翼の受話器で声色を伝える。姿が電話でも、得意技は声の演じ分け。 |
| [A24](../preview/super-form-guide.html?collection=africa&unit=224) | オカピ | ノーマル・くさ | ノーマル・くさ ★ | ノーマル・くさ ★ | 維持 | 木の枝と若葉を利用して、森の仲間を葉の上に降ろす。 |
| [A25](../preview/super-form-guide.html?collection=africa&unit=225) | ゴリラ | かくとう | かくとう・エスパー ★ | かくとう・エスパー ★ | 維持 | 竹を折る腕力と、胸をたたいて仲間の呼吸をそろえるリズム。ドラムで遠くまで響かせる。 |
| [A26](../preview/super-form-guide.html?collection=africa&unit=226) | サカサナマズ | みず・くさ | みず・くさ | みず・はがね | 交代 | 水中を進む体は同じ。浮き葉の覆いが金属製の潜水艦の甲板に変わる。 |
| [A27](../preview/super-form-guide.html?collection=africa&unit=227) | カバ | みず | みず・かくとう | みず・かくとう | 維持 | 潜水から大口を開けて突き上げる力と水しぶき。宝箱になっても牙で押し返して守る。 |
| [A28](../preview/super-form-guide.html?collection=africa&unit=228) | バナナの葉 | くさ・ひこう | くさ・ひこう | くさ・ひこう | 維持 | 風に裂けた葉で実を包み、同じ風で三方に皮を開く。 |
| [A29](../preview/super-form-guide.html?collection=africa&unit=229) | 独楽 | ノーマル・はがね | ノーマル・はがね | ノーマル・ひこう | 交代 | 回転する玩具の輪が一体化し、軸で支えていた体が飛べるようになる。 |
| [A30](../preview/super-form-guide.html?collection=africa&unit=230) | チーター | ノーマル | ノーマル・あく ★ | ノーマル・はがね | 交代 | 斑点で草むらに身を隠し、一気に飛び出す奇襲から、金属の足回りを使った走りへ。 |
| [A31](../preview/super-form-guide.html?collection=africa&unit=231) | ジンベエザメ | みず・エスパー | みず・エスパー | みず・エスパー | 維持 | 海に映った星の光を集める力は望遠鏡でも同じ。 |
| [A32](../preview/super-form-guide.html?collection=africa&unit=232) | ファスナー | はがね | はがね | はがね | 維持 | リュックを開閉する力は引き続き金属の歯と引き手にある。 |
| [A33](../preview/super-form-guide.html?collection=africa&unit=233) | ミツバチ | むし・ひこう | むし・ひこう | むし・ひこう | 維持 | 花の場所を知らせる飛行が、蜜を空から届ける飛行に変わる。 |
| [A34](../preview/super-form-guide.html?collection=africa&unit=234) | フラミンゴ | みず・ひこう | みず・ひこう | みず・ひこう | 維持 | 水辺でひなを包む翼が、水に浮かぶ揺りかごに変わる。 |
| [A35](../preview/super-form-guide.html?collection=africa&unit=235) | 目覚ましコーヒー豆 | くさ・ほのお | くさ・ほのお ★ | くさ・ほのお ★ | 維持 | 豆を煎った火の熱を利用し、挽く間も香りを立たせる。 |
| [A36](../preview/super-form-guide.html?collection=africa&unit=236) | ハシビロコウ | ひこう・みず | ひこう・みず | ひこう・みず | 維持 | 水面へ飛び込む勢いを、水底の泥をすくう動きに生かす。 |
| [A37](../preview/super-form-guide.html?collection=africa&unit=237) | ゾウ | じめん・みず | じめん・みず | じめん・でんき ★ | 交代 | 泥を吸い上げる鼻が、電動で砂を吸うホースに変わる。 |
| [A38](../preview/super-form-guide.html?collection=africa&unit=238) | カメレオン | ノーマル | ノーマル | ノーマル | 維持 | 体色の変化が飴の色と味になる。色数が増えても超能力は使わない。 |
| [A39](../preview/super-form-guide.html?collection=africa&unit=239) | コオロギ | むし | むし・ノーマル ★ | むし・エスパー ★ | 交代 | 前ばねをこすって鳴く虫。自然な鳴き声が弓で弦を鳴らす演奏に変わる。 |
| [A40](../preview/super-form-guide.html?collection=africa&unit=240) | 乳香 | くさ | くさ・いわ | くさ・いわ | 維持 | 植物の樹脂が石のように固まり、葉を閉じ込める。ペンダントでも琥珀が主役。 |
| [A41](../preview/super-form-guide.html?collection=africa&unit=241) | ヌー | ノーマル・みず | ノーマル・みず ★ | ノーマル・みず ★ | 維持 | 川を渡る獣から水をくんで配る杯へ。金色は杯の見た目。 |
| [A42](../preview/super-form-guide.html?collection=africa&unit=242) | インジェラ | ノーマル・ほのお | ノーマル・ほのお | ノーマル・ほのお | 維持 | 焼きたての熱を巻いた殻に閉じ込めたまま皿を巡る。 |
| [A43](../preview/super-form-guide.html?collection=africa&unit=243) | ミーアキャット | ノーマル | ノーマル・じめん | ノーマル・はがね | 交代 | 土を掘って巣穴から顔を出す親子。びっくり箱では土の代わりに金属ばねを使う。 |
| [A44](../preview/super-form-guide.html?collection=africa&unit=244) | 毛刈りヒツジ | ノーマル | ノーマル・でんき ★ | ノーマル・でんき ★ | 維持 | 羊毛のこすれで起こす静電気が落とし物を引き寄せる。編み直したミトンでも使える。 |
| [A45](../preview/super-form-guide.html?collection=africa&unit=245) | 砂潜りトカゲ | じめん | じめん・あく ★ | じめん・あく ★ | 維持 | 砂の下に全身を隠し、砂波で位置を偽る。砂のサメもひれで相手の目をそらす。 |
| [A46](../preview/super-form-guide.html?collection=africa&unit=246) | サトウキビ | くさ | くさ | くさ | 維持 | 茎の蜜を糸に引き、同じ茎に巻きつける。雲のような形は砂糖の繊維。 |
| [A47](../preview/super-form-guide.html?collection=africa&unit=247) | ケープペンギン | みず | みず | みず | 維持 | 泳いで潜る力を潜水具で伸ばす。氷や金属を操る力はない。 |
| [A48](../preview/super-form-guide.html?collection=africa&unit=248) | ワオキツネザル | ノーマル | ノーマル | ノーマル | 維持 | 尾で平衡を取る曲芸が一輪車の曲芸に変わる。車軸は補助具。 |

## タイプの分布

複合は両方に1体ずつ数える。モチーフと系統の連続性を優先した配分で、戦区全体の対戦バランスは未検証。

| タイプ | 第1〜3形態 | スーパー形態 |
| --- | ---: | ---: |
| ノーマル | 16 | 14 |
| くさ | 14 | 12 |
| ほのお | 3 | 4 |
| みず | 18 | 16 |
| でんき | 1 | 3 |
| むし | 3 | 3 |
| ひこう | 7 | 11 |
| いわ | 1 | 2 |
| どく | 0 | 0 |
| じめん | 7 | 5 |
| こおり | 0 | 0 |
| かくとう | 3 | 3 |
| エスパー | 5 | 7 |
| ゴースト | 0 | 0 |
| ドラゴン | 0 | 0 |
| あく | 3 | 2 |
| はがね | 4 | 6 |
| フェアリー | 1 | 1 |
