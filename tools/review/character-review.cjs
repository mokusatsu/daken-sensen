"use strict";

const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const {createHash} = require("node:crypto");
const {execFileSync} = require("node:child_process");
const {renderRaw,viewportFor} = require("../export-super-form-turntable.cjs");

const catalog = "game/character-catalog.js", evolution = "game/character-evolution.js";
const game = "game/chiba-models.js", designs = "preview/super-form-motif-designs.js";
const builder = "preview/super-form-motif-models.js";
const poses = "preview/super-form-models.js", stories = "preview/super-form-stories.js";
const renderFiles = ["game/evolution-bodies.js","game/evolution-models.js"];
const sources = [catalog,evolution,game,designs,builder,poses,stories];
const readFile = file => fs.readFileSync(path.resolve(__dirname,"../..",file),"utf8");
const hash = x => createHash("sha256").update(JSON.stringify(x)).digest("hex");
const norm = x => (x || "").normalize("NFKC").replace(/[\s\p{P}]/gu,"");
function evaluate(code) {
  return vm.runInNewContext(code,{document:{currentScript:{src:""}}},
    {timeout:5000,codeGeneration:{strings:false,wasm:false}});
}

function profileGroups(read=readFile) {
  const code = read(poses).replace(/return\s*\{\s*model\s*\};/, "return {profiles,individual};");
  const data = evaluate(read(stories)+"\n"+code+"\n;({stories:SuperFormStories,...SuperFormModels})");
  const groups = new Map();
  for (const [id,[kind]] of Object.entries(data.stories)) {
    const pose = data.individual[id] ?? data.profiles[kind];
    if (id==="1" && kind==="seal" && !pose) continue; // super-forms.js の専用モデル
    if (!pose) throw Error("未定義の造形 "+id);
    const key = pose.sections.join(";").replace(/\b[a-z]+\s*(?=;|$)/g,"").replace(/\s+/g," ");
    if (!groups.has(key)) groups.set(key,{kind,shape:hash(key),ids:[]});
    groups.get(key).ids.push(Number(id));
  }
  return [...groups.values()];
}

function load(read=readFile, preview=false) {
  const code = [catalog,evolution,game].map(read).join("\n");
  const data = evaluate(code+"\n;({units:CharacterCatalog.units,evolution:CharacterEvolution,designs:SuperMotifDesigns,models:chibaModels})");
  if (preview) data.designs = evaluate(read(designs)+"\n;SuperMotifDesigns");
  return Array.from(data.units,unit => {
    const id=unit.id, line=data.evolution.lines[id-1], design=data.designs[id];
    const texts=[0,1,2].map(i=>data.evolution.flavorAt(unit,i));
    texts.push(design?.flavor ?? data.evolution.flavorAt(unit,3));
    const looks=[unit.look,...line.looks];
    const {story,title,flavor,style,key,id:recordId,type,...geometry} = design || data.models[id-1];
    return {id,texts,looks,geometry,story,title,fromDesign:!!design};
  });
}

function inspectText(rows) {
  const seen = new Map(), duplicates=[], descriptions=[];
  for (const {id,texts,looks} of rows) {
    const shapes = looks.map(norm);
    for (const [i,text] of texts.entries()) {
      const key = norm(text), label = id+"形態"+(i+1);
      if (!key) throw Error("図鑑文なし "+label);
      if (seen.has(key)) duplicates.push(seen.get(key)+"＝"+label);
      else seen.set(key,label);
      if (shapes.includes(key)) descriptions.push(label);
    }
  }
  return {duplicates,descriptions};
}

function gallery(read=readFile,preview=false) {
  const code=[catalog,"game/character-sprites.js",evolution,...renderFiles,
    ...(preview?[designs,builder]:[game])].map(read).join("\n");
  const api = evaluate(code+"\n;({units:CharacterCatalog.units,renderer:createCharacterSprites(.58),place:EvolutionBodies.placeRecipe,evolvedModel,models:SuperMotifModels,records:typeof chibaModels==='undefined'?[]:chibaModels})");
  const renderer = api.renderer;
  return (id,geometry) => {
    const unit=api.units[id-1];
    const mature=api.evolvedModel(unit,2,renderer.spriteFor(unit));
    const loss=geometry && faceLoss(geometry,mature,api.place);
    const model=unit.sourceId ? {...unit,...api.records[id-1]} : api.models.model(unit,mature);
    const viewport=viewportFor([renderer.spriteFor(mature),renderer.spriteFor(model)]);
    const frames=[renderRaw(renderer,mature,0,viewport)];
    for (let angle=0;angle<360;angle+=45) frames.push(renderRaw(renderer,model,angle,viewport));
    return {frames,loss};
  };
}

