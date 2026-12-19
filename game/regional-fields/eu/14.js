"use strict";

(() => {

  function kuldigaModel(unit,originU,originV) {
    const parts=[];
    const point=(u,v,z)=>[(originV-v)/unit,(u-originU)/unit,z/unit];
    function part(kind,values,color) {
      parts.push(`${kind} ${values.map(n=>Number(n.toFixed(3))).join(" ")} ${color}`);
    }
    function box(u0,u1,v0,v1,z0,z1,color,round=0) {
      if(u1<=u0||v1<=v0||z1<=z0)return;
      part("b",[...point((u0+u1)/2,(v0+v1)/2,(z0+z1)/2),
        (v1-v0)/(2*unit),(u1-u0)/(2*unit),(z1-z0)/(2*unit),round/unit],color);
    }
    function rod(a,b,radius,color) {
      part("l",[...point(...a),...point(...b),radius/unit],color);
    }
    function oval(u,v,z,ru,rv,rz,color) {
      part("e",[...point(u,v,z),rv/unit,ru/unit,rz/unit],color);
    }
    return {parts,box,rod,oval};
  }

  function kuldigaVilla() {
    const unit=2,u=1,v=-8,sill=76;
    const {parts,box,rod,oval}=kuldigaModel(unit,u,v);
    const colors={
      footing:["#747a74","#8c9287","#a4a799"],
      plaster:["#aea189","#ccc0a6","#e1d4b9"],
      mortar:["#a29883","#b5aa92","#c8bba0"],
      timber:["#626f60","#7b876f","#8b977b"],
      board:["#556451","#67775f","#79876b"],
      eave:["#364943","#4c6053","#667961"],
      linen:["#a6ac9a","#c6ccba","#e0e0cb"],
      pane:["#4d6668","#718686","#8d9c94"],
      glass:["#637674","#8c9d97","#afb7a9"],
      shadow:["#293a36","#405048","#59675a"],
      tin:["#4e646a","#6e8488","#8a9da0"],
      seam:["#3f545c","#586b73","#6a7e83"],
      darkTin:["#364d54","#4d666d","#637b80"],
      red:["#684b43","#94675a","#b38370"],
      copper:["#586552","#798771","#9ca08a"],
      reveal:["#2d2b27","#413a31","#5c4d3d"],
      door:["#513a31","#705342","#967053"],
      doorEdge:["#76523a","#9a7053","#ba936d"],
      metal:["#65614e","#8f886d","#ada589"],
      stone:["#777668","#9f9a85","#bab399"],
    };

    function wall(a,b,c,d,height) {
      box(a,b,c,d,-1,3.5,"footing");
      box(a,b,c,d,3.5,23.5,"plaster");
      box(a,b,c,d,23.5,height,"timber");
      for(const z of [9,15,21]) {
        box(b-.2,b+.3,c,d,z,z+.65,"mortar");
        box(a,b,d-.2,d+.3,z,z+.65,"mortar");
      }
      for(let z=26;z<height;z+=3.8) {
        box(b-.28,b+.26,c,d,z,z+.7,"board");
        box(a,b,d-.28,d+.26,z,z+.7,"board");
      }
      box(b-1.2,b+.24,c,d,23.15,24.8,"eave");
      box(a,b,d-1.2,d+.24,23.15,24.8,"eave");
    }

    function roof(axis,u0,u1,v0,v1,eave,crest,color="tin") {
      const run=crest-eave;
      const h=axis==="u"?(v1-v0)/2:(u1-u0)/2;
      const pivot=axis==="u"?(v0+v1)/2:(u0+u1)/2;
      for(let z=eave;z<crest;z+=1.7) {
        const half=Math.max(1.3,h*(1-(z-eave)/run));
        if(axis==="u")box(u0,u1,pivot-half,pivot+half,z,z+1.9,color);
        else box(pivot-half,pivot+half,v0,v1,z,z+1.9,color);
      }
      if(axis==="u") {
        rod([u0,pivot,crest],[u1,pivot,crest],1.22,"seam");
        for(const edge of [v0,v1])rod([u0,edge,eave],[u1,edge,eave],1.26,"darkTin");
        for(let u=u0+7;u<u1-4;u+=13)for(const v of [v0,v1])
          rod([u,v,eave+.6],[u,pivot,crest+.3],.42,"seam");
      } else {
        rod([pivot,v0,crest],[pivot,v1,crest],1.2,"seam");
        for(const edge of [u0,u1])rod([edge,v0,eave],[edge,v1,eave],1.18,"darkTin");
        for(let v=v0+8;v<v1-4;v+=13)for(const u of [u0,u1])
          rod([u,v,eave+.6],[pivot,v,crest+.3],.42,"seam");
        for(const edge of [v0,v1])for(const side of [u0,u1])
          rod([side,edge,eave-1],[pivot,edge,crest],1.25,"eave");
      }
    }

    function window(axis,edge,center,z,width,height) {
      const low=center-width/2,high=center+width/2;
      const panel=(a,b,c,d,bottom,top,color)=>axis==="u"?
        box(edge+a,edge+b,c,d,bottom,top,color):
        box(c,d,edge+a,edge+b,bottom,top,color);
      panel(-.5,2.15,low-1.3,high+1.3,z-1.35,z+height+1.3,"board");
      panel(.8,3.35,low,high,z,z+height,"linen");
      panel(2.05,4.35,low+1.7,high-1.7,z+1.5,z+height-1.55,"pane");
      panel(3.25,5.2,center-.85,center+.85,z+.8,z+height-.8,"linen");
      panel(3.25,5.25,low+1.05,high-1.05,z+height*.68,z+height*.68+1.25,"linen");
      panel(3.45,5,center+1.5,high-1.5,z+height*.8,z+height-1.7,"glass");
      panel(1.1,4.8,low-1.5,high+1.45,z-1.45,z+.2,"linen");
    }

    wall(-48,39,-83,65,51.5);
    wall(-39,51,-83,-33,56.5);
    wall(-41,47,14,67,57);
    wall(36,60,-17,18,54);
    roof("u",-51,44,-87,68,50,61.5);
    roof("v",-43,54,-86,-30,55,68.5);
    roof("v",-43,51,10,71,56,69,"darkTin");
    roof("v",34,63,-20,21,53,63,"darkTin");
    for(const [u0,v0,cap] of [[-18,-46,71],[-25,27,70]]) {
      box(u0,u0+8,v0,v0+8,57,cap,"red");
      box(u0-1,u0+9,v0-1,v0+9,cap-1.7,cap,"seam");
      box(u0+1,u0+3,v0+1,v0+3,cap-.3,cap+.85,"reveal");
    }
    for(const end of [-84,68]) {
      rod([18,end,61],[5,end,68],.7,"eave");
      oval(5,end,69,.9,1,1.7,"copper");
    }

    for(const [edge,values] of [[51,[-72,-52]],[47,[25,49]],[39,[-29,-20]],[60,[0]]]) {
      for(const center of values) {
        if(edge!==60)window("u",edge,center,7,8,11);
        window("u",edge,center,29,10,12);
        window("u",edge,center,44,10,11);
      }
    }
    for(const center of [-24,-2,19,37]) {
      window("v",67,center,7,8,12);
      window("v",67,center,27,10,13);
      if(center!==19&&center!==37)window("v",67,center,43,9,13);
    }

    // Open, shaded northern gallery and its carved railing under the end gable.
    box(-2,45,66,77,33.5,35.5,"board");
    box(-1,44,76,77.1,39.9,41.8,"linen");
    box(-1,44,76,77.5,35.1,36.5,"board");
    for(let u=1;u<45;u+=3.6)box(u,u+1.1,76,77.3,35.9,40.9,"linen");
    for(const u of [-1,14,30,44]) {
      box(u-1.3,u+1.3,75.4,77.6,34.6,52.4,"timber");
      rod([u,75.9,46],[u+3.8,75.9,51.6],.78,"linen");
      rod([u,75.9,35],[u+4.1,67,32],.85,"eave");
    }
    roof("v",-4,47,65,81,51.4,60.4);

    // The brick terrace ends beside the gallery; the accessible side door is
    // in the separate re-entrant wall above the gently graded cobblestones.
    box(-29,-7,65,79,-1,6,"footing");
    box(-27,-8,69,78,2.4,6.8,"red",1.5);
    box(-27,-8,70,78,6.7,8.2,"stone",1.2);
    for(const a of [-26,-18,-10])box(a,a+1.4,76.8,78.4,8,11.7,"red");
    rod([-28,77.8,11.6],[-8,77.8,11.6],.85,"stone");

    const top=24;
    box(57.8,68.7,-17,-7.15,-.5,1.25,"plaster");
    box(57.8,71,-17,-7.15,1.25,25.9,"plaster");
    box(57.8,71,7.15,18,-.5,25.9,"plaster");
    box(57.8,71,-7.4,7.4,top,26.25,"plaster");
    for(const [a,b] of [[-17,-7.15],[7.15,18]])for(const z of [6,12,18])
      box(70.2,71.16,a,b,z,z+.65,"mortar");
    box(60.6,70.45,-6.7,6.7,1.25,18.8,"reveal");
    box(61.5,70.45,-5.15,5.15,18.7,21.8,"reveal");
    box(61.5,70.45,-2.9,2.9,21.6,23.15,"reveal");
    box(68.3,71.4,-7.85,-6.25,.24,19.8,"mortar");
    box(68.3,71.4,6.25,7.95,.24,19.8,"mortar");
    const arch=[[-7.15,19.1],[-5.1,21.6],[-2.6,23],[0,23.6],[2.6,23],[5.1,21.6],[7.15,19.1]];
    for(let i=1;i<arch.length;i++) {
      const [a,c]=arch[i-1],[b,d]=arch[i];
      rod([70.55,a,c],[70.55,b,d],1.05,"mortar");
      box(63,70,a,b,Math.min(c,d)+1.05,top,"plaster");
    }
    for(let i=0;i<3;i++) {
      const a=70-i*.72,b=-6+i*1.18;
      box(a-2.6,a+.68,b-.4,b+1.63,1,19.55+i*.54,"door");
      rod([a,b+.9,1],[a,b+.9,19.45+i*.6],.49,"doorEdge");
    }
    oval(67.9,-2.85,10.4,.7,.8,.8,"metal");
    box(70.6,71.5,8.15,9.8,9,11.7,"metal");
    rod([70.8,13.5,1],[70.8,13.5,26],.72,"copper");

    return {u,v,sill,unit,parts,colors,bounds:{radius:49,height:38}};
  }

  function kuldigaFrames(renderer,fallback,assets) {
    const slots=["iv","ash","ink","red","sun","apr","tea","pink","sea","sky","ice","lil","plum",
      "moss","lime","wood","clay","slate","deep","steel","foam","gold","gum","berry","tan"];
    const palettes=new Map();
    function paint(parts,colors) {
      if(!colors)return {parts};
      if(!palettes.has(colors)) {
        const entries=Object.entries(colors);
        if(entries.length>slots.length)throw new RangeError("クルディーガの色数が上限を超えました");
        const names=new Map(entries.map(([name],i)=>[name,slots[i]]));
        const pixels=[0];
        for(const [,ramp] of entries)for(const hex of ramp) {
          const rgb=Number.parseInt(hex.slice(1),16);
          pixels.push((0xff000000|(rgb&255)<<16|rgb&0xff00|rgb>>>16)>>>0);
        }
        palettes.set(colors,{names,pixels});
      }
      const {names,pixels}=palettes.get(colors);
      return {parts:parts.map(part=>part.replace(/\S+$/,name=>names.get(name)??name)),pixelColors:pixels};
    }
    const models=new Map(assets.map(asset=>[asset.label,{
      ...asset,...paint(asset.parts,asset.colors),frames:new Map(),
    }]));
    function frame(label,angle,size,stretch=1) {
      const item=models.get(label);
      if(!item)return fallback(label,angle,size,stretch);
      const pixel=item.lattice?1.13:1.58;
      const resolution=Math.max(.125,Math.min(1.6,Math.round(size/pixel*8)/8));
      const key=`${angle}/${resolution}/${stretch}`;
      if(!item.frames.has(key)) {
        const bounds={
          radius:Math.ceil((item.bounds?.radius??35)*resolution*Math.max(1,stretch))+2,
          height:Math.ceil((item.bounds?.height??63)*resolution)+2,
        };
        const volume=renderer.sculpt(item.parts.join(";"),resolution,stretch,bounds);
        const canvas=document.createElement("canvas");
        const depth=renderer.drawStack(canvas,{...volume,pixelColors:item.pixelColors},angle,
          {depth:true,surface:item.surface});
        const pixels=canvas.getContext("2d").getImageData(0,0,canvas.width,canvas.height).data;
        item.frames.set(key,{canvas,depth,pixels,resolution,angle,x:volume.frameHalf,y:volume.floor});
      }
      return item.frames.get(key);
    }
    return {frame,paint,models};
  }

  function kuldigaFortStamp(renderer,camera,fort,paint) {
    const yaw=camera.heading*Math.PI/180,du=fort.u-fort.sill,dv=fort.v;
    const side=-du*Math.sin(yaw)-dv*Math.cos(yaw);
    const depth=(du*Math.cos(yaw)-dv*Math.sin(yaw))*camera.pitch;
    const {parts,pixelColors}=paint(fort.parts,fort.colors);
    const volume=renderer.sculpt(parts.join(";"),1,1,fort.bounds);
    const canvas=document.createElement("canvas");
    renderer.drawStack(canvas,{...volume,pixelColors},camera.heading);
    return (ctx,x,y,scale)=>{
      const pixel=fort.unit*scale;
      ctx.drawImage(canvas,Math.round(x+side*scale-volume.frameHalf*pixel),
        Math.round(y+depth*scale-volume.floor*pixel),
        Math.round(canvas.width*pixel),Math.round(canvas.height*pixel));
    };
  }

  function kuldigaTerrain() {
    const cell=2.5,heading=309,upper=-42.5,lower=-52.5,deck=-17.5;
    const west=[47,188,deck],east=[-111,201,deck];
    const safe=[[73,-30],[85,-202],[108,-220],[340,-233],[738,-218],[993,-232],[1090,-165],[1108,20],
      [1058,183],[974,236],[656,221],[419,236],[118,222],[84,203],[73,30]];
    const estate=[[-56,-110],[-56,89],[26,110],[78,80],[105,15],[103,-42],[75,-111]];
    const westBank=[[13,-685],[12,-464],[15,-356],[16,-321],[4,-256],[-19,-178],[-32,-103],
      [-36,-12],[-15,66],[13,131],[25,197],[20,259],[16,332],[13,480],[3,749]];
    const eastBank=[[-349,-685],[-296,-462],[-265,-336],[-235,-210],[-244,-114],[-246,-24],
      [-224,41],[-209,84],[-158,139],[-114,222],[-112,282],[-139,460],[-169,749]];
    const rapidPath=[[16,-321],[2,-302],[-21,-279],[-44,-270],[-62,-246],[-86,-212],[-113,-174],
      [-146,-117],[-169,-63],[-191,3],[-209,84]].map(([u,v])=>[u,v,upper]);
    const rapidByU=[...rapidPath].reverse().map(([u,v])=>[v,u]);
    const tributaryPath=[[380,891,-25],[302,688,-27],[280,603,-28],[229,574,-28],[177,496,-28],
      [144,432,-29],[112,376,-30],[80,313,-35],[59,288,-35],[57.5,284.5,-35],
      [55.5,279.5,-45.5],[52,271,-47.5],[16,252,lower]];
    const tributaryFallPath=tributaryPath.slice(-4,-1);
    const westRoad=[west,[51,198,deck],[62,200,deck],[78,210,deck],[92,222,deck],[120,254,deck],
      [205,311,deck],[335,363,-15],[465,394,-12.5]];
    const eastRoad=[east,[-133,204,deck],[-157,211,-16],[-201,224,-13],[-400,241,-12]];
    const eastTrail=[[-217,124,-21],[-185,150,-21],[-153,176,-20],eastRoad[1]];
    const townRoad=[[94,274,-18],[211,361,-15],[320,416,-14],[415,469,-14],[521,509,-14],[645,538,-14],
      [748,546,-13],[944,549,-10],[1137,570,-8],[1533,590,-5]];
    const southRoad=[[953,-414,-5],[1032,-396,-5],[1162,-378,-5],[1261,-355,-5],[1483,-329,-6]];
    const driveway=[[151,396,-26],[178,409,-24],[208,425,-20],[267,438,-16],[320,416,-14]];
    const approach=[[71,0,0],[103,0,0],[143,4,0],[215,14,0],[280,20,0],[362,16,0],[480,-8,0],
      [570,-14,0],[658,-9,0],[748,9,0],[865,16,0],[980,5,0],[1089,-3,0],
      [1139,-13,-1.5],[1201,-26,-4],[1255,-38,-5]];
    const southGarden=[[170,-31,0],[231,-65,0],[300,-151,0],[319,-230,0],[337,-309,-10],
      [392,-388,-14],[521,-434,-16],[659,-396,-14],[770,-300,-7],[903,-241,0]];
    const northGarden=[[207,16,0],[256,74,0],[350,165,0],[430,233,0],[522,302,-7],
      [656,365,-12],[804,329,-6],[916,218,0]];
    const gardenGate=[[916,218,0],[979,238,-2],[1036,285,-7],[1084,340,-8],[1148,398,-9],[1198,491,-9],
      [1250,576,-6]];

    const colors={
      ground:'#9ca775',grass:'#9daa77',meadow:'#a1ad7c',grove:'#85946b',bankGrass:'#7c8c62',
      earth:'#a09476',bankStone:'#938b72',dolomite:'#a79e83',rockTop:'#b7ae92',rockFace:'#807665',rockCourse:'#9b9079',
      wetShelf:'#6e8980',gardenGravel:'#c2ac88',gardenGravelEdge:'#aa936f',
      gravel:'#b8aa91',gardenWalk:'#c2b49a',gardenEdge:'#b2a58b',parkWalk:'#b8ae99',
      cobble:'#a99d8d',cobbleJoint:'#948a7b',cobbleLight:'#b8ac98',sill:'#c6b79e',
      road:'#9b9587',roadEdge:'#b1a78f',bridgePad:'#b2a690',millStone:'#a49882',
      upperDeep:'#4d6b6e',upperCalm:'#587878',upperShallow:'#6c857d',
      lowerDeep:'#3e6067',lowerCalm:'#476c70',lowerShallow:'#577d7c',
      sideDeep:'#42676a',sideShallow:'#567d78',rapidLip:'#c2d3ca',rapidShade:'#86aaa0',
      sideLip:'#b7cfbe',sideFall:'#8aa89d',
    };
    const walkableMaterials=['ground','grass','meadow','grove','bankGrass','earth','bankStone','rockTop','gravel','gardenGravel','gardenGravelEdge',
      'gardenWalk','gardenEdge','parkWalk','cobble','cobbleJoint','cobbleLight','sill','road','roadEdge','bridgePad','millStone'];
    const upperKeys=['upperDeep','upperCalm','upperShallow'];
    const lowerKeys=['lowerDeep','lowerCalm','lowerShallow'];
    const sideKeys=['sideDeep','sideShallow'];
    const rapidKeys=['rapidLip','rapidShade'];
    const sideFallKeys=['sideLip','sideFall'];
    const water=new Set([...upperKeys,...lowerKeys,...sideKeys,...rapidKeys,...sideFallKeys]);
    const earth=new Set(['grass','meadow','grove','bankGrass','ground','earth']);

    const clamp=t=>Math.min(1,Math.max(0,t));
    const mix=(a,b,t)=>a+(b-a)*t;
    const smooth=t=>{t=clamp(t);return t*t*(3-2*t);};
    const mod=(a,n)=>a-Math.floor(a/n)*n;
    const quantize=z=>Math.round(z/cell)*cell;
    const {noise,hash}=createFieldTerrainGrid();
    function inside(u,v,points) {
      let result=false;
      for(let i=0,j=points.length-1;i<points.length;j=i++) {
        const [a,b]=points[i],[c,d]=points[j];
        if((b>v)!==(d>v)&&u<a+(c-a)*(v-b)/(d-b))result=!result;
      }
      return result;
    }
    function bankAt(v,bank) {
      if(v<=bank[0][1])return bank[0][0];
      for(let i=1;i<bank.length;i++) {
        const [u,last]=bank[i-1],[a,b]=bank[i];
        if(v<=b)return mix(u,a,(v-last)/(b-last));
      }
      return bank.at(-1)[0];
    }
    function banksAt(v) {
      const manor=smooth((v+155)/52)*smooth((136-v)/49);
      const westArch=25*smooth((v-142)/45)*smooth((267-v)/36);
      const eastArch=19*smooth((v-139)/54)*smooth((260-v)/40);
      return [bankAt(v,eastBank)+eastArch,mix(bankAt(v,westBank),-70,manor)+westArch];
    }

    function indexLine(points,reach) {
      const size=92,bins=new Map(),spans=[];
      let length=0;
      for(let i=1;i<points.length;i++) {
        const [u,v,z=0]=points[i-1],[a,b,h=0]=points[i],du=a-u,dv=b-v;
        const len=Math.hypot(du,dv);
        if(!len)continue;
        const span={u,v,z,du,dv,h,len,start:length};
        length+=len;
        spans.push(span);
        for(let x=Math.floor((Math.min(u,a)-reach)/size);x<=Math.floor((Math.max(u,a)+reach)/size);x++) {
          for(let y=Math.floor((Math.min(v,b)-reach)/size);y<=Math.floor((Math.max(v,b)+reach)/size);y++) {
            const key=x*128+y;
            if(!bins.has(key))bins.set(key,[]);
            bins.get(key).push(span);
          }
        }
      }
      return {length,point(distance){
        const span=spans.find(s=>distance<=s.start+s.len)??spans.at(-1);
        const t=clamp((distance-span.start)/span.len);
        return [span.u+span.du*t,span.v+span.dv*t,mix(span.z,span.h,t)];
      },near(u,v){
        let nearest=reach*reach,hit=null;
        for(const span of bins.get(Math.floor(u/size)*128+Math.floor(v/size))??[]) {
          const a=u-span.u,b=v-span.v,t=clamp((a*span.du+b*span.dv)/(span.len*span.len));
          const q=(a-t*span.du)**2+(b-t*span.dv)**2;
          if(q>=nearest)continue;
          nearest=q;
          const side=(a*span.dv-b*span.du)/span.len;
          hit={d:Math.sqrt(q),along:span.start+t*span.len,side,z:mix(span.z,span.h,t)};
        }
        return hit;
      }};
    }
    const riverLip=indexLine(rapidPath,110),sideChannel=indexLine(tributaryPath,28);
    const rapidSlots=[],slotRanges=[];
    for(let start=2,i=0;start<riverLip.length-3;i++) {
      const stop=Math.min(riverLip.length,start+5+15.3*hash(i,31));
      const mid=riverLip.point((start+stop)/2);
      const a=riverLip.point(start),b=riverLip.point(stop),du=b[0]-a[0],dv=b[1]-a[1],len=Math.hypot(du,dv);
      const bend=2.2*(hash(i,16)-.5);
      rapidSlots.push({points:[[mid[0],mid[1]-3.6+bend,upper],[mid[0],mid[1]+.8+bend,upper-5],
        [mid[0]+.45,mid[1]+9+bend,lower]],halfWidth:(stop-start)/2,across:[du/len,dv/len]});
      slotRanges.push([start,stop]);
      start=stop+2.3+8.3*hash(i,91);
    }

    const bridgeLength=Math.hypot(east[0]-west[0],east[1]-west[1]);
    const axisU=(east[0]-west[0])/bridgeLength,axisV=(east[1]-west[1])/bridgeLength;
    const bridgePoint=(s,q,z=deck)=>[west[0]+s*axisU+q*axisV,west[1]+s*axisV-q*axisU,z];
    const spanEnds=[0,...Array.from({length:7},(_,i)=>28+(bridgeLength-28)*i/6)];
    const spans=spanEnds.slice(1).map((end,i)=>[spanEnds[i],end]);
    const bridge={west,east,level:deck,halfWidth:8,length:bridgeLength,spans,angle:heading+Math.atan2(axisV,axisU)*180/Math.PI,
      spring:-42.5,rise:15.8,
      point:bridgePoint,archCenters:spans.map(([a,b])=>bridgePoint((a+b)/2,0))};
    function bridgePad(u,v) {
      const du=u-west[0],dv=v-west[1],s=du*axisU+dv*axisV,n=du*axisV-dv*axisU;
      return Math.abs(n)<=12.5&&(s>=-4.2&&s<=4.2||s>=bridgeLength-4.2&&s<=bridgeLength+26);
    }

    const safeEdge=indexLine([...safe,safe[0]],100),estateEdge=indexLine([...estate,estate[0]],42);
    const nearBankWest=[-390,-330,-268,-180,-109,-59,6,72,112,140,164].map(v=>[banksAt(v)[1]+8,v,v< -320?-23:-27]);
    nearBankWest.push(west);
    const nearBankEast=[-615,-498,-390,-340,-266,-179,-109,-37,41,94,127,184,247,310,420,535]
      .map(v=>[banksAt(v)[0]-31,v,v<=24?-17:-22]);
    const siteRoad=[[54,-389,-17.5],[66,-284,-15],[56,-194,-15],[42,-142,-17.5]];
    const townLots=[[293,456,51,34,297,439],[354,481,40,33,350,464.5],[421,507,47,28,421,493],
      [496,547,58,36,503,529],[564,579,51,33,558,562.5],[670,582,46,30,674,567]];
    const frontPaths=townLots.map(([, , , ,u,v])=>[[[u,v,-15],[u,v-26,-15]],4.5,'parkWalk']);
    const lotLane=[[383,450,-15],[384,469,-15],[384,479,-15]],sideDoor=[[384,469,-15],[376,469,-15]];
    const millDoor=[[138,304,-20],[148,305,-20],[159,308,-18]];
    const gardenSeats=[[446,264,-2.5,29,26],[583,-393,-12.5,29,25]];
    const gardenEntries=[[[430,233,0],gardenSeats[0]],[[583,-416,-15],gardenSeats[1]]];
    const pathSpecs=[[approach,22,'cobble'],[southGarden,7.7,'gardenWalk'],[northGarden,7.7,'gardenWalk'],
      [gardenGate,7.3,'parkWalk'],[nearBankWest,4.9,'parkWalk'],[nearBankEast,5.5,'parkWalk'],
      [siteRoad,7,'road'],[westRoad,10,'road'],[eastRoad,11,'road'],[eastTrail,5.5,'parkWalk'],
      [townRoad,10,'road'],[southRoad,10,'road'],[driveway,6.6,'road'],[lotLane,4.6,'parkWalk'],[sideDoor,4.6,'parkWalk'],
      [millDoor,5.5,'parkWalk'],...gardenEntries.map(path=>[path,5,'gardenWalk']),...frontPaths];
    const roads=pathSpecs.map(([points,width,material])=>({width,material,at:indexLine(points,width+13).near}));
    const walks={approach,northGarden,southGarden,gardenGate,westRoad,eastRoad,eastTrail,townRoad,southRoad};
    function nearPath(u,v,margin=0) {
      return bridgePad(u,v)||roads.some(({width,at})=>(at(u,v)?.d??Infinity)<=width+margin);
    }

    const upperShelf=[[-198,-483,31,12],[-138,-432,41,19],[-104,-387,18,8],[-176,-353,43,18],
      [-87,-323,26,11],[-158,-296,28,10],[-131,-255,25,8],[-205,-187,27,15],[-184,-121,18,11]];
    function river(u,v,eastU,westU,roughness,grain) {
      const lip=riverLip.near(u,v);
      const direction=lip?Math.sign(lip.side)*lip.d:Math.sign(v-bankAt(u,rapidByU))*140;
      const distance=Math.min(u-eastU,westU-u);
      const brink=3.6*noise(u/24,v/21)-4.6;
      const z=direction<brink?upper:lower;
      if(lip&&direction>=-13&&direction<=15.5) {
        const spilling=slotRanges.some(([start,stop])=>lip.along>start+(grain-.5)*1.8&&lip.along<stop+(grain-.5)*1.8);
        if(z===upper) {
          if(direction<brink-2.8)return [upper,grain>.47?'upperShallow':'upperCalm'];
          if(spilling)return [upper,grain>.78?'rapidLip':grain>.57?'rapidShade':'upperShallow'];
          return [upper,grain>.66?'rockTop':'dolomite'];
        }
        if(direction<3.5+8*grain) {
          if(spilling)return [lower+5,direction<1.5&&grain>.58?'rapidShade':'wetShelf'];
          return [lower+5,grain>.56?'dolomite':'rockCourse'];
        }
        return [lower,spilling&&grain>.49?'lowerShallow':'lowerCalm'];
      }
      if(z===upper&&(distance<12&&roughness>.49||upperShelf.some(([a,b,du,dv])=>((u-a)/du)**2+((v-b)/dv)**2<.8+.45*grain))) {
        if(grain>.44)return [upper+(grain>.66?2.5:0),roughness>.55?'bankGrass':'dolomite'];
        return [upper,'upperShallow'];
      }
      if(distance<(z===upper?17:13)+5*grain)return [z,z===upper?'upperShallow':'lowerShallow'];
      if(direction>=3.8&&direction<24&&grain>.53)return [lower,'lowerShallow'];
      return [z,z===upper?(roughness>.53?'upperCalm':'upperDeep'):(roughness>.54?'lowerCalm':'lowerDeep')];
    }

    function sample(u,v) {
      const [eastU,westU]=banksAt(v),large=noise(u/120,v/102),grain=noise(u/31,v/27);
      const depth=sideChannel.near(u,v);
      const onPad=bridgePad(u,v);
      const onMill=u>=90&&u<=142&&v>=282&&v<=324.5;
      if(!onPad&&!onMill&&depth) {
        const width=5.1+2.4*large+(depth.along>sideChannel.length-19?1.5:0);
        if(depth.d<=width) {
          const z=Math.max(lower,depth.z);
          const falling=depth.along>sideChannel.length-64&&depth.along<sideChannel.length-42;
          return {z,material:falling?(grain>.48?'sideLip':'sideFall'):depth.d>width-2?'sideShallow':'sideDeep'};
        }
      }
      if(u>eastU&&u<westU&&!onPad&&!onMill) {
        const [z,material]=river(u,v,eastU,westU,large,grain);
        return {z,material};
      }
      const isWest=u>=westU||onMill;
      const bankDistance=isWest?Math.max(0,u-westU):Math.max(0,eastU-u);
      const bankZ=(isWest?v< -321:v<84)?upper:lower;
      const backZ=isWest?-11+large*7:-12+large*8;
      let z=mix(bankZ+2.5,mix(-21+large*5,backZ,smooth((bankDistance-27)/68)),smooth(bankDistance/31));
      let material=large<.31?'grove':large>.56?'meadow':'grass';
      if(bankDistance<18)material=bankDistance<6?'gravel':grain>.53?'bankStone':'bankGrass';
      if(bankDistance>=18&&bankDistance<48&&large<.59)material='bankGrass';
      const bridgeBank=isWest?smooth((v-188)/12)*smooth((273-v)/37):0;
      if(bridgeBank&&bankDistance<63) {
        const lowShelf=mix(bankZ+2.5,bankZ+8.5,smooth(bankDistance/46));
        z=mix(z,Math.min(z,lowShelf),bridgeBank*(1-smooth((bankDistance-38)/25)));
        if(bridgeBank>.34&&bankDistance<32)material=grain>.49?'gravel':'bankGrass';
      }
      if(depth&&depth.d<17&&!onMill) {
        z=mix(depth.z+2.5,z,smooth((depth.d-6)/11));
        material=depth.d<10?'bankStone':'bankGrass';
      }

      const inGarden=inside(u,v,safe),inEstate=inside(u,v,estate);
      const dry=u>=54&&u<=948&&Math.abs(v)<=187.5;
      if(inGarden||dry)material=localGrass(u,v,large,grain);
      const skirt=safeEdge.near(u,v),manor=estateEdge.near(u,v);
      if(inGarden||inEstate||dry)z=0;
      else {
        if(skirt)z*=smooth(skirt.d/52);
        if(manor)z*=smooth(manor.d/24);
      }
      if(isWest&&u>265&&v>290&&v<720)z=mix(z,u<700?-15:-10,smooth((v-290)/75));
      if(dry||inGarden||inEstate)z=0;

      for(const {width:baseWidth,material:surface,at} of roads) {
        const road=at(u,v);
        if(!road)continue;
        const width=surface==='cobble'?mix(baseWidth,4.6,smooth((road.along-931)/205)):baseWidth;
        if(road.d>width+8)continue;
        z=mix(road.z,z,smooth((road.d-width)/8));
        if(road.d>width)continue;
        material=road.d>width-1.9?(surface==='road'?'roadEdge':'gardenEdge'):surface;
        if(surface==='cobble') {
          if(road.along<125) {
            const row=Math.floor(u/7.5),edge=mod(u,7.5)<1.55||mod(v-row*2.9,6.7)<1.22;
            material=edge?'cobbleJoint':grain>.52?'cobbleLight':'cobble';
          } else if(road.along>=1040)material=grain>.52?'meadow':'gardenEdge';
          else material=road.along<290?'cobbleLight':'gardenWalk';
        }
      }
      for(const [a,b,w,d] of townLots) {
        const rim=Math.max(Math.abs(u-a)-w/2,Math.abs(v-b)-d/2);
        if(rim<=5.5)z=mix(-15,z,smooth((rim-1.4)/4.1));
      }
      for(const [a,b,h,w,d] of gardenSeats) {
        const gap=Math.max(Math.abs(u-a)-w,Math.abs(v-b)-d);
        if(gap<8)z=mix(h,z,smooth(gap/8));
        const paved=((u-a)/w)**4+((v-b)/d)**4;
        if(h===-12.5&&paved<1)material=paved>.69?'gardenGravelEdge':'gardenGravel';
      }
      if(onMill) {
        z=-20;
        if(u>101&&v>290)material='millStone';
      }
      if(onPad) {
        z=deck;
        material='bridgePad';
      }
      if(u>=68.5&&u<=83&&Math.abs(v)<=7.5)material='sill';
      if(dry||inGarden||inEstate)z=0;
      return {z,material};
    }
    function localGrass(u,v,large,grain) {
      const meadow=large*.58+grain*.42;
      const walked=Math.abs(v-10)<39&&u>250&&u<1050;
      return (walked?meadow+.08:meadow)>.57?'meadow':'grass';
    }
    const snap=(u,v)=>[500+Math.round((u-500)/cell)*cell,Math.round(v/cell)*cell];
    const shadeSteps=[.69,.79,.88,.95,1,1.055,1.105];
    const rad=heading*Math.PI/180,sin=Math.sin(rad),cos=Math.cos(rad);
    const terrain={base:'land',color:colors.meadow,colors,walkableMaterials,nearPath,sample,walks,bridge,shadeSteps,
      elevation(u,v){return quantize(sample(...snap(u,v)).z);},
      features:[{shape:'area',level:0,material:'grass',points:[[54,-188],[948,-188],[948,188],[54,188]]
        .map(([u,v])=>[-(u-500)*sin-v*cos,(u-500)*cos-v*sin])}],
      build(renderer,camera) {
        const half=430,width=2*half+1,area=width*width,origin=25;
        const grid={...createFieldTerrainGrid(),cell,half,width,area},palette={},ramps={},materials=[];
        for(const [name,color] of Object.entries(colors)) {
          const rgb=Number.parseInt(color.slice(1),16),channels=[rgb>>>16,rgb>>>8&255,rgb&255];
          const shades=ramps[name]=shadeSteps.map(s=>channels.reduce((p,c)=>(p<<8)|Math.min(255,Math.round(c*s)),0));
          const start=palette[name]=grid.ramp(...shades);
          for(let i=0;i<shades.length;i++)materials[start+i]=name;
        }
        const heights=new Uint8Array(area),tops=new Uint16Array(area),faces=new Uint16Array(area),raw=new Float32Array(area);
        let highest=origin;
        for(let r=0;r<width;r++)for(let c=0;c<width;c++) {
          const i=r*width+c,u=500+(r-half)*cell,v=(half-c)*cell,{z,material}=sample(u,v);
          const foaming=rapidKeys.includes(material)||sideFallKeys.includes(material);
          raw[i]=z;
          heights[i]=origin+Math.round(z/cell);
          tops[i]=palette[material];
          faces[i]=foaming?palette[rapidKeys.includes(material)?'rapidShade':'sideFall']+4:
            palette[earth.has(material)?material:water.has(material)||material==='dolomite'||material==='rockTop'?'rockFace':'bankStone']+3;
          highest=Math.max(highest,heights[i]);
        }
        for(let r=0;r<width;r++)for(let c=0;c<width;c++) {
          const i=r*width+c,z=raw[i],material=materials[tops[i]];
          const du=((r+1<width?raw[i+width]:z)-(r?raw[i-width]:z))/(2*cell);
          const dv=((c?raw[i-1]:z)-(c+1<width?raw[i+1]:z))/(2*cell);
          tops[i]+=4+(water.has(material)?0:Math.round(Math.max(-1.65,Math.min(1.65,(du*.7-dv*.47)*1.5))));
        }
        const surface={...renderer,drawStack(canvas,volume,angle,options) {
          return renderer.drawStack(canvas,volume,angle,{...options,surface:true});
        }};
        const baked=bakeFieldTerrain(surface,camera,grid,origin,heights,tops,highest,(_r,_c,i,z)=>{
          if(faces[i]===palette.rapidShade+4&&z>=origin+Math.round(lower/cell))return palette.rapidShade+(z===heights[i]-1?4:3);
          if(faces[i]===palette.rockFace+3&&z>=origin+Math.round(lower/cell)&&z<origin+Math.round(upper/cell)) {
            return palette[z%3===0?'rockCourse':'rockFace']+3;
          }
          if(z<origin+Math.round(lower/cell)&&(faces[i]===palette.rapidShade+4||faces[i]===palette.sideFall+4))return palette.rockFace+3;
          return faces[i];
        });
        function materialAt(u,v) {
          const r=Math.round((u-500)/cell)+half,c=half-Math.round(v/cell);
          return r>=0&&r<width&&c>=0&&c<width?materials[tops[r*width+c]]:null;
        }
        const isWater=(u,v)=>water.has(materialAt(u,v));
        const rgb=keys=>keys.flatMap(key=>ramps[key]);
        const side=rgb(sideKeys),waterGroups={upper:rgb(upperKeys),lower:rgb(lowerKeys),side,tributary:side};
        return {...baked,materialAt,nearPath,banksAt,isWater,isRiver:isWater,
          underElevation:baked.elevation,underMaterialAt:materialAt,
          rapidPath,rapidSlots,tributaryPath,tributaryFallPath,
          waterLevels:{upper,lower},waterGroups,waterColors:rgb([...upperKeys,...lowerKeys,...sideKeys]),
          shallowWaterColors:rgb(['upperShallow','lowerShallow','sideShallow']),rapidColors:rgb(rapidKeys),sideFallColors:rgb(sideFallKeys),
          bridgeEnds:[west,east],bridgeHalfWidth:bridge.halfWidth};
      },
    };
    return {terrain,assets:[],props:[]};
  }

  function kuldigaBridge(terrain) {
    const {bridge}=terrain,{length,halfWidth,level,point,angle,spans}=bridge;
    const base=-57.5,road=level-base,spring=bridge.spring-base,crown=bridge.rise;
    const colors={
      brick:['#67332a','#a35440','#bc7256'],brickLight:['#784436','#b16a50','#ce8868'],
      brickDark:['#56352d','#814938','#a96c52'],archRing:['#915541','#c08768','#dfae88'],
      stone:['#635b53','#948477','#b6a48e'],stoneLight:['#837468','#aa9b8a','#cab8a1'],
      mortar:['#625348','#86756a','#ae9a83'],road:['#81766a','#b0a292','#c8baaa'],
      curb:['#867866','#b8a58f','#d4c2a8'],iron:['#352e2a','#4c4640','#6b6055'],
      glass:['#73651e','#a7995f','#c7b88c'],
    };
    const assets=[],props=[];
    const box=(x,y,z,w,d,h,ink)=>'b '+[x,y,z,w,d,h,0,ink].join(' ');
    const line=(x,y,z,a,b,c,r,ink)=>'l '+[x,y,z,a,b,c,r,ink].join(' ');
    const oval=(x,y,z,w,d,h,ink)=>'e '+[x,y,z,w,d,h,ink].join(' ');

    for(let i=0;i<spans.length;i++) {
      const [a,b]=spans[i],span=b-a,archWidth=span*.395;
      const label=`lv-venta-arch-${i+1}`,center=(a+b)/2;
      const parts=[];
      const brick=i>4?'brickLight':'brick';
      const half=span/2,fillTop=road-1.1;
      const underside=y=>spring+crown*Math.sqrt(Math.max(0,1-(y/archWidth)**2));
      for(let j=0;j<29;j++) {
        const y=-half+(j+.5)*span/29;
        const rise=underside(y);
        parts.push(box(0,y,(rise+fillTop)/2,halfWidth,span/56,(fillTop-rise)/2,
          j%6===2?'brickDark':brick));
      }
      parts.push(box(0,0,road-1.15,halfWidth,half+.13,1.15,'road'));
      parts.push(box(0,0,road-.17,halfWidth-1.8,half,.17,'road'));
      for(const x of [-6.75,6.75])parts.push(box(x,0,road+.15,1.05,half,.17,'curb'));

      for(const x of [-halfWidth,halfWidth]) {
        parts.push(box(x,0,road+1.6,.91,half+.13,1.75,brick),
          box(x,0,road+3.5,1.26,half+.16,.57,'curb'));
        for(let j=0;j<18;j++) {
          const a=j*Math.PI/18,b=(j+1)*Math.PI/18;
          const y=t=>archWidth*Math.cos(t),z=t=>spring+crown*Math.sin(t)+.21;
          parts.push(line(x,y(a),z(a),x,y(b),z(b),1.02,j%5===0?'brickLight':'archRing'));
        }
        for(const h of [road-3.3,road-6.1,road-9.35]) {
          const clear=archWidth*Math.sqrt(Math.max(0,1-((h-spring)/crown)**2))+.85;
          if(h>spring+crown)parts.push(line(x,-half,h,x,half,h,.33,'brickDark'));
          else if(clear<half) {
            parts.push(line(x,-half,h,x,-clear,h,.32,'brickDark'),line(x,clear,h,x,half,h,.32,'brickDark'));
          }
        }
      }
      if(i===1||i===3||i===5) {
        const x=7.4,y=i===1?-2.8:3.3;
        parts.push(line(x,y,road+3.2,x,y,road+10.5,.65,'iron'),
          box(x,y,road+10.85,1.12,1.12,1.08,'glass'),box(x,y,road+12.12,1.28,1.28,.43,'iron'));
      }
      assets.push({label,parts,colors,surface:true,lattice:true,bounds:{radius:20,height:road+14}});
      const [u,v]=point(center,0);
      props.push({label,at:[[u,v,1,angle,null,1,base]]});
    }

    for(let i=0;i<=7;i++) {
      const label=`lv-venta-pier-${i+1}`,end=i===0||i===7;
      const d=end?3.25:2.8;
      const footing=i<=1?8.3:9.65;
      const parts=[box(0,0,7.8,footing,d,7.8,'stone'),
        box(0,0,spring+3,8.25,d-.2,3.3,'brickDark'),
        box(0,0,spring+10,8.05,d-.26,8.2,'brick')];
      for(const x of [-1,1]) {
        const nose=i<=1?2.05:3.35;
        parts.push(oval(x*(footing-1.7),0,7.8,nose,d+.1,8.75,'stone'),
          oval(x*(footing-1.6),0,spring,Math.min(nose,2.45),d+.15,1.45,'stoneLight'));
        for(const z of [5.3,9.0,12.6]) {
          parts.push(line(x*(footing+1),-d,z,x*(footing+1),d,z,.38,'mortar'));
          parts.push(line(x*(footing+.65),.4+(z%2),z-1.22,x*(footing+.65),.4+(z%2),z+1.32,.42,'stoneLight'));
        }
      }
      assets.push({label,parts,colors,surface:true,lattice:true,bounds:{radius:16,height:road}});
      const [u,v]=point(spans[i]?.[0]??length,0);
      props.push({label,at:[[u,v,1,angle,null,1,base]]});
    }
    return {assets,props};
  }

  function kuldigaGarden(ground,camera) {
    const assets=[],props=[];
    const colors={
      bark:["#5d503c","#76634b","#908266"], birch:["#7d786a","#a29c8b","#c1bb9f"],
      shadow:["#40593e","#516c4b","#657e53"], leaf:["#526b42","#6b8452","#839763"],
      lime:["#657b4a","#7c9257","#95a86a"], alder:["#4e6949","#607d55","#789068"],
      bronze:["#414941","#586055","#747966"], gray:["#72776b","#8e9182","#afb3a0"],
      limestone:["#797b6c","#9a9b88","#b5b39a"], soil:["#747354","#89866b","#a19d80"],
      oak:["#625441","#806c50","#a18a63"], iron:["#464641","#585c51","#6f7466"],
      straw:["#8f7942","#b29d5a","#c7b77b"], flower:["#9f9b69","#c3bd88","#ded5a9"],
    };
    const unit=1.52;
    function make(label,radius,height,draw,lattice=false) {
      const model=kuldigaModel(unit,0,0);
      draw(model);
      const at=[];
      assets.push({label,parts:model.parts,colors,bounds:{radius,height},lattice});
      props.push({label,at});
      return at;
    }
    let seed=1779;
    const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
    const range=(a,b)=>a+(b-a)*random();

    function tree(name,height,width,pale,canopy) {
      return make(`lv-garden-tree-${name}`,24,43,({oval,rod})=>{
        const lean=range(-2.7,2.7);
        const trunk=pale?"birch":"bark";
        rod([0,0,-1],[lean,0,height*.85],height*.038,trunk);
        for(let i=0;i<7;i++) {
          const a=i*2.4, radial=width*range(.31,.61), level=height*range(.59,.77);
          const u=Math.cos(a)*radial,v=Math.sin(a)*radial;
          rod([lean*.46,0,height*.36],[u,v,level],height*.021,trunk);
          oval(u,v,level,width*range(.42,.67),width*range(.44,.68),height*range(.13,.20),
            i%4===0?"shadow":canopy);
          oval(u*.87,v*.82,level+height*.087,width*.43,width*.45,height*.12,i%3===0?"lime":canopy);
        }
        oval(lean,0,height*.83,width*.58,width*.56,height*.185,canopy);
      });
    }
    const specimens=[
      tree("linden",40,16,false,"leaf"),tree("old-linden",45,20,false,"shadow"),
      tree("alder",34,14,false,"alder"),tree("birch",38,12,true,"lime"),
      tree("sapling",23,10,false,"alder"),
    ];
    const planted=[];
    const gardenRooms=[[446,257],[583,-398]];
    const clusters=[
      [273,331,47,36,5],[523,391,64,36,7],[682,430,47,32,6],[861,388,58,25,6],
      [250,-359,38,30,6],[460,-434,61,37,7],[659,-419,66,32,8],[814,-433,42,37,6],
      [536,-467,30,13,4],[699,-458,26,16,4],[771,-388,23,24,4],
      [1326,310,72,39,7],[1269,-254,46,25,5],
      [-302,154,44,20,5],[-368,-142,35,44,6],[-413,55,41,30,5],
    ];
    const planting=new Set(["grass","meadow","grove","bankGrass"]);
    function dry(u,v,radius) {
      const z=ground.elevation(u,v);
      return [[u,v],[u-radius,v],[u+radius,v],[u,v-radius],[u,v+radius]]
        .every(([a,b])=>!ground.isWater?.(a,b)&&Math.abs(ground.elevation(a,b)-z)<=2.5);
    }
    for(const [u,v,ru,rv,count] of clusters) {
      let placed=0;
      for(let i=0;i<count*9&&placed<count;i++) {
        const a=u+range(-ru,ru),b=v+range(-rv,rv);
        if(!planting.has(ground.materialAt(a,b))||!dry(a,b,3.1))continue;
        if(gardenRooms.some(([x,y])=>Math.hypot(a-x,b-y)<47))continue;
        if(planted.some(([x,y])=>Math.hypot(a-x,b-y)<18))continue;
        const variant=(i+placed)%specimens.length;
        const size=unit*range(.81,1.08),angle=camera.heading+45*Math.round(range(-3,3));
        specimens[variant].push([a,b,size,angle,null,1,ground.elevation(a,b)]);
        planted.push([a,b]);
        placed++;
      }
    }

    const statue=make("lv-garden-bronze",10,15,({box,rod,oval})=>{
      box(-5.7,5.7,-4.8,4.8,-.1,1.5,"gray",.55);
      box(-4.4,4.4,-3.7,3.7,1.2,3.8,"limestone",.44);
      oval(0,0,6.6,1.75,1.65,3.1,"bronze");
      oval(-.35,0,10.1,1.5,1.55,2.3,"bronze");
      oval(-.8,.35,13.2,1.15,1.07,1.25,"bronze");
      rod([-.7,-1.4,11],[.1,-3.2,8.75],.77,"bronze");
      rod([-.4,1.24,11],[.9,3.65,11.75],.76,"bronze");
    });
    const ode=make("lv-garden-stone-form",10,10,({box,oval,rod})=>{
      box(-5.4,5.4,-4.6,4.6,-.06,2.3,"limestone",.55);
      oval(-1.05,0,5.2,2.35,1.92,3.38,"gray");
      oval(1.55,0,5.9,1.98,1.65,3.5,"limestone");
      rod([-2.9,0,5.05],[2.5,0,9.15],.86,"gray");
    });
    const bench=make("lv-garden-bench",11,8,({box,rod})=>{
      for(const v of [-6.25,6.25]) {
        rod([-1.7,v,-.1],[-1.35,v,3.05],.67,"iron");
        rod([2.1,v,-.1],[1.95,v,6.2],.65,"iron");
      }
      box(-2.6,2.8,-8.2,8.2,2.82,3.82,"oak",.21);
      box(1.56,2.72,-8.04,8.04,4.5,6.4,"oak",.21);
    },true);
    const bed=make("lv-garden-perennials",16,10,({oval,rod})=>{
      oval(0,0,.58,15.2,11.6,1.57,"limestone");
      oval(0,0,1.38,13.65,10,1.08,"soil");
      for(let i=0;i<24;i++) {
        const angle=i*2.39996,span=Math.sqrt((i+.7)/24);
        const u=12.15*Math.cos(angle)*span,v=8.2*Math.sin(angle)*span;
        oval(u,v,2.25,2.42,2.28,1.65,i%3===0?"alder":"lime");
        if(i%5===1)continue;
        const height=i%3===0?5.2:4.26;
        rod([u,v,1.1],[u+.2,v,height],.59,"leaf");
        oval(u+.2,v,height,1.69,1.56,1.07,i%3===0?"straw":"flower");
      }
    },true);
    const shrubs=make("lv-garden-low-shrubs",15,9,({oval})=>{
      for(const [u,v,height] of [[-6.4,-2.1,4.7],[0,1.6,6.6],[6.8,3.9,4.4]]) {
        oval(u,v,height*.44,4.6,4,3.2,"shadow");
        oval(u+.38,v,height*.83,3.9,3.7,2.45,"alder");
        oval(u+1.2,v+1.5,height,2.6,2.5,1.5,"lime");
      }
    },true);
    function set(item,u,v,yaw,width,depth) {
      const angle=yaw*Math.PI/180;
      const contacts=[[0,0],[-width,-depth],[-width,depth],[width,-depth],[width,depth]];
      for(const [du,dv] of [[0,0],[2.5,0],[-2.5,0],[0,2.5],[0,-2.5],[5,0],[0,5]]) {
        const a=u+du,b=v+dv,z=ground.elevation(a,b);
        if(!contacts.every(([x,y])=>{
          const p=a+x*Math.cos(angle)-y*Math.sin(angle),q=b+x*Math.sin(angle)+y*Math.cos(angle);
          return !ground.isWater(p,q)&&ground.elevation(p,q)===z;
        }))continue;
        item.push([a,b,unit,camera.heading+yaw,null,1,z]);
        return;
      }
    }
    set(statue,447,253,-16,5.7,4.8);
    set(bench,467,276,8,2.4,6.3);
    set(bed,437,273,-26,14,10.5);
    set(shrubs,450,282,-11,12,7.9);
    set(ode,585,-400,16,5.4,4.6);
    set(bench,598,-409,22,2.4,6.3);
    set(bed,579,-385,12,14,10.5);
    set(shrubs,595,-378,32,12,7.9);
    for(const [u,v,angle] of [[526,-462,5],[550,-449,37],[610,-446,34],[634,-435,23],
      [666,-424,-12],[689,-413,-31],[712,-395,-41]]) {
      if(!planting.has(ground.materialAt(u,v))||ground.nearPath(u,v,3)||!dry(u,v,4))continue;
      shrubs.push([u,v,unit*.82,camera.heading+angle,null,1,ground.elevation(u,v)]);
    }
    return {assets,props:props.filter(prop=>prop.at.length)};
  }

  function kuldigaTown(ground) {
    const assets=[],props=[];
    const colors={
      stone:["#696253","#8c8370","#a89c85"],stoneLight:["#8f8470","#aaa08b","#c5b99e"],
      lime:["#a59e84","#c4bea4","#ded8be"],wash:["#9c8e70","#b7a787","#d3c1a0"],
      ochre:["#8a6447","#ad8357","#cb9f68"],green:["#656b52","#818467","#a0a083"],
      redWood:["#785742","#996e54","#b78b6a"],weathered:["#666254","#8a816c","#a99d83"],
      darkWood:["#615244","#80694f","#a18764"],plank:["#715c46","#8b7358","#af9371"],
      trim:["#aaa089","#ccc0a4","#e2d7ba"],oak:["#725b40","#967650","#b49365"],
      glass:["#465451","#606e65","#818e7e"],darkGlass:["#373b34","#4e5650","#6a7164"],
      tile:["#865644","#a96d4f","#bf8762"],burntTile:["#734c3d","#905b47","#ae755b"],
      paleTile:["#966747","#ab7854","#c88f67"],tin:["#656461","#82817b","#a29d90"],
      soffit:["#635143","#786555","#96806a"],brick:["#795345","#956a55","#b3866c"],
      boardRoof:["#494a45","#5e5f57","#76766b"],boardEdge:["#443d33","#595348","#696257"],
      earthWood:["#89694e","#a58363","#c4a080"],yardStone:["#8b7d68","#a3947e","#bcac92"],
    };
    const unit=1.65;

    function structure(label,u,v,baseZ,reach,top,make,surface=false) {
      const parts=[];
      const xyz=(x,y,z)=>[-y/unit,x/unit,z/unit];
      function add(kind,values,material) {
        parts.push(`${kind} ${values.map(value=>Number(value.toFixed(3))).join(" ")} ${material}`);
      }
      function box(a,b,c,d,z,h,material) {
        add("b",[...xyz((a+b)/2,(c+d)/2,(z+h)/2),(d-c)/(2*unit),(b-a)/(2*unit),(h-z)/(2*unit),0],material);
      }
      function rod(a,b,radius,material) {
        add("l",[...xyz(...a),...xyz(...b),radius/unit],material);
      }
      function oval(x,y,z,rU,rV,rZ,material) {
        add("e",[...xyz(x,y,z),rV/unit,rU/unit,rZ/unit],material);
      }
      make({box,rod,oval});
      const id=`lv-${label}`;
      assets.push({label:id,parts,colors,surface,bounds:{radius:Math.ceil(reach/unit)+3,height:Math.ceil(top/unit)+3}});
      props.push({label:id,at:[[u,v,unit,309,null,1,baseZ]]});
    }

    function face({box},axis,plane,side,a,b,z,h,material,depth=1.25) {
      const lo=Math.min(plane-side*.32,plane+side*depth),hi=Math.max(plane-side*.32,plane+side*depth);
      if(axis==='u')box(lo,hi,a,b,z,h,material);
      else box(a,b,lo,hi,z,h,material);
    }

    function window(model,axis,plane,side,at,z,width,height,shutters=false) {
      const span=width/2;
      face(model,axis,plane,side,at-span-.73,at+span+.73,z-.44,z+height+.5,'trim',1.38);
      face(model,axis,plane,side,at-span,at+span,z+.38,z+height-.31,'glass',1.74);
      face(model,axis,plane,side,at-span-.8,at+span+.85,z-.6,z+.26,'trim',1.85);
      if(width>=5.2)face(model,axis,plane,side,at-.48,at+.48,z+.28,z+height,'trim',1.94);
      if(shutters)for(const edge of [-1,1]) {
        const k=at+edge*(span+1.75);
        face(model,axis,plane,side,k-1.06,k+1.06,z-.2,z+height+.21,'green',1.8);
      }
    }

    function door(model,axis,plane,side,at,base,width,height,transom=false) {
      const span=width/2;
      face(model,axis,plane,side,at-span-.67,at+span+.67,base+.12,base+height+.6,'soffit',1.52);
      face(model,axis,plane,side,at-span,at+span,base+.55,base+height,'oak',1.91);
      if(transom)face(model,axis,plane,side,at-span+.45,at+span-.45,base+height-2.2,base+height-.3,'darkGlass',2.04);
      face(model,axis,plane,side,at-span-1.15,at+span+1.15,0,base+1.2,'stoneLight',3.15);
    }

    function roof({box,rod},axis,length,cross,z,rise,pigment,form,alongOffset=0,crossOffset=0) {
      const point=(a,b,h)=>axis==='u'?[a+alongOffset,b+crossOffset,h]:[b+crossOffset,a+alongOffset,h];
      function slab(a,b,c,d,bottom,top,material) {
        const low=point(a,c,bottom),high=point(b,d,top);
        box(low[0],high[0],low[1],high[1],bottom,top,material);
      }
      const hip=form==='hip'?length*.20:form==='mansard'?length*.095:0;
      const spanAt=t=>form==='mansard'?(t<.65?1-.47*t/.65:.53*(1-t)/.35):1-t;
      slab(-length-.35,length+.35,-cross-.3,cross+.3,z-.75,z+.85,'soffit');
      const levels=Math.ceil(rise/1.24);
      for(let i=0;i<levels;i++) {
        const t=i/levels,next=(i+1)/levels,side=cross*Math.max(.045,spanAt(t)),end=length-hip*t;
        slab(-end,end,-side,side,z+rise*t-.24,z+rise*next+.11,pigment);
      }
      const a=length-hip;
      const edge=pigment==='boardRoof'?'boardEdge':pigment==='tin'?'soffit':'burntTile';
      rod(point(-a,0,z+rise),point(a,0,z+rise),.66,edge);
      if(pigment==='boardRoof')for(let at=-a+3.5;at<a-1.6;at+=6.9) {
        for(const side of [-1,1])rod(point(at,side*(cross-.4),z+.6),point(at,0,z+rise-.18),.35,'boardEdge');
      }
    }

    function mill() {
      const u=114,v=303;
      structure('castle-mill',u,v,ground.elevation(u,v),29,46,model=>{
        const {box,rod,oval}=model;
        box(-21.9,19.1,-18.75,19.1,0,4.2,'stone');
        box(-20.8,17.1,-18.25,18.7,3.2,15.95,'lime');
        box(-21.0,17.4,-18.45,18.95,14.5,16.4,'soffit');
        roof(model,'v',20.6,21.75,16,19.8,'tile','mansard');

        // The mezzanine gable sits at the same height as the main mansard ridge.
        box(13,23,-7.8,8.95,0,24.7,'lime');
        box(17.0,23.6,-8.05,9.2,23.2,25.0,'trim');
        roof(model,'u',10.9,9.4,24.7,11.1,'burntTile','gable',13.54,.55);
        for(let i=0;i<8;i++) {
          const lower=24.7+i*1.37,span=8.12*(1-i/8);
          box(22.25,23.78,.55-span,.55+span,lower,lower+1.58,'lime');
        }
        for(const p of [-7.65,8.78]) {
          box(22.8,24.15,p-.52,p+.52,2.1,23.64,'stoneLight');
          for(const z of [4.8,9.1,13.3,17.45,21.6])box(23.3,24.4,p-.85,p+.85,z,z+.91,'trim');
        }
        oval(24.04,.65,30.75,1.08,1.43,1.66,'darkGlass');
        for(const p of [-4.45,4.63])window(model,'u',23,1,p,16.9,3.45,5.92);
        for(const p of [-13.9,14.0]) {
          window(model,'u',17.1,1,p,5.2,4.25,7.35);
          box(10.35,16.65,p-2.85,p+2.85,18.6,23.65,'wash');
          window(model,'u',16.65,1,p,18.95,3.3,4.12);
          box(9.95,17.4,p-3.26,p+3.26,22.82,24.33,'burntTile');
        }
        for(const p of [-9.5,0,10])window(model,'v',18.7,1,p,5.0,4.35,7.14);
        window(model,'u',23,1,-4.63,4.7,3.35,6.3);
        door(model,'u',23,1,.9,0,4.7,10.1,true);
        box(22.3,26.1,-2.95,4.56,0,.98,'stoneLight');
        box(22.43,24.86,-2.67,4.22,.87,1.62,'stoneLight');
        for(const p of [-17.1,16.2])rod([16.1,p,16],[16.1,p,3.6],.56,'soffit');
        box(-6.45,.24,-4.2,1.6,31.4,41.4,'brick');
        box(-6.95,.76,-4.62,2.03,40.2,42.3,'burntTile');
        box(-5.97,-.18,-3.78,1.19,42.13,42.75,'darkGlass');
      });
    }

    function house(index,lot) {
      const [u,v,width,depth,eaves,rise,wall,cover,form,doorAt=0]=lot;
      const along=width/2,across=depth/2,street=v>0?-1:1;
      const yard=across*street;
      const sill=ground.elevation(u,v);
      let foot=sill;
      for(const a of [-along,0,along])for(const b of [-across,0,across])foot=Math.min(foot,ground.elevation(u+a,v+b));
      const plinth=sill-foot,wallTop=plinth+eaves;
      const isStone=wall==='wash'||wall==='lime';
      const ridge=index===1||index%3===2?'v':'u';
      structure(`old-town-house-${index+1}`,u,v,foot,Math.max(along,across)+7,wallTop+rise+8,model=>{
        const {box,rod}=model;
        box(-along-.34,along+.34,-across-.35,across+.35,0,plinth+3.1,'stone');
        box(-along,along,-across,across,plinth+2.22,wallTop,wall);
        if(!isStone)for(let z=plinth+4.9;z<wallTop-1.1;z+=3.15) {
          face(model,'u',along,1,-across,across,z,z+.52,'plank',.71);
          for(const side of [-1,1])face(model,'v',side*across,side,-along,along,z,z+.52,'plank',.69);
        }
        for(const side of [-1,1]) {
          face(model,'u',along,1,side*(across-1.45)-.69,side*(across-1.45)+.69,plinth+3,wallTop,'stoneLight',.92);
        }
        roof(model,ridge,(ridge==='u'?along:across)+2,(ridge==='u'?across:along)+1.76,wallTop-.08,rise,cover,form);
        if(form==='gable') {
          const edge=ridge==='u'?along:across,cross=ridge==='u'?across:along;
          for(let i=0;i<7;i++) {
            const span=cross*(1-i/7),z=wallTop+rise*i/7;
            for(const side of [-1,1])face(model,ridge,side*edge,side,-span,span,z,z+rise/7+.12,wall,.9);
          }
        }

        for(const side of [-1,1]) {
          const plane=side*across;
          const marks=index%4===2?[-.31,.30]:[-.322,0,.31];
          for(const fraction of marks) {
            const a=width*fraction;
            if(side===street&&Math.abs(a-doorAt)<8)continue;
            window(model,'v',plane,side,a,plinth+(eaves>20?6.15:5.1),width>50?5.4:4.75,eaves>18?7.5:6.3,index%4===1&&side!==street);
            if(eaves>=21)window(model,'v',plane,side,a,wallTop-7.45,4.65,4.95,false);
          }
        }
        for(const fraction of [-.26,.28])window(model,'u',along,1,depth*fraction,plinth+5,4.65,eaves>=20?7.1:6.05,index%5===2);
        door(model,'v',yard,street,doorAt,plinth,index%5===0?6.9:5.45,Math.min(eaves-2.55,10.55),eaves>=19);
        if(index===1) {
          const alleyDoor=-12,awning=plinth+11.5;
          door(model,'u',along,1,alleyDoor,plinth,6.2,10.8,true);
          box(along-.45,along+4.7,alleyDoor-4.34,alleyDoor+4.34,awning-.55,awning+.82,'burntTile');
          for(const offset of [-3.36,3.36]) {
            rod([along+.13,alleyDoor+offset,awning-3.2],[along+3.95,alleyDoor+offset,awning],.61,'soffit');
          }
        }
        if(index%3===0) {
          const back=-yard;
          const lower=Math.min(back,back-street*5.5),upper=Math.max(back,back-street*5.5);
          box(-along*.76,-along*.17,lower,upper,plinth+1.2,plinth+8.7,'darkWood');
          box(-along*.82,-along*.12,lower-.75,upper+.75,plinth+7.85,plinth+9.62,'tin');
          face(model,'v',upper,1,-along*.62,-along*.29,plinth+2.15,plinth+6.8,'oak',.84);
        }
        if(index%4===3) {
          const front=Math.min(6,along*.25);
          const b=across*.72,z=wallTop+rise*.18;
          box(front-3.75,front+3.75,b-2.25,b+3.01,z-.65,z+5.45,wall);
          window(model,'v',b+3.01,1,front,z+.65,3.16,3.45);
          box(front-4.12,front+4.12,b-2.66,b+3.48,z+4.82,z+6.04,cover);
        }
        const x=(index%3-1)*along*.31,y=(index%4===0?-1:1)*across*.22;
        const highest=wallTop+rise-(ridge==='u'?Math.abs(y)/across:Math.abs(x)/along)*rise;
        box(x-1.54,x+1.54,y-1.61,y+1.61,highest-2.26,highest+4.8,'brick');
        box(x-1.86,x+1.86,y-1.9,y+1.9,highest+3.66,highest+5.38,'burntTile');
        if(index===0||index===5) {
          const porchZ=plinth+12.3;
          rod([doorAt-4.6,yard,porchZ],[doorAt-4.6,yard+street*3.65,porchZ-1.03],.62,'soffit');
          rod([doorAt+4.6,yard,porchZ],[doorAt+4.6,yard+street*3.65,porchZ-1.03],.62,'soffit');
          box(doorAt-5.18,doorAt+5.18,Math.min(yard,yard+street*3.95),Math.max(yard,yard+street*3.95),porchZ-1.02,porchZ+.33,'burntTile');
        }
      });
    }

    function fence({box,rod},[u0,v0],[u1,v1],high) {
      const length=Math.hypot(u1-u0,v1-v0);
      const count=Math.ceil(length/2.45);
      const at=t=>[u0+(u1-u0)*t,v0+(v1-v0)*t];
      rod([u0,v0,.65],[u1,v1,.65],.58,'stone');
      for(const z of [1.86,high-.75])rod([u0,v0,z],[u1,v1,z],.58,'boardEdge');
      for(let i=0;i<=count;i++) {
        const [u,v]=at(i/count),post=i===0||i===count||i%6===0;
        const half=post?.93:.56,top=high+(post?.42:0);
        box(u-half,u+half,v-half,v+half,0,top,post||i%4===1?'plank':'darkWood');
      }
    }

    function parcels() {
      // The public alley continues into a shared yard with a timber store and an open gate.
      const alleyU=376,alleyV=502;
      structure('old-town-yard-walk',alleyU,alleyV,ground.elevation(alleyU,alleyV),30,3,({box})=>{
        box(4.05,10.9,-24.8,14.5,0,.68,'yardStone');
        box(-25.9,10.87,13.88,19.32,0,.68,'yardStone');
        box(-30.7,-9.4,13.65,25.0,0,.69,'yardStone');
        box(-26.7,-17.1,15.4,24.3,0,.85,'stoneLight');
        for(const [a,b,c,d] of [[4.7,10.5,-21.5,-18.8],[4.35,10.2,-9.81,-7.18],[5.2,10.65,1.2,3.2],
          [-11.5,-6.91,14.53,18.1],[-22.1,-17.6,14.17,18.51]])box(a,b,c,d,.55,.92,'stoneLight');
      },true);

      const yardU=354,yardV=529;
      structure('timber-yard-store',yardU,yardV,ground.elevation(yardU,yardV),15,14,model=>{
        const {box}=model;
        box(-10.4,10.4,-6.55,6.55,0,1.52,'stone');
        box(-10,10,-6.1,6.1,1.2,7.35,'weathered');
        for(const side of [-1,1])for(let a=-8.75;a<=9;a+=2.55) {
          face(model,'v',side*6.1,side,a-.19,a+.34,1.55,7.23,'boardEdge',.67);
        }
        door(model,'v',-6.1,-1,-1.55,0,6.35,5.8);
        face(model,'u',10,1,-1.95,2.42,2.33,6,'darkGlass',1.38);
        roof(model,'u',10.92,7.14,7.2,4.25,'boardRoof','gable');
      });

      const boundaryU=355,boundaryV=520;
      structure('old-town-yard-fence',boundaryU,boundaryV,ground.elevation(boundaryU,boundaryV),34,9,model=>{
        fence(model,[-21,-24],[-25,8],5.75);
        fence(model,[-25,8],[18,24],5.75);
        fence(model,[18,24],[20,4.1],5.75);
        fence(model,[20,-8],[22,-17],5.75);
      },true);

      // The next court follows the bend in the street and opens opposite the porch.
      const courtU=503,courtV=521;
      structure('old-town-front-boundary',courtU,courtV,ground.elevation(courtU,courtV),40,9,model=>{
        const {box}=model;
        box(-4.15,4.25,-5.2,8.1,0,.72,'yardStone');
        fence(model,[-35.25,-17.8],[-9.2,-8.0],4.78);
        fence(model,[7.5,-1.5],[24.2,4.7],4.78);
      },true);
    }

    // The extant mill and the nineteenth-century street pattern use the approved site coordinates.
    mill();
    const lots=[
      [293,456,51,34,17,13.5,'ochre','tile','gable',4],
      [354,481,40,33,25.2,13.9,'earthWood','boardRoof','gable',-4],
      [421,507,47,28,18.8,11.2,'weathered','tin','gable',0],
      [496,547,58,36,18.5,14.8,'redWood','paleTile','mansard',7],
      [564,579,51,33,22,12.3,'green','burntTile','gable',-6],
      [670,582,46,30,18.05,16,'ochre','tile','hip',4],
      [1100,360,53,32,20.5,14.7,'green','tin','gable',3],
      [1100,429,54,28,18.6,12.4,'redWood','paleTile','hip',-8],
      [1137,484,48,29,21.4,13.3,'darkWood','tile','gable',2],
      [1242,321,63,34,19.2,15.5,'wash','burntTile','mansard',-4],
      [1301,389,54,27,20.2,11.7,'weathered','tin','hip',2],
      [1147,-340,61,32,21.6,13.1,'ochre','tile','gable',-4],
      [1218,-396,52,34,21.35,14.5,'redWood','burntTile','hip',6],
      [1259,-475,45,26,16.9,10.7,'green','tin','gable',-5],
      [1352,-389,56,34,20.4,15.8,'wash','tile','mansard',3],
      [1341,-521,49,29,18.4,11.8,'weathered','burntTile','gable',4],
      [1398,-343,55,29,21,12.5,'darkWood','paleTile','hip',-3],
      [1043,-451,52,32,21.5,12.4,'green','tile','gable',6],
      [982,-427,45,28,17.2,13.8,'ochre','burntTile','hip',1],
      [903,-451,55,34,21.2,15.5,'redWood','tin','mansard',-3],
    ];
    lots.forEach((lot,index)=>house(index,lot));
    parcels();
    return {assets,props};
  }

  function kuldigaWater(ground, camera) {
    const upper = 1, lower = 2, tributary = 4, rapid = 8, sideFall = 16;
    const colors = new Map(), masks = new WeakMap();
    const pack = rgb => (0xff000000 | (rgb & 255) << 16 | rgb & 0xff00 | rgb >>> 16) >>> 0;
    for (const [kind, palette] of [
      [upper, ground.waterGroups.upper], [lower, ground.waterGroups.lower],
      [tributary, ground.waterGroups.tributary], [rapid, ground.rapidColors],
      [sideFall, ground.sideFallColors],
    ]) {
      for (const rgb of palette) {
        const pixel = pack(rgb);
        colors.set(pixel, (colors.get(pixel) ?? 0) | kind);
      }
    }

    const yaw = camera.heading * Math.PI / 180;
    const sin = Math.sin(yaw), cos = Math.cos(yaw), pitch = camera.pitch;
    const fraction = n => n - Math.floor(n);
    const levels = ground.waterLevels;
    const [west, east] = ground.bridgeEnds;
    const arches = Array.from({length:7},(_,i) => {
      const t = (i + .5) / 7;
      return [west[0] + (east[0] - west[0]) * t, west[1] + (east[1] - west[1]) * t];
    });

    function route(points, acrossVector) {
      let length = 0;
      const steps = points.slice(1).map(([u, v, z], index) => {
        const from = points[index];
        const du = u - from[0], dv = v - from[1], dz = z - from[2];
        const planLength = Math.hypot(du, dv), size = Math.hypot(du, dv, dz);
        const start = length;
        length += size;
        const [acrossU, acrossV] = acrossVector ?? (planLength ? [dv / planLength, -du / planLength] : [1, 0]);
        return {from, du, dv, dz, size, start, acrossU, acrossV};
      });
      return (progress, across) => {
        const distance = progress * length;
        const step = steps.find(segment => distance < segment.start + segment.size) ?? steps.at(-1);
        const {from, du, dv, dz, size, start, acrossU, acrossV} = step;
        const along = (distance - start) / size;
        return [from[0] + du * along + acrossU * across,
          from[1] + dv * along + acrossV * across, from[2] + dz * along];
      };
    }

    const slots = ground.rapidSlots.map(({points, halfWidth, across = [1, 0]}) => ({
      at: route(points, across), foot: points.at(-1), halfWidth, across,
    }));
    const side = ground.tributaryPath;
    const sideRun = route(side);
    const millLip = ground.tributaryFallPath ?? side.slice(-3, -1);
    const millDrop = route(millLip);
    const millRunout = route(side.slice(-2));

    return (ctx, scene, seconds) => {
      if (seconds == null) return;
      const {width, height, scale, middle} = scene;
      let mask = masks.get(scene);
      if (!mask) {
        const pixels = new Uint32Array(ctx.getImageData(0, 0, width, height).data.buffer);
        mask = Uint8Array.from(pixels, pixel => colors.get(pixel) ?? 0);
        masks.set(scene, mask);
      }

      function mark(kind, u, v, z, opacity, previous = -1, surface = false) {
        const x = Math.round(width / 2 + (-(u - 500) * sin - v * cos) * scale);
        const y = Math.round(middle + (((u - 500) * cos - v * sin) * pitch - z) * scale);
        const index = y * width + x;
        if (x < 0 || x >= width || y < 0 || y >= height || index === previous || !(mask[index] & kind)) return previous;
        if (surface && (!ground.isRiver(u, v) || ground.underElevation(u, v) !== z)) return previous;
        ctx.globalAlpha = opacity;
        ctx.fillRect(x, y, 1, 1);
        return index;
      }

      function riverFlow(kind, minV, extent, z, count, speed, opacity) {
        for (let i = 0; i < count; i++) {
          const slot = .08 + .84 * fraction(i * .618034);
          const head = extent * fraction(i * .337825 + seconds * (speed + i % 6) / extent);
          const length = 5 + i * 7 % 10;
          let previous = -1;
          for (let d = 0; d < length; d += 1.6) {
            const v = minV + (head - d + extent) % extent;
            const [east, west] = ground.banksAt(v);
            const u = east + (west - east) * slot + 1.3 * Math.sin(v * .028 + i);
            previous = mark(kind, u, v, z, opacity * Math.sin(Math.PI * (d + .8) / (length + 1.6)), previous, true);
          }
        }
      }

      function falling(kind, at, span, seed, count, speed, strength) {
        for (let i = 0; i < count; i++) {
          const phase = fraction(seconds * (speed + i % 4 * .13) + seed + i * .267);
          const across = span * (2 * fraction(i * .618034 + seed) - 1);
          const broad = kind === rapid;
          const glint = (i + Math.round(seed * 37)) % 5 === 0;
          ctx.fillStyle = broad ? (glint ? '#c1d4c3' : '#a4bfb2') : (i % 4 === 0 ? '#d3ddd0' : '#aac4b8');
          const trail = broad ? 2 + i % 2 : 4;
          let previous = -1;
          for (let j = 0; j < trail; j++) {
            const p = phase - j * .047;
            if (p < 0) break;
            const [u, v, z] = at(.47 * p + .53 * p * p, across);
            previous = mark(kind, u, v, z, strength * (1 - j * .2) * (.48 + .52 * p), previous);
          }
        }
      }

      ctx.save();
      ctx.fillStyle = '#95b2a8';
      riverFlow(upper, -690, 779, levels.upper, 117, 9, .18);
      ctx.fillStyle = '#8eafaa';
      riverFlow(lower, -316, 1065, levels.lower, 158, 14, .23);
      for (const [i, [u,v]] of arches.entries()) {
        for (let j = 0; j < 3; j++) {
          const phase = fraction(i * .341 + j / 3 + seconds * (14 + (i + j) % 5) / 76);
          const head = v - 38 + 76 * phase;
          let previous = -1;
          for (let d = 0; d < 9; d += 1.5) {
            const across = (j - 1) * 2.45 + Math.sin((head - d) * .043) * .87;
            const fade = Math.sin(Math.PI * (d + 1) / 11);
            previous = mark(lower, u + across, head - d, levels.lower, .25 * fade, previous, true);
          }
        }
      }

      for (const [i, slot] of slots.entries()) {
        const {at, foot: [u, v], halfWidth, across: [du, dv]} = slot;
        const seed = fraction(i * .70549);
        falling(rapid, at, halfWidth * .83, seed, Math.max(2, Math.ceil(halfWidth * 1.3)), .76, .43);

        ctx.fillStyle = '#b2cabd';
        for (let j = 0; j < 3; j++) {
          const phase = fraction(seconds * (1.25 + j * .1) + seed + j * .28);
          const center = halfWidth * (2 * fraction(seed + j * .619) - 1);
          const span = (2.4 + (i + j * 3) % 5) * (.45 + .55 * phase);
          const down = 1.2 + phase * (7 + i % 7);
          let previous = -1;
          for (let offset = -span; offset <= span; offset += 1.45) {
            const across = center + offset;
            const uWave = u + du * across - phase * .9;
            const vWave = v + dv * across + down + Math.abs(offset) * .18;
            const fade = 1 - Math.abs(offset) / (span + 1.45);
            previous = mark(lower | rapid, uWave, vWave, levels.lower, .34 * fade * (1 - phase), previous, true);
          }
        }
      }

      ctx.fillStyle = '#91b5b0';
      for (let i = 0; i < 39; i++) {
        const progress = fraction(i * .618034 + seconds * (.026 + i % 5 * .003));
        const across = (i * 7 % 11 - 5) * .78;
        let previous = -1;
        for (let j = 0; j < 4; j++) {
          const [u, v] = sideRun(fraction(progress - j * .0025), across);
          previous = mark(tributary, u, v, ground.underElevation(u, v), .32 - j * .05, previous, true);
        }
      }

      falling(sideFall, millDrop, 4.4, .3, 12, 1.26, .59);
      ctx.fillStyle = '#c0d8ca';
      for (let j = 0; j < 14; j++) {
        const phase = fraction(seconds * (1.37 + j % 5 * .16) + j * .415);
        const across = (j * 7 % 13 - 6) * .67;
        const [u, v] = millRunout(phase * .55, across);
        mark(sideFall | tributary, u, v, ground.underElevation(u, v), .46 * (1 - phase), -1, true);
      }
      ctx.restore();
    };
  }

  const fort=kuldigaVilla();
  const land=kuldigaTerrain();
  const {terrain}=land;

  registerRegionalField({
    country:"eu",id:14,key:"latvia",place:"ラトビア",name:"クルディーガのバンゲルト邸とヴェンタ川",
    site:"クルディーガ旧市街、バンゲルト邸（Pils iela 5）と城址庭園",
    landmark:"クルディーガ地区博物館・バンゲルト邸の側戸",
    description:"灰緑の板張りの邸の側戸から、丸石敷きを抜けて城址庭園へ。芝の枝道は彫刻や木立を巡り、赤茶の屋根が続く旧市街へ向かう。ヴェンタ川は低い岩棚を幅広く落ち、下流の七連煉瓦橋の西詰では旧水車のそばを通る支流が合流する。側戸から庭へ続く芝地を広げ、川と橋までの距離を縮めている。",
    sources:[
      ["クルディーガ地区博物館・バンゲルト邸","https://www.kuldigasmuzejs.lv/eng"],
      ["来館支援案内・側戸と丸石敷きの前庭","https://mapeirons.eu/object/kuldigas-novada-muzejs/"],
      ["クルディーガ市・外壁、回廊、敷地図","https://ekas.kuldiga.lv/show/144"],
      ["ユネスコ推薦書・ヴェンタ川と旧水車","https://whc.unesco.org/document/186525#page=29"],
      ["クルディーガ市・城址庭園の彫刻と園路","https://visitkuldiga.com/en/nature/skaistumdarzi/kuldigas-pilsetas-darzs/"],
      ["クルディーガ市・七連煉瓦橋","https://visitkuldiga.com/en/cultural-objects/tilti/senais-kiegelu-tilts/"],
      ["ラトビア地理空間情報庁・第6期正射画像","https://www.lgia.gov.lv/lv/aerofotografesanas-6-cikls-2016-2018-g"],
    ],
    terrain,fort:fort.parts,fortScale:fort.unit,
    build(art,{renderer,model,sceneryFrame}) {
      const camera=art.camera;
      const ground=terrain.build(renderer,camera);
      const layers=[land,kuldigaBridge(terrain),kuldigaGarden(ground,camera),kuldigaTown(ground)];
      const assets=layers.flatMap(layer=>layer.assets),props=layers.flatMap(layer=>layer.props);
      const {frame,paint,models}=kuldigaFrames(renderer,sceneryFrame,assets);
      let baseZ;
      const support={...ground,elevation(u,v){return baseZ??ground.elevation(u,v);}};
      const scene=createFieldScenery(support,frame,terrain.color,camera.pitch);
      for(const item of models.values())model(item.label,item.parts,item.angle??camera.heading,item.surface);
      for(const prop of props)for(const [u,v,size,angle=prop.angle??camera.heading,motion=prop.motion,stretch,z] of prop.at) {
        baseZ=z;
        scene.place(prop.label,u,v,size,angle,motion,stretch);
      }
      baseZ=undefined;
      const water=kuldigaWater(ground,camera);
      return {...scene,terrain:ground,name:this.name,description:this.description,hasMotion:true,
        paintMotion(ctx,view,seconds) {
          scene.paintMotion(ctx,view,seconds);
          water(ctx,view,seconds);
        },
        drawEnemyFort:kuldigaFortStamp(renderer,camera,fort,paint),
      };
    },
  });

})();

