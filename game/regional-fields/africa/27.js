"use strict";

(() => {
  const heading=battleArt.camera.heading, yaw=heading*Math.PI/180;
  const at=([u,v,...rest])=>[-(u-500)*Math.sin(yaw)-v*Math.cos(yaw),(u-500)*Math.cos(yaw)-v*Math.sin(yaw),...rest];
  const {box,oval,rod,taper}=fieldShapes;

  const face=(material,points,level=35,edge=4)=>({shape:"area",material,points:points.map(at),level,edge});
  const route=(material,points,width,level=35,edge=3)=>({shape:"line",material,points:points.map(at),width,level,edge});
  const prop=(label,parts,spots)=>({label,parts,at:spots.map(at)});

  // Sainte-Anne は長い青緑のヴォールト、正面の大アーチ、高い細い鐘塔を同時に見せる。
  function saintAnne(){

    const p=[box(0,0,2,26,33,2,"ash"),box(0,-4,14,20,26,12,"clay"),
      box(0,23,15,19,3,14,"iv"),box(0,27,11,10,2,9,"deep"),oval(0,27,18,10,2,10,"deep"),
      box(0,30,4,14,4,2,"tan"),box(0,29,11,1,1,8,"gold")];
    for(let i=0;i<=9;i++)p.push(box(0,-3,24+2*i,23-21*(i/9)**1.55,30,1.25,"sea"));
    for(const y of [-24,-11,2,15]){
      p.push(box(-21,y,13,1,3,9,"deep"),box(-22,y-5,13,2,2,12,"iv"),rod(-22,y-5,25,-9,y-5,39,1,"iv"));
    }
    p.push(box(17,18,24,6,6,22,"iv"),box(17,24,40,3,1,5,"deep"),
      box(17,18,46,7,7,1,"sea"),taper(17,18,47,11,7,1,1,"moss"),rod(17,18,57,17,18,60,1,"gold"),box(17,18,58,3,1,1,"gold"));
    return p;
  }
  const boulevardHouse=[box(0,0,10,25,14,10,"clay",1),box(0,0,21,27,16,2,"tea"),box(0,0,24,24,13,1,"red"),
    box(-17,13,11,4,1,8,"deep"),box(0,14,12,4,1,9,"deep"),box(17,13,11,4,1,8,"deep"),
    box(0,17,4,28,3,1,"tan"),box(-18,-10,19,4,4,7,"iv"),box(19,5,18,4,5,5,"iv")];
  const modernBlock=[box(0,-3,15,31,18,15,"ash",1),box(0,-2,31,33,20,2,"steel"),box(0,15,17,30,1,16,"sky"),
    box(-24,17,13,2,1,11,"iv"),box(24,17,13,2,1,11,"iv"),box(-10,18,18,4,1,3,"deep"),box(10,18,18,4,1,3,"deep"),
    box(0,-12,33,17,8,3,"tea")];
  const courtyardHouse=[box(0,0,8,27,19,8,"clay",1),box(0,0,18,29,21,2,"red"),box(-13,13,15,8,1,10,"iv"),
    box(13,13,15,8,1,10,"iv"),box(0,13,8,6,1,7,"deep"),box(0,14,21,30,2,2,"tea"),
    box(-18,-10,21,7,7,4,"iv"),box(17,-11,22,7,7,5,"iv")];
  const marketHall=[box(0,0,5,31,18,5,"wood"),box(0,0,16,35,22,3,"sun"),box(0,0,20,30,18,2,"red"),
    box(-20,17,10,5,1,8,"deep"),box(-7,17,11,5,1,9,"deep"),box(7,17,11,5,1,9,"deep"),box(20,17,10,5,1,8,"deep"),
    rod(-25,-12,3,-25,-12,17,1,"wood"),rod(25,-12,3,25,-12,17,1,"wood")];
  const parishAnnex=[box(0,0,8,22,17,8,"iv",1),box(0,0,18,25,20,3,"moss"),box(0,0,22,18,14,2,"tea"),
    box(-12,14,12,5,1,7,"sky"),box(12,14,12,5,1,7,"sky"),box(0,15,6,7,1,6,"deep"),
    box(18,-8,16,5,6,8,"clay")];
  function flameTree(){
    const p=[rod(0,0,0,-1,0,30,3,"wood"),rod(-1,0,18,-17,4,38,2,"wood"),rod(-1,0,19,16,-3,40,2,"wood")];
    for(const [x,y,z,rx,ry] of [[-17,4,39,19,16],[16,-4,42,20,17],[1,4,51,22,20],[-7,7,48,10,8],[12,0,49,9,8]]) p.push(oval(x,y,z,rx,ry,10,"moss"));
    p.push(oval(-12,5,47,7,7,3,"red"),oval(14,-3,51,7,7,3,"red"),oval(1,5,56,5,5,2,"sun"));
    return p;
  }
  const taxi=[box(0,0,6,16,8,4,"gold"),box(1,0,11,10,8,3,"deep"),box(1,0,15,8,7,1,"iv"),
    ...[-11,11].flatMap(x=>[-6,6].map(y=>oval(x,y,3,3,2,3,"ink")))];
  const kiosk=[box(0,0,3,15,10,3,"wood"),box(0,0,13,18,13,2,"red"),box(0,0,16,15,10,1,"iv"),
    ...[-12,12].flatMap(x=>[rod(x,-8,0,x,-8,15,1,"wood"),rod(x,8,0,x,8,15,1,"wood")]),box(0,8,6,11,2,4,"gold")];

  const net=[rod(0,-38,0,0,-38,23,1.4,"iv"),rod(0,38,0,0,38,23,1.4,"iv"),rod(0,-38,23,0,38,23,1.4,"iv"),
    ...[-38,38].map(y=>rod(0,y,23,-14,y,0,1,"ash"))];
  const stand=[box(0,0,4,59,23,4,"ash"),box(0,-6,11,59,17,4,"clay"),box(0,-12,18,59,11,4,"tan"),
    ...[-53,0,53].map(x=>rod(x,-19,0,x,-19,42,2,"iv")),box(0,-3,43,62,31,2,"steel"),box(0,25,44,62,3,3,"iv")];
  const rect=(m,x,y,w,h)=>face(m,[[x,y],[x+w,y],[x+w,y+h],[x,y+h]],35,1);
  const ring=(cx,cy,r)=>Array.from({length:33},(_,i)=>[cx+r*Math.cos(i*Math.PI/16),cy+r*Math.sin(i*Math.PI/16)]);
  const terrain={
    type:"town",base:"land",path:"paving",
    walkableMaterials:["ground","avenue","paving","plaza","lawn","walk","garden","brick","chalk"],
    colors:{ground:"#b59377",avenue:"#737278",paving:"#c4b5a6",plaza:"#d5bd8c",lawn:"#7a9e4e",garden:"#588548",walk:"#ad8557",brick:"#ae6646",chalk:"#f1dfbe"},
    forms:[],
    features:[
      rect("paving",-450,-580,1850,318),rect("garden",-300,-245,1480,162),
      rect("lawn",-160,-111,1350,318),rect("plaza",-125,-143,392,385),
      route("avenue",[[-514,-344],[1600,-344]],49),
      ...[132,433,761,1070].map(x=>route("avenue",[[x,-843],[x,-297],[x+201,180]],44)),
      route("avenue",[[-414,180],[261,174],[678,102],[1190,-58],[1447,-245]],65),
      route("paving",[[0,0],[201,-20],[448,-24],[787,-66],[953,-124],[1080,-224]],45),
      rect("walk",-77,253,940,472),rect("brick",62,279,726,413),rect("garden",92,306,666,361),
      ...[0,2,4,6,8].map(i=>rect("lawn",100+i*65,311,65,350)),
      route("chalk",[[100,312],[750,312],[750,662],[100,662],[100,312]],5,35,1),
      route("chalk",[[425,312],[425,662]],5,35,1),route("chalk",ring(425,487,55),5,35,1),
      ...[100,750].flatMap((x,i)=>[98,39].map((d,k)=>route("chalk",[[x,387+k*47],[x+(1-2*i)*d,387+k*47],[x+(1-2*i)*d,587-k*47],[x,587-k*47]],5,35,1))),
      route("avenue",[[920,32],[860,249],[847,930]],38),
      route("paving",[[856,443],[1340,316]],34)
    ]
  };
  registerRegionalField(withJapanFortEntrance({
    country:"africa",id:27,key:"congo",place:"コンゴ共和国",name:"ブラザヴィル、サンタンヌ聖堂とエブエ競技場",
    site:"ブラザヴィルのポトポト地区、サンタンヌ聖堂と隣接するフェリックス・エブエ競技場",
    landmark:"青緑色の長いヴォールト屋根、細い鐘塔、自然換気のために開いた高い三角窓",
    description:"青緑の屋根が弧を描く聖堂の隣に、白線の鮮やかなサッカー場が広がる。試合の日には並木道の売店や赤い屋根の市場を抜けて、観客が屋根付きのスタンドに集まる。",
    sources:[
      ["Les Dépêches de Brazzaville｜聖堂に隣接するポトポトの競技場","https://www.adiac-congo.com/content/le-stade-felix-eboue-6622"],
      ["PAG Architecture｜サンタンヌ聖堂のヴォールト、開口、気候への配慮","https://www.pag-architecture.com/projets/basilique-sainte-anne"],
      ["Kamba Africa｜ブラザヴィルのサンタンヌ聖堂、緑の屋根","https://kambaafrica.com/wp-content/uploads/2023/07/Kamba_Brazzavile_factsheet.pdf#page=4"],
      ["OpenStreetMap｜サンタンヌ聖堂周辺","https://www.openstreetmap.org/#map=17/-4.2716/15.2738"]
    ],
    terrain,fort:saintAnne(),fortScale:1.24,

    props:[
      prop("白いゴール",net,[[100,487,1.21,heading+90],[750,487,1.21,heading-90]]),
      prop("屋根付き観覧席",stand,[[244,718,1.22,heading-90],[398,718,1.22,heading-90],[552,718,1.22,heading-90]]),
      prop("並木道の角家",boulevardHouse,[[-72,-264,1.42,heading-90],[358,-261,1.37,heading-90],[864,-259,1.27,heading-90],[1155,274,1.36,heading+75],[935,512,1.4,heading-105]]),
      prop("通り沿いの集合住宅",modernBlock,[[24,-435,1.41,heading+90],[266,-454,1.64,heading+90],[565,-437,1.45,heading+90],[892,-431,1.62,heading+90],[1063,303,1.5,heading+75]]),
      prop("中庭付きの住居",courtyardHouse,[[-82,-443,1.13,heading+90],[350,-433,1.09,heading+90],[669,-425,1.08,heading+90],[951,-253,1.26,heading-90],[1045,483,1.34,heading-105]]),
      prop("市場の深い庇",marketHall,[[560,-253,1.41,heading-90],[666,-253,1.38,heading-90],[982,-420,1.14,heading+90],[948,336,1.31,heading+75]]),
      prop("教区の集会所",parishAnnex,[[22,-259,1.56,heading-90],[242,-249,1.31,heading-90],[1180,-420,1.2,heading+90]]),
      prop("炎樹の木陰",flameTree(),[[-49,334],[1,446],[-22,562],[30,640],[142,708],[639,731],[812,611],[808,388],[996,509],[1140,427],[1205,-250],[1002,-262],[718,-225],[293,-252],[509,-439],[202,-441],[811,-428],[1204,-211],[1210,-180],[1315,80],[1167,147]].map(([x,y],i)=>[x,y,1.12+.19*Math.cos(i),heading+i*42])),
      prop("路肩の売店",kiosk,[[28,338,1.22,heading+180],[28,400,1.19,heading+180],[794,300,1.15,heading+1],[795,546,1.22,heading+1],[925,251,1.27,heading+181],[1226,-241,1.21,heading-90]]),
      prop("黄色いタクシー",taxi,[[96,-344,1.15,heading+90],[717,-344,1.16,heading+90],[1019,-345,1.12,heading+90]])
    ]
  },52));
})();
