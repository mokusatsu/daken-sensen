"use strict";

(() => {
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
            // 山肌そのものの色むらだけを決める。高低差による明暗は共通の terrain bake が加える。
            const tone=clamp(Math.floor(3.1+(fine-.5)*2.2),0,6);
            color=rise<18+wide*12 ? pine+clamp(Math.floor(tone*.5),0,3) : lava+tone;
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

  function createKagoshimaField(art, {renderer, model, stamp, sceneryFrame}) {
    // 技師館の石敷きのベランダ、白い柱列、窓の連なる二階回廊。玄関と段は +y に張り出す。
    const house = [
      "b 0 -2 2 32 22 2 1 slate", "b 0 -2 4 31 21 1 1 ash",
      "b 0 25 1 8 7 1 0 ash", "b 0 21 3 8 7 1 0 iv",
      "b 0 -3 13 25 13 8 0 iv", "b 0 11 12 4 1 7 0 wood",
      "b 0 12 12 2 1 6 0 deep", "b 0 -2 21 31 20 1.4 0 iv",
      "b 0 -2 29 30 19 7 0 foam", "b 0 -2 36 32 21 1 0 iv",
    ];
    for (const x of [-28,-19,-10,0,10,19,28]) {
      for (const y of [-20,17]) {
        house.push(`b ${x} ${y} 12 1 1.2 8 0 iv`, `b ${x} ${y} 18 1.8 1.6 1 0 foam`);
      }
      if (x) house.push(`b ${x*.79} 11 13 2 1 4 0 deep`);
    }
    for (const side of [-1,1]) {
      for (const y of [-11,-3,6]) house.push(`b ${side*28} ${y} 12 1 1 8 0 iv`);
      for (const x of [-24,-16,-8,0,8,16,24]) {
        const y=-2+side*19;
        house.push(`b ${x} ${y} 30 2.6 1 4 0 deep`, `b ${x} ${y+side} 29 2.8 .7 .6 0 iv`);
      }
      for (const y of [-14,-6,2,10]) {
        house.push(`b ${side*30} ${y} 30 1 2.3 4 0 deep`, `b ${side*31} ${y} 29 .7 2.5 .6 0 iv`);
      }
    }
    for (let z=0; z<12; z++)
      house.push(`b 0 -2 ${37+z} ${33-1.63*z} ${22-1.85*z} 1 0 slate`);
    house.push("b 0 -2 49 15 1.4 1.1 1 deep",
      "a 15 -2 49 32 19 37 1 deep", "a 15 -2 49 32 -23 37 1 deep");
    model("ijinkan",house);

    model("lantern",[
      "e -7 1 2 7 6 3 slate", "e 7 -1 2 5 5 2.5 slate",
      "l -9 0 2 -4 0 15 2.5 ash", "l 7 0 2 4 0 15 2.3 ash",
      "e 0 0 16 10 8 2.4 slate", "b 0 0 21 6 5 5 1 ash",
      "b 0 5 21 3.5 1 2.6 0 deep", "b -6 0 21 1 2.5 2.5 0 deep",
      "e 0 0 27 18 10 2.4 ash", "a 6 0 28 16 1 26 2.1 slate",
      "e 0 0 29 8 6 2 ash", "e 0 0 32 3 3 3 slate",
    ], 340);
    function bamboo(clump) {
      const parts=[];
      for (const [x,y,h,lean] of clump) {
        parts.push(`l ${x} ${y} 0 ${x+lean} ${y+2} ${h} 1.6 moss`);
        for (let z=6; z<h-2; z+=7) {
          const stem=x+lean*z/h, back=y+2*z/h;
          parts.push(`e ${stem} ${back} ${z} 2 2 .8 lime`);
          if (z<h*.47) continue;
          const reach=(Math.round(z/7)%2 ? -1 : 1)*(h-z+5)*.42;
          parts.push(`l ${stem} ${back} ${z} ${stem+reach} ${back+2} ${z+4} .8 moss`,
            `e ${stem+reach} ${back+2} ${z+4} 4.3 2 1.5 moss`,
            `l ${stem+reach} ${back+2} ${z+4} ${stem+reach*1.6} ${back+3} ${z+1} 1.4 lime`);
        }
      }
      return parts;
    }
    model("bamboo",bamboo([[-9,3,37,-4],[1,-3,47,1],[7,4,31,5],[-3,6,29,-2],[10,-6,42,2]]));
    model("bambooSmall",bamboo([[-5,3,32,-3],[2,-2,39,1],[6,5,26,4]]),119);
    model("pine",[
      "l -2 0 0 2 -1 13 3 wood","l 2 -1 13 -3 -1 25 2.3 wood",
      "l 0 0 8 -11 3 15 1.7 wood","l 1 -1 15 13 -3 19 1.7 wood",
      "e -12 3 16 10 7 3 moss","e -10 2 18 7 6 2.5 moss",
      "e 12 -3 20 10 7 3.2 moss","e 11 -3 22 7 5 2 moss",
      "e -3 -1 26 11 7 3.7 moss","e -3 -2 28 7 5 2 moss",
    ],331);
    model("stones",["e -6 2 3 8 5 4 slate","e 4 -2 5 6 5 7 steel","e 10 3 2 5 4 3 ash"]);
    model("bogyokuro",[
      "b 0 0 2 21 16 2 1 slate", "b 0 0 5 20 15 1 0 ash", "b 0 15 2 9 6 1 0 ash",
      "a 17 11 6 17 11 24 1.9 wood", "a 17 -11 6 17 -11 24 1.9 wood",
      "a 7 11 6 7 11 24 1.2 tea", "a 7 -11 6 7 -11 24 1.2 tea",
      "b 0 -11 10 17 1.2 2 0 tea", "a 17 -11 9 17 11 9 1 tea",
      "b 0 0 24 24 16 1 0 deep",
      ...Array.from({length: 9}, (_, z) => `b 0 0 ${25 + z} ${23 - z * .85} ${15 - z * 1.65} 1 0 slate`),
      "b 0 0 34 16 1.5 1 0 deep", "a 16 0 34 19 0 36 1 deep",
      "a 20 13 25 24 16 27 1 slate", "a 20 -13 25 24 -16 27 1 slate",
    ]);
    model("suzumon",[
      "k 13 0 2 5 5 2 ash", "a 13 0 2 13 0 25 2.8 red", "a 13 -5 2 13 -5 19 1.9 wood",
      "a 13 -5 13 13 5 13 1.1 wood", "b 0 0 22 18 3 2.5 0 red", "b 0 0 27 21 11 1.2 0 deep",
      ...Array.from({length: 8}, (_, z) => `b 0 0 ${28 + z} ${20 - z * .31} ${10.5 - z * 1.31} 1 0 steel`),
      "b 0 0 36 18 1.2 1.1 0 slate", "b 0 4 22 4 1 2 0 gold",
    ]);
    model("gardenArch",[
      "b 0 0 11 30 8.4 11 0 slate", "b 0 0 19 29 9 2 0 ash", "b 0 0 22 31 9 2 0 steel",
      "e 0 0 0 21 30 21 void", "a 30 -7 22 19 -7 23 1.3 ash", "a 30 7 22 19 7 23 1.3 ash",
      "b 0 0 24 18 7.5 1 0 ash", "b 0 8 24 28 1.2 1.3 0 slate", "b 0 -8 24 28 1.2 1.3 0 slate",
      ...[-24, -16, -8, 0, 8, 16, 24].map((x,i) =>
        `b ${x} 8 19 3.4 1.2 1.6 .4 ${i%2 ? "steel" : "ash"};b ${x} -8 19 3.4 1.2 1.6 .4 ${i%2 ? "ash" : "steel"}`),
    ]);
    model("steppingStone",[
      "b 0 0 2 9 6.5 2.3 1.4 slate", "b -1 0 4 7.8 5.7 .9 0 ash", "b 4 -2 4.5 2.2 3 1 0 moss",
    ]);
    model("gardenRockery",[
      "e -10 0 4 14 10 5 moss", "e 6 -3 6 13 12 6 moss", "e 11 -1 8 10 8 7 slate",
      "e 10 -4 12 7 6 5 steel", "e -6 0 9 9 7 8 slate", "e -11 3 6 8 6 5 ash",
      "e 3 5 7 11 7 5 moss", "e 14 7 5 10 6 4 lime", "e -16 0 5 7 5 3 moss",
    ]);
    model("clippedAzalea",[
      "e -11 1 7 12 9 7 moss", "e 5 -2 9 12 9 9 moss", "e 18 1 5 8 7 5 moss",
      "e -14 3 11 6 6 3 lime", "e 4 -2 15 7 6 3 lime", "e 15 4 7 7 5 3 lime",
      "e -11 6 11 4.2 2.8 1.8 pink", "e -2 4 13 3.8 2.3 2 gum", "e 8 1 16 4.3 3 2.1 pink",
      "e 18 5 8 3.2 2.6 1.5 gum", "e 4 5 11 3.8 2.4 2 pink",
    ]);

    const terrain=createIsoTerrain(renderer,art.camera);
    const scenery=createFieldScenery(terrain,sceneryFrame,"#b1d9e3",art.camera.pitch);
    const {place,paint,paintTerrain,paintMotion}=scenery;
    const angle=art.camera.heading*Math.PI/180, sin=Math.sin(angle), cos=Math.cos(angle);
    function placeCoastal(name, side, inset, scale, facing) {
      const depth = terrain.shoreDepth(side) + inset;
      place(name, 500-side*sin+depth*cos, -side*cos-depth*sin, scale, facing);
    }
    function gardenPath(u) {
      return terrain.streamV(u) + 79 + 13 * Math.sin(u/115);
    }
    function crossAngle(u, curve) {
      return (art.camera.heading + 180 + Math.atan2(curve(u+5)-curve(u-5), 10)*180/Math.PI) % 360;
    }
    const ventSide=391, ventDepth=-324;
    place(null,500-ventSide*sin+ventDepth*cos,-ventSide*cos-ventDepth*sin,.96,undefined,{type:"steam",height:1});
    // 磯側の生垣は小さく刈り、湾と桜島への見通しを空ける。
    const pineAngles=[331, 273, 61, 151];
    for (const [i,side] of [-651,-571,-554,-458,-374,-282,-191,-76,55,164,417,540,644].entries()) {
      const depth=terrain.shoreDepth(side)+49;
      place("pine",500-side*sin+depth*cos,-side*cos-depth*sin,.66+.16*Math.cos(side),pineAngles[i%4]);
    }
    const stoneAngles=[309, 359, 124, 228];
    for (let i=0; i<29; i++) {
      if (i%7===4) continue;
      const u=-315+i*58+14*Math.sin(i*2.4), run=u-500;
      const pool=43*Math.exp(-((u-299)**2)/6500)+18*Math.exp(-((u-710)**2)/7000);
      const v=terrain.streamV(u)+(i%2===0 ? 27+pool : -29-6*Math.sin(i*2));
      if (run*cos-v*sin<terrain.shoreDepth(-run*sin-v*cos)) continue;
      const pine=i%3===1;
      place(pine?"pine":"stones",u,v,.65+.08*(i%5),(pine?pineAngles:stoneAngles)[i%4]);
    }
    // 曲水の手前は竹林をまとまりで置き、灯籠は水辺に単独で見せる。
    const bambooAngles=[309, 29, 119, 219];
    for (const [group,[u,v,count]] of [[-46,249,6],[307,491,7],[607,548,8],[1033,359,6],[1310,225,7]].entries()) {
      for (let i=0; i<count; i++) {
        place(i%3===0?"bambooSmall":"bamboo",u+19*i+6*Math.sin(i*2.4+group),v+14*Math.cos(i*2.4+group),
          .86+.12*(i%3),bambooAngles[(i+group)%4]);
      }
    }
    place("lantern",312,terrain.streamV(312)-27,1.28);
    place("pine",253,terrain.streamV(253)+64,1.07);
    placeCoastal("bogyokuro", -51, 24, 1.36, 6);
    for (const [side,inset,scale,facing] of [[-177,27,.96,351],[-144,32,1.1,44],[-105,23,.88,218],
      [-6,32,.95,262],[25,24,.9,73],[153,26,.88,115],[181,28,.96,147],[575,29,1.01,215]]) {
      placeCoastal("gardenRockery",side,inset,scale,facing);
    }
    for (const [side,inset,scale,facing] of [[-169,47,.88,35],[-115,53,.96,150],[-13,50,1.02,215],
      [64,47,1.01,9],[146,45,.91,199],[208,42,1.07,285],[518,40,1.04,162],[548,48,.9,304]]) {
      placeCoastal("clippedAzalea",side,inset,scale,facing);
    }

    const entranceU=213, crossingU=690;
    place("suzumon",entranceU,gardenPath(entranceU),1.46,crossAngle(entranceU,gardenPath));
    const crossingV=terrain.streamV(crossingU)+9, crossingAngle=crossAngle(crossingU,terrain.streamV);
    place("gardenArch",crossingU,crossingV,1.33,crossingAngle);
    for (const [u,offset,scale,facing] of [[688,53,.95,116],[684,68,.94,101],[676,83,.89,127],
      [690,-54,.91,99],[692,-69,.88,117],[204,107,.92,15],[213,118,.95,136],[220,127,.86,200],
      [411,92,.81,155],[420,102,.88,171]]) {
      place("steppingStone",u,terrain.streamV(u)+offset,scale,facing);
    }
    for (const [u,v,scale,facing] of [[85,458,1.26,265],[127,432,1.03,12],[154,477,1.2,49],[205,504,1.17,148],
      [272,555,1.3,46],[313,598,1.12,160],[366,548,1.13,271],[389,614,1.25,103],[524,625,1.19,29],
      [653,501,1.11,221],[731,425,1.16,88],[842,482,1.23,241],[933,360,1.22,134],
      [1017,229,1.12,322],[1116,240,1.16,247],[1228,201,1.39,67],[1274,227,1.07,119]]) {
      place("gardenRockery",u,v,scale,facing);
    }
    for (const [u,v,scale,facing] of [[115,388,1.21,43],[145,452,1.16,210],[180,427,1.35,89],[265,432,1.28,64],
      [293,476,1.17,155],[303,585,1.32,152],[333,572,1.07,243],[449,613,1.47,182],
      [547,529,1.23,30],[635,473,1.15,237],[715,427,1.13,87],[735,460,1.28,18],
      [868,405,1.18,199],[924,402,1.27,68],[1005,277,1.05,315],[1110,268,1.2,54],[1193,224,1.31,312]]) {
      place("clippedAzalea",u,v,scale,facing);
    }
    for (const [u,v,scale,facing] of [[174,460,1.17,334],[262,491,1.28,189],[337,533,1.38,52],[447,560,1.24,267],
      [584,612,1.33,351],[626,487,1.08,227],[781,427,1.28,41],[949,389,1.36,295],
      [1029,236,1.4,111],[1116,215,1.13,18],[1217,204,1.33,225]]) {
      place("pine",u,v,scale,facing);
    }
    for (const [group,[u,v]] of [[141,522],[381,652],[501,583],[707,560],[843,499],[993,416],[1194,266]].entries()) {
      for (const [index,[du,dv]] of [[-24,3],[-9,-21],[8,12],[24,-3],[37,18]].entries()) {
        place(index%3===0?"bambooSmall":"bamboo",u+du,v+dv,.9+.12*((index+group)%4),bambooAngles[(index+group)%4]);
      }
    }
    return {
      name:"磯庭園と桜島", prefecture:"鹿児島県",
      description:"錫門から石橋の架かる曲水と竹林を巡り、望嶽楼から錦江湾越しに桜島を望む。",
      paint, paintTerrain, paintMotion, hasMotion:scenery.hasMotion,
      drawEnemyFort(ctx,x,y,scale) { stamp(ctx,"ijinkan",x,y,1.87*scale); },
    };
  }

  const baseField = ({
    id:46, key:"kagoshima", name:"磯庭園と桜島", prefecture:"鹿児島県", site:"鹿児島市・仙巌園",
    landmark:"旧鹿児島紡績所技師館", description:"仙巌園をモチーフにした庭と曲水から、錦江湾越しに桜島を望む。左上の敵拠点は白い異人館、右下は味方砦。",
    sources:[["かごしま市観光ナビ・仙巌園","https://www.kagoshima-yokanavi.jp/spot/10006"],["仙巌園・園内図","https://www.senganen.jp/wp-content/uploads/2026/02/39bc02ae367961e16b107cbce419af61.pdf"],["鹿児島市・異人館","https://www.city.kagoshima.lg.jp/mobile/kyoiku/kanri/bunkazai/shisetsu/kanko/048.html"]],
    build:createKagoshimaField,
  });

  const finalField = (base => withJapanFortEntrance({
    ...base,
    build(art, kit) {
      const backFromCourt = {
        pine: {55: 30, 164: 29},
        clippedAzalea: {"-115": 24, "-13": 8, 64: 27, 146: 8, 208: 21},
      };
      const angle = art.camera.heading * Math.PI / 180;
      const sin = Math.sin(angle), cos = Math.cos(angle);
      const makeScenery = createFieldScenery;
      // 同期して組み立てるこの庭園の景物だけに配置を適用する。
      createFieldScenery = (...args) => {
        const scenery = makeScenery(...args);
        const place = scenery.place;
        scenery.place = (name, u, v, ...details) => {
          // 海岸沿いの植栽は、岸と平行な位置を保って広場の縁から離す。
          const side = Math.round(-(u - 500) * sin - v * cos);
          const back = v < -180 ? backFromCourt[name]?.[side] ?? 0 : 0;
          place(name, u - back * cos, v + back * sin, ...details);
        };
        return scenery;
      };
      try {
        const field = base.build(art, kit);
        return {...field, drawEnemyFort(ctx, x, y, scale) {
          field.drawEnemyFort(ctx, x, y, scale * .84);
        }};
      } finally {
        createFieldScenery = makeScenery;
      }
    },
  }, 51))(baseField);
  registerRegionalField({...finalField, country: "japan"}, {previewBase: {...baseField, country: "japan"}});
})();
