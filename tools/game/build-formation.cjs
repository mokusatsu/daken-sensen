const assert = require("node:assert/strict");
const {readFile, writeFile} = require("node:fs/promises");
const {resolve} = require("node:path");
const {units, roles, types} = require("../../game/character-catalog.js");
const {makeCard} = require("../battle-engine.cjs");
const {game, readCampaignRoster, writeScreen, inlineJson} = require("./browser.cjs");

async function build() {
  const [{starters, rewards}, template] = await Promise.all([
    readCampaignRoster(),
    readFile(resolve(__dirname, "formation.template.html"), "utf8"),
  ]);
  assert([...starters, ...rewards.map(reward=>reward.id)].every(id=>units[id-1]?.id===id));
  assert.equal(new Set([...starters, ...rewards.map(reward => reward.id)]).size, starters.length + rewards.length);

  const places = new Map(rewards.map(reward => [reward.id, reward.place]));
  const ids = new Set([...starters, ...places.keys(), ...units.map(unit => unit.id)]);
  const cards = Array.from(ids, id => {
    const unit = units[id - 1];
    const [role, ratings] = roles[unit.role];
    const {hp, power, cost} = makeCard({ratings, role: unit.role});
    return {id, name: unit.name, role, flavor: unit.flavor, types: unit.type.map(code => types[code].slice(0, 3)),
      source: places.get(id) ?? "", hp, power, cost};
  });
  const data = {starters, cards, experience: 420};
  await writeFile(resolve(game, "formation-data.js"), "const formationData = " + inlineJson(data) + ";\n");
  if (!process.argv.includes("--main-only")) await writeScreen("formation", template);
  console.log("部隊編成", data.cards.length, "系統");
}

build().catch(error => { console.error(error); process.exitCode = 1; });
