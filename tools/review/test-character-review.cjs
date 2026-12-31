"use strict";

const assert = require("node:assert/strict");
const {test} = require("node:test");
const fs = require("node:fs");
const path = require("node:path");
const review = require("./character-review.cjs");
const read = file=>fs.readFileSync(path.resolve(__dirname,"../..",file),"utf8");

test("図鑑文は形態・系統をまたいで照合し、造形説明の転記も拾う",()=>{
  const rows=[
    {id:1,texts:["灯りを消す。","舟をこぐ","朝の鐘","港の猫"],looks:["紺の帽子"]},
    {id:2,texts:["港の猫！","紺の帽子","雪を待つ","雪を待つ。"],looks:["紺の帽子"]}
  ];
  const {duplicates,descriptions}=review.inspectText(rows);
  assert.equal(duplicates.length,2);
  assert.equal(descriptions.length,1);
});

test("異なる部品の前後への複製・大型立体の反転・色と位置だけの変更",()=>{
  const back="b 0 -10 5 7 4 3 2 red;e 1 -10 8 6 3 2 sky;l 2 -10 9 2 -10 23 1 tan";
  const front="b 0 4 5 7 4 3 2 red;e 1 4 8 6 3 2 sky;l 2 4 9 2 4 23 1 tan";
  const mirrored=["t 0 0 2 42 26 8 0.8 gold"];
  for(const x of [4,10,16,22]) for(const sign of [-1,1]) mirrored.push("e "+x*sign+" 1 9 3 5 7 wood");
  const rows=[{id:1,geometry:{back,front}},{id:2,geometry:{back:mirrored.join(";")}},
    {id:3,geometry:{back}},{id:4,geometry:{back:front.replace("red","blue")}}];
  const issues=review.structure(rows,new Set([1,2,4])).join("\n");
  assert.match(issues,/前後の複合部品/);
  assert.match(issues,/左右反転/);
  assert.match(issues,/ID4 と ID3/);
});

test("共通造形の割り当てと、割り当てを変えない共通処理を区別する",()=>{
  const readPose=file=>file.endsWith("stories.js")?
    'const SuperFormStories={2:["beam"],3:["beam"],4:["beam"]};':
    'const SuperFormModels=(()=>{const profiles={beam:{sections:["b 0 0 1 3 6 1 2 main"]}},individual={}; return {model};})();';
  const changed=new Set(["preview/super-form-models.js"]);
  assert.throws(()=>review.prepare(changed,{},readPose),/共通造形 1種類を3体/);
  const state=review.baseline(Object.fromEntries(review.sources.map(f=>[f,true])),
    f=>changed.has(f)||f.endsWith("stories.js")?readPose(f):read(f));
  assert.deepEqual(review.prepare(changed,state,readPose),{"文章":[],"モデル":[]});
});

test("本編の全形態の文章と実際の造形レシピ",()=>{
  const rows=review.load();
  assert.equal(rows.length,300);
  assert.equal(rows.flatMap(r=>r.texts).length,1200);
  assert.deepEqual(review.inspectText(rows),{duplicates:[],descriptions:[]});
  assert.deepEqual(review.structure(rows,new Set(rows.map(r=>r.id))),[]);
});

test("第3形態の突起の削除と顔面の上書きが重なった場合に止める",()=>{
  const game="game/chiba-models.js";
  const old=read(game).replace(/(^  69: \{.*$)/m,
    '$1\n    omitBodyParts:["l deep","a steel"],\n    faceSurface:"e 0 21 18 13 6 10 foam",');
  const state=review.baseline({[game]:true,"game/character-catalog.js":true,"game/character-evolution.js":true});
  assert.throws(()=>review.prepare(new Set([game]),state,file=>file===game?old:read(file)),/ID69.*顔/);
});
