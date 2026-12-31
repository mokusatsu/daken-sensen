"use strict";
// node tools/check-regional-format.cjs [usa/4 eu/26 ...] [--playwright PATH] [--browser PATH]
const {withPreviewPage,root}=require("./game/browser.cjs");
const {writeFileSync}=require("node:fs");
const {resolve}=require("node:path");
const assert=require("node:assert/strict");
const {stages}=require("../game/battle-art.js");
const args=process.argv.slice(2);
const selected=args.filter(s=>/^(japan|usa|eu|asia|africa|chiba|latam)\/\d+$/.test(s));
require("./check-field-heights.cjs").check(selected);

async function inspect(key) {
  const [country,num]=key.split("/"),id=Number(num);
  const entry=regionalBattleFields.find({country,id});
  const def=await regionalBattleFields.load(entry);
  if(def.formatVersion!==2 || def.id!==id || def.country!==country) throw Error("登録形式");
  const grids=[],bake=bakeFieldTerrain,makeScenery=createFieldScenery;
  let empty;
  createFieldScenery=function(...args){
    empty=makeScenery(...args);
    return makeScenery(...args);
  };
  bakeFieldTerrain=function(...args){
    const [,,grid,,height,top,highest]=args;
    if(grid.cell!==3.5 || grid.width!==2*grid.half+1 || grid.area!==grid.width**2 ||
       grid.area!==height.length || grid.area!==top.length || height.some(z=>z>highest))
      throw Error("地形の寸法または断面数が不正です");
    const g=bake(...args);
    grids.push(g);
    return g;
  };
  let field;
  try { field=createRegionalField(battleArt,def); }
  finally { bakeFieldTerrain=bake; createFieldScenery=makeScenery; }
  const {lanes,laneSpacing,forts,homes}=battleArt.fieldLayout;
  // 出撃直後は扇状に広がる。外接矩形の角はキャラが通らない。
  function onLane(u,v){
    const radius=laneSpacing/2;
    if(Math.abs(v)>lanes*radius || u<forts[0]-radius || u>forts[1]+radius)return false;
    if(u>=homes[0] && u<=homes[1])return true;
    const end=u<homes[0]?0:1,du=u-forts[end],dx=homes[end]-forts[end];
    for(let lane=0;lane<lanes;lane++){
      const dy=(lane-(lanes-1)/2)*laneSpacing;
      const t=Math.max(0,Math.min(1,(du*dx+v*dy)/(dx*dx+dy*dy)));
      if((du-t*dx)**2+(v-t*dy)**2<=radius**2)return true;
    }
    return false;
  }
  const ground=field.terrain ?? grids.at(-1);
  if(!grids.length || grids.some(g=>g.cell!==3.5))throw Error("格子 "+grids.map(g=>g.cell));
  const failures=new Set();
  for(let side=0;side<2;side++)for(let lane=0;lane<lanes;lane++)for(let j=0;j<=120;j++){
    const u=j<20?forts[side]+(homes[side]-forts[side])*j/20:
      homes[side]+(homes[1-side]-homes[side])*(j-20)/100;
    const v=(lane-(lanes-1)/2)*laneSpacing*Math.min(1,j/20);
    const z=ground.elevation(u,v), m=ground.materialAt?.(u,v);
    if(z!==0 || (m && def.walkableMaterials && !def.walkableMaterials.has(m)))
      failures.add(String(m)+"@"+z);
  }
  const {pitch,heading}=battleArt.camera, sin=Math.sin(heading*Math.PI/180),cos=Math.cos(heading*Math.PI/180);
  const [sx,sy,sw,sh,ox,oy,atlas]=battleArt.forts[1];
  const ally=new Image();
  ally.src=new URL(battleArt.atlases[atlas],new URL("../game/",document.baseURI)).href;
  await ally.decode();
  const images={};
  for(const small of [false,true]){
    const scene={width:small?880:1280,height:small?460:535,scale:(small ? .78 : 1.12)*.86,middle:small?206:238};
    const {width,height,scale,middle}=scene;
    const project=(u,v)=>[width/2+(-(u-500)*sin-v*cos)*scale,middle+((u-500)*cos-v*sin)*pitch*scale];
    const canvas=document.createElement("canvas");
    canvas.width=width;canvas.height=height;
    const ctx=canvas.getContext("2d",{willReadFrequently:true});
    ctx.imageSmoothingEnabled=false;
    const pixels=()=>new Uint32Array(ctx.getImageData(0,0,width,height).data.buffer);
    empty.paint(ctx,scene,project);
    const plain=pixels();
    field.paint(ctx,scene,project);
    const placed=pixels(), contact=ground.contactTolerance+.5/(scale*pitch);
    let overlap=0,hidden=0;
    for(let y=0;y<height;y++)for(let x=0;x<width;x++){
      const side=(x+.5-width/2)/scale,depth=(y+.5-middle)/(scale*pitch);
      const u=500-side*sin+depth*cos,v=-side*cos-depth*sin;
      if(!onLane(u,v)) continue;
      if(plain[y*width+x]!==placed[y*width+x])overlap++;
      if(ground.depthAt(scene,x,y,0)>depth+contact)hidden++;
    }
    if(overlap || hidden)failures.add(width+"px 景物"+overlap+" 地形"+hidden);
    if(field.hasMotion)field.paintMotion(ctx,scene,1);
    finishBattleBackdrop(ctx,width,height);
    field.drawEnemyFort(ctx,...project(forts[0],0),scale,1);
    const [x,y]=project(forts[1],0),s=1.65*(small?1.13:1);
    ctx.drawImage(ally,sx,sy,sw,sh,Math.round(x-ox*s),Math.round(y-oy*s),Math.round(sw*s),Math.round(sh*s));
    images[small?"compact":"normal"]=canvas.toDataURL().split(",")[1];
  }
  return {images,failures:[...failures]};
}

