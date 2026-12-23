"use strict";

function mountMedalControls() {
  document.querySelector(".map-tools").insertAdjacentHTML("beforebegin", `<button type="button" id="medal-toggle" aria-keyshortcuts="M" aria-pressed="false">勲章 OFF</button>`);
  document.querySelector(".legend").insertAdjacentHTML("afterend", `<div class="medal-nav" hidden>
          <button id="medal-prev" type="button" aria-keyshortcuts="D" aria-label="前の勲章地点">前へ</button>
          <output id="medal-count" aria-label="勲章が残る拠点数"></output>
          <button id="medal-next" type="button" aria-keyshortcuts="K" aria-label="次の勲章地点">次へ</button>
          <span>精＝精密　指＝指揮</span>
        </div>`);
  document.querySelector(".guard").insertAdjacentHTML("afterend", `<div id="medal-summary" hidden></div>`);
  const style = document.createElement("style");
  style.textContent = `
.map-heading { flex-wrap: wrap; padding-block: 5px; }
#medal-toggle, .medal-nav button {
  min-height: 34px; padding: 4px 8px; border: 1px solid #51636e; border-radius: 5px;
  background: #1c2c36; color: var(--paper); font-size: 12px; font-weight: 700; cursor: pointer;
}
#medal-toggle:hover, .medal-nav button:enabled:hover { border-color: var(--mint); }
#medal-toggle[aria-pressed="true"] { background: #ffd16f; color: #241c12; border-color: #ffde96; }
.medal-mode .stage-intel .guard { display: none; }
.medal-nav { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; font-size: 12px; font-weight: 700; color: #ffd16f; }
.medal-nav button:disabled { opacity: .45; cursor: default; }
#medal-summary { color: #ffd16f; font-weight: 700; font-size: 14px; }
.medal-nav span, #medal-summary.complete { color: var(--mint); }
@media (pointer: coarse) {
  #medal-toggle, .medal-nav button { min-height: 44px; }
}
@media (max-width: 900px) {
  body.campaign-map { height: auto; overflow: auto; }
  .campaign-map .workbench { grid-template-columns: minmax(0,1fr); grid-template-rows: auto auto; }
  .campaign-map .map-card { grid-template-rows: auto auto max(340px,48dvh) auto; }
  .campaign-map .stage-card { min-height: 600px; }
  .campaign-map .map-heading h1 { font-size: 18px; }
  .campaign-map .map-bottom { padding-block: 6px; }
}
`;
  document.body.append(style);
}

function drawMedal(ctx, pin, selected) {
  const {stage, x, y, size, dot} = pin;
  if (!stage.missing) return;
  const cy = y - size * .45;
  const h = dot ? 7 : Math.min(24, size * .82);
  const w = !dot && stage.missing.length > 1 ? h * 1.42 : h;
  ctx.save();
  if (!dot && (x !== pin.atX || y !== pin.atY)) {
    ctx.beginPath();
    ctx.moveTo(pin.atX, pin.atY);
    ctx.lineTo(x, cy);
    ctx.strokeStyle = "#14232d";
    ctx.lineWidth = 1.2;
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.roundRect(x - w/2, cy - h/2, w, h, Math.min(h/2, 5));
  ctx.fillStyle = "#ffd16f";
  ctx.fill();
  ctx.strokeStyle = stage === selected ? "#fff" : "#17232c";
  ctx.lineWidth = stage === selected ? 2.5 : 1;
  ctx.stroke();
  if (!dot) {
    ctx.fillStyle = "#36250d";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = "bold " + Math.round(h * .61) + "px sans-serif";
    ctx.fillText(stage.missing, x, cy, w - 2);
  }
  ctx.restore();
}
