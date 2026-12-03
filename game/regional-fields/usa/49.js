"use strict";
function createFruitaTerrain() {
  // 玄関段前を基準にした3DEP標高差と、FRUI 1:24,000地質図の表層単元。
  const surveys={
    east:{grid:[84,-154,15,24], z:[
      [-4,-4,-4,-5,-5,-7,-5,8,16,30,39,48,57,57,56,55,55,54,54],
      [-4,-4,-5,-5,-6,-5,1,7,16,32,42,52,57,57,57,57,56,56,56],
      [-6,-4,-3,-4,-3,-1,0,9,19,35,43,52,57,58,58,57,57,57,57],
      [-3,-3,-3,-3,-2,0,7,15,22,37,44,52,58,59,59,58,58,59,58],
      [-2,-2,-2,-2,-1,0,7,16,25,38,45,52,59,59,60,61,62,63,66],
      [-2,-1,-1,-1,-1,1,3,11,24,40,45,51,55,59,61,66,68,71,74],
      [-1,-1,-1,-1,0,1,6,16,22,40,47,55,63,65,67,67,70,74,83],
      [-1,-1,-1,0,0,2,4,15,22,33,43,50,58,66,72,73,74,79,86],
      [0,0,0,0,1,6,13,16,25,39,42,47,53,59,68,75,81,84,88],
      [0,1,2,4,8,17,22,27,30,44,47,53,59,64,70,77,87,91,91],
      [1,2,7,11,16,24,30,39,50,55,60,62,65,70,76,84,91,92,91],
      [2,3,10,20,23,30,35,39,52,60,64,70,75,79,84,89,91,92,94],
      [4,5,9,16,31,38,42,46,55,63,71,80,85,90,92,92,93,93,97],
      [8,15,16,31,42,48,55,61,65,71,77,87,93,93,93,93,94,99,115],
      [15,26,36,45,45,54,67,74,77,82,88,93,92,92,90,94,103,121,159],
      [24,30,40,46,56,69,73,77,86,92,91,89,86,87,92,99,133,153,156],
      [34,38,46,53,62,73,73,76,82,82,82,81,85,93,100,129,146,145,136],
      [38,37,41,49,51,57,62,72,75,76,76,81,88,96,106,147,148,126,110],
    ], materials:[
      "aaaaaapppooosssssss",
      "aaaaaappoooosssssss",
      "aaaaapppoooosssssss",
      "aaaaappppooosssssss",
      "aaaaappppooosssssss",
      "aaaaaapppoooossssss",
      "aaaaaapppoooossssss",
      "aaaaaapppooooosssss",
      "aaaaappppoooooossss",
      "aaappppppoooooooooo",
      "aappppppooooooooooo",
      "amppppppoooooooooow",
      "ampppppooooooooooww",
      "mmppppoooooooooooww",
      "mppppooooooooooowww",
      "mpppooooooooooowwww",
      "ppppooooooossswwwww",
      "pppppooooossswwwwww",
    ]},
    west:{grid:[-268,-234,16,22], z:[
      [56,50,46,42,40,36,30,28,25,23,20,16,19,19,20,16,8,5,0,-2],
      [64,60,55,50,45,42,41,41,40,37,34,31,31,30,27,20,13,6,0,-2],
      [74,70,65,59,55,52,51,49,48,46,42,39,37,33,28,21,15,9,1,-2],
      [75,70,65,60,55,50,46,42,39,37,35,33,29,26,25,24,21,17,9,3],
      [68,62,58,57,52,45,40,36,32,29,29,28,25,23,21,19,16,14,11,5],
      [62,57,53,51,46,42,37,31,28,25,21,20,18,15,13,9,7,6,4,1],
      [57,53,49,45,43,40,34,28,24,23,20,17,15,12,8,4,1,-2,-4,-3],
      [54,50,46,41,40,40,37,35,28,20,13,8,8,8,6,4,1,-3,-4,-5],
      [47,44,44,41,35,33,31,29,24,17,11,5,4,3,2,-3,-3,-2,-3,-3],
      [46,40,35,32,28,29,24,22,20,18,13,6,2,0,-2,-2,-1,-1,-2,-2],
      [48,44,38,29,20,17,17,13,13,12,9,3,-1,-1,-1,-1,-1,-1,-1,-1],
      [45,39,32,26,20,12,8,13,11,7,5,1,0,-1,-1,0,0,0,0,0],
      [37,32,27,21,17,11,7,6,5,4,3,-1,-1,0,0,0,0,0,0,0],
      [29,24,20,17,11,7,5,4,3,3,0,0,0,0,0,0,0,0,0,0],
      [21,17,13,8,5,4,4,3,1,1,1,1,1,0,1,1,1,1,1,1],
      [16,13,7,2,1,2,1,2,2,1,1,1,1,1,1,1,1,1,1,1],
      [10,5,2,3,3,3,2,3,2,2,2,2,1,1,2,2,2,2,2,2],
      [5,2,4,4,4,4,3,3,3,3,2,2,2,2,2,3,3,3,3,3],
      [2,5,5,5,5,5,4,4,4,4,3,3,3,3,3,3,4,4,4,4],
      [6,5,5,5,6,6,5,4,4,4,4,4,4,4,5,5,5,5,5,5],
      [6,6,6,6,6,7,6,5,5,5,5,5,5,6,6,7,7,6,7,9],
      [6,6,6,7,7,7,7,7,6,6,6,6,7,7,8,8,15,16,11,13],
      [7,7,7,7,7,7,7,7,7,7,7,7,7,8,8,9,14,14,13,20],
    ], materials:[
      "vvvvvvvvvvvvvvvvaaaa",
      "vvvvvvvvvvvvvmvvvaaa",
      "vvvvvvvvvvvvvmvvvvaa",
      "ssvvvvvvvvvvvvvvvvva",
      "ssvvvvvvvvvvvvvvvvvv",
      "vvvvvvvvvvvvvvvvvvva",
      "vvvvvvvvvvvvvvvvvaaa",
      "vvvvvvvmmmmvvvvvaaaa",
      "vmmvvmmmmmmmvvaaaaaa",
      "vvvmmmvmmmmmaaaaaaaa",
      "vvvvmmmmmmmmaaaaaaaa",
      "vvvvvvmmmmmaaaaaaaaa",
      "vvvvvvvmmaaaaaaaaaaa",
      "vvvvvvaaaaaaaaaaaaaa",
      "vvvvaaaaaaaaaaaaaaaa",
      "vvvaaaaaaaaaaaaaaaaa",
      "vaaaaaaaaaaaaaaaaaaa",
      "aaaaaaaaaaaaaaaaaaaa",
      "aaaaaaaaaaaaaaaaaaaa",
      "aaaaaaaaaaaaaaaaaaaa",
      "aaaaaaaaaaaaaaaaammm",
      "aaaaaaaaaaaaaaassmmm",
      "aaaaaaaaaaaaaaasssmm",
    ]},
    north:{grid:[60,-700,14,13], z:[
      [202,200,198,203,226,235,229,198,192,187,184,177],
      [202,199,198,203,214,219,204,196,188,187,181,178],
      [180,188,199,200,205,226,200,192,187,183,177,174],
      [165,190,197,198,202,228,197,189,183,179,172,170],
      [166,186,192,197,197,195,192,187,182,174,170,168],
      [165,186,191,198,196,193,185,183,177,173,170,165],
      [168,186,191,194,193,188,182,180,177,174,171,168],
      [171,187,191,189,190,188,182,179,177,174,171,167],
      [164,188,185,185,187,185,182,180,177,155,38,31],
      [131,145,153,170,182,181,183,176,113,41,32,25],
      [91,106,116,138,147,153,173,48,41,33,28,22],
      [61,61,77,75,58,55,48,41,36,28,24,21],
      [55,54,56,54,53,48,42,36,29,24,18,15],
      [45,47,49,47,44,41,35,29,25,20,14,9],
      [40,41,44,42,40,38,31,26,22,20,14,7],
      [33,32,37,35,32,30,27,22,17,14,10,5],
      [25,26,28,29,26,24,20,18,11,8,6,5],
      [20,21,24,24,21,17,16,13,9,6,6,3],
      [10,19,19,22,19,16,15,11,8,7,5,0],
      [4,7,9,16,15,10,10,8,2,2,-1,-3],
      [0,0,1,2,6,4,3,-1,-2,-4,-6,-7],
      [-2,-2,-2,-2,-2,-2,-3,-6,-7,-7,-7,-8],
    ], materials:[
      "kkkkkkkkkkkk",
      "kkkkkkkkkkkk",
      "kkkkkkkkkkkk",
      "kkkkkkkkkkkk",
      "kkkkkkkkkkkk",
      "kkkkkkkkkkkk",
      "kkkkkkkkkkkk",
      "wkkkkkkkkkww",
      "wkkkkkkkwwww",
      "wwwwwwwwwwww",
      "wwwwwwwwwwww",
      "sswwwwwwwwww",
      "ssssswwsssss",
      "ssssssssssss",
      "ssssssssssss",
      "ssssssssssss",
      "ssssssssssss",
      "ssssssssssss",
      "sssssssssssa",
      "ssssssssssaa",
      "ssassaaaaaaa",
      "aaaaaaaaaaaa",
    ]},
  };
  const cohabTrail=[
    [980,409,0],[1066.8,445.6,14.9],[1110,393.6,26.2],
    [1121.8,320.4,39.6],[1281.1,276.2,57.9],[1305.6,278.1,62.5],
    [1293.3,308.9,71.9],[1347.9,289.6,75.8],[1371.7,295.4,78.3],
    [1314.4,384,95.7],[1370.8,389.8,101.1],[1445.8,341.6,115.7],
    [1473.5,339.7,119.4],[1478,376.3,126.8],[1534.3,347.4,136.4],
    [1533.4,395.5,146.3],[1544.8,401.3,149.2],[1561.7,382.1,153.9],
    [1567.9,403.2,159.3],[1585.5,391.7,164.4],[1595.9,343.6,168.2],
    [1610.8,357,172.2],[1691.1,274.3,180],[1738.8,262.7,185],
  ];
  const colors={
    fruitaFoot:"#a39178", fruitaBlueClay:"#998684", fruitaClay:"#ab7e69",
    fruitaRust:"#a56852", fruitaOwl:"#ba9a84", fruitaLedge:"#c3a989",
    fruitaShoulder:"#9f987d", fruitaBoulders:"#817c69", fruitaShoulderPale:"#b1a68c",
    fruitaScree:"#b09376", fruitaWingate:"#ad6e51", fruitaWingateShade:"#965c4c",
    fruitaMesaRim:"#a0928e", fruitaFarTalus:"#a9957e", fruitaFarWingate:"#a07360", fruitaFarCap:"#ad8d75",
    fruitaTrail:"#d3b793",
  };

  const clamp=(n,a,b)=>Math.max(a,Math.min(n,b));
  const mix=(a,b,t)=>a+(b-a)*t;
  const taper=n=>{const t=clamp(n,0,1); return t*t*(3-2*t);};
  function interpolate(stations,value) {
    for(let i=1;i<stations.length;i++) {
      const [x,a]=stations[i-1], [y,b]=stations[i];
      if(value<=y) return mix(a,b,clamp((value-x)/(y-x),0,1));
    }
    return stations.at(-1)[1];
  }

  function find(survey,e,s) {
    const {grid:[x,y,dx,dy],z,materials}=survey;
    const ce=clamp((e-x)/dx,0,z[0].length-1.00001), ro=clamp((s-y)/dy,0,z.length-1.00001);
    const col=Math.floor(ce), row=Math.floor(ro), a=ce-col, b=ro-row;
    return [
      mix(mix(z[row][col],z[row][col+1],a),mix(z[row+1][col],z[row+1][col+1],a),b),
      materials[Math.round(ro)][Math.round(ce)],
    ];
  }

  function cohabRise(meters) {
    const h=Math.max(0,meters-4.18);
    return Math.min(h,14)*5.1+Math.max(0,Math.min(h,43)-14)*3.15+Math.max(0,h-43)*1.85;
  }

  function trailGrade(u,v,z) {
    if(u<963 || u>1758 || v<240 || v>466) return z;
    let grade=z, nearest=24*24;
    for(let i=1;i<cohabTrail.length;i++) {
      const [a,b,h]=cohabTrail[i-1], [c,d,j]=cohabTrail[i], du=c-a, dv=d-b;
      const fraction=clamp(((u-a)*du+(v-b)*dv)/(du*du+dv*dv),0,1);
      const distance=(u-a-fraction*du)**2+(v-b-fraction*dv)**2;
      if(distance<nearest) {
        nearest=distance;
        grade=mix(h,j,fraction);
      }
    }
    return mix(z,grade,1-taper((Math.sqrt(nearest)-8)/16));
  }

  // 西の川岸と北の川岸から、崩積物が載る肩までの距離。
  const westBank=[[-360,-248],[-260,-250],[-130,-302],[59,-370],[220,-364],[382,-435],[608,-475],[860,-591]];
  const northBank=[[-340,-416],[-178,-320],[-68,-368],[67,-404],[150,-410],[228,-429],[320,-465]];

  function west(u,v,z,coarse) {
    if(u>310 || v<-980 || v>920) return;
    const margin=Math.max(v>-385 ? interpolate(westBank,v)-u : -Infinity,
      u>-365 ? interpolate(northBank,u)-v : -Infinity);
    if(margin<=0) return;
    const tongue=14*taper((-v-337)/110)*taper((u+125)/313);
    const [meters,unit]=find(surveys.west,-97+(u+340)/4.6-tongue,(v-35)/3.62);
    if(unit==="a" && meters<11) return;
    const support=taper(margin/44)*taper((meters-2.5)/6.0);
    if(support<.15) return;
    const surface=Math.min(238,-23+4.4*Math.max(0,meters-3));
    const zNew=mix(z,surface,support);
    if(unit==="v") {
      const pockets=Math.sin(u*.021+v*.014)+.55*Math.cos(u*.056-v*.042);
      const material=meters<12 && pockets>-.56 ? "fruitaMesaRim" :
        pockets>.16 && coarse>.27 ? "fruitaBoulders" :
          pockets<-.64 ? "fruitaShoulderPale" : "fruitaShoulder";
      return [zNew,material];
    }
    const exposed=Math.sin(u*.027-v*.018)+.5*Math.cos(v*.067);
    return [zNew,exposed>-.03?"fruitaShoulderPale":"fruitaFoot"];
  }

  const eastFoot=[[-575,1320],[-235,1270],[50,1130],[210,1090],[326,994],
    [415,954],[477,972],[547,1010],[625,1079],[705,1168],[813,1260],[932,1387]];
  const eastKnee=980+(151-96.7)*7.25;
  const yaw=309*Math.PI/180, sn=Math.sin(yaw), cs=Math.cos(yaw), pitch=.44;
  const trailAxis=cohabTrail.map(([u,v,z])=>[-u*sn-v*cs,u*cs-v*sn,z]);

  function openTrailView(u,v,z) {
    if(u<977 || v<275 || v>835) return z;
    const side=-u*sn-v*cs, depth=u*cs-v*sn;
    let next=z;
    for(let i=1;i<trailAxis.length;i++) {
      const [a,b,h]=trailAxis[i-1], [c,d,k]=trailAxis[i];
      const f=clamp((side-a)/(c-a),0,1), drift=Math.abs(side-mix(a,c,f));
      if(drift>=28) continue;
      const ahead=depth-mix(b,d,f);
      if(ahead<=15) continue;
      const ratio=taper((28-drift)/28)*taper((ahead-15)/34);
      const limit=mix(h,k,f)+pitch*ahead-13;
      if(next>limit) next=mix(next,limit,ratio);
    }
    return Math.max(0,next);
  }

  function east(u,v,z,coarse) {
    if(u<940 || v<-575 || v>932) return;
    const edge=interpolate(eastFoot,v);
    if(u<edge-7) return;
    const e=u<=eastKnee?96.7+(u-980)/7.25:151+(u-eastKnee)/4.5;
    const s=124.3+(v-409)/3.85;
    const [meters,unit]=find(surveys.east,e,s);
    const front=1-taper((v-475)/410);
    const crown=30*taper((u-1420)/135)*taper((317-v)/112)*taper((meters-33)/27);
    const base=meters>4.18?(cohabRise(meters)+crown)*front:z;
    const grade=trailGrade(u,v,openTrailView(u,v,base));
    if(meters<4.45 && grade<=z+.3) return;
    if(unit==="a" && meters<10 && grade<8) return;

    const bands=meters-.048*(e-145)-.026*(s-124)+2.2*Math.sin(v*.018+u*.011);
    let material="fruitaScree";
    if(unit==="m" || meters<10) material=bands<8.2?"fruitaFoot":"fruitaBlueClay";
    else if(unit==="p") {
      material=(bands>15 && bands<21) || (bands>31 && bands<37) ? "fruitaBlueClay" :
        coarse>.61 && bands>23 ? "fruitaRust" : "fruitaClay";
    } else if(unit==="o") {
      material=(bands>44 && bands<49) || (bands>62 && bands<67) ?
        "fruitaLedge" : "fruitaOwl";
    } else if(unit==="w" || unit==="k") {
      material=coarse>.55?"fruitaWingate":"fruitaWingateShade";
    }
    const strength=taper((u-edge+7)/71)*taper((meters-3.8)/5.8);
    if(strength<.075 || front<.03) return;
    if(grade<16 && unit!=="m") material=coarse>.46?"fruitaScree":"fruitaFoot";
    return [mix(z,Math.max(z,grade),strength),material];
  }

  function distantNorth(u,v,z,coarse) {
    if(u<714 || u>998 || v>-651 || v<-1040) return;
    const e=115+(u-753)*.26, s=-530+(v+651)*1.86;
    const [meters,unit]=find(surveys.north,e,s);
    if(meters<24 || unit==="a") return;
    const support=taper((u-714)/60)*taper((-v-651)/49);
    if(support<.12) return;
    const grade=Math.min(112,Math.max(0,(meters-30)*.67));
    const material=unit==="w" ? "fruitaFarWingate" : unit==="k" ? "fruitaFarCap" :
      coarse>.41 ? "fruitaFarTalus" : "fruitaScree";
    return [mix(z,grade,support),material];
  }

  function sample(u,v,z,noise=.5) {
    if(u>=57.5 && u<=943.5 && Math.abs(v)<=185) return;
    return east(u,v,z,noise) ?? west(u,v,z,noise) ?? distantNorth(u,v,z,noise);
  }

  return {colors,cohabTrail,sample};
}

