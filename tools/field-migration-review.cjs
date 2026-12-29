"use strict";

const fs = require("node:fs");
const path = require("node:path");
const {createHash} = require("node:crypto");
const hash = data => createHash("sha256").update(data).digest("hex");

// 戦場を単一ファイルに統合したときの比較元。審査の開始記録は書き換えない。
function fieldMigrationBase(root, before, after) {
  const dir = path.join(root, ".codex-temp", "grid35-original");
  const read = file => fs.readFileSync(path.join(dir,file));
  const result = {...before};
  // 同じ番号の試作が消え、作業開始時の内容が実戦検査と一致した場合だけ移設元にする。
  for (const file of Object.keys(after)) {
    const [,country,id] = /^game\/regional-fields\/(africa|chiba)\/([1-9]\d?)\.js$/.exec(file) ?? [];
    if (!id || before[file]) continue;
    const source = "preview/overseas-fields/"+country+"/"+id+".js";
    if (!before[source] || after[source]) continue;
    const report = JSON.parse(fs.readFileSync(path.join(root,".codex-temp","field-review",country+"-"+id,"result.json"),"utf8"));
    if (report.incomplete || report.key !== country+"/"+id || report.sha256 !== before[source].hash)
      throw Error("移行前の実戦検査と不一致 " + source);
    result[file] = before[source];
  }
  const prefix = "game/regional-fields/";
  const consumed = new Set();
  function original(file) {
    const data = read(file);
    if (before[file]?.hash !== hash(data) || after[file] || consumed.has(file))
      throw Error("統合元の不一致、残存または重複 " + file);
    consumed.add(file);
    return data.toString("utf8");
  }

  for (const file of Object.keys(after)) {
    const match = /^game\/regional-fields\/japan\/([1-9]\d?)\.js$/.exec(file);
    if (!match || before[file]) continue;
    const base = original(prefix + match[1].padStart(2,"0") + ".js");
    const key = /\bkey\s*:\s*["']([a-z]+)["']/.exec(base)?.[1];
    if (!key) throw Error("統合元の都道府県キーがありません " + file);
    const sources = [];
    if (key === "okinawa" || key === "kagoshima")
      sources.push(original(prefix+key+"-terrain.js"),original(prefix+key+"-field.js"));
    sources.push(base,original(prefix+"japan-revisions/"+key+".js"));
    // 元の即時関数をそのまま外枠に使い、本文だけが一段深くなる。
    // 開始直後の空白は統合時に除かれた。モデルの数値や文字列は変換しない。
    const lines = sources.flatMap(src=>{
      const rows=src.split(/\r?\n/);
      const wrapped=src===base && /^"use strict";\s*\(\(\)\s*=>\s*\{/.test(src) && /\}\)\(\);\s*$/.test(src);
      const opening=wrapped ? rows.findIndex(line=>line.trim()==="(() => {") : -1;
      const first=opening<0 ? -1 : rows.findIndex((line,i)=>i>opening && line.trim());
      return rows.map((line,i)=>{
        if (src===base && (i===0 || i===opening || (wrapped && line==="})();"))) return hash(line).slice(0,16);
        return hash("  "+(i===first ? line.trimStart() : line)).slice(0,16);
      });
    });
    result[file] = {lines};
  }

  // 長期セッションでは、開始後に制作済みになった試作もある。
  // 保存した原本・移行前の実戦検査・別途記録済みの開始ハッシュが一致する場合だけ使う。
  const moves = new Map();
  for (const file of Object.keys(after)) {
    if (before[file] || !/^game\/regional-fields\/asia\/[1-9]\d?\.js$/.test(file)) continue;
    const source = file.replace(prefix,"preview/overseas-fields/");
    if (!after[source]) moves.set(source,file);
  }
  const missing = [...Object.keys(after),...moves.keys()].filter(file=>!before[file] && /^preview\/overseas-fields\/asia\/[1-9]\d?\.js$/.test(file));
  if (missing.length) {
    const records = path.join(root,".codex-temp","asset-review");
    for (const name of fs.readdirSync(records)) {
      if (!/^[a-f0-9]{64}\.json$/.test(name)) continue;
      const saved = JSON.parse(fs.readFileSync(path.join(records,name),"utf8")).before;
      if (!missing.every(file=>saved?.[file]?.hash===hash(read(file)))) continue;
      for (const file of missing) {
        const id = path.basename(file,".js");
        const report = JSON.parse(read("field-review/asia-"+id+"/result.json"));
        const bytes = read(file);
        if (report.incomplete || report.key!=="asia/"+id || report.sha256!==hash(bytes))
          throw Error("移行前の実戦検査と不一致 " + file);
        result[file] = {hash:hash(bytes), lines:bytes.toString("utf8").split(/\r?\n/).map(line=>hash(line).slice(0,16))};
      }
      break;
    }
    if (missing.some(file=>!result[file])) throw Error("試作の移行前原本を開始記録と照合できません");
  }
  for (const [source,target] of moves) result[target] = result[source];
  // 改行だけの差で changedLines が全行を再提出するのを防ぐ。
  for (const [file,current] of Object.entries(after)) {
    const previous = result[file];
    if (!previous?.hash || !previous.lines || !current.lines || previous.hash === current.hash) continue;
    if (current.lines.length === previous.lines.length &&
        current.lines.every((line,i) => line === previous.lines[i])) result[file] = current;
  }
  console.log("移行前の照合　日本の統合元 "+consumed.size+" ファイル、追加の試作原本 "+missing.length+" 面");
  return result;
}
module.exports = {fieldMigrationBase};
