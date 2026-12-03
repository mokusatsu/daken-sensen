"use strict";

// 溶岩原と噴石丘

function idahoLava({box,rod,oval,terrainZ,materialAt,area,line,heading=309}) {
  const limit=(x,lo,hi)=>Math.min(hi,Math.max(lo,x));
  const smooth=x=>{const t=limit(x,0,1);return t*t*(3-2*t);};
  const mix=(a,b,t)=>a+(b-a)*t;
  const colors={
    sunsetDust:"#927e60",sunsetSteppe:"#817956",sunsetSage:"#777858",
    lavaApron:"#746b5d",lavaLoose:"#5a544d",highwayBlock:"#3d3b3b",highwayScarp:"#53453f",
    highwayTalus:"#61544b",highwayBlackGlass:"#34383b",highwayCrust:"#46494b",
    slabBasalt:"#383a3d",slabFracture:"#2a2b2d",slabRim:"#515052",
    flowBasalt:"#4a4b4d",flowCrust:"#56585b",flowFold:"#383b40",
    campCinders:"#534a43",campOutcrops:"#454140",campDust:"#625745",
    craterAsh:"#594d48",craterRust:"#745046",craterShade:"#484247",craterGravel:"#6d5a4c",
  };

  const scarpBends=[[-490,463],[-303,431],[-156,391],[10,371],[131,361],[243,380],[371,410],[469,431]];
  function scarpEdge(u) {
    for(let i=1;i<scarpBends.length;i++) {
      const [a,y]=scarpBends[i-1], [b,next]=scarpBends[i];
      if(u<=b)return mix(y,next,limit((u-a)/(b-a),0,1));
    }
    return scarpBends.at(-1)[1];
  }

  function ground(u,v,wide,detail,grain) {
    if(u< -150 && v<131) {
      const shoulder=Math.hypot((u+568)/423,(v+120)/278);
      if(shoulder>1.03)return null;
      const height=47*(1-smooth((shoulder-.17)/.86));
      const dry=wide+.14*Math.sin((v+u*.35)/24)+.08*(detail-.5);
      return [height*(.91+.18*wide),dry>.59?"sunsetDust":dry<.42?"sunsetSage":"sunsetSteppe"];
    }
    if(v<228)return null;
    const edge=228+12*Math.sin((u-31)/107)+9*Math.sin(u/56);
    const descent=smooth((v-edge)/157), fine=detail-.5, broad=wide-.5;
    const plateau=-10*descent+7*broad*descent+3*fine*descent;
    if(v<edge+28)return [plateau,detail>.57?"lavaLoose":"lavaApron"];

    const campBlend=smooth((u-424)/175), falloff=1-smooth((u-360)/141);
    const fault=v-scarpEdge(u)+3.8*Math.sin(u/26)+3*fine;
    const wall=smooth((fault+3)/38)*falloff;
    let z=mix(plateau,-25+7*broad+4*fine,wall);
    let material=wide>.64?"lavaLoose":"highwayBlock";
    if(fault> -7&&fault<41&&falloff>.13) {
      material=fault<10||detail<.37?"highwayBlock":fault<34?"highwayScarp":"highwayTalus";
    }

    const lobeNorth=scarpEdge(u)+36;
    const lobeSouth=634-34*Math.cos((u-138)/186)+22*Math.sin(u/91);
    const slabInside=Math.min(v-lobeNorth,lobeSouth-v,560-u);
    if(slabInside> -4+fine*13) {
      const drift=Math.cos(u*.126+v*.081+wide*3.4), broken=Math.sin(u*.091-v*.117+detail*2.1);
      const seam=drift>.83 && broken>.28;
      const worn=drift<-.76 && detail>.57;
      const layering=2.7*Math.sin(u*.042-v*.041)+2.3*Math.cos(v*.062+u*.046);
      z=mix(z,-23+7*broad+layering,seam?.92:.75);
      material=seam?"slabFracture":worn?"slabRim":"slabBasalt";
    }

    const campEdge=325+20*Math.sin((u-525)/79)+13*Math.sin(u/42);
    if(campBlend>0 && v<673+30*wide) {
      const northShelf=1-smooth((v-campEdge+16)/72);
      const southShoulder=9*(1-smooth(Math.hypot((u-838)/223,(v-571)/118)));
      const bed=mix(-20,-7,northShelf)+7*broad+4*fine+southShoulder;
      z=mix(z,bed,campBlend);
      if(campBlend>.29)material=northShelf>.42 ? (wide>.59?"highwayCrust":"highwayBlackGlass") :
        detail>.67?"campDust":wide>.54?"campCinders":"campOutcrops";
    }

    const ribbonStart=651+20*Math.sin((u-287)/114)+20*Math.sin(u/79)-26*(1-smooth(Math.abs(u-516)/178));
    if(v>ribbonStart && u>258) {
      const toFlow=smooth((v-ribbonStart)/46)*smooth((u-258)/180);
      const crest=Math.sin(u*.033+v*.071+wide*2.9), bulge=Math.sin(u*.024-v*.041);
      z=mix(z,-25+5*broad+4*crest+2.7*bulge,toFlow);
      if(toFlow>.17)material=crest>.47?"flowCrust":crest<-.65&&detail<.43?"flowFold":"flowBasalt";
    }

    const spit=v-(603+.00033*(u-25)**2+13*Math.sin(u/114));
    if(spit>0&&u<517) {
      const slope=smooth(spit/174)*(1-smooth((u-280)/237));
      z=mix(z,-18+70*smooth((spit+28)/185)+12*broad+3*fine,slope);
      if(slope>.045) {
        const outcrop=spit-47-13*Math.sin(u/116)-12*wide;
        const highBand=spit-118-17*Math.sin(u/134)-8*detail;
        material=Math.abs(outcrop)<11 || Math.abs(highBand)<7 ? "craterRust" :
          detail<.35 ? "craterShade" : wide>.66?"craterGravel":"craterAsh";
      }
    }
    if(grain>.94&&material==="highwayBlock"&&detail>.59) material="highwayCrust";
    return [z,material];
  }

  const features=[
    line("highwayScarp",[[-364,430],[-292,418],[-230,420],[-162,397],[-105,385]],4,2,null),
    line("highwayScarp",[[-65,382],[-21,369],[29,369],[75,359],[115,356],[151,361]],4,2,null),
    line("highwayScarp",[[197,378],[229,383],[271,386],[305,395],[344,407]],3.5,2,null),
    line("slabFracture",[[-264,482],[-218,488],[-180,480],[-135,483],[-89,499]],2.9,1.5,null),
    line("slabFracture",[[-25,463],[18,457],[66,462],[119,450],[160,456],[186,470]],2.8,1.4,null),
    line("slabFracture",[[41,534],[85,528],[120,530],[174,522],[209,530],[250,526]],2.9,1.5,null),
    line("slabFracture",[[246,478],[280,492],[326,493],[375,513],[404,512]],2.9,1.5,null),
    line("slabFracture",[[330,589],[361,574],[404,573],[442,581],[481,571]],2.9,1.5,null),
    line("slabRim",[[-148,561],[-112,552],[-66,557],[-38,552],[-4,566]],3.5,1.5,null),
    line("slabRim",[[103,497],[147,488],[188,493],[218,488]],3.1,1.6,null),
    line("flowFold",[[358,709],[399,696],[431,698],[457,709],[502,722],[551,724]],4,2,null),
    line("flowFold",[[385,729],[427,716],[461,720],[488,734],[519,741]],3.3,2,null),
    line("flowCrust",[[459,772],[506,760],[552,768],[582,786],[624,791]],4,2,null),
    line("flowFold",[[573,727],[610,711],[649,707],[679,714],[704,729]],3.6,2,null),
    line("flowFold",[[602,744],[637,731],[671,730],[698,737],[720,752]],3.1,2,null),
    area("craterRust",[[60,657],[139,652],[204,664],[243,669],[290,685],
      [318,704],[278,707],[225,690],[167,679],[93,679],[38,669]],8,null),
    area("craterRust",[[174,737],[219,724],[275,733],[335,754],[376,766],
      [362,773],[301,761],[257,743],[214,739]],7,null),
  ];

  const oldRamps={
    ink:["#231c35","#342940","#4e3950"],deep:["#30273c","#49435c","#686282"],
    slate:["#4f4a65","#74758f","#a2a6bb"],wood:["#6f4850","#a36c56","#d6a276"],
    clay:["#995741","#cf8662","#efb387"],moss:["#4c5c46","#698b59","#a6b77d"],
    tan:["#996d64","#ca9e7c","#efd2a7"],lime:["#7f8b45","#b9c65c","#e1e99b"],
  };
  const rockRamps={
    ink:["#242526","#2e3032","#3d4042"],deep:["#292a2c","#3b3d3e","#505254"],
    slate:["#373b3d","#494d4d","#626466"],wood:["#332c2a","#493c36","#665147"],
    clay:["#483731","#664c3e","#7e6354"],
  };
  const plantRamps={
    wood:["#3e352d","#5b4c3a","#765f48"],tan:["#685942","#88724f","#aa905e"],
    moss:["#333f33","#465441","#606b4c"],lime:["#59604c","#727962","#8d9277"],
    slate:["#53584a","#69705e","#878d75"],
  };
  function word(hex) {
    const rgb=Number.parseInt(hex.slice(1),16);
    return (0xff000000|((rgb&255)<<16)|(rgb&0xff00)|(rgb>>>16))>>>0;
  }
  const colorMap=ramps=>new Map(Object.entries(ramps).flatMap(([key,ramp])=>
    ramp.map((color,i)=>[word(oldRamps[key][i]),word(color)])));
  const rocks=colorMap(rockRamps), plants=colorMap(plantRamps);
  const recipes=new Map(), props=[];
  function shadeFrames(sceneryFrame) {
    const cache=new WeakMap();
    return (name,...args)=>{
      const frame=sceneryFrame(name,...args);
      const palette=recipes.get(name);
      if(!palette||!frame.pixels)return frame;
      if(!cache.has(frame)) {
        const pixels=frame.pixels.slice(), values=new Uint32Array(pixels.buffer);
        for(let i=0;i<values.length;i++)values[i]=palette.get(values[i])??values[i];
        cache.set(frame,{...frame,pixels});
      }
      return cache.get(frame);
    };
  }

  if(terrainZ) {
    const loft=(ring,layers)=>layers.flatMap(([z,scale,dx,dy,material])=>{
      const outline=ring.map(([x,y])=>[x*scale+dx,y*scale+dy]);
      const rows=outline.map(point=>point[1]);
      const result=[];
      for(let y=Math.ceil(Math.min(...rows));y<=Math.floor(Math.max(...rows));y++) {
        const cut=y+.001, sections=[];
        for(let i=0;i<outline.length;i++) {
          const [x0,y0]=outline[i], [x1,y1]=outline[(i+1)%outline.length];
          if((y0>cut)===(y1>cut))continue;
          sections.push(mix(x0,x1,(cut-y0)/(y1-y0)));
        }
        if(sections.length<2)continue;
        const left=Math.min(...sections), right=Math.max(...sections);
        result.push(box((left+right)/2,y,z,Math.max(.68,(right-left)/2),.63,.61,material,.12));
      }
      return result;
    });
    function block(x,y,rx,ry,height,lean,tone) {
      const face=[[-.91,-.38],[-.44,-.96],[.41,-.87],[.93,-.37],
        [.82,.39],[.23,.92],[-.57,.71],[-.97,.2]].map(([a,b])=>[rx*a,ry*b]);
      const layers=Array.from({length:height+1},(_,i)=>{
        const t=i/height;
        return [i,1-.54*Math.pow(t,2.1),x+lean*t,y+.7*t,i===0?"ink":i===height?tone:"deep"];
      });
      return loft(face,layers);
    }
    function clinker(variant) {
      if(variant===0)return [
        ...block(-5,-.6,8.5,6.5,8,-1.4,"slate"),...block(3.9,3.3,6.9,5.6,5,2.3,"slate"),
        ...block(8.2,-2.8,5.2,4.2,6,-.9,"wood"),...block(-10,4,4.3,3.2,3,.65,"slate"),
      ];
      return [...block(-3.6,2.2,7.7,7.2,6,-1.6,"slate"),...block(5,-4,9.2,5.5,7,2.2,"slate"),
        ...block(8.2,3.1,4.5,5.1,3,-.9,"slate"),...block(-10.1,-2.3,5.2,3.8,4,.6,"wood")];
    }
    function brokenPlate(oxide=false) {
      const rim=[[-17,-5],[-12,-11],[-4,-12],[1,-8],[12,-10],[18,-4],[16,4],
        [6,9],[-1,8],[-9,12],[-15,7],[-18,1]];
      const left=[[-16,-4],[-12,-9],[-4,-10],[2,-7],[-1,-1],[-3,5],[-10,8],[-15,5]];
      const right=[[0,-.5],[4,-7],[12,-9],[17,-3],[15,4],[6,8],[1,7],[-1,4]];
      const matte=oxide?"wood":"deep";
      return [...loft(rim,[[0,1,0,0,"ink"],[1,1,0,0,"deep"],[2,.965,.25,0,matte]]),
        ...loft(left,[[2,.96,-.9,0,"deep"],[3,.94,-.7,0,"slate"],[4,.84,-1,1,oxide?"clay":"deep"]]),
        ...loft(right,[[2,.99,.3,0,"ink"],[3,.94,.15,.2,matte],[4,.84,0,.55,"slate"]])];
    }
    function basaltRopes(spiny=false) {
      const parts=[oval(0,0,1.25,12.5,13,1.9,"ink"),oval(-4,-1,2,8.2,10.6,2.8,"deep"),
        oval(4.1,1.6,1.7,8.4,11.6,2.2,"deep"),oval(8.5,-3.8,1.6,4.1,7,2.01,"deep"),
        oval(-7.6,-6,1.6,5.3,6.8,2.13,"deep"),oval(-6,8,1.46,5.6,5.8,1.87,"deep")];
      const ridges=spiny?[-7,-4,-1.2,1.6,4.5]:[-7.7,-3.2,1.9,7.1];
      for(const y of ridges) {
        const curl=spiny?1:1+.27*Math.sin(y*.64);
        const points=[[-9.6,y-.9,2.8],[-6.9,y+.45,3.8],[-3.5,y+2.3*curl,4.1],
          [.1,y+2.8*curl,4],[3.9,y+1.7*curl,3.78],[7.1,y+.35,2.85],[9.6,y-1,2.1]];
        for(let i=1;i<points.length;i++) {
          const radius=spiny?.64+.07*(i%2):1.07;
          parts.push(rod(...points[i-1],...points[i],radius,(spiny&&i>4)||i===6?"deep":"slate"));
        }
      }
      return parts;
    }
    function rafted() {
      return [...block(-6.7,.4,9.6,8.1,12,1.8,"wood"),...block(4,-.8,8,6.4,9,2.7,"slate"),
        ...block(6.8,4.5,7.2,4.3,4,-.9,"wood"),...block(-8.5,-5.5,3.4,3.5,3,-1,"deep"),
        rod(-12,-4.9,4.5,-4.5,-6.2,6.6,.78,"wood"),rod(-13,1.2,5.7,-6.7,4.7,7.1,.64,"wood")];
    }
    function pine(tall) {
      const top=tall?32:24;
      const parts=[rod(0,0,0,-1.4,.3,top*.33,1.02,"wood"),
        rod(-1.4,.3,top*.33,1.05,.2,top*.7,.82,"wood"),rod(1.05,.2,top*.7,.4,.2,top,.56,"wood")];
      const crown=[[-6.8,-.6,.48,5.7,3.7,2.6],[5.1,2.1,.54,5.3,3.9,2.55],
        [-4.9,-3.1,.66,4.4,3.4,2.5],[4.1,-1.7,.79,4.0,3.4,2.75],
        [-3.1,1.8,.83,3.9,3.1,2.8],[1.1,.4,.96,4.3,3.3,3.25]];
      for(const [x,y,h,rx,ry,rz] of crown) {
        parts.push(rod(-.22,.25,top*(h-.185),x*.94,y,top*h-.42,.72,"wood"),
          oval(x,y,top*h,rx,ry,rz,"moss"));
      }
      return parts;
    }
    function shrubs(sage) {
      const parts=[rod(0,0,0,0,0,2.1,.88,"wood"),
        rod(0,0,1.2,-2.7,.4,3.7,.56,"wood"),rod(0,0,1.6,2.95,.65,3.75,.53,"wood")];
      for(const [x,y,z,rx,ry,rz] of [[-2.5,.1,3.3,2.5,2.55,1.95],[1.8,.4,3.95,2.9,2.6,2.15],
        [.5,-2.1,3.2,2.4,1.91,1.65],[.5,1.85,3.4,2.91,1.98,1.8],[-.5,-.6,5,2.21,2.03,1.43]]) {
        parts.push(oval(x,y,z,rx,ry,rz,sage?"lime":"slate"));
      }
      return parts;
    }
    const tuft=[rod(0,0,0,-2.25,.4,3.5,.56,"tan"),rod(0,0,0,1.95,-.6,3.9,.6,"tan"),
      rod(-.4,.2,0,.55,.35,4.6,.56,"tan"),rod(.6,.1,0,2.9,.7,2.85,.51,"tan")];

    const protectedSurface=/road|pav|asphalt|park|walk|path|trail|pad|terrace|cross|strip|curb|^camp(?:Cinder|Concrete|Aisle)$/i;
    function model(label,parts,positions,foot,top,palette=rocks) {
      const placed=[];
      for(const [u,v,size,angle=heading] of positions) {
        const radians=(angle-heading)*Math.PI/180, sn=Math.sin(radians),cs=Math.cos(radians);
        const center=terrainZ(u,v), sample=(x,y)=>[u+size*(x*sn+y*cs),v+size*(-x*cs+y*sn)];
        const edge=foot.map(([x,y])=>sample(x,y));
        if(materialAt&&[[u,v],...edge].some(([a,b])=>protectedSurface.test(materialAt(a,b))))continue;
        const floor=Math.min(center,...edge.map(([a,b])=>terrainZ(a,b)));
        if(!Number.isFinite(floor)||center-floor>Math.max(3.5,top*size*.76))continue;
        const clearance=top*size+floor;
        const radius=size*Math.max(...foot.map(([x,y])=>Math.hypot(x,y)),3);
        if(u+radius>45&&u-radius<965&&Math.abs(v)<192+radius+Math.max(0,clearance)*1.78)continue;
        placed.push([u,v,size,angle,null,1,floor-center]);
      }
      if(placed.length){props.push({label,parts,at:placed,surface:true});recipes.set(label,palette);}
    }
    const bounds=(x,y)=>[[-x,0],[x,0],[0,-y],[0,y],[-x*.68,-y*.68],
      [x*.68,-y*.68],[-x*.68,y*.68],[x*.68,y*.68]];
    const angular=bounds(15,11), plates=bounds(18.5,11.5), ropes=bounds(14,13), boulder=bounds(17,10);
    model("角礫が集まるハイウェー溶岩流",clinker(0),[
      [-244,336,1.66,290],[-176,328,2.17,321],[-109,310,1.72,361],[-38,319,1.99,307],
      [23,321,1.65,290],[94,341,1.83,330],[159,338,1.69,361],[220,365,1.8,296],
      [-209,405,1.28,370],[-66,392,1.4,302],[38,380,1.3,334],[276,421,1.52,319],
      [358,423,1.02,332],[410,465,1.23,324],
    ],angular,8);
    model("崩落崖とキャンプの割れた角礫",clinker(1),[
      [-293,366,1.4,333],[-148,367,1.58,358],[-95,350,1.37,314],[-21,355,1.67,348],
      [66,343,1.36,356],[118,384,1.55,300],[211,406,1.32,348],[329,430,1.89,367],
      [557,377,1.22,321],[581,355,.97,352],[650,351,.93,340],[667,383,1.04,287],
      [735,417,1.29,300],[776,421,1.26,354],[830,359,1.05,323],[882,327,1.15,302],
      [932,394,1.19,366],[971,381,1.08,336],[902,522,1.1,351],
    ],angular,7);
    model("ビッグ・クレーターズの割れた灰色の板",brokenPlate(),[
      [-193,478,1.79,309],[-122,467,2.12,294],[-56,470,1.69,280],[22,478,2.15,298],
      [84,469,1.68,318],[143,479,2.28,295],[179,515,1.66,343],[248,515,2.22,306],
      [309,532,2.05,289],[378,540,1.73,337],[437,547,2.16,299],[495,566,1.71,326],
      [254,593,1.76,315],[346,603,1.52,317],
    ],plates,5);
    model("小口が茶色い薄い溶岩の板",brokenPlate(true),[
      [-80,522,1.32,329],[-5,501,1.44,294],[82,512,1.28,342],
      [223,481,1.42,329],[301,486,1.33,304],[363,571,1.64,311],
      [481,466,1.47,319],[789,375,1.14,333],[981,445,1.22,353],
    ],plates,5);
    model("キャンプ北縁の薄い樹皮状パホイホイ",basaltRopes(true),[
      [530,303,1.63,306],[558,287,1.86,326],[615,290,1.54,322],[646,279,2.01,288],
      [684,280,1.31,309],[716,274,1.51,330],[758,268,1.95,295],[803,263,1.59,302],
    ],ropes,5.3);
    model("ノース・クレーター・フローの縄状溶岩",basaltRopes(),[
      [403,678,2.33,298],[416,723,2.42,303],[468,647,2.82,301],[505,670,2.55,329],
      [469,709,2.1,283],[521,738,2.13,334],[552,683,2.45,301],[588,747,1.82,347],
      [682,690,2.05,291],[707,669,1.54,325],
      [721,718,1.84,307],[767,731,2.11,328],[545,785,1.68,296],[626,789,1.74,318],
    ],ropes,5.4);
    model("ハイウェー溶岩流が運んだ割れた岩塊",rafted(),[
      [514,361,1.52,312],[507,463,1.44,294],[594,470,1.31,318],[652,409,1.46,332],
      [734,387,1.23,286],[800,381,1.55,310],[844,422,1.51,339],[901,396,1.41,316],
      [969,471,1.6,290],[1014,406,1.37,339],[945,532,1.4,330],[596,593,1.35,346],
      [522,679,1.32,305],
    ],boulder,12);
    const roots=bounds(2.2,2.2), low=bounds(5.7,4.5);
    model("リムバー松の曲がった幹と疎な枝",pine(true),[
      [591,367,1.17,323],[760,390,1.2,296],[835,308,.98,342],[883,480,1.04,302],
      [986,381,1.3,329],[1083,434,.95,310],[512,517,1.09,288],[604,600,1.03,336],
      [262,694,.83,328],
    ],roots,36,plants);
    model("溶岩の縁の若いリムバー松",pine(false),[
      [496,345,.78,289],[632,303,.9,323],[690,379,.83,314],[790,416,.86,298],
      [924,456,.82,345],[1004,487,1.02,312],[746,574,.86,290],[289,671,.78,317],
    ],roots,28,plants);
    model("サンセット・コーンと岩陰のセージブラシ",shrubs(true),[
      [-318,-92,1.02,309],[-284,-109,1.1,325],[-260,-63,.81,292],[-247,-53,.73,320],
      [-232,-36,.83,318],[-218,-56,.68,324],[-210,-28,.93,304],[-194,-23,.72,334],
      [-223,10,.85,317],[-175,8,.78,318],[-194,28,.68,338],[-172,43,.63,298],
      [-119,327,.69,310],[-57,299,.78,319],[48,306,.82,305],[103,353,.67,330],
      [170,406,.66,331],[369,447,.88,323],[412,507,.81,319],[483,369,.68,300],
      [554,349,.74,310],[575,363,.94,319],[604,392,.86,318],[659,359,.86,307],
      [741,374,1.02,339],[771,396,.74,310],[824,379,.86,332],[872,359,.89,310],
      [907,409,.79,315],[1005,403,.81,297],[292,683,.82,329],[369,692,.83,325],
      [506,747,.75,306],[573,739,.74,317],
    ],low,7,plants);
    model("石の間の低木と根付いた草",shrubs(false),[
      [529,447,.82,320],[581,506,.87,300],[612,402,.64,305],[668,425,.87,322],
      [711,375,.73,302],[753,419,1.02,316],[875,394,.8,330],[935,433,.95,323],
      [974,459,.78,312],[701,562,.92,326],[756,565,.83,311],[630,720,.93,305],
    ],low,7,plants);
    model("火山礫の細い枯れ草",tuft,[
      [-292,-111,1.01,305],[-251,-46,.9,326],[-214,-46,.88,304],[-178,25,.82,309],
      [-84,303,.7,320],[8,311,.94,314],[82,357,.83,309],[171,350,.82,323],
      [237,400,.79,344],[558,336,.84,309],[575,319,.86,329],[623,294,.91,315],
      [739,361,.84,330],[818,381,.92,341],[857,367,.83,319],[885,371,.86,306],
      [932,376,.89,321],[999,438,.89,322],[573,581,.95,302],[355,715,.8,311],
    ],bounds(3.5,2.6),5.4,plants);
  }

  const sources=[
    ["国立公園局・クレーターズ・オブ・ザ・ムーンの地質図","https://irma.nps.gov/DataStore/Reference/Profile/2313650"],
    ["国立公園局・キャンプ場の溶岩と植生","https://parkplanning.nps.gov/showFile.cfm?projectID=24343&sfid=137614#page=35"],
    ["米国地質調査所・ノース・クレーターの溶岩、崖、噴石丘","https://pubs.usgs.gov/of/2004/1222/chapters/Ch10.pdf#page=13"],
    ["国立公園局・ノース・クレーター・フロー歩道","https://www.nps.gov/places/northcraterflowtrail.htm"],
  ];
  return {ground,features,props,colors,sources,shadeFrames};
}

