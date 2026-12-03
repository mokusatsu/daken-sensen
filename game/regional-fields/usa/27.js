"use strict";

(() => {
  const heading = battleArt.camera.heading;
  const yaw = heading*Math.PI/180, sin = Math.sin(yaw), cos = Math.cos(yaw);
  const gate = battleArt.fieldLayout?.forts[0] ?? 76;
  const fortScale = 2.46;
  const level = 35;
  // u は司令官邸から広場へ、v は北側の兵舎列から南側の工房列へ進む向き。
  const field = ([u,v,...rest]) => [-(u-500)*sin-v*cos,(u-500)*cos-v*sin,...rest];
  const area = (material,points,height=level,edge=5) => ({shape:"area",material,level:height,edge,points:points.map(field)});
  const land = (material,points,height,edge) => ({shape:"area",material,level:height,edge,points});
  const line = (material,points,width,height=level,edge=3) => ({shape:"line",material,width,level:height,edge,points:points.map(field)});
  const place = (label,parts,points) => ({label,parts,at:points.map(field)});
  const box = (x,y,z,w,d,h,mat,r=.15) => `b ${x} ${y} ${z} ${w} ${d} ${h} ${r} ${mat}`;
  const oval = (x,y,z,w,d,h,mat) => `e ${x} ${y} ${z} ${w} ${d} ${h} ${mat}`;
  const rod = (x,y,z,a,b,c,r,mat) => `l ${x} ${y} ${z} ${a} ${b} ${c} ${r} ${mat}`;
  const disk = (r,z,h,mat) => `t 0 0 ${z} ${h} ${r} ${r} 1 ${mat}`;
  const run = (label,parts,span,paths) => ({label,parts,span,runs:paths.map(path=>path.map(field))});
  const range = (n,start,spacing) => Array.from({length:n},(_,i)=>start+i*spacing);

  function stone(y,w,d,h) {
    const parts = [box(0,y,h/2,w,d,h/2,"tan"),box(0,y,.65,w+.35,d+.32,.68,"ash")];
    const palette = ["tan","tan","iv","wood","tan","ash"];
    for (let z=2;z<h-1;z+=2) {
      for (let x=-w+1.5+z%4*.52;x<w-1.5;x+=3.8) {
        const tint=palette[Math.abs(Math.floor(x*.81+z*1.5))%palette.length];
        parts.push(box(x,y+d+.26,z,1.49,.6,.53,tint,0),box(-x,y-d-.26,z,1.49,.6,.53,tint,0));
      }
      for (let a=-d+1.5+z%4*.52;a<d-1.5;a+=3.8) {
        const tint=palette[Math.abs(Math.floor(a*.86+z*1.25))%palette.length];
        parts.push(box(-w-.26,y+a,z,.6,1.49,.53,tint,0),box(w+.26,y-a,z,.6,1.49,.53,tint,0));
      }
    }
    return parts;
  }

  function roof(y,z,w,d,rise,hips=[true,true],material="slate") {
    const parts=[box(0,y,z-.34,w,d,.64,"deep")];
    for(let k=1;k<=rise;k++) {
      const inset=(k-1)*(d-.75)/rise;
      const left=hips[0]?inset:0, right=hips[1]?inset:0;
      parts.push(box((left-right)/2,y,z+k,w-(left+right)/2,d-inset,.61,k%4===0?"deep":material,0));
    }
    const left=hips[0]?d-1.75:0, right=hips[1]?d-1.75:0;
    parts.push(box((left-right)/2,y,z+rise+.55,w-(left+right)/2,1,.63,"ash",0));
    return parts;
  }

  const fort = [
    ...stone(-14,23,12,11), ...roof(-14,11,23.9,12.85,8),
    ...[-1,1].flatMap(s=>[-21,-7].flatMap(y=>[
      box(s*14.7,y,17.4,2.1,1.56,5.44,"clay"),
      box(s*14.7,y,22.55,2.23,1.68,.68,"red"),
      box(s*14.7,y,23.06,2.36,1.78,.54,"clay"),
      box(s*14.7,y,23.61,1.48,1,.51,"ink"),
    ])),
    ...[-1,1].flatMap(s=>[-25.7,-2.35].flatMap(y=>range(5,1.1,2).map((z,i)=>
      box(s*(i%2?22.09:22.32),y,z,i%2?1.16:1.36,i%2?1.36:1.14,.57,"iv",0)))),
    ...[-16,-8,8,16].flatMap(x=>[
      box(x,-1.62,5.78,2.04,.54,3.03,"iv"),
      box(x,-1.12,5.78,1.62,.52,2.37,"wood"),
      box(x,-.65,5.87,1.17,.52,2.1,"deep"),
      box(x,-.42,5.96,1.22,.43,.39,"ash"),
      box(x,-.42,5.87,.42,.43,2.1,"ash"),
      box(x,-1.05,3.01,2.14,.83,.56,"iv"),
    ]),
    box(0,-1.77,.35,4.2,1.78,.57,"iv"),
    box(0,-1.5,3.25,2.72,.51,2.94,"iv"),
    box(0,-.96,3.21,2.12,.54,2.88,"deep"),
    ...[-1,1].map(s=>box(s*1.12,-.57,3.13,.8,.52,2.55,"wood")),
    oval(0,-1.53,6.3,2.93,.65,1.88,"iv"),
    oval(0,-.95,6.31,2.16,.65,1.12,"deep"),
    box(0,-.47,6.73,.42,.53,.78,"ash"),
    box(0,-.49,6.23,2.38,.45,.4,"ash"),
    box(0,-2.4,10.62,4.8,1.06,2.1,"iv"),
    box(0,-2.4,13.15,3.62,1.06,1.51,"tan"),
    box(0,-2.4,15.14,2.51,1.06,1.25,"iv"),
    box(0,-2.4,16.21,1.31,1.06,.78,"iv"),
  ];

  const round = [1034,-198], northTower = [535,-379], southTower = [565,397], halfMoon = [-29,-54];
  const northWall = [halfMoon,[-23,-146],[47,-264],northTower,[766,-395],round];
  const westWall = [round,[1038,130],[1019,220],[957,310],[898,351]];
  const southWall = [[864,360],[724,384],southTower,[430,374],[277,333],[115,265],[7,154],halfMoon];
  const entrance = [[756,266],[806,304],[879,355],[904,400],[908,453],[872,511],[830,578]];
  const parade = [[gate,0],[119,-81],[177,-147],[244,-203],[326,-224],[444,-232],[566,-236],
    [704,-256],[825,-249],[904,-218],[931,-150],[941,-69],[932,18],[907,93],[859,167],
    [778,207],[693,221],[564,213],[452,202],[337,195],[253,180],[186,137],[131,69],[gate,0]];
  const museumLane = [[133,112],[184,174],[274,223],[397,246],[536,249],[641,253],[756,266],
    [858,264],[946,234],[1001,188],[1005,84],[1004,-45],[995,-151],[967,-211],[887,-255],
    [815,-280],[699,-287],[559,-280],[427,-264],[316,-257],[197,-216],[119,-154],[86,-85]];

  const outerShore = [[-875,925],[-721,674],[-662,549],[-626,447],[-633,358],[-607,259],[-580,170],
    [-551,114],[-505,32],[-520,-66],[-544,-163],[-544,-270],[-526,-361],[-466,-444],[-360,-524],[-219,-592],[-130,-612],[-32,-602],
    [142,-547],[298,-479],[433,-408],[554,-311],[666,-238],[753,-142],[928,-83],[1150,-63],[1270,1040]];
  const rockToe = [[-852,930],[-692,678],[-622,538],[-591,449],[-596,362],[-581,271],[-547,166],
    [-525,105],[-477,35],[-493,-70],[-522,-172],[-523,-274],[-499,-357],[-442,-429],[-338,-509],[-206,-575],[-124,-590],[-24,-580],
    [146,-527],[303,-455],[437,-386],[551,-292],[648,-218],[740,-129],[908,-60],[1150,-37],[1270,1040]];
  const rockLedge = [[-836,956],[-666,681],[-601,554],[-567,458],[-572,357],[-556,268],[-523,177],
    [-499,108],[-459,36],[-475,-73],[-504,-170],[-509,-273],[-486,-358],[-423,-422],[-318,-497],[-187,-561],[-131,-572],[-26,-553],
    [141,-504],[291,-437],[424,-364],[546,-275],[638,-195],[732,-107],[901,-30],[1142,-10],[1250,1040]];
  const hilltop = [[-799,947],[-615,670],[-558,537],[-512,428],[-475,346],[-455,273],[-459,214],[-485,160],
    [-495,116],[-478,76],[-450,35],[-452,-57],[-480,-170],[-482,-261],[-462,-342],[-426,-405],[-362,-463],
    [-274,-520],[-171,-550],[-39,-542],
    [141,-485],[284,-419],[411,-349],[531,-262],[625,-177],[731,-84],[892,-10],[1128,11],[1230,1035]];
  const exposedShelf = hilltop.map(([x,y],i)=>[x-([7,16,28,45,55,44,32,20,11][i]??7),y-9]);
  const brokenShelf = [[-574,529],[-544,462],[-506,384],[-487,326],[-477,275],[-478,244],[-486,224],
    [-500,237],[-512,275],[-531,336],[-546,385],[-566,434],[-593,491]];
  const island = [[-1125,-529],[-953,-476],[-843,-455],[-748,-437],[-660,-446],[-598,-468],[-542,-489],[-490,-509],
    [-468,-541],[-488,-558],[-552,-564],[-645,-549],[-759,-556],[-873,-578],[-1113,-644]];
  const islandWoods = [[-1125,-553],[-953,-500],[-847,-481],[-748,-462],[-665,-469],[-601,-491],[-547,-510],
    [-502,-531],[-515,-542],[-561,-543],[-641,-528],[-763,-532],[-884,-557],[-1115,-620]];
  const farBank = [[-1250,-740],[-1045,-681],[-870,-660],[-684,-654],[-515,-677],[-329,-697],[-177,-678],
    [-13,-636],[164,-605],[282,-557],[405,-513],[545,-437],[697,-367],[871,-307],[1051,-306],[1380,-336],
    [1350,-1200],[-1280,-1200]];
  // パイク島の先端を合流点ごと画角に寄せる。対岸・川面・崖上の標高は分けて積む。
  const islandView = ([x,y,...rest]) => [x-11,y+60,...rest];

  const wallSpan=57;
  const perimeter = [...stone(0,wallSpan/2,2.6,10),box(0,0,10.1,wallSpan/2,2.94,.68,"tan",0)];

  function roundTower() {
    const parts=[disk(18.75,0,24.4,"tan"),disk(19.2,0,1.3,"ash"),disk(19.12,23,1.2,"iv"),
      disk(18.55,24.1,1.25,"wood")];
    for(const z of range(10,2.5,2)) {
      for(const theta of range(22,z*.088,Math.PI/11)) {
        const tint=["tan","iv","wood","tan","ash"][Math.floor(theta*14+z)%5];
        parts.push(box(18.35*Math.cos(theta),18.35*Math.sin(theta),z,1.29,1.29,.57,tint,0));
      }
    }
    for(const theta of range(11,.22,Math.PI*2/11)) {
      const x=18.78*Math.cos(theta), y=18.78*Math.sin(theta),
        nx=18.78*Math.cos(theta+Math.PI*2/11), ny=18.78*Math.sin(theta+Math.PI*2/11);
      parts.push(rod(x,y,25,x,y,28.5,.62,"wood"),rod(x,y,28.5,nx,ny,28.5,.62,"wood"));
      for(const z of [5.3,16.2]) parts.push(rod(x,y,z-1.05,x,y,z+1.05,.77,"ink"));
    }
    return parts;
  }

  function polygon(sides,radius,z,h,material) {
    const vertices=range(sides,Math.PI/2,2*Math.PI/sides).map(a=>[radius*Math.cos(a),radius*Math.sin(a)]);
    const rows=[];
    for(let y=-Math.floor(radius);y<=radius;y++) {
      const intersections=vertices.flatMap(([x,a],i)=>{
        const [nx,b]=vertices[(i+1)%sides];
        return (a>y)===(b>y)?[]:[x+(nx-x)*(y-a)/(b-a)];
      });
      if(intersections.length<2) continue;
      const [x,nx]=intersections.sort((a,b)=>a-b);
      rows.push(box((x+nx)/2,y,z,(nx-x)/2,.52,h,material,0));
    }
    return rows;
  }

  function cornerTower(sides,radius,h) {
    return [...polygon(sides,radius,1,1.08,"ash"),
      ...polygon(sides,radius-.45,h/2,h/2,"tan"),...polygon(sides,radius+.45,h,.68,"iv"),
      ...range(5,0,1).flatMap(k=>polygon(sides,radius+1-k*(radius-1)/5,h+.7+k,.64,"slate")),
      ...[-1,1].flatMap(s=>[box(s*3,radius-2.45,h*.57,.62,1.12,1.64,"ink"),
        box(s*(radius-2.55),.1,h*.54,.82,.6,1.66,"deep")])];
  }

  const halfBattery = [
    disk(17.5,0,15,"tan"),disk(17.9,13,1.35,"iv"),disk(17.2,15,1,"wood"),
    box(0,9,6.8,16.8,7.5,6.85,"tan"), box(0,9,14.1,17,7.6,.68,"iv"),
    ...range(12,0,Math.PI/6).map(a=>box(17.15*Math.cos(a),17.15*Math.sin(a),8,.78,1,1.26,"deep",0)),
    ...range(6,Math.PI,Math.PI/6).map(a=>rod(16*Math.cos(a),16*Math.sin(a),15+1.6,
      16*Math.cos(a+Math.PI/6),16*Math.sin(a+Math.PI/6),15+1.6,.63,"wood")),
  ];

  function hall(w,d,h,bays,cladding,door,hip=true,{porch=0,hips=[hip,hip],rise=Math.ceil(d*.66),shingles="slate",centerDoor=false}={}) {
    const parts=cladding==="stone"?stone(0,w,d,h):[
      box(0,0,.8,w+.27,d+.27,.85,"ash"),box(0,0,h/2,w,d,h/2,"wood"),
      ...range(Math.floor(h/2),1.8,2).flatMap((z,i)=>[-1,1].map(s=>box(0,s*(d+.24),z,w,.56,.54,i%3===0?"tan":"wood",0))),
    ];
    const gap=(w*2-6)/(bays-1);
    const columns=range(bays,3-w,gap);
    return [...parts,...roof(0,h,w+1.03,d+1.1,rise,hips,shingles),
      ...columns.flatMap((x,i)=>{
        if(centerDoor ? i===Math.floor(bays/2) : i%3===1 || bays===2 && i===0) return [
          box(x,d+.39,2.57,1.77,.58,2.54,"deep"),box(x,d+.72,2.45,1.25,.56,2.12,door),
          box(x,d+.43,5.04,1.89,.71,.5,"tan"),box(x,d+1.04,.4,1.98,1.12,.56,"ash"),
        ];
        return [box(x,d+.39,4.55,1.78,.62,2.03,"iv"),box(x,d+.70,4.58,1.27,.54,1.56,"deep"),
          box(x,d+.96,4.43,1.27,.52,.29,"steel")];
      }),
      box(w*.38,-1,h+3.6,1.67,1.43,3.09,cladding==="stone"?"tan":"clay"),
      box(w*.38,-1,h+6.72,1.92,1.64,.59,"ash"),
      ...columns.map(x=>box(x,-d-.34,h*.51,1.27,.61,1.47,"deep")),
      ...[-1,1].flatMap(s=>[box(s*(w+.21),.1,h*.52,.56,1.26,1.45,"deep")]),
      ...(porch===0?[]:[
        box(0,porch*(d+2.3),.69,w,2.51,.71,"tan"),box(0,porch*(d+2.3),6.78,w+.22,2.74,.62,"ash"),
        box(0,porch*(d+1.22),7.39,w+.22,1.57,.51,"slate"),
        ...columns.slice(0,-1).map(x=>box(x+gap/2,porch*(d+4.13),3.45,.59,.72,2.95,"wood")),
      ]),
    ];
  }

  function frontage(label,parts,at,entry,scale) {
    const [x,y]=field(at), [a,b]=field(entry);
    const angle=Math.atan2(b-y,a-x)*180/Math.PI-90;
    return {label,parts,at:[[x,y,scale,angle]]};
  }

  function wing(label,start,end,size,shape,style={}) {
    const dx=end[0]-start[0], dy=end[1]-start[1], length=Math.hypot(dx,dy);
    const count=Math.ceil(length/(65*size)), span=length/count;
    return range(count,0,1).map(i=>{
      const t=(i+.5)/count, u=start[0]+dx*t, v=start[1]+dy*t;
      return {label:`${label} ${i+1}`,at:[u,v],entry:[u-dy/length*48,v+dx/length*48],size,
        shape:[span/2/size+.18,...shape,true,{...style,hips:[i===0,i===count-1]}]};
    });
  }

  const buildings = [
    ...wing("資料展示室を備える石造の長兵舎",[137,-270],[499,-323],1.64,[8,8.5,7,"stone","wood"]),
    ...wing("木の柱廊を備える板張りの長兵舎",[594,-330],[824,-347],1.68,[8.2,8.3,7,"timber","wood"],{porch:1,shingles:"deep"}),
    {label:"酒保の小屋",at:[890,-263],entry:[887,-243],size:1.63,shape:[10.5,7,8.1,3,"stone","tea",false]},
    {label:"丸塔寄りの火薬庫",at:[973,-209],entry:[946,-186],size:1.62,shape:[17,7,8.3,3,"stone","wood",false]},
    ...wing("谷側に回廊を持つ士官宿舎",[430,329],[192,270],1.66,[9,9.4,7,"stone","tea"],{porch:-1}),
    {label:"南砲台脇の補給倉庫",at:[499,359],entry:[501,326],size:1.52,shape:[24,9.4,8.4,5,"stone","wood",false]},
    ...wing("病院棟と石造の住居展示室",[753,290],[595,318],1.63,[8.7,9,6,"stone","wood"],{rise:5}),
    {label:"一教室の学校",at:[853,284],entry:[847,263],size:1.68,shape:[12.8,7.2,8.5,3,"stone","wood",false,{rise:8,centerDoor:true}]},
    {label:"見張所と旧門衛所",at:[933,304],entry:[904,268],size:1.57,shape:[18,7.6,8.8,5,"stone","wood",false]},
  ];

  const workYard = [[684,350],[809,325],[847,333],[865,354],[821,374],[692,396],[674,372]];
  const gardenBeds = [[[928,414],[1002,397]],[[931,431],[1006,414]],[[934,448],[1010,431]],
    [[937,465],[1013,448]]];
  const gardenPath = [[906,430],[916,442],[925,469],[940,481],[1027,460],[1018,393],[996,385],[922,401],[916,442]];
  const gardenBorder = [[[920,421],[922,401],[994,384],[1018,391]],[[1018,391],[1027,459],[941,480],[928,468],[925,453]]];
  const cedar = [box(0,0,1.62,9,.7,.77,"wood"),box(0,0,3.9,9,.56,.58,"tan"),
    box(0,0,2.31,.86,.91,2.38,"tea")];
  const opening = Math.atan2(field([898,351])[1]-field([864,360])[1],
    field([898,351])[0]-field([864,360])[0])*180/Math.PI;
  const visitorGate = [
    ...[-1,1].flatMap(s=>[
      box(s*14,0,5.6,3.45,3.2,5.7,"tan"),box(s*14,0,11.4,3.65,3.41,.66,"iv"),
      box(s*11.05,4.6,4.7,.87,4.45,4.68,"wood"),box(s*10.82,4.8,7.73,.75,3.83,.71,"clay"),
      box(s*10.82,4.8,2.87,.75,3.83,.68,"clay"),
    ]),
    box(0,0,12.14,17.46,3.4,1.43,"tan"),box(0,0,13.63,17.65,3.72,.7,"iv"),
  ];

  const smith = [
    ...hall(30.2,8.7,10.4,5,"stone","wood",false),box(21,2,15.2,2.53,2.75,5.26,"tan"),
    box(21,2,20.7,2.88,3.05,.76,"iv"),box(0,9.25,4.21,4.35,.59,4.17,"deep"),
    ...[-1,1].map(s=>box(s*4.6,10,3.7,.84,1.88,3.76,"wood")),
    box(0,10.59,8.49,4.78,1.73,.58,"wood"),
  ];
  const cart = [
    box(0,-.8,4.92,4.5,6.2,.66,"wood"),box(0,-6.4,6.15,4.4,.56,1.53,"tan"),
    rod(-6.3,0,3.1,6.3,0,3.1,.71,"ink"),
    ...[-1,1].flatMap(s=>[
      `r ${s*5.5} 0 3 2.52 .58 x deep`,rod(s*5.5,0,.37,s*5.5,0,5.38,.65,"tan"),
      rod(s*5.5,-2.69,3,s*5.5,2.67,3,.53,"wood"),box(s*4.15,0,6.1,.6,6,1.72,"wood"),
      rod(s*3.69,2.9,4.38,s*3.78,11,1,.61,"tan"),
    ]),
  ];

  function plants(path,spacing,offset=0) {
    const [[u,v],[a,b]]=path, count=Math.floor(Math.hypot(a-u,b-v)/spacing);
    return range(count,.5/count,1/count).map((t,i)=>[u+(a-u)*t,v+(b-v)*t+offset,.84+(i%4)*.093,i*47]);
  }

  const corn = range(3,-2.7,2.7).flatMap((x,i)=>[
    rod(x,i%2,0,x+.53,i%2,7.4+i%3, .62,"moss"),
    rod(x,i%2,3.3,x-2.8,i%2+1.25,5.49,.75,"lime"),
    rod(x,i%2,4.7,x+2.67,i%2-1.25,6.91,.68,"moss"),
    rod(x+.49,i%2,6.9,x+.55,i%2,8.5+i%3,.55,"gold"),
  ]);
  const squash = [oval(0,0,.91,2.8,2,1.07,"moss"),oval(1.5,-.35,1.23,1.39,1.47,1.16,"sun"),
    oval(-1.4,1,1.2,1.77,1.52,.95,"lime")];
  const sign = [box(0,0,2.4,.65,.65,2.47,"wood"),box(0,0,5.2,2.65,.72,1.45,"deep"),
    box(0,.67,5.36,1.92,.43,.46,"iv")];
  const well = [disk(5.8,0,3.4,"tan"),disk(5.61,3.3,1.12,"ash"),disk(3.95,4.11,.64,"deep"),
    ...[-1,1].flatMap(x=>[-1,1].map(y=>box(x*4.3,y*3.8,5.9,.65,.72,5.85,"wood"))),
    ...roof(0,10.1,6.05,5.8,3,[false,false])];

  function grove(points,spacing,phase=0) {
    return points.slice(1).flatMap(([x,y],i)=>{
      const [a,b]=points[i], count=Math.max(1,Math.round(Math.hypot(x-a,y-b)/spacing));
      return range(count,.5/count,1/count).map((t,j)=>{
        const n=(i*19+j*53+phase)%113;
        return [a+(x-a)*t+(n%11-5)*1.5,b+(y-b)*t+(n%7-3)*1.6,.84+(n%10)*.063,n*7];
      });
    });
  }

  function canopy(tint,accent,wide) {
    return [rod(0,0,0,-1,0,21,1.6,"wood"),rod(0,0,7,-6,-1,19,1.21,"wood"),
      rod(0,0,9,6,1,20,1.16,"wood"),oval(-5,-2,20,6.6*wide,6.2,6.8,tint),
      oval(5,1.4,19.2,6.2*wide,6.1,5.88,tint),oval(-1,-2.55,24.3,7.5*wide,6.5,6.4,accent),
      oval(1,3,18.2,7.2*wide,5.54,5.95,tint),oval(3,-.29,24.8,5.1,5.5,5.58,tint)];
  }

  const farGrove = [[-1130,-729],[-955,-710],[-777,-689],[-634,-689],[-449,-728],[-296,-730],[-166,-713],
    [19,-663],[180,-627],[293,-598],[428,-550],[558,-476],[694,-405],[844,-354],[1012,-353]];
  const islandGrove = [[-1035,-575],[-924,-537],[-837,-515],[-744,-488],[-672,-490],[-603,-509],[-531,-529]];
  const shoreGrove = [[-578,656],[-536,546],[-484,459],[-461,395],[-435,307],[-430,257],[-424,224]];
  const slopeGrove = [[-533,654],[-489,533],[-450,450],[-419,419],[-385,367],[-388,302],[-409,262],[-381,213],[-365,183]];
  const hillGrove = [[-490,674],[-437,646],[-369,653],[-293,672],[-228,686],[-180,726],[-111,746]];
  const visitorGrove = [[166,760],[257,695],[335,674],[377,697],[448,653],[492,601],[476,558],[526,545],[564,547]];
  const visitorThicket = [[304,737],[357,734],[429,713],[453,673],[515,644],[545,588],[594,577]];
  const prairie = [oval(-3,0,1.53,3.9,3.1,1.88,"moss"),oval(2,1,1.31,3.51,2.67,1.47,"lime"),
    ...range(5,-4,2).map((x,i)=>rod(x,0,.16,x+.7,i%2===0?.8:-1.5,3.5+i%3,.65,i%2?"gold":"sun"))];

  registerRegionalField({
    country:"usa",id:27,key:"minnesota",place:"ミネソタ州",name:"フォート・スネリングの演習広場",
    site:"セントポール近郊、ミネソタ川とミシシッピ川の合流地ブドーテに立つフォート・スネリング史跡",
    landmark:"フォート・スネリング司令官邸",
    description:"石灰岩の丸塔と外壁が演習広場を囲み、寄棟屋根の司令官邸が広場に面する。門外のスリー・シスターズの菜園では、トウモロコシ、豆、カボチャを一緒に育てる。崖下ではパイク島を回る二つの流れが、ダコタの人々にとって大切な地ブドーテで出会う。広場を広めに取り、川筋と崖の段を簡略化して、パイク島を史跡に近づけた構図。",
    sources:[
      ["ミネソタ歴史協会・史跡案内図とスリー・シスターズの菜園","https://www.mnhs.org/hubfs/sites/default/files/fieldtrips/fort-snelling/learn/story_adventure_double_sided_2022.pdf#page=1"],
      ["ミネソタ歴史協会・旧砦の発掘平面図","https://storage.googleapis.com/mnhs-org-support/mn_history_articles/35/v35i08p365-367.pdf#page=2"],
      ["ミネソタ歴史協会・丸塔、広場、合流部の現地写真","https://www.mnhs.org/media/kits/fortsnelling#images"],
      ["ミネソタ歴史協会・国立公園局の保存調査（司令官邸）","https://parkplanning.nps.gov/showFile.cfm?projectID=81360&sfid=329905#page=31"],
      ["国立公園局・登録時の建築調査","https://npgallery.nps.gov/GetAsset/c2bd74fe-ea50-413b-9ce1-fd2de0ff5e6a#page=2"],
      ["ミネソタ歴史協会・ダコタの地ブドーテ","https://www.mnhs.org/fortsnelling/learn/bdote"],
      ["ミネソタ州自然資源局・パイク島と二河川の水色","https://www.dnr.state.mn.us/state-parks/virtual-tours/fort-snelling/dialup.html"],
    ],
    fortScale,fort,
    terrain:{
      type:"valley",base:"water",path:"gravel",horizon:-813,
      walkableMaterials:["ground","paradeGrass","grassEdge","gravel","path","shoulderGrass"],
      colors:{ground:"#8f9b66",water:"#687e72",mississippiWater:"#4d8797",shallowWater:"#80a9a0",rock:"#88705a",
        sky:"#91b8bb",haze:"#91a89f",sandbar:"#c2ad80",willowGrass:"#718451",floodplainWoodland:"#607d50",
        distantForest:"#688067",shoreGrass:"#687953",talusRock:"#84745f",limestoneStrata:"#99907c",
        exposedStrata:"#c3b59c",cliffRock:"#796f61",
        bluffGrass:"#829456",bluffWoodland:"#748450",paradeGrass:"#a3ae74",grassEdge:"#919e65",shoulderGrass:"#88945f",gravel:"#b6a888",
        path:"#c7b896",workGravel:"#aa9477",gardenSoil:"#776344",prairieGrass:"#9b9b58"},
      features:[
        land("mississippiWater",[[-1230,-1000],[1260,-1000],[1198,76],[861,-41],[619,-142],[295,-258],
          [-12,-330],[-281,-418],[-451,-452],[-538,-499],[-880,-515],[-1230,-497]],0,45),
        land("shallowWater",farBank.map(([x,y])=>[x,y<-900?y:y+16]),1,13),
        land("sandbar",farBank,3,11),
        land("distantForest",farBank.map(([x,y])=>[x,y<-900?y:y-13]),17,19),
        land("sandbar",island.map(islandView),4,6),
        land("willowGrass",islandWoods.map(([x,y])=>islandView([x+8,y+3])),8,9),
        land("floodplainWoodland",islandWoods.map(islandView),11,11),
        land("shallowWater",outerShore.map(([x,y])=>[x-11,y-9]),1,9),
        land("sandbar",outerShore,4,10),
        land("shoreGrass",rockToe,9,10),
        land("talusRock",rockLedge.map(([x,y])=>[x-9,y-9]),16,8),
        land("limestoneStrata",rockLedge,24.5,5),
        land("exposedStrata",brokenShelf,24.5,3),
        land("exposedStrata",exposedShelf,28,5),
        land("cliffRock",hilltop.map(([x,y],i)=>[x-(i<12?15:6),y-5]),30.5,4),
        land("bluffGrass",hilltop,level,5),
        land("prairieGrass",[[-430,169],[-414,142],[-369,141],[-338,212],[-266,263],[-180,366],[-107,533],
          [-120,647],[-273,715],[-434,684],[-503,598],[-496,487],[-446,369],[-435,267]],level,26),
        land("bluffWoodland",[[-425,224],[-369,221],[-335,273],[-359,346],[-380,402],[-438,466],[-497,500],
          [-457,409],[-431,352],[-419,298]],level,17),
        land("bluffWoodland",[[295,736],[320,691],[388,641],[453,609],[477,553],[526,519],[578,527],[603,556],
          [575,614],[495,682],[427,715],[365,750]],level,26),
        area("shoulderGrass",[[-87,-157],[3,-291],[146,-365],[315,-388],[470,-430],[730,-439],[932,-354],
          [1043,-224],[1120,-31],[1123,212],[1053,332],[876,415],[646,440],[427,399],[222,348],[83,277],[-47,120]],level,21),
        area("grassEdge",parade.slice(0,-1),level,13),
        area("paradeGrass",[[106,-2],[155,-80],[234,-145],[339,-171],[480,-184],[606,-197],[734,-210],
          [827,-199],[880,-157],[899,-86],[894,-19],[850,89],[776,156],[686,179],[553,169],[436,155],
          [316,150],[240,139],[173,92]],level,23),
        line("gravel",parade,10.4,level,4.4),line("path",parade,6.5,level,2.9),
        line("gravel",museumLane,8.5,level,3.5),line("path",museumLane,5.5,level,2.5),
        line("gravel",[[gate-7,0],[gate+16,0],[gate+48,0],[gate+85,9]],13,level,4),
        line("path",[[gate-7,0],[gate+16,0],[gate+48,0],[gate+85,9]],8.5,level,3),
        line("gravel",entrance,17,level,5),line("path",entrance,10,level,3.8),
        ...buildings.map(({at,entry})=>line("gravel",[at,entry],5.4,level,2.2)),
        area("workGravel",workYard,level,5),
        line("gravel",[[759,252],[769,305],[771,347]],7.6,level,3),
        area("grassEdge",[[918,404],[997,385],[1019,396],[1029,456],[941,479],[925,467]],level,5),
        line("path",gardenPath,5,level,2.3),
        ...gardenBeds.map(row=>line("gardenSoil",row,5.7,level,2.6)),
      ],
    },
    props:[
      {label:"対岸の広葉樹林",parts:canopy("moss","moss",1.22),at:[...grove(farGrove,26,46),
        ...grove(farGrove.map(([x,y])=>[x+12,y-34]),36,81)]},
      {label:"パイク島の河畔林",parts:canopy("moss","lime",.98),at:[...grove(islandGrove,24,21),
        ...grove(islandGrove.slice(0,-1).map(([x,y])=>[x-8,y-20]),35,13)].map(islandView)},
      {label:"崖上に残る斜面林",parts:canopy("moss","lime",1.13),at:[...grove(shoreGrove,32,13),
        ...grove(slopeGrove,38,31),...grove(hillGrove,31,90),...grove(visitorGrove,33,34),...grove(visitorThicket,37,19)]},
      {label:"斜面の木立と黄葉",parts:canopy("moss","tea",.94),at:[...grove(shoreGrove,43,62),
        ...grove(slopeGrove,51,15),...grove(hillGrove,49,15),...grove(visitorGrove,56,71)]},
      {label:"南の斜面に広がる草原の草花",parts:prairie,at:[
        ...grove([[-421,151],[-403,202],[-415,249],[-429,282],[-430,322],[-445,387],[-463,467],[-479,552]],18,46),
        ...grove([[-381,452],[-388,515],[-403,575],[-417,626],[-424,686]],17,37),
      ]},
      run("丸塔から北の砲台へ続く石灰岩の外壁",perimeter,wallSpan,[northWall]),
      run("丸塔から史跡の入口までの外壁",perimeter,wallSpan,[westWall]),
      run("南砲台と半月堡を結ぶ外壁",perimeter,wallSpan,[southWall]),
      place("木柵の歩廊を載せた石造の丸塔",roundTower(),[[...round,1.62,15]]),
      place("五角形の北砲台",cornerTower(5,14.3,15),[[...northTower,1.44,28]]),
      place("六角形の南砲台",cornerTower(6,16,17),[[...southTower,1.58,15]]),
      place("司令官邸の裏の半月堡",halfBattery,[[...halfMoon,1.55,heading+180]]),
      place("見学入口の開いた木戸",visitorGate,[[881,355.5,1.08,opening]]),
      ...buildings.map(({label,at,entry,size,shape})=>frontage(label,hall(...shape),at,entry,size)),
      place("火薬庫の庭にある井戸小屋",well,[[924,-228,1.46,49]]),
      frontage("南の外壁に沿う石造の鍛冶場",smith,[763,362],[751,323],1.57),
      frontage("鍛冶場の荷を運ぶ二輪の手押し車",cart,[807,339],[780,324],1.12),
      run("スリー・シスターズの菜園の木柵",cedar,17,gardenBorder),
      place("スリー・シスターズのトウモロコシと豆",corn,gardenBeds.flatMap(row=>plants(row,8.9))),
      place("豆の足元に広がるカボチャ",squash,gardenBeds.flatMap(row=>plants(row,8.1,2.2))),
      place("菜園と史跡の案内板",sign,[[918,433,1.55,21],[871,380,1.35,34],[917,-247,1.33,19],[826,256,1.34,247]]),
    ],
  });
})();
