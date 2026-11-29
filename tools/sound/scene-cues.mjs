import assert from "node:assert/strict";
import {execFileSync} from "node:child_process";
import {createHash} from "node:crypto";
import {writeFile} from "node:fs/promises";
import {join} from "node:path";
import {fileURLToPath,pathToFileURL} from "node:url";
import {openPerformances} from "./performances.mjs";
import {defaultResultId,resultScores} from "./result-scores.mjs";

const [, , studio, work] = process.argv;
const fromStudio = file => import(pathToFileURL(join(studio,file)).href);
const [{sampleRate,recording,sources},{renderRecording},{encodeWav}] = await Promise.all([
  openPerformances(studio),fromStudio("engine/recording.ts"),fromStudio("engine/wav.ts"),
]);
const note = (source, at, pitch, length, gain, options = {}) => ({source,at,pitch,length,gain,...options});
const harp = (at,pitch,length,gain,pan) => note("arrival-harp",at,pitch,length,gain,{pan});
const mainScore = resultScores.find(score=>score.id===defaultResultId);
const scenes = {
  victory:mainScore.victory,
  defeat:mainScore.defeat,
  recruit:[
    note("rally-banner",0,0,.64,.52,{cutoffHz:6000,pan:-.24}),
    harp(.075,-5,.47,.45,-.34),harp(.22,0,.49,.52,-.17),harp(.36,4,.50,.57,.02),harp(.49,7,.50,.64,.19),
    harp(.64,12,1.11,.78,.22),harp(.65,0,1.21,.62,-.18),harp(.72,7,1.03,.50,.06),
    note("arrival-glock",.64,0,1.06,.41,{pan:.13}),note("bass-drum",.72,4,.55,.26),
  ],
  joinMark:[harp(0,0,.36,.54,-.12),harp(.095,7,.42,.62,.06),note("arrival-glock",.17,0,.52,.40,{pan:.12})],
  level:[
    note("violin-pluck",0,-12,.155,.62,{pan:-.18}),note("violin-pluck",.115,-9,.17,.54,{pan:.14}),
    note("violin-cantabile",.223,-7,.161,.57,{pan:.07,fadeOut:.035}),
    note("violin-cantabile",.368,0,.64,.81,{pan:.16,fadeOut:.18}),
    note("fiddle-long",.368,3,.64,.47,{pan:-.22,fadeOut:.21}),
    note("viola-long",.38,5,.58,.38,{pan:.02,fadeOut:.19}),
  ],
  evolve:[
    note("glass-bow",0,-7,1.48,.49,{fadeIn:.19,fadeOut:.42,pan:-.18}),
    note("prism-unfold",.18,-2,1.36,.49,{fadeIn:.14,fadeOut:.26,pan:.22}),
    note("glass-bow",.98,0,1.16,.55,{fadeIn:.25,fadeOut:.31,pan:.14}),
    note("prism-unfold",1.62,3,.97,.60,{fadeIn:.08,fadeOut:.23,pan:-.15}),
    harp(2.25,7,.89,.31,.12),harp(2.47,12,.91,.34,-.20),
  ],
  evolved:[
    note("glass-bow",0,5,.83,.53,{fadeIn:.026,fadeOut:.20,pan:-.18}),
    harp(0,0,1.05,.55,.16),harp(.035,7,.96,.49,-.22),note("arrival-glock",.07,4,1.04,.40,{pan:.12}),
  ],
  reinforce:[
    note("reserve-canter",0,0,1.06,.39,{pan:.35,cutoffHz:2400,fadeIn:.10,fadeOut:.16}),
    note("horse-whinny",.17,-1,.83,.46,{pan:.31,start:.06,fadeIn:.08,fadeOut:.22}),
    ...[[.00,-2,.32,.42],[.085,1,.21,.36],[.153,-1,.31,.30],
        [.32,-2,.49,.22],[.399,1,.34,.16],[.461,0,.48,.11],
        [.614,-3,.67,.04],[.689,1,.42,-.02],[.751,-1,.63,-.07],
        [.904,-3,.80,-.15],[.974,1,.52,-.21],[1.035,-2,.71,-.26]]
      .map(([at,pitch,gain,pan])=>note("hoof-strike",at,pitch,.112,gain,{pan,start:pitch>0?.133:0,cutoffHz:3600,fadeOut:.034})),
  ],
};
const commands = {
  assault:[
    note("snare-left",0,2,.11,.54,{pan:-.22}),note("snare-right",.087,1,.10,.40,{pan:.24}),
    note("fanfare-tongue",.012,0,.125,.67,{pan:-.08}),note("fanfare-tongue",.162,0,.10,.53,{pan:-.08}),
    note("fanfare-open",.285,7,.39,.72,{pan:.10,fadeOut:.09}),note("bass-drum",.27,1,.35,.49),
    note("column-steps",.34,0,.54,.59,{pan:.18,cutoffHz:4800}),note("isolated-hardwood-footstep",.53,-3,.22,.32,{pan:-.28}),
  ],
  supply:[
    note("bottle-cork-pull",0,1,.14,.57,{start:.306,pan:-.15,fadeOut:.035}),
    note("field-milk-pour",.090,2,.81,.64,{start:.06,pan:.12,fadeOut:.10}),
    note("canteen-glug",.12,-1,.70,.76,{pan:-.06,fadeOut:.10}),
    note("water-drops-from-spout",.80,2,.19,.34,{pan:.16}),
  ],
};
const feedback = {
  key:[
    note("isolated-linear-key-travel",0,-3,.047,.56,{cutoffHz:2600}),
    note("felt-keycap",.002,-2,.047,.39,{cutoffHz:1700,fadeOut:.018}),
  ],
  miss:[
    note("typebar-snag",0,0,.124,.77,{start:.139,cutoffHz:3600,fadeOut:.013}),
    note("guiro-fast",.006,-7,.121,.46,{cutoffHz:2300,fadeOut:.012}),
  ],
  word:[
    note("book-page-turn",0,4,.147,.56,{start:.071,pan:-.15,fadeOut:.025}),
    note("dispatch-seal",.086,-2,.17,.85,{start:.211,pan:.06,fadeOut:.046}),
  ],
  ready:[
    note("signal-bell-trill",0,-17,.154,.64,{start:.15,pan:-.11,cutoffHz:4750,fadeOut:.027}),
    note("signal-bell-trill",.255,-17,.191,.69,{start:.15,pan:.13,cutoffHz:4750,fadeOut:.038}),
    ...[0,.037,.074,.111,.255,.292,.329,.366,.403].map((at,i)=>
      note("isolated-small-clapper-strike",at,i%2?-4:-1,.047,i%2?.33:.43,{pan:i%2?-.14:.14,cutoffHz:4400,fadeOut:.018})),
    note("quay-bell",.404,-4,.17,.26,{pan:.08,cutoffHz:4200,fadeOut:.09}),
  ],
  breach:[
    note("masonry-break",0,-2,.35,.84,{pan:-.06}),
    note("wall-shear",0,-4,.23,.44,{cutoffHz:850,pan:.08}),
    note("cave-in",.102,-2,.79,.79,{start:.365,pan:.14,cutoffHz:5300,fadeOut:.17}),
    note("tumbling-stone",.414,-5,.24,.68,{start:1.481,pan:-.20}),
    note("tumbling-stone",.825,1,.18,.39,{start:2.627,pan:.24}),
  ],
  deploy:[
    note("wooden-drawer-open",0,5,.128,.45,{start:.133,cutoffHz:3600,pan:-.17,fadeOut:.032}),
    note("march-piece",.119,-2,.145,.85,{start:.337,pan:.09,fadeOut:.04}),
  ],
  start:[note("gate-gong",0,0,1.38,.90,{pan:.02,fadeOut:.41})],
};

