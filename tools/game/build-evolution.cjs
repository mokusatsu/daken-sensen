"use strict";

const assert = require("node:assert/strict");
const {mkdir, writeFile} = require("node:fs/promises");
const {resolve} = require("node:path");
const {game, withPreviewPage} = require("./browser.cjs");

async function build() {
  const sheets = await withPreviewPage("evolution", async page => {
    for (const file of ["character-catalog.js", "character-sprites.js", "character-evolution.js", "evolution-bodies.js", "evolution-models.js"]) {
      await page.addScriptTag({path: resolve(game, file)});
    }
    return page.evaluate(() => {
      const renderer = createCharacterSprites();
      const canvas = document.createElement("canvas");
      const pixels = canvas.getContext("2d", {willReadFrequently: true});
      function portraitBounds() {
        const {width, height} = canvas;
        const {data} = pixels.getImageData(0, 0, width, height);
        let left = width, top = height, right = -1, bottom = -1;
        for (let y = 0; y < height; y++) {
          for (let x = 0; x < width; x++) {
            if (!data[4 * (y * width + x) + 3]) continue;
            left = Math.min(left, x);
            right = Math.max(right, x);
            top = Math.min(top, y);
            bottom = Math.max(bottom, y);
          }
        }
        if (right < left) throw new Error("表紙のキャラ画像が空です");
        return [left, top, right - left + 1, bottom - top + 1];
      }
      const strip = document.createElement("canvas");
      return CharacterCatalog.units.map(unit => {
        const sprites = evolutionSprites(unit, renderer);
        const width = sprites[0].frameHalf * 2 + 1;
        strip.width = width * 3;
        strip.height = sprites[0].frameHeight;
        const ctx = strip.getContext("2d");
        const frames = new Set();
        const bounds = [];
        for (const [stage, sprite] of sprites.entries()) {
          renderer.drawStack(canvas, sprite, 334);
          bounds.push(portraitBounds());
          frames.add(canvas.toDataURL());
          ctx.drawImage(canvas, stage * width, 0);
        }
        if (frames.size !== 3) throw new Error(unit.name + "の形態に同じ絵があります");
        const {id, speed, levels, path, names} = CharacterEvolution.lines[unit.id - 1];
        return {id, speed, levels, path, names: [unit.name, ...names], png: strip.toDataURL(), bounds};
      });
    });
  });
  assert.equal(sheets.length, 200);
  assert.equal(new Set(sheets.flatMap(sheet => sheet.names)).size, 600);
  for (const [path, count] of [["stout", 120], ["cute", 40], ["round", 40]]) {
    assert.equal(sheets.filter(sheet => sheet.path === path).length, count);
  }
  for (let speed = 1; speed <= 10; speed++) assert.equal(sheets.filter(sheet => sheet.speed === speed).length, 20);
  for (const [stage, mean] of [[0, 20], [1, 45]]) {
    assert.equal(sheets.reduce((sum, sheet) => sum + sheet.levels[stage], 0) / sheets.length, mean);
  }
  const dir = resolve(game, "media/evolution");
  await mkdir(dir, {recursive: true});
  for (const {id, png} of sheets) {
    await writeFile(resolve(dir, String(id).padStart(3, "0") + ".png"), Buffer.from(png.split(",")[1], "base64"));
  }
  const rows = sheets.map(sheet => "  " + JSON.stringify(sheet.bounds));
  await writeFile(resolve(dir, "portrait-bounds.js"),
    "// 各系統の第1〜第3形態。各コマ内の [左, 上, 幅, 高さ]。\nconst evolutionPortraitBounds = [\n" + rows.join(",\n") + "\n];\n");
  console.log("進化スプライト", sheets.length, "系統・", sheets.length * 3, "形態");
}

build().catch(error => { console.error(error); process.exitCode = 1; });
