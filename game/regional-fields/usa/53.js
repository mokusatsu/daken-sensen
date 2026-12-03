"use strict";



(() => {

  const washingtonPavilion=(()=>{
    const unit=1.65, pivot=[19,7], sill=76;
    const bounds={radius:67,height:47};
    const colors={
      ink:["#192833","#24333d","#394754"], deep:["#243740","#3d4c53","#526163"],
      slate:["#444f55","#657174","#818882"], ash:["#686b60","#a09c89","#b7b2a0"],
      iv:["#b0aa95","#d7ceb9","#e5dbc5"], steel:["#50646c","#899d9d","#bac5ba"],
      ice:["#658c93","#96b6b8","#becfc7"], sea:["#283d47","#335564","#527883"],
      sky:["#2e5c78","#437e9b","#6996ad"], lil:["#2c4466","#456480","#658399"],
      plum:["#30424a","#425a5c","#637876"], foam:["#9fbbb5","#d9dfcb","#f1ebd4"],
      sun:["#ae9b76","#cfb786","#e5cd9b"], moss:["#465948","#647b58","#88996d"],
      lime:["#60714f","#899763","#adad78"], wood:["#6e6655","#95836a","#af9a7c"],
      tea:["#7d6a54","#a58868","#c6a482"], tan:["#90806a","#bba187","#d2b798"],
      clay:["#70685d","#a49883","#bcb098"], gold:["#735f4b","#9b8161","#c3a681"],
      berry:["#454946","#67675b","#8a826c"], apr:["#485f5c","#698174","#9dac90"],
    };
    const outline=[[106,-91],[106,101],[78,107],[46,109],[13,108],[-16,102],[-42,91],
      [-58,75],[-68,52],[-72,25],[-69,3],[-60,-22],[-47,-54],[-33,-73],[-10,-86],[32,-92]];
    const base=[[73,-77],[73,88],[50,96],[16,98],[-17,92],[-40,81],[-53,66],[-61,48],
      [-64,27],[-62,8],[-53,-18],[-42,-45],[-28,-65],[-6,-74],[30,-82]];
    const parts=[];
    const round=value=>Number(value.toFixed(4));
    const size=value=>round(value/unit);
    const local=(u,v,z)=>[size(pivot[1]-v),size(u-pivot[0]),size(z)];
    function box(u0,u1,v0,v1,z0,z1,color,corner=0) {
      const center=local((u0+u1)/2,(v0+v1)/2,(z0+z1)/2);
      const half=[(v1-v0)/2,(u1-u0)/2,(z1-z0)/2,corner].map(size);
      parts.push(`b ${center.join(" ")} ${half.join(" ")} ${color}`);
    }
    function oval(u,v,z,ru,rv,rz,color) {
      parts.push(`e ${local(u,v,z).join(" ")} ${[rv,ru,rz].map(size).join(" ")} ${color}`);
    }
    function bar(a,b,r,color) {
      parts.push(`l ${local(...a).join(" ")} ${local(...b).join(" ")} ${size(r)} ${color}`);
    }
    const next=(vertices,i)=>vertices[(i+1)%vertices.length];
    function span(vertices,u) {
      const hits=[];
      for(let i=0;i<vertices.length;i++) {
        const [a,b]=vertices[i], [x,y]=next(vertices,i);
        if(u<Math.min(a,x)||u>=Math.max(a,x)||a===x) continue;
        hits.push(b+(y-b)*(u-a)/(x-a));
      }
      return [Math.min(...hits),Math.max(...hits)];
    }
    function layers(vertices,z0,z1,color) {
      for(let u=pivot[0]-unit*(bounds.radius-2);u<=106.5;u+=unit) {
        const [left,right]=span(vertices,u);
        if(Number.isFinite(left) && right-left>=unit) box(u-unit*.57,u+unit*.57,left,right,z0,z1,color);
      }
    }
    function sceneHash(i,j) {
      return ((Math.imul(i+4347,1462692589)^Math.imul(j+5621,165457397))>>>0)/4294967296;
    }

    // The glass ground floor is set back from the broad roof mass.
    layers(base,0,35,"deep");
    layers(base,0,3.1,"slate");
    layers(outline,33,54,"wood");
    layers(outline,52.2,54,"iv");
    const west=outline.slice(1,10);
    for(let i=0;i<west.length-1;i++) {
      const [a,b]=west[i], [x,y]=west[i+1];
      for(let row=0;row<11;row++) {
        const z=34.55+row*1.65;
        const hue=sceneHash(i,row);
        const wood=hue>.77?"tan":hue<.24?"gold":hue<.49?"clay":"tea";
        bar([a,b+.3,z],[x,y+.3,z],.93,wood);
      }
      bar([a,b+.15,34.3],[x,y+.15,34.3],1.08,"deep");
      bar([a,b+.2,52.7],[x,y+.2,52.7],.93,"clay");
    }
    for(let i=0;i<5;i++) {
      const [a,b]=base[i+1], [x,y]=base[i+2];
      for(let row=0;row<12;row++) {
        const z=3.9+row*2.3;
        bar([a,b-.1,z],[x,y-.1,z],.96,sceneHash(i+40,row)>.55?"tea":"wood");
      }
    }
    // The ribbon window follows the wood wall along the bay-facing curve.
    for(let i=0,u=-37.1;u<=54;u+=unit,i++) {
      const [,v]=span(base,u);
      const z=16+6.2*Math.sin((u+48)*Math.PI/112);
      box(u-.91,u+.91,v-2.5,v+2.85,z-3.2,z+3.2,"ink");
      if(i%6!==0) box(u-.9,u+.9,v-1.75,v+3.8,z-2.1,z+2.0,i%11<5?"sky":"sea");
    }

    // The south glass wall and its fascia above the covered entry court.
    box(101,108.1,-90.7,100.6,33,53.8,"ink");
    for(let c=0;c<9;c++) {
      const v=-89+c*21;
      for(let r=0;r<3;r++) {
        const z=35.35+r*5.7;
        const tint=sceneHash(c+8,r)> .71?"lil":sceneHash(c,r)>.42?"sky":"sea";
        box(102,110.1,v+.9,v+19.7,z,z+4.9,tint);
      }
      box(102,110.05,v-.55,v+1.02,34.1,53,"deep");
    }
    for(const z of [34.5,40.5,46.6,52.8]) box(102.5,110.16,-90,100,z-.8,z+.75,"deep");
    bar([106.2,-91.7,33],[106.2,103.1,33],1.0,"ink");
    bar([106.3,-91,53.9],[106.3,101,53.9],.9,"slate");

    const letters={S:[7,4,7,1,7],E:[7,4,6,4,7],A:[2,5,7,5,5],T:[7,2,2,2,2],L:[4,4,4,4,7],
      Q:[7,5,5,7,1],U:[5,5,5,5,7],R:[6,5,6,5,5],I:[7,2,2,2,7],M:[5,7,7,5,5]};
    let signV=60;
    for(const letter of "SEATTLE AQUARIUM") {
      const glyph=letters[letter];
      if(glyph) for(let row=0;row<5;row++) for(let col=0;col<3;col++) {
        if(!(glyph[row]&(4>>col))) continue;
        const v=pivot[1]+Math.round((signV-col*unit-pivot[1])/unit)*unit;
        const z=42.9-row*unit;
        box(106.5,111.05,v-.82,v+.82,z-.8,z+.8,"foam");
      }
      signV-=unit*(letter===" "?3:4.4);
    }

    // The central door opens at the sill. Side glazing stays one step behind its jamb.
    for(const [v0,v1] of [[-78,-18.6],[18.6,88]]) {
      box(71,74.5,v0,v1,1.6,27.5,"ink");
      for(let v=v0+1.4,i=0;v<v1-1;v+=11.55,i++) {
        const end=Math.min(v1-1.2,v+10.1);
        box(69.9,75.02,v,end,2.3,24.9,i%3===0?"plum":"sea");
        if(i%2===0) bar([74.9,v+1.2,21.7],[74.9,Math.min(end-.4,v+4.5),15.5],.78,"steel");
        box(72.2,75.05,v-1.5,v+.2,1.9,26,"steel");
      }
      bar([74.4,v0,2],[74.4,v1,2],1.1,"slate");
      bar([74.6,v0,25.7],[74.6,v1,25.7],.91,"steel");
      bar([74.3,v0,18.3],[74.3,v1,18.3],.79,"deep");
    }
    box(49,77,-15.5,15.5,0,22.5,"void");
    box(48,51,-14.6,14.6,0,21.1,"ink");
    box(51,53,-11.9,-6.1,3.3,14.2,"plum");
    box(51,53,7.8,13.8,5.4,16.6,"sea");
    box(49.5,62,-11,11,20.1,20.8,"sun");
    for(const s of [-1,1]) {
      const edge=s*17.7, leaf=s*10.4;
      bar([73.8,edge,1.5],[73.8,edge,23.5],1.38,"ice");
      bar([61.1,leaf,1.6],[73.6,edge,1.6],.73,"slate");
      bar([61.1,leaf,20.7],[73.6,edge,20.7],.87,"steel");
      bar([61.1,leaf,1.6],[61.1,leaf,20.7],.85,"steel");
      bar([64.0,s*11.8,7.3],[64.0,s*11.8,14.4],.75,"ice");
    }
    bar([74.5,-17.8,23.9],[74.5,17.8,23.9],1.0,"ice");
    box(69,74.1,-15.15,15.15,.1,1.3,"ash");

    // Light ribs and the upward-facing view into the reef tank belong to the underside.
    for(const v of [-78,-65,-53,-41,41,54,67,78,90]) {
      bar([78.1,v,33.3],[105.4,v,33.3],1.01,"ink");
      if(v%3===0) box(94,97,v-1.25,v+1.25,32.15,33,"ice");
    }
    for(let i=0;i<22;i++) {
      const a=i*Math.PI/11,b=(i+1)*Math.PI/11;
      bar([90+10.1*Math.cos(a),1+21.3*Math.sin(a),32.3],[90+10.1*Math.cos(b),1+21.3*Math.sin(b),32.3],1.12,"steel");
    }
    for(let du=-6.6;du<7;du+=1.65) {
      const width=18.8*Math.sqrt(1-(du/9.3)**2);
      box(90+du-.87,90+du+.87,1-width,1+width,32.1,33.7,du>0?"sky":"sea");
    }

    // Alternating stone joints and low planters leave both upper walk connections clear.
    for(let c=0,u=-52;u<100;u+=12.3,c++) {
      const [a,b]=span(outline,u);
      for(let v=a+5+(c%2)*7;v<b-4;v+=16.6) {
        if(sceneHash(c,Math.round(v))>.25) box(u-.79,u+.79,v-4.3,v+4.3,53.9,54.55,"ash");
      }
    }
    for(const [u,v,ru,rv] of [[57,49,32,11],[15,-49,25,9],[-12,46,22,11]]) {
      for(let x=-ru+1;x<ru;x+=unit) {
        const reach=rv*Math.sqrt(1-(x/ru)**2);
        box(u+x-.91,u+x+.91,v-reach,v+reach,54,56.5,"tan");
        if(reach>2) box(u+x-.87,u+x+.87,v-reach+1.7,v+reach-1.7,56.2,57.6,"moss");
      }
      for(let n=-3;n<=3;n++) {
        const uSprig=u+n*ru*.24, vSprig=v+Math.sin(n*2.85+v)*3;
        const h=1.7+sceneHash(n,u)*2.2;
        oval(uSprig,vSprig,57.35+h*.68,2.2+h,2.3,h,n%3===0?"lime":"moss");
        if(n%2===0) oval(uSprig+2.4,vSprig+1.8,58.4,2.6,2.4,1.65,"apr");
      }
    }
    for(const [u,v] of [[60,-31],[-45,30],[-41,-25],[32,76]]) {
      box(u-6,u+6,v-2.1,v+2.1,54.2,57.6,"wood",.4);
      box(u-6.7,u+6.7,v-2.3,v+2.3,57.4,59,"tan",.38);
    }
    for(let i=0;i<outline.length;i++) {
      const [u,v]=outline[i], [x,y]=next(outline,i), length=Math.hypot(u-x,v-y);
      const count=Math.max(1,Math.ceil(length/9.2));
      for(let k=0;k<count;k++) {
        const a=k/count,b=(k+1)/count;
        const s=[u+(x-u)*a,v+(y-v)*a], t=[u+(x-u)*b,v+(y-v)*b];
        const middle=(s[0]+t[0])/2;
        if(middle>=-61&&middle<=-48&&(s[1]+t[1])/2<-22) continue;
        if(s[1]<-48&&((middle>=-41&&middle<=-12)||(middle>=82&&middle<=103))) continue;
        bar([...s,58.55],[...t,58.55],.81,"steel");
        bar([...s,54.45],[...s,58.55],.72,"slate");
        if((i+k)%3!==1) bar([...s,55.85],[...t,55.85],.6,"ice");
      }
    }

    function stamp(renderer,camera,palette) {
      const angle=camera.heading*Math.PI/180;
      const u=pivot[0]-sill, v=pivot[1];
      const dx=-u*Math.sin(angle)-v*Math.cos(angle), dy=(u*Math.cos(angle)-v*Math.sin(angle))*camera.pitch;
      const volume=renderer.sculpt(parts.join(";"),1,1,bounds);
      const canvas=document.createElement("canvas");
      renderer.drawStack(canvas,{...volume,pixelColors:palette(renderer,colors)},camera.heading);
      return (ctx,x,y,scale)=>{
        const dot=unit*scale;
        ctx.drawImage(canvas,Math.round(x+dx*scale-volume.frameHalf*dot),Math.round(y+dy*scale-volume.floor*dot),
          Math.round(canvas.width*dot),Math.round(canvas.height*dot));
      };
    }
    return {parts,unit,stamp};
  })();

  const washingtonTerrain=(()=>{
    const heading=309, yaw=heading*Math.PI/180, sine=Math.sin(yaw), cosine=Math.cos(yaw);
    const cell=3.5, court=12, tide=-28;
    const clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
    const mix=(a,b,t)=>a+(b-a)*t;
    const ease=t=>{t=clamp(t,0,1);return t*t*(3-2*t);};
    const mod=(a,b)=>((a%b)+b)%b;
    function hash(x,y) {
      let n=Math.imul(x,374761393)+Math.imul(y,668265263);
      n=Math.imul(n^n>>>13,1274126177);
      return ((n^n>>>16)>>>0)/4294967296;
    }
    function noise(x,y) {
      const a=Math.floor(x), b=Math.floor(y), s=ease(x-a), t=ease(y-b);
      return mix(mix(hash(a,b),hash(a+1,b),s),mix(hash(a,b+1),hash(a+1,b+1),s),t);
    }
    const project=([u,v,z=0])=>[-(u-500)*sine-v*cosine,((u-500)*cosine-v*sine)*.44-z];

    const paving=[[-350,-113],[-114,-107],[51,-100],[81,-144],[110,-229],[296,-229],
      [710,-229],[942,-221],[1145,-223],[1550,-211],[1570,283],[1190,302],[1018,265],
      [804,271],[584,255],[390,252],[200,247],[105,224],[49,143],[-104,173],[-360,223]];
    const shore=paving.slice(10).reverse();
    const road=[[-550,-280,4],[-260,-224,2],[-125,-170,1],[-50,-129,1],[29,-127,1],
      [77,-132,2],[111,-231,2],[160,-279,2],[325,-331,3],[620,-331,3],[1054,-334,4],[1570,-338,7]];
    const marketRoad=[[-350,-452,47],[-73,-462,48],[138,-468,49],[265,-477,49],[420,-500,51],
      [587,-512,53],[772,-526,54],[1023,-553,58],[1340,-559,61],[1717,-581,68]];
    const p58Habitat=[[886.44,268.67],[875,269.25],[863.56,269.87],[852.11,270.5],[840.67,271.12],
      [829.23,271.75],[817.79,272.37],[806.34,273],[794.9,272.7],[783.46,272.17],[772.02,271.65],
      [760.57,271.12],[749.13,270.59],[737.68,270.12],[731.92,283.74],[726.15,297.36],
      [732.75,316.9],[739.24,337.97],[745.69,357.39],[752.14,362.76],[761.13,358.32],
      [770.11,338.57],[781.88,338.8],[793.66,339.03],[805.44,339.12],[817.21,338.17],
      [828.99,337.22],[840.77,336.26],[852.54,335.31],[864.32,334.36],[871.69,312.45],[879.07,290.54]];
    const waterNames=["bayDeep","bayWater","bayNear","habitatWater"];
    const water=new Set(waterNames);
    const colors={
      bayDeep:"#4d747c",bayWater:"#527d83",bayNear:"#5c8586",habitatWater:"#668982",
      seawall:"#91968d",seawallCap:"#bab6a6",lowerWalkEdge:"#b5b5a3", lightInset:"#aebfb9",
      plaza:"#c7c1b3",plazaShade:"#c8c2b5",plazaLight:"#cbc5b7",plazaJoint:"#b5afa1",
      walk:"#bfb9aa",walkJoint:"#aaa699",brickInset:"#a78676",brickSoft:"#b79f90",
      oculus:"#8c9991",oculusPale:"#a2aaa0",doorSlab:"#c0bbb1",
      bike:"#565e5b",bikeEdge:"#c3c3af",bikeYellow:"#b4a16b",bikeGreen:"#729078",
      road:"#696f6c",roadEdge:"#a5a898",paint:"#d1d0b9",median:"#a7a899",
      step:"#b5ad9a",stepShadow:"#969386",streetStone:"#9b9a90",retaining:"#929387",compacted:"#a3a296",
      retainingDark:"#7c8076",bedSoil:"#7d8070",bedGreen:"#819277",stoneStair:"#b1ad9c",lot:"#8a8e84",
      servicePaving:"#848681",roofCourt:"#9b978b",
    };
    const walkableMaterials=["ground","seawall","seawallCap","lowerWalkEdge","lightInset","plaza","plazaShade","plazaLight","plazaJoint",
      "walk","walkJoint","brickInset","brickSoft","oculus","oculusPale","doorSlab","bike","bikeEdge","bikeYellow","bikeGreen","road",
      "roadEdge","paint","median","step","stepShadow","streetStone","retaining","compacted","stoneStair","lot","servicePaving","roofCourt"];
    const walkable=new Set(walkableMaterials);

    function rangeAt(points,u) {
      u=clamp(u,points[0][0],points.at(-1)[0]);
      let i=1;
      while(i<points.length-1&&u>points[i][0])i++;
      const a=points[i-1],b=points[i],t=(u-a[0])/(b[0]-a[0]);
      return [mix(a[1],b[1],t),mix(a[2]??0,b[2]??0,t)];
    }
    function shoreAt(u) {
      const [base]=rangeAt(shore,u);
      if(u<775||u>929)return base;
      const [lip]=rangeAt([[775,268.2],[779.2,267.6],[801,270],[867,270.5],[924.5,267.6],[929,267.7]],u);
      return Math.min(base,lip);
    }
    const rect=(a,b,c,d)=>[[a,c],[b,c],[b,d],[a,d]];
    const ellipse=(u,v,a,b)=>Array.from({length:27},(_,i)=>[u+a*Math.cos(i*2*Math.PI/27),v+b*Math.sin(i*2*Math.PI/27)]);
    function outline(points,edge=3.5) {
      const u0=Math.min(...points.map(p=>p[0])),u1=Math.max(...points.map(p=>p[0]));
      const v0=Math.min(...points.map(p=>p[1])),v1=Math.max(...points.map(p=>p[1]));
      const segments=points.map(([u,v],i)=>{
        const [a,b]=points[(i+1)%points.length];
        return {u,v,a,b,du:a-u,dv:b-v,l:(u-a)**2+(v-b)**2};
      });
      return (u,v)=>{
        if(u<=u0||u>=u1||v<=v0||v>=v1)return 0;
        let inside=false, d=Infinity;
        for(const s of segments) {
          if((s.v>v)!==(s.b>v) && u<s.u+(v-s.v)*s.du/s.dv)inside=!inside;
          const x=u-s.u,y=v-s.v, t=clamp((x*s.du+y*s.dv)/s.l,0,1);
          d=Math.min(d,(x-t*s.du)**2+(y-t*s.dv)**2);
        }
        return inside?ease(Math.sqrt(d)/edge):0;
      };
    }
    function curve(points,step=18) {
      const result=[points[0]];
      for(let i=0;i<points.length-1;i++) {
        const [a,b,c,d]=[points[Math.max(0,i-1)],points[i],points[i+1],points[Math.min(i+2,points.length-1)]];
        const count=Math.ceil(Math.hypot(c[0]-b[0],c[1]-b[1])/step);
        for(let j=1;j<=count;j++) {
          const t=j/count;
          const p=k=>b[k]+.5*t*(c[k]-a[k]+t*(2*a[k]-5*b[k]+4*c[k]-d[k]+t*(-a[k]+3*b[k]-3*c[k]+d[k])));
          result.push([p(0),p(1),mix(b[2],c[2],t)]);
        }
      }
      return result;
    }
    function around(points,range) {
      const bins=new Map(), bucket=88;
      let distance=0;
      for(let i=1;i<points.length;i++) {
        const [u,v,z]=points[i-1], [a,b,h]=points[i], du=a-u,dv=b-v, length=Math.hypot(du,dv);
        const line={u,v,z,du,dv,dz:h-z,l:length,chain:distance};
        distance+=length;
        for(let r=Math.floor((Math.min(u,a)-range)/bucket);r<=Math.floor((Math.max(u,a)+range)/bucket);r++) {
          for(let c=Math.floor((Math.min(v,b)-range)/bucket);c<=Math.floor((Math.max(v,b)+range)/bucket);c++) {
            const key=r*128+c;
            if(!bins.has(key))bins.set(key,[]);
            bins.get(key).push(line);
          }
        }
      }
      return (u,v)=>{
        let best=range*range,result=null;
        const lines=bins.get(Math.floor(u/bucket)*128+Math.floor(v/bucket));
        if(!lines)return result;
        for(const s of lines) {
          const x=u-s.u,y=v-s.v,t=clamp((x*s.du+y*s.dv)/(s.l*s.l),0,1);
          const d=(x-t*s.du)**2+(y-t*s.dv)**2;
          if(d>=best)continue;
          best=d;
          result={d:Math.sqrt(d),side:(s.du*y-s.dv*x)/s.l,z:s.z+t*s.dz,chain:s.chain+t*s.l};
        }
        return result;
      };
    }

    const features=[], zones=[], corridors=[];
    function patch(material,points,z=null,edge=5) {
      if(material)features.push({shape:"area",points,edge,material,level:z});
      zones.push({material,z,weight:outline(points,edge)});
    }
    function strip(material,anchors,width,shoulder=8,edgeMaterial=null,stepped=false) {
      const points=curve(anchors,stepped?6:15);
      features.push({shape:"line",points,width,edge:1.5,material});
      corridors.push({near:around(points,width+shoulder+4),width,shoulder,material,edgeMaterial,stepped});
    }
    patch("plaza",paving,0,6);
    patch("walk",[[-396,-111],[-270,-104],[-101,-103],[43,-104],[89,-141],[103,-162],
      [105,-126],[56,-80],[-69,-61],[-248,-65],[-397,-67]],0,5);
    patch("doorSlab",[[33,-95],[93,-111],[118,-100],[132,-75],[141,67],[118,110],[57,123],[11,107],[5,-75]],0,4);
    patch("plazaLight",[[88,-147],[150,-209],[329,-211],[511,-204],[746,-205],[924,-207],[1102,-205],
      [1377,-207],[1512,-199],[1511,224],[1280,223],[1070,224],[921,217],[703,222],[502,218],[321,217],
      [209,208],[123,186],[88,125]],0,7);

    // The landings immediately outside both legs of the pedestrian bridge stand off the roadway.
    const foundations=[
      {points:rect(-34,-9,-91,-70),z:0,material:"walk"},
      {points:rect(26,48,-189,-166),z:3.5,material:"walk"},
      {points:rect(18,58,-239,-192),z:7,material:"retaining"},
      {points:rect(139,180,-219,-185),z:0,material:"walk"},
    ].map(f=>({...f,weight:outline(f.points,4)}));
    for(const {material,points,z} of foundations)features.push({shape:"area",points,edge:4,material,level:z});
    patch("walk",[[100,-228],[137,-232],[150,-204],[135,-190],[109,-184],[97,-202]],0,5);
    patch("walk",[[-202,117],[-108,119],[-92,154],[-112,168],[-203,171]],0,4);

    patch("roofCourt",[[-360,-729],[1540,-768],[1547,-578],[1000,-554],[620,-500],[393,-450],
      [178,-449],[56,-405],[-356,-410]],null,17);
    patch("servicePaving",[[148,-342],[242,-374],[403,-365],[701,-366],[934,-372],[983,-370],
      [1188,-373],[1553,-374],[1555,-527],[962,-529],[502,-481],[301,-445],[181,-402]],null,9);
    patch("bedGreen",[[344,-443],[352,-463],[366,-469],[364,-448],[356,-439]],null,5);
    patch("bedGreen",[[933,-466],[955,-491],[971,-485],[961,-460],[947,-453]],null,5);
    strip("walk",[[155,-325,3],[228,-355,3.5],[324,-370,5.5],[405,-371,5.7],[596,-370,6],
      [743,-370,6],[910,-374,6],[982,-376,7],[1087,-375,6.5],[1300,-374,7],[1535,-378,8]],9.8,6,"walkJoint");
    strip("servicePaving",[[444,-442,15],[511,-460,20],[588,-472,29],[672,-477,32]],6.5,9,"retainingDark");
    const pike=[[380,-369,3.5],[366,-385,8.5],[350,-403,15],[370,-419,21],[391,-437,28],
      [380,-454,34],[362,-467,40],[376,-480,45],[390,-495,49.5]];
    strip("stoneStair",pike,8.3,16,"stepShadow",true);
    strip("streetStone",[[-55,-240,12],[38,-224,12],[93,-239,14],[135,-272,12],[181,-321,9],
      [211,-364,7],[267,-375,7],[335,-376,7],[380,-372,5.5]],8,11,"compacted");
    strip("walk",[[393,-495,49],[430,-506,50],[482,-506,51],[531,-518,54]],9.5,16,"retaining");
    strip("walk",[[944,-369,8],[943,-406,13],[961,-440,24],[977,-487,36],[949,-533,51],[970,-560,57]],8.5,16,"retaining",true);
    patch("lot",[[131,-263],[166,-281],[203,-337],[256,-351],[293,-341],[268,-300],[222,-278],[199,-255]],8,16);
    patch("lot",[[831,-461],[880,-464],[918,-453],[912,-435],[882,-433],[843,-441]],23,7);

    // Buildings from the 2025 aerial sequence, stepped from Alaskan Way up toward Western Avenue.
    const blocks=[
      {kind:"shops",label:"湾岸の低い煉瓦店舗",u:207,v:-379,wide:68,depth:42,z:10.5,h:24},
      {kind:"garage",label:"坂際のコンクリート駐車棟",u:289,v:-406,wide:89,depth:49,z:16,h:28},
      {kind:"service",label:"パイク通り角の低い店舗",u:425,v:-404,wide:57,depth:57,z:8,h:25},
      {kind:"warehouse",label:"シュワバッハー倉庫の煉瓦壁",u:510,v:-409,wide:103,depth:68,z:11,h:52},
      {kind:"shops",label:"倉庫隣のひさしのある店舗",u:580,v:-403,wide:34,depth:57,z:9.5,h:27},
      {kind:"glass",label:"ウエスタン通り側のガラスを張った棟",u:649,v:-413,wide:96,depth:66,z:13,h:36},
      {kind:"loft",label:"片側に連窓が並ぶ坂下の商業棟",u:743,v:-414,wide:82,depth:65,z:12.5,h:43},
      {kind:"rearBrick",label:"坂上の細い煉瓦棟",u:758,v:-470,wide:68,depth:47,z:38.5,h:47},
      {kind:"stone",label:"角地の淡い石張りの棟",u:833,v:-418,wide:92,depth:67,z:14,h:47},
      {kind:"service",label:"ユニオン通り角の荷捌き棟",u:910,v:-421,wide:55,depth:67,z:14.5,h:34},
      {kind:"annex",label:"屋上に機械室のある淡灰色の棟",u:1050,v:-489,wide:104,depth:66,z:29.5,h:45},
      {kind:"loft",label:"ユニオン南側の煉瓦の基壇",u:1057,v:-418,wide:116,depth:74,z:13,h:46},
      {kind:"shops",label:"沿岸通り南側の店舗",u:1169,v:-423,wide:101,depth:76,z:16,h:37},
      {kind:"loft",label:"倉庫裏の連窓棟",u:484,v:-465,wide:84,depth:32,z:27,h:35},
      {kind:"hotel",label:"西通りの淡色の集合住宅",u:578,v:-464,wide:94,depth:37,z:32,h:65},
      {kind:"hotel",label:"西通りの茶色の集合住宅",u:675,v:-470,wide:91,depth:37,z:35,h:60,trim:"tea"},
      {kind:"loft",label:"坂上の連棟店舗",u:856,v:-481,wide:109,depth:51,z:34,h:55},
      {kind:"hotel",label:"西通り東側の角のホテル",u:695,v:-583,wide:113,depth:55,z:52.5,h:70,trim:"tan"},
      {kind:"hotel",label:"西通り東側の上階にテラスのある住宅",u:823,v:-595,wide:126,depth:51,z:55,h:81,trim:"clay"},
      {kind:"loft",label:"上の街区の店舗と仕事場",u:951,v:-616,wide:112,depth:67,z:57,h:66},
    ];
    for(const {u,v,wide,depth,z} of blocks) {
      const w=wide*.5,d=depth*.5;
      patch(null,rect(u-w-8,u+w+8,v-d-11,v+d+8),z,11);
      patch("streetStone",rect(u-w-3,u+w+3,v-d-3,v+d+3),z,4);
    }

    const arterial=around(curve(road,13),76), upperStreet=around(curve(marketRoad,17),49);
    const cycle=[[-501,-233,3.5],[-265,-183,2],[-127,-132,1],[-57,-95,1],[21,-92,1],
      [70,-102,1],[107,-186,1],[147,-229,1],[236,-268,2],[325,-286,2],
      [613,-288,2],[828,-291,3],[1066,-290,3],[1538,-292,4],[1739,-296,5]];
    const cycleway=around(curve(cycle,13),28);
    const crosswalks=[{u:375,v:-334,sw:12},{u:982,v:-334,sw:11.8}];
    const deckOpenings=[[-176,-121],[126,188],[415,533],[697,729],[892,1099]];
    const harborOpening=u=>deckOpenings.some(([a,b])=>u>a&&u<b);
    const habitat=outline(p58Habitat,5);

    function bedElevation(u,v) {
      const off=v-shoreAt(u);
      if(off<0)return 0;
      const distanceToShelf=16+5.8*Math.sin(u/131)+3*Math.sin((v-u*.19)/64);
      const near=s=>s*s*(3-2*s);
      const shelf=clamp(off/(distanceToShelf+13),0,1);
      const downslope=clamp((off-32)/425,0,1);
      const coarse=noise(u/82+3,v/72), grain=noise(u/19,v/26+7);
      const bowl=tide-3.8-8.1*near(shelf)-28*near(downslope)-25*ease((off-490)/1270);
      const shallow=1-ease((off-22)/50);
      return mix(bowl+(coarse-.5)*7+(grain-.5)*2.2,tide-6.6+(grain-.5)*3,
        Math.max(habitat(u,v)*.94,shallow*ease((u-715)/33)*(1-ease((u-884)/43))*.50));
    }

    function sample(u,v) {
      const far=v-shoreAt(u);
      if(far>0) {
        const depth=tide-bedElevation(u,v);
        const shallow=habitat(u,v)>.13;
        const material=shallow?"habitatWater": depth>30?"bayDeep":depth>12.8?"bayWater":"bayNear";
        return {z:tide,material};
      }
      const broad=noise(u/112+14,v/98), detail=noise(u/29,v/32+17);
      const [center,roadZ]=rangeAt(road,u);
      const inland=center-v;
      const lowShoulder=41+9*Math.sin(u/218)+5*Math.sin(u/73);
      const inlandGrade=roadZ+17*ease((inland-lowShoulder)/91)+33*ease((inland-lowShoulder-85)/117)+
        17*ease((inland-lowShoulder-207)/198)+7*ease((inland-lowShoulder-386)/251);
      let z=inland>21?inlandGrade+(broad-.5)*5*ease((inland-39)/60):0;
      let material=inland>45?(broad>.61&&inland>95?"bedGreen":detail>.56?"retaining":"streetStone"):"walk";

      for(const zone of zones) {
        const w=zone.weight(u,v);
        if(w<=0)continue;
        if(zone.material&&w>.2)material=zone.material;
        if(zone.z!==null)z=mix(z,zone.z,w);
      }
      for(const lane of corridors) {
        const h=lane.near(u,v);
        if(!h)continue;
        const level=lane.stepped?Math.round(h.z/cell)*cell:h.z;
        z=mix(level,z,ease((h.d-lane.width-1)/lane.shoulder));
        if(h.d<lane.width)material=lane.stepped&&mod(h.chain,9)<2.8?"stepShadow":lane.material;
        else if(h.d<lane.width+2.9&&lane.edgeMaterial)material=lane.edgeMaterial;
      }
      const upper=upperStreet(u,v);
      if(upper) {
        z=mix(upper.z,z,ease((upper.d-17)/28));
        if(upper.d<16)material="road";
        else if(upper.d<25)material=upper.d<18?"walkJoint":"walk";
        if(upper.d<1.35&&mod(upper.chain,66)<22)material="paint";
      }

      const main=arterial(u,v);
      if(main) {
        const nip=ease((u+103)/52)*(1-ease((u-74)/57)), wide=30-4*nip;
        z=mix(main.z,z,ease((main.d-wide-3)/17));
        if(main.d<wide)material="road";
        else if(main.d<wide+4.5)material="roadEdge";
        if(main.d<wide) {
          const meeting=crosswalks.find(c=>Math.abs(u-c.u-.14*(v-c.v))<=c.sw);
          if(meeting&&mod(v-meeting.v,8.6)<4.25)material="paint";
          else if(main.d<2.5&&u>345&&u<1420&&mod(u+127,206)>35&&!meeting)material="median";
          else if(Math.abs(main.side)<1.75||u>1030&&Math.abs(main.d-15)<1.75&&mod(main.chain,62)<27)material="paint";
        }
      }
      const bike=cycleway(u,v);
      const roadOutside=main?main.d>26 || u>106:true;
      if(bike&&roadOutside&&bike.side>-9.6&&bike.side<9.6) {
        z=mix(bike.z,z,ease((bike.d-8.1)/7));
        if(bike.d<8.5) {
          material="bike";
          if(Math.abs(bike.side)<1.5&&mod(bike.chain,45)<21)material="bikeYellow";
          if(bike.d>6.6)material="bikeEdge";
          if((Math.abs(u-375)<15||Math.abs(u-980)<15)&&mod(bike.chain,18)<11)material="bikeGreen";
        }
      }
      for(const footing of foundations) {
        const t=footing.weight(u,v);
        if(t<=0)continue;
        z=mix(z,footing.z,t);
        if(t>.42)material=footing.material;
      }
      // Keep the decks' landings on concrete wherever the model of an entrance bridge takes over.
      if(far>=-3.8) {z=0;material=harborOpening(u)?"walk":"seawallCap";}
      else if(far> -14 && z<7&&!harborOpening(u)) {z=0;material="lowerWalkEdge";}
      if(far> -25 && far<=-15 && z<7 && u>215 && u<1160 && !harborOpening(u) && mod(u+6,13)<9.8) {
        z=0;material="lightInset";
      }
      if(u>=53&&u<=951&&Math.abs(v)<=195) {
        z=0;
        if(!walkable.has(material)||inland<41&&/^(road|bike|median|paint)/.test(material))material="plaza";
      }
      if(u>=68&&u<=137&&Math.abs(v)<=78) {z=0;material="doorSlab";}
      if(material==="plaza"||material==="plazaShade"||material==="plazaLight"||material==="doorSlab") {
        const r=Math.hypot((u-112)/21,(v-4)/38);
        if(Math.abs(r-1)<.083||Math.abs(r-.67)<.09)material=r>.85?"oculus":"oculusPale";
        else if(u>169) {
          const course=Math.floor((v-10)/43), seam=mod(u+course*34+(v*.08),112);
          const offset=mod(v-10,43), sweep=mod(u-v*.115,124);
          if(offset<1.3||seam<2&&detail>.39)material="plazaJoint";
          else if(mod(v+160,78)<3.2 && sweep<18 && broad>.34) {
            material=detail>.56?"brickInset":"brickSoft";
          } else if(detail>.67&&broad>.60&&seam<47&&offset>3&&offset<36)material="plazaShade";
        }
      }
      return {z,material};
    }

    const projected=features.map(f=>({...f,points:f.points.map(([u,v])=>[
      -(u-500)*sine-v*cosine,(u-500)*cosine-v*sine,
    ])}));
    const level=z=>clamp(Math.round(z/cell),1-court,58-court);
    const terrain={base:"land",color:"#4d747c",colors,walkableMaterials,features:projected,shoreAt,bedElevation,sample,
      elevation(u,v) {return level(sample(500+Math.round((u-500)/cell)*cell,Math.round(v/cell)*cell).z)*cell;},
      build(renderer,camera) {
        const half=374,width=half*2+1,area=width*width;
        const grid={...createFieldTerrainGrid(),half,width,area};
        const shades=[.70,.79,.87,.94,1,1.045,1.10,1.15];
        const names=[], ramps={}, waterColors=[];
        for(const [name,hex] of Object.entries(colors)) {
          const n=Number.parseInt(hex.slice(1),16),rgb=[n>>>16,n>>8&255,n&255];
          const palette=shades.map(t=>rgb.reduce((v,c)=>(v<<8)|Math.min(255,Math.round(c*t)),0));
          const i=ramps[name]=grid.ramp(...palette);
          for(let j=0;j<shades.length;j++)names[i+j]=name;
          if(water.has(name))waterColors.push(...palette);
        }
        const heights=new Uint8Array(area), top=new Uint16Array(area), walls=new Uint16Array(area), edge=new Uint8Array(area);
        let highest=court;
        for(let r=0;r<width;r++)for(let c=0;c<width;c++) {
          const u=500+(r-half)*cell,v=(half-c)*cell,i=r*width+c;
          const {z,material}=sample(u,v); const h=heights[i]=court+level(z), start=ramps[material];
          const med=noise(u/28+9,v/31), grain=hash(r,c);
          const light=water.has(material)?3.7+med*.61+grain*.28:walkable.has(material)?3.72+med*.65:3+med*1.7+grain*.60;
          top[i]=start+clamp(Math.round(light),1,7);walls[i]=start;
          edge[i]=z>=0&&shoreAt(u)-v<9 ? 1 : 0;
          highest=Math.max(highest,h);
        }
        const surface={...renderer,drawStack(canvas,volume,angle,options) {
          return renderer.drawStack(canvas,volume,angle,{...options,surface:true});
        }};
        const ground=bakeFieldTerrain(surface,camera,grid,court,heights,top,highest,(r,c,i,h)=>{
          if(edge[i]) {
            const z=(h-court)*cell;
            if(z>=-4)return ramps.seawallCap+3;
            if(z< -18)return ramps.seawall+((r>>4)%3===0?1:2);
            return ramps.seawall+(r%15<1?2:3+(hash(r>>3,c>>1)>.68?1:0));
          }
          return walls[i]+(hash(r>>1,c>>1)>.64?3:2);
        });
        const rowColumn=(u,v)=>[Math.round((u-500)/cell)+half,half-Math.round(v/cell)];
        const materialAt=(u,v)=>{const [r,c]=rowColumn(u,v);return names[top[r*width+c]];};
        return {...ground,waterColors,waterMaterials:waterNames,waterLevel:tide,shoreAt,bedElevation,materialAt,
          isWater(u,v) {return water.has(materialAt(u,v));}};
      },
    };

    const assets=[], props=[];

    const box=(x,y,z,a,b,h,mat,round=0)=>`b ${x} ${y} ${z} ${a} ${b} ${h} ${round} ${mat}`;
    const oval=(x,y,z,a,b,h,mat)=>`e ${x} ${y} ${z} ${a} ${b} ${h} ${mat}`;
    const rod=(x,y,z,a,b,h,r,mat)=>`l ${x} ${y} ${z} ${a} ${b} ${h} ${r} ${mat}`;
    const architecture={
      clay:["#75635e","#92756b","#b09383"], tea:["#826356","#a48777","#b59c89"],
      ash:["#8c9186","#a8ab9e","#c0bcae"], iv:["#b0aca0","#c4beb0","#d4cdbf"],
      tan:["#948879","#afa18d","#c6b9a6"], slate:["#626e6a","#7d8880","#98a399"],
      steel:["#586a65","#738984","#92a5a0"], deep:["#475655","#647776","#7d918b"],
      ice:["#64807d","#829993","#9fb0a6"], wood:["#66685d","#838677","#9c9b86"],
      moss:["#646e61","#838673","#a39b7c"], ink:["#7a7c73","#8c8c81","#a7a295"],
    };

    function townBlock(block) {
      const {kind,wide,depth,h}=block, s=h>59?2.15:1.85,w=wide/2,d=depth/2;
      const model=[];
      let base=block.z-1.2;
      for(let u=-w;u<w+cell;u+=cell)for(let v=-d;v<d+cell;v+=cell) {
        base=Math.min(base,terrain.elevation(block.u+Math.min(u,w),block.v+Math.min(v,d))-1.1);
      }
      const under=block.z-base;
      function b(x,y,z,a,b,h,mat,round=0) {
        model.push(box(x/s,y/s,(z+under)/s,a/s,b/s,h/s,mat,round/s));
      }
      const front=-d;
      const wall=block.trim??({glass:"steel",garage:"tan",stone:"tan",annex:"iv",warehouse:"clay",service:"ash",hotel:"iv",loft:"tea"}[kind]??"tea");
      const stepped=kind==="hotel", setback=stepped?(h>72?17:12):0;
      const eaves=h-setback;
      b(0,0,-under*.5,d,w,under*.5+1.35,kind==="shops"||kind==="warehouse"?"slate":"tan",.39);
      b(0,0,eaves*.5-1,d,w,eaves*.5+1,wall,.5);
      b(0,0,eaves-1,d+.8,w+.9,1.9,kind==="warehouse"?"ink":"ash",.3);
      if(kind==="garage") {
        for(const z of [5.4,12.8,20.1]) {
          b(front-.3,0,z,.6,w-3,2.45,"deep");
          b(front-1,0,z-2.2,1.45,w+.55,1.15,"ash");
          for(const y of [-w*.68,-w*.25,w*.18,w*.61])b(front-.7,y,z,1.25,1.05,3.1,"tan");
        }
        b(2,-w*.22,h+.4,d*.52,w*.56,1.3,"slate");
        b(5,w*.64,h+3.2,6.2,6.8,3.2,"ash",.6);
      } else if(kind==="glass") {
        for(const [z,gap] of [[9.1,3.7],[18.4,3.9],[27.6,3.4]]) {
          b(front-.8,0,z,1.1,w-4.0,gap,"deep");
          b(front-1.0,-w*.33,z+.38,1.35,w*.19,gap*.68,"ice");
          b(front-1.0,w*.24,z+.27,1.3,w*.25,gap*.71,"ice");
          for(const y of [-w*.73,-w*.38,w*.02,w*.39,w*.78])b(front-1.5,y,z,1,0.83,gap+1.3,"iv");
          b(front-1.32,0,z+gap+1.5,1.08,w-2.4,.67,"ash");
        }
        b(-3,w*.24,h+2.7,d*.51,w*.39,2.8,"ash");
      } else if(kind==="warehouse") {
        const windows=[-w*.75,-w*.22,w*.35,w*.66];
        for(const z of [11,20,29,38,46]) {
          for(const [i,y] of windows.entries()) {
            const w0=i>1?3.6:4.8;
            b(front-.9,y,z,1.15,w0,2.75,"deep",.55);
            b(front-1.2,y,z-.1,1.45,w0*.74,1.85,"steel",.33);
            b(front-1.15,y,z-3,1.65,w0+.64,.5,"tan");
          }
        }
        b(front-1.15,-w*.74,3.6,1.45,4.4,3.6,"deep",.9);
        b(front-1.8,0,8.05,2.2,w,.68,"tan");
        b(2,w*.24,h+2,d*.42,w*.31,2.2,"ash");
        b(d*.58,-w*.62,h+.85,3.2,5.2,2.23,"slate");
      } else if(kind==="hotel") {
        const shift=d*.13, capD=d*.71, capW=w*.71;
        b(shift,w*.06,eaves+setback*.5,capD,capW,setback*.5,wall,.6);
        b(shift,w*.06,h+.75,capD+.7,capW+.75,1.2,"ink",.55);
        for(let z=9;z<h-4;z+=7.4) {
          const upper=z>=eaves;
          const face=upper?shift-capD:front;
          const width=upper?capW:w;
          const span=upper?w*.06:0;
          for(const t of [-.78,-.50,-.21,.13,.47,.77]) {
            b(face-.85,span+t*width,z,1.1,2.75,2.45,"deep",.27);
            b(face-1.15,span+t*width-1.1,z+.08,1.18,1.05,1.74,"ice",.21);
          }
          if(z>16&&z<eaves-4&&(wall==="iv"||Math.round(z/7.4)%2))b(face-1,0,z-3,1.26,w-.8,.57,"ash");
        }
        b(front-2,0,7,2.25,w*.8,.83,"tan");
        b(front-2.4,-w*.32,3,1.45,w*.29,3.0,"steel");
        b(front-2.4,w*.42,3,1.45,w*.20,3.0,"deep");
        b(shift+d*.19,w*.34,h+3.8,4.9,7.6,3.7,"ash",.6);
        b(shift-d*.26,-w*.27,h+2,2.7,6.1,1.5,"slate",.35);
      } else if(kind==="loft"||kind==="service") {
        const long=kind==="loft", bays=long?[-.73,-.27,.23,.71]:[-.60,.08,.70];
        for(let z=long?13:11;z<h-3;z+=long?9.4:8.2) {
          for(const t of bays)b(front-.78,w*t,z,1.38,w*(long?.171:.208),2.64,"deep",.3);
          if(long)b(front-1.36,0,z-3.55,1.43,w-.25,.69,"tan",.24);
          if(long)for(const t of [-.73,.23,.71])b(front-1.38,w*t-1.5,z+.17,1.52,1.28,2.1,"ash");
        }
        b(front-.88,-w*.48,3.08,1.4,w*.38,3.2,long?"deep":"slate",.3);
        b(front-1,w*.46,3.12,1.48,w*.33,3.18,"steel",.31);
        b(front-3.25,w*.39,7.03,3.3,w*.46,.85,long?"moss":"slate",.38);
        b(front-3.28,w*.39,6.12,3.26,w*.45,.42,"wood",.2);
        b(d*.3,w*.25,h+2,4.7,w*.24,1.7,"ash",.28);
        if(long)b(-d*.31,-w*.54,h+2.5,6.3,4.2,2.64,"ink",.38);
      } else {
        const bays=kind==="shops"?[-.73,-.27,.21,.66]:kind==="rearBrick"?[-.59,-.08,.45]:[-.76,-.44,-.01,.34,.72];
        const floors=kind==="shops"?[7.7,16]:kind==="rearBrick"?[9,17.5,27,36,43]:[8,18.8,30,38.7];
        for(const [floor,z] of floors.entries())for(const [i,ratio] of bays.entries()) {
          if(kind==="annex"&&i===0&&floor%2===0)continue;
          const width=kind==="shops"?4.3:kind==="stone"?3.0:3.5;
          b(front-.45,w*ratio,z,1.02,width,kind==="shops"?2.5:3.1,"deep",.4);
          b(front-.9,w*ratio,z+.2,1.1,width*.62,1.96,"steel",.27);
          if(kind==="stone")b(front-1,w*ratio,z-3.6,1.65,width+.8,.62,"iv");
        }
        if(kind==="shops") {
          b(front-.95,-w*.53,3.13,1.55,w*.34,3.3,"steel",.44);
          b(front-.96,w*.43,3.16,1.55,w*.36,3.34,"deep",.44);
          b(front-3.55,-w*.54,6.94,3.8,w*.35,.82,"clay",.36);
          b(front-3.47,w*.42,7.10,3.7,w*.42,.93,"moss",.36);
          b(d*.41,w*.43,h+2.9,4.8,w*.23,3.2,"slate");
        } else {
          b(5,kind==="stone"?w*.44:-w*.29,h+2.05,d*.42,w*.34,2.1,kind==="rearBrick"?"clay":"ash");
          b(d*.70,w*.36,h+4,2.8,4.7,3.3,"ash");
        }
      }
      if(kind!=="garage")for(const [i,z] of (stepped?[12.5,26.8,41.5,54.8]:[9.3,20.7,32.8]).entries()) {
        if(z>h-4)continue;
        b(-d*.34,-w-.9,z,3.1,.8,2.1,i%2?"slate":"steel");
        b(d*.31,-w-.9,z,2.65,.8,1.9,"steel");
      }
      const bounds={radius:Math.ceil(Math.hypot(d+8,w+2)/s)+1,height:Math.ceil((h+under+8)/s)+2};
      assets.push({label:block.label,parts:model,angle:heading,surface:false,colors:architecture,bounds});
      props.push({label:block.label,at:[[block.u,block.v,s,heading,undefined,1,base]]});
    }
    blocks.forEach(townBlock);

    const metal={steel:["#64736d","#859087","#a7a99a"],ash:["#8d8773","#aaa18c","#c5bca4"],
      wood:["#786b56","#96846a","#b39c77"],moss:["#526851","#718667","#8f9d7c"],
      slate:["#515e59","#6d776e","#929c8e"],iv:["#acae9d","#cacaba","#e0ddca"]};
    const railPosts=[], railSegments=[];
    function edgeLine(first,last,span) {
      for(let u=first;u<last;u+=span) {
        const end=Math.min(last,u+span), v=shoreAt(u)-7, w=shoreAt(end)-7;
        if(harborOpening(u)||harborOpening(end)||harborOpening((u+end)/2))continue;
        const size=Math.hypot(end-u,w-v)/17;
        railSegments.push([(u+end)/2,(v+w)/2,size,heading+Math.atan2(w-v,end-u)*180/Math.PI,undefined,1,0]);
        railPosts.push([u,v,1,heading,undefined,1,0]);
        if(end===last)railPosts.push([end,w,1,heading,undefined,1,0]);
      }
    }
    for(const [a,b] of [[-335,-212],[-105,53],[66,117],[200,389],[557,697],[729,892],[1107,1410]])edgeLine(a,b,16.5);
    assets.push({label:"護岸の細い柵",parts:[rod(0,-8.8,6.3,0,8.8,6.3,.63,"steel"),
      rod(0,-8.8,3,0,8.8,3,.45,"steel")],colors:metal,surface:true});
    assets.push({label:"護岸の柵柱",parts:[rod(0,0,.2,0,0,6.25,.68,"steel"),box(0,0,.85,1.20,1.06,.7,"slate",.23)],colors:metal,surface:true});
    props.push({label:"護岸の細い柵",at:railSegments},{label:"護岸の柵柱",at:railPosts});

    const edgeLamp=[rod(0,0,.1,0,0,20.5,1.04,"slate"),rod(0,0,20.5,0,5.3,21.7,.71,"slate"),
      box(0,5.7,21.2,1.25,2.15,.8,"steel",.37),box(0,6,20.6,.78,1.42,.45,"iv",.20)];
    assets.push({label:"遊歩道の街灯",parts:edgeLamp,colors:metal,surface:true});
    props.push({label:"遊歩道の街灯",at:[[243,shoreAt(243)-12,1,heading],[595,shoreAt(595)-14,1,heading+180],
      [721,shoreAt(721)-13,.96,heading],[1140,shoreAt(1140)-12,1.04,heading+180],
      [1268,shoreAt(1268)-13,.96,heading],[276,-362,.91,heading+180],[420,-371,.98,heading+180],
      [621,-372,.94,heading+180],[767,-373,1.02,heading+180],[980,-374,.94,heading+180],
      [1124,-375,.92,heading+180],[847,-511,.9,heading]]});

    const planting=[];
    for(const [i,[u,v,wide]] of [[258,-238,43],[459,-245,45],[578,-242,37],[705,-245,51],
      [1011,-245,48],[1229,-243,44],[1369,-242,31]].entries()) {
      const w=wide/2;
      const label="自転車道脇の花壇 "+(i+1), parts=[box(0,0,1.15,5.5,w,1.2,"ash",1.15),box(0,0,1.8,4.48,w-1.3,.65,"moss",.9)];
      for(let n=-w+4;n<w-1;n+=6.8) {
        const d=hash(i+12,Math.round(n)+51);
        parts.push(oval((d-.52)*4,n,3.75+(d-.5)*1.1,2.75+d,3.8+d,2.2+d,"moss"));
      }
      const [offset,seats]=i%2 ? [-5.15,w*.73] : [-5.6,w*.47];
      parts.push(box(offset,0,3.45,1.48,seats,.62,"wood",.21));
      for(const y of [-seats*.79,seats*.75])parts.push(box(offset,y,1.4,.93,1.0,1.51,"slate",.24));
      assets.push({label,parts,colors:metal,surface:true});
      props.push({label,at:[[u,v,1,heading]]});
      if(i===2||i===3||i===5)planting.push([u+wide*.29,v,1,heading+90]);
    }
    const youngTree=[rod(0,0,0,0,0,11.6,1.0,"wood"),rod(0,0,7.6,4,0,14.8,.7,"wood"),
      oval(-3,0,13,4.9,5.0,4.8,"moss"),oval(1,3,15,4.8,4.8,4.68,"moss"),
      oval(4,-2,13.6,4.6,4.2,3.7,"moss"),oval(0,-2,17,4.8,4.5,3.67,"moss")];
    assets.push({label:"若い街路樹",parts:youngTree,colors:metal,surface:true});
    props.push({label:"若い街路樹",at:[...planting,[455,-371,1.1,heading],[606,-370,.91,heading+90],
      [704,-371,1.22,heading],[793,-371,1.02,heading],[928,-373,1.02,heading+90],
      [1142,-372,1.15,heading],[1286,-378,1.13,heading+90],[636,-537,1.15,heading+90],[757,-548,.9,heading]]});
    return {terrain,assets,props};
  })();

  const washingtonWalk=(()=>{
    const assets=[],props=[];
    const colors={
      iv:["#96938a","#b9b7a9","#d0c9b9"], ash:["#797f7b","#a0a39c","#b9b9af"],
      slate:["#4a5558","#626d6d","#84908e"], ink:["#303d42","#435055","#59686a"],
      steel:["#596363","#778582","#9fadab"], deep:["#243943","#3c5561","#56727a"],
      sea:["#385764","#4d7380","#75939a"], ice:["#597885","#839b9c","#aebcbb"],
      tan:["#847865","#aa9f84","#c3b899"], wood:["#75604c","#9b8065","#bba690"],
      tea:["#715047","#8e6a58","#ac8170"], moss:["#65785c","#7a8f6d","#9aac86"],
      lime:["#798260","#98a67a","#b0b897"],
    };
    const mix=(a,b,t)=>a+(b-a)*t;
    function model(label,u,v,z,size,radius,height,{surface=true,shadow=true,vOffset=0}={}) {
      const parts=[];
      const local=(a,b,c)=>[(v-b)/size,(a-u)/size,(c-z)/size];
      const num=n=>Number(n.toFixed(3));
      function block(a,b,c,d,e,f,material,round=0) {
        if(b<=a || d<=c || f<=e)return;
        const values=[...local((a+b)/2,(c+d)/2,(e+f)/2),(d-c)/2/size,(b-a)/2/size,(f-e)/2/size,round/size];
        parts.push(`b ${values.map(num).join(" ")} ${material}`);
      }
      function rod(a,b,width,material) {
        parts.push(`l ${[...local(...a),...local(...b),width/size].map(num).join(" ")} ${material}`);
      }
      function bush(a,b,c,ru,rv,h,material) {
        parts.push(`e ${[...local(a,b,c),rv/size,ru/size,h/size].map(num).join(" ")} ${material}`);
      }
      assets.push({label,parts,colors,surface,shadow,bounds:{radius,height}});
      props.push({label,at:[[u,v+vOffset,size,309,undefined,1,z]]});
      return {block,rod,bush};
    }

    function route(model,points,{axis="v",thickness=3.2,rail="steel",solid="iv",structure="ash",fence=true}={}) {
      const {block,rod}=model;
      const along=axis==="v"?1:0, across=1-along;
      const slab=(p,a,b,back,front,low,high,color)=>{
        if(axis==="v")block(p[0]+a,p[0]+b,p[1]+back,p[1]+front,low,high,color);
        else block(p[0]+back,p[0]+front,p[1]+a,p[1]+b,low,high,color);
      };
      for(let i=1;i<points.length;i++) {
        const a=points[i-1], b=points[i];
        const length=Math.abs(b[along]-a[along]), n=Math.max(1,Math.ceil(length/2.8));
        const half=length/(n*2)+.42;
        for(let j=0;j<n;j++) {
          const p=a.map((value,k)=>mix(value,b[k],(j+.5)/n));
          const [,,z,w]=p;
          if(thickness>3.5)slab(p,-w/2+2,w/2-2,-half,half,z-thickness,z-2.75,structure);
          slab(p,-w/2,w/2,-half,half,z-Math.min(thickness,3.05),z,solid);
        }
        if(!fence) continue;
        for(const side of [-1,1]) {
          const trace=([u,v,z,w],h)=>axis==="v"?[u+side*(w/2-.85),v,z+h]:[u,v+side*(w/2-.85),z+h];
          rod(trace(a,4.9),trace(b,4.9),.68,rail);
          const posts=Math.max(1,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/10.8));
          for(let j=0;j<posts;j++) {
            const p=a.map((n,k)=>mix(n,b[k],j/posts));
            rod(trace(p,.15),trace(p,4.8),.62,rail);
          }
        }
      }
    }

    function salishSteps() {
      const stairs=model("wa-walk-salish",-122,108,0,1.96,46,24);
      const {block,rod,bush}=stairs;
      const levels=[[-134,149,0],[-120,105,13],[-111,71,26]];
      for(let flight=1;flight<levels.length;flight++) {
        const a=levels[flight-1], b=levels[flight];
        const n=flight===1?6:7;
        for(let i=0;i<n;i++) {
          const t=(i+1)/n, p=a.map((v,j)=>mix(v,b[j],t));
          const oldV=mix(a[1],b[1],i/n);
          const [u,v,z]=p, w=mix(89,53,z/26);
          block(u-w/2,u+w/2,v-.42,oldV+.4,0,z,"ash");
          block(u-w/2,u+w/2,v-.4,oldV+.45,Math.max(0,z-1.8),z+.16,"iv");
          block(u+w/2-20,u+w/2-6,v+.8,Math.min(oldV,v+4.3),z-.55,z+.9,"wood");
          block(u-w/2,u-w/2+2.45,v-.55,oldV+.55,Math.max(0,z-1.15),z+2.15,"tan");
        }
      }
      block(-178,-90,149,156,0,1.2,"iv");
      block(-142,-84,64,72,0,26.2,"iv");
      for(const side of [-1,1]) {
        const rail=levels.map(([u,v,z])=>[u+side*(mix(89,53,z/26)/2-1.2),v,z+5.2]);
        for(let i=1;i<rail.length;i++)rod(rail[i-1],rail[i],.86,"steel");
        for(let j=0;j<8;j++) {
          const t=j/7, v=mix(149,71,t), u=mix(-134,-111,t)+side*(mix(89,53,t)/2-1.2), z=mix(0,26,t);
          rod([u,v,z],[u,v,z+5.4],.66,"steel");
        }
      }
      for(const [u,v,z] of [[-170,131,7],[-161,112,13],[-154,88,21]]) {
        block(u-4,u+8,v-5,v+5,z-2.5,z+1.5,"tan",.65);
        bush(u+1,v,z+2.4,7,3.3,2.4,"moss");
      }

      const north=model("wa-walk-north-ramp",-70,16,0,1.93,48,36);
      const outerRim=[[-111,71,26,33],[-111,57,30,26],[-106,43,34,25],[-101,22,40,24],
        [-93,2,47,22],[-83,-16,52.5,20],[-72,-26,54,22],[-48,-36,54,22],[-23,-48,54,28]];
      route(north,outerRim,{thickness:5.4,solid:"iv",structure:"tan",rail:"slate"});
      north.block(-118,-104,58,70,16.5,26.0,"tan",1);
      north.block(-109,-101,34,44,0,31.95,"ash",1);
      north.block(-95,-85,1,9,0,44.6,"ash",1);
      north.block(-74,-63,-27,-18,0,50.86,"ash",1);
      for(const [u,v,z,w] of outerRim.slice(1,-2)) {
        north.block(u-w/2+2,u-w/2+7,v-4,v+5,z-.53,z+1.65,"tan",.5);
        north.bush(u-w/2+4.75,v,z+2.25,2.5,3.4,2.1,"moss");
      }
    }

    function overlook() {
      const bridge=model("wa-walk-overlook",13,-118,0,2.05,50,37);
      const {block,bush}=bridge;
      const deck=[[-23,-48,54,31],[-20,-77,54,27],[-12,-101,54,23],
        [0,-130,54,22],[18,-159,55,27],[35,-172,56,29],[53,-183,57,33]];
      route(bridge,deck,{thickness:7.1,solid:"iv",structure:"slate"});
      for(const [a,b,c,d,z0,z1] of [[-24,-18,-83,-78,0,50.6],[34,40,-181,-174,3.5,53.0]]) {
        block(a,b,c,d,z0,z1,"ash",.48);
        block(a-.33,b+.36,c-.35,d+.35,z0,z0+2.6,"slate",.3);
        block(a-.5,b+1.3,c-.6,d+.55,z1-4,z1+.85,"ash",.55);
      }
      block(35,47,-181,-174,51.4,54.2,"ash",.6);
      for(const [u,v,z,w] of deck.slice(1,-1)) {
        block(u+w/2-5.7,u+w/2-1.15,v-5,v+5,z-.25,z+1.8,"tan",.4);
        bush(u+w/2-3.4,v,z+2.25,2.35,4.1,1.65,"moss");
      }
      for(const [u,v,z] of [[-22,-63,54],[-11,-106,54],[5,-146,54.4],[34,-171,56]]) {
        block(u-10,u-6.3,v-4.1,v+3.8,z,z+2.7,"wood",.2);
      }
    }

    function marketFront() {
      const market=model("wa-walk-marketfront",85,-198,7,2,52,37);
      const {block,rod,bush}=market;
      block(24,51,-231,-199,7,54.2,"ash",1.1);
      for(const z of [16,27,38,49])block(25,50,-200.4,-198.6,z,z+1.1,"slate");
      block(30,58,-208,-181,51,55.4,"ash",.9);
      for(const u of [38,50])block(u-2.7,u+2.7,-202,-181,52,55.5,"slate",.5);
      route(market,[[51,-183,57,26],[71,-180,57,27],[91,-183,57,29],[117,-187,57,30]],
        {axis:"u",thickness:4.7,solid:"iv",structure:"ash",fence:false});
      route(market,[[60,-190,57,11],[75,-202,57.9,9],[95,-212,58.8,10],[116,-210,60.5,11],[139,-204,60.5,14]],
        {axis:"u",thickness:3.8,solid:"iv",structure:"tan"});
      for(let i=0;i<6;i++) {
        const u=90+i*4.5,z=57+3.5*(i+1)/6;
        block(u,u+4.9,-190.5,-180,z-3,z,"iv");
        block(u,u+.9,-190.5,-180,z-.57,z+.17,"ash");
      }
      block(115,145.2,-213,-176,56.5,60.5,"iv",1);
      block(102,146.2,-203,-189,50.4,57.6,"ash",1.2);
      block(43,143,-204,-195,50.9,54.4,"slate",.75);
      for(const u of [120,132,144])block(u-1.3,u+1.3,-192,-189.5,60.5,66.5,"tea");
      block(117,146.4,-207,-188,65.4,67.6,"tea",.5);
      block(117,146.4,-188.8,-187.65,65.15,66.85,"wood",.3);
      rod([60,-168,61.6],[119,-171,62],.78,"steel");
      for(const u of [62,74,86,98,110])rod([u,-169.35,57],[u,-169.35,61.7],.64,"steel");
      for(const [u,v,z] of [[82,-191,57.7],[102,-198,58.5],[120,-204,60.5],[137,-177.5,60.5]]) {
        block(u-5,u+5,v-3,v+3,z-.2,z+1.8,"tan",.48);
        bush(u,v,z+2.3,4.4,2.25,2.1,"moss");
      }
      const bearing=model("wa-walk-market-bearing",144,-193,0,1.9,25,34);
      bearing.block(142,146.75,-196.8,-190.8,0,51.8,"ash",.45);
      bearing.block(141.8,147.2,-197.2,-190.45,0,2.1,"slate",.5);
      bearing.block(139,147,-202,-189,47.4,52.5,"ash",.6);
    }

    function flight(stairs,u,v0,v1,z0,z1) {
      const {block,rod}=stairs;
      const steps=9, width=8.2;
      for(let i=0;i<steps;i++) {
        const a=mix(v0,v1,i/steps), b=mix(v0,v1,(i+1)/steps), z=mix(z0,z1,(i+1)/steps);
        block(u-width/2,u+width/2,Math.min(a,b)-.38,Math.max(a,b)+.42,z-1.9,z+.12,"ash");
      }
      for(const sign of [-1,1]) {
        const x=u+sign*(width/2-.25);
        rod([x,v0,z0-.4],[x,v1,z1-1.4],1.3,"ink");
        rod([x,v0,z0+4.8],[x,v1,z1+4.8],.68,"steel");
        for(const t of [0,.29,.61,.91]) {
          const v=mix(v0,v1,t), z=mix(z0,z1,t);
          rod([x,v,z],[x,v,z+4.8],.64,"slate");
        }
      }
    }

    function southElevator() {
      const tower=model("wa-walk-public-elevator",161,-199,0,1.9,39,38,{surface:false,shadow:false,vOffset:-3});
      const {block,rod}=tower;
      block(152.4,174.1,-211.8,-192.0,0,61.3,"slate",.46);
      block(152.0,174.3,-212.2,-191.75,59.0,61.8,"steel",.30);
      block(152.0,174.3,-212.2,-191.75,0,2.1,"ash",.32);
      block(172.9,174.45,-208.3,-193.85,1.9,58.8,"deep");
      for(const [low,high] of [[2.4,14.4],[15.8,28.5],[30,43],[44.3,58.3]]) {
        block(174,174.8,-207.7,-200.1,low,high,"sea");
        block(174,174.8,-198.75,-194.1,low,high,"deep");
        block(174.11,174.92,-204.4,-202.7,low+1,high-1,"ice");
        block(174.17,174.86,-208.1,-194.0,low-.58,low+.75,"ink");
      }
      for(const v of [-208.3,-199.3,-193.1])rod([174.46,v,1.7],[174.46,v,59],.61,"ink");
      for(const u of [154.7,157.4,169.8,172.5])rod([u,-191.73,2.1],[u,-191.73,58.7],.54,"steel");
      for(const z of [0,54]) {
        block(158.8,168.7,-192.6,-191.36,z+.2,z+6.8,"deep");
        block(159.3,168.2,-191.85,-191.11,z+6.2,z+7.25,"steel");
        rod([163.54,-191.14,z+.4],[163.54,-191.14,z+6.2],.51,"iv");
      }
      block(161,168.2,-191.14,-190.55,9.6,12.2,"iv");

      const steps=model("wa-walk-southeast-stair",145,-179,0,1.88,38,36);
      steps.block(143.6,153.0,-203.2,-194.5,0,1.15,"ash");
      flight(steps,148,-197,-167,0,18);
      steps.block(131.6,154.8,-171,-162.55,15.6,18,"ash");
      flight(steps,136,-167,-197,18,36);
      steps.block(131.6,155.9,-201.4,-193.0,33.7,36,"ash");
      flight(steps,148,-197,-164,36,54);
      steps.block(142.7,160.9,-168.5,-159.8,51.65,54,"ash");
      steps.block(153.0,170.6,-192.5,-162.5,51.7,54,"slate");
      steps.block(159.3,169.6,-195.7,-188.3,53.2,54.06,"ash");
      for(const [u,v,t] of [[147,-198,34.5],[149,-194.5,51.25]]) {
        steps.block(u-1.45,u+1.45,v-1.47,v+1.47,0,t,"ink");
        steps.block(u-2.14,u+2.14,v-2.15,v+2.15,0,1.5,"ash");
      }
      steps.rod([149,-194.5,48.9],[156,-185.5,52.45],1.12,"ink");
      steps.rod([148,-192,31.7],[136,-196,34.6],1.35,"ink");
      steps.rod([149,-189,13.2],[136,-167,16.8],1.3,"ink");
      for(const z of [18,36,54]) {
        const v=z===36?-201.05:-162.8;
        const u=z===54?144:133;
        steps.rod([u,v,z+4.6],[153,v,z+4.6],.67,"steel");
      }

      const roof=model("wa-walk-elevator-roof-link",121,-128,46,1.9,38,15);
      route(roof,[[150,-164,54,13],[137,-146,54,12],[121,-122,54,12],
        [108,-106,54,12],[96,-91,54,16]],{thickness:4.7,structure:"ink",solid:"ash"});
    }

    salishSteps();
    overlook();
    marketFront();
    southElevator();
    return {assets,props};
  })();

  const washingtonPiers=(()=>{
    const heading=309, waterLevel=-28;
    const assets=[], props=[];
    const palette={
      ink:["#26353a","#354348","#485457"], deep:["#353e40","#454e51","#5b6463"],
      slate:["#4d5757","#64716f","#788784"], steel:["#536968","#6d8381","#8fa29b"],
      ash:["#8a938a","#a5ada4","#c1c6bb"], iv:["#a6b2a8","#c4cec4","#e2e1cf"],
      wood:["#505a56","#646e66","#798176"], tan:["#777264","#989181","#b5aa96"],
      gold:["#757b52","#969b67","#b4b781"], sea:["#355e59","#527c70","#72998a"],
      ice:["#557981","#7d9a9b","#adc3bb"], moss:["#455a4d","#5b6f57","#879474"],
      sky:["#324657","#4e667a","#738b97"], tea:["#6d5d53","#89736a","#a08777"],
    };

    function model(label,u,v,baseZ,size,radius,turn=0,height=64) {
      const parts=[];
      const cosine=Math.cos(turn), sine=Math.sin(turn);
      const local=(a,b)=>[(a-u)*sine-(b-v)*cosine,(a-u)*cosine+(b-v)*sine];
      const asPart=(op,values,mat)=>parts.push(`${op} ${values.map(value=>Number((value/size).toFixed(3))).join(" ")} ${mat}`);
      function block(x0,x1,y0,y1,z0,z1,mat,round=0) {
        if(x1<=x0 || y1<=y0 || z1<=z0)return;
        asPart("b",[(x0+x1)/2,(y0+y1)/2,(z0+z1)/2-baseZ,(x1-x0)/2,(y1-y0)/2,(z1-z0)/2,round],mat);
      }
      function bar(a,b,width,mat) {
        asPart("l",[...local(...a),a[2]-baseZ,...local(...b),b[2]-baseZ,width],mat);
      }
      function disc(a,b,z,alongU,alongV,height,mat) {
        asPart("e",[...local(a,b),z-baseZ,alongV,alongU,height],mat);
      }
      function slab(points,z0,z1,mat) {
        const polygon=points.map(point=>local(...point));
        const ys=polygon.map(point=>point[1]), top=Math.min(...ys), bottom=Math.max(...ys);
        const n=Math.ceil((bottom-top)/(size*.84));
        for(let i=0;i<n;i++) {
          const a=top+(bottom-top)*i/n, b=top+(bottom-top)*(i+1)/n, y=(a+b)/2;
          const edges=[];
          for(let j=0;j<polygon.length;j++) {
            const [x0,y0]=polygon[j], [x1,y1]=polygon[(j+1)%polygon.length];
            if((y0>y)===(y1>y))continue;
            edges.push(x0+(x1-x0)*(y-y0)/(y1-y0));
          }
          edges.sort((l,r)=>l-r);
          for(let j=1;j<edges.length;j+=2) block(edges[j-1],edges[j],a-.23,b+.23,z0,z1,mat);
        }
      }
      function save(surface=true) {
        assets.push({label,parts,bounds:{radius,height},surface,colors:palette});
        props.push({label,at:[[u,v,size,heading+turn*180/Math.PI,undefined,1,baseZ]]});
      }
      return {block,bar,disc,slab,save};
    }

    const ellipse=(u,v,rx,ry,n=12)=>Array.from({length:n},(_,i)=>{
      const angle=2*Math.PI*i/n;
      return [u+rx*Math.cos(angle),v+ry*Math.sin(angle)];
    });
    const segment=(a,b,half)=>{
      const du=b[0]-a[0],dv=b[1]-a[1],ratio=half/Math.hypot(du,dv);
      return [[a[0]-dv*ratio,a[1]+du*ratio],[b[0]-dv*ratio,b[1]+du*ratio],
        [b[0]+dv*ratio,b[1]-du*ratio],[a[0]+dv*ratio,a[1]-du*ratio]];
    };
    function deckPath(fab,points,half,top,mat) {
      for(let i=1;i<points.length;i++)fab.slab(segment(points[i-1],points[i],half),top-3.2,top,mat);
      for(const [u,v] of points)fab.slab(ellipse(u,v,half,half,8),top-3.2,top,mat);
    }
    function along(a,b,gap,action) {
      const count=Math.floor(Math.hypot(b[0]-a[0],b[1]-a[1])/gap);
      for(let i=0;i<=count;i++) {
        const t=(i+.35)/(count+.7);
        action(a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,i);
      }
    }
    function guard(fab,points,base,mat="steel") {
      for(let i=1;i<points.length;i++) {
        const a=points[i-1], b=points[i];
        fab.bar([...a,base+7],[...b,base+7],.92,mat);
        fab.bar([...a,base+2.5],[...b,base+2.5],.59,mat);
        along(a,b,12,(u,v)=>fab.bar([u,v,base],[u,v,base+7.3],.82,mat));
      }
    }

    const west=Math.atan2(.948,-.319);
    const onPier59=(x,y)=>[399+x*Math.sin(west)+y*Math.cos(west),486-x*Math.cos(west)+y*Math.sin(west)];
    const hallUnit=2.35, hallScale=.715, hallFront=-61*hallUnit, pierEntrance=-176;
    const onHall=(x,y)=>onPier59(x*hallScale,pierEntrance+(y-hallFront)*hallScale);
    const hallLinkY=-17.5;
    const dock59=[[421,244],[527,242],[553,290],[421,654],[286,732],[272,677],[393,343]];
    const apron59=[[421,242],[528,241],[546,273],[517,294],[425,292],[411,269]];
    {
      const fab=model("シアトル水族館・ピア59の木杭と桟橋",403,493,-32,4.18,72,west);
      fab.slab(dock59,-7.6,-2.2,"tan");
      fab.slab(apron59,-2.7,.48,"ash");
      for(let i=1;i<dock59.length;i++) {
        if(i===1)continue;
        const a=dock59[i-1], b=dock59[i];
        fab.bar([...a,-6.6],[...b,-6.6],1.55,"wood");
        along(a,b,21,(u,v,n)=>{
          const foot=waterLevel-2.6;
          fab.bar([u,v,foot],[u,v,-5.1],2.05,n%5===1?"wood":"steel");
          if(n%3===0)fab.bar([u+.6,v+2.4,-18],[u+4.7,v+7.4,-7.7],1.03,"slate");
        });
      }
      guard(fab,[dock59[1],dock59[2],dock59[3],dock59[4],dock59[5],dock59[6]],-2.2);
      for(const [u,v] of [[422,621],[305,683],[472,555],[516,335]])fab.bar([u,v,-2],[u,v,6],1.9,"steel");
      fab.save();
    }

    {
      const fab=model("ピア59・湾を望む板張り歩道",...onPier59(40,28),-2.2,2.6,84,west,12);
      const walk=[[57,-173],[57,-10],[56,106],[49,143],[21,180],[-4,214],[-33,219]];
      deckPath(fab,walk.map(point=>onPier59(...point)),7.2,.15,"ash");
      fab.slab([[-35,145],[48,140],[40,170],[17,201],[-37,215],[-48,198]].map(point=>onPier59(...point)),-2.2,.15,"tan");
      for(const [x,y,a,b] of [[28,174,14,188],[-9,215,-25,217]]) {
        fab.bar([...onPier59(x,y),3.3],[...onPier59(a,b),3.3],1.7,"tea");
        for(const t of [.15,.85]) {
          const end=onPier59(x+(a-x)*t,y+(b-y)*t);
          fab.bar([...end,-2.2],[...end,3.4],.94,"steel");
        }
      }
      fab.save();
    }

    {
      const unit=hallUnit, front=hallFront, rear=149, foundation=-2.2;
      const fab=model("ピア59・弧形破風と採光段のある旧水族館",...onHall(0,0),foundation,unit*hallScale,68,west,32);
      // 敷居の位置と床高を基準に、屋根・壁・建具を同じ倍率で縮める。
      const block=(x0,x1,y0,y1,z0,z1,material,round=0)=>fab.block(
        x0*hallScale,x1*hallScale,y0*hallScale,y1*hallScale,
        foundation+(z0-foundation)*hallScale,foundation+(z1-foundation)*hallScale,material,round*hallScale);
      const lowerRoof=x=>42.7-(x-14)*.255;
      const upperRoof=x=>54.9-x*.281;
      block(-44,44,front+4.5,rear,foundation,33.4,"wood");
      block(-44,44,front-1,rear+1,foundation,.8,"ash");
      block(-15.2,15.2,front+2.7,rear-2.4,33.1,50.8,"deep");

      for(const side of [-1,1]) {
        const x=(a,b)=>side<0?[-b,-a]:[a,b];
        block(...x(43.4,46.4),front+2,rear-2,3.6,5.6,"slate");
        block(...x(43.5,45.8),front+2,rear-2,11.4,13.5,"deep");
        block(...x(44.1,47.2),front+2,rear-2,24.8,28.2,"iv");
        block(...x(44.1,47.2),front+2,rear-2,26.15,27.15,"slate");
        for(let i=0;i<13;i++) {
          const y=front+12+i*22.2;
          block(...x(43.8,47.3),y-7,y+7,16.2,26.2,"iv");
          block(...x(44.3,47.4),y-5.3,y+5.3,17.8,24.5,"ink");
          block(...x(45.8,47.5),y-1.2,y+.8,17.6,24.9,"ash");
        }
        block(...x(14.8,17.5),front+2,rear-2,43,50.6,"iv");
        block(...x(15.6,17.7),front+4,rear-4,45.25,48.7,"slate");
        for(let y=front+8;y<rear-5;y+=14.8)block(...x(16.1,18.1),y-1.13,y+1.13,44.2,50.1,"ash");
        for(let i=6;i<=20;i++) {
          const mid=i*unit, span=x(mid-unit*.52,mid+unit*.52), high=lowerRoof(mid);
          block(...span,front+1,rear-1,32.3,high-1.6,"deep");
          block(...span,front-2.6,rear+2.6,high-3.15,high,side===1?"ash":"slate");
        }
        for(let i=0;i<7;i++) {
          const mid=i*unit, high=upperRoof(mid);
          block(...x(mid-unit*.52,mid+unit*.52),front-1.5,rear+2.5,high-3.55,high,side===1?"ash":"slate");
        }
        block(...x(46.3,48.1),front-3,rear+3,32.5,35.15,"steel");
      }
      block(-1.5,1.5,front+1,rear-1,53.8,56.3,"ash");
      for(const [x,y] of [[-28,-106],[29,40],[38,107]]) {
        const h=lowerRoof(Math.abs(x));
        block(x-2.7,x+2.7,y-3.2,y+3.2,h-1.2,h+3.8,"steel");
        block(x-2.9,x+2.9,y-3.3,y+3.3,h+2.3,h+4.8,"ash");
      }
      for(const [first,last,y0,y1] of [[9,12,-120,-36],[15,17,-129,-31]]) {
        for(let i=first;i<=last;i++) {
          const x=i*unit, high=lowerRoof(x);
          const z=foundation+unit*Math.ceil((high-foundation)/unit);
          block(x-unit*.52,x+unit*.52,y0-1.2,y1+1.2,z-2.6,z+.3,"steel");
          for(let y=y0;y+5<y1;y+=12)block(x-unit*.52,x+unit*.52,y,Math.min(y+10.1,y1),z-.8,z+.6,"sky");
        }
      }

      for(const y of [front,rear]) {
        block(-44,44,y-1.8,y+2.5,14.3,36.75,"deep");
        block(-44,-10.95,y-1.9,y+2.8,.15,14.6,"deep");
        block(10.95,44,y-1.9,y+2.8,.15,14.6,"deep");
        for(const z of [8.5,31.4,36]) {
          block(-45,45,y-2.7,y+2.6,z-1.3,z+.9,z>30?"ash":"wood");
        }
        for(let i=-18;i<=18;i++) {
          const x=i*unit, q=Math.min(1,Math.abs(x)/42.6);
          const high=39.25+19.1*Math.sqrt(1-q*q);
          block(x-unit*.52,x+unit*.52,y-3,y+3,36.5,high,"deep");
          block(x-unit*.52,x+unit*.52,y-3.6,y+3.6,high-3.35,high+.22,"gold");
        }
        for(const x of [-33,-21,21,33]) {
          block(x-4.8,x+4.8,y-3.1,y+3.1,15.3,27.9,"iv");
          block(x-2.7,x+2.7,y-3.5,y+3.5,17.9,25.2,"slate");
        }
        block(-12.4,12.4,y-3.2,y+3.4,1.1,16.2,"iv");
        block(-9.7,9.7,y-3.35,y+3.6,2,14.5,"ink");
        block(-1.3,1.3,y-3.8,y+3.8,2,14.5,"ash");
        block(-5.2,5.2,y-3.3,y+3.45,44.3,50.6,"iv",1.4);
        block(-2.85,2.85,y-3.7,y+3.7,45.4,49.35,"slate");
      }
      // 陸側の戸に前庭の敷板と低い庇をつなぐ。
      block(-13.7,13.7,front-14.5,front+3,foundation,.3,"ash");
      block(-16,16,front-15.2,front+1.3,14.15,17.8,"steel");
      block(-16.1,16.1,front-15.8,front-13.2,15.1,17.65,"tan");
      for(const x of [-13.9,13.9])block(x-1.4,x+1.4,front-13.9,front-11.1,.1,14.5,"slate");
      // ピア60側の連絡廊下は側面のガラス戸で受ける。
      block(-46.5,-42.1,hallLinkY-10.5,hallLinkY+10.5,.15,14.6,"iv");
      block(-47,-43.1,hallLinkY-8.5,hallLinkY+8.5,1.3,12.8,"ink");
      block(-47.1,-43.1,hallLinkY-1.2,hallLinkY+1.3,1.2,12.8,"ash");
      fab.save(false);
    }

    {
      const fab=model("ピア60の海上デッキと湾沿いの見学路",222,379,-32,3.15,57);
      const base=[[94,313],[145,257],[200,264],[286,335],[346,417],[335,467],[220,500],[111,459]];
      const walk=[[142,234],[151,261],[161,283]];
      fab.slab(base,-7.5,-2,"tan");
      fab.slab([[85,402],[139,400],[147,453],[126,471],[93,463]],-7.0,-2,"ash");
      deckPath(fab,walk,19,.31,"ash");
      deckPath(fab,[[118,385],[118,447],[161,489],[218,491],[309,471]],7.5,-.8,"ash");
      guard(fab,[[110,387],[111,451],[159,496],[219,497],[311,478]],-.8);
      for(let i=1;i<base.length;i++) {
        const a=base[i-1],b=base[i];
        fab.bar([...a,-5.8],[...b,-5.8],1.9,"wood");
        along(a,b,25,(u,v,n)=>fab.bar([u,v,-30.6],[u,v,-5.6],n%4===0?2.3:1.86,"steel"));
      }
      for(const [u,v] of [[88,405],[94,440],[98,460],[128,467]])fab.bar([u,v,-30.4],[u,v,-5.3],2.2,"steel");
      fab.save();
    }

    function ring(fab,u,v,ru,rv,bottom,top,thick,mat,elements=12) {
      const outside=ellipse(u,v,ru,rv,elements), inside=ellipse(u,v,ru-thick,rv-thick,elements);
      for(let i=0;i<elements;i++) {
        const next=(i+1)%elements;
        fab.slab([outside[i],outside[next],inside[next],inside[i]],bottom,top,mat);
      }
      return outside;
    }

    {
      const fab=model("ピア60・ラッコとオットセイの湾形展示",154,346,-3,2.58,36);
      const [u,v]=[154,346];
      fab.slab(ellipse(u,v,48,52),-2,1.5,"tan");
      fab.slab(ellipse(u,v,41,44),1.3,2.5,"sea");
      ring(fab,u,v,47,50,1.3,9.8,5.1,"ash");
      ring(fab,u,v,38.5,42.0,1.7,4.6,2.2,"steel");
      ring(fab,u,v,48.8,51.6,9.0,11.0,3.0,"iv");
      const slope=[[148,326],[170,325],[187,344],[168,365],[153,370],[143,347]];
      fab.slab(slope,2.4,4.35,"moss");
      for(const [x,y,r,h] of [[150,331,7.3,2.8],[168,337,8.0,3.8],[177,347,6.8,3.1],[158,355,8.3,2.3],[127,345,5.0,1.5]]) {
        fab.disc(x,y,4,r,r*.75,h,"tan");
        fab.disc(x+.6,y-.5,5+h*.58,r*.58,r*.5,h*.48,"steel");
      }
      for(const [x,y] of [[163,345],[168,354]]) {
        fab.bar([x,y,4],[x+1.5,y+.3,14],1.2,"wood");
        fab.disc(x+1.4,y,13,7,6,4.3,"moss");
      }
      fab.slab(segment([116,349],[154,350],2.8),4.1,6.3,"tan");
      ring(fab,u,v,42.7,46.5,8.8,10.5,1.8,"steel");
      fab.save();
    }

    {
      const [u,v]=[235,419];
      const apron=model("ピア60・水中ドームの周りの床",u,v,-3,2.65,37);
      apron.slab(ellipse(u,v,43,43,8),-2.2,.4,"ash");
      apron.save();
      const fab=model("ピア60・水中ドームの低い円屋根",u,v,-3,2.65,37);
      fab.slab(ellipse(u,v,37,37,8),.2,7.6,"deep");
      fab.slab(ellipse(u,v,33.3,33.3,8),6.8,12,"steel");
      ring(fab,u,v,38.3,38.3,5.6,10.9,2.2,"ash",8);
      for(let k=0;k<8;k++) {
        const q=k*Math.PI/4;
        const d=r=>[u+r*Math.cos(q),v+r*Math.sin(q)];
        fab.bar([...d(31),8],[...d(31),17],1.15,"iv");
        fab.bar([...d(31),16.4],[u,v,25.6],.90,"ash");
      }
      for(let k=0;k<10;k++) {
        const z=14+k*1.14,r=33.9-k*2.98;
        fab.slab(ellipse(u,v,r,r,14),z-1.68,z+1.01,k%3===0?"iv":"ash");
      }
      fab.disc(u,v,25.25,5.2,5.2,1.45,"steel");
      fab.save(false);
    }

    {
      const fab=model("ピア60・ゼニガタアザラシの露天プールと段席",124,435,-4,2.28,43);
      const pool=segment([104,415],[112,455],14.9);
      fab.slab(pool,-1.3,1.1,"ice");
      fab.slab(segment([103,415],[112,455],11.8),1.03,2.4,"sea");
      ring(fab,118,436,26,29,1.6,4.7,4.4,"ash");
      for(let i=0;i<4;i++) {
        const u=132+i*5.2;
        fab.slab(segment([u,416],[u+8.4,452],3.4),1.7+i*1.5,3.5+i*1.7,"tan");
      }
      guard(fab,[[89,414],[93,444],[103,462],[128,462]],.6,"ash");
      fab.disc(108,442,3,5.1,7.8,1.9,"slate");
      fab.disc(120,430,3.15,4.0,9.0,1.45,"tan");
      fab.save();
    }

    {
      const fab=model("ピア60・連続する見学屋根と鳥の展示",230,355,-3,3.06,54);
      const north=[[159,285],[198,307],[239,337],[296,386],[309,426]];
      const roundBirds=[[259,454],[280,442],[305,444],[318,458],[310,476],[276,483],[260,471]];
      deckPath(fab,north,13,1.1,"tan");
      for(let i=1;i<north.length;i++) {
        const a=north[i-1],b=north[i];
        fab.slab(segment(a,b,12.6),10.3,12.3,"steel");
        fab.slab(segment(a,b,15.35),12.25,14.5,"ash");
        fab.bar([...a,14.9],[...b,14.9],1.05,"iv");
        along(a,b,23,(u,v)=>fab.bar([u,v-8,1.1],[u,v-8,12.1],1.38,"slate"));
      }
      fab.slab(roundBirds,-1.7,2.6,"ash");
      fab.slab(ellipse(280,462,18,14,9),2.6,3.95,"sea");
      fab.slab([[264,456],[273,448],[291,448],[306,455],[293,461],[284,457]],3.5,5.4,"tan");
      fab.slab([[276,472],[299,461],[314,465],[302,478],[279,480]],9.9,12.4,"tan");
      guard(fab,[[259,454],[260,471],[276,483],[310,476]],2.65);
      fab.save();
    }

    {
      const fab=model("ピア59・60を結ぶ屋根付き連絡デッキ",356,435,-32,2.82,46);
      const inside=[[309,404],[346,417],onHall(-73,hallLinkY),onHall(-44,hallLinkY)];
      const outside=[[278,478],[316,484],[331,488],onPier59(-36,20)];
      deckPath(fab,inside,11.4,-.85,"ash");
      deckPath(fab,outside,5.8,-1.1,"tan");
      for(let i=1;i<inside.length;i++) {
        const a=inside[i-1],b=inside[i], shift=(p,n)=>[p[0],p[1]+n];
        fab.slab(segment(a,b,12.4),8.15,10.3,"slate");
        fab.slab(segment(shift(a,-.4),shift(b,-.4),7.3),10.0,11.8,"ash");
        fab.bar([...shift(a,-11.7),8.55],[...shift(b,-11.7),8.55],1.08,"iv");
        along(a,b,16,(u,v,n)=>{
          for(const side of [-1,1])fab.bar([u,v+side*9.9,-.85],[u,v+side*9.9,8.5],1.05,"steel");
          if(n%2===0)fab.bar([u,v,-30],[u,v,-2.8],1.65,"slate");
        });
      }
      const [a,b]=inside.slice(-2);
      fab.slab(segment(a,b,10.1),10.6,13.6,"tea");
      fab.bar([a[0],a[1]-9,12.6],[b[0],b[1]-9,12.6],.89,"wood");
      guard(fab,outside.map(([u,v])=>[u,v+5.1]),-1.1);
      for(const [u,v] of outside.slice(0,-1))fab.bar([u,v,-30.5],[u,v,-3.8],1.72,"steel");
      fab.save();
    }

    function createMotion(ground,camera) {
      const result=new Set((ground.waterColors??[]).map(value=>{
        const rgb=typeof value==="string"?Number.parseInt(value.replace(/^#/,""),16):value;
        return (0xff000000|(rgb&255)<<16|rgb&0xff00|rgb>>>16)>>>0;
      }));
      const yaw=camera.heading*Math.PI/180, sin=Math.sin(yaw), cos=Math.cos(yaw), pitch=camera.pitch;
      const waterZ=ground.waterLevel??waterLevel;
      const masks=new WeakMap();
      const waves=[];
      function scatter(u,v,i) {
        const fraction=Math.sin(i*51.379+1.19)*43758.5453;
        const j=fraction-Math.floor(fraction);
        waves.push({u:u+19*(j-.5),v:v+22*(j-.5),length:9+18*j,
          speed:8.1+5*j,phase:j*6.28,opacity:.10+j*.20});
      }
      for(let i=0;i<38;i++)for(let j=0;j<21;j++)scatter(-620+i*66,217+j*47,i*23+j);

      function waveMask(ctx,scene) {
        const {width,height,scale,middle}=scene;
        const pixels=new Uint32Array(ctx.getImageData(0,0,width,height).data.buffer);
        const sea=Uint8Array.from(pixels,pixel=>result.has(pixel));
        const shallows=[];
        for(let y=0;y<height;y++) {
          const depth=((y+.5-middle)/scale+waterZ)/pitch;
          for(let x=0;x<width;x++) {
            if(!sea[y*width+x])continue;
            const lateral=(x+.5-width/2)/scale;
            const u=500-lateral*sin+depth*cos, v=-lateral*cos-depth*sin;
            if(ground.materialAt(u,v)==="habitatWater")shallows.push([x,y]);
          }
        }
        return {sea,shallows};
      }

      return (ctx,scene,seconds)=>{
        if(!result.size)return;
        const {width,height,scale,middle}=scene;
        let mask=masks.get(scene);
        if(!mask) {
          mask=waveMask(ctx,scene);
          masks.set(scene,mask);
        }
        const time=seconds??0;
        ctx.save();
        for(const wave of waves) {
          const angle=wave.phase+time*.54;
          const pulse=.52+.48*Math.sin(angle);
          const u=wave.u+2.4*Math.cos(angle), v=wave.v+Math.sin(angle)*wave.speed;
          if(ground.isWater&&!ground.isWater(u,v))continue;
          const x=width/2+(-(u-500)*sin-v*cos)*scale;
          const y=middle+(((u-500)*cos-v*sin)*pitch-waterZ)*scale;
          if(x<-27 || x>width+27 || y<0 || y>=height)continue;
          const length=Math.round(wave.length*scale);
          ctx.fillStyle=pulse>.76?"#9bb7bd":"#7d9fac";
          ctx.globalAlpha=wave.opacity*(.44+.56*pulse);
          let tip=-1;
          for(let j=0;j<length;j++) {
            if(j>4&&j%8===5)continue;
            const dx=j-length/2;
            const xx=Math.round(x+dx), yy=Math.round(y+dx*.093+Math.sin(angle+j*.36)*.45);
            const index=yy*width+xx;
            if(xx>=0&&xx<width&&yy>=0&&yy<height&&mask.sea[index]&&index!==tip) {
              ctx.fillRect(xx,yy,1,1);
              tip=index;
            }
          }
        }
        ctx.fillStyle="#aec6b7";
        for(const [x,y] of mask.shallows) {
          const crest=Math.cos(x*.30+y*.57-time*2.4);
          if(crest<.06)continue;
          ctx.globalAlpha=.08+crest*.10;
          ctx.fillRect(x,y,1,1);
        }
        ctx.restore();
      };
    }

    return {assets,props,createMotion};
  })();

  const washingtonPier58 = (() => {
    const assets=[], props=[], heading=309;
    const colors={
      ash:["#7a807b","#a7aba3","#d1d0bd"],iv:["#a2a091","#c3c0ac","#dbd8c5"],
      wood:["#695346","#926f52","#b9916c"],tea:["#6b5747","#8f775e","#ac9276"],
      steel:["#515e60","#748080","#a4b1ab"],ink:["#33474a","#4a5757","#65716c"],
      sea:["#4d7471","#729696","#8daca1"],sky:["#477698","#6794b1","#92b2bd"],
      ice:["#688b99","#9bbac4","#c9d8d4"],moss:["#50694b","#739060","#9aa67b"],
      lime:["#637744","#8a9d59","#b2b479"],gold:["#8b754f","#b69a61","#cfb77f"],
      tan:["#92775d","#b19476","#ccae8f"],red:["#9d594c","#bd7567","#d19d79"],
      slate:["#4b585a","#6f7a79","#929b95"],clay:["#835c46","#a37e64","#c0a080"],
    };
    const deck=[[1090,280.5],[924.5,267.6],[911.7,289.8],[835,294.5],[823.4,311.5],
      [796.3,281.7],[779,269.2],[965,457.6]];
    const north=[[824.1,310.8],[818.5,313.3],[780.5,273.9],[779.2,267.6],[789.9,271.2]];
    const play=[[910.3,290.1],[870.1,352],[822.1,310.5],[834.1,293.5]];
    const lawn=[[1002.9,359.7],[960.3,431.2],[946.3,418.7],[986.8,347.5]];
    const grove=[[1040,314.6],[1020.9,347.9],[993.9,331.4],[1014.5,297.4]];
    const pool=[[1076.2,286.6],[1060.5,306.1],[1052.7,298.1],[1046.4,306.5],
      [1024.3,287.2],[1032.2,272.2],[1044.1,278.6],[1048.3,274.2]];
    const shore=[[584,255],[804,271],[1018,265],[1190,302]];
    function shoreLine(u){
      let i=1;
      while(i<shore.length-1 && u>shore[i][0])i++;
      const [x,y]=shore[i-1],[a,b]=shore[i];
      return y+(u-x)*(b-y)/(a-x);
    }
    // Give the habitat opening sufficient depth for a view under its pedestrian bridge at low tide.
    function pierPoint(u,v){
      const d=v-shoreLine(u), U=1090+(u-1090)*1.23-.22*d;
      const north=Math.max(0,Math.min(1,(1040-u)/100));
      const open=Math.max(0,Math.min(60,d*2)-Math.max(0,d-30)*.30);
      return [U,shoreLine(U)+d+open*north];
    }
    const round=n=>Math.round(n*100)/100;
    function part(op,values,mat) {return op+" "+values.map(round).join(" ")+" "+mat;}
    function make(label,u,v,base,size,radius,height) {
      const parts=[];
      const point=(a,b,z)=>[(v-b)/size,(a-u)/size,(z-base)/size];
      function block(a,b,z,ru,rv,rz,mat) {
        parts.push(part("b",[...point(a,b,z),rv/size,ru/size,rz/size,0],mat));
      }
      function line(A,B,r,mat) {
        parts.push(part("l",[...point(...A),...point(...B),r/size],mat));
      }
      function oval(a,b,z,ru,rv,rz,mat) {
        parts.push(part("e",[...point(a,b,z),rv/size,ru/size,rz/size],mat));
      }
      function slab(poly,bottom,top,mat,step=2.55) {
        const lo=Math.min(...poly.map(p=>p[0])),hi=Math.max(...poly.map(p=>p[0]));
        const count=Math.ceil((hi-lo)/step),width=(hi-lo)/count;
        for(let i=0;i<count;i++) {
          const a=lo+(i+.5)*width,cross=[];
          for(let j=0;j<poly.length;j++) {
            const [a0,b0]=poly[j],[a1,b1]=poly[(j+1)%poly.length];
            if((a0>a)!==(a1>a))cross.push(b0+(a-a0)*(b1-b0)/(a1-a0));
          }
          cross.sort((p,q)=>p-q);
          for(let j=1;j<cross.length;j+=2)
            block(a,(cross[j-1]+cross[j])/2,(top+bottom)/2,width/2+.13,(cross[j]-cross[j-1])/2,(top-bottom)/2,mat);
        }
      }
      const placement=[u,v,size,heading,null,1,base];
      assets.push({label,parts,bounds:{radius,height},colors,surface:true});
      props.push({label,at:[placement]});
      return {line,block,oval,slab,point,placement};
    }
    function between(a,b,t) {return [a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];}
    const nativeFloor=make("ピア58の三角の広場と北の橋",897,365,-37.6,2.35,88,25);
    function mappedEdge(a,b,spacing){
      const count=Math.ceil(Math.hypot(a[0]-b[0],a[1]-b[1])/spacing)||1;
      return Array.from({length:count},(_,i)=>pierPoint(...between(a,b,i/count)));
    }
    const floor={
      slab(poly,bottom,top,mat){nativeFloor.slab(poly.flatMap((a,i)=>mappedEdge(a,poly[(i+1)%poly.length],10)),bottom,top,mat);},
      line(a,b,r,mat){
        const count=Math.max(1,Math.ceil(Math.hypot(a[0]-b[0],a[1]-b[1])/12));
        let p=[...pierPoint(a[0],a[1]),a[2]];
        for(let i=1;i<=count;i++){
          const t=i/count,q=[...pierPoint(...between(a,b,t)),a[2]+(b[2]-a[2])*t];
          nativeFloor.line(p,q,r,mat);p=q;
        }
      },
      block(u,v,...args){nativeFloor.block(...pierPoint(u,v),...args);},
      oval(u,v,...args){nativeFloor.oval(...pierPoint(u,v),...args);},
    };
    floor.slab(deck,-4,.2,"iv");
    floor.slab(north,-3.65,.45,"ash");
    const southEnd=[932,963,1000,1035,1065,1087];
    floor.slab([...southEnd.map(u=>[u,shoreLine(u)-5]),...southEnd.slice().reverse().map(u=>[u,shoreLine(u)+8])],-4,.2,"iv");
    const bridgeAxis=[[778,266.5],[784,274.2],[792.6,283.7],[800.9,292.5],[810,301.9],[821.1,312.5],[830,316.4]];
    const left=[],right=[];
    for(let i=0;i<bridgeAxis.length;i++){
      const a=bridgeAxis[Math.max(0,i-1)],b=bridgeAxis[Math.min(bridgeAxis.length-1,i+1)];
      const l=Math.hypot(b[0]-a[0],b[1]-a[1]),du=(a[1]-b[1])*3/l,dv=(b[0]-a[0])*3/l;
      left.push([bridgeAxis[i][0]+du,bridgeAxis[i][1]+dv]);right.push([bridgeAxis[i][0]-du,bridgeAxis[i][1]-dv]);
    }
    floor.slab([...left,...right.reverse()],-3.65,.45,"ash");
    floor.slab(play,-2.6,1.75,"sky");
    floor.slab(grove,-2.6,1.75,"tea");
    floor.slab(lawn,-2.6,4.3,"moss");
    floor.slab(pool,-2.6,3.1,"sea");
    for(let i=0;i<pool.length;i++) floor.line([...pool[i],3.2],[...pool[(i+1)%pool.length],3.2],1.6,"ash");
    // The accessible path from the grove rises gently to the upper lawn.
    for(let i=0;i<7;i++){
      const a=between(lawn[0],lawn[3],i/7),b=between(lawn[0],lawn[3],(i+1)/7);
      floor.slab([[a[0]+8,a[1]-12],[b[0]+8,b[1]-12],b,a],.1,1.95+i*.31,"ash");
    }
    for(const [a,b,z] of [[lawn[0],lawn[1],3.1],[lawn[2],lawn[3],3.1]]) {
      floor.line([...a,z],[...b,z],1.75,"ash");
      for(let i=0;i<14;i++) {
        const t=(i+.5)/14,[x,y]=between(a,b,t);
        floor.oval(x+3,y+.4,4.3,2.1,2.6,1.7,i%3===0?"lime":"moss");
      }
    }
    // Steel piles stop at the waterline; the north span leaves the shallow-water opening clear.
    function edge(a,b,{piles=false,rail=false,spacing=22}={}) {
      const n=Math.max(1,Math.ceil(Math.hypot(a[0]-b[0],a[1]-b[1])/spacing));
      if(rail){
        floor.line([...a,7.3],[...b,7.3],.95,"steel");
        floor.line([...a,3.7],[...b,3.7],.54,"ash");
      }
      for(let i=0;i<=n;i++) {
        const p=between(a,b,i/n);
        if(piles && (i%2===0 || i===n)){
          floor.line([...p,-29],[...p,-4],2.15,"ink");
          floor.block(...p,-5.4,3.1,2.85,1.6,"slate");
        }
        if(rail)floor.line([...p,.1],[...p,7.5],.66,"steel");
      }
    }
    edge(deck[7],deck[0],{piles:true,rail:true});
    edge(deck[6],deck[7],{piles:true,rail:true});
    for(let i=1;i<=3;i++)edge(deck[i],deck[i+1],{rail:true,spacing:15});
    edge(north[0],north[2],{rail:true,spacing:14});
    // Lines on the plaza recall the bathymetric and marine-life inlays.
    for(let i=0;i<7;i++){
      const p=between([931,284],[898,335],i/7);
      floor.line([...p,1.12],[p[0]+8.2,p[1]+8.4,1.12],.65,"clay");
    }

    function rigid(label,cu,cv,base,size,radius,height){
      const [U,V]=pierPoint(cu,cv), actual=make(label,U,V,base,size,radius,height);
      const site=(a,b,z)=>[U+a-cu,V+b-cv,z];
      return {
        placement:actual.placement,point:(a,b,z)=>actual.point(...site(a,b,z)),
        line:(a,b,r,mat)=>actual.line(site(...a),site(...b),r,mat),
        oval:(a,b,z,...args)=>actual.oval(...site(a,b,z),...args),
        block:(a,b,z,...args)=>actual.block(...site(a,b,z),...args),
      };
    }
    const tower=rigid("クラゲの木組み遊具とチューブ滑り台",846,319,0,1.04,36,46);
    const jelly=[844.6,316.8];
    const ring=(angle,r,z)=>[jelly[0]+Math.cos(angle)*r,jelly[1]+Math.sin(angle)*r*.86,z];
    // The lower tentacles are open. Boards, hoop bands and vertical battens form the bell.
    for(let i=0;i<10;i++){
      const a=i*Math.PI/5,A=ring(a,11,18),B=ring(a+.05,10,26),C=ring(a,5.8,30.9);
      tower.line(A,B,1.22,i%3===0?"wood":"tan");tower.line(B,C,1.18,"tan");
      tower.line(A,ring(a+Math.PI/5,11,18),1.12,"tea");
      tower.line(B,ring(a+Math.PI/5+.05,10,26),.86,"steel");
      if(i%2===0) {
        const t=ring(a+.21,12.9,8.6),f=ring(a+.36,16.5,1.6);
        tower.line(A,t,1.55,"wood");tower.line(t,f,1.45,"tan");
      } else tower.line(ring(a,7.4,17),ring(a-.27,8.3,5.2),.55,"red");
    }
    tower.oval(...jelly,23.9,8.9,7.6,5.55,"ink");
    tower.oval(...jelly,30.55,6.1,5.3,1.66,"iv");
    const slide=[[849,316,18.7],[853,314,17],[857,314,11.2],[860,316,6],[864.2,319,2.35]];
    for(let i=1;i<slide.length;i++)tower.line(slide[i-1],slide[i],2.28,i%2?"iv":"steel");
    tower.line([856.5,314.2,1.4],[856.5,314.2,10.3],.82,"steel");
    for(const [u,v,h] of [[872,326,13.3],[878.8,319.3,11.9],[868.5,333.7,8.5]]) {
      tower.line([u,v,1.5],[u-.8,v+.5,h*.57],.9,"lime");
      tower.line([u-.8,v+.5,h*.57],[u+1.85,v+.1,h],.95,"moss");
    }

    const furn=make("ニレの木陰と海を望むベンチ",...pierPoint(970,361),0,2.15,55,19);
    for(const [a,b,k] of [[1033,319,0],[1027,313,1],[1018,308,2],[1026,332,1],[1017,325,0],[1008,322,2]]) {
      const [u,v]=pierPoint(a,b);
      const h=12.2+k;
      furn.line([u,v,1.2],[u+.35,v,h],.98,"wood");
      for(const [du,dv,dz,rad] of [[-2,-.3,-.2,3.8],[1,2.8,1.2,4.3],[1.3,-2.5,2.4,3.4],[-.6,.8,4.6,3.5]])
        furn.oval(u+du,v+dv,h+dz,rad,rad*.9,rad*1.13,k===1&&dv>0?"lime":"moss");
    }
    for(const [first,last] of [[[932,402],[924,395]],[[920.3,392.5],[912,385]],[[910,383],[902.3,376.3]],
        [[1020,338],[1007.2,330]],[[1035,320],[1030.2,328]]]) {
      const a=pierPoint(...first),b=pierPoint(...last);
      for(const t of [.2,.8]){const p=between(a,b,t);furn.block(...p,1.52,1.13,1.2,1.52,"slate");}
      furn.line([...a,3.2],[...b,3.2],1.55,"wood");
    }

    const fountain=rigid("ウォーターフロント・ファウンテンの青銅と水",1049,289,2.8,1,27,26);
    for(const [u,v,w,d,h] of [[1046,290,3.2,3.4,12.6],[1052,286.3,3.2,3,9.5],[1042.3,285.8,3,2.2,6.9]]) {
      fountain.block(u,v,3+h/2,w,d,h/2,"ink");
      fountain.block(u+1,v-.3,3+h,w+1.8,d+.95,1.17,"sea");
      fountain.block(u-.2,v,4.5,w+1.5,d+1.5,1.3,"slate");
      fountain.line([u-w*.4,v-d,3.7],[u-w*.4,v-d,2.9+h],.59,"steel");
    }
    const streams=[[[1048.5,287.1,16.4],[1050.4,286.7,15.8],[1050.4,286.7,8.5],[1052.3,285.8,7.6],[1052.6,285.6,3.3]],
      [[1054.5,283.5,13],[1056,283.2,12.2],[1056,283.2,3.3]],
      [[1043.7,283.7,10.1],[1045.5,283.1,9.2],[1045.5,283.1,3.3]]];
    for(const path of streams)for(let i=1;i<path.length;i++)fountain.line(path[i-1],path[i],.61,"ice");
    fountain.placement[4]={type:"waterfall",width:1.03,paths:streams.map(path=>path.map(p=>fountain.point(...p)))};
    return {assets,props};
  })();

  function palette(renderer,colors) {
    const output=[0];
    for(const [name,ramp] of Object.entries(colors)) {
      const top=Math.max(...renderer.sculpt(`b 0 0 1 1 1 1 0 ${name}`).data);
      ramp.forEach((hex,index)=>{
        const rgb=Number.parseInt(hex.slice(1),16);
        output[top-2+index]=(0xff000000 | (rgb&255)<<16 | rgb&0xff00 | rgb>>>16)>>>0;
      });
    }
    return output;
  }

  function sceneryFrames(renderer,defaults,assets) {
    const detailed=new Map(assets.filter(asset=>asset.colors || asset.bounds).map(asset=>[asset.label,{
      recipe:asset.parts.join(";"),bounds:asset.bounds,surface:asset.surface,shadow:asset.shadow,
      colors:asset.colors && palette(renderer,asset.colors),frames:new Map(),volumes:new Map(),
    }]));
    return (label,angle,projectedSize,stretch=1)=>{
      const asset=detailed.get(label);
      if(!asset) return defaults(label,angle,projectedSize,stretch);
      const resolution=Math.max(.125,Math.min(1,Math.round(projectedSize/1.8*8)/8));
      const shapeKey=`${resolution}/${stretch}`;
      const key=`${shapeKey}/${angle}`;
      if(!asset.frames.has(key)) {
        if(!asset.volumes.has(shapeKey)) asset.volumes.set(shapeKey,renderer.sculpt(asset.recipe,resolution,stretch,asset.bounds));
        const volume=asset.volumes.get(shapeKey);
        const canvas=document.createElement("canvas");
        const depth=renderer.drawStack(canvas,{...volume,pixelColors:asset.colors},angle,{depth:true,surface:asset.surface});
        const pixels=canvas.getContext("2d").getImageData(0,0,canvas.width,canvas.height).data;
        // 深度を持たない接地影を除き、深度のある主線を残す。
        if(asset.shadow===false) for(let i=0;i<depth.length;i++) {
          if(!Number.isFinite(depth[i])) pixels[i*4+3]=0;
        }
        asset.frames.set(key,{canvas,depth,pixels,resolution,angle,x:volume.frameHalf,y:volume.floor});
      }
      return asset.frames.get(key);
    };
  }

  const parts=[washingtonTerrain,washingtonWalk,washingtonPiers,washingtonPier58];
  const terrain=washingtonTerrain.terrain;
  const assets=parts.flatMap(section=>section.assets ?? []);
  const props=parts.flatMap(section=>section.props ?? []);

  registerRegionalField({
    country:"usa",id:53,key:"washington",place:"ワシントン州",name:"シアトル水族館とウォーターフロント",
    site:"シアトル、エリオット湾岸",landmark:"水族館オーシャン・パビリオン南面の主玄関",
    description:"青いガラスとイエローシダーの板をまとった水族館。南の主玄関から護岸に沿う舗装広場へ出る。背後のサリッシュ・ステップスは庭のある屋上へ上り、高架歩道が車道を越えてパイク・プレイス・マーケットへ続く。湾側には旧館の長い桟橋、南のピア58にクラゲ遊具と青銅の噴水がある。",
    sources:[
      ["シアトル水族館・南玄関の写真","https://www.seattleaquarium.org/wp-content/uploads/2024/12/Visit-OP-enterance.webp"],
      ["シアトル水族館・庇の水槽窓と屋上の竣工写真","https://www.seattleaquarium.org/wp-content/uploads/2025/06/2024-Seattle-Aquarium-Annual-Report.pdf#page=12"],
      ["シアトル市・中央の主玄関と湾岸の平面","https://www.seattle.gov/Documents/Departments/OPCD/DesignCommission/Waterfront%E2%80%93OverlookWalk/SeattleDesignCommission-2020.08.20OceanPavilion_Presentation_DRAFT.pdf#page=56"],
      ["シアトル市・屋上と高架歩道の高さ","https://www.seattle.gov/Documents/Departments/OPCD/DesignCommission/Waterfront%E2%80%93OverlookWalk/SeattleDesignCommission-2020.08.20OceanPavilion_Presentation_DRAFT.pdf#page=14"],
      ["水族館の旧館と桟橋","https://www.seattleaquarium.org/visit/plan-your-visit/aquarium-map/"],
      ["シアトル市・ピア58の供用時の写真","https://parkways.seattle.gov/2025/07/10/same-location-new-pier-pier-58-opening-july-25/"],
      ["シアトル市・ピア58の橋と開口の配置","https://www.seattle.gov/Documents/Departments/OPCD/DesignCommission/Waterfront_Pier58/SeattleDesignCommission-2021.07.15_WaterfrontPier58_presentationDRAFT.pdf#page=18"],
      ["キング郡・2025年の正射写真","https://gismaps.kingcounty.gov/arcgis/rest/services/BaseMaps/KingCo_Aerial_2025/MapServer"],
      ["米国地質調査所・シアトルの1m地表標高","https://prd-tnm.s3.amazonaws.com/StagedProducts/Elevation/1m/Projects/WA_KingCounty_2021_B21/TIFF/USGS_1M_10_x54y528_WA_KingCounty_2021_B21.tif"],
    ],
    terrain,fort:washingtonPavilion.parts,fortScale:washingtonPavilion.unit,
    build(art,{renderer,model,sceneryFrame,heading}) {
      const ground=terrain.build(renderer,art.camera);
      let baseZ;
      const placementGround={...ground,elevation(u,v) {return baseZ ?? ground.elevation(u,v);}};
      const scenery=createFieldScenery(placementGround,sceneryFrames(renderer,sceneryFrame,assets),terrain.color,art.camera.pitch);
      for(const asset of assets) model(asset.label,asset.parts,asset.angle ?? heading,asset.surface);
      for(const prop of props) {
        for(const [u,v,size,angle=prop.angle ?? heading,motion=prop.motion,stretch,z] of prop.at) {
          baseZ=z;
          scenery.place(prop.label,u,v,size,angle,motion,stretch);
        }
      }
      baseZ=undefined;
      const motions=parts.flatMap(section=>section.createMotion ? [section.createMotion(ground,art.camera)] : []);
      return {...scenery,name:this.name,description:this.description,terrain:ground,
        hasMotion:motions.length>0 || scenery.hasMotion,
        paintMotion(ctx,scene,seconds) {
          for(const motion of motions) motion(ctx,scene,seconds);
          scenery.paintMotion(ctx,scene,seconds);
        },
        drawEnemyFort:washingtonPavilion.stamp(renderer,art.camera,palette),
      };
    },
  });

})();
