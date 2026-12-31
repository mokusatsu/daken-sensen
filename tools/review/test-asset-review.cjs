"use strict";

const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const {execFileSync} = require("node:child_process");
const {test} = require("node:test");
const {compare} = require("./asset-independence.cjs");

function independent(options, verdict="pass", change=()=>{}) {
  const body = JSON.parse(options.body);
  assert.equal(body.model,"gpt-6-luna");
  assert.equal(body.store,false);
  assert.equal(body.text.format.strict,true);
  assert.doesNotMatch(options.body,/fixture-only|既存の変更|probability|previous_response_id|game\/new.js/);
  const observations = body.input[0].content.slice(1).filter(x=>x.type==="input_text").map(x=>{
    const {id} = JSON.parse(x.text);
    return {id,structure:"観察"+id};
  });
  const report = {observations,verdict,reason:"比較の根拠",targets:verdict==="pass"?[]:[observations[0].id]};
  change(report);
  return {ok:true,json:async()=>({status:"completed",output:[{type:"message",content:[{type:"output_text",text:JSON.stringify(report)}]}]})};
}

test("dry-run は不足をまとめ、送信せず通常提出の準備だけを確認する", async t => {
  const root=fs.mkdtempSync(path.join(__dirname,"../../.codex-temp/asset-dry-run-"));
  t.after(()=>fs.rmSync(root,{recursive:true,force:true}));
  const git=(...args)=>execFileSync("git",args,{cwd:root,encoding:"utf8"}).trim();
  git("init","-q");
  fs.mkdirSync(path.join(root,"tools","review"),{recursive:true});
  fs.mkdirSync(path.join(root,"game"));
  fs.mkdirSync(path.join(root,"preview"));
  for (const file of ["asset-review.cjs","asset-independence.cjs"])
    fs.copyFileSync(path.join(__dirname,file),path.join(root,"tools","review",file));
  fs.copyFileSync(path.join(__dirname,"..","game-release-scope.cjs"),path.join(root,"tools","game-release-scope.cjs"));
  const write=(name,text)=>fs.writeFileSync(path.join(root,name),text);
  write("game/test.js","before-production");
  git("add","game/test.js");
  const commit=()=>git("-c","user.name=Test","-c","user.email=test@example.invalid","-c",
    "commit.gpgsign=false","commit","-qm","Fixture");
  commit();
  const base=git("rev-parse","HEAD");
  const {run}=require(path.join(root,"tools/review/asset-review.cjs"));
  const event={session_id:"dry-run-fixture"};
  await run("begin","",event);
  const stateDir=path.join(root,".codex-temp","asset-review");
  const stateFile=path.join(stateDir,fs.readdirSync(stateDir)[0]);
  const original=fs.readFileSync(stateFile);
  write("game/test.js","after-production");
  git("add","game/test.js");
  commit();
  write("game/unrelated.js","unrelated-fixture");
  write("preview/demo.js","preview-fixture");
  const dryRun={dryRun:true,release:base};
  let calls=0;
  const forbidden=()=>{calls++; throw Error("dry-run used network");};
  await assert.rejects(run("check","モデル,マップ",event,forbidden,false,null,dryRun),/完成見本.*モデル[\s\S]*完成見本.*マップ/);
  const ready=await run("check","文章",event,forbidden,false,null,dryRun);
  assert.deepEqual(ready.files,["game/test.js"]);
  assert.equal(ready.independent[0].samples,1);
  assert.equal(calls,0);
  assert.deepEqual(fs.readFileSync(stateFile),original);
  await assert.rejects(run("hook","",{...event,hook_event_name:"Stop"}),/未合格/);
  write(".env","OPENAI_KEY=fixture-only");
  await run("check","文章",event,async(url,options)=>{
    assert.doesNotMatch(options.body,/preview-fixture|unrelated-fixture/);
    calls++;
    if(url.endsWith("/responses")) return independent(options);
    const {questions}=JSON.parse(options.body);
    return {ok:true,json:async()=>({answers:questions.map(({name,type})=>({name,type,probability:0}))})};
  },false,null,{release:base});
  assert.equal(calls,2);
  assert.deepEqual(fs.readFileSync(stateFile),original);
  write("game/test.js","different-working-copy");
  await assert.rejects(run("check","文章",event,forbidden,false,null,dryRun),/HEAD と異なる/);
  await assert.rejects(run("check","文章",event,forbidden,false,null,
    {...dryRun,includeWorktree:["preview/demo.js"]}),/未コミットの本編審査対象ではありません/);
  const updated=await run("check","文章",event,forbidden,false,null,{...dryRun,includeWorktree:["game/test.js"]});
  assert.deepEqual(updated.files,ready.files);
  assert.notEqual(updated.independent[0].dir,ready.independent[0].dir);
  assert.equal(calls,2);
  assert.deepEqual(fs.readFileSync(stateFile),original);
});

