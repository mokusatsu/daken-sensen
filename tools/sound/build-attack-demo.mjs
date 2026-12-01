import assert from "node:assert/strict";
import {execFileSync} from "node:child_process";
import {createHash} from "node:crypto";
import {mkdir, readFile, writeFile} from "node:fs/promises";
import {homedir} from "node:os";
import {join, resolve} from "node:path";
import {fileURLToPath, pathToFileURL} from "node:url";
import createAttackMixer from "../../game/attack-audio.js";
import game from "../../game/battle-art.js";
import catalog from "../../game/character-catalog.js";
import {openPerformances} from "./performances.mjs";
import {materials, sampleCuts, vectors} from "./attack-voices.mjs";

const root = fileURLToPath(new URL("../../", import.meta.url));
const studio = resolve(process.argv[2] || join(homedir(), ".agents", "skills", "lumina-sfx"));
const fromStudio = file => import(pathToFileURL(join(studio, file)).href);
const [{renderSound}, {renderRecording}, {biquad}, {encodeWav}, project, library] = await Promise.all([
  fromStudio("engine/render.ts"), fromStudio("engine/recording.ts"), fromStudio("engine/dsp.ts"), fromStudio("engine/wav.ts"),
  readFile(join(studio, "package.json"), "utf8").then(JSON.parse),
  openPerformances(studio),
]);
const {sampleRate, recording, sources} = library;
const factors = [4, 2, 1, .5, .25, 0];
const types = {}, roles = {}, stems = {};
const pcmHash = createHash("sha256");
let pcmBytes = 0;

// A string colours the current while the gap conducts. Its pitched sustain never continues past a spark.
function distortArc(arc, string, holdMs) {
  const cabinet = biquad("lowpass", 3250, .76, sampleRate);
  const peak = arc.reduce((max,v)=>Math.max(max,Math.abs(v)), .0001);
  const release = Math.exp(-1 / (sampleRate * .0035));
  const hold = Math.round(sampleRate * holdMs / 1000);
  let envelope = 0;
  for (let i=0;i<arc.length;i++) {
    const current = arc[i] / peak;
    envelope = Math.max(Math.abs(current),envelope * release);
    const grain = Math.tanh(7 * string[i]);
    const saturated = cabinet(Math.tanh(current * (4.8 + 3.9 * grain)));
    const gate = Math.min(1, 3 * envelope) * Math.max(0, 1 - i / hold);
    arc[i] = .76 * current + .42 * saturated + .23 * grain * gate;
  }
}

// Bring up the fault's rolling body between cracks. The direct blow is mixed separately.
function compressTake(samples, {thresholdDb, ratio, releaseMs}) {
  const threshold = 10 ** (thresholdDb / 20);
  const release = Math.exp(-1000 / (sampleRate * releaseMs));
  let envelope = 0, peak = 0;
  for (let i = 0; i < samples.length; i++) {
    envelope = Math.max(Math.abs(samples[i]), envelope * release);
    const gain = (threshold / Math.max(threshold, envelope)) ** (1 - 1 / ratio);
    samples[i] *= gain;
    peak = Math.max(peak, Math.abs(samples[i]));
  }
  if (peak > 0) {
    const makeup = .85 / peak;
    for (let i = 0; i < samples.length; i++) samples[i] *= makeup;
  }
}

