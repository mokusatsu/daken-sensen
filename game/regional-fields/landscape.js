"use strict";

// 岸線・街区は閉じた面、河道は帯、尾根は裾へ傾斜する帯として扱う。
// 各マスからは近くの地物だけを調べる。重なり順は取材地の定義順。
function indexTerrainFeatures(features) {
  const tile=96, bins=new Map();
  const bin=(x,y)=>Math.floor(x/tile)+64*Math.floor(y/tile);
  for (const feature of features) {
    const {shape,points,width=0,edge=3}=feature;
    const xs=points.map(p=>p[0]), ys=points.map(p=>p[1]);
    const pad=shape==="area" ? 0 : width;
    const x0=Math.min(...xs)-pad, x1=Math.max(...xs)+pad, y0=Math.min(...ys)-pad, y1=Math.max(...ys)+pad;
    const segments=[];
    for(let i=0;i<(shape==="area" ? points.length : points.length-1);i++) {
      const [x,y]=points[i], [ex,ey]=points[(i+1)%points.length];
      const dx=ex-x, dy=ey-y;
      segments.push({x,y,ex,ey,dx,dy,inverse:1/(dx*dx+dy*dy || 1)});
    }
    function weight(x,y) {
      if(x<x0 || x>x1 || y<y0 || y>y1) return 0;
      let inside=false, nearest=Infinity;
      for(const s of segments) {
        if(shape==="area" && (s.y>y)!==(s.ey>y) && x<s.x+(y-s.y)*s.dx/s.dy) inside=!inside;
        const px=x-s.x, py=y-s.y;
        const along=Math.min(1,Math.max(0,(px*s.dx+py*s.dy)*s.inverse));
        const dist=(px-along*s.dx)**2+(py-along*s.dy)**2;
        if(dist<nearest) nearest=dist;
      }
      if(shape==="area" && !inside) return 0;
      const distance=Math.sqrt(nearest);
      if(shape==="ridge") return Math.max(0,1-distance/width);
      const inset=shape==="area" ? distance : width-distance;
      return inset<=0 ? 0 : Math.min(1,inset/Math.max(.1,edge));
    }
    const patch={...feature,weight};
    for(let bx=Math.floor(x0/tile);bx<=Math.floor(x1/tile);bx++)
      for(let by=Math.floor(y0/tile);by<=Math.floor(y1/tile);by++) {
        const key=bx+64*by;
        if(!bins.has(key)) bins.set(key,[]);
        bins.get(key).push(patch);
      }
  }
  const empty=[];
  return (x,y)=>bins.get(bin(x,y)) ?? empty;
}

