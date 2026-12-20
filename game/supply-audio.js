const TwilightAudio=(()=>{
  const ctx=screenLife.audioContext();
  const master=ctx.createGain();
  master.gain.value=0;
  const limiter=ctx.createDynamicsCompressor();
  limiter.threshold.value=-13;
  limiter.ratio.value=5;
  limiter.knee.value=10;
  limiter.attack.value=.003;
  limiter.release.value=.16;
  master.connect(limiter).connect(ctx.destination);
  const samples={},voices=new Set();
  const mix={request:"e",plane:"e",canvas:"a",land:"b",open:"e",rise:"e",r:"a",sr:"a",ssr:"a",summary:"a"};
  // Trim sustained sounds separately from the short, high-peak impacts.
  const trim={
    b:{land:.82,open:.75,r:1.62,sr:1.42,ssr:1.36},
    c:{land:.78,open:.87,ssr:.82},
    d:{plane:.68,land:1.32,open:1.13,r:1.16,sr:1.13,ssr:.92},
    e:{plane:1.15,canvas:1.22,land:1.56,r:1.84,sr:1.58,ssr:1.47}
  };
  for(const [key,data] of Object.entries(supplySamples)){
    const bytes=Uint8Array.from(atob(data),s=>s.charCodeAt(0));
    ctx.decodeAudioData(bytes.buffer).then(buffer=>samples[key]=buffer);
  }
  function stopAll(){
    const now=ctx.currentTime;
    for(const voice of voices){
      const {source,amp}=voice;
      voices.delete(voice);
      amp.gain.cancelScheduledValues(now);
      amp.gain.setTargetAtTime(0,now,.006);
      source.stop(now+.03);
    }
  }
  // The MP3 encoder adds 1105 samples at the original sample rate.
  function hit(bank,name,level,delay=0,pan=0,rate=1){
    const buffer=samples[bank==="a"?name:bank+"_"+name];
    if(!buffer)return;
    const source=ctx.createBufferSource(),amp=ctx.createGain(),pos=ctx.createStereoPanner();
    const start=ctx.currentTime+delay;
    source.buffer=buffer;
    source.playbackRate.value=rate;
    amp.gain.value=level*(trim[bank]?.[name]??1);
    pos.pan.value=pan;
    if(name==="plane"){
      pos.pan.setValueAtTime(bank==="e"?-.2:pan,start);
      pos.pan.linearRampToValueAtTime(bank==="e"?.04:.16,start+1.32);
      pos.pan.linearRampToValueAtTime(bank==="e"?.6:.86,start+1.73);
    }
    source.connect(amp).connect(pos).connect(master);
    const voice={source,amp};
    voices.add(voice);
    source.onended=()=>voices.delete(voice);
    source.start(start,1105/(bank==="a"&&name!=="open"?32000:44100));
  }
  function playRequest(){hit(mix.request,"button",.72)}
  function playFlyover(){
    const bank=mix.plane;
    hit(bank,"plane",.64,0,-.43);
  }
  function playStickDrop(i){
    const bank=mix.canvas;
    if(bank==="a"&&(i==null||i===7))hit(bank,"wind",.19,.05);
    if(i==null)hit(bank,"canvas",.66,.085);
    else hit(bank,"canvas",i%5===2?.41:.18,0,(i%5-2)*.31,.92+(i*7%10)*.045);
  }
  function playDropLand(i){
    const bank=mix.land;
    if(i==null)hit(bank,"land",1.1);
    else{
      const near=i>=5;
      hit(bank,"land",[.28,.19,.59,.29,.23][i%5]*(near?1:.79),0,(i%5-2)*.29,
        (near?.86:1.08)+[.12,.24,0,.08,.19][i%5]);
    }
  }
  function note(name,semitones,level,delay=0,pan=0){
    const root=2;
    const base={wood:0,harp:0,bell:13,brass:5,horn:5}[name];
    hit("a",name,level,delay,pan,2**((root+semitones-base)/12));
  }
  function playLid(tier,timing){
    playOpen();
    if(tier==="ssr")playRise(timing);
  }
  function playOpen(){
    const {bands,end}=TwilightModels.unpack;
    // The 723 ms cue spans the first strap release through the last plank.
    hit(mix.open,"open",.72,bands,0,.723/(end-bands));
  }
  function playRise({thinStart,broadStart,spreadStart,whiteStart}){
    const bank=mix.rise;
    if(bank!=="a"){
      hit(bank,"rise",.56,thinStart);
      return;
    }
    hit(bank,"rise",.39,thinStart,0,1.18/(whiteStart+.12-thinStart));
    hit(bank,"bloom",.24,thinStart,.08,.94);
    hit(bank,"push",.42,broadStart,0,.74);
    hit(bank,"shimmer",.56,spreadStart,-.25,1.15);
    for(const [offset,pitch,pan] of [[0,7,-.44],[.22,12,.44],[.39,19,-.27],[.54,24,.26]]){
      note("harp",pitch,.32,spreadStart+offset-.13,pan);
    }
  }
  function playReveal(tier,index){
    const bank=mix[tier];
    if(bank!=="a"){
      hit(bank,tier,.79);
      return;
    }
    const side=index%2?-1:1;
    if(tier==="r"){
      note("wood",-12,.49);
      note("harp",index%3===1?7:0,.68,.042,.15*side);
      return;
    }
    if(tier==="sr"){
      note("wood",-5,.41);
      note("harp",0,.58,0,-.32*side);
      note("harp",7,.57,.069,.32*side);
      note("bell",12,.47,.138);
      return;
    }
    hit(bank,"land",.37,0,0,.8);
    note("brass",-5,.32,0,-.24);
    note("brass",0,.25,.14,.24);
    note("horn",0,.33,.29,-.12);
    note("horn",7,.16,.29,.15);
    [0,7,12,16,19].forEach((pitch,i)=>note("harp",pitch,.49,.055+i*.065,(i-2)*.24));
    note("bell",12,.39,.31);
    note("bell",19,.24,.52,.32);
  }
  function playSummary(){
    const bank=mix.summary;
    hit(bank,"button",.56);
    if(bank!=="a")return;
    note("wood",-5,.29);
    note("wood",0,.36,.088);
  }

  screenLife.signal.addEventListener("abort",()=>{stopAll();limiter.disconnect()});
  return {setVolume(value){master.gain.value=value*1.36},stopAll,playRequest,playFlyover,playStickDrop,playDropLand,playLid,playReveal,playSummary};
})();
