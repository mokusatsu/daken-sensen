"use strict";

(() => {
  const {box,oval,rod}=fieldShapes,heading=battleArt.camera.heading,fortScale=1.23;
  function suwaShrine(){
    const p=[box(0,-5,3,46,31,3,"ash"),box(0,-6,7,41,28,4,"umber"),box(0,-7,22,39,26,15,"red")];
    p.push(box(0,27,6,31,9,4,"ash"),box(0,34,3,27,7,3,"ash"));
    for(const x of [-35,-21,21,35])p.push(rod(x,23,8,x,23,35,2.2,"umber"));
    p.push(box(0,24,37,47,12,4,"umber"),box(0,-7,40,49,32,3,"charcoal"));
    for(let z=45;z<=62;z+=3)p.push(box(0,-7,z,48-(z-45)*1.3,31-(z-45)*.72,2,"charcoal"));
    p.push(box(0,-7,65,30,4,3,"umber"),box(0,24,35,46,2,3,"gold"));
    p.push(box(0,27,20,13,1,14,"deep"),box(0,29,31,16,2,3,"umber"));
    for(const x of [-28,28])p.push(box(x,27,22,8,1,9,"iv"),box(x,29,23,3,1,7,"charcoal"));
    p.push(rod(0,33,36,0,33,24,1.2,"gold"),oval(0,33,22,4,4,4,"gold"));
    for(const y of [-24,-7,11])p.push(box(-40,y,19,2,5,10,"umber"),box(40,y,19,2,5,10,"umber"));
    for(const x of [-24,0,24])p.push(box(x,-34,20,7,1,8,"deep"));
    return p;
  }
  function sumoRing(){
    const p=[oval(0,0,7,34,33,7,"umber"),oval(0,0,14,32,31,3,"tan"),oval(0,0,17,27,26,1,"ash")];
    for(const [x,y] of [[-25,-10],[-18,-22],[0,-28],[19,-21],[27,0],[18,21],[0,27],[-20,20],[-27,1]])
      p.push(oval(x,y,18,4,4,3,"tan"));
    for(const [x,y] of [[-20,-19],[20,-19],[20,19],[-20,19]])p.push(box(x,y,19,5,4,2,"iv"));
    p.push(box(0,-24,19,10,3,2,"iv"),box(0,24,19,10,3,2,"iv"));
    return p;
  }
  function kaguraHall(){
    const p=[box(0,0,4,30,22,4,"ash"),box(0,-6,23,28,20,18,"umber"),box(0,-6,42,32,24,3,"charcoal")];
    for(let z=47;z<=57;z+=3)p.push(box(0,-6,z,30-(z-47)*1.3,22-(z-47)*.9,2,"charcoal"));
    p.push(box(0,22,10,24,6,4,"umber"),box(0,21,22,23,2,13,"deep"));
    for(const x of [-26,-13,13,26])p.push(rod(x,20,8,x,20,35,1.8,"red"));
    for(const y of [-18,7])p.push(box(-31,y,20,1,7,8,"red"),box(31,y,20,1,7,8,"red"));
    return p;
  }
  function nomiStone(){
    return [box(0,0,3,17,12,3,"ash"),box(0,0,10,12,8,7,"charcoal"),box(0,0,31,10,6,21,"ash"),
      box(0,0,44,11,7,2,"charcoal"),box(0,7,28,5,1,13,"deep"),box(0,7,13,7,1,3,"deep"),
      oval(-13,4,3,5,4,2,"moss"),oval(12,-5,3,5,4,2,"moss")];
  }
  function shrineGate(){
    const p=[box(-27,0,3,6,6,3,"ash"),box(27,0,3,6,6,3,"ash")];
    for(const x of [-27,27])p.push(rod(x,0,6,x,0,47,3,"red"));
    p.push(box(0,0,39,36,3,3,"red"),box(0,0,49,39,4,3,"red"));
    for(const x of [-30,30])p.push(box(x,0,32,3,3,11,"umber"));
    p.push(rod(0,0,39,0,0,33,1,"gold"));
    return p;
  }
  function gingko(){
    return [rod(0,0,0,0,0,53,4.5,"umber"),rod(0,0,37,-25,-6,59,2,"umber"),rod(0,0,39,25,6,63,2,"umber"),
      oval(-24,-5,59,24,19,13,"gold"),oval(20,7,62,25,20,14,"sun"),oval(0,0,72,25,21,12,"gold"),
      oval(-32,1,44,10,8,5,"sun"),oval(29,-4,46,11,8,5,"gold")];
  }
  function cedar(){
    const p=[rod(0,0,0,0,0,73,3.2,"umber")];
    for(const [z,r] of [[19,20],[30,17],[42,14],[54,11],[65,6]])p.push(oval(0,0,z,r,r,9,"moss"));
    p.push(oval(0,0,75,4,4,5,"moss"));return p;
  }
  function chestnut(){
    return [rod(0,0,0,0,0,37,3.4,"umber"),rod(0,0,24,-20,5,42,1.7,"umber"),rod(0,0,25,22,-6,44,1.8,"umber"),
      oval(-18,6,42,19,16,12,"moss"),oval(18,-7,44,20,17,12,"lime"),oval(0,0,52,21,19,10,"moss")];
  }
  function stoneLantern(){
    return [box(0,0,2,8,8,2,"ash"),rod(0,0,5,0,0,20,3,"ash"),box(0,0,23,9,9,4,"ash"),
      box(0,9,22,5,1,5,"gold"),box(0,0,30,11,11,2,"ash"),oval(0,0,35,6,6,3,"charcoal")];
  }
  function oldPine(){
    return [rod(0,0,0,-4,0,36,3.1,"umber"),rod(-4,0,27,-24,5,43,2,"umber"),rod(-4,0,30,21,-4,42,2,"umber"),
      oval(-25,5,43,19,11,7,"moss"),oval(21,-4,42,17,10,7,"moss"),oval(-2,0,50,18,13,8,"moss")];
  }
  function camellia(){
    return [oval(0,0,4,20,15,4,"moss"),oval(-12,3,13,12,11,8,"moss"),oval(9,-4,15,14,11,9,"lime"),
      oval(-16,5,20,4,4,3,"red"),oval(4,-7,24,4,4,3,"red"),oval(17,4,18,5,5,3,"pink"),
      rod(-5,0,2,-5,0,16,1,"umber")];
  }
  function bambooThicket(){
    const p=[oval(0,0,3,23,10,3,"moss")];
    for(const [x,y,h] of [[-20,-3,40],[-13,5,51],[-4,-4,48],[7,4,58],[18,-2,44]]){
      p.push(rod(x,y,2,x+2,y,h,1.5,"lime"),oval(x+2,y,h,7,5,5,"moss"));
    }
    return p;
  }
  function precinctBoard(){
    return [rod(-14,0,0,-14,0,29,1.7,"umber"),rod(14,0,0,14,0,29,1.7,"umber"),
      box(0,0,25,19,2,9,"umber"),box(0,2,27,15,1,5,"iv"),box(0,2,21,10,1,1,"charcoal")];
  }
  function emaRack(){
    const p=[box(0,0,2,25,11,2,"ash")];
    for(const x of [-22,22])p.push(rod(x,0,4,x,0,32,1.6,"umber"));
    p.push(box(0,0,32,26,3,2,"umber"),box(0,0,20,25,2,2,"umber"));
    for(const [x,z] of [[-17,24],[-8,23],[3,25],[13,22],[21,24]])p.push(box(x,2,z,4,1,5,"tan"));
    return p;
  }
  function zelkova(){
    return [rod(0,0,0,0,0,50,4,"umber"),rod(0,0,34,-20,-6,52,1.8,"umber"),rod(0,0,36,21,7,55,1.7,"umber"),
      oval(-17,-5,56,21,15,12,"moss"),oval(17,5,59,21,16,13,"moss"),oval(0,0,68,23,19,11,"lime")];
  }
  function stoneBoundary(){
    return [oval(0,0,2,22,12,3,"ash"),box(-13,0,9,7,5,6,"ash"),box(5,-3,7,8,5,5,"charcoal"),
      box(18,4,6,4,4,4,"ash"),oval(-15,8,5,5,3,2,"moss")];
  }
  const colors={lawn:"#8da27d",leaf:"#749270",moss:"#6b8567",forest:"#5b755f",gravel:"#b8ab92",stone:"#c8baa1",edge:"#9c9b81",
    earth:"#9d826d",clay:"#b08e70",ring:"#d5bb93",straw:"#c7ab79",shadow:"#66755d",flower:"#baa777",root:"#77795e"};
  const walkableMaterials=new Set(Object.keys(colors)),{noise}=createFieldTerrainGrid();
  function sample(u,v){
    const n=noise(u/126,v/103),fine=noise(u/17,v/19);
    let z=0,material=n>.53?"lawn":"leaf";
    if(v< -315){z=3.5*Math.min(6,Math.floor((-v-315)/58));material=n>.55?"forest":"moss";}
    if(v>430){z=3.5*Math.min(4,Math.floor((v-430)/52));material=n>.53?"moss":"forest";}
    const court=((u-270)/135)**2+((v-385)/117)**2;
    if(court<1.55){z=0;material=fine>.58?"earth":"clay";}
    if(court<.4){z=0;material="ring";}
    if(court>.41&&court<.51){z=3.5;material="straw";}
    if(u>286&&u<580&&v< -240&&v> -396){z=0;material=n>.55?"stone":"earth";}
    // 参道から神楽殿、土俵、碑へそれぞれ続く境内の枝道。
    const paths=[[[405,-30],[405,-310]],[[270,45],[270,325]],[[385,70],[365,440]],[[1020,53],[1020,308]]];
    for(const [[x0,y0],[x1,y1]] of paths){
      const t=Math.max(0,Math.min(1,((u-x0)*(x1-x0)+(v-y0)*(y1-y0))/((x1-x0)**2+(y1-y0)**2)));
      if(t>0&&t<1&&Math.hypot(u-(x0+(x1-x0)*t),v-(y0+(y1-y0)*t))<12){material="gravel";z=0;}
    }
    if(Math.abs(v)<57){material=Math.abs(v)<43?"gravel":"edge";z=0;}
    if(u>880&&u<1120&&Math.abs(v)<94){material="stone";z=0;}
    if((material==="lawn"||material==="leaf"||material==="moss")&&Math.abs(v)>110){
      const clump=Math.sin(u*.19+v*.11)+Math.cos(v*.16-u*.08);
      const leafBeds=[[164,260,115,81],[352,441,134,78],[793,-348,172,95],[1024,410,133,72]];
      let inBed=false;
      for(const [x,y,rx,ry] of leafBeds)if(((u-x)/rx)**2+((v-y)/ry)**2<1)inBed=true;
      if(inBed&&clump>1.08)material="flower";
      else if(inBed&&clump< -.6)material="root";
    }
    if(u>=48&&u<=975&&Math.abs(v)<=185){z=0;}
    return {z,material};
  }
  const terrain={base:"land",color:colors.lawn,floorColor:colors.lawn,colors,walkableMaterials,sample,features:[],
    build(renderer,camera){return bakeRegionalSurface(renderer,camera,this,412,28,[.76,.86,.94,1,1.07,1.15,1.24]);}};
  const fort=suwaShrine();
  registerRegionalField(withJapanFortEntrance({
    country:"chiba",id:26,key:"tohnosho",place:"東庄町",name:"諏訪大神の境内と奉納相撲の土俵",
    site:"東庄町笹川・諏訪大神の境内と奉納相撲土俵",
    landmark:"社殿と神楽殿、土俵、野見宿禰の碑、大きなイチョウ",
    description:"笹川の諏訪大神では、境内に奉納相撲の土俵が残る。土俵のそばには野見宿禰の碑が立ち、春には神楽も奉納される。",
    sources:[
      ["東庄町｜諏訪大神と神楽、土俵、野見宿禰碑","https://www.town.tohnosho.chiba.jp/soshiki/machizukurika/sangyoshinko_kakari/gyomu/kankojoho/665.html"],
      ["東庄町｜笹川の諏訪神社と奉納相撲","https://www.town.tohnosho.chiba.jp/kanko_bunka_sports/kankojoho/6232.html"],
      ["東庄町広報｜諏訪神社境内の土俵と碑","https://www.town.tohnosho.chiba.jp/material/files/group/4/koho659_all.pdf#page=16"]
    ],terrain,fort,fortScale,
    build(art,{renderer,model,sceneryFrame}){
      const ground=terrain.build(renderer,art.camera),scene=createFieldScenery(ground,sceneryFrame,terrain.color,art.camera.pitch);
      const volume=renderer.sculpt(fort.join(";"),1,1,{radius:57,height:73}),canvas=document.createElement("canvas");
      renderer.drawStack(canvas,volume,heading);
      model("chiba-tohnosho-ring",sumoRing());model("chiba-tohnosho-kagura",kaguraHall());
      model("chiba-tohnosho-stone",nomiStone());model("chiba-tohnosho-gate",shrineGate());
      model("chiba-tohnosho-gingko",gingko());model("chiba-tohnosho-cedar",cedar());
      model("chiba-tohnosho-chestnut",chestnut());model("chiba-tohnosho-lantern",stoneLantern());
      model("chiba-tohnosho-pine",oldPine());model("chiba-tohnosho-camellia",camellia());
      model("chiba-tohnosho-bamboo",bambooThicket());model("chiba-tohnosho-board",precinctBoard());
      model("chiba-tohnosho-ema",emaRack());model("chiba-tohnosho-zelkova",zelkova());
      model("chiba-tohnosho-boundary",stoneBoundary());
      const put=(name,u,v,size=1,angle=heading)=>scene.place("chiba-tohnosho-"+name,u,v,size,angle);
      put("kagura",405,-317,1.07,heading+90);put("ring",270,385,1.43);
      put("stone",365,477,.9,heading-90);put("gate",1020,308,.9,heading-90);
      put("gingko",128,-293,.83);put("cedar",259,-361,.78);put("chestnut",784,-361,.85);
      put("cedar",1081,-352,.72);put("chestnut",70,475,.86);put("gingko",1092,469,.82);
      put("pine",530,470,.82);put("camellia",300,273,.88);put("bamboo",900,-330,.8);
      put("board",214,282,.78);put("camellia",466,406,.75);
      put("ema",454,284,.86,heading-90);put("zelkova",626,-389,.83);
      put("boundary",91,364,.82);put("boundary",866,458,.83);
      put("lantern",308,-283,.81);put("lantern",532,-274,.78);put("lantern",860,300,.84);
      return {...scene,terrain:ground,name:this.name,description:this.description,hasMotion:false,
        drawEnemyFort(ctx,x,y,scale){const size=scale*fortScale;
          ctx.drawImage(canvas,x-volume.frameHalf*size,y-volume.floor*size,canvas.width*size,canvas.height*size);}
      };
    }
  },19*fortScale+35));
})();
