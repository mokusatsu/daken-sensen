"use strict";
const TwilightModels=(()=>{
  const {sin,round,PI}=Math;
  const metal=createCharacterSprites(.38);
  // Half-wing in local coordinates. Each vane has a curved shaft, camber and bevel.
  function makeWing(){
    const width=131,depth=37,count=83,area=width*depth;
    const data=new Uint8Array(area*count);
    const radii=new Float32Array(count).fill(-1);
    const pixelColors=[0,...["50231a","8b401d","b95e22","de8731","ffb844","ffda70","fff1ac","fffee1"].map(hex=>{
      const [r,g,b]=hex.match(/../g).map(h=>parseInt(h,16));
      return (0xff000000|(b<<16)|(g<<8)|r)>>>0;
    })];
    function vane(x0,z0,x1,z1,radius,bow,layer){
      const length=x1-x0;
      for(let x=x0;x<=x1;x++){
        const p=(x-x0)/length;
        const zc=z0+(z1-z0)*p-bow*Math.sin(p*PI);
        const r=radius*Math.sqrt(Math.max(0,1-(2*p-1)**2))*(1.32-.66*p);
        for(let z=Math.ceil(zc-r);z<=zc+r;z++){
          const f=(z-zc)/Math.max(.01,r);
          const ridge=Math.abs(z-zc)<.6;
          const bevel=r-Math.abs(z-zc)<.9;
          const tone=bevel?(f>0?6:1):ridge?7:f>.45?6:f>0?5:f>-.55?4:3;
          const front=round(layer+3*(1-f*f)+(ridge?1:0)+2*Math.sin(PI*p));
          const index=z*area+18*width+x+4;
          for(let y=layer-3;y<=front;y++){
            data[index+y*width]=y<layer-1?2:tone;
          }
          radii[z]=Math.max(radii[z],Math.hypot(x-61,front)+1);
        }
      }
    }
    // Long flight feathers overlap from the trailing edge towards the crown.
    for(let i=5;i>=0;i--){
      vane(4,44-5*i,122-14*i,76-13*i,8.2-i*.21,7,-5);
    }
    // The coverts shorten towards the hinge and sit above the flight feathers.
    for(let i=3;i>=0;i--)vane(1,45-i*8,62-7*i,52-i*12,7.5,2,2);
    for(let i=2;i>=0;i--)vane(0,43-i*9,32-i*4,47-i*11,6.4,1,9);
    return {width,depth,count,area,halfWidth:65,halfDepth:18,data,radii,
      scale:1,pixelColors,...metal.projection(radii)};
  }
  const wing=makeWing();
  function paintWing(canvas,angle){
    metal.drawStack(canvas,wing,angle,{depth:true,surface:true});
  }

  const timber=createCharacterSprites(.65);
  const cameras=new Map();
  function camera(lookDown){
    const step=round(lookDown*32);
    if(!cameras.has(step)){
      const neutral=Math.atan(.65);
      const elevation=neutral+(step<0?neutral-Math.atan(.32):PI*.36-neutral)*step/32;
      const pitch=Math.tan(elevation);
      const engine=step===0?timber:createCharacterSprites(pitch);
      const views=new WeakMap();
      function project(model){
        if(!step)return model;
        if(!views.has(model))views.set(model,{...model,...engine.projection(model.radii)});
        return views.get(model);
      }
      cameras.set(step,{step,pitch,engine,project,vertical:Math.cos(elevation)/Math.cos(neutral)});
    }
    return cameras.get(step);
  }
  const pieces=[];
  function piece(recipe,x,y,z,dx,dy,dz){
    const model=timber.sculpt(recipe.join(";"),1,1,{radius:32,height:12});
    pieces.push({model,x,y,z,dx,dy,dz,art:document.createElement("canvas")});
  }
  function board(axis,i){
    const swap=axis==="side",lid=axis==="top";
    const recipe=[];
    function block(x,y,z,w,d,h,col){
      recipe.push("b "+[swap?y:x,swap?x:y,z+5,swap?d:w,swap?w:d,h,0,col].join(" "));
    }
    const wood=["tan","tea","tan","tea","tan"][i];
    block(0,0,0,20,lid?4:1, lid?1:4, "wood");
    block(0,0,0,19.6,lid?3.6:1.3,lid?1.3:3.55,wood);
    block(0,lid?-3:1.4,lid?1.4:3,19,.4,.42,"sun");
    for(const sign of [-1,1]){
      block(sign*16,lid?0:1.5,lid?1.5:0,.72,.75,.75,"deep");
      block(sign*8,lid?1:1.4,lid?1.4:-1,3+i%3,.35,.33,"wood");
      if(!swap&&!lid){
        block(sign*12,2,0,1.6,.6,4,"deep");
        block(sign*12,2.6,0,1,.5,4,"slate");
        block(sign*12,3,0,.6,.45,.6,"ash");
      }
    }
    if(lid)piece(recipe,0,(i-2)*8,37,(i-2)*19,(i-2)*11,44+i*4);
    else piece(recipe,swap?-20:0,swap?0:20,8+i*8,swap?-58:((i%2)*2-1)*46,swap?i*8:32,(i-2)*12);
  }
  for(let i=0;i<4;i++){board("side",i);board("front",i)}
  for(let i=0;i<5;i++)board("top",i);
  const webX=12,webY=18,deck=40,junction=68;
  for(const side of [-1,1]){
    const strap=["b 0 0 5 1.6 21 1 0 deep","b 0 0 6 1 21 .5 0 slate"];
    for(const end of [-webY,webY]){
      strap.push(`b 0 ${end} 6 2 2 1 0 steel`,`r 0 ${end} 8 2 1 y ash`);
    }
    piece(strap,side*webX,0,deck,side*47,0,66);
  }
  // The four lifting straps start in the eyes of the two reinforcing bands.
  const harnessParts=["b 0 0 68 2 2 2 1 steel","r 0 0 70 2 1 y ash"];
  for(const x of [-webX,webX])for(const y of [-webY,webY]){
    harnessParts.push(`l ${x} ${y} ${deck+3} 0 0 ${junction} 1.25 ${y>0?"tan":"wood"}`,
      `l ${x} ${y} ${deck+3} ${x*.84} ${y*.84} 47 1.45 deep`);
  }
  const harness=timber.sculpt(harnessParts.join(";"),1,1,{radius:32,height:76});
  const harnessViews=new Map();
  function suspension(c,width,angle,view){
    const q=width/73;
    const v=q*view.vertical;
    const base=GachaStageModels.getSprite("supply_crate_r");
    const floor=base.floor-base.frameHeight/2;
    const key=view.step*360+angle;
    const rig=view.project(harness);
    if(!harnessViews.has(key)){
      const art=document.createElement("canvas");
      view.engine.drawStack(art,rig,angle,{depth:true});
      harnessViews.set(key,art);
    }
    const art=harnessViews.get(key);
    c.drawImage(art,(-rig.frameHalf-.5)*q,(floor-rig.floor-.5)*v,art.width*q,art.height*v);
    return (floor-junction-2)*v;
  }
  const unpack={bands:.105,top:.2,walls:.366,end:0};
  pieces.forEach((b,i)=>{
    const strap=i>=13,top=i>=8&&!strap;
    b.start=strap?unpack.bands+(14-i)*.036:top?unpack.top+(12-i)*.033:
      unpack.walls+(7-i)*.029;
    b.duration=strap?.36:top?.49:.4-Math.floor((7-i)/2)*.047;
    unpack.end=Math.max(unpack.end,b.start+b.duration);
  });
  function wrap(c,x,y,width,angle,time,view){
    const q=width/73;
    const v=q*view.vertical;
    const a=angle* Math.PI/180;
    const sin=Math.sin(a),cos=Math.cos(a);
    const base=GachaStageModels.getSprite("supply_crate_r");
    const floor=base.floor-base.frameHeight/2;
    for(const [i,b] of pieces.entries()){
      const strap=i>=13,top=i>=8&&!strap;
      const t=Math.min(1,Math.max(0,(time-b.start)/b.duration));
      if(t>=1)continue;
      const spin=(i%2?1:-1)*t*(strap?106:top?58+i%3*19:48+i%4*12);
      const turn=Math.round(angle+spin);
      const model=view.project(b.model);
      if(b.turn!==turn||b.view!==view){
        view.engine.drawStack(b.art,model,turn,{surface:true});
        b.turn=turn;
        b.view=view;
      }
      const dx=b.x+b.dx*t,dy=b.y+b.dy*t;
      let z=b.z+b.dz*t-44*t*t;
      if(!strap&&!top){
        const fall=t/.71;
        z=fall<1?b.z*(1-fall*fall)+9*fall*(1-fall):3*Math.sin((t-.71)/.29*PI);
      }
      c.save();
      c.globalAlpha*=Math.min(1,(1-t)*(strap||top?2.8:5));
      c.translate(x+q*(dx*cos-dy*sin),y+v*(floor-z+view.pitch*(dx*sin+dy*cos)));
      c.rotate(spin*.012);
      c.drawImage(b.art,-model.frameHalf*q,(5-model.floor)*v,b.art.width*q,b.art.height*v);
      c.restore();
    }
  }
  return {paintWing,wrap,suspension,camera,unpack};
})();
