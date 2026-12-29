"use strict";

(() => {
  const {box,oval,rod,taper}=fieldShapes;
  const heading=battleArt.camera.heading,fortScale=1.19;

  // 花畑に向く風車の扉と、白い四枚羽根を一つの立体にまとめる。
  function akebonoWindmill(){
    const p=[oval(0,-4,2,23,21,2,"ash"),taper(0,-4,4,6,21,21,1,"clay"),
      taper(0,-4,10,41,22,13,1,"wood"),
      oval(0,-4,50,15,14,2,"deep"),oval(0,-4,54,17,15,5,"iv"),
      oval(0,-5,58,12,11,3,"iv"),box(0,16,12,6,2,9,"deep"),
      box(0,20,4,9,6,1,"tan"),box(0,16,11,1,1,7,"tea")];
    for(const x of [-11,11])p.push(box(x,10,31,3,1,4,"iv"),box(x,-18,22,3,1,4,"deep"));
    for(const z of [23,38]){
      const side=z===23?19:16;
      for(const d of [-1,1])p.push(box(d*side,-4,z,1,3,4,"iv"),box(d*(side+1),-4,z,1,2,3,"deep"));
    }
    // 屋根の鼻先が軸受け。回転面は下ほど手前に出て、裾広がりの塔と離れる。
    // 塔の扉は進軍路に向けたまま、風を受ける頭部だけを振る。
    const yaw=35*Math.PI/180,c=Math.cos(yaw),s=Math.sin(yaw);
    const head=(x,y,z)=>[Math.round(x*c-y*s),Math.round(x*s+y*c)-4,z];
    const hub=head(0,19,55);
    p.push(rod(...head(0,12,54),...hub,2.7,"wood"),oval(...hub,3.5,3,3.5,"red"));
    for(const [dx,dz] of [[.76,.65],[-.65,.76],[-.76,-.65],[.65,-.76]]){
      const point=(r,w)=>{
        const z=r*dz+w*dx;
        return head(r*dx-w*dz,19-z*.20,55+Math.round(z));
      };
      const spar=(a,b,thickness,color)=>p.push(rod(...a,...b,thickness,color));
      spar(point(2,0),point(39,0),1.7,"moss");
      spar(point(10,6),point(39,6),1.1,"iv");
      for(let r=11;r<=39;r+=4)spar(point(r,0),point(r,6),.94,"iv");
    }
    return p;
  }

  const colors={lawn:"#92ad6d",leaf:"#a4bc70",path:"#c4b393",edge:"#aa9d7e",bed:"#745f50",
    red:"#e46b56",yellow:"#edce60",pink:"#e38e9a",plum:"#a886ba",hill:"#79975c",crest:"#6a8953",
    bank:"#7e966d",shore:"#b5ad83",pond:"#4f8b8b",glint:"#79aaa0",lily:"#72916a",stone:"#aaab9b",
    bridge:"#9d8360",bud:"#eecbb1"};
  const wet=new Set(["pond","glint"]),{noise,hash}=createFieldTerrainGrid();
  function sample(u,v){
    const broad=noise(u/135,v/115),fine=noise(u/20,v/19);
    const waterEdge=-375+18*Math.sin(u/101)+11*Math.cos(u/51)+14*(broad-.5);
    if(u>115&&u<940&&v<waterEdge)return {z:-24.5,material:fine>.71?"glint":"pond"};
    const inlet=Math.abs(u-382-3*Math.sin(v/19))<16&&v< -273&&v>waterEdge;
    const crossing=Math.abs(u-382)<45&&Math.abs(v+321)<11;
    if(inlet&&!crossing)return {z:-24.5,material:fine>.65?"glint":"pond"};
    let z=0,material=broad>.53?"leaf":"lawn";
    if(v< -230){
      z=-3.5*Math.min(5,Math.floor((-v-230)/30));
      material=v<waterEdge+22?"shore":fine>.62?"bank":"hill";
    }
    if(v>237){
      z=3.5*Math.min(8,Math.floor((v-237)/30));
      material=v>499?"crest":"hill";
      const lane=Math.floor((v-272+9*Math.sin(u/77))/39);
      const furrow=((v-272+9*Math.sin(u/77))%39+39)%39;
      if(v<482&&u>135&&u<1160){
        const head=hash(Math.floor(u/10),Math.floor(v/9));
        material=furrow<7?"bed":head>.93?"bud":lane%4===0?"red":lane%4===1?"yellow":lane%4===2?"pink":"plum";
        if(furrow>=7)z+=3.5*(head>.69?3:head>.4?2:1);
      }
    }
    const center=13*Math.sin(u/168)+4*Math.sin(u/42);
    const d=Math.abs(v-center);
    if(d<34)material=d<29?"path":"edge";
    if(u>364&&u<391&&v< -32&&v>waterEdge+24)material=v< -297?"stone":"path";
    if(crossing){z=-10.5;material="bridge";}
    if(v>234&&v<260&&u>135&&u<1160)material="edge";
    if([312,790,1157].some(x=>Math.abs(u-x)<13)&&v>44&&v<557){
      z=v>237?3.5*Math.min(8,Math.floor((v-237)/30)):0;
      material="path";
    }
    if([[312,543,58],[790,535,52],[1157,534,46]].some(([x,y,r])=>Math.hypot(u-x,v-y)<r)){
      z=28;material="stone";
    }
    if(Math.hypot((u-75)/1.4,v/1.1)<68)material="stone";
    return {z,material};
  }
  const terrain={base:"land",color:colors.lawn,colors,sample,features:[],
    walkableMaterials:new Set(["lawn","leaf","path","edge","stone"]),
    isWater:(u,v)=>wet.has(sample(u,v).material),
    build(renderer,camera){return bakeRegionalSurface(renderer,camera,this,396,20,[.72,.84,.93,1,1.07,1.15,1.22],wet,"pond");}};
  const fort=akebonoWindmill(),waveCells=new WeakMap();
  registerRegionalField(withJapanFortEntrance({country:"chiba",id:11,key:"kashiwa",place:"柏市",
    name:"あけぼの山の風車と花畑",site:"柏市布施・あけぼの山農業公園の風車前花畑",
    landmark:"茶色い塔と白い四枚羽根を持つあけぼの山農業公園の風車",
    description:"茶色の風車の前に、春の花畑が広がります。畝の間の園路を歩くと、ハス池を渡る木橋や温室が見えます。",
    sources:[
      ["公園へ行こう！｜風車を一周した側面写真と羽根の傾き","https://www.go2park.net/photo/akebonoyama_windmill.html"],
      ["柏市｜あけぼの山農業公園の風車・花畑と桜山","https://www.city.kashiwa.lg.jp/facilities/park/akebonoyama-nogyo.html"],
      ["柏市｜風車・花畑・本館の位置図","https://www.city.kashiwa.lg.jp/documents/26142/noyotiku.pdf"],
      ["広報かしわ｜風車前の花とハス池の橋","https://www.city.kashiwa.lg.jp/documents/37745/kohokashiwa_202305_2.pdf"],
      ["公園施設案内｜園内の温室と花畑","https://akebonoyama-nougyoukouen.jp/spot/"],
      ["現地訪問記｜停止中の風車の羽根固定","https://reywa.weblog.to/archives/1695520.html"]],
    terrain,fort,fortScale,
    build(art,{renderer,model,sceneryFrame}){
      const ground=terrain.build(renderer,art.camera),scene=createFieldScenery(ground,sceneryFrame,terrain.color,art.camera.pitch);
      const windmillVolume=renderer.sculpt(fort.join(";"),1,1,{radius:52,height:96});
      const windmillSprite=document.createElement("canvas");
      renderer.drawStack(windmillSprite,windmillVolume,heading);
      model("展示温室",[box(0,-5,3,32,19,3,"ash"),box(0,-5,14,29,17,11,"sky"),
        box(0,-5,24,32,19,1,"steel"),box(0,-5,29,18,11,1,"ice"),
        rod(-32,-5,25,0,-5,33,1.2,"steel"),rod(0,-5,33,32,-5,25,1.2,"steel"),
        box(0,14,12,6,1,9,"deep"),box(-23,15,15,4,1,7,"ice"),box(23,15,15,4,1,7,"ice"),
        box(-25,-24,14,4,1,7,"ice"),box(0,-24,14,4,1,7,"ice"),box(25,-24,14,4,1,7,"ice")]);
      model("水辺の木橋",[box(0,0,2,30,7,2,"tea"),rod(-29,-7,0,-29,-7,12,1.5,"wood"),
        rod(29,-7,0,29,-7,12,1.5,"wood"),rod(-29,-7,12,29,-7,12,1.3,"wood"),
        box(0,0,4,27,1,1,"tan")]);
      model("屋根付き休憩所",[box(0,0,2,23,15,2,"tan"),box(0,0,24,26,18,2,"slate"),
        box(0,0,27,17,10,2,"deep"),box(0,-10,13,20,3,3,"tea"),
        rod(-20,-13,2,-20,-13,23,1.5,"wood"),rod(20,-13,2,20,-13,23,1.5,"wood"),
        rod(-20,13,2,-20,13,23,1.5,"wood"),rod(20,13,2,20,13,23,1.5,"wood")]);
      model("畑の案内板",[rod(0,0,0,0,0,26,1.8,"wood"),box(0,0,27,17,2,8,"tea"),
        box(0,3,27,13,1,5,"iv"),box(-7,4,28,2,1,1,"moss"),box(5,4,27,5,1,1,"gold")]);
      model("桜山の木",[rod(0,0,0,-2,0,29,3,"wood"),rod(-2,0,20,-18,2,31,1.8,"wood"),
        oval(-16,3,34,13,13,10,"pink"),oval(14,-6,36,15,12,11,"apr"),oval(0,4,44,14,13,7,"iv")]);
      model("池畔の柳",[rod(0,0,0,2,0,32,2.5,"wood"),rod(1,0,25,-18,-1,37,1.3,"wood"),
        oval(-14,-2,28,8,11,16,"lime"),oval(11,3,32,11,9,19,"moss"),oval(1,1,43,12,10,6,"lime")]);
      model("花畑の東屋",[box(0,0,2,14,13,2,"ash"),box(0,0,19,17,16,2,"tea"),
        box(0,0,23,11,10,2,"slate"),rod(-12,-10,2,-12,-10,18,1.4,"wood"),
        rod(12,10,2,12,10,18,1.4,"wood"),box(0,-13,7,10,2,2,"tan")]);
      model("赤い花列",[rod(-25,-4,0,-25,-4,13,1,"moss"),oval(-25,-4,14,3,3,3,"red"),
        rod(-15,3,0,-17,4,17,1,"lime"),oval(-17,4,18,3,3,4,"red"),
        rod(-4,-7,0,-4,-8,11,1,"moss"),oval(-4,-8,12,4,3,3,"apr"),
        rod(7,4,0,7,5,15,1,"lime"),oval(7,5,16,3,3,4,"red"),
        rod(18,-3,0,20,-3,13,1,"moss"),oval(20,-3,14,4,3,3,"red"),
        rod(27,6,0,28,6,18,1,"lime"),oval(28,6,19,3,3,3,"apr")]);
      model("黄色い花列",[rod(-29,5,0,-29,5,15,1,"moss"),oval(-29,5,16,3,3,3,"sun"),
        rod(-18,-5,0,-17,-5,12,1,"lime"),oval(-17,-5,13,4,3,3,"gold"),
        rod(-7,4,0,-7,4,19,1,"moss"),oval(-7,4,20,3,3,3,"sun"),
        rod(4,-7,0,4,-7,14,1,"lime"),oval(4,-7,15,4,3,4,"gold"),
        rod(15,6,0,16,6,13,1,"moss"),oval(16,6,14,3,3,3,"sun"),
        rod(27,-2,0,27,-2,18,1,"lime"),oval(27,-2,19,4,3,3,"gold")]);
      model("桃色の花列",[rod(-28,-6,0,-28,-6,17,1,"moss"),oval(-28,-6,18,3,4,3,"pink"),
        rod(-16,6,0,-16,6,13,1,"lime"),oval(-16,6,14,4,3,3,"apr"),
        rod(-5,-3,0,-6,-3,15,1,"moss"),oval(-6,-3,16,3,3,3,"pink"),
        rod(7,7,0,7,7,20,1,"lime"),oval(7,7,21,4,3,3,"iv"),
        rod(19,-5,0,19,-5,14,1,"moss"),oval(19,-5,15,3,4,3,"apr"),
        rod(29,3,0,29,3,17,1,"lime"),oval(29,3,18,3,3,3,"pink")]);
      model("白と淡紅の花列",[rod(-27,4,0,-27,4,14,1,"lime"),oval(-27,4,15,4,3,3,"iv"),
        rod(-19,-8,0,-18,-8,18,1,"moss"),oval(-18,-8,19,3,3,3,"pink"),
        rod(-7,5,0,-7,5,16,1,"lime"),oval(-7,5,17,4,3,3,"iv"),
        rod(5,-5,0,5,-5,11,1,"moss"),oval(5,-5,12,3,3,3,"apr"),
        rod(16,4,0,16,4,19,1,"lime"),oval(16,4,20,4,3,3,"iv"),
        rod(29,-6,0,29,-6,15,1,"moss"),oval(29,-6,16,3,3,3,"pink")]);
      model("遅咲きの花列",[rod(-25,-5,0,-26,-5,10,1,"moss"),oval(-26,-5,11,3,3,3,"gold"),
        rod(-14,3,0,-14,4,15,1,"lime"),oval(-14,4,16,4,3,3,"apr"),
        rod(-3,-7,0,-3,-7,18,1,"moss"),oval(-3,-7,19,3,4,3,"pink"),
        rod(8,5,0,8,5,13,1,"lime"),oval(8,5,14,4,3,3,"sun"),
        rod(21,-4,0,21,-4,16,1,"moss"),oval(21,-4,17,3,3,4,"apr")]);
      model("手前の花列",[rod(-30,2,0,-30,2,17,1,"lime"),oval(-30,2,18,4,4,3,"red"),
        rod(-18,-7,0,-18,-7,20,1,"moss"),oval(-18,-7,21,3,4,4,"red"),
        rod(-6,6,0,-7,6,15,1,"lime"),oval(-7,6,16,4,3,3,"apr"),
        rod(5,-3,0,5,-3,19,1,"moss"),oval(5,-3,20,4,3,4,"red"),
        rod(17,7,0,18,7,14,1,"lime"),oval(18,7,15,3,3,3,"pink"),
        rod(31,-6,0,31,-6,18,1,"moss"),oval(31,-6,19,4,4,3,"red")]);
      scene.place("展示温室",312,543,1.1,heading+90);
      scene.place("水辺の木橋",382,-321,1.25,heading+90);
      scene.place("屋根付き休憩所",790,535,1.12,heading-70);
      scene.place("畑の案内板",1013,259,1,heading);
      scene.place("桜山の木",1105,532,1.2,heading+24);
      scene.place("池畔の柳",676,-286,1.18,heading-29);
      scene.place("花畑の東屋",1157,534,1.05,heading+90);
      scene.place("赤い花列",207,301,1.13,heading+90);
      scene.place("黄色い花列",450,335,1.09,heading+90);
      scene.place("桃色の花列",572,395,1.19,heading+90);
      scene.place("白と淡紅の花列",671,447,1.08,heading+90);
      scene.place("遅咲きの花列",910,323,1.18,heading+90);
      scene.place("手前の花列",1045,411,1.16,heading+90);
      return {...scene,terrain:ground,name:this.name,description:this.description,hasMotion:true,
        drawEnemyFort(ctx,x,y,scale){
          const size=scale*fortScale,frame=ctx.fortCut?document.createElement("canvas"):windmillSprite;
          if(ctx.fortCut){
            renderer.drawStack(frame,windmillVolume,heading,{removeBottom:Math.floor(windmillVolume.count*ctx.fortCut.progress)});
            ctx.fortCut.stamped=true;
          }
          ctx.drawImage(frame,Math.round(x-windmillVolume.frameHalf*size),Math.round(y-windmillVolume.floor*size),
            Math.round(frame.width*size),Math.round(frame.height*size));
        },
        paintMotion(ctx,view,t){
          if(t==null)return;
          const mask=ground.waterMask(ctx,view),dot=fieldSeaPixel(view,mask);
          if(!waveCells.has(view)){
            const cells=[],step=3.5*view.scale;
            const waterAt=(x,y)=>x<0||x>=view.width||y<0||y>=view.height||!!mask[y*view.width+x];
            for(let row=0;row*step<view.height;row++)for(let col=0;col*step<view.width;col++){
              const x=(Math.round(col*step)+Math.round((col+1)*step))>>1;
              const y=(Math.round(row*step)+Math.round((row+1)*step))>>1;
              if(mask[y*view.width+x]){
                let shore=7;
                for(let k=1;k<=6;k++){
                  const d=Math.round(k*step);
                  if(!waterAt(x-d,y)||!waterAt(x+d,y)||!waterAt(x,y-d)||!waterAt(x,y+d)){
                    shore=k;break;
                  }
                }
                cells.push([x,y,shore]);
              }
            }
            waveCells.set(view,cells);
          }
          ctx.save();ctx.fillStyle="rgba(232,250,226,.39)";
          for(const [x,y] of waveCells.get(view)){
            const wind=y*.083-x*.008-t*2.6+Math.sin(x*.035)*.25;
            if(Math.sin(wind)>.93&&Math.sin(x*.095+y*.021-t*.14)>-.35&&
              Math.sin(x*.013-t*1.2)>-.65)dot(ctx,x,y);
          }
          ctx.fillStyle="rgba(226,248,224,.43)";
          for(const [x,y,shore] of waveCells.get(view)){
            if(shore>5)continue;
            const ripple=x*.119+y*.069-t*5.7-shore*.79;
            if(Math.sin(ripple)>.71&&Math.cos(x*.083-y*.051+t*.66)>-.31)dot(ctx,x,y);
          }
          // ハス池の水面を魚がかすめた跡。波紋が重なり、岸で途切れて消える。
          const step=3.5*view.scale;
          for(const [fx,fy,start,period] of [[.709,.105,0,7.3],[.772,.148,1.65,9.1],[.648,.074,3.85,8.6]]){
            const age=((t-start)%period+period)%period;
            if(age>3.6)continue;
            const cx=view.width*fx,cy=view.height*fy;
            const radius=2+age*(15-1.65*age);
            ctx.fillStyle="#daf5da";
            ctx.globalAlpha=.73*(1-age/3.6);
            for(const [x,y] of waveCells.get(view)){
              if(Math.abs(x-cx)>radius*step+step||Math.abs(y-cy)>radius*step*.46+step)continue;
              const d=Math.hypot(x-cx,(y-cy)/.46)/step;
              if(Math.abs(d-radius)<1.05||(age>.5&&Math.abs(d-radius+5)<.8))dot(ctx,x,y);
            }
          }
          ctx.restore();
        }};
    }},33*fortScale));
})();
