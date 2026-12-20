"use strict";

function createFieldModels(art, renderer = createCharacterSprites(art.camera.pitch)) {
  const {sculpt, drawStack} = renderer;
  const heading = art.camera.heading;
  const models = new Map();

  function model(name, parts, angle = heading, surface = false) {
    models.set(name, {recipe: parts.join(";"), angle, surface, volumes: new Map(), frames: new Map()});
  }
  function frame(name, angle, resolution, withDepth, stretchX=1) {
    const source = models.get(name);
    angle ??= source.angle;
    const volumeKey = resolution+"/"+stretchX;
    const key = [angle, volumeKey, withDepth].join("/");
    if (source.frames.has(key)) return source.frames.get(key);
    if (!source.volumes.has(volumeKey)) source.volumes.set(volumeKey, sculpt(source.recipe, resolution, stretchX));
    const sprite = source.volumes.get(volumeKey);
    const canvas = document.createElement("canvas");
    const depth = drawStack(canvas, sprite, angle, {depth: withDepth, surface:source.surface});
    const pixels = withDepth ? canvas.getContext("2d").getImageData(0, 0, canvas.width, canvas.height).data : null;
    const value = {canvas, depth, pixels, resolution, angle, x: sprite.frameHalf, y: sprite.floor};
    source.frames.set(key, value);
    return value;
  }
  function sceneryFrame(name, angle, projectedSize, stretchX) {
    // 拠点の1ドットは標準画面で約1.8px。小物も置く大きさに合わせて断面から作る。
    const resolution = Math.max(1/8, Math.min(1, Math.round(projectedSize / 1.8 * 8) / 8));
    return frame(name, angle, resolution, true, stretchX);
  }
  function stamp(ctx, name, x, y, scale) {
    const s = frame(name, undefined, 1, false);
    let canvas = s.canvas;
    if (ctx.fortCut) {
      const source = models.get(name);
      const sprite = source.volumes.get("1/1");
      canvas = document.createElement("canvas");
      drawStack(canvas, sprite, source.angle, {surface: source.surface,
        removeBottom: Math.floor(sprite.count * ctx.fortCut.progress)});
      ctx.fortCut.stamped = true;
    }
    ctx.drawImage(canvas, Math.round(x - s.x * scale), Math.round(y - s.y * scale),
      Math.round(canvas.width * scale), Math.round(canvas.height * scale));
  }

  return {renderer, model, stamp, heading, sceneryFrame};
}

