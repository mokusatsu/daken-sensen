"use strict";
const {test}=require("node:test");
const assert=require("node:assert/strict");
const {createHash}=require("node:crypto");
const path=require("node:path");
const fs=require("node:fs");
const {fieldMigrationBase}=require("./field-migration-review.cjs");

test("戦場の移行元は消えたファイルだけを一度ずつ照合する",t=>{
  const temp=path.resolve(__dirname,"../../.codex-temp");
  fs.mkdirSync(temp,{recursive:true});
  const root=fs.mkdtempSync(path.join(temp,"field-review-test-"));
  t.after(()=>fs.rmSync(root,{recursive:true,force:true}));
  const hash=text=>createHash("sha256").update(text).digest("hex");
  const save=(file,text)=>{
    const full=path.join(root,".codex-temp",file);
    fs.mkdirSync(path.dirname(full),{recursive:true});
    fs.writeFileSync(full,text);
  };
  const dir="game/regional-fields/", old=dir+"01.js",rev=dir+"japan-revisions/test.js",now=dir+"japan/1.js";
  const before={};
  for(const [key,data] of [[old,'"use strict";\n\n(() => {\n  original\n  key:"test"\n})();'],[rev,"revision"]]){
    save("grid35-original/"+key,data);
    before[key]={hash:hash(data)};
  }
  const after={[now]:{}};
  const lines=fieldMigrationBase(root,before,after)[now].lines;
  assert.equal(lines.filter(l=>l===hash("  original").slice(0,16)).length,1);
  assert.ok(lines.includes(hash("(() => {").slice(0,16)));
  assert.ok(lines.includes(hash('    key:"test"').slice(0,16)));
  assert.ok(lines.includes(hash("  revision").slice(0,16)));
  assert.ok(!lines.includes(hash("  changed").slice(0,16)));
  assert.ok(!before[now]);
  assert.throws(()=>fieldMigrationBase(root,before,{...after,[old]:{}}),/残存/);
  save("grid35-original/"+rev,"changed");
  assert.throws(()=>fieldMigrationBase(root,before,after),/不一致/);

  const trial="preview/overseas-fields/asia/3.js", sha256=hash("source");
  save("grid35-original/"+trial,"source");
  save("asset-review/"+hash("record")+".json",JSON.stringify({before:{[trial]:{hash:sha256}}}));
  const report="grid35-original/field-review/asia-3/result.json";
  save(report,JSON.stringify({key:"asia/3",sha256}));
  assert.equal(fieldMigrationBase(root,before,{[trial]:{}})[trial].hash,sha256);
  const prod="game/regional-fields/asia/3.js";
  assert.equal(fieldMigrationBase(root,before,{[prod]:{}})[prod].hash,sha256);
  assert.equal(fieldMigrationBase(root,before,{[trial]:{},[prod]:{}})[prod],undefined);
  const lf={hash:hash("a\nb"),lines:["a","b"]}, crlf={hash:hash("a\r\nb"),lines:["a","b"]};
  assert.equal(fieldMigrationBase(root,{file:lf},{file:crlf}).file,crlf);
  assert.equal(fieldMigrationBase(root,{file:lf},{file:{...crlf,lines:["b","a"]}}).file,lf);
  save(report,JSON.stringify({key:"asia/3",sha256,incomplete:true}));
  assert.throws(()=>fieldMigrationBase(root,before,{[trial]:{}}),/実戦検査/);
});
for(const country of ["africa","chiba"]) test(country+"の同番号の移設は開始時の実戦検査と照合し、変更行を残す",t=>{
  const root=fs.mkdtempSync(path.resolve(__dirname,"../../.codex-temp/africa-move-"));
  t.after(()=>fs.rmSync(root,{recursive:true,force:true}));
  const dir=path.join(root,".codex-temp/field-review/"+country+"-1");
  fs.mkdirSync(dir,{recursive:true});
  const p="preview/overseas-fields/"+country+"/1.js",q="game/regional-fields/"+country+"/1.js";
  const before={[p]:{hash:"old",lines:["a","b"]}},after={[q]:{hash:"new",lines:["a","c"]}};
  const save=changes=>fs.writeFileSync(path.join(dir,"result.json"),JSON.stringify({key:country+"/1",sha256:"old",...changes}));
  save({});
  assert.deepEqual(fieldMigrationBase(root,before,after)[q],before[p]);
  assert.equal(fieldMigrationBase(root,before,{...after,[p]:before[p]})[q],undefined);
  for(const changes of [{incomplete:true},{key:country+"/2"},{sha256:"different"}]){
    save(changes);
    assert.throws(()=>fieldMigrationBase(root,before,after),/実戦検査と不一致/);
  }
});
