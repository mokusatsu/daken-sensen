"use strict";

function createWyomingGeyser({box,rod,oval,field,terrainZ,area,line,renderer}) {
  const vent=[154,357,7];
  const junction=[132,226,0], educationPlaza=[14,269,0];
  const arc=[[150,245,1],[110,253,1],[76,275,1],[48,306,1],[37,341,1],[41,378,1],[61,416,1],
    [90,449,1],[121,475,1],[157,487,1],[196,493,1],[233,501,1],[270,515,1]];
  const toArc=[junction,[143,234,.5],arc[0]];
  const toEducation=[junction,[91,224,0],[53,232,0],[22,247,0],educationPlaza,[-3,269,0]];
  const educationSpur=[educationPlaza,[26,285,.5],arc[3]];
  const {heading,pitch}=battleArt.camera;
  const colors={
    viewWalk:"#c5b6a1",viewEdge:"#a89e87",viewPaving:"#c8bca6",viewPavingEdge:"#a99f8c",viewSeatBay:"#b9ad96",
    sinterMargin:"#b9b39a",sinterTerrace:"#dcd5bb",sinterLedge:"#c7baa0",sinterCrust:"#e7dfc6",
    sinterBleached:"#ede7d2",sinterGravel:"#b7af9a",sinterDamp:"#97a39a",sinterSheen:"#bec7bc",
    sinterGroove:"#a08f67",sinterStain:"#beab7b",sinterWet:"#98a5a0",ventSinter:"#eee6cb",ventFissure:"#726656",
  };
  function ovalPatch(u,v,w,d,phase=0) {
    return Array.from({length:19},(_,i)=>{
      const a=i*2*Math.PI/19;
      const rim=1+.072*Math.sin(i*2.1+phase)+.035*Math.cos(i*3.4+phase);
      return [u+w*Math.cos(a)*rim,v+d*Math.sin(a)*rim];
    });
  }

  const bounds=arc.slice(1).map((b,i)=>{
    const a=arc[i],du=b[0]-a[0],dv=b[1]-a[1],span=Math.hypot(du,dv);
    const [x,y]=field(a),[ex,ey]=field(b);
    return {a,du,dv,span,angle:Math.atan2(ey-y,ex-x)*180/Math.PI};
  });
  const viewingSeats=[[0,.59,12,true],[1,.50,18,false],[2,.43,13,false],[3,.57,16,true],[4,.55,14,false],
    [5,.65,18,true],[6,.54,14,false],[7,.48,15,true],[8,.56,13,false],[9,.58,16,true],[10,.65,12,false]]
    .map(([i,t,width,back])=>{
      const {a,du,dv,span,angle}=bounds[i], x=a[0]+t*du,y=a[1]+t*dv;
      const nx=-dv/span,ny=du/span,toward=Math.sign(nx*(vent[0]-x)+ny*(vent[1]-y));
      const u=x-nx*toward*13.4,v=y-ny*toward*13.4;
      const bay=[[-width/2-4,-3.7],[-width/2-6,-1],[-width/2-3.5,3.7],[width/2+4,3.7],
        [width/2+5.6,1.4],[width/2+3.2,-3.7]].map(([s,c])=>[u+du/span*s+nx*c,v+dv/span*s+ny*c]);
      return {u,v,angle,wide:width,toward,back,bay};
    });

  const runoff=[
    [[153,357],[165,362],[175,372],[188,382],[204,388],[220,404],[240,410],[255,424],
      [270,429],[282,444],[305,455],[319,474],[342,481],[361,499],[385,516]],
    [[181,378],[202,372],[216,375],[234,368],[257,380],[272,388],[299,415],[314,427],[347,453],[372,470]],
    [[151,353],[163,341],[176,333],[192,338],[203,333],[226,344],[242,355],[257,361],[273,378]],
    [[212,393],[227,404],[235,427],[260,440],[275,451],[283,470],[307,484],[340,506]],
    [[142,363],[154,378],[166,386],[179,390],[190,406],[209,414],[224,425],[247,429],[270,441]],
  ];
  const features=[
    area("sinterMargin",[[45,307],[47,365],[65,396],[68,423],[90,452],[122,462],[154,477],[181,473],[197,480],[224,487],
      [259,507],[277,504],[289,521],[328,520],[337,537],[365,542],[388,531],[407,537],[414,517],[390,496],
      [400,481],[364,460],[349,452],[342,432],[317,422],[303,399],[276,390],[274,373],[229,335],[194,322],
      [177,295],[154,283],[139,265],[104,275],[78,295],[66,286]],8,null),
    area("sinterTerrace",[[58,311],[56,348],[74,400],[99,431],[116,443],[149,461],[188,475],[213,468],[226,481],
      [245,489],[267,503],[292,512],[306,524],[333,523],[352,534],[374,529],[394,519],[371,493],[357,489],
      [344,469],[326,466],[313,449],[289,436],[296,424],[269,403],[276,392],[248,360],
      [224,339],[190,316],[164,309],[131,282],[115,293],[93,287],[78,294]],7.5,null),
    area("sinterCrust",[[95,318],[103,344],[92,373],[114,405],[142,429],[170,432],[194,431],[214,419],[253,429],
      [275,428],[289,420],[275,399],[252,380],[235,357],[208,330],[186,324],[165,300],[140,297],[120,309]],11,3.5),
    area("sinterLedge",ovalPatch(153,357,63,37,.2),8,3.5),
    area("sinterTerrace",ovalPatch(158,353,48,30,1),6,3.5),
    area("ventSinter",[[125,350],[128,368],[140,375],[157,374],[171,366],[185,359],[172,342],[152,336],[140,340]],5.4,7),
    area("sinterBleached",[[107,354],[115,373],[114,392],[130,405],[141,421],[165,424],[171,411],
      [156,400],[144,382],[136,367],[133,351],[120,347]],4.9,3.5),
    area("sinterBleached",[[233,374],[242,360],[259,365],[268,378],[273,383],[290,398],[284,408],
      [264,397],[251,395],[244,385]],4.9,null),
    area("sinterLedge",ovalPatch(230,373,19,8.5,1.1),3.5,null),
    area("sinterCrust",ovalPatch(227,407,24,15,1.4),4.5,null),
    area("sinterBleached",[[256,443],[273,449],[285,457],[305,462],[330,476],[337,486],[322,489],
      [304,479],[286,477],[269,466],[258,456]],4.5,null),
    area("sinterCrust",[[285,424],[301,420],[321,434],[332,446],[351,457],[349,467],[333,467],
      [309,454],[292,443]],5.3,null),
    area("sinterLedge",ovalPatch(358,515,26,12,2.1),4.3,null),
    area("sinterGravel",ovalPatch(159,443,18,7,2.4),3.7,null),
    area("sinterGravel",ovalPatch(308,499,26,7,1.4),3.5,null),
    area("sinterDamp",[[164,370],[173,369],[184,372],[194,379],[204,383],[214,391],[206,397],[187,395],
      [175,391],[167,386]],3.8,3.5),
    area("sinterDamp",[[241,408],[252,409],[263,417],[277,422],[284,434],[269,435],[257,428],[247,425]],3.45,null),
    area("sinterSheen",[[175,376],[189,378],[201,385],[195,390],[185,386],[177,385]],2.6,null),
    area("sinterSheen",[[253,416],[261,419],[276,426],[272,430],[256,425]],1.85,null),
    ...runoff.map((path,i)=>line("sinterStain",path,i===0?5.6:4,2.7,null)),
    line("sinterGroove",runoff[0],3.75,2.1,null),
    line("sinterGroove",runoff[1].slice(2),2.25,1.7,null),
    line("sinterWet",runoff[0].slice(0,6),2.15,1.5,null),
    line("sinterWet",runoff[0].slice(10),1.9,1.4,null),
    line("sinterGroove",runoff[3].slice(3),2,1.25,null),
    area("ventFissure",[[146,354],[152,350],[160,353],[163,357],[159,361],[152,363],[146,360]],1.9,7),
    ...viewingSeats.map(({bay})=>area("viewSeatBay",bay,2.8,0)),
    line("viewEdge",arc,13.6,3.2,0),
    line("viewWalk",arc,10.85,1.7,0),
    ...[toArc,toEducation,educationSpur].flatMap((path,i)=>[
      line("viewPavingEdge",path,[11,8.25,7][i],2.75,0),
      line("viewPaving",path,[8.9,6.55,5.6][i],1.8,0),
    ]),
  ];

  const props=[];
  const piece=(size,base=0)=>({
    b:(x,y,z,rx,ry,rz,c,r=0)=>box(x/size,y/size,(z-base)/size,rx/size,ry/size,rz/size,c,r/size),
    l:(x,y,z,ex,ey,ez,r,c)=>rod(x/size,y/size,(z-base)/size,ex/size,ey/size,(ez-base)/size,r/size,c),
    e:(x,y,z,rx,ry,rz,c)=>oval(x/size,y/size,(z-base)/size,rx/size,ry/size,rz/size,c),
  });
  function add(label,parts,u,v,size,angle,base,surface=false) {
    props.push({label,parts,surface,at:[[u,v,size,angle,undefined,1,base-terrainZ(u,v)]]});
  }

  if(terrainZ) {
    let index=0;
    for(const {a,du,dv,span,angle} of bounds) {
      const size=2.04, count=Math.ceil(span/30), run=span/count;
      const {b}=piece(size);
      for(let j=0;j<count;j++) {
        const middle=(j+.5)/count, u=a[0]+du*middle, v=a[1]+dv*middle;
        const width=10.45;
        add(`観覧弧の板面 ${++index}`, [
          b(0,0,.21,run/2+.55,width,.45,"tan"),
          ...Array.from({length:Math.round(run/6.4)},(_,k)=>{
            const n=Math.round(run/6.4), x=((k+.52)/n-.5)*run;
            return b(x,0,.36,.86,width-1.2,.49,k%4===1?"ash":"tan");
          }),
        ],u,v,size,angle,Math.max(.58,terrainZ(u,v)),true);
      }
    }

    for(const [i,{u,v,angle,wide,toward,back}] of viewingSeats.entries()) {
      const size=1.64, {b,l}=piece(size);
      const seats=[
        b(0,0,3.23,wide/2,1.89,.78,"wood",.15),
        b(0,toward*.43,3.49,wide/2,1.23,.46,i%3===1?"tea":"wood",.12),
      ];
      if(back) seats.push(b(0,-toward*1.70,4.96,wide/2,1.05,.81,"wood",.18));
      for(const side of [-1,1]) {
        const x=side*(wide/2-2.22);
        seats.push(b(x,0,1.36,1.08,1.60,1.48,"deep"));
        if(back) seats.push(l(x,-toward*1.22,1.80,x,-toward*1.92,5.16,1.01,"wood"));
      }
      add(`噴出口を向く低い観覧ベンチ ${i+1}`,seats,u,v,size,angle,terrainZ(u,v),true);
    }

    const size=1.55, {e,b}=piece(size);
    add("珪華の割れ目と低い縁",[
      b(0,0,.15,6.7,3.25,.78,"deep",1.05),
      e(-5.55,.48,.26,5.25,2.63,1.56,"tan"),
      e(2.98,3.07,.48,7.24,2.80,1.35,"iv"),
      e(7.73,.02,.39,4.45,2.01,1.22,"ash"),
      e(-2.2,-3.31,.39,6.46,2.14,1.17,"iv"),
      e(2.95,-2.38,.23,3.98,1.60,1.27,"tan"),
      e(2.35,0,.43,3.38,1.21,.89,"steel"),
    ],...vent.slice(0,2),size,heading-44,7,true);
  }

  const cycle=58;
  const columns=[12,19,28,40,52,64,75,85,91];
  const motionFrames=new Map();
  let paleWater;
  const ease=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t);};
  function waterHeight(t) {
    if(t<12 || t>=22)return 0;
    if(t<14)return ease((t-12)/2)*(14+7*Math.sin((t-12)*8)**2);
    if(t<19)return ease((t-13.73)/.91)*(84+5*Math.sin((t-14)*6.2)+2.5*Math.sin(t*13));
    return 85*(1-ease((t-19)/2.65));
  }

  function waterShape(height,sway) {
    const {e,l}=piece(2.65), parts=[];
    const centers=[0,.10,.22,.36,.51,.65,.78,.89,1].map((t,i)=>[
      1.15+height*.070*t*t+Math.sin(i*2.43+sway*.9)*t*3.6,.48+t*1.78+Math.cos(i*1.7+sway*.77)*1.58*t,height*t,
    ]);
    for(let i=1;i<centers.length;i++) {
      const a=centers[i-1],b=centers[i],t=i/(centers.length-1);
      const width=3.42+height*.052*Math.sin(t*2.55);
      parts.push(l(...a,...b,width,i%3===1?"foam":"ice"));
      parts.push(l(a[0]-.60,a[1]+2.17,a[2],b[0]-.46,b[1]+2.26,b[2],Math.max(2.3,width*.83),"foam"));
      if(i%2===0) parts.push(e(b[0]+1.71,b[1]+1.2,b[2]-1,width*1.26,width*.98,Math.min(7,1.4+height*.061),"foam"));
    }
    if(height>28) {
      parts.push(l(-.45,.82,1,-5.62,-1.9,height*.53,3.04,"ice"));
      parts.push(l(-5.62,-1.9,height*.53,-9.33,-3.01,height*.63,2.02,"foam"));
      parts.push(l(.55,1.38,3,8.2,7.07,height*.41,2.86,"foam"));
      parts.push(l(8.2,7.07,height*.41,12.81,8.44,height*.53,1.96,"ice"));
      parts.push(e(-5.12,-2.1,height*.41,3.64,2.61,3.84,"foam"));
    }
    if(height>=52) {
      const spread=height/91;
      for(const [i,t] of [.06,.16,.28,.40,.53,.67,.78].entries()) {
        const swayLean=Math.sin(i*1.78+sway*.57);
        parts.push(e(1.8+(5.2+t*3.1)*swayLean*spread,-1.2+(2.9+t*6.1)*t+t*spread,
          height*t,(7.2+i*.54)*spread,(8.28+i*.47)*spread,(7.5+i*.57)*spread,i%3===2?"iv":"foam"));
      }
      parts.push(e(-2.2,-9.7,height*.845,12.31*spread,13.2*spread,9.18*spread,"foam"));
      parts.push(e(4.45,1.82,height*.942,11.18*spread,11.72*spread,6.29*spread,"iv"));
      parts.push(e(6.92,8.61,height*.868,9.61*spread,10.42*spread,7.54*spread,"foam"));
      parts.push(e(-.6,-18.71,height*.785,8.22*spread,8.59*spread,8.17*spread,"foam"));
    }
    parts.push(e(-.56,0,1.75,4.96,3.14,3.3,"foam"));
    return parts;
  }

  function steamShape(variant) {
    const {e}=piece(1.74);
    return [e(-4.55,.15,2.68,4.8,3.34,3.58,"ice"),e(.43,0,3.52,6.69,4.75,4.38,"foam"),
      e(4.26,1.82,4.65,5.90,4.21,3.99,"foam"),e(-1.93,-2.18,5.98,4.33,3.92,4.20,"iv"),
      e(variant?4.76:-3.13,.88,7.68,3.59,2.89,3.61,"foam"),e(9.03,0,4.01,3.63,3.31,2.81,"ice")];
  }

  function motionFrame(ctx,scene,key,size,recipe) {
    const res=Math.max(.375,Math.min(1,Math.round(size*scene.scale/1.8*8)/8));
    const cacheKey=key+"/"+res;
    if(!motionFrames.has(cacheKey)) {
      const volume=renderer.sculpt(recipe().join(";"),res);
      const canvas=ctx.canvas.ownerDocument.createElement("canvas");
      if(!paleWater) {
        paleWater=[0];
        for(const [material,shades] of Object.entries({
          ice:["#9daeb6","#c8d3d4","#e7ebeb"],foam:["#b7c2c3","#e4e9e6","#fafbf2"],
          iv:["#c3c1b7","#eeeae3","#fffdf3"],steel:["#9babae","#c3ced1","#eef0e8"],
        })) {
          const first=Math.max(...renderer.sculpt(`b 0 0 1 1 1 1 0 ${material}`).data)-2;
          shades.forEach((hex,i)=>{
            const rgb=Number.parseInt(hex.slice(1),16);
            paleWater[first+i]=(0xff000000 | (rgb&255)<<16 | rgb&0xff00 | rgb>>>16)>>>0;
          });
        }
      }
      renderer.drawStack(canvas,{...volume,pixelColors:paleWater},heading-34,{surface:true});
      motionFrames.set(cacheKey,{canvas,volume,unit:size/res});
    }
    return motionFrames.get(cacheKey);
  }

  function paintMotion(ctx,scene,seconds) {
    if(!renderer)return;
    const t=seconds==null?0:seconds%cycle;
    const emit=(key,size,recipe,u,v,z,opacity=1,magnify=1)=>{
      const {canvas,volume,unit}=motionFrame(ctx,scene,key,size,recipe);
      const [side,depth]=field([u,v]);
      const step=unit*scene.scale*magnify;
      const x=scene.width/2+side*scene.scale, y=scene.middle+(depth*pitch-z)*scene.scale;
      ctx.globalAlpha=opacity;
      ctx.drawImage(canvas,Math.round(x-volume.frameHalf*step),Math.round(y-volume.floor*step),
        Math.max(1,Math.round(canvas.width*step)),Math.max(1,Math.round(canvas.height*step)));
    };
    const [u,v,z]=vent;
    const active=waterHeight(t);
    ctx.save();
    ctx.imageSmoothingEnabled=false;
    if(seconds==null || active<8) {
      const opacity=seconds==null?.25:.20+.062*Math.sin(t*1.27);
      emit("steam 0",1.74,()=>steamShape(0),u+3.5,v+1.5,z+2.8,opacity,.69);
      emit("steam 1",1.74,()=>steamShape(1),u+9.3,v+5.1,z+6.1,opacity*.60,.65);
    }
    for(let i=0;i<12;i++) {
      const age=(t*.39+i*.139)%1, source=waterHeight(t-age*2.6);
      if(source<8)continue;
      const next=age*age, size=(.66+age*.73)*(.84+.3*Math.min(1,source/64));
      const loft=Math.min(82,source*(.14+.67*age)+8*age);
      const drift=Math.sin(i*4.3)*age*9+next*17;
      emit(`steam ${i%2}`,1.74,()=>steamShape(i%2),u+drift,v+2+next*22+Math.cos(i*2.4)*age*8,z+loft,
        (.16+.224*Math.min(1,source/64))*Math.sin(Math.PI*age),size);
    }
    for(const [i,[atU,atV,lift,spread,fade]] of [
      [3,17,.08,1.84,.52],[7,13,.25,1.48,.55],[8,16,.44,1.62,.60],[4,20,.63,1.75,.63],
      [2,26,.74,1.91,.72],[9,41,.76,1.88,.69],[7,15,.80,1.78,.69],[-2,48,.69,1.91,.56],
    ].entries()) {
      const emitted=waterHeight(t-.64-i*.036);
      if(emitted<32)continue;
      const strength=ease((emitted-31)/47), drift=(1+Math.sin(t*2.98+i*1.73))*.5;
      emit(`steam ${i%2}`,1.74,()=>steamShape(i%2),u+atU*strength+drift*4,v+atV*strength+drift*6,
        z+Math.min(72.5,lift*emitted+drift*4),fade*strength*(.80+drift*.20),spread*(.85+strength*.15));
    }
    if(active>=8) {
      const h=columns.reduce((a,b)=>Math.abs(a-active)<Math.abs(b-active)?a:b);
      const sway=Math.floor(t*7)%2;
      emit(`jet ${h}/${sway}`,2.65,()=>waterShape(h,sway),u,v,z,.97);
    }
    if(t>12 && t<24) for(let i=0;i<42;i++) {
      const flight=1.19+(i%8)*.096;
      const age=(t+(i*.393)%flight)%flight;
      const source=waterHeight(t-age);
      if(source<7)continue;
      const s=age/flight, curve=4*s*(1-s), angle=i*2.39996;
      const distance=(2.8+s*(10+(i*5)%18))*Math.sqrt(source/91);
      const height=2.3+source*(.31+(i*7)%17*.044)*curve;
      const size=1.21;
      const recipe=()=>[piece(size).e(0,0,1.3,1.61,1.69,i%5===0?3:1.88,i%3===0?"ice":"foam")];
      emit(`drop ${i%5===0?"long":"round"} ${i%3===0?"ice":"foam"}`,size,recipe,
        u+Math.cos(angle)*distance+s*s*9,v+Math.sin(angle)*distance+s*s*13,z+height,
        Math.min(.87,.21+source/112)*Math.sin(Math.PI*s)**.45,.8+(i%4)*.13);
    }
    ctx.restore();
  }

  const sources=[
    ["国立公園局・半円の観覧路と教育センターからの歩道","https://www.nps.gov/thingstodo/yell_oldfaithful.htm"],
    ["国立公園局・噴出前の小さな飛沫","https://home.nps.gov/features/yell/ofvec/exhibits/eruption/prediction/predict7.htm"],
    ["国立公園局・展望地点から撮影された噴出と蒸気","https://npgallery.nps.gov/AssetDetail/455479bc-a724-4fa8-b949-d18bb68fce8d"],
    ["米国地質調査所・珪華の堆積と流下溝","https://www.usgs.gov/publications/water-volumes-heat-flow-and-solute-discharge-old-faithful-geyser-eruptions-yellowstone"],
  ];
  return {colors,features,props,paintMotion,sources};
}