// Reflection delay in samples at 32 kHz and gain for the two sides of each room.
const rooms = {
  stage:[[1536,2240,.10,.085]], desk:[[610,942,.077,.06]], dry:[],
  yard:[[2590,3424,.052,.067]], hall:[[1430,2030,.19,.16],[3650,4070,.14,.12],[6010,6650,.084,.09],[8460,9090,.045,.039]],
};
async function voice(n,length) {
  const rate=2**(n.pitch/12);
  let pcm;
  if (n.source.startsWith("chip-")) {
    const pulse=n.source==="chip-pulse";
    sources[n.source]={title:pulse?"Pulse, 25% duty cycle":"16-step triangle",origin:"Original chip synthesis"};
    pcm=new Float32Array(length);
    let phase=0;
    for (let i=0;i<length;i++) {
      const delta=261.626*rate*2**((n.bend??0)*i/(12*length))/sampleRate;
      if (pulse) {
        // Smooth the two discontinuities over one sample on each side (polyBLEP).
        const edge=t=>t<delta ? -((1-t/delta)**2) : t>1-delta ? (1+(t-1)/delta)**2 : 0;
        pcm[i]=(phase<.25?1:-1)+.5+edge(phase)-edge((phase+.75)%1);
      } else pcm[i]=Math.round((1-4*Math.abs(phase-.5))*7.5)/7.5;
      phase=(phase+delta)%1;
    }
  } else {
    const frames=n.bend ? Math.ceil(length*Math.max(1,2**(n.bend/12)))+2 : length;
    pcm=renderRecording({sampleRate,frames},await recording(n.source),{speed:rate,startSec:n.start??0,cutoffHz:n.cutoffHz});
    if (n.bend) {
      const input=pcm;
      pcm=new Float32Array(length);
      let position=0;
      for (let i=0;i<length;i++) {
        const j=Math.floor(position);
        pcm[i]=input[j]+(input[j+1]-input[j])*(position-j);
        position+=2**(n.bend*Math.max(0,(i/length-.18)/.82)/12);
      }
    }
    if (n.drive) {
      const peak=pcm.reduce((p,v)=>Math.max(p,Math.abs(v)),.0001);
      pcm=pcm.map(v=>Math.tanh(v*n.drive/peak));
    }
  }
  return pcm;
}
async function mix(layers,room="stage",minimumTail=.11) {
  const end = Math.max(...layers.map(n=>{
    const reflections=rooms[n.room??room];
    const tail=Math.max(minimumTail,...reflections.map(([l,r])=>Math.max(l,r)/sampleRate+.016));
    return n.at+n.length+tail;
  }));
  const frames = Math.ceil(end*sampleRate);
  const left = new Float32Array(frames), right = new Float32Array(frames);
  for (const n of layers) {
    const reflections=rooms[n.room??room];
    const length = Math.round(n.length*sampleRate);
    const pcm = await voice(n,length);
    const peak = pcm.reduce((max,v) => Math.max(max,Math.abs(v)),0);
    assert(peak > .0001,n.source);
    const pan = n.pan ?? 0, at = Math.round(n.at*sampleRate);
    const attack = Math.max(1,Math.round((n.fadeIn ?? .0015)*sampleRate));
    const release = Math.max(1,Math.round((n.fadeOut ?? Math.min(.085,n.length*.23))*sampleRate));
    const l = Math.sqrt((1-pan)/2), r = Math.sqrt((1+pan)/2);
    for (let i=0;i<pcm.length;i++) {
      const v = pcm[i] * n.gain/peak * Math.min(1,i/attack,(length-i-1)/release);
      left[at+i] += v*l; right[at+i] += v*r;
      for (const [dl,dr,gl,gr] of reflections) {
        left[at+i+dl] += v*r*gl; right[at+i+dr] += v*l*gr;
      }
    }
  }
  let peak = 0, energy = 0;
  for (let i=0;i<frames;i++) {
    peak = Math.max(peak,Math.abs(left[i]),Math.abs(right[i]));
    energy += left[i]**2+right[i]**2;
  }
  const gain = Math.min(.84/peak,.153/Math.sqrt(energy/(2*frames)));
  for (let i=0;i<frames;i++) { left[i] *= gain; right[i] *= gain; }
  return [left,right];
}
const locations = {victory:mainScore.room,defeat:mainScore.room,key:"dry",miss:"dry",word:"desk",ready:"desk",
  start:"yard",deploy:"dry",breach:"yard",reinforce:"yard",supply:"desk"};
