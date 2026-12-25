"use strict";

(() => {
  // 海面を第0層とし、石灰岩・草地・石垣を同じ水平断面に詰める。
  // 戦場座標 (u,v) は、キャラのモデル座標では (x,y)=(-v,u-500)。
  function createNakijinTerrain(renderer, camera) {
    const grid=createFieldTerrainGrid();
    const {cell,half,width,area,ramp,clamp,hash,noise}=grid;
    const court = 15;
    const angle = camera.heading * Math.PI/180, sin = Math.sin(angle), cos = Math.cos(angle);
    const land = new Uint8Array(area), height = new Uint8Array(area), top = new Uint8Array(area);
    const ocean = ramp(0x286b80,0x27788a,0x2e8793,0x389b9f,0x4faeaa,0x71c5b5,0x9ad4bf,0xc9e6cb);
    const reef = ramp(0x477e83,0x599d96,0x7bb9a8);
    const lawn = ramp(0x778954,0x83985c,0x8fa267,0x9aab70,0xa6b67b,0xb4bf86);
    const woods = ramp(0x526e51,0x607b52,0x6c8456,0x788f59,0x869b62);
    const rock = ramp(0x59575b,0x706a68,0x8c8478,0xaaa08b,0xc1b59c,0xd7c9a9);
    const stone = ramp(0x58595a,0x73736d,0x88887c,0xa49f8d,0xbeb8a0,0xd6cfb2);
    const trail = ramp(0xb7ae8e,0xc8bd9a,0xd3c7a6,0xe0d3b0);
    const beach = ramp(0xcebb95,0xdecba6,0xe8dbb7);
    function wallV(u) {
      return -289 + 54*Math.sin(u/111) + 27*Math.sin((u-170)/59) + 11*Math.cos(u/41);
    }
    function outerWallV(u) { return -534+86*Math.sin((u+130)/168)+36*Math.sin(u/62); }
    // 干潮時に頭を出す石灰岩。位置は海岸沿いの距離と、岸から沖への距離で指定。
    const shoals=[[-540,39,32,17,5],[-512,47,10,9,3],[-245,56,23,15,5],[-213,52,12,9,3],
      [13,36,38,15,6],[43,48,14,10,3],[373,41,27,14,5],[407,47,14,11,3],[544,67,14,8,3]];
    let highest = court;
    for (let row=0; row<width; row++) {
      const u=500+(row-half)*cell, run=u-500;
      const wall=wallV(u);
      const outer=outerWallV(u);
      for (let col=0; col<width; col++) {
        const v=(half-col)*cell, i=row*width+col;
        const side=-run*sin-v*cos, depth=run*cos-v*sin;
        const fine=noise(u/27,v/27), wide=noise(u/104,v/104);
        const endRim=(512+sin*side)/cos, sideRim=(204+cos*side)/(-sin);
        const round=Math.max(0,175-Math.abs(endRim-sideRim));
        const rim=Math.min(endRim,sideRim)-round*round/700;
        const shore=rim+66+42*Math.sin(side/88)+23*Math.sin(side/31)+14*Math.sin(side/13)
          +26*(wide-.5)+15*(fine-.5)-depth;
        if (shore<0) {
          const channel=-shore + 28*(wide-.5);
          const surf=Math.abs(shore + 7 + fine*5);
          let shade=clamp(Math.floor(6.4 - channel/42 + (wide-.5)*1.7),0,6);
          const streak=noise(side/49,depth/8);
          const ripple=depth+8*Math.sin(side/78);
          const wave=(ripple%29+29)%29 < 3.3 && noise(side/31,Math.floor(ripple/29)*7)>.72;
          if (surf<4 || (channel<78 && streak>.90)) shade=7;
          else if (wave) shade=Math.min(7,shade+2);
          else if (streak>.84) shade=Math.min(shade+1,7);
          top[i]=ocean+shade;
          if (channel>18 && channel<165 && wide+.22*fine>.89 && streak<.77)
            top[i]=reef+Math.min(2,Math.floor(3*fine));
          if (shore > -95) for (const [along,off,w,d,rise] of shoals) {
            const t=1-((side-along)/w)**2-((shore+off)/d)**2 + .5*(fine-.5);
            if (t>0) {
              land[i]=height[i]=Math.ceil(t*rise);
              top[i]=rock+clamp(3+Math.floor(3*fine),3,5);
            } else if (t>-.6 && !height[i]) top[i]=ocean+(t>-.28?7:5);
          }
          continue;
        }
        // 湾と岬に応じて、低い砂浜・波食棚・切り立った岩壁の幅を変える。
        const cove=noise(side/82,17), toe=8+22*cove;
        const cliff=34+18*cove+8*Math.sin(side/18);
        let h=shore<toe ? 1 : shore<cliff ? 2+Math.floor((shore-toe)/(cliff-toe)*3)
          : Math.min(court,5+Math.floor((shore-cliff)*(.65+.8*wide)));
        const yard=Math.max(Math.abs(run)-470, Math.abs(v)-183);
        const hill=Math.max(0,Math.min(1,(-v-165)/210)) *
          (10 + 10*Math.sin(u/135) + 8*Math.cos(v/128) + 13*wide);
        if (h===court && yard>0) h+=Math.round(hill*clamp(yard/54,0,1));
        if (yard<=0) h=court;
        land[i]=h;
        let color;
        if (h===1) color=beach+Math.min(2,Math.floor(3*fine));
        else if (h<court) color=rock+clamp(Math.floor(2.5+wide*2+fine),2,5);
        else {
          const t=wide*.66+fine*.34;
          color=v < -200 ? woods+clamp(Math.floor(t*5),0,4) : lawn+clamp(Math.floor(t*6),0,5);
          // 城内の石敷きの道が両陣を結ぶ。道端にはところどころ芝が食い込む。
          const pathWidth=39+12*Math.cos(u/110)+18*(wide-.5);
          const verge=Math.abs(v-14*Math.sin(u/107))-pathWidth;
          if (Math.abs(run)<475 && verge<6*(fine-.35)) {
            const r=Math.floor(v/15), off=u+((r&1)?14:0);
            const joint=(off%32+32)%32 < 2.2 || (v%15+15)%15 < 2.2;
            color=trail+(joint?0:1+Math.floor(hash(Math.floor(off/32),r)*3));
          }
        }
        height[i]=h; top[i]=color;
        // 二条の城壁は尾根に沿って蛇行する。途切れた箇所が郭の入口。
        const innerGap=Math.abs(u-535)<16 || Math.abs(u-75)<12;
        const dist=Math.min(innerGap?Infinity:Math.abs(v-wall),Math.abs(v-outer));
        if (h>=court && dist<21) {
          const courses=Math.min(10,Math.ceil((21-dist)*.86));
          height[i]=h+courses;
          top[i]=stone+clamp(3+Math.floor(2.6*hash(col>>1,row>>1)),3,5);
        }
        highest=Math.max(highest,height[i]);
      }
    }

    const terrain=bakeFieldTerrain(renderer,camera,grid,court,height,top,highest,(row,col,i,z)=>{
      const course=Math.floor(z/2), stagger=(course&1)*2;
      const block=hash((col+stagger)>>2,(row+stagger)>>2)+hash(course,3)*.24;
      const shade=clamp(Math.floor(block*3)+(z%2),0,4);
      if (z>land[i]) return stone+shade;
      if ((half-col)*cell < -182 && land[i]>=court && z>=land[i]-3)
        return woods+Math.min(3,1+(shade>>1));
      return rock+shade;
    });
    return {...terrain,wallV,outerWallV};
  }

  function createOkinawaField(art, {renderer,model,stamp,heading,sceneryFrame}) {
    // 上下の赤瓦の屋根に反った軒を付け、正面の唐破風と龍柱を +y 側に置く。
    function hipRoof(base, w, d, rise) {
      const parts = [`b 0 -3 ${base} ${w} ${d} 1.6 1 tea`];
      for (let z=0; z<=rise; z++) {
        const t=z/rise;
        parts.push(`b 0 -3 ${base+1+z} ${w-t*d*.82} ${d-(d-1)*t} 1 1 red`);
      }
      for (const side of [-1,1]) {
        for (let x=4-w; x<=w-4; x+=5) {
          const t=Math.min(1,(w-Math.abs(x))/(d*.82));
          parts.push(`l ${x} ${-3+side*d} ${base+2} ${x} ${-3+side*(d-(d-1)*t)} ${base+2+rise*t} .88 clay`);
        }
        parts.push(`a ${w-5} ${-3+side*(d-3)} ${base+3} ${w} ${-3+side*d} ${base+4} 1.3 clay`);
      }
      parts.push(`b 0 -3 ${base+rise+2} ${w-d*.82+1} 1.8 1.5 1 clay`);
      return parts;
    }
    model("seiden", [
      "b 0 -2 3 32 22 3 2 ash", "b 0 -2 6 31 21 2 1 iv",
      "b 0 25 2 10 8 2 1 ash","b 0 21 4 10 8 2 1 iv","b 0 17 6 10 8 2 1 tan",
      "b 0 -3 16 26 15 8 1 red", "b 0 12 15 23 1 6 1 berry", "b 0 13 15 6 1 6 1 ink",
      "b 0 -3 16 26.6 13 3 1 berry", "b 0 -3 20 26.6 13 .8 0 clay",
      ...[-14,-7,0,7].map(y=>`a 26.5 ${y} 9 26.5 ${y} 23 1.3 red`),
      ...[-23,-15,-7,7,15,23].map(x=>`l ${x} 15 8 ${x} 15 25 1.6 red`),
      "a 16 14 17 21 14 17 1.1 gold","b 0 15 22 24 1 1 0 gold",
      ...hipRoof(24,32,19,7),
      "b 0 -3 35 21 12 5.5 1 red", "b 0 9 35 17 1 2 1 berry",
      ...[-15,-9,-3,3,9,15].map(x=>`b ${x} 10 35 1 1 2.4 0 gold`),
      ...hipRoof(40,27,16,9),
      "a 13 -3 51 18 -3 53 1.8 gold","a 18 -3 53 19 -3 57 1.6 sun",
      "a 19 -3 57 16 -2 57 1.4 gold","v 0 -3 54 2 2 3 gold",
      "a 7 20 7 7 20 22 1.8 red",
      ...Array.from({length:21},(_,i)=>{
        const x=i-10, z=25+5*Math.exp(-x*x/17)+.9*Math.cos(x*.57);
        return `b ${x} 17 ${z} 1 6 1.4 1 red;b ${x} 23 ${z} 1 1 1 0 gold`;
      }),
      "b 0 20 22 4 1 2 1 deep",
      "a 12 23 5 12 23 13 2.1 iv","k 12 23 14 3 2 2.4 ash","k 12 25 15 2 2 1.2 iv",
    ], heading);
    function lion(open) {
      return [
        "b 0 0 3 17 17 3 2 slate", "b 0 0 6 17 17 2 1 iv",
        "e 0 -3 16 9 11 10 clay", "k 7 -6 12 5 8 5 tea", "a 6 6 20 7 11 10 3.5 clay",
        "k 7 12 9 4 4 2.4 sun", "l 0 -10 17 0 -17 25 3.5 clay", "r 0 -16 27 5 2.3 x sun",
        "e 0 4 26 12 10 11 tea", "e 0 7 28 10 9 9 clay", "k 8 1 34 3.5 4 5.5 clay",
        "k 7 10 30 4 5 3 sun", "k 5 14 29 2.6 2 2.5 iv", "k 5 15 29 1.4 1.5 1.7 ink",
        "k 8 7 23 4.4 4 4 tea", "r -10 7 25 3.4 1.4 x sun", "r 10 7 25 3.4 1.4 x sun",
        "e 0 15 22 7 5 3.2 sun", open ? "e 0 18 23 5 2 2.3 ink" : "b 0 18 23 5 1 1 1 tea",
        "k 3 17 25 4.4 3.2 2.3 clay", "e 0 19 26 3 2 2 ink",
        ...(open ? ["k 4 19 24 1 1 1.5 iv"] : []),
        "e 0 4 36 4 4 3 sun", "k 5 3 35 3 3 3 clay",
      ];
    }
    model("open", lion(true), 325);
    model("closed", lion(false), 28);
    model("fukugi", ["b 0 0 6 3 3 7 2 tea", "e 0 0 19 12 11 13 moss", "e -4 1 26 9 8 9 moss",
      "e 4 0 29 7 8 8 lime", "e -2 -3 33 6 6 7 moss", "e -5 4 22 6 6 5 lime"]);
    model("flowers", ["e 0 0 5 11 7 5 moss", "e 4 1 8 6 6 4 lime", "e -6 0 7 6 5 5 moss",
      ...[[-6, 4, 9], [4, 5, 8]].flatMap(([x,y,z]) => [
        ...Array.from({length: 5}, (_, i) => {
          const a = i * Math.PI * 2 / 5;
          return `e ${x + 2.2 * Math.cos(a)} ${y} ${z + 2.2 * Math.sin(a)} 2 1.7 2 red`;
        }), `l ${x} ${y + 1} ${z} ${x + 1} ${y + 4} ${z + 1} .9 gold`,
      ])], 326);
    model("boat", ["e 0 0 6 29 7 6 tea", "e 0 0 9 28 6.7 4 tan", "e 0 0 11 25 5 4 void",
      "a 22 0 7 31 0 13 2.2 wood", "b -7 0 9 1.6 5 1 0 wood", "b 9 0 9 1.6 5 1 0 wood",
      "l -12 -5 11 9 8 12 1 tea", "l 8 8 12 14 12 12 1.7 tan"], 18);
    const fronds=["l 0 0 0 1 0 13 3 tea"];
    for (let i=0;i<11;i++) {
      const a=i*Math.PI*2/11, x=Math.cos(a), y=Math.sin(a);
      fronds.push(`l 1 0 13 ${x*8} ${y*8} 19 2 moss`,
        `l ${x*8} ${y*8} 19 ${x*16} ${y*16} ${11+i%3} 1.5 lime`);
    }
    model("cycad",fronds);
    model("rock",["e -5 0 3 9 6 5 ash","e 5 2 2 7 6 3 iv","e -7 -1 6 5 4 2 iv"]);
    model("grove",["l -4 0 0 -3 0 13 3 tea","l 4 -2 0 5 -3 17 2.5 wood",
      "e -6 1 16 12 10 9 moss","e 5 -4 20 13 10 11 moss","e -6 0 23 8 9 6 lime",
      "e 9 -5 27 8 6 6 moss","e 12 3 17 8 6 5 moss"]);
    model("kanhizakura", ["l -2 0 0 0 0 15 2.1 tea", "l 0 0 12 -9 1 23 1.55 wood",
      "l -1 0 13 9 -2 24 1.4 wood", "l 0 0 16 0 5 28 1.3 tea",
      "e -10 1 23 7 6 6 berry", "e -5 -2 28 7 5 5 pink", "e 8 -2 25 8 6 6 gum",
      "e 1 5 29 7 6 6 pink", "e 9 2 23 5 4 4 berry", "e 3 -3 31 4 4 4 pink"]);
    model("canopy", ["l -18 3 0 -16 0 23 2.65 wood", "l 3 -5 0 4 -5 29 2.75 tea", "l 20 7 0 18 5 21 2.45 wood",
      "l -16 1 13 -7 -1 28 1.6 tea", "l 3 -5 17 14 -2 32 1.75 wood", "l 18 5 10 25 2 22 1.5 tea",
      "e -21 -1 23 13 10 11 moss", "e -15 -3 31 11 10 10 moss", "e -18 -5 34 8 8 6 lime",
      "e 0 -5 31 16 14 12 moss", "e 9 -7 36 12 11 9 moss", "e 3 -8 40 8 7 7 lime",
      "e 20 5 23 14 11 9 moss", "e 23 3 30 10 9 7 lime", "e 4 9 23 13 10 9 moss",
      "e -7 7 8 13 8 6 moss", "e 8 12 7 10 9 5 lime", "e 23 10 5 9 8 4 moss"]);
    model("yardRemains", ["b -14 -2 2.5 12 10 2.5 1 tan", "b -14 -13 3 12 1.4 2.2 .45 slate",
      "b -25 -3 3.5 1.8 9 2.2 .5 ash", "b -3 -4 3 1.7 8 1.6 .55 slate", "b -18 9 3 7 1.55 1.6 .65 ash",
      "b 13 3 1.75 9 8 1.75 1.15 slate", "b 13 3 3.75 7 6 .75 .85 tan", "e 8 -1 4 3 2.3 1.7 ash",
      "e 14 -3 4 2.7 2 1.4 ash", "e 21 1 4 3.2 2.5 1.7 ash", "e -25 9 2 4.2 4.4 2.2 ash",
      "l -7 15 1 -3 21 1 2 ash", "e -2 22 1.3 2.8 2.6 1.8 slate",
      ...[-25,-19,-13,-6,2,9,16,22].map((x,i)=>`e ${x} ${-19+(i%3)} 3 4 2.25 ${2.4+(i%3)*.44} ${i%2?"slate":"ash"}`),
      "l -28 -16 2 -28 3 2 2.2 slate", "e -28 5 2 3 4 2.4 ash", "e 28 -8 2.5 3 4 2.1 slate",
      "e 26 -14 2 3.4 3.5 2.3 ash", "e 22 15 2 4.1 2.9 2.2 slate", "e 28 13 2 3.1 2.5 2.1 ash",
      "e -20 -12 5 4.4 4 2.4 moss", "e 19 -13 4 5 4.3 2.7 moss", "e 24 11 3.1 4.7 4.3 2.4 moss"]);
    model("coastalThicket", ["e -17 3 3 14 8 3 moss", "e 14 2 3 12 8 3 moss", "l -10 0 1 -8 0 13 2.2 tea",
      "l 15 -2 1 15 -1 11 2.05 wood", "e -6 3 7 8 6 5 moss", "e 12 -3 6 6 5 3 moss",
      ...[[-8, 0, 13], [15, -1, 11]].flatMap(([x,y,z]) => Array.from({length:8},(_,i)=>{
        const angle=i*Math.PI/4, dx=Math.cos(angle), dy=Math.sin(angle);
        return `l ${x} ${y} ${z} ${x+dx*7} ${y+dy*7} ${z+4} 1.55 moss;l ${x+dx*7} ${y+dy*7} ${z+4} ${x+dx*13} ${y+dy*13} ${z-1} 1.2 lime`;
      })), "e -21 6 7 2.3 2.3 2.4 red", "e -15 7 6.3 2.35 2.3 2.05 red", "e 3 5 6 2.45 2.3 2.45 berry"]);
    const terrain=createNakijinTerrain(renderer,art.camera);
    const {place,paint,paintTerrain}=createFieldScenery(terrain,sceneryFrame,"#286b80",art.camera.pitch);
    let seed=47;
    const roll=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
    const plantings=[];
    function plant(name,u,v,size,clearance) {
      if ((u>17 && u<985 && Math.abs(v)<193) || terrain.elevation(u,v)<-7) return;
      if (Math.abs(v-terrain.wallV(u))<29 || Math.abs(v-terrain.outerWallV(u))<30) return;
      if (plantings.some(([x,y])=>(u-x)**2+(v-y)**2<clearance**2)) return;
      plantings.push([u,v]);
      place(name,u,v,size);
    }

    // 城壁の谷間と城外の斜面に木立をまとめ、岬と門口は開く。
    for (const [u,v,size,angle] of [[-161,82,1.52,17], [-103,117,1.61,-21], [-53,150,1.49,11],
      [-128,24,1.47,29], [-208,157,1.35,39], [468,terrain.wallV(468)-87,1.41,17],
      [559,terrain.wallV(559)-108,1.6,3], [653,terrain.wallV(653)-96,1.57,34],
      [781,terrain.wallV(781)-121,1.39,-17], [858,terrain.wallV(858)-101,1.49,12],
      [944,terrain.wallV(944)-75,1.38,-8]]) {
      if (terrain.elevation(u,v)<-7) continue;
      plantings.push([u,v]);
      place("canopy",u,v,size,angle);
    }
    // 外郭の屋敷跡を小さな基壇と石列で組み、通路が広場へ抜ける向きに開く。
    for (const [u,offset,size,angle] of [[405,55,1.64,14],[657,50,1.54,24]]) {
      const v=terrain.wallV(u)+offset;
      if (v>=-210 || terrain.elevation(u,v)<0) continue;
      plantings.push([u,v]);
      place("yardRemains",u,v,size,angle);
    }
    const woods=[
      [-126,-55,115,86,27,"fukugi"], [-78,57,75,43,12,"grove"],
      [399,terrain.outerWallV(399)-63,104,62,13,"grove"],
      [556,terrain.wallV(556)-86,101,55,16,"grove"],
      [762,terrain.wallV(762)-94,140,62,20,"fukugi"],
      [963,terrain.wallV(963)-62,86,48,11,"grove"],
    ];
    for (const [u,v,width,depth,count,canopy] of woods) {
      for (let n=0;n<count;n++) {
        const bearing=roll()*Math.PI*2, radius=Math.sqrt(roll());
        const x=u+Math.cos(bearing)*width*radius, y=v+Math.sin(bearing)*depth*radius;
        plant(roll()<.75?canopy:"grove",x,y,.67+roll()*.46,23);
      }
    }
    for (const [u,offset,size] of [[491,51,.95],[513,39,.73],[563,43,.88],[587,63,1.04],[616,55,.72]]) {
      plant("kanhizakura",u,terrain.wallV(u)+offset,size,19);
    }
    for (const [u,v,size,angle] of [[673,223,1.48,31],[735,220,1.35,13],[25,195,1.24,19]]) {
      if (terrain.elevation(u,v)<-7) continue;
      plantings.push([u,v]);
      place("coastalThicket",u,v,size,angle);
    }
    for (const [u,v,size] of [[68,207,.83],[90,239,1.14],[112,220,.81],[245,231,.86],[274,240,1.12],
      [623,225,1.01],[651,223,.84],[675,241,.96],[904,214,.79],[924,229,1.02]]) {
      plant("cycad",u,v,size,17);
    }
    for (const [u,v,size] of [[75,222,.64],[108,247,.72],[253,245,.63],[638,241,.67],[669,217,.75],[938,214,.68]]) {
      plant("flowers",u,v,size,13);
    }
    for (const [u,v,size] of [[335,259,.79],[358,253,.63],[712,255,.69],[738,272,.95],[760,271,.66]]) {
      if (terrain.elevation(u,v)>-43) place("rock",u,v,size);
    }
    place("open",143,211,.91);
    place("closed",215,214,.87);
    place("boat",371,523,1.05);

    return {name: "今帰仁のグスク", prefecture: "沖縄県",
      description: "手前は海と岩崖、奥は今帰仁城跡風の城壁と丘陵。左上の首里城風の敵拠点と右下の味方砦を結ぶ戦場",
      paint, paintTerrain, drawEnemyFort(ctx, x, y, scale) {
        stamp(ctx, "seiden", x, y, scale * 1.87);
      }};
  }

  const baseField = ({
    id:47, key:"okinawa", name:"今帰仁のグスク", prefecture:"沖縄県", site:"今帰仁村・今帰仁城跡",
    landmark:"首里城正殿", description:"手前は海と岩崖、奥は今帰仁城跡風の城壁と丘陵。左上の首里城風の敵拠点と右下の味方砦を結ぶ戦場",
    sources:[["今帰仁城跡・城内案内","https://www.nakijinjoseki-osi.jp/guidance.php"],["首里城公園・正殿","https://oki-park.jp/shurijo/5176/5187"]],
    build:createOkinawaField,
  });

  const finalField = (base => withJapanFortEntrance({
    ...base,
    build(art, kit) {
      const shore = {
        coastalThicket: {735: [735, 240, 1]},
        cycad: {112: [108, 227], 904: [904, 229], 924: [925, 239]},
        open: {143: [199, 241, .66]},
        closed: {215: [234, 244, .66]},
      };
      const makeScenery = createFieldScenery;
      // 崖上の平場にシーサーを並べ、ソテツと低木を海側の縁に寄せる。
      createFieldScenery = (...args) => {
        const scenery = makeScenery(...args);
        const place = scenery.place;
        scenery.place = (name, u, v, size, ...details) => {
          const [nextU, nextV, nextSize = size] = shore[name]?.[u] ?? [u, v];
          place(name, nextU, nextV, nextSize, ...details);
        };
        return scenery;
      };
      try {
        const field = base.build(art, kit);
        return {...field, drawEnemyFort(ctx, x, y, scale) {
          field.drawEnemyFort(ctx, x, y, scale * .86);
        }};
      } finally {
        createFieldScenery = makeScenery;
      }
    },
  }, 54))(baseField);
  registerRegionalField({...finalField, country: "japan"}, {previewBase: {...baseField, country: "japan"}});
})();
