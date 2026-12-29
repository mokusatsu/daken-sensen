"use strict";

(() => {
  const {box,oval,rod}=fieldShapes,heading=battleArt.camera.heading,fortScale=1.3;
  function ajisaiStation(){
    const p=[
      box(0,-5,2,76,29,2,"ash"),
      box(0,-7,16,72,25,13,"iv"),
      box(0,21,16,71,4,12,"iv"),
      box(0,-8,30,76,29,2,"ash"),
      box(0,-11,33,73,25,1,"steel"),
      box(-17,-11,35,1,23,1,"slate"),box(43,-11,35,1,23,1,"slate"),
      box(0,24,30,76,4,2,"iv"),box(0,28,28,75,1,1,"steel"),
      box(-37,27,17,29,2,10,"slate"),box(37,27,17,27,2,10,"slate"),
      box(-37,30,23,29,1,2,"glass"),box(37,30,23,27,1,2,"glass"),
      box(-68,28,17,2,2,11,"iv"),box(-8,28,17,2,2,11,"iv"),
      box(11,28,17,2,2,11,"iv"),box(66,28,17,2,2,11,"iv"),
      box(-44,30,17,1,1,10,"steel"),box(-25,30,17,1,1,10,"steel"),
      box(35,30,17,1,1,10,"steel"),box(53,30,17,1,1,10,"steel"),
      box(-37,29,6,29,2,2,"ash"),box(37,29,6,27,2,2,"ash"),
      box(1,28,16,9,3,11,"deep"),box(1,31,16,7,1,10,"glass"),
      box(1,33,15,1,1,9,"ash"),box(1,30,26,10,2,2,"iv"),
      box(1,32,3,14,5,2,"ash"),
      box(-49,30,27,14,1,2,"deep"),box(-49,31,27,10,1,1,"iv"),
      box(73,-6,16,2,23,12,"iv"),box(75,2,17,1,11,8,"glass"),
      box(0,-33,17,60,1,9,"glass"),box(-69,-31,17,2,2,10,"iv"),
      box(69,-31,17,2,2,10,"iv")
    ];
    return p;
  }
  function paddyFarmhouse(){
    const p=[box(0,0,3,26,22,3,"ash"),box(0,0,15,25,21,12,"tea"),box(0,0,29,29,24,3,"umber")];
    for(let z=34;z<=51;z+=3)p.push(box(0,0,z,28-(z-34)*1.25,23-(z-34)*.8,2,"charcoal"));
    p.push(box(0,23,12,8,1,9,"deep"),box(-18,23,17,5,1,5,"glass"),box(18,23,17,5,1,5,"glass"));
    for(const y of [-16,12])p.push(box(-26,y,18,1,3,7,"umber"),box(26,y,18,1,3,7,"umber"));
    return p;
  }
  function riceGranary(){
    return [box(0,0,5,20,15,5,"umber"),box(0,0,19,18,14,14,"tan"),box(0,0,34,22,18,3,"charcoal"),
      box(0,0,39,17,13,2,"charcoal"),box(0,16,17,7,1,10,"umber"),box(-16,16,21,3,1,5,"deep"),
      box(16,16,21,3,1,5,"deep"),rod(-14,-9,0,-14,-9,5,1.5,"umber"),rod(14,-9,0,14,-9,5,1.5,"umber")];
  }
  function riverCafe(){
    const p=[box(0,0,3,29,20,3,"ash"),box(0,0,16,27,19,13,"iv"),box(0,0,30,32,22,3,"umber")];
    for(let z=34;z<=45;z+=3)p.push(box(0,0,z,31-(z-34)*1.4,21-(z-34)*.8,2,"moss"));
    p.push(box(0,22,15,23,2,10,"glass"),box(0,24,26,24,2,2,"umber"));
    for(const x of [-21,-8,8,21])p.push(box(x,23,15,1,2,9,"umber"));
    p.push(box(0,-21,21,20,1,7,"glass"),box(-30,1,18,1,15,8,"umber"));
    return p;
  }
  function hydrangeaPink(){
    return [oval(0,0,3,18,13,4,"moss"),rod(-8,1,3,-8,1,18,1.1,"moss"),rod(7,-3,3,7,-3,21,1,"moss"),
      oval(-11,2,18,9,9,7,"pink"),oval(8,-6,21,10,9,8,"pink"),oval(1,8,14,8,7,6,"iv"),
      oval(-20,-2,8,7,4,2,"lime"),oval(17,7,10,8,5,2,"moss")];
  }
  function hydrangeaBlue(){
    return [oval(0,0,3,22,14,4,"moss"),rod(-13,2,4,-13,2,19,1,"moss"),rod(4,-5,4,4,-5,22,1,"moss"),
      oval(-14,0,20,9,8,7,"sky"),oval(5,-6,23,11,9,8,"glass"),oval(16,7,17,8,8,6,"sky"),
      oval(-3,11,13,9,6,3,"lime"),oval(-20,-8,10,6,5,3,"moss")];
  }
  function hydrangeaWhite(){
    return [oval(0,0,3,20,16,4,"moss"),rod(2,0,3,2,0,23,1.3,"moss"),
      oval(-13,-8,19,8,8,7,"iv"),oval(3,0,24,11,10,8,"iv"),oval(18,8,18,8,7,6,"foam"),
      oval(-19,9,11,9,5,3,"lime"),oval(8,-13,10,7,5,3,"moss")];
  }
  function hydrangeaMauve(){
    return [oval(0,0,3,24,11,4,"moss"),rod(-15,-1,3,-18,-1,20,1,"moss"),rod(1,3,3,3,3,24,1,"moss"),
      oval(-19,-2,21,9,9,7,"lil"),oval(3,4,25,10,9,8,"pink"),oval(20,-3,15,8,7,6,"lil"),
      oval(-7,-11,10,10,6,3,"lime"),oval(17,8,9,9,5,3,"moss")];
  }
  function hydrangeaBlush(){
    return [oval(0,0,3,20,17,4,"lime"),rod(-7,2,3,-10,2,18,1,"moss"),rod(10,-2,3,9,-2,22,1,"moss"),
      oval(-13,4,19,9,8,8,"pink"),oval(10,-4,23,11,9,8,"iv"),oval(2,12,15,9,7,6,"pink"),
      oval(-17,-9,9,7,5,3,"moss"),oval(19,6,10,8,6,3,"lime")];
  }
  function irrigationSluice(){
    return [box(0,0,2,17,14,2,"ash"),box(-15,0,8,2,15,7,"ash"),box(15,0,8,2,15,7,"ash"),
      rod(-14,0,17,14,0,17,2,"umber"),box(0,0,10,8,1,7,"charcoal"),rod(0,0,19,0,0,24,1.3,"steel"),
      oval(0,0,25,5,5,2,"steel")];
  }
  function riversideBench(){
    return [box(0,0,12,15,3,2,"umber"),box(0,-3,17,15,2,4,"umber"),
      rod(-12,0,1,-12,0,12,1.5,"charcoal"),rod(12,0,1,12,0,12,1.5,"charcoal")];
  }
  function reedBank(){
    return [oval(0,0,2,21,11,2,"moss"),rod(-15,-4,2,-17,-5,18,1,"lime"),rod(-8,2,2,-7,3,22,1,"moss"),
      rod(0,-3,2,1,-5,17,1,"lime"),rod(8,2,2,11,2,24,1,"moss"),rod(16,-1,2,16,-2,18,1,"lime"),
      oval(-7,4,8,9,5,3,"moss"),oval(12,-4,10,8,4,3,"lime")];
  }
  const colors={lawn:"#91a279",meadow:"#a8b185",clover:"#86a37a",lane:"#b6ad98",asphalt:"#888f8b",parking:"#aeb0a7",line:"#d8d2be",
    paddy:"#7daba0",seedling:"#769b71",field:"#a4b27e",bank:"#8a9c77",bankStone:"#aca797",path:"#c6b89b",dyke:"#a5ab84",
    river:"#498a9b",ripple:"#71a9ab",ditch:"#7ba8a0",pink:"#cc8fac",blue:"#7fa9c8",white:"#e5dcc4",reed:"#719276"};
  const wet=new Set(["river","ripple","ditch"]),walkableMaterials=new Set(Object.keys(colors).filter(k=>!wet.has(k)));
  const {noise}=createFieldTerrainGrid();
  function sample(u,v){
    const n=noise(u/109,v/90),fine=noise(u/15,v/17),near=387+18*Math.sin(u/126),far=584+13*Math.sin(u/157+1);
    let material=n>.49?"meadow":"lawn",z=0;
    if(v>near&&v<far){material=fine>.73?"ripple":"river";z=-14;}
    else if(v>=far&&v<far+29){material="bankStone";z=3.5;}
    else if(v>near-29&&v<=near){material="bank";z=-3.5;}
    if(v< -238){
      const row=Math.floor((-v-240)/80),col=Math.floor((u+42)/146);
      const lineX=Math.abs(((u+42)%146+146)%146-73),lineY=Math.abs(((-v-240)%80+80)%80-40);
      z=3.5*Math.min(5,Math.floor((-v-238)/78));
      material=lineX>65||lineY>34?"dyke":fine>.48?"paddy":"seedling";
      if(row>=1&&col%3===1&&lineX<58&&lineY<28){material=fine>.56?"field":"seedling";z=3.5;}
      if(Math.abs(u-(290+12*Math.sin(v/38)))<7&&v< -333){material="ditch";z=-7;}
      if(Math.abs(u-(730+10*Math.sin(v/51)))<6&&v< -347){material="ditch";z=-7;}
    }
    // 田の畦道から各棟の玄関を経て、道の駅へ続く横道へ出る。
    for(const [x,end] of [[275,-216],[473,-354],[845,-361]]){
      if(Math.abs(u-x)<11&&v>end&&v< -110){material="lane";if(v>=-238)z=0;}
    }
    if(Math.abs(v-(near-61))<15){material="path";z=0;}
    if(Math.abs(v-(far+49))<12){material="path";z=3.5;}
    // 道の駅の前庭と川沿いの遊歩道を短い小径で結ぶ。
    for(const x of [127,480,797])if(Math.abs(u-x)<11&&v>54&&v<near-47){material="path";z=0;}
    if(u>810&&u<1100&&v> -180&&v< -78){material="parking";z=0;}
    if(u>1000&&v> -79&&v<91){material="parking";z=0;}
    if(Math.abs(v+112)<22&&u>80&&u<1050){material="lane";z=0;}
    if(Math.abs(v)<50){material=Math.abs(v)<38?"asphalt":"line";z=0;}
    if(v>near-106&&v<near-45){
      const patches=[[69,near-80,121,34,"blue"],[248,near-73,130,36,"white"],[466,near-78,117,38,"pink"],
        [695,near-77,136,36,"blue"],[921,near-74,125,39,"pink"]];
      for(const [x,y,rx,ry,color] of patches)if(((u-x)/rx)**2+((v-y)/ry)**2<1){material=fine>.24?color:"clover";break;}
      if(material==="meadow"&&fine>.67)material="clover";
    }
    if((material==="meadow"||material==="lawn")&&fine>.78&&Math.abs(v)>105)material="clover";
    if(u>=48&&u<=975&&Math.abs(v)<=185){z=0;if(wet.has(material))material="lawn";}
    return {z,material};
  }
  const terrain={base:"land",color:colors.lawn,floorColor:colors.lawn,colors,walkableMaterials,sample,features:[],
    isWater:(u,v)=>wet.has(sample(u,v).material),
    build(renderer,camera){return bakeRegionalSurface(renderer,camera,this,412,28,[.76,.86,.94,1,1.07,1.15,1.24],wet,"bankStone");}};
  const fort=ajisaiStation();
  registerRegionalField(withJapanFortEntrance({
    country:"chiba",id:25,key:"tako",place:"多古町",name:"栗山川のあじさい遊歩道と道の駅多古",
    site:"多古町多古・栗山川沿いのあじさい遊歩道と道の駅多古あじさい館",
    landmark:"川沿いのあじさい、田んぼと用水路、白い外壁と横長のガラス窓を持つ道の駅",
    description:"道の駅多古のそばを流れる栗山川には、あじさい遊歩道が続く。初夏には川沿いの花を眺めながら歩け、周りには多古米を育てる田んぼが広がる。",
    sources:[
      ["多古町｜あじさい遊歩道の栗山川沿いの植栽","https://www.town.tako.chiba.jp/docs/2018012900025/"],
      ["多古町｜道の駅多古あじさい館","https://www.town.tako.chiba.jp/docs/2018012900063/"],
      ["多古町｜道の駅と多古大橋、田んぼの景観","https://www.town.tako.chiba.jp/docs/2018012600185/"],
      ["千葉県｜道の駅多古の施設概要","https://www.pref.chiba.lg.jp/doukei/douro-gaiyou/documents/r7michinoeki.pdf#page=3"]
    ],terrain,fort,fortScale,
    build(art,{renderer,model,sceneryFrame}){
      const ground=terrain.build(renderer,art.camera),scene=createFieldScenery(ground,sceneryFrame,terrain.color,art.camera.pitch);
      const volume=renderer.sculpt(fort.join(";"),1,1,{radius:82,height:44}),canvas=document.createElement("canvas");
      renderer.drawStack(canvas,volume,heading);
      model("chiba-tako-house",paddyFarmhouse());model("chiba-tako-granary",riceGranary());model("chiba-tako-cafe",riverCafe());
      model("chiba-tako-pink",hydrangeaPink());model("chiba-tako-blue",hydrangeaBlue());model("chiba-tako-white",hydrangeaWhite());
      model("chiba-tako-mauve",hydrangeaMauve());model("chiba-tako-blush",hydrangeaBlush());
      model("chiba-tako-sluice",irrigationSluice());model("chiba-tako-bench",riversideBench());model("chiba-tako-reeds",reedBank());
      const put=(name,u,v,size=1,angle=heading)=>scene.place("chiba-tako-"+name,u,v,size,angle);
      put("house",275,-245,.98,heading+90);put("granary",473,-371,.9,heading+90);put("cafe",845,-385,1.02,heading+90);
      put("sluice",350,-393,.82);put("sluice",786,-400,.77);
      put("blue",91,277,1.11);put("mauve",176,279,1.08);put("white",261,278,1.12);
      put("pink",456,275,1.16);put("blush",568,282,1.09);
      put("blue",705,276,1.12);put("pink",898,274,1.17);put("white",1091,275,1.04);
      put("reeds",35,275,.76);put("reeds",326,276,.82);put("reeds",997,278,.83);
      put("bench",951,284,.88,heading+90);
      put("pink",219,686,.74);put("white",693,690,.79);put("blue",1030,686,.71);
      return {...scene,terrain:ground,name:this.name,description:this.description,hasMotion:true,
        paintMotion(ctx,view,time){
          if(time==null)return;
          const mask=ground.waterMask(ctx,view),dot=fieldSeaPixel(view,mask),w=view.width;
          ctx.save();ctx.fillStyle="#d1e5d9";ctx.globalAlpha=.34;
          for(let y=0;y<view.height;y++)for(let x=0;x<w;x++){
            if(!mask[y*w+x])continue;
            const r=(x*.49+y*.21-time*18+4*Math.sin(y*.08))%107;
            if(r>=0&&r<2.5)dot(ctx,x,y);
          }
          ctx.restore();
        },
        drawEnemyFort(ctx,x,y,scale){const size=scale*fortScale;
          ctx.drawImage(canvas,x-volume.frameHalf*size,y-volume.floor*size,canvas.width*size,canvas.height*size);}
      };
    }
  },19*fortScale+36));
})();
