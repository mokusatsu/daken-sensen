const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const scope = vm.createContext({document:{createElement:()=>({})}});
for (const file of ["field-terrain.js", "landscape.js"]) {
  vm.runInContext(fs.readFileSync(path.join(__dirname, "../game/regional-fields", file), "utf8"), scope);
}
const makeGrid = scope.createFieldTerrainGrid;
scope.createFieldTerrainGrid = () => ({...makeGrid(), half:4, width:9, area:81});

for (const materialCount of [28, 29]) {
  const colors = {ground:"#889966", rock:"#998877"};
  // snow, sand, haze の3色が描画時に加わる。最後の舗装に9段階の陰影を割り当てる。
  for (let i=Object.keys(colors).length+3; i<materialCount; i++) {
    colors["paving"+i] = "#315e7c";
  }
  const material = Object.keys(colors).at(-1);
  const features = [{shape:"area", points:[[-50,-50],[50,-50],[50,50],[-50,50]], material, level:35}];
  let sprite;
  const renderer = {
    projection:()=>({frameHalf:1, floor:1}),
    drawStack(_canvas, terrain) { sprite=terrain; return new Float32Array(1); },
  };
  const terrain = scope.createJapanLandscape(renderer, {heading:309, pitch:.44}, {base:"land", colors, features}, 1);
  assert.equal(terrain.materialAt(500,0), material);
  const center = 4*9+4;
  const firstShade = 1+9*(materialCount-1);
  for (const z of [0, 10]) {
    const index = sprite.data[z*sprite.area+center];
    assert.ok(index>=firstShade && index<firstShade+9, `素材${materialCount}・高さ${z}の色番号 ${index}`);
    assert.ok(sprite.pixelColors[index]);
  }
  assert.equal(sprite.data.BYTES_PER_ELEMENT, materialCount===28?1:2);
}
console.log("地形の28素材・29素材で天面と側面のパレットを確認");
