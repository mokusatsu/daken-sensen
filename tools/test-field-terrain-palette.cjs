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

// 同じ素材でも斜面の向きで明暗が反転し、急斜面でも隣の素材の色を使わない。
const grid=scope.createFieldTerrainGrid(), center=4*grid.width+4;
assert.equal(grid.cell,3.5);
grid.ramp(0x111111);
const first=grid.ramp(0x606060,0x808080,0xa0a0a0);
grid.ramp(0xffffff);
const top=new Uint8Array(grid.area).fill(first+1);
for(const [rise,expected] of [[-12,first],[0,first+1],[12,first+2]]) {
  const height=new Uint8Array(grid.area);
  height[center+(rise<0?-2:2)]=Math.abs(rise);
  const renderer={projection:()=>({frameHalf:1,floor:1}),drawStack(_canvas,sprite){
    assert.equal(sprite.data[center],expected);
    return new Float32Array(1);
  }};
  scope.bakeFieldTerrain(renderer,{heading:309,pitch:.44},grid,0,height,top,12,()=>first);
  assert.equal(top[center],first+1);
}
assert.equal(scope.fieldSceneryResolution(.9),.5);
assert.equal(scope.fieldSceneryResolution(.03),.125);
assert.equal(scope.fieldSceneryResolution(2.7),1);
console.log("格子、斜面の陰影、素材の保持、景物の解像度を確認");
