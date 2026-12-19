"use strict";
// 図鑑の造形レシピから本編用の固定データを生成。実行時は本編素材のみを使う。
const fs=require("node:fs"),vm=require("node:vm"),assert=require("node:assert/strict");
const read=file=>fs.readFileSync(file,"utf8").replaceAll("\r","");
const env=vm.createContext({document:{currentScript:{src:""}}});
const run=code=>vm.runInContext(code,env);
for(const file of ["game/character-catalog","game/character-sprites","game/character-evolution","game/evolution-bodies","game/evolution-models",
  "preview/africa-forms","preview/series-b",...Array.from({length:10},(_,i)=>"preview/africa-"+String(i*5+1).padStart(2,"0")),
  "preview/super-form-motif-designs","preview/super-form-motif-models","preview/chiba-stone-catalog","preview/chiba-animation-plans"]) run(read(file+".js"));
const records=run(`(()=>{
  return CharacterCatalog.units.map(unit=>{
    const key=unit.sourceId??unit.id,stone=stoneCatalog[key-1];
    const model=key<=200 ? {type:unit.type} :
      (SeriesB.get(key)??AfricaForms.entries.get(key)).models[3];
    if(stone.names[0]!==unit.name) throw Error(unit.name);
    return {id:unit.id,key,style:ChibaAnimationPlans[key][0],recipe:model.recipe,type:model.type,voxelBounds:model.voxelBounds};
  });
})()`);
assert.equal(new Set(records.map(s=>s.key)).size,300);
fs.writeFileSync("game/chiba-models.js",read("preview/super-form-motif-designs.js")+"\n"+read("preview/super-form-motif-models.js")+"\nconst chibaModels = [\n"+records.map(s=>"  "+JSON.stringify(s)).join(",\n")+"\n];\n"+`function chibaModel(unit,renderer) {
  const data=chibaModels[unit.id-1];
  return data.key<=200 ? SuperMotifModels.model(unit,evolvedModel(unit,2,renderer.spriteFor(unit))) : {...unit,...data};
}
`);
const scripts=["chiba-stone-catalog.js","chiba-stone-renderer.js",...fs.readdirSync("preview/chiba-stones").filter(s=>s.endsWith(".js")).sort().map(s=>"chiba-stones/"+s)];
fs.writeFileSync("game/chiba-stones.js",scripts.map(s=>read("preview/"+s)).join("\n"));
const effects=["super-form-shell.js","chiba-evolution-effects.js"].map(s=>read("preview/"+s)).join("\n");
fs.writeFileSync("game/chiba-effects.js",effects.replaceAll("battleArt.camera.pitch",".44").replaceAll("battleArt.camera.heading","309"));
fs.copyFileSync("preview/media/bgm/chiba-stone-c.mp3","game/media/bgm/chiba-stone.mp3");
fs.copyFileSync("preview/chiba-crystal.wav","game/media/sfx/chiba-crystal.wav");

