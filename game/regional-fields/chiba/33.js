"use strict";

(() => {
  const {box,oval,rod}=fieldShapes,heading=battleArt.camera.heading,fortScale=1.12;
  const {noise}=createFieldTerrainGrid(),lakeCells=new WeakMap();
  const colors={grass:"#8fad72",shade:"#6f9166",hill:"#63835b",blossom:"#cba6a3",
    earth:"#9b916e",bank:"#b4aa8c",path:"#c7bd9f",road:"#b9b5a2",seam:"#999988",
    stone:"#a8a99c",bridge:"#ad9872",reed:"#9cad7e",shallows:"#789ea2",
    lake:"#517e8c",lakeDeep:"#426d7f",glint:"#92b9ae",island:"#91a46c"};
  const wet=new Set(["shallows","lake","lakeDeep","glint"]);
  function waterShape(u,v){
    const scallop=17*Math.sin(u/74)+11*Math.sin(u/137)+12*(noise(u/43,v/47)-.5);
    return ((u-665)/(540+scallop))**2+((v-598)/(242+12*Math.cos(u/85)))**2-1;
  }
  function sample(u,v){
    const n=noise(u/87,v/81),fine=noise(u/17,v/15),d=waterShape(u,v);
    let z=0,material=n>.54?"grass":"shade";
    if(v< -277){
      z=3.5*Math.min(14,Math.floor((-v-277+12*Math.sin(u/105))/28));
      material=n>.49?"hill":"shade";
      if(fine>.77)material="earth";
    }
    if(v>272){
      z=-3.5*Math.min(6,Math.floor((v-272)/23));
      material=n>.46?"grass":"bank";
    }
    if(d<.19){
      if(d<0){z=-31.5;material=d>-.11?"shallows":fine>.75?"glint":n>.51?"lake":"lakeDeep";}
      else if(d<.095){z=-21;material="reed";}
      else {z=-10.5;material="bank";}
    }
    const island=((u-507)/67)**2+((v-503)/51)**2;
    if(d<0&&island<1.3){
      z=island<.75?3.5:-7;material=island<.87?"island":"bank";
      if(island<.58&&Math.abs(u-507)<14)material="path";
    }
    // 湖の北岸の道は島の橋と旅館の門前をつなぐ。
    const shoreRoad=260+11*Math.sin(u/123);
    if(Math.abs(v-shoreRoad)<22&&d>.09){z=0;material=Math.abs(v-shoreRoad)<17?"road":"seam";}
    if(Math.abs(u-507)<13&&v>shoreRoad&&v<505){z=0;material="bridge";}
    if(Math.abs(u-930)<19&&v>38&&v<shoreRoad+7){z=0;material="path";}
    if(u> -83&&u<285&&v> -111&&v<98){z=0;material=n>.56?"road":"stone";}
    if(Math.abs(u-76)<19&&v> -3&&v<shoreRoad+7){z=0;material="path";}
    if(Math.abs(v+188)<13&&u>60&&u<1250){z=0;material="path";}
    if(Math.abs(u-285)<12&&v> -188&&v<shoreRoad){z=0;material="path";}
    if(Math.abs(u-1171)<13&&v> -188&&v<shoreRoad){z=0;material="path";}
    return {z,material};
  }
  const terrain={base:"land",color:colors.grass,floorColor:colors.road,colors,sample,features:[],
    walkableMaterials:new Set(["grass","shade","hill","blossom","earth","bank","path","road","seam","stone","bridge","reed","island"]),
    isWater:(u,v)=>wet.has(sample(u,v).material),
    build(renderer,camera){return bakeRegionalSurface(renderer,camera,this,407,22,[.7,.81,.91,1,1.08,1.17,1.27],wet,"water");}};

  // 八鶴亭の三棟は棟高を変え、中央の新館だけ三階と湖側の破風を高くする。
  function hikkakutei(){
    const p=[box(-69,-7,2,46,28,2,"ash"),box(-69,-7,17,42,25,15,"iv"),
      box(0,-7,2,42,27,2,"ash"),box(0,-7,22,39,25,20,"iv"),
      box(70,-10,2,43,23,2,"ash"),box(70,-10,17,40,20,15,"iv"),
      box(-35,-7,10,9,20,8,"wood"),box(35,-8,11,9,18,9,"wood")];
    for(const wing of [{x:-69,y:-7,eave:34,rx:50,ry:31,ridge:51},
      {x:0,y:-7,eave:44,rx:45,ry:30,ridge:66},
      {x:70,y:-10,eave:34,rx:47,ry:27,ridge:48}]){
      const {x,y,eave,rx,ry,ridge}=wing;
      p.push(box(x,y,eave,rx,ry,2,"ink"),box(x,y,eave+2,rx-2,ry-2,2,"slate"));
      for(let z=eave+4;z<ridge;z+=3.5){
        const t=(z-eave)/(ridge-eave),inset=Math.round(t*(rx-5));
        p.push(box(x,y,z,rx-inset,ry-3-t*7,1.8,z%7<3.5?"slate":"steel"));
      }
      p.push(rod(x,y-ry+3,ridge,x,y+ry-3,ridge,1.5,"ink"));
      p.push(rod(x-rx,y+ry,eave,x,y+ry,ridge,1.5,"ink"));
      p.push(rod(x,y+ry,ridge,x+rx,y+ry,eave,1.5,"ink"));
      for(const wy of [-23,-8,8])p.push(box(x-rx+5,wy,18,2,5,9,"deep"));
    }
    for(const [x,z] of [[-97,16],[-78,16],[-59,16],[-40,16],[-28,19],[-12,19],[12,19],[28,19],[43,16],[61,16],[79,16],[97,16],
      [-88,30],[-65,30],[-48,30],[-23,35],[-4,35],[18,35],[47,30],[69,30],[91,30]]){
      p.push(box(x,22,z,5,1.4,5,"deep"),box(x,23,z+5,6,1,1,"wood"));
    }
    for(const x of [-89,-66,-48,-25,-6,15,43,67,89])p.push(box(x,-36,18,4,1,8,"deep"));
    p.push(box(0,29,13,13,2,12,"wood"),box(0,31,2,16,7,2,"ash"),
      box(0,36,24,20,11,2,"ink"),box(0,37,26,18,9,2,"slate"),
      rod(-21,40,24,0,40,36,1.5,"ink"),rod(0,40,36,21,40,24,1.5,"ink"),
      box(-11,43,15,1,1,12,"iv"),box(11,43,15,1,1,12,"iv"));
    for(const x of [-109,-37,38,109])p.push(rod(x,22,2,x,22,32,1.5,"wood"));
    return p;
  }
  const fort=hikkakutei();
  const ancientCherry=[rod(-2,0,0,-7,0,43,4,"wood"),rod(-6,0,27,-33,5,53,2,"wood"),
    rod(-6,0,31,30,-4,57,2,"wood"),oval(-38,7,54,28,22,15,"pink"),
    oval(27,-5,62,29,23,14,"iv"),oval(0,8,72,24,17,12,"pink")];
  const leaningCherry=[rod(0,0,0,8,0,35,3,"wood"),rod(7,0,29,-22,7,42,2,"wood"),
    rod(8,0,27,38,-6,43,2,"wood"),oval(-25,7,44,24,20,14,"iv"),
    oval(37,-5,47,25,17,12,"pink"),oval(7,9,57,19,17,9,"apr")];
  const weepingCherry=[rod(0,0,0,0,0,56,3,"wood"),rod(0,0,49,-26,8,69,2,"wood"),
    rod(0,0,49,24,-8,68,2,"wood"),oval(0,0,71,24,20,12,"pink"),
    oval(-27,9,61,16,12,12,"iv"),oval(24,-8,60,17,13,11,"apr"),
    rod(-28,10,57,-33,10,22,1,"pink"),rod(25,-8,58,28,-8,27,1,"iv")];
  const hillsideGrove=[rod(-19,2,0,-22,2,41,3,"wood"),rod(19,-8,0,23,-9,31,2.5,"wood"),
    oval(-24,1,47,22,17,14,"moss"),oval(20,-9,37,17,14,12,"lime"),
    oval(-1,7,40,18,14,13,"moss")];
  const bentPine=[rod(0,0,0,3,0,43,3,"wood"),rod(4,0,32,-28,4,50,2,"wood"),
    oval(-30,6,53,24,13,9,"moss"),oval(15,-6,48,18,11,8,"lime")];
  const bentenShrine=[box(0,-4,2,19,16,2,"ash"),box(0,-4,15,16,13,13,"red"),
    box(0,-4,29,22,19,3,"ink"),box(0,-4,33,14,11,2,"slate"),
    rod(-23,14,29,0,14,41,1.5,"ink"),rod(0,14,41,23,14,29,1.5,"ink"),
    box(0,13,13,6,2,9,"deep"),box(0,18,3,9,6,1,"ash")];
  const lakesideBench=[box(0,0,7,18,5,2,"wood"),box(0,-5,15,19,2,7,"wood"),
    rod(-15,-3,0,-15,-3,9,1.5,"steel"),rod(15,-3,0,15,-3,9,1.5,"steel")];
  const stoneLantern=[box(0,0,2,8,8,2,"ash"),rod(0,0,2,0,0,22,3,"ash"),
    box(0,0,25,9,9,3,"ash"),box(0,0,29,12,12,2,"slate"),
    box(0,9,25,3,1,3,"gold")];
  registerRegionalField(withJapanFortEntrance({country:"chiba",id:33,key:"togane",place:"東金市",
    name:"八鶴湖の桜と八鶴亭",site:"東金市東金・八鶴湖畔",
    landmark:"弁天島、湖畔の桜、入母屋屋根が連なる八鶴亭",
    description:"八鶴湖のほとりには桜が続き、湖の南には小さな弁天島があります。岸の道から望む八鶴亭は、屋根の高さが違う三棟がつながる木造の建物です。",
    sources:[["東金市｜八鶴湖と弁天島・八鶴亭","https://www.city.togane.chiba.jp/0000001287.html"],
      ["東金市｜八鶴亭の棟構成と屋根・湖畔の立地","https://www.city.togane.chiba.jp/0000004554.html"],
      ["東金市｜八鶴湖周辺ウォーキングマップ","https://www.city.togane.chiba.jp/cmsfiles/contents/0000005/5783/touristmap.pdf#page=1"],
      ["千葉県｜桜の湖岸と周辺の歩く道","https://www.pref.chiba.lg.jp/shizen/choubou/fureai/michi-08.html"]],
    terrain,fort,fortScale,
    build(art,{renderer,model,sceneryFrame}){
      const ground=terrain.build(renderer,art.camera),scene=createFieldScenery(ground,sceneryFrame,colors.grass,art.camera.pitch);
      const volume=renderer.sculpt(fort.join(";"),1,1,{radius:136,height:76}),sprite=document.createElement("canvas");
      renderer.drawStack(sprite,volume,heading);
      for(const [name,shape] of [["湖畔の古桜",ancientCherry],["岸へ傾く桜",leaningCherry],
        ["しだれ桜",weepingCherry],["段丘の雑木",hillsideGrove],["段丘の松",bentPine],
        ["弁天島の社",bentenShrine],["湖畔の腰掛",lakesideBench],["石灯籠",stoneLantern]])model(name,shape);
      const put=(name,u,v,s=1,a=heading)=>scene.place(name,u,v,s,a);
      put("弁天島の社",539,503,1.18,heading+180);
      put("湖畔の古桜",166,356,.84,heading+20);
      put("岸へ傾く桜",343,351,.83,heading-15);
      put("しだれ桜",684,330,.71,heading+11);
      put("湖畔の古桜",1144,309,1.17,heading-18);
      put("岸へ傾く桜",1270,372,1.03,heading+13);
      put("湖畔の腰掛",218,251,1.11,heading+90);
      put("石灯籠",468,309,1.12,heading);
      put("石灯籠",550,311,1.03,heading);
      put("段丘の雑木",142,-445,1.48,heading+13);
      put("段丘の松",367,-463,1.31,heading-8);
      put("段丘の雑木",612,-468,1.41,heading-23);
      put("段丘の松",782,-514,1.55,heading+17);
      put("段丘の雑木",1125,-466,1.34,heading+7);
      return {...scene,terrain:ground,name:this.name,description:this.description,hasMotion:true,
        drawEnemyFort(ctx,x,y,scale){
          const size=scale*fortScale,frame=ctx.fortCut?document.createElement("canvas"):sprite;
          if(ctx.fortCut){
            renderer.drawStack(frame,volume,heading,{removeBottom:Math.floor(volume.count*ctx.fortCut.progress)});
            ctx.fortCut.stamped=true;
          }
          ctx.drawImage(frame,Math.round(x-volume.frameHalf*size),Math.round(y-volume.floor*size),
            Math.round(frame.width*size),Math.round(frame.height*size));
        },
        paintMotion(ctx,view,time){
          if(time==null)return;
          const mask=ground.waterMask(ctx,view),dot=fieldSeaPixel(view,mask);
          if(!lakeCells.has(view)){
            const cells=[],step=3.5*view.scale;
            for(let row=0;row*step<view.height;row++)for(let col=0;col*step<view.width;col++){
              const x=(Math.round(col*step)+Math.round((col+1)*step))>>1;
              const y=(Math.round(row*step)+Math.round((row+1)*step))>>1;
              if(mask[y*view.width+x])cells.push([x,y]);
            }
            lakeCells.set(view,{cells,step});
          }
          const {cells,step}=lakeCells.get(view);
          ctx.save();ctx.fillStyle="#d5e9d5";ctx.globalAlpha=.51;
          for(const [x,y] of cells){
            const drift=(x*.082+y*.097-time*2.3)+Math.sin(y/47)*.8;
            const echo=Math.sin(drift)+.25*Math.sin(x*.17-y*.063+time*1.4);
            if(echo>.76&&Math.cos(x*.093-y*.054+time*.35)>.1)dot(ctx,x,y);
          }
          ctx.fillStyle="#f6dfdc";ctx.globalAlpha=.7;
          for(const [x,y] of cells){
            const ripple=Math.hypot(x-view.width*.4,(y-view.height*.72)*1.7);
            const radius=22+(time*16)%95;
            if(Math.abs(ripple-radius)<step*.7&&Math.sin(x*.12+y*.08)>.35)dot(ctx,x,y);
          }
          ctx.restore();
        }};
    }},48*fortScale));
})();
