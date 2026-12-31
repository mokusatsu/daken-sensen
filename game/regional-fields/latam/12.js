"use strict";

(() => {
  const {box, oval, rod, taper} = fieldShapes;
  const {noise,hash,clamp} = createFieldTerrainGrid();
  const {abs,min,max,round} = Math;
  const fortScale = 1.84;
  const siding = 539, gauge = 21;

  const colors = {
    pampa:"#d9a568", piedra:"#c58f5c", costra:"#efd4a0", caliche:"#ddb677",
    ripio:"#ac7050", escoria:"#925c4b", yeso:"#e6bb83", veta:"#f3deaf",
    relleno:"#c69b70", salitre:"#dbb684", solar:"#c5946b",
    calle:"#d6b690", rueda:"#c9a181", senda:"#e4caa0", solera:"#f2d9af",
    baldosas:"#d3ac83", albero:"#e2be90", borde:"#bd8869", sombra:"#a48b69",
    terraplen:"#b79474", piedraGris:"#8d7869", hierro:"#585362", traviesa:"#866452",
    fondo:"#55484a", sillar:"#91705b", hormigon:"#b4a496"
  };

  // 町の北端は鉱滓を列車から降ろして造った、頂部が平らな堆積丘。
  function sample(u,v) {
    const dune = noise(u/133,v/97)-.5, grit = noise((u+v)/23,(v-u)/36)-.5;
    const chip = hash(round(u/3.5),round(v/3.5));
    const soil = dune+.36*grit+.09*(chip-.5);
    const chalk = soil>.26?"costra":soil>.03?"caliche":soil<-.25?"piedra":"pampa";
    const pile = -u-102+min(88,max(-75,.38*v)) - max(0,v-310)*1.8
      + 40*dune+14*grit;
    if(pile>0) {
      const d = pile + 13*noise(v/43,u/30);
      const z = min(61,max(0,(d-9)*.54)+clamp((d-53)*.78,0,12)+clamp((d-93)*.65,0,7));
      const band = d+grit*6;
      const material = d>127 ? (soil>.12?"yeso":"ripio")
        : band<14 ? "piedra" : band<24||abs(band-75)<4 ? "yeso"
        : band<40||band>91 ? "escoria" : "ripio";
      return {z,material};
    }
    // 東と南の砂礫は低い尾根が途切れ、白い鉱物の筋が横切る。
    const east = -v-554+min(54,max(-60,(u-712)*.19));
    const south = u-1160-.54*max(0,v)+.43*max(0,-v);
    const bank = max(east,south)+86*dune+24*grit;
    const entry = v-178-.28*(u-1118);
    if(u>1102&&abs(entry)<22&&v<299) return {z:0,material:abs(entry)>16?"rueda":"senda"};
    if(bank>0 && (u>982 || v< -501)) {
      const rib = noise(u/72,v/113), depth = bank + 13*grit;
      const z = min(1,bank/87)*(13 + 45*rib + 15*grit);
      return {z, material:abs(depth-31)<7 || abs(depth-123)<10 || soil>.26?"veta":
        depth<18||rib>.73?"yeso":rib<.28?"piedra":grit<-.28?"ripio":"caliche"};
    }
    if(u< -130||v< -505||v>785+soil*170||u>1315) return {z:0,material:chalk};

    let material = soil>.19?"salitre":soil<-.13?"solar":"relleno";
    // 工業区の縁に沿ってバケダノ通りを南へ下る。
    const west = v-(464-.75*max(0,u-718)), eastLane = v+249;
    const width = abs(west);
    const ramirez = abs(u-106), mercado = abs(u-553);
    const street = min(u<1114?width-18:999,abs(eastLane)-17,u<553?abs(v-335)-13:999,
      v<456?ramirez-17:999, v<442?mercado-17:999);
    if(street<5) material = street>0?"solera":abs(street+9)<2?"rueda":"calle";
    if(u>82&&u<129&&abs(v)<68) material="senda";
    if(u>49&&u<83&&abs(v)<80) material="baldosas";

    // 広場の角を落とし、中央の八角形から四隅と東西の商店へ小径を延ばす。
    const du = abs(u-328), dv=abs(v);
    const edge = max(du-199,-v-224,v-312,du+max(v-92,-v)-374);
    if(edge<3) {
      const radial = max(du,dv,(du+dv)*.723);
      const cross = min(dv-31,du-19,abs(du-dv*(v>0?.70:.95))-15);
      if(edge> -6) material="solera";
      else if(edge> -25) material="baldosas";
      else if(edge> -30) material="borde";
      else if(radial<56) material=radial>48?"solera":radial>40?"borde":"senda";
      else if(cross<0) material="senda";
      else if(cross<5) material="baldosas";
      else material=soil>.18?"salitre":"albero";
      if((v>216||v< -186)&&cross>12&&edge< -10) {
        material=abs(cross-16)<4||edge> -16?"solera":soil<-.17?"sombra":"relleno";
      }
    }
    // 購買所の裏口には、かつて物資を運び込んだ鉄道の跡が斜めに続く。
    const scar = abs(v-402+(u-403)*1.17);
    if(u>393&&u<970&&scar<28) material=scar>22?"borde":scar<8?"senda":"calle";
    if(u>575&&u<596&&v< -271&&v> -444) material="baldosas";
    if(u>570&&u<813&&abs(v-275)<9) material="senda";
    if(u>720 && v< -264 && u<1004 && v> -503) {
      const passage = min(abs(u-777),abs(u-881),abs(u-978));
      if(passage<22) material=passage<16?"calle":"salitre";
    }
    if(u>952+90*soil && v> -194 && v<292 && width>24) {
      material = chalk;
      if(abs(u-1096)<23&&abs(v-103)<22) material="hormigon";
    }
    const exhibit = abs((u-1006)*.8-(v-328)*.6)<57 && abs((u-1006)*.6+(v-328)*.8)<27;
    if(exhibit) material="hormigon";
    if(v>=487) {
      material=grit<-.29?"piedra":dune>.12?"relleno":"terraplen";
      if(v>700+45*soil||u>805+30*grit) material=chalk;
      // 煙突東のＴ字形の油槽。開口 → 石積み → 底の順に掘り下げる。
      const cistern = min(max(abs(u-221)-37,abs(v-509)-10),max(abs(u-221)-9,abs(v-498)-12));
      if(cistern<6) return cistern>=0?{z:0,material:"sillar"}:{z:-14,material:"fondo"};
      if(u>183&&u<266&&abs(v-563)<32) material="hormigon";
      if(u>=346&&u<=730&&abs(v-siding)<23) {
        const rail = abs(abs(v-siding)-gauge/2)<1.8;
        material = rail?"hierro":abs(v-siding)<18&&abs((u-500)/14-round((u-500)/14))<.05?"traviesa":"piedraGris";
      }
    }
    return {z:0,material};
  }

  const terrain = {
    base:"land", color:colors.pampa, colors, features:[], sample,
    walkableMaterials:new Set(["pampa","caliche","costra","piedra","relleno","salitre","solar",
      "calle","rueda","senda","solera","baldosas","albero","borde","sombra"]),
    build(renderer,camera){
      return bakeRegionalSurface(renderer,camera,this,364,5,[.71,.82,.92,1,1.08,1.16,1.24]);
    }
  };

  // 劇場の南に張り出すホワイエと切符売り場。三つの戸の中央から広場に出る。
  function teatro() {
    const parts=[
      box(0,-6,2,31,17,2,"sandstoneGray"),
      box(0,-6,8,31,17,6,"tan"),box(0,-6,23,31,17,10,"tea"),
      box(0,-6,34,31,17,1,"tan"),box(0,-6,35,29,15,1,"sandstoneGray"),
      box(0,-6,36,28,10,1,"steel"),box(0,-6,37,28,4,1,"sandstoneGray"),
      box(0,-6,38,28,1,.5,"wood"),
      box(0,-23,35,31,1,1,"tea"),box(0,11,35,31,1,1,"tea"),
      box(-31,-6,35,1,17,1,"tea"),box(31,-6,35,1,17,1,"tea"),
      box(-31,-6,37,1,10,1,"wood"),box(31,-6,37,1,10,1,"wood")
    ];
    for(const x of [-26,-11,5,23]){
      parts.push(box(x,-6,36,.5,13,.5,"wood"),box(x,-6,37,.5,6,.5,"tan"));
    }
    // 長い横板の継ぎ目。外に出る梁は壁の上部に木口だけが並ぶ。
    for(const z of [5,11,16,21,25,31]){
      parts.push(box(0,-6,z,31,17,.5,z<14?"tea":"wood"));
    }
    for(const side of [-1,1]){
      const x=side*31;
      parts.push(box(x,-4,19,.5,12,.5,"tan"),box(x,0,28,.5,9,.5,"tan"),
        box(x,-14,24,.5,5,.5,"tan"),box(x,-18,8,.5,4,.5,"wood"),
        box(x,-12,20,1,.5,10,"wood"),box(x,-21,21,1,.5,11,"tea"));
      for(const y of [-21,-15,-9,-3,3,9]) parts.push(box(side*32,y,30,1,1,1,"umber"));
      for(const u of [3,9,15,21,27]) parts.push(box(side*u,12,30,1,1,1,"umber"));
      parts.push(box(side*13,11,22,1,1,8,"wood"),box(side*21,11,26,6,.5,.5,"tan"));
    }
    // 副出入口の引き戸と、その上の小窓。西壁の下には小さな庇がかかる。
    parts.push(box(-26,12,6,4,1,5,"deepTeal"),box(-26,13,6,3,1,4,"sea"),
      box(-26,14,6,.5,.5,4,"patina"),box(-26,14,6,4,.5,.5,"patina"),
      box(-26,14,1,5,3,1,"sandstoneGray"),box(-26,18,.5,6,2,.5,"tan"),
      box(-26,12,19,2,1,3,"umber"),box(-26,13,19,1,.5,2,"patina"),
      box(-26,13,15,2,1,1,"wood"),box(-33,-6,6,2,7,6,"tan"),
      box(-35,-6,6,.5,5,4,"deepTeal"),box(-35,-8,5,.5,2,3,"wood"),
      box(-33,-6,13,2,8,1,"sandstoneGray"),box(-35,-6,2,.5,6,1,"iv"));
    // 玄関の上にだけ、横三組の格子窓が渡る。
    parts.push(box(0,12,22,11,1,4,"umber"));
    for(const x of [-7,0,7]){
      parts.push(box(x,13,22,3,.5,3,"deepTeal"),box(x,14,24,2,.5,1,"steel"),
        box(x,14,20,2,.5,1,"patina"),box(x,14,22,.5,.5,3,"wood"));
    }
    parts.push(box(0,15,22,11,.5,.5,"wood"),
      box(0,17,7,19,6,7,"tan"),box(0,17,14,19,6,1,"tan"),
      box(0,17,15,17,5,.5,"sandstoneGray"),box(0,23,15,19,1,1,"tan"),
      box(-19,17,15,1,6,1,"tea"),box(19,17,15,1,6,1,"tea"),
      box(-19,16,7,1,1,2,"umber"),box(0,24,12,14,1,1,"redTile"));
    for(const side of [-1,1]){
      parts.push(box(side*17,24,8,1,1,2,"umber"),box(side*9,24,5,3,1,5,"charcoal"),
        box(side*9,25,10,3,.5,1,"deepTeal"),box(side*9,24,1,4,1,.5,"sandstoneGray"),
        box(side*5,24,5,1,1,5,"wood"),box(side*13,24,5,1,1,5,"wood"),
        box(side*5,24,13,1,1,1,"umber"),box(side*13,24,13,1,1,1,"umber"));
    }
    parts.push(box(0,23,5,4,1,5,"ink"),box(0,24,10,4,.5,1,"patina"));
    return parts;
  }

  function plaza(put) {
    // 白い半円と梁の間から後ろの店先がのぞく、広場南西の日よけ。
    const arch = [box(0,0,1,30,11,1,"sandstoneGray"),
      box(-3,-8,9,24,1,7,"iv"),box(-3,-8,7,20,2,5,"void"),
      box(-3,-8,15,23,1,1,"foam"),box(-3,9,15,23,1,1,"iv")];
    for(const x of [-26,-14,8,20]){
      for(const y of [-8,9]) arch.push(box(x,y,8,1.3,1.5,7,"iv"),
        box(x,y,3,2,2,2,"tan"),box(x,y,16,2,2,1,"iv"));
    }
    for(const x of [-27,-22,-17,-12,-7,-2,3,8,13,18,23])
      arch.push(box(x,0,18,.8,12,1,"wood"));
    for(const y of [-9,10]){
      arch.push(box(-3,y,18,11,1,5,"iv"),oval(-3,y,13,8,2,8,"void"),
        box(-3,y,24,11,1,1,"foam"));
    }
    arch.push(box(26,0,1,4,10,1,"tan"),box(31,0,.5,2,10,.5,"ash"));
    put("広場の白いパーゴラ",420,278,1.36,90,arch);

    put("タマルゴと広場の日陰",198,285,1.16,0,[
      rod(0,0,1,-4,1,13,2,"umber"),rod(-4,1,13,-14,1,23,1.5,"wood"),
      rod(-4,1,12,6,5,21,2,"umber"),rod(6,5,20,17,4,23,1,"wood"),
      rod(0,2,16,-2,-9,27,1,"umber"),rod(-12,2,20,-23,4,24,1,"wood"),
      oval(-19,4,23,8,9,5,"moss"),oval(-11,-3,26,13,9,6,"moss"),
      oval(-3,-8,28,9,10,5,"lime"),oval(5,3,24,10,10,6,"moss"),
      oval(16,5,23,9,6,5,"lime"),oval(9,1,28,7,7,4,"moss"),
      oval(-11,7,29,6,6,4,"lime"),oval(-3,9,26,5,6,6,"moss")]);
    put("板座の腰掛け",256,245,1.23,-90,[
      box(0,0,5,15,3,1,"tea"),box(0,-3,9,15,1,2,"wood"),
      box(-11,0,2,1,3,2,"sandstoneGray"),box(11,0,2,1,3,2,"sandstoneGray")]);
    put("広場の街灯",356,283,1.28,0,[
      taper(0,0,0,6,4,2,1,"patina"),rod(0,0,4,0,0,25,1.3,"deepTeal"),
      rod(-6,0,24,6,0,24,1.3,"patina"),oval(-6,0,27,3,3,4,"iv"),oval(6,0,27,3,3,4,"iv")]);
    put("囲いのある木陰",379,-212,1.25,90,[
      box(-5,1,2,20,9,2,"tea"),box(-5,1,4,18,7,2,"void"),
      rod(-3,0,1,-1,1,19,2.3,"wood"),rod(-1,1,15,-15,-2,26,1.4,"umber"),
      rod(-1,0,16,10,4,29,2,"wood"),rod(7,2,26,19,1,32,1.2,"umber"),
      rod(1,1,18,6,-2,30,1.4,"wood"),rod(-6,0,19,-6,5,31,1.3,"wood"),
      oval(-11,-1,28,10,8,6,"moss"),oval(4,1,32,10,8,7,"moss"),
      oval(16,2,32,8,8,5,"moss"),oval(-3,3,35,8,8,5,"lime"),oval(-16,4,29,5,5,4,"lime")]);
    put("東のよしず棚",252,-208,1.26,90,[
      box(0,1,5,22,4,1,"wood"),box(0,-3,8,20,1,2,"tea"),
      box(-16,0,2,2,4,2,"umber"),box(16,0,2,2,4,2,"umber"),
      box(-22,0,10,1,1,10,"wood"),box(22,0,10,1,1,10,"wood"),
      rod(-21,0,13,-15,0,19,1,"wood"),rod(21,0,13,15,0,19,1,"wood"),
      box(0,0,19,25,6,1,"tea"),box(0,0,21,26,7,1,"tan"),
      box(-8,0,22,1,7,.5,"wood"),box(11,0,22,1,7,.5,"wood")]);
    put("ホテル前のアルガロボ",465,-213,1.36,90,[
      rod(0,0,0,-2,0,15,2,"umber"),rod(-2,0,15,10,-3,24,1.8,"wood"),
      rod(-2,0,15,-15,2,19,1.5,"wood"),rod(-15,2,19,-18,5,27,1,"wood"),
      rod(6,-2,22,17,0,25,1,"wood"),rod(-2,0,14,-6,-1,31,1.3,"wood"),
      rod(-4,-1,25,4,-3,32,1.2,"wood"),rod(-14,2,19,-10,-1,25,1,"umber"),
      oval(-14,3,27,9,7,4,"moss"),oval(-3,-1,31,10,7,4,"moss"),
      oval(4,1,30,5,8,4,"lime"),oval(15,-2,26,8,7,5,"moss")]);
  }

  function barrio(put) {
    // 購買所は東の広場にアーチを開き、西に荷車の入る倉庫を持つ。
    const grocery=[box(0,-4,8,33,13,8,"iv"),box(0,-6,17,34,15,1,"wood"),
      box(0,-8,19,34,12,1,"sandstoneGray"),box(0,-9,20,34,6,1,"steel"),
      box(0,14,17,34,6,1,"patina"),box(0,19,14,34,1,3,"iv"),
      box(0,-18,13,33,1,1,"tea")];
    for(const x of [-27,-14,0,14,27]) {
      grocery.push(box(x,10,7,4,1,7,"deepTeal"),box(x,11,10,3,1,3,"patina"),
        oval(x,19,10,5,2,5,"void"),box(x,-18,9,4,1,3,"umber"),
        box(x,-19,9,3,1,2,"deepTeal"));
    }
    for(const x of [-33,-21,-7,7,21,33]){
      grocery.push(box(x,19,6,1,1,6,"sea"),box(x,19,11,2,1.5,1,"foam"),
        box(x,-18,8,1,1,8,"tan"),box(x,-8,19,1,12,1,"slate"));
    }
    put("購買所のアーチ廊と倉庫",217,400,2.23,-90,grocery);
    const corner=[box(0,-2,8,22,15,8,"iv"),box(0,0,17,23,18,1,"tea"),
      box(0,-3,24,20,12,6,"tan"),box(0,-3,31,22,13,1,"patina"),
      box(0,-3,32,18,10,1,"steel"),box(0,13,15,23,6,1,"iv"),
      box(-21,1,15,3,17,1,"iv"),box(-20,-2,25,1,4,4,"deepTeal"),
      box(0,18,20,23,1,1,"patina"),box(-24,0,20,1,18,1,"patina"),
      box(-22,0,7,1,8,7,"umber"),box(-23,-4,6,1,3,6,"wood"),
      box(-23,4,6,1,3,6,"tea"),box(0,-17,14,20,1,1,"wood")];
    for(const x of [-14,0,14]) corner.push(box(x,10,24,3,1,5,"deepTeal"),
      box(x,14,7,4,1,6,"patina"),box(x,-17,9,4,1,3,"patina"),box(x,-16,25,3,1,4,"deepTeal"));
    for(const x of [-22,-10,8,22]) corner.push(box(x,18,8,1,1,8,"sea"),box(x,18,17,1,1,3,"patina"));
    for(const y of [-16,-9,-2,5,12,18]) corner.push(box(-24,y,17,1,1,3,"deepTeal"));
    put("パン工房のある南角とバルコニー",343,398,1.94,-90,corner);

    // 東の長屋。深い軒が歩廊と路地を分け、戸の隣に小さい窓が付く。
    const north=[box(0,-2,6,33,11,6,"iv"),box(0,-5,13,34,10,1,"redTile"),
      box(0,10,13,34,8,1,"tea"),box(0,6,15,34,10,1,"clay"),
      box(0,-3,16,34,6,1,"wood"),box(0,-4,17,34,2,1,"tea"),
      box(0,17,12,34,1,1,"iv"),box(33,-3,6,1,5,5,"wood"),
      box(34,-3,8,1,3,2,"deepTeal")];
    for(const x of [-30,-14,2,18]) north.push(box(x,10,5,2,1,5,"deepTeal"),
      box(x+7,10,7,3,1,3,"wood"),box(x+7,11,7,2,1,2,"deepTeal"),
      box(x+4,16,6,1,1,6,"iv"));
    north.push(box(32,16,6,1,1,6,"tan"),box(-33,16,6,1,1,6,"tan"),
      box(0,13,15,34,1,2,"iv"),box(-19,2,17,3,8,1,"wood"),
      box(8,5,17,2,5,1,"tan"),box(22,0,17,1,9,1,"sandstoneGray"),
      box(-23,20,3,8,1,1,"wood"),box(2,20,3,11,1,1,"wood"),box(27,20,3,6,1,1,"wood"));
    for(const x of [-31,-27,-23,-19,-16,-9,-5,-1,3,7,11,21,25,29,33])
      north.push(box(x,21,2,.75,.75,2,"tan"));
    put("ラミレス通り角の木造長屋",194,-307,1.76,90,north);

    const coral=[box(0,0,7,31,12,7,"apr"),box(0,0,2,31,13,2,"clay"),
      box(-24,9,8,7,10,8,"iv"),box(23,9,8,8,10,8,"tan"),
      box(0,0,16,33,14,1,"sandstoneGray"),box(0,1,17,32,10,1,"slate"),
      box(0,0,18,33,4,1,"steel"),box(0,16,13,16,4,1,"wood"),
      box(-24,19,10,3,1,3,"deepTeal"),box(23,19,6,3,1,6,"umber"),
      box(31,7,10,1,4,3,"deepTeal"),box(31,-6,10,1,4,3,"wood"),
      box(-15,19,6,1,1,6,"redTile"),box(15,19,6,1,1,6,"redTile"),
      box(2,13,6,3,1,6,"deepTeal"),box(-8,13,9,3,1,3,"umber"),box(10,13,9,2,1,3,"patina")];
    coral.push(box(-16,0,17,4,10,1,"wood"),box(-13,0,18,3,6,1,"clay"),
      box(6,-7,18,2,6,.5,"tea"),box(21,6,17,5,7,1,"redTile"));
    put("薄紅のしっくいと前庭の社宅",326,-313,1.88,90,coral);

    const hotel=[
      box(0,-14,9,31,8,9,"iv"),box(0,-14,18,32,9,1,"tan"),
      box(-24,3,10,7,17,10,"iv"),box(-24,3,21,8,18,1,"steel"),
      box(25,3,8,6,16,8,"iv"),box(25,3,17,7,17,1,"tan"),
      box(0,9,8,19,7,8,"iv"),box(0,14,16,20,7,1,"wood"),
      box(-6,22,14,12,7,1,"tan"),box(0,15,18,20,2,1,"iv"),
      box(-24,21,18,7,1,1,"sea"),box(-23,21,7,3,1,7,"deepTeal"),
      box(-7,17,6,4,1,6,"deepTeal"),box(25,20,9,3,1,4,"patina"),
      box(-8,27,3,10,1,3,"iv"),box(10,24,2,9,1,2,"iv"),
      box(-5,-5,12,3,1,4,"wood"),box(8,-5,12,3,1,4,"wood")];
    for(const x of [-17,-12,-3,4]) hotel.push(box(x,27,7,1,1,7,"patina"));
    for(const x of [-15,3,13]) hotel.push(box(x,17,9,3,1,4,"sea"),box(x,18,10,2,1,2,"deepTeal"));
    for(const y of [-16,-4,7,15]) hotel.push(box(31,y,9,1,2,4,"deepTeal"));
    put("ホテルのテラスと中庭",464,-334,2.07,90,hotel);

    const baths=[box(0,0,5,31,16,5,"redTile"),box(0,0,7,28,13,5,"void"),
      box(0,0,2,28,13,1,"patina"),box(0,16,10,31,2,1,"tan"),
      box(0,-17,10,31,3,1,"wood"),box(-31,0,10,2,16,1,"tea"),
      box(31,0,10,2,16,1,"tea"),box(0,-21,7,29,2,7,"tea"),
      box(0,-26,9,29,2,9,"wood"),box(0,-30,11,29,2,11,"tan"),
      box(-27,4,15,1,3,5,"patina"),box(-23,4,20,8,2,1,"wood"),
      rod(30,7,1,32,7,11,1,"steel"),rod(30,11,1,32,11,11,1,"steel")];
    for(const x of [-20,-7,6,19]) baths.push(box(x,16,5,1,1,4,"umber"));
    put("板張りの観覧席と空の鉄製プール",473,-439,1.85,90,baths);
  }

  function mercadoYCasas(put) {
    // 店先の奥まで通り抜けられる荷受け門。塔は門をまたいで立つ。
    const shops=[box(-19,7,6,14,6,6,"tan"),box(19,7,6,14,6,6,"iv"),
      box(0,13,13,34,6,1,"patina"),box(0,8,15,34,7,1,"sandstoneGray"),
      box(-29,-8,6,4,10,6,"tan"),box(29,-8,6,4,10,6,"iv"),
      box(-29,-9,13,5,10,1,"redTile"),box(29,-9,13,5,10,1,"wood"),
      box(-9,-10,4,6,2,4,"wood"),box(10,-10,4,6,2,4,"wood"),
      box(0,8,21,7,8,9,"iv"),box(0,8,31,8,9,1,"patina"),box(0,8,33,6,7,1,"tan"),
      box(0,0,17,7,1,1,"clay"),oval(0,0,25,4,1,4,"sandstoneGray"),
      oval(0,-1,25,3,1,3,"iv"),rod(0,-2,27,0,-2,25,1,"charcoal"),rod(0,-2,25,2,-2,24,.8,"charcoal"),
      box(7,8,24,1,3,4,"deepTeal"),box(0,16,24,4,1,4,"patina")];
    for(const x of [-28,-19,-10,10,19,28]) {
      shops.push(box(x,14,6,3,1,5,"deepTeal"),box(x,0,7,3,1,4,"wood"),
        box(x,18,6,1,1,6,"sea"),box(x,17,12,2,1,1,"foam"));
    }
    put("市場の時計塔と荷受け門",637,-361,2.14,180,shops);

    const church=[box(0,0,8,20,24,8,"iv"),box(0,0,16,22,25,1,"tea"),
      box(0,0,19,11,26,8,"tan"),box(0,22,15,11,5,12,"iv"),
      box(0,27,14,5,1,12,"deepTeal"),box(0,28,9,1,1,6,"iv"),
      box(0,27,5,4,1,5,"wood"),box(0,30,10,6,2,1,"iv"),
      box(0,-23,10,8,5,10,"iv"),box(0,-29,9,4,1,5,"patina"),
      box(0,-29,10,1,1,5,"iv"),box(0,-29,9,4,1,1,"iv")];
    for(const s of [-1,1]){
      for(const y of [-17,-6,5,16]){
        church.push(box(s*20,y,9,1,2,4,"patina"),box(s*11,y,22,1,4,2,"deepTeal"));
      }
      church.push(box(s*16,0,17,5,25,1,"sandstoneGray"),box(s*13,0,18,3,25,1,"steel"));
    }
    for(let n=0;n<7;n++) church.push(box(0,0,26+n,13-2*n,28,1,n===6?"patina":"steel"));
    church.push(rod(0,25,33,0,25,39,1,"umber"),rod(-3,25,37,3,25,37,1,"umber"));
    put("サン・ホセ教会の身廊と高窓",632,328,1.75,180,church);

    const dorm=[box(0,0,5,34,7,5,"tan"),box(0,0,11,34,9,1,"wood"),
      box(0,0,13,34,5,1,"clay"),box(0,0,14,34,1,1,"tea"),
      box(-19,1,13,7,7,1,"sandstoneGray"),box(9,-1,13,5,6,1,"redTile"),
      box(-34,0,6,1,4,4,"clay")];
    for(const x of [-29,-16,-3,10,23]){
      dorm.push(box(x,7,4,2,1,4,"umber"),box(x+6,7,6,2,1,2,"deepTeal"),
        box(x+6,8,4,2,1,.5,"iv"));
    }
    put("独身寮の北棟と板戸",733,-371,2.48,0,dorm);
    const firewalls=[box(0,0,3,33,9,3,"sandstoneGray"),box(0,0,5,31,7,4,"void"),
      box(-22,0,8,10,9,4,"tan"),box(-21,0,13,13,11,1,"slate"),
      box(-26,9,6,2,1,5,"wood"),box(-19,9,9,3,1,2,"deepTeal"),
      box(-7,-8,7,5,1,6,"iv"),box(24,7,7,8,2,6,"wood"),
      box(25,7,6,2,4,6,"void"),box(30,-7,8,2,2,7,"tea")];
    for(const x of [-10,3,15,32]){
      firewalls.push(box(x,0,5,1,8,5,"tan"),rod(x,-10,10,x,0,15,1,"wood"),
        rod(x,0,15,x,10,10,1,"wood"));
    }
    firewalls.push(rod(-11,0,15,32,0,15,1,"umber"),rod(-10,9,10,32,9,10,1,"tea"));
    put("屋根の骨組みが残る中棟",828,-381,2.45,0,firewalls);

    const washhouse=[box(-5,0,6,26,10,6,"iv"),box(24,1,7,9,12,7,"clay"),
      box(-6,0,13,26,11,1,"steel"),box(25,1,15,9,14,1,"wood"),
      box(14,11,6,3,1,6,"patina"),box(25,13,7,4,1,5,"wood"),
      box(-16,-4,15,13,3,2,"patina"),box(-16,-4,18,15,4,1,"sandstoneGray"),
      rod(29,-3,14,29,-3,21,1.5,"redTile"),box(-31,0,7,1,3,5,"tan")];
    for(const x of [-25,-14,-3,5]) washhouse.push(box(x,10,8,3,1,2,"sea"));
    washhouse.push(box(-21,0,14,4,10,.5,"wood"),box(-6,5,14,2,4,.5,"tan"),
      box(9,-1,14,3,10,.5,"redTile"));
    put("南棟の共同洗い場",928,-393,2.08,0,washhouse);
    put("独身寮の両開き門",778,-278,1.72,90,[
      box(-12,0,9,1,2,9,"wood"),box(12,0,9,1,2,9,"wood"),
      box(0,0,17,15,2,1,"tea"),box(0,0,19,16,3,1,"clay"),
      box(-11,-5,7,1,5,7,"patina"),box(11,-5,7,1,5,7,"deepTeal")]);
  }

  function talleres(put) {
    // 細い鋼板の煙突、解体用に組まれたままの木足場と、基部へ引いた支線。
    const stack=[box(0,0,2,10,8,2,"umber"),box(0,0,5,8,6,2,"redTile"),
      taper(0,0,6,52,4,2.6,1,"redTile"),taper(0,0,58,2,3,3,1,"umber"),
      taper(0,0,60,1,2,2,1,"charcoal")];
    for(const z of [8,15,22,29,36,43,50,57]){
      const r=5-(z-8)/34;
      stack.push(taper(0,0,z,1,r,r,1,"umber"));
    }
    for(const [x,y] of [[-7,-7],[7,-7],[7,7],[-7,7]])
      stack.push(rod(x,y,3,x*.7,y*.7,47,1.05,"wood"));
    for(const [z,x] of [[8,-6],[17,6],[26,-6],[35,6]]){
      stack.push(rod(-6,-6,z,6,-6,z,1,"tea"),rod(-6,6,z,6,6,z,1,"tea"),
        rod(-6,-6,z,-6,6,z,1,"tan"),rod(6,-6,z,6,6,z,1,"wood"),
        rod(x,6,z,-x,5,z+9,.9,"tan"),rod(-6,x,z,-5,-x,z+9,.9,"wood"));
    }
    stack.push(box(0,0,44,7,7,1,"tea"),taper(0,0,43,4,3,3,1,"redTile"),
      rod(-25,-11,1,-2,-1,47,.75,"bronze"),rod(22,-21,1,2,-1,47,.75,"patina"),
      rod(16,25,1,2,2,47,.75,"bronze"),rod(-21,22,1,-2,2,47,.75,"bronze"),
      box(-25,-11,1,2,2,1,"sandstoneGray"),box(22,-21,1,2,2,1,"sandstoneGray"),
      box(16,25,1,2,2,1,"sandstoneGray"),box(-21,22,1,2,2,1,"sandstoneGray"));
    put("木の足場が残るボイラーの煙突",222,563,2.52,0,stack);

    const shell=[box(0,-13,6,31,2,6,"tan"),box(-29,0,5,2,12,5,"clay"),
      box(29,-4,7,2,10,7,"tan"),box(19,11,6,9,2,6,"tea"),box(-21,11,3,10,2,3,"wood"),
      box(-24,-14,13,6,2,1,"wood"),box(-17,-11,5,4,5,3,"sandstoneGray"),
      box(4,-13,7,6,4,6,"void"),box(-9,11,2,5,3,2,"tea"),
      box(-5,7,2,4,3,2,"tan"),box(-1,3,1,3,3,1,"wood"),
      rod(14,-4,1,14,-4,17,1.1,"umber"),rod(14,-4,17,29,-4,12,1,"wood")];
    put("鉱滓の丘に向いた石造倉庫の跡",102,518,1.57,90,shell);
    put("配管が残るヨウ素工場の床",306,659,1.9,90,[
      box(0,0,1,28,18,1,"sandstoneGray"),box(-11,-9,4,10,6,2,"wood"),
      box(12,0,3,12,12,1,"patina"),box(12,0,4,10,10,1,"void"),
      rod(-17,10,3,-17,10,12,2,"redTile"),rod(-17,10,12,4,10,12,2,"redTile"),
      rod(4,10,12,4,10,3,2,"umber"),rod(-13,2,3,4,2,3,2,"bronze"),
      rod(17,-7,3,17,-7,13,1,"steel"),rod(17,-7,13,23,-7,13,1,"steel")]);

    // 機関車整備場の上屋は失われている。残る柱と横桁で検査ピットをまたぐ。
    const crane=[
      box(-17,0,2,4,30,2,"sandstoneGray"),box(17,0,2,4,30,2,"sandstoneGray"),
      box(-18,-21,10,2,8,7,"clay"),box(18,-15,10,2,14,7,"wood"),
      box(-18,3,20,1,21,1,"redTile"),box(18,3,20,1,21,1,"redTile"),
      box(0,-15,20,18,1,1,"umber"),box(0,22,21,19,1,1,"umber"),
      box(0,7,24,21,3,2,"redTile"),box(0,7,27,22,3,1,"tea"),
      box(5,7,22,4,4,2,"patina"),rod(5,7,21,5,7,11,1,"charcoal"),
      rod(5,7,11,7,7,12,1,"wood"),box(17,-15,18,4,12,1,"sandstoneGray")];
    for(const x of [-18,18]){
      for(const y of [-16,3,22]) crane.push(box(x,y,11,1,1,10,"bronze"));
      crane.push(rod(x,22,14,x,12,21,1,"wood"),rod(x,22,12,x-6*Math.sign(x),22,21,1,"wood"));
    }
    put("機関車整備場のクレーン",387,siding,1.91,0,crane);

    const engineScale=1.75;
    const engine=[
      box(0,0,7,26,7,2,"redTile"),box(-15,0,11,10,8,3,"charcoal"),
      rod(-6,0,16,19,0,16,7,"charcoal"),rod(18,0,16,20,0,16,6,"bronze"),
      rod(20,0,16,21,0,16,4,"umber"),box(-23,0,17,2,7,7,"patina"),
      box(-7,0,17,1,7,7,"deepTeal"),box(-15,0,25,11,9,1,"bronze"),
      box(-15,0,26,11,6,1,"sandstoneGray"),box(-15,0,27,11,2,1,"bronze"),
      taper(14,0,22,7,2.5,3,1,"charcoal"),taper(14,0,29,2,4,4,1,"bronze"),
      taper(0,0,21,4,3,3,1,"patina"),oval(0,0,25,3,3,2,"umber"),
      box(21,0,22,2,2,2,"bronze"),box(23,0,22,1,1,1,"gold"),
      box(24,0,7,4,9,1,"redTile"),rod(27,0,5,29,0,5,1,"charcoal")];
    for(const side of [-1,1]){
      const y=side*gauge/(engineScale*2);
      engine.push(box(-15,side*8,14,8,1,3,"deepTeal"),box(-20,side*8,20,1,1,4,"bronze"),
        box(-11,side*8,20,1,1,4,"bronze"),box(-16,side*8,12,3,1,1,"gold"),
        rod(-5,y,19,15,y,19,.85,"tea"),box(16,y,10,3,2,2,"bronze"));
      for(const x of [-17,-5,7,19]){
        engine.push(oval(x,y,4,4.6,1.5,4.6,"charcoal"),oval(x,y+side,4,3.5,1,3.5,"redTile"),
          oval(x,y+side*2,4,1,1,1,"tan"));
      }
      engine.push(rod(-17,y+side*2,4,7,y+side*2,4,1,"steel"),
        rod(7,y+side*2,4,16,y+side*2,9,1,"steel"));
    }
    put("カリーチェを運んだ蒸気機関車",553,siding,engineScale,90,engine);
    put("整備線の車止め",716,siding,1.75,90,[
      rod(-5,-6,1,0,-6,7,1.5,"umber"),rod(-5,6,1,0,6,7,1.5,"umber"),
      box(0,0,7,2,10,2,"wood"),box(2,0,7,1,4,1,"iv")]);

    const forge=[box(0,-4,10,30,13,10,"wood"),box(0,10,7,30,1,7,"umber"),
      box(0,0,20,33,18,1,"redTile"),box(0,0,22,33,14,1,"clay"),
      box(0,0,24,33,10,1,"tea"),box(0,0,26,33,6,1,"wood"),
      box(0,0,28,32,3,1,"redTile"),box(-8,-1,29,12,3,3,"bronze"),
      box(-8,-1,33,14,5,1,"redTile"),box(30,-4,10,1,6,8,"patina"),
      box(19,5,27,5,5,4,"charcoal"),taper(19,5,31,8,4,3,1,"redTile"),
      taper(19,5,39,2,4,4,1,"umber"),box(-16,12,8,8,2,8,"charcoal"),
      box(-16,14,8,6,1,6,"bronze"),box(-14,15,9,1,1,6,"umber")];
    for(const x of [-29,-4,8,21,29]){
      forge.push(box(x,14,10,1,1,10,"tea"),box(x,10,16,3,1,2,"patina"));
    }
    put("鋳造所の炉と越屋根",476,675,2.2,90,forge);
    put("鋳型置き場の車軸",621,635,1.61,90,[
      rod(-21,-9,4,14,-9,4,4,"umber"),rod(-11,5,6,20,5,6,5,"bronze"),
      rod(-14,4,6,-11,4,6,7,"redTile"),rod(16,5,6,19,5,6,7,"wood"),
      box(8,13,2,14,2,2,"tea"),box(-17,10,2,7,2,2,"sandstoneGray")]);
  }

  function accesos(put) {
    // 背後の丘のふもとにある住宅には、広場を向く低い廊下を残す。
    const porch=[box(0,-2,7,31,9,7,"iv"),box(0,0,15,33,12,1,"wood"),
      box(0,-4,17,33,6,1,"tea"),box(-20,-4,18,9,5,1,"redTile"),
      box(0,13,12,32,6,1,"clay"),box(0,17,11,33,1,1,"tan"),
      box(-28,17,6,1,1,6,"patina"),box(0,17,6,1,1,6,"patina"),
      box(28,17,6,1,1,6,"patina"),box(-29,7,8,2,1,3,"deepTeal"),
      box(-31,0,9,1,4,3,"patina"),box(-10,7,6,3,1,6,"wood"),
      box(9,7,6,3,1,6,"sea"),box(23,7,9,4,1,3,"deepTeal")];
    put("丘のふもとの白い社宅",18,159,1.65,0,porch);
    put("劇場脇の小路と角の家",20,-144,1.52,0,[
      box(-10,0,6,21,10,6,"clay"),box(-10,0,13,22,12,1,"sandstoneGray"),
      box(-9,-1,15,23,6,1,"steel"),box(-21,11,6,3,1,6,"deepTeal"),
      box(-5,11,8,4,1,3,"patina"),box(22,3,8,10,14,8,"tan"),
      box(22,3,17,12,15,1,"wood"),box(22,18,8,3,1,5,"umber"),
      box(-31,1,8,1,4,3,"deepTeal"),box(11,10,7,1,3,3,"patina")]);
    put("劇場西の木製電柱",-5,93,1.74,0,[
      rod(0,0,0,0,0,59,1.2,"umber"),box(0,0,55,7,1,.7,"wood"),
      box(0,0,49,6,1,.7,"umber"),box(0,0,43,5,1,.7,"wood"),
      box(-4,0,56,.5,1,1,"patina"),box(4,0,56,.5,1,1,"patina"),
      rod(0,0,39,5,0,43,.8,"charcoal")]);
    put("砂礫を止める袋積み",29,267,1.32,0,[
      box(0,-3,3,32,6,3,"wood"),box(-7,1,8,23,4,2,"tan"),
      box(20,0,7,10,4,2,"tea"),box(-9,4,12,16,3,2,"tan"),
      box(-27,4,11,5,3,1.5,"clay"),box(12,6,11,4,2,2,"tea"),
      box(-1,9,4,25,2,3,"sandstoneGray"),box(-17,12,2,16,2,2,"tan")]);

    const rancho=[box(0,0,2,33,20,2,"sandstoneGray"),box(0,0,11,27,14,8,"iv"),
      box(0,0,20,34,22,1,"patina"),box(0,0,22,31,19,1,"slate"),
      box(0,0,24,28,14,1,"steel"),box(0,0,26,23,9,1,"slate"),
      box(0,0,28,18,4,1,"steel"),box(0,0,29,14,1,1,"sandstoneGray"),
      box(-12,7,27,4,2,2,"patina"),box(-12,8,29,5,3,1,"steel"),
      box(9,7,27,4,2,2,"patina"),box(9,8,29,5,3,1,"steel"),
      box(28,0,10,1,4,6,"deepTeal"),box(-28,0,10,1,4,6,"wood"),
      box(0,15,10,4,1,6,"patina")];
    for(const s of [-1,1]){
      for(const x of [-30,-19,-8,8,19,30]) rancho.push(box(x,s*20,11,1,1,9,"wood"));
      for(const x of [-19,-9,9,19]) rancho.push(box(x,s*15,11,3,1,5,"deepTeal"));
      for(const y of [-10,0,10]) rancho.push(box(31*s,y,11,1,1,9,"tea"));
      rancho.push(box(31*s,0,8,1,21,1,"tan"),box(19*s,20,8,11,1,1,"tan"));
    }
    rancho.push(box(0,-20,8,31,1,1,"tan"),box(0,23,2,7,3,1,"tan"),box(0,26,1,8,2,1,"iv"));
    put("工場長宅と職員宿舎の木造回廊",841,494,2.05,-90,rancho);
    put("玄関先の枯れ木",755,492,1.54,0,[
      rod(0,0,0,3,-1,15,2,"umber"),rod(3,-1,15,-3,0,26,1.6,"wood"),
      rod(-3,0,26,-18,0,30,1,"umber"),rod(-3,0,26,-6,1,37,1,"wood"),
      rod(3,-1,15,12,3,25,1,"wood"),rod(11,3,24,19,5,24,1,"umber"),
      rod(11,3,24,9,3,31,1,"wood"),rod(-12,0,28,-13,0,35,1,"wood")]);
    put("パンパの側道の塀",825,289,1.64,0,[
      box(0,-4,3,33,2,3,"clay"),box(-19,-4,7,14,2,1,"tan"),
      box(29,2,4,3,8,4,"tan"),box(-29,0,5,3,6,5,"tea"),
      box(14,-4,3,5,4,3,"void"),rod(8,-6,1,8,-6,16,1.6,"wood"),
      rod(19,-6,1,19,-6,16,1.6,"wood"),rod(8,-6,16,19,-6,16,1.5,"wood")]);
    put("入口近くの給油機",1096,103,1.75,0,[
      box(0,0,1,9,7,1,"sandstoneGray"),box(0,0,9,5,4,7,"redTile",1),
      box(0,0,19,6,4,6,"clay",2),box(0,4,20,4,1,3,"iv"),
      box(-6,0,20,1,3,3,"umber"),box(-7,0,20,1,2,2,"tan"),
      box(0,5,20,3,1,1,"umber"),box(0,0,26,4,3,1,"redTile"),
      rod(-5,-2,17,-11,-2,13,1,"charcoal"),rod(-11,-2,13,-10,2,5,1,"charcoal"),
      rod(-10,2,5,-5,1,10,1,"charcoal")]);
    put("南口の切符小屋と板張りの通路",1118,266,1.79,0,[
      box(-11,-2,9,16,11,9,"tan"),box(-11,-2,18,17,13,1,"wood"),
      box(-11,0,20,18,9,1,"tea"),box(-11,-3,22,18,4,1,"redTile"),
      box(-18,10,10,6,1,4,"deepTeal"),box(-18,12,6,7,2,1,"iv"),
      box(-3,10,7,3,1,7,"umber"),box(-27,-4,10,1,4,3,"deepTeal"),
      box(18,-1,1,13,10,1,"redTile"),box(18,0,16,15,13,1,"wood"),
      box(18,0,18,16,10,1,"clay"),box(30,9,8,1,1,8,"umber"),
      box(30,-10,8,1,1,8,"umber"),box(18,-10,6,12,1,1,"tan")]);
    put("乾いた平地に残る住居の基礎",1046,-80,1.88,0,[
      box(-6,0,1,26,16,1,"sandstoneGray"),box(-6,0,2,23,13,1,"void"),
      box(-16,-15,6,15,2,6,"tea"),box(-29,-8,4,2,9,4,"tan"),
      box(4,-14,4,5,2,4,"wood"),box(16,-14,2,7,3,2,"clay"),
      box(-15,15,4,11,2,4,"tan"),box(-14,15,9,6,2,1,"clay"),
      box(-26,13,8,2,2,7,"wood"),box(19,3,3,2,8,3,"tan"),
      box(23,-4,2,4,3,2,"sandstoneGray"),rod(-18,6,1,-28,0,7,1,"wood")]);
  }

  function transporte(put) {
    // 車体は折れ曲がるバケダノ通りと平行。荷台の縁から木の座席が見える。
    const truck=[box(-1,0,6,24,7,2,"charcoal"),box(-10,0,10,15,9,2,"umber"),
      box(-10,0,13,15,9,3,"redTile"),box(-10,0,16,13,7,5,"void"),
      box(11,0,11,5,9,3,"patina"),box(9,0,15,1,6,4,"wood"),
      box(11,0,14,2,7,1,"tan"),box(20,0,11,5,6,3,"deepTeal"),
      box(25,0,10,1,5,3,"charcoal"),box(26,0,6,1,9,1,"steel"),
      box(11,0,21,7,9,1,"patina"),box(11,0,22,6,8,1,"sandstoneGray")];
    for(const s of [-1,1]){
      truck.push(box(5,s*8,16,1,1,5,"patina"),box(16,s*8,17,1,1,4,"patina"),
        box(20,s*8,10,6,2,1,"patina"),box(-10,s*9,16,16,1,1,"clay"),
        oval(25,s*6,11,1,2,2,"iv"));
      for(const x of [-17,18]) truck.push(oval(x,s*8,5,5,3,5,"charcoal"),
        oval(x,s*11,5,3,1,3,"patina"),oval(x,s*12,5,1,1,1,"tan"));
      for(const x of [-22,-11,0]) truck.push(box(x,s*9,13,1,1,3,"wood"));
    }
    put("鉱石の運搬トラック",1006,328,1.75,90-Math.atan(.75)*180/Math.PI,truck);
    const cart=[box(-4,0,10,15,8,2,"tea"),box(-4,0,14,15,8,3,"tan"),
      box(-3,0,16,14,6,4,"void"),rod(-5,-11,8,-5,11,8,2,"bronze")];
    for(const y of [-10,10]) {
      cart.push(`r -5 ${y} 8 7 1.2 y umber`,rod(-12,y,8,2,y,8,1,"wood"),
        rod(-5,y,1,-5,y,15,1,"wood"),rod(-10,y,3,0,y,13,.8,"wood"),
        rod(-10,y,13,0,y,3,.8,"wood"),rod(9,y*.6,9,27,y*.6,2,1.5,"tea"));
    }
    put("鉄輪の鉱石運搬車",618,-480,1.57,0,cart);

    put("取り外したボイラーと鉄管",404,791,2.03,90,[
      box(-13,2,2,3,15,2,"sandstoneGray"),box(14,2,2,3,15,2,"sandstoneGray"),
      rod(-17,4,13,20,4,13,10,"redTile"),rod(-18,4,13,-16,4,13,11,"umber"),
      rod(18,4,13,21,4,13,11,"bronze"),rod(21,4,13,22,4,13,8,"charcoal"),
      rod(-1,4,13,1,4,13,11,"wood"),taper(7,4,22,4,4,4,1,"bronze"),
      rod(-25,-15,3,24,-15,3,3,"umber"),rod(-14,-21,2,28,-21,2,2,"slate")]);
  }

  registerRegionalField(withJapanFortEntrance({
    country:"latam", id:12, place:"チリ",
    name:"砂漠の工場町ハンバーストーン",
    site:"タラパカ州ポソ・アルモンテ　ハンバーストーン硝石工場跡",
    landmark:"広場に三つの戸が開く木造のハンバーストーン劇場",
    description:"アタカマ砂漠の真ん中に、肥料になる硝石を取り出す工場がありました。高い煙突の近くには、原料の石を運んだ蒸気機関車が残っています。仕事を終えた人たちは、広場に面した木の劇場で映画を楽しみました。",
    sources:[
      ["世界遺産推薦書｜街区図、煙突の支線、Ｔ字の油槽","https://whc.unesco.org/uploads/nominations/1178bis.pdf#page=147"],
      ["チリ文化省｜劇場の正面写真と各階平面図","https://www.cultura.gob.cl/redcultura/wp-content/uploads/sites/69/2024/01/plan-de-gestion-corporacion-museo-salitre.pdf#page=13"],
      ["チリ文化遺産局｜劇場南面の玄関棟と切符売り場","https://ftpactiva.patrimoniocultural.gob.cl/files/ftp_tmp/Convenio%20Patrimonio%20Cultural/Abril%202025/Postulacion_1915106099103804_Censurado.pdf#page=7"],
      ["硝石博物館｜劇場の外に出た木梁","https://museodelsalitre.cl/recorrido/teatro/"],
      ["硝石博物館｜劇場の波板葺きと雨樋の修理","https://museodelsalitre.cl/realizan-obras-de-rehabilitacion-en-teatro-de-humberstone-para-recuperar-su-integridad-y-conservar-su-uso/"],
      ["チリ国定記念物評議会｜中央広場周辺の配置図","https://www.monumentos.gob.cl/sites/default/files/2025-04/Plaza%20de%20Humberstone.pdf#page=1"],
      ["写真集『Santiago Humberstone』｜劇場から見た広場と工場の記録","https://sqm-ynv.com/wp-content/uploads/2020/05/libro-humberstone_compressed-1.pdf#page=63"],
      ["バルパライソ大学｜購買所と市場の外観、街区の成り立ち","https://repositoriobibliotecas.uv.cl/server/api/core/bitstreams/e9841a5d-28d0-412c-9690-16f4f2e91fa9/content#page=64"],
      ["硝石博物館｜広場の日よけとタマルゴの木","https://museodelsalitre.cl/recorrido/plaza/"],
      ["硝石博物館｜西の購買所と付属工場","https://museodelsalitre.cl/recorrido/pulperia/"],
      ["硝石博物館｜ホテルのテラスと中庭","https://museodelsalitre.cl/recorrido/hotel/"],
      ["硝石博物館｜鉄板のプールと木の観覧席","https://museodelsalitre.cl/recorrido/piscina/"],
      ["硝石博物館｜市場の時計塔と荷受け門","https://museodelsalitre.cl/recorrido/mercado/"],
      ["硝石博物館｜サン・ホセ教会の高窓と切妻","https://museodelsalitre.cl/recorrido/iglesia/"],
      ["硝石博物館｜工場長宅の回廊と寄棟屋根","https://museodelsalitre.cl/recorrido/casa-de-administracion-y-rancho-de-empleados/"],
      ["硝石博物館｜鉱滓の丘と袋積みの土留め","https://museodelsalitre.cl/recorrido/mirador-torta-de-ripio/"],
      ["硝石博物館｜機関車の整備場と狭軌の線路","https://museodelsalitre.cl/recorrido/taller-de-reparacion-de-locomotoras/"],
      ["硝石博物館｜鋳造所の炉と作業棟","https://museodelsalitre.cl/recorrido/fundicion/"],
      ["硝石博物館年報｜入口脇の給油機の展示","https://museodelsalitre.cl/wp-content/uploads/2025/06/Memoria-CMS-ano-2024.pdf#page=40"],
      ["チリ議会図書館｜タマルガル平原の地形","https://www.bcn.cl/siit/nuestropais/region1/relieve.htm"],
      ["チリ森林公社｜タマルガルの乾燥地の樹種","https://www.conaf.cl/parque_nacionales/reserva-nacional-pampa-del-tamarugal/"],
      ["硝石博物館｜カリーチェを運んだトラックと木製荷車","https://museodelsalitre.cl/ya-se-encuentran-en-humberstone-4-maquinarias-usadas-durante-el-ciclo-del-salitre-se-espera-su-futura-restauracion-y-resguardo-permanente-en-el-sitio-patrimonio-de-la-humanidad/"],
      ["劇場の外観写真｜三つの戸、中央の連窓、西の板壁","https://commons.wikimedia.org/wiki/File:Chile_Teatro_Humberstone_1.jpg"],
      ["住宅の屋根越しに見る劇場と鉱滓の丘","https://commons.wikimedia.org/wiki/File:Techos_y_teatro_humberstone.jpg"],
      ["社宅と劇場の写真｜木組みの日よけと前庭の柵","https://commons.wikimedia.org/wiki/File:Casas_y_teatro_humberstone.jpg"]
    ],
    terrain,fort:teatro(),fortScale,
    build(art,{renderer,model,sceneryFrame,stamp}) {
      const ground = terrain.build(renderer,art.camera);
      const scene = createFieldScenery(ground,sceneryFrame,terrain.color,art.camera.pitch);
      const put = (name,u,v,size,rotation,parts)=>{
        model(name,parts);
        scene.place(name,u,v,size,art.camera.heading+rotation);
      };
      model("fort",this.fort);
      plaza(put);
      barrio(put);
      mercadoYCasas(put);
      talleres(put);
      accesos(put);
      transporte(put);
      return {...scene, terrain:ground, name:this.name, description:this.description,
        drawEnemyFort(ctx,x,y,scale){stamp(ctx,"fort",x,y,scale*fortScale);}
      };
    }
  },25*fortScale+4));
})();
