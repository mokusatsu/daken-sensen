"use strict";

function createEvolutionScene(dialog, renderer, radio) {
  const before = dialog.querySelector(".evolution-before");
  const after = dialog.querySelector(".evolution-after");
  const name = dialog.querySelector(".evolution-name");
  const caption = dialog.querySelector(".evolution-caption");
  const action = dialog.querySelector("button");
  let oldName = "", newName = "";

  function reveal() {
    if (dialog.dataset.phase !== "playing") return;
    dialog.dataset.phase = "result";
    name.textContent = newName;
    caption.textContent = oldName + "が進化した！";
    action.textContent = "育成に戻る";
    radio.present("evolved");
  }

  // 最後の色が戻った時点で結果を確定する。ボタンでも同じ結果まで送れる。
  after.addEventListener("animationend", event => {
    if (event.animationName === "evolution-arrive" && dialog.open) reveal();
  });
  action.addEventListener("click", () => {
    if (dialog.dataset.phase === "result") dialog.close();
    else reveal();
  });
  dialog.addEventListener("cancel", event => {
    if (dialog.dataset.phase !== "result") {
      event.preventDefault();
      reveal();
    }
  });
  dialog.addEventListener("close", () => {
    if (dialog.open) return;
    delete dialog.dataset.phase;
    radio.stop("scene");
  });

  return function play(unit, from, to, level) {
    const sprites = evolutionSprites(unit, renderer);
    renderer.drawStack(before, sprites[from], 334);
    renderer.drawStack(after, sprites[to], 334);
    oldName = CharacterEvolution.nameAt(unit, from);
    newName = CharacterEvolution.nameAt(unit, to);
    dialog.querySelector(".evolution-level").textContent = "Lv." + level;
    name.textContent = oldName;
    caption.textContent = "体が光りはじめた…";
    action.textContent = "演出をスキップ";
    dialog.dataset.phase = "playing";
    dialog.showModal();
    radio.present("evolve");
  };
}