async function renderStem(id) {
  if (stems[id]) return;
  const spec = sampleCuts[id];
  assert(spec, "No sound cut for "+id);
  const original = await recording(spec.source);
  const string = spec.string ? await recording(spec.string) : null;
  const frames = Buffer.from(original.takes[spec.take], "base64").length/2;
  const available = (frames/original.sampleRate-spec.start)/(spec.speed || 1);
  assert(available>0,id+" starts past the end of its take");
  const durationSec = Math.min(spec.duration,available);
  const samples = renderSound({
    id,name:id,category:"Impacts",tags:[],loopable:false,params:{},durationSec,immediateOnset:true,targetRmsDbfs:-17,
    render(ctx) {
      const pcm = renderRecording(ctx,original,{seed:spec.take,startSec:spec.start,speed:spec.speed,cutoffHz:spec.cutoffHz});
      if (string) distortArc(pcm,renderRecording(ctx,string),spec.stringMs);
      const rumble=spec.highpassHz && biquad("highpass",spec.highpassHz,.71,sampleRate);
      const fadeOut=Math.min(.058,durationSec*.19)*sampleRate;
      for (let i=0;i<pcm.length;i++) {
        const sample=rumble ? rumble(pcm[i]) : pcm[i];
        pcm[i]=sample*Math.min(1,i/(sampleRate*.0012),(pcm.length-i-1)/fadeOut);
      }
      return pcm;
    },
  },{},sampleRate);
  if (spec.compression) compressTake(samples,spec.compression);
  assert(samples.some(v=>Math.abs(v)>.02) && samples.every(v=>Number.isFinite(v) && Math.abs(v)<=1),id);
  const bytes=Buffer.alloc(samples.length*2);
  samples.forEach((v,i)=>bytes.writeInt16LE(Math.round(v*32767),i*2));
  stems[id]=bytes.toString("base64"); pcmHash.update(bytes); pcmBytes+=bytes.length;
}
const usedCuts=new Set();
const creditsByType={};
for (const [type,family] of Object.entries(materials)) {
  const [name]=catalog.types[type];
  const color=catalog.typeThemes[type];
  assert.deepEqual(Object.keys(family.attacks),Object.keys(vectors),"Role coverage "+type);
  types[type]={name,color,...family}; creditsByType[type]={};
  for(const [role,cue] of Object.entries(family.attacks)) {
    const ids=[cue.contact,cue.texture,cue.second,cue.tail].filter(Boolean);
    ids.forEach(id=>usedCuts.add(id));
    const names=ids.flatMap(id=>[sampleCuts[id].source,sampleCuts[id].string].filter(Boolean));
    creditsByType[type][role]={name:cue.label,sources:[...new Set(names)]};
  }
}
for(const id of usedCuts) await renderStem(id);
for(const [role,vector] of Object.entries(vectors)) {
  const card=game.cards.find(unit=>unit.role===role);
  const hits=card.impactFrames.map(frame=>(frame-card.impactFrames[0])/game.fps);
  roles[role]={name:card.roleName,...vector,hits};
}
const bank={sampleRate,types,roles,factors,stems,matchups:game.matchups,
  cards:game.cards.map(({id,type,role})=>({id,type,role}))};
const dest=join(root,"preview/media/sfx");
const gameDest=join(root,"game/media/sfx");
await Promise.all([mkdir(dest,{recursive:true}),mkdir(gameDest,{recursive:true})]);
await writeFile(join(gameDest,"attack-bank.js"),"const attackSoundBank = "+JSON.stringify(bank)+";\n");
await writeFile(join(gameDest,"attack-credits.json"),JSON.stringify({
  renderer:"Lumina SFX",version:project.version,renderedPcmSha256:pcmHash.digest("hex"),
  edits:"Mono excerpts selected, filtered, levelled and mixed for game playback. Per-cut timing and processing are listed under cuts.",
  sources, cuts:Object.fromEntries([...usedCuts].map(id=>[id,sampleCuts[id]])), types:creditsByType,
},null,2)+"\n");

const audio=createAttackMixer(bank);
function exportReel(filename, clips) {
  const pause=Math.round(.43*sampleRate);
  const length=clips.reduce((n,c)=>n+c.left.length,0)+(clips.length-1)*pause;
  const left=new Float32Array(length), right=new Float32Array(length);
  let start=0;
  for(const clip of clips) {
    left.set(clip.left,start); right.set(clip.right,start);
    start+=clip.left.length+pause;
  }
  // Match the desk's initial listening level and leave headroom for the MP3 decoder.
  execFileSync("ffmpeg",["-v","error","-y","-i","pipe:0","-af","volume=0.72","-codec:a","libmp3lame","-b:a","192k","-map_metadata","-1",
    join(dest,filename)],{input:Buffer.from(encodeWav([left,right],sampleRate))});
}
exportReel("attack-demo-poison-six.mp3",factors.map(factor=>audio.compose({type:"P",role:"m",factor})));
exportReel("attack-demo-poison-roles.mp3",["r","b","s"].map(role=>audio.compose({type:"P",role,factor:1})));
exportReel("attack-demo-types.mp3",Object.keys(types).map(type=>audio.compose({type,role:"m",factor:1})));
exportReel("attack-demo-fire-electric.mp3",["F","E"].map(type=>audio.compose({type,role:"c",factor:1})));
exportReel("attack-demo-roles.mp3",Object.keys(roles).map(role=>audio.compose({type:"F",role,factor:1})));
for(const [type, filename] of [["E","electric"],["B","insects"],["V","birds"],["D","ground"]]) {
  exportReel("attack-demo-"+filename+".mp3",Object.keys(roles).map(role=>audio.compose({type,role,factor:1})));
}
exportReel("attack-demo-stone-steel.mp3",["R","M"].flatMap(type=>["m","b","h"].map(role=>audio.compose({type,role,factor:1}))));
exportReel("attack-demo-dragon.mp3",["m","b","h"].map(role=>audio.compose({type:"L",role,factor:1})));
console.log(Object.keys(types).length+"タイプ・"+Object.keys(roles).length+"役割・"+factors.length+"段階",usedCuts.size+"素材",Math.round(pcmBytes/1024)+" KiB PCM");
