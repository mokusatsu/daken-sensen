"use strict";

function createEffectDesk(get,el,audition,stopListening) {
  const {patterns,defaultId}=resultSoundOptions;
  // A classic script can also load a bank from a local file URL.
  function library(src,contents) {
    let loading;
    return async id=>{
      loading??=new Promise((resolve,reject)=>{
        const script=document.createElement("script");
        script.src=src;
        function failed() {
          script.remove();loading=null;
          reject(new Error("音源を読み込めませんでした。もう一度試聴してください。"));
        }
        script.onload=()=>{try { resolve(contents()); } catch { failed(); }};
        script.onerror=failed;
        document.head.append(script);
      });
      return (await loading)[id];
    };
  }
  const field=library("../game/media/sfx/bank.js",()=>fieldSounds);
  const scenes=library("../game/media/sfx/scenes.js",()=>fieldScenes);
  const alternatives=library("media/sfx/result-clips.js",()=>resultClips);
  const sides={victory:"勝利",defeat:"敗北"};
  const orderKeys={assault:"1",supply:"2"};
  const groups=[
    ["打鍵と指揮",field,[
      ["key","正しい打鍵","フェルトに当たったキーが、コトッと短く返る。"],
      ["miss","ミスタイプ","歯車がひと擦れして、ガリッと止まる。"],
      ["word","ワード完成","指令書を送り、紙に判を押す。"],
      ["ready","指揮ゲージ満タン","司令卓の呼び鈴が二度鳴る。"],
      ["assault","総攻撃","短いラッパと太鼓の合図で、部隊が一斉に踏み出す。"],
      ["supply","補給","水筒の栓が抜け、コップに水が注がれる。"],
    ]],
    ["戦場",field,[
      ["start","戦闘開始","大きな銅鑼を一打。低い響きが広がる。"],
      ["deploy","出撃","木の駒が盤上を滑り、カチッと着地する。"],
      ["breach","城壁の損傷","石垣が割れ、遅れて砕石がばらばらと落ちる。"],
      ["reinforce","敵の増援","遠くの蹄が駆け寄り、馬のいななきが重なる。",scenes],
    ]],
    ["仲間と育成",scenes,[
      ["joinMark","新加入の合図"],["recruit","仲間の登場"],
      ["level","レベルアップ","弦を軽くはじき、続くヴァイオリンの和音が晴れやかに伸びる。"],
      ["evolve","進化開始"],["evolved","進化完了"],
    ]],
  ];
  const cues=[],shortcuts=new Map();
  let index=patterns.findIndex(p=>p.id===defaultId), side="victory", cueIndex=-1, activeSeries=null;
  function resultStep(i,outcome) {
    const score=patterns[i];
    return {effect:{
      id:score.id+"-"+outcome,label:score.name,kind:sides[outcome],description:score.instruments,
      audio:()=>score.id===defaultId?scenes(outcome):alternatives(score.id+"-"+outcome),index:i,side:outcome,
    }};
  }
  let current=resultStep(index,side);
  const play=step=>audition([step]);
  function on(id,key,action) {
    const button=get(id);
    button.addEventListener("click",action);
    shortcuts.set(key,button);
  }
  function show(step) {
    current=step;
    const effect=step.effect;
    if (effect.side) {index=effect.index; side=effect.side;}
    else cueIndex=effect.index;
    const pattern=patterns[index];
    get("result-selected").textContent=pattern.name;
    get("result-position").textContent=(index+1)+" / "+patterns.length;
    for (const outcome of Object.keys(sides)) {
      get(outcome+"-detail").textContent=pattern[outcome+"Text"];
      get("result-"+outcome).setAttribute("aria-pressed",String(effect.side===outcome));
    }
    get("result-series").firstElementChild.textContent=sides[side]+"を"+patterns.length+"組連続";
    for (const [i,button] of Array.from(get("result-patterns").children).entries())
      button.setAttribute("aria-pressed",String(index===i));
    for (const [i,button] of Array.from(get("game-cues").querySelectorAll("button")).entries())
      button.setAttribute("aria-pressed",String(!effect.side && i===cueIndex));
    get("portraits").hidden=true;
    get("voice-title").textContent=effect.label;
    get("pair-name").textContent=effect.description;
    get("current-factor").textContent=effect.kind;
    get("wave").setAttribute("aria-label",effect.label+"・"+effect.kind+"の波形");
  }
  for (const [i,p] of patterns.entries()) {
    const b=el("button");
    b.type="button"; b.dataset.pattern=p.id;
    b.append(el("strong",p.name),el("small",p.instruments));
    if (p.id===defaultId) b.append(el("span","本編","in-game"));
    b.addEventListener("click",()=>play(resultStep(i,side)));
    get("result-patterns").append(b);
  }
  for (const [group,bank,items] of groups) {
    const heading=el("h3",group), grid=el("div",undefined,"options game-cue-options");
    grid.setAttribute("role","group");grid.setAttribute("aria-label",group);
    for (const [id,label,description="",from=bank] of items) {
      const effect={id,label,kind:group,audio:()=>from(id),description,index:cues.length};
      const step={effect}, b=el("button",label);
      b.type="button"; b.dataset.cue=id;
      const key=orderKeys[id];
      if (key) {
        b.setAttribute("aria-keyshortcuts",key);b.setAttribute("aria-label",label);
        b.append(el("kbd",key));shortcuts.set(key,b);
      }
      b.addEventListener("click",()=>play(step));
      cues.push(step);grid.append(b);
    }
    get("game-cues").append(heading,grid);
  }
  for (const [outcome,key] of [["victory","f"],["defeat","j"]])
    on("result-"+outcome,key,()=>play(resultStep(index,outcome)));
  on("result-pair","g",()=>activeSeries==="pair"?stopListening():audition([resultStep(index,"victory"),resultStep(index,"defeat")],"pair"));
  on("result-series","shift+g",()=>activeSeries==="result-series"?stopListening():
    audition(patterns.map((_,i)=>resultStep((index+i)%patterns.length,side)),"result-series"));
  for (const [suffix,delta,pk,ck] of [["prev",-1,"a","k"],["next",1,"d","l"]]) {
    on("pattern-"+suffix,pk,()=>play(resultStep((index+delta+patterns.length)%patterns.length,side)));
    on("cue-"+suffix,ck,()=>play(cues[cueIndex<0?(delta>0?0:cues.length-1):(cueIndex+delta+cues.length)%cues.length]));
  }
  function status(series) {
    activeSeries=series;
    get("result-pair").setAttribute("aria-pressed",String(series==="pair"));
    get("result-series").setAttribute("aria-pressed",String(series==="result-series"));
  }
  return {shortcuts,show,status,current:()=>current};
}
