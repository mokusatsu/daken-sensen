"use strict";

function createRedHillsLand() {
  const colors={
    desertSand:"#bc9e77",desertGravel:"#aa8a67",desertPavement:"#9f866d",desertDust:"#bb9873",
    northApron:"#a59579",northGravel:"#a09177",northSlope:"#a09277",northRill:"#88775f",
    washSand:"#e6cba0",washFineSand:"#ead3aa",washBranchSand:"#e9d4ae",washGravel:"#ba9a75",washClasts:"#a38060",
    washSilt:"#ad8d6e",washBank:"#aa8b6b",washBankShade:"#977b60",washUpper:"#ad936e",
    washBarSoil:"#9e8668",
    washCaliche:"#c7b494",washCalicheShade:"#a99276",washCalichePocket:"#89745c",
    southSlope:"#ae9476",southRill:"#947c62",southFan:"#b39876",
    redHillDust:"#b78266",redHillRock:"#9f674f",redHillRim:"#ba866b",redHillDark:"#875a48",
    redHillSandstone:"#b9886e",redHillTalus:"#ab7a63",
  };
  const clamp=(a,low,high)=>Math.min(high,Math.max(low,a));
  const smooth=a=>{const t=clamp(a,0,1);return t*t*(3-2*t);};
  const mix=(a,b,t)=>a+(b-a)*t;

  const wash=[[-425,1120,-73,79],[-392,699,-66,66],[-324,562,-62,64],[-276,421,-56,58],
    [-206,339,-54,52],[-143,281,-51.5,48],[-106,252,-50,47],[-69,221,-49.5,41],
    [-72,177,-49.1,41],[-110,137,-48.8,38],[-145,116,-48.3,34],[-171,97,-47.9,34],
    [-180,87,-47.6,35],[-204,76,-47.4,38],[-233,49,-47.2,46],[-248,-16,-46.8,53],[-243,-84,-46.5,55],
    [-221,-150,-46,55],[-165,-230,-45.2,52],[-92,-279,-44.6,53],[-14,-320,-44,56],
    [51,-389,-43.5,62],[161,-432,-43,61],[258,-441,-42.5,56],
    [347,-420,-42,49],[425,-432,-40.8,46],[481,-420,-40,47],[539,-425,-39,51],[625,-431,-38.3,48],
    [716,-463,-37.5,47],[799,-492,-36.2,44],[893,-499,-35,51],[1087,-567,-33,57],
    [1315,-690,-29,60],[1510,-766,-25,62]];
  const branch=[[539,-425,-38.2,24],[606,-485,-37.7,29],[682,-554,-36.6,29],
    [747,-575,-35.9,28],[809,-559,-35.5,28],[849,-537,-35.2,25],[893,-499,-35,26]];

  const eastApproach=[[281,-296,1],[369,-310,-7],[418,-343,-15],[442,-371,-28],[481,-420,-40]];
  const westApproach=[[-123,-141,-6],[-78,-205,-12],[-36,-259,-33],[-14,-320,-44]];
  const ford=[[-211,119,-42],[-147,199,-49],[-106,252,-50],[-81,323,-44],[-78,393,-25]];
  function segments(points,radius,field=1.65) {
    return points.slice(1).map(([endU,endV,endZ,endR],i)=>{
      const [u,v,z,r]=points[i], du=endU-u,dv=endV-v, span=du*du+dv*dv;
      const reach=Math.max(r??radius,endR??radius)*field, length=Math.sqrt(span);
      return {u,v,z,r:r??radius,du,dv,dz:endZ-z,dr:(endR??radius)-(r??radius),span,length,
        field2:field*field,
        left:Math.min(u,endU)-reach,right:Math.max(u,endU)+reach,
        top:Math.min(v,endV)-reach,bottom:Math.max(v,endV)+reach};
    });
  }
  const mainSections=segments(wash,null,2.65), branchSections=segments(branch,null,2.45);
  const shoreSteps=[segments(eastApproach,21),segments(westApproach,19)];
  function nearest(u,v,sections) {
    let best=null;
    for(const s of sections) {
      if(u<s.left||u>s.right||v<s.top||v>s.bottom)continue;
      const x=u-s.u,y=v-s.v, t=clamp((x*s.du+y*s.dv)/s.span,0,1);
      const a=x-t*s.du,b=y-t*s.dv, r=s.r+s.dr*t;
      const d2=(a*a+b*b)/(r*r);
      if(d2>s.field2||best&&best.d2<=d2)continue;
      best={d2,r,lateral:(a*s.dv-b*s.du)/s.length,z:s.z+s.dz*t};
    }
    return best;
  }

  const hillPatches=[[-38,1010,654,430,70],[482,1110,560,477,81]];
  const redHill=[1372,465,404,287];
  const clastBars=[[-193,493,27,48],[-153,66,31,46],[129,-424,38,24],
    [314,-366,27,20],[479,-405,20,18],[572,-427,37,16],[738,-463,50,15],[870,-516,30,18]];
  const rockLedges=[[1168,439,75,29],[1246,393,83,36],[1308,482,84,41],
    [1420,470,95,34],[1480,536,75,31],[1515,565,68,35]];
  function within(u,v,[x,y,r1,r2]) {return Math.hypot((u-x)/r1,(v-y)/r2);}

  function sample(u,v,wide,detail) {
    const fine=detail-.5,broad=wide-.5;
    const roadside=7*Math.sin((u+115)/370)+7*Math.sin((v+82)/258);
    let z=-6 + 8*broad + 5*fine + roadside;
    let material=wide>.64?"desertPavement":detail>.64?"desertDust":
      wide<.37&&detail>.32?"desertSand":"desertGravel";

    if(v< -252) {
      const apron=smooth((-v-252)/670);
      const folds=0.48*Math.sin((u+v*.37)/222)+.27*Math.sin((u-v*.29)/100)+.25*broad;
      z=mix(z,-13+apron*(58+63*folds),smooth((-v-252)/382));
      const gully=Math.sin(u*.022+v*.007+wide*2.8)+.37*Math.sin(u*.034-v*.008);
      if(apron>.40&&gully>.92) {
        z-=apron*9;
        material="northRill";
      } else material=apron>.36 ? (wide>.6?"northSlope":"northGravel") : "northApron";
    }

    if(v>304) {
      let hill=0, skirt=0;
      for(const patch of hillPatches) {
        const radius=within(u,v,patch)+.056*Math.sin(u/61+v/153)+.043*Math.sin(v/77-u/118);
        hill=Math.max(hill,patch[4]*(1-smooth(radius)));
        skirt=Math.max(skirt,1-smooth((radius-.78)/.33));
      }
      const fan=smooth((v-373)/462);
      z+=fan*(-3+hill)+3*skirt;
      if(skirt>.15) {
        const gulch=Math.sin(u/91+v/79+wide*1.4)+.18*Math.sin(u/23-v/41);
        if(gulch>.85&&fan>.3)z-=7*fan*skirt;
        material=gulch>.84?"southRill":wide>.52?"southSlope":"southFan";
      }
      const radial=within(u,v,redHill)+.044*Math.sin(u/37+v/91)+.043*Math.sin(v/66-u/133);
      const rim=1-smooth((radial-.77)/.34);
      if(rim>.08) {
        const toe=smooth((v-303)/176);
        const peak=172*(1-smooth(radial))*toe;
        z+=peak+5*rim;
        const seam=Math.sin((u+v*.64)/43+wide*.85)+.30*Math.sin(u/67-v/46);
        const beds=v-393+(u-1250)*.125;
        const bedding=Math.min(Math.abs(beds-15-10*Math.sin(u/110)),Math.abs(beds-90-15*Math.sin(u/83)));
        const exposed=rockLedges.some(ledge=>within(u,v,ledge)<1+.14*fine);
        if(rim>.36&&seam>.93) {
          z-=(6+10*toe)*rim;
          material="redHillDark";
        } else if(exposed||bedding<10&&peak>25) {
          const ledge=seam<-.35;
          z+=(ledge?7:4)*rim;
          material=ledge?"redHillSandstone":"redHillRock";
        } else material=peak>55 ? (wide>.55?"redHillRim":"redHillRock") :
          peak>25?"redHillDust":"redHillTalus";
      }
    }

    const main=nearest(u,v,mainSections);
    const spur=nearest(u,v,branchSections);
    const creek=!main||spur&&spur.d2<main.d2 ? spur : main;
    if(creek) {
      const ratio=Math.sqrt(creek.d2);
      const thread=creek.lateral-9*Math.sin((u+v*.37)/57)-4*Math.sin((u-v*.58)/27);
      const silt=Math.abs(thread)<5.5+2*wide && Math.sin((u+v*.79)/51)+.56*wide>.1;
      const bed=creek.z+1.1*broad+1.3*fine;
      const raise=smooth((ratio-.61)/.80);
      const bankTop=bed+24+8*broad+4*fine;
      const bank=mix(Math.min(z,bankTop),z,smooth((ratio-1.16)/1.48));
      z=mix(bed,bank,raise);
      if(ratio<1.24) {
        const caliche=u>=152&&u<363&&creek.lateral>0&&v< -418&&ratio>.73&&ratio<1.13;
        const sorted=clastBars.some(bar=>within(u,v,bar)<.89+.15*fine);
        if(caliche) {
          const drape=.022*(u-171)+.063*v;
          const pocket=Math.sin(drape+wide*3)+.54*Math.cos(u*.19+v*.071);
          material=ratio>.87&&pocket<-.46?"washCalichePocket":pocket>.21?"washCaliche":"washCalicheShade";
          z+=(pocket>.25?4.1:0)*Math.sin((ratio-.73)/.4*Math.PI);
        } else if(ratio>.83) material=ratio>.99?(detail>.52?"washUpper":"washBank"):
          detail>.56?"washBank":"washBankShade";
        else if(sorted&&ratio>.38) {
          material=detail>.43?"washClasts":"washGravel";
          z+=(detail>.51?2.05:0);
        } else if(ratio>.53&&wide+fine*.4>.46) material="washGravel";
        else material=silt?"washSilt":creek===spur?"washBranchSand":detail>.58?"washFineSand":"washSand";
      }
      if(main&&spur&&u>594&&u<881) {
        const island=smooth((main.lateral-main.r*.53)/22)*smooth((-spur.lateral-spur.r*.52)/17);
        if(island>.09) {
          z=Math.max(z,bed+island*(19+6*broad));
          if(island>.24)material=detail>.62?"washUpper":"washBarSoil";
        }
      }
    }

    if(u<496&&v< -125&&v> -455) {
      for(const route of shoreSteps) {
        const step=nearest(u,v,route);
        if(!step)continue;
        const d=Math.sqrt(step.d2), weight=1-smooth((d-.44)/.85);
        z=mix(z,step.z-1.65*smooth(d),weight);
        if(weight>.36&&(!creek||creek.d2>.25))material=detail>.59?"washUpper":"washBank";
      }
    }
    if(v>195&&z>0)z=Math.min(z,Math.max(0,(v-215)*.52,(u-957)/1.43-3.5));
    return [z,material];
  }

  return {colors,sample,connections:{eastApproach,westApproach,ford},wash,branch};
}