function sheet(frames) {
  const width=frames[0].readUInt32LE(),height=frames[0].readUInt32LE(4);
  const pixels=Buffer.concat(frames.map(f=>f.subarray(8)));
  const png=execFileSync("ffmpeg",["-v","error","-f","rawvideo","-pix_fmt","rgba","-s",width+"x"+height,
    "-i","pipe:0","-vf","tile=3x3:padding=2:color=gray,scale=iw*2:ih*2:flags=neighbor",
    "-frames:v","1","-f","image2pipe","-vcodec","png","pipe:1"],{input:pixels,timeout:15000});
  if (!png.length) throw Error("比較画像が空です");
  return "data:image/png;base64,"+png.toString("base64");
}
const visualRules = {
  duplicate:"左上は変身前。残る8枚は同じ変身後の45度刻みの回転図。単一の視点内に、同じ複合物をずらして重ねた二重像・不自然に分離した複製が見えるか。対の手足や車輪、構造上必要な繰り返しは除外する。",
  primitive:"変身後は単純な板・箱・球・円筒を貼り付けたり左右反転で並べたりするだけで外形の大半を作り、立体としてのつながりや固有の造形が乏しいか。機能的な対称性、建物の屋根材や機械の部品の規則性だけでは該当しない。",
  identity:"変身前の顔や頭の識別に不可欠な特徴が、変身後に別の面で塗り潰されたり取り除かれ、別の顔に置き換わっているか。視点・陰・装備による部分的な隠れだけでは該当しない。"
};

function parts(recipe) {
  return (recipe || "").split(";").map(s=>s.trim().split(/\s+/)).filter(p=>p[0]);
}

// 前後のレイヤーで複数の異種部品が同じだけ移動しているかを比較する。
function repeatedAssembly(back,front) {
  const a=parts(back), b=parts(front);
  for (let i=0;i+2<a.length;i++) {
    const triple=a.slice(i,i+3);
    if (new Set(triple.map(p=>p[0])).size!==3 || triple.some(p=>!/^([bekltvra])$/.test(p[0]))) continue;
    for (let j=0;j+2<b.length;j++) {
      const shift=Number(b[j][2])-Number(a[i][2]);
      if (Math.abs(shift)<6) continue;
      const match=triple.every((p,k)=>{
        const q=b[j+k];
        return p.length===q.length && p[0]===q[0] && p.slice(1,-1).every((v,n)=>{
          const move=n===1 || (n===4 && /^(l|a)$/.test(p[0])) ? shift : 0;
          return Number.isFinite(+v) ? Math.abs(+v+move-Number(q[n+1]))<=1.5 : v===q[n+1];
        });
      });
      if (match) return "前後の複合部品が重複（奥行き差"+shift+"、"+triple.map(p=>p[0]).join("・")+"）";
    }
  }
}

function mirrorSolid(geometry) {
  const all=parts([geometry.back,geometry.front].join(";"));
  // 箱・楕円体・錐台の外接寸法を比較する。t は高さ・下半径・上半径・奥行き係数。
  const solids=all.filter(p=>/^[bet]$/.test(p[0])).map(([op,x,y,z,w,d,h,depth])=>
    op==="t" ? [+w,2*Math.max(d,h),2*Math.max(d,h)*Number(depth)] : [2*w,2*d,2*h]);
  if (!solids.some(dims=>Math.min(...dims)>=32)) return;
  const set=new Set(all.map(p=>p.join(" ")));
  let mirrored=0;
  for (const p of all) {
    // 左右の車輪・ハブに相当する薄い円盤は数えない。
    if (p[0]==="e" && +p[4]<=Number(p[5])/2 && +p[5]===+p[6]) continue;
    const q=[...p];
    if (p[0]==="s") {
      for(let n=3;n<p.length;n++) q[n]=p[n].replace(/^-?[\d.]+/,s=>String(-Number(s)));
    } else if (/^[bekltvra]$/.test(p[0])) {
      q[1]=String(-Number(q[1]));
      if (/^[la]$/.test(p[0])) q[4]=String(-Number(q[4]));
    }
    if (q.join(" ")!==p.join(" ") && set.has(q.join(" "))) mirrored++;
  }
  if (mirrored>=8 && mirrored/all.length>=.6) return "大型の基本立体と左右反転部品に集中（"+mirrored+"/"+all.length+"）";
}

