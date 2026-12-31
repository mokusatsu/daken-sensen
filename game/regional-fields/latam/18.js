"use strict";

(() => {
  const {box,oval,rod,taper}=fieldShapes;
  const {heading,pitch}=battleArt.camera, fortScale=1.02;
  const yaw=heading*Math.PI/180, wind=78*Math.PI/180;
  const north=Math.cos(wind), east=Math.sin(wind);
  const hubHeight=65, hubReach=35, threshold=29;
  const alongShaft=(reach,span,z)=>[span*north-reach*east,span*east+reach*north,z];
  const timber=(a,b,r,m)=>rod(...alongShaft(...a),...alongShaft(...b),r,m);
  const hoop=(x,y,z,r,t,axis,m)=>["r",x,y,z,r,t,axis,m].join(" ");

  function sugarMill(){
    // 円錐台の石積み。目地の高さを変え、角の欠けた珊瑚石を外周に噛ませる。
    const p=[taper(0,0,0,56,26,17.5,1,"sandstoneGray"),
      taper(0,0,0,3,27,26,1,"stoneShade")];
    for(const [base,depth,coat] of [[3,6,"tan"],[9,5,"ash"],[14,7,"tan"],[21,6,"sandstoneGray"],
      [27,5,"ash"],[32,7,"tan"],[39,6,"ash"],[45,4,"tan"],[49,6,"ash"]]){
      const r=26.5-base*.155;
      p.push(taper(0,0,base,depth-1,r,r-.155*(depth-1),1,coat));
    }
    for(const [az,z,w,h,mat] of [
      [-147,8,4,2,"ash"],[-122,15,3,2,"tan"],[-113,25,5,2,"iv"],[-102,6,3,3,"tan"],
      [-95,39,3,3,"sandstoneGray"],[-87,12,6,2,"ash"],[-82,50,4,2,"tan"],[-80,22,3,2,"tan"],
      [-74,29,5,2,"iv"],[-65,6,4,2,"sandstoneGray"],[-59,18,4,2,"sandstoneGray"],
      [-52,36,6,2,"ash"],[-44,46,4,2,"iv"],[-39,25,3,2,"iv"],[-30,31,4,2,"tan"],
      [-22,52,2,2,"sandstoneGray"],[-18,42,3,2,"tan"],[-8,28,4,2,"iv"],
      [5,34,5,3,"sandstoneGray"],[8,47,5,2,"ash"],[24,30,3,2,"iv"],
      [37,11,3,2,"sandstoneGray"],[49,16,4,2,"iv"],[69,42,3,2,"tan"],
      [78,26,5,3,"tan"],[112,7,5,3,"ash"],[166,40,7,2,"tan"]]){
      const a=az*Math.PI/180, r=25.8-z*.15;
      p.push(oval(r*Math.sin(a),r*Math.cos(a),z,w,h,h,mat));
    }
    // 地上のアーチと戸の奥の段。幅の中央は石の縁まで切り欠く。
    p.push(box(0,22,7,8.5,9,8,"void"),oval(0,22,14,8.5,10,8,"void"),
      box(0,13,9,9,1,10,"ink"),oval(0,13,16,8,1,6,"ink"),
      box(0,16,2,8,2,2,"stoneShade"),box(0,19,1,8,1,1,"sandstoneGray"));
    for(const side of [-1,1]){
      p.push(box(10.5*side,23,7,2,2,7,"tan"),box(11*side,24,2,2.5,2.5,2,"ash"),
        box(10*side,24,13,2.5,2,1.5,"iv"),box(side*8.5,19,7,1,3,7,"umber"));
    }
    for(let i=0;i<9;i++){
      const a=(i+.5)*Math.PI/9;
      p.push(oval(10*Math.cos(a),22.5,14+9.2*Math.sin(a),2,2.2,i===4?3:2.3,
        i===4?"iv":i%3===0?"tan":"ash"));
    }
    // 側面の横型ローラーと木の送り台。上の狭い開口には厚い石のまぐさを渡す。
    p.push(box(-22,-4,12,5,10,8,"void"),box(-17,-4,12,1,10,8,"ink"),
      box(-21,-4,20,3,12,1,"umber"),box(-23,-4,8,5,11,1,"wood"),
      rod(-23,-13,12,-23,5,12,2.6,"stoneShade"),rod(-23,-13,16,-23,5,16,2,"bronze"),
      hoop(-24,5,13,4,1,"y","umber"),rod(-24,3,13,-24,9,13,1.4,"bronze"),
      box(-27,-4,9,4,7,1,"tea"),rod(-25,2,0,-30,2,9,1.2,"umber"),
      rod(-25,-10,0,-30,-10,9,1.2,"umber"),
      box(-4,19,38,3.4,3,5,"void"),box(-4,16,38,3,1,5,"deep"),
      box(-4,20,33,4,1,1,"tan"),rod(-8,19,44,0,19,44,1.3,"iv"),
      box(-20,-4,34,3,3,5,"void"),box(-17,-4,34,1,3,5,"ink"),
      box(-20,-4,39,1,4,1,"iv"));
    // 背後の搬入坂、回転する屋根の受け輪、屋根を振るための尾桿と控え材。
    for(let i=0;i<11;i++){
      const h=20-i*1.7;
      p.push(box(21+i*3,-6,h/2,1.5,6,h/2,"sandstoneGray"),
        box(21+i*3,-6,h,1.5,6,.8,i%3?"tan":"ash"));
    }
    p.push(taper(0,0,54,2,18.5,19.5,1,"umber"),taper(0,0,56,2,20,20,1,"wood"),
      hoop(0,0,58,19,1.5,"z","charcoal"),taper(0,0,58,7,18.5,17,1,"umber"),
      timber([-17,0,63],[-73,0,3],2.3,"wood"),
      timber([-8,-18,59],[-69,0,8],1.4,"umber"),timber([-8,18,59],[-69,0,8],1.5,"umber"),
      timber([-73,-4,3],[-73,4,3],2.8,"bronze"),timber([-8,-21,60],[-8,21,60],1.7,"tea"),
      timber([-20,0,hubHeight],[hubReach,0,hubHeight],3.4,"charcoal"));
    for(let s=-18;s<=18;s+=2){
      const z=75-Math.abs(s)*.58;
      p.push(timber([-18+Math.abs(s)*.31,s,z],[17,s,z],1.7,s%6?"umber":"wood"));
      if(z>66) p.push(timber([15,s,64],[15,s,z-1],1.9,"wood"));
    }
    p.push(timber([-20,0,76],[19,0,76],1.6,"charcoal"),
      timber([16,-19,64],[16,19,64],1.5,"umber"),
      timber([18,-19,64],[18,0,76],1.6,"tea"),timber([18,19,64],[18,0,76],1.6,"tea"),
      timber([21,0,65],[25,0,65],4.3,"bronze"),timber([25,0,65],[32,0,65],3,"tea"));
    return p;
  }

  // 軸と直角な面内で木製の主桁・横桟・帆を一緒に回す。帆は桁の片側だけに張る。
  function turningSails(theta){
    const p=[];
    for(let i=0;i<4;i++){
      const a=theta+i*Math.PI/2, c=Math.cos(a), s=Math.sin(a);
      const corner=(r,t,d)=>alongShaft(d,r*c-t*s,hubHeight+r*s+t*c);
      const line=(r,t,d,rr,tt,dd,w,m)=>p.push(rod(...corner(r,t,d),...corner(rr,tt,dd),w,m));
      for(let edge=-8;edge<1;edge+=1.4)
        line(23,edge*.82,-1,49,edge,-1.3,1.44,edge< -7?"ash":"iv");
      line(13,-7.5,0,50,-9.8,0,1.15,"wood");
      line(13,-4,0,50,-5,0,.8,"tan");
      line(2,0,0,50,0,0,1.9,"umber");
      line(2,0,1,16,0,1,2.15,"wood");
      for(const r of [13,18,23,29,36,43,50])
        line(r,1,1,r,-7.2-r*.055,1,1,r<24?"wood":"tea");
      line(9,-2,1.5,9,2,1.5,1.3,"bronze");
    }
    p.push(oval(0,0,hubHeight,5,5,5,"umber"),timber([3,0,hubHeight],[6,0,hubHeight],3.4,"bronze"),
      timber([6,0,hubHeight],[7,0,hubHeight],1.7,"gold"));
    return p;
  }

  const youngFurrow=u=>.42*(u-885)+9*Math.sin((u-820)/81);
  function hillside(){
    const {noise,hash,clamp}=createFieldTerrainGrid();
    const colors={
      meadow:"#a3c664",sward:"#b1cd69",clover:"#95bc59",sunlit:"#c1d474",hay:"#ccd077",
      tussock:"#85ad57",shade:"#6f9c51",hollow:"#518450",fern:"#477750",
      field:"#8eaf43",tips:"#b0c84e",furrow:"#688c36",stand:"#5d963d",blade:"#81ac40",
      straw:"#debe61",stubble:"#c9a653",loam:"#ae7d49",earth:"#926545",chaff:"#ebd27b",
      track:"#e2c38a",grit:"#eacf98",rut:"#caac72",chalk:"#ead8ab",verge:"#c6ba72",
      gravel:"#afa48a",road:"#837d71",edge:"#c2b798",wall:"#a09977",grassbank:"#748e4c"
    };
    const walkableMaterials=["meadow","sward","clover","sunlit","hay","tussock","shade",
      "hollow","track","grit","rut","chalk","verge","gravel","edge","grassbank"];
    const highRoad=[[260,1040],[166,769],[57,578],[6,441],[-8,352],[-40,244],[-86,139],[-98,51],[-49,-65],
      [-43,-145],[0,-220],[122,-248],[202,-274],[262,-322],[320,-379],[426,-451],[510,-467],[575,-462],
      [617,-438],[674,-420],[716,-437],[760,-494],[807,-595],[920,-680],[1220,-735]];
    const sugarYard=[[119,6],[150,83],[177,167],[213,230],[268,284],[323,365],[406,397],
      [543,393],[647,368],[727,365],[792,396],[842,475],[893,592],[968,666],[1152,725]];
    const cartway=[[332,366],[229,445],[112,495],[16,478]];
    const hillAccess=[[449,20],[533,-43],[564,-124],[607,-219],[650,-302],[657,-372],[646,-428]];
    const caneLane=[[896,26],[934,-54],[967,-139],[1027,-225],[1130,-269],[1254,-317],[1490,-326]];
    const tracks=indexTerrainFeatures([["road",highRoad,23],["service",sugarYard,15],
      ["work",cartway,10],["work",hillAccess,13],["work",caneLane,16],
      ["work",[[-87,64],[-31,49],[37,15],[92,2]],12],
      ["work",[[1150,729],[1224,625],[1242,501],[1196,380],[1114,213],[1042,120],[946,52]],14],
      ["work",[[309,-368],[340,-289],[362,-180],[373,-97],[404,6]],8]]
      .map(([kind,points,width])=>({shape:"band",kind,points,width,edge:width})));
    const rise=t=>Math.max(0,Math.min(1,t));
    const knob=(x,y)=>{const d=x*x+y*y;return d<1?(1-d)*(1-d):0;};
    function sample(u,v){
      const grain=hash(Math.floor(u/3.5),Math.floor(v/3.5));
      const soft=noise((u-v*.29)/89,(v+u*.36)/47)-.5;
      const rough=noise((u+181)/19,(v-32)/14)-.5;
      const spread=soft+rough*.38+(grain-.5)*.13;
      let z=0, material=spread<-.29?"clover":spread>.38?"sunlit":spread>.02?"sward":"meadow";
      // 山側は二つの尾根が鞍部を挟む。道の外でキビの畝が等高線に沿う。
      if(v< -190){
        const shoulder=rise((-v-190)/90);
        const crest=knob((u-682)/390,(v+633+(u-683)*.34)/285);
        const spur=knob((u-328)/267,(v+357-(u-328)*.11)/196);
        const fold=knob((u-919)/204,(v+341+(u-882)*.32)/135);
        z+=shoulder*(10+54*crest+27*spur+31*fold+soft*5);
        if(v< -280+soft*60)material=spread>.1?"tussock":"shade";
        if(v< -510+50*soft&&crest<.13)material=spread>.14?"hollow":"fern";
        const bed=(u-455)/202;
        const northEdge=v+332-.13*(u-463)+13*Math.sin((u-300)*.019)+7*rough;
        if(bed*bed+(northEdge/112)**2<1){
          const strip=(northEdge+457+bed*bed*12)%15;
          material=strip<3?"furrow":strip<9?"field":grain<.12?"field":"tips";
        }
        const rake=u-891;
        const slope=v+342+.24*rake+23*Math.sin(rake/84)+rough*5;
        if((rake/221)**2+(slope/125)**2<1){
          const strip=Math.abs((v-youngFurrow(u)+447+19.5+156+rough*4)%39-19.5);
          material=strip<5?"loam":strip<10?"furrow":strip<15?"stand":"blade";
        }
        if(crest>.42&&rough>.05)material=spread>.3?"shade":"tussock";
      }
      if(u<27){
        const side=rise((27-u)/100);
        z+=side*(8+32*knob((u+258)/200,(v-7+u*.33)/260)+soft*8);
        if(u< -123+40*spread)material=spread>0?"tussock":"shade";
        if(u< -230&&spread<-.11)material="hollow";
      }
      // 海側へ緩く下る牧草地。乾いた谷の両肩にキビの刈り場と草の高まりが残る。
      if(v>200){
        const roll=rise((v-200)/231);
        const swale=v-592-76*Math.sin((u-178)/138)-.145*(u-373);
        const lip=knob((u-486)/381,(swale+129)/155);
        const head=knob((u-909)/322,(v-499-.12*(u-837))/153);
        const bottom=knob((u-612)/726,swale/99);
        z+=roll*(-14+28*lip+27*head-24*bottom+5*soft);
        if(swale< -88&&v>269)material=spread<-.16?"clover":spread>.18?"sunlit":"sward";
        if(Math.abs(swale)<101+soft*36)material=bottom>.39?spread<0?"hollow":"shade":"tussock";
        if(swale>106&&v>422){
          z+=32*knob((u-461)/365,(swale-166)/133);
          material=spread>0?"sunlit":"meadow";
        }
        const a=(u-660)/185,b=(v-525-(u-663)*.21+Math.sin(u/43)*8+rough*6)/95;
        if(a*a+b*b<1){
          const lines=(v*.88-u*.37+16*Math.sin((u-240)/113)+4*rough+777)%17;
          material=lines<3?"loam":lines<9?"stubble":grain>.11?"straw":"chaff";
        }
        const fringe=v-601-.28*(u-973)+34*Math.sin((u-725)/122)+rough*8;
        if(((u-1040)/188)**2+(fringe/127)**2<1){
          const row=(fringe+272+u*.19)%15;
          material=row<4?"earth":row<8?"loam":"stubble";
        }
      }
      if(u>955){
        const tail=rise((u-955)/124);
        const gully=knob((u-1250)/275,(v-121+(u-1230)*.55)/117);
        z+=tail*(7-22*gully+26*knob((u-1226)/267,(v-332)/205)+soft*6);
        if(gully>.11&&v<380)material=gully>.42?"shade":"tussock";
      }

      // 石塔前の作業庭、開けた草地を縫う荷車の轍と、石粉を敷いた枝道。
      const yard=((u-77)/118)**2+((v-7)/111)**2+spread*.22;
      if(yard<1.1)material=yard>.97?"verge":grain<.08?"track":rough<-.19?"grit":"chalk";
      const wear=v-32*Math.sin((u-71)/127)+14*Math.sin((u-90)/70);
      if(u>84&&u<1018){
        const border=38+11*Math.cos(u/83)+spread*21;
        const d=Math.abs(wear);
        if(d<border+7)material="verge";
        if(d<border)material=Math.abs(d-15+rough*4)<3.8?"rut":grain>.88||rough>.2?"grit":"track";
      }
      for(const line of tracks(u,v)){
        const inside=line.weight(u,v);
        if(!inside)continue;
        if(line.kind==="road"){
          material=inside<.14?"grassbank":inside<.29?"edge":inside<.38?"gravel":"road";
        }else if(yard>=1&&!(Math.abs(wear)<30&&u>84&&u<1018)){
          material=inside<.21?"verge":inside<.42?"rut":line.kind==="service"?"grit":"track";
        }
      }
      // 旧工房の基礎には水平な石敷を残す。
      if(u>80&&u<257&&v>291&&v<436){
        const lot=Math.max(Math.abs(u-165)-68,Math.abs(v-365)-53);
        if(lot<14){
          z*=rise(lot/14);
          if(lot<0)material=grain<.19?"wall":rough>.11?"verge":"gravel";
        }
      }
      return {z:clamp(z,-48,91),material};
    }
    return {base:"land",color:colors.sward,floorColor:colors.sward,colors,features:[],walkableMaterials,sample,
      build(renderer,camera){return bakeRegionalSurface(renderer,camera,this,377,15,[.71,.83,.93,1,1.08,1.17,1.25]);}};
  }

  function boilingHouse(){
    const p=[box(0,0,1,31,17,1,"stoneShade"),box(-5,-7,1,22,8,1,"umber"),
      box(0,9,10,29,4,10,"sandstoneGray"),box(-8,9,25,20,3,7,"tan"),
      box(-20,9,36,8,3,7,"ash"),box(-23,9,45,5,3,2,"sandstoneGray"),
      box(4,9,34,9,3,8,"sandstoneGray"),box(4,9,44,5,3,2,"ash"),
      box(-8,9,39,15,3,4,"tan"),box(-11,9,44,10,3,2,"sandstoneGray"),
      box(-27,-4,11,3,11,11,"tan"),box(-27,2,23,3,7,8,"sandstoneGray"),
      box(-27,-9,24,3,3,3,"ash"),box(26,1,6,3,10,6,"ash"),
      box(26,6,17,3,7,8,"stoneShade"),box(26,10,29,3,3,4,"sandstoneGray"),
      box(-9,-13,5,18,3,5,"sandstoneGray"),box(1,-14,9,9,2,3,"tan"),
      box(-21,-14,12,5,3,4,"ash"),box(20,-13,2,10,2,2,"stoneShade"),
      rod(-22,13,20,12,13,20,1.3,"ash"),rod(-25,12,43,-13,12,43,1.3,"sandstoneGray"),
      box(18,12,15,4,2,2,"tan"),box(-22,12,32,3,1,2,"tan"),
      box(5,12,26,4,2,2,"ash"),box(14,9,23,2,2,3,"tan")];
    // 二階の大アーチの下に、暗い焚き口と炊き場を開く。
    for(const [x,z,r,h] of [[-8,21,8,10],[-15,1,5,7],[1,1,5.6,8],[17,1,3.8,3]]){
      p.push(box(x,9,z+h*.5,r,6,h*.5,"void"),oval(x,9,z+h,r,7,r,"void"));
      for(let i=0;i<7;i++){
        const a=(i+.5)*Math.PI/7;
        p.push(oval(x+(r+1)*Math.cos(a),12,z+h+(r+1)*Math.sin(a),1.7,1.5,1.6,i%3?"tan":"iv"));
      }
      if(z<2)p.push(box(x,3,h*.5,r,1,h*.5,"charcoal"),oval(x,3,h,r,1,r,"charcoal"));
    }
    p.push(oval(-19,-4,6,6,5,6,"moss"),oval(21,14,3,7,4,3,"moss"),
      oval(-24,11,46,4,4,2,"moss"),rod(-23,13,46,-22,14,35,1,"moss"));
    return p;
  }

  function works(put){
    put("煮詰め小屋の旧炉",165,366,1.55,356,boilingHouse());
    put("草に沈んだ煮釜",101,438,1.23,324,[
      taper(0,0,0,8,5,13,1,"bronze"),taper(0,0,5,4,6,11,1,"void"),
      hoop(0,0,8,13,1.7,"z","umber"),taper(0,0,4,1,5,6,1,"charcoal"),
      oval(9,7,2,5,5,3,"stoneShade"),oval(12,-4,2,6,4,3,"moss"),
      rod(-8,10,1,-13,14,9,1.6,"lime"),rod(-9,11,2,-11,17,7,1.7,"moss")]);
    put("剥がれた炉石",239,409,1.1,320,[
      box(-10,1,3,7,4,3,"sandstoneGray",1),box(2,-3,4,5,6,4,"ash",1),
      box(-4,-1,8,5,3,2,"tan",1),oval(11,5,3,10,6,3,"moss"),
      rod(12,6,2,20,7,11,1.4,"lime"),rod(16,5,5,22,2,8,1,"lime")]);
    const wheelbarrow=[box(0,0,12,11,15,1.4,"umber"),box(0,0,14,11,14,1,"tea"),
      rod(-14,1,8,14,1,8,2,"bronze"),box(0,-14,18,11,1,5,"wood"),rod(0,-11,1,0,-11,14,1.5,"umber")];
    for(const i of [-1,1]){
      wheelbarrow.push(rod(i*8,-13,12,i*8,33,10,1.3,"wood"),
        hoop(i*13,1,8,7,1.4,"x","bronze"),rod(i*13,1,1,i*13,1,15,1.1,"wood"),
        rod(i*13,-6,8,i*13,8,8,1.2,"tea"),box(i*10,-1,17,1,13,3,"wood"));
    }
    for(const [x,front,z] of [[-6,16,17],[1,21,18],[6,15,18],[5,26,21],[-3,23,21],[2,20,24]])
      wheelbarrow.push(rod(x,-17,z,x-1,front,z+1,1.6,z>19?"gold":"lime"));
    put("二輪手車とキビ",311,312,1.13,207,wheelbarrow);
    put("葉殻の山",574,454,1.03,335,[
      oval(-2,2,6,21,16,7,"tea"),taper(-1,0,6,14,19,11,.8,"gold"),
      oval(3,-2,20,11,9,7,"tan"),rod(-4,-6,24,13,3,13,2,"gold"),
      rod(4,-1,26,20,-4,7,1.7,"gold"),rod(4,-3,24,-11,7,11,1.8,"sun"),
      rod(-3,-3,20,-16,8,5,1.8,"tan"),rod(6,3,20,9,14,4,1.3,"sun"),
      rod(11,2,6,24,9,2,1,"gold"),rod(-2,5,4,-13,17,2,1.3,"tan")]);
    const bundle=[];
    for(const [offset,high,end] of [[-7,3,25],[-3,3,17],[2,3,26],[6,3,22],[-4,6,23],[0,6,19],[4,6,26],[0,9,20]]){
      bundle.push(rod(-19-high*.28,offset,high,end,offset-2,high,1.8,high>5?"gold":"wood"),
        rod(end-.8,offset-2,high,end+.3,offset-2,high,1.8,"iv"));
    }
    for(const dx of [-11,9]) bundle.push(hoop(dx,-1,4,7.4,1.3,"x","umber"));
    put("刈り取った茎の束",746,416,1.34,345,bundle);
    put("刈り株から出た芽",812,450,1.14,306,[
      rod(-20,-5,0,-19,-5,6,2,"tan"),rod(-13,1,0,-13,1,9,1.7,"gold"),
      rod(-7,4,0,-5,4,6,1.4,"wood"),rod(3,3,0,4,3,11,1.6,"lime"),
      rod(5,4,1,10,8,9,1.4,"moss"),rod(13,7,0,13,8,5,1.8,"tan"),
      rod(19,9,0,20,9,9,1.6,"gold"),rod(-14,0,4,-20,7,10,1.3,"lime")]);
  }

  function pasture(put){
    put("斜面の乳牛",1173,117,1.32,24,[
      oval(0,0,15,14,6.5,7,"iv"),oval(-8,-1,15,7,6.4,6.9,"charcoal"),
      oval(5,4,16,4,2.9,5,"charcoal"),oval(-2,-2,19,6,4,3,"charcoal"),
      rod(10,0,15,17,2,9,4.4,"iv"),oval(19,2,7,4.3,4,5,"charcoal"),
      oval(21,3,3,3.8,3.6,2,"apr"),rod(16,-4,10,19,8,11,1.4,"charcoal"),
      rod(-7,-3,12,-8,-4,1,1.8,"iv"),rod(-10,4,12,-12,4,1,1.7,"charcoal"),
      rod(8,4,13,6,4,1,1.8,"iv"),rod(9,-4,12,10,-5,1,1.6,"charcoal"),
      rod(-13,0,17,-17,3,6,1,"ink"),oval(-17,3,5,1.6,1.5,2.8,"charcoal")]);
    put("横臥する茶斑の牛",1260,184,1.15,333,[
      oval(0,-1,7,16,8,7,"tea"),oval(1,1,8,8,7.5,6.4,"iv"),
      oval(3,-4,12,6,4,2,"wood"),rod(-10,1,7,-15,4,15,4,"tea"),
      oval(-17,6,15,4.8,4.1,5,"wood"),oval(-20,7,13,3,4,3,"tan"),
      rod(-17,1,17,-15,12,17,1.6,"tea"),oval(-18,9,17,1,1,1,"ink"),
      rod(-10,6,2,-18,7,1,1.6,"iv"),rod(13,4,2,2,6,2,2.3,"wood")]);
    put("石の水槽",1120,41,1.18,18,[
      box(0,0,5,20,9,5,"sandstoneGray",1),box(0,0,9,18,7,2,"void"),
      box(0,0,7,18,7,1,"deepTeal"),rod(-13,-4,8,1,-4,8,.75,"steel"),
      rod(17,7,6,17,7,16,1.7,"bronze"),rod(17,7,16,17,0,16,1.3,"stoneShade")]);
    put("牧柵の木戸",1112,344,1.42,20,[
      box(-26,0,12,2,2,12,"umber"),box(25,0,10,2,2,10,"wood"),
      box(0,0,6,25,1,1.7,"wood"),box(0,0,17,25,1,1.7,"tea"),
      rod(-23,1,5,24,1,17,1.6,"wood"),box(-24,1,17,3,1,1,"bronze"),
      oval(28,-4,3,5,5,4,"moss")]);
  }

  function caneFields(put,ground){
    // 一株ごとに根元・先端・穂の有無を決める。東風で古い葉は足元へ垂れ、芯の葉は西へなびく。
    function cane(name,u,v,size,stems){
      const p=[];
      for(const [x,y,h,bend,flower] of stems){
        const a=x+bend,b=y+Math.sin(x)*3;
        p.push(rod(x,y,0,a,b,h*.72,1.7,flower?"gold":"moss"),
          rod(a,b,h*.68,a+bend,b-2,h,1.3,"lime"),
          rod(a,b,h*.73,a+7,b+4,h*.9,1.7,"lime"),rod(a+7,b+4,h*.9,a+13,b+6,h*.76,1.1,"lime"),
          rod(a,b,h*.59,a-6,b-2,h*.72,1.8,"moss"),rod(a-6,b-2,h*.72,a-9,b-4,h*.44,1.45,"moss"),
          rod(a,b,h*.52,a+7,b-6,h*.63,1.6,"moss"),rod(a+7,b-6,h*.63,a+12,b-8,h*.4,1.1,"moss"));
        if(flower)p.push(rod(a+bend-1,b-2,h-4,a+bend+1,b-3,h+4,1.4,"iv"));
      }
      put(name,u,v,size,heading,p);
    }
    // 谷を上る道の南側は収穫直前。手前の茎の間から奥の葉がのぞく。
    // 草丈と花穂のある区間は畝ごとに取り、株の足元を丘の標高にそろえる。
    const {hash}=createFieldTerrainGrid();
    function ripe(name,points,crest,plumes,front){
      let advance=0;
      for(let i=1;i<points.length;i++){
        const [a,b]=points[i-1],[u,v]=points[i],du=u-a,dv=v-b;
        const length=Math.hypot(du,dv),size=1.34,n=Math.round(length/7.1);
        const base=ground.elevation(a+du/2,b+dv/2),p=[];
        for(let j=0;j<n;j++){
          const t=(j+.45+hash(a+j,v)*.24)/n,x=(t-.5)*length/size;
          const r=hash(a+j*71,b),s=hash(u-j*17,v),lean=1.6+4*r;
          const y=s*7-3,z=(ground.elevation(a+t*du,b+t*dv)-base)/size;
          const h=crest[i-1]*(1-t)+crest[i]*t+z+5*r-1.5;
          const knot=h*.55, dx=x+lean, edge=y-3-s*4,at=advance+t*length;
          p.push(rod(x,y,z,dx,edge,knot,1.75,r<.44?"gold":"lime"),
            rod(dx,edge,knot,dx+1,edge-2,h*.86,1.6,"lime"),
            rod(x,y,knot*.63,x-4,y+4,knot+2,2.1,"moss"),
            rod(x-4,y+4,knot+2,x-8,y+6,knot*.7,1.6,"moss"),
            rod(dx,edge,knot,dx-3,edge+6,h*.85,2.3,"moss"),
            rod(dx-3,edge+6,h*.85,x-8,y+7,h*.6,1.8,"moss"),
            rod(dx,edge,knot,dx+2,edge-6,h+1,2.1,r>.24?"lime":"moss"),
            rod(dx+2,edge-6,h+1,dx+4,edge-12,h-3,1.25,"lime"),
            rod(dx,edge,knot+1,x+8,edge+4,h*.92,1.9,s<.5?"moss":"lime"),
            rod(x+8,edge+4,h*.92,x+11,y+2,h*.72,1.3,"lime"));
          if(plumes.some(([lo,hi])=>at>lo&&at<hi)){
            p.push(rod(dx,edge,knot,dx+2,edge-4,h+5,1,"gold"),
              rod(dx+2,edge-4,h+4,dx+3,edge-7,h+9,1.5,s<.55?"iv":"foam"));
          }
        }
        const angle=heading+90+Math.atan2(dv,du)*180/Math.PI;
        put(name+i,a+du/2,b+dv/2,size,angle,p,!front);
        advance+=length;
      }
    }
    ripe("高畝",[[455,-403],[514,-399],[557,-389]],[12,16,14],[[39,56]],false);
    ripe("濃緑の根元",[[398,-374],[451,-380],[508,-375],[561,-369],[594,-364]],
      [13,15,19,18,12],[[43,55],[133,145]],false);
    ripe("風上に残る穂",[[361,-348],[403,-353],[465,-349],[523,-343],[578,-347],[615,-337]],
      [16,16,19,23,21,13],[[24,47],[110,125],[163,186],[201,206]],false);
    ripe("葉先が重なる畝",[[365,-321],[420,-322],[478,-317],[534,-314],[584,-319],[612,-311]],
      [17,20,21,22,20,14],[[70,85],[182,208]],false);
    ripe("斜面中腹の穂波",[[374,-294],[429,-291],[477,-288],[533,-288],[587,-290]],
      [17,18,23,21,18],[[8,24],[53,67],[111,132],[168,182]],false);
    ripe("刈り際の黄金の茎",[[383,-267],[429,-264],[477,-259],[525,-262],[564,-268]],
      [12,17,19,16,14],[[63,81],[124,142]],true);
    ripe("畦の張り出し",[[438,-242],[493,-240],[537,-242]],[12,17,11],[[22,36],[67,77]],true);
    ripe("枝道西の一畝",[[290,-285],[328,-274]],[11,14],[[13,21]],true);

    // 北の圃場は植え付けたばかりの短い扇葉。土の筋と同じ曲線で根元を結ぶ。
    for(const [line,start,end,peak] of [
      [-447,910,1028,9],[-408,846,1031,8],[-369,809,1008,11],
      [-330,784,976,10],[-291,744,942,9],[-252,719,896,12],
      [-213,701,837,9],[-174,697,769,7]]){
      const steps=Math.ceil((end-start)/51);
      for(let i=0;i<steps;i++){
        const a=start+(end-start)*i/steps,u=start+(end-start)*(i+1)/steps;
        const b=youngFurrow(a)+line,v=youngFurrow(u)+line;
        const angle=heading+90+Math.atan2(v-b,u-a)*180/Math.PI;
        const width=Math.hypot(u-a,v-b),size=1.19,n=Math.max(3,Math.round(width/12)),p=[];
        const midU=(u+a)/2,midV=(b+v)/2,base=ground.elevation(midU,midV);
        for(let j=0;j<n;j++){
          const r=hash(line+j,i*11),t=(j+.2+r*.48)/n;
          const x=(t-.5)*width/size,y=r*3-1.5;
          const z=(ground.elevation(a+t*(u-a),b+t*(v-b))-base)/size;
          const h=peak*(.56+.52*hash(line,i*8+j)),tip=z+h;
          p.push(rod(x,y,z,x-2,y-3,tip,1.4,"moss"),
            rod(x,y,z,x+3+r*2,y-4,tip-2,1.6,"lime"),
            rod(x,y,z,x-4-r*4,y+2,z+h*.74,1.35,"moss"),
            rod(x,y,z,x+5,y+1,z+h*.46,1.1,"moss"));
          if(r>.52)p.push(rod(x+1,y-2,tip*.6,x+4,y-9,tip+1,1.25,"lime"));
        }
        put("北畑の新芽"+(-line)+"-"+i,midU,midV,size,angle,p,true);
      }
    }
    cane("刈り場の残り株",551,513,1.11,[[-19,-3,21,3],[-13,-9,25,4,1],[-6,8,16,6],[3,-1,22,5],[12,4,15,3]]);
    cane("刈り場のひこばえ",659,556,1.12,[[-19,6,10,3],[-9,1,14,2],[0,-6,13,6],[13,4,8,3]]);
  }

  function woods(put){
    // 風上に枝を残したモクマオウ。幹を折り曲げ、枝先だけ下へ流す。
    function pine(name,u,v,size,stem,twigs){
      const p=[];
      let point=[0,0,0];
      for(const [x,y,z,r] of stem){
        p.push(rod(...point,x,y,z,r,"umber"));
        point=[x,y,z];
      }
      for(const [x,y,z,tx,ty,tz,r,layer] of twigs){
        p.push(rod(x,y,z,tx,ty,tz,1.4,"wood"),oval(tx,ty,tz,r,r*.68,r*.89,layer||"moss"),
          rod(tx+r*.44,ty,tz,tx+r*.78,ty+3,tz-r*1.13,r*.31,layer||"moss"));
      }
      put(name,u,v,size,heading,p);
    }
    pine("風車脇のモクマオウ",52,392,1.28,[[2,3,23,2.5],[0,0,37,2.1],[7,0,53,1.5]],[
      [0,1,29,-8,1,34,8],[1,1,25,13,2,31,10],[2,0,36,2,-6,43,9],[4,1,39,10,6,45,8],
      [6,0,47,5,1,54,7],[6,1,50,12,0,56,4,"lime"]]);
    pine("旧工房の向こうの木",63,330,1.01,[[-2,-2,24,2.6],[4,0,47,1.8]],[
      [0,-1,22,-8,-4,28,9],[0,-1,32,8,2,34,11],[1,0,31,-4,4,39,8],[3,0,36,6,-2,46,7]]);
    pine("道の屈曲部の双幹",315,503,1.27,[[0,2,19,3],[-5,-3,35,2],[-3,0,44,1.6]],[
      [1,2,15,13,3,30,9],[9,2,22,17,-1,35,7],[0,1,28,-11,5,32,10],[-4,0,32,-3,-5,40,12],
      [-3,0,40,4,1,50,8],[-2,0,42,0,4,43,6,"lime"]]);
    pine("細い風よけ",357,476,1.11,[[2,-2,26,2.8],[10,0,51,2]],[
      [2,-2,24,-4,-3,36,7],[3,0,29,9,-1,36,10],[6,-1,39,4,5,45,7],[8,0,44,11,0,53,8]]);
    pine("岐れ枝の木",423,457,1.38,[[0,0,22,2.4],[7,-3,36,2.2],[9,-2,47,1.6]],[
      [0,0,18,-9,2,30,9],[0,0,17,10,5,29,10],[2,1,28,-2,-6,37,9],[8,-2,32,15,-3,40,8],
      [8,-2,39,11,1,49,8],[8,1,40,16,3,52,5,"lime"]]);
    pine("畑際の傾いた幹",477,475,1.08,[[0,0,18,3],[11,2,38,2]],[
      [2,0,19,-2,-6,29,10],[6,1,28,12,7,33,12],[9,1,30,15,0,43,8],[10,1,34,9,1,45,5]]);
    // マホガニーは分枝からまとまりの違う樹冠を支える。
    function mahogany(name,u,v,size,axis,branches){
      const p=[rod(0,0,0,...axis,3.2,"wood"),rod(-7,2,1,0,0,9,2.3,"umber"),
        rod(0,2,6,6,1,1,2.1,"umber")];
      for(const [x,y,z,w,d,h,t] of branches){
        p.push(rod(...axis,x,y,z-3,2.1,"umber"),oval(x,y,z,w,d,h,t||"moss"));
      }
      put(name,u,v,size,heading,p);
    }
    mahogany("坂の外側の大木",694,-510,1.54,[1,-1,18],[
      [-15,-4,30,16,13,13],[10,-3,34,20,15,14],[-5,10,36,16,12,12],
      [5,-3,44,17,13,8],[-14,3,43,10,9,6,"lime"]]);
    mahogany("曲がりくねる幹",747,-598,1.17,[-6,-2,17],[
      [-13,1,30,16,14,12],[7,6,28,18,16,14],[9,-9,36,14,12,12],[-8,-3,41,19,13,8]]);
    mahogany("道内側の広がる枝",813,-467,1.43,[2,4,14],[
      [17,-4,29,16,12,10],[-10,-7,35,18,15,13],[-12,11,26,17,12,10],
      [8,6,37,14,17,11],[3,9,42,12,11,8,"lime"]]);
    mahogany("尾根の古い木",607,-484,1.24,[0,2,20],[
      [15,-2,36,17,14,10],[-17,-6,29,15,13,11],[-10,6,36,13,16,15],[4,2,43,18,15,10]]);
    mahogany("分岐の木陰",462,-483,1.16,[-3,2,15],[
      [9,4,30,19,14,13],[-11,-5,28,19,16,12],[3,-4,38,16,14,8,"lime"]]);
    mahogany("西へ伸びる横枝",505,-501,1.29,[2,-1,16],[
      [-12,1,23,21,11,10],[11,0,28,17,15,13],[2,-10,37,17,11,7]]);
    mahogany("斜面に根を張る広葉樹",555,-499,1.3,[5,2,13],[
      [-13,-3,24,14,14,10],[12,5,23,21,14,13],[-1,6,31,18,15,9],[13,-3,34,14,15,8,"lime"]]);
    mahogany("路肩の低い枝",660,-484,1.23,[-7,5,15],[
      [11,-5,29,21,14,11],[-14,3,25,17,10,12],[-3,10,32,12,14,8]]);
    mahogany("峠の曲がり角",715,-565,1.32,[4,-2,18],[
      [-16,-1,30,17,11,13],[11,1,27,15,19,11],[10,-5,37,13,15,12],[-8,3,39,19,13,8,"lime"]]);
    mahogany("坂道にせり出す樹冠",781,-641,1.42,[5,0,16],[
      [-17,-3,28,18,15,11],[11,-2,26,20,12,15],[-2,7,37,18,16,11],[18,0,42,15,13,8]]);
    mahogany("丘の裾の若木",1028,-174,1.28,[6,2,13],[
      [-9,3,27,14,9,13],[13,-2,23,17,12,11],[8,4,35,15,12,10]]);
    mahogany("牧草地の西の木",1329,75,1.72,[-3,-2,20],[
      [-11,-6,33,18,14,12],[14,3,30,17,14,13],[-11,8,36,19,15,12],
      [3,0,44,20,16,12],[4,6,53,12,11,6,"lime"]]);
  }

  function edges(put,ground){
    // 石垣と木柵は折れごとに斜面の高さを読み、敷地への出入り口は開ける。
    function boundary(label,points,stone){
      const scale=1.42;
      for(let i=1;i<points.length;i++){
        const [a,b]=points[i-1],[u,v]=points[i],x=(a+u)/2,y=(b+v)/2;
        const axis=heading+90+Math.atan2(v-b,u-a)*180/Math.PI;
        const half=Math.hypot(a-u,b-v)/2/scale;
        const delta=(ground.elevation(u,v)-ground.elevation(a,b))/scale;
        const p=[];
        if(stone){
          for(let j=0;j<6;j++){
            const x0=half*(j/3-1),z=5+(i*5+j*7)%4+delta*(j/5-.5);
            p.push(box(x0+half/6,0,z/2,half/6+.3,3.3,z/2,j%3?"sandstoneGray":"tan",.5));
            if(j!==3||i%2)p.push(box(x0+half/6,0,z,half/6+.2,3.6,1.2,"ash",.5));
          }
        }else{
          const z=delta/2;
          for(const h of [5,12])p.push(rod(-half,0,h-z,half,0,h+z,1.15,h===5?"wood":"tan"));
          p.push(rod(-half,0,0,-half,0,15-z,1.65,"umber"));
          if(i===points.length-1)p.push(rod(half,0,0,half,0,15+z,1.8,"umber"));
        }
        put(label+i,x,y,scale,axis,p);
      }
    }
    boundary("旧作業場の囲い",[[-201,211],[-151,180],[-102,204],[-65,249],[-42,311]],true);
    boundary("坂沿いの石積み",[[101,-205],[165,-213],[221,-237],[262,-262]],true);
    boundary("窪地の木柵",[[159,557],[223,530],[284,537],[350,570],[408,608],[469,634]],false);
    boundary("刈り場の南の畔",[[478,661],[532,672],[591,677],[655,672],[725,651],[780,622]],true);
    boundary("牧草地の木柵",[[928,296],[984,337],[1045,360],[1077,356]],false);
    boundary("水槽の奥の柵",[[1051,58],[1091,-4],[1155,-38],[1217,-84],[1281,-121]],false);

    put("乾いた丘の低木", -171,97,1.42,280,[
      rod(0,0,0,5,4,15,3,"wood"),oval(-11,0,10,15,10,10,"moss"),
      oval(11,-2,12,16,12,12,"moss"),oval(2,2,20,15,10,8,"lime"),
      oval(18,4,17,3,3,4,"gold"),oval(13,10,14,4,3,3,"sun")]);
    put("沿道の張り出す枝",-173,-22,1.46,344,[
      rod(-4,1,0,-8,-2,21,3,"umber"),rod(-8,-2,15,8,4,28,2.4,"wood"),
      rod(-9,-1,14,-15,5,23,2.5,"wood"),oval(-16,2,22,15,12,12,"moss"),
      oval(12,2,27,18,16,13,"moss"),oval(0,-8,33,18,13,13,"lime")]);
    put("南の土手の石",-113,232,1.3,311,[
      oval(-9,1,5,12,8,7,"sandstoneGray"),oval(5,-3,5,9,7,8,"ash"),
      oval(16,-4,3,8,8,4,"moss"),rod(13,0,1,19,0,11,1.8,"lime")]);
    put("石壁の端に繁る草",85,-298,1.36,300,[
      oval(-6,-2,7,13,7,7,"moss"),oval(6,4,6,12,8,6,"lime"),
      rod(1,4,4,8,2,17,2,"moss"),rod(5,1,3,15,-4,14,1.7,"moss"),
      oval(-12,0,13,3,4,2,"sun")]);
    put("谷筋の枝垂れ",225,700,1.45,311,[
      rod(1,0,0,3,0,33,3.4,"umber"),rod(2,0,21,-12,3,33,2,"wood"),
      rod(3,1,24,19,3,35,2.1,"wood"),oval(-12,3,32,14,12,10,"moss"),
      oval(13,-4,39,17,16,13,"moss"),oval(1,9,44,15,10,11,"lime"),
      oval(22,2,32,8,10,10,"moss"),rod(16,4,37,22,8,19,2.7,"moss")]);
    put("斜面の岩と低木",311,664,1.6,329,[
      oval(0,0,6,16,14,9,"sandstoneGray"),oval(-13,-4,5,15,11,6,"tan"),
      oval(-9,7,7,16,6,7,"moss"),oval(12,0,13,13,10,11,"moss"),oval(21,7,10,8,7,9,"lime")]);
    put("牧草地の倒木",519,780,1.61,350,[
      rod(-22,4,4,17,-9,6,4.7,"wood"),rod(-12,0,5,-17,-5,14,2.1,"umber"),
      rod(5,-4,7,14,11,8,2.4,"umber"),oval(19,-10,6,2,5,4,"tan"),
      oval(18,4,5,11,9,6,"moss"),rod(14,8,1,23,4,13,1.6,"lime")]);
    put("谷の若い木",664,729,1.21,287,[
      rod(0,0,0,5,2,27,2.3,"wood"),rod(3,2,13,-11,-3,23,1.8,"umber"),
      oval(-9,-6,23,16,12,12,"moss"),oval(10,0,29,16,16,13,"moss"),
      oval(3,4,36,11,10,9,"lime"),oval(-11,7,27,8,8,6,"lime")]);
    put("刈り口の乾葉",901,406,1.3,38,[
      oval(-1,0,4,16,11,4,"tan"),oval(-2,1,9,12,10,6,"gold"),
      rod(6,0,12,-13,10,7,2,"tan"),rod(-7,-2,8,21,6,2,1.7,"gold"),
      rod(-5,-2,11,0,14,1,2,"gold"),rod(-5,0,15,-19,-3,2,1.9,"tan")]);
    put("柵内の日よけの木",1085,256,1.52,321,[
      rod(0,0,0,-2,0,21,3,"umber"),rod(-1,0,14,18,3,24,2,"wood"),
      rod(1,0,10,-15,-6,26,2.7,"wood"),oval(-14,-4,24,16,16,11,"moss"),
      oval(12,4,27,17,12,10,"moss"),oval(1,-5,35,19,12,9,"lime"),
      oval(0,6,30,11,13,12,"moss")]);
  }

  function cattleEgret(flap){
    const p=[oval(0,0,10,2.6,6.4,2.35,"iv"),rod(0,4,11,1,9,13,1.8,"iv"),
      oval(0,9,13,2.3,2.6,2,"iv"),rod(0,11,13,0,16,12,.95,"gold"),
      rod(-1,-3,9,-2,-11,8,.9,"bronze"),rod(1,-3,9,1,-10,8,.9,"bronze")];
    for(const side of [-1,1]){
      const lift=Math.sin(flap)*6,tip=lift+Math.sin(flap-.48)*3;
      const span=side*(15-3*Math.abs(Math.sin(flap)));
      for(const y of [-2,0,2,4]){
        p.push(rod(0,y,10,7*side,y+2,11+lift*.7,1.4,"iv"),
          rod(7*side,y+2,11+lift*.7,span+side*y*.37,y-2,11+tip,1.25,y===-2?"ash":"iv"));
      }
    }
    return p;
  }

  // 図鑑は拠点の描画に時刻を渡し、実戦は背景の更新時に時刻を渡す。
  function millClock(entry){
    return {...entry,build(art,kit){
      const windTime={seconds:null};
      const field=entry.build.call(this,art,{...kit,windTime});
      return {...field,
        drawEnemyFort(ctx,x,y,scale,seconds){
          if(seconds!==undefined)windTime.seconds=seconds;
          field.drawEnemyFort(ctx,x,y,scale);
        }};
    }};
  }

  const terrain=hillside(),fort=sugarMill();
  registerRegionalField(millClock(withJapanFortEntrance({
    country:"latam",id:18,place:"バルバドス",key:"morgan-lewis",
    name:"モーガン・ルイスの風車とキビ畑の丘",
    site:"モーガン・ルイスからチェリー・ツリー・ヒルに続く丘陵",
    landmark:"モーガン・ルイス製糖風車",
    description:"2004年の収穫の季節。モーガン・ルイスの丘では、海からの風で大きな白い帆を回し、サトウキビの汁を搾る実演が行われました。坂道は畑の間を曲がりながら、マホガニーの並ぶ丘の上へ続きます。",
    sources:[
      ["Barbados National Trust｜丘と集落を結ぶ緩斜面、石壁と保存状況","https://barbadosnationaltrust.com/morgan-lewis/"],
      ["Windmill World｜2004年の公開圧搾の日程","https://windmillworld.com/news/item224.htm"],
      ["Barbados National Trust｜高台の立地、稼働時の翼と横型ローラー","https://barbadosnationaltrust.com/history-of-sugar-mills/"],
      ["Visit Barbados｜四本の腕、歯車と屋根を振る尾桿","https://www.visitbarbados.org/morgan-lewis-sugar-mill"],
      ["Ken Hume『Woodland Heritage』｜珊瑚石の塔高、翼径、鉄帯の接合図","https://static1.squarespace.com/static/5aa8039750a54fa47a598182/t/5ade1a95f950b75296c3a516/1524505313125/wh_2010.pdf#page=48"],
      ["Owlsworth Conservation｜風車の補修材と木工","https://www.owlsworthconservation.co.uk/windmills"],
      ["Barbados Tourism Master Plan｜図72の白帆と入口、図84の煮詰め小屋跡","https://corporate.visitbarbados.org/wp-content/uploads/2016/08/TMP-Report-VI-Part-B.pdf#page=17"],
      ["Royal Museums Greenwich｜石塔の地上アーチと二輪の手車","https://www.rmg.co.uk/collections/objects/rmgc-object-1486549"],
      ["Windmill World｜モーガン・ルイスの歯車と裏手の搬入坂","https://windmillworld.com/world/barbados.htm"],
      ["Morgan Lewis Estate｜風車に隣接する煮詰め小屋の遺構","https://morganlewisbarbados.wordpress.com/"],
      ["Barbados By Drone｜帆の張り方、モクマオウ列、耕地を渡る白鷺","https://barbadosbydrone.com/drones/historic-morgan-lewis-windmill/"],
      ["Mapcarta・OpenStreetMap｜風車と北西の丘の位置関係","https://mapcarta.com/W403490949"],
      ["Great Runs｜風車からチェリー・ツリー・ヒルへの登りと分岐","https://greatruns.com/barbados-cherry-tree-hill-st-nicholas-abbey/"],
      ["Barbados.org｜丘のマホガニー並木と麓のサトウキビ","https://barbados.org/chtree.htm"],
      ["St. Nicholas Abbey｜農園のキビ畑と尾根を通る並木道","https://stnicholasabbey.com/plantation/estate"],
      ["Barbados.org｜グラビティ・ヒルの道路と周囲の起伏","https://barbados.org/gravity-hill-barbados.htm"],
      ["FAO バルバドス国別報告｜収穫期の東寄りの貿易風と丘陵","https://www.fao.org/fileadmin/templates/agphome/documents/PGR/SoW1/americas/BARBADOS.PDF#page=5"],
      ["BajanThings｜刈り取った茎の運搬、刈株と乾いた葉の山","https://bajanthings.com/plantation-life-in-barbados-1950s/"],
      ["Barbados Pocket Guide｜実演期の見学と周辺の酪農地","https://www.barbadospocketguide.com/our-island-barbados/heritage/morgan-lewis-windmill.html"]
    ],terrain,fort,fortScale,
    build(art,{renderer,model,sceneryFrame,windTime}){
      const ground=terrain.build(renderer,art.camera);
      const scene=createFieldScenery(ground,sceneryFrame,terrain.color,pitch);
      function put(name,u,v,size,angle,parts,surface=false){
        model(name,parts,angle,surface);
        scene.place(name,u,v,size,angle);
      }
      works(put);
      pasture(put);
      caneFields(put,ground);
      woods(put);
      edges(put,ground);

      function frame(parts,bounds,shadow){
        const sprite=renderer.sculpt(parts.join(";"),1,1,bounds);
        const canvas=document.createElement("canvas");
        renderer.drawStack(canvas,sprite,heading,{shadow});
        return {canvas,sprite,shadow};
      }
      const tower=frame(fort,{radius:79,height:82},true);
      const rotor=[],egret=[];
      const shaftX=-hubReach*Math.sin(yaw+wind),shaftY=hubReach*Math.cos(yaw+wind)*pitch;
      function print(ctx,part,x,y,s,remove=0){
        const {sprite,shadow}=part;
        let canvas=part.canvas;
        if(remove>=sprite.count)return;
        if(remove>0){
          canvas=document.createElement("canvas");
          renderer.drawStack(canvas,sprite,heading,{shadow,removeBottom:remove});
        }
        ctx.drawImage(canvas,Math.round(x-sprite.frameHalf*s),Math.round(y-sprite.floor*s),
          Math.round(canvas.width*s),Math.round(canvas.height*s));
      }
      return {...scene,terrain:ground,name:this.name,description:this.description,
        hasFortMotion:true,hasMotion:true,
        paintMotion(ctx,view,seconds){
          windTime.seconds=seconds;
          // シラサギは西の畑の上空を横切る。画面の上端と右端の外で飛行を一周させる。
          const t=seconds==null ? .37 : seconds%19/19;
          const u=203+t*998, v=-525+134*Math.sin(t*Math.PI);
          const height=96+8*Math.sin(t*Math.PI*4);
          const x=view.width/2-((u-500)*Math.sin(yaw)+v*Math.cos(yaw))*view.scale;
          const y=view.middle+(((u-500)*Math.cos(yaw)-v*Math.sin(yaw))*pitch-height)*view.scale;
          if(x>view.width+36||y< -40)return;
          const k=seconds==null?0:Math.floor(seconds*12)%8;
          egret[k]??=frame(cattleEgret(k*Math.PI/4),undefined,false);
          print(ctx,egret[k],x,y,view.scale*.94);
        },
        drawEnemyFort(ctx,x,y,scale){
          const s=scale*fortScale, seconds=windTime.seconds;
          // 12秒で一回転。四枚の帆は90°周期で同じ立体になる。
          const k=(15+Math.floor((seconds??0)*12))%36;
          rotor[k]??=frame(turningSails(k*Math.PI/72),{radius:56,height:120},false);
          const cut=ctx.fortCut?Math.floor(118*ctx.fortCut.progress):0;
          if(ctx.fortCut)ctx.fortCut.stamped=true;
          print(ctx,tower,x,y,s,cut);
          print(ctx,rotor[k],x+shaftX*s,y+shaftY*s,s,cut);
        }};
    }
  },threshold*fortScale)));
})();
