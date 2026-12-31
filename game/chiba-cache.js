"use strict";

// 戦闘画面より長く保持するのは描画結果だけ。生成用の断面、カード、画面は保持しない。
const ChibaCache = (() => {
  const workerSide = typeof document === "undefined";
  const src = workerSide ? null : document.currentScript.src;
  const poses = new Map();
  let owner, current;

  function retain(player, ids) {
    const keep = new Set(player === owner ? ids : []);
    owner = player;
    if (current?.ids.some(id => !keep.has(id))) current.cancel();
    for (const id of poses.keys()) if (!keep.has(id)) poses.delete(id);
    const styles = new Set([...keep].filter(Boolean).map(id => chibaModels[id-1]?.style));
    for (const store of [SuperShell.shells, ChibaEffects.sequences]) {
      for (const key of store.keys()) if (!styles.has(key)) store.delete(key);
    }
  }

  // 切り取った左上のずれを足元の座標にも反映する。砦との前後判定も同じ範囲を使う。
  function crop({canvas,x,y}) {
    const {width,height,fortDepthSource} = canvas;
    const ctx = canvas.getContext("2d");
    const pixels = ctx.getImageData(0,0,width,height).data;
    let left=width, right=-1, top=height, bottom=-1;
    for (let row=0; row<height; row++) {
      for (let col=0; col<width; col++) {
        if (!pixels[(row*width+col)*4+3]) continue;
        left=Math.min(left,col); right=Math.max(right,col);
        top=Math.min(top,row); bottom=row;
      }
    }
    if (right<0) left=right=top=bottom=0;
    const w=right-left+1, h=bottom-top+1;
    const image=ctx.getImageData(left,top,w,h);
    const source=fortDepthSource ? projectAttackDepth(canvas,fortDepthSource) : canvas.fortDepth;
    let depth;
    if (source) {
      depth=new Float32Array(w*h);
      for (let row=0;row<h;row++) {
        const start=(row+top)*width+left;
        depth.set(source.subarray(start,start+w),row*w);
      }
    }
    return {image,depth,x:x-left,y:y-top};
  }

  function imageCanvas(image) {
    const canvas=spriteCanvas();
    canvas.width=image.width;
    canvas.height=image.height;
    canvas.getContext("2d").putImageData(image,0,0);
    return canvas;
  }

  function restore({image,depth,x,y}) {
    const canvas=imageCanvas(image);
    if (depth) canvas.fortDepth=depth;
    return {canvas,x,y,frame:[0,0,image.width,image.height,x,y,canvas]};
  }

  function mapShell(shell, convert) {
    return {...shell, frames:shell.frames.map(convert), bloom:convert(shell.bloom),
      pieces:shell.pieces.map(piece=>({...piece,part:convert(piece.part)}))};
  }

  function* character(card,camera) {
    const unit=CharacterCatalog.units[card.id-1];
    const renderer=createCharacterSprites(camera.pitch);
    const heading=(camera.heading+180)%360;
    const before=renderer.spriteFor(evolvedModel(unit,2,renderer.spriteFor(unit)));
    yield;
    const model=chibaModel(unit,renderer);
    // 足元の影の幅は従来どおり全動作の最大半径で決める。攻撃の絵は専用描画を使う。
    const {idle:[after],walk}=yield* renderer.clipSteps(model,true);
    function render(sprite) {
      const canvas=spriteCanvas();
      canvas.fortDepth=renderer.drawStack(canvas,sprite,heading,{depth:true});
      return crop({canvas,x:sprite.frameHalf,y:sprite.floor});
    }
    for (const [name,sprite] of [["before",before],["after",after]]) {
      yield {name,data:render(sprite)};
      if (chibaModels[card.id-1].style==="mist") {
        const ghost=ChibaEffects.ghostFrames(sprite,heading);
        for (let angle=-14;angle<=14;angle++) {
          const {image,ox,oy}=ghost(Math.sign(angle),2,Math.abs(angle)/14);
          yield {name:"ghost",target:name,angle,data:crop({canvas:image,x:ox,y:oy})};
        }
      }
    }
    for (const sprite of walk) yield {name:"walk",data:render(sprite)};
    walk.length=0;
    const attacks=createAssignedAttacks(renderer,camera.pitch,true);
    const hits=card.impactFrames;
    // attackTick の丸めで、動作終了の直前に終端のコマを参照する場合がある。
    for (let tick=0;tick<=card.frames*6;tick++) {
      if (tick && ((tick+1)/6<=hits[0]-4.5 || tick/6>=hits.at(-1)+4)) continue;
      const frame=attacks.renderFrame(card,3,heading,tick);
      yield {name:"attack",tick,data:crop({canvas:frame[6],x:frame[4],y:frame[5]})};
    }
  }

  function* generate({cards,styles,camera}) {
    for (const style of styles) {
      if (SuperShell.styles[style]) {
        const shell=SuperShell.buildShell(style);
        yield {name:"shell",style,data:mapShell(shell,c=>c.getContext("2d").getImageData(0,0,c.width,c.height))};
      } else {
        const last=Math.round(ChibaEffects.styles[style].duration*30);
        for (let tick=0;tick<=last;tick++) {
          yield {name:"layers",style,tick,last,data:ChibaEffects.layerFrames(style,tick).map(crop)};
        }
      }
    }
    for (const card of cards) {
      yield* character(card,camera);
      yield {name:"ready",id:card.id};
    }
  }

  // 一式が揃った単位で公開し、画面離脱時には作りかけの画像を破棄する。
  function collector() {
    let layers=[], pose={walk:[],attack:[]};
    return ({name,data,style,tick,last,target,angle,id})=>{
      if (name==="shell") SuperShell.shells.set(style,mapShell(data,imageCanvas));
      else if (name==="layers") {
        layers[tick]=data.map(restore);
        if (tick===last) {
          ChibaEffects.sequences.set(style,layers);
          layers=[];
        }
      } else if (name==="ready") {
        pose.shell=ChibaEffects.fitShell([pose.before,pose.after]);
        pose.style=chibaModels[id-1].style;
        poses.set(id,pose);
        pose={walk:[],attack:[]};
      } else if (name==="ghost") {
        const ghosts=pose[target].ghosts ??= new Map();
        const {canvas,x,y}=restore(data);
        ghosts.set(angle,{image:canvas,ox:x,oy:y});
        pose[target].ghost=(sign,i,spread)=>ghosts.get(Math.round(sign*i*spread*7));
      } else if (name==="attack") pose.attack[tick]=restore(data).frame;
      else if (name==="walk") pose.walk.push(restore(data));
      else pose[name]=restore(data);
    };
  }

  // 出撃時だけ描画用 Worker に渡す。元の画像と奥行きは再挑戦・代替描画用に保持する。
  function copyTo(cards, send) {
    const pixels = canvas => canvas.getContext("2d").getImageData(0, 0, canvas.width, canvas.height);
    const frame = ({canvas, x, y}) => ({image: pixels(canvas), depth: canvas.fortDepth, x, y});
    const styles = new Set();
    for (const {id} of cards) {
      const pose = poses.get(id);
      const {style} = pose;
      if (!styles.has(style)) {
        styles.add(style);
        const shell = SuperShell.shells.get(style);
        if (shell) send({name:"shell", style, data:mapShell(shell, pixels)});
        else {
          const layers = ChibaEffects.sequences.get(style);
          layers.forEach((pair,tick) => send({name:"layers", style, tick, last:layers.length-1, data:pair.map(frame)}));
        }
      }
      for (const name of ["before", "after"]) {
        send({name, data:frame(pose[name])});
        for (const [angle, {image, ox, oy}] of pose[name].ghosts ?? []) {
          send({name:"ghost", target:name, angle, data:frame({canvas:image, x:ox, y:oy})});
        }
      }
      for (const step of pose.walk) send({name:"walk", data:frame(step)});
      pose.attack.forEach(([, , , , x, y, canvas], tick) => send({name:"attack", tick, data:frame({canvas,x,y})}));
      send({name:"ready", id});
    }
  }

  if (workerSide) {
    self.onmessage=({data})=>{
      importScripts(...data.scripts);
      for (const part of generate(data)) {
        if (!part) continue;
        const buffers=[];
        for (const frame of [].concat(part.data ?? [])) {
          if (frame.image) buffers.push(frame.image.data.buffer);
          if (frame.depth) buffers.push(frame.depth.buffer);
        }
        self.postMessage(part,buffers);
      }
      self.postMessage(null);
    };
  }

  function prepare(candidates,camera,signal) {
    current?.cancel();
    const ids=candidates.map(card=>card.id);
    retain(owner,ids);
    const cards=candidates.filter(card=>!poses.has(card.id)).map(({id,impactFrames,frames})=>({id,impactFrames,frames}));
    const styles=[...new Set(ids.map(id=>chibaModels[id-1].style))]
      .filter(style=>!SuperShell.shells.has(style) && !ChibaEffects.sequences.has(style));
    if (!cards.length && !styles.length) return;
    const job={cards,styles,camera:{pitch:camera.pitch,heading:camera.heading}};
    return new Promise((resolve,reject)=>{
      let worker,timer,receive=collector();
      function finish(error) {
        if (current?.cancel!==cancel) return;
        worker?.terminate();
        clearTimeout(timer);
        signal?.removeEventListener("abort",cancel);
        current=null;
        if (error) reject(error);
        else resolve();
      }
      function cancel() { finish(new DOMException("出撃中止","AbortError")); }
      current={ids,cancel};
      if (signal?.aborted) return cancel();
      signal?.addEventListener("abort",cancel,{once:true});

      // file: など Worker が使えない環境では、断面計算の途中でも操作に制御を戻す。
      function local() {
        worker?.terminate();
        worker=null;
        receive=collector();
        const parts=generate(job);
        function step() {
          try {
            const until=performance.now()+6;
            do {
              const part=parts.next();
              if (part.done) return finish();
              if (part.value) receive(part.value);
            } while (performance.now()<until);
            timer=setTimeout(step,0);
          } catch (error) { finish(error); }
        }
        timer=setTimeout(step,0);
      }
      if (!src || src.startsWith("file:") || typeof Worker==="undefined" || typeof OffscreenCanvas==="undefined") return local();
      try {
        const assets=gameRoutes["game/battle.html"].assets;
        const scripts=assets.filter(path=>/^game\/(character-catalog|character-sprites|character-evolution|evolution-bodies|evolution-models|attack-poses|attack-assignments|attack-renderer|fort-occlusion|chiba-models|chiba-effects)\.js\?/.test(path))
          .map(path=>new URL("../"+path,src).href);
        worker=new Worker(src);
        worker.onmessage=({data})=>{
          if (!worker || current?.cancel!==cancel) return;
          try { if (data) receive(data); else finish(); }
          catch (error) { finish(error); }
        };
        worker.onmessageerror=worker.onerror=event=>{
          event.preventDefault();
          if (current?.cancel===cancel) local();
        };
        worker.postMessage({...job,scripts});
      } catch { local(); }
    });
  }
  return {poses,prepare,retain,copyTo,collector,cancel:()=>current?.cancel()};
})();
