const {readFile, writeFile} = require("node:fs/promises");
const {resolve} = require("node:path");
const {pathToFileURL} = require("node:url");
const {root, game, withPreviewPage} = require("./browser.cjs");

async function main() {
  const atlas = await readFile(resolve(__dirname, "hit-sparks-flare.png"));
  const layout = await withPreviewPage("hit-sparks", async page => {
    await page.goto(pathToFileURL(resolve(root, "preview/hit-sparks.html")).href);
    return page.evaluate(async encoded => {
      const image = new Image();
      image.src = "data:image/png;base64," + encoded;
      await image.decode();
      const {layout} = HitSparks;
      const {frameSize, frameCount, rows} = layout;
      if (image.width !== frameSize * frameCount || image.height !== frameSize * rows.length) {
        throw new Error("スプライトシートのサイズが火花のフレーム情報と一致しません");
      }
      return layout;
    }, atlas.toString("base64"));
  });
  await Promise.all([
    writeFile(resolve(game, "media/hit-sparks.png"), atlas),
    writeFile(resolve(game, "media/hit-sparks.json"), JSON.stringify(layout, null, 2) + "\n"),
  ]);
  console.log(`ヒット火花 ${layout.rows.length}タイプ・各${layout.frameCount}コマ`);
}

main().catch(error => { console.error(error); process.exitCode = 1; });
