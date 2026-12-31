"use strict";
const SuperAttacks=(()=>{
  const specs={
    N:["空震","777696 b6b6d1 ffead0 ffffff",1.12],
    G:["葉嵐","226047 65a448 bcdf52 f4ffb4",1.04,1.36],
    F:["紅蓮噴火","b32332 fa5120 ffad27 fff6a3",1.06,1.32,1.58],
    W:["逆巻く潮","144e98 158dde 46def4 ebfffd",1.19],
    E:["瞬雷","302959 6464da b1caff ffffff",.94,1.17,1.45],
    B:["蛍時雨","53672a 9db437 e7ff45 ffffcc",1.34],
    V:["鎌風","257f91 5bc6c0 b3efdf ffffff",.99,1.19,1.41],
    R:["砕石流","694139 ac6745 e2a160 ffe3a9",1.26],
    P:["毒霞","682364 a331af e66ff1 ffc6f3",1.14,1.55],
    D:["地鳴り","6e3825 b85a29 e99040 ffd98a",1.07,1.43],
    I:["氷柱雨","3659a4 4eb4f3 b3fbff ffffff",1.33],
    K:["百裂閃","992533 e63727 ff8233 fff4b2",.93,1.08,1.23,1.49],
    S:["念動崩壊","6d2caa bb4bdf ff95ef fff2ff",1.45],
    H:["魂送り","200f36 421961 8131bd d586fc",1.28],
    L:["蒼天螺旋","392c94 7865ee 7b8cff a69cff",1.12,1.54],
    A:["宵喰い","201930 482044 b02065 ff95ac",1.12,1.4],
    M:["鋼片乱舞","384767 738baf e4eaff ffe292",1.08,1.39],
    Y:["花吹雪","af3679 f2739f ffbeba fff7c8",1.27]
  };
  const {sin,cos,PI,min,max,abs,sqrt,round}=Math, tau=PI*2;
  const clamp=x=>max(0,min(1,x)),ease=x=>clamp(x)**2*(3-2*clamp(x)),out=x=>1-(1-clamp(x))**3;
  // 個々の粒に固定の乱数を割り当て、時間を戻しても同じ軌道にする。
  let seed=479;
  function rand(){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296;}
  const particles=Array.from({length:600},(_,i)=>({i,a:rand()*tau,b:rand(),c:rand(),d:rand(),e:rand(),side:i%2?1:-1}));
  // 放電路を中点変位で細分化。主経路から枝を伸ばし、再発光時も同じ道を通す。
  function discharge(j){
    function trace(a,b,depth,spread){
      if(!depth)return [a,b];
      const dx=b[0]-a[0],dy=b[1]-a[1],k=(rand()-.5)*spread;
      const m=[(a[0]+b[0])/2+dy*k,(a[1]+b[1])/2-dx*k];
      return trace(a,m,depth-1,spread*.91).slice(0,-1).concat(trace(m,b,depth-1,spread*.91));
    }
    const trunk=trace([[-73,45,-24][j],-272],[0,0],7,.54),branches=[];
    for(let i=0;i<17;i++){
      const index=15+Math.floor(rand()*102),root=trunk[index],dir=i%2?1:-1;
      const length=min(-root[1]*.87,32+rand()*101);
      const branch=trace(root,[root[0]+dir*length*(.4+rand()),root[1]+length*(.33+rand()*.64)],5,.7);
      branches.push({points:branch,at:index/128});
      for(let k of [10,19]){
        const [x,y]=branch[k];
        branches.push({points:trace([x,y],[x+dir*(rand()-.3)*length*.6,y+length*.31],4,.83),at:index/128+.03});
      }
    }
    return {trunk,branches};
  }
  const bolts=[0,1,2].map(discharge);
  function create(type,[name,colors,...hits],eruptions){
    const p=colors.split(" ").map(s=>"#"+s),end=hits.at(-1),duration=round((end+1.04)*100)/100;
    // 発動ごとに噴出順と間隔を決め、手前と奥の描画で共有する。
    if(type==="D" && !eruptions){
      eruptions=hits.map(()=>{
        const delays=Array.from({length:5},(_,i)=>i*.064+Math.random()*.058);
        return [-2,-1,0,1,2].map(k=>({
          dx:k*8,dy:k*2+(Math.random()-.5)*9,
          delay:delays.splice(Math.floor(Math.random()*delays.length),1)[0]
        }));
      });
    }
    function frame(time){
      const age=time-end,hold=min(.075,max(0,age))*(1-ease((age-.08)/.45));
      const kick=hits.reduce((v,h)=>max(v,time<h?0:(h===end?1:.48)*(1-ease((time-h)/.21))),0);
      return {t:time-hold,age,kick};
    }
    function draw(g,{time,caster,target},back=false){
      if(time<=0||time>=duration)return;
      const stack=ParticleStacks.renderer(g,type,p);
      const {t,age,kick}=frame(time);
      const x=target.x+5,y=target.y-22,C=caster.x-5,H=caster.y-23;
      const f=clamp((t-.66)/(end-.66)),tail=1-ease((age-.33)/.69);
      g.save();g.lineCap="round";
      function glow(x,y,r,color,alpha){
        if(alpha<=.001||r<=0)return;
        g.globalAlpha=clamp(alpha);
        const grad=g.createRadialGradient(x,y,0,x,y,r);
        grad.addColorStop(0,color);grad.addColorStop(.4,color+"7a");grad.addColorStop(1,color+"00");
        g.fillStyle=grad;g.fillRect(x-r,y-r,r*2,r*2);
      }
      function dot(x,y,r,k,alpha,dx=0,dy=0){
        if(alpha<=.015||r<.15)return;
        r*=1.64;
        stack.dot(x,y,r,k,clamp(alpha)*(type==="L"? .65:1),dx,dy);
      }
      function twinkle(x,y,r,k,alpha){
        stack.star(x,y,r*1.38,k,alpha);
      }
      const stone=stack.rock;
      if(back){
        glow(x,y,96,p[0],.58*tail*ease((t-.8)/.12));
        glow(C,H,62,p[2],.81*sin(PI*clamp(t/.97)));
        glow(x,y,74,p[2],kick*.95);
      }
      if(t<.96){
        const q=ease(t/.82),a0=1-ease((t-.73)/.23);
        for(let i=0;i<94;i++){
          const {a,b,c,d}=particles[i];
          const angle=a+t*(1+b)*2,r=(42+61*b)*(1-q)+12+13*d;
          if((sin(angle)<0)!==back)continue;
          const dx=cos(angle),dy=sin(angle);
          dot(C+dx*r,H+dy*r*.45+(c-.45)*52*(1-q),.5+1.3*c,1+i%3,q*a0,-dx*q*7,-dy*q*3);
        }
      }
      if(t<.8){g.restore();return;}
      // 粒の約7割をキャラの奥に置く。
      function emit(n,fn){
        for(let i=0;i<n;i++){
          const z=particles[i];
          if((z.e<.73)===back)fn(z);
        }
      }
      const start=ease((t-.66)/.22);
      const rain=start*tail;
      if(type==="F"){
        // 火柱の根元は狭く、上昇に伴って横へ巻き上がる。
        emit(390,({a,b,c,d,side})=>{
          const u=(t-.7-b*.91)/(.44+c*.48);
          if(u<0||u>1)return;
          const angle=(a/tau-.5)*PI/6, h=(63+82*d)*u;
          const dx=side*(c*c*47+6)*u-26*u+sin(10*u+d*10)*u*15;
          const l=x+dx*cos(angle)+h*sin(angle)+side*b*16;
          const m=y+23-h*cos(angle)+dx*sin(angle)+sin(b*53)*10;
          stack.flame(l,m,u,a,c,d,side,t,rain*sin(PI*sqrt(u))*(back? .91:.48));
        });
      }else if(type==="E"){
        hits.forEach((h,j)=>{
          const u=t-h;if(u<-.12||u>.2)return;
          const {trunk,branches}=bolts[j],front=clamp(1+u/.12);
          const flash=u<0?0:1-ease(u/.102)+.45*max(0,1-abs(u-.113)/.029);
          function channel(points,progress,width,color,alpha){
            if(alpha<.01||progress<=0)return;
            stack.bolt(points,progress,x,y,width,p.indexOf(color),alpha);
          }
          if(back){
            glow(x,y-125,195,"#787bff",.52*flash);
            for(const {points,at} of branches){
              const amount=clamp((front-at)*5);
              channel(points,amount,points.length>20?1.23:.67,p[2],(.68+.32*flash)*(1-ease(u/.092)));
            }
            channel(trunk,front,16,p[1],.31*flash);
            channel(trunk,front,7,p[2],.5*flash);
          }else{
            const up=clamp(u/.025);
            channel(trunk,front,1.35,p[2],.88*(1-ease(u/.18)));
            if(u>=0){
              const path=trunk.slice(Math.floor((1-up)*128));
              channel(path,1,4.3,p[2],.82*flash);
              channel(path,1,2.35,p[3],flash);
            }
          }
        });
      }else if(type==="K"){
        const angle=Math.atan2(target.y-caster.y,target.x-caster.x);
        const vx=cos(angle),vy=sin(angle);
        hits.forEach((h,j)=>{
          const u=t-h;if(u<-.2||u>.28)return;
          const offset=(particles[163+j].a/tau-.5)*27;
          emit(68,({i,b,c,d})=>{
            const travel=(u+.18)/.34,origin=65+78*c;
            const dist=(travel-.53)*origin*2-b*28;
            const across=offset+(d-.5)*42;
            const len=9+28*b;
            dot(x+vx*dist-vy*across,y+vy*dist+vx*across,.65+1.27*c,1+i%3,
              rain*sin(PI*clamp(travel))*(1-.68*b),vx*len,vy*len);
          });
        });
      }else if(type==="A"){
        // 裂け目へ吸い込んだ暗い粒を、命中後に逆噴射する。
        hits.forEach((h,j)=>{
          const u=t-h;if(u<-.46||u>.8)return;
          if(back)glow(x,y,95,p[0],rain*ease((u+.46)/.34)*(1-ease(u/.48)));
          emit(165,({i,a,b,c,d})=>{
            const z=particles[165+j*165+i];
            const start=-.46+.34*z.b,impact=(z.c-.42)*.14,life=.29+.42*z.d;
            if(u<start||u>=impact+life)return;
            const turn=(j?1:-1)*(z.e<.22?-1:1);
            // 同じ軌道の少し前の位置から尾を引き、旋回と放射の両方に追従させる。
            function point(at){
              const v=clamp((at-start)/(impact-start))**(.68+1.3*d);
              const q=clamp((at-impact)/life);
              const r=5+10*c+(1-v)*(54+93*b)+(1-(1-q)**(1.5+2*b))*(46+106*d);
              const angle=a+j*1.9+turn*((.32+2.8*c)*v+sin(PI*v)*.48*sin(z.a))
                +sin(z.a)*1.65*q+cos(z.a)*.42*sin(q*tau);
              return [x+cos(angle)*r,y+sin(angle)*r*(.55+.4*z.e)+q*q*28];
            }
            const [l,m]=point(u),[px,py]=point(u-.012-.021*z.e);
            const alpha=rain*ease((u-start)/.065)*(1-ease((u-impact)/life));
            const scale=min(1,23/max(1,Math.hypot(l-px,m-py)));
            dot(l,m,1.1+3*b,i%9?i%2:2,alpha,(l-px)*scale,(m-py)*scale);
            if(i%8===0)dot(l,m,.95,3,alpha,(l-px)*scale*.44,(m-py)*scale*.44);
          });
        });
      }else if(type==="V"){
        hits.forEach((h,j)=>{
          const u=t-h;
          if(u<-.22||u>.39)return;
          const dir=j%2?1:-1,sweep=clamp((u+.22)/.39);
          emit(225,({i,b,c,d})=>{
            const v=sweep-b*.44;
            if(v<0||v>1)return;
            const k=v-.48,dy=(c-.5)*(5+34*b);
            const l=x-k*214+dy;
            const bend=-11;
            const m=y+dir*(k*85+bend*sin(k*5))+dy+(j-1)*8;
            dot(l,m,.45+1.55*d,1+i%3,(1-b)*rain*(1-ease(u/.37)),-9*d,dir*d*(5+bend*.21*cos(k*5)));
          });
        });
      }else if(type==="R"){
        emit(49,({i,a,b,c,d,side})=>{
          const u=t-end+.24-b*.49;
          const base=x+(c-.5)*164,ground=target.y+sin(a)*18;
          const r=5+12*d*d;
          if(u<0){
            const v=1+u/.43;
            if(v<=0)return;
            stone(base+side*(1-v)*53,ground-229*(1-v*v),r,a+v*3,i,rain);
          }else if(u<.62){
            const v=u/.62;
            stone(base+side*out(v)*51,ground-4*v*(1-v)*(12+55*c),r*(1-v*v),a+u*9,i,rain*(1-v*v));
          }
        });
      }else if(type==="D"){
        hits.forEach((h,j)=>{
          const q=t-h;
          if(q<-.17||q>1.11)return;
          for(let k=-2;k<=2;k++){
            const {dx,dy,delay}=eruptions[j][k+2];
            const origin=target.x+dx,base=target.y+dy;
            const v=q-delay;
            if(back&&v>-.17&&v<.46){
              const scale=sin(PI*(v+.17)/.63);
              glow(origin,base,28*scale,p[2],scale);
              for(let z=0;z<9;z++)dot(origin+z*3-13,base+z-4+sin(z*8)*2,2,0,scale);
            }
            emit(19,({i})=>{
              const {a,b,c,d}=particles[(k+2)*19+i+109*j];
              const u=(v+.05-.15*b)/(.4+c*.29);
              if(u<=0||u>=1)return;
              const l=origin+cos(a)*u*58+k*u*11,m=base-4*u*(1-u)*(28+88*d);
              if(i%3===0)stone(l,m,4+7*c,a+u*7,i,rain*(1-u**3));
              else dot(l,m,1.2+c*2.4,i%3,rain*(1-u),cos(a)*3,-(1-2*u)*14);
            });
          }
        });
      }else if(type==="I"){
        emit(32,({i,a,b,c,d})=>{
          const u=t-end+.28-.58*b;
          const l=target.x+(c-.5)*32,m=target.y-10-32*d;
          if(u<0){
            const v=1+u/.43;if(v<0)return;
            const angle=(36+7*sin(a))*PI/180,remaining=275*(1-v*v);
            g.save();
            g.translate(l+remaining*sin(angle),m-remaining*cos(angle));
            g.rotate(angle);
            stack.ice(i,b,d,rain);
            g.restore();
          }else if(u<.37){
            const v=u/.37;
            for(let k=0;k<6;k++){
              const {a,d}=particles[i*6+k];
              dot(l+cos(a)*v*51,m-104*v*(1-v)*d,1+d,k%2+2,rain*(1-v),cos(a)*6,-7*(1-2*v));
            }
          }
        });
      }else if(type==="M"){
        emit(24,({i,a,b,c,d})=>{
          const u=(t-hits[i%2]+.39-.24*b)/.55;
          if(u<=0||u>=1)return;
          const l=x+(1-2*u)*(112+80*c),m=y+(1-2*u)*51+((i>>1)-5.5)*10+(d-.5)*12;
          stack.plate(l,m,10+c*11,6+7*b,a+u*4,a+u*10,rain*sin(PI*u));
        });
      }else if("SN".includes(type)){
        emit(340,({i,a,b,c,d})=>{
          const u=t-end-b*.1,v=clamp(u/(.52+.4*c));
          const r=u<0?(1-f)*(65+77*d)+9:9+out(v)*(56+99*d);
          const angle=a+(type==="S"?f*3-v*2:0);
          const stretch=type==="N"? .44:.9;
          const dx=cos(angle),dy=sin(angle)*stretch;
          const dist=type==="N"&&u>0?12+out(v)*112:r;
          const l=x+dx*dist,m=y+dy*dist+v*v*27;
          const speed=(u<0?-1:1)*7*c;
          dot(l,m,.5+1.28*b,1+i%3,rain*(1-v),dx*speed,dy*speed);
          if(i%13===0)twinkle(l,m,d*7,3,rain*(1-v));
        });
      }else if("GYB".includes(type)){
        emit(225,({i,a,b,c,d,side})=>{
          const u=(t-.66-b*.56)/(.94+d*.52);
          if(u<0||u>=1)return;
          if(type==="Y"){
            const v=out(u),angle=a+.5*sin(u*7+i),r=v*(32+95*d);
            const l=x+cos(angle)*r+sin(u*11+i)*9,m=y+sin(angle)*r*.72-63*sin(u*PI)+55*u*u;
            const alpha=rain*sin(PI*sqrt(u));
            if(i%5===0)twinkle(l,m,3+c*5,3,alpha);
            else dot(l,m,1.2+b,1+i%3,alpha,cos(angle)*4,sin(u*14+i)*4);
            return;
          }
          const ang=a*.29+u*6.3+side*PI;
          const r=type==="B"?74*(1-ease(u*2))+u*84:26+u*106;
          const l=x+cos(ang)*r+sin(u*13+i)*12-u*26;
          const m=y+sin(ang)*r*.56-70*sin(u*PI)+u*u*64;
          const alpha=rain*sin(PI*sqrt(u));
          if(type==="B"){
            if(i%6===0)glow(l,m,10,p[2],alpha);
            twinkle(l,m,2+c*4,2+i%2,alpha);
          }else{
            const rot=ang+u*9;
            dot(l,m,1.5+c,1+i%3,alpha,cos(rot)*7*d,sin(rot)*6);
            dot(l,m,.76,3,alpha,cos(rot)*4*d,sin(rot)*3);
          }
        });
      }else if(type==="L"){
        // 竜頭と尾の粒は同じ軌道を時間差でたどる。
        const lead=(t-.67)/1.06;
        function helix(u,j){
          const angle=9*u+j*tau/3,r=35+56*u;
          return {l:x+cos(angle)*r,m:y+37-166*u+sin(angle)*27,
            depth:sin(angle),heading:angle+PI/2-Math.atan2(56,9*r)};
        }
        // 首元の鱗は等間隔に重ね、外周で速度が上がっても頭から離さない。
        for(let j=0;j<3;j++){
          for(let i=44;i>0;i--){
            const lag=i*.005,u=lead-lag;
            if(u<=0||u>=1.07)continue;
            const {l,m,depth}=helix(u,j);
            if((depth<0)!==back)continue;
            const prev=helix(u-.012,j),weight=1-i/45;
            const opacity=rain*weight*(1-ease((u-.92)/.15));
            dot(l,m,1.8+2.7*weight,i%5===0?3:1+j,opacity,l-prev.l,m-prev.m);
            if(i%3===0)dot(l,m-3,1.3,3,opacity,l-prev.l,m-prev.m);
          }
        }
        for(let i=0;i<440;i++){
          const {a,b,c,d}=particles[i],j=i%3;
          const lag=.018+b*.66,u=lead-lag;
          if(u<0||u>=1.09)continue;
          const {l,m,depth}=helix(u,j);
          if((depth<0)!==back)continue;
          const prev=helix(u-.007-.018*d,j);
          const spread=4+lag*13;
          const alpha=rain*(1-ease((u-.89)/.2))*(1-.6*b);
          dot(l+(c-.5)*spread*2,m+sin(a+u*6)*spread,.73+d*1.75,1+j,alpha,l-prev.l,m-prev.m);
        }
        for(let j=0;j<3;j++){
          if(lead<=0||lead>=1.09)continue;
          const {l,m,heading,depth}=helix(lead,j);
          if((depth<0)!==back)continue;
          const alpha=rain*ease(lead/.13)*(1-ease((lead-.92)/.17));
          glow(l,m,32,p[2],alpha*.55);
          stack.dragon(l,m,heading,1.06+.13*depth,alpha);
        }
      }else if(type==="P"){
        stack.poison(particles,target.x,target.y,t,rain,back,hits);
      }else if(type==="W"){
        stack.water(particles,x,y-4,t,rain,back);
      }else if(type==="H"){
        emit(440,({i,a,b,c,d})=>{
          const u=(t-.67-b*.69)/(.7+.48*d);
          if(u<0||u>=1)return;
          const alpha=rain*sin(PI*sqrt(u)),k=i%7;
          const l=x+cos(k*4+u*4)*49+sin(u*12+k)*18+d*9,m=y+21-u*159+sin(k)*22;
          if(i%8===1)glow(l,m,16,p[0],alpha*.56);
          dot(l,m,1+c*1.6,i%9?i%3:3,alpha,cos(u*12+k)*6,-8);
        });
      }
      if(!back)hits.forEach((h,j)=>{
        const u=(t-h)/.52;
        if(u<0||u>=1)return;
        const strength=h===end?1:.61;
        const flash=1-ease(u*4.8);
        glow(x,y,36*strength,p[3],flash*.68);
        if(type==="P")return;
        for(let i=0;i<78;i++){
          const {a,b,c,d}=particles[i+13*j],r=6+out(u)*(19+103*c)*strength;
          const dx=cos(a),dy=sin(a);
          dot(x+dx*r,y+dy*r*.78+33*u*u,.5+1.22*b,1+i%3,(1-u)**2,dx*d*22*(1-u),dy*d*16*(1-u));
        }
      });
      g.restore();
    }
    return {type,name,charge:.8,hits,duration,draw,eruptions};
  }
  return {create: (type,eruptions) => create(type,specs[type],eruptions)};
})();
if (typeof module !== "undefined") module.exports = SuperAttacks;