function buildFruitaOrchards({heading, box, rod, oval, area, line}) {
  function shape(size) {
    const parts = [];
    const unit = value => Number((value / size).toFixed(3));
    const block = (x, y, z, rx, ry, rz, material) => parts.push(
      box(...[x, y, z, rx, ry, rz].map(unit), material));
    const beam = (a, b, radius, material) => parts.push(
      rod(...[...a, ...b, radius].map(unit), material));
    const crown = (x, y, z, rx, ry, rz, material) => parts.push(
      oval(...[x, y, z, rx, ry, rz].map(unit), material));
    return {parts, block, beam, crown};
  }

  // 納屋の棟は北西から南東へ。模型の+xは北東側、+yは南東妻。
  const barnAt = (a, b) => [698 + .68*a + .73*b, 379 + .73*a - .68*b];
  const barnSize = 1.72;
  const barn = shape(barnSize);
  {
    const {block, beam} = barn;
    const height = x => x < 0 ? 63 + x*25/32 : 63 - x*28/38;
    const leanHeight = x => 29 + (x + 32)*14/23;
    block(-31.5, .5, 18.4, 1.45, 42.5, 18.45, "wood");
    block(37.2, .5, 17.0, 1.35, 42.5, 17.1, "wood");
    block(-54.5, .5, 7.0, 1.2, 42.5, 7.15, "tea");
    const planks = ["wood", "tan", "wood", "tea", "wood", "clay", "tan"];
    for (const y of [-41.2, 42.2]) {
      for (let x = -52.5, i = 0; x < 37; x += 3.2, i++) {
        const top = x < -32 ? leanHeight(x) : height(x);
        block(x, y, top/2, 1.74, 1.3, top/2, planks[i % planks.length]);
      }
    }
    for (let y = -40; y <= 41; y += 4) {
      block(-32.55, y, 26, .85, 1.75, 10, y % 12 === 0 ? "tan" : "tea");
      block(-55.05, y, 7, .75, 1.75, 7, y % 12 === 0 ? "tan" : "wood");
      block(38.02, y, 17.2, .76, 1.60, 17.2, y % 12 === 0 ? "tan" : "wood");
    }

    for (let x = -33.5; x <= 39.6; x += 2.25) {
      block(x, .55, height(x) + .40, 1.26, 44.55, 1.18, "slate");
    }
    for (let x = -56; x <= -32; x += 2.0) {
      block(x, .65, leanHeight(x) + .3, 1.18, 44.32, .97, "slate");
    }
    beam([-33.8, -43.8, 35.6], [0, -43.8, 63.4], .77, "deep");
    beam([0, -43.8, 63.4], [39.1, -43.8, 34.0], .77, "deep");
    beam([-33.8, 44.6, 35.6], [0, 44.6, 63.4], .77, "deep");
    beam([0, 44.6, 63.4], [39.1, 44.6, 34.0], .77, "deep");
    beam([-56.7, 44.4, 14.35], [-32, 44.4, 29.2], .67, "wood");
    beam([0, -44.4, 63.7], [0, 44.9, 63.7], .70, "ash");

    // 北西妻の戸口、奥に引いた影と二枚のX字柵。
    block(.3, -40.6, 16.2, 22.6, 4.2, 16.3, "void");
    block(.3, -34.9, 14.9, 22.6, .85, 14.8, "ink");
    for (const x of [-23.5, 23.3]) block(x, -42.35, 16.1, 1.2, 1.25, 16.2, "wood");
    block(.1, -42.35, 32.4, 23.9, 1.25, .9, "wood");
    for (const [left, right] of [[-21.4,-.45],[.55,21.55]]) {
      for (const x of [left, right]) beam([x,-41.65,.1], [x,-41.65,15.3], 1.00, "tan");
      for (const z of [1.45,14.2]) beam([left,-41.65,z], [right,-41.65,z], .85, "tan");
      beam([left,-41.80,2.2], [right,-41.80,13.7], .75, "tan");
      beam([right,-41.80,2.2], [left,-41.80,13.7], .75, "tan");
    }
    for (const x of [-48.7,-41]) {
      block(x,-42.50,7.3,3.7,.8,7.3,"wood");
      beam([x-3.3,-43.28,1.65],[x+3.3,-43.28,13.25],.62,"tan");
    }

    // 南東妻は板壁と高い小口。
    block(10.5,41.6,32.4,4.3,3.05,5.2,"void");
    block(10.5,39.5,32.4,4.2,.8,5.18,"ink");
    block(10.5,43.65,27.25,4.8,1.1,.68,"tan");
    beam([-30.7,43.75,.55],[37.4,43.75,.55],.85,"deep");
  }

  // 母屋の付属棟。鞍具小屋は取り付け路の側に戸を置く。
  function shed({u, v, width, length, eave, peak, label, roof, door}) {
    const size = .83, {parts, block, beam} = shape(size);
    const rx = width/2, ry = length/2;
    block(0,0,eave/2,rx-.35,ry-.45,eave/2,"wood");
    for (let x = -rx + 1.3, i = 0; x < rx; x += 2.5, i++) {
      const h = peak - Math.abs(x)*(peak-eave)/rx;
      block(x,0,h-.1,1.35,ry+1.18,.88,roof);
      for (const y of [-ry+.38,ry-.38]) {
        block(x,y,(h-.65)/2,1.36,1.02,(h-.65)/2,i%3===1?"tan":"wood");
      }
    }
    if (door) {
      block(.5,-ry-.5,4.6,3.12,.78,4.6,"deep");
      beam([-1.9,-ry-1.11,1.2],[2.9,-ry-1.11,7.7],.56,"tan");
    }
    return {label, parts, at:[[u,v,size,heading+90]]};
  }

  const props = [{label:"フルータ・ペンドルトン納屋", parts:barn.parts,
    at:[[698,379,barnSize,heading+47]]},
    shed({u:-165,v:-50,width:23,length:34,eave:13,peak:20,label:"フルータ・鞍具小屋",roof:"clay",door:true}),
    shed({u:35,v:174,width:22,length:25,eave:11.4,peak:17.5,label:"フルータ・燻製小屋",roof:"deep"})];

  function tree(label, size, limbs, leaves, sites, fruit = []) {
    const {parts, beam, crown} = shape(size);
    for (const [a,b,r] of limbs) beam(a,b,r,"wood");
    for (const leaf of leaves) crown(...leaf);
    for (const [x,y,z] of fruit) crown(x,y,z,1.25,1.16,1.25,"sun");
    props.push({label:`フルータ・${label}`,parts,at:sites.map(([u,v,angle,s=1])=>[u,v,s*size,heading+angle])});
  }

  tree("アンズ",.84,[
    [[0,0,0],[-.3,0,12],1.65], [[-.3,0,9],[-8.7,-1,24],1.08], [[.2,0,10],[8,2.5,23],1.1],
    [[-3,-.3,14],[1.4,-7.3,24.8],1.0], [[5,1.5,17.4],[8.1,6.8,21.4],.66],
  ],[
    [-7.6,-1.2,22.6,8.4,6.7,5.8,"lime"], [7.6,1.4,23.4,8.2,7.0,5.4,"lime"],
    [1.1,-7.8,26.1,6.1,5.4,5.8,"moss"], [-7.6,-2.5,27.1,5.1,4.6,4.5,"lime"],
    [9.1,5.3,21.6,5.1,4.4,4.2,"lime"], [7.2,1,28.1,5.2,4.5,4.2,"lime"],
  ],[[117,278,13],[73,355,49,.89],[419,493,-32,.94]], [[-8,4.8,23],[9,6.4,22],[3,1.1,30.2]]);

  tree("リンゴ",.96,[
    [[0,0,0],[.3,-1,13],2.1], [[.3,-1,10],[-10,1.0,25.5],1.42], [[.3,-1,10],[10.5,2,25],1.4],
    [[.3,-1,12],[3.5,-7.4,31],1.35], [[-5.5,.6,17],[-10.2,6,22],.99],
  ],[
    [-9.2,1.4,25.7,10.5,8.5,8.3,"moss"], [9.0,1.4,25.5,10.5,9.1,7.6,"moss"],
    [2.5,-6.1,29.5,9.5,7.6,7.7,"moss"], [1.1,4.1,30.4,8.45,7.6,8.0,"moss"],
    [-9,-.1,31.2,7.6,6.7,5.5,"moss"], [9.1,4.1,30.7,7.3,6.4,5.3,"lime"],
    [1.5,-1.4,34.8,6.1,5.5,4.5,"moss"], [-11.5,4.1,29.4,5.3,4.6,4.2,"lime"],
  ],[[196,307,7],[154,421,-34,.93],
    [221,533,41,.94],[324,548,-13],[376,556,20,1.02],
    [163,573,28,.93],[262,586,63,.97],[311,593,-19,.91],
    [198,625,34,.92],[245,631,-41,.94],[219,709,-17,.94]]);

  tree("ナシ",1.01,[
    [[0,0,0],[1.0,-.9,30.5],1.55], [[.45,-.55,12],[-6.9,2.0,29],1.05],
    [[.6,-.7,18],[7.5,1.7,35.0],1.02], [[.6,-.7,14],[1,6.1,27.5],.79],
  ],[
    [-3.3,2.7,23.9,7.8,6.4,7.0,"moss"], [3.8,-4.0,26.5,6.7,6.8,7.3,"moss"],
    [5.7,3.0,31.9,7.2,6.3,7.6,"moss"], [-4.5,.4,33.0,6.1,5.9,8.15,"sea"],
    [2.2,-2.9,37.5,6.3,5.7,7.4,"sea"], [1.8,1.4,41.4,4.4,4.2,4.25,"lime"],
  ],[[482,519,9,.96],[273,540,63,.96],[212,580,-27,1.01],[352,600,9,.88],
    [286,641,-14,.93],[265,720,29,.88]]);

  tree("若いアーモンド",.76,[
    [[0,0,0],[-.8,0,12],1.10], [[-.8,0,11],[-5.7,2.5,22],.85],
    [[-.3,0,9],[7,-3,20],.81], [[-.4,0,12],[.7,4,22.7],.70],
  ],[
    [-5.5,2.7,22.1,5.4,4.6,4.7,"sea"], [6.1,-2.3,21.4,5.0,4.4,4.35,"sea"],
    [.5,3.7,24.3,4.3,3.6,4.3,"lime"], [5.2,-2.1,24.8,4.2,4.0,3.35,"sea"],
  ],[[171,526,10],[151,617,-21,.95],[167,714,53,.88]]);

  const fenceRuns = [
    [[-67,-57],[-44,-58],[-20,-59],[4,-59],[29,-59],[53,-60],[57,-38],[57,-15]].map(([a,b])=>barnAt(a,b)),
    [[-66,47],[-44,47],[-20,47],[4,47]].map(([a,b])=>barnAt(a,b)),
    [[123,247],[145,250],[169,253],[192,256],[216,260],[244,266],[269,269],[295,273]],
    [[318,275],[345,278],[373,283],[398,287],[426,291],[453,296],[480,302],[506,310]],
  ];
  function fenceProps(terrainZ) {
    return fenceRuns.flatMap((run, group) => run.slice(1).map(([endU,endV], i) => {
      const [u,v] = run[i], size = 1.03;
      const first = terrainZ(u,v), last = terrainZ(endU,endV), base = Math.min(first,last);
      const {parts, beam} = shape(size);
      const a = [0,0,first-base], b = [v-endV,endU-u,last-base];
      const lift = ([x,y,z], h) => [x,y,z+h];
      if (i === 0) beam(a,lift(a,13.0),1.56,"wood");
      beam(b,lift(b,13.0),1.56,i%3===1?"tan":"wood");
      for (const level of group < 2 ? [3.5,7.0,10.2] : [4.7,9.2]) {
        const end = level + ((group+i)%3-1)*.33;
        beam(lift(a,level),lift(b,end),.96,level>8?"tan":"wood");
      }
      return {label:`フルータ・牧柵 ${group+1}-${i+1}`,parts,surface:true,
        at:[[u,v,size,heading,null,1,base-first]]};
    }));
  }

  const colors = {
    orchardGrass:"#869654", orchardMown:"#a2a265", orchardDry:"#a99b66",
    orchardYard:"#aa9575", orchardSpur:"#b8a883", orchardWetSoil:"#86835a",
    orchardDitch:"#586e55", orchardDampShoulder:"#858b64", orchardBed:"#8c8055",
    orchardFurrow:"#70784d",
  };
  const ditch = [[442,12],[477,79],[522,145],[575,221],[594,322],[608,381],
    [633,407],[659,436],[680,462],[710,487],[750,528],[769,572]];
  const chesnutDitch = [[[77,536],[106,574],[126,611],[154,648]],[[168,694],[180,708],[179,742]]];
  const features = [
    area("orchardGrass",[[113,227],[305,241],[463,259],[584,324],[618,419],[691,542],
      [618,558],[519,526],[397,477],[279,478],[179,445],[108,354]],12),
    area("orchardMown",[[231,267],[337,265],[486,292],[546,341],[524,427],[450,460],
      [312,428],[206,371],[184,316]],18),
    area("orchardGrass",[[113,492],[189,497],[288,513],[377,534],[405,557],[368,602],[320,624],
      [291,657],[276,673],[275,735],[226,756],[146,729],[107,698],[66,615]],12),
    area("orchardYard",[[-188,-74],[-148,-73],[-137,-55],[-145,-29],[-187,-27]],5,0),
    line("orchardSpur",[[-97,-72],[-125,-72],[-152,-67],[-166,-65]],6,3),
    line("orchardSpur",[[27,145],[31,158],[42,172]],3.5,2.4),
    area("orchardYard",[barnAt(-50,-58),barnAt(45,-56),barnAt(48,40),barnAt(-49,47),barnAt(-64,12)],7),
    line("orchardSpur",[[740,303],[713,316],[689,329],[672,346]],9,3),
    line("orchardDampShoulder",[[435,-48],[435,-28]],4.6,1.6),
    line("orchardDampShoulder",[[442,12],[477,79],[522,145],[553,188]],3.8,1.4),
  ];
  for (const [u,v,len,turn,width,material] of [[223,292,104,-3,3.8,"orchardDry"],
    [264,283,123,7,4.7,"orchardGrass"],[308,294,114,12,4.1,"orchardDry"],
    [352,300,123,7,4.9,"orchardGrass"],[386,311,124,15,4.0,"orchardDry"],
    [417,324,125,8,4.1,"orchardGrass"],[453,347,109,2,4.6,"orchardDry"],
    [491,364,105,-2,4.5,"orchardGrass"],[518,376,98,3,3.7,"orchardDry"]]) {
    features.push(line(material,[[u,v],[u+len*.31+turn,v+len*.51],[u+len*.64,v+len]],width,2.5));
  }
  features.push(line("orchardWetSoil",[[553,188],...ditch.slice(3)],8.0,3.0));
  for (const points of [ditch.slice(4,8),ditch.slice(8),...chesnutDitch]) {
    features.push(line("orchardDitch",points,3.7,1.65));
  }
  const rows = [[[143,525],[199,531],[263,540],[323,548],[383,558]],
    [[139,572],[198,579],[256,585],[319,595],[358,600]], [[137,616],[181,622],[236,630],[291,642]],
    [[151,711],[186,711],[222,712],[268,722]]];
  for (const row of rows) {
    features.push(line("orchardBed",row,5.1,2.8),
      line("orchardFurrow",row.map(([u,v])=>[u+1,v+6]),2.2,2.0));
  }

  function shadeFrames(drawFrame) {
    const packed = hex => {
      const n = Number.parseInt(hex,16);
      return (0xff000000 | (n&255)<<16 | (n&0xff00) | n>>>16)>>>0;
    };
    const finished = new WeakMap();
    const palette = new Map([
      [["6f4850","a36c56","d6a276"],["493928","735642","96765a"]],
      [["7c4f45","b97853","dfa977"],["4f392c","73523a","9a7453"]],
      [["996d64","ca9e7c","efd2a7"],["70563f","927359","b1906c"]],
      [["995741","cf8662","efb387"],["674c3a","8b644c","a77c5c"]],
      [["4f4a65","74758f","a2a6bb"],["63584b","7e7162","988a77"]],
      [["938caa","cdc6d5","ece6eb"],["645a4f","948472","ad9c85"]],
      [["30273c","49435c","686282"],["312a22","4d4135","695642"]],
      [["4c5c46","698b59","a6b77d"],["304429","4b6835","708c50"]],
      [["7f8b45","b9c65c","e1e99b"],["58623a","87934c","a8b96b"]],
      [["287480","3faca8","8cdbbf"],["41604b","6c8658","94a875"]],
    ].flatMap(([from,to])=>from.map((hex,i)=>[packed(hex),packed(to[i])])));
    return (label,...args) => {
      const frame = drawFrame(label,...args);
      if (!label.startsWith("フルータ・")) return frame;
      if (!finished.has(frame)) {
        const pixels = frame.pixels.slice(), rgba = new Uint32Array(pixels.buffer);
        for (let i=0; i<rgba.length; i++) rgba[i] = palette.get(rgba[i]) ?? rgba[i];
        finished.set(frame,{...frame,pixels});
      }
      return finished.get(frame);
    };
  }

  return {props, features, colors, fenceProps, shadeFrames};
}

