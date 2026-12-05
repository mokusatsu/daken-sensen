GameApp.register("game/battle.html", {"title":"拠点戦 | 打鍵戦線","styles":[{"href":"game/play-layout.css?v=444d240df6f1"},{"css":"\n  :root {\n    color-scheme: light;\n    --paper: #f7f6f1;\n    --sheet: #fffefa;\n    --ink: #25223a;\n    --muted: #61596e;\n    --rule: #dfd9e7;\n    --purple: #4a36ba;\n    --soft: #ece6ff;\n    --mono: \"Cascadia Mono\", \"Consolas\", monospace;\n    font-family: \"BIZ UDPGothic\", \"Hiragino Kaku Gothic ProN\", \"Yu Gothic UI\", \"Meiryo\", sans-serif;\n    color: var(--ink);\n    background: var(--paper);\n  }\n  * { box-sizing: border-box; }\n  body, h1, h2, h3, p, figure, ol, ul, dl, dd { margin: 0; }\n  [hidden] { display: none !important; }\n  button, select { font: inherit; color: inherit; }\n  button:not(:disabled), select:not(:disabled) { cursor: pointer; }\n  caption, label, output { color: inherit; }\n  :focus-visible { outline: 3px solid #7258e2; outline-offset: 3px; }\n  .wrap { max-width: 1430px; margin: 0 auto; padding-inline: clamp(14px, 3.2vw, 46px); }\n  main.wrap { padding-bottom: 30px; }\n  .intro { display: flex; justify-content: space-between; align-items: end; gap: 12px; padding-block: 22px 15px; }\n  h1 { font-size: clamp(31px, 4vw, 52px); letter-spacing: -.055em; line-height: 1.07; font-weight: 800; }\n  .intro p { color: var(--muted); margin-top: 7px; font-size: 13px; }\n  .tools { display: flex; align-items: end; gap: 6px; flex-wrap: wrap; }\n  .tools label { display: inline-flex; align-items: center; gap: 5px; color: var(--muted); font-size: 11px; font-weight: 700; }\n  .button, .tools select, .plans select, .custom select {\n    min-height: 38px; border: 1px solid #ddd5e5; border-radius: 8px;\n    padding-inline: 11px; color: var(--ink); background: var(--sheet); font-size: 12px; font-weight: 700;\n  }\n  .button:hover, .tools select:hover { border-color: #ac9ad5; color: var(--purple); }\n  .button:disabled { cursor: default; opacity: .5; }\n  .button.primary { color: #fff; background: var(--purple); border-color: var(--purple); }\n  .button.primary:hover { background: #3b299f; }\n  .button.primary:focus-visible { outline-offset: 2px; }\n  .settings { margin-bottom: 11px; }\n  .plans, .custom-fields { display: flex; align-items: end; gap: 7px 12px; flex-wrap: wrap; }\n  .plans label, .custom label { display: grid; gap: 3px; color: var(--muted); font-size: 11px; font-weight: 700; }\n  .plans select { min-width: 116px; }\n  .custom { margin-top: 9px; color: var(--muted); font-size: 12px; }\n  .custom summary { cursor: pointer; font-weight: 700; }\n  .custom-fields { margin-top: 7px; }\n  .custom label { min-width: 0; flex: 1 1 138px; }\n  .custom select { width: 100%; }\n  #custom-error { color: #833c42; margin-top: 5px; }\n  .stage { overflow: hidden; border: 1px solid #4a4560; border-radius: 16px; background: #24253e; }\n  .hud { display: grid; grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr); gap: 18px; align-items: center; padding: 12px 19px; background: #29253e; color: #fff6ec; border-bottom: 1px solid #474057; }\n  .side { display: grid; gap: 4px; align-items: start; }\n  .side-head { display: flex; align-items: baseline; gap: 5px 12px; justify-content: space-between; flex-wrap: wrap; }\n  .side h2 { font-size: 14px; font-weight: 800; color: var(--flag); white-space: nowrap; }\n  .side output { font: 700 13px/1.3 var(--mono); color: #fff4ed; white-space: nowrap; }\n  .side progress { width: 100%; height: 7px; border: none; border-radius: 8px; overflow: hidden; appearance: none; color: var(--flag); background: #4a435a; }\n  .side progress::-webkit-progress-bar { background: #4a435a; }\n  .side progress::-webkit-progress-value { background: var(--flag); }\n  .side progress::-moz-progress-bar { background: var(--flag); }\n  .side.enemy { --flag: #ffad8b; }\n  .side.ally { --flag: #b9b6ff; }\n  .enemy-health-track { position: relative; display: grid; align-items: center; }\n  #reserve-marks { position: absolute; inset: -2px 0; pointer-events: none; }\n  #reserve-marks i { position: absolute; height: 100%; width: 4px; transform: translateX(-50%); border: 1px solid #352a28; border-radius: 2px; background: #fff3bb; }\n  #reserve-counter { margin-left: .5em; color: #ffe1a3; font-size: .85em; }\n  .line-status { display: grid; justify-items: center; gap: 3px; }\n  #phase { display: block; padding: 4px 9px; color: #e4d9fc; background: #40375b; border-radius: 6px; white-space: nowrap; font-size: 11px; font-weight: 800; }\n  #phase.engaged { background: #f3d67f; color: #402d3a; }\n  #time { font: 700 13px/1.25 var(--mono); color: #e3dced; }\n  .arena { position: relative; min-width: 0; isolation: isolate; background: #212436; }\n  #field { width: 100%; height: auto; display: block; image-rendering: pixelated; }\n  .caption { display: flex; gap: 7px 13px; flex-wrap: wrap; justify-content: space-between; padding: 8px 15px; align-items: center; background: #2a2741; border-top: 1px solid #4b465b; color: #e4ddeb; font-size: 11px; line-height: 1.45; }\n  .caption span:first-child { color: #fae2a1; font-weight: 700; }\n  .below { margin-top: 10px; }\n  .panel { background: var(--sheet); border: 1px solid var(--rule); border-radius: 13px; padding: 12px; min-width: 0; }\n  .panel h2 { font-size: 16px; font-weight: 800; }\n  .panel-head { display: flex; align-items: baseline; justify-content: space-between; gap: 6px 12px; flex-wrap: wrap; margin-bottom: 8px; }\n  .deploy-head { display: flex; align-items: center; flex-wrap: wrap; gap: 5px 12px; margin-bottom: 5px; }\n  .deploy-head .bank { margin-inline-start: auto; }\n  .summon-hint { font-size: 12px; color: var(--muted); }\n  .auto-toggle { display: inline-flex; align-items: center; gap: 7px; white-space: nowrap; }\n  .auto-toggle[aria-pressed=\"true\"] { border-color: #a993da; background: var(--soft); color: var(--purple); }\n  .auto-strategy { display: grid; grid-template-columns: 28px repeat(3, minmax(0, 1fr)) 28px; gap: 3px; }\n  .deploy-head .auto-strategy { width: min(100%, 274px); margin-inline-start: auto; }\n  .auto-strategy button { position: relative; display: grid; place-content: center; justify-items: center; gap: 2px; min-width: 0; min-height: 48px;\n    padding: 3px 1px; border: 2px solid var(--rule); border-radius: 6px; background: var(--sheet); color: var(--ink);\n    font: inherit; font-size: 11px; line-height: 1.1; font-weight: 700; white-space: nowrap; }\n  .auto-strategy button[aria-pressed=\"true\"] { border-color: currentColor; background: var(--soft); color: var(--purple); }\n  .auto-strategy button:focus-visible { outline: 2px solid currentColor; outline-offset: 2px; }\n  .auto-strategy button:disabled { opacity: .65; }\n  .auto-strategy button[aria-pressed=\"true\"]::before { content: \"\"; position: absolute; top: 0; left: 50%; width: 12px; height: 3px;\n    border-radius: 0 0 2px 2px; transform: translateX(-50%); background: currentColor; }\n  .auto-strategy .summon-key { font-size: 9px; padding-inline: 2px; }\n  .auto-strategy .strategy-step { align-self: center; min-height: 44px; }\n  .auto-strategy .strategy-step kbd { font-size: 16px; border: 0; padding: 0; }\n  .summon-key { flex: none; padding: 1px 4px; border: 1px solid #ded3f0; border-radius: 4px; background: #f1ebf9; color: #533e76; font: 750 10px/1.2 var(--mono); white-space: nowrap; }\n  .bank { color: #4a3b72; font: 700 13px/1.4 var(--mono); white-space: nowrap; }\n  .bank span { color: var(--muted); font: 700 11px/1.4 \"Yu Gothic UI\", \"Meiryo\", sans-serif; }\n  .deck { display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 6px; list-style: none; padding: 0; }\n  .card { min-width: 0; }\n  .unit-card {\n    display: grid; grid-template-columns: clamp(36px, 4vw, 48px) minmax(0, 1fr); gap: 7px; align-items: center;\n    width: 100%; height: 100%; min-height: 62px; border: 1px solid #e8dfef; border-radius: 8px;\n    background: #fbf8fd; padding: 5px 6px; text-align: left;\n  }\n  button.unit-card:not(:disabled):hover { border-color: #9074c9; background: #f2eafa; }\n  .unit-card.ready { border-color: #9173d1; }\n  .portrait {\n    display: block; width: 100%; aspect-ratio: 1;\n    background: radial-gradient(circle, #7a629a40 1px, transparent 1.25px) center / 11px 11px, var(--tint, #f0eaf7);\n    border-radius: 5px; position: relative;\n  }\n  .portrait canvas { position: absolute; inset: 3px; width: calc(100% - 6px); height: calc(100% - 6px); object-fit: contain; image-rendering: pixelated; pointer-events: none; }\n  .card-copy { display: grid; gap: 2px; min-width: 0; }\n  .card-head { display: grid; grid-template-columns: minmax(0, 1fr) auto; align-items: start; gap: 4px; }\n  .card-name { font-size: 12px; overflow-wrap: anywhere; line-height: 1.3; }\n  .cost { border-radius: 4px; padding: 1px 4px; background: #f4ead9; color: #68491e; font: 700 11px/1.3 var(--mono); }\n  .card-meta { display: flex; flex-wrap: wrap; gap: 0 6px; color: #5a4a74; font-size: 10px; line-height: 1.35; overflow-wrap: anywhere; }\n  .card-foot { display: flex; align-items: center; justify-content: space-between; gap: 4px; }\n  .card-status { color: var(--muted); font-size: 11px; line-height: 1.3; }\n  .unit-card.ready .card-status { color: #4a36ba; font-weight: 800; }\n  .enemy-deck { margin-top: 8px; }\n  .enemy-deck summary { cursor: pointer; color: var(--muted); font-size: 11px; font-weight: 700; }\n  .enemy-deck .deck { margin-top: 6px; }\n  .log { list-style: none; padding: 0; display: grid; gap: 4px; }\n  .log li { display: grid; grid-template-columns: 42px minmax(0, 1fr); gap: 2px; color: #554e66; font-size: 11px; line-height: 1.4; }\n  .log time { color: var(--muted); font: 700 11px/1.4 var(--mono); }\n  .log .enemy-event span { color: #895043; }\n  .log .ally-event span { color: #4c3897; }\n  .last-hit { min-height: 39px; margin: 0 0 8px; padding: 7px 8px; background: #f6f1fa; color: #4c405d; border-radius: 6px; font-size: 11px; line-height: 1.5; }\n  .last-hit b { color: var(--ink); font-weight: 800; }\n  .role-usage { color: var(--muted); font-size: 11px; line-height: 1.5; margin-bottom: 7px; }\n  .role-table { margin-top: 11px; }\n  .table-wrap { overflow: auto; }\n  table { width: 100%; margin-top: 8px; border-collapse: collapse; font-size: 12px; text-align: left; }\n  th, td { padding: 6px; border-bottom: 1px solid #e8e0ed; white-space: nowrap; }\n  th { color: #504366; background: #f4eef9; }\n  .effects { margin-top: 10px; display: flex; align-items: center; gap: 7px 11px; flex-wrap: wrap; padding-block: 8px; }\n  .effects h2 { font-size: 14px; }\n  #impact-buttons { display: flex; flex-wrap: wrap; gap: 4px; }\n  .impact { border: 1px solid #e4dce9; border-radius: 7px; padding: 4px 7px; background: #faf7fc; min-height: 31px; color: #4d4162; font-size: 11px; font-weight: 700; white-space: nowrap; }\n  .impact:hover { border-color: #a894cf; color: var(--purple); }\n  .impact i { display: inline-block; width: 8px; height: 8px; margin-right: 5px; background: var(--trace); transform: rotate(45deg); border: 1px solid #544363; }\n  .type-console {\n    position: absolute; left: clamp(9px, 2vw, 25px); bottom: clamp(6px, 2vh, 20px); z-index: 1;\n    max-width: calc(100% - 32px); display: grid; gap: 3px; pointer-events: none;\n    color: #fff8ef; text-shadow: 0 1px 3px #151024, -1px 0 #211939, 1px 0 #211939;\n  }\n  .prompt-word { display: flex; align-items: baseline; gap: 8px; font-size: clamp(16px, 2.6vw, 29px); line-height: 1.12; }\n  .prompt-word span { font-size: .6em; }\n  .type-console p { font-size: clamp(11px, 1.35vw, 15px); }\n  .type-console code { font: 800 clamp(23px, 4.7vw, 54px)/1.08 var(--mono); letter-spacing: .035em; overflow-wrap: anywhere; }\n  .type-console code b { color: #98ffd0; }\n  .type-console.fault :is(code span, p) { color: #ffd0c1; }\n  .countdown { display: grid; place-items: center; position: absolute; inset: 0; z-index: 2; pointer-events: none; background: #1c183c54; }\n  .countdown output { color: #fff4d7; font: 850 clamp(44px, 12vh, 96px)/1 var(--mono); text-shadow: 0 4px 16px #170f35; }\n  .detail-tabs { display: flex; flex-wrap: wrap; gap: 5px; }\n  .detail-tabs button[aria-pressed=\"true\"] { background: var(--soft); color: var(--purple); }\n  #battle-details { width: min(900px, calc(100vw - 32px)); }\n  #battle-details .play-dialog-body { padding-block: 12px; gap: 9px; }\n  .guide-notes { display: grid; gap: 8px; margin: 0; padding-inline-start: 20px; }\n  .guide-notes li { padding-left: 4px; }\n  .guide-notes strong { display: block; margin-bottom: 2px; }\n  .guide-word { padding: 2px 5px; border-radius: 3px; background: var(--soft); color: #3d2c84; font-weight: 800; }\n  @media (min-width: 900px) and (min-height: 550px) and (orientation: landscape) {\n    main.landscape-main { display: grid; grid-template-rows: auto minmax(0, 1fr) auto; gap: 8px; padding-bottom: 10px; }\n    .intro { padding-block: 8px 0; align-items: center; }\n    .battle-heading { display: flex; align-items: baseline; flex-wrap: wrap; gap: 2px 11px; }\n    .intro h1 { font-size: clamp(24px, 2.6vw, 34px); }\n    .intro p { margin-top: 0; }\n    .button, .tools select, .plans select, .custom select { min-height: 44px; }\n    .stage { min-height: 0; display: grid; grid-template-rows: auto minmax(0, 1fr) auto; }\n    .hud { padding-block: 7px; }\n    .line-status { display: flex; align-items: center; gap: 7px; }\n    .arena { min-height: 0; }\n    #field { height: 100%; object-fit: contain; }\n    .caption { padding-block: 5px; }\n    .below { margin-top: 0; }\n    .below .panel { padding: 7px 10px; }\n    .table-wrap { overflow: visible; }\n    th, td { white-space: normal; padding: 4px; }\n  }\n  @media (max-width: 850px) {\n    .intro { align-items: start; }\n    .deck { grid-template-columns: repeat(3, minmax(0, 1fr)); }\n  }\n  @media (max-width: 555px) {\n    .intro { flex-wrap: wrap; padding-block: 14px 11px; }\n    .intro p { font-size: 12px; }\n    .plans { gap: 5px; }\n    .plans label { flex: 1 1 100px; min-width: 0; }\n    .plans select { min-width: 0; width: 100%; padding-inline: 5px; font-size: 11px; }\n    .hud { gap: 7px; padding: 8px 8px; }\n    .side h2 { font-size: 11px; }\n    .side output { font-size: 11px; }\n    .side-head { display: grid; gap: 2px; }\n    .caption { padding-inline: 7px; gap: 4px 7px; }\n    .panel { padding: 8px; }\n    .deck { grid-template-columns: repeat(2, minmax(0, 1fr)); }\n  }\n"},{"href":"game/front.css?v=474a3b1a6f52"},{"href":"game/command-shell.css?v=216b89046235"},{"href":"game/recruit.css?v=0669338b1f30"},{"href":"game/players.css?v=85fbd2d5bc4d"},{"href":"game/keyboard.css?v=d15d8ab932df"},{"href":"game/battle-result.css?v=41ca11fd970d"},{"href":"game/hometown-mission.css?v=2efb07ecfe0c"}],"attributes":[{"name":"class","value":"play-page"}],"html":"\n<header class=\"mast\" data-screen=\"battle\"></header>\n\n<main id=\"main\" class=\"wrap landscape-main\">\n  <header class=\"intro\">\n    <div class=\"battle-heading\"><p id=\"battle-subtitle\">10レーン</p><h1 id=\"battle-title\">拠点戦</h1></div>\n    <div class=\"tools\" role=\"group\" aria-label=\"バトルの操作\">\n      <button class=\"button primary\" id=\"pause\" aria-keyshortcuts=\"Space\" data-key-start=\"\" type=\"button\" disabled=\"\">一時停止</button>\n      <label id=\"speed-label\">速度 <select id=\"speed\"><option value=\".5\">0.5×</option><option value=\"1\" selected=\"\">1×</option><option value=\"2\">2×</option><option value=\"4\">4×</option></select></label>\n      <button class=\"button\" id=\"reset\" type=\"button\" disabled=\"\">最初から</button>\n      <button class=\"button\" id=\"show-battle-details\" aria-keyshortcuts=\"S\" type=\"button\" aria-haspopup=\"dialog\">戦況・設定</button>\n      <button class=\"button\" id=\"show-battle-guide\" aria-keyshortcuts=\"H\" type=\"button\" aria-haspopup=\"dialog\" hidden=\"\">操作</button>\n    </div>\n  </header>\n  <section class=\"stage\" aria-label=\"戦場\">\n    <div class=\"hud\">\n      <div class=\"side enemy\">\n        <div class=\"side-head\"><h2>左上の敵拠点<small id=\"reserve-counter\" hidden=\"\"></small></h2><output id=\"enemy-hp\" aria-label=\"敵拠点のHP\"></output></div>\n        <div class=\"enemy-health-track\"><progress id=\"enemy-bar\" aria-label=\"敵拠点の残り体力\" aria-describedby=\"reserve-counter\"></progress><span id=\"reserve-marks\" aria-hidden=\"true\"></span></div>\n      </div>\n      <div class=\"line-status\"><strong id=\"phase\">準備中</strong><time id=\"time\">00:00</time></div>\n      <div class=\"side ally\">\n        <div class=\"side-head\"><h2>右下の味方拠点</h2><output id=\"ally-hp\" aria-label=\"味方拠点のHP\"></output></div>\n        <progress id=\"ally-bar\" aria-label=\"味方拠点の残り体力\"></progress>\n      </div>\n    </div>\n    <figure class=\"arena\">\n      <canvas id=\"field\" width=\"1280\" height=\"535\" aria-label=\"クオータービューの戦場\"></canvas>\n      <div class=\"field-message\" id=\"field-message\" role=\"status\" hidden=\"\"></div>\n      <div class=\"countdown\" id=\"countdown\" hidden=\"\"><output id=\"count-number\" aria-label=\"出撃までの秒数\"></output></div>\n    </figure>\n    <div class=\"caption\"><span id=\"line-caption\">会敵すると全レーンの前線が固定</span><span id=\"army-count\">敵 0体 ／ 味方 0体</span></div>\n    <section class=\"type-console\" id=\"type-console\" aria-label=\"タイピング・号令・出撃戦略\" hidden=\"\">\n      <div class=\"input-module\">\n        <div class=\"transmit-head\"><strong><i aria-hidden=\"true\"></i> 指令入力</strong></div>\n        <div class=\"prompt-block\">\n          <div class=\"prompt-title\"><span id=\"typing-reading\"></span><h2 id=\"typing-word\"></h2></div>\n          <code aria-label=\"ローマ字入力ガイド\"><b id=\"typed\"></b><span id=\"to-type\"><em id=\"next-key\"></em><span id=\"type-tail\"></span></span></code>\n          <div class=\"typing-status\"><p id=\"type-feedback\"></p><span id=\"chain\">0 語連続</span></div>\n        </div>\n      </div>\n      <div class=\"command-block\">\n        <div class=\"command-head\"><strong>指揮ゲージ</strong><span id=\"charge-text\">0 / 6</span></div>\n        <div class=\"charge-meter\" id=\"charge-meter\" role=\"meter\" aria-label=\"指揮ゲージ\" aria-valuemin=\"0\" aria-valuemax=\"6\" aria-valuenow=\"0\"><i></i><i></i><i></i><i></i><i></i><i></i></div>\n        <div class=\"command-directions\">\n          <button class=\"order-action\" id=\"assault\" aria-keyshortcuts=\"ArrowUp\" type=\"button\" disabled=\"\"><kbd class=\"order-key\" aria-hidden=\"true\">↑</kbd><strong>総攻撃</strong><small>6秒間 威力×1.5</small></button>\n          <button class=\"order-action\" id=\"supply\" aria-keyshortcuts=\"ArrowDown\" type=\"button\" disabled=\"\"><kbd class=\"order-key\" aria-hidden=\"true\">↓</kbd><strong>補給</strong><small>HP+120 <span>コスト+90</span></small></button>\n        </div>\n      </div>\n    </section>\n  </section>\n  <section id=\"touch-board\" hidden=\"\" aria-label=\"タッチキーボード\"></section>\n  <div class=\"below\">\n    <section class=\"panel\" aria-labelledby=\"deploy-title\">\n      <div class=\"deploy-head\">\n        <h2 id=\"deploy-title\">味方の出撃</h2>\n        <button class=\"button\" id=\"toggle-keys\" aria-pressed=\"false\" type=\"button\" hidden=\"\">画面キー</button>\n        <button class=\"button auto-toggle\" id=\"auto-summon\" type=\"button\" aria-pressed=\"true\" aria-keyshortcuts=\"Shift+H\" disabled=\"\">オート召喚 <strong id=\"auto-state\">ON</strong><kbd class=\"summon-key\" aria-hidden=\"true\">Shift+H</kbd></button>\n        <p class=\"bank\"><span>コスト</span> <output id=\"ally-cost\"></output> <span id=\"income\"></span></p>\n        <div class=\"auto-strategy\" id=\"auto-strategy\" role=\"group\" aria-label=\"オート召喚の出撃戦略\">\n          <button class=\"strategy-step\" type=\"button\" data-strategy-step=\"-1\" aria-label=\"低コスト側へ\" aria-keyshortcuts=\"ArrowLeft\" disabled=\"\"><kbd class=\"order-key\" aria-hidden=\"true\">←</kbd></button>\n          <button type=\"button\" data-auto-strategy=\"low\" aria-pressed=\"false\" aria-keyshortcuts=\"Shift+J\" disabled=\"\"><span>低コスト</span><kbd class=\"summon-key\" aria-hidden=\"true\">Shift+J</kbd></button>\n          <button type=\"button\" data-auto-strategy=\"balanced\" aria-pressed=\"true\" aria-keyshortcuts=\"Shift+K\" disabled=\"\"><span>バランス</span><kbd class=\"summon-key\" aria-hidden=\"true\">Shift+K</kbd></button>\n          <button type=\"button\" data-auto-strategy=\"high\" aria-pressed=\"false\" aria-keyshortcuts=\"Shift+L\" disabled=\"\"><span>高コスト</span><kbd class=\"summon-key\" aria-hidden=\"true\">Shift+L</kbd></button>\n          <button class=\"strategy-step\" type=\"button\" data-strategy-step=\"1\" aria-label=\"高コスト側へ\" aria-keyshortcuts=\"ArrowRight\" disabled=\"\"><kbd class=\"order-key\" aria-hidden=\"true\">→</kbd></button>\n        </div>\n      </div>\n      <ul class=\"deck\" id=\"ally-deck\"></ul>\n    </section>\n  </div>\n  <noscript><p>戦場の表示にはJavaScriptが必要です。</p></noscript>\n</main>\n<dialog id=\"recruit-reveal\" data-bgm=\"recruit\" aria-labelledby=\"join-title join-name\" aria-describedby=\"join-description\">\n  <div class=\"join-room\">\n    <div class=\"join-rays\" aria-hidden=\"true\"></div>\n    <div class=\"join-frame\">\n      <div class=\"join-mast\"><span id=\"join-origin\"></span><span class=\"join-call\">部隊通信</span></div>\n      <h2 id=\"join-title\">新たな仲間が加入！</h2>\n      <div class=\"join-stage\" aria-hidden=\"true\">\n        <div class=\"join-orbit\"></div><div class=\"join-beam\"></div>\n        <div class=\"join-platform\"></div><canvas id=\"join-actor\" width=\"200\" height=\"145\"></canvas>\n        <div class=\"join-sparks\" id=\"join-sparks\"></div>\n      </div>\n      <div class=\"join-identity\"><div id=\"join-tags\"></div><p id=\"join-name\"></p><p id=\"join-description\"></p></div>\n      <footer class=\"join-actions\">\n        <form method=\"dialog\"><button type=\"submit\" aria-keyshortcuts=\"F\">戦闘結果に戻る</button></form>\n        <a id=\"join-map\" aria-keyshortcuts=\"2\">地図へ</a>\n        <a id=\"join-team\" aria-keyshortcuts=\"3\">この仲間を編成</a>\n        <button type=\"button\" id=\"join-again\" aria-keyshortcuts=\"H\">再挑戦</button>\n        <a id=\"join-next\" aria-keyshortcuts=\"S\"></a>\n      </footer>\n    </div>\n  </div>\n</dialog>\n<dialog class=\"play-dialog\" id=\"outcome\" aria-labelledby=\"winner\" closedby=\"none\">\n  <div class=\"result-intro\" id=\"result-intro\" tabindex=\"-1\" hidden=\"\"></div>\n  <section class=\"mission-result\" id=\"mission-result\" hidden=\"\" aria-labelledby=\"mission-result-title\">\n    <div>\n      <p id=\"mission-result-place\"></p>\n      <h2 id=\"mission-result-title\">レベル上限解放</h2>\n      <p id=\"mission-result-name\"></p>\n      <p id=\"mission-result-level\"></p>\n    </div>\n    <canvas id=\"mission-result-actor\" aria-hidden=\"true\"></canvas>\n  </section>\n  <header class=\"result-hero\">\n    <div class=\"result-sky\" aria-hidden=\"true\"><i class=\"result-wave\"></i></div>\n    <div class=\"result-heading\">\n      <p class=\"result-stage\" id=\"result-stage\"></p>\n      <div class=\"result-verdict\"><span class=\"result-emblem\" aria-hidden=\"true\"></span><h2 id=\"winner\">戦闘結果</h2></div>\n      <p id=\"result-kind\"></p>\n    </div>\n    <ul id=\"result-squad\" aria-label=\"編成した味方キャラ\"></ul>\n  </header>\n  <div class=\"play-dialog-body\" id=\"result-report\" role=\"region\" aria-label=\"今回の戦績\">\n    <div class=\"battle-summary\">\n      <dl class=\"result-metrics battle-metrics\">\n        <div><dt>戦闘時間</dt><dd id=\"result-time\"></dd></div>\n        <div><dt>出撃数 <small>味方 / 敵</small></dt><dd id=\"result-deployed\"></dd></div>\n        <div><dt>撃破数 <small>味方 / 敵</small></dt><dd id=\"result-defeats\"></dd></div>\n        <div><dt>対キャラ与ダメージ <small>味方 / 敵</small></dt><dd id=\"result-damage\"></dd></div>\n      </dl>\n      <nav class=\"review-pages\" aria-label=\"交戦記録のページ\" hidden=\"\">\n        <button type=\"button\" aria-label=\"前の記録\" aria-keyshortcuts=\"A\">‹</button><output aria-live=\"polite\"></output><button type=\"button\" aria-label=\"次の記録\" aria-keyshortcuts=\"D\">›</button>\n      </nav>\n    </div>\n    <div class=\"result-review\">\n      <section class=\"review-good\"><h3 id=\"favorable-title\">有利だったタイプ相性</h3><ul id=\"review-favorable\" aria-labelledby=\"favorable-title\"></ul></section>\n      <section class=\"review-bad\"><h3 id=\"adverse-title\">不利だったタイプ相性</h3><ul id=\"review-adverse\" aria-labelledby=\"adverse-title\"></ul></section>\n      <section class=\"review-pressure\"><h3 id=\"pressure-title\">前列・拠点を攻めた敵の役割</h3><ul id=\"review-pressure\" aria-labelledby=\"pressure-title\"></ul></section>\n    </div>\n    <div class=\"typing-summary\" id=\"typing-result\" hidden=\"\">\n      <dl class=\"result-metrics\" aria-label=\"タイピング成績\">\n        <div><dt>正確率</dt><dd id=\"result-accuracy\"></dd></div>\n        <div><dt>打鍵速度</dt><dd><span id=\"result-kpm\"></span> 打/分</dd></div>\n        <div><dt>最長ノーミス</dt><dd id=\"result-chain\"></dd></div>\n      </dl>\n      <div class=\"typing-awards\">\n        <p>完了 <span id=\"result-words\"></span>　／　発令 <span id=\"result-orders\"></span></p>\n        <p class=\"award-strip\" id=\"result-medals\" aria-label=\"今回の勲章\"></p>\n      </div>\n    </div>\n    <p id=\"result-advice\"></p>\n  </div>\n  <footer class=\"play-dialog-actions\">\n    <p class=\"result-xp\" id=\"result-reward\" hidden=\"\">獲得経験値 <strong id=\"result-xp\"></strong></p>\n    <button class=\"play-button\" id=\"result-join\" type=\"button\" aria-haspopup=\"dialog\" aria-controls=\"recruit-reveal\" aria-keyshortcuts=\"S\" hidden=\"\">新しい仲間を迎える</button>\n    <div class=\"result-destinations\" id=\"result-destinations\">\n      <a class=\"play-button\" id=\"result-map\" aria-keyshortcuts=\"2\" href=\"japan-stage-map.html\">地図へ</a>\n      <a class=\"play-button\" id=\"result-team\" aria-keyshortcuts=\"3\" href=\"formation.html\">編成を見直す</a>\n      <button class=\"play-button\" id=\"again\" aria-keyshortcuts=\"H\" type=\"button\">再挑戦</button>\n      <button class=\"play-button\" id=\"mission-stats\" aria-expanded=\"false\" aria-controls=\"result-report\" type=\"button\" hidden=\"\">戦績を見る</button>\n      <button class=\"play-button primary\" id=\"strategy-open\" type=\"button\" aria-haspopup=\"dialog\" aria-controls=\"strategy-dialog\" aria-keyshortcuts=\"G\" hidden=\"\">攻略のおすすめ</button>\n      <a class=\"play-button primary\" id=\"result-next\" aria-keyshortcuts=\"S\" hidden=\"\">次の県へ</a>\n    </div>\n  </footer>\n</dialog>\n<dialog class=\"play-dialog\" id=\"medal-dialog\" aria-labelledby=\"medal-title\" aria-describedby=\"medal-condition\">\n  <header class=\"play-dialog-head\"><h2 id=\"medal-title\"></h2></header>\n  <div class=\"play-dialog-body\"><p id=\"medal-condition\"></p></div>\n  <form class=\"play-dialog-actions\" method=\"dialog\">\n    <button class=\"play-button\" type=\"submit\" aria-keyshortcuts=\"F\" autofocus=\"\">閉じる</button>\n  </form>\n</dialog>\n<dialog id=\"mission-evolution\" class=\"mission-evolution\" data-bgm=\"evolution\" aria-labelledby=\"mission-evolution-name\">\n  <div class=\"mission-evolution-stage\">\n    <canvas width=\"960\" height=\"540\" aria-hidden=\"true\"></canvas>\n    <header><p id=\"mission-evolution-place\"></p><p>故郷の特別ミッション</p></header>\n    <div class=\"mission-evolution-caption\" aria-live=\"polite\" aria-atomic=\"true\">\n      <h2 id=\"mission-evolution-name\"></h2><p id=\"mission-evolution-level\"></p>\n    </div>\n  </div>\n  <div class=\"mission-whiteout\" aria-hidden=\"true\"></div>\n  <button class=\"play-button\" type=\"button\" autofocus=\"\">演出をスキップ</button>\n</dialog>\n<dialog class=\"play-dialog\" id=\"strategy-dialog\" aria-labelledby=\"strategy-title\">\n  <header class=\"play-dialog-head\"><h2 id=\"strategy-title\">攻略のおすすめ</h2></header>\n  <div class=\"play-dialog-body\">\n    <div id=\"strategy-types\"></div>\n    <div id=\"strategy-roles\"></div>\n    <div id=\"strategy-pick\"></div>\n    <p id=\"strategy-action\"></p>\n  </div>\n  <form class=\"play-dialog-actions\" method=\"dialog\">\n    <button class=\"play-button\" aria-keyshortcuts=\"F\" autofocus=\"\">戦闘結果に戻る</button>\n    <a class=\"play-button primary\" id=\"strategy-team\" aria-keyshortcuts=\"3\" hidden=\"\">編成を見直す</a>\n    <button class=\"play-button primary\" id=\"strategy-retry\" type=\"button\" aria-keyshortcuts=\"H\">再挑戦</button>\n  </form>\n</dialog>\n<dialog class=\"play-dialog\" id=\"battle-guide\" data-bgm=\"briefing\" aria-labelledby=\"battle-guide-title\">\n  <header class=\"play-dialog-head\"><h2 id=\"battle-guide-title\">拠点攻略の指令</h2></header>\n  <div class=\"play-dialog-body\">\n    <ol class=\"guide-notes\">\n      <li><strong>文字を打って出撃</strong><p>お題のローマ字を入力。正しい1打でコストが18増え、オート召喚で味方が出撃します。敵拠点のHPを0にすると勝利です。</p></li>\n      <li><strong>正確に打って号令を出す</strong><p>指揮ゲージは1語で＋1、ノーミスで＋2。満タンで ↑ を押すと総攻撃、↓ を押すと補給を発令できます。</p></li>\n      <li><strong>送り出す部隊を選ぶ</strong><p>指揮ゲージの下にある3マス、←・→、または Shift＋J・K・L で出撃戦略を選べます。バランスは前列が整うと高コスト寄りになります。オート召喚のオン・オフは Shift＋H。味方のカードからは個別に召喚できます。</p></li>\n    </ol>\n  </div>\n  <footer class=\"play-dialog-actions\">\n    <button class=\"play-button\" id=\"guide-auto\" aria-keyshortcuts=\"A\" type=\"button\">画面キーで始める</button>\n    <button class=\"play-button primary\" id=\"guide-type\" aria-keyshortcuts=\"S\" type=\"button\" autofocus=\"\">タイピングで始める</button>\n  </footer>\n</dialog>\n<dialog class=\"play-dialog\" id=\"battle-details\" data-bgm=\"pause\" aria-labelledby=\"battle-details-title\">\n  <header class=\"play-dialog-head\"><h2 id=\"battle-details-title\">戦況・設定</h2><form method=\"dialog\"><button class=\"play-button\" type=\"submit\" autofocus=\"\">閉じる</button></form></header>\n  <div class=\"play-dialog-body\">\n    <div class=\"detail-tabs\" role=\"group\" aria-label=\"表示する項目\">\n      <button class=\"play-button\" type=\"button\" aria-controls=\"battle-options\" aria-pressed=\"true\">対戦設定</button>\n      <button class=\"play-button\" type=\"button\" aria-controls=\"battle-log\" aria-pressed=\"false\">戦況</button>\n      <button class=\"play-button\" type=\"button\" aria-controls=\"battle-effects\" aria-pressed=\"false\">相性演出</button>\n      <button class=\"play-button\" type=\"button\" aria-controls=\"battle-roles\" aria-pressed=\"false\">能力値</button>\n    </div>\n    <section class=\"panel settings\" id=\"battle-options\" aria-label=\"対戦条件\">\n      <div class=\"plans\">\n        <label id=\"ally-plan-label\">味方の編成<select id=\"ally-plan\" disabled=\"\"></select></label>\n        <label id=\"enemy-plan-label\">敵の編成<select id=\"enemy-plan\" disabled=\"\"></select></label>\n        <label id=\"mode-label\"><span id=\"battle-mode-label\">味方の出撃</span><select id=\"deploy-mode\" disabled=\"\"><option value=\"auto\">自動</option><option value=\"manual\">手動</option></select></label>\n        <label>ゲーム音量 <input id=\"battle-volume\" type=\"range\" min=\"0\" max=\"100\" value=\"60\"></label>\n        <label id=\"guide-position-label\" hidden=\"\">指令の位置 <select id=\"guide-position\"><option value=\"field\">戦場の左下</option><option value=\"side\">右サイドパネル</option></select></label>\n      </div>\n      <button class=\"play-button\" type=\"button\" data-player-switch=\"\" aria-keyshortcuts=\"U\" aria-haspopup=\"dialog\" hidden=\"\">ユーザー切替</button>\n      <details class=\"custom\" id=\"sandbox-custom\">\n        <summary>味方の編成をカスタマイズ</summary>\n        <div class=\"custom-fields\" id=\"custom-fields\"></div>\n        <p id=\"custom-error\" role=\"status\" hidden=\"\"></p>\n      </details>\n      <div class=\"enemy-deck\"><h2 id=\"enemy-deck-label\">敵の編成</h2><ul class=\"deck\" id=\"enemy-deck\"></ul></div>\n    </section>\n    <section class=\"panel\" id=\"battle-log\" aria-labelledby=\"log-title\" hidden=\"\">\n      <div class=\"panel-head\"><h2 id=\"log-title\">戦況</h2><p class=\"bank\"><span>敵コスト</span> <output id=\"enemy-cost\"></output></p></div>\n      <p id=\"last-hit\" class=\"last-hit\">会敵すると最新の一撃がここに表示されます。</p>\n      <p id=\"role-usage\" class=\"role-usage\"></p>\n      <ul class=\"log\" id=\"events\"></ul>\n    </section>\n    <section class=\"panel effects\" id=\"battle-effects\" aria-labelledby=\"effects-title\" hidden=\"\">\n      <h2 id=\"effects-title\">相性エフェクトの見本</h2>\n      <div id=\"impact-buttons\" role=\"group\" aria-label=\"相性ごとのエフェクトを再生\"></div>\n    </section>\n    <section class=\"panel role-table\" id=\"battle-roles\" aria-labelledby=\"battle-roles-title\" hidden=\"\">\n      <h2 id=\"battle-roles-title\">10役割の能力値</h2>\n      <div class=\"table-wrap\" tabindex=\"0\" role=\"region\" aria-label=\"10役割の能力値\">\n        <table>\n          <thead><tr><th scope=\"col\">役割</th><th scope=\"col\">体力</th><th scope=\"col\">威力</th><th scope=\"col\">射程</th><th scope=\"col\">移動速度</th><th scope=\"col\">初撃 / 最短周期</th><th scope=\"col\">出撃費</th><th scope=\"col\">再出撃</th><th scope=\"col\">特徴</th></tr></thead>\n          <tbody id=\"roles\"></tbody>\n        </table>\n      </div>\n    </section>\n  </div>\n</dialog>\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n<script id=\"typing-rules\" type=\"application/json\">{\"schemaVersion\":\"1.0.0\",\"inputRuleVersion\":\"romaji-1.0.0\",\"title\":\"ことば便 ローマ字受理規則\",\"normalization\":{\"input\":\"ascii_lowercase\",\"reading\":\"none\"},\"tables\":{\"basic\":{\"あ\":[\"a\"],\"い\":[\"i\",\"yi\"],\"う\":[\"u\",\"wu\",\"whu\"],\"え\":[\"e\"],\"お\":[\"o\"],\"か\":[\"ka\",\"ca\"],\"き\":[\"ki\"],\"く\":[\"ku\",\"cu\",\"qu\"],\"け\":[\"ke\"],\"こ\":[\"ko\",\"co\"],\"さ\":[\"sa\"],\"し\":[\"si\",\"shi\",\"ci\"],\"す\":[\"su\"],\"せ\":[\"se\",\"ce\"],\"そ\":[\"so\"],\"た\":[\"ta\"],\"ち\":[\"ti\",\"chi\"],\"つ\":[\"tu\",\"tsu\"],\"て\":[\"te\"],\"と\":[\"to\"],\"な\":[\"na\"],\"に\":[\"ni\"],\"ぬ\":[\"nu\"],\"ね\":[\"ne\"],\"の\":[\"no\"],\"は\":[\"ha\"],\"ひ\":[\"hi\"],\"ふ\":[\"hu\",\"fu\"],\"へ\":[\"he\"],\"ほ\":[\"ho\"],\"ま\":[\"ma\"],\"み\":[\"mi\"],\"む\":[\"mu\"],\"め\":[\"me\"],\"も\":[\"mo\"],\"や\":[\"ya\"],\"ゆ\":[\"yu\"],\"よ\":[\"yo\"],\"ら\":[\"ra\"],\"り\":[\"ri\"],\"る\":[\"ru\"],\"れ\":[\"re\"],\"ろ\":[\"ro\"],\"わ\":[\"wa\"],\"を\":[\"wo\"],\"が\":[\"ga\"],\"ぎ\":[\"gi\"],\"ぐ\":[\"gu\"],\"げ\":[\"ge\"],\"ご\":[\"go\"],\"ざ\":[\"za\"],\"じ\":[\"zi\",\"ji\"],\"ず\":[\"zu\"],\"ぜ\":[\"ze\"],\"ぞ\":[\"zo\"],\"だ\":[\"da\"],\"ぢ\":[\"di\"],\"づ\":[\"du\"],\"で\":[\"de\"],\"ど\":[\"do\"],\"ば\":[\"ba\"],\"び\":[\"bi\"],\"ぶ\":[\"bu\"],\"べ\":[\"be\"],\"ぼ\":[\"bo\"],\"ぱ\":[\"pa\"],\"ぴ\":[\"pi\"],\"ぷ\":[\"pu\"],\"ぺ\":[\"pe\"],\"ぽ\":[\"po\"],\"ゔ\":[\"vu\"],\"ー\":[\"-\"],\"ぁ\":[\"xa\",\"la\"],\"ぃ\":[\"xi\",\"li\"],\"ぅ\":[\"xu\",\"lu\"],\"ぇ\":[\"xe\",\"le\"],\"ぉ\":[\"xo\",\"lo\"],\"ゃ\":[\"xya\",\"lya\"],\"ゅ\":[\"xyu\",\"lyu\"],\"ょ\":[\"xyo\",\"lyo\"],\"っ\":[\"xtu\",\"ltu\",\"xtsu\",\"ltsu\"]},\"yoon\":{\"きゃ\":[\"kya\"],\"きゅ\":[\"kyu\"],\"きょ\":[\"kyo\"],\"ぎゃ\":[\"gya\"],\"ぎゅ\":[\"gyu\"],\"ぎょ\":[\"gyo\"],\"にゃ\":[\"nya\"],\"にゅ\":[\"nyu\"],\"にょ\":[\"nyo\"],\"ひゃ\":[\"hya\"],\"ひゅ\":[\"hyu\"],\"ひょ\":[\"hyo\"],\"びゃ\":[\"bya\"],\"びゅ\":[\"byu\"],\"びょ\":[\"byo\"],\"ぴゃ\":[\"pya\"],\"ぴゅ\":[\"pyu\"],\"ぴょ\":[\"pyo\"],\"みゃ\":[\"mya\"],\"みゅ\":[\"myu\"],\"みょ\":[\"myo\"],\"りゃ\":[\"rya\"],\"りゅ\":[\"ryu\"],\"りょ\":[\"ryo\"],\"しゃ\":[\"sya\",\"sha\"],\"しゅ\":[\"syu\",\"shu\"],\"しょ\":[\"syo\",\"sho\"],\"ちゃ\":[\"tya\",\"cya\",\"cha\"],\"ちゅ\":[\"tyu\",\"cyu\",\"chu\"],\"ちょ\":[\"tyo\",\"cyo\",\"cho\"],\"じゃ\":[\"zya\",\"jya\",\"ja\"],\"じゅ\":[\"zyu\",\"jyu\",\"ju\"],\"じょ\":[\"zyo\",\"jyo\",\"jo\"],\"ぢゃ\":[\"dya\"],\"ぢゅ\":[\"dyu\"],\"ぢょ\":[\"dyo\"]},\"foreign\":{\"いぇ\":[\"ye\"],\"うぃ\":[\"wi\"],\"うぇ\":[\"we\"],\"うぉ\":[\"who\"],\"しぇ\":[\"sye\",\"she\"],\"じぇ\":[\"zye\",\"je\",\"jye\"],\"ちぇ\":[\"tye\",\"che\",\"cye\"],\"てぃ\":[\"thi\"],\"てゅ\":[\"thu\"],\"でぃ\":[\"dhi\"],\"でゅ\":[\"dhu\"],\"ふぁ\":[\"fa\"],\"ふぃ\":[\"fi\"],\"ふぇ\":[\"fe\"],\"ふぉ\":[\"fo\"],\"ふゅ\":[\"fyu\"],\"ゔぁ\":[\"va\"],\"ゔぃ\":[\"vi\"],\"ゔぇ\":[\"ve\"],\"ゔぉ\":[\"vo\"],\"ゔゅ\":[\"vyu\"]}},\"nasal\":{\"kana\":\"ん\",\"always\":[\"nn\",\"n'\",\"xn\"],\"contextPrefix\":\"n\",\"blockedNextInitials\":[\"a\",\"i\",\"u\",\"e\",\"o\",\"y\"]},\"sokuon\":{\"kana\":\"っ\",\"blockedNextInitials\":[\"a\",\"i\",\"u\",\"e\",\"o\",\"n\"],\"tPrefixBefore\":[\"chi\",\"cha\",\"chu\",\"cho\",\"che\"],\"tPrefix\":\"t\"},\"composition\":{\"allowSeparateKanaInput\":true,\"preSplitByLongestMatch\":false,\"contextRuleAppliesToFollowingEdge\":true},\"contentRestrictions\":{\"forbiddenReadingChars\":[\"ゐ\",\"ゑ\",\"ゎ\",\"ヵ\",\"ヶ\",\"ゝ\",\"ゞ\",\"々\"],\"forbidConsecutiveSokuon\":true,\"forbidTerminalSokuon\":true,\"relaxedForbiddenChars\":[\"ん\",\"っ\",\"ぁ\",\"ぃ\",\"ぅ\",\"ぇ\",\"ぉ\",\"ゃ\",\"ゅ\",\"ょ\",\"ー\"]},\"tagOrder\":[\"n\",\"sokuon\",\"yoon\",\"long_mark\",\"foreign\"],\"tagDescriptions\":{\"n\":\"読み内の「ん」の出現\",\"sokuon\":\"読み内の「っ」の出現\",\"yoon\":\"tables.yoonにある基本拗音ペアの出現\",\"long_mark\":\"読み内の長音記号「ー」の入力を対象とし、音声学上の長さを表さない。\",\"foreign\":\"tables.foreignにある外来音ペアの出現\"},\"canonicalLengthDefinition\":\"読み位置を節点とする全受理辺のDAGで、末端までの最短ASCII打鍵数を求める。\",\"guideDefinition\":\"ガイドは受理経路の一例。語のデータに単一の正解ローマ字列を保存しない。\"}</script>\n\n\n<template id=\"campaign-screen\" data-players=\"battle\"></template>\n\n\n\n"}, function* (screenLife) {
"use strict";
const {location, history, requestAnimationFrame, cancelAnimationFrame, setTimeout, clearTimeout, ResizeObserver} = screenLife;
"use strict";

const campaignLevels = {
  japan: {name: "日本", count: 47, offset: 0, firstEnemy: 1, lastEnemy: 20, allyCap: 30},
  usa: {name: "アメリカ", count: 50, offset: 47, firstEnemy: 21, lastEnemy: 40, allyCap: 50},
  eu: {name: "ヨーロッパ", count: 45, offset: 97, firstEnemy: 41, lastEnemy: 60, allyCap: 70},
  asia: {name: "アジア", count: 46, offset: 142, firstEnemy: 61, lastEnemy: 80, allyCap: 90},
};
const campaignCountries = Object.keys(campaignLevels);
const maxCampaignExperience = 1e9;
function savedFront(progress, country) {
  return country === "japan" ? progress : progress?.[country];
}
function clearedFront(progress, country) {
  const cleared = new Set(savedFront(progress, country)?.cleared);
  if (cleared.size !== campaignLevels[country].count) return false;
  // US stages use the 50 state FIPS codes, with gaps for non-state entries.
  const limit = country === "usa" ? 56 : campaignLevels[country].count;
  for (const id of cleared) {
    if (!Number.isInteger(id) || id < 1 || id > limit) return false;
    if (country === "usa" && [3, 7, 11, 14, 43, 52].includes(id)) return false;
  }
  return true;
}
function activeCountry(progress) {
  return campaignCountries.find(country => !clearedFront(progress, country)) ?? campaignCountries.at(-1);
}
function frontUnlocked(progress, country) {
  return campaignCountries.indexOf(country) <= campaignCountries.indexOf(activeCountry(progress));
}

// 地方ボスの拠点IDに増援回数を割り当てる。
const bossWavesByArea = {
  japan: {40: 1, 34: 1, 36: 2, 24: 2, 22: 3, 9: 3, 2: 2, 1: 4},
  usa: {42: 1, 38: 2, 48: 2, 53: 3, 2: 2, 15: 4},
  eu: {5: 1, 9: 2, 15: 2, 20: 2, 24: 3, 28: 3, 45: 4},
  asia: {10: 1, 17: 2, 22: 2, 31: 2, 36: 3, 42: 3, 46: 4},
};

function bossWaveCount(stage) {
  return stage?.boss ? bossWavesByArea[stage.country]?.[stage.id] ?? 1 : 0;
}

function stageVictoryXp(stage) {
  const waves = bossWaveCount(stage);
  return waves ? Math.round(stage.xp * waves * 0.75) : stage.xp;
}

const validExerciseDay = day => typeof day === "string" && /^\d{4}-\d{2}-\d{2}$/.test(day);

function readExerciseDays(saved) {
  const exerciseDays = {};
  const integer = (value, max = Number.MAX_SAFE_INTEGER) => Number.isSafeInteger(value) && value >= 0 && value <= max ? value : 0;
  function saveDay(day, entry) {
    if (!validExerciseDay(day) || !entry || typeof entry !== "object") return;
    exerciseDays[day] = {
      day, best: entry.best === undefined ? undefined : integer(entry.best, 1e7), won: entry.won === true,
      baseTpm: Number.isFinite(entry.baseTpm) && entry.baseTpm >= 0 ? entry.baseTpm : undefined,
      losses: integer(entry.losses), attempts: integer(entry.attempts),
    };
  }
  const legacy = saved.exercise;
  saveDay(legacy?.day, legacy);
  for (const [day, entry] of Object.entries(saved.exerciseDays ?? {})) saveDay(day, entry);
  const exerciseLegacyDay = validExerciseDay(saved.exerciseLegacyDay) ? saved.exerciseLegacyDay
    : validExerciseDay(legacy?.day) ? legacy.day : undefined;
  return {exerciseDays, exerciseLegacyDay};
}

function exerciseProgressForDay(progress, day) {
  return progress.exerciseDays[day] ?? {day, won: false, losses: 0, attempts: 0};
}

function exerciseRewardMultiplier(progress, day) {
  const minimum = 1.5;
  if (day < progress.exerciseLegacyDay) return minimum;
  return Math.max(minimum, 5 - 0.5 * exerciseProgressForDay(progress, day).attempts);
}

function exerciseRewardXp(progress, multiplier, stages = commandData.stages) {
  let highest;
  for (const stage of stages) {
    if (stage.number > (highest?.number ?? 0) && savedFront(progress, stage.country)?.cleared?.includes(stage.id)) {
      highest = stage;
    }
  }
  return Math.min((highest?.xp ?? 0) * multiplier, maxCampaignExperience - (progress.experience ?? 0));
}

function allyLevelCap(progress) {
  return campaignLevels[activeCountry(progress)].allyCap;
}

function allyLevel(trainedLevel, cap) {
  return Number.isSafeInteger(trainedLevel) && trainedLevel > 0 ? Math.min(trainedLevel, cap) : 1;
}

function hometownMission(progress, unit) {
  if (!progress?.members.includes(unit)) return null;
  const origin = commandData.stages.find(stage => stage.recruit === unit);
  const nextLevel = CharacterEvolution.lines[unit - 1]?.levels[1];
  if (!origin || !nextLevel || !frontUnlocked(progress, origin.country) ||
      !savedFront(progress, origin.country)?.cleared.includes(origin.id) ||
      nextLevel > allyLevelCap(progress) || progress.levels[unit] >= nextLevel) return null;
  return {unit, origin, level: nextLevel - 1, nextLevel};
}

function claimHometownVictory(progress, unit) {
  const mission = hometownMission(progress, unit);
  if (!mission || progress.levels[unit] !== mission.level) return false;
  progress.levels[unit] = mission.nextLevel;
  progress.experience += stageVictoryXp(mission.origin);
  return true;
}

function enemyLevelLabel(average) {
  return "敵平均 Lv." + average.toLocaleString("ja-JP", {maximumFractionDigits: 1});
}

function campaignCountry() {
  const selected = document.body.dataset.country ?? new URLSearchParams(location.search).get("country");
  return campaignCountries.includes(selected) ? selected : "japan";
}

function campaignFront(progress) {
  const country = activeCountry(progress);
  const stages = commandData.stages.filter(stage => stage.country === country);
  const saved = savedFront(progress, country);
  const cleared = Array.isArray(saved?.cleared) ? saved.cleared : [];
  const nextBase = stages.find(stage => !cleared.includes(stage.id)) ?? stages.at(-1);
  return {country, stages, nextBase};
}

function campaignStages({prefectures, areas = prefectures, regions, gates, starters}, country = "japan") {
  const names = new Map(areas.map(({id, name}) => [id, name]));
  const recruits = new Map(gates.map(({id, guard}) => [id, guard.id]));
  const stages = regions.flatMap(({name: region, ids}) => ids.map((id, index) => ({
    id, name: names.get(id), region, boss: index === ids.length - 1, recruit: recruits.get(id),
  })));
  const {firstEnemy, lastEnemy} = campaignLevels[country];
  return stages.map((stage, index) => {
    const number = index + 1 + campaignLevels[country].offset;
    const guards = stages.slice(Math.max(0, index - 4), index + 1).map(entry => entry.recruit).reverse();
    const ids = country !== "japan" && guards.length < 5 ? guards.concat(starters.slice(0, 5 - guards.length).map(unit => unit.id)) : guards;
    const target = firstEnemy + (lastEnemy - firstEnemy) * index / Math.max(1, stages.length - 1);
    const total = Math.round(target * ids.length);
    const base = Math.floor(total / ids.length);
    const extra = total % ids.length;
    return {
      ...stage, country, number, frontNumber: index + 1, averageEnemyLevel: total / ids.length,
      xp: 220 + (number - 1) * 30 + (stage.boss ? 90 : 0),
      enemies: ids.map((id, slot) => ({id, level: base + (slot < extra ? 1 : 0)})),
    };
  });
}

function stageAvailable(stages, id, cleared) {
  const index = stages.findIndex(stage => stage.id === id);
  return index === 0 || index > 0 && (cleared.includes(id) || cleared.includes(stages[index - 1].id));
}

const typingPaceMinSeconds = 15;
const typingPaceMinVariance = 9;
const typingPaceMaxVariance = 360;
const typingPaceMaxDrift = 10;

function readTypingPace(saved) {
  const validTpm = value => Number.isFinite(value) && value >= 0 && value <= Number.MAX_SAFE_INTEGER * 4;
  if (validTpm(saved?.tpm) && Number.isFinite(saved.variance) && Number.isFinite(saved.drift)) {
    return {tpm: saved.tpm,
      variance: Math.min(typingPaceMaxVariance, Math.max(typingPaceMinVariance, saved.variance)),
      drift: Math.min(typingPaceMaxDrift, Math.max(-typingPaceMaxDrift, saved.drift))};
  }
  if (Array.isArray(saved?.samples) && saved.samples.length <= 2 && saved.samples.every(validTpm)) {
    return {samples: saved.samples};
  }
}

function updateTypingPace(pace, correct, seconds) {
  if (!Number.isSafeInteger(correct) || correct < 0 || !Number.isFinite(seconds) || seconds < typingPaceMinSeconds) return pace;
  const observation = correct * 60 / seconds;
  if (pace?.tpm === undefined) {
    const samples = [...(pace?.samples ?? []), observation];
    if (samples.length < 3) return {samples};
    samples.sort((a, b) => a - b);
    return {tpm: samples[1], variance: 64, drift: 0};
  }

  const gate = 2.5;
  const residual = observation - pace.tpm;
  const drift = pace.drift * 0.8;
  const observationVariance = Math.max(36, 5400 / seconds);
  const adapting = Math.abs(drift) >= 5 && Math.sign(drift) === Math.sign(residual);
  const processVariance = adapting ? Math.max(900, (residual / gate) ** 2) : 9;
  const predictedVariance = pace.variance + processVariance;
  const totalVariance = predictedVariance + observationVariance;
  const standardized = residual / Math.sqrt(totalVariance);
  if (Math.abs(standardized) <= gate) {
    const gain = predictedVariance / totalVariance;
    const variance = (1 - gain) * predictedVariance;
    return {tpm: pace.tpm + gain * residual,
      variance: Math.min(typingPaceMaxVariance, Math.max(typingPaceMinVariance, variance)), drift};
  }

  const contribution = Math.sign(standardized) * Math.min(Math.abs(standardized), 3.5);
  return {...pace, drift: Math.min(typingPaceMaxDrift, Math.max(-typingPaceMaxDrift, drift + contribution))};
}

function openCampaign(starters = []) {
  const player = GamePlayers.active;
  if (!player) return null;
  const url = new URL(location.href);
  const country = campaignCountry();
  const stageId = Number(url.searchParams.get("stage"));
  const positive = (value, max) => Number.isSafeInteger(value) && value > 0 && value <= max;
  const list = (value, max) => Array.isArray(value) ? [...new Set(value.filter(id => positive(id, max)))] : [];
  const integer = (value, max) => positive(value, max) ? value : 0;

  function readFront(saved, ids) {
    const cleared = Array.isArray(saved?.cleared) ? [...new Set(saved.cleared.filter(id => ids.has(id)))] : [];
    const records = {};
    for (const id of cleared) {
      const record = saved.records?.[id];
      if (record) records[id] = {precision: record.precision === true, command: record.command === true,
        kpm: integer(record.kpm, 99999), accuracy: integer(record.accuracy, 100)};
    }
    return {cleared, records};
  }
  const frontIds = Object.fromEntries(campaignCountries.map(key => [key, new Set()]));
  for (const stage of commandData.stages) frontIds[stage.country].add(stage.id);
  function otherFronts(saved) {
    return Object.fromEntries(campaignCountries.slice(1).map(key => [key, readFront(saved?.[key], frontIds[key])]));
  }
  function parse(saved) {
    try {
      if (!saved || !Number.isSafeInteger(saved.revision) || saved.revision < 0) return null;
      const members = [...new Set([...starters, ...list(saved.members, 200)])];
      const assigned = new Set();
      const slots = Array.from({length: 5}, (_, index) => {
        const id = saved.slots?.[index];
        if (!members.includes(id) || assigned.has(id)) return null;
        assigned.add(id);
        return id;
      });
      const guide = saved.sortieGuide;
      return {
        revision: saved.revision, members, slots, ...readFront(saved, frontIds.japan), ...otherFronts(saved),
        sortieGuide: guide && frontIds[guide.country]?.has?.(guide.id) &&
          Array.isArray(guide.enemies) && guide.enemies.length > 0 && guide.enemies.every(text => typeof text === "string") &&
          ["types", "roles", "pick"].every(key => typeof guide[key] === "string") ? guide : null,
        seen: list(saved.seen, 200), experience: positive(saved.experience, maxCampaignExperience) ? saved.experience : 0,
        levels: Object.fromEntries(members.filter(id => positive(saved.levels?.[id], 999))
          .map(id => [id, saved.levels[id]])),
        mapGuide: saved.mapGuide === true, battleGuide: saved.battleGuide === true,
        volume: Number.isFinite(saved.volume) ? Math.min(1, Math.max(0, saved.volume)) : .6,
        touchKeys: typeof saved.touchKeys === "boolean" ? saved.touchKeys : null,
        guidePosition: saved.guidePosition === "side" ? "side" : "field",
        levelGrowth: saved.levelGrowth === "legacy" ? "legacy" : "curve",
        typingPace: readTypingPace(saved.typingPace),
        ...readExerciseDays(saved),
      };
    } catch {
      return null;
    }
  }

  const name = GamePlayers.get(player).name;
  function readStored() {
    return parse(GamePlayers.get(player)?.progress);
  }
  const stored = readStored();
  const state = stored ?? {
    revision: 0, members: [...starters], slots: [...starters], cleared: [], seen: [],
    levels: {}, experience: 0, mapGuide: false, battleGuide: false, records: {}, ...otherFronts(null),
    volume: .6, touchKeys: null, guidePosition: "field", levelGrowth: "curve", exerciseDays: {},
  };

  function persist() {
    GamePlayers.put(player, {name, progress: state});
  }
  if (!stored && state.members.length) persist();
  function sync() {
    const newest = readStored();
    if (!newest || newest.revision <= state.revision) return false;
    Object.assign(state, newest);
    return true;
  }
  function save() {
    state.experience = Math.min(state.experience, maxCampaignExperience);
    state.revision++;
    persist();
    GamePlayers.tag(url.searchParams, player, {name, progress: state});
    try { history.replaceState(history.state, "", url); } catch { /* Links carry the new state. */ }
  }

  function href(target, id = stageId, extra = {}, hash = "") {
    const {country: destination = country, ...options} = extra;
    const params = new URLSearchParams({stage: id, ...options});
    if (destination !== "japan") params.set("country", destination);
    GamePlayers.tag(params, player, {name, progress: state});
    if (destination === country && !params.has("view") && id === stageId && url.searchParams.has("view")) params.set("view", url.searchParams.get("view"));
    return target + "?" + params + hash;
  }

  return {stageId, country, mapFile: country + "-stage-map.html", get front() { return savedFront(state, country); }, state, save, sync, href};
}

if (typeof module !== "undefined") module.exports = {campaignCountries, campaignStages, stageAvailable, allyLevelCap, allyLevel, bossWaveCount, updateTypingPace, exerciseRewardXp, exerciseRewardMultiplier, readExerciseDays};

function screenListen(target, event, callback, options) {
  if (typeof screenLife !== "undefined") {
    options = {...(typeof options === "boolean" ? {capture: options} : options), signal: screenLife.signal};
  }
  target.addEventListener(event, callback, options);
}

;
"use strict";

const LevelGrowth = (() => {
  const curveId = "micro31_0.44";
  const curve = {
    hp: {
      h0: 14.40338798,
      slope: 0.04557889,
      steps: [
        [18, 3, 0.54861773],
        [31, 3, 0.22871967199999998],
        [59, 5, 0.92],
        [72, 4, 0.52482114],
      ],
    },
    power: {
      h0: 13.29499002,
      slope: 0,
      steps: [
        [18, 3, 0.83981392],
        [31, 3, 0.28348720000000005],
        [59, 5, 0.92],
        [70, 2, 0.44],
      ],
    },
  };

  function smoothIntegral(level, center, halfWidth) {
    const a = center - halfWidth;
    const b = center + halfWidth;
    if (level <= a) return 0;
    if (level >= b) return level - center;
    const u = (level - a) / (2 * halfWidth);
    return 2 * halfWidth * u * u * u * (1 - 0.5 * u);
  }

  function convexNoWaveGrowth(spec) {
    const {h0, slope, steps} = spec;
    let rate = slope;
    const changed = steps.map(([c, w, s]) => {
      const d = s - rate;
      rate = s;
      return [c, w, d];
    });
    const inv = x => 1 / (h0 + slope * (x - 1) + changed.reduce((z, [c, w, d]) => z + d * smoothIntegral(x, c, w), 0));
    const q = [0.861136311594053, 0.339981043584856];
    const weights = [0.347854845137454, 0.652145154862546];
    function integral(a, b) {
      const m = (a + b) / 2;
      const h = (b - a) / 2;
      return h * q.reduce((z, x, i) => z + weights[i] * (inv(m - h * x) + inv(m + h * x)), 0);
    }
    const xs = [...new Set([
      ...Array.from({length: 197}, (_, i) => 1 + 0.5 * i),
      ...steps.flatMap(([c, w]) => [c - w, c + w]),
    ])].sort((a, b) => a - b);
    const acc = [0];
    for (let j = 1; j < xs.length; j++) acc.push(acc[j - 1] + integral(xs[j - 1], xs[j]));
    return level => {
      const x = Math.min(99, Math.max(1, level));
      let a = 0;
      let b = xs.length - 1;
      while (a < b) {
        const m = (a + b + 1) >> 1;
        if (xs[m] <= x) a = m;
        else b = m - 1;
      }
      return Math.exp(acc[a] + integral(xs[a], x));
    };
  }

  const hp = convexNoWaveGrowth(curve.hp);
  const power = convexNoWaveGrowth(curve.power);
  const table = Object.freeze(Array.from({length: 99}, (_, i) => Object.freeze({hp: hp(i + 1), power: power(i + 1)})));

  function normalizeMode(mode) {
    return mode === "legacy" ? "legacy" : "curve";
  }

  function levelMultipliers(level, mode = "curve") {
    const safe = Number.isFinite(level) ? Math.max(1, Math.round(level)) : 1;
    if (normalizeMode(mode) === "legacy") {
      const ratio = (safe + 9) / 10;
      return {hp: ratio, power: ratio};
    }
    return table[Math.min(99, safe) - 1];
  }

  function statAtLevel(base, level, stat = "hp", mode = "curve") {
    const g = levelMultipliers(level, mode);
    return Math.round(base * (stat === "power" ? g.power : g.hp));
  }

  function statsAtLevel(baseHp, basePower, level, mode = "curve") {
    const g = levelMultipliers(level, mode);
    return {hp: Math.round(baseHp * g.hp), power: Math.round(basePower * g.power)};
  }

  return {curveId, normalizeMode, levelMultipliers, statAtLevel, statsAtLevel};
})();
if (typeof module !== "undefined") module.exports = LevelGrowth;

;
"use strict";

const FieldOrders = (() => {
  const words = lines => lines.trim().split(/\s+/).map(pair => pair.split("/"));
  const short = words(`
    前へ/まえへ 守れ/まもれ 進め/すすめ 合図/あいず 盾/たて 旗/はた
    門/もん 援護/えんご 部隊/ぶたい 前線/ぜんせん 指揮/しき 作戦/さくせん
    補給/ほきゅう 集合/しゅうごう 守備/しゅび 交代/こうたい 照準/しょうじゅん
    点呼/てんこ 確保/かくほ 待機/たいき 攻勢/こうせい 増援/ぞうえん
    止まれ/とまれ 戻れ/もどれ 急げ/いそげ 入れ/はいれ 伏せろ/ふせろ 走れ/はしれ
    横へ/よこへ 奥へ/おくへ 上へ/うえへ 手前/てまえ 左側/ひだりがわ 右側/みぎがわ
    見張り/みはり 探れ/さぐれ 避けろ/よけろ 直進/ちょくしん 半歩/はんぽ 一歩/いっぽ
    敵影/てきえい 橋/はし 堀/ほり 溝/みぞ 岸/きし 丘/おか
    尾根/おね 峠/とうげ 崖/がけ 谷/たに 岩場/いわば 平地/へいち
    目印/めじるし 裏道/うらみち 近道/ちかみち 脇道/わきみち 通路/つうろ 広場/ひろば
    敵陣/てきじん 味方/みかた 伝令/でんれい 斥候/せっこう 兵士/へいし 隊長/たいちょう
    地図/ちず 手旗/てばた 煙/けむり 柵/さく 鐘/かね 笛/ふえ
    船/ふね 荷/に 水場/みずば 水筒/すいとう 兵糧/ひょうろう 毛布/もうふ
    日没/にちぼつ 夜明け/よあけ 夕暮れ/ゆうぐれ 朝霧/あさぎり 追い風/おいかぜ 小雨/こさめ
    号令/ごうれい 呼吸/こきゅう 無線/むせん 敬礼/けいれい 報告/ほうこく 方角/ほうがく
    出発/しゅっぱつ 到着/とうちゃく 退却/たいきゃく 進路/しんろ 警戒/けいかい 潜伏/せんぷく
    平穏/へいおん 無事/ぶじ 空き/あき 死角/しかく 余力/よりょく 全員/ぜんいん
  `);
  const field = words(`
    隊列を組め/たいれつをくめ 持ち場につけ/もちばにつけ 信号を送れ/しんごうをおくれ
    門を開け/もんをあけ 旗を掲げろ/はたをかかげろ 橋を守れ/はしをまもれ
    援護を頼む/えんごをたのむ 道を開け/みちをひらけ 前列を交代/ぜんれつをこうたい
    報告を待つ/ほうこくをまつ 陣形を保て/じんけいをたもて 合図を待て/あいずをまて
    右へ展開/みぎへてんかい 左へ展開/ひだりへてんかい 予備隊を呼べ/よびたいをよべ
    次の部隊へ/つぎのぶたいへ 通信良好/つうしんりょうこう 配置完了/はいちかんりょう
    三歩後ろへ/さんぽうしろへ 岩陰まで/いわかげまで 川の向こうへ/かわのむこうへ 列の外へ/れつのそとへ 橋のたもとへ/はしのたもとへ
    歩調を合わせて/ほちょうをあわせて 砂利に注意/じゃりにちゅうい 段差あり/だんさあり 足元よし/あしもとよし 足場は安定/あしばはあんてい
    静かに移動/しずかにいどう 駆け足で通過/かけあしでつうか 道なりに進む/みちなりにすすむ 坂道を下る/さかみちをくだる 左から回る/ひだりからまわる
    右手に川/みぎてにかわ 左手に林/ひだりてにはやし 先に分かれ道/さきにわかれみち ここから上り/ここからのぼり あと少し/あとすこし
    今は動くな/いまはうごくな 灯りを消すな/あかりをけすな 列から離れるな/れつからはなれるな 前を塞ぐな/まえをふさぐな 足跡を追うな/あしあとをおうな
    水を分け合う/みずをわけあう 荷を預かる/にをあずかる 明かりをともす/あかりをともす 合流地点で休む/ごうりゅうちてんでやすむ 余った縄を回収/あまったなわをかいしゅう
    急がず整列/いそがずせいれつ 予備の旗を用意/よびのはたをようい 橋の前で整列/はしのまえでせいれつ 雨具を確認/あまぐをかくにん 入口に目印/いりぐちにめじるし
    全員そろった/ぜんいんそろった 風向きが変わった/かざむきがかわった 日が落ちてきた/ひがおちてきた 道がぬかるむ/みちがぬかるむ 雲が切れた/くもがきれた
    深追いは不要/ふかおいはふよう 移動は見合わせ/いどうはみあわせ 急ぎの荷は先に/いそぎのにはさきに 続きは夜明けに/つづきはよあけに 返事は短く/へんじはみじかく
    指示は一つずつ/しじはひとつずつ 用具を元の場所に/ようぐをもとのばしょに 合図は笛で/あいずはふえで 変更は伝令に/へんこうはでんれいに 荷物はこちら/にもつはこちら
    地図を広げよう/ちずをひろげよう 交代は順番に/こうたいはじゅんばんに 次の班に任せよう/つぎのはんにまかせよう 先に水を飲もう/さきにみずをのもう ここで息を整えよう/ここでいきをととのえよう
    交差点で待ち合わせ/こうさてんでまちあわせ 道端で小休止/みちばたでしょうきゅうし 坂の上で点呼/さかのうえでてんこ 林の手前で合流/はやしのてまえでごうりゅう 丘のふもとで集合/おかのふもとでしゅうごう
    二列になってくれ/にれつになってくれ 先頭はゆっくり/せんとうはゆっくり 後ろも聞こえるか/うしろもきこえるか 伝令は着いたか/でんれいはついたか 列は見えるか/れつはみえるか
    門の前で止まる/もんのまえでとまる 手前で折り返す/てまえでおりかえす 階段で詰めない/かいだんでつめない 坂の途中で止めない/さかのとちゅうでとめない 濡れた石を踏まない/ぬれたいしをふまない
    草むらを抜けて/くさむらをぬけて 坂を上りきって/さかをのぼりきって 風を背に受けて/かぜをせにうけて 路地の角を曲がって/ろじのかどをまがって 手すりにつかまって/てすりにつかまって
    伝令の帰りを待て/でんれいのかえりをまて 東を見張れ/ひがしをみはれ 笛で知らせろ/ふえでしらせろ 誘導役に続け/ゆうどうやくにつづけ 足元を照らせ/あしもとをてらせ
    遠くに物音/とおくにものおと 尾根に人影/おねにひとかげ 谷に反響/たににはんきょう 山の端に光/やまのはにひかり 対岸に煙/たいがんにけむり
    各班に水を配ろう/かくはんにみずをくばろう 高い場所に移ろう/たかいばしょにうつろう 旗の位置を変えよう/はたのいちをかえよう 荷の重さをそろえる/にのおもさをそろえる 縄をひとまとめに/なわをひとまとめに
    予定通り/よていどおり 分担が決まった/ぶんたんがきまった 残りは二班/のこりはにはん 先頭と最後尾/せんとうとさいこうび 隊列に乱れなし/たいれつにみだれなし
    報告を受け取った/ほうこくをうけとった 応答があった/おうとうがあった 速さを落として/はやさをおとして 戻る道も覚えて/もどるみちもおぼえて 交代の時刻が来た/こうたいのじこくがきた
    日なたで乾かす/ひなたでかわかす 木陰に並ぶ/こかげにならぶ 流れをよく見る/ながれをよくみる 返事は届いている/へんじはとどいている ここは通行可能/ここはつうこうかのう
    続報をどうぞ/ぞくほうをどうぞ こちらは異状なし/こちらはいじょうなし
  `);
  const columns = {
    advance: words(`速攻/そっこう 先頭/せんとう 先陣/せんじん 突破/とっぱ 一気に進め/いっきにすすめ 先手を取れ/せんてをとれ 隙を突け/すきをつけ 足並みをそろえろ/あしなみをそろえろ 突破口を開け/とっぱこうをひらけ
      前進/ぜんしん 先遣隊/せんけんたい 駆け足/かけあし 行軍/こうぐん 突進/とっしん
      先導/せんどう 猛進/もうしん 追撃/ついげき 行く手/ゆくて 先回り/さきまわり
      味方が先行/みかたがせんこう 前線は前方/ぜんせんはぜんぽう 左へ抜けられる/ひだりへぬけられる 前方に広い道/ぜんぽうにひろいみち 坂を駆け上がる/さかをかけあがる
      道幅にゆとり/みちはばにゆとり 脇道は開通/わきみちはかいつう 先行班は到着/せんこうはんはとうちゃく 先頭から出発/せんとうからしゅっぱつ 合図と同時に/あいずとどうじに
      出口へ一直線/でぐちへいっちょくせん 左の列も前へ/ひだりのれつもまえへ 次の曲がり角まで/つぎのまがりかどまで 迷わず通過/まよわずつうか 先陣に続こう/せんじんにつづこう
      ここで追いつく/ここでおいつく 道を譲って/みちをゆずって 脚を緩めない/あしをゆるめない 前を見て走る/まえをみてはしる ここから小走り/ここからこばしり
      全速で駆けろ/ぜんそくでかけろ 先頭を譲れ/せんとうをゆずれ 歩幅を広げろ/ほはばをひろげろ いざ前進/いざぜんしん 橋を渡りきれ/はしをわたりきれ
      出遅れはないか/でおくれはないか 隊列は伸びたか/たいれつはのびたか 先頭は見える/せんとうはみえる 二班が追いついた/にはんがおいついた 進路が開けた/しんろがひらけた
      風より速く/かぜよりはやく
    `),
    guard: words(`防壁/ぼうへき 砦/とりで 門番/もんばん 城壁/じょうへき 壁を築け/かべをきずけ 盾を並べろ/たてをならべろ 前線を支えろ/ぜんせんをささえろ 拠点を固めろ/きょてんをかためろ 修復を急げ/しゅうふくをいそげ
      防衛/ぼうえい 護衛/ごえい 防備/ぼうび 関門/かんもん 背後/はいご
      持久/じきゅう 方陣/ほうじん 木柵/もくさく 石垣/いしがき 土塁/どるい
      盾はここへ/たてはここへ 堀の内側まで/ほりのうちがわまで 裏口に見張り/うらぐちにみはり 門扉にかんぬき/もんぴにかんぬき 石垣の上に旗/いしがきのうえにはた
      当番を決める/とうばんをきめる 板を打ち直す/いたをうちなおす 門の前を片づける/もんのまえをかたづける 段差を埋める/だんさをうめる 床を補強/ゆかをほきょう
      柵の修理は完了/さくのしゅうりはかんりょう 裏口は閉鎖中/うらぐちはへいさちゅう 門扉に異常なし/もんぴにいじょうなし 板が一枚足りない/いたがいちまいたりない 交代の班が来た/こうたいのはんがきた
      背中を任せる/せなかをまかせる 互いをかばう/たがいをかばう 門前は交代制/もんぜんはこうたいせい 休憩は一班ずつ/きゅうけいはいっぱんずつ 動きがあれば一報/うごきがあればいっぽう
      門は閉めたか/もんはしめたか 柵は揺れないか/さくはゆれないか 見張りを増やそう/みはりをふやそう 大盾で受けよう/おおだてでうけよう 持ち場を空けない/もちばをあけない
      その場を離れるな/そのばをはなれるな 門を閉じろ/もんをとじろ 石を積み直せ/いしをつみなおせ 床板に気をつけて/ゆかいたにきをつけて 足音に耳を澄まして/あしおとにみみをすまして
      守りは盤石/まもりはばんじゃく
    `),
    range: words(`後列/こうれつ 射程/しゃてい 高台/たかだい 遠方/えんぽう 距離を保て/きょりをたもて 後列を守れ/こうれつをまもれ 標的を確認/ひょうてきをかくにん 視界は良好/しかいはりょうこう 前衛を援護/ぜんえいをえんご
      遠目/とおめ 視界/しかい 目標/もくひょう 矢筒/やづつ 弓弦/ゆづる
      射手/しゃしゅ 小窓/こまど 見晴らし/みはらし 眼下/がんか 物見/ものみ
      望遠鏡を渡す/ぼうえんきょうをわたす 雲の切れ間を探す/くものきれまをさがす 影の長さを測る/かげのながさをはかる 弓弦を取り替える/ゆづるをとりかえる 双眼鏡をのぞく/そうがんきょうをのぞく
      丘の先に目印/おかのさきにめじるし 尾根の向こうに旗/おねのむこうにはた 川沿いに動き/かわぞいにうごき 岩の陰に味方/いわのかげにみかた 崖の下に道/がけのしたにみち
      中央だけが見える/ちゅうおうだけがみえる 霧が晴れてきた/きりがはれてきた 日差しが強まった/ひざしがつよまった 向かい風が弱い/むかいかぜがよわい 丘の頂は無人/おかのいただきはむじん
      矢筒の数を確認/やづつのかずをかくにん 夕暮れまで観測/ゆうぐれまでかんそく 続きを記録/つづきをきろく 距離は目測/きょりはもくそく 手前に目盛り/てまえにめもり
      屋根の上から/やねのうえから 日陰のうちに/ひかげのうちに 視界は十分か/しかいはじゅうぶんか 旗は見分けたか/はたはみわけたか 霧が切れるまで/きりがきれるまで
      風に気を配って/かぜにきをくばって 上から見渡そう/うえからみわたそう 望遠鏡を貸して/ぼうえんきょうをかして 窓辺に寄りすぎない/まどべによりすぎない 視界を遮るな/しかいをさえぎるな
      雲が流れるほうへ/くもがながれるほうへ
    `),
    support: words(`支援/しえん 通信/つうしん 救援/きゅうえん 妨害/ぼうがい 足止め/あしどめ 物資を運べ/ぶっしをはこべ 補給班を呼べ/ほきゅうはんをよべ 交代を知らせろ/こうたいをしらせろ 集中を切らすな/しゅうちゅうをきらすな
      糧食/りょうしょく 予備/よび 物資/ぶっし 整備/せいび 休養/きゅうよう
      担架/たんか 救護/きゅうご 薬箱/くすりばこ 荷札/にふだ 連絡/れんらく
      箱ごと運ぶ/はこごとはこぶ 荷札をつける/にふだをつける 帳面に書き込む/ちょうめんにかきこむ 毛布をたたむ/もうふをたたむ 水筒を満たす/すいとうをみたす
      道具がそろった/どうぐがそろった 荷車の車輪が回る/にぐるまのしゃりんがまわる 布が乾いた/ぬのがかわいた 水の用意はできた/みずのよういはできた 包みがほどけた/つつみがほどけた
      荷車を一台追加/にぐるまをいちだいついか 薬箱は手元に/くすりばこはてもとに 夕食は温かいうちに/ゆうしょくはあたたかいうちに 交代の班はこちらへ/こうたいのはんはこちらへ 替えの靴下をどうぞ/かえのくつしたをどうぞ
      洗い場は順番に/あらいばはじゅんばんに 予備の車輪は奥/よびのしゃりんはおく 毛布は一人一枚/もうふはひとりいちまい 荷は一往復分/にはいちおうふくぶん 箱は空っぽ/はこはからっぽ
      届け先は合っているか/とどけさきはあっているか 荷札が読めるか/にふだがよめるか 空き箱はあるか/あきばこはあるか 手の空いた人から/てのあいたひとから 使う分だけ/つかうぶんだけ
      雨で濡らさない/あめでぬらさない 箱を逆さにするな/はこをさかさにするな 温かいものから配ろう/あたたかいものからくばろう 重い箱は二人で/おもいはこはふたりで 足りない分を教えて/たりないぶんをおしえて
      ここで補給を済ませて/ここでほきゅうをすませて
    `),
    siege: words(`包囲/ほうい 城門/じょうもん 攻城/こうじょう 制圧/せいあつ 一斉攻撃/いっせいこうげき 敵陣を崩せ/てきじんをくずせ 攻勢に出ろ/こうせいにでろ 前線を押し上げろ/ぜんせんをおしあげろ 守備隊を分けろ/しゅびたいをわけろ
      外堀/そとぼり 内堀/うちぼり 跳ね橋/はねばし 見張り台/みはりだい 攻め手/せめて
      天守/てんしゅ 本丸/ほんまる 城下/じょうか 櫓/やぐら 門前/もんぜん
      外堀の手前に/そとぼりのてまえに 北門の脇へ/きたもんのわきへ 城壁沿いの道へ/じょうへきぞいのみちへ 城下の広場まで/じょうかのひろばまで 門の外で待つ/もんのそとでまつ
      堀をぐるりと回る/ほりをぐるりとまわる 城門が見えた/じょうもんがみえた 橋が下りてきた/はしがおりてきた 城内から鐘の音/じょうないからかねのおと 塔に大きな旗/とうにおおきなはた
      門番が応答/もんばんがおうとう 縄ばしごを準備/なわばしごをじゅんび 外壁の周囲を偵察/がいへきのしゅういをていさつ 門前は見通し良好/もんぜんはみとおしりょうこう 城下は通行可能/じょうかはつうこうかのう
      跳ね橋は架かったか/はねばしはかかったか 門の向こうは広いか/もんのむこうはひろいか 裏門は開いているか/うらもんはあいているか 城壁はまだ遠い/じょうへきはまだとおい 鐘が鳴るまで/かねがなるまで
      縄の端を結ぶ/なわのはしをむすぶ 木箱を横に置く/きばこをよこにおく 城門を押し上げる/じょうもんをおしあげる 堀の深さを測る/ほりのふかさをはかる 仕掛けが動いた/しかけがうごいた
      扉の前で固まるな/とびらのまえでかたまるな はしごを揺らさない/はしごをゆらさない 城内の見取り図を/じょうないのみとりずを 高い壁は大回り/たかいかべはおおまわり 橋の上で一列に/はしのうえでいちれつに
      城下町が見渡せる/じょうかまちがみわたせる
    `),
  };
  const rolePack = {m: "advance", r: "advance", s: "advance", w: "guard", b: "guard",
    l: "range", u: "range", c: "support", h: "siege", a: "siege"};
  const bossWords = words(`総攻撃/そうこうげき 本陣/ほんじん 反攻/はんこう 決戦/けっせん 増援に備えろ/ぞうえんにそなえろ 最後の防衛線/さいごのぼうえいせん 本陣を制圧/ほんじんをせいあつ 全隊前進/ぜんたいぜんしん
      最終局面/さいしゅうきょくめん 総力戦/そうりょくせん 決着/けっちゃく 大詰め/おおづめ ここが正念場/ここがしょうねんば
      最後の一押し/さいごのひとおし 残るは本陣/のこるはほんじん 援軍が間に合った/えんぐんがまにあった 旗が振られた/はたがふられた 全隊に伝達/ぜんたいにでんたつ
      ここは踏ん張りどころ/ここはふんばりどころ まだ気を抜くな/まだきをぬくな 味方がそろうまで/みかたがそろうまで 決着は目の前/けっちゃくはめのまえ 総員の無事を確認/そういんのぶじをかくにん
      最後まで足並みを/さいごまであしなみを ここからが本番/ここからがほんばん
    `);

  // 各拠点20題。土地ごとの題材は一つの拠点で一度だけ使う。
  const localPrompts = {
    japan: {
      1: `
        北海道/ほっかいどう 函館まではこの道/はこだてまではこのみち 五稜郭を地図に記録/ごりょうかくをちずにきろく 大雪山を望む/だいせつざんをのぞむ 石狩鍋/いしかりなべ
        小樽行きの便/おたるいきのびん 札幌/さっぽろ 帯広へはこの道/おびひろへはこのみち 旭川/あさひかわ 釧路/くしろ
        知床半島にも寄ろう/しれとこはんとうにもよろう 摩周湖/ましゅうこ 宗谷岬の写真を撮る/そうやみさきのしゃしんをとる 流氷が岸に近づく/りゅうひょうがきしにちかづく 雪像づくり/せつぞうづくり
        ラベンダー畑/らべんだーばたけ ジンギスカン/じんぎすかん スープカレー/すーぷかれー ザンギ/ざんぎ 夕張メロン/ゆうばりめろん
      `,
      2: `
        青森/あおもり 八甲田山に向かおう/はっこうださんにむかおう 弘前城の案内板/ひろさきじょうのあんないばん 奥入瀬渓流の方角へ/おいらせけいりゅうのほうがくへ せんべい汁/せんべいじる
        八戸に到着/はちのへにとうちゃく むつ市/むつし 五所川原で合流しよう/ごしょがわらでごうりゅうしよう 三沢/みさわ 黒石/くろいし
        白神山地を目印に/しらかみさんちをめじるしに 恐山/おそれざん 十和田湖の写真が届いた/とわだこのしゃしんがとどいた 大間のマグロ/おおまのまぐろ 津軽三味線/つがるじゃみせん
        ねぶた祭/ねぶたまつり 三内丸山遺跡/さんないまるやまいせき りんご畑/りんごばたけ 貝焼き味噌/かやきみそ いちご煮/いちごに
      `,
      3: `
        岩手/いわて 盛岡で集合/もりおかでしゅうごう 中尊寺が見えた/ちゅうそんじがみえた 八幡平の向こうに雲/はちまんたいのむこうにくも わんこそば/わんこそば
        花巻で点呼/はなまきでてんこ 遠野/とおの 釜石の手前まで/かまいしのてまえまで 久慈/くじ 大船渡/おおふなと
        浄土ヶ浜が見えてきた/じょうどがはまがみえてきた 龍泉洞/りゅうせんどう 猊鼻渓も地図で探そう/げいびけいもちずでさがそう 北上川/きたかみがわ 小岩井農場/こいわいのうじょう
        さんさ踊り/さんさおどり 鹿踊り/ししおどり 南部鉄器/なんぶてっき ひっつみ/ひっつみ 前沢牛/まえさわぎゅう
      `,
      4: `
        宮城/みやぎ 仙台を経由/せんだいをけいゆ 瑞鳳殿の周辺を確認/ずいほうでんのしゅうへんをかくにん 松島湾に朝日が差す/まつしまわんにあさひがさす ずんだ餅/ずんだもち
        石巻へ出発/いしのまきへしゅっぱつ 塩竈/しおがま 気仙沼まであと少し/けせんぬままであとすこし 白石/しろいし 名取/なとり
        蔵王のお釜を見に行こう/ざおうのおかまをみにいこう 鳴子峡/なるこきょう 秋保大滝の記録を取る/あきうおおたきのきろくをとる 女川港/おながわこう 定禅寺通/じょうぜんじどおり
        七夕飾り/たなばたかざり こけし/こけし 牛タン/ぎゅうたん 笹かまぼこ/ささかまぼこ はらこ飯/はらこめし
      `,
      5: `
        秋田/あきた 由利本荘まではこの道/ゆりほんじょうまではこのみち 武家屋敷通りを地図に記録/ぶけやしきどおりをちずにきろく 田沢湖を望む/たざわこをのぞむ きりたんぽ/きりたんぽ
        大館行きの便/おおだていきのびん 横手/よこて 能代へはこの道/のしろへはこのみち 仙北市/せんぼくし 湯沢/ゆざわ
        男鹿半島にも寄ろう/おがはんとうにもよろう 鳥海山/ちょうかいさん 千秋公園の写真を撮る/せんしゅうこうえんのしゃしんをとる 乳頭温泉郷/にゅうとうおんせんきょう 竿燈まつり/かんとうまつり
        なまはげ/なまはげ 曲げわっぱ/まげわっぱ 稲庭うどん/いなにわうどん いぶりがっこ/いぶりがっこ ハタハタ/はたはた
      `,
      6: `
        山形/やまがた 天童に向かおう/てんどうにむかおう 銀山温泉の案内板/ぎんざんおんせんのあんないばん 最上川の方角へ/もがみがわのほうがくへ 芋煮/いもに
        米沢に到着/よねざわにとうちゃく 酒田/さかた 鶴岡で合流しよう/つるおかでごうりゅうしよう 新庄/しんじょう 上山/かみのやま
        月山を目印に/がっさんをめじるしに 立石寺/りっしゃくじ 霞城公園の写真が届いた/かじょうこうえんのしゃしんがとどいた 山居倉庫/さんきょそうこ 花笠まつり/はながさまつり
        啓翁桜/けいおうざくら 佐藤錦/さとうにしき 玉こんにゃく/たまこんにゃく だだちゃ豆/だだちゃまめ 冷やしラーメン/ひやしらーめん
      `,
      7: `
        福島/ふくしま 会津若松で集合/あいづわかまつでしゅうごう 若松城が見えた/わかまつじょうがみえた 磐梯山の向こうに雲/ばんだいさんのむこうにくも 喜多方ラーメン/きたかたらーめん
        郡山で点呼/こおりやまでてんこ いわき/いわき 白河の手前まで/しらかわのてまえまで 相馬/そうま 二本松/にほんまつ
        猪苗代湖が見えてきた/いなわしろこがみえてきた 塔のへつり/とうのへつり 大内宿も地図で探そう/おおうちじゅくもちずでさがそう 五色沼/ごしきぬま あぶくま洞/あぶくまどう
        赤べこ/あかべこ 野馬追/のまおい 円盤餃子/えんばんぎょうざ こづゆ/こづゆ 桃のあかつき/もものあかつき
      `,
      8: `
        茨城/いばらき 取手を経由/とりでをけいゆ 偕楽園の周辺を確認/かいらくえんのしゅうへんをかくにん 筑波山に朝日が差す/つくばさんにあさひがさす 水戸納豆/みとなっとう
        笠間へ出発/かさまへしゅっぱつ 土浦/つちうら 鹿嶋まであと少し/かしままであとすこし ひたちなか/ひたちなか 日立/ひたち
        霞ヶ浦を見に行こう/かすみがうらをみにいこう 袋田の滝/ふくろだのたき 大洗海岸の記録を取る/おおあらいかいがんのきろくをとる 牛久大仏/うしくだいぶつ 竜神大吊橋/りゅうじんおおつりばし
        結城紬/ゆうきつむぎ ネモフィラ/ねもふぃら 干し芋/ほしいも あんこう鍋/あんこうなべ レンコン/れんこん
      `,
      9: `
        栃木/とちぎ 大田原まではこの道/おおたわらまではこのみち 日光東照宮を地図に記録/にっこうとうしょうぐうをちずにきろく 中禅寺湖を望む/ちゅうぜんじこをのぞむ 宇都宮餃子/うつのみやぎょうざ
        足利行きの便/あしかがいきのびん 佐野/さの 小山へはこの道/おやまへはこのみち 鹿沼/かぬま 益子/ましこ
        那須高原にも寄ろう/なすこうげんにもよろう 戦場ヶ原/せんじょうがはら 華厳の滝の写真を撮る/けごんのたきのしゃしんをとる 大谷資料館/おおやしりょうかん 鬼怒川温泉/きぬがわおんせん
        巴波川/うずまがわ いろは坂/いろはざか とちおとめ/とちおとめ しもつかれ/しもつかれ 湯波/ゆば
      `,
      10: `
        群馬/ぐんま 高崎に向かおう/たかさきにむかおう 草津の湯畑の案内板/くさつのゆばたけのあんないばん 赤城山の方角へ/あかぎやまのほうがくへ 焼きまんじゅう/やきまんじゅう
        前橋に到着/まえばしにとうちゃく 桐生/きりゅう 沼田で合流しよう/ぬまたでごうりゅうしよう 富岡/とみおか 館林/たてばやし
        谷川岳を目印に/たにがわだけをめじるしに 榛名湖/はるなこ 妙義山の写真が届いた/みょうぎさんのしゃしんがとどいた 伊香保温泉/いかほおんせん 四万の甌穴/しまのおうけつ
        碓氷峠/うすいとうげ だるまの絵付け/だるまのえつけ 水沢うどん/みずさわうどん 下仁田ねぎ/しもにたねぎ おっきりこみ/おっきりこみ
      `,
      11: `
        埼玉/さいたま 越谷で集合/こしがやでしゅうごう 川越の時の鐘が見えた/かわごえのときのかねがみえた 長瀞の岩畳の向こうに雲/ながとろのいわだたみのむこうにくも 草加せんべい/そうかせんべい
        大宮で点呼/おおみやでてんこ 所沢/ところざわ 熊谷の手前まで/くまがやのてまえまで 行田/ぎょうだ 春日部/かすかべ
        荒川が見えてきた/あらかわがみえてきた 武甲山/ぶこうさん 巾着田も地図で探そう/きんちゃくだもちずでさがそう 権現堂堤/ごんげんどうつつみ 鉄道博物館/てつどうはくぶつかん
        忍城/おしじょう 秩父夜祭/ちちぶよまつり 五家宝/ごかぼう 深谷ねぎ/ふかやねぎ 十万石まんじゅう/じゅうまんごくまんじゅう
      `,
      12: `
        千葉/ちば 銚子を経由/ちょうしをけいゆ 犬吠埼灯台の周辺を確認/いぬぼうさきとうだいのしゅうへんをかくにん 九十九里浜に朝日が差す/くじゅうくりはまにあさひがさす 落花生/らっかせい
        成田へ出発/なりたへしゅっぱつ 船橋/ふなばし 木更津まであと少し/きさらづまであとすこし 館山/たてやま 勝浦/かつうら
        養老渓谷を見に行こう/ようろうけいこくをみにいこう 鋸山/のこぎりやま 海ほたるの記録を取る/うみほたるのきろくをとる 佐原の町並み/さわらのまちなみ 清水公園/しみずこうえん
        屏風ヶ浦/びょうぶがうら 房州うちわ/ぼうしゅううちわ なめろう/なめろう 太巻き祭り寿司/ふとまきまつりずし 梨園/なしえん
      `,
      13: `
        東京/とうきょう 浅草まではこの道/あさくさまではこのみち 東京タワーを地図に記録/とうきょうたわーをちずにきろく 高尾山を望む/たかおさんをのぞむ もんじゃ焼き/もんじゃやき
        上野行きの便/うえのいきのびん 新宿/しんじゅく 神田へはこの道/かんだへはこのみち 吉祥寺/きちじょうじ 月島/つきしま
        隅田川にも寄ろう/すみだがわにもよろう 奥多摩湖/おくたまこ 小笠原諸島の写真を撮る/おがさわらしょとうのしゃしんをとる 井の頭公園/いのかしらこうえん 水天宮/すいてんぐう
        日本橋の欄干/にほんばしのらんかん 三社祭/さんじゃまつり 深川めし/ふかがわめし くさや/くさや 江戸前寿司/えどまえずし
      `,
      14: `
        神奈川/かながわ 横浜に向かおう/よこはまにむかおう 鶴岡八幡宮の案内板/つるがおかはちまんぐうのあんないばん 江の島の方角へ/えのしまのほうがくへ しらす丼/しらすどん
        小田原に到着/おだわらにとうちゃく 厚木/あつぎ 逗子で合流しよう/ずしでごうりゅうしよう 川崎/かわさき 相模原/さがみはら
        芦ノ湖を目印に/あしのこをめじるしに 丹沢山地/たんざわさんち 三浦半島の写真が届いた/みうらはんとうのしゃしんがとどいた 大涌谷/おおわくだに 三溪園/さんけいえん
        寄木細工/よせぎざいく 流鏑馬/やぶさめ シウマイ/しうまい 横須賀海軍カレー/よこすかかいぐんかれー 久寿餅/くずもち
      `,
      15: `
        新潟/にいがた 長岡で集合/ながおかでしゅうごう 星峠の棚田が見えた/ほしとうげのたなだがみえた 佐渡島の向こうに雲/さどがしまのむこうにくも 笹団子/ささだんご
        燕市で点呼/つばめしでてんこ 上越/じょうえつ 十日町の手前まで/とおかまちのてまえまで 新発田/しばた 糸魚川/いといがわ
        苗場山が見えてきた/なえばさんがみえてきた 親不知/おやしらず 弥彦神社も地図で探そう/やひこじんじゃもちずでさがそう 清津峡/きよつきょう 萬代橋/ばんだいばし
        錦鯉/にしきごい 越後の花火/えちごのはなび へぎそば/へぎそば 栃尾の油揚げ/とちおのあぶらあげ 洋梨のルレクチエ/ようなしのるれくちえ
      `,
      16: `
        富山/とやま 高岡を経由/たかおかをけいゆ 黒部ダムの周辺を確認/くろべだむのしゅうへんをかくにん 立山連峰に朝日が差す/たてやまれんぽうにあさひがさす ます寿司/ますずし
        氷見へ出発/ひみへしゅっぱつ 魚津/うおづ 滑川まであと少し/なめりかわまであとすこし 八尾/やつお 砺波/となみ
        雨晴海岸を見に行こう/あまはらしかいがんをみにいこう 五箇山/ごかやま 宇奈月温泉の記録を取る/うなづきおんせんのきろくをとる 瑞龍寺/ずいりゅうじ 舟川べり/ふながわべり
        おわら風の盆/おわらかぜのぼん 銅器の鋳物/どうきのいもの 白えび/しろえび 昆布締め/こぶじめ ブラックラーメン/ぶらっくらーめん
      `,
      17: `
        石川/いしかわ 金沢まではこの道/かなざわまではこのみち 兼六園を地図に記録/けんろくえんをちずにきろく 能登半島を望む/のとはんとうをのぞむ のどぐろの塩焼き/のどぐろのしおやき
        小松行きの便/こまついきのびん 加賀/かが 白山へはこの道/はくさんへはこのみち 珠洲/すず 七尾/ななお
        千里浜にも寄ろう/ちりはまにもよろう 見附島/みつけじま 鶴仙渓の写真を撮る/かくせんけいのしゃしんをとる 妙立寺/みょうりゅうじ 尾山神社/おやまじんじゃ
        輪島塗/わじまぬり 九谷焼/くたにやき 治部煮/じぶに かぶら寿し/かぶらずし 金箔ソフト/きんぱくそふと
      `,
      18: `
        福井/ふくい 敦賀に向かおう/つるがにむかおう 永平寺の案内板/えいへいじのあんないばん 東尋坊の方角へ/とうじんぼうのほうがくへ 越前おろしそば/えちぜんおろしそば
        小浜に到着/おばまにとうちゃく 鯖江/さばえ あわら市で合流しよう/あわらしでごうりゅうしよう 大野/おおの 勝山/かつやま
        三方五湖を目印に/みかたごこをめじるしに 一乗谷/いちじょうだに 丸岡城の写真が届いた/まるおかじょうのしゃしんがとどいた 九頭竜湖/くずりゅうこ 水晶浜/すいしょうはま
        眼鏡のフレームを選ぶ/めがねのふれーむをえらぶ 恐竜博物館/きょうりゅうはくぶつかん へしこ/へしこ 水ようかん/みずようかん ソースカツ丼/そーすかつどん
      `,
      19: `
        山梨/やまなし 甲府で集合/こうふでしゅうごう 桔梗信玄餅/ききょうしんげんもち 河口湖の向こうに雲/かわぐちこのむこうにくも ほうとう/ほうとう
        大月で点呼/おおつきでてんこ 韮崎/にらさき 都留の手前まで/つるのてまえまで 勝沼/かつぬま 石和/いさわ
        昇仙峡が見えてきた/しょうせんきょうがみえてきた 忍野八海/おしのはっかい 清里高原も地図で探そう/きよさとこうげんもちずでさがそう 身延山/みのぶさん 鳴沢氷穴/なるさわひょうけつ
        印伝/いんでん 信玄公祭り/しんげんこうまつり あわびの煮貝/あわびのにがい 吉田のうどん/よしだのうどん シャインマスカット/しゃいんますかっと
      `,
      20: `
        長野/ながの 駒ヶ根を経由/こまがねをけいゆ 松本城の周辺を確認/まつもとじょうのしゅうへんをかくにん 上高地に朝日が差す/かみこうちにあさひがさす 野沢菜漬け/のざわなづけ
        上田へ出発/うえだへしゅっぱつ 飯田/いいだ 小諸まであと少し/こもろまであとすこし 伊那/いな 軽井沢/かるいざわ
        諏訪湖を見に行こう/すわこをみにいこう 千曲川/ちくまがわ 妻籠宿の記録を取る/つまごじゅくのきろくをとる 戸隠神社/とがくしじんじゃ 白馬連峰/はくばれんぽう
        御柱祭/おんばしらさい 木曽漆器の工房/きそしっきのこうぼう おやき/おやき 山賊焼き/さんぞくやき 市田柿/いちだがき
      `,
      21: `
        岐阜/ぎふ 飛騨高山まではこの道/ひだたかやままではこのみち 白川郷を地図に記録/しらかわごうをちずにきろく 長良川を望む/ながらがわをのぞむ 五平餅/ごへいもち
        大垣行きの便/おおがきいきのびん 関市/せきし 郡上八幡へはこの道/ぐじょうはちまんへはこのみち 可児/かに 中津川/なかつがわ
        養老の滝にも寄ろう/ようろうのたきにもよろう 下呂温泉/げろおんせん 金華山の写真を撮る/きんかざんのしゃしんをとる 馬籠宿/まごめじゅく 恵那峡/えなきょう
        美濃和紙/みのわし 刃物の鍛造/はもののたんぞう 栗きんとん/くりきんとん 朴葉味噌/ほおばみそ 鶏ちゃん/けいちゃん
      `,
      22: `
        静岡/しずおか 浜松に向かおう/はままつにむかおう 駿府城公園の案内板/すんぷじょうこうえんのあんないばん 富士山の方角へ/ふじさんのほうがくへ 富士宮やきそば/ふじのみややきそば
        沼津に到着/ぬまづにとうちゃく 三島/みしま 掛川で合流しよう/かけがわでごうりゅうしよう 熱海/あたみ 焼津/やいづ
        三保松原を目印に/みほのまつばらをめじるしに 寸又峡/すまたきょう 城ヶ崎海岸の写真が届いた/じょうがさきかいがんのしゃしんがとどいた 浜名湖/はまなこ 大井川鐵道/おおいがわてつどう
        茶摘み/ちゃつみ 駿河竹千筋細工/するがたけせんすじざいく うなぎパイ/うなぎぱい わさび漬け/わさびづけ 桜えび/さくらえび
      `,
      23: `
        愛知/あいち 刈谷で集合/かりやでしゅうごう 名古屋城が見えた/なごやじょうがみえた 知多半島の向こうに雲/ちたはんとうのむこうにくも 味噌カツ/みそかつ
        豊橋で点呼/とよはしでてんこ 岡崎/おかざき 犬山の手前まで/いぬやまのてまえまで 瀬戸/せと 蒲郡/がまごおり
        香嵐渓が見えてきた/こうらんけいがみえてきた 熱田神宮/あつたじんぐう 佐久島も地図で探そう/さくしまもちずでさがそう 茶臼山高原/ちゃうすやまこうげん 三河湾/みかわわん
        常滑焼/とこなめやき 尾張七宝/おわりしっぽう きしめん/きしめん ひつまぶし/ひつまぶし 小倉トースト/おぐらとーすと
      `,
      24: `
        三重/みえ 鳥羽を経由/とばをけいゆ 夫婦岩の周辺を確認/めおといわのしゅうへんをかくにん 英虞湾に朝日が差す/あごわんにあさひがさす 伊勢うどん/いせうどん
        四日市へ出発/よっかいちへしゅっぱつ 桑名/くわな 松阪まであと少し/まつさかまであとすこし 津市/つし 亀山/かめやま
        御在所岳を見に行こう/ございしょだけをみにいこう 鬼ヶ城/おにがじょう 赤目四十八滝の記録を取る/あかめしじゅうはちたきのきろくをとる 瀧原宮/たきはらのみや 熊野古道/くまのこどう
        真珠の養殖/しんじゅのようしょく 伊賀焼/いがやき 赤福餅/あかふくもち てこね寿司/てこねずし さんま寿司/さんまずし
      `,
      25: `
        滋賀/しが 守山まではこの道/もりやままではこのみち 彦根城を地図に記録/ひこねじょうをちずにきろく 琵琶湖を望む/びわこをのぞむ 近江牛/おうみぎゅう
        大津行きの便/おおついきのびん 長浜/ながはま 米原へはこの道/まいばらへはこのみち 草津市/くさつし 近江八幡/おうみはちまん
        竹生島にも寄ろう/ちくぶしまにもよろう 三井寺/みいでら 比叡山の写真を撮る/ひえいざんのしゃしんをとる 伊吹山/いぶきやま 浮御堂/うきみどう
        信楽焼/しがらきやき 鳥人間コンテスト/とりにんげんこんてすと 鮒寿司/ふなずし 赤こんにゃく/あかこんにゃく 焼き鯖そうめん/やきさばそうめん
      `,
      26: `
        京都/きょうと 嵐山に向かおう/あらしやまにむかおう 清水寺の案内板/きよみずでらのあんないばん 鴨川の方角へ/かもがわのほうがくへ 八つ橋/やつはし
        宇治に到着/うじにとうちゃく 舞鶴/まいづる 亀岡で合流しよう/かめおかでごうりゅうしよう 宮津/みやづ 綾部/あやべ
        天橋立を目印に/あまのはしだてをめじるしに 保津峡/ほづきょう 貴船神社の写真が届いた/きふねじんじゃのしゃしんがとどいた 伏見稲荷/ふしみいなり 苔寺/こけでら
        祇園祭/ぎおんまつり 西陣織/にしじんおり 湯豆腐/ゆどうふ 千枚漬け/せんまいづけ ちりめん山椒/ちりめんざんしょう
      `,
      27: `
        大阪/おおさか 道頓堀で集合/どうとんぼりでしゅうごう 大阪城が見えた/おおさかじょうがみえた 淀川の向こうに雲/よどがわのむこうにくも たこ焼き/たこやき
        堺で点呼/さかいでてんこ 吹田/すいた 高槻の手前まで/たかつきのてまえまで 岸和田/きしわだ 富田林/とんだばやし
        箕面大滝が見えてきた/みのおおおたきがみえてきた 仁徳天皇陵/にんとくてんのうりょう 住吉大社も地図で探そう/すみよしたいしゃもちずでさがそう 通天閣/つうてんかく 万博記念公園/ばんぱくきねんこうえん
        文楽/ぶんらく だんじり/だんじり 串カツ/くしかつ きつねうどん/きつねうどん 泉州水なす/せんしゅうみずなす
      `,
      28: `
        兵庫/ひょうご 神戸を経由/こうべをけいゆ 姫路城の周辺を確認/ひめじじょうのしゅうへんをかくにん 六甲山に朝日が差す/ろっこうさんにあさひがさす 明石焼き/あかしやき
        西宮へ出発/にしのみやへしゅっぱつ 尼崎/あまがさき 洲本まであと少し/すもとまであとすこし 豊岡/とよおか 丹波篠山/たんばささやま
        竹田城跡を見に行こう/たけだじょうあとをみにいこう 城崎温泉/きのさきおんせん 玄武洞の記録を取る/げんぶどうのきろくをとる 猿尾滝/さるおだき 須磨海岸/すまかいがん
        播州そろばん/ばんしゅうそろばん 灘の酒蔵/なだのさかぐら 加古川かつめし/かこがわかつめし いかなごのくぎ煮/いかなごのくぎに 出石皿そば/いずしさらそば
      `,
      29: `
        奈良/なら 吉野まではこの道/よしのまではこのみち 東大寺を地図に記録/とうだいじをちずにきろく 若草山を望む/わかくさやまをのぞむ 柿の葉寿司/かきのはずし
        橿原行きの便/かしはらいきのびん 桜井/さくらい 五條へはこの道/ごじょうへはこのみち 御所/ごせ 天理/てんり
        法隆寺にも寄ろう/ほうりゅうじにもよろう 曽爾高原/そにこうげん 谷瀬の吊り橋の写真を撮る/たにせのつりばしのしゃしんをとる 石舞台古墳/いしぶたいこふん 春日大社/かすがたいしゃ
        墨づくり/すみづくり お水取り/おみずとり 三輪そうめん/みわそうめん 飛鳥鍋/あすかなべ 茶粥/ちゃがゆ
      `,
      30: `
        和歌山/わかやま 白浜に向かおう/しらはまにむかおう 根来寺の案内板/ねごろじのあんないばん 那智の滝の方角へ/なちのたきのほうがくへ 紀州の梅干し/きしゅうのうめぼし
        新宮に到着/しんぐうにとうちゃく 田辺/たなべ 御坊で合流しよう/ごぼうでごうりゅうしよう 海南/かいなん 橋本/はしもと
        高野山を目印に/こうやさんをめじるしに 潮岬/しおのみさき 橋杭岩の写真が届いた/はしぐいいわのしゃしんがとどいた あらぎ島/あらぎじま 熊野本宮大社/くまのほんぐうたいしゃ
        じゃばら/じゃばら 紀州漆器/きしゅうしっき めはり寿司/めはりずし 金山寺味噌/きんざんじみそ 釜揚げしらす/かまあげしらす
      `,
      31: `
        鳥取/とっとり 倉吉で集合/くらよしでしゅうごう 三朝温泉が見えた/みささおんせんがみえた 鳥取砂丘の向こうに雲/とっとりさきゅうのむこうにくも 二十世紀梨/にじっせいきなし
        米子で点呼/よなごでてんこ 境港/さかいみなと 八頭の手前まで/やずのてまえまで 琴浦/ことうら 智頭/ちづ
        大山が見えてきた/だいせんがみえてきた 浦富海岸/うらどめかいがん 白兎神社も地図で探そう/はくとじんじゃもちずでさがそう 雨滝/あめだき 不動院岩屋堂/ふどういんいわやどう
        因州和紙/いんしゅうわし しゃんしゃん祭/しゃんしゃんまつり 松葉ガニ/まつばがに 白バラ牛乳/しろばらぎゅうにゅう とうふちくわ/とうふちくわ
      `,
      32: `
        島根/しまね 松江を経由/まつえをけいゆ 出雲大社の周辺を確認/いずもたいしゃのしゅうへんをかくにん 宍道湖に朝日が差す/しんじこにあさひがさす 出雲そば/いずもそば
        浜田へ出発/はまだへしゅっぱつ 益田/ますだ 安来まであと少し/やすぎまであとすこし 津和野/つわの 雲南/うんなん
        隠岐諸島を見に行こう/おきしょとうをみにいこう 三瓶山/さんべさん 石見銀山の記録を取る/いわみぎんざんのきろくをとる 由志園/ゆうしえん 足立美術館/あだちびじゅつかん
        石見神楽/いわみかぐら 袖師焼/そでしやき 赤天/あかてん しじみ汁/しじみじる 若草の和菓子/わかくさのわがし
      `,
      33: `
        岡山/おかやま 倉敷まではこの道/くらしきまではこのみち 岡山後楽園を地図に記録/おかやまこうらくえんをちずにきろく 蒜山高原を望む/ひるぜんこうげんをのぞむ きび団子/きびだんご
        津山行きの便/つやまいきのびん 総社/そうじゃ 玉野へはこの道/たまのへはこのみち 笠岡/かさおか 新見/にいみ
        吹屋のベンガラにも寄ろう/ふきやのべんがらにもよろう 井倉洞/いくらどう 鷲羽山の写真を撮る/わしゅうざんのしゃしんをとる 吉備津神社/きびつじんじゃ 日生の港/ひなせのみなと
        備中神楽/びっちゅうかぐら 備前焼/びぜんやき 白桃/はくとう ままかり/ままかり えびめし/えびめし
      `,
      34: `
        広島/ひろしま 尾道に向かおう/おのみちにむかおう 厳島神社の案内板/いつくしまじんじゃのあんないばん 生口島の方角へ/いくちじまのほうがくへ もみじ饅頭/もみじまんじゅう
        呉市に到着/くれしにとうちゃく 三原/みはら 福山で合流しよう/ふくやまでごうりゅうしよう 三次/みよし 庄原/しょうばら
        帝釈峡を目印に/たいしゃくきょうをめじるしに 音戸の瀬戸/おんどのせと 鞆の浦の写真が届いた/とものうらのしゃしんがとどいた 平和記念公園/へいわきねんこうえん 耕三寺/こうさんじ
        熊野筆/くまのふで 竹原の町並み/たけはらのまちなみ 府中焼き/ふちゅうやき 焼き牡蠣/やきがき 汁なし担担麺/しるなしたんたんめん
      `,
      35: `
        山口/やまぐち 岩国で集合/いわくにでしゅうごう 錦帯橋が見えた/きんたいきょうがみえた 秋吉台の向こうに雲/あきよしだいのむこうにくも 瓦そば/かわらそば
        美祢で点呼/みねでてんこ 長門/ながと 下関の手前まで/しものせきのてまえまで 周南/しゅうなん 防府/ほうふ
        角島大橋が見えてきた/つのしまおおはしがみえてきた 元乃隅神社/もとのすみじんじゃ 俵山温泉も地図で探そう/たわらやまおんせんもちずでさがそう 青海島/おおみじま 瑠璃光寺/るりこうじ
        萩焼/はぎやき 金魚ちょうちん/きんぎょちょうちん ふく刺し/ふくさし 外郎/ういろう 宇部ラーメン/うべらーめん
      `,
      36: `
        徳島/とくしま 板野で集合/いたのでしゅうごう 祖谷のかずら橋の周辺を確認/いやのかずらばしのしゅうへんをかくにん 鳴門海峡/なるとかいきょう すだち/すだち
        阿南へ出発/あなんへしゅっぱつ 美馬/みま 三好まであと少し/みよしまであとすこし 小松島/こまつしま 吉野川/よしのがわ
        大歩危を目印に/おおぼけをめじるしに 剣山/つるぎさん うだつの町並みの記録を取る/うだつのまちなみのきろくをとる 大麻比古神社/おおあさひこじんじゃ 薬王寺/やくおうじ
        阿波踊り/あわおどり 藍染めの布が届いた/あいぞめのぬのがとどいた 半田そうめん/はんだそうめん でこまわし/でこまわし そば米雑炊/そばごめぞうすい
      `,
      37: `
        香川/かがわ 高松まではこの道/たかまつまではこのみち 栗林公園を地図に記録/りつりんこうえんをちずにきろく 小豆島を望む/しょうどしまをのぞむ 讃岐うどん/さぬきうどん
        丸亀行きの便/まるがめいきのびん 坂出/さかいで 観音寺へはこの道/かんおんじへはこのみち 善通寺/ぜんつうじ 東かがわ/ひがしかがわ
        父母ヶ浜にも寄ろう/ちちぶがはまにもよろう 金刀比羅宮/ことひらぐう 屋島の写真を撮る/やしまのしゃしんをとる 直島/なおしま 満濃池/まんのういけ
        和三盆/わさんぼん 庵治石/あじいし 骨付鳥/ほねつきどり あん餅雑煮/あんもちぞうに オリーブ茶/おりーぶちゃ
      `,
      38: `
        愛媛/えひめ 松山に向かおう/まつやまにむかおう 道後温泉の案内板/どうごおんせんのあんないばん 石鎚山の方角へ/いしづちさんのほうがくへ 鯛めし/たいめし
        今治に到着/いまばりにとうちゃく 西条/さいじょう 宇和島で合流しよう/うわじまでごうりゅうしよう 大洲/おおず 八幡浜/やわたはま
        しまなみ海道を目印に/しまなみかいどうをめじるしに 佐田岬/さだみさき 四国カルストの写真が届いた/しこくかるすとのしゃしんがとどいた 内子座/うちこざ 面河渓/おもごけい
        砥部焼/とべやき 伊予水引/いよみずひき じゃこ天/じゃこてん いよかん/いよかん 坊っちゃん団子/ぼっちゃんだんご
      `,
      39: `
        高知/こうち 四万十市で集合/しまんとしでしゅうごう 牧野植物園が見えた/まきのしょくぶつえんがみえた 桂浜の向こうに雲/かつらはまのむこうにくも カツオのたたき/かつおのたたき
        室戸で点呼/むろとでてんこ 安芸/あき 須崎の手前まで/すさきのてまえまで 南国市/なんこくし 宿毛/すくも
        仁淀川が見えてきた/によどがわがみえてきた 足摺岬/あしずりみさき 龍河洞も地図で探そう/りゅうがどうもちずでさがそう 中津渓谷/なかつけいこく モネの庭/もねのにわ
        よさこい/よさこい 土佐和紙/とさわし ゆずぽん酢/ゆずぽんず 芋けんぴ/いもけんぴ 鍋焼きラーメン/なべやきらーめん
      `,
      40: `
        福岡/ふくおか 博多を経由/はかたをけいゆ 太宰府天満宮の周辺を確認/だざいふてんまんぐうのしゅうへんをかくにん 糸島の海岸に朝日が差す/いとしまのかいがんにあさひがさす 辛子明太子/からしめんたいこ
        門司へ出発/もじへしゅっぱつ 久留米/くるめ 柳川まであと少し/やながわまであとすこし 飯塚/いいづか 宗像/むなかた
        篠栗の森を見に行こう/ささぐりのもりをみにいこう 英彦山/ひこさん 海の中道の記録を取る/うみのなかみちのきろくをとる 秋月の城下町/あきづきのじょうかまち 宮地嶽神社/みやじだけじんじゃ
        小石原焼/こいしわらやき 山笠/やまかさ もつ鍋/もつなべ 梅ヶ枝餅/うめがえもち ごまさば/ごまさば
      `,
      41: `
        佐賀/さが 有田まではこの道/ありたまではこのみち 吉野ヶ里遺跡を地図に記録/よしのがりいせきをちずにきろく 有明海を望む/ありあけかいをのぞむ 小城羊羹/おぎようかん
        唐津行きの便/からついきのびん 鳥栖/とす 伊万里へはこの道/いまりへはこのみち 嬉野/うれしの 武雄/たけお
        七ツ釜にも寄ろう/ななつがまにもよろう 浜野浦の棚田/はまのうらのたなだ 波戸岬の写真を撮る/はどみさきのしゃしんをとる 祐徳稲荷/ゆうとくいなり 大魚神社の海中鳥居/おおうおじんじゃのかいちゅうとりい
        鍋島緞通/なべしまだんつう バルーンフェスタ/ばるーんふぇすた イカの活き造り/いかのいきづくり シシリアンライス/ししりあんらいす 温泉湯豆腐/おんせんゆどうふ
      `,
      42: `
        長崎/ながさき 佐世保に向かおう/させぼにむかおう 眼鏡橋の案内板/めがねばしのあんないばん 稲佐山の方角へ/いなさやまのほうがくへ 長崎カステラ/ながさきかすてら
        諫早に到着/いさはやにとうちゃく 平戸/ひらど 島原で合流しよう/しまばらでごうりゅうしよう 対馬/つしま 五島/ごとう
        軍艦島を目印に/ぐんかんじまをめじるしに 石岳展望台/いしだけてんぼうだい 仁田峠の写真が届いた/にたとうげのしゃしんがとどいた 大浦天主堂/おおうらてんしゅどう 出島/でじま
        波佐見焼/はさみやき 蛇踊り/じゃおどり ちゃんぽん/ちゃんぽん 皿うどん/さらうどん 角煮まんじゅう/かくにまんじゅう
      `,
      43: `
        熊本/くまもと 玉名で集合/たまなでしゅうごう 熊本城が見えた/くまもとじょうがみえた 阿蘇山の向こうに雲/あそさんのむこうにくも からしれんこん/からしれんこん
        天草で点呼/あまくさでてんこ 八代/やつしろ 水俣の手前まで/みなまたのてまえまで 菊池/きくち 山鹿/やまが
        草千里が見えてきた/くさせんりがみえてきた 鍋ヶ滝/なべがたき 通潤橋も地図で探そう/つうじゅんきょうもちずでさがそう 崎津教会/さきつきょうかい 白川水源/しらかわすいげん
        灯籠踊り/とうろうおどり 肥後象嵌/ひごぞうがん 馬刺し/ばさし いきなり団子/いきなりだんご 太平燕/たいぴーえん
      `,
      44: `
        大分/おおいた 別府を経由/べっぷをけいゆ 宇佐神宮の周辺を確認/うさじんぐうのしゅうへんをかくにん 由布岳に朝日が差す/ゆふだけにあさひがさす とり天/とりてん
        中津へ出発/なかつへしゅっぱつ 日田/ひた 竹田まであと少し/たけたまであとすこし 佐伯/さいき 臼杵/うすき
        原尻の滝を見に行こう/はらじりのたきをみにいこう 慈恩の滝/じおんのたき 九重連山の記録を取る/くじゅうれんざんのきろくをとる 岡城跡/おかじょうあと 高崎山/たかさきやま
        小鹿田焼/おんたやき 竹細工/たけざいく だんご汁/だんごじる かぼす/かぼす やせうま/やせうま
      `,
      45: `
        宮崎/みやざき 日南まではこの道/にちなんまではこのみち 鵜戸神宮を地図に記録/うどじんぐうをちずにきろく 高千穂峡を望む/たかちほきょうをのぞむ 冷や汁/ひやじる
        都城行きの便/みやこのじょういきのびん 延岡/のべおか 小林へはこの道/こばやしへはこのみち 日向/ひゅうが 西都/さいと
        青島にも寄ろう/あおしまにもよろう 都井岬/といみさき えびの高原の写真を撮る/えびのこうげんのしゃしんをとる 天岩戸神社/あまのいわとじんじゃ 照葉大吊橋/てるはおおつりばし
        夜神楽/よかぐら 飫肥杉/おびすぎ チキン南蛮/ちきんなんばん 肉巻きおにぎり/にくまきおにぎり 完熟マンゴー/かんじゅくまんごー
      `,
      46: `
        鹿児島/かごしま 指宿に向かおう/いぶすきにむかおう 仙巌園の案内板/せんがんえんのあんないばん 桜島の方角へ/さくらじまのほうがくへ さつま揚げ/さつまあげ
        出水に到着/いずみにとうちゃく 霧島/きりしま 薩摩川内で合流しよう/さつませんだいでごうりゅうしよう 鹿屋/かのや 枕崎/まくらざき
        屋久島を目印に/やくしまをめじるしに 奄美大島/あまみおおしま 甑島の写真が届いた/こしきしまのしゃしんがとどいた 開聞岳/かいもんだけ 曾木の滝/そぎのたき
        大島紬/おおしまつむぎ 薩摩切子/さつまきりこ 白くま/しろくま 黒酢/くろず あくまき/あくまき
      `,
      47: `
        沖縄/おきなわ 那覇で集合/なはでしゅうごう 首里城が見えた/しゅりじょうがみえた 慶良間諸島の向こうに雲/けらましょとうのむこうにくも 沖縄そば/おきなわそば
        名護で点呼/なごでてんこ 糸満/いとまん 浦添の手前まで/うらそえのてまえまで うるま/うるま 読谷/よみたん
        万座毛が見えてきた/まんざもうがみえてきた 石垣島/いしがきじま 伊江島も地図で探そう/いえじまもちずでさがそう 川平湾/かびらわん 斎場御嶽/せーふぁうたき
        エイサー/えいさー 紅型/びんがた サーターアンダギー/さーたーあんだぎー 海ぶどう/うみぶどう ラフテー/らふてー
      `,
    },
    usa: {
      1: `
        アラバマ州/あらばましゅう ハンツビルに向かおう/はんつびるにむかおう デキシー鉄道博物館の案内板/できしーてつどうはくぶつかんのあんないばん モービル湾の方角へ/もーびるわんのほうがくへ ホワイトソースのチキン/ほわいとそーすのちきん
        バーミングハムに到着/ばーみんぐはむにとうちゃく モンゴメリー/もんごめりー タスカルーサで合流しよう/たすかるーさでごうりゅうしよう オーバーン/おーばーん セルマ/せるま
        ガルフショアーズを目印に/がるふしょあーずをめじるしに リトルリバー峡谷/りとるりばーきょうこく チハ山の写真が届いた/ちはさんのしゃしんがとどいた レイクマーティン/れいくまーてぃん バルカン像/ばるかんぞう
        アイアンボウルの歓声/あいあんぼうるのかんせい マッスルショールズのスタジオ/まっするしょーるずのすたじお フライドグリーントマト/ふらいどぐりーんとまと ピーカンパイ/ぴーかんぱい ピーチパーク/ぴーちぱーく
      `,
      2: `
        アラスカ州/あらすかしゅう アンカレジで集合/あんかれじでしゅうごう デナリ国立公園が見えた/でなりこくりつこうえんがみえた マタヌスカ氷河の向こうに雲/またぬすかひょうがのむこうにくも スモークサーモン/すもーくさーもん
        フェアバンクスで点呼/ふぇあばんくすでてんこ ジュノー/じゅのー シトカの手前まで/しとかのてまえまで スワード/すわーど コディアック/こでぃあっく
        グレイシャーベイが見えてきた/ぐれいしゃーべいがみえてきた ケナイフィヨルド/けないふぃよるど オーロラの光/おーろらのひかり ユーコン川/ゆーこんがわ プリンスウィリアム湾/ぷりんすうぃりあむわん
        犬ぞりレース/いぬぞりれーす トーテムポール/とーてむぽーる キングクラブ/きんぐくらぶ オヒョウ/おひょう トナカイソーセージ/となかいそーせーじ
      `,
      4: `
        アリゾナ州/ありぞなしゅう フラッグスタッフまではこの道/ふらっぐすたっふまではこのみち キャメルバック山を地図に記録/きゃめるばっくさんをちずにきろく グランドキャニオンを望む/ぐらんどきゃにおんをのぞむ ソノラ風ホットドッグ/そのらふうほっとどっぐ
        フェニックス行きの便/ふぇにっくすいきのびん ツーソン/つーそん セドナへはこの道/せどなへはこのみち ユマ/ゆま スコッツデール/すこっつでーる
        アンテロープキャニオンにも寄ろう/あんてろーぷきゃにおんにもよろう ペトリファイドフォレスト/ぺとりふぁいどふぉれすと サワロサボテンの写真を撮る/さわろさぼてんのしゃしんをとる ハバス滝/はばすだき スライドロック/すらいどろっく
        モニュメントバレー/もにゅめんとばれー ホピの織物/ほぴのおりもの ウチワサボテンの実/うちわさぼてんのみ フライドブレッド/ふらいどぶれっど ソノラ砂漠/そのらさばく
      `,
      5: `
        アーカンソー州/あーかんそーしゅう リトルロックに向かおう/りとるろっくにむかおう ホットスプリングスの案内板/ほっとすぷりんぐすのあんないばん オザーク高原の方角へ/おざーくこうげんのほうがくへ ナマズのフライ/なまずのふらい
        フェイエットビルに到着/ふぇいえっとびるにとうちゃく ベントンビル/べんとんびる フォートスミスで合流しよう/ふぉーとすみすでごうりゅうしよう ジョーンズボロ/じょーんずぼろ ユーレカスプリングス/ゆーれかすぷりんぐす
        バッファロー国立河川を目印に/ばっふぁろーこくりつかせんをめじるしに プチジーン州立公園/ぷちじーんしゅうりつこうえん マウントマガジンの写真が届いた/まうんとまがじんのしゃしんがとどいた クリスタルブリッジズ/くりすたるぶりっじず クレーターオブダイヤモンズ/くれーたーおぶだいやもんず
        ブランチャードスプリングス/ぶらんちゃーどすぷりんぐす ホワイト川/ほわいとがわ フライドピクルス/ふらいどぴくるす ポッサムパイ/ぽっさむぱい チョコレートグレービー/ちょこれーとぐれーびー
      `,
      6: `
        カリフォルニア州/かりふぉるにあしゅう サンフランシスコで集合/さんふらんしすこでしゅうごう ゴールデンゲートブリッジが見えた/ごーるでんげーとぶりっじがみえた ヨセミテ渓谷の向こうに雲/よせみてけいこくのむこうにくも サワードウ/さわーどう
        ロサンゼルスで点呼/ろさんぜるすでてんこ サンディエゴ/さんでぃえご サクラメントの手前まで/さくらめんとのてまえまで パサデナ/ぱさでな モントレー/もんとれー
        デスバレーが見えてきた/ですばれーがみえてきた ビッグサー/びっぐさー タホ湖も地図で探そう/たほこもちずでさがそう ジョシュアツリー/じょしゅあつりー ハリウッドサイン/はりうっどさいん
        レッドウッドの森/れっどうっどのもり ケーブルカー/けーぶるかー フィッシュタコス/ふぃっしゅたこす アボカドトースト/あぼかどとーすと アーモンド/あーもんど
      `,
      8: `
        コロラド州/ころらどしゅう デンバーまではこの道/でんばーまではこのみち レッドロックス野外劇場を地図に記録/れっどろっくすやがいげきじょうをちずにきろく マルーンベルズを望む/まるーんべるずをのぞむ グリーンチリ/ぐりーんちり
        ボルダー行きの便/ぼるだーいきのびん アスペン/あすぺん ベイルへはこの道/べいるへはこのみち プエブロ/ぷえぶろ デュランゴ/でゅらんご
        メサベルデにも寄ろう/めさべるでにもよろう グレートサンドデューンズ/ぐれーとさんどでゅーんず パイクスピークの写真を撮る/ぱいくすぴーくのしゃしんをとる ガーデンオブザゴッズ/がーでんおぶざごっず ロイヤルゴージ/ろいやるごーじ
        ゴールドラッシュの鉱山跡/ごーるどらっしゅのこうざんあと フォートコリンズ/ふぉーとこりんず 高原のラム料理/こうげんのらむりょうり パリセードの桃/ぱりせーどのもも ロッキーフォードのメロン/ろっきーふぉーどのめろん
      `,
      9: `
        コネチカット州/こねちかっとしゅう ミドルタウンに向かおう/みどるたうんにむかおう ミスティックの造船所の案内板/みすてぃっくのぞうせんじょのあんないばん フーサトニック川の方角へ/ふーさとにっくがわのほうがくへ ニューヘイブンピザ/にゅーへいぶんぴざ
        ハートフォードに到着/はーとふぉーどにとうちゃく ブリッジポート/ぶりっじぽーと スタンフォードで合流しよう/すたんふぉーどでごうりゅうしよう ノーウォーク/のーうぉーく ウォーターベリー/うぉーたーべりー
        ジレット城を目印に/じれっとじょうをめじるしに ハモナセットビーチ/はもなせっとびーち スリーピングジャイアントの写真が届いた/すりーぴんぐじゃいあんとのしゃしんがとどいた タルコット山/たるこっとさん エセックス蒸気鉄道/えせっくすじょうきてつどう
        イエール大学/いえーるだいがく マークトウェインの家/まーくとうぇいんのいえ 蒸しチーズバーガー/むしちーずばーがー シードル/しーどる ナツメグ州の愛称/なつめぐしゅうのあいしょう
      `,
      10: `
        デラウェア州/でらうぇあしゅう ドーバーで集合/どーばーでしゅうごう ルイスの灯台が見えた/るいすのとうだいがみえた ボンベイフックの湿地の向こうに雲/ぼんべいふっくのしっちのむこうにくも スクラップル/すくらっぷる
        ウィルミントンで点呼/うぃるみんとんでてんこ ニューキャッスル/にゅーきゃっする リホボスビーチの手前まで/りほぼすびーちのてまえまで ミルフォード/みるふぉーど スミルナ/すみるな
        ケープヘンローペンが見えてきた/けーぷへんろーぺんがみえてきた ブランディワイン渓谷/ぶらんでぃわいんけいこく フォートマイルズも地図で探そう/ふぉーとまいるずもちずでさがそう ウィンタートゥール/うぃんたーとぅーる ハグレー博物館/はぐれーはくぶつかん
        ベサニービーチ/べさにーびーち トラップポンド州立公園/とらっぷぽんどしゅうりつこうえん ピーチパイ/ぴーちぱい 塩水タフィー/しおみずたふぃー ボードウォークのポテト/ぼーどうぉーくのぽてと
      `,
      12: `
        フロリダ州/ふろりだしゅう マイアミまではこの道/まいあみまではこのみち ケネディ宇宙センターを地図に記録/けねでぃうちゅうせんたーをちずにきろく エバーグレーズを望む/えばーぐれーずをのぞむ キーライムパイ/きーらいむぱい
        オーランド行きの便/おーらんどいきのびん タンパ/たんぱ ジャクソンビルへはこの道/じゃくそんびるへはこのみち セントオーガスティン/せんとおーがすてぃん ペンサコーラ/ぺんさこーら
        ドライトートゥガスにも寄ろう/どらいとーとぅがすにもよろう サニベル島/さにべるとう マナティーの入り江の写真を撮る/まなてぃーのいりえのしゃしんをとる オキーチョビー湖/おきーちょびーこ サルバドールダリ美術館/さるばどーるだりびじゅつかん
        カスティーヨ砦/かすてぃーよとりで マングローブ林/まんぐろーぶばやし キューバンサンド/きゅーばんさんど オレンジジュース/おれんじじゅーす フライドコンチ/ふらいどこんち
      `,
      13: `
        ジョージア州/じょーじあしゅう サバンナに向かおう/さばんなにむかおう フォーサイス公園の案内板/ふぉーさいすこうえんのあんないばん ストーンマウンテンの方角へ/すとーんまうんてんのほうがくへ ピーチコブラー/ぴーちこぶらー
        アトランタに到着/あとらんたにとうちゃく オーガスタ/おーがすた メイコンで合流しよう/めいこんでごうりゅうしよう アセンズ/あせんず ヴァルドスタ/ゔぁるどすた
        タルラ渓谷を目印に/たるらけいこくをめじるしに ジキル島/じきるとう カンバーランド島の写真が届いた/かんばーらんどとうのしゃしんがとどいた プロビデンスキャニオン/ぷろびでんすきゃにおん オキーフェノキー湿地/おきーふぇのきーしっち
        ピードモント公園/ぴーどもんとこうえん リトルホワイトハウス/りとるほわいとはうす ピーカンの砂糖がけ/ぴーかんのさとうがけ スイートオニオン/すいーとおにおん 茹でピーナッツ/ゆでぴーなっつ
      `,
      15: `
        ハワイ州/はわいしゅう ホノルルを経由/ほのるるをけいゆ イオラニ宮殿の周辺を確認/いおらにきゅうでんのしゅうへんをかくにん ダイヤモンドヘッドに朝日が差す/だいやもんどへっどにあさひがさす ポケ/ぽけ
        ヒロへ出発/ひろへしゅっぱつ カイルアコナ/かいるあこな ラハイナまであと少し/らはいなまであとすこし ハナレイ/はなれい カパア/かぱあ
        キラウエア火山を見に行こう/きらうえあかざんをみにいこう ハレアカラ/はれあから ワイメア渓谷の記録を取る/わいめあけいこくのきろくをとる ナパリ海岸/なぱりかいがん マウナケア/まうなけあ
        フラダンス/ふらだんす ウクレレ/うくれれ ロコモコ/ろこもこ マラサダ/まらさだ シェイブアイス/しぇいぶあいす
      `,
      16: `
        アイダホ州/あいだほしゅう ボイシまではこの道/ぼいしまではこのみち シティオブロックスを地図に記録/してぃおぶろっくすをちずにきろく ショショーニ滝を望む/しょしょーにだきをのぞむ ハックルベリージャム/はっくるべりーじゃむ
        レックスバーグ行きの便/れっくすばーぐいきのびん ポカテロ/ぽかてろ コーダレーンへはこの道/こーだれーんへはこのみち モスコー/もすこー ツインフォールズ/ついんふぉーるず
        クレーターズオブザムーンにも寄ろう/くれーたーずおぶざむーんにもよろう ソートゥース山脈/そーとぅーすさんみゃく ヘルズキャニオンの写真を撮る/へるずきゃにおんのしゃしんをとる レッドフィッシュ湖/れっどふぃっしゅこ ブルーノー砂丘/ぶるーのーさきゅう
        サンバレー/さんばれー ベイクドポテト/べいくどぽてと スターガーネット/すたーがーねっと レインボートラウト/れいんぼーとらうと スパッドキャンディー/すぱっどきゃんでぃー
      `,
      17: `
        イリノイ州/いりのいしゅう シカゴに向かおう/しかごにむかおう クラウドゲートの案内板/くらうどげーとのあんないばん ミシガン湖の方角へ/みしがんこのほうがくへ ディープディッシュピザ/でぃーぷでぃっしゅぴざ
        スプリングフィールドに到着/すぷりんぐふぃーるどにとうちゃく ピオリア/ぴおりあ ロックフォードで合流しよう/ろっくふぉーどでごうりゅうしよう シャンペーン/しゃんぺーん ガリーナ/がりーな
        スターブドロックを目印に/すたーぶどろっくをめじるしに ショーニー国有林/しょーにーこくゆうりん カホキア墳丘の写真が届いた/かほきあふんきゅうのしゃしんがとどいた バハイ礼拝堂/ばはいれいはいどう リンカーンの家/りんかーんのいえ
        アドラー天文台/あどらーてんもんだい ブルースフェスティバル/ぶるーすふぇすてぃばる イタリアンビーフ/いたりあんびーふ ポップコーンミックス/ぽっぷこーんみっくす ホースシューサンド/ほーすしゅーさんど
      `,
      18: `
        インディアナ州/いんでぃあなしゅう インディアナポリスで集合/いんでぃあなぽりすでしゅうごう スピードウェイが見えた/すぴーどうぇいがみえた モンロー湖の向こうに雲/もんろーこのむこうにくも テンダーロインサンド/てんだーろいんさんど
        フォートウェインで点呼/ふぉーとうぇいんでてんこ エバンズビル/えばんずびる マンシーの手前まで/まんしーのてまえまで サウスベンド/さうすべんど ゲーリー/げーりー
        ターキーラン州立公園が見えてきた/たーきーらんしゅうりつこうえんがみえてきた ブラウン郡の森/ぶらうんぐんのもり ティッペカヌー川も地図で探そう/てぃっぺかぬーがわもちずでさがそう マレンゴ洞窟/まれんごどうくつ フレンチリックの温泉/ふれんちりっくのおんせん
        ノートルダム大学/のーとるだむだいがく カバードブリッジ/かばーどぶりっじ シュガークリームパイ/しゅがーくりーむぱい サイダーの果樹園/さいだーのかじゅえん フージャーバスケ/ふーじゃーばすけ
      `,
      19: `
        アイオワ州/あいおわしゅう デモインを経由/でもいんをけいゆ マディソン郡の屋根付き橋/までぃそんぐんのやねつきばし ロウスヒルズに朝日が差す/ろうすひるずにあさひがさす スイートコーン/すいーとこーん
        シーダーラピッズへ出発/しーだーらぴっずへしゅっぱつ ダベンポート/だべんぽーと スーシティまであと少し/すーしてぃまであとすこし エイムズ/えいむず ダビューク/だびゅーく
        マコケタ洞窟を見に行こう/まこけたどうくつをみにいこう エフィジーマウンズ/えふぃじーまうんず パイクスピーク州立公園の記録を取る/ぱいくすぴーくしゅうりつこうえんのきろくをとる スピリット湖/すぴりっとこ アマナ集落/あまなしゅうらく
        フィールドオブドリームス/ふぃーるどおぶどりーむす バターの牛像/ばたーのうしぞう ルースミートサンド/るーすみーとさんど サワーチェリーパイ/さわーちぇりーぱい カバードワゴン/かばーどわごん
      `,
      20: `
        カンザス州/かんざすしゅう トピカまではこの道/とぴかまではこのみち コスモスフィアを地図に記録/こすもすふぃあをちずにきろく フリントヒルズを望む/ふりんとひるずをのぞむ 小麦畑を抜けて/こむぎばたけをぬけて
        ウィチタ行きの便/うぃちたいきのびん ローレンス/ろーれんす ドッジシティへはこの道/どっじしてぃへはこのみち マンハッタン/まんはったん サライナ/さらいな
        チョークピラミッドにも寄ろう/ちょーくぴらみっどにもよろう トールグラス大草原/とーるぐらすだいそうげん シマロン川の写真を撮る/しまろんがわのしゃしんをとる チェイニー湖/ちぇいにーこ キーパーオブザプレーンズ/きーぱーおぶざぷれーんず
        ブートヒル博物館/ぶーとひるはくぶつかん オズの博物館/おずのはくぶつかん ヒマワリの種/ひまわりのたね スモークブリスケット/すもーくぶりすけっと プレーリーの蜂蜜/ぷれーりーのはちみつ
      `,
      21: `
        ケンタッキー州/けんたっきーしゅう ルイビルに向かおう/るいびるにむかおう チャーチルダウンズの案内板/ちゃーちるだうんずのあんないばん マンモスケーブの方角へ/まんもすけーぶのほうがくへ ホットブラウン/ほっとぶらうん
        レキシントンに到着/れきしんとんにとうちゃく ボーリンググリーン/ぼーりんぐぐりーん フランクフォートで合流しよう/ふらんくふぉーとでごうりゅうしよう オーエンズボロ/おーえんずぼろ パデューカ/ぱでゅーか
        レッドリバー渓谷を目印に/れっどりばーけいこくをめじるしに カンバーランド滝/かんばーらんどだき ランドビトウィーンザレイクスの写真が届いた/らんどびとうぃーんざれいくすのしゃしんがとどいた ナチュラルブリッジ/なちゅらるぶりっじ メアリートッドの家/めありーとっどのいえ
        国立コルベット博物館/こくりつこるべっとはくぶつかん バンジョーの音/ばんじょーのおと バーグー/ばーぐー ミントジュレップ/みんとじゅれっぷ ベネディクティンのサンド/べねでぃくてぃんのさんど
      `,
      22: `
        ルイジアナ州/るいじあなしゅう ニューオーリンズで集合/にゅーおーりんずでしゅうごう ジャクソン広場が見えた/じゃくそんひろばがみえた アチャファラヤ湿地の向こうに雲/あちゃふぁらやしっちのむこうにくも ガンボ/がんぼ
        バトンルージュで点呼/ばとんるーじゅでてんこ ラファイエット/らふぁいえっと シュリーブポートの手前まで/しゅりーぶぽーとのてまえまで レイクチャールズ/れいくちゃーるず ホーマ/ほーま
        ポンチャートレイン湖が見えてきた/ぽんちゃーとれいんこがみえてきた エイブリー島/えいぶりーとう グランドアイルも地図で探そう/ぐらんどあいるもちずでさがそう レッド川/れっどがわ マルディグラ/まるでぃぐら
        サッチモのトランペット/さっちものとらんぺっと スチームボート/すちーむぼーと ジャンバラヤ/じゃんばらや ベニエ/べにえ ザリガニのエトゥフェ/ざりがにのえとぅふぇ
      `,
      23: `
        メイン州/めいんしゅう ルイストンを経由/るいすとんをけいゆ ポートランド岬灯台/ぽーとらんどみさきとうだい アカディア国立公園に朝日が差す/あかでぃあこくりつこうえんにあさひがさす ロブスターロール/ろぶすたーろーる
        バンゴーへ出発/ばんごーへしゅっぱつ バース/ばーす バーハーバーまであと少し/ばーはーばーまであとすこし カムデン/かむでん ケネバンクポート/けねばんくぽーと
        バクスター州立公園を見に行こう/ばくすたーしゅうりつこうえんをみにいこう カターディン山/かたーでぃんさん ムースヘッド湖の記録を取る/むーすへっどこのきろくをとる ペノブスコット湾/ぺのぶすこっとわん アラガッシュ水路/あらがっしゅすいろ
        ブーン島/ぶーんとう 三本マストの帆船/さんぼんますとのはんせん ワイルドブルーベリー/わいるどぶるーべりー ウーピーパイ/うーぴーぱい ポテトキャンディー/ぽてときゃんでぃー
      `,
      24: `
        メリーランド州/めりーらんどしゅう アナポリスまではこの道/あなぽりすまではこのみち フォートマクヘンリーを地図に記録/ふぉーとまくへんりーをちずにきろく チェサピーク湾を望む/ちぇさぴーくわんをのぞむ クラブケーキ/くらぶけーき
        ボルチモア行きの便/ぼるちもあいきのびん フレデリック/ふれでりっく ロックビルへはこの道/ろっくびるへはこのみち ソールズベリー/そーるずべりー オーシャンシティ/おーしゃんしてぃ
        アサティーグ島にも寄ろう/あさてぃーぐとうにもよろう クニンガム滝/くにんがむだき ディープクリーク湖の写真を撮る/でぃーぷくりーくこのしゃしんをとる ブラックウォーター保護区/ぶらっくうぉーたーほごく アンティータムの史跡/あんてぃーたむのしせき
        ウォルターズ美術館/うぉるたーずびじゅつかん パタプスコ川/ぱたぷすこがわ スミス島ケーキ/すみすとうけーき ピットビーフ/ぴっとびーふ ブルークラブ/ぶるーくらぶ
      `,
      25: `
        マサチューセッツ州/まさちゅーせっつしゅう ニューベッドフォードに向かおう/にゅーべっどふぉーどにむかおう オールドノース教会の案内板/おーるどのーすきょうかいのあんないばん ケープコッドの方角へ/けーぷこっどのほうがくへ ボストンクリームパイ/ぼすとんくりーむぱい
        ケンブリッジに到着/けんぶりっじにとうちゃく グロスター/ぐろすたー ウースターで合流しよう/うーすたーでごうりゅうしよう ニュートン/にゅーとん ピッツフィールド/ぴっつふぃーるど
        マーサズヴィニヤードを目印に/まーさずゔぃにやーどをめじるしに ナンタケット島/なんたけっととう バークシャー丘陵の写真が届いた/ばーくしゃーきゅうりょうのしゃしんがとどいた グレイロック山/ぐれいろっくさん ウォールデン池/うぉーるでんいけ
        プリマスロック/ぷりますろっく ローウェルの紡績工場/ろーうぇるのぼうせきこうじょう クラムチャウダー/くらむちゃうだー ベイクドビーンズ/べいくどびーんず クランベリー/くらんべりー
      `,
      26: `
        ミシガン州/みしがんしゅう デトロイトで集合/でとろいとでしゅうごう マキノー橋が見えた/まきのーばしがみえた スリーピングベア砂丘の向こうに雲/すりーぴんぐべあさきゅうのむこうにくも チェリーパイ/ちぇりーぱい
        アナーバーで点呼/あなーばーでてんこ グランドラピッズ/ぐらんどらぴっず ランシングの手前まで/らんしんぐのてまえまで フリント/ふりんと トラバースシティ/とらばーすしてぃ
        ピクチャードロックスが見えてきた/ぴくちゃーどろっくすがみえてきた ターカメノン滝/たーかめのんだき アイルロイヤルも地図で探そう/あいるろいやるもちずでさがそう ポーキュパイン山地/ぽーきゅぱいんさんち ヒューロン湖/ひゅーろんこ
        ヘンリーフォード博物館/へんりーふぉーどはくぶつかん モータウンのレコードを聴く/もーたうんのれこーどをきく コニードッグ/こにーどっぐ ブルームーンアイス/ぶるーむーんあいす サクランボの収穫/さくらんぼのしゅうかく
      `,
      27: `
        ミネソタ州/みねそたしゅう ミネアポリスを経由/みねあぽりすをけいゆ ストーンアーチ橋の周辺を確認/すとーんあーちきょうのしゅうへんをかくにん スペリオル湖に朝日が差す/すぺりおるこにあさひがさす ワイルドライススープ/わいるどらいすすーぷ
        セントポールへ出発/せんとぽーるへしゅっぱつ ダルース/だるーす ウィノナまであと少し/うぃのなまであとすこし ブルーミントン/ぶるーみんとん マンケート/まんけーと
        バウンダリーウォーターズを見に行こう/ばうんだりーうぉーたーずをみにいこう ボヤージャーズ国立公園/ぼやーじゃーずこくりつこうえん イタスカ湖の記録を取る/いたすかこのきろくをとる ミネハハの滝/みねははのたき スプリットロック灯台/すぷりっとろっくとうだい
        ガスリー劇場/がすりーげきじょう カヌーの水路/かぬーのすいろ ジューシールーシー/じゅーしーるーしー ホットディッシュ/ほっとでぃっしゅ ハニークリスプ/はにーくりすぷ
      `,
      28: `
        ミシシッピ州/みししっぴしゅう ナチェズまではこの道/なちぇずまではこのみち ヴィックスバーグの史跡を地図に記録/ゔぃっくすばーぐのしせきをちずにきろく ヤズー川を望む/やずーがわをのぞむ マッドパイ/まっどぱい
        ジャクソン行きの便/じゃくそんいきのびん ビロクシ/びろくし ガルフポートへはこの道/がるふぽーとへはこのみち テューペロ/てゅーぺろ オックスフォード/おっくすふぉーど
        デソト国有林にも寄ろう/でそとこくゆうりんにもよろう ホーン島/ほーんとう パスカグーラ川の写真を撮る/ぱすかぐーらがわのしゃしんをとる ローワンオーク/ろーわんおーく ウィンターズビルの墳丘/うぃんたーずびるのふんきゅう
        ブルースのハーモニカ/ぶるーすのはーもにか 堤防沿いの綿畑/ていぼうぞいのわたばたけ ホットタマレス/ほっとたまれす ポーボーイ/ぽーぼーい キャラメルケーキ/きゃらめるけーき
      `,
      29: `
        ミズーリ州/みずーりしゅう セントチャールズに向かおう/せんとちゃーるずにむかおう ゲートウェイアーチの案内板/げーとうぇいあーちのあんないばん オザーク湖の方角へ/おざーくこのほうがくへ セントルイス風リブ/せんとるいすふうりぶ
        カンザスシティに到着/かんざすしてぃにとうちゃく セデーリア/せでーりあ ブランソンで合流しよう/ぶらんそんでごうりゅうしよう ジェファーソンシティ/じぇふぁーそんしてぃ ジョプリン/じょぷりん
        マークトウェイン国有林を目印に/まーくとうぇいんこくゆうりんをめじるしに エレファントロックス/えれふぁんとろっくす オノンダガ洞窟の写真が届いた/おのんだがどうくつのしゃしんがとどいた テーブルロック湖/てーぶるろっくこ シルバーダラーシティ/しるばーだらーしてぃ
        ハンニバルの川岸/はんにばるのかわぎし ユニオン駅の天井/ゆにおんえきのてんじょう トーストラビオリ/とーすとらびおり グーイーバターケーキ/ぐーいーばたーけーき バーントエンド/ばーんとえんど
      `,
      30: `
        モンタナ州/もんたなしゅう ミズーラで集合/みずーらでしゅうごう グレイシャーの山岳道路が見えた/ぐれいしゃーのさんがくどうろがみえた フラットヘッド湖の向こうに雲/ふらっとへっどこのむこうにくも ハックルベリーパイ/はっくるべりーぱい
        ビリングスで点呼/びりんぐすでてんこ ヘレナ/へれな ボーズマンの手前まで/ぼーずまんのてまえまで ビュート/びゅーと グレートフォールズ/ぐれーとふぉーるず
        ベアトゥース山脈が見えてきた/べあとぅーすさんみゃくがみえてきた ビッグホーン峡谷/びっぐほーんきょうこく マディソン川も地図で探そう/までぃそんがわもちずでさがそう ルイスアンドクラーク洞窟/るいすあんどくらーくどうくつ バナックの廃鉱町/ばなっくのはいこうまち
        ロッキー博物館/ろっきーはくぶつかん 銅の採掘跡/どうのさいくつあと パスティ/ぱすてぃ 山のトラウト/やまのとらうと エルクの燻製/えるくのくんせい
      `,
      31: `
        ネブラスカ州/ねぶらすかしゅう オマハを経由/おまはをけいゆ チムニーロックの周辺を確認/ちむにーろっくのしゅうへんをかくにん サンドヒルズに朝日が差す/さんどひるずにあさひがさす ランザサンド/らんざさんど
        リンカーンへ出発/りんかーんへしゅっぱつ グランドアイランド/ぐらんどあいらんど カーニーまであと少し/かーにーまであとすこし スコッツブラフ/すこっつぶらふ ノースプラット/のーすぷらっと
        プラット川を見に行こう/ぷらっとがわをみにいこう トードスツール岩/とーどすつーるいわ ニオブララ川の記録を取る/におぶららがわのきろくをとる マコノヒー湖/まこのひーこ アッシュフォール化石層/あっしゅふぉーるかせきそう
        カーヘンジ/かーへんじ ポニーエクスプレス/ぽにーえくすぷれす コーンハスカーズ/こーんはすかーず ステーキの炭火焼き/すてーきのすみびやき チーズフレンチ/ちーずふれんち
      `,
      32: `
        ネバダ州/ねばだしゅう ラスベガスまではこの道/らすべがすまではこのみち フーバーダムを地図に記録/ふーばーだむをちずにきろく レッドロック峡谷を望む/れっどろっくきょうこくをのぞむ シュリンプカクテル/しゅりんぷかくてる
        リノ行きの便/りのいきのびん カーソンシティ/かーそんしてぃ エルコへはこの道/えるこへはこのみち イーリー/いーりー バージニアシティ/ばーじにあしてぃ
        バレーオブファイアにも寄ろう/ばれーおぶふぁいあにもよろう グレートベイスン/ぐれーとべいすん リーマン洞窟の写真を撮る/りーまんどうくつのしゃしんをとる ピラミッド湖/ぴらみっどこ ルビー山脈/るびーさんみゃく
        ブラックロック砂漠/ぶらっくろっくさばく ネオン博物館/ねおんはくぶつかん バスク料理/ばすくりょうり パインナッツ/ぱいんなっつ プライムリブ/ぷらいむりぶ
      `,
      33: `
        ニューハンプシャー州/にゅーはんぷしゃーしゅう コンコードに向かおう/こんこーどにむかおう マウントワシントンの登山鉄道の案内板/まうんとわしんとんのとざんてつどうのあんないばん ホワイト山地の方角へ/ほわいとさんちのほうがくへ アップルサイダードーナツ/あっぷるさいだーどーなつ
        マンチェスターに到着/まんちぇすたーにとうちゃく ポーツマス/ぽーつます キーンで合流しよう/きーんでごうりゅうしよう ハノーバー/はのーばー ラコニア/らこにあ
        ウィニペソーキー湖を目印に/うぃにぺそーきーこをめじるしに フランコニアノッチ/ふらんこにあのっち フルーム峡谷の写真が届いた/ふるーむきょうこくのしゃしんがとどいた モナドノック山/もなどのっくさん クロフォード峠/くろふぉーどとうげ
        ストロベリーバンク/すとろべりーばんく ダートマスの時計塔/だーとますのとけいとう パンプキンフェスティバル/ぱんぷきんふぇすてぃばる メープルキャンディー/めーぷるきゃんでぃー グラナイト州の石切り場/ぐらないとしゅうのいしきりば
      `,
      34: `
        ニュージャージー州/にゅーじゃーじーしゅう ニューアークで集合/にゅーあーくでしゅうごう ケープメイ灯台が見えた/けーぷめいとうだいがみえた ジャージー海岸の向こうに雲/じゃーじーかいがんのむこうにくも ポークロール/ぽーくろーる
        トレントンで点呼/とれんとんでてんこ ジャージーシティ/じゃーじーしてぃ プリンストンの手前まで/ぷりんすとんのてまえまで アトランティックシティ/あとらんてぃっくしてぃ ホーボーケン/ほーぼーけん
        パインバレンズが見えてきた/ぱいんばれんずがみえてきた デラウェアウォーターギャップ/でらうぇあうぉーたーぎゃっぷ パターソン大滝も地図で探そう/ぱたーそんおおたきもちずでさがそう リバティ州立公園/りばてぃしゅうりつこうえん アイランドビーチ/あいらんどびーち
        バトスト村/ばとすとむら トーマスエジソンの研究所/とーますえじそんのけんきゅうじょ 塩キャラメル/しおきゃらめる トマトパイ/とまとぱい ジャージートマトの収穫/じゃーじーとまとのしゅうかく
      `,
      35: `
        ニューメキシコ州/にゅーめきしこしゅう サンタフェを経由/さんたふぇをけいゆ タオスプエブロの周辺を確認/たおすぷえぶろのしゅうへんをかくにん ホワイトサンズに朝日が差す/ほわいとさんずにあさひがさす チリシチュー/ちりしちゅー
        アルバカーキへ出発/あるばかーきへしゅっぱつ ラスクルーセス/らすくるーせす ロズウェルまであと少し/ろずうぇるまであとすこし ギャラップ/ぎゃらっぷ ファーミントン/ふぁーみんとん
        カールズバッド洞窟を見に行こう/かーるずばっどどうくつをみにいこう チャコ文化遺跡/ちゃこぶんかいせき バンデリアの岩窟住居の記録を取る/ばんでりあのがんくつじゅうきょのきろくをとる シップロック/しっぷろっく ビスティ荒地/びすてぃあれち
        熱気球の祭典/ねつききゅうのさいてん ターコイズの装飾/たーこいずのそうしょく ソパピーヤ/そぱぴーや ブルーコーンのトルティーヤ/ぶるーこーんのとるてぃーや ビスコチート/びすこちーと
      `,
      36: `
        ニューヨーク州/にゅーよーくしゅう トロイまではこの道/とろいまではこのみち 自由の女神を地図に記録/じゆうのめがみをちずにきろく ナイアガラの滝を望む/ないあがらのたきをのぞむ ベーグルの朝食/べーぐるのちょうしょく
        オールバニ行きの便/おーるばにいきのびん ロチェスター/ろちぇすたー シラキュースへはこの道/しらきゅーすへはこのみち イサカ/いさか サラトガスプリングス/さらとがすぷりんぐす
        アディロンダック山地にも寄ろう/あでぃろんだっくさんちにもよろう ラッチワース渓谷/らっちわーすけいこく レイクプラシッドの写真を撮る/れいくぷらしっどのしゃしんをとる ハドソン川/はどそんがわ ワトキンスグレン/わときんすぐれん
        ブルックリン橋/ぶるっくりんきょう タイムズスクエア/たいむずすくえあ バッファローウィング/ばっふぁろーうぃんぐ アップルサイダー/あっぷるさいだー チーズケーキ/ちーずけーき
      `,
      37: `
        ノースカロライナ州/のーすかろらいなしゅう シャーロットに向かおう/しゃーろっとにむかおう ポーツマス島の案内板/ぽーつますとうのあんないばん アウターバンクスの方角へ/あうたーばんくすのほうがくへ プルドポーク/ぷるどぽーく
        ローリーに到着/ろーりーにとうちゃく ダラム/だらむ アシュビルで合流しよう/あしゅびるでごうりゅうしよう ウィンストンセーラム/うぃんすとんせーらむ グリーンズボロ/ぐりーんずぼろ
        ブルーリッジ山脈を目印に/ぶるーりっじさんみゃくをめじるしに チムニーロック公園/ちむにーろっくこうえん グランドファーザー山の写真が届いた/ぐらんどふぁーざーさんのしゃしんがとどいた ルッキンググラス滝/るっきんぐぐらすだき エノ川/えのがわ
        ビルトモア邸/びるともあてい キティホークの飛行場/きてぃほーくのひこうじょう ハッシュパピー/はっしゅぱぴー モラビアンクッキー/もらびあんくっきー サツマイモパイ/さつまいもぱい
      `,
      38: `
        ノースダコタ州/のーすだこたしゅう ビスマークで集合/びすまーくでしゅうごう ナイフ川の史跡が見えた/ないふがわのしせきがみえた リトルミズーリ川の向こうに雲/りとるみずーりがわのむこうにくも クネーフラスープ/くねーふらすーぷ
        ファーゴで点呼/ふぁーごでてんこ グランドフォークス/ぐらんどふぉーくす マイノットの手前まで/まいのっとのてまえまで ディキンソン/でぃきんそん ジェームズタウン/じぇーむずたうん
        デビルズ湖が見えてきた/でびるずこがみえてきた タートル山地/たーとるさんち セオドアルーズベルト国立公園/せおどあるーずべるとこくりつこうえん サカカウィア湖/さかかうぃあこ シェイエン川/しぇいえんがわ
        ペンビナ渓谷/ぺんびなけいこく 北の大草原/きたのだいそうげん レフセ/れふせ ジューンベリーのジャム/じゅーんべりーのじゃむ ヒマワリ油/ひまわりあぶら
      `,
      39: `
        オハイオ州/おはいおしゅう カントンを経由/かんとんをけいゆ ローブリング橋の周辺を確認/ろーぶりんぐきょうのしゅうへんをかくにん エリー湖に朝日が差す/えりーこにあさひがさす シンシナティチリ/しんしなてぃちり
        クリーブランドへ出発/くりーぶらんどへしゅっぱつ コロンバス/ころんばす デイトンまであと少し/でいとんまであとすこし トレド/とれど アクロン/あくろん
        カイヤホガ渓谷を見に行こう/かいやほがけいこくをみにいこう ホッキングヒルズ/ほっきんぐひるず ケリーズ島の記録を取る/けりーずとうのきろくをとる オールドマンズケーブ/おーるどまんずけーぶ サーペントマウンド/さーぺんとまうんど
        航空博物館/こうくうはくぶつかん ロックの殿堂/ろっくのでんどう バックアイチョコ/ばっくあいちょこ ポーランドボーイ/ぽーらんどぼーい シェーカーレモンパイ/しぇーかーれもんぱい
      `,
      40: `
        オクラホマ州/おくらほましゅう タルサまではこの道/たるさまではこのみち ルート六十六を地図に記録/るーとろくじゅうろくをちずにきろく ウィチタ山地を望む/うぃちたさんちをのぞむ オニオンバーガー/おにおんばーがー
        エドモンド行きの便/えどもんどいきのびん ノーマン/のーまん ロートンへはこの道/ろーとんへはこのみち イーニド/いーにど スティルウォーター/すてぃるうぉーたー
        ターナー滝にも寄ろう/たーなーだきにもよろう ロバーズケーブ/ろばーずけーぶ ブラックメサの写真を撮る/ぶらっくめさのしゃしんをとる グレートソルトプレーンズ/ぐれーとそるとぷれーんず キーストーン湖/きーすとーんこ
        フィルブルック美術館/ふぃるぶるっくびじゅつかん カウボーイの鞍/かうぼーいのくら チキンフライドステーキ/ちきんふらいどすてーき フライドオクラ/ふらいどおくら バーベキューボローニャ/ばーべきゅーぼろーにゃ
      `,
      41: `
        オレゴン州/おれごんしゅう セーラムに向かおう/せーらむにむかおう ピトック邸の案内板/ぴとっくていのあんないばん クレーター湖の方角へ/くれーたーこのほうがくへ マリオンベリーパイ/まりおんべりーぱい
        ポートランドに到着/ぽーとらんどにとうちゃく ユージーン/ゆーじーん ベンドで合流しよう/べんどでごうりゅうしよう アストリア/あすとりあ ニューポート/にゅーぽーと
        コロンビア川峡谷を目印に/ころんびあがわきょうこくをめじるしに キャノンビーチ/きゃのんびーち フッド山の写真が届いた/ふっどさんのしゃしんがとどいた ペインテッドヒルズ/ぺいんてっどひるず シルバーフォールズ/しるばーふぉーるず
        海岸の砂丘/かいがんのさきゅう ウィラメット渓谷/うぃらめっとけいこく ヘーゼルナッツ/へーぜるなっつ ティラムックチーズ/てぃらむっくちーず ラズベリーのソルベ/らずべりーのそるべ
      `,
      42: `
        ペンシルベニア州/ぺんしるべにあしゅう フィラデルフィアで集合/ふぃらでるふぃあでしゅうごう 独立記念館が見えた/どくりつきねんかんがみえた ポコノ山地の向こうに雲/ぽこのさんちのむこうにくも チーズステーキ/ちーずすてーき
        ピッツバーグで点呼/ぴっつばーぐでてんこ ハリスバーグ/はりすばーぐ ランカスターの手前まで/らんかすたーのてまえまで エリー/えりー スクラントン/すくらんとん
        フォーリングウォーターが見えてきた/ふぉーりんぐうぉーたーがみえてきた ゲティスバーグ/げてぃすばーぐ ヒッコリーランも地図で探そう/ひっこりーらんもちずでさがそう オハイオパイル/おはいおぱいる リケッツグレン/りけっつぐれん
        バレーフォージ/ばれーふぉーじ 自由の鐘/じゆうのかね ソフトプレッツェル/そふとぷれっつぇる シューフライパイ/しゅーふらいぱい ファンネルケーキ/ふぁんねるけーき
      `,
      44: `
        ロードアイランド州/ろーどあいらんどしゅう ブリストルまではこの道/ぶりすとるまではこのみち クリフウォークを地図に記録/くりふうぉーくをちずにきろく ナラガンセット湾を望む/ならがんせっとわんをのぞむ コーヒーミルク/こーひーみるく
        プロビデンス行きの便/ぷろびでんすいきのびん ポータケット/ぽーたけっと ウォリックへはこの道/うぉりっくへはこのみち ウーンソケット/うーんそけっと ウェスタリー/うぇすたりー
        ブロック島にも寄ろう/ぶろっくとうにもよろう コナニカット島/こなにかっととう ビーバーテイル灯台の写真を撮る/びーばーているとうだいのしゃしんをとる ミスクアミカットビーチ/みすくあみかっとびーち ゴダード記念公園/ごだーどきねんこうえん
        ウォーターファイア/うぉーたーふぁいあ 銀細工/ぎんざいく クラムケーキ/くらむけーき ジョニーケーキ/じょにーけーき フローズンレモネード/ふろーずんれもねーど
      `,
      45: `
        サウスカロライナ州/さうすかろらいなしゅう チャールストンに向かおう/ちゃーるすとんにむかおう レインボーロウの案内板/れいんぼーろうのあんないばん マートルビーチの方角へ/まーとるびーちのほうがくへ シュリンプとグリッツ/しゅりんぷとぐりっつ
        コロンビアに到着/ころんびあにとうちゃく グリーンビル/ぐりーんびる スパータンバーグで合流しよう/すぱーたんばーぐでごうりゅうしよう ビューフォート/びゅーふぉーと エイケン/えいけん
        コンガリー国立公園を目印に/こんがりーこくりつこうえんをめじるしに テーブルロック山/てーぶるろっくさん フォリービーチの写真が届いた/ふぉりーびーちのしゃしんがとどいた エディスト島/えでぃすととう パリス山/ぱりすさん
        サムター要塞/さむたーようさい スイートグラスのかご/すいーとぐらすのかご ベンネウエハース/べんねうえはーす オクラの煮込み/おくらのにこみ ホッピンジョン/ほっぴんじょん
      `,
      46: `
        サウスダコタ州/さうすだこたしゅう ラピッドシティで集合/らぴっどしてぃでしゅうごう ラシュモア山が見えた/らしゅもあさんがみえた バッドランズの向こうに雲/ばっどらんずのむこうにくも チズリック/ちずりっく
        スーフォールズで点呼/すーふぉーるずでてんこ ピア/ぴあ アバディーンの手前まで/あばでぃーんのてまえまで デッドウッド/でっどうっど カスター/かすたー
        ウィンドケーブが見えてきた/うぃんどけーぶがみえてきた ジュエルケーブ/じゅえるけーぶ シルバン湖も地図で探そう/しるばんこもちずでさがそう スピアフィッシュ峡谷/すぴあふぃっしゅきょうこく ベアビュート/べあびゅーと
        コーンパレス/こーんぱれす ウォールのロードサイド店/うぉーるのろーどさいどてん クーヘン/くーへん フライブレッドタコス/ふらいぶれっどたこす ワイルドプラムジャム/わいるどぷらむじゃむ
      `,
      47: `
        テネシー州/てねしーしゅう ナッシュビルを経由/なっしゅびるをけいゆ グレースランドの周辺を確認/ぐれーすらんどのしゅうへんをかくにん スモーキー山脈に朝日が差す/すもーきーさんみゃくにあさひがさす ホットチキン/ほっとちきん
        メンフィスへ出発/めんふぃすへしゅっぱつ ノックスビル/のっくすびる チャタヌーガまであと少し/ちゃたぬーがまであとすこし クラークスビル/くらーくすびる ジョンソンシティ/じょんそんしてぃ
        ルビー滝を見に行こう/るびーだきをみにいこう フォールクリーク滝/ふぉーるくりーくだき リールフット湖の記録を取る/りーるふっとこのきろくをとる カンバーランド高原/かんばーらんどこうげん ノリス湖/のりすこ
        グランドオールオプリ/ぐらんどおーるおぷり ブルーグラスの演奏/ぶるーぐらすのえんそう ドライラブのリブ/どらいらぶのりぶ ムーンパイ/むーんぱい バナナプディング/ばななぷでぃんぐ
      `,
      48: `
        テキサス州/てきさすしゅう サンアントニオまではこの道/さんあんとにおまではこのみち アラモ砦を地図に記録/あらもとりでをちずにきろく ビッグベンドを望む/びっぐべんどをのぞむ チリコンカン/ちりこんかん
        ヒューストン行きの便/ひゅーすとんいきのびん ダラス/だらす オースティンへはこの道/おーすてぃんへはこのみち エルパソ/えるぱそ フォートワース/ふぉーとわーす
        パロデュロ渓谷にも寄ろう/ぱろでゅろけいこくにもよろう グアダルーペ山地/ぐあだるーぺさんち パドレ島の写真を撮る/ぱどれとうのしゃしんをとる エンチャンテッドロック/えんちゃんてっどろっく ハミルトンプール/はみるとんぷーる
        宇宙飛行の管制室/うちゅうひこうのかんせいしつ ロングホーンの牛/ろんぐほーんのうし 朝食タコス/ちょうしょくたこす チップスとケソ/ちっぷすとけそ コラーチェ/こらーちぇ
      `,
      49: `
        ユタ州/ゆたしゅう ソルトレイクシティに向かおう/そるとれいくしてぃにむかおう デリケートアーチの案内板/でりけーとあーちのあんないばん グレートソルト湖の方角へ/ぐれーとそるとこのほうがくへ フライソースのポテト/ふらいそーすのぽてと
        プロボに到着/ぷろぼにとうちゃく オグデン/おぐでん モアブで合流しよう/もあぶでごうりゅうしよう セントジョージ/せんとじょーじ パークシティ/ぱーくしてぃ
        ザイオン峡谷を目印に/ざいおんきょうこくをめじるしに ブライスキャニオン/ぶらいすきゃにおん キャニオンランズの写真が届いた/きゃにおんらんずのしゃしんがとどいた ボンネビル塩原/ぼんねびるえんげん キャピトルリーフ/きゃぴとるりーふ
        アンテロープ島/あんてろーぷとう パイオニアの荷車/ぱいおにあのにぐるま フューネラルポテト/ふゅーねらるぽてと ダッチオーブンの煮込み/だっちおーぶんのにこみ ラズベリーシェイク/らずべりーしぇいく
      `,
      50: `
        バーモント州/ばーもんとしゅう バーリントンで集合/ばーりんとんでしゅうごう ロックオブエイジズの採石場が見えた/ろっくおぶえいじずのさいせきじょうがみえた グリーン山地の向こうに雲/ぐりーんさんちのむこうにくも メープルシロップ/めーぷるしろっぷ
        モントピリアで点呼/もんとぴりあでてんこ ラトランド/らとらんど ストウの手前まで/すとうのてまえまで ベニントン/べにんとん ブラトルボロ/ぶらとるぼろ
        シャンプレーン湖が見えてきた/しゃんぷれーんこがみえてきた マンスフィールド山/まんすふぃーるどさん クィーチー渓谷も地図で探そう/くぃーちーけいこくもちずでさがそう ウィロビー湖/うぃろびーこ キャメルズハンプ/きゃめるずはんぷ
        シェルバーン博物館/しぇるばーんはくぶつかん 楓の紅葉/かえでのこうよう チェダーチーズ/ちぇだーちーず アップルバター/あっぷるばたー クリーミーソフト/くりーみーそふと
      `,
      51: `
        バージニア州/ばーじにあしゅう リッチモンドを経由/りっちもんどをけいゆ モンティチェロの周辺を確認/もんてぃちぇろのしゅうへんをかくにん シェナンドー渓谷に朝日が差す/しぇなんどーけいこくにあさひがさす スミスフィールドのハム/すみすふぃーるどのはむ
        ノーフォークへ出発/のーふぉーくへしゅっぱつ アレクサンドリア/あれくさんどりあ ウィリアムズバーグまであと少し/うぃりあむずばーぐまであとすこし ロアノーク/ろあのーく シャーロッツビル/しゃーろっつびる
        ルーレイ洞窟を見に行こう/るーれいどうくつをみにいこう マカフィーノブ/まかふぃーのぶ ジェームズ川の記録を取る/じぇーむずがわのきろくをとる チンコティーグ島/ちんこてぃーぐとう ケープチャールズ/けーぷちゃーるず
        マウントバーノン/まうんとばーのん 大西洋の造船所/たいせいようのぞうせんじょ ブランズウィックシチュー/ぶらんずうぃっくしちゅー リンゴの干し菓子/りんごのほしがし ピーナッツスープ/ぴーなっつすーぷ
      `,
      53: `
        ワシントン州/わしんとんしゅう シアトルに向かおう/しあとるにむかおう スペースニードルの案内板/すぺーすにーどるのあんないばん レーニア山の方角へ/れーにあさんのほうがくへ アーモンドロカ/あーもんどろか
        タコマに到着/たこまにとうちゃく スポケーン/すぽけーん オリンピアで合流しよう/おりんぴあでごうりゅうしよう ベリンガム/べりんがむ ヤキマ/やきま
        オリンピック半島を目印に/おりんぴっくはんとうをめじるしに ノースカスケード/のーすかすけーど セントヘレンズ火山の写真が届いた/せんとへれんずかざんのしゃしんがとどいた サンフアン諸島/さんふあんしょとう パルース滝/ぱるーすだき
        パイクプレイス市場/ぱいくぷれいすしじょう ホーの雨林/ほーのうりん ワラワラのタマネギ/わらわらのたまねぎ ダンジネスクラブ/だんじねすくらぶ ラベンダーのはちみつ/らべんだーのはちみつ
      `,
      54: `
        ウェストバージニア州/うぇすとばーじにあしゅう モーガンタウンで集合/もーがんたうんでしゅうごう ニューリバーゴージ橋が見えた/にゅーりばーごーじきょうがみえた セネカロックスの向こうに雲/せねかろっくすのむこうにくも ペパロニロール/ぺぱろにろーる
        ルイスバーグで点呼/るいすばーぐでてんこ ハンティントン/はんてぃんとん ホイーリングの手前まで/ほいーりんぐのてまえまで パーカーズバーグ/ぱーかーずばーぐ マーティンズバーグ/まーてぃんずばーぐ
        ブラックウォーター滝が見えてきた/ぶらっくうぉーたーだきがみえてきた ドリーソッズ/どりーそっず スプルースノブも地図で探そう/すぷるーすのぶもちずでさがそう ハーパーズフェリー/はーぱーずふぇりー グリーンブライア川/ぐりーんぶらいあがわ
        キャスの蒸気鉄道/きゃすのじょうきてつどう マウンテンミュージック/まうんてんみゅーじっく そば粉のパンケーキ/そばこのぱんけーき ランプの若葉/らんぷのわかば リンゴのバター/りんごのばたー
      `,
      55: `
        ウィスコンシン州/うぃすこんしんしゅう アップルトンを経由/あっぷるとんをけいゆ ミルウォーキー美術館の周辺を確認/みるうぉーきーびじゅつかんのしゅうへんをかくにん バラブー川に朝日が差す/ばらぶーがわにあさひがさす チーズカード/ちーずかーど
        マディソンへ出発/までぃそんへしゅっぱつ グリーンベイ/ぐりーんべい オシュコシュまであと少し/おしゅこしゅまであとすこし ラクロス/らくろす シボイガン/しぼいがん
        ドア半島を見に行こう/どあはんとうをみにいこう エイポスル諸島/えいぽするしょとう デビルズレイクの記録を取る/でびるずれいくのきろくをとる ケトルモレーン/けとるもれーん ウィネベーゴ湖/うぃねべーごこ
        アイスエイジトレイル/あいすえいじとれいる ランボーフィールド/らんぼーふぃーるど ブラートヴルスト/ぶらーとゔるすと バターバーガー/ばたーばーがー クランベリー収穫祭/くらんべりーしゅうかくさい
      `,
      56: `
        ワイオミング州/わいおみんぐしゅう シャイアンまではこの道/しゃいあんまではこのみち イエローストーンを地図に記録/いえろーすとーんをちずにきろく グランドティトンを望む/ぐらんどてぃとんをのぞむ バイソンバーガー/ばいそんばーがー
        キャスパー行きの便/きゃすぱーいきのびん ララミー/ららみー コーディへはこの道/こーでぃへはこのみち シェリダン/しぇりだん ロックスプリングス/ろっくすぷりんぐす
        デビルズタワーにも寄ろう/でびるずたわーにもよろう ビッグホーン山脈/びっぐほーんさんみゃく フレーミングゴージの写真を撮る/ふれーみんぐごーじのしゃしんをとる ホットスプリングス州立公園/ほっとすぷりんぐすしゅうりつこうえん フォッシルビュート/ふぉっしるびゅーと
        インディペンデンスロック/いんでぃぺんでんすろっく オレゴントレイルの幌馬車/おれごんとれいるのほろばしゃ ロデオの投げ縄/ろでおのなげなわ カウボーイクッキー/かうぼーいくっきー マス釣り/ますつり
      `,
    },
  };

  const frontPlaces = {
    eu: {
      1: "アイルランド/あいるらんど ダブリン/だぶりん コーク/こーく ゴールウェイ/ごーるうぇい",
      2: "イギリス/いぎりす ロンドン/ろんどん エジンバラ/えじんばら オックスフォード/おっくすふぉーど",
      3: "ポルトガル/ぽるとがる リスボン/りすぼん ポルト/ぽると コインブラ/こいんぶら",
      4: "スペイン/すぺいん マドリード/まどりーど バルセロナ/ばるせろな セビリア/せびりあ",
      5: "フランス/ふらんす パリ/ぱり リヨン/りよん マルセイユ/まるせいゆ",
      6: "ベルギー/べるぎー ブリュッセル/ぶりゅっせる ブルージュ/ぶるーじゅ ゲント/げんと",
      7: "オランダ/おらんだ アムステルダム/あむすてるだむ ロッテルダム/ろってるだむ ユトレヒト/ゆとれひと",
      8: "ルクセンブルク/るくせんぶるく ルクセンブルク市/るくせんぶるくし ヴィアンデン/ゔぃあんでん エヒテルナハ/えひてるなは",
      9: "ドイツ/どいつ ベルリン/べるりん ハンブルク/はんぶるく ミュンヘン/みゅんへん",
      10: "デンマーク/でんまーく コペンハーゲン/こぺんはーげん オーフス/おーふす オーデンセ/おーでんせ",
      11: "スウェーデン/すうぇーでん ストックホルム/すとっくほるむ ウプサラ/うぷさら マルメ/まるめ",
      12: "フィンランド/ふぃんらんど ヘルシンキ/へるしんき トゥルク/とぅるく タンペレ/たんぺれ",
      13: "エストニア/えすとにあ タリン/たりん タルトゥ/たるとぅ パルヌ/ぱるぬ",
      14: "ラトビア/らとびあ リガ/りが ユールマラ/ゆーるまら リエパーヤ/りえぱーや",
      15: "リトアニア/りとあにあ ビリニュス/びりにゅす カウナス/かうなす クライペダ/くらいぺだ",
      16: "ポーランド/ぽーらんど ワルシャワ/わるしゃわ クラクフ/くらくふ グダニスク/ぐだにすく",
      17: "チェコ/ちぇこ プラハ/ぷらは ブルノ/ぶるの オストラバ/おすとらば",
      18: "スロバキア/すろばきあ ブラチスラバ/ぶらちすらば コシツェ/こしつぇ ニトラ/にとら",
      19: "オーストリア/おーすとりあ ウィーン/うぃーん ザルツブルク/ざるつぶるく インスブルック/いんすぶるっく",
      20: "ハンガリー/はんがりー ブダペスト/ぶだぺすと ペーチ/ぺーち セゲド/せげど",
      21: "スロベニア/すろべにあ リュブリャナ/りゅぶりゃな ブレッド/ぶれっど ピラン/ぴらん",
      22: "クロアチア/くろあちあ ザグレブ/ざぐれぶ スプリト/すぷりと ドゥブロブニク/どぅぶろぶにく",
      23: "イタリア/いたりあ ローマ/ろーま フィレンツェ/ふぃれんつぇ ナポリ/なぽり",
      24: "マルタ/まるた バレッタ/ばれった ゴゾ島/ごぞとう イムディーナ/いむでぃーな",
      25: "ルーマニア/るーまにあ ブカレスト/ぶかれすと ブラショフ/ぶらしょふ シビウ/しびう",
      26: "ブルガリア/ぶるがりあ ソフィア/そふぃあ プロブディフ/ぷろぶでぃふ バルナ/ばるな",
      27: "ギリシャ/ぎりしゃ アテネ/あてね テッサロニキ/てっさろにき クレタ島/くれたとう",
      28: "キプロス/きぷろす ニコシア/にこしあ ラルナカ/らるなか パフォス/ぱふぉす",
      29: "アイスランド/あいすらんど レイキャビク/れいきゃびく アークレイリ/あーくれいり ヴィーク/ゔぃーく",
      30: "ノルウェー/のるうぇー オスロ/おすろ ベルゲン/べるげん トロムソ/とろむそ",
      31: "スイス/すいす ベルン/べるん チューリヒ/ちゅーりひ ジュネーブ/じゅねーぶ",
      32: "リヒテンシュタイン/りひてんしゅたいん ファドゥーツ/ふぁどぅーつ シャーン/しゃーん バルザース/ばるざーす",
      33: "モナコ/もなこ モンテカルロ/もんてかるろ フォンヴィエイユ/ふぉんゔぃえいゆ モナコ港/もなここう",
      34: "アンドラ/あんどら アンドララベリャ/あんどららべりゃ カニーリョ/かにーりょ オルディノ/おるでぃの",
      35: "サンマリノ/さんまりの ティターノ山/てぃたーのさん グアイタ/ぐあいた チェスタ/ちぇすた",
      36: "バチカン/ばちかん サンピエトロ広場/さんぴえとろひろば システィーナ礼拝堂/しすてぃーなれいはいどう バチカン美術館/ばちかんびじゅつかん",
      37: "ボスニア・ヘルツェゴビナ/ぼすにあへるつぇごびな サラエボ/さらえぼ モスタル/もすたる バニャルカ/ばにゃるか",
      38: "セルビア/せるびあ ベオグラード/べおぐらーど ノビサド/のびさど ニシュ/にしゅ",
      39: "モンテネグロ/もんてねぐろ ポドゴリツァ/ぽどごりつぁ コトル/ことる ブドバ/ぶどば",
      40: "アルバニア/あるばにあ ティラナ/てぃらな ベラト/べらと ドゥラス/どぅらす",
      41: "北マケドニア/きたまけどにあ スコピエ/すこぴえ オフリド/おふりど ビトラ/びとら",
      42: "ベラルーシ/べらるーし ミンスク/みんすく ブレスト/ぶれすと フロドナ/ふろどな",
      43: "ウクライナ/うくらいな キーウ/きーう リビウ/りびう オデーサ/おでーさ",
      44: "モルドバ/もるどば キシナウ/きしなう バルツィ/ばるつぃ オルヘイ/おるへい",
      45: "ロシア/ろしあ モスクワ/もすくわ サンクトペテルブルク/さんくとぺてるぶるく カザン/かざん",
    },
    asia: {
      1: "トルコ/とるこ アンカラ/あんから イスタンブール/いすたんぶーる イズミル/いずみる",
      2: "ジョージア/じょーじあ トビリシ/とびりし バトゥミ/ばとぅみ クタイシ/くたいし",
      3: "アルメニア/あるめにあ エレバン/えればん ギュムリ/ぎゅむり セバン湖/せばんこ",
      4: "アゼルバイジャン/あぜるばいじゃん バクー/ばくー ガンジャ/がんじゃ シェキ/しぇき",
      5: "シリア/しりあ ダマスカス/だますかす アレッポ/あれっぽ パルミラ/ぱるみら",
      6: "レバノン/ればのん ベイルート/べいるーと ビブロス/びぶろす バールベック/ばーるべっく",
      7: "イスラエル/いすらえる テルアビブ/てるあびぶ ハイファ/はいふぁ ナザレ/なざれ",
      8: "パレスチナ/ぱれすちな ラマラ/らまら ベツレヘム/べつれへむ ジェリコ/じぇりこ",
      9: "ヨルダン/よるだん アンマン/あんまん ペトラ/ぺとら アカバ/あかば",
      10: "イラク/いらく バグダッド/ばぐだっど バスラ/ばすら モスル/もする",
      11: "クウェート/くうぇーと クウェート市/くうぇーとし ファイラカ島/ふぁいらかとう クウェートタワー/くうぇーとたわー",
      12: "バーレーン/ばーれーん マナーマ/まなーま ムハラク/むはらく リファー/りふぁー",
      13: "カタール/かたーる ドーハ/どーは ルサイル/るさいる アルワクラ/あるわくら",
      14: "アラブ首長国連邦/あらぶしゅちょうこくれんぽう アブダビ/あぶだび ドバイ/どばい シャルジャ/しゃるじゃ",
      15: "オマーン/おまーん マスカット/ますかっと サラーラ/さらーら ニズワ/にずわ",
      16: "イエメン/いえめん サナア/さなあ アデン/あでん ソコトラ島/そことらとう",
      17: "サウジアラビア/さうじあらびあ リヤド/りやど ジッダ/じっだ メディナ/めでぃな",
      18: "トルクメニスタン/とるくめにすたん アシガバート/あしがばーと メルブ/めるぶ マル/まる",
      19: "ウズベキスタン/うずべきすたん タシケント/たしけんと サマルカンド/さまるかんど ブハラ/ぶはら",
      20: "タジキスタン/たじきすたん ドゥシャンベ/どぅしゃんべ ホジェンド/ほじぇんど パミール高原/ぱみーるこうげん",
      21: "キルギス/きるぎす ビシュケク/びしゅけく オシ/おし イシククル湖/いしくくるこ",
      22: "カザフスタン/かざふすたん アスタナ/あすたな アルマトイ/あるまとい シムケント/しむけんと",
      23: "イラン/いらん テヘラン/てへらん シーラーズ/しーらーず イスファハン/いすふぁはん",
      24: "アフガニスタン/あふがにすたん カブール/かぶーる ヘラート/へらーと バーミヤン/ばーみやん",
      25: "パキスタン/ぱきすたん イスラマバード/いすらまばーど ラホール/らほーる カラチ/からち",
      26: "ネパール/ねぱーる カトマンズ/かとまんず ポカラ/ぽから ルンビニ/るんびに",
      27: "ブータン/ぶーたん ティンプー/てぃんぷー パロ/ぱろ プナカ/ぷなか",
      28: "バングラデシュ/ばんぐらでしゅ ダッカ/だっか チッタゴン/ちったごん クルナ/くるな",
      29: "スリランカ/すりらんか コロンボ/ころんぼ キャンディ/きゃんでぃ ゴール/ごーる",
      30: "モルディブ/もるでぃぶ マレ/まれ アッドゥ環礁/あっどぅかんしょう フルマーレ/ふるまーれ",
      31: "インド/いんど デリー/でりー ムンバイ/むんばい チェンナイ/ちぇんない",
      32: "ミャンマー/みゃんまー ヤンゴン/やんごん マンダレー/まんだれー バガン/ばがん",
      33: "タイ/たい バンコク/ばんこく チェンマイ/ちぇんまい アユタヤ/あゆたや",
      34: "ラオス/らおす ビエンチャン/びえんちゃん ルアンパバーン/るあんぱばーん パクセー/ぱくせー",
      35: "カンボジア/かんぼじあ プノンペン/ぷのんぺん シエムリアプ/しえむりあぷ アンコールワット/あんこーるわっと",
      36: "ベトナム/べとなむ ハノイ/はのい フエ/ふえ ホーチミン/ほーちみん",
      37: "マレーシア/まれーしあ クアラルンプール/くあらるんぷーる マラッカ/まらっか ペナン島/ぺなんとう",
      38: "シンガポール/しんがぽーる セントーサ島/せんとーさとう マリーナベイ/まりーなべい ブキティマ/ぶきてぃま",
      39: "ブルネイ/ぶるねい バンダルスリブガワン/ばんだるすりぶがわん テンブロン/てんぶろん セリア/せりあ",
      40: "フィリピン/ふぃりぴん マニラ/まにら セブ/せぶ ダバオ/だばお",
      41: "東ティモール/ひがしてぃもーる ディリ/でぃり バウカウ/ばうかう アタウロ島/あたうろとう",
      42: "インドネシア/いんどねしあ ジャカルタ/じゃかるた バリ島/ばりとう ジャワ島/じゃわとう",
      43: "モンゴル/もんごる ウランバートル/うらんばーとる ゴビ砂漠/ごびさばく カラコルム/からこるむ",
      44: "北朝鮮/きたちょうせん 平壌/ぴょんやん 開城/けそん 元山/うぉんさん",
      45: "韓国/かんこく ソウル/そうる 釜山/ぷさん 済州島/ちぇじゅとう",
      46: "中国/ちゅうごく 北京/ぺきん 上海/しゃんはい 西安/せいあん",
    },
  };

  const commonLists = new Map();
  const localLists = new Map();

  function lengthOrder(pairs) {
    const Engine = typeof module === "undefined"
      ? RomajiEngine : require("../tools/typing/romaji-engine.cjs").RomajiEngine;
    return pairs.map(pair => ({pair, keys: new Engine(pair[1]).canonicalLength}))
      .sort((a, b) => a.keys - b.keys);
  }

  function commonList(stage, role) {
    const group = rolePack[role] ?? "guard";
    const fieldAllowed = stage.number > 2;
    const key = [group, fieldAllowed, Boolean(stage.boss)].join("/");
    if (!commonLists.has(key)) {
      const pairs = [...short, ...columns[group]];
      if (fieldAllowed) pairs.push(...field);
      if (stage.boss) pairs.push(...bossWords);
      commonLists.set(key, lengthOrder(pairs));
    }
    return commonLists.get(key);
  }

  function localList({country, id}) {
    const key = country + "/" + id;
    if (!localLists.has(key)) {
      const places = frontPlaces[country]?.[id];
      const prompts = localPrompts[country]?.[id];
      if (!places && !prompts) return null;
      const pairs = places ? words(places).flatMap(([place, reading]) => [
        [place, reading], [place + "へ進む", reading + "へすすむ"],
        [place + "からの便り", reading + "からのたより"], [place + "への道を探す", reading + "へのみちをさがす"],
        [place + "を地図に記す", reading + "をちずにしるす"],
      ]) : words(prompts);
      localLists.set(key, lengthOrder(pairs));
    }
    return localLists.get(key);
  }

  function lengthDraw(list, random, first) {
    const shown = new Set(first ? [first] : []);
    const spread = Math.max(1, (list.at(-1).keys - list[0].keys) / 5);
    let last = first;
    return tpm => {
      if (shown.size === list.length) shown.clear();
      const position = Math.max(0, Math.min(tpm || 0, 300)) / 300;
      const target = list[Math.round(position * (list.length - 1))].keys;
      const weights = list.map(({pair, keys}) => {
        if (pair === last || shown.has(pair)) return 0;
        const distance = Math.abs(keys - target) / spread;
        return 1 / (1 + distance ** 4);
      });
      let draw = random() * weights.reduce((sum, weight) => sum + weight, 0);
      const index = weights.findIndex(weight => (draw -= weight) < 0);
      last = list[index].pair;
      shown.add(last);
      return last;
    };
  }

  function deck(stage, role, seed, initialTpm = 0) {
    const first = stage.number === 1 ? short[0] : null;
    const random = () => {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return seed / 4294967296;
    };
    const drawCommon = lengthDraw(commonList(stage, role), random, first);
    const regional = localList(stage);
    const drawLocal = regional && lengthDraw(regional, random);

    // 10題の内訳を共通7・ご当地3とし、残り枠から種別を先に抽選する。
    let commonLeft = first ? 6 : 7;
    let localLeft = 3;
    function next(tpm = initialTpm) {
      if (!drawLocal) return drawCommon(tpm);
      if (commonLeft + localLeft === 0) {
        commonLeft = 7;
        localLeft = 3;
      }
      if (random() * (commonLeft + localLeft) < localLeft) {
        localLeft--;
        return drawLocal(tpm);
      }
      commonLeft--;
      return drawCommon(tpm);
    }
    return {first: first ?? next(), next};
  }

  function dayKey(date = new Date()) {
    return [date.getFullYear(), date.getMonth() + 1, date.getDate()]
      .map((part, i) => i ? String(part).padStart(2, "0") : String(part)).join("-");
  }
  function daySeed(day) {
    let hash = 2166136261;
    for (const ch of day) hash = Math.imul(hash ^ ch.charCodeAt(0), 16777619);
    return hash >>> 0;
  }
  const drills = [
    {name: "密集陣を崩せ", enemy: "rush", ally: "area"},
    {name: "城門を突破せよ", enemy: "guard", ally: "siege"},
    {name: "前衛を押し返せ", enemy: "siege", ally: "rush"},
    {name: "後列を守り抜け", enemy: "area", ally: "guard"},
  ];
  function daily(day) {
    const seed = daySeed(day);
    return {...drills[seed % drills.length], seed, day, limit: 90};
  }
  const drillIncomeTpm = [0, 40, 60, 80, 100, 140, 200, 275, 400];
  const drillIncome = {
    area: [0, 7, 13.5, 20, 26.5, 40, 59, 77, 82],
    siege: [0, 7.5, 12, 17, 22, 30, 44, 60, 73],
    guard: [0, 6.5, 11.5, 16, 20.5, 29, 43, 54, 58],
    rush: [0, 7.5, 13, 18, 23.5, 35, 52, 72, 75],
  };
  function exerciseDifficulty(baseTpm, losses, enemy) {
    const retryFactor = 0.9 ** losses;
    const tpm = Math.min(235, Math.max(0, baseTpm)) * retryFactor;
    const initialCost = Math.round(tpm * 0.35);
    const cappedTpm = Math.min(400, Math.max(0, baseTpm));
    if (cappedTpm === 0) return {initialCost, income: 0};
    const upper = drillIncomeTpm.findIndex(point => point >= cappedTpm);
    const lowerTpm = drillIncomeTpm[upper - 1];
    const fraction = (cappedTpm - lowerTpm) / (drillIncomeTpm[upper] - lowerTpm);
    const [low, high] = [drillIncome[enemy][upper - 1], drillIncome[enemy][upper]];
    return {initialCost, income: (low + (high - low) * fraction) * retryFactor};
  }
  const fullCharge = 6;
  function scorecard() {
    return {correct: 0, misses: 0, words: 0, clean: true, chain: 0, longest: 0, charge: 0, orders: 0};
  }
  function strike(score, result) {
    if (!result.accepted) {
      score.misses++;
      score.clean = false;
      score.chain = 0;
      return;
    }
    score.correct++;
    if (!result.completed) return;
    score.words++;
    score.chain = score.clean ? score.chain + 1 : 0;
    score.longest = Math.max(score.longest, score.chain);
    score.charge = Math.min(fullCharge, score.charge + (score.clean ? 2 : 1));
    score.clean = true;
  }
  function metrics(score, seconds) {
    const total = score.correct + score.misses;
    const accuracy = total ? Math.floor(100 * score.correct / total) : 0;
    return {accuracy, kpm: seconds > 0 ? Math.round(score.correct * 60 / seconds) : 0,
      precision: score.words >= 3 && accuracy >= 95, command: score.orders > 0};
  }
  return {deck, dayKey, daily, exerciseDifficulty, fullCharge, scorecard, strike, metrics};
})();
if (typeof module !== "undefined") module.exports = FieldOrders;

;
"use strict";

// 地図の引きは遠ざかる風、寄りは近づく風。単独出撃には低い発進音を重ねる。
function sortieSweep(context, motion, duration) {
  const rate = 24000;
  const buffer = context.createBuffer(1, Math.ceil(rate * duration), rate);
  const samples = buffer.getChannelData(0);
  const outward = motion === "out";
  let air = 0, rumble = 0, phase = 0, seed = 71;
  for (let i = 0; i < samples.length; i++) {
    const t = i / (samples.length - 1);
    const near = outward ? 1 - t : t;
    const speed = near ** 1.55;
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    air += (.05 + .31 * speed) * (seed / 2147483648 - 1 - air);
    rumble += .03 * (air - rumble);
    phase += 2 * Math.PI * (80 + 135 * speed) / rate;
    const launch = motion === "solo" ? .18 * Math.sin(phase) * (1 - t) ** 3 : 0;
    const edge = Math.min(1, t / .06, (1 - t) / .12);
    samples[i] = edge * ((air - rumble) * (.28 + .72 * near) + launch);
  }
  return buffer;
}

function fieldRadio(volume, attacks) {
  let context, master, battlefield, hitLevel, collapseMix, resume;
  let generation = 0, sceneNumber = 0, warming = false;
  const buffers = typeof screenLife === "undefined" ? new Map() : screenLife.soundBuffers;
  const voices = new Set(), hitBuffers = new Map(), lastHit = new Map();
  const library = typeof fieldScenes === "undefined" ? fieldSounds : {...fieldSounds,...fieldScenes};
  const levels = {key:.38, word:.63, miss:.55, ready:.85, start:.8, deploy:.48, breach:.36, assault:.86, supply:.83,
    reinforce:.76, level:.65, victory:.86, defeat:.82, recruit:.88, joinMark:.64, evolve:.62, evolved:.78};
  const hitKey = hit => [hit.type,hit.role,hit.factor,hit.strikeIndex].join("/");
  let warmList = [];
  let resultScores = [], resultPlayback, currentResult, suspendedResult;

  function warmScores() {
    if (context && volume) for (const key of resultScores) ResultMusic.score(context, key).catch(() => {});
  }

  function soundBuffer(name) {
    const recording = library[name];
    if (!recording) return;
    if (!buffers.has(recording)) {
      const bytes = Uint8Array.from(atob(recording), ch => ch.charCodeAt(0));
      buffers.set(recording, context.decodeAudioData(bytes.buffer).catch(() => { buffers.delete(recording); return null; }));
    }
    return buffers.get(recording);
  }
  function hitBuffer(hit) {
    const key = hitKey(hit);
    let buffer = hitBuffers.get(key);
    if (!buffer) {
      const clip = attacks.compose(hit);
      buffer = context.createBuffer(2, clip.left.length, clip.rate);
      buffer.copyToChannel(clip.left, 0);
      buffer.copyToChannel(clip.right, 1);
      if (hitBuffers.size >= 72) hitBuffers.delete(hitBuffers.keys().next().value);
      hitBuffers.set(key, buffer);
    }
    return buffer;
  }
  function warm() {
    if (warming || !volume || !warmList.length || context?.state !== "running" || document.hidden) return;
    warming = true;
    const next = () => {
      warming = false;
      if (!volume || document.hidden || context?.state !== "running") return;
      const hit = warmList.shift();
      if (hit) hitBuffer(hit);
      warm();
    };
    if (window.requestIdleCallback) window.requestIdleCallback(next, {timeout:180});
    else setTimeout(next, 20);
  }
  function unlock(event) {
    const Audio = window.AudioContext || window.webkitAudioContext;
    if (!Audio || !volume || document.hidden || (typeof screenLife !== "undefined" && screenLife.signal.aborted)) return;
    try {
      if (!context) {
        context = typeof screenLife === "undefined" ? new Audio({latencyHint:"interactive"}) : screenLife.audioContext();
        master = context.createGain();
        master.gain.value = volume;
        master.connect(context.destination);
        if (attacks) {
          battlefield = context.createDynamicsCompressor();
          battlefield.threshold.value = -13;
          battlefield.knee.value = 8;
          battlefield.ratio.value = 4;
          hitLevel = context.createGain();
          battlefield.connect(hitLevel).connect(master);
        }
        for (const name of Object.keys(library)) soundBuffer(name);
        warmScores();
      }
      if (context.state === "running") { warm(); return; }
      if (!resume || event?.isTrusted) resume = context.resume().then(warm).catch(() => {}).finally(() => { resume = null; });
      return resume;
    } catch { /* The game also runs when the browser has no audio output. */ }
  }
  function release(voice, fade = .018) {
    voices.delete(voice);
    const now = context.currentTime;
    voice.gain.gain.cancelScheduledValues(now);
    voice.gain.gain.setTargetAtTime(0, now, fade / 4);
    voice.source.stop(now + fade);
  }
  function stop(group, fade) {
    if (!group) generation++;
    if (!group || group === "scene") {
      sceneNumber++;
      resultPlayback?.stop(fade);
      resultPlayback = null;
      currentResult = suspendedResult = null;
    }
    for (const voice of voices) if (!group || voice.group === group) release(voice, fade);
    if (!group || group === "hit") lastHit.clear();
  }
  function start(buffer, group, level, when, {pan = 0, rate = 1, offset = 0, priority = 0, output} = {}) {
    const source = context.createBufferSource(), gain = context.createGain();
    source.buffer = buffer;
    source.playbackRate.value = rate;
    gain.gain.value = level;
    source.connect(gain);
    const position = pan && context.createStereoPanner ? context.createStereoPanner() : null;
    if (position) { position.pan.value = pan; gain.connect(position); }
    (position || gain).connect(output ?? (group === "hit" ? battlefield : master));
    const voice = {source, gain, group, priority, when};
    voices.add(voice);
    source.onended = () => {
      voices.delete(voice);
      source.disconnect(); gain.disconnect(); position?.disconnect();
    };
    source.start(when, Math.min(offset, buffer.duration));
    return gain.gain;
  }
  async function play(name) {
    if (!volume || document.hidden) return;
    const id = generation, requested = performance.now();
    await unlock();
    if (context?.state !== "running") return;
    const buffer = await soundBuffer(name);
    if (!buffer || id !== generation || !volume || document.hidden || performance.now() - requested > 200) return;
    const when = context.currentTime;
    if (hitLevel && (name === "assault" || name === "supply")) {
      hitLevel.gain.cancelScheduledValues(when);
      hitLevel.gain.setTargetAtTime(.50, when, .012);
      hitLevel.gain.setTargetAtTime(1, when + .48, .075);
    }
    start(buffer, "cue", levels[name] ?? .85, when, {rate:name === "key" ? .95 + Math.random() * .1 : 1});
  }
  async function present(name, {follow, offset = 0, score, loop = true, musicOnly = false,
    scoreFromStart = false, collapse = false} = {}) {
    stop("scene");
    stop("hit", .09);
    stop("cue", .035);
    generation++;
    if (score) currentResult = {name, score, loop, offset, scoreFromStart};
    if (!volume || document.hidden) {
      suspendedResult = currentResult;
      return;
    }
    const id = sceneNumber, requested = performance.now();
    await unlock();
    if (context?.state !== "running") return;
    const [buffer, tag, music, rumble] = await Promise.all([
      soundBuffer(name), follow && soundBuffer(follow), score && ResultMusic.score(context, score).catch(() => null),
      collapse && soundBuffer("fortCollapse"),
    ]);
    if (id !== sceneNumber || !volume || document.hidden) return;
    const when = context.currentTime;
    if (collapse) {
      const elapsed = (performance.now() - requested) / 1000;
      if (elapsed >= (rumble?.duration ?? 5)) return;
      if (!collapseMix) {
        collapseMix = context.createDynamicsCompressor();
        collapseMix.threshold.value = -4;
        collapseMix.knee.value = 2;
        collapseMix.ratio.value = 12;
        collapseMix.attack.value = .001;
        collapseMix.release.value = .055;
        collapseMix.connect(master);
      }
      const fanfareDelay = .46;
      const fanfareEnd = fanfareDelay + (buffer?.duration ?? 0);
      const followAt = fanfareEnd + .04;
      if (rumble) {
        const accentEnd = tag ? followAt + tag.duration : fanfareEnd;
        const envelope = [[0, .97], [.32, .97], [fanfareDelay, .88], [accentEnd, .88], [accentEnd + .25, .96]];
        let level = .96;
        for (let i = 1; i < envelope.length; i++) {
          const [to, endLevel] = envelope[i];
          if (elapsed >= to) continue;
          const [from, startLevel] = envelope[i - 1];
          level = startLevel + (endLevel - startLevel) * (elapsed - from) / (to - from);
          break;
        }
        const gain = start(rumble, "scene", level, when, {offset: elapsed, output: collapseMix});
        gain.setValueAtTime(level, when);
        for (const [t, value] of envelope) {
          if (t > elapsed) gain.linearRampToValueAtTime(value, when + t - elapsed);
        }
      }
      if (buffer && elapsed < fanfareEnd) {
        start(buffer, "scene", .61, when + Math.max(0, fanfareDelay - elapsed),
          {offset: Math.max(0, elapsed - fanfareDelay), output: collapseMix});
      }
      if (tag && elapsed < followAt) start(tag, "scene", levels[follow], when + followAt - elapsed, {output: collapseMix});
      return;
    }
    if (!buffer || (!score && performance.now() - requested > 500)) return;
    if (music) {
      resultPlayback = ResultMusic.start(context, master, name, buffer, music,
        {loop, scoreOnly: scoreFromStart, offset: musicOnly && !scoreFromStart ? Math.max(buffer.duration, offset) : offset,
          ended() { resultPlayback = currentResult = null; }});
    } else if (!musicOnly) start(buffer, "scene", levels[name], when, {offset});
    if (tag && !musicOnly) start(tag, "scene", levels[follow], when + buffer.duration - offset + .04);
  }
  function suspendAudio() {
    const saved = currentResult || suspendedResult;
    if (saved && resultPlayback) saved.offset = resultPlayback.position();
    stop();
    suspendedResult = saved;
  }
  function resumeAudio() {
    if (suspendedResult && volume && !document.hidden) {
      const saved = suspendedResult;
      present(saved.name, {...saved, musicOnly: true});
    }
  }
  function playHits(hits) {
    if (!battlefield || !volume || document.hidden || context.state !== "running") return;
    const priority = h => (h.factor >= 2 ? 3 : 0) + (h.strikeIndex || h.role === "h" ? 2 : 0) + (h.team === 1 ? 1 : 0);
    hits.sort((a,b) => priority(b) - priority(a));
    const now = context.currentTime;
    let started = 0;
    for (const hit of hits) {
      const key = hit.team + "/" + hitKey(hit);
      if (now - (lastHit.get(key) ?? -Infinity) < .085) continue;
      const sounding = [...voices].filter(v => v.group === "hit");
      if (sounding.length >= 5) {
        const oldest = sounding.reduce((a,b) => a.priority < b.priority || (a.priority === b.priority && a.when <= b.when) ? a : b);
        if (now - oldest.when < .12 && oldest.priority >= priority(hit)) continue;
        release(oldest);
      }
      lastHit.set(key, now);
      start(hitBuffer(hit), "hit", hit.team === 1 ? .46 : .32, context.currentTime, {pan:hit.pan, priority:priority(hit)});
      if (++started === 3) break;
    }
  }
  for (const event of ["pointerdown","keydown","click"]) screenListen(document, event, unlock, {capture:true,passive:true});
  screenListen(document, "visibilitychange", () => { if (document.hidden) suspendAudio(); else resumeAudio(); });
  screenListen(window, "pagehide", () => stop());
  if (typeof screenLife !== "undefined") screenLife.signal.addEventListener("abort", () => {
    stop();
    master?.disconnect();
    warmList = [];
  }, {once: true});
  return {
    play, present, playHits, stop, unlock,
    mapSweep(motion, duration, elapsed) {
      if (!volume || document.hidden || context?.state !== "running") return false;
      const buffer = sortieSweep(context, motion, duration / 1000);
      start(buffer, "cue", .68, context.currentTime, {offset: elapsed / 1000});
      return true;
    },
    prepare(hits, scores = []) {
      resultScores = scores;
      warmScores();
      warmList = [...new Map(hits.map(hit => [hitKey(hit), hit])).values()].filter(hit => !hitBuffers.has(hitKey(hit)));
      if (context || navigator.userActivation?.hasBeenActive) unlock();
    },
    setVolume(next) {
      volume = next;
      if (typeof SceneMusic !== "undefined") SceneMusic.setVolume(next);
      if (master) master.gain.setTargetAtTime(next, context.currentTime, .004);
      if (next) { unlock(); resumeAudio(); }
      else suspendAudio();
    },
  };
}

;
"use strict";

const CommandShell = (() => {
  const mast = document.querySelector(".mast");
  const demoMenu = document.getElementById("demo-navigation");
  const page = mast.dataset.screen;
  const home = page === "home";
  const base = home ? "game/" : "";
  const homePath = demoMenu?.content.firstElementChild.getAttribute("href") ?? (home ? "#main" : "../index.html");
  const get = id => document.getElementById(id);
  const titles = {home: "作戦本部", map: "戦区マップ", formation: "部隊編成", guide: "仲間図鑑", battle: "拠点戦"};
  const heading = ["formation", "guide"].includes(page) ? "h1" : "span";
  mast.innerHTML = `<div class="shell mast-inner">
    <div class="mast-location"><a class="wordmark" href="${homePath}" aria-label="打鍵戦線 作戦本部"><i class="keyboard-mark" aria-hidden="true"></i><span>打鍵戦線</span></a>
      <i class="mast-divider" aria-hidden="true">/</i><${heading} id="screen-label">${demoMenu?.dataset.title ?? titles[page]}</${heading}></div>
    <nav aria-label="メインメニュー">
      <a id="nav-home" href="${homePath}">作戦本部</a>
      <a id="nav-map" href="${base}japan-stage-map.html">戦区マップ</a>
      <a id="nav-team" href="${base}formation.html">編成・育成</a>
      <a id="nav-roster" href="${base}field-guide.html">図鑑</a>
    </nav>
    <div class="mast-tools"><span class="wallet" aria-label="所持経験値"><b>XP</b> <output id="hq-xp">—</output></span>
      <button class="player-switch" data-player-switch aria-haspopup="dialog" aria-keyshortcuts="U" hidden><strong data-player-name></strong><small>ユーザー切替</small></button>
      <button class="sound-button" id="sound-settings" aria-label="サウンド設定" aria-haspopup="dialog" title="サウンド設定"><span class="sound-bars" aria-hidden="true"><i></i><i></i><i></i></span></button>
    </div></div>`;
  if (demoMenu) {
    const nav = mast.querySelector("nav");
    nav.replaceChildren(demoMenu.content.cloneNode(true));
    nav.setAttribute("aria-label", "開発用デモ");
    mast.querySelector(".wordmark").setAttribute("aria-label", "打鍵戦線 デモ一覧");
  }
  if (home || page === "map") mast.insertAdjacentHTML("afterend", `<div class="shell command-fronts"><nav class="fronts" aria-label="戦線マップ">
    ${campaignCountries.map(key => `<a id="front-${key}" data-map-country="${key}" hidden><b>${campaignLevels[key].name}戦線</b><small id="${key}-progress"></small></a>`).join("")}
  </nav></div>`);
  document.body.insertAdjacentHTML("beforeend", `<dialog id="hq-dialog" aria-labelledby="dialog-title">
    <header><h2 id="dialog-title"></h2><form method="dialog"><button class="close" aria-label="閉じる" autofocus>×</button></form></header>
    <div class="dialog-body" id="dialog-body"></div></dialog>`);
  const section = {home: "nav-home", map: "nav-map", formation: "nav-team", guide: "nav-roster", battle: "nav-map"}[page];
  if (section) {
    get(section).setAttribute("aria-current", page === "battle" && !demoMenu ? "location" : "page");
    if (demoMenu) get(section).href = new URL("#main", location.href).href;
  }
  for (const [index, link] of mast.querySelectorAll("nav a").entries()) {
    link.setAttribute("aria-keyshortcuts", String(index + 1));
  }
  if (page === "map") get("nav-home").setAttribute("data-key-back", "");
  if (page === "formation" || page === "guide") get("nav-map").setAttribute("data-key-back", "");
  let session, country = "japan", stageId = 0, settings = {}, radio, guestVolume = .6;
  function refresh(id = stageId) {
    stageId = id;
    const profile = session?.state;
    const xp = profile?.experience ?? settings.experience?.();
    get("hq-xp").textContent = xp == null ? "—" : xp.toLocaleString("ja-JP");
    get("sound-settings").dataset.muted = String(!(profile?.volume ?? guestVolume));
    if (!session) return;
    const view = settings.mapView?.();
    const options = view ? {country, view} : {country};
    const mapHref = session.href(base + country + "-stage-map.html", id, options);
    get("nav-home").href = mast.querySelector(".wordmark").href = home ? "#main" : session.href(homePath, id, options);
    get("nav-map").href = page === "map" ? "#main" : mapHref;
    get("nav-team").href = page === "formation" ? "#main" : session.href(base + "formation.html", id, options);
    get("nav-roster").href = page === "guide" ? "#main" : session.href(base + "field-guide.html", id, options);
    const activeFrontIndex = campaignCountries.indexOf(activeCountry(profile));
    for (const link of document.querySelectorAll(".fronts a")) {
      const dest = link.dataset.mapCountry;
      const destIndex = campaignCountries.indexOf(dest);
      if (dest === country) link.setAttribute("aria-current", "true");
      else link.removeAttribute("aria-current");
      const locked = destIndex > activeFrontIndex;
      link.hidden = destIndex > activeFrontIndex + 1;
      const previous = campaignCountries[destIndex - 1];
      get(dest + "-progress").textContent = locked ? campaignLevels[previous].name + "制圧で解放"
        : savedFront(profile, dest).cleared.length + " / " + campaignLevels[dest].count;
      if (locked) {
        link.removeAttribute("href");
        link.setAttribute("aria-disabled", "true");
      } else {
        link.removeAttribute("aria-disabled");
        link.href = dest === country ? get("nav-map").href : session.href(base + dest + "-stage-map.html", 0, {country: dest});
      }
    }
  }
  function openPanel(music, title, ...contents) {
    radio.play("deploy");
    get("hq-dialog").dataset.bgm = music;
    get("dialog-title").textContent = title;
    get("dialog-body").replaceChildren(...contents);
    get("hq-dialog").showModal();
  }
  function bind(campaign, options = {}) {
    session = campaign;
    settings = options;
    country = options.country ?? campaign?.country ?? "japan";
    radio = options.radio ?? fieldRadio(campaign?.state.volume ?? guestVolume);
    if (campaign && page !== "battle" && typeof SceneMusic !== "undefined") {
      const scenes = {home: "hq", map: country === "usa" ? "america" : country, formation: "formation", guide: "guidebook"};
      SceneMusic.setScene(scenes[page]);
    }
    refresh(options.stageId ?? campaign?.stageId ?? 0);
    return openPanel;
  }
  for (const bar of document.querySelectorAll(".mast, .command-fronts")) {
    bar.addEventListener("click", event => { if (session && event.target.closest("a[href]")) refresh(); }, true);
  }
  get("sound-settings").addEventListener("click", () => {
    if (!radio) return;
    const row = document.createElement("label"), slider = document.createElement("input"), caption = document.createElement("span");
    slider.type = "range"; slider.min = "0"; slider.max = "100";
    slider.value = Math.round((session?.state.volume ?? guestVolume) * 100);
    const updateCaption = () => { caption.textContent = "ゲーム音量　" + slider.value + "%"; };
    updateCaption();
    row.append(caption, slider);
    slider.addEventListener("input", () => {
      updateCaption();
      radio.setVolume(Number(slider.value) / 100);
    });
    slider.addEventListener("change", () => {
      guestVolume = Number(slider.value) / 100;
      if (session) {
        session.sync();
        session.state.volume = guestVolume;
        session.save();
      }
      refresh();
      settings.onSettingsChange?.();
      radio.play("word");
    });
    openPanel(page === "battle" ? "pause" : "hq", "サウンド設定", row);
  });
  return {bind, refresh};
})();

;
"use strict";

function showBattleStrategy(advice, formationHref) {
  for (const [id, rows] of [["types", [advice.types]], ["roles", [advice.roles]], ["pick", advice.picks]]) {
    const group = document.getElementById("strategy-" + id);
    group.replaceChildren();
    for (const [title, detail] of rows) {
      if (!title) continue;
      const section = document.createElement("section");
      const heading = document.createElement("h3");
      const paragraph = document.createElement("p");
      heading.textContent = title;
      setStrategyText(paragraph, detail);
      section.append(heading, paragraph);
      group.append(section);
    }
    group.hidden = !group.childElementCount;
  }
  document.getElementById("strategy-action").textContent = advice.action;
  const team = document.getElementById("strategy-team");
  team.hidden = !formationHref;
  if (formationHref) team.href = formationHref;
  const retry = document.getElementById("strategy-retry");
  retry.hidden = Boolean(formationHref);
  retry.onclick = () => {
    document.getElementById("strategy-dialog").close();
    document.getElementById("again").click();
  };
}

function setRecruitPending(pending) {
  document.getElementById("result-destinations").hidden = pending;
  const join = document.getElementById("result-join");
  join.textContent = pending ? "新しい仲間を迎える" : "仲間をもう一度見る";
  join.setAttribute("aria-keyshortcuts", pending ? "S" : "G");
  join.toggleAttribute("data-key-start", pending);
}

let resultWeather;
function showResultWeather(host, won) {
  if (!resultWeather) {
    resultWeather = document.createElement("span");
    resultWeather.className = "result-weather";
    resultWeather.setAttribute("aria-hidden", "true");
    for (let i = 0; i < 48; i++) {
      const piece = document.createElement("i");
      piece.style.left = (i * 37 % 101) + "%";
      piece.style.setProperty("--rest-y", (i * 23 % 97) + "%");
      piece.style.setProperty("--tilt", (i * 53 % 160 - 80) + "deg");
      piece.style.setProperty("--drift", (i * 29 % 104 - 52) + "px");
      piece.style.setProperty("--phase", -(i * .373) + "s");
      piece.style.setProperty("--pace", (i * 13 % 19) / 18);
      resultWeather.append(piece);
    }
  }
  resultWeather.dataset.weather = won ? "confetti" : "rain";
  host.append(resultWeather);
}

let battleReviewResize;

function paginateBattleReview() {
  battleReviewResize?.disconnect();
  const report = document.getElementById("outcome");
  const review = report.querySelector(".result-review");
  const columns = [...review.querySelectorAll("ul")];
  const nav = report.querySelector(".review-pages");
  const [previous, next] = nav.querySelectorAll("button");
  let page = 0, count = 1, pages = [];
  function display() {
    pages.forEach(groups => groups.forEach((group, index) => {
      for (const row of group) row.hidden = index !== page;
    }));
    nav.hidden = count < 2;
    nav.querySelector("output").textContent = (page + 1) + " / " + count;
    previous.disabled = page === 0;
    next.disabled = page === count - 1;
    if (document.activeElement === previous && previous.disabled) next.focus({preventScroll: true});
    else if (document.activeElement === next && next.disabled) previous.focus({preventScroll: true});
  }
  function fit() {
    if (!columns[0].getClientRects().length) return;
    for (const list of columns) for (const row of list.children) row.hidden = false;
    const entries = columns.map(list => [...list.children].map(row => ({row, height: parseFloat(getComputedStyle(row).height)})));
    const headers = columns.map(list => list.previousElementSibling.offsetHeight + 2);
    review.style.minHeight = Math.ceil(Math.max(...entries.map((rows, i) =>
      headers[i] + Math.max(0, ...rows.map(entry => entry.height))))) + "px";
    pages = entries.map((rows, i) => {
      const groups = [[]];
      let used = 0;
      const height = columns[i].clientHeight;
      for (const {row, height: size} of rows) {
        if (used && used + size > height + .1) {
          groups.push([]);
          used = 0;
        }
        groups.at(-1).push(row);
        used += size;
      }
      return groups;
    });
    count = Math.max(...pages.map(groups => groups.length));
    page = Math.min(page, count - 1);
    display();
  }
  previous.onclick = () => { if (page > 0) { page--; display(); } };
  next.onclick = () => { if (page + 1 < count) { page++; display(); } };
  battleReviewResize = new ResizeObserver(fit);
  battleReviewResize.observe(report);
  fit();
}

;
"use strict";

function playHometownEvolution(dialog, mission, scenery, guardIds, radio, onFinish) {
  const canvas = dialog.querySelector("canvas");
  const ctx = canvas.getContext("2d");
  const {width, height} = canvas;
  const skip = dialog.querySelector("button");
  const whiteout = dialog.querySelector(".mission-whiteout");
  const name = dialog.querySelector("#mission-evolution-name");
  const level = dialog.querySelector("#mission-evolution-level");
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const center = {x: 480, y: 365};
  const duration = 10.5;
  const evolveAt = 7.88;
  const revealAt = 8.31;
  const pitch = .65;
  const renderer = createCharacterSprites(pitch);
  const unit = CharacterCatalog.units[mission.unit - 1];
  const [, previous, evolved] = evolutionSprites(unit, renderer);
  const before = makeHometownActor(renderer, previous, 0, true);
  const after = makeHometownActor(renderer, evolved, 0, true);
  const marks = [
    {x: 313, y: 302, size: 93, back: true}, {x: 644, y: 305, size: 93, back: true},
    {x: 205, y: 385, size: 120}, {x: 754, y: 385, size: 120},
  ];
  const places = guardIds.length === 3 ? marks.slice(1) : guardIds.length < 3 ? marks.slice(2) : marks;
  const guards = guardIds.slice(0, places.length).map((id, i) => {
    const mark = places[i];
    // 正面のベクトルは投影後に (-sin(angle), pitch * cos(angle)) になる。
    const angle = Math.atan2(mark.x - center.x, (center.y - mark.y) / pitch) * 180 / Math.PI;
    return {...mark, ...makeHometownActor(renderer, renderer.spriteFor(CharacterCatalog.units[id - 1]), angle)};
  });
  const clamp = value => Math.max(0, Math.min(1, value));
  const ease = value => value * value * (3 - 2 * value);
  const between = (time, from, to) => clamp((time - from) / (to - from));
  const hop = progress => Math.sin(Math.PI * progress);
  const shade = ctx.createLinearGradient(0, 0, 0, height);
  shade.addColorStop(0, "rgba(10, 20, 29, .86)");
  shade.addColorStop(.26, "rgba(23, 38, 37, .19)");
  shade.addColorStop(.57, "rgba(16, 36, 29, .08)");
  shade.addColorStop(1, "rgba(12, 24, 27, .95)");
  const edges = ctx.createRadialGradient(480, 250, 190, 480, 250, 550);
  edges.addColorStop(0, "rgba(13, 25, 24, 0)");
  edges.addColorStop(1, "rgba(13, 25, 24, .69)");
  const rays = Array.from({ length: 36 }, (_, i) => {
    const angle = -1.94 + i * 2.39996;
    const x = Math.cos(angle);
    const y = Math.sin(angle);
    const length = 435 + (i * 131 % 330);
    const span = i % 4 === 0 ? 48 : 9 + (i * 13 % 32);
    const start = i < 3 ? 2.83 + i * .43 : i < 10 ? 3.97 + (i - 3) * .19 : 5.18 + (i - 10) * .061;
    const fromX = x * 18;
    const fromY = y * 18;
    const toX = x * length;
    const toY = y * length;
    const ink = ctx.createLinearGradient(fromX, fromY, toX, toY);
    ink.addColorStop(0, "rgba(255, 249, 223, .91)");
    ink.addColorStop(.44, i % 3 === 0 ? "rgba(255, 238, 171, .56)" : "rgba(239, 245, 195, .46)");
    ink.addColorStop(1, "rgba(255, 236, 156, 0)");

    function beam(spread) {
      const path = new Path2D();
      path.moveTo(fromX - y * 2, fromY + x * 2);
      path.lineTo(toX - y * spread, toY + x * spread);
      path.lineTo(toX + y * spread, toY - x * spread);
      path.lineTo(fromX + y * 2, fromY - x * 2);
      path.closePath();
      return path;
    }

    return { start, ink, core: beam(span), halo: beam(span * 1.9), strength: .53 + (i * 17 % 27) / 100 };
  });

  function drawScenery(image) {
    if (image?.naturalWidth) {
      const scale = Math.max(width / image.naturalWidth, height / image.naturalHeight);
      const coverWidth = image.naturalWidth * scale;
      const coverHeight = image.naturalHeight * scale;
      ctx.imageSmoothingEnabled = true;
      ctx.drawImage(image, (width - coverWidth) / 2, (height - coverHeight) / 2, coverWidth, coverHeight);
    } else {
      ctx.fillStyle = "#253832";
      ctx.fillRect(0, 0, width, height);
    }
    ctx.fillStyle = shade;
    ctx.fillRect(0, 0, width, height);
    ctx.fillStyle = edges;
    ctx.fillRect(0, 0, width, height);
  }

  function ring(x, y, radius, depth, opacity, weight = 1) {
    if (opacity <= 0) return;
    ctx.beginPath();
    ctx.ellipse(x, y, radius, depth, 0, 0, Math.PI * 2);
    ctx.strokeStyle = `rgba(225, 250, 152, ${opacity})`;
    ctx.lineWidth = weight;
    ctx.stroke();
  }

  function drawActor({ image, pivot, silhouette }, x, y, size, { alpha = 1, lift = 0, white = 0 } = {}) {
    if (alpha <= 0) return;
    const scale = size / image.height;
    const actorWidth = image.width * scale;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = "rgba(9, 17, 15, .53)";
    ctx.beginPath();
    const shadowSize = 1 - clamp(lift / 72) * .42;
    ctx.ellipse(x, y + 2, actorWidth * .44 * shadowSize, size * .085 * shadowSize, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.translate(Math.round(x), Math.round(y - lift));
    ctx.imageSmoothingEnabled = false;
    const bounds = [-Math.round(pivot * scale), -Math.round(size), Math.round(actorWidth), Math.round(size)];
    ctx.drawImage(white === 1 ? silhouette : image, ...bounds);
    if (white > 0 && white < 1) {
      ctx.globalAlpha = alpha * white;
      ctx.drawImage(silhouette, ...bounds);
    }
    ctx.restore();
  }

  function drawRays(t, x, y) {
    if (t < rays[0].start || t >= 9.5) return;
    const recede = 1 - ease(between(t, 8.46, 9.5));
    ctx.save();
    ctx.translate(x, y);
    ctx.globalCompositeOperation = "screen";
    for (const { start, ink, halo, core, strength } of rays) {
      const light = ease(between(t, start, start + .54)) * recede * strength;
      if (light <= 0) continue;
      ctx.fillStyle = ink;
      ctx.globalAlpha = light * .3;
      ctx.fill(halo);
      ctx.globalAlpha = light;
      ctx.fill(core);
    }
    ctx.restore();
  }

  function glow(x, y, radius, opacity) {
    if (opacity <= 0) return;
    const tint = ctx.createRadialGradient(x, y, 0, x, y, radius);
    tint.addColorStop(0, `rgba(248, 254, 200, ${opacity})`);
    tint.addColorStop(.35, `rgba(205, 234, 113, ${opacity * .5})`);
    tint.addColorStop(1, "rgba(154, 214, 96, 0)");
    ctx.fillStyle = tint;
    ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
  }

  function motes(t, expanded) {
    const charge = between(t, 1.15, 7.55);
    const pulse = ease(between(t, 8.12, 9.94));
    for (let i = 0; i < 34; i++) {
      const angle = i * 2.39996 + .62 * charge;
      const offset = ((i * 17) % 23) / 23;
      const radius = expanded ? 25 + pulse * (94 + offset * 210) : 24 + (1 - charge) * (85 + 215 * offset);
      const x = center.x + Math.cos(angle) * radius;
      const y = center.y - 38 + Math.sin(angle) * radius * .45 - (expanded ? 76 * pulse * offset : 44 * charge);
      const opacity = (expanded ? 1 - pulse : Math.min(1, charge * 4)) * (.45 + offset * .48);
      const size = 2 + (i % 4 === 0 ? 3 : 0);
      ctx.fillStyle = `rgba(241, 253, ${i % 3 ? 151 : 220}, ${opacity})`;
      ctx.fillRect(Math.round(x), Math.round(y), size, size);
    }
  }


  function paint(t) {
    const evolved = t >= evolveAt;
    const charge = ease(between(t, 1.12, 7.6));
    const discharge = ease(between(t, 8.2, 9.55));
    const departure = ease(between(t, 10, duration));
    const incoming = hop(between(t, .56, 1.87));
    const focalGlow = ease(between(t, 2.65, 7.35)) * (1 - discharge);
    const white = evolved ? .48 * (1 - ease(between(t, 8.27, 8.96))) : ease(between(t, 2.4, 3.68));
    const flash = ease(between(t, 6.88, 7.66)) * (1 - ease(between(t, 8.15, 8.97)));
    const hero = evolved ? after : before;
    const heroY = center.y - 17 * departure;
    const heroSize = evolved ? 211 + 11 * departure : 164 + 5 * incoming;
    const lift = (evolved ? 36 * (1 - ease(between(t, 8.32, 9.16))) : 25 * charge) + 9 * incoming;
    const scale = heroSize / hero.image.height;
    const lightX = center.x + (hero.light.x - hero.pivot) * scale;
    const lightY = heroY - lift - heroSize + hero.light.y * scale;
    whiteout.style.opacity = flash.toFixed(3);
    drawScenery(scenery);
    ctx.fillStyle = `rgba(10, 16, 32, ${.46 * ease(between(t, .9, 3.26)) * (1 - discharge)})`;
    ctx.fillRect(0, 0, width, height);
    glow(lightX, lightY, 260 + 138 * focalGlow, .14 + focalGlow * .46);
    drawRays(t, lightX, lightY);
    ring(center.x, center.y + 5, 57 + charge * 14, 15 + charge * 3, .21 + focalGlow * .48, 2);
    ring(center.x, center.y + 5, 285 - 176 * charge, 71 - 41 * charge, .16 + focalGlow * .55, 2);
    if (evolved) {
      ring(center.x, center.y + 5, 50 + 337 * discharge, 13 + 73 * discharge, .82 * (1 - discharge), 3);
      ring(center.x, center.y + 5, 30 + 200 * discharge, 10 + 47 * discharge, .48 * (1 - discharge), 2);
    }

    function drawGuard(guard, i) {
      const {x, y, size} = guard;
      const cheerAt = 9 + i * .018;
      const firstHop = hop(between(t, cheerAt, cheerAt + .30));
      const secondHop = hop(between(t, cheerAt + .53, cheerAt + .84));
      const anticipation = hop(between(t, cheerAt - .13, cheerAt));
      const distance = x < center.x ? -1 : 1;
      const stepIn = Math.round(13 * ease(between(t, .44, 1.63)));
      drawActor(guard, x - stepIn * distance + 21 * departure * distance, y,
        size, { alpha: (.88 + .12 * Math.max(firstHop, secondHop)) * (1 - departure),
          lift: 26 * firstHop + 24 * secondHop - 4 * anticipation });
    }

    guards.forEach((guard, index) => { if (guard.back) drawGuard(guard, index); });
    drawActor(hero, center.x, heroY, heroSize, {lift, white});
    guards.forEach((guard, index) => { if (!guard.back) drawGuard(guard, index); });
    if (t >= 1.15 && t <= 9.94) motes(t, evolved);
  }

  const {origin} = mission;
  dialog.querySelector("#mission-evolution-place").textContent = origin.name + "　／　" + origin.landmark;
  name.textContent = CharacterEvolution.nameAt(unit, 1);
  level.textContent = "Lv." + mission.level;
  radio.stop("scene");
  let revealed = false, startedSound = false, finished = false, frame = 0, timer = 0;

  function reveal() {
    if (revealed) return;
    revealed = true;
    name.textContent = CharacterEvolution.nameAt(unit, 2);
    level.textContent = "Lv." + mission.nextLevel;
    radio.present("evolved");
  }

  function finish() {
    if (finished) return;
    finished = true;
    cancelAnimationFrame(frame);
    clearTimeout(timer);
    skip.removeEventListener("click", finish);
    dialog.removeEventListener("cancel", cancel);
    reveal();
    dialog.close();
    onFinish();
  }

  function cancel(event) {
    event.preventDefault();
    finish();
  }

  const start = performance.now();
  function animate(now) {
    const time = (now - start) / 1000;
    if (time >= duration || motion.matches) return finish();
    if (time >= 3.65 && !startedSound) {
      startedSound = true;
      radio.present("evolve");
    }
    if (time >= revealAt) reveal();
    paint(time);
    frame = requestAnimationFrame(animate);
  }

  skip.addEventListener("click", finish);
  dialog.addEventListener("cancel", cancel);
  const reduced = motion.matches;
  paint(reduced ? duration : 0);
  if (reduced) reveal();
  dialog.showModal();
  if (reduced) timer = setTimeout(finish, 650);
  else frame = requestAnimationFrame(animate);
}

function makeHometownActor(renderer, sprite, angle, white) {
  const canvas = document.createElement("canvas");
  renderer.drawStack(canvas, sprite, angle);
  const {width, height} = canvas;
  const pixels = canvas.getContext("2d").getImageData(0, 0, width, height);
  let left = width, right = 0, top = height, bottom = 0;
  // 断面モデルの影を除き、跳ねても足元の影が地面に残るようにする。
  for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) {
    const alpha = (y * width + x) * 4 + 3;
    if (pixels.data[alpha] < 128) {
      pixels.data[alpha] = 0;
      continue;
    }
    left = Math.min(left, x);
    right = Math.max(right, x);
    top = Math.min(top, y);
    bottom = Math.max(bottom, y);
  }
  canvas.width = right - left + 1;
  canvas.height = bottom - top + 1;
  canvas.getContext("2d").putImageData(pixels, -left, -top);
  const actor = {image: canvas, pivot: sprite.frameHalf - left};
  if (white) {
    actor.light = hometownLightAnchor(pixels, left, top, right, bottom, sprite.frameHalf);
    const mask = document.createElement("canvas");
    mask.width = canvas.width;
    mask.height = canvas.height;
    const ctx = mask.getContext("2d");
    ctx.drawImage(canvas, 0, 0);
    ctx.globalCompositeOperation = "source-in";
    ctx.fillStyle = "white";
    ctx.fillRect(0, 0, mask.width, mask.height);
    actor.silhouette = mask;
  }
  return actor;
}

function hometownLightAnchor({data, width, height}, left, top, right, bottom, pivot) {
  const distances = new Uint16Array(width * height);
  // 透明部分までの距離を数え、胴体の中央に近い、輪郭から離れた点を選ぶ。
  for (let y = top; y <= bottom; y++) for (let x = left; x <= right; x++) {
    const i = y * width + x;
    if (data[i * 4 + 3]) distances[i] = 1 + Math.min(distances[i - 1], distances[i - width]);
  }
  const bodyY = top + .64 * (bottom - top);
  let light, bestScore = -Infinity;
  for (let y = bottom; y >= top; y--) for (let x = right; x >= left; x--) {
    const i = y * width + x;
    if (!distances[i]) continue;
    distances[i] = Math.min(distances[i], 1 + Math.min(distances[i + 1], distances[i + width]));
    const score = distances[i] - .18 * Math.abs(x - pivot) - .23 * Math.abs(y - bodyY);
    if (score > bestScore) {
      bestScore = score;
      light = {x: x - left + .5, y: y - top + .5};
    }
  }
  return light;
}

;

"use strict";

// kotobabin-gemini の src/typing/romajiEngine.ts を JavaScript に移植。
// 入力の判定とガイドの選び方は移植元と共通。ライセンスは同梱の COPYING を参照。
const ROMAJI_RULES = typeof module === "undefined"
  ? JSON.parse(document.getElementById("typing-rules").textContent)
  : require("./romaji-rules-v1.json");

const BASIC_TABLE = ROMAJI_RULES.tables.basic;
const YOON_TABLE = ROMAJI_RULES.tables.yoon;
const FOREIGN_TABLE = ROMAJI_RULES.tables.foreign;
const NASAL_KANA = ROMAJI_RULES.nasal.kana;
const NASAL_ALWAYS = ROMAJI_RULES.nasal.always;
const NASAL_CONTEXT_PREFIX = ROMAJI_RULES.nasal.contextPrefix;
const NASAL_BLOCKED = new Set(ROMAJI_RULES.nasal.blockedNextInitials);
const SOKUON_KANA = ROMAJI_RULES.sokuon.kana;
const SOKUON_BLOCKED = new Set(ROMAJI_RULES.sokuon.blockedNextInitials);
const SOKUON_T_PREFIX_BEFORE = ROMAJI_RULES.sokuon.tPrefixBefore;
const SOKUON_T_PREFIX = ROMAJI_RULES.sokuon.tPrefix;
function makeNodeKey(pos, constraint) {
  return `${pos}:${constraint}`;
}
function isEdgeAllowed(romaji, constraint) {
  if (constraint === 'none') {
    return true;
  }
  if (constraint === 'not_vowel_y') {
    return !NASAL_BLOCKED.has(romaji[0]);
  }
  if (constraint === 'must_t_prefix') {
    return SOKUON_T_PREFIX_BEFORE.some((prefix) => romaji.startsWith(prefix));
  }
  if (constraint.startsWith('must_char:')) {
    const required = constraint.slice('must_char:'.length);
    return romaji[0] === required;
  }
  return false;
}
function getRawTransitions(reading, pos) {
  const n = reading.length;
  if (pos >= n) {
    return [];
  }
  const transitions = [];
  const ch = reading[pos];
  // 1. Two-character yoon & foreign shortcuts (checked alongside 1-char rules)
  if (pos + 1 < n) {
    const pair = reading.slice(pos, pos + 2);
    const yoonList = YOON_TABLE[pair];
    if (yoonList) {
      for (const r of yoonList) {
        transitions.push({ toPos: pos + 2, toConstraint: 'none', romaji: r });
      }
    }
    const foreignList = FOREIGN_TABLE[pair];
    if (foreignList) {
      for (const r of foreignList) {
        transitions.push({ toPos: pos + 2, toConstraint: 'none', romaji: r });
      }
    }
  }
  // 2. Nasal 'ん'
  if (ch === NASAL_KANA) {
    for (const r of NASAL_ALWAYS) {
      transitions.push({ toPos: pos + 1, toConstraint: 'none', romaji: r });
    }
    // Single 'n' is only valid when followed by another kana (never terminal)
    if (pos + 1 < n) {
      transitions.push({
        toPos: pos + 1,
        toConstraint: 'not_vowel_y',
        romaji: NASAL_CONTEXT_PREFIX,
      });
    }
    return transitions;
  }
  // 3. Sokuon 'っ'
  if (ch === SOKUON_KANA) {
    const explicitList = BASIC_TABLE[SOKUON_KANA] ?? [];
    for (const r of explicitList) {
      transitions.push({ toPos: pos + 1, toConstraint: 'none', romaji: r });
    }
    if (pos + 1 < n) {
      // Collect possible gemination initials from raw transitions at pos + 1
      const nextRaw = getRawTransitions(reading, pos + 1);
      const seenGeminate = new Set();
      let needsTPrefix = false;
      for (const next of nextRaw) {
        const initial = next.romaji[0];
        if (!SOKUON_BLOCKED.has(initial) && !seenGeminate.has(initial)) {
          seenGeminate.add(initial);
          transitions.push({
            toPos: pos + 1,
            toConstraint: `must_char:${initial}`,
            romaji: initial,
          });
        }
        if (SOKUON_T_PREFIX_BEFORE.some((p) => next.romaji.startsWith(p))) {
          needsTPrefix = true;
        }
      }
      if (needsTPrefix) {
        transitions.push({
          toPos: pos + 1,
          toConstraint: 'must_t_prefix',
          romaji: SOKUON_T_PREFIX,
        });
      }
    }
    return transitions;
  }
  // 4. Basic 1-char kana (including 'ー' -> '-')
  const basicList = BASIC_TABLE[ch];
  if (basicList) {
    for (const r of basicList) {
      transitions.push({ toPos: pos + 1, toConstraint: 'none', romaji: r });
    }
  }
  return transitions;
}
class RomajiEngine {
  reading;
  canonicalLength;
  endNodeKey;
  adjacency = new Map();
  dist = new Map();
  bestEdge = new Map();
  states;
  typed = '';
  completed = false;
  constructor(reading) {
    this.reading = reading;
    const n = reading.length;
    this.endNodeKey = makeNodeKey(n, 'none');
    // Build reachable DAG from (0, 'none')
    const rawByPos = [];
    for (let pos = 0; pos < n; pos++) {
      rawByPos.push(getRawTransitions(reading, pos));
    }
    const startKey = makeNodeKey(0, 'none');
    const visited = new Set([startKey]);
    const queue = [
      { pos: 0, constraint: 'none', key: startKey },
    ];
    const nodesByPos = Array.from({ length: n + 1 }, () => []);
    let head = 0;
    while (head < queue.length) {
      const curr = queue[head++];
      nodesByPos[curr.pos].push({ key: curr.key, pos: curr.pos });
      if (curr.pos >= n) {
        continue;
      }
      const edges = [];
      for (const raw of rawByPos[curr.pos]) {
        if (!isEdgeAllowed(raw.romaji, curr.constraint)) {
          continue;
        }
        const toKey = makeNodeKey(raw.toPos, raw.toConstraint);
        edges.push({ from: curr.key, to: toKey, romaji: raw.romaji });
        if (!visited.has(toKey)) {
          visited.add(toKey);
          queue.push({
            pos: raw.toPos,
            constraint: raw.toConstraint,
            key: toKey,
          });
        }
      }
      this.adjacency.set(curr.key, edges);
    }
    // Compute shortest path distances backwards from pos = n down to 0
    this.dist.set(this.endNodeKey, 0);
    for (let pos = n - 1; pos >= 0; pos--) {
      for (const node of nodesByPos[pos]) {
        const edges = this.adjacency.get(node.key) ?? [];
        let minCost = Infinity;
        let chosen;
        for (const edge of edges) {
          const toCost = this.dist.get(edge.to) ?? Infinity;
          if (toCost === Infinity) {
            continue;
          }
          const cost = edge.romaji.length + toCost;
          if (cost < minCost) {
            minCost = cost;
            chosen = edge;
          }
        }
        this.dist.set(node.key, minCost);
        if (chosen) {
          this.bestEdge.set(node.key, chosen);
        }
      }
    }
    const startDist = this.dist.get(startKey) ?? Infinity;
    if (!Number.isFinite(startDist)) {
      throw new Error(`No valid romaji path for reading: "${reading}"`);
    }
    this.canonicalLength = startDist;
    this.states = [{ kind: 'node', nodeKey: startKey }];
    if (n === 0) {
      this.completed = true;
    }
  }
  get isCompleted() {
    return this.completed;
  }
  get typedText() {
    return this.typed;
  }
  get guide() {
    if (this.completed) {
      return '';
    }
    return this.computeGuide();
  }
  reset() {
    this.states = [{ kind: 'node', nodeKey: makeNodeKey(0, 'none') }];
    this.typed = '';
    this.completed = this.reading.length === 0;
  }
  step(key) {
    if (this.completed) {
      return {
        accepted: false,
        completed: true,
        guide: '',
        typed: this.typed,
      };
    }
    const ch = key.toLowerCase();
    if (ch.length !== 1) {
      return {
        accepted: false,
        completed: false,
        guide: this.computeGuide(),
        typed: this.typed,
      };
    }
    const nextStates = [];
    const seenKeys = new Set();
    const pushState = (state) => {
      const dedupKey = state.kind === 'node'
        ? `N:${state.nodeKey}`
        : `E:${state.edge.from}->${state.edge.to}:${state.edge.romaji}:${state.offset}`;
      if (!seenKeys.has(dedupKey)) {
        seenKeys.add(dedupKey);
        nextStates.push(state);
      }
    };
    for (const state of this.states) {
      if (state.kind === 'node') {
        const edges = this.adjacency.get(state.nodeKey) ?? [];
        for (const edge of edges) {
          const toCost = this.dist.get(edge.to) ?? Infinity;
          if (!Number.isFinite(toCost)) {
            continue;
          }
          if (edge.romaji[0] === ch) {
            if (edge.romaji.length === 1) {
              pushState({ kind: 'node', nodeKey: edge.to });
            }
            else {
              pushState({ kind: 'edge', edge, offset: 1 });
            }
          }
        }
      }
      else {
        const { edge, offset } = state;
        if (edge.romaji[offset] === ch) {
          if (offset + 1 === edge.romaji.length) {
            pushState({ kind: 'node', nodeKey: edge.to });
          }
          else {
            pushState({ kind: 'edge', edge, offset: offset + 1 });
          }
        }
      }
    }
    if (nextStates.length === 0) {
      return {
        accepted: false,
        completed: false,
        guide: this.computeGuide(),
        typed: this.typed,
      };
    }
    this.states = nextStates;
    this.typed += ch;
    const reachedEnd = nextStates.some((s) => s.kind === 'node' && s.nodeKey === this.endNodeKey);
    if (reachedEnd) {
      this.completed = true;
      return {
        accepted: true,
        completed: true,
        guide: '',
        typed: this.typed,
      };
    }
    return {
      accepted: true,
      completed: false,
      guide: this.computeGuide(),
      typed: this.typed,
    };
  }
  computeGuide() {
    let bestLen = Infinity;
    let bestSuffix = '';
    for (const state of this.states) {
      if (state.kind === 'node') {
        const len = this.dist.get(state.nodeKey) ?? Infinity;
        if (len < bestLen) {
          bestLen = len;
          bestSuffix = this.reconstructFromNode(state.nodeKey);
        }
      }
      else {
        const tailLen = this.dist.get(state.edge.to) ?? Infinity;
        const len = state.edge.romaji.length - state.offset + tailLen;
        if (len < bestLen) {
          bestLen = len;
          bestSuffix =
            state.edge.romaji.slice(state.offset) +
              this.reconstructFromNode(state.edge.to);
        }
      }
    }
    return bestSuffix;
  }
  reconstructFromNode(nodeKey) {
    let curr = nodeKey;
    let suffix = '';
    while (curr !== this.endNodeKey) {
      const edge = this.bestEdge.get(curr);
      if (!edge) {
        break;
      }
      suffix += edge.romaji;
      curr = edge.to;
    }
    return suffix;
  }
}

if (typeof module !== "undefined") module.exports = {RomajiEngine};


;

"use strict";

const rules = {
  lanes: 10,
  laneSpacing: 37,
  homes: [106, 894],
  forts: [76, 925],
  directions: [1, -1],
  gap: 16,
  queueSpacing: 43,
  baseHealth: 620,
  initialCost: 450,
  costLimit: 720,
  income: 14,
  unitLimit: 15,
  step: 1 / 60,
  frontlineFirst: true,
};
const balance = {
  hp: [110, 147, 188, 232, 272],
  power: [21, 35, 38, 60, 155],
  range: [57, 87, 113, 206, 255],
  speed: [48, 62, 74, 84, 94, 108, 116, 124, 148, 174],
  recovery: [1.05, .78, .46, .27, .12],
  cost: [44, 79, 101, 118, 131],
  redeploy: [7, 5.8, 4.4, 3, 1.7],
  cover: .77,
  splash: 1,
  slow: .57,
  guard: .55,
  steady: true,
  closeShot: .58,
};
const traits = {
  m: {description: "低コストと短い再出撃で前線に増援を送る", hp: 116, cost: 56},
  w: {description: "高い体力とのけぞり耐性で前線を支える"},
  r: {description: "移動が速く、会敵やのけぞり後の復帰に強い"},
  s: {description: "短い攻撃間隔で2回打撃し、小さく押し戻す", power: 38, push: .46},
  l: {description: "長射程から単体を狙う。距離が近すぎると威力が落ちる", comfort: 75},
  a: {description: "主標的の周囲にいる最大3体へ90%の威力で巻き込む", power: 34, spread: 3, extra: 3, splash: .90},
  b: {description: "高い体力と重い近接攻撃で前列を押し戻す", spread: 1, splash: .33, push: 1.23, steady: true},
  h: {description: "長い溜めから大威力の範囲攻撃を撃つ", spread: 2, extra: 3, splash: .49, push: 1.25, steady: true},
  c: {description: "左右2レーンを巻き込み、主標的の移動と復帰を2.8秒遅らせる", cost: 85, range: 124, spread: 2, splash: .28, slow: 2.8},
  u: {description: "体力と威力を備え、前線の後ろからも攻撃する"},
};
const reactions = {
  .25: [10, .095],
  .5: [16, .135],
  1: [27, .18],
  2: [42, .24],
  4: [62, .32],
};
const sides = ["敵", "味方"];
const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
const levelGrowth = typeof LevelGrowth !== "undefined" ? LevelGrowth
  : typeof require === "function" ? require("../game/level-growth.js") : null;

function makeCard(card, level = 1, tuning = balance, growthMode = "curve") {
  const [stamina, power, range, speed, speedOfAttack, price, speedOfDeploy] = card.ratings.map(rank => rank - 1);
  const role = traits[card.role];
  const form = card.evolutions?.findLast(entry => level >= entry.fromLevel);
  const levelOneHp = role?.hp ?? tuning.hp[stamina];
  const levelOnePower = role?.power ?? tuning.power[power];
  const multipliers = levelGrowth ? levelGrowth.levelMultipliers(level, growthMode) : {hp: (9 + level) / 10, power: (9 + level) / 10};
  return {
    ...card, ...form, level,
    growthScale: Math.sqrt(multipliers.hp * multipliers.power),
    hp: Math.round(levelOneHp * multipliers.hp),
    levelOnePower,
    power: Math.round(levelOnePower * multipliers.power),
    range: role?.range ?? tuning.range[range],
    speed: tuning.speed[speed],
    recovery: tuning.recovery[speedOfAttack],
    cost: role?.cost ?? tuning.cost[price],
    redeploy: tuning.redeploy[speedOfDeploy],
  };
}

function createBattle(data, seed, options = {}) {
  const settings = {...rules, ...options.settings};
  const tuning = options.tuning ?? balance;
  const byId = new Map(data.cards.map(card => [card.id, card]));
  const decks = options.decks ?? data.opening;
  const waves = options.reserveCount ?? 0;
  const growthMode = options.levelGrowth ?? "curve";
  return {
    data, settings, tuning, trace: options.trace ?? true,
    reserves: waves ? {
      thresholds: Array.from({length: waves}, (_, i) => Math.round(settings.baseHealth * (waves - i) / (waves + 1))),
      sent: 0, carriedDamage: 0, pending: false, startedAt: -Infinity, offsets: new Map(),
    } : null,
    time: 0, serial: 0, front: null, winner: null, units: [], effects: [], events: [], lastHit: null,
    teams: decks.map((deck, team) => {
      const cards = deck.map(id => makeCard(byId.get(id), options.levels?.[team]?.[id] ?? 1, tuning, growthMode));
      const mode = options.autoStrategy?.[team];
      return {
        cards, seed: (seed ^ (team ? 0x9e3779b9 : 0xc2b2ae35)) >>> 0,
        auto: options.auto?.[team] ?? true,
        autoStrategy: mode ? {
          mode, bias: mode === "high" ? "high" : "low", lastLine: null, recentCosts: [],
          prices: [...new Set(cards.map(card => card.cost))].sort((a, b) => a - b),
        } : null,
        health: settings.baseHealth, cost: settings.initialCost, nextBuy: 0, nextCard: null, assaultUntil: 0,
        ready: new Map(cards.map(card => [card.id, 0])),
        purchases: new Map(cards.map(card => [card.id, 0])),
        stats: {hits: 0, damage: 0, splash: 0, slowed: 0, rear: 0, strikes: new Map()},
      };
    }),
  };
}

function random(army) {
  army.seed = (Math.imul(army.seed, 1664525) + 1013904223) >>> 0;
  return army.seed / 4294967296;
}

function recordEvent(battle, text, team = null) {
  if (!battle.trace) return;
  battle.events.unshift({text, team, time: battle.time});
  if (battle.events.length > 7) battle.events.pop();
}

function enlist(battle, team, card, lane) {
  const unit = {
    id: ++battle.serial, team, card, lane, u: rules.homes[team],
    hp: card.hp, born: battle.time, readyAt: battle.time,
    attack: null, recoil: null, returnTo: null, slowedUntil: 0, moving: true,
  };
  battle.units.push(unit);
  return unit;
}

function countDeployment(army, card, time) {
  army.ready.set(card.id, time + card.redeploy);
  army.purchases.set(card.id, army.purchases.get(card.id) + 1);
  if (army.nextCard === card.id) army.nextCard = null;
}

function deploy(battle, team, cardId) {
  const army = battle.teams[team];
  const card = army.cards.find(entry => entry.id === cardId);
  if (battle.winner !== null || !card || army.cost < card.cost || battle.time < army.ready.get(cardId)) return false;
  const counts = Array(rules.lanes).fill(0);
  const blocked = new Set();
  const opposingLanes = new Set();
  let size = 0;
  for (const unit of battle.units) {
    if (unit.team !== team) {
      opposingLanes.add(unit.lane);
      continue;
    }
    size++;
    counts[unit.lane]++;
    if (Math.abs(unit.u - rules.homes[team]) < rules.queueSpacing) blocked.add(unit.lane);
  }
  if (size >= battle.settings.unitLimit) return false;
  const open = counts.map((count, lane) => ({count, lane})).filter(slot => !blocked.has(slot.lane));
  if (!open.length) return false;
  const fewest = Math.min(...open.map(slot => slot.count));
  const lanes = open.filter(slot => slot.count === fewest);
  const unopposed = lanes.filter(slot => slot.count === 0 && opposingLanes.has(slot.lane));
  const candidates = unopposed.length ? unopposed : lanes;
  enlist(battle, team, card, candidates[Math.floor(random(army) * candidates.length)].lane);
  army.cost -= card.cost;
  countDeployment(army, card, battle.time);
  recordEvent(battle, sides[team] + "の " + card.name + " が出撃", team);
  return true;
}

function preferShortRange(battle, team, ready) {
  if (!battle.settings.frontlineFirst || battle.units.some(unit => unit.team === team && unit.card.ratings[2] <= 2)) return ready;
  const short = ready.filter(card => card.ratings[2] <= 2);
  return short.length ? short : ready;
}

function updateAutoBias(battle, team) {
  const army = battle.teams[team];
  const strategy = army.autoStrategy;
  const allies = battle.units.filter(unit => unit.team === team && unit.hp > 0);
  let bias = strategy.bias;
  if (battle.front !== null) {
    strategy.lastLine = laneStop(battle, team);
    const frontline = allies.filter(unit => holdsFront(battle, unit)).length;
    if (frontline >= 3) bias = "high";
    if (frontline <= 1) bias = "low";
  } else if (bias === "high" && strategy.lastLine !== null) {
    const direction = rules.directions[team];
    const advancing = allies.filter(unit => !unit.recoil && (unit.u - strategy.lastLine) * direction >= -.04).length;
    if (advancing < 2) bias = "low";
  } else {
    bias = "low";
  }
  if (strategy.bias !== bias) {
    strategy.bias = bias;
    army.nextCard = null;
  }
}

function setAutoStrategy(battle, team, mode) {
  const army = battle.teams[team];
  const strategy = army.autoStrategy;
  if (!strategy || strategy.mode === mode || !["low", "balanced", "high"].includes(mode)) return;
  strategy.mode = mode;
  strategy.bias = mode === "high" ? "high" : "low";
  strategy.lastLine = null;
  army.nextCard = null;
  if (mode === "balanced") updateAutoBias(battle, team);
}

function pickAutoCard(army, candidates) {
  const {bias, prices, recentCosts} = army.autoStrategy;
  const costs = new Set(candidates.map(card => card.cost));
  const blockedCost = costs.size > 1 && recentCosts.length === 2 && recentCosts[0] === recentCosts[1]
    ? recentCosts[1] : null;
  const pool = blockedCost === null ? candidates : candidates.filter(card => card.cost !== blockedCost);
  const avgGrowth = pool.reduce((sum, card) => sum + (card.growthScale ?? 1), 0) / pool.length || 1;
  const alpha = bias === "low" ? 0.35 : 0.65;
  const weighted = pool.map(card => {
    const rank = prices.indexOf(card.cost);
    const costWeight = bias === "high" ? rank + 1 : prices.length - rank;
    const levelWeight = clamp(Math.pow((card.growthScale ?? 1) / avgGrowth, alpha), 0.4, 2.5);
    return {card, weight: costWeight * levelWeight};
  });
  let roll = random(army) * weighted.reduce((total, entry) => total + entry.weight, 0);
  for (const {card, weight} of weighted) {
    if (roll < weight) return card;
    roll -= weight;
  }
  return weighted[weighted.length - 1].card;
}

function deployWithStrategy(battle, team, army) {
  const strategy = army.autoStrategy;
  if (strategy.mode === "balanced") updateAutoBias(battle, team);
  const ready = army.cards.filter(card => battle.time >= army.ready.get(card.id) && card.cost <= battle.settings.costLimit);
  const candidates = preferShortRange(battle, team, ready);
  if (!candidates.length) return;
  const card = candidates.find(entry => entry.id === army.nextCard) ?? pickAutoCard(army, candidates);
  army.nextCard = card.id;
  if (deploy(battle, team, card.id)) {
    strategy.recentCosts.push(card.cost);
    if (strategy.recentCosts.length > 2) strategy.recentCosts.shift();
  }
}

function buyUnits(battle, dt) {
  const {costLimit, income, teamIncome} = battle.settings;
  for (const [team, army] of battle.teams.entries()) {
    army.cost = Math.min(costLimit, army.cost + dt * (teamIncome?.[team] ?? income));
    if (!army.auto || battle.time < army.nextBuy) continue;
    army.nextBuy = battle.time + .42 + random(army) * .34;
    if (army.autoStrategy) {
      deployWithStrategy(battle, team, army);
      continue;
    }
    if (army.nextCard === null) {
      const ready = army.cards.filter(card => battle.time >= army.ready.get(card.id));
      if (!ready.length) continue;
      const candidates = preferShortRange(battle, team, ready);
      army.nextCard = candidates[Math.floor(random(army) * candidates.length)].id;
    }
    deploy(battle, team, army.nextCard);
  }
}

function laneStop(battle, team) {
  return battle.front === null ? rules.homes[1 - team] : battle.front - rules.directions[team] * rules.gap;
}

function frontCardOrder(a, b) {
  return Number(b.ratings[2] <= 2) - Number(a.ratings[2] <= 2) || b.hp - a.hp || a.range - b.range;
}

function reserveDefenders(battle, target) {
  const enemy = battle.teams[0];
  const [gate, ...escorts] = enemy.cards;
  const front = [...escorts].sort(frontCardOrder)[0];
  const support = ["a", "c", "h", "l"].map(role => escorts.find(card => card !== front && card.role === role)).find(Boolean);
  const roster = [...new Set([gate, front, support, ...escorts].filter(Boolean))];
  const waiting = battle.units.filter(unit => unit.team === 0);
  let vacancies = Math.max(0, target - waiting.length);
  const defenders = [];
  const counts = new Map(roster.map(card => [card, 0]));
  let heavy = 0;
  while (defenders.length < target) {
    const eligible = roster.filter(card => counts.get(card) < (card === gate ? 1 : 2) &&
      (card.role !== "h" || heavy < 2) && (vacancies || waiting.some(unit => unit.card === card)));
    const card = eligible.sort((a, b) => counts.get(a) - counts.get(b))[0];
    if (!card) break;
    const index = waiting.findIndex(unit => unit.card === card);
    if (index >= 0) {
      defenders.push(waiting.splice(index, 1)[0]);
    } else {
      defenders.push(enlist(battle, 0, card, (rules.lanes - 1) / 2));
      countDeployment(enemy, card, battle.time);
      vacancies--;
    }
    counts.set(card, counts.get(card) + 1);
    if (card.role === "h") heavy++;
  }
  enemy.nextCard = counts.get(gate) ? null : gate.id;
  return defenders;
}

function reserveLabel(reserves) {
  const total = reserves.thresholds.length;
  return (reserves.sent === total ? "最終増援 " : "敵増援 ") + reserves.sent + "/" + total;
}

function positionForReserve(battle, unit, u, lane) {
  if (battle.trace) battle.reserves.offsets.set(unit.id, {u: unit.u - u, lane: unit.lane - lane});
  unit.u = u;
  unit.lane = lane;
  unit.attack = null;
  unit.recoil = null;
  unit.returnTo = null;
}

function sendReserves(battle) {
  const reserves = battle.reserves;
  reserves.sent++;
  reserves.pending = false;
  reserves.startedAt = battle.time;
  reserves.offsets.clear();
  battle.front = (rules.homes[0] + rules.homes[1]) / 2;
  const allies = battle.units.filter(unit => unit.team === 1).sort((a, b) => a.u - b.u);
  const strength = allies.reduce((sum, unit) => sum + (unit.hp < unit.card.hp / 2 ? .5 : 1), 0);
  const target = Math.min(battle.settings.unitLimit, 9, strength <= 2 ? 1 : Math.ceil(strength * .6));
  const defenders = reserveDefenders(battle, target);
  const depth = unit => Math.max(0, (unit.card.range - 75) * battle.tuning.cover);
  const allyStop = laneStop(battle, 1);
  const heads = allies.filter((unit, index) => unit.u <= allyStop && allies.findIndex(other => other.lane === unit.lane) === index);
  const anchor = heads.find(unit => unit.card.ratings[2] <= 2) ?? heads[0];
  const covered = allies.some(unit => unit.u <= allyStop && unit.card.ratings[2] <= 2);
  const room = Array(rules.lanes).fill(allyStop);
  for (const unit of allies) {
    const rear = unit.u < allyStop && covered && unit.card.ratings[2] >= 3 && unit !== anchor;
    const u = Math.min(rules.forts[1], Math.max(unit.u, room[unit.lane], allyStop + (rear ? depth(unit) : 0)));
    if (unit.u <= allyStop || unit.u !== u || unit.returnTo !== null) positionForReserve(battle, unit, u, unit.lane);
    room[unit.lane] = u + rules.queueSpacing;
  }
  const lanes = [4, 6, 2, 8, 0, 5, 3, 7, 1, 9];
  defenders.sort((a, b) => frontCardOrder(a.card, b.card) || b.hp - a.hp || a.id - b.id);
  defenders.forEach((unit, index) => {
    const front = index < (defenders.length >= 4 ? 2 : 1) || unit.card.ratings[2] <= 2;
    positionForReserve(battle, unit, laneStop(battle, 0) - (front ? 0 : depth(unit)), lanes[index]);
  });
  recordEvent(battle, reserveLabel(reserves) + "　守備隊が中央へ進出", 0);
}

function activeUnit(unit) {
  return unit.hp > 0 && !unit.recoil && unit.returnTo === null;
}

function holdsFront(battle, unit) {
  return battle.front !== null && unit.hp > 0 && !unit.recoil &&
    Math.abs(unit.u - laneStop(battle, unit.team)) < .04;
}

function atLine(battle, unit) {
  return activeUnit(unit) && holdsFront(battle, unit);
}

function advanceUnits(battle, dt) {
  for (const unit of battle.units) {
    if (!unit.recoil) continue;
    const {from, to, start, duration} = unit.recoil;
    const offset = clamp((battle.time - start) / duration, 0, 1);
    const position = from + (to - from) * (1 - (1 - offset) ** 3);
    const direction = rules.directions[unit.team];
    unit.u = Math.min(position * direction, laneStop(battle, unit.team) * direction) * direction;
    unit.moving = false;
    if (offset === 1) unit.recoil = null;
  }
  for (const [team, direction] of rules.directions.entries()) {
    const order = battle.units.filter(unit => unit.team === team).sort((a, b) => (b.u - a.u) * direction);
    let forward = laneStop(battle, team) * direction;
    if (battle.front === null) {
      for (const unit of battle.units) {
        if (unit.team !== team && unit.hp > 0 && unit.returnTo !== null) {
          // 復帰中の相手をすり抜けず、押し戻した距離を詰める。
          forward = Math.min(forward, unit.u * direction - rules.gap * 2);
        }
      }
    }
    const room = Array(rules.lanes).fill(forward);
    const home = rules.forts[team] * direction;
    const covered = battle.front !== null && order.some(unit =>
      !unit.recoil && unit.card.ratings[2] <= 2 && forward - unit.u * direction <= 44);
    for (const unit of order) {
      if (!unit.recoil) {
        const position = unit.u * direction;
        const returning = unit.returnTo === null ? -Infinity : Math.min(forward, unit.returnTo * direction);
        const depth = covered && unit.card.ratings[2] >= 3 ? (unit.card.range - 75) * battle.tuning.cover : 0;
        const stop = Math.min(room[unit.lane], Math.max(forward - depth, position, returning));
        const speed = unit.card.speed * (battle.time < unit.slowedUntil ? battle.tuning.slow : 1);
        unit.u = Math.max(home, Math.min(stop, position + speed * dt)) * direction;
        unit.moving = Math.abs(unit.u * direction - position) > .05;
        if (unit.u * direction >= returning - .04) {
          unit.returnTo = null;
          if (unit.attack?.pausedAt != null) {
            unit.attack.start += battle.time - unit.attack.pausedAt;
            unit.attack.pausedAt = null;
          }
        }
      }
      room[unit.lane] = Math.min(room[unit.lane], unit.u * direction - rules.queueSpacing);
    }
  }
}

function findFront(battle) {
  if (battle.front !== null) return;
  let enemy = -Infinity;
  let ally = Infinity;
  for (const unit of battle.units) {
    if (unit.hp <= 0 || unit.recoil) continue;
    if (unit.team === 0) enemy = Math.max(enemy, unit.u);
    else ally = Math.min(ally, unit.u);
  }
  if (enemy < rules.homes[0] || ally > rules.homes[1] || ally - enemy > rules.gap * 2) return;
  battle.front = clamp((ally + enemy) / 2, rules.homes[0] + rules.gap, rules.homes[1] - rules.gap);
  for (const unit of battle.units) {
    const stop = laneStop(battle, unit.team);
    unit.u = unit.team === 0 ? Math.min(unit.u, stop) : Math.max(unit.u, stop);
  }
  recordEvent(battle, "会敵ラインが固定された");
}

function affinity(matchups, type, defenseTypes) {
  return defenseTypes.reduce((value, defense) => value * matchups[type][defense], 1);
}

function bestAttackType(matchups, attackTypes, defenseTypes) {
  let best = null;
  for (const type of attackTypes) {
    const factor = affinity(matchups, type, defenseTypes);
    if (!best || factor > best.factor) best = {type, factor};
  }
  return best;
}

function inRange(attacker, unit) {
  return unit.team !== attacker.team && activeUnit(unit) && Math.abs(unit.u - attacker.u) <= attacker.card.range;
}

function bestTarget(battle, attacker) {
  if (!activeUnit(attacker)) return null;
  if (battle.front === null) {
    const baseTeam = 1 - attacker.team;
    const home = rules.homes[baseTeam];
    const direction = rules.directions[attacker.team];
    const distance = (home - attacker.u) * direction;
    const atBase = Math.abs(distance) < .04;
    // 拠点前の会敵限界まで詰め、守備兵が拠点側へ押し込まれているなら攻城できる。
    const atSiegeLine = distance <= rules.gap * 2 + .04 && battle.units.some(unit =>
      unit.team === baseTeam && unit.hp > 0 && unit.returnTo !== null && (unit.u - home) * direction >= -.04);
    return atBase || atSiegeLine ? {baseTeam, type: attacker.card.type[0], factor: 1} : null;
  }
  let best = null;
  const comfort = traits[attacker.card.role].comfort ?? 0;
  for (const unit of battle.units) {
    if (!inRange(attacker, unit)) continue;
    const hit = bestAttackType(battle.data.matchups, attacker.card.type, unit.card.type);
    const strength = Math.abs(attacker.u - unit.u) < comfort ? battle.tuning.closeShot : 1;
    const score = hit.factor * strength;
    const laneDistance = Math.abs(attacker.lane - unit.lane);
    if (!best || score > best.score ||
        (score === best.score && (laneDistance < best.laneDistance ||
          (laneDistance === best.laneDistance && unit.hp < best.unit.hp)))) {
      best = {...hit, unit, laneDistance, strength, score};
    }
  }
  return best;
}

function recordStrike(battle, attacker, target, damage) {
  const {unit, type, factor, baseTeam} = target;
  const strikes = battle.teams[attacker.team].stats.strikes;
  const key = attacker.card.id + "/" + type + "/" + (unit?.card.id ?? "base");
  let entry = strikes.get(key);
  if (!entry) {
    entry = {attacker: attacker.card, defender: unit?.card ?? null, type, factor,
      hits: 0, damage: 0, defeats: 0, frontDamage: 0, frontDefeats: 0, breaks: 0};
    strikes.set(key, entry);
  }
  const carried = baseTeam === 0 ? battle.reserves?.carriedDamage ?? 0 : 0;
  const lost = Math.min(damage, unit ? unit.hp : battle.teams[baseTeam].health - carried);
  entry.hits++;
  entry.damage += lost;
  if (unit) {
    const defeated = damage >= unit.hp;
    if (defeated) entry.defeats++;
    if (holdsFront(battle, unit)) {
      entry.frontDamage += lost;
      if (defeated) {
        entry.frontDefeats++;
        if (!battle.units.some(other => other !== unit && other.team === unit.team && holdsFront(battle, other))) entry.breaks++;
      }
    }
  }
}

function hitTarget(battle, attacker, target, ratio = 1, strikeIndex = 0) {
  const {unit, baseTeam, factor, type} = target;
  const card = attacker.card;
  const strength = battle.time < battle.teams[attacker.team].assaultUntil ? 1.5 : 1;
  let damage;
  if (baseTeam !== undefined) {
    const perStrike = card.levelOnePower * strength / (4 * card.impactFrames.length);
    // 多段攻撃は各打撃までの累計を丸め、合計をLv.1の威力の4分の1（総攻撃中は1.5倍）にそろえる。
    damage = Math.round(perStrike * (strikeIndex + 1)) - Math.round(perStrike * strikeIndex);
  } else {
    damage = factor ? Math.max(1, Math.round(card.power * strength * ratio * (target.strength ?? 1) * factor / card.impactFrames.length)) : 0;
  }
  const role = traits[card.role];
  const stats = battle.teams[attacker.team].stats;
  const splash = ratio !== 1;
  recordStrike(battle, attacker, target, damage);
  if (battle.trace) {
    const victim = unit ? unit.card.name : sides[baseTeam] + "拠点";
    battle.effects.push({
      time: battle.time, factor, damage, type, role: card.role, strikeIndex, splash,
      slow: !!unit && !!damage && !!role.slow,
      u: unit ? unit.u : rules.homes[baseTeam], lane: unit ? unit.lane : 4.5,
      fromU: attacker.u, fromLane: attacker.lane, team: attacker.team,
      seed: attacker.id * 71 + (unit?.id ?? 124),
    });
    if (!splash) battle.lastHit = {attacker: card.name, victim, factor, damage, type};
  }
  if (unit) {
    if (!damage) return;
    stats.hits++;
    stats.damage += Math.min(unit.hp, damage);
    if (splash) stats.splash++;
    if (Math.abs(attacker.u - laneStop(battle, attacker.team)) > rules.queueSpacing) stats.rear++;
    unit.hp -= damage;
    if (unit.hp <= 0) {
      if (battle.trace) recordEvent(battle, sides[unit.team] + "の " + unit.card.name + " が離脱", unit.team);
      return;
    }
    if (battle.tuning.steady && traits[unit.card.role].steady && factor <= 1 && unit.attack) {
      unit.attack.pausedAt ??= battle.time;
    } else {
      unit.attack = null;
    }
    const [distance, duration] = reactions[factor];
    const force = (role.push ?? 1) * (unit.card.role === "w" ? battle.tuning.guard : 1) * (splash ? .64 : 1);
    const recoil = {
      from: unit.u, to: clamp(unit.u - rules.directions[unit.team] * distance * force, ...rules.forts),
      start: battle.time, duration: Math.max(.055, duration * force),
    };
    unit.returnTo = unit.u;
    if (!unit.recoil || recoil.duration > unit.recoil.duration) unit.recoil = recoil;
    if (role.slow) {
      unit.slowedUntil = Math.max(unit.slowedUntil, battle.time + role.slow * (splash ? .65 : 1));
      stats.slowed++;
    }
    unit.moving = false;
    return;
  }
  const base = battle.teams[baseTeam];
  const reserves = baseTeam === 0 && battle.reserves;
  if (reserves && damage > 0) {
    const health = Math.max(0, base.health - damage - reserves.carriedDamage);
    reserves.carriedDamage = 0;
    if (reserves.sent < reserves.thresholds.length && health <= reserves.thresholds[reserves.sent]) {
      // 同じ打撃時刻の攻撃をすべて精算し、次の発動位置の直前で止める。
      const floor = (reserves.thresholds[reserves.sent + 1] ?? 0) + 1;
      reserves.carriedDamage = Math.max(0, floor - health);
      reserves.pending = true;
    }
    base.health = health + reserves.carriedDamage;
  } else {
    base.health = Math.max(0, base.health - damage);
  }
  if (!base.health) {
    battle.winner = attacker.team;
    recordEvent(battle, sides[attacker.team] + "の勝利", attacker.team);
  }
}

function strikeTargets(battle, attacker, target) {
  const role = traits[attacker.card.role];
  const primary = target.unit;
  const hits = [{target, ratio: 1}];
  if (!primary || !role.spread || !battle.tuning.splash) return hits;
  const nearby = battle.units.filter(unit => unit !== primary && inRange(attacker, unit) &&
    Math.abs(unit.u - primary.u) <= 52 && Math.abs(unit.lane - primary.lane) <= role.spread);
  nearby.sort((a, b) => Math.abs(a.lane - primary.lane) - Math.abs(b.lane - primary.lane) ||
    Math.abs(a.u - primary.u) - Math.abs(b.u - primary.u));
  for (const unit of nearby.slice(0, role.extra ?? 2)) {
    const factor = affinity(battle.data.matchups, target.type, unit.card.type);
    hits.push({target: {unit, type: target.type, factor}, ratio: role.splash * battle.tuning.splash});
  }
  return hits;
}

function stopAttack(battle, actor, attack) {
  if (actor.attack !== attack) return;
  actor.attack = null;
  if (attack.next > 0) actor.readyAt = battle.time + actor.card.recovery;
}

function fight(battle) {
  const attacks = [];
  for (const actor of battle.units) {
    if (!activeUnit(actor)) continue;
    if (!actor.attack) {
      if (battle.time >= actor.readyAt && bestTarget(battle, actor)) actor.attack = {start: battle.time, next: 0};
      continue;
    }
    const attack = actor.attack;
    const elapsed = battle.time - attack.start;
    const {impactFrames, frames} = actor.card;
    while (attack.next < impactFrames.length && elapsed >= impactFrames[attack.next] / battle.data.fps) {
      const target = bestTarget(battle, actor);
      if (!target) {
        stopAttack(battle, actor, attack);
        break;
      }
      attacks.push({attacker:actor, attack, hits:strikeTargets(battle, actor, target), strikeIndex:attack.next++});
    }
    if (elapsed >= frames / battle.data.fps) stopAttack(battle, actor, attack);
  }
  // 同じ時刻に命中した攻撃は、出撃順だけで片方が取り消されないようにする。
  for (const {attacker, attack, hits, strikeIndex} of attacks) {
    if (battle.winner !== null) break;
    let targets = hits;
    if (hits[0].target.unit?.hp <= 0) {
      const target = bestTarget(battle, attacker);
      if (!target) {
        stopAttack(battle, attacker, attack);
        continue;
      }
      targets = strikeTargets(battle, attacker, target);
    }
    for (const {target, ratio} of targets) {
      if (target.unit?.hp <= 0) continue;
      hitTarget(battle, attacker, target, ratio, strikeIndex);
    }
  }
}

function stepBattle(battle, dt = rules.step) {
  if (battle.winner !== null) return;
  battle.time += dt;
  buyUnits(battle, dt);
  advanceUnits(battle, dt);
  findFront(battle);
  fight(battle);
  battle.units = battle.units.filter(unit => unit.hp > 0);
  if (battle.reserves?.pending && battle.winner === null) sendReserves(battle);
  if (battle.front !== null) {
    const holding = [false, false];
    for (const unit of battle.units) {
      if (holdsFront(battle, unit)) holding[unit.team] = true;
    }
    if (!holding[0] || !holding[1]) {
      const fallen = !holding[0] && !holding[1] ? "両陣営" : sides[holding[0] ? 1 : 0];
      battle.front = null;
      recordEvent(battle, fallen + "の前列が崩れ、会敵ラインが解除された");
    }
  }
  if (battle.trace) battle.effects = battle.effects.filter(effect => battle.time - effect.time < 1);
}

if (typeof module !== "undefined") {
  module.exports = {
    rules, balance, traits, makeCard, createBattle, deploy, enlist, advanceUnits, stepBattle, setAutoStrategy,
    pickAutoCard, laneStop, activeUnit, holdsFront, bestTarget, hitTarget, fight,
  };
}


;
"use strict";

const GameKeys = (() => {
  const controls = 'a[href], a[aria-keyshortcuts], button, input:not([type="hidden"]), select, textarea, summary, [tabindex="0"]';
  const textField = 'input:not([type]), input[type="text"], input[type="search"], textarea, [contenteditable="true"]';
  const directions = new Map([["j", 1], ["k", -1], ["a", -1], ["d", 1], ["h", -1], ["l", 1]]);
  let pendingField;

  function markClose(dialog) {
    const close = dialog.querySelector('.player-close, form[method="dialog"] button');
    if (close && !close.hasAttribute("aria-keyshortcuts")) close.setAttribute("aria-keyshortcuts", "F");
  }

  function visible(el) {
    return el && !el.closest("[hidden], [inert]") &&
      (el.matches("summary") || !el.closest("details:not([open])")) &&
      el.getClientRects().length > 0 && getComputedStyle(el).visibility === "visible";
  }

  function enabled(el) {
    return !el.matches(':disabled, a:not([href])') && !el.closest('[aria-disabled="true"]');
  }

  function clearField() {
    pendingField?.removeAttribute("data-key-field");
    pendingField = null;
  }

  function select(el) {
    if (!el) return;
    el.focus();
    if (el.matches(textField)) {
      pendingField = el;
      el.setAttribute("data-key-field", "");
    }
  }

  function adjust(el, step) {
    const old = el.value;
    if (el.matches("select")) {
      const options = Array.from(el.options);
      let index = el.selectedIndex + step;
      while (options[index]?.matches(":disabled")) index += step;
      if (options[index]) el.selectedIndex = index;
    } else if (el.matches('input[type="range"]')) {
      if (step > 0) el.stepUp(); else el.stepDown();
    } else if (el.hasAttribute("data-key-arrows")) {
      el.dispatchEvent(new KeyboardEvent("keydown", {key: step > 0 ? "ArrowRight" : "ArrowLeft", bubbles: true, cancelable: true}));
      return true;
    } else return false;
    if (el.value !== old) {
      el.dispatchEvent(new Event("input", {bubbles: true}));
      el.dispatchEvent(new Event("change", {bubbles: true}));
    }
    return true;
  }

  screenListen(document, "focusin", clearField);
  screenListen(document, "compositionstart", clearField);
  screenListen(document, "pointerdown", () => {
    clearField();
    document.documentElement.classList.remove("home-keys");
  }, true);

  screenListen(document, "keydown", event => {
    if (event.defaultPrevented || event.ctrlKey || event.altKey || event.metaKey || (event.shiftKey && event.key !== "+") ||
        event.isComposing || event.keyCode === 229) return;
    const key = event.key.toLowerCase();
    const step = directions.get(key);
    const directOnly = !step && !["s", "f", "g", ";", " ", "enter"].includes(key);
    const active = document.activeElement;
    if (key === "escape" && !document.querySelector("dialog:modal")) {
      const pageDialog = document.querySelector("main dialog[open]");
      if (pageDialog) { event.preventDefault(); pageDialog.close(); }
      return;
    }
    if (active?.matches(textField) && (active !== pendingField || directOnly)) {
      if (directOnly && (key.length === 1 || key === "backspace" || key === "delete")) clearField();
      if (key !== "enter" || active.matches("textarea, [contenteditable]")) return;
      event.preventDefault();
      if (!event.repeat) {
        document.documentElement.classList.add("home-keys");
        if (active.form?.matches(".player-form") && !active.hasAttribute("aria-invalid")) active.form.requestSubmit();
        else select(active);
      }
      return;
    }
    if (directOnly && key.length !== 1) return;
    const dialog = active?.closest("dialog[open]") ?? document.querySelector("dialog:modal");
    const pause = document.getElementById("pause");
    if (!dialog && document.body.hasAttribute("data-key-typing")) {
      if (key === " ") {
        event.preventDefault();
        if (!event.repeat && visible(pause) && enabled(pause)) {
          document.documentElement.classList.add("home-keys");
          pause.click();
          select(pause);
        }
      }
      return;
    }
    const scope = dialog ?? document;
    const shown = Array.from(scope.querySelectorAll(controls)).filter(el => !el.hasAttribute("data-letter") && visible(el));
    const shortcutKey = key === "+" ? "plus" : key;
    const shortcut = key.length === 1 && key !== " " && shown.find(el => el.getAttribute("aria-keyshortcuts")?.toLowerCase() === shortcutKey);
    if (directOnly && !shortcut) return;
    const items = shown.filter(enabled);
    if (!items.length) return;
    const first = items.find(el => el.closest("[data-key-start]")) ?? items[0];
    const index = items.indexOf(active);
    const target = index < 0 ? first : active;
    document.documentElement.classList.add("home-keys");
    event.preventDefault();
    if (step && key !== "j" && key !== "k" && adjust(target, step)) {
      if (index < 0) select(target);
      return;
    }
    if (shortcut) {
      if (enabled(shortcut) && (!event.repeat || shortcut.hasAttribute("data-stage-step"))) {
        shortcut.focus({preventScroll: true});
        shortcut.click();
      }
      return;
    }
    if (step) {
      select(index < 0 ? first : items[(index + step + items.length) % items.length]);
      return;
    }
    if (event.repeat) return;
    if (key === "f") {
      if (dialog) {
        if (dialog.dispatchEvent(new Event("cancel", {cancelable: true}))) dialog.close();
      } else if (pause?.getAttribute("aria-pressed") === "true" && visible(pause) && enabled(pause)) {
        pause.click();
      } else {
        const back = items.find(el => el.hasAttribute("data-key-back"));
        back?.click();
      }
    } else if (key !== " " && key !== "enter") {
      return;
    } else if (target.matches(textField)) {
      target.focus();
      clearField();
    } else if (target.hasAttribute("data-key-submit")) {
      const action = document.getElementById(target.dataset.keySubmit);
      if (visible(action) && enabled(action)) action.click();
    } else if (target.matches("select, input[type=range]") || target.hasAttribute("data-key-arrows")) {
      select(items[(items.indexOf(target) + 1) % items.length]);
    } else {
      target.click();
    }
  }, true);

  for (const dialog of document.querySelectorAll("dialog")) markClose(dialog);
  return {addGuide: markClose};
})();

;
"use strict";

const GamePlayers = (() => {
  const prefix = "typing-war.player.v1.";
  const tabKey = "typing-war.tab.v1";
  const paceBandStarts = [0, 40, 60, 70, 90, 110, 120, 140, 160, 170, 190, 210, 230, 240, 260, 280, 300, 330, 350, 380, 400];
  const paceBandAt200 = paceBandStarts.indexOf(190);
  const home = new URL("../index.html", typeof screenLife === "undefined" ? document.currentScript.src : screenLife.gameBase);
  const address = new URL(location.href);
  const isFile = address.protocol === "file:";
  let active = null;
  let picker;
  let finishPick;

  function decode(raw) {
    try { return JSON.parse(raw); } catch { return null; }
  }
  function tab() {
    // ファイルごとに保存領域が異なるブラウザーでも、同じタブなら画面間で引き継げる。
    if (window.name.startsWith(tabKey + ":")) return decode(window.name.slice(tabKey.length + 1)) || {};
    try { return decode(sessionStorage.getItem(tabKey)) || {}; } catch { return {}; }
  }
  function keepTab(data) {
    const raw = JSON.stringify(data);
    try {
      sessionStorage.setItem(tabKey, raw);
      if (!isFile && !window.name.startsWith(tabKey + ":")) return;
    } catch { /* タブ名で選択を引き継ぐ。 */ }
    window.name = tabKey + ":" + raw;
  }
  function validId(id) {
    return typeof id === "string" && /^(?:legacy|[0-9a-f]{32})$/.test(id);
  }
  function validProgress(value) {
    return value && Number.isSafeInteger(value.revision) && value.revision >= 0 &&
      Array.isArray(value.members) && Array.isArray(value.cleared);
  }
  function validRecord(value) {
    return value && typeof value.name === "string" && value.name.trim() &&
      (value.progress == null || validProgress(value.progress));
  }
  function newer(first, second) {
    if (!validRecord(first)) return validRecord(second) ? second : null;
    if (!validRecord(second)) return first;
    return (second.progress?.revision ?? -1) > (first.progress?.revision ?? -1) ? second : first;
  }
  function get(id) {
    if (!validId(id)) return null;
    let stored;
    try { stored = decode(localStorage.getItem(prefix + id)); } catch { /* タブ内の記録を使う。 */ }
    return newer(stored, tab().copies?.[id]);
  }
  function put(id, record) {
    let durable = false;
    try { localStorage.setItem(prefix + id, JSON.stringify(record)); durable = true; } catch { /* タブ内に保存する。 */ }
    const data = tab();
    if (isFile || !durable || data.copies?.[id]) {
      data.copies = {...data.copies, [id]: record};
      keepTab(data);
    }
  }
  function entries() {
    const ids = new Set(Object.keys(tab().copies || {}));
    try {
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key?.startsWith(prefix)) ids.add(key.slice(prefix.length));
      }
    } catch { /* タブが保持するユーザーを一覧にする。 */ }
    return [...ids].map(id => ({id, record: get(id)})).filter(entry => entry.record)
      .sort((a, b) => a.record.name.localeCompare(b.record.name, "ja"));
  }
  function importProgress(id, name, progress) {
    if (!validId(id) || !validProgress(progress)) return;
    const old = get(id);
    if (!old || (old.progress?.revision ?? -1) < progress.revision) {
      put(id, {name: old?.name || name.slice(0, 48), progress});
    }
  }
  function importSaves() {
    let legacy;
    try { legacy = decode(localStorage.getItem("typing-war.japan-preview.v1")); } catch { /* リンク内の記録も確認する。 */ }
    importProgress("legacy", "これまでの記録", legacy);
    const owner = address.searchParams.get("player");
    const carried = decode(address.searchParams.get("play"));
    if (owner === null) importProgress("legacy", "これまでの記録", carried);
    else importProgress(owner, address.searchParams.get("playerName") || "プレイヤー", carried);
  }
  function tag(params, id, record) {
    params.set("player", id);
    if ((isFile || tab().copies?.[id]) && record.progress) {
      params.set("playerName", record.name);
      params.set("play", JSON.stringify(record.progress));
    } else {
      params.delete("playerName");
      params.delete("play");
    }
  }
  function mark(target, refresh = false) {
    const data = tab();
    data.next = {path: target.pathname, id: target.searchParams.get("player"), refresh};
    keepTab(data);
  }
  function go(href, {replace = true} = {}) {
    if (typeof screenLife !== "undefined" && screenLife.signal.aborted) return;
    const target = new URL(href, location.href);
    mark(target);
    if (typeof screenLife !== "undefined") return screenLife.go(target, replace);
    if (replace) location.replace(target.href);
    else location.assign(target.href);
  }
  function refresh() {
    if (active && tab().active === active) mark(new URL(location.href), true);
    if (typeof screenLife !== "undefined") return screenLife.go(new URL(location.href), true);
    location.reload();
  }
  function toHome(id, record) {
    const target = new URL(home);
    tag(target.searchParams, id, record);
    go(target);
  }
  function select(id) {
    const record = get(id);
    if (!record) return;
    const data = tab();
    data.active = id;
    delete data.next;
    keepTab(data);
    finishPick(id, record);
  }
  function previewFront(progress) {
    const scene = campaignFront(progress).nextBase;
    const image = new URL("game/media/" + scene.image, home);
    picker.style.setProperty("--player-scenery", 'url("' + image.href + '")');
  }
  function buildPicker() {
    const dialog = document.createElement("dialog");
    dialog.id = "player-picker";
    dialog.dataset.bgm = "player";
    dialog.setAttribute("aria-labelledby", "player-picker-title");
    dialog.innerHTML = `<div class="player-banner">
      <span class="player-wordmark">打鍵戦線</span><h2 id="player-picker-title" tabindex="-1">ユーザー選択</h2>
      <button type="button" class="player-close" aria-label="閉じる" hidden>×</button></div>
      <div class="player-body"><p class="player-warning" hidden>別のユーザーを選ぶと、この戦闘を終了して作戦本部に戻ります。</p>
      <section class="player-roster" aria-label="登録済みのユーザー"><div class="player-list"></div></section>
      <form class="player-form" novalidate><h3>新しいユーザー</h3>
      <label for="player-name">ユーザー名</label><div class="player-fields"><input id="player-name" type="text" maxlength="24" autocomplete="off" required aria-describedby="player-feedback">
      <button type="submit" aria-keyshortcuts="G">作成して始める</button></div>
      <p id="player-feedback" role="status"></p></form></div>`;
    if (typeof GameKeys !== "undefined") GameKeys.addGuide(dialog);
    document.body.append(dialog);
    const input = dialog.querySelector("input");
    const feedback = dialog.querySelector("#player-feedback");
    dialog.querySelector(".player-close").onclick = () => dialog.close();
    dialog.addEventListener("cancel", event => { if (!active) event.preventDefault(); });
    const submit = dialog.querySelector('button[type="submit"]');
    input.addEventListener("focus", () => {
      previewFront(null);
      submit.setAttribute("aria-keyshortcuts", "Enter");
    });
    input.addEventListener("blur", () => submit.setAttribute("aria-keyshortcuts", "G"));
    input.addEventListener("input", () => { input.removeAttribute("aria-invalid"); feedback.textContent = ""; });
    dialog.querySelector("form").addEventListener("submit", event => {
      event.preventDefault();
      const name = input.value.trim();
      if (!name && document.activeElement !== input) {
        input.focus();
        return;
      }
      const fold = value => value.normalize("NFKC").toLocaleLowerCase("ja");
      let error = "";
      if (!name) error = "ユーザー名を入力してください。";
      else if (entries().some(({record}) => fold(record.name) === fold(name))) error = "この名前は登録済みです。一覧から選ぶか、別の名前を入力してください。";
      if (error) {
        input.setAttribute("aria-invalid", "true");
        feedback.textContent = error;
        input.focus();
        return;
      }
      const id = Array.from(crypto.getRandomValues(new Uint8Array(16)), byte => byte.toString(16).padStart(2, "0")).join("");
      put(id, {name, progress: null});
      select(id);
    });
    return dialog;
  }
  function stylePaceBackground(button, savedPace) {
    const tpm = readTypingPace(savedPace)?.tpm;
    if (tpm === undefined) return;
    const nextBand = paceBandStarts.findIndex(start => tpm < start);
    const band = (nextBand === -1 ? paceBandStarts.length : nextBand) - 1;
    const left = 14;
    const right = 86;
    const positionAt200 = 100 * 2 / 3;
    const position = band <= paceBandAt200
      ? left + (positionAt200 - left) * band / paceBandAt200
      : positionAt200 + (right - positionAt200) * (band - paceBandAt200) / (paceBandStarts.length - 1 - paceBandAt200);
    const progress = (position - left) / (right - left);
    const hue = 221 + (34 - 221) * progress;
    button.style.setProperty("--player-pace-tint", `hsl(${hue} 49% 57% / 0.34)`);
    button.style.setProperty("--player-pace-position", `${position}%`);
  }
  function listPlayers() {
    const roster = picker.querySelector(".player-roster");
    const list = picker.querySelector(".player-list");
    const previous = active || tab().active;
    const rows = entries().sort((a, b) => Number(b.id === previous) - Number(a.id === previous));
    roster.hidden = !rows.length;
    const focused = document.activeElement?.dataset.player;
    const shortcuts = ["A", "S", "D", "H", "L", ";"];
    list.replaceChildren(...rows.map(({id, record}, index) => {
      const button = document.createElement("button");
      button.type = "button";
      button.dataset.player = id;
      stylePaceBackground(button, record.progress?.typingPace);
      if (shortcuts[index]) button.setAttribute("aria-keyshortcuts", shortcuts[index]);
      const title = document.createElement("strong");
      title.textContent = record.name;
      const detail = document.createElement("small");
      const country = activeCountry(record.progress);
      const bases = campaignLevels[country].name + " " + (savedFront(record.progress, country)?.cleared?.length ?? 0) + "/" + campaignLevels[country].count;
      detail.textContent = bases + "　" + (record.progress?.experience ?? 0).toLocaleString("ja-JP") + " XP";
      if (id === active) detail.textContent += "　選択中";
      const arrow = document.createElement("span");
      arrow.setAttribute("aria-hidden", "true");
      arrow.textContent = "→";
      button.append(title, detail, arrow);
      button.addEventListener("focus", () => previewFront(record.progress));
      button.onclick = () => select(id);
      return button;
    }));
    if (validId(focused)) list.querySelector('[data-player="' + focused + '"]')?.focus();
  }
  function showPicker(done) {
    if (!picker) picker = buildPicker();
    finishPick = done;
    picker.querySelector(".player-close").hidden = !active;
    picker.querySelector(".player-warning").hidden = !document.querySelector('body.live-front');
    picker.querySelector("form").reset();
    picker.querySelector("input").removeAttribute("aria-invalid");
    picker.querySelector("#player-feedback").textContent = "";
    listPlayers();
    if (!picker.querySelector("[data-player]")) previewFront(null);
    picker.showModal();
    const first = picker.querySelector("[data-player]");
    (first || (matchMedia("(pointer: coarse)").matches ? picker.querySelector("h2") : picker.querySelector("input"))).focus();
  }
  function switchPlayer() {
    showPicker((id, record) => {
      picker.close();
      if (id !== active) toHome(id, record);
    });
  }
  function boot(screen, mount = () => screen.replaceWith(document.importNode(screen.content, true))) {
    const mode = screen.dataset.players;
    const former = screen.dataset.formerGame;
    if (former && (mode === "redirect" || ["stage","player","play","country"].some(key => address.searchParams.has(key)))) {
      importSaves();
      if (isFile) for (const {id, record} of entries()) put(id, record);
      const target = new URL(former, address);
      target.search = address.search;
      target.hash = address.hash;
      const owner = address.searchParams.get("player");
      const record = get(owner);
      if (record) tag(target.searchParams, owner, record);
      go(target.href);
      return;
    }
    if (mode === "demo") {
      mount();
      return;
    }
    importSaves();
    const owner = address.searchParams.get("player");
    const data = tab();
    const music = typeof SceneMusic === "undefined" ? null : SceneMusic;
    music?.enable(get(data.active)?.progress?.volume ?? .6);
    const nav = typeof screenLife !== "undefined" && screenLife.navigation || performance.getEntriesByType("navigation")[0]?.type;
    const next = data.next;
    delete data.next;
    keepTab(data);
    const handoff = next?.id === owner && next.path === address.pathname && (nav !== "reload" || next.refresh);
    function play(id, record) {
      active = id;
      if (mode !== "home" && !frontUnlocked(record.progress, campaignCountry())) {
        toHome(id, record);
        return;
      }
      if (mode === "battle" && !Number(address.searchParams.get("stage"))) {
        const front = campaignFront(record.progress);
        address.searchParams.set("stage", front.nextBase.id);
        address.searchParams.set("country", front.country);
      }
      tag(address.searchParams, id, record);
      try { history.replaceState(history.state, "", address); } catch { /* 次の画面へのリンクに選択を含める。 */ }
      music?.setVolume(record.progress?.volume ?? .6);
      mount();
      for (const button of document.querySelectorAll("[data-player-switch]")) {
        button.hidden = false;
        const name = button.querySelector("[data-player-name]");
        if (name) name.textContent = record.name;
        button.setAttribute("aria-label", "ユーザー切替　" + record.name);
        button.onclick = switchPlayer;
      }
    }
    const known = get(owner);
    if (known && data.active === owner && (handoff || nav === "back_forward")) play(owner, known);
    else showPicker((id, record) => {
      picker.close();
      if (owner && owner !== id && mode !== "home") toHome(id, record);
      else play(id, record);
    });
  }
  // 勝利演出から開いた模擬戦の記録はリンク内だけで引き継ぐ。
  if (address.searchParams.get("player") === "victory-demo") {
    let record = {name: "模擬戦", progress: decode(address.searchParams.get("play"))};
    if (validProgress(record.progress)) return {
      active: "victory-demo",
      get: () => record,
      put: (_, next) => { record = next; },
      tag(params, id, next) {
        params.set("player", id);
        params.set("play", JSON.stringify(next.progress));
      },
      go, refresh,
      boot(screen, mount = () => screen.replaceWith(document.importNode(screen.content, true))) {
        if (typeof SceneMusic !== "undefined") SceneMusic.enable(record.progress.volume ?? .6);
        mount();
      },
    };
  }
  screenListen(document, "click", event => {
    const link = event.target.closest?.("a[href]");
    if (!active || !link || event.defaultPrevented || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey ||
        link.target && link.target !== "_self") return;
    const target = new URL(link.href);
    if (target.searchParams.get("player") === active &&
        (target.pathname !== location.pathname || target.search !== location.search)) mark(target);
  });
  screenListen(window, "pageshow", event => {
    if (event.persisted) refresh();
  });
  screenListen(window, "storage", event => {
    if (picker?.open && (!event.key || event.key.startsWith(prefix))) listPlayers();
  });
  return {boot, go, refresh, get, put, tag, get active() { return active; }};
})();

if (typeof screenLife === "undefined") GamePlayers.boot(document.getElementById("campaign-screen"));

yield GamePlayers;

const battleFields = regionalBattleFields;
"use strict";

const roleCounters = {
  m: [["a", "h"], "は次々にやってくるよ。"],
  w: [["l", "h"], "は前に立って道をふさぐよ。"],
  r: [["w", "c"], "は足が速いよ。"],
  s: [["w", "l"], "は近くから何度もたたくよ。"],
  l: [["r", "m"], "は遠くからねらってくるよ。近づくと敵のこうげきは弱くなるよ。"],
  a: [["l", "b"], "は近くの仲間をまとめてたたくよ。"],
  b: [["c", "l"], "は近くで強い一撃を出すよ。"],
  h: [["r", "s"], "は大きな一撃を出すまでに時間がかかるよ。"],
  c: [["l", "u"], "は仲間の足をおそくするよ。"],
  u: [["w", "l"], "は少しはなれてたたくよ。"],
};

function pressureOrder(a, b) {
  return b.breaks - a.breaks || b.baseDamage - a.baseDamage || b.frontDefeats - a.frontDefeats || b.frontDamage - a.frontDamage;
}

function reviewBattle(fight) {
  const pairs = new Map();
  let contact = false;
  const enemyRecords = new Map(fight.teams[0].cards.map(card => [card.id, {
    card, breaks: 0, frontDefeats: 0, baseDamage: 0, frontDamage: 0, unitDamage: 0,
  }]));
  const totals = fight.teams.map((army, team) => {
    let defeats = 0;
    for (const strike of army.stats.strikes.values()) {
      defeats += strike.defeats;
      if (team === 0) {
        const enemy = enemyRecords.get(strike.attacker.id);
        enemy.breaks += strike.breaks;
        enemy.frontDefeats += strike.frontDefeats;
        enemy.frontDamage += strike.frontDamage;
        if (strike.defender) enemy.unitDamage += strike.damage;
        else enemy.baseDamage += strike.damage;
      }
      if (!strike.defender) continue;
      contact = true;
      if (strike.factor === 1) continue;
      const defense = [...strike.defender.type].sort();
      const key = [team, strike.type, ...defense].join("/");
      let pair = pairs.get(key);
      if (!pair) {
        pair = {team, type: strike.type, defense: strike.defender.type, factor: strike.factor,
          hits: 0, damage: 0, defeats: 0, breaks: 0, exampleHits: 0, enemy: null};
        pairs.set(key, pair);
      }
      pair.hits += strike.hits;
      pair.damage += strike.damage;
      pair.defeats += strike.defeats;
      pair.breaks += strike.breaks;
      if (strike.hits > pair.exampleHits) {
        pair.exampleHits = strike.hits;
        pair.enemy = team === 1 ? strike.defender : strike.attacker;
      }
    }
    const deployed = [...army.purchases.values()].reduce((sum, count) => sum + count, 0);
    return {deployed, defeats, damage: army.stats.damage};
  });
  const enemies = [...enemyRecords.values()].sort((a,b) => pressureOrder(a,b) || b.unitDamage - a.unitDamage);
  const roles = new Map();
  for (const enemy of enemies) {
    if (!enemy.baseDamage && !enemy.frontDamage) continue;
    const {role, roleName} = enemy.card;
    if (!roles.has(role)) roles.set(role, {role, roleName, breaks: 0, frontDefeats: 0, baseDamage: 0, frontDamage: 0});
    const entry = roles.get(role);
    entry.breaks += enemy.breaks;
    entry.frontDefeats += enemy.frontDefeats;
    entry.baseDamage += enemy.baseDamage;
    entry.frontDamage += enemy.frontDamage;
  }
  const sorted = [...pairs.values()].sort((a,b) => b.breaks - a.breaks || b.defeats - a.defeats || b.hits - a.hits || b.damage - a.damage);
  const favorable = pair => pair.team === 1 ? pair.factor > 1 : pair.factor < 1;
  return {totals, contact, enemies, roles: [...roles.values()].sort(pressureOrder),
    favorable: sorted.filter(favorable), adverse: sorted.filter(pair => !favorable(pair))};
}

function pressureText(entry) {
  const facts = [];
  if (entry.breaks) facts.push("前列突破 " + entry.breaks + "回");
  if (entry.frontDefeats) facts.push("前列を" + entry.frontDefeats + "体撃破");
  if (entry.frontDamage) facts.push("前列に" + entry.frontDamage.toLocaleString("ja-JP") + "ダメージ");
  if (entry.baseDamage) facts.push("拠点に" + entry.baseDamage.toLocaleString("ja-JP") + "ダメージ");
  return facts.join(" ／ ");
}

function resultRow(title, detail) {
  const row = make("li");
  row.append(make("strong", title), make("small", detail));
  return row;
}

function showReviewList(id, rows, empty) {
  const list = get(id);
  list.replaceChildren(...(rows.length ? rows : [make("li", empty, "review-empty")]));
}

function typeNames(types) {
  return types.map(type => art.names[type][0]).join("・");
}

function matchupName(pair) {
  const from = sides[pair.team] + "の" + art.names[pair.type][0];
  const to = sides[1 - pair.team] + "の" + typeNames(pair.defense);
  return from + " → " + to;
}

function matchupRow(pair) {
  const defeats = pair.defeats ? " ／ " + (pair.team === 1 ? "敵" : "味方") + pair.defeats + "体撃破" : "";
  return resultRow(matchupName(pair), "×" + pair.factor + "　" + pair.hits + "打 ／ " + pair.damage.toLocaleString("ja-JP") + "ダメージ" + defeats);
}

function renderBattleReview(report) {
  const [enemy, ally] = report.totals;
  for (const key of ["deployed", "defeats", "damage"]) {
    get("result-" + key).textContent = ally[key].toLocaleString("ja-JP") + " / " + enemy[key].toLocaleString("ja-JP");
  }
  const empty = !report.contact ? "キャラ同士の交戦なし" : !report.favorable.length && !report.adverse.length
    ? "今回の交戦はすべて等倍" : "該当する打撃なし";
  showReviewList("review-favorable", report.favorable.map(matchupRow), empty);
  showReviewList("review-adverse", report.adverse.map(matchupRow), empty);
  showReviewList("review-pressure", report.roles.map(role => resultRow(role.roleName, pressureText(role))), "前列・拠点への有効打なし");
}

function bestStrategyPick(choices, counters, partnerRole) {
  const strongAndSafe = pick => pick.attack.factor > 1 && pick.incoming <= 1;
  const roleFit = ({card}) => counters.includes(card.role) ? 1 + Number(card.role !== partnerRole) : 0;
  return choices.sort((a, b) => Number(strongAndSafe(b)) - Number(strongAndSafe(a)) ||
    b.attack.factor - a.attack.factor || Number(a.incoming > 1) - Number(b.incoming > 1) ||
    roleFit(b) - roleFit(a) || a.incoming - b.incoming || b.card.level - a.card.level || a.card.id - b.card.id)[0];
}

function describeStrategyPick({card, attack}, partner) {
  const intro = strategyRoleText(card.role) + "だよ。";
  if (partner && attack.factor >= 1) {
    if (card.ratings[2] <= 2 && partner.ratings[2] > 2) return intro + partner.name + "が後ろからねらいやすくなるよ。";
    if (card.ratings[2] > 2 && partner.ratings[2] <= 2) return intro + partner.name + "の後ろから敵をねらえるよ。";
  }
  const effect = attack.factor > 1 ? attack.factor + "倍きくよ。" : attack.factor === 1 ? "いつもどおりきくよ。" :
    attack.factor === 0 ? "この敵にはきかないよ。" : "この敵にはききにくいよ。";
  return intro + art.names[attack.type][0] + "のこうげきは" + effect;
}

function battleStrategy(report) {
  const pressure = report.roles[0];
  const threat = report.enemies.find(enemy => enemy.card.role === pressure?.role)?.card;
  const adverse = report.adverse.find(pair => pair.team === 0 && pair.defeats) ?? report.adverse[0];
  const target = adverse?.enemy ?? threat ?? report.enemies.find(enemy => enemy.unitDamage ||
    battle.teams[0].purchases.get(enemy.card.id) > 0)?.card ?? battle.teams[0].cards[0];
  if (!target) return {types: [], roles: [], picks: [], action: "「再挑戦」で、もう一度いどんでみよう。"};

  const [counters, tactic] = roleCounters[target.role];
  const roster = session && !drill ? session.state : null;
  const team = battle.teams[1].cards;
  const slots = roster ? roster.slots : team.map(card => card.id);
  const cap = allyLevelCap(roster);
  const pool = roster ? art.cards.filter(card => roster.members.includes(card.id))
    .map(card => makeCard(card, allyLevel(roster.levels[card.id], cap), balance, roster.levelGrowth)) : team;
  const choices = pool.map(card => ({card, attack: bestAttackType(art.matchups, card.type, target.type),
    incoming: bestAttackType(art.matchups, target.type, card.type).factor}));
  const first = bestStrategyPick(choices, counters);
  const inTeam = first && slots.includes(first.card.id);
  const second = roster && inTeam ? bestStrategyPick(choices.filter(({card}) => !slots.includes(card.id)), counters, first.card.role) : null;
  const addition = inTeam ? second : first;
  const attack = first?.attack.factor > 1 ? first.attack : bestAttackType(art.matchups, Object.keys(art.names), target.type);
  const type = art.names[attack.type][0];
  const enemy = "敵の「" + target.name + "」";
  const types = [attack.factor > 1 ? type + "タイプが有利！" : "おすすめは" + type + "タイプ",
    enemy + "は、" + typeNames(target.type) + "タイプ。" + type + "のこうげきなら、" +
    (attack.factor > 1 ? "ダメージが" + attack.factor + "倍になるよ。" : "いつもどおりきくよ。")];
  const roles = ["おすすめの役割", enemy + tactic + counters.map(strategyRoleText).join("や") + "が役に立つよ。"];
  const picks = [];
  if (first) {
    const name = "「" + first.card.name + "」";
    const group = drill ? "今日のチーム" : roster ? "手持ち" : "このチーム";
    const title = roster && inTeam ? "おすすめの" + name + "は、もうチームにいるよ！" : group + "のおすすめは" + name + "！";
    picks.push([title, describeStrategyPick(first)]);
  }
  if (second) picks.push(["もう1体入れるなら「" + second.card.name + "」！", describeStrategyPick(second, first.card)]);

  let action = addition ? "「編成を見直す」で、" + addition.card.name + "をチームに入れよう！" : "このチームで「再挑戦」しよう！";
  if (roster && inTeam && !second) action = "手持ちの仲間はみんなチームにいるよ。" + action;
  if (stage && !report.totals[1].deployed) action += " 文字を正しく打つと、仲間を出すコストがたまるよ。";
  const advice = {types, roles, picks, action};
  if (addition) {
    const empty = slots.indexOf(null);
    const slot = empty >= 0 ? empty : slots.findIndex(id => id !== first.card.id);
    advice.formation = {unit: addition.card.id, slot: slot + 1};
  }
  return advice;
}

function renderResultSquad() {
  const squad = get("result-squad");
  squad.replaceChildren(...battle.teams[1].cards.map((card, index) => {
    const member = make("li");
    member.style.setProperty("--i", index);
    const sprite = make("span", undefined, "squad-sprite");
    const canvas = make("canvas");
    canvas.setAttribute("role", "img");
    canvas.setAttribute("aria-label", card.name);
    drawPortrait(canvas, card.frontPortrait);
    sprite.append(canvas);
    member.append(sprite);
    return member;
  }));
}

"use strict";

const art = battleArt;
const get = id => document.getElementById(id);
const field = get("field");
const worldContext = field.getContext("2d");
const backdrop = document.createElement("canvas");
const atlases = new Map();
const compact = matchMedia("(max-width: 640px)");
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
const yaw = art.camera.heading * Math.PI / 180;
const cameraSin = Math.sin(yaw);
const cameraCos = Math.cos(yaw);
const laneAngle = Math.atan2(cameraCos * art.camera.pitch, -cameraSin);
const nearEdge = [[58, 204], [953, 204]];
const groundRim = [[37, -185], [59, -206], [948, -206], [974, -182],
  [974, 183], nearEdge[1], nearEdge[0], [35, 185]];
const groundDepth = 31;
const flags = ["#ffad8b", "#b6b2ff"];
const impactStyles = {
  .25: {name: "かなりいまひとつ", tone: "#c7b2df", radius: 9, rank: 1},
  .5: {name: "いまひとつ", tone: "#b6e3fa", radius: 14, rank: 2},
  1: {name: "等倍", tone: "#fff2cb", radius: 20, rank: 3},
  2: {name: "ばつぐん", tone: "#ffb576", radius: 30, rank: 4},
  4: {name: "ちょうばつぐん", tone: "#fff6a8", radius: 44, rank: 5},
  0: {name: "無効", tone: "#c6cadf", radius: 14, rank: 0},
};
const step = rules.step;
const initialSeed = 0x503df971;
const cardsById = new Map(art.cards.map(card => [card.id, card]));
const plans = new Map(art.presets.map(preset => [preset.id, preset]));
const session = openCampaign(art.opening[1]);
const imported = session ? null : readFormation();
const battleParams = new URLSearchParams(location.search);
const missionRequested = Boolean(session && battleParams.has("mission"));
const missionUnit = Number(battleParams.get("mission"));
const drill = session && !missionRequested && battleParams.get("exercise") === "daily"
  ? FieldOrders.daily(FieldOrders.dayKey()) : null;
const frontStages = session ? art.stages.filter(entry => entry.country === session.country) : [];
const campaignStage = session && stageAvailable(frontStages, session.stageId, session.front.cleared)
  ? frontStages.find(entry => entry.id === session.stageId) : null;
function sortieMission() {
  const mission = hometownMission(session.state, missionUnit);
  return mission && campaignStage?.recruit === mission.unit && mission.origin.country === session.country &&
    mission.origin.id === session.stageId && !battleParams.has("exercise") &&
    session.state.levels[mission.unit] === mission.level && session.state.slots.includes(mission.unit) ? mission : null;
}
const mission = missionRequested ? sortieMission() : null;
const missionScenery = mission && new Image();
if (missionScenery) missionScenery.src = "media/" + mission.origin.image;
function missionTrainingLink(open = false) {
  const origin = commandData.stages.find(stage => stage.recruit === missionUnit);
  return session.href("formation.html", origin?.id ?? session.stageId,
    {unit: missionUnit, country: origin?.country ?? session.country, ...(open ? {training: 1} : {})});
}
const stage = drill ? {name: drill.name, number: 12, region: "日替わり演習", boss: false,
  enemies: plans.get(drill.enemy).ids.map(id => ({id, level: 1}))} : missionRequested
  ? mission && {...campaignStage, averageEnemyLevel: mission.level, enemies: campaignStage.enemies.map(({id}) => ({id, level: mission.level}))}
  : campaignStage;
const fieldPreview = Boolean(get("demo-navigation"));
const regionEntry = battleFields.find(stage, !session && fieldPreview && battleParams.get("field"));
let regionalField = null;
let backdropFrame = -2;
let fieldName = regionEntry?.name ?? stage?.name ?? "草丘の関所";
const reserveCount = bossWaveCount(stage);
const validTeam = session?.state.slots.some(id => cardsById.has(id));
if (missionRequested && !mission) GamePlayers.go(missionTrainingLink(true));
else if (session && (!stage || (!drill && !validTeam))) GamePlayers.go(session.href(session.mapFile));
const guide = get("battle-guide");
const outcome = get("outcome");
const reveal = get("recruit-reveal");
const strategy = get("strategy-dialog");
const details = get("battle-details");
const summonKeys = ["A", "S", "D", "F", "G"];
const autoStrategyKeys = ["J", "K", "L"];
const autoStrategySelector = get("auto-strategy");
const autoStrategyButtons = Array.from(autoStrategySelector.querySelectorAll("[data-auto-strategy]"));
const autoStrategySteps = autoStrategySelector.querySelectorAll("[data-strategy-step]");
if (stage) get("supply").before(autoStrategySelector);
const radio = fieldRadio(session?.state.volume ?? .6, BattleAttacks);
CommandShell.bind(session, {radio, onSettingsChange: () => {
  if (session) { get("battle-volume").value = Math.round(session.state.volume * 100); campaignLinks(); }
}});
let scene;
let battle;
let allySlots = [];
let paused = false;
let loading = false;
let restartId = 0;
let resultShown = false;
let pendingResult = null;
let collapse = null;
let resultKeysUnlockAt = 0;
let countdownRemaining = 0;
let promptDeck;
let score;
let battleHistoryEntry;
let exerciseMultiplier = 0;
let battleSeed;
let messageUntil = 0;
let activeSeconds = 0;
let orderPulse;
let lastBreachAt = -Infinity;
let lastBaseHp = [rules.baseHealth, rules.baseHealth];
let timeout = false;
let touchVisible = session?.state.touchKeys ?? matchMedia("(pointer: coarse)").matches;
let lastTouchHint;
let typingEngine = null;
let sample = null;
let frameRequest = 0;
let priorTime = 0;
let sinceHud = 0;
let accumulator = 0;
let eventHead = null;
let lastInHud = null;

function make(tag, text, css) {
  const element = document.createElement(tag);
  if (text !== undefined) element.textContent = text;
  if (css) element.className = css;
  return element;
}

function readFormation() {
  const raw = new URLSearchParams(location.hash.slice(1)).get("formation");
  if (!raw) return null;
  try {
    const {ids, levels} = JSON.parse(raw);
    if (!Array.isArray(ids) || !ids.length || ids.length > 5 || new Set(ids).size !== ids.length ||
        ids.some(id => !cardsById.has(id))) return null;
    const cap = allyLevelCap();
    const validLevels = Object.fromEntries(ids.map(id => [id, allyLevel(levels?.[id], cap)]));
    return {id: "formation", label: "編成画面の部隊", ids, levels: validLevels};
  } catch {
    return null;
  }
}

async function loadAtlas(id) {
  if (!atlases.has(id)) {
    const image = new Image();
    image.src = art.atlases[id];
    atlases.set(id, image);
  }
  const sheet = atlases.get(id);
  try {
    await sheet.decode();
  } catch (error) {
    if (atlases.get(id) === sheet) atlases.delete(id);
    throw error;
  }
}

function drawPortrait(canvas, frame) {
  const [x, y, w, h, , , atlasId] = frame;
  canvas.width = w;
  canvas.height = h;
  canvas.getContext("2d").drawImage(atlases.get(atlasId), x, y, w, h, 0, 0, w, h);
}

function across(lane) {
  return (lane - (rules.lanes - 1) / 2) * rules.laneSpacing;
}

function project(u, v, z = 0) {
  // スプライトの正面（ローカルの +y）をレーンに、左側（-x）を横方向に合わせる。
  const forward = u - 500;
  const x = -forward * cameraSin - v * cameraCos;
  const y = forward * cameraCos - v * cameraSin;
  return [scene.width / 2 + x * scene.scale, scene.middle + y * scene.scale * art.camera.pitch - z];
}

function polygon(ctx, points) {
  ctx.beginPath();
  for (const [x, y] of points) ctx.lineTo(x, y);
  ctx.closePath();
}

function worldShape(ctx, points, color, z = 0) {
  polygon(ctx, points.map(([u, v]) => project(u, v, z)));
  ctx.fillStyle = color;
  ctx.fill();
}

function strip(ctx, left, right, near, far, color, z = 0) {
  worldShape(ctx, [[left, near], [right, near], [right, far], [left, far]], color, z);
}

function pathLine(ctx, from, to, color, width) {
  ctx.beginPath();
  ctx.moveTo(...from);
  ctx.lineTo(...to);
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.stroke();
}

function drawBanners(ctx) {
  // The banners mark each approach outside the ten playable lanes.
  for (const [team, u] of [[0, 155], [1, 845]]) {
    for (const v of [-193, 193]) {
      const [x, y] = project(u, v);
      strip(ctx, u - 9, u + 9, v - 7, v + 7, "#65594e", 1);
      strip(ctx, u - 7, u + 7, v - 5, v + 5, "#d4c4a0", 4);
      const pole = Math.round(x);
      ctx.fillStyle = "#584643";
      ctx.fillRect(pole - 1, Math.round(y - 30), 3, 27);
      ctx.fillStyle = flags[team];
      polygon(ctx, [[pole + 2, y - 29], [pole + 17, y - 26], [pole + 12, y - 22], [pole + 15, y - 18], [pole + 2, y - 20]]);
      ctx.fill();
      ctx.fillStyle = "#fff1ce";
      ctx.fillRect(pole + 4, Math.round(y - 26), 3, 4);
    }
  }
}

function makeBackdrop() {
  scene = compact.matches
    ? {width: 880, height: 460, scale: .78, middle: 226}
    : {width: 1280, height: 535, scale: 1.12, middle: 258};
  if (regionalField) {
    scene.scale *= .86;
    scene.middle -= 20;
  }
  field.width = backdrop.width = scene.width;
  field.height = backdrop.height = scene.height;
  const ctx = backdrop.getContext("2d");
  backdropFrame=-2;
  if (regionalField) updateRegionalBackdrop(0);
  else {
    paintDefaultBackdrop(ctx);
    finishBattleBackdrop(ctx,scene.width,scene.height);
  }
}

function updateRegionalBackdrop(seconds) {
  const frame=regionalField.hasMotion && !reducedMotion.matches ? Math.floor(seconds*12) : -1;
  if (frame===backdropFrame) return;
  backdropFrame=frame;
  const ctx=backdrop.getContext("2d");
  regionalField.paint(ctx,scene,project);
  if (regionalField.hasMotion) regionalField.paintMotion(ctx,scene,frame>=0 ? frame/12 : null);
  finishBattleBackdrop(ctx,scene.width,scene.height);
}

function paintDefaultBackdrop(ctx) {
  const {width, height} = scene;
  const ground = ctx.createLinearGradient(0, 0, width, height);
  const palettes = {
    "九州・沖縄": ["#284c57", "#183746", "#142b39", "#a9bc89", "#a2b885", "#86ada0"],
    "中国": ["#394755", "#283441", "#202b38", "#b6ac84", "#b9b089", "#a5a07d"],
    "四国": ["#2d5147", "#233c39", "#1b3032", "#a2ba7c", "#a9bf8a", "#89aa79"],
    "近畿": ["#554450", "#3b3344", "#2b2838", "#c9af81", "#c2ab82", "#a69f8a"],
    "中部": ["#344e59", "#293b44", "#202f3a", "#adc3a0", "#b6c8a9", "#a2b9a2"],
    "関東": ["#4b4656", "#343344", "#26293a", "#c0b497", "#b7ad98", "#aba398"],
    "東北": ["#3a4d5d", "#2c3c50", "#212e3f", "#b0c5bc", "#c8d4bd", "#9fb6ad"],
    "北海道": ["#46596d", "#334559", "#263549", "#d2e3df", "#c1d9dc", "#b3ccd4"],
    "北東部": ["#405464", "#304753", "#213340", "#b59571", "#b8aa80", "#a89373"],
    "中西部": ["#405b61", "#354955", "#263940", "#c9b87b", "#b9ae71", "#a79e72"],
    "南部": ["#485a52", "#314b4a", "#24403e", "#a6ba83", "#abb47a", "#8da57b"],
    "西部": ["#66555b", "#4e404c", "#36313d", "#d3a17c", "#c39778", "#ad876e"],
    "アラスカ": ["#425a72", "#324859", "#253b50", "#d9e9e7", "#bdd9db", "#aac8d1"],
    "ハワイ": ["#335e72", "#234b60", "#1a394c", "#aecb8e", "#aabb82", "#8ebda0"],
  };
  const colors = palettes[stage?.region] ?? ["#30434d", "#24353f", "#1c2d38", "#9ba778", "#a6b286", "#8fa88b"];
  ground.addColorStop(0, colors[0]);
  ground.addColorStop(.55, colors[1]);
  ground.addColorStop(1, colors[2]);
  ctx.fillStyle = ground;
  ctx.fillRect(0, 0, width, height);
  ctx.fillStyle = "#8a86ad4c";
  for (let y = 10; y < height; y += 18) {
    for (let x = 8 + (y % 36 ? 9 : 0); x < width; x += 18) ctx.fillRect(x, y, 1.5, 1.5);
  }

  worldShape(ctx, groundRim, "#181729bb", -groundDepth);
  worldShape(ctx, groundRim, "#34334a", -25);
  worldShape(ctx, groundRim, "#534554", -21);
  worldShape(ctx, groundRim, "#74614f", -15);
  worldShape(ctx, groundRim, "#826d4d", -10);
  worldShape(ctx, groundRim, "#6c7957", -5);
  const grass = ctx.createLinearGradient(...project(26, 0), ...project(970, 0));
  grass.addColorStop(0, colors[3]);
  grass.addColorStop(.50, colors[4]);
  grass.addColorStop(1, colors[5]);
  worldShape(ctx, groundRim, grass);
  ctx.save();
  ctx.clip();
  strip(ctx, 35, 237, -205, 205, "#f2b8872a");
  strip(ctx, 760, 980, -205, 205, "#7c81bf25");
  for (let lane = 0; lane < rules.lanes; lane++) {
    const v = across(lane);
    strip(ctx, 91, 909, v - 14, v + 14, lane % 2 === 0 ? "#e2dbad43" : "#f0e5bd2b");
    pathLine(ctx, project(114, v + 14), project(885, v + 14), "#53685050", 1);
    for (let u = 190; u < 850; u += 80) {
      strip(ctx, u, u + 15, v - 1.3, v + 1.3, "#53674d60");
      strip(ctx, u + 20, u + 23, v - 1, v + 1, "#eee3b267");
    }
  }

  let seeds = 8291;
  function dot() {
    seeds = (Math.imul(seeds, 1664525) + 1013904223) >>> 0;
    return seeds / 4294967296;
  }
  for (let i = 0; i < 490; i++) {
    const u = 48 + dot() * 904;
    const v = -199 + dot() * 398;
    const w = 3 + dot() * 8;
    const dye = dot();
    strip(ctx, u, u + w, v, v + 2 + dot() * 3, dye > .62 ? "#dedcac60" : "#54744960");
  }
  // レーンの外側にだけ、地面から立つ草や石を置く。
  for (let i = 0; i < 51; i++) {
    const u = 61 + dot() * 887;
    const v = (dot() < .5 ? -1 : 1) * (177 + dot() * 20);
    const [x, y] = project(u, v);
    ctx.fillStyle = "#43594298";
    ctx.fillRect(Math.round(x) - 3, Math.round(y) - 1, 10, 3);
    ctx.fillStyle = dot() > .72 ? "#e6d4a4" : "#53754c";
    const h = 4 + Math.round(dot() * 9);
    ctx.fillRect(Math.round(x), Math.round(y - h), 3, h);
    ctx.fillRect(Math.round(x) + 4, Math.round(y - h * .56), 3, h * .56);
    ctx.fillStyle = "#b7bb81";
    ctx.fillRect(Math.round(x), Math.round(y - h), 2, 3);
  }
  for (const team of [0, 1]) {
    const u = team === 0 ? 89 : 910;
    const color = team === 0 ? "#eed0a4" : "#d6c8ec";
    strip(ctx, u - 24, u + 24, -46, 46, "#463f55a6");
    strip(ctx, u - 20, u + 20, -42, 42, color);
    strip(ctx, u - 15, u + 15, -34, 34, "#74728295");
    for (let lane = 0; lane < rules.lanes; lane++) {
      const v = across(lane);
      const markU = team === 0 ? 152 : 848;
      const dir = rules.directions[team];
      worldShape(ctx, [[markU, v - 5], [markU + dir * 12, v], [markU, v + 5], [markU + dir * 3, v]], color);
    }
  }
  ctx.restore();
  polygon(ctx, groundRim.map(point => project(...point)));
  ctx.strokeStyle = "#c8c795ba";
  ctx.lineWidth = 1.7;
  ctx.stroke();
  drawBanners(ctx);
}

function packed(ctx, frame, x, y, scale = 1) {
  const [sx, sy, w, h, ox, oy, atlasId] = frame;
  ctx.drawImage(atlases.get(atlasId), sx, sy, w, h, Math.round(x - ox * scale), Math.round(y - oy * scale),
    Math.round(w * scale), Math.round(h * scale));
}

function plaque(ctx, text, x, y, fill, ink) {
  ctx.font = '700 13px "Yu Gothic UI", "Meiryo", sans-serif';
  const width = Math.round(ctx.measureText(text).width) + 15;
  ctx.fillStyle = fill;
  ctx.strokeStyle = ink;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.roundRect(x - width / 2, y - 11, width, 21, 4);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = ink;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(text, x, y);
}

function drawFront(ctx, reserveOffset) {
  if (battle.front === null) return;
  const u = battle.front + (rules.homes[0] - battle.front) * reserveOffset;
  strip(ctx, u - 6, u + 6, -198, 198, "#4835424e");
  const from = project(u, -198);
  const to = project(u, 198);
  pathLine(ctx, from, to, "#3d2a4dce", 6);
  ctx.setLineDash([12, 5]);
  pathLine(ctx, from, to, "#ffe5a2", 2.5);
  ctx.setLineDash([]);
  for (let lane = 0; lane < rules.lanes; lane++) {
    const v = across(lane);
    worldShape(ctx, [[u - 4, v], [u, v - 5], [u + 4, v], [u, v + 5]], "#fff0c6");
  }
  const [x, y] = project(u, -202);
  plaque(ctx, "会敵ライン", x, y - 34, "#382c47", "#ffe4a0");
}

function drawActor(ctx, actor, x, y, collapseTime) {
  const {card, hp, u, recoil, attack, team} = actor;
  const pose = card.poses[team];
  const scale = (compact.matches ? 1.19 : .99) + .22 * u / 1000;
  const anim = Math.floor((battle.time - actor.born) * art.fps);
  const liftProgress = recoil ? clamp((battle.time - recoil.start) / recoil.duration, 0, 1) : 0;
  const kick = recoil ? clamp(Math.abs(recoil.to - recoil.from) / 40, .4, 1.8) * Math.sin(Math.PI * liftProgress) : 0;
  const lift = 8 * kick;
  const attackTime = attack ? (attack.pausedAt ?? battle.time) - attack.start : 0;
  const siege = collapse?.attackers.get(actor.id);
  const siegeFrame = siege && Math.floor(((siege.offset + collapseTime) % siege.cycle) * art.fps);
  const frame = collapse ? (siege ? pose.attack[siegeFrame] ?? pose.idle : pose.idle)
    : attack ? pose.attack[clamp(Math.floor(attackTime * art.fps), 0, pose.attack.length - 1)]
    : actor.moving && !recoil ? pose.walk[anim % pose.walk.length] : pose.idle;
  ctx.fillStyle = team === 0 ? "#855148a8" : "#524b97a8";
  ctx.strokeStyle = flags[team];
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.ellipse(x, y + 1, 12 * scale, 12 * scale * art.camera.pitch, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  const entrance = battle.time - actor.born;
  if (stage && entrance < .55) halo(ctx, x, y, 7 + entrance * 30, "#e3f6cf", 1.5);
  if (battle.teams[team].assaultUntil > battle.time) {
    ctx.fillStyle = "#ffdc8a";
    ctx.fillRect(Math.round(x - 3), Math.round(y + 3), 7, 2);
  }
  if (battle.time < actor.slowedUntil) {
    pathLine(ctx, [x - 9, y + 5], [x, y + 8], "#82fae4", 2);
    pathLine(ctx, [x, y + 8], [x + 9, y + 5], "#82fae4", 2);
  }
  if (recoil) {
    ctx.save();
    ctx.translate(x, y - lift);
    ctx.rotate(kick * rules.directions[team] * -.24);
    packed(ctx, frame, 0, 0, scale);
    ctx.restore();
  } else {
    packed(ctx, frame, x, y, scale);
  }
  if (hp < card.hp || attack || atLine(battle, actor)) {
    const width = 23 * scale;
    const top = y - lift - Math.min(58, pose.idle[5]) * scale + 11;
    ctx.fillStyle = "#322541";
    ctx.fillRect(x - width / 2 - 1, top - 1, width + 2, 5);
    ctx.fillStyle = "#3d3651";
    ctx.fillRect(x - width / 2, top, width, 3);
    ctx.fillStyle = flags[team];
    ctx.fillRect(x - width / 2, top, width * hp / card.hp, 3);
  }
}

function halo(ctx, x, y, radius, color, width) {
  ctx.beginPath();
  ctx.ellipse(x, y, radius, radius * .63, 0, 0, Math.PI * 2);
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.stroke();
}

function drawHit(ctx, effect, age, example = false) {
  const style = impactStyles[effect.factor];
  const t = clamp(age * 1000 / HitSparks.layout.durationMs, 0, 1);
  const sizeScale = HitSparks.battleScale * (compact.matches ? 1.18 : 1) * (effect.splash ? .6 : 1);
  const size = style.radius * sizeScale;
  const [x, y] = project(effect.u, across(effect.lane), example ? 17 : 26);
  const angle = laneAngle + (effect.team === 0 ? Math.PI : 0);
  if (!example && !effect.splash) {
    const [sx, sy] = project(effect.fromU, across(effect.fromLane), 26);
    HitSparks.drawTrail(ctx, effect, t, x, y, sx, sy);
  }
  HitSparks.draw(ctx, effect, x, y, style.radius, style.rank, t, sizeScale, angle);

  ctx.save();
  ctx.globalAlpha = clamp((1 - age / .95) * 1.4, 0, 1);
  const multiplier = effect.factor !== 1 ? "　×" + effect.factor : "";
  const slow = effect.slow ? "　減速" : "";
  const text = example || effect.factor === 0 ? style.name : "−" + effect.damage + multiplier + slow;
  ctx.font = example ? '800 16px "Yu Gothic UI", "Meiryo", sans-serif' : '800 15px "Cascadia Mono", "Meiryo", monospace';
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.strokeStyle = "#30233f";
  ctx.lineJoin = "round";
  ctx.lineWidth = 3.5;
  const labelY = y - size * .52 - 5 - 30 * t;
  ctx.strokeText(text, x, labelY);
  ctx.fillStyle = style.tone;
  ctx.fillText(text, x, labelY);
  ctx.restore();
}

function startFortCollapse(now, team) {
  const surviving = battle.units.filter(actor => actor.team !== team && actor.hp > 0);
  const attackers = surviving.filter(actor => bestTarget(battle, actor)?.baseTeam === team);
  if (!attackers.length && surviving.length) {
    attackers.push(surviving.reduce((nearest, actor) =>
      Math.abs(actor.u - rules.homes[team]) < Math.abs(nearest.u - rules.homes[team]) ? actor : nearest));
  }
  return {team, start: now, effect: createFortCollapse(art, team, battleSeed),
    attackers: new Map(attackers.map(actor => [actor.id, {
      offset: actor.attack ? Math.max(0, battle.time - actor.attack.start) : (actor.id % 4) * .13,
      cycle: actor.card.poses[actor.team].attack.length / art.fps + .20,
    }]))};
}

function drawSiegeHits(ctx, time) {
  if (time >= fortSinkDuration) return;
  const sink = 1 - collapseProgress(time, fortSinkDuration);
  const baseU = rules.forts[collapse.team];
  for (const actor of battle.units) {
    const timing = collapse.attackers.get(actor.id);
    if (!timing) continue;
    const phase = (timing.offset + time) % timing.cycle;
    const last = actor.card.impactFrames.findLast(frame => frame / art.fps <= phase);
    if (last === undefined) continue;
    const age = (phase - last / art.fps) * 1000 / HitSparks.layout.durationMs;
    if (age >= 1) continue;
    const effect = {type: actor.card.type[0], role: actor.card.role, team: actor.team};
    const [x, y] = project(baseU, across(actor.lane) * .19, 7 + sink * 35);
    const [fromX, fromY] = project(actor.u, across(actor.lane), 26);
    HitSparks.drawTrail(ctx, effect, age, x, y, fromX, fromY);
    HitSparks.draw(ctx, effect, x, y, 21, 2, age, 1.15, laneAngle + (actor.team === 0 ? Math.PI : 0));
  }
}

function render(now) {
  const ctx = worldContext;
  const collapseTime = collapse ? Math.min(fortCollapseDuration, (now - collapse.start) / 1000) : 0;
  ctx.save();
  ctx.imageSmoothingEnabled = false;
  if (collapse) {
    const [x, y] = project(rules.forts[collapse.team], 0);
    const pan = reducedMotion.matches ? 0 : collapseEase(collapseProgress(collapseTime, 2.7));
    const zoom = 1 + .78 * pan;
    const shiftX = scene.width / 2 * (1 - pan) + (x + (scene.width / 2 - x) * .16) * pan;
    const shiftY = scene.height / 2 * (1 - pan) + (y - 50) * pan;
    ctx.translate(clamp(scene.width / 2 - shiftX * zoom, scene.width * (1 - zoom), 0),
      clamp(scene.height / 2 - shiftY * zoom, scene.height * (1 - zoom), 0));
    ctx.scale(zoom, zoom);
  }
  if (regionalField) updateRegionalBackdrop(battle.time);
  ctx.drawImage(backdrop, 0, 0);
  const reserves = battle.reserves;
  const reserveOffset = reserves && !reducedMotion.matches ? Math.max(0, 1 - (battle.time - reserves.startedAt) / .5) ** 2 : 0;
  drawFront(ctx, reserveOffset);
  const actorOrder = battle.units.map(actor => {
    const offset = reserves?.offsets.get(actor.id);
    if (offset) {
      const [x, y] = project(actor.u + offset.u * reserveOffset, across(actor.lane + offset.lane * reserveOffset));
      return {actor, x, y};
    }
    const join = actor.recoil || actor.attack || collapse?.attackers.has(actor.id) || atLine(battle, actor)
      ? 1 : clamp((battle.time - actor.born) / .78, 0, 1);
    const spread = join * join * (3 - 2 * join);
    const u = actor.u + (rules.forts[actor.team] - rules.homes[actor.team]) * (1 - spread);
    const [x, y] = project(u, across(actor.lane) * spread);
    return {actor, x, y};
  });
  for (const [team, u] of rules.forts.entries()) {
    const [x, y] = project(u, 0);
    actorOrder.push({team, x, y});
  }
  actorOrder.sort((a, b) => a.y - b.y);
  for (const item of actorOrder) {
    if (item.actor) drawActor(ctx, item.actor, item.x, item.y, collapseTime);
    else {
      const scale = (item.team === 0 ? 1.40 : 1.65) * (compact.matches ? 1.13 : 1);
      const regional = regionalField && item.team === 0;
      if (collapse?.team === item.team) {
        const drawIntact = paint => regional ? regionalField.drawEnemyFort(paint, item.x, item.y, scene.scale)
          : packed(paint, art.forts[item.team], item.x, item.y, scale);
        const drawCut = regional ? drawIntact : paint => collapse.effect.drawDefaultCut(paint, item.x, item.y, scale);
        collapse.effect.draw(ctx, item.x, item.y, collapseTime, drawIntact, drawCut);
        continue;
      }
      if (regional) regionalField.drawEnemyFort(ctx, item.x, item.y, scene.scale);
      else packed(ctx, art.forts[item.team], item.x, item.y, scale);
      const health = battle.teams[item.team].health / battle.settings.baseHealth;
      if (stage && health < .65) {
        for (let i = 0; i < (health < .3 ? 5 : 3); i++) {
          const t = (battle.time * .48 + i * .29) % 1;
          const size = Math.round(3 + t * 6);
          ctx.fillStyle = "rgba(64,61,63," + ((1 - t) * .75) + ")";
          ctx.fillRect(Math.round(item.x + 10 + i * 2 + t * 13), Math.round(item.y - 49 - t * 34), size, size);
        }
      }
      plaque(ctx, sides[item.team] + "拠点", item.x, item.y + 20, "#32263f", flags[item.team]);
    }
  }
  for (const effect of battle.effects) {
    const age = battle.time - effect.time + collapseTime;
    if (age < .95) drawHit(ctx, effect, age);
  }
  if (collapse) drawSiegeHits(ctx, collapseTime);
  if (!collapse && orderPulse && battle.time < orderPulse.start + 1.1) {
    const t = (battle.time - orderPulse.start) / 1.1;
    ctx.save();
    ctx.globalAlpha = .85 * (1 - t);
    const color = orderPulse.kind === "assault" ? "#ffcc84" : "#a8ffdd";
    const positions = orderPulse.kind === "assault" ? actorOrder.filter(item => item.actor?.team === 1) : [];
    const [x, y] = project(rules.forts[1], 0);
    for (const point of [{x, y}, ...positions]) halo(ctx, point.x, point.y, 9 + 39 * t, color, 3);
    ctx.restore();
  }
  if (sample) {
    const age = (now - sample.start) / 1000;
    if (age < 1) drawHit(ctx, sample, age, true);
    else sample = null;
  }
  ctx.restore();
}

const deckNodes = [new Map(), new Map()];
function battleMenuOpen() {
  return guide.open || details.open || get("hq-dialog").open || get("player-picker")?.open;
}
function canSummon() {
  return battle && !loading && !battleMenuOpen() && !outcome.open &&
    !countdownRemaining && battle.winner === null;
}

function finishCommand() {
  if (stage && paused) {
    get("pause").click();
  } else {
    updateHud();
    queueFrame();
  }
}

function summon(cardId) {
  if (!canSummon() || !deploy(battle, 1, cardId)) return;
  radio.play("deploy");
  finishCommand();
}

function canSelectAutoStrategy() {
  return battle && !loading && battle.winner === null && !document.querySelector("dialog[open]");
}

function showAutoMode(canOrder) {
  const {auto, autoStrategy} = battle.teams[1];
  const toggle = get("auto-summon");
  toggle.disabled = !canOrder;
  toggle.setAttribute("aria-pressed", String(auto));
  const status = get("auto-state");
  const text = auto ? "ON" : "OFF";
  if (status.textContent !== text) status.textContent = text;

  const disabled = !canSelectAutoStrategy();
  for (const button of autoStrategyButtons) {
    button.disabled = disabled;
    const pressed = String(button.dataset.autoStrategy === autoStrategy.mode);
    if (button.getAttribute("aria-pressed") !== pressed) button.setAttribute("aria-pressed", pressed);
  }
  for (const button of autoStrategySteps) {
    const edge = Number(button.dataset.strategyStep) < 0 ? "low" : "high";
    button.disabled = disabled || autoStrategy.mode === edge;
  }
}

function selectAutoStrategy(index) {
  if (!canSelectAutoStrategy()) return;
  const mode = autoStrategyButtons[index].dataset.autoStrategy;
  setAutoStrategy(battle, 1, mode);
  showAutoMode(canSummon());
}

function stepAutoStrategy(direction) {
  const mode = battle.teams[1].autoStrategy.mode;
  const current = autoStrategyButtons.findIndex(button => button.dataset.autoStrategy === mode);
  selectAutoStrategy(clamp(current + direction, 0, autoStrategyButtons.length - 1));
}

function toggleAuto() {
  if (!canSummon()) return;
  const army = battle.teams[1];
  army.auto = !army.auto;
  army.nextCard = null;
  if (army.auto) army.nextBuy = battle.time;
  finishCommand();
}

function fillDeck(team) {
  const list = get(team === 0 ? "enemy-deck" : "ally-deck");
  list.replaceChildren();
  deckNodes[team].clear();
  for (const card of battle.teams[team].cards) {
    const li = make("li", undefined, "card");
    const title = card.roleName + " / " + card.type.map(type => art.names[type][0]).join(" / ") +
      " / 射程 " + card.range + " / 再出撃 " + card.redeploy + "秒";
    li.title = title;
    const button = team === 1 ? make("button", undefined, "unit-card") : null;
    const panel = button ?? make("div", undefined, "unit-card");
    const wrap = make("span", undefined, "portrait");
    wrap.style.setProperty("--tint", art.names[card.type[0]][2]);
    const icon = document.createElement("canvas");
    icon.setAttribute("aria-hidden", "true");
    drawPortrait(icon, card.portrait);
    wrap.append(icon);
    const summary = make("span", undefined, "card-status");
    const type = card.type.map(code => art.names[code][0]).join("・");
    const heading = make("span", undefined, "card-head");
    heading.append(make("strong", card.name, "card-name"), make("span", card.cost, "cost"));
    const meta = make("span", undefined, "card-meta");
    meta.append(make("span", card.roleName + " Lv." + card.level), make("span", type));
    const foot = make("span", undefined, "card-foot");
    foot.append(summary);
    const copy = make("span", undefined, "card-copy");
    copy.append(heading, meta, foot);
    panel.append(wrap, copy);
    if (button) {
      const shortcut = summonKeys[allySlots.indexOf(card.id)];
      const keycap = make("kbd", "Shift+" + shortcut, "summon-key");
      keycap.setAttribute("aria-hidden", "true");
      foot.append(keycap);
      button.type = "button";
      button.setAttribute("aria-label", card.name + "を出撃　コスト" + card.cost);
      button.setAttribute("aria-keyshortcuts", "Shift+" + shortcut);
      button.addEventListener("click", () => summon(card.id));
    }
    li.append(panel);
    deckNodes[team].set(card.id, {button, summary});
    list.append(li);
  }
}

function fillPlans() {
  const ally = get("ally-plan");
  const enemy = get("enemy-plan");
  const mode = get("deploy-mode");
  if (stage) {
    get("ally-plan-label").hidden = get("enemy-plan-label").hidden = get("sandbox-custom").hidden = true;
    mode.value = "manual";
    get("mode-label").hidden = get("speed-label").hidden = true;
    return;
  }
  for (const plan of plans.values()) {
    ally.add(new Option(plan.label, plan.id));
    enemy.add(new Option(plan.label, plan.id));
  }
  if (imported) {
    plans.set(imported.id, imported);
    ally.add(new Option(imported.label, imported.id));
  }
  ally.add(new Option("カスタム編成", "custom"));
  ally.value = imported?.id ?? "starters";
  enemy.value = "gate";
  const fields = get("custom-fields");
  const selections = art.opening[1].map((id, index) => {
    const field = make("label", "枠 " + (index + 1));
    const select = document.createElement("select");
    select.add(new Option("空き枠", ""));
    for (const role of Object.keys(traits)) {
      const options = art.cards.filter(card => card.role === role);
      const group = document.createElement("optgroup");
      group.label = options[0].roleName;
      for (const card of options) {
        const types = card.type.map(code => art.names[code][0]).join("・");
        group.append(new Option(card.name + " ／ " + types, card.id));
      }
      select.append(group);
    }
    select.value = String(imported?.ids[index] ?? (imported ? "" : id));
    field.append(select);
    fields.append(field);
    return select;
  });
  const apply = make("button", "この編成で開始", "button primary");
  apply.type = "button";
  fields.append(apply);
  apply.addEventListener("click", () => {
    const ids = selections.map(select => Number(select.value)).filter(Boolean);
    const notice = get("custom-error");
    if (!ids.length || new Set(ids).size !== ids.length) {
      notice.hidden = false;
      notice.textContent = ids.length ? "同じキャラは1枠までです。" : "出撃キャラを1体以上選んでください。";
      return;
    }
    notice.hidden = true;
    plans.set("custom", {ids});
    ally.value = "custom";
    restart();
  });
  for (const control of [ally, enemy, mode]) {
    control.disabled = false;
    control.addEventListener("change", () => {
      if (control === ally && ally.value === "custom" && !plans.has("custom")) {
        ally.value = imported?.id ?? "starters";
        fields.closest("details").open = true;
        selections[0].focus();
        return;
      }
      restart();
    });
  }
}

function fillRoles() {
  for (const [role, traitsOfRole] of Object.entries(traits)) {
    const card = makeCard(art.cards.find(entry => entry.role === role));
    const row = make("tr");
    const timing = (card.impactFrames[0] / art.fps).toFixed(2) + " / " +
      (card.frames / art.fps + card.recovery).toFixed(2) + "秒（" + card.impactFrames.length + "打）";
    const columns = [card.roleName, card.hp, card.power, card.range, card.speed,
      timing, card.cost, card.redeploy + "秒", traitsOfRole.description];
    for (const [index, value] of columns.entries()) {
      const cell = make(index === 0 ? "th" : "td", value);
      if (index === 0) cell.scope = "row";
      row.append(cell);
    }
    get("roles").append(row);
  }
}

function clock(time) {
  const seconds = Math.floor(time);
  return String(Math.floor(seconds / 60)).padStart(2, "0") + ":" + String(seconds % 60).padStart(2, "0");
}

function countdownPosition() { return 3 - countdownRemaining; }

function updateBattleMusic() {
  if (!stage || loading || !battle || battle.winner !== null) {
    SceneMusic.setScene(null);
    return;
  }
  let id = "battle";
  if (countdownRemaining) id = "countdown";
  else if (drill) id = "drill";
  else if (battle.reserves) id = battle.reserves.sent ? "reserve" : "boss";
  SceneMusic.setScene(id, session.country, paused, id === "countdown" ? countdownPosition : null);
}

function showReserveStatus() {
  const reserve = battle.reserves;
  const counter = get("reserve-counter");
  counter.hidden = !reserve;
  const marks = get("reserve-marks");
  marks.replaceChildren();
  if (!reserve) return;
  const remaining = reserve.thresholds.slice(reserve.sent);
  counter.textContent = remaining.length ? "増援 残り" + remaining.length + "回" : "増援完了";
  get("enemy-bar").setAttribute("aria-label", "敵拠点の残り体力" + (remaining.length ? "。増援の発動HPは" + remaining.join("、") : ""));
  for (const hp of remaining) {
    const mark = make("i");
    mark.style.left = (hp / battle.settings.baseHealth * 100) + "%";
    marks.append(mark);
  }
}

function updateHud() {
  updateBattleMusic();
  const alive = [0, 0];
  const contact = [0, 0];
  for (const unit of battle.units) {
    alive[unit.team]++;
    if (holdsFront(battle, unit)) contact[unit.team]++;
  }
  const canOrder = canSummon();
  showAutoMode(canOrder);
  for (const [i, key] of ["enemy", "ally"].entries()) {
    const army = battle.teams[i];
    get(key + "-cost").value = Math.floor(army.cost);
    get(key + "-hp").value = army.health + " / " + battle.settings.baseHealth;
    get(key + "-bar").value = army.health;
    get(key + "-bar").closest(".side").classList.toggle("critical", army.health > 0 && army.health <= battle.settings.baseHealth * .3);
    for (const card of army.cards) {
      const {button, summary} = deckNodes[i].get(card.id);
      const cooldown = Math.max(0, army.ready.get(card.id) - battle.time);
      const available = canOrder && i === 1 && !cooldown &&
        army.cost >= card.cost && alive[i] < battle.settings.unitLimit;
      if (button) {
        button.disabled = !available;
        button.classList.toggle("ready", available);
      }
      if (cooldown > 0) summary.textContent = "再出撃 " + cooldown.toFixed(1) + "秒";
      else if (available) summary.textContent = "出撃する";
      else if (i === 1 && countdownRemaining) summary.textContent = "開始待ち";
      else if (i === 1 && army.cost < card.cost) summary.textContent = "コスト " + Math.ceil(card.cost - army.cost) + "不足";
      else summary.textContent = "出撃 " + army.purchases.get(card.id) + "回";
    }
  }
  const {rear, splash, slowed} = battle.teams[1].stats;
  get("role-usage").textContent = "味方の後列からの命中 " + rear + " ／ 巻き込み " + splash + " ／ 減速 " + slowed;
  const finished = battle.winner !== null;
  const engaged = battle.front !== null && !finished;
  if (stage && !finished && battle.teams.some((army, i) => army.health < lastBaseHp[i])) {
    lastBreachAt = engaged ? -Infinity : battle.time;
    const damagedWall = battle.teams.some((army, i) => [.65,.30].some(mark => {
      const hp = battle.settings.baseHealth * mark;
      return lastBaseHp[i] >= hp && army.health < hp;
    }));
    if (damagedWall) radio.play("breach");
  }
  lastBaseHp = battle.teams.map(army => army.health);
  const sieging = battle.time - lastBreachAt < 1.8;
  get("phase").textContent = finished ? (collapse && !resultShown ? "拠点陥落" : "決着") : loading || countdownRemaining ? "出撃準備" : paused ? "一時停止"
    : engaged ? "会敵中" : sieging ? "攻城中" : "進軍中";
  get("phase").classList.toggle("engaged", engaged);
  get("time").textContent = drill ? "残り " + clock(Math.ceil(Math.max(0, drill.limit - activeSeconds))) : clock(battle.time);
  get("line-caption").textContent = engaged ? "会敵ライン　前列の敵 " + contact[0] + "体 ／ 味方 " + contact[1] + "体"
    : "会敵すると全レーン共通の前線で交戦";
  get("army-count").textContent = "出撃中　敵 " + alive[0] + "体 ／ 味方 " + alive[1] + "体";
  get("pause").textContent = paused ? "再開" : "一時停止";
  get("pause").disabled = finished || loading;
  get("pause").setAttribute("aria-pressed", String(paused));
  const pauseKey = stage && !paused ? "Space" : "F";
  if (get("pause").getAttribute("aria-keyshortcuts") !== pauseKey) {
    get("pause").setAttribute("aria-keyshortcuts", pauseKey);
  }
  document.body.toggleAttribute("data-key-typing", Boolean(stage && !finished && !paused));
  if (stage) get("reset").hidden = !(paused && !finished);
  if (score) {
    const ready = canOrder && score.charge === FieldOrders.fullCharge;
    const army = battle.teams[1];
    const orderActive = army.assaultUntil > battle.time;
    get("assault").disabled = !ready || orderActive;
    get("supply").disabled = !ready || (army.health >= battle.settings.baseHealth && army.cost >= battle.settings.costLimit);
    get("type-console").classList.toggle("charged", score.charge === FieldOrders.fullCharge);
    get("assault").classList.toggle("active-order", orderActive);
    get("assault").lastElementChild.textContent = orderActive ? "発令中　残り" + Math.ceil(army.assaultUntil - battle.time) + "秒" : "6秒間 威力×1.5";
    get("field-message").hidden = !messageUntil || battle.time >= messageUntil;
    get("touch-board").classList.toggle("inactive", paused || !canOrder);
  }
  if (eventHead !== battle.events[0]) {
    eventHead = battle.events[0];
    get("events").replaceChildren(...battle.events.slice(0, 5).map(info => {
      const entry = make("li", undefined, info.team === 0 ? "enemy-event" : info.team === 1 ? "ally-event" : "");
      entry.append(make("time", clock(info.time)), make("span", info.text));
      return entry;
    }));
  }
  if (lastInHud !== battle.lastHit) {
    lastInHud = battle.lastHit;
    if (!lastInHud) get("last-hit").textContent = "会敵すると最新の一撃がここに表示されます。";
    else {
      const {attacker, victim, factor, damage, type} = lastInHud;
      get("last-hit").replaceChildren(
        make("b", impactStyles[factor].name + "　×" + factor + "　" + damage + " ダメージ"),
        make("br"), document.createTextNode(attacker + " → " + victim + "（" + art.names[type][0] + "）"));
    }
  }
}

function queueFrame() {
  if (!frameRequest) frameRequest = requestAnimationFrame(tick);
}

function campaignLinks() {
  CommandShell.refresh();
  get("result-map").href = session.href(session.mapFile);
  get("result-team").href = session.href("formation.html");
  if (mission) get("result-team").href = missionTrainingLink(battle?.winner === 1);
  if (drill) {
    get("result-map").href = session.href("../index.html");
    get("result-map").textContent = "作戦本部へ";
    get("result-map").setAttribute("aria-keyshortcuts", "1");
  }
}

function exerciseProgress() {
  return exerciseProgressForDay(session.state, drill.day);
}

function startExercise() {
  session.sync();
  const progress = exerciseProgress();
  const baseTpm = progress.baseTpm ?? session.state.typingPace?.tpm ?? 60;
  if (progress.baseTpm === undefined) {
    session.state.exerciseDays[drill.day] = {...progress, baseTpm};
    session.save();
  }
  return FieldOrders.exerciseDifficulty(baseTpm, progress.losses, drill.enemy);
}

function beginExerciseAttempt() {
  session.sync();
  const multiplier = exerciseRewardMultiplier(session.state, drill.day);
  if (!exerciseRewardXp(session.state, multiplier)) {
    GamePlayers.go(session.href("../index.html"));
    return false;
  }
  const progress = exerciseProgress();
  exerciseMultiplier = multiplier;
  session.state.exerciseDays[drill.day] = {...progress, attempts: progress.attempts + 1};
  session.save();
  return true;
}

function showExerciseScore(won, stats) {
  const damage = 1 - battle.teams[0].health / battle.settings.baseHealth;
  const typingPoints = Math.min(500, score.words * 10) + (score.words ? stats.accuracy * 2 : 0);
  const clearBonus = won ? 3000 + Math.floor(Math.max(0, drill.limit - activeSeconds) * 25) : 0;
  const points = Math.round(3000 * damage) + typingPoints + clearBonus;
  const prior = exerciseProgress();
  const priorBest = prior.best ?? 0;
  const best = Math.max(priorBest, points);
  session.state.exerciseDays[drill.day] = {...prior, best, won: won || prior.won, losses: prior.losses + Number(!won)};
  if (won) {
    const xp = exerciseRewardXp(session.state, exerciseMultiplier);
    session.state.experience += xp;
    get("result-xp").textContent = "+" + xp.toLocaleString("ja-JP") + " EXP";
    get("result-reward").hidden = xp === 0;
  }
  get("result-kind").textContent = drill.day.replaceAll("-", ".") + "　" + (won ? "演習成功" : timeout ? "時間切れ" : "演習終了");
  get("result-medals").append(make("strong", points.toLocaleString("ja-JP") + " 点"), make("span",
    (points > priorBest ? "自己ベスト更新　" : "本日のベスト　") + best.toLocaleString("ja-JP") + " 点"));
  if (!won) get("result-advice").textContent = "敵拠点へのダメージも得点になります。今日は同じ貸与部隊とお題で再挑戦できます。";
}

let joinFrame = 0;
function showRecruit(card) {
  const motion = !matchMedia("(prefers-reduced-motion: reduce)").matches;
  get("join-origin").textContent = stage.name + "　制圧報酬";
  get("join-name").textContent = card.name;
  get("join-description").textContent = traits[card.role].description + "。";
  const labels = card.type.map(code => {
    const [name, ink, fill] = art.names[code];
    const tag = make("span", name);
    tag.style.background = fill;
    tag.style.color = ink;
    return tag;
  });
  get("join-tags").replaceChildren(make("span", card.roleName), ...labels);
  reveal.style.setProperty("--type-glow", art.names[card.type[0]][2]);
  get("join-map").href = get("result-map").href;
  get("join-map").textContent = get("result-map").textContent;
  get("join-team").href = session.href("formation.html", stage.id, {unit: card.id});
  get("join-next").href = get("result-next").href;
  get("join-next").textContent = get("result-next").textContent;
  get("join-next").setAttribute("aria-keyshortcuts", get("result-next").getAttribute("aria-keyshortcuts"));
  const actions = reveal.querySelector(".join-actions");
  actions.inert = true;
  const sparks = get("join-sparks");
  sparks.replaceChildren();
  if (motion) for (let i = 0; i < 40; i++) {
    const particle = make("i");
    const angle = Math.PI * 2 * i / 40;
    const radius = 60 + (i * 31 + card.id) % 108;
    particle.style.setProperty("--x", Math.round(Math.cos(angle) * radius * 1.6) + "px");
    particle.style.setProperty("--y", Math.round(Math.sin(angle) * radius) + "px");
    particle.style.setProperty("--size", (i % 4 === 0 ? 14 : 4 + i % 5) + "px");
    particle.style.setProperty("--delay", (.64 + i % 6 * .045) + "s");
    sparks.append(particle);
  }
  showResultWeather(reveal.querySelector(".join-room"), true);
  reveal.showModal();
  radio.present("recruit", {offset:motion ? 0 : .64});
  const canvas = get("join-actor");
  const ctx = canvas.getContext("2d");
  const pose = card.poses[0];
  const frames = [card.portrait, pose.idle, ...pose.walk, ...pose.attack];
  const scale = Math.min(3.4, ...frames.map(([, , w, h, , floor]) =>
    Math.min(178 / w, 117 / floor, 22 / Math.max(1, h - floor))));
  const start = performance.now();
  const arrival = .72;
  const end = arrival + card.frames / art.fps;
  function draw(now) {
    const t = motion ? Math.max(0, now - start) / 1000 : end;
    const arriving = t < arrival;
    const showingMove = t >= arrival && t < end;
    const frame = arriving ? pose.walk[Math.floor(t * art.fps) % pose.walk.length]
      : showingMove ? pose.attack[Math.min(pose.attack.length - 1, Math.floor((t - arrival) * art.fps))] : card.portrait;
    const progress = Math.min(1, t / arrival);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.imageSmoothingEnabled = false;
    ctx.filter = t < .40 ? "brightness(.32)" : t < .78 ? "brightness(1.22)" : "none";
    packed(ctx, frame, 100 - 63 * (1 - progress) ** 2, 123 - Math.sin(progress * Math.PI) * 8, scale);
    if (t >= end && actions.inert) {
      setRecruitPending(false);
      actions.inert = false;
      get("join-next").focus({preventScroll: true});
    }
    if (reveal.open && t < end) joinFrame = requestAnimationFrame(draw);
  }
  draw(start);
}
outcome.addEventListener("cancel", event => event.preventDefault());
function guardResultKeys(event) {
  if (outcome.open && (performance.now() < resultKeysUnlockAt || event.repeat)) {
    event.preventDefault();
    event.stopImmediatePropagation();
  }
}
screenListen(window, "keydown", guardResultKeys, true);
screenListen(window, "keyup", guardResultKeys, true);
get("result-join").addEventListener("click", () => showRecruit(cardsById.get(stage.recruit)));
get("join-again").addEventListener("click", retryBattle);
reveal.addEventListener("cancel", event => {
  if (reveal.querySelector(".join-actions").inert) event.preventDefault();
});
reveal.addEventListener("close", () => {
  cancelAnimationFrame(joinFrame);
  radio.stop("scene");
  if (outcome.open && resultShown && !loading) {
    showResultWeather(outcome.querySelector(".result-hero"), true);
    get("result-next").focus({preventScroll: true});
    playResultMusic({musicOnly: true});
  }
});
get("strategy-open").addEventListener("click", () => strategy.showModal());

function addResultMedal(name, earned, condition) {
  const badge = make("button", (earned ? "◆ " : "◇ ") + name, earned ? "earned" : "unearned");
  badge.type = "button";
  badge.setAttribute("aria-label", name + (earned ? " 獲得" : " 未達成"));
  badge.setAttribute("aria-haspopup", "dialog");
  badge.setAttribute("aria-controls", "medal-dialog");
  badge.addEventListener("click", () => {
    get("medal-title").textContent = name;
    get("medal-condition").textContent = condition;
    badge.focus({preventScroll: true});
    get("medal-dialog").showModal();
  });
  get("result-medals").append(badge);
}

function recordCampaignBattle(won, stats) {
  const progress = session.state;
  const front = session.front;
  const seen = battle.teams[0].cards.filter(card => battle.teams[0].purchases.get(card.id) > 0).map(card => card.id);
  progress.seen = [...new Set([...progress.seen, ...seen])];
  if (!won) return;
  const previous = front.records[stage.id] ?? {};
  front.records[stage.id] = {
    kpm: Math.max(stats.kpm, previous.kpm ?? 0), accuracy: Math.max(stats.accuracy, previous.accuracy ?? 0),
    precision: Boolean(stats.precision || previous.precision), command: Boolean(stats.command || previous.command),
  };
  addResultMedal("制圧", true, "敵拠点のHPを0にして勝利する。");
  addResultMedal("精密", stats.precision, "3語以上を完了し、正確率95%以上で勝利する。");
  addResultMedal("指揮", stats.command, "総攻撃か補給を1回以上発令して勝利する。");
  const xp = stageVictoryXp(stage);
  progress.experience += xp;
  get("result-xp").textContent = "+" + xp.toLocaleString("ja-JP") + " XP";
  const first = !front.cleared.includes(stage.id);
  get("result-kind").textContent = first ? "初回攻略" : "再攻略";
  if (first) front.cleared.push(stage.id);
  if (first && !progress.members.includes(stage.recruit)) {
    progress.members.push(stage.recruit);
    get("result-join").hidden = false;
  }
  let next = frontStages[stage.frontNumber];
  get("result-next").hidden = false;
  if (front.cleared.length === frontStages.length && (first || !next)) {
    outcome.classList.add("final-clear");
    const following = campaignCountries[campaignCountries.indexOf(session.country) + 1];
    if (following) {
      get("result-kind").textContent = campaignLevels[session.country].name + "戦線・全拠点制圧";
      get("result-advice").textContent = campaignLevels[following].name + "戦線へ進めます。味方のレベル上限はLv." + allyLevelCap(progress) + "です。";
      const destinations = art.stages.filter(entry => entry.country === following);
      next = destinations.find(entry => !savedFront(progress, following).cleared.includes(entry.id)) ?? destinations.at(-1);
    } else {
      get("result-kind").textContent = "全188拠点制圧";
      get("result-advice").textContent = "全4戦線を制圧しました。各戦線に再出撃して、残る勲章を獲得できます。";
    }
  }
  return next;
}

function resultScoreKey(id) { return id + "-" + bgmPlan[id].toLowerCase(); }
function resultCueName() { return battle.winner === 1 ? "victory" : "defeat"; }
function playResultMusic(options = {}) {
  const name = resultCueName();
  const frontClear = outcome.classList.contains("final-clear");
  const id = drill ? "drill-score" : frontClear ? (session.country === "asia" ? "finale" : "unlock") : name;
  radio.present(name, {score: resultScoreKey(id), loop: !frontClear, ...options});
}

get("mission-stats").addEventListener("click", () => {
  const report = get("result-report");
  report.hidden = !report.hidden;
  get("mission-result").classList.toggle("with-report", !report.hidden);
  const button = get("mission-stats");
  button.setAttribute("aria-expanded", String(!report.hidden));
  button.textContent = report.hidden ? "戦績を見る" : "戦績を閉じる";
  if (!report.hidden) paginateBattleReview();
});

function showMissionVictory(earned) {
  const unit = CharacterCatalog.units[mission.unit - 1];
  const next = CharacterEvolution.nameAt(unit, 2);
  const level = "Lv." + mission.nextLevel;
  get("mission-result-place").textContent = stage.name + "　／　故郷の特別ミッション";
  get("mission-result-name").textContent = next;
  get("mission-result-level").textContent = earned ? "Lv." + mission.level + " → " + level : level;
  get("mission-result-title").textContent = earned ? "レベル上限解放" : "特別ミッション勝利";
  get("result-xp").textContent = "+" + stageVictoryXp(mission.origin).toLocaleString("ja-JP") + " XP";
  drawPortrait(get("mission-result-actor"), cardsById.get(mission.unit).evolutions[1].frontPortrait);
}

function estimatesTypingPace() {
  return Boolean(drill || (stage && stage === campaignStage)) && GamePlayers.active !== "victory-demo";
}

function saveBattleHistory(entry) {
  BattleHistory.save(entry).catch(error => console.error("戦闘履歴を保存できませんでした", error));
}

function startBattleHistory() {
  const playerId = GamePlayers.active;
  if (!playerId || playerId === "victory-demo") return;
  const id = Array.from(crypto.getRandomValues(new Uint8Array(16)), byte => byte.toString(16).padStart(2, "0")).join("");
  battleHistoryEntry = {
    id, playerId, startedAt: new Date().toISOString(), mode: drill ? "daily" : mission ? "mission" : "campaign",
    ...(drill ? {day: drill.day} : {country: stage.country, stageId: stage.id}),
    ...(mission ? {unitId: mission.unit} : {}),
    name: stage.name, outcome: "unfinished",
  };
  saveBattleHistory(battleHistoryEntry);
}

function finishBattleHistory(outcome) {
  if (!battleHistoryEntry) return;
  const entry = battleHistoryEntry;
  battleHistoryEntry = null;
  saveBattleHistory({...entry, outcome, endedAt: new Date().toISOString(), activeSeconds,
    correct: score.correct, misses: score.misses, words: score.words, orders: score.orders,
    tpm: activeSeconds > 0 ? score.correct * 60 / activeSeconds : null,
    eligibleForTypingPace: outcome !== "abandoned" && estimatesTypingPace() && activeSeconds >= typingPaceMinSeconds});
}

const leaveBattle = () => finishBattleHistory("abandoned");
screenListen(window, "pagehide", leaveBattle);
if (typeof screenLife !== "undefined") screenLife.signal.addEventListener("abort", leaveBattle);

function prepareResult() {
  const won = battle.winner === 1;
  finishBattleHistory(won ? "win" : timeout ? "timeout" : "loss");
  const missionVictory = Boolean(mission && won);
  outcome.classList.remove("final-clear");
  outcome.dataset.win = String(won);
  const scenery = campaignStage && commandData.stages.find(item => item.country === session.country && item.id === campaignStage.id)?.image;
  if (scenery) outcome.style.setProperty("--report-scenery", 'url("media/' + scenery + '")');
  get("winner").textContent = won && stage && !drill ? "攻略完了" : won ? "勝利" : "敗北";
  get("result-stage").textContent = fieldName;
  get("result-time").textContent = clock(stage ? activeSeconds : battle.time);
  get("result-reward").hidden = !(stage && !drill && won);
  get("mission-result").hidden = !missionVictory;
  outcome.querySelector(".result-hero").hidden = missionVictory;
  get("result-report").hidden = missionVictory;
  get("mission-stats").hidden = !missionVictory;
  get("again").hidden = missionVictory;
  get("result-join").hidden = true;
  get("result-next").hidden = true;
  get("strategy-open").hidden = won;
  get("result-team").textContent = missionVictory ? "育成に戻る" : won ? "編成・育成" : "編成を見直す";
  get("result-team").classList.toggle("primary", missionVictory);
  get("result-team").setAttribute("aria-keyshortcuts", missionVictory ? "S" : "3");
  get("result-team").hidden = Boolean(drill);
  get("result-kind").textContent = "";
  const report = reviewBattle(battle);
  if (session) session.sync();
  const earned = missionVictory && claimHometownVictory(session.state, mission.unit);
  const advice = won ? null : battleStrategy(report);
  if (stage) {
    const stats = FieldOrders.metrics(score, activeSeconds);
    if (estimatesTypingPace()) {
      session.state.typingPace = updateTypingPace(session.state.typingPace, score.correct, activeSeconds);
    }
    get("typing-result").hidden = false;
    get("result-accuracy").textContent = score.correct || score.misses ? stats.accuracy + "%" : "—";
    get("result-kpm").textContent = stats.kpm;
    get("result-chain").textContent = score.longest + " 語";
    get("result-words").textContent = score.words + " 語";
    get("result-orders").textContent = score.orders + " 回";
    get("result-advice").textContent = "";
    get("result-medals").replaceChildren();
    let next;
    if (drill) showExerciseScore(won, stats);
    else if (mission) {
      if (earned) session.save();
      get("result-reward").hidden = !earned;
      get("result-kind").textContent = "故郷の特別ミッション";
      if (missionVictory) showMissionVictory(earned);
    } else next = recordCampaignBattle(won, stats);
    if (!mission && !drill && !won && !session.front.cleared.includes(stage.id)) {
      const target = campaignFront(session.state).nextBase;
      if (target.country === stage.country && target.id === stage.id) {
        session.state.sortieGuide = {country: stage.country, id: stage.id,
          enemies: battle.teams[0].cards.map(card => card.name + "　Lv." + card.level + "　" + typeNames(card.type) + " ／ " + card.roleName),
          types: advice.types.join(" "), roles: advice.roles[1] ?? "", pick: advice.picks.map(lines => lines.join(" ")).join("\n")};
      }
    } else if (!mission && !drill && won && session.state.sortieGuide?.country === stage.country && session.state.sortieGuide.id === stage.id) {
      session.state.sortieGuide = null;
    }
    if (!mission) session.save();
    campaignLinks();
    const advance = get("result-next");
    if (!advance.hidden) {
      advance.setAttribute("aria-keyshortcuts", next ? "S" : "1");
      if (next && next.country !== session.country) {
        advance.textContent = campaignLevels[next.country].name + "マップへ";
        advance.href = session.href(next.country + "-stage-map.html", next.id, {country: next.country});
        get("result-map").textContent = campaignLevels[session.country].name + "マップへ";
      } else {
        advance.textContent = next ? next.name + "へ" : "作戦本部へ";
        advance.href = next ? session.href(session.mapFile, next.id, {sortie: 1, fromStage: stage.id}) : session.href("../index.html");
      }
    }
  }
  if (advice) {
    const formationHref = mission ? missionTrainingLink() : advice.formation ? session.href("formation.html", stage.id, advice.formation) : null;
    if (formationHref) get("result-team").href = formationHref;
    showBattleStrategy(advice, formationHref);
  }
  renderBattleReview(report);
  if (!missionVictory) renderResultSquad();
  const pending = !get("result-join").hidden;
  setRecruitPending(pending);
  return () => showResult(won, missionVictory, earned, pending);
}

function showResult(won, missionVictory, earned, pending) {
  resultShown = true;
  if (details.open) details.close();
  const intro = get("result-intro");
  intro.textContent = won ? "勝利" : "敗北";
  intro.hidden = false;
  showResultWeather(intro, won);
  outcome.setAttribute("aria-labelledby", "result-intro");
  outcome.showModal();
  intro.focus({preventScroll: true});
  const introTime = matchMedia("(prefers-reduced-motion: reduce)").matches ? 1000 : 2000;
  resultKeysUnlockAt = performance.now() + introTime;
  const action = missionVictory ? get("result-team") : pending ? get("result-join")
    : get("result-next").hidden ? get(drill ? "result-map" : "again") : get("result-next");
  const resultId = restartId;
  setTimeout(() => {
    if (!outcome.open || restartId !== resultId) return;
    intro.hidden = true;
    if (missionVictory) {
      outcome.setAttribute("aria-labelledby", "mission-result-title");
      const finish = () => {
        playResultMusic({musicOnly: true});
        action.focus({preventScroll: true});
      };
      if (earned) {
        const guards = stage.enemies.map(({id}) => id).filter(id => id !== mission.unit);
        for (const neighbour of frontStages) {
          if (guards.length >= 3) break;
          if (neighbour.region === stage.region && neighbour.recruit !== mission.unit && !guards.includes(neighbour.recruit)) guards.push(neighbour.recruit);
        }
        playHometownEvolution(get("mission-evolution"), mission, missionScenery, guards, radio, finish);
      } else finish();
    } else {
      showResultWeather(outcome.querySelector(".result-hero"), won);
      outcome.setAttribute("aria-labelledby", "winner");
      paginateBattleReview();
      if (pending) radio.play("joinMark");
      action.focus({preventScroll: true});
    }
  }, introTime);
  playResultMusic(collapse ? {musicOnly: true, scoreFromStart: true} : {});
}

function fitPromptText(element, lines) {
  if (!element.clientWidth) return;
  element.style.removeProperty("font-size");
  const style = getComputedStyle(element);
  const fits = () => element.getBoundingClientRect().height <= parseFloat(style.lineHeight) * lines + .5 &&
    element.scrollWidth <= element.clientWidth;
  if (fits()) return;

  let lower = 1;
  let upper = Math.ceil(parseFloat(style.fontSize));
  while (upper - lower > 1) {
    const size = Math.floor((lower + upper) / 2);
    element.style.fontSize = size + "px";
    if (fits()) lower = size;
    else upper = size;
  }
  element.style.fontSize = lower + "px";
}

function fitPromptLabels() {
  const word = get("typing-word");
  const lines = Number(getComputedStyle(word).getPropertyValue("--prompt-label-lines"));
  fitPromptText(word, lines);
  fitPromptText(get("typing-reading"), lines);
}

function fitPromptGuide() {
  fitPromptText(get("to-type").closest("code"), 2);
  const feedback = get("type-feedback");
  const lines = Number(getComputedStyle(feedback).getPropertyValue("--prompt-feedback-lines"));
  fitPromptText(feedback, lines);
}

function setPrompt([word, reading]) {
  typingEngine = new RomajiEngine(reading);
  get("typing-word").textContent = word;
  get("typing-reading").textContent = reading === word ? "" : reading;
  fitPromptLabels();
}

function showPrompt(message, fault = false) {
  const guide = typingEngine.guide;
  get("typed").textContent = typingEngine.typedText;
  get("next-key").textContent = guide[0] ?? "";
  get("type-tail").textContent = guide.slice(1);
  get("type-feedback").textContent = message;
  get("type-console").classList.toggle("fault", fault);
  get("chain").textContent = score.chain + " 語連続";
  fitPromptGuide();
  const charge = score.charge;
  get("charge-text").textContent = charge === FieldOrders.fullCharge ? "発令可能" : charge + " / 6";
  get("charge-meter").setAttribute("aria-valuenow", charge);
  [...get("charge-meter").children].forEach((pip, i) => pip.classList.toggle("on", i < charge));
  lastTouchHint?.classList.remove("next");
  lastTouchHint = get("touch-board").querySelector('[data-letter="' + (guide[0] ?? "") + '"]');
  lastTouchHint?.classList.add("next");
}

function receiveLetter(letter) {
  if (!typingEngine || paused || !canSummon()) return;
  const previousCharge = score.charge;
  const result = typingEngine.step(letter);
  FieldOrders.strike(score, result);
  if (!result.accepted) {
    showPrompt("次は「" + result.guide[0] + "」", true);
    radio.play("miss");
    return;
  }
  const army = battle.teams[1];
  const before = army.cost;
  army.cost = Math.min(battle.settings.costLimit, before + 18);
  const gain = Math.floor(army.cost - before);
  let message = gain ? "出撃コスト ＋" + gain : "コスト上限";
  let cue = "key";
  if (result.completed) {
    const tpm = drill ? undefined : FieldOrders.metrics(score, Math.max(5, activeSeconds)).kpm;
    setPrompt(promptDeck.next(tpm));
    message = score.chain ? "ノーミス達成" : "指令完了";
    cue = "word";
    if (score.charge > previousCharge) message += "　指揮 ＋" + (score.charge - previousCharge);
    if (score.charge === FieldOrders.fullCharge && previousCharge < score.charge) {
      message = "指揮ゲージ満タン";
      cue = "ready";
    }
  }
  radio.play(cue);
  showPrompt(message);
  updateHud();
}

function fieldMessage(text) {
  get("field-message").textContent = text;
  get("field-message").hidden = false;
  messageUntil = battle.time + 2.5;
}

function issueOrder(kind) {
  if (!score || !canSummon() || score.charge < FieldOrders.fullCharge || get(kind).disabled) return;
  const army = battle.teams[1];
  score.orders++;
  score.charge = 0;
  let message;
  if (kind === "assault") {
    army.assaultUntil = battle.time + 6;
    message = "総攻撃！　味方の威力 ×1.5";
  } else {
    army.health = Math.min(battle.settings.baseHealth, army.health + 120);
    army.cost = Math.min(battle.settings.costLimit, army.cost + 90);
    message = "補給到着　拠点修復・コスト補充";
  }
  orderPulse = {start: battle.time, kind};
  radio.play(kind);
  fieldMessage(message);
  recordEvent(battle, message, 1);
  showPrompt(message);
  finishCommand();
}
for (const kind of ["assault", "supply"]) get(kind).addEventListener("click", () => issueOrder(kind));

function showTouchKeys() {
  get("toggle-keys").hidden = !stage;
  get("toggle-keys").setAttribute("aria-pressed", String(touchVisible));
  get("touch-board").hidden = !stage || !touchVisible;
  document.body.classList.toggle("with-keyboard", Boolean(stage && touchVisible));
}
function setTouchKeys(value) {
  touchVisible = value;
  session.sync();
  if (session.state.touchKeys !== value) {
    session.state.touchKeys = value;
    session.save();
    campaignLinks();
  }
  showTouchKeys();
}
if (stage) {
  for (const letters of ["qwertyuiop", "asdfghjkl-", "zxcvbnm'"]) {
    const row = make("div");
    for (const key of letters) {
      const button = make("button", key.toUpperCase());
      button.type = "button";
      button.dataset.letter = key;
      button.setAttribute("aria-label", "キー " + key.toUpperCase());
      row.append(button);
    }
    get("touch-board").append(row);
  }
  get("touch-board").addEventListener("click", event => {
    const key = event.target.closest("button")?.dataset.letter;
    if (key) receiveLetter(key);
  });
  get("toggle-keys").addEventListener("click", () => setTouchKeys(!touchVisible));
}

screenListen(document, "keydown", event => {
  if (!battle || event.defaultPrevented || event.ctrlKey || event.altKey || event.metaKey ||
      document.querySelector("dialog[open]") || event.target.closest?.("select, input, textarea, [contenteditable]")) return;
  const shiftLetter = event.shiftKey ? (event.code.startsWith("Key") ? event.code.slice(3) : event.key.toUpperCase()) : "";
  const strategyIndex = autoStrategyKeys.indexOf(shiftLetter);
  const direction = !event.shiftKey ? (event.key === "ArrowLeft" ? -1 : event.key === "ArrowRight" ? 1 : 0) : 0;
  if ((strategyIndex !== -1 || direction) && canSelectAutoStrategy()) {
    event.preventDefault();
    if (!event.repeat) {
      if (strategyIndex !== -1) selectAutoStrategy(strategyIndex);
      else stepAutoStrategy(direction);
    }
    return;
  }
  if (event.repeat) return;
  if (event.key === "Escape" && !get("pause").disabled) {
    event.preventDefault();
    get("pause").click();
    return;
  }
  if (!canSummon()) return;
  if (event.shiftKey) {
    const slot = summonKeys.indexOf(shiftLetter);
    if (shiftLetter === "H" || slot !== -1) {
      event.preventDefault();
      if (shiftLetter === "H") toggleAuto();
      else if (allySlots[slot]) summon(allySlots[slot]);
      return;
    }
  }
  if (score && (event.key === "ArrowUp" || event.key === "ArrowDown")) {
    event.preventDefault();
    issueOrder(event.key === "ArrowUp" ? "assault" : "supply");
    return;
  }
  if (paused || !typingEngine) return;
  let letter = event.key;
  if (event.isComposing || letter === "Process" || letter === "Unidentified") {
    letter = /^Key[A-Z]$/.test(event.code) ? event.code.slice(3) : {Minus: "-", Quote: "'"}[event.code] ?? "";
  }
  if (!/^[a-z'-]$/i.test(letter)) return;
  event.preventDefault();
  receiveLetter(letter);
});

function showCountdown() {
  const countdown = get("countdown");
  countdown.hidden = !(countdownRemaining || paused && stage) || battleMenuOpen() || loading;
  countdown.classList.toggle("is-paused", paused);
  if (!countdown.hidden) {
    const number = get("count-number");
    const seconds = paused ? "一時停止" : String(Math.ceil(countdownRemaining));
    if (number.value !== seconds) number.value = seconds;
  }
}

function tick(now) {
  frameRequest = 0;
  if (!battle) return;
  const delta = priorTime ? (now - priorTime) / 1000 : 0;
  const elapsed = Math.min(.25, delta);
  priorTime = now;
  if (!paused && !battleMenuOpen() && !loading && battle.winner === null) {
    if (countdownRemaining) {
      countdownRemaining = Math.max(0, countdownRemaining - delta);
      showCountdown();
      if (!countdownRemaining) {
        if (drill && !beginExerciseAttempt()) return;
        startBattleHistory();
        recordEvent(battle, stage.name + "で進軍開始");
        radio.play("start");
        updateHud();
      }
    } else {
      const playable = drill ? Math.min(delta, Math.max(0, drill.limit - activeSeconds)) : delta;
      activeSeconds += playable;
      accumulator += Math.min(elapsed, playable) * Number(get("speed").value);
      const beforeStep = battle.time;
      const beforeWave = battle.reserves?.sent;
      while (accumulator >= step && battle.winner === null) {
        stepBattle(battle, step);
        accumulator -= step;
      }
      if (battle.time > beforeStep) {
        const hits = [];
        for (const effect of battle.effects) {
          if (effect.splash || effect.time <= beforeStep) continue;
          const [x] = project(effect.u, across(effect.lane));
          hits.push({...effect, pan:clamp(2 * x / scene.width - 1, -1, 1) * .48});
        }
        if (hits.length) radio.playHits(hits);
      }
      if (battle.reserves?.sent !== beforeWave) {
        showReserveStatus();
        updateBattleMusic();
        fieldMessage(reserveLabel(battle.reserves) + "　守備隊が中央へ進出");
        radio.play("reinforce");
      }
      if (drill && activeSeconds >= drill.limit && battle.winner === null) {
        timeout = true;
        battle.winner = 0;
      }
    }
  }
  const resolved = battle.winner !== null && !resultShown && !pendingResult;
  if (resolved) {
    const defeated = 1 - battle.winner;
    if (battle.teams[defeated].health === 0) {
      collapse = startFortCollapse(now, defeated);
      get("type-console").hidden = true;
    }
    pendingResult = prepareResult();
    if (collapse) radio.present(resultCueName(), {collapse: true});
  }
  if (paused || battleMenuOpen()) radio.stop("hit");
  sinceHud += elapsed;
  if (resolved || (battle.winner === null && sinceHud > .095)) {
    sinceHud = 0;
    updateHud();
  }
  render(now);
  if (pendingResult && (!collapse || now - collapse.start >= fortCollapseDuration * 1000)) {
    pendingResult();
    pendingResult = null;
    get("phase").textContent = "決着";
  }
  if ((!paused && !battleMenuOpen() && !loading && battle.winner === null) || pendingResult || sample) queueFrame();
  else priorTime = 0;
}

function campaignEnemyIncome(stage) {
  if (stage.country === "usa") return 14 + 0.5 * (stage.frontNumber - 1);
  if (stage.country === "eu") return 38.5 + 0.25 * (stage.frontNumber - 1);
  if (stage.country === "asia") return 49.5 + 0.25 * (stage.frontNumber - 1);
  return Math.min(14, 9 + stage.number);
}

async function restart(opening = false) {
  if (regionEntry && !regionalField) return;
  if (drill && drill.day !== FieldOrders.dayKey()) {
    return GamePlayers.go(session.href("battle.html", session.stageId, {exercise: "daily"}));
  }
  if (drill) {
    session.sync();
    if (!exerciseRewardXp(session.state, exerciseRewardMultiplier(session.state, drill.day))) {
      return GamePlayers.go(session.href("../index.html"));
    }
  }
  if (missionRequested) {
    if (!mission) return;
    session.sync();
    if (!sortieMission()) return GamePlayers.go(missionTrainingLink(true));
  }
  const id = ++restartId;
  radio.stop();
  SceneMusic.setScene(null);
  const cap = allyLevelCap(session?.state);
  const ally = drill ? plans.get(drill.ally) : stage ? {
    ids: session.state.slots.filter(id => cardsById.has(id)),
    levels: Object.fromEntries(Object.entries(session.state.levels).map(([key, level]) => [key, allyLevel(level, cap)])),
  } : plans.get(get("ally-plan").value);
  const enemy = stage ? {ids: stage.enemies.map(unit => unit.id),
    levels: Object.fromEntries(stage.enemies.map(unit => [unit.id, unit.level]))} : plans.get(get("enemy-plan").value);
  const autoDemo = !stage && get("deploy-mode").value === "auto";
  loading = true;
  if (stage) document.body.setAttribute("data-key-typing", "");
  if (outcome.open) {
    get("again").disabled = true;
    get("again").textContent = "出撃準備中…";
  }
  get("pause").disabled = true;
  showCountdown();
  get("phase").textContent = "準備中";
  const typing = Boolean(stage) && !autoDemo;
  const seed = drill?.seed ?? (stage ? Math.floor(Math.random() * 0x100000000) : initialSeed);
  const prepared = createBattle(art, seed, {
    reserveCount,
    decks: [enemy.ids, ally.ids], levels: [enemy.levels, ally.levels], auto: [true, autoDemo || typing],
    autoStrategy: [null, "balanced"],
    levelGrowth: session?.state.levelGrowth,
    settings: typing ? {teamIncome: [0, 0]} : undefined,
  });
  const sounds = [];
  for (const [side, army] of prepared.teams.entries()) {
    for (const card of army.cards) {
      const targets = prepared.teams[1-side].cards.map(foe => bestAttackType(art.matchups, card.type, foe.type));
      targets.push({type:card.type[0], factor:1});
      for (const target of targets) {
        card.impactFrames.forEach((_, strikeIndex) => sounds.push({...target, role:card.role, strikeIndex}));
      }
    }
  }
  const scores = drill ? ["drill-score"] : ["victory", "defeat"];
  if (campaignStage && !drill && !mission && stage.frontNumber === frontStages.length) scores.push(session.country === "asia" ? "finale" : "unlock");
  radio.prepare(sounds, scores.map(resultScoreKey));
  const sheets = new Set([0, ...prepared.teams.flatMap(team => team.cards.map(card => card.portrait[6]))]);
  if (stage?.recruit) sheets.add(stage.recruit);
  if (mission) sheets.add(cardsById.get(mission.unit).evolutions[1].frontPortrait[6]);
  try {
    await Promise.all([HitSparks.ready, ...Array.from(sheets, loadAtlas)]);
  } catch {
    if (typeof screenLife !== "undefined" && screenLife.signal.aborted) return;
    if (id === restartId) {
      loading = false;
      document.body.removeAttribute("data-key-typing");
      get("phase").textContent = "素材の読み込みに失敗";
      get("reset").disabled = false;
      get("reset").hidden = false;
      if (outcome.open) {
        get("again").disabled = false;
        get("again").textContent = "読み込み失敗・再試行";
      }
    }
    return;
  }
  if (typeof screenLife !== "undefined" && screenLife.signal.aborted) return;
  if (id !== restartId) return;
  leaveBattle();
  for (const key of atlases.keys()) if (!sheets.has(key)) atlases.delete(key);
  loading = false;
  resultShown = false;
  pendingResult = null;
  collapse = null;
  countdownRemaining = stage ? 3 : 0;
  allySlots = stage && !drill ? session.state.slots : ally.ids;
  battleSeed = seed;
  battle = prepared;
  if (typing) {
    const {initialCost, income} = drill ? startExercise() : {
      initialCost: Math.min(25 + 2 * stage.number, session.state.typingPace?.tpm ?? Infinity),
      income: campaignEnemyIncome(stage),
    };
    battle.teams[1].cost = 0;
    battle.teams[0].cost = initialCost;
    battle.settings.teamIncome[0] = income;
  }
  fillDeck(0);
  fillDeck(1);
  get("type-console").hidden = !typing;
  typingEngine = null;
  score = typing ? FieldOrders.scorecard() : null;
  exerciseMultiplier = 0;
  activeSeconds = 0;
  timeout = false;
  showReserveStatus();
  orderPulse = null;
  lastBreachAt = -Infinity;
  lastBaseHp = [battle.settings.baseHealth, battle.settings.baseHealth];
  messageUntil = 0;
  get("field-message").hidden = true;
  if (typing) {
    promptDeck = FieldOrders.deck(stage, cardsById.get(enemy.ids[0]).role, battleSeed, drill ? 150 : 0);
    setPrompt(promptDeck.first);
    showPrompt("");
    showTouchKeys();
  }
  get("income").textContent = typing ? "タイピングで増加" : "+" + rules.income + " / 秒";
  get("enemy-deck-label").textContent = "敵の編成　" + enemy.ids.length + "体";
  if (!stage) recordEvent(battle, fieldName + "で進軍開始");
  if (opening && !stage && !imported) for (let i = 0; i < 384; i++) stepBattle(battle, step);
  paused = opening && !stage && matchMedia("(prefers-reduced-motion: reduce)").matches;
  sample = null;
  accumulator = 0;
  priorTime = 0;
  if (outcome.open) {
    outcome.close();
    get("again").disabled = false;
    get("again").textContent = "再挑戦";
  }
  if (opening && stage && !session.state.battleGuide && !guide.open) guide.showModal();
  showCountdown();
  get("reset").disabled = false;
  updateHud();
  queueFrame();
}

get("pause").addEventListener("click", () => {
  paused = !paused;
  priorTime = 0;
  showCountdown();
  updateHud();
  queueFrame();
});
function retryBattle() {
  if (!(fieldPreview && regionEntry) && campaignStage && !drill && !mission && battle) {
    radio.stop();
    GamePlayers.go(session.href(session.mapFile, stage.id, {sortie: 1}));
  } else restart();
}
get("reset").addEventListener("click", retryBattle);
get("auto-summon").addEventListener("click", toggleAuto);
autoStrategyButtons.forEach((button, index) => button.addEventListener("click", () => selectAutoStrategy(index)));
for (const button of autoStrategySteps) button.addEventListener("click", () => stepAutoStrategy(Number(button.dataset.strategyStep)));
get("again").addEventListener("click", retryBattle);
get("show-battle-details").addEventListener("click", () => { details.showModal(); priorTime = 0; showCountdown(); });
details.addEventListener("close", () => { priorTime = 0; showCountdown(); queueFrame(); });
screenListen(document, "close", event => {
  if (event.target.id === "hq-dialog" || event.target.id === "player-picker") {
    priorTime = 0;
    showCountdown();
    queueFrame();
  }
}, true);
get("show-battle-guide").addEventListener("click", () => {
  guide.showModal();
  showCountdown();
});
for (const [id, touch] of [["guide-auto", true], ["guide-type", false]]) get(id).addEventListener("click", () => {
  setTouchKeys(touch);
  guide.close();
});
guide.addEventListener("close", () => {
  session.sync();
  if (!session.state.battleGuide) {
    session.state.battleGuide = true;
    session.save();
    campaignLinks();
  }
  priorTime = 0;
  showCountdown();
  queueFrame();
});
const detailTabs = details.querySelectorAll(".detail-tabs button");
const volume = get("battle-volume");
volume.value = String(Math.round((session?.state.volume ?? .6) * 100));
volume.addEventListener("input", () => radio.setVolume(Number(volume.value) / 100));
volume.addEventListener("change", () => {
  if (session) {
    session.sync();
    session.state.volume = Number(volume.value) / 100;
    session.save();
    campaignLinks();
  }
  radio.play("word");
});
screenListen(document, "visibilitychange", () => {
  if (document.hidden && stage && battle && battle.winner === null && !loading && !battleMenuOpen()) {
    paused = true;
    priorTime = 0;
    showCountdown();
    updateHud();
  }
});
for (const tab of detailTabs) tab.addEventListener("click", () => {
  for (const button of detailTabs) {
    button.setAttribute("aria-pressed", String(button === tab));
    get(button.getAttribute("aria-controls")).hidden = button !== tab;
  }
});
screenListen(compact, "change", () => {
  makeBackdrop();
  if (battle) queueFrame();
});
screenListen(reducedMotion, "change", () => { if (battle) queueFrame(); });
for (const factor of [.25, .5, 1, 2, 4, 0]) {
  const button = make("button", undefined, "impact");
  button.type = "button";
  button.disabled = true;
  const icon = make("i");
  icon.style.setProperty("--trace", impactStyles[factor].tone);
  icon.setAttribute("aria-hidden", "true");
  button.append(icon, document.createTextNode("×" + factor + "　" + impactStyles[factor].name));
  button.addEventListener("click", () => {
    details.close();
    sample = {factor, u: battle.front ?? 500, lane: 4.5, type: "N", seed: 73, start: performance.now()};
    queueFrame();
  });
  get("impact-buttons").append(button);
}

if (stage) {
  document.body.classList.add("live-front");
  const position = get("guide-position");
  position.value = session.state.guidePosition;
  document.body.classList.toggle("field-prompt", position.value === "field");
  const wordPanel = document.querySelector(".input-module");
  new ResizeObserver(() => {
    if (!typingEngine) return;
    fitPromptLabels();
    fitPromptGuide();
  }).observe(wordPanel.querySelector(".prompt-block"));
  const cornerLayout = new ResizeObserver(() => {
    if (!scene || !document.body.classList.contains("field-prompt")) return;
    const canvas = field.getBoundingClientRect();
    const panel = wordPanel.getBoundingClientRect();
    const scale = Math.min(canvas.width / scene.width, canvas.height / scene.height);
    if (!scale || !panel.width) return;
    // カード上端から8px上の高さで、戦場の手前の縁に届く位置を求める。
    const imageTop = canvas.top + (canvas.height - scene.height * scale) / 2;
    const y = (panel.top - 8 - imageTop) / scale;
    const [x1, y1] = project(...nearEdge[0], -groundDepth);
    const [x2, y2] = project(...nearEdge[1], -groundDepth);
    const leftTip = Math.min(...groundRim.map(([u, v]) => project(u, v)[0]));
    const edgeX = Math.max(leftTip - 8 / scale, x1 + (y - y1) * (x2 - x1) / (y2 - y1));
    const alignX = parseFloat(getComputedStyle(field).objectPosition) / 100;
    const rightLimit = (canvas.width - scene.width * scale) * alignX + edgeX * scale;
    const desiredLeft = canvas.width * .4 - panel.width / 2;
    wordPanel.style.setProperty("--prompt-inset", Math.floor(Math.max(8, Math.min(desiredLeft, rightLimit - panel.width))) + "px");
  });
  cornerLayout.observe(field);
  cornerLayout.observe(wordPanel);
  get("guide-position-label").hidden = false;
  position.addEventListener("change", () => {
    session.sync();
    session.state.guidePosition = position.value;
    document.body.classList.toggle("field-prompt", position.value === "field");
    session.save();
    campaignLinks();
  });
  document.title = stage.name + "｜打鍵戦線";
  if (drill) get("screen-label").textContent = "日替わり演習";
  if (mission) get("screen-label").textContent = "特別ミッション";
  get("battle-title").textContent = stage.name;
  get("battle-subtitle").textContent = drill ? "日替わり演習 ／ 貸与部隊 Lv.1・90秒"
    : mission ? "故郷の特別ミッション　／　敵全員 Lv." + mission.level + (reserveCount ? "　増援" + reserveCount + "回" : "")
    : (session.country === "japan" ? "" : campaignLevels[session.country].name + " ") + "第" + String(stage.frontNumber).padStart(2, "0") + "拠点　／　" + stage.region + (reserveCount ? "　地方ボス・増援" + reserveCount + "回" : "");
  if (drill) get("battle-guide-title").textContent = "演習指令　90秒で敵拠点を制圧";
  if (reserveCount) get("battle-guide-title").textContent = "地方ボス戦　HPバーの印で敵が中央へ進出（増援" + reserveCount + "回）";
  showTouchKeys();
  get("show-battle-guide").hidden = false;
  campaignLinks();
} else if (!session) {
  get("screen-label").textContent = "模擬戦";
  get("battle-title").textContent = fieldName;
  get("battle-subtitle").textContent = "模擬戦 ／ 10レーン";
}
fillPlans();
fillRoles();
get("enemy-bar").max = get("ally-bar").max = rules.baseHealth;
async function startBattlefield() {
  if (regionEntry) {
    const definition = await battleFields.load(regionEntry);
    if (typeof screenLife !== "undefined" && screenLife.signal.aborted) return;
    regionalField = createRegionalField(art,definition);
    fieldName = regionalField.name;
    const place = definition.place ?? regionEntry.place ?? regionEntry.prefecture;
    if (fieldPreview && !mission) {
      battleFields.link(art,stage,regionEntry);
      get("battle-subtitle").textContent = (place ?? "") + (stage ? " ／ 拠点戦" : " ／ 模擬戦");
    } else if (place) {
      get("battle-subtitle").textContent += " ／ " + place;
    }
    document.title = fieldName + "｜打鍵戦線";
    get("battle-title").textContent = fieldName;
    field.setAttribute("aria-label", regionalField.description);
  }
  makeBackdrop();
  worldContext.drawImage(backdrop, 0, 0);
  await restart(true);
  if (typeof screenLife !== "undefined" && screenLife.signal.aborted) return;
  for (const button of get("impact-buttons").children) button.disabled = !battle;
}
startBattlefield().catch(error => {
  if (typeof screenLife !== "undefined" && screenLife.signal.aborted) return;
  console.error(error);
  get("battle-subtitle").textContent = "戦場を読み込めませんでした。ページを開き直してください。";
});


});