const clips={};
async function renderCues(scores) {
  const entries=[];
  for (const [cue,layers] of Object.entries(scores)) {
    clips[cue] = await mix(layers,locations[cue],locations[cue]==="dry"?.006:.11);
    const wav = Buffer.from(encodeWav(clips[cue],sampleRate));
    await writeFile(join(work,cue+".wav"),wav);
    entries.push({cue,sha256:createHash("sha256").update(wav).digest("hex"),layers});
  }
  return entries;
}
const files=await renderCues(scenes), orders=await renderCues(commands), field=await renderCues(feedback);
const media=fileURLToPath(new URL("../../preview/media/sfx/",import.meta.url));
function writeReel(filename,segments) {
  const reel=[0,1].map(ch=>{
    const size=segments.reduce((n,{clip,gap})=>n+clip[ch].length+Math.round(gap*sampleRate),0);
    const out=new Float32Array(size);
    let at=0;
    for (const {clip,gap} of segments) {out.set(clip[ch],at);at+=clip[ch].length+Math.round(gap*sampleRate);}
    return out;
  });
  execFileSync("ffmpeg",["-v","error","-y","-i","pipe:0","-af","volume=0.72","-codec:a","libmp3lame","-b:a","192k","-map_metadata","-1",join(media,filename)],{input:Buffer.from(encodeWav(reel,sampleRate))});
}
const order = ["victory","recruit","defeat","reinforce","level","evolve","evolved"];
writeReel("field-scenes.mp3",order.map((k,i)=>({clip:clips[k],gap:i===order.length-1?0:.48})));
writeReel("battle-result.mp3",[{clip:clips.victory,gap:.43},{clip:clips.defeat,gap:0}]);
writeReel("field-orders.mp3",[{clip:clips.assault,gap:.53},{clip:clips.supply,gap:0}]);
const fieldSequence=["key","key","key","key","miss","word","ready","supply","start","deploy","breach","reinforce","level"];
writeReel("field-feedback.mp3",fieldSequence.map((id,i)=>({clip:clips[id],gap:i<3?.075:i===fieldSequence.length-1?0:.38})));
await writeFile(join(work,"scene-credits.json"),JSON.stringify({sources,files,orders,field},null,2));

