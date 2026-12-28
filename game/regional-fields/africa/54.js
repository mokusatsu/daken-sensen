"use strict";

(() => {
  const heading=battleArt.camera.heading;
  const {box,oval,rod,taper}=fieldShapes;

  // 正面の深い戸口は +y 側。白いベランダと段違いの赤い屋根で、L'Union の古い邸宅を小さく読む。
  function granKaz(){
    const p=[box(0,-3,3,35,25,3,"slate"),box(0,-7,15,29,18,13,"iv"),
      box(0,18,11,33,10,5,"iv"),box(0,27,6,25,4,3,"tan"),
      box(0,-6,29,35,23,2,"red"),box(0,-6,33,29,18,2,"red"),box(0,-6,37,22,13,2,"red"),box(0,-6,40,12,7,2,"clay"),
      box(-21,-10,45,4,5,10,"clay"),box(22,-9,43,3,4,8,"clay"),
      box(0,28,18,7,1,9,"deep"),box(0,29,28,12,2,2,"tan"),box(0,30,30,14,3,2,"red")];
    for(const x of [-25,-13,13,25])p.push(rod(x,23,5,x,23,27,1.25,"iv"),box(x,24,28,2,2,2,"tan"));
    for(const x of [-18,-6,6,18])p.push(box(x,19,18,4,1,6,"sea"),box(x,20,25,5,1,1,"iv"));
    for(const y of [-18,-6,6])p.push(box(-30,y,17,1,3,6,"sea"),box(-31,y,23,1,4,1,"tan"));
    return p;
  }
  function graniteBoulder(){
    return [oval(-11,-5,5,23,18,5,"slate"),oval(7,3,10,24,18,11,"ash"),oval(-5,8,20,17,13,12,"iv"),
      oval(13,-7,17,13,12,10,"ash"),box(-9,5,30,12,7,3,"iv",2),box(10,-6,25,10,6,3,"ash",2)];
  }
  function coconutPalm(){
    const p=[oval(0,0,2,12,10,3,"tan")];
    p.push(rod(-2,-1,2,5,2,32,2.1,"wood"),rod(5,2,27,-17,5,39,1.45,"moss"),rod(5,2,28,21,-3,39,1.45,"moss"),
      rod(5,2,29,3,22,38,1.35,"lime"),rod(5,2,30,2,-21,40,1.35,"lime"),rod(5,2,31,-14,-13,42,1.3,"moss"),
      oval(5,2,35,12,12,5,"moss"),oval(1,5,39,9,8,4,"lime"));
    for(let i=0;i<7;i++){
      const x=Math.cos(i*.9),y=Math.sin(i*.9);
      p.push(rod(5,2,34,5+17*x,2+17*y,43,2.6,"moss"),
        rod(5+17*x,2+17*y,43,5+28*x,2+28*y,34,2.1,"lime"));
    }
    return p;
  }
  function coastalShrub(){
    return [oval(0,0,3,19,14,4,"moss"),oval(-8,3,10,14,11,7,"lime"),oval(9,-3,11,15,10,8,"moss"),
      oval(2,6,16,11,8,6,"lime"),rod(0,0,2,2,0,18,1.25,"wood")];
  }
  function vanillaTrellis(){
    const p=[box(0,0,2,31,7,2,"wood"),rod(-27,-4,2,-27,-4,23,1.15,"wood"),rod(0,-4,2,0,-4,25,1.15,"wood"),rod(27,-4,2,27,-4,23,1.15,"wood"),
      rod(-27,-4,18,27,-4,18,.9,"wood"),rod(-27,4,11,27,4,11,.9,"moss")];
    for(const x of [-21,-9,5,18])p.push(oval(x,1,19,7,5,6,x%2?"moss":"lime"));
    return p;
  }
  function copraMill(){
    const p=[box(0,0,3,31,22,3,"slate"),box(0,-5,9,25,16,8,"tan"),box(0,-5,19,30,21,2,"red"),
      oval(0,9,15,13,13,7,"wood"),oval(0,9,22,7,7,3,"tea"),rod(0,9,23,0,9,38,1.6,"wood"),
      rod(-22,16,6,22,16,6,1,"wood"),box(0,18,12,10,2,8,"deep")];
    return p;
  }
  function oxCart(){
    return [box(-8,0,5,22,10,5,"wood"),box(-8,0,11,23,11,3,"tan"),rod(-29,0,4,28,0,4,1.3,"wood"),
      oval(-18,-10,4,5,3,5,"deep"),oval(-18,10,4,5,3,5,"deep"),oval(4,-10,4,5,3,5,"deep"),oval(4,10,4,5,3,5,"deep"),
      oval(20,0,7,12,7,7,"iv"),oval(29,0,8,5,5,5,"iv"),rod(25,-5,4,32,-13,12,1.1,"tea"),rod(25,5,4,32,13,12,1.1,"tea")];
  }
  function giantTortoise(){
    return [oval(0,0,7,16,12,7,"moss"),oval(11,0,8,6,6,5,"lime"),oval(-13,0,9,5,5,5,"tea"),
      ...[-8,8].flatMap(x=>[-7,7].map(y=>oval(x,y,2,4,4,2,"wood")))];
  }
  function pirogue(){
    return [oval(0,0,3,33,9,3,"wood"),oval(0,0,6,28,5,4,"tea"),box(0,0,8,24,3,1,"iv"),
      rod(-13,0,7,19,0,28,1,"wood"),taper(19,0,26,14,1.2,1.2,.25,"iv")];
  }
  function gardenShed(){
    return [box(0,0,7,26,17,7,"tan"),box(0,0,16,30,21,2,"red"),box(0,17,8,8,1,7,"deep"),
      rod(-20,-11,5,-20,-11,23,1,"wood"),rod(20,-11,5,20,-11,23,1,"wood")];
  }

  const farmRoad=fieldStreet(820,480,-7);
  function makeTerrain(){
    const colors={water:"#467f91",deepwater:"#356d83",aqua:"#68a9ad",shallows:"#9ccbc0",foam:"#e6dfbd",whiteSand:"#f1e5c3",sand:"#e6c888",wetSand:"#c9ad75",
      grass:"#8ca45c",grove:"#426d4d",leaf:"#618b50",soil:"#9d744f",path:"#c69b67",vanilla:"#789557",rock:"#89887c",granite:"#b7b09b",shade:"#64756c",ledge:"#807967"};
    const wet=new Set(["water","deepwater","aqua","shallows"]),{noise}=createFieldTerrainGrid();
    const walkableMaterials=new Set(["whiteSand","sand","wetSand","grass","grove","leaf","soil","path","vanilla","rock","granite","shade","ledge","foam"]);
    // 入り江は中央だけ大きく陸へ食い込み、両端の海を細い木立でつなぐ。
    const shoreAt=u=>-535+181*Math.exp(-(((u-677)/287)**2))+59*Math.exp(-(((u-1128)/188)**2))+27*Math.sin((u-136)/193)+13*Math.sin(u/71)+10*noise(u/139,2.31);
    function sample(u,v){
      const broad=noise(u/139,v/127),grain=noise(u/17,v/21);
      const shore=shoreAt(u);
      const lane=Math.abs(v-17*Math.sin((u-104)/166)-9*Math.sin(u/58));
      const graniteField=Math.sin((u*.014+v*.007)+broad*2)+.63*Math.sin((u-v)/63);
      if(v<shore){
        const depth=shore-v;
        if(depth<23)return {z:0,material:"shallows"};
        if(depth<51)return {z:0,material:grain>.55?"aqua":"shallows"};
        return {z:0,material:depth>236&&broad>.43?"deepwater":"water"};
      }
      const beach=v-shore, apron=174+286*Math.exp(-(((u-628)/306)**2))+37*Math.sin(u/76)+32*grain;
      if(beach<apron){
        return {z:0,material:beach<16?"wetSand":beach<apron*.65?grain>.64?"foam":"whiteSand":grain>.65?"wetSand":"sand"};
      }
      if(lane<205){
        const meadow=noise(u/53,v/32)+.28*grain;
        return {z:0,material:lane<23+grain*19?"path":meadow>.8?"leaf":meadow>.46?"grass":"vanilla"};
      }
      const plantation=Math.sin((u-82)/47)+.45*Math.sin(v/29)+.26*grain;
      let z=0,material=broad>.66?"grove":broad>.36?"grass":"leaf";
      if(v>228&&graniteField>1.0){z=3.5;material=grain>.51?"grove":"leaf";}
      if(v>268&&plantation>.87){material="vanilla";}
      if(v>260&&Math.abs(v-438-44*Math.sin((u-311)/153))<13){z=0;material="path";}
      if(u>760&&v>280){
        const yard=farmRoad.across(u,v);
        if(yard>-120&&yard<18){z=0;material=yard>-18?"path":grain>.54?"soil":"grass";}
      }
      if(u>=156&&u<753&&v>431&&v<639){
        z=0;material=Math.abs(v-457-Math.round((v-457)/76)*76)<17?"soil":"vanilla";
      }
      if(u<1||u>1321){z=Math.max(z,7);material=graniteField>.55?"shade":"ledge";}
      return {z,material};
    }
    const shades=[.74,.84,.94,1,1.08,1.16,1.25];
    return {base:"land",color:colors.grass,floorColor:colors.grass,colors,walkableMaterials,sample,shoreAt,features:[],build(renderer,camera){return bakeRegionalSurface(renderer,camera,this,403,18,shades,wet,"water");}};
  }

  const terrain=makeTerrain(),fort=granKaz(),fortScale=1.48;
  registerRegionalField(withJapanFortEntrance({
    country:"africa",id:54,key:"seychelles",place:"セーシェル",
    name:"ラ・ディーグ島、花崗岩の浜とリュニオン農園",
    site:"ラ・ディーグ島のリュニオン農園からアンス・スース・ダルジャンへ向かう、浅い礁湖と花崗岩の海岸",
    landmark:"白砂と浅い青緑の海、丸く削られた花崗岩、ココヤシとバニラ、コプラ搾油所、グラン・カズのベランダ",
    description:"甘い香りのバニラは、つるを伸ばして育つ植物。ラ・ディーグ島の白い浜から少し内陸に入ると、つるを支える棚が何列も並んでいる。",
    sources:[
      ["Seychelles Tourism｜リュニオン農園、グラン・カズ、ココヤシ・バニラと巨岩","https://www.seychelles.com/blog-details/17627/highlights/lunion-estate-plantation-past-island-experience"],
      ["SeyVillas｜リュニオン農園のコプラ搾油所、牛、ゾウガメ","https://www.seyvillas.com/en/guide/islands/la-digue/l-union-estate"],
      ["SeyVillas｜アンス・スース・ダルジャンの浅い礁湖と花崗岩","https://www.seyvillas.com/en/guide/beaches/la-digue/15/anse-source-d-argent"],
      ["OpenStreetMap｜ラ・ディーグ島、リュニオン農園","https://www.openstreetmap.org/#map=15/-4.361/55.828"]
    ],
    terrain,fort,fortScale,
    build(art,{renderer,model,stamp,sceneryFrame}){
      const ground=terrain.build(renderer,art.camera),scene=createFieldScenery(ground,sceneryFrame,terrain.color,art.camera.pitch);
      model("gran-kaz",fort);model("granite-boulder",graniteBoulder());model("coconut-palm",coconutPalm());model("coastal-shrub",coastalShrub());model("vanilla-trellis",vanillaTrellis());
      model("copra-mill",copraMill());model("ox-cart",oxCart());model("giant-tortoise",giantTortoise());model("pirogue",pirogue());model("garden-shed",gardenShed());
      const put=(name,u,v,size=1,angle=heading,stretch=1)=>scene.place(name,u,v,size,angle,undefined,stretch);
      // 白砂が湾へ深く回り込み、巨岩と舟は必ず砂の上、農園はその奥の整列した畝に置く。
      for(const [u,v] of [[-48,340],[53,313],[196,345],[334,360],[561,352],[732,370],[775,570],[950,543],[1183,278],[1177,-247],[85,-290],[296,-259]]){
        put("coconut-palm",u,v,1.27+.2*Math.cos(u),heading+u);
        put("coastal-shrub",u+41,v+36,1.14,heading-v);
      }
      for(const [u,s,a,offset] of [[-46,1.4,35,90],[183,1.25,54,91],[442,1.48,21,94],[696,1.32,67,88],[935,1.5,38,93],[1177,1.34,79,89],[102,1.14,27,86],[830,1.19,58,92],[1241,1.18,76,86]])put("granite-boulder",u,terrain.shoreAt(u)+offset,s,heading+a);
      for(const [u,s,a,offset] of [[282,1.06,33,101],[776,1.12,49,98]])put("pirogue",u,terrain.shoreAt(u)+offset,s,heading+a);
      for(const [u,s,a] of [[-83,1.03,12],[43,1.12,-18],[168,1.05,23],[270,1.14,-14],[1057,1.11,21],[1178,1.17,-16],[1284,1.04,30]])put("coconut-palm",u,terrain.shoreAt(u)+154,s,heading+a);
      for(const [u,s,a] of [[-28,1.1,4],[80,1.16,-11],[204,1.05,14],[333,1.13,-7],[1018,1.1,10],[1142,1.19,-12]])put("coastal-shrub",u,terrain.shoreAt(u)+138,s,heading+a);
      for(const [u,v,s,a] of [[58,536,1.22,-18],[187,683,1.08,23],[434,684,1.16,31],[878,668,1.17,19],[1116,564,1.11,-16],[1233,586,1.18,26]])put("coconut-palm",u,v,s,heading+a);
      for(const [v,start,count] of [[457,205,6],[533,246,6],[609,287,5]]){
        for(let i=0;i<count;i++)put("vanilla-trellis",start+i*86,v,1.04+(i%3)*.035,heading-90);
      }
      for(const [key,d,offset,k] of [["copra-mill",50,-64,1.2],["garden-shed",184,-64,1.08],["ox-cart",260,0,1.02]]){
        const [u,v,size,turn]=farmRoad.lot(d,offset,k);
        put(key,u,v,size,heading+turn);
      }
      for(const [u,v,s,a] of [[1002,611,.89,-9],[1164,662,.86,19],[861,554,.9,-18]])put("giant-tortoise",u,v,s,heading+a);
      const field={...scene,terrain:ground,name:this.name,description:this.description,hasMotion:true,
        drawEnemyFort(ctx,x,y,scale){stamp(ctx,"gran-kaz",x,y,scale*fortScale);}};
      const shallows=new WeakMap();
      return {...field,paintMotion(ctx,view,time){
        if(time===null)return;
        const mask=ground.waterMask(ctx,view),dot=fieldSeaPixel(view,mask);
        const {width:w,height:h,scale}=view,step=3.5*scale;
        if(!shallows.has(view)){
          // 海は画面奥。画面下へたどって陸に着くマスだけを波打ち際とする。
          const edge=[],mid=i=>(Math.round(i*step)+Math.round((i+1)*step))>>1;
          for(let col=0;mid(col)<w;col++){
            const x=mid(col);
            let bank=-1;
            for(let row=Math.floor(h/step);row>=0;row--){
              const y=mid(row);
              if(y>=h)continue;
              if(!mask[y*w+x])bank=y;
              else if(bank>0&&bank-y<31*scale)edge.push([x,y,(bank-y)/scale,x/scale]);
            }
          }
          shallows.set(view,edge);
        }
        ctx.save();ctx.fillStyle="#fffbe3";
        for(const [x,y,d,u] of shallows.get(view)){
          const phase=(time*.34+u*.002+Math.sin(u*.031)*.09)%1;
          const crest=27-26*phase+2*Math.sin(u*.13+time);
          if(Math.abs(d-crest)>3.5||Math.sin(u*.057+time*.82)<-.46)continue;
          ctx.globalAlpha=.65*Math.sin(Math.PI*phase);
          dot(ctx,x,y);
        }
        ctx.restore();
      }};
    }
  },42*fortScale));
})();