const RED_HILLS_PLANTS = {
  young: ["ナースツリーの下の若いサワロ",22,3.7,2.5],
  column: ["一本立ちのサワロ",51,6.5,4.9],
  short: ["腕が一段低いサワロ",52,18,4.9],
  close: ["幹に沿う二腕のサワロ",55,17,5.3],
  spread: ["幅のある二腕のサワロ",57,23,5.5],
  branched: ["三腕のサワロ",58,24,5.5],
  hooked: ["高い二又と曲がる腕のサワロ",57,22,4.6],
  pads: ["ウチワサボテン",18,15,5.1],
  cholla: ["連果チョヤ",23,13,4.1],
  ocotillo: ["オコティヨ",29,16,4.3],
  foothill: ["丘の黄パロベルデ",34,27,5.7],
  washTree: ["乾床縁の青パロベルデ",43,31,6.6],
  scrub: ["クレオソートの低木",12,13,4.6],
  jojoba: ["ホホバの低い株",14,12,4.3],
};

function redHillsPlantName(key) {
  return `レッドヒルズ・${RED_HILLS_PLANTS[key][0]}`;
}

function createRedHillsPlantRecipes({rod,oval}) {
  const models = [];
  function shape(key, build) {
    const parts = [];
    build((a,b,r,m)=>parts.push(rod(...a,...b,r,m)),
      (point,radii,m)=>parts.push(oval(...point,...radii,m)));
    models.push({name:redHillsPlantName(key),parts});
  }

  const cactusForms = {
    young: [19,2.10,[.30,.14],[]],
    column: [47,3.35,[.70,-.42],[]],
    short: [48,3.45,[.72,.68],[
      [[0,0,19],[-4,-1.8,20],[-8,-2.1,22.4],[-11.9,-2.3,27],[-12.8,-2.3,38.2]],
    ]],
    close: [51,3.95,[.35,.26],[
      [[0,0,27],[-5.3,-.35,28.7],[-8.5,-.65,32.2],[-8.6,-.65,42.1]],
      [[0,0,23.5],[5.9,1.6,24.7],[9.6,1.9,28.1],[11,2.25,42.3]],
    ]],
    spread: [53,3.73,[1.05,.24],[
      [[0,0,22.3],[-6.3,1.2,22.8],[-12,1.5,25.2],[-16.5,2,31],[-16.8,2.4,45.5]],
      [[0,0,32.2],[5.7,-.65,33.7],[10.1,-1.1,36.7],[11.8,-1.8,48.3]],
    ]],
    branched: [53.5,3.85,[-.96,.46],[
      [[0,0,19.2],[-5.9,1.8,20.2],[-12.0,3.0,22.9],[-15.2,4.3,26.9],[-15.6,4.7,36.5]],
      [[.1,0,29.0],[7.7,-2.0,29.8],[13,-2.4,33.8],[15.2,-2.8,45.7]],
      [[-.3,.2,38.1],[-3.8,4.8,39.3],[-6.8,7.2,43.3],[-6.9,8.9,50.5]],
    ]],
  };

  function arm(beam, points, radius) {
    for (let i=1; i<points.length; i++) beam(points[i-1],points[i],radius*(1-.078*i),"moss");
    const a = points.at(-2), b = points.at(-1);
    beam([a[0]+radius*.55,a[1]-.38,a[2]+1],[b[0]+radius*.55,b[1]-.38,b[2]-.6],.62,"lime");
  }

  for (const [key,[height,radius,[x,y],arms]] of Object.entries(cactusForms)) {
    shape(key,(beam,ellipsoid)=>{
      for (const [index,limb] of arms.entries()) arm(beam,limb,radius*(index===2?.66:.77));
      beam([0,0,radius*.20],[x*.12,y*.11,7],radius*.92,"moss");
      beam([x*.08,y*.1,4.5],[x*.32,y*.36,height*.69],radius,"moss");
      beam([x*.31,y*.34,height*.66],[x,y,height-1],radius*.88,"moss");
      ellipsoid([x,y,height-1],[radius*.90,radius*.90,2.22],"moss");
      const rib = key==="young"?.51:.61;
      beam([radius*.74,-radius*.46,3.6],[x+radius*.67,y-radius*.38,height-2.45],rib,"lime");
      beam([-radius*.38,-radius*.83,5.3],[x-radius*.37,y-radius*.76,height-3.3],rib,"moss");
      if (key!=="young") {
        beam([-radius*.66,radius*.57,5.5],[x-radius*.67,y+radius*.49,height-3.75],.59,"lime");
      }
    });
  }

  // 東側の成木。上で二又に立ち、中央から下へ曲がる腕もある。
  shape("hooked",(beam)=>{
    const arms = [
      [[0,0,22],[-5.7,1.1,24.6],[-11.6,2.2,23.2],[-14.9,2.75,17.8],[-14.8,2.9,12.8]],
      [[0,0,25],[6,-1.5,26.7],[10.4,-2.4,25.7],[13.9,-2.95,21.6],[16,-3.5,17.2]],
      [[.4,0,34],[-4.6,.2,39.4],[-7.6,.6,46.2],[-8.0,.65,52.4]],
      [[.6,-.1,33],[5.0,-.75,38.2],[8.5,-.95,46.8],[9.5,-1.1,53.3]],
    ];
    for (const limb of arms) arm(beam,limb,2.82);
    beam([0,0,.4],[.65,0,34.4],3.36,"moss");
    beam([2.4,-1.6,3.1],[2.68,-1.45,30],.60,"lime");
    beam([-.3,-2.25,4.8],[.3,-2.25,15.2],.73,"tea");
  });

  shape("pads",(beam,ellipsoid)=>{
    for (const [x,y,z,rx,ry,rz,m] of [
      [0,0,3.6,3.5,1.75,4.15,"moss"],[-4.2,.8,6.6,3.95,1.9,4.8,"sea"],
      [4.6,-.5,7.1,4.0,2.4,4.2,"sea"],[-8.0,2.8,9.3,3.4,1.65,4.45,"sea"],
      [1.4,2.7,12,3.4,1.95,4.8,"moss"],[7.8,1.0,11.1,3.6,1.8,4.46,"sea"],
      [10.3,3.2,10.8,2.3,3.1,4.40,"sea"],[-4.0,-2.85,11.1,2.6,1.5,4.3,"sea"],
      [-9.5,-2.7,6.1,2.6,1.6,3.9,"moss"],
    ]) {
      beam([Math.sign(x)*1.3,0,.75],[x*.83,y*.85,z-2.05],1.17,"moss");
      ellipsoid([x,y,z],[rx,ry,rz],m);
    }
  });

  shape("cholla",(beam,ellipsoid)=>{
    beam([0,0,.4],[.3,.8,8.8],1.65,"wood");
    for (const [x,y,height] of [[-8,-3,17],[8,2,19],[2,7,16],[-2,-5,21],[6,-7,16],[-6,6,17]]) {
      const joint=[x*.55,y*.58,height*.56];
      beam([0,0,3],joint,1.28,"moss");
      beam(joint,[x,y,height-3],1.54,"moss");
      ellipsoid([x*.93,y*.91,height-3.3],[2.53,2.02,3.4],"ash");
      ellipsoid([x,y,height-.9],[1.64,1.56,2.0],"ash");
      ellipsoid([x*.94+.3,y-.9,height-7.1],[1.35,1.32,2.45],"lime");
    }
  });

  shape("ocotillo",(beam,ellipsoid)=>{
    for (const [index,[x,y,height]] of [[-13,-1,25],[-9,5,28],[-5,-7,24],[-3,1,28],[2,5,26],
      [7,-5,24],[10,2,27],[12,7,23]].entries()) {
      const middle=[x*.59,y*.57,height*.55], end=[x,y,height];
      beam([x*.093,y*.11,.55],middle,1.00,"wood");
      beam(middle,end,.77,index%3===2?"moss":"tan");
      if(index%4===1) ellipsoid([x*.85,y*.86,height*.83],[1.28,1.07,2.52],"moss");
    }
  });

  shape("foothill",(beam,ellipsoid)=>{
    for (const [a,b,r] of [
      [[0,0,.4],[-.5,1.1,10],2.8], [[-.5,1.1,6],[-14,2,18],1.92], [[-.6,1,7],[13,2,20],1.8],
      [[0,2,9],[3,-11,22],1.53], [[-9,2,14],[-20,-2,23],1.08], [[9,2,16],[18,6,24],.94],
      [[-3,1,10],[-6,8,23],1.18], [[2,-7,17],[12,-11,26],.99],
    ]) beam(a,b,r,"lime");
    for (const [x,y,z,rx,ry,rz,m] of [
      [-16,1,20.7,7.9,5.8,4.4,"moss"],[14,4.2,23,9.2,6.5,4.4,"lime"],
      [4,-10.8,24.9,8.7,6.3,4.7,"moss"],[-5.4,10,24.5,7.7,5.9,4.7,"lime"],
      [-5.2,-5,26.2,6.7,5.8,4.1,"moss"],[10,-9.3,27.6,7.2,4.85,3.1,"lime"],
      [-19.8,-1.6,24.1,5.1,4.75,3.3,"lime"],
    ]) ellipsoid([x,y,z],[rx,ry,rz],m);
  });

  shape("washTree",(beam,ellipsoid)=>{
    for (const [a,b,r] of [
      [[0,0,.5],[3.5,-1.4,13.3],3.05], [[3.5,-1.4,10],[-9.5,3.7,24],2.11],
      [[3.5,-1.4,11],[15.2,4.4,24.8],2.2], [[2.7,-1.2,12],[5.1,-10.2,26.0],1.81],
      [[-6.8,3,20],[-22,4.7,26.4],1.13], [[15.2,4.4,24.8],[24,8.2,29],.98],
      [[3.7,-6,20],[-4.8,-14.4,28.5],1.18], [[14,4.1,23],[14.4,-3.0,34],1.1],
    ]) beam(a,b,r,"sea");
    for (const [x,y,z,rx,ry,rz,m] of [
      [-16,5,25.6,11,8.7,6.0,"moss"],[11,6,29.8,11.4,8.9,5.3,"sea"],
      [21,7.7,28.7,7.75,6.8,4.7,"sea"],[-.1,-10.8,31.3,10.2,8.5,5.3,"sea"],
      [13,-5.2,35.2,8.5,6.8,5.3,"sea"],[-9.0,-6.3,31.9,7.5,6.2,5.04,"moss"],
      [4.4,5.2,34.9,8.75,6.3,4.9,"lime"],
    ]) ellipsoid([x,y,z],[rx,ry,rz],m);
  });

  shape("scrub",(beam,ellipsoid)=>{
    for (const [i,[x,y,z]] of [[-5,4,6.0],[4.2,3.7,6.5],[2,-5.7,7.9],[-5.5,-4.5,8.0],[6.8,-2.8,6.3]].entries()) {
      beam([0,0,.55],[x,y,z],.90,"wood");
      ellipsoid([x,y,z],[4.6,3.4,3.9],i%3===1?"lime":"moss");
    }
  });
  shape("jojoba",(beam,ellipsoid)=>{
    for (const [x,y,z,rx,ry,rz,m] of [
      [-4.8,2.4,7.2,5.5,4.1,5.0,"sea"],[4.1,2.7,8.4,5.9,4.1,5.0,"moss"],
      [2.3,-4.6,8.9,5.4,5.3,4.4,"sea"],[-4.1,-3.51,5.55,4.8,4.5,4.1,"moss"],
    ]) {
      beam([0,0,.55],[x*.82,y*.86,z],1.20,"wood");
      ellipsoid([x,y,z],[rx,ry,rz],m);
    }
  });

  return models;
}

