"use strict";

(() => {
  const {box,oval,rod}=fieldShapes,heading=battleArt.camera.heading,fortScale=1;
  const {noise}=createFieldTerrainGrid(),surfCells=new WeakMap();
  const colors={sand:"#d8c696",dry:"#c9b987",dune:"#b6ad79",grass:"#9aab70",
    pine:"#678662",shadow:"#668073",shell:"#e6d5a9",path:"#c4b99c",
    apron:"#bcb8a5",seam:"#9da39a",walk:"#c7c5b4",berm:"#a99d80",
    wetSand:"#c2b49a",foam:"#abd2cd",shoal:"#79afb5",sea:"#478b9e",
    deep:"#39798e",crest:"#9bc5c3"};
  const wet=new Set(["foam","shoal","sea","deep","crest"]);
  function shore(u,v){
    const broad=30*Math.sin(u/170)+14*Math.sin(u/69+1.4);
    const teeth=9*(noise(u/37,v/53)-.5);
    return 359+broad+teeth;
  }
  function sample(u,v){
    const n=noise(u/87,v/76),grain=noise(u/18,v/19),edge=shore(u,v),toSea=v-edge;
    let z=0,material=n>.56?"sand":"dry";
    if(v< -245){
      const dune=-v-245+21*Math.cos(u/104)+13*(n-.5);
      z=3.5*Math.min(11,Math.floor(Math.max(0,dune)/28));
      material=grain>.68?"grass":n>.42?"dune":"pine";
    }
    if(v>142){
      z=-3.5*Math.min(5,Math.floor((v-142)/44));
      material=grain>.78?"shell":n>.5?"sand":"dry";
    }
    if(toSea> -48&&toSea<=0){material=toSea> -19?"wetSand":"sand";z=-17.5;}
    if(toSea>0){
      z=-35;
      material=toSea<28?"foam":toSea<86?"shoal":
        Math.sin((v+14*Math.sin(u/91))/33)+n>.79?"crest":toSea>235?"deep":"sea";
    }
    // 砂丘の裏の海岸道、展望塔の円形基壇、浜へ下りる二つの通路。
    const coastRoad=-189+8*Math.cos(u/207);
    if(Math.abs(v-coastRoad)<22){z=0;material=Math.abs(v-coastRoad)<16?"walk":"seam";}
    if(u> -79&&u<252&&v> -91&&v<97){
      const court=Math.hypot((u-76)/1.24,v);
      if(court<119){z=0;material=court>108?"seam":"apron";}
    }
    if(Math.abs(u-76)<20&&v>16&&v<edge-42){z=0;material="path";}
    if(Math.abs(u-924)<20&&v>coastRoad&&v<edge-42){z=0;material="path";}
    if(Math.abs(u-303)<15&&v>coastRoad&&v<edge-53){z=0;material="path";}
    if(Math.abs(u-1194)<17&&v>coastRoad&&v<165){z=0;material="path";}
    if(u>142&&u<655&&v< -271&&v> -385){z=0;material=(Math.floor(u/83)+Math.floor(v/64))%2?"apron":"seam";}
    if(Math.abs(u-465)<15&&v<coastRoad&&v> -318){z=0;material="path";}
    return {z,material};
  }
  const terrain={base:"land",color:colors.sand,floorColor:colors.apron,colors,sample,features:[],
    walkableMaterials:new Set(["sand","dry","dune","grass","pine","shadow","shell","path","apron","seam","walk","berm","wetSand"]),
    isWater:(u,v)=>wet.has(sample(u,v).material),
    build(renderer,camera){return bakeRegionalSurface(renderer,camera,this,408,22,[.72,.82,.92,1,1.08,1.18,1.27],wet,"water");}};

  // 巻貝をイメージした白い塔。外階段が円形デッキへ上がり、頂部は透けた円錐の骨組み。
  function beachTower(){
    const p=[oval(0,0,2,40,40,2,"ink"),oval(0,0,5,37,37,2,"ash"),
      rod(0,0,5,0,0,102,3,"iv"),oval(0,0,60,32,32,3,"ash"),
      oval(0,0,64,34,34,2,"iv")];
    const stair=[];
    for(let k=0;k<30;k++){
      const a=Math.PI/2+k*Math.PI*4.25/29,cz=7+k*1.75;
      const x=26*Math.cos(a),y=26*Math.sin(a);
      stair.push([x,y,cz]);
      p.push(oval(x,y,cz,9,5,1.2,"iv"));
      if(k%3===0)p.push(rod(x*1.23,y*1.23,cz,x*1.23,y*1.23,cz+9,1,"steel"));
    }
    for(let k=0;k<29;k++){
      const [x,y,z]=stair[k],[nx,ny,nz]=stair[k+1];
      p.push(rod(x*1.23,y*1.23,z+9,nx*1.23,ny*1.23,nz+9,1,"iv"));
    }
    for(let k=0;k<16;k++){
      const a=k*Math.PI/8,b=(k+1)*Math.PI/8;
      const x=34*Math.cos(a),y=34*Math.sin(a),xx=34*Math.cos(b),yy=34*Math.sin(b);
      p.push(rod(x,y,66,xx,yy,66,1.4,"ink"),rod(x,y,74,xx,yy,74,1.2,"iv"));
      if(k%2===0)p.push(rod(x,y,66,x,y,74,1.1,"iv"));
    }
    for(let k=0;k<12;k++){
      const a=k*Math.PI/6,b=(k+1)*Math.PI/6;
      const x=31*Math.cos(a),y=31*Math.sin(a),xx=31*Math.cos(b),yy=31*Math.sin(b);
      p.push(rod(x,y,74,xx,yy,74,1.2,"steel"));
      p.push(rod(x,y,74,0,0,105,1.4,"iv"));
    }
    p.push(oval(0,0,105,3,3,2,"steel"),
      box(0,34,3,11,7,2,"ash"),box(0,38,6,8,5,1,"iv"));
    return p;
  }
  const fort=beachTower();
  const lookout=[box(0,0,3,26,17,3,"ash"),rod(-20,-11,3,-20,-11,31,2,"steel"),
    rod(20,-11,3,20,-11,31,2,"steel"),rod(-20,11,3,-20,11,31,2,"steel"),
    rod(20,11,3,20,11,31,2,"steel"),box(0,0,34,31,20,3,"ink"),
    box(0,0,38,29,18,2,"ash"),box(0,16,47,30,3,8,"sea"),
    box(-26,0,46,3,18,9,"sea"),box(26,0,46,3,18,9,"sea"),
    box(0,0,57,32,22,3,"slate"),box(0,21,32,8,4,2,"ash"),
    rod(0,22,35,0,22,56,1.5,"iv"),
    rod(-7,-21,0,-7,-21,33,1.2,"iv"),rod(7,-21,0,7,-21,33,1.2,"iv")];
  for(const z of [5,11,17,23,29])lookout.push(rod(-7,-21,z,7,-21,z,1,"iv"));
  const beachShop=[box(0,0,2,40,24,2,"ash"),box(0,0,18,38,22,16,"iv"),
    box(0,0,37,43,26,2,"slate"),box(0,0,40,34,19,2,"steel"),
    box(0,24,19,11,2,14,"deep"),box(0,30,30,44,7,2,"gold"),
    box(-28,26,20,7,1,9,"sea"),box(28,26,20,7,1,9,"sea"),
    box(0,-23,19,7,1,9,"sea"),box(-39,0,19,1,7,8,"sea"),
    box(39,0,19,1,7,8,"sea"),box(0,32,3,16,8,2,"tan")];
  const dunePine=[rod(0,0,0,4,0,31,3,"wood"),rod(3,0,21,-27,7,37,2,"wood"),
    rod(4,0,22,29,-5,34,2,"wood"),oval(-29,7,41,21,12,8,"moss"),
    oval(27,-5,38,23,11,9,"lime"),oval(4,3,47,18,10,8,"moss")];
  const shorePine=[rod(0,0,0,-5,0,39,3.3,"wood"),rod(-4,0,29,24,-6,45,2,"wood"),
    oval(-24,5,42,17,11,7,"moss"),oval(26,-7,50,25,12,8,"moss"),
    oval(2,5,53,15,11,7,"lime")];
  const beachGrass=[oval(-19,0,2,20,10,2,"tan"),oval(16,4,2,17,11,2,"ash"),
    rod(-27,2,0,-32,2,17,1,"moss"),rod(-18,-5,0,-14,-5,21,1,"lime"),
    rod(-7,5,0,-5,5,13,1,"moss"),rod(11,-7,0,15,-7,18,1,"lime"),
    rod(26,4,0,30,4,14,1,"moss")];
  const driftwood=[rod(-33,0,3,26,4,3,3,"wood"),rod(-14,0,3,-21,12,10,1.5,"wood"),
    rod(12,3,3,16,-10,11,1.3,"wood")];
  const directionalSign=[rod(0,0,0,0,0,32,2,"steel"),box(0,0,34,24,4,5,"iv"),
    box(0,5,34,21,1,2,"sea"),box(0,0,2,8,8,2,"ash")];
  const lowFence=[rod(-32,0,0,-32,0,16,1.8,"wood"),rod(32,0,0,32,0,16,1.8,"wood"),
    rod(-32,0,12,32,0,12,1,"wood"),rod(-32,0,6,32,0,6,1,"wood")];
  registerRegionalField(withJapanFortEntrance({country:"chiba",id:34,key:"kujukuri",place:"九十九里町",
    name:"不動堂海岸と九十九里ビーチタワー",site:"九十九里町不動堂・不動堂海岸",
    landmark:"巻貝をかたどった白い螺旋階段の展望塔、広い砂浜と遠浅の海",
    description:"不動堂海岸の白いビーチタワーは、巻貝を思わせる螺旋階段を上る展望塔です。塔の先には広い砂浜が続き、浅い海に波が幾筋も寄せます。",
    sources:[["九十九里町観光協会｜巻貝形のビーチタワーと所在地","https://99kankou.com/spot/225/"],
      ["九十九里町｜ビーチタワーと海岸の観光案内","https://www.town.kujukuri.chiba.jp/cmsfiles/contents/0000008/8440/JP.pdf#page=2"],
      ["千葉県｜不動堂海岸の海浜とビーチタワーの外観","https://www.pref.chiba.lg.jp/kansei/eikyouhyouka/iinkai/documents/r071017-shiryou2-2.pdf#page=49"],
      ["千葉県｜九十九里海岸の地形と砂浜・防風林","https://www.pref.chiba.lg.jp/tokei/toshikeikaku/documents/keikaku-kujukuri02.pdf#page=48"]],
    terrain,fort,fortScale,
    build(art,{renderer,model,sceneryFrame}){
      const ground=terrain.build(renderer,art.camera),scene=createFieldScenery(ground,sceneryFrame,colors.sand,art.camera.pitch);
      const volume=renderer.sculpt(fort.join(";"),1,1,{radius:49,height:110}),sprite=document.createElement("canvas");
      renderer.drawStack(sprite,volume,heading);
      for(const [name,shape] of [["海辺の監視所",lookout],["浜茶屋",beachShop],
        ["砂丘の松",dunePine],["海風に傾く松",shorePine],["砂丘草",beachGrass],
        ["流木",driftwood],["海岸案内",directionalSign],["砂丘の木柵",lowFence]])model(name,shape);
      const put=(name,u,v,s=1,a=heading)=>scene.place(name,u,v,s,a);
      put("浜茶屋",403,-361,1.2,heading);
      put("海辺の監視所",1194,210,1.19,heading-8);
      put("海岸案内",310,-300,1.24,heading+12);
      put("砂丘の松",93,-470,1.2,heading-11);
      put("海風に傾く松",244,-489,1.37,heading+7);
      put("砂丘の松",714,-473,1.25,heading+19);
      put("海風に傾く松",1087,-485,1.29,heading-18);
      put("砂丘の松",1290,-461,1.11,heading+29);
      put("砂丘草",180,275,1.08,heading+31);
      put("砂丘草",522,297,.89,heading-9);
      put("砂丘草",716,278,.88,heading+12);
      put("砂丘草",1042,280,.94,heading-25);
      put("砂丘草",1332,273,1.06,heading+14);
      put("流木",617,252,1.09,heading+58);
      put("砂丘の木柵",177,-327,1.05,heading+90);
      put("砂丘の木柵",711,-331,1.14,heading+90);
      put("砂丘の木柵",1143,-335,1.01,heading+90);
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
          if(!surfCells.has(view)){
            const cells=[],step=3.5*view.scale;
            for(let row=0;row*step<view.height;row++)for(let col=0;col*step<view.width;col++){
              const x=(Math.round(col*step)+Math.round((col+1)*step))>>1;
              const y=(Math.round(row*step)+Math.round((row+1)*step))>>1;
              if(mask[y*view.width+x])cells.push([x,y]);
            }
            surfCells.set(view,cells);
          }
          const cells=surfCells.get(view);
          ctx.save();ctx.fillStyle="#e4eee1";
          for(const [x,y] of cells){
            const shoreLine=x*.087+y*.12-time*2.75;
            const length=Math.sin(x*.025+y*.011+time*.42);
            ctx.globalAlpha=.53+.18*length;
            if(Math.sin(shoreLine+1.2*Math.sin(x*.019))>.78&&length>-.55)dot(ctx,x,y);
          }
          ctx.fillStyle="#bedbd3";ctx.globalAlpha=.42;
          for(const [x,y] of cells){
            const shallow=x*.069+y*.1-time*1.8;
            if(Math.sin(shallow)>.89&&Math.cos(x*.038-y*.06)>.33)dot(ctx,x,y);
          }
          ctx.restore();
        }};
    }},49*fortScale));
})();