test("公開比較は生成データとHTMLの実変更を審査し、未知形式と判定不能を無視しない", async t => {
  const root=fs.mkdtempSync(path.join(__dirname,"../../.codex-temp/asset-records-"));
  t.after(()=>fs.rmSync(root,{recursive:true,force:true}));
  const git=(...args)=>execFileSync("git",args,{cwd:root,encoding:"utf8"}).trim();
  git("init","-q");
  for (const dir of ["tools/review","game"]) fs.mkdirSync(path.join(root,dir),{recursive:true});
  for (const file of ["asset-review.cjs","asset-independence.cjs"])
    fs.copyFileSync(path.join(__dirname,file),path.join(root,"tools","review",file));
  fs.copyFileSync(path.join(__dirname,"..","game-release-scope.cjs"),path.join(root,"tools","game-release-scope.cjs"));
  fs.writeFileSync(path.join(root,".env"),"OPENAI_KEY=fixture-only");
  const commit=()=>{
    git("-c","core.safecrlf=false","add","game/battle-art.js","game/command-data.js","game/formation-data.js","game/field-guide.html");
    git("-c","user.name=Test","-c","user.email=test@example.invalid","-c","commit.gpgsign=false","commit","-qm","Fixture");
  };
  const write=data=>fs.writeFileSync(path.join(root,"game","battle-art.js"),
    "const battleArt = "+JSON.stringify(data)+";\nif (typeof module !== 'undefined') module.exports = battleArt;\n");
  const command=(data,header="")=>fs.writeFileSync(path.join(root,"game","command-data.js"),
    header+"const commandData = "+JSON.stringify(data)+";\n");
  const formation=(data,header="")=>fs.writeFileSync(path.join(root,"game","formation-data.js"),
    header+"const formationData = "+JSON.stringify(data).replace(/</g,"\\u003c")+";\n");
  const guide=version=>fs.writeFileSync(path.join(root,"game","field-guide.html"),
    `<script src="app-manifest.js?v=${version}"></script>\n`);
  const chiba={country:"chiba",id:1,name:"浦安",region:"湾岸",recruit:50,
    xp:7000,enemies:[{id:50,level:100},{id:87,level:100}]};
  const latam={country:"latam",id:1,name:"コロンビア",region:"北部",recruit:50,
    xp:9100,enemies:[{id:50,level:127},{id:96,level:127}]};
  const original={cards:[{id:1,poses:["unchanged-atlas-pointer"]},{id:2,poses:["old-pose"]},{id:3,poses:["other"]}],
    stages:[chiba,{country:"chiba",id:2,recruit:51}],atlases:{1:"same-atlas.png",2:"old-atlas.png"}};
  write(original);
  const commands={stages:[{country:"japan",id:1,landmark:"unchanged-stage"},{"country":"usa",id:1,recruit:88},
    {country:"usa",id:2,landmark:"former-landmark",xp:600,region:"Pacific",image:"west.webp"},
    {country:"chiba",id:2}],roster:[{id:88,country:"chiba",frame:[1,2,3]}],starters:[1]};
  command(commands);
  const lineup={starters:[1],cards:[{id:1,source:"",flavor:"unchanged-formation"+"x".repeat(18000)},
    {id:2,source:"Chiba"},{id:3,source:""},{id:4,source:""}],experience:420};
  formation(lineup);
  guide("old-manifest");
  commit();
  const base=git("rev-parse","HEAD");
  const {run}=require(path.join(root,"tools","review","asset-review.cjs"));
  const event={session_id:"battle-records"};
  await run("begin","",event);
  write({cards:[{id:2,poses:["actual-new-pose"]},original.cards[0],original.cards[2]],
    stages:[{...chiba,recruit:null},latam],
    atlases:{1:"same-atlas.png",2:"changed-atlas.png"}});
  const next={stages:[{country:"usa",id:2,image:"west.webp",xp:650,region:"Pacific",bonus:null},
    commands.stages[0],{country:"usa",id:1,recruit:null},{country:"latam",id:1}],
    roster:[{id:88,country:"latam",frame:[4,5,6]}],starters:[1,2],other:"changed-field"};
  command(next);
  const newLineup={starters:[1,3],cards:[lineup.cards[0],{id:5,source:"new <card>"},
    {id:2,source:"LATAM"},lineup.cards[2]],experience:421};
  formation(newLineup);
  guide("current-manifest");
  commit();
  let payload="";
  const records=new Map();
  const approve=async (url,options)=>{
    assert.match(url,/\/decisions$/);
    payload+=options.body;
    const {questions,input}=JSON.parse(options.body);
    for (const {text} of input[0].content.filter(item=>item.type==="input_text")) {
      for (const line of text.split("\n").filter(line=>line.startsWith("{"))) {
        const item=JSON.parse(line);
        records.set(item.位置,item.内容);
      }
    }
    return {ok:true,json:async()=>({answers:questions.map(({name,type})=>({name,type,probability:0}))})};
  };
  const submit=request=>run("check","実装のみ",event,request,false,null,{release:base});
  await submit(approve);
  assert.doesNotMatch(payload,/unchanged-atlas-pointer|same-atlas\.png|old-pose|old-atlas\.png/);
  for (const value of ["cards/順序","cards/2","actual-new-pose","stages/chiba/1",
    "stages/chiba/2","削除","stages/latam/1","atlases/2","changed-atlas.png"])
    assert(payload.includes(value),value);
  assert.doesNotMatch(payload,/unchanged-stage|command-data\.js:stages\/japan\/1/);
  assert.deepEqual(JSON.parse(records.get("game/battle-art.js:stages/chiba/1")),{
    操作:"変更",変更前:{recruit:50},変更後:{recruit:null},
    変更対象外の文脈:{name:"浦安",region:"湾岸",門番ID:50},
  });
  assert.deepEqual(JSON.parse(records.get("game/battle-art.js:stages/latam/1")),{操作:"追加",レコード:latam});
  assert.equal(records.get("game/battle-art.js:stages/chiba/2"),"削除");
  assert.deepEqual(JSON.parse(records.get("game/command-data.js:stages/usa/2")),{
    操作:"変更",変更前:{landmark:"former-landmark",xp:600},変更後:{xp:650,bonus:null},
    フィールド順序:{変更前:["country","id","landmark","xp","region","image"],
      変更後:["country","id","image","xp","region","bonus"]},
    変更対象外の文脈:{country:"usa",id:2,image:"west.webp",region:"Pacific"},
  });
  for (const value of ["stages/順序","stages/usa/1","stages/chiba/2","stages/latam/1","roster/88","starters","other"])
    assert(payload.includes("game/command-data.js:"+value),value);
  assert.doesNotMatch(payload,/unchanged-formation|old-manifest/);
  assert.match(payload,/current-manifest/);
  for (const value of ["cards/順序","cards/2","cards/4","cards/5","starters","experience"])
    assert(payload.includes("game/formation-data.js:"+value),value);
  assert.match(payload,/new <card>/);
  const dry=await run("check","実装のみ",event,()=>assert.fail("dry-run used network"),false,null,
    {dryRun:true,release:base});
  assert.match(dry.batches.flat().join("\n"),/game\/field-guide\.html:1\+0.*\[.*文字\]/);
  assert.match(dry.batches.flat().join("\n"),/game\/formation-data\.js:cards\/2/);
  assert.doesNotMatch(dry.batches.flat().join("\n"),/current-manifest|formation-data\.js:1\+0/);
  await assert.rejects(submit(async (url,options)=>{
    const {questions}=JSON.parse(options.body);
    return {ok:true,json:async()=>({answers:questions.map(({name})=>name==="template"
      ? {name,type:"refusal"} : {name,type:"predicate",probability:0})})};
  }),/判定不能 template \(refusal\)[\s\S]*一次審査 1\/\d+組: [\s\S]*game\/field-guide\.html:1\+0/);

  command(next,"// changed generated header\n");
  commit();
  payload="";
  await submit(approve);
  assert.match(payload,/changed generated header/);
  assert.match(payload,/command-data\.js:2\+0/);
  command({...next,stages:[...next.stages,next.stages[0]]});
  formation({...newLineup,cards:[...newLineup.cards,newLineup.cards[0]]});
  commit();
  payload="";
  await submit(approve);
  assert.match(payload,/command-data\.js:1\+0/);
  assert.match(payload,/unchanged-stage/);
  assert.match(payload,/formation-data\.js:1\+0/);
  assert.match(payload,/unchanged-formation/);
});

