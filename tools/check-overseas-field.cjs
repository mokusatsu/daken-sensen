// node tools/check-overseas-field.cjs usa/23 [--details | --facing-only]
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const {rules} = require("./battle-engine.cjs");
const {camera} = require("../game/battle-art.js");
const key = process.argv[2];
const facingOnly = process.argv.includes("--facing-only");
if (!/^(usa|eu|asia)\/[1-9]\d?$/.test(key)) throw new Error("戦区と拠点番号を指定してください。例 usa/23");
const root = path.resolve(__dirname,"..");
const scope = vm.createContext({Math,Uint8Array,Uint32Array,Float32Array,battleArt:{camera,fieldLayout:rules},
  document:{createElement:()=>({})}});
function run(file) {
  vm.runInContext(fs.readFileSync(path.join(root,file),"utf8"),scope,{filename:file});
}
run("game/character-sprites.js");
run("game/regional-fields/field-terrain.js");
run("game/regional-fields/landscape.js");
let definition;
scope.registerRegionalField = field => { definition=field; };
const gameFile="game/regional-fields/"+key+".js";
run(fs.existsSync(path.join(root,gameFile)) ? gameFile : "preview/overseas-fields/"+key+".js");
const allowed = new Set(definition.terrain.walkableMaterials);
if (!allowed.size) throw new Error("歩ける地表素材を定義してください");

const yaw=camera.heading*Math.PI/180, sin=Math.sin(yaw), cos=Math.cos(yaw);
const grid=scope.createFieldTerrainGrid();
const halfWidth=rules.lanes*rules.laneSpacing/2;
const from=rules.forts[0]-rules.laneSpacing/2, to=rules.forts[1]+rules.laneSpacing/2;
const inCorridor=(u,v,pad=0)=>u>=from-pad && u<=to+pad && Math.abs(v)<=halfWidth+pad;

