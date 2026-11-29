"use strict";

function createAttackMixer(bank) {
  const rate = bank.sampleRate;
  const decoded = new Map();
  const sequenceTrim = new Map();
  function stem(key) {
    if (decoded.has(key)) return decoded.get(key);
    const bytes = Uint8Array.from(atob(bank.stems[key]), ch=>ch.charCodeAt(0));
    const view = new DataView(bytes.buffer);
    const data = Float32Array.from({length:bytes.length/2},(_,i)=>view.getInt16(i*2,true)/32768);
    decoded.set(key,data);
    return data;
  }
  const response = {
    4:   {level:.99, length:1.38, tailSpeed:.74, texture:1.36, soft:0,   width:.38},
    2:   {level:.92, length:1.18, tailSpeed:.86, texture:1.18, soft:0,   width:.18},
    1:   {level:.83, length:1,    tailSpeed:1,   texture:1,    soft:0,   width:0},
    .5:  {level:.67, length:.65,  tailSpeed:1,   texture:.68,  soft:.79, width:0},
    .25: {level:.50, length:.42,  tailSpeed:1,   texture:.96,  soft:.41, width:0},
    0:   {level:.34, length:.17,  tailSpeed:1,   texture:.20,  soft:.88, width:0},
  };
  function sampleAt(samples, pos) {
    const i=Math.floor(pos);
    if(i>=samples.length) return 0;
    return samples[i]+((samples[i+1] ?? 0)-samples[i])*(pos-i);
  }
  function pressure(curve, phase) {
    const t=phase*(curve.length-1), i=Math.floor(t);
    return curve[i]+((curve[i+1] ?? curve[i])-curve[i])*(t-i);
  }
  // A stone room returns breath and wood from different walls. All reflections follow the direct action.
  const walls = [[.038,.20,.07],[.073,.08,.23],[.116,.15,.07],[.174,.05,.12],[.226,.070,.04]];
  const mass = {
    K:{hz:260, speed:.70, gain:.87}, D:{hz:245, speed:.64, gain:.74, settle:1.20}, M:{hz:540, speed:.70, gain:.66},
  };
  function compose({type, role, factor, take=0, strikeIndex}) {
    const family=bank.types[type], vector=bank.roles[role], cue=family.attacks[role], grade=response[factor];
    const {hits}=vector;
    const texture=cue.texture ? stem(cue.texture) : null, tail=cue.tail ? stem(cue.tail) : null;
    const weight=mass[type], bassPole=1-Math.exp(-2*Math.PI*480/rate);
    const settle=cue.settle ?? weight?.settle ?? 1;
    const tailSpeed=grade.tailSpeed/settle;
    const weightPole=weight ? 1-Math.exp(-2*Math.PI*weight.hz/rate) : 0;
    const gloveFloor=type === "K" ? 1-Math.exp(-2*Math.PI*40/rate) : 0;
    const softPole=1-Math.exp(-2*Math.PI*family.muffledHz/rate);
    const room=type==="H" && factor!==0 ? Math.min(1,grade.length) : 0;
    const reflectionTail=Math.round(rate*room*.226);
    const strokes=[];
    for (const [i, hit] of hits.entries()) {
      if (strikeIndex !== undefined && i !== strikeIndex) continue;
      const contact=stem(i && cue.second ? cue.second : cue.contact);
      const pace=vector.speed*[1,.977,1.027][take%3]*(i ? .967 : 1);
      const natural=Math.max(contact.length,texture?.length || 0,tail?.length || 0)/(rate*pace);
      const transient=Math.min(.045,natural);
      // Keep the contact at full speed. Heavy soil and a giant jaw continue to resonate after it.
      const duration=Math.min(vector.limit*grade.length*settle,transient+(natural-transient)/tailSpeed,factor === 0 ? .065 : Infinity);
      strokes.push({index:i,contact,pace,start:strikeIndex === undefined ? Math.round(hit*rate) : 0,
        frames:Math.max(1,Math.round(duration*rate)),transient:Math.round(transient*rate)});
    }
    const length=Math.max(...strokes.map(s=>s.start+s.frames+reflectionTail));
    const left=new Float32Array(length),right=new Float32Array(length);
    for(const s of strokes) {
      const {index:n,contact,pace,start,frames,transient}=s;
      const width=vector.width+grade.width, gap=Math.max(1,Math.round(rate*.0075));
      const field=width ? new Float32Array(gap) : null;
      const reflected=room ? new Float32Array(frames) : null;
      const release=Math.min(frames,Math.round(rate*(type === "A" ? .031 : .062)));
      const gain=grade.level*(n ? .92 : 1)*(type === "K" ? 1.12 : 1);
      let low=0, deep=0, belowGlove=0, damp1=0, damp2=0, air=0;
      for(let i=0;i<frames;i++) {
        const t=i/rate, phase=i/Math.max(1,frames-1);
        const pos=(Math.min(i,transient)+Math.max(0,i-transient)*tailSpeed)*pace;
        let material=sampleAt(contact,pos);
        if(texture) material+=sampleAt(texture,pos)*cue.mix*grade.texture;
        if(tail) material+=sampleAt(tail,pos)*cue.tailGain*grade.texture*Math.min(1,t/.037);
        if(weight) {
          // Reuse the impact itself to give a glove, fault or steel girder its own lower resonance.
          deep+=weightPole*(sampleAt(contact,pos*weight.speed)-deep);
          material+=deep*weight.gain;
        }
        if(gloveFloor) { belowGlove+=gloveFloor*(material-belowGlove); material-=belowGlove; }
        low+=bassPole*(material-low); material+=vector.body*low;
        damp1+=softPole*(material-damp1); damp2+=softPole*(damp1-damp2);
        material+=(damp2-material)*grade.soft;
        const v=material*gain*pressure(vector.pressure,phase)*Math.min(1,(frames-1-i)/release);
        let side=0;
        if(field) {
          const j=i%gap;
          side=.46*width*(v-field[j])*Math.min(1,(frames-1-i)/gap);
          field[j]=v;
        }
        let pan=vector.pan[0]+(vector.pan[1]-vector.pan[0])*phase;
        if(hits.length===2) pan+=n ? .31 : -.31;
        if(factor===.25) pan=.74*(2*phase-1);
        left[start+i]+=(v+side)*(1-Math.max(0,pan));
        right[start+i]+=(v-side)*(1+Math.min(0,pan));
        if(reflected) { air+=.33*(v-air); reflected[i]=air*Math.min(1,(frames-1-i)/64); }
      }
      if(reflected) for(const [delay,l,r] of walls) {
        const at=start+Math.round(delay*room*rate);
        for(let i=0;i<frames;i++) {
          left[at+i]+=reflected[i]*l*room; right[at+i]+=reflected[i]*r*room;
        }
      }
    }
    let peak=0;
    for(let i=0;i<length;i++) peak=Math.max(peak,Math.abs(left[i]),Math.abs(right[i]));
    let trim = peak > .87 ? .87/peak : 1;
    if (hits.length > 1) {
      // Both blows share the original performance's gain, even when combat cancels the second blow.
      const key = [type,role,factor,take%3].join("/");
      if (strikeIndex === undefined) sequenceTrim.set(key,trim);
      else {
        if (!sequenceTrim.has(key)) compose({type,role,factor,take});
        trim = sequenceTrim.get(key);
      }
    }
    if(trim!==1) {
      for(let i=0;i<length;i++) {left[i]*=trim; right[i]*=trim;}
    }
    return {left,right,rate,duration:length/rate,hits:strikeIndex === undefined ? hits : [0]};
  }

  return {compose};
}
if (typeof module === "object" && module.exports) module.exports = createAttackMixer;
else window.BattleAttacks = createAttackMixer(attackSoundBank);
