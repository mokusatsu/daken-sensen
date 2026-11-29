"use strict";

const {execFileSync} = require("node:child_process");
const {mkdirSync, readFileSync, writeFileSync} = require("node:fs");
const {homedir} = require("node:os");
const {resolve, join} = require("node:path");

const root = resolve(__dirname, "../..");
const studio = resolve(process.argv[2] || join(homedir(), ".agents", "skills", "lumina-sfx"));
const dest = join(root, "game/media/sfx");
const work = join(root, ".codex-temp/sound");
mkdirSync(dest, {recursive: true});
mkdirSync(work, {recursive: true});

execFileSync(process.execPath, ["--experimental-strip-types", join(__dirname, "scene-cues.mjs"), studio, work], {stdio: "inherit"});
const {field, ...scenes} = JSON.parse(readFileSync(join(work, "scene-credits.json"), "utf8"));
// Classic scripts also load when the game is opened directly from disk.
function writeBank(filename, name, entries) {
  const sounds = Object.fromEntries(entries.map(({cue}) => [cue, readFileSync(join(work, cue + ".wav")).toString("base64")]));
  writeFileSync(join(dest, filename), "const " + name + " = " + JSON.stringify(sounds) + ";\n");
}
writeBank("bank.js", "fieldSounds", [...field, ...scenes.orders]);
writeBank("scenes.js", "fieldScenes", scenes.files);
const files = field.map(entry => ({...entry, credits: [...new Set(entry.layers.map(n => n.source))].map(id => scenes.sources[id])}));
writeFileSync(join(dest, "credits.json"), JSON.stringify({library: "Lumina SFX", files, scenes}, null, 2) + "\n");
