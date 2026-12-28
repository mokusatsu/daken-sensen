"use strict";

(() => {
  const {box,oval,rod,taper}=fieldShapes;
  const heading=battleArt.camera.heading;

  // 広場の演奏用の太鼓と区別し、聖太鼓二台は段を付けた木組みの上に置く。
  function gishoraSanctuary(){
    const p=[box(0,-1,3,41,25,3,"tea"),box(0,-1,7,40,24,2,"tan"),
      box(-7,27,4,17,6,3,"clay"),box(-7,34,2,20,3,2,"tan"),
      box(-18,-10,12,21,15,4,"wood"),box(18,8,11,20,15,2,"wood"),
      box(-18,-10,16,22,16,1,"gold"),box(18,8,13,21,16,1,"iv")];
    for(const [x,y,z,r,h] of [[-18,-10,17,20,39],[18,8,14,17,31]]){
      p.push(taper(x,y,z,h,r*.56,r,1,"clay"),
        taper(x,y,z+1,5,r*.6,r*.66,1,"tea"),
        taper(x,y,z+h*.36,5,r*.77,r*.85,1,"moss"),
        taper(x,y,z+h-12,8,r*.93,r,1,"red"),
        oval(x,y,z+h-2,r+1,r+1,3,"wood"),oval(x,y,z+h+1,r,r,2,"tan"));
      for(let i=0;i<12;i++){
        const a=i*Math.PI/6,c=Math.cos(a),d=Math.sin(a);
        p.push(rod(x+c*r*.67,y+d*r*.67,z+6,x+c*r,y+d*r,z+h-4,1.1,"tea"),
          oval(x+c*r,y+d*r,z+h-6,2,2,2,"iv"));
      }
    }
    return p;
  }


  // 弧の内側を向く太鼓と、踊り手が取り囲む中央の大太鼓。
  const courtDrum=[taper(0,0,0,7,8,7,1,"tea"),taper(0,0,7,11,7,10,1,"moss"),
    taper(0,0,14,4,9,10,1,"iv"),taper(0,0,18,6,10,11,1,"red"),taper(0,0,24,2,12,12,1,"tan"),
    oval(0,0,26,11,11,1,"iv"),rod(-8,-6,28,5,10,29,1,"wood"),rod(6,-6,28,-3,8,29,1,"wood")];
  const leader=[taper(0,0,1,21,10,15,1,"red"),taper(0,0,8,6,12,13,1,"iv"),taper(0,0,20,7,15,16,1,"moss"),
    taper(0,0,27,2,17,17,1,"wood"),oval(0,0,29,16,16,2,"tan")];
  for(const x of [-12,12])leader.push(rod(x,6,22,x,8,3,1.5,"wood"),rod(x,12,31,-x,-5,32,1,"tea"));
  const drumMaker=[
    oval(0,0,3,25,17,3,"clay"),taper(0,0,4,21,23,2,1,"tea"),box(0,14,8,10,1,8,"deep"),
    box(-25,3,5,15,9,5,"wood"),oval(-27,3,12,9,7,4,"tan"),rod(-37,3,5,-37,3,18,1,"wood"),
    box(23,6,6,13,7,5,"ash"),rod(26,10,7,37,18,12,1,"wood"),oval(22,-9,5,7,5,4,"red")
  ];
  const banana=[
    rod(0,0,0,2,0,26,2.5,"wood"),rod(2,0,16,-12,2,35,2.5,"moss"),rod(2,0,17,17,-3,36,2.5,"lime"),
    rod(2,0,17,2,16,39,2.5,"moss"),oval(2,0,22,16,13,8,"lime"),oval(-2,1,14,6,5,4,"gold")
  ];
  const sacredTree=[
    rod(0,0,0,1,0,43,3.5,"wood"),rod(1,0,25,-17,4,50,2.5,"wood"),rod(1,0,28,20,-5,54,2.5,"wood"),rod(1,0,31,2,19,59,2,"wood"),
    oval(-17,4,51,23,18,10,"moss"),oval(20,-5,55,25,20,12,"lime"),oval(3,18,60,24,19,11,"moss"),oval(-2,-4,67,25,21,11,"lime")
  ];
  const reedGate=[
    box(-24,0,18,5,5,18,"wood"),box(24,0,18,5,5,18,"wood"),
    box(0,0,34,32,6,4,"tea"),box(0,0,39,37,10,3,"tan"),box(0,0,44,32,6,3,"clay"),
    box(0,0,48,28,3,2,"tan"),...[-24,24].flatMap(x=>[box(x,0,7,6,6,3,"tan"),box(x,0,27,6,6,2,"tan")])
  ];
  for(const x of [-82,-69,-56,-43,43,56,69,82]){
    reedGate.push(rod(x,0,1,x,0,20+(Math.abs(x)%3)*2,1.1,"wood"),box(x,0,17,2,1,4,"lime"));
  }
  reedGate.push(rod(-83,0,21,-31,0,21,1,"tan"),rod(31,0,21,83,0,21,1,"tan"));
  const wovenBasket=[
    oval(0,0,3,12,10,3,"wood"),taper(0,0,4,13,11,6,1,"tan"),oval(0,0,17,6,5,2,"gold"),
    rod(-9,1,8,9,1,8,1,"wood")
  ];
  const lateriteStone=[
    oval(-12,-2,5,16,10,5,"clay"),oval(7,4,8,19,13,8,"tea"),oval(18,-3,5,10,8,4,"ash"),
    rod(-11,1,11,7,5,18,1.2,"tea")
  ];
  const teaBush=[
    oval(0,0,4,18,13,4,"moss"),oval(-9,2,10,13,10,7,"tea"),oval(9,-2,11,14,11,8,"lime"),
    oval(0,2,16,17,13,7,"moss"),rod(-2,-2,3,-1,-2,18,1.3,"wood")
  ];
  const fieldGranary=[
    oval(0,0,3,17,13,3,"ash"),rod(-10,-6,3,-10,-6,18,1.3,"wood"),rod(10,-6,3,10,-6,18,1.3,"wood"),
    rod(-10,6,3,-10,6,18,1.3,"wood"),rod(10,6,3,10,6,18,1.3,"wood"),oval(0,0,20,20,15,7,"tan"),
    taper(0,0,25,12,19,3,1,"tea"),box(0,11,15,6,1,5,"deep")
  ];

  const colors={
    soil:"#a86648",court:"#ce8d5e",track:"#d4a066",terrace:"#9e7450",grass:"#849e56",tea:"#5d8249",
    leaf:"#759247",banana:"#9dae50",reeds:"#b3a95b",shade:"#4e7045",stone:"#7e6657",ridge:"#765c50",field:"#a6a45b"
  };
  const {noise}=createFieldTerrainGrid();
  function sample(u,v){
    const large=noise(u/117,v/93),grain=noise(u/17,v/21);
    const north=-v-(270+72*Math.sin((u-91)/120)+22*Math.cos(u/39));
    const south=v-(369+71*Math.cos((u-130)/146)-31*Math.sin(u/53));
    const west=-u-(84+31*Math.sin((v+31)/78));
    const east=u-(1173+43*Math.cos((v-70)/82));
    const rim=Math.max(north,south,west,east);
    const courtyard=Math.max(Math.abs(u-483-v*.04)/(147+.29*Math.max(0,v)),(v-112)/428,(-v-112)/372);
    const fieldBand=Math.sin((u+v*.42)/42)+grain*.8;
    let z=0,material=grain>.61?"grass":"field";
    if(courtyard<1){
      const wear=large+.37*grain;
      material=courtyard>.93?"terrace":courtyard>.84?"track":wear>.95?"soil":wear>.48?"court":"track";
    } else if(rim>0){
      z=Math.floor((rim+large*45)/43)*7;
      material=rim<35?"terrace":large>.57?"ridge":"shade";
    } else if(Math.abs(v-.14*u+19)<21&&u<378){
      material="track";
    } else if(fieldBand>.83 && (v<-211 || v>246 || u<145 || u>980)){
      material=fieldBand>1.22?"tea":"grass";
    } else if(grain>.82){
      material="soil";
    }
    if(v>252&&u>10&&u<1090&&courtyard>=1&&rim<248){
      const rows=Math.sin((u*.73+v*.34)/18)+grain*.34;
      material=rows>.54?"tea":rows<-.56?"terrace":"field";
      z=Math.max(z,Math.floor((v-244)/82)*3.5);
    }
    if(u>0&&u<1100&&v>-196&&v<252){
      z=0;
      if(["ridge","shade"].includes(material))material=grain>.53?"field":"grass";
    }
    if(v>-207&&v<243&&courtyard>=1){
      const edge=Math.abs(u-483-v*.04)-147-.29*Math.max(0,v);
      if(edge<24)material="tea";
      else if(edge>65&&edge<90)material="grass";
      else if(large+grain*.5>.99)material="field";
      if(u<370&&Math.abs(v-.14*u+19)<21)material="track";
    }
    if(v< -205&&Math.hypot((u-420)*.61,v+312)<137){material="court";z=0;}
    if(v< -153&&v> -246&&Math.abs(u-465)<48){material="track";z=0;}
    if(v< -116-31*grain&&v> -192&&u>0&&u<1029&&material==="field")material=large>.5?"grass":"leaf";
    if(v>206&&u<325&&Math.abs(u-183-57*Math.sin(v/96))<15)material="track";
    return {z,material};
  }
  const terrain={
    base:"land",color:colors.grass,colors,features:[],
    walkableMaterials:new Set(Object.keys(colors)),sample,
    build(renderer,camera){return bakeRegionalSurface(renderer,camera,this,401,17,[.73,.84,.93,1,1.09,1.18,1.27]);}
  };

  registerRegionalField(withJapanFortEntrance({
    country:"africa",id:33,key:"burundi",place:"ブルンジ",
    name:"ギショラ王宮、太鼓の聖域と丘の畑",
    site:"ブルンジ中部ギテガ県、ギショラ王宮の太鼓の聖域と周辺の丘陵",
    landmark:"聖太鼓ルチテメとムリミルワをモチーフにした祭壇、半円に並ぶ王太鼓、聖なる木と葦の囲い",
    description:"ギショラに伝わる二つの聖太鼓。手前の広場では演奏用の太鼓を数えてみよう。半円の列に中央の大太鼓を加えると奇数になる。中央の太鼓が拍子を決め、ほかの太鼓と踊り手が息を合わせる。",
    sources:[
      ["ブルンジ大統領府｜ギショラに伝わる聖太鼓 Ruciteme と Murimirwa","https://presidence.gov.bi/2022/01/le-president-ndayishimiye-rappelle-que-la-sauvegarde-de-la-culture-est-un-devoir-qui-incombe-a-tout-burundais/"],
      ["UNESCO｜ギショラ王宮、葦の囲いと保護樹、太鼓を守る家系","https://whc.unesco.org/en/tentativelists/6927/"],
      ["UNESCO無形文化遺産｜中央太鼓を囲む奇数の太鼓と儀礼舞踊","https://ich.unesco.org/en/RL/ritual-dance-of-the-royal-drum-00989"],
      ["ブルンジ情報省｜ギショラの王太鼓聖域と演奏者","https://e-muhira.acape-burundi.org/pluginfile.php/231/mod_resource/content/2/Bulletin-MINCOM-2025-2026-Voyage-a-travers-les-provinces-du-Burundi.pdf#page=10"],
      ["OpenStreetMap｜ギショラ周辺","https://www.openstreetmap.org/#map=14/-3.448/29.929"]
    ],
    terrain,fort:gishoraSanctuary(),fortScale:1.39,
    build(art,{renderer,model,stamp,sceneryFrame}){
      const ground=terrain.build(renderer,art.camera),scene=createFieldScenery(ground,sceneryFrame,colors.grass,art.camera.pitch);
      const place=(name,parts,spots)=>{
        model(name,parts);
        for(const [u,v,k,a=0] of spots)scene.place(name,u,v,k,heading+a);
      };
      model("gishora-sanctuary",gishoraSanctuary());
      place("王太鼓の半円",courtDrum,Array.from({length:12},(_,i)=>{
        const a=i*Math.PI/11;
        return [494+194*Math.cos(a),342+145*Math.sin(a),1.34,90+i*180/11];
      }));
      place("中央の大太鼓",leader,[[494,336,1.63,95]]);
      place("太鼓職人の小屋",drumMaker,[[304,-345,1.43,72],[618,-321,1.5,112],[128,534,1.47,-48]]);
      place("聖域の葦門",reedGate,[[465,-248,1.48,90]]);
      place("聖なる木",sacredTree,[[-55,-298,1.43,14],[403,-398,1.48,50],[537,-409,1.42,99],[739,-283,1.55,57],[897,-271,1.36,71],[277,586,1.33,153],[932,427,1.44,-25],[846,-493,1.39,80],[1193,-135,1.46,131],[1120,466,1.43,151],[872,653,1.26,93],[361,644,1.47,22],[-72,503,1.42,43]]);
      place("バナナの群れ",banana,[[-123,-126,1.32,6],[-47,-410,1.3,19],[190,-500,1.35,62],[623,-504,1.43,82],[1057,-334,1.28,106],[1236,115,1.38,152],[1164,314,1.32,139],[983,542,1.41,108],[610,716,1.36,53],[160,588,1.37,34],[182,363,1.58,84],[219,406,1.42,127],[83,467,1.61,35],[871,354,1.73,41],[991,410,1.34,63],[942,528,1.64,81],[252,-249,1.39,165],[181,-298,1.52,-25],[798,-328,1.61,12],[-105,280,1.31,18]]);
      place("編み籠と供え物",wovenBasket,[[219,-368,1.14,78],[558,-418,1.23,89],[811,-365,1.16,105],[-59,424,1.25,-32],[1067,469,1.2,151]]);
      place("丘の茶の茂み",teaBush,[[-92,-215,1.31,28],[-45,-476,1.24,47],[37,-512,1.33,31],[198,-534,1.3,67],[490,-529,1.24,73],[747,-524,1.39,88],[887,-493,1.25,98],[1099,-365,1.33,121],[1232,-205,1.38,151],[1229,90,1.24,139],[1180,358,1.4,156],[1049,554,1.33,126],[858,635,1.39,92],[682,684,1.26,67],[442,683,1.41,35],[236,650,1.24,20],[16,591,1.37,46],[-107,425,1.34,25]]);
      place("高床の穀倉",fieldGranary,[[-18,524,1.22,-36],[800,-456,1.33,89],[850,489,1.43,113],[191,-386,1.56,88],[1138,208,1.18,148]]);
      place("赤土の境石",lateriteStone,[[-96,381,1.39,21],[-10,544,1.28,49],[520,623,1.28,68],[762,609,1.43,94],[1006,497,1.36,127],[1216,286,1.38,142],[1141,-43,1.31,151],[840,-470,1.42,103],[681,-548,1.37,81],[324,-505,1.36,35]]);
      return {...scene,terrain:ground,name:this.name,description:this.description,hasMotion:false,
        drawEnemyFort(ctx,x,y,scale){stamp(ctx,"gishora-sanctuary",x,y,scale*1.39);}
      };
    }
  },54));
})();
