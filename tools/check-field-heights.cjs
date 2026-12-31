"use strict";
// node tools/check-field-heights.cjs [asia/5 ...] 省略時は本編・試作の全戦場。
const {readFileSync,readdirSync,existsSync}=require("node:fs");
const {resolve}=require("node:path");
const {compileFunction,runInNewContext}=require("node:vm");
const {pathToFileURL}=require("node:url");
const art=require("../game/battle-art.js");
const root=resolve(__dirname,"..");
const read=file=>readFileSync(resolve(root,file),"utf8");
const dir="game/regional-fields/";
const preview="preview/overseas-fields/";

function fields(){
  const index=runInNewContext(read(dir+"index.js")+"\nregionalFieldIndex");
  const files=new Map();
  for(const {country,id} of Object.values(index).flat()){
    const key=country+"/"+id;
    files.set(key,dir+key+".js");
  }
  if(!existsSync(resolve(root,preview)))return files;
  for(const country of readdirSync(resolve(root,preview),{withFileTypes:true})){
    if(!country.isDirectory())continue;
    const folder=preview+country.name+"/";
    for(const name of readdirSync(resolve(root,folder))){
      if(!/^\d+\.js$/.test(name))continue;
      const key=country.name+"/"+name.slice(0,-3);
      if(!files.has(key))files.set(key,folder+name);
    }
  }
  return files;
}

function inspectHeights(key,grid,values){
  const {width,half,cell,area}=grid;
  if(values.length!==area||!(values instanceof Float64Array))throw Error(key+" 高さ配列を未変換で検査できません");
  let min=Infinity,max=-Infinity,count=0,first;
  for(let i=0;i<area;i++){
    const h=values[i];
    if(!Number.isInteger(h)||h<0||h>255){
      count++;
      first??={u:500+(Math.floor(i/width)-half)*cell,v:(half-i%width)*cell,h};
    }
    min=Math.min(min,h);
    max=Math.max(max,h);
  }
  if(count)throw Error(key+" 高さ範囲外 "+count+"マス、先頭 u="+first.u+" v="+first.v+" 段数="+first.h+" 許容範囲 0〜255");
  return {min,max,area};
}

// 検査時だけ広い配列で計算し、Uint8Array では失われる負数・小数・上限超過を保つ。
// 地形の確定時に止めるため、スプライトや画面の生成は不要。
const shared=["field-terrain","landscape"].map(n=>read(dir+n+".js")).join("\n");
const demo="preview/overseas-field-demo.js";
function checkFieldHeights(key,file){
  const definitions=new Map(),stop={};
  let result;
  function inspect(renderer,camera,grid,origin,height){
    result=inspectHeights(key,grid,height);
    throw stop;
  }
  const code=shared+`
    let createFieldScenery;
    bakeFieldTerrain=inspect;
    const gridFactory=createFieldTerrainGrid, areas=new Set();
    createFieldTerrainGrid=(...args)=>{
      const grid=gridFactory(...args);
      areas.add(grid.area);
      return grid;
    };
    // 圧縮データの復号は本来のバイト演算を維持する。
    const Uint8Array=new Proxy(Bytes,{construct(target,args){
      return areas.has(args[0]) ? new Float64Array(args[0]) : new target(...args);
    }});
    function registerRegionalField(source){ register(defineRegionalField(source)); }
  `+(file.startsWith(preview)?read(demo):"")+"\n"+read(file);
  const load=compileFunction(code,["battleArt","register","regionalFieldDefinitions","document","Bytes","inspect"],{filename:file});
  load(art,source=>definitions.set(source.country+"/"+source.id,source),definitions,
    {currentScript:{src:pathToFileURL(resolve(root,demo)).href}},Uint8Array,inspect);
  const field=definitions.get(key);
  if(!field)throw Error("指定した戦場が登録されていません");
  if(field.country==="latam"){
    const countries=require("./stage-map/south-america.json").countries;
    const entry=Object.values(countries).find(([id])=>id===field.id);
    if(!entry||entry[1]!==field.place)throw Error("中南米の戦区マップと地名が一致しません");
  }
  try{
    if(field.build)field.build(art,{renderer:{},model(){}});
    else throw Error("build 未定義");
  }catch(e){if(e===stop)return result;throw e;}
  throw Error("地形の生成がありません");
}
function check(keys=[]){
  const files=fields(),errors=[];
  let total=0;
  if(!keys.length)keys=[...files.keys()];
  for(const key of keys){
    try{
      if(!files.has(key))throw Error("未登録");
      const result=checkFieldHeights(key,files.get(key));
      total+=result.area;
      if(process.env.FIELD_HEIGHT_LOG)console.log(key,result.min,result.max,result.area);
    }catch(e){errors.push(e.message.startsWith(key+" ")?e.message:key+" "+e.message);console.error(errors.at(-1));}
  }
  console.log(keys.length+"面、正常 "+(keys.length-errors.length)+"面 "+total+"マス、異常 "+errors.length+"面");
  if(errors.length)throw Error("地形の高さ検査に失敗しました");
}
if(require.main===module){
  try{check(process.argv.slice(2));}catch(e){console.error(e.message);process.exitCode=1;}
}
module.exports={check,inspectHeights};
