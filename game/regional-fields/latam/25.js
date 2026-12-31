"use strict";

(() => {
  const {box,oval,rod,taper}=fieldShapes;
  const {heading}=battleArt.camera, fortScale=1.94, foot=31;
  const {abs,cos,sin,PI,hypot,max,min}=Math;
  const ring=(x,y,z,r,w,m)=>`r ${x} ${y} ${z} ${r} ${w} z ${m}`;
  const {noise,hash}=createFieldTerrainGrid();

  // 南の玄関の下段は +y=26、主線から園路へ降り切った位置は +y=31。
  function devonHouse(){
    const p=[
      box(0,-4,2,31,17,2,"sandstoneGray"),box(0,-4,4,32,18,1,"iv"),
      box(0,-5,5,30,16,.5,"umber"),box(0,-2,16,22,14,11,"iv"),
      box(0,-4,16,32,18,1,"sandstoneGray"),box(0,-4,17,32,18,.5,"iv"),
      box(0,-5,18,30,16,.4,"steel"),box(0,-2,26,23,15,.55,"sandstoneGray"),
      box(0,-2,27,24,16,.55,"iv"),box(0,-2,28,24,16,.5,"stoneShade"),
      box(0,-2,29,24,16,.5,"iv")
    ];
    // 南面の上下に揃う六対の鎧戸と上げ下げ窓。
    for(const z of [10,22]){
      for(const x of [-18,-12,-6,6,12,18]){
        p.push(box(x,13,z,2.86,.67,4.55,"tan"),box(x,14,z,1.35,.6,3.95,"deepTeal"),
          box(x,15,z+1,1.3,.4,.48,"steel"),box(x-1,15,z+3,.44,.4,.86,"ice"));
        for(const a of [-2,0,2])for(const s of [-1,1])
          p.push(box(x+s*2,14,z+a,.45,.45,.4,"tea"));
        p.push(box(x,14,z-4,3,1.05,.52,"iv"));
      }
      for(const x of [-22,-15,-9,9,15,22])
        p.push(box(x,14,z,.55,1,5.1,"iv"),box(x,14,z+4,1.17,1.3,.55,"foam"));
      for(const s of [-1,1]){
        p.push(box(s*22,-2,z,.6,14,4.65,z===10?"patina":"iv"));
        for(const y of [-12,-5,2,9]){
          p.push(box(s*22,y,z,1,2.75,4.1,z===10?"umber":"tan"),
            box(s*23,y,z,.65,1.6,3.65,z===10?"charcoal":"deepTeal"),
            box(s*24,y,z+1,.35,1.5,.3,"steel"),box(s*24,y-1,z+3,.4,.54,.7,"ice"));
        }
      }
    }
    // 西の一階の柱間と東の丸い張り出し。両側のベランダの上は露天のテラス。
    p.push(taper(26,4,0,4,8,8,1.25,"sandstoneGray"),taper(26,4,4,1,9,9,1.21,"iv"),
      taper(26,4,15,2,9,9,1.21,"iv"),box(0,-21,14,9,5,14,"iv"),
      box(0,-26,21,4,1,4,"deepTeal"));
    for(const s of [-1,1]){
      for(const y of [-21,-13,-4,5,13]){
        const x=s===1&&y===5?34:s*31;
        p.push(rod(x,y,5,x,y,15,1.1,"iv"),box(x,y,6,1.3,1.35,1,"foam"),
          box(x,y,15,1.45,1.65,.55,"iv"));
      }
      for(const y of [-17,-9,0,9]){
        p.push(rod(s*31,y-4,12,s*31,y-1,15,.8,"iv"),
          rod(s*31,y+4,12,s*31,y+1,15,.8,"iv"));
      }
      for(const z of [8,21]){
        p.push(box(s*31,-4,z,.72,17,.55,"iv"),box(s*27,13,z,4,.55,.54,"iv"));
        for(let y=-21;y<=13;y+=2)p.push(box(s*31,y,z-1.5,.47,.45,1.75,"iv"));
        for(let x=23;x<=31;x+=2)p.push(box(s*x,13,z-1.5,.45,.47,1.75,"iv"));
      }
    }
    for(const x of [-20,-10,0,10,20])p.push(rod(x,-21,5,x,-21,15,1.15,"iv"));
    // 南のポーチを支える柱と階上の短い白い欄干。その奥が階段正面の扉。
    p.push(box(0,13,10,4,1,5,"umber"),box(0,15,9,3.4,1,4.15,"ink"),
      box(0,15,14,3,1,.8,"deepTeal"),box(0,13,22,3,1,4.2,"tea"),
      box(0,14,22,2.45,1,3.85,"deepTeal"),box(0,15,23,2.75,.45,.62,"foam"));
    for(const a of [-3,-1,1,3])p.push(rod(0,16,13,a,16,15-abs(a)*.2,.47,"iv"));
    for(const x of [-11,-6,6,11]){
      p.push(rod(x,17,5,x,17,15,1.02,"iv"),box(x,17,6,1.5,1.2,.95,"foam"),
        box(x,17,15,1.63,1.3,.56,"iv"));
    }
    p.push(box(0,15,2,12,3,2,"iv"),box(0,16,15,12,3,.5,"stoneShade"),box(0,16,16,13,4,.8,"iv"),
      box(0,16,17,12,3,.45,"sandstoneGray"),box(0,19,20,11,.63,.55,"iv"));
    for(let x=-11;x<=11;x+=2)p.push(box(x,19,18.5,.47,.47,1.66,"iv"));
    // 杉板の四つの寄棟をつなぎ、谷をはさんで棟木を二本見せる。
    function shingle(x,y,rx,ry,rise){
      const span=min(rx,ry)-.8;
      for(let k=0;k<rise;k++){
        const d=k*span/rise;
        p.push(box(x,y,30+k,rx-d,ry-d,.5,k===0?"stoneShade":"sandstoneGray"));
      }
      const sx=rx-span,sy=ry-span;
      p.push(rod(x-sx,y,30+rise,x+sx,y,30+rise,1,"foam"));
      for(const a of [-1,1])for(const b of [-1,1])
        p.push(rod(x+a*rx,y+b*ry,30,x+a*sx,y+b*sy,30+rise,.83,"steel"));
    }
    shingle(0,-21,10,6,4);
    shingle(0,-10,24,9,6);
    shingle(0,6,24,8,6);
    shingle(0,14,10,3,2);
    // 屋根窓は正面に一か所、脇の二か所は鎧戸の付いた通気口。
    p.push(box(0,10,34,3.5,2.5,2.5,"iv"),box(0,13,34,2,.5,1.55,"deepTeal"),
      box(0,14,34,.4,.4,1.65,"foam"));
    for(const s of [-1,1])p.push(rod(0,13,39,4*s,13,35,1,"foam"),
      rod(0,9,39,4*s,9,35,1,"slate"),box(-20,s*8-2,33,2,3,1.5,"steel"),
      rod(-22,s*8-2,36,-22,s*8-2+s*4,32,.87,"iv"));
    for(let i=0;i<4;i++)p.push(box(0,11,35+i,3.2-i,2,.53,"slate"));
    // 大理石の扇状階段。最下段から先へは踊り場を張り出さない。
    for(let i=0;i<5;i++){
      p.push(box(0,25-i*2,(i+1)/2,12-i*1.36,1,(i+1)/2,"sandstoneGray"),
        box(0,25-i*2,i+1,12-i*1.36,.65,.4,"ash"));
    }
    for(const s of [-1,1]){
      const side=[[6,17,9],[7,20,7.5],[9,22,6],[11,24,5],[14,25,4]];
      for(let j=0;j<side.length;j++){
        const [x,y,z]=side[j];
        if(j){
          const [a,b,c]=side[j-1];
          p.push(rod(s*a,b,c,s*x,y,z,.85,"iv"));
        }
        p.push(box(s*x,y,z/2,.62,.62,z/2,"iv"));
      }
      p.push(oval(s*14,25,5,1.45,1.4,1.5,"foam"));
    }
    return p;
  }

  // 馬車庫の厚いレンガ壁は大きなアーチを開けたまま、戸の内側に客席を移した。
  function carriageRoom(){
    const p=[box(0,0,1,32,17,1,"sandstoneGray"),box(0,0,10,31,16,9,"redTile"),
      box(0,0,19,33,18,1,"tan"),box(0,0,21,34,19,1,"umber")];
    for(const x of [-19,1,21]){
      p.push(box(x,15,7,6.4,3,6,"void"),oval(x,15,12,6.5,3.3,5.5,"void"),
        box(x,11,7,7,1.6,6,"deepTeal"),oval(x,11,12,7,1.6,6,"deepTeal"));
      for(let t=0;t<PI;t+=PI/12)
        p.push(rod(x+7*cos(t),17,12+6*sin(t),x+7*cos(t+PI/12),17,12+6*sin(t+PI/12),
          .97,t>1.4&&t<1.6?"iv":"tan"));
      p.push(box(x,16,11,6,.6,.7,"tan"),box(x,13,7,.55,1,5,"wood"));
    }
    for(const x of [-28,-9,11,30])p.push(box(x,17,10,1.6,1,9,"clay"),box(x,17,2,2,2,2,"tan"));
    p.push(box(-31,0,9,1,5,7,"umber"),box(-32,0,9,.55,4,6,"deepTeal"),
      box(-33,0,10,.5,4,.45,"tan"),box(-33,0,9,.45,.6,6,"wood"));
    for(let i=0;i<10;i++)p.push(box(0,0,22+i,34-i*1.8,19-i*1.95,.5,"slate"));
    p.push(rod(-16,0,32,16,0,32,1.2,"steel"),
      box(23,-7,28,4,3,6,"redTile"),box(23,-7,35,5,4,1,"clay"),
      box(23,-7,36,3,2,.55,"umber"));
    return p;
  }

  function bakery(){
    const p=[box(0,0,9,28,16,9,"iv"),box(0,0,2,29,17,2,"redTile"),
      box(0,0,19,32,20,1,"wood"),box(8,16,8,6,1,8,"umber"),
      box(8,17,7,5,.5,6.8,"deep"),box(-13,16,10,10,1,5,"tea"),
      box(-13,17,10,8,.65,4,"deepTeal"),box(-13,19,6,10,2,1,"tan"),
      box(-28,4,10,1,6,5,"wood"),box(-29,4,10,.7,5,4,"deepTeal")];
    for(let h=0;h<10;h++)p.push(box(0,0,20+h,32,20-2*h,.5,"redTile"),
      box(-28,0,20+h,.7,19-2*h,.5,"iv"));
    p.push(box(0,0,30,32,1,1,"clay"),box(17,-5,28,4,4,8,"clay"),
      box(17,-5,36,5,5,1,"redTile"),box(17,-5,38,3,3,1,"umber"));
    for(const x of [-20,-2,17])p.push(box(x,20,17,7.8,1.5,2.4,"gold"),
      box(x,22,17,4.6,.4,.63,"tea"));
    return p;
  }

  function scoops(){
    const p=[box(0,-2,9,29,14,9,"tan"),box(0,11,10,26,1,6,"deepTeal"),
      box(-29,-1,10,1,10,6,"deepTeal"),box(0,16,5,29,5,5,"iv"),
      box(0,17,10,30,5,1,"tea"),box(0,-1,19,32,18,1,"iv")];
    for(let k=0;k<9;k++)p.push(box(0,-1,20+k,32-k*1.95,18-k*1.85,.5,"patina"));
    for(let i=0;i<9;i++){
      const x=(i-4)*6.8,m=i%2?"foam":"sea";
      p.push(rod(x,12,19,x,23,16,3.45,m),box(x,23,15,3.4,1,1.6,m));
    }
    for(const x of [-27,-10,10,27])p.push(rod(x,20,0,x,20,17,1.2,"iv"));
    p.push(taper(0,22,17,10,1,4,1,"gold"),oval(-2,22,27,4,3,4,"pink"),
      oval(3,22,27,4,3,4,"foam"),oval(0,22,31,3,3,3,"tea"));
    return p;
  }

  // 東芝地の音楽堂は八角の床と開放した入口。ダンス広場と同じ軸に正面階段がある。
  function bandstand(){
    const p=[taper(0,0,0,3,24,23,1,"redTile"),taper(0,0,3,2,23,23,1,"umber"),ring(0,0,5,22,1.2,"tan")];
    const oct=(i,r,z)=>[r*cos((i+.5)*PI/4),r*sin((i+.5)*PI/4),z];
    for(let i=0;i<8;i++){
      const [x,y]=oct(i,21,0);
      p.push(rod(x,y,4,x,y,35,1.45,"iv"),rod(...oct(i,21,35),...oct(i+1,21,35),1.5,"iv"),
        rod(...oct(i,27,36),...oct(i+1,27,36),1.3,"foam"));
      if(i===1)continue;
      p.push(rod(...oct(i,21,10),...oct(i+1,21,10),1,"iv"));
      const [a,b]=oct(i+1,21,0);
      for(const k of [.25,.5,.75])p.push(rod(x+(a-x)*k,y+(b-y)*k,4,x+(a-x)*k,y+(b-y)*k,10,.8,"iv"));
    }
    p.push(taper(0,0,36,12,27,4,1,"patina"),taper(0,0,48,4,4,1,1,"deepTeal"),
      rod(0,0,51,0,0,55,1,"iv"),oval(0,0,55,1.7,1.7,1.8,"gold"));
    for(let i=0;i<8;i++)p.push(rod(...oct(i,27,37),...oct(i,3,49),.9,"steel"));
    for(let i=0;i<4;i++)p.push(box(0,30-i*2,(i+1)/2,8,1,(i+1)/2,"iv"));
    return p;
  }

  // 東の旧あずまやを改装したガラス張りの会場。高窓の下に縦長の窓を回す。
  function eastSuite(){
    const p=[box(0,0,2,30,22,2,"iv",2),box(0,0,12,28,20,9,"deepTeal",4),
      box(0,19,13,24,1.5,8,"steel"),box(-28,0,13,1,15,8,"steel"),
      box(0,0,22,32,23,1.5,"iv",4)];
    for(const x of [-24,-16,-8,0,8,16,24])p.push(box(x,21,13,1,1,9,"iv"),
      box(x+2,21,13,1,.45,8,"ice"));
    for(const y of [-16,-8,0,8,16])p.push(box(-29,y,13,1,1,9,"iv"),
      box(-29,y+2,13,.5,.75,8,"ice"));
    p.push(box(3,21,10,4,1,7,"umber"),box(3,22,10,3,.5,6.9,"deepTeal"),
      box(3,24,2,7,3,2,"ash"),box(3,28,1,8,2,1,"iv"));
    for(let h=0;h<9;h++)p.push(box(0,0,24+h,33-h*1.9,24-h*1.9,.5,"slate"));
    p.push(box(0,0,34,14,6,2,"deepTeal"),box(0,0,37,16,8,1,"iv"),
      box(0,0,39,12,5,1.1,"steel"),box(0,0,41,9,2,.65,"slate"));
    return p;
  }

  function southStage(){
    const p=[box(0,0,2,29,17,2,"redTile"),box(0,0,4,30,18,.7,"tea"),
      box(0,-16,12,29,1,8,"wood"),box(0,-14,12,24,1,7,"deepTeal"),
      box(0,18,23,32,1,1.7,"iv"),box(0,20,3,10,2,1,"tan"),box(0,24,1,11,2,1,"tan")];
    for(const s of [-1,1]){
      for(const y of [-16,0,16]){
        p.push(rod(s*28,y,4,s*28,y,23,1.45,"foam"),
          rod(s*28,y,16,s*28,y-5,22,1,"iv"),rod(s*28,y,16,s*28,y+5,22,1,"iv"));
      }
      p.push(rod(s*28,17,17,s*22,17,23,1.3,"iv"),
        box(s*28,0,9,1,17,.7,"iv"),box(s*19,16,9,8,1,.7,"iv"));
    }
    for(let i=0;i<12;i++)p.push(box(0,0,24+i,33-i*1.7,21-i*1.8,.5,"redTile"));
    p.push(box(0,0,36,15,1,1,"clay"),rod(-33,-21,24,-14,0,36,.85,"clay"),
      rod(-33,21,24,-14,0,36,.85,"clay"),rod(33,21,24,14,0,36,.85,"clay"));
    return p;
  }

  // 白い円池に、淡い金色の彫刻と貝殻状の受け皿を重ねる。水はすべて池の内周へ落とす。
  function fountain(){
    const parts=[
      taper(0,0,0,3,31,30,1,"sandstoneGray"),taper(0,0,3,3,30,30,1,"iv"),
      taper(0,0,5,1,27,27,1,"sea"),ring(0,0,7,29,1.48,"foam"),
      ring(0,0,6,26,1,"ice"),taper(0,0,6,3,11,9,1,"steel"),
      taper(0,0,9,10,7,3,1,"tan"),ring(0,0,11,6,.8,"iv"),
      oval(0,0,17,7,7,3,"gold"),taper(0,0,18,3,7,16,1,"iv"),
      taper(0,0,21,1,15,14,1,"ice"),ring(0,0,22,15,1.18,"foam"),
      taper(0,0,22,7,4,2,1,"tan"),oval(0,0,29,4,4,3,"gold"),
      taper(0,0,30,3,4,9,1,"iv"),ring(0,0,33,8,.96,"foam"),
      taper(0,0,33,5,2,1,1,"bronze"),oval(0,0,37,1.8,1.8,2.6,"gold")
    ];
    const paths=[];
    for(let i=0;i<8;i++){
      const a=(i+.41)*PI/4,c=cos(a),s=sin(a);
      parts.push(oval(15*c,15*s,21,1.7,1.7,1.5,"iv"),oval(6*c,6*s,13,1.5,1.5,3.8,"iv"));
      const jet=[];
      for(let j=0;j<=10;j++){
        const t=j/10,d=15.6+8*t;
        jet.push([c*d,s*d,22+5*t-20.75*t*t]);
      }
      if(i!==1&&i!==5)paths.push(jet);
      if(i%2===0){
        paths.push([[8*c,8*s,33],[10*c,10*s,32],[12*c,12*s,27],[12*c,12*s,22]]);
        paths.push([[0,0,40],[2*c,2*s,43],[4*c,4*s,43],[6*c,6*s,39],[6*c,6*s,33]]);
      }
    }
    return {parts,motion:{type:"fountain",paths,width:.66}};
  }

  // 南端の鉄門。扉は屋敷側へ九十度開き、石の門柱から透かし柵が続く。
  function gateLeaf(s){
    const p=[box(0,0,2,7,7,2,"sandstoneGray"),box(0,0,14,5,5,11,"redTile"),
      box(0,0,6,6,6,1,"iv"),box(0,0,24,6,6,1,"tan"),box(0,0,27,7,7,1,"iv"),
      taper(0,0,28,3,5,3,1,"iv"),oval(0,0,32,2.5,2.5,2.7,"gold")];
    for(const z of [4,9,20])p.push(rod(-s*5,-5,z,-s*5,-31,z,1.07,"charcoal"));
    for(let i=0;i<7;i++){
      const y=-6-i*4,h=22+.19*i*i;
      p.push(rod(-s*5,y,2,-s*5,y,h,.9,"charcoal"),oval(-s*5,y,h+1,1.2,1.3,1.9,"gold"));
      if(i)p.push(rod(-s*5,y,h-2,-s*5,y+4,h-2.37*i,.87,"bronze"));
    }
    return p;
  }

  function ironBay(){
    const p=[box(0,0,2,30,3,2,"redTile"),box(0,0,4,30,3,.6,"tan"),
      box(0,0,8,30,1,.7,"charcoal"),box(0,0,16,30,.9,.8,"bronze")];
    for(let x=-28;x<=28;x+=4)p.push(rod(x,0,4,x,0,18,.95,"charcoal"));
    p.push(box(29,0,10,2,3,10,"redTile"),box(29,0,21,3,4,1.2,"iv"));
    return p;
  }

  function terrace(){
    const p=[taper(0,0,0,3,5,4,1,"bronze"),taper(0,0,3,9,2,2,1,"bronze"),
      taper(0,0,12,2,13,13,1,"tan"),rod(0,0,13,0,0,35,1.4,"umber")];
    for(const [x,y] of [[-18,4],[5,18],[17,-5]]){
      p.push(box(x,y,7,5,5,.9,"wood"),box(x,y-4,12,5,.7,5,"wood"));
      for(const j of [-4,4])p.push(rod(x+j,y-3,0,x+j,y+3,7,.9,"bronze"),
        rod(x+j,y+3,0,x+j,y-3,7,.9,"bronze"));
    }
    p.push(taper(0,0,28,8,24,2,1,"sea"),ring(0,0,28,23,1.2,"iv"),oval(0,0,37,1.5,1.5,2,"wood"));
    for(let i=0;i<8;i++)p.push(rod(0,0,36,23*cos(i*PI/4),23*sin(i*PI/4),29,.95,"foam"));
    return p;
  }

  const parkSeat=[box(0,-4,8,17,1.7,.8,"tea"),box(0,0,8,17,1.6,.8,"wood"),
    box(0,4,8,17,1.5,.8,"tea"),box(0,-6,13,17,1,1.6,"wood"),box(0,-7,17,17,1,1.5,"tea")];
  for(const x of [-14,14])parkSeat.push(rod(x,-5,0,x,-7,18,1.1,"bronze"),
    rod(x,4,0,x,4,12,1.1,"bronze"),rod(x,-5,12,x,4,12,1.1,"bronze"));

  function urn(){
    return [taper(0,0,0,3,7,6,1,"ash"),taper(0,0,3,5,5,3,1,"iv"),
      taper(0,0,8,6,4,10,1,"iv"),ring(0,0,14,9,1.2,"foam"),
      oval(0,0,15,9,9,2,"umber"),rod(0,0,15,0,0,23,1.8,"wood"),
      oval(0,0,24,9,9,7,"deepTeal"),oval(-1,-1,26,8,8,7,"moss"),
      oval(-4,1,30,5,5,4,"lime"),oval(3,2,28,4,4,4,"moss")];
  }

  // ロイヤルパームの幹から葉柄を弓状に伸ばし、左右の小葉を軸先へ向けて垂らす。
  function palm(cx,cy,h,spray){
    const p=[taper(0,0,0,8,5,3.5,1,"tan"),rod(0,0,7,cx*.35,cy*.35,h*.6,3.25,"tan"),
      rod(cx*.35,cy*.35,h*.6,cx,cy,h-5,2.4,"sandstoneGray"),
      rod(cx*.8,cy*.8,h-10,cx,cy,h,2.85,"moss")];
    for(let i=11;i<h-10;i+=6){
      const d=i/h;
      p.push(ring(cx*d*d,cy*d*d,i,2.9-d*.7,.62,"sandstoneGray"));
    }
    for(const [bearing,length,rise,fall,tone] of spray){
      const c=cos(bearing*PI/180),s=sin(bearing*PI/180);
      const point=(t,v=0,z=0)=>[cx+c*length*t-s*v,cy+s*length*t+c*v,h+rise*4*t*(1-t)-fall*t*t+z];
      let prev=point(0);
      for(let i=1;i<=6;i++){
        const t=i/6,a=point(t),b=point(t-.11),w=sin(t*PI*.91)*4.3;
        p.push(rod(...prev,...a,1.38,tone));
        for(const side of [-1,1])p.push(rod(...b,...point(t,side*w,-w*.87),1.2,i<3?"moss":tone));
        prev=a;
      }
    }
    return p;
  }
  const avenue=palm(-2,1,46,[
    [-154,27,5,10,"deepTeal"],[-111,22,6,5,"moss"],[-59,26,8,6,"moss"],[-14,30,5,12,"moss"],
    [31,24,5,8,"moss"],[79,28,7,13,"moss"],[120,23,6,10,"deepTeal"],[174,26,6,7,"moss"],
    [9,16,11,-4,"lime"],[141,14,10,-8,"lime"],[-85,10,8,-12,"moss"]
  ]);
  const arcPalm=palm(4,2,45,[
    [-168,30,8,8,"moss"],[-122,24,9,1,"moss"],[-82,26,4,10,"deepTeal"],[-27,25,4,13,"moss"],
    [10,27,7,8,"moss"],[47,22,9,-2,"lime"],[104,28,6,9,"deepTeal"],[144,24,4,14,"moss"],
    [177,19,10,-2,"lime"],[-40,14,8,-10,"lime"],[100,9,8,-11,"moss"]
  ]);
  const smallPalm=palm(-5,-3,30,[
    [-155,21,8,5,"lime"],[-100,25,6,5,"moss"],[-51,27,8,-2,"moss"],[18,26,9,8,"lime"],
    [50,24,5,11,"moss"],[72,25,5,8,"moss"],[122,26,6,2,"moss"],[173,23,5,10,"deepTeal"],
    [150,14,9,-9,"lime"],[22,11,9,-13,"moss"]
  ]);

  // 大木の板根は根元で厚みを持たせ、地面へ向けて低くなる三角のひれを立てる。
  function silkCotton(){
    const p=[taper(0,0,0,16,9,5,.87,"stoneShade"),rod(0,0,10,-1,0,35,5.3,"sandstoneGray"),
      rod(-4,3,5,-4,3,34,2.4,"stoneShade"),rod(1,0,11,2,2,30,2,"tan")];
    for(const [x,y,z] of [[-22,6,23],[-15,-11,12],[3,-19,17],[17,-3,21],[18,11,14],[-3,21,24]]){
      for(let k=0;k<=5;k++){
        const t=k/5;
        p.push(rod(0,0,z*t,x*(1-t),y*(1-t),1,2.15-t*.6,k===5?"sandstoneGray":"stoneShade"));
      }
      p.push(rod(0,0,z,x,y,1,1.8,"sandstoneGray"));
    }
    for(const [x,y,z,r] of [[-20,-8,40,4],[-22,8,42,3],[11,-18,44,3],[20,9,38,3.7],[4,17,43,3],[-5,-4,51,4]])
      p.push(rod(-1,0,24,x*.62,y*.62,z-8,r,"sandstoneGray"),
        rod(x*.62,y*.62,z-8,x,y,z,r*.7,"stoneShade"));
    for(const v of [[-21,-7,42,13,13,7,"deepTeal"],[6,-19,45,18,13,8,"moss"],
      [20,7,40,14,12,7,"deepTeal"],[-18,11,42,15,13,8,"moss"],[0,18,43,17,13,9,"deepTeal"],
      [10,10,48,18,13,9,"moss"],[-4,-1,51,19,18,9,"moss"],[-21,-4,49,12,12,6,"moss"],
      [-10,13,49,14,12,6,"moss"],[-6,-11,55,12,11,5,"lime"],[18,0,51,12,11,6,"moss"],
      [-10,19,51,8,6,4,"lime"],[-25,10,48,7,7,5,"lime"],[15,5,54,10,7,4,"lime"],
      [0,0,57,8,10,4,"moss"],[-18,19,43,10,7,6,"deepTeal"],[-14,22,46,8,7,6,"moss"],
      [-29,11,43,6,6,4,"deepTeal"],[-26,-12,44,8,9,7,"moss"],[18,-12,50,7,8,5,"lime"],
      [26,-4,47,8,7,6,"moss"],[17,16,41,9,10,6,"deepTeal"],[11,23,44,9,8,7,"moss"],
      [14,25,48,6,6,4,"lime"],[2,26,45,7,6,4,"moss"],[-18,-8,53,6,6,4,"lime"]])p.push(oval(...v));
    return p;
  }

  function guaiac(){
    const p=[rod(-2,0,0,-4,1,17,4,"umber"),rod(-3,0,8,10,3,24,3,"wood"),
      rod(-4,1,15,-18,6,24,2.7,"wood"),rod(5,2,18,18,-10,24,2,"wood"),
      rod(-3,1,15,-10,-13,28,2.3,"wood"),rod(-5,0,17,3,8,35,3,"umber"),
      oval(-16,7,24,14,12,8,"deepTeal"),oval(16,-8,26,16,13,9,"deepTeal"),
      oval(-11,-13,29,17,14,8,"moss"),oval(11,11,27,16,15,10,"moss"),
      oval(-9,7,32,17,16,10,"moss"),oval(4,-3,36,16,14,8,"moss"),
      oval(-2,16,33,8,8,5,"deepTeal"),oval(19,0,30,10,8,7,"moss")];
    for(const [x,y,z] of [[-16,8,41],[-10,13,42],[9,10,37],[22,4,36],[16,-6,40],[-6,-7,43],[-21,16,35],
      [-23,-12,35],[5,18,37],[9,-3,43],[-10,22,35],[-4,13,39],[20,1,36],[6,-14,39]])
      p.push(oval(x,y,z,3.2,2.7,2.2,"lil"),oval(x-2,y+1,z+.5,1.7,2,1.3,"ice"));
    return p;
  }

  const geiger=[
    rod(3,-1,0,-1,0,16,2.6,"wood"),rod(-1,0,10,11,0,19,2,"wood"),
    rod(-1,0,11,-12,3,19,1.9,"umber"),oval(-10,4,18,12,9,7,"deepTeal"),
    oval(10,-2,20,13,12,8,"moss"),oval(-5,-5,24,12,12,7,"moss"),
    oval(3,6,24,13,10,6,"moss"),oval(-12,5,25,6,7,5,"lime"),
    oval(-15,9,27,3,3,3,"red"),oval(5,11,28,4,4,3,"sun"),oval(14,0,26,3,4,3,"red"),
    oval(-6,-6,31,4,3,3,"sun"),oval(-5,5,30,3,3,3,"red"),oval(12,-7,27,4,4,3,"sun")
  ];
  const mahoe=[
    rod(-2,0,0,-3,2,22,3,"wood"),rod(-3,2,16,11,1,33,2,"wood"),rod(-3,2,17,-11,-6,30,2.6,"umber"),
    rod(-4,2,20,0,3,41,2.2,"wood"),oval(-9,-5,30,15,11,11,"deepTeal"),
    oval(11,2,31,14,13,11,"moss"),oval(-8,6,34,16,14,10,"moss"),
    oval(0,-3,42,14,14,11,"moss"),oval(-9,5,42,8,8,6,"lime"),
    oval(6,-5,48,7,9,5,"lime"),oval(15,8,40,3,3,3,"gold"),oval(-10,14,40,3,3,2,"sun")
  ];
  const spires=[
    rod(0,0,0,1,0,33,2,"wood"),oval(0,0,23,10,11,20,"deepTeal"),oval(-2,0,33,8,8,16,"moss"),
    taper(-1,0,36,17,6,1,1,"moss"),oval(-6,0,29,4,7,13,"moss"),
    rod(15,4,0,16,4,20,1.8,"wood"),oval(16,4,18,7,7,16,"deepTeal"),
    oval(15,3,23,6,6,15,"moss"),taper(15,3,29,10,4,1,1,"lime")
  ];

  const anthurium=[
    oval(-17,2,5,13,9,6,"deepTeal"),oval(-5,1,6,14,10,7,"moss"),
    oval(14,-2,4,15,10,6,"deepTeal"),oval(22,4,5,10,8,5,"moss"),
    rod(-23,2,4,-29,3,14,2.6,"moss"),rod(-17,0,5,-12,0,16,2.5,"lime"),
    rod(0,0,6,-3,-4,15,2.5,"lime"),rod(7,0,6,13,3,14,2,"lime"),
    rod(19,1,4,25,2,13,2.2,"moss"),oval(-18,0,13,3,4,4,"red"),
    oval(-9,6,11,3,3,4,"berry"),oval(2,3,12,3.2,3.8,5,"red"),
    oval(12,-3,14,3,3,4,"berry"),oval(19,3,11,3,4,4,"red"),oval(26,4,10,2,3,3,"apr")
  ];
  const croton=[
    oval(-14,2,4,13,8,5,"moss"),oval(4,-3,5,13,10,6,"deepTeal"),
    oval(17,4,5,12,9,6,"moss"),rod(-18,3,1,-20,5,12,2.8,"gold"),
    rod(-12,0,2,-7,1,14,2.6,"lime"),rod(-12,0,2,-14,0,11,2.9,"sun"),
    oval(-4,7,7,5,4,4,"red"),rod(1,-4,6,-5,-9,11,2.7,"lime"),
    rod(6,-2,3,8,-3,13,2.7,"sun"),rod(13,2,5,10,-1,13,2.5,"gold"),
    rod(19,5,5,25,5,11,2.9,"lime"),oval(15,1,12,3.8,4,4,"red")
  ];
  const limestone=[
    oval(-10,5,4,14,8,6,"sandstoneGray"),oval(4,0,7,13,12,10,"steel"),
    oval(15,7,3,8,7,5,"ash"),oval(-5,-4,7,11,11,8,"moss"),
    oval(11,12,3,10,6,5,"moss"),rod(-12,0,4,-18,-2,16,2.1,"lime"),
    rod(-8,0,4,-4,-3,21,2.7,"moss"),rod(-13,-2,5,-24,-4,13,2.3,"moss")
  ];
  const lowHedge=[
    box(0,0,5,30,9,5,"deepTeal",3),box(-4,0,9,26,9,4,"moss",3),
    box(17,0,9,13,9,5,"moss",4),oval(-8,4,13,12,5,2,"lime"),
    oval(17,-1,14,10,6,2,"lime")
  ];

  // 門の側から見て左が西（+v）。西へ振った噴水の花壇は石の斜路と直交する軸で割る。
  const fountainU=370,fountainV=348, root13=Math.sqrt(13), bend=2/root13, turn=3/root13;
  const floorU=547, bandV=-371,gateU=1195;
  const colors={
    grass:"#87b860",blade:"#95c16a",fresh:"#a6c875",fern:"#739f59",lawn:"#7fac55",mow:"#8eb75b",goldGrass:"#bfc966",
    edge:"#659752",bush:"#457c56",fernShade:"#44724a",trunk:"#927149",woodland:"#4d815d",grove:"#568d5e",
    limestone:"#ebd6ad",tile:"#e0c6a0",cream:"#f3e1bd",grout:"#c3a482",honey:"#cda077",
    brick:"#c98163",copper:"#b87056",earth:"#99634f",peach:"#dc9a70",rose:"#b36b56",
    pebble:"#b4a997",marl:"#cebea3",shadow:"#62645a",gravel:"#c8b497",asphalt:"#898d89",curb:"#d6c7ae"
  };
  const walkableMaterials=new Set(["grass","blade","fresh","fern","lawn","mow","edge","goldGrass","limestone","tile","cream",
    "grout","honey","brick","copper","earth","peach","rose","pebble","marl","gravel","curb"]);
  const mod=(a,n)=>a-n*Math.floor(a/n);
  function stone(x,y,f){
    const r=Math.floor(y/16),s=x+((r&1)*15);
    if(mod(s,31)<2.5||mod(y,16)<1.7)return "grout";
    return hash(Math.floor(s/31),r)>.52?"limestone":f>.9?"cream":"tile";
  }
  function brick(x,y){
    const m=Math.floor(y/11),s=x+(m&1)*11;
    return mod(s,23)<2.3||mod(y,11)<1.35?"earth":hash(Math.floor(s/23),m)<.31?"peach":"brick";
  }

  // 地面に落ちる大樹の木陰。芝の変化だけを植栽の足元に寄せ、石の園路の色は残す。
  const shadeBeds=new Map();
  function shade(u,v,r){
    for(let i=Math.floor((u-r)/128);i<=Math.floor((u+r)/128);i++){
      for(let j=Math.floor((v-r)/128);j<=Math.floor((v+r)/128);j++){
        const key=i*64+j;
        if(!shadeBeds.has(key))shadeBeds.set(key,[]);
        shadeBeds.get(key).push([u,v,r*r]);
      }
    }
  }
  function shadeLevel(u,v,leaves){
    const list=shadeBeds.get(Math.floor(u/128)*64+Math.floor(v/128));
    if(!list)return 0;
    let amount=0;
    for(const [x,y,rr] of list){
      const d=((u-x)**2+(v-y)**2)/rr;
      if(d<leaves+.55)amount=max(amount,(1.26-d)*leaves);
    }
    return amount;
  }

  function groundAt(u,v){
    const wet=noise((u+700)/93,(v+330)/109),fine=noise((u+300)/12,(v+512)/13);
    const a=abs(v),d=u-fountainU,e=v-fountainV, dist2=d*d+e*e;
    const long=d*bend+e*turn,across=e*bend-d*turn,p=abs(long),q=abs(across);
    const floor=(u-floorU)**2+(v-bandV)**2;
    const grass=wet+fine*.4, mown=grass<.43?"fern":grass<.76?"lawn":grass<1.04?"mow":"blade";
    let material=grass<.37?"fern":grass<.66?"grass":grass<1?"blade":"fresh",z=0;
    if(u>gateU+50){
      const shoulder=gateU+132+.15*v;
      if(abs(u-shoulder)<52)return {z:0,material:abs(u-shoulder)>44?"curb":fine>.82?"pebble":"asphalt"};
      if(u<shoulder-50&&a<84)return {z:0,material:fine<.4?"gravel":"marl"};
    }
    // 花木と大樹の下に残る濃い芝と、庭園の外周の根上がり。
    const edge=max(v-780-.19*(u-460),-v-668-.16*(u-460),-u-231,u-1355);
    if(edge>0){
      material=grass<.5?"fernShade":grass<.74?"woodland":grass<.97?"grove":"edge";
      z=3.5*Math.round(min(1,edge/100)*(1+4*wet));
    }
    if(u<102&&v>114&&v<354&&u> -158){
      // 旧馬車庫の赤い内庭から舗装を一段淡くして本館の脇へつなぐ。
      material=brick(u+v*.48,v-u*.48);
      if(u>76||v<137||v>330)material="copper";
      if(abs(u+22)<67&&abs(v-243)<68&&hypot(u+22,v-243)>56)material="rose";
    }
    if(u<110&&u> -203&&v<155&&v> -164){
      material=stone(u,v,fine);
      if(u< -69&&abs(v)>74&&abs(v)<131)material=mown;
      if(u< -62&&a>133)material="brick";
    }
    // 北芝地の店と東のパン店を結ぶ細いレンガ道。
    if(u< -92&&u> -118&&v< -15&&v> -265||
      u>= -118&&u<203&&abs(v+249)<15||
      u>=192&&u<364&&abs(v+249+(u-192)*.213)<15||
      u>108&&u<247&&v> -312&&v< -205||
      u>208&&u<241&&v>= -249&&v< -31){
      material=brick(v,u);
    }
    if(((u-3)/26)**2+((v-141)/23)**2<1||((u+27)/42)**2+((v+96)/22)**2<1)material="fern";
    if(u>=92&&u<700&&a<198&&(u<208||u>=241||v>= -31)){
      const border=abs(a-145)+.32*abs(u-352);
      material=mown;
      if(border<73)material=wet<.55?"lawn":"fern";
      if(abs(a-96)<5&&u<537&&u>152&&v>0)material="edge";
    }
    // 石の主園路と、石段前・噴水の分岐に入った色石の縁。
    const aisle=30+max(0,48-abs(138-u))*.32+max(0,1-abs(u-601)/57)*11+
      max(0,min(31,(u-960)*.126));
    if(u>=65&&u<=gateU+51&&a<aisle+11){
      material=a>aisle+6?"cream":a>aisle?"honey":stone(u,v+8,fine);
    }
    if(u>120&&v>16&&v<659&&p<415&&q<201){
      const radius=Math.sqrt(dist2),far=long>0?249:320;
      // 四隅の花壇は円形の水盤を囲むように円弧で切り取る。
      const bed=min(radius-99,q-31,p-20,far-p,173-q);
      if(bed>=0){
        const point=min(bed,((far-p)+(173-q))*.68-30);
        material=point<0?mown:point<6&&v>224?"bush":point<13?"edge":point<19?"fern":point<25?"mow":mown;
        if(point>0&&point<11&&v>224)z=3.5;
      }
      if(q>24&&q<43&&radius>=97&&long<253)material=grass>.81?"mow":"goldGrass";
      if(q<=24||p<17&&q<202||radius<=97){
        material=q>21&&radius>97?"grout":stone(long+across,long-across,fine);
        if(radius<98){
          material=radius>90?"honey":radius>84?"cream":radius>75?"tile":radius>69?"grout":"limestone";
        }
      }
    }
    if(p<16&&q>=193&&v>32&&v<585)material=brick(across,long);
    // 東庭の円形ダンスフロアのレンガを同心円に積み、緑地の中の曲線園路へつなぐ。
    if(v< -185&&v> -610&&u>244&&u<926){
      const round=hypot((u-560)*.78,(v+400)*1.18);
      if(round<193)material=mown;
      if(abs(round-205)<13)material=abs(round-205)>10?"copper":brick(v,u);
      if(u>414&&u<580&&abs(v-bandV)<19||u>=670&&u<774&&v< -494&&v> -601||
        u>=664&&u<710&&v>= -495&&v< -456)material=brick(v,u);
      if(floor<94*94){
        const r=Math.sqrt(floor);
        material=r>88?"earth":r>81?"cream":r>73?"copper":r<10?"limestone":mod(r,16)<2?"copper":r<36?"peach":"brick";
      }
    }
    // 南芝地の弧状の歩道をあずまやの階段と東庭の円形広場へつなぐ。
    if(u>479&&u<941){
      const walk=777-.00059*(v-151)**2;
      if(v> -391&&v<595&&abs(u-walk)<16)material=abs(u-walk)>12?"earth":brick(v,u);
      if(v>352&&v<406&&u>=742&&u<849)material=stone(v,u,fine);
    }
    if(long>=264&&long<=357&&q<28)material=brick(across,long);
    if(u>573&&u<682&&abs(v-589+(u-675)*.62)<17)material=brick(u,v);
    if(dist2>28900&&u>148&&((u-557)/106)**2+((v-682)/89)**2<1+wet*.35){
      material=grass<.63?"trunk":grass<.9?"fernShade":"edge";
    }
    if(u>gateU-35&&u<gateU+18&&a>=66)material=a<82?"pebble":grass<.76?"grove":"edge";
    if(u>950&&u<1160&&a>50&&a<682&&abs(u-1014-.17*a)<17)material=brick(v,u);
    if(material==="grass"||material==="blade"||material==="fresh"||material==="lawn"||material==="mow"){
      const shade=shadeLevel(u,v,.45+fine*.5);
      if(shade>.06)material=shade>.56?"edge":"fern";
    }
    return {z,material};
  }
  const terrain={
    base:"land",color:colors.grass,floorColor:colors.grass,colors,walkableMaterials,features:[],sample:groundAt,
    build(renderer,camera){return bakeRegionalSurface(renderer,camera,this,370,3,[.74,.85,.93,1,1.07,1.16,1.26]);}
  };

  const pool=fountain(),fort=devonHouse();
  const models=new Map(),lots=[];
  function put(label,parts,u,v,size,angle=0,radius=0,motion){
    models.set(label,parts);
    lots.push([label,u,v,size,heading+angle,motion]);
    if(radius)shade(u+6*size,v+3*size,radius*size);
  }
  const palmRow=(u,v,s,a)=>put("ロイヤルパーム",avenue,u,v,s,a,26);
  const bent=(u,v,s,a)=>put("園路に傾くヤシ",arcPalm,u,v,s,a,24);
  const fan=(u,v,s,a)=>put("低いヤシ",smallPalm,u,v,s,a,22);
  const orange=(u,v,s,a)=>put("コルディア",geiger,u,v,s,a,19);
  const tall=(u,v,s,a)=>put("ブルーマホー",mahoe,u,v,s,a,20);
  const cypress=(u,v,s,a)=>put("刈り込んだ常緑樹",spires,u,v,s,a,15);
  const leaves=(u,v,s,a)=>put("クロトン",croton,u,v,s,a);
  const flowers=(u,v,s,a)=>put("アンスリウム",anthurium,u,v,s,a);
  const bench=(u,v,s,a)=>put("庭の長椅子",parkSeat,u,v,s,a);
  const hedge=(u,v,s,a)=>put("生垣",lowHedge,u,v,s,a);
  const rock=(u,v,s,a)=>put("庭石とシダ",limestone,u,v,s,a);
  const planters=urn();
  const pot=(u,v,s)=>put("白い花鉢",planters,u,v,s);

  // 西の中庭と北の芝地。
  put("旧馬車庫の飲食店",carriageRoom(),-68,218,1.97);
  put("傘の下のテーブル",terrace(),23,230,1.32,-12);
  put("アイスクリーム店",scoops(),-142,18,1.53);
  put("旧台所のパン店",bakery(),160,-254,1.59);
  orange(3,141,1.34,-38);
  bench(64,294,1.07,180);
  leaves(-98,108,1.13,-12);
  cypress(-90,327,1.51,-7);
  tall(-207,-46,1.73,12);
  fan(-152,118,1.4,5);
  flowers(-146,-115,1.02,3);
  tall(-88,-173,1.69,-43);
  leaves(-21,-104,1.26,0);
  cypress(-41,-75,1.17,2);
  pot(9,-102,1.07);
  rock(-267,63,1.36,-28);
  tall(-223,174,1.91,44);
  cypress(-5,-222,1.34,6);
  hedge(-17,-290,1.2,90);
  hedge(57,-290,1.2,90);
  orange(36,-219,1.16,-18);

  // 水盤の縁からは扇状に園路を取り、低い花を屋敷側、高いヤシを外縁へ置く。
  put("彫刻の噴水",pool.parts,fountainU,fountainV,1.79,0,0,pool.motion);
  bent(112,383,1.94,19);
  palmRow(290,475,2.02,-24);
  bent(594,445,2.02,-39);
  fan(536,352,1.4,11);
  cypress(74,449,1.14,12);
  pot(258,297,1.02);
  pot(376,258,1.02);
  pot(379,462,1.15);
  pot(477,392,1.15);
  leaves(197,260,1.1,143);
  flowers(214,335,1.25,56);
  flowers(535,283,1.22,56);
  leaves(486,318,1.16,-34);
  leaves(390,535,1.39,-34);
  flowers(504,468,1.14,145);
  rock(152,513,1.31,18);
  bench(169,437,1.24,56.31);
  bench(632,356,1.26,146.31);

  // 東の芝地。音楽堂の階段は円形広場の中心に、会場の階段はレンガの枝道に向く。
  put("東芝地の音楽堂",bandstand(),411,bandV,1.5);
  put("ユソウボク",guaiac(),440,-493,2.03,27,28);
  put("エドワード・シアガ・スイート",eastSuite(),688,-558,1.73);
  bent(328,-253,1.76,-17);
  palmRow(768,-260,2.21,34);
  cypress(210,-386,1.52,11);
  fan(260,-361,1.59,38);
  orange(257,-229,1.18,70);
  flowers(97,-208,.73,90);
  leaves(285,-307,1.31,-22);
  hedge(344,-413,1.18,16);
  hedge(400,-475,1.18,67);
  hedge(531,-545,1.32,83);
  hedge(646,-619,1.08,101);
  tall(582,-609,1.87,5);
  fan(528,-493,1.61,-23);
  orange(621,-481,1.48,-16);
  flowers(776,-474,1.35,-19);
  flowers(527,-248,1.11,91);
  leaves(641,-222,1.05,64);
  bench(460,-265,1.35,-105);
  bench(608,-273,1.26,-124);
  pot(657,-420,1.28);
  pot(661,-322,1.28);
  tall(853,-502,2.48,2);
  orange(919,-414,1.81,21);
  fan(783,-415,1.76,-36);
  rock(739,-435,1.51,36);
  cypress(711,-343,1.68,7);
  leaves(760,-359,1.36,25);
  tall(481,-686,2.57,-25);
  cypress(733,-714,1.8,32);
  bent(780,-601,2.05,18);
  hedge(825,-575,1.5,-32);
  palmRow(920,-265,2.09,-25);
  hedge(866,-215,1.28,91);
  flowers(994,-241,1.5,-20);
  bench(1026,-352,1.18,0);
  fan(1096,-314,1.57,25);

  // 南芝地。巨木の板根の下は踏み固められた土。舞台は北の散策路へ開く。
  put("板根の広がるパンヤノキ",silkCotton(),486,734,2.77,-6,33);
  put("南芝地の屋外舞台",southStage(),836,380,1.89,180);
  orange(131,626,1.69,-56);
  palmRow(250,601,2.17,43);
  flowers(288,670,1.6,-12);
  rock(388,711,1.68,-27);
  tall(196,805,2.38,18);
  fan(379,851,2.06,-28);
  leaves(461,836,1.58,-36);
  orange(610,799,1.97,16);
  rock(687,851,1.67,10);
  tall(756,726,2.08,45);
  fan(684,651,1.84,6);
  flowers(652,537,1.62,22);
  cypress(776,546,1.92,11);
  bench(718,303,1.38,-170);
  leaves(646,255,1.25,92);
  leaves(748,464,1.25,-16);
  flowers(826,285,1.27,92);
  rock(898,475,1.64,32);
  palmRow(1005,469,2.16,-4);
  leaves(1016,358,1.46,-23);
  bench(1007,273,1.28,-13);
  flowers(961,259,1.23,49);
  cypress(1119,279,1.53,14);
  tall(1135,454,2.3,7);

  // ホープ・ロード側の門とその両脇の鉄柵。
  const fence=ironBay();
  for(const s of [-1,1]){
    put(s===1?"東の門柱と鉄扉":"西の門柱と鉄扉",gateLeaf(s),gateU,-s*75,1.72);
    for(let i=0;i<(s===1?4:3);i++)
      put("石の土台の鉄柵",fence,gateU,s*(133+93*i),1.55,s===1?180:0);
  }
  orange(1137,154,1.67,9);
  fan(1124,-163,1.99,-35);
  flowers(1238,199,1.58,0);
  hedge(1232,301,1.69,0);
  orange(1280,372,1.7,22);
  bent(1448,165,2.14,-24);
  leaves(1453,59,1.58,-39);

  registerRegionalField(withJapanFortEntrance({
    country:"latam", id:25, place:"ジャマイカ",
    name:"デヴォン・ハウスとヤシの庭園",
    site:"キングストン、ホープ・ロードのデヴォン・ハウス",
    landmark:"デヴォン・ハウスの邸宅",
    description:"白い邸宅の両脇には、ベランダの上にテラスがある。大階段の先はヤシと噴水の庭。かつて馬車を置いた建物は今ではレストランで、東の芝生には音楽堂と丸いダンス広場がある。",
    sources:[
      ["建築調査（ASEE）｜南正面・東西の張り出し・寄棟屋根の図","https://peer.asee.org/graphical-simulation-for-learners-to-understand-the-construction-of-jamaica-s-paramount-treasure-the-devon-house.pdf"],
      ["ジャマイカ研究所｜正面階段・左右のテラス・鉄門と大木","https://www.acij-ioj.org.jm/wp-content/uploads/2022/03/FACT-SHEET-DEVON-HOUSE.pdf"],
      ["デヴォン・ハウス｜木造正面と扇形の欄間","https://devonhousejamaica.com/page/property-layout-achitecture"],
      ["施設案内｜整形式庭園・東庭の音楽堂と南芝地のあずまや","https://www.devonhouseja.com/venue"],
      ["催事会場案内｜三つの庭の広さと園路","https://www.devonhouseja.com/corporateandspecialevents"],
      ["会場写真集｜東の円形広場・噴水を囲む生垣と植木鉢","https://s3.amazonaws.com/travproconnect/1611944912-devon-house-wedding-packages-2020.pdf#page=3"],
      ["デヴォン・ハウス案内冊子｜噴水の像とパン店の看板","https://s3.amazonaws.com/travproconnect/1611945028-devon-house-brochure.pdf"],
      ["ジャマイカ国家遺産財団｜邸宅の用途と工芸店","https://www.jnht.gov.jm/site_devon_house.php"],
      ["Mapcarta｜ホープ・ロード側と周囲の街区","https://mapcarta.com/N290803586"],
      ["グロッグ・ショップ｜旧馬車庫と赤レンガの屋外席","https://www.devonhouseja.com/restaurantsandshops/grog-shoppe-restaurant"],
      ["Jamaica Great Houses｜旧台所と使用人棟の転用","https://jamaicagreathouses.com/devonhouse/index.html"],
      ["Jamaica Observer｜樹種と剪定後の植栽","https://www.jamaicaobserver.com/2023/06/20/forestry-dept-devon-house-playing-important-role-in-preserving-jamaicas-trees/"],
      ["The Gleaner｜改修後の舗装した中庭","https://past.jamaica-gleaner.com/article/lead-stories/20221224/no-regret"],
      ["ジャマイカ観光省｜東庭の改築と中庭の植え替え","https://www.mot.gov.jm/sites/default/files/public/minister_bartletts_sectoral_debate_opening_presentation_2023.pdf#page=51"],
      ["ジャマイカ国立図書館｜1958年の板葺きとヤシの位置","https://nljdigital.nlj.gov.jm/items/show/5284"],
      ["ジャマイカ国立図書館｜金属製の敷地門","https://nljdigital.nlj.gov.jm/items/show/1759"],
      ["Hospitality Jamaica｜ヤシの間の細長い常緑樹","https://hospitalityjamaica.com/epaper/20151216.pdf#page=16"],
      ["Island Routes｜噴水の白い円池と中央彫刻","https://cdn.sandals.com/islandroutes/views/certifiedpartners/certifiedpartnersThankyou/files/CPC_BOXILL_MILWOOD_PRESENTATION.pdf#page=25"],
      ["ジャマイカ政府広報｜芝地のベンチと屋根の補修","https://jis.gov.jm/tef-funds-beautification-of-heritage-tourism-sites/"],
      ["ジャマイカ政府広報｜北芝地のアイスクリーム店","https://jis.gov.jm/bigger-better-ice-cream-parlour-opens-devon-house/"],
      ["トリニダード・トバゴ教育省｜正面の白い植木鉢と二階欄干","https://learn.moe.gov.tt/pluginfile.php/2808483/mod_resource/content/1/Art%20Forms.pdf#page=3"]
    ],
    terrain,fort,fortScale,
    build(art,{renderer,model,stamp,sceneryFrame}){
      const ground=terrain.build(renderer,art.camera);
      const scene=createFieldScenery(ground,sceneryFrame,terrain.color,art.camera.pitch);
      model("デヴォン・ハウス",fort);
      for(const [name,parts] of models)model(name,parts);
      for(const lot of lots)scene.place(...lot);
      return {...scene,terrain:ground,name:this.name,description:this.description,
        drawEnemyFort(ctx,x,y,scale){stamp(ctx,"デヴォン・ハウス",x,y,scale*fortScale);}
      };
    }
  },foot*fortScale));
})();
