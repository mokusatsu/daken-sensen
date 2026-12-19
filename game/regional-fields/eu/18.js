"use strict";

(() => {

  function cervenyGate() {
    const unit=1.65,u=61,v=0,sill=76,parts=[];
    const point=(u,v,z)=>[-v/unit,(u-61)/unit,z/unit];
    function add(kind,values,color) {
      parts.push(`${kind} ${values.map(value=>Number(value.toFixed(3))).join(" ")} ${color}`);
    }
    function box(u0,u1,v0,v1,z0,z1,color,round=0) {
      add("b",[...point((u0+u1)/2,(v0+v1)/2,(z0+z1)/2),
        (v1-v0)/(2*unit),(u1-u0)/(2*unit),(z1-z0)/(2*unit),round/unit],color);
    }
    function rod(a,b,radius,color) {
      add("l",[...point(...a),...point(...b),radius/unit],color);
    }
    const colors={
      limewash:["#a69a81","#c1b398","#d4c5a8"],
      inner:["#524639","#786953","#a7977b"],
      mortar:["#a79b82","#b2a88f","#ccc0a2"],
      rubble:["#857c6a","#a39a81","#bcb094"],
      rubbleLight:["#9a9078","#b6a889","#cfc1a3"],
      jamb:["#a6997c","#c6b797","#ddcbae"],
      joint:["#98876c","#ae9b7e","#cbb798"],
      tile:["#8b5140","#a76047","#c27451"],
      tileLight:["#935745","#b36b4f","#c98158"],
      ridge:["#704737","#935640","#ad6b4d"],
      board:["#382c27","#554036","#775b48"],
      edge:["#4c372d","#795943","#a47d60"],
      iron:["#443d36","#554945","#6b5c50"],
    };

    // Stone wall and shallow segmental opening, as seen from the cobbled apron.
    const jamb=23.5,spring=31,crown=42.5;
    const openHalf=z=>jamb*Math.sqrt(Math.max(0,1-((z-spring)/(crown-spring))**2));
    for(const [a,b] of [[-132,-jamb],[jamb,145]]) {
      box(53,68.3,a,b,-1.2,52,"limewash");
      box(52.7,68.3,a,b,-1.5,3.5,"rubble");
      box(52.4,54,b===-jamb?b-3.5:a,b===-jamb?b:a+3.5,0,31.5,"inner");
    }
    for(let z=spring;z<crown;z+=1.65) {
      const next=Math.min(z+1.65,crown);
      const gap=openHalf(z);
      box(53,68.3,-jamb-.4,-Math.max(.35,gap-.2),z,next+.15,"inner");
      box(53,68.3,Math.max(.35,gap-.2),jamb+.4,z,next+.15,"inner");
    }
    box(53,68.3,-jamb-.4,jamb+.4,crown-.05,52,"limewash");

    for(const side of [-1,1]) {
      const a=side<0?-28.3:jamb,b=side<0?-jamb:28.3;
      box(66.7,69.05,a,b,1.4,spring,"jamb");
      for(const z of [8,16,24])box(67.7,69.25,a,b,z,z+1.05,"joint");
      box(66.9,68.13,a,b,-.7,1.5,"jamb");
      // Both leaves stand open into the courtyard; neither interrupts the middle of the passage.
      const hinge=side*24.7,tip=side>0?19.3:-28.0;
      rod([55,hinge,2],[55,hinge,36.6],1.5,"edge");
      for(let row=0;row<7;row++) {
        const h=3.9+row*4.59;
        rod([55,hinge,h],[21,tip,h+side*.32],2.34,"board");
        rod([55,hinge,h+1.85],[21,tip,h+1.85+side*.32],.65,"edge");
      }
      rod([22,tip,1.9],[22,tip,35],1.44,"edge");
      for(const z of [9.5,26.1]) {
        rod([54,hinge-side*1.45,z],[26,tip-side*1.45,z],.7,"iron");
        rod([51,hinge-side*1.65,z-.8],[51,hinge-side*1.65,z+.8],.7,"iron");
      }
    }
    for(let i=0;i<15;i++) {
      const phi=j=>Math.PI*(j/15);
      const arch=(u,t,extra=0)=>[u,(jamb+extra)*Math.cos(t),spring+(crown-spring+extra*.74)*Math.sin(t)];
      const a=phi(i+.045),b=phi(i+.955),mid=(a+b)/2;
      rod(arch(68.5,a,2.6),arch(68.5,b,2.6),1.64,i%4===1?"rubbleLight":"jamb");
      rod(arch(67.7,mid,.15),arch(67.7,mid,4.8),1.15,"jamb");
    }

    // Loose patches of visible stone in the render below the red-tile coping.
    for(const [start,end] of [[-130,-31],[31,143]])for(let row=0;row<8;row++) {
      const bottom=3+row*5.65;
      for(let v=start+3+(row%2)*5;v<end-3;v+=10.6) {
        const pat=(Math.round(v*41)+row*17)&7;
        if(pat>2&&!(Math.abs(v)>76&&row<3))continue;
        const span=2.2+pat*.5,low=bottom+((Math.round(v)+row)&3)*.37;
        box(68.25,69.65,v-span,Math.min(end,v+span),low,low+2.1+pat*.25,
          row%4===0?"rubbleLight":pat%2===0?"rubble":"mortar",.22);
      }
    }
    const eave=50.2,ridge=55.65;
    box(51.8,69.4,-134,147,eave,51.8,"tile");
    rod([60.9,-134,ridge],[60.9,147,ridge],1.26,"ridge");
    for(let z=51.3;z<ridge-.25;z+=1.34) {
      const half=8.8*(ridge-z)/(ridge-50.9);
      box(60.9-half,60.9+half,-134,147,z,z+1.55,"tile");
    }
    for(let v=-132;v<146;v+=4.2) {
      rod([69.7,v,51.05],[61.2,v,ridge-.2],.51,Math.abs(Math.round(v))%4===1?"tileLight":"ridge");
    }
    // The sign is on the stone return beside the gate in the entrance photograph.
    box(67.65,69.35,-39.6,-31.5,18,31.2,"inner");
    box(68.9,69.55,-38.8,-32.2,18.85,30.25,"mortar");
    for(const z of [21.5,23.7,27.6])box(69.25,69.7,-37.6,-33.4,z,z+.55,"rubble");

    return {parts,unit,u,v,sill,colors,bounds:{radius:93,height:39}};
  }

  function cervenyFrames(renderer,fallback,assets) {
    const slots=["iv","ash","ink","red","sun","apr","tea","pink","sea","sky","ice","lil","plum",
      "moss","lime","wood","clay","slate","deep","steel","foam","gold","gum","berry","tan"];
    const palettes=new Map();

    function paint(parts,colors) {
      if(!colors)return {parts};
      if(!palettes.has(colors)) {
        const entries=Object.entries(colors);
        if(entries.length>slots.length)throw new RangeError("チェルヴェニー・クラシュトルの色数が上限を超えました");
        const names=new Map(entries.map(([name],index)=>[name,slots[index]]));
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

  function cervenyFortStamp(renderer,camera,fort,paint) {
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

  function cervenyTerrain() {
    const cell=2.5,waterLevel=-52.5,shoreDatum=454.8;
    const yaw=309*Math.PI/180,sin=Math.sin(yaw),cos=Math.cos(yaw);
    const {hash,noise}=createFieldTerrainGrid();
    const clamp=(t,a=0,b=1)=>Math.min(b,Math.max(a,t));
    const mix=(a,b,t)=>a+(b-a)*t;
    const smooth=(a,b,t)=>{const x=clamp((t-a)/(b-a));return x*x*(3-2*x);};
    const snap=z=>Math.round(z/cell)*cell;
    const mod=(x,n)=>(x%n+n)%n;
    const colors={
      lawn:'#96a46f', shortGrass:'#9ca876', grass:'#859662', dryGrass:'#8f9b69',
      woodFloor:'#71845c', woodEdge:'#7f8f61', farWood:'#647e5a', farPine:'#567153', farRidge:'#7b916d',
      field:'#94a17b', fieldEdge:'#879673',
      pebbles:'#b3ab97', cobbleLight:'#c5baa5', cobbleDeep:'#9e9683', courtyard:'#b8ae98',
      threshold:'#c9bba1', gravelPath:'#b7af98', pathEdge:'#a69e87', trail:'#aaa98d', trailEdge:'#959574',
      seat:'#b4ad92', herbSoil:'#958971',
      bankGrass:'#8b9772', bankEarth:'#958e75', bankStone:'#a5a38a', gravel:'#b8b39b', gravelLight:'#c9c1a7',
      gravelShade:'#a5a38a', wetGravel:'#9c9f86', road:'#ada98f', villageFloor:'#a4a17f',
      riverDeep:'#517b7b', riverGlide:'#5c8580', riverShallow:'#6b9087',
      brook:'#638c83', brookGlide:'#6b958c', brookRim:'#7a9b91', mouthFlow:'#5b857f',
    };
    const waters={
      main:['riverDeep','riverGlide','mouthFlow'],
      tributary:['brook','brookGlide'],
      shallow:['riverShallow','brookRim'],
    };
    const waterMaterials=new Set(Object.values(waters).flat());
    const walkableMaterials=['ground',...Object.keys(colors).filter(material=>!waterMaterials.has(material))];
    const safe=[
      [65,-48],[82,-203],[180,-228],[360,-241],[603,-226],[824,-214],[1018,-211],[1061,-154],
      [1054,-54],[1040,51],[1014,152],[970,208],[798,228],[556,225],[352,250],[173,237],[88,204],[65,48],
    ];
    const apron=[
      [69,-24],[79,-33],[117,-63],[155,-59],[209,-60],[276,-46],[311,-19],
      [337,43],[303,87],[228,100],[161,66],[109,46],[69,24],
    ];
    const parkWood=[
      [[-320,430],[-168,320],[-73,303],[120,336],[213,356],[312,421],[386,556],[275,633],[58,563],[-146,576]],
      [[430,459],[525,378],[659,405],[770,426],[841,362],[941,400],[1001,452],[942,570],[815,650],
        [694,697],[554,675],[470,620]],
      [[-384,-236],[-238,-303],[-104,-305],[49,-281],[135,-290],[261,-331],[257,-397],[-53,-442],[-285,-421]],
      [[225,661],[332,621],[404,635],[477,604],[571,562],[665,644],[796,716],[827,819],
        [766,1010],[628,1111],[363,1048],[256,970]],
    ];
    const gravelBars=[
      [[1056,97],[1073,79],[1093,69],[1120,32],[1159,2],[1173,6],[1153,34],[1130,52],[1106,66],[1081,84]],
      [[1065,168],[1079,185],[1101,163],[1110,140],[1123,112],[1116,86],[1095,101],[1088,124]],
      [[1164,87],[1177,89],[1193,70],[1194,58],[1177,62],[1156,70]],
    ];

    function area(points) {
      const us=points.map(p=>p[0]),vs=points.map(p=>p[1]);
      const u0=Math.min(...us),u1=Math.max(...us),v0=Math.min(...vs),v1=Math.max(...vs);
      return (u,v)=>{
        if(u<u0||u>u1||v<v0||v>v1)return false;
        let inside=false,[a,b]=points.at(-1);
        for(const [x,y] of points) {
          if((b>v)!==(y>v)&&u<a+(v-b)*(x-a)/(y-b))inside=!inside;
          a=x;b=y;
        }
        return inside;
      };
    }
    const inSafe=area(safe),inApron=area(apron);
    const inWood=parkWood.map(area),onBar=gravelBars.map(area);
    const onConvent=(u,v)=>u>=-247&&u<=78&&v>=-183&&v<=210;
    const onSill=(u,v)=>u>=46&&u<=87&&Math.abs(v)<=24.5;
    const inFormation=(u,v)=>u>=54&&u<=951&&Math.abs(v)<=191;

    function curve(points) {
      return points.flatMap((b,i)=>{
        const c=points[i+1];
        if(!c)return [b];
        const a=points[Math.max(i-1,0)],d=points[Math.min(i+2,points.length-1)];
        return Array.from({length:6},(_,j)=>{
          const t=j/6;
          return b.map((x,k)=>x+.5*t*((c[k]-a[k])+t*((2*a[k]-5*x+4*c[k]-d[k])+t*(-a[k]+3*x-3*c[k]+d[k]))));
        });
      });
    }

    function line(points,half,margin=5) {
      const segments=points.slice(1).map(([a,b,z,w],i)=>{
        const [u,v,h,q]=points[i],du=a-u,dv=b-v,l2=du*du+dv*dv;
        const span=Math.max(q??half,w??half)+margin;
        return {u,v,h,z,q,w,du,dv,l2,u0:Math.min(u,a)-span,u1:Math.max(u,a)+span,
          v0:Math.min(v,b)-span,v1:Math.max(v,b)+span};
      });
      const ends=segments.reduce(([u0,v0,u1,v1],p)=>[
        Math.min(u0,p.u0),Math.min(v0,p.v0),Math.max(u1,p.u1),Math.max(v1,p.v1),
      ],[Infinity,Infinity,-Infinity,-Infinity]);
      function at(u,v,extra=0) {
        if(u<ends[0]-extra||u>ends[2]+extra||v<ends[1]-extra||v>ends[3]+extra)return null;
        let best=null,d2=Infinity;
        for(const p of segments) {
          if(u<p.u0-extra||u>p.u1+extra||v<p.v0-extra||v>p.v1+extra)continue;
          const x=u-p.u,y=v-p.v,t=clamp((x*p.du+y*p.dv)/p.l2);
          const dx=x-t*p.du,dy=y-t*p.dv,d=dx*dx+dy*dy;
          const width=p.q===undefined?half:mix(p.q,p.w,t);
          if(d>=d2||d>(width+margin+extra)**2)continue;
          d2=d;
          best={d:Math.sqrt(d),z:mix(p.h,p.z,t),width,margin};
        }
        return best;
      }
      return {points,half,at};
    }

    const nearKnots=[
      [-535,-653],[-176,-595],[84,-557],[327,-531],[549,-491],[715,-432],[873,-365],
      [1010,-309],[1077,-200],[1091,-129],[1124,-1],[1254,186],[1459,453],[1615,810],
    ];
    const farKnots=[
      [-349,-805],[31,-778],[294,-751],[550,-705],[785,-654],[947,-599],[1095,-531],
      [1219,-455],[1351,-385],[1466,-254],[1535,-114],[1635,106],[1746,422],[1795,812],
    ];
    const riverPathBank=[
      [-510,-605,-20],[-170,-552,-18],[79,-519,-19],[314,-476,-20],[520,-451,-22],[685,-380,-24],
      [843,-321,-24],[976,-272,-25],[1030,-174,-27],[1036,-109,-29],[1084,25,-33],
      [1198,247,-31],[1378,490,-29],[1500,800,-28],
    ];
    const clearance=[0,0,7,27,41,39,22,6,0,0,0,0,0,0];
    const near=curve(nearKnots.map(([u,v],i)=>[u+66+clearance[i],v+104-clearance[i],waterLevel]));
    const far=curve(farKnots.map(([u,v])=>[u+45,v+152,waterLevel]));
    const banks={near,far};
    const bankWalk=curve(riverPathBank.map(([u,v,z],i)=>[u+43+clearance[i],v+96-clearance[i],z-4]))
      .filter(([u])=>u<=1052);
    bankWalk.push([1054,-136,-29],[1055,-121,-31],[1046,-108,-31]);
    const brookKnots=[
      [135,805,-33],[318,704,-35],[510,611,-41],[675,510,-44],[830,450,-47],[935,313,-49],
      [1017,247,-51],[1048,151,-52],[1086,104,waterLevel],[1134,60,waterLevel],[1188,25,waterLevel],
    ];
    const stream=curve([[-170,967,-30],...brookKnots]);
    const tributaryPath=stream.slice(6).map(([u,v,z])=>[u,v,snap(z)]);
    const tributary=line(stream.map(([u,v,z],i)=>{
      const t=clamp((i-6)/(stream.length-7));
      return [u,v,z,(22+15*t+39*t**5+3*Math.sin(t*39))/2];
    }),11,160);

    function bankAt(points,u) {
      let a=0,b=points.length-1;
      while(b-a>1) {
        const i=(a+b)>>1;
        if(points[i][0]>u)b=i;
        else a=i;
      }
      const [x,v]=points[a],[x1,v1]=points[b];
      const slope=(v1-v)/(x1-x);
      return {v:v+(u-x)*slope,factor:1/Math.hypot(1,slope)};
    }
    const bankSamples=new Map();
    function riverSection(u) {
      const saved=bankSamples.get(u);
      if(saved)return saved;
      return {near:bankAt(near,u),far:bankAt(far,u)};
    }
    const riverPath=near.map(([u])=>[u,(bankAt(near,u).v+bankAt(far,u).v)/2,waterLevel]);

    const houses=[
      [505,-594,8,6],[579,-582,9.5,7],[640,-565,11.5,6.5],[724,-555,10.5,8],
      [782,-537,8.5,6],[874,-514,10,7.5],[930,-502,12,7],
    ];
    const paths={
      main:line(curve([[76,0,0,13],[172,0,0,13],[297,19,0,13],[354,41,0,13],[439,63,0,13],
        [538,90,0,12.5],[663,103,0,12.5],[799,117,0,12.5],[899,130,0,12.2],[952,147,0,10.5],
        [977,176,-6,8],[973,193,-9,4]]),13,8),
      riversideLink:line(curve([[180,-20,0],[236,-78,0],[330,-129,0],[459,-182,0],[532,-232,0],
        [535,-282,-9],[493,-326,-15],[438,-370,-16],[312,-428,-21]]),10,8),
      bankWalk:line(bankWalk,7,8),
      statue:line([[400,53,0],[393,127,0],[403,175,0],[418,227,0],[438,291,0]],7,6),
      village:line(curve([[372,-639,-32.5],[435,-628,-32.5],
        ...houses.map(([u,v])=>[u,v-16,-32.5]),[995,-499,-32.5],[1077,-475,-32.5]]),6,5),
    };
    const links=houses.map(([u,v,ru,rv])=>line([[u,v-rv,-32.5],[u,v-17,-32.5]],3.6,1.5));
    const walks=Object.values(paths);
    const surfaces=[...walks,...links];
    const rockAxes=[[421,-621,-17.4],[458,-635,-1.4],[534,-630,29.9],[633,-615,45.9],[696,-600,52.2]];
    const shadeSteps=[.79,.87,.93,1,1.035,1.07];

    function dryNear(u,v,nearDistance,coarse,grain) {
      const inner=waterLevel-(waterLevel+6)*smooth(-4,118,nearDistance);
      const hills=20*(1-smooth(-570,-150,u))*smooth(227,560,Math.abs(v))+
        7*smooth(290,650,v)*(1-smooth(120,630,u));
      const northOut=-17*smooth(225,840,v)*smooth(65,1150,u);
      const northEnd=-24*smooth(937,1235,u)*(1-.32*smooth(620,970,v));
      const flatness=1-Math.max(smooth(193,272,Math.abs(v)),smooth(950,1076,u),1-smooth(-350,-225,u));
      let z=Math.min(hills+northOut+northEnd+4*(coarse-.5),inner+6*smooth(80,165,nearDistance))*(1-flatness);
      if(nearDistance>164)z=mix(z,hills+northOut+northEnd+4*(coarse-.5),smooth(164,239,nearDistance)*(1-flatness));
      let material=coarse+.09*grain>.58?'grass':'dryGrass';
      if(inWood.some(test=>test(u,v)))material=coarse+.12*grain>.53?'woodFloor':'woodEdge';
      if(nearDistance<65) {
        material=nearDistance<15?grain<.38?'gravelLight':'gravel':
          nearDistance<30?grain<.23?'bankStone':'bankEarth':'bankGrass';
      }
      return {z,material};
    }

    function dryFar(u,v,distance,coarse,grain) {
      const softSlope=smooth(32,132,distance);
      const crest=(u-618)/193;
      const shoulder=.60+.22*noise(u/170,(v+u*.28)/90)+.22*Math.exp(-(crest*crest));
      const forestLine=62+12*Math.sin((u+20)/135)+9*noise(u/138,2.4);
      const mainRidge=smooth(46,115,distance)*(1-smooth(138,201,distance))*
        smooth(168,405,u)*(1-smooth(952,1260,u));
      const z=waterLevel+20*smooth(0,23,distance)+56*shoulder*softSlope+
        24*mainRidge+11*(coarse-.5)*smooth(47,90,distance);
      let material;
      if(distance<16)material=grain<.45?'bankStone':'gravelShade';
      else if(distance<forestLine-17+coarse*13)material=grain<.12||coarse<.36?'fieldEdge':'field';
      else material=coarse+.16*grain>.59||distance>forestLine+37?'farWood':'farPine';
      if(distance>148+17*coarse)material=grain<.17?'woodEdge':'farRidge';
      return {z,material};
    }

    function sample(u,v) {
      const {near:n,far:f}=riverSection(u);
      const distanceNear=(v-n.v)*n.factor,distanceFar=(v-f.v)*f.factor;
      const rough=hash(Math.floor(u/3.4),Math.floor(v/3.4));
      const local=tributary.at(u,v);
      const coarse=noise((u+.18*v)/90,v/72);
      if(distanceNear<0&&distanceFar>=0) {
        const edge=Math.min(-distanceNear,distanceFar);
        const water=local&&local.d<local.width&&edge<45?'mouthFlow':
          edge<10+8*coarse?'riverShallow':coarse>.58?'riverGlide':'riverDeep';
        if(!(onBar.some(test=>test(u,v))&&local&&local.d>local.width*.5))return {z:waterLevel,material:water};
      }

      const base=distanceFar<0?dryFar(u,v,-distanceFar,coarse,rough):dryNear(u,v,distanceNear,coarse,rough);
      let {z,material}=base;
      if(local&&distanceFar>=0) {
        const {d,width,z:h}=local,onCore=d<width*.41;
        const gravel=onBar.some(test=>test(u,v))&&!onCore;
        if(gravel)return {z:Math.max(waterLevel+2.5,h+2.5),material:rough<.35?'gravelLight':rough<.63?'gravel':'gravelShade'};
        if(d<=width) {
          return {z:h,material:h<waterLevel+1?'mouthFlow':d>width*.74?'brookRim':coarse>.53?'brook':'brookGlide'};
        }
        const rim=d-width;
        const shoulder=mix(158,126,smooth(33,52.5,-h));
        z=mix(h+2.5,z,smooth(3,shoulder,rim));
        if(rim<6+coarse*5)material=rough>.63?'gravelLight':'wetGravel';
        else if(rim<21)material=rough>.24?'bankGrass':'bankEarth';
      }
      if(distanceFar<0) {
        for(const [a,b,w,d] of houses) {
          const offset=Math.hypot(Math.max(Math.abs(u-a)-w-3.5,0),Math.max(Math.abs(v-b)-d-3.5,0));
          if(offset>=10)continue;
          z=mix(-32.5,z,smooth(0,10,offset));
          if(offset===0)material='villageFloor';
        }
      }
      for(const trail of surfaces) {
        const foot=trail.at(u,v);
        if(!foot)continue;
        z=mix(foot.z,z,smooth(foot.width,foot.width+foot.margin,foot.d));
        if(foot.d>foot.width)continue;
        const street=trail===paths.village||links.includes(trail);
        if(street)material=foot.d<foot.width-2.4?'road':'trailEdge';
        else if(trail===paths.bankWalk)material=foot.d<foot.width-2.1?'trail':'trailEdge';
        else material=foot.d<foot.width-2.9?'gravelPath':'pathEdge';
      }
      if(Math.abs(u-438)<=11.5&&Math.abs(v-291)<=11.5) {
        z=0;
        material='seat';
      }
      if(onConvent(u,v)) {
        z=0;
        if((u>=-224&&u<=-179&&v>=117&&v<=174)||(u>=-172&&u<=-149&&v>=121&&v<=151)) {
          material=rough<.35?'shortGrass':'herbSoil';
        } else if(u>=-211&&u<=-125&&Math.abs(v)<=88) {
          material='shortGrass';
        } else if(u>=-71&&u<=53&&v>=-102&&v<=105) {
          material=rough<.23?'cobbleDeep':rough<.66?'courtyard':'cobbleLight';
        } else material='courtyard';
      }
      if(inApron(u,v)) {
        z=0;
        const row=Math.floor(v/5.4),x=mod(u+2.8*(row%2),7.4),y=mod(v,5.4);
        material=x<1.5||y<1.1&&rough<.5?'cobbleDeep':rough<.53?'pebbles':'cobbleLight';
      }
      if(onSill(u,v)) {
        z=0;
        if(u<55)material=rough<.31?'pebbles':'cobbleLight';
        else if(u<=78)material=u>=71?'threshold':'courtyard';
        else material='pebbles';
      }
      if(distanceNear>=0&&distanceFar>=0&&z<0) {
        const outside=Math.hypot(Math.max(0,54-u,u-951),Math.max(0,Math.abs(v)-191));
        const grade=.42+.10*noise(u/65,v/85);
        if(outside<137) {
          const head=-outside*grade;
          const rim=local?local.d-local.width:46;
          const foot=local&&rim<46?mix(local.z+2.5+rim*.42,head,smooth(5,46,rim)):head;
          z=Math.max(z,foot);
        }
      }
      if(inFormation(u,v))z=0;
      if(inFormation(u,v)||inSafe(u,v)) {
        if(material==='grass'||material==='dryGrass'||material==='woodFloor'||material==='woodEdge') {
          material=coarse+.09*rough>.53?'shortGrass':'lawn';
        }
      }
      return {z,material};
    }
    const nearPath=(u,v,margin=0)=>onConvent(u,v)||inApron(u,v)||
      walks.some(trail=>{const foot=trail.at(u,v,margin);return foot&&foot.d<=foot.width+margin;});
    const floorColor='#a3ad97';
    const vegetated=new Set(['grass','dryGrass','lawn','shortGrass','woodFloor','woodEdge','farWood','farRidge',
      'farPine','field','fieldEdge','bankGrass']);
    const terrain={
      base:'land',color:floorColor,floorColor,colors,shadeSteps,walkableMaterials,nearPath,sample,paths,houses,
      riverBanks:banks,riverPath,tributaryPath,gravelBars,waterLevel,shoreDatum,
      isWater(u,v){return waterMaterials.has(sample(u,v).material);},
      elevation(u,v){return snap(sample(500+snap(u-500),snap(v)).z);},
      features:[{shape:'area',material:'lawn',level:0,points:[[54,-191],[951,-191],[951,191],[54,191]]
        .map(([u,v])=>[-(u-500)*sin-v*cos,(u-500)*cos-v*sin])}],
      build(renderer,camera) {
        const half=546,width=2*half+1,area=width*width,origin=24;
        const grid={...createFieldTerrainGrid(),cell,half,width,area},palette={},values={},names=[];
        for(const [name,color] of Object.entries(colors)) {
          const n=Number.parseInt(color.slice(1),16),c=[n>>>16,n>>>8&255,n&255];
          values[name]=shadeSteps.map(scale=>c.reduce((n,x)=>(n<<8)|Math.min(255,Math.round(x*scale)),0));
          const first=palette[name]=grid.ramp(...values[name]);
          values[name].forEach((_,i)=>{names[first+i]=name;});
        }
        const heights=new Uint8Array(area),tops=new Uint8Array(area),faces=new Uint8Array(area),raw=new Float32Array(area);
        let highest=origin;
        for(let row=0;row<width;row++) {
          const u=500+(row-half)*cell;
          bankSamples.set(u,riverSection(u));
          for(let col=0;col<width;col++) {
            const i=row*width+col,v=(half-col)*cell,{z,material}=sample(u,v);
            raw[i]=z;
            heights[i]=origin+Math.round(z/cell);
            highest=Math.max(highest,heights[i]);
            tops[i]=palette[material];
          }
        }
        for(let row=0;row<width;row++)for(let col=0;col<width;col++) {
          const i=row*width+col,z=raw[i],m=names[tops[i]];
          const du=((row+1<width?raw[i+width]:z)-(row?raw[i-width]:z))/(2*cell);
          const dv=((col?raw[i-1]:z)-(col+1<width?raw[i+1]:z))/(2*cell);
          const wet=waterMaterials.has(m),shade=wet?0:clamp(Math.round((du*.72-dv*.39)*2.3),-2,2);
          tops[i]+=3+shade;
          const planted=vegetated.has(m);
          const side=wet||planted?m:m==='gravel'||m==='gravelLight'?'gravelShade':'bankEarth';
          faces[i]=palette[side]+clamp((planted?3:2)+shade,1,4);
        }
        const surface={...renderer,drawStack(canvas,volume,angle,options){
          return renderer.drawStack(canvas,volume,angle,{...options,surface:true});
        }};
        const baked=bakeFieldTerrain(surface,camera,grid,origin,heights,tops,highest,(_r,_c,i)=>faces[i]);
        const waterGroups=Object.fromEntries(Object.entries(waters).map(([key,types])=>[key,types.flatMap(type=>values[type])]));
        function materialAt(u,v) {
          const row=Math.round((u-500)/cell)+half,col=half-Math.round(v/cell);
          return row>=0&&row<width&&col>=0&&col<width?names[tops[row*width+col]]:null;
        }
        return {...baked,materialAt,isWater(u,v){return waterMaterials.has(materialAt(u,v));},
          riverBanks:banks,riverPath,tributaryPath,
          waterLevel,waterLevels:{main:waterLevel,mouth:waterLevel},waterGroups,
          waterColors:Object.values(waterGroups).flat(),shallowWaterColors:waterGroups.shallow};
      },
    };
    terrain.peakFeet=rockAxes.map(([u,v,top])=>({u,v,z:terrain.elevation(u,v),top}));
    return {terrain,assets:[],props:[]};
  }

  function cervenyGrounds(terrain) {
    const assets=[],props=[];
    const masonry={
      lime:["#a79d84","#c5b99e","#e0d2b5"],warmWall:["#a2957b","#b9aa8e","#d6c6a7"],
      plaster:["#b6aa90","#cfc1a4","#e7d9bc"],stone:["#817b6b","#a19a84","#beb49a"],
      trim:["#a2977e","#bcb094","#dacdaf"],looseStone:["#827c6a","#a8a088","#bbb39a"],
      tile:["#8d4e3d","#a95e46","#c37a59"],tileShade:["#744438","#92503f","#b2674f"],
      olderTile:["#78503f","#955d4a","#b78261"],slate:["#484b44","#67695d","#828477"],
      lead:["#555047","#716957","#8b816c"],wood:["#614631","#7c5d44","#9d795b"],
      deepWood:["#493b2e","#644f3b","#806450"],darkGlass:["#4e4c3d","#6c6652","#8b8169"],
      glass:["#5a6056","#768074","#92998a"],shadow:["#3d342b","#514539","#6b594a"],
      herb:["#5b704d","#758957","#90a06b"],rosemary:["#656d50","#828968","#9b9f77"],
      earth:["#807858","#9b8e68","#ac9c75"],statue:["#8f8975","#afa88d","#cfbea1"],
      stonePale:["#a39b83","#beb397","#d9c9ac"],
    };
    const foliage={
      bark:["#544a35","#706044","#8d7757"],barkLit:["#675d46","#857455","#9f8b6b"],
      limeDeep:["#4a6145","#5b724f","#6d825a"],lime:["#526b47","#658254","#819462"],
      limeLight:["#647d50","#7b925c","#95a671"],alder:["#4e6248","#637951","#7d8f62"],
      alderLight:["#607753","#778d62","#8d9d70"],spruce:["#475b44","#596d4f","#6f815d"],
      needle:["#526a4c","#647d57","#7b9069"],understory:["#5b6f4b","#71865a","#8f9c68"],
    };
    const rocks={
      lichen:["#72775b","#85886b","#a19f7e"],stoneShadow:["#898872","#a5a38c","#b8b5a1"],
      limestone:["#a5a28d","#c1baa4","#d7d0bb"],paleRock:["#bab39f","#cbc5af","#e2dac0"],
      cleft:["#747765","#90917c","#a9a690"],
      woodedSkirt:["#465e46","#5f7554","#75875e"],forestStone:["#586b4e","#71835f","#849367"],
    };

    function model(name,u,v,reach,top,draw,{unit=1.65,colors=masonry,surface=false,library=false,baseZ}={}) {
      const parts=[];
      const coords=(x,y,z)=>[(v-y)/unit,(x-u)/unit,z/unit];
      function add(type,args,pigment) {
        parts.push(`${type} ${args.map(value=>Number(value.toFixed(3))).join(' ')} ${pigment}`);
      }
      function box(a,b,c,d,z,h,pigment) {
        if(b<=a||d<=c||h<=z)return;
        add('b',[...coords((a+b)/2,(c+d)/2,(z+h)/2),(d-c)/(2*unit),(b-a)/(2*unit),(h-z)/(2*unit),0],pigment);
      }
      function rod(a,b,radius,pigment) {
        add('l',[...coords(...a),...coords(...b),radius/unit],pigment);
      }
      function oval(x,y,z,rx,ry,rz,pigment) {
        add('e',[...coords(x,y,z),ry/unit,rx/unit,rz/unit],pigment);
      }
      function taper(x,y,z,h,bottom,top,pigment) {
        add('t',[...coords(x,y,z),(h-z)/unit,bottom/unit,top/unit,1],pigment);
      }
      draw({box,rod,oval,taper});
      const label=`sk-${name}`;
      assets.push({label,parts,colors,surface,bounds:{radius:Math.ceil(reach/unit)+3,height:Math.ceil(top/unit)+3}});
      const item={label,at:[]};
      props.push(item);
      if(!library)item.at.push([u,v,unit,309,null,1,baseZ??terrain.elevation(u,v)]);
      return item.at;
    }

    function face({box},axis,plane,side,a,b,z,h,pigment,depth=1.61) {
      const out=plane+side*depth,back=plane-side*1.22;
      if(axis==='u')box(Math.min(back,out),Math.max(back,out),a,b,z,h,pigment);
      else box(a,b,Math.min(back,out),Math.max(back,out),z,h,pigment);
    }

    function window(shape,axis,plane,side,centre,z,span,h,pigment='darkGlass') {
      const a=centre-span/2,b=centre+span/2;
      face(shape,axis,plane,side,a-.78,b+.78,z-.55,z+h+.63,'trim',1.58);
      face(shape,axis,plane,side,a,b,z+.4,z+h-.09,pigment,1.96);
      face(shape,axis,plane,side,a-.88,b+.88,z-.57,z+.22,'stonePale',2.19);
      if(span>5.4)face(shape,axis,plane,side,centre-.46,centre+.46,z+.35,z+h-.17,'trim',2.42);
    }

    function doorway(shape,axis,plane,side,centre,width,height,arch=false) {
      const a=centre-width/2,b=centre+width/2,top=arch?height*.68:height;
      face(shape,axis,plane,side,a-1.1,b+1.1,.43,top+1.14,'stonePale',1.7);
      face(shape,axis,plane,side,a,b,.82,top,'wood',2.13);
      if(arch) {
        for(let i=0;i<4;i++) {
          const t=i/4,k=Math.sqrt(1-t*t),z=top+(height-top)*t,hi=top+(height-top)*(i+1)/4;
          face(shape,axis,plane,side,centre-width*k/2-.84,centre+width*k/2+.84,z-.15,hi+.8,'stonePale',1.8);
          face(shape,axis,plane,side,centre-width*k/2,centre+width*k/2,z-.32,hi,'shadow',2.32);
        }
        face(shape,axis,plane,side,a+.1,b-.1,.76,top+.17,'shadow',2.3);
      } else face(shape,axis,plane,side,centre-.49,centre+.49,.75,height-.44,'deepWood',2.37);
      face(shape,axis,plane,side,a-1.2,b+1.2,0,1.03,'stone',2.53);
    }

    function roof({box,rod},u0,u1,v0,v1,wall,rise,axis='v',style='hip',tile='tile') {
      const first=axis==='v'?v0:u0,last=axis==='v'?v1:u1;
      const [low,high]=axis==='v'?[u0,u1]:[v0,v1],mid=(low+high)/2;
      const cross=(high-low)/2+1.95,hip=style==='hip'?Math.min(13.2,(last-first)*.22):0;
      const edge=first-2.05,end=last+2.05,shade=tile==='slate'?'lead':'tileShade';
      function band(a,b,c,d,z,h,color) {
        if(axis==='v')box(c,d,a,b,z,h,color);
        else box(a,b,c,d,z,h,color);
      }
      band(edge,end,mid-cross,mid+cross,wall-.77,wall+.42,shade);
      const steps=Math.ceil(rise/1.38);
      for(let i=0;i<steps;i++) {
        const t=i/steps,width=cross*(1-t),z=wall+rise*t,top=wall+rise*(i+1)/steps+.38;
        band(edge+t*hip,end-t*hip,mid-width,mid,z-.28,top,tile);
        band(edge+t*hip,end-t*hip,mid,mid+width,z-.28,top,shade);
      }
      if(axis==='v')rod([mid,edge+hip,wall+rise],[mid,end-hip,wall+rise],.74,shade);
      else rod([edge+hip,mid,wall+rise],[end-hip,mid,wall+rise],.74,shade);
    }

    function house(shape,[a,b,c,d],h,rise,axis,wall='lime',cover='tile',hip='hip') {
      const {box}=shape;
      box(a,b,c,d,0,2.78,'stone');
      box(a+.29,b-.29,c+.29,d-.29,2.38,h,wall);
      box(a-.38,b+.38,c-.38,d+.38,h-1.47,h+.12,'trim');
      roof(shape,a,b,c,d,h,rise,axis,hip,cover);
    }

    model('court-range',-93,10,113,45,shape=>{
      const {box}=shape;
      house(shape,[-116,-70,-95,115],26.1,15.1,'v');
      // Two rows of deeply set windows and the covered passage collect around the first courtyard.
      for(const v of [-81,-63,-44,-25,-6,13,34,56,98]) {
        window(shape,'u',-70,1,v,15.2,4.82,7.35);
        if(v!==-25&&v!==34)window(shape,'u',-70,1,v,4.86,4.4,6.35);
      }
      doorway(shape,'u',-70,1,78.2,16.9,15.1,true);
      doorway(shape,'u',-70,1,-25,8.1,11.35);
      doorway(shape,'u',-70,1,34,6.6,10.35);
      for(const v of [-61,-10,42,79])window(shape,'u',-116,-1,v,14.1,4.7,7.3);
      for(const v of [-63.0,38.8]) {
        box(-94.8,-90.96,v-1.88,v+1.88,37.5,43.22,'olderTile');
        box(-95.15,-90.61,v-2.15,v+2.15,42.5,43.72,'trim');
      }
    });

    model('inner-range',-161,30,93,73,shape=>{
      const {box,rod,taper}=shape;
      house(shape,[-189,-123,-55,102],24.6,15.7,'v','warmWall','olderTile');
      house(shape,[-163,-119.35,18,79],30.6,17.0,'v','plaster','tile');
      // The single-nave church keeps its pointed openings, buttresses, and modest Baroque belfry.
      for(const v of [23.8,43.6,66.9]) {
        face(shape,'u',-119.35,1,v-2.15,v+2.15,6.83,24.2,'trim');
        face(shape,'u',-119.35,1,v-1.41,v+1.41,8.06,23.15,'glass',2.08);
        face(shape,'u',-119.35,1,v-.88,v+.88,22.92,25.02,'darkGlass',2.18);
      }
      for(const v of [19.15,34.65,57.55,78.6]) {
        box(-121.9,-115.5,v-1.02,v+1.03,0,21.15,'warmWall');
        box(-121.83,-114.65,v-1.17,v+1.18,0,4.82,'stone');
        box(-121.4,-116.9,v-1.15,v+1.15,20.2,22.12,'trim');
      }
      for(const v of [-39,-22,-4,88])window(shape,'u',-123,1,v,7.3,5.8,7.89);
      for(const u of [-177,-157,-137])window(shape,'v',-55,-1,u,6.65,4.61,6.94);
      const a=-137.7,b=-116.75,c=32.1,d=54.5,mid=(c+d)/2,u=(a+b)/2;
      box(a,b,c,d,3.6,56.9,'plaster');
      for(const off of [-8.11,8.11]) {
        box(b-.60,b+.78,mid+off-.53,mid+off+.53,40.9,57.01,'trim');
        box(a+.85,b-.80,c-.51,c+.70,40.8,57.03,'trim');
      }
      for(const v of [38.5,47.8]) {
        face(shape,'u',b,1,v-2.75,v+2.75,46.7,54.69,'trim',1.76);
        face(shape,'u',b,1,v-1.84,v+1.84,47.24,54.07,'shadow',2.25);
      }
      for(const x of [-131.2,-123.32])face(shape,'v',d,1,x-1.65,x+1.65,47.35,54.32,'shadow',2.17);
      box(a-1.02,b+1.02,c-.99,d+1.0,55.54,57.75,'stonePale');
      taper(u,mid,57.36,61.2,12.88,9.4,'slate');
      taper(u,mid,61.2,67.4,9.4,2.9,'lead');
      taper(u,mid,67.35,70.06,2.95,0,'slate');
      rod([u,mid,69.65],[u,mid,72],.52,'lead');
      rod([u,mid-1.5,71.19],[u,mid+1.5,71.19],.43,'lead');
    });

    model('lodging-wing',-19.5,141.8,78,46,shape=>{
      const {box}=shape;
      house(shape,[-90,-35,111,175],22.2,14.55,'u','warmWall','olderTile');
      house(shape,[-42,55,109.5,164.5],28.2,16.05,'u','lime','tile');
      for(const u of [-77.8,-61.5,-45.6,-28.5,-9,12.2,32.5,45.3]) {
        const wall=u< -41?175:164.5;
        window(shape,'v',wall,1,u,5.73,4.88,6.65);
        if(u>=-32)window(shape,'v',wall,1,u,17,5.32,6.96);
      }
      for(const u of [-59,-22,15,40])window(shape,'v',109.8,-1,u,16.44,5.14,7.43,'glass');
      doorway(shape,'v',109.5,-1,32.2,7.9,10.85);
      for(const u of [-21.7,29.85]) {
        box(u-1.74,u+1.74,135.15,137.89,39.5,43.23,'olderTile');
        box(u-1.9,u+1.9,134.99,138.06,42.49,43.61,'stonePale');
      }
    });

    model('tavern-wing',28.5,-137.5,44,48,shape=>{
      house(shape,[3,55,-166.8,-109.1],29.35,16.5,'v','warmWall','tile');
      for(const u of [13.7,27.2,42.5]) {
        window(shape,'v',-109.1,1,u,15.92,5.9,7.58);
        if(u!==27.2)window(shape,'v',-109.1,1,u,5.51,5.22,6.55);
      }
      doorway(shape,'v',-109.1,1,27.2,9.85,11.76,true);
      for(const v of [-157.25,-142.5]) {
        window(shape,'u',55,1,v,16.8,4.95,7.85);
        window(shape,'u',55,1,v,6.9,5.39,6.8);
      }
    });

    model('garden-cell',-208,188,21,25,shape=>{
      const {box}=shape;
      house(shape,[-220,-196,176,199],12.72,10.16,'v','warmWall','olderTile','gable');
      doorway(shape,'u',-196,1,188,5.25,8.65);
      window(shape,'v',199,1,-206,5.59,4.13,4.7);
      box(-209.6,-207.1,188.25,190.91,21.18,24.1,'olderTile');
    });

    model('cloister-herb-beds',-186.5,148.5,48,6,({box})=>{
      // The museum plants herbs inside low stone remnants of the garden cells.
      const remnants=[[-224,-181,117,141],[-222,-182,148,174],[-171,-149,121,151]];
      for(const [i,[a,b,c,d]] of remnants.entries()) {
        box(a,b,c,d,0,.63,'earth');
        box(a,a+2.3,c,d,0,3.07,'looseStone');
        box(a,b-4.48,c,c+2.15,0,2.38,'looseStone');
        box(a,b,d-2,d,0,2.71,'stone');
        for(let v=c+5;v<d-3;v+=5.6) {
          const x0=a+5.7+(i%2)*1.4;
          box(x0,x0+(b-a)*.53,v,v+2.61,.49,1.58,i%2?'rosemary':'herb');
        }
      }
    },{surface:true});

    model('trinity-copy',438,291,14,25,({box,oval,rod})=>{
      box(430.55,445.45,283.75,298.25,0,2.05,'stone');
      box(432.3,443.7,285.4,296.6,1.72,3.82,'stonePale');
      box(434.75,441.25,287.75,294.25,3.24,15.23,'statue');
      box(433.95,442.05,286.95,295.05,14.33,16.79,'stonePale');
      for(const [u,v,h] of [[436.55,289.13,19.62],[439.63,292.7,20.68]]) {
        oval(u,v,h-1.32,1.53,1.46,2.48,'statue');
        oval(u-.31,v,h+1.25,1.06,1.04,1.11,'stonePale');
      }
      rod([438.25,290.84,19.5],[438.25,290.84,24.37],.7,'stonePale');
      rod([438.25,289.15,22.52],[438.25,292.55,22.52],.66,'stonePale');
    });

    const cottages=[
      [505,-594,8,6,8.9,6.1,'lime','tile'],[579,-582,9.5,7,10.2,6.3,'plaster','olderTile'],
      [640,-565,11.5,6.5,8.3,5.55,'warmWall','slate'],[724,-555,10.5,8,10.7,6.1,'lime','tile'],
      [782,-537,8.5,6,8.45,5.65,'lime','olderTile'],[874,-514,10,7.5,10.24,5.83,'warmWall','slate'],
      [930,-502,12,7,9.6,5.7,'plaster','tile'],
    ];
    for(let i=0;i<cottages.length;i++) {
      const [u,v,a,b,h,rise,wall,cover]=cottages[i];
      model(`far-house-${i+1}`,u,v,Math.hypot(a,b)+4,h+rise+2,shape=>{
        house(shape,[u-a,u+a,v-b,v+b],h,rise,i%3===1?'v':'u',wall,cover,i%3===1?'gable':'hip');
        doorway(shape,'v',v-b,-1,u,3.03,4.82);
        for(const x of [u-a*.57,u+a*.57])window(shape,'v',v+b,1,x,3.4,2.9,3.46);
        window(shape,'u',u+a,1,v,3.25,2.65,3.24);
      });
    }

    const limeTrees=[];
    for(const [i,[spread,shift,inner,lit]] of [[1.04,0,'lime','limeLight'],[.83,3.85,'alder','alderLight'],[1.06,-2.75,'limeDeep','lime']].entries()) {
      limeTrees.push(model(`lime-${i+1}`,0,0,46,95,({rod,oval,taper})=>{
        taper(0,0,0,6.45,4.85,2.86,'bark');
        rod([0,0,4.75],[1.78,-.77,64],2.86,'bark');
        rod([1.78,-.77,32],[10.8,10.9,64],1.98,'barkLit');
        rod([1.43,-.29,37],[-14.1,-6.2,66.8],1.97,'bark');
        rod([1.62,-.68,41.1],[7.75,-16.69,68],1.81,'bark');
        oval(-2.8,2.8,63.5+i,30.65*spread,30.35*spread,20.12,'limeDeep');
        oval(-13.2+shift,-3.42,71.9+i*.75,25.53*spread,24.25,18.3,inner);
        oval(13.7+shift,5.95,71.3-i*1.6,23.4*spread,22.8*spread,18.06,inner);
        oval(3.9,14.4,70.35-i*1.45,22.91,22.15*spread,17.9,inner);
        oval(2.76+shift,-8.25,77.3+i*.83,24.32*spread,23.15*spread,14.85,lit);
        if(i!==1)oval(-9.7,-12.28,73.43,16.82,16.38,13.75,lit);
      },{colors:foliage,library:true}));
    }
    const spruce=model('spruce',0,0,19.5,72,({rod,taper})=>{
      rod([0,0,1],[.55,-.42,67.78],2.02,'bark');
      taper(0,0,18.5,49.1,17.5,1.2,'spruce');
      taper(.49,-.71,31,59.8,15.4,.83,'needle');
      taper(.63,-.62,44.9,71.5,11.1,0,'spruce');
    },{colors:foliage,library:true});
    const scrub=model('scrub',0,0,13,17,({oval,rod})=>{
      rod([0,0,.4],[.55,.36,8.9],1.55,'bark');
      oval(-2.9,1.9,7.35,9.02,7.25,6.17,'limeDeep');
      oval(2.63,-1.76,9.1,8.71,7.85,6.17,'understory');
    },{colors:foliage,library:true});

    function soilUnder(u,v,a,b) {
      const grid=2.5;
      const lowX=Math.ceil((u-a-grid/2)/grid),highX=Math.floor((u+a+grid/2)/grid);
      const lowY=Math.ceil((v-b-grid/2)/grid),highY=Math.floor((v+b+grid/2)/grid);
      let floor=Infinity,wet=false;
      for(let x=lowX;x<=highX;x++)for(let y=lowY;y<=highY;y++) {
        const a=x*grid,b=y*grid;
        if(terrain.isWater(a,b))wet=true;
        else floor=Math.min(floor,terrain.elevation(a,b));
      }
      return {floor,wet};
    }
    function plant(at,u,v,size,angle=309,stretch=1) {
      const root=(at===spruce?3.1:at===scrub?2.25:5.0)*size/1.65*Math.max(stretch,1);
      const {floor,wet}=soilUnder(u,v,root,root);
      if(!wet)at.push([u,v,size,angle,null,stretch,floor]);
    }
    const lindens=[
      [65,378,72,64],[118,428,97,90],[163,439,81,76],[190,386,102,91],[252,426,93,88],
      [486,455,65,65],[560,489,98,94],[594,412,78,74],[646,484,96,90],
      [777,489,73,68],[823,422,91,91],[870,445,101,95],[1004,453,104,91],[-50,326,82,77],[-105,380,96,85],
      [-33,-327,72,70],[25,-322,80,65],[32,-388,72,72],[205,-343,59,57],[269,-361,74,67],[426,-310,53,50],
      [486,-310,72,72],[507,-339,67,50],[652,-273,66,61],[654,-306,54,51],
      [306,587,55,55],[350,556,68,56],[685,745,68,60],[741,675,54,57],
    ];
    for(const [i,[u,v,height,width]] of lindens.entries()) {
      plant(limeTrees[i%limeTrees.length],u,v,1.65*height/93.5,[298,314,306,323][i%4],width*93.5/(height*76));
    }
    const slopes=[[-85,520,84],[-60,532,72],[-12,507,62],[23,551,77],[28,581,59],[-53,-390,65],
      [-94,-351,69],[367,666,62],[407,665,58],[433,636,56],[464,675,61]];
    for(const [i,[u,v,h]] of slopes.entries())plant(spruce,u,v,1.65*h/72,[289,316,309][i%3]);
    for(const [i,[u,v,h]] of [[91,362,12],[111,374,13],[212,423,11],[218,448,10],[484,441,12],
      [622,457,13],[627,474,11],[655,491,11],[231,-370,12],[254,-375,13],[461,-319,9],
      [514,-362,12],[702,-319,10],[354,559,14],[692,738,12],[989,463,13]].entries())
      plant(scrub,u,v,1.65*h/15,[305,330,290][i%3]);

    // The limestone is embedded in the shared forest slope below each irregular summit.
    const faces=[[27,17,-5,2,-.11,.24],[37,22,2,-3,.19,.34],[49,32,-7,2,.13,.47],
      [43,25,-4,4,-.14,.54],[39,25,-6,-2,.15,.58]];
    const outline=[[-.99,-.24],[-.77,-.69],[-.31,-.95],[.39,-.8],[.86,-.46],[.99,.19],
      [.72,.65],[.36,.84],[-.27,1],[-.73,.67]];
    for(const [i,{u,v,z:terrainBase,top}] of terrain.peakFeet.entries()) {
      const [wide,deep,leanU,leanV,breakAt,forestLine]=faces[i];
      const {floor}=soilUnder(u,v,wide*1.12,deep*1.12);
      const bed=Math.min(terrainBase,floor),height=Math.max(11,top-bed);
      model(`limestone-${i+1}`,u,v,Math.hypot(wide,deep)+11,height+2,({box})=>{
        const slices=Math.ceil(height/3.45);
        for(let j=0;j<slices;j++) {
          const t=j/slices,z=t*height,h=(j+1)/slices*height+.16;
          const taper=Math.max(.084,1-.39*t-.56*t**4+(i%2?.038:-.022)*Math.sin(t*16));
          const x=u+leanU*t*t,y=v+leanV*t*.78;
          const rim=outline.map(([p,q],k)=>[x+(p+.085*Math.sin((k+i)*2.27))*wide*taper,
            y+(q+.073*Math.cos((k+i)*1.83))*deep*taper]);
          const start=Math.min(...rim.map(point=>point[0])),end=Math.max(...rim.map(point=>point[0]));
          const count=Math.max(1,Math.ceil((end-start)/3.3));
          for(let k=0;k<count;k++) {
            const a=start+(end-start)*k/count,b=start+(end-start)*(k+1)/count,centre=(a+b)/2;
            const es=[];
            for(let n=0;n<rim.length;n++) {
              const [x0,y0]=rim[n],[x1,y1]=rim[(n+1)%rim.length];
              if(centre>=Math.min(x0,x1)&&centre<Math.max(x0,x1))es.push(y0+(y1-y0)*(centre-x0)/(x1-x0));
            }
            if(es.length<2)continue;
            const d0=Math.min(...es),d1=Math.max(...es),fraction=(centre-x)/(wide*taper);
            const groveEdge=forestLine+.087*Math.cos(k*.71+i*1.89)+.039*Math.sin(fraction*8+i);
            const wooded=t<groveEdge||bed+h<terrainBase+3.1;
            const wideFace=fraction>-.47&&fraction<.51;
            const tone=wooded?(t<groveEdge-.083?'woodedSkirt':'forestStone'):t<groveEdge+.105?'lichen':wideFace?'limestone':'stoneShadow';
            box(a-.10,b+.1,d0,d1,z,h,tone);
            const crease=breakAt+.12*t+.055*Math.sin(t*17+i);
            if(!wooded&&t>.17&&t<.93&&Math.abs(fraction-crease)<.11)
              box(a-.07,b+.07,Math.max(d0,d1-3.4),d1+.17,z,h,'cleft');
            if(!wooded&&t>.48&&fraction<-.25&&fraction>-.68)
              box(a,b,Math.max(d0,d1-2.75),d1+.13,z,h,'paleRock');
          }
        }
      },{unit:1.85,colors:rocks,surface:true,baseZ:bed});
    }

    const farWood=[
      [415,-615,18],[439,-624,25],[452,-612,21],[476,-630,26],[490,-612,22],
      [508,-631,30],[525,-614,26],[541,-620,29],[559,-612,25],[578,-610,30],[604,-602,28],
      [623,-595,30],[642,-605,27],[659,-587,33],[681,-599,30],[697,-583,23],
      [722,-583,28],[741,-578,25],[756,-565,29],[782,-570,27],[794,-560,30],[820,-551,26],
      [837,-542,24],[855,-540,26],[888,-537,26],[913,-525,22],[948,-524,26],[979,-511,25],
    ];
    for(const [i,[u,v,h]] of farWood.entries()) {
      const tree=i%4===0?spruce:limeTrees[i%limeTrees.length];
      plant(tree,u,v,1.65*h/(tree===spruce?72:93.5),[299,315,309][i%3],i%2?.91:1.02);
    }

    return {assets,props};
  }

  function cervenyWater(ground, camera) {
    const main = 1, tributary = 2;
    const pack = rgb => (0xff000000 | (rgb & 255) << 16 | rgb & 0xff00 | rgb >>> 16) >>> 0;
    const shallow = new Set(ground.shallowWaterColors.map(pack));
    const colors = new Map(), masks = new WeakMap();
    for (const [kind, palette] of [[main, ground.waterGroups.main], [tributary, ground.waterGroups.tributary]]) {
      for (const rgb of palette) {
        const pixel = pack(rgb);
        if (!shallow.has(pixel)) colors.set(pixel, (colors.get(pixel) ?? 0) | kind);
      }
    }

    const yaw = camera.heading * Math.PI / 180;
    const sin = Math.sin(yaw), cos = Math.cos(yaw), pitch = camera.pitch;
    const fraction = value => value - Math.floor(value);
    function channel(points) {
      let total = 0;
      const segments = points.slice(1).map(([endU, endV], index) => {
        const [u, v] = points[index];
        const du = endU - u, dv = endV - v, length = Math.hypot(du, dv);
        const start = total;
        total += length;
        return {u, v, du, dv, start, length};
      });
      return {segments, total};
    }

    const river = channel(ground.riverPath);
    const brook = channel(ground.tributaryPath);
    const level = ground.waterLevels.main;

    return (ctx, scene, seconds) => {
      if (seconds == null) return;
      const {width, height, scale, middle} = scene;
      let mask = masks.get(scene);
      if (!mask || mask.width !== width || mask.height !== height) {
        const pixels = new Uint32Array(ctx.getImageData(0, 0, width, height).data.buffer);
        mask = {width, height, pixels: Uint8Array.from(pixels, pixel => colors.get(pixel) ?? 0)};
        masks.set(scene, mask);
      }

      function flow({segments, total}, kind, count, speed, start = 0) {
        const lengthToRun = total - start;
        const onMain = kind === main;
        for (let i = 0; i < count; i++) {
          const drift = speed + (i * 11 % 7);
          const head = start + lengthToRun * fraction(i * .618034 + seconds * drift / lengthToRun);
          const spread = 2 * fraction((i + count) * .370739) - 1;
          const length = onMain ? 10 + i * 13 % 12 : 5 + i * 7 % 9;
          const opacity = (onMain ? .23 : .30) * (.83 + .17 * Math.cos(seconds * .65 + i));
          let last = -1;
          for (let offset = .5; offset < length; offset += 1.45) {
            const distance = head - offset;
            if (distance < start) break;
            const {u, v, du, dv, length: segmentLength, start: segmentStart} = segments.find(s => distance < s.start + s.length);
            const t = (distance - segmentStart) / segmentLength;
            const atMouth = !onMain && distance > total - 200;
            const cross = spread * (onMain ? 25 : atMouth ? 16 : 7) + 1.1 * Math.sin(distance * .031 + i);
            const worldU = u + du * t + dv / segmentLength * cross;
            const worldV = v + dv * t - du / segmentLength * cross;
            if (!ground.isWater(worldU, worldV)) continue;
            const z = ground.elevation(worldU, worldV);
            if (onMain && z !== level) continue;
            const x = Math.round(width / 2 + (-(worldU - 500) * sin - worldV * cos) * scale);
            const y = Math.round(middle + (((worldU - 500) * cos - worldV * sin) * pitch - z) * scale);
            const pixel = y * width + x;
            const visible = atMouth ? main | tributary : kind;
            if (x < 0 || x >= width || y < 0 || y >= height || pixel === last || !(mask.pixels[pixel] & visible)) continue;
            ctx.globalAlpha = opacity * Math.sin(Math.PI * offset / length);
            ctx.fillRect(x, y, 1, 1);
            last = pixel;
          }
        }
      }

      ctx.save();
      ctx.fillStyle = '#8caba8';
      flow(river, main, 126, 15);
      ctx.fillStyle = '#99b6ab';
      flow(brook, tributary, 54, 23);
      flow(brook, tributary, 12, 26, Math.max(0, brook.total - 195));
      ctx.restore();
    };
  }

  const fort=cervenyGate();
  const land=cervenyTerrain();
  const {terrain}=land;

  registerRegionalField({
    country:"eu",id:18,key:"slovakia",place:"スロバキア",name:"チェルヴェニー・クラシュトルの修道院とドゥナイェツ川",
    site:"プレショウ県ケジュマロク郡、チェルヴェニー・クラシュトルの旧修道院と菩提樹園",
    landmark:"旧修道院の第一中庭へ通じる西門",
    description:"赤瓦を載せた西門の板戸から丸石の前庭を抜け、菩提樹園の芝へ。園路の先でリプニークの細流が礫州の間を抜けてドゥナイェツ川へ入り、対岸の屋根と林の上にトゥシ・コロニの石灰岩峰が立つ。門外の芝を進軍用にならし、岸までの距離と遠い峰の高さを縮めている。",
    sources:[
      ["旧修道院博物館・西門と第一中庭の配置","https://muzeumcervenyklastor.sk/wp-content/uploads/2020/12/Mapka-arealu-klastora.pdf#page=1"],
      ["旧修道院博物館・門と菩提樹園の歴史","https://muzeumcervenyklastor.sk/about-monastery/history-of-the-monastery/?lang=en"],
      ["スロバキア文化財局・修道院と聖堂の修復","https://www.pamiatky.sk/projekty/cerveny-klastor-projekty"],
      ["西の板戸と丸石の第一中庭の現地写真","https://img.topky.sk/cestovky/big/2680787.jpg/Cerveny-Klastor.jpg"],
      ["スロバキア地理測量局・正射画像と標高","https://www.skgeodesy.sk/geoportal/zbgis/na-stiahnutie/?forceBrowserDetector=pc"],
      ["国立公園・石灰岩峰と森林の案内","https://ppn.gov.pl/pliki-do-pobrania/otworz/5d05f8f8-41fb-474d-bb6f-4b681c008022.pdf#page=6"],
      ["スピシュ・ピェニヌィの案内・二つの川の合流","https://www.tatryspispieniny.sk/en/featured_item/the-village-of-cerveny-klastor/"],
    ],
    terrain,fort:fort.parts,fortScale:fort.unit,
    build(art,{renderer,model,sceneryFrame}) {
      const camera=art.camera;
      const ground=terrain.build(renderer,camera);
      const grounds=cervenyGrounds(terrain);
      const {frame,paint,models}=cervenyFrames(renderer,sceneryFrame,[...land.assets,...grounds.assets]);
      let baseZ;
      const support={...ground,elevation(u,v){return baseZ??ground.elevation(u,v);}};
      const scene=createFieldScenery(support,frame,terrain.color,camera.pitch);
      for(const item of models.values())model(item.label,item.parts,item.angle??camera.heading,item.surface);
      for(const prop of [...land.props,...grounds.props])for(const [u,v,size,angle=prop.angle??camera.heading,motion=prop.motion,stretch,z] of prop.at) {
        baseZ=z;
        scene.place(prop.label,u,v,size,angle,motion,stretch);
      }
      baseZ=undefined;
      const water=cervenyWater(ground,camera);
      return {...scene,terrain:ground,name:this.name,description:this.description,hasMotion:true,
        paintMotion(ctx,view,seconds) {
          scene.paintMotion(ctx,view,seconds);
          water(ctx,view,seconds);
        },
        drawEnemyFort:cervenyFortStamp(renderer,camera,fort,paint),
      };
    },
  });

})();