function createFieldScenery(terrain, sceneryFrame, water, pitch) {
  const scenery=[];
  let cached;
  function place(name,u,v,size,angle,motion,stretchX=1) {
    scenery.push({name,u,v,size,angle,motion,stretchX,z:terrain.elevation(u,v)});
    cached=null;
  }
  function paintTerrain(ctx,scene) {
    ctx.imageSmoothingEnabled=false;
    ctx.fillStyle=water;
    ctx.fillRect(0,0,scene.width,scene.height);
    terrain.draw(ctx,scene);
  }
  function build(scene,project) {
    const canvas=document.createElement("canvas");
    canvas.width=scene.width;
    canvas.height=scene.height;
    const ctx=canvas.getContext("2d",{willReadFrequently:true});
    paintTerrain(ctx,scene);
    for (const [u,dir,tint] of [[152,1,"#9e6845"],[848,-1,"#786c8a"]]) {
      ctx.fillStyle=tint;
      for (let lane=0;lane<10;lane++) {
        const v=(lane-4.5)*37;
        ctx.beginPath();
        for (const [du,dv] of [[0,-5],[dir*13,0],[0,5],[dir*4,0]])
          ctx.lineTo(...project(u+du,v+dv));
        ctx.closePath(); ctx.fill();
      }
    }
    const visible=scenery.map((prop,index)=>{
      const [x,groundY]=project(prop.u,prop.v);
      const depth=(groundY-scene.middle)/(pitch*scene.scale)+pitch*prop.z;
      return {...prop,x,y:groundY-prop.z*scene.scale,groundY,depth,
        phase:(Math.sin(index*63.17+prop.u*.023)*173.93)%1+1};
    }).filter(p=>p.x>-140 && p.x<scene.width+140 && p.y>-90 && p.y<scene.height+150);
    visible.sort((a,b)=>a.groundY-b.groundY);
    const image=ctx.getImageData(0,0,scene.width,scene.height);
    const front=new Float32Array(scene.width*scene.height).fill(-Infinity);
    const solid=new Uint32Array(image.data.buffer);
    const contact=terrain.contactTolerance+.5/(scene.scale*pitch);
    for (const item of visible) {
      if (!item.name) continue;
      const f=sceneryFrame(item.name,item.angle,item.size*scene.scale,item.stretchX);
      item.angle=f.angle;
      const unit=item.size/f.resolution, step=unit*scene.scale;
      const w=f.canvas.width, h=f.canvas.height, colors=new Uint32Array(f.pixels.buffer);
      const left=Math.round(item.x-f.x*step), top=Math.round(item.y-f.y*step);
      const outW=Math.max(1,Math.round(w*step)), outH=Math.max(1,Math.round(h*step));
      for(let y=Math.max(0,top);y<Math.min(scene.height,top+outH);y++) {
        const sy=Math.floor((y-top+.5)*h/outH);
        for(let x=Math.max(0,left);x<Math.min(scene.width,left+outW);x++) {
          const src=sy*w+Math.floor((x-left+.5)*w/outW);
          const alpha=f.pixels[src*4+3];
          if(!alpha) continue;
          const local=f.depth[src];
          const depth=item.depth+(Number.isFinite(local) ? local : (sy-f.y)/pitch)*unit;
          const dst=y*scene.width+x;
          // 地形の格子と画面の表示原点をともに画素へ丸めた分を足元で許容する。
          if(depth+contact<terrain.depthAt(scene,x,y,item.z) || depth<front[dst]) continue;
          if(alpha===255) {
            solid[dst]=colors[src];
            front[dst]=depth;
          } else {
            for(let c=0;c<3;c++) image.data[dst*4+c]+=(f.pixels[src*4+c]-image.data[dst*4+c])*alpha/255;
          }
        }
      }
    }
    ctx.putImageData(image,0,0);
    return {canvas,front,contact,scene,emitters:visible.filter(p=>p.motion)};
  }
  function paint(ctx,scene,project) {
    if(cached?.scene!==scene) cached=build(scene,project);
    ctx.drawImage(cached.canvas,0,0);
  }
  function paintMotion(ctx,scene,seconds) {
    if(cached?.scene!==scene || !cached.emitters.length) return;
    const visible=(x,y,depth)=>depth+cached.contact>=terrain.depthAt(scene,x,y) &&
      depth>=cached.front[y*scene.width+x]-.5;
    ctx.save();
    for(const emitter of cached.emitters) drawFieldMotion(ctx,scene,pitch,emitter,seconds,visible);
    ctx.restore();
  }

  return {place, paint, paintTerrain, paintMotion, get hasMotion() {return scenery.some(p=>p.motion);}};
}

// 湯気は吹き口から立ちのぼり、滝の水は樋や崖面の折れに沿って落ちる。
function drawFieldMotion(ctx,scene,pitch,emitter,seconds,visible) {
  const {motion,phase}=emitter, scale=scene.scale*emitter.size;
  const grain=Math.max(1,Math.round(2*scene.scale));
  function spot(x,y,rx,ry,depth,alpha,color) {
    if(alpha<.015 || rx<=0 || ry<=0) return;
    ctx.fillStyle=color;
    ctx.globalAlpha=alpha;
    for(let row=Math.floor((y-ry)/grain)*grain;row<y+ry;row+=grain) {
      const dy=(row+grain*.5-y)/ry;
      if(Math.abs(dy)>=1) continue;
      const half=rx*Math.sqrt(1-dy*dy);
      const left=Math.max(0,Math.round((x-half)/grain)*grain);
      const right=Math.min(scene.width,Math.round((x+half)/grain)*grain);
      for(let py=Math.max(0,row);py<Math.min(row+grain,scene.height);py++) {
        let start=left;
        for(let px=left;px<right;px++) {
          if(visible(px,py,depth)) continue;
          if(px>start) ctx.fillRect(start,py,px-start,1);
          start=px+1;
        }
        if(right>start) ctx.fillRect(start,py,right-start,1);
      }
    }
  }
  if(motion.type==="steam") {
    if(seconds===null) return;
    const outletY=emitter.y-motion.height*scale;
    for(let i=0;i<6;i++) {
      const t=(seconds*(.26+.035*Math.cos(phase*9))+phase+i/6)%1;
      const z=t*(32+7*phase);
      const drift=t*t*(13+6*phase)+Math.sin(t*7+phase*11+i*1.8)*t*3;
      const x=emitter.x+drift*scale;
      const y=outletY-z*scale;
      const r=(1.9+6.6*t)*scale;
      const depth=emitter.depth+(motion.height+z)*pitch*emitter.size;
      const alpha=.48*Math.sin(Math.PI*t)**.75;
      spot(x,y,r,r*.82,depth,alpha,"#e5efed");
      spot(x+r*.38,y-r*.15,r*.55,r*.64,depth,alpha*.46,"#fff9ed");
    }
    return;
  }
  const yaw=(emitter.angle ?? 0)*Math.PI/180, cos=Math.cos(yaw), sin=Math.sin(yaw);
  const at=([x,y,z])=>{
    const depth=x*sin+y*cos;
    return [emitter.x+(x*cos-y*sin)*scale,emitter.y+(depth*pitch-z)*scale,
      emitter.depth+(depth+pitch*z)*emitter.size];
  };
  const paths=motion.paths ?? [motion.points];
  for(const path of paths) {
    const width=motion.width*scale;
    let travel=0;
    for(let i=1;i<path.length;i++) {
      const a=at(path[i-1]), b=at(path[i]);
      const dx=b[0]-a[0], dy=b[1]-a[1], length=Math.hypot(dx,dy);
      const steps=Math.max(1,Math.ceil(length/grain));
      for(let j=0;j<steps;j++) {
        const t=j/steps, distance=(travel+length*t)/scale;
        const ripple=(distance-seconds*17+phase*36)/9;
        const bright=seconds===null ? .48 : .5+.5*Math.cos(ripple*Math.PI*2);
        spot(a[0]+dx*t,a[1]+dy*t,width,grain*1.1,a[2]+(b[2]-a[2])*t,
          .35+.45*bright,bright>.62 ? "#e8f5ec" : "#a6cfd2");
      }
      travel+=length;
    }
    const [bx,by,bz]=at(path[path.length-1]);
    if(seconds===null) continue;
    for(let i=0;i<3;i++) {
      const t=(seconds*1.25+phase+i/3)%1;
      const dx=(i-1)*width*t*1.5, lift=3.8*scale*Math.sin(t*Math.PI);
      spot(bx+dx,by-lift,grain*1.3,grain,bz+pitch*lift/scene.scale,(1-t)*.55,"#e5f1ec");
    }
  }
}