function createWyomingBuildings({box,rod,oval,terrainZ,area,line,heading}) {
  const props=[];
  const seq=(n,start,step)=>Array.from({length:n},(_,i)=>start+i*step);

  function place(label,parts,u,v,level,size) {
    props.push({label,parts,at:[[u,v,size,heading,null,1,level-terrainZ(u,v)]]});
  }

  // 棟と直角に短い面を重ね、切妻の両側を葺く。
  function gable(x,y,length,span,eave,rise,axis,shell,fill) {
    const steps=Math.ceil(Math.max(span,rise)/.83), width=span/steps;
    const across=(a,z,w,h,material)=>axis==="x"
      ? box(x,y+a,z,length,w,h,material)
      : box(x+a,y,z,w,length,h,material);
    const parts=[];
    if(fill) for(let i=0;i<steps;i++) {
      const t=i/steps;
      parts.push(across(0,eave+rise*t-.22,span*(1-t),.71,fill));
    }
    for(let i=-steps;i<=steps;i++) {
      const a=i*width, h=rise*(1-Math.abs(a)/span);
      parts.push(across(a,eave+h+.27,width*.53+.47,.91,shell));
    }
    return parts;
  }

  function stoneBase(x,y,w,d,h=.9) {
    return [box(x,y,h/2,w,d,h/2,"tea",.13),box(x,y,h-.1,w+.12,d+.10,.37,"ash",.12)];
  }

  function pane(x,y,z,w,h,material="steel") {
    return [
      box(x,y,z,w+.44,.62,h+.45,"deep"),
      box(x,y+.55,z,w,.45,h,material,.06),
      box(x,y+.83,z,.31,.26,h,"ash"),
      box(x,y+.79,z+.2,w,.28,.30,"ash"),
    ];
  }

  function eastPane(x,y,z,w,h,color="deep") {
    return [
      box(x-.21,y,z,.58,w+.39,h+.41,"wood"),
      box(x-.65,y,z,.33,w,h,color),
      box(x-.88,y,z,.24,.31,h,"ash"),
      box(x-.72,y,z-h-.36,.62,w+.51,.35,"tea"),
    ];
  }

  function doors(x,y,w,h,z=0,face=1) {
    return [
      box(x,y,z+h/2,w+.62,.7,h/2+.47,"wood"),
      box(x,y+face*.54,z+h/2,w,.43,h/2,"deep"),
      ...[-1,1].map(s=>box(x+s*w*.49,y+face*.83,z+h*.63,w*.34,.39,h*.29,"steel")),
      box(x,y+face*.89,z+h*.27,w-.33,.37,h*.18,"wood"),
      box(x,y+face*.8,z+h*.57,.31,.32,h*.44,"tea"),
      box(x,y+face*1.27,z+.12,w+.9,1.40,.24,"ash"),
    ];
  }

  function porchPost(x,y,h,variation) {
    const lean=variation*.55;
    return [
      box(x,y,.55,1.40,1.49,.55,"ash",.28),
      rod(x,y,.66,x+lean,y-.11,h*.61,1.02,"wood"),
      rod(x+lean,y-.11,h*.61,x+lean*.62,y,h,.93,"tea"),
      oval(x+lean*.6,y+.23,h*.37,1.52,1.17,1.22,"tea"),
      oval(x+lean,y-.14,h*.61,1.45,1.30,1.10,"wood"),
      rod(x+lean,y,h*.68,x+variation*2.84,y+.44,h*.94,.62,"tea"),
    ];
  }

  // 北の玄関と枝付き丸太の切妻は、長い低い側廊に続く。
  const shop=[
    ...stoneBase(1.4,-1.5,23.2,17.8),
    box(1.4,-1.5,6.53,23.0,17.44,6.5,"wood",.19),
    ...gable(1.42,-1.9,23.75,18.59,12.7,8.62,"x","slate","wood"),
    ...stoneBase(-1.24,16.3,9.67,7.85,1.1),
    box(-1.24,16.25,6.4,9.55,7.8,6.2,"wood"),
    ...doors(-1.22,24.04,3.73,8.89,.67),
    ...pane(-8.0,24.15,5.75,2.43,2.78,"slate"),
    ...pane(6.05,24.15,5.72,2.55,2.80,"slate"),
    ...pane(-1.10,24.15,15.29,2.7,2.07,"slate"),
    ...gable(-1.22,17.1,14.93,10.75,13.05,11.26,"y","wood",null),
    ...gable(-1.22,19.2,4.7,9.8,13.12,10.1,"y","wood","wood"),
    ...[-10.47,8.18].flatMap((x,i)=>porchPost(x,30.25,14.12,i===0?1:-1)),
    ...[-10.2,8].flatMap((x,i)=>porchPost(x,24.85,12.8,i===0?-1:1)),
    ...[-1,1].flatMap(s=>[
      rod(-1.22+s*10.82,31.10,13.4,-1.22,31.10,24.1,.79,"wood"),
      rod(-1.22+s*7.0,30.75,14.5,-1.22,30.75,21.7,.53,"tea"),
      rod(-1.22+s*7.2,27.42,13.28,-1.22,27.42,22.71,.62,"wood"),
      rod(-1.22+s*7.07,31.0,15.21,-1.22+s*3.66,31.2,18.63,.53,"tea"),
    ]),
    rod(-10.23,30.20,12.35,8.34,30.20,12.35,.81,"wood"),
    rod(-10.6,30.38,14.02,8.19,30.38,14.02,.51,"tea"),
    rod(-1.22,30.90,14.2,-1.22,30.9,23.2,.57,"wood"),
    ...seq(8,-8.7,2.17).flatMap((x,i)=>[
      rod(x,30.83,11.74,x+(i%2?.47:-.36),30.92,13.09,.38,"ash"),
      oval(x+.36,31.07,12.75,.49,.28,.31,"tea"),
    ]),
    box(-.98,26.86,.39,9.68,4.94,.42,"ash",.19),
    box(-.98,31.1,.16,9.67,.84,.23,"tea"),
    box(-.98,31.71,.29,9.67,.45,.23,"tan"),
    ...[11.6,16.94,22.05].flatMap((x,i)=>porchPost(x,21.3,7.97,[-1,1,-1][i])),
    ...[12.72,19.25].flatMap(x=>pane(x,16.31,5.15,2.65,2.4,"slate")),
    box(16.74,18.86,8.55,7.96,4.23,.84,"slate",.13),
    box(16.74,18.44,.37,7.68,4.13,.39,"tea"),
    rod(10.81,21.72,7.63,23.19,21.72,7.63,.82,"wood"),
    ...gable(18.02,10.4,9.7,6.6,11.1,6.5,"y","slate","wood"),
    ...[-21.9,-15.6].flatMap(x=>pane(x,16.38,5.38,2.25,1.89,"slate")),
  ];
  for(const z of [2.56,4.34,6.12,7.90,9.69,11.44]) {
    shop.push(rod(-22.0,-13.4,z,-22.03,14.71,z,.43,"tea"));
  }
  for(const y of [-11.45,-2.7,8.22]) shop.push(...eastPane(-21.63,y,6.14,2.41,2.17,"slate"));
  place("ローワー・ゼネラル・ストアの北玄関と節のある丸太庇",shop,319,-354,-10.5,1.65);

  function pump(x,y) {
    return [
      box(x,y,.47,1.19,.84,.47,"ash"),
      box(x,y,2.2,1.14,.8,1.80,"moss",.11),
      box(x,y,4.42,1.21,.69,.83,"iv",.1),
      box(x,y+.65,3.48,.97,.27,.78,"ink",.06),
      box(x-.19,y+.91,3.66,.49,.21,.32,"steel",.03),
      rod(x+1.32,y+.16,1.14,x+1.81,y+.51,1.92,.24,"deep"),
      rod(x+1.81,y+.51,1.92,x+1.3,y+.63,3.42,.22,"deep"),
    ];
  }

  // 給油の庇は柱で支え、その下を車が通る。
  const gas=[
    ...stoneBase(1.05,-7.64,22.18,10.05,.67),
    box(1.03,-7.63,4.55,21.93,10.01,4.54,"tea",.11),
    ...gable(1.1,-7.66,22.5,10.52,8.76,5.2,"x","tan","tea"),
    ...stoneBase(-15.1,-.8,5.74,8.0,.64),
    box(-15.05,-.84,3.82,5.75,7.7,3.85,"wood"),
    ...gable(-15.12,-.82,7.99,6.38,7.43,4.68,"y","tan","wood"),
    ...gable(-1.24,11.28,10.81,8.42,9.62,7.1,"y","wood",null),
    ...gable(-1.24,21.43,1.15,7.80,9.62,6.76,"y","tea","tea"),
    ...[-8.44,5.96].flatMap(x=>[
      ...[-.45,.31].map(a=>rod(x+a,20.93,.47,x+a,20.93,9.71,.67,"wood")),
      box(x,20.93,.48,1.23,1.1,.48,"ash",.20),
      rod(x,20.89,7.62,x-1.35,18.0,9.8,.51,"tea"),
    ]),
    ...[-1,1].flatMap(s=>[
      rod(-1.24+s*8.27,22.15,9.78,-1.24,22.15,16.58,.61,"wood"),
      rod(-1.24+s*3.46,22.07,9.95,-1.24+s*3.46,22.07,13.52,.54,"wood"),
    ]),
    rod(-9.45,22.04,9.86,6.98,22.04,9.86,.64,"wood"),
    rod(-1.24,22.07,9.87,-1.24,22.07,16.22,.57,"wood"),
    ...doors(5.32,2.43,2.45,6.6),
    ...pane(-4.5,2.42,4.15,2.92,1.90,"slate"),
    ...pane(14.2,2.41,4.34,3.04,1.96,"slate"),
    ...doors(-15.23,6.86,1.98,6.07),
    ...[-4.26,1.75,4.51].flatMap(y=>eastPane(-20.84,y,5.7,1.05,.92)),
    ...[11.0,19.35].flatMap(y=>[
      box(-1.26,y,.35,6.08,1.52,.38,"ash",.17),
      box(-1.26,y+1.27,.29,5.88,.46,.29,"gold",.16),
      ...[-3.71,1.14].flatMap(x=>pump(x,y)),
      ...[-6.45,3.76].map(x=>rod(x,y,.78,x,y,2.83,.32,"deep")),
    ]),
  ];
  place("ローワー給油所の三角庇と四つの給油機",gas,450,-420,-10.5,1.65);

  // 間欠泉に面するガラスの切妻を、棟の長い灰色の屋根から張り出す。
  const centerScale=1.48, foundationDepth=5;
  const footing=(x,y,w,d)=>box(x,y,foundationDepth/2,w,d,foundationDepth/2,"tea");
  place("ビジター教育センターの石基壇",[
    footing(1.0,-1.22,27.9,12.07),
    footing(-.26,17.31,12.73,10.98),
    ...[-1,1].map(s=>footing(-.26+s*10.41,32.69,1.46,1.51)),
    footing(-.26,-14.58,4.29,1.4),
    footing(-.26,30.40,8.81,3.79),
  ],-46,269,-foundationDepth*centerScale,centerScale);
  const education=[
    ...stoneBase(1.0,-1.22,27.9,12.07,.94),
    box(1.0,-1.27,5.42,27.71,11.83,5.42,"wood",.23),
    ...gable(1.0,-1.22,28.45,12.65,10.46,8.95,"x","deep","wood"),
    box(1.3,-5.83,18.42,13.12,3.06,1.72,"slate"),
    box(1.3,-5.18,20.62,13.8,3.19,.66,"ash",.16),
    ...seq(7,-9.34,3.4).map(x=>box(x,-2.72,18.61,1.26,.42,.62,"steel")),
    ...[-23.04,20.87].flatMap((x,i)=>[
      ...gable(x,7.31,7.97,5.58,11.2-i*.63,4.90,"y","slate","wood"),
      ...pane(x,15.07,6.34,2.46,2.23,"slate"),
    ]),
    ...stoneBase(-.26,17.31,12.73,10.98,.84),
    box(-.26,16.64,4.87,12.42,10.03,4.7,"wood"),
    ...gable(-.26,20.66,13.88,13.37,11.65,10.93,"y","slate",null),
    ...gable(-.26,27.07,1.31,11.94,11.27,10.2,"y","slate","slate"),
    ...[-1,1].flatMap(s=>[
      rod(-.26+s*13.37,34.10,11.48,-.26,34.10,22.73,.87,"ash"),
      rod(-.26+s*12.51,34.19,11.57,-.26,34.19,22.0,.52,"wood"),
      box(-.26+s*10.41,32.69,1.02,1.46,1.51,1.02,"tea",.22),
      box(-.26+s*10.41,32.69,1.96,1.60,1.61,.41,"ash",.22),
      rod(-.26+s*10.41,32.69,2.03,-.26+s*8.57,33.65,14.85,.68,"slate"),
      rod(-.26+s*8.2,33.65,14.21,-.26+s*4.1,28.12,19.2,.62,"slate"),
      rod(-.26+s*13.13,27.95,11.61,-.26+s*13.13,34.02,11.61,.62,"wood"),
    ]),
    ...doors(-.26,-13.31,3.39,7.17,.22,-1),
    box(-.26,30.40,.17,8.81,3.79,.24,"ash",.12),
  ];
  for(let row=0;row<6;row++) {
    const z=2.8+row*3.09, half=z<11.2?11.45:Math.max(2.0,11.45*(22.1-z)/10.9);
    education.push(box(-.26,29.10,z,half,1.18,1.63,"sky"));
  }
  for(const [height,width] of [[7.8,11.35],[12.22,10.2]]) {
    education.push(box(-.26,30.03,height,width,.48,.34,"steel"));
  }
  for(const x of [-8.14,-4.37,3.79,7.64]) {
    const height=20.7-Math.abs(x+.26)*.84;
    education.push(box(x,30.04,(height+1.72)/2,.31,.46,(height-1.72)/2,"steel"));
  }
  education.push(...doors(-.25,29.95,3.05,6.63,.24));
  place("ビジター教育センターの間欠泉側のガラス切妻",education,-46,269,0,centerScale);

  const colors={villagePaving:"#c1b8a3",villageAsphalt:"#888982",villageCenterPaving:"#cbc7b1"};
  const features=[
    area("villagePaving",[[350,-369],[368,-374],[381,-363],[380,-340],[369,-327],[354,-332]],2.4,-10.5),
    line("villagePaving",[[370,-332],[370,-352],[362,-352]],6.2,2.1,-10.5),
    area("villageAsphalt",[[465,-393],[476,-389],[502,-409],[501,-438],[480,-451],
      [449,-451],[440,-435],[449,-405]],3.1,-10.5),
    area("villageAsphalt",[[485,-431],[503,-430],[515,-438],[514,-456],[498,-462],
      [485,-451]],2.5,-10.5),
    line("villageAsphalt",[[469,-386],[480,-400],[486,-411],[489,-429]],8.5,2.3,-10.5),
    line("villagePaving",[[469,-398],[465,-409],[455,-429]],3.45,1.8,-10.5),
    line("parkingStripe",[[490,-441],[508,-441]],1.05,.65,-10.5),
    line("parkingStripe",[[490,-455],[508,-455]],1.05,.65,-10.5),
    area("villageCenterPaving",[[-5,261],[3,250],[17,253],[21,265],[19,284],
      [9,289],[-5,282]],2.1,0),
    line("villageCenterPaving",[[-3,269],[8,269],[14,269]],7.1,1.95,0),
    line("villageCenterPaving",[[-66,269],[-75,269],[-85,264]],5.2,1.9,0),
  ];
  const sources=[
    ["国立公園局・ローワー・ゼネラル・ストアの正面写真","https://www.nps.gov/places/000/old-faithful-general-store-lower.htm"],
    ["米国議会図書館・旧ハミルトン商店の北玄関","https://loc.gov/pictures/item/wy0311/"],
    ["国立公園局・ローワー給油所の北立面と資料","https://irma.nps.gov/DataStore/FileSource/Get/2244646?filename=HSR+Lower+%26+Upper+Service+Stations.pdf#page=25"],
    ["国立公園局・ローワー給油所と四つの給油機の写真","https://www.nps.gov/places/000/old-faithful-gas-and-service-station-lower.htm"],
    ["国立公園局・教育センターのガラス面と間欠泉","https://www.nps.gov/yell/planyourvisit/oldfaithfulvec.htm"],
    ["Cushing Terrell・教育センターの庇と石の支点","https://www.designverse.com.cn/article/space/16439"],
  ];
  return {props,features,colors,sources};
}

