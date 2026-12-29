"use strict";
(() => {
  const {box,rod,oval}=fieldShapes;
  const heading=battleArt.camera.heading;
  const colors={apron:"#bcb7a7",joint:"#999687",sod:"#849a56",turf:"#a3af69",verge:"#718b4c",
    curb:"#d8cdb6",walk:"#ccab86",stripe:"#fff3cf",slab:"#a4a6a2",pad:"#b5b4ac",border:"#577158",edge:"#52644c",bush:"#39553d"};
  const {noise}=createFieldTerrainGrid();
  // 展示場の芝生をゆるい半円で囲み、見学路の張り出しを展示機に合わせる。
  function sample(u,v){
    const grass=noise(u/62,v/54),wobble=18*Math.sin(u/64)+27*Math.cos(u/98);
    const outer=v>0?520+wobble:482-wobble,dist=Math.abs(v);
    if(dist>outer)return {material:grass>.58?"bush":"edge",z:3.5*Math.min(9,Math.floor((dist-outer)/11))};
    let z=0,material=grass>.44?"sod":"turf";
    const near=230+35*Math.cos(u/113),far=-179-38*Math.sin(u/144);
    const court=Math.hypot(u*.62,v);
    if(court<163||Math.abs(v)<64){
      material= Math.abs(v)>55&&court>=163?"curb":Math.abs((v+405)%81)<3||Math.abs((u+625)%125)<3?"joint":"apron";
      if(court>105&&court<112&&u>0)material="stripe";
    }else if(dist<125&&noise(u/76,v/42)>.66)material="verge";
    const south=Math.abs(v-near),north=Math.abs(v-far);
    if(south<23||north<19)material=south<17||north<14?"walk":"curb";
    if(v>0&&v<near&&Math.abs(u-466-.24*v)<17||v<0&&v>far&&Math.abs(u-672+.32*v)<18||
       v>far&&v<near&&Math.abs(u-1052-.12*v)<21)material="walk";
    if(Math.hypot((u-544)/1.4,v-373)<88)material="apron";
    if(Math.abs(u-544)<14&&v>near&&v<304)material="walk";
    const yt=Math.hypot((u-228)/1.45,v-422);
    const heli=Math.hypot(u-877,v-366);
    if(yt<115||heli<90){
      material=yt>107&&heli>83?"curb":"pad";
      if(heli>68&&heli<73||yt>91&&yt<95)material="stripe";
    }
    if((Math.abs(u-227)<18&&v>near&&v<323)||(Math.abs(u-876)<17&&v>near&&v<299))material="walk";
    if((u>335&&u<622&&Math.abs(v+348)<88)||(u>820&&u<1032&&Math.abs(v+338)<84)){
      material=Math.floor((u+v)/83)%2===0?"slab":"pad";
      if(v< -411||v> -270)material="curb";
    }
    if((Math.abs(u-467)<21||Math.abs(u-923)<19)&&v<far&&v> -271)material="walk";
    if(dist>outer-24)material="border";
    return {material,z};
  }
  const terrain={colors,base:"land",color:colors.turf,floorColor:colors.sod,sample,features:[],
    walkableMaterials:new Set(Object.keys(colors)),
    build(renderer,camera){return bakeRegionalSurface(renderer,camera,this,407,21,[.73,.85,.94,1,1.09,1.16,1.23]);}};

  // 管制塔を模した展望室の外周に、傾いた窓と庇の帯を回す。
  const museum=[box(0,-6,11,44,19,11,"iv"),box(0,14,11,14,2,10,"deep"),
    box(0,19,19,19,9,1.5,"steel"),box(0,21,1,17,8,1,"ash"),
    box(0,-8,23,46,20,2,"ash"),box(0,-7,27,31,15,2,"iv")];
  for(const [x,r,h] of [[-37,23,23],[36,19,20]]){
    for(let z=1;z<=h;z++)museum.push(oval(x,-7,z,r,r,1.6,z<4?"slate":z===h?"steel":z>h-6?"sea":"iv"));
    museum.push(oval(x,-7,h+2,r+2,r+2,2,"iv"),oval(x,-7,h+4,r-4,r-4,2,"ash"));
    for(let k=0;k<14;k++){
      const a=k*Math.PI/7;
      museum.push(rod(x+r*Math.cos(a),-7+r*Math.sin(a),4,x+r*Math.cos(a),-7+r*Math.sin(a),h,1,"iv"));
    }
  }
  for(let z=25;z<=71;z++){
    const r=z<41?10:z<45?11+(z-41)*2:z<53?18:z<59?21:z<68?16+(z-59)*.54:22;
    museum.push(oval(-3,-9,z,r,r,1.6,z<42?"iv":z<45?"steel":z<52?"sky":z<59?"iv":z<68?"deep":"iv"));
  }
  for(let j=0;j<10;j++){
    const a=j*Math.PI/5,c=Math.cos(a),s=Math.sin(a);
    museum.push(rod(-3+c*16,-9+s*16,58,-3+c*21,-9+s*21,68,1,"iv"));
  }
  museum.push(oval(-3,-9,72,16,16,2,"steel"),rod(-3,-9,72,-3,-9,81,1,"deep"),oval(-3,-9,82,2,2,2,"red"));
  for(const x of [-16,-5,5,16])museum.push(box(x,22,10,1,1,9,"iv"));
  const ys=[oval(0,0,11,35,5,5,"iv"),rod(-30,0,11,30,0,11,3,"sky"),box(-24,0,12,3,14,1,"iv"),
    rod(-28,0,13,-34,0,25,2,"red"),rod(-27,0,11,-30,0,22,2,"iv"),box(31,0,13,2,4,1,"deep")];
  for(const s of [-1,1]){
    ys.push(rod(6,0,10,2,s*34,11,2.4,"iv"),rod(1,0,10,-1,s*27,11,2,"ash"),
      oval(7,s*12,10,8,3,3,"steel"),rod(15,s*12,4,15,s*12,16,1,"ink"),
      rod(15,s*17,10,15,s*7,10,1,"ink"),box(2,s*33,12,2,2,1,"red"),
      rod(0,s*9,9,0,s*9,2,1,"steel"),oval(0,s*9,2,2,1,2,"deep"));
    for(let j=-19;j<23;j+=4)ys.push(box(j,5*s,11,1,1,1,"sea"));
  }
  ys.push(rod(23,0,9,23,0,2,1,"slate"),oval(23,0,2,2,1,2,"deep"));
  const rescue=[oval(1,0,12,14,7,8,"gold"),oval(10,0,13,7,7,6,"deep"),rod(-7,0,14,-32,0,20,2,"red"),
    rod(-31,0,14,-31,0,26,1,"ink"),rod(0,0,19,0,0,24,2,"slate"),rod(-22,-12,24,22,12,24,1,"ink"),rod(10,-19,24,-10,19,24,1,"ink")];
  for(const s of [-6,6])rescue.push(rod(-11,s,1,15,s,1,1,"deep"),rod(-3,s,1,-3,s,7,1,"steel"),rod(8,s,1,8,s,7,1,"steel"));
  const nose=[box(-12,0,14,11,16,12,"iv"),oval(0,0,15,24,17,13,"iv"),oval(-8,0,24,16,12,9,"iv"),
    box(-2,0,29,3,11,2,"deep"),box(-23,0,16,1,13,13,"slate"),box(-10,0,2,10,12,2,"ash")];
  for(const s of [-1,1]){
    nose.push(rod(-18,s*16,13,13,s*14,13,2,"red"),rod(-18,s*16,10,13,s*14,10,1,"deep"),rod(-9,s*11,28,4,s*8,28,1.6,"deep"));
    for(let j=-18;j<10;j+=4)nose.push(box(j,s*16,18,1,1,1,"ink"));
  }
  const trainer=[oval(0,0,10,24,4,4,"red"),oval(4,0,14,9,4,3,"sky"),box(5,0,9,5,26,1,"gold"),
    box(-17,0,11,3,9,1,"red"),box(-21,0,14,3,1,6,"iv"),rod(24,0,2,24,0,18,1,"deep"),
    oval(-4,-5,3,3,2,3,"ink"),oval(-4,5,3,3,2,3,"ink")];
  const glider=[rod(-30,0,6,22,0,6,2,"iv"),oval(15,0,7,11,3,3,"iv"),oval(12,0,10,6,3,2,"sea"),
    rod(-1,-34,9,4,0,8,2,"iv"),rod(-1,34,9,4,0,8,2,"iv"),box(-25,0,9,3,10,1,"red"),
    box(-28,0,12,3,1,5,"iv"),box(0,-32,10,2,3,1,"red"),box(0,32,10,2,3,1,"red"),oval(8,0,3,2,1,3,"ink")];
  const grove=[rod(-8,2,0,-12,2,32,3,"wood"),rod(13,-4,0,17,-6,26,3,"tea"),
    oval(-12,2,35,17,15,14,"moss"),oval(4,5,28,13,14,11,"lime"),oval(17,-6,31,13,12,14,"moss")];
  const cedar=[rod(0,0,0,0,1,45,2,"wood"),oval(0,0,28,13,13,19,"moss"),oval(-4,2,41,8,8,13,"lime")];
  const hedges=[oval(-15,1,7,13,10,8,"moss"),oval(1,3,10,15,10,9,"lime"),oval(17,-2,6,13,8,6,"moss")];
  const plaque=[box(0,0,2,11,5,2,"ash"),box(0,0,10,2,2,8,"slate"),box(0,1,18,12,2,6,"iv"),
    box(0,4,19,10,1,3,"sea"),box(0,4,16,8,1,1,"steel")];
  registerRegionalField(withJapanFortEntrance({country:"chiba",id:30,key:"shibayama",place:"芝山町",
    name:"航空科学博物館と翼の並ぶ屋外展示場",
    site:"芝山町岩山・成田空港の滑走路南端にある航空科学博物館",
    landmark:"管制塔に似た展望室、国産旅客機YS-11の試作1号機、ジャンボ機の機首",
    description:"管制塔のような展望室から成田空港を見渡せます。屋外で両翼を広げるのは国産旅客機のYS-11。ジャンボ機の丸い機首には、客席より一段高いところに操縦席があります。",
    sources:[["国立科学博物館｜航空科学博物館と実機展示","https://www.kahaku.go.jp/plan/2019/02hitnet/images/HITNET07_pamph.pdf#page=7"],
      ["航空科学博物館｜館内案内と屋外展示コーナー","https://schit.net/nagareyama/portal/wysiwyg/file/download/24/150#page=2"],
      ["現地写真｜展望展示室と屋外展示場","https://1000enpark.com/park/00470/"]],
    terrain,fort:museum,fortScale:1.04,
    build(art,{renderer,model,sceneryFrame}){
      const ground=terrain.build(renderer,art.camera);
      const scene=createFieldScenery(ground,sceneryFrame,colors.sod,art.camera.pitch);
      const tower=renderer.sculpt(museum.join(";"),1,1,{radius:64,height:88}),canvas=document.createElement("canvas");
      renderer.drawStack(canvas,tower,heading);
      model("YS-11",ys);model("回転翼機",rescue);model("747機首",nose);model("練習機",trainer);
      model("雑木林",grove);model("杉",cedar);model("滑空機",glider);model("生垣",hedges);model("展示案内",plaque);
      scene.place("滑空機",544,373,2.22,heading+50);
      scene.place("YS-11",228,422,2.58,heading+81);
      scene.place("回転翼機",877,366,1.91,heading+117);
      scene.place("747機首",467,-348,1.96,heading+56);
      scene.place("練習機",925,-338,1.98,heading+104);
      scene.place("展示案内",319,302,1.14,heading-90);
      scene.place("展示案内",567,-294,1.23,heading+90);
      scene.place("展示案内",791,324,1.08,heading-90);
      for(const [u,v] of [[30,672],[121,746],[329,735],[478,535],[683,637],[775,665],[928,657],[1090,533],[1260,486],
        [343,-484],[598,-506],[801,-510],[914,-498],[1064,-449],[1240,-526],[530,728],[697,-374],[1210,385]])
        scene.place("雑木林",u,v,1.58+.45*noise(u,v),u);
      for(const [u,v] of [[85,769],[434,611],[627,741],[730,601],[1001,634],[1153,570],[609,-444],[843,-525],[1215,-456],[218,-418]])
        scene.place("杉",u,v,1.31+.41*noise(v,u),v);
      for(const [u,v] of [[48,357],[411,399],[680,311],[743,412],[1014,352],[1128,399],[252,-340],[678,-302],[790,-394],[1189,-377]])
        scene.place("生垣",u,v,1.37,heading+90);
      return {...scene,terrain:ground,name:this.name,description:this.description,hasMotion:false,
        drawEnemyFort(ctx,x,y,scale){
          const frame=ctx.fortCut?document.createElement("canvas"):canvas;
          if(ctx.fortCut){
            renderer.drawStack(frame,tower,heading,{removeBottom:Math.floor(tower.count*ctx.fortCut.progress)});
            ctx.fortCut.stamped=true;
          }
          const k=1.04*scale;
          ctx.drawImage(frame,Math.round(x-k*tower.frameHalf),Math.round(y-k*tower.floor),Math.round(k*frame.width),Math.round(k*frame.height));
        }};
    }
  },33));
})();