const regionalFieldBase = new URL(".", document.currentScript.src);
const regionalFieldDefinitions = new Map();
const japanFieldRevisions = new Map();
const fieldScriptLoads = new Map();

function registerRegionalField(field) { regionalFieldDefinitions.set(field.country + "/" + field.id, field); }
function registerJapanField(field) { regionalFieldDefinitions.set("japan/" + field.id, field); }
function registerJapanFieldRevision(key, revise) { japanFieldRevisions.set(key, revise); }

function loadFieldScript(url) {
  const path = url.href;
  if (fieldScriptLoads.has(path)) return fieldScriptLoads.get(path);
  const ready = new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.async = false;
    script.src = path;
    script.onload = () => { script.remove(); resolve(); };
    script.onerror = () => {
      script.remove();
      fieldScriptLoads.delete(path);
      reject(new Error(url.pathname + " を読み込めませんでした"));
    };
    document.head.append(script);
  });
  fieldScriptLoads.set(path, ready);
  return ready;
}

function loadFieldFile(file, version) {
  return loadFieldScript(new URL(file + ".js?v=" + version, regionalFieldBase));
}

async function loadJapanField(entry) {
  const extra = entry.id === 47 || entry.id === 46 ? [entry.key + "-terrain", entry.key + "-field"] : [];
  const files = [...extra, String(entry.id).padStart(2, "0")];
  await Promise.all(files.map(file => loadFieldFile(file, entry.version)));
  const field = regionalFieldDefinitions.get("japan/" + entry.id);
  if (!field) throw new Error(entry.prefecture + "の戦場が登録されていません");
  return field;
}

async function loadRegionalField(entry) {
  if (entry.country === "japan") {
    const [base] = await Promise.all([
      loadJapanField(entry), loadFieldFile("japan-revisions/" + entry.key, entry.version),
    ]);
    const field = japanFieldRevisions.get(entry.key)?.(base);
    if (!field || typeof field !== "object") throw new Error(entry.prefecture + "の戦場の修正が無効です");
    return field;
  }
  const key = entry.country + "/" + entry.id;
  await loadFieldFile(key, entry.version);
  const field = regionalFieldDefinitions.get(key);
  if (!field) throw new Error(entry.place + "の戦場が登録されていません");
  return field;
}