// 標高はワールド単位で組み立て、最後に水平断面の段数に量子化する。
function createJapanLandscape(renderer, camera, recipe, id) {
  const grid = createFieldTerrainGrid();
  const {width, half, area, cell, ramp, clamp, noise, hash} = grid;
  const court = 10, lawn = court * cell;
  const colors = {snow: "#ecf3f0", sand: "#d8bd83", haze: "#88a7aa", ...recipe.colors};
  const shades = {}, textures={};
  const lights=[.51,.64,.75,.85,.93,1,1.07,1.16,1.26];
  for (const [name, hex] of Object.entries(colors)) {
    const base = parseInt(hex.slice(1), 16);
    const channels = [base >> 16, base >> 8 & 255, base & 255];
    const swatches = lights.map(light =>
      channels.reduce((rgb, c) => (rgb << 8) | Math.round(clamp(c*light,0,255)), 0));
    shades[name] = ramp(...swatches);
    const key=name.toLowerCase();
    if (/water$|^(canal|moat|stream|pool|lagoon|channel|ocean|tide|shallows|sea|innerbay|lake|river|oasis)$/.test(key)) textures[name]="water";
    else if (/dune|sand|beach/.test(key)) textures[name]="sand";
    else if (/snow|frost/.test(key)) textures[name]="snow";
    else if (/rock|cliff|basalt|lava|reef|outcrop|shale|strata|granite/.test(key)) textures[name]="rock";
    else if (/brick|pav|cobble|masonry|stonework/.test(key) || name==="path" && recipe.path==="stone") textures[name]="paving";
    else if (/plant|forest|tree|grove|grass|meadow|lawn|woodland/.test(key) || name==="ground" && recipe.type!=="town") textures[name]="grass";
  }
  const ColorIndex = grid.pixelColors.length > 256 ? Uint16Array : Uint8Array;
  const height = new Uint8Array(area), top = new ColorIndex(area), walls = new ColorIndex(area);
  const yaw = camera.heading * Math.PI/180, sin = Math.sin(yaw), cos = Math.cos(yaw);
  const {type,forms=[],features}=recipe;
  const localFeatures=indexTerrainFeatures(features);
  const farCornerX=472*sin+190*cos, farCornerY=-472*cos+190*sin;
  let highest = court;
  for (let row=0; row<width; row++) {
    const run=(row-half)*cell, u=500+run;
    for (let col=0; col<width; col++) {
      const v=(half-col)*cell, i=row*width+col;
      const side=-run*sin-v*cos, depth=run*cos-v*sin;
      const wide=noise(u/94+id,v/77), fine=noise(u/27,v/31+id);
      const margin=Math.max(Math.abs(run)-472,Math.abs(v)-190);
      const blend=clamp(margin/42,0,1);
      let material=recipe.base==="water" ? "water" : "ground", level=material==="water" ? 0 : lawn;
      let light=4.45+wide*.88+fine*.42;
      // 左奥の戦闘面は遠景より手前に張り出す。稜線をゆっくり後退させて地平とつなぐ。
      const horizon=recipe.horizon===undefined ? -Infinity : recipe.horizon-
        Math.max(0,recipe.horizon-farCornerY+78)*Math.exp(-(((side-farCornerX)/285)**2));
      if (margin>0) {
        if(depth<horizon) {
          const distance=horizon-depth;
          const ridge=9+8*Math.sin(side/102+id)+5*Math.sin(side/41)-Math.abs(distance-11)*.48;
          material=ridge>0 ? "haze" : "sky";
          level=Math.max(0,ridge);
        }
        let rise=0, cut=0, raisedMat=material, cutMat=material;
        for (const [shape,x,y,w,d,h,mat] of forms) {
          const dx=(side-x)/w, dy=(depth-y)/d;
          if(Math.abs(dx)>1 || Math.abs(dy)>1) continue;
          const natural=shape==="hill" || shape==="ridge" || shape==="islet";
          const distance=shape==="mesa" ? Math.max(Math.abs(dx),Math.abs(dy)) :
            Math.sqrt(dx*dx+dy*dy)*(natural ? .96+.10*(wide-.5)+.045*(fine-.5) : 1);
          if(distance>=1) continue;
          const t=1-distance;
          let profile=t;
          if(shape==="mesa") profile=Math.min(1,t*5);
          else if(shape==="hill" || shape==="islet") profile=t*(1+distance*.85);
          else if(shape==="terrace") profile=Math.ceil(t*5)/5;
          else if(shape==="crater") profile=Math.max(0,1-Math.abs(distance-.55)*2.6);
          else if(shape==="basin") profile=Math.min(1,t*5);
          const delta=h*profile;
          if(shape==="basin") {
            if(delta>cut) { cut=delta; cutMat=mat; }
          } else if(delta>rise) { rise=delta; raisedMat=mat; }
        }
        if(rise>cut && rise>1) { level+=rise-cut; material=raisedMat; }
        else if(cut>0) { level=Math.max(0,level+rise-cut); material=cutMat; }
        if(rise>12) {
          light+=.65*(wide-.5)+.45*Math.sin(side/55);
        }
      }
      for(const f of localFeatures(side,depth)) {
        const w=f.weight(side,depth);
        if(w<=0) continue;
        level+=(f.level-level)*w;
        if(w>.18) material=f.material;
      }
      level=lawn+(level-lawn)*blend;
      if(blend<.35 && textures[material]==="water") material="ground";
      if(type==="snow" && material==="ground") material="snow";
      const texture=textures[material];
      if(texture==="water") {
        const phase=(depth+Math.sin(side/68)*5)/27;
        light=4.24+wide*1.05+fine*.46;
        if(Math.abs(phase-Math.round(phase))<.063 && noise(side/47,Math.round(phase))>.65) light+=1.6;
      }
      height[i]=clamp(Math.round(level/cell),0,95);
      const fleck=hash(col,row);
      let tone=Math.floor(light+fleck);
      if(material==="sky") tone=5+clamp(2-Math.floor((horizon-depth)/60),0,2);
      // 小さな波紋、岩の割れ目、芝目、舗装の目地も地形の天面に描く。
      if(texture==="sand") {
        const ripple=depth*.40+side*.10+Math.sin(side/41)*1.65+wide*7;
        if(Math.sin(ripple)>.87 && fine>.35) tone++;
      } else if(texture==="rock") {
        if(Math.abs(Math.sin(side/20+depth/37+wide*4))<.09 && fine>.37) tone--;
      } else if(texture==="paving") {
        const course=Math.floor(v/14), off=u+(course&1)*16;
        if((off%34+34)%34<2 || (v%14+14)%14<2) tone--;
      } else if(texture==="grass") {
        if(fleck>.92 && fine>.33) tone++;
        else if(fleck<.05 && wide<.6) tone--;
      } else if(texture==="snow" && fleck>.965) tone++;
      top[i]=shades[material]+clamp(tone,0,lights.length-1);
      walls[i]=texture==="water" || material==="ground" || material==="path" ? shades.rock : shades[material];
      highest=Math.max(highest,height[i]);
    }
  }
  const terrain=bakeFieldTerrain(renderer,camera,grid,court,height,top,highest,(row,col,i,z)=>
    walls[i]+2+Math.floor(hash((row+(z&1)*3)>>2,col>>2)*2)+(z%3===0?1:0));
  const materials=[];
  for(const [name,offset] of Object.entries(shades)) for(let n=0;n<lights.length;n++) materials[offset+n]=name;
  terrain.materialAt=(u,v)=>materials[top[(Math.round((u-500)/cell)+half)*width+half-Math.round(v/cell)]];
  return terrain;
}

