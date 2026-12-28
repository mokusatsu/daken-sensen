"use strict";

(() => {
  const heading=battleArt.camera.heading, fortScale=1.86;
  const yaw=heading*Math.PI/180, sine=Math.sin(yaw), cosine=Math.cos(yaw);
  const box=(x,y,z,rx,ry,rz,m,r=0)=>`b ${x} ${y} ${z} ${rx} ${ry} ${rz} ${r} ${m}`;
  const oval=(x,y,z,rx,ry,rz,m)=>`e ${x} ${y} ${z} ${rx} ${ry} ${rz} ${m}`;
  const rod=(x,y,z,ex,ey,ez,r,m)=>`l ${x} ${y} ${z} ${ex} ${ey} ${ez} ${r} ${m}`;
  const taper=(x,y,z,h,lo,up,d,m)=>`t ${x} ${y} ${z} ${h} ${lo} ${up} ${d} ${m}`;
  const clamp=(value,low,high)=>Math.max(low,Math.min(high,value));

  function thatch(width,depth,z){
    const p=[];
    for(let i=0;i<13;i++)p.push(box(0,0,z+i,width-i*.77,depth*(1-i/14),1,i<2?"wood":i%4?"tan":"tea"));
    return p;
  }
  function abomeyGate(){
    const p=[box(0,0,14,33,8,14,"clay"),box(0,0,28,34,10,2,"wood"),
      box(0,0,32,16,12,4,"tea"),...thatch(21,17,36),
      box(0,10,14,11,2,14,"wood"),box(0,13,13,9,1,13,"ink"),box(0,15,1,11,4,1,"tan"),
      box(0,13,32,12,1,3,"iv"),oval(0,14,32,3,1,3,"red")];
    for(const x of [-23,23]){
      p.push(box(x,5,16,10,8,16,"tea"),box(x,5,32,11,9,2,"clay"),box(x,5,35,9,8,1,"tan"),
        box(x,14,19,8,1,9,"iv"),oval(x,16,19,5,1,3,x<0?"sky":"red"),
        rod(x-3,16,18,x-3,16,13,1,"deep"),rod(x+3,16,18,x+3,16,13,1,"deep"),oval(x+4,16,23,2,1,2,"deep"),
        box(x,14,5,8,1,2,"red"));
    }
    return p;
  }
  function royalHall(){
    const p=[box(0,-6,14,32,16,14,"clay"),box(0,0,2,34,25,2,"tan"),...thatch(35,27,31)];
    for(const x of [-22,0,22])p.push(box(x,11,13,6,1,10,"wood"),box(x,11,26,7,1,2,"iv"));
    for(const x of [-30,-15,0,15,30])p.push(box(x,20,16,2,2,15,"red"),box(x,20,28,3,3,2,"iv"));
    return p;
  }
  function hall(){
    const p=[box(0,-3,10,29,12,10,"tea"),...thatch(34,19,22)];
    for(const x of [-21,0,21])p.push(box(x,10,8,4,1,8,"deep"),box(x,10,18,6,1,1,"iv"));
    for(const x of [-29,-10,10,29])p.push(box(x,15,11,1,1,11,"wood"));
    return p;
  }
  function iroko(){
    return [rod(0,0,0,2,-2,38,4,"wood"),rod(0,0,20,-18,5,35,3,"wood"),rod(0,0,26,18,2,43,3,"wood"),
      oval(-16,4,37,18,17,13,"moss"),oval(16,0,43,17,20,12,"moss"),oval(0,-7,48,21,21,12,"lime")];
  }
  function dwelling(){
    return [oval(0,0,9,16,16,10,"clay"),box(0,16,7,4,1,7,"wood"),
      ...Array.from({length:17},(_,i)=>oval(0,0,16+i,22-i*1.22,22-i*1.22,1,i<3?"wood":"tan"))];
  }
  function palm(){
    const p=[rod(0,0,1,5,1,32,2,"tea")];
    for(let i=0;i<9;i++){
      const x=12*Math.sin(i*.7),y=12*Math.cos(i*.7);
      p.push(rod(5,1,32,5+x,y,39,3,"moss"),rod(5+x,y,39,5+2*x,2*y,30+i%3,3,i%2?"lime":"moss"));
    }
    return p;
  }

  function makeTerrain() {
    const colors={ground:"#b9784d",earth:"#c38154",court:"#cf9866",path:"#a86c48",paving:"#d5a875",wall:"#d68d62",
      garden:"#97a45f",grove:"#607b4b",leaf:"#769252",shadow:"#765543",redsoil:"#a96849"};
    const walkableMaterials=["ground","earth","court","path","paving","garden","wall","redsoil"];
    const {noise,hash}=createFieldTerrainGrid();
    const poly=(u,v,points)=>{
      let inside=false;
      for(let i=0,j=points.length-1;i<points.length;j=i++) {
        const [a,b]=points[i],[c,d]=points[j];
        if((b>v)!==(d>v)&&u<(c-a)*(v-b)/(d-b)+a) inside=!inside;
      }
      return inside;
    };
    const distance=(u,v,a,b,c,d)=>{
      const dx=c-a,dy=d-b,t=clamp(((u-a)*dx+(v-b)*dy)/(dx*dx+dy*dy),0,1);
      return Math.hypot(u-a-t*dx,v-b-t*dy);
    };
    // 内外の土塀。各中庭の入口で壁を切り、門へ至る道を通す。
    const walls=[[31,-607,31,-55],[31,55,31,664],[31,-236,358,-236],[422,-236,864,-236],
      [31,-510,866,-510],[365,-510,365,-306],[867,-510,867,-235],[957,-589,957,-215],[957,-216,1279,-216],
      [31,298,172,298],[231,298,621,298],[621,298,621,662],[31,663,621,663],
      [306,371,306,663],[306,485,498,485],[553,485,621,485],[734,305,1143,305],[734,305,734,603]];
    function sample(u,v) {
      for(const wall of walls){
        const [a,b,c,d]=wall;
        if(u<Math.min(a,c)-6||u>Math.max(a,c)+6||v<Math.min(b,d)-6||v>Math.max(b,d)+6)continue;
        const post=Math.abs(u-a)+Math.abs(v-b)<12||Math.abs(u-c)+Math.abs(v-d)<12;
        return {z:post?49:35,material:"wall",wall};
      }
      const n=noise(u/58,v/61),grain=noise(u/18,v/21),lane=Math.abs(v-5*Math.sin((u-110)/160));
      if(u>20&&u<1088&&lane<230) {
        const crossing=v>0?Math.abs(u-201):Math.abs(u-391);         if(crossing<29||Math.abs(v)<34)return {z:0,material:grain>.83?'paving':'court'};
        const central=Math.abs(v)<43||crossing<37;
        return {z:0,material:central?(hash(Math.floor(u/5),Math.floor(v/5))>.86?"paving":"path"):(n>.62?"earth":"ground")};
      }
      if(v>200&&v<307&&Math.abs(u-201)<29||v< -200&&v> -306&&Math.abs(u-391)<29)return {z:0,material:'court'};const gardens=[[[665,-441],[830,-503],[1060,-408],[1112,-259],[964,-168],[762,-211]],
        [[-259,259],[-101,207],[100,267],[153,448],[5,528],[-205,472]],[[682,231],[900,206],[1130,312],[1193,474],[967,556],[735,474]]];
      if(gardens.some(points=>poly(u,v,points))) return {z:0,material:grain>.67?"leaf":"garden"};
      const courts=[[[109,-232],[334,-232],[451,-108],[408,85],[207,155],[86,49]],
        [[117,275],[319,242],[476,324],[492,468],[308,534],[100,446]]];
      if(courts.some(points=>poly(u,v,points))) return {z:0,material:grain>.74?"paving":"court"};
      const outer=Math.max(0,(Math.abs(v)-245)/340),rise=outer*(n*.56+grain*.18)*13;
      return {z:4*Math.floor(rise/4),material:n>.74?"redsoil":n>.47?"earth":"ground"};
    }
    const shades=[.78,.87,.95,1,1.08,1.16,1.24];
    return {base:"land",color:colors.earth,floorColor:colors.earth,colors,walkableMaterials,sample,features:[],
      build(renderer,camera) {
        const grid=createFieldTerrainGrid(390,3.5),{cell,half,width,area}=grid,origin=18,palette={},names=[];
        for(const [name,hex] of Object.entries(colors)) {
          const rgb=parseInt(hex.slice(1),16),channels=[rgb>>16,rgb>>8&255,rgb&255];
          const first=palette[name]=grid.ramp(...shades.map(s=>channels.reduce((out,c)=>(out<<8)|Math.min(255,Math.round(c*s)),0)));
          shades.forEach((_,i)=>names[first+i]=name);
        }
        const height=new Uint8Array(area),top=new Uint8Array(area),wallIndex=new Uint8Array(area);let highest=origin;
        for(let row=0;row<width;row++)for(let col=0;col<width;col++) {
          const i=row*width+col,u=500+(row-half)*cell,v=(half-col)*cell,{z,material,wall}=sample(u,v);
          height[i]=origin+Math.round(z/cell);highest=Math.max(highest,height[i]);top[i]=palette[material]+3;
          if(wall){
            wallIndex[i]=walls.indexOf(wall)+1;
            top[i]+=hash(row,col)>.72?1:0;
          }
        }
        // 赤土の断面。壁の長手方向を基準に、角を回っても笠と腰の高さを合わせる。
        const clay=grid.ramp(0x58392f,0x724334,0x884b38,0x99563f,0xaa6247,0xb97050,0xc77e59,0xdb9769,0xf1c589);
        function section(row,col,i,z){
          const id=wallIndex[i];
          if(!id)return top[i]-2;
          const [a,b,c,d]=walls[id-1],cross=a===c;
          const x=cross?(half-col)*cell-b:500+(row-half)*cell-a;
          const length=cross?d-b:c-a,h=z-origin,cap=height[i]-z;
          const t=Math.round(x/cell),end=Math.min(x,length-x);
          const grain=hash(t+id*97,h),light=cross?0:1;
          if(cap===1)return clay+7-light;
          if(cap===2)return clay+1;
          if(h<=0)return clay;
          if(h<=2)return clay+1+light+(grain>.76?1:0);
          if(end<10)return clay+(end<4?2:5)+light;
          // 外庭に面した区間だけ、土色の縁取りに白土と赤の菱形を置く。
          if(id<=4&&length>250){
            const center=id===1?.78:id===2?.22:id===3?.48:.57;
            const dx=Math.round((x-length*center)/cell),dy=h-5;
            if(Math.abs(dx)<=7&&Math.abs(dy)<=2){
              if(Math.abs(dx)===7||Math.abs(dy)===2)return clay+2;
              return clay+(Math.abs(dx)+Math.abs(dy)*2<=2?3:8);
            }
          }
          const patch=noise((t+13*id)/4,h/2);
          return clay+light+(patch<.32?3:patch>.7?5:4)+(grain<.11?-1:grain>.92?1:0);
        }
        const surface={...renderer,drawStack(canvas,volume,angle,options){return renderer.drawStack(canvas,volume,angle,{...options,surface:true});}};
        const baked=bakeFieldTerrain(surface,camera,grid,origin,height,top,highest,section);
        baked.materialAt=(u,v)=>{const r=Math.round((u-500)/cell)+half,c=half-Math.round(v/cell);return r>=0&&r<width&&c>=0&&c<width?names[top[r*width+c]]:null;};
        return baked;
      }
    };
  }

  const terrain=makeTerrain(),fort=abomeyGate();
  registerRegionalField({
    country:"africa",id:8,key:"benin",place:"ベナン",
    name:"アボメイ王宮群の外庭と門",
    site:"ズー県アボメイ、ゲゾ王・グレレ王の王宮が残る王宮群の外庭と城壁沿い",
    landmark:"赤土の外壁にまたがる門、彩色された浮彫面、草葺きの庇、奥へ続く中庭",
    description:"外庭の門から、中庭を経て王の居所へ続くアボメイ王宮群の構成を再現した。敵拠点は外庭側へ開く門と草葺き庇を残し、その周囲へ長い連続壁、集会堂、王家の居所、祭礼の庭をつないだ。樹木と作業場は外周のまとまった庭に置き、戦闘用の主道は中庭の外を通る幅に圧縮している。",
    sources:[
      ["UNESCO｜連続する中庭と壁にまたがる門","https://whc.unesco.org/en/list/323/"],
      ["Bénin Tourisme｜王宮群、土・木・草の建築と浮彫","https://benintourisme.bj/en/destinations/the-royal-palaces-of-abomey/"],
      ["UNESCO 文書｜外庭、門、王宮の建物と屋根","https://whc.unesco.org/document/200837#page=9"],
      ["OpenStreetMap｜アボメイ王宮群","https://www.openstreetmap.org/way/272579141"]
    ],
    terrain,fort,fortScale,
    build(art,{renderer,model,stamp,sceneryFrame}) {
      const ground=terrain.build(renderer,art.camera);
      const scene=createFieldScenery(ground,sceneryFrame,terrain.color,art.camera.pitch);
      model("abomey-gate",fort);
      model("royal",royalHall());model("assembly",hall());model("iroko",iroko());model("palm",palm());model("dwelling",dwelling());
      for(const [u,v,a] of [[90,-325,0],[233,-447,90],[303,-332,180],[462,-438,90],[579,-439,90],[807,-340,180],
        [1068,-325,90],[1168,-390,0],[107,388,0],[211,604,-90],[397,419,90],[542,416,90],[560,581,180],[893,387,90],[1108,13,180]])
        {const large=[233,469,807,542,893,1108,208].includes(u);scene.place(large?"royal":"assembly",u,v,large?1.5:1.17,heading+a);}
      for(const [u,v] of [[203,-304],[453,-312],[727,-425],[1019,-445],[1105,-107],[165,436],[380,561],[804,401],[1102,194]])
        scene.place("iroko",u,v,1.22,heading+u%99);
      for(const [u,v] of [[-84,269],[-107,355],[-26,386],[113,-436],[260,-261],[650,-323],[722,-286],[1015,-299],[1190,-114],[1194,85],
        [75,551],[248,367],[267,483],[357,357],[441,589],[671,378],[689,514],[816,557],[993,369],[1030,478],[493,735],[256,770],[125,727]])
        scene.place("palm",u,v,1+u%13/48,heading+v%70);
      for(const [u,v] of [[540,-316],[609,-369],[801,-445],[1059,-566],[1157,-526],[1240,-322],[1173,217],[1248,128],
        [103,616],[190,536],[358,734],[574,746],[807,498],[909,513],[971,574],[1082,417],[-67,484]])
        scene.place("dwelling",u,v,1.16,heading+90*Math.round(u/180));
      const door=21*fortScale+7,shiftX=sine*door,shiftY=-cosine*door*art.camera.pitch;
      return {...scene,terrain:ground,name:this.name,description:this.description,
        drawEnemyFort(ctx,x,y,scale){stamp(ctx,"abomey-gate",x+shiftX*scale,y+shiftY*scale,scale*fortScale);}};
    }
  });
})();