// オールド・フェイスフル周辺の地形とイン。
(() => {
  const {heading,pitch}=battleArt.camera;
  const yaw=heading*Math.PI/180, sin=Math.sin(yaw), cos=Math.cos(yaw);
  const projectGround=([u,v])=>[-(u-500)*sin-v*cos,(u-500)*cos-v*sin];
  const box=(x,y,z,rx,ry,rz,material,round=0)=>`b ${x} ${y} ${z} ${rx} ${ry} ${rz} ${round} ${material}`;
  const rod=(x,y,z,ex,ey,ez,r,material)=>`l ${x} ${y} ${z} ${ex} ${ey} ${ez} ${r} ${material}`;
  const oval=(x,y,z,rx,ry,rz,material)=>`e ${x} ${y} ${z} ${rx} ${ry} ${rz} ${material}`;
  const taper=(x,y,z,h,lower,upper,depth,material)=>`t ${x} ${y} ${z} ${h} ${lower} ${upper} ${depth} ${material}`;
  const clamp=(value,min,max)=>Math.min(max,Math.max(min,value));
  const mix=(a,b,t)=>a+(b-a)*t;
  const smooth=value=>{const t=clamp(value,0,1);return t*t*(3-2*t);};
  const series=(count,fn)=>Array.from({length:count},(_,i)=>fn(i));
  const {cell}=createFieldTerrainGrid();
  const court=16, [enemyGate,allyGate]=battleArt.fieldLayout.forts;
  const riverLevel=-38.5, bridgeLevel=-17.5;

  const frontDrive=[[52,-104],[82,-62],[109,-23],[115,33],[118,85],[109,145],[122,204],[132,226]];
  const parkingLoop=[[91,-43],[148,-114],[239,-150],[345,-163],[435,-138],[475,-65],
    [479,-7],[453,58],[419,108],[350,139],[268,153],[188,147],[109,145]];
  const valleyRoad=[[68,-76],[113,-147],[175,-204],[235,-251],[310,-270],[381,-257],[453,-216],
    [502,-178],[604,-148],[718,-152],[825,-148],[944,-123],[1033,-134],[1147,-180],[1300,-249]];
  const crossing=[[47,0],[79,0],[119,0],[176,-17],[248,-26],[348,-27],[467,-15],
    [534,12],[635,26],[738,31],[825,16],[allyGate,0],[1030,-10]];
  const storeWalk=[[108,-117,0],[154,-163,0],[176,-210,0],[233,-275,-7],[322,-315,-10.5],
    [370,-332,-10.5],[370,-352,-10.5]];
  const westDrive=[[234,-370],[279,-371],[323,-337],[369,-330],[419,-352],[469,-386],[556,-467]];
  const eastWalk=[[104,108],[116,170],[132,226]];
  const toBridge=[[270,515,0],[351,528,0],[407,535,-7],[439,535,-12.5],[459,534,bridgeLevel]];
  const drainCrossing=[387,532.5];
  const runoffToRiver=[[379,511],[385.4,526],[388,532],[381,556],[375,571],[391,590],[399,604],[406,609]];
  const bridgeA=toBridge.at(-1), bridgeB=[582,612,bridgeLevel];
  const beyondBridge=[bridgeB,[607,654,-17.5],[623,694,-17.5],[647,725,-14]];
  const hillLoop=[[607,654],[529,679],[475,687],[416,720],[403,765],[463,799],[527,807],[599,780],[647,725]];
  const hillTrail=[[647,725],[681,765],[725,796],[701,830],[749,865],[795,892],[818,922],[859,945]];

  // 川幅の狭い折れは航空写真に合わせ、見学橋より北で草地側へ回り込ませる。
  const river=[[-215,827,31],[-98,780,30],[85,705,26],[196,674,28],[310,655,25],
    [424,608,27],[516,564,31],[635,551,32],[729,570,28],[824,505,31],[909,398,32],
    [1012,379,31],[1160,497,29],[1320,466,34],[1460,305,28],[1570,54,32],[1745,-88,30]];

  function closest(u,v,path) {
    let best=Infinity, value=0;
    for(let i=1;i<path.length;i++) {
      const [x,y,start=0]=path[i-1], [ex,ey,end=0]=path[i];
      const dx=ex-x, dy=ey-y;
      const t=clamp(((u-x)*dx+(v-y)*dy)/(dx*dx+dy*dy),0,1);
      const squared=(u-x-dx*t)**2+(v-y-dy*t)**2;
      if(squared<best) {best=squared;value=mix(start,end,t);}
    }
    return [Math.sqrt(best),value];
  }

  function ellipse(u,v,x,y,rx,ry) {
    return Math.hypot((u-x)/rx,(v-y)/ry);
  }

  const colors={
    sky:"#a0b5b1",distance:"#728b7d",grass:"#9a9b68",deepGrass:"#777e51",sage:"#929775",
    lawn:"#a1a06e",ground:"#aeab7b",meadow:"#a8a471",dryGrass:"#b0a373",riverGrass:"#85885b",
    woods:"#657a50",forestShade:"#526844",westCrust:"#c6b995",bluff:"#9a9a71",
    sinter:"#ded7bc",sinterShade:"#c4b796",drainage:"#af9d79",hillSinter:"#d4cbb0",
    thermalEdge:"#a39b70",thermalWater:"#72a193",thermalDepth:"#4f8078",
    gravel:"#a79c81",dryBank:"#a08060",bankSilt:"#8e8866",gravelBar:"#b5a383",
    river:"#516e64",current:"#5b796e",shallow:"#648274",deepRiver:"#426259",
    asphalt:"#797a72",roadEdge:"#8e8a75",parking:"#838179",parkingStripe:"#c8c6ad",
    bayStripe:"#d7cfb5",walkPaving:"#c8b69d",walkEdge:"#a7977c",apron:"#cabc9f",
    treatedGravel:"#b5aa8c",viewWalk:"#c2ad8c",viewEdge:"#aa9473",lowerWalk:"#bda885",
    servicePaving:"#989280",rampStone:"#9e8b70",
  };
  const feature=(shape,material,points,width,edge,level)=>({shape,material,points:points.map(projectGround),width,edge,level});
  const area=(material,points,edge=5,level=0)=>feature("area",material,points,0,edge,level);
  const line=(material,points,width,edge=3,level=0)=>feature("line",material,points,width,edge,level);
  const follow=(material,points,width,edge=3)=>line(material,points,width,edge,null);
  const pool=(u,v,rx,ry)=>series(16,i=>{
    const angle=i*Math.PI/8, contour=1+.09*Math.sin(i*1.82)+.06*Math.cos(i*2.13);
    return [u+rx*Math.cos(angle)*contour,v+ry*Math.sin(angle)*contour];
  });
  const bridgeRoutes=[
    follow("viewWalk",toBridge.slice(0,2),9,2.6),
    follow("walkEdge",toBridge.slice(1),11,3.7),follow("asphalt",toBridge.slice(1),8.9,2.5),
    follow("walkEdge",beyondBridge,11,3.7),follow("asphalt",beyondBridge,8.9,2.5),
  ];

  const paved=[
    area("lawn",[[27,-100],[179,-189],[332,-183],[478,-164],[624,-184],[783,-186],[925,-175],
      [1004,-109],[1008,127],[946,174],[786,165],[653,181],[488,173],[302,186],[156,166],[43,90]],12),
    area("meadow",[[517,82],[602,74],[749,80],[846,100],[928,141],[937,192],[774,173],[640,153],[552,142]],10),
    area("sage",[[512,-46],[589,-115],[738,-108],[846,-69],[887,-42],[828,-10],[656,-24]],13),
    line("roadEdge",parkingLoop,36,5),line("parking",parkingLoop,31,4),
    line("roadEdge",frontDrive,27,5),line("asphalt",frontDrive,23,4),
    follow("roadEdge",valleyRoad,21,4),follow("asphalt",valleyRoad,17,3),
    follow("roadEdge",westDrive,19,4),follow("asphalt",westDrive,15,3),
    area("parking",[[207,-242],[240,-280],[293,-291],[371,-287],[403,-260],[364,-238],[269,-229]],5,null),
    area("parking",[[493,-221],[497,-262],[550,-276],[574,-259],[566,-229],[526,-215]],5,null),
    line("parking",[[193,-80],[278,-104],[369,-113],[435,-92]],19,4),
    line("parking",[[177,89],[259,99],[351,89],[405,55]],17,4),
    area("lawn",[[204,-58],[286,-78],[384,-76],[420,-54],[411,-28],[322,-33],[230,-23]],6),
    area("meadow",[[187,26],[262,24],[344,29],[380,46],[348,66],[262,72],[194,62]],6),
    line("walkEdge",crossing,15.5,4),line("apron",crossing,10.5,3),
    area("apron",[[47,-19],[78,-20],[93,-15],[96,20],[79,23],[47,19]],3),
    line("walkEdge",eastWalk,13,4),line("walkPaving",eastWalk,9,3),
    follow("walkEdge",storeWalk,11,4),follow("walkPaving",storeWalk,7.5,3),
    follow("viewEdge",hillLoop,8,2),follow("viewWalk",hillLoop,5.6,2),
    follow("lowerWalk",hillTrail,6,2),
    ...[[459,717,19,15],[551,702,14,11]].flatMap(([u,v,rx,ry])=>[
      area("hillSinter",pool(u,v,rx+7,ry+6),3,null),area("thermalEdge",pool(u,v,rx,ry),3,-21),
      area("thermalWater",pool(u,v,rx*.76,ry*.70),2,-21),area("thermalDepth",pool(u-1,v+1,rx*.42,ry*.40),2,-21),
    ]),
    ...series(8,i=>{
      const u=199+i*25, v=147-((i-3.7)**2)*1.24;
      return line("parkingStripe",[[u,v-15],[u+7,v+4]],2.25,.8);
    }),
    ...series(8,i=>{
      const u=191+i*25, v=-137+(i-3.8)**2*.9;
      return line("parkingStripe",[[u,v+22],[u+7,v+2]],2.25,.8);
    }),
    ...series(5,i=>line("bayStripe",[[121+i*6,-8],[122+i*6,8]],2.15,.6)),
  ];

  const passable=["ground","lawn","grass","deepGrass","sage","meadow","dryGrass","gravel","asphalt",
    "parking","roadEdge","parkingStripe","bayStripe","walkPaving","walkEdge","apron","treatedGravel"];
  const helpers={box,rod,oval,field:projectGround,area,line,heading};
  function localComponents(terrainZ,renderer) {
    const kit={...helpers,terrainZ,renderer};
    return [createWyomingGeyser(kit),createWyomingBuildings({...kit,terrainZ:terrainZ??(()=>0)})];
  }
  const definitions=localComponents();
  for(const {colors:local} of definitions) Object.assign(colors,local);
  const terrain={base:"land",colors,walkableMaterials:passable,
    features:[...paved,...definitions.flatMap(part=>part.features??[]),...bridgeRoutes,
      follow("sinterGroove",runoffToRiver.slice(0,2),4,2.1),follow("drainage",runoffToRiver.slice(1),4,2.1)]};

  function groundShape(u,v,wide,small) {
    const east=smooth((v-201)/120), west=smooth((-v-211)/113);
    const rough=small-.5;
    let surface=wide>.67 ? "meadow" : wide<.32 ? "sage" : "grass";
    let z=0;
    if(v< -211) {
      const outer=-v-413;
      const shelf=-10.5+2*(wide-.5);
      const shoulder=38*smooth((outer-16)/355)+16*smooth((-v-613)/260);
      z=west*(shelf+shoulder+3*rough);
      surface=outer>39 ? (wide>.55?"woods":"forestShade") : wide>.63 ? "dryGrass" : "grass";
      const store=1-smooth((ellipse(u,v,385,-382,135,98)-.72)/.55);
      z=mix(z,-10.5,store);
      const crust=ellipse(u,v,-113,-363,170,113);
      if(crust<1+rough*.12 && wide>.36) surface=wide>.57 ? "westCrust" : "gravel";
    }
    if(v>201) {
      const terrace=ellipse(u,v,205,381,342,170);
      const hillShelf=ellipse(u,v,486,719,253,185);
      const rim=1-smooth((terrace-.72)/.65);
      const mound=1-smooth(ellipse(u,v,146,362,123,93));
      z=east*(-8.5+16*mound+3.8*rim+3.6*rough);
      if(terrace<.96+rough*.11) surface=wide>.50 ? "sinter" : "sinterShade";
      if(hillShelf<1.18+rough*.09 && v>580) {
        const knob=1-smooth(hillShelf);
        z=mix(z,-21+7*knob,1-smooth((hillShelf-.82)/.45));
        if(hillShelf<.94+rough*.10) surface=wide>.36 ? "hillSinter" : "sinterShade";
      }
      const shoulder=smooth((v-702)/230)*smooth((u-247)/355);
      if(shoulder>.1) {
        const ridge=27+43*smooth((u-455)/610)+11*(wide-.5);
        z=mix(z,ridge,shoulder);
        if(shoulder>.44) surface=wide>.46?"woods":"forestShade";
      }
      if(u>95 && u<330 && v>300 && v<493) {
        const cone=1-smooth(ellipse(u,v,154,357,27,24));
        z=mix(z,7,cone);
      }
      for(const route of [toBridge,beyondBridge]) {
        if(u<249 || u>671 || v<490 || v>761) continue;
        const [distance,level]=closest(u,v,route);
        z=mix(z,level,1-smooth((distance-9)/18));
      }
    }
    if(v>285 || u>1055) {
      const [distance,width]=closest(u,v,river);
      const bank=distance-width;
      if(bank<0) {
        const strip=distance/width;
        const color=strip>.72 ? "shallow" : wide>.57 ? "current" : strip<.36 && wide<.35 ? "deepRiver" : "river";
        return [riverLevel,color];
      }
      if(bank<62) {
        const toe=mix(riverLevel,-17.5,smooth(bank/24));
        z=mix(toe,z,smooth((bank-24)/38));
        if(bank<8) surface=wide>.45 ? "gravelBar" : "bankSilt";
        else if(bank<20) surface=wide>.44 ? "dryBank" : "bankSilt";
        else if(bank<40 && surface!=="hillSinter" && surface!=="sinter") surface="riverGrass";
      }
    }
    if(u>431 && u<615 && v>506 && v<640) {
      const edge=Math.min(Math.hypot(u-bridgeA[0],v-bridgeA[1]),Math.hypot(u-bridgeB[0],v-bridgeB[1]));
      if(edge<22) z=mix(bridgeLevel,z,smooth((edge-11)/11));
    }
    return [z,surface];
  }

  function buildTerrain(renderer,camera) {
    const grid=createFieldTerrainGrid();
    const {half,width,area:count,noise,hash,ramp}=grid;
    const levels=[.60,.72,.83,.91,1,1.07,1.16,1.24];
    const names=[], ramps={};
    for(const [material,color] of Object.entries(colors)) {
      const rgb=parseInt(color.slice(1),16), pixels=levels.map(f=>[rgb>>16,rgb>>8&255,rgb&255]
        .reduce((sum,channel)=>(sum<<8)|clamp(Math.round(channel*f),0,255),0));
      const first=ramp(...pixels);
      ramps[material]=first;
      for(let i=0;i<levels.length;i++) names[first+i]=material;
    }
    const Index=grid.pixelColors.length>256 ? Uint16Array : Uint8Array;
    const heights=new Uint8Array(count), top=new Index(count), wall=new Index(count);
    const local=indexTerrainFeatures(terrain.features);
    let highest=court;
    for(let row=0;row<width;row++) {
      const u=500+(row-half)*cell;
      for(let col=0;col<width;col++) {
        const v=(half-col)*cell, i=row*width+col;
        const [side,depth]=projectGround([u,v]);
        const wide=noise(u/124+18,v/94-3), detail=noise(u/28,v/24+7), small=noise(u/13,v/16);
        const walkable=u>=47 && u<=963 && Math.abs(v)<=201;
        let [z,material]=groundShape(u,v,wide,small);
        if(depth < -562-55*(wide-.48) && Math.abs(v)>282) {
          const skyline=-691+24*Math.sin(side/230)+12*Math.sin(side/106);
          if(depth<skyline-60)continue;
          z=mix(z,-15+41*smooth((depth-skyline)/81),smooth((-depth-561)/101));
          material=wide>.58?"woods":"distance";
        }
        let paved=false;
        for(const patch of local(side,depth)) {
          const weight=patch.weight(side,depth);
          if(weight<.36)continue;
          if(patch.material==="drainage" && z===riverLevel)continue;
          if(weight>.46) {material=patch.material;paved=true;}
          if(patch.level!==null && weight>.46) z=mix(z,patch.level,smooth((weight-.36)/.4));
        }
        if(walkable) {
          z=0;
          if(!passable.includes(material))material="ground";
        }
        let tone=4+(wide>.64?1:0)-(detail<.34?1:0), grain=hash(row,col);
        if(paved && /Paving|^apron$/.test(material)) {
          const seam=Math.abs(v%13)<1.6 || Math.abs((u+(Math.floor(v/13)&1)*16)%30)<1.25;
          tone=4-(seam?1:0)+(detail>.76?1:0);
        } else if(/^river$|^deepRiver$|^shallow$|^current$/.test(material)) {
          tone=4+(detail>.54?1:0);
          if(detail>.44 && Math.sin(v*.51+u*.22+wide*6)>.94)tone++;
        } else if(/sinter/i.test(material)) {
          tone+=(grain>.89?1:0)-(grain<.075?1:0);
          if(Math.sin(u*.10-v*.145+wide*8)>.93 && detail<.52)tone--;
        } else if(!paved) {
          tone+=(grain>.90 && detail>.45?1:0)-(grain<.07 && wide<.56?1:0);
        }
        const index=ramps[material];
        if(!index)throw new Error("ワイオミングの地形素材が未定義です "+material);
        const height=clamp(Math.round(z/cell)+court,1,82);
        top[i]=index+clamp(tone,0,levels.length-1);
        wall[i]=/^river$|^deepRiver$|^shallow$|^current$/.test(material) ? ramps.bankSilt : index;
        heights[i]=height;highest=Math.max(highest,height);
      }
    }
    for(let row=2;row<width-2;row++) for(let col=2;col<width-2;col++) {
      const i=row*width+col;
      if(!top[i] || !heights[i+2] || !heights[i-2*width])continue;
      const tone=(top[i]-1)%levels.length;
      const tilt=(heights[i+2]-heights[i-2]-heights[i+2*width]+heights[i-2*width])*.21;
      top[i]+=clamp(tone+clamp(Math.round(tilt),-1,1),0,levels.length-1)-tone;
    }
    const compatible={...renderer,drawStack(canvas,volume,angle,options) {
      return renderer.drawStack(canvas,volume,angle,{...options,surface:true});
    }};
    const ground=bakeFieldTerrain(compatible,camera,grid,court,heights,top,highest,(row,col,i,z)=>
      wall[i] ? wall[i]+2+(hash((row+z)>>2,col>>2)>.36?1:0) : 0);
    ground.materialAt=(u,v)=>names[top[(Math.round((u-500)/cell)+half)*width+half-Math.round(v/cell)]]??"sky";
    return ground;
  }

  const fortScale=2.45, origin=[-22,-32], fortBounds={radius:66,height:45};
  const modelHeight=z=>z<=59 ? z : 59+(z-59)*.88;
  const modelPoint=(u,v,z)=>[-(v-origin[1])/fortScale,(u-origin[0])/fortScale,modelHeight(z)/fortScale];
  const solid=(u0,u1,v0,v1,z0,z1,material,round=0)=>box(...modelPoint((u0+u1)/2,(v0+v1)/2,(z0+z1)/2),
    (v1-v0)/(2*fortScale),(u1-u0)/(2*fortScale),(modelHeight(z1)-modelHeight(z0))/(2*fortScale),material,round);
  const timber=(u,v,z,endU,endV,endZ,r,material)=>rod(...modelPoint(u,v,z),...modelPoint(endU,endV,endZ),r/fortScale,material);
  const fort=[];
  const rgbColor=hex=>{
    const rgb=Number.parseInt(hex.slice(1),16);
    return (0xff000000|((rgb&255)<<16)|(rgb&0xff00)|(rgb>>>16))>>>0;
  };

  function roof(uBack,uFront,v0,v1,eave,peak,ridge,material,overhang=2) {
    for(let z=eave;z<=peak+1;z+=fortScale) {
      const t=clamp((z-eave)/(peak-eave),0,1);
      const lo=mix(uBack,ridge-1.9,t), hi=mix(uFront,ridge+1.9,t);
      fort.push(solid(lo,hi,v0-overhang,v1+overhang,z-1.35,z+1.35,material));
      if(hi-lo>6) {
        for(const v of [v0-.5,v1+.5]) {
          fort.push(solid(lo+2.75,hi-2.75,v-1.25,v+1.25,z-1.27,z+1.27,"wood"));
        }
      }
    }
    fort.push(timber(uFront,v0-overhang,eave,uFront,v1+overhang,eave,1.15,"tea"),
      timber(uBack,v0-overhang,eave,uBack,v1+overhang,eave,1.05,"deep"));
    for(const v of [v0-overhang,v1+overhang]) {
      fort.push(timber(uBack,v,eave,ridge,v,peak,1.25,"slate"),
        timber(ridge,v,peak,uFront,v,eave,1.26,"slate"));
    }
  }

  function crossGable(u0,u1,v0,v1,eave,peak) {
    const ridge=(v0+v1)/2;
    fort.push(solid(u0,u1-2,v0,v1,1.8,eave,"wood"));
    for(let z=eave;z<=peak+1;z+=fortScale) {
      const t=clamp((z-eave)/(peak-eave),0,1);
      const left=mix(v0-2,ridge-.5,t), right=mix(v1+2,ridge+.5,t);
      fort.push(solid(u0-1,u1+1,left,right,z-1.38,z+1.38,"slate"));
      if(right-left>6)fort.push(solid(u1-2,u1,left+2.7,right-2.7,z-1.34,z+1.34,"wood"));
    }
    fort.push(timber(u1+2,v0-1,eave,u1+2,ridge,peak,1.3,"deep"),
      timber(u1+2,ridge,peak,u1+2,v1+1,eave,1.3,"deep"));
    for(const [v,z] of [[ridge-8,10],[ridge+7,10],[ridge-8,19],[ridge+7,19],[ridge,29]]) {
      fort.push(solid(u1-2,u1+1.2,v-3,v+3,z-2.8,z+2.7,"ink"),
        solid(u1,u1+1.75,v-1.7,v+1.7,z-1.74,z+1.75,"steel"));
    }
  }

  function footprint(corners,z0,z1,material) {
    const outline=corners.map(([u,v])=>modelPoint(u,v,0));
    const lo=Math.ceil(Math.min(...outline.map(p=>p[1]))), hi=Math.floor(Math.max(...outline.map(p=>p[1])));
    for(let y=lo;y<=hi;y++) {
      const edges=[];
      for(let i=0;i<outline.length;i++) {
        const [x1,y1]=outline[i], [x2,y2]=outline[(i+1)%outline.length];
        if((y1>y)===(y2>y))continue;
        edges.push(x1+(x2-x1)*(y-y1)/(y2-y1));
      }
      if(edges.length===2) fort.push(box((edges[0]+edges[1])/2,y,(z0+z1)/(2*fortScale),
        Math.abs(edges[0]-edges[1])/2+.22,.51,(z1-z0)/(2*fortScale),material));
    }
  }

  function wing(a,b,width,wallHeight,roofHeight,topFraction) {
    const du=b[0]-a[0], dv=b[1]-a[1], length=Math.hypot(du,dv);
    const nu=-dv/length, nv=du/length;
    function slice(half,z0,z1,material) {
      const corners=[[-1,a],[-1,b],[1,b],[1,a]].map(([side,[u,v]])=>
        [u+side*half*nu,v+side*half*nv]);
      footprint(corners,z0,z1,material);
    }
    slice(width/2,0,3.7,"tan");
    slice(width/2,3.5,wallHeight,"wood");
    for(let z=wallHeight;z<=roofHeight+1;z+=fortScale) {
      const half=mix(width/2+2,width/2*topFraction,(z-wallHeight)/(roofHeight-wallHeight));
      slice(half,z-1.2,z+1.2,z<wallHeight+2?"deep":"slate");
    }
    for(const facing of [-1,1]) {
      const n=Math.max(2,Math.floor(length/12.6));
      for(let i=1;i<n;i++) {
        const u=mix(a[0],b[0],i/n), v=mix(a[1],b[1],i/n);
        const pane=(half,d0,d1)=>[[-half,d0],[half,d0],[half,d1],[-half,d1]].map(([along,out])=>[
          u+along*du/length+(width/2+out)*nu*facing,v+along*dv/length+(width/2+out)*nv*facing,
        ]);
        for(const z of [9,18]) {
          footprint(pane(3.9,-.7,3.6),z-2.9,z+2.9,"ink");
          footprint(pane(2.7,2.5,4.7),z-1.8,z+1.8,i%5===0?"ash":"deep");
          footprint(pane(4.75,-.45,4.1),z-3.7,z-2.4,"tea");
        }
      }
    }
  }

  wing([13,-57],[7,-146],34,25,34,.66);
  wing([7,-145],[43,-159],33,25,33,.68);
  wing([7,-145],[-13,-172],30,23,29,.68);
  wing([-18,62],[-91,103],32,25,32,.83);
  fort.push(solid(-32,48,-65,72,0,3.6,"tan"),solid(-31,46,-64,70,3.2,34,"wood"));
  for(const z of [4.5,8.4,12.5,16.3,20.3,24.4,28.5,32]) {
    fort.push(timber(45,-64,z,45,70,z,1.4,"tea"),timber(-29,70,z,45,70,z,1.25,"tea"));
  }
  for(const v of [-68,70]) for(const u of [-30,9,43]) {
    fort.push(timber(u,v,2,u,v,34,2.1,"wood"));
  }
  roof(-31,49,-64,68,34,79,10,"ice");
  crossGable(-35,26,57,95,23,46);
  crossGable(-6,37,-94,-58,23,44);
  for(const v of [-56,-45,-32,-21,19,31,49,62]) {
    for(const z of [9,19,28]) {
      fort.push(solid(45,46.9,v-2.3,v+2.3,z-2.2,z+2.5,"ink"),
        solid(46.1,47.8,v-1.3,v+1.32,z-1.18,z+1.46,(v+z)%5===0?"gold":"steel"));
    }
  }
  for(const u of [-18,-5,10,25,38]) for(const z of [10,19,27,37,47]) {
    if(z>37+1.34*(33-Math.abs(u-10)))continue;
    fort.push(solid(u-2.7,u+2.7,70,71.4,z-2,z+2.1,"deep"),
      solid(u-1.35,u+1.35,70.9,72,z-1.4,z+1.4,(u+z)%3===0?"gold":"ash"));
  }
  function dormer(u,v,z,width,height,lit) {
    fort.push(solid(u-18,u+.5,v-width,v+width,z-5.2,z+2,"wood"),
      solid(u-.65,u+1.5,v-width*.64,v+width*.64,z-3.4,z+1.8,"ink"),
      solid(u+.5,u+2.2,v-1.55,v+1.55,z-2.8,z+.9,lit?"gold":"steel"));
    for(let step=0;step<=height+1.01;step+=fortScale) {
      const span=mix(width+1.6,.78,clamp(step/height,0,1));
      fort.push(solid(u-17,u+3.1,v-span,v+span,z+2+step-1.31,z+2+step+1.31,"deep"));
      if(span>3.6)fort.push(solid(u,u+2,v-span+1.6,v+span-1.6,z+2+step-1.26,z+2+step+1.26,"wood"));
    }
    fort.push(timber(u+3,v-width-1.9,z+1.9,u+3,v,z+2+height,1.03,"tea"),
      timber(u+3,v,z+2+height,u+3,v+width+1.9,z+1.9,1.03,"tea"));
  }
  for(const [index,v] of [-54,-35,-15,5,25,45,61].entries()) dormer(49,v,40,v===5?5.9:5.05,v===5?12:10.1,index%3===1);
  for(const v of [-39,-20,14,36,56]) dormer(35,v,59,3.8,7.2,v===36);
  fort.push(solid(5,15,-51,49,77,81,"wood"));
  for(const v of [-48,-36,-24,-12,0,12,24,36,48]) {
    fort.push(timber(14,v,79,14,v,86,1,"tea"),timber(5,v,79,5,v,86,.94,"tea"));
  }
  fort.push(timber(14,-49,85,14,49,85,1.1,"tea"),timber(5,-49,85,5,49,85,1.1,"tea"));
  for(const [v,color,top] of [[-37,"red",90],[-16,"ash",91],[10,"sky",91],[31,"gold",92],[47,"red",91]]) {
    fort.push(timber(10,v,81,10,v,top,1.05,"steel"),
      solid(9.3,11.6,v-4.8,v,top-3,top-.65,color));
  }
  fort.push(solid(-13,4,17,29,36,92,"tan"),solid(-14.5,5,16,30,92,94,"steel"));
  for(let z=46;z<92;z+=4.9) {
    fort.push(timber(-13,29,z,4,29,z,.84,"steel"),timber(4,17,z,4,29,z,.77,"steel"));
  }
  for(const [u,z] of [[31,31],[19,48],[11,61]]) {
    fort.push(solid(u-2.2,u+2.2,71,72.1,z-2,z+2,"deep"),
      solid(u-1.1,u+1.1,71.5,72.45,z-.9,z+1.2,"gold"));
  }

  // 石の柱脚は敷居から舗装へ続く1本の軸の両外側に置く。
  fort.push(solid(33,47,-38,-13,0,18,"wood"),solid(33,47,13,38,0,18,"wood"),
    solid(33,47,-13,13,16.3,18,"wood"),solid(41,46.8,-13,13,0,17,"deep"),
    solid(46.2,48.6,-11.5,11.5,0,16,"ink"),solid(47,49,-10.9,-3,1,14.5,"clay"),
    solid(47,49,3,10.9,1,14.5,"clay"),solid(47.6,49.4,-.74,.74,0,15.5,"deep"));
  for(const v of [-32,-22,23,32]) {
    fort.push(solid(45.5,47.5,v-2.75,v+2.75,3.6,13.5,"deep"),
      solid(46.9,48.2,v-1.8,v+1.75,5,12.1,"gold"),
      timber(48,v,5,48,v,12,.78,"tea"));
  }
  for(const v of [-38,-26,26,38]) {
    fort.push(solid(46,50,v-2.34,v+2.34,0,3.9,"tan"),
      timber(48,v,2.45,51,v,19.3,2,"wood"),
      timber(50,v,14.5,52,v+Math.sign(v)*3.1,18.3,1.15,"tea"));
    for(const z of [4.4,7,11.3,14.9,18]) fort.push(timber(46,v,z,50,v,z,1.1,"tea"));
  }
  fort.push(solid(39,59,-43,43,18.4,21.6,"deep"),solid(39,59,-43,43,21.5,24.5,"slate"));
  for(let v=-41;v<=43;v+=6) fort.push(timber(57,v,24,57,v+1.5,29,1.04,"wood"));
  fort.push(timber(57,-42,29,57,43,29,1.12,"tea"),timber(57,43,29,39,43,29,1.1,"tea"));
  fort.push(timber(49,-4,6,49,-4,8.4,1,"gold"),timber(49,4.3,6,49,4.3,8.4,1,"gold"));

  function fortPalette(renderer) {
    const palette=[0];
    const hues={wood:["#50372c","#78553b","#a17d55"],tea:["#5b4130","#906e4d","#bb9971"],
      clay:["#472d26","#603a31","#805347"],slate:["#514c42","#60584b","#716658"],deep:["#342d26","#443b32","#514739"],
      ice:["#6e6656","#857b6b","#958a79"],
      tan:["#6f6254","#8e7b66","#baab91"],steel:["#5d554b","#827b6d","#a49a84"],
      ash:["#786753","#ad9675","#c8b48e"],gold:["#ae7f47","#e4bb72","#ffdfa1"],ink:["#302822","#40342b","#604e3e"],
      red:["#854858","#a45e60","#cf807b"],sky:["#50648b","#6e88ab","#91abc5"]};
    for(const [material,shades] of Object.entries(hues)) {
      const bright=Math.max(...renderer.sculpt(box(0,0,1,1,1,1,material)).data);
      for(let tone=0;tone<3;tone++)palette[bright-2+tone]=rgbColor(shades[tone]);
    }
    return palette;
  }

  function forestFrames(frame) {
    const cache=new WeakMap();
    const oldColors=["#4c5c46","#698b59","#a6b77d","#6f4850","#a36c56","#d6a276"];
    const newColors=["#334d39","#48674b","#6d8358","#514536","#706248","#9a8a60"];
    const tones=new Map(oldColors.map((color,i)=>[rgbColor(color),rgbColor(newColors[i])]));
    return (name,...args)=>{
      const original=frame(name,...args);
      if(!name.startsWith("ロッジポールパイン") && name!=="岸と林縁の若木")return original;
      if(!cache.has(original)) {
        const pixels=original.pixels.slice(), colors=new Uint32Array(pixels.buffer);
        for(let i=0;i<colors.length;i++)colors[i]=tones.get(colors[i])??colors[i];
        cache.set(original,{...original,pixels});
      }
      return cache.get(original);
    };
  }

  function landProps(terrainZ) {
    const out=[];
    const {hash}=createFieldTerrainGrid();
    const groups=[
      [145,-358,48,46,11,.88],[219,-491,88,59,18,.98],[527,-361,55,49,14,.95],
      [682,-379,107,75,36,1.03],[913,-419,162,97,42,.99],[1042,-522,136,122,38,1.01],
      [339,783,83,45,15,1.07],[604,809,101,36,25,1.13],[687,702,54,27,11,.91],
      [770,706,75,59,25,1.07],[925,688,122,81,38,1.14],[1030,606,132,58,34,.92],
      [1320,599,124,91,33,1.02],[-142,356,70,32,9,.79],
    ];
    const pineParts=index=>{
      const drift=index%2===0?-1:1, height=25+index*2.2, girth=6.35+index*.37;
      return [rod(0,0,0,drift*.85,.15,height*.94,.79,"wood"),
        taper(0,.1,5.5,height*.46,girth,.88,.87,"moss"),
        taper(drift*.63,0,height*.33,height*.42,girth*.86,.62,.89,"moss"),
        taper(drift*.85,.2,height*.54,height*.39,girth*.62,.34,.86,"moss"),
        taper(drift,0,height*.72,height*.28,girth*.45,.18,.89,"moss"),
        oval(drift*2.05,1.22,height*.42,girth*.65,3.2,2.3,"moss"),
        oval(-drift*2.15,-.75,height*.55,girth*.51,3.1,1.82,"moss")];
    };
    for(let variant=0;variant<5;variant++) {
      const at=[];
      groups.forEach(([u,v,du,dv,count,scale],group)=>{
        for(let i=variant;i<count;i+=5) {
          const angle=hash(i,group+12)*Math.PI*2, radius=Math.sqrt(hash(group,i+61));
          const a=u+Math.cos(angle)*du*radius, b=v+Math.sin(angle)*dv*radius;
          const [screenSide]=projectGround([a,b]);
          if(Math.abs(screenSide)>805 || Math.abs(b)<258 || terrainZ(a,b)<=riverLevel)continue;
          if(b>633 && b<845 && closest(a,b,hillLoop)[0]<19)continue;
          const size=scale*(.62+hash(i+79,group)*.85);
          at.push([a,b,size,30+Math.floor(hash(group+19,i)*4)*90]);
        }
      });
      out.push({label:"ロッジポールパインの林 "+(variant+1),parts:pineParts(variant),at,surface:true});
    }
    const saplings=[[-10,-232,.67],[91,-236,.57],[730,-227,.62],[822,-246,.73],
      [390,642,.84],[421,665,1.28],[485,666,.73],[647,634,1.43],[677,630,.71],[786,712,1.56]];
    out.push({label:"岸と林縁の若木",parts:pineParts(0),surface:true,at:saplings.filter(([u,v])=>terrainZ(u,v)>riverLevel)});

    const [a,b]=[bridgeA,bridgeB].map(projectGround), dx=b[0]-a[0], dy=b[1]-a[1];
    const u=(bridgeA[0]+bridgeB[0])/2, v=(bridgeA[1]+bridgeB[1])/2;
    const length=Math.hypot(dx,dy), size=2.28, half=length/(2*size), angle=Math.atan2(dy,dx)*180/Math.PI;
    const floor=Math.min(terrainZ(u,v),riverLevel), deck=(bridgeLevel-floor)/size;
    const bridge=[box(0,0,deck-.7,half,3.9,.66,"tan"),
      box(0,-3.72,deck-1.25,half,1.02,.92,"wood"),box(0,3.72,deck-1.25,half,1.02,.92,"wood")];
    for(let x=-half+1;x<half;x+=2.8) bridge.push(box(x,0,deck-.12,1.19,3.9,.35,x%3<1?"tan":"tea"));
    for(const side of [-1,1]) {
      const y=3.7*side;
      for(let i=0;i<=5;i++) {
        const x=mix(-half+.55,half-.55,i/5);
        bridge.push(rod(x,y,deck-.55,x,y,deck+4.9,.72,"wood"));
      }
      bridge.push(rod(-half,y,deck+4.45,half,y,deck+4.45,.68,"tea"),
        rod(-half,y,deck+2.26,half,y,deck+2.26,.64,"wood"));
      for(const x of [-half+3.6,-half*.31,half*.35,half-3.6]) {
        bridge.push(box(x,y,(deck-1.3)/2,.82,.78,(deck-1.3)/2,"wood"));
      }
    }
    out.push({label:"ファイアホール川の桁橋",parts:bridge,at:[[u,v,size,angle,null,1,floor-terrainZ(u,v)]]});
    for(const [x,y] of [bridgeA,bridgeB]) {
      const base=terrainZ(x,y), depth=clamp(bridgeLevel-base+3.5,2,14);
      out.push({label:`橋台 ${x}`,parts:[box(0,0,depth/2,4.1,8.6,depth/2,"tan",.8)],
        at:[[x,y,1,angle,null,1,bridgeLevel-depth-base]]});
    }
    const [drainU,drainV]=drainCrossing, drainSize=1.03;
    const [[startX,startY],[endX,endY]]=toBridge.slice(1,3).map(projectGround);
    const drainAngle=Math.atan2(endY-startY,endX-startX)*180/Math.PI;
    const crossingParts=[box(0,0,.45,12.8,8.2,.64,"slate"),
      ...[-10.2,10.2].map(x=>box(x,0,0,1.9,8.5,.75,"tan"))];
    out.push({label:"流下溝を渡る短い舗装橋",parts:crossingParts,surface:true,at:[[drainU,drainV,drainSize,drainAngle]]});
    const car=(body,roofColor)=>[box(0,0,1.9,7.5,3.2,1.8,body,.66),box(-.4,0,4.3,4.1,2.7,1.35,"slate",.5),
      box(-.55,0,5.27,3.3,2.5,.53,roofColor,.25),...[-4.7,4.7].flatMap(x=>[-2.75,2.75].map(y=>
        oval(x,y,1.03,1.24,.82,1.08,"ink")))];
    const parked=[[238,-250,1.18,322],[272,-267,1.28,322],[352,-267,1.22,317],
      [524,-257,1.16,5],[549,-244,1.31,5],[499,-448,1.19,heading+90]];
    out.push({label:"林側の駐車区画の車",parts:car("steel","iv"),at:parked.filter((_,i)=>i%2===0)},
      {label:"林側の駐車区画の濃色車",parts:car("tea","tan"),at:parked.filter((_,i)=>i%2===1)});
    return out;
  }

  const sources=[
    ["国立公園局・オールド・フェイスフル・インの外観と材料","https://www.nps.gov/places/000/old-faithful-inn.htm"],
    ["宿泊施設運営者・現況の案内図と中央玄関","https://www.yellowstonenationalparklodges.com/content/uploads/2026/05/Old-Faithful-Inn-Location-Map-2026-27.pdf"],
    ["国立公園局・宿の歩行区画、石張りスロープ、配置図","https://irma.nps.gov/DataStore/FileSource/Get/2244215?filename=Old+Faithful+Inn+Yellowstone+National+Park+HSR.pdf#page=96"],
    ["米国農務省・2024年8月の正射航空写真","https://apps.geo.fpac.usda.gov/geo-imagery/rest/services/naip/conus_naip/ImageServer"],
    ["米国地質調査所・地形の標高","https://www.usgs.gov/the-national-map-data-delivery/gis-data-download"],
    ["国立公園局・ファイアホール川を渡る遊歩道","https://www.nps.gov/thingstodo/yell-trail-observation-point.htm"],
    ...definitions.flatMap(part=>part.sources??[]),
  ];

  registerRegionalField({
    country:"usa",id:56,key:"wyoming",place:"ワイオミング州",name:"オールド・フェイスフル",
    site:"イエローストーン国立公園、アッパー・ガイザー・ベイスン",
    landmark:"オールド・フェイスフル・インの北玄関",
    description:"大きな切妻屋根のオールド・フェイスフル・インから、北の車寄せと草地へ。東には白い珪華の丘を囲む観覧路があり、ファイアホール川を渡ると湯だまりと松林に続く。西には曲がり木の庇を持つ商店がある。進軍面は駐車場との高低差をならし、建物と川を一画面に収めた。",
    sources,terrain,fort,fortScale,props:[],
    build(art,{renderer,model,sceneryFrame}) {
      const ground=buildTerrain(renderer,art.camera);
      const terrainZ=ground.elevation;
      let offset=0;
      const scenery=createFieldScenery({...ground,elevation:(u,v)=>terrainZ(u,v)+offset},
        forestFrames(sceneryFrame),colors.sky,pitch);
      const details=localComponents(terrainZ,renderer);
      for(const {label,parts,at,surface} of [...landProps(terrainZ),...details.flatMap(part=>part.props??[])]) {
        if(!at.length)continue;
        model(label,parts,heading,surface);
        for(const [u,v,size,angle,motion,stretch,zOffset=0] of at) {
          offset=zOffset;
          scenery.place(label,u,v,size,angle,motion,stretch);
        }
      }
      offset=0;
      const volume=renderer.sculpt(fort.join(";"),1,1,fortBounds), canvas=document.createElement("canvas");
      renderer.drawStack(canvas,{...volume,pixelColors:fortPalette(renderer)},heading);
      // 出撃帯の手前に主線1ドット分の余白を取り、敷居を前庭の舗装につなぐ。
      const [a,b]=projectGround([origin[0]-fortScale,origin[1]]), [baseX,baseY]=projectGround([enemyGate,0]);
      const effects=details.filter(part=>part.paintMotion);
      return {...scenery,hasMotion:effects.length>0 || scenery.hasMotion,name:this.name,description:this.description,terrain:ground,
        paintMotion(ctx,scene,seconds) {
          scenery.paintMotion?.(ctx,scene,seconds);
          for(const part of effects) part.paintMotion(ctx,scene,seconds);
        },
        drawEnemyFort(ctx,x,y,scale) {
          const size=fortScale*scale;
          ctx.drawImage(canvas,Math.round(x+(a-baseX)*scale-volume.frameHalf*size),
            Math.round(y+(b-baseY)*pitch*scale-volume.floor*size),Math.round(canvas.width*size),Math.round(canvas.height*size));
        },
      };
    },
  });
})();
