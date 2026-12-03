"use strict";

(() => {
  const heading=battleArt.camera.heading, yaw=heading*Math.PI/180, sin=Math.sin(yaw), cos=Math.cos(yaw);
  const field=([u,v,...rest])=>[-(u-500)*sin-v*cos,(u-500)*cos-v*sin,...rest];
  const area=(material,points,edge=4)=>({shape:"area",material,points:points.map(field),edge,level:35});
  const line=(material,points,width,edge=3)=>({shape:"line",material,points:points.map(field),width,edge,level:35});
  const rect=(u0,u1,v0,v1)=>[[u0,v0],[u1,v0],[u1,v1],[u0,v1]];
  const blocks=[-204,-49,113,269,425,590,763,926,1090,1247];
  const seventh=78, broadwayTurn=269, southSlope=.18, northSlope=.72;
  const broadway=u=>seventh+(u-410)*northSlope+Math.max(0,broadwayTurn-u)*(northSlope-southSlope);
  const walkAngle=heading+Math.atan(northSlope)*180/Math.PI+90;
  const broadwayFront=heading+90+Math.atan(southSlope)*180/Math.PI;
  const avenue=[[-430,seventh],[1420,seventh]];
  const diagonal=[-380,broadwayTurn,1350].map(u=>[u,broadway(u)]);
  const outerStreets=[
    [[-415,-411],[160,-411],[353,-408],[761,-408],[1124,-406],[1430,-405]],
    [[-390,398],[353,398],[710,399],[1107,404],[1400,407]],
    [[-334,-622],[490,-622],[817,-630],[1360,-631]],
    [[-342,638],[399,638],[791,652],[1360,654]],
  ];
  const crossStreets=blocks.map(u=>[[u,-914],[u,902]]);
  const passages=[[[188,-397],[188,-540],[206,-570],[206,-792]],
    [[499,-386],[499,-555],[520,-605],[520,-800]],[[680,373],[680,511],[665,564],[665,813]],
    [[845,-393],[845,-547],[834,-578],[834,-793]],[[1007,408],[1007,517],[1034,605],[1034,811]]];
  const plazas=blocks.slice(1,-1).flatMap((start,i)=>{
    const lo=start===425?452:start+19, hi=blocks[i+2]-19;
    if(lo>=927) return [];
    const east=hi<410, side=east?-1:1;
    const streetEdge=seventh+side*30;
    const inner=u=>east?Math.min(streetEdge,broadway(u)+3):Math.max(streetEdge,broadway(u)-3);
    const outer=u=>east?broadway(u)-35:broadway(u)+36;
    return [
      area(east?"warmPaving":"broadwayPaving",[[lo,streetEdge],[hi,streetEdge],[hi,outer(hi)],[lo,outer(lo)]]),
      line("pavingBorder",[[lo,inner(lo)],[hi,inner(hi)]],3,2),
    ];
  });
  const plazaCrossings=blocks.slice(1,8).flatMap(u=>[-26,26].flatMap(shift=>
    [-22,0,22].map(offset=>{
      const v=seventh+offset;
      return area("crossing",rect(u+shift-13,u+shift+13,v-5.8,v+5.8),1.05);
    })));
  const sideCrossings=blocks.slice(1,8).flatMap(u=>{
    const edges=[seventh-53,seventh+53];
    if(Math.abs(broadway(u)-seventh)>90) edges.push(broadway(u));
    return edges.flatMap(v=>Array.from({length:3},(_,i)=>{
      const stripe=u-11+11*i;
      return area("crossing",rect(stripe-3.2,stripe+3.2,v-9.2,v+9.2),1.2);
    }));
  });
  const avenueMarks=blocks.slice(0,-1).flatMap((start,i)=>{
    const width=blocks[i+1]-start;
    return Array.from({length:5},(_,j)=>{
      const u=start+36+j*(width-72)/4;
      return [line("amberMark",[[u-6,seventh],[u+6,seventh]],1.9,1),
        line("roadMark",[[u-5,seventh-14],[u+5,seventh-14]],1.8,1),
        line("roadMark",[[u-5,seventh+14],[u+5,seventh+14]],1.8,1)];
    }).flat();
  });

  const glyphs={
    A:["010","101","111","101","101"], E:["111","100","110","100","111"],
    H:["101","101","111","101","101"], I:["111","010","010","010","111"], J:["011","001","001","101","010"],
    K:["101","110","100","110","101"], L:["100","100","100","100","111"],
    N:["101","111","111","111","101"], O:["010","101","101","101","010"], S:["011","100","010","001","110"],
    T:["111","010","010","010","010"], V:["101","101","101","101","010"],
    Y:["101","101","010","010","010"], Z:["111","001","010","100","111"],
  };
  function lettering(word,x,y,z,size,color) {
    const start=x-(word.length*4-2)*size/2;
    return [...word].flatMap((letter,i)=>glyphs[letter].flatMap((row,r)=>
      [...row.matchAll(/1+/g)].map(run=>{
        const at=start+(i*4+run.index+(run[0].length-1)/2)*size;
        return `b ${at} ${y} ${z+(2-r)*size} ${run[0].length*size*.53} .64 ${size*.52} .17 ${color}`;
      })));
  }
  const posters=[
    {back:"deep",paper:"sky",ink:"iv",accent:"sea",title:"NY"},
    {back:"ink",paper:"berry",ink:"foam",accent:"sun",title:"LIVE"},
    {back:"deep",paper:"plum",ink:"iv",accent:"lil",title:"JAZZ"},
    {back:"deep",paper:"sea",ink:"foam",accent:"ice",title:"NY"},
  ];
  function poster(x,y,z,w,h,theme,showTitle=true) {
    const {back,paper,ink,accent,title}=posters[theme];
    return [
      `b ${x} ${y} ${z} ${w+.7} .82 ${h+.7} .26 ${back}`,
      `b ${x} ${y+1} ${z} ${w} .69 ${h} .25 ${paper}`,
      `b ${x} ${y+1.5} ${z-h*.62} ${w*.89} .68 ${h*.2} .24 ${back}`,
      `l ${x-w*.82} ${y+1.85} ${z-h*.28} ${x+w*.7} ${y+1.85} ${z+h*.56} ${Math.min(w,h)*.11} ${accent}`,
      `e ${x+w*.3} ${y+1.8} ${z+h*.32} ${w*.3} .67 ${Math.min(w,h)*.28} ${ink}`,
      ...(showTitle?lettering(title,x-w*.1,y+2.3,z-h*.56,Math.max(1,Math.min(w*.105,h*.081)),ink):[]),
    ];
  }

  const fortScale=1.73, entranceY=13;
  const roofBall=[
    "b 0 -5.5 45.3 6.8 7.5 1.35 .37 steel","b -1 -6 46.8 5.9 6.6 .65 .26 ice",
    "l 0 -4.5 46 0 -4.5 57 .65 steel","e 0 -4.5 53.1 4 4 4 ice",
    "v -1.9 -1.6 54.6 1.2 1 1.3 foam","v 2.5 -2.6 53.8 1.1 .95 1.15 lil",
    "v -3.7 -3.2 52.5 .95 1 1.1 sea","v .8 -1.2 51.75 1.4 .89 1.05 sky","v .2 -4.2 56.5 1.1 .95 .9 foam",
  ];
  const plazaStairs=Array.from({length:13},(_,i)=>{
    const y=-21+3.35*i,z=1.3+i*1.25,w=18.25+i*.21;
    return [
      `b 0 ${y} ${z-.79} ${w-.03} 1.73 .83 .2 berry`,
      `b 0 ${y} ${z} ${w} 1.76 .64 .24 red`,
      `b 0 ${y-1.25} ${z+.41} ${w-.33} .72 .59 .18 berry`,
    ];
  }).flat();

  function masonryWindows(w,d,levels,y=0) {
    return levels.flatMap((z,i)=>[
      ...[-.66,-.22,.22,.66].flatMap(k=>[-1,1].map(s=>
        `b ${w*k} ${y+s*(d+.2)} ${z} 1.27 .76 1.55 .23 ${i%3===1?"steel":"deep"}`)),
      ...[-.62,0,.62].flatMap(k=>[-1,1].map(s=>
        `b ${s*(w+.25)} ${y+d*k} ${z} .74 1.21 1.46 .23 ${i%3===2?"steel":"deep"}`)),
    ]);
  }
  const fireEscape=[
    "l -7 -15.5 5 -7 -15.5 23 .9 deep","l 4 -15.5 7 4 -15.5 23 .8 slate",
    "l -7 -16 6 3 -16 12 .7 ink","l 3 -16 12 -7 -16 17 .7 ink","l -7 -16 17 3 -16 22 .7 deep",
    ...[8,13,18,23].map(z=>`b -1.5 -15.2 ${z} 6.1 1.72 .57 .25 deep`),
  ];

  function tower({w,d,podium,top,tint,light,signs=[]}) {
    const width=w*.76, depth=d*.77, setback=1.4;
    const facade=Array.from({length:Math.floor((top-podium)/5)},(_,i)=>podium+3+i*5).flatMap((z,i)=>[
      `b 0 ${depth-setback} ${z} ${width*.88} .64 1.22 .22 ${i%3===0?light:"slate"}`,
      `b 0 ${-depth-setback} ${z} ${width*.88} .73 1.27 .24 ${i%4===1?light:"slate"}`,
      `b ${width} ${-setback} ${z} .64 ${depth*.83} 1.24 .22 ${i%4===0?light:"slate"}`,
      `b ${-width} ${-setback} ${z} .64 ${depth*.83} 1.24 .22 ${i%2===0?"steel":"slate"}`,
    ]);
    return [
      `b 0 0 1.25 ${w+.4} ${d+.35} 1.25 .33 steel`,
      `b 0 0 ${(podium+2)/2} ${w} ${d} ${(podium-2)/2} .5 ${tint}`,
      `b 0 0 ${podium} ${w+.27} ${d+.3} .65 .22 slate`,
      `b 0 ${-setback} ${(top+podium)/2} ${width} ${depth} ${(top-podium)/2} .33 ${tint}`,
      ...facade,
      ...[-.51,0,.51].map(k=>`b ${width*k} ${depth-setback+.12} ${(top+podium)/2} .58 .71 ${(top-podium)/2-.6} .2 deep`),
      `b 0 ${-setback} ${top} ${width+.42} ${depth+.25} .75 .28 deep`,
      `b 0 -4 ${top+1.75} ${width*.63} ${depth*.62} 1.6 .32 slate`,
      `b ${-w*.22} ${d} 4.65 ${w*.47} .76 2.7 .22 deep`,
      `b ${w*.6} ${d} 4.65 ${w*.13} .73 2.65 .22 steel`,
      ...masonryWindows(w,d,[6,11,16].filter(z=>z<podium-2)),
      ...signs.flatMap(([x,z,sw,sh,theme,title])=>poster(x,d+.55,z,sw,sh,theme,title)),
      `b ${w+.3} 1 ${podium*.51} .69 ${d*.63} ${podium*.14} .25 deep`,
      `b ${w+1} 1 ${podium*.51} .67 ${d*.51} ${podium*.086} .25 ${light}`,
    ];
  }
  function theatre(tint,accent,theme) {
    return [
      "b 0 0 1.32 22.2 15.5 1.32 .37 slate",`b 0 0 9.7 21.3 14.5 8.3 .47 ${tint}`,
      `b -7 -6 20.6 11.8 10.25 4.1 .36 ${tint}`,"b -7 -6 25.2 12.1 10.55 .68 .22 ash",
      `b 11 -1 17.1 7.5 10.8 3.1 .43 ${tint}`,"b 10.7 -1 20.5 7.8 11.3 .62 .28 slate",
      "b 0 0 17.85 22 15.15 .8 .31 ash","b -8 -7 26.25 4 3.4 1.1 .32 deep",
      ...masonryWindows(21.4,14.6,[4.5,9.1,14.2]),...fireEscape,
      ...[-15,-9,9,15].map(x=>`e ${x} 14.9 13.55 1.48 .67 2.45 deep`),
      "b 0 15.8 8 14.7 3.2 1.1 .41 deep","b 0 17.4 8.55 14.6 3.86 .84 .28 ash",
      `b 0 21.4 8.55 14.15 .7 .8 .26 ${accent}`,
      "b 0 17.5 4.5 9.8 .72 2.65 .25 deep",
      ...[-8,-4,0,4,8].map(x=>`b ${x} 18.1 3.8 .65 .7 2.15 .22 gold`),
      ...poster(0,17.6,13.4,10.4,3.7,theme,false),
      ...lettering(posters[theme].title,0,20,13.3,1.06,"iv"),
      "b 19.2 17.4 16.1 1.05 3.7 7.24 .31 deep",
      `b 20.1 17.4 16.1 .74 3.18 6.7 .32 ${accent}`,
      "b 20.75 17.7 18.2 .67 2.24 .68 .21 iv","b 20.75 17.7 15.8 .67 1.82 .67 .21 ash",
      "b -21.55 3 14 .78 5.25 3.15 .22 deep",`b -22.4 3 14 .7 4.45 2.65 .24 ${accent}`,
      "b -22.95 3 14.25 .61 3.45 .67 .2 iv","b -22.98 4 12.77 .64 2.28 .54 .14 gold",
    ];
  }
  const screenHouse=[
    "b -3 0 2.15 27.6 17.7 2.15 .46 deep","b -11 -2 20 17.3 16.2 17.1 .44 slate",
    "t 7 0 3 30 18.7 17.8 .94 deep","t 7 0 31 2.15 19.1 18.1 .95 steel",
    "b -14 -6 37 11.5 10.1 .91 .32 steel","b -14 -8 39.1 4.1 4.2 1.8 .31 slate",
    ...[9,14,20,26,32].map(z=>`b -28.3 -3 ${z} .65 13.7 1.16 .21 steel`),
    ...poster(-9,14.8,22.15,16.1,9.3,1),
    ...poster(13,15.45,18.75,10.9,12.65,3),
    "b 25.1 -.25 18.6 .91 12.3 10.95 .31 deep","b 26.05 -.25 18.6 .7 11.5 10.15 .27 plum",
    "e 26.5 -2.4 21.2 .66 4.15 4.45 lil","l 26.7 -9 11.7 26.7 8 26.25 .72 ice",
    "b 0 17.1 5.1 21.4 .76 2.05 .25 ink","b 0 18 7.65 23.1 1.15 .81 .26 sea",
  ];
  const stoneTower=[
    "b 0 0 1.2 19.5 16.5 1.2 .44 slate","b 0 0 13.4 19.2 16.1 11.3 .51 tan",
    "b 0 -2.2 34.5 14.2 13.7 13 .41 ash","b 0 -2.2 46.7 14.6 14.1 .73 .21 iv",
    "b 0 -1 51.4 10.8 9.5 4.2 .34 tan","b 0 -1 56 9.75 8.45 .64 .24 iv",
    "b 0 -1 58.4 6.8 6.3 1.95 .32 slate","b 1 -1 60.6 3.4 3.65 .86 .2 ice",
    ...masonryWindows(19.2,16.1,[6,12,18,23]),...masonryWindows(14.2,13.7,[27,33,38,43],-2.2),
    "b 0 -2.2 26.05 14.67 14.2 .74 .21 tan","b 0 0 24.95 19.6 16.5 .72 .27 iv",
    ...[-11,-5,5,11].map(x=>`l ${x} 11.9 27 ${x} 11.9 46 .68 iv`),
    "e 0 17.15 6.1 5.9 .95 5.3 deep","b 0 18.25 11.85 9.5 .98 1.25 .27 wood",
  ];
  const glassTower=[
    "b 0 0 6.15 18.5 16.3 6.15 .53 deep","b 0 .7 13.15 16.7 14.8 .72 .25 steel",
    "t 0 -1 12 44 13.5 9.7 1.02 slate","b 0 -1 34 9.4 11.75 20.9 .38 steel",
    "b -5 -2 42 3.7 10.45 15.5 .33 sky","b 4 -1.4 44 1.2 11.3 15.1 .27 ice",
    ...Array.from({length:14},(_,i)=>{
      const z=13+i*3.3,r=13.5-(z-12)*3.8/44;
      return [`b 0 ${r-.45} ${z} ${r*.74} .76 .65 .19 ${i%3===1?"ice":"deep"}`,
        `b ${r*.91} -.9 ${z} .67 ${r*.56} .66 .21 ${i%3===1?"ice":"sky"}`];
    }).flat(),
    "b 0 -1.1 57.3 9.65 9.35 .88 .29 deep","b -4.5 -2.6 59.9 3.75 4.15 2.12 .35 steel",
  ];
  const seventhCorner=[
    "b -1 -6 1.1 32.5 27.75 1.1 .45 slate","b -1 -5 9.55 32 27 8.45 .44 deep",
    "b -1 -5 17.85 32.5 27.55 .8 .3 steel","b 16 -17 22.2 14.5 13.7 4.55 .49 slate",
    "b 16 -17 26.85 14.95 14.1 .7 .27 ash","b 18 -21 28.4 9 5.5 1.16 .36 steel",
    "t 20 9 2.2 14.2 11.5 10.7 .94 sky","t 20 9 6 2.4 11.85 11.6 .94 steel",
    "t 20 9 16.25 1.45 11 11 .94 slate",
    ...[-25,-15,-5,5,15,25].flatMap(x=>[
      `b ${x} -32.45 5.25 3.8 .81 3.3 .23 ${x<0?"steel":"tan"}`,
      `b ${x} -32.45 13.35 3.85 .79 2.02 .24 sky`,
    ]),
    ...[-25,-16,-7,2,11,18].flatMap(y=>[
      `b -33.35 ${y} 5.35 .81 3.65 3.34 .29 ice`,
      `b -33.35 ${y} 13.25 .78 3.45 2 .24 slate`,
    ]),
    "b -33.75 -6 8.55 1 19.9 .79 .26 slate","b -34.52 -6 8.65 .4 19.2 .72 .24 tan",
    "b -1 -33.15 9.43 31.2 1.1 1.16 .28 berry",
    "b -16.5 1.5 35.15 16.75 20.15 17.2 .43 slate","t -17 5 17.85 34.85 17.6 16.85 .94 sky",
    ...[21,25,30,34,39,43,48].flatMap((z,i)=>[
      `t -17 5 ${z} 1.35 ${17.7-i*.12} ${17.7-i*.12} .94 ${i%3===1?"steel":"deep"}`,
      `b -16.5 -18.85 ${z} 16.45 .79 1.55 .23 ${i%3===1?"sky":"deep"}`,
      `b -33.45 -.4 ${z} .78 17.65 1.49 .23 ${i%3===2?"steel":"deep"}`,
    ]),
    ...[-29,-22,-15,-8,-1].map(x=>`b ${x} -19.4 35.7 .78 .91 16.1 .22 steel`),
    ...[-15,-7,1,9,17].map(y=>`b -34.06 ${y} 35.7 .83 .8 16.1 .22 steel`),
    "b -16.5 1.5 52.65 17.15 20.48 .97 .3 steel","t -17 5 52.8 1.14 17.2 17.1 .94 slate",
    "b -15 -1.75 55.28 11.35 9.17 1.85 .28 deep","b -15 -1.8 57.1 11.58 9.4 .7 .27 steel",
    "b -31.3 -7.5 32.7 2.04 3.05 8.2 .3 deep","b -33.68 -7.5 31.7 .73 2.14 6.4 .21 tan",
  ];
  const broadwayCorner=[
    "b 0 -2 1.05 29 22 1.05 .42 deep","b -3 -1.8 7.4 26 21.3 6.3 .42 tan",
    "b -9 -3.9 13.95 19.8 17.9 .78 .29 ash","b -8 -6.6 17.35 20.4 16.8 3.2 .34 slate",
    "b -6 -25 7.45 20.5 9.9 6.35 .4 wood","b -6 -25 14.15 20.9 10 .79 .27 ash",
    "b -3 -7 27.05 25.25 16.7 8.65 .37 deep","b 3 -8 32.7 21.4 16.35 8.9 .34 slate",
    "b 7 -7 40.6 17.1 14.6 7.2 .38 steel","b 7 -7 47.75 17.4 14.95 .65 .27 deep",
    "b 10 -7.7 49.15 13.05 11.55 1.41 .38 slate","b 10 -7.7 50.95 13.4 11.88 .74 .27 deep",
    "b 15.6 -8.8 52.35 6.7 6.1 1.12 .25 steel","b 9.55 4.2 49.04 11.68 .88 1.08 .26 steel",
    "b 23.39 -5.3 49.04 .75 7.78 1.08 .26 sky",
    ...[22,26.5,31,35.5,40,44.5].flatMap((z,i)=>{
      const lower=i<4, streetFace=lower?10.12:i===4?8.67:7.98, sideFace=i===0?22.65:24.55;
      return [
        `b ${lower?-3:7} ${streetFace} ${z} ${lower?24.15:16.45} .88 1.58 .25 deep`,
        `b ${sideFace} -7 ${z} .82 13.95 1.51 .24 deep`,
        ...(lower?[-19,-12,-5,2,9,16]:[-4,3,10,17]).map((x,j)=>
          `b ${x} ${streetFace+.68} ${z} 2.15 .71 1.25 .27 ${(i+j)%3===1?"ice":"steel"}`),
        ...[-15,-8,-1,6].map((y,j)=>
          `b ${sideFace+.62} ${y} ${z} .74 2.22 1.22 .27 ${(i+j)%3===1?"steel":"sky"}`),
      ];
    }),
    ...[-23,-17,-11,-5,1].map(x=>`b ${x} 19.58 4.83 2.48 .76 3.6 .23 deep`),
    ...[-17,-10,-3,4,11].map(y=>`b 23.45 ${y} 4.83 .78 2.7 3.15 .26 steel`),
    "b -12 20.45 8.65 15.2 1.97 .86 .23 ash","b -12 22.3 8.65 15.4 .68 .78 .24 tan",
    "b -12 19.8 10.92 14.75 .88 1.04 .2 wood","b -8 -9 21.15 7.1 5.1 1.18 .29 ash",
    "t 17 7 1.9 17.6 11.8 11.65 1.02 steel","t 17 7 3.2 5.7 12.05 12 .99 ice",
    "t 17 7 9.1 11.45 12.45 12.55 .98 plum","t 17 7 19.85 1.55 12.75 12.6 .98 slate",
    "l 28.6 5.7 12.2 26 14.3 16.65 .81 lil","l 26 14.3 16.65 20.3 18.6 14.5 .81 lil",
    "l 27.05 13.9 5.4 27.05 13.9 8.7 .64 deep","l 24.6 15.8 5.4 24.6 15.8 8.7 .64 deep",
  ];
  const hotel=[
    "b 0 0 1 23.3 18 1 .34 slate","b 0 0 14.1 22.75 17.1 12.9 .4 tan",
    "b 0 -1.95 29 19.4 14.3 5.8 .34 ash","b 0 -2.5 35 20 14.6 .7 .26 iv",
    "b 0 -3 37.32 10.5 8.2 1.8 .3 slate","b 7 -5 39.5 2.65 3.3 1 .26 steel",
    ...masonryWindows(22.75,17.1,[6.5,12.7,19.3,24]),...masonryWindows(19.4,14.3,[30],-1.95),
    "b 0 18.08 9.8 11.85 .78 2.78 .25 deep",...lettering("HOTEL",0,19,9.8,1.17,"iv"),
    "b 0 18.31 6.38 13.35 2.5 .76 .26 gold","b 0 18.7 3.7 8.9 .75 2.32 .23 deep",
    ...[-7.4,-2.4,2.4,7.4].map(x=>`b ${x} 19.13 3.5 .65 .73 2.26 .23 steel`),
    "b -23.26 3.9 13.8 .73 4.95 4.65 .27 berry","b -23.9 3.9 13.8 .6 4.3 .61 .2 gold",
  ];
  function joinedShops(depth) {
    return [-20,0,19].flatMap((x,i)=>{
      const w=[9.6,11.1,9.1][i], top=[20,27,23][i], wall=["wood","tan","clay"][i];
      return [
        `b ${x} 0 ${top/2} ${w} ${depth} ${top/2} .33 ${wall}`,
        `b ${x} 0 ${top+.65} ${w+.55} ${depth+.55} .67 .22 slate`,
        `b ${x+2} ${-depth+4} ${top+2.42} 3.4 3.1 1.55 .25 deep`,
        ...[6,12,18].flatMap(z=>[-4,0,4].flatMap(k=>[-1,1].map(s=>
          `b ${x+k} ${s*(depth+.18)} ${z} 1.28 .76 1.66 .22 ${i===2?"steel":"deep"}`))),
        ...[-5,0,5].flatMap(y=>[7,14,19].map(z=>
          `b ${x+(i===0?-w:w)} ${y} ${z} .68 1.05 1.43 .21 deep`)),
        `b ${x} ${depth+.73} 7.8 ${w*.88} 1.06 .73 .21 ${i===1?"berry":"sea"}`,
        `b ${x} ${-depth-.18} 8.15 ${w*.91} .66 .72 .22 ash`,
      ];
    });
  }
  const eastAt=points=>points.map(p=>field([...p,heading+90]));
  const westAt=points=>points.map(p=>field([...p,heading-90]));

  registerRegionalField({
    country:"usa",id:36,key:"new-york",place:"ニューヨーク州",name:"タイムズスクエアの広告塔",
    site:"マンハッタン、42丁目から47丁目のタイムズスクエア",
    landmark:"ワン・タイムズ・スクエア",
    description:"七番街を斜めに横切るブロードウェイに、蝶ネクタイの両端のような広場が開く。42丁目と43丁目の間では、曲面ガラスのビルと円筒形の看板を持つ商業棟が、屋上に球を載せた細身の広告塔を挟む。花崗岩の長椅子と劇場のひさしをたどると、ダフィー広場の赤い階段が見える。",
    sources:[
      ["ニューヨーク市・タイムズスクエアの歩行者広場","https://www.nyc.gov/site/cecm/permitting/times-square.page"],
      ["ニューヨーク市交通局・七番街とブロードウェイの平面図","https://www.nyc.gov/html/dot/downloads/pdf/plaza/mn-times-square-plaza.pdf#page=1"],
      ["スノヘッタ・歩行者広場と花崗岩の長椅子","https://www.snohetta.com/projects/times-square"],
      ["タイムズスクエア・アライアンス・ダフィー広場のTKTS","https://www.timessquarenyc.org/entertainment/tkts-times-square"],
      ["ワン・タイムズ・スクエア・屋上のニューイヤーズ・イブ・ボール","https://onetimessquare.com/new-years-eve-ball"],
      ["ワン・タイムズ・スクエア・展望デッキと展示施設","https://onetimessquare.com/press-release/one-times-square-launches-times-travel"],
      ["SNA Displays・塔の東面と七番街側の広告面","https://snadisplays.com/projects/one-times-square/"],
      ["FXCollaborative・七番街側の曲面ガラス棟と1階平面図","https://www.fxcollaborative.com/projects/46/3-times-square/"],
      ["ニューヨーク市・42丁目とブロードウェイの商業棟","https://www.nyc.gov/html/om/html/98a/pr169-98.html"],
      ["Nasdaq・43丁目とブロードウェイのマーケットサイト","https://www.nasdaq.com/marketsite/welcome-to-times-square"],
    ],
    fortScale,
    build(art,kit) {
      const model=buildJapanField(art,kit,this), stamp=model.drawEnemyFort;
      const setback=entranceY*fortScale;
      model.drawEnemyFort=(ctx,x,y,scale)=>stamp(ctx,x+setback*sin*scale,y-setback*cos*art.camera.pitch*scale,scale);
      return model;
    },
    fort:[
      "b 0 -2.5 1.75 11.9 13.7 1.75 .45 ash","b 0 -2.75 5.65 11.25 12.7 3.9 .51 steel",
      "b 1 -4.5 22.9 9.25 10.1 17.6 .52 deep","b 1 -5 39.45 8.55 9.5 5.1 .39 slate",
      ...[11,15,19,23,27,31,35,39,42].flatMap(z=>[
        `b 10.45 -4.5 ${z} .7 9.3 .87 .24 steel`,`b -8.45 -4.1 ${z} .7 8.85 .67 .2 steel`,
      ]),
      "b 1 -4.5 43.5 9.85 10.85 1 .34 ice","b 1 -4.5 44.55 9.7 10.65 .59 .22 deep",
      ...poster(1,5.9,22.3,8.45,11.9,1),...poster(1,5.1,36.2,7.8,3.42,3,false),
      "b 10.4 -4.2 23.6 1.04 7.95 14.05 .32 deep","b 11.5 -4.2 23.6 .74 7.25 13.4 .25 sky",
      "l 12.1 -10.5 14 12.1 2 29.7 1.18 sea","e 12.2 -.9 27.2 .77 2.8 3.75 foam",
      "b -8.7 -5 19.2 1.13 8.45 10.9 .38 deep","b -9.6 -5 19.2 .73 7.95 10.25 .25 sky",
      "b -10.35 -4.8 13.6 .68 7.25 2.3 .28 plum","l -10.55 -11 13.8 -10.55 .9 26.05 1.35 sea",
      "e -10.55 -2.6 22.05 .79 2.95 3.25 foam","b 0 -2.6 8.2 11.7 13.3 .67 .27 ink",
      "b 0 10.45 4.45 6.5 .75 2.9 .21 deep","b 0 10.99 6.95 7.65 .66 .66 .25 ice",
      "b 0 11.25 2.7 2.4 .64 1.36 .22 sky","b 0 12 .51 7.9 1.4 .55 .2 ash",
      ...roofBall,
    ],
    terrain:{
      type:"town",base:"land",path:"stone",
      walkableMaterials:["ground","blockPaving","sidewalkPaving","warmPaving","broadwayPaving","pavingBorder",
        "avenue","street","crossing","amberMark","roadMark","servicePaving","promenadePaving","granitePaving"],
      colors:{
        ground:"#7c7b8a",plant:"#68776a",rock:"#656476",water:"#60798b",sky:"#919bab",
        blockPaving:"#797786",sidewalkPaving:"#a29eaa",warmPaving:"#b5a7a1",broadwayPaving:"#a1acb7",
        pavingBorder:"#808c9b",avenue:"#54596a",street:"#686979",crossing:"#eee7d8",
        amberMark:"#c3a96e",roadMark:"#9396a3",servicePaving:"#8d8994",promenadePaving:"#aaa19a",granitePaving:"#c2b9b1",
      },
      features:[
        area("blockPaving",[[-500,-311],[-150,-317],[48,-291],[240,-255],[539,-236],[770,-250],[1035,-242],
          [1400,-253],[1550,-895],[-530,-923]],16),
        area("blockPaving",[[-456,272],[-136,278],[113,267],[330,286],[460,302],[607,351],[749,365],
          [936,434],[1152,528],[1370,532],[1510,963],[-490,913]],17),
        area("blockPaving",rect(-34,96,seventh+40,278),5),
        area("blockPaving",[[-34,broadway(-34)-37],[96,broadway(96)-37],[96,-309],[-34,-317]],5),
        area("sidewalkPaving",rect(-31,94,188,202),4),
        ...[[[-203,-604],[-69,-603],[-69,-491],[-194,-495]],[[134,-618],[253,-613],[254,-520],[139,-515]],
          [[291,-595],[410,-593],[414,-469],[301,-478]],[[610,-603],[745,-605],[744,-518],[610,-509]],
          [[784,-609],[912,-609],[905,-524],[789,-535]],[[946,-571],[1058,-575],[1061,-491],[946,-487]],
          [[146,458],[230,455],[250,556],[159,559]],[[288,457],[410,483],[405,574],[298,562]],
          [[609,478],[657,483],[736,571],[638,612],[603,559]],[[784,486],[899,488],[908,595],[794,580]],
          [[948,464],[984,488],[1068,523],[1055,599],[969,582]]].map(points=>area("servicePaving",points,7)),
        ...outerStreets.map(points=>line("sidewalkPaving",points,26,4)),
        ...outerStreets.map(points=>line("street",points,14.8,3)),
        ...passages.map(points=>line("street",points,7.5,3)),
        line("sidewalkPaving",avenue,41,5),line("sidewalkPaving",diagonal,38,5),
        area("promenadePaving",[[135,127],[246,128],[250,247],[203,258],[133,254]],7),
        area("promenadePaving",[[289,126],[403,128],[403,249],[289,263]],7),
        area("promenadePaving",[[131,-244],[247,-244],[249,-192],[207,-174],[168,-180],[131,-208]],7),
        area("promenadePaving",[[289,-236],[402,-235],[405,-181],[358,-157],[289,-164]],7),
        area("promenadePaving",[[449,-233],[521,-230],[568,-222],[568,24],[488,26],[449,10]],7),
        area("promenadePaving",[[614,-238],[741,-242],[741,25],[668,22],[615,10]],7),
        area("promenadePaving",[[787,-236],[905,-233],[905,20],[844,25],[787,11]],7),
        area("warmPaving",[[-26,16],[209,17],[220,50],[106,52],[-25,48]],4),
        area("sidewalkPaving",[[-33,-138],[31,-144],[98,-125],[103,-37],[49,-24],[22,12],[-25,16]],7),
        line("sidewalkPaving",[[131,-242],[252,-230],[422,-227],[577,-229],[750,-235],[913,-227],[1080,-230]],17,4),
        line("sidewalkPaving",[[133,245],[257,252],[402,252],[545,261],[595,279],[672,337],[746,351],[917,411]],16,4),
        ...[
          [[452,-229],[457,-186],[470,-148],[499,-106],[530,-69],[552,-34],[569,25]],
          [[618,-229],[624,-185],[646,-146],[682,-105],[713,-66],[735,-19],[744,25]],
          [[790,-232],[801,-189],[821,-146],[847,-105],[877,-64],[896,-25],[903,24]],
        ].flatMap(points=>[
          line("sidewalkPaving",points,28,4),line("granitePaving",points,18,4),
          line("pavingBorder",points.map(([u,v])=>[u-14,v+13]),2.9,2),
        ]),
        ...plazas,
        line("pavingBorder",[[-24,seventh+40],[91,seventh+40]],2.9,2),
        line("pavingBorder",[[-24,broadway(-24)-38],[91,broadway(91)-38]],2.9,2),
        area("broadwayPaving",[[433,98],[450,91],[518,116],[574,163],[569,190],[535,163],[477,135],[428,115]],7),
        area("warmPaving",[[288,-44],[386,38],[409,48],[420,65],[391,69],[366,49],[282,-18]],4),
        area("broadwayPaving",[[612,181],[656,204],[685,230],[715,242],[745,277],[746,335],[695,324],[656,285],[614,244]],8),
        ...[[-30,94],[130,251],[286,403],[449,573],[613,745],[784,901]].map(([a,b])=>
          line("granitePaving",[[a,broadway(a)],[b,broadway(b)]],22,4)),
        line("pavingBorder",[[620,229],[663,255],[700,285],[738,313]],3.3,2),
        ...[[-28,90],[130,251],[286,403],[449,573],[613,745],[784,901]].map(([a,b])=>
          line("pavingBorder",[[a,broadway(a)-22],[b,broadway(b)-22]],2.7,2)),
        ...[[136,250], [292,402],[450,567],[615,741],[788,905]].map(([a,b],i)=>
          line("pavingBorder",[[a,i<2?236:-209],[b,i<2?236:-209]],2.75,2)),
        line("avenue",avenue,30,4),
        line("street",[[-396,broadway(-396)],[-59,broadway(-59)]],16,4),
        line("street",[[902,broadway(902)],[1420,broadway(1420)]],16,4),
        ...crossStreets.map((points,i)=>line("sidewalkPaving",points,i===1?25:21,4)),
        ...crossStreets.map((points,i)=>line("street",points,i===1?15.8:13.6,3)),
        ...avenueMarks,...plazaCrossings,...sideCrossings,
        area("warmPaving",[[48,-33],[93,-37],[106,-22],[106,20],[87,30],[50,28]],5),
        line("sidewalkPaving",[[66,0],[103,0]],7,3),
      ],
    },
    props:[
      {label:"七番街の3タイムズ・スクエア",at:[field([-3,144,1.39,heading-90])],parts:seventhCorner},
      {label:"ブロードウェイの4タイムズ・スクエア",at:[field([15,-144,1.04,broadwayFront])],parts:broadwayCorner},
      {label:"ブロードウェイ沿いの商業棟",at:eastAt([[61,-220,1.03]]),
        parts:tower({w:24,d:14,podium:17,top:32,tint:"slate",light:"steel",signs:[[0,13.5,20,3.6,3,false]]})},
      {label:"ダフィー広場の赤い階段とTKTS",at:[field([706,297,1.41,heading-55])],parts:[
        "b 0 9 .91 19.1 15 .91 .34 slate","b 0 13.25 3.7 16.9 10.55 3.45 .49 steel",
        "e 0 18 5.2 13.9 5.27 3.8 steel","b 0 21.1 6 16.45 2.28 5.4 .46 slate",
        "b 0 23 5.3 15.5 .84 2.65 .25 deep",
        ...[-12.2,-6.1,0,6.1,12.2].map(x=>`b ${x} 23.7 4.92 2.32 .63 1.47 .22 ice`),
        "b 0 22.75 10.15 16.25 1.09 2.67 .26 berry",
        ...lettering("TKTS",0,23.8,10.1,1.02,"foam"),
        ...plazaStairs,
        "b 0 22.6 16.45 20.95 2.48 .68 .27 red",
        "a 18 -22 1 20.8 24.8 15.9 .83 berry",
      ]},
      {label:"広場の花崗岩の長椅子",at:[[176,-211,1.13,walkAngle],[219,-199,.91,walkAngle],[355,-229,1.05,heading+90],
        [507,232,1.08,heading+90],[567,253,.98,heading+90],[642,278,1.17,walkAngle],[752,330,.98,walkAngle],
        [824,340,1.14,walkAngle],[864,363,.98,walkAngle]].map(field),parts:[
        "b -1.2 0 2.35 15.7 2.85 2.35 .36 slate","b -.6 0 4.25 16.55 3.22 .74 .25 ash",
        "b 14 0 3.3 3.1 2.85 1.55 .42 slate",
      ]},
      {label:"街角の地下鉄入口",at:[[132,-234,.94,heading],[95,241,.94,heading+180],
        [444,-243,.98,heading],[746,344,.94,heading-90],[907,-256,.88,heading]].map(field),parts:[
        "b 0 0 .55 9.1 13.2 .55 .27 deep","b 0 -12.4 1.35 9.3 .84 1.35 .27 steel",
        ...[-1,1].flatMap(s=>[
          `b ${s*8.85} 0 1.65 .76 13.2 1.65 .25 ash`,`l ${s*8.78} -11 4.2 ${s*8.78} 12.3 4.85 .62 moss`,
          `l ${s*8.7} 11.5 1 ${s*8.7} 11.5 10.6 .94 deep`,`e ${s*8.7} 11.5 10.65 1.65 1.65 1.75 lime`,
        ]),
        ...[5.8,8.4,11.4].map((y,i)=>`b 0 ${y} ${.8+i*.26} 7.8 1.4 .57 .18 ${i%2?"slate":"steel"}`),
      ]},
      {label:"角を包む広告ビル",at:eastAt([[159,-239,1.21],[369,-277,1.25],[708,-279,1.3],[875,-279,1.28],[1143,-287,1.18]]),
        parts:screenHouse},
      {label:"縦長広告のある商業棟",at:eastAt([[223,-241,1.21],[545,-273,1.35],[662,-276,1.1],[1001,-276,1.26]]),
        parts:tower({w:23,d:21,podium:23,top:42,tint:"deep",light:"sky",signs:[[0,16,19.1,7.1,2],[.1,30.65,9.2,6.3,0]]})},
      {label:"セットバックのある石造塔",at:eastAt([[337,-324,1.37],[522,-357,1.52],[849,-358,1.5],[1129,-351,1.36]]),
        parts:stoneTower},
      {label:"窓面が細く絞られるガラス高層",at:eastAt([[453,-380,1.61],[631,-371,1.62],
        [930,-380,1.73],[1072,-468,1.61]]),parts:glassTower},
      {label:"角のホテル",at:[[-116,147,1.1,heading-90],[397,363,1.13,heading],
        [784,-288,1.22,heading+90],[1042,391,1.16,heading]].map(field),parts:hotel},
      {label:"背の低い隣接店舗",at:[
        ...eastAt([[-98,-42,1.03],[201,-352,.96],[319,-263,.97],[482,-263,1.07],[602,-321,1.04],[818,-263,.98],
          [1034,-325,1.11],[1121,-386,1.1],[1198,-276,.96]]),
        ...westAt([[21,267,.96],[153,274,.98],[325,306,.97],[465,316,1.03],[520,347,1.02],[618,378,1.11],
          [770,391,.96],[824,415,1.10],[995,448,1.02],[1130,501,1.06],[-143,60,1.13],[-141,-97,1.07]]),
      ],parts:joinedShops(15.6)},
      {label:"裏通りの事務所棟",at:[
        ...eastAt([[-156,-510,1.17],[-67,-554,1.05],[62,-480,1.23],[149,-522,1.19],[227,-493,1.14],
          [354,-496,1.31],[430,-493,1.12],[572,-481,1.22],[652,-522,1.25],[725,-503,1.16],[805,-479,1.2],
          [877,-498,1.25],[961,-475,1.24],[1162,-497,1.28]]),
      ],parts:tower({w:27,d:24,podium:21,top:44,tint:"slate",light:"steel"})},
      {label:"裏路地の古い商店街",at:westAt([[-135,476,1.04],[-55,470,1.13],[40,471,1.03],[180,478,1.06],
        [213,360,.99],[327,360,.94],[343,459,1.08],[483,359,1.02],[497,468,1.05],[551,468,.93],
        [653,486,1.11],[835,492,1.12],[962,512,1.09],[1108,535,1.16]]),
        parts:joinedShops(16.8)},
      {label:"42丁目と44丁目の劇場マーキー",at:[[22,221,1.16,heading],[223,304,1.21,heading],
        [376,307,1.22,heading],[540,307,1.22,heading],[706,-349,1.15,heading],[1024,394,1.12,heading]].map(field),
        parts:theatre("tan","berry",1)},
      {label:"横丁の夜公演ポスター",at:[[221,-344,1.19,heading],[371,-368,1.13,heading],[531,-341,1.18,heading],
        [622,389,1.14,heading],[866,401,1.19,heading],[955,420,1.11,heading]].map(field),
        parts:theatre("wood","sea",2)},
      {label:"レストランの縦看板",at:[
        ...eastAt([[84,-251,.83],[291,-249,.9],[407,-237,.85],[570,-254,.9],[726,-245,.85],[917,-238,.85]]),
        ...westAt([[145,285,.97],[308,275,.94],[430,298,.98],[580,285,.89],[772,375,.89]]),
      ],parts:[
        "b 0 0 .65 4.1 3.7 .65 .22 slate","l 0 0 0 0 0 13.8 1.2 ink","b 0 .55 11.3 2.6 1.1 5.45 .41 deep",
        "b 0 1.51 11.3 2.12 .75 4.9 .32 berry","l 0 2.15 8.35 0 2.15 14.3 .6 gold","b 0 1.9 17.3 2.45 .86 .55 .23 ash",
      ]},
      {label:"交差点の信号",at:[[103,-222,.97,heading],[143,223,.98,heading],[250,-227,.98,heading+90],
        [283,226,.99,heading-90],[407,230,1.12,heading],[445,-222,.98,heading+90],
        [612,228,.98,heading],[746,-218,.98,heading+90],[783,342,.99,heading],
        [914,-215,.96,heading+90],[949,386,1.1,heading]].map(field),parts:[
        "b 0 0 .6 2.15 1.9 .6 .24 ash","l 0 0 0 0 0 17.5 .85 deep","l 0 0 17 -5.9 0 17 .72 deep",
        "b -5.2 .1 14.9 1.65 .85 2.45 .27 gold","e -5.2 .75 16 .72 .68 .7 berry","e -5.2 .75 13.6 .72 .68 .7 lime",
      ]},
    ],
  });
})();