test("作業開始から完了までの審査", async t => {
  const temp = path.resolve(__dirname,"../../.codex-temp");
  fs.mkdirSync(temp,{recursive:true});
  const cwd = fs.mkdtempSync(path.join(temp,"review-test-"));
  t.after(() => fs.rmSync(cwd,{recursive:true,force:true}));
  execFileSync("git",["init","-q"],{cwd});
  const write = (name,text) => fs.writeFileSync(path.join(cwd,name),text);
  fs.mkdirSync(path.join(cwd,"tools","review"),{recursive:true});
  fs.mkdirSync(path.join(cwd,"game"));
  fs.copyFileSync(path.join(__dirname,"asset-review.cjs"),path.join(cwd,"tools/review/asset-review.cjs"));
  fs.copyFileSync(path.join(__dirname,"asset-independence.cjs"),path.join(cwd,"tools/review/asset-independence.cjs"));
  write(".env","OPENAI_KEY=fixture-only");
  write("game/data.js","既存の変更");
  fs.copyFileSync(path.join(__dirname,"order-review.cjs"),path.join(cwd,"tools/review/order-review.cjs"));
  const {run} = require(path.join(cwd,"tools/review/asset-review.cjs"));
  const event = {session_id:"fixture",hook_event_name:"UserPromptSubmit"};
  const stop = () => run("hook","",{...event,hook_event_name:"Stop"});
  const check = (category,request) => run("check",category,{session_id:event.session_id},request);
  const mock = probability => async (url,options) => {
    if (url.endsWith("/responses")) return independent(options);
    assert.equal(url,"https://api.openai.com/v1/decisions");
    assert.doesNotMatch(options.body,/fixture-only|既存の変更/);
    const {questions} = JSON.parse(options.body);
    return {ok:true,json:async () => ({answers:questions.map(({name,type}) => ({name,type,probability}))})};
  };
  await run("hook","",event);
  write("game/new.js","朝の町。朝の町。");
  const id=await run("begin","",event,undefined,false,true);
  await assert.rejects(run("check","文章",{session_id:event.session_id},mock(0),false,id),/新しい変更/);
  write("game/next.js","夜の森。");
  const task={session_id:"next"};
  await run("begin","",task);
  const submit=(batch,request)=>run("check","文章",task,request,false,batch);
  await assert.rejects(submit("bad",mock(0)),/開始ハッシュ/);
  await assert.rejects(submit(id,mock(1)),/却下/);
  await submit(id,(url,options)=>{
    assert.doesNotMatch(options.body,/朝の町/);
    assert.match(options.body,/夜の森/);
    return mock(0)(url,options);
  });
  fs.unlinkSync(path.join(cwd,"game/next.js"));
  await assert.rejects(run("hook","",{...task,hook_event_name:"Stop"}),/未合格/);
  await run("hook","",event);
  await assert.rejects(stop(),/未合格/);
  await assert.rejects(check("不明",mock(0)),/区分/);
  await assert.rejects(check("文章",mock(0.5)),/却下/);
  await assert.rejects(check("文章",async () => ({ok:false,status:401})),/401/);
  await assert.rejects(check("文章",mock(null)),/判定不能/);
  await assert.rejects(stop(),/未合格/);
  write("game/new.js","雨上がりに橋を渡る。");
  const calls = [];
  await assert.rejects(check("文章",async(url,options)=>{
    calls.push(url.split("/").at(-1));
    if (url.endsWith("/responses")) return independent(options,"reject");
    return mock(0)(url,options);
  }),/却下 独立審査.*game\/new.js/);
  assert.deepEqual(calls,["decisions","responses"]);
  await assert.rejects(stop(),/未合格/);
  await assert.rejects(check("モデル",mock(0)),/完成見本.*モデル/);
  const folder = await run("samples","",{session_id:event.session_id});
  fs.mkdirSync(path.join(cwd,folder,"文章"),{recursive:true});
  write(folder+"/文章/ref-before.txt","夕暮れの駅で汽車を待つ。");
  write(folder+"/文章/after.txt","雨上がりに橋を渡る。");
  await assert.rejects(check("文章",async(url,options)=>url.endsWith("/responses")
    ? {ok:false,status:503} : mock(0)(url,options)),/独立審査 HTTP 503/);
  await assert.rejects(stop(),/未合格/);
  const approved = await check("文章",async(url,options)=>{
    if (url.endsWith("/responses")) {
      assert.match(options.body,/夕暮れの駅/);
      assert.match(options.body,/雨上がりに橋/);
      assert.doesNotMatch(options.body,/ref-before/);
    }
    return mock(0.05)(url,options);
  });
  assert.deepEqual([approved[0].samples,approved[0].references],[1,1]);
  write("game/new.js","橋のたもとで釣りをする。");
  assert.notEqual(await run("samples","",{session_id:event.session_id}),folder);
  await assert.rejects(stop(),/未合格/);
  await check("文章",mock(0.1));
  await stop();
  const hooks = require("../../.codex/hooks.json").hooks;
  const invoke = hook_event_name => execFileSync(hooks[hook_event_name][0].hooks[0].command, {
    cwd,shell:true,encoding:"utf8",input:JSON.stringify({...event,hook_event_name})
  });
  invoke("UserPromptSubmit");
  write("game/new.js","月明かり");
  assert.equal(JSON.parse(invoke("Stop")).decision,"block");
  const original = fs.readFileSync(path.join(__dirname,"../../game/orders.js"),"utf8");
  write("game/battle-art.js",'const battleArt = {"stages":[{"country":"africa","id":1},{"country":"africa","id":2}]};');
  write("game/orders.js",original);
  const session = {session_id:"orders"};
  await run("begin","",session);
  write("game/orders.js",original.replace("カイロ/かいろ","カイロ/ぎざ"));
  await assert.rejects(run("check","設問",session,mock(0)),/読み重複/);
  write("game/orders.js",original.replace("カイロ/かいろ","カイロ市内/かいろしない"));
  await assert.rejects(run("check","実装のみ",session,mock(0)),/設問が必要/);
  await assert.rejects(run("check","設問",session,async (url,opts) => {
    const body = JSON.parse(opts.body);
    assert.deepEqual(body.questions.map(q => q.name),["africa_1"]);
    assert.match(opts.body,/カイロ市内/);
    assert.match(opts.body,/ヒエログリフ/);
    return mock(1)(url,opts);
  }),/言い換え.*africa_1/);
  await assert.rejects(run("hook","",{...session,hook_event_name:"Stop"}),/未合格/);
  let expanded = false;
  await run("check","設問",session,async(url,options)=>{
    if (url.endsWith("/responses")) {
      assert.match(options.body,/カイロ市内/);
      assert.match(options.body,/ヒエログリフ/);
      assert.doesNotMatch(options.body,/function localList/);
      expanded = true;
    }
    return mock(0)(url,options);
  });
  assert.ok(expanded);
  await run("hook","",{...session,hook_event_name:"Stop"});
  write("game/b.png","same");
  await run("hook","",{...event,session_id:"duplicate"});
  write("game/c.png","same");
  await assert.rejects(run("check","画像",{session_id:"duplicate"},mock(0)),/同一素材/);

  // キャラ専用の一次検査と差分検査が両方終わってから、同じ完成品を匿名で再比較する。
  write("tools/review/character-review.cjs",`module.exports={
    sources:["game/character-catalog.js"],baseline:()=>({}),
    prepare:()=>({"文章":[{label:"本編 ID1",text:JSON.stringify({図鑑文:["朝霧","昼寝","夕立","夜道"],題名:"制作意図"})}],
                  "モデル":[{label:"本編 ID1",image:"data:image/png;base64,AA=="}]}),
    reviewSamples:async(s,key,decide,request)=>decide(key,"モデル",s["モデル"],request)
  }`);
  const character = {session_id:"character"};
  await run("begin","",character);
  write("game/character-catalog.js","// 造形レシピ");
  const steps=[];
  await run("check","文章,モデル",character,async(url,opts)=>{
    steps.push(url.split("/").at(-1));
    if (url.endsWith("/responses")) {
      assert.doesNotMatch(opts.body,/制作意図|造形レシピ|本編 ID1/);
      assert.match(opts.body,steps.length===3?/朝霧.*夜道/:/input_image/);
    }
    return mock(0)(url,opts);
  });
  assert.deepEqual(steps,["decisions","decisions","responses","responses"]);
});

