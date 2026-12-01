"use strict";

// 磯から湾を見渡す。園路と曲水は戦場座標、対岸の山体は海岸に沿う座標で造形する。
function createIsoTerrain(renderer, camera) {
  const grid = createFieldTerrainGrid();
  const {cell, half, width, area, ramp, clamp, hash, noise} = grid;
  const court = 10;
  const height = new Uint8Array(area), top = new Uint8Array(area);
  const water = ramp(0x1d607b, 0x247994, 0x358da4, 0x48a4b4, 0x61bac4, 0x94d4d2, 0xd5ebe0);
  const grass = ramp(0x669442, 0x79a54c, 0x8eb659, 0xa2c56b, 0xb5d17e);
  const pine = ramp(0x31594b, 0x497357, 0x5d875d, 0x78975a);
  const lava = ramp(0x384154, 0x4b4b5d, 0x605665, 0x786574, 0x927b80, 0xb09793, 0xc9afa3);
  const gravel = ramp(0xaf9e78, 0xc5b58b, 0xdbcb9f);
  const stone = ramp(0x47585a, 0x627170, 0x82908a, 0xa6aca0);
  const stream = ramp(0x3b7e83, 0x57a6a6, 0x82c8bd);
  const farShore = ramp(0x6e98a4, 0x82a9aa, 0x91b6b1);
  const sky = ramp(0xb0d7e2, 0xb5dce5, 0xbde1e8, 0xcae7e9, 0xd5eaea);
  const angle = camera.heading * Math.PI / 180, sin = Math.sin(angle), cos = Math.cos(angle);
  function streamV(u) { return 306 + 48*Math.sin(u/102) + 27*Math.sin(u/48); }
  function shoreDepth(side) {
    const back = Math.max((-505 + sin*side)/cos, (-205 + cos*side)/(-sin));
    return back - 43 + 11*Math.sin(side/81) + 5*Math.sin(side/29);
  }
  // 北岳・中岳・南岳のつながった山稜から、海に向かって尾根と谷を放射状に延ばす。
  const peaks = [[-68,-6,223,114,104], [-9,-17,220,119,124], [70,2,195,101,102]];
  function mountain(x,y) {
    let rise = 0;
    for (const [cx,cy,rx,ry,h] of peaks) {
      const dx = (x-cx)/rx, dy = (y-cy)/ry, radius = Math.hypot(dx,dy);
      if (radius >= 1.12) continue;
      const a = Math.atan2(dy,dx);
      const gully = .075*Math.sin(7*a+radius*3) + .035*Math.sin(13*a-radius*2);
      const profile = Math.max(0, 1-radius*(1+gully));
      rise = Math.max(rise, h*profile**1.35);
    }
    return rise;
  }
  let highest = court;
  for (let row=0; row<width; row++) {
    const u=500+(row-half)*cell, run=u-500, creek=streamV(u);
    for (let col=0; col<width; col++) {
      const i=row*width+col, v=(half-col)*cell;
      const side=-run*sin-v*cos, depth=run*cos-v*sin;
      const shore=depth-shoreDepth(side), fine=noise(u/22,v/22), wide=noise(u/90,v/90);
      let h=0, color;
      if (depth < -467) {
        // 最奥の一枚に空色を敷くと、対岸の低い岬と稜線に遠景専用の色が残る。
        const cape=9+10*Math.cos(side/168)+6*Math.sin(side/52);
        const inland=-467-depth;
        h=Math.max(0,Math.round((cape-Math.abs(inland-14)*.58)/cell));
        color=h>0 ? farShore+Math.min(2,Math.floor(h/2)) : sky+clamp(3-Math.floor(inland/67),0,3);
        if (!h && inland>95 && noise(side/115,depth/14)>.84) color=sky+4;
      } else if (shore<0) {
        const x=side-325, y=depth+326;
        let rise=0;
        if (Math.abs(x)<285 && Math.abs(y)<150) rise=mountain(x,y);
        if (rise>1.2) {
          h=Math.max(1,Math.round(rise/cell));
          const slope=(mountain(x+4,y+3)-mountain(x-4,y-3))/8;
          const shade=clamp(Math.floor(3.1-slope*2.5+(fine-.5)*2.2),0,6);
          color=rise<18+wide*12 ? pine+clamp(Math.floor(shade*.5),0,3) : lava+shade;
        } else {
          const wave=depth+5*Math.sin(side/73);
          let shade=clamp(Math.floor(1.5+wide*2+(fine-.5)*.65),0,3);
          if (shore>-26) shade=shore>-6 ? 6 : 4;
          else if (Math.abs(wave-Math.round(wave/25)*25)<1.8 && noise(side/45,Math.round(wave/25))>.67) shade+=1;
          color=water+shade;
        }
      } else {
        h=clamp(1+Math.floor(shore/2),1,court);
        color=grass+clamp(Math.floor((.62*wide+.38*fine)*5),0,4);
        if (shore<23) color=stone+clamp(Math.floor(wide*2+fine*2),0,3);
        else if (shore<38 || Math.abs(v-(creek+79+13*Math.sin(u/115)))<12)
          color=gravel+clamp(Math.floor(wide+fine*2),0,2);
        // 水際の曲がり、飛び石、岸の段差も同じ水平断面に入れる。
        const pool=43*Math.exp(-((u-299)**2)/6500)+18*Math.exp(-((u-710)**2)/7000);
        const margin=22+pool*.5-Math.abs(v-creek-pool*.5);
        if (margin>0) {
          const crossing=Math.abs(u-424)<10 && Math.abs((v-creek+60)%18-9)<5;
          h=crossing ? court : margin>5 ? court-3 : court-1;
          color=crossing || margin<=5 ? stone+2+(fine>.52?1:0) : stream+Math.min(2,Math.floor(fine*2.6));
        }
      }
      height[i]=h;
      top[i]=color;
      highest=Math.max(highest,h);
    }
  }
  const terrain=bakeFieldTerrain(renderer,camera,grid,court,height,top,highest,(row,col,i,z)=>{
    const surface=top[i];
    if (surface>=farShore) return surface;
    if (surface>=pine && surface<gravel) return Math.max(surface>=lava?lava:pine,surface-1-(z%3===0?1:0));
    return stone+Math.min(3,Math.floor(hash((row+(z&1)*3)>>2,col>>1)*3)+(z%2));
  });
  return {...terrain, streamV, shoreDepth};
}
