"use strict";

(() => {
  // 橋詰では川幅が締まり、下流の外岸が左へ張り出す。幅は両岸それぞれで変わる。
  const yaw=battleArt.camera.heading*Math.PI/180, sin=Math.sin(yaw), cos=Math.cos(yaw);
  const atBank=([u,v,...rest])=>[-(u-500)*sin-v*cos,(u-500)*cos-v*sin,...rest];
  const approach=points=>points.map(atBank);
  const river=approach([[218,890,92,50],[233,760,87,97],[175,623,63,100],[184,524,87,69],
    [128,452,66,48],[101,386,56,77],[65,322,48,41],[16,267,37,31],[-8,199,28,28],
    [-1,112,24,26],[10,57,23,23],[17,0,23,23],[6,-67,22,27],[-7,-137,34,28],
    [-20,-213,31,35],[10,-295,42,56],[56,-386,47,84],[147,-464,71,80],[242,-601,84,65]]);
  const shoreline=(side,factor)=>river.map(([x,y,w,d],i)=>{
    const p=river[Math.max(0,i-1)],q=river[Math.min(river.length-1,i+1)];
    const dx=q[0]-p[0],dy=q[1]-p[1],radius=(side===1?w:d)*side*factor/Math.hypot(dx,dy);
    return [x-dy*radius,y+dx*radius];
  });
  const stonesEdge=[...shoreline(1,1.38),...shoreline(-1,1.38).reverse()];
  function dryBank([x,y]) {
    let inside=false;
    for(let i=0,j=stonesEdge.length-1;i<stonesEdge.length;j=i++) {
      const [ax,ay]=stonesEdge[i],[bx,by]=stonesEdge[j];
      if((ay>y)!==(by>y) && x<(bx-ax)*(y-ay)/(by-ay)+ax) inside=!inside;
    }
    const u=500-x*sin+y*cos,v=-x*cos-y*sin;
    return !inside && (u<34 || u>1060 || v < -215 || v>286);
  }
  const watercourse=(material,level,factor)=>({shape:"area",points:[...shoreline(1,factor),...shoreline(-1,factor).reverse()],material,level,edge:5});
  const channel=(material,level,width,points=river)=>({shape:"line",points,material,level,width,edge:6});
  const forestEdge=[[-610,495],[-440,408],[-354,317],[-276,263],[-187,309],[-101,394],[28,425],[107,473],[219,481],[310,557],[463,575],[686,695]];
  const treeRibbon=(points,spread,seed)=>points.slice(1).flatMap(([x,y],i)=>{
    const [px,py]=points[i],count=Math.ceil(Math.hypot(x-px,y-py)/32);
    return Array.from({length:count},(_,j)=>{
      const t=(j+.3)/count,k=seed+13*i+j,across=Math.sin(k*2.13)*spread;
      return [px+(x-px)*t+Math.cos(k*3.21)*15,py+(y-py)*t+across,.78+((k*7)%17)/27,k*41%180];
    }).filter(dryBank);
  });
  const canopy=(base,light)=>["l 0 0 0 -2 1 13 1.8 tea","l 0 0 8 5 1 14 1.1 tea",
    "e -3 2 16 8 7 8 "+base,"e 4 -1 18 7 8 8 "+base,"e -1 0 24 6.5 6 5 "+light];
  const roof=Array.from({length:8},(_,z)=>`b 0 0 ${22+z} ${12-z*1.4} 32 .8 .3 ${z===0?"wood":"red"}`);
  const sideTruss=[-10,10].flatMap(x=>[
    `b ${x} 0 8 1.15 30 4 .25 wood`,`b ${x} 0 21 1.2 31 1.5 .25 tea`,
    ...[-27,-17,-7,3,13,23].map(y=>`l ${x} ${y} 11 ${x} ${y+8} 21 1.2 tea`),
    ...[-28,-14,0,14,28].map(y=>`l ${x} ${y} 4 ${x} ${y} 21 1 wood`),
  ]);
  registerRegionalField({
    country:"usa",id:33,key:"new-hampshire",place:"ニューハンプシャー州",name:"スウィフト川の屋根付き橋",
    site:"オールバニ、カンカマガス街道からスウィフト川を渡る道",
    build(art,kit) {
      const field=buildJapanField(art,kit,this), stamp=field.drawEnemyFort;
      // 橋の前端が出撃口。橋中央と川は出撃口から59単位奥に置く。
      field.drawEnemyFort=(ctx,x,y,scale)=>stamp(ctx,x+59*sin*scale,y-59*cos*art.camera.pitch*scale,scale);
      return field;
    },
    landmark:"オールバニ屋根付き橋",
    description:"岩の多い流れを、赤褐色の屋根と木組みを持つ細長い橋が渡る。川が広がる内岸には砂利州ができ、外岸の森から山道が橋口へ下りる。",
    sources:[["ニューハンプシャー州・オールバニ橋の構造と沿革","https://mm.nh.gov/files/uploads/dhr/documents/nh-covered-bridges.pdf#page=47"],
      ["州運輸局・スウィフト川に架かる橋の寸法と構造","https://maps.dot.nh.gov/bridge_plan/166-158-Albany.Inspection-Report.pdf"],
      ["コンウェイ公共図書館・オールバニ橋の現地写真","https://conwaypubliclibrary.org/sites/conwaypubliclibrary.org/files/page-attachments/Conway%20Daily%20Sun%20loan%20exhibit%20Library%20Bridges%20092025C.pdf#page=4"],
      ["ホワイトマウンテンズ観光協会・カンカマガス街道の地図","https://assets.simpleviewinc.com/simpleview/image/upload/v1/clients/whitemountainsnh/Kanc_Map_032122_20bbc2ad-1581-482f-a382-dd900555f992.pdf"],
      ["国立森林のキャンプ場・橋と自然歩道の現地写真","https://www.recreation.gov/camping/campgrounds/232171"]],
    fort:["b 0 -28 1 12 3.3 1.5 .3 slate","b 0 28 1 12 3.3 1.5 .3 slate","b 0 0 3.4 10.4 32 1.1 .2 wood",
      "b 0 0 4.6 9.2 26 .7 .2 deep","b 9 -1 12 .75 25 7 .2 deep",
      ...sideTruss,...roof,"b 0 31 20 10 .8 1.7 .2 wood","b 0 -31 20 10 .8 1.7 .2 wood",
      ...[-10,10].flatMap(x=>[`l ${x} 25 5 ${x} 31 21 1.6 wood`,`l ${x} -25 5 ${x} -31 21 1.6 wood`])],
    terrain:{type:"valley",base:"land",path:"gravel",walkableMaterials:["ground","path","gravel","leafLitter"],colors:{ground:"#9b9b61",plant:"#6e794b",rock:"#8e8175",water:"#4f8391",
      sky:"#b5b7a2",path:"#bfac8e",grove:"#75864f",upperForest:"#546e59",gravel:"#b2a28e",riverbed:"#789b9a",deepRun:"#416f7c",leafLitter:"#af8c56"},
      forms:[["hill",350,-542,445,270,78,"upperForest"],
        ["hill",-738,-462,290,252,47,"grove"]],
      features:[
        {shape:"area",points:[...forestEdge,[1000,908],[-1030,938]],material:"grove",level:63,edge:105},
        {shape:"area",points:[[291,-541],[811,-553],[870,291],[702,233],[640,155],[641,72],[581,9],[527,-54],[502,-117],[469,-162],[432,-221],[396,-266],[344,-389]],material:"grove",level:76,edge:130},
        watercourse("gravel",23,1.32),watercourse("riverbed",14,1),watercourse("deepRun",9,.69),
        {shape:"area",points:approach([[145,534],[162,491],[151,455],[126,421],[124,396],[116,382],[106,379],[108,409],[125,454],[134,488]]),material:"gravel",level:19,edge:9},
        {shape:"area",points:approach([[65,363],[54,337],[32,311],[31,291],[47,306],[66,330],[79,360]]),material:"riverbed",level:16,edge:6},
        channel("path",35,15,approach([[-549,111],[-421,65],[-308,-44],[-189,-64],[-103,-12],[-72,0],[-37,0]])),
        channel("path",35,14,[...approach([[70,0],[114,0],[179,-22],[241,-37],[287,-81]]),[-14,-203],[63,-222],[147,-243],[252,-201],[366,-226],[540,-189],[750,-231]]),
        channel("gravel",35,6,approach([[-38,-16],[-38,16]])),
        channel("gravel",35,6,approach([[70,-16],[70,16]])),
        channel("path",35,7,approach([[176,-20],[210,35],[226,97],[251,146],[267,212],[310,244],[357,266],[432,243],[493,261],[521,303],[487,341],[405,332],[351,308],[303,256]])),
        {shape:"area",points:approach([[347,271],[373,255],[397,267],[391,288],[365,298],[351,287]]),material:"gravel",level:35,edge:5},
        {shape:"area",points:approach([[455,311],[481,297],[507,303],[496,327],[466,334],[450,327]]),material:"gravel",level:35,edge:5},
        channel("leafLitter",35,6,[[-180,-180],[-106,-121],[-39,-44],[-10,27],[42,93],[127,143],[147,230],[127,318],[147,405],[207,509],[320,634]]),
        {shape:"ridge",points:[[358,-549],[447,-456],[554,-385],[654,-293],[791,-259]],width:122,material:"upperForest",level:121},
      ]},
    props:[
      {label:"紅葉したカエデ",parts:canopy("clay","red"),at:[...treeRibbon(forestEdge,58,2),
        ...treeRibbon([[-444,610],[-366,476],[-296,401],[-244,374],[-178,398]],60,12),
        ...treeRibbon([[137,613],[195,551],[294,545],[344,611],[369,721]],48,18),
        ...treeRibbon([[-637,-327],[-501,-280],[-439,-210],[-432,-121],[-436,-42],[-521,49],[-556,111]],26,5),
        ...treeRibbon([[96,-406],[211,-311],[374,-310],[461,-272],[511,-197],[635,-103],[675,24]],44,8)]},
      {label:"黄葉した広葉樹",parts:canopy("tea","sun"),at:[...treeRibbon(forestEdge.map(([x,y])=>[x-9,y+53]),57,9),
        ...treeRibbon([[-418,639],[-334,531],[-265,429],[-198,438],[-129,538]],55,11),
        ...treeRibbon([[38,583],[113,518],[144,540],[205,623],[326,662]],52,15),
        ...treeRibbon([[-736,-346],[-596,-335],[-513,-279],[-454,-192],[-511,-48],[-592,53]],28,3),
        ...treeRibbon([[192,-386],[355,-349],[477,-280],[524,-217],[602,-123],[674,-78],[702,54]],38,4),
        ...approach([[320,280,1.05,18],[354,318,.92,15],[418,306,1.15,40],[513,278,.97,12],[448,281,.88,90]])]},
      {label:"谷の針葉樹",parts:["l 0 0 0 0 0 23 1.9 wood","t 0 0 6 17 8 .9 1 moss","t 0 0 15 15 6.6 .4 1 moss"],at:[
        ...treeRibbon([[23,-447],[175,-419],[316,-372],[436,-349],[571,-236],[683,-123]],49,7),
        ...treeRibbon([[-521,520],[-349,454],[-288,371],[-161,420],[-60,534],[112,572],[248,610],[454,697]],40,5)]},
      {label:"川床の花崗岩",parts:["e -3 0 2.4 6 4 4 slate","e 3 2 2 4 5 3 ash"],at:approach([
        [152,513,1.62,18],[163,504,.83,42],[156,492,.62,102],[121,422,1.03,70],[112,413,.58,11],
        [55,331,1.4,116],[43,326,.69,17],[62,319,.56,63],[23,257,.97,52],[15,249,.58,25],
        [-9,176,1.52,15],[-1,168,.63,58],[-13,158,.81,73],[7,88,.67,8],[-3,82,.53,26],[-10,-162,.83,53],[-4,-170,.59,92]])},
      {label:"林間のテント",at:approach([[376,272,.98,21],[481,311,.91,-30]]),parts:[
        "b 0 0 1 13 10 1 .3 wood",...Array.from({length:12},(_,i)=>`b 0 0 ${i+2} ${12-i*.93} 9 .7 .3 moss`),
        "b 0 9 4 3.6 .75 3.5 .2 deep","b 0 9 7.4 2 .7 1.1 .2 deep"]},
      {label:"キャンプ場の木卓",at:approach([[359,286,.82,4],[460,324,.9,-20]]),parts:["b 0 0 8 8 4 .8 .2 tea","b 0 6 4.5 8 1.5 1 .2 wood","a 5 -3 0 5 2 7 1 wood"]},
      {label:"歩道入口の案内板",at:approach([[282,228,.97,15],[-94,-3,.9,-25]]),parts:["a 5 0 0 5 0 15 1 wood","b 0 0 12 7 1 4.5 .3 moss","b 0 0 17 8 3 1 .3 deep","b -1 1 12 3 .6 1.3 .2 iv"]},
      {label:"谷筋の若い低木と落葉",at:[...treeRibbon([[-282,-131],[-277,-31],[-244,4],[-215,65],[-186,80]],24,23),
        ...treeRibbon([[-56,58],[-30,94],[31,128],[70,187],[98,211]],24,14),...treeRibbon([[475,-229],[471,-148],[527,-103],[593,-32],[634,65]],38,20)],
        parts:["e -2 0 3 6 4 3 moss","e 3 1 6 5 4 4 tea","e 6 1 7 3 3 2.4 sun"]},
    ],
  });
})();
