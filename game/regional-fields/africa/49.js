"use strict";
(()=>{
  const {box:b,rod:r,oval:e}=fieldShapes;
  const {noise}=createFieldTerrainGrid();
  const colors={sand:"#dfad66",light:"#f1cc91",lee:"#c08350",crest:"#ffda91",ripple:"#d99855",
    grit:"#ab7958",dust:"#d4b187",street:"#c39c72",track:"#725547",tie:"#986b4b",yard:"#b89172",lime:"#e7dac0",rock:"#926452"};
  // 裏手の砂丘から吹き込んだ砂が廃屋の間を抜けて軌道を覆う。
  const rail=259;
  function sample(u,v){
    const fine=noise(u/12,v/9), wind=noise(u/114,v/61);
    const dune=v-705+50*Math.cos(u/86);
    const spur=Math.max(0,Math.abs(v)-194, -u-116,u-1132);
    const back=-v-428+61*Math.sin(u/151);
    const beds=v< -234&&v> -378&&u>90&&u<1168;
    const sand=Math.max(dune,back,-u-172,u-1180);
    const drift=Math.min(1,spur/81)*Math.max(0,sand);
    const curl=drift%(310+30*Math.sin(u/117));
    const wave=Math.min(curl*.3,(310+30*Math.sin(u/117)-curl)*1.05);
    const z=beds?0:Math.round(wave/3.5)*3.5;
    // 平らな通りには本線と待避線の枕木が残り、南側に配達台車の線路が分かれる。
    const main=Math.abs(v+47);
    const siding=Math.abs(v+47-Math.max(0,Math.min(145,(u-60)*.65,(1030-u)*.65)));
    const d=Math.min(main,siding,Math.abs(v-rail),Math.abs(v-rail-Math.min(173,Math.max(0,650-u)*.52)));
    const buried=Math.hypot((u-430)*.53,v+73)+wind*69<112||
      Math.hypot(u-795,(v-114)*.45)+fine*20<68;
    if(d<31&&u> -107&&u<1230&&z<7&&!buried){
      const sleeper=(u+120)%24<8;
      return {z:0,material:Math.abs(d-17)<3.5?"track":sleeper?"tie":fine>.55?"dust":"yard"};
    }
    if(beds)return {z:0,material:v> -245?"lime":fine>.68?"dust":"yard"};
    const windLine=v+.21*u+15*Math.sin(u/56)+wind*44;
    if(sand>0&&spur>0){
      const mark=(windLine+1512)%21;
      const brink=(310+30*Math.sin(u/117))*.78;
      return {z,material:curl>brink?"lee":curl>brink-9?"crest":mark<4&&fine>.31?"ripple":wind>.52?"light":"sand"};
    }
    if(buried||wind>.68)return {z:0,material:fine>.67?"light":"sand"};
    if(v> -16&&v<67&&u>293&&u<798){
      return {z:0,material:v< -9||v>60?"dust":(u+300)%48<5?"grit":"yard"};
    }
    const lot=Math.abs((u+1820)%182-91);
    if(v>310||v< -91)return {z:0,material:lot>84?"grit":lot>68?"street":fine>.62?"dust":"yard"};
    return {z:0,material:wind+.27*fine>.78?"dust":fine<.2?"grit":"street"};
  }
  const terrain={sample,base:"land",color:colors.sand,floorColor:colors.sand,colors,features:[],
    walkableMaterials:new Set(["street","dust","grit","yard","light","sand","track","tie"]),
    build(renderer,camera){return bakeRegionalSurface(renderer,camera,this,399,12,[.74,.85,.94,1,1.06,1.12,1.19]);}};
  // 窓まわりの赤い縁、切妻の上階と半円アーチの低いベランダ。
  const villa=[b(0,0,2,34,24,2,"tan"),b(10,-3,23,20,19,20,"iv"),b(10,0,24,22,20,1,"clay"),
    b(-21,-2,14,11,18,11,"apr"),b(-21,-2,26,13,20,2,"tea"),b(0,21,11,6,2,9,"deep"),
    b(0,24,2,10,5,2,"iv"),b(0,21,19,8,2,1,"clay"),b(24,-12,49,3,4,11,"tea")];
  for(let k=0;k<16;k++){
    villa.push(b(10,-3,43+k,20-k*1.24,19,.7,"iv"));
    for(const s of [-1,1])villa.push(b(10+s*(22-k*1.36),-3,43+k,2,22,1,"wood"));
  }
  for(const x of [-7,27])villa.push(b(x,17,23,1.6,1.5,20,"tea"));
  for(const [x,z] of [[2,33],[18,33],[17,13],[10,48]]){
    villa.push(b(x,17,z,5,1,6,"clay"),b(x,18,z,3,1,4,"deep"),b(x,19,z-5,5,1,1,"iv"));
  }
  for(const x of [-26,-16])villa.push(b(x,17,11,4,1,6,"deep"),e(x,17,17,4,1,5,"deep"));
  for(const y of [-10,5])villa.push(b(-32,y,13,1,4,7,"wood"),b(-33,y,13,1,3,5,"deep"));
  const clinic=[b(0,0,13,34,15,13,"iv"),b(0,0,27,35,17,2,"steel"),b(0,0,30,35,10,2,"slate"),
    b(0,0,33,35,4,1,"steel"),b(-27,-6,32,2,3,7,"tea"),b(0,19,18,34,5,1,"wood")];
  for(let x=-30;x<=30;x+=12)clinic.push(b(x,16,10,3,1,7,"deep"),r(x,23,0,x,23,18,1,"iv"));
  const shell=[b(0,-16,10,29,2,10,"apr"),b(-26,0,11,3,16,11,"tan"),b(27,-5,8,2,12,8,"clay"),
    b(-15,16,9,11,2,9,"iv"),b(17,16,13,10,2,13,"apr"),b(16,18,13,5,1,6,"deep"),
    r(-28,16,21,-19,-12,26,1.7,"wood"),r(27,15,26,14,-16,21,2,"tea"),e(-1,8,1,17,21,6,"tan")];
  const shop=[b(0,0,12,24,18,12,"ice"),b(0,0,25,26,19,2,"wood"),b(0,-3,29,26,11,2,"tea"),
    b(-11,19,10,6,1,9,"deep"),b(10,19,13,7,1,5,"slate"),b(-24,1,13,1,7,6,"deep"),b(0,23,20,23,6,1,"iv")];
  const cart=[b(0,0,6,18,9,2,"wood"),b(0,0,9,14,7,2,"tea"),b(0,0,24,19,11,1,"clay")];
  for(const x of [-13,13])for(const y of [-8,8])cart.push(e(x,y,4,4,2,4,"deep"),r(x,y,6,x,y,24,1.3,"wood"));
  const rubble=[b(-6,1,3,7,4,3,"clay"),b(5,-3,4,5,5,4,"tan"),r(-13,9,1,9,9,3,2,"wood")];
  const pump=[b(0,0,2,11,8,2,"wood"),b(0,0,12,7,6,9,"red"),b(0,0,23,8,7,3,"iv"),r(8,0,16,12,0,5,1.5,"deep")];
  registerRegionalField(withJapanFortEntrance({
    country:"africa",id:49,key:"namibia",place:"ナミビア",name:"砂に埋もれるコールマンスコップ鉱山町",
    site:"リューデリッツの東、ナミブ砂漠のダイヤモンド鉱山跡。北側の社宅と病院、トロッコの走った通りを一望に収めた。",
    landmark:"鉱山長の家の切妻、赤褐色の窓枠、背の低いアーチ付きの張り出し",
    description:"かつて氷を作る工場まであった鉱山町。風に運ばれた砂が空き家の戸口から入り、線路をのみこむ。砂の切れ目には小さな客車が残っている。",
    sources:[["ナミビア映画委員会｜鉱山町の歴史と砂漠の景観","https://nfc.na/locations/kolmanskop"],
      ["The Travelling Chilli｜北側の住宅と病院の配置","https://www.thetravellingchilli.com/visit-kolmanskop-namibia-ghost-town/"],
      ["Wet and Dusty Roads｜鉱山長の家と商店街の外観","https://wetanddustyroads.com/2025/06/26/namibia-5-kolmanskop-kolmannskuppe/"],
      ["Travel Namibia｜砂に覆われた通りと軌道","https://travelnam.com/kolmanskop/"]],
    terrain,fort:villa,fortScale:1.48,
    build(art,{renderer,model,stamp,sceneryFrame,heading}){
      const ground=terrain.build(renderer,art.camera),scene=createFieldScenery(ground,sceneryFrame,terrain.color,art.camera.pitch);
      model("director",villa);
      for(const [name,parts,at] of [
        ["病院の長廊下",clinic,[[460,-307,1.92,90],[604,-307,1.92,90]]],
        ["風の抜ける廃屋",shell,[[218,-303,1.67,90],[955,-296,1.81,90],[1043,451,1.34,-59],[89,352,1.58,89],[320,547,1.82,-92],[545,512,1.41,-5],[758,417,1.65,90]]],
        ["製氷所の売店",shop,[[804,-293,1.77,90]]],
        ["氷の配達台車",cart,[[642,259,1.15,90],[204,432,1.33,90],[273,432,1.23,90]]],
        ["給油ポンプ",pump,[[737,-235,1.28,90]]],
        ["崩れたレンガと窓材",rubble,[[339,-261,1.37,105],[395,345,1.34,-16],[818,354,1.52,36],[1014,-238,1.28,22],[688,293,1.18,84],[110,291,1.24,63],[854,-375,1.43,17],[243,387,1.41,67]]]
      ]){
        model(name,parts);
        for(const [u,v,k,turn] of at)scene.place(name,u,v,k,heading+turn);
      }
      return {...scene,terrain:ground,name:this.name,description:this.description,hasMotion:false,
        drawEnemyFort(ctx,x,y,s){stamp(ctx,"director",x,y,1.48*s);}};
    }
  },48));
})();
