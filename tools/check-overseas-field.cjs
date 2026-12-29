// node tools/check-overseas-field.cjs usa/23 [--details] [--overlaps] [--roads] [--facing-only]
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const {rules} = require("./battle-engine.cjs");
const {camera} = require("../game/battle-art.js");
const key = process.argv[2];
const facingOnly = process.argv.includes("--facing-only");
const details = process.argv.includes("--details");
const roads = process.argv.includes("--roads");
const overlaps = process.argv.includes("--overlaps");
if (!/^(usa|eu|asia|africa|chiba)\/[1-9]\d?$/.test(key)) throw new Error("戦区と拠点番号を指定してください。例 usa/23");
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

run("game/regional-fields/"+key+".js");
const allowed = new Set(definition.terrain.walkableMaterials);
if (!allowed.size) throw new Error("歩ける地表素材を定義してください");

const yaw=camera.heading*Math.PI/180, sin=Math.sin(yaw), cos=Math.cos(yaw);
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
  gridCell:grid.cell,
  elevation(u,v) {
    return (heights[(Math.round((u-500)/grid.cell)+grid.half)*grid.width+grid.half-Math.round(v/grid.cell)]-court)*grid.cell;
  },
});
const models=new Map(), footprints=new Map(), obstacles=new Map(), overhangs=new Map(), badGround=new Map();
const wetBases=new Map();
// 地面に接する二層を3単位の格子へ投影する。軒や枝葉だけの重なりは数えない。
const occupants=new Map(), collisions=[];
function recordBase(name,u,v,cells) {
  const item={label:`${name}(${Math.round(u)},${Math.round(v)})`,size:cells.size};
  const counts=new Map();
  for (const cell of cells) {
    const others=occupants.get(cell) ?? [];
    for (const other of others) counts.set(other,(counts.get(other) ?? 0)+1);
    others.push(item);
    occupants.set(cell,others);
  }
  for (const [other,count] of counts) {
    if (count<3) continue;
    collisions.push({a:other.label,b:item.label,count,ratio:count/Math.min(other.size,item.size)});
  }
}
const renderer=scope.createCharacterSprites(camera.pitch);
const sculpt=renderer.sculpt;
function waterMaterial(ground,u,v) {
  const material=ground.materialAt(u,v);
  if (!material) return null;
  if (/water$|^(waterLight|canal|moat|stream|pool|lagoon|channel|ocean|tide|shallows|sea|innerbay|lake|river|oasis)$/i.test(material))
    return material;
  const cell=ground.gridCell;
  if (cell && definition.terrain.isWater?.(500+Math.round((u-500)/cell)*cell,Math.round(v/cell)*cell))
    return material;
  return null;
}
function footprint(name,stretch) {
  const id=name+"/"+stretch;
  if(!footprints.has(id)) {
    const s=sculpt(models.get(name).parts.join(";"),1,stretch);
    const points=[];
    for(let xy=0;xy<s.area;xy++) {
      for(let z=s.count-1;z>=0;z--) if(s.data[z*s.area+xy]) {
        const atBase=!!(s.data[xy] || s.data[s.area+xy]);
        points.push([xy%s.width-s.halfWidth,Math.floor(xy/s.width)-s.halfDepth,z,atBase]);break;
      }
    }
    footprints.set(id,points);
  }
  return footprints.get(id);
}
scope.createFieldScenery=ground=>{
  terrain=ground;
  return {place(name,u,v,size,angle,_motion,stretch=1) {
    // 湯気などの発生点だけを置く場合、描画する立体はない。
    if (facingOnly || !name) return;
    const centerWater=details && waterMaterial(ground,u,v);
    if (centerWater) console.log("水面上の景物",name,"u,v",Math.round(u),Math.round(v),centerWater);
    const radians=(angle ?? models.get(name).angle)*Math.PI/180, dx=Math.cos(radians),dy=Math.sin(radians);
    const height=ground.elevation(u,v);
    let physical=false, visible=false;
    let wetBase=null;
    const baseCells=overlaps || roads ? new Set() : null;
    for(const [x,y,z,atBase] of footprint(name,stretch)) {
      const side=(x*dx-y*dy)*size, depth=(x*dy+y*dx)*size;
      const baseU=u-side*sin+depth*cos,baseV=v-side*cos-depth*sin;
      if (atBase && baseCells) baseCells.add(Math.round(baseU/3)+","+Math.round(baseV/3));
      // ひさしや葉の張り出しは除き、下二層で最初に水面へ出る座標を報告する。
      if(details && atBase && !centerWater && !wetBase) {
        const material=waterMaterial(ground,baseU,baseV);
        if(material) wetBase=[Math.round(baseU),Math.round(baseV),material];
      }
      if(inCorridor(baseU,baseV,size)) physical=true;
      // 俯瞰カメラで樹冠や横木が手前からかぶる範囲も、地面の座標へ投影して調べる。
      const low=height/camera.pitch,high=(height+size*(z+1))/camera.pitch;
      const along=projectionInterval(baseU,-cos,from-size,to+size);
      const across=projectionInterval(baseV,sin,-halfWidth-size,halfWidth+size);
      const enter=Math.max(low,along[0],across[0]);
      const leave=Math.min(high,along[1],across[1]);
      if(enter<=leave) visible=true;
      if(physical&&visible && !details && !overlaps && !roads) break;
    }
    if (overlaps) recordBase(name,u,v,baseCells);
    // 道の色を使った広場や車両も含まれるため、地表と底面の交差は目視確認の候補として出力する。
    if (roads && baseCells.size) {
      const counts=new Map();
      for(const cell of baseCells) {
        const [x,y]=cell.split(",").map(Number);
        const material=ground.materialAt(x*3,y*3);
        if(/road|street|trail|path|lane|alley|route|track|pave|avenue|drive|asphalt/i.test(material))
          counts.set(material,(counts.get(material)??0)+1);
      }
      for(const [material,hits] of counts) if(hits>=3)
        console.log("ROAD",key,name,Math.round(u),Math.round(v),material,Math.round(hits*100/baseCells.size)+"%");
    }
    if(wetBase) {
      const entry=wetBases.get(name) ?? {count:0,examples:[]};
      entry.count++;
      if (entry.examples.length<3) entry.examples.push({center:[Math.round(u),Math.round(v)],base:wetBase});
      wetBases.set(name,entry);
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
if (overlaps) {
  console.log("景物の底面が3マス以上重なる候補",collisions.length,"組");
  for (const {a,b,count,ratio} of collisions.sort((a,b)=>b.ratio-a.ratio || b.count-a.count))
    console.log(a,b,count+"マス",Math.round(100*ratio)+"%");
}
for (const [name,{count,examples}] of wetBases)
  console.log("底面が水面にかかる景物",name,count+"個",JSON.stringify(examples));
field.drawEnemyFort({drawImage(canvas,left,top,width) {
  const {volume,angle}=images.get(canvas),scale=width/canvas.width/zoom;
  stamps.push({x:left/zoom+volume.frameHalf*scale,y:top/zoom+volume.floor*scale,scale,volume,angle});
}},0,0,zoom);
if (!stamps.length) throw new Error("敵拠点の描画位置を取得できません");
// 通常の登録角度だけでなく、個別モデルを描き直した後の実際の方位を比較する。
for (const {angle,x,y,scale} of stamps) {
  if (![x,y,scale].every(Number.isFinite) || scale<=0)
    throw new Error(key+" 敵拠点の描画位置または倍率が無効です: "+[x,y,scale].join(", "));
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
// 独自地形の格子幅は共通地形と異なることがある。焼き込んだ各マスの中心を一度ずつ調べる。
const cell=terrain.gridCell ?? scope.createFieldTerrainGrid().cell;
if (!Number.isFinite(cell) || cell<=0) throw new Error("地形の格子幅が無効です");
const bound=Math.ceil(halfWidth/cell);
let count=0;
for(let row=Math.floor((from-500)/cell);row<=Math.ceil((to-500)/cell);row++) {
  const u=500+row*cell;
  for(let col=-bound;col<=bound;col++) {
    const v=col*cell;
    const side=-(u-500)*sin-v*cos, depth=(u-500)*cos-v*sin;
    let material=definition.terrain.features.length===0 && typeof definition.terrain.sample==="function"
      ? definition.terrain.sample(u,v).material
      : definition.terrain.base==="land"?"ground":"water";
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
