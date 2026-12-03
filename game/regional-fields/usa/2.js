"use strict";

(() => {

  const alaskaSchool=(()=>{
    const unit=1.5, pivot=[17,24], sill=76;
    const bounds={radius:59,height:55};
    const colors={
      red:["#643628","#883e32","#a65243"], berry:["#593327","#713c30","#955342"],
      clay:["#724234","#96503f","#b26550"], wood:["#675745","#998365","#b4a084"],
      tan:["#786954","#aa9779","#c9b693"], iv:["#95928a","#d0cbc0","#eeeadb"],
      ash:["#736d60","#a49b89","#c9bda4"], slate:["#3e4542","#565e58","#70766e"],
      deep:["#292e2d","#424944","#59615c"], ink:["#2a2923","#3e352b","#514a3c"],
      steel:["#374745","#596c67","#82938a"],
    };
    const parts=[];
    const scaled=n=>Number((n/unit).toFixed(4));
    const local=([u,v,z])=>[scaled(pivot[1]-v),scaled(u-pivot[0]),scaled(z)];
    function box(u0,u1,v0,v1,z0,z1,color) {
      const middle=local([(u0+u1)/2,(v0+v1)/2,(z0+z1)/2]);
      const half=[(v1-v0)/2,(u1-u0)/2,(z1-z0)/2].map(scaled);
      parts.push(`b ${middle.join(" ")} ${half.join(" ")} 0 ${color}`);
    }
    function line(from,to,r,color) {
      parts.push(`l ${local(from).join(" ")} ${local(to).join(" ")} ${scaled(r)} ${color}`);
    }
    const ridge=2, eave=42.6, rise=23.4, halfWidth=44.4;
    const roofAt=v=>eave+rise*(1-Math.abs(v-ridge)/halfWidth);

    // The former one-room school and the narrow stepped weatherboards.
    box(-23,73,-42,47,1.4,38.5,"red");
    box(-24,73,-43,48,0,2.2,"berry");
    for(let v=-42;v<=47.1;v+=unit) {
      const top=Math.min(roofAt(v-.85),roofAt(v+.85))-3.7;
      box(-23,73,v-.82,v+.82,38,top,"red");
    }
    for(let layer=0;layer<19;layer++) {
      const z=3.3+layer*3.3;
      const span=halfWidth*Math.min(1,(eave+rise-z-3.7)/rise);
      const shade=layer%6===2?"clay":layer%4===1?"berry":"red";
      box(71.6,73.1,ridge-span,ridge+span,z,z+2.52,shade);
      box(-23.7,-22.25,ridge-span,ridge+span,z,z+2.52,shade);
      if(layer<12) {
        box(-23.5,73.4,-42.3,47.2,z-.48,z+.35,"berry");
        box(-21,72,46.8,47.7,z-.48,z+.35,"berry");
        box(-21,72,-43,-42.2,z-.48,z+.35,"berry");
      }
    }
    for(const u of [-22,71.1]) for(const v of [-41.6,46.4])
      box(u-1.9,u+1.9,v-1.6,v+1.6,1,42.8,"iv");
    box(-25,74.2,45.6,47.2,40.2,42.3,"deep");

    // Preserve both roof slopes as continuous surfaces, including the thin white rake.
    for(let v=-48;v<=52.8;v+=unit) {
      const z=roofAt(v);
      const roofColor=v>ridge?"slate":"deep";
      box(-28.5,77,v-.86,v+.86,z-5.2,z+.35,roofColor);
      box(75.4,77.2,v-.86,v+.86,z-4.63,z-2.18,"iv");
      box(-28.8,-26.9,v-.86,v+.86,z-4.63,z-2.18,"ash");
    }
    line([-29,ridge,66],[78,ridge,66],1.23,"slate");
    line([-28,51.5,39],[76,51.5,39],1.16,"iv");
    line([-28,-47.5,39],[76,-47.5,39],1.12,"ash");

    // Gabled ridge vent and the small metal flue on the older roof.
    box(7,30,-8.3,12,57.3,72,"red");
    box(8,29,11,12.7,61.2,71,"ink");
    for(const z of [62.3,64.8,67.5,70]) box(8.9,28.5,12,13,z,z+1.2,"deep");
    for(const u of [8,27.6]) box(u-1.2,u+1.2,11.8,13.6,58.9,72.5,"iv");
    for(let v=-10.5;v<=14;v+=unit) {
      const z=76-Math.abs(v-2.1)*.42;
      box(4.3,32.9,v-.85,v+.85,z-2.2,z,"slate");
      box(31.3,33,v-.85,v+.85,z-2.6,z-1.5,"iv");
    }
    line([-12,-2,62],[-12,-2,72.9],2.15,"deep");
    box(-15.4,-8.6,-5.4,1.4,71.3,73.8,"steel");

    // Three sash windows on the road elevation, and the other documented gable door.
    for(const u of [-5,22,50]) {
      box(u-6.3,u+6.3,-44,-41.9,10.2,32.6,"iv");
      box(u-4.55,u+4.55,-44.9,-43.4,12.5,29.8,"steel");
      box(u-.65,u+.65,-45,-43.2,12.4,30.4,"iv");
      box(u-4.5,u+4.5,-45.3,-43,20.15,21.5,"iv");
      box(u-7,u+7,-46,-42.2,9.5,11.2,"ash");
    }
    box(-25,-22,10.5,25,2.4,27.3,"iv");
    box(-25.8,-24.1,12.2,23.4,3.4,25,"berry");
    for(let z=6;z<24;z+=4.2) box(-26.2,-24.9,13,22.9,z,z+1.65,"iv");
    box(-26,-22,-21,-5.5,9.5,31.2,"iv");
    box(-26.9,-25.5,-19.1,-7.3,12.1,28.7,"steel");
    box(-27.3,-25.7,-14.3,-12.9,12.2,29,"iv");
    for(const z of [17.1,22.5]) box(-27.4,-25.6,-19.4,-7,z,z+1.25,"iv");
    for(let u=-37.5;u<-23;u+=unit) {
      const z=29.5+(u+37.5)*.21;
      box(u-.86,u+.86,6.3,29.2,z-2.25,z,"deep");
    }

    // Valley-side addition and covered visitor deck with a clear opening onto the boardwalk.
    box(19,68.5,41.7,75,0,23.8,"red");
    for(let z=3.6;z<23.8;z+=3.6) box(18.7,68.8,74.1,75.6,z,z+1.4,"berry");
    box(66.4,69.7,53.7,71.6,13.4,20,"iv");
    box(68.5,70.4,55.1,70.1,14.9,18.9,"steel");
    box(68.8,70.6,61.6,63,14.3,19.7,"iv");
    for(let v=44;v<=78;v+=unit) {
      const z=29-(v-44)*.14;
      box(17.8,72.3,v-.88,v+.88,z-2.0,z,"slate");
      box(70.8,72.8,v-.88,v+.88,z-2.7,z-1.65,"ash");
    }
    box(-54,22.5,46.1,107.5,0,2.4,"wood");
    for(let u=-53;u<=21;u+=4.5) box(u-.9,u+.95,46.1,107.5,1.6,2.7,u%2?"tan":"ash");
    box(-54,22.5,104.2,108.3,0,2.4,"ash");
    for(const [u,v] of [[-36,85],[-7,85],[18,85],[-50,104],[-42,104],[-19,104],[-5,104],[18,104]])
      box(u-1.5,u+1.5,v-1.4,v+1.4,0,v>100?12.2:28.3,"wood");
    for(const [first,last] of [[-51,-42],[-19,19]]) {
      line([first,105,10.7],[last,105,10.7],1.3,"tan");
      line([first,105,5.9],[last,105,5.9],.97,"wood");
    }
    line([-52,94.5,10.7],[-52,105,10.7],1.2,"tan");
    line([19.4,107,10.7],[19.4,79.7,10.7],1.19,"tan");
    for(let v=49.5;v<=89;v+=unit) {
      const z=33.3-(v-49.5)*.16;
      box(-53,22,v-.86,v+.86,z-3.4,z,"slate");
      if(v>86) box(-53,22,v-.86,v+.86,z-2.38,z-1.4,"ash");
    }

    // Southern gable. The lane starts at the lip of the open sill and the post stands clear of its fan.
    box(54,77.8,-13.2,13.9,0,27.9,"void");
    box(50.3,54.0,-13,13.5,0,28.2,"ink");
    box(58,70.5,-12.7,12.7,0,1.35,"wood");
    box(68.3,71.2,-14.1,14.1,0,1.35,"tan");
    box(69.1,72.8,-37,35,0,1.15,"tan");
    box(71.3,73,-38,35.2,0,1.02,"ash");
    box(70.6,73.6,-17.8,15.2,0,1.6,"void");
    box(71.8,74.2,-16.2,-13.5,1.15,28.8,"iv");
    box(71.8,74.2,14,16.8,1.15,28.8,"iv");
    box(71.8,74.6,-16.2,16.8,27.5,29.8,"iv");
    // The white inset panels remain visible on the leaf beside the opening.
    for(let layer=0;layer<17;layer++) {
      const z=3.6+layer*1.5;
      const panel=layer>=1&&layer<16&&layer%3<2;
      line([71.8,13.2,z],[74.3,6.2,z],1.36,panel?"iv":"berry");
    }
    line([74.3,7.2,12.5],[74.3,7.2,15.1],1.05,"ink");
    for(let u=60;u<=84.4;u+=unit) {
      const z=37.4-(u-60)*.25;
      box(u-.86,u+.86,-45.1,38.4,z-2.6,z,"slate");
      if(u>=82) box(u-.93,u+.93,-45.3,38.5,z-3.1,z-1.7,"iv");
    }
    box(72.1,76.1,-44.8,-40.7,0,30.5,"iv");
    box(71.7,77.1,-44.9,-39.7,0,1.05,"ash");
    for(const v of [-34,-18,-3,13,29]) box(73.2,81,v-1.3,v+1.35,29.1,33.1,"berry");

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

  const alaskaGlacier=(()=>{
    const colors={
      moraineSand:"#8b8172", moraineSilt:"#9b9281", moraineRubble:"#807b71", moraineWarm:"#918371",
      moraineGravel:"#a49c8c", moraineRidge:"#777772", moraineDark:"#696a62", buriedIce:"#8a999b",
      glacierBlue:"#b6c7ca", glacierFrost:"#d3ddda", glacierCrease:"#8ea4a9",
      creekBank:"#777c72", creekBed:"#9b927d", creekWet:"#6d7471",
      creekWater:"#6d8d91", creekShallow:"#829995", creekDeep:"#577379",
      meltWater:"#778c8b", meltShallow:"#879590",
    };
    const waterMaterials=["creekWater","creekShallow","creekDeep","meltWater","meltShallow"];
    const clamp=(n,lo,hi)=>Math.max(lo,Math.min(hi,n));
    const lerp=(a,b,t)=>a+(b-a)*t;
    const smooth=n=>{const f=clamp(n,0,1);return f*f*(3-2*f);};
    function hash(a,b) {
      let n=Math.imul(a,374761393)+Math.imul(b,668265263);
      n=Math.imul(n ^ n>>>13,1274126177);
      return ((n ^ n>>>16)>>>0)/4294967296;
    }
    function noise(u,v) {
      const a=Math.floor(u),b=Math.floor(v), x=smooth(u-a),y=smooth(v-b);
      return lerp(lerp(hash(a,b),hash(a+1,b),x),lerp(hash(a,b+1),hash(a+1,b+1),x),y);
    }

    // The road crosses the middle of the ravine. The lower end feeds the channel at the ice margin.
    const creekPath=[[-69,-389,25,5.2],[-74,-297,16,6.0],[-81,-212,7,6.0],[-104,-118,.5,6.7],
      [-96,-24,-5.9,11.0],[-87,19,-7.2,12.8],[-84,49,-8.6,13.0],[-88,83,-10.8,12.1],[-102,134,-13.8,8.4],
      [-114,207,-17,8.6],[-132,275,-25,9.2],[-150,323,-34,10.2],[-202,442,-46.9,10.5],[-177,502,-49.7,9]];
    const marginPath=[[-646,542,-48.1,5.8],[-471,535,-48.4,6.7],[-294,517,-48.9,6.6],[-177,502,-49.7,7.9],
      [-74,526,-50.3,7.3],[43,507,-50.9,6.1],[152,530,-51.5,5.7],[240,453,-52.6,7.2],
      [297,467,-53.0,6.5],[361,445,-53.8,7.6],[496,491,-54.5,5.9],[640,460,-55,7.7],
      [735,485,-55.5,7],[903,486,-56.2,5.5],[1150,508,-57.2,6.1],[1560,570,-59,6.4]];
    // The exposed ice lies up-valley; the remaining visible ice at the terminus is gray and sparse.
    const upperIce=[[-490,18,40,29],[-438,32,35,34],[-374,48,28,34],[-322,62,22,30],[-282,69,15,25],
      [-258,72,8,15],[-245,75,3,5]];

    function segments(points) {
      return points.slice(1).map(([u,v,z,width],i)=>{
        const a=points[i], du=u-a[0],dv=v-a[1],length=Math.hypot(du,dv);
        return {u:a[0],v:a[1],z:a[2],w:a[3],du,dv,dz:z-a[2],dw:width-a[3],length};
      });
    }
    const creek=segments(creekPath), margin=segments(marginPath), distant=segments(upperIce);
    function nearest(path,u,v,radius) {
      let result,best=radius*radius;
      for(const r of path) {
        const p=u-r.u,q=v-r.v;
        const t=clamp((p*r.du+q*r.dv)/(r.length*r.length),0,1);
        const d=(p-t*r.du)**2+(q-t*r.dv)**2;
        if(d>=best)continue;
        best=d;
        result={distance:Math.sqrt(d),width:r.w+t*r.dw,z:r.z+t*r.dz};
      }
      return result;
    }

    const ridges=[[45,18,5.2,"moraineSilt"],[94,30,11.6,"moraineRidge"],[162,24,10.5,"moraineWarm"],
      [221,35,12.8,"moraineDark"],[308,37,11.5,"moraineGravel"],[396,33,10.1,"moraineRidge"]];
    function moraines(u,v,groundZ) {
      const fringe=smooth((v-418)/47);
      const transverse=v-424-.059*(u+165)-14*Math.sin(u/231)-8*Math.sin(u/79);
      const gray=noise(u/164+11,v/73-4), grain=noise(u/20-6,v/25+11);
      let rise=0, crest=0, band="moraineRubble";
      for(const [pivot,width,height,material] of ridges) {
        const strength=Math.max(0,1-Math.abs(transverse-pivot)/width);
        const mound=strength**1.65*height*(.48+.67*gray);
        rise=Math.max(rise,mound);
        if(strength>crest) {crest=strength;band=material;}
      }
      const cellU=52,cellV=44,i0=Math.floor(u/cellU),j0=Math.floor(v/cellV);
      let knoll=0;
      for(let i=i0-1;i<=i0+1;i++)for(let j=j0-1;j<=j0+1;j++) {
        const a=hash(i,j),b=hash(i,j+162),h=hash(i+409,j);
        const x=(i+.25+.52*a)*cellU, y=(j+.21+.60*b)*cellV;
        const fx=(u-x)/(10+17*h),fy=(v-y)/(9+12*b);
        const lump=Math.max(0,1-fx*fx-fy*fy);
        knoll=Math.max(knoll,lump*lump*(3.1+7.9*a));
      }
      const base=-48.5-(v-444)*.021+1.3*Math.sin(u/165);
      const z=lerp(groundZ,base+rise+knoll+3.2*(grain-.45),fringe);
      let material=gray>.55?"moraineSand":"moraineRubble";
      if(crest>.42+grain*.18)material=band;
      else if(gray>.71)material="moraineWarm";
      else if(grain>.70)material="moraineGravel";
      else if(grain<.26)material="moraineDark";
      if(grain>.74 && gray<.38 && crest>.36 && crest<.57 && v>498)material="buriedIce";
      return {z,material};
    }

    function sample(u,v,soilZ,soilMaterial) {
      if(u< -239 && v> -20 && v<145) {
        const high=nearest(distant,u,v,52);
        if(high && high.distance<high.width) {
          const across=high.distance/high.width;
          const streak=Math.sin(v*.48+u*.12)+.69*Math.sin(v*.22-u*.09);
          return {z:lerp(soilZ,high.z+1.25*Math.sin(v*.29+u*.09),smooth((1-across)*3.4)),
            material:streak<-.83?"glacierCrease":across>.69?"glacierBlue":"glacierFrost"};
        }
      }
      const ground=v>418?moraines(u,v,soilZ):null;
      const base=ground??{z:soilZ,material:soilMaterial};
      const hit=u>-255 && u< -43 && v>-420 && v<534?nearest(creek,u,v,34):null;
      if(hit && hit.distance<hit.width+19) {
        const r=hit.distance/hit.width;
        if(r<1) {
          const tone=noise(u/19+51,v/27-5);
          return {z:hit.z,material:r>.74?"creekShallow":r<.33&&tone<.51?"creekDeep":"creekWater"};
        }
        const bank=hit.distance-hit.width;
        const floor=lerp(hit.z+1.2,base.z,smooth(bank/14));
        return {z:floor,material:bank<4?"creekWet":bank<11?"creekBed":base.material};
      }
      if(v>=422 && v<590) {
        const hit=nearest(margin,u,v,18);
        if(hit && hit.distance<hit.width+7) {
          const r=hit.distance/hit.width;
          if(r<1)return {z:hit.z,material:r>.66?"meltShallow":"meltWater"};
          return {z:lerp(hit.z+.8,base.z,smooth((hit.distance-hit.width)/7)),material:"moraineSilt"};
        }
      }
      return ground;
    }

    const bridge={center:[-87.5,19.5],north:[-110,37],south:[-65,2],width:29,z:.34};
    const scale=1.50, base=-11;
    const angle=309+Math.atan2(bridge.south[1]-bridge.north[1],bridge.south[0]-bridge.north[0])*180/Math.PI;
    const bridgeParts=[];
    const part=(op,values,material)=>bridgeParts.push(`${op} ${values.map(n=>Number((n/scale).toFixed(3))).join(" ")} ${material}`);
    function timber(x,y,z,rx,ry,rz,mat,round=.15) {part("b",[x,y,z-base,rx,ry,rz,round],mat);}
    function beam(a,b,r,mat) {part("l",[a[0],a[1],a[2]-base,b[0],b[1],b[2]-base,r],mat);}
    timber(0,0,-.1,14.4,28.9,1.24,"wood");
    for(let y=-27;y<=28;y+=2.22) {
      timber(0,y,.6,13.7,1.13,.48,y%3>1?"tan":"wood",.08);
      for(const x of [-11.1,10.9])timber(x,y,.56,2.46,1.16,.58,"tea",.12);
    }
    for(const x of [-6.4,-3.1,2.9,6.2])beam([x,-27.7,1.3],[x,27.9,1.3],.52,"deep");
    for(const x of [-10.45,10.45]) {
      timber(x,0,-1.66,1.65,28.5,.87,"deep");
      timber(x,0,-1.05,1.83,27.3,.48,"wood");
      for(const y of [-26,-17.2,-8.6,0,8.6,17.2,26]) {
        beam([x*1.27,y,.69],[x*1.27,y,6.5],.92,"tan");
        timber(x*1.29,y,6.36,1.1,1.0,.42,"ash");
      }
      beam([x*1.27,-26.7,6.1],[x*1.27,26.6,6.1],.88,"tan");
      beam([x*1.27,-26.7,3.44],[x*1.27,26.6,3.44],.66,"wood");
    }
    for(const direction of [-1,1]) {
      const y=direction*22.5;
      timber(0,y,-7.55,12.4,3.55,2.6,"slate",.52);
      timber(0,y+direction*1.5,-4.66,13.4,4.28,1.38,"ash",.45);
      timber(0,y,-3.13,13.95,2.94,.85,"deep",.3);
      for(const x of [-9.3,0,9.3]) {
        beam([x,y,-8.43],[x,y,-2.3],1.24,"wood");
        beam([x,y,-7],[x*.84,y-direction*4.8,-2.15],.75,"wood");
      }
    }
    const bridgeColors={wood:["#625446","#7b6a53","#99876a"],tan:["#897760","#aa9374","#c5ae91"],
      tea:["#806c56","#99856d","#ad9478"],slate:["#656761","#797970","#918d80"],
      deep:["#473f3a","#5c5349","#70675b"],ash:["#8d897b","#a5a090","#b9b09b"]};
    const label="ナショナル・クリークの木床橋と埋込み軌条";
    const assets=[{label,parts:bridgeParts,colors:bridgeColors,surface:true,bounds:{radius:27,height:20}}];
    const props=[{label,at:[[...bridge.center,scale,angle,undefined,1,base]]}];

    function createMotion(ground,camera) {
      const colors=new Set((ground.waterColors??[]).map(value=>{
        const rgb=typeof value==="string"?Number.parseInt(value.replace(/^#/,""),16):value;
        return (0xff000000|(rgb&255)<<16|rgb&0xff00|rgb>>>16)>>>0;
      }));
      const yaw=camera.heading*Math.PI/180,sin=Math.sin(yaw),cos=Math.cos(yaw),pitch=camera.pitch;
      const masks=new WeakMap();
      const crossing=creek.slice(3,8);
      const flows=[{points:creek,amount:35,speed:24,drift:.078},{points:crossing,amount:12,speed:27,drift:.134},
        {points:margin,amount:66,speed:13,drift:.078}]
        .map(flow=>({...flow,length:flow.points.reduce((length,r)=>length+r.length,0)}));

      function pathPoint(points,distance,side) {
        for(const r of points) {
          if(distance<=r.length) {
            const t=distance/r.length, drift=side*(r.w+t*r.dw)/r.length;
            return [r.u+r.du*t-r.dv*drift,r.v+r.dv*t+r.du*drift];
          }
          distance-=r.length;
        }
        return null;
      }

      return (ctx,scene,seconds)=>{
        if(!colors.size)return;
        const {width,height,scale,middle}=scene;
        let mask=masks.get(scene);
        if(!mask) {
          const pixels=new Uint32Array(ctx.getImageData(0,0,width,height).data.buffer);
          mask=Uint8Array.from(pixels,pixel=>colors.has(pixel));
          masks.set(scene,mask);
        }
        const time=seconds??0;
        ctx.save();
        for(const flow of flows)for(let i=0;i<flow.amount;i++) {
          const phase=((i*31.43+i*i*.367+time*(flow.speed+(i%7)*1.25))%flow.length+flow.length)%flow.length;
          const side=(i*5%13-6)*flow.drift;
          ctx.fillStyle=i%7===0?"#c3d1ca":"#adbbb4";
          ctx.globalAlpha=i%7===0?.57:.30;
          let prior=-1;
          for(let j=0;j<6+(i%5);j++) {
            if(j===5&&i%3===1)continue;
            const distance=phase-j*1.18;
            if(distance<1)continue;
            const place=pathPoint(flow.points,distance,side);
            if(!place)continue;
            const [u,v]=place,z=ground.elevation(u,v);
            const x=Math.round(width/2+(-(u-500)*sin-v*cos)*scale);
            const y=Math.round(middle+(((u-500)*cos-v*sin)*pitch-z)*scale);
            const index=y*width+x;
            if(x>=0&&x<width&&y>=0&&y<height&&mask[index]&&index!==prior) {
              ctx.fillRect(x,y,1,1);
              prior=index;
            }
          }
        }
        ctx.restore();
      };
    }

    return {assets,props,sample,colors,waterMaterials,creekPath,marginPath,bridge,createMotion};
  })();

  const alaskaTerrain=(()=>{
    const cell=3.5, heading=309, angle=heading*Math.PI/180;
    const sin=Math.sin(angle), cos=Math.cos(angle);
    const glacier=typeof alaskaGlacier==="undefined"?null:alaskaGlacier;
    const clamp=(x,lo=0,hi=1)=>Math.min(hi,Math.max(lo,x));
    const mix=(a,b,t)=>a+(b-a)*t;
    const ease=x=>{const t=clamp(x);return t*t*(3-2*t);};
    function hash(u,v) {
      let n=Math.imul(u,374761393)+Math.imul(v,668265263);
      n=Math.imul(n^n>>>13,1274126177);
      return ((n^n>>>16)>>>0)/4294967296;
    }
    function noise(u,v) {
      const a=Math.floor(u), b=Math.floor(v), s=ease(u-a), t=ease(v-b);
      return mix(mix(hash(a,b),hash(a+1,b),s),mix(hash(a,b+1),hash(a+1,b+1),s),t);
    }

    const colors={
      gravel:"#b2a58d", packedGravel:"#b8ac95", gravelTrack:"#aa9e87", gravelEdge:"#a79d86",
      turnGravel:"#c3b499", turnTrack:"#a2967d", turnLip:"#b09f83", stepGravel:"#c9b99c",
      trackStone:"#c4b69e", gravelStone:"#9a917c",
      yardGravel:"#b1a38b", wagonGravel:"#a1937c", wagonTrack:"#b0a087", walkway:"#ada189",
      mineGravel:"#989481", stoneApron:"#a29c88", forestLoam:"#656d55", forestShade:"#515f4a",
      greenMeadow:"#818564", birchFloor:"#767956", mossBank:"#737859", rockSoil:"#82816c",
      rockBand:"#74766a", darkTalus:"#656b61", lightTalus:"#939085", lowerScrub:"#7b7f66",
      moraineFringe:"#84847a", waterFallback:"#71878a", ...glacier?.colors,
    };
    const walkableMaterials=["ground","gravel","packedGravel","gravelTrack","gravelEdge","turnGravel","turnTrack","turnLip","stepGravel",
      "trackStone","gravelStone","yardGravel","wagonGravel","wagonTrack","walkway","mineGravel","stoneApron"];
    const walkable=new Set(walkableMaterials);
    const waterMaterials=glacier?.waterMaterials??["waterFallback"], wet=new Set(waterMaterials);

    const dry=[[-132,111],[-96,-75],[48,-186],[102,-223],[290,-221],[542,-234],[772,-213],[960,-222],
      [1108,-208],[1254,-120],[1337,79],[1200,237],[1026,247],[920,235],[706,249],[482,253],
      [242,234],[91,224],[-19,209],[-187,168]];
    const road=[[-193,65,0],[-151,39,0],[-120,21,0],[-87,19,0],[-47,5,0],[9,-23,0],[76,-20,0],
      [139,-16,0],[270,13,0],[488,8,0],[646,-20,0],[789,-27,0],[953,-8,0],[1107,31,0],[1304,38,0],[1710,65,-3.5]];
    const turning=[[294,38,0],[319,116,0],[359,165,0],[413,201,0],[467,221,0],[506,201,0],
      [533,158,0],[557,100,0],[571,36,0]];
    const wagon=[[-206,245,-10.5],[-132,271,-10.5],[-28,299,-10.5],[107,331,-14],[239,345,-17.5],
      [335,333,-21],[456,325,-21],[566,328,-21],[650,365,-24.5],[775,400,-24.5],[880,434,-28],
      [1210,459,-28],[1560,522,-35]];
    const barnYard=[[432,343],[451,325],[475,322],[540,320],[554,337],[554,390],[536,414],
      [493,415],[454,408],[430,385]];
    const turnApron=[[315,149],[350,150],[382,172],[420,186],[464,202],[493,193],[527,157],
      [559,161],[541,197],[512,226],[464,245],[415,228],[369,202],[323,174]];
    const rim=[[-630,224],[-490,254],[-173,242],[53,243],[256,258],[509,269],[757,273],[1014,275],[1260,281],[1650,326]];
    const mountainFoot=[[-740,-161],[-240,-203],[-73,-221],[53,-237],[320,-269],[560,-290],
      [790,-334],[1015,-367],[1290,-390],[1700,-400]];
    const backRidge=[[-1000,-460],[-635,-447],[-552,-456],[-501,-470],[-468,-505],[-422,-503],[-387,-476],[-330,-440],[-242,-411],
      [-115,-382],[-4,-365],[94,-399],[209,-370],[335,-338],[425,-344],[531,-376],[685,-348],[1000,-335]];
    const features=[], beforeGlacier=[], afterGlacier=[];
    const rect=(a,b,c,d)=>[[a,c],[b,c],[b,d],[a,d]];

    function lineValue(nodes,u) {
      let i=1;
      while(i<nodes.length-1&&u>nodes[i][0])i++;
      const [a,z]=nodes[i-1], [b,h]=nodes[i];
      return mix(z,h,clamp((u-a)/(b-a)));
    }
    function ridgeDepth(side) {
      const backOfForecourt=33*(1-ease((Math.abs(side+220)-33)/69));
      return lineValue(backRidge,side)+9*Math.sin(side/49)+4*Math.sin(side/20.5)-backOfForecourt;
    }
    function visibleGround(u,v) {
      const side=-(u-500)*sin-v*cos, depth=(u-500)*cos-v*sin;
      return depth>=ridgeDepth(side);
    }
    function polygon(points,edge) {
      const loU=Math.min(...points.map(p=>p[0])), hiU=Math.max(...points.map(p=>p[0]));
      const loV=Math.min(...points.map(p=>p[1])), hiV=Math.max(...points.map(p=>p[1]));
      const sides=points.map(([u,v],i)=>{
        const [a,b]=points[(i+1)%points.length],du=a-u,dv=b-v;
        return {u,v,b,du,dv,span:du*du+dv*dv};
      });
      return (u,v)=>{
        if(u<=loU||u>=hiU||v<=loV||v>=hiV)return 0;
        let inside=false, distance=edge*edge;
        for(const p of sides) {
          if((p.v>v)!==(p.b>v) && u<p.u+(v-p.v)*p.du/p.dv)inside=!inside;
          const x=u-p.u,y=v-p.v, t=clamp((x*p.du+y*p.dv)/p.span);
          distance=Math.min(distance,(x-t*p.du)**2+(y-t*p.dv)**2);
        }
        return inside?ease(Math.sqrt(distance)/edge):0;
      };
    }
    function curve(points) {
      const result=[points[0]];
      for(let i=0;i<points.length-1;i++) {
        const [a,b,c,d]=[points[Math.max(0,i-1)],points[i],points[i+1],points[Math.min(i+2,points.length-1)]];
        const pieces=Math.ceil(Math.hypot(c[0]-b[0],c[1]-b[1])/16);
        for(let j=1;j<=pieces;j++) {
          const t=j/pieces;
          const cubic=k=>b[k]+.5*t*(c[k]-a[k]+t*(2*a[k]-5*b[k]+4*c[k]-d[k]+t*(-a[k]+3*b[k]-3*c[k]+d[k])));
          result.push([cubic(0),cubic(1),mix(b[2],c[2],t)]);
        }
      }
      return result;
    }
    function nearPath(nodes,range) {
      const tileSize=90, cells=new Map();
      for(let i=1;i<nodes.length;i++) {
        const [u,v,z]=nodes[i-1], [a,b,endZ]=nodes[i], dx=a-u, dy=b-v, length=Math.hypot(dx,dy);
        const value={u,v,z,dx,dy,length,dz:endZ-z};
        for(let row=Math.floor((Math.min(a,u)-range)/tileSize);row<=Math.floor((Math.max(a,u)+range)/tileSize);row++) {
          for(let col=Math.floor((Math.min(v,b)-range)/tileSize);col<=Math.floor((Math.max(v,b)+range)/tileSize);col++) {
            const key=row*128+col;
            if(!cells.has(key))cells.set(key,[]);
            cells.get(key).push(value);
          }
        }
      }
      return (u,v)=>{
        const lines=cells.get(Math.floor(u/tileSize)*128+Math.floor(v/tileSize));
        if(!lines)return null;
        let best=range*range,result=null;
        for(const p of lines) {
          const a=u-p.u,b=v-p.v, t=clamp((a*p.dx+b*p.dy)/(p.length*p.length));
          const d=(a-p.dx*t)**2+(b-p.dy*t)**2;
          if(d>=best)continue;
          best=d;
          result={d:Math.sqrt(d),across:(p.dx*b-p.dy*a)/p.length,z:p.z+t*p.dz};
        }
        return result;
      };
    }
    function area(list,material,points,level,edge) {
      list.push({material,level,weight:polygon(points,edge)});
      if(material)features.push({shape:"area",points,edge,material});
    }
    function support(material,a,b,c,d,z,pad=7) {
      area(afterGlacier,material,rect(a-pad,b+pad,c-pad,d+pad),z,pad);
    }
    area(beforeGlacier,"gravel",dry,0,12);
    area(beforeGlacier,"turnGravel",turnApron,0,7);
    area(afterGlacier,"stepGravel",[[450,202],[459,191],[477,189],[494,196],[500,206],[492,221],[479,233],[459,233],[448,220]],0,6);
    area(afterGlacier,"yardGravel",barnYard,-21,8);
    support("yardGravel",441,545,328,405,-21);
    support("gravel",-26,85,-47,48,0);
    support("gravel",-54,23,46,109,0);
    support("yardGravel",-74,-54,37,114,0,4);
    support("yardGravel",-75,-33,103,146,0,4);
    support("mineGravel",-233,-172,20,84,0);
    support("stoneApron",-143,-116,-96,-63,10.5,4);
    support("stoneApron",-154,-112,-65,-34,7,4);
    support("mineGravel",-160,-113,-40,-10,7,4);
    support("mineGravel",-165,-112,-16,24,3.5,4);
    support("mineGravel",-169,-111,13,57,0,4);
    const roadPath=curve(road), turnPath=curve(turning), wagonPath=curve(wagon);
    const mainRoad=nearPath(roadPath,132), shuttle=nearPath(turnPath,36), carriage=nearPath(wagonPath,43);
    const barnDoor=nearPath(curve([[415,326,-21],[436,331,-21],[448,351,-21],[461,370,-21]]),27);
    const deckSlope=nearPath(curve([[55,267,-3.5],[79,275,-7],[149,296,-14],[236,294,-10.5],
      [326,292,-10.5],[398,272,-7],[438,253,-3.5],[455,246,0]]),20);
    const northTrail=nearPath(curve([[-213,91,0],[-168,128,0],[-148,159,0],[-113,161,0],[-63,162,0],[-16,145,0]]),26);
    features.push({shape:"line",points:roadPath,width:53,edge:11,material:"packedGravel"},
      {shape:"line",points:turnPath,width:18,edge:6,material:"turnGravel"},
      {shape:"line",points:wagonPath,width:13,edge:7,material:"wagonGravel"});

    function mergeZones(z,material,list,u,v) {
      for(const zone of list) {
        const t=zone.weight(u,v);
        if(t<=0)continue;
        z=mix(z,zone.level,t);
        if(t>.25)material=zone.material;
      }
      return {z,material};
    }

    function sample(u,v) {
      const broad=noise(u/132+4,v/108), fine=noise(u/21+17,v/19), pock=noise(u/57+3,v/48+9);
      const west=v-lineValue(rim,u)+(broad-.5)*15;
      const east=lineValue(mountainFoot,u)-v+(pock-.5)*21;
      let z=0, material=broad>.56?"birchFloor":"greenMeadow";
      if(west>0) {
        const shallow=-11*ease(west/45)-13*ease((west-31)/84)-21*ease((west-72)/118)-10*ease((west-171)/285);
        z=shallow+(fine-.5)*4.8*ease(west/38)+(pock-.5)*7*ease((west-15)/107);
        material=west>150?(fine>.62?"lightTalus":"moraineFringe"):west>40&&pock>.59?"rockSoil":broad>.47?"lowerScrub":"mossBank";
      } else if(east>0) {
        const terrace=14*ease(east/91)+25*ease((east-57)/178)+36*ease((east-167)/355)+31*ease((east-375)/610);
        const ravine=12*ease((east-63)/295)*(1-ease(Math.abs(u-492+east*.23)/171));
        const fold=(broad-.45)*24*ease(east/225)+(pock-.5)*7*ease(east/97);
        z=terrace+fold-ravine;
        const stratum= east+22*Math.sin((u+35)/244)+19*(broad-.5);
        const exposed=(stratum>105&&stratum<145&&pock>.39)||(stratum>251&&stratum<328&&broad>.55);
        material=exposed?(fine>.52?"lightTalus":broad>.61?"darkTalus":"rockBand"):
          broad+pock*.23>.66?"forestShade":fine>.61?"birchFloor":broad>.41?"forestLoam":"greenMeadow";
      }
      ({z,material}=mergeZones(z,material,beforeGlacier,u,v));
      const path=mainRoad(u,v);
      if(path) {
        const t=1-ease((path.d-46)/62);
        z=mix(z,path.z,t);
        if(path.d<53) {
          const ruts=Math.abs(Math.abs(path.across+2.8)-16);
          material=ruts<2.8+(fine-.5)*3?"gravelTrack":"packedGravel";
          if(path.d>43)material="gravelEdge";
        }
      }
      const turn=shuttle(u,v);
      if(turn&&u>302&&u<567&&v>45) {
        z=mix(z,0,1-ease((turn.d-20)/13));
        if(turn.d<22) {
          const track=Math.abs(Math.abs(turn.across)-7.1)<2.4&&fine>.20;
          material=track?"turnTrack":turn.d>16.5&&turn.across<0?"turnLip":"turnGravel";
        }
      }
      const deck=deckSlope(u,v);
      if(deck&&u>55&&u<455)z=Math.min(z,mix(z,deck.z,1-ease((deck.d-6)/12)));
      const trail=northTrail(u,v);
      if(trail) {
        z=mix(z,0,1-ease((trail.d-6)/17));
        if(trail.d<9)material="walkway";
      }
      const ice=glacier?.sample(u,v,z,material);
      if(ice)({z,material}=ice);
      else if(!glacier&&west>163) {z-=(west-163)*.027;material=fine>.62?"lightTalus":"moraineFringe";}
      const lane=carriage(u,v), branch=barnDoor(u,v);
      const lower=branch&&(!lane||branch.d<lane.d)?branch:lane;
      if(lower&&!wet.has(material)) {
        z=mix(z,lower.z,1-ease((lower.d-13)/22));
        if(lower.d<12.5)material=Math.abs(Math.abs(lower.across)-4.8)<2.0&&fine>.27?"wagonTrack":"wagonGravel";
        else if(lower.d<20&&fine>.41)material="gravelEdge";
      }
      ({z,material}=mergeZones(z,material,afterGlacier,u,v));
      if(u>=71&&u<=934&&Math.abs(v)<=188) {z=0;if(!walkable.has(material))material="gravel";}
      if(walkable.has(material)&&material!=="turnTrack"&&material!=="wagonTrack") {
        const grain=hash(Math.floor(u/cell),Math.floor(v/cell));
        if(grain>.968&&fine>.44)material="trackStone";
        else if(grain<.031&&fine<.55)material="gravelStone";
      }
      return {z,material};
    }

    function buildDistantMountains(renderer,camera) {
      const half=168, width=half*2+1, area=width*width;
      const grid={...createFieldTerrainGrid(),half,width,area};
      const snow=grid.ramp(0xc3d3d9,0xd6e1e4,0xe5eef0), peak=grid.ramp(0x91a8b2,0xa7bac1,0xb5c6cd);
      const ridge=grid.ramp(0x657d80,0x748d90,0x859d9d), shoulder=grid.ramp(0x718780,0x80968b,0x94a59a);
      // Crests project with the battlefield's yaw and pitch. Heights and spacing compress the northward view from the school.
      const profiles=[
        {points:[[-785,39],[-664,66],[-590,78],[-555,103],[-532,116],[-506,153],[-486,151],[-457,120],
          [-432,104],[-398,98],[-366,79],[-344,96],[-314,82],[-269,54],[-183,31]],
          depth:-47,breadth:176,ramp:peak,snowLine:91},
        {points:[[-760,29],[-573,42],[-512,48],[-466,66],[-408,71],[-351,91],[-309,113],[-282,131],
          [-255,125],[-239,110],[-206,97],[-168,83],[-116,56],[-38,47],[48,26]],depth:-20,breadth:152,ramp:ridge},
        {points:[[-335,23],[-255,63],[-196,109],[-152,131],[-120,118],[-62,125],[-16,135],[18,122],[46,138],
          [87,119],[131,127],[196,147],[248,135],[294,137],[359,128],[422,153],[516,136],[575,146],[726,125]],
          depth:29,breadth:171,ramp:shoulder},
      ];
      const levels=new Uint8Array(area), top=new Uint8Array(area), sides=new Uint8Array(area);
      let highest=0;
      for(let r=0;r<width;r++)for(let c=0;c<width;c++) {
        const u=(r-half)*cell, v=(half-c)*cell, i=r*width+c;
        const x=-u*sin-v*cos, d=u*cos-v*sin;
        const broad=noise(x/56+8,d/41), facet=noise(x/27+d/44,d/46+5);
        let z=0;
        for(const p of profiles) {
          if(x<p.points[0][0]||x>p.points.at(-1)[0])continue;
          const axis=p.depth+17*Math.sin(x/134)+8*Math.sin(x/52+1);
          const mass=clamp(1-Math.abs(d-axis)/p.breadth);
          const h=(lineValue(p.points,x)+(broad-.5)*11+(facet-.5)*8)*mass**.76;
          if(h<=z)continue;
          z=h;
          const tone=facet>.62?2:facet<.30?0:1;
          const exposedSnow=p.snowLine&&h>p.snowLine+(broad-.5)*25-20*Math.max(0,Math.sin(x/16+d/55));
          top[i]=(exposedSnow?snow:p.ramp)+tone;
          sides[i]=(exposedSnow?snow:p.ramp)+(tone===2?1:0);
        }
        const level=levels[i]=Math.max(0,Math.round(z/cell));
        if(!level)top[i]=0;
        highest=Math.max(highest,level);
      }
      return bakeFieldTerrain(renderer,camera,grid,0,levels,top,highest,(r,c,i)=>sides[i]);
    }

    const step=z=>clamp(Math.round(z/cell),-30,39);
    const worldCell=(u,v)=>[500+Math.round((u-500)/cell)*cell,Math.round(v/cell)*cell];
    const terrain={base:"land",color:"#6c7860",colors,walkableMaterials,
      features:features.map(f=>({...f,points:f.points.map(([u,v])=>[-(u-500)*sin-v*cos,(u-500)*cos-v*sin])})),
      elevation(u,v) {return step(sample(...worldCell(u,v)).z)*cell;},
      sample,
      build(renderer,camera) {
        const court=31, half=383, width=2*half+1, area=width*width;
        const grid={...createFieldTerrainGrid(),half,width,area};
        const shades=[.73,.80,.87,.93,1,1.045,1.09];
        const palette={}, names=[], waterColors=[];
        for(const [name,hex] of Object.entries(colors)) {
          const n=Number.parseInt(hex.slice(1),16), rgb=[n>>>16,n>>8&255,n&255];
          const ramp=shades.map(t=>rgb.reduce((v,c)=>(v<<8)|Math.min(255,Math.round(c*t)),0));
          const start=palette[name]=grid.ramp(...ramp);
          for(let i=0;i<ramp.length;i++)names[start+i]=name;
          if(wet.has(name))waterColors.push(...ramp);
        }
        const heights=new Uint8Array(area), top=new Uint16Array(area), walls=new Uint16Array(area);
        let highest=court;
        for(let r=0;r<width;r++)for(let c=0;c<width;c++) {
          const u=500+(r-half)*cell, v=(half-c)*cell, i=r*width+c;
          if(!visibleGround(u,v))continue;
          const {z,material}=sample(u,v), h=heights[i]=court+step(z), start=palette[material];
          const light=noise(u/34+9,v/28), grain=hash(r,c);
          const tone=wet.has(material)?3.5+light*.7:walkable.has(material)?3.45+light*.86+grain*.25:2.65+light*1.45+grain*.75;
          top[i]=start+clamp(Math.round(tone),1,6);
          walls[i]=start+(walkable.has(material)?2:1);
          highest=Math.max(highest,h);
        }
        const surface={...renderer,drawStack(canvas,volume,angle,options) {
          return renderer.drawStack(canvas,volume,angle,{...options,surface:true});
        }};
        const ground=bakeFieldTerrain(surface,camera,grid,court,heights,top,highest,(r,c,i,h)=>{
          const level=h-court, name=names[top[i]];
          if(wet.has(name))return palette.rockBand+1;
          if(name==="lightTalus"&&level+7<heights[i]-court)return palette.darkTalus+2;
          return walls[i];
        });
        const mountains=buildDistantMountains(surface,camera);
        function materialAt(u,v) {
          const r=Math.round((u-500)/cell)+half, c=half-Math.round(v/cell);
          return r>=0&&r<width&&c>=0&&c<width?names[top[r*width+c]]:null;
        }
        return {...ground,draw(ctx,scene) {
          const {width,height}=scene;
          const sky=ctx.createLinearGradient(0,0,0,height*.32);
          sky.addColorStop(0,"#a2bdcc");
          sky.addColorStop(1,"#cbd7d6");
          ctx.fillStyle=sky;
          ctx.fillRect(0,0,width,height);
          mountains.draw(ctx,{width,height,scale:width/1220,middle:height*.152+width*.085});
          ground.draw(ctx,scene);
        },
          materialAt,waterColors,waterMaterials,creekPath:glacier?.creekPath,
          isWater(u,v) {return wet.has(materialAt(u,v));}};
      },
    };

    const assets=[], props=[];
    const moss=["#475944","#5e7154","#77886a"], tips=["#657656","#7e8d60","#9a9e70"];
    const treeColors={moss,lime:tips,wood:["#615948","#7b7057","#938365"],
      deep:["#374c42","#4e6552","#657763"],steel:["#576b54","#72866b","#879677"]};
    const taper=(x,y,z,h,a,b,r,color)=>`t ${x} ${y} ${z} ${h} ${a} ${b} ${r} ${color}`;
    const oval=(x,y,z,a,b,h,color)=>`e ${x} ${y} ${z} ${a} ${b} ${h} ${color}`;
    const rod=(x,y,z,a,b,h,r,color)=>`l ${x} ${y} ${z} ${a} ${b} ${h} ${r} ${color}`;
    const jewel=(x,y,z,a,b,h,color)=>`v ${x} ${y} ${z} ${a} ${b} ${h} ${color}`;
    const forestTypes={
      spruce:{label:"山腹のトウヒ",width:13,height:47,parts:[rod(0,0,0,.4,0,39,1.18,"wood"),
        taper(-.8,.2,7.2,19.5,9.95,1.7,.78,"deep"),taper(.9,-.6,13.7,19.5,10.4,1.2,.74,"moss"),
        oval(-6,1.5,12.8,5.8,4.5,3.0,"moss"),oval(3,5,19,6.6,4.9,3.0,"deep"),
        taper(-.8,.7,22.3,17.6,7.65,.4,.86,"deep"),taper(.2,-.1,28.2,17.9,5.7,.34,.81,"moss"),
        oval(3.7,-1.9,30.4,4.0,2.9,2.7,"steel"),taper(-.2,-.1,36.2,10.3,3.1,.2,.78,"steel")]},
      young:{label:"細いトウヒの若木",width:9,height:35,parts:[rod(0,0,0,-.2,0,26,.9,"wood"),
        taper(-.3,0,4.7,15,6.6,.8,.75,"deep"),taper(.9,-.1,10.3,17,7.3,.7,.87,"moss"),
        oval(4.5,-.7,14,4.1,2.7,2.5,"steel"),taper(-.6,0,18,16.2,4.9,.32,.8,"steel")]},
      poplar:{label:"沢筋の広葉樹",width:13,height:31,parts:[rod(0,0,0,-1.1,.2,21,1.35,"wood"),
        rod(-.6,0,10.3,-5.8,0,19,1.0,"wood"),rod(-.5,0,12.2,5.5,3.7,25,.95,"wood"),
        oval(-4.4,.2,16.1,7.2,7.0,6.55,"moss"),oval(1.4,5,20.1,8.1,7.7,7.1,"steel"),
        oval(6.3,-2.8,18.1,6.2,7,5.8,"moss"),oval(-1,-3.8,23.1,8.4,6.7,7.0,"lime"),
        oval(4.3,1,26.1,5.4,5.5,4.0,"steel")]},
      alder:{label:"山脚のハンノキとヤナギ",width:10,height:12,parts:[
        rod(-4.1,1.3,0,-5.2,1.9,7.1,.75,"wood"),rod(1,0,0,1.7,-2.6,9.3,.78,"wood"),
        oval(-4.8,1.6,5.2,5.6,4.4,3.9,"moss"),oval(2.1,-2.1,7.5,5.5,4.7,4.3,"steel"),
        oval(6.7,2.1,5.8,4.1,4.6,3.5,"lime"),oval(-.3,4.1,6.8,4.0,3.1,4.1,"moss")]},
      grass:{label:"夏花の短い草叢",width:6,height:6,parts:[rod(-2.8,0,.05,-3.8,-1.5,3.9,.78,"moss"),
        rod(0,0,0,-.6,1.3,4.4,.82,"lime"),rod(3.4,2,.1,4.2,.4,4.8,.75,"moss"),
        oval(-.6,1.3,4.8,.95,1.1,.86,"plum"),oval(4.2,.4,5.2,.68,.95,1.05,"plum")]},
      boulder:{label:"法面の角礫",width:8,height:7,parts:[jewel(-1,0,2.1,7.9,5.8,4.6,"ash"),
        jewel(3.4,2.0,1.15,4.2,4.3,2.3,"slate")]},
    };
    const vegetation=new Set(["forestLoam","forestShade","greenMeadow","birchFloor","mossBank","rockSoil",
      "rockBand","darkTalus","lightTalus","lowerScrub"]);
    const placed=[], groups={};
    function plant(kind,u,v,size,roll) {
      const tree=forestTypes[kind], [a,b]=worldCell(u,v), {z,material}=sample(a,b);
      if(!vegetation.has(material)||!visibleGround(a,b)||!visibleGround(u-6,v-7))return;
      const radius=tree.width*size;
      if(u>-96&&u<99&&v>-215&&v<241)return;
      if(v>-225&&v<253)return;
      if(v>250) {
        const old=carriage(u,v), entry=barnDoor(u,v);
        if((old&&old.d<radius+14)||(entry&&entry.d<radius+12))return;
        if(u>410&&u<577&&v<435)return;
        if(u>-85&&u<464&&v<311)return;
        if(v-1.79*(z+tree.height*size)-radius<202)return;
      }
      if(placed.some(p=>Math.hypot(u-p[0],v-p[1])<(radius+p[2])*.52))return;
      placed.push([u,v,radius]);
      (groups[kind]??=[]).push([u,v,size,heading+roll]);
    }
    // Major stands follow soil pockets and leave patches of talus on the shoulder.
    const groves=[
      [-41,-302,93,68,16], [107,-318,96,61,26], [255,-337,94,72,24], [394,-309,89,60,26],
      [552,-387,95,83,31], [676,-332,75,54,29], [814,-414,105,83,40], [963,-378,89,61,28],
      [1098,-448,108,75,28], [1224,-381,94,75,22], [286,-514,140,81,35], [513,-539,116,119,28],
      [709,-567,131,96,27], [884,-597,153,87,29], [1064,-619,138,93,25],
    ];
    for(const [group,[u,v,wide,deep,count]] of groves.entries())for(let i=0;i<count;i++) {
      const roll=2*Math.PI*hash(i+39,group+132), r=Math.sqrt(hash(i+113,group-29));
      const x=u+wide*r*Math.cos(roll), y=v+deep*r*Math.sin(roll);
      const dice=hash(i+96,group+29), shape=hash(i-18,group+64), n=hash(i+3,group+7);
      const kind=dice>.73?"spruce":dice>.53?"young":dice>.40?"poplar":dice>.22?"alder":dice>.11?"grass":"boulder";
      const size=kind==="spruce"?.72+shape*.54:kind==="young"?.73+shape*.37:.64+shape*.61;
      plant(kind,x,y,size,Math.floor(n*4)*90);
    }
    // Planting on the dry glacial deposits gives way to alder and scattered rocks below the wagon road.
    const valleyGroups=[[-120,329,80,44,15],[51,373,71,39,20],[199,374,70,41,22],[335,381,77,44,19],
      [582,385,58,40,16],[694,414,77,44,21],[812,346,94,55,22],[972,360,100,63,23],[1110,405,130,57,24]];
    for(const [group,[u,v,wide,deep,count]] of valleyGroups.entries())for(let i=0;i<count;i++) {
      const a=2*Math.PI*hash(i+3,group+194), r=Math.sqrt(hash(i+54,group+139)), n=hash(i+72,group-14);
      const kind=n>.84?"young":n>.71?"poplar":n>.42?"alder":n>.19?"boulder":"grass";
      plant(kind,u+wide*r*Math.cos(a),v+deep*r*Math.sin(a),.57+hash(i+38,group+171)*.67,Math.floor(n*4)*90);
    }
    const stoneColors={ash:["#62655d","#888981","#a5a296"],slate:["#545e5b","#737872","#908d7d"]};
    for(const [kind,at] of Object.entries(groups)) {
      const {label,parts,height,width}=forestTypes[kind];
      const colors=kind==="boulder"?stoneColors:kind==="grass"?{...treeColors,plum:["#77565e","#936d77","#b08a8b"]}:treeColors;
      assets.push({label,parts,colors,surface:true,bounds:{radius:width+2,height:height+3}});
      props.push({label,at});
    }
    return {terrain,assets,props};
  })();

  const alaskaMill=(()=>{
    const assets=[],props=[];
    const colors={
      red:["#703936","#9b4d41","#b86150"], clay:["#673732","#87483c","#a75c4f"],
      tea:["#784139","#a15247","#ba6959"], wood:["#654334","#906451","#ad8063"],
      iv:["#b5ab98","#d8ceb7","#ede1ca"], tan:["#afa48f","#cec4ac","#e3d9bf"],
      ash:["#596059","#717870","#858d83"], steel:["#68716b","#818b85","#99a39b"],
      slate:["#404845","#545d57","#6b746d"], deep:["#2c3837","#445450","#65726b"],
      ink:["#252c2a","#38413e","#4b504a"], plum:["#3c3230","#504541","#665651"],
    };
    const num=value=>Number(value.toFixed(3));
    function model(label,u,v,z,size,radius,height,surface=false) {
      const parts=[];
      const local=(a,b,c)=>[(v-b)/size,(a-u)/size,(c-z)/size];
      const add=(shape,values,material)=>parts.push(`${shape} ${values.map(num).join(" ")} ${material}`);
      function block(u0,u1,v0,v1,z0,z1,material) {
        add("b",[...local((u0+u1)/2,(v0+v1)/2,(z0+z1)/2),(v1-v0)/2/size,(u1-u0)/2/size,(z1-z0)/2/size,0],material);
      }
      function rod(a,b,r,material) {
        add("l",[...local(...a),...local(...b),r/size],material);
      }
      function pipe(a,b,base,top,r0,r1,material) {
        add("t",[...local(a,b,base),(top-base)/size,r0/size,r1/size,1],material);
      }
      assets.push({label,parts,colors,surface,bounds:{radius,height}});
      props.push({label,at:[[u,v,size,309,undefined,1,z]]});
      return {block,rod,pipe};
    }

    function opening({block},axis,end,center,z,w,h,trim="iv",pane="deep") {
      function face(a,b,c,d,depth,material) {
        if(axis==="u")block(end-.17,end+depth,a,b,c,d,material);
        else block(a,b,end-.17,end+depth,c,d,material);
      }
      const left=center-w/2,right=center+w/2;
      face(left,right,z,z+h,.94,trim);
      face(left+.9,right-.9,z+1.01,z+h-.94,1.58,pane);
      if(w>=4.5)face(center-.38,center+.38,z+1,z+h-1,1.98,trim);
      if(h>=4.2)face(left+.65,right-.65,z+h*.49,z+h*.49+.55,2.02,trim);
    }

    function shed(model,span,{skin="red",roofing="steel",trim="tan",seams=true,gable=false}={}) {
      const {block,rod}=model;
      const [u0,u1,v0,v1,floor,eave,peak,ridge=(v0+v1)/2]=span;
      const riseAt=v=>eave+(peak-eave)*(v<ridge?(v-v0)/(ridge-v0):(v1-v)/(v1-ridge));
      const overhang=1.03, layers=Math.ceil((v1-v0+2*overhang)/2.88);
      const step=(v1-v0+2*overhang)/layers;
      block(u0,u1,v0,v1,floor,eave-.58,skin);
      block(u0+.3,u1-.25,v0+.35,v1-.35,floor-4.25,floor+.92,"wood");
      if(seams)for(let z=floor+4.35;z<eave-.7;z+=5.05){
        block(u1-.15,u1+.26,v0+.2,v1+.08,z,z+.31,"tea");
        block(u0+.2,u1,v1-.12,v1+.26,z,z+.31,"tea");
      }
      for(let i=0;i<layers;i++){
        const a=v0-overhang+i*step,b=a+step;
        const top=riseAt(Math.min(v1,Math.max(v0,(a+b)/2)));
        block(u0-1.17,u1+1.26,a-.21,b+.21,eave-1.08,top+1.72,roofing);
        if(gable&&top>eave+2.5)block(u1-.59,u1+.18,a-.1,b+.1,eave-.9,top-1.94,skin);
      }
      const end=u1+1.23;
      rod([end,v0-.8,eave+.12],[end,ridge,peak+.69],.67,trim);
      rod([end,ridge,peak+.69],[end,v1+.8,eave+.12],.67,trim);
      for(const side of [v0-.82,v1+.82])rod([u0-.8,side,eave+.12],[u1+.8,side,eave+.12],.66,"ash");
      rod([u0-.85,ridge,peak+1.09],[u1+.85,ridge,peak+1.09],.45,"ash");
    }

    const mill=model("ak-industry-mill",-137,-16,-3.5,1.9,46,27);
    const stages=[
      [-143,-116,-96,-63,9,21.4,26,-75.7],
      [-154,-112,-65,-34,7,24.85,29.7,-48.9],
      [-160,-113,-40,-10,5.5,19.1,25.15,-26.4],
      [-165,-112,-16,24,3.5,15.6,21.25,4.4],
      [-169,-111,13,57,0,12.9,18.55,36.2],
    ];
    const millWindows=[
      [[-85.7,-73.9],[14.2,18.85]],
      [[-57.9,-48.1,-38.7],[12,18.75]],
      [[-33.5,-23.2,-13.8],[10.6,15.05]],
      [[-8.6,3.3,14.1],[7.2,11.35]],
      [[20.2,30.8,41.3,50.1],[3.6,8.15]],
    ];
    for(const [i,span] of stages.entries()){
      const [u0,u1,,v1,floor,eave]=span;
      shed(mill,span,{skin:i===0||i===3?"clay":"red",roofing:i===1||i===3?"ash":"steel"});
      const [columns,rows]=millWindows[i];
      for(const v of columns)for(const z of rows)opening(mill,"u",u1+.27,v,z,4.8,3.65,"tan");
      for(let u=u0+8;u<u1-5;u+=11.5)opening(mill,"v",v1+.35,u,eave-5.5,4.4,3.55,"tan");
      const sill=floor+.22;
      mill.block(u1-.8,u1+.45,span[2]+.15,v1-.15,sill,sill+1.42,"wood");
    }
    // Set the mill's short raised monitor into the tall intermediate block's roof.
    const monitor=[-150,-114,-56.1,-43.1,26.4,31.2,33.7,-48.85];
    shed(mill,monitor,{skin:"clay",roofing:"slate",seams:false});
    for(const u of [-145,-137,-129,-121])opening(mill,"v",monitor[3]+.15,u,28.4,5.7,2.5,"tan");
    for(const v of [-52.1,-46.4])opening(mill,"u",monitor[1]+.12,v,27.7,3.8,2.7,"tan");
    // The south elevation shows the covered high-grade chute above exposed timbers.
    const chute=[[-113.85,-58.3,22.5],[-111,-35.6,19.15],[-109.2,-12,14.55],[-107.9,9.4,9.5],[-110.4,35.9,3.6]];
    for(let i=1;i<chute.length;i++){
      const a=chute[i-1],b=chute[i];
      mill.rod(a,b,1.43,"wood");
      mill.rod([a[0],a[1],a[2]+1.14],[b[0],b[1],b[2]+1.14],1.3,"ash");
    }
    for(const [u,v,z] of chute.slice(1,-1)){
      const ground=v<0?5.5:3.5;
      mill.rod([u-.45,v,ground-.75],[u-.45,v,z],.85,"wood");
      mill.rod([u-.45,v-3.3,ground-.48],[u-.45,v,z-.29],.64,"tea");
    }
    opening(mill,"u",-110.95,47.9,.6,6.6,5.6,"tan","ink");

    const plant=model("ak-industry-power",-201,53,-3.5,1.72,31,32);
    const powerMain=[-219.5,-171,31,77,0,13.6,20.5,54.5];
    shed(plant,powerMain,{skin:"red",roofing:"steel",gable:true});
    shed(plant,[-230,-218.3,34,75,0,8.3,12.6,54],{skin:"clay",roofing:"ash"});
    shed(plant,[-228.5,-186,70,81,0,6,9.2,73.3],{skin:"clay",roofing:"ash",seams:false});
    const powerMonitor=[-216,-175.5,50.4,58.1,18.3,22.8,25.18,54.3];
    shed(plant,powerMonitor,{skin:"clay",roofing:"slate",seams:false});
    for(let u=-212;u<-178;u+=6.65)opening(plant,"v",58.22,u,20.25,4.95,2.4,"tan");
    for(let v=36.3;v<76;v+=6.25)opening(plant,"u",-170.78,v,3.4,4.5,6.4);
    for(const v of [51.25,57.8])opening(plant,"u",-170.81,v,14.55,4.48,3.8);
    for(const u of [-211.5,-203.1,-194.4,-185,-176.7])opening(plant,"v",77.19,u,4.3,5.4,5.8);
    opening(plant,"v",77.27,-194.4,.15,5.7,7.25,"iv","ink");

    const chimneys=[[-219,67,40.2],[-206,61,43.8],[-192.8,55,45.8],[-179.4,49,42.6]];
    for(const [i,[u,v,top]] of chimneys.entries()){
      const stack=model(`ak-industry-stack-${i+1}`,u,v,0,1.26,6,40,true);
      const base=13.7;
      stack.pipe(u,v,base,top,2.96,2.63,i<2?"plum":"slate");
      stack.pipe(u,v,top-1.21,top+.22,2.79,2.71,"ink");
      for(const z of [top-8.3,top-16.15])stack.pipe(u,v,z,z+1.03,2.96,2.89,"ash");
    }
    for(let i=1;i<chimneys.length;i++){
      const [u0,v0,top0]=chimneys[i-1],[u1,v1,top1]=chimneys[i];
      const a=[u0,v0,top0-7.55],b=[u1,v1,top1-7.55];
      const below=([u,v,z])=>[u,v,z-3.35];
      plant.rod(a,b,.52,"ink");
      plant.rod(below(a),below(b),.51,"ink");
      plant.rod(i%2?a:below(a),i%2?below(b):b,.46,"ink");
    }
    return {assets,props};
  })();

  const alaskaWalk = (() => {
    const heading = 309;
    const yaw = heading * Math.PI / 180;
    const sin = Math.sin(yaw), cos = Math.cos(yaw);
    const assets = [], props = [];
    const number = value => Number(value.toFixed(4));
    const box = (x,y,z,a,b,c,paint,round=0) =>
      `b ${[x,y,z,a,b,c,round].map(number).join(" ")} ${paint}`;
    const rod = (start,end,radius,paint) =>
      `l ${[...start,...end,radius].map(number).join(" ")} ${paint}`;

    const timber = {
      deep:["#4e4033","#64513f","#78644e"], wood:["#65523f","#8a6f54","#a78968"],
      tan:["#8b7254","#a58a69","#bea583"], tea:["#795e46","#977954","#b4946d"],
      ash:["#7e705e","#988875","#b7a58b"], foam:["#9b8260","#b89e7a","#d1bb92"],
    };
    const siding = {
      red:["#632b2f","#843a3b","#a8514b"], clay:["#6e3334","#954641","#b15b50"],
      wood:["#554035","#705547","#907364"], deep:["#464746","#575650","#67665d"],
      ink:["#262e2c","#374541","#4c5852"], steel:["#53655e","#677c71","#8a9a87"],
      slate:["#545b5c","#6b7070","#858a85"], ash:["#848584","#a3a4a0","#c0c0b8"],
      foam:["#b8b7a4","#dad4bb","#f0e5c9"], tan:["#927455","#b3946c","#cdaf88"],
    };

    function add(label, parts, at, colors, surface = true, bounds) {
      assets.push({label, parts, colors, surface, bounds});
      props.push({label, at});
    }

    // NPS の来訪者デッキから、旧馬車道より一段高い法面を経て転回場へ下りる。
    const route = [
      [-32,103,2.55],[-26,118,2.1],[-21,175,2.6],
      [6,231,3.2],[79,275,-.1],[149,296,-2.6],[236,294,-3.6],
      [326,292,-2.6],[398,272,-.6],[465,242,1.1],[467,225,.52],[469,204,.25],
    ];
    const interpolate = (start,end,t) => start.map((value,index)=>value+(end[index]-value)*t);
    const grade = -38;
    const pieceScale = 1.55;
    const walkingWidth = 11.8;
    const bearing = (du,dv) => Math.atan2(du*cos-dv*sin,-du*sin-dv*cos)*180/Math.PI;

    for(let i=1;i<route.length;i++) {
      const start = route[i-1], end = route[i];
      const du = end[0]-start[0], dv = end[1]-start[1];
      const distance = Math.hypot(du,dv), angle = bearing(du,dv);
      const count = Math.ceil(distance/29);
      const landing = i>=route.length-2;
      for(let j=0;j<count;j++) {
        const a = interpolate(start,end,j/count), b = interpolate(start,end,(j+1)/count);
        const [u,v,z] = interpolate(a,b,.5);
        const length = distance/count;
        const floor = Math.min(a[2], b[2])-3.1;
        const left = (a[2]-floor)/pieceScale, right = (b[2]-floor)/pieceScale;
        const half = length/(2*pieceScale), width = (walkingWidth+(landing?1.6:0))/(2*pieceScale);
        const boards = Math.ceil(length/3.65);
        const parts=[];
        for(let k=0;k<boards;k++) {
          const t = (k+.5)/boards, level = left+(right-left)*t;
          const x = -half+2*half*t;
          const colors = landing ? ["ash","foam","tea"] : ["tan","ash","tan","tea","tan","tan"];
          const color = colors[(i+j+k)%colors.length];
          parts.push(box(x,0,level-.48,half/boards+.23,width,.48,color));
        }
        for(const side of [-1,1]) {
          const rail = side*(width-.45);
          parts.push(rod([-half-.35,rail,left-1.44],[half+.35,rail,right-1.44],.63,"deep"));
          if(i===1 || landing) continue;
          parts.push(rod([-half-.23,rail,left+4.75],[half+.23,rail,right+4.75],.57,"tan"));
          parts.push(rod([-half-.15,rail,left+2.32],[half+.15,rail,right+2.32],.37,"tea"));
          parts.push(box(0,rail,(left+right)/2+1.95,.61,.55,2.83,"wood"));
        }
        if(i===route.length-1 && j===count-1) {
          parts.push(box(half-.56,0,right-.33,.63,width,.33,"wood"));
          parts.push(box(half-.88,0,right-.18,.55,width,.19,"foam"));
        }
        add(`板道の板と桁 ${i}-${j+1}`,parts,[[u,v,pieceScale,angle,undefined,1,floor]],timber);

        if(i<3 || landing) continue;
        const top = (z-.15-grade)/pieceScale;
        const column = (walkingWidth/2-1.15)/pieceScale;
        const support = [-column,column].map(side=>box(0,side,top/2,.72,.70,top/2,"wood"));
        support.push(rod([0,-column,top-3.85],[0,column,top-.8],.47,"deep"),
          rod([0,column,top-4.85],[0,-column,top-1.4],.43,"wood"));
        add(`法面の板道支柱 ${i}-${j+1}`,support,[[u,v,pieceScale,angle,undefined,1,grade]],timber);
      }
      if(i===route.length-1) continue;
      const [u,v,z] = end;
      const joint = box(0,0,.48,2.0/pieceScale,walkingWidth/(2*pieceScale),.48,"tan");
      add(`板道の曲がり継手 ${i}`,[joint],[[u,v,pieceScale,angle,undefined,1,z-.8]],timber);
    }

    // HAER AK-1-H の T 字形。道に向く大切妻と、谷側へ伸びる直交した倉庫翼。
    const center = [-55,94,-11], scale = 1.48;
    const size = n => n/scale;
    const local = (u,v,z) => [(center[1]-v)/scale,(u-center[0])/scale,(z-center[2])/scale];
    const town = [];
    function slab(u0,u1,v0,v1,z0,z1,color,bevel=0) {
      const origin = local((u0+u1)/2,(v0+v1)/2,(z0+z1)/2);
      town.push(box(...origin,size((v1-v0)/2),size((u1-u0)/2),size((z1-z0)/2),color,size(bevel)));
    }
    function trim(a,b,r,color) {
      town.push(rod(local(...a),local(...b),size(r),color));
    }
    function gable(u0,u1,v0,v1,z0,eave,ridge,alongV) {
      slab(u0,u1,v0,v1,z0,eave,"red",.42);
      const axU=(u0+u1)/2, axV=(v0+v1)/2;
      for(let level=eave;level<=ridge;level+=1.29) {
        const t=(level-eave)/(ridge-eave), top=Math.min(ridge+.6,level+1.63);
        const halfU=(u1-u0)/2*(alongV?1-t:1), halfV=(v1-v0)/2*(alongV?1:1-t);
        slab(axU-halfU-.73,axU+halfU+.73,axV-halfV-.75,axV+halfV+.75,level,top,"slate");
        if(level+1.7>ridge) continue;
        if(alongV) {
          slab(axU-halfU,axU+halfU,v0-.6,v0+.56,level-.58,level+.17,"red");
          slab(axU-halfU,axU+halfU,v1-.56,v1+.6,level-.58,level+.17,"clay");
        } else {
          slab(u0-.64,u0+.56,axV-halfV,axV+halfV,level-.54,level+.2,"red");
          slab(u1-.56,u1+.64,axV-halfV,axV+halfV,level-.54,level+.2,"clay");
        }
      }
      for(let z=z0+3.3;z<eave;z+=3.35) {
        slab(u1-.75,u1+.57,v0+.35,v1-.35,z,z+.56,"clay");
        slab(u0-.54,u0+.55,v0+.45,v1-.45,z,z+.54,"wood");
        slab(u0+.35,u1-.35,v0-.56,v0+.56,z,z+.55,"clay");
        slab(u0+.35,u1-.35,v1-.56,v1+.56,z,z+.55,"wood");
      }
      if(alongV) {
        for(const v of [v0-.8,v1+.8]) {
          trim([u0-.95,v,eave],[axU,v,ridge],.82,"foam");
          trim([u1+.95,v,eave],[axU,v,ridge],.82,"foam");
          trim([axU,v,ridge-2.4],[axU,v,ridge],.6,"foam");
        }
      } else {
        for(const u of [u0-.85,u1+.85]) {
          trim([u,v0-.8,eave],[u,axV,ridge],.77,"foam");
          trim([u,v1+.8,eave],[u,axV,ridge],.77,"foam");
        }
      }
    }

    function eastPane(u,v,w,z,h,door=false) {
      slab(u-w/2,u+w/2,v-1.95,v+1.28,z,z+h,"foam");
      slab(u-w*.36,u+w*.36,v-2.35,v+1.35,z+1.03,z+h-1.02,door?"wood":"ink");
      if(!door) slab(u-w*.36,u+w*.36,v-2.44,v+.61,z+h*.51-.36,z+h*.51+.36,"foam");
    }
    function southPane(u,v,w,z,h,door=false) {
      slab(u-.84,u+1.99,v-w/2,v+w/2,z,z+h,"foam");
      slab(u-.5,u+2.39,v-w*.35,v+w*.35,z+1.05,z+h-1.05,door?"wood":"ink");
      if(!door) slab(u+.41,u+2.5,v-w*.35,v+w*.35,z+h*.52-.42,z+h*.52+.42,"foam");
    }

    slab(-73,-55,39,109,-10,-.25,"deep",.8);
    slab(-73,-35,105,144,-10,-.25,"deep",.7);
    // The narrow end on the road retains the display panes and a dark recessed entrance.
    gable(-74,-55,39,113,0,18.2,26.2,true);
    for(const u of [-70.3,-58.6]) eastPane(u,39,6.5,1.86,9.2);
    eastPane(-64.6,39,4.5,0,11.4,true);
    for(const u of [-69.4,-64.5,-59.5]) eastPane(u,39,3.25,17.9,3.12);
    for(const [v,z] of [[51,4.3],[65,4.5],[80,4.4],[95,5.1]]) southPane(-55,v,5.65,z,7.8);
    gable(-76,-36,105,145,0,15.4,23.5,false);
    for(const v of [111.2,139.1]) southPane(-36,v,5,5.5,6.55);
    southPane(-36,125.2,8.25,2.8,10.65,true);
    for(const [u,z] of [[-66,3.45],[-56,3.45],[-46,4.35]]) {
      slab(u-2.55,u+2.55,143.6,146.1,z,z+5.8,"foam");
      slab(u-1.48,u+1.48,144.5,146.22,z+1.05,z+4.8,"ink");
    }

    // 郵便局口の小切妻と配達口の踊り場、地面へ戻る短い踏面。
    gable(-49,-40,99.5,107.5,2,12.3,16.15,true);
    eastPane(-44.4,99.55,5.9,2.15,8.35,true);
    slab(-50.4,-39.1,94.5,102.65,1.15,2.95,"tan");
    slab(-50.4,-39.1,92.45,95.4,.0,1.6,"wood");
    for(const u of [-49.4,-40.1]) {
      trim([u,95.2,1.6],[u,100.8,6.3],.61,"red");
      trim([u,95.2,1.45],[u,95.2,4.25],.63,"red");
      trim([u,100.5,2.65],[u,100.5,6.55],.62,"red");
    }
    add("総合商店・倉庫・郵便局の連結棟",town,
      [[center[0],center[1],scale,heading,undefined,1,center[2]]],siding,false,{radius:42,height:35});

    return {assets,props};
  })();

  const alaskaDairy = (() => {
    const assets=[], props=[], heading=309, label="旧馬車道の旧乳牛舎";
    const colors={
      red:["#672f2a","#91483d","#ad6250"], plum:["#492e2b","#5f3831","#793b33"],
      wood:["#5f4b39","#856749","#a58363"], ash:["#777773","#96958d","#b2ad9d"],
      iv:["#b7b2a5","#d7d0ba","#efe6cc"], slate:["#535351","#676761","#838178"],
      ink:["#312d30","#423938","#68504b"], ice:["#566066","#748081","#a5a69b"],
      tea:["#725942","#987c56","#bda16d"],
    };
    const parts=[];
    const b=(x,y,z,w,d,h,mat,r=0)=>parts.push(`b ${x} ${y} ${z} ${w} ${d} ${h} ${r} ${mat}`);
    const l=(x,y,z,X,Y,Z,r,mat)=>parts.push(`l ${x} ${y} ${z} ${X} ${Y} ${Z} ${r} ${mat}`);
    const side=15, eave=11, ridge=22, half=21.5;
    b(0,0,1.2,side,half,1.2,"plum");
    b(0,0,6.7,side,half,5.5,"red");
    for(let z=eave;z<=ridge;z++){
      const width=(side+.55)*(ridge+1-z)/(ridge+1-eave);
      b(0,0,z,width,half,.55,"red");
    }
    for(let x=-16;x<=16;x++){
      const z=23.5-Math.abs(x)*.74;
      b(x,0,z,.65,half+1.55,1.47,x%4===0?"slate":"ash");
    }
    for(const x of [-side,side]){
      b(x,0,6, .4,half,.45,"plum");
      b(x,0,10.15,.48,half,.51,"iv");
      for(let z=3.5;z<10;z+=2) b(x,0,z,.38,half,.29,"plum");
    }
    for(const y of [-half-.42,half+.42]){
      l(-side-.9,y,11.25,0,y,22.9,.78,"iv");
      l(0,y,22.9,side+.9,y,11.25,.78,"iv");
      for(const x of [-side+.4,side-.4])b(x,y,6.2,.56,.51,4.92,"iv");
    }
    function window(x,z){
      b(x,-half-.3,z,1.95,.6,2.17,"iv");
      b(x,-half-.92,z,1.38,.32,1.55,"ice");
      b(x,-half-1.17,z,.27,.26,1.58,"iv");
      b(x,-half-1.17,z,1.33,.26,.28,"iv");
    }
    window(-4.3,15);window(4,15);window(-10.2,7.3);window(10.5,7.3);
    b(0,-half-.4,4.25,4.92,.62,4.23,"iv");
    b(0,-half-1,4.23,4.26,.51,3.65,"plum");
    for(const x of [-2.8,0,2.8]) {
      b(x,-half-1.44,4.58,.4,.33,3.2,"iv");
      b(x+.9,-half-1.8,4.46,.67,.28,1.25,"red");
    }
    b(0,-half-1.44,6.6,4.15,.5,.48,"iv");
    b(0,-half-2,1,5,1.45,.55,"wood");
    for(const x of [-1,1]) for(const y of [-12,-6,0,6,12]){
      b(x*(side+.34),y,6.5,.59,1.61,1.96,"iv");
      b(x*(side+.95),y,6.5,.39,1.04,1.36,"ice");
    }
    // The smaller dormer and landing stand on the wagon-road side of the barn.
    b(8.2,1.8,14,7.2,6.5,3.5,"red");
    for(let z=17;z<=21;z++){
      const d=6.7-(z-17)*1.43;
      b(8.6,1.8,z,9,d,.6,"red");
    }
    for(let y=-6;y<=10;y++){
      const z=22.9-Math.abs(y-1.8)*.76;
      b(9.3,y,z,9.45,.65,1.27,y%3===0?"slate":"ash");
    }
    l(18,-6,17,18,1.8,22,.65,"iv");l(18,1.8,22,18,9.1,17,.65,"iv");
    b(17.6,1.8,14.2,.53,2.64,2.6,"iv");
    b(18.2,1.8,14.2,.39,2.03,2.09,"ink");
    b(18,1.7,11.15,4.9,5.85,.74,"wood");
    for(const y of [-3.8,7.4])for(const x of [14.2,22.5])b(x,y,6.25,.63,.72,6.25,"wood");
    for(const y of [-3.8,7.4]){
      l(14.6,y,13.65,22.9,y,13.65,.57,"wood");
      l(22.9,y,11.44,22.9,y,14.1,.68,"wood");
    }
    l(22.9,-3.8,13.65,22.9,7.4,13.65,.55,"wood");
    b(0,-5.5,23.5,2.1,2.2,1.9,"red");
    b(0,-5.5,24.4,2.64,2.84,.73,"ash");
    l(-2.3,-5.5,24.7,0,-5.5,26.3,1.13,"ash");
    l(0,-5.5,26.3,2.3,-5.5,24.7,1.13,"ash");
    assets.push({label,parts,colors,surface:false,bounds:{radius:29,height:30}});
    props.push({label,at:[[496,370,1.52,heading,null,1,-21]]});

    function scenery(label,recipe,at){
      assets.push({label,parts:recipe,colors,surface:true});
      props.push({label,at});
    }
    scenery("旧馬車道の腰掛け",[
      "b -3.25 0 1.25 1.35 2.1 1.25 0 plum","b 3.25 0 1.25 1.35 2.1 1.25 0 plum",
      "b 0 0 2.7 5.1 1.55 .56 .26 wood",
    ],[[445,385,.95,heading+12]]);
    scenery("旧道脇の砂利と石",[
      "e 0 0 .7 2.65 1.5 1.6 slate","e 3.1 .8 .5 1.06 1.2 1.1 ash",
    ],[[466,399,1.25,heading+30],[493,399,.96,heading+145],[521,400,1.35,heading+50]]);

    const shuttle=[
      "b 0 0 4.4 4.95 11.65 2.3 .5 iv","b 0 -1.5 8.2 4.74 8.36 2.85 .46 iv",
      "b 0 -.9 5.5 5.06 10.32 .56 .1 tea","b 0 6.84 8.22 4.13 .41 1.56 .2 ice",
      "b 0 -9.8 8.29 4.1 .56 1.61 .2 ice","b 0 11.62 4.02 4.72 .55 .61 .24 ash",
    ];
    for(const x of [-1,1]){
      for(const y of [-6.7,6.9]) shuttle.push(`b ${x*4.04} ${y} 1.25 1.38 1.95 1.26 0 ink`);
      for(const y of [-6.68,-2.16,2.36]) shuttle.push(`b ${x*4.86} ${y} 8.45 .38 1.68 1.37 .14 ice`);
      shuttle.push(`b ${x*2.8} -11.77 4.8 .86 .42 .56 .15 red`);
    }
    scenery("転回場で待つシャトルの車両",shuttle,[[488,228,1.12,heading+31]]);
    scenery("転回場の低い案内板",[
      "b -2.6 0 2.6 .58 .65 2.6 0 wood","b 2.6 0 2.6 .58 .65 2.6 0 wood",
      "b 0 0 5.15 3.9 .64 1.95 .25 ink","b .22 .74 5.22 3.28 .61 1.38 .17 iv",
      "l -.82 1.36 5.08 1.7 1.36 5.08 .36 tea",
    ],[[430,223,1,heading+11]]);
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



  const parts=[alaskaTerrain,alaskaGlacier,alaskaMill,alaskaWalk,alaskaDairy];
  const terrain=alaskaTerrain.terrain;
  const assets=parts.flatMap(section=>section.assets ?? []);
  const props=parts.flatMap(section=>section.props ?? []);

  registerRegionalField({
    country:"usa",id:2,key:"alaska",place:"アラスカ州",name:"ケネコット銅鉱山町と氷河の谷",
    site:"ランゲル＝セント・イライアス国立公園、ケネコット鉱山町",landmark:"旧ブラックバーン校の南南東の戸",
    description:"赤い板張りの旧校から、段丘を走る砂利道へ出る。ナショナル・クリークの先に選鉱場が山腹を登り、低い谷側には四本煙突の発電所がある。谷を望む高架板道はシャトルの転回場へ続き、その下の旧馬車道に乳牛舎が残る。谷底に近いケニコット氷河は岩屑に覆われている。砂利道の幅と施設間の距離は戦場に合わせて調整した。",
    sources:[
      ["国立公園局・旧校を使う案内所","https://www.nps.gov/wrst/planyourvisit/kennecott-visitor-center.htm"],
      ["案内所の南北の切妻","https://www.recreation.gov/camping/poi/259295"],
      ["国立公園局・鉱山町と谷の案内図","https://www.nps.gov/wrst/planyourvisit/upload/Kennecott-Unigrid-Brochure-508.pdf#page=2"],
      ["国立公園局・板道から転回場への接続","https://www.nps.gov/wrst/learn/management/upload/KOP-Superintendents-Letter_Action-Items_6_01_2023_508.pdf#page=17"],
      ["国立公園局・鉱山町のシャトル乗降場","https://www.nps.gov/wrst/getinvolved/upload/KENNECOTT-OPERATIONS-PLAN.pdf#page=9"],
      ["国立公園局・旧乳牛舎","https://www.nps.gov/media/photo/gallery-item.htm?gid=CB495879-A397-AAF7-F750447124CE03ED&id=68DDFB99-B465-889A-208F1AB69BE62678"],
      ["国立公園局・選鉱場と山の展望","https://www.nps.gov/media/webcam/view.htm?id=51F606E1-BAF1-472B-2BC7D21ED4CDA08E"],
      ["アラスカ州・氷河と段丘の標高","https://geoportal.alaska.gov/arcgis/rest/services/Alaska_IFSAR_DTM/ImageServer"],
    ],
    terrain,fort:alaskaSchool.parts,fortScale:alaskaSchool.unit,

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
        drawEnemyFort:alaskaSchool.stamp(renderer,art.camera,palette),
      };
    },
  });

})();
