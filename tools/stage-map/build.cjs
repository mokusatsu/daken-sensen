const assert = require("node:assert/strict");
const {execFileSync} = require("node:child_process");
const {mkdir, readFile, writeFile} = require("node:fs/promises");
const {resolve} = require("node:path");
const {parseArgs} = require("node:util");
const configs = {
  ...require("./maps.json"),
  eu: require("./eu.json"),
  asia: require("./asia.json"),
  africa: require("./africa.json"),
  chiba: require("./chiba.json"),
  "south-america": require("./south-america.json"),
};
const {prepareGeometry} = require("./geometry.cjs");
const {bake} = require("./bake.cjs");
const {campaignCountries} = require("../../game/campaign.js");
const latam = {...configs["south-america"], previewOnly: false,
  note: "南米からカリブ海を経て、中米を北上しメキシコへ進みます。"};
configs.latam = latam;

const root = resolve(__dirname, "../..");
const game = resolve(root, "game");
const loadJson = async file => JSON.parse(await readFile(file, "utf8"));
const escapeHtml = text => String(text).replace(/[&<>"]/g, char =>
  ({"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;"})[char]);
const mapFile = id => id + "-stage-map.html";

function markup(country, config, template, assets) {
  const credits = [
    ["境界の原典　" + config.boundary.name, config.boundary.url],
    ["境界データの配布元", config.boundary.intermediate],
    ["標高の原典　" + config.elevation.name, config.elevation.url],
  ].filter(([, url]) => url).map(([label, url]) => '<a href="' + escapeHtml(url) + '">' + escapeHtml(label) + "</a>").join("\n    ");
  const description = config.areaName + "の境界と主な島を簡略化し、標高は" +
    config.projection.elevationStepMetres + "m刻みで段差を強調しています。" +
    (config.regions.some(region => region.inset) ? " アラスカとハワイは別縮尺です。" : "");
  const replacements = {
    COUNTRY: country,
    CHIBA: country==="chiba" ? '<script src="character-sprites.js"></script><link rel="stylesheet" href="chiba-library.css"><script src="chiba-stones.js"></script><script src="chiba-library.js"></script>' : "",
    FIELD_INDEX: country === "japan" ? '<script src="regional-fields/index.js"></script>' : "",
    TITLE: escapeHtml(config.title),
    AREA: escapeHtml(config.areaName),
    COUNT: assets.areas.length,
    MAP_DESCRIPTION: escapeHtml([description, config.note].filter(Boolean).join(" ")),
    CREDITS: credits,
    MAP_ASSETS: JSON.stringify(assets).replace(/</g, "\\u003c"),
  };
  return template.replace(/%%([A-Z_]+)%%/g, (token, name) => {
    assert(Object.hasOwn(replacements, name), "Unknown template field " + token);
    return replacements[name];
  });
}

async function reservedGuards(config) {
  if (!config.excludeAtlas) return [];
  const country = config.excludeAtlas.split("-")[0];
  const data = await loadJson(resolve(__dirname, country + "-assets.json"));
  return data.gates.map(({guard}) => guard.id);
}

async function main() {
  const {positionals, values} = parseArgs({
    allowPositionals: true,
    options: {campaign: {type: "boolean"}, cached: {type: "boolean"}, "out-dir": {type: "string"}, python: {type: "string"}, playwright: {type: "string"}, browser: {type: "string"}},
  });
  const [country] = positionals;
  if (positionals.length !== 1 || !Object.hasOwn(configs, country)) {
    throw new Error("使い方: node tools/stage-map/build.cjs " + Object.keys(configs).join("|"));
  }
  const config = configs[country];
  let guardIds;
  if (config.guardSources) guardIds = Object.fromEntries(config.guardSources.map((id,i)=>[i+1,id]));
  if (config.guardIds) {
    assert.equal(Object.keys(config.guardIds).length, Object.keys(config.countries).length);
    guardIds = Object.fromEntries(Object.entries(config.countries).map(([code, [id]]) => {
      const guardId = config.guardIds[code];
      assert(Number.isInteger(guardId) && guardId >= 201 && guardId <= 300, code + " の門番が追加100体に含まれていません");
      return [id, guardId];
    }));
  }
  if (config.previewOnly && values.campaign) throw new Error(config.title + "はデモ専用です。");
  const preview = country !== "latam" && (config.previewOnly || Boolean(config.countries)) && !values.campaign;
  const guardUnitIds = country === "latam" ? require("./latam-guards.json") : null;
  if (guardUnitIds) assert.equal(new Set(guardUnitIds).size, Object.keys(config.countries).length);
  const sourceCountry = country === "latam" ? "south-america" : country;
  const output = resolve(values["out-dir"] ?? (preview ? resolve(root, "preview") : game));
  const work = resolve(root, ".codex-temp/stage-maps", sourceCountry);
  const playwright = values.playwright ? resolve(values.playwright) : require.resolve("playwright", {
    paths: [resolve(root, ".codex-temp/stage-map-runtime"), __dirname],
  });
  const executablePath = values.browser ? resolve(values.browser) : undefined;
  const {chromium} = require(playwright);
  const runSources = command => {
    execFileSync(values.python ?? "python", ["-B", resolve(__dirname, "sources.py"), sourceCountry, command],
      {cwd: root, stdio: "inherit"});
  };
  if (!values.cached) runSources("boundaries");
  const borders = await loadJson(resolve(work, "boundaries.json"));
  const geometry = prepareGeometry(config, borders.shapes);
  assert(geometry.areas.some(area => area.id === config.initialStage));
  if (!values.cached) {
    await writeFile(resolve(work, "geometry.json"), JSON.stringify(geometry));
    runSources("elevation");
  }
  const dem = await loadJson(resolve(work, "elevations.json"));
  const excludedIds = await reservedGuards(config);
  if (!preview && config.countries) {
    const previous = campaignCountries.slice(0, campaignCountries.indexOf(country));
    for (const key of previous) {
      const assets = await loadJson(resolve(__dirname, key + "-assets.json"));
      excludedIds.push(...assets.gates.map(({guard}) => guard.id));
    }
  }
  const template = await readFile(resolve(__dirname, preview ? "preview-map.template.html" : "map.template.html"), "utf8");

  process.chdir(work);
  const browser = await chromium.launch({executablePath, artifactsDir: work, headless: true});
  let result;
  try {
    const page = await browser.newPage({offline: true, viewport: {width: 1200, height: 820}});
    await page.goto("about:blank");
    await page.addScriptTag({path: resolve(game, "character-catalog.js")});
    await page.addScriptTag({path: resolve(game, "character-sprites.js")});
    if (guardIds && preview) {
      await page.addScriptTag({path: resolve(game, "character-evolution.js")});
      for (const name of ["africa-forms", "series-b", "africa-01", "africa-06", "africa-11", "africa-16", "africa-21",
        "africa-26", "africa-31", "africa-36", "africa-41", "africa-46"]) {
        await page.addScriptTag({path: resolve(root, "preview", name + ".js")});
      }
    }
    result = await bake(page, {
      ...geometry, preserveAnchors: preview || Boolean(config.countries || config.municipalIds), seedNumber: config.seed,
      starterIds: config.starterIds, excludedIds, guardIds, guardUnitIds, preview, elevations: dem.images,
    });
  } finally {
    await browser.close();
  }
  const {regions, projection, areas} = geometry;
  const guards = new Set(result.gates.map(entry => entry.guard.id));
  assert.equal(guards.size, areas.length);
  assert([...(country==="chiba" ? [] : config.starterIds), ...excludedIds].every(id => !guards.has(id)));
  const land = result.sheets.reduce((sum, {land}) => sum + land, 0);
  const missing = result.sheets.reduce((sum, {missing}) => sum + missing, 0);
  console.log("標高の取得率", (100 * (1 - missing / land)).toFixed(2) + "%");
  for (const [index, item] of result.sheets.entries()) {
    assert(item.land > 0 && item.maxBand > 0, regions[index].name + " の標高層がありません");
    console.log(regions[index].name, "最高層", item.maxBand, "未取得セル", item.missing + "/" + item.land);
  }
  assert(land && missing / land < .035, "標高サンプルの未取得率が3.5%を超えています");
  const source = {...config.boundary, sha256: borders.sha256};
  const elevationSource = {...config.elevation, sha256: dem.sha256};
  const areaCodeKey = country === "japan" ? "prefectureCodes" : "areaCodes";
  const manifest = {
    source, elevationSource, projection,
    packing: "PNGは足元から上面へ左から順に並ぶ。sliceSizeごとに切り出し、地方ごとのworldOriginで重ねる。",
    regions: regions.map(({id, name, ids, origin, size, inset, focus}) => ({
      name, file: id + ".png", [areaCodeKey]: ids, worldOrigin: origin, sliceSize: size,
      ...(inset ? {inset: true, viewBounds: focus} : {}),
    })),
  };
  const assets = {
    projection, gates: result.gates, starters: result.starters, guardAtlas: result.guardAtlas,
    initialStage: config.initialStage, regionOrder: config.regionOrder,
    areas: areas.map(({id, name, anchor}) => ({id, name, anchor})),
    regions: regions.map(({id, name, ids, origin, size, focus, inset}, i) => {
      const {sheet, index, maxBand} = result.sheets[i];
      return {id, name, ids, origin, size, focus, inset, sheet, index, maxBand};
    }),
  };
  // LATAM embeds the sheets in the map data; its unchanged loose PNGs already exist in the preview.
  if (country !== "latam" || values["out-dir"]) {
    const folder = resolve(output, country + "-map-sprites");
    await mkdir(folder, {recursive: true});
    await Promise.all(regions.map(({id}, i) =>
      writeFile(resolve(folder, id + ".png"), Buffer.from(result.sheets[i].sheet.split(",")[1], "base64"))));
    await writeFile(resolve(folder, "manifest.json"), JSON.stringify(manifest, null, 2) + "\n");
  }
  const emitHtml = preview || values["out-dir"];
  const target = emitHtml ? resolve(output, mapFile(country)) : resolve(__dirname, country + "-assets.json");
  await writeFile(target, emitHtml ? markup(country, config, template, assets) : JSON.stringify(assets) + "\n");
  console.log(config.title, areas.length + "面", regions.length + "組の積層PNG", target);
}

if (require.main === module) main().catch(error => { console.error(error); process.exitCode = 1; });
module.exports = {markup, latam};