function createRegionalField(art, definition, renderer) {
  renderer ??= createCharacterSprites(art.camera.pitch);
  const stacks = new WeakMap();
  const kit = createFieldModels(art, {
    ...renderer,
    drawStack(canvas, sprite, angle, options) {
      stacks.set(canvas, {sprite, angle, options});
      if (options?.removeBottom !== undefined && typeof cacheFortStackDepth === "function") {
        const depth = renderer.drawStack(canvas, sprite, angle, {...options, depth: true});
        cacheFortStackDepth(sprite, angle, options.removeBottom, canvas, depth, Boolean(options.surface));
        return options.depth ? depth : undefined;
      }
      return renderer.drawStack(canvas, sprite, angle, options);
    },
  });
  const field = definition.build ? definition.build(art,kit) : buildJapanField(art,kit,definition);
  const drawEnemyFort = field.drawEnemyFort;
  const cutFrames = new WeakMap();
  field.drawEnemyFort = function(ctx, ...args) {
    if (ctx.fortGeometry) {
      const [x, y, scale] = args;
      const collect = (shift, position) => {
        const geometry = [];
        drawEnemyFort.call(this, {
          drawImage(source, left, top, width = source.width, height = source.height) {
            const stack = stacks.get(source);
            if (stack) geometry.push({sprite: stack.sprite, angle: stack.angle, options: stack.options,
              left: left - shift, top: top - shift, scaleX: width / source.width, scaleY: height / source.height});
          },
        }, ...position);
        return geometry;
      };
      const actual = collect(0, args);
      // 合成済みの拠点画像は遮蔽される前の断面スプライトを取得する。
      ctx.fortGeometry.push(...(actual.length ? actual : collect(1, [x + 1, y + 1, scale, 0])));
    }
    if (!ctx.fortCut) return drawEnemyFort.call(this, ctx, ...args);

    const images = [];
    drawEnemyFort.call(this, {
      fortCut: ctx.fortCut,
      drawImage(source, ...position) { images.push({source, position}); },
    }, ...args);
    // 断面を直接描き直す拠点は既存の断面処理を使う。
    if (!ctx.fortCut.stamped && images.length && images.every(({source}) => stacks.has(source))) {
      for (const image of images) {
        const {sprite, angle, options} = stacks.get(image.source);
        const removed = Math.floor(sprite.count * ctx.fortCut.progress);
        if (removed === 0) continue;
        let frame = cutFrames.get(image.source);
        if (!frame || frame.removed !== removed) {
          const canvas = frame?.canvas ?? document.createElement("canvas");
          const withDepth = typeof cacheFortStackDepth === "function";
          const depth = renderer.drawStack(canvas, sprite, angle, {...options, depth: withDepth || options?.depth, removeBottom: removed});
          if (withDepth) cacheFortStackDepth(sprite, angle, removed, canvas, depth, Boolean(options?.surface));
          definition.finishFort?.(canvas, options?.depth ? depth : undefined, sprite, angle, art.camera.pitch);
          frame = {canvas, removed};
          cutFrames.set(image.source, frame);
        }
        image.source = frame.canvas;
      }
      ctx.fortCut.stamped = true;
    }
    for (const {source, position} of images) ctx.drawImage(source, ...position);
  };
  return field;
}

const regionalBattleFields = {
  find(stage) {
    return stage && regionalFieldIndex[stage.country]?.find(entry => entry.id === stage.id);
  },
  load: loadRegionalField,
};

const japanBattleFields = {
  find(stage, demoKey) {
    return stage?.country === "japan" ? japanFieldIndex.find(entry => entry.id === stage.id)
      : demoKey && japanFieldIndex.find(entry => entry.key === demoKey);
  },
  load: loadRegionalField,
  link: addFieldModeLink,
};

function finishBattleBackdrop(ctx,width,height) {
  ctx.fillStyle = "rgba(128, 128, 128, 0.2)";
  ctx.fillRect(0,0,width,height);
}

function addFieldModeLink(art, stage, entry) {
  const mode = document.createElement("a");
  mode.className = "play-button";
  const url = new URL(location.href);
  url.search = "";
  url.searchParams.set("field", entry.key);
  url.hash = "";
  if (!stage) {
    document.querySelector(".below").style.color = "var(--ink)";
    document.querySelector(".intro").style.setProperty("--muted", "var(--dim)");
    const ids = art.opening[1];
    const target = art.stages.find(s => s.country === "japan" && s.id === entry.id);
    url.searchParams.set("stage", String(entry.id));
    const earlier = art.stages.filter(s => s.country === "japan" && s.frontNumber < target.frontNumber);
    url.searchParams.set("player", "victory-demo");
    url.searchParams.set("play", JSON.stringify({revision: 1, members: ids, slots: ids, cleared: earlier.map(s => s.id),
      battleGuide: true, guidePosition: "field"}));
  }
  mode.href = url.href;
  mode.textContent = stage ? "模擬戦を見る" : "タイピングで出撃";
  document.querySelector(".intro .tools").prepend(mode);
}
