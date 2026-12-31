# 打鍵戦線

**[作戦本部からゲームを始める](https://mokusatsu.github.io/daken-sensen/)**

ローマ字で指令を打ち、部隊を送り出す拠点攻略ゲーム。沖縄から日本の全47拠点を制圧すると、アメリカ戦線が解放される。アメリカ全50州を制圧するとヨーロッパ45か国、続いてアジア46か国、アフリカ55か国へ進める。この5戦区に千葉の54市町村を加えた全297拠点のマップと敵拠点を図鑑で見られる。戦区を越えて育てた部隊を引き継ぐ。敵拠点のHPを0にすると勝利し、各拠点の初回制圧で門番が仲間になる。作戦本部には、次に攻略する拠点の風景と名所名が表示される。

公開版はブラウザーでそのまま遊べる。ダウンロードして遊ぶ場合は、フォルダー構成を保ったまま `index.html` を開けばオフラインでも遊べる。起動時と再読み込み時にユーザー名を選ぶか、新しいユーザーを作成する。攻略状況、部隊、勲章、演習記録、音量はこのブラウザーにユーザー別で保存される。各画面の「ユーザー切替」から交代できる。以前のセーブは「これまでの記録」から再開できる。

## 戦い方

| 操作 | 効果 |
| --- | --- |
| 上部タブの `1` ／ `2` ／ `3` ／ `4` | 作戦本部 ／ 戦区マップ ／ 編成・育成 ／ 図鑑。戦闘中は一時停止してから使う。 |
| 本部の `S` | 前線へ出撃 |
| `U` | ユーザー切替 |
| 編成・図鑑索引の `T` ／ `R` | タイプ ／ 役割の絞り込み |
| 図鑑の `B` ／ `I` | 本棚 ／ 索引に切替 |
| `J`・`K` ／ Enter・Space ／ `F` | 次・前の項目 ／ 決定 ／ 戻る |
| `A`・`D` | 前後のページ・拠点へ移動。選択欄や音量では値を変更（`H`・`L`でも可）。 |
| 戦闘中の Space | 一時停止。停止中は ↑ で総攻撃、↓ で補給、`F` で再開。 |
| お題のローマ字を打つ | 正しい1打で出撃コスト＋18。オート召喚が部隊を送り出す。画面キーでも入力できる。 |
| ノーミスで1語打ち切る | 指揮ゲージ＋2。ミスのある語も完了すると＋1。 |
| ↑ 総攻撃 ／ ↓ 補給 | ゲージ6で発令。総攻撃は味方の威力を6秒間1.5倍にし、補給は拠点HPを120、コストを90回復する。 |
| カード ／ Shift＋A・S・D・F・G | 指定した編成枠を召喚する。 |
| Shift＋H | オート召喚をオン・オフに切り替える。 |
| Shift＋J・K・L ／ ←・→ | 指揮ゲージ下の出撃戦略を低コスト・バランス・高コストから選ぶ。 |
| Esc ／ 一時停止 | 戦いを止めて再開する。「戦況・設定」で音量と指令の位置を調整できる。 |

作戦本部の**日替わり演習**では、日ごとに決まる貸与部隊・相手・指令で90秒の拠点戦に挑戦できる。拠点に与えたダメージ、打鍵成績、制圧までの残り時間で自己ベストを競う。

「編成・育成」で仲間が進化レベルに達すると、新しい姿に変わる。仲間図鑑は200系統・全600冊。加入時に第1形態の巻が入り、進化するたびに次の番号の巻が埋まる。各巻でその姿の説明を読み、自動回転、静止・歩き・攻撃の動きを確認できる。 [仲間図鑑](game/field-guide.html)

本編はルートの作戦本部と `game/` に収録している。編成・戦区マップ・図鑑では「タイプ相性」を開くと、その場で相性表と役割を調べられる。 [作戦本部](index.html)・[部隊編成](game/formation.html)・[日本戦区](game/japan-stage-map.html)・[アメリカ戦区](game/usa-stage-map.html)・[ヨーロッパ戦区](game/eu-stage-map.html)・[アジア戦区](game/asia-stage-map.html)

## 本編のビルド

Node.js 22.12以降で `npm ci`、`npm run build` を順に実行する。作戦本部、日米の戦区マップ、編成、図鑑、戦闘の各画面を生成する。入口は `index.html`。ブラウザーの戻る・進むや各画面への直接リンクが使え、ゲーム内の移動中は同じ音楽プレーヤーと効果音の再生環境を使い続ける。

本部と図鑑の編集元は `tools/game/screens/`、戦闘と編成は `tools/game/*.template.html`、地図は `tools/stage-map/map.template.html`。各画面が参照するロジックやスタイルを編集した後もビルドする。公開用のHTML、`game/app-manifest.js`、`game/views/` は生成物として同梱する。

本編の公開はビルド・コミット後に `npm run release` を使う。実装元と公開コミットを照合してから `main` にプッシュする。共用ビルダーは照合対象に含め、`preview/` と試作専用の地図生成ファイルは除く。本編に採用したアセットの完了審査は別途必須。実装元がメインの作業フォルダーとも公開用の作業フォルダーとも異なる場合は、`GAME_SOURCE_WORKTREE` にそのパスを指定する。

画面を旧版と比較するには、PlaywrightとChromiumが使える環境で `node tools/compare-screens.cjs <旧版のフォルダー>` を実行する。表示文言と配置を照合し、比較画像を `.codex-temp/spa-compare/` に保存する。画面遷移と音声は `node tools/test-spa.cjs <起動URL>` で検証できる。既存環境を指定する場合は `PLAYWRIGHT_PATH` と `CHROMIUM_PATH` を使う。

[デバッグ画面](debug/index.html)（`/debug`）では、選んだプレイヤーのEXPを編集し、任意の地点まで開放できる。指定地点の手前を制圧済みにし、そこで入手する仲間を加える。オフライン版では `index.html#!/debug` で開く。

## ゲームデータの更新

- 本編ではユーザー選択から全戦線制圧まで、23シーンの採用曲が流れる。4つの戦区で、戦区マップ・出撃カウント・通常戦・地方ボス戦・増援の曲が切り替わる。試聴室では全99曲を聴き比べられる。 [BGMシミュレーター](preview/bgm-simulator.html)・[シーン別の曲目と採用曲](docs/scene-bgm.md)
- 開発用の試遊・資料は `preview/` に収録している。 [デモ一覧](preview/index.html)・[キャラクター設計](preview/character-roster.html)・[進化図鑑](preview/character-roster-evolution.html)・[編成の試用](preview/formation-demo.html)・[模擬戦](preview/battle-demo.html)
- [サウンドシミュレーターの攻撃音](preview/sound-demo.html#attacks)・[量産の18タイプ](preview/media/sfx/attack-demo-types.mp3)・[ほのおとでんき](preview/media/sfx/attack-demo-fire-electric.mp3)・[岩とはがね](preview/media/sfx/attack-demo-stone-steel.mp3)
- 10役割の聴き比べ　[でんき](preview/media/sfx/attack-demo-electric.mp3)・[じめん](preview/media/sfx/attack-demo-ground.mp3)・[むし](preview/media/sfx/attack-demo-insects.mp3)・[ひこう](preview/media/sfx/attack-demo-birds.mp3)・[ほのお](preview/media/sfx/attack-demo-roles.mp3)
- [ドラゴンの量産・重前衛・大技](preview/media/sfx/attack-demo-dragon.mp3)
- [本編の勝利・敗北を聴く](preview/media/sfx/battle-result.mp3)・[勝敗音とゲームの効果音を試す](preview/sound-demo.html#effects)・[全11組を勝利・敗北の順で聴く](preview/media/sfx/result-pairs.mp3)・[本編の演出音](preview/media/sfx/field-scenes.mp3)
- 毒液の聴き比べ　[速攻・重前衛・連打](preview/media/sfx/attack-demo-poison-roles.mp3)・[相性6段階](preview/media/sfx/attack-demo-poison-six.mp3)
- [ゲーム進行](docs/game-lifecycle.md)・[戦闘ルール](docs/battle-spec.md)・[ご当地戦場の生成・レビュー仕様](docs/regional-battlefield-generation.md)・[役割とバランス](docs/battle-balance.md)・[地図の生成](docs/stage-map-generation.md)

図鑑や日米のマップを更新したら、次のコマンドで配布用データを再生成する。進化スプライト・バトルの生成に使うPlaywrightとChromiumは地図生成と共通。既存環境のパスは `--playwright` と `--browser` で指定できる。

~~~text
node tools/game/build-evolution.cjs
node tools/game/build-formation.cjs
node tools/game/build-battle.cjs
node tools/game/build-command.cjs
npm run build
~~~

本編と試聴室は同じ攻撃音を使う。技が当たると、使用した技タイプ、攻め方、相性に応じて音が変わる。演出音は作戦本部・戦場の効果音設定で調節できる。音源とMP3の再生成には Lumina SFX、Node.js 22.12以降、FFmpegを使う。[戦闘音の設計](docs/battle-sound.md) · [攻撃音のクレジット](game/media/sfx/attack-credits.json) · [演出音のクレジット](game/media/sfx/credits.json)

~~~text
npx skills add LuminaBench/lumina-sfx -g
node tools/sound/build.cjs
node --experimental-strip-types tools/sound/build-attack-demo.mjs
~~~
