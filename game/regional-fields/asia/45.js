"use strict";

(() => {
  const heading = battleArt.camera.heading;
  const yaw = heading * Math.PI / 180;
  const sine = Math.sin(yaw), cosine = Math.cos(yaw);
  const fortScale = 1.86, doorForward = 26;
  const box = (x,y,z,rx,ry,rz,material,round=0) => `b ${x} ${y} ${z} ${rx} ${ry} ${rz} ${round} ${material}`;
  const oval = (x,y,z,rx,ry,rz,material) => `e ${x} ${y} ${z} ${rx} ${ry} ${rz} ${material}`;
  const rod = (x,y,z,ex,ey,ez,radius,material) => `l ${x} ${y} ${z} ${ex} ${ey} ${ez} ${radius} ${material}`;
  const taper = (x,y,z,height,lower,upper,depth,material) => `t ${x} ${y} ${z} ${height} ${lower} ${upper} ${depth} ${material}`;

  // 西岸の石段を敷居に取る。水門直下の流れが東へ回り、西岸の遊歩道と並走する。
  const streamCenter=u=>-327-44*Math.sin((u-320)/138)-Math.max(0,u-417)**2*.00128;
  const streamHalf=u=>68+22*Math.sin(u/123)+Math.min(65,Math.max(0,u-431)*.28);
  function course(u,v){
    const upstream=Math.abs(v+35)-84;
    const fall=Math.abs(u+13)-64;
    const downstream=Math.abs(v-streamCenter(u))-streamHalf(u);
    return Math.min(Math.max(upstream,u-45),Math.max(fall,v+35,-v-327),Math.max(downstream,16-u));
  }
  const inStream=(u,v)=>course(u,v)<0;
  const ridge=v=>29+Math.max(0,v-182)**2*.00195;
  const towerV=448, towerU=ridge(towerV);
  const tilt=Math.atan((ridge(towerV+1)-ridge(towerV-1))/2);
  const westWall=u=>416+22*Math.sin(u/105);
  const wallTurn=u=>Math.atan((westWall(u+50)-westWall(u-50))/100)*180/Math.PI;

  function hwaseongTerrain() {
    const colors = {
      paving:"#b8ad9a", slab:"#d0c4ac", seam:"#766c61", brick:"#9c745d", bank:"#8d8170",
      wall:"#71695f", moss:"#647a57", lawn:"#82966a", leaf:"#6e8657", blossom:"#bb8072",
      water:"#4b8795", deep:"#326d7e", current:"#5e9da4", foam:"#b9d8c8", shallows:"#78ada8",
    };
    const wet = new Set(["water","deep","current","foam","shallows"]);
    const walkableMaterials = new Set(["paving","slab","seam","brick","bank","wall","moss","lawn","leaf","blossom"]);
    const {noise,hash} = createFieldTerrainGrid();
    const clamp = (value,low,high) => Math.max(low,Math.min(high,value));

    function sample(u,v){
      const edge=course(u,v),n=noise(u/48,v/61),t=noise(u/17,v/22),h=noise(u/152,v/125);
      if(edge<0){
        const rapid=Math.abs(u-497+v*.19);
        const flow=noise(u/71,v/17);
        if(rapid<9&&u>365||u>20&&u<47&&v>-99)return {z:-16,material:t>.42?"foam":"current"};
        return {z:-8,material:edge>-14?"shallows":edge<-52&&flow>.39?"deep":flow<.31?"current":"water"};
      }
      if(edge<23)return {z:edge<11&&!(u>39&&Math.abs(v)<205)?-8:0,material:edge<11?"wall":"bank"};
      // 城壁は水門の西の袂から稜線へ曲がり、南西の街区を回り込む。
      const axis=ridge(v);
      // 曲がり角の櫓台は壁の接線に揃え、胸壁を台の両端で止める。
      const du=u-towerU,dv=v-towerV;
      if(Math.abs(du*Math.sin(tilt)+dv*Math.cos(tilt))<53&&
         Math.abs(du*Math.cos(tilt)-dv*Math.sin(tilt))<49)return {z:44,material:"wall"};
      const parapet=Math.abs(u-axis);
      if(v>51&&u<680&&(u<45||v>272)&&parapet<29){
        const merlon=Math.floor((v+u*.32)/23)%2;
        const z=4*Math.floor(4+Math.min(1,v/309)*7);
        return {z:z+(parapet>18&&merlon?12:0),material:parapet>18?"wall":"bank"};
      }
      if(v>236&&v<408&&u>179&&u<470&&Math.abs(v-319)<23)return {z:0,material:"paving"};
      if(v<-218&&edge<49)return {z:0,material:edge<30?"seam":"slab"};
      if(v<-421&&u>98&&u<428)return {z:28,material:n>.43?"moss":"lawn"};
      // 水門下の階段は扇状に広がり、広場の外周から川側に遊歩道が分岐する。
      const radius=Math.hypot((u-53)*.84,v);
      if(u>48&&radius<191){
        const joint=radius<131 ? radius%22<5 : radius>177;
        return {z:0,material:joint?"bank":radius<131?"slab":"paving"};
      }
      const bend=Math.min((u-270)*.51,-streamCenter(u)-streamHalf(u)-147);
      if(u>=141&&u<863&&Math.abs(v+bend+78)<32&&v< -44)
        return {z:0,material:Math.abs(v+bend+78)>24?"brick":"paving"};
      if(u>162&&u<925&&Math.abs(v-66-(u-180)*.34)<32)
        return {z:0,material:"paving"};
      if(u>488&&v< -202&&edge>56){
        const mound=Math.min(1,(-v-202)/128,(edge-56)/77);
        return {z:4*Math.floor(mound*(8+13*n)),material:t>.64?"leaf":"moss"};
      }
      if(v<197&&v>-201&&u>=57&&u<972)return {z:0,material:n>.54?"lawn":"leaf"};
      if(v>=200&&v<499&&u>180&&u<1176){
        const base=v-westWall(u);
        if(u>292&&Math.abs(base)<17)return {z:24,material:"wall"};
        if(u>341&&base>-138&&base<=-17)return {z:0,material:"slab"};
        if(Math.abs(u-740)<20||Math.abs(u-553)<17||Math.abs(u-949)<20)return {z:0,material:v%24<6?"bank":"slab"};
      }
      const field=clamp((Math.abs(v)-205)/205,0,1);
      const rise=n*.57+t*.15+h*.53;
      if(v>0&&u>498&&v<486&&u<1248){
        if(Math.abs(u-766)<30||Math.abs(v-281)<27)return {z:0,material:"paving"};
        return {z:0,material:rise>.65?"lawn":"leaf"};
      }
      return {z:4*Math.floor(field*Math.max(0,rise-.21)*22),material:rise>.85?"leaf":rise>.57?"moss":"lawn"};
    }

    const shades = [.74,.84,.93,1,1.08,1.17,1.25];
    return {
      base:"land",color:colors.paving,floorColor:colors.paving,colors,walkableMaterials,sample,features:[],isWater:inStream,
      build(renderer,camera) {
        const grid = createFieldTerrainGrid(412, 3.5);
        const {cell, half, width, area} = grid, origin = 18;
        const palette = {}, values = {}, names = [];
        for (const [name,hex] of Object.entries(colors)) {
          const rgb = Number.parseInt(hex.slice(1),16), channels = [rgb>>16,rgb>>8&255,rgb&255];
          values[name] = shades.map(shade=>channels.reduce((out,channel)=>(out<<8)|Math.min(255,Math.round(channel*shade)),0));
          const first = palette[name] = grid.ramp(...values[name]);
          values[name].forEach((_,index)=>{ names[first+index] = name; });
        }
        const heights = new Uint8Array(area), tops = new Uint8Array(area), sides = new Uint8Array(area);
        let highest = origin;
        for (let row=0;row<width;row++) for (let column=0;column<width;column++) {
          const index = row*width+column, u = 500+(row-half)*cell, v = (half-column)*cell;
          const {z,material} = sample(u,v);
          heights[index] = origin+Math.round(z/cell);
          highest = Math.max(highest,heights[index]);
          tops[index] = palette[material];
          tops[index] += 3;
          sides[index] = palette[wet.has(material) ? "bank" : material]+1;
        }
        
        const surface = {...renderer,drawStack(canvas,volume,angle,options) { return renderer.drawStack(canvas,volume,angle,{...options,surface:true}); }};
        const baked = bakeFieldTerrain(surface,camera,grid,origin,heights,tops,highest,(_row,_column,index)=>sides[index]);
        baked.materialAt = (u,v) => {
          const row = Math.round((u-500)/cell)+half, column = half-Math.round(v/cell);
          return row>=0 && row<width && column>=0 && column<width ? names[tops[row*width+column]] : null;
        };
        const waterValues = new Set([...wet].map(name=>values[name][3]));
        let previousView,waterPixels;
        baked.waterMask = (ctx,view) => {
          if (previousView === view) return waterPixels;
          const pixels = new Uint32Array(ctx.getImageData(0,0,view.width,view.height).data.buffer);
          waterPixels = new Uint8Array(pixels.length);
          for (let index=0;index<pixels.length;index++) {
            const value = pixels[index], rgb = ((value&255)<<16)|(value&0xff00)|((value>>>16)&255);
            if (waterValues.has(rgb)) waterPixels[index] = 1;
          }
          previousView = view;
          return waterPixels;
        };
        return baked;
      },
    };
  }

  function hwahongmunFort(){
    const b=box;
    const p=[b(0,0,7,35,9,7,"ash"),b(0,0,15,35,11,1,"steel"),
      b(0,0,17,35,12,1,"iv"),b(0,0,23,22,7,5,"wood"),
      b(0,7,23,21,1,5,"ink"),b(0,0,29,26,11,1,"sea"),
      b(0,0,31,29,14,1,"deep"),b(0,0,33,26,11,1,"slate"),
      b(0,0,35,23,8,1,"sea"),b(0,0,37,20,4,1,"slate"),
      rod(-20,0,39,20,0,39,1,"steel")];
    for(const x of [-29,-20,-11,0,11,20,29]){
      const r=x===0?5.4:3.5, spring=x===0?8:6;
      p.push(b(x,10,spring/2,r,1,spring/2,"deep"),oval(x,10,spring,r,1,r,"deep"),
        b(x,12,0,r,2,.8,"sea"));
    }
    for(const x of [-21,-14,-6,6,14,21])p.push(b(x,9,23,1,1,5,"red"));
    for(const d of [-1,1])p.push(rod(d*17,0,39,d*23,0,42,1.2,"deep"),
      rod(d*21,10,31,d*29,14,35,1.2,"deep"),taper(d*31,8,17,9,3.7,3.5,1,"steel"),
      oval(d*31,9,27,4,5,3,"tan"),rod(d*31,9,28,d*32,13,30,1.7,"wood"),
      rod(d*31,9,28,d*33,7,32,.9,"gold"),b(d*22,0,23,1,5,4,"red"));
    return p;
  }

  const terrain = hwaseongTerrain(), fort = hwahongmunFort();
  registerRegionalField({
    country:"asia",id:45,key:"south-korea",place:"韓国",
    name:"水原華城・華虹門と水原川",
    site:"京畿道水原市、華城北水門の華虹門と放花随柳亭の間にある水原川沿い",
    landmark:"七つの石造アーチ、中央の広い水門、石橋上の木造楼閣、両端の八角石柱",
    description:"華虹門の石橋から内城側の水原川沿いへ下る。川は東側の石積みを抜け、放花随柳亭の低い丘の麓を通る。西側の城壁と石坂、南の遊歩道は歩ける幅に縮め、水門下の流れは進軍帯の外へ寄せた。",
    sources:[
      ["水原華城観光｜華虹門の七アーチ、中央水門、石柱、楼閣","https://www.visitsuwon.or.kr/base/board/read?boardManagementNo=2&boardNo=43&menuNo=2"],
      ["Suwon Cultural Foundation｜北水門と水原川","https://www.swcf.or.kr/english/?idx=680&mode=view&p=34"],
      ["VISITKOREA｜華虹門、北側水門と中央の広い水路","https://english.visitkorea.or.kr/svc/contents/contentsView.do?vcontsId=108749"],
      ["水原市観光案内図｜城壁、水原川、放花随柳亭の位置","https://www.suwon.go.kr/webcontent/ckeditor/2019/1/28/22c61a9a-2220-4abc-a683-ea4bd025f901.pdf#page=9"],
      ["OpenStreetMap｜華虹門","https://www.openstreetmap.org/node/569078225"],
    ],
    terrain,fort,fortScale,
    build(art,{renderer,model,stamp,sceneryFrame}) {
      const ground = terrain.build(renderer,art.camera);
      const scene = createFieldScenery(ground,sceneryFrame,terrain.color,art.camera.pitch);
      model("hwahongmun",fort);
      const b=box;
      const add=(name,u,v,size,turn,parts)=>{
        model(name,parts);
        scene.place(name,u,v,size,heading+turn);
      };
      add("banghwasuryujeong",350,-496,1.43,0,[
        b(0,0,2,29,24,2,"steel"),b(0,0,6,23,18,2,"tea"),b(-12,0,14,9,16,6,"red"),
        b(0,0,21,30,22,1,"sea"),b(0,0,24,32,24,2,"deep"),b(0,0,28,25,16,2,"slate"),
        b(-5,0,32,17,10,2,"deep"),b(-8,0,35,14,5,1,"steel"),
        ...[-21,-9,5,20].flatMap(x=>[-16,16].map(y=>b(x,y,14,1,1,7,"wood"))),
        rod(18,16,24,33,25,28,1.5,"deep"),rod(-18,16,24,-33,25,28,1.5,"deep")]);
      add("guard-walk",towerU,towerV,1.63,-tilt*180/Math.PI,[b(0,0,6,24,22,6,"slate"),b(0,0,14,20,20,2,"ash"),
        b(0,0,20,17,17,4,"tea"),b(-17,0,20,1,9,3,"deep"),b(0,0,26,24,24,2,"deep"),
        taper(0,0,28,13,25,3,1,"slate"),rod(0,0,39,0,0,45,1,"gold")]);
      add("west-pines",361,427,1.66,0,[rod(-12,0,0,-14,0,23,2,"tea"),rod(13,4,0,20,8,29,3,"wood"),
        oval(-12,0,24,18,15,11,"moss"),oval(14,7,31,19,19,10,"moss"),oval(12,-6,38,15,12,7,"lime")]);
      add("courtyard",626,westWall(626)-76,1.83,wallTurn(626)-90,[b(0,0,10,32,20,10,"iv"),b(-32,1,11,1,12,6,"tan"),
        b(0,-20,15,32,1,1,"tea"),b(-12,-20,10,7,1,4,"wood"),b(11,-20,10,7,1,4,"wood"),
        b(0,-20,9,1,1,9,"tea"),b(32,0,11,1,7,4,"tan"),
        b(0,20,10,27,1,7,"wood"),b(0,0,21,35,23,1,"deep"),b(0,0,24,31,17,2,"slate"),
        b(0,0,28,26,11,2,"deep"),b(0,0,31,22,5,1,"steel"),b(-17,25,8,9,5,8,"tan"),
        b(-17,24,18,12,8,2,"deep")]);
      add("west-alley",890,westWall(890)-78,2.13,wallTurn(890),[b(0,0,10,22,28,10,"tan"),b(-22,0,10,1,21,5,"wood"),
        b(0,28,8,6,1,8,"deep"),b(0,0,21,25,32,1,"slate"),b(0,0,24,18,28,2,"deep"),
        b(0,0,28,11,23,2,"slate"),b(0,0,31,5,20,1,"steel")]);
      add("willow",634,-604,1.74,0,[rod(0,0,-4,-5,0,25,3,"wood"),oval(-5,0,31,22,17,15,"moss"),
        oval(10,9,26,19,18,12,"lime"),...[-23,-16,-8,3,11,19].map(x=>oval(x,13,20,5,5,14,"moss"))]);
      add("maples",882,-318,1.63,0,[rod(-12,0,0,-14,5,20,2,"tea"),rod(10,0,0,18,2,27,3,"wood"),
        oval(-15,6,23,18,17,13,"red"),oval(16,2,31,18,21,12,"sun"),oval(3,0,34,15,18,11,"clay")]);
      add("west-lane-tree",731,448,1.5,0,[rod(0,0,0,6,2,21,2,"wood"),oval(-7,0,24,12,14,11,"lime"),
        oval(12,4,28,16,12,14,"moss")]);
      add("river-kiosk",1140,westWall(1140)-57,1.54,wallTurn(1140),[b(0,0,5,13,14,5,"wood"),b(0,0,12,19,18,2,"slate"),
        taper(0,0,14,12,17,2,1,"deep")]);
      add("tile-roofed-passage",1037,westWall(1037)-54,1.4,wallTurn(1037),[b(0,0,8,11,35,8,"tan"),b(-11,0,9,1,31,4,"wood"),
        b(0,0,17,14,35,1,"deep"),b(0,0,20,9,35,2,"slate"),b(0,0,23,4,35,1,"deep")]);
      const waterMotion = (ctx,view,time) => {
        if (time === null) return;
        const mask = ground.waterMask(ctx,view), {width,height} = view;
        ctx.save();
        ctx.fillStyle = "rgba(226,246,235,.45)";
        for (let y=1;y<height-1;y+=2) for (let x=(y%4)+1;x<width-1;x+=3) {
          const index = y*width+x;
          if (!mask[index]) continue;
          const crest = Math.sin(x*.066+y*.109-time*2.04)+Math.sin(x*.025-y*.075+time*1.21);
          if (crest>1.67) ctx.fillRect(x,y,1,1);
        }
        ctx.restore();
      };
      const shiftX = (sine*doorForward+cosine*12)*fortScale;
      const shiftY = (-cosine*doorForward+sine*12)*art.camera.pitch*fortScale;
      return {
        ...scene,terrain:ground,name:this.name,description:this.description,hasMotion:true,
        paintMotion(ctx,view,time) { scene.paintMotion(ctx,view,time); waterMotion(ctx,view,time); },
        drawEnemyFort(ctx,x,y,scale) { stamp(ctx,"hwahongmun",x+shiftX*scale,y+shiftY*scale,scale*fortScale); },
      };
    },
  });
})();
