"use strict";

(() => {
  const {box,oval,rod,taper}=fieldShapes,heading=battleArt.camera.heading,fortScale=1.1;
  function lectureHall(){
    const p=[
      box(0,-10,2,61,35,2,"ash"),box(0,5,7,63,29,3,"umber"),
      box(0,-13,20,55,24,12,"wood"),box(0,12,20,53,2,10,"charcoal"),
      box(0,21,7,63,13,2,"tea"),box(0,33,5,63,2,2,"umber"),
      box(-39,13,19,9,1,8,"tan"),box(-15,13,19,9,1,8,"tan"),
      box(15,13,19,9,1,8,"tan"),box(39,13,19,9,1,8,"tan"),
      box(0,15,19,7,2,9,"umber"),box(0,25,9,11,10,2,"wood"),
      box(0,-10,32,70,46,3,"charcoal"),box(0,-10,35,70,43,2,"umber"),
      box(0,-10,39,67,37,3,"umber"),box(0,-10,44,64,30,3,"umber"),
      box(0,-10,49,61,23,3,"umber"),box(0,-10,54,58,16,3,"tea"),
      box(0,-10,59,54,9,3,"umber"),box(0,-10,63,49,3,2,"charcoal"),
      rod(-69,35,32,69,35,32,1.8,"umber"),
      rod(-50,-10,64,50,-10,64,1.5,"wood"),
      rod(-58,5,53,58,5,53,1.2,"wood"),
      rod(-62,18,47,62,18,47,1.2,"tea"),
      box(-57,-10,42,2,20,8,"wood"),box(57,-10,42,2,20,8,"wood"),
      rod(-62,35,33,-55,38,38,1.6,"wood"),
      rod(62,35,33,55,38,38,1.6,"wood")];
    for(const x of [-53,-38,-23,-8,8,23,38,53])p.push(rod(x,31,8,x,31,30,1.8,"umber"));
    for(const x of [-53,-38,-23,23,38,53])p.push(rod(x,33,8,x,33,13,1.1,"wood"));
    for(const x of [-44,-29,29,44])p.push(box(x,-36,18,5,1,8,"tan"));
    for(const y of [-28,-11,5])p.push(box(-55,y,17,1,3,7,"tan"),box(55,y,17,1,3,7,"tan"));
    return p;
  }
  const colors={court:"#ab9c78",path:"#b4aa8b",edge:"#807c69",moss:"#729365",forest:"#55764f",
    shadow:"#45684b",root:"#736d55",leaf:"#819f6a",clay:"#968b6d",slope:"#7a8f6d",stone:"#918b7d"};
  const {noise}=createFieldTerrainGrid();
  function sample(u,v){
    const n=noise(u/93,v/83),f=noise(u/18,v/22);
    const rim=242+31*Math.sin(u/171)+16*Math.cos(u/71);
    let z=0,material=n>.57?"leaf":"moss";
    if(Math.abs(v)>rim){z=-3.5*Math.min(13,Math.floor((Math.abs(v)-rim)/24));
      material=Math.abs(v)>rim+125?"forest":n>.47?"slope":"shadow";}
    if(Math.abs(v)>rim+255)material=n>.52?"root":"forest";
    const center=11*Math.sin(u/133)+5*Math.sin(u/47);
    if(Math.abs(v-center)<39){z=0;material=Math.abs(v-center)<32?"path":"edge";}
    if(u<145&&Math.abs(v)<91){z=0;material="court";}
    if(u<145&&v>48&&v<120){z=0;material="stone";}
    if(Math.abs(u-340)<19&&Math.abs(v)<300){z=0;material="path";}
    if(Math.abs(u-770)<17&&v>29&&v<330){z=0;material="path";}
    if(u>154&&u<275&&Math.abs(v)<56){z=0;material="stone";}
    if(Math.abs(v)>194&&Math.abs(v)<255&&f>.62)material="root";
    if(Math.abs(u-340)<66&&Math.abs(Math.abs(v)-274)<52){z=0;material="court";}
    if(Math.abs(u-770)<55&&Math.abs(v-302)<47){z=0;material="court";}
    return {z,material};
  }
  const terrain={base:"land",color:colors.moss,colors,sample,features:[],
    walkableMaterials:new Set(["court","path","edge","moss","leaf","root","stone"]),
    isWater:()=>false,build(renderer,camera){return bakeRegionalSurface(renderer,camera,this,408,22,[.7,.81,.92,1,1.09,1.17,1.25]);}};
  const fort=lectureHall();
  registerRegionalField(withJapanFortEntrance({country:"chiba",id:27,key:"sosa",place:"匝瑳市",
    name:"飯高寺の講堂と杉の参道",site:"匝瑳市飯高・飯高寺（飯高檀林跡）",
    landmark:"入母屋屋根と広い縁を持つ飯高寺講堂",
    description:"大きな杉が並ぶ参道を進むと、学僧たちが学んだ飯高寺の講堂があります。鐘楼や鼓楼も、起伏のある森の中に残っています。",
    sources:[
      ["匝瑳市｜飯高寺の講堂・鐘楼・鼓楼・杉林","https://www.city.sosa.lg.jp/page/page000918.html"],
      ["千葉県｜講堂の入母屋屋根と建物群の配置","https://www.pref.chiba.lg.jp/kyouiku/bunkazai/bunkazai/n111-026.html"],
      ["匝瑳市｜参道の杉と講堂の広縁","https://www.city.sosa.lg.jp/page/page000947.html"]],
    terrain,fort,fortScale,
    build(art,{renderer,model,sceneryFrame}){
      const ground=terrain.build(renderer,art.camera),scene=createFieldScenery(ground,sceneryFrame,terrain.color,art.camera.pitch);
      const volume=renderer.sculpt(fort.join(";"),1,1,{radius:96,height:72}),sprite=document.createElement("canvas");
      renderer.drawStack(sprite,volume,heading);
      model("飯高寺の鐘楼",[
        box(0,0,2,20,17,2,"ash"),box(0,0,5,18,15,1,"umber"),
        rod(-15,-12,5,-15,-12,34,2,"umber"),rod(15,-12,5,15,-12,34,2,"umber"),
        rod(-15,12,5,-15,12,34,2,"wood"),rod(15,12,5,15,12,34,2,"wood"),
        rod(-16,13,12,16,13,12,1.2,"wood"),rod(-16,13,23,16,13,23,1.2,"wood"),
        rod(0,0,30,0,0,25,1.3,"charcoal"),oval(0,0,20,7,6,7,"charcoal"),
        oval(0,0,14,8,7,2,"umber"),
        box(0,0,37,25,22,3,"charcoal"),box(0,0,40,24,19,2,"umber"),
        box(0,0,44,23,14,2,"umber"),box(0,0,48,22,9,2,"tea"),
        box(0,0,52,20,4,2,"umber"),rod(-20,0,54,20,0,54,1.2,"wood"),
        box(0,17,41,12,1,3,"wood"),box(0,14,45,8,1,2,"umber")]);
      model("飯高寺の鼓楼",[
        box(0,0,2,19,16,2,"ash"),box(0,0,6,17,14,2,"umber"),
        rod(-14,-11,6,-14,-11,34,2,"wood"),rod(14,-11,6,14,-11,34,2,"umber"),
        rod(-14,11,6,-14,11,34,2,"wood"),rod(14,11,6,14,11,34,2,"wood"),
        rod(-15,12,17,15,12,17,1.3,"wood"),rod(-15,12,25,15,12,25,1.3,"wood"),
        oval(0,0,27,8,5,5,"tea"),oval(-8,0,27,1,5,5,"tan"),
        oval(8,0,27,1,5,5,"tan"),rod(-11,0,27,11,0,27,1,"umber"),
        box(0,0,39,24,20,3,"charcoal"),box(0,0,43,22,16,2,"umber"),
        box(0,0,47,20,11,2,"umber"),box(0,0,51,18,6,2,"tea"),
        rod(-18,0,53,18,0,53,1.5,"charcoal"),
        box(0,16,41,10,1,3,"wood")]);
      model("杉の大木",[rod(0,0,0,0,0,67,3.4,"wood"),taper(0,0,20,56,17,2,1,"moss"),
        taper(0,0,38,40,12,1,1,"lime"),rod(-4,0,12,-12,0,18,1.4,"wood")]);
      model("参道の古杉",[rod(0,0,0,2,0,57,4,"wood"),taper(2,0,18,49,20,2,1,"moss"),
        taper(2,0,42,27,11,1,1,"lime"),rod(3,0,15,14,2,22,1.6,"wood")]);
      model("谷側の若杉",[rod(0,0,0,-1,0,45,2.7,"wood"),taper(-1,0,9,42,14,2,1,"lime"),
        taper(-1,0,28,25,9,1,1,"moss")]);
      model("斜面の落葉樹",[rod(0,0,0,-2,0,34,3,"wood"),rod(-2,0,23,-17,4,36,1.6,"wood"),
        oval(-15,4,37,15,13,11,"moss"),oval(14,-5,36,14,12,9,"lime"),
        oval(0,0,45,16,14,7,"moss")]);
      model("森の下草",[oval(-18,0,7,13,11,6,"moss"),oval(12,4,8,15,10,7,"lime"),
        oval(0,-7,10,13,9,7,"moss"),rod(-5,0,0,-7,0,13,1.2,"wood")]);
      model("参道入口の双杉",[rod(-10,0,0,-11,0,59,3.4,"wood"),rod(14,2,0,14,2,46,2.8,"wood"),
        taper(-11,0,20,49,16,2,1,"moss"),taper(14,2,17,38,12,2,1,"lime"),
        taper(-11,0,42,26,9,1,1,"lime")]);
      model("斜面の曲がり杉",[rod(-4,0,0,1,-2,56,3.1,"wood"),rod(1,-2,35,-10,3,47,1.2,"wood"),
        taper(0,-2,19,44,18,2,1,"moss"),taper(-4,0,38,30,12,1,1,"lime")]);
      model("杉の切り株と若芽",[oval(0,0,2,12,9,3,"wood"),oval(0,0,5,8,6,2,"tea"),
        taper(-18,3,2,17,7,1,1,"lime"),taper(20,-4,3,22,8,1,1,"moss"),
        oval(8,15,2,11,6,3,"moss")]);
      model("谷底の広葉樹",[rod(0,0,0,3,-1,33,3,"wood"),rod(2,0,23,-15,-2,35,1.4,"wood"),
        oval(-15,-2,35,17,15,11,"lime"),oval(15,4,37,18,13,10,"moss"),
        oval(0,0,46,15,12,7,"lime")]);
      model("古杉の根元",[rod(0,0,0,0,0,48,3.7,"wood"),taper(0,0,16,41,19,2,1,"moss"),
        taper(0,0,34,30,13,1,1,"lime"),rod(-2,0,3,-17,4,0,1.6,"wood"),
        rod(2,0,4,15,-5,0,1.6,"wood")]);
      model("参道奥の柱杉",[rod(0,0,0,0,0,62,3.5,"wood"),taper(0,0,18,50,15,1,1,"moss"),
        taper(0,0,47,24,9,1,1,"lime"),rod(1,0,16,13,4,21,1.4,"wood")]);
      model("講堂脇の枝杉",[rod(0,0,0,-2,1,54,3,"wood"),taper(-2,1,20,37,17,2,1,"lime"),
        taper(-2,1,38,20,10,1,1,"moss"),rod(-2,0,22,-16,3,27,1.2,"wood")]);
      model("谷端の傾き杉",[rod(3,0,0,-3,0,51,3.2,"wood"),taper(-2,0,17,42,16,2,1,"moss"),
        taper(-3,0,39,22,9,1,1,"lime"),rod(2,0,5,16,2,0,1.5,"wood")]);
      model("参道横の二股杉",[rod(0,0,0,1,0,46,3.5,"wood"),rod(1,0,27,-11,2,52,1.9,"wood"),
        taper(-8,2,30,31,10,1,1,"lime"),taper(8,-2,18,38,13,1,1,"moss")]);
      model("斜面の杉と茂み",[rod(-8,0,0,-8,0,50,2.9,"wood"),taper(-8,0,17,39,13,1,1,"moss"),
        oval(14,5,6,13,10,6,"lime"),oval(2,-10,5,10,8,4,"moss")]);
      model("杉林の高い二本",[rod(-13,0,0,-13,0,48,3.3,"wood"),rod(16,1,0,16,1,43,2.8,"wood"),
        taper(-13,0,14,39,13,1,1,"moss"),taper(16,1,12,37,11,1,1,"lime"),
        oval(2,-4,4,10,8,4,"moss")]);
      model("講堂裏の古木",[rod(0,0,0,-1,0,46,4,"wood"),rod(-2,0,21,-20,2,34,1.8,"wood"),
        taper(-1,0,14,38,16,2,1,"moss"),taper(-18,3,26,26,9,1,1,"lime")]);
      model("谷上の杉と笹",[rod(2,0,0,2,0,48,3.1,"wood"),taper(2,0,16,39,14,1,1,"lime"),
        oval(-18,1,5,10,9,5,"moss"),oval(19,-3,4,9,7,4,"lime")]);
      model("曲がる参道の杉",[rod(2,0,0,-2,0,47,3.3,"wood"),taper(-2,0,15,40,15,1,1,"moss"),
        taper(-2,0,32,20,9,1,1,"lime"),rod(-4,0,7,-16,2,3,1.2,"wood")]);
      model("低地の杉と椿",[rod(-10,0,0,-10,0,42,3,"wood"),taper(-10,0,12,35,13,1,1,"lime"),
        oval(16,3,8,12,11,7,"moss"),oval(14,5,13,5,4,3,"pink")]);
      model("参道の広枝杉",[rod(0,0,0,0,0,48,4.2,"wood"),
        oval(0,0,21,27,21,9,"moss"),oval(-3,1,32,22,18,9,"lime"),
        oval(2,0,42,16,14,8,"moss"),taper(0,0,46,11,12,1,1,"lime"),
        rod(-1,0,12,-20,4,21,1.5,"wood")]);
      model("杉林の三樹冠",[rod(-19,0,0,-18,0,44,3.7,"wood"),rod(16,2,0,17,2,39,3.1,"wood"),
        oval(-18,0,20,17,15,8,"moss"),oval(-18,0,31,14,13,8,"lime"),
        oval(-17,0,41,11,10,6,"moss"),oval(17,2,18,16,13,7,"lime"),
        oval(17,2,30,12,11,7,"moss"),taper(17,2,39,10,9,1,1,"lime")]);
      model("谷縁の太幹杉",[rod(0,0,0,1,0,46,5,"wood"),rod(1,0,17,20,3,23,1.7,"wood"),
        oval(1,0,19,25,18,8,"moss"),oval(-4,-2,30,22,17,8,"moss"),
        oval(2,0,40,17,13,7,"lime"),taper(2,0,45,9,12,1,1,"moss")]);
      model("段のある杉と若木",[rod(-12,0,0,-12,0,45,3.8,"wood"),rod(20,-3,0,20,-3,29,2.4,"wood"),
        oval(-12,0,19,19,16,7,"lime"),oval(-12,0,30,17,13,8,"moss"),
        oval(-12,0,40,12,11,7,"lime"),oval(20,-3,20,11,10,7,"moss"),
        taper(20,-3,29,10,8,1,1,"lime")]);
      model("参道の巨杉と下草",[rod(0,0,0,0,0,47,4.5,"wood"),
        oval(0,0,20,25,20,8,"moss"),oval(0,0,30,22,18,8,"lime"),
        oval(0,0,40,17,13,7,"moss"),taper(0,0,46,10,12,1,1,"lime"),
        oval(-22,8,4,10,8,4,"moss"),oval(23,-7,5,11,8,4,"lime")]);
      model("境内の石碑",[box(0,0,2,12,9,2,"ash"),box(0,0,19,7,4,16,"slate"),
        box(0,5,21,4,1,10,"iv"),box(0,0,36,8,5,1,"ash")]);
      scene.place("飯高寺の鐘楼",340,-275,1.28,heading+90);
      scene.place("飯高寺の鼓楼",340,315,1.24,heading-90);
      scene.place("杉の大木",124,-381,1.43,heading+17);
      scene.place("参道の古杉",540,-366,1.47,heading-29);
      scene.place("谷側の若杉",683,392,1.51,heading+31);
      scene.place("斜面の落葉樹",1056,-393,1.42,heading-13);
      scene.place("森の下草",1119,359,1.32,heading+47);
      scene.place("参道入口の双杉",191,-312,1.44,heading+13);
      scene.place("斜面の曲がり杉",914,-402,1.48,heading-19);
      scene.place("杉の切り株と若芽",214,387,1.12,heading+41);
      scene.place("谷底の広葉樹",974,414,1.17,heading+9);
      scene.place("古杉の根元",506,402,1.4,heading-11);
      scene.place("参道奥の柱杉",1082,-289,1.41,heading+8);
      scene.place("講堂脇の枝杉",680,-235,1.4,heading-14);
      scene.place("谷端の傾き杉",1090,435,1.43,heading+24);
      scene.place("参道横の二股杉",620,425,1.43,heading-7);
      scene.place("斜面の杉と茂み",790,-353,1.41,heading+12);
      scene.place("杉林の高い二本",405,-410,1.47,heading-5);
      scene.place("講堂裏の古木",305,-296,1.39,heading+13);
      scene.place("谷上の杉と笹",935,360,1.42,heading-17);
      scene.place("曲がる参道の杉",824,448,1.4,heading+8);
      scene.place("低地の杉と椿",118,362,1.42,heading-12);
      scene.place("参道の広枝杉",465,-242,1.45,heading-13);
      scene.place("杉林の三樹冠",806,-276,1.43,heading+9);
      scene.place("谷縁の太幹杉",174,379,1.44,heading-7);
      scene.place("段のある杉と若木",448,338,1.46,heading+15);
      scene.place("参道の巨杉と下草",890,377,1.44,heading-18);
      scene.place("境内の石碑",770,303,1.01,heading-90);
      return {...scene,terrain:ground,name:this.name,description:this.description,
        drawEnemyFort(ctx,x,y,scale){
          const size=scale*fortScale,frame=ctx.fortCut?document.createElement("canvas"):sprite;
          if(ctx.fortCut){renderer.drawStack(frame,volume,heading,{removeBottom:Math.floor(volume.count*ctx.fortCut.progress)});ctx.fortCut.stamped=true;}
          ctx.drawImage(frame,Math.round(x-volume.frameHalf*size),Math.round(y-volume.floor*size),Math.round(frame.width*size),Math.round(frame.height*size));
        }};
    }},38*fortScale));
})();