// ラバ・フロー・キャンプ場

function createIdahoCampground({box, rod, oval, area, line, heading}) {
  const props = [];
  const features = [];
  const colors = {
    campAsphalt: "#706c65", campCinder: "#83796a", campConcrete: "#aaa899",
    campAisle: "#bdb9aa", campTrail: "#928575", campStripe: "#d0c7a9",
    campWalkway: "#b9b09b", campVerge: "#625a50",
  };

  function place(label, parts, u, v, scale, turn = 0, surface = false) {
    props.push({label, parts, at: [[u, v, scale, heading + turn]], surface});
  }

  function plot(material, u, v, z, w, d) {
    const outline = [[-.91,-.58],[-.46,-.96],[.66,-.95],[.99,-.34],
      [.86,.61],[.37,.96],[-.63,.91],[-1,.26]];
    features.push(area(material, outline.map(([x,y]) => [u+x*w,v+y*d]), 2.1, z));
  }

  function path(material, points, halfWidth) {
    features.push(line(material, points, halfWidth, 2.1));
  }

  // 明るいコンクリート卓と区画受付箱は黒い礫の上に置く。
  const table = [
    box(0,0,3.4,4.39,1.45,.46,"ash",.28),
    ...[-2.61,2.61].flatMap(y => [
      box(0,y,1.96,4.3,.67,.37,"steel",.15),
      ...[-2.73,2.73].map(x => rod(x,y,.19,x,y,1.94,.50,"slate")),
    ]),
    ...[-2.79,2.79].map(x => box(x,0,1.54,.67,1.12,1.54,"slate",.15)),
  ];
  const grill = [
    rod(0,0,.23,0,0,4.5,.65,"ink"), box(0,0,.13,1.69,1.55,.19,"slate"),
    box(0,0,4.46,2.27,1.41,.46,"deep",.12), box(0,-.97,5.15,2.17,.42,.86,"ink"),
    ...[-1.82,1.82].map(x => box(x,0,5.0,.34,1.05,.58,"ink")),
  ];
  const marker = [box(0,0,2.73,.79,.74,2.73,"wood",.08),
    box(0,.38,5.4,.83,.72,.49,"tan",.08), box(0,.81,4.11,.50,.24,.73,"ash",.05)];

  const dome = [
    oval(0,-.11,1.3,6.36,5.25,6.2,"sky"), box(0,-.03,.31,5.82,4.58,.36,"deep",.19),
    oval(0,4.28,1.96,3.07,1.54,3.18,"slate"),
    rod(-3.51,4.24,.42,0,4.82,4.74,.47,"ice"), rod(0,4.82,4.74,3.52,4.24,.42,.47,"ice"),
    rod(-5.84,-.36,.52,0,-1.18,7.07,.41,"steel"), rod(0,-1.18,7.07,5.76,-.36,.52,.39,"steel"),
  ];
  const ridgeTent = [];
  for(let i=0;i<8;i++) {
    const w=6.2-i*.76;
    ridgeTent.push(box(0,-.36,.63+i*.78,w,5.75,.60,i===0?"wood":"tan"));
  }
  ridgeTent.push(box(0,5.46,1.39,2.83,.57,1.39,"deep",.06),
    box(0,5.49,3.04,1.83,.53,1.23,"deep",.04),
    rod(-5.96,5.9,.46,0,5.91,6.67,.47,"wood"), rod(0,5.91,6.67,5.98,5.9,.46,.47,"wood"));

  const rv = [
    ...[-5.8,5.14].flatMap(y => [-3.55,3.55].map(x => oval(x,y,1.39,1.07,1.47,1.76,"ink"))),
    box(0,0,3.63,4.22,9.17,1.69,"ash",.47), box(0,-.55,6.29,4.19,8.62,2.31,"iv",.59),
    box(0,6.71,5.95,4.08,2.64,1.86,"steel",.51), box(0,8.47,6.19,3.47,.47,1.22,"deep",.26),
    box(0,-.54,8.68,3.97,8.45,.48,"iv",.31), box(.51,-1.48,9.12,1.45,2.04,.62,"steel",.3),
    ...[-1,1].flatMap(s => [
      box(s*4.22,-.68,4.56,.40,8.03,.40,"wood"),
      ...[-6.04,-2.54,4.75].map(y => box(s*4.25,y,6.58,.52,1.32,.89,"slate",.19)),
    ]),
    box(-4.26,1.0,5.56,.37,.93,1.72,"steel",.12),
    ...[-2.63,2.63].map(x => box(x,9.1,3.51,.66,.35,.49,"iv",.11)),
  ];
  const car = [
    ...[-3.8,3.8].flatMap(y => [-2.45,2.45].map(x => oval(x,y,.96,.76,1.13,1.38,"ink"))),
    box(0,0,2.0,3.13,6.19,1.55,"slate",.49),
    box(0,-.26,4.13,2.63,3.53,1.12,"deep",.38),
    box(0,-.55,5.19,2.49,2.6,.48,"steel",.29),
    ...[-2.08,2.08].map(x => box(x,5.92,2.64,.58,.34,.48,"iv",.12)),
  ];

  // 溶岩の窪みに舗装の引込みと礫の生活面を一組ずつ取る。
  const sites = [
    {bed:[533,430,-14,20,16], road:[[581,413,-17],[568,415,-16],[544,419,-14]],
      tent:[531,433,1.44,38], table:[544,430,1.24,12], grill:[523,424], marker:[558,423]},
    {bed:[617,522,-21,18,14], road:[[647,480,-21],[636,500,-21],[623,511,-21]],
      tent:[612,524,1.44,52], table:[625,523,1.19,-12], marker:[632,509]},
    {bed:[714,389,-17.5,25,18], road:[[683,323,-17],[689,345,-17.5],[695,369,-17.5],
      [709,378,-17.5],[725,363,-17.5],[735,329,-15.5],[751,320,-14]],
      vehicle:[rv,706,374,1.51,-27], table:[716,392,1.15,15], grill:[725,397]},
    {bed:[750,477,-21,18,12], road:[[746,465,-21],[737,467,-21],[730,473,-21]],
      table:[755,477,1.18,4], marker:[741,478]},
    {bed:[862,401,-17.5,20,15], road:[[883,444,-20],[873,429,-19.5],[871,410,-17.5]],
      tent:[857,398,1.24,24], table:[852,410,1.10,15]},
    {bed:[920,478,-21,16,14], road:[[895,445,-20],[907,455,-20],[917,469,-21]],
      table:[928,478,1.10,12]},
    {bed:[1008,282,-14,18,13], road:[[1006,320,-13],[1001,309,-13.5],[1006,286,-14]],
      vehicle:[car,1006,288,1.36,76], marker:[1009,303]},
    {bed:[1082,433,-21,17,12], road:[[1059,378,-18],[1071,397,-19],[1079,424,-21]]},
  ];
  for(const [index, site] of sites.entries()) {
    const number=index+1;
    plot("campCinder",...site.bed);
    path("campAsphalt",site.road,index===2?10.5:8.4);
    if(site.tent) place(`ラバ・フローのテント ${number}`,index===0?dome:ridgeTent,...site.tent);
    if(site.table) place(`区画のコンクリート卓 ${number}`,table,...site.table);
    if(site.grill) place(`区画の炭火用台 ${number}`,grill,...site.grill,1.0);
    if(site.marker) place(`区画の受付票箱 ${number}`,marker,...site.marker,.93,8);
    if(site.vehicle) {
      const [parts,u,v,size,turn]=site.vehicle;
      place(index===2?"引込みに停まるキャンピングカー":"場内入口側の乗用車",parts,u,v,size,turn);
    }
  }

  function gable(w, d, eave, rise, roof) {
    const parts=[];
    for(let y=-d;y<=d+.02;y+=.68) {
      const z=eave+rise*(1-Math.abs(y)/d);
      parts.push(box(0,y,z,w,.78,.83,roof));
    }
    for(let i=0;i<Math.ceil(rise);i++) {
      parts.push(box(0,0,eave+i,w-1,d*(1-i/rise)-.2,.55,"wood"));
    }
    return parts;
  }

  const brick = [
    box(0,0,.41,12.25,8.11,.41,"deep"), box(0,0,4.53,12.12,7.93,4.27,"tan",.11),
    box(0,0,8.40,12.21,8.01,1.09,"ash"),
    ...gable(13.72,9.25,9.52,1.94,"red"),
    ...[-1,1].flatMap(s=>[
      ...[-8.95,-5.06,3.75,8.48].map(x=>box(x,s*8.11,8.52,1.49,.39,.72,"slate",.05)),
      ...[-4.3,.24,4.43].map(y=>box(s*12.24,y,8.52,.41,1.51,.72,"slate",.05)),
      box(-.64,s*8.27,3.84,1.65,.59,3.82,"iv",.07),
      box(s*12.24,-3.4,3.78,.45,1.51,3.75,"iv",.06),
    ]),
    box(-.65,8.72,.14,2.15,1.63,.22,"ash"), box(-12.49,-3.41,.16,1.79,2.02,.22,"ash"),
    rod(3.81,-1.36,10.54,3.81,-1.36,13.35,.46,"steel"),
  ];
  plot("campConcrete",796,513,-21,26,27);
  path("campConcrete",[[808,477,-21],[803,493,-21],[804,508,-21]],5.5);
  for(let i=0;i<4;i++) {
    path("campStripe",[[810,486+i*4.6,-21],[816,488+i*4.6,-21]],1.12);
  }
  place("軽石煉瓦と連続高窓のミッション66共同便所",brick,796,513,1.48,-32);

  const log = [
    box(0,0,.47,10.52,6.65,.47,"slate"), box(0,0,4.35,10.30,6.36,4.17,"wood",.18),
    ...gable(11.92,8.57,8.92,4.68,"red"),
    ...[1.67,3.16,4.65,6.14,7.62].flatMap((z,i)=>[-1,1].flatMap(s=>[
      rod(-10.69,s*6.13,z,10.69,s*6.13,z,.72,i%2?"tea":"wood"),
      rod(s*10.09,-6.72,z,s*10.09,6.74,z,.67,i%2?"tea":"wood"),
    ])),
    ...[-7.18,-2.78,2.9,7.76].map(x=>rod(x,-6.47,.64,x+.72,-7.56,8.85,.58,"tea")),
    ...[-5.5,5.04].flatMap(x=>[
      box(x,6.88,3.64,1.56,.53,3.68,"tan",.11),
      box(x,7.38,3.86,1.15,.24,3.3,"deep",.09),
      box(x,7.15,.15,2.03,1.55,.20,"ash"),
    ]),
    box(.71,-6.85,6.93,1.36,.41,.63,"deep"),
  ];
  plot("campConcrete",948,356,-17.5,20,18);
  path("campConcrete",[[1011,338,-15.5],[992,342,-17.5],[972,348,-17.5],[956,352,-17.5]],5.1);
  place("赤い金属屋根と丸太の支えが残る東の便所",log,948,356,1.37,-24);

  const fee = [
    ...[-5.26,5.26].map(x=>box(x,0,4.29,.78,.89,4.28,"wood")),
    box(-.42,.38,5.57,5.29,.47,2.23,"tea",.18),
    box(-.47,1.04,5.77,4.40,.33,1.51,"iv",.18),
    box(-.44,1.36,6.45,4.1,.21,.39,"slate"),
    box(0,0,8.99,6.4,2.85,.62,"wood",.14),
    box(3.9,2.8,2.76,1.12,1.05,2.76,"deep",.11),
    box(3.9,3.89,3.98,.79,.31,.75,"steel",.06),
    box(3.9,4.1,3.87,.38,.21,.31,"sky"),
  ];
  const vault = [box(0,0,.36,5.4,4.32,.36,"deep"),
    box(0,0,3.35,5.18,4.2,3.15,"tan",.17), ...gable(5.78,4.88,6.42,1.74,"slate"),
    ...[-2.53,2.52].map(x=>box(x,4.34,2.65,1.54,.44,2.58,"wood",.12)),
    box(3.36,-1.16,8.13,.61,.59,1.52,"deep",.14)];
  const hydrate = [box(0,0,.22,2.5,2.19,.26,"ash",.18),
    box(0,.65,.44,1.38,.91,.22,"slate",.08), rod(0,-.62,.49,0,-.62,4.47,.55,"slate"),
    rod(0,-.62,4.18,0,.85,4.10,.49,"steel"), box(0,-.64,4.8,.88,.52,.25,"steel"),
    rod(0,.82,4.14,0,.91,3.49,.38,"steel")];
  plot("campConcrete",1107,253,-14,13,10);
  plot("campConcrete",1086,268,-14,16,12.6);
  path("campConcrete",[[1084,191,-7],[1095,220,-10.5],[1105,243,-14],[1107,254,-14]],5.3);
  path("campConcrete",[[1105,245,-14],[1100,251,-14],[1087,260,-14],[1086,265,-14]],4.25);
  place("キャンプ入口の案内板と自動料金機",fee,1107,253,1.16,-60);
  place("入口側の小さな汲み取り式便所",vault,1086,268,1.15,-48);
  for(const [u,v,z] of [[774,500,-21],[1098,243,-14]]) {
    plot("campConcrete",u,v,z,6.1,5.1);
    place(`排水枡の給水栓 ${u}`,hydrate,u,v,1.27,15);
  }

  // 煉瓦便所脇のＳ字路から、中央通路の両側に広がる二つの客席へ入る。
  const theatreWalk=[[813,458,-20],[803,476,-21],[793,492,-21],[779,502,-21],[766,505,-21],
    [746,501,-21],[726,493,-21],[705,496,-21],[686,509,-21],[656,518,-21],[638,532,-21],
    [634,542,-21],[638,551,-21]];
  features.push(line("campVerge",[[817,470,-20],[810,482,-21]],9.5,5));
  const nearShoulder=theatreWalk.slice(7).map(([u,v,z])=>[u+5,v+7,z]);
  features.push(line("campVerge",nearShoulder,13,7));
  path("campWalkway",theatreWalk,5.9);
  const seatPoint=(across,forward) => [650+.866*across+.5*forward,578-.5*across+.866*forward,-21];
  const seatFloor=[[-30,-24],[-12,-28],[12,-28],[30,-23],[35,10],[28,22],[4,27],[-25,24],[-35,10]];
  features.push(area("campConcrete",seatFloor.map(([x,y])=>seatPoint(x,y).slice(0,2)),2.4,-21));
  path("campAisle",[[638,551,-21],seatPoint(0,-23),seatPoint(0,28),seatPoint(0,39)],5.1);
  path("campTrail",[[638,551,-21],[617,559,-21],[609,581,-21],[612,607,-21],
    [614,630,-21],[630,704,-21],[657,765,-24]],4.4);

  const bench=[
    ...[-7.6,7.6].flatMap(x=>[
      rod(x,.7,.23,x,.7,2.39,.55,"slate"), rod(x,-.89,.26,x,-1.73,4.2,.51,"slate"),
    ]),
    box(0,.16,2.19,10.67,1.21,.40,"wood",.09),
    box(0,-1.41,3.85,10.69,.54,.76,"tea",.08),
  ];
  for(const side of [-1,1]) {
    for(const [i,forward] of [-20,-11,-2,7,16].entries()) {
      const [u,v]=seatPoint(side*(19.1-i*.77),forward);
      place(`野外講堂の木の長椅子 ${side} ${i+1}`,bench,u,v,1.17,60+side*8,true);
    }
  }
  const [projectorU,projectorV]=seatPoint(-.8,-24);
  place("客席後方の映写台",[box(0,0,.62,3.39,2.37,.62,"slate"),
    box(0,0,1.88,3.18,2.17,.89,"tan"),box(0,0,3.21,3.45,2.42,.50,"ash"),
    box(.75,.43,4.15,1.44,1.05,.51,"deep",.15)],projectorU,projectorV,1.07,60);

  // 舞台正面は北西を向く。横一文字の庇と木板の斜め側壁で戸口を囲む。
  const stagePoint=(x,y)=>[675-.866*x-.5*y,621+.5*x-.866*y];
  const stageBed=[[-15,-11],[14.5,-11],[14.5,10],[10,12],[-13.5,12],[-15.5,5]];
  features.push(area("campConcrete",stageBed.map(([x,y])=>stagePoint(x*1.45,y*1.45)),2.7,-21));
  const stage=[
    box(0,.24,.58,12.19,9.09,.59,"deep"), box(0,.34,1.02,11.93,8.9,.45,"slate",.15),
    box(0,-6.42,5.89,9.53,.73,4.65,"wood"),
    box(0,-5.52,6.28,5.55,.43,3.50,"ash",.10),
    box(3.43,-7.21,4.56,2.47,.46,3.86,"deep",.14),
    box(3.43,-7.69,4.49,1.96,.24,3.40,"tan",.08),
    box(3.43,-8.25,.34,2.75,1.17,.34,"slate",.12),
    box(0,8.52,.42,11.43,.95,.47,"slate"),
  ];
  for(const s of [-1,1]) {
    for(let i=0;i<15;i++) {
      const z=1.39+i*.70, x=s*(11.03-z*.25);
      stage.push(box(x,-.32,z,.82,7.28,.54,"tea"));
    }
    stage.push(rod(s*11.07,7.23,1.2,s*8.11,7.23,11.94,.62,"wood"));
  }
  for(let y=-7.81;y<=8.04;y+=.68) {
    const top=11.10+(y+7.81)*.06;
    stage.push(box(0,y,top,8.42,.80,.63,"tea"));
  }
  stage.push(box(0,7.73,11.83,8.8,.61,.63,"wood"));
  place("北西に開く木板屋根の野外講堂舞台",stage,675,621,1.45,-120);

  const sources=[
    ["国立公園局・ラバ・フロー・キャンプ場と区画の設備","https://www.nps.gov/crmo/planyourvisit/camping.htm"],
    ["国立公園局・区画、給水と野外講堂の配置図","https://parkplanning.nps.gov/showFile.cfm?projectID=88729&sfid=374295#page=42"],
    ["国立公園局・野外講堂の正面と煉瓦便所からの案内","https://www.nps.gov/planyourvisit/event-details.htm?id=5FFE7710-B784-04C3-71D05951F4D20F50"],
    ["アイダホ州・共同便所の軽石煉瓦と連続高窓","https://history.idaho.gov/wp-content/uploads/Craters_of_the_Moon_Mission_66_100006698.pdf#page=111"],
    ["アイダホ州・丸太便所の屋根と軒の支え","https://history.idaho.gov/wp-content/uploads/Craters_of_the_Moon_Mission_66_100006698.pdf#page=134"],
  ];
  return {props,features,colors,sources};
}

