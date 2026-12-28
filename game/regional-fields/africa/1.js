"use strict";

(() => {
  const heading = battleArt.camera.heading, fortScale = 1.72;
  const box = (x,y,z,rx,ry,rz,material,round=0) => `b ${x} ${y} ${z} ${rx} ${ry} ${rz} ${round} ${material}`;
  const oval = (x,y,z,rx,ry,rz,material) => `e ${x} ${y} ${z} ${rx} ${ry} ${rz} ${material}`;
  const rod = (x,y,z,ex,ey,ez,r,material) => `l ${x} ${y} ${z} ${ex} ${ey} ${ez} ${r} ${material}`;
  const taper = (x,y,z,height,lower,upper,depth,material) => `t ${x} ${y} ${z} ${height} ${lower} ${upper} ${depth} ${material}`;
  const clamp = (n,a,b) => Math.max(a,Math.min(b,n));
  const ease = (a,b,n) => { const t=clamp((n-a)/(b-a),0,1); return t*t*(3-2*t); };

  // 中心軸のまわりに四角い石の層を積み、北面だけに入口を切る。
  function greatPyramid() {
    const parts=[];
    for(let step=0;step<25;step++){
      const side=34-step*1.359;
      parts.push(box(0,0,2*step+1,side,side,1,step>20?"iv":"tan"));
      if(step%3===0){
        const x=-side*.55;
        parts.push(box(x,side,2*step+1,side*.21,.3,.6,"iv"));
      }
    }
    parts.push(box(0,32,5,5,2,5,"tea"),box(0,34,4,3,1,4,"ink"),
      rod(-6,32,9,0,32,13,1.35,"iv"),rod(0,32,13,6,32,9,1.35,"iv"),
      box(0,32,9,2,1,1,"deep"));
    return parts;
  }

  function mastaba(tall=false) {
    const h=tall?16:11, p=[box(0,0,h/2,23,13,h/2,"tan"),box(0,0,h,24,14,1,"iv")];
    p.push(box(-7,13,h*.52,6,1,4,"deep"),box(-7,14,h*.93,8,1,1,"tan"));
    for(const x of [-16,-8,0,8,16]) p.push(box(x,-13,h*.52,1,1,h*.42,"tan"));
    return p;
  }

  function smallPyramid() {
    const p=[];
    for(let i=0;i<8;i++){ const r=20-i*2.25;p.push(box(0,0,i*2.7+1.35,r,r,1.45,i%3?"tan":"iv")); }
    return p;
  }

  function datePalm() {
    return [rod(0,0,0,2,0,31,2.1,"wood"),rod(2,0,31,-1,1,43,1.6,"tan"),
      rod(0,0,39,-20,0,45,3,"moss"),rod(0,0,39,20,-4,45,3,"moss"),
      rod(0,0,39,-5,-19,46,3,"lime"),rod(0,0,39,5,18,45,3,"lime"),
      rod(0,0,39,-16,-13,41,2.4,"moss"),rod(0,0,39,17,13,41,2.4,"moss")];
  }

  function limestoneOutcrop() {
    return [oval(-11,1,5,16,11,5,"tan"),oval(9,-2,7,17,12,7,"iv"),
      oval(-1,4,13,12,9,6,"tan"),box(11,5,8,9,6,2,"iv")];
  }

  function surveyTent() {
    return [box(0,0,1.5,17,11,1.5,"tan"),box(0,0,10,15,9,9,"tea"),
      box(0,-8,17,17,1,1,"tan"),box(-15,0,8,1,10,8,"wood"),box(15,0,8,1,10,8,"wood"),
      box(0,9,6,6,1,6,"deep")];
  }

  function stoneCourse() {
    const p=[box(0,0,4,28,3,4,"tan"),box(0,0,9,29,4,1,"iv")];
    for(const x of [-22,-11,0,11,22]) p.push(box(x,0,12,3,4,2,"tan"));
    return p;
  }

  function acacia() {
    return [rod(0,0,0,2,0,18,2.3,"wood"),rod(2,0,14,-9,-5,24,2,"wood"),rod(2,0,14,13,5,25,2,"wood"),
      oval(-8,-4,25,16,11,8,"moss"),oval(11,5,26,17,12,8,"lime"),oval(1,0,31,20,13,6,"moss")];
  }

  function gizaTerrain() {
    const colors={sand:"#d9bd84",wind:"#e8d096",limestone:"#c6b799",ledge:"#9e8b6b",path:"#bfa36f",
      joint:"#927753",scrub:"#a99a58",dry:"#c4ae76",ridge:"#a68f68",shadow:"#806e58",sky:"#aeb5a6"};
    const walkableMaterials=new Set(["sand","wind","limestone","path","joint","dry"]);
    const {noise,hash}=createFieldTerrainGrid();
    function paving(u,v) {
      const course=Math.floor((v+170)/18),off=u+(course&1)*23;
      return Math.abs((off%46+46)%46)<2.3 || Math.abs((v+170)%18)<2 ? "joint" : "path";
    }
    function sample(u,v) {
      const broad=noise(u/123,v/101),grain=noise(u/21,v/25),wind=noise((u+.41*v)/82,(v-.26*u)/41);
      const wall=Math.abs(v), edge=wall+38*(broad-.5)+18*(grain-.5);
      let z=0,material=wind>.68?"wind":grain>.69?"dry":"sand";
      const marble=Math.max(Math.abs(u-36)-101,wall-96);
      if(marble<8)material=marble>0?"path":"limestone";
      if(Math.abs(v+8)<28&&u>74&&u<595)material=paving(u,v);
      if(Math.abs(u-245)<20||Math.abs(v-.28*u+119)<10&&u>190)material="dry";
      if(v< -206 && u>260 && u<1254 && v> -668){
        const a=Math.abs((u-270)%101-50),d=Math.abs((-v-194)%82-41);
        const court=u>476&&u<774&&v< -276&&v> -439;
        if(court){
          const rim=Math.max(Math.abs(u-625)-135,Math.abs(v+357)-70);
          const open=v> -300&&Math.abs(u-626)<23;
          return {z:rim<0&&rim> -9&&!open?10.5:0,material:rim<0?rim> -9&&!open?"ledge":"limestone":"dry"};
        }
        z=a<35&&d<32?7:0;
        material=a<35&&d<32?"limestone":a<38&&d<35?"joint":"path";
      }else if(v>215&&v<656&&u> -150&&u<1050){
        const foundation=u<215||(u>292&&u<832&&v>284)||v>315&&Math.abs((v-323)%100-50)<40;
        z=foundation?3.5:0;
        material=foundation?(grain>.62?"wind":"limestone"):"path";
        // 手前の石切場は切羽を折り、段ごとに石灰岩の床を残す。
        const face=Math.max(Math.abs(u-558)-241,Math.abs(v-480)-148,
          415-v-(u-340)*.44, u-719-(v-395)*.58);
        if(face<0){
          const depth=Math.min(4,1+Math.floor(-face/36));
          z=-14*depth;
          material=face<-115?"shadow":(-face%36)<8?"ridge":grain>.67?"wind":"limestone";
          if(u>480&&u<662&&v>492){z=-14*Math.max(0,Math.floor((630-v)/35));material="dry";}
        }
      }else if(edge>203||u< -45||u>1010){
        const ridge=Math.max(edge-510,-u-103,u-1127);
        const cut=Math.hypot((u-127)/206,(v+437)/182)+.12*(grain-.5);
        if(cut<1 && v< -212){
          z=-7*Math.ceil((1-cut)*7);material=cut<.41?"shadow":cut<.68?"ledge":"limestone";
        }else if(ridge>0){
          z=7*Math.floor(ease(0,130,ridge)*(5+7*broad+2*wind));
          material=z>49?"ridge":z>14?"ledge":"dry";
        }else if(edge>217)material=grain>.58?"limestone":"wind";
      }
      return {z,material};
    }
    const shades=[.78,.88,.95,1,1.07,1.15,1.23];
    return {base:"land",color:colors.sand,floorColor:colors.sand,colors,walkableMaterials,sample,features:[],
      build(renderer,camera) {
        const grid=createFieldTerrainGrid(412,3.5),{cell,half,width,area}=grid,origin=27;
        const palette={},names=[],values={};
        for(const [name,hex] of Object.entries(colors)) { const rgb=Number.parseInt(hex.slice(1),16),c=[rgb>>16,rgb>>8&255,rgb&255];
          values[name]=shades.map(s=>c.reduce((r,x)=>(r<<8)|Math.min(255,Math.round(x*s)),0));
          palette[name]=grid.ramp(...values[name]); values[name].forEach((_,i)=>names[palette[name]+i]=name); }
        const heights=new Uint8Array(area),tops=new Uint8Array(area),sides=new Uint8Array(area); let highest=origin;
        for(let row=0;row<width;row++) for(let col=0;col<width;col++) { const i=row*width+col,u=500+(row-half)*cell,v=(half-col)*cell,{z,material}=sample(u,v);
          heights[i]=origin+Math.round(z/cell); highest=Math.max(highest,heights[i]); tops[i]=palette[material]+3; sides[i]=palette[material]+1; }
        const surface={...renderer,drawStack(canvas,volume,angle,options){return renderer.drawStack(canvas,volume,angle,{...options,surface:true});}};
        const baked=bakeFieldTerrain(surface,camera,grid,origin,heights,tops,highest,(_r,_c,i)=>sides[i]);
        baked.materialAt=(u,v)=>{const r=Math.round((u-500)/cell)+half,c=half-Math.round(v/cell);return r>=0&&r<width&&c>=0&&c<width?names[tops[r*width+c]]:null;};
        return baked;
      }};
  }

  const terrain=gizaTerrain(), fort=greatPyramid();
  registerRegionalField({
    country:"africa",id:1,key:"egypt",place:"エジプト",name:"ギザ台地、クフ王の大ピラミッドと東墓地",
    site:"ギザ台地・クフ王ピラミッド北面と東西墓地",
    landmark:"クフ王の大ピラミッド北面の下降通路と石灰岩の段、東墓地のマスタバ",
    description:"北面の入口から石灰岩の台地を進む。東側の三基の小ピラミッドと西側の整然と並ぶマスタバを近くに寄せ、墓地の間の道を広げた。石切場には採石で生じた段差が残る。",
    sources:[
      ["エジプト観光・考古省｜ギザ台地（ピラミッド群、墓地、参道）","https://egymonuments.gov.eg/en/archaeological-sites/giza-plateau/"],
      ["エジプト観光・考古省｜クフ王の大ピラミッド（石材、内部通路、南の船坑）","https://egymonuments.gov.eg/en/monuments/the-great-pyramid?funnel_id=&funnel_source=content_article"],
      ["エジプト観光・考古省｜東西墓地（マスタバの配置と形）","https://egymonuments.gov.eg/en/monuments/eastern-and-western-cemeteries"],
      ["OpenStreetMap｜ギザ台地","https://www.openstreetmap.org/#map=16/29.9789/31.1342"],
    ],
    terrain,fort,fortScale,
    build(art,{renderer,model,stamp,sceneryFrame}) {
      const ground=terrain.build(renderer,art.camera),scene=createFieldScenery(ground,sceneryFrame,terrain.color,art.camera.pitch);
      model("great-pyramid",fort); model("mastaba-low",mastaba()); model("mastaba-tall",mastaba(true)); model("queen-pyramid",smallPyramid());
      model("date-palm",datePalm()); model("limestone-outcrop",limestoneOutcrop()); model("survey-tent",surveyTent()); model("stone-course",stoneCourse()); model("acacia",acacia());
      const put=(name,u,v,s=1,a=heading,stretch=1)=>scene.place(name,u,v,s,a,undefined,stretch);
      model("ruined-tomb",[box(-5,0,5,22,17,5,"tan"),box(-10,-5,11,17,12,2,"iv"),
        box(18,-10,3,10,7,3,"tea"),box(23,9,2,6,5,2,"tan"),box(-24,7,6,4,5,6,"wood")]);
      model("chapel",[box(0,0,10,25,17,10,"tan"),box(-22,0,11,5,19,11,"iv"),
        box(22,0,11,5,19,11,"iv"),box(0,17,7,5,1,7,"deep"),box(0,18,16,8,2,1,"iv"),
        box(0,0,21,23,15,1,"tan")]);
      // 西墓地の直交する畝に合わせて破損した基壇や祭室を置く。
      // 中庭の入口から祭室までを空け、西壁沿いには竪坑の開口が残る。
      model("shaft",[box(0,0,1,15,19,1,"deep"),box(-16,0,4,3,22,4,"tan"),
        box(16,0,3,3,22,3,"iv"),box(0,-20,4,13,3,4,"tan"),box(-6,20,3,10,3,3,"iv")]);
      put("shaft",539,-365,1.25,heading);
      put("chapel",624,-388,1.28,heading);
      put("ruined-tomb",705,-343,1.15,heading+90);
      // 北側は外壁が一部残った祭祀区。崩落した角から内部が見える。
      model("open-court",[box(0,0,2,26,20,2,"tan"),box(-23,0,12,3,19,10,"iv"),
        box(0,-16,10,21,4,8,"tan"),box(21,-9,8,4,10,6,"tea"),
        box(-14,15,7,8,4,4,"tan"),box(4,-6,6,7,6,2,"iv"),box(18,13,4,4,5,2,"wood")]);
      put("open-court",421,-317,1.1,heading);
      put("ruined-tomb",320,-235,1.06,heading+90);
      put("mastaba-low",522,-235,1.29,heading+90);
      // 参道脇の供物台は彫りくぼめた面と一段低い前庭が露出する。
      model("altar",[box(-7,1,2,20,17,2,"tan"),box(-10,-6,6,12,9,3,"iv"),
        box(-10,-6,9,7,4,1,"tea"),box(14,4,8,3,12,8,"tan"),box(14,4,17,4,13,1,"iv")]);
      put("altar",724,-235,1.15,heading+90);
      put("mastaba-tall",825,-317,1.33,heading+90);
      // 両端の高さが違う石室と、取り付く小祭室。
      model("double-tomb",[box(0,0,6,27,20,6,"tea"),box(-10,-2,17,16,17,6,"tan"),
        box(-10,-2,24,15,16,1,"iv"),box(16,-1,14,10,18,3,"tan"),
        box(6,18,8,9,6,8,"iv"),box(6,24,6,4,1,6,"deep")]);
      put("double-tomb",926,-235,1.12,heading);
      put("chapel",1027,-317,1.28,heading+90);
      put("mastaba-low",926,-399,1.32,heading+90);
      put("ruined-tomb",825,-481,1.08,heading+90);
      put("mastaba-tall",1128,-399,1.26,heading+90);
      put("shaft",1027,-481,1.15,heading);
      put("chapel",724,-481,1.13,heading+90);
      for(const [u,s] of [[-68,1.72],[40,1.89],[148,1.61]])put("queen-pyramid",u,264,s);
      for(const [u,v,s,t] of [[257,376,1.65,"chapel"],[218,469,1.42,"ruined-tomb"],
        [263,569,1.5,"mastaba-tall"],[866,372,1.47,"ruined-tomb"],[936,469,1.28,"chapel"]])put(t,u,v,s,heading+90);
      put("stone-course",381,312,1.15,heading+90);
      put("stone-course",462,312,1.31,heading+90);
      put("limestone-outcrop",779,312,1.45,heading+32);
      model("split-block",[box(-11,0,6,10,10,6,"iv"),box(8,3,4,7,8,4,"tan"),
        box(13,-7,2,5,2,2,"tea"),box(-14,2,13,7,6,1,"tan")]);
      put("split-block",849,566,1.25,heading);
      for(const [u,v,s] of [[-80,378,1.62],[21,466,1.42],[99,364,1.3],[80,-254,1.42],[181,-252,1.54],
        [1175,317,1.51],[1293,253,1.85],[1172,-115,1.71],[1286,-208,1.3],[1136,36,1.44],[428,712,1.85],
        [719,674,1.51],[988,551,1.38],[257,679,1.62]])put("limestone-outcrop",u,v,s,heading+u);
      // 調査用の幕舎と木陰は墓地の通路から退かせ、石灰岩の余白へ置く。
      put("survey-tent",154,365,1.33,heading+90);
      put("survey-tent",1089,174,1.18,heading-76);
      for(const [u,v,s] of [[-152,-113,1.38],[-179,-61,1.13],[1140,-303,1.37],[1210,-450,1.54],[1239,107,1.37]])put("date-palm",u,v,s,heading+u);
      for(const [u,v,s] of [[-88,129,1.48],[1061,323,1.19],[1244,-58,1.42],[1080,274,1.12],[1211,-376,1.57]])put("acacia",u,v,s,heading+v);
      return {...scene,terrain:ground,name:this.name,description:this.description,
        drawEnemyFort(ctx,x,y,scale){
          const r=heading*Math.PI/180,advance=67;
          stamp(ctx,"great-pyramid",x+Math.sin(r)*advance*scale,y-Math.cos(r)*advance*art.camera.pitch*scale,scale*fortScale);
        }};
    }
  });
})();
