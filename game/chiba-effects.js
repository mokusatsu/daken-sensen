"use strict";

const SuperShell = (() => {
  const radius = 53;
  const mid = radius + 2;
  const size = mid * 2 + 1;
  const pitch = .44;
  const rise = Math.sqrt(1 - pitch * pitch);
  const tau = Math.PI * 2;
  const clamp = n => Math.max(0, Math.min(1, n));
  const range = (a, b, n) => clamp((n - a) / (b - a));
  const ease = n => n * n * (3 - 2 * n);
  const styles = {
    radial: {name:"放射割れ", description:"金の光が中央から四方へ走る。", duration:2.40, burstAt:.62, sample:.608,
      dark:[37,33,62], light:[152,137,176], glow:"#ffd77e", edge:"#fff4c6"},
    spiral: {name:"螺旋ほどき", description:"青緑の殻が光の帯と舞い上がる。", duration:2.90, burstAt:.62, sample:.71,
      dark:[16,46,64], light:[113,198,186], glow:"#65f5d4", edge:"#e6fff3"},
    stamp: {name:"押印割り", description:"朱印が広がり、殻が横に弾ける。", duration:2.10, burstAt:.62, sample:.70,
      dark:[61,28,51], light:[209,111,96], glow:"#ff9b66", edge:"#fff1b6"},
    iron: {name:"黒鉄砕き", description:"黒鉄の殻が沈み、重い破片が落ちる。", duration:3.55, burstAt:.69, sample:.675,
      dark:[15,22,35], light:[102,119,138], glow:"#bdccdd", edge:"#f5f9ff"},
    swell: {name:"蒼玉の膨張", description:"瑠璃色の殻が大きく膨らみ、弾ける。", duration:3.15, burstAt:.66, sample:.645,
      dark:[13,34,91], light:[68,134,235], glow:"#589eff", edge:"#e1f3ff"},
    leaf: {name:"若葉開き", description:"若草色の殻がてっぺんから順に開く。", duration:2.75, burstAt:.58, sample:.665,
      dark:[27,58,19], light:[158,205,72], glow:"#a5ed57", edge:"#f2ffd4"},
    petal: {name:"桜吹雪", description:"桜色の薄片が返りながら舞い落ちる。", duration:3.05, burstAt:.56, sample:.69,
      dark:[94,35,72], light:[245,152,186], glow:"#ff9cc9", edge:"#fff0f7"},
    bolt: {name:"紫電一閃", description:"紫の亀裂が斜めに走り、一息に裂ける。", duration:1.90, burstAt:.53, sample:.561,
      dark:[50,17,88], light:[169,96,231], glow:"#cf83ff", edge:"#f8e5ff"},
  };

  // 球殻・本体・画面表示が同じ合図で切り替わるよう、破裂の時刻を共通の進行段階に写す。
  function phaseProgress(key, progress, at=styles[key].burstAt) {
    if (at===.62 || progress===1) return progress;
    return progress<at ? .62*progress/at : .62+.38*(progress-at)/(1-at);
  }

  function shellPose(key, p) {
    let x=1, y=1;
    if (key==="swell") {
      const inflate=.21*ease(range(.35,.47,p))+.42*ease(range(.49,.613,p));
      x=y=1+inflate;
    } else if (key==="iron") {
      const bulk=.12*ease(range(.18,.38,p));
      const load=ease(range(.38,.53,p));
      x+=bulk+.11*load;
      y+=bulk-.16*load;
    }
    return {x,y, lift:radius*(1-y)};
  }

  function canvas(w = size, h = size) {
    const c = spriteCanvas();
    c.width = w;
    c.height = h;
    return c;
  }

  // 戦場と同じ傾きで円盤を下から重ね、最前面に残ったボクセルを記録する。
  const topZ = new Int16Array(size * size).fill(-mid);
  for (let z = -Math.floor(radius * rise); z <= radius * rise; z++) {
    const disk = Math.sqrt(radius ** 2 - (z / rise) ** 2);
    for (let row = Math.ceil(-z - disk * pitch); row <= -z + disk * pitch; row++) {
      const y = (row + z) / pitch;
      const half = Math.sqrt(Math.max(0, disk * disk - y * y));
      const center = (row+mid)*size+mid, width = Math.floor(half);
      topZ.fill(z,center-width,center+width+1);
    }
  }

  const surface = new Array(topZ.length);
  topZ.forEach((z,i) => {
    if (z === -mid) return;
    const row = Math.floor(i/size)-mid;
    surface[i] = [(i%size-mid)/radius,(row+z)/(pitch*radius),z/(radius*rise)];
  });
  // 同じ殻片のマスクを、閉殻・亀裂・飛散で共有する。
  const seeds = Array.from({length: 26}, (_, i) => {
    const z = 1 - 2 * (i + .5) / 26;
    const ring = Math.sqrt(1 - z * z);
    const angle = i * 2.399963 + .27;
    return [ring * Math.cos(angle), ring * Math.sin(angle), z];
  });
  const labels = new Int16Array(surface.length).fill(-1);
  const members = seeds.map(() => []);
  surface.forEach(([x, y, z], index) => {
    let nearest = 0, best = -Infinity;
    const wx = x+.061*Math.sin(8*y+3*z)+.021*Math.sin(22*z-2*x);
    const wy = y+.055*Math.sin(7*z-4*x)+.016*Math.cos(19*x);
    const wz = z+.063*Math.cos(7*x+2*y)+.020*Math.sin(18*y+x);
    seeds.forEach(([a,b,c], id) => {
      const dot = wx*a + wy*b + wz*c;
      if (dot > best) { nearest = id; best = dot; }
    });
    labels[index] = nearest;
    members[nearest].push(index);
  });
  const seam = index => [index - 1, index + size].some(i => labels[i] >= 0 && labels[i] !== labels[index]);

  function buildShell(key) {
    const style = styles[key];
    const whole = canvas();
    const ctx = whole.getContext("2d");
    const pixels = ctx.createImageData(size, size);
    const edgeRGB=[1,3,5].map(start => parseInt(style.edge.slice(start,start+2),16));
    const fissures = [];
    const pieces = [];
    members.forEach((indices, id) => {
      if (!indices.length) return;
      const xs = indices.map(i => i % size), ys = indices.map(i => Math.floor(i / size));
      const left = Math.min(...xs), top = Math.min(...ys);
      const part = canvas(Math.max(...xs) - left + 1, Math.max(...ys) - top + 1);
      const partCtx = part.getContext("2d");
      const ink = partCtx.createImageData(part.width, part.height);
      let sx = 0, sy = 0;
      indices.forEach((index, j) => {
        const [x,y,z] = surface[index];
        const u = xs[j], v = ys[j];
        const lit = clamp(.42 - .34*x + .13*y + .43*z + .04*Math.sin(id*14));
        const shade = Math.round(lit * 8) / 8;
        const rgb = style.dark.map((low, k) => Math.round(low + (style.light[k] - low)*shade));
        pixels.data.set([...rgb,255], index*4);
        const edge = seam(index);
        const tone = edge ? edgeRGB : rgb;
        ink.data.set([...tone,255], ((v-top)*part.width + u-left)*4);
        if (edge) {
          let along = Math.hypot(x + .22, (v-mid)/radius + .08) / 1.38;
          if (key === "spiral") along = .84 * (1 - z) / 2 + .11 * Math.sin(Math.atan2(y,x) + z*4);
          if (key === "stamp") along = .75 * (z+1)/2 + .20*Math.abs(x);
          if (key === "iron") along = .78*(1-Math.abs(x))+.18*(1-z);
          if (key === "leaf") along = .92*(1-z)/2+.06*Math.abs(x);
          if (key === "bolt") along = .68*Math.abs(x+(v-mid)/radius*.78)+.18*(x+1);
          fissures.push([u, v, clamp(along)]);
        }
        sx += u; sy += v;
      });
      partCtx.putImageData(ink, 0, 0);
      pieces.push({part, id, left:left-mid, top:top-mid, cx:sx/indices.length-mid, cy:sy/indices.length-mid});
    });
    ctx.putImageData(pixels,0,0);
    const frames = Array.from({length: 16}, (_, i) => {
      const c = canvas(), g = c.getContext("2d");
      g.drawImage(whole,0,0);
      const progress = i/15;
      for (const [x,y,along] of fissures) {
        if (along >= progress) continue;
        g.fillStyle = style.glow;
        const w = progress - along > .34 ? 3 : 1;
        g.fillRect(x-1,y-1,w,w);
        g.fillStyle = style.edge;
        g.fillRect(x,y,1,1);
      }
      return c;
    });
    function fissureAt(sx, sy) {
      const tx = mid+radius*sx, ty = mid+radius*sy;
      const closest = fissures.reduce((best,point) =>
        (point[0]-tx)**2+(point[1]-ty)**2 < (best[0]-tx)**2+(best[1]-ty)**2 ? point : best);
      const [u,v,along] = closest;
      const [x,y,z] = surface[v*size+u];
      return {x,y,z,along};
    }
    const jets = Array.from({length:18},(_,i) => {
      const angle = i*tau/18+.11+.08*Math.sin(i*7);
      return fissureAt(.86*Math.cos(angle),.86*Math.sin(angle));
    });
    const nearJets = flights.map(({from}) => fissureAt(...from));
    const bloom=canvas(96,96), bloomCtx=bloom.getContext("2d");
    const halo=bloomCtx.createRadialGradient(48,48,0,48,48,48);
    halo.addColorStop(0,"#fffef8"); halo.addColorStop(.14,style.edge+"f4");
    halo.addColorStop(.34,style.glow+"ad"); halo.addColorStop(.66,style.glow+"37");
    halo.addColorStop(1,style.glow+"00");
    bloomCtx.fillStyle=halo; bloomCtx.fillRect(0,0,96,96);
    return {frames, pieces, jets, nearJets, bloom};
  }

  const shells = new Map();
  function shellFor(key) {
    if (!shells.has(key)) shells.set(key,buildShell(key));
    return shells.get(key);
  }

  // 全演出で同じ軌道と進行段階を使う。光の色は各球殻に合わせる。
  function orbit(ctx, style, p, front) {
    const alpha = ease(range(.015,.19,p)) * (1-ease(range(.53,.72,p)));
    if (!alpha) return;
    const bands = 4;
    for (let band=0; band<bands; band++) {
      const fine = band>=bands-2;
      const r = radius*((fine ? 1.24 : 1.06) + .36*(1-ease(range(0,.35,p)))) + (band%3)*2;
      const tilt = [-.48,.42,.74,-.80][band];
      const turn = [-.28,.54,1.0,.13][band];
      const speed = 10 + band*.8;
      const head = band*2.08 + (band%2 ? -1 : 1)*p*speed;
      const arc = fine ? 1.67 : 2.1;
      const trail = (band%2 ? -1 : 1)*arc;
      drawOrbitTrail(ctx,style,front,{r,tilt,turn,height:(band-1.5)*3,head,trail,alpha,fine});
    }
  }

  function drawOrbitTrail(ctx,style,front,{r,tilt,turn,height,head,trail,alpha,fine}) {
    const cosTilt=Math.cos(tilt), sinTilt=Math.sin(tilt);
    const cosTurn=Math.cos(turn), sinTurn=Math.sin(turn);
    function point(t) {
      const a=r*Math.cos(t), b=r*Math.sin(t)*cosTilt;
      const x=a*cosTurn-b*sinTurn, y=a*sinTurn+b*cosTurn;
      const z=r*Math.sin(t)*sinTilt+height;
      return [x,y*pitch-z*rise,y*rise+z*pitch];
    }
    ctx.save();
    let last=point(head-trail);
    for (let i=1; i<=30; i++) {
      const next=point(head-trail*(1-i/30));
      const [x,y,depth]=last;
      last=next;
      if ((depth+next[2]>0)!==front) continue;
      ctx.beginPath();
      ctx.moveTo(x,y); ctx.lineTo(next[0],next[1]);
      ctx.strokeStyle=i>21 ? (style.edge ?? "#fffdf4") : style.glow;
      ctx.globalAlpha=alpha*(.30+.70*i/30);
      ctx.lineWidth=(fine ? .7 : 1)+i*(fine ? .065 : .10);
      ctx.stroke();
    }
    if ((last[2]>0)===front) {
      const [x,y]=last, dot=fine ? 3.6 : 4.5;
      ctx.fillStyle=style.edge ?? "#fffdf4"; ctx.globalAlpha=alpha;
      ctx.beginPath(); ctx.moveTo(x-dot,y); ctx.lineTo(x,y-dot);
      ctx.lineTo(x+dot,y); ctx.lineTo(x,y+dot); ctx.fill();
    }
    ctx.restore();
  }

  const revealTracks=[
    {start:.20, end:.87,  r:52, tilt: .17, turn:.25, height:-6, angle:-.48, direction: 1},
    {start:.27, end:.94,  r:47, tilt:-.72, turn:-.5, height:4, angle: 2.95, direction:-1},
    {start:.34, end:.995, r:44, tilt: .85, turn:1.2, height:11, angle: 4.92, direction: 1},
  ];

  function revealOrbits(ctx,style,p,front) {
    const after=(p-.62)/.38;
    for (const track of revealTracks) {
      if (after<=track.start || after>=track.end) continue;
      const u=range(track.start,track.end,after);
      const swept=Math.PI*u;
      const head=track.angle+track.direction*swept;
      const fade=1-ease(range(.73,1,u));
      const trail=track.direction*Math.min(swept,1.3)*(.45+.55*fade);
      drawOrbitTrail(ctx,style,front,{...track,head,trail,alpha:ease(range(0,.12,u))*fade,fine:false});
    }
  }

  // 投影した光の帯に細い白熱部を重ねる。
  function lightTriangle(ctx, style, x0,y0,x1,y1,w) {
    const dx=x1-x0, dy=y1-y0, length=Math.hypot(dx,dy);
    if (length<.5) return;
    const nx=-dy/length*w, ny=dx/length*w;
    for (const [width,color] of [[1,style.glow],[.35,style.edge]]) {
      ctx.fillStyle=color; ctx.beginPath();
      ctx.moveTo(x0-nx*width,y0-ny*width); ctx.lineTo(x1,y1);
      ctx.lineTo(x0+nx*width,y0+ny*width); ctx.fill();
    }
  }

  function seamLight(ctx, key, p) {
    if (p<.50 || p>=.79) return;
    shellFor(key).jets.forEach(({x,y,z,along},i) => {
      const size = ease(range(Math.max(.5+.025*(i%3),.4+.21*along),.644,p))*(1-ease(range(.645,.79,p)));
      if (!size) return;
      const dy = y*pitch-z*rise;
      if (i%2) return;
      const end = radius + size*(21+8*(i%4));
      const start = radius+(end-radius)*range(.68,.79,p);
      ctx.globalAlpha = size;
      lightTriangle(ctx,styles[key],x*start,dy*start,x*end,dy*end,2+size*2.5);
    });
    ctx.globalAlpha=1;
  }

  // 亀裂から画面端までの距離を、現在の投影倍率に合わせて求める。
  function edgeDistance(ctx, view, x, y, dx, dy) {
    const px=view.e+view.a*x+view.c*y, py=view.f+view.b*x+view.d*y;
    const vx=view.a*dx+view.c*dy, vy=view.b*dx+view.d*dy;
    const tx=vx===0 ? Infinity : ((vx>0 ? ctx.canvas.width : 0)-px)/vx;
    const ty=vy===0 ? Infinity : ((vy>0 ? ctx.canvas.height : 0)-py)/vy;
    return Math.max(radius,Math.min(tx,ty));
  }

  function rays(ctx, key, age, front) {
    if (age<=0 || age>.59) return;
    const style=styles[key], view=ctx.getTransform();
    shellFor(key).jets.forEach(({x,y,z},i) => {
      // 同じ輪郭の向こう側から出る束は、投影位置を保って奥に向ける。
      const screenY=y*pitch-z*rise;
      const depth=(i%3===1 ? -1 : 1)*(y*rise+z*pitch);
      if ((depth>0)!==front) return;
      const delay=key==="spiral" ? i*.0036 : (i%3)*.009;
      const t=age-delay;
      if (t<=0) return;
      const drive=1-(1-range(0,.14,t))**2;
      const release=ease(range(.17,.49+(i%3)*.018,t));
      if (release>=1) return;
      let dx=x, dy=screenY;
      if (key==="spiral") {
        const turn=.25*drive+.16*release;
        const worldY=screenY*pitch+depth*rise, worldZ=depth*pitch-screenY*rise;
        dx=x*Math.cos(turn)-worldY*Math.sin(turn);
        dy=(x*Math.sin(turn)+worldY*Math.cos(turn))*pitch-worldZ*rise;
      } else if (key==="stamp") {
        dy*=.42;
      }
      const norm=Math.hypot(dx,dy);
      dx/=norm; dy/=norm;
      const opening=radius*(1-.85*drive);
      const sx=x*opening, sy=screenY*opening;
      const edge=edgeDistance(ctx,view,sx,sy,dx,dy);
      const reach=edge*(1.17+.08*(i%4));
      const head=drive*reach, tail=release*reach;
      const width=(i%3===0 ? 10 : 3.8)+(i%4)*1.15;
      const w=width*ease(range(0,.075,t))*(1-release);
      const alpha=(depth>0 ? .83 : .63)*(1-ease(range(.16,.44,t)));
      const x0=sx+dx*tail, y0=sy+dy*tail, x1=sx+dx*head, y1=sy+dy*head;
      const neck=.07, bx=x0+(x1-x0)*neck, by=y0+(y1-y0)*neck;
      const glow=ctx.createLinearGradient(x0,y0,x1,y1);
      glow.addColorStop(0,style.edge); glow.addColorStop(.18,style.glow);
      glow.addColorStop(1,style.glow+"90");
      const bend=key==="spiral" ? Math.min(head-tail,edge)*.042 : 0;
      for (const [spread,opacity,fill] of [[2.3,.17,glow],[1,.94,glow],[.31,.96,style.edge]]) {
        const half=w*spread;
        ctx.globalAlpha=alpha*opacity; ctx.fillStyle=fill;
        ctx.beginPath(); ctx.moveTo(x0,y0);
        ctx.lineTo(bx-dy*(half+bend),by+dx*(half+bend));
        ctx.lineTo(x1,y1);
        ctx.lineTo(bx+dy*(half-bend),by-dx*(half-bend));
        ctx.closePath(); ctx.fill();
      }
    });
    ctx.globalAlpha=1;
  }

  // pass は光条がレンズ面を通る位置。中央をかすめる束ほど強く短縮して見える。
  const flights = [
    {from:[-.43,-.15], pass:[-76,-39], width:5.8, delay:0,     travel:.32},
    {from:[ .40,-.23], pass:[ 89,-23], width:6.8, delay:.025,  travel:.35},
    {from:[-.24, .38], pass:[-53, 46], width:7.4, delay:.055,  travel:.37},
    {from:[ .09, .17], pass:[  7, 19], width:9.2, delay:.032,  travel:.435},
  ];

  function nearRays(ctx, key, p, originX, originY, scale) {
    const age=(p-styles[key].burstAt)*styles[key].duration;
    if (age<=0 || age>.72) return;
    // 光軸は戦場中央に固定し、殻の投影位置だけを各光条の出発点として使う。
    const eyeX=(ctx.canvas.width/2-originX)/scale, eyeY=(ctx.canvas.height/2-originY)/scale;
    const focal=320, clipZ=focal-9, style=styles[key];
    const shell=shellFor(key);
    const pose=shellPose(key,.62);
    const active=[];
    flights.forEach((flight,i) => {
      const t=age-flight.delay;
      if (t<=0) return;
      const root=shell.nearJets[i];
      const z0=radius*(root.y*rise+root.z*pitch)*pose.x;
      const head=z0+(focal-z0)*t/flight.travel;
      const tail=Math.max(z0,head-122);
      if (tail<clipZ) active.push({flight,i,root,z0,head,tail});
    });
    active.sort((a,b) => a.head-b.head);
    ctx.save();
    ctx.translate(originX,originY); ctx.scale(scale,scale);
    ctx.imageSmoothingEnabled=true;
    ctx.globalCompositeOperation="screen";
    for (const {flight,i,root,z0,head,tail} of active) {
      const rootX=(root.x*radius*pose.x-eyeX)*(1-z0/focal);
      const rootY=((root.y*pitch-root.z*rise)*radius*pose.y+pose.lift-eyeY)*(1-z0/focal);
      const waist=Math.max(tail+(head-tail)*.58,head-19);
      const twist=i*.79+.27;
      // 移動する光の断面を透視投影し、レンズ面を抜けた区間から順に切り落とす。
      function section(z) {
        const u=(z-z0)/(focal-z0);
        const arc=key==="spiral" ? Math.sin(Math.PI*u)*(i%2 ? 15 : -15) : 0;
        const x=rootX+(flight.pass[0]-rootX)*u+arc;
        const y=rootY+(flight.pass[1]-rootY)*u+(key==="stamp" ? 14*Math.sin(Math.PI*u) : -arc*.6);
        const zoom=focal/(focal-z);
        const profile=z<=waist ? range(tail,waist,z) : 1-range(waist,head,z);
        const r=flight.width*profile*zoom*ease(range(z0,z0+20,head));
        return {x:eyeX+x*zoom, y:eyeY+y*zoom, r};
      }
      const end=Math.min(head,clipZ);
      const levels=[tail,(tail+waist)/2,waist,head].filter(z => z<end);
      const rings=[...levels,end].map(section);
      // 透視投影後にほぼ等間隔になるよう逆深度で採光し、近距離でも残光をつなぐ。
      const tailDepth=1/(focal-tail), endDepth=1/(focal-end);
      ctx.globalAlpha=.56;
      for (let k=0; k<22; k++) {
        const z=focal-1/(tailDepth+(endDepth-tailDepth)*(k+.5)/22);
        const s=section(z), halo=s.r*2.15;
        if (halo<=.15) continue;
        const next=section(focal-1/(tailDepth+(endDepth-tailDepth)*(k+1)/22));
        const dx=next.x-s.x, dy=next.y-s.y;
        const along=halo+Math.hypot(dx,dy)*2;
        ctx.save();
        ctx.translate(s.x,s.y); ctx.rotate(Math.atan2(dy,dx));
        ctx.drawImage(shell.bloom,-along,-halo,along*2,halo*2);
        ctx.restore();
      }
      const corners=Array.from({length:4},(_,j) =>
        [Math.cos(twist+j*Math.PI/2),Math.sin(twist+j*Math.PI/2)]);
      for (const [size,alpha] of [[.74,.43],[.28,.77]]) {
        const rings2D=rings.map(s => corners.map(([dx,dy]) =>
          [s.x+s.r*size*dx,s.y+s.r*size*dy]));
        ctx.globalAlpha=alpha;
        for (let k=1; k<rings2D.length; k++) {
          const back=rings2D[k-1], fore=rings2D[k];
          for (let j=0; j<4; j++) {
            const n=(j+1)%4, a=back[j], b=back[n], c=fore[n], d=fore[j];
            // 手前を向く面だけを描く。先端を正面から見ると四つの面が現れる。
            const area=(b[0]-d[0])*(c[1]-a[1])-(b[1]-d[1])*(c[0]-a[0]);
            if (area<=0) continue;
            ctx.fillStyle=size<.5 || (k===rings2D.length-1 && j%2===0) ? style.edge : style.glow;
            ctx.beginPath(); ctx.moveTo(...a); ctx.lineTo(...b); ctx.lineTo(...c); ctx.lineTo(...d); ctx.fill();
          }
        }
        if (head>clipZ) {
          const cut=rings2D.at(-1);
          ctx.fillStyle=size<.5 ? style.edge : style.glow;
          ctx.beginPath(); ctx.moveTo(...cut[0]); ctx.lineTo(...cut[1]); ctx.lineTo(...cut[2]); ctx.lineTo(...cut[3]); ctx.fill();
        }
      }
    }
    ctx.restore();
  }

  function fracture(ctx, key, t) {
    const style = styles[key];
    for (const piece of shellFor(key).pieces) {
      const {part,id,left,top,cx,cy} = piece;
      let delay=.018*(id%3);
      if (key==="spiral") delay=.14*(cy/radius+1);
      if (key==="leaf") delay=.26*(cy/radius+1);
      if (key==="iron") delay=.035*(id%3);
      const u = range(delay,1,t);
      const out = 1-(1-u)**3.5;
      let x = cx*(1+1.68*out), y = cy*(1+1.20*out) + 22*u*u;
      let spin = (id%2 ? 1 : -1)*out;
      let width=1-.79*out, height=1-.39*out;
      let fadeFrom=.24;
      if (key === "spiral") {
        const angle = out*1.72;
        x = cx*Math.cos(angle)*(1+1.36*out) + (cy*.80+22)*Math.sin(angle);
        y = cy*(1+.62*out) - out*75;
        spin += angle;
      } else if (key === "stamp") {
        x = cx + (cx>=0 ? 1 : -1)*(48+1.35*Math.abs(cx))*out;
        y = cy - Math.sin(Math.PI*u)*(11+id%8) + 30*u*u;
      } else if (key==="iron") {
        const drop=range(0,.69+(id%4)*.045,u);
        // 地面に当たるまでは加速し、接地後は塊の輪郭をしばらく残す。
        const rest=24-part.height*.29+(id%3)*2;
        x=cx+Math.sign(cx)*(27+Math.abs(cx)*.48)*ease(drop);
        y=cy+(rest-cy)*drop*drop-14*Math.sin(Math.PI*drop);
        spin*=.42; width=1-.29*drop; height=1-.24*drop; fadeFrom=.71;
      } else if (key==="leaf") {
        x=cx+Math.sign(cx)*(27+Math.abs(cx)*.60)*out;
        y=cy-(46+Math.max(0,-cy)*.56)*out+12*u*u;
        spin=(cx<0 ? -1 : 1)*out*1.1;
        width=1-.72*out; height=1-.18*out; fadeFrom=.45;
      } else if (key==="petal") {
        const wave=u*Math.PI*(2.4+(id%3)*.44);
        x=cx*(1+.95*out)+42*u+Math.sin(wave+id)*18*out;
        y=cy*(1+.38*out)-(42+id%17)*Math.sin(Math.PI*u)+36*u*u;
        spin=.9*Math.sin(wave+id)*out+u*.64;
        width=(.24+.76*Math.abs(Math.cos(wave)))*(1-.22*u);
        height=1-.42*u; fadeFrom=.51;
      } else if (key==="bolt") {
        const side=cx+cy*.78<0 ? -1 : 1;
        const snap=1-(1-u)**7;
        x=cx+side*(50+Math.abs(cx)*.65)*snap;
        y=cy+side*(27+Math.abs(cy)*.22)*snap;
        spin*=.32; height=1-.68*snap;
      }
      ctx.save();
      ctx.globalAlpha = 1-ease(range(fadeFrom,1,u));
      ctx.translate(x,y);
      ctx.rotate(spin);
      ctx.scale(width,height);
      ctx.drawImage(part,left-cx,top-cy);
      ctx.restore();
    }
    const flash = 1-ease(range(.105,.43,t));
    if (flash>0) {
      const r = radius*(1.12+.74*ease(range(0,.17,t)));
      const gradient = ctx.createRadialGradient(0,0,0,0,0,r);
      gradient.addColorStop(0,"#ffffef"); gradient.addColorStop(.44,style.edge);
      gradient.addColorStop(.70,style.glow); gradient.addColorStop(1,"transparent");
      ctx.globalAlpha = flash;
      ctx.fillStyle = gradient;
      ctx.fillRect(-r,-r,r*2,r*2);
      ctx.globalAlpha = 1;
    }
  }

  function draw(ctx, key, progress, front) {
    const shell = shellFor(key);
    const p=phaseProgress(key,progress);
    const burst = range(.62,.98,p);
    const age=(progress-styles[key].burstAt)*styles[key].duration;
    const pose=shellPose(key,p);
    ctx.save();
    ctx.translate(0,pose.lift); ctx.scale(pose.x,pose.y);
    if (!front) {
      orbit(ctx,styles[key],p,false);
      rays(ctx,key,age,false);
    } else {
      if (p>=.14 && p<.62) {
        const closure = ease(range(.14,.39,p));
        ctx.save();
        ctx.globalAlpha = closure;
        const scale = .86+.14*closure;
        ctx.scale(scale,scale);
        let crack=range(.4,.61,p);
        if (key==="iron") crack=.62*ease(range(.4,.49,p))+.38*ease(range(.562,.615,p));
        if (key==="bolt") crack=ease(range(.495,.603,p));
        ctx.drawImage(shell.frames[Math.round(15*crack)],-mid,-mid);
        ctx.restore();
      } else if (p>=.62 && p<.98) fracture(ctx,key,burst);
      orbit(ctx,styles[key],p,true);
      seamLight(ctx,key,p);
      rays(ctx,key,age,true);
    }
    ctx.restore();
    // 割れた後の軌道は、膨張した殻から独立して本体の足元を基準に描く。
    revealOrbits(ctx,styles[key],p,front);
  }

  function ground(ctx, key, progress) {
    const p=phaseProgress(key,progress);
    const style = styles[key], burst = range(.62,.98,p);
    const halo = Math.sin(Math.PI*range(.02,.93,p));
    if (!halo) return;
    ctx.save();
    ctx.scale(1,pitch);
    ctx.strokeStyle = style.glow;
    ctx.lineWidth = 2;
    const r = (32 + 17*ease(range(.04,.39,p)))*shellPose(key,p).x + 32*burst;
    ctx.globalAlpha = halo*.76;
    ctx.beginPath();
    ctx.arc(0,0,r,0,tau);
    ctx.stroke();
    if (key === "stamp" && p>.57) {
      const width = r*.76;
      ctx.rotate(.23);
      ctx.strokeStyle = "#ffb780"; ctx.lineWidth = 4;
      ctx.strokeRect(-width,-width,width*2,width*2);
      ctx.strokeRect(-width+6,-width+6,width*2-12,width*2-12);
      ctx.beginPath();
      for (const side of [-1,1]) {
        ctx.moveTo(side*8,-width*.62); ctx.lineTo(side*width*.56,-width*.62);
        ctx.lineTo(side*width*.56,width*.50); ctx.lineTo(side*12,width*.50);
      }
      ctx.stroke();
    }
    ctx.restore();
  }
  return {shells, buildShell, radius, styles, phaseProgress, draw, ground, nearRays, orbit, revealOrbits};
})();

