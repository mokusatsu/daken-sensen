"use strict";

(() => {
  const heading = 309;
  const box = (x,y,z,rx,ry,rz,material,round=0) => `b ${x} ${y} ${z} ${rx} ${ry} ${rz} ${round} ${material}`;
  const oval = (x,y,z,rx,ry,rz,material) => `e ${x} ${y} ${z} ${rx} ${ry} ${rz} ${material}`;
  const rod = (x,y,z,a,b,c,r,material) => `l ${x} ${y} ${z} ${a} ${b} ${c} ${r} ${material}`;
  const fortScale = 2.25;
  const sill = 76, pivot = [-9,12];
  const walls = {
    iv:["#b0ad9d","#dedbd0","#faf6e9"], foam:["#c8c4b4","#e9e5d7","#fffbee"],
    ash:["#7f8178","#b6b4a6","#d3d0be"], steel:["#565d59","#86918a","#b6bdb0"],
    ink:["#272b2d","#414747","#666861"], deep:["#28252a","#45423f","#605a4f"],
    wood:["#423731","#645046","#946b52"], tea:["#5b443c","#7c5a48","#a07757"],
    tan:["#6b5a49","#a38b6c","#cfba94"], sea:["#3e5b54","#648a7b","#9ab6a3"],
    ice:["#738a83","#a5b4a7","#c2cfbf"], gold:["#73644e","#a39273","#cebd91"],
  };

  function observatory() {
    const parts = [];
    const round = (x) => Number(x.toFixed(4));
    const local = (u,v,z) => [(pivot[1]-v)/fortScale,(u-pivot[0])/fortScale,z/fortScale].map(round);
    const wall = (u0,u1,v0,v1,z0,z1,mat,bevel=0) => parts.push(box(
      ...local((u0+u1)/2,(v0+v1)/2,(z0+z1)/2),
      ...[(v1-v0)/2,(u1-u0)/2,(z1-z0)/2].map(n=>round(n/fortScale)),mat,round(bevel/fortScale)));
    const bar = (a,b,r,mat) => parts.push(rod(...local(...a),...local(...b),round(r/fortScale),mat));
    const ring = (u,v,z0,z1,r0,r1,depth,mat) => parts.push(`t ${local(u,v,z0).join(" ")} ${[
      (z1-z0)/fortScale,r0/fortScale,r1/fortScale,depth].map(round).join(" ")} ${mat}`);
    const radians = d => d*Math.PI/180;
    const arc = (u,v,r,degrees,z,stretch=1) => [u+r*stretch*Math.cos(radians(degrees)),v+r*Math.sin(radians(degrees)),z];

    function dome(u,v,z,rise,radius,depth,material,seam) {
      const angles = [0,11,24,38,51,63,73,83,90];
      const cross = (a,d) => arc(u,v,radius*Math.cos(radians(d)),a,z+rise*Math.sin(radians(d)),depth);
      for(let i=1;i<angles.length;i++) {
        const a=radians(angles[i-1]), b=radians(angles[i]);
        ring(u,v,z+rise*Math.sin(a)-.16,z+rise*Math.sin(b)+.20,radius*Math.cos(a),radius*Math.cos(b),depth,material);
      }
      for(let a=20;a<360;a+=45) {
        for(let i=1;i<angles.length-2;i++) bar(cross(a,angles[i-1]),cross(a,angles[i]),1.13,seam);
      }
    }

    // 南のプラネタリウム、柱のある円筒、アーチの下を回る展望歩道。
    const hallU=-58, center=12;
    ring(hallU,center,0,6,47,47,.96,"ash");
    ring(hallU,center,2,33,43,43,.96,"iv");
    for(let turn=62;turn<=300;turn+=26) {
      const p=arc(hallU,center,43,turn,4,.96);
      wall(p[0]-2.05,p[0]+2.05,p[1]-2.05,p[1]+2.05,4,29.7,"foam",.8);
    }
    ring(hallU,center,30,36,45,45,.96,"foam");
    ring(hallU,center,35,40.7,45,43,.96,"deep");
    dome(hallU,center,40,37,44.5,.96,"wood","tea");
    for(let i=0;i<7;i++) {
      const a=76+26*i;
      const p=arc(hallU,center,48,a,2,.96);
      const q=arc(hallU,center,48,a+26,2,.96);
      bar(p,q,2.0,"ash");
      bar(p,[p[0],p[1],9],1.58,"foam");
    }

    // 北の両翼、Zeiss と Coelostat。端のドームはいずれも下の壁が丸く続く。
    wall(-21,56,-98,122,0,34.3,"iv",1.5);
    wall(-25,58,-101,125,32.1,36.3,"foam");
    wall(-24,57,-101,125,29.5,32,"ash");
    for(const [v,turn] of [[-99,-1],[123,1]]) {
      ring(17,v,0,6,29,29,1.27,"ash");
      ring(17,v,4,33,27,27,1.25,"iv");
      ring(17,v,31,37,28,28,1.25,"foam");
      ring(17,v,35.5,41.9,22.5,18,1.06,"deep");
      dome(17,v,41,16.4,17.6,1.06,"wood","tea");
      const centerLine=v+2.2*turn;
      for(const [u0,u1,z0,z1] of [[34,29,44,51],[29,23,51,55.5],[23,16,55.5,57]]) {
        bar([u0,centerLine,z0],[u1,centerLine,z1],2,"deep");
        bar([u0,centerLine+3.1,z0],[u1,centerLine+3.1,z1],.95,"tan");
      }
      for(let i=0;i<8;i++) {
        const a=(turn>0?7:187)+i*19, z=2+i*1.7;
        const p=arc(17,v,30.8,a,z,1.22), q=arc(17,v,30.8,a+20,z,1.22);
        bar(p,q,2.3,"ash");
        bar([p[0],p[1],z+3.5],[q[0],q[1],z+4.5],1.0,"foam");
      }
    }
    for(const v of [-79,-62,-45,-28,52,68,84,100]) {
      wall(54,58.8,v-3.5,v+3.5,6,25,"ash");
      wall(56.2,59,v-2.25,v+2.25,8.3,23.1,"steel");
      wall(58,60.1,v-1.15,v+.6,8.6,22.7,"ink");
      wall(58.2,61.1,v-4.3,v+4.3,5,7.4,"foam");
    }
    for(const [v,uStart,uEnd] of [[144,.2,24],[-121,1,24]]) {
      for(let u=uStart;u<=uEnd;u+=10.5) {
        wall(u-2.3,u+2.3,v-1.35,v+1.35,8.5,21.7,"steel");
        wall(u-.68,u+.7,v-1.63,v+1.63,10,19.4,"ink");
      }
    }

    // 白い矩形の額縁とブロンズの四つの戸葉。西端だけを出撃口に開く。
    wall(-21,59,-25,48,0,46.8,"iv",1.7);
    wall(-26,63,-29,52,44,49,"foam");
    wall(-25,64,-27,51,41.7,44.1,"ash");
    // 正八角形の立上がりに、緑青の浅い銅屋根が載る。
    const rotundaU = 13;
    const cut = Math.SQRT2-1;
    function octagonalCourse(z0,z1,radius,material) {
      for(let dv=-radius;dv<radius;dv+=fortScale) {
        const edge = Math.min(dv+fortScale,radius);
        const du = Math.min(radius,radius*(1+cut)-Math.abs((dv+edge)/2));
        wall(rotundaU-du,rotundaU+du,center+dv,center+edge,z0,z1,material);
      }
    }
    octagonalCourse(46.8,48.7,24.2,"ash");
    octagonalCourse(48.6,53.1,23.7,"sea");
    octagonalCourse(52.8,54.4,24.5,"ice");
    for(const [z0,z1,radius] of [[54.1,56.2,23],[56.1,58.4,20.4],[58.2,60.5,16],[60.1,61.6,9.8]]) {
      octagonalCourse(z0,z1,radius,"sea");
    }
    for(let i=0;i<8;i++) {
      const angle=(i+.5)*Math.PI/4, u=Math.cos(angle), v=Math.sin(angle);
      bar([rotundaU+u*24.7,center+v*24.7,54.4],[rotundaU+u*15,center+v*15,59],.82,"ice");
    }
    wall(56,67,-20,44,0,49.4,"iv");
    wall(64,71,-12,36,0,51.3,"foam");
    wall(68,72,-7.8,31.8,0,47.1,"ash");
    wall(67,72.7,-5.9,29.9,0,44.7,"ink");
    wall(62,66,-3.95,3.95,0,22.1,"deep");
    wall(67,74.8,-4,4,0,21.9,"void");
    wall(68.9,72.7,4.2,27.5,2.4,20.2,"steel");
    wall(69,72.7,-4.7,28.65,22.25,42.9,"steel");
    for(const v of [-4.75,4.5,12.7,20.8,29]) {
      wall(71,74.1,v-1.15,v+1.15,0,44.2,"gold");
    }
    for(const z of [21.6,29.2,36.3,43.8]) wall(71.1,74,-6.45,30.5,z-1.07,z+1.13,"gold");
    for(const v of [0,8.6,16.8,25]) {
      bar([72.4,v-2.7,26],[72.4,v,29.8],1.06,"ice");
      bar([72.4,v,29.8],[72.4,v+2.8,26.1],1.05,"tan");
      bar([72.5,v-2.1,38.8],[72.5,v+2.5,38.8],1.06,"ice");
    }
    for(const v of [-11.8,35.8]) {
      wall(67,72.6,v-1.6,v+1.6,1.2,49.8,"foam");
      wall(68,72.7,v-2.2,v+2.1,44.9,48.4,"ash");
    }
    wall(67,73,-13.4,37.4,47.7,50.4,"foam");
    for(const v of [-46,-37,-29,51,59,67]) {
      wall(56,62,v,v+4,28,30.1,"ash");
      wall(56,62,v+3.2,v+5.2,28,33.3,"ash");
    }
    for(const v of [-14,-10,-6,-2,2,7,12,16,20,24,29,34,38]) wall(65,68,v-1.3,v+1.35,51.2,53.5,"ash");
    wall(65,72,-15,-4,-2.1,.6,"foam",.35);
    wall(65,72,4,40,-2.1,.6,"foam",.35);
    return parts;
  }

  const fort = observatory();

  function packColor(hex) {
    const rgb = Number.parseInt(hex.slice(1),16);
    return (0xff000000|((rgb&255)<<16)|(rgb&0xff00)|(rgb>>>16))>>>0;
  }

  function colorTable(renderer,materials) {
    const colors = [0];
    for(const [name,tones] of Object.entries(materials)) {
      const light = Math.max(...renderer.sculpt(box(0,0,1,1,1,1,name)).data);
      tones.forEach((color,tone) => { colors[light-2+tone] = packColor(color); });
    }
    return colors;
  }

  function fortStamp(renderer,camera) {
    const angle = camera.heading*Math.PI/180;
    const offsetU = pivot[0]-sill-2.8, offsetV=pivot[1];
    const x0 = -offsetU*Math.sin(angle)-offsetV*Math.cos(angle);
    const y0 = (offsetU*Math.cos(angle)-offsetV*Math.sin(angle))*camera.pitch;
    const volume = renderer.sculpt(fort.join(";"),1,1,{radius:66,height:42});
    const canvas = document.createElement("canvas");
    renderer.drawStack(canvas,{...volume,pixelColors:colorTable(renderer,walls)},camera.heading);
    return (ctx,x,y,scale) => {
      const dot = fortScale*scale;
      ctx.drawImage(canvas,Math.round(x+x0*scale-volume.frameHalf*dot),Math.round(y+y0*scale-volume.floor*dot),
        Math.round(canvas.width*dot),Math.round(canvas.height*dot));
    };
  }

  function californiaTerrain() {
    const half=374, width=2*half+1, area=width*width;
    const grid={...createFieldTerrainGrid(),half,width,area}, {cell,ramp,noise,hash,clamp}=grid;
    const camera=battleArt.camera, yaw=camera.heading*Math.PI/180;
    const sin=Math.sin(yaw), cos=Math.cos(yaw), court=81;
    const colors={
      dust:"#b5a075", shoulder:"#a59063", mineral:"#c4ae85", gravel:"#aa9875",
      sageSlope:"#9b986b", scrub:"#898d63", chaparral:"#747d57", gully:"#92805d",
      grass:"#90975c", lawn:"#9da16a", dryLawn:"#aaa773", grassEdge:"#aaa37d",
      plaza:"#d0c4ae", plazaJoint:"#b9ac97", walk:"#c8bca6", walkEdge:"#b2a48b",
      terraPave:"#c9b99d", terreEdge:"#a48f72", bronze:"#9d8b6e", solarPin:"#877d68",
      stairTread:"#d5c8b2", stairRiser:"#ae9f89", landing:"#c5b79f",
      road:"#656765", parking:"#6d6e6b", roadEdge:"#8a8374", roadWhite:"#d3cdbc",
      roadYellow:"#ad9568", island:"#8f9365", trailDirt:"#d7bb8c", trailEdge:"#ab9269",
    };
    const walkableMaterials=["ground","grass","lawn","dryLawn","grassEdge","plaza","plazaJoint","walk","walkEdge",
      "terraPave","terreEdge","bronze","solarPin","stairTread","stairRiser","landing","road","parking","roadEdge",
      "roadWhite","roadYellow","trailDirt","trailEdge"];
    const mix=(a,b,t)=>a+(b-a)*t;
    const ease=t=>{ t=clamp(t,0,1); return t*t*(3-2*t); };
    const mod=(a,b)=>((a%b)+b)%b;

    // 3DEP heights compressed in world coordinates, at 77-unit spacing on both axes.
    const relief = [
      [-151,-146,-138,-132,-129,-127,-117,-107,-100,-100,-114,-120,-126,-129,-130,-129,-126,-192,-186,-214,-259,-263,-271,-287,-322,-336,-329,-301,-298,-305,-311,-327,-366,-356,-353],
      [-150,-144,-140,-137,-135,-128,-120,-115,-113,-108,-105,-112,-118,-125,-124,-120,-117,-186,-179,-198,-262,-265,-267,-291,-320,-300,-304,-288,-284,-291,-307,-319,-362,-349,-360],
      [-155,-148,-144,-142,-135,-131,-126,-122,-120,-114,-103,-99,-110,-115,-115,-111,-105,-164,-163,-188,-253,-257,-263,-285,-292,-284,-276,-278,-279,-289,-303,-322,-348,-343,-343],
      [-155,-154,-149,-142,-140,-137,-132,-129,-125,-119,-112,-105,-97,-102,-99,-94,-89,-141,-140,-178,-252,-256,-258,-270,-283,-275,-271,-259,-268,-274,-299,-327,-341,-342,-330],
      [-148,-152,-151,-144,-142,-141,-136,-136,-130,-124,-119,-113,-102,-88,-79,-73,-69,-119,-117,-154,-249,-255,-247,-257,-262,-266,-257,-251,-264,-269,-297,-322,-338,-341,-329],
      [-146,-148,-149,-150,-149,-147,-144,-139,-135,-129,-123,-116,-105,-94,-83,-73,-64,-105,-101,-130,-232,-237,-234,-252,-254,-250,-251,-252,-258,-285,-301,-319,-337,-333,-332],
      [-138,-143,-146,-144,-141,-139,-136,-133,-134,-125,-122,-117,-110,-98,-88,-76,-66,-109,-103,-110,-220,-216,-219,-236,-241,-238,-235,-240,-266,-289,-313,-328,-329,-331,-334],
      [-133,-136,-136,-143,-135,-134,-129,-126,-127,-122,-119,-116,-114,-102,-90,-79,-69,-117,-106,-106,-207,-205,-202,-212,-219,-222,-232,-250,-285,-302,-321,-322,-320,-318,-328],
      [-126,-128,-130,-137,-136,-131,-126,-115,-117,-113,-107,-104,-94,-90,-85,-83,-73,-124,-114,-104,-163,-177,-176,-189,-208,-228,-244,-268,-281,-293,-297,-299,-319,-297,-296],
      [-114,-120,-127,-133,-133,-127,-121,-113,-100,-102,-88,-86,-74,-70,-67,-63,-61,-108,-96,-113,-128,-145,-158,-186,-212,-231,-236,-247,-269,-294,-274,-293,-296,-282,-276],
      [-114,-114,-120,-124,-128,-127,-119,-107,-86,-68,-59,-50,-46,-37,-36,-32,-30,-54,-50,-92,-116,-126,-142,-159,-174,-193,-213,-234,-260,-256,-261,-254,-257,-249,-227],
      [-132,-126,-119,-113,-114,-117,-114,-112,-92,-69,-51,-27,-20,-9,-2,1,0,0,0,-4,-29,-34,-65,-82,-101,-120,-138,-157,-172,-172,-189,-200,-210,-207,-233],
      [-146,-136,-127,-121,-113,-102,-99,-93,-73,-57,-45,-39,-26,-6,2,2,2,3,3,3,4,3,-13,-33,-55,-77,-89,-88,-101,-115,-131,-127,-148,-170,-157],
      [-147,-139,-131,-124,-116,-103,-88,-81,-65,-55,-60,-50,-26,-8,2,2,2,3,3,3,2,0,-15,-27,-33,-40,-46,-53,-57,-63,-94,-104,-109,-123,-120],
      [-147,-139,-131,-125,-116,-103,-88,-79,-64,-56,-62,-52,-27,-9,2,2,2,3,3,3,2,0,-18,-30,-35,-41,-47,-53,-58,-62,-94,-104,-107,-122,-118],
      [-147,-139,-131,-125,-116,-103,-87,-79,-64,-57,-64,-52,-27,-10,2,2,2,3,3,2,2,-2,-20,-32,-37,-43,-47,-53,-59,-60,-94,-104,-105,-120,-116],
      [-147,-140,-132,-125,-117,-104,-87,-77,-63,-59,-66,-54,-28,-10,2,2,2,3,3,2,2,-2,-23,-36,-39,-44,-49,-55,-60,-60,-94,-104,-104,-118,-116],
      [-147,-140,-133,-125,-116,-104,-87,-76,-63,-60,-67,-54,-29,-10,2,2,2,3,3,2,2,-4,-24,-38,-42,-47,-50,-58,-62,-60,-94,-104,-104,-116,-113],
      [-147,-141,-133,-125,-117,-105,-87,-75,-62,-62,-68,-55,-29,-11,1,2,2,2,2,2,2,-6,-27,-41,-45,-48,-53,-59,-63,-62,-94,-104,-103,-115,-112],
      [-147,-141,-133,-125,-117,-106,-87,-74,-62,-63,-69,-54,-30,-11,0,2,1,2,2,2,2,-14,-28,-43,-48,-51,-55,-62,-66,-62,-94,-103,-104,-113,-111],
      [-147,-141,-132,-125,-117,-106,-87,-74,-62,-65,-71,-54,-30,-12,-1,2,1,2,2,2,2,-16,-31,-47,-50,-55,-58,-63,-67,-62,-94,-103,-104,-112,-111],
      [-147,-141,-132,-125,-118,-107,-88,-73,-63,-67,-73,-54,-30,-12,0,2,1,2,2,2,2,-16,-32,-49,-54,-57,-60,-66,-70,-64,-93,-103,-104,-110,-111],
      [-147,-140,-132,-125,-118,-108,-89,-73,-63,-69,-73,-54,-30,-12,0,2,1,2,2,2,2,-16,-33,-54,-56,-61,-63,-68,-71,-65,-93,-103,-104,-108,-111],
      [-146,-140,-133,-125,-119,-110,-91,-73,-67,-73,-76,-53,-29,-11,-2,2,1,2,2,2,2,-16,-36,-62,-63,-69,-71,-74,-78,-69,-94,-103,-104,-102,-112],
      [-146,-142,-136,-127,-121,-113,-97,-77,-72,-78,-80,-55,-27,-11,-4,1,1,2,2,2,2,-16,-39,-71,-76,-81,-83,-85,-89,-78,-93,-103,-103,-94,-115],
      [-146,-143,-136,-129,-123,-117,-99,-81,-78,-85,-79,-54,-28,-14,-7,1,1,2,2,2,2,-16,-43,-80,-89,-94,-96,-97,-100,-87,-90,-103,-103,-92,-118],
      [-139,-143,-141,-138,-137,-131,-117,-107,-110,-106,-80,-63,-51,-36,-23,-8,0,0,1,1,1,-12,-39,-72,-95,-116,-126,-133,-138,-131,-128,-136,-125,-114,-125],
      [-121,-120,-116,-118,-123,-130,-125,-113,-95,-79,-59,-48,-28,-20,-9,0,-1,-1,-7,-8,-13,-39,-68,-103,-117,-126,-132,-140,-147,-154,-160,-167,-170,-171,-177],
      [-112,-111,-110,-109,-113,-124,-127,-124,-103,-79,-58,-45,-30,-19,-6,-1,-1,-2,-7,-12,-14,-36,-59,-87,-107,-118,-126,-126,-135,-136,-153,-169,-175,-182,-188],
      [-109,-105,-106,-104,-111,-119,-120,-124,-108,-86,-68,-58,-41,-23,-9,-1,-1,-2,-2,-13,-15,-22,-45,-70,-89,-113,-115,-116,-125,-131,-158,-167,-176,-182,-188],
      [-107,-99,-101,-96,-102,-113,-113,-123,-114,-94,-81,-71,-46,-26,-11,-1,-1,-2,-2,-11,-15,-18,-29,-60,-85,-108,-100,-104,-113,-130,-155,-156,-175,-183,-189],
      [-99,-89,-89,-84,-93,-95,-101,-120,-118,-110,-95,-67,-40,-23,-13,-2,-1,-3,-3,-3,-3,-14,-21,-42,-69,-77,-71,-84,-113,-132,-138,-147,-173,-182,-190],
      [-78,-76,-75,-69,-80,-80,-87,-108,-116,-105,-87,-62,-50,-35,-22,-8,-2,-3,-4,-3,-3,-3,-19,-26,-38,-46,-64,-90,-118,-122,-125,-145,-162,-172,-184],
      [-83,-71,-69,-67,-65,-64,-82,-85,-111,-112,-98,-79,-59,-40,-24,-6,-2,-4,-4,-4,-4,-4,-4,-30,-20,-36,-62,-81,-94,-110,-115,-134,-150,-162,-171],
      [-93,-87,-84,-78,-62,-54,-64,-77,-103,-105,-82,-68,-48,-31,-18,-3,-3,-5,-5,-5,-5,-4,-4,-33,-31,-33,-40,-51,-70,-90,-112,-126,-142,-155,-166]
    ];
    function naturalHeight(u,v) {
      const row=clamp((u+809)/77,0,34), col=clamp((v+1309)/77,0,34);
      const i=Math.min(33,Math.floor(row)), j=Math.min(33,Math.floor(col));
      return mix(mix(relief[i][j],relief[i+1][j],row-i),mix(relief[i][j+1],relief[i+1][j+1],row-i),col-j);
    }

    function smoothPath(points,interval=19) {
      const result=[points[0]];
      for(let i=0;i<points.length-1;i++) {
        const a=points[Math.max(0,i-1)], b=points[i], c=points[i+1], d=points[Math.min(points.length-1,i+2)];
        const steps=Math.ceil(Math.hypot(c[0]-b[0],c[1]-b[1])/interval);
        for(let j=1;j<=steps;j++) {
          const t=j/steps;
          const cubic=k=>b[k]+.5*t*(c[k]-a[k]+t*(2*a[k]-5*b[k]+4*c[k]-d[k]+t*(-a[k]+3*b[k]-3*c[k]+d[k])));
          result.push([cubic(0),cubic(1),mix(b[2],c[2],t)]);
        }
      }
      return result;
    }

    function nearestPath(points) {
      const segments=points.slice(1).map(([x,y,z],i)=>{
        const [a,b,h]=points[i], du=x-a, dv=y-b;
        return {a,b,h,du,dv,dz:z-h,inv:1/(du*du+dv*dv)};
      });
      return (u,v)=>{
        let closest=Infinity, level=0;
        for(const {a,b,h,du,dv,dz,inv} of segments) {
          const x=u-a, y=v-b, t=clamp((x*du+y*dv)*inv,0,1);
          const distance=(x-t*du)**2+(y-t*dv)**2;
          if(distance>=closest) continue;
          closest=distance; level=h+dz*t;
        }
        return {distance:Math.sqrt(closest),level};
      };
    }

    const features=[];
    function patch(material,points,level=null,edge=5) {
      features.push({shape:"area",material,points,level,edge});
    }
    function centerLine(material,points,halfWidth,edge,level=null) {
      features.push({shape:"line",material,points,width:halfWidth,edge,level});
    }
    function road(material,anchors,halfWidth,edgeMaterial,apron=12) {
      const points=smoothPath(anchors), nearest=nearestPath(points), level=(u,v)=>nearest(u,v).level;
      if(apron)features.push({shape:"ridge",material:null,points,width:halfWidth+apron,level});
      if(edgeMaterial)centerLine(edgeMaterial,points,halfWidth+4,2.3,level);
      centerLine(material,points,halfWidth,2.6,level);
      return points;
    }
    const ellipse=(u,v,a,b)=>Array.from({length:32},(_,i)=>[u+a*Math.cos(i*Math.PI/16),v+b*Math.sin(i*Math.PI/16)]);

    // Lawn, solar-system plaza and the paired paths on the summit of the ridge.
    patch(null,[[-254,-124],[-173,-253],[-32,-320],[689,-304],[1034,-260],[1214,-154],
      [1271,140],[1152,224],[856,249],[308,251],[-49,269],[-164,192],[-254,107]],0,125);
    patch("plaza",[[-136,-150],[-81,-194],[51,-241],[169,-252],[226,-235],[227,249],
      [145,259],[59,229],[-71,190],[-136,115]],0,6);
    patch("terraPave",[[-141,-141],[-42,-187],[34,-183],[50,175],[-23,188],[-113,148],[-146,103]],0,7);
    patch("walk",[[177,-222],[232,-246],[869,-247],[1038,-217],[1130,-164],[1174,-79],
      [1177,123],[1098,181],[932,232],[238,224],[187,183]],0,5);

    const lawns=[
      [[231,-220],[331,-249],[811,-242],[1007,-218],[1090,-179],[1040,-148],[245,-157],[223,-180]],
      [[219,-132],[244,-152],[820,-146],[1033,-132],[1072,-100],[1079,-47],[1000,-36],[250,-32],[219,-57]],
      [[220,43],[253,45],[1008,37],[1075,52],[1085,94],[1140,114],[1121,151],[1017,202],[253,206],[217,165]],
    ];
    lawns.forEach((lawn,i)=>{
      patch("grassEdge",lawn,0,3);
      const center=lawn.reduce(([x,y],[u,v])=>[x+u/lawn.length,y+v/lawn.length],[0,0]);
      patch(["dryLawn","lawn","grass"][i],lawn.map(([u,v])=>[mix(center[0],u,.981),mix(center[1],v,.928)]),0,2);
    });
    const centerWalk=[[78,0,0],[141,10,0],[233,12,0],[510,12,0],[817,11,0],[987,8,0],
      [1057,1,0],[1117,0,0],[1164,0,0],[1213,0,0]];
    centerLine("walkEdge",smoothPath(centerWalk),35,2.5,0);
    centerLine("walk",smoothPath(centerWalk),31,2.5,0);
    const eastWalk=[[128,176,0],[153,207,0],[174,236,0],[251,223,0],[893,228,0],
      [1081,223,0],[1151,210,0],[1222,189,0],[1267,171,0],[1301,133,0]];
    const westWalk=[[127,-150,0],[196,-159,0],[310,-172,0],[906,-167,0],[1053,-146,0],[1121,-121,0],[1212,-98,0]];
    const westOuter=[[97,-226,0],[210,-256,0],[495,-259,0],[813,-251,0],[1000,-222,0],
      [1116,-185,0],[1197,-130,0],[1224,-104,0]];
    for(const [path,w] of [[eastWalk,14],[westWalk,11],[westOuter,11]])road("walk",path,w,"walkEdge",19);
    patch(null,[[588,-294],[626,-294],[626,-251],[588,-251]],0,8);
    patch("plaza",[[595,-287],[621,-287],[621,-257],[595,-257]],0,1.2);
    road("walk",[[1080,-173,0],[1094,-106,0],[1117,0,0],[1118,129,0],[1120,177,0],[1151,210,0]],11,"walkEdge",10);
    patch("walkEdge",ellipse(1117,0,49,54),0,3);
    patch("plaza",ellipse(1117,0,46,51),0,3);
    patch("walk",ellipse(1117,0,37,42),0,3);

    const eastUpper=[[174,236,0],[158,272,-3.5],[140,309,-7],[117,342,-16],[96,353,-26],
      [72,362,-32],[44,370,-39],[20,376,-45],[3,368,-52],[-6,350,-64],[-11,337,-81],[-19,325,-96],[-29,312,-113]];
    const eastOverlook=[[-6,350,-64],[-1,336,-62],[4,320,-60],[10,304,-58]];
    const boyScoutLower=[[-29,312,-113],[-26,348,-128],[-20,383,-145],[-8,420,-163],
      [12,464,-184],[27,502,-201],[36,543,-218],[53,585,-235]];
    const westernBend=[[-29,312,-113],[-34,290,-116],[-26,266,-121]];
    const trailPaths=[eastOverlook,boyScoutLower,westernBend,eastUpper];
    const trails=[5.6,9.7,10.4,11].map((w,i)=>{
      const path=smoothPath(trailPaths[i],10);
      centerLine("trailEdge",path,w+4,2);
      centerLine("trailDirt",path,w,2);
      return {width:w,nearest:nearestPath(path)};
    });

    // The low Sunset Terrace and the parking-side lookout occupy different parts of the ridge.
    const westTerrace=[[-45,-261,-3.5],[0,-291,-7],[70,-312,-10.5],[132,-319,-14],[198,-314,-10.5],[246,-302,-7]];
    road("terraPave",westTerrace,11.5,"terreEdge",31);
    road("terraPave",[[119,-263,0],[125,-286,-7],[132,-319,-14]],8.25,"terreEdge",13);
    road("walk",[[239,-294,-7],[271,-277,-3.5],[319,-254,0]],9,"walkEdge",14);

    // The two legs of the one-way Horseshoe flank the approach to the parking lot.
    const horse=[[1650,-126,-7],[1525,-119,-5],[1413,-111,-3.5],[1339,-88,0],[1289,-57,0],
      [1234,-52,0],[1201,-43,0],[1187,-21,0],[1183,12,0],[1202,44,0],[1234,67,0],
      [1300,77,0],[1380,91,-3.5],[1449,135,-7],[1525,217,-14],[1620,335,-24],[1700,426,-42]];
    patch("parking",[[1315,-52],[1389,-60],[1450,-28],[1513,3],[1546,48],[1549,115],
      [1492,143],[1406,112],[1346,69],[1322,31]],-3.5,12);
    road("parking",[[1346,-88,0],[1353,-42,-3.5],[1374,1,-3.5],[1444,45,-3.5],[1510,48,-3.5]],17,"roadEdge",10);
    const pavement=road("road",horse,27,"roadEdge",22);
    for(let i=2;i<pavement.length-2;i+=3)centerLine("roadYellow",[pavement[i],pavement[i+1]],2,.8);
    patch("walkEdge",ellipse(1251,0,45,29),0,3);
    patch("island",ellipse(1251,0,39,24),0,3);
    centerLine("walk",[[1253,-23,0],[1250,23,0]],2,1,0);
    const dash=[[1188,110],[1228,94],[1280,96],[1306,124],[1310,149],[1292,178],[1263,194],
      [1220,202],[1195,192],[1182,160]];
    patch("walkEdge",dash,0,5);
    patch("plaza",[[1193,113],[1229,101],[1276,102],[1299,127],[1303,149],[1287,174],
      [1262,188],[1221,196],[1201,187],[1188,159]],0,5);
    centerLine("walk",[[1137,210,0],[1200,191,0],[1236,180,0],[1267,171,0]],11,3,0);
    for(let k=0;k<7;k++) {
      const u=1266+k%2;
      const v=-80+k*7;
      centerLine("roadWhite",[[u-11,v],[u+11,v+5]],2.15,.7);
    }
    for(let i=0;i<8;i++) {
      const u=1372+i*17, v=-47+i*6;
      centerLine("roadWhite",[[u,v],[u-8,v+24]],1.8,.7);
      if(i>1)centerLine("roadWhite",[[u-21,v+61],[u-30,v+82]],1.7,.7);
    }
    patch("terraPave",[[1212,-86],[1237,-84],[1253,-85],[1258,-94],[1249,-108],[1236,-118],[1218,-111],[1206,-99]],-3.5,3);
    road("walk",[[1178,-90,0],[1201,-88,-1],[1219,-90,-3.5]],9,"walkEdge",10);

    // The historic stair has two flights on either side of its broad landing.
    patch("landing",[[98,-27],[113,-28],[113,52],[98,51]],0,2);
    for(const [u,span] of [[83.5,35],[94,37],[118.5,42],[129,44],[139.5,46]]) {
      centerLine("stairTread",[[u-5,12-span],[u-5,12+span]],3.6,1,0);
      centerLine("stairRiser",[[u,12-span],[u,12+span]],3.65,1,0);
    }

    const localFeatures=indexTerrainFeatures(features);
    const sun=[184,12], orbitRadii=[15,27,43,213,404,811,1133];
    const paving=new Set(["plaza","plazaJoint","walk","walkEdge","terraPave"]);
    const oakGroves=[[279,500,79,54],[503,519,88,58]];
    function sample(u,v) {
      const wide=noise(u/106+4,v/102), medium=noise(u/43-8,v/49), fine=noise(u/13,v/15+8);
      let z=naturalHeight(u,v)+(wide-.5)*8+(medium-.5)*3;
      const apron=Math.hypot(Math.max(-158-u,0,u-220),Math.max(v-213,0,-231-v));
      if(apron<160)z*=ease(apron/160);
      if(u<741 && u> -405 && v>267) {
        // The convex shoulder below the east transect descends towards Vermont Canyon.
        const shoulder=315+16*Math.sin((u+50)/160)+Math.max(u-130,0)*.19;
        const valley=-19-Math.max(v-shoulder,0)*.70;
        const blend=ease((u+405)/230)*(1-ease((u-247)/494))*ease((v-267)/90);
        z=mix(z,Math.min(z,valley),blend);
      }
      const fold=noise(u/177,v/76+8);
      let grove=0;
      for(const [x,y,w,h] of oakGroves)grove=Math.max(grove,1-Math.hypot((u-x)/w,(v-y)/h));
      const plantCover=wide*.63+medium*.37+grove*.34;
      const hillMaterial=plantCover>.704 ? "chaparral" : plantCover>.589 ? "scrub" : plantCover>.502 ? "sageSlope"
        : fine>.735 ? "mineral" : fold<.34 ? "gully" : medium>.48 ? "dust" : "shoulder";
      let material=hillMaterial;
      for(const feature of localFeatures(u,v)) {
        const weight=feature.weight(u,v);
        if(weight<=0) continue;
        if(feature.level!==null) {
          const next=typeof feature.level==="function" ? feature.level(u,v) : feature.level;
          const strength=feature.shape==="ridge" ? ease(weight)*.81 : ease(weight);
          z=mix(z,next,strength);
        }
        if(feature.material && weight>.2) {
          const paint=feature.material==="roadWhite"||feature.material==="roadYellow";
          if(!paint || material==="road" || material==="parking" || material==="roadWhite" || material==="roadYellow")material=feature.material;
        }
      }
      if(u>=-212 && u<298 && v>=155 && v<715) {
        let closest=Infinity, level=0, width=0;
        const hits=[];
        for(const trail of trails) {
          const hit=trail.nearest(u,v);
          hits.push(hit);
          if(hit.distance>=closest) continue;
          closest=hit.distance; level=hit.level; width=trail.width;
        }
        const edge=ease((v-155)/94);
        if(closest>width+.5 && closest<width+95) {
          let weightedLevel=0, weights=0;
          for(const hit of hits) {
            const weight=1-ease((hit.distance-closest)/47);
            weightedLevel+=weight*hit.level; weights+=weight;
          }
          level=mix(level,weightedLevel/weights,ease((closest-width-.5)/15));
        }
        z=mix(z,level,edge*(1-ease((closest-width-1)/94)));
        if(closest<=width)material="trailDirt";
        else if(closest<=width+3.5)material="trailEdge";
      }
      // A continuous level across all ten lanes and both deploy fans.
      if(u>=51 && u<=966 && Math.abs(v)<=197.5) {
        z=0;
        if(!walkableMaterials.includes(material)) material="lawn";
      }
      if(paving.has(material)) {
        const radius=Math.hypot(u-sun[0],v-sun[1]);
        if(orbitRadii.some(r=>Math.abs(radius-r)<2.1))material="bronze";
        else if(Math.hypot(u-sun[0],v-sun[1])<6.7)material="solarPin";
        else if(u>109 && (mod(u+Math.floor(v/36)*15,66)<2.2 || mod(v+3,36)<1.9))material="plazaJoint";
      }
      return {z,material,wide,medium,fine};
    }

    const projectedFeatures=features.filter(f=>f.material).map(f=>({...f,points:f.points.map(([u,v])=>[
      -(u-500)*sin-v*cos,(u-500)*cos-v*sin,
    ])}));
    const terrain={base:"land",color:"#a79773",colors,walkableMaterials,features:projectedFeatures};
    const gridLocation=(u,v)=>[Math.round((u-500)/cell)+half,half-Math.round(v/cell)];
    function quantize(z) {return clamp(Math.round(z/cell),1-court,98-court);}
    terrain.elevation=(u,v)=>{
      const [r,c]=gridLocation(u,v);
      return quantize(sample(500+(r-half)*cell,(half-c)*cell).z)*cell;
    };
    const shades=[.69,.79,.88,.96,1,1.05,1.11,1.17];
    const names=[], palettes={};
    for(const [name,hex] of Object.entries(colors)) {
      const value=Number.parseInt(hex.slice(1),16), channels=[value>>>16,value>>8&255,value&255];
      const start=ramp(...shades.map(shade=>channels.reduce((rgb,c)=>(rgb<<8)|clamp(Math.round(c*shade),0,255),0)));
      palettes[name]=start;
      for(let i=0;i<shades.length;i++)names[start+i]=name;
    }
    terrain.build=(renderer,projection)=>{
      const heights=new Uint8Array(area), top=new Uint8Array(area), walls=new Uint8Array(area);
      let highest=court;
      for(let r=0;r<width;r++)for(let c=0;c<width;c++) {
        const u=500+(r-half)*cell, v=(half-c)*cell, i=r*width+c;
        const {z,material,wide,medium,fine}=sample(u,v);
        const rough=material==="dust"||material=== "sageSlope"||material=== "scrub"||material=== "chaparral"||material=== "shoulder"||material=== "gully"||material=== "mineral";
        const grain=hash(r,c);
        let light=rough ? 3.4+wide*1.25+medium*.8+fine*.55 : 3.65+medium*.8+fine*.22;
        if(rough)light+=(grain-.46)*.68;
        const h=court+quantize(z), start=palettes[material];
        heights[i]=h; top[i]=start+clamp(Math.round(light),0,7); walls[i]=start;
        highest=Math.max(highest,h);
      }
      for(let r=1;r<width-1;r++)for(let c=1;c<width-1;c++) {
        const i=r*width+c;
        const slope=heights[i+width]-heights[i-width]-.70*(heights[i+1]-heights[i-1]);
        if(Math.abs(slope)>1.1)top[i]=walls[i]+clamp(top[i]-walls[i]+Math.round(clamp(-slope*.48,-2,2)),0,7);
      }
      const surface={...renderer,drawStack(canvas,model,angle,options) {
        return renderer.drawStack(canvas,model,angle,{...options,surface:true});
      }};
      const baked=bakeFieldTerrain(surface,projection,grid,court,heights,top,highest,
        (r,c,i)=>walls[i]+(hash(r>>1,c>>1)>.67 ? 3 : 2));
      return {...baked,materialAt(u,v) {
        const [r,c]=gridLocation(u,v);
        return names[top[r*width+c]];
      }};
    };

    const props=[];
    const oval=(x,y,z,rx,ry,rz,color)=>`e ${x} ${y} ${z} ${rx} ${ry} ${rz} ${color}`;
    const rod=(x,y,z,a,b,c,r,color)=>`l ${x} ${y} ${z} ${a} ${b} ${c} ${r} ${color}`;
    const recipes=[
      [oval(-2,0,3,5,4,3,"moss"),oval(2,.4,4,4.8,4.2,3.4,"moss"),oval(1,-2.2,5,2.6,2.9,2.5,"moss")],
      [oval(-3,-.8,3.6,5.5,5.5,3.7,"moss"),oval(1,2.6,5.8,6.3,5.6,4.9,"moss"),
        oval(4,-2.7,5,5.8,5.3,4.2,"moss"),oval(1,.6,7.9,4.9,4.9,3.0,"moss")],
      [rod(0,0,.2,0,.5,8.3,1.45,"tea"),rod(0,.1,4.2,5,-3,11.5,1,"tea"),rod(.2,.2,5.8,-5,2.2,12,.9,"tea"),
        oval(-5,1,13.0,7,6.8,5.7,"moss"),oval(1,-3.4,15,8.2,7,6.9,"moss"),oval(5,2,14.1,8,7.2,6.1,"moss"),
        oval(-1,1.3,18.0,7.3,6.8,5.2,"moss"),oval(6,-3,17,5.1,5.4,4.7,"moss")],
    ];
    const groups=[
      [-163,-435,84,73,9],[87,-499,123,74,17],[292,-449,123,79,16],[444,-625,143,95,14],
      [679,-487,160,87,16],[849,-574,119,90,15],[1002,-491,143,81,12],[1136,-394,111,56,8],
      [1248,-400,91,65,7],[1392,-311,91,62,7],[-51,443,68,50,11],[121,435,87,57,13],
      [234,446,86,61,11],[364,391,113,72,15],[437,548,110,79,16],[614,516,135,81,16],
      [756,581,146,107,14],[899,422,101,58,11],[994,550,122,77,13],[1148,447,78,62,10],
      [1300,490,86,71,10],[1449,336,99,53,9],
    ];
    const laneCorners=[[52,-189],[952,-189],[952,189],[52,189]].map(([u,v])=>[-(u-500)*sin-v*cos,((u-500)*cos-v*sin)*camera.pitch]);
    const inLane=(x,y,radius)=>laneCorners.every(([a,b],i)=>{
      const [c,d]=laneCorners[(i+1)%laneCorners.length], dx=c-a, dy=d-b;
      return dx*(y-b)-dy*(x-a)>=-radius*Math.hypot(dx,dy);
    });
    const placements=[[],[],[]], planted=[];
    function put(u,v,type,size,angle,cluster=false) {
      const at=sample(u,v), z=quantize(at.z)*cell;
      if(walkableMaterials.includes(at.material)||at.material==="island"||z< -233||z>32) return;
      const x=-(u-500)*sin-v*cos, y=((u-500)*cos-v*sin)*camera.pitch-z;
      if(x< -702||x>739||y< -340||y>367||inLane(x,y,(type===2?27:13)*size))return;
      if(localFeatures(u,v).some(f=>f.material && walkableMaterials.includes(f.material) && f.weight(u,v)>0))return;
      if(!cluster && planted.some(([a,b,r])=>Math.hypot(a-u,b-v)<r+size*3.5))return;
      planted.push([u,v,size*4]);
      placements[type].push([Math.round(u),Math.round(v),size,angle]);
    }
    const groveTrees=[[[255,491,1.74],[278,510,1.92],[302,486,1.61]],
      [[475,508,1.79],[503,531,1.92],[525,504,1.64]]];
    groveTrees.forEach((grove,i)=>grove.forEach(([u,v,size],j)=>put(u,v,2,size,camera.heading+(i*2+j)*55,true)));
    oakGroves.forEach(([u,v],group)=>{
      for(let i=0;i<22;i++) {
        const angle=hash(group+744,i+13)*2*Math.PI, radius=12+Math.sqrt(hash(group+984,i+7))*41;
        const size=.77+hash(i+4,group+86)*.79;
        put(u+radius*Math.cos(angle),v+radius*.71*Math.sin(angle),1,size,camera.heading+45*(i%6),true);
      }
    });
    groups.forEach(([u,v,rx,ry,n],group)=>{
      for(let i=0;i<n;i++) {
        const theta=hash(group+51,i+5)*Math.PI*2, r=Math.sqrt(hash(group+122,i+18));
        const q=Math.cos(theta)*r, s=Math.sin(theta)*r;
        const type=hash(group,i+652)<.64 ? 0 : 1;
        const size=.64+hash(group+i,619)*.96;
        put(u+q*rx+s*16,v+s*ry,type,size,camera.heading+45*(i%4));
      }
    });
    for(const [u,v,size,k] of [[154,-434,1.30,2],[370,-527,1.18,4],[534,-448,1.01,1],[847,-512,1.45,3],
      [1044,-425,1.28,4],[1204,-390,1.02,1],[260,455,1.26,2],[384,422,1.33,4],
      [542,488,1.06,3],[843,495,1.32,1],[1150,440,1.18,2],[1418,338,1.15,4]])put(u,v,2,size,camera.heading+45*k);
    ["セージスクラブ","チャパラルの低木","常緑樫"].forEach((label,i)=>props.push({label,parts:recipes[i],surface:true,at:placements[i]}));
    return {terrain,props};
  }

  function buildGriffithGrounds({heading, box, rod, oval}) {
    const colors = {
      iv: ["#aaa99d", "#dfddcf", "#f8f5e8"],
      ash: ["#89887b", "#c0bdb0", "#e7e3d4"],
      ink: ["#262923", "#3b4138", "#576050"],
      deep: ["#323a36", "#525c53", "#787e72"],
      moss: ["#303d35", "#536150", "#829479"],
      tea: ["#302a22", "#544b3c", "#827258"],
      tan: ["#83735c", "#b8a789", "#dbc9ab"],
      gold: ["#65543a", "#9e885b", "#cabc87"],
      foam: ["#778086", "#b8c4c0", "#e7ece0"],
      steel: ["#666f6b", "#8d9b95", "#cbd3c8"],
      sky: ["#153854", "#225d82", "#4d86a1"],
      lime: ["#657735", "#9aac56", "#c1cb79"],
      wood: ["#584d3c", "#928063", "#b5a383"],
      sea: ["#305148", "#54786a", "#8f9e80"],
      plum: ["#566046", "#6d7956", "#96a076"],
      lil: ["#72677a", "#a299a8", "#bbb0bb"],
    };
    const props = [];
    const toRad = degrees => degrees * Math.PI / 180;
    const round = value => +value.toFixed(3);
    const point = (x, y, z) => [x, y, z].map(round);
    const tube = (a, b, radius, material) => rod(...point(...a), ...point(...b), radius, material);
    const pillar = (x, y, z0, z1, bottom, top, material) =>
      `t ${x} ${y} ${z0} ${round(z1 - z0)} ${bottom} ${top} 1 ${material}`;
    const add = (label, parts, placements) => props.push({label, parts, surface: true,
      at: placements.map(([u, v, size = 1, turn = 0]) => [u, v, size, heading + turn])});

    // 星形台座の南東角を現地の碑に合わせる。
    function outline(count, outer, inner = outer, turn = 13) {
      return Array.from({length: count}, (_, i) => {
        const angle = toRad(turn + i * 360 / count);
        const r = i % 2 ? inner : outer;
        return [-r * Math.sin(angle), r * Math.cos(angle)];
      });
    }

    function stoneSection(parts, vertices, z0, z1, color, strip = 1) {
      const min = Math.min(...vertices.map(([x]) => x));
      const max = Math.max(...vertices.map(([x]) => x));
      for (let x = Math.ceil(min / strip) * strip; x <= max; x += strip) {
        const edges = [];
        for (let i = 0; i < vertices.length; i++) {
          const [ax, ay] = vertices[i], [bx, by] = vertices[(i + 1) % vertices.length];
          if ((ax <= x && bx > x) || (bx <= x && ax > x)) {
            edges.push(ay + (by - ay) * (x - ax) / (bx - ax));
          }
        }
        edges.sort((a, b) => a - b);
        for (let i = 1; i < edges.length; i += 2) {
          const y = (edges[i - 1] + edges[i]) / 2, d = (edges[i] - edges[i - 1]) / 2;
          parts.push(box(...point(x, y, (z0 + z1) / 2), strip / 2 + .02, round(d),
            round((z1 - z0) / 2), color));
        }
      }
    }

    function ring(center, right, up, radius, thickness, color, count) {
      const points = Array.from({length: count}, (_, i) => {
        const phase = i * 2 * Math.PI / count;
        return center.map((a, k) => a + radius * (right[k] * Math.cos(phase) + up[k] * Math.sin(phase)));
      });
      return points.map((p, i) => tube(p, points[(i + 1) % count], thickness, color));
    }

    const monument = [];
    for (const [z0, z1, wide, narrow, color] of [
      [0, 1.2, 20, 13, "ash"], [1.05, 2.4, 19.3, 12.7, "iv"],
      [2.25, 3.9, 17.35, 11.2, "iv"], [3.75, 4.95, 15.65, 10.3, "ash"],
    ]) stoneSection(monument, outline(12, wide, narrow), z0, z1, color);
    stoneSection(monument, outline(12, 12.4, 9.3), 4.7, 10.4, "iv");
    stoneSection(monument, outline(12, 11.75, 8.8), 10.2, 11.45, "ash");
    stoneSection(monument, outline(12, 9.1, 6.95), 11.3, 24.35, "iv");
    for (const [z0, z1, low, high] of [[23.8, 31.4, 7.8, 5.85],
      [31.4, 38.8, 5.85, 4.05], [38.8, 42.9, 4.05, 2.75]]) {
      for (let z = z0; z < z1; z += 1.55) {
        const end = Math.min(z + 1.55, z1);
        const radius = low + (high - low) * ((z + end) / 2 - z0) / (z1 - z0);
        stoneSection(monument, outline(12, radius, radius * .80), z - .075, end + .075, "iv");
      }
    }

    // 六人の浮彫では衣と道具に違いを付ける。
    for (const [index, [reach, hand, rise]] of [
      [2.5, -1.4, 20.4], [-1.25, 1.9, 20.0], [1.15, -1.9, 19.3],
      [-1.9, 1.0, 21.05], [1.8, -.95, 20.65], [-1.2, 1.6, 19.7],
    ].entries()) {
      const a = toRad(43 + index * 60);
      const at = (radius, offset, z) => [
        -radius * Math.sin(a) + offset * Math.cos(a),
        radius * Math.cos(a) + offset * Math.sin(a), z,
      ];
      monument.push(
        tube(at(7.45, .14, 12.25), at(8.2, 0, 19), 1.77, "ash"),
        tube(at(8.25, -.15, 13.2), at(8.55, -.17, 19.35), 1.33, "iv"),
        tube(at(8.65, -1.05, 12.27), at(8.95, -.9, 18.45), .57, "iv"),
        tube(at(8.0, -1.15, 20.22), at(8.02, 1.15, 20.3), 1.15, "iv"),
        oval(...point(...at(8.7, 0, 22.7 + (index % 3 - 1) * .28)), 1.46, 1.42, 1.93, "iv"),
        tube(at(8.15, -1.30, 20.1), at(9.65, -.62, rise - 1.18), .67, "iv"),
        tube(at(8.2, 1.30, 20.2), at(9.72, .72, rise + .10), .65, "iv"),
        tube(at(9.32, hand, rise - 1.55), at(9.56, reach, rise + .88), .47, "ash"),
      );
    }
    monument.push(pillar(0, 0, 41.8, 43.45, 1.44, 1.08, "moss"),
      ...ring([0, 0, 44.7], [1, 0, 0], [0, 0, 1], 3.33, .63, "moss", 18),
      ...ring([0, 0, 44.7], [0, 1, 0], [.46, 0, .89], 3.23, .63, "moss", 18),
      ...ring([0, 0, 44.7], [1, 0, 0], [0, .88, .475], 3.34, .59, "moss", 18));
    add("グリフィス・天文学者の碑", monument, [[1117, 0]]);

    // 日時計の軸は真北に34°傾く。環はこの軸に垂直な帯。
    const sundial = [];
    for (const [z0, z1, radius, color] of [[0, 1.2, 6.65, "ash"], [1.1, 3.0, 6.25, "iv"],
      [2.9, 5.1, 5.8, "iv"], [5, 7.12, 5.35, "iv"], [7.01, 8.02, 5.14, "tea"]]) {
      stoneSection(sundial, outline(8, radius, radius, 22.5), z0, z1, color);
    }
    const north = [Math.sin(toRad(2)), Math.cos(toRad(2))];
    const tilt = toRad(34), along = Math.cos(tilt), rise = Math.sin(tilt);
    const normal = [north[0] * along, north[1] * along, rise];
    const center = [0, 0, 13.9];
    const pole = t => center.map((c, i) => c + t * normal[i]);
    sundial.push(box(-.6, -5.22, 3.82, 1.92, .59, 1.71, "tea", .28),
      tube([0, -3.48, 7.93], pole(-6.3), .92, "tea"),
      tube([0, 2.2, 7.96], [north[0], 3.18, 12.35], .92, "tea"),
      tube([north[0], 3.18, 12.35], pole(6.3), .68, "tea"),
      oval(...point(...pole(-6.24)), .87, .83, .75, "gold"),
      oval(...point(...pole(6.24)), .82, .8, .64, "gold"),
      ...ring(center, [north[1], -north[0], 0], [-north[0] * rise, -north[1] * rise, along],
        6.52, .63, "tea", 24),
      ...Array.from({length: 25}, (_, i) =>
        oval(...point(...pole((i - 12) * .5)), .35, .42, .36, "steel")));
    add("グリフィス・赤道式日時計", sundial, [[1067, -7]]);

    const lavender = [
      oval(-1.2, 0, .74, 2.7, 2.1, 1.03, "plum"),
      oval(1.0, .85, .89, 2.32, 2.4, 1.19, "plum"),
      ...[[-1.9, .5, 2.58], [.45, 1.6, 2.16], [1.1, -.7, 2.43]]
        .map(([x, y, z]) => tube([x * .7, y * .66, .88], [x, y, z], .39, "lil")),
    ];
    add("グリフィス・碑の根元の植え込み", lavender,
      [[1104, 17, 1.2, 45], [1109, -20, .91, 161], [1125, 17, 1.03, 75],
        [1132, -12, .96, 27], [1117, 22, .83, 104]]);

    const dash = [
      pillar(0, 0, 0, 1.22, 2.38, 2.48, "ash"), pillar(0, 0, 1.1, 3.2, 2.55, 1.62, "tan"),
      pillar(0, 0, 3, 23.5, 1.42, 1.18, "tan"),
      tube([-.98, -.29, 3.4], [-.84, -.17, 22.4], .38, "ash"),
      ...[4.2, 12.15, 19.5, 22.6].map(z => pillar(0, 0, z, z + .78, 1.5, 1.49, "steel")),
      pillar(0, 0, 22.9, 23.83, 1.55, 1.72, "tan"),
      pillar(0, 0, 23.74, 25.84, 1.62, 1.18, "ink"),
      pillar(0, 0, 25.47, 26.28, 1.33, 1.91, "deep"),
      oval(0, 0, 27.65, 1.96, 1.92, 2.18, "foam"),
      pillar(0, 0, 28.67, 30.02, 1.87, .7, "ink"),
      oval(0, 0, 30.3, .68, .68, .71, "deep"),
      box(.15, -5.12, 18.07, .99, 4.23, 3.51, "sky", .40),
      box(.15, -5.12, 12.74, 1.00, 4.23, 2.25, "lime", .20),
      tube([.05, -1.58, 12.31], [.05, -1.58, 21.45], .54, "steel"),
      ...[-1, 1].flatMap(side => [
        box(.15 + side * .80, -5.12, 18.54, .41, 2.23, .62, "iv"),
        box(.15 + side * .82, -4.78, 16.2, .35, 1.73, .34, "foam"),
      ]),
      tube([0, .88, 22.18], [0, 6.11, 21.42], .65, "steel"),
      tube([0, 2.06, 21.75], [0, 5.95, 20.72], .46, "ash"),
      box(-.2, 5.35, 21.63, 1.67, 1.58, .44, "steel", .21),
    ];
    add("グリフィス・DASH 2019停留所", dash, [[1248, 125, 1, -7]]);

    const bench = [
      ...[-6.25, 6.25].flatMap(y => [
        tube([-1.8, y, 0], [-1.8, y, 3.5], .57, "deep"),
        tube([1.65, y, 0], [2.29, y, 6.23], .61, "deep"),
        tube([-2.12, y, 2.81], [2.0, y, 2.81], .52, "deep"),
      ]),
      ...[-1.82, -.38, 1.03].map(x => box(x, 0, 3.37, .7, 8.04, .54, "wood", .20)),
      ...[4.72, 6.09].map(z => box(2.21, 0, z, .54, 8.08, .63, "wood", .20)),
    ];
    add("グリフィス・展望テラスのベンチ", bench, [[1236, 180], [1233, -96, .83, 173]]);

    const bikeRack = [-2.45, 2.4].flatMap(y => {
      const edge = [[-4.4, y, 0], [-4.4, y, 5.15], [-3.31, y, 6.45], [3.18, y, 6.45],
        [4.27, y, 5.14], [4.27, y, 0]];
      return edge.slice(1).map((p, i) => tube(edge[i], p, .68, "sea"));
    });
    add("グリフィス・東テラスの自転車ラック", bikeRack, [[1267, 171]]);

    const viewer = [
      pillar(0, 0, 0, 1.5, 2.14, 1.77, "ash"), pillar(0, 0, 1.35, 8.65, .91, .89, "deep"),
      oval(0, .28, 8.46, 1.69, 1.56, 1.37, "deep"),
      tube([-1.32, -.42, 9.0], [2.86, 3.05, 10.0], 1.12, "steel"),
      tube([2.47, 2.75, 10.0], [3.14, 3.31, 10.17], 1.22, "deep"),
      oval(-1.59, -.45, 9.05, .79, .62, .69, "deep"),
    ];
    add("グリフィス・西側のコイン望遠鏡", viewer, [[1245, -102, .92], [101, -235, 1, -29]]);

    const post = [pillar(0, 0, 0, 6.46, .64, .58, "deep")];
    const bar = [tube([-6.1, 0, 6.16], [6.1, 0, 6.16], .62, "deep"),
      tube([-6.05, 0, 2.06], [6.05, 0, 2.06], .37, "steel")];
    const terracePost = [
      pillar(0, 0, 0, 1.6, 1.05, .94, "deep"),
      tube([0, 0, 0], [.32, 0, 5.93], .54, "deep"),
      tube([.32, 0, 5.93], [0, 0, 7.03], .57, "steel"),
    ];
    const terraceRail = [tube([-6.1, 0, 6.26], [6.1, 0, 6.26], .49, "deep"),
      tube([-6.1, 0, 8.07], [6.1, 0, 8.07], .32, "steel")];
    function railing(label, paths, post, bar) {
      const posts = [], sections = [];
      for (const line of paths) {
        posts.push(...line);
        for (let i = 1; i < line.length; i++) {
          const [u, v] = line[i - 1], [a, b] = line[i], du = a - u, dv = b - v;
          const length = Math.hypot(du, dv), count = Math.max(1, Math.round(length / 12));
          const turn = Math.atan2(du, -dv) * 180 / Math.PI;
          for (let j = 0; j < count; j++) {
            const ratio = (j + .5) / count;
            sections.push([u + du * ratio, v + dv * ratio, 1, heading + turn, null, length / count / 12]);
            if (j > 0) posts.push([u + du * j / count, v + dv * j / count]);
          }
        }
      }
      add(label + "の柵柱", post, posts);
      props.push({label: label + "の横桟", parts: bar, surface: true, at: sections});
    }
    railing("グリフィス・展望テラス", [
      [[1209, 188], [1226, 192], [1249, 190], [1268, 185], [1286, 174], [1295, 157]],
      [[1224, -112], [1239, -110], [1249, -106]],
    ], post, bar);
    railing("グリフィス・西側下段テラス", [
      [[58, -313], [88, -319], [115, -323], [133, -324], [156, -323], [181, -320], [205, -318]],
    ], terracePost, terraceRail);
    // 芝の西縁の小さな張り出し。淡い石柱の上にうつむいた青銅の頭部が載る。
    add("グリフィス・理由なき反抗の記念像",[
      box(0,0,.65,4.25,3.65,.65,"ash"),
      box(0,0,5.75,3.75,3.15,4.95,"iv"),
      box(0,0,10.85,3.64,3.06,.58,"iv",.52),
      box(0,3.16,7.5,1.18,.21,.28,"tea"),
      box(0,0,11.65,1.9,1.42,.38,"tea"),
      oval(.1,-.17,12.95,1.43,1.22,1.72,"tea"),
      oval(.06,.42,14.7,1.61,1.44,1.97,"tea"),
      oval(-.58,-.1,16.05,1.66,1.3,.91,"deep"),
      rod(-.75,.22,16.42,.92,.75,15.67,.61,"tea"),
      oval(.15,1.63,14.45,.53,.55,.56,"tan"),
    ],[[608,-273,1,120]]);
    return {props, colors};
  }

  const {terrain,props:terrainProps} = californiaTerrain();
  const {props:grounds,colors} = buildGriffithGrounds({heading,box,rod,oval});

  function groundsFrames(renderer,sceneryFrame) {
    const recipes = new Map(grounds.map(prop=>[prop.label,{recipe:prop.parts.join(";"),surface:prop.surface}]));
    const palette = colorTable(renderer,colors);
    const frames = new Map();
    return (label,angle,projectedSize,stretch=1) => {
      const custom = recipes.get(label);
      if(!custom) return sceneryFrame(label,angle,projectedSize,stretch);
      const resolution = Math.max(.125,Math.min(1,Math.round(projectedSize/1.8*8)/8));
      const key = `${label}/${angle}/${resolution}/${stretch}`;
      if(!frames.has(key)) {
        const volume = renderer.sculpt(custom.recipe,resolution,stretch);
        const canvas = document.createElement("canvas");
        const depth = renderer.drawStack(canvas,{...volume,pixelColors:palette},angle,{depth:true,surface:custom.surface});
        const pixels = canvas.getContext("2d").getImageData(0,0,canvas.width,canvas.height).data;
        frames.set(key,{canvas,depth,pixels,resolution,angle,x:volume.frameHalf,y:volume.floor});
      }
      return frames.get(key);
    };
  }

  registerRegionalField({
    country:"usa",id:6,key:"california",place:"カリフォルニア州",name:"グリフィス天文台と尾根の前庭",
    site:"ロサンゼルス、グリフィス公園の南の尾根",landmark:"グリフィス天文台の北玄関",
    description:"白い天文台の青銅の戸から、太陽系の線が埋め込まれた舗装と芝の前庭へ。中央の天文学者の碑を回ると、馬蹄形の車寄せと東の停留所に続く。東の土道は木立の斜面を折れて下り、西には映画『理由なき反抗』の記念像と谷を望む段庭がある。",
    sources:[
      ["ロサンゼルス市・天文台の施設と玄関の配置図","https://griffithobservatory.lacity.gov/wp-content/uploads/2025/12/Griffith-Observatory-Maps_digital.pdf"],
      ["ロサンゼルス市・北玄関の写真","https://griffithobservatory.lacity.gov/wp-content/uploads/2026/06/Visiting-Griffith-Observatory.pdf#page=4"],
      ["ロサンゼルス市・DASH停留所の写真","https://griffithobservatory.lacity.gov/wp-content/uploads/2026/06/Visiting-Griffith-Observatory.pdf#page=3"],
      ["天文台の外装と銅の屋根","https://griffithobservatory.lacity.gov/about/observatory-history/renovation-and-expansion/renovation/"],
      ["天文学者の碑と日時計","https://griffithobservatory.lacity.gov/exhibits/exterior-exhibits/astronomers-monument-sundial/"],
      ["前庭の太陽系と舗装","https://griffithobservatory.lacity.gov/exhibits/exterior-exhibits/solar-system-lawn-model/"],
      ["東西の展望テラスと散策路","https://griffithobservatory.lacity.gov/exhibits/exterior-exhibits/roof-terraces/"],
      ["西の歩道にある『理由なき反抗』の記念像","https://griffithobservatory.lacity.gov/exhibits/exterior-exhibits/rebel-without-a-cause-monument/"],
      ["米国農務省・2024年5月6日の正射写真","https://data.source.coop/nthh/naip/ca/2024/60cm/rgb/34118/m_3411862_ne_11_060_20240506.tif"],
      ["米国地質調査所・尾根と前庭の地表標高","https://elevation.nationalmap.gov/arcgis/rest/services/3DEPElevation/ImageServer"],
    ],
    terrain,fort,fortScale,
    build(art,{renderer,model,sceneryFrame}) {
      const ground = terrain.build(renderer,art.camera);
      const scenery = createFieldScenery(ground,groundsFrames(renderer,sceneryFrame),terrain.color,art.camera.pitch);
      for(const {label,parts,at,angle,surface} of [...terrainProps,...grounds]) {
        model(label,parts,angle,surface);
        for(const [u,v,size,facing=angle??heading,motion,stretch] of at) scenery.place(label,u,v,size,facing,motion,stretch);
      }
      return {...scenery,name:this.name,description:this.description,terrain:ground,
        drawEnemyFort:fortStamp(renderer,art.camera)};
    },
  });
})();
