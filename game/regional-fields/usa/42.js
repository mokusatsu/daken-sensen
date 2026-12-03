"use strict";

(() => {
  const heading=battleArt.camera.heading, yaw=heading*Math.PI/180;
  const sin=Math.sin(yaw), cos=Math.cos(yaw), axis=(heading+90)%360;
  const field=([u,v,...rest])=>[-(u-500)*sin-v*cos,(u-500)*cos-v*sin,...rest];
  const world=([x,y,...rest])=>[500-x*sin+y*cos,-x*cos-y*sin,...rest];
  const area=(material,points,level=35,edge=4)=>({shape:"area",material,points:points.map(field),level,edge});
  const line=(material,points,width,level=35,edge=3)=>({shape:"line",material,points:points.map(field),width,level,edge});
  const place=(label,parts,at)=>({label,parts,at:at.map(field)});
  const run=(label,parts,span,paths)=>({label,parts,span,runs:paths.map(path=>path.map(field))});
  const box=(x,y,z,w,d,h,mat)=>`b ${x} ${y} ${z} ${w} ${d} ${h} .2 ${mat}`;
  const rod=(a,b,r,mat)=>`l ${a.join(" ")} ${b.join(" ")} ${r} ${mat}`;
  const oval=(x,y,z,w,d,h,mat)=>`e ${x} ${y} ${z} ${w} ${d} ${h} ${mat}`;
  const mix=(a,b,t)=>a.map((x,i)=>x+(b[i]-x)*t);
  const arc=([u,v],r,start,end,n)=>Array.from({length:n+1},(_,i)=>{
    const angle=(start+(end-start)*i/n)*Math.PI/180;
    return [u+r*Math.cos(angle),v+r*Math.sin(angle)];
  });
  const disk=(mat,center,r,level,edge=3)=>area(mat,arc(center,r,0,360,40).slice(0,-1),level,edge);

  // 市街地側には陸続きのまま、北岸と南岸が噴水の先で出会う。
  const monongahela=[[-770,913],[-554,693],[-408,541],[-285,385],[-206,253],[-167,146],[-144,41],
    [-117,-76],[-69,-164],[-24,-215],[80,-264],[211,-313],[353,-356],[482,-402],[536,-440],
    [565,-474],[602,-499],[638,-509]];
  const allegheny=[[682,-507],[724,-493],[759,-467],[802,-426],[867,-379],[931,-327],[990,-272],
    [1025,-224],[1053,-173],[1054,-89],[1062,-5],[1076,112],[1109,231],[1228,387],[1419,540],[1745,733]];
  const coast=[...monongahela,...allegheny];
  const offsetSide=(path,inset)=>path.map(([u,v],i)=>{
    const [a,b]=path[Math.max(0,i-1)], [c,d]=path[Math.min(i+1,path.length-1)];
    const length=Math.hypot(c-a,d-b);
    return [u-(d-b)*inset/length,v+(c-a)*inset/length];
  });
  const bank=inset=>offsetSide(coast,inset);
  const ribbon=(path,width)=>[...offsetSide(path,width),...offsetSide(path,-width).reverse()];
  const park=(material,inset,level,edge)=>area(material,[...bank(inset),[1745,1360],[-770,1360]],level,edge);
  const southWalk=[[-554,762],[-376,593],[-220,401],[-147,259],[-104,122],[-87,19],[-55,-85],[-1,-164],
    [85,-205],[216,-254],[362,-300],[491,-348],[569,-373]];
  const northWalk=[[1385,595],[1209,458],[1052,250],[1010,135],[1002,16],[996,-98],[995,-157],
    [971,-219],[930,-274],[864,-320],[793,-362],[714,-375]];
  const southShore=[[-1175,547],[-947,305],[-814,208],[-748,99],[-689,16],[-645,-111],[-610,-236],
    [-572,-363],[-529,-487],[-470,-588],[-423,-712],[-395,-882],[-352,-1130]];
  const northShore=[[299,-1120],[374,-855],[432,-692],[476,-570],[535,-410],[570,-270],[611,-104],
    [638,35],[669,196],[738,331],[870,457],[1149,716]];
  function acrossRiver(edge,side) {
    return [["shoalWater",-10,0],["quayPaving",0,10.5],["bankGrass",17,21],["yardGrass",35,31.5],
      ["groveGrass",76,49]].map(([material,inset,level])=>{
      const dry=edge.map(([x,y])=>[x+inset*side,y]);
      return area(material,[...dry,[1770*side,dry.at(-1)[1]],[1770*side,dry[0][1]]].map(world),level,5);
    });
  }
  const point=[645,-412];
  const greatLawn=[[63,159],[47,19],[92,-102],[153,-163],[269,-196],[382,-232],[506,-272],[613,-290],
    [724,-284],[824,-256],[908,-206],[968,-138],[982,-41],[956,111],[904,178],[797,237],
    [650,247],[507,227],[361,210],[236,193],[138,184]];
  const oldRiverEdge=[[349,-144],[406,-156],[454,-193],[524,-230],[590,-249],[643,-239],
    [689,-205],[735,-194],[793,-212],[837,-201]];
  const duquesne=[[-9,-62],[-26,-48],[-20,-37],[-47,-20],[-58,-28],[-82,-13],[-57,5],[-49,-2],
    [-19,32],[-27,41],[-15,68],[5,47],[-1,37],[35,9],[46,17],[70,4],[48,-13],[38,-7],[24,-24],
    [13,-41],[17,-53],[6,-75],[-9,-62]].map(([x,y])=>[490-y*1.56,-30+x*1.6]);
  const memorial=[490,-30];
  const shoreSteps=[
    {top:[-131,204],foot:[-181,204],width:19},
    {top:[-13,-143],foot:[-63,-164],width:13},
    {top:[1001,42],foot:[1052,39],width:17},
    {top:[925,-263],foot:[970,-294],width:13},
  ].flatMap(({top,foot,width})=>{
    const [du,dv]=foot.map((x,i)=>x-top[i]), length=Math.hypot(du,dv);
    const offset=[-dv/length*width,du/length*width];
    const point=(t,side)=>mix(top,foot,t).map((x,i)=>x+offset[i]*side);
    return [35,31.5,28,24.5,21,17.5,14].map((level,i)=>{
      const a=(i===0 ? -1.15 : i-.18)/7,b=(i+1.18)/7;
      return area(i%2 ? "stepPaving" : "quayPaving",[point(a,-1),point(b,-1),point(b,1),point(a,1)],level,1.15);
    });
  });

  // 水平断面を塗り分け、五つの壁と屋根の隅棟を同じ輪郭に沿わせる。
  function slab(points,z,h,mat) {
    const parts=[];
    const low=Math.min(...points.map(p=>p[1])), high=Math.max(...points.map(p=>p[1]));
    for(let y=low;y<high;y+=2) {
      const depth=Math.min(2,high-y)/2, sample=y+depth;
      const xs=points.flatMap(([a,b],i)=>{
        const [c,d]=points[(i+1)%points.length];
        return (b>sample)===(d>sample) ? [] : [a+(c-a)*(sample-b)/(d-b)];
      });
      if(xs.length<2) continue;
      const left=Math.min(...xs), right=Math.max(...xs);
      parts.push(box((right+left)/2,sample,z,(right-left)/2,depth+.12,h,mat));
    }
    return parts;
  }
  const shape=[[-19,12],[19,12],[18,-8],[1,-22],[-18,-11]];
  const resize=(points,f)=>points.map(([x,y])=>[x*f,(y+2)*f-2]);
  const fortScale=1.92, doorstep=15.8;
  const fort=[
    ...slab(resize(shape,1.03),2.65,2.65,"ash"),...slab(shape,15.3,10.8,"tea"),
    ...shape.flatMap((a,i)=>{
      const b=shape[(i+1)%shape.length], n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/4.4);
      return [
        ...[1,3,7,9,11,13,18,20,22,24].flatMap((z,row)=>Array.from({length:n},(_,j)=>{
          const start=(j+(row%2)*.39)/n;
          const end=Math.min(1,start+(.78+Math.sin(j*3+row)*.13)/n);
          const p=resize([mix(a,b,start),mix(a,b,end)],1.012);
          const color=z<5 ? (j%3===row ? "tan":"ash") : (j*2+row+i)%5===0 ? "red" : j%3===row%3 ? "wood" : "tea";
          return rod([...p[0],z],[...p[1],z],z<5 ? .65 : .54,color);
        })),
        ...[5,16].map(z=>rod([...a,z],[...b,z],1.2,"deep")),
        ...[7,17].flatMap(z=>[.26,.73].map(t=>{
          const [x,y]=resize([mix(a,b,t)],1.025)[0];
          return box(x,y,z,i===0 ? 1.15 : .75,.62,1.25,"deep");
        })),
      ];
    }),
    box(0,12,6.5,3.5,.65,5.6,"deep"),box(0,12.6,6.4,2.7,.45,5.3,"ink"),
    box(-2.74,12.8,6.4,.45,.49,5.31,"wood"),box(1.13,13.03,6.1,.52,.43,.45,"tan"),
    box(0,12.8,12.15,3.7,.78,.65,"tan"),box(0,12.5,18.2,2.2,.6,.94,"iv"),
    box(0,12,1.55,4.7,2.65,1.55,"ash"),box(0,14.65,.65,5.05,1.15,.65,"tan"),
    ...slab(resize(shape,1.1),26.4,.75,"deep"),
    ...Array.from({length:12},(_,i)=>slab(resize(shape,1.12-i*.081),27+i,.6,"slate")).flat(),
    ...resize(shape,1.105).map(([x,y])=>rod([x,y,27],[0,-2,38],.59,"deep")),
    box(0,-2,38,2.9,1.17,.68,"deep"),
  ];

  const museumShape=[[-33,3],[-11,22],[18,22],[34,6],[27,-16],[9,-23],[-15,-17],[-15,-9],[-32,-9]];
  const museum=[
    ...slab(museumShape,1.35,1.35,"tan"),...slab(museumShape,8.05,6.6,"tea"),
    ...slab(resize(museumShape,.97),14.75,.65,"wood"),...slab(resize(museumShape,.92),15.65,.75,"deep"),
    ...slab(resize(museumShape,.80),16.55,.68,"slate"),
    ...museumShape.flatMap((a,i)=>[4,7,10,13].map(z=>rod([...a,z],[...museumShape[(i+1)%museumShape.length],z],.46,"wood"))),
    box(3.5,21.25,10.25,11.45,2,10.25,"tea"),box(3.5,21.48,20.75,11.6,2.03,.7,"slate"),
    box(3.5,23.15,5.05,7.35,.83,5.1,"tan"),box(3.5,24.03,4.8,6.15,.55,4.82,"steel"),
    ...[-1.4,.75,3.5,6.35,8.55].map(x=>box(x,24.48,4.83,.48,.49,4.59,"deep")),
    box(3.5,24.4,7.4,6.15,.52,.6,"ash"),box(3.5,23.35,14.45,6.75,.48,1.85,"deep"),
    box(3.5,23.75,14.4,3.9,.48,.45,"iv"),box(3.5,25.4,1.18,8.6,2.19,1.18,"tan"),
    ...[-24,-17,20,24,28].map(x=>box(x,x<0 ? 9+x*.22 : 22-(x-18)*.88,8.4,1.49,.72,1.49,"deep")),
  ];
  const flagBastion=[
    ...slab([[-29,-17],[14,-17],[29,-4],[18,16],[-25,16]],4.3,4.3,"clay"),
    ...slab([[-28,-16],[14,-16],[28,-4],[17,15],[-24,15]],8.8,1,"tan"),
    ...slab([[-24,-12],[12,-12],[22,-4],[14,12],[-22,12]],9.55,.7,"moss"),
    rod([2,-1,10],[2,-1,30],.74,"iv"),box(6,-1,27.2,4.2,.68,2.5,"iv"),
    box(6,-1.1,27.2,4.2,.57,.72,"red"),box(3.92,-1.35,28.7,2.1,.48,1.05,"deep"),
  ];
  const portal=[399,404];
  const portalArch=[
    ...Array.from({length:31},(_,i)=>{
      const x=-30+i*2, soffit=Math.round(14*Math.sqrt(1-(x/30)**2));
      return box(x,0,(19+soffit)/2,1.05,8.8,(19-soffit)/2,"ash");
    }),
    ...[-1,1].flatMap(s=>[
      box(s*31.7,0,8.5,3.2,10,8.5,"ash"),
      box(0,s*8.56,18.85,34.2,.83,.61,"iv"),
      box(0,s*8.64,20.28,34.3,.76,.58,"ash"),
    ]),
    box(0,0,19.4,34,8.06,.64,"deep"),box(0,0,20,33,.55,.51,"ash"),
  ];
  const portalRoads=[[[-161,633],[-63,624],[22,620],[108,594],[166,553],[214,503],[261,451],[303,405],[332,404]],
    [[466,404],[501,404],[549,420],[607,451],[678,492],[756,539],[859,580],[949,593],
      [990,617],[1039,643]]];
  const portalRamps=portalRoads.flatMap((road,i)=>{
    const [foot,bend,head,end]=i===0 ? road.slice(-4) : road.slice(0,4).reverse();
    const approaches=[42,47,52,57,62,67,72,77].map((level,j)=>{
      const t=j/8, points=[foot,bend,head,end], step=Math.floor(t*3);
      const grade=[mix(points[step],points[step+1],t*3-step),...points.slice(step+1)];
      return {level,grade};
    });
    return [...approaches.map(({level,grade},j)=>area("bankGrass",ribbon(grade,39-j*2.3),level-3.5,9-j*.7)),
      ...approaches.map(({level,grade})=>area("streetPaving",ribbon(grade,20.1),level,4))];
  });

  function tree(h,w) {
    return [rod([0,0,0],[.9,1,h*.82],1.42,"tea"),
      ...Array.from({length:12},(_,i)=>{
        const a=i*2.39996, r=w*(.36+(i%4)*.16), x=Math.cos(a)*r, y=Math.sin(a)*r;
        const z=h*(.52+(i*3%7)*.061), size=w*(.44+(i%3)*.037);
        return [rod([0,0,h*.35],[x,y,z],.66,"wood"),oval(x,y,z,size,size*.87,h*.19,i%5===0 ? "lime":"moss")];
      }).flat(),oval(-1,-1,h*.85,w*.66,w*.6,h*.2,"moss")];
  }
  const sumac=[[-5,-2,7],[0,4,9],[5,-2,11],[7,3,6]].flatMap(([x,y,z],i)=>[
    rod([0,0,.3],[x,y,z],.57,"tea"),oval(x,y,z,3.6,3.7,2.8,i%2 ? "lime":"moss"),
    oval(x+.6,y-.8,z+2.4,1,1,1.6,"tea"),
  ]);
  const post=[box(0,0,.83,1.4,1.4,.83,"ash"),rod([0,0,0],[0,0,14],.66,"iv"),
    box(1,0,14.15,1.85,.82,.7,"iv"),oval(1.2,0,13.45,1.1,.89,.65,"foam")];
  const bench=[box(0,0,3.1,6,2.2,.58,"tan"),box(0,-1.9,5.2,6,.58,1.45,"wood"),
    ...[-4.7,4.7].map(x=>box(x,0,1.45,.62,1.95,1.45,"slate"))];
  const pumpHouse=[box(0,0,3.7,10,6.2,3.7,"tea"),box(0,0,7.55,10.45,6.45,.72,"tan"),
    box(0,0,8.58,9.2,5.41,.65,"slate"),box(0,6.33,3,2.4,.58,2.85,"deep"),
    ...[-6,6].map(x=>box(x,6.42,4.1,1.76,.42,1.1,"steel"))];
  const cityStreet=[[-104,625],[24,618],[202,581],[374,585],[520,613],[681,637],[822,652],[952,658],[1039,643],[1268,616]];
  const gatewayCourt=[[279,626],[424,619],[575,644],[747,646],[792,677],[837,805],[710,865],[600,830],
    [411,833],[277,789],[238,718]];
  const plazaWalks=[[[451,594],[448,674],[448,707],[440,782],[420,850]],
    [[251,720],[372,730],[448,707],[546,699],[665,726],[764,737],[825,756]]];
  const plazaBeds=[[[484,625],[543,637],[536,675],[481,666]],[[307,689],[352,683],[371,704],[311,713]],
    [[483,728],[528,720],[542,758],[498,776]],[[602,644],[655,652],[663,680],[608,676]],
    [[688,737],[741,749],[747,790],[690,789]],[[365,760],[405,767],[399,803],[359,792]]];
  const carsonWalk=[[-944,288],[-849,208],[-785,132],[-722,10],[-684,-107],[-654,-225],[-628,-344],
    [-588,-472],[-527,-597],[-473,-738]].map(world);
  const northShoreWalk=[[416,-906],[462,-749],[509,-597],[552,-466],[597,-348],
    [635,-223],[668,-78],[700,48],[742,192]].map(world);

  function cityBuilding(w,d,h,wall,trim) {
    return [box(0,0,h/2,w,d,h/2,wall),box(0,0,1.8,w+.63,d+.5,1.8,trim),
      box(0,0,h,w+.72,d+.61,.86,trim),box(0,0,h+1.16,w-.46,d-.55,.69,"slate"),
      box(-w*.29,-d*.29,h+2,.24*w,.28*d,1.22,"ash"),
      ...Array.from({length:Math.floor((h-3)/6)},(_,i)=>5.9+i*6).flatMap(z=>[
        ...[-.72,-.25,.25,.72].flatMap(s=>[
          box(w*s,d+.12,z,1.85,.7,2.03,"deep"),box(w*s,d+.61,z+.37,1.19,.51,1.34,"steel"),
          box(w*s,d+.86,z-1.87,2.16,.74,.38,trim),
        ]),
        ...[-1,1].flatMap(s=>[-.65,0,.65].map(t=>box(s*(w+.1),d*t,z,.67,1.6,1.9,"deep"))),
      ]),
      box(0,d+.68,2.3,w*.6,.66,1.95,"deep"),box(0,d+1.12,4.35,w*.68,1.07,.56,trim),
    ];
  }
  function gatewayTower(height,arm) {
    const w=10;
    const walls=[[-w,-arm],[w,-arm],[w,-w],[arm,-w],[arm,w],[w,w],[w,arm],[-w,arm],
      [-w,w],[-arm,w],[-arm,-w],[-w,-w]];
    const cross=(z,h,overhang,material)=>[
      box(0,0,z,arm+overhang,w+overhang,h,material),box(0,0,z,w+overhang,arm+overhang,h,material),
    ];
    const windows=walls.flatMap((a,i)=>{
      const b=walls[(i+1)%walls.length], horizontal=a[1]===b[1];
      const span=Math.hypot(b[0]-a[0],b[1]-a[1]), bays=Math.round(span/3.6);
      const [dx,dy]=[(b[1]-a[1])/span,(a[0]-b[0])/span];
      return Array.from({length:bays},(_,bay)=>{
        const [x,y]=mix(a,b,(bay+.5)/bays);
        return Array.from({length:Math.floor((height-8)/3)},(_,floor)=>box(x+dx*.46,y+dy*.46,7.4+floor*3,
          horizontal ? 1.26:.62,horizontal ? .62:1.26,.94,(floor*3+bay+i)%11<3 ? "sky":"deep"));
      }).flat();
    });
    return [
      ...cross(.8,.8,1.7,"tan"),...cross(3.5,2.95,.66,"ash"),
      ...cross((height+5)/2,(height-5)/2,0,"steel"),...windows,
      ...walls.map(([x,y])=>rod([x,y,6],[x,y,height-.5],.63,"ash")),
      ...cross(height,.7,.32,"steel"),...cross(height+.65,.56,-.94,"slate"),
      box(0,0,height+2.1,8.73,8.4,2.1,"ash"),box(0,0,height+4.34,8.66,8.37,.66,"steel"),
      box(-2,-1,height+5.3,4.2,4.7,.73,"deep"),
      box(0,arm+.48,3.17,7.5,.92,2.92,"deep"),box(0,arm+1.13,3.22,6.73,.61,2.51,"steel"),
      ...[-5.7,-2.3,2.3,5.7].map(x=>box(x,arm+1.58,3.2,.52,.49,2.55,"ash")),
      box(0,arm+1.72,6.04,8.16,2.41,.6,"ash"),box(0,arm+1.86,.82,8.24,2.67,.75,"iv"),
    ];
  }
  const pylon=[box(0,0,1,3.94,3.73,1,"tan"),box(0,0,8.2,3.17,3.09,7.25,"ash"),
    box(0,0,15.7,3.55,3.41,.73,"iv")];
  const hedge=[box(0,0,1.35,8.8,2.97,1.35,"tan"),box(0,0,4.15,8.67,3.23,2.67,"moss"),
    ...[-6.8,-3.4,0,3.4,6.8].map(x=>oval(x,0,6.1,2.42,2.9,1.35,"moss"))];
  const ferry=[oval(0,0,1,16.3,4.7,1.75,"deep"),oval(0,0,2,16.1,4.54,1.49,"iv"),
    box(-1.7,0,4.65,10.2,3.55,2.07,"iv"),box(-3.2,0,7.05,7,3.3,.78,"tea"),
    ...[-8,-4,0,4,7.9].map(x=>box(x,3.51,5.15,1.31,.6,1.07,"steel")),
    box(4.1,0,8.15,3.3,2.58,1.66,"iv"),box(6.9,0,8.5,.53,2.2,.77,"steel"),
    box(-5,0,9.16,.64,.63,2.03,"slate")];
  const landing=[box(0,0,2.2,19,4.1,1.13,"tan"),box(-.18,0,2.94,7.2,3.79,.58,"ash"),
    ...[-17,-7,5,16].flatMap(x=>[-2.9,2.9].map(y=>rod([x,y,0],[x,y,4.38],.56,"deep")))];

  function paintFountain(ctx,scene,seconds,pitch) {
    const [side,depth]=field(point), {width,middle,scale}=scene;
    const centerX=width/2+side*scale, centerY=middle+depth*pitch*scale;
    const grain=Math.max(1,Math.round(scale*1.7)), t=seconds ?? .45;
    function spray(u,v,z,wide,tall,color,alpha) {
      const x=centerX+(-u*sin-v*cos)*scale, y=centerY+((u*cos-v*sin)*pitch-z-3.5)*scale;
      const w=Math.max(grain,Math.round(wide*scale/grain)*grain), h=Math.max(grain,Math.round(tall*scale/grain)*grain);
      ctx.fillStyle=color;ctx.globalAlpha=alpha;
      ctx.fillRect(Math.round((x-w/2)/grain)*grain,Math.round(y/grain)*grain,w,h);
    }
    ctx.save();
    for(let ring=0;ring<3;ring++) {
      const phase=(t*.42+ring*.33333)%1, radius=9+32*phase;
      for(let i=0;i<32;i++) {
        const a=i*Math.PI/16, strength=.55+.45*Math.sin(a*5+ring);
        spray(radius*Math.cos(a),radius*Math.sin(a),.4,3.35,1.1,"#a2d2cf",strength*.32*(1-phase));
      }
    }
    for(let z=0;z<=80;z+=2) {
      const shift=.8*Math.sin(z/16+t*3), taper=1-z/91;
      const wide=3+11*taper**.62+7*Math.exp(-z/12)+1.4*Math.sin(z/9-t*9);
      spray(shift,0,z,wide+4,3.6,"#91c2c7",.44);
      spray(shift,0,z,wide,2.9,"#c6e6e2",.67);
      spray(shift+.7,0,z,wide*.41,2.55,"#ecf9ed",.8*taper+.16);
    }
    for(let i=0;i<76;i++) {
      const phase=(.07+t*.62+i*.618034)%1, theta=i*2.39996;
      const r=3+phase**2*(17+i%9*1.95), z=4*phase*(1-phase)*(64+i%11*1.94);
      spray(r*Math.cos(theta),r*Math.sin(theta),z,1+i%3,2,"#e7f7ee",.26+.42*Math.sin(Math.PI*phase));
    }
    for(let i=0;i<44;i++) {
      const phase=(t*.88+i*.381966)%1, theta=i*2.39996;
      const r=8+i%10*2.5+phase*5, z=4*phase*(1-phase)*(2.2+i%5*1.72);
      spray(r*Math.cos(theta),r*Math.sin(theta),z,2+(i%4===0),1.5,"#ccebe1",.65*(1-phase));
    }
    for(let i=0;i<3;i++) {
      const a=.2+i*2.0944;
      for(let j=0;j<=13;j++) {
        const p=j/13, r=7+24*p;
        const z=1+Math.sin(Math.PI*p)**.94*21;
        spray(r*Math.cos(a),r*Math.sin(a),z,2,2.6,"#d6ede0",.37+.23*Math.sin(p*7-t*7+i));
      }
    }
    ctx.restore();
  }

  registerRegionalField({
    country:"usa",id:42,key:"pennsylvania",place:"ペンシルベニア州",name:"三つの川が出会うポイント州立公園",
    site:"ピッツバーグ、ポイント州立公園と三河川の合流点",
    landmark:"フォート・ピット・ブロックハウス",
    description:"赤煉瓦のブロックハウスから、花崗岩で砦跡をかたどった大芝生に出る。アレゲニー川とモノンガヒラ川に沿う二つの遊歩道は、オハイオ川が始まる岬の円い噴水広場で出会う。公園の市街側には、ゲートウェイ・センターの銀色の塔が並ぶ。",
    sources:[
      ["ペンシルベニア州・ポイント州立公園の園内図","https://elibrary.dcnr.pa.gov/PDFProvider.ashx?PromptToSave=False&Size=421693&ViewerMode=2&action=PDFStream&chksum=&docID=1737345&docName=POIN_ParkMap&nativeExt=pdf&overlay=0&revision=1#page=1"],
      ["ペンシルベニア州・噴水と河岸の現地写真","https://elibrary.dcnr.pa.gov/PDFProvider.ashx?PromptToSave=False&Size=758610&ViewerMode=2&action=PDFStream&chksum=&docID=1737343&docName=POIN_ParkGuide&nativeExt=pdf&overlay=0&revision=1#page=1"],
      ["フォート・ピット協会・ブロックハウスの石基礎と横木","https://www.fortpittblockhouse.com/construction-when-why/"],
      ["米国議会図書館・ブロックハウスの記録写真","https://www.loc.gov/resource/hhh.pa0050.photos?st=gallery"],
      ["ペンシルベニア州・砦跡の輪郭と博物館","https://www.pa.gov/agencies/dcnr/recreation/where-to-go/state-parks/find-a-park/point-state-park/sightseeing"],
      ["米国国立公園局・三河川の合流点と噴水","https://www.nps.gov/places/point-state-park.htm"],
      ["米国国立公園局・ポータル橋と公園の整備記録","https://npgallery.nps.gov/GetAsset/9bd54cee-5aeb-4d8e-982f-6ad287c99628#page=15"],
      ["米国国立公園局・フォート・ピット博物館の正面","https://home.nps.gov/fone/learn/education/upload/F-I-Historic-Sites-508.pdf#page=6"],
      ["米国国立公園局・ゲートウェイ・センターの塔と広場","https://npgallery.nps.gov/GetAsset/9bd54cee-5aeb-4d8e-982f-6ad287c99628#page=10"],
      ["グレート・アレゲニー・パッセージ・二つの河岸遊歩道","https://gaptrail.org/amenities/point-state-park/"],
    ],
    fortScale,fort,
    build(art,kit) {
      const result=buildJapanField(art,kit,this), stamp=result.drawEnemyFort;
      const setback=doorstep*fortScale;
      result.drawEnemyFort=(ctx,x,y,scale)=>stamp(ctx,x+setback*sin*scale,y-setback*cos*art.camera.pitch*scale,scale);
      result.paintMotion=(ctx,scene,seconds)=>paintFountain(ctx,scene,seconds,art.camera.pitch);
      result.hasMotion=true;
      return result;
    },
    terrain:{
      type:"riverfront",base:"water",path:"stone",
      walkableMaterials:["ground","lawn","yardGrass","walkPaving","path","courtPaving","granite","tracery","bronze","bronzeRelief"],
      colors:{water:"#577e87",shoalWater:"#618c90",sky:"#577e87",rock:"#817566",ground:"#91a568",
        lawn:"#a1b76c",yardGrass:"#849e62",groveGrass:"#66874f",bankGrass:"#77915a",wharfPaving:"#a8a38e",
        quayPaving:"#b2a791",stepPaving:"#c4b598",walkPaving:"#c5b99d",path:"#b9af95",courtPaving:"#b8ada0",
        terracePaving:"#cec2a9",rimPaving:"#d6cbb1",fountainWater:"#456e75",granite:"#c4b9a7",tracery:"#a9a98d",
        bronze:"#876d47",bronzeRelief:"#ab8b57",streetPaving:"#888984",reflectionWater:"#688b8f"},
      features:[
        ...acrossRiver(southShore,-1),...acrossRiver(northShore,1),
        line("walkPaving",carsonWalk,10.5,31.5,5),line("walkPaving",northShoreWalk,9,31.5,5),
        line("quayPaving",[[-611,-450],[-575,-434],[-545,-421],[-525,-419]].map(world),5.8,7,2.6),
        line("quayPaving",[[593,-114],[614,-118],[642,-127],[667,-132]].map(world),5.8,7,2.6),
        park("shoalWater",-24,2.5,16),park("wharfPaving",0,10.5,3),park("quayPaving",11,17.5,3),
        park("bankGrass",30,28,9),park("yardGrass",48,35,10),
        area("lawn",greatLawn,35,12),
        area("groveGrass",[[35,-187],[99,-215],[218,-259],[361,-293],[488,-334],[551,-350],
          [540,-316],[461,-279],[365,-245],[262,-218],[186,-195],[90,-201],[36,-189]],35,10),
        area("groveGrass",[[708,-327],[779,-344],[843,-310],[911,-263],[962,-209],[984,-145],[962,-112],
          [946,-196],[904,-208],[858,-211],[805,-238],[758,-266],[693,-291]],35,10),
        area("groveGrass",[[-60,229],[-3,251],[100,280],[196,302],[244,333],[208,383],[100,383],[7,349]],38.5,12),
        area("groveGrass",[[605,299],[731,322],[810,312],[867,332],[883,387],[792,410],[663,380],[580,343]],38.5,11),
        line("wharfPaving",bank(10),7,14,2.4),
        line("walkPaving",southWalk,12.5),line("walkPaving",northWalk,13.5),
        ...shoreSteps,
        line("walkPaving",[[-138,186],[-103,189],[-59,201],[-12,191],[47,140],[81,73],[91,12]],12),
        line("path",[[125,-207],[136,-143],[145,-85],[133,-30],[91,12],[75,0]],9),
        line("courtPaving",[[62,-14],[108,-3],[171,26],[244,58],[317,80]],14),
        line("walkPaving",[[979,-146],[941,-108],[914,-12],[901,45],[889,108],[866,161]],11),
        line("walkPaving",[[826,211],[877,147],[896,65],[930,0],[993,-20]],12),
        disk("courtPaving",[930,1],48,35,6),disk("walkPaving",[930,1],37,35,4),
        line("walkPaving",[[420,-218],[488,-254],[552,-287],[604,-323],[631,-342]],10),
        disk("terracePaving",point,88,35,4),
        ...[83,76,69].map((r,i)=>line(i%2 ? "quayPaving":"stepPaving",arc(point,r,20,160,18),3.5,31.5+i*3.5,2)),
        disk("courtPaving",point,64,38.5,3),disk("rimPaving",point,56,42,2.5),
        disk("fountainWater",point,51,38.5,2.3),
        disk("bronze",[641,-487],7.2,35,2),
        line("tracery",oldRiverEdge,3.2,35,1.7),line("tracery",duquesne,7,35,2),line("granite",duquesne,4.65,35,1.5),
        ...[4,5,9,10,15,16,20,21].map(i=>disk("granite",duquesne[i],6.3,35,1.5)),
        disk("granite",memorial,15,35,1.8),disk("bronze",memorial,10.7,35,1.6),
        line("bronzeRelief",[[484,-29],[489,-37],[496,-32],[492,-24],[484,-29]],1.9,35,1.1),
        line("walkPaving",[[167,186],[232,205],[318,210],[378,235],[400,266],[399,550],[454,586],[519,604]],14),
        line("walkPaving",[[-93,251],[-19,275],[67,314],[134,366],[185,378],[287,359],[399,358]],10.5),
        line("walkPaving",[[399,358],[495,356],[563,323],[632,270],[713,243],[826,211]],11),
        area("courtPaving",[[309,346],[474,345],[502,424],[489,486],[320,488],[295,440]],35,6),
        area("reflectionWater",[[334,351],[461,353],[464,474],[335,476]],21,4),
        line("walkPaving",[[399,342],[399,486]],15.6,35,2.5),
        ...portalRoads.map(road=>area("streetPaving",ribbon(road,18.5),35,4)),...portalRamps,
        area("yardGrass",[[423,508],[529,492],[610,504],[683,550],[728,626],[660,708],[458,696]],35,10),
        line("walkPaving",[[459,583],[529,555],[633,539],[729,559],[820,603],[969,622]],12),
        area("courtPaving",[[377,553],[492,549],[527,568],[535,603],[505,633],[406,619],[375,591]],35,7),
        area("walkPaving",gatewayCourt,35,5),
        ...plazaWalks.flatMap(points=>[line("courtPaving",points,14.5),line("granite",points,5.3)]),
        ...plazaBeds.flatMap(points=>[
          area("stepPaving",points,38.5,1.8),
          area("groveGrass",points.map((p,i)=>mix(p,points[(i+2)%points.length],.085)),38.5,1.8),
        ]),
        line("walkPaving",cityStreet,21.5),line("streetPaving",cityStreet,13.3),
        ...Array.from({length:6},(_,i)=>line("courtPaving",[[441,592+i*4.6],[460,596+i*4.6]],1.7,35,1)),
        line("walkPaving",[[459,581],[451,594]],8.7),
      ],
    },
    props:[
      place("モノンガヒラ稜堡のフォート・ピット博物館",museum,[[-70,111,1.61,heading+16]]),
      place("旗の稜堡",flagBastion,[[-62,292,1.19,axis+21]]),
      place("リフレクティング・プールをまたぐポータル橋",portalArch,[[...portal,2.23,axis]]),
      place("噴水のポンプ棟",pumpHouse,[[547,-317,1.33,axis-29]]),
      place("二つの川の遊覧船",ferry,[[-494,-448,1.55,-19],[577,-101,1.16,55]].map(world)),
      place("ノースショアとウェスト・カーソンの船着き場",landing,[[-555,-433,.91,-22],[605,-125,1.04,53]].map(world)),
      place("南岸とノースショアの煉瓦の街区",cityBuilding(14.4,12.2,27,"tea","tan"),
        [[-584,-573,.98,-48],[615,-427,.98,76],[663,-279,.94,53]].map(world)),
      place("対岸の石張りの建物",cityBuilding(14.9,14.8,32,"ash","iv"),
        [[-649,-445,1.02,-42],[709,-238,1.11,53]].map(world)),
      place("対岸の低い街角の建物",cityBuilding(16,12.1,22,"clay","tea"),
        [[635,-351,1.04,62],[-661,-512,.92,-59]].map(world)),
      place("ゲートウェイ・センターの十字形の塔",gatewayTower(53,25),[[383,658,1.56,axis+5],[713,676,1.36,axis+5]]),
      place("ゲートウェイ広場奥の銀色の塔",gatewayTower(57,24),[[589,748,1.46,axis+5]]),
      place("ゲートウェイ広場の石柱",pylon,[[427,634,1.16,axis+5],[470,639,1.16,axis+5]]),
      run("ゲートウェイ広場の花壇の生け垣",hedge,17,[[[488,673],[529,680]],[[313,708],[344,703]],
        [[500,767],[529,755]],[[609,676],[647,680]],[[697,770],[735,778]],[[367,782],[394,787]]]),
      place("ゲートウェイ広場の並木",tree(26,10.5),[[500,647,1.17,67],[523,652,.92,51],[335,695,1.1,56],
        [501,744,1.14,96],[625,657,1.02,15],[638,668,.86,71],[719,763,1.21,39],[378,777,.9,96]]),
      run("ブロックハウスの庭の鉄柵",[
        box(0,0,4.4,8.5,.51,.5,"deep"),box(0,0,1.5,8.5,.48,.5,"deep"),
        ...[-8,-4,0,4,8].map(x=>rod([x,0,0],[x,0,5.4],.53,"deep")),
      ],17,[[[-101,55],[-94,-18],[-70,-63],[-13,-72]]]),
      place("グレート・ローン北側の高木",tree(34,13),[
        [731,-304,1.25,73],[764,-316,1.47,14],[753,-282,.89,34],[786,-303,1.12,63],
        [831,-287,1.16,97],[853,-277,.98,37],[876,-246,1.32,78],[890,-261,1.42,5],
        [914,-238,1.21,49],[907,-209,.82,81],[946,-214,.93,11],
        [1046,256,1.24,17],[1074,290,1.38,26],[1094,302,1.19,96],[1120,348,1.19,71],
      ]),
      place("モノンガヒラ側の斜面の林",tree(29,11.7),[
        [-78,-102,1.02,77],[-54,-130,1.32,31],[-31,-124,.89,94],[-20,-151,1.16,58],
        [208,-242,1.2,89],[221,-218,.81,26],[242,-253,1.47,23],[272,-250,1.19,63],[291,-276,1.35,80],
        [318,-254,.78,8],[358,-282,1.22,51],[377,-270,.95,23],[398,-297,1.45,24],[421,-281,1.18,64],
        [464,-312,1.36,88],[485,-300,.89,73],[497,-324,1.18,63],[-103,267,1.34,48],[-113,309,1.37,106],
      ]),
      place("街側の芝生と木陰",tree(30,13),[
        [-17,324,1.48,75],[26,328,1.28,27],[45,356,1.01,32],[83,346,1.39,63],[102,377,1.28,88],
        [153,333,1.19,33],[189,342,1.27,71],[208,376,1.28,94],[235,392,1.14,18],
        [599,388,1.1,43],[628,349,1.26,66],[654,383,1.45,33],[677,355,.98,67],[711,377,1.36,77],
        [773,385,1.44,88],[800,355,1.2,51],[824,381,1.09,55],[847,357,1.36,18],
        [473,533,1.24,38],[535,565,.93,71],[567,586,1.33,76],[590,557,1.19,47],[698,582,1.21,97],
      ]),
      place("河岸のヌルデと広葉の低木",sumac,[
        [149,-204,.95,13],[182,-216,1.21,53],[197,-208,1.04,64],[227,-217,.88,90],[326,-253,1.14,71],
        [461,-289,1.11,49],[481,-298,.92,23],[735,-281,1.05,88],[769,-282,1.19,19],[824,-265,1.25,73],
        [918,-232,1.17,56],[912,-207,1.04,83],[979,-176,1.2,28],[-108,226,1.03,41],
        [-34,312,1.17,74],[29,308,1.19,21],[101,341,1.12,70],[207,320,1.11,16],
        [614,329,1.08,19],[640,368,1.29,73],[667,397,1.32,98],[693,372,1.07,40],[723,359,1.13,71],
        [784,334,1.01,70],[817,362,1.13,16],[870,363,1.28,72],[1027,224,1.04,77],
        [445,515,1.1,18],[468,524,.94,38],[484,531,1.3,83],[501,534,.94,11],[640,528,1.22,38],
        [661,531,1,23],[676,540,1.23,61],[725,566,1.3,11],[745,591,1.12,86],
      ]),
      place("対岸の段丘の樹木",tree(29,14),[
        [-582,-527,1.34,54],[-618,-505,1.22,67],[-646,-475,1.11,33],[-661,-419,1.22,95],
        [-659,-376,.9,26],[-685,-354,1.33,89],[-686,-250,1.25,87],[-715,-202,1.21,26],
        [613,-525,1.15,42],[651,-477,1.19,44],[663,-403,1.25,61],[694,-351,1.06,93],
        [705,-318,1.3,25],[697,-214,1.12,82],[721,-186,1.15,39],[713,-86,1.07,51],
      ].map(world)),
      place("遊歩道の照明",post,[[-100,122,.86,axis+80],[-8,-170,.94,axis-64],[111,-218,.89,axis-58],[195,-247,.95,axis-36],
        [318,-284,.92,axis-58],[445,-330,.86,axis-38],[585,-387,.91,axis-42],[718,-401,.94,axis+73],
        [799,-375,.9,axis+68],[899,-314,.97,axis+71],[979,-240,.92,axis+33],[1007,-132,.88,axis+35],
        [1017,-49,.9,axis+31],[1023,108,.97,axis+58],[1077,215,.87,axis+69]]),
      place("遊歩道と展望所のベンチ",bench,[[3,-175,1.01,axis-28],[278,-263,1.05,axis-19],[550,-354,.94,axis-34],
        [754,-363,.98,axis+23],[885,-320,1.04,axis+39],[984,-227,.97,axis+53],[1007,-14,1.02,axis+84],
        [1034,139,.94,axis+75],[295,346,1.05,axis],[534,352,.95,axis]]),
    ],
  });
})();
