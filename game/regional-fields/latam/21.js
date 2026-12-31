"use strict";

(() => {
  const {box,oval,rod,taper}=fieldShapes;
  const {noise,hash,clamp}=createFieldTerrainGrid();
  const heading=battleArt.camera.heading,fortScale=1.63;
  const colors={
    sound:"#247d8d",bay:"#238e98",current:"#329faa",sandbar:"#48b9b9",shoal:"#6fcbbc",slip:"#388d8e",
    coping:"#d6c5a2",block:"#b09d81",quoin:"#897d69",stone:"#c8ac87",brick:"#bc805d",
    shell:"#dfca9d",dust:"#d4b98d",rut:"#c4a579",apron:"#d8c49f",paver:"#c7b18f",drain:"#948575",
    greensward:"#92ae63",hay:"#afa964",tuft:"#829953",scrub:"#657e4e",leaf:"#768f52",
    trail:"#cb9f6e",earth:"#b78e61",basalt:"#857866",outcrop:"#a39073"
  };
  const wet=new Set(["sound","bay","current","sandbar","shoal","slip"]);
  const trench=578;
  function quay(u){
    if(u<0)return 338+.26*u;
    if(u<38)return 338+48*u/38;
    if(u<269)return 386;
    if(u<300)return 386+(u-269)*44/31;
    if(u<428)return 430;
    if(u<478)return 430+(u-428)*82/50;
    if(u<764)return 512;
    return 512+Math.min(260,(u-764)*.62);
  }
  const south=u=>-294-clamp((u-476)*.4,0,65);
  const walk=u=>-34*Math.sin(clamp((u-114)/311,0,1)*Math.PI)
    +42*Math.sin(clamp((u-403)/473,0,1)*Math.PI);
  function sample(u,v){
    // 西口から見て左にあたる北の埠頭。水路は内湾に開いたまま柱の奥まで切り込む。
    const shore=quay(u),gap=Math.abs(u-trench)-34;
    const east=u+153-Math.max(0,-v-66)*.85;
    const edge=Math.min(east,shore-v,Math.max(gap,267-v));
    if(edge<0){
      if(gap<0 && v<506)return {z:-14,material:gap< -25?"slip":"current"};
      const reef=noise((u+v*.25)/137,v/82),span=-edge+73*(reef-.5);
      const material=span<18?"shoal":span<71?"sandbar":span<142?"current":
        reef>.63||span<249?"bay":"sound";
      return {z:-14,material};
    }
    if(u>311&&u<349&&v>407&&v<=430)
      return {z:-3.5*Math.min(3,Math.floor((v-407)/5.8)),material:v>414?"quoin":"stone"};
    if(edge<16){
      const along=gap<13&&v>266&&v<505?v:u;
      const joint=Math.floor((along+6)/3.5)%6===0;
      return {z:0,material:joint?"quoin":edge<7?"coping":"block"};
    }
    const relief=south(u)-v;
    const spread=noise((u+v*.23)/78,v/64),chip=hash(Math.floor(u/7),Math.floor(v/7));
    if(relief>19){
      // 石塀の向こうは軽い砂質土に火山岩がのぞくミドル・グラウンドの斜面。
      const climb=relief-19;
      const spur=clamp((climb-28)/164,0,1);
      const rib=11*Math.sin(u/91+v/50)+7*Math.cos(u/47-v/85);
      const z=Math.min(94.5,Math.max(0,climb*.2+spur*(rib+30*(spread-.31))));
      const path=Math.abs(u-545-.92*climb-62*Math.sin(climb/52));
      let material=spread<.24?"scrub":spread<.48?"leaf":spread<.7?"hay":"earth";
      if(spur>.23 && noise(u/29+v/39,v/38)>.67)material=chip>.6?"outcrop":"basalt";
      if(path<16)material=path<11?"trail":"earth";
      return {z:Math.round(z/3.5)*3.5,material};
    }
    let material=spread>.69?"hay":spread<.27?"tuft":"greensward";
    const join=walk(u);
    const lane=Math.abs(v-join);
    const dockyard=(u<75&&v<278)||(u<273&&v>198)||(u<490&&v>260)||
      (u>480&&u<668&&v>254);
    const warehouse=(u<215&&Math.abs(v)<119+(213-u)*.31);
    const shop=(v<south(u)+111&&u>309&&u<1028);
    // 小屋の西妻を回って、水路側に開いた製材小屋の木の斜路へ出る。
    const sawWalk=u>846&&u<976&&v>240&&v<430
      ? Math.min(Math.hypot(u-953,v-clamp(v,262,406)),Math.hypot(u-clamp(u,871,953),v-406))
      : 900;
    const cross=Math.min(
      v>join-10&&v<285?Math.abs(u-148+v*.16):900,
      v>join-18&&v<288?Math.abs(u-284-v*.11):900,
      v>join-24&&v<264?Math.abs(u-469-v*.33):900,
      v>join-18&&v<396?Math.abs(u-724+v*.16):900,
      v<join+18&&v> -231?Math.abs(u-328+v*.26):900,
      v<join+14&&v> -352?Math.abs(u-643-v*.28):900,
      v<join+29&&v> -280?Math.abs(u-966+v*.09):900,
      v>30&&v<268?Math.abs(u-1017-v*.32):900,
      u>784&&u<1110?Math.abs(v-292+(u-784)*.18):900,
      sawWalk,
      u>1094&&u<1172&&v> -238&&v<192?Math.abs(u-1120):900
    );
    if(dockyard||warehouse||shop||lane<56||cross<18||edge<43){
      material=spread>.6||chip>.81?"shell":"dust";
      if(lane<51&&Math.abs(lane-23)<3.3 && chip>.19)material="rut";
      if(warehouse||edge<43||shop||v>249&&gap<35){
        const course=Math.floor(v/10.5),offset=u+course*9;
        const seam=(offset-31.5*Math.floor(offset/31.5))<3.5;
        material=seam?"paver":chip>.21?"apron":"stone";
      }
    }
    if(lane>=51&&lane<58&&cross>19)material=lane<54.5?"paver":"stone";
    if(v>194&&v<224&&u<809||v< -166&&v> -193&&u>234&&u<1022)
      material=cross>20&&((v>0?v-194:-166-v)<4)?"drain":"apron";
    if(v>234&&v<313&&u>67&&u<225)material=v>302||v<243?"brick":"stone";
    if(v<south(u)+11&&u<1031)material=u>510&&u<584?"trail":"block";
    if(u>990&&((u-1103)/117)**2+((v-263)/69)**2<1){
      material=chip>.73?"stone":"shell";
      if(u>1054&&u<1173&&Math.abs(Math.abs(v-269)-15)<3)material="rut";
    }
    if(u>1138&&u<1206&&Math.abs(v)<70)material=chip>.73?"stone":"apron";
    return {z:0,material};
  }
  const terrain={base:"land",color:colors.sound,colors,sample,features:[],
    walkableMaterials:new Set(["shell","dust","rut","apron","paver","stone","greensward","tuft","hay","drain"]),
    isWater:(u,v)=>wet.has(sample(u,v).material),
    build(renderer,camera){
      return bakeRegionalSurface(renderer,camera,this,355,7,[.7,.81,.92,1,1.08,1.17,1.27],wet,"sound");
    }
  };

  // 銅板・木材倉庫。四周の壁に石灰岩の胴蛇腹を挟み、中央の屋根を開ける。
  function copperStore(){
    const p=[box(0,0,13,32,24,13,"tan"),box(0,0,1,32.5,24.5,1,"sandstoneGray"),
      box(0,0,14,32.5,24.5,.7,"iv"),box(0,0,25,33,25,.8,"iv"),
      box(0,0,26,33,25,.7,"umber"),box(0,0,13,14,8,15,"void")];
    for(const side of [-1,1]){
      for(const x of [-30,30]){
        for(const z of [4,9,18,23])p.push(box(x,side*23,z,2,1.5,1,z<13?"tea":"iv"));
      }
      for(const x of [-24,-14,0,14,24]){
        for(const z of x===0?[20]:[7,20]){
          const y=side*24;
          p.push(box(x,y,z,2.4,1,3.6,"iv"),box(x,y+side,z,1.5,.5,2.8,"deepTeal"),
            box(x,y+side,z,.45,.6,2.9,"iv"),box(x,y+side,z,1.7,.5,.4,"iv"),
            box(x-3.5,y+side,z,1,.5,3.2,"sky"),box(x+3.5,y+side,z,1,.5,3.2,"ice"),
            box(x,y+side,z-3.6,2.4,.7,.55,"iv"));
        }
      }
      for(const y of [-17,-6,6,17])for(const z of [7,20]){
        const x=32*side;
        p.push(box(x,y,z,1.1,2.4,3.4,"iv"),box(x+side,y,z,.5,1.4,2.6,"deepTeal"),
          box(x+side,y,z,.6,1.8,.5,"iv"),box(x+side,y-3.5,z,.6,1,3.3,"sky"),
          box(x+side,y+3.5,z,.6,1,3.3,"ice"),box(x+side,y,z+3.5,.6,2.8,.6,"tea"));
      }
      // 厚い煉瓦のアーチと、引き込んだ両開き戸。その奥まで床を抜く。
      p.push(box(0,side*24,4,8,1,4,"tea"),oval(0,side*24,7,8.2,1.5,6.7,"tea"),
        box(0,side*19,3,6,8,4,"void"),oval(0,side*20,7,6.3,12,5,"void"),
        box(0,side*12,5,6,1,6,"deep"),box(-5.7,side*20,4,.7,3.8,4,"deepTeal"),
        box(5.7,side*20,4,.7,3.8,4,"patina"),box(0,side*25,13,1.4,.8,1.1,"iv"));
      for(const x of [-7.2,7.2])p.push(box(x,side*25,3.5,.8,.7,3.6,"iv"));
    }
    for(let layer=0;layer<=10;layer++){
      const t=layer*.94;
      p.push(box(0,0,27+layer,33-t,25-t,.5,layer%4===0?"stoneShade":"sandstoneGray"),
        box(0,0,27+layer,13+t,6+t,.6,"void"));
    }
    // 周囲の二十四の小窓。木瓦の斜面に白い破風と深い窓穴を切る。
    for(const sign of [-1,1]){
      for(const x of [-22,-13,0,13,22]){
        p.push(box(x,21*sign,31,2.5,2.5,2.8,"iv"),box(x,23*sign,31,1.5,.8,1.9,"deepTeal"),
          rod(x-3,23*sign,33,x,23*sign,35.3,.9,"umber"),rod(x,23*sign,35.3,x+3,23*sign,33,.9,"umber"));
      }
      for(const y of [-14,0,14])p.push(box(29*sign,y,31,2,2.5,2.8,"iv"),
        box(31*sign,y,31,.8,1.5,1.9,"deepTeal"),rod(31*sign,y-3,33,31*sign,y,35,.9,"umber"),
        rod(31*sign,y,35,31*sign,y+3,33,.9,"umber"));
      for(const x of [-12,-4,4,12])p.push(box(x,8*sign,30.5,1.7,1.9,2.7,"tan"),
        box(x,7*sign,31,1.1,.8,1.8,"deep"),box(x,8*sign,33.5,2,2,.5,"stoneShade"));
    }
    return p;
  }

  // 船尾を岸に向けたスクーナー。喫水線から舷側を広げ、船首の上反りを板ごとに付ける。
  function schooner(){
    const p=[];
    for(let x=-27;x<=25;x++){
      const beam=x< -9?8.6*(x+28)/19:8.6-.0039*(x+9)**2;
      const lift=Math.round(.0041*(x+1)**2);
      p.push(box(x,0,1,.5,Math.max(.6,beam*.78),1,"redTile"),
        box(x,0,2.8+lift*.5,.51,beam,1.5+lift*.5,"deepTeal"),
        box(x,0,4.2+lift,.5,beam+.3,.58,"iv"),
        box(x,0,5.3+lift,.5,beam+.4,.67,"charcoal"),
        box(x,0,6+lift,.5,Math.max(.5,beam-.7),.45,"tan"));
    }
    for(const s of [-1,1]){
      p.push(rod(-26,s,10,-12,7.8*s,8,.72,"tea"),rod(-12,7.8*s,8,6,8*s,7,.7,"tea"),
        rod(6,8*s,7,24,4.8*s,9,.75,"tea"),rod(24,4.4*s,8,33,12*s,7,.52,"iv"));
      for(const x of [-14,-7,0,7,14,21])p.push(rod(x,s*(x<19?7:5),6,x,s*(x<19?7:5),9,.63,"bronze"));
    }
    p.push(box(3,0,8,7,4,2,"wood"),box(3,0,10,7.4,4.5,.7,"iv"),
      box(16,0,9,3,3,1,"umber"),box(16,0,10,2,2,.8,"steel"),
      rod(-22,0,8,-34,0,13,1,"tea"),rod(-34,0,13,-23,0,3,.6,"charcoal"),
      rod(-34,0,13,-8,0,51,.65,"iv"),rod(-28,0,10,-8,0,44,.6,"umber"),
      rod(-8,0,52,11,0,59,.63,"umber"),rod(11,0,59,24,0,9,.65,"iv"),
      rod(-9,0,5,-8,0,52,1.24,"tea"),rod(10,0,5,11,0,59,1.45,"tea"),
      rod(-8,-6,36,-8,6,36,.85,"tan"),rod(11,-7,41,11,7,41,.9,"tan"),
      rod(-9,0,14,6,0,16,1,"umber"),rod(10,0,15,25,0,17,1,"umber"),
      rod(-8,0,16,5,0,18,1.55,"iv"),rod(11,0,17,25,0,19,1.65,"foam"),
      rod(11,0,20,23,0,21,.78,"tea"),rod(-8,0,19,5,0,20,.7,"tea"),
      rod(25,0,17,11,0,47,.5,"iv"),rod(6,0,16,-8,0,43,.5,"iv"),
      box(13,0,57,2,.6,1.5,"red"),box(16,0,56,1.2,.6,.75,"gold"),
      box(29,0,7,4,1.4,.6,"wood"),box(30,0,7.8,3.8,1,.35,"tan"));
    for(const s of [-1,1]){
      p.push(rod(-8,0,37,-11,7*s,7,.65,"umber"),rod(-8,0,37,-4,7*s,7,.55,"umber"),
        rod(11,0,42,7,7*s,7,.6,"umber"),rod(11,0,42,15,6*s,7,.68,"umber"));
    }
    for(const x of [-5,0,14,20])p.push(rod(x,-1,15+x*.13,x,1,19+x*.13,.6,"wood"));
    return p;
  }

  function capstans(){
    const p=[box(0,0,1,34,12,1,"redTile"),box(0,0,2.2,33,11,.65,"clay")];
    for(const [x,angle] of [[-22,.19],[0,-.34],[22,.51]]){
      p.push(taper(x,0,3,1.8,6,5.8,1,"umber"),taper(x,0,4.5,4,4.6,3.7,1,"wood"),
        taper(x,0,8,2.6,4.7,4.9,1,"umber"),taper(x,0,10.5,1.6,5,4.5,1,"tea"),
        taper(x,0,12,1.2,2.8,2.6,1,"bronze"));
      for(let n=0;n<3;n++){
        const a=angle+n*Math.PI/3,dx=10.1*Math.cos(a),dy=10.1*Math.sin(a);
        p.push(rod(x-dx,-dy,9.5,x+dx,dy,9.5,.86,"tan"));
      }
    }
    return p;
  }

  function mastShed(){
    const p=[box(1,0,1,30,14,1,"sandstoneGray"),box(1,0,2,30,13,.7,"tan")];
    for(const x of [-27,-12,9,30]){
      for(const y of [-12,12]){
        p.push(box(x,y,4,2.4,2.3,2,"stoneShade"),box(x,y,13,1.6,1.6,9,"wood"),
          rod(x,y,15,x,y*.42,22,1.15,"umber"));
      }
      p.push(rod(x,-13,21,x,13,21,1.2,"umber"),rod(x,-13,21,x,0,33,1.3,"wood"),
        rod(x,0,33,x,13,21,1.3,"wood"),rod(x,0,21,x,0,33,1,"tea"));
    }
    for(const sign of [-1,1]){
      p.push(box(0,13*sign,21,33,1.6,1.4,"umber"));
      for(let course=0;course<12;course++)p.push(box(0,(15-course*1.3)*sign,22+course,
        33,1,.7,course%5===1?"patina":"sandstoneGray"));
    }
    p.push(rod(-33,0,34,33,0,34,1,"stoneShade"),
      box(-17,0,4.5,1.5,10,2.5,"umber"),box(19,0,4.5,1.5,10,2.5,"umber"),
      rod(-32,4,8,33,4,8,2.1,"tea"),rod(-34,-2,8,28,-2,8,1.6,"tan"),
      rod(-30,1,11,27,1,11,1.6,"wood"));
    return p;
  }

  function loftColumn(index,west){
    const p=[box(0,0,1,7.2,7.2,1,"stoneShade"),taper(0,0,2,3,6.9,6.5,1,"sandstoneGray"),
      taper(0,0,5,20,6.3,5.5,1,"tan"),taper(0,0,25,1.9,5.9,5.8,1,"sandstoneGray"),
      taper(0,0,27,2.4,6.4,3,1,"iv")];
    const seams=west?[6,11,17,22]:[8,13,18,24];
    for(const level of seams){
      const a=level*1.2+index*2.55+(west ? .2 : 1.2);
      p.push(oval(Math.cos(a)*5.2,Math.sin(a)*5.2,level,1.65,1.65,1.25,
        level<10?"sandstoneGray":level>17?"iv":"tea"));
    }
    return p;
  }

  function cutter(){
    const p=[];
    for(let x=-27;x<=25;x++){
      const b=(1-((x-2)/31)**2)*9.3,lift=x< -15?1:0;
      p.push(box(x,0,1.5,.5,b*.83,1.5,"cobalt"),box(x,0,3+lift*.5,.5,b,1.5+lift*.5,"sky"),
        box(x,0,5+lift,.5,b+.4,.6,"iv"),box(x,0,4+lift,.5,Math.max(.5,b-1.6),1.8,"void"));
    }
    for(const x of [-14,-3,8,18])p.push(box(x,0,4.5,1.3,8-x*x*.011,.7,"tea"));
    p.push(rod(-17,-2,6,13,2,6,.85,"tan"),rod(-13,2,6,12,-2,6,.9,"wood"),
      rod(20,-4,6,23,-33,11.5,.63,"iv"),rod(20,4,5,25,18,11.5,.68,"tan"));
    return p;
  }

  // 技師の家。船の重しに使われた赤煉瓦、白い帯、斜面の棟窓を持つ高い四方屋根。
  function engineersHouse(){
    const p=[box(0,0,1,30,15,1,"sandstoneGray"),box(0,0,14,29,14,12.6,"redTile"),
      box(0,0,15,29.5,14.5,.65,"iv"),box(0,0,26,30,15,1,"tan")];
    for(const x of [-24,-12,0,12,24])for(const y of [-14,14]){
      const sign=Math.sign(y);
      for(const z of x?[8,21]:[21])p.push(box(x,y,z,2.3,1,3.6,"iv"),
        box(x,y+sign,z,1.3,.7,2.6,"deep"),box(x-3.3,y+sign,z,1,.5,3,"deepTeal"),
        box(x+3.3,y+sign,z,1,.5,3,"patina"));
    }
    for(const x of [-29,29])for(const y of [-8,1,9])for(const z of [8,21])
      p.push(box(x,y,z,1,2.3,3.3,"iv"),box(x+Math.sign(x),y,z,.6,1.6,2.7,"patina"));
    p.push(box(0,14,7,4.3,1.2,6.5,"iv"),box(0,15.5,6,3.2,.7,5.6,"deepTeal"),
      box(0,18,1,5,3,1,"tan"),box(0,0,27.5,31,16,.8,"umber"));
    for(let k=0;k<14;k++)p.push(box(0,0,28+k,31-k*.97,16-k*1.09,.5,k%4===0?"stoneShade":"sandstoneGray"));
    for(const sign of [-1,1]){
      for(const x of [-18,0,18])p.push(box(x,sign*12,33,2.4,2,3,"iv"),box(x,sign*13,33,1.3,1.6,2,"deep"),
        box(x,sign*12,36,3,2.3,.8,"wood"));
      p.push(box(sign*26,0,33,2,3,3,"iv"),box(sign*27,0,33,1.6,1.6,2,"deep"),
        box(sign*26,0,36,2.4,3.7,.7,"wood"));
    }
    return p;
  }

  function officersQuarters(){
    const p=[box(0,0,7,32,15,7,"sandstoneGray"),box(0,0,14,33,16,1,"iv"),
      box(0,-3,22,31,12,7,"iv"),box(0,0,30,33,17,1.3,"wood"),
      box(0,14,18,32,.9,.7,"tan"),box(0,14,15.5,32,.8,.7,"tan")];
    for(const x of [-29,-17,-6,6,17,29]){
      p.push(box(x,15,7,2,1,4,"stoneShade"),box(x,9,21,2.6,1,5,"patina"),
        box(x,14,22,.9,.9,7,"iv"),rod(x,14,26,x+(x>0?-4:4),14,29,.8,"tan"));
    }
    for(const y of [-11,0,11])p.push(box(-32,y,7,.6,2.6,3,"stoneShade"),box(-31,y,21,1,2.5,4,"deepTeal"));
    for(let r=0;r<9;r++)p.push(box(0,0,31+r,34-r*1.75,18-r*1.94,.6,r===0?"umber":"patina"));
    for(let i=0;i<7;i++)p.push(box(0,17+i*2,13-i*2,5,1.4,1.5,"tan"));
    p.push(rod(-5,16,19,-5,30,5,.82,"iv"),rod(5,16,19,5,30,5,.82,"iv"));
    return p;
  }

  function bakery(){
    const p=[box(-8,0,8,19,13,8,"tan"),box(-8,0,2,20,14,2,"sandstoneGray"),
      box(-8,13,7,5,1.2,6,"umber"),oval(-8,13,12,5,1.1,3,"umber"),
      box(-8,14,6,3,.6,6,"ink"),box(-21,13,9,3,1.3,3,"patina"),box(5,13,9,3,1.3,3,"patina"),
      box(19,-1,4,11,11,4,"clay"),oval(19,-1,8,10,11,8,"tea"),
      box(20,10,6,6,1,4,"redTile"),oval(20,11,8,4,1.7,4,"umber"),box(20,11,5,4,2,3,"charcoal"),
      box(20,13,3,7,2,1,"sandstoneGray"),box(18,-5,16,3.4,3.4,9,"clay"),
      box(18,-5,25,4.4,4.4,1,"redTile"),box(18,-5,26,2.5,2.5,.6,"charcoal")];
    for(let k=0;k<10;k++)p.push(box(-8,0,16+k,21-.5*k,15-k*1.5,.65,k%3===1?"tea":"redTile"));
    p.push(box(-8,0,26,16.5,1,.9,"wood"));
    return p;
  }

  function smithy(){
    const p=[box(0,0,1,33,15,1,"stoneShade"),box(-13,0,10,19,14,9,"clay"),
      box(20,-6,10,13,8,9,"tea"),box(-11,14,8,6,1.3,7,"umber"),
      box(-11,15,8,3.5,.65,7,"charcoal"),box(-24,14,10,3,1.4,3,"deepTeal"),
      box(0,14,9,3,1.2,4,"deepTeal"),box(-32,-7,10,1,3,4,"patina"),box(-32,5,10,1,3,4,"patina"),
      box(8,13,10,1,1,8,"wood"),box(31,13,10,1.3,1.3,9,"wood"),box(20,13,18,14,1.3,1.4,"umber"),
      box(23,3,7,7,3,5,"stoneShade"),box(23,6,5,4,.9,4,"charcoal"),
      taper(17,14,2,6,3.8,2.5,1,"wood"),box(17,14,9,5.4,2,1.5,"bronze")];
    for(let h=0;h<13;h++)p.push(box(0,0,19+h,34-h*1.25,16-h*1.21,.65,h%5?"sandstoneGray":"stoneShade"));
    for(const [x,h] of [[-17,39],[21,44]]){
      p.push(box(x,-2,28,4,4,5,"redTile"),box(x,-2,(30+h)/2,2.8,2.8,(h-30)/2,"clay"),
        box(x,-2,h,3.6,3.6,1.2,"tan"),box(x,-2,h+1,2,2,.5,"charcoal"));
    }
    return p;
  }

  function sawPit(){
    const p=[box(0,0,2,30,14,2,"stoneShade"),box(0,0,4.5,31,14,1,"wood"),
      box(0,-11,13,30,1.5,8,"tea"),box(0,0,21,32,16,1.1,"umber")];
    for(const x of [-29,-8,11,29]){
      p.push(box(x,11,13,1.6,1.6,9,"umber"),rod(x,11,16,x,6,21,1,"wood"),
        box(x,-11,13,1.5,1.5,8,"wood"),box(x,0,22,1,15,1,"tan"));
    }
    for(let k=0;k<10;k++)p.push(box(0,0,22+k,32-1.4*k,16-1.55*k,.7,k===0?"umber":"patina"));
    for(let i=0;i<5;i++)p.push(box(1,15+i*2,5-i,7,1.3,.8,"tan"));
    p.push(rod(-24,6,8,6,6,8,2.8,"iv"),rod(-16,1,8,16,1,8,2.5,"foam"),rod(-22,5,12,3,5,12,2.1,"sky"));
    return p;
  }

  // 連続する塀は各辺で長さを測り、芯を石積みの端点へ合わせる。
  function boundary(place,points){
    for(let i=1;i<points.length;i++){
      const [a,b]=points[i-1],[c,d]=points[i],du=c-a,dv=d-b;
      const angle=90+Math.atan2(dv,du)*180/Math.PI;
      const len=Math.hypot(du,dv),sections=Math.ceil(len/101);
      for(let j=0;j<sections;j++){
        const t=(j+.5)/sections,half=len/sections/3;
        const p=[box(0,0,5.2,half+.28,1.8,5.2,"tan"),box(0,0,10.8,half+.28,2.1,.8,"sandstoneGray")];
        for(let k=0;k<6;k++){
          const x=(hash(i*16+j,k)-.5)*(2*half-9);
          p.push(box(x,1.75,2+k%3*2.9,2.2+hash(k,j),.35,1,k%2?"tea":"sandstoneGray"));
        }
        if(j===0)p.push(box(-half+1.6,0,6,2,2.6,6,"clay"),box(-half+1.6,0,12,2.5,3,.8,"iv"));
        place("外塀の石積み"+a+"・"+b+"・"+j,p,a+du*t,b+dv*t,1.5,angle);
      }
    }
  }

  // 曲がった幹、葉の中央脈、先で垂れる羽片を分け、岸に向かって扇を広げる。
  function coconut(dx,dy,h,fronds){
    const p=[taper(0,0,0,6,4.6,2.6,1,"umber"),
      rod(0,0,3,dx*.26,dy*.18,h*.51,2.6,"wood"),rod(dx*.26,dy*.18,h*.51,dx,dy,h,2,"tan")];
    for(const [x,y,z,rise,leaf] of fronds){
      const midX=dx+.51*x,midY=dy+.51*y,tipX=dx+x,tipY=dy+y;
      p.push(rod(dx,dy,h,midX,midY,h+rise,1.7,leaf),rod(midX,midY,h+rise,tipX,tipY,h+z,.92,leaf));
      for(const step of [.28,.5,.7]){
        const upper=step<.5?h+rise*2*step:h+rise+(z-rise)*(step-.5)*2;
        const w=step===.5 ? .19 : .14;
        p.push(rod(dx+x*step,dy+y*step,upper,dx+x*(step+.12)-y*w,dy+y*(step+.12)+x*w,upper-4,1.25,leaf),
          rod(dx+x*step,dy+y*step,upper,dx+x*(step+.12)+y*w,dy+y*(step+.12)-x*w,upper-5,1.3,leaf));
      }
    }
    p.push(oval(dx-2,dy,h-1,2,2.2,2.5,"tea"),oval(dx+1,dy+2,h-1,2.1,2.1,2.7,"gold"));
    return p;
  }

  function gardenAnchor(){
    return [box(0,0,1,16,6,1,"sandstoneGray"),rod(0,0,3,2,0,25,2.2,"bronze"),
      rod(-13,0,13,-7,0,5,2.1,"bronze"),rod(-7,0,5,1,0,3,2,"bronze"),
      rod(1,0,3,8,0,5,2.3,"bronze"),rod(8,0,5,14,0,15,2,"bronze"),
      rod(1,-8,21,2,9,21,2,"umber"),"r 2 0 28 3.5 1.2 y bronze",
      box(-12,0,12,3,1.2,2.5,"bronze"),box(13,0,14,3,1,2,"bronze"),
      "r 8 4 4 3 1 x charcoal","r 11 5 4 3 1 z charcoal","r 15 7 3 3 1 y charcoal"];
  }

  function northWharf(place){
    place("雨水槽の上に建つ士官宿舎",officersQuarters(),-64,135,1.66);
    const pay=[box(0,0,5,25,12,5,"sandstoneGray"),box(0,0,11,27,14,1.5,"iv"),
      box(0,0,18,25,12,6,"tan"),box(0,12,5,6,1,5,"deep"),box(0,12,17,4,1.5,5,"wood")];
    for(const x of [-17,-9,9,17])pay.push(box(x,12,18,2,1,3,"patina"),box(x,12,21,2.7,1.4,.5,"iv"));
    for(let h=0;h<10;h++)pay.push(box(0,0,25+h,26-h*1.34,13-h*1.25,.65,h<2?"umber":"redTile"));
    place("支払事務所の木造階と石の地階",pay,-90,249,1.48);
    place("正面の砲車",[
      box(0,0,4,10,6,2,"wood"),box(-3,0,7,8,5,2,"tea"),
      rod(-14,0,9,19,0,13,3.5,"bronze"),rod(18,0,13,21,0,13,4,"charcoal"),
      rod(-9,-6,4,-9,6,4,3.6,"umber"),rod(7,-6,4,7,6,4,3,"umber"),
      oval(-9,6,4,1,1,1,"tan"),oval(7,6,4,1,1,1,"tan")
    ],18,192,1.38,28);
    place("巻揚げ機三基の煉瓦基壇",capstans(),146,274,2.17,90);
    place("帆柱を留める石塊と鉄環",[
      box(0,0,2,14,10,2,"sandstoneGray"),box(0,0,6,11,9,2,"tan"),
      box(0,-6,7,2,7,1.4,"bronze"),"r 0 -12 7 3 1.1 x charcoal"
    ],69,358,1.58);
    place("西の係止台と綱の輪",[
      box(0,0,2.6,13,11,2.6,"sandstoneGray"),box(0,0,6.8,12,10,1.9,"tan"),
      rod(-12,0,7,3,0,7,1.6,"charcoal"),"r -13 0 7 3 1 y bronze",
      "r 3 -4 9 4 1.2 z tea","r 3 -4 10 2 1 z wood"
    ],237,357,1.57);

    // 二本の舫いを左右に開き、岸に埋めた砲身へ。渡り板の岸側は v=379.8。
    for(const [u,v,lean] of [[137.2,379.8,-.2],[194.8,379.8,.3],[44,375.6,-.5],[252,377,.6]]){
      place("岸に埋めた係船砲身"+u,[taper(0,0,0,5,1.9,1.3,1,"charcoal"),
        rod(0,0,4,lean,0,6,1.8,"bronze"),taper(lean,0,6,1,1.1,.8,1,"charcoal")],u,v,1.45);
    }
    place("船尾着けのガフスクーナー",schooner(),166,459,2.4);
    place("帆柱作業場のトラスと削り台",mastShed(),330,356,1.66);
    place("斜路に引き上げる浮き材",[
      rod(-8,0,1.8,23,0,14.2,2,"tan"),rod(-4,-5,1.8,23,-5,14.4,2,"wood")
    ],330,435,1.17);
    place("皮を剝いた檣材の置き場",[
      box(-19,0,1,2,11,1.2,"umber"),box(18,0,1,2,11,1,"wood"),
      rod(-29,-7,4,27,-7,4,2.6,"wood"),rod(-32,0,4,30,0,4,2.7,"tan"),
      rod(-24,6,4,30,6,4,2.8,"tea"),rod(-28,3,8,27,3,8,2.4,"tan"),
      rod(-29,-4,8,31,-4,8,2.8,"tea"),rod(-21,-1,12,28,-1,12,2.4,"wood")
    ],403,308,1.57,-7);
    place("上屋脇の傾いたココヤシ",coconut(-8,2,39,[
      [28,1,-4,8,"moss"],[20,18,-8,7,"lime"],[-4,23,-6,8,"moss"],[-18,14,-7,4,"lime"],
      [-21,-3,-11,5,"moss"],[-10,-20,-4,9,"moss"],[13,-23,-2,8,"lime"],[8,4,13,10,"lime"]
    ]),440,393,1.48,-22);

    for(let i=0;i<7;i++){
      const v=292+i*32;
      place("旧帆縫い場の東柱"+(i+1),loftColumn(i,false),trench-56,v,1.46);
      place("旧帆縫い場の西柱"+(i+1),loftColumn(i,true),trench+56,v,1.46);
    }
    place("帆を運ぶ水路の青い短艇",cutter(),trench,508,1.5,18);
    place("船渠脇の大錨と鎖",gardenAnchor(),733,281,1.39,67);
    place("旧技師の家と赤煉瓦のタール庫",engineersHouse(),732,397,1.7,180);
    place("帆布の反物が並ぶ旧製材小屋",sawPit(),871,354,1.69,90);
    place("中庭へ伸びるヤシ",coconut(6,-4,35,[
      [-24,2,-9,4,"moss"],[-13,18,-1,10,"lime"],[4,27,-6,7,"moss"],[19,18,-8,7,"lime"],
      [20,-1,-4,8,"moss"],[13,-22,-6,7,"moss"],[-7,-21,-2,8,"lime"],[-16,-7,7,11,"moss"]
    ]),798,442,1.47,37);
    place("庭のブーゲンビリア",[
      rod(-10,2,1,7,-3,19,1.4,"umber"),oval(-17,1,6,10,6,6,"moss"),
      oval(-4,1,10,11,9,9,"lime"),oval(8,-1,15,11,7,9,"moss"),oval(20,-2,7,9,6,7,"moss"),
      oval(-12,6,10,6,4,3,"berry"),oval(4,6,15,6,4,4,"pink"),oval(9,1,22,6,5,3,"gum"),
      oval(18,5,11,5,3,3,"berry")
    ],716,317,1.28,90);

    // 沖の通船は張り出した船尾板と舳先を分け、艇首から小さな浮標に繋ぐ。
    const launch=[oval(0,0,3,26,9,4,"wood"),oval(0,0,6,27,10,3,"redTile"),
      oval(0,0,7,26,9,2,"tan"),oval(0,0,8,24,7,3,"void"),box(-22,0,6,1,6,3,"tea"),
      rod(24,0,7,28,0,9,2.1,"wood"),rod(28,0,9,34,11,2,.7,"iv"),
      oval(33,12,1.5,2,2,1.8,"sun"),box(-14,0,8,4,7,1,"iv"),
      box(2,0,7,2,8,.7,"tan"),box(14,0,7,2,7,.7,"tan"),
      rod(-13,-4,9,11,-4,9,.8,"iv"),rod(-12,4,9,10,4,9,.8,"tan")];
    place("赤い縁の通船と係留浮標",launch,474,714,1.87,58);
    place("湾口の係留環",["r 0 0 1.8 5 2 z iv",taper(0,0,0,5,4,3,1,"sun"),"r 0 0 6 2 1 y bronze"],284,730,1.47);
  }

  function southYard(place){
    boundary(place,[[75,-236],[105,-294],[323,-294],[476,-294],[510,south(510)]]);
    boundary(place,[[584,south(584)],[638.5,-359],[812,-359],[1032,-359],[1168,-237],[1168,-169]]);
    const veranda=[box(0,-3,11,22,10,11,"iv"),box(0,0,1,30,16,1,"stoneShade"),
      box(0,0,12,30,16,1,"wood"),box(0,0,24,31,17,1,"tan")];
    for(const x of [-28,-18,-6,6,18,28]){
      veranda.push(box(x,15,12,1,1,12,"iv"),rod(x,15,8,x+4,15,12,.7,"iv"));
      if(Math.abs(x)<22)for(const z of [6,18])veranda.push(box(x,7,z,3,1.2,4,"patina"));
    }
    for(const y of [-12,1])veranda.push(box(-28,y,12,1,1,12,"iv"),box(-22,y,18,1.3,2.4,3.6,"patina"));
    for(let k=0;k<10;k++)veranda.push(box(0,0,25+k,32-k*1.6,18-k*1.8,.6,k%3?"tea":"wood"));
    veranda.push(box(0,15,16,29,.8,.75,"iv"),box(-28,1,16,.8,14,.75,"iv"),
      box(0,8,6,3,1,5,"deep"),box(0,17,1,6,4,1,"tan"));
    place("三方に廊下を巡らせた旧事務官邸",veranda,218,-242,1.51,90);
    place("石塀に沿うパン窯と製パン所",bakery(),394,-266,1.55,90);
    place("二本の煙突を持つ鍛冶場",smithy(),746,-327,1.7,90);
    const stores=[box(0,0,2,31,14,2,"sandstoneGray"),box(0,0,11,31,14,8.7,"tea"),
      box(0,0,20,33,15,1,"umber"),box(-31,2,10,1,5,6,"deepTeal")];
    for(const x of [-21,0,21]){
      stores.push(box(x,14,9,5.7,1,7,"deepTeal"),box(x,15,9,.55,.6,7,"wood"),
        box(x,14,16,6.4,1,.8,"tan"),box(x,17,1,6,3,1,"sandstoneGray"));
    }
    for(let z=0;z<11;z++)stores.push(box(0,0,21+z,33-1.4*z,16-1.4*z,.6,z%4===0?"wood":"redTile"));
    place("樽を転がし込む技師の資材庫",stores,953,-328,1.63,90);
    place("鉄輪を締めた樽と巻材",[
      taper(-11,0,0,7,5,6,1,"tea"),taper(-11,0,7,6,6,5,1,"wood"),
      "r -11 0 3 5.6 .9 z bronze","r -11 0 11 5.3 .9 z bronze",
      taper(1,-5,0,6,5.6,6.3,1,"wood"),taper(1,-5,6,7,6.3,5.5,1,"tan"),
      "r 1 -5 10 6 .8 z bronze","r 1 -5 2 6 .8 z bronze",
      rod(9,6,4,20,6,4,4,"tea"),"r 12 6 4 4.2 .85 x charcoal","r 18 6 4 4.2 .85 x bronze"
    ],912,-239,1.6,96);
    place("坂道の横の扇葉ヤシ",[
      rod(0,0,1,2,2,26,3,"wood"),rod(2,2,16,2,2,28,3,"tea"),
      rod(2,0,26,-16,1,40,1.5,"moss"),rod(2,0,26,17,4,41,1.7,"moss"),
      oval(-17,2,40,10,4,8,"moss"),oval(18,4,41,10,5,9,"lime"),
      oval(4,-10,42,11,6,11,"moss"),oval(-6,11,36,12,6,7,"lime"),
      oval(6,9,34,11,7,8,"moss"),oval(-8,-5,46,6,7,9,"lime"),
      rod(-4,-2,4,-12,4,15,2,"tea"),oval(-15,4,16,11,8,8,"moss")
    ],537,-234,1.36,42);
    place("南壁の日陰のベンチ",[
      box(-14,0,3,2,4,3,"stoneShade"),box(14,0,3,2,4,3,"stoneShade"),box(0,0,6,18,5,.8,"wood"),
      box(0,-4,10,18,1,2.3,"tea"),oval(24,-4,5,8,7,5,"moss"),oval(29,-3,9,4,6,4,"red")
    ],687,-224,1.48,90);
    place("港の乾いた丘の古木",[
      rod(0,0,0,-4,2,17,3.8,"umber"),rod(-4,2,16,12,5,33,2.5,"wood"),
      rod(-4,2,12,-17,-3,22,2.7,"umber"),rod(-16,-3,22,-23,-3,32,1.6,"wood"),
      rod(-4,1,12,-7,-14,35,2.6,"wood"),rod(10,4,26,22,-5,28,2.3,"umber"),
      oval(-18,-2,33,15,14,8,"moss"),oval(-4,-15,39,16,12,8,"lime"),
      oval(17,-6,34,17,14,10,"moss"),oval(12,12,36,16,12,8,"lime"),
      oval(-6,12,31,14,15,9,"moss"),oval(2,1,42,18,14,7,"moss"),
      oval(-14,6,39,8,7,5,"lime"),oval(21,4,40,9,8,5,"lime")
    ],616,-253,1.75,33);
    place("鐘形の花が咲く石塀の庭",[
      oval(0,0,6,16,9,6,"moss"),oval(14,-4,10,12,8,10,"lime"),oval(-14,1,7,12,8,7,"moss"),
      oval(-20,1,11,6,4,4,"apr"),oval(-8,4,12,5,4,4,"red"),oval(17,-5,17,5,4,5,"apr"),
      oval(5,-1,13,6,6,4,"tea")
    ],292,-252,1.45,90);
  }

  function hillside(place){
    const rocks=[
      [403,-363,1.32,[[-19,6,4,16,13,9,"stoneShade"],[0,-5,7,17,16,12,"sandstoneGray"],[18,0,6,11,9,8,"tan"]]],
      [569,-451,1.61,[[-13,-5,5,19,11,9,"sandstoneGray"],[6,4,3,14,16,7,"stoneShade"],[12,1,13,11,13,8,"tan"],[23,9,5,8,7,5,"moss"]]],
      [753,-425,1.5,[[-12,3,6,17,16,10,"stoneShade"],[-8,-8,15,14,11,12,"sandstoneGray"],[18,3,8,16,12,11,"sandstoneGray"],[-8,16,5,12,10,7,"moss"]]],
      [921,-527,1.78,[[-19,7,5,13,13,8,"sandstoneGray"],[4,4,7,17,17,13,"tan"],[14,-8,16,16,13,12,"sandstoneGray"],[19,9,5,14,9,9,"stoneShade"]]],
      [821,-618,1.71,[[-14,-8,4,14,16,14,"tan"],[-16,3,7,17,15,11,"sandstoneGray"],[10,10,9,18,14,14,"stoneShade"],[15,-3,18,13,11,12,"sandstoneGray"]]]
    ];
    for(const [u,v,size,stones] of rocks){
      const ledge=stones.map(args=>oval(...args));
      ledge.push(rod(4,10,2,-1,13,16,1.6,"moss"),rod(6,11,1,13,10,13,1.9,"lime"));
      place("南丘の露頭"+u,ledge,u,v,size,14+u%59);
    }
    const boughs=[
      [315,-346,1.35,[[-13,2,16,13,8,8,"moss"],[4,-6,19,13,10,10,"moss"],[14,5,13,12,10,8,"lime"]]],
      [480,-380,1.66,[[-18,7,18,14,10,9,"moss"],[-6,-6,27,12,13,8,"lime"],[11,-2,21,13,13,13,"moss"],[24,7,14,9,11,8,"moss"]]],
      [680,-407,1.57,[[-15,-3,14,15,12,8,"moss"],[0,8,23,14,14,12,"moss"],[12,-8,30,14,12,9,"lime"],[20,6,20,14,9,11,"moss"]]],
      [718,-562,1.95,[[-22,-2,20,12,9,8,"lime"],[-16,8,29,16,11,10,"moss"],[-3,-10,37,17,14,12,"moss"],[14,0,36,14,13,10,"lime"],[22,2,22,12,12,12,"moss"]]],
      [850,-456,1.8,[[-20,8,18,13,13,12,"moss"],[-9,-4,25,14,15,12,"lime"],[11,6,24,14,13,10,"moss"],[21,-8,17,10,11,10,"moss"]]],
      [998,-415,1.49,[[-16,8,14,16,8,8,"moss"],[2,3,16,15,13,11,"moss"],[14,-4,21,13,13,13,"lime"]]]
    ];
    for(const [u,v,size,tufts] of boughs){
      const p=[rod(0,0,0,-1,0,10,3,"wood")];
      for(const [x,y,z,rx,ry,rz,tint] of tufts)p.push(rod(-1,0,8,x,y,z,1.65,"umber"),oval(x,y,z,rx,ry,rz,tint));
      place("岩の間の乾燥林"+u,p,u,v,size,u%37);
    }
    place("石塀に沿うアガベの葉",[
      rod(-12,0,2,-24,0,16,2.3,"moss"),rod(-12,0,2,-10,4,23,2.8,"lime"),
      rod(-12,0,2,0,1,19,2.7,"moss"),rod(-12,0,2,-18,-10,18,2.2,"patina"),
      rod(13,-5,1,8,-13,10,2.7,"moss"),rod(13,-5,2,17,5,17,2,"lime"),
      rod(13,-5,2,27,-6,14,2.2,"patina"),oval(0,1,4,19,8,5,"moss")
    ],906,-389,1.46,105);
    place("作業場西の海辺の木",[
      rod(0,0,0,4,2,17,3.2,"umber"),rod(4,2,14,22,4,22,2.5,"wood"),
      rod(4,2,15,-18,-2,27,2.3,"wood"),rod(0,1,13,-6,11,23,2.6,"tea"),
      oval(-17,0,29,15,13,11,"moss"),oval(18,2,24,15,13,10,"moss"),
      oval(-1,8,26,16,13,10,"lime"),oval(3,-8,34,17,15,10,"moss"),
      oval(-10,-3,37,10,9,7,"lime"),oval(18,2,31,10,7,7,"lime")
    ],1010,334,1.59,113);
  }

  function westGate(place){
    // 西壁の切れ目。南が警備所、北が門衛詰所で、間口の中央に艦鐘が下がる。
    const gate=[box(0,0,20,31,2,1.6,"umber"),box(0,0,22,31.6,2.6,.8,"tan"),
      rod(-7,0,22,-7,0,32,1.2,"wood"),rod(7,0,22,7,0,32,1.2,"wood"),
      rod(-8,0,32,8,0,32,1.3,"umber"),rod(0,0,32,0,0,29,1,"bronze"),
      taper(0,0,25,5,4,2,1,"gold"),taper(0,0,24,1.3,4.8,4,1,"tea"),oval(0,0,23.4,1.1,1.2,1.4,"bronze")];
    for(const x of [-28,28]){
      gate.push(box(x,0,2,4,4,2,"sandstoneGray"),box(x,0,12,3.5,3.5,9,"tan"),
        box(x,0,18,4.1,4.1,1,"iv"),box(x,0,22.5,4.3,4.3,1,"iv"),
        box(x,-10,9,1,6,8,"patina"),box(x,-10,4,1.4,6,.8,"umber"),
        box(x,-10,14,1.4,6,.8,"umber"),rod(x,-15,4,x,-5,14,1,"wood"));
    }
    place("艦鐘を掲げた造船所の西門",gate,1168,0,1.96);
    const guard=[box(0,0,2,31,13,2,"sandstoneGray"),box(0,0,10,31,13,8,"tea"),
      box(0,0,18,33,15,.9,"umber"),box(5,13,7,4,1,7,"deep"),
      box(-31,1,8,1,4,6,"patina"),box(-31,1,15,1.5,6,1,"tan"),
      box(5,-13,8,4,1,7,"deep"),box(5,-16,1,5,3,1,"sandstoneGray")];
    for(const x of [-23,-11,20])for(const sign of [-1,1])
      guard.push(box(x,sign*13,10,3.3,1,4,"iv"),box(x,sign*14,10,2.4,.8,3,"patina"));
    for(let i=0;i<13;i++)guard.push(box(0,0,19+i,33-i*1.2,16-i*1.2,.65,i%4===0?"stoneShade":"sandstoneGray"));
    place("西門南側の警備所",guard,1168,-116,1.71);
    const lodge=[box(0,0,1,32,15,1,"stoneShade"),box(0,0,10,31,14,8.5,"tan"),
      box(0,0,18.5,32,15,1,"clay"),box(-10,14,8,4,1,7,"wood"),box(-10,15,7,3,.6,6,"deepTeal"),
      box(-10,17,1,5,2,1,"sandstoneGray"),box(0,0,20,33,16,.8,"umber")];
    for(const x of [-23,4,19])lodge.push(box(x,14,10,3.7,1,4,"tea"),box(x,15,10,2.6,.85,3,"deepTeal"),
      box(x,15,14,4,1,.8,"iv"),box(x,-14,9,3,1,4,"patina"));
    for(const y of [-7,6])lodge.push(box(-31,y,10,1.2,2.5,4.3,"redTile"),box(-32,y,10,.6,1.4,3,"patina"));
    for(let i=0;i<10;i++)lodge.push(box(0,0,21+i,33-i*1.55,16-i*1.54,.65,i%4===1?"tea":"redTile"));
    place("赤と黄の煉瓦を積んだ門衛詰所",lodge,1168,116,1.74);
    boundary(place,[[1168,170],[1204,223],[1212,356]]);
    boundary(place,[[1212,356],[1256,460]]);

    // 船底の竜骨を二つの受けに載せ、中央から両端に向かって肋材の張りを減らす。
    const stocks=[rod(-27,-8,1.6,27,-8,1.6,1.8,"wood"),rod(-27,8,1.6,27,8,1.6,1.8,"wood"),
      box(-18,0,4,2.5,12,1.5,"umber"),box(16,0,4,2.5,12,1.5,"umber"),
      rod(-25,0,7,22,0,7,1.7,"tan"),rod(-25,0,7,-31,0,19,1.5,"tea"),
      box(23,0,13,1.3,6,6,"wood")];
    for(const side of [-1,1]){
      for(const [x,b] of [[-21,5],[-13,9],[-4,11],[5,11],[13,9],[20,7]]){
        stocks.push(rod(x,0,7,x,side*(b-1),11,1.15,"tea"),rod(x,side*(b-1),11,x,side*b,18,1.22,"tan"));
      }
      stocks.push(rod(-31,0,19,-13,9*side,18,1.2,"umber"),rod(-13,9*side,18,4,11*side,18,1.1,"wood"),
        rod(4,11*side,18,23,6*side,18,1.2,"umber"),rod(-18,10*side,4,-15,9*side,13,1.2,"wood"),
        rod(16,10*side,4,13,9*side,13,1.3,"wood"));
    }
    place("作業台で肋材を組んだ短艇",stocks,1115,269,1.74,90);
    place("舟の脇の帆布と索具",[
      box(0,0,1,16,10,1,"wood"),rod(-12,-5,4,12,-5,4,2.5,"iv"),
      rod(-10,1,4,12,1,4,2.7,"iv"),rod(-12,-2,8,11,-2,8,2.6,"foam"),
      rod(6,-6,10,6,3,10,.9,"tea"),"r -10 6 4 4 1.4 z tan","r -10 6 6 3 .85 z tea",
      box(12,7,6,5,3,4,"tea"),box(12,7,11,6,3,.8,"wood")
    ],1039,212,1.47,77);
    place("門衛詰所の花垣",[
      oval(-20,0,7,11,6,7,"moss"),oval(-3,-2,10,14,9,10,"lime"),oval(14,2,9,11,8,9,"moss"),
      oval(24,1,6,8,5,6,"moss"),oval(-16,4,11,6,4,3,"berry"),oval(-4,1,17,6,5,4,"apr"),
      oval(8,5,13,5,3,3,"red"),oval(21,4,11,4,4,3,"apr")
    ],1210,130,1.37,0);
  }


  // 港内の緩いうねりが交わったときだけ、岸壁と船体を避けた水面に短い反射をつける。
  function ripples(ground){
    const frames=new WeakMap();
    return function paintMotion(ctx,view,seconds){
      if(seconds==null)return;
      const mask=ground.waterMask(ctx,view),dot=fieldSeaPixel(view,mask);
      if(!frames.has(view)){
        const glints=[],step=3.5*view.scale;
        for(let j=0;j*step<view.height;j++)for(let i=0;i*step<view.width;i++){
          const x=(Math.round(i*step)+Math.round((i+1)*step))>>1;
          const y=(Math.round(j*step)+Math.round((j+1)*step))>>1;
          if(mask[y*view.width+x]&&hash(i>>2,j)>.37){
            glints.push([x,y,j*1.44+i*.082+noise(i/21,j/7)*5,i*.38-j*.69,hash(i>>3,j)]);
          }
        }
        frames.set(view,glints);
      }
      ctx.save();
      for(const [x,y,a,b,p] of frames.get(view)){
        const crest=Math.sin(a+seconds*(1.33+p*.43))+.55*Math.sin(b+seconds*.94);
        if(crest>1.31)ctx.fillStyle="rgba(220,255,234,.65)";
        else if(crest>1.04)ctx.fillStyle="rgba(131,231,220,.45)";
        else if(crest< -1.24)ctx.fillStyle="rgba(24,99,121,.32)";
        else continue;
        dot(ctx,x,y);
      }
      ctx.restore();
    };
  }

  const fort=copperStore();
  registerRegionalField(withJapanFortEntrance({
    country:"latam",id:21,place:"アンティグア・バーブーダ",
    name:"ネルソンズ・ドックヤードの帆船と石柱",
    site:"アンティグア島イングリッシュ・ハーバー、ネルソンズ・ドックヤード",
    landmark:"旧銅板・木材倉庫の西口",
    description:"青い鎧戸の倉庫の先で、帆船が石の岸壁に船尾を寄せています。三つの巻き揚げ機は、船を傾けて船底を手入れするためのものです。丸い石柱の間には、帆を小舟で運び、頭上の作業場につり上げた水路が残ります。",
    sources:[
      ["ユネスコ世界遺産センター｜入り組んだ内湾と高台、雨戸とベランダ","https://whc.unesco.org/en/list/1499"],
      ["国立公園局・世界遺産推薦書｜倉庫、作業場、柱列、巻揚げ機の構造と各棟の測量位置","https://www.nationalparksantigua.com/wp-content/uploads/2024/04/dockyard-whs-dossier.pdf#page=51"],
      ["国立公園局・新旧写真の解説｜銅板・木材倉庫の東西の戸とパン焼き場の向き","https://www.nationalparksantigua.com/heritage/then-and-now/"],
      ["Copper and Lumber Store Hotel｜倉庫の木組みと修復時に開いた中庭","https://www.copperandlumberhotel.com/history/"],
      ["Pointe Xpress 2021年6月28日号｜石工の修復箇所と鎧戸の色","https://pointville.ag/wp-content/uploads/2021/06/28-JUNE-2021-Xpress-Issue-247.pdf#page=1"],
      ["Oyster・現地宿泊取材｜建物を結ぶ道、中庭のアーチと砲身","https://www.oyster.com/english-harbour/hotels/the-copper-and-lumber-store-hotel/"],
      ["グリニッジ王立博物館 P90382｜対岸から西を向いた埠頭と倉庫","https://www.rmg.co.uk/collections/objects/rmgc-object-1141341"],
      ["グリニッジ王立博物館 P90361｜横棒の付いた巻揚げ機と砲身の係船柱","https://www.rmg.co.uk/collections/objects/rmgc-object-1141320"],
      ["グリニッジ王立博物館 P90366｜岸壁の大錨と船大工の建物、二列の柱","https://www.rmg.co.uk/collections/objects/rmgc-object-1141325"],
      ["Paradise Islands・船庫写真の解説｜船渠と帆縫い場の上下関係","https://www.paradise-islands.org/antigua-nelsons-dockyard/boat-house.htm"],
      ["Mark Summerfield・港内取材 1｜石柱の保護蓋と提督亭の庭","https://msummerfieldimages.com/nelsons-dockyard-english-harbour-antigua/"],
      ["Mark Summerfield・港内取材 2｜舷を傾ける綱と砲、煉瓦の質感","https://msummerfieldimages.com/nelsons-dockyard-english-harbour-antigua-part-2/"],
      ["Oyster Marine・Tim Wright 空撮の解説｜倉庫と宿舎、事務所の並び","https://www.paradise-islands.org/antigua-nelsons-dockyard/aerial-photograph.htm"],
      ["Clarence House 保存計画｜対岸の位置と港の衛星図","https://cocah.net/wp-content/uploads/2025/08/Clarence-House-Conservation-Plan-Gordon-Productions.pdf#page=7"],
      ["アンティグア・バーブーダ海事協会｜2017年のクラシック帆船と帆装の種類","https://abyma.ag/30th-antigua-classics-regatta-held-unesco-world-heritage-site-nelsons-dockyard/amp/"],
      ["Sampson Boat Co・2017年大会航海記｜古い岸壁への船尾着け","https://sampsonboat.co.uk/blog/antigua-classic-yacht-regatta-2017"],
      ["All At Sea Caribbean 2012年9月号｜前庭の木陰と砲車、製材小屋の転用","https://allatsea.s3-accelerate.amazonaws.com/2012/09/all-at-sea-caribbean-sept-2012.pdf#page=66"],
      ["Star Clippers・港の風景｜岸壁天端と浅瀬、湾に傾くヤシ","https://media.starclippers.com/brochures/24-26/24-26-EN-eu.pdf#page=22"],
      ["国立公園局・陸域の地誌｜火山岩、砂の多い土、湾岸の植生","https://www.nationalparksantigua.com/land/"],
      ["アンティグア・バーブーダ歴史考古学会 148号｜1959年の作業場と背後の丘","https://antiguamuseums.net/wp-content/uploads/2013/03/HAS-NEWSLETTER-1ST-QUARTER-2020-PUB-1.pdf#page=10"],
      ["アンティグア・バーブーダ政府 ONAO｜石積みの埠頭の建設と修復","https://onao.gov.ag/restoration-of-nelsons-dockyard-seawall/"],
      ["Uncommon Caribbean・正門の艦鐘｜入場口に掲げた HMS Tartar の鐘","https://www.uncommoncaribbean.com/antigua/uncommon-attraction-hms-tartar-bell-atop-nelsons-dockyard-antigua/"]
    ],
    terrain,fort,fortScale,
    build(art,{renderer,model,sceneryFrame,stamp}){
      const ground=terrain.build(renderer,art.camera);
      const scene=createFieldScenery(ground,sceneryFrame,terrain.color,art.camera.pitch);
      model("fort",fort);
      const place=(label,parts,u,v,size,turn=0)=>{
        model(label,parts);
        scene.place(label,u,v,size,heading+turn);
      };
      northWharf(place);
      southYard(place);
      westGate(place);
      hillside(place);
      return {...scene,terrain:ground,name:this.name,description:this.description,hasMotion:true,
        paintMotion:ripples(ground),
        drawEnemyFort(ctx,x,y,scale){stamp(ctx,"fort",x,y,scale*fortScale);}
      };
    }
  },26*fortScale));
})();
