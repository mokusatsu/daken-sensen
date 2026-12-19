const assert = require("node:assert/strict");
const {mkdir, readFile, writeFile} = require("node:fs/promises");
const {resolve} = require("node:path");
const {root, game, readCampaignRoster, withPreviewPage, writeScreen, inlineJson} = require("./browser.cjs");
const camera = {pitch: .44, heading: 309};

async function main() {
  const [{starters, stages}, template, engine, typingEngine, typingRules, review, view] = await Promise.all([
    readCampaignRoster(),
    readFile(resolve(__dirname, "battle.template.html"), "utf8"),
    readFile(resolve(root, "tools/battle-engine.cjs"), "utf8"),
    readFile(resolve(root, "tools/typing/romaji-engine.cjs"), "utf8"),
    readFile(resolve(root, "tools/typing/romaji-rules-v1.json"), "utf8"),
    readFile(resolve(__dirname, "battle-review.js"), "utf8"),
    readFile(resolve(__dirname, "battle-view.js"), "utf8"),
  ]);
  const pagesOnly = process.argv.includes("--pages-only");
  const newUnitsOnly = process.argv.includes("--new-units-only");
  assert(!(pagesOnly && newUnitsOnly));
  const previous = newUnitsOnly ? require("../../game/battle-art.js") : null;
  const data = pagesOnly ? require("../../game/battle-art.js") : await withPreviewPage("battle", async page => {
    await page.addScriptTag({path: resolve(game, "character-catalog.js")});
    await page.addScriptTag({path: resolve(game, "character-sprites.js")});
    await page.addScriptTag({path: resolve(game, "fort-collapse.js")});
    await page.addScriptTag({path: resolve(game, "character-evolution.js")});
    await page.addScriptTag({path: resolve(game, "evolution-bodies.js")});
    await page.addScriptTag({path: resolve(game, "evolution-models.js")});
    return page.evaluate(({starters, stages, camera, existingIds}) => {
      const {units, roles, types, typeCodes, multiplier} = CharacterCatalog;
      const {drawStack, sculpt, spriteFor, bakeClips, attackCycles, motionFps} = createCharacterSprites(camera.pitch);
      const headingFor = team => (camera.heading + team * 180) % 360;
      const opening = [[107, 69, 99, 2, 41], starters];
      const presets = [
        {id: "starters", label: "初期編成", ids: starters},
        {id: "gate", label: "草丘の守備隊", ids: opening[0]},
        {id: "rush", label: "速攻・連打", ids: [141, 23, 11, 9, 16]},
        {id: "guard", label: "防壁・狙撃", ids: [41, 1, 13, 7, 69]},
        {id: "area", label: "範囲・妨害", ids: [141, 3, 70, 54, 23]},
        {id: "siege", label: "重前衛・大技", ids: [141, 3, 18, 19, 16]},
      ];
      const sheet = document.createElement("canvas");
      const ctx = sheet.getContext("2d");
      const atlases = {};
      const tiles = [];
      let atlasId = 0;

      function startAtlas(id) {
        atlasId = id;
        tiles.length = 0;
      }

      function pack(pose, heading) {
        const scratch = document.createElement("canvas");
        drawStack(scratch, pose, heading);
        const frame = [0, 0, scratch.width, scratch.height, pose.frameHalf, pose.floor, atlasId];
        tiles.push({scratch, frame});
        return frame;
      }

      function finishAtlas() {
        const width = Math.max(...tiles.map(tile => tile.scratch.width));
        const height = Math.max(...tiles.map(tile => tile.scratch.height));
        const columns = Math.ceil(Math.sqrt(tiles.length));
        sheet.width = columns * width;
        sheet.height = Math.ceil(tiles.length / columns) * height;
        for (const [i, {scratch, frame}] of tiles.entries()) {
          frame[0] = i % columns * width;
          frame[1] = Math.floor(i / columns) * height;
          ctx.drawImage(scratch, frame[0], frame[1]);
        }
        atlases[atlasId] = sheet.toDataURL("image/png");
      }

      function packModel(unit) {
        const clips = bakeClips(unit);
        return {
          portrait: pack(spriteFor(unit), 337),
          poses: [0, 1].map(team => ({
            idle: pack(clips.idle[0], headingFor(team)),
            walk: clips.walk.map(frame => pack(frame, headingFor(team))),
            attack: clips.attack.map(frame => pack(frame, headingFor(team))),
          })),
          frontPortrait: pack(spriteFor(unit), 0),
        };
      }
      const cards = units.filter(unit => !existingIds.includes(unit.id)).map(unit => {
        const [roleName, ratings] = roles[unit.role];
        const profile = attackCycles[unit.role][1];
        startAtlas(unit.id);
        const card = {
          id: unit.id, name: unit.name, type: unit.type, role: unit.role, roleName, ratings, frames: profile.length,
          impactFrames: profile.flatMap((pose, frame) => pose[3] === 1 ? [frame] : []),
          ...packModel(unit),
        };
        finishAtlas();
        const sheetId = "e" + unit.id;
        startAtlas(sheetId);
        card.evolutions = CharacterEvolution.lines[unit.id - 1].levels.map((fromLevel, index) => {
          const model = evolvedModel(unit, index + 1, spriteFor(unit));
          return {name: model.name, fromLevel, ...packModel(model)};
        });
        finishAtlas();
        return card;
      });
      startAtlas(0);
      const forts = battleFortRecipes.map((recipe, team) => pack(sculpt(recipe), headingFor(team)));
      finishAtlas();
      const names = Object.fromEntries(typeCodes.map(code => [code, types[code].slice(0, 3)]));
      const matchups = Object.fromEntries(typeCodes.map(code => [code,
        Object.fromEntries(typeCodes.map(defender => [defender, multiplier(code, [defender])]))]));
      return {opening, presets, cards, forts, names, matchups, camera, stages, fps: motionFps, atlases};
    }, {
      camera, starters, stages, existingIds: previous?.cards.map(card => card.id) ?? [],
    });
  });
  assert.deepEqual(data.opening.map(army => army.length), [5, 5]);
  if (!pagesOnly) {
    await mkdir(resolve(game, "media/evolution/battle"), {recursive: true});
    for (const card of data.cards) {
      for (const key of [card.id, "e" + card.id]) {
        const file = "media/evolution/battle/" + key + ".png";
        await writeFile(resolve(game, file), Buffer.from(data.atlases[key].split(",")[1], "base64"));
        data.atlases[key] = file;
      }
    }
  }
  if (previous) {
    data.cards = previous.cards.concat(data.cards);
    data.atlases = {...previous.atlases, ...data.atlases};
  }
  assert.equal(data.cards.length, require("../../game/character-catalog.js").units.length);
  assert.equal(new Set(data.cards.map(card => card.role)).size, 10);
  assert(data.cards.every(card => card.poses.every(pose => pose.walk.length === 6 &&
    pose.attack.length === card.frames) && card.frames <= 24 && card.impactFrames.length));
  data.stages = stages;
  const {lanes,laneSpacing,forts,homes}=require("../battle-engine.cjs").rules;
  data.fieldLayout={lanes,laneSpacing,forts,homes};
  await writeFile(resolve(game, "battle-art.js"), "const battleArt = " + inlineJson(data) + ";\nif (typeof module !== 'undefined') module.exports = battleArt;\n");
  if (!process.argv.includes("--main-only")) await writeScreen("battle", template, {
    SIMULATION: engine.trimEnd(), BATTLE_REVIEW: review.trimEnd(), VIEW: view.trimEnd(),
    TYPING_ENGINE: typingEngine.trimEnd(), TYPING_RULES: inlineJson(JSON.parse(typingRules)),
  });
  console.log("拠点戦・模擬戦", data.cards.length, "系統");
}

main().catch(error => { console.error(error); process.exitCode = 1; });
