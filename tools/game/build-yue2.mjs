// 試聴室で採用した音源だけを本編用に取り出す。通常のアプリビルドには試聴室を必要としない。
import {readFileSync, writeFileSync, mkdirSync} from "node:fs";
import {createHash} from "node:crypto";
import {fileURLToPath} from "node:url";
import {join, basename} from "node:path";
import assert from "node:assert/strict";

const root = fileURLToPath(new URL("../../", import.meta.url));
const read = path => readFileSync(join(root, path), "utf8");
const catalog = name => JSON.parse(read("preview/media/yue2/" + name + "catalog.js").split(" = ")[1].split(";")[0]);
const tracks = catalog("");
const candidates = catalog("musloop/");
const loops = catalog("loops/");
const picks = {
  hq:"C2", player:"C2", formation:"C3", training:"C1", guidebook:"C2", briefing:"C3",
  japan:"C2", america:"C2", eu:"C4", asia:"C2", chiba:"C1", africa:"C2",
  battle:"C2", boss:"B4", reserve:"B2",
  "battle-usa":"C1", "boss-usa":"C1", "reserve-usa":"C2",
  "battle-eu":"C1", "boss-eu":"C1", "reserve-eu":"C2",
  "battle-asia":"C1", "boss-asia":"C1", "reserve-asia":"C2",
  "battle-chiba":"C1", "boss-chiba":"C1", "reserve-chiba":"C3",
  "battle-africa":"C1", "boss-africa":"C2", "reserve-africa":"C1",
  drill:"C1", pause:"C2", victory:"C1", defeat:"C1", "drill-score":"C2",
  countdown:null, "countdown-usa":null, "countdown-eu":null, "countdown-asia":null,
  "countdown-chiba":null, "countdown-africa":null, recruit:null, evolution:null,
  "chiba-stone":null, unlock:null, finale:null
};

const folder = join(root, "game/media/bgm/yue2");
const entries = [];
mkdirSync(folder, {recursive:true});
function registerOneShot(id, source, title, edition) {
  const audio = readFileSync(source);
  const version = createHash("sha256").update(audio).digest("hex").slice(0,12);
  if (id === "unlock" || id === "finale") {
    writeFileSync(join(folder, id + ".js"), 'document.currentScript.audioData="' + audio.toString("base64") + '";\n');
  } else {
    const target = join(folder, id + ".mp3");
    if (source !== target) writeFileSync(target, audio);
  }
  entries.push("  " + JSON.stringify(id) + ": " + JSON.stringify({title, edition, choice:null, version}));
}
for (const [id, choice] of Object.entries(picks)) {
  const track = tracks.find(t => t.id === id);
  const edition = /^reserve(-|$)/.test(id) ? "vocal" : "new";
  const take = track[edition];
  const {file} = take;
  if (!choice) {
    assert(!candidates[file], id);
    registerOneShot(id, join(root, "preview", file), track.title, edition);
    continue;
  }
  const data = candidates[file];
  const method = choice.startsWith("C") ? "musloop" : "pml";
  const [start, end] = data[method][Number(choice.slice(1))-1];
  assert(start >= 0 && end > start && end <= data.frames, id);
  const master = basename(loops[file].file, ".mp3");
  const src = read("preview/media/yue2/loops/local/" + master + ".js");
  const encoded = src.match(/document\.currentScript\.audioData="([a-zA-Z0-9+/=]+)"/)?.[1];
  assert(encoded, id);
  const version = createHash("sha256").update(encoded).digest("hex").slice(0,12);
  writeFileSync(join(folder, id + ".js"), 'document.currentScript.audioData="' + encoded + '";\n');
  const entry = {title:take.title || track.title, edition, choice, start, end, version};
  entries.push("  " + JSON.stringify(id) + ": " + JSON.stringify(entry));
  console.log(id,entry.title,choice,(end/48000).toFixed(2),(start/48000).toFixed(2));
}
for(const [id,file,title,choice,start,end] of [
  ["supply","gacha-twilight-audio/a.mp3","茜空の飛行隊","B1",234359,1032662],
  ["sortie","gacha-use-audio/sortie.mp3","号令を待つ鼓動","C1",577650,1153650]
]){
  const audio=readFileSync(join(root,"preview",file));
  const version=createHash("sha256").update(audio).digest("hex").slice(0,12);
  writeFileSync(join(folder,id+".js"),'document.currentScript.audioData="'+audio.toString("base64")+'";\n');
  entries.push("  "+JSON.stringify(id)+": "+JSON.stringify({title,edition:"new",choice,start,end,version}));
}
const latamLoops = JSON.parse(read("preview/media/south-america-bgm/loops.json"));
for (const [id, source, title, edition] of [
  ["latam", "south-america", "カリブの貿易風", "new"],
  ["battle-latam", "battle-south-america", "熱砂のモンツァ・サルサ", "new"],
  ["boss-latam", "boss-south-america", "アンデスの黒曜石", "new"],
  ["reserve-latam", "reserve-south-america-vocal", "紅太陽の誓歌（Sol de Fuego）", "vocal"],
]) {
  const {previewChoice: choice, rawFile, frames, sampleRate, pml, musloop} = latamLoops[source];
  assert.match(choice, /^[BC][1-9]\d*$/, id);
  assert.equal(sampleRate, 48000, id);
  const [start, end] = (choice.startsWith("B") ? pml : musloop)[Number(choice.slice(1)) - 1] ?? [];
  assert(Number.isInteger(start) && Number.isInteger(end) && start >= 0 && start < end && end <= frames, id);
  const encoded = readFileSync(join(root, "preview", rawFile)).toString("base64");
  const version = createHash("sha256").update(encoded).digest("hex").slice(0,12);
  writeFileSync(join(folder, id + ".js"), 'document.currentScript.audioData="' + encoded + '";\n');
  entries.push("  " + JSON.stringify(id) + ": " + JSON.stringify({title, edition, choice, start, end, version}));
}
registerOneShot("countdown-latam", join(folder, "countdown-latam.mp3"), "出撃の三拍（ラテン信号）", "new");
writeFileSync(join(root,"game/bgm-picks.js"),
  "// tools/game/build-yue2.mjs で生成。ループ位置は 48 kHz のサンプル番号。\nconst gameBgmPicks = {\n" + entries.join(",\n") + "\n};\n");