function createFruitaYardFurniture({box,rod,oval}) {
// ギフォード農家の前庭に展示されている木の荷車。車輪の間から地面が見える。
function giffordWagon() {
  const parts = [
    box(0,0,6.4,3.9,11.0,.68,"wood"),
    box(0,0,7.1,3.5,10.5,.45,"tan"),
    box(0,-10.5,9.0,3.9,.6,1.9,"moss"),
    box(0,10.45,9.0,3.9,.65,1.9,"moss"),
    box(0,6.8,11.4,3.6,1.35,.7,"wood"),
    rod(0,5.7,4.1,0,15.2,2.2,.58,"wood"),
  ];
  for (const x of [-3.9,3.9]) {
    parts.push(box(x,0,8.5,.55,10.65,1.0,"moss"),
      box(x,0,10.35,.55,10.65,.74,"moss"));
    for (const y of [-9.6,-3.3,3.8,9.7]) {
      parts.push(rod(x*1.09,y,7.1,x*1.12,y,11.4,.50,"wood"));
    }
  }
  for (const [y,radius] of [[-6.6,4.7],[6.6,3.75]]) {
    parts.push(rod(-5.4,y,radius,5.4,y,radius,.7,"wood"));
    for (const x of [-5.0,5.0]) {
      const rim = i => {
        const a = i*Math.PI/5;
        return [x,y+radius*Math.cos(a),radius*(1+Math.sin(a))];
      };
      for (let i=0;i<10;i++) {
        parts.push(rod(...rim(i),...rim(i+1),.72,"tea"));
        if (i%2===0) parts.push(rod(x,y,radius,...rim(i),.54,"tea"));
      }
      parts.push(oval(x,y,radius,1.0,1.0,1.0,"wood"));
    }
  }
  return parts;
}

function giffordPicnicTable() {
  const parts = [box(0,0,4.45,5.9,2.35,.52,"moss")];
  for (const side of [-1,1]) {
    parts.push(box(0,side*3.7,2.4,5.95,.8,.43,"moss"));
    for (const x of [-3.8,3.8]) {
      parts.push(rod(x,side*3.45,.22,x,side*.9,4.23,.59,"wood"));
    }
  }
  return parts;
}

return {giffordWagon,giffordPicnicTable};
}
(() => {
  const {heading, pitch} = battleArt.camera;
  const yaw = heading * Math.PI / 180;
  const sine = Math.sin(yaw), cosine = Math.cos(yaw);
  const [enemyGate] = battleArt.fieldLayout.forts;
  const field = ([u, v]) => [-(u-500)*sine-v*cosine, (u-500)*cosine-v*sine];
  const box = (x,y,z,rx,ry,rz,material,round=0) => `b ${x} ${y} ${z} ${rx} ${ry} ${rz} ${round} ${material}`;
  const rod = (x,y,z,ex,ey,ez,r,material) => `l ${x} ${y} ${z} ${ex} ${ey} ${ez} ${r} ${material}`;
  const oval = (x,y,z,rx,ry,rz,material) => `e ${x} ${y} ${z} ${rx} ${ry} ${rz} ${material}`;
  const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
  const mix = (a, b, weight) => a + (b-a)*weight;
  function smooth(value) {
    const x = clamp(value, 0, 1);
    return x*x*(3-2*x);
  }

  function segments(points) {
    return points.slice(1).map(([u,v,z=0,w=0], index) => {
      const [a,b,h=0,width=0] = points[index];
      const du=u-a, dv=v-b;
      return {a,b,du,dv,h,width,z,w, inv:1/(du*du+dv*dv || 1)};
    });
  }
  function nearest(u, v, path, reach=Infinity) {
    let distance=reach*reach, result;
    for (const segment of path) {
      const {a,b,du,dv,inv} = segment;
      const x=u-a, y=v-b;
      if (x < Math.min(0,du)-reach || x > Math.max(0,du)+reach ||
          y < Math.min(0,dv)-reach || y > Math.max(0,dv)+reach) continue;
      const t=clamp((x*du+y*dv)*inv, 0, 1);
      const d=(x-t*du)**2+(y-t*dv)**2;
      if (d>=distance) continue;
      distance=d; result={segment,t,distance:d};
    }
    return result;
  }
  const area = (material, points, edge=5, level=null) => ({shape:"area",material,points:points.map(field),edge,level});
  function line(material, points, width, edge=4, level) {
    if (level===undefined) {
      const path=segments(points);
      level=points.every(p=>p.length>=3) ? (u,v)=>{
        const {segment,t}=nearest(u,v,path);
        return mix(segment.h,segment.z,t);
      } : null;
    }
    return {shape:"line",material,points:points.map(field),width,edge,level};
  }
  function curve(points) {
    const knots=[points[0],...points,points.at(-1)];
    const result=[];
    for(let i=1;i<=points.length-1;i++) {
      const [a,b,c,d]=knots.slice(i-1,i+3);
      for(const t of [0,.25,.5,.75]) result.push(b.map((value,k)=>{
        const tangent=c[k]-a[k];
        const quadratic=2*a[k]-5*value+4*c[k]-d[k];
        const cubic=-a[k]+3*value-3*c[k]+d[k];
        return value+.5*t*(tangent+t*(quadratic+t*cubic));
      }));
    }
    return [...result,points.at(-1)];
  }

  const bridgeEnds=[[690,-566,-3.5],[678,-420,-3.5]];
  const northRoad=curve([[590,-990,-3.5],[617,-887,-3.5],[653,-785,-3.5],[687,-675,-3.5],bridgeEnds[0]]);
  const southRoad=curve([bridgeEnds[1],[664,-340,-1],[612,-226,0],[548,-138,0],[482,-23,0],
    [507,73,0],[563,150,0],[651,230,0],[744,307,0],[843,416,0],[881,513,0],[860,633,-3.5],
    [802,735,-7],[744,866,-10.5],[700,950,-10.5]]);
  const cohabApproach=curve([[853,140,0],[981,136,0],[969,204,0],[957,266,0],[980,332,0],[980,409,0]]);
  const houseWalk=curve([[58,0,0],[122,-4,0],[211,-22,0],[305,-24,0],[369,-11,0],[453,-14,0]]);
  const eastWalk=curve([[513,-14,0],[557,-10,0],[641,-12,0],[776,-7,0],[925,0,0],[963,0,0]]);
  const riverPoints=curve([[-521,860,-19,49],[-404,608,-21,47],[-372,382,-22,53],[-304,220,-21,54],
    [-311,59,-20,48],[-241,-129,-21,51],[-182,-262,-22,50],[-68,-314,-24,54],[135,-364,-24,52],
    [317,-394,-25,60],[514,-453,-27,56],[685,-497,-27,56],[815,-537,-26,60],[992,-573,-24,58],
    [1180,-610,-23,54],[1368,-651,-23,55]]);
  const riverSegments=segments(riverPoints);
  const riverbankTrail=curve([[-275,807,-10.5],[-232,623,-10.5],[-217,457,-7],[-175,237,-7],[-171,65,-7],
    [-191,2,-7],[-204,-39,-7],[-204,-86,-7],[-151,-157,-7],[-91,-214,-10.5],[31,-277,-10.5],
    [174,-312,-10.5],[331,-329,-7],[516,-362,-3.5],
    [614,-397,-3.5],[645,-420,-3.5]]);
  const northWalk=curve([[657,-566,-3.5],[656,-622,-3.5],[653,-670,-3.5],[625,-748,-3.5],[612,-805,-3.5]]);

  const colors={
    sky:"#a89780", pasture:"#8e9760", pastureDry:"#a29e67", valleySoil:"#ab976e",
    jorgensenGrass:"#78865d", gravel:"#c6ad92",
    lawn:"#989b68", yard:"#b3a183", walk:"#ccba95", court:"#bba98b", grassShade:"#768654",
    drySoil:"#b49b77", roadShoulder:"#a89778", road:"#625f55", yellowLine:"#b5a071", crossStripe:"#ded6bf",
    track:"#a88f70", ditchEarth:"#958767", dampGrass:"#72855f", orchardTrack:"#777468",
    bankSand:"#c2a17b", bankGrass:"#8a8e61", bankClay:"#987457", waterMud:"#626f61",
    waterShallow:"#938b70", waterLight:"#7c8874",
  };
  const landforms=createFruitaTerrain();
  const orchard=buildFruitaOrchards({heading,box,rod,oval,area,line});
  const {giffordWagon,giffordPicnicTable}=createFruitaYardFurniture({box,rod,oval});
  const riverMaterials=new Set(["bankClay","waterMud","waterShallow","waterLight"]);
  const walkableMaterials=Object.keys({...colors,...orchard.colors}).filter(name=>name!=="sky"&&!riverMaterials.has(name));
  const easternMeadow=[[591,-206],[616,-283],[757,-345],[953,-400],[1063,-388],[1140,-289],
    [1110,79],[1029,9],[862,-32],[690,-53],[582,-48]];
  const jorgensenLot=[[532,-34],[582,-48],[690,-53],[862,-32],[1029,9],[1110,79],
    [1100,151],[1030,228],[945,220],[831,180],[724,123],[622,80],[544,20]];
  const giffordYard=[[-55,-109],[78,-107],[195,-65],[356,-62],[465,-55],[469,21],[364,70],
    [269,79],[131,115],[38,144],[-29,120],[-83,36]];
  const riverEdgeWater=0.94;

  function routes() {
    const features=[
      area("lawn",giffordYard,8,0), area("jorgensenGrass",easternMeadow,7), area("gravel",jorgensenLot,7,0),
      area("drySoil",[[982,215],[1076,189],[1196,256],[1228,415],[1111,485],[994,412],[954,303]],14),
      line("yard",curve([[-156,-71,0],[-97,-72,0],[-9,-58,0],[95,-46,0],[176,-37,0],[211,-22,0]]),12,4),
      line("court",[[39,-20,0],[86,14,0]],19,5),
      line("yard",curve([[104,18,0],[111,82,0],[82,126,0],[35,154,0]]),7,3),
      line("yard",curve([[-97,-72,0],[-128,-47,-3.5],[-155,-6,-3.5],[-171,65,-7]]),7,3),
      line("track",riverbankTrail,6,2), line("walk",northWalk,5,2),
      line("track",cohabApproach,8,3), line("fruitaTrail",landforms.cohabTrail,7.5,2),
      line("track",curve([[604,-7,0],[667,24,0],[766,69,0],[853,140,0]]),15,6),
      line("track",[[875,475,0],[955,464,0],[980,409,0]],5.6,3),
      line("orchardTrack",curve([[665,527,-3.5],[572,567,-7],[470,568,-7],[377,605,-10.5],
        [298,651,-10.5],[303,731,-10.5],[383,772,-10.5],[468,761,-10.5],[548,702,-10.5],
        [570,648,-10.5],[504,608,-7],[430,626,-10.5]]),13,4),
      line("orchardTrack",curve([[665,527,-3.5],[748,567,-3.5],[861,603,-3.5]]),14,4),
      line("track",curve([[-232,623,-10.5],[-105,693,-10.5],[-20,722,-10.5],[133,681,-10.5],[286,661,-10.5]]),5,3),
    ];
    for (const path of [northRoad,southRoad]) {
      features.push(line("roadShoulder",path,33,3),line("road",path,27,1.5),line("yellowLine",path,2.9,0.65));
    }
    // 前庭の取り付けを通る暗渠は、舗装の下で溝をつなぐ。
    features.push(line("ditchEarth",curve([[625,-220],[563,-153],[503,-100],[453,-55],[435,-28]]),4.1,2,null),
      line("dampGrass",curve([[442,12],[457,46],[477,79],[522,145],[575,221],[594,322],[608,381],
        [633,407],[659,436],[680,462],[710,487],[750,528],[769,572]]),3.4,2,null),
      line("court",[[435,-28,0],[442,12,0]],8.0,3),
      line("walk",houseWalk,10.3,2.5),line("yard",eastWalk,10,2.5));
    for(const v of [-32,-24,-16,-8,0,8]) {
      features.push(line("crossStripe",[[456+(.20*(v+14)),v+3],[510+(.20*(v+14)),v-1]],1.9,.9,null));
    }
    return features;
  }

  function groundAt(u, v, detail, broad) {
    const nearestRiver=nearest(u,v,riverSegments,158);
    const slope=landforms.sample(u,v,0,broad);
    let height=0, material="pastureDry", water=false;
    if (u< -170 || v< -320 || v>560) material=broad>.53 ? "valleySoil" : "pastureDry";
    if ((v>198 && v<580 && u<790) || (v< -196 && v> -383 && u>50))
      material=broad>.52 ? "pasture" : "pastureDry";
    if (slope) [height,material]=slope;
    if (nearestRiver) {
      const {segment,t,distance} = nearestRiver;
      const d=Math.sqrt(distance);
      const w=mix(segment.width,segment.w,t)+7*(broad-.5)+5*(detail-.5);
      const bed=mix(segment.h,segment.z,t);
      water=d<=w*riverEdgeWater;
      if(water) {
        const current=Math.sin((u*.094+v*.17)+broad*2.7);
        material=d>w*(.68+.13*(broad-.5)) ? "waterShallow" : current>.91&&detail>.47 ? "waterLight" : "waterMud";
        height=bed;
      } else if(d<w+55) {
        const lip=smooth((d-w*riverEdgeWater)/(w*.06+53));
        height=mix(bed,height,lip);
        material=lip<.24 ? "bankClay" : lip<.72 ? "bankSand" : "bankGrass";
      }
    }
    return [height,material,water];
  }

  const terrain={base:"land",colors:{...colors,...landforms.colors,...orchard.colors},walkableMaterials,
    features:[...orchard.features,...routes()]};

  function bakeTerrain(renderer,camera) {
    const half=400, width=2*half+1, count=width*width;
    const grid={...createFieldTerrainGrid(),half,width,area:count}, {cell,ramp,noise,hash}=grid;
    const heights=new Uint8Array(count), top=new Uint16Array(count), walls=new Uint16Array(count);
    const court=17, lights=[.58,.69,.80,.91,1,1.085,1.17], ramps={}, names=[];
    for (const [material,hex] of Object.entries(terrain.colors)) {
      const color=Number.parseInt(hex.slice(1),16);
      const channels=[color>>>16,(color>>8)&255,color&255];
      const base=ramp(...lights.map(light=>channels.reduce((result,ch)=>
        (result<<8)|clamp(Math.round(ch*light),0,255),0)));
      ramps[material]=base;
      for(let i=0;i<lights.length;i++) names[base+i]=material;
    }
    const patches=indexTerrainFeatures(terrain.features);
    let highest=court;
    for(let row=0;row<width;row++) {
      const u=500+(row-half)*cell;
      for(let col=0;col<width;col++) {
        const v=(half-col)*cell, i=row*width+col;
        const [side,depth]=field([u,v]);
        const broad=noise(u/87+2,v/87-11), detail=noise(u/17,v/20+19), grain=hash(row,col);
        let [z,material,water]=groundAt(u,v,detail,broad);
        if (!water) for(const patch of patches(side,depth)) {
          const weight=patch.weight(side,depth);
          if(weight<.23) continue;
          if(weight>.44) material=patch.material;
          if(patch.level!==null) z=mix(z,typeof patch.level==="function" ? patch.level(u,v) : patch.level,
            smooth((weight-.23)/.50));
        }
        if(u>=48 && u<=956 && Math.abs(v)<=199) {
          z=0;
          if(!walkableMaterials.includes(material)) material="pastureDry";
        }
        const layer=clamp(Math.round(z/cell)+court,1,96);
        const base=ramps[material];
        if(!base) throw new Error(`フルータの地形素材がありません ${material}`);
        const pavement=["road","walk","court","yellowLine","crossStripe"].includes(material);
        let tone=4+(broad>.67?1:0)-(detail<.31?1:0);
        if(water) tone=4+(broad>.73?1:0);
        else if(pavement) tone=4+(detail>.74?1:0)-(grain<.08?1:0);
        else tone+=(grain>.92?1:0)-(grain<.08?1:0);
        heights[i]=layer; top[i]=base+clamp(tone,0,6); walls[i]=base;
        highest=Math.max(highest,layer);
      }
    }
    for(let row=1;row<width-1;row++) for(let col=1;col<width-1;col++) {
      const i=row*width+col;
      const slope=(heights[i+width]-heights[i-width])+(heights[i+1]-heights[i-1])*.68;
      if(Math.abs(slope)>=1.7) top[i]=walls[i]+clamp(top[i]-walls[i]+(slope>0?-1:1),0,6);
    }
    const roadWalls=new Set([ramps.road,ramps.roadShoulder,ramps.yellowLine]);
    const rendered=bakeFieldTerrain(renderer,camera,grid,court,heights,top,highest,(row,col,i,z)=>
      (roadWalls.has(walls[i])?ramps.bankClay:walls[i])+(hash(row+Math.floor(z/2),col)>.87?3:2));
    return {...rendered, materialAt(u,v) {
      const row=Math.round((u-500)/cell)+half, col=half-Math.round(v/cell);
      return names[top[row*width+col]];
    }};
  }

  const fortScale=2.45, fortOrigin=[8,-13], fortBounds={radius:39,height:35};
  const fortColors={
    clay:["#9f8a70","#bca487","#d4be9b"], ash:["#8d7966","#ad967a","#c4ae92"],
    tan:["#9c816b","#b7987c","#d0b195"], wood:["#54433b","#6c5445","#98745a"],
    deep:["#463c36","#605143","#7d6956"], slate:["#4c443d","#65574d","#847160"],
    ink:["#201c1a","#302823","#403630"], iv:["#b2a793","#e2d5be","#f2e8d4"],
    steel:["#6b6055","#837461","#aa9982"], ice:["#344342","#4d5e5a","#73817a"],
    red:["#513024","#783e2c","#a96848"], moss:["#586147","#727d53","#909560"],
  };
  function farmhouse() {
    const parts=[];
    const local=(u,v,z)=>[-(v-fortOrigin[1])/fortScale,(u-fortOrigin[0])/fortScale,z/fortScale];
    const solid=(u0,u1,v0,v1,z0,z1,material)=>box(...local((u0+u1)/2,(v0+v1)/2,(z0+z1)/2),
      (v1-v0)/(2*fortScale),(u1-u0)/(2*fortScale),(z1-z0)/(2*fortScale),material);
    const bar=(a,b,r,material)=>rod(...local(...a),...local(...b),r/fortScale,material);
    function gable(u0,u1,v0,v1,eave,ridge,cross=false) {
      const levels=Math.ceil((ridge-eave)/fortScale);
      for(let i=0;i<levels;i++) {
        const step=(ridge-eave)/levels, shrink=(i+.16)/levels;
        const shiftU=cross?0:(u1-u0)*shrink/2, shiftV=cross?(v1-v0)*shrink/2:0;
        parts.push(solid(u0+shiftU,u1-shiftU,v0+shiftV,v1-shiftV,eave+step*i-.7,
          eave+step*(i+1)+.9,i%5===0?"slate":"deep"));
      }
    }
    parts.push(solid(-52,57,-64,70,0,7,"ash"), solid(-51,57,-64,70,5,42,"clay"),
      solid(-46,62,-36,17,6,43,"clay"), solid(-49,18,-90,-63,1,28,"wood"));
    gable(-56,62,-67,73,41,70);
    gable(16,65,-39,19,42,68,true);
    for(let u=-45;u<58;u+=8.7) {
      const top=69-Math.abs(u-3)*.49;
      parts.push(solid(u-.2,u+8.2,70,71.6,40,Math.max(41,top-1.5),u%3>1?"slate":"wood"));
    }
    for(let u=-49;u< -29;u+=4.5) parts.push(solid(u,u+4.6,69,72,8,40,u%3>1?"deep":"wood"));
    // 南妻の板と、東向きの小切妻の塗り壁。
    for(let v=-34;v<17;v+=4.2) {
      const z=66-Math.abs(v+10)*.91;
      parts.push(solid(62,64.4,v,v+4.3,41,Math.max(42,z-1.5),"clay"));
    }
    for(let i=0;i<8;i++) {
      const v=-97+i*4.3, z=24+i*2;
      parts.push(solid(-54,41,v,v+5,z,z+3.2,"slate"));
    }
    parts.push(solid(-53,42,-98,-95,23,25,"deep"),
      solid(-53,-49,-97,-93,0,24,"wood"),solid(36,41,-97,-93,0,24,"wood"));

    function faceWindow(v0,v1,z0,z1,u,door=false) {
      parts.push(solid(u-.5,u+2.75,v0,v1,z0,z1,"iv"),
        solid(u+1.3,u+5.4,v0+1.9,v1-1.9,door?z0+9:z0+2.4,z1-2.1,"ice"));
      const v=(v0+v1)/2;
      if(!door) parts.push(solid(u+2.9,u+3.6,v-1,v+1,z0+1.5,z1-1,"iv"),
        solid(u+2.9,u+3.6,v0+1,v1-1,(z0+z1)/2-1,(z0+z1)/2+.7,"iv"));
    }
    faceWindow(-32,-16,14,31,62);
    faceWindow(-14,-5,49,62,63.5);
    faceWindow(48,62,13.5,29,57);
    faceWindow(22,36,8,32,57,true);
    parts.push(solid(-33,-16,70,73.5,11,28,"iv"), solid(-30,-18,71.8,75.2,13,25.5,"ice"),
      solid(-25.6,-23.2,72.9,75.5,12.5,26,"iv"),solid(-10,-2,70,73.8,48,56,"wood"));

    // 右の戸は中央を抜き、戸枠を残す。二組の階段と手すりは独立している。
    parts.push(solid(49,68,-8.8,8.8,8,33,"void"), solid(53,59,-8.7,8.7,8,32,"ink"),
      solid(60,65,-11.1,-7.3,8,34,"iv"),solid(60,65,7.3,11.1,8,34,"iv"),
      solid(60,65,-11,11,30.8,35,"iv"),solid(61,64,-11,-8.1,10,28,"steel"));
    for(const [v0,v1,u] of [[-12,12,63],[21,38,57]]) {
      for(const [from,to,height] of [[u-4,u+2,8],[u+2,u+5,5.3],[u+5,u+9,2.6]])
        parts.push(solid(from,to,v0,v1,0,height,"tan"));
      for(const v of [v0,v1]) parts.push(bar([u-3,v,8],[u-3,v,19],1.44,"red"),
        bar([u+6.3,v,2],[u+6.3,v,13],1.44,"red"),bar([u-3,v,19],[u+6.3,v,13],1.36,"red"));
    }
    parts.push(solid(64,66,-15,-11,18,21,"wood"),solid(65,66.5,-14.6,-11.3,18.8,20.1,"iv"));
    return parts;
  }
  const fort=farmhouse();

  function colorWord(hex) {
    const rgb=Number.parseInt(hex.slice(1),16);
    return (0xff000000|((rgb&255)<<16)|(rgb&0xff00)|(rgb>>>16))>>>0;
  }
  function palette(renderer) {
    const result=[0];
    for(const [key,tones] of Object.entries(fortColors)) {
      const available=renderer.sculpt(box(0,0,1,1,1,1,key)).data;
      const lit=Math.max(...available);
      tones.forEach((hex,i)=>{result[lit-2+i]=colorWord(hex);});
    }
    return result;
  }

  function riverBridge(terrainZ) {
    const label="フリーモント川橋", scale=2.31, center=[684,-493], bottom=-29, top=25.5;
    const solid=(a,b,c,d,e,f,material)=>box((a+b)/(2*scale),(c+d)/(2*scale),(e+f)/(2*scale),
      (b-a)/(2*scale),(d-c)/(2*scale),(f-e)/(2*scale),material);
    const rotation=heading+Math.atan2(12,146)*180/Math.PI;
    const parts=[solid(-73,73,-40,32,top-4,top,"ash"),solid(-73,73,-25,29,top-.75,top+.55,"slate"),
      solid(-73,73,-38,-28,top-.8,top+1.25,"tan")];
    for(const x of [-67,67]) parts.push(solid(x-6.4,x+6.4,-39,32,0,top-3,"ash"),
      solid(x-7.3,x+7.3,-40,32,top-9,top-3,"steel"));
    for(const y of [-39.5,-27,31]) {
      parts.push(solid(-72,72,y-1.3,y+1.3,top+4.8,top+8,"steel"));
      for(let x=-69;x<=70;x+=17.25) parts.push(solid(x-1.2,x+1.2,y-1.2,y+1.2,top,top+9,"steel"));
    }
    for(const x of [-65,-40,-15,10,35,60]) parts.push(solid(x-7,x+7,-1.6,1.6,top-.35,top+.85,"gold"));
    return {label,parts,at:[[...center,scale,rotation,null,1,bottom-terrainZ(...center)]]};
  }

  function cottonwood(kind) {
    const crowns=[
      [[-10,1,21,7,6,6],[-6,-5,29,7,6,7],[2,3,30,7,6,6],[9,0,24,7,6,7]],
      [[-6,-2,19,5,4,6],[-3,2,29,5,5,7],[3,0,33,5,5,7],[6,-3,25,5,5,6]],
      [[-11,0,19,6,5,5],[-6,3,26,7,6,6],[3,-3,29,8,6,6],[11,2,24,6,6,6]],
    ][kind];
    const girth=[2.1,1.35,2.3][kind], fork=[11,14,8][kind];
    const parts=[rod(0,0,.2,-.6,.3,fork,girth,"wood"),rod(-girth*.7,0,.25,-.8,.2,5.4,girth*.61,"wood")];
    for(const [i,[x,y,z,w,d,h]] of crowns.entries()) {
      const bendX=x*.67, bendY=y*.48, bendZ=z-h-2;
      parts.push(rod(-.6,.3,fork-2+i*.5,bendX,bendY,bendZ,girth*.67,"wood"),
        rod(bendX,bendY,bendZ,x,y,z,girth*.43,"wood"),oval(x,y,z-1.7,w,d,h*.81,"moss"),
        oval(x+w*.13,y-d*.13,z+.7,w*.89,d*.95,h,i===0?"moss":"lime"),
        oval(x-w*.58,y+d*.3,z+.7,w*.56,d*.61,h*.72,"moss"));
    }
    return parts;
  }

  function riparianProps() {
    const props=[];
    const at=[[-249,383,1.48],[-233,218,1.32],[-211,122,1.27],[-155,-249,1.21],[-104,-220,1.40],
      [53,-256,1.12],[174,-300,1.35],[275,-331,1.10],[367,-350,1.27],[526,-389,1.25],
      [782,-405,1.19],[826,-437,1.02],[910,-454,1.18],[1020,-483,1.32],
      [297,-470,1.14],[476,-535,1.16],[745,-631,1.01],[868,-632,1.21],[999,-667,1.36],
      [-33,-158,1.36]];
    for(const kind of [0,1,2]) props.push({label:`河畔のハコヤナギ ${kind+1}`,parts:cottonwood(kind),
      at:at.filter((_,index)=>index%3===kind)});
    const willow=[[-5,0,6],[-3,2,8.5],[-1,-2,7.5],[1,0,10],[3.5,1,7.5],[5,-1,6]].flatMap(([x,y,z],i)=>
      [rod(x*.36,y*.4,.1,x,y,z-.7,.68,"wood"),oval(x,y,z-1.1,2.1,2.25,3,i%3===0?"lime":"moss")]);
    props.push({label:"河畔のヤナギの低木",parts:willow,at:[[-248,254,1.13],[-214,93,1],[-178,-197,.96],[-21,-268,.88],
      [115,-304,1],[204,-323,1.05],[336,-350,.98],[461,-380,1.05],[576,-418,.94],[770,-438,.93],
      [855,-474,1],[962,-490,.91],[1080,-530,.9],[301,-491,1],[536,-531,.93],[669,-601,1.08]]});
    props.push({label:"コハブ・キャニオンの案内板",parts:[box(0,0,7,1.04,1.1,7,"wood"),
      box(0,.15,13.5,5.2,1.1,2.6,"wood"),box(0,.89,13.7,4.65,.38,1.8,"tan")],at:[[974,427,1.24,heading-9]]});
    return props;
  }

  function parkedCars() {
    return [[1035,11,"iv"],[1069,34,"deep"],[1090,62,"ash"]].map(([u,v,paint], index)=>{
      const parts=[box(0,0,2.5,8,3.9,1.7,paint,1.2),box(-.6,0,4.65,4.3,3.44,1.7,paint,1),
        box(2.65,0,4.65,1.5,3.2,1.05,"slate",.35),box(-.85,0,4.15,4.2,3.57,.73,"slate",.5)];
      for(const a of [-4.6,4.6]) for(const b of [-3.8,3.8]) parts.push(oval(a,b,1.25,1.55,1.05,1.28,"ink"));
      return {label:`牧草地沿いの駐車 ${index+1}`,parts,at:[[u,v,1.78,heading+109+(index-1)*5]]};
    });
  }

  function yardObjects() {
    return [
      {label:"前庭の木の荷車",parts:giffordWagon(),at:[[289,254,1.45,270]]},
      {label:"前庭の緑の卓",parts:giffordPicnicTable(),at:[[205,233,1.35,heading+14],[239,244,1.26,heading+8]]},
    ];
  }

  function shadeScenery(frame) {
    const cache=new WeakMap();
    const trees=new Map([
      ["#4c5c46","#3a4e34"],["#698b59","#546b42"],["#a6b77d","#7e8e56"],
      ["#7f8b45","#637444"],["#b9c65c","#81924e"],["#e1e99b","#a5ab65"],
      ["#6f4850","#544838"],["#a36c56","#716149"],["#d6a276","#927f5e"],
    ].map(([a,b])=>[colorWord(a),colorWord(b)]));
    const bridge=new Map([
      [["#938caa","#cdc6d5","#ece6eb"],["#82766b","#a49988","#c0b6a2"]],
      [["#4f4a65","#74758f","#a2a6bb"],["#4c4943","#605d55","#716c60"]],
      [["#62738a","#a0b4bf","#d0dddc"],["#5d5b54","#8a887b","#b9b7a9"]],
      [["#996d64","#ca9e7c","#efd2a7"],["#8f8170","#aa9e8a","#c8bba1"]],
      [["#b28a45","#e5bd57","#ffeba0"],["#8a754e","#a99364","#c4ad73"]],
    ].flatMap(([from,to])=>from.map((hex,i)=>[colorWord(hex),colorWord(to[i])])));
    return (name,...args)=>{
      const original=frame(name,...args);
      const colors=name.startsWith("河畔")?trees:name==="フリーモント川橋"?bridge:null;
      if(!colors) return original;
      if(!cache.has(original)) {
        const pixels=original.pixels.slice(), words=new Uint32Array(pixels.buffer);
        for(let i=0;i<words.length;i++) words[i]=colors.get(words[i])??words[i];
        cache.set(original,{...original,pixels});
      }
      return cache.get(original);
    };
  }

  const sources=[
    ["国立公園局・旧農家の東正面とペンドルトン納屋","https://www.nps.gov/care/learn/historyculture/giffordhomestead.htm"],
    ["国立公園局・ギフォード旧農家の前庭","https://www.nps.gov/media/photo/gallery-item.htm?gid=3BE627AD-1DD8-B71B-0B9138E7C4415DED&id=3f3c2d67-1dd8-b71b-0b33-d4e2c34579b3&pg=0"],
    ["米国農務省・2024年7月22日の正射写真","https://apps.geo.fpac.usda.gov/geo-imagery/rest/services/naip/conus_naip/ImageServer/query?where=OBJECTID%20IN%20%28184559%2C184562%29&outFields=OBJECTID%2CName%2CQQDATE&returnGeometry=false&f=pjson"],
    ["州史跡台帳・フリーモント川橋の床と西側の歩道","https://ushpo.utah.gov/wp-content/uploads/2025/07/PRES-UT_Wayne-County_Scenic-Drive-and-Capitol-Gorge-Road-HD-compressed.pdf#page=12"],
    ["州史跡台帳・取り付け道と暗渠の地図","https://ushpo.utah.gov/wp-content/uploads/2025/07/PRES-UT_Wayne-County_Scenic-Drive-and-Capitol-Gorge-Road-HD-compressed.pdf#page=120"],
    ["国立公園局・園内案内図","https://home.nps.gov/care/planyourvisit/upload/Fruita-Area-Map-and-Guide.pdf#page=1"],
    ["国立公園局・フリーモント川の河畔植生","https://www.nps.gov/articles/000/ncpn_fremont-river-monitoring-at-capitol-reef-21.htm"],
    ["国立公園局・果樹園と灌漑の案内","https://www.nps.gov/care/learn/historyculture/orchards.htm"],
    ["国立公園局・果樹園と園路の地図","https://www.nps.gov/care/learn/historyculture/upload/Orchards-Jul-22-508.pdf#page=2"],
    ["ユタ地質調査所・フルータの地質図","https://ugspub.nr.utah.gov/publications/misc_pubs/mp-07-2.pdf#page=1"],
    ["米国地質調査所・フルータの地表標高","https://elevation.nationalmap.gov/arcgis/rest/services/3DEPElevation/ImageServer/query?where=OBJECTID%3D125534&outFields=OBJECTID%2CName%2CAcquisitionDate%2CStartDate%2CEndDate%2Ctitle&returnGeometry=false&f=pjson"],
    ...(landforms.sources??[]), ...(orchard.sources??[]),
  ];

  registerRegionalField({
    country:"usa",id:49,key:"utah",place:"ユタ州",name:"フルータの谷",
    site:"キャピトル・リーフ国立公園、フルータ歴史地区",landmark:"ギフォード旧農家の東玄関",
    description:"白い戸枠と小切妻があるギフォード旧農家から、前庭を抜けてシーニック・ドライブを渡る。南の草地に果樹とペンドルトン納屋があり、北ではフリーモント川が緩く曲がり、車道橋の下を流れる。対岸の淡い斜面と、コハブ・キャニオンの赤みを帯びた岩棚が谷底を囲む。",
    sources,terrain,fort,fortScale,
    build(art,{renderer,model,sceneryFrame}) {
      const ground=bakeTerrain(renderer,art.camera), terrainZ=ground.elevation;
      let offset=0;
      const frames=shadeScenery(orchard.shadeFrames(sceneryFrame));
      const scenery=createFieldScenery({...ground,elevation:(u,v)=>terrainZ(u,v)+offset},frames,terrain.colors.sky,pitch);
      const props=[riverBridge(terrainZ),...riparianProps(),...parkedCars(),...yardObjects(),...orchard.props,
        ...orchard.fenceProps(terrainZ),...(landforms.props??[])];
      for(const {label,parts,at,surface} of props) {
        model(label,parts,heading,surface);
        for(const [u,v,size,angle,motion,stretch,zOffset=0] of at) {
          offset=zOffset;
          scenery.place(label,u,v,size,angle,motion,stretch);
        }
      }
      offset=0;
      const volume=renderer.sculpt(fort.join(";"),1,1,fortBounds), pixelColors=palette(renderer);
      const stamp=document.createElement("canvas");
      renderer.drawStack(stamp,{...volume,pixelColors},heading);
      const [baseX,baseY]=field([enemyGate,0]);
      // 階段の先端を拠点の出撃点より奥へ置く。
      const [x0,y0]=field([fortOrigin[0]-12,fortOrigin[1]]);
      return {...scenery,terrain:ground,name:this.name,description:this.description,
        drawEnemyFort(ctx,x,y,scale) {
          const unit=fortScale*scale;
          ctx.drawImage(stamp,Math.round(x+(x0-baseX)*scale-volume.frameHalf*unit),
            Math.round(y+(y0-baseY)*pitch*scale-volume.floor*unit),Math.round(stamp.width*unit),Math.round(stamp.height*unit));
        },
      };
    },
  });
})();
