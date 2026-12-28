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

test("作業開始から完了までの審査", async t => {
  const temp = path.resolve(__dirname,"../.codex-temp");
  fs.mkdirSync(temp,{recursive:true});
  const cwd = fs.mkdtempSync(path.join(temp,"review-test-"));
  t.after(() => fs.rmSync(cwd,{recursive:true,force:true}));
  execFileSync("git",["init","-q"],{cwd});
  const write = (name,text) => fs.writeFileSync(path.join(cwd,name),text);
  fs.mkdirSync(path.join(cwd,"tools"));
  fs.mkdirSync(path.join(cwd,"game"));
  fs.copyFileSync(path.join(__dirname,"asset-review.cjs"),path.join(cwd,"tools/asset-review.cjs"));
  fs.copyFileSync(path.join(__dirname,"asset-independence.cjs"),path.join(cwd,"tools/asset-independence.cjs"));
  write(".env","OPENAI_KEY=fixture-only");
  write("game/data.js","既存の変更");
  fs.copyFileSync(path.join(__dirname,"order-review.cjs"),path.join(cwd,"tools/order-review.cjs"));
  const {run} = require(path.join(cwd,"tools/asset-review.cjs"));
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
  const hooks = require("../.codex/hooks.json").hooks;
  const invoke = hook_event_name => execFileSync(hooks[hook_event_name][0].hooks[0].command, {
    cwd,shell:true,encoding:"utf8",input:JSON.stringify({...event,hook_event_name})
  });
  invoke("UserPromptSubmit");
  write("game/new.js","月明かり");
  assert.equal(JSON.parse(invoke("Stop")).decision,"block");
  const original = fs.readFileSync(path.join(__dirname,"../game/orders.js"),"utf8");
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
  write("tools/character-review.cjs",`module.exports={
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
  const sites = readSites(fs.readFileSync(path.join(__dirname,"../game/orders.js"),"utf8"));
  assert.equal(sites.length,297);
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
