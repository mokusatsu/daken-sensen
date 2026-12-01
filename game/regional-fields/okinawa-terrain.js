"use strict";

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