function buildJapanField(art, kit, definition) {
  const {renderer, model, stamp, sceneryFrame} = kit;
  const terrain = createJapanLandscape(renderer, art.camera, definition.terrain, definition.id);
  const scenery = createFieldScenery(terrain, sceneryFrame, definition.terrain.colors.sky, art.camera.pitch);
  const angle = art.camera.heading*Math.PI/180, sin = Math.sin(angle), cos = Math.cos(angle);
  model("fort", definition.fort);
  for (const prop of definition.props) {
    model(prop.label, prop.parts, prop.angle, prop.surface);
    const place=(side,depth,scale,angle,stretchX)=>scenery.place(prop.label,
      500-side*sin+depth*cos,-side*cos-depth*sin,scale,angle ?? prop.angle,prop.motion,stretchX);
    for (const [side,depth,scale,angle] of prop.at ?? []) place(side,depth,scale,angle);
    for (const path of prop.runs ?? []) {
      for (let i=1;i<path.length;i++) {
        const [x,y]=path[i-1], dx=path[i][0]-x, dy=path[i][1]-y;
        const length=Math.hypot(dx,dy), count=Math.max(1,Math.round(length/prop.span));
        const angle=Math.atan2(dy,dx)*180/Math.PI;
        for(let j=0;j<count;j++) {
          const t=(j+.5)/count;
          // 長さだけを合わせ、屈曲の前後で石垣や手すりの高さ・厚みをそろえる。
          place(x+t*dx,y+t*dy,1,angle,(length/count+1)/prop.span);
        }
      }
    }
  }
  return {terrain,name:definition.name,prefecture:definition.prefecture,description:definition.description,
    paint:scenery.paint,paintTerrain:scenery.paintTerrain,paintMotion:scenery.paintMotion,hasMotion:scenery.hasMotion,
    drawEnemyFort(ctx,x,y,scale) { stamp(ctx,"fort",x,y,scale*(definition.fortScale ?? 1.83)); }};
}

// 敷居の中心をローカル +y（正面）と +x（横）で測る。距離は拡大後のワールド単位。
function withJapanFortEntrance(definition, forwardDistance, lateralDistance = 0) {
  return {...definition, build(art, kit) {
    const field = definition.build ? definition.build.call(this,art,kit) : buildJapanField(art,kit,this);
    const angle = art.camera.heading*Math.PI/180;
    const sin = Math.sin(angle), cos = Math.cos(angle);
    const dx = sin*forwardDistance - cos*lateralDistance;
    const dy = (-cos*forwardDistance - sin*lateralDistance)*art.camera.pitch;
    return {...field, drawEnemyFort(ctx,x,y,scale) {
      field.drawEnemyFort(ctx,x+dx*scale,y+dy*scale,scale);
    }};
  }};
}

// 全戦区で同じ入口を使い、地形図形式も独自の地形関数も同じ描画契約に変換する。
function defineRegionalField(source) {
  const {country,id,terrain,fort,props,build}=source;
  if (!["japan","usa","eu","asia","africa","latam","chiba"].includes(country) || !Number.isInteger(id) || id<1 ||
      (typeof build!=="function" && (!terrain || !fort?.length || !Array.isArray(props))))
    throw new Error(country+"/"+id+" の戦場定義が不正です");
  return {...source, formatVersion:2, place:source.place ?? source.prefecture,
    walkableMaterials:terrain?.walkableMaterials && new Set(terrain.walkableMaterials),
    build:build ?? function(art,kit) { return buildJapanField(art,kit,this); }};
}

