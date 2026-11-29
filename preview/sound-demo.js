"use strict";

(() => {
  const {types, roles, factors, cards, matchups} = attackSoundBank;
  const get = id => document.getElementById(id);
  const keycaps = new Map();
  const roster = new Map(commandData.roster.map(unit => [unit.id, unit]));
  const available = cards.filter(card => roster.has(card.id));
  const atlases = {};
  const labels = {
    4:["×4","大きく弾ける"], 2:["×2","突き抜ける"], 1:["×1","等倍"],
    0.5:["×1/2","半減"], 0.25:["×1/4","かする"], 0:["×0","無効"],
  };
  const poisonTargets = ["葉かげブランコ","からからサヤ豆","ハンコ番","すみっこ塩袋","断層めくり","台所どら丸"];
  function roleStudy(type,name,caption,key) {
    return {name,caption,key,steps:Object.keys(roles).map(role=>({type,role,factor:1}))};
  }
  const examples = [
    roleStudy("E","でんきの10役割","放電5種・雷鳴5種","Shift+H"),
    roleStudy("B","10種の虫","鳴き声・羽音・殻","Shift+L"),
    roleStudy("V","ひこうの10役割","小鳥・大鳥・猛禽","Shift+K"),
    {name:"毒液の着弾を6段階", caption:"ため息試験管", key:"Shift+G", steps:factors.map((factor,i) =>
      ({type:"P",role:"m",factor,attacker:"ため息試験管",target:poisonTargets[i]}))},
    {name:"毒液と水しぶき", caption:"速攻・重前衛", key:"Shift+A",
      steps:["r","b"].flatMap(role=>["P","W"].map(type=>({type,role,factor:1})))},
    {name:"あくとゴースト", caption:"夜襲・石室の声", key:"Shift+F",
      steps:["m","h"].flatMap(role=>["A","H"].map(type=>({type,role,factor:1})))},
    {name:"くさの連打と狙撃", caption:"からからサヤ豆・種飛ばしゴマ太", key:"L",
      steps:[{type:"G",role:"s",factor:1,attacker:"からからサヤ豆",target:"ハンコ番"},
        {type:"G",role:"l",factor:1,attacker:"種飛ばしゴマ太",target:"ハンコ番"}]},
    {name:"ほのお・でんきの着弾", caption:"けむり道化・コードこより", key:";",
      steps:[{type:"F",role:"c",factor:1,attacker:"けむり道化",target:"ハンコ番"},
        {type:"E",role:"c",factor:1,attacker:"コードこより",target:"ハンコ番"}]},
  ];
  const lookup = new Map(available.map(card => [roster.get(card.id).name, card]));
  const state = {type:"E", role:"m", factor:1};
  const wave = get("wave"), trace = wave.getContext("2d");
  let clip, bins, sequence = 0, timer, frame, playing = false, currentExample = null;
  let previousSingle = "", singleTake = 0;
  const blind = get("blind-desk");
  let mode="attacks";
  const effects=createEffectDesk(get,el,audition,stopListening);
  const blindDeck = {type:[],role:[]};
  let blindAxis = "type", blindCard, revealed = false;
  function el(tag, text, cls) {
    const node = document.createElement(tag);
    if (text !== undefined) node.textContent = text;
    if (cls) node.className = cls;
    return node;
  }
  function bindKey(button, key, handler) {
    button.type = "button";
    button.setAttribute("aria-keyshortcuts", key);
    button.addEventListener("click", handler);
    keycaps.set(key.toLowerCase(), button);
  }
  function portrait(card, framed = false) {
    const unit = roster.get(card.id);
    const canvas = el("canvas");
    canvas.width = 80; canvas.height = 80;
    canvas.setAttribute("aria-hidden","true");
    const img = atlases[unit.country] ??= new Image();
    function paint() {
      const [x,y,w,h] = unit.frame, scale = Math.min(76/w,76/h);
      const g = canvas.getContext("2d");
      g.imageSmoothingEnabled = false;
      g.drawImage(img,x,y,w,h,(80-w*scale)/2,78-h*scale,w*scale,h*scale);
    }
    if (img.naturalWidth) paint();
    else {
      img.addEventListener("load", paint, {once:true});
      if (!img.getAttribute("src")) img.src = unit.country === "usa" ? "../game/media/units-usa.png" : "../game/media/units.png";
    }
    if (!framed) return canvas;
    const holder = el("span", undefined, "portrait-frame");
    holder.append(canvas);
    return holder;
  }
  function cast() {
    const {type, role, factor} = state;
    const fixed = examples.flatMap(example => example.steps).find(step =>
      step.attacker && step.target && step.type === type && step.role === role && step.factor === factor);
    if (fixed) return [lookup.get(fixed.attacker),lookup.get(fixed.target)];
    const attackers = available.filter(card => card.role === role && card.type.includes(type));
    for (const actor of attackers) {
      const target = available.find(other => {
        const affinity = move => other.type.reduce((n, defense) => n * matchups[move][defense],1);
        // A dual-type attacker uses its best move. Ties follow card order in the battle engine.
        const best = actor.type.reduce((a,b) => affinity(b)>affinity(a)?b:a);
        return best === type && affinity(best) === factor;
      });
      if (target) return [actor,target];
    }
    return [attackers[0],null];
  }
  function updateWave() {
    const rect = wave.getBoundingClientRect();
    const w = Math.max(1,Math.round(rect.width)), h = Math.max(1,Math.round(rect.height));
    const dpr = Math.min(window.devicePixelRatio || 1,2);
    wave.width = Math.round(w*dpr); wave.height = Math.round(h*dpr);
    trace.setTransform(dpr,0,0,dpr,0,0);
    trace.strokeStyle = "#2b3d47"; trace.lineWidth = 1;
    trace.beginPath();
    for (let x = 0; x < w; x += 26) { trace.moveTo(x+.5,0); trace.lineTo(x+.5,h); }
    for (const y of [.25,.5,.75]) { trace.moveTo(0,h*y+.5); trace.lineTo(w,h*y+.5); }
    trace.stroke();
    if (!clip) return;
    const mid = h/2;
    trace.fillStyle = "#9ee3c7";
    const count = Math.max(1,Math.floor(w/3));
    if (bins?.length !== count) {
      bins = new Float32Array(count);
      const samples = clip.left;
      for (let i=0;i<samples.length;i++) {
        const index = Math.floor(i*count/samples.length);
        bins[index] = Math.max(bins[index],Math.abs(samples[i]),Math.abs(clip.right[i]));
      }
    }
    bins.forEach((value,i) => {
      const size = Math.max(.8,Math.sqrt(value)*h*.9);
      trace.fillRect(i*w/count,mid-size/2,2,size);
    });
    trace.fillStyle = "#ffab75";
    for (const hit of clip.hits) {
      const x = w*hit/clip.duration;
      trace.fillRect(Math.floor(x),0,1,h);
      trace.beginPath(); trace.moveTo(Math.max(0,x-3),0); trace.lineTo(Math.max(5,x+3),0); trace.lineTo(x,5); trace.fill();
    }
  }
  function clock(time) { get("clock").textContent = clip ? time.toFixed(2)+" / "+clip.duration.toFixed(2)+" s" : "—"; }
  function display(take = 0) {
    document.querySelectorAll("[data-axis]").forEach(button => {
      button.setAttribute("aria-pressed",String(String(state[button.dataset.axis]) === button.dataset.value));
    });
    const type = types[state.type], role = roles[state.role], factor = labels[state.factor];
    const cue = type.attacks[state.role];
    for (const button of get("roles").children) {
      const id=button.dataset.value, label=type.attacks[id].label;
      button.lastElementChild.textContent=label;
      button.setAttribute("aria-label",roles[id].name+"・"+label);
    }
    get("voice-title").textContent = type.name+" × "+role.name;
    get("current-factor").textContent = factor.join("  ");
    get("material-detail").replaceChildren(el("b",type.name),document.createTextNode(type.description));
    get("role-detail").replaceChildren(el("b",role.name+"・"+role.label),document.createTextNode(role.gesture));
    const [a,b] = cast();
    const box = get("portraits");
    box.replaceChildren();
    if (a) box.append(portrait(a,true));
    if (b) box.append(el("span","→","versus"),portrait(b,true));
    box.hidden = !a;
    get("pair-name").textContent = a && b ? cue.label+"　"+roster.get(a.id).name+" → "+roster.get(b.id).name : cue.label;
    clip = AttackAudio.compose({...state,take});
    wave.setAttribute("aria-label",type.name+"・"+role.name+"の着弾波形");
    bins = null;
    clock(0); updateWave();
  }
  function status(text) {
    get("listen-status").textContent = text;
    get("stop").disabled = !playing && currentExample === null;
    effects.status(currentExample);
    for (const [mode,label,action] of [["types","18タイプを連続再生","type-action"],["stages","6段階を連続再生","stage-action"],["roles","10役割を聴き比べ","role-action"]]) {
      const running = currentExample===mode;
      get("play-"+mode).setAttribute("aria-pressed",String(running));
      get(action).textContent = running ? "連続再生を停止" : label;
    }
    for (const [i, button] of Array.from(get("comparison-buttons").children).entries())
      button.setAttribute("aria-pressed",String(currentExample===i));
  }
  function stop() {
    sequence++;
    clearTimeout(timer);
    cancelAnimationFrame(frame);
    AttackAudio.stop();
    playing = false; currentExample = null;
    get("playhead").hidden = true;
  }
  function showProgress(elapsed) {
    const head = get("playhead");
    const tick = () => {
      const t = elapsed();
      head.style.left = Math.min(99.8,100*t/clip.duration)+"%";
      if (document.visibilityState === "visible") clock(t);
      frame = requestAnimationFrame(tick);
    };
    head.hidden = false; tick();
  }
  async function audition(steps, example = null) {
    stop();
    const token = sequence;
    currentExample = example;
    playing = true;
    status("音声を準備中");
    async function next(index) {
      if (token !== sequence) return;
      const step = steps[index];
      if (step.effect) {
        effects.show(step);
        clip=null; bins=null; clock(0); updateWave();
      }
      try {
        await AttackAudio.ready();
        if (token !== sequence) return;
        if (step.effect) {
          const sample=await AttackAudio.decode(step.effect.id,step.effect.audio);
          if (token !== sequence) return;
          clip=sample; clock(0); updateWave();
        } else {
          Object.assign(state,{type:step.type, role:step.role, factor:step.factor});
          let take = 0;
          if (steps.length === 1) {
            const series = [step.type,step.role,step.factor].join("-");
            singleTake = previousSingle === series ? (singleTake+1)%3 : 0;
            previousSingle = series;
            take = singleTake;
          }
          display(take);
        }
        playing = true;
        const prefix = steps.length>1 ? (index+1)+" / "+steps.length+"　" : "";
        status(prefix+"試聴中");
        const elapsed = AttackAudio.play(clip, () => {
          if (token !== sequence) return;
          cancelAnimationFrame(frame);
          playing = false;
          clock(clip.duration); get("playhead").hidden = true;
          if (index+1 < steps.length) {
            status(prefix+"次の音へ");
            timer = setTimeout(()=>next(index+1),430);
          } else {
            currentExample = null; status("試聴終了");
          }
        });
        showProgress(elapsed);
      } catch (error) {
        if (token === sequence) { stop(); status(error.message); }
      }
    }
    await next(0);
  }
  const values = {type:Object.keys(types),role:Object.keys(roles),factor:factors};
  function select(axis,value) {
    audition([{...state,[axis]:value}]);
  }
  function choices(axis,parent) {
    for(const value of values[axis]) {
      const button = el("button");
      button.type = "button"; button.dataset.axis=axis; button.dataset.value=value;
      if(axis==="type") {
        button.textContent=types[value].name;
        button.style.setProperty("--tint","color-mix(in srgb, "+types[value].color+" 55%, white)");
      } else if(axis==="role") {
        button.append(el("strong",roles[value].name),el("small"));
      } else {
        button.append(el("b",labels[value][0]),el("small",labels[value][1]));
      }
      button.addEventListener("click",()=>select(axis,value));
      parent.append(button);
    }
  }
  function cycle(axis,name,prev,next) {
    for(const [key,step] of [[prev,-1],[next,1]]) {
      const button = el("button");
      button.setAttribute("aria-label", (step<0?"前の":"次の")+name);
      button.append(el("span",step<0?"‹":"›"),el("kbd",key));
      bindKey(button,key,()=>{
        const list=values[axis], index=list.indexOf(state[axis]);
        select(axis,list[(index+step+list.length)%list.length]);
      });
      get(axis+"-cycle").append(button);
    }
  }
  choices("type",get("types")); choices("role",get("roles")); choices("factor",get("factors"));
  cycle("type","技タイプ","A","S"); cycle("role","役割","D","F"); cycle("factor","相性","J","K");
  for(const [index,example] of examples.entries()) {
    const button=el("button",undefined,"example");
    const first=example.steps[0];
    const actor=lookup.get(first.attacker) || example.steps.map(step=>
      available.find(card=>card.type.includes(step.type) && card.role===step.role)).find(Boolean);
    if(actor) button.append(portrait(actor));
    button.append(el("strong",example.name),el("small",example.caption),el("kbd",example.key));
    bindKey(button, example.key, ()=>audition(example.steps,index));
    get("comparison-buttons").append(button);
  }
  bindKey(get("play"),"Space",()=>audition([mode==="effects"?effects.current():{...state}]));
  function stopListening() { stop(); clock(0); status("停止"); }
  function playSeries(mode) {
    const axis = mode==="types" ? "type" : mode==="roles" ? "role" : "factor";
    const steps = values[axis].map(value=>({...state, [axis]:value}));
    audition(steps, mode);
  }
  for (const [mode,key] of [["types","Shift+S"],["stages","G"],["roles","Shift+D"]])
    bindKey(get("play-"+mode),key,()=>currentExample===mode ? stopListening() : playSeries(mode));
  bindKey(get("stop"),"H",stopListening);
  get("volume").addEventListener("input",event=>{
    AttackAudio.setVolume(Number(event.target.value)); get("volume-value").textContent=event.target.value+"%";
  });

  // Draw without replacement. The regular selectors and portraits keep their pre-trial state.
  async function playBlind() {
    stop();
    const token = sequence;
    try {
      await AttackAudio.ready();
      if (token !== sequence || !blind.open) return;
      const sample = AttackAudio.compose({...state,[blindAxis]:blindCard,factor:1});
      AttackAudio.play(sample,()=>{});
    } catch (error) {
      if (token === sequence) get("blind-answer").textContent = error.message;
    }
  }
  function nextBlind(axis) {
    blindAxis = axis;
    const deck = blindDeck[axis];
    if (!deck.length) {
      deck.push(...values[axis]);
      for (let i=deck.length-1;i>0;i--) {
        const j = Math.floor(Math.random()*(i+1));
        [deck[i],deck[j]] = [deck[j],deck[i]];
      }
      if (deck.at(-1) === blindCard) [deck[0],deck[deck.length-1]] = [deck.at(-1),deck[0]];
    }
    blindCard = deck.pop();
    revealed = false;
    for (const choice of ["type","role"]) get("blind-"+choice).setAttribute("aria-pressed",String(choice===axis));
    get("blind-answer").textContent = axis === "type" ? "どの技タイプ？" : "どの役割？";
    get("blind-reveal").firstElementChild.textContent = "答えを見る";
    get("blind-reveal").focus();
    playBlind();
  }
  bindKey(get("open-blind"),"Shift+J",()=>{
    stopListening();
    blind.showModal();
    nextBlind(blindAxis);
  });
  get("blind-reveal").addEventListener("click",()=>{
    if (revealed) return nextBlind(blindAxis);
    revealed = true;
    const item = (blindAxis === "type" ? types : roles)[blindCard];
    const voice=blindAxis==="type" ? item.attacks[state.role] : types[state.type].attacks[blindCard];
    get("blind-answer").replaceChildren(el("strong",item.name),el("small",voice.label+"　"+(item.description || item.gesture)));
    get("blind-reveal").firstElementChild.textContent = "次の音";
  });
  for (const axis of ["type","role"]) get("blind-"+axis).addEventListener("click",()=>nextBlind(axis));
  get("blind-replay").addEventListener("click",playBlind);
  function closeBlind() {
    stop();
    blind.close();
    status("試聴待機");
  }
  get("blind-close").addEventListener("click",closeBlind);
  blind.addEventListener("cancel",event=>{ event.preventDefault(); closeBlind(); });
  function selectDesk() {
    stop();
    if (blind.open) blind.close();
    mode=location.hash==="#effects"?"effects":"attacks";
    for (const panel of document.querySelectorAll("[data-desk]")) panel.hidden=panel.dataset.desk!==mode;
    for (const name of ["attacks","effects"]) {
      const link=get("mode-"+name);
      if (name===mode) link.setAttribute("aria-current","page");
      else link.removeAttribute("aria-current");
    }
    if (mode==="effects") {
      effects.show(effects.current()); clip=null; bins=null; clock(0); updateWave();
    } else display();
    status("試聴待機");
  }
  window.addEventListener("hashchange",selectDesk);
  document.addEventListener("keydown",event=>{
    if (event.defaultPrevented || event.isComposing || event.ctrlKey || event.altKey || event.metaKey) return;
    if (blind.open) {
      const target = {d:"type",f:"role",h:"close"," ":"replay",enter:"reveal"}[event.key.toLowerCase()];
      if (!target || event.shiftKey) return;
      if (event.key === "Enter" && event.target instanceof HTMLButtonElement && event.target !== get("blind-reveal")) return;
      event.preventDefault();
      if (!event.repeat) get("blind-"+target).click();
      return;
    }
    const key=(event.shiftKey?"shift+":"")+(event.key===" "?"space":event.key.toLowerCase());
    if (key==="shift+enter") {
      event.preventDefault();
      if (!event.repeat) {const link=get(mode==="attacks"?"mode-effects":"mode-attacks"); link.focus(); link.click();}
      return;
    }
    const button=mode==="effects" && key!=="h" && key!=="space" ? effects.shortcuts.get(key) : keycaps.get(key);
    if (!button || button.disabled) return;
    event.preventDefault();
    if (!event.repeat) { button.focus({preventScroll:true}); button.click(); }
  });
  function leave() { stop(); clock(0); status("試聴待機"); }
  window.addEventListener("pagehide",leave);
  document.addEventListener("visibilitychange",()=>{if(document.hidden) leave();});
  selectDesk();
  new ResizeObserver(updateWave).observe(wave);
})();
