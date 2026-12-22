#!/usr/bin/env node
"use strict";

const crypto = require("node:crypto");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const repositoryRoot = path.resolve(__dirname, "..");
const defaultDesign = "preview/super-form-motif-designs.js";
const sourceFiles = [
  "game/character-catalog.js",
  "game/character-sprites.js",
  "game/character-evolution.js",
  "game/evolution-bodies.js",
  "game/evolution-models.js",
];

function usage() {
  return [
    "使い方: node tools/export-super-form-turntable.cjs --out <一時出力先> [--ids 1,4-8] [--design <意匠定義>]",
    "第3形態正面、8方向、固定戦場の未加工フレームを書き出します。",
    "--verify-review で図鑑の判定と現在の画像を照合します。",
  ].join("\n");
}

function optionValue(argv, index, option) {
  const value = argv[index + 1];
  if (!value || value.startsWith("--")) throw new Error(`${option} の値が必要です。`);
  return value;
}

function parseOptions(argv) {
  const options = {design: defaultDesign, ids: "1-200", out: null};
  for (let index = 0; index < argv.length; index += 1) {
    const option = argv[index];
    if (option === "--help" || option === "-h") {
      console.log(usage());
      process.exit(0);
    }
    if (option === "--verify-review") {
      options.verifyReview = true;
      continue;
    }
    if (option === "--out" || option === "--ids" || option === "--design") {
      options[option.slice(2)] = optionValue(argv, index, option);
      index += 1;
      continue;
    }
    throw new Error(`不明な指定です: ${option}\n${usage()}`);
  }
  if (!options.out && !options.verifyReview) throw new Error(`--out を指定してください。\n${usage()}`);
  return options;
}

function parseIds(specification, maximum) {
  if (specification === "all") return Array.from({length: maximum}, (_, index) => index + 1);
  const selected = new Set();
  for (const part of specification.split(",")) {
    const match = part.trim().match(/^(\d+)(?:-(\d+))?$/);
    if (!match) throw new Error(`--ids の指定が不正です: ${part}`);
    const first = Number(match[1]);
    const last = Number(match[2] || match[1]);
    if (first < 1 || last < first || last > maximum) {
      throw new Error(`--ids は 1-${maximum} の範囲で指定してください: ${part}`);
    }
    for (let id = first; id <= last; id += 1) selected.add(id);
  }
  if (!selected.size) throw new Error("--ids が空です。");
  return [...selected].sort((left, right) => left - right);
}

function relativeName(file) {
  const relative = path.relative(repositoryRoot, file).replaceAll(path.sep, "/");
  return relative.startsWith("../") ? file : relative;
}

function sourceEntry(file) {
  const bytes = fs.readFileSync(file);
  return {
    file,
    name: relativeName(file),
    text: bytes.toString("utf8"),
    sha256: crypto.createHash("sha256").update(bytes).digest("hex"),
  };
}

function viewportFor(sprites) {
  let frameHalf = 0;
  let floor = 0;
  let belowFloor = 0;
  for (const sprite of sprites) {
    frameHalf = Math.max(frameHalf, sprite.frameHalf);
    floor = Math.max(floor, sprite.floor);
    belowFloor = Math.max(belowFloor, sprite.frameHeight - sprite.floor);
  }
  return {frameHalf, floor, frameHeight: floor + belowFloor};
}

function renderRaw(renderer, shape, angle, viewport) {
  const sprite = {...renderer.spriteFor(shape), ...viewport};
  const canvas = {
    getContext: () => ({
      createImageData: (width, height) => ({data: new Uint8ClampedArray(width * height * 4)}),
      putImageData: image => { canvas.pixels = image.data; },
    }),
  };
  renderer.drawStack(canvas, sprite, angle);
  if (!canvas.pixels) throw new Error("描画結果を取得できませんでした。");
  const header = Buffer.allocUnsafe(8);
  header.writeUInt32LE(canvas.width, 0);
  header.writeUInt32LE(canvas.height, 4);
  return Buffer.concat([header, Buffer.from(canvas.pixels)]);
}

