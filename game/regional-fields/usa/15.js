"use strict";

(() => {

  // uは北北東向きの玄関から外へ、vは玄関に正対した人の左へ。
  const hawaiiLayout={
    sill: [76, 0, 0],
    safe: [
      [74, -12], [95, -194], [208, -213], [448, -212],
      [686, -218], [930, -211], [1038, -173], [1046, 161],
      [952, 205], [611, 209], [398, 215], [166, 207],
      [99, 195], [74, 12],
    ],
    shore: [
      [-250, 388, -20], [-114, 365, -16], [19, 417, -19], [104, 408, -21],
      [163, 368, -17], [261, 338, -19], [321, 337, -17], [377, 392, -20],
      [465, 382, -19], [517, 352, -15], [600, 342, -18], [680, 346, -17],
      [728, 330, -17], [758, 350, -22], [772, 379, -21], [800, 404, -26],
      [825, 431, -27], [858, 423, -27], [895, 384, -19], [930, 354, -17],
      [972, 354, -20], [1014, 371, -16], [1034, 335, -17], [1074, 360, -21],
      [1166, 389, -20], [1285, 416, -22], [1390, 473, -19], [1610, 520, -20],
    ],
    water: [
      [1490, -92, 7, 66], [1311, -19, 3, 54], [1245, 41, 0, 56], [1127, 109, -6, 47],
      [1056, 156, -17, 65], [1024, 192, -18, 92], [977, 228, -19, 52], [955, 258, -27, 83],
      [925, 286, -28, 91], [884, 305, -36, 78], [896, 335, -37, 96], [860, 373, -42, 64],
      [821, 420, -42, 44], [816, 464, -42, 78],
    ],
    road: [
      [-388, -454, 14], [-170, -386, 12], [75, -407, 9], [317, -399, 10],
      [493, -404, 12], [637, -391, 19], [734, -333, 26], [867, -276, 26],
      [980, -192, 19], [1033, -84, 14], [1076, 5, 15], [1112, 90, 16],
      [1142, 146, 17], [1213, 202, 15], [1502, 255, 14],
    ],
    park: [
      [39, -267, 3], [96, -299, 4], [169, -345, 5], [268, -358, 6],
      [344, -329, 6], [395, -276, 4], [375, -222, 2], [302, -198, 0],
      [227, -194, 0], [146, -206, 0], [71, -227, 1], [39, -267, 3],
    ],
    walk_park: [
      [78, -39, 0], [92, -78, 0], [101, -105, 0], [102, -132, 0],
      [103, -164, 0], [118, -186, 0], [158, -215, 0],
    ],
    walk_north: [
      [98, -111, 0], [139, -102, 0], [202, -99, 0], [286, -109, 0],
      [374, -113, 0], [447, -96, 0], [518, -69, 0], [576, -15, 0],
      [639, 47, 0], [676, 108, 0], [730, 165, 0], [773, 213, 0],
      [785, 245, -5], [820, 264, -9], [855, 252, -12], [905, 218, -13],
      [962, 197, -7], [997, 163, 1],
    ],
    kuloa: [
      [785, 245, -5], [759, 256, -7], [705, 270, -9], [655, 283, -13],
      [679, 307, -16], [721, 315, -18], [752, 322, -17], [780, 332, -19],
      [797, 307, -17], [821, 280, -17], [855, 252, -12],
    ],
    kahakai: [
      [-111, 298, -12], [-20, 293, -11], [52, 309, -9], [131, 308, -12],
      [218, 283, -14], [301, 264, -12], [379, 266, -11], [465, 294, -12],
      [542, 281, -12], [592, 259, -13], [655, 283, -13],
    ],
    seaLevel: -42,
  };

  const hawaiiWater=(()=>{
    const seaLevel=hawaiiLayout.seaLevel;
    const colors={
      poolDeep:"#285654", poolGreen:"#376e62", poolRim:"#598878", mouthWater:"#438786",
      wetGorge:"#46453c", gorgeGravel:"#625e52", tidePool:"#416f74", tideRim:"#659790",
      shoreBubbles:"#a6c8bd", shoreWash:"#73b0aa",
    };
    const waveMaterials=["oceanDeep","oceanBlue"];
    const waterMaterials=["poolDeep","poolGreen","poolRim","mouthWater","tidePool","tideRim","shoreBubbles","shoreWash"];
    const fallColors={
      sea:["#497674","#638c86","#78a29b"], steel:["#79a69f","#93bab0","#abcdc2"],
      ice:["#9dbfb6","#b8d4c9","#cce1d6"], foam:["#b4cec3","#d0e3d6","#e3eee3"],
    };
    const clamp=(n,lo,hi)=>Math.max(lo,Math.min(hi,n));
    const mix=(a,b,t)=>a+(b-a)*t;
    const smooth=(n)=>{const t=clamp(n,0,1);return t*t*(3-2*t);};

    // The narrow lips keep level pools between each pair of rock sills.
    const fallSites=[
      {name:"橋の下流の瀑布", lip:[1071,146], to:[-.84,.54], top:-7, bottom:-17.5, width:35, jets:[[-8,15],[8,9]]},
      {name:"オヘオの二段目の瀬", lip:[965,245], to:[-.58,.81], top:-17.5, bottom:-28, width:40, jets:[[-10,12],[4,14],[14,4]]},
      {name:"黒い岩棚の低い瀬", lip:[897,300], to:[-.87,.50], top:-28, bottom:-35, width:37, jets:[[-9,13],[6,12],[14,3.6]]},
      {name:"海へ続く最後の小瀑", lip:[867,366], to:[-.71,.70], top:-35, bottom:seaLevel, width:32, jets:[[-6,13],[7,10]]},
    ];
    const lipPoints=(site)=>[-2.7,2.6].map((d,i)=>[
      site.lip[0]+site.to[0]*d,site.lip[1]+site.to[1]*d,i?site.bottom:site.top,site.width,
    ]);
    const fallsPath=[...hawaiiLayout.water.slice(0,3),[1143,99,-5.2,46],[1127,109,-7,47],[1094,131,-7,48],
      ...lipPoints(fallSites[0]),[1046,165,-17.5,66],[1024,192,-17.5,88],[977,227,-17.5,56],
      ...lipPoints(fallSites[1]),[946,268,-28,82],[925,285,-28,87],[911,292,-28,65],
      ...lipPoints(fallSites[2]),[885,314,-35,77],[895,335,-35,91],[880,353,-35,62],
      ...lipPoints(fallSites[3]),[852,382,seaLevel,59],[821,420,seaLevel,44],[816,464,seaLevel,78]];
    const channels=fallsPath.slice(1).map(([u,v,z,fullWidth],i)=>{
      const [a,b,h,w]=fallsPath[i],du=u-a,dv=v-b;
      const pad=Math.max(w,fullWidth)/2+32;
      return {u:a,v:b,z:h,w:w/2,du,dv,dz:z-h,dw:(fullWidth-w)/2,span:du*du+dv*dv,
        x0:Math.min(a,u)-pad,x1:Math.max(a,u)+pad,y0:Math.min(b,v)-pad,y1:Math.max(b,v)+pad};
    });
    const tidePools=[
      [104,426,-35,17,8,.23],[371,407,-38.5,19,9,-.29],
      [746,366,-35,16,8,.52],[956,375,-38.5,17,8,-.39],
    ];
    const tideHollows=tidePools.map(([u,v,z,a,b,angle])=>({u,v,z,a,b,sin:Math.sin(angle),cos:Math.cos(angle)}));

    function nearestChannel(u,v) {
      let nearest=null,best=Infinity;
      for(const r of channels) {
        if(u<r.x0||u>r.x1||v<r.y0||v>r.y1)continue;
        const x=u-r.u,y=v-r.v;
        const t=clamp((x*r.du+y*r.dv)/r.span,0,1);
        const d=(x-r.du*t)**2+(y-r.dv*t)**2;
        if(d>=best)continue;
        best=d;
        nearest={distance:Math.sqrt(d),width:r.w+t*r.dw,z:r.z+t*r.dz};
      }
      return nearest;
    }

    function sample(u,v,soilZ,soilMaterial,seaDistance) {
      // The downcut gorge starts uphill of the bridge; the stepped reaches are seaward of it.
      if(u>735&&u<1570&&v>-146&&v<470) {
        const hit=nearestChannel(u,v);
        if(hit&&hit.distance<hit.width+23) {
          const mark=3.2*Math.sin(u*.16+v*.13)+1.8*Math.sin(v*.25-u*.08);
          const shore=hit.distance-hit.width+mark;
          if(v>448&&shore>-(470-v)*.6)return null;
          if(shore<0) {
            const shallow=shore>-4.5-2.5*Math.sin(v*.19);
            return {z:hit.z,material:v>387?"mouthWater":shallow?"poolRim":
              shore<-hit.width*.42?"poolDeep":"poolGreen"};
          }
          const t=smooth(shore/19);
          return {z:mix(hit.z+1.5,soilZ,t),material:shore<5?"wetGorge":shore<13?"gorgeGravel":soilMaterial};
        }
      }
      if(v>=347&&v<=449) {
        for(const pool of tideHollows) {
          if(Math.abs(u-pool.u)>25||Math.abs(v-pool.v)>17)continue;
          const du=u-pool.u,dv=v-pool.v;
          const angle=2.2*Math.sin(u*.35-v*.21);
          const a=(du*pool.cos+dv*pool.sin)/pool.a, b=(-du*pool.sin+dv*pool.cos+angle)/pool.b;
          const radius=a*a+b*b;
          if(radius>=1.40)continue;
          if(radius<.90)return {z:pool.z,material:radius>.53?"tideRim":"tidePool"};
          return {z:mix(pool.z+3.5,Math.max(soilZ,pool.z+3.5),smooth((radius-.90)*2)),material:"wetGorge"};
        }
      }
      if(soilMaterial==="oceanShallows"&&seaDistance>1.2&&seaDistance<25) {
        const crest=seaDistance-3.2*Math.sin(u/29)-2.0*Math.sin(u/8.1);
        const gaps=.8*Math.sin(u/11)+Math.sin(u/36);
        if(crest>2.8&&crest<6.5&&gaps>-.54)return {z:seaLevel,material:"shoreBubbles"};
        if((crest>1.5&&crest<11&&gaps>-.84)||(crest>14&&crest<19&&gaps>.21))return {z:seaLevel,material:"shoreWash"};
      }
      return null;
    }

    const bridge={ends:[[1118.5,74.7,17.5],[1130.5,150.3,17.5]],center:[1124.5,112.5],deckZ:17.5,width:22};
    const bridgeLabel="1916年のオヘオ橋・一径間のコンクリートアーチ";
    const bridgeColors={tan:["#726957","#8d826c","#a59b82"],ash:["#91866f","#b6aa90","#cac0a9"],
      deep:["#554d42","#6e644f","#817560"],slate:["#565850","#68685f","#7c7b70"],
      iv:["#9f9684","#bfb39b","#d4cab0"]};
    const angleFor=(du,dv)=>309+Math.atan2(dv,du)*180/Math.PI;
    function modelRecipe(size,base=0) {
      const parts=[];
      const add=(kind,values,material)=>parts.push(`${kind} ${values.map(n=>Number((n/size).toFixed(3))).join(" ")} ${material}`);
      return {parts,
        box:(x,y,z,a,b,h,material,round=.05)=>add("b",[x,y,z-base,a,b,h,round],material),
        rod:(a,b,r,material)=>add("l",[a[0],a[1],a[2]-base,b[0],b[1],b[2]-base,r],material),
        oval:(x,y,z,a,b,h,material)=>add("e",[x,y,z-base,a,b,h],material),
      };
    }

    function bridgeModel() {
      const scale=1.58, base=-13.5;
      const {parts,box,rod}=modelRecipe(scale,base);
      const arch=(y)=>-9+19.7*Math.sqrt(Math.max(0,1-(y/28.8)**2));
      const top=bridge.deckZ;
      box(0,0,top-.93,11.25,38.5,1.08,"slate");
      for(let y=-37.7;y<=38.2;y+=1.85) {
        const bearing=Math.abs(y)>28.8;
        const low=bearing?-12.5:arch(y), high=top-1.35;
        box(0,y,(low+high)/2,10.2,1.08,(high-low)/2,bearing?"tan":"deep");
        for(const side of [-1,1]) {
          const x=side*10.2;
          box(x,y,(low+high)/2,1.28,1.08,(high-low)/2,"tan");
          if(!bearing)box(x+side*.82,y,low+1.05,.65,1.02,1.08,"ash");
        }
      }
      for(const side of [-1,1]) {
        const x=side*11.32;
        box(x,0,top-.55,.83,38.55,.53,"ash");
        box(x,0,top+.66,.76,37.45,.76,"tan");
        box(x,0,top+5.35,.84,37.45,.62,"iv");
        for(let y=-29;y<=24;y+=5.3) {
          rod([x,y,top+1.3],[x,y+5.3,top+5.1],.58,"ash");
          rod([x,y,top+5.1],[x,y+5.3,top+1.3],.58,"ash");
        }
        for(const direction of [-1,1]) {
          box(x,direction*33.7,top+2.75,1.01,4.65,2.8,"ash");
          box(x+side*.82,direction*33.9,top+3.12,.29,2.05,.75,"tan");
          rod([x,direction*35.5,top+4.5],[side*16.7,direction*43.1,top+2.6],.95,"ash");
          rod([x,direction*35.7,top+2.65],[side*16.7,direction*43.1,top+.98],1.18,"tan");
        }
      }
      const [[u0,v0],[u1,v1]]=bridge.ends;
      return {asset:{label:bridgeLabel,parts,colors:bridgeColors,surface:true,bounds:{radius:36,height:27}},
        prop:{label:bridgeLabel,at:[[...bridge.center,scale,angleFor(u1-u0,v1-v0),undefined,1,base]]}};
    }

    function fallModel(site) {
      const scale=1.46, base=site.bottom-1.5;
      const {parts,box,oval}=modelRecipe(scale);
      const height=site.top-site.bottom, layers=Math.ceil(height/1.72);
      for(const [i,[x,width]] of site.jets.entries()) {
        for(let j=0;j<=layers;j++) {
          const t=j/layers, z=mix(site.top,site.bottom,t)-base;
          const y=mix(-.9,5.5,t*t), sway=Math.sin(i*4+t*7)*.46;
          const rise=height/layers*.62;
          box(x+sway,y-1.32,z,width*.54,1.65,rise,"sea");
          box(x+sway,y,z,width*(.45+.05*t),1.09,rise,"steel");
          box(x+sway+.27*width,y+.63,z,width*.22,.58,rise,"ice");
          box(x+sway-.17*width,y+.7,z,width*.088,.70,rise,"foam");
        }
        oval(x,6.25,site.bottom-base+.26,width*.53,3.75,1.20,"steel");
        oval(x-width*.11,7.1,site.bottom-base+.75,width*.34,2.8,.7,"ice");
        oval(x+width*.14,8.6,site.bottom-base+.73,width*.22,1.64,.6,"foam");
      }
      const label=`ʻOheʻo・${site.name}`;
      return {asset:{label,parts,colors:fallColors,surface:true,bounds:{radius:25,height:13}},
        prop:{label,at:[[...site.lip,scale,angleFor(...site.to),undefined,1,base]]}};
    }
    const models=[bridgeModel(),...fallSites.map(fallModel)];

    function rgba(color) {
      const rgb=typeof color==="string"?Number.parseInt(color.slice(1),16):color;
      return (0xff000000|(rgb&255)<<16|rgb&0xff00|rgb>>>16)>>>0;
    }
    const fallbackShore=(u)=>{
      const shore=hawaiiLayout.shore;
      let i=1;
      while(i<shore.length-1&&u>shore[i][0])i++;
      const [a,v]=shore[i-1], [b,w]=shore[i];
      return mix(v,w,clamp((u-a)/(b-a),0,1))+28+4*Math.sin(u/58);
    };

    function createMotion(ground,camera) {
      const waves=new Set((ground.waveColors??[]).map(rgba));
      const falls=new Set(Object.values(fallColors).flat().map(rgba));
      const edge=ground.coastAt??fallbackShore;
      const masks=new WeakMap(), yaw=camera.heading*Math.PI/180;
      const sin=Math.sin(yaw),cos=Math.cos(yaw),pitch=camera.pitch;
      return (ctx,scene,seconds)=>{
        if(seconds==null)return;
        const {width,height,scale,middle}=scene;
        let mask=masks.get(scene);
        if(!mask) {
          const pixels=new Uint32Array(ctx.getImageData(0,0,width,height).data.buffer);
          mask=Uint8Array.from(pixels,color=>waves.has(color)?1:falls.has(color)?2:0);
          masks.set(scene,mask);
        }
        let last=-1;
        function mark(u,v,z,material) {
          const x=Math.round(width/2+(-(u-500)*sin-v*cos)*scale);
          const y=Math.round(middle+(((u-500)*cos-v*sin)*pitch-z)*scale);
          const index=y*width+x;
          if(x>=0&&x<width&&y>=0&&y<height&&index!==last&&mask[index]===material) {
            ctx.fillRect(x,y,1,1);
            last=index;
          }
        }
        ctx.save();
        for(let line=0;line<3;line++)for(let k=0;k<25;k++) {
          const start=-390+k*73+12*Math.sin(k*19+line*9);
          const length=30+30*(.5+.5*Math.sin(k*14+line*7));
          const phase=(seconds*.22+line*.333+k*.012)%1;
          const offshore=16+(1-phase)*107;
          const strength=(.31+.47*phase)*Math.sin(Math.PI*phase)**.65;
          ctx.globalAlpha=strength;
          ctx.fillStyle=line%2===0?"#c1e5da":"#a6d4d5";
          last=-1;
          for(let step=0;step<length;step+=1.48) {
            if(step>length*.51&&step<length*.62&&k%3===0)continue;
            const u=start+step, bend=4.2*Math.sin(u/57+line)+2.0*Math.sin(u/19+line*2);
            ctx.globalAlpha=strength;
            const crest=edge(u)+offshore+bend;
            mark(u,crest,seaLevel,1);
            if(phase>.48&&step>length*.24&&step<length*.88) {
              ctx.globalAlpha=strength*.43;
              mark(u,crest+3.2,seaLevel,1);
            }
          }
        }
        for(const [i,site] of fallSites.entries()) {
          const [du,dv]=site.to;
          for(const [j,[x,span]] of site.jets.entries())for(let n=0;n<4;n++) {
            const advance=(seconds*(.96+(j%2)*.24)+j*.187+n*.263+i*.14)%1;
            const spread=x+(n-1.5)*span*.16;
            ctx.globalAlpha=.60;
            ctx.fillStyle=n%2===0?"#f2f5e7":"#d6eee1";
            last=-1;
            for(let sub=0;sub<5;sub++) {
              const t=advance-sub*.048;
              if(t<0)continue;
              const forward=mix(-.3,6.5,t*t);
              mark(site.lip[0]+du*forward+dv*spread,site.lip[1]+dv*forward-du*spread,
                mix(site.top,site.bottom,t),2);
            }
            ctx.globalAlpha=.55*(1-advance);
            last=-1;
            mark(site.lip[0]+du*(6.5+advance*6)+dv*spread,site.lip[1]+dv*(6.5+advance*6)-du*spread,
              site.bottom+.8,2);
          }
        }
        ctx.restore();
      };
    }

    return {sample,colors,waterMaterials,waveMaterials,fallsPath,fallSites,tidePools,bridge,bridgeLabel,fallColors,createMotion,
      assets:models.map(model=>model.asset),props:models.map(model=>model.prop)};
  })();

  const hawaiiTerrain=(()=>{
    const layout=hawaiiLayout;
    const hydrology=typeof hawaiiWater==="undefined"?null:hawaiiWater;
    const cell=3.5, heading=309*Math.PI/180, sin=Math.sin(heading), cos=Math.cos(heading);
    const seaLevel=layout.seaLevel;
    const clamp=(x,lo=0,hi=1)=>Math.min(hi,Math.max(lo,x));
    const mix=(a,b,t)=>a+(b-a)*t;
    const mod=(a,b)=>((a%b)+b)%b;
    const ease=x=>{const t=clamp(x);return t*t*(3-2*t);};
    function hash(u,v) {
      let n=Math.imul(u,374761393)+Math.imul(v,668265263);
      n=Math.imul(n^n>>>13,1274126177);
      return ((n^n>>>16)>>>0)/4294967296;
    }
    function noise(u,v) {
      const a=Math.floor(u),b=Math.floor(v),s=ease(u-a),t=ease(v-b);
      return mix(mix(hash(a,b),hash(a+1,b),s),mix(hash(a,b+1),hash(a+1,b+1),s),t);
    }

    const colors={
      lawn:"#8fa462",lawnLight:"#9bab6b",lawnShade:"#859a5d",verge:"#788d53",mauiGrass:"#789252",
      fernSoil:"#637445",forestFloor:"#576b4d",mossBasalt:"#667755",upperBasalt:"#60584c",cliffBasalt:"#494842",
      rockShelf:"#4e4e45",wetLedge:"#373e39",lavaRubble:"#5b5950",basaltSeam:"#76705f",
      tarmac:"#6d6b63",roadShade:"#69695e",roadEdge:"#8b8875",parkPaving:"#79766b",parkingLine:"#c6bdab",
      driveIsland:"#84955d",curb:"#a39d86",walkway:"#aaa38c",trailDirt:"#a19b7e",trailEdge:"#8e896a",
      rampConcrete:"#b9b19b",deckTimber:"#947a5e",deckSeam:"#866d53",flatApron:"#9a937e",
      oceanDeep:"#2b586f",oceanBlue:"#2b7287",oceanShallows:"#46979b", tidePool:"#4e8c83", creekWater:"#4e8379",
      ...hydrology?.colors,
    };
    const waveNames=new Set(["oceanDeep","oceanBlue",...(hydrology?.waveMaterials??[])]);
    const waterMaterials=[...new Set(["oceanDeep","oceanBlue","oceanShallows","tidePool","creekWater",...(hydrology?.waterMaterials??[])])];
    const wet=new Set(waterMaterials);
    const basalt=new Set(["mossBasalt","upperBasalt","cliffBasalt","rockShelf","wetLedge","lavaRubble","basaltSeam","wetGorge","gorgeGravel"]);
    const walkableMaterials=["ground","lawn","lawnLight","lawnShade","verge","mauiGrass","tarmac","roadShade","roadEdge",
      "parkPaving","parkingLine","driveIsland","curb","walkway","trailDirt","trailEdge","rampConcrete","deckTimber","deckSeam","flatApron"];
    const walkable=new Set(walkableMaterials);

    const dock=[[-122,-86],[83,-86],[94,-73],[96,77],[-123,81]];
    const front=[[89,-49],[103,-47],[113,-27],[110,22],[101,47],[89,47]];
    const restroom=[[-5,-255],[76,-255],[76,-204],[-5,-204]];
    const upperStalls=[[118,-349],[312,-349],[335,-339],[327,-306],[118,-306]];
    const lowerStalls=[[151,-263],[310,-266],[326,-257],[315,-232],[151,-230]];
    const upperIsland=[[105,-291],[156,-303],[232,-303],[286,-298],[316,-286],[275,-283],[211,-287],[156,-284],[115,-285]];
    const lowerIsland=[[133,-277],[184,-281],[234,-278],[280,-275],[306,-269],[265,-265],[217,-262],[179,-266],[139,-269]];
    const nearWoods=[[-743,-306],[-370,-268],[-61,-378],[120,-431],[355,-435],[500,-409],
      [658,-380],[825,-323],[1012,-271],[1160,-199],[1500,-96],[1790,-42]];
    const [bridgeA,bridgeB]=hydrology?.bridge?.ends??[[1106,79,17.5],[1143,146,17.5]];
    const highway=[...layout.road.slice(0,11),bridgeA,bridgeB,...layout.road.slice(13)];
    const approach=[[134,-393,8.75],[117,-354,7],[70,-315,5.25],[78,-287,3.5],[98,-263,1.75]];
    const poolShelves=[[104,426,17,8,-35],[371,407,19,9,-38.5],[746,366,16,8,-35],[956,375,17,8,-38.5]];
    const northWalk=[...layout.walk_north.slice(0,13),[820,264,-10.5],[832,260,-12.5],...layout.walk_north.slice(14,16),
      [925,210,-10.5],[949,199,-7],[959,183,-3.5],[972,162,0],[985,146,0]];

    function curve(points,step=14) {
      const result=[points[0]];
      for(let i=0;i<points.length-1;i++) {
        const [a,b,c,d]=[points[Math.max(0,i-1)],points[i],points[i+1],points[Math.min(i+2,points.length-1)]];
        const count=Math.ceil(Math.hypot(c[0]-b[0],c[1]-b[1])/step);
        for(let j=1;j<=count;j++) {
          const t=j/count;
          const smooth=k=>b[k]+.5*t*(c[k]-a[k]+t*(2*a[k]-5*b[k]+4*c[k]-d[k]+t*(-a[k]+3*b[k]-3*c[k]+d[k])));
          result.push([smooth(0),smooth(1),mix(b[2],c[2],t),mix(b[3]??0,c[3]??0,t)]);
        }
      }
      return result;
    }
    function along(points,u) {
      let i=1;
      while(i<points.length-1&&u>points[i][0])i++;
      const a=points[i-1],b=points[i], t=clamp((u-a[0])/(b[0]-a[0]));
      return [mix(a[1],b[1],t),mix(a[2]??0,b[2]??0,t)];
    }
    function outline(points,edge=5) {
      const u0=Math.min(...points.map(p=>p[0])),u1=Math.max(...points.map(p=>p[0]));
      const v0=Math.min(...points.map(p=>p[1])),v1=Math.max(...points.map(p=>p[1]));
      const sides=points.map(([u,v],i)=>{
        const [a,b]=points[(i+1)%points.length],dx=a-u,dy=b-v;
        return {u,v,b,dx,dy,span:dx*dx+dy*dy};
      });
      return (u,v)=>{
        if(u<=u0||u>=u1||v<=v0||v>=v1)return 0;
        let inside=false, distance=edge*edge;
        for(const p of sides) {
          if((p.v>v)!==(p.b>v)&&u<p.u+(v-p.v)*p.dx/p.dy)inside=!inside;
          const a=u-p.u,b=v-p.v,t=clamp((a*p.dx+b*p.dy)/p.span);
          distance=Math.min(distance,(a-p.dx*t)**2+(b-p.dy*t)**2);
        }
        return inside?ease(Math.sqrt(distance)/edge):0;
      };
    }
    function nearPath(points,range) {
      const tile=88,cells=new Map();
      for(let i=1;i<points.length;i++) {
        const [u,v,z,w=0]=points[i-1], [a,b,t,h=0]=points[i],dx=a-u,dy=b-v,len=Math.hypot(dx,dy);
        const seg={u,v,z,w,dx,dy,len,dz:t-z,dw:h-w};
        for(let r=Math.floor((Math.min(a,u)-range)/tile);r<=Math.floor((Math.max(a,u)+range)/tile);r++) {
          for(let c=Math.floor((Math.min(b,v)-range)/tile);c<=Math.floor((Math.max(b,v)+range)/tile);c++) {
            const key=r*128+c;
            if(!cells.has(key))cells.set(key,[]);
            cells.get(key).push(seg);
          }
        }
      }
      return (u,v)=>{
        const lines=cells.get(Math.floor(u/tile)*128+Math.floor(v/tile));
        if(!lines)return null;
        let best=range*range,result=null;
        for(const p of lines) {
          const a=u-p.u,b=v-p.v,t=clamp((a*p.dx+b*p.dy)/(p.len*p.len));
          const d=(a-p.dx*t)**2+(b-p.dy*t)**2;
          if(d>=best)continue;
          best=d;
          result={d:Math.sqrt(d),z:p.z+t*p.dz,w:p.w+t*p.dw};
        }
        return result;
      };
    }

    // Different flows run out into points with recesses between them. They share the live shore outline from the survey.
    function coastAt(u) {
      const [base,lip]=along(layout.shore,u);
      const ripple=6*Math.sin(u/37)+5.4*Math.sin(u/15.6)+13*(noise(u/44,29)-.5);
      const point=18*Math.exp(-(((u-747)/32)**2));
      const shelfWidth=40+12*Math.sin(u/44)+15*(noise(u/39,7)-.43)+6*Math.sin(u/18)+point;
      const throat=37*Math.exp(-(((u-816)/40)**2));
      return {shore:base+ripple,lip,outer:base+ripple+Math.max(8,shelfWidth-throat)};
    }
    const creek=nearPath(hydrology?.fallsPath??layout.water,125);
    const features=[], zones=[], trails=[];
    function patch(material,points,level,edge) {
      zones.push({material,level,weight:outline(points,edge)});
      features.push({shape:"area",material,points,edge,level});
    }
    function route(material,points,halfWidth,blend,edgeMaterial) {
      const knots=curve(points);
      features.push({shape:"line",material,points:knots,width:halfWidth,edge:blend});
      return {material,halfWidth,blend,edgeMaterial,near:nearPath(knots,halfWidth+blend+2)};
    }
    patch("lawn",layout.safe,0,11);
    patch("deckTimber",dock,0,8);
    patch("rampConcrete",front,0,5);
    patch("flatApron",restroom,0,7);
    const parking=route("parkPaving",layout.park,24,12,"curb");
    const spur=route("parkPaving",approach,15,11,"roadEdge");
    const parkA=outline(upperStalls,7),parkB=outline(lowerStalls,7);
    const medianA=outline(upperIsland,6),medianB=outline(lowerIsland,5);
    features.push({shape:"area",material:"parkPaving",points:upperStalls,edge:7,level:3.5},
      {shape:"area",material:"parkPaving",points:lowerStalls,edge:7,level:0});
    trails.push(route("walkway",northWalk,7.6,9,"trailEdge"),route("rampConcrete",layout.walk_park,8.5,6,"curb"),
      route("trailDirt",layout.kuloa,5.6,8,"trailEdge"),route("trailDirt",layout.kahakai,5.6,8,"trailEdge"));
    const road=route("tarmac",highway,10,13,"roadEdge");
    const bridgeLen=Math.hypot(bridgeB[0]-bridgeA[0],bridgeB[1]-bridgeA[1]);
    const bridgeDir=[(bridgeB[0]-bridgeA[0])/bridgeLen,(bridgeB[1]-bridgeA[1])/bridgeLen];

    function sample(u,v) {
      const broad=noise(u/123+8,v/103-5), medium=noise(u/38-9,v/39+19), grain=noise(u/13+83,v/16);
      const {shore,lip,outer}=coastAt(u), d=v-shore, seaDistance=v-outer;
      let z=0,material="lawn";
      if(seaDistance>0) {
        z=seaLevel;
        const s=seaDistance+(medium-.44)*20;
        material=s>135?"oceanDeep":s>31?"oceanBlue":"oceanShallows";
      } else if(d> -23) {
        const mid=Math.min(-27,lip-7)+(medium-.5)*2.9;
        const bottom=-36.8+(medium-.55)*5.7+(grain-.45)*2.25;
        const seam=6*Math.sin(u/41)+8*(broad-.5);
        const upperWeight=ease((d+2+seam)/13), lowWeight=ease((d-17+seam*.71)/17);
        z=mix(mix(lip-5.8*ease((d+23)/25)+(grain-.5)*5,mid,upperWeight),bottom,lowWeight);
        if(lowWeight>.75)material=z< -37.1||d>outer-shore-8?"wetLedge":medium>.56?"lavaRubble":"rockShelf";
        else if(d>-4)material=grain>.69&&medium>.40?"basaltSeam":"cliffBasalt";
        else material=medium>.60?"mossBasalt":"upperBasalt";
      } else {
        const verge=Math.min(245+13*(broad-.5)+9*Math.sin((u+51)/163),shore-80);
        const fall=lip*ease((v-verge)/(shore-verge+3));
        const bank=along(nearWoods,u)[0]-v;
        const rise=17*ease((bank+26)/91)+32*ease((bank-42)/311)+21*ease((bank-277)/564);
        z=fall+rise+(broad-.53)*7*ease((Math.abs(v)-168)/133)+(grain-.5)*3*ease((Math.abs(v)-209)/140);
        if(bank> -27)material=broad+medium*.25>.67?"forestFloor":grain>.55?"fernSoil":"verge";
        else if(v>verge+13)material=v>shore-46&&medium>.45?"mossBasalt":broad>.5?"mauiGrass":"verge";
        else material=broad>.58?"lawnLight":broad<.38||medium<.2?"lawnShade":"lawn";
      }

      // The water module defines the pool surfaces. This cut makes the basalt floor and both ravine walls.
      const gorge=creek(u,v);
      if(gorge&&u>785&&v<487&&seaDistance<=0) {
        const width=gorge.w*.5, distance=gorge.d-width;
        if(distance<38) {
          const toe=4.5*Math.sin(u/18+v*.047)+7.5*(medium-.5);
          const basaltHeight=gorge.z+mix(1.8,15.5+medium*10,ease((distance+6+toe)/31));
          z=mix(z,basaltHeight,1-ease((distance-13)/25));
          if(distance<23)material=distance<5?"wetLedge":distance>15&&medium>.61?"mossBasalt":grain>.65?"upperBasalt":"cliffBasalt";
          if(!hydrology&&distance<0) {material="creekWater";z=gorge.z;}
        }
      }
      for(const [x,y,wide,deep,pool] of poolShelves) {
        const a=(u-x)/(wide+14),b=(v-y)/(deep+13),r=a*a+b*b;
        if(r>=1)continue;
        const t=1-ease((r-.42)/.58);
        z=mix(z,pool+3.5+(medium-.46)*1.4,t);
        if(t>.37)material=medium>.58?"wetLedge":"rockShelf";
      }
      const water=hydrology?.sample(u,v,z,material,seaDistance);
      if(water)({z,material}=water);

      for(const surface of [parking,spur]) {
        const point=surface.near(u,v);
        if(!point||wet.has(material))continue;
        z=mix(z,point.z,1-ease((point.d-surface.halfWidth)/surface.blend));
        if(point.d<surface.halfWidth)material=surface.material;
        if(point.d>=surface.halfWidth&&point.d<surface.halfWidth+2.9)material=surface.edgeMaterial;
      }
      for(const [pad,level,start,pitch,v0,v1] of [[parkA,3.5,137,18,-340,-312],[parkB,0,169.5,17,-261,-232]]) {
        const t=pad(u,v);
        if(t<=0)continue;
        z=mix(z,level,t);
        if(t>.30) {
          const stripe=mod(u-start+(v-(v0+v1)/2)*.09,pitch);
          material=v>v0&&v<v1&&(stripe<1.85||stripe>pitch-1.7)?"parkingLine":"parkPaving";
        }
      }
      for(const [island,level] of [[medianA,3.5],[medianB,0]]) {
        const t=island(u,v);
        if(t>0) {z=mix(z,level,t);if(t>.34)material="driveIsland";}
      }

      const highwayAt=road.near(u,v);
      if(highwayAt) {
        const a=u-bridgeA[0],b=v-bridgeA[1], length=a*bridgeDir[0]+b*bridgeDir[1];
        const cross=Math.abs(a*bridgeDir[1]-b*bridgeDir[0]);
        const span=length>2&&length<bridgeLen-2&&cross<26;
        const joint=Math.min(Math.abs(length),Math.abs(length-bridgeLen));
        if(!span||!gorge) {
          const level=joint<18&&cross<18?17.5:highwayAt.z;
          const supportWidth=joint<7?14.2:11;
          z=mix(z,level,1-ease((highwayAt.d-supportWidth)/13));
          if(highwayAt.d<10.5)material=highwayAt.d>8||broad>.58?"tarmac":"roadShade";
          else if(highwayAt.d<supportWidth+2.4)material="roadEdge";
          if(!span&&joint<15.5&&cross<13.8) {
            z=17.5;
            material=cross>10.5?"roadEdge":"tarmac";
          }
        }
      }
      for(const zone of zones) {
        let t=zone.weight(u,v);
        if(zone.material==="lawn"&&u>930&&gorge)t*=ease((gorge.d-gorge.w*.5-13)/30);
        if(t<=0||wet.has(material))continue;
        z=mix(z,zone.level,t);
        if(t>.42&&zone.material!=="lawn")material=zone.material;
      }
      for(const trail of trails) {
        const point=trail.near(u,v);
        if(!point||wet.has(material)||(material==="deckTimber"&&u<=88&&v>-58))continue;
        const t=1-ease((point.d-trail.halfWidth)/trail.blend);
        z=mix(z,point.z,t);
        if(point.d<trail.halfWidth)material=trail.material;
        else if(point.d<trail.halfWidth+2.0)material=trail.edgeMaterial;
      }
      if(u>=72&&u<=946&&Math.abs(v)<=188) {
        z=0;
        if(!walkable.has(material))material=broad>.57?"lawnLight":"lawn";
      }
      if(material==="deckTimber"&&mod(u-1.5,10.5)<2.1)material="deckSeam";
      return {height:z,z,material,color:colors[material]};
    }

    const centerU=u=>500+Math.round((u-500)/cell)*cell, centerV=v=>Math.round(v/cell)*cell;
    const level=z=>clamp(Math.round(z/cell),-28,41);
    const terrain={base:"land",color:colors.oceanDeep,colors,walkableMaterials,sample,
      features:features.map(f=>({...f,points:f.points.map(([u,v])=>[-(u-500)*sin-v*cos,(u-500)*cos-v*sin])})),
      elevation(u,v) {return level(sample(centerU(u),centerV(v)).z)*cell;},
      shoreAt(u) {return coastAt(u).shore;},
      coastAt,
      build(renderer,camera) {
        const court=29,half=384,width=2*half+1,area=width*width;
        const grid={...createFieldTerrainGrid(),half,width,area}, names=[], palette={}, waterColors=[], waveColors=[];
        for(const [material,hex] of Object.entries(colors)) {
          const n=Number.parseInt(hex.slice(1),16),rgb=[n>>>16,n>>8&255,n&255];
          const tones=[.68,.76,.85,.92,1,1.055,1.11].map(t=>rgb.reduce((v,c)=>(v<<8)|Math.min(255,Math.round(c*t)),0));
          const start=palette[material]=grid.ramp(...tones);
          for(let i=0;i<tones.length;i++)names[start+i]=material;
          if(wet.has(material))waterColors.push(...tones);
          if(waveNames.has(material))waveColors.push(...tones);
        }
        const heights=new Uint8Array(area), top=new Uint16Array(area), walls=new Uint16Array(area), rockFace=new Uint8Array(area);
        let highest=court;
        for(let r=0;r<width;r++)for(let c=0;c<width;c++) {
          const u=500+(r-half)*cell,v=(half-c)*cell,i=r*width+c;
          const {z,material}=sample(u,v),h=heights[i]=court+level(z),start=palette[material];
          const broad=noise(u/44+14,v/45-11), grit=hash(r,c);
          const tone=wet.has(material)?3.6+broad*.6:walkable.has(material)?3.25+broad*1.13+grit*.38:2.3+broad*1.8+grit*1.04;
          top[i]=start+clamp(Math.round(tone),1,6);
          walls[i]=start+(walkable.has(material)?2:1);
          const ravine=u>800&&u<1136&&v>123&&v<364&&z<8?creek(u,v):null;
          if(!wet.has(material)&&(z< -9&&basalt.has(material)||ravine&&ravine.d<ravine.w*.5+43))rockFace[i]=1;
          highest=Math.max(highest,h);
        }
        const surface={...renderer,drawStack(canvas,volume,angle,options) {
          return renderer.drawStack(canvas,volume,angle,{...options,surface:true});
        }};
        const ground=bakeFieldTerrain(surface,camera,grid,court,heights,top,highest,(r,c,i,h)=>{
          if(rockFace[i]) {
            const depth=heights[i]-h, streak=hash(Math.floor(r/7),Math.floor(c/8));
            const lip=1+Math.floor(streak*2);
            if(depth<=lip)return streak>.60?palette.mossBasalt+2:palette.upperBasalt+1;
            if(depth<6&&streak<.58&&mod(h+lip,4)===0)return palette.basaltSeam+1;
            if(h-court< -10)return palette.wetLedge+1;
            return palette.cliffBasalt+1;
          }
          return wet.has(names[top[i]])?palette.wetLedge:walls[i];
        });
        function materialAt(u,v) {
          const r=Math.round((u-500)/cell)+half,c=half-Math.round(v/cell);
          return r<0||r>=width||c<0||c>=width?null:names[top[r*width+c]];
        }
        return {...ground,materialAt,waterColors,waveColors,waterMaterials,seaLevel,
          coastAt:u=>coastAt(u).outer,shoreAt:terrain.shoreAt,
          fallsPath:hydrology?.fallsPath,seaMask:hydrology?.seaMask,
          isWater(u,v) {return wet.has(materialAt(u,v));},isWaveWater(u,v) {return waveNames.has(materialAt(u,v));}};
      },
    };
    return {terrain,sample,assets:[],props:[]};
  })();


  const hawaiiFort=(()=>{
    const unit=2.5;
    const pivot=[-17,-5];
    const bounds={radius:46,height:34};
    const sill=76;
    const colors={
      wood:["#674f3d","#8f7254","#b4956f"],
      tan:["#857362","#a78d72","#cdb395"],
      clay:["#715742","#916c4b","#b4875d"],
      tea:["#574638","#795e48","#9e7e57"],
      deep:["#433b33","#625144","#7f6550"],
      ash:["#6c665b","#979287","#b6ad96"],
      iv:["#96866f","#c1ae8e","#e2d0ad"],
      steel:["#39494a","#5f7773","#819a8a"],
      slate:["#263538","#3d5252","#688882"],
      ink:["#202320","#282f29","#414a3d"],
    };
    const parts=[];
    const scaleNumber=value=>Number((value/unit).toFixed(4));
    const local=([u,v,z])=>[scaleNumber(pivot[1]-v),scaleNumber(u-pivot[0]),scaleNumber(z)];
    function box(u0,u1,v0,v1,z0,z1,material) {
      const center=local([(u0+u1)/2,(v0+v1)/2,(z0+z1)/2]);
      const radii=[(v1-v0)/2,(u1-u0)/2,(z1-z0)/2].map(scaleNumber);
      parts.push(["b",...center,...radii,0,material].join(" "));
    }
    function rod(a,b,r,material) {
      parts.push(["l",...local(a),...local(b),scaleNumber(r),material].join(" "));
    }

    const wallBack=-93, wallFront=68, ridge=3, eave=41, rise=22, roofHalf=63;
    const roofHeight=v=>eave+rise*(1-Math.abs(v-ridge)/roofHalf);
    box(wallBack,wallFront,-51,55,0,36,"tan");
    box(wallBack-2,wallFront,-52.4,56.3,0,3.1,"deep");
    for(let v=-50;v<=55;v+=unit) {
      const upper=roofHeight(v)-3;
      box(wallBack,wallFront,v-1.26,v+1.25,35,upper,"tan");
      if((Math.round((v+50)/unit)%4)===2) box(65.4,68.5,v-1.21,v+1.23,3,upper,"wood");
      if((Math.round((v+50)/unit)%3)===1) box(-95,-91,v-1.22,v+1.22,3,upper,"wood");
    }
    for(let u=-92;u<=69;u+=unit) {
      const panel=Math.floor((u+92)/unit);
      if(panel%4===0) box(u-1.34,u+1.34,53.3,56.2,3,37,"wood");
      if(panel%3===1) box(u-1.32,u+1.32,-53.9,-50,3,37,"wood");
    }
    for(const edge of [-52,54]) {
      box(-95.7,-90,edge-2,edge+2,1,41,"iv");
      box(64.4,69,edge-2,edge+2,1,41,"iv");
      box(-96,68,edge-1.9,edge+1.9,35.1,38.3,"deep");
    }

    for(let v=-60;v<=66;v+=unit) {
      const z=roofHeight(v);
      const material=v<ridge ? "clay" : "tea";
      box(-108,84,v-1.4,v+1.42,z-4.5,z+.6,material);
      box(-109.5,-104.9,v-1.3,v+1.32,z-5.7,z-3.9,"deep");
      box(82,87,v-1.3,v+1.32,z-5.6,z-2.7,"wood");
      if(Math.floor((v+60)/unit)%5===0) box(-105.1,84.1,v-1.28,v+1.28,z-.9,z+.9,"tea");
    }
    rod([-108,ridge,63.3],[86,ridge,63.3],1.6,"tea");
    rod([-108,65,37.9],[85,65,37.9],2,"deep");
    rod([-108,-59,37.9],[85,-59,37.9],1.9,"wood");
    for(const u of [-72,-15,42]) {
      for(let v=-31;v<=-12;v+=unit) {
        const z=roofHeight(v);
        box(u-13,u+12,v-1.35,v+1.35,z+.46,z+2.9,"ash");
        if(v>-29 && v<-13) box(u-10,u+9,v-1.28,v+1.28,z+2.05,z+4.0,"slate");
      }
      rod([u-12,-27,roofHeight(-27)+3],[u+10,-27,roofHeight(-27)+3],1.15,"iv");
    }

    // 海側の軒下に縦枠付きの窓が並ぶ。
    for(const [a,b] of [[-79,-47],[-26,8],[26,60]]) {
      box(a,b,54.1,58.2,12.5,33.4,"iv");
      box(a+2.2,b-2.6,56.1,58.9,15.0,30.9,"steel");
      box(a+4.7,b-5,57.7,59.2,25.5,29.4,"slate");
      box((a+b)/2-1.3,(a+b)/2+1.3,57.2,60,14.9,31.2,"ash");
      box(a-1,b+1,56.1,61.5,11.6,13.8,"wood");
    }
    // 駐車場側の案内窓には、腰壁と左右の開き板が付く。
    box(-35,12,-57,-50.5,15,34.2,"ink");
    box(-39,16,-61,-51,13.5,16.8,"wood");
    box(-48,-35,-59,-52,16,35.2,"iv");
    box(12,25,-59,-52,16,35.2,"iv");
    box(-81,-54,-57,-50.4,15,33,"steel");
    box(34,67,-57,-50.4,15,33,"steel");

    // 北妻の開いた戸と見込み。進軍の起点は木の敷居のすぐ外に置く。
    box(53,73,-22.5,22.8,0,37.2,"void");
    box(61.5,65.4,-22.4,22.8,3.8,37.1,"ink");
    box(57.8,63,-20.9,21.8,0,2.9,"deep");
    box(65.4,69.1,-27,-21.4,2,37.7,"iv");
    box(65.4,69.1,22.2,27.9,2,37.7,"iv");
    box(65.7,69.3,-27,27.8,35.8,41,"iv");
    box(63.6,68.2,-21,21.3,0,1.85,"iv");
    for(let z=3.5;z<31;z+=unit) {
      const rail=z<7 || z>27;
      rod([62,21.1,z],[64.2,13,z],1.45,rail?"iv":"steel");
    }
    box(62.6,68.4,-45,-32,12.5,31.5,"iv");
    box(66.2,69,-42,-34.5,15,29,"steel");
    box(66,69.1,33,48.3,12.5,31.5,"iv");
    box(66.3,69.2,35.5,45.5,15,29,"steel");

    // 板張りのラナイは側面に手すりを置き、北の通路が開く。
    box(-110,69,-77,73,0,1.8,"wood");
    for(let u=-107;u<70;u+=6.25)
      box(u-1.03,u+1.33,-76.1,72.8,0,1.98,"tan");
    box(-111,67,70.7,74.5,0,2.1,"deep");
    box(-111,67,-79,-75.3,0,2.1,"deep");
    for(const v of [-76,72.5]) {
      for(const u of [-106,-74,-41,-6,29,59])
        box(u-1.85,u+1.85,v-1.88,v+1.91,0,15.9,"wood");
      box(-108,63,v-2.36,v+2.39,12.9,15.4,"clay");
      for(const z of [5,8.4,10.9])
        box(-107,58,v-1.05,v+1.42,z-1,z+1,"ash");
    }
    for(let u=64;u<=78.6;u+=unit) {
      const h=44-(u-64)*.16;
      box(u-1.3,u+1.4,-56,55,h-2.6,h,"deep");
    }
    box(76.3,81.3,-56,55,39.6,42.1,"wood");
    for(const v of [-47,49])
      box(62.3,67.2,v-2.25,v+2.35,0,40,"wood");
    box(64,68,-58,-27,0,1.65,"tan");
    box(64,68,27,58,0,1.65,"tan");
    box(64.6,74,-20.4,21.1,0,1.8,"void");

    function stamp(renderer,camera,palette) {
      const angle=camera.heading*Math.PI/180;
      const u=pivot[0]-sill, v=pivot[1];
      const dx=-u*Math.sin(angle)-v*Math.cos(angle);
      const dy=(u*Math.cos(angle)-v*Math.sin(angle))*camera.pitch;
      const shell=renderer.sculpt(parts.join(";"),1,1,bounds);
      const canvas=document.createElement("canvas");
      renderer.drawStack(canvas,{...shell,pixelColors:palette(renderer,colors)},camera.heading);
      return (ctx,x,y,scale)=>{
        const dot=unit*scale;
        ctx.drawImage(canvas,Math.round(x+dx*scale-shell.frameHalf*dot),Math.round(y+dy*scale-shell.floor*dot),
          Math.round(canvas.width*dot),Math.round(canvas.height*dot));
      };
    }

    return {parts,unit,stamp};
  })();

  const hawaiiEntry=(()=>{
    const restroom={label:"キーパフル案内所の便所棟",parts:["b 0 0 6 12 23 6 0 tan","b 0 0 1 13 24 1 0 ash",
      "b -12 -9 5 1 4 5 0 tea","b -12 9 5 1 4 5 0 tea","b -13.3 0 10 1 23 1 0 wood"],
      colors:{tan:["#766955","#a48d74","#c5af92"],ash:["#6b6459","#90887a","#b0a48d"],
        wood:["#795b53","#99746e","#b3897a"],tea:["#514840","#685c52","#8a7966"]}};
    for(let x=-14;x<=14;x++) {
      const z=17.6-Math.abs(x)*.41;
      restroom.parts.push(["b",x,0,z,.56,26,1.41,0,"wood"].join(" "));
    }
    const orientation={label:"キーパフル案内所前の地図板",parts:["b -8 0 10 1.5 1.2 10 0 wood","b 8 0 10 1.5 1.2 10 0 wood",
      "b 0 0 13 7.5 1.25 5.8 0 iv","b 0 1.2 13.8 6.2 1 4.3 0 moss",
      "b -2 2.1 12.2 4.5 .5 1.1 0 slate","l -5 2.2 13 -1 2.2 16 .8 iv","b 5.6 2.15 10.5 1.05 .75 1.2 0 tan"],
      colors:{wood:["#66503d","#8d704f","#aa8c69"],iv:["#938873","#b5ad91","#d7cdb2"],
        moss:["#526953","#72852d","#90a86c"],slate:["#33505a","#526b75","#709191"],tan:["#8f7f6b","#b9a47e","#d5be91"]}};
    return {assets:[restroom,orientation],props:[{label:restroom.label,at:[[38,-226,1.16]]},
      {label:orientation.label,at:[[34,-106,1.04,309]]}]};
  })();

  const hawaiiFlora = (() => {
    const tau = Math.PI * 2;
    const yaw = 309 * Math.PI / 180;
    const cos = Math.cos(yaw), sin = Math.sin(yaw), pitch = .44;
    const q = value => Number(value.toFixed(3));
    const ell = (p, radius, color) => `e ${[...p,...radius].map(q).join(" ")} ${color}`;
    const rod = (a, b, radius, color) => `l ${[...a,...b,radius].map(q).join(" ")} ${color}`;
    const mix = (a,b,t) => a+(b-a)*t;
    const point = (x,y,z,angle,r) => [x+Math.cos(angle)*r,y+Math.sin(angle)*r,z];
    const hash = (x,y) => ((Math.imul(x+5,374761393)^Math.imul(y+17,668265263))>>>0)/4294967296;

    const pigments = {
      deep:["#4d493a","#605747","#796c54"], wood:["#5c4b35","#876e4d","#a38b62"],
      tea:["#80643b","#a3824e","#ba9c67"], tan:["#6c6a3f","#939455","#b8b86d"],
      ink:["#223e31","#355439","#436741"], moss:["#365640","#507345","#658652"],
      lime:["#527340","#6c9051","#92ad62"], sea:["#354f43","#597765","#7d9782"],
      steel:["#4d695a","#6c8b76","#9db69a"], foam:["#9ea794","#c6cfb1","#e4e6cd"],
      lil:["#68768d","#8c99b5","#c0c9d5"], ice:["#7291aa","#a4bacb","#c5d5d9"],
      clay:["#816141","#ad834c","#cda563"],
    };

    // Hala crowns carry long curved blades above a free-standing cage of prop roots.
    function hala(variant) {
      const parts=[], roots=[];
      const forks=[
        [[-4.5,2.4,32],[4,-4,26],[8.3,4.9,24]],
        [[1.9,4.7,27],[-7.8,1.1,22],[5,-5.2,22]],
        [[4.8,1.3,20],[-4.8,-3.3,18],[9,5,16]],
      ][variant];
      const knee=[1.4,1,11.8];
      parts.push(rod([-.7,0,1.2],knee,2.3,"deep"));
      parts.push(rod(knee,[1.7,1.5,20.3],1.83,"wood"));
      forks.forEach((tip,index)=>{
        const branch=[mix(1.7,tip[0],.43),mix(1.5,tip[1],.38),mix(15.8,tip[2],.56)];
        parts.push(rod([1.7,1.5,15.8-index*1.35],branch,1.78-index*.28,"deep"));
        parts.push(rod(branch,tip,1.15,"wood"));
        parts.push(ell([tip[0],tip[1],tip[2]-1],[2.75,2.45,2.9],"ink"));
        for(let j=0;j<(index===0?12:8);j++) {
          const a=j*2.399963+index*.40+variant*.9;
          const [x,y,z]=tip;
          const long=7.8+hash(j+4,index+variant*7)*8.1+(index===0?2.3:0);
          const bend=1+hash(index+4,j+variant)*2.3;
          const rise=1.4+hash(j,variant+28)*6.05;
          const color=j%4===0?"ink":j%3===0?"lime":"moss";
          const points=[tip,point(x+1,y,z+rise,a,long*.36),point(x+1.6,y,z+rise*.59,a,long*.71),
            point(x+2.5,y,z-bend,a,long)];
          parts.push(rod(points[0],points[1],1.02,color),rod(points[1],points[2],.84,color),
            rod(points[2],points[3],.56,j%3===1?"tan":color));
          if(j%4===1) parts.push(rod([points[1][0],points[1][1],points[1][2]+.66],
            [points[2][0],points[2][1],points[2][2]+.55],.43,"tan"));
        }
        if(index===1 && variant!==2) {
          parts.push(rod(tip,[tip[0]+2.1,tip[1]-.8,tip[2]-4.6],.54,"tea"));
          parts.push(ell([tip[0]+2.1,tip[1]-.8,tip[2]-5.65],[1.85,1.76,2.25],"clay"));
        }
      });
      for(let i=0;i<7;i++) {
        const a=i*tau/7+variant*.61;
        const feet=point(0,0,-.1,a,6.2+hash(i,38+variant)*2.85);
        const elbow=point(.3,.2,5.0+hash(i,12)*2.2,a,3.8+hash(i,9)*1.7);
        const root=[1.3,1.1,11.5+hash(i,67)*4.6];
        parts.push(rod(root,elbow,1.02,i%3?"wood":"tea"),rod(elbow,feet,.83,i%3?"wood":"tea"));
        roots.push(feet);
      }
      return {parts,roots};
    }

    function naupaka(variant) {
      const parts=[rod([0,0,0],[.5,0,5],1.17,"deep")];
      for(let i=0;i<13;i++) {
        const a=i*2.399963+variant*.64;
        const r=4.3+7.2*hash(i,2+variant), z=3+hash(i,17+variant)*6.3;
        const cluster=point(0,0,z,a,r), stem=point(0,0,z*.67,a,r*.63);
        parts.push(rod([0,0,1.85],stem,.79,"wood"),rod(stem,cluster,.59,"moss"));
        for(let j=0;j<5;j++) {
          const b=j*2.25+a;
          const leaf=point(cluster[0],cluster[1],z+hash(j,i)*2,b,1.6+hash(j,i+5)*2.55);
          const color=hash(i,j+37)>.64?"lime":j===0?"ink":"moss";
          parts.push(ell(leaf,[2.6+Math.abs(Math.cos(b)),2.2+Math.abs(Math.sin(b)),1.17],color));
        }
        if(i%5===variant) {
          for(let j=0;j<4;j++) parts.push(ell(point(cluster[0],cluster[1],z+1.32,a+j*.66,.88),[.55,.61,.52],"foam"));
        }
      }
      return parts;
    }

    function pau(variant) {
      const parts=[];
      for(let i=0;i<7;i++) {
        const a=i*2.399963+variant, r=4.3+hash(i,17+variant)*4.6;
        const knee=point(0,0,.79,a,r*.52), tip=point(.7,0,1.12,a,r);
        parts.push(rod([0,0,.17],knee,.46,"moss"),rod(knee,tip,.44,"moss"));
        for(let j=1;j<=4;j++) {
          const b=a+(j%2?.66:-.7);
          const leaf=point(.15,0,.94+hash(j,i)*.54,a,r*j*.22);
          const top=point(leaf[0],leaf[1],leaf[2],b,1.06);
          parts.push(ell(top,[.93,.82,.46],j%3===0?"lime":"moss"));
        }
        if(i%2===variant) {
          for(let j=0;j<5;j++) parts.push(ell(point(tip[0],tip[1],1.55,a+j*tau/5,.49),[.49,.48,.39],i===4?"foam":"lil"));
          parts.push(ell([tip[0],tip[1],1.69],[.28,.29,.34],"ice"));
        }
      }
      return parts;
    }

    function woodland(variant) {
      const parts=[];
      const trees=[[[0,0,26],[-2.3,2.6,34],[7.8,-2.2,23]],
        [[-1.9,1.2,24],[5,-2.1,28],[-7.8,4.2,22]],[[0,0,17],[2.2,-4.3,20],[-4.8,3.6,16]]][variant];
      parts.push(rod([0,0,0],trees[0],variant===2?1.1:2.1,"deep"));
      for(let i=0;i<7;i++) {
        const a=i*2.39996+variant, r=(6.3+5.7*hash(i,variant+18))*(variant===2?.8:1);
        const node=trees[i%3], z=node[2]+2.9*hash(i,1+variant);
        const b=point(node[0],node[1],z,a,r);
        parts.push(rod([.3,.4,node[2]-9],b,variant===2?.64:.91,"wood"));
        for(let j=0;j<7;j++) {
          const angle=j*2.39996+a;
          const k=point(b[0],b[1],b[2]+hash(j,i)*4.4,angle,2.7+4.4*hash(j,2+i));
          parts.push(ell(k,[3.5+hash(i,j)*2.7,3.3+hash(j,i)*2.4,2.3+hash(i,j+1)*2.25],
            j===0?"ink":variant===0?(j%3===0?"steel":"sea"):(j%2===0?"moss":"lime")));
        }
      }
      return parts;
    }

    const species = [
      {label:"海風を受ける成熟したハラ",...hala(0),width:32,height:44,root:9.4},
      {label:"枝が分かれる海岸のハラ",...hala(1),width:30,height:40,root:9.2},
      {label:"低い崖上のハラ",...hala(2),width:30,height:35,root:9.3},
      {label:"海岸ナウパカの厚い葉と半円花",parts:naupaka(0),width:19,height:14,root:4.2},
      {label:"刈り込まれない低い海岸ナウパカ",parts:naupaka(1),width:19,height:14,root:4.2},
      {label:"白花の混じるパーウオヒイアカ",parts:pau(0),width:11,height:3.2,root:3.7},
      {label:"淡い青紫のパーウオヒイアカ",parts:pau(1),width:11,height:3.2,root:3.7},
      {label:"山側の銀緑のククイ",parts:woodland(0),width:29,height:44,root:4},
      {label:"山側の濃い広葉の木立",parts:woodland(1),width:28,height:39,root:4},
      {label:"林縁の広葉の幼木",parts:woodland(2),width:24,height:31,root:3.5},
    ];
    const assets=species.map(({label,parts,width,height})=>({label,parts,colors:pigments,surface:true,
      bounds:{radius:Math.ceil(width+2),height:Math.ceil(height+3)}}));

    function reach(u,v,a,b) {
      const du=b[0]-a[0], dv=b[1]-a[1], length=du*du+dv*dv;
      const t=length?Math.min(1,Math.max(0,((u-a[0])*du+(v-a[1])*dv)/length)):0;
      return [Math.hypot(u-a[0]-du*t,v-a[1]-dv*t),t];
    }
    function distance(u,v,path) {
      let best=Infinity;
      for(let i=1;i<path.length;i++) best=Math.min(best,reach(u,v,path[i-1],path[i])[0]);
      return best;
    }

    function placements() {
      const terrain = hawaiiTerrain.terrain ?? hawaiiTerrain;
      const sample = terrain.sample ?? hawaiiTerrain.sample;
      const layout = hawaiiLayout;
      const forest = new Set(["forestFloor","fernSoil","mauiGrass","verge","mossBasalt"]);
      const coastal = new Set(["verge","mauiGrass","mossBasalt","lawn","lawnLight","lawnShade","forestFloor"]);
      const strand = new Set(["upperBasalt","cliffBasalt","rockShelf","mossBasalt","verge","mauiGrass"]);
      const trails=[layout.kahakai,layout.kuloa,layout.walk_north,layout.walk_park];
      const terrainTop=(u,v,point)=>terrain.elevation?.(u,v) ?? 3.5*Math.round(heightAt(point)/3.5);
      const locations=species.map(()=>[]), used=[];
      const heightAt=point=>point.height??point.z;

      function shoreline(u) {
        const line=layout.shore;
        let i=1;
        while(i<line.length-1 && line[i][0]<u)i++;
        const [a,v]=line[i-1], [b,w]=line[i];
        return mix(v,w,Math.max(0,Math.min(1,(u-a)/(b-a))));
      }

      function waterBuffer(u,v,limit) {
        for(let i=1;i<layout.water.length;i++) {
          const a=layout.water[i-1], b=layout.water[i], [d,t]=reach(u,v,a,b);
          if(d<mix(a[3],b[3],t)*.52+limit)return true;
        }
        for(const [x,y,r] of [[104,426,26],[371,407,29],[746,367,25],[943,375,28]]) {
          if(Math.hypot(u-x,v-y)<r+limit)return true;
        }
        return false;
      }

      function place(kind,u,v,size,angle) {
        const model=species[kind], limit=model.root*size+2.4, crown=model.width*size+2.1;
        const center=sample(u,v), height=heightAt(center), allowed=kind>=7?forest:kind>=5?strand:coastal;
        if(!allowed.has(center.material) || !Number.isFinite(height))return false;
        if(kind<=2 && height<-26)return false;
        if(kind>2 && kind<5 && height<-30)return false;
        if(kind>=5 && kind<=6 && (height<-34 || v<shoreline(u)-53))return false;
        if(v>0 && kind<3 && v+limit>shoreline(u)-3)return false;
        if(v>0 && kind<5 && v+limit>shoreline(u)+4)return false;
        if(waterBuffer(u,v,limit+3.2) || trails.some(path=>distance(u,v,path)<limit+(kind>=5&&kind<7?7:11)))return false;
        if(distance(u,v,layout.road)<limit+37 || distance(u,v,layout.park)<limit+30)return false;
        if(u>-129-crown && u<99+crown && v>-92-crown && v<77+crown)return false;
        if(u>-14-limit && u<81+limit && v>-257-limit && v<-202+limit)return false;
        if(used.some(p=>Math.hypot(u-p[0],v-p[1])<p[2]+limit*.49))return false;
        const probes=[terrainTop(u,v,center)];
        for(let i=0;i<8;i++) {
          const a=i*tau/8, x=u+Math.cos(a)*limit*.7, y=v+Math.sin(a)*limit*.7;
          const p=sample(x,y);
          if(!allowed.has(p.material) && !coastal.has(p.material) && !strand.has(p.material) && !forest.has(p.material))return false;
          probes.push(terrainTop(x,y,p));
        }
        const turn=(angle-309)*Math.PI/180;
        for(const [x,y] of model.roots ?? []) {
          const X=u+(x*Math.sin(turn)+y*Math.cos(turn))*size;
          const Y=v+(-x*Math.cos(turn)+y*Math.sin(turn))*size;
          const p=sample(X,Y);
          if(!coastal.has(p.material)&&!strand.has(p.material))return false;
          probes.push(terrainTop(X,Y,p));
        }
        const low=Math.min(...probes), high=Math.max(...probes);
        if(high-low>(kind<3?7.1:kind>=7?10.7:4.0))return false;
        const z=low-(kind>=5&&kind<7?.13:kind<3?.42:.28);
        const top=z+model.height*size+1.8;
        const projected=[u-cos*top/pitch-crown,u-cos*z/pitch+crown,v+sin*top/pitch-crown,v+sin*z/pitch+crown];
        if(projected[1]>=54 && projected[0]<=948 && projected[3]>=-191 && projected[2]<=191)return false;
        locations[kind].push([u,v,size,angle,undefined,1,z]);
        used.push([u,v,limit*.51]);
        return true;
      }

      const anchorHala=[[-116,133,1.49,0],[-69,339,1.22,1],[47,367,1.02,2],[119,365,.98,2],
        [201,328,1.27,1],[268,307,1.54,0],[342,311,.93,2],[409,343,1.27,0],
        [487,335,1.12,1],[558,320,1.35,0],[635,324,1.13,1],[697,323,.98,2],
        [759,367,1.09,1],[968,335,1.47,0],[1040,318,1.29,1],[1126,356,1.12,2]];
      const angles=[12,57,102,147,192,237,282,327];
      anchorHala.forEach(([u,v,size,kind],i)=>{
        for(const [du,dv] of [[0,0],[8,8],[-10,-8],[9,20],[-12,18],[12,-20],[-13,-22]]) {
          if(place(kind,u+du,v+dv,size,angles[i%angles.length]))break;
        }
      });

      const thickets=[[-161,315],[-94,330],[-17,332],[54,344],[142,334],[206,312],[274,292],
        [330,305],[388,309],[474,326],[537,312],[612,316],[678,329],[745,340],
        [945,320],[1016,312],[1091,337],[1163,362]];
      thickets.forEach(([u,v],i)=>{
        for(let j=0;j<10;j++) {
          const radius=4.1+hash(i,j+71)*28.8, a=j*2.39996+i;
          const [x,y]=point(u,v,0,a,radius);
          place(3+(j+i)%2,x,y,.6+hash(j,i+77)*.62,angles[(j+i)%8]);
        }
      });

      for(let i=0;i<29;i++) {
        const u=-185+i*45.5+hash(i,19)*25;
        const v=shoreline(u)-5-24*hash(i,71);
        for(let j=0;j<4;j++) {
          const [x,y]=point(u,v,0,j*2.39996,3+hash(i,j+17)*18);
          place(5+(i+j)%2,x,y,.72+hash(j,i+111)*.59,angles[(i+j)%8]);
        }
      }

      const groves=[[-205,-432,52],[-118,-508,94],[76,-477,79],[214,-512,88],[365,-473,59],
        [458,-504,76],[542,-328,41],[624,-469,78],[728,-446,65],[796,-370,64],
        [875,-339,53],[941,-361,66],[1033,-311,60],[1172,-278,65],[1280,-243,78]];
      groves.forEach(([u,v,r],i)=>{
        for(let j=0;j<12;j++) {
          const a=j*2.39996+i*.83, radius=r*Math.sqrt((j+.1)/12);
          const x=u+Math.cos(a)*radius, y=v+Math.sin(a)*radius*.75;
          const kind=j%5===0?9:j%3?8:7;
          place(kind,x,y,.72+hash(i+12,j)*.61,angles[(j+i*2)%8]);
        }
      });
      return species.map(({label},i)=>({label,at:locations[i]})).filter(prop=>prop.at.length);
    }

    return {assets,get props() {return placements();}};
  })();

  const hawaiiFurniture = (() => {
    const assets=[],props=[],heading=309;
    const colors={
      iv:["#858883","#aeb1a3","#d7d6ca"],ash:["#686b67","#92958d","#aeb0a3"],
      ink:["#3b3f3d","#515651","#666c62"],steel:["#4f595f","#707d82","#929da0"],
      slate:["#62696a","#858b8a","#a8aeaa"],ice:["#4e646d","#72868c","#a2b1aa"],
      tea:["#5d5040","#765f49","#998065"],wood:["#665d4f","#8d7962","#a48c6e"],
      red:["#84463e","#a76152","#c07d65"],moss:["#47594b","#62765c","#829078"],
    };
    const shape=(kind,values,color)=>kind+" "+values.join(" ")+" "+color;
    const b=(x,y,z,w,d,h,color,r=0)=>shape("b",[x,y,z,w,d,h,r],color);
    const l=(x,y,z,X,Y,Z,r,color)=>shape("l",[x,y,z,X,Y,Z,r],color);
    const at=(u,v,size,angle)=>[u,v,size,heading+angle];
    function place(label,parts,positions){
      assets.push({label,parts,colors,surface:true});
      props.push({label,at:positions});
    }
    function car(color,body) {
      const van=body==="van",wagon=body==="wagon",w=van?4.75:4.45,d=van?11.8:10.3;
      const cabinRear=van?-9.5:wagon?-8.3:-5.4,cabinFront=van?7.2:5.0;
      const sill=van?6.3:5.7,roof=van?10.2:wagon?9.3:8.6;
      const parts=[];
      for(const x of [-w+.95,w-.95])for(const y of [-d*.62,d*.61]){
        parts.push(b(x,y,1.2,1.43,1.78,1.2,"ink"));
        parts.push(b(x,y,2.27,1.50,1.82,.51,"ink",.22));
      }
      parts.push(b(0,0,4.37,w,d,2.02,color,1.25));
      const mid=(cabinFront+cabinRear)/2,half=(cabinFront-cabinRear)/2;
      parts.push(b(0,mid,(sill+roof)/2,w-.48,half,(roof-sill)/2,"ice",.67));
      parts.push(b(0,mid-.2,roof-.05,w-.56,half-1.44,.72,color,.56));
      for(const x of [-w+.41,w-.41]){
        parts.push(b(x,1.16,(sill+roof)/2,.4,.48,(roof-sill)/2,color));
        if(van || wagon)parts.push(b(x,-3.55,(sill+roof)/2,.4,.44,(roof-sill)/2,color));
      }
      for(const x of [-w*.60,w*.60]){
        parts.push(b(x,d-.12,4.36,.9,.52,.6,"iv",.2));
        parts.push(b(x,-d+.18,4.39,1,.48,.62,"red",.16));
      }
      return parts;
    }
    place("山側駐車列の白いワゴン",car("iv","wagon"),[at(146,-327,1,88)]);
    place("山側駐車列の青灰のミニバン",car("steel","van"),[at(218,-324,1.06,269)]);
    place("山側駐車列の赤い乗用車",car("red","car"),[at(272,-326,.97,91)]);
    place("芝の島脇の銀灰の乗用車",car("slate","car"),[at(178,-245,1.02,87)]);
    place("芝の島脇の深緑のワゴン",car("moss","wagon"),[at(280,-248,1,270)]);

    // Leeward of the exposed path, the trail sign has the park's dark brown panel and pale edge.
    const waymarker=[
      b(0,0,2.55,.69,.6,2.55,"wood"),b(0,0,5.27,4.17,.76,2.66,"ash",.30),
      b(0,.78,5.36,3.89,.42,2.35,"tea",.23),
      l(-2.99,1.3,6.07,.9,1.3,6.07,.36,"iv"),
      l(-2.92,1.31,4.71,-.16,1.31,4.71,.32,"iv"),
      l(.68,1.36,4.7,3.1,1.36,4.7,.38,"iv"),
      l(1.72,1.36,5.38,3.1,1.36,4.7,.36,"iv"),
      l(3.1,1.36,4.7,1.72,1.36,4.03,.36,"iv"),
    ];
    place("クーロア岬へ向かう園路の道しるべ",waymarker,[at(707,286,1.14,342)]);
    place("駐車列から案内所への小さな道しるべ",[
      b(-2.33,0,2.8,.66,.64,2.8,"wood"),b(2.33,0,2.8,.66,.64,2.8,"wood"),
      b(0,0,5.58,3.46,.64,1.59,"tea",.24),l(-2, .7,5.6,1.9,.7,5.6,.39,"iv"),
      l(.7,.7,6.21,1.9,.7,5.6,.35,"iv"),l(1.9,.7,5.6,.7,.7,4.98,.35,"iv"),
    ],[at(90,-204,1.04,24)]);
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
      recipe:asset.parts.join(";"),bounds:asset.bounds,surface:asset.surface,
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
        asset.frames.set(key,{canvas,depth,pixels,resolution,angle,x:volume.frameHalf,y:volume.floor});
      }
      return asset.frames.get(key);
    };
  }




  const parts=[hawaiiTerrain,hawaiiWater,hawaiiFlora,hawaiiFurniture,hawaiiEntry];
  const terrain=hawaiiTerrain.terrain;
  const assets=parts.flatMap(section=>section.assets ?? []);
  const props=parts.flatMap(section=>section.props ?? []);

  registerRegionalField({
    country:"usa",id:15,key:"hawaii",place:"ハワイ州",name:"ハレアカラ国立公園・キーパフル海岸",
    site:"マウイ島南東岸、ハレアカラ国立公園キーパフル地区",landmark:"キーパフル案内所の北妻面の戸",
    description:"三枚の天窓がある木造の案内所を出ると、板張りのデッキから舗装の小道と芝へ続く。山側には芝の島をはさんだ駐車場、海側には支柱根を持つハラの木と低いナウパカが茂る。オヘオの谷はハーナ・ハイウェイのアーチ橋をくぐり、幾つもの岩棚を落ちて太平洋へ注ぐ。前庭の勾配と園路・海岸の距離は一画面に合わせた。",
    sources:[
      ["国立公園局・案内所の北妻とランプの写真","https://home.nps.gov/hale/planyourvisit/images/KIPA-VC-2.jpg?autorotate=false&maxwidth=1200"],
      ["国立公園局・キーパフル地区の案内","https://www.nps.gov/hale/planyourvisit/kipahulu-district.htm"],
      ["国立公園局・クーロア岬と園路の案内","https://www.nps.gov/hale/planyourvisit/hiking.htm"],
      ["国立公園局・オヘオ下流と海口の写真","https://www.nps.gov/places/pools-of-oheo.htm"],
      ["米議会図書館・オヘオ橋の実測資料","https://tile.loc.gov/storage-services/master/pnp/habshaer/hi/hi0800/hi0808/data/hi0808data.pdf#page=97"],
      ["ハワイ大学・キーパフルの地名と暮らし","https://www.hawaii.edu/kawaihapai/ka-pae-%CA%BBaina-o-hawai%CA%BBi-na-kai-%CA%BBewalu/maui/kipahulu/"],
      ["ハワイ州・海岸に育つハラ","https://dlnr.hawaii.gov/forestry/plants/hala/"],
      ["ハワイ州・海岸のナウパカ","https://dlnr.hawaii.gov/forestry/plants/naupakakahakai/"],
      ["ハワイ大学・パーウオヒイアカ","https://nativeplants.hawaii.edu/plants/jacquemontia-sandwicensis/"],
      ["米農務省・ハワイ州の30cm正射","https://apps.geo.fpac.usda.gov/nrcs-imagery/rest/services/ortho_imagery/hawaii_vivid_2024_30cm/ImageServer"],
      ["米国地質調査所・地表標高","https://elevation.nationalmap.gov/arcgis/rest/services/3DEPElevation/ImageServer"],
      ["米海洋大気庁・マウイ島の沿岸地形","https://www.fisheries.noaa.gov/inport/item/64845"],
    ],
    terrain,fort:hawaiiFort.parts,fortScale:hawaiiFort.unit,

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
        drawEnemyFort:hawaiiFort.stamp(renderer,art.camera,palette),
      };
    },
  });

})();
