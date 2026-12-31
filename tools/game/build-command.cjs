"use strict";

const {access, writeFile, mkdir} = require("node:fs/promises");
const {join} = require("node:path");
const {game, readCampaignMaps} = require("./browser.cjs");
const {buildRegionalFieldIndex} = require("./build-regional-fields.cjs");
const scenery = require("./scenery.json");

async function build() {
  const maps = await readCampaignMaps();
  const latam = new Map(buildRegionalFieldIndex(()=>{}).latam.map(field => [field.id, field]));
  const stages = maps.flatMap(map => map.stages.map(({id, name, number, region, boss, country, frontNumber, averageEnemyLevel, recruit, xp}) => {
    const field = country === "latam" && latam.get(id);
    const location = field ? [field.name] : scenery[country]?.[id];
    if (!location) throw new Error(name + "の背景が登録されていません");
    const [landmark, image = "scenery/" + country + "/" + id + ".webp"] = location;
    return {id, name, number, region, boss, country, frontNumber, averageEnemyLevel, recruit, xp, landmark, image};
  }));
  await Promise.all(stages.map(stage => access(join(game, "media", stage.image))));
  const recruits = new Set(stages.map(stage => stage.recruit));
  const roster = maps.flatMap(({country, assets}) => {
    // 未配置の系統も、門番の画像と旧セーブ用の台帳には残す。
    const guards = assets.gates.filter(g=>country!=="chiba" || (g.id>2 && !recruits.has(g.guard.id))).map(({guard}) => guard);
    if (country === "japan") guards.unshift(...assets.starters);
    return guards.map(({id, name, role, frame}) => ({id, name, country, role, frame}));
  });
  const data = {stages, roster, starters: maps[0].assets.starters.map(({id}) => id)};
  await mkdir(join(game, "media"), {recursive: true});
  for (const {country, assets} of maps) {
    const file = country === "japan" ? "units.png" : "units-" + country + ".png";
    await writeFile(join(game, "media", file), Buffer.from(assets.guardAtlas.split(",")[1], "base64"));
  }
  await writeFile(join(game, "command-data.js"), "const commandData = " + JSON.stringify(data) + ";\n");
}
build().catch(error => { console.error(error); process.exitCode = 1; });
