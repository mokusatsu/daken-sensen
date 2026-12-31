"use strict";

const {writeFile, mkdir} = require("node:fs/promises");
const {join, resolve} = require("node:path");
const {pathToFileURL} = require("node:url");
const {game, withPreviewPage} = require("./browser.cjs");
const {buildRegionalFieldIndex} = require("./build-regional-fields.cjs");

const args = process.argv.slice(2);
const option = args.indexOf("--country");
const selected = option < 0 ? null : args.splice(option, 2)[1];

async function build(page) {
  const output = join(game, "media/battlefields");
  await mkdir(output, {recursive: true});
  const files = ["battle-art", "character-sprites", "regional-fields/index", "regional-fields/field-terrain",
    "regional-fields/landscape", "regional-fields/regional-battlefield", "guide-fields"];
  const html = resolve("guide-images.html");
  await writeFile(html, '<!doctype html><meta charset="utf-8">' + files.map(file =>
    '<script src="' + pathToFileURL(join(game, file + ".js")) + '"></script>').join(""));
  await page.goto(pathToFileURL(html).href);
  const countries = await page.evaluate(() => Object.keys(regionalFieldIndex));
  if (selected !== null && !countries.includes(selected)) throw new Error("戦区を指定してください " + countries.join(", "));
  for (const country of selected ? [selected] : countries) {
    const data = await page.evaluate(async country => {
      const entries = regionalFieldIndex[country];
      const {load, panorama, building, tile, tilesPerRow} = GuideFields;
      const atlas = document.createElement("canvas"), image = document.createElement("canvas");
      const [x, , w, h] = tile(tilesPerRow - 1, true);
      atlas.width = x + w;
      atlas.height = Math.ceil(entries.length / tilesPerRow) * h;
      const ctx = atlas.getContext("2d");
      ctx.imageSmoothingQuality = "high";
      const seen = new Set(), scenery = [];
      for (const [index, entry] of entries.entries()) {
        try {
          const {field} = await load(entry);
          for (const fort of [false, true]) {
            if (fort) building(image, field);
            else {
              panorama(image, field, 0);
              if (country === "latam") scenery.push([entry.id, image.toDataURL("image/webp", .9).split(",")[1]]);
            }
            const [x, y, w, h] = tile(index, fort);
            const scale = Math.min(w / image.width, h / image.height) * (fort ? .94 : 1);
            const dw = image.width * scale, dh = image.height * scale;
            ctx.drawImage(image, x + (w - dw) / 2, y + (h - dh) / 2, dw, dh);
            const pixels = ctx.getImageData(x, y, w, h).data;
            let hash = 0, visible = 0;
            for (const value of new Uint32Array(pixels.buffer)) {
              if (value) visible++;
              hash = Math.imul(hash ^ value, 16777619);
            }
            if (visible < w * h * .04 || seen.has(hash)) throw new Error("空または重複した画像");
            seen.add(hash);
          }
        } catch (error) {
          throw new Error(entry.name + " " + error.message);
        }
      }
      return {image: atlas.toDataURL("image/webp", .94).split(",")[1], count: entries.length, scenery};
    }, country);
    await writeFile(join(output, country + ".webp"), Buffer.from(data.image, "base64"));
    if (data.scenery.length) {
      const folder = join(game, "media/scenery", country);
      await mkdir(folder, {recursive: true});
      await Promise.all(data.scenery.map(([id,image])=>writeFile(join(folder, id+".webp"), Buffer.from(image,"base64"))));
    }
    console.log(country, data.count, "面の戦場・敵拠点を描画しました");
  }
}

buildRegionalFieldIndex();
withPreviewPage("guide-images", build, args).catch(error => { console.error(error); process.exitCode = 1; });
