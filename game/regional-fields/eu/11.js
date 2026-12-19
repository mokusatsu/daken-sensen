"use strict";

(() => {

  const swedenHeading = 309;

  function swedenModel(unit, originU, originV) {
    const parts = [];
    const coordinates = (u,v,z) => [(originV-v)/unit,(u-originU)/unit,z/unit];
    function add(type, values, material) {
      parts.push(type+" "+values.map(value=>Number(value.toFixed(3))).join(" ")+" "+material);
    }
    function box(u0,u1,v0,v1,z0,z1,material) {
      add("b", [...coordinates((u0+u1)/2,(v0+v1)/2,(z0+z1)/2),
        (v1-v0)/(2*unit),(u1-u0)/(2*unit),(z1-z0)/(2*unit),0],material);
    }
    function rod(a,b,radius,material) {
      add("l", [...coordinates(...a),...coordinates(...b),radius/unit],material);
    }
    function disk(u,v,z,height,radiusU,radiusV,material) {
      add("t", [...coordinates(u,v,z),height/unit,radiusV/unit,radiusV/unit,radiusU/radiusV],material);
    }
    return {parts,box,rod,disk};
  }

  function swedenNaturum() {
    const u=-34, v=-19, unit=1.46, sill=76;
    const {parts,box,rod,disk}=swedenModel(unit,u,v);
    const colors={
      stone:["#655f59","#7a7367","#928779"],
      core:["#292d2a","#3e423b","#4e5149"],
      glass:["#263634","#394c45","#5a6b5d"],
      frame:["#46463a","#646052","#7d7867"],
      end:["#a88e6d","#c6ab85","#dbc198"],
      timber:["#93785b","#b49872","#cdb68d"],
      weathered:["#87735a","#aa9474","#baa786"],
      portal:["#1d2421","#262e28","#343d32"],
      jamb:["#8f6b48","#af8f63","#d9b98c"],
      threshold:["#a29174","#b9aa8c","#cdbb99"],
      plaque:["#694633","#8e5840","#a76d50"],
      felt:["#666b65","#868984","#9a9e97"],
      courtRim:["#696e67","#797e76","#90958b"],
      atriumWall:["#354442","#55625a","#89938a"],
      courtBoards:["#847866","#a0957e","#b2a28b"],
      hearth:["#58594c","#6c6d5e","#8e8b7a"],
    };

    const radiusU=96, radiusV=113;
    const court={u0:-23,u1:37,v0:-56,v1:0};
    const outer=(angle,z,factor=1)=>[
      u+radiusU*factor*Math.cos(angle),
      v+radiusV*factor*Math.sin(angle),
      z,
    ];
    const eave=(angle)=>32.8+2.1*Math.sin(angle-.52)+1.12*Math.cos(angle*2+.42);
    disk(u,v,0,3.25,93,108,"stone");
    disk(u,v,2.4,24.5,91,106,"core");
    for(let height=25.9;height<=36.8;height+=unit) {
      const t=(height-25.9)/10.9;
      const profile=0.977-0.037*Math.max(0,t-.76)/.24;
      disk(u,v,height,unit+.08,radiusU*profile,radiusV*profile,"felt");
      box(court.u0-105*t,court.u1+20*t,court.v0-76*t,court.v1+91*t,
        height-.12,height+unit-.065,"void");
    }
    box(court.u0,court.u1,court.v0,court.v1,8.4,39,"void");
    box(court.u0,court.u1,court.v0,court.v1,7.1,8.4,"courtBoards");
    box(court.u0-2.7,court.u1+1.3,court.v0-2.7,court.v0+.1,9,26.2,"atriumWall");
    box(court.u0-2.7,court.u0+.15,court.v0,court.v1+1.3,9,26.2,"atriumWall");
    box(court.u1-.65,court.u1+1.2,court.v0,court.v1-.1,9,23,"atriumWall");
    box(court.u0+.1,court.u1+.1,court.v1-.7,court.v1+1.3,9,24,"atriumWall");
    for(const at of [-18,-5,8,21,34]) {
      rod([at,court.v0+.1,8.6],[at,court.v0+.1,24.6],.83,"frame");
    }
    for(const at of [-52,-42,-31,-20,-9]) {
      rod([court.u0+.15,at,8.6],[court.u0+.15,at,24.6],.87,"frame");
    }
    rod([court.u0,court.v0,25.6],[court.u1,court.v0,25.6],.86,"courtRim");
    rod([court.u0,court.v0,25.6],[court.u0,court.v1,25.6],.86,"courtRim");
    disk(8,-28,8.25,2.5,8.5,8.5,"hearth");

    const spacing=Math.PI*2/39;
    for(let sector=0;sector<39;sector++) {
      const a=sector*spacing, b=a+spacing;
      const palette=sector%7<2?"weathered":"timber";
      const height=Math.min(eave(a),eave(b));
      for(let z=3.1;z<height;z+=3.85) {
        const left=outer(a-.010,z),right=outer(b+.012,z);
        rod(left,right,1.25,palette);
        const end=outer(sector%2===0?a:b,z,1.019);
        rod(outer(sector%2===0?a:b,z,.985),end,1.12,"end");
      }
      const [eu,ev]=outer(a,0,.986);
      box(eu-1.2,eu+1.2,ev-1.3,ev+1.3,1.5,height-1.45,palette);
    }
    for(const [u0,v0,v1] of [[62,-48,-36],[55,35,49],[19,74,84]]) {
      box(u0-7,u0+5,v0,v1,4.5,15.7,"void");
      box(u0-7,u0-5,v0,v1,4.5,15.7,"glass");
      box(u0-3,u0+.5,v0-1.35,v0+.2,3.5,16.7,"frame");
      box(u0-3,u0+.5,v1-.2,v1+1.35,3.5,16.7,"frame");
    }

    box(47,72,-13.3,13.3,1,21.5,"void");
    box(46,48,-13.3,13.3,1,20.7,"portal");
    box(49,64,-14.3,-11.9,1,21.4,"jamb");
    box(49,64,11.9,14.3,1,21.4,"jamb");
    box(50,64,-14.3,14.3,20.2,22.7,"jamb");
    box(48,58,-11.7,-8.7,1,18.9,"jamb");
    box(59,64,16.5,24.4,6.6,12.4,"plaque");
    box(52,67,-12,12,0,1.15,"threshold");
    return {u,v,unit,sill,parts,colors,bounds:{radius:82,height:33}};
  }

  function swedenDeck() {
    const unit=1.46, assets=[], props=[];
    const colors={
      upper:["#9e8a70","#b29f83","#cebba0"],
      lower:["#786951","#8c7b62","#a79375"],
    };
    const edges=[
      [[-150,67],[-109,115]],[[-109,115],[-39,147]],
      [[-39,147],[-9,150]],[[23,150],[44,130]],
    ];
    for(const [a,b] of edges) {
      const u=(a[0]+b[0])/2, v=(a[1]+b[1])/2;
      const {parts,rod}=swedenModel(unit,u,v);
      rod([...a,.45],[...b,.45],1.8,"lower");
      rod([a[0]-1.3,a[1]-.7,2.1],[b[0]-1.3,b[1]-.7,2.1],1.12,"upper");
      const label="laponia-deck-edge-"+assets.length;
      assets.push({label,parts,colors,surface:true,bounds:{radius:30,height:6}});
      props.push({label,at:[[u,v,unit,swedenHeading,null,1,0]]});
    }
    return {assets,props};
  }

  function swedenFrames(renderer,fallback,assets) {
    const slots=["iv","ash","ink","red","sun","apr","tea","pink","sea","sky","ice","lil","plum",
      "moss","lime","wood","clay","slate","deep","steel","foam","gold","gum","berry","tan"];
    const palettes=new Map();
    function paint(parts,colors) {
      if(!colors)return {parts,pixelColors:undefined};
      if(!palettes.has(colors)) {
        const entries=Object.entries(colors);
        if(entries.length>slots.length)throw new RangeError("ラポニアの断面素材の色が多すぎます");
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
      const pixel=item.lattice?1.13:1.42;
      const resolution=Math.max(.125,Math.min(1.6,Math.round(size/pixel*8)/8));
      const key=angle+"/"+resolution+"/"+stretch;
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

  function swedenFortStamp(renderer,camera,fort,paint) {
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

  function swedenTerrain() {
    const cell=3.5,waterLevel=-35,heading=309,yaw=heading*Math.PI/180,sin=Math.sin(yaw),cos=Math.cos(yaw);
    const mix=(a,b,t)=>a+(b-a)*t;
    const unit=t=>Math.max(0,Math.min(1,t));
    const ease=t=>{t=unit(t);return t*t*(3-2*t);};
    const quantize=z=>Math.round(z/cell)*cell;
    const grain=(n,scale)=>n-Math.floor(n/scale)*scale;
    function hash(a,b) {
      let n=Math.imul(a,374761393)+Math.imul(b,668265263);
      n=Math.imul(n^n>>>13,1274126177);
      return ((n^n>>>16)>>>0)/4294967296;
    }
    function noise(u,v) {
      const a=Math.floor(u),b=Math.floor(v),x=ease(u-a),y=ease(v-b);
      return mix(mix(hash(a,b),hash(a+1,b),x),mix(hash(a,b+1),hash(a+1,b+1),x),y);
    }

    const coast=[[-920,284],[-550,292],[-336,288],[-192,254],[-122,205],[-42,193],[40,216],
      [123,232],[180,245],[229,254],[252,272],[283,301],[312,306],[341,296],[397,312],[470,287],
      [540,325],[607,337],[674,351],[735,356],[803,365],[887,337],[970,329],[1048,315],
      [1095,306],[1134,276],[1177,219],[1247,81],[1235,-45],[1226,-142],[1176,-227],[1205,-306],
      [1168,-378],[1095,-501],[1114,-631],[1196,-761],[1420,-1030],[1490,-1480]];
    const dry=[[46,202],[188,208],[346,216],[516,231],[654,244],[811,224],[947,216],
      [1008,115],[1021,-87],[994,-204],[864,-228],[700,-225],[528,-222],[385,-211],[188,-206],[48,-209]];
    const apron=[[-134,-42],[-108,-102],[-36,-131],[35,-118],[77,-77],[97,-54],[98,-14],
      [92,44],[75,91],[20,154],[-39,148],[-109,116],[-155,65]];
    const turning=[[145,-142],[128,-167],[139,-209],[175,-230],[204,-220],[215,-186],[201,-152],[170,-144]];
    const access=[[111,-3,0],[128,-42,0],[154,-101,0],[176,-156,0],[189,-222,0],[183,-283,0],[159,-343,0],
      [146,-422,3.5],[158,-487,3.5],[200,-560,3.5],[187,-618,7],[160,-689,7],[136,-773,7],[183,-870,10.5],[161,-1011,14]];
    const centre=[[74,0,0],[105,0,0],[128,-11,0],[158,-27,0],[205,-26,0],[260,-5,0],[320,21,0],
      [398,47,0],[479,62,0],[564,66,0],[648,63,0],[730,85,0],[807,109,0],[879,124,0],[925,135,0],[962,150,0]];
    const entrance=[[66,0,0],[76,0,0],[101,-5,0],[110,-4,0]];
    const eastDeck=[[73,-8,0],[100,-18,0],[121,-31,0]];
    const westWalk=[[9,146,0],[42,162,0],[66,185,0],[83,193,0],[99,201,0],[109,206,0],
      [152,222,-6],[194,231,-7],[235,245,-8],[272,261,-8],[292,279,-7]];
    const southWalk=[centre.at(-1),[988,163,-1.5],[1012,178,-4],[1036,198,-7],[1048,216,-8.5],[1064,231,-10.5]];
    const westLand=[westWalk.at(-1),[311,287,-7],[323,293,-10.5]];
    const southLand=[southWalk.at(-1),[1084,244,-14],[1103,257,-17.5]];
    const southBank=[southLand.at(-1),[1122,267,-21],[1142,274,-28],[1153,277,waterLevel]];
    const westUnder=[[-12,137,0],[9,146,0],[43,163,-1],[67,185,-4],[109,206,-8],[152,222,-12],
      [194,231,-13],[235,245,-14],[272,261,-11],[292,279,-7]];
    const southUnder=[[939,136,0],[962,150,0],[988,163,-4.5],[1012,178,-8],[1036,198,-12],[1048,216,-14],southWalk.at(-1)];
    const walks=[{label:'west',points:westWalk,width:14,raisedFrom:5},{label:'south',points:southWalk,width:16,raisedFrom:0}];

    const colors={
      meadow:'#8b9476',heather:'#808b71',lichen:'#999f84',rockMoss:'#8d917a',quartzite:'#b3aea2',
      quartzFracture:'#938893',quartzVein:'#cec4c3',ledgeDark:'#807983',rockFace:'#8c877d',
      birchFloor:'#819376',pineFloor:'#657f67',pineShade:'#576f5e',
      trail:'#b3ad99',trailEdge:'#a1a18d',trace:'#aaa38f',
      packedGravel:'#aaa79d',roadEdge:'#939589',turningGravel:'#b4b0a4',gravelWear:'#a19f95',
      porchPlank:'#b9a987',porchSeam:'#a2967b',sill:'#c9ba99',walkPlank:'#c0a885',walkJoint:'#a89476',
      quartzLanding:'#c5bcbd',shoreGravel:'#a59f90',shoreDamp:'#898b81',
      lakeDeep:'#426c73',lakeBlue:'#4c7479',lakeShelf:'#668785',lakeRim:'#7c9284',
    };
    const waterMaterials=new Set(['lakeDeep','lakeBlue','lakeShelf','lakeRim']);
    const shallowMaterials=new Set(['lakeShelf','lakeRim']);
    const walkableMaterials=['ground',...Object.keys(colors).filter(m=>!waterMaterials.has(m))];

    function inside(points) {
      return (u,v)=>{
        let yes=false;
        for(let i=0,j=points.length-1;i<points.length;j=i++) {
          const [a,b]=points[i],[c,d]=points[j];
          if((b>v)!==(d>v)&&u<a+(c-a)*(v-b)/(d-b))yes=!yes;
        }
        return yes;
      };
    }
    function path(points,reach) {
      const bins=new Map(),size=96;
      let along=0;
      for(let i=1;i<points.length;i++) {
        const [u,v,z=0]=points[i-1],[a,b,h=0]=points[i],du=a-u,dv=b-v,len=Math.hypot(du,dv);
        const item={u,v,z,du,dv,dz:h-z,len,along};
        along+=len;
        for(let x=Math.floor((Math.min(u,a)-reach)/size);x<=Math.floor((Math.max(u,a)+reach)/size);x++) {
          for(let y=Math.floor((Math.min(v,b)-reach)/size);y<=Math.floor((Math.max(v,b)+reach)/size);y++) {
            const key=x*128+y;
            if(!bins.has(key))bins.set(key,[]);
            bins.get(key).push(item);
          }
        }
      }
      return (u,v)=>{
        let nearest=reach*reach,hit=null;
        for(const s of bins.get(Math.floor(u/size)*128+Math.floor(v/size))??[]) {
          const a=u-s.u,b=v-s.v,t=unit((s.du*a+s.dv*b)/(s.len*s.len));
          const d=(a-t*s.du)**2+(b-t*s.dv)**2;
          if(d>=nearest)continue;
          nearest=d;
          hit={d:Math.sqrt(d),z:s.z+t*s.dz,along:s.along+t*s.len};
        }
        return hit;
      };
    }
    function outsideCoast(points) {
      const bent=points.flatMap((p,i)=>{
        const q=points[i+1];
        return q?[p,[mix(p[0],q[0],.46)+2*Math.sin(i*2.28),mix(p[1],q[1],.46)+4*Math.cos(i*1.43)]]:[p];
      });
      return bent.map(([u,v],i)=>{
        const a=bent[Math.max(0,i-1)],b=bent[Math.min(bent.length-1,i+1)];
        const du=b[0]-a[0],dv=b[1]-a[1],len=Math.hypot(du,dv);
        const breadth=13+3.4*Math.sin(u/122)+3.2*Math.sin(i*.89)+3.5*ease((u-1004)/145)
          -6.1*ease(1-Math.abs(u-1129)/68);
        return [u-dv/len*breadth,v+du/len*breadth];
      });
    }

    const shorePath=outsideCoast(coast),tail=[[-920,-1530]];
    const insideDry=inside([...shorePath,...tail]),insideUpper=inside([...coast,...tail]);
    const mission=inside(dry),forecourt=inside(apron),turnaround=inside(turning);
    const apronLip=path([...apron,apron[0]],6);
    const turningLip=path([...turning,turning[0]],10);
    const shoreHit=path(shorePath,130),rockRim=path(coast,112);
    const accessHit=path(access,54),centreHit=path(centre,44),doorHit=path(entrance,28),eastHit=path(eastDeck,29);
    const shoreBoard=path(westWalk,52),endBoard=path(southWalk,51);
    const westTop=path(westWalk.slice(0,walks[0].raisedFrom+1),18);
    const shoreUnder=path(westUnder,53),endUnder=path(southUnder,64),bankHit=path(southBank,43);
    const westRock=path(westLand,32),southRock=path(southLand,37);
    const reserve=(u,v)=>u>=47&&u<=949&&Math.abs(v)<=190;
    const support=(u,v)=>u>=-129&&u<=69&&v>=-133&&v<=97||forecourt(u,v)||(apronLip(u,v)?.d??Infinity)<=4.5;
    const paths=[[accessHit,20],[centreHit,15],[eastHit,12],[shoreBoard,9],[endBoard,11],[westRock,17],[southRock,19]];
    function nearTrail(u,v,margin=0) {
      return forecourt(u,v)||turnaround(u,v)||paths.some(([near,width])=>(near(u,v)?.d??Infinity)<=width+margin);
    }

    function sample(u,v) {
      const broad=noise(u/97,v/86),detail=noise(u/21,v/19),moss=noise(u/53,v/41);
      const fissure=noise(u/48+v/31,v/14-u/152);
      const edge=shoreHit(u,v)?.d??150;
      if(!insideDry(u,v)) {
        const shallows=edge<11+8*detail?'lakeRim':edge<28+15*moss?'lakeShelf':null;
        return {z:waterLevel,material:shallows??(broad>.51?'lakeBlue':'lakeDeep')};
      }

      const rim=rockRim(u,v)?.d??120;
      const lithic=insideUpper(u,v)?rim:-rim;
      const forest=ease((-v-160+33*Math.sin(u/137)+26*Math.cos(u/189))/219);
      const hill=(2+24*broad+13*moss)*ease((-v-193)/297);
      let z=hill;
      let material=forest>.59?(broad<.39?'pineShade':moss>.62?'birchFloor':'pineFloor'):
        forest>.29&&moss>.39?'birchFloor':moss>.60?'lichen':broad>.47?'meadow':'heather';
      let face=material;
      if(lithic<83) {
        const bank=-8.8+(broad-.5)*9;
        z=lithic>=0?mix(bank,z,ease(lithic/87)):
          mix(waterLevel+2.9,bank,ease(edge/(12+5*broad)));
        if(edge<6.5)material='shoreDamp';
        else if(lithic<-2.5)material='shoreGravel';
        else if(lithic<32||fissure>.51)material=fissure<.30?'quartzFracture':moss>.58?'rockMoss':'quartzite';
        else material=moss>.53?'lichen':'heather';
        face=fissure<.40?'ledgeDark':fissure>.65?'quartzite':'rockFace';
      } else if(fissure>.73&&moss<.58) {
        material=detail>.53?'quartzite':'rockMoss';
      }

      const track=accessHit(u,v),walk=centreHit(u,v);
      if(track&&track.d<40) {
        z=mix(z,track.z,1-ease((track.d-16)/24));
        if(track.d<20.5)material=track.d>15?'roadEdge':detail>.73?'gravelWear':'packedGravel';
      }
      if(turnaround(u,v)) {
        z=0;
        material=(turningLip(u,v)?.d??Infinity)<4.4&&(!track||track.d>12)?'roadEdge':
          detail>.58||moss>.55?'turningGravel':'packedGravel';
      }
      if(walk&&walk.d<24) {
        z=mix(z,walk.z,1-ease((walk.d-10)/14));
        if(walk.d<14.5)material=walk.d>9.4?'trailEdge':detail>.69?'trace':'trail';
      }

      for(const [near,width] of [[shoreUnder,26],[endUnder,32]]) {
        const hit=near(u,v);
        if(hit){const k=1-ease((hit.d-10)/width);z=mix(z,Math.min(z,hit.z),k);}
      }
      for(const [near,width] of [[westRock,13],[southRock,15],[bankHit,12]]) {
        const p=near(u,v);
        if(!p||p.d>width+12)continue;
        z=mix(z,p.z,1-ease((p.d-width)/12));
        if(p.d<width+3) {
          material=near===bankHit&&p.along>8?(detail>.58?'quartzite':'shoreGravel'):
            grain(p.along+2.4*(u-v)/9,13.5)<3.0?'quartzVein':'quartzLanding';
          face='rockFace';
        }
      }

      if(support(u,v))z=0;
      if(forecourt(u,v))material=grain(u-69+.07*v,10.5)<2.5?'porchSeam':'porchPlank';
      const east=eastHit(u,v),door=doorHit(u,v);
      if(east&&east.d<=10.9||door&&door.d<=12) {
        z=0;
        material=u>=72&&u<=81&&Math.abs(v)<13?'sill':grain(u-69,9.5)<2.45?'porchSeam':'porchPlank';
      }

      let underDeck=false;
      for(const [near,width] of [[shoreBoard,10],[endBoard,11]]) {
        const p=near(u,v);
        if(!p||p.d>width+4)continue;
        const contact=near===shoreBoard?westWalk:southWalk;
        const [a,b,h]=contact[0],[c,d,t]=contact.at(-1);
        if(Math.hypot(u-a,v-b)<width+3)z=h;
        else if(Math.hypot(u-c,v-d)<width+2) {z=t;material='quartzLanding';}
        else if(p.d<width) {
          z=Math.min(z,p.z-1.65);
          underDeck=p.z<0;
        }
      }
      const firstBoard=westTop(u,v);
      if(firstBoard&&firstBoard.d<=7.8) {
        z=firstBoard.z;
        material=grain(firstBoard.along,15.3)<3.65?'walkJoint':'walkPlank';
      }
      if(reserve(u,v)||mission(u,v)&&!underDeck)z=0;
      return {z:Math.max(waterLevel+cell,z),material,face};
    }

    const snap=(u,v)=>[500+Math.round((u-500)/cell)*cell,Math.round(v/cell)*cell];
    const elevation=(u,v)=>quantize(sample(...snap(u,v)).z);
    const shadeSteps=[.70,.80,.89,.95,1,1.056,1.118];
    const terrain={base:'land',color:colors.lakeDeep,colors,shadeSteps,walkableMaterials,sample,elevation,nearTrail,
      waterLevel,shorePath,walks,westLand,southLand,southBank,entrance,eastDeck,centre,access,
      features:[{shape:'area',level:0,material:'meadow',points:[[47,-189],[949,-189],[949,189],[47,189]]
        .map(([u,v])=>[-(u-500)*sin-v*cos,(u-500)*cos-v*sin])}],
      build(renderer,camera) {
        const grid=createFieldTerrainGrid(),{width,half,area}=grid,origin=12;
        const palettes={},materials=[],waterColors=[],shallowWaterColors=[];
        for(const [material,color] of Object.entries(colors)) {
          const n=Number.parseInt(color.slice(1),16),rgb=[n>>>16,n>>>8&255,n&255];
          const codes=shadeSteps.map(t=>rgb.reduce((s,c)=>(s<<8)|Math.min(255,Math.round(c*t)),0));
          const start=palettes[material]=grid.ramp(...codes);
          for(let j=0;j<codes.length;j++)materials[start+j]=material;
          if(waterMaterials.has(material))waterColors.push(...codes);
          if(shallowMaterials.has(material))shallowWaterColors.push(...codes);
        }
        const heights=new Uint8Array(area),tops=new Uint16Array(area),walls=new Uint16Array(area);
        const raw=new Float32Array(area),shadeLand=new Uint8Array(area);
        let highest=origin;
        for(let r=0;r<width;r++)for(let c=0;c<width;c++) {
          const i=r*width+c,u=500+(r-half)*cell,v=(half-c)*cell,s=sample(u,v);
          raw[i]=s.z;
          const h=heights[i]=origin+Math.round(s.z/cell);
          tops[i]=palettes[s.material];walls[i]=palettes[s.face??s.material];
          shadeLand[i]=waterMaterials.has(s.material)?0:1;
          highest=Math.max(h,highest);
        }
        for(let r=0;r<width;r++)for(let c=0;c<width;c++) {
          const i=r*width+c,z=raw[i];
          const du=((r+1<width?raw[i+width]:z)-(r?raw[i-width]:z))/(cell*2);
          const dv=((c?raw[i-1]:z)-(c+1<width?raw[i+1]:z))/(cell*2);
          tops[i]+=4+(shadeLand[i]?Math.round(Math.max(-1.8,Math.min(1.5,1.34*(.63*du+dv)))):0);
        }
        const surface={...renderer,drawStack(canvas,volume,angle,options) {
          return renderer.drawStack(canvas,volume,angle,{...options,surface:true});
        }};
        const baked=bakeFieldTerrain(surface,camera,grid,origin,heights,tops,highest,(r,c,i,h)=>
          walls[i]+(shadeLand[i]?2+Number(grain(h+Math.floor((r+2*c)/29),5)>1):4));
        function materialAt(u,v) {
          const r=Math.round((u-500)/cell)+half,c=half-Math.round(v/cell);
          return r>=0&&r<width&&c>=0&&c<width?materials[tops[r*width+c]]:null;
        }
        return {...baked,materialAt,waterLevel,shorePath,nearTrail,waterColors,shallowWaterColors,
          isWater(u,v){return waterMaterials.has(materialAt(u,v));}};
      },
    };

    const assets=[],props=[],feet=[];
    const wood={board:['#a58e71','#c1aa89','#cdb995'],boardLight:['#b49c7d','#cbb08a','#d7bf97'],
      boardShade:['#988269','#ae9776','#baa381'],beam:['#655849','#7d6b54','#99866d'],
      rim:['#ae9271','#c5aa87','#d2b594'],post:['#71604d','#836f56','#a08d74']};
    for(const walk of walks)for(let i=walk.raisedFrom+1;i<walk.points.length;i++) {
      const [u,v,z]=walk.points[i-1],[a,b,h]=walk.points[i];
      const du=a-u,dv=b-v,len=Math.hypot(du,dv),half=len/2,radius=walk.width/2,voxel=1.4;
      const originU=(u+a)/2,originV=(v+b)/2,angle=heading+Math.atan2(dv,du)*180/Math.PI;
      const floor=along=>mix(z,h,unit((along+half)/len));
      const xy=(y,x)=>[originU+(du*y+dv*x)/len,originV+(dv*y-du*x)/len];
      const supports=[];
      if(len>15)for(const y of len>36?[-half+7,0,half-7]:[0])for(const x of [-radius+2,radius-2]) {
        const [wx,wy]=xy(y,x),ground=elevation(wx,wy);
        if(floor(y)-ground<=2.75)continue;
        const footprint=[-1.24,0,1.24].flatMap(dy=>[-1.2,0,1.2].map(dx=>xy(y+dy,x+dx)));
        const base=Math.min(...footprint.map(p=>elevation(...p)));
        supports.push([y,x,base]);
        feet.push({walk:walk.label,u:wx,v:wy,z:ground,base,footprint,deck:floor(y)});
      }
      const base=Math.min(z,h,...supports.map(p=>p[2]))-2.8;
      const parts=[];
      function shape(kind,args,material) {
        parts.push(`${kind} ${args.map(n=>Number((n/voxel).toFixed(3))).join(' ')} ${material}`);
      }
      function beam(x,y0,y1,z0,z1,r,material) {shape('l',[x,y0,z0-base,x,y1,z1-base,r],material);}
      const count=Math.max(2,Math.round(len/4.95)),step=len/count;
      for(let j=0;j<count;j++) {
        const y=-half+(j+.5)*step,extra=(j===0&&i>1||j===count-1&&i<walk.points.length-1)?1.45:.18;
        shape('b',[0,y,floor(y)-base-.58,radius,step/2+extra,1.0,.16],
          j%7===0?'boardShade':j%7<=3?'boardLight':'board');
      }
      for(const x of [-radius+1.1,radius-1.1]) {
        beam(x,-half-.55,half+.55,z-1.7,h-1.7,1.22,'beam');
        const skipStart=i===1?4.5:0,skipEnd=i===walk.points.length-1?4.5:0;
        beam(x,-half+skipStart,half-skipEnd,floor(-half+skipStart)+1.05,floor(half-skipEnd)+1.05,1.02,'rim');
      }
      for(const [y,x,foot] of supports) {
        const top=floor(y)-.75;
        shape('b',[x,y,(top+foot)/2-base,1.2,1.24,(top-foot)/2+.45,.18],'post');
      }
      const label=`se-${walk.label}-walk-${i}`;
      assets.push({label,parts,colors:wood,surface:true,lattice:true,bounds:{radius:Math.ceil(half/voxel)+7,height:33}});
      props.push({label,at:[[originU,originV,voxel,angle,null,1,base]]});
    }
    terrain.walkFeet=feet;
    return {terrain,assets,props};
  }

  function swedenScenery(terrain) {
    const assets=[],props=[],forms=new Map();
    const colors={
      ash:["#777178","#9a9497","#bdb9b2"], tan:["#807674","#a29b90","#c2bbab"],
      lil:["#756975","#938793","#afa2a7"], slate:["#6c6970","#8b8890","#b1aba9"],
      ice:["#8e9282","#a7aa94","#c2c3ae"], ink:["#575551","#6f6a64","#878078"],
      iv:["#827b68","#b2aa92","#d1c8ae"], wood:["#5f4c3a","#79644b","#998364"],
      moss:["#4a5b3e","#687c52","#899866"], lime:["#65764c","#84945e","#a1a874"],
      sea:["#455847","#596e53","#788b63"], deep:["#394e3d","#4c674e","#647e5b"],
      tea:["#555b43","#6f7753","#8d9169"], clay:["#685745","#836950","#9c8060"],
      gold:["#777852","#939361","#a8a275"],
    };
    const round=value=>+value.toFixed(3);

    function form(name,reach,top,foot,make,surface=false) {
      const label=`se-laponia-${name}`,{parts,box,rod}=swedenModel(1,0,0);
      const oval=(u,v,z,ru,rv,rz,material)=>parts.push(`e ${[-v,u,z,rv,ru,rz].map(round).join(" ")} ${material}`);
      make({box,oval,rod});
      assets.push({label,parts,colors,bounds:{radius:Math.ceil(reach)+2,height:Math.ceil(top)+3},surface,lattice:true});
      const at=[];
      props.push({label,at});
      forms.set(name,{reach,top,foot,at});
    }

    // Broad scoured surfaces step down into fractured, mauve-gray faces.
    function shelf({box},profile,z,h,material) {
      for(let i=1;i<profile.length;i++) {
        const [a,left,right]=profile[i-1],[b,lo,hi]=profile[i];
        const steps=Math.max(1,Math.ceil((b-a)/1.35));
        for(let s=0;s<steps;s++) {
          const t=(s+.5)/steps;
          box(a+(b-a)*s/steps-.12,a+(b-a)*(s+1)/steps+.12,
            left+(lo-left)*t,right+(hi-right)*t,z,h,material);
        }
      }
    }

    form("ledge",15,6,14,shape=>{
      shelf(shape,[[-14,-2,2],[-11,-5.8,5.6],[-3,-7.7,7.2],[6,-8.1,6.8],[12,-4.9,5.2],[14,-1.4,2.6]],0,3.05,"lil");
      shelf(shape,[[-12,-1.4,1.7],[-8.6,-5.25,3.94],[.6,-6.9,4.3],[5.3,-6.7,2.5],[10.8,-3.1,1.75]],2.6,5.15,"ash");
      shelf(shape,[[-7.8,3.73,5],[-3.8,3.46,6.45],[4,2.64,6.05],[10.3,2.35,4.7],[12.4,1.78,3.1]],2.52,3.94,"tan");
      const {oval}=shape;
      oval(-5.2,-2.2,4.86,2.9,2.0,.71,"ice");
      oval(4.7,-4.35,5,2.1,1.2,.65,"moss");
      oval(-2.8,5,3.61,2.45,1.2,.8,"tea");
    },true);

    form("split-rock",13,8,12.5,shape=>{
      shelf(shape,[[-11.7,-1,1.8],[-10,-4.85,5.9],[-2,-7.7,7.6],[5,-6.5,7.4],[10.1,-4,4],[12.7,-1,1.6]],0,3.33,"slate");
      shelf(shape,[[-10,-1.7,2.8],[-7.4,-4.5,5.1],[-1.3,-5.5,6.4],[2.1,-4.7,5.5],[3.83,-3.0,3.1]],3.03,6.1,"lil");
      shelf(shape,[[-7.8,-2.03,2.2],[-5.15,-4.07,4.02],[-.9,-4.5,5.05],[1.65,-2.72,3.78]],5.74,7.58,"tan");
      shelf(shape,[[3.67,-5.45,5.45],[7.26,-5.16,5.78],[10.1,-3.1,4.16],[12.2,-1.25,1.58]],2.9,4.68,"ash");
      shape.oval(-5.0,1.2,7.27,2.55,1.85,.69,"tea");
      shape.oval(6.6,2.52,4.38,1.85,1.55,.71,"ice");
    },true);

    form("weathered-stone",9.3,7,8.8,shape=>{
      shelf(shape,[[-8.4,-.8,1.9],[-6.5,-4.6,3.5],[-1.8,-6.0,6.0],[4.1,-4.6,5.8],[7.6,-3,2.8],[9,-.4,.9]],0,3.2,"lil");
      shelf(shape,[[-7.5,-.6,1.45],[-4.75,-3.5,3],[-.4,-4.65,4.1],[5.05,-2.0,4.65],[5.9,-.5,1.8]],2.8,5.65,"ash");
      shape.oval(-1.4,1.1,5.16,4.16,2.85,1.13,"tan");
      shape.oval(-2.9,-.35,5.68,2.2,1.29,.58,"tea");
    },true);

    form("rock-chips",6.5,4.2,6.2,shape=>{
      shelf(shape,[[-6,-1,1.8],[-3.8,-3.4,2.9],[1.25,-2.25,2.4],[2.8,-.65,.45]],0,2.65,"lil");
      shelf(shape,[[-5.2,-1.35,.48],[-2.82,-2.4,1.67],[.55,-1.24,.7]],2.4,3.74,"ash");
      shelf(shape,[[2,-3.3,1.94],[4,-3.22,3.38],[6.2,-1.62,1.27]],0,2.36,"tan");
      shape.oval(-3,-.45,3.37,1.45,1.19,.72,"ice");
    },true);

    function birch({box,rod,oval},lean,tall) {
      const height=tall?23:17;
      box(-1.33,1.3,-1.26,1.28,0,1.6,"iv");
      rod([0,0,.35],[2.45*lean,-.55,height*.59],1.08,"iv");
      rod([2.27*lean,-.54,height*.56],[4.72*lean,-1.35,height*.95],.72,"iv");
      rod([.72*lean,.2,height*.21],[-2.65*lean,2.82,height*.67],.75,"iv");
      rod([-2.58*lean,2.72,height*.65],[-5.75*lean,3.85,height*.81],.58,"wood");
      rod([1.88*lean,-.25,height*.52],[2.0*lean,-5.3,height*.75],.62,"wood");
      rod([.68*lean,.84,3.45],[1.31*lean,.84,4.1],.53,"ink");
      rod([1.55*lean,.47,8],[2.15*lean,.36,8.2],.51,"ink");
      oval(-4.52*lean,3.15,height*.74,4.05,3.82,height*.19,"sea");
      oval(-5.45*lean,4.0,height*.83,3.09,2.85,height*.15,"moss");
      oval(2.28*lean,-4.22,height*.75,3.65,4.45,height*.16,"moss");
      oval(5.06*lean,-1.71,height*.89,4.06,3.3,height*.18,"moss");
      oval(4.13*lean,.62,height*.94,3.4,3.49,height*.16,"lime");
      oval(.31*lean,1.78,height*.78,3.52,3.1,height*.16,"moss");
    }

    form("forked-birch",10.5,19,1.7,shape=>birch(shape,-1,false));
    form("young-birch",10.5,26,1.7,shape=>birch(shape,1,true));

    function pine({box,rod,oval},lean,tall) {
      const h=tall?28:23;
      box(-1.3,1.3,-1.27,1.28,0,1.7,"wood");
      rod([0,0,.55],[lean*1.86,-.23,h*.96],1.09,"wood");
      for(const [z,u,v,ru,rv] of [[.46,-3.1,3.3,4.6,4.65],[.53,3.22,-2.85,5.0,3.5],
        [.63,-1.85,-3.4,4.45,4.1],[.71,3.58,1.9,4.25,3.7],
        [.80,.06,-1.02,4.25,3.85],[.89,2.22,.16,2.83,2.65]]) {
        rod([lean*u*.1,0,h*z-.99],[lean*u,v,h*z],.72,"wood");
        oval(lean*u,v,h*z,ru,rv,h*(.082+z*.036),z<.66?"deep":"sea");
        oval(lean*u+.33,v-.55,h*z+.9,ru*.74,rv*.7,h*.087,"moss");
      }
      oval(lean*1.53,-.62,h*.94,2.37,2.08,h*.08,"sea");
    }

    form("wind-pine",10.5,29,1.7,shape=>pine(shape,-1,true));
    form("low-pine",10.5,24,1.7,shape=>pine(shape,1,false));

    form("dwarf-birch",6.2,6.5,3.6,({box,rod,oval})=>{
      box(-1.95,1.7,-1.65,1.87,0,1.25,"tea");
      for(const [u,v,z,ru,rv,rz,material] of [[-2.95,1.6,2.55,3.0,2.7,2.05,"moss"],
        [-.75,-2.96,3.45,2.8,2.75,1.79,"sea"],[2.9,1.4,3.5,3.1,2.8,2.42,"lime"],
        [.5,-.3,4.21,2.95,3.1,1.94,"moss"]]) {
        rod([0,0,.45],[u,v,z],.75,"tea");
        oval(u,v,z,ru,rv,rz,material);
      }
    },true);

    form("heather",5.7,4.2,3.6,({box,oval})=>{
      box(-2,2,-2,2,0,1.5,"tea");
      oval(-2.85,-1.69,1.85,2.4,2.9,1.84,"tea");
      oval(.73,1.61,2.23,3.86,2.76,1.95,"clay");
      oval(3.14,-.5,1.6,2.45,2.13,1.45,"gold");
    },true);

    const dryGround=material=>!/(water|lake|wet|pool|gravel|deck|board|trail|walk|pavement)/i.test(material??"water");
    function place(name,u,v,size,turn) {
      const item=forms.get(name),radius=item.reach*size+2.1,root=item.foot*size;
      if(terrain.nearTrail?.(u,v,radius+5))return false;
      const limit=Math.ceil(root/3.5)*3.5;
      let base=Infinity,high=-Infinity;
      for(let a=-limit;a<=limit;a+=3.5)for(let b=-limit;b<=limit;b+=3.5) {
        if(Math.hypot(a,b)>root+2.3)continue;
        const z=terrain.elevation(u+a,v+b);
        if(z<-25||!dryGround(terrain.sample(u+a,v+b).material))return false;
        base=Math.min(base,z);
        high=Math.max(high,z);
      }
      if(high-base>item.top*size+1)return false;
      const z=base+item.top*size,pad=7.2;
      // A crown or high rock face can project over the flat lane even when its root is outside it.
      if(u+radius-1.43*base>=57.5-pad && u-radius-1.43*z<=943.5+pad &&
        v+radius-1.766*base>=-185-pad && v-radius-1.766*z<=185+pad)return false;
      item.at.push([u,v,size,309+turn,null,1,base]);
      return true;
    }

    for(const [name,u,v,size,turn] of [
      ["split-rock",-136,195,1.73,-31],["ledge",-107,184,1.55,8],["weathered-stone",-75,177,1.3,-38],
      ["ledge",135,245,1.36,14],["split-rock",220,260,1.32,-17],["weathered-stone",298,256,1.55,15],
      ["ledge",359,274,1.91,-9],["rock-chips",391,264,1.24,6],["split-rock",451,271,1.75,23],
      ["ledge",509,283,1.91,-28],["split-rock",541,295,1.45,15],["rock-chips",561,280,1.3,32],
      ["split-rock",650,307,1.65,-6],["ledge",704,307,1.86,17],["weathered-stone",731,327,1.72,-39],
      ["ledge",785,324,1.95,-20],["rock-chips",813,338,1.48,16],["split-rock",868,311,1.59,-16],
      ["weathered-stone",900,308,1.51,24],["ledge",949,279,1.58,-27],["ledge",979,285,1.91,9],
      ["split-rock",1035,279,1.52,-26],["rock-chips",1058,289,1.27,20],
      ["split-rock",1116,229,1.52,22],["ledge",1154,213,1.82,31],["rock-chips",1134,194,1.25,-34],
      ["weathered-stone",1184,164,1.67,15],["split-rock",1198,104,1.52,-19],["ledge",1215,52,1.65,35],
      ["split-rock",422,-257,1.78,-24],["rock-chips",448,-243,1.30,8],["ledge",480,-244,1.63,19],
      ["weathered-stone",536,-268,1.41,-8],["ledge",641,-255,1.88,15],["rock-chips",676,-261,1.43,-15],
      ["ledge",804,-344,1.86,-25],["split-rock",854,-309,1.61,14],
      ["weathered-stone",972,-303,1.54,26],["split-rock",1072,-167,1.85,-23],
      ["weathered-stone",1115,-79,1.50,17],["rock-chips",1146,-102,1.26,-25],
    ])place(name,u,v,size,turn);

    let seed=75181;
    const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/2**32);
    const jitter=()=>(random()+random()+random()-1.5)/1.5;
    const occupied=[];
    for(const [u,v,spanU,spanV,count,kind] of [
      [-217,-383,139,104,25,"pine"],[-57,-262,95,64,15,"birch"],[143,-363,117,65,18,"pine"],
      [275,-501,140,101,28,"pine"],[371,-282,62,48,13,"birch"],[494,-358,105,73,17,"pine"],
      [660,-431,110,87,24,"pine"],[827,-341,121,69,24,"birch"],[983,-353,125,95,25,"birch"],
      [1069,-230,88,72,12,"birch"],[344,263,50,24,13,"shore"],[462,277,50,20,9,"shore"],
      [612,304,76,26,13,"shore"],[743,303,70,27,17,"shore"],[876,297,66,22,10,"shore"],
      [1011,282,53,28,9,"shore"],[1125,149,85,38,14,"shore"],[1106,3,71,45,11,"shore"],
    ])for(let i=0;i<count;i++) {
      const t=jitter(),a=Math.round(u+spanU*t),b=Math.round(v+spanV*(t*.24+jitter()*.82));
      const chance=random(),rim=kind==="shore";
      let name,size,gap;
      if(chance<(rim ? .62 : .22)) {
        name=random()>.35?"dwarf-birch":"heather";
        size=[1.12,1.3,1.51,1.65][Math.floor(random()*4)];gap=8;
      } else if(kind==="pine"&&chance>.47) {
        name=random()>.47?"wind-pine":"low-pine";
        size=[1.06,1.23,1.38,1.52][Math.floor(random()*4)];gap=15;
      } else {
        name=rim||random()>.45?"forked-birch":"young-birch";
        size=[1.06,1.18,1.3,1.46][Math.floor(random()*(rim?3:4))];gap=rim?12:15;
      }
      const turn=[-36,-17,14,37][Math.floor(random()*4)];
      if(occupied.some(([x,y,min])=>Math.hypot(x-a,y-b)<(gap+min)/2))continue;
      if(place(name,a,b,size,turn))occupied.push([a,b,gap]);
    }
    return {assets,props:props.filter(prop=>prop.at.length)};
  }

  function swedenWaterMotion(ground,camera) {
    const pack=rgb=>(0xff000000|(rgb&255)<<16|rgb&0xff00|rgb>>>16)>>>0;
    const wet=new Set(ground.waterColors.map(pack));
    const shallows=new Set(ground.shallowWaterColors.map(pack));
    const masks=new WeakMap(), level=ground.waterLevel;
    const yaw=camera.heading*Math.PI/180,sin=Math.sin(yaw),cos=Math.cos(yaw),pitch=camera.pitch;
    const fraction=n=>n-Math.floor(n);
    const random=i=>fraction(Math.sin(i*36.791+1.293)*43758.5453);
    const open=[], shore=[];
    for(let row=0;row<33;row++)for(let col=0;col<23;col++) {
      const i=row*37+col,j=random(i);
      const u=-1000+row*93+37*(j-.5),v=-490+col*82+34*(random(i+719)-.5);
      if(ground.isWater(u,v))open.push({u,v,j,length:6+15*random(i+1581)});
    }
    for(let i=1;i<ground.shorePath.length;i++) {
      const [u,v]=ground.shorePath[i-1],[a,b]=ground.shorePath[i];
      const length=Math.hypot(a-u,b-v);
      if(length<15)continue;
      const du=(a-u)/length,dv=(b-v)/length;
      const side=ground.isWater((u+a)/2-24*dv,(v+b)/2+24*du)?1:-1;
      const count=Math.max(1,Math.round(length/53));
      for(let k=0;k<count;k++) {
        const j=random(1493+i*17+k);
        const mid=length*(k+.35+.3*j)/count;
        shore.push({u:u+du*mid,v:v+dv*mid,du,dv,nu:-dv*side,nv:du*side,j,
          length:Math.min(length/count*.76,12+j*14)});
      }
    }

    return (ctx,scene,seconds)=>{
      if(seconds==null)return;
      const {width,height,scale,middle}=scene;
      let mask=masks.get(scene);
      if(!mask) {
        const pixels=new Uint32Array(ctx.getImageData(0,0,width,height).data.buffer);
        mask=Uint8Array.from(pixels,color=>!wet.has(color)?0:shallows.has(color)?2:1);
        masks.set(scene,mask);
      }

      function stroke(group,length,opacity,u,v,du,dv,bend) {
        let previous=-1;
        for(let d=0;d<length;d+=1.55) {
          const p=d-length/2,a=u+du*p,b=v+dv*p+.85*Math.sin(p*.24+bend);
          const x=Math.round(width/2+(-(a-500)*sin-b*cos)*scale);
          const y=Math.round(middle+(((a-500)*cos-b*sin)*pitch-level)*scale);
          const index=y*width+x;
          if(x<0||x>=width||y<0||y>=height||index===previous||mask[index]!==group||!ground.isWater(a,b))continue;
          ctx.globalAlpha=opacity*Math.sin(Math.PI*(d+1)/(length+2));
          ctx.fillRect(x,y,1,1);
          previous=index;
        }
      }

      ctx.save();
      for(const wave of open) {
        const phase=fraction(seconds*(.154+wave.j*.029)+wave.j);
        const strength=Math.sin(Math.PI*phase)*(.153+wave.j*.114);
        ctx.fillStyle=wave.j>.79?'#9ab7bb':'#7e9fa6';
        stroke(1,wave.length,strength,wave.u-6.4*phase,wave.v-13*phase,1,-.48,phase*2.2);
      }
      for(const wave of shore) {
        const phase=fraction(seconds*.174+wave.j);
        const offset=14.1+(1-phase)*(15.6+3*wave.j);
        const strength=(.247+wave.j*.095)*Math.sin(Math.PI*phase);
        ctx.fillStyle=wave.j>.75?'#a5bfb6':'#91aaa1';
        stroke(2,wave.length,strength,wave.u+wave.nu*offset,wave.v+wave.nv*offset,
          wave.du,wave.dv,phase*2.2);
      }
      ctx.restore();
    };
  }

  const naturum=swedenNaturum();
  const swedenLand=swedenTerrain();
  const {terrain}=swedenLand;

  registerRegionalField({
    country:"eu",id:11,key:"sweden",place:"スウェーデン",name:"ラポニア自然案内所とラーンガス湖",
    site:"ノールボッテン県イェリヴァーレ、ストーラ・ショーファレット国立公園ヴィエダスニャルッガ岬",
    landmark:"ラポニア自然案内所（Naturum Laponia）の南口",
    description:"横木を重ねた円形の自然案内所。屋根は開いた中庭に向かって低くなる。南の戸を出ると、東の砂利道は林へ、西の板道はラーンガス湖の珪岩の岸へ向かう。岬を南へたどると、板道の終わりで乾いた岩棚に着く。戦場では、岬の道を短くまとめ、歩道の周りに乾いた地面を広げた。",
    sources:[
      ["ラポニア運営団体・自然案内所と歩道","https://laponia.nu/en/naturum-laponia/"],
      ["スウェーデン木材協会・竣工写真、外周の横木、屋根と中庭","https://www.swedishwood.com/publications/wood-magazine/2014-4/naturum_laponia_was_made_for_extreme_weather/"],
      ["スウェーデン木材協会・自然案内所の竣工平面","https://www.swedishwood.com/siteassets/5.5-tidningen-tra/2-tidningen-i-pdf/tra-2014-nr-4.pdf#page=25"],
      ["シャルマース工科大学・自然案内所の建築模型","https://odr.chalmers.se/items/eddb2db7-999c-4f80-9b27-24626e95bcbe"],
      ["イェリヴァーレ市・岬の土地利用図と等高線","https://thisisgallivare.com/download/18.25089f9518935ff7f70291f1/1689115351543/Laga%20kraft%20DP%C3%84%20plankarta.pdf#page=1"],
      ["スウェーデン測量庁・2024年7月14日の正射資料","https://api.lantmateriet.se/stac-bild/v1/collections/orto-j6-2024/items/o74850_6400_50_mq24"],
      ["ラポニア運営団体・国立公園の地質とショーファレット珪岩","https://laponia.nu/wp-content/uploads/2023/09/StuorMuorkke_ENG_4000ex_100x210mm.pdf#page=9"],
    ],
    terrain,fort:naturum.parts,fortScale:naturum.unit,
    build(art,{renderer,model,sceneryFrame}) {
      const ground=terrain.build(renderer,art.camera);
      const layers=[swedenLand,swedenDeck(),swedenScenery(terrain)];
      const assets=layers.flatMap(layer=>layer.assets),props=layers.flatMap(layer=>layer.props);
      const {frame,paint,models}=swedenFrames(renderer,sceneryFrame,assets);
      let baseZ;
      const support={...ground,elevation(u,v) {return baseZ??ground.elevation(u,v);}};
      const scene=createFieldScenery(support,frame,terrain.color,art.camera.pitch);
      for(const item of models.values())model(item.label,item.parts,item.angle??swedenHeading,item.surface);
      for(const prop of props)for(const [u,v,size,angle=prop.angle??swedenHeading,motion=prop.motion,stretch,z] of prop.at) {
        baseZ=z;
        scene.place(prop.label,u,v,size,angle,motion,stretch);
      }
      baseZ=undefined;
      const water=swedenWaterMotion(ground,art.camera);
      return {...scene,terrain:ground,name:this.name,description:this.description,hasMotion:true,
        paintMotion(ctx,camera,seconds) {
          scene.paintMotion(ctx,camera,seconds);
          water(ctx,camera,seconds);
        },
        drawEnemyFort:swedenFortStamp(renderer,art.camera,naturum,paint),
      };
    },
  });

})();