// 波の位置は画面座標で計算し、地形と同じ幅のマスの中心で色を拾う。
// 岩や船をまたぐマスは描かない。丸めはマス幅ではなく各境界に対して行う。
const fieldSeaGrids=new WeakMap();
function fieldSeaPixel(view,water){
  const cached=fieldSeaGrids.get(water);
  if(cached)return cached;
  const {width,height}=view,step=3.5*view.scale;
  const cells=new Uint8Array(width*height);
  for(let row=0,y=0;y<height;row++){
    const bottom=Math.min(height,Math.round((row+1)*step));
    for(let col=0,x=0;x<width;col++){
      const right=Math.min(width,Math.round((col+1)*step));
      const mid=((y+bottom)>>1)*width+((x+right)>>1);
      if(water[mid]){
        let clear=true;
        for(let j=y;j<bottom&&clear;j++)for(let i=x;i<right;i++){
          if(!water[j*width+i]){clear=false;break;}
        }
        if(clear)cells[mid]=(bottom-y)*16+right-x;
      }
      x=right;
    }
    y=bottom;
  }
  const paint=(ctx,x,y)=>{
    const cell=cells[y*width+x];
    if(!cell)return;
    const w=cell&15,h=cell>>4;
    ctx.fillRect(x-(w>>1),y-(h>>1),w,h);
  };
  fieldSeaGrids.set(water,paint);
  return paint;
}

const fieldShapes={
  box:(x,y,z,rx,ry,rz,m,r=0)=>`b ${x} ${y} ${z} ${rx} ${ry} ${rz} ${r} ${m}`,
  oval:(x,y,z,rx,ry,rz,m)=>`e ${x} ${y} ${z} ${rx} ${ry} ${rz} ${m}`,
  rod:(x,y,z,ex,ey,ez,r,m)=>`l ${x} ${y} ${z} ${ex} ${ey} ${ez} ${r} ${m}`,
  taper:(x,y,z,h,lo,hi,d,m)=>`t ${x} ${y} ${z} ${h} ${lo} ${hi} ${d} ${m}`,
};

// 地点別の高さ・素材を共通の地形スタックへ変換する。各地点は sample(u,v) と配色を定義する。
function bakeRegionalSurface(renderer,camera,{sample,colors},half,origin,shades,wet,channel){
  const grid=createFieldTerrainGrid(half,3.5);
  const {cell,width,area}=grid;
  const names=[],palette={},waterColors=new Set();
  for(const [name,hex] of Object.entries(colors)){
    const rgb=Number.parseInt(hex.slice(1),16);
    const tones=shades.map(k=>[rgb>>16,rgb>>8&255,rgb&255].reduce((n,c)=>(n<<8)|Math.min(255,Math.round(c*k)),0));
    const offset=palette[name]=grid.ramp(...tones);
    tones.forEach((_,i)=>names[offset+i]=name);
    if(wet?.has(name))waterColors.add(tones[3]);
  }
  const heights=new Uint8Array(area),tops=new Uint8Array(area),sides=new Uint8Array(area);
  let highest=origin;
  for(let row=0;row<width;row++)for(let col=0;col<width;col++){
    const i=row*width+col;
    const {z,material}=sample(500+(row-half)*cell,(half-col)*cell);
    heights[i]=origin+Math.round(z/cell);
    highest=Math.max(highest,heights[i]);
    tops[i]=palette[material]+3;
    sides[i]=palette[wet?.has(material)?channel:material]+1;
  }
  const surface={...renderer,drawStack(canvas,volume,angle,options){
    return renderer.drawStack(canvas,volume,angle,{...options,surface:true});
  }};
  const ground=bakeFieldTerrain(surface,camera,grid,origin,heights,tops,highest,(_r,_c,i)=>sides[i]);
  ground.materialAt=(u,v)=>{
    const r=Math.round((u-500)/cell)+half,c=half-Math.round(v/cell);
    return r>=0&&r<width&&c>=0&&c<width?names[tops[r*width+c]]:null;
  };
  if(wet){
    const masks=new WeakMap();
    ground.waterMask=(ctx,view)=>{
      if(masks.has(view))return masks.get(view);
      const px=ctx.getImageData(0,0,view.width,view.height).data;
      const mask=new Uint8Array(px.length/4);
      for(let j=0;j<px.length;j+=4){
        if(waterColors.has(px[j]<<16|px[j+1]<<8|px[j+2]))mask[j/4]=1;
      }
      masks.set(view,mask);
      return mask;
    };
  }
  return ground;
}

// 路線の起点と +u からの角度を共有し、道の描画と沿道の正面を一致させる。
// 道の左岸（offset < 0）ならモデル +y を路線の法線方向、反対岸なら逆に向ける。
function fieldStreet(u0,v0,degrees){
  const a=degrees*Math.PI/180,c=Math.cos(a),s=Math.sin(a);
  return {
    along:(u,v)=>(u-u0)*c+(v-v0)*s,
    across:(u,v)=>(v-v0)*c-(u-u0)*s,
    lot(distance,offset,size){
      return [u0+distance*c-offset*s,v0+distance*s+offset*c,size,degrees+(offset>0?-90:90)];
    }
  };
}
