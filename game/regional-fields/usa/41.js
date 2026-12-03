"use strict";

(() => {
  const {lodgeScale, lodgePivot, lodgeBounds, lodgeColors, multnomahLodge} = (() => {
    const lodgeScale = 2.25;
    const lodgePivot = [12, 0];
    const lodgeBounds = {radius:70,height:42};

    const lodgeColors = {
      ink:["#20282b","#30393a","#434846"],
      deep:["#36383b","#484b4d","#5c5d59"],
      slate:["#47484a","#5b5e5f","#717271"],
      ash:["#797971","#9b9990","#b2b0a6"],
      iv:["#b8b3a4","#d8d3bf","#f0eddf"],
      steel:["#444d4d","#54645e","#74817a"],
      sea:["#293a38","#425954","#59746e"],
      ice:["#687573","#8b9a92","#b1bdb3"],
      wood:["#443c35","#66564b","#837268"],
      tan:["#655c4d","#887b64","#aa9b80"],
      tea:["#504538","#70604a","#947c5a"],
      clay:["#665149","#8b695a","#a98a74"],
      moss:["#384036","#51584a","#666c58"],
      red:["#694733","#8b5a3d","#ac7a56"],
      gold:["#8d704e","#b38f60","#ddbd89"],
      berry:["#181b1b","#222727","#30332e"],
    };

    function multnomahLodge() {
      const pieces = [];
      const q = n => Number(n.toFixed(4));
      const vertical = .89;
      const local = (u,v,z) => [(lodgePivot[1]-v)/lodgeScale,(u-lodgePivot[0])/lodgeScale,z*vertical/lodgeScale].map(q);
      const size = n => q(n/lodgeScale);
      const stone = (u0,u1,v0,v1,z0,z1,pigment,round=0) => {
        const center = local((u0+u1)/2,(v0+v1)/2,(z0+z1)/2);
        const half = [(v1-v0)/2,(u1-u0)/2,(z1-z0)*vertical/2,round].map(size);
        pieces.push(`b ${center.join(" ")} ${half.join(" ")} ${pigment}`);
      };
      const bar = (p,q,r,pigment) => pieces.push(`l ${local(...p).join(" ")} ${local(...q).join(" ")} ${size(r)} ${pigment}`);
      const rock = (u,v,z,ru,rv,rz,pigment) => pieces.push(`e ${local(u,v,z).join(" ")} ${[size(rv),size(ru),size(rz)].join(" ")} ${pigment}`);
      const hash = (x,z) => ((Math.imul(x+7919,1327217885)^Math.imul(z+78901,1610612741))>>>0)/4294967296;

      function masonry(face,start,end,base,top,side=false) {
        const chips=["slate","deep","wood","deep","slate","clay","tan","deep","slate"];
        for(let row=0,z=base+2.1;z<top-1.6;row++,z+=3.88) {
          let h=start+2.8+(row%2)*2;
          for(let n=0;h<end-2;n++) {
            const tone=chips[Math.floor(hash(n,row+Math.round(face))*chips.length)];
            const radius=2.01+hash(row,n+5)*2.63;
            const height=.94+hash(n-12,row+9)*.85;
            const level=z+(hash(n,row)-.5)*1.4;
            if (side) rock(h,face+.09,level,Math.min(radius,end-h),1.34,height,tone);
            else rock(face+.10,h,level,1.35,Math.min(radius,end-h),height,tone);
            h+=radius*1.65+1.18+hash(n+7,row)*1.34;
          }
        }
      }

      function roof(u0,u1,v0,v1,eave,ridge,hip=0,ridgePosition=.46) {
        const axis=u0+(u1-u0)*ridgePosition;
        const pitch=(u,z)=>u+(axis-u)*(z-eave)/(ridge-eave);
        for(let tier=0,z=eave; z<ridge; tier++,z+=1.58) {
          const t=(z-eave)/(ridge-eave), end=Math.min(ridge,z+1.75), ends=hip*t;
          stone(pitch(u0,z),pitch(u1,z),v0+ends,v1-ends,z,end,tier%13===4?"steel":"slate");
        }
        bar([axis,v0+hip,ridge],[axis,v1-hip,ridge],1.33,"deep");
        bar([u1,v0,eave],[u1,v1,eave],1.26,"deep");
        for (const [front,edge] of [[u0,v0],[u0,v1],[u1,v0],[u1,v1]]) {
          const tip=edge+(edge===v0?hip:-hip);
          bar([front,edge,eave],[axis,tip,ridge],.95,"steel");
        }
        // Staggered edges on the north shingles, small groups share the same course.
        for(let row=0,z=eave+3.2;z<ridge-2.9;row++,z+=3.4) {
          const du=pitch(u1,z)+.32, inset=hip*(z-eave)/(ridge-eave);
          for(let n=0,v=v0+inset+4+(row%2)*4.7;v<v1-inset-5;n++,v+=8.8) {
            if(hash(n,row)>.30) bar([du,v,z],[du,v+4.5+hash(row,n)*2.3,z],.67,hash(row+5,n)>.69?"moss":"deep");
          }
        }
      }

      // Lower east wing, main hall and the perpendicular west wing.
      stone(-23,72.4,-102,73,0,43.5,"ash",1.4);
      stone(-37,70,-145,-91,0,44.5,"ash",1.3);
      stone(-7,66.4,65,139,0,31,"ash",1.2);
      stone(-32,44,112,143,0,25,"ash",1.25);
      stone(-54,-18,-73,48,0,26,"ash",1.3);
      stone(-51,-16,-95,-64,0,18,"wood",1.1);
      masonry(72.4,-101,72,0,43);
      masonry(70,-144,-95,0,43);
      masonry(66.4,67,138,0,31);
      masonry(139,-5,65,0,31,true);
      masonry(143,-31,42,0,24,true);
      masonry(48,-51,-20,4,25,true);
      roof(-26,75,-106,76,42.2,70.3);
      roof(-12,68,64,144,29.7,47.5,15);
      roof(-38,72,-146,-90,43,59.9,3,.57);
      roof(-35,44,109,146,24.7,38.7,7);
      roof(-56,-15,-77,51,24.8,37.5,8);

      // The west stair projection has a high cross-gable facing the county road.
      for(let z=37;z<60;z+=1.65) {
        const w=Math.max(1,(61-z)*1.11);
        stone(13,71.5,-112-w,-112+w,z,z+1.9,"moss");
      }
      for(const side of [-1,1]) bar([71.9,-112+side*27,36.8],[71.9,-112,61.3],1.28,"steel");
      bar([15,-112,60.8],[72,-112,60.8],1.15,"slate");

      // Shared form for the sandstone surrounds cut into the dark fieldstone.
      function arch(v,u,half,spring,ground,rise,depth,band=3.25) {
        const cap = a => [u,v+half*Math.cos(a),spring+rise*Math.sin(a)];
        const dx=1.48;
        for(let z=ground;z<spring+rise;z+=dx) {
          const f=z<=spring?1:Math.sqrt(Math.max(0,1-((z-spring)/rise)**2));
          if(f>.07) stone(u-depth,u+2.2,v-half*f,v+half*f,z,z+dx+.15,"void");
        }
        for(let i=0;i<10;i++) {
          const a=i*Math.PI/10,b=(i+1)*Math.PI/10;
          const mid=(a+b)*.5, vd=band*.35*Math.cos(mid),zd=band*.35*Math.sin(mid);
          const p=cap(a+.009),n=cap(b-.009);
          bar([p[0],p[1]+vd,p[2]+zd],[n[0],n[1]+vd,n[2]+zd],band*.55,i===4||i===5?"iv":"ash");
        }
        for(const side of [-1,1]) {
          for(let z=ground;z<spring-.1;z+=4.05) {
            const center=v+side*(half+band*.45);
            stone(u-1.8,u+1.1,center-band*.53,center+band*.53,z,Math.min(spring,z+3.66),"ash",.19);
          }
        }
      }

      function northGlass(u,v,width,bottom,top,white="iv",crossbar=true) {
        const snapV=n=>Math.round(n/lodgeScale)*lodgeScale;
        const snapZ=n=>Math.round(n*vertical/lodgeScale)*lodgeScale/vertical;
        stone(u-5.7,u+2.2,v-width/2,v+width/2,bottom,top,"sea");
        for (const z of [snapZ(bottom+.45),snapZ(top-.45)]) {
          stone(u-1.0,u+1.95,v-width/2,v+width/2,z-.52,z+.52,white);
        }
        for(const offset of [-.46,0,.46]) {
          const edge=snapV(v+width*offset);
          stone(u-1.0,u+2.22,edge-.67,edge+.67,bottom,top,white);
        }
        const middle=snapZ(bottom+(top-bottom)*.48);
        if(crossbar) stone(u-1.11,u+2.1,v-width*.48,v+width*.48,middle-.48,middle+.48,white);
        bar([u+.2,v-width*.27,top-2],[u+.2,v-width*.15,middle+1.45],.67,"ice");
      }

      // Beside the open shop door, both former openings have wooden panels and raised window sills.
      for (const v of [-37,37]) {
        arch(v,72.8,12.7,15.8,.02,8.2,12.7);
        stone(66.4,72.5,v-11.2,v+11.2,0,7.1,"wood",.38);
        northGlass(71.5,v,20,7.1,19.7,"ice");
        stone(70.8,74,v-10.9,v+10.9,5.4,7.3,"ash");
      }
      arch(0,72.9,14.2,16,0,9.2,14.2,3.3);
      stone(50.3,65.6,-13.7,13.7,1.8,24.2,"berry");
      stone(55.4,60.1,-10.5,10.5,20.7,22.2,"wood");
      // The glazed leaves stand open toward the interior and expose the dark opening down to the paving.
      for(const side of [-1,1]) {
        const edge=side*11.4, inner=side*6.5;
        bar([69,edge,2.1],[69,edge,19.4],1.14,"iv");
        bar([63,inner,1.9],[63,inner,18.3],.86,"tan");
        bar([63,inner,19.2],[69,edge,19.2],.78,"iv");
        bar([63,inner,8.5],[69,edge,9.1],.65,"tan");
        bar([65.8,side*9.4,9.2],[65.8,side*9.4,16.2],.68,"steel");
        stone(66.4,68.1,edge-1.25,edge+1.25,8.9,11.6,"gold");
      }
      stone(61,76,-11.6,11.6,0,3.6,"void");
      stone(71.5,75.4,-15.1,15.1,25.5,29.2,"ink");
      for(const [v,half] of [[-7.2,1.45],[-2.8,1.25],[1.4,1.39],[6.1,1.48]]) {
        stone(73.1,75.9,v-half,v+half,26.1,28.15,"gold");
      }

      // Three white dining bays below the long sloping dormer.
      const bayV=[-38.5,-3,32.5];
      stone(69,78.0,-54.4,48.3,27.6,30.9,"iv");
      for(const v of bayV) {
        stone(67,76.2,v-15.4,v+15.4,30,44,"iv",.38);
        northGlass(78.25,v,26.2,33.25,43.2,"iv",false);
        for(let offset=-10.5;offset<=10.5;offset+=3.5) {
          stone(76.1,78,v+offset-.47,v+offset+.47,29.6,33.3,"iv");
        }
        stone(75.7,79.1,v-15.6,v+15.6,32.2,33.5,"iv");
      }
      for(let z=43;z<=51.4;z+=1.48) {
        const trim=(z-43)*1.55;
        stone(51,80-trim,-55.3,49.5,z,z+1.67,"slate");
      }
      bar([79.3,-55.5,43.15],[79.3,49.9,43.15],.77,"deep");
      arch(61,70,6.4,32,23.8,5.15,7.6,2.1);
      northGlass(65.6,61,10.3,24.6,33.6);

      // The two snack-bar openings sit under a shallow dormer at the east end.
      for(const v of [91,121]) {
        arch(v,66.2,9.65,9.4,0,6.5,10,2.3);
        stone(55.2,57,v-8.5,v+8.5,0,12.5,"deep");
        stone(57,65,v-8.7,v+8.7,6.6,8.35,"wood",.3);
      }
      northGlass(66.4,110,27,23.2,30.4);
      for(let z=29.5;z<37.8;z+=1.5) stone(45,70-(z-29.5)*1.4,93,128,z,z+1.7,"steel");
      bar([68.8,92.5,29.6],[68.8,128.2,29.6],1.2,"deep");

      // West stair is an independent opening; the threshold of the gift shop remains level.
      arch(-121,70,11,18,1,8.7,17,3);
      stone(48,57.9,-131.2,-110.8,1,22.5,"ink");
      northGlass(56.8,-121,12.8,13.5,22.7,"tan");
      for(let i=0;i<7;i++) stone(74-i*2.25,76.1-i*2.25,-130.3,-111.9,0,1.18+i*1.69,"clay");
      for(const v of [-130.3,-111.9]) {
        bar([75.3,v,4.2],[59.2,v,16.0],.61,"ink");
        for(const [u,z] of [[75.2,1.7],[68,6.4],[60.1,12]]) bar([u,v,z],[u,v,z+3.6],.57,"ink");
      }
      for(const [u,z,w] of [[63,47,19.5],[47,54.8,20.2]]) {
        northGlass(u,-126,w,z-4.4,z,"iv");
        for(let n=0;n<3;n++) stone(u-11,u+1.4-n*2.2,-137,-114,z+.15+n*1.42,z+1.85+n*1.42,"slate");
      }

      // East wall panes and the recessed side door under the gable above the terrace.
      for(const [u,z,h] of [[51,12,11.5],[33,11,10.2],[14,14.5,10.7],[-12,10,10.7]]) {
        const v=u>34?139.5:143.8;
        stone(u-4.85,u+4.85,v-.6,v+.58,z,z+h,"sea",.36);
        for(const x of [u-4.4,u,u+4.4]) stone(x-.53,x+.53,v+.43,v+1.11,z,z+h,"iv");
        for(const y of [z,z+h*.51,z+h]) stone(u-4.42,u+4.42,v+.46,v+1.22,y-.56,y+.61,"iv");
        stone(u-5.65,u+5.65,v-.2,v+1.8,z-1.53,z-.47,"ash");
      }
      stone(34,44,138.2,141.2,0,16,"deep",.6);
      for (const u of [32.9,45.1]) stone(u-.82,u+.82,139.3,141.8,0,16.4,"ash");
      stone(32.2,45.6,139.6,142.6,16.1,18.5,"ash",.73);
      stone(38.5,39.3,141.1,142.2,6.4,7.8,"tan");

      // Three boulder chimneys; the caps are shallow copper shields.
      for(const [u,v,bottom,top,halfU,halfV] of [[39,-82,38,72.5,6.8,8.0],[2,54,47,72,5.15,5.5],[20,113,27.8,53.1,4.25,4.45]]) {
        stone(u-halfU,u+halfU,v-halfV,v+halfV,bottom,top,"ash",.55);
        masonry(u+halfU,v-halfV,v+halfV,bottom,top);
        masonry(v+halfV,u-halfU,u+halfU,bottom,top,true);
        stone(u-halfU-1.1,u+halfU+1.1,v-halfV-1.5,v+halfV+1.5,top-1.28,top+.92,"wood");
        stone(u-halfU,u+halfU,v-halfV-.85,v+halfV+.85,top+.61,top+1.83,"moss");
        for(const vSign of [-1,1]) bar([u-halfU,v+vSign*(halfV+.45),top+.43],[u+halfU,v+vSign*halfV,top+1.82],.57,"tea");
      }
      return pieces;
    }
    return {lodgeScale, lodgePivot, lodgeBounds, lodgeColors, multnomahLodge};
  })();
  const {terrain, terrainAssets, terrainProps} = (() => {
    const heading=309, radians=heading*Math.PI/180;
    const sine=Math.sin(radians), cosine=Math.cos(radians);
    const cell=3.5, court=19;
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
    function pointField(u,v,z=0) {
      return [-(u-500)*sine-v*cosine,((u-500)*cosine-v*sine)*.44-z];
    }

    const colors={
      soil:"#80745e", leafLitter:"#6b6f51", grass:"#778662", bankGreen:"#64805e", woods:"#536b4d", moss:"#677557",
      basalt:"#666b63", basaltPale:"#777a6f", basaltDark:"#4b514b", basaltWet:"#394b45", stone:"#8c8877", gravel:"#958f79",
      plaza:"#b5ae9f", plazaJoint:"#a7a195", plazaWorn:"#bcb6aa", plazaApron:"#aeaea3", sillPaving:"#cec4b1",
      entryFlag:"#a8a69f", entryFlagPale:"#b4aea3", entryFlagCool:"#9fa5a2", entryMortar:"#bdb7aa",
      terrace:"#b8a58d", terraceJoint:"#a6927c", planterSoil:"#6b5c46",
      steps:"#aea28c", stepEdge:"#827c6d", trail:"#b9a88b", pathEdge:"#948a72", curb:"#aaa599",
      road:"#6b6d69", parking:"#777973", stripe:"#c8c6b4", roadYellow:"#bcac77", roadBorder:"#c1bcb1", roadGutter:"#9b9d95",
      feedWater:"#5a7d73", upperWater:"#567773", upperDeep:"#415c58", lowerWater:"#587f78", lowerDeep:"#3f625e",
      creekWater:"#5a7b79", creekShallow:"#5e7771", creekDeep:"#486767", wetStone:"#5d665c", wetBank:"#67745b",
    };
    const waterMaterials=["feedWater","upperWater","upperDeep","lowerWater","lowerDeep","creekWater","creekShallow","creekDeep"];
    const walkableMaterials=["ground","plaza","plazaJoint","plazaWorn","plazaApron","sillPaving","entryFlag","entryFlagPale",
      "entryFlagCool","entryMortar","terrace","terraceJoint","steps","stepEdge","trail","pathEdge","curb","road","parking",
      "stripe","roadYellow","roadBorder","roadGutter","gravel"];
    const allowed=new Set(walkableMaterials);

    // The 3DEP contours and the 2024 orthophoto set the west and east shoulders of the gorge.
    // v, toe u, toe elevation, profile width, crest elevation. The recessed falls use closer measurements below.
    const profile=[[-1110,-690,-12,193,158],[-818,-560,-7,174,153],[-627,-450,-5,146,145],[-447,-353,4,133,127],
      [-296,-263,4,106,111],[-164,-191,5,85,99],[-40,-153,7,75,103],[51,-127,9,64,110],
      [103,-105,14,57,127],[142,-86,18,54,132],[169,-79,19,38,137],[198,-77,20,34,137],
      [230,-80,19,42,133],[270,-82,18,55,134],[323,-109,18,72,145],[379,-158,17,108,147],
      [480,-221,19,120,156],[607,-294,19,139,161],[781,-390,23,155,170],[1090,-585,25,188,176]];
    const layers=[[0,0],[.14,.08],[.21,.17],[.43,.29],[.49,.39],[.66,.51],[.72,.62],[.85,.76],[.89,.87],[1,1]];

    function intervalAt(rows,x) {
      const capped=clamp(x,rows[0][0],rows.at(-1)[0]);
      let i=1;
      while(i<rows.length-1 && capped>rows[i][0])i++;
      const a=rows[i-1], b=rows[i], f=(capped-a[0])/(b[0]-a[0]);
      return {a,b,f};
    }
    function valueAt(rows,x) {
      const {a,b,f}=intervalAt(rows,x);
      return mix(a[1],b[1],f);
    }
    function smoothed(a,b,c,d,i,t) {
      return b[i]+.5*t*(c[i]-a[i]+t*(2*a[i]-5*b[i]+4*c[i]-d[i]+t*(-a[i]+3*b[i]-3*c[i]+d[i])));
    }
    function curve(points,step=19) {
      const result=[points[0]];
      for(let i=0;i<points.length-1;i++) {
        const [a,b,c,d]=[points[Math.max(0,i-1)],points[i],points[i+1],points[Math.min(i+2,points.length-1)]];
        const count=Math.ceil(Math.hypot(c[0]-b[0],c[1]-b[1])/step);
        for(let j=1;j<=count;j++) {
          const t=j/count;
          result.push([smoothed(a,b,c,d,0,t),smoothed(a,b,c,d,1,t),mix(b[2],c[2],t),mix(b[3]??0,c[3]??0,t)]);
        }
      }
      return result;
    }
    function nearestPath(points,reach) {
      const bins=new Map(), span=72;
      for(let i=1;i<points.length;i++) {
        const [u,v,z,w=0]=points[i-1], [a,b,h,x=0]=points[i];
        const du=a-u,dv=b-v, length=Math.hypot(du,dv);
        const segment={u,v,z,w,du,dv,length,dz:h-z,dw:x-w};
        for(let r=Math.floor((Math.min(a,u)-reach)/span);r<=Math.floor((Math.max(a,u)+reach)/span);r++) {
          for(let c=Math.floor((Math.min(b,v)-reach)/span);c<=Math.floor((Math.max(b,v)+reach)/span);c++) {
            const key=r*128+c;
            if(!bins.has(key))bins.set(key,[]);
            bins.get(key).push(segment);
          }
        }
      }
      return (u,v)=>{
        const group=bins.get(Math.floor(u/span)*128+Math.floor(v/span));
        if(!group)return null;
        let best=reach*reach,result=null;
        for(const s of group) {
          const x=u-s.u,y=v-s.v;
          const t=clamp((x*s.du+y*s.dv)/(s.length*s.length),0,1);
          const distance=(x-s.du*t)**2+(y-s.dv*t)**2;
          if(distance>=best)continue;
          best=distance;
          result={d:Math.sqrt(distance),z:s.z+t*s.dz,w:s.w+t*s.dw,side:(s.du*y-s.dv*x)/s.length};
        }
        return result;
      };
    }

    const feed=[[-145,204,130,4.7],[-132,201,129.3,4.55],[-118,198,128.5,4.55],[-108,197,128,4.8]];
    const mainFall=[[-108,197,128],[-106.2,196.6,113],[-103,194,95],[-99.7,192.6,78],[-96,191,60],[-89.5,190.5,41],[-82,190,23]];
    const splitFall=[[-71,192,22],[-70.4,191.7,17],[-67,190,11],[-63,191.2,1],[-60,192,-7]];
    const upperPool=[-84,190,23,14.8,17.5], lowerPool=[-60,192,-7,19.5,22];
    const overflow=[[-82,190,23,8.5],[-77,191,22.8,8.2],[-71,192,22,7.5]];
    const stream=[[-60,192,-7,11],[-47,204,-8.5,12],[-34,218,-10.6,13],[-16,236,-13,15],
      [152,405,-18,22],[308,475,-23,24],[480,460,-28,25],[660,432,-30,22],[875,375,-32,20],
      [945,318,-33,19],[1007,262,-34,19],[1045,228,-34.5,20],[1060,220,-34.5,20],[1099,211,-37,20],
      [1184,213,-39,18],[1308,232,-43,20],[1500,231,-47,19],[1730,234,-48,16]];
    const creekPath=curve(stream,13), creek=nearestPath(creekPath,76);
    const feeder=nearestPath(feed,21), chute=nearestPath(overflow,16);
    const upperRock=mainFall.map(([u,v,z])=>[u-4.0,z,v]);
    const lowerRock=splitFall.map(([u,v,z])=>[u-3.0,z,v]);
    const rockCross=[[-48,-4.2],[-32,-2],[-19,-1.1],[-12,-1.9],[-7,-2.5],[0,-1.8],
      [7,-2.6],[13,-2.1],[23,-1],[35,-.9],[51,-3.3]];

    function outline(points,edge=4) {
      const uMin=Math.min(...points.map(p=>p[0])),uMax=Math.max(...points.map(p=>p[0]));
      const vMin=Math.min(...points.map(p=>p[1])),vMax=Math.max(...points.map(p=>p[1]));
      const segments=points.map(([a,b],i)=>{
        const [u,v]=points[(i+1)%points.length];
        return {a,b,u,v,du:u-a,dv:v-b,len:(u-a)**2+(v-b)**2};
      });
      return (u,v)=>{
        if(u<=uMin || u>=uMax || v<=vMin || v>=vMax)return 0;
        let inside=false,distance=Infinity;
        for(const s of segments) {
          if((s.b>v)!==(s.v>v) && u<s.a+(v-s.b)*s.du/s.dv)inside=!inside;
          const x=u-s.a,y=v-s.b,t=clamp((x*s.du+y*s.dv)/s.len,0,1);
          distance=Math.min(distance,(x-t*s.du)**2+(y-t*s.dv)**2);
        }
        return inside?ease(Math.sqrt(distance)/edge):0;
      };
    }
    const features=[], zones=[], routes=[];
    function area(material,points,level=null,edge=4) {
      if(material)features.push({shape:"area",points,edge,material,level});
      zones.push({material,level,weight:outline(points,edge)});
    }
    function route(material,anchors,width,rim="pathEdge",shoulder=13,step=14) {
      const points=curve(anchors,step);
      features.push({shape:"line",points,width,edge:2,material});
      const match=nearestPath(points,width+shoulder+4);
      routes.push({match,width,material,rim,shoulder});
      return points;
    }
    const rect=(a,b,c,d)=>[[a,c],[b,c],[b,d],[a,d]];
    const ellipse=(u,v,a,b)=>Array.from({length:32},(_,i)=>[u+a*Math.cos(i*Math.PI/16),v+b*Math.sin(i*Math.PI/16)]);

    // South foundations, retail forecourt, and a continuous dry surface on all ten lanes.
    area(null,[[-121,-224],[61,-325],[968,-356],[1090,-281],[1160,112],[1088,273],[642,278],[300,385],
      [94,318],[-21,247],[-116,153]],0,69);
    area("sillPaving",[[-75,-145],[-44,-183],[16,-208],[136,-191],[172,-132],[165,169],[80,186],
      [26,160],[-72,132]],0,9);
    area("plaza",[[63,-238],[145,-268],[1017,-257],[1080,-219],[1095,-117],[1097,167],[1027,213],
      [914,233],[610,233],[381,259],[168,267],[72,219],[55,166],[55,-185]],0,6);
    const lodgeFlags=outline([[54,-126],[88,-166],[126,-161],[157,-143],[181,-108],[189,-61],
      [195,20],[182,88],[174,124],[141,158],[96,164],[59,141]],10);

    const ramp=[ [140,278,0],[95,258,0],[43,233,1],[1,211,4],[-32,172,8],[-58,153,12] ];
    const stair=[ [111,256,0],[72,217,1],[49,201,2],[26,186,4],[7,174,6],[-17,159,8.5],[-39,146,10.5],[-56,148,12] ];
    const lowerWalk=[[-58,151,12],[-78,143,18],[-101,130,26],[-118,111,30],[-129,90,33],
      [-119,85,34],[-108,98,36],[-92,113,39],[-69,125,41]];
    const eastWalk=[[-69,246,41],[-73,264,41],[-87,284,43],[-98,299,48],[-102,323,55],[-138,337,59],[-167,345,66],[-182,355,70]];
    area("terrace",ellipse(-56,146,22,19),12,4);
    route("terrace",ramp,13.5,"curb",18);
    route("steps",stair,7.6,"stone",13,7);
    route("trail",lowerWalk,6.6,"pathEdge",34,7);
    route("trail",eastWalk,7.1,"pathEdge",24,9);
    area("trail",[[-79,113],[-63,116],[-60,129],[-76,131],[-80,122]],41,3);
    area("trail",[[-80,246],[-63,246],[-63,259],[-75,270],[-82,261]],41,3);

    const patioCorners=[[-61,-13],[-55,-19],[53,-19],[61,-12],[61,12],[53,19],[-53,19],[-61,12]];
    const patio=patioCorners.map(([d,n])=>[245-.65*d+.76*n,325+.76*d+.65*n]);
    const patioSupport=[[-73,-34],[-67,-39],[67,-39],[73,-34],[73,34],[67,39],[-67,39],[-73,34]]
      .map(([d,n])=>[245-.65*d+.76*n,325+.76*d+.65*n]);
    const patioFoot=outline(patioSupport,3.5);
    area(null,patioSupport.map(([u,v])=>[245+(u-245)*1.25,325+(v-325)*1.27]),0,19);
    area("terrace",patio,0,2.7);
    route("terrace",[[209,248,0],[213,270,0],[224,292,0],[234,313,0]],13,"pathEdge",12);
    route("terrace",[[275,301,0],[317,268,0],[376,257,0],[455,248,0],[570,255,0],
      [645,251,0],[713,257,0],[816,244,0],[918,221,0],[970,173,0],[1004,148,0],[1030,137,-1.5],[1052,139,-3]],9.5,"pathEdge",14);
    const planterPad=[[622,222],[696,218],[723,254],[725,322],[705,379],[672,390],[641,379],[633,334]];
    const planterFoot=outline(ellipse(670,307,32,86),3.8);
    const plantSoil=outline(ellipse(670,307,20.4,72.7),1.4);
    area(null,[[594,215],[699,199],[742,249],[742,336],[717,384],[673,398],[628,384],[606,308]],0,15);
    area("plaza",planterPad,0,4);
    area("plaza",ellipse(670,307,29,82),0,1.8);
    area("plaza",rect(685,721,274,313),0,4);

    route("curb",[[108,-259,0],[160,-268,0],[316,-272,0],[465,-274,0],[653,-270,0],[781,-277,0],
      [938,-265,0],[1044,-231,0],[1088,-194,-1]],6.7,"pathEdge",13);
    const westParking=[[126,-275],[168,-302],[275,-340],[380,-341],[506,-350],[572,-345],
      [605,-320],[591,-290],[524,-279],[379,-278],[189,-274]];
    const westStalls=outline([[263,-348],[271,-354],[557,-354],[568,-346],[568,-315],[264,-315]],3.5);
    area(null,[[118,-260],[151,-315],[270,-357],[382,-359],[525,-365],[590,-365],[625,-324],
      [604,-278],[369,-268],[173,-261]],0,18);
    area("parking",westParking,0,5);
    route("parking",[[114,-230,0],[152,-269,0],[206,-299,0],[303,-310,0],[462,-311,0],
      [554,-304,0],[586,-272,0]],10,"road",8);
    area("plaza",rect(332,356,-275,-258),0,2);
    area("plaza",rect(453,477,-281,-263),0,2);
    area("plaza",rect(557,583,245,264),0,2);
    area("plaza",rect(767,796,-286,-267),0,2);

    const highwayWest=[[1161,-1100,-4],[1155,-877,-3.5],[1144,-642,-1],[1148,-381,0],[1147,-159,0],
      [1142,-27,-1],[1130,60,-1.5],[1105,95,-1.7],[1074,130,-2.5],[1060,163,-3]];
    const highwayEast=[[1060,277,-3],[1082,305,-3],[1133,408,-3.5],[1154,508,-5],[1164,673,-7],
      [1152,789,-7],[1176,1020,-9],[1217,1250,-9]];
    const westLane=nearestPath(curve(highwayWest,16),66), eastLane=nearestPath(curve(highwayEast,16),66);
    const northParking=[[1189,-749],[1318,-795],[1324,-182],[1308,-42],[1279,138],[1191,159],[1190,-96]];
    area("parking",northParking,-3.5,12);

    function terrainFloor(u,v,wide,detail) {
      const furrow=(wide-.5)*16+(detail-.5)*4;
      const base=-3.5-26*ease((v-235)/470)-24*ease((u-1045)/625)+furrow;
      const westernFoot=-303-77*ease((u+65)/570)-21*Math.sin((u-117)/160);
      const westernSlope=44*ease((westernFoot-v)/286)-57*ease((-1000-v)/500);
      let z=base+westernSlope;
      let material=wide>.57 ? "woods" : wide>.45 ? "grass" : detail>.62 ? "soil" : "leafLitter";
      if(v>325 && wide>.44)material=wide>.60?"woods":"bankGreen";
      const {a,b,f}=intervalAt(profile,v);
      const toe=mix(a[1],b[1],f)+(wide-.5)*15;
      const width=mix(a[3],b[3],f)+(detail-.5)*11;
      const foot=mix(a[2],b[2],f), top=mix(a[4],b[4],f)+(wide-.5)*21;
      const depth=(toe-u)/width;
      if(depth>-.7) {
        let cliff=foot+(top-foot)*valueAt(layers,depth);
        if(depth>1)cliff=top+(11+(wide-.5)*39)*ease((depth-1)/1.4);
        if(depth>=0)z=Math.max(z,cliff);
        else z=mix(z,Math.max(z,foot),ease((depth+.7)/.7));
        if(depth>0 && depth<1.04)material=detail>.66?"basaltPale":wide<.36?"basaltDark":"basalt";
        if(depth>1.04)material=wide>.33?"woods":"moss";
      }
      // Near the water the cliff is shaped behind the measured descending paths.
      if(u>-150 && u<-54 && v>145 && v<231) {
        const cross=valueAt(rockCross,v-193)+1.8;
        const high=valueAt(upperRock,u-cross), low=valueAt(lowerRock,u-cross);
        const upper=u< -80.8+cross? high : low;
        const inner=1-ease((Math.abs(v-193)-10)/28);
        const bowl=u>-59.5 ? -7 : upper;
        z=mix(z,bowl,inner);
        if(inner>.58)material="basaltWet";
      }
      return {z,material};
    }

    function scaleWater(u,v,pool,jitter) {
      const [a,b,z,ru,rv]=pool;
      const x=(u-a)/ru, y=(v-b)/rv;
      return Math.hypot(x,y)/(1+(jitter-.5)*.12);
    }
    function waterAndRock(u,v,base,wide,detail) {
      let {z,material}=base;
      if(v<144 || v>565 || u< -150)return base;
      const hi=u< -104?feeder(u,v):null;
      if(hi && hi.d<hi.w+5.5 && u<=-106.5) {
        if(hi.d<hi.w) {z=hi.z;material="feedWater";}
        else {z=mix(hi.z+2.8,z,ease((hi.d-hi.w)/5.5));material="basaltWet";}
        return {z,material};
      }
      if(u>=-89 && u<=-70.20 && Math.abs(v-190)<23) {
        const p=scaleWater(u,v,upperPool,wide), run=chute(u,v);
        if((p<1.01&&u>=-86.5+(v-190)*.055)||(run&&run.d<run.w&&u>=-84)) {
          return {z:run&&u>-79? run.z : upperPool[2],material:(p<.70||detail>.5)?"upperWater":"upperDeep"};
        }
        if(p<1.18&&u>=-87) {z=upperPool[2]+2.5;material="wetStone";}
      }
      if(u>=-64 && u<=-39 && Math.abs(v-192)<27) {
        const radius=scaleWater(u,v,lowerPool,detail);
        if(radius<1) return {z:lowerPool[2],material:radius<.69||wide>.58?"lowerWater":"lowerDeep"};
        if(radius<1.20){z=lowerPool[2]+2.4;material="wetStone";}
      }
      const hit=creek(u,v);
      if(hit && u>=-60 && hit.d<hit.w+43) {
        const verge=hit.side<0?11*(1-ease(Math.abs(u-670)/104)):0;
        const bank=hit.d-hit.w+verge;
        if(bank<0) {
          z=hit.z;
          material=bank> -4 ? "creekShallow" : bank< -hit.w*.56 && wide<.57 ? "creekDeep" : "creekWater";
        } else if(bank<5.2) {
          z=hit.z+1.15*ease(bank/5.2);
          material="wetStone";
        } else {
          const rise=1.15+5.4*ease((bank-5.2)/21);
          z=mix(hit.z+rise,z,ease((bank-6)/37));
          if(bank<15)material=detail>.56?"wetStone":"wetBank";
          else if(bank<31)material=wide>.45?"bankGreen":"gravel";
        }
      }
      return {z,material};
    }

    function flagstone(u,v) {
      const row=Math.floor(u/19), col=Math.floor(v/25);
      let nearest=Infinity,next=Infinity,stone=0;
      for(let i=row-1;i<=row+1;i++)for(let j=col-1;j<=col+1;j++) {
        const x=(i+.5)*19+(hash(i+47,j+8)-.5)*14;
        const y=(j+.5)*25+(hash(j+51,i+11)-.5)*19;
        const d=(u-x)**2+(v-y)**2;
        if(d<nearest) {next=nearest;nearest=d;stone=hash(i+79,j+28);}
        else if(d<next)next=d;
      }
      if(Math.sqrt(next)-Math.sqrt(nearest)<2.36)return "entryMortar";
      return stone>.67?"entryFlagPale":stone<.29?"entryFlagCool":"entryFlag";
    }

    function sample(u,v) {
      const wide=noise(u/87+17,v/81), fine=noise(u/18,v/21+6);
      let {z,material}=terrainFloor(u,v,wide,fine);
      for(const zone of zones) {
        const t=zone.weight(u,v);
        if(!t)continue;
        if(zone.level!==null)z=mix(z,zone.level,t);
        if(zone.material&&t>.22)material=zone.material;
      }
      ({z,material}=waterAndRock(u,v,{z,material},wide,fine));
      for(const {match,width,material:pavement,rim,shoulder} of routes) {
        const hit=match(u,v);
        if(!hit || waterMaterials.includes(material))continue;
        const {d,z:level}=hit;
        z=mix(level,z,ease((d-width-1)/shoulder));
        if(d<width)material=pavement;
        else if(d<width+3.4 && rim)material=rim;
      }
      const terraceFloor=patioFoot(u,v), planterFloor=planterFoot(u,v);
      if(terraceFloor>0) {
        z=mix(z,0,terraceFloor);
        if(terraceFloor>.22)material="terrace";
      }
      if(v>=374 && v<=424 && u>595 && u<755 && !waterMaterials.includes(material)) {
        const along=ease((u-595)/47)*(1-ease((u-694)/61));
        const bankEdge=ease((v-374)/12)*(1-ease((v-386)/33));
        z=mix(z,0,along*bankEdge);
        if(bankEdge>.18 && along>.2)material=wide>.42?"wetBank":"bankGreen";
      }
      if(planterFloor>0) {
        z=mix(z,0,planterFloor);
        if(planterFloor>.2)material="plaza";
      }
      if(plantSoil(u,v)>.38) {z=0;material="planterSoil";}
      // Only the shoulders carry the highway deck, leaving the stream aperture open.
      const highway=v<=181?westLane(u,v):v>=259?eastLane(u,v):null;
      if(highway) {
        const {d,z:level}=highway;
        z=mix(level,z,ease((d-41)/17));
        if(d<39)material=Math.abs(highway.side)<1.9 && mod(v+1000,80)<56 ? "roadYellow":"road";
        else if(d<43)material="curb";
        if(d<38&&v>=126&&v<=150&&mod(u+210,11)<4.5)material="stripe";
        if(v>=-292&&v<=158&&highway.side>=39&&highway.side<54) {
          material=highway.side<46?"roadBorder":"roadGutter";
        }
      }
      if(u>=1088&&u<=1124&&v>=182&&v<=258&&!waterMaterials.includes(material)) {
        const flanks=(v>=184&&v<=197)||(v>=230&&v<=254);
        const bridgeBank=ease((u-1088)/8)*(1-ease((u-1112)/12));
        if(flanks&&bridgeBank>.08) {
          z=mix(z,-28.5,bridgeBank);
          material=fine>.52?"wetStone":"basaltWet";
        }
      }
      const stall=westStalls(u,v);
      if(stall>.12) {
        z=mix(z,0,stall);
        if(stall>.30)material="parking";
      }
      if(material==="parking") {
        const west=u>225&&u<580&&v>=-344&&v<-290&&mod(u-v*.32,31)<2.65;
        const north=u>1204&&u<1274&&v<129&&v>-743&&mod(v-u*.11,30)<2.3;
        if(west||north)material="stripe";
      }

      if(u>=52 && u<=971 && Math.abs(v)<=198) {
        z=0;
        if(!allowed.has(material))material="plaza";
      }
      if(material==="plaza"||material==="sillPaving") {
        const dry=wide*.64+fine*.36;
        // Foot traffic links the lodge to the crossing. Repair patches and expansion joints fade at its edges.
        if(lodgeFlags(u,v)>.37)material=flagstone(u,v);
        else {
          const worn=1-ease((Math.abs(v-(13+.105*(u-155)+17*Math.sin(u/143)))-35)/77);
          const approach=ease((u-823)/187);
          const row=Math.floor((v-11)/61), line=v-11-row*61;
          const joint=mod(u+row*24+hash(row+43,127)*28,119);
          if(worn>.46+(dry-.5)*.58 && u>144 && u<1025)material="plazaWorn";
          else if(dry+.23*approach>.58 || v< -150 && dry>.47)material="plazaApron";
          if((line<1.8||joint<2) && fine>.37+worn*.17)material="plazaJoint";
        }
      } else if(material==="terrace") {
        const a=(245-u)*.65+(v-325)*.76, b=(u-245)*.76+(v-325)*.65;
        if(mod(a+Math.floor(b/7.5)*4.9,12.5)<1.3||mod(b,7.5)<1.22)material="terraceJoint";
      } else if(material==="steps"&&u<57&&u> -49&&mod(u*.77-v*.57,10)<3.2)material="stepEdge";
      return {z,material};
    }

    const publicFeatures=features.map(f=>({...f,points:f.points.map(([u,v])=>pointField(u,v).map((n,i)=>i?n/.44:n))}));
    const isWater=new Set(waterMaterials);
    const rock=new Set(["basalt","basaltPale","basaltDark","basaltWet"]);
    const firm=new Set(walkableMaterials.filter(name=>name!=="gravel"&&name!=="ground"));
    const level=z=>clamp(Math.round(z/cell),1-court,75-court);
    function elevation(u,v) {
      const x=500+Math.round((u-500)/cell)*cell,y=Math.round(v/cell)*cell;
      return level(sample(x,y).z)*cell;
    }

    const terrain={base:"land",color:"#627357",features:publicFeatures,colors,walkableMaterials,elevation,
      build(renderer,camera) {
        const half=352,width=2*half+1,area=width*width;
        const grid={...createFieldTerrainGrid(),half,width,area};
        const shades=[.66,.77,.87,.95,1,1.045,1.105,1.17];
        const ramps={},names=[],waterColors=[];
        const materialType=new Map();
        for(const [name,hex] of Object.entries(colors)) {
          const value=Number.parseInt(hex.slice(1),16), channels=[value>>>16,value>>8&255,value&255];
          const swatches=shades.map(s=>channels.reduce((n,c)=>(n<<8)|Math.min(255,Math.round(c*s)),0));
          const start=grid.ramp(...swatches);
          ramps[name]=start;
          if(isWater.has(name))waterColors.push(...swatches);
          for(let i=0;i<shades.length;i++)names[start+i]=name;
          materialType.set(start,rock.has(name)?1:isWater.has(name)?2:firm.has(name)?3:0);
        }
        const heights=new Uint8Array(area), top=new Uint16Array(area), walls=new Uint16Array(area),light=new Uint8Array(area);
        let highest=court;
        for(let r=0;r<width;r++)for(let c=0;c<width;c++) {
          const u=500+(r-half)*cell, v=(half-c)*cell, i=r*width+c;
          const {z,material}=sample(u,v);
          const start=ramps[material], type=materialType.get(start), grain=hash(r,c), d=noise(u/22+11,v/27);
          const tone=type===2?3.8+(d-.5)*1.2 : type===3?4+(d-.48)*.85 : 3.9+(d-.48)*2.20+(grain-.52)*.86;
          light[i]=clamp(Math.round(tone),0,7);
          const h=heights[i]=court+level(z);
          top[i]=start+light[i]; walls[i]=start;
          highest=Math.max(highest,h);
        }
        for(let r=1;r<width-1;r++)for(let c=1;c<width-1;c++) {
          const i=r*width+c, slope=heights[i+width]-heights[i-width]-.52*(heights[i+1]-heights[i-1]);
          if(Math.abs(slope)<1.4||materialType.get(walls[i])===2)continue;
          top[i]=walls[i]+clamp(light[i]+Math.round(clamp(-slope*.46,-2,1)),0,7);
        }
        const stacked={...renderer,drawStack(canvas,volume,angle,options) {
          return renderer.drawStack(canvas,volume,angle,{...options,surface:true});
        }};
        const baked=bakeFieldTerrain(stacked,camera,grid,court,heights,top,highest,(r,c,i,h)=>{
          const z=(h-court)*cell, start=walls[i],type=materialType.get(start);
          if(type===1) {
            const tier=z<44?0:z<68?1:z<94?2:z<116?3:4;
            const offset=((c>>4)%3-1)*1.5-z;
            const seam=Math.min(Math.abs(43+offset),Math.abs(66+offset),Math.abs(92+offset),Math.abs(116+offset));
            const joint=mod(c+Math.floor(Math.sin(c/6.8+r/21)*2+hash(tier,c>>4)*4),6+tier%2);
            if(seam<2.1)return ramps.basaltDark+1;
            if(joint===0)return ramps.basaltDark+2+(tier%2);
            const band=tier===1||tier===3?ramps.basaltPale:start;
            return band+2+(hash(r>>1,c>>2)>.57?2:0);
          }
          if(type===2)return start+3;
          return start+(type===3?2:1)+(hash(r>>1,c>>1)>.59?1:0);
        });
        return {...baked,waterColors,creekPath,materialAt(u,v) {
          const row=Math.round((u-500)/cell)+half,col=half-Math.round(v/cell);
          return names[top[row*width+col]];
        }};
      },
    };

    const terrainAssets=[];
    const terrainProps=[];

    const oval=(x,y,z,a,b,h,mat)=>`e ${x} ${y} ${z} ${a} ${b} ${h} ${mat}`;
    const rod=(x,y,z,a,b,h,w,mat)=>`l ${x} ${y} ${z} ${a} ${b} ${h} ${w} ${mat}`;
    const box=(x,y,z,a,b,h,mat,round=0)=>`b ${x} ${y} ${z} ${a} ${b} ${h} ${round} ${mat}`;

    function conifer(lean) {
      const parts=[rod(0,0,.1,lean,1,41,1.65,"wood")];
      for(const [i,z,r,h] of [[0,14,10.6,5.3],[1,20,11.2,5.7],[2,26,9.5,6.1],[3,32,7.9,5.8],
        [4,37,5.4,5.6],[5,42,3.7,5.6],[6,47,1.65,3.8]]) {
        const center=lean*(z/48);
        parts.push(oval(center,0,z,r*.76,r*.82,h,i%2?"moss":"sea"));
        if(i<5)for(let j=0;j<4;j++) {
          const a=(j*.5+i*.32)*Math.PI;
          const shift=r*(.33+hash(i+20,j)*.12), tip=z-1+hash(i,j+90)*2;
          parts.push(oval(center+Math.cos(a)*shift,Math.sin(a)*shift,tip,r*.60,r*.51,h*.62,j===0?"lime":"moss"));
        }
      }
      return parts;
    }
    function maple(low) {
      const k=low?.54:1;
      const parts=[rod(0,0,0,1,0,25*k,1.6,"wood")];
      for(const [x,y,z,r] of [[-7,-1,21,8],[5,-5,23,8],[7,4,24,8],[-4,5,27,8],[1,-3,30,7.7],[-1,2,33,6.4]]) {
        parts.push(rod(.25,0,8*k,x*.73,y*.69,z*k,1,"wood"));
        parts.push(oval(x,y,z*k,r,r*.91,r*.78*k,z%2?"lime":"moss"));
        parts.push(oval(x*.99-1.5,y+1.6,z*k+.8,r*.59,r*.61,r*.50*k,"moss"));
      }
      return parts;
    }
    function fern() {
      const parts=[oval(0,0,1.65,2.8,3.2,1.7,"moss")];
      for(let i=0;i<7;i++) {
        const angle=i*Math.PI*2/7;
        const x=Math.cos(angle), y=Math.sin(angle), h=5.2+(i%3)*.65;
        parts.push(rod(0,0,.65,x*4.6,y*4.6,h,1.15,"moss"),rod(x*3,y*3,h-1,x*7,y*7,h-1.4,.8,"lime"));
        parts.push(oval(x*4.8,y*4.8,h-1.75,1.9,1.85,1.4,"lime"));
      }
      return parts;
    }
    const plantPalette={
      wood:["#4f4537","#6d5a43","#827058"], sea:["#394f3e","#49674a","#68805b"],
      moss:["#3a543e","#526c4b","#6a8659"], lime:["#4f6947","#648357","#83a16c"],
    };
    const plantModels=[
      {label:"海岸性ダグラスファー",parts:conifer(-.8),colors:plantPalette,height:53,radius:15},
      {label:"傾くダグラスファー",parts:conifer(2.75),colors:plantPalette,height:53,radius:15},
      {label:"オオモミジの樹冠",parts:maple(false),colors:plantPalette,height:40,radius:17},
      {label:"ツルカエデの下層",parts:maple(true),colors:plantPalette,height:23,radius:16},
      {label:"西洋剣葉シダ",parts:fern(),colors:plantPalette,height:8.1,radius:8.4},
    ];
    for(const {label,parts,colors} of plantModels)terrainAssets.push({label,parts,colors,surface:true});

    const tilesafe=[[52,-192],[959,-192],[959,192],[52,192]].map(([u,v])=>pointField(u,v));
    function inField(x,y,r) {
      return tilesafe.every(([a,b],i)=>{
        const [c,d]=tilesafe[(i+1)%tilesafe.length], dx=c-a, dy=d-b;
        return dx*(y-b)-dy*(x-a)>=-r*Math.hypot(dx,dy);
      });
    }
    const protection=[...mainFall,...splitFall,...feed,
      ...Array.from({length:23},(_,i)=>[-69,124+i*5.6,42]),
      ...curve(ramp,8),...curve(lowerWalk,7),...curve(eastWalk,7),
      ...creekPath.filter((_,i)=>i%2===0),
      ...curve([[-12,-176,33],[-12,153,33]],6),...curve([[59,-172,15],[59,164,15]],8),
    ].map(([u,v,z])=>pointField(u,v,z));
    const locations=plantModels.map(()=>[]), existing=[];
    function plant(kind,u,v,size,angle,together=false) {
      u=Math.round(u);v=Math.round(v);
      const material=sample(u,v).material;
      if(allowed.has(material)||isWater.has(material)||material==="planterSoil"||material==="basaltWet")return;
      const z=elevation(u,v), model=plantModels[kind], h=model.height*size, r=model.radius*size;
      const [x,y]=pointField(u,v,z);
      if(x< -704||x>704||y< -312||y>402||inField(x,y-h/2,Math.max(r,h/2)))return;
      if(protection.some(([a,b])=>a>x-r-5&&a<x+r+5&&b>y-h-5&&b<y+r*.32+5))return;
      if(!together && kind!==4 && existing.some(([a,b,ex])=>Math.hypot(a-u,b-v)<r*.51+ex))return;
      if(kind!==4)existing.push([u,v,r*.54]);
      locations[kind].push([u,v,size,angle]);
    }

    // Groups follow the canopy patches in the July orthophoto and leave windows across the creek.
    const forest=[
      [-258,-328,67,66,9,0],[-98,-337,76,51,13,0],[84,-455,108,57,18,0],[208,-443,109,75,17,0],
      [355,-461,97,59,21,0],[527,-527,109,60,23,0],[683,-443,135,71,19,0],[835,-519,116,67,24,0],
      [1008,-466,129,72,19,0],[1180,-465,111,62,14,0],[-132,357,100,65,15,1],[-20,545,111,83,24,1],
      [116,526,79,52,19,1],[251,598,135,106,26,1],[402,581,114,68,26,1],[535,551,86,66,19,1],
      [690,582,116,85,22,1],[793,517,100,53,19,1],[924,476,74,48,19,1],[1136,425,84,60,15,1],
    ];
    const notableTrees=[
      [41,-425,1.41,0],[180,-467,1.25,1],[375,-452,1.36,0],[573,-500,1.5,0],[752,-474,1.25,1],
      [907,-462,1.26,0],[1075,-335,1.03,2],[1089,-377,.98,1],[1238,-438,.92,0],
      [76,581,1.24,0],[139,559,.91,2],[251,582,1.15,1],[291,604,1.08,2],[420,574,1.25,0],
      [482,612,1.16,2],[533,572,1.28,2],[664,548,1.26,0],[717,570,1.11,2],[828,521,1.03,1],
      [978,443,1.03,2],[1028,404,.89,2],[1064,360,.73,3],[1084,448,1.04,2],[1223,430,1.14,2],
    ];
    notableTrees.forEach(([u,v,size,kind],i)=>plant(kind,u,v,size,heading+45*(i%7),true));
    forest.forEach(([u,v,ru,rv,count,bank],group)=>{
      for(let i=0;i<count;i++) {
        const a=hash(group+80,i+114)*Math.PI*2,d=Math.sqrt(hash(group+451,i+13));
        const x=u+Math.cos(a)*d*ru,y=v+Math.sin(a)*d*rv;
        const f=hash(group,i+617), kind=f>.67?(f>.90?4:3):f>(bank?.24:.45)?2:i%2;
        const size=kind>=3?.58+hash(group+i,619)*.53:.47+hash(group+i,700)*.66;
        plant(kind,x,y,size,heading+45*(i%8));
      }
    });
    for(const [u,v,ru,rv,n] of [[-25,235,24,22,15],[-33,130,43,28,17],[124,333,43,40,16],
        [344,429,63,37,27],[514,434,76,16,25],[752,388,71,25,21],[944,349,56,30,21],
        [142,-306,54,32,18],[583,-367,61,38,18],[855,-328,71,40,21]]) {
      for(let i=0;i<n;i++) {
        const x=u+(hash(u+14,i+6)-.5)*2*ru, y=v+(hash(v+51,i+98)-.5)*2*rv;
        plant(4,x,y,.59+hash(u,i+117)*.69,heading+45*(i%8));
      }
    }
    for(const [i,model] of plantModels.entries())terrainProps.push({label:model.label,at:locations[i]});

    const masonryPalette={slate:["#55564b","#727367","#969488"],ash:["#66695e","#85867a","#a6a599"],
      tan:["#625c4d","#827a66","#ae9e82"],moss:["#465842","#667054","#87906c"],ink:["#242b2a","#353e3b","#4d5650"]};
    function retainingWall(label,anchors,rail=false) {
      const smooth=curve(anchors,15);
      for(let i=1;i<smooth.length;i++) {
        const [a,b,z]=smooth[i-1], [u,v,h]=smooth[i];
        const x=(a+u)/2,y=(b+v)/2, top=(z+h)/2;
        const n=Math.hypot(u-a,v-b)/2+1.04;
        const ground=Math.min(elevation(x,y),elevation(a,b),elevation(u,v));
        const base=Math.min(ground-.85,top-3.6), rise=top-base;
        const pieces=[box(0,0,rise*.42,2.15,n,rise*.55,"slate",.4)];
        const layers=Math.max(2,Math.ceil(rise/3.2)), row=rise/layers;
        for(let q=0;q<layers;q++) {
          const count=3+(q%2), segment=2*n/count;
          for(let j=0;j<count;j++) {
            const idx=hash(i*17+q,j), color=idx>.85?"moss":idx>.59?"tan":idx>.24?"ash":"slate";
            pieces.push(box(0,-n+(j+.5)*segment,(q+.48)*row,2.5,Math.max(.75,segment*.48),row*.465,color,.38));
          }
        }
        pieces.push(box(.1,0,rise-.28,2.77,n,.78,"ash",.44));
        if(rail) {
          const railTop=rise+6.2;
          pieces.push(rod(0,-n,railTop,0,n,railTop,.71,"ink"));
          for(const p of [-n*.68,0,n*.67])pieces.push(rod(0,p,rise,0,p,railTop,.56,"ink"));
        }
        const name=label+" "+i,w=1.15;
        terrainAssets.push({label:name,parts:pieces,surface:true,colors:masonryPalette});
        terrainProps.push({label:name,at:[[x,y,w,heading+Math.atan2(v-b,u-a)*180/Math.PI,undefined,1,base-(w-1)*rise]]});
      }
    }
    retainingWall("下の展望面の石縁",[[-75,145,12.4],[-72,155,13.2],[-64,163,13.4],[-53,167,13.6],[-44,163,13.4],[-36,155,12.9]],true);
    retainingWall("斜路の割石",[[-34,162,11.4],[-16,172,10.1],[3,189,8],[26,207,5.8],[52,220,3.5]]);
    retainingWall("折り返しの石積み",[[-125,77,36],[-111,88,37.5],[-97,100,40.3],[-83,110,41.4]]);
    return {terrain, terrainAssets, terrainProps};
  })();
  const {bridgeAssets, bridgeProps} = (() => {
    const oregonBridgeColors = {
      iv:["#9d9d8d","#bdbcae","#d2d1c2"],
      ash:["#818379","#a9aa9c","#c0c1b2"],
      slate:["#64665d","#858578","#a2a096"],
      tan:["#5c584c","#787465","#918c7b"],
      deep:["#4f5348","#626457","#737467"],
      foam:["#928c7f","#ada694","#c1baaa"],
      steel:["#4e534c","#5e635a","#6b6d69"],
      gold:["#96835b","#b19d70","#bcac77"],
    };

    function oregonBridgeModel(label,u,v,z,scale,bounds) {
      const parts=[];
      const point=(a,b,c)=>[(v-b)/scale,(a-u)/scale,(c-z)/scale];
      function block(a,b,c,d,e,f,material,round=0) {
        if(b<=a || d<=c || f<=e)return;
        const center=point((a+b)/2,(c+d)/2,(e+f)/2);
        parts.push(`b ${center.join(" ")} ${(d-c)/(2*scale)} ${(b-a)/(2*scale)} ${(f-e)/(2*scale)} ${round/scale} ${material}`);
      }
      function oval(a,b,c,ru,rv,rz,material) {
        parts.push(`e ${point(a,b,c).join(" ")} ${rv/scale} ${ru/scale} ${rz/scale} ${material}`);
      }
      function edge(a,b,r,material) {
        parts.push(`l ${point(...a).join(" ")} ${point(...b).join(" ")} ${r/scale} ${material}`);
      }
      return {block,oval,edge,
        asset:{label,parts,bounds,surface:true,colors:oregonBridgeColors},
        prop:{label,at:[[u,v,scale,undefined,undefined,1,z]]},
      };
    }

    function oregonArch(v,center,half,spring,crown) {
      const x=(v-center)/half;
      return spring+(crown-spring)*Math.max(0,1-x*x);
    }

    // Sample the arch edges at intervals shorter than a rendered block. Each band is solid across its depth.
    function oregonArchBands(start,end,draw) {
      const count=Math.ceil((end-start)/1.85);
      for(let i=0;i<count;i++) {
        const a=start+(end-start)*i/count, b=start+(end-start)*(i+1)/count;
        draw(a,b,(a+b)/2);
      }
    }

    function oregonBensonBridge() {
      const bridge=oregonBridgeModel("or-bridge-benson",-69.25,185.5,11,1.92,{radius:39,height:30});
      const {block,oval}=bridge;
      const u0=-75, u1=-63.5, west=125, east=246, a=133, b=238;
      const deck=41, floorBottom=38.7, c=(a+b)/2;
      const archBack=-70.4;
      const bays=[[134.5,145.1],[147.3,158.5],[160.8,170.9],[172.4,179.7]];
      bays.push(...bays.slice().reverse().map(([v0,v1])=>[2*c-v1,2*c-v0]));
      const intrados=v=>{
        const shoulder=Math.sin(Math.PI*Math.abs(v-c)/((b-a)/2));
        return oregonArch(v,c,(b-a)/2,16,33.2)-2.75*shoulder*shoulder;
      };
      const extrados=v=>intrados(v)+4.1;

      for(const [start,end] of [[121.2,134],[237,249.8]]) {
        block(u0-1.4,u1+1.3,start,end,12,21,"tan");
        block(u0-.9,u1+.9,start,end,19,37.5,"slate");
        block(u0-.9,u1+.9,start,end,36.4,deck,"ash");
      }
      oregonArchBands(a,b,(v0,v1,v)=>{
        const inside=intrados(v), outside=extrados(v);
        block(archBack,u1,v0,v1,inside,outside,"slate");
        block(archBack-.32,archBack+1.3,v0,v1,inside+.55,outside,"ash");
        block(u1-1.7,u1+.42,v0,v1,inside+.55,outside,"ash");
        const opening=bays.find(([left,right])=>v>=left && v<=right);
        let wallBottom=outside-.15;
        if(opening) {
          const [left,right]=opening;
          const x=(2*v-left-right)/(right-left);
          const roof=35.5+2.45*Math.sqrt(Math.max(0,1-x*x));
          wallBottom=Math.max(wallBottom,roof);
        }
        for(const u of [archBack+.25,u1-.75])block(u-1.15,u+1.15,v0,v1,wallBottom,floorBottom+.72,"ash");
      });

      block(u0-.6,u1+.6,west,east,floorBottom,deck+.15,"slate");
      block(u0+1.1,u1-1.1,west,east,deck-.8,deck+.25,"ash");
      for(const u of [u0-.35,u1+.35]) {
        block(u-1.05,u+1.05,west,east,deck-.3,deck+1,"slate");
        block(u-1.3,u+1.3,west,east,deck+5,deck+6.7,"iv",.22);
        for(let i=1;i<24;i++) {
          const v=west+(east-west)*i/24;
          block(u-.85,u+.85,v-1.12,v+1.12,deck+.45,deck+5.42,"ash",.28);
          oval(u,v,deck+4.58,1.12,1.52,.83,"ash");
        }
        for(const v of [126.8,164.8,206.6,244.5]) {
          block(u-1.52,u+1.52,v-1.85,v+1.85,deck+.25,deck+6.95,"ash",.18);
          block(u-1.77,u+1.77,v-2.12,v+2.12,deck+6.26,deck+7.38,"iv",.25);
        }
      }
      return bridge;
    }

    function oregonHighwayBridge() {
      const center=1060, crossing=220;
      const bridge=oregonBridgeModel("or-bridge-highway",center,crossing,-36,1.92,{radius:49,height:32});
      const {block,oval,edge}=bridge;
      const u0=center-39, u1=center+39, deck=-3, west=crossing-57, east=crossing+57;
      const a=crossing-38, b=crossing+38;
      const intrados=v=>oregonArch(v,crossing,38,-24.4,-10.9);

      // The five interior ribs sit between the two solid spandrel walls.
      oregonArchBands(a,b,(v0,v1,v)=>{
        const z=intrados(v);
        for(const offset of [-31,-15.5,0,15.5,31])block(center+offset-3.1,center+offset+3.1,v0,v1,z,z+3.8,"deep");
        for(const u of [u0+1.25,u1-1.25]) {
          block(u-1.6,u+1.6,v0,v1,z,deck-.74,"slate");
          const outside=u<center?u0:u1;
          block(outside-1.15,outside+1.15,v0,v1,z+.42,z+3.38,"foam");
        }
      });

      for(const [v0,v1] of [[west,a+.3],[b-.3,east]]) {
        block(u0,u1,v0,v1,-35.5,-27,"tan");
        block(u0,u1,v0,v1,-29,deck-.7,"slate");
        block(u0-.64,u0+1.2,v0+1,v1-1,-27,-18,"tan");
        block(u1-1.2,u1+.64,v0+1,v1-1,-27,-16.6,"tan");
      }
      for(const u of [u0+.05,u1-.05]) {
        block(u-.8,u+.8,west,east,deck-6.2,deck-3.4,"ash");
        for(const v of [west+4.5,east-4.5])block(u-1.1,u+1.1,v-1.15,v+1.15,-24,deck-.5,"slate");
      }
      block(u0,u1,west,east,deck-3.8,deck+.15,"steel");
      for(const [v0,v1] of [[west,176],[200,256]]) {
        block(center-1.28,center+1.28,v0,v1,deck-.92,deck+.76,"gold");
      }

      for(const u of [u0,u1]) {
        block(u-1.44,u+1.44,west,east,deck-.6,deck+1.5,"ash");
        block(u-1.52,u+1.52,west,east,deck+5.5,deck+8,"iv",.5);
        for(let i=0;i<=18;i++) {
          const v=west+(east-west)*i/18;
          block(u-1.06,u+1.06,v-1.22,v+1.22,deck+.6,deck+6.5,"ash",.23);
          oval(u,v,deck+5.16,1.25,2.38,1.64,"ash");
        }
        for(const v of [west+2,east-2]) {
          block(u-2.45,u+2.45,v-2.35,v+2.35,deck-1.3,deck+9.4,"ash",.5);
          block(u-2.8,u+2.8,v-2.63,v+2.63,deck+8.15,deck+9.8,"iv",.43);
        }
      }
      // Small rubble wings turn out from the end posts and rest against the wooded banks.
      for(const [u,side] of [[u0,-1],[u1,1]])for(const [v,end] of [[west,-1],[east,1]]) {
        const start=[u,v,-5.4], tip=[u+side*16,v+end*18,-9.7];
        for(let i=0;i<5;i++) {
          const x=start[0]+(tip[0]-start[0])*(i+.5)/5;
          const y=start[1]+(tip[1]-start[1])*(i+.5)/5;
          block(x-3.25,x+3.25,y-3.25,y+3.25,-31.0+i*2.1,-6-i*.85,"tan",.5);
          for(const height of [-17.2,-13.2])
            block(x-3.45,x+3.45,y-3.35,y+3.35,height-i*.68,height-.55-i*.68,"slate",.22);
        }
        edge(start,tip,1.45,"tan");
      }
      return bridge;
    }

    const oregonBridges=[oregonBensonBridge(),oregonHighwayBridge()];
    const bridgeAssets=oregonBridges.map(({asset})=>asset);
    const bridgeProps=oregonBridges.map(({prop})=>prop);
    return {bridgeAssets, bridgeProps};
  })();
  const {waterAssets, waterProps, createCreekEffect} = (() => {
    const upperWater = [
      [-108,197,128,5.2],[-106.2,196.6,113,5.0],[-103,194,95,4.8],[-99.7,192.6,78,4.75],
      [-96,191,60,5.1],[-89.5,190.5,41,6.4],[-82,190,23,7.9],
    ];
    const lowerWater = [[-71,192,22,7.6],[-70.4,191.7,17,7.95],[-67,190,11,7.6],[-63,191.2,1,7.3],[-60,192,-7,8.7]];
    const waterPigments = {
      sea:["#395e5a","#537e78","#6f9991"],
      steel:["#527c78","#729f99","#91b8b1"],
      ice:["#83a9a4","#aac8c4","#d3e6df"],
      foam:["#a9c3bc","#d4e5da","#f4f3e4"],
    };

    function waterAtHeight(points, z) {
      for(let i=1;i<points.length;i++) {
        const a=points[i-1], b=points[i];
        if(z<b[2])continue;
        const t=(a[2]-z)/(a[2]-b[2]);
        return [a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[3]+(b[3]-a[3])*t];
      }
      const [u,v,,w]=points.at(-1);
      return [u,v,w];
    }

    function fallsAsset(label, path, anchor, size, upper) {
      const [u0,v0,z0]=anchor;
      const local=(u,v,z)=>[(v0-v)/size,(u-u0)/size,(z-z0)/size];
      const sculpt=(name,center,radii,material,round)=>{
        const values=[...local(...center),...radii.map(value=>value/size)];
        if(name==="b")values.push(round/size);
        return `${name} ${values.map(value=>Number(value.toFixed(3))).join(" ")} ${material}`;
      };
      const parts=[];
      const top=path[0][2], [impactU,impactV,bottom]=path.at(-1);
      const layers=Math.ceil((top-bottom)/1.85);
      const separation=(top-bottom)/layers;
      for(let i=0;i<=layers;i++) {
        const z=bottom+i*separation;
        const [u,v,width]=waterAtHeight(path,z);
        const tremor=.26*Math.sin(z*.20)+.23*Math.sin(z*.41);
        const h=separation*.64;
        parts.push(
          sculpt("b",[u-2.35,v,z],[width,2.4,h],"sea",.11),
          sculpt("b",[u-.82,v+.34,z],[width*.85,1.25,h],"steel",.10),
          sculpt("b",[u-.07,v+tremor,z],[width*(upper?.53:.62),.94,h],"ice",.10),
          sculpt("b",[u+.12,v+tremor-.65,z],[width*(upper?.26:.33),.67,h],"foam",.08),
        );
        if(!upper || z<101) {
          const band=upper?-.59:-.65;
          parts.push(sculpt("b",[u+.18,v+width*band+.38*Math.sin(z*.35),z],
            [upper?.52:.78,.57,h],i%6>1?"ice":"steel",.11));
        }
      }
      if(upper) {
        parts.push(sculpt("b",[-111.9,197.3,128.04],[3.35,4.2,.53],"steel",.28));
        parts.push(sculpt("b",[-111.25,196.65,128.35],[1.15,3.7,.56],"ice",.26));
      }
      const spread=upper?1:1.18;
      parts.push(
        sculpt("e",[impactU+.95,impactV,bottom+.48],[9.1*spread,4.8*spread,1.45],"steel"),
        sculpt("e",[impactU+1.65,impactV-.15,bottom+.95],[5.6*spread,3.1*spread,1.62],"ice"),
        sculpt("e",[impactU+2.0,impactV-.85,bottom+1.27],[3.35*spread,2.1*spread,1.26],"foam"),
      );

      const offsets=upper?[-1.62,0,1.55]:[-2.3,.1,2.15];
      const motion={type:"waterfall",width:(upper?.70:.94)/size,paths:offsets.map((offset,index)=>{
        const stream=path.map(([u,v,z],i)=>[u+1.52,v+offset+.37*Math.sin(i*1.45+index),z+.23]);
        if(upper)stream.unshift([-114.5,197.7+offset,128.90]);
        stream.push([impactU+2.7,impactV+offset*1.12,bottom+1.6]);
        return stream.map(point=>local(...point));
      })};
      return {
        asset:{label,parts,colors:waterPigments,surface:true},
        prop:{label,at:[[u0,v0,size,309,motion,1,z0]]},
      };
    }

    const waterfallModels = [
      fallsAsset("or-water-upper",upperWater,[-84,190,21.25],1.96,true),
      fallsAsset("or-water-lower",lowerWater,[-60,192,-8.4],1.57,false),
    ];
    const waterAssets = waterfallModels.map(item=>item.asset);
    const waterProps = waterfallModels.map(item=>item.prop);

    function createCreekEffect(ground,camera) {
      const stations=ground.creekPath;
      const reaches=stations.slice(1).map(([u,v,,width],i)=>{
        const [a,b,,w]=stations[i], du=u-a,dv=v-b;
        return {u:a,v:b,w,dw:width-w,du,dv,length:Math.hypot(du,dv)};
      });
      const total=reaches.reduce((length,reach)=>length+reach.length,0);
      const yaw=camera.heading*Math.PI/180, sin=Math.sin(yaw), cos=Math.cos(yaw), pitch=camera.pitch;
      const packed=new Set((ground.waterColors??[]).map(value=>{
        const rgb=typeof value==="string" ? Number.parseInt(value.replace(/^#/,""),16) : value;
        return (0xff000000 | (rgb&255)<<16 | rgb&0xff00 | rgb>>>16)>>>0;
      }));
      const masks=new WeakMap();

      function worldPoint(distance,side) {
        for(const r of reaches) {
          if(distance<=r.length) {
            const t=distance/r.length, off=side*(r.w+t*r.dw)/r.length;
            return [r.u+t*r.du-r.dv*off,r.v+t*r.dv+r.du*off];
          }
          distance-=r.length;
        }
        return stations.at(-1);
      }

      function paintMotion(ctx,scene,seconds) {
        if(!packed.size)return;
        const {width,height,middle,scale}=scene;
        let mask=masks.get(scene);
        if(!mask) {
          const colors=new Uint32Array(ctx.getImageData(0,0,width,height).data.buffer);
          mask=Uint8Array.from(colors,pixel=>packed.has(pixel));
          masks.set(scene,mask);
        }
        const time=seconds??0;
        ctx.save();
        for(let i=0;i<53;i++) {
          const speed=i<8?24:14+(i%5)*1.35;
          const lead=((i*37.42+i*i*.39+speed*time)%total+total)%total;
          const side=(i*11%17-8)*.065;
          ctx.fillStyle=i%7===0?"#c9ddd0":"#a3c7bf";
          ctx.globalAlpha=i%7===0?.57:.37;
          let last=-1;
          for(let j=0;j<6+(i%5);j++) {
            if(j===4 && i%3===1)continue;
            const d=lead-j*1.24;
            if(d<8)continue;
            const [u,v]=worldPoint(d,side);
            const z=ground.elevation(u,v);
            const x=Math.round(width/2+(-(u-500)*sin-v*cos)*scale);
            const y=Math.round(middle+(((u-500)*cos-v*sin)*pitch-z)*scale);
            const key=y*width+x;
            if(x>=0 && x<width && y>=0 && y<height && mask[key] && key!==last) {
              ctx.fillRect(x,y,1,1);
              last=key;
            }
          }
        }
        ctx.restore();
      }

      return {paintMotion};
    }
    return {waterAssets, waterProps, createCreekEffect};
  })();
  const {courtAssets, courtProps} = (() => {
    const {courtAssets,courtProps}=(()=>{
      const courtAssets=[],courtProps=[],heading=309;
      const paints={
        ash:["#6f706a","#99978a","#c0bba9"],iv:["#9b9889","#bcb6a4","#dcd5c1"],
        tea:["#5e4a3c","#836852","#aa896b"],wood:["#60483a","#846248","#ab8a68"],
        moss:["#4f624b","#697850","#8e9c6b"],lime:["#69764d","#829254","#a5aa65"],
        sea:["#436864","#70938a","#96b9ad"],ice:["#5c7773","#89a59b","#b9cabe"],
        steel:["#535b5e","#788182","#a4ada7"],slate:["#505860","#70767e","#969baa"],
        ink:["#343437","#474747","#5e605c"],tan:["#806f56","#ab9272","#c6b094"],
        red:["#773d3d","#a7554d","#bb7667"],gold:["#967c52","#c7ae7f","#dfcf9f"],
        sky:["#526a78","#718a98","#9caeb7"],
      };
      const b=(x,y,z,rx,ry,rz,color,round=0)=>`b ${x} ${y} ${z} ${rx} ${ry} ${rz} ${round} ${color}`;
      const e=(x,y,z,rx,ry,rz,color)=>`e ${x} ${y} ${z} ${rx} ${ry} ${rz} ${color}`;
      const r=(x,y,z,X,Y,Z,width,color)=>`l ${x} ${y} ${z} ${X} ${Y} ${Z} ${width} ${color}`;
      const t=(z,h,lower,upper,color)=>`t 0 0 ${z} ${h} ${lower} ${upper} 1 ${color}`;
      function add(label,parts,at){
        courtAssets.push({label,parts,angle:heading,surface:true,colors:paints});
        courtProps.push({label,at});
      }
      const turn=(u,v,angle,size=1)=>[u,v,size,heading+angle];
      function edge(a,b,width=1){
        const du=b[0]-a[0],dv=b[1]-a[1];
        return [(a[0]+b[0])/2,(a[1]+b[1])/2,1,heading+Math.atan2(du,-dv)*180/Math.PI,null,Math.hypot(du,dv)/width];
      }
      const patio=(along,across)=>[245-.65*along+.76*across,325+.76*along+.65*across];

      // 川沿いにずらした二列のパラソル。卓ごとに椅子の向きと数を変える。
      function table(chairs,shade) {
        const parts=[t(.1,1.3,2.8,2.8,"steel"),t(1.2,3.2,1.05,1.0,"steel"),
          t(4.2,1.1,4.6,4.6,"ash"),r(0,0,4.7,0,0,14.1,.66,"ink")];
        for(const degrees of chairs){
          const a=degrees*Math.PI/180,c=Math.cos(a),s=Math.sin(a);
          const point=(side,out,z)=>[side*c-out*s,side*s+out*c,z];
          const leg=(side,out,z,side2,out2,z2,w,color)=>r(...point(side,out,z),...point(side2,out2,z2),w,color);
          for(const side of [-1.4,1.4]){
            parts.push(leg(side,4.4,.15,side,4.9,3.3,.55,"steel"),
              leg(side,7.1,.15,side,6.9,5.4,.6,"steel"),
              leg(side,4.9,3.65,side,7,3.9,.55,"steel"));
          }
          parts.push(e(...point(0,5.7,2.7),1.95,1.8,.72,"tea"),
            leg(-1.5,7.1,4.85,1.5,7.1,4.85,.8,"wood"));
        }
        parts.push(t(11.9,1.2,8.1,8.4,shade),t(13,2.3,8.4,4.5,shade),
          t(15.1,1.1,4.5,.9,shade),r(0,0,15.5,0,0,16.7,.48,"ash"));
        return parts;
      }
      const sets=[[],[],[]];
      for(const [row,across] of [[0,-10],[1,10]])for(let seat=0;seat<5;seat++){
        const along=-48+seat*23.4+row*3.2,index=(seat+row*2)%3;
        sets[index].push(turn(...patio(along,across),[118,153,87,206,134][(seat+row)%5]));
      }
      add("渓流の丸卓と青緑の日よけ",table([10,118,238],"sea"),sets[0]);
      add("渓流の二人掛け卓",table([38,214],"ice"),sets[1]);
      add("川縁の卓と肘掛け椅子",table([12,104,190,279],"sea"),sets[2]);
      const rim=[[-58,12],[-55,18],[-40,19],[-18,19],[5,19],[29,19],[48,19],[57,17],[61,11]];
      const curb=rim.slice(1).map((p,i)=>edge(patio(...rim[i]),patio(...p),12));
      add("渓流テラスの低い縁石",[b(0,0,1.35,6,1.65,1.35,"ash",.5),b(0,.1,2.45,5.8,1.72,.48,"iv",.22)],curb);

      // 低い長円の植込み。縁石の長手は曲線の接線に合わせる。
      const bed=Array.from({length:37},(_,i)=>{
        const a=i*Math.PI/18;
        return [670+23*Math.cos(a),307+76*Math.sin(a)];
      });
      add("前庭の植込みの石縁",[b(0,0,1.05,4.5,2.05,1.05,"ash",.48),
        b(0,.08,2.19,4.37,2.14,.71,"tan",.36)],bed.slice(1).map((p,i)=>edge(bed[i],p,9)));
      const leaves=[e(-1.8,0,1.45,3.8,3.0,1.8,"moss"),e(1.8,-.2,2.2,4.25,2.8,2.4,"lime"),
        e(-1.75,1.75,2.95,2.6,2.25,1.8,"moss")];
      const plants=[];
      for(let i=-5;i<=5;i++) for(let j=-1;j<=1;j++){
        if(Math.abs(i)===5 && j!==0)continue;
        plants.push(turn(670+j*(Math.abs(i)>2?6:9)+Math.sin(i*2+j)*1.25,307+i*12.9+j*1.8,(i*59+j*40+360)%360,.97+(i+j+9)%3*.11));
      }
      add("前庭の低い地被植物",leaves,plants);
      add("前庭の散策案内板",[b(-5,0,5,.8,.9,5,"wood"),b(5,0,5,.8,.9,5,"wood"),
        b(0,0,8.4,6.1,1,3.45,"tea",.45),b(-.7,.98,8.3,4.7,.35,2.25,"iv"),
        r(-4,1.4,7.45,-1.2,1.4,9.45,.54,"moss"),r(-1.2,1.4,9.45,2.1,1.4,8.8,.52,"moss")],[turn(703,292,190)]);

      const benches=[turn(344,-268,3),turn(465,-274,355),turn(570,255,177),turn(781,-277,7)];
      add("前庭のコンクリートの腰掛け",[b(-6,0,2,1.75,2.75,2,"ash",.4),
        b(6,0,2,1.75,2.75,2,"ash",.4),b(0,0,4.7,10.2,3,1.25,"iv",.7)],benches);

      function vehicle(type,body){
        const long=type==="van"?12.6:11.0,width=type==="van"?5.45:4.95;
        const parts=[];
        for(const x of [-width+1.1,width-1.1])for(const y of [-long*.59,long*.59]){
          parts.push(e(x,y,1.85,1.55,2.25,2.1,"ink"),b(x,y,.54,1.6,1.85,.64,"ink"));
        }
        parts.push(b(0,0,4.15,width,long,2.05,body,1.45),b(0,.18,3.7,width+.22,long-.92,.68,body,.5));
        const start=type==="car"?-5.65:-long+1.25,stop=type==="van"?8:6.1,high=type==="car"?8.95:10.45;
        parts.push(b(0,(start+stop)/2,(6.0+high)/2,width-.49,(stop-start)/2,(high-6)/2,"sky",1.3),
          b(0,(start+stop)/2,high-.18,width-.8,(stop-start)/2-1.28,.75,body,.58));
        for(const x of [-width+.42,width-.42])parts.push(b(x,-.62,(6.1+high)/2,.4,.73,(high-6.1)/2,body));
        for(const x of [-width*.61,width*.61])parts.push(b(x,long-.28,4.43,1.2,.55,.6,"iv"),
          b(x,-long+.28,4.53,1.02,.51,.6,"red"));
        return parts;
      }
      // 斜めの白線の中ほどに車体を収め、駐車列と広場の間に通路を残す。
      function inBay(index,v,angle) { return turn(index*31+15.5+v*.32,v,angle); }
      add("西駐車口の灰青のワゴン",vehicle("wagon","slate"),[inBay(13,-329,72)]);
      add("西駐車口の赤い乗用車",vehicle("car","red"),[inBay(15,-327,251)]);
      add("西駐車口の白いバン",vehicle("van","iv"),[inBay(19,-332,74)]);
      add("西駐車口の濃緑の乗用車",vehicle("car","moss"),[inBay(20,-330,254)]);
      return {courtAssets,courtProps};
    })();
    return {courtAssets, courtProps};
  })();

  const sill = 76;
  const fort = multnomahLodge();
  const assets = [...terrainAssets, ...bridgeAssets, ...waterAssets, ...courtAssets];
  const props = [...terrainProps, ...bridgeProps, ...waterProps, ...courtProps];

  function pigment(renderer,colors) {
    const palette=[0];
    for(const [name,ramp] of Object.entries(colors)) {
      const bright=Math.max(...renderer.sculpt(`b 0 0 1 1 1 1 0 ${name}`).data);
      ramp.forEach((hex,index)=>{
        const rgb=Number.parseInt(hex.slice(1),16);
        palette[bright-2+index]=(0xff000000 | (rgb&255)<<16 | rgb&0xff00 | rgb>>>16)>>>0;
      });
    }
    return palette;
  }

  function sceneryFrames(renderer,defaults) {
    const custom=new Map(assets.filter(asset=>asset.colors || asset.bounds).map(asset=>[asset.label,{
      recipe:asset.parts.join(";"),bounds:asset.bounds,surface:asset.surface,
      colors:asset.colors && pigment(renderer,asset.colors),frames:new Map(),volumes:new Map(),
    }]));
    return (name,facing,projectedSize,stretch=1)=>{
      const asset=custom.get(name);
      if(!asset) return defaults(name,facing,projectedSize,stretch);
      const resolution=Math.max(.125,Math.min(1,Math.round(projectedSize/1.8*8)/8));
      const shapeKey=`${resolution}/${stretch}`;
      const key=`${shapeKey}/${facing}`;
      if(!asset.frames.has(key)) {
        if(!asset.volumes.has(shapeKey)) {
          asset.volumes.set(shapeKey,renderer.sculpt(asset.recipe,resolution,stretch,asset.bounds));
        }
        const volume=asset.volumes.get(shapeKey);
        const canvas=document.createElement("canvas");
        const depth=renderer.drawStack(canvas,{...volume,pixelColors:asset.colors},facing,{depth:true,surface:asset.surface});
        const pixels=canvas.getContext("2d").getImageData(0,0,canvas.width,canvas.height).data;
        asset.frames.set(key,{canvas,depth,pixels,resolution,angle:facing,x:volume.frameHalf,y:volume.floor});
      }
      return asset.frames.get(key);
    };
  }

  function stampLodge(renderer,camera) {
    const angle=camera.heading*Math.PI/180;
    const offsetU=lodgePivot[0]-sill, offsetV=lodgePivot[1];
    const dx=-offsetU*Math.sin(angle)-offsetV*Math.cos(angle);
    const dy=(offsetU*Math.cos(angle)-offsetV*Math.sin(angle))*camera.pitch;
    const volume=renderer.sculpt(fort.join(";"),1,1,lodgeBounds);
    const canvas=document.createElement("canvas");
    renderer.drawStack(canvas,{...volume,pixelColors:pigment(renderer,lodgeColors)},camera.heading);
    return (ctx,x,y,scale)=>{
      const dot=lodgeScale*scale;
      ctx.drawImage(canvas,Math.round(x+dx*scale-volume.frameHalf*dot),Math.round(y+dy*scale-volume.floor*dot),
        Math.round(canvas.width*dot),Math.round(canvas.height*dot));
    };
  }

  registerRegionalField({
    country:"usa",id:41,key:"oregon",place:"オレゴン州",name:"マルトノマ滝とロッジ",
    site:"ブライダル・ヴェール近郊、コロンビア川峡谷のマルトノマ滝",landmark:"マルトノマ・フォールズ・ロッジの北側の売店戸",
    description:"三つの石アーチの中央に売店の戸が開く。石造ロッジの奥では、夏の玄武岩壁を二段の滝が落ちる。渓流の西岸を登る園路はベンソン橋で東岸へ渡り、下流の水は旧道橋の下を抜ける。青緑の日よけが並ぶテラスと西の駐車口の間に、旧道までの前庭を広げた。",
    sources:[
      ["米国森林局・マルトノマ滝の案内","https://www.fs.usda.gov/r06/columbiarivergorge/recreation/multnomah-falls"],
      ["米国国立公園局・ロッジの外観と敷地図","https://npgallery.nps.gov/GetAsset/a42f3349-69a8-4f48-a9a9-fd10d0472121/#page=2"],
      ["来訪者の売店戸と駐車口の現地写真","https://accessiblegorge.com/wp-content/uploads/sites/2/2023/04/Report-on-Waterfall-Corridor-Accessibility-Audit.pdf#page=25"],
      ["オレゴン州・展望園路と渓流沿いの卓","https://www.oregon.gov/odot/Regions/Documents/HCRH/AC-Packet-March-2023.pdf#page=21"],
      ["米国議会図書館・ベンソン橋の構造と写真","https://www.loc.gov/item/or0369/"],
      ["米国地質調査所・滝の落差と玄武岩","https://www.usgs.gov/media/images/multnomah-falls-0"],
      ["米国農務省・2024年7月8日の正射写真","https://data.source.coop/nthh/naip/or/2024/60cm/rgb/45122/m_4512232_nw_10_060_20240708.tif"],
      ["オレゴン州・2024年の高解像度正射写真","https://imagery.oregonexplorer.info/arcgis/rest/services/OSIP_2024/OSIP_2024_WM/ImageServer"],
      ["米国地質調査所・谷底と岩壁の1m標高","https://prd-tnm.s3.amazonaws.com/StagedProducts/Elevation/1m/Projects/WA_FEMAHQ_2018_D18/TIFF/USGS_1M_10_x56y505_WA_FEMAHQ_2018_D18.tif"],
    ],
    terrain,fort,fortScale:lodgeScale,
    build(art,{renderer,model,sceneryFrame,heading}) {
      const ground=terrain.build(renderer,art.camera);
      let base;
      const placementGround={...ground,elevation(u,v) {return base ?? ground.elevation(u,v);}};
      const scenery=createFieldScenery(placementGround,sceneryFrames(renderer,sceneryFrame),terrain.color,art.camera.pitch);
      for(const asset of assets) model(asset.label,asset.parts,asset.angle ?? heading,asset.surface);
      for(const prop of props) {
        for(const [u,v,size,facing=prop.angle ?? heading,motion=prop.motion,stretch,baseZ] of prop.at) {
          base=baseZ;
          scenery.place(prop.label,u,v,size,facing,motion,stretch);
        }
      }
      base=undefined;
      const creek=createCreekEffect(ground,art.camera);
      return {...scenery,name:this.name,description:this.description,terrain:ground,hasMotion:true,
        paintMotion(ctx,scene,seconds) {
          creek.paintMotion(ctx,scene,seconds);
          scenery.paintMotion(ctx,scene,seconds);
        },
        drawEnemyFort:stampLodge(renderer,art.camera),
      };
    },
  });
})();