withPreviewPage("regional-format",async page=>{
  const errors=[];
  page.on("pageerror",e=>errors.push(e.message));
  await page.route("https://field.test/**",route=>{
    const path=new URL(route.request().url()).pathname;
    if(path==="/preview/check")return route.fulfill({contentType:"text/html; charset=utf-8",body:
      ["battle-art","character-sprites","regional-fields/index","regional-fields/field-terrain","regional-fields/landscape","regional-fields/regional-battlefield"].map(name=>'<script src="/game/'+name+'.js"></script>').join("")});
    if(!/^\/(preview|game)\/[a-zA-Z0-9_./-]+$/.test(path))return route.abort();
    return route.fulfill({path:resolve(root,"."+path)});
  });
  await page.goto("https://field.test/preview/check");
  const all=await page.evaluate(()=>Object.values(regionalFieldIndex).flat().map(e=>e.country+"/"+e.id));
  assert.deepEqual(all.sort(),stages.map(stage=>stage.country+"/"+stage.id).sort());
  const keys=selected.length?selected:all;
  for(const key of keys){
    const before=errors.length;
    try {
      const {images,failures}=await page.evaluate(inspect,key);
      for(const [name,data] of Object.entries(images))
        writeFileSync(key.replace("/","-")+"-"+name+".png",Buffer.from(data,"base64"));
      if(failures.length)errors.push(key+" 通路 "+failures.join(","));
    } catch(e){errors.push(key+" "+e.message.slice(0,320));}
    if(errors.length>before)console.error(errors.at(-1));
    if(errors.length>10)break;
  }
  assert.deepEqual(errors,[]);
  console.log(keys.length+"面の登録、格子、両陣営10列の通行面、通常・縮小描画を確認");
},args.filter(s=>!selected.includes(s))).catch(e=>{console.error(e);process.exitCode=1;});