function faceLoss(geometry,mature,place) {
  if (!geometry.faceSurface || !geometry.omitBodyParts?.length || !mature.inheritedBody) return;
  const {recipe,origin}=mature.inheritedBody;
  const body=place(recipe,...origin.map(x=>-x)).map(x=>x.split(" "));
  const face=body.find(p=>p[0]==="f");
  if (!face) return;
  for (const [op,x,y,z,x2,y2,z2,r,color] of body) {
    if (!/^[la]$/.test(op) || !geometry.omitBodyParts.includes(op+" "+color)) continue;
    if (Math.abs(+x-Number(face[1]))<=Number(face[3]) && +y>=Number(face[2])-1 &&
        +y2>Number(face[2])+Number(face[3])) return "顔の前に突き出す部品を削除し、顔を別の面で覆っています";
  }
}

function structure(rows,changed) {
  const problems=[],seen=new Map();
  for (const {id,geometry:g} of rows) {
    const sequence=parts([g.back,g.front,g.fixedFront,g.recipe].join(";"));
    if (!sequence.length) throw Error("造形データなし ID"+id);
    // 色と全体の移動・拡縮を除いた部品配置の一致。
    const coords=sequence.filter(p=>/^[bekltvra]$/.test(p[0]));
    const first=coords[0];
    const scale=Math.max(1,...coords.map(p=>Math.abs(+p[1]-Number(first[1]))));
    const signature=hash(sequence.map(p=>{
      if (!/^[bekltvra]$/.test(p[0])) return [p[0],...p.slice(2)];
      return [p[0],...p.slice(1,-1).map((v,n)=>{
        const axis=n<3?n:/^[la]$/.test(p[0])&&n<6?n-3:-1;
        return Number.isFinite(+v)?Math.round(100*(Number(v)-(axis<0?0:Number(first[axis+1])))/scale):v;
      })];
    }));
    if (seen.has(signature) && (changed.has(id)||changed.has(seen.get(signature))))
      problems.push("ID"+id+" と ID"+seen.get(signature)+" の部品配置が一致");
    else seen.set(signature,id);
    if (!changed.has(id)) continue;
    for(const reason of [repeatedAssembly(g.back,g.front),mirrorSolid(g)]) if (reason) problems.push("ID"+id+" "+reason);
  }
  return problems;
}

function signatures(rows) {
  return Object.fromEntries(rows.map(r=>[r.id,{
    text:hash([r.texts,r.looks,r.story,r.title]), model:hash(r.geometry)
  }]));
}

function baseline(files,read=readFile) {
  if (!files[catalog] || !files[evolution] || !files[game]) return {};
  const state={main:signatures(load(read))};
  if (files[designs]) state.preview=signatures(load(read,true));
  if (files[stories] && files[poses]) state.poses=hash(profileGroups(read));
  return state;
}

function checkProfiles(read,previous) {
  const groups=profileGroups(read);
  if (previous===hash(groups)) return;
  const shared=groups.filter(g=>g.ids.length>1).sort((a,b)=>b.ids.length-a.ids.length);
  if (shared.length) throw Error("却下 共通造形 "+shared.length+"種類を"+
    shared.reduce((n,g)=>n+g.ids.length,0)+"体に流用 "+shared.slice(0,3).map(g=>g.kind+" ID"+g.ids.join("/")).join("、"));
}

