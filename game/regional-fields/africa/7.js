"use strict";

(() => {
  const heading=battleArt.camera.heading, fortScale=1.59;
  const yaw=heading*Math.PI/180, sine=Math.sin(yaw), cosine=Math.cos(yaw);
  const box=(x,y,z,rx,ry,rz,m,r=0)=>`b ${x} ${y} ${z} ${rx} ${ry} ${rz} ${r} ${m}`;
  const oval=(x,y,z,rx,ry,rz,m)=>`e ${x} ${y} ${z} ${rx} ${ry} ${rz} ${m}`;
  const rod=(x,y,z,ex,ey,ez,r,m)=>`l ${x} ${y} ${z} ${ex} ${ey} ${ez} ${r} ${m}`;
  const taper=(x,y,z,h,lo,up,d,m)=>`t ${x} ${y} ${z} ${h} ${lo} ${up} ${d} ${m}`;

  function gateOfTheKsar(){
    const p=[box(0,-6,14,19,15,14,"tea"),box(0,8,15,17,2,15,"clay"),box(0,9,9,7,2,9,"ink"),
      oval(0,9,17,7,2,7,"deep"),box(0,8,28,15,3,1,"tan")];
    for(const d of [-1,1]){
      const x=23*d;
      for(let j=0;j<5;j++)p.push(box(x,-5,5+j*9,11-j*.7,16-j*.76,5,"clay",1));
      p.push(box(x,-5,45,9,14,1,"tan"),box(x,-5,47,8,13,1,"tea"));
      for(const end of [-1,1])for(const side of [-1,1])
        p.push(box(x+side*7,-5+end*11,50,1.5,1.5,4,"clay"));
      for(const z of [14,28,38]){
        p.push(box(x,11-z*.08,z,1,1,3,"deep"),box(x+d*(11-z*.06),-3,z,1,1,3,"wood"));
      }
      for(const offset of [-5,5])p.push(rod(x+offset,9,35,x,9,41,1,"tan"));
    }
    return p;
  }

  function makeTerrain() {
    const colors={ground:"#c79b64",sand:"#dab879",path:"#b38b63",wadi:"#9c806a",silt:"#b49772",bank:"#806858",
      cliff:"#70594e",clay:"#aa704f",garden:"#8d9c57",palm:"#61794c",terrace:"#b57d54",far:"#8c7563"};
    const walkableMaterials=["ground","sand","path","wadi","silt","bank","clay","garden","terrace"];
    const {noise,hash}=createFieldTerrainGrid();
    const wadi=u=>427+62*Math.sin((u-85)/146)+18*Math.sin(u/57);
    function sample(u,v) {
      const n=noise(u/76,v/63), fine=noise(u/22,v/19), gravel=hash(Math.floor(u/5),Math.floor(v/5));
      // 中央の十列は河道から切り離して水平に保ち、門前へ一本の土道で通す。
      const lane=Math.abs(v-7*Math.sin((u-90)/190));
      if(u>16&&u<1088&&lane<240) {
        const road=lane<40 || Math.abs(v+74*Math.sin((u-70)/178)-4)<14;
        const fork=Math.abs(v-.39*(u-412))<13 || Math.abs(v+.31*(u-774))<12;
        return {z:0,material:fork?"silt":road?(gravel>.82?"silt":"path"):(n>.64?"ground":"sand")};
      }
      // クサールの主道と横路地。建物の列と同じ平面にして、丘の家屋を通りへ正対させる。
      const mainStreet=Math.abs(v+445+.028*(u-610))<25&&u>230&&u<1115;
      const backStreet=Math.abs(v+535+.028*(u-610))<17&&u>275&&u<1045;
      const alley=Math.abs(u-1008+.09*(v+420))<18&&v>-545&&v<-205;
      const townFloor=u>130+18*Math.sin((v+480)/97)&&u<1145-15*Math.cos((v+430)/111)&&v>-670+13*Math.sin(u/143)&&v<-244+11*Math.cos(u/122);
      if(townFloor){
        const edge=Math.min(u-(130+18*Math.sin((v+480)/97)),(1145-15*Math.cos((v+430)/111))-u,v-(-670+13*Math.sin(u/143)),(-244+11*Math.cos(u/122))-v);
        const court=Math.min(Math.hypot((u-430)/1.55,(v+426)/.8),Math.hypot((u-742)/1.6,(v+423)/.82));
        return {z:edge<22?4:8,material:mainStreet?"path":backStreet||alley?"terrace":court<49?"clay":n>.68?"sand":n>.38?"clay":"terrace"};
      }
      if(v>225&&u< -20||v>505&&u>260&&u<1020||v>225&&v<wadi(u)-85&&u<641){
        const strips=Math.floor((u+.26*v)/86), plot=Math.abs((u+.26*v)%86);
        return {z:plot<7?3.5:0,material:plot<7||Math.abs(v-594)<7?"bank":strips%3===0?"palm":n>.4?"garden":"sand"};
      }
      const delta=v-wadi(u), channel=73+21*n+12*Math.sin(u/89);
      if(Math.abs(delta)<channel){
        const bar=Math.sin(u/53)*25+Math.sin(u/21)*9+delta;
        if(Math.abs(u-797+delta*.28)<9)return {z:-10,material:"sand"};
        return {z:Math.abs(bar)<13?-21:-14,material:Math.abs(bar)<17?"wadi":fine>.56?"silt":"sand"};
      }
      if(Math.abs(delta)<channel+34) return {z:-4,material:delta>0?"bank":"silt"};
      // クサールの丘は敵門側の上流にだけ立ち上げ、ワジの対岸を低い耕地にする。
      const ksar=Math.max(0,1-Math.hypot((u-405)/315,(v+437)/271));
      const ridge=Math.max(0,1-Math.hypot((u-698)/318,(v+530)/231));
      const opposite=Math.max(0,1-Math.hypot((u-1040)/356,(v-238)/235));
      if(ksar>.04||ridge>.08) {
        const height=14*Math.floor((ksar*54+ridge*47)/14);
        return {z:4*Math.floor(height/4),material:height>47?"cliff":height>22?"terrace":"clay"};
      }
      if(opposite>.07) {
        const height=opposite*23*(.7+.3*n);
        return {z:4*Math.floor(height/4),material:opposite>.48?"clay":n>.57?"garden":"sand"};
      }
      const edge=Math.max(0,(Math.abs(v)-205)/260);
      const rise=edge*(n*.72+fine*.28)*22;
      return {z:4*Math.floor(rise/4),material:n>.7?"sand":n>.48?"ground":"silt"};
    }
    const shades=[.77,.87,.95,1,1.08,1.17,1.25];
    return {base:"land",color:colors.sand,floorColor:colors.sand,colors,walkableMaterials,sample,wadi,features:[],
      build(renderer,camera) {
        const grid=createFieldTerrainGrid(392,3.5),{cell,half,width,area}=grid,origin=22;
        const palette={},values={},names=[];
        for(const [name,hex] of Object.entries(colors)) {
          const rgb=parseInt(hex.slice(1),16),channels=[rgb>>16,rgb>>8&255,rgb&255];
          values[name]=shades.map(s=>channels.reduce((out,c)=>(out<<8)|Math.min(255,Math.round(c*s)),0));
          const first=palette[name]=grid.ramp(...values[name]); values[name].forEach((_,i)=>names[first+i]=name);
        }
        const heights=new Uint8Array(area),tops=new Uint8Array(area),sides=new Uint8Array(area); let highest=origin;
        for(let row=0;row<width;row++) for(let col=0;col<width;col++) {
          const i=row*width+col,u=500+(row-half)*cell,v=(half-col)*cell,{z,material}=sample(u,v);
          heights[i]=origin+Math.round(z/cell);highest=Math.max(highest,heights[i]);tops[i]=palette[material]+3;
          sides[i]=palette[["cliff","bank"].includes(material)?"bank":material]+1;
        }
        const surface={...renderer,drawStack(canvas,volume,angle,options){return renderer.drawStack(canvas,volume,angle,{...options,surface:true});}};
        const baked=bakeFieldTerrain(surface,camera,grid,origin,heights,tops,highest,(_r,_c,i)=>sides[i]);
        baked.materialAt=(u,v)=>{const r=Math.round((u-500)/cell)+half,c=half-Math.round(v/cell);return r>=0&&r<width&&c>=0&&c<width?names[tops[r*width+c]]:null;};
        return baked;
      }
    };
  }

  const terrain=makeTerrain(),fort=gateOfTheKsar();
  registerRegionalField({
    country:"africa",id:7,key:"morocco",place:"モロッコ",
    name:"アイト・ベン・ハッドゥのクサールとオウニラ川",
    site:"ドラア＝タフィラルト地方、オウニラ川沿いのアイト・ベン・ハッドゥ旧クサール南側",
    landmark:"角塔と土壁に囲まれた主門、階段状に重なる粘土造りの家、川沿いのヤシ園",
    description:"オウニラ川の渡し場からクサールの主門へ上がる。敵拠点は主門と左右の土塔を残し、その背後に谷へせり出す密集家屋を階段状に組んだ。手前には乾いたワジ、ヤシ園、低い石の渡りを置き、対岸には別の土壁集落と耕地を見せる。戦闘の主道だけはワジから離して平らに広げた。",
    sources:[
      ["UNESCO｜アイト・ベン・ハッドゥの土壁、角塔、迷路状の家屋","https://whc.unesco.org/en/list/444/"],
      ["Visit Ouarzazate｜オウニラ川、耕地、川沿いから上る小道","https://www.visitouarzazate.com/en/destinations/ait-ben-haddou"],
      ["Morocco Tourism｜オウニラ川の谷とクサール","https://www.visitmorocco.com/en/travel/ait-benhaddou"],
      ["OpenStreetMap｜アイト・ベン・ハッドゥの河畔と集落","https://www.openstreetmap.org/node/2451125436"]
    ],
    terrain,fort,fortScale,
    build(art,{renderer,model,stamp,sceneryFrame}) {
      const ground=terrain.build(renderer,art.camera);
      const scene=createFieldScenery(ground,sceneryFrame,terrain.color,art.camera.pitch);
      model("ait-gate",fort);
      model("terrace",[box(-9,-6,12,21,18,12,"clay"),box(18,7,9,14,20,9,"tea"),box(-10,-7,25,21,18,1,"tan"),
        box(18,7,19,14,20,1,"clay"),box(-22,12,9,4,1,8,"wood"),box(-30,-3,14,1,3,3,"deep"),
        box(18,27,7,4,1,7,"wood"),box(-1,-9,29,9,8,4,"tea"),box(-12,0,18,15,13,1,"tan")]);
      model("tighremt",[box(0,-1,14,26,21,14,"clay"),box(0,-1,29,26,21,1,"tan"),
        box(0,20,9,5,1,9,"wood"),box(0,21,7,3,1,7,"deep"),
        ...[-23,23].flatMap(x=>[-17,16].flatMap(y=>[box(x,y,19,8,8,19,"tea"),box(x,y,38,8,8,1,"tan"),
          box(x,y,41,6,6,2,"clay"),box(x,y+8,29,1,1,3,"ink"),box(x-8,y,30,1,1,3,"deep")]))]);
      model("courts",[box(0,0,8,31,19,8,"tea"),box(-17,10,16,13,16,16,"clay"),
        box(-17,10,33,14,17,1,"tan"),box(-17,26,24,3,1,3,"wood"),box(12,18,7,4,1,7,"deep"),
        box(12,-2,17,18,17,1,"tan"),box(-31,-8,11,1,3,2,"deep")]);
      model("granary",[box(0,0,12,26,16,12,"tan"),box(0,-1,20,25,15,6,"tea"),
        box(0,0,27,26,16,1,"clay"),box(0,16,8,4,1,8,"wood"),box(21,-8,18,9,11,18,"clay"),
        ...[-20,-9,1,10].map(x=>box(x,15,21,1,1,3,"deep"))]);
      model("lane-house",[box(0,0,8,18,12,8,"clay"),box(0,0,17,19,13,1,"tan"),box(0,13,7,4,1,7,"deep"),
        box(-12,13,12,3,1,3,"wood"),box(13,-4,12,1,4,5,"tea"),box(-9,-9,21,7,5,4,"clay")]);
      model("lane-shop",[box(0,0,7,21,11,7,"tan"),box(0,0,15,22,12,1,"clay"),box(0,12,5,7,1,5,"deep"),
        box(0,15,11,18,3,1,"tea"),box(-17,0,10,1,4,5,"wood"),box(14,-6,18,6,5,5,"clay")]);
      model("dates",[taper(0,0,0,31,2.7,1.4,1,"tea"),...Array.from({length:9},(_,j)=>{
        const t=j*2.4,x=Math.cos(t),y=Math.sin(t),h=35+4*Math.cos(j);
        return [rod(0,0,29,x*11,y*11,h,2.4,"moss"),rod(x*11,y*11,h,x*18,y*18,h-8,1.7,j%2?"lime":"moss")];
      }).flat()]);
      model("stones",[oval(-9,-4,3,11,7,4,"tan"),oval(9,5,6,13,9,6,"wood"),oval(2,-6,4,7,4,4,"slate")]);
      const put=(key,u,v,s,a)=>scene.place(key,u,v,s,heading+a);
      model("rampart",[box(0,0,10,31,5,10,"clay"),box(0,0,20,31,5,1,"tan"),
        ...[-27,-18,-9,0,9,18,27].map(x=>box(x,0,23,2,4,2,"tea"))]);
      put("rampart",19,102,1.58,0);
      put("rampart",19,-102,1.58,0);
      put("courts",-9,190,1.3,9);
      put("granary",7,-192,1.48,-8);
      // 主道の方向 theta=-1.6度。片側の正面を道へ向け、背後列だけ180度返す。
      const roadYaw=268.4,backYaw=88.4;
      const streetFront=[
        ["terrace",284,-352,1.22],["courts",423,-356,1.14],["granary",571,-360,1.16],
        ["tighremt",729,-365,1.15],["courts",882,-369,1.13]
      ];
      const streetBack=[
        ["courts",343,-526,1.1],["terrace",497,-531,1.17],["tighremt",651,-535,1.09],
        ["granary",811,-540,1.08],["terrace",960,-545,1.11]
      ];
      for(const [name,u,v,s] of streetFront)put(name,u,v,s,roadYaw);
      for(const [name,u,v,s] of streetBack)put(name,u,v,s,backYaw);
      // 大きな塔屋の間は低い住居でつなぐ。道路と同じ方位だけを使い、ばらついた回転は加えない。
      const infillFront=[
        ["lane-house",351,-354,1.05],["lane-house",514,-358,.84],["lane-house",648,-362,1.04],["lane-house",788,-367,.8],["lane-house",966,-372,1.02]
      ];
      const infillBack=[
        ["lane-shop",421,-529,.95],["lane-house",572,-534,1],["lane-shop",732,-538,.96],["lane-house",889,-543,.99],["lane-shop",1025,-547,.9]
      ];
      for(const [name,u,v,s] of infillFront)put(name,u,v,s,roadYaw);
      for(const [name,u,v,s] of infillBack)put(name,u,v,s,backYaw);
      // 横路地は主道から背後の列へ抜ける歩行用の空きとして残す。
      for(const [u,v,s] of [[82,330,1.47],[154,351,1.72],[197,326,1.22],[271,349,1.54],[402,344,1.37],[453,342,1.24],
        [361,620,1.66],[412,558,1.53],[490,657,1.7],[636,592,1.43],[700,632,1.61],[767,561,1.61],[872,555,1.52],
        [956,606,1.75],[1084,227,1.25],[1232,-147,1.61],[1159,-63,1.45],[727,-238,1.2],[1043,-286,1.61],[109,-210,1.21],[-157,110,1.75]])put("dates",u,v,s,u);
      for(const [u,v,s] of [[-120,421,1.2],[217,435,1.22],[311,516,1.43],[413,451,1.1],[618,364,1.26],
        [725,359,1.58],[887,354,1.51],[980,425,1.17],[1170,-127,1.31],[202,576,1.37]])put("stones",u,v,s,u);
      const door=17*fortScale,shiftX=sine*door,shiftY=-cosine*door*art.camera.pitch;
      return {...scene,terrain:ground,name:this.name,description:this.description,
        drawEnemyFort(ctx,x,y,scale){stamp(ctx,"ait-gate",x+shiftX*scale,y+shiftY*scale,scale*fortScale);}};
    }
  });
})();