(() => {
  const {heading,pitch}=battleArt.camera;
  const yaw=heading*Math.PI/180, sine=Math.sin(yaw), cosine=Math.cos(yaw);
  const [enemyGate]=battleArt.fieldLayout.forts;
  const field=([u,v])=>[-(u-500)*sine-v*cosine,(u-500)*cosine-v*sine];
  const box=(x,y,z,rx,ry,rz,material,round=0)=>`b ${x} ${y} ${z} ${rx} ${ry} ${rz} ${round} ${material}`;
  const rod=(x,y,z,ex,ey,ez,r,material)=>`l ${x} ${y} ${z} ${ex} ${ey} ${ez} ${r} ${material}`;
  const oval=(x,y,z,rx,ry,rz,material)=>`e ${x} ${y} ${z} ${rx} ${ry} ${rz} ${material}`;
  const clamp=(n,min,max)=>Math.min(max,Math.max(min,n));
  const mix=(a,b,t)=>a+(b-a)*t;
  const smooth=n=>{const t=clamp(n,0,1);return t*t*(3-2*t);};
  const rect=(u0,u1,v0,v1)=>[[u0,v0],[u1,v0],[u1,v1],[u0,v1]];
  function orient(u,v,angle,du,dv) {
    const turn=angle*Math.PI/180,s=Math.sin(turn),c=Math.cos(turn);
    return [u+c*du-s*dv,v+s*du+c*dv];
  }
  const rgbColor=hex=>{
    const n=Number.parseInt(hex.slice(1),16);
    return (0xff000000|((n&255)<<16)|(n&0xff00)|(n>>>16))>>>0;
  };

  function grade(points) {
    const segments=points.slice(1).map(([u,v,z],i)=>{
      const [a,b,h]=points[i], du=u-a,dv=v-b;
      return {a,b,h,du,dv,dz:z-h,inverse:1/(du*du+dv*dv || 1)};
    });
    return (u,v)=>{
      let best=Infinity, level=points[0][2];
      for(const {a,b,h,du,dv,dz,inverse} of segments) {
        const x=u-a,y=v-b,t=clamp((x*du+y*dv)*inverse,0,1);
        const distance=(x-t*du)**2+(y-t*dv)**2;
        if(distance<best){best=distance;level=h+t*dz;}
      }
      return level;
    };
  }

  const area=(material,points,edge=5,level=null)=>({shape:"area",material,points:points.map(field),edge,level});
  const line=(material,points,width,edge=3,level=points.every(p=>p.length===3)?grade(points):null)=>
    ({shape:"line",material,points:points.map(field),width,edge,level});
  const highway=[[-647,-8,13],[-286,-76,7],[-151,-244,3],[-55,-334,0],[126,-446,-1],
    [319,-553,-5],[561,-646,-8],[779,-735,-14],[1162,-883,-20],[1511,-953,-20]];
  const loopRoad=[[-286,-76,7],[-249,36,3.5],[-221,93,0],[-119,225,0],[117,249,0],
    [343,224,0],[529,160,0],[678,105,0],[739,60,0],[779,-54,0],[824,-132,0],
    [963,-148,0],[1117,-119,0],[1191,7,0],[1213,235,-11],[1141,451,-25],
    [1002,667,-24],[755,863,-16],[574,1001,-14]];
  const entryWalk=[[59,0,0],[101,5,0],[151,28,0],[193,26,0],[263,3,0],[354,-39,0],
    [509,-57,0],[650,-24,0],[730,4,0],[792,30,0],[831,21,0],[891,3,0],[945,0,0]];
  const branch=[[849,16,0],[866,92,0],[877,124,0],[872,188,0],[867,216,-2],[861,247,-5],[862,267,-8]];
  const campground=[[862,267,-8],[807,294,-11],[751,320,-14],[653,324,-18],[623,388,-16],
    [581,413,-17],[577,456,-18],[647,480,-21],[753,464,-21],[813,458,-20],[895,445,-20],
    [974,411,-22],[1028,363,-17],[1006,320,-13],[936,268,-12],[862,267,-8]];
  const campAccess=[[936,268,-12],[1009,236,-11],[1084,191,-7],[1211,192,-9]];
  const campOtherAccess=[[1028,363,-17],[1097,395,-20],[1155,412,-22]];
  const picnicWalk=[[193,26,0],[210,-61,0],[219,-145,0],[237,-227,0],[267,-256,0],
    [346,-261,0],[399,-254,0],[473,-271,0],[531,-255,0],[583,-208,0],[612,-174,0]];
  const staffRoad=[[163,-280,0],[201,-320,-3.5],[247,-349,-7],[319,-365,-7],[385,-369,-7],
    [444,-385,-7],[484,-407,-8],[531,-429,-10],[596,-386,-10],[585,-259,0],[612,-185,0],[621,126,0]];
  const housesRoad=[[596,-386,-10],[626,-369,-10.5],[655,-360,-10.5],[687,-345,-10.5]];
  const eastLot=[[179,221,0],[211,186,0],[249,141,0],[321,103,0],[411,113,0],[454,154,0],[478,182,0]];
  const westLot=[[-171,142],[-152,128],[-96,127],[-41,131],[18,134],[67,140],[111,146],[123,165],
    [106,191],[70,208],[-8,216],[-92,208],[-141,198],[-173,173]];
  const westIsland=[[-142,171],[-126,162],[-76,162],[-31,166],[31,171],[55,181],[29,187],
    [-28,182],[-76,181],[-125,178]];
  const flowParking=[[988,673,-24],[933,682,-25],[861,711,-24],[793,747,-23],[751,795,-25],[715,839,-24]];
  const flowTrail=[[751,795,-25],[693,794,-23],[657,765,-23],[630,704,-20],[614,651,-21],[628,611,-21]];
  const homes=[
    [425,-427,-7,2.00,-10,34,17,"clay"], [499,-491,-10.5,1.85,3,32,18,"red"],
    [593,-478,-10.5,1.80,16,31,18,"clay"], [680,-394,-10.5,1.77,23,30,16,"red"],
  ];
  const homeJoins=[[432,-383,-7],[509,-420,-9.1],[596,-386,-10],[675,-351,-10.5]];

  const colors={
    sky:"#a09b84", ground:"#9f9278", cinder:"#857968", verge:"#9d8b69", sparseGrass:"#a38d66",
    sageGrass:"#8f8969", lawn:"#8a915e", planter:"#8c7d5e", pavers:"#c3b398", walkway:"#c8b9a3",
    curb:"#a99c83", asphalt:"#605e59", parking:"#6c6860", lotAsphalt:"#565650", staffAsphalt:"#605c55",
    roadShoulder:"#8a7c68", centerLine:"#b4a169",
    whiteLine:"#d8cdb4", tactile:"#c8a450", flagstone:"#a99478", basalt:"#53514b", campRoad:"#66635a",
  };
  const walkableMaterials=Object.keys(colors).filter(name=>!["sky","basalt"].includes(name));

  function routeFeatures(material,points,width,curb="roadShoulder") {
    return [line(curb,points,width+4.2,5.1),line(material,points,width,2.1)];
  }

  function stripeSegments(points,skip) {
    const result=[];
    for(let i=0;i<points.length-1;i++) {
      if(skip.includes(i))continue;
      const a=points[i], b=points[i+1], length=Math.hypot(b[0]-a[0],b[1]-a[1]);
      for(let t=7;t+8<length;t+=26) {
        const end=Math.min(t+13,length);
        result.push(line("centerLine",[a.map((p,k)=>mix(p,b[k],t/length)),a.map((p,k)=>mix(p,b[k],end/length))],2.2,1,null));
      }
    }
    return result;
  }

  function crosswalk(u,v,headingU,headingV,count,spacing,halfLength) {
    const distance=Math.hypot(headingU,headingV),du=headingU/distance,dv=headingV/distance;
    return Array.from({length:count},(_,i)=>{
      const d=(i-(count-1)/2)*spacing, a=u+d*du,b=v+d*dv;
      return line("whiteLine",[[a-halfLength*dv,b+halfLength*du],[a+halfLength*dv,b-halfLength*du]],2.22,.54,0);
    });
  }

  function parkFeatures() {
    const surfaces=[
      area("flagstone",rect(-132,57,-113,57),8,0),
      area("pavers",[[-142,45],[-34,51],[43,54],[75,33],[66,8],[91,-20],[47,-41],[-54,-27],[-136,-3]],9,0),
      area("planter",[[-83,70],[-28,90],[15,121],[86,126],[123,100],[144,81],[118,54],[91,48],
        [54,62],[-29,63]],8,0),
      area("lawn",[[196,-244],[220,-302],[280,-341],[390,-354],[482,-356],[531,-310],[512,-272],
        [456,-239],[356,-232]],8,0),
      area("staffAsphalt",[[169,-367],[204,-417],[367,-464],[475,-444],[514,-412],[481,-367],
        [414,-339],[288,-340],[226,-349]],6,-7),
      ...routeFeatures("asphalt",highway,23),
      ...routeFeatures("asphalt",loopRoad,16.3),
      area("curb",westLot,3.3,0),area("lotAsphalt",westLot,8.7,0),
      ...routeFeatures("lotAsphalt",[[-174,155,0],[-159,165,0],[-138,173,0]],13,"curb"),
      ...routeFeatures("lotAsphalt",[[77,183,0],[106,196,0],[129,222,0],[133,246,0]],12.2,"curb"),
      area("flagstone",westIsland,2,0),area("planter",westIsland,6.5,0),
      ...routeFeatures("parking",eastLot,18.6),
      area("planter",[[312,131],[355,137],[401,156],[416,167],[405,180],[362,170],[316,152]],4,0),
      ...routeFeatures("parking",staffRoad,13.2),
      ...routeFeatures("parking",housesRoad,9.2),
      area("gravel",rect(208,390,-439,-373),2.6,-7),
      ...routeFeatures("walkway",picnicWalk,6.7,"curb"),
      ...routeFeatures("walkway",[[162,28,0],[173,63,0],[188,100,0],[218,112,0],[246,139,0]],5.2,"curb"),
      ...routeFeatures("walkway",[[-103,113,0],[-43,116,0],[8,121,0],[55,129,0],[82,135,0],[111,145,0]],5.25,"curb"),
      ...routeFeatures("walkway",entryWalk,8.5,"curb"),
      ...routeFeatures("walkway",entryWalk.slice(0,4),13.5,"curb"),
      ...routeFeatures("walkway",branch,7.4,"curb"),
      ...routeFeatures("campRoad",campground,10.3),
      ...routeFeatures("campRoad",campAccess,11),
      ...routeFeatures("campRoad",campOtherAccess,11),
      ...routeFeatures("parking",flowParking,15.2),
      ...routeFeatures("walkway",flowTrail,4.2,"curb"),
      ...stripeSegments(highway,[]), ...stripeSegments(loopRoad,[0,1,7,8,9,13,14]),
      line("asphalt",[[741,51,0],[779,-54,0]],14,1.1),
      line("staffAsphalt",[[612,-61,0],[618,-17,0]],14,1.1),
      ...crosswalk(616,-32,1,.12,4,7.7,9.3),
      ...crosswalk(762,15,.98,.32,5,7.1,9.7),
      line("tactile",[[596,-36,0],[599,-35,0]],5.2,.7,0),
      line("tactile",[[631,-26,0],[635,-25,0]],5.2,.7,0),
      line("tactile",[[731,5,0],[735,6,0]],7,.8,0),line("tactile",[[785,26,0],[790,28,0]],7,.8,0),
    ];
    for(let i=0;i<9;i++) {
      const u=-145+24*i, a=132+Math.max(0,u+95)*.086, b=196+((u+85)**2)*-.00072;
      surfaces.push(line("whiteLine",[[u,a],[u+4,a+23]],2.32,.53,null),
        line("whiteLine",[[u,b-12],[u+4,b+11]],2.32,.53,null));
      if(i!==8)surfaces.push(line("curb",[[u+8,a+4],[u+17,a+4]],1.55,.43,null));
    }
    for(let i=0;i<8;i++) {
      const u=256+i*21, v=106+((i-3.5)**2)*2.4;
      surfaces.push(line("whiteLine",[[u,v-6],[u+6,v+12]],2.24,.56,null));
    }
    for(let i=0;i<11;i++) {
      const u=228+24*i,v=-344-3*Math.sin(u*.012);
      surfaces.push(line("whiteLine",[[u,v],[u+6,v-17]],2.22,.58,null),
        line("curb",[[u+10,v-3],[u+19,v-3]],1.66,.62,null));
    }
    for(const [i,[u,v,z,size,turn,ru,rv]] of homes.entries()) {
      const lot=rect(-ru-12,ru+12,-rv-9,rv+15).map(([a,b])=>orient(u,v,turn,a,b));
      const yard=rect(-ru-6,ru+5,rv-4,rv+14).map(([a,b])=>orient(u,v,turn,a,b));
      const steps=rect(-1,10,rv-3,rv+8).map(([a,b])=>orient(u,v,turn,a,b));
      const doorstep=[...orient(u,v,turn,5,rv+6),z], garden=[...orient(u,v,turn,10,rv+15),z];
      surfaces.push(area("verge",lot,7,z),area(i%2?"sageGrass":"sparseGrass",yard,3.5,z),
        area("flagstone",steps,2.0,z),line("walkway",[doorstep,garden,homeJoins[i]],4.5,1.6));
    }
    return surfaces;
  }

  const materialColors={...colors,gravel:"#a8977b"};
  walkableMaterials.push("gravel");
  const kits={box,rod,oval,field,area,line,heading};
  function components(terrainZ,materialAt) {
    const kit={...kits,terrainZ,materialAt};
    return [idahoLava(kit),createIdahoCampground(kit)];
  }
  const [lava,camp]=components();
  const terrain={base:"land",colors:{...materialColors,...lava.colors,...camp.colors},walkableMaterials,
    features:[...lava.features,...parkFeatures(),...camp.features]};

  function baseGround(u,v,wide,detail) {
    if(v>215) {
      const down=smooth((v-214)/155);
      return [down*(-15.5-7.5*smooth((v-385)/250)+8.2*(wide-.45)+3*(detail-.45)),
        down>.46?"basalt":wide>.62?"verge":"cinder"];
    }
    if(v< -205) {
      const bank=smooth((-v-230)/190), raised=32*smooth((145-u)/320)+38*smooth((-v-550)/390)-10;
      return [bank*(raised+5*(wide-.52)),wide>.6?"sageGrass":"sparseGrass"];
    }
    return [0,wide>.66?"verge":wide<.37?"cinder":"ground"];
  }

  function buildTerrain(renderer,camera) {
    const grid=createFieldTerrainGrid(), {cell,half,width,area:count,ramp,noise,hash}=grid;
    const heights=new Uint8Array(count), top=new Uint16Array(count), walls=new Uint16Array(count);
    const court=17, lights=[.60,.72,.82,.91,1,1.1,1.21], ramps={}, names=[];
    for(const [name,hex] of Object.entries(terrain.colors)) {
      const color=Number.parseInt(hex.slice(1),16), channels=[color>>>16,(color>>8)&255,color&255];
      ramps[name]=ramp(...lights.map(light=>channels.reduce((n,c)=>(n<<8)|clamp(Math.round(c*light),0,255),0)));
      for(let i=0;i<lights.length;i++)names[ramps[name]+i]=name;
    }
    const patches=indexTerrainFeatures(terrain.features);
    let highest=court;
    for(let row=0;row<width;row++) {
      const u=500+(row-half)*cell;
      for(let col=0;col<width;col++) {
        const v=(half-col)*cell,i=row*width+col;
        const side=-(u-500)*sine-v*cosine, depth=(u-500)*cosine-v*sine;
        const wide=noise(u/104+7,v/84-2), detail=noise(u/23,v/23+5), grain=hash(row,col);
        let [z,material]=lava.ground(u,v,wide,detail,grain)??baseGround(u,v,wide,detail);
        for(const patch of patches(side,depth)) {
          const weight=patch.weight(side,depth);
          if(weight<.23)continue;
          if(weight>.43)material=patch.material;
          if(patch.level!==null) {
            const level=typeof patch.level==="function"?patch.level(u,v):patch.level;
            z=mix(z,level,smooth((weight-.23)/.47));
          }
        }
        if(u>=48 && u<=956 && Math.abs(v)<=200) {
          z=0;
          if(!walkableMaterials.includes(material))material="ground";
        }
        const road=/phalt|parking|shoulder|campRoad/i.test(material);
        const concrete=/Paving|pavers|walkway/i.test(material);
        let tone=4+(wide>.65?1:0)-(detail<.32?1:0);
        if(road)tone=4+(detail>.71?1:0)-(grain<.065?1:0);
        else if(concrete)tone=4-(Math.abs(v%19)<1.3 || Math.abs((u+(Math.floor(v/19)&1)*13)%32)<1.1?1:0);
        else tone+=(grain>.91?1:0)-(grain<.07?1:0);
        const base=ramps[material];
        if(!base)throw new Error(`アイダホの地形素材がありません ${material}`);
        const layer=clamp(Math.round(z/cell)+court,1,64);
        heights[i]=layer;top[i]=base+clamp(tone,0,lights.length-1);walls[i]=base;
        highest=Math.max(highest,layer);
      }
    }
    for(let row=1;row<width-1;row++) for(let col=1;col<width-1;col++) {
      const i=row*width+col;
      const slope=(heights[i+width]-heights[i-width])+(heights[i+1]-heights[i-1])*.63;
      if(Math.abs(slope)<2)continue;
      const base=walls[i], tone=top[i]-base;
      top[i]=base+clamp(tone+(slope>2?-1:1),0,lights.length-1);
    }
    const drawn=bakeFieldTerrain(renderer,camera,grid,court,heights,top,highest,(row,col,i,z)=>
      walls[i]+clamp(2+(z%6===1?1:0)+(hash(row+z,col)>.89?1:0),0,lights.length-1));
    return {...drawn,materialAt(u,v) {
      const row=Math.round((u-500)/cell)+half,col=half-Math.round(v/cell);
      return names[top[row*width+col]];
    }};
  }

  function primitives(origin,size) {
    const local=(u,v,z)=>[-(v-origin[1])/size,(u-origin[0])/size,z/size];
    const solid=(u0,u1,v0,v1,z0,z1,material)=>box(...local((u0+u1)/2,(v0+v1)/2,(z0+z1)/2),
      (v1-v0)/(2*size),(u1-u0)/(2*size),(z1-z0)/(2*size),material);
    const bar=(a,b,r,material)=>rod(...local(...a),...local(...b),r/size,material);
    const ell=(u,v,z,ru,rv,rz,material)=>oval(...local(u,v,z),rv/size,ru/size,rz/size,material);
    return {solid,bar,ell};
  }

  const fortScale=2.35, fortOrigin=[-20,-27], fortBounds={radius:52,height:31};
  function visitorCenter() {
    const {solid,bar}=primitives(fortOrigin,fortScale), parts=[];
    function room(u0,u1,v0,v1,z,wall="wood",roof="iv") {
      parts.push(solid(u0,u1,v0,v1,0,3.6,"ash"),solid(u0,u1,v0,v1,2.4,z-2,wall),
        solid(u0-2.2,u1+2.2,v0-2.2,v1+2.2,z-4.4,z+.5,"deep"),
        solid(u0+1.9,u1-1.9,v0+1.55,v1-1.55,z-.65,z+1.85,roof));
    }
    room(-122,45,-100,-10,24,"wood","ash");
    room(28,54,-77,-17,27,"wood","ash");
    room(-123,-56,-8,41,36,"tea");
    room(-94,59,-17,51,31);
    room(-74,54,10,51,49,"tea");
    room(15,81,-102,-74,34,"wood","ash");
    room(31,63,-39,16,28);

    function windowSouth(u0,u1,v,z0,z1,panels,split) {
      parts.push(solid(u0,u1,v-1,v+2.3,z0,z1,"steel"));
      for(let n=0;n<panels;n++) {
        const a=mix(u0,u1,n/panels),b=mix(u0,u1,(n+1)/panels);
        parts.push(solid(a+1.8,b-1.25,v+.5,v+2.7,z0+2.1,z1-1.7,"slate"),
          solid(a+2,b-1.1,v+.5,v+2.81,z0+2.2,z0+5.1,"ice"));
        if(split)parts.push(solid(a,b,v+1.5,v+2.9,z0+10.6,z0+12.4,"steel"));
      }
    }
    windowSouth(-66,-18,51,8,39,2,false);
    windowSouth(-14,35,51,8,39,2,false);
    windowSouth(-114,-79,41,7.5,26.2,2,true);
    windowSouth(23,74,-74,8,25.5,4,true);
    parts.push(solid(37.5,44.5,50.9,53.2,21,28,"clay"),solid(39.2,42.9,51.8,54,22,26,"tan"),
      solid(38.7,43.4,51.3,53.7,14.5,18.3,"moss"));
    for(const u of [-78,-17,43]) for(let h=6;h<37;h+=5.3) {
      parts.push(solid(u-3,u+3,50.3,52.4,h,h+1.35,h%2>1?"wood":"clay"));
    }
    for(let i=0;i<10;i++) {
      const u=-111+i*13.5, z=5+(i%2)*.6;
      parts.push(solid(u,u+7,-101.8,-99,z,z+2,"clay"));
    }
    for(const u of [-93,-71,-49,-28,-9,15,32]) {
      parts.push(solid(u,u+7.2,-102,-98.8,14.9,20.2,"steel"),solid(u+1.35,u+5.8,-102.7,-101,16,19,"slate"));
    }
    for(const v of [-96,-85])parts.push(solid(80.3,83.5,v-2.2,v+2.2,15,23,"steel"),
      solid(82,85,v-1.2,v+1.2,16,22,"slate"));

    // 東の副玄関。外壁の開口を抜き、左右に銀色の扉枠を残す。
    parts.push(solid(52,66,-8.7,8.7,0,20.8,"void"),solid(49.5,52,-9.8,9.8,0,20.5,"ink"),
      solid(53,65.5,-12.5,-8.25,0,20.9,"slate"),solid(53,65.5,8.25,12.5,0,20.9,"slate"),
      solid(62.5,66,-12.8,12.8,19.7,22.3,"steel"),
      solid(62.8,65,-12.9,-10.3,0,20.9,"steel"),solid(62.8,65,10.3,12.9,0,20.9,"steel"),
      solid(52,68.4,-16.3,16.3,22.8,26.3,"deep"),solid(53,67.8,-15,15,26,27.6,"ash"),
      solid(63,67.5,-17.5,-14,0,22.9,"wood"),solid(63,67.5,14,17.5,0,22.9,"wood"),
      solid(61.7,67.8,-12,12,0,1.9,"tan"));
    for(const v of [-8.3,8.3])parts.push(bar([64.1,v,1.2],[64.1,v,19],.94,"foam"));
    // 西の主玄関は南西の前庭側に面する。
    parts.push(solid(-57,-53,8,25,0,20,"ink"),solid(-59,-55,8,25,19,22,"steel"),
      solid(-68,-55,5,29,22,24.4,"deep"));
    for(const v of [6,28])parts.push(bar([-67,v,1],[-67,v,22],1.37,"wood"));
    return parts;
  }

  const fort=visitorCenter();
  const fortColors={
    wood:["#77594c","#a17e64","#b79876"],tea:["#795a4e","#ac876b","#c4a287"],
    clay:["#754c46","#a36e5c","#ba8a6c"],ash:["#857d70","#a99f8c","#c7baa5"],
    tan:["#918374","#bbac93","#dcc9a8"],iv:["#aba391","#d0c7b3","#ddd8c6"],
    deep:["#302b29","#49433d","#635b54"],ink:["#201a24","#262026","#3b3331"],
    slate:["#293132","#3f4b47","#58645d"],ice:["#686b5e","#898b77","#a4a28e"],
    steel:["#686e68","#a5afa2","#c8cec0"],foam:["#92988e","#bbc4b6","#dce2cf"],
    moss:["#405347","#617362","#82978b"],
  };

  function palette(renderer,paletteColors) {
    const output=[0];
    for(const [name,tones] of Object.entries(paletteColors)) {
      const bright=Math.max(...renderer.sculpt(box(0,0,1,1,1,1,name)).data);
      tones.forEach((color,i)=>{output[bright-2+i]=rgbColor(color);});
    }
    return output;
  }

  function parkProps(terrainZ) {
    const props=[];
    function scenery(label,u,v,size,shape,angle=heading,z=terrainZ(u,v),surface=false) {
      const parts=[], recipe=primitives([0,0],size);
      shape(recipe,parts);
      props.push({label,parts,surface,at:[[u,v,size,angle,null,1,z-terrainZ(u,v)]]});
    }
    scenery("維持管理棟",299,-404,2.70,({solid},p)=>{
      p.push(solid(-83,82,-24,24,0,19,"tan"),solid(-84,83,-25,25,18.5,21.2,"iv"));
      for(let i=0;i<13;i++) {
        const u=-73+i*12;
        p.push(solid(u-4.5,u+4.5,22,25,.7,14.6,"deep"),solid(u-3.1,u+3.1,23,25,4.7,13.2,"ash"),
          solid(u-3.5,u+3.5,23,26,10,12,"slate"));
      }
    },heading,-7);
    for(const [i,[u,v,z,size,turn,ru,rv,roof]] of homes.entries()) {
      scenery(`職員住宅 ${i+1}`,u,v,size,({solid,bar},p)=>{
        p.push(solid(-ru,ru,-rv,rv,0,16,"tan"),solid(-ru+.8,ru-.8,-rv+.65,rv-.6,2.7,15.7,"wood"));
        for(let j=-6;j<=6;j++) {
          const w=j*(rv+3)/6,h=16+9*(1-Math.abs(j)/6);
          p.push(solid(-ru-2,ru+2,w-2.05,w+2.05,h-1.8,h+1.2,roof));
          if(Math.abs(j)<6)p.push(solid(-ru,ru,w-2.1,w+2.1,15,h,"wood"));
        }
        for(const s of [-.71,-.24,.46,.77]) {
          const a=ru*s;
          p.push(solid(a-3.1,a+3.1,rv-1,rv+1.35,6,12.5,"steel"),solid(a-1.8,a+2,rv-.5,rv+1.49,7.2,11.7,"slate"));
        }
        p.push(solid(2,8,rv-.5,rv+1.4,0,10.3,"deep"),solid(1,9,rv+1,rv+6,0,1.5,"ash"),
          solid(-ru*.32,-ru*.23,-6,-1,22,29,"wood"));
        bar([-ru-1,0,26],[ru+2,0,26],1.05,roof);
      },heading+turn,z);
    }
    for(let i=0;i<7;i++) {
      const u=187+i*47, v=-338-3*Math.sin(i*.59);
      scenery(`ピクニック帯の煉瓦塀 ${i+1}`,u,v,1.58,({solid},p)=>{
        p.push(solid(-24,24,-2.7,2.7,0,8.1,"wood"),solid(-24,24,-3.2,3.2,7.5,9.3,"tan"));
      },heading,terrainZ(u,v),true);
    }
    for(const [label,u,v,size] of [["芝の卓 東",283,-292,1.24],["芝の卓 中",362,-308,1.12],
      ["芝の卓 西",451,-276,1.2],["玄関脇のベンチ",43,88,1.16]]) {
      scenery(label,u,v,size,({solid,bar},p)=>{
        p.push(solid(-10.5,10.5,-4.0,4.0,5.7,7.8,"tan"));
        for(const x of [-7.7,7.7])p.push(bar([x,-5.5,.8],[x,0,6.2],1.13,"wood"),
          bar([x,5.5,.8],[x,0,6.2],1.13,"wood"));
        for(const y of [-6,6])p.push(solid(-10.3,10.3,y-1.2,y+1.2,3.2,4.7,"wood"));
      });
    }
    const trees=[
      [251,-300,37,"pine"],[336,-268,46,"pine"],[397,-327,34,"pine"],[491,-293,38,"willow"],
      [209,-324,27,"pine"],[369,-326,26,"pine"],[259,-459,31,"pine"],[368,-453,37,"pine"],
      [436,-462,29,"pine"],[549,-489,27,"pine"],[558,-452,34,"pine"],[636,-426,32,"pine"],
      [654,-457,28,"pine"],[718,-400,35,"pine"],[-38,83,15,"willow"],[49,103,19,"pine"],[-97,113,17,"willow"],
    ];
    for(const [i,[u,v,h,form]] of trees.entries()) {
      scenery(`園地の樹木 ${i+1}`,u,v,1.50,({bar,ell},p)=>{
        p.push(bar([0,0,0],[1,-2,h*.90],1.65,"wood"));
        if(form==="pine") {
          for(let j=0;j<6;j++) {
            const height=h*(.32+j*.115), reach=h*(.235-j*.035), drift=(j%2-.5)*h*.075;
            p.push(ell(drift,-1,height,reach,reach*.85,h*.105,j%3===1?"deep":"moss"));
            for(const turn of [-1,1])p.push(bar([drift,0,height+2],[turn*reach,-2,height-1],
              j>3?1.25:1.75,"moss"));
          }
        } else {
          for(const [a,b,c] of [[-10,4,.55],[11,5,.61],[6,-8,.71],[-5,-6,.79],[0,0,.91]]) {
            p.push(bar([0,0,h*.30],[a*.72,b*.69,h*c],1.65,"wood"),
              ell(a,b,h*c,h*.17,h*.14,h*.24,c>.75?"moss":"lime"));
          }
        }
      },heading+(i%3-1)*18);
    }
    for(const [u,v,s] of [[-121,170,1],[-98,169,1.08],[-65,172,.94],[-38,171,.87],[-3,175,1.04],[25,177,.8],
      [-69,82,.95],[-48,103,.84],[-7,96,.96],[26,106,.82],[63,113,.76]]) {
      scenery(`植栽帯の低木 ${u}`,u,v,s,({ell},p)=>{
        p.push(ell(-2,0,2.6,4.9,3.6,2.4,"moss"),ell(2,1,3.7,5.3,4.4,3.7,"lime"),
          ell(4,-2,2.0,4.2,4.8,2.1,"moss"));
      },heading,terrainZ(u,v),true);
    }
    const stops=[[-126,135],[-75,135],[-53,136],[-32,138],[-7,141],[16,143],[38,146],[55,148],
      [239,-347],[263,-349],[286,-350],[315,-350],[335,-349],[361,-349],[385,-346],[408,-346],[433,-346],[457,-346]];
    props.push({label:"来訪者用と職員用の車止め",parts:[box(0,0,1.25,1.42,4.0,1.05,"ash")],surface:true,
      at:stops.map(([u,v])=>[u,v,.9,heading+4])});

    const cars=[[-133,143,8,20,-9],[-85,143,9,21,-8],[-36,145,8,19,-7],[11,149,8,21,-7],
      [-61,196,9,19,-9],[-14,196,8,19,-12],[35,195,8,22,-14],
      [260,-355,8,16,-12],[308,-356,8,17,-11],[356,-359,9,18,-9],[403,-359,8,18,-8],[450,-357,8,18,-7]];
    for(const [i,[u,v,w,length,turn]] of cars.entries()) {
      scenery(`公園の駐車列 ${i+1}`,u,v,1.14,({solid,ell},p)=>{
        const paint=["iv","slate","tea","iv","clay","steel"][i%6];
        p.push(solid(-w*.5,w*.5,-length*.5,length*.5,1.5,5.8,paint),
          solid(-w*.45,w*.45,-length*.25,length*.30,5.4,8.2,paint),
          solid(-w*.40,w*.40,length*.26,length*.31,6.25,7.7,"deep"));
        for(const a of [-1,1])for(const b of [-1,1])p.push(ell(a*w*.48,b*length*.27,2.4,1.45,2.3,2.3,"deep"));
      },heading+turn);
    }
    return props;
  }

  function parkFrames(frame) {
    const cache=new WeakMap();
    const replacements=new Map([
      ["#4c5c46","#48513e"],["#698b59","#646e4d"],["#a6b77d","#87936c"],
      ["#7f8b45","#5b6947"],["#b9c65c","#7d885a"],["#e1e99b","#abb88a"],
      ["#30273c","#383e34"],["#49435c","#49513d"],["#686282","#686e56"],
    ].map(([a,b])=>[rgbColor(a),rgbColor(b)]));
    return (name,...args)=>{
      const original=frame(name,...args);
      if(!name.startsWith("園地の樹木") && !name.startsWith("植栽帯の低木"))return original;
      if(!cache.has(original)) {
        const pixels=original.pixels.slice(), colors=new Uint32Array(pixels.buffer);
        for(let i=0;i<colors.length;i++)colors[i]=replacements.get(colors[i])??colors[i];
        cache.set(original,{...original,pixels});
      }
      return cache.get(original);
    };
  }

  const sources=[
    ["ロバート・リンバート・ビジターセンターの敷地図と歩道","https://parkplanning.nps.gov/showFile.cfm?projectID=88729&sfid=374295#page=60"],
    ["アイダホ州史跡台帳・東の副玄関の写真","https://history.idaho.gov/wp-content/uploads/Craters_of_the_Moon_Mission_66_100006698.pdf#page=92"],
    ["アイダホ州史跡台帳・南面の大窓","https://history.idaho.gov/wp-content/uploads/Craters_of_the_Moon_Mission_66_100006698.pdf#page=91"],
    ["国立公園局・センテニアル・トレイル","https://www.nps.gov/crmo/planyourvisit/accessibility.htm"],
    ["国立公園局・ラバ・フロー・キャンプ場","https://www.nps.gov/crmo/planyourvisit/camping.htm"],
    ["米国農務省・2025年9月23日の正射写真","https://apps.geo.fpac.usda.gov/geo-imagery/rest/services/naip/conus_naip/ImageServer/query?where=OBJECTID%20IN%20%2835714%2C35715%29&outFields=OBJECTID%2CName%2Cyear_ts%2CQQDATE&returnGeometry=false&f=pjson"],
    ["米国地質調査所・3DEP地表標高","https://elevation.nationalmap.gov/arcgis/rest/services/3DEPElevation/ImageServer"],
    ...lava.sources,...camp.sources,
  ];

  registerRegionalField({
    country:"usa",id:16,key:"idaho",place:"アイダホ州",name:"クレーターズ・オブ・ザ・ムーン",
    site:"アーコ近郊、クレーターズ・オブ・ザ・ムーン国定公園とラバ・フロー・キャンプ場",
    landmark:"ロバート・リンバート・ビジターセンターの東の副玄関",
    description:"段違いの陸屋根と大窓が並ぶビジターセンターの東口から、舗装歩道で溶岩原のキャンプ場へ。園路の南には黒い溶岩の岩棚と窪地が続き、その間にテント敷と野外講堂が収まる。北へ目を向けると芝のピクニック帯と管理棟、赤い屋根の職員住宅が並ぶ。歩道の下りは戦場の中央で平らにし、キャンプ場の入口から周回路へ向かう斜面を残した。",
    sources,terrain,fort,fortScale,props:[],
    build(art,{renderer,model,sceneryFrame}) {
      const ground=buildTerrain(renderer,art.camera), terrainZ=ground.elevation;
      const [lavaDetail,campDetail]=components(terrainZ,ground.materialAt);
      let offset=0;
      const frames=parkFrames(lavaDetail.shadeFrames(sceneryFrame));
      const scenery=createFieldScenery({...ground,elevation:(u,v)=>terrainZ(u,v)+offset},frames,terrain.colors.sky,pitch);
      for(const {label,parts,at,surface} of [...parkProps(terrainZ),...lavaDetail.props,...campDetail.props]) {
        model(label,parts,heading,surface);
        for(const [u,v,size,angle,motion,stretch,zOffset=0] of at) {
          offset=zOffset;
          scenery.place(label,u,v,size,angle,motion,stretch);
        }
      }
      offset=0;
      const volume=renderer.sculpt(fort.join(";"),1,1,fortBounds), stamp=document.createElement("canvas");
      renderer.drawStack(stamp,{...volume,pixelColors:palette(renderer,fortColors)},heading);
      const [baseX,baseY]=field([enemyGate,0]),[x0,y0]=field(fortOrigin);
      return {...scenery,terrain:ground,name:this.name,description:this.description,
        drawEnemyFort(ctx,x,y,scale) {
          const size=fortScale*scale;
          ctx.drawImage(stamp,Math.round(x+(x0-baseX)*scale-volume.frameHalf*size),
            Math.round(y+(y0-baseY)*pitch*scale-volume.floor*size),Math.round(stamp.width*size),Math.round(stamp.height*size));
        },
      };
    },
  });
})();
