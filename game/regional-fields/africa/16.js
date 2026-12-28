"use strict";

(()=>{
  const angle=battleArt.camera.heading,rad=angle*Math.PI/180;
  const at=([u,v,...args])=>[-(u-500)*Math.sin(rad)-v*Math.cos(rad),(u-500)*Math.cos(rad)-v*Math.sin(rad),...args];
  const b=(x,y,z,w,d,h,c)=>`b ${x} ${y} ${z} ${w} ${d} ${h} 0 ${c}`;
  const e=(x,y,z,w,d,h,c)=>`e ${x} ${y} ${z} ${w} ${d} ${h} ${c}`;
  const r=(x,y,z,a,f,g,t,c)=>`l ${x} ${y} ${z} ${a} ${f} ${g} ${t} ${c}`;
  function beacon(){
    const p=[e(0,-4,3,24,24,3,"slate"),e(0,-4,5,20,20,3,"iv")];
    for(let z=7;z<41;z+=2){
      const d=15-(z-7)*.109;
      p.push(e(0,-4,z,d,d,1.6,z<12?"tea":"gold"));
    }
    p.push(e(0,-4,41,17,17,2,"deep"),e(0,-4,44,13,13,1,"red"),e(0,-4,49,10,10,5,"ice"),
      e(0,-4,55,13,13,2,"red"),e(0,-4,57,9,9,2,"red"),e(0,-4,60,3,3,2,"ink"),
      b(0,11,14,6,2,9,"iv"),b(0,14,13,4,1,8,"ink"),b(0,17,4,8,6,2,"tan"),
      b(-13,-4,20,1,2,4,"deep"),b(0,9,30,2,1,3,"deep"),b(0,22,2,10,3,1,"iv"));
    for(let i=0;i<10;i++){
      const a=i*Math.PI/5,x=Math.sin(a),y=Math.cos(a);
      p.push(r(x*16,y*16-4,41,x*16,y*16-4,47,1,"wood"),
        r(x*16,y*16-4,47,16*Math.sin(a+.628),16*Math.cos(a+.628)-4,47,.8,"wood"),
        r(x*10,y*10-4,45,x*10,y*10-4,54,1,"red"));
    }
    return p;
  }
  function hotel(){
    const p=[b(0,0,3,40,18,3,"slate"),b(0,0,33,37,14,28,"deep"),
      b(-29,0,34,7,16,31,"tan"),b(-29,0,66,8,16,2,"iv"),
      b(4,16,8,10,4,5,"steel"),b(4,21,13,14,9,2,"tea"),b(4,22,2,13,8,2,"iv")];
    for(const x of [-7,15])p.push(b(x,28,7,1,1,6,"iv"));
    for(let z=15;z<=60;z+=9){
      p.push(b(0,0,z,39,18,1,"iv"));
      for(const x of [-20,-6,8,22,36])p.push(b(x,15,z-4,1,2,4,"ash"));
    }
    p.push(b(12,-4,63,10,6,3,"ash"));
    return p;
  }
  const terraceWing=[b(0,0,2,28,15,2,"slate"),b(0,0,12,26,12,9,"steel"),
    b(0,0,22,29,16,2,"iv"),b(0,0,13,28,15,1,"tan"),b(0,13,8,26,1,4,"deep"),
    b(17,-4,26,8,7,2,"tea"),...[-25,-12,0,12,25].map(x=>b(x,14,12,1,1,10,"iv"))];
  const seasideHome=[b(0,0,8,23,16,8,"iv"),b(-7,17,7,5,1,7,"wood"),b(10,17,10,4,1,4,"sky"),
    ...Array.from({length:10},(_,i)=>b(0,0,17+i,26,20-i*1.9,1,"clay"))];
  const veranda=[b(0,-3,12,21,14,12,"tan"),b(0,2,25,25,23,2,"steel"),b(0,3,28,21,17,1,"ice"),
    ...[-17,-6,6,17].flatMap(x=>[b(x,12,13,3,1,7,"deep"),b(x,20,12,1,1,12,"iv")])];
  const fanPalm=[r(-3,2,0,1,1,21,2.5,"wood"),r(1,1,21,8,0,36,2,"tea")];
  for(let i=0;i<11;i++){
    const a=2.4*i,x=Math.cos(a),y=Math.sin(a),z=38+(i%4)*3;
    fanPalm.push(r(8,0,36,8+x*12,y*12,z,3,"moss"),r(8+x*12,y*12,z,8+x*23,y*23,z-9,2.5,i%3?"moss":"lime"));
  }
  const thicket=[e(-11,5,13,14,15,14,"moss"),e(6,-4,19,16,18,19,"moss"),e(18,6,12,12,11,10,"lime"),
    e(0,6,11,11,13,9,"moss"),e(-17,-9,10,12,10,8,"lime")];
  const reef=[b(-6,-2,5,16,10,5,"deep"),e(-11,-2,12,11,12,7,"slate"),e(11,2,7,16,13,8,"slate"),e(22,9,4,7,8,4,"ash")];
  const face=(material,level,points,edge=4)=>({material,level,edge,shape:"area",points:points.map(at)});
  const road=(material,width,points,level=35)=>({material,width,level,edge:3,shape:"line",points:points.map(at)});
  // hotel のバルコニー、seasideHome の戸口、veranda の柱廊はいずれもローカル +y 側。
  // その面を最寄りの道路へ向け、同じ街区内で任意の角度を与えない。
  const roadFacing=(u,v,routes,front=1)=>{
    const all=Array.isArray(routes[0][0])?routes:[routes];let best;
    for(const points of all)for(let i=1;i<points.length;i++){
      const [a,b]=points[i-1],[c,d]=points[i],dx=c-a,dy=d-b;
      const t=Math.max(0,Math.min(1,((u-a)*dx+(v-b)*dy)/(dx*dx+dy*dy)));
      const q=[a+t*dx,b+t*dy],distance=(u-q[0])**2+(v-q[1])**2;
      if(!best||distance<best.distance)best={q,distance};
    }
    return Math.atan2(best.q[1]-v,best.q[0]-u)*180/Math.PI+(front<0?180:0);
  };
  const facing=(routes,places,front=1)=>places.map(([u,v,s])=>[u,v,s,roadFacing(u,v,routes,front)]);
  // デュコール丘のホテル前の車寄せ、丘上の直線街路、岬へ降りる支道。
  const westLane=[[154,-300],[264,-300],[360,-300]];
  const hotelDrive=[[360,-200],[479,-200],[613,-200],[700,-220]];
  const upperStreet=[[760,-286],[900,-286],[1040,-286],[1200,-286]];
  const southStreet=[[1202,80],[1186,175],[1142,270],[1080,360],[930,360]];
  const capeLane=[[1142,270],[1225,292],[1320,310]];
  const coast=[[-510,251],[-185,242],[-95,303],[35,346],[116,339],[238,395],[377,519],[495,496],[592,419],[651,360],[765,312],[905,356],[1147,479],[1532,408]];
  const offshore=(material,level,offset,edge)=>face(material,level,
    [...coast.map(([u,v],i)=>[u,v+offset+[0,9,2,17,1,-4,12,-17,8,-5,2,9,1,0][i]*offset/55]),[1532,1480],[-510,1480]],edge);
  const terrain={base:"land",type:"cape",path:"road",walkableMaterials:["ground","trail","road","grass","gravel"],
    colors:{ground:"#839348",trail:"#ba8655",road:"#9c927e",grass:"#74934f",gravel:"#c39e79",jungle:"#41724d",garden:"#6a9250",
      cliff:"#76594a",rock:"#605361",water:"#38798e",sea:"#549496",shallows:"#85b5ae",path:"#987456",yard:"#bc936e"},
    forms:[
      ["terrace",...at([550,-500]),414,225,86,"jungle"],["hill",...at([1059,-283]),370,226,72,"garden"],
      ["hill",...at([-154,68]),184,379,61,"jungle"],["ridge",...at([344,366]),158,133,30,"grass"]
    ],
    features:[
      face("grass",35,[[-51,-83],[404,-196],[688,-94],[1119,-202],[1416,44],[882,126],[637,28],[261,147],[96,100]],21),
      face("yard",35,[[361,-410],[604,-410],[674,-359],[674,-217],[365,-217]],4),
      road("gravel",14,[[463,-285],[463,-202]],35),
      face("garden",46,[[799,-440],[1215,-382],[1225,-188],[946,-230],[872,-281]],12),
      face("gravel",35,[[-58,-79],[70,-123],[188,-77],[239,15],[145,116],[8,82]],13),
      road("trail",18,[[78,5],[142,66],[264,164],[330,244],[389,290],[510,343],[589,310]]),
      road("road",30,[[32,-18],[167,7],[236,-16],[402,-113],[498,-122],[603,-78],[702,5],[904,59],[1202,80]]),
      road("gravel",7,[[22,-22],[167,2],[236,-21],[402,-118],[498,-127],[603,-83],[702,0],[904,54],[1202,75]]),
      road("trail",13,[[318,-58],[276,-154],[288,-235],[366,-307],[502,-325]]),
      road("trail",20,[[618,-59],[648,-150],[638,-200]]),
      // 客室棟と車寄せは同じ高さの敷地にまとめる。
      road("road",20,westLane,35),road("gravel",5,westLane,36),
      road("road",18,[[360,-300],[360,-200]],35),
      road("road",24,hotelDrive,35),road("gravel",6,hotelDrive,36),
      road("road",24,upperStreet,78),road("gravel",6,upperStreet,79),
      road("road",22,southStreet),road("gravel",6,southStreet),
      road("road",20,capeLane),road("gravel",5,capeLane),
      offshore("cliff",30,-20,6),offshore("rock",12,0,5),offshore("shallows",6,21,7),offshore("sea",3.5,49,6),offshore("water",0,96,8)
    ]};
  const prop=(label,parts,places)=>({label,parts,at:places.map(([u,v,s,a=0])=>at([u,v,s,angle+a]))});
  const base=withJapanFortEntrance({
    country:"africa",id:16,key:"liberia",place:"リベリア",name:"メスラド岬、マンバポイントの灯台",
    site:"モンロビア北西端のデュコール丘と大西洋岸",
    landmark:"赤い灯室と黄色い円筒の灯台、デュコールホテルの連なるバルコニー",
    description:"赤い灯室を載せた灯台から、ヤシの葉の間を縫って道が丘を下る。岬の岩場には大西洋のうねりが届き、丘の奥には旧デュコールホテルが立つ。",
    sources:[
      ["The Lighthouse Directory｜メスラド岬の灯台と丘","https://ibiblio.org/lighthouse/lbr.htm"],
      ["ActionAid Liberia｜ホテル跡と周囲の景色","https://liberia.actionaid.org/sites/liberia/files/newsletter_3_q_low_res_pics.pdf#page=9"],
      ["Ducor Hotel｜丘から望む海岸と街路","https://en.wikipedia.org/wiki/Ducor_Hotel"]
    ],
    terrain,fort:beacon(),fortScale:1.63,
    props:[
      prop("旧ホテルの客室棟",hotel(),facing(hotelDrive,[[463,-308,1.37]])),
      prop("旧ホテルの低層テラス棟",terraceWing,facing(hotelDrive,[[603,-304,1.35]])),
      // 丘上は一本の東西通りを挟む二列の住宅街にして、入口と屋根の向きをそろえる。
      prop("赤い屋根の家",seasideHome,[
        ...facing(westLane,[[264,-430,1.18]]),
        ...facing(upperStreet,[[760,-430,1.06],[1000,-430,1.11],[1190,-430,1.08]]),
        ...facing(southStreet,[[1010,310,1.14]]),
        ...facing(capeLane,[[1170,375,1.08],[1300,385,1.06]])
      ]),
      prop("ベランダの家",veranda,[
        ...facing(upperStreet,[[875,-430,1.17],[1105,-430,1.18]]),
        ...facing(capeLane,[[1210,220,1.13],[1320,225,1.16]])
      ]),
      prop("海崖の岩塊",reef,[[-132,266,1.39,16],[-43,322,1.24,37],[70,342,1.16,40],[168,359,1.34,13],[234,389,1.16,12],[295,436,1.14,28],[373,501,1.17,96],[460,488,1.36,85],[548,438,1.08,95],[633,368,1.15,111],[749,306,1.24,85],[886,338,1.29,93],[967,382,1.16,97]]),
      prop("海風に曲がるヤシ",fanPalm,[[102,-242,1.22],[199,-291,1.1,40],[296,-384,1.31],[371,-254,1.09,70],[552,-273,1.19],[655,-500,1.18,38],[835,-545,1.34],[904,-235,1.31,17],
        [1060,-349,1.15],[1132,-305,1.25,59],[1198,-193,1.13],[1310,-480,1.01],[1360,170,1.23],[1350,0,1.19,45],
        [139,312,.97,68],[304,371,1.12],[409,410,1.21,42],[516,361,1.06,95],[870,350,1,18]]),
      prop("岬の低木林",thicket,[[-81,179,1.12],[18,-269,1.3],[166,-223,.86],[160,-450,1.17],[360,-535,1.12],[545,-540,1.31],[650,-520,1.09],[690,-530,1.16],[802,-515,1.25],[940,-520,1.32],[1060,-535,1.38],
        [1188,-46,1.04],[1233,289,1.17],[246,328,1.08],[365,351,1.14],[460,392,.96],[573,318,1.07],[846,295,.97]])
    ]
  },51);
  registerRegionalField({...base,build(art,kit){
    const field=base.build(art,kit);
    const colors=new Set(["water","sea","shallows"].flatMap(name=>{
      const rgb=Number.parseInt(terrain.colors[name].slice(1),16);
      return [.51,.64,.75,.85,.93,1,1.07,1.16,1.26].map(k=>[rgb>>16,rgb>>8&255,rgb&255].reduce((n,v)=>(n<<8)|Math.round(k*v),0));
    }));
    const masks=new WeakMap();
    field.terrain.waterMask=(ctx,view)=>{
      if(!masks.has(view)){
        const p=ctx.getImageData(0,0,view.width,view.height).data,mask=new Uint8Array(p.length/4);
        for(let i=0;i<p.length;i+=4)if(colors.has(p[i]<<16|p[i+1]<<8|p[i+2]))mask[i/4]=1;
        masks.set(view,mask);
      }
      return masks.get(view);
    };
    // 岬の岩に当たった白い泡が、凹凸に沿ってほどける。沖の水は静止させる。
    const ledges=new WeakMap();
    return {...field,hasMotion:true,paintMotion(ctx,view,t){
      if(t==null)return;
      const w=view.width,h=view.height,wet=field.terrain.waterMask(ctx,view),scale=w/880;
      if(!ledges.has(view)){
        const rim=[];
        for(let x=0;x<w;x++){
          let top=0;
          while(top<h&&!wet[top*w+x])top++;
          if(top===h)continue;
          const side=x/scale;
          const delay=.29*Math.sin(side*.033)+.07*Math.cos(side*.123);
          const reach=4+3*Math.cos(side*.088)+2*Math.sin(side*.18);
          rim.push({x,top,delay,reach});
        }
        ledges.set(view,rim);
      }
      const dot=fieldSeaPixel(view,wet);
      ctx.save();
      for(const {x,top,delay,reach} of ledges.get(view)){
        const pulse=(t*.24+delay+1)%1;
        if(pulse>.66)continue;
        const spread=Math.sin(Math.PI*pulse/.66);
        const edge=scale*(1+reach*spread);
        for(let j=0;j<edge;j++){
          if(!wet[(top+j)*w+x])continue;
          const fleck=Math.sin(x*1.73+j*3.1)+Math.sin(x*.51-j*1.8+t*1.6);
          if(fleck<-.65&&j>scale)continue;
          ctx.fillStyle=j>edge-1.7*scale?"#e6f6dd":"#beded2";
          ctx.globalAlpha=spread*(.38+.1*fleck);
          dot(ctx,x,top+j);
        }
      }
      ctx.restore();
    }};
  }});
})();
