"use strict";
function createChibaDig({dialog,cards,volume,beginFrame,drawUnit,onFinish,drawRoutes,
  roll=new Audio("media/sfx/chiba-roll.wav"),syncRoll=()=>true}){
  const screen=dialog.querySelector("canvas").getContext("2d");
  screen.setTransform(2,0,0,2,0,0);
  screen.imageSmoothingEnabled=false;
  const canvas=(w=480,h=270)=>Object.assign(document.createElement("canvas"),{width:w,height:h});
  const {sin,cos,PI,round}=Math, tau=2*PI;
  const sat=x=>Math.max(0,Math.min(1,x)), ease=x=>1-(1-sat(x))**3;
  let seed=489;
  const rand=()=> (seed=seed*16807%2147483647)/2147483647;
  const pick=a=>a[Math.floor(rand()*a.length)];
  const scene=canvas();
  let g=scene.getContext("2d");
  function box(x,y,w,h,color){
    g.fillStyle=color;
    g.fillRect(round(x),round(y),round(w),round(h));
  }
  function oval(x,y,w,h,color){
    g.beginPath();g.ellipse(x,y,w,h,0,0,tau);g.fillStyle=color;g.fill();
  }
  function path(points,color,width=0){
    g.beginPath();
    for(const [x,y] of points)g.lineTo(x,y);
    if(width){g.strokeStyle=color;g.lineWidth=width;g.stroke();}
    else {g.fillStyle=color;g.fill();}
  }
  function light(x,y,r,c){
    const grad=g.createRadialGradient(x,y,0,x,y,r);
    grad.addColorStop(0,c);grad.addColorStop(1,c.slice(0,7)+"00");
    box(x-r,y-r,2*r,2*r,grad);
  }
  function cluster(x,y,size,colors){
    for(let i=0;i<25;i++){
      const s=rand()*size*.6+2;
      box(x+(rand()-.6)*size*2,y+(rand()-.5)*size-i*.35,s,s*.7,colors[Math.floor(i/9)]);
    }
  }
  const pitch=battleArt.camera.pitch;
  function terrain(){
    box(0,0,480,270,"#537448");
    for(let i=0;i<5000;i++){
      const x=rand()*480,y=rand()*270;
      box(x,y,rand()*15,rand()*6,pick(["#405f40","#668741","#799746","#8da54d"]));
    }
    for(let i=0;i<220;i++){
      const x=rand()*480,y=rand()*270;
      if(y>55+x*.09&&y<225+x*.13)continue;
      cluster(x,y,12,["#22463b","#39643d","#67903c"]);
    }
    // 砂礫の広場
    for(let x=0;x<480;x++){
      const start=44+x*.118+10*sin(.044*x)+rand()*7;
      const end=207+x*.21+9*cos(x*.09)+rand()*9;
      box(x,start,1,end-start,"#b98758");
      box(x,start+6,1,end-start-12,"#d5ab71");
    }
    for(let i=0;i<4300;i++){
      const x=rand()*480,y=rand()*270;
      if(y<52+x*.118+10*sin(.044*x)||y>201+x*.21+9*cos(x*.09))continue;
      const w=rand()**3*17+1;
      path([[x,y],[x+w,y+w*.35],[x+w-3,y+w*.35+2],[x-3,y+2]],pick(["#efc88688","#85584439","#b6754440","#fff0a951"]));
      if(rand()<.023)rock(x,y,rand()*3+1);
    }
    for(let i=0;i<280;i++){
      const x=rand()*480,y=51+x*.118+10*sin(.044*x)-rand()*22;
      rock(x,y,rand()*9+1);
      if(i%4===0)cluster(x,y-3,7,["#275234","#4c822e","#89ae34"]);
    }
    for(let i=0;i<68;i++){
      const x=rand()*480,y=rand()*28;
      box(x,y-42,6,55,"#473735");box(x,y-42,2,55,"#79513a");
      cluster(x,y,21,["#163c35","#25583f","#497b38"]);
    }
    for(let i=0;i<110;i++){
      const x=rand()*480,y=233+x*.25+rand()*35;
      cluster(x,y,20,["#153839","#28563d","#49803e"]);
      if(i%5===0)cluster(475+rand()*18,235+rand()*54,19,["#153839","#28563d","#49803e"]);
    }
    for(let i=0;i<14;i++){
      const x=rand()*480;
      path([[x,0],[x+rand()*35,0],[x-170,270],[x-220,270]],"#fffaa20c");
    }
  }
  function rock(x,y,r){
    path([[x-r,y],[x-r*.5,y-r],[x+r*.6,y-r*.86],[x+r,y],[x,y+r*.25]],"#433a40");
    path([[x-r,y],[x-r*.5,y-r],[x+r*.6,y-r*.86],[x,y-r*.52]],"#bc946e");
    path([[x,y-r*.52],[x+r*.6,y-r*.86],[x+r,y],[x,y+r*.25]],"#74574e");
  }
  terrain();
  // 露頭の横断面を奥から手前へ分け、打点に近い外層だけを先に剥がす。
  // x は投影後の横座標。奥行きは戦場と同じ pitch で圧縮する。
  function bankEdge(x){
    return round(239-.415*x+6*sin(x*.057)+4*sin(x*.113)+2*sin(x*.29));
  }
  const launch=.24;
  const landings=[.69,1.17,1.49,1.70];
  const whiteAt=landings.at(-1)+.54;
  const reducedMotion=matchMedia("(prefers-reduced-motion: reduce)");
  const digX=220, digY=bankEdge(digX), baseRadius=104;
  let radius=baseRadius;
  const wallRim=x=>239-.415*x+1.4*sin(.13*x)+sin(x*.52);
  // 岩壁に沿った幅と壁の奥行きで半円を切り、奥行きだけ戦場の投影率で縮める。
  function pitDepth(x){
    return Math.min(80,pitch*1.23*Math.sqrt(Math.max(0,radius**2-(x-digX)**2)));
  }
  function retreatAt(x){
    const cut=pitDepth(x);
    return Math.max(0,cut+(bankEdge(x)-wallRim(x))*Math.min(1,cut/22));
  }
  function buildWall(){
    const parts=[];
    const beds=["#483643","#5c4544","#805c4c","#926451","#ab7958","#bf8960","#7d5341",
      "#654940","#765246","#9e674d","#c79368","#f1cf91","#fff0ba","#bb9069",
      "#84594a","#ae795b","#a97555","#ce9464","#926247","#644539","#916338","#617933","#97ad38"];
    const shades=beds.map(hex=>Array.from({length:9},(_,i)=>{
      const rgb=parseInt(hex.slice(1),16);
      const c=n=>Math.min(255,round((n&255)*(.62+i*.078)));
      return (255<<24)|(c(rgb)<<16)|(c(rgb>>8)<<8)|c(rgb>>16);
    }));
    // 割れ目は隣り合う岩塊で共有する。
    const depth=[0,30,60,90,120,214,261,308,356,404,452,500,548,600];
    for(let row=depth.length-2;row>=0;row--){
      for(let level=0;level<4;level++){
        for(let col=-1;col<21;col++){
          const left=col*25,base=bankEdge(left);
          const y0=base-round(depth[row+1]*pitch)-136;
          const h=base-round(depth[row]*pitch)+(row<=4?94:32)-y0;
          if(y0+h<level*23-15)continue;
          const tile=canvas(48,h),ctx=tile.getContext("2d");
          const img=ctx.createImageData(48,h),pixels=new Uint32Array(img.data.buffer);
          let minX=48,maxX=0,minY=h,maxY=0;
          const seam=(i,z)=>i*25+round(4*sin(i*17+z*.13)+2*sin(z*.35+i)+sin(i+z*1.9));
          // 水平スライスの各列を手前の縁まで塗り、積むごとに1px持ち上げる。
          for(let z=Math.max(0,level*23-19);z<(level===3?114:level*23+33);z++){
            const end=seam(col+1,z),start=seam(col,z);
            for(let x=start;x<end;x++){
              const strata=z+round(5*sin(.033*x)+2*sin(.137*x)+.019*x+sin(x*.66));
              const height=86+round(5*sin(x*.078)+2*sin(x*.18)+4*cos(x*.025));
              if(strata>height||Math.min(3,Math.max(0,Math.floor(strata/23)))!==level)continue;
              const edge=bankEdge(x)+round(2*sin(z*.23+x*.05)-z*.041+sin(z*1.34+x*.21));
              const retreat=retreatAt(x);
              const limit=n=>{
                if(n>4)return edge-round(depth[n]*pitch+3*sin(x*.071+n*13+z*.11));
                return edge-round(retreat*n/4);
              };
              const front=limit(row),back=limit(row+1);
              const px=x-left+10;
              const band=strata>=height-4?21+(strata>=height-1?1:0):Math.max(0,Math.min(20,Math.floor(strata/4)));
              const shade=round(4.6+sin(x*.12)*1.1+sin(x*.47)*.6+sin(strata*1.3)*.9+rand()*2-1);
              for(let y=back;y<front;y++){
                const py=y-z-y0;
                const exposed=strata===height||strata===level*23+22;
                const tone=exposed
                  ? round(3.7+1.25*sin(.25*x+.54*y)+.9*cos(y*.8-x*.11)+2.6*(rand()-.5))
                  : Math.max(0,Math.min(8,shade+(y<front-1?1:0)-(x===start?1:0)-(row>0?1:0)));
                pixels[py*48+px]=shades[band][tone];
                minX=Math.min(minX,px);maxX=Math.max(maxX,px);
                minY=Math.min(minY,py);maxY=Math.max(maxY,py);
              }
            }
          }
          if(minX>maxX||y0+maxY<0)continue;
          ctx.putImageData(img,0,0);
          const cx=round((minX+maxX)/2),cy=round((minY+maxY)/2);
          if(level===3&&row>0){
            if(row===4){
              g=ctx;
              for(let j=0;j<18;j++){
                const px=minX+round(rand()*(maxX-minX));
                let py=minY;
                while(py<=maxY&&!pixels[py*48+px])py++;
                if(py<=maxY)cluster(px,py+rand()*Math.max(4,maxY-py-19),7,["#365b30","#588338","#85a73a"]);
              }
            }
            g=ctx;
            for(let i=0;i<6;i++){
              const px=minX+round(rand()*(maxX-minX));
              let py=minY;
              while(py<=maxY&&!pixels[py*48+px])py++;
              if(py<=maxY)cluster(px,py+rand()*12,5+rand()*6,["#365b30","#588338","#85a73a"]);
            }
          }
          if(level===3&&(row===0||row===4&&pitDepth(left+12)===0)){
            g=ctx;
            for(let i=0;i<18;i++){
              const px=minX+round(rand()*(maxX-minX));
              let y=maxY;
              while(y>minY&&!pixels[y*48+px])y--;
              if(y<=minY)continue;
              if(i<4)cluster(px,y-15,5,["#475b24","#74912f","#b9c53c"]);
              const len=rand()**3*24;
              box(px,y-4,2,len+4,"#465e27");
              for(let k=0;k<len;k+=3)box(px+sin(k)*2,y+k,3,2,k<6?"#94ad39":"#647f28");
            }
          }
          const x=left-10+cx,y=y0+cy;
          parts.push({tile,x,y,cx,cy,row,level,left,roll:rand()*5-2.5,dx:rand()*46-14,
            floor:Math.min(259,bankEdge(x)-pitDepth(x)*row/4+rand()*14),
            lift:6+rand()*12,lag:rand()*.086});
        }
      }
    }
    return parts;
  }
  const wallSeed=seed;
  const back=canvas();
  let face;
  function rebuildWall(){
    seed=wallSeed;
    const wall=buildWall();
    g=back.getContext("2d");
    g.drawImage(scene,0,0);
    // 崩落後に露出する地面まで砂礫を延ばす。
    for(let x=0;x<480;x++){
      if(!pitDepth(x))continue;
      const top=Math.max(0,bankEdge(x)-Math.ceil(retreatAt(x))-6);
      const height=Math.ceil(65+x*.118)-top;
      if(height>0)g.drawImage(scene,x,114,1,height,x,top,1,height);
    }
    for(const p of wall)if(p.row>=4)g.drawImage(p.tile,p.x-p.cx,p.y-p.cy);
    face=wall.filter(p=>p.row<4);
    // 回転した岩の一番下の画素を接地点に合わせる。
    for(const p of face){
      const {width,height}=p.tile;
      const rgba=p.tile.getContext("2d").getImageData(0,0,width,height).data;
      const s=sin(p.roll),c=cos(p.roll);
      let bottom=0;
      for(let i=3;i<rgba.length;i+=4){
        if(!rgba[i])continue;
        const j=i>>2;
        bottom=Math.max(bottom,(j%width-p.cx)*s+(Math.floor(j/width)-p.cy)*c);
      }
      p.ground=Math.max(p.floor,p.y+bottom+2);
      p.bottom=bottom;
    }
    g=screen;
  }
  // 進路上の各地点で、足元の楕円と岩壁の間に必要な空間を求める。
  function fitWall(){
    const path=[];
    let required=baseRadius;
    for(const a of actors){
      const count=Math.ceil(frontTravel);
      for(let i=0;i<=count;i++){
        const progress=i/count;
        const x=a.x+frontTravel*progress*sin(direction);
        const y=a.y-frontTravel*progress*cos(direction)*pitch;
        const clearance=11+21*progress;
        for(let u=Math.ceil(x-26);u<=x+26;u++){
          const edge=y-5-clearance*Math.sqrt(Math.max(0,1-((u-x)/26)**2));
          if(bankEdge(u)+3<edge)continue;
          const depth=Math.max(0,wallRim(u)-edge+6);
          required=Math.max(required,Math.hypot(u-digX,depth/(pitch*1.23))+20);
          path.push({u,edge,progress});
        }
      }
    }
    const next=Math.ceil(required);
    if(!face||next!==radius){
      radius=next;
      rebuildWall();
    }
    // 同じ列の上層もまとめて退け、足を踏み入れる時点で岩が残らないようにする。
    for(const p of face){
      p.clearBy=Infinity;
      for(const {u,edge,progress} of path){
        if(u<p.left-8||u>p.left+33||progress>=p.clearBy)continue;
        if(bankEdge(u)-round(retreatAt(u)*p.row/4)+3>=edge)p.clearBy=progress;
      }
    }
  }
  function scheduleWall(){
    // 内側から順に小さく剥がし、半円の外周と奥の岩盤を最後の崩落に残す。
    const order=face.map(p=>({p,rank:Math.hypot((p.x-digX)/radius,(p.row+.2)/4)
      +.05*(3-p.level)+p.lag})).sort((a,b)=>a.rank-b.rank);
    const loose=Math.floor(order.length*.44);
    const opening=beats.filter(b=>!b.cast.final);
    const cleared=opening.map(()=>0);
    order.forEach(({p,rank},i)=>{
      const index=Math.floor(i*(beats.length-1)/loose);
      const deadline=Math.max(0,Math.floor(p.clearBy*opening.length)-1);
      const hit=Math.min(index,deadline);
      p.drop=hit<beats.length-1?beats[hit].at+p.lag:finish+p.lag+.23*sat(rank-.56)+.013*(3-p.level);
      if(hit<opening.length)cleared[hit]=Math.max(cleared[hit],p.drop);
    });
    // 同時に当たった攻撃でも、それ以前の岩が全て剥がれてから該当区間へ進む。
    let latest=0;
    frontDrops=cleared.map(time=>latest=Math.max(latest,time));
    for(const a of actors)planAdvance(a);
  }
  // 落下と一度の跳ね返りに同じ重力を使い、再着地後はその場で消す。
  function debris(age,drop,velocity){
    const gravity=1120;
    const speed=Math.sqrt(velocity*velocity+2*gravity*drop);
    const impact=(speed-velocity)/gravity;
    const bounce=2*speed*.32/gravity;
    const elapsed=age-impact;
    const flight=sat(age/impact),hop=sat(elapsed/bounce);
    const y=elapsed<0?velocity*age+gravity*age*age/2:
      drop-gravity*bounce*bounce*hop*(1-hop)/2;
    return {flight,hop,y,elapsed,opacity:1-smooth((elapsed-bounce*.78)/.19)};
  }
  function cliff(t){
    for(const p of face){
      const age=t-p.drop;
      if(age<=0){
        g.drawImage(p.tile,p.x-p.cx,p.y-p.cy);
        continue;
      }
      const m=debris(age,p.ground-p.bottom-p.y,-Math.sqrt(2240*p.lift));
      if(!m.opacity)continue;
      const x=p.x+p.dx*(m.flight+.16*m.hop);
      g.save();
      g.globalAlpha=m.opacity;
      if(m.elapsed>=0)oval(x,p.ground,11,3,"#38251f66");
      g.translate(round(x),round(p.y+m.y));
      g.rotate(p.roll*m.flight);
      g.drawImage(p.tile,-p.cx,-p.cy);g.restore();
      if(m.elapsed>=0&&m.elapsed<.23){
        const life=m.elapsed/.23;
        g.save();g.globalAlpha=(1-life)*.38;
        oval(p.x+p.dx,p.ground-11*life,6+life*14,4+life*9,"#fff0bf");g.restore();
      }
    }
  }
  let actors,beats,finish;
  const {camera}=battleArt;
  const direction=camera.heading*PI/180;
  const approach=1.32;
  // 岩壁の傾斜と戦場の投影を使い、掘り進んだ奥行きを進行軸の距離に直す。
  const frontTravel=baseRadius*pitch*1.23*.44/(pitch*cos(direction)-.415*sin(direction));
  let frontDrops=[];
  let casts=[];
  function placeSquad(cards){
    // 本編の射程は進行方向の距離。横方向だけを調整し、味方同士の重なりを避ける。
    const ordered=[...cards].sort((a,b)=>a.range-b.range||a.id-b.id);
    const factor=Math.min(1,196/ordered.at(-1).range,122/ordered[Math.floor(ordered.length/2)].range);
    const placed=[];
    const uniform=ordered.at(-1).range-ordered[0].range<=35;
    for(const card of ordered){
      const forward=card.range*factor;
      let best;
      for(let lane=-180;lane<=180;lane+=4){
        const x=digX-forward*sin(direction)-lane*cos(direction);
        const y=digY+(forward*cos(direction)-lane*sin(direction))*pitch;
        if(x>405||y>236||y<99)continue;
        const gap=Math.min(70,...placed.map(p=>Math.hypot(p.x-x,p.y-y)));
        const slot=placed.length-(ordered.length-1)/2;
        const score=uniform?-Math.abs(lane-slot*75):gap-Math.abs(lane)*.21;
        if(!best||score>best.score)best={x,y,forward,score,card};
      }
      placed.push(best);
    }
    return cards.map(card=>placed.find(p=>p.card===card));
  }
  const facingAtEntry=(camera.heading+180)%360;
  function aimAt(x,y,depth){
    const target=impactPoint({x,y},depth);
    return (round(Math.atan2(x-target.x,(target.y+19-y)/pitch)*180/PI)+360)%360;
  }
  const turnRenderer=createCharacterSprites(pitch);
  function orientedPose(card){
    // 本編の歩行・待機の断面を再利用し、方向を変える間だけ必要なコマを描き直す。
    const unit=CharacterCatalog.units[card.id-1];
    const model=evolvedModel(unit,CharacterEvolution.stageAt(card.id,card.level),turnRenderer.spriteFor(unit));
    const clips=turnRenderer.bakeClips(model);
    const cache=new Map();
    const pose=card.poses[1];
    return (angle,step)=>{
      if(angle===facingAtEntry)return pose;
      const key=angle+"/"+step;
      if(!cache.has(key)){
        const sprite=step<0?clips.idle[0]:clips.walk[step];
        const c=canvas();
        turnRenderer.drawStack(c,sprite,angle);
        cache.set(key,[0,0,c.width,c.height,sprite.frameHalf,sprite.floor,c]);
      }
      const frame=cache.get(key);
      if(step<0)return {...pose,idle:frame};
      const walk=pose.walk.slice();
      walk[step]=frame;
      return {...pose,walk};
    };
  }
  function prepare(){
    const squad=placeSquad(cards);
    actors=squad.map(({card,x,y,forward})=>{
      const actor={card,team:1,hp:card.hp,born:0,slowedUntil:0};
      const pose=orientedPose(card);
      actor.card={...card,poses:card.poses.slice()};
      const route=approachArc(x,y,card.speed);
      return {actor,x,y,forward,pose,route};
    });
    casts=[];beats=[];frontDrops=[];finish=5;
    fitWall();
    for(const p of face)p.drop=Infinity;
  }
  function scheduleAttacks(){
    beats=[];casts=[];
    function add(a,start,final){
      const card=a.actor.card;
      const move=SuperAttacks.create(card.type[0]);
      const cast={a,start,move,final};
      casts.push(cast);
      for(const h of move.hits)beats.push({at:start+h,cast});
      return start+move.hits.at(-1);
    }
    let last=0;
    for(const a of actors){
      last=Math.max(last,add(a,approach+Math.random()*.94,false));
    }
    const release=last+.2+Math.max(...actors.map(a=>strideTime(a,frontTravel)));
    for(const a of actors){
      add(a,release+Math.random()*.56,true);
    }
    beats.sort((a,b)=>a.at-b.at);
    finish=beats.at(-1).at;
    scheduleWall();
    for(const b of beats){
      const target=impactPoint(b.cast.a,penetration(b.at));
      b.final=b===beats.at(-1);
      b.x=target.x;b.y=target.y;
    }
  }
  function impactPoint(a,advance){
    return {x:digX+(a.x-digX-60)*.23+advance*sin(direction),
      y:digY-19+(a.y-digY-32)*.21-advance*cos(direction)*pitch};
  }
  function penetration(t){
    if(!frontDrops.length)return 0;
    let sum=0;
    for(const drop of frontDrops){
      if(drop>=t)break;
      sum+=smooth((t-drop)/.1);
    }
    return frontTravel*sum/frontDrops.length;
  }
  // 足場が広がるのを待ち、攻撃の合間に一度で踏み込む。
  function strideTime(a,distance){
    return Math.max(.34,distance/a.actor.card.speed);
  }
  function planAdvance(a){
    const [first,final]=casts.filter(c=>c.a===a);
    const duration=strideTime(a,frontTravel);
    // 各区間の岩が剥がれる前に足が入らないよう、通過時刻から歩き始めを逆算する。
    let start=first.start+first.move.hits.at(-1)+.08;
    frontDrops.forEach((drop,i)=>{
      start=Math.max(start,drop+.1-duration*i/frontDrops.length);
    });
    start=Math.max(start,final.start-duration-.55);
    a.steps=[{start,end:start+duration,from:0,to:frontTravel}];
  }
  function burst(b,t,last){
    const d=t-b.at;
    if(d<0||d>1.4)return;
    seed=913+round(b.at*100);
    const r=last?1.2:.38;
    g.save();g.translate(b.x,b.y);
    if(last&&d<.24){
      g.globalAlpha=1-d/.24;
      light(0,0,64*r,"#fff49bff");
      g.strokeStyle="#fff4b9";g.lineWidth=2;
      g.beginPath();g.arc(0,0,44*r*ease(d/.24),0,tau);g.stroke();
      for(let i=0;i<13;i++){
        g.rotate(.483);
        path([[0,0],[18,-3],[(20+rand()*41)*r*ease(d/.08),0],[17,3]],i%2?"#fffde0":"#ffbc3a");
      }
    }
    seed=1543+round(b.at*100);
    for(let i=0;i<27*r;i++){
      const a=rand()*tau,v=(34+rand()*119)*r;
      const x=cos(a)*v*d,y=(sin(a)*v-80)*d+310*d*d;
      const size=rand()*5*r+1;
      if(i%4===0){
        g.globalAlpha=sat(1-d*1.7)*.48;
        oval(x*.8,y*.45,6+d*19,4+d*13,"#ffdda0");
      }else if(i%3){
        const m=debris(d,26+i%9*4,sin(a)*v-105);
        if(!m.opacity)continue;
        g.globalAlpha=m.opacity;
        g.save();g.translate(cos(a)*v*(d-Math.max(0,m.elapsed)+.07*m.hop),m.y);
        g.rotate(a+12*Math.min(d,d-m.elapsed));
        rock(0,0,size);
        g.restore();
      }else if(d<.32){
        g.globalAlpha=1-d/.32;
        g.save();g.translate(x,y);g.rotate(a+d*12);
        box(0,0,size,1.6,"#fff6a8");
        g.restore();
      }
    }
    g.restore();
  }
  // 進入方向と発掘面の角度差が小さければ、最初から発掘面に向かって直進する。
  function approachArc(x,y,speed){
    const facing=aimAt(x,y,0);
    const delta=(facing-facingAtEntry+540)%360-180;
    const end=facing*PI/180;
    const bend=Math.abs(delta)<=5?0:delta*PI/180;
    const start=end-bend;
    const shiftX=bend?(cos(start)-cos(end))/bend:sin(end);
    const shiftY=pitch*(bend?(sin(start)-sin(end))/bend:-cos(end));
    const length=Math.min(speed*approach,122,
      (shiftX>0?448-x:x-32)/Math.abs(shiftX||.001),
      (shiftY>0?246-y:y-54)/Math.abs(shiftY||.001));
    return {end,bend,length};
  }
  function onArc(a,f){
    const {end,bend,length}=a.route;
    const angle=end-bend*(1-f);
    const remaining=length*(1-f);
    return {
      x:a.x+(bend?length*(cos(angle)-cos(end))/bend:remaining*sin(end)),
      y:a.y+pitch*(bend?length*(sin(angle)-sin(end))/bend:-remaining*cos(end)),
      angle:(360+round(angle*180/PI))%360
    };
  }
  function position(a,t){
    const distance=Math.min(a.route.length,Math.max(0,approach-Math.max(0,t))*a.actor.card.speed);
    const fraction=1-distance/a.route.length;
    const p=onArc(a,fraction);
    let advance=0,moving=distance>0&&distance<a.route.length;
    for(const step of a.steps??[]){
      if(step.start>t)break;
      if(t<step.end){
        advance=step.from+(step.to-step.from)*(t-step.start)/(step.end-step.start);
        moving=true;
        break;
      }
      advance=step.to;
    }
    return {...p,x:p.x+advance*sin(direction),y:p.y-advance*cos(direction)*pitch,
      advance,moving,distance,fraction};
  }
  function drawCast(c,t,back){
    const time=t-c.start;
    if(time<=0||time>=c.move.duration)return;
    const caster=position(c.a,t);
    const target=impactPoint(c.a,penetration(t));
    const scale=c.final?.57:.45;
    g.save();
    g.translate(target.x,target.y);g.scale(scale,scale);
    c.move.draw(g,{time,target:{x:-5,y:22},caster:{
      x:(caster.x-target.x)/scale+5,y:(caster.y-target.y-19)/scale+23
    }},back);
    g.restore();
  }
  function drawSquad(t){
    beginFrame(g);
    const squad=actors.map(a=>({a,...position(a,t)})).sort((a,b)=>a.y-b.y);
    for(const {a,x,y,distance,advance,moving,angle:travelAngle} of squad){
      const unit=a.actor;
      const cast=casts.find(c=>c.a===a&&t>=c.start&&t<c.start+c.move.hits.at(-1));
      unit.superCast=cast?{...cast,released:t>=cast.start+cast.move.charge}:null;
      unit.moving=t>=0&&moving&&!cast;
      unit.u=500+a.forward-(x-a.x)*sin(direction)+(y-a.y)*cos(direction)/pitch;
      const aim=aimAt(a.x,a.y,penetration(t)-advance);
      const angle=distance>0?travelAngle:aim;
      const step=unit.moving?Math.floor(t*battleArt.fps)%unit.card.poses[1].walk.length:-1;
      unit.card.poses[1]=a.pose(angle,step);
      g.save();
      g.translate(round(x),round(y));
      // 発掘画面の表示倍率だけを全員に一律適用する。
      g.scale(.75,.75);
      drawUnit(g,unit,Math.max(0,t),angle);
      g.restore();
    }
  }
  function smooth(value){
    const f=sat(value);
    return f*f*(3-2*f);
  }
  // 発掘跡から手前の地面へ飛び出し、同じ重力で反発するたびに滞空時間を短くする。
  const moteRadius=2.5;
  function moteAt(age){
    const t=Math.max(0,age);
    const stops=[0,...landings];
    const distance=[0,.54,.81,.95,1];
    let i=landings.findIndex(end=>t<end);
    if(i<0)i=landings.length-1;
    const span=stops[i+1]-stops[i],f=sat((t-stops[i])/span);
    const travel=distance[i]+(distance[i+1]-distance[i])*f;
    const ground=digY-21+101*travel;
    const height=(i===0?30*(1-f):0)+470*span*span*f*(1-f);
    return {x:digX+122*travel,y:ground-height-moteRadius,ground,height};
  }
  function glowMote(age,m){
    if(age<0)return;
    const flare=smooth((age-landings.at(-1))/.54);
    const pulse=Math.exp(-Math.min(...landings.map(at=>Math.abs(age-at)))*22);
    g.save();
    oval(m.x,m.ground,3.5+1.5*pulse,1,"#65372785");
    light(m.x,m.ground,9+5*pulse,"#ffbe44aa");
    for(const at of landings){
      const q=(age-at)/.26;
      if(q<0||q>1)continue;
      const p=moteAt(at);
      g.globalAlpha=1-q;
      g.beginPath();g.ellipse(p.x,p.ground,4+20*q,2+8*q,0,0,tau);
      g.strokeStyle="#fff9b6";g.lineWidth=1;g.stroke();
      for(let i=0;i<8;i++){
        const a=i*tau/8;
        box(p.x+cos(a)*q*21,p.ground+sin(a)*q*8-28*q*(1-q),1.5,1.5,"#fffad2");
      }
    }
    g.globalCompositeOperation="lighter";
    for(let i=1;i<=17&&age<landings.at(-1)+.26;i++){
      const past=age-i*.015;
      if(past<0)break;
      const p=moteAt(past);
      g.globalAlpha=(1-i/18)*.65;
      oval(p.x+sin(i*32)*i*.12,p.y+cos(i*24)*i*.125,1.5-i*.07,1.5-i*.07,"#ffab32");
    }
    g.globalAlpha=1;
    const r=moteRadius*(1+.3*pulse+.1*sin(age*14))+flare**3*93;
    light(m.x,m.y,r*5,"#ffa229ec");
    light(m.x,m.y,r*2.4,"#fff89aff");
    g.globalCompositeOperation="source-over";
    oval(m.x,m.y,r,r,"#fffefa");
    g.restore();
  }
  function paint(t){
    const d=t-finish;
    const shake=d>=0&&!reducedMotion.matches?5*sat(1-d/.21):0;
    g.save();g.translate(240+sin(172*t)*shake,135+cos(201*t)*shake);
    const age=d-launch,m=moteAt(age);
    const follow=reducedMotion.matches?0:smooth(age/1.23);
    const push=reducedMotion.matches||!frontDrops.length?0:
      smooth((t-frontDrops[0])/(finish-frontDrops[0]))*(1-follow);
    const zoom=1.044+.19*push+follow*(.93+1.5*smooth((age-1.04)/1.17));
    // カメラを地面に追従させ、高い跳躍だけ画面内で動かす。
    const center=(v,half)=>half+Math.max(-1,Math.min(1,(v-half)*follow/(half-half/zoom)))*(half-half/zoom);
    g.scale(zoom,zoom);
    g.translate(-center(m.x,240)+20*push,-center(m.y+.66*m.height,135)-5*push);
    g.drawImage(back,0,0);
    cliff(t);
    for(let i=0;i<35;i++)box((i*157+t*7)%480,112+sin(i*16+t*.48)*105,1.5,1.5,"#fff8b4aa");
    box(-10,-10,500,300,"rgba(4,14,32,"+(.3*sat((d+.65)/.6)*(1-ease(d/.2)))+")");
    drawRoutes?.({g,t,actors,approach,smooth,position,onArc,oval,path});
    for(const c of casts)drawCast(c,t,true);
    drawSquad(t);
    for(const c of casts)drawCast(c,t,false);
    for(const b of beats)burst(b,t,b.final);
    glowMote(age,m);
    g.restore();
    dialog.style.setProperty("--whiteout",smooth((age-whiteAt+.36)/.36));
  }
  const muted=volume===0;
  let audio,noise,start=0,animation=0,next=0;
  function unlock(){
    if(!window.AudioContext)return;
    if(!audio){
      audio=GameApp.audioContext();
      noise=audio.createBuffer(1,audio.sampleRate,audio.sampleRate);
      const samples=noise.getChannelData(0);
      for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1;
    }
    audio.resume().catch(()=>{});
  }
  function sound(hz,end,length,level,rough=false){
    if(muted||!audio)return;
    const now=audio.currentTime,gain=audio.createGain();
    const source=rough?audio.createBufferSource():audio.createOscillator();
    let node=source;
    if(rough){
      source.buffer=noise;node=audio.createBiquadFilter();source.connect(node);
    }
    node.frequency.setValueAtTime(hz,now);
    node.frequency.exponentialRampToValueAtTime(end,now+length);
    gain.gain.setValueAtTime(level*volume,now);
    gain.gain.exponentialRampToValueAtTime(.0001,now+length);
    node.connect(gain).connect(audio.destination);
    voices.add(source);source.onended=()=>voices.delete(source);
    source.start();source.stop(now+length);
  }
  const voices=new Set(),buffers=new Map();
  function playSupers(){
    if(!audio||muted)return;
    for(const c of casts){
      const type=c.move.type;
      if(!buffers.has(type)){
        const bytes=Uint8Array.from(atob(superAttackSounds[type]),v=>v.charCodeAt(0));
        buffers.set(type,audio.decodeAudioData(bytes.buffer).catch(()=>null));
      }
      buffers.get(type).then(buffer=>{
        if(!buffer||!casts.includes(c)||!dialog.open)return;
        const delay=c.start-(performance.now()-start)/1000;
        const offset=Math.max(0,-delay);
        if(offset>=buffer.duration)return;
        const source=audio.createBufferSource(),gain=audio.createGain();
        source.buffer=buffer;
        gain.gain.value=volume*.24;
        source.connect(gain).connect(audio.destination);
        voices.add(source);source.onended=()=>voices.delete(source);
        source.start(audio.currentTime+Math.max(0,delay),offset);
      });
    }
  }
  function tick(now){
    const t=(now-start)/1000;
    if(!dialog.open)return;
    while(next<beats.length&&t>=beats[next].at){
      const last=beats[next++].final;
      if(last)next=beats.length;
      sound(last?125:195,33,last?.85:.27,last?.42:.18);
      sound(5500,160,last?.97:.32,last?.44:.23,true);
    }
    if(t>=finish-.62&&t<finish&&!charged){
      sound(180,1140,.68,.145);sound(450,5900,.78,.28,true);charged=true;
    }
    if(next===beats.length&&t>=finish+.49){
      next++;sound(96,28,.67,.33);sound(2000,140,.74,.34,true);
    }
    const age=t-finish-launch;
    if(!rolled&&age>=0&&age<whiteAt){
      rolled=true;
      if(!muted){
        roll.currentTime=age;
        roll.volume=volume;
        roll.play().catch(()=>{});
      }
    }
    // 水晶の接地は音源の再生位置に合わせる。音が止まった場合も映像は進める。
    let frameTime=t;
    if(rolled&&syncRoll()&&!roll.paused&&roll.readyState>=2){
      const drift=roll.currentTime-age;
      if(Math.abs(drift)<.15)frameTime+=drift;
    }
    if(frameTime>=finish+launch+whiteAt+.08){finishDig(true);return;}
    paint(frameTime);animation=requestAnimationFrame(tick);
  }
  let charged=false,rolled=false;
  function play(){
    if(dialog.open)return;
    if(!muted)unlock();
    scheduleAttacks();
    roll.pause();
    charged=false;next=0;rolled=false;
    dialog.showModal();
    SceneMusic.setScene("battle","chiba");
    start=performance.now();
    playSupers();
    tick(start);
  }
  function stop(){
    cancelAnimationFrame(animation);
    roll.pause();
    for(const voice of voices)voice.stop();
    voices.clear();
    if(dialog.open){
      dialog.close();
      SceneMusic.setScene(null);
    }
  }
  function finishDig(whiteout=false){
    if(!dialog.open)return;
    stop();
    onFinish(whiteout);
  }
  prepare();
  dialog.querySelector("button").onclick=()=>finishDig();
  dialog.oncancel=event=>{event.preventDefault();finishDig();};
  return {play,stop,paint};
}
