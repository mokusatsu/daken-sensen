"use strict";

(() => {

  const denmarkHeading=309;

  function denmarkModel(unit,originU,originV) {
    const parts=[];
    const coordinates=(u,v,z)=>[(originV-v)/unit,(u-originU)/unit,z/unit];
    function shape(type,values,material) {
      parts.push(`${type} ${values.map(value=>Number(value.toFixed(4))).join(" ")} ${material}`);
    }
    function box(u0,u1,v0,v1,z0,z1,material) {
      if(u0>=u1||v0>=v1||z0>=z1)return;
      shape("b",[...coordinates((u0+u1)/2,(v0+v1)/2,(z0+z1)/2),(v1-v0)/(2*unit),
        (u1-u0)/(2*unit),(z1-z0)/(2*unit),0],material);
    }
    function rod(a,b,radius,material) {
      shape("l",[...coordinates(...a),...coordinates(...b),radius/unit],material);
    }
    function oval(u,v,z,ru,rv,rz,material) {
      shape("e",[...coordinates(u,v,z),rv/unit,ru/unit,rz/unit],material);
    }
    return {parts,box,rod,oval};
  }

  function denmarkSognehus() {
    const unit=1.72,u=3,v=0;
    const bounds={radius:47,height:47};
    const colors={
      wood:["#674941","#835a4d","#966b58"],
      tea:["#573d37","#714c43","#926859"],
      clay:["#745145","#8b6150","#a57861"],
      ash:["#8b8075","#ada093","#cabeb0"],
      ink:["#272821","#393830","#555044"],
      deep:["#2f2b27","#473c34","#68594a"],
      steel:["#344c46","#506961","#76867b"],
      ice:["#59675e","#7c8a80","#a8aa94"],
      sea:["#384d40","#586b53","#788675"],
      gold:["#755b45","#a3835c","#c9ac7c"],
      tan:["#584331","#8c6b50","#b3916a"],
      apr:["#794a3d","#a36a53","#bd8b66"],
    };
    const {parts,box:volumeBox,rod}=denmarkModel(unit,u,v);
    const rear=-70,front=74.15,eaves=49.5,peak=73.8;
    function box(u0,u1,v0,v1,z0,z1,material) {
      const plinthFace=68.5,plinthHeight=5.75;
      if(u1<=plinthFace||z0>=plinthHeight) {
        volumeBox(u0,u1,v0,v1,z0,z1,material);
        return;
      }
      // A recessed toe leaves the flush stone apron clear of the sill's drawn outline.
      volumeBox(u0,plinthFace,v0,v1,z0,Math.min(z1,plinthHeight),material);
      volumeBox(u0,u1,v0,v1,plinthHeight,z1,material);
    }
    const sideAt=x=>{
      const t=(x-rear)/(front-rear);
      return [-56+26*t,60-8*t,-2+21*t];
    };
    for(let x=rear;x<front;x+=6.5) {
      const end=Math.min(front,x+6.5);
      const [north,south,ridge]=sideAt((x+end)/2);
      box(x-.1,end+.04,north,south,0,3.3,"ash");
      box(x-.1,end+.04,north,south,2.5,eaves,"wood");
      for(let z=eaves;z<peak;z+=unit) {
        const t=(z-eaves)/(peak-eaves);
        const left=north+(ridge-north)*t,right=south+(ridge-south)*t;
        box(x-.1,end+.04,left,right,z-.12,Math.min(peak,z+unit+.15),"wood");
      }
    }
    const [north,south,ridge]=sideAt(front);
    // The tile courses continue from the wedge-shaped side to the front gable.
    for(let z=6;z<eaves;z+=4.3) {
      rod([rear+.4,sideAt(rear)[1]-.25,z],[front-.35,south-.3,z],.68,"tea");
      box(front-1.55,front+.08,north+1,south-1,z-.35,z+.8,"tea");
    }
    for(let z=51;z<71;z+=3.85) {
      const t=(z-eaves)/(peak-eaves);
      box(front-1.85,front+.06,north+(ridge-north)*t+1,south+(ridge-south)*t-1,z-.36,z+.75,"tea");
    }
    rod([rear+.6,sideAt(rear)[2],peak-.4],[front-.55,ridge,peak-.4],1.35,"clay");

    // Dark tombac surrounds the south exhibition window, two floors of glass, and the inset double door.
    box(70.2,74.25,-28,40.5,2.2,48.65,"deep");
    box(71.1,74,-27,39.1,4.15,27.9,"steel");
    box(71.1,74,-27,39.1,32.9,47.15,"steel");
    box(72,74.0,13.2,38.2,4.9,24.7,"gold");
    box(72.1,74.05,-25.4,38.8,24.9,26.7,"sea");
    box(72.1,74.05,-26,38.8,42.5,46.7,"ice");
    box(72.2,74.1,21.9,38.8,4.2,7.0,"tan");
    box(72.2,74.1,22.8,28.9,7.0,20.5,"apr");
    box(72.2,74.1,32.8,38.5,8.0,19.0,"tan");
    for(const x of [-26.6,-13.1,9.5,23.2,39.1]) {
      box(72.1,74.26,x-1.2,x+1.2,4.2,26.4,"deep");
      box(72.1,74.26,x-1.0,x+1.0,31.8,47.8,"deep");
    }
    box(72.2,74.3,-28,40.5,27.4,32.1,"tea");
    box(72.2,74.28,-28,40.5,47,49,"deep");

    box(67.85,74.4,-14,9.9,-.1,23.5,"void");
    box(65.35,68.2,-14.2,10.1,.0,24.5,"ink");
    box(66.4,69.5,-10.8,-2.4,1.9,20.45,"sea");
    box(66.4,69.5,-.3,7.65,1.9,20.45,"steel");
    box(67.3,69.8,-9.8,-2.45,1.0,4.2,"tan");
    box(67.3,69.8,-.2,7.75,1.0,4.2,"tan");
    box(69.15,74.15,-15.0,-11.45,0,24.25,"deep");
    box(69.15,74.15,8.7,12.1,0,24.25,"deep");
    box(69.15,74.15,-14,11.6,21.5,24.5,"deep");
    box(69.0,72.75,-2.35,.5,1,22.2,"ink");
    box(69.0,72.75,-4.15,-2.25,6.75,11.45,"ash");
    box(69.0,72.75,.5,2.25,6.75,11.45,"ash");

    // The glazing turns the north corner. The south elevation has a low ribbon window in the tile envelope.
    for(const [x,end] of [[13,30],[30,46],[46,62],[62,74.05]]) {
      const y=sideAt((x+end)/2)[0];
      box(x,end,y-1.2,y+2.6,7.5,28.5,"steel");
      box(x,end,y-1.2,y+2.6,33,47.0,"steel");
      box(x,end,y-1.42,y+1.9,27.8,33.3,"deep");
      box(x-.6,x+1.6,y-1.52,y+1.8,6.5,47.5,"deep");
    }
    for(const [x,end] of [[-48,-27],[-27,-6],[-6,15]]) {
      const y=sideAt((x+end)/2)[1];
      box(x,end,y-2.45,y+.62,11.0,23.2,"deep");
      box(x+1.45,end-1.3,y-1.9,y+.86,13.05,20.65,"steel");
      box(x+1.8,end-1.3,y-1.9,y+1.,19.45,20.8,"ice");
    }
    return {parts,unit,u,v,bounds,colors};
  }

  function denmarkGrounds(ground) {
    const assets=[],props=[];
    const masonry={
      iv:["#b4a79a","#d5ccbc","#eee5d2"],
      foam:["#c4b8ac","#ddd3c5","#f0e8d8"],
      ash:["#82776e","#a3978a","#bcb09d"],
      tan:["#a0815a","#c09d6e","#d7b88a"],
      clay:["#864e41","#a76653","#bd7d62"],
      red:["#79483e","#a46857","#bc7b62"],
      slate:["#4f4b4c","#666260","#7f776e"],
      steel:["#3e4a4b","#566364","#7d8580"],
      deep:["#303538","#414348","#5b5b5d"],
      wood:["#634f3e","#7d644d","#9a7e60"],
      ice:["#687e7a","#8d9d99","#a9b5ad"],
      sun:["#886545","#aa885c","#c7aa7b"],
    };
    function insert(label,model,origin,size,bounds,colors=masonry,surface=false) {
      assets.push({label,parts:model.parts,bounds,colors,surface});
      props.push({label,at:[[...origin,size,denmarkHeading]]});
    }

    function house(label,area,{eaves,rise,wall,tiles,windows,roofAxis="u",base=0,chimney=false,street="u",door=.64,shop=false}) {
      const [u0,u1,v0,v1]=area;
      const u=(u0+u1)/2,v=(v0+v1)/2;
      const size=1.85,m=denmarkModel(size,u,v),{box}=m;
      box(u0,u1,v0,v1,0,eaves,wall);
      box(u0-.45,u1+.45,v0-.45,v1+.45,0,2.8,"ash");
      for(let z=eaves-.8;z<eaves+rise;z+=1.65) {
        const t=Math.max(0,(z-eaves)/rise);
        const insetU=(u1-u0)*t*(roofAxis==="u"?.12:.5);
        const insetV=(v1-v0)*t*(roofAxis==="v"?.10:.5);
        box(u0-.45+insetU,u1+.45-insetU,v0-.6+insetV,v1+.6-insetV,z,Math.min(z+1.93,eaves+rise),tiles);
      }
      const windowHeight=eaves>=24?10:8;
      for(const t of windows) {
        const x=u0+(u1-u0)*t;
        if(street==="v"&&Math.abs(t-door)<.18)continue;
        const w=shop?6.2:4.7;
        box(x-w,x+w,v1-.2,v1+1.6,4.5,5.2+windowHeight,"foam");
        box(x-w+1.4,x+w-1.4,v1+.65,v1+1.92,5.7,4.1+windowHeight,"steel");
        box(x-.6,x+.6,v1+1.1,v1+2.02,5.8,4.0+windowHeight,"ash");
        box(x-w-.5,x+w+.5,v1-.38,v1+2.15,3.9,5.25,"ash");
        if(eaves>=24) {
          box(x-3.6,x+3.6,v1-.15,v1+1.25,16.8,eaves-2.9,"foam");
          box(x-2.4,x+2.4,v1+.68,v1+1.55,17.6,eaves-4,"steel");
        }
      }
      const end=street==="u"?u1:v1;
      const [left,right]=street==="u"?[v0,v1]:[u0,u1];
      const entry=left+(right-left)*door;
      const pane=(a,b,lo,hi,material,inset=.54,reach=1.4)=>{
        if(street==="u")box(end-inset,end+reach,a,b,lo,hi,material);
        else box(a,b,end-inset,end+reach,lo,hi,material);
      };
      pane(entry-5.5,entry+5.5,0,14,"foam");
      pane(entry-4.05,entry+4.05,1,12.3,"wood",.12,1.89);
      pane(entry-2.8,entry+2.8,6.5,11.8,"steel",.15,2.02);
      pane(entry-.73,entry+.73,6.6,12.05,"foam",.15,2.15);
      pane(entry-6,entry+6,13.1,15.7,shop?"red":"ash",.25,2.08);
      if(shop)pane(entry-8.15,entry+8.15,15.4,18.6,wall==="tan"?"red":"wood",.1,1.95);
      for(const t of [.22,.79]) {
        if(Math.abs(t-door)<.18)continue;
        const x=left+(right-left)*t,w=shop?7.2:4.45;
        pane(x-w,x+w,5.5,16.2,"foam");
        pane(x-w+1.3,x+w-1.3,7.0,14.9,"steel",.18,1.86);
        pane(x-.6,x+.6,7.0,14.9,"foam",.12,2.14);
        pane(x-w-.5,x+w+.5,5.05,6.5,"ash",.43,2.15);
        if(eaves>=25) {
          pane(x-4.3,x+4.3,18.8,eaves-2,"foam");
          pane(x-3,x+3,19.9,eaves-3.3,"steel",.12,1.82);
        }
      }
      if(chimney)box(u-8.5,u-2.5,v-2.7,v+2.7,eaves+rise-8,eaves+rise+3,"clay");
      if(base)box(u0-.5,u1+.5,v0-.5,v1+.5,0,base,"ash");
      const radius=Math.ceil(Math.max(u1-u0,v1-v0)/2/size)+3;
      insert(label,m,[u,v],size,{radius,height:Math.ceil((eaves+rise+5)/size)+3});
    }

    house("dk-south-shop",[-125,46,109,169],{eaves:22,rise:16,wall:"red",tiles:"slate",windows:[.39,.56,.79,.91],chimney:true,shop:true});
    house("dk-north-shop",[-38,46,-167,-108],{eaves:25.6,rise:11.2,wall:"iv",tiles:"deep",windows:[.17,.39,.63,.84],roofAxis:"v",shop:true});
    house("dk-inn",[229,308,-375,-339],{eaves:22.3,rise:10.6,wall:"tan",tiles:"red",windows:[.10,.90],chimney:true,street:"v",door:.46,shop:true});
    house("dk-east-white",[1002,1100,-181,-125],{eaves:24,rise:17,wall:"iv",tiles:"clay",windows:[.23,.81],base:2.5,street:"v",door:.47});
    house("dk-east-workshop",[1105,1160,-204,-164],{eaves:16,rise:11,wall:"ash",tiles:"slate",windows:[.26,.73],roofAxis:"v"});
    house("dk-east-red",[1210,1288,-137,-106],{eaves:23,rise:13,wall:"tan",tiles:"red",windows:[.2,.55,.79],chimney:true});
    house("dk-pond-farm",[1121,1192,331,377],{eaves:21,rise:18,wall:"iv",tiles:"red",windows:[.23,.68],roofAxis:"u",street:"v",door:.59});
    house("dk-pond-cottage",[1201,1273,307,354],{eaves:17,rise:12,wall:"tan",tiles:"clay",windows:[.26,.65],roofAxis:"v",chimney:true});

    // The museum's original monument-facing end is now the café side. The west forecourt remains its visitor entrance.
    const size=1.65,u=100,v=-231,m=denmarkModel(size,u,v),{box}=m;
    box(58,139,-274,-239,0,22.3,"iv");
    box(65,139,-247,-224,0,16.6,"foam");
    box(77,137,-224,-190,0,19.7,"iv");
    box(68.8,138.4,-245,-221.2,3.3,22.3,"deep");
    box(72,135,-242.5,-222.1,4.7,20.8,"steel");
    for(const z of [8,11.4,14.8,18.2,21.55])box(69,138.2,-223.05,-221.3,z-.43,z+.83,"deep");
    for(const x of [80,98,117,133])box(x-1,x+1,-223.05,-221.12,4.5,21.85,"deep");
    for(let z=22;z<33;z+=1.45) {
      const t=(z-22)/11;
      box(57+12*t,141-12*t,-275+16.7*t,-237.8-16.7*t,z,Math.min(33.5,z+1.83),"slate");
    }
    box(78,138,-225,-189.5,18.7,21.5,"slate");
    box(79,136,-224,-190.4,20.85,22.05,"ash");
    for(const x of [88,105.5,124])box(x-3.05,x+3.05,-191,-188.85,6,13.4,"steel");
    box(96,110,-218,-207.7,20.7,27.1,"iv");
    box(95.4,110.6,-218.5,-207.3,26.45,28.25,"slate");
    box(135.6,139.8,-216,-207.5,0,12.35,"deep");
    box(136.6,140.2,-215,-208.7,1.65,10.9,"steel");
    box(136.85,140.4,-212.7,-211.25,1.65,11.1,"iv");
    box(139.6,141.25,-216.95,-206.45,.1,1.45,"ash");
    insert("dk-museum",m,[u,v],size,{radius:30,height:25});

    const treeColors={
      wood:["#564635","#756049","#9a8060"],
      ash:["#7a6c59","#a3947d","#c9baa0"],
      moss:["#405838","#607847","#82945a"],
      lime:["#627249","#8a9a5f","#a3a875"],
      tea:["#594a3a","#846a51","#a18261"],
      tan:["#566343","#71805a","#929c6a"],
    };
    function tree(label,height,spread,trim,pigment,placements) {
      const m=denmarkModel(1.7,0,0),{oval,rod}=m;
      rod([0,0,.3],[2.2,-1.6,height*.72],trim?1.14:1.55,trim?"ash":"wood");
      for(const [u,v,z,r] of [[-1,-5,.77,1],[5,6,.82,.83],[-4,4,.63,.74],
        [5,-4,.92,.76],[-7,-1,.83,.65],[2,2,1.00,.74]]) {
        rod([0,0,height*.43],[u*.68,v*.68,z*height-.7],.81,"wood");
        oval(u,v,z*height,spread*r,spread*.79*r,spread*.71*r,pigment);
      }
      oval(-3,1,height*.83,spread*.48,spread*.5,spread*.5,"lime");
      assets.push({label,parts:m.parts,bounds:{radius:16,height:38},colors:treeColors,surface:true});
      props.push({label,at:placements.map(([u,v,size],i)=>[u,v,size,denmarkHeading+22*(i%4)])});
    }
    tree("dk-linden",36,9.3,false,"moss",[[255,340,1.7],[282,360,1.84],[315,384,1.69],[296,418,1.88],[320,453,1.53],
      [310,-368,1.64],[339,-378,1.36],[315,-397,1.74],[751,-321,1.28],[754,-345,1.41],[306,-401,1.38]]);
    tree("dk-birch",29,6.85,true,"tan",[[855,494,1.33],[899,477,1.22],[978,451,1.39],[1014,430,1.40],
      [1059,400,1.29],[1183,-173,1.70],[1222,-182,1.69],[1247,-198,1.52],
      [-74,78,1.84],[-103,87,1.46],[25,-201,1.43],[108,-282,1.31],[166,-322,1.21]]);

    const hedge=denmarkModel(1.55,0,0);
    for(const offset of [-5.4,-.6,4.7])hedge.oval(offset,0,3.15,5.4,3.2,3.5,"moss");
    hedge.oval(.7,0,4.5,6.25,2.15,1.55,"tan");
    assets.push({label:"dk-yard-hedge",parts:hedge.parts,bounds:{radius:9,height:7},colors:treeColors,surface:true});
    props.push({label:"dk-yard-hedge",at:[
      [49,217,1.5,309],[61,217,1.5,309],[76,218,1.5,309],[89,219,1.5,309],
      [41,112,1.35,309],[49,-152,1.3,39],[45,-164,1.5,39],
      [133,-202,1.35,39],[120,-202,1.36,39],[108,-201,1.32,39],
      [272,-328,1.42,309],[282,-331,1.42,309],[290,-335,1.42,309],
      [1067,-114,1.4,309],[1081,-114,1.46,309],
      [1138,395,1.3,309],[1153,397,1.36,309],[1243,370,1.38,309],
    ]});

    const palisade=[
      [[214,680],[400,684],[606,648],[756,598],[901,574],[1085,506],[1247,436]],
      [[174,-720],[414,-753],[662,-795],[830,-814],[1043,-819],[1287,-800]],
      [[105,626],[103,507],[87,375],[74,280]],
    ];
    const posts=[[],[],[]];
    for(const line of palisade) {
      let index=0;
      for(let i=1;i<line.length;i++) {
        const [u0,v0]=line[i-1],[u1,v1]=line[i];
        const count=Math.max(1,Math.round(Math.hypot(u1-u0,v1-v0)/17));
        for(let j=0;j<count;j++,index++) {
          if(![2,3,4].includes(index%9)&&index%13!==6)continue;
          const u=u0+(u1-u0)*j/count,v=v0+(v1-v0)*j/count;
          if(ground.isWater?.(u,v))continue;
          posts[index%3].push([u,v,1.6,denmarkHeading]);
        }
      }
    }
    for(const [index,height] of [[0,8.1],[1,13.45],[2,19.3]]) {
      const label=`dk-palisade-${index}`,m=denmarkModel(1.6,0,0);
      m.box(-2.2,2.2,-1.97,1.97,0,height,"foam");
      assets.push({label,parts:m.parts,bounds:{radius:4,height:16},colors:{foam:["#aaa69b","#cec9bd","#eae4d7"]},surface:true});
      props.push({label,at:posts[index]});
    }
    return {assets,props};
  }

  function denmarkTerrain() {
    const cell=3.5,heading=309,yaw=heading*Math.PI/180,sin=Math.sin(yaw),cos=Math.cos(yaw);
    const waterLevel=-24.5,pondBed=-28;
    const clamp=t=>Math.min(1,Math.max(0,t));
    const mix=(a,b,t)=>a+(b-a)*t;
    const smooth=t=>{t=clamp(t);return t*t*(3-2*t);};
    const mod=(x,n)=>((x%n)+n)%n;
    const quantize=z=>Math.round(z/cell)*cell;
    function hash(a,b) {
      let n=Math.imul(a,374761393)+Math.imul(b,668265263);
      n=Math.imul(n^n>>>13,1274126177);
      return ((n^n>>>16)>>>0)/4294967296;
    }
    function noise(u,v) {
      const a=Math.floor(u),b=Math.floor(v),s=smooth(u-a),t=smooth(v-b);
      return mix(mix(hash(a,b),hash(a+1,b),s),mix(hash(a,b+1),hash(a+1,b+1),s),t);
    }

    const south=[467,447,166,155,67,.16,.27];
    const north=[698,-483,135,135,61,-.12,.20];
    const pond=[922,372,183,49,-.447];
    const pondSin=Math.sin(pond[4]),pondCos=Math.cos(pond[4]);
    const southStair=[[501,286],[517,323],[521,357],[514,393],[506,414],[492,428]];
    const northStair=[[664,-343],[674,-365],[687,-391],[700,-429],[703,-455],[698,-465]];
    const street=[[126,788],[124,560],[138,344],[144,99],[151,-105],[173,-267],[221,-369],[278,-462],[253,-618]];
    const gravel=[[148,-3],[186,-53],[223,-66],[316,-34],[458,-16],[581,5],[726,39],[863,63],[977,64],[1057,79],[1146,60]];
    const southWalk=[[138,278],[138,353],[151,470],[235,594],[373,634],[566,617],[684,494],[746,402],
      [828,337],[985,255],[1127,205]];
    const churchWalk=[[177,-209],[235,-220],[298,-246],[394,-263],[432,-280],[472,-294],[542,-291],[619,-289],[692,-273]];
    const churchYard=[[346,-232],[331,-294],[345,-377],[421,-420],[521,-406],[654,-401],[701,-370],[712,-296],
      [689,-263],[615,-248],[487,-235]];
    const northWalk=[[692,-273],[723,-346],[764,-393],[805,-468],[829,-582],[874,-652],[912,-744]];
    const upperWalk=[[211,-366],[307,-411],[412,-493],[466,-582],[539,-687],[595,-786]];
    const eastPath=[[1050,181],[1079,99],[1116,53],[1185,24],[1265,35],[1325,-5]];
    const outsidePaths=[
      [[942,-680],[1127,-646],[1214,-524],[1252,-394],[1268,-195]],
      [[1018,-571],[970,-511],[917,-420],[882,-357],[866,-290]],
      [[357,-49],[351,-109],[342,-172],[346,-232]],
      [[428,288],[475,285],southStair[0],[533,287],[588,260],[651,235],[702,224],[766,175],[863,63]],
      [[676,-329],[664,-343],[626,-357],[548,-364],[506,-350]],
      [[664,-343],[689,-342],[712,-337],[723,-346]],
      [[689,-263],[751,-247],[804,-173],[853,-144],[904,-135],[1009,-153]],
      [[79,531],[111,498],[143,488],[166,479],[208,475]],
    ];
    const shipSetting=[
      [[564,614],[536,597],[504,565],[490,531]],
      [[564,614],[585,602],[610,567],[631,511],[642,440],[651,383],[647,304],[650,235],[642,165],[635,100],
        [615,43],[578,-22],[548,-82],[514,-150],[496,-231]],
      [[648,-592],[655,-629],[664,-668],[685,-716],[718,-767]],
      [[836,-478],[819,-544],[805,-596],[784,-646],[757,-711],[718,-767]],
    ];
    const palisade=[
      [[214,680],[400,684],[606,648],[756,598],[901,574],[1085,506],[1247,436]],
      [[174,-720],[414,-753],[662,-795],[830,-814],[1043,-819],[1287,-800]],
      [[105,626],[103,507],[87,375],[74,280]],
    ];
    const longhouses=[[736,-653],[857,-643],[859,-404]];
    const churchPad=[377,653,-381,-282.3,14];
    const runestones=[[440,463,-281.8,-263,7],[470,496,-276,-253,7]];
    const housePads=[[-40,70,-169,-105,0],[-128,49,106,172,0],[53,144,-278,-187,3.5],
      [226,312,-378,-336,7],[998,1103,-184,-122,-3.5],[1102,1163,-208,-161,-7],
      [1207,1291,-140,-103,-7],[1118,1195,328,380,-14],[1198,1277,304,357,-14]];
    const supports=[...housePads,churchPad];

    const colors={
      meadow:'#8f9d73',openGrass:'#9ba779',dryGrass:'#a6a97a',parkGrass:'#929d6b',longGrass:'#7e9064',
      fieldGrass:'#82966b',cropEdge:'#8a9769',moundGrass:'#8b9d68',moundDry:'#98a674',moundLow:'#819360',
      cemetery:'#95966e',yard:'#aea688',houseYard:'#aaa38a',step:'#d0c3aa',stepLip:'#94836a',
      stairStone:'#a69a82',stoneBed:'#c3baa7',cobble:'#a99e90',cobbleWarm:'#b4a790',cobbleJoint:'#9c9385',
      curb:'#c7b9a3',roadEdge:'#aa9c86',stoneApron:'#c6b8a4',sill:'#ded1b9',sillJoint:'#b8aa95',
      crossing:'#c1b49e',crossJoint:'#a99b86',
      gravel:'#c9bea3',gravelWarm:'#c0b79c',gravelEdge:'#b2aa8d',walk:'#c5b89b',walkEdge:'#aca68a',
      shipStone:'#e8e1cc',shipShade:'#d3cbb3',postTrace:'#bab9a3',houseTrace:'#dad4bf',houseLine:'#aba590',
      bankGrass:'#929a70',bankMoss:'#788b68',pondMud:'#819174',pondRim:'#66877a',
      pondStill:'#4e7873',pondDark:'#426a6a',pondGlint:'#587e77',
    };
    const walkableMaterials=['ground','meadow','openGrass','dryGrass','parkGrass','longGrass','fieldGrass','cropEdge',
      'cemetery','yard','houseYard','step','stepLip','stairStone','stoneBed','cobble','cobbleWarm','cobbleJoint',
      'curb','roadEdge','stoneApron','sill','sillJoint','crossing','crossJoint','gravel','gravelWarm','gravelEdge','walk','walkEdge',
      'shipStone','shipShade','postTrace','houseTrace','houseLine'];
    const waterMaterials=new Set(['pondRim','pondStill','pondDark','pondGlint']);

    function inside(points) {
      const a=Math.min(...points.map(p=>p[0])),b=Math.max(...points.map(p=>p[0]));
      const c=Math.min(...points.map(p=>p[1])),d=Math.max(...points.map(p=>p[1]));
      return (u,v)=>{
        if(u<a||u>b||v<c||v>d)return false;
        let yes=false;
        for(let i=0,j=points.length-1;i<points.length;j=i++) {
          const [x,y]=points[i],[n,m]=points[j];
          if((y>v)!==(m>v)&&u<x+(n-x)*(v-y)/(m-y))yes=!yes;
        }
        return yes;
      };
    }
    function rounded(points) {
      return points.flatMap((p,i)=>{
        if(i===0||i===points.length-1)return [p];
        const along=next=>p.map((a,j)=>mix(a,next[j],.18));
        return [along(points[i-1]),along(points[i+1])];
      });
    }
    function path(points,reach) {
      const bins=new Map(),tile=98;
      let station=0;
      for(let i=1;i<points.length;i++) {
        const [u,v,z=0]=points[i-1],[a,b,h=0]=points[i],dx=a-u,dy=b-v;
        const length=Math.hypot(dx,dy),segment={u,v,z,dx,dy,dz:h-z,length,station};
        station+=length;
        for(let r=Math.floor((Math.min(u,a)-reach)/tile);r<=Math.floor((Math.max(u,a)+reach)/tile);r++) {
          for(let c=Math.floor((Math.min(v,b)-reach)/tile);c<=Math.floor((Math.max(v,b)+reach)/tile);c++) {
            const key=r*128+c;
            if(!bins.has(key))bins.set(key,[]);
            bins.get(key).push(segment);
          }
        }
      }
      return (u,v)=>{
        let best=reach*reach,hit=null;
        for(const s of bins.get(Math.floor(u/tile)*128+Math.floor(v/tile))??[]) {
          const x=u-s.u,y=v-s.v,t=clamp((x*s.dx+y*s.dy)/(s.length*s.length));
          const d=(x-t*s.dx)**2+(y-t*s.dy)**2;
          if(d>=best)continue;
          best=d;
          hit={d:Math.sqrt(d),z:s.z+t*s.dz,along:s.station+t*s.length,u:s.u+t*s.dx,v:s.v+t*s.dy};
        }
        return hit;
      };
    }
    const mound=([x,y,ru,rv,h,a,flat])=>{
      const c=Math.cos(a),s=Math.sin(a);
      return (u,v)=>{
        const du=u-x,dv=v-y;
        if(Math.abs(du)>ru+9||Math.abs(dv)>rv+9)return 0;
        const r=Math.hypot((du*c+dv*s)/ru,(-du*s+dv*c)/rv);
        return h*(1-smooth((r-flat)/(1-flat)));
      };
    };
    const southMound=mound(south),northMound=mound(north);
    function pondDistance(u,v) {
      const x=u-pond[0],y=v-pond[1];
      const a=(x*pondCos+y*pondSin)/pond[2],b=(-x*pondSin+y*pondCos)/pond[3];
      const angle=Math.atan2(b,a);
      return Math.hypot(a,b)*(1+.029*Math.sin(angle*3)+.023*Math.cos(angle*5));
    }
    const safe=(u,v)=>u<=961.5&&Math.abs(v)<=187.6;
    function grade(u,v,r) {
      if(safe(u,v)||u>=-136&&u<=81&&Math.abs(v)<=65)return 0;
      const verge=smooth((u-751)/245);
      const rise=smooth((-v-200-59*verge)/152)*(12+6*smooth((u-350)/300));
      const fall=smooth((v-204)/205)*(2-12*smooth((u-555)/440));
      const east=-9*smooth((u-960)/265);
      if(v>225&&u>700) {
        const nearSide=smooth((.63*(u-pond[0])+.78*(v-pond[1]))/65);
        const bank=mix(pondBed,rise+fall+east,smooth((r-.89)/(.65+.12*nearSide)));
        return r>1?Math.max(waterLevel,bank):bank;
      }
      if(u<184&&Math.abs(v)<345)return rise*.27+fall*.43+east;
      return rise+fall+east;
    }
    const nearPond=(u,v)=>u>674&&u<1183&&v>225&&v<541;
    const trail=path(rounded(street),36),mainPath=path(rounded(gravel),20);
    const sideWalks=[southWalk,churchWalk,northWalk,upperWalk,...outsidePaths].map((points,i)=>
      [path(rounded(points),i===11?25:11),i===11?21:i===0?8.4:6.8]);
    const eastWalk=path(rounded(eastPath),22);
    const fromDoor=path([[115,-1],[137,-2],[148,-3]],16);
    const streetCrossing=path([[120,-1],[149,-2],[173,-23],[186,-52]],16);
    const ship=shipSetting.map(points=>path(points,8));
    const trace=palisade.map(points=>path(rounded(points),9));
    const stairs=[path(southStair,10),path(northStair,10)];
    const churchAt=inside(churchYard);
    const ceremonyWalk=path([[430,-280,10.5],[451,-274,7],[483,-265,7],[505,-269,10.5],[515,-280,14],[515,-286,14]],12);
    const streetBranches=[
      [[46,148,0],[72,148,0],[117,144,0]],[[52,-130,0],[83,-131,0],[124,-129,0]],
      [[139,-211,3.5],[146,-210,3.5],[153,-210,2],[166,-210,0]],
      [[265,-339,7],[252,-323,7],[219,-329,4]],
      [[1048,-125,-3.5],[1049,-105,-3.5],[1009,-153,0]],[[1160,-178,-7],[1170,-178,-7]],
      [[1163,377,-14],[1170,398,-14],[1192,414,-10.5],[1220,439,-10.5],[1268,445,-10.5]],
      [[1273,337,-14],[1283,337,-14],[1292,375,-14],[1295,413,-14],[1268,445,-10.5]],
    ].map(points=>path(points,14));
    const streetCourts=[[48,114,126,178],[54,98,-157,-109]];
    const onPad=(u,v,[a,b,c,d])=>u>=a&&u<=b&&v>=c&&v<=d;
    function districtPad(u,v,pad) {
      const [a,b,c,d]=pad;
      return Math.hypot(Math.max(0,a-u,u-b),Math.max(0,c-v,v-d));
    }

    function sample(u,v) {
      const r=nearPond(u,v)?pondDistance(u,v):Infinity;
      const n=noise(u/97,v/91),grain=noise(u/37,v/29);
      if(r<=1) {
        const material=r>.83?'pondRim':r<.53?'pondDark':n<.53?'pondStill':'pondGlint';
        return {z:waterLevel,material,bed:pondBed};
      }
      const low=southMound(u,v),high=northMound(u,v),hill=low+high;
      let z=grade(u,v,r)+hill,face;
      const meadow=smooth((Math.abs(v)-159+45*Math.sin(u/129+v*.008))/185);
      const center=52*Math.sin((u-583)/362);
      const short=Math.abs(v-center)<164+38*smooth((u-159)/205)+24*Math.sin((u-270)/189);
      let material=short&&u>106&&u<1015?(n>.51?'dryGrass':'openGrass'):
        meadow>.61?(n>.54?'longGrass':'parkGrass'):'meadow';
      if(v<-579+38*Math.sin(u/184))material=n>.55?'fieldGrass':'cropEdge';
      if(hill>.3)material=n>.65?'moundDry':grain>.17?'moundGrass':'moundLow';
      if(r<1.30) {
        material=r<1.055?'pondMud':grain<.4?'bankMoss':'bankGrass';
        face='bankGrass';
      }

      if(churchAt(u,v)&&!hill)material='cemetery';
      let floor,closest=9;
      if(hill<1.5)for(const pad of supports) {
        const distance=districtPad(u,v,pad);
        if(distance>=closest)continue;
        closest=distance;
        floor=pad;
        if(distance===0)break;
      }
      if(floor) {
        z=mix(floor[4],z,smooth(closest/9));
        if(closest===0&&floor!==churchPad)material='houseYard';
      }

      const road=trail(u,v);
      if(road&&road.d<30.3) {
        const row=Math.floor(road.along/13);
        const joint=mod(road.along,13)<3.0||mod(road.d+row*7,15)<2.35;
        material=road.d>27?'roadEdge':road.d>23?'curb':joint?'cobbleJoint':grain>.61?'cobbleWarm':'cobble';
      }
      if(u>=73&&u<=128&&Math.abs(v)<=33) {
        z=0;
        material=u>=73&&u<=83&&Math.abs(v)<16?'sill':mod(u-76,12)<2.8?'sillJoint':'stoneApron';
      } else if(fromDoor(u,v)?.d<11&&(!road||road.d>26)) {
        material='stoneApron';
      }
      const main=mainPath(u,v);
      if(main&&(!road||road.d>21)&&main.d<16.3) {
        material=main.d>12.7?'gravelEdge':grain>.57?'gravelWarm':'gravel';
      }
      for(const [nearest,width] of sideWalks) {
        const p=nearest(u,v);
        if(p&&p.d<width+2.2&&(!road||road.d>25)&&(!main||main.d>10)) {
          material=p.d>width?'walkEdge':'walk';
          if(r<1.82)face='bankGrass';
        }
      }
      const east=eastWalk(u,v);
      if(east&&east.d<16.8&&(!main||main.d>10))material=east.d>12?'roadEdge':'cobble';
      const crossing=streetCrossing(u,v);
      if(crossing&&crossing.d<10.5&&u>=122&&u<190) {
        material=mod(crossing.along+.3*crossing.d,12)<3.1?'crossJoint':'crossing';
      }
      for(const branch of streetBranches) {
        const hit=branch(u,v);
        if(!hit||hit.d>7.2)continue;
        if(closest!==0)z=hit.z;
        material=hit.d>5.2?'walkEdge':'walk';
      }
      if(streetCourts.some(pad=>onPad(u,v,pad))) {
        z=0;
        material=material==='walk'?'walk':'yard';
      }

      const porch=ceremonyWalk(u,v);
      if(porch&&porch.d<9&&!onPad(u,v,churchPad)) {
        z=porch.z;
        material=porch.d<6.4?'stoneBed':'walkEdge';
      }
      for(const pad of runestones) {
        if(!onPad(u,v,pad))continue;
        z=pad[4];
        material='stoneBed';
      }
      if(onPad(u,v,[497,534,-293,-282.3])) {
        z=14;
        material='stoneBed';
      }

      for(const at of trace)if(at(u,v)?.d<4.2)material='postTrace';
      for(const [cu,cv] of longhouses) {
        if(Math.abs(v-cv)>23||Math.abs(u-cu)>45||hill>.5)continue;
        const side=Math.abs(v-cv)>18.3;
        const seam=mod(u-cu+4,14)<2.4;
        material=side||seam?'houseLine':'houseTrace';
      }
      if(hill<.75&&!churchAt(u,v)&&ship.some(at=>{
        const point=at(u,v);
        return point&&point.d<4.8&&mod(point.along,15)<6.9;
      }))material=grain>.25?'shipStone':'shipShade';

      for(const [i,at] of stairs.entries()) {
        const tread=at(u,v);
        if(!tread||tread.d>6.8)continue;
        const slope=grade(tread.u,tread.v,Infinity)+southMound(tread.u,tread.v)+northMound(tread.u,tread.v);
        const lift=i===0?3.5*smooth(tread.along/13)*(1-smooth((tread.along-120)/22)):0;
        z=quantize(slope+lift);
        material=tread.d>5.35||mod(tread.along,9.2)<3.5?'stepLip':'step';
        face='stairStone';
      }
      if(safe(u,v))z=0;
      return {z,material,face,hill};
    }

    const half=351,width=2*half+1,area=width*width,origin=14;
    const gridU=u=>500+Math.round((u-500)/cell)*cell;
    const gridV=v=>-Math.round(-v/cell)*cell;
    const faceScale=[.74,.81,.88,.94,1,1.057,1.126];
    const terrain={base:'land',color:colors.meadow,colors,walkableMaterials,sample,south,north,pond,
      waterLevel,pondBed,pondDistance,southStair,northStair,
      elevation(u,v) {return quantize(sample(gridU(u),gridV(v)).z);},
      features:[{shape:'area',level:0,material:'openGrass',points:[[43,-192],[961,-192],[961,192],[43,192]]
        .map(([u,v])=>[-(u-500)*sin-v*cos,(u-500)*cos-v*sin])}],
      build(renderer,camera) {
        const grid={...createFieldTerrainGrid(),cell,half,width,area};
        const palette={},names=[],waterColors=[],shallowWaterColors=[];
        for(const [name,hex] of Object.entries(colors)) {
          const value=Number.parseInt(hex.slice(1),16),rgb=[value>>>16,value>>8&255,value&255];
          const shades=faceScale.map(t=>rgb.reduce((s,c)=>(s<<8)|Math.min(255,Math.round(c*t)),0));
          const slot=palette[name]=grid.ramp(...shades);
          for(let i=0;i<shades.length;i++)names[slot+i]=name;
          if(waterMaterials.has(name))waterColors.push(...shades);
          if(name==='pondRim')shallowWaterColors.push(...shades);
        }
        const height=new Uint8Array(area),top=new Uint16Array(area),sides=new Uint16Array(area);
        const sideShade=new Uint8Array(area),zBuffer=new Float32Array(area),roundHill=new Uint8Array(area);
        let highest=origin;
        for(let r=0;r<width;r++)for(let c=0;c<width;c++) {
          const u=500+(r-half)*cell,v=(half-c)*cell,i=r*width+c;
          const {z,material,face,hill}=sample(u,v);
          zBuffer[i]=z;
          roundHill[i]=hill>.35&&material.startsWith('mound')?1:0;
          const h=height[i]=origin+Math.round(z/cell);
          top[i]=palette[material];
          sides[i]=palette[face??material];
          highest=Math.max(highest,h);
        }
        for(let r=0;r<width;r++)for(let c=0;c<width;c++) {
          const i=r*width+c,z=zBuffer[i];
          const dx=((r+1<width?zBuffer[i+width]:z)-(r?zBuffer[i-width]:z))/(cell*2);
          const dy=((c?zBuffer[i-1]:z)-(c+1<width?zBuffer[i+1]:z))/(cell*2);
          const slope=roundHill[i]?Math.max(-3,Math.min(2,Math.round(2.65*(.65*dx+dy)))):0;
          top[i]+=4+slope;
          sideShade[i]=Math.max(0,3+slope);
        }
        const surface={...renderer,drawStack(canvas,volume,angle,options) {
          return renderer.drawStack(canvas,volume,angle,{...options,surface:true});
        }};
        const baked=bakeFieldTerrain(surface,camera,grid,origin,height,top,highest,(r,c,i,h)=>{
          if(h<origin+Math.round(waterLevel/cell)&&waterMaterials.has(names[top[i]]))return palette.pondMud+1;
          return sides[i]+sideShade[i];
        });
        function materialAt(u,v) {
          const r=Math.round((u-500)/cell)+half,c=half+Math.round(-v/cell);
          return r<0||r>=width||c<0||c>=width?null:names[top[r*width+c]]??null;
        }
        return {...baked,materialAt,waterLevel,pondBed,pondDistance,waterColors,shallowWaterColors,
          isWater(u,v) {return waterMaterials.has(materialAt(u,v));}};
      },
    };
    return {terrain,assets:[],props:[]};
  }

  function denmarkChurch(terrain) {
    const assets=[],props=[];
    const colors={
      iv:["#b9b5a8","#d6d0c0","#eee8d7"], foam:["#c8c3b5","#e4dfd0","#f4efdf"],
      ash:["#8b8b83","#aaa99d","#c2beb0"], tan:["#8b7e6d","#a99b87","#c5b69e"],
      wood:["#57493e","#6f6051","#8b7964"], tea:["#6c6458","#867c6c","#a2957e"],
      deep:["#464c4c","#545a59","#666a66"], slate:["#575d5e","#6b7173","#828784"],
      steel:["#647070","#7b8784","#a0a49a"], plum:["#36403b","#46554d","#59675e"],
      ink:["#373631","#4c4941","#5e5c51"], sea:["#4b615e","#627d76","#829b8f"],
      ice:["#7b988e","#a1b5a8","#c3cbc0"], moss:["#526444","#65794e","#7b895e"],
      lime:["#667851","#77885a","#89976b"], clay:["#826e59","#9e8b73","#c0aa8d"],
      gold:["#54564f","#76796e","#9a998b"], red:["#503b31","#705542","#927557"],
      berry:["#383330","#504743","#695f56"], sky:["#526067","#6b7b83","#8d9ba0"],
    };
    const fixed=value=>+value.toFixed(3);

    function model(label,a,b,size,z,radius,height,lattice=false,surface=false) {
      const parts=[];
      const local=(u,v,h)=>[(b-v)/size,(u-a)/size,(h-z)/size];
      const token=(type,values,material)=>parts.push(`${type} ${values.map(fixed).join(" ")} ${material}`);
      function block(u0,u1,v0,v1,low,high,material,round=0) {
        if(u1<=u0||v1<=v0||high<=low)return;
        token("b",[...local((u0+u1)/2,(v0+v1)/2,(low+high)/2),(v1-v0)/(2*size),
          (u1-u0)/(2*size),(high-low)/(2*size),round/size],material);
      }
      function line(start,end,radius,material) {
        token("l",[...local(...start),...local(...end),radius/size],material);
      }
      function oval(u,v,h,ru,rv,rh,material) {
        token("e",[...local(u,v,h),rv/size,ru/size,rh/size],material);
      }
      assets.push({label,parts,colors,bounds:{radius,height},lattice,surface});
      props.push({label,at:[[a,b,size,309,null,1,z]]});
      return {block,line,oval};
    }

    function limestone({block,line},a,b,c,d,eave) {
      block(a,b,c,d,14,eave,"iv");
      block(a-.7,b+.7,c-.6,d+.62,14,17.5,"ash");
      block(a-.35,b+.38,c-.44,d+.46,17.1,18.8,"tan");
      line([a,d+.33,eave-.85],[b,d+.33,eave-.85],.85,"foam");
      for(const u of [a+.8,b-.6]) {
        for(let z=24;z<eave-2;z+=6.1) {
          const half=(Math.round(z/6)%2===0?2.1:1.4);
          block(u-half,u+half,d-.78,d+.56,z,z+2.8,"foam");
        }
      }
    }

    function gable({block,line},a,b,c,d,eave,peak,across) {
      const rise=peak-eave,steps=Math.ceil(rise/1.64),step=rise/steps;
      const center=(across?a+b:c+d)/2;
      for(let i=0;i<steps;i++) {
        const p=i/steps,z=eave+i*step;
        const low=z-.33,high=z+step+.27;
        if(across) {
          const left=a+(center-a)*p,right=b-(b-center)*p;
          block(left,center+.14,c,d,low,high,"deep");
          block(center-.14,right,c,d,low,high,i%6===3?"steel":"slate");
          block(left+.7,right-.7,d-1.4,d-.12,low,high-.21,"iv");
        } else {
          const left=c+(center-c)*p,right=d-(d-center)*p;
          block(a,b,left,center+.14,low,high,"deep");
          block(a,b,center-.14,right,low,high,i%6===3?"steel":"slate");
          block(b-1.55,b-.12,left+.58,right-.58,low,high-.2,"iv");
        }
      }
      if(across)line([center,c,peak],[center,d,peak],.92,"steel");
      else line([a,center,peak],[b,center,peak],.92,"steel");
    }

    function arch({block},side,c,a,b,width,z0,spring,top,material) {
      const add=(left,right,low,high)=>{
        if(side==="u")block(a,b,c-left,c+right,low,high,material);
        else block(c-left,c+right,a,b,low,high,material);
      };
      add(width/2,width/2,z0,spring);
      for(let z=spring;z<top;z+=1.45) {
        const end=Math.min(z+1.45,top),p=((z+end)/2-spring)/(top-spring);
        const r=width*.5*Math.sqrt(1-p*p);
        add(r,r,z-.22,end+.15);
      }
    }

    function church() {
      const building=model("dk-church-jelling",518,-334,2.2,14,57,38);
      const {block,line}=building;
      // The low medieval west tower, nave, east chancel and south porch meet on one stone base.
      limestone(building,436,588,-372,-306,52.5);
      gable(building,435.8,589.4,-373.15,-304.65,52.3,73.2,false);
      limestone(building,584,633,-366,-314,43.8);
      gable(building,583.4,634.1,-367.4,-312.95,43.6,57.8,false);
      limestone(building,405,454,-367,-313,68.15);
      gable(building,404.45,454.55,-368.25,-311.9,67.82,87.65,false);
      const mid=-340;
      for(const [rank,h] of [[0,72],[1,76],[2,80.6],[3,84.3],[4,88.9]]) {
        const far=26-rank*5.12,near=Math.max(0,far-5.2);
        for(const [v0,v1] of [[mid-far,mid-near],[mid+near,mid+far]]) {
          for(const [a,b] of [[403.65,409.25],[449.25,454.75]]) {
            block(a,b,v0,v1,65.6,h,"foam");
            block(a-.35,b+.42,v0-.22,v1+.24,h-1.35,h+.38,"ash");
          }
        }
      }
      arch(building,"v",428,-314.5,-311.15,12.2,52.6,64.4,71.45,"ash");
      arch(building,"v",428,-315.2,-310.8,8.55,53.7,63.95,68.9,"deep");
      for(let z=56.1;z<66;z+=2.6)line([424.2,-310.85,z],[431.6,-310.85,z],.64,"wood");
      arch(building,"u",-341,403.5,406.2,9.5,50.58,61.4,66,"ash");
      arch(building,"u",-341,402.5,406,6.3,51.6,61,64.85,"deep");
      for(const u of [466,492,559]) {
        arch(building,"v",u,-308,-304.5,11.9,30.7,40.3,48.1,"ash");
        arch(building,"v",u,-307.7,-303.95,8.2,31.9,40.35,46.3,"deep");
        line([u,-303.95,32.3],[u,-303.95,45.1],.68,"steel");
        line([u-5.65,-304.32,31.2],[u+5.65,-304.32,31.2],.88,"foam");
      }
      arch(building,"v",610,-315.7,-312.55,10.5,28.55,36.05,41.2,"ash");
      arch(building,"v",610,-315.2,-312.05,7.05,29.73,36.1,39.75,"deep");
      arch(building,"u",-340.3,631.6,634.45,7.1,29,35.4,40.3,"tan");
      arch(building,"u",-340.3,632.25,635.1,4.95,30.1,35.4,39.23,"deep");
      limestone(building,497.4,533.6,-317,-284.1,35.1);
      gable(building,496.1,535,-318.1,-282.7,34.85,49.25,true);
      arch(building,"v",515,-286.6,-282.7,15.1,14,27.85,34.85,"foam");
      arch(building,"v",515,-289,-282.6,10.95,14.08,27.55,32.5,"wood");
      arch(building,"v",515,-288,-282.1,8.7,14.5,26.1,30.23,"ink");
      line([515,-282.2,15],[515,-282.2,27.75],.59,"wood");
      block(507.3,522.4,-285.7,-282.35,14,15.05,"ash");
    }

    function stone(u,v,large) {
      const z=terrain.elevation(u,v);
      const label=`dk-church-${large?"harald":"gorm"}`;
      const size=1.85,a=large?8.05:6.12,b=large?6.2:5.7,h=large?19.4:16.75;
      const {block,line}=model(`${label}-stone`,u,v,size,z,7,12,true);
      const rock=(x0,x1,y0,y1,low,high,material)=>block(u+x0,u+x1,v+y0,v+y1,z+low,z+high,material,.71);
      if(large) {
        rock(-5.05,5.65,-4.45,4.96,.35,4.75,"gold");
        rock(-4.4,5.74,-4.15,5.28,4.2,8.36,"gold");
        rock(-3.85,4.81,-3.9,4.26,7.85,11.69,"gold");
        rock(-3.65,3.6,-3.4,3.64,11.15,14.56,"gold");
        rock(-3.25,1.89,-3.16,2.66,13.98,16.42,"gold");
        rock(-2.14,.48,-2.53,.8,15.9,17.31,"gold");
        line([u-3.13,v+4.89,z+5.03],[u+4.52,v+4.62,z+6.45],.37,"tea");
        line([u+.4,v+3.62,z+9.4],[u+3.68,v+3.44,z+12.1],.35,"tea");
      } else {
        rock(-3.34,3.65,-2.43,3.7,.35,4.7,"red");
        rock(-3.58,3.58,-2.65,3.73,4.15,8.63,"red");
        rock(-3.5,3.29,-2.43,3.39,8.24,11.68,"red");
        rock(-3.04,2.31,-2.07,3.28,11.24,13.18,"red");
        line([u+1.74,v+3.7,z+4.63],[u+1.45,v+3.58,z+10.8],.31,"wood");
      }
      // The bronze L and pane joints share the plinth; the stone carries the silhouette.
      const glass=model(`${label}-case`,u,v,size,z,10,15,true,true);
      const bronze=large?"plum":"berry";
      glass.block(u-a-.7,u+a+.7,v-b-.52,v+b+.52,z,z+.86,"ash");
      glass.block(u-a,u+a,v-b,v+b,z+h-1.31,z+h,bronze);
      if(large)glass.block(u-a,u-a+1.14,v-b,v+b,z+.64,z+h,bronze);
      else glass.block(u-a,u+a,v-b,v-b+.94,z+.64,z+h,bronze);
      const x=large?7.4:5.55,y=5.55;
      if(large)glass.block(u+x-.57,u+x+.57,v-y-.6,v-y+.6,z+1.76,z+h-2.26,"sky");
      else glass.block(u-x-.67,u-x+.67,v+y-.57,v+y+.57,z+1.76,z+h-2.26,"sky");
      glass.block(u+x-.62,u+x+.62,v+y-.57,v+y+.57,z+h-4.12,z+h-1.31,"sky");
    }

    const boundary=[[346,-232],[331,-294],[345,-377],[421,-420],[521,-406],[654,-401],
      [701,-370],[712,-296],[689,-263],[615,-248],[487,-235],[346,-232]];
    const openings=[[340,-254,15],[412,-233,19],[698,-275,26],[690,-379,13]];
    function hedge(a,b,index) {
      const length=Math.hypot(b[0]-a[0],b[1]-a[1]);
      const n=Math.ceil(length/6);
      const points=[];
      for(let i=0;i<=n;i++) {
        const s=i/n,u=a[0]+(b[0]-a[0])*s,v=a[1]+(b[1]-a[1])*s;
        if(openings.some(([x,y,r])=>Math.hypot(x-u,y-v)<r))continue;
        points.push([u,v,terrain.elevation(u,v),i]);
      }
      if(!points.length)return;
      const z=Math.min(...points.map(([, ,z])=>z));
      const {block,line,oval}=model(`dk-church-hedge-${index}`,(a[0]+b[0])/2,(a[1]+b[1])/2,
        1.6,z,Math.ceil(length/3.2)+4,20);
      for(const [u,v,h,i] of points) {
        block(u-2.55,u+2.55,v-2.43,v+2.43,h,h+2.38,"moss",.44);
        oval(u,v,h+2.9,3.72,3.26,2.35,i%3===1?"lime":"moss");
      }
      for(let i=1;i<points.length;i++) {
        const [u,v,h,step]=points[i-1],[a,b,z,next]=points[i];
        if(next===step+1)line([u,v,h+2.25],[a,b,z+2.25],2.03,"moss");
      }
    }

    function margins() {
      for(let i=1;i<boundary.length;i++)hedge(boundary[i-1],boundary[i],i);
      const graveGroups=[[[359,-320],[376,-313],[394,-309],[366,-342],[384,-333],[399,-329]],
        [[640,-285],[650,-284],[669,-282],[641,-310],[658,-308],[676,-303]]];
      for(const [i,row] of graveGroups.entries()) {
        const z=Math.min(...row.map(([u,v])=>terrain.elevation(u,v)));
        const {block}=model(`dk-church-graves-${i}`,i===0?381:657,i===0?-326:-298,1.25,z,24,17);
        for(const [u,v] of row) {
          const h=terrain.elevation(u,v);
          block(u-2.8,u+2.8,v-4.15,v+3.25,h,h+.89,"ash");
          block(u-2.26,u+2.26,v-4.05,v-1.85,h,h+3.75,"tan",.65);
        }
      }
    }

    church();
    stone(448.1,-271.8,false);
    stone(484.5,-265.6,true);
    margins();
    return {assets,props};
  }

  function denmarkFrames(renderer,fallback,assets) {
    const materialIndices=new Map(),palettes=new Map();
    function palette(colors) {
      if(!colors)return undefined;
      if(!palettes.has(colors)) {
        const pixels=[0];
        for(const [label,ramp] of Object.entries(colors)) {
          if(!materialIndices.has(label)) {
            const bright=Math.max(...renderer.sculpt(`b 0 0 1 1 1 1 0 ${label}`).data);
            materialIndices.set(label,bright-2);
          }
          for(const [tone,hex] of ramp.entries()) {
            const rgb=Number.parseInt(hex.slice(1),16);
            pixels[materialIndices.get(label)+tone]=(0xff000000|(rgb&255)<<16|rgb&0xff00|rgb>>>16)>>>0;
          }
        }
        palettes.set(colors,pixels);
      }
      return palettes.get(colors);
    }
    const models=new Map(assets.map(asset=>[asset.label,{
      ...asset,recipe:asset.parts.join(";"),palette:palette(asset.colors),frames:new Map(),
    }]));
    function frame(label,angle,size,stretch=1) {
      const item=models.get(label);
      if(!item)return fallback(label,angle,size,stretch);
      const pixel=item.lattice?1.23:1.7;
      const resolution=Math.max(.125,Math.min(1.7,Math.round(size/pixel*8)/8));
      const key=`${angle}/${resolution}/${stretch}`;
      if(!item.frames.has(key)) {
        const bounds={
          radius:Math.ceil((item.bounds?.radius??36)*resolution*Math.max(1,stretch))+2,
          height:Math.ceil((item.bounds?.height??64)*resolution)+2,
        };
        const volume=renderer.sculpt(item.recipe,resolution,stretch,bounds);
        const canvas=document.createElement("canvas");
        const depth=renderer.drawStack(canvas,{...volume,pixelColors:item.palette},angle,
          {depth:true,surface:item.surface});
        const pixels=canvas.getContext("2d").getImageData(0,0,canvas.width,canvas.height).data;
        item.frames.set(key,{canvas,depth,pixels,resolution,angle,x:volume.frameHalf,y:volume.floor});
      }
      return item.frames.get(key);
    }
    return {frame,palette};
  }

  function denmarkFortStamp(renderer,camera,fort,colors) {
    const yaw=camera.heading*Math.PI/180,du=fort.u-76,dv=fort.v;
    const side=-du*Math.sin(yaw)-dv*Math.cos(yaw);
    const depth=(du*Math.cos(yaw)-dv*Math.sin(yaw))*camera.pitch;
    const volume=renderer.sculpt(fort.parts.join(";"),1,1,fort.bounds);
    const canvas=document.createElement("canvas");
    renderer.drawStack(canvas,{...volume,pixelColors:colors},camera.heading);
    return (ctx,x,y,scale)=>{
      const pixel=fort.unit*scale;
      ctx.drawImage(canvas,Math.round(x+side*scale-volume.frameHalf*pixel),
        Math.round(y+depth*scale-volume.floor*pixel),
        Math.round(canvas.width*pixel),Math.round(canvas.height*pixel));
    };
  }

  const fort=denmarkSognehus();
  const land=denmarkTerrain();
  const {terrain}=land;

  registerRegionalField({
    country:"eu",id:10,key:"denmark",place:"デンマーク",name:"イェリングの二つの墳丘",
    site:"ヴァイレ市イェリング、Gormsgadeから記念公園へ",
    landmark:"イェリング集会所の東を向くガラス戸",
    description:"赤茶色の瓦が屋根と壁を包む集会所から、Gormsgadeの石畳を渡って園路へ出る。南北の墳丘の間には白い教会と、青銅の枠に守られた大小二つのルーン石碑がある。草地の白板が石の船形を、立柱が柵跡を示す。進軍面の短草地を広げて平らにし、街路と池までの距離を縮めた。南丘の階段は北斜面の東寄りに置いた。",
    sources:[
      ["設計者Cubo・集会所の東妻と瓦の外装","https://cubo.dk/projekt/jelling-sognehus/"],
      ["A.P.モラー財団・集会所の戸と街路側の竣工写真","https://www.apmollerfonde.dk/projekter/jelling-sognehus/"],
      ["国立博物館・記念公園と白い遺構標示","https://kongernesjelling.dk/oplevelser/monumentomraadet"],
      ["イェリング記念公園・2025–28年管理計画","https://www.jellingkirke.dk/fileadmin/group/1011/Dokumenter/Jelling_Monumentomr%C3%A5de_Forvaltningsplan_2025-28_Godkendt.pdf"],
      ["ヴァイレ市・Gormsgadeの石舗装と園路","https://www.vejle.dk/da/demokrati-og-udvikling/udvikling-af-vores-kommune/monumentomraadet-i-jelling-faerdiggoerelse/"],
      ["国立博物館・イェリング教会の建築調査","https://danmarkskirker.natmus.dk/Home/GetChurch/16720"],
      ["文化庁・二つのルーン石碑と保護ケース","https://slks.dk/fileadmin/user_upload/kulturarv/publikationer/emneopdelt/verdensarv/Jelling-monumenterne_96s.pdf#page=36"],
      ["ヴァイレ市・地形モデルの測点","https://kortservice2.vejle.dk/arcgis/rest/services/GISWEB2/Hoejdedata/MapServer/3"],
    ],
    terrain,fort:fort.parts,fortScale:fort.unit,
    build(art,{renderer,model,sceneryFrame,heading=denmarkHeading}) {
      const ground=terrain.build(renderer,art.camera);
      const layers=[land,denmarkGrounds(ground),denmarkChurch(terrain)];
      const assets=layers.flatMap(layer=>layer.assets),props=layers.flatMap(layer=>layer.props);
      const {frame,palette}=denmarkFrames(renderer,sceneryFrame,assets);
      let baseZ;
      const support={...ground,elevation(u,v) {return baseZ??ground.elevation(u,v);}};
      const scene=createFieldScenery(support,frame,terrain.color,art.camera.pitch);
      for(const {label,parts,surface,angle=heading} of assets)model(label,parts,angle,surface);
      for(const prop of props)for(const [u,v,size,angle=prop.angle??heading,motion=prop.motion,stretch,z] of prop.at) {
        baseZ=z;
        scene.place(prop.label,u,v,size,angle,motion,stretch);
      }
      baseZ=undefined;
      return {...scene,terrain:ground,name:this.name,description:this.description,
        drawEnemyFort:denmarkFortStamp(renderer,art.camera,fort,palette(fort.colors)),
      };
    },
  });

})();
