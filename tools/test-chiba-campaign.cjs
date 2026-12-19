"use strict";
const assert=require("node:assert/strict");
const {stageVictoryXp,campaignStages,stageAvailable,frontUnlocked,allyLevelCap,chibaSites,campaignEncounter,earnChibaStone}=require("../game/campaign.js");
const {units,typeCodes,multiplier}=require("../game/character-catalog.js");
const art=require("../game/battle-art.js");
const stages=campaignStages(require("./stage-map/chiba-assets.json"),"chiba");
assert.deepEqual(stages,art.stages.filter(stage=>stage.country==="chiba"));
assert.equal(stages.length,54);
const progress={cleared:[],stones:[]};
assert(!frontUnlocked(progress,"chiba"));
progress.cleared.push(12);
assert(frontUnlocked(progress,"chiba"));
assert.equal(allyLevelCap(progress),30);
for(const cleared of [[],[1],[2],[1,2],[2,1]]) {
  const open=stages.filter(s=>stageAvailable(stages,s.id,cleared));
  assert.deepEqual(open,cleared.length===2?stages:stages.slice(0,2));
}
for(const [country,cap] of Object.entries({japan:50,usa:70,eu:90,asia:130,africa:160})){
  const front=country==="japan"?progress:progress[country]={};
  front.cleared=art.stages.filter(s=>s.country===country).map(s=>s.id);
  assert.equal(allyLevelCap(progress),cap);
}
assert.deepEqual(new Set([...chibaSites[1].stones,...chibaSites[2].stones]),new Set(art.opening[1]));
assert.deepEqual(new Set([...art.opening[1],...art.stages.map(s=>s.recruit).filter(Boolean)]),new Set(units.map(u=>u.id)));
for(const stage of stages){
  const {id,name,enemies,recruit}=stage;
  const keys=chibaSites[id].stones;
  assert.equal(recruit===null,id<=2,name);
  assert(id<=2?keys.length===4-id:[5,6].includes(keys.length));
  assert.equal(new Set(enemies.map(e=>e.id)).size,5,name);
  assert(typeCodes.some(t=>{
    const hits=enemies.map(e=>multiplier(t,units[e.id-1].type));
    return hits.every(hit=>hit>=1)&&hits.filter(hit=>hit>=2).length>=3;
  }),name);
  for(let wins=0;wins<=keys.length;wins++){
    const level=(id<=2?50:100)+10*wins;
    const encounter=campaignEncounter(stage,progress);
    const xp = name === '千葉市' || name === '市原市' ? 3000 : 7000;
    assert.equal(encounter.xp,xp,name);
    assert.equal(stageVictoryXp(encounter),xp,name);
    assert.equal(encounter.averageEnemyLevel,level,name);
    assert(encounter.enemies.every(e=>e.level===level),name);
    const remaining=keys.filter(k=>!progress.stones.includes(k));
    assert.equal(earnChibaStone(progress,id,()=>.999),remaining.at(-1)??null,name);
  }
  assert.equal(campaignEncounter(stage,progress).averageEnemyLevel,(id<=2?50:100)+10*keys.length);
}
assert.deepEqual(new Set(progress.stones),new Set(units.map(u=>u.sourceId??u.id)));
console.log("千葉54拠点の解放・攻略XP・敵編成・石300種の抽選とレベル上限を確認");