function placeRedHillsPlants(add,terrain,roads) {
  const heading = battleArt.camera.heading, pitch = battleArt.camera.pitch;
  const angle = heading*Math.PI/180, sine = Math.sin(angle), cosine = Math.cos(angle);
  const placed = [];
  const noRoots = new Set(["washSand","washFineSand","washBranchSand","washGravel","washClasts","washSilt",
    "washCaliche","washCalicheShade","redHillDark","gravelTrail"]);

  function plant(key,u,v,size,turn,zOffset=0) {
    const [,height,radius,foot] = RED_HILLS_PLANTS[key];
    const r = size*radius + 4.5, bottom = terrain.elevation(u,v)+zOffset, top = bottom+size*height;
    if (!Number.isFinite(bottom)) return false;
    const reach = cosine/pitch, offset = -sine/pitch;
    if (u-r-reach*top <= 943.5 && u+r-reach*bottom >= 57.5 &&
        v-r-offset*top <= 185 && v+r-offset*bottom >= -185) return false;
    const side = -(u-500)*sine-v*cosine, depth = (u-500)*cosine-v*sine;
    if (Math.abs(side)>720+r || depth*pitch-top > 370 || depth*pitch-bottom < -370) return false;
    const sample = size*foot;
    if (!zOffset) for (const [x,y] of [[u,v],[u+sample,v],[u-sample,v],[u,v+sample],[u,v-sample]]) {
      if (roads.isPaved(x,y) || noRoots.has(terrain.materialAt(x,y)) ||
          Math.abs(terrain.elevation(x,y)-bottom)>3.5) return false;
    }
    if (placed.some(([x,y,other])=>Math.hypot(x-u,y-v)<6+(sample+other)*.55)) return false;
    placed.push([u,v,sample]);
    add(redHillsPlantName(key),u,v,size,heading+turn,zOffset);
    return true;
  }

  // 駐車場から庇を見る写真。左に短い二腕、右に高さと太さが異なる一本柱。
  const entrance = [
    ["close",15,225,1.16,38],["foothill",-60,162,.94,-22],["ocotillo",18,259,.84,32],
    ["column",177,-243,1.18,11],["column",232,-245,1.36,37],["cholla",250,-253,.77,22],
    ["scrub",284,-249,.76,0],["scrub",151,-245,1.04,-15],["pads",249,-328,.68,35,10.5],
    ["jojoba",287,-324,.78,-15,10.5],
  ];
  // サボテン園の舗装ループ内外と、パロベルデの枝下の若い株。
  const garden = [
    ["foothill",109,350,1,35],["young",117,365,.83,-11],["column",148,390,1.16,50],
    ["short",72,358,1.15,59],["pads",22,379,.97,-15],["cholla",-16,378,.83,63],
    ["pads",-31,384,.76,5],["ocotillo",65,322,1.06,5],["jojoba",29,364,.87,52],
    ["column",25,306,.85,-19],["scrub",3,265,.80,11],
  ];
  const island = [
    ["young",524,284,1.02,39],["pads",545,313,1.05,-25],["scrub",583,315,.90,0],
    ["column",610,320,.82,49],["foothill",662,294,.77,56],["young",670,302,.78,-5],
    ["pads",691,311,.97,21],["close",725,319,.73,37],["jojoba",760,289,.78,0],
    ["column",790,307,.75,25],["cholla",823,269,.78,57],["pads",849,253,.71,-36],
  ];
  // 8月5日の駐車側は、細太と高さの違う柱状株がチョヤの周りに立つ。
  const parkingEdge = [
    ["column",574,494,1.54,45],["column",607,496,1.30,9],["column",644,505,1.05,60],
    ["young",664,503,.94,12],["cholla",625,486,1.04,22],["foothill",673,541,1.11,68],
    ["scrub",600,535,1.12,18],["pads",647,529,1.10,-18],["column",872,502,1.28,27],
    ["spread",920,533,1.57,47],["short",981,477,1.45,72],["cholla",901,473,.96,65],
    ["foothill",430,455,1.01,35],["young",446,457,.83,47],["ocotillo",215,395,1.01,11],
    ["branched",277,408,1.53,34],["pads",367,431,1.02,11],
  ];
  // 乾床の底を空け、巻き返す岸・岩の足元・斜面の棚へ。
  const banks = [
    ["hooked",629,-322,1.34,52],["washTree",660,-380,1.12,49],["washTree",794,-411,1.06,25],
    ["foothill",307,-514,1.05,34],["young",322,-506,.83,10],
    ["washTree",179,-532,1.18,58],["young",197,-530,1.0,-19],["jojoba",32,-502,1.19,6],
    ["column",88,-507,1.21,38],["spread",352,-554,1.51,54],["short",419,-496,1.30,36],
    ["jojoba",603,-573,.93,55],["close",520,-522,1.35,45],
    ["branched",676,-653,1.49,25],["column",715,-695,1.21,68],["close",571,-694,1.28,57],
    ["column",356,-696,1.36,-9],["spread",129,-682,1.42,21],["column",-61,-574,1.23,-17],
    ["washTree",-201,-283,1.02,57],["scrub",-203,-247,.76,21],["jojoba",-226,-212,1.05,54],
    ["branched",1073,572,1.37,40],["short",1198,602,1.29,16],["column",1254,555,1.29,61],
  ];
  for (const point of [...entrance,...garden,...island,...parkingEdge,...banks]) plant(...point);

  let seed = 4195;
  const next = () => ((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  const stands = [
    [80,416,238,102,13,["column","close","short","pads","cholla","scrub","scrub","ocotillo"]],
    [527,526,159,75,11,["column","short","pads","cholla","scrub","foothill","scrub"]],
    [773,580,171,75,13,["column","spread","short","scrub","cholla","pads","ocotillo","scrub"]],
    [942,627,177,144,14,["column","column","spread","branched","cholla","pads","scrub","scrub"]],
    [1112,481,186,116,11,["column","short","branched","scrub","cholla","ocotillo"]],
    [94,-520,240,100,15,["jojoba","scrub","column","cholla","scrub","washTree","short"]],
    [434,-594,238,123,17,["column","column","spread","short","scrub","jojoba","foothill"]],
    [737,-705,254,119,16,["close","column","short","branched","scrub","jojoba","foothill"]],
    [318,-799,251,151,14,["column","short","spread","scrub","foothill","cholla","scrub"]],
    [-67,-696,185,106,10,["column","column","short","scrub","cholla","foothill"]],
  ];
  const sizes = [.66,.78,.91,1.06,1.19,1.32];
  const turns = [-18,6,24,38,51,66,81,117];
  for (const [u,v,ru,rv,count,keys] of stands) {
    for (let trial=0, grown=0; trial<count*6 && grown<count; trial++) {
      const x = next()*2-1, y = next()*2-1;
      if (x*x+y*y>1) continue;
      const key = keys[Math.floor(next()*keys.length)];
      const size = sizes[Math.floor(next()*sizes.length)];
      const turn = turns[Math.floor(next()*turns.length)];
      if (plant(key,Math.round(u+x*ru),Math.round(v+y*rv),size,turn)) grown++;
    }
  }
}

function shadeRedHillsPlants(drawFrame) {
  const packed = hex => {
    const rgb=Number.parseInt(hex,16);
    return (0xff000000 | (rgb&255)<<16 | (rgb&0xff00) | rgb>>>16)>>>0;
  };
  const finished=new WeakMap();
  const palette=new Map([
    [["4c5c46","698b59","a6b77d"],["45583e","728254","9aaa6d"]],
    [["7f8b45","b9c65c","e1e99b"],["65754a","939e62","bac385"]],
    [["287480","3faca8","8cdbbf"],["486653","6f8f73","a0b496"]],
    [["938caa","cdc6d5","ece6eb"],["858065","b3a581","d4c59a"]],
    [["6f4850","a36c56","d6a276"],["504631","7c6b51","a7946d"]],
    [["996d64","ca9e7c","efd2a7"],["685b40","8f7e55","b5a477"]],
    [["7c4f45","b97853","dfa977"],["63513b","8e7650","b19b70"]],
  ].flatMap(([from,to])=>from.map((hex,i)=>[packed(hex),packed(to[i])])));
  return (label,...args)=>{
    const frame=drawFrame(label,...args);
    if (!label.startsWith("レッドヒルズ・")) return frame;
    if (!finished.has(frame)) {
      const pixels=frame.pixels.slice(), rgba=new Uint32Array(pixels.buffer);
      for (let i=0;i<rgba.length;i++) rgba[i]=palette.get(rgba[i]) ?? rgba[i];
      finished.set(frame,{...frame,pixels});
    }
    return finished.get(frame);
  };
}

function createRedHillsFurniture({box,rod}) {
  // 長手にゆるく反った銀色の背。抜き板の孔は数個の広い隙間にまとめる。
  const bench = [
    box(0,0,3.5,8.2,2,.5,"steel",.4),
    rod(-8,-2,4.1,8,-2,4.1,.55,"steel"),
    rod(-8,-2.8,8.0,8,-2.8,8.0,.55,"ash"),
  ];
  for (const x of [-7.4,-4,-.6,2.8,6.45]) {
    bench.push(rod(x,-1.9,4.1,x-.35,-2.8,7.9,.74,"steel"));
  }
  for (const x of [-6.8,6.8]) {
    bench.push(rod(x,-1.4,.3,x,-1.9,5.9,.63,"steel"),
      rod(x,1.4,.3,x,1.7,5.4,.63,"steel"),
      rod(x,1.7,5.4,x,.9,6.3,.62,"ash"),rod(x,.9,6.3,x,-1.9,6.3,.62,"ash"));
  }
  // サボテン園の西端で園路を向く、縦長のクリーム色の金属案内板。
  const trailMap = [
    rod(0,-.3,.05,0,-.3,8.2,.7,"wood"),
    box(0,0,8.4,3.45,.52,4.8,"iv",.15),
    box(0,.52,12.3,3.15,.20,.35,"deep"),
    rod(-2,.65,6,-1,.65,8.1,.47,"tan"),
    rod(-1,.65,8.1,1.7,.65,9.2,.43,"tan"),
    rod(1.7,.65,9.2,2.05,.65,8.4,.42,"moss"),
  ];
  return [
    {name:"格子庇の休憩ベンチ",parts:bench,at:[
      [201,-309,1.25,28],[201,-322,1.25,208],[355,-329,1.25,46],[386,-310,1.25,224],
    ]},
    {name:"ジャベリナ・ウォッシュの園路図",parts:trailMap,at:[[-137,-150,1.12,295]]},
  ];
}

(() => {
  const {heading,pitch}=battleArt.camera;
  const [enemyGate]=battleArt.fieldLayout.forts;
  const yaw=heading*Math.PI/180, sine=Math.sin(yaw), cosine=Math.cos(yaw);
  const field=([u,v])=>[-(u-500)*sine-v*cosine,(u-500)*cosine-v*sine];
  const clamp=(n,lo,hi)=>Math.max(lo,Math.min(hi,n));
  const mix=(a,b,t)=>a+(b-a)*t;
  const fade=n=>{const t=clamp(n,0,1);return t*t*(3-2*t);};
  const box=(x,y,z,rx,ry,rz,mat,round=0)=>`b ${x} ${y} ${z} ${rx} ${ry} ${rz} ${round} ${mat}`;
  const rod=(x,y,z,ex,ey,ez,r,mat)=>`l ${x} ${y} ${z} ${ex} ${ey} ${ez} ${r} ${mat}`;
  const oval=(x,y,z,rx,ry,rz,mat)=>`e ${x} ${y} ${z} ${rx} ${ry} ${rz} ${mat}`;

  function curve(points) {
    const knots=[points[0],...points,points.at(-1)], smooth=[];
    for(let i=1;i<points.length;i++) {
      const [a,b,c,d]=knots.slice(i-1,i+3);
      for(const t of [0,.25,.5,.75]) smooth.push(b.map((n,j)=>n+.5*t*(c[j]-a[j]+t*(
        2*a[j]-5*n+4*c[j]-d[j]+t*(3*n-a[j]-3*c[j]+d[j])))));
    }
    return [...smooth,points.at(-1)];
  }

  function segments(points) {
    return points.slice(1).map(([u,v,z=0],i)=>{
      const [x,y,h=0]=points[i], du=u-x,dv=v-y;
      return {x,y,h,du,dv,dz:z-h,inverse:1/(du*du+dv*dv||1)};
    });
  }

  function nearest(u,v,path) {
    let distance=Infinity, level=0;
    for(const {x,y,h,du,dv,dz,inverse} of path) {
      const a=u-x,b=v-y,t=clamp((a*du+b*dv)*inverse,0,1);
      const d=(a-t*du)**2+(b-t*dv)**2;
      if(d<distance) { distance=d; level=h+t*dz; }
    }
    return [Math.sqrt(distance),level];
  }

  const land=createRedHillsLand(), {ford,eastApproach,westApproach}=land.connections;
  const kinney=curve([[-458,24,-43],...ford,[62,492,-12],[266,554,-7],[473,584,-7],[715,671,-7],
    [1001,736,7],[1250,777,24],[1475,806,28]]);
  const lowCrossing=kinney.filter((_,i)=>i>=7&&i<=18);
  const arrival=curve([[74,0,0],[134,1,0],[213,8,0],[260,30,0],[285,91,0],
    [335,140,0],[423,158,0],[512,128,0],[559,58,0]]);
  const parking=curve([[539,41,0],[641,72,0],[790,123,0],[939,111,0],[1012,171,0],[990,259,0],
    [899,323,-3.5],[761,412,-3.5],[606,422,-3.5],[447,386,-3.5],[348,319,0],
    [313,241,0],[340,171,0],[420,153,0],[539,41,0]]);
  const drive=curve([[836,378,-3.5],[780,465,-3.5],[735,543,-7],[715,671,-7]]);
  const garden=curve([[10,299,-3.5],[38,270,0],[98,223,0],[135,232,0],[118,282,0],
    [97,326,-3.5],[79,383,-7],[20,412,-10.5],[-16,392,-7],[10,299,-3.5]]);
  const gardenEntrance=curve([[118,282,0],[174,295,0],[226,283,0],[280,248,0],[313,241,0]]);
  const gardenToWest=curve([[10,299,-3.5],[-1,238,-3.5],[-18,174,-3.5],[-45,121,0],
    [-105,111,0],[-148,96,0],[-154,52,0],[-152,-19,0],[-148,-81,-3.5],westApproach[0]]);
  const eastWalk=curve([[195,-250,0],...eastApproach.slice(0,3)]);
  const eastStairs=eastApproach.slice(2);
  const westStairs=westApproach;
  const riverTrail=curve([westStairs.at(-1),[-22,-350,-42],[20,-402,-40],[139,-483,-37],[232,-462,-34],
    [342,-484,-34],[472,-540,-32],[590,-551,-36],[666,-537,-38],[621,-501,-38],
    [561,-473,-40],eastStairs.at(-1)]);
  const arcade=[[19,-91],[11,-153],[17,-221],[94,-252],[166,-283],[240,-302],[322,-306],
    [404,-296],[478,-289]];
  const terraceAccess=curve([[95,1,0],[113,-48,0],[123,-112,0],[112,-181,0],[98,-247,0]]);
  const stoneCourt=[[51,-124],[116,-161],[225,-204],[439,-203],[542,-160],[546,153],
    [501,201],[294,213],[135,164],[83,77],[57,29]];
  const parkingPavement=[[506,-115],[563,-189],[849,-196],[1036,-175],[1066,-88],[1045,176],
    [945,210],[738,192],[563,224],[508,157]];
  const island=curve([[448,266],[526,243],[605,245],[697,257],[773,267],[881,255],
    [856,293],[750,343],[611,359],[492,324],[448,266]]);
  const shoulder=[[-121,-197],[128,-227],[348,-257],[572,-221],[816,-230],[1061,-219],[1083,196],
    [972,220],[706,203],[468,254],[217,245],[-125,174]];

  const colors={...land.colors,sky:"#ad8e70",ground:"#b79a76",packedGravel:"#b7a17d",
    islandSoil:"#a78b66",stonePaving:"#c0ab8b",entryPaving:"#decaad",terracePaving:"#ceb496",
    paverDiamond:"#a17159",terraceShadow:"#99785d",pavingShade:"#bfa586",
    sandstoneSteps:"#d8b78c",stairSide:"#ad8867",stairJoint:"#906d55",
    gravelTrail:"#bea47f",gardenWalk:"#d1b796",roadShoulder:"#987e62",asphalt:"#66635f",
    parking:"#74716a",concrete:"#bbad93",stallPaint:"#c9c1a5",centerPaint:"#b3a270",
  };
  const smoothPaving=new Set(["stonePaving","entryPaving","terracePaving","paverDiamond","pavingShade","terraceShadow",
    "asphalt","parking","concrete","stallPaint","centerPaint","roadShoulder","gardenWalk","sandstoneSteps","stairSide","stairJoint"]);
  const allowed=["ground","packedGravel","stonePaving","entryPaving","paverDiamond","pavingShade",
    "terracePaving","terraceShadow","parking","asphalt","stallPaint","centerPaint","roadShoulder","gardenWalk","concrete"];
  const walkable=new Set(allowed);
  const areaPatch=(material,points,edge=5,level=null)=>({shape:"area",material,points:points.map(field),edge,level});
  function linePatch(material,points,width,edge=3,level) {
    const path=segments(points);
    return {shape:"line",material,points:points.map(field),width,edge,
      level:level===undefined ? (u,v)=>nearest(u,v,path)[1] : level};
  }

  function pavingFeatures() {
    const features=[areaPatch("packedGravel",shoulder,23,0),
      linePatch("gardenWalk",garden,12,2),linePatch("gardenWalk",gardenEntrance,10,2),
      linePatch("gardenWalk",gardenToWest,9,2),
      linePatch("roadShoulder",kinney,39,8),linePatch("asphalt",kinney,32,2.2),
      linePatch("concrete",lowCrossing,32,2.4,null),
      linePatch("roadShoulder",drive,41,6),linePatch("asphalt",drive,30,3),
      linePatch("roadShoulder",parking,65,5),linePatch("parking",parking,56.5,2),
      areaPatch("parking",parkingPavement,4,0),areaPatch("islandSoil",island,5,0),
      areaPatch("stonePaving",stoneCourt,5,0),linePatch("pavingShade",arrival,33,3),
      areaPatch("entryPaving",[[63,-22],[83,-22],[84,22],[64,22]],2,0),
      linePatch("pavingShade",terraceAccess,16,3),linePatch("terracePaving",terraceAccess,12,2),
      linePatch("entryPaving",arrival,28,3),
      linePatch("pavingShade",arcade.map(([u,v])=>[u,v-18,0]),46,4),
      linePatch("terracePaving",arcade.map(([u,v])=>[u,v-18,0]),41,2.5),
      linePatch("terracePaving",eastWalk,16,3),
      linePatch("gravelTrail",riverTrail,12,3)];
    for(const steps of [westStairs,eastStairs]) {
      const path=segments(steps);
      const grade=(u,v)=>Math.round(nearest(u,v,path)[1]/3.5)*3.5;
      features.push(linePatch("stairSide",steps,18,2,grade),linePatch("sandstoneSteps",steps,14,2,grade));
      for(const {x,y,h,du,dv,dz} of path) {
        const length=Math.hypot(du,dv), sx=-14.5*dv/length, sy=14.5*du/length;
        for(let depth=Math.floor(h/3.5)*3.5-1.75;depth>h+dz;depth-=3.5) {
          if(depth>=h) continue;
          const t=(depth-h)/dz, u=x+t*du,v=y+t*dv;
          features.push(linePatch("stairJoint",[[u-sx,v-sy],[u+sx,v+sy]],2.45,.7,null));
        }
      }
    }
    for(const [u,v] of arrival.slice(2,-1).filter((_,i)=>i%4===0)) {
      features.push(areaPatch("paverDiamond",[[u-7,v],[u,v-7],[u+7,v],[u,v+7]],1));
    }
    for(let i=2;i<arcade.length;i++) {
      const [a,b]=arcade[i-1],[x,y]=arcade[i];
      const count=Math.round(Math.hypot(x-a,y-b)/15);
      for(let j=0;j<count;j++) {
        const t=(j+.55)/count,u=mix(a,x,t),v=mix(b,y,t);
        features.push(linePatch("terraceShadow",[[u+7,v-45],[u+21,v+8]],2.55,.6,null));
      }
    }
    for(let i=3;i<kinney.length-2;i+=4) {
      if(i<=18) continue;
      features.push(linePatch("centerPaint",[kinney[i],kinney[i+1]],2.7,1,null));
    }
    for(let u=565;u<=1004;u+=34) {
      features.push(linePatch("stallPaint",[[u,-181],[u+9,-150]],2.3,.6,null));
      if(u<900) features.push(linePatch("stallPaint",[[u,186],[u-11,155]],2.3,.6,null));
    }
    for(let u=508;u<=551;u+=10)
      features.push(linePatch("stallPaint",[[u,89],[u+16,106]],2.3,.6,null));
    return features;
  }

  const terrain={base:"land",colors,features:pavingFeatures(),walkableMaterials:allowed};

  function bakeTerrain(renderer,camera) {
    const grid=createFieldTerrainGrid(),{cell,half,width,area,ramp,noise,hash}=grid;
    const court=23, heights=new Uint8Array(area), top=new Uint16Array(area), walls=new Uint16Array(area);
    const steps=[.57,.72,.83,.94,1,1.055,1.125], ramps={}, names=[];
    for(const [name,hex] of Object.entries(colors)) {
      const n=Number.parseInt(hex.slice(1),16), channels=[n>>>16,n>>8&255,n&255];
      const index=ramp(...steps.map(shade=>channels.reduce((n,c)=>(n<<8)|Math.min(255,Math.round(c*shade)),0)));
      ramps[name]=index;
      for(let i=0;i<steps.length;i++) names[index+i]=name;
    }
    const patches=indexTerrainFeatures(terrain.features);
    let highest=court;
    for(let row=0;row<width;row++) {
      const u=500+(row-half)*cell;
      for(let col=0;col<width;col++) {
        const v=(half-col)*cell,i=row*width+col,broad=noise(u/78+4,v/81),detail=noise(u/15,v/18+33),grain=hash(row,col);
        const side=-(u-500)*sine-v*cosine,depth=(u-500)*cosine-v*sine;
        let [z,material]=land.sample(u,v,broad,detail);
        for(const patch of patches(side,depth)) {
          const weight=patch.weight(side,depth);
          if(weight<.17) continue;
          if(patch.material==="packedGravel" && /^wash(?:Sand|FineSand|Silt|Gravel|Clasts)$/.test(material)) continue;
          if(weight>.45) material=patch.material;
          if(patch.level!==null) {
            const level=typeof patch.level==="function" ? patch.level(u,v):patch.level;
            z=mix(z,level,fade((weight-.17)/.60));
          }
        }
        if(u>=48 && u<=955 && Math.abs(v)<=211) {
          z=0;
          if(!walkable.has(material)) material="packedGravel";
        }
        const paving=smoothPaving.has(material);
        let tone=4+(broad>.69?1:0)-(detail<.23?1:0);
        if(paving) tone=4+(detail>.83?1:0)-(grain<.04?1:0);
        else tone+=(grain>.96?1:0)-(grain<.075?1:0);
        if(material.endsWith("Paving")) {
          const course=Math.floor(v/19), joint=(u+((course&1)?15:0)+1200)%34;
          if(joint<5.0 || (v+1140)%19<4.0) tone-=1;
        }
        const height=clamp(Math.round(z/cell)+court,1,88), base=ramps[material];
        heights[i]=height; top[i]=base+clamp(tone,0,6); walls[i]=base;
        highest=Math.max(highest,height);
      }
    }
    for(let row=1;row<width-1;row++) for(let col=1;col<width-1;col++) {
      const i=row*width+col, slope=heights[i+width]-heights[i-width]+.64*(heights[i+1]-heights[i-1]);
      if(Math.abs(slope)>1.75) top[i]=walls[i]+clamp(top[i]-walls[i]+(slope>0?-1:1),0,6);
    }
    const baked=bakeFieldTerrain(renderer,camera,grid,court,heights,top,highest,
      (row,col,i,z)=>walls[i]+(hash(row>>1,col>>1)>.64?3:2)-(z%7===0?1:0));
    return {...baked,materialAt(u,v) {
      const row=Math.round((u-500)/cell)+half,col=half-Math.round(v/cell);
      return names[top[row*width+col]];
    }};
  }

  const fortScale=2.62, origin=[-17,-51], fortBounds={radius:39,height:32};
  const facadeColors={
    tan:["#ab8c6a","#c5a580","#e2c8a1"], clay:["#977b64","#b79677","#d6b797"],
    iv:["#b39b7b","#d1b793","#edcfaa"], wood:["#644832","#8e6846","#ba9267"],
    ash:["#a59176","#c7ae8e","#dec6a6"], ink:["#332d2b","#4c3e36","#625249"],
    deep:["#242f2c","#3b4a47","#5b6960"], ice:["#66796b","#879a8e","#acc0ad"],
    tea:["#927659","#b09572","#ccae89"], steel:["#695f53","#867b69","#a49882"],
    sun:["#a88461","#b89169","#caa577"],
  };
  const rgbWord=hex=>{
    const n=Number.parseInt(hex.slice(1),16);
    return (0xff000000|(n&255)<<16|n&0xff00|n>>>16)>>>0;
  };

  function visitorCenter() {
    const local=(u,v,z)=>[-(v-origin[1])/fortScale,(u-origin[0])/fortScale,z/fortScale];
    const block=(u0,u1,v0,v1,z0,z1,material,round=0)=>box(...local((u0+u1)/2,(v0+v1)/2,(z0+z1)/2),
      (v1-v0)/(2*fortScale),(u1-u0)/(2*fortScale),(z1-z0)/(2*fortScale),material,round/fortScale);
    // NPS施設図3ページの劇場・案内室・事務室。戸Dは案内室の東南東側。
    const theater=[[-93.2,-87.5],[-91.3,-91.3],[-82.9,-99.6],[-78.6,-102.5],[-74.2,-102.5],
      [-70.2,-100.4],[-59.6,-108.8],[-46.1,-115.4],[-32.2,-120.5],[-18,-125.1],[-14.3,-130],
      [-.4,-133.7],[5,-133.7],[10.1,-131.4],[12.7,-127.1],[12.7,-103],[13.4,-81.2],[12.3,-74.6],
      [2.1,-71.8],[5,-62.9],[-1.9,-60.8],[-13.6,-54.5],[-23.8,-59.4],[-23.1,-55.1],[-30,-57.1],
      [-31.1,-54.2],[-88.4,-80.6],[-92.1,-83.8]];
    const hall=[[-42.4,-87.5],[-17.2,-95.3],[1.4,-99.6],[13.4,-100.2],[28.8,-99.9],[47.4,-97],
      [60.9,-89.8],[71.1,-79.5],[74.7,-61.1],[55.8,-61.1],[55.8,-49.9],[48.5,-47.6],[48.5,-32.4],
      [70.7,-20.4],[70.7,-14.3],[70,14.1],[38.2,14.1],[38.2,24.7],[35.7,28.4],[30.6,30.4],
      [.7,30.7],[-9.9,29.3],[-19.4,25.8],[-26,19.8],[-29.3,11.8],[-29.3,-15.5],[-31.5,-19.2],
      [-36.6,-21],[-52.3,-21],[-52.3,-34.4],[-49.7,-35.3],[-48.3,-47.6],[-42.4,-58.3]];
    const office=[[22.9,-40.2],[32.4,-40.2],[32.4,-47.4],[34.3,-48.2],[54.6,-48.2],[57.3,-46.2],
      [58.3,-43],[58.3,-14.3],[57.3,-10],[55,-8.9],[30.4,-8.9],[26.9,-11.2],[24,-16.4],[22.9,-23.2]];
    const parts=[];
    function mass(path,z0,z1,material) {
      const first=Math.ceil((Math.min(...path.map(p=>p[0]))-origin[0])/fortScale);
      const last=Math.floor((Math.max(...path.map(p=>p[0]))-origin[0])/fortScale);
      for(let row=first;row<=last;row++) {
        const u=origin[0]+row*fortScale;
        const sides=[];
        for(let i=0;i<path.length;i++) {
          const [a,b]=path[i],[x,y]=path[(i+1)%path.length];
          if((a>u)!==(x>u)) sides.push(b+(u-a)*(y-b)/(x-a));
        }
        sides.sort((a,b)=>a-b);
        for(let i=1;i<sides.length;i+=2)
          parts.push(block(u-fortScale*.51,u+fortScale*.51,sides[i-1],sides[i],z0,z1,material));
      }
    }
    function rim(path,z,width,mat) {
      for(let i=0;i<path.length;i++) {
        const [u,v]=path[i],[x,y]=path[(i+1)%path.length];
        parts.push(rod(...local(u,v,z),...local(x,y,z),width/fortScale,mat));
      }
    }
    mass(hall,0,30,"tan"); mass(hall,29,33,"ash");
    rim(hall,33,2.6,"iv"); rim(hall,29.5,1.65,"tan");
    mass(office,0,34,"clay"); mass(office,34,37,"ash"); rim(office,37,2,"iv");
    mass(theater,0,35,"tan"); mass(theater,34,38,"sun"); rim(theater,38,2.8,"iv");
    parts.push(block(-65,-34,-92,-77,38,40,"tea",1.0),block(-62,-37,-91,-79,40,41.5,"sun"));
    // 曲面の南窓。壁と同じ辺から枠を出し、実際の玄関は東南東の小さな前室に置く。
    for(const [a,b] of [[[-23,22],[-16,27]],[[-12,28],[-.6,30.7]],[[4.9,30.7],[17.4,30.5]],
                       [[21.9,30.5],[31,30]],[[32.9,29.7],[36.6,26.8]]]) {
      for(let u=a[0];u<=b[0];u+=fortScale) {
        const v=mix(a[1],b[1],(u-a[0])/(b[0]-a[0]));
        parts.push(block(u-2,u+2,v-2.2,v+3.2,8,24,"wood"),block(u-2,u+2,v+1,v+4.6,11,22,"deep"));
        if(Math.round(u)%5<2) parts.push(block(u-.8,u+1.7,v+2.25,v+5.0,17.4,20.2,"ice"));
      }
    }
    parts.push(block(45,67,-24,24,0,27,"tan"),block(62,74,-22.9,22.9,0,26,"void"),
      block(62,65,-23,23,1,26,"ink"),block(66,68,-20.6,-2,2,24,"deep"),
      block(66,68,2,20.6,2,24,"deep"),block(68,69.7,-24,-21,1.4,25,"wood"),
      block(68,69.7,21,24,1.4,25,"wood"),block(68,69.8,-1.5,1.5,1.4,24,"wood"),
      block(67,69.7,-23.6,23.6,24.2,27.2,"iv"),block(67,69.5,-21,21,4.5,6.3,"wood"),
      block(67.7,69.4,-18,-13,17,20.2,"ice"),block(67.7,69.4,10,14.9,7.5,10,"ice"));
    return parts;
  }

  const fort=visitorCenter();
  function paintPalette(renderer) {
    const colors=[0];
    for(const [name,tones] of Object.entries(facadeColors)) {
      const lit=Math.max(...renderer.sculpt(box(0,0,2,1,1,1,name)).data);
      tones.forEach((hex,i)=>{colors[lit-2+i]=rgbWord(hex);});
    }
    return colors;
  }

  const architecture={
    "丸窓側の庇": [box(0,0,17.1,15,3.3,2.6,"iv",1.4),box(0,0,15,14.9,2.3,1.1,"tan",.7)],
    "格子の外枠": [box(0,0,17.1,15,1.7,1.55,"iv",.7)],
    "格子庇の梁": [box(0,0,16.8,15,1.37,.98,"iv",.52)],
    "丸柱": [box(0,0,7.8,2.7,2.7,8,"tan",2.32),box(0,0,15.4,2.7,2.7,1.4,"iv",1.1)],
    "パティオの植え込み枡": [box(0,0,2.8,21,10,2.7,"clay",2.5),box(0,0,4.7,20,9,1.3,"tan",1.2),
      box(0,0,5.8,17,7.1,.75,"tea",.6)],
    "便所の平屋": [box(0,0,8.4,19,12,8.4,"tan",2.9),box(0,0,17,19.5,12.8,2,"iv",1.9),
      box(-6,12,5,3.1,1.2,5,"deep"),box(7,12,5,3.1,1.2,5,"deep")],
    "円い展望台": [box(0,0,1.4,14,14,1.6,"tan",1.5),box(0,0,2.6,14,14,1.05,"iv",.8),
      rod(-10,-4,5,-12,0,5,1.25,"tan"),rod(-12,0,5,-10,7,5,1.25,"tan"),
      rod(-10,7,5,-5,11,5,1.25,"tan"),rod(-5,11,5,2,12,5,1.25,"tan")],
  };
  const sceneryTones={
    tan:["#996d64","#ca9e7c","#efd2a7"],clay:["#995741","#cf8662","#efb387"],
    iv:["#baa9bb","#f1e6d8","#fff8e8"],deep:["#30273c","#49435c","#686282"],
    tea:["#7c4f45","#b97853","#dfa977"],ash:["#938caa","#cdc6d5","#ece6eb"],
  };
  function buildingFrames(sceneryFrame) {
    const cache=new WeakMap(), mapping=new Map();
    for(const [key,tones] of Object.entries(sceneryTones))
      tones.forEach((hex,i)=>mapping.set(rgbWord(hex),rgbWord(facadeColors[key][i])));
    return (name,...args)=>{
      const frame=sceneryFrame(name,...args);
      if(!Object.hasOwn(architecture,name)) return frame;
      if(!cache.has(frame)) {
        const pixels=frame.pixels.slice(), values=new Uint32Array(pixels.buffer);
        for(let i=0;i<values.length;i++) values[i]=mapping.get(values[i])??values[i];
        cache.set(frame,{...frame,pixels});
      }
      return cache.get(frame);
    };
  }

  function buildArcade(place) {
    function span(model,a,b,unit) {
      const [x,y]=field(a),[e,f]=field(b), angle=Math.atan2(f-y,e-x)*180/Math.PI;
      place(model,(a[0]+b[0])/2,(a[1]+b[1])/2,unit,angle,Math.hypot(e-x,f-y)/(29*unit));
    }
    for(let i=1;i<arcade.length;i++) {
      const a=arcade[i-1],b=arcade[i];
      span("丸窓側の庇",a,b,1.72);
      span("格子の外枠",[a[0],a[1]-47],[b[0],b[1]-47],1.72);
      if(i>1) place("丸柱",b[0],b[1],1.72,heading);
      place("丸柱",b[0],b[1]-47,1.72,heading);
      const count=Math.max(2,Math.round(Math.hypot(b[0]-a[0],b[1]-a[1])/14));
      for(let j=0;j<count;j++) {
        const t=(j+.5)/count,u=mix(a[0],b[0],t),v=mix(a[1],b[1],t);
        span("格子庇の梁",[u-3,v-46],[u+3,v-2],1.72);
      }
    }
    place("パティオの植え込み枡",269,-316,1.70,heading+81);
    place("便所の平屋",464,-295,1.86,heading+62);
    place("円い展望台",-174,30,1.72,heading);
  }

  registerRegionalField({
    country:"usa",id:4,key:"arizona",place:"アリゾナ州",name:"レッドヒルズのサワロ群落",
    site:"サワロ国立公園、ツーソン・マウンテン地区",landmark:"レッドヒルズ・ビジターセンターの来訪者用玄関",
    description:"丸みのある庇とガラス戸の案内所から、格子庇のテラスを経て石板の歩道と駐車場へ進む。サワロが立つ手前の園路と赤い低丘の向こうに、礫のたまったジャベリナ・ウォッシュが曲がる。",
    sources:[
      ["国立公園局・案内所の施設図と玄関写真","https://sam.gov/api/prod/opps/v3/opportunities/resources/files/122026454b774635b50d81920773060b/download#page=3"],
      ["国立公園局・駐車場からの正面","https://npgallery.nps.gov/AssetDetail/6439ec6a-b5e3-4b60-9c34-12036eb6f7f0"],
      ["国立公園局・ジャベリナ・ウォッシュ園路","https://www.nps.gov/places/javelina-wash-trail.htm"],
      ["国立公園局・ツーソンの赤い堆積岩","https://www.nps.gov/sagu/geology-of-the-tucson-mountains.htm"],
      ["国立公園局・サボテン園の写真","https://www.nps.gov/media/photo/gallery.htm?id=B8A63531-209B-48DA-A1D4-5A9CE3E398BC"],
      ["米国農務省・2025年8月4日撮影の正射写真","https://data.source.coop/nthh/naip/az/2025/60cm/rgb/32111/m_3211147_SW_12_060_20250804.tif"],
      ["米国地質調査所・地表標高の資料","https://elevation.nationalmap.gov/arcgis/rest/services/3DEPElevation/ImageServer/query?where=OBJECTID%3D42903&outFields=OBJECTID%2CName%2CStartDate%2CEndDate%2Ctitle&returnGeometry=false&f=pjson"],
      ["連邦道路局・キニー・ロードの低水位横断","https://fhfl15gisweb.flhd.fhwa.dot.gov/Nps/Reports/Rip/Cycle6/SAGU_C6_RipReport.pdf#page=97"],
    ],
    terrain,fort,fortScale,
    build(art,{renderer,model,sceneryFrame}) {
      const ground=bakeTerrain(renderer,art.camera);
      let offset=0;
      const frames=buildingFrames(shadeRedHillsPlants(sceneryFrame));
      const scenery=createFieldScenery({...ground,elevation:(u,v)=>ground.elevation(u,v)+offset},frames,colors.sky,pitch);
      const place=(name,u,v,size,angle,stretch=1)=>scenery.place(name,u,v,size,angle,null,stretch);
      for(const [name,parts] of Object.entries(architecture)) model(name,parts,heading);
      buildArcade(place);
      for(const {name,parts,at} of createRedHillsFurniture({box,rod})) {
        model(name,parts,heading);
        for(const [u,v,size,angle] of at) place(name,u,v,size,angle);
      }
      for(const {name,parts} of createRedHillsPlantRecipes({rod,oval})) model(name,parts,heading);
      placeRedHillsPlants((name,u,v,size,angle,zOffset=0)=>{
        offset=zOffset;
        place(name,u,v,size,angle);
        offset=0;
      },ground,{isPaved:(u,v)=>smoothPaving.has(ground.materialAt(u,v))});
      const volume=renderer.sculpt(fort.join(";"),1,1,fortBounds), stamp=document.createElement("canvas");
      renderer.drawStack(stamp,{...volume,pixelColors:paintPalette(renderer)},heading);
      const [fromX,fromDepth]=field([enemyGate,0]),[x0,depth0]=field([origin[0]-4.5,origin[1]]);
      return {...scenery,terrain:ground,name:this.name,description:this.description,
        drawEnemyFort(ctx,x,y,scale) {
          const unit=fortScale*scale;
          ctx.drawImage(stamp,Math.round(x+(x0-fromX)*scale-volume.frameHalf*unit),
            Math.round(y+(depth0-fromDepth)*pitch*scale-volume.floor*unit),
            Math.round(stamp.width*unit),Math.round(stamp.height*unit));
        },
      };
    },
  });
})();
