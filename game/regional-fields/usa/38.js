"use strict";

(() => {
  const {heading} = battleArt.camera;
  const yaw = heading*Math.PI/180, sin = Math.sin(yaw), cos = Math.cos(yaw);
  const gate = battleArt.fieldLayout?.forts[0] ?? 76;
  const base = 35, fortScale = 3.05, threshold = 33.5;
  const screen = (u,v) => [-(u-500)*sin-v*cos,(u-500)*cos-v*sin];
  const field = ([s,d]) => [500-s*sin+d*cos,-s*cos-d*sin];
  const clamp = n => Math.max(0,Math.min(1,n));
  const ease = n => { const t=clamp(n); return t*t*(3-2*t); };
  const mix = (a,b,t) => a+(b-a)*t;
  const times = (n,fn) => Array.from({length:n},(_,i)=>fn(i));
  const box = (x,y,z,w,d,h,p) => `b ${x} ${y} ${z} ${w} ${d} ${h} .18 ${p}`;
  const rod = (x,y,z,a,b,c,r,p) => `l ${x} ${y} ${z} ${a} ${b} ${c} ${r} ${p}`;
  const oval = (x,y,z,w,d,h,p) => `e ${x} ${y} ${z} ${w} ${d} ${h} ${p}`;
  const line = (material,points,width,edge=4,level) => ({shape:"line",material,points,width,edge,level});
  const area = (material,points,edge=6) => ({shape:"area",material,points,edge});

  const colors = {
    sky:"#a9c8d1", haze:"#879c85", ground:"#9d9e68", bluegrass:"#899564", needlegrass:"#aea46b",
    amber:"#a9a271", sage:"#87966d", green:"#83915d", woodland:"#587154", underwood:"#6b8154",
    rim:"#bcaa72", rimShade:"#9c975e", hollow:"#687649", inner:"#858957", bowl:"#a69a67",
    gravel:"#c9ba9b", gravelEdge:"#a5a078", lawn:"#a8a673", mowed:"#adb782",
    stair:"#c2ae83", stairNose:"#705d46", clay:"#9c8b66", silt:"#b1a479",
    wetSilt:"#909472", shallows:"#648e86", river:"#497f87", current:"#75a6aa", eddy:"#45797e",
    soil:"#79573b", furrow:"#a77d56", drySoil:"#66462d", mulch:"#b69b74",
  };

  // 砂州の張り出しと外岸の曲がりで、流路の幅も変わる。
  const riverBends = [
    [-1150,-572,109],[-730,-511,116],[-569,-499,112],[-413,-547,106],[-303,-580,112],[-211,-551,118],
    [-118,-479,124],[-25,-434,116],[89,-424,123],[168,-455,119],[268,-492,114],[339,-482,124],
    [405,-433,136],[460,-378,133],[519,-314,117],[570,-274,105],[627,-254,104],[700,-273,114],[798,-337,129],
    [913,-406,147],[1120,-390,128],[1520,-327,120],
  ];
  function riverAt(s) {
    const right=riverBends.findIndex(point=>point[0]>s);
    if(right<=0) return riverBends[right===0?0:riverBends.length-1].slice(1);
    const [x,d,w]=riverBends[right-1], [next,end,width]=riverBends[right];
    const t=(s-x)/(next-x), bank=mix(d,end,t)+3.8*Math.sin(s/24)+2.7*Math.sin(s/11.6);
    return [bank,mix(w,width,t)+5*Math.sin(s/79)];
  }
  const atBank = (s,offset) => [s,riverAt(s)[0]+offset];

  const g = 12*Math.PI/180, gc = Math.cos(g), gs = Math.sin(g);
  const garden = (x,y) => [-554+x*gc-y*gs,-140+x*gs+y*gc];
  const gardenRect = (material,x,y,w,d) => area(material,[[x-w,y-d],[x+w,y-d],[x+w,y+d],[x-w,y+d]]
    .map(([a,b])=>garden(a,b)),4);
  const exhibit = [screen(gate-8,0),screen(gate+23,0),[-323,-219],[-351,-192],[-398,-162],[-437,-145],garden(76,-9),garden(53,-6)];
  const stairTop = [558,-157];
  const villageTrail = [[-398,-162],[-427,-205],[-435,-269],[-420,-327],[-393,-369],[-339,-399],[-276,-410],
    [-221,-409],[-166,-395],[-109,-370],[-48,-346],[14,-336],[86,-330],[147,-318],[211,-316],
    [267,-303],[319,-285],[375,-262],[426,-242],[477,-224],[500,-191],[520,-169],stairTop];
  const returnTrail = [[147,-318],[176,-349],[209,-379],[248,-397],[288,-413],[320,-420]];
  const bankWalk = [320,350,386,419,453,488,523,553,568,590,613,642,677,710,750,792]
    .map((s,i)=>atBank(s,[26,27,24,26,25,30,25,26,26,22,20,19,20,21,26,34][i]));
  const upperLanding = [572,-191], lowerLanding = [595,-206], stairBottom = bankWalk[10];
  function stairTreads(a,b,top,bottom,count) {
    const dx=b[0]-a[0], dy=b[1]-a[1], norm=9/Math.hypot(dx,dy);
    const edge=(t,sign)=>[mix(a[0],b[0],t)-sign*dy*norm,mix(a[1],b[1],t)+sign*dx*norm];
    return times(count,i=>{
      const t=i/count, end=(i+1)/count, lip=[edge(t,-1),edge(t,1)], level=mix(top,bottom,t);
      return [{...area("stair",[...lip,edge(end,1),edge(end,-1)],1.9),level},line("stairNose",lip,2.2,1.2,level)];
    }).flat();
  }
  const lowerTrail = [[-437,-145],[-447,-91],[-431,-21],[-404,57],[-341,128],[-263,184],[-193,222],
    [-146,290],[-132,357],[-91,413],[-21,445],[61,457],[134,477],[207,514],[283,560],[369,614],[458,651]];
  const forecourt = [[-443,-282],[-420,-299],[-388,-287],[-349,-275],[-321,-280],[-304,-263],[-304,-231],[-329,-203],
    [-366,-181],[-411,-149],[-450,-133],[-473,-143],[-468,-186],[-445,-217]];
  const gardenRows = [
    [-47,-71,33,"トウモロコシ"],[-26,-75,33,"トウモロコシ"],[-2,-75,36,"豆"],
    [21,-73,35,"カボチャ"],[44,-61,24,"カボチャ"],
  ];
  const rackSite = garden(69,-31);
  const terrain = {base:"land",colors,
    walkableMaterials:["ground","bluegrass","needlegrass","amber","sage","green","lawn","gravel","gravelEdge","mowed"],
    features:[
      area("lawn",forecourt,11),line("gravelEdge",lowerTrail,12,8),line("mowed",lowerTrail,7),
      line("gravelEdge",exhibit,15,6),line("gravel",exhibit,9),
      line("gravelEdge",villageTrail,15,7),line("gravel",villageTrail,9),
      line("gravelEdge",returnTrail,9,6),line("gravel",returnTrail,5),
      line("gravelEdge",[returnTrail.at(-1),bankWalk[0]],7,4),
      line("green",bankWalk,17,5),line("mowed",bankWalk,10,4),
      line("gravelEdge",[stairTop,upperLanding,lowerLanding,stairBottom],13,4),
      line("stair",[upperLanding,lowerLanding],9,3,29),
      ...stairTreads(stairTop,upperLanding,base,29,3),...stairTreads(lowerLanding,stairBottom,29,22.5,3),
      area("soil",[[-70,-58],[33,-59],[46,-36],[47,12],[35,43],[19,54],[-57,53],[-77,37],[-86,7],[-85,-27]]
        .map(([x,y])=>garden(x,y)),5),
      ...gardenRows.flatMap(([y,a,b])=>[
        line("furrow",[garden(a,y),garden(b,y)],7.5,3),
        line("drySoil",[garden(a+3,y+7.5),garden(b-4,y+7.5)],3.8,2),
      ]),
      gardenRect("mulch",67,-32,22,14),
      line("mulch",[garden(44,6),garden(53,-6),garden(59,-19),rackSite],7.8,4),
    ],
  };

  // 二つの村跡に残る平底の住居跡。縁の一部は日向の草に溶け込む。
  const ruins = [
    [-138,-428,35,32,7.6],[-59,-403,27,26,5.7],[10,-386,27,24,7.7],[79,-377,31,26,6.6],
    [39,-266,43,43,12,true],[150,-244,43,45,12.5,true],[242,-227,28,27,7.4],
    [272,-358,32,28,7.3],[344,-371,35,32,8.3],[416,-338,34,29,7.7],[478,-293,29,26,7.3],
    [330,-211,28,26,6.7],[412,-167,49,46,14,true],[533,-99,45,41,12,true],[613,-103,24,23,6.4],
  ];
  const villageSites = indexTerrainFeatures(ruins.map(([s,d,w,h,deep,open],i)=>({
    ...area("hollow",times(12,j=>{
      const angle=j*Math.PI/6;
      return [s+w*1.2*Math.cos(angle),d+h*1.2*Math.sin(angle)];
    })), s,d,w,h,deep,open,phase:i*.89,
  })));

  function buildTerrain(renderer,camera) {
    const grid=createFieldTerrainGrid(), {cell,width,half,area,noise,hash,ramp}=grid;
    const court=base/cell, palette=Object.keys(colors);
    const ids=Object.fromEntries(palette.map((name,i)=>[name,i]));
    const lights=[.62,.72,.81,.89,.95,1,1.06,1.12,1.18];
    const shades=palette.map(name=>{
      const rgb=parseInt(colors[name].slice(1),16), channels=[rgb>>16,rgb>>8&255,rgb&255];
      return ramp(...lights.map(light=>channels.reduce((packed,c)=>(packed<<8)|Math.min(255,Math.round(c*light)),0)));
    });
    const heights=new Uint8Array(area), materials=new Uint8Array(area), top=new Uint16Array(area);
    const features=indexTerrainFeatures(terrain.features);
    const sections=times(3501,i=>riverAt(i-1750));
    let highest=court;
    for(let row=0;row<width;row++) for(let col=0;col<width;col++) {
      const i=row*width+col, u=500+(row-half)*cell, v=(half-col)*cell, [s,d]=screen(u,v);
      const broad=noise(s/106+8,d/78+4), tuft=noise(s/34+10,d/27+3), grain=hash(row,col);
      const patch=broad*.68+tuft*.32;
      let material=patch>.66?"needlegrass":patch>.53?"amber":patch<.29?"sage":patch<.41?"bluegrass":"ground";
      let light=4.56+broad*.48+tuft*.41+grain*.68;
      const back=ease((-v-199)/69), front=ease((v-246)/79);
      let z=base+(back+front*.65)*(2.8*Math.sin(s/78+d/93)+6.3*(broad-.44));
      const [bank,riverWidth]=sections[Math.round(s)+1750];
      const near=d-bank, far=-riverWidth-near;
      if(near<48 && far<36) {
        if(near<0 && far<0) {
          const inset=-Math.max(near,far);
          const bend=18+10*Math.sin(s/62)+5*Math.sin(s/27);
          const shoal=far> -bend || near> -9-9*tuft;
          const streak=Math.sin((near+3*Math.sin(s/43))/5.6);
          z=7;
          if(far> -bend*.56 && s>83 && s<720 && broad>.35) {
            z=7+5*ease((far+bend*.56)/6);
            material=tuft>.53?"wetSilt":"silt";
            light=4.55+tuft+grain*.7;
          } else {
            material=shoal?"shallows":streak>.963 && tuft>.37?"current":patch<.31?"eddy":"river";
            light=4.12+.8*broad+.9*noise(s/60,inset/5)+.42*grain;
          }
        } else {
          const bankDistance=Math.max(near,far), outer=near<0;
          const lip=outer?29:42;
          const land=base+(outer?8.5:0)*ease((bankDistance-9)/26);
          z=mix(9,land,ease(bankDistance/lip));
          material=bankDistance<7?"wetSilt":bankDistance<15?"silt":bankDistance<27?"clay":outer?"underwood":tuft>.47?"green":"needlegrass";
          light=4.26+.77*broad+.68*tuft+.56*grain;
        }
      } else if(far>=36) {
        const shelf=ease((far-36)/63), rise=11+13*broad+5*Math.sin(s/111);
        z=base+7+shelf*rise;
        material=patch>.57?"underwood":"woodland";
        const ridge=riverWidth+bank-177+Math.sin(s/103)*33;
        if(d<ridge-300) { material=d<ridge-344?"sky":"haze"; z=5; }
      }
      if(near>29 && back>.16) {
        for(const rim of villageSites(s,d)) {
          const dx=(s-rim.s)/rim.w, dy=(d-rim.d)/rim.h;
          const ring=Math.hypot(dx,dy)+.032*Math.sin(dx*12+dy*6+rim.phase)+.039*(tuft-.5);
          if(ring>1.13) continue;
          const cut=ease((.93-ring)/(rim.open?.42:.63)), shoulder=ease((1.09-ring)/.19)*ease((ring-.65)/.25);
          z=mix(z,base-rim.deep,back*cut)+back*(rim.open?3.85:2.35)*shoulder;
          const sunlight=dx*.24-dy*.73;
          if(rim.open && ring<.55+tuft*.05) material="bowl";
          else if(ring<.83+tuft*.06) material=sunlight>.16?"inner":"hollow";
          else if(shoulder>.32 && (rim.open || grain+tuft>.97)) material=sunlight>-.02?"rim":"rimShade";
          light+=.38*shoulder-.39*cut+(rim.open?.96:.42)*sunlight*(shoulder+cut);
        }
      }
      for(const feature of features(s,d)) {
        const weight=feature.weight(s,d);
        if(weight>.17 && (weight>.93 || grain<.39+.61*weight)) material=feature.material;
        if(feature.level!==undefined && weight>0) z=mix(z,feature.level,weight);
      }
      // 木戸の敷居まで平らな広場をつなぎ、草地の低い段丘は川岸の側だけに残す。
      if(u<gate+27 && u>gate-195 && Math.abs(v)<121) z=base;
      const combat=u>=gate-25 && u<=952 && Math.abs(v)<=192;
      if(combat) z=base;
      if(material==="ground" || material==="bluegrass" || material==="amber" || material==="needlegrass") {
        if(grain>.9 && tuft>.4) light+=.72;
        else if(grain<.075 && broad<.59) light-=.59;
      }
      if(material==="soil" || material==="mulch" || material==="furrow" || material==="drySoil") light+=grain*.84;
      const height=Math.round(z/cell);
      heights[i]=height; materials[i]=ids[material]; top[i]=Math.min(8,Math.max(0,Math.floor(light)));
      highest=Math.max(highest,height);
    }
    for(let row=0;row<width;row++) for(let col=0;col<width;col++) {
      const i=row*width+col;
      top[i]=shades[materials[i]]+Math.max(0,Math.min(8,top[i]));
    }
    const ground=bakeFieldTerrain(renderer,camera,grid,court,heights,top,highest,(row,col,i,z)=>{
      const height=heights[i], layers=height-z, kind=palette[materials[i]];
      const side=height<court && layers<4 && /^(silt|wetSilt|clay|green|stair)$/.test(kind)?ids.clay:materials[i];
      return shades[side]+2+Math.floor(hash(row>>1,col>>2)*2)+(z%4===0?1:0);
    });
    ground.materialAt=(u,v)=>palette[materials[(Math.round((u-500)/cell)+half)*width+half-Math.round(v/cell)]];
    return ground;
  }

  // 芝土を載せた円屋根。煙穴と木の風よけは同じ断面の中に置く。
  const lodge = [oval(0,-4,0,30.8,31,20.2,"sun")];
  for(let y=-32;y<=23;y+=2) for(let x=-29;x<=29;x+=2) {
    const q=(x/30.8)**2+((y+4)/31)**2;
    const ragged=Math.sin(x*2.93+y*.77)*Math.sin(y*2.38-x*1.23);
    if(q>.965 || ragged<-.65) continue;
    const z=20.2*Math.sqrt(1-q);
    const change=Math.sin(x*.20+y*.25)*.48+Math.sin(y*.19-x*.11)*.31+ragged*.32;
    const pigment=change>.42?"moss":change<-.55?"gold":"sun";
    lodge.push(oval(x,y,z-.38,1.8,1.72,.6+Math.max(0,ragged)*.81,pigment));
    if(ragged>.75) lodge.push(rod(x,y,z-.2,x+.61,y+.45,z+1.32,.45,pigment));
  }
  lodge.push(`t 0 -4 17.5 3.8 7.5 5.6 1 wood`,`t 0 -4 15.2 7.5 4.5 5.4 1 void`,
    oval(0,-4,16.05,4.4,4.25,.69,"ink"),
    "b 0 26 4.8 6.3 11 5.5 0 void",box(-.33,27.75,4.5,5.6,.67,4.5,"ink"),
    box(0,27,10.4,7.6,7.35,.85,"wood"),oval(0,25.6,10.9,7.5,7.55,2.25,"sun"));
  for(const side of [-1,1]) {
    for(let i=0;i<8;i++) {
      const x=side*(6.43+(i%3)*.41), y=19.08+i*1.65, tip=13.8-(i%4)*.73;
      lodge.push(rod(x,y,.05,x*1.03,y-.32,tip,.91,["tea","tan","ash","wood"][i%4]));
    }
    for(let i=0;i<9;i++) {
      const angle=(i*.199+.27)*Math.PI, x=side*30.8*Math.sin(angle), y=-4+30.6*Math.cos(angle);
      lodge.push(rod(x,y,1.4,x*.92,-4+(y+4)*.92,4.85,.44,i%3?"wood":"tan"));
    }
    lodge.push(rod(side*7.1,30.87,0,side*7.0,32.65,11.16,1.22,"tan"),
      rod(side*9.85,30.46,0,side*8.6,27.5,8.3,.63,"wood"),
      rod(side*13.4,25.5,0,side*10.8,22,8.4,.57,"tan"),
      rod(side*6.7,34.8,7.7,side*6.7,20.4,8.4,.47,"tea"));
  }
  for(let x=-5;x<=5;x+=1.67) lodge.push(rod(x,20.5,8.8,x,34.25,8.8,.95,x<0?"wood":"tan"));
  lodge.push(rod(-8.5,33.45,9.73,8.5,33.45,10.32,1.15,"tan"),
    rod(-8,33.57,11.69,8,33.57,11.7,.87,"ash"),
    box(0,threshold-4.5,.2,5.32,4.5,.23,"tan"));

  const lodgeColors = {
    sun:["#8a794f","#a2915e","#b6a86f"], moss:["#778052","#85905b","#9ba16a"],
    gold:["#8f7b50","#a78f5c","#bba975"], wood:["#564832","#75664d","#918469"],
    tea:["#5c4e3a","#786950","#9f8870"], tan:["#87765e","#aa9878","#c7b794"],
    ash:["#817761","#a19880","#c5bda5"], ink:["#282923","#37342a","#464136"],
  };

  function lodgeSprite(renderer) {
    const volume=renderer.sculpt(lodge.join(";"));
    const colors=[0];
    for(const [material,tints] of Object.entries(lodgeColors)) {
      const sample=renderer.sculpt(box(0,0,0,2,2,2,material));
      const brightest=Math.max(...sample.data);
      for(const [i,tint] of tints.entries()) {
        const rgb=parseInt(tint.slice(1),16);
        colors[brightest-2+i]=(0xff000000|((rgb&255)<<16)|(rgb&0xff00)|(rgb>>>16))>>>0;
      }
    }
    const canvas=document.createElement("canvas");
    renderer.drawStack(canvas,{...volume,pixelColors:colors},heading);
    return {canvas,volume};
  }

  const rack = [];
  for(const x of [-11,11]) for(const y of [-4.5,4.5]) {
    rack.push(rod(x,y,0,x+.3,y*.96,15.8,1.3,"wood"),rod(x,y,8,x*.58,y,14.1,.91,"tea"));
  }
  for(const y of [-4.5,4.5]) rack.push(rod(-13,y,14.8,13,y,14.8,1.17,y<0?"wood":"tea"));
  for(const [i,x] of [-11,-7,-2,2.5,7,11].entries()) {
    rack.push(rod(x,-5.5,15.15,x,4.95,15.15,.65,i%2?"tea":"tan"));
    if(i<5) {
      const z=8.35+(i%3)*.85;
      rack.push(rod(x,4.9,15.2,x+.66,6.1,z+.6,.42,"tan"),
        oval(x+.66,6.1,z,1.27,.88,2.56,["sun","gold","clay"][i%3]),
        rod(x+.55,6.05,z+1.2,x+.22,5.98,z+2.8,.5,"gold"));
    }
  }
  rack.push(oval(-6,-2,15.65,2.15,1.32,.63,"gold"),oval(4,-1.2,15.65,2.92,1.36,.68,"sun"),
    rod(12,-3,14.7,15,-5,0,.72,"wood"),rod(12,-7,14.7,15,-9,0,.72,"tan"));
  for(let i=1;i<6;i++) rack.push(rod(15-i*.44,-5+i*.24,i*2.38,15-i*.44,-9+i*.24,i*2.38,.53,"tan"));

  const corn = [], squash = [], beans = [], sunflowers = [];
  for(const [x,y,h,lean] of [[-4,0,15,-1],[0,-2,18,1],[4,1,14,1]]) {
    corn.push(rod(x,y,0,x+lean,y,h,.79,"moss"),rod(x+lean,y,h-1.2,x+lean,y-.3,h+2.1,.57,"gold"));
    for(const [z,s] of [[4,-1],[7,1],[10,-1],[12,1]]) {
      corn.push(rod(x,y,z,x+4.05*s,y+s,z+2.1,1.04,z===7?"lime":"moss"),
        rod(x+3*s,y+s,z+1.85,x+4.8*s,y+s,z+.9,.63,"moss"));
    }
    corn.push(oval(x+1,y,8.2,1.09,.88,1.89,"gold"));
  }
  for(const [x,y] of [[-4,-3],[1,2],[5,-3],[-3,3],[2,-1]]) {
    squash.push(rod(0,0,.55,x,y,1.4,.62,"moss"),oval(x,y,1.52,3.05,2.65,1.25,"moss"));
    beans.push(rod(x,y,0,x-.5,y+.8,6.7,.72,"moss"),oval(x+.3,y+.6,3.1,1.71,1.45,1.1,"moss"),
      oval(x-.4,y+.85,5.35,2.21,1.82,1.54,"lime"));
  }
  squash.push(oval(-4.1,1.1,1.35,2.35,2.08,1.78,"sun"),oval(3,-2,1.35,1.9,1.71,1.59,"gold"));
  for(const [x,y,h] of [[-3,1,10],[0,-1,13],[3,0,9]]) {
    sunflowers.push(rod(x,y,0,x-.64,y,h,.55,"moss"),rod(x,y,5,x+2.8,y-1,6.3,.65,"lime"),
      oval(x-.64,y,h,1.95,.87,1.83,"gold"),oval(x-.64,y+.7,h,.89,.6,.84,"tea"));
  }

  const rails = [rod(-7,-.62,0,-7.3,-.4,4.9,.59,"wood"),rod(7,.72,0,7.3,0,5.25,.71,"tea"),
    rod(-8,-.45,2.1,8,.39,2.21,.58,"wood"),rod(-8,.05,4.04,8,.1,3.81,.55,"tan")];
  const sign = [rod(-4,0,0,-4,0,6.1,.79,"wood"),rod(4,0,0,4,0,6.1,.79,"wood"),
    box(0,0,6,5.55,1.35,1.84,"tea"),box(0,.6,6.55,4.8,1.2,1.4,"tan"),
    rod(-3,1.78,6.2,3,1.78,6.2,.37,"wood"),rod(-3,1.49,7.4,2,1.49,7.4,.38,"moss")];
  const bench = [rod(-4,-1,0,-4,-1,3,.77,"tea"),rod(4,-1,0,4,-1,3,.77,"tea"),
    box(0,0,3.1,6.9,2.4,.55,"wood"),rod(-6,1.3,3.2,6,1.3,3.2,.61,"tan")];

  function cottonwood(seed) {
    const parts=[rod(0,0,0,1,0,22+seed,2,"wood"),rod(1,0,13,-5,3,26,1.15,"tan"),
      rod(0,0,4,-4,3,.4,1.04,"tea"),rod(0,0,6,5,1,.54,1.04,"wood")];
    for(let i=0;i<8;i++) {
      const a=i*2.399+seed, x=Math.cos(a)*(7+i*.3), y=Math.sin(a)*(6+i*.47);
      const h=21+6*Math.sin(a+seed)+i*1.17;
      parts.push(rod(1,0,11+i*.58,x,y,h,.92,"wood"),oval(x,y,h+2,7+i%3,5+i%3,5+i%4,"moss"),
        oval(x-1,y-1,h+5,4+i%3,3+i%3,2+i%3,i%4===0?"lime":"moss"));
    }
    return parts;
  }
  const willow = [rod(0,0,0,-4,1,10,.76,"wood"),rod(1,0,0,4,1,10,.71,"wood"),
    oval(-4,0,7,7.3,4.2,4.85,"moss"),oval(2,-2,9,6.5,5.4,6.4,"moss"),oval(7,1,5,5.9,4,3.6,"moss"),
    oval(-4,-1,10,5.2,4,2.2,"lime"),oval(4,-2,11,3.4,3.2,2.25,"moss")];
  function grasses(seed) {
    const parts=[oval(0,0,.45,4.3,3.3,.61,"moss")];
    for(let i=0;i<11;i++) {
      const a=i*2.4+seed, x=Math.cos(a)*(2+i%4), y=Math.sin(a)*(2+i%3), h=2.6+(i*3+seed)%6;
      const dx=Math.cos(a)*2, dy=Math.sin(a)*2;
      parts.push(rod(x*.61,y*.61,0,x+dx,y+dy,h,.47,i%3===0?"tea":"moss"));
      if(i%3===1) parts.push(rod(x+dx*.86,y+dy*.86,h-.8,x+dx,y+dy,h+1.55,.57,i%2===0?"gold":"tan"));
    }
    return parts;
  }
  const flax = [rod(-4,0,0,-4,.5,5,.59,"moss"),rod(0,1,0,-1,1,7,.58,"moss"),rod(3,0,0,4,-1,5,.54,"moss"),
    oval(-4,.5,5,1.3,1.2,1.13,"lil"),oval(-1,1,7,1.6,1.2,1.1,"lil"),oval(4,-1,5,1.55,1.17,1.2,"ice")];
  const dryGrass=["e -5 0 1.4 4.8 3.4 1.5 moss","e 1 0 1.8 5.8 4 2 moss","e 6 0 1 2.8 2.2 1.25 lime",
    "l -5 0 1 -2 -2 6 .65 tan","l -1 1 2 0 3 5 .75 tan","l 4 0 1 6 1 6 .62 wood"];

  // 点在する小物の手前に、菜園・河畔林・住居跡をそれぞれ一つの中景として読ませる。
  const gardenCluster = [
    box(0,0,.45,30,20,.45,"clay"),
    rod(-17,-8,.5,-18,-8,18,.9,"moss"),rod(-17,-8,8,-11,-8,11,.75,"lime"),
    rod(-7,-6,.5,-6,-6,22,1,"moss"),rod(-7,-6,11,-13,-6,15,.82,"lime"),
    rod(4,-8,.5,5,-8,19,.92,"moss"),rod(4,-8,8,10,-8,12,.75,"lime"),
    rod(15,-5,.5,16,-5,16,.84,"moss"),rod(15,-5,7,21,-5,10,.71,"lime"),
    oval(-15,7,1.6,5.4,4.4,1.5,"moss"),oval(-6,8,1.7,6.1,4.9,1.6,"lime"),
    oval(5,7,1.6,5.6,4.5,1.55,"moss"),oval(15,8,1.45,5.1,4.1,1.35,"gold"),
    rod(-27,14,.5,27,14,.5,.72,"wood"),rod(-27,14,.5,-27,14,8,.75,"tea"),
    rod(27,14,.5,27,14,8,.75,"tea"),rod(-5,14,.5,-5,14,6,.58,"tan"),
    rod(-26,14,6,26,14,6,.5,"tan"),
  ];
  const riversideGrove = [
    rod(-19,-5,0,-18,-5,25,1.8,"wood"),rod(-18,-5,14,-27,-2,31,1.05,"tan"),
    oval(-27,-2,31,13,10,8,"moss"),oval(-16,-4,34,15,11,9,"lime"),
    rod(1,3,0,2,3,34,2.15,"wood"),rod(2,3,18,12,7,38,1.2,"tan"),
    oval(12,7,39,16,12,10,"moss"),oval(-1,2,42,17,13,10,"lime"),
    rod(22,-4,0,21,-4,23,1.55,"wood"),oval(23,-4,28,14,11,8,"moss"),
    oval(-30,8,6,10,7,4,"moss"),oval(-7,10,7,12,8,4,"moss"),oval(18,9,6,11,8,4,"lime"),
  ];
  const dwellingCluster = [
    oval(-17,5,1.1,16,12,1.1,"tan"),oval(-17,5,2.05,11,7,1.05,"clay"),
    oval(17,-4,1.05,14,10,1.05,"tea"),oval(17,-4,1.95,9,6,1,"moss"),
    oval(2,16,.85,10,8,.9,"wood"),oval(2,16,1.65,6,4,1,"clay"),
    rod(-31,1,.5,-31,1,7,.65,"wood"),rod(31,-6,.5,31,-6,6,.65,"tea"),
    rod(-27,13,.5,-20,18,.5,.56,"tan"),rod(24,7,.5,30,12,.5,.56,"tan"),
  ];

  const farTrees = [-658,-623,-589,-534,-500,-474,-454,-429,-397,-364,-329,-302,-272,-249,-233,-211,-184,-153,
    -118,-95,-65,-39,-13,15,45,69,104,138,166,195,235,268,296,334,374,405,433,465,492,519,543,575,607,
    641,667,690,715,753,791,823,849,878,920];
  const vegetation = [
    ["草の穂",-627,28,52,29,17],["草の穂",-550,237,42,51,18],["草の穂",-458,282,39,34,13],
    ["草の穂",-300,384,51,38,13],["草の穂",-172,450,45,49,13],["草の穂",84,514,42,39,16],
    ["草の穂",393,582,77,37,16],["草の穂",576,549,63,48,21],["草の穂",675,532,43,29,18],
    ["草の穂",617,186,54,52,16],["草の穂",697,255,57,64,15],
    ["草原の低木",-583,129,42,37,10],["草原の低木",-406,262,52,28,13],
    ["草原の低木",300,550,39,30,8],["草原の低木",644,462,42,60,12],
    ["青いアマ",-496,102,29,29,9],["青いアマ",-338,309,28,29,6],["青いアマ",454,577,25,33,9],
    ["草の穂",-210,-449,28,20,6],["草の穂",-69,-335,18,17,5],["草の穂",-27,-300,38,7,6],
    ["草の穂",288,-159,38,20,8],["草の穂",588,-80,45,19,8],["草の穂",705,-145,36,23,10],
    ["草原の低木",687,-197,44,22,9],
  ];

  registerRegionalField({
    country:"usa",id:38,key:"north-dakota",place:"ノースダコタ州",name:"ナイフ川インディアン村落国定史跡",
    site:"スタントン北郊、ナイフ川インディアン村落国定史跡",landmark:"復元ヒダツァ・アースロッジ",
    description:"芝土で覆ったアースロッジには、丸い屋根の頂に煙穴があり、低い入口には木が組まれている。そばの菜園ではトウモロコシや豆、カボチャを育て、干し棚で収穫物を乾かす。砂利のビレッジ・トレイルは、住居の跡が浅い円形のくぼみとして残る二つの村跡を結ぶ。サカカウィア村跡から階段を下ると、蛇行するナイフ川沿いの草道に出る。戦場では、園路の距離を縮め、草原の一部を進軍路にしている。",
    sources:[
      ["米国国立公園局・公園案内図とパンフレット","https://www.nps.gov/knri/learn/historyculture/knribrochure.htm"],
      ["米国国立公園局・ビレッジ・トレイルと村跡の航空写真","https://www.nps.gov/thingstodo/walk-the-village-trail.htm"],
      ["米国国立公園局・復元アースロッジの外観と見取り図","https://www.nps.gov/knri/learn/historyculture/earthlodge.htm"],
      ["米国国立公園局・復元住居と菜園の写真","https://www.nps.gov/knri/index.htm"],
      ["米国国立公園局・ヒダツァの人々とアースロッジ","https://www.nps.gov/articles/knri-hidatsa-women-earthlodges-cultural-landscape.htm"],
      ["米国国立公園局・ヒダツァの菜園","https://www.nps.gov/knri/learn/historyculture/the-gardens.htm"],
      ["米国国立公園局写真資料・円形の住居跡","https://npgallery.nps.gov/AssetDetail/7c95596a-11f8-45fa-ba5b-9665ca2e011f"],
      ["米国国立公園局・ナイフ川の蛇行と河岸の写真","https://www.nps.gov/knri/learn/nature/index.htm"],
      ["米国国立公園局・在来草原と河畔林の植物","https://www.nps.gov/knri/learn/nature/plants.htm"],
    ],
    terrain,fort:lodge,fortScale,
    build(art,{renderer,model,sceneryFrame}) {
      const ground=buildTerrain(renderer,art.camera);
      const scenery=createFieldScenery(ground,sceneryFrame,colors.sky,art.camera.pitch);
      const place=(name,point,size,angle=heading)=>scenery.place(name,...field(point),size,angle);
      model("トウモロコシ",corn,12,true);
      model("豆",beans,12,true);
      model("カボチャ",squash,12,true);
      model("ヒマワリ",sunflowers,12,true);
      model("収穫物の干し棚",rack,-2,true);
      model("菜園の木柵",rails,12,true);
      model("園路の解説板",sign);
      model("木の腰掛け",bench);
      model("菜園のまとまり",gardenCluster,12,true);
      model("河畔林のまとまり",riversideGrove,heading,true);
      model("住居跡のまとまり",dwellingCluster,heading,true);
      place("菜園のまとまり",garden(-19,-30),1.42,12);
      place("河畔林のまとまり",atBank(463,48),1.54,heading+8);
      place("住居跡のまとまり",[-92,-397],1.82,heading-10);
      place("収穫物の干し棚",rackSite,1.86,-2);
      for(const [i,[y,a,b,crop]] of gardenRows.entries()) {
        const spacing=[16,17,14,18,19][i];
        for(let x=a+4;x<b;x+=spacing) {
          place(crop,garden(x,y+(x%3)*.77),.97+((x+y+180)%9)*.036,12);
          if(i===1 && x%3!==0) place("豆",garden(x-3,y+6),.72,12);
        }
      }
      for(const [x,y] of [[-84,-27],[-78,-52],[-73,-58],[-60,-60],[-47,-59],[-32,-61]])
        place("ヒマワリ",garden(x,y),1.05,12);
      const fence=[[-92,-19],[-88,-47],[-74,-65],[-45,-68],[-13,-67],[17,-67],[38,-62]];
      for(let i=1;i<fence.length;i++) {
        const [x,y]=fence[i-1], dx=fence[i][0]-x, dy=fence[i][1]-y;
        const count=Math.max(1,Math.round(Math.hypot(dx,dy)/15));
        const angle=Math.round(Math.atan2(dy,dx)*180/Math.PI+12);
        for(let j=0;j<count;j++) place("菜園の木柵",garden(x+(j+.5)*dx/count,y+(j+.5)*dy/count),1.06,angle);
      }
      for(const [s,d,a] of [[-482,-133,18],[-438,-276,-57],[-129,-378,26],[99,-310,8],[248,-287,24],
        [399,-250,17],[535,-166,20],[583,-258,-9],[667,-242,-18]]) place("園路の解説板",[s,d],1.23,a);
      for(const [s,d,a] of [[-461,-181,22],[-401,-341,-37],[91,-313,9],[370,-249,23],[628,-239,-15]])
        place("木の腰掛け",[s,d],1.19,a);

      for(let n=0;n<4;n++) model("ハコヤナギ"+n,cottonwood(n),heading,true);
      model("川岸のヤナギ",willow,heading,true);
      model("草原の低木",dryGrass,heading,true);
      model("青いアマ",flax,heading,true);
      for(let n=0;n<3;n++) model("草の穂"+n,grasses(n),heading,true);
      for(const [i,s] of farTrees.entries()) {
        const [bank,w]=riverAt(s), row=25+(i*17)%34;
        place("ハコヤナギ"+i%4,[s,bank-w-row],.87+(i*13)%29*.018,i%8*45);
        if(i%5!==2) place("川岸のヤナギ",[s-9,bank-w-11-i%5*3],.76+i%4*.21,i%6*60);
        if(i%3===0) place("ハコヤナギ"+(i+1)%4,[s+9,bank-w-row-45],.92+i%7*.1,i%4*90);
      }
      for(const [i,s] of [-620,-588,-565,-550,-501,-477,-443,-371,-230,128,206,246,278,408,479,600,618,648,674,711,755].entries()) {
        place("川岸のヤナギ",atBank(s,12+i%4*4),.65+(i%5)*.13,i%8*45);
        if(i%3===0 && (s<-370 || s>610)) place("ハコヤナギ"+i%4,atBank(s-12,39),.9+i%4*.12,i%8*45);
      }
      for(const [i,[plant,s,d,w,h,count]] of vegetation.entries()) {
        for(let j=0;j<count;j++) {
          const angle=i*1.79+j*2.399, radius=Math.sqrt((j+.5)/count);
          const where=[s+Math.cos(angle)*w*radius,d+Math.sin(angle)*h*radius];
          const [u,v]=field(where);
          if(u>=gate-34 && u<=975 && v>-208 && v<249) continue;
          if(villageSites(...where).some(rim=>Math.hypot((where[0]-rim.s)/rim.w,(where[1]-rim.d)/rim.h)<1.13)) continue;
          if(!["ground","bluegrass","needlegrass","sage","green","amber","lawn"].includes(ground.materialAt(u,v))) continue;
          const kind=plant==="草の穂"?plant+(i+j)%3:plant;
          place(kind,where,.76+((i*7+j*5)%13)*.067,((i+j)%8)*45);
        }
      }
      for(const [i,where] of [[-651,58],[-549,146],[-479,251],[-398,302],[-96,520],
        [387,599],[531,602],[631,528],[740,568],[-240,-455],[660,-182],[645,163],[603,277]].entries())
        place("川岸のヤナギ",where,.61+i%5*.1,((i*5)%8)*45);
      let fort;
      return {name:this.name,description:this.description,paint:scenery.paint,paintTerrain:scenery.paintTerrain,
        drawEnemyFort(ctx,x,y,scale) {
          fort??=lodgeSprite(renderer);
          const {canvas,volume}=fort;
          const size=scale*fortScale;
          ctx.drawImage(canvas,Math.round(x+(threshold*sin-volume.frameHalf)*size),
            Math.round(y-(threshold*cos*art.camera.pitch+volume.floor)*size),
            Math.round(canvas.width*size),Math.round(canvas.height*size));
        }};
    },
  });
})();
