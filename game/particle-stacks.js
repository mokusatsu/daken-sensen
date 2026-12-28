"use strict";

// 水平断面を下から重ねて描画する。合成後の粒をキャッシュし、透明度は粒全体に掛ける。
const ParticleStacks=(()=>{
  const canvas=()=>typeof document==="undefined"?new OffscreenCanvas(1,1):document.createElement("canvas");
  const {abs,cos,sin,PI,round,min,max,sqrt}=Math;
  const profiles={
    N:["衝撃片",7,(x,y,z)=>abs(x)+.69*abs(y)+.53*abs(z)<1],
    G:["若葉",5,(x,y,z)=>x*x+abs(y)*.93+abs(z-.45*y+.18)*.39<1],
    F:["炎",23],
    W:["水塊",11,(x,y,z)=>x*x+y*y+z*z<1],
    E:["放電",7,(x,y,z)=>abs(x)<1&&abs(y)+abs(z)<1.15],
    B:["蛍光粒",8,(x,y,z)=>x*x+y*y+z*z<1],
    V:["風の刃",5,(x,y,z)=>x*x+abs(y-.45*x*x)*1.5+abs(z)*.37<1],
    R:["岩塊",16,(x,y,z)=>max(abs(x+.12*y),abs(y-.16*z),abs(z+.1*x))<.86&&
      abs(x+.17*z)+abs(y+.1*x)+abs(z)<1.78&&x-.5*y+.63*z<1.05],
    P:["毒の泡",16,(x,y,z)=>{const r=x*x+y*y+z*z;return r<1&&r>.69;}],
    D:["土塊",12,(x,y,z)=>max(abs(x),abs(y+.22*x),abs(z))<.83&&abs(x)+abs(y)+abs(z)<1.63],
    I:["氷柱",40,(x,y,z)=>{
      const h=(z+1)/2,r=(.055+.88*h**.77)*(1-.27*max(0,(h-.9)*10));
      return max(abs(x),abs(x)*.5+abs(y)*.86)<r&&z<.96-.17*x;
    }],
    K:["拳圧",7,(x,y,z)=>abs(x)<1&&max(abs(y),abs(z))<.7+.26*x&&abs(y)+abs(z)<1.14+.35*x],
    S:["念動結晶",10,(x,y,z)=>abs(x)+abs(y)*.78+abs(z)*.77<1],
    H:["霊火",9,(x,y,z)=>x*x+(y*y+z*z)*(1-.69*x)<1&&y>-.84+.28*x],
    dragon:["竜頭",24],
    L:["竜鱗",8,(x,y,z)=>abs(x)+abs(y)*.73+abs(z)*.48<1.1&&x<.76],
    A:["影の牙",8,(x,y,z)=>abs(x)+abs(y-.45*x*x)*(.91-.39*x)+abs(z)*.48<1],
    M:["鋼板",5,(x,y,z)=>abs(x)+.64*abs(y)<1.55-.12*abs(z)&&max(abs(x),abs(y))<1.05-.14*abs(z)],
    Y:["花びら",6,(x,y,z)=>x*x+(y*y)*(.91+.42*x)+abs(z-.37*y*y+.18)*.46<1],
    spark:["光片",6,(x,y,z)=>abs(x)+abs(y)+abs(z)*.42<1.08],
    star:["星",7,(x,y,z)=>abs(x*y)*5+max(abs(x),abs(y))+.5*abs(z)<1.01]
  };
  const models=new Map(),cache=new Map();
  // 根元の熱い芯から、横にうねる主炎と短い枝に分かれる水平断面。
  function flameModel(frame){
    const phase=frame*PI/6;
    return Array.from({length:profiles.F[1]},(_,i)=>{
      const h=i/(profiles.F[1]-1),cells=[];
      const wave=sin(phase-7*h);
      const center=4.6*h*wave+1.9*h*sin(phase*2-11*h);
      const r=(1-h)**.78*(4.4+3.9*sin(min(1,h*2.7)*PI)+.9*wave)+.65;
      const fork=.58+.14*sin(phase);
      for(let y=-7;y<=7;y++)for(let x=-10;x<=10;x++){
        const main=Math.hypot(x-center,y*1.24)/r;
        const branch=h<fork?Math.hypot(x+4.7+1.8*sin(h*9-phase),y*1.48)/(5*(1-h/fork)+.2):2;
        const tip=h<.5?Math.hypot(x-4.6-1.8*sin(phase+h*8),y*1.4)/(4.2*(1-h*2)+.2):2;
        const dist=min(main,branch,tip);
        if(dist>1)continue;
        const heat=1-.68*h-.53*dist+.06*wave;
        cells.push({x,y,u:x/10,v:y/7,z:2*h-1,heat});
      }
      return cells;
    });
  }
  // 鼻先を +X、頭頂を +Z とし、左右対称の角と頬ひれを積層する。
  function dragonHead(){
    const slices=Array.from({length:profiles.dragon[1]},()=>[]);
    for(const [z,layer] of slices.entries()){
      for(let x=-17;x<=16;x++)for(let y=-10;y<=10;y++){
        const w=abs(y);
        let ink;
        if(((x+2)/8)**2+(y/7.3)**2+((z-10)/7.3)**2<=1)
          ink=z<7?0:z<12?1:2;
        // 上あごと開いた下あご、牙
        if(x>=1&&x<=14&&w<=5.1-x*.12&&z>=8&&z<=14-.36*x)ink=z===8?0:2;
        if(x>=11&&x<=15&&w<=4&&z>=8&&z<=11)ink=z===11?3:1;
        if(x>=13&&w===3&&z===11&&x<=14)ink=0;
        if(x>=0&&x<=12&&w<=4-x*.1&&z>=4-.32*x&&z<=6.7-.32*x)ink=z>5-.32*x?3:1;
        if((x===11||x===12||x===7)&&w===3&&z>=5+(x===7?1:0)&&z<8)ink=5;
        // 斜めの眼窩に光る瞳と眉稜
        if(x>=0&&x<=6&&w>=4&&w<=7-.3*x&&abs(z-12+.45*x)<2)ink=0;
        if(x>=1&&x<=5&&w>=5&&w<=7.6-.3*x&&abs(z-12+.45*x)<1)ink=5;
        if(x>=-5&&x<=6&&w>=3&&w<=7.7-.23*x&&abs(z-14+.4*x)<1.25)ink=3;
        if(x<0&&x>=-14&&w>=4&&w<=6-.31*x&&abs(z-8+.33*x)<2.4+.14*x)ink=w>7?3:1;
        if(x<-3&&x>=-15&&w>=3&&w<=6&&abs(z-5-.26*(x+4))<2.2+.12*x)ink=2;
        // 双角は先端へ向かうほど細く、後ろへ反る。
        if(z>=14){
          const u=(z-14)/9;
          if(Math.hypot(x+4+12*u**1.5,w-4-3*u)<2.85-2.15*u)ink=z<16?2:z<20?4:5;
        }
        if(ink!==undefined)layer.push({x,y,z:z/12-1,u:x/17,v:y/10,ink});
      }
    }
    return slices;
  }
  function model(shape,frame){
    if(shape==="dragon"){
      if(!models.has(shape))models.set(shape,dragonHead());
      return models.get(shape);
    }
    if(shape==="F"){
      const key=shape+frame;
      if(!models.has(key))models.set(key,flameModel(frame));
      return models.get(key);
    }
    if(models.has(shape))return models.get(shape);
    const [,count,inside]=profiles[shape],slices=[];
    const rx=shape==="M"?15:shape==="R"?11:8,ry=shape==="M"?10:rx;
    for(let layer=0;layer<count;layer++){
      const cells=[],z=((layer+.5)/count*2-1)*("RD".includes(shape)? .88:1);
      for(let y=-ry;y<=ry;y++)for(let x=-rx;x<=rx;x++){
        const u=x/(rx+.5),v=y/(ry+.5);
        if(inside(u,v,z))cells.push({x,y,u,v,z});
      }
      slices.push(cells);
    }
    models.set(shape,slices);
    return slices;
  }
  function mix(a,b,t){
    const c=parseInt(a.slice(1),16),d=parseInt(b.slice(1),16);
    return "rgb("+[16,8,0].map(s=>round(((c>>s)&255)*(1-t)+((d>>s)&255)*t)).join(",")+")";
  }
  function bake(shape,p,k,turn=0,pitch=.54,frame=0){
    const key=[shape,p[0],k,turn,pitch,frame].join("/");
    if(cache.has(key))return cache.get(key);
    const layers=model(shape,frame),h=layers.length-1,sz=44;
    const sheet=canvas();
    sheet.width=sz;sheet.height=sz+h;
    const ctx=sheet.getContext("2d"),a=turn*PI/12,ca=cos(a),sa=sin(a);
    const base=p[k],deep=mix(p[max(0,k-1)],base,.45),light=mix(base,p[min(3,k+1)],.64);
    const ramp=[mix(deep,"#111727",.34),deep,mix(base,deep,.4),base,light,mix(light,"#ffffff",.5)];
    const solid="RDIM".includes(shape);
    const rows=shape==="P"&&k===1?["#470e76","#7e16a4","#bc29d7","#ec63fd","#ffafff","#fffaff"]:shape==="dragon"?["#20145f","#4939b5","#7566ec","#9ca1ff","#c9ceff","#f2ffff"]:shape==="F"?["#d22b17","#ff4413","#ff7315","#ffac1b","#ffdf56","#fff6b5"]:solid?[p[0],mix(p[0],p[1],.61),p[1],mix(p[1],p[2],.67),p[2],p[3]]:ramp;
    // 各断面を同じ軸で回転し、奥行きを圧縮して高さ分だけ持ち上げる。
    for(const [i,slice] of layers.entries()){
      const cells=shape==="dragon"?slice.slice().sort((a,b)=>(a.x-b.x)*sa+(a.y-b.y)*ca):slice;
      for(const {x,y,u,v,z,heat,ink} of cells){
        const dx=x*ca-y*sa,dy=x*sa+y*ca;
        const side=u*ca-v*sa,depth=u*sa+v*ca;
        let l=2.95+1.55*z-1.8*side-.76*depth;
        if(shape==="dragon"){
          l=ink;
        }else if(shape==="F"){
          const core=max(0,1-abs(side)*2.1-abs(z+.53)*1.65);
          l=heat*5.9+core*2.8+(k-2)*.72+.08;
        }else if(shape==="I"){
          const facet=round((Math.atan2(v,u)+a)*3/PI);
          l=2.6-1.7*cos(facet*PI/3)+.42*z+((i+round(dx*.45))%11===0? .85:0);
          if(i<5)l=4.6;
        }else if(shape==="M"){
          l=i===layers.length-1? (abs(u)>.9||abs(v)>.85?5:2.8+.96*sin((u-v)*3.5+a)):i*.75;
        }else if(shape==="R"||shape==="D"){
          l+=.43*sin(7*u+4*v+z*3)+.27*sin(11*v-3*z);
          l=min(l,4.38);
        }else if(shape==="G"&&abs(y)<1)l+=1;
        else if(shape==="P"&&k===1){
          // 膜を斜めに通る縁ほど濃く、正面は向こうが透ける。
          const facing=abs(.87*depth+.49*z);
          const rim=max(0,1-facing);
          l=1.5+z*.8+rim*1.35;
          ctx.globalAlpha=.115+.55*rim*rim;
          if(depth>.12&&z<-.34){l=3.6;ctx.globalAlpha=.36;}
          if(depth>.01&&z>.42&&side<-.1&&side>-.68&&z-side>.94){
            l=5;ctx.globalAlpha=.96;
          }else if(depth>.1&&side>.47&&z<-.12&&z>-.48){
            l=4;ctx.globalAlpha=.8;
          }
        }
        else if(shape==="P"||shape==="W")l+=side<-.2&&side>-.65&&z>.54?1.3:0;
        ctx.fillStyle=rows[max(0,min(5,round(l)))];
        ctx.fillRect(21+round(dx),21+h-i+round(dy*pitch),1+(turn!==0?1:0),1);
      }
    }
    const data=ctx.getImageData(0,0,sz,sz+h).data;
    let left=sz,right=0,top=sz+h,bottom=0;
    for(let j=3;j<data.length;j+=4)if(data[j]){
      const x=(j>>2)%sz,y=Math.floor((j>>2)/sz);
      left=min(left,x);right=max(right,x);top=min(top,y);bottom=max(bottom,y);
    }
    const tile={sheet,left,top,w:right-left+1,h:bottom-top+1};
    if(cache.size>=512)cache.delete(cache.keys().next().value);
    cache.set(key,tile);
    return tile;
  }
  function stamp(ctx,tile,x,y,w,h,angle,opacity,anchor=.5){
    if(opacity<.008||w<.2||h<.2)return;
    ctx.save();ctx.globalAlpha=min(1,opacity);ctx.translate(round(x),round(y));
    if(angle)ctx.rotate(angle);
    ctx.drawImage(tile.sheet,tile.left,tile.top,tile.w,tile.h,-w*.5,-h*anchor,w,h);
    ctx.restore();
  }
  // 水滴の水平断面を投影し、各画素を通る水の厚みを合算する。
  // 隣の粒と接した部分には縁を付けず、流れ全体の表面だけを照らす。
  function waterSurface(){
    const size=288,center=size/2;
    const surface=canvas();
    surface.width=surface.height=size;
    const ctx=surface.getContext("2d"),image=ctx.createImageData(size,size);
    const depth=new Float32Array(size*size),kernels=new Map();
    function kernel(radius){
      if(kernels.has(radius))return kernels.get(radius);
      const cells=new Float32Array(size*size);
      for(const slice of model("W"))for(const {x,y,z} of slice){
        const px=center+x*radius/9,py=center+(y*.54-z*5)*radius/9;
        const ix=Math.floor(px),iy=Math.floor(py),fx=px-ix,fy=py-iy;
        const n=iy*size+ix;
        cells[n]+=(1-fx)*(1-fy);cells[n+1]+=fx*(1-fy);
        cells[n+size]+=(1-fx)*fy;cells[n+size+1]+=fx*fy;
      }
      const offsets=[],weights=[];
      for(let y=-radius-3;y<=radius+3;y++)for(let x=-radius-3;x<=radius+3;x++){
        let v=0;
        for(let j=-2;j<=2;j++)for(let i=-2;i<=2;i++){
          v+=cells[(center+y+j)*size+center+x+i]*(3-abs(i))*(3-abs(j));
        }
        if(v>.01){offsets.push(y*size+x);weights.push(v*radius*radius/81000);}
      }
      const result={offsets,weights};
      kernels.set(radius,result);
      return result;
    }
    function add(x,y,r,weight){
      const {offsets,weights}=kernel(round(r)),n=(center+round(y))*size+center+round(x);
      for(let i=0;i<offsets.length;i++)depth[n+offsets[i]]+=weights[i]*weight;
    }
    const colors=[[12,67,154],[12,99,192],[12,139,217],[20,177,233],[47,208,244],[103,235,250],[187,252,255],[244,255,255]];
    function draw(g,x,y,alpha){
      const pixels=image.data;
      for(let n=size;n<depth.length-size;n++){
        const d=depth[n],i=n*4;
        if(d<.16){pixels[i+3]=0;continue;}
        const slope=(depth[n+size]-depth[n-size])*.86+(depth[n+1]-depth[n-1])*.41;
        const light=slope/(d+.35);
        const index=max(0,min(7,round(3.25+light*7-min(1.45,d*.26))));
        const [red,green,blue]=colors[index];
        pixels[i]=red;pixels[i+1]=green;pixels[i+2]=blue;
        pixels[i+3]=round(255*min(1,(d-.16)*3)*(.47+.39*min(1,d)+.13*(index>=5)));
      }
      ctx.putImageData(image,0,0);
      g.globalAlpha=alpha;g.drawImage(surface,round(x)-center,round(y)-center);
      depth.fill(0);
    }
    return {add,draw};
  }
  let water;
  function whirlpool(g,p,particles,x,y,t,rain,back){
    water??=waterSurface();
    const spray=[],foam=[];
    // 連続して生まれる水塊を渦に沿って送り、波の手前と奥でキャラを挟む。
    for(let i=0;i<440;i++){
      const {a,b,c,d}=particles[i];
      const u=(t-.66-(i+b)*.88/440)/.68;
      if(u<=0||u>=1)continue;
      const angle=16.2*u-6*t,cs=cos(angle),sn=sin(angle);
      if((sn<.22)!==back)continue;
      const crest=sin(3*angle+11*t+u*8)*.5+.5;
      const radius=10+u*100+(c-.5)*12+4*sin(angle*3+8*t);
      const amp=sin(PI*sqrt(u));
      const lift=crest*amp*(8+12*d);
      const l=radius*cs,m=radius*.76*sn-lift;
      water.add(l,m,4+amp*(3+3*d+5*crest),amp*(.44+.53*d));
      const swell=sin(6*angle+9*t+u*12);
      if(i%2===0){
        const outer=radius+(6+10*crest)*amp;
        water.add(outer*cs,outer*sn*.76-lift+4,4+5*amp,.38*amp);
      }
      // 水面の走る泡。近い粒に共通の波を与え、短い白波の列にする。
      if(swell>-.55||i%4===0){
        const rr=radius+4*sin(3*angle+7*t);
        foam.push([cs*rr,sn*rr*.76-lift-amp*(5+5*crest),
          2.6+4*d,Math.atan2(.76*cs,-sn),amp*(.42+.35*swell+.2*c)]);
      }
      if(i%3===0){
        const q=(u*3+b)%1,h=4*q*(1-q);
        const r=radius+(14+34*d)*q;
        spray.push([r*cs-9*q*sn,r*.76*sn-lift-(17+28*c)*h,
          (2.6+4*d)*(1-q*.54),amp*sin(q*PI)*(.65+crest),a]);
      }
    }
    water.draw(g,x,y,rain*(back? .97:.89));
    const froth=bake("W",p,3);
    for(const [l,m,r,a,alpha] of foam){
      stamp(g,froth,x+l,y+m,1.75*r,r*.69,a,rain*alpha);
    }
    for(const [l,m,r,alpha,a] of spray){
      stamp(g,froth,x+l,y+m,r,r*1.17,a,rain*alpha);
    }
  }
  function poison(g,p,particles,x,y,t,rain,back,hits){
    const bead=bake("P",p,1);
    const drop=bake("P",p,2);
    // 泡の終点を敵の胴体に固定し、二段の命中に合わせて破裂させる。
    for(let i=0;i<20;i++){
      const {a,b,c,d,e}=particles[220+i],j=i%2;
      if((e<.51)!==back)continue;
      const hit=hits[j]+(i<4?0:.105*b);
      const duration=.32+.14*d,age=t-hit;
      if(age<=-duration||age>.32)continue;
      const u=min(1,1+age/duration),side=cos(a);
      const impactX=x+side*(4+10*c)-4*j;
      const impactY=y-21-12*e+sin(a)*9;
      const size=(14+13*c)*min(1,sqrt(u*4));
      if(age<0){
        const pull=1-u**2.4;
        const l=impactX+pull*(side*(14+25*b)+sin(u*5+a)*5);
        const m=impactY+pull*(17+14*sin(a)-19*u);
        const wobble=.092*sin(12*u+a)+.04*cos(21*u+b*7);
        stamp(g,bead,l,m,size*(1+wobble),size*(1-wobble),.12*sin(a+u*8),rain*.88);
        if(i%4===0&&u<.85){
          const r=size*.4;
          stamp(g,bead,l+size*.47,m+size*.36,r,r,0,rain*min(1,(.85-u)*10));
        }
      }else{
        const q=age/.32;
        for(let k=0;k<4;k++){
          const angle=a+k*PI/2,dist=5+(14+22*b)*(1-(1-q)**3);
          const r=(3.5+4*d)*(1-q*q);
          stamp(g,drop,impactX+cos(angle)*dist,impactY+sin(angle)*dist*.71-35*q+53*q*q,
            r*(1.8-q),r,angle,rain*(1-q));
        }
      }
    }
  }
  // 敵の姿勢に追従する毒液を、スプライトの輪郭で切り抜く。
  const film=canvas(),ink=film.getContext("2d");
  function coat(g,sheet,frame,dx,dy,width,height,time,hits){
    const [sx,sy,w,h,ox,oy]=frame;
    if(time<hits[0]||time>=hits[1]+.92)return;
    if(film.width!==w||film.height!==h){film.width=w;film.height=h;}
    ink.clearRect(0,0,w,h);
    ink.save();
    ink.translate(ox,oy);
    for(const [j,hit] of hits.entries()){
      const age=time-hit;
      if(age<0||age>=.92)continue;
      const fade=min(1,(.92-age)/.44),spread=min(1,.2+age*12);
      ink.globalAlpha=fade*(.18+.46*Math.exp(-age*10));
      ink.fillStyle="#b123da";ink.fillRect(-ox,-oy,w,h);
      for(let i=0;i<10;i++){
        const phase=i*13.7+j*4.8;
        const x=round((i-4.5)*4.5+2*sin(phase));
        const y=round(-32+9*cos(phase));
        const r=(3+1.8*sin(phase*2))*spread;
        const length=round(min(1,age*2)*(9+9*cos(phase*3)));
        ink.globalAlpha=fade*.86;
        ink.fillStyle="#7c148e";
        ink.beginPath();ink.ellipse(x,y,r*1.45,r*1.25,0,0,PI*2);ink.fill();
        ink.fillRect(x-1,y,3,length);
        ink.fillStyle="#d248ea";
        ink.beginPath();ink.ellipse(x,y-1,r*1.38,r,0,0,PI*2);ink.fill();
        ink.fillRect(x-1,y,2,length);
        ink.beginPath();ink.arc(x,y+length,r*.64,0,PI*2);ink.fill();
        ink.fillStyle="#ffcbff";ink.fillRect(x-1,y-round(r*.59),2,1);
        if(length>4)ink.fillRect(x-1,y+length-1,1,2);
      }
    }
    ink.restore();
    ink.globalCompositeOperation="destination-in";
    ink.drawImage(sheet,sx,sy,w,h,0,0,w,h);
    ink.globalCompositeOperation="source-over";
    g.drawImage(film,dx,dy,width,height);
  }
  function renderer(g,type,p){
    const primary="FRIM".includes(type)?"spark":type;
    return {
      poison(particles,x,y,t,rain,back,hits){poison(g,p,particles,x,y,t,rain,back,hits);},
      water(particles,x,y,t,rain,back){whirlpool(g,p,particles,x,y,t,rain,back);},
      flame(x,y,u,a,c,d,side,t,alpha){
        const phase=a+t*(9+5*c);
        const frame=round(phase*6/PI)%12;
        const life=1-u;
        const w=(9+13*c)*life**.64*(1+.14*sin(phase));
        const h=w*(1.09+.73*d+.16*cos(phase));
        const tilt=(a/(2*PI)-.5)*PI/6+.13*sin(phase)*u;
        const heat=u<.24?3:u<.58?2:1;
        if(u<.83){
          const tile=bake("F",p,heat,0,.54,frame);
          stamp(g,tile,x,y,w,h,tilt,alpha*min(1,(.83-u)*6),.68);
        }
        if(u>.42){
          const drift=(u-.42)*side;
          const size=(1.8+3.6*d)*sqrt(life);
          stamp(g,bake("spark",p,2),x+drift*13,y-h*.41,size*1.65,size,tilt-1.3,
            alpha*min(1,(u-.42)*8));
        }
      },
      dot(x,y,r,k,alpha,dx,dy){
        const length=Math.hypot(dx,dy),d=max(2,r*1.95);
        if(type==="W"){
          stamp(g,bake("W",p,k),x,y,d*1.38+min(d*.62,length),d*1.35,Math.atan2(dy,dx),alpha);
          return;
        }
        const h=type==="G"?d*1.27:d;
        stamp(g,bake(primary,p,k),x-dx*.5,y-dy*.5,d+length,h,
          length>1?Math.atan2(dy,dx):0,alpha);
      },
      star(x,y,r,k,alpha){
        if(type==="B")stamp(g,bake("B",p,k),x,y,r*.99,r*.99,0,alpha);
        stamp(g,bake("star",p,k),x,y,1.65*r,2.15*r,0,alpha);
      },
      dragon(x,y,heading,scale,alpha){
        const turn=(round(heading*12/PI)+24)%24;
        const tile=bake("dragon",p,2,turn,.42);
        const tilt=-.35*cos(heading);
        stamp(g,tile,x,y,tile.w*scale,tile.h*scale,tilt,alpha);
      },
      rock(x,y,r,angle,i,alpha){
        const tile=bake(type,p,1,(round(angle*12/PI)+i*7)%24);
        stamp(g,tile,x,y,2*r,2*r*tile.h/tile.w,.24*sin(i+angle),alpha);
      },
      ice(i,b,d,alpha){
        const tile=bake("I",p,2,(i*5)%12);
        stamp(g,tile,0,0,9+d*7.6+b*5.4,43+d*9,0,alpha,1);
      },
      plate(x,y,w,h,rotation,tilt,alpha){
        const pitch=round(abs(cos(tilt))*12)/12;
        const tile=bake("M",p,1,0,pitch);
        stamp(g,tile,x,y,w*2,h*2*pitch+4,rotation,alpha);
      },
      bolt(points,progress,x,y,w,k,alpha){
        const tile=bake("E",p,k);
        for(let i=1;i<=progress*(points.length-1);i++){
          const [ax,ay]=points[i-1],[bx,by]=points[i],dx=bx-ax,dy=by-ay;
          stamp(g,tile,x+(ax+bx)/2,y+(ay+by)/2,Math.hypot(dx,dy)+max(1.8,w*.74),max(1.25,w),Math.atan2(dy,dx),w>6?alpha*.33:alpha);
        }
      }
    };
  }
  return {renderer,coat};
})();