test("独立審査は離れた組も比較し、資料不足・観察漏れ・判定異常を通さない",async()=>{
  const refs=Array.from({length:15},(_,i)=>({text:"過去"+i,context:true,label:"参考"+i}));
  await assert.rejects(compare("fixture-only","文章",refs),/完成品/);
  const result=await compare("fixture-only","文章",[...refs,{text:"新作",label:"新作"}],async(_,opts)=>{
    const entries=JSON.parse(opts.body).input[0].content.slice(1).map(x=>JSON.parse(x.text));
    assert.ok(entries.some(x=>!x.参考));
    assert.ok(entries.some(x=>x.参考));
    return independent(opts);
  });
  assert.equal(result.samples,1);
  const views=Array.from({length:10},(_,i)=>({label:"画面"+i,context:i>=5,
    image:"data:image/png;base64,"+Buffer.from([i]).toString("base64")}));
  let overview=false;
  await compare("fixture-only","マップ",views,async(_,opts)=>{
    const content=JSON.parse(opts.body).input[0].content;
    if(content[0].text.includes("横断比較")){
      overview=true;
      assert.deepEqual(content.filter(x=>x.type==="input_image").map(x=>x.image_url).sort(),views.map(x=>x.image).sort());
      assert.match(opts.body,/観察10/);
    }
    return independent(opts);
  });
  assert.ok(overview);
  const samples = Array.from({length:11},(_,i)=>({label:"作品"+i,text:"本文"+i}));
  let calls=0;
  await assert.rejects(compare("fixture-only","文章",samples,async(url,options)=>{
    assert.equal(url,"https://api.openai.com/v1/responses");
    if (++calls<3) return independent(options);
    assert.match(options.body,/観察1/);
    assert.match(options.body,/観察11/);
    return independent(options,"reject",r=>r.targets=[1,11]);
  }),/組をまたぐ比較.*作品0.*作品10/);
  const check = (verdict,edit)=>compare("fixture-only","画像",[{label:"表紙",image:"data:image/png;base64,AA=="}],
    async(_,options)=>{
      assert.match(options.body,/input_image/);
      return independent(options,verdict,edit);
    });
  await assert.rejects(check("insufficient"),/資料不足/);
  await assert.rejects(check("pass",r=>r.observations.pop()),/比較漏れ/);
  await assert.rejects(check("pass",r=>r.observations.push(r.observations[0])),/不正/);
  await assert.rejects(check("pass",r=>r.targets=[666]),/比較漏れ/);
  await assert.rejects(check("pass",r=>r.reason=""),/根拠/);
});

