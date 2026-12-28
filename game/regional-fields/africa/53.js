"use strict";

(() => {
  const heading=battleArt.camera.heading,fortScale=1.53;
  const {box,oval,rod,taper}=fieldShapes;

  // 低い見学棟の背後に銅釜と連続式蒸留塔を並べ、蒸気管で冷却器へ渡す。
  function chamarelDistillery(){
    const p=[box(0,-3,2,35,25,2,"slate"),box(0,13,11,31,10,9,"clay"),
      box(0,15,21,34,13,2,"moss"),box(0,19,25,14,12,2,"lime"),
      box(0,24,11,9,1,10,"ink"),box(0,28,2,13,5,2,"tan"),
      box(-22,24,12,5,1,4,"iv"),box(22,24,12,5,1,4,"iv"),
      taper(-16,-9,4,13,14,17,.85,"tea"),oval(-16,-9,23,17,15,15,"gold"),
      taper(-16,-9,29,16,14,4,.92,"gold"),rod(-16,-9,44,-16,-9,51,3,"gold"),
      rod(-16,-9,51,5,-14,43,2,"sun"),rod(5,-14,43,5,-14,20,2,"tea"),
      taper(21,-11,4,51,10,8,1,"tea"),oval(21,-11,55,8,8,4,"gold"),
      rod(21,-11,57,21,2,57,1.7,"gold"),rod(21,2,57,21,2,23,1.7,"gold")];
    for(const z of [13,23,33,43,53])p.push(oval(21,-11,z,11,11,1.5,"sun"));
    return p;
  }
  const press=[box(-13,0,5,16,17,5,"slate"),rod(-13,-11,18,-13,11,18,10,"steel"),
    rod(-13,-11,34,-13,11,34,7,"ash"),oval(-13,14,19,15,3,15,"tea"),
    oval(-13,17,19,8,2,8,"gold"),rod(0,-12,14,33,-12,23,2,"wood"),
    rod(0,12,14,33,12,23,2,"wood"),rod(30,0,0,30,0,21,3,"wood")];
  for(let row=-8;row<=8;row+=4)press.push(rod(-2,row,17,31,row,25,2,"lime"));
  // 段積みの樽の木口を通路に見せる。
  const rack=[box(0,0,2,34,14,2,"wood")];
  for(const [x,z] of [[-21,13],[0,13],[21,13],[-10,31],[10,31]]){
    rack.push(rod(x,-12,z,x,12,z,10,"tea"),oval(x,13,z,8,2,8,"tan"));
    for(const y of [-8,8])rack.push(oval(x,y,z,11,2,11,"slate"));
  }
  const condenser=[taper(0,0,0,32,17,17,1,"steel"),oval(0,0,33,17,17,5,"ash"),
    rod(0,0,37,0,0,48,2.5,"gold"),rod(0,0,48,21,0,48,2.5,"gold"),rod(21,0,48,21,0,6,2.5,"tea")];
  function caneClump(){
    const p=[];
    for(let i=0;i<9;i++){
      const x=(i%3-1)*7,y=(Math.floor(i/3)-1)*7;
      p.push(rod(x,y,0,x+(i%2?4:-3),y+(i%3-1)*3,28+i%4*3,1.3,"wood"),rod(x,y,17,x+8,y-6,31+i%4*3,1.4,i%2?"moss":"lime"));
    }
    return p;
  }
  function tamarindTree(){
    return [rod(0,0,1,0,0,25,2.1,"wood"),rod(0,0,17,-9,4,28,1.25,"wood"),rod(0,0,18,9,-5,29,1.2,"wood"),
      oval(-8,3,30,12,10,9,"moss"),oval(8,-4,31,13,10,10,"deep"),oval(0,0,37,14,12,9,"moss"),oval(2,5,42,8,7,6,"lime")];
  }
  function caneBund(){
    const p=[];
    for(let i=0;i<15;i++){
      const x=(i%5-2)*6+(i%2?2:-1),y=(Math.floor(i/5)-1)*7;
      p.push(rod(x,y,1,x+(i%3-1)*3,y+5,24+i%4*3,1.05,i%3===0?"lime":"moss"));
    }
    return p;
  }
  function basaltSpur(){
    return [oval(-14,-3,5,20,16,5,"slate"),oval(7,2,12,23,18,12,"tea"),oval(-4,8,25,15,12,9,"ash"),box(4,-5,34,13,8,5,"slate",3)];
  }
  function overlookRail(){
    return [box(0,0,2,34,7,2,"wood"),rod(-33,-3,3,-33,-3,17,1,"wood"),rod(33,-3,3,33,-3,17,1,"wood"),rod(-33,-3,16,33,-3,16,1,"wood"),
      box(0,5,5,28,2,3,"tan")];
  }

  // 圧搾場と樽置き場の間に冷却器の丸い作業床を設け、荷車が畑側へ回り込む。
  const millRoad=fieldStreet(202,405,2);
  const coolingPad=millRoad.lot(400,65,1.28);
  function makeTerrain(){
    const colors={road:"#bb9362",track:"#d5ae77",soil:"#a26c4c",red:"#b45345",orange:"#d47c43",ochre:"#c99a4c",violet:"#866167",blue:"#61767a",sand:"#dfbd77",cane:"#79974f",forest:"#406c4a",basalt:"#625f59",ledge:"#766459",shadow:"#55664d",grout:"#9b765a"};
    const walkableMaterials=new Set(["road","track","soil","red","orange","ochre","violet","blue","sand","cane"]);
    const {noise}=createFieldTerrainGrid();
    function sample(u,v){
      const broad=noise(u/143,v/119),grain=noise(u/15,v/19);
      const passage=Math.abs(v-18*Math.sin((u-72)/187));
      const dune=Math.sqrt(((u-646)/560)**2+((v+392)/235)**2);
      const diagonal=v+370+.20*(u-646)+43*Math.sin((u-451)/171)+18*noise(u/55,v/47);
      let material=grain>.56?"cane":"forest",z=0;
      if(Math.abs(v)<205){
        const rut=Math.abs(passage-19);
        const sprout=noise(u/64,v/41)+grain*.36+Math.abs(v)*.001;
        material=rut<6?"track":passage<33?"road":sprout>.95?"cane":sprout>.77||grain>.71?"road":"soil";
      }
      else if(v<-205){
        const band=Math.floor((diagonal+225)/43),ripple=Math.sin(diagonal/21)+.32*Math.sin((u+v)/63);
        z=dune<1.12?(dune<.46?21:dune<.78?14:7):0;
        if(dune<1.12){
          const palette=["blue","violet","ochre","orange","red"][((band%5)+5)%5];
          material=Math.abs(ripple)>.87?"sand":palette;
        }else material=broad>.57?"forest":"cane";
        const edge=-244-Math.max(0,260-u)*.42-Math.max(0,u-929)*.54;
        if(Math.abs(v-edge)<22){z=0;material=v<edge-12?"grout":"track";}
        if(u<38||u>1081){z+=19;material=grain>.54?"basalt":"forest";}
      }else{
        const bench=v-204+46*Math.sin((u-211)/159)+13*broad;
        z=Math.max(0,Math.floor(bench/109))*7;
        material=bench%109<10?"ledge":broad>.54?"cane":"forest";
        const distance=millRoad.along(u,v),cross=millRoad.across(u,v);
        const rim=Math.hypot(u-coolingPad[0],v-coolingPad[1]);
        if(rim<112){
          z=7;
          material=rim<51?"grout":rim<59?"basalt":rim<94?"track":"soil";
        }else if(distance> -96&&distance<771){
          const bay=distance<75||Math.abs(distance-206)<79||Math.abs(distance-691)<74;
          const wheel=Math.abs(Math.abs(cross)-13);
          if(wheel<6||Math.abs(cross)<23||bay&&cross>0&&cross<106){
            z=7;
            material=wheel<6?"track":cross>25&&grain>.75?"ochre":"soil";
          }
        }
        if(u<52||u>1058){z+=21;material=grain>.58?"basalt":"forest";}
      }
      return {z,material};
    }
    const shades=[.76,.87,.95,1,1.07,1.15,1.24];
    return {base:"land",color:colors.soil,floorColor:colors.soil,colors,walkableMaterials,sample,features:[],build(renderer,camera){return bakeRegionalSurface(renderer,camera,this,399,18,shades);}};
  }

  const terrain=makeTerrain(),fort=chamarelDistillery();
  registerRegionalField(withJapanFortEntrance({
    country:"africa",id:53,key:"mauritius",place:"モーリシャス",
    name:"シャマレル七色の大地とサトウキビ蒸留所",
    site:"モーリシャス南西部シャマレル高地、七色の大地の火山性砂丘とサトウキビ蒸留所",
    landmark:"赤・黄・紫・青を帯状に見せる火山性の砂丘、見学棟の背後に見えるよう拡大した銅釜と蒸留塔、サトウキビ畑と見晴らし台",
    description:"赤、黄、紫、青の土が重なる丘は、火山が残した大きな絵の具箱のよう。サトウキビ畑のあいだを進むと、甘い香りの蒸留所と見晴らし台が待っている。",
    sources:[
      ["Chamarel Geopark｜七色の大地、滝、南西部の高地景観","https://chamarel7colouredearth.com/"],
      ["La Rhumerie de Chamarel｜農園、銅製の蒸留器と熟成樽","https://www.rhumeriedechamarel.com/en/rhumerie/"],
      ["Mauritius travel guide｜火山性土壌の色とサトウキビ蒸留所","https://visiterilemaurice.com/en/chamarel/"],
      ["OpenStreetMap｜シャマレル周辺","https://www.openstreetmap.org/#map=14/-20.426/57.386"]
    ],
    terrain,fort,fortScale,
    build(art,{renderer,model,stamp,sceneryFrame}){
      const ground=terrain.build(renderer,art.camera),scene=createFieldScenery(ground,sceneryFrame,terrain.color,art.camera.pitch);
      model("chamarel-distillery",fort);model("圧搾機",press);model("樽積み",rack);model("冷却器",condenser);model("cane-clump",caneClump());model("basalt-spur",basaltSpur());model("overlook-rail",overlookRail());
      const put=(name,u,v,size=1,angle=heading,stretch=1)=>scene.place(name,u,v,size,angle,undefined,stretch);
      // 見晴らし台は色砂の外周、蒸留設備は畑へ下る道の端にだけ置く。
      for(const u of [303,389,475,700,786,872])put("overlook-rail",u,-256,1.2,heading+90);
      for(const [u,v,s] of [[91,-431,1.31],[316,-493,1.18],[718,-499,1.29],[1034,-496,1.24],[1184,-296,1.15],[75,574,1.16],[304,653,1.3],[704,632,1.22],[978,608,1.31]])put("basalt-spur",u,v,s,heading+u%69);
      const install=(key,[u,v,size,turn])=>put(key,u,v,size,heading+turn);
      install("圧搾機",millRoad.lot(0,65,1.35));
      install("冷却器",coolingPad);
      install("樽積み",millRoad.lot(206,65,1.39));
      install("樽積み",millRoad.lot(691,65,1.29));
      model("tamarind-tree",tamarindTree());model("cane-bund",caneBund());
      for(const [u,v] of [[8,-271],[45,-354],[122,-329],[231,-474],[420,-596],[545,-642],[654,-670],[867,-552],[980,-538],[1090,-474],[1133,-365],[1199,-219],[1192,-112],[1205,42],[1149,213],[-116,276],[-26,334],[-57,419],[5,576],[132,633],[302,721],[423,763],[599,755]]){
        put("tamarind-tree",u,v,1.32+.31*Math.sin(u),heading+v);
      }
      for(const [u,v,s] of [[131,326,1.12],[277,350,1.19],[445,334,1.08],[760,321,1.15],[1021,347,1.21],[1128,458,1.09],[257,582,1.13],[584,610,1.17],[827,599,1.08],[73,395,1.16],[378,615,1.21],[720,526,1.13],[980,670,1.17],[1193,386,1.1]])put("cane-clump",u,v,s,heading+u%51);
      for(const [u,v,s,a] of [[50,262,.98,18],[118,516,1.07,-21],[187,688,1.18,11],[421,309,.96,-15],[505,677,1.1,28],[665,294,1.03,-24],[836,694,1.2,14],[975,292,1.09,-19],[1127,684,1.15,21],[1260,481,1.07,-16]])put("tamarind-tree",u,v,s,heading+a);
      for(const [u,v,s,a] of [[202,294,.97,12],[325,578,1.08,-9],[514,342,1.02,18],[679,604,1.16,-15],[888,316,1.04,9],[1051,587,1.13,-14],[1212,326,.96,23]])put("cane-bund",u,v,s,heading+a);
      put("cane-clump",306,428,1.15,heading-18);put("cane-bund",510,529,1.22,heading+23);put("cane-bund",778,443,1.09,heading-7);
      return {...scene,terrain:ground,name:this.name,description:this.description,hasMotion:false,drawEnemyFort(ctx,x,y,scale){stamp(ctx,"chamarel-distillery",x,y,scale*fortScale);}};
    }
  },38*fortScale));
})();
