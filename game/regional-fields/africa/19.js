"use strict";

(() => {
  const heading=battleArt.camera.heading, yaw=heading*Math.PI/180;
  const sine=Math.sin(yaw), cosine=Math.cos(yaw), fortScale=1.64;
  const field=([u,v,...rest])=>[-(u-500)*sine-v*cosine,(u-500)*cosine-v*sine,...rest];
  const rect=(material,u0,v0,u1,v1,level=35,edge=3)=>({shape:"area",material,points:[[u0,v0],[u1,v0],[u1,v1],[u0,v1]].map(field),level,edge});
  const patch=(material,points,level=35,edge=3)=>({shape:"area",material,points:points.map(field),level,edge});
  const line=(material,points,width,edge=3,level=35)=>({shape:"line",material,points:points.map(field),width,edge,level});
  const prop=(label,parts,at)=>({label,parts,at:at.map(field)});
  const box=(x,y,z,rx,ry,rz,material,round=0)=>`b ${x} ${y} ${z} ${rx} ${ry} ${rz} ${round} ${material}`;
  const oval=(x,y,z,rx,ry,rz,material)=>`e ${x} ${y} ${z} ${rx} ${ry} ${rz} ${material}`;
  const rod=(x,y,z,ex,ey,ez,r,material)=>`l ${x} ${y} ${z} ${ex} ${ey} ${ez} ${r} ${material}`;

  // 高く厚い土壁、白い門枠、小さな壁孔を組にして、モスクではないダマガラム王宮の入口を作る。
  function zinderPalace(){
    const p=[box(0,-4,4,34,25,4,"clay"),box(0,-4,17,32,23,13,"tea"),box(0,-4,31,31,22,2,"tan"),
      box(-23,-8,37,10,12,8,"clay"),box(24,-4,34,9,14,6,"tea"),box(-23,-8,46,11,13,1,"tan"),box(24,-4,41,10,15,1,"ash"),
      box(0,23,18,12,1,18,"iv"),box(0,25,12,8,1,12,"ink"),oval(0,26,24,8,1,6,"ink"),
      box(0,22,36,14,3,2,"iv"),box(0,23,40,8,2,2,"gold"),
      box(-28,19,19,3,1,4,"deep"),box(-18,19,28,2,1,3,"deep"),box(18,19,29,2,1,3,"deep"),box(29,19,20,3,1,4,"deep"),
      box(-11,22,43,2,4,3,"tan"),box(11,22,43,2,4,3,"tan"),box(-31,-10,42,2,2,3,"tea"),box(31,1,39,2,2,3,"tea")];
    for(const x of [-29,-19,-9,9,19,29]) for(const z of [14,23,32]) p.push(box(x,20,z,1.1,1,1.3,"deep"));
    for(const x of [-25,-15,15,25]) p.push(rod(x,-26,35,x,-26,47,.9,"wood"));
    for(const x of [-10,10]) p.push(box(x,28,4,7,4,2,"ash"));
    return p;
  }

  const hausaHouse=[
    box(0,0,6,24,16,6,"clay"),box(0,0,13,25,17,1,"tan"),box(0,0,15,20,12,2,"tea"),
    box(0,16,8,6,1,7,"ink"),box(-16,16,11,3,1,3,"deep"),box(16,16,11,3,1,3,"deep"),
    box(-8,17,16,2,1,2,"iv"),box(8,17,16,2,1,2,"iv"),box(-25,-4,8,3,8,7,"tea"),box(-25,-4,16,4,9,1,"tan"),
  ];
  const courtyardWing=[
    box(-16,-2,7,16,18,7,"tea"),box(-16,-2,15,17,19,1,"tan"),box(-16,-2,17,13,14,2,"clay"),
    box(17,6,6,13,12,6,"clay"),box(17,6,13,14,13,1,"ash"),box(17,6,15,10,9,2,"tea"),
    box(0,19,7,12,1,7,"ink"),box(-25,9,10,3,1,4,"deep"),box(26,14,10,3,1,4,"deep"),
    box(-3,-21,9,11,5,9,"tea"),box(-3,-21,19,12,6,1,"tan"),
  ];
  const raisedStore=[
    box(0,0,7,18,14,7,"clay"),box(0,0,15,19,15,1,"tan"),box(0,0,23,16,12,7,"tea"),box(0,0,31,17,13,1,"ash"),
    box(0,0,33,12,8,2,"clay"),box(0,14,10,4,1,8,"ink"),box(-12,14,17,3,1,3,"deep"),box(12,14,17,3,1,3,"deep"),
    box(-20,-6,7,4,8,7,"tea"),box(21,6,7,4,8,7,"clay"),
  ];
  const wallDrawing=[
    box(0,0,5,27,13,5,"clay"),box(0,0,11,28,14,1,"tan"),box(0,0,13,23,10,2,"tea"),
    box(0,13,7,7,1,6,"ink"),
    ...[-17,-8,0,8,17].flatMap((x,i)=>[box(x,14,16,1.2,1,3,i%2?"iv":"gold"),box(x,14,21,3,1,1,"iv")]),
    box(-28,3,9,2,7,8,"tea"),box(28,-3,9,2,7,8,"tea"),
  ];
  const marketShade=[
    rod(-18,-10,0,-18,-10,16,1.1,"wood"),rod(18,-10,0,18,-10,16,1.1,"wood"),rod(-18,10,0,-18,10,16,1.1,"wood"),rod(18,10,0,18,10,16,1.1,"wood"),
    box(0,0,17,22,13,1,"red",1),box(0,0,19,18,10,.8,"gold",1),box(0,6,5,15,7,1.2,"wood"),
    oval(-9,6,8,6,4,4,"lime"),oval(5,6,8,6,4,4,"sun"),oval(15,4,7,5,4,3,"tea"),
  ];
  const graniteOutcrop=[
    box(-12,-3,5,17,11,5,"slate",3),box(6,4,10,19,12,8,"tea",3),box(16,9,17,13,10,5,"ash",3),
    oval(-24,7,5,10,8,5,"slate"),oval(25,-7,5,9,7,5,"tea"),
  ];
  const neem=[
    rod(0,0,0,1,0,28,3,"wood"),rod(1,0,16,-14,4,32,1.9,"tea"),rod(1,0,17,17,-5,34,2,"wood"),
    oval(-14,4,33,19,16,10,"moss"),oval(15,-5,36,20,17,11,"lime"),oval(2,2,44,18,15,10,"moss"),
  ];
  const potteryStack=[
    oval(-10,0,4,8,7,4,"red"),oval(1,-4,5,9,8,5,"sun"),oval(12,3,4,7,6,4,"tea"),
    box(0,0,8,18,10,1,"ash",1),
  ];
  const form=(shape,u,v,w,d,h,material)=>{const [side,depth]=field([u,v]);return [shape,side,depth,w,d,h,material];};
  // 布市から果物市へ曲がる表通りと、その奥の住居の路地。
  const cloth=fieldStreet(0,-213,-13);
  const point=(street,d,offset=0)=>street.lot(d,offset,1).slice(0,2);
  const fruit=fieldStreet(...point(cloth,410),-4);
  const east=fieldStreet(1006,-503,90);
  const shop=(street,d,depth,k)=>{
    const [u,v,size,angle]=street.lot(d,-depth,k);
    return [u,v,size,heading+angle];
  };
  const bend=(offset)=>[point(cloth,-85,offset),point(cloth,410,offset),point(fruit,610,offset)];
  const terrain={
    type:"town",base:"land",path:"road",
    walkableMaterials:["ground","road","plaza","courtyard","earth","market","granite","drain"],
    colors:{ground:"#b77858",road:"#e5ae7c",plaza:"#d6a475",courtyard:"#955c44",earth:"#c5865d",market:"#ce9564",granite:"#75645c",drain:"#8e705b",rock:"#584a49",sky:"#b1a08a",water:"#78999d"},
    forms:[
      form("hill",51,544,139,102,91,"granite"),form("hill",185,608,90,118,56,"granite"),
      form("hill",1137,614,185,137,103,"granite"),form("ridge",1305,-445,178,92,61,"granite")],
    features:[
      // 宮殿前の小広場から、土塁の内側を回って南門へ出る。
      patch("plaza",[[-90,-121],[157,-133],[224,-50],[172,83],[-19,137],[-115,33]],35,4),
      line("courtyard",[[-90,-121],[157,-133],[224,-50],[172,83],[-19,137],[-115,33],[-90,-121]],12,2),
      patch("earth",[[207,-145],[633,-200],[979,-110],[877,83],[488,52],[231,13]],35,4),
      patch("market",[...bend(-201),...bend(32).reverse()],35,5),
      line("earth",bend(-105),14,3),
      line("road",bend(0),18,3),
      patch("earth",[[969,-317],[1224,-321],[1220,-70],[1054,12],[961,-36]],35,5),
      line("road",[point(east,0),point(east,539)],16,3),
      line("earth",[point(east,255),[1185,-248]],13,2),
      line("road",[[33,-12],[192,-56],[366,-84],[642,-99],[895,12],[1314,114]],33,3),
      line("road",[point(cloth,303,-221),point(cloth,303),[225,-162],[156,-97]],20,4),
      line("road",[point(fruit,346,-228),point(fruit,346),[694,-193],[642,-99]],16,3),
      line("road",[[157,84],[274,180],[509,169],[802,189],[978,76],[1006,15]],26,3),
      line("road",[[486,603],[641,633],[793,660]],17,3),
      line("road",[[85,399],[235,361],[515,355],[746,314],[1006,241]],18,3),
      line("road",[[274,180],[324,359],[520,385],[520,550],[388,780]],20,3),
      line("road",[[802,189],[857,283],[1048,383]],15,3),
      // 花崗岩の尾根を結ぶ土塁を門の両脇まで延ばす。
      line("courtyard",[[-116,528],[101,386],[291,426],[465,496]],32,2,78),
      line("courtyard",[[579,496],[751,444],[967,479],[1096,578]],33,2,78),
      line("earth",[[-116,528],[101,386],[291,426],[465,496]],13,2,82),
      line("earth",[[579,496],[751,444],[967,479],[1096,578]],13,2,82)
    ]};
  const cityGate=[box(-27,0,15,11,12,15,"tea"),box(27,0,15,11,12,15,"tea"),
    box(-27,0,33,9,10,4,"clay"),box(27,0,33,9,10,4,"clay"),
    box(0,0,27,18,7,5,"tan"),box(0,0,34,20,6,3,"clay"),
    box(-13,0,20,4,7,3,"tan"),box(13,0,20,4,7,3,"tan"),
    ...[-27,27].map(x=>box(x,12,23,2,1,4,"ink"))];
  const wovenCanopy=[box(0,0,19,23,17,2,"iv"),box(0,0,22,7,17,1,"sky"),
    ...[-19,19].flatMap(x=>[rod(x,-12,0,x,-12,19,1,"wood"),rod(x,12,0,x,12,19,1,"wood")]),
    box(0,3,5,18,9,4,"tea"),oval(0,3,10,14,7,3,"gold")];
  registerRegionalField(withJapanFortEntrance({
    country:"africa",id:19,key:"niger",place:"ニジェール",
    name:"ジンデル・ビルニのスルタン宮殿と花崗岩の旧市街",
    site:"ダマガラムの旧都ジンデル、ビルニ地区のスルタン宮殿・土壁・花崗岩の露頭と市場の路地",
    landmark:"白枠の大きな門、手塗り土壁の小孔、屋上の張り出しを持つスルタン宮殿",
    description:"スルタン宮殿から環状の広場へ出ると、北の布市と果物市へ道が分かれる。手前には花崗岩の尾根を結ぶビルニの土塁が残り、門の下を南へ続く道が通る。",
    sources:[
      ["UNESCO暫定一覧｜花崗岩の露頭に囲まれたビルニとダマガラムのスルタン宮殿","https://whc.unesco.org/fr/listesindicatives/5040"],
      ["ICCROM｜土造の厚い宮殿壁、小さな壁孔、屋上のヤシ材構造と中庭","https://www.iccrom.org/sites/default/files/publications/2019-11/iccrom_ics02_traditionalpractices_en.pdf#page=26"],
      ["ICCROM資料｜王宮西面の正面図と中央入口・諸室の構成","https://www.iccrom.org/sites/default/files/2017-12/pratiquestradition_fr.pdf#page=52"],
      ["Studio Kalangou｜ビルニを囲んだガルーの七つの門と土壁遺構","https://www.studiokalangou.org/99051-sauvegarde-patrimoine-historique-zinder"],
    ],
    terrain,fort:zinderPalace(),fortScale,
    props:[
      prop("土塁の南門",cityGate,[[520,496,1.5,heading-90]]),
      prop("小孔のあるハウサ住居",hausaHouse,[
        shop(cloth,34,63,1.3),shop(cloth,157,163,1.38),shop(cloth,392,159,1.18),
        shop(fruit,180,165,1.24),shop(fruit,434,166,1.3),shop(east,181,69,1.26)]),
      prop("中庭を囲む翼棟",courtyardWing,[
        shop(cloth,54,167,1.32),shop(fruit,71,168,1.33),shop(fruit,274,170,1.39),shop(east,329,75,1.32)]),
      prop("二層の穀物倉",raisedStore,[
        shop(cloth,235,159,1.26),shop(fruit,534,165,1.42),shop(east,83,62,1.39),shop(east,431,65,1.2)]),
      prop("土壁の幾何学模様",wallDrawing,[
        shop(cloth,134,57,1.25),shop(fruit,528,59,1.21),shop(cloth,-51,148,1.25),[1196,-194,1.24,heading-90]]),
      prop("青布を掛けた染物店",wovenCanopy,[
        shop(cloth,204,57,1.09),shop(cloth,262,58,1.19),shop(cloth,354,55,1.09),
        shop(fruit,11,55,1.16),shop(fruit,75,58,1.25)]),
      prop("果物売りの日よけ",marketShade,[
        shop(fruit,138,51,1.18),shop(fruit,196,49,1.2),shop(fruit,261,52,1.3),
        shop(fruit,398,56,1.19),shop(fruit,458,55,1.23),[1135,-297,1.16,heading+90],[1197,-297,1.22,heading+90]]),
      prop("南門の隊商宿",courtyardWing,[[220,296,1.33,heading+77],[748,568,1.28,heading+100]]),
      prop("土塁沿いの穀物倉",raisedStore,[[397,305,1.18,heading+93],[391,531,1.21,heading+30]]),
      prop("南の路地の住居",hausaHouse,[[494,288,1.33,heading+93],[593,278,1.18,heading+85],[777,251,1.29,heading+75]]),
      prop("ビルニを縁取る花崗岩",graniteOutcrop,[[-44,362,1.51,heading+6],[87,512,1.67,heading+23],[211,573,1.51,heading+1],[129,648,1.48,heading+59],[911,590,1.67,heading+60],[186,499,1.44,heading+28],[1112,474,1.48,heading+2],[1193,335,1.34,heading+72],[989,556,1.5,heading+29],[1051,640,1.7,heading+39]]),
      prop("中庭のニーム",neem,[[35,254,1.29,heading],[319,604,1.47,heading],[656,534,1.38,heading+58],[1048,452,1.37,heading],[236,710,1.44,heading+19],[135,320,1.14,heading],[755,734,1.36,heading],[1141,-218,1.39,heading],[1188,-33,1.16,heading],[1190,179,1.45,heading],[821,538,1.21,heading]]),
      prop("市場の鉢と荷物",potteryStack,[shop(cloth,-42,65,1.13),shop(fruit,303,65,1.11),shop(fruit,384,141,1.04),[1128,-365,1.04,heading],[837,-263,1.22,heading],[679,265,1.28,heading]])
    ],
  },56));
})();