"use strict";

// 戦場でのチバシンカ試作。原点は足元の28px上。再生位置だけで粒子の位置を決める。
const ChibaEffects = (() => {
  const styles = {
    strata:{name:"地層隆起",description:"球に地層が積もり、岩盤が割れ落ちる。",duration:3.30,burstAt:.61,sample:.60,glow:"#ffc273",phases:["地鳴り","隆起","断層","崩落"]},
    echo:{name:"共鳴波紋",description:"三度の拍動が重なり、波紋が伝わる。",duration:2.75,burstAt:.60,sample:.62,glow:"#7cecff",phases:["共鳴","拍動","増幅","波紋"]},
    vent:{name:"天衝噴出",description:"圧縮した光が真上に噴き上がる。",duration:2.30,burstAt:.55,sample:.62,glow:"#ff956c",phases:["加熱","蓄圧","圧縮","噴出"]},
    mist:{name:"幻影霧散",description:"球殻が霧に溶け、左右の幻影が重なる。",duration:3.10,burstAt:.53,sample:.54,glow:"#c5afff",phases:["霞","凝結","幻影","霧散"]}
  };
  const pi=Math.PI, tau=2*pi;
  const range=(x,a,b)=>Math.min(1,Math.max(0,(x-a)/(b-a)));
  const ease=t=>t*t*(3-2*t);
  const smooth=(x,a,b)=>ease(range(x,a,b));
  const seed=i=>Math.abs(Math.sin(i*47.37+5.8)*3189.33)%1;
  // 1ボクセルを画面の2ドットに対応させる。高さ0が球心、-14が地表。
  const pitch=.44, rise=Math.sqrt(1-pitch*pitch);
  const renderer=createCharacterSprites(pitch);
  const R=26, half=68, width=2*half+1, area=width*width, base=31, count=133;
  const floor=count+34, frameHalf=100;
  const colors=[0];
  function palette(hexes) {
    const start=colors.length;
    for(const hex of hexes.split(" ")) {
      const rgb=parseInt(hex.slice(0,6),16);
      const alpha=hex.length===8?parseInt(hex.slice(6),16):255;
      colors.push((alpha<<24)|((rgb&255)<<16)|(rgb&65280)|(rgb>>16));
    }
    return start;
  }
  const rock=palette("392339 58343c 754035 965238 b56539 cf834a e89f59 f5ba73 f7d797 ffefb8");
  const ice=palette("101736 192454 1e3975 24569a 3077bd 359bc8 53c1d6 80dfeb bdfaff f1ffff");
  const heat=palette("421333 651737 912139 be3434 e2492c f97632 ff9d38 ffc55a ffe590 fffff2");
  const fog=palette("261b48 382861 463478 5c4999 7760ba 9274d4 ac94eb c6aefb e4daff fdfaff");
  const haze=palette("503d8d45 7662c573 9676dc98 bfa5f5ae e1cbffd5 fdf3ffef");
  const beams=palette("ff703865 ffbc49aa ffe275de fffad6");
  const ramps={strata:rock,echo:ice,vent:heat,mist:fog};
  function makeStack(){
    return {width,depth:width,area,halfWidth:half,halfDepth:half,count,
      data:new Uint8Array(area*count),radii:new Int16Array(count),
      pixelColors:colors,scale:.5,frameHalf,floor,frameHeight:floor+48};
  }
  const layers=[makeStack(),makeStack()];
  // カメラの向きで手前と奥に分け、間に変身キャラを描く。
  let heading,cs,sn;
  function put(x,y,z,color,solid=false){
    x=Math.round(x);y=Math.round(y);z=base+Math.round(z);
    if(z<0||z>=count||Math.abs(x)>half||Math.abs(y)>half)return;
    const layer=layers[solid||x*sn+y*cs>=0?1:0];
    layer.data[z*area+(y+half)*width+x+half]=color;
    layer.radii[z]=Math.max(layer.radii[z],Math.abs(x)+Math.abs(y));
  }

  // 俯角に対応する円盤を積む。殻が砕けた後も断面上の位置と材質を引き継ぐ。
  const shell=[];
  for(let z=-Math.floor(R*rise);z<=R*rise;z++){
    const h=z/rise, rr=R*R-h*h;
    const row=[];
    for(let y=-R;y<=R;y++) for(let x=-R;x<=R;x++){
      const d=x*x+y*y;
      if(d>rr||d<rr-6*R)continue;
      const a=Math.atan2(y,x);
      const band=z+25+1.25*Math.sin(x*.28+y*.13)+.8*Math.cos(y*.4);
      const level=Math.max(0,Math.floor(band/6));
      const sector=Math.floor((a+pi+level*.53)*5/tau)%5;
      const shard=level*5+sector;
      const grain=seed((z+28)*3401+(x+27)*55+y);
      row.push({x,y,z,a,h,band,level,shard,grain});
    }
    shell.push(row);
  }
  function sphere(key,p){
    const start=ramps[key],progress=smooth(p,.10,.39);
    if(!progress)return;
    const pulse=Math.max(...[.16,.36,.565].map(t=>Math.exp(-(((p-t)/.032)**2))));
    const radius=.90+.10*progress+(key==="echo"?.052*pulse:key==="vent"?.025*Math.sin(p*55):0);
    const cracks=smooth(p,.39,.62);
    const pieces=Array.from({length:50},(_,id)=>{
      const level=Math.floor(id/5),a=(id%5+.5)*tau/5-pi-level*.53;
      const t=range(p,.62+.009*(8-level),.96);
      const dist=(29+seed(id)*20)*Math.sin(t*1.68);
      const turn=(seed(id+51)-.5)*t*1.8;
      return {t,dx:dist*Math.cos(a),dy:dist*Math.sin(a),dz:t*(12+seed(id*3)*8)-61*t*t,
        c:Math.cos(turn),s:Math.sin(turn)};
    });
    for(const row of shell)for(const v of row){
      const {x,y,z,a,h,grain,level,band}=v;
      let X=x*radius,Y=y*radius,Z=z*radius;
      const light=.46+.38*h/R+.22*(x*sn+y*cs)/R-.29*(x*cs-y*sn)/R;
      let tone=Math.round(light*7);
      const rim=Math.abs((x*sn+y*cs)*rise+h*pitch)<5;
      if(key==="strata"){
        if(z> -24+49*progress)continue;
        const seam=band%6,cut=Math.abs(Math.sin((a+level*.53+pi)*2.5));
        tone+=level%3===1?1:-1;
        if(seam<1.1)tone-=2;
        if(grain<.10)tone++;
        if((seam<.98||cut<.06)&&band<cracks*54)tone=grain<.5?8:9;
        const f=pieces[v.shard];
        if(f.t>0){
          X=x*f.c-y*f.s+f.dx;Y=x*f.s+y*f.c+f.dy;
          Z=Math.max(-14+grain*1.4,z+f.dz);
          if(grain<smooth(f.t,.58,1)) continue;
        }
      }else if(key==="echo"){
        if(grain>progress*1.15)continue;
        const wave=Math.sin(8*a+p*34)*Math.sin(3*a-p*17)*(3+8*pulse);
        if(Math.abs(z-wave)<1.2)tone=9;
        else if(Math.abs(Math.abs(z-wave)-6)<.9)tone=7;
        if(Math.abs(Math.sin(a*18))<.35&&Math.abs(z)<pulse*9+2)tone=8;
        if(p>.62){
          const t=range(p,.62,.87);
          if(grain<t*1.35)continue;
          X*=1+1.26*t;Y*=1+1.26*t;Z*=1+t*.44;tone+=3;
        }
      }else if(key==="vent"){
        if(grain>progress*1.25)continue;
        if((z+28-p*28+35)%6<1.2)tone=6+Math.round(3*cracks);
        if(Math.abs(Math.sin(5*a+.07*z))<.10&&z>19-40*cracks)tone=8;
        tone+=Math.round(cracks*2);
        if(p>.62){
          const t=range(p,.62+.001*(24-z),.84);
          if(grain<t*1.05)continue;
          const k=1-.7*t;
          X*=k;Y*=k;Z+=t*(44+seed(v.shard)*45);
        }
      }else{
        const t=range(p,.606+.001*(23-z),.91);
        if(grain>progress||grain<.94*t)continue;
        const wisps=Math.sin(a*4+h*.27-p*17);
        tone+=Math.round(wisps*1.5+grain*1.6);
        if(wisps>.94)tone=8;
        const turn=t*(1.8+grain),k=1+t*(1+grain);
        X=k*(x*Math.cos(turn)-y*Math.sin(turn));
        Y=k*(x*Math.sin(turn)+y*Math.cos(turn));
        Z+=t*(16+20*grain);
        if(t>0){put(X,Y,Z,haze+Math.floor(grain*4));continue;}
      }
      if(rim&&p<.62)tone=Math.max(tone,7);
      put(X,Y,Z,start+Math.max(0,Math.min(9,tone)),p<.62);
    }
  }
  // 発光粒も立体座標で断面に書き込み、殻の奥を通るときは隠す。
  function orbit(r,z,tilt,phase,color,thick=1){
    const n=Math.ceil(tau*r*1.5);
    for(let i=0;i<n;i++){
      const a=tau*i/n;
      const x=r*Math.cos(a),y=r*Math.sin(a);
      const h=z+tilt*Math.sin(a+phase);
      put(x,y,h,color);
      for(let j=1;j<thick;j++)put(x,y,h-j,color-1);
    }
  }
  function strata(p){
    for(let i=0;i<10;i++){
      const a=i*2.4,d=smooth(p,.01,.31)*(1-smooth(p,.66,.9))*(32+seed(i)*23);
      for(let j=0;j<d;j++){
        const q=a+.055*Math.sin(j*.48+i);
        put(j*Math.cos(q),j*Math.sin(q),-14,j%8<5?rock+7:rock+4);
      }
    }
    for(let i=0;i<72;i++){
      const t=range(p,.58+seed(i+9)*.12,.88+seed(i)*.12);
      if(!t||t===1)continue;
      const a=tau*seed(i),r=19+t*(16+seed(i+5)*26);
      const z=-13+(24+seed(i+7)*26)*4*t*(1-t);
      const x=r*Math.cos(a),y=r*Math.sin(a);
      put(x,y,z,rock+5);put(x+1,y,z,rock+3);put(x,y,z+1,rock+8);
    }
  }
  function echo(p){
    for(const start of [.13,.35,.56,.64,.73]){
      const t=range(p,start,start+.30);
      if(!t||t===1)continue;
      const r=12+53*t,level=start<.56?-13:4;
      orbit(r,level,start<.56?0:24*t,start*40,ice+9-Math.floor(t*3),3);
      orbit(r-3,level-2,start<.56?0:24*t,start*40,ice+6,1);
    }
    for(let i=0;i<48;i++){
      const a=i*tau/48,r=29+26*smooth(p,.62,.82);
      const h=2+Math.round((5+4*Math.sin(p*45+a*7))*Math.sin(pi*p));
      for(let j=0;j<h;j++)put(r*Math.cos(a),r*Math.sin(a),j-4,ice+(j===h-1?9:6));
    }
  }
  function vent(p){
    const pressure=smooth(p,.14,.58)*(1-smooth(p,.63,.93));
    for(let i=0;i<3;i++) orbit(32+6*i,-14,0,0,heat+Math.round(pressure*5)+3);
    const strength=smooth(p,.56,.64)*(1-smooth(p,.67,.86));
    const height=Math.floor(103*smooth(p,.53,.69));
    if(strength>0){
      for(let z=-14;z<height;z++){
        const r=(17+3*Math.cos(z*.17-p*32)+6*Math.cos(z*.052))*strength;
        const x0=Math.sin(z*.10-p*35)*2;
        for(let y=-Math.ceil(r);y<=r;y++)for(let x=-Math.ceil(r);x<=r;x++){
          const d=(x*x+y*y)/(r*r);
          if(d>1)continue;
          const k=.5+.5*Math.sin(x*.51+y*.36+z*.22-p*65);
          if(d>.73+k*.27)continue;
          const hot=Math.min(3,Math.floor(3.8*(1-d)+k));
          put(x+x0,y,z,beams+hot,hot===3);
        }
        for(let j=0;j<5;j++){
          const a=j*tau/5+z*.07-p*12;
          put(x0+(r+2)*Math.cos(a),(r+2)*Math.sin(a),z,heat+8);
        }
      }
    }
    for(let i=0;i<56;i++){
      const t=range(p,.54+seed(i)*.16,.79+seed(i+22)*.21);
      if(!t||t===1) continue;
      const a=i*2.4,d=8+t*(15+seed(i+1)*39);
      const h=(40+seed(i+4)*58)*4*t*(1-t);
      for(let j=0;j<6;j++)put(d*Math.cos(a),d*Math.sin(a),h-j-12,heat+9-j);
    }
  }
  function mist(p){
    // 薄い霧の塊を楕円断面で重ね、上昇するほど輪郭を粒にほどく。
    for(let i=0;i<26;i++){
      const t=range(p,seed(i)*.22,.75+seed(i+9)*.25);
      if(!t||t===1)continue;
      const a=i*2.4+t*2.3,r=16+seed(i)*16+15*t;
      const cx=Math.cos(a)*r,cy=Math.sin(a)*r,cz=-12+34*t+7*Math.sin(a*3);
      const size=(5+seed(i+1)*7)*Math.sin(pi*t)*(1-.58*smooth(p,.25,.37)*(1-smooth(p,.61,.72)));
      for(let z=-Math.floor(size*.62);z<=size*.62;z++){
        const rr=size*size-(z/.62)**2;
        for(let y=-Math.floor(Math.sqrt(rr));y*y<=rr;y++){
          const w=Math.floor(Math.sqrt(rr-y*y));
          for(let x=-w;x<=w;x++){
            const tone=Math.max(0,Math.min(4,Math.floor(1.8+(z-x*.31)/size*2.6)));
            put(cx+x,cy+y,cz+z,haze+tone);
          }
        }
      }
    }
    for(let i=0;i<30;i++){
      const t=(p+seed(i))%1,a=tau*seed(i+7)+p*2;
      const x=Math.cos(a)*43,y=Math.sin(a)*43,z=t*54-13;
      put(x,y,z,fog+9);
      if(t>.34&&t<.58)for(const j of [-1,1]){
        put(x,y,z+j,fog+8);put(x+j,y,z,fog+8);
      }
    }
  }

  function burst(key,p) {
    const start=ramps[key];
    for(let i=0;i<18;i++){
      const t=range(p,.58+seed(i)*.06,.76+seed(i+8)*.1);
      if(!t||t===1)continue;
      const a=i*tau/18, tilt=key==="vent"?1.26:Math.sin(i*2.4)*.8;
      const head=24+35*(1-(1-t)**3),tail=head-27*Math.sin(pi*t);
      for(let d=tail;d<head;d+=.65){
        const r=d*Math.cos(tilt);
        put(r*Math.cos(a),r*Math.sin(a),d*Math.sin(tilt),start+(d>head-4?9:7));
      }
    }
  }
  const painters={strata,echo,vent,mist};
  // 同じ進行位置の前後二面を一度だけ生成。各面とも本編の断面レンダラーに渡す。
  const sequences=new Map();
  const cache=new Map();
  function bake(key,p){
    const tick=Math.round(p*styles[key].duration*30);
    let pair=cache.get(key);
    if(pair?.tick===tick)return pair;
    if(!pair){
      pair={images:layers.map(()=>spriteCanvas())};
      cache.set(key,pair);
    }
    pair.tick=tick;
    p=tick/(styles[key].duration*30);
    heading=309+14*Math.sin(p*pi);
    cs=Math.cos(heading*pi/180);sn=Math.sin(heading*pi/180);
    for(const layer of layers){layer.data.fill(0);layer.radii.fill(-1);}
    sphere(key,p);
    painters[key](p);
    if(key!=="mist") burst(key,p);
    for(let i=0;i<2;i++)renderer.drawStack(pair.images[i],layers[i],heading,{surface:true});
    return pair;
  }
  function ghostFrames(sprite,heading) {
    const frames=new Map();
    const pixelColors=Array.from({length:256},(_,i)=>i?[0xff724432,0xffb87565,0xfffec3aa][(i-1)%3]:0);
    const phantom={...sprite,pixelColors};
    return (sign,i,spread)=>{
      const yaw=Math.round(sign*i*spread*7)*4;
      if(!frames.has(yaw)){
        const image=spriteCanvas();
        renderer.drawStack(image,phantom,heading+yaw,{surface:true});
        frames.set(yaw,{image,ox:sprite.frameHalf,oy:sprite.floor});
      }
      return frames.get(yaw);
    };
  }
  function draw(g,key,p,front,ghost,shell={scale:1,lift:28}) {
    if(p<=0||p>=1)return;
    const sequence=sequences.get(key);
    const pair=sequence ? sequence[Math.round(p*styles[key].duration*30)] : bake(key,p);
    if(!front) SuperShell.orbit(g,styles[key],p,false);
    g.save();
    g.globalAlpha=smooth(p,0,.12)*(1-smooth(p,.86,1));
    const {canvas,x,y}=sequence ? pair[Number(front)] : {canvas:pair.images[Number(front)],x:frameHalf,y:floor-base};
    g.drawImage(canvas,-x*2,-y*2,canvas.width*2,canvas.height*2);
    if(key==="mist"&&front) {
      const spread=smooth(p,.16,.44)*(1-smooth(p,.62,.87));
      const visibility=1-smooth(p,.41,.49)+smooth(p,.56,.64);
      for(const sign of [-1,1])for(let i=2;i>=1;i--){
        g.save();g.globalAlpha*=visibility*spread*(i===1?.84:.4);
        const x=sign*spread*(i*42+10),y=-spread*(i*8+5*Math.sin(14*p+i));
        const frame=ghost(sign,i,spread);
        g.scale(1/shell.scale,1/shell.scale);
        g.drawImage(frame.image,Math.round(x*shell.scale)-frame.ox,Math.round(y*shell.scale)+shell.lift-frame.oy);
        g.restore();
      }
    }
    g.restore();
    if(front) SuperShell.orbit(g,styles[key],p,true);
    SuperShell.revealOrbits(g,styles[key],p,front);
  }
  const opacity=(key,p)=>key==="mist"?1-smooth(p,.2,.43)+smooth(p,.62,.88):1;
  // 殻が開く瞬間に横長の道具や高い花先が外へ飛び出さない寸法を求める。
  function fitShell(frames) {
    const rowReach=new Map();
    let top=0,bottom=0;
    for (const {canvas,x,y} of frames) {
      const {width,height}=canvas;
      const pixels=canvas.getContext("2d").getImageData(0,0,width,height).data;
      for (let row=0;row<height;row++) {
        let reach=-1;
        for (let col=0;col<width;col++) {
          if (pixels[4*(row*width+col)+3]===255) reach=Math.max(reach,Math.abs(col-x));
        }
        if (reach<0) continue;
        const h=row-y;
        top=Math.min(top,h); bottom=Math.max(bottom,h);
        rowReach.set(h,Math.max(reach,rowReach.get(h)??0));
      }
    }
    const lift=Math.max(28,Math.round(-(top+bottom)/2));
    let radius=0;
    for (const [h,reach] of rowReach) radius=Math.max(radius,Math.hypot(reach,h+lift));
    return {lift,scale:Math.max(1,(radius+3)/SuperShell.radius)};
  }
  function drawActor(ctx,style,t,phase,frame,ghost,shell) {
    ctx.save();
    if (styles[style]) {
      const drawLayer=front=>{
        ctx.save();
        ctx.translate(0,-shell.lift); ctx.scale(shell.scale,shell.scale);
        draw(ctx,style,phase,front,ghost,shell);
        ctx.restore();
      };
      drawLayer(false);
      ctx.globalAlpha=opacity(style,phase);
      ctx.drawImage(frame.canvas,-frame.x,-frame.y);
      ctx.globalAlpha=1;
      drawLayer(true);
    } else {
      ctx.save();
      ctx.scale(shell.scale,shell.scale); SuperShell.ground(ctx,style,t);
      ctx.translate(0,-shell.lift/shell.scale); SuperShell.draw(ctx,style,t,false);
      ctx.restore();
      ctx.drawImage(frame.canvas,-frame.x,-frame.y);
      ctx.translate(0,-shell.lift); ctx.scale(shell.scale,shell.scale); SuperShell.draw(ctx,style,t,true);
    }
    ctx.restore();
  }
  function layerFrames(key,tick) {
    const pair=bake(key,tick/(styles[key].duration*30));
    return pair.images.map(canvas=>({canvas,x:frameHalf,y:floor-base}));
  }
  return {sequences,layerFrames,styles,draw,opacity,ghostFrames,fitShell,drawActor};
})();