// 比較画像の左上は第3形態。影と色を除き、8方向ごとに輪郭を正規化する。
function silhouette(frames) {
  const result=[];
  for (const frame of frames.slice(1)) {
    const w=frame.readUInt32LE(),h=frame.readUInt32LE(4);
    let left=w,right=-1,top=h,bottom=-1;
    for (let y=0;y<h;y++) for(let x=0;x<w;x++) {
      if (frame[11+4*(y*w+x)]<200) continue;
      left=Math.min(x,left);right=Math.max(x,right);top=Math.min(y,top);bottom=Math.max(y,bottom);
    }
    if (right<left) throw Error("造形の描画結果が空です");
    const size=Math.max(right-left+1,bottom-top+1);
    for (let y=0;y<32;y++) for(let x=0;x<32;x++) {
      const px=Math.round((left+right)/2+(x-15.5)*size/32);
      const py=Math.round((top+bottom)/2+(y-15.5)*size/32);
      result.push(+(px>=0 && px<w && py>=0 && py<h && frame[11+4*(py*w+px)]>=200));
    }
  }
  return Uint8Array.from(result);
}

function overlap(a,b) {
  let same=0,union=0;
  for (let i=0;i<a.length;i++) {
    same+=a[i]&b[i];
    union+=a[i]|b[i];
  }
  return same/union;
}

function prepare(changed,previous={},read=readFile) {
  const changedFile=file=>changed.has(file);
  const samples={"文章":[],"モデル":[]};
  if (changedFile(poses)||changedFile(stories)) checkProfiles(read,previous.poses);
  const main=[catalog,evolution,game].some(changedFile);
  const preview=[designs,builder].some(changedFile);
  const processed=new Set();
  for (const isPreview of [false,true]) {
    if (!(isPreview?preview:main)) continue;
    const rows=load(read,isPreview);
    const old=(isPreview?previous.preview:previous.main) || {};
    const next=signatures(rows);
    const {duplicates,descriptions}=inspectText(rows);
    if (duplicates.length||descriptions.length) throw Error("却下 図鑑文の重複"+duplicates.length+"組 "+
      duplicates.slice(0,5).join("、")+" 造形説明の流用"+descriptions.length+"件 "+descriptions.slice(0,4).join("、"));
    const ids=new Set();
    for(const r of rows) {
      if (isPreview && !r.fromDesign) continue;
      const {text,model}=next[r.id];
      const label=(isPreview?"試作":"本編")+" ID"+r.id;
      if (text!==old[r.id]?.text && !processed.has(text)) {
        samples["文章"].push({label,text:JSON.stringify({図鑑文:r.texts,物語:r.story,題名:r.title})});
        processed.add(text);
      }
      if ((model!==old[r.id]?.model || (isPreview && changedFile(builder))) && !processed.has(model)) ids.add(r.id);
    }
    const issues=structure(rows,ids);
    if (issues.length) throw Error("却下 "+issues.slice(0,10).join("\n"));
    if (!ids.size) continue;
    const render=gallery(read,isPreview), outlines=[];
    for (const id of ids) {
      const {frames,loss}=render(id,rows.find(r=>r.id===id).geometry);
      if (loss) throw Error("却下 ID"+id+" "+loss);
      const mask=silhouette(frames);
      const twin=outlines.find(other=>overlap(mask,other.mask)>=.96);
      if (twin) throw Error("却下 8方向の輪郭が酷似 ID"+twin.id+" / ID"+id);
      outlines.push({id,mask});
      samples["モデル"].push({label:(isPreview?"試作":"本編")+" ID"+id,image:sheet(frames)});
      processed.add(next[id].model);
    }
  }
  return samples;
}

async function reviewSamples(samples,key,decide,request) {
  for (const item of samples["モデル"]) {
    const issues=await decide(key,"モデル",[{label:"比較図",image:item.image}],request,visualRules);
    if (issues.length) throw Error("却下 "+item.label+" "+issues.join(" "));
  }
  const entries=samples["文章"];
  for(let i=0;i<entries.length;i+=8) {
    const group=entries.slice(i,i+8);
    const questions=Object.fromEntries(group.map((item,j)=>["entry_"+j,item.label+
      " の図鑑文4段階に同じ話・行動・結末の言い換えや、他キャラの名詞だけを交換した文章の流用があるか。成長のつながりや同一題材で異なる出来事を描くことは許容する。"]));
    const issues=await decide(key,"文章",group,request,questions);
    if (issues.length) throw Error("却下 図鑑文の反復 "+issues.join(" ").replace(/entry_(\d+)/g,(_,j)=>group[j].label));
  }
}

module.exports={sources,baseline,prepare,reviewSamples,inspectText,profileGroups,structure,load};