function main() {
  const options = parseOptions(process.argv.slice(2));
  const designFile = path.resolve(repositoryRoot, options.design);
  const entries = [
    ...sourceFiles.map(file => sourceEntry(path.join(repositoryRoot, file))),
    sourceEntry(designFile),
    sourceEntry(path.join(repositoryRoot, "preview/super-form-motif-models.js")),
  ];
  const load = vm.compileFunction(
    `${entries.map(entry => entry.text).join("\n")}\nreturn {units: CharacterCatalog.units, createCharacterSprites, evolvedModel, models: SuperMotifModels, designs: SuperMotifDesigns};`,
    ["document"],
  );
  const {units, createCharacterSprites, evolvedModel, models, designs} = load({currentScript: {src: ""}});
  const gallery = createCharacterSprites(.58);
  const battlefield = createCharacterSprites(.44);
  const records = units.map((unit, index) => {
    const id = index + 1;
    const noun = designs[id]?.title;
    if (typeof noun !== "string" || !noun.trim() || /[\t\r\n]/.test(noun)) {
      throw new Error(`${id} の意匠名詞を照合表へ保存できません。`);
    }
    const mature = evolvedModel(unit, 2, gallery.spriteFor(unit));
    return {id, noun, mature, superForm: models.model(unit, mature), battlefieldAngle: models.teamHeading(309, 1)};
  });
  const selectedIds = parseIds(options.ids, records.length);
  if (options.verifyReview) {
    const file = path.join(repositoryRoot, "preview/super-form-motif-verdicts.js");
    const verdicts = vm.compileFunction(fs.readFileSync(file, "utf8") + "\nreturn SuperMotifVerdicts;")();
    const stale = [];
    for (const id of selectedIds) {
      const {superForm, mature, battlefieldAngle, noun} = records[id - 1];
      const hash = crypto.createHash("sha256");
      for (let angle = 0; angle < 360; angle += 45) hash.update(renderRaw(gallery, superForm, angle));
      hash.update(renderRaw(gallery, mature, 0));
      const guide = renderRaw(gallery, superForm, 334);
      // 既存の判定には、進撃演習の導入前に撮影した角度のものがある。
      const matches = angle => hash.copy().update(renderRaw(battlefield, superForm, angle))
        .update(guide).update(noun).digest("hex") === verdicts[id]?.sha256;
      if (!matches(battlefieldAngle) && !matches(models.reviewAngle(id,129))) stale.push(id);
    }
    if (stale.length) throw new Error("現在の画像で再検査が必要な系統ID: " + stale.join(", "));
    console.log(`独立検査と現在の画像が${selectedIds.length}系統で一致しました。`);
    if (!options.out) return;
  }
  const galleryViewport = viewportFor(records.flatMap(record => [
    gallery.spriteFor(record.mature), gallery.spriteFor(record.superForm),
  ]));
  const battlefieldViewport = viewportFor(records.map(record => battlefield.spriteFor(record.superForm)));
  const views = [
    ...Array.from({length: 8}, (_, index) => ({
      key: `angle-${String(index * 45).padStart(3, "0")}`,
      label: `${index * 45}°`,
      angle: index * 45,
      kind: "super-gallery",
    })),
    {key: "third-front", label: "第3正面", angle: 0, kind: "third"},
    {key: "battlefield", label: "固定戦場", kind: "battlefield"},
  ];
  const output = path.resolve(repositoryRoot, options.out);
  const framesDirectory = path.join(output, "frames");
  fs.mkdirSync(framesDirectory, {recursive: true});
  const rendered = selectedIds.map(id => {
    const record = records[id - 1];
    const frames = {};
    for (const view of views) {
      const isBattlefield = view.kind === "battlefield";
      const renderer = isBattlefield ? battlefield : gallery;
      const shape = view.kind === "third" ? record.mature : record.superForm;
      const angle = isBattlefield ? record.battlefieldAngle : view.angle;
      const viewport = isBattlefield ? battlefieldViewport : galleryViewport;
      const file = `${String(id).padStart(3, "0")}-${view.key}.rgba`;
      fs.writeFileSync(path.join(framesDirectory, file), renderRaw(renderer, shape, angle, viewport));
      frames[view.key] = path.posix.join("frames", file);
    }
    return {id, noun: record.noun, battlefield_angle: record.battlefieldAngle, frames};
  });
  const hashes = Object.fromEntries(entries.map(entry => [entry.name, entry.sha256]));
  fs.writeFileSync(path.join(output, "render.json"), `${JSON.stringify({
    format: "super-form-turntable-raw/v1",
    source: {design: relativeName(designFile), sha256: hashes},
    views: views.map(({key, label}) => ({key, label})),
    viewports: {gallery: galleryViewport, battlefield: battlefieldViewport},
    records: rendered,
  }, null, 2)}\n`, "utf8");
  console.log(`${rendered.length} 体分の未加工フレームを書き出しました: ${relativeName(output)}`);
}

module.exports = {renderRaw, viewportFor};
if (require.main === module) {
  try {
    main();
  } catch (error) {
    console.error(`ターンテーブル描画に失敗しました: ${error.message}`);
    process.exitCode = 1;
  }
}