const patterns=[], alternatives={}, arrangements=[], comparison=[];
for (const {id,name,instruments,victoryText,defeatText,room,...score} of resultScores) {
  const pattern={id,name,instruments,victoryText,defeatText};
  const pair={id,name,room};
  for (const side of ["victory","defeat"]) {
    const isMain=id===defaultResultId;
    const clip=isMain?clips[side]:await mix(score[side],room);
    const wav=Buffer.from(encodeWav(clip,sampleRate));
    comparison.push({clip,gap:side==="victory"?.43:.90});
    if (!isMain) {
      const flac=execFileSync("ffmpeg",["-v","error","-i","pipe:0","-map_metadata","-1","-compression_level","8","-f","flac","pipe:1"],{input:wav});
      alternatives[id+"-"+side]=flac.toString("base64");
    }
    await writeFile(join(work,`result-${id}-${side}.wav`),wav);
    pair[side]={sha256:createHash("sha256").update(wav).digest("hex"),layers:score[side]};
  }
  patterns.push(pattern); arrangements.push(pair);
}
comparison.at(-1).gap=0;
writeReel("result-pairs.mp3",comparison);
const resultSources=new Set(resultScores.flatMap(s=>[...s.victory,...s.defeat].map(n=>n.source)));
await writeFile(join(media,"result-credits.json"),JSON.stringify({sources:Object.fromEntries([...resultSources].map(k=>[k,sources[k]])),arrangements},null,2)+"\n");
await writeFile(join(media,"result-options.js"),"const resultSoundOptions = "+JSON.stringify({defaultId:defaultResultId,patterns})+";\n");
await writeFile(join(media,"result-clips.js"),"const resultClips = "+JSON.stringify(alternatives)+";\n");
