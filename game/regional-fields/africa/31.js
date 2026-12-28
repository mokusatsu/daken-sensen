"use strict";

(() => {
  const {box,oval,rod,taper}=fieldShapes;
  const heading=battleArt.camera.heading;

  // 風食で細くなった首の上に大きな砂岩塊が残る。
  function pedestal(){
    const p=[
      oval(-4,-9,3,31,22,4,"tea"),taper(-4,-10,3,15,25,12,.8,"clay"),
      oval(-5,-11,15,16,12,5,"tea"),taper(-6,-11,15,16,11,8,.88,"clay"),
      oval(-4,-11,30,15,13,4,"tea"),oval(-2,-10,35,28,20,6,"tea"),
      oval(-1,-9,43,36,26,12,"clay"),oval(5,-7,50,31,22,9,"clay"),
      oval(-10,-13,54,21,16,6,"tan"),oval(15,-7,54,16,14,5,"tan"),
      oval(-27,-9,42,13,16,9,"clay"),oval(26,0,43,13,15,10,"clay"),
      oval(-26,-18,6,14,11,8,"tan"),oval(24,-13,5,10,11,6,"clay"),
    ];
    return p;
  }
  function ennediCamp(){
    // 中央の一本柱と片方の高い張り綱から、砂に打った杭まで布を引く。
    const p=[oval(0,0,2,34,22,2,"tea"),box(0,14,3,10,14,1,"clay"),
      rod(0,-6,0,0,-6,47,2,"wood"),oval(0,-6,47,3,3,2,"tea"),
      rod(-28,-16,1,-28,-16,30,2,"wood"),rod(-28,-16,30,-41,-30,1,1,"wood"),
      rod(27,8,1,27,8,22,2,"wood"),rod(27,8,22,41,19,1,1,"wood"),
      rod(-26,14,1,-26,14,21,1.5,"wood"),rod(-26,14,21,-39,23,1,1,"wood"),
      oval(-23,20,7,7,7,8,"clay"),oval(-23,20,15,4,4,2,"wood"),
      oval(23,19,6,9,7,6,"tea"),oval(21,19,14,7,6,5,"tan"),oval(31,17,6,5,5,7,"clay"),oval(31,17,13,3,3,2,"wood"),box(0,2,14,12,2,11,"deep"),rod(-4,16,31,-36,32,1,1,"wood"),
      oval(-14,-3,7,8,8,5,"tan"),oval(-16,-1,14,8,7,4,"iv")];
    for(let i=0;i<96;i++){
      const a=i*Math.PI/48,dx=Math.cos(a),dy=Math.sin(a);
      const x=dx*(33+4*dy),y=-6+dy*26,z=dy<0?5+20*dx*dx-6*dx:20+5*dy+2*dx;
      const cloth=i<13||i>85?"clay":i<17||i>79?"iv":i<28||i>60?"tea":i<34?"tan":i<38?"iv":"clay";
      rodPanel(0,-6,46,x*.47,-6+dy*12,z*.68+13);
      rodPanel(x*.47,-6+dy*12,z*.68+13,x,y,z);
      function rodPanel(...points){p.push(rod(...points,1.6,cloth));}
    }
    return p;
  }
  const needle=[
    oval(0,0,4,20,16,5,"slate"),taper(0,0,6,57,15,4,1,"tea"),
    taper(2,-1,60,18,5,1,1,"tan"),oval(-12,4,12,11,10,8,"tea"),
    oval(13,-3,9,10,9,6,"slate")
  ];
  const shelter=[
    oval(0,0,5,27,20,5,"tea"),oval(-10,5,13,22,12,15,"tea"),
    oval(9,-3,12,15,15,12,"slate"),taper(-8,6,18,21,18,8,1.05,"tea"),
    oval(-8,15,16,15,2,10,"ink"),oval(-8,19,7,20,5,3,"tan"),
    rod(-25,-7,6,-29,-7,34,3,"slate"),oval(-29,-7,34,11,11,7,"tea"),
    oval(-8,14,23,4,1,5,"red"),oval(3,14,20,3,1,4,"tan"),oval(15,7,27,8,7,5,"slate")
  ];
  const palm=[
    rod(0,0,0,3,0,38,2.8,"wood"),rod(3,0,24,-6,4,46,2,"wood"),
    rod(3,0,25,13,-3,43,2,"wood")
  ];
  for(let i=0;i<10;i++){
    const a=i*Math.PI*2/10,rx=Math.cos(a),ry=Math.sin(a),z=45+(i%3)*2;
    palm.push(rod(4,0,39,4+rx*14,ry*13,z,2.2,i%2?"moss":"lime"),rod(4+rx*14,ry*13,z,4+rx*28,ry*24,z-8,1.4,i%3?"moss":"lime"));
  }
  const thorn=[
    rod(0,0,1,-3,1,19,1.6,"wood"),rod(-2,1,10,-15,4,18,1,"wood"),rod(-2,1,12,13,-5,21,1,"wood"),
    oval(-14,4,19,15,11,7,"moss"),oval(13,-4,22,16,12,8,"tea"),oval(0,1,28,18,14,8,"lime")
  ];

  const camel=[oval(0,0,17,16,7,7,"tan"),oval(-1,0,23,9,7,8,"tan"),
    rod(-12,0,16,-20,0,22,4,"tan"),rod(-20,0,22,-22,0,32,3,"tan"),
    oval(-24,0,33,6,4,4,"tan"),oval(-28,0,31,4,3,2,"wood"),rod(15,0,17,19,0,9,1,"tea"),
    box(5,0,22,7,9,4,"red"),box(6,0,26,7,10,1,"gold")];
  for(const side of [-1,1]){
    camel.push(rod(-11,4*side,16,-11+side*3,5*side,1,1.8,"tea"),rod(11,side*4,17,9-side*3,side*4,1,2,"tan"));
  }
  const caprock=[oval(0,0,6,31,21,6,"tea"),oval(-6,4,13,19,13,10,"clay"),oval(-4,4,23,25,17,5,"tan"),
    oval(14,-4,10,10,9,8,"tea"),oval(-12,4,28,14,13,3,"tea")];
  const erodedShelf=[
    oval(0,0,4,37,24,5,"slate"),oval(-20,4,10,24,16,9,"tea"),oval(18,-5,9,29,14,10,"tan"),
    oval(5,7,17,17,13,8,"tea"),rod(-31,-12,5,24,-12,6,1.4,"slate"),rod(-18,15,11,25,15,12,1.2,"tea"),
    oval(-4,-13,16,8,5,4,"clay"),oval(16,7,19,6,6,5,"slate")
  ];
  const camp=[
    box(0,0,3,18,14,3,"clay"),taper(0,0,4,18,17,1,1,"iv"),box(0,12,6,6,1,6,"deep"),
    rod(-19,-9,2,-27,-17,2,1,"wood"),box(-27,-17,3,7,6,2,"tea"),oval(19,6,4,7,6,4,"red")
  ];

  const colors={
    sand:"#d4a361",dune:"#e1bd78",track:"#b76f44",wash:"#d59056",stone:"#8d6650",cliff:"#714e43",shade:"#4f4d47",
    scrub:"#838a4d",reeds:"#879447",water:"#3b8994",pool:"#75b5ae",rim:"#b87a50"
  };
  const {noise}=createFieldTerrainGrid();
  const wet=new Set(["water","pool"]);
  function sample(u,v){
    const grain=noise(u/17,v/21),wide=noise(u/121,v/96);
    const pool=Math.pow((u-990)/161,2)+Math.pow((v+352-29*Math.sin(u/53))/100,2)+.26*(grain-.5);
    // 斜めに横切る涸れ川。狭い岩の間から扇状に広がり、砂州で分かれた筋が合流する。
    const along=(v+310)/680;
    const axis=310+.53*(v+310)+52*Math.sin(v/85)+24*Math.sin(v/34);
    const bed=u-axis+22*(grain-.5),spread=69+152*Math.max(0,along)+42*wide;
    const braid=Math.min(Math.abs(bed-spread*.51*Math.sin(v/84)),Math.abs(bed+spread*.68*Math.sin(v/99+.47)),Math.abs(bed-.47*spread-30*Math.cos(v/43)));
    const caravan=Math.abs(v-386+.82*(u-134)-23*Math.sin(u/59));
    const spur=Math.abs(v-.42*u-17*Math.cos(u/43));
    const north=-v-(238+72*Math.sin((u+46)/89)+31*Math.cos(u/41));
    const south=v-(327+81*Math.sin((u-172)/129)-36*Math.cos(u/47));
    const west=-u-(91+44*Math.sin((v+118)/73));
    const east=u-(1163+51*Math.cos((v-52)/84));
    const shelf=Math.max(0,1-Math.hypot((u-105)/214,(v-393)/128));
    const edge=Math.max(north,south,west,east)+44*(grain-.5)+70*(wide-.5);
    let z=0,material=grain>.62?"dune":"sand";
    if(pool<1){
      material=pool<.73?"water":"pool";
    } else if(pool<1.32){
      material=pool<1.08?"rim":grain>.48?"reeds":"scrub";
    } else if(caravan<11&&u>111&&u<978||spur<9&&u>-80&&u<420){
      material=Math.abs(bed)<spread&&braid<25?"wash":grain>.74?"rim":"track";
    } else if(Math.abs(bed)<spread&&v>-335&&v<465){
      const gravel=noise(u/9,v/11),cut=braid+27*(grain-.46)+33*(wide-.55);
      material=cut<9&&gravel>.78?"stone":cut<16&&gravel>.48?"rim":cut<33+12*grain?"wash":gravel>.78?"sand":"dune";
      if(Math.abs(bed)>spread*.82&&grain>.45)material=gravel>.61?"wash":"sand";
    } else if(edge>0 || shelf>.24){
      z=Math.floor((Math.max(edge,0)+wide*44+shelf*46)*Math.min(1,(pool-1.32)*1.45)/44)*10.5;
      material=shelf>.52?"stone":edge<38?"stone":edge%116<17?"rim":wide>.42?"cliff":"shade";
    } else if(Math.abs(v+194+55*Math.sin((u-730)/90))<17 && u>721){
      material="track";
    } else if(grain>.8){
      material="wash";
    }
    if(v>288&&edge>0&&shelf<.24)z+=Math.floor(noise(u/46,v/45)*6)*3.5;
    if(u>0 && u<1100 && v>-224 && v<276){
      z=0;
      if(["cliff","shade"].includes(material)||material==="stone"&&Math.abs(bed)>=spread)material=grain>.56?"dune":"sand";
    }
    return {z,material};
  }
  const terrain={
    base:"land",color:colors.sand,colors,features:[],
    walkableMaterials:new Set(["sand","dune","track","wash","stone","rim","scrub","reeds"]),
    sample,
    build(renderer,camera){return bakeRegionalSurface(renderer,camera,this,400,17,[.72,.84,.93,1,1.08,1.17,1.27],wet,"water");}
  };

  registerRegionalField(withJapanFortEntrance({
    country:"africa",id:31,key:"chad",place:"チャド",
    name:"エネディ山地、きのこ岩とアルシェイのグエルタ",
    site:"チャド北東部エネディ山地、砂岩の峡谷とグエルタ・ダルシェイ周辺",
    landmark:"隊商の縞天幕と峡谷のきのこ岩、岩絵のある岩陰、ヤシに囲まれたグエルタ",
    description:"乾いた谷の岩壁に囲まれ、水がたまった場所をグエルタと呼ぶ。暑い砂漠を歩いてきたラクダの大切な水飲み場だ。",
    sources:[
      ["チャド政府｜エネディのきのこ岩と砂岩の下の野営","https://journalofficiel.td/storage/v1/object/public/archiva/publications/rapports/2026/11/1795992441296-hnc45wd2wr.pdf#page=33"],
      ["UNESCO｜水と風が刻んだ峡谷、アーチ、岩柱、岩絵","https://whc.unesco.org/en/list/1475/"],
      ["UNESCO評価資料｜エネディ山地のグエルタとアルシェイのワニ","https://whc.unesco.org/document/152762#page=3"],
      ["African Parks｜エネディの岩壁、アーチ、砂岩迷路と水場","https://www.africanparks.org/the-parks/ennedi"],
      ["OpenStreetMap｜グエルタ・ダルシェイ周辺","https://www.openstreetmap.org/#map=10/16.893/21.847"]
    ],
    terrain,fort:ennediCamp(),fortScale:1.52,
    build(art,{renderer,model,stamp,sceneryFrame}){
      const ground=terrain.build(renderer,art.camera),scene=createFieldScenery(ground,sceneryFrame,colors.sand,art.camera.pitch);
      const place=(name,parts,spots)=>{
        model(name,parts);
        for(const [u,v,k,a=0] of spots)scene.place(name,u,v,k,heading+a);
      };
      const fort=ennediCamp();
      model("ennedi-camp",fort);
      place("砂岩の岩柱",needle,[[-86,-279,1.42,18],[88,-445,1.56,57],[352,-477,1.37,12],[710,-456,1.48,76],[1167,-184,1.44,61],[1111,339,1.38,146],[-132,554,1.41,22]]);
      place("岩絵の岩陰",shelter,[[253,-350,1.47,79],[555,-453,1.37,95],[288,515,1.34,-69]]);
      place("浸食された岩棚",erodedShelf,[[-13,370,1.5,-27],[158,437,1.42,17],[-74,516,1.32,-39]]);
      place("水場のヤシ",palm,[[805,-347,1.4,22],[832,-457,1.29,-14],[1169,-383,1.38,31],[1199,-289,1.24,-38]]);
      place("岩陰の低木",thorn,[[-58,-355,1.3,14],[22,-454,1.4,48],[178,-498,1.22,20],[440,-519,1.3,72],[660,-500,1.43,44],[1172,-74,1.36,122],[1218,123,1.35,108],[1078,408,1.45,52],[883,529,1.27,24],[642,595,1.4,73],[338,620,1.29,17],[55,559,1.32,54],[-95,342,1.36,25]]);
      place("隊商のラクダ",camel,[[180,303,1.33,86],[257,325,1.44,94],[344,346,1.35,82],[668,-303,1.24,41]]);
      place("風食の大岩",pedestal(),[[435,-332,1.39,39]]);
      place("きのこ岩",caprock,[[40,543,1.41,12],[195,591,1.57,80],[427,518,1.46,43],[617,470,1.52,35],[717,511,1.24,119],[1031,385,1.31,74],[516,-367,1.26,143]]);
      place("峡谷の野営",camp,[[741,-359,1.23,98],[779,-431,1.12,69]]);
      return {...scene,terrain:ground,name:this.name,description:this.description,hasMotion:true,
        paintMotion(ctx,view,time){
          if(time===null)return;
          const mask=ground.waterMask(ctx,view),w=view.width;
          const dot=fieldSeaPixel(view,mask);
          ctx.save();
          // 水場の見えている範囲の内側で、湧き出す水から楕円の波紋が広がる。
          let sx=0,sy=0,count=0;
          for(let i=0;i<mask.length;i+=4)if(mask[i]){sx+=i%w;sy+=Math.floor(i/w);count++;}
          const cx=sx/(count||1),cy=sy/(count||1),unit=w/880;
          for(let y=0;y<view.height;y++)for(let x=0;x<w;x++){
            if(!mask[y*w+x])continue;
            const dx=(x-cx)/unit,dy=(y-cy)/unit;
            const radius=Math.sqrt(dx*dx+dy*dy*3.6)+1.4*Math.sin(dx*.17+time*2);
            const phase=((time*23-radius)%54+54)%54;
            const fade=Math.max(0,1-radius/108);
            const glint=.76+.22*Math.sin(dx*.13+dy*.27+time*2);
            if(phase<4||phase>10&&phase<12){
              ctx.fillStyle="#e1f9de";ctx.globalAlpha=glint*fade*(phase<4?.82:.48);
            }else if(phase<9){
              ctx.fillStyle="#185359";ctx.globalAlpha=.46*fade;
            }else continue;
            dot(ctx,x,y);
          }
          ctx.restore();
        },
        drawEnemyFort(ctx,x,y,scale){stamp(ctx,"ennedi-camp",x,y,scale*1.52);}
      };
    }
  },55));
})();