// 柱の高さに沿って画面上の位置を地面へ戻し、通行帯に入る高さの区間を求める。
function projectionInterval(origin, direction, min, max) {
  if (Math.abs(direction)<1e-10) {
    return origin>=min && origin<=max ? [-Infinity,Infinity] : [Infinity,-Infinity];
  }
  const a=(min-origin)/direction, b=(max-origin)/direction;
  return [Math.min(a,b), Math.max(a,b)];
}
const nearFeatures=scope.indexTerrainFeatures(definition.terrain.features);
let terrain;
scope.bakeFieldTerrain=(_renderer,_camera,grid,court,heights)=>({
  elevation(u,v) {
    return (heights[(Math.round((u-500)/grid.cell)+grid.half)*grid.width+grid.half-Math.round(v/grid.cell)]-court)*grid.cell;
  },
});
const models=new Map(), footprints=new Map(), obstacles=new Map(), overhangs=new Map(), badGround=new Map();
const renderer=scope.createCharacterSprites(camera.pitch);
const sculpt=renderer.sculpt;
function footprint(name,stretch) {
  const id=name+"/"+stretch;
  if(!footprints.has(id)) {
    const s=sculpt(models.get(name).parts.join(";"),1,stretch);
    const points=[];
    for(let xy=0;xy<s.area;xy++) {
      for(let z=s.count-1;z>=0;z--) if(s.data[z*s.area+xy]) {
        points.push([xy%s.width-s.halfWidth,Math.floor(xy/s.width)-s.halfDepth,z]);break;
      }
    }
    footprints.set(id,points);
  }
  return footprints.get(id);
}
scope.createFieldScenery=ground=>{
  terrain=ground;
  return {place(name,u,v,size,angle,_motion,stretch=1) {
    if (facingOnly) return;
    const radians=(angle ?? models.get(name).angle)*Math.PI/180, dx=Math.cos(radians),dy=Math.sin(radians);
    const height=ground.elevation(u,v);
    let physical=false, visible=false;
    for(const [x,y,z] of footprint(name,stretch)) {
      const side=(x*dx-y*dy)*size, depth=(x*dy+y*dx)*size;
      const baseU=u-side*sin+depth*cos,baseV=v-side*cos-depth*sin;
      if(inCorridor(baseU,baseV,size)) physical=true;
      // 俯瞰カメラで樹冠や横木が手前からかぶる範囲も、地面の座標へ投影して調べる。
      const low=height/camera.pitch,high=(height+size*(z+1))/camera.pitch;
      const along=projectionInterval(baseU,-cos,from-size,to+size);
      const across=projectionInterval(baseV,sin,-halfWidth-size,halfWidth+size);
      const enter=Math.max(low,along[0],across[0]);
      const leave=Math.min(high,along[1],across[1]);
      if(enter<=leave) visible=true;
      if(physical&&visible) break;
    }
    if(physical) obstacles.set(name,(obstacles.get(name)??0)+1);
    if(visible) overhangs.set(name,(overhangs.get(name)??0)+1);
    if((physical||visible) && process.argv.includes("--details"))
      console.log(name, "u,v", Math.round(u),Math.round(v),"side,depth",Math.round(-(u-500)*sin-v*cos),Math.round((u-500)*cos-v*sin));
  }};
};
// 通常の stamp と、色を変えたモデルを直接 drawImage する拠点の両方を実描画位置で調べる。
const images=new Map(), stamps=[];
const zoom=1000;
function sculptFort(recipe,resolution,stretch,bounds) {
  const volume=sculpt(recipe,resolution,stretch,bounds);
  // 断面が確保した領域の外まで読まれると、別の層がもう一棟として現れる。
  const limit=(bounds?.radius ?? 36)-1;
  if(volume.halfWidth>limit || volume.halfDepth>limit)
    throw new Error(`${key} 敵拠点の断面の半幅 ${volume.halfWidth}、半奥行き ${volume.halfDepth} が水平範囲 ±${limit} を超えています`);
  return volume;
}
const kit={
  heading:camera.heading,
  renderer:{...renderer, sculpt:sculptFort, drawStack(canvas,volume,angle) {
    canvas.width=volume.frameHalf*2+1; canvas.height=volume.frameHeight;
    images.set(canvas,{volume,angle});
  }},
  model(name,parts,angle=camera.heading) { models.set(name,{parts,angle}); },
  stamp(_ctx,name,x,y,scale) {
    const {parts,angle}=models.get(name);
    stamps.push({x:x/zoom,y:y/zoom,scale:scale/zoom,volume:sculptFort(parts.join(";")),angle});
  },
};
const field=definition.build ? definition.build(scope.battleArt,kit) : scope.buildJapanField(scope.battleArt,kit,definition);
field.drawEnemyFort({drawImage(canvas,left,top,width) {
  const {volume,angle}=images.get(canvas),scale=width/canvas.width/zoom;
  stamps.push({x:left/zoom+volume.frameHalf*scale,y:top/zoom+volume.floor*scale,scale,volume,angle});
}},0,0,zoom);
if (!stamps.length) throw new Error("敵拠点の描画位置を取得できません");
// 通常の登録角度だけでなく、個別モデルを描き直した後の実際の方位を比較する。
for (const {angle} of stamps) {
  if (!Number.isFinite(angle) || (angle-camera.heading)%360!==0)
    throw new Error(key+" 敵拠点の描画方位 "+angle+"°、進軍方向は "+camera.heading+"°");
}
console.log(key,"敵拠点の描画方位",camera.heading+"°");
if (facingOnly) process.exit(0);
const blockedLanes=new Set();
for(const {x,y,scale,volume,angle} of stamps) {
  const facing=angle*Math.PI/180,dx=Math.cos(facing),dy=Math.sin(facing);
  for(let lane=0;lane<rules.lanes;lane++) {
    const uEnd=rules.homes[0]-rules.forts[0],vEnd=(lane-(rules.lanes-1)/2)*rules.laneSpacing;
    const distance=Math.hypot(uEnd,vEnd);
    // 敷居を出た足元を最初の歩みから、外側レーンに広がりきる地点まで追う。
    for(let step=3;step<=distance;step+=.5) {
      const u=uEnd*step/distance,v=vEnd*step/distance;
      const side=(-u*sin-v*cos-x)/scale,depth=(u*cos-v*sin-y/camera.pitch)/scale;
      const col=Math.round(side*dx+depth*dy)+volume.halfWidth;
      const row=Math.round(-side*dy+depth*dx)+volume.halfDepth;
      if(col<0||col>=volume.width||row<0||row>=volume.depth) continue;
      for(let z=2;z<volume.count&&z*scale<=12;z++) {
        if(!volume.data[z*volume.area+row*volume.width+col]) continue;
        blockedLanes.add(lane+1);
        if(process.argv.includes("--details")) console.log("敷居からの距離",step,"レーン",lane+1,"拠点内の座標",col-volume.halfWidth,row-volume.halfDepth,z);
        break;
      }
      if(blockedLanes.has(lane+1)) break;
    }
  }
}
let count=0;
for(let u=500-Math.ceil((500-from)/grid.cell)*grid.cell;u<=to+grid.cell/2;u+=grid.cell) {
  const bound=Math.ceil(halfWidth/grid.cell)*grid.cell;
  for(let v=-bound;v<=bound;v+=grid.cell) {
    const side=-(u-500)*sin-v*cos, depth=(u-500)*cos-v*sin;
    let material=definition.terrain.base==="land"?"ground":"water";
    for(const f of nearFeatures(side,depth)) if(f.weight(side,depth)>.18) material=f.material;
    const rendered=terrain.materialAt(u,v);
    if(!allowed.has(material)||!allowed.has(rendered)||terrain.elevation(u,v)!==0) {
      const bad=material+"/"+rendered;badGround.set(bad,(badGround.get(bad)??0)+1);
    }
    count++;
  }
}
console.log(key,count+" 地形マス",Object.fromEntries(badGround),"景物",Object.fromEntries(obstacles),"画面上の張り出し",Object.fromEntries(overhangs),"出撃時に拠点と重なるレーン",[...blockedLanes]);
if(badGround.size||obstacles.size||overhangs.size||blockedLanes.size) process.exitCode=1;
