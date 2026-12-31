"use strict";
const assert=require("node:assert/strict");
const {readFileSync}=require("node:fs");
const {runInNewContext}=require("node:vm");
const {stageVictoryXp,campaignStages,stageAvailable,frontUnlocked,allyLevelCap,bossWaveCount,victoryTickets,chibaSites,campaignEncounter,earnChibaStone}=require("../game/campaign.js");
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
for(const [country,cap] of Object.entries({japan:50,usa:70,eu:90,asia:130,chiba:130})){
  const front=country==="japan"?progress:progress[country]={};
  front.cleared=art.stages.filter(s=>s.country===country).map(s=>s.id);
  assert.equal(allyLevelCap(progress),cap);
}
assert(!frontUnlocked(progress,"latam"));
const [trained]=art.opening[1];
let stored={name:"test",progress:{...progress,revision:1,ticketBackfill:true,members:[trained],levels:{[trained]:160}}};
const savedLevel=runInNewContext(readFileSync(require.resolve("../game/campaign.js"),"utf8")+`
  const session=openCampaign();
  const effective=allyLevel(session.state.levels[trained],allyLevelCap(session.state));
  session.save();
  [effective,openCampaign().state.levels[trained]].join("/");
`,{
  trained,URL,URLSearchParams,location:{href:"https://example.test/game/formation.html?country=chiba"},
  document:{body:{dataset:{}}},history:{replaceState(){}},commandData:{roster:units,stages:art.stages},
  GamePlayers:{active:"test",get:()=>stored,put:(_,record)=>{stored=record;},tag(){}},
});
assert.equal(savedLevel,"130/160");
assert.equal(stored.progress.levels[trained],160);
assert.deepEqual(new Set([...chibaSites[1].stones,...chibaSites[2].stones]),new Set(art.opening[1]));
for(const stage of stages){
  const {id,name,enemies,recruit}=stage;
  const keys=chibaSites[id].stones;
  assert.equal(recruit,null,name);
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
const latam=art.stages.filter(stage=>stage.country==="latam");
assert.deepEqual(latam,campaignStages(require("./stage-map/latam-assets.json"),"latam"));
assert.equal(latam.length,35);
assert.equal(new Set(latam.map(stage=>stage.recruit)).size,35);
const africa=art.stages.filter(stage=>stage.country==="africa");
const increment=(africa.at(-1).averageEnemyLevel-africa[0].averageEnemyLevel)/(africa.length-1);
const enemyIds=stage=>stage.enemies.map(enemy=>enemy.id);
const commonWeaknesses=stage=>typeCodes.filter(type=>{
  const hits=enemyIds(stage).map(id=>multiplier(type,units[id-1].type));
  return hits.every(hit=>hit>=1)&&hits.filter(hit=>hit>=2).length>=3;
});
latam.forEach((stage,i)=>{
  assert.equal(stage.id,i+1);
  assert.equal(stage.number,298+i);
  assert.equal(stage.averageEnemyLevel,Math.round(5*(africa.at(-1).averageEnemyLevel+increment*(i+1)))/5);
  assert.equal(stage.enemies[0].id,stage.recruit);
  const former=stages.find(other=>other.enemies[0].id===stage.recruit);
  assert.ok(former,stage.name);
  assert.ok(commonWeaknesses(stage).some(type=>commonWeaknesses(former).includes(type)),stage.name);
  const enemies=enemyIds(stage);
  assert.equal(new Set(enemies).size,5,stage.name);
  assert.equal(enemies.filter(id=>enemyIds(former).includes(id)).length,1,stage.name);
  for(const other of [...stages,...latam.slice(0,i)])
    assert.ok(enemies.filter(id=>enemyIds(other).includes(id)).length<=2,
      `${stage.name} / ${other.name}: 随伴の組み合わせが重複`);
});
assert.deepEqual(latam.filter(stage=>stage.boss).map(stage=>[stage.id,bossWaveCount(stage)]),[[5,1],[8,2],[10,2],[14,3],[27,3],[35,4]]);
const before=latam.slice(0,-1).map(stage=>stage.id);
assert.equal(victoryTickets(latam.at(-1),before,35,true),10);
assert(stageAvailable(latam,1,[...before,35]));
progress.chiba.cleared=[];
progress.africa={cleared:africa.slice(0,-1).map(stage=>stage.id)};
assert(!frontUnlocked(progress,"latam"));
assert.equal(allyLevelCap(progress),130);
progress.africa.cleared.push(africa.at(-1).id);
assert(frontUnlocked(progress,"latam"));
assert.equal(allyLevelCap(progress),160);
console.log("千葉54拠点の解放・報酬と、中南米35拠点の解放・敵レベル・共通上限を確認");