test("ダンジョンの表示区分を戦場・戦区と一緒に横断比較へ渡す",async()=>{
  const image="data:image/png;base64,AA==";
  const views=[
    ...Array.from({length:9},(_,i)=>({label:`マップ/africa-${i+41}.png`,image})),
    {label:"マップ/world.png",stageMap:true,image},
    {label:"マップ/dungeon-01.png",image},
  ];
  let overview=false;
  const result=await compare("fixture-only","マップ",views,async(_,opts)=>{
    const [intro,...content]=JSON.parse(opts.body).input[0].content;
    if(intro.text.includes("横断比較")){
      overview=true;
      const metadata=content.filter(item=>item.type==="input_text").map(item=>JSON.parse(item.text));
      assert.equal(metadata.length,11);
      assert.equal(metadata[0].表示,undefined);
      assert.equal(metadata[9].表示,"戦区マップ");
      assert.equal(metadata[10].表示,"ダンジョン");
      assert.match(intro.text,/固定拠点と全レーンの条件は戦場資料だけに適用/);
      assert.doesNotMatch(opts.body,/dungeon-01|africa-41/);
    }
    return independent(opts);
  });
  assert.ok(overview);
  assert.equal(result.samples,11);
});

test("設問の展開・接頭辞・周期・題材と読みの重複", () => {
  const {inspect,readSites} = require("./order-review.cjs");
  const sites = readSites(fs.readFileSync(path.join(__dirname,"../../game/orders.js"),"utf8"));
  assert.equal(sites.length,332);
  assert.deepEqual(inspect(sites),[]);
  const make = words => ({country:"sample",id:1,pairs:words.map((word,i) => [word,"よみ"+i])});
  const product = make(["青空","紅葉","桜木","山頂"].flatMap(w => ["","と風","の季節","を描こう","に映る月"].map(s => w+s)));
  assert.match(inspect([product]).join(),/直積/);
  const city = make(["港町","古い絵葉書",...Array.from({length:18},(_,i) => "港町" + String.fromCodePoint(0x4e00+i))]);
  assert.match(inspect([city]).join(),/接頭辞.*19\/20/);
  const rows = structuredClone(sites.slice(0,12));
  for (const [i,row] of rows.entries()) {
    for (const j of [1,2,3,5,7,10,12]) row.pairs[j][0] += ["の音色","を巡る","と踊る","へ戻る"][i%4];
  }
  assert.match(inspect(rows).join(),/周期4.*2題目.*13題目/);
  const motif = structuredClone(sites[0]);
  for (let i=0; i<12; i++) motif.pairs[i][0] += "羽";
  motif.pairs[18] = ["百足","むかで"];
  motif.pairs[19] = ["ムカデ","むかで"];
  const errors = inspect([motif]).join();
  assert.match(errors,/モチーフ.*12\/20/);
  assert.match(errors,/読み重複/);
});
