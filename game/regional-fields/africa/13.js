"use strict";

(()=>{
  const heading=battleArt.camera.heading, yaw=heading*Math.PI/180;
  function field([u,v,...args]){
    return [-(u-500)*Math.sin(yaw)-v*Math.cos(yaw),(u-500)*Math.cos(yaw)-v*Math.sin(yaw),...args];
  }
  const mound=(kind,u,v,w,d,h,color)=>[kind,...field([u,v]),w,d,h,color];
  const area=(material,level,edge,points)=>({material,level,edge,shape:"area",points:points.map(field)});
  const trail=(width,material,points)=>({shape:"line",width,level:35,edge:Math.min(width*.45,9),material,points:points.map(field)});
  const terrain={
    type:"hill",base:"land",path:"path",walkableMaterials:["ground","grass","path","ocher","gravel","lawn"],
    colors:{ground:"#95a25d",grass:"#779651",path:"#be7851",ocher:"#c68b60",gravel:"#d4a57b",lawn:"#afb365",
      laterite:"#965944",fern:"#5c844b",pine:"#436f57",rock:"#746761",water:"#8aa7a2"},
    forms:[
      mound("terrace",380,-505,421,243,84,"fern"),mound("hill",765,-590,313,244,117,"pine"),
      mound("terrace",1188,-343,236,294,80,"laterite"),mound("ridge",1097,-328,147,235,98,"grass"),
      mound("hill",-125,22,253,286,69,"fern"),mound("hill",1143,224,151,186,51,"grass"),
      mound("basin",375,649,344,175,28,"laterite"),mound("terrace",55,638,279,202,42,"fern"),
      mound("hill",842,635,228,244,54,"lawn"),mound("terrace",607,895,451,228,89,"pine")
    ],
    features:[
      area("grass",35,29,[[-168,125],[134,72],[363,143],[532,68],[608,103],[943,157],[995,389],[675,583],[244,480],[-56,354]]),
      area("lawn",35,32,[[294,-271],[645,-249],[753,-144],[682,27],[391,-33],[177,-116]]),
      area("ocher",35,15,[[-56,-88],[47,-145],[161,-102],[225,-5],[175,94],[55,121],[-70,65]]),
      trail(51,"path",[[2,1],[154,4],[285,-59],[389,-73],[567,-7],[703,16],[874,-12],[1080,55],[1224,183]]),
      trail(18,"ocher",[[48,8],[153,23],[283,-31],[389,-57],[563,9],[708,27],[882,5],[1085,77]]),
      trail(22,"path",[[228,-21],[340,82],[451,122],[582,99],[710,7],[832,-115],[907,-227],[1033,-280]]),
      trail(16,"ocher",[[385,-52],[364,-160],[408,-219],[532,-279],[645,-308],[742,-325],[830,-300]]),
      trail(12,"gravel",[[372,98],[305,153],[164,240],[131,349],[209,438],[348,501]]),
      area("lawn",49,16,[[495,-366],[664,-402],[888,-363],[890,-254],[692,-218],[513,-272]]),
      area("fern",28,13,[[329,340],[480,305],[580,332],[659,437],[615,492],[491,452],[342,469]]),
      area("laterite",14,11,[[248,551],[428,489],[542,533],[684,506],[642,669],[299,734]]),
      area("grass",7,15,[[251,632],[447,544],[568,600],[632,561],[563,689],[272,733]])
    ]
  };
  const egg=(x,y,z,w,d,h,c)=>`e ${x} ${y} ${z} ${w} ${d} ${h} ${c}`;
  const block=(x,y,z,w,d,h,c)=>`b ${x} ${y} ${z} ${w} ${d} ${h} 0 ${c}`;
  const limb=(x,y,z,i,j,k,r,c)=>`l ${x} ${y} ${z} ${i} ${j} ${k} ${r} ${c}`;
  function council(){
    const p=[egg(0,0,2,32,32,2,"tea"),egg(0,0,5,30,30,2,"tan")];
    for(let h=6;h<=29;h+=2)p.push(egg(0,0,h,24,24,2,h===10||h===24?"red":"iv"));
    for(let n=0;n<16;n++){
      const a=(n+.5)*Math.PI/8, s=Math.sin(a),c=Math.cos(a);
      if(n===0||n===15)continue;
      p.push(limb(28*s,28*c,4,28*s,28*c,29,1.2,"wood"),egg(24*s,24*c,17,2,2,4,n%2?"tea":"red"));
    }
    p.push(block(0,24,14,8,1,11,"tea"),block(0,26,14,6,1,10,"ink"),block(0,28,4,9,4,1,"tan"),block(0,32,2,11,2,1,"iv"));
    // 大きく張り出す軒。草束の段差から頂部へ絞る。
    for(let z=0;z<29;z++){
      const r=34-1.08*z;
      p.push(egg(0,0,28+z,r,r,1.4,z<3?"wood":z%6===0?"tea":"tan"));
    }
    for(let i=0;i<18;i++){
      const a=i*Math.PI/9,s=Math.sin(a),c=Math.cos(a);
      p.push(limb(33*s,33*c,30,6*s,6*c,55,.85,"tea"));
    }
    p.push(egg(0,0,57,5,5,3,"wood"),egg(0,0,60,2,2,2,"gold"));
    return p;
  }
  function villa(){
    const p=[block(0,0,2,34,23,2,"tan"),block(0,-4,15,30,14,11,"apr"),block(0,0,28,34,23,2,"iv"),
      block(0,-3,31,31,19,2,"clay"),block(-22,-10,35,4,4,6,"iv")];
    for(const x of [-22,-8,7,22])p.push(block(x,11,14,4,1,9,"steel"),block(x,12,19,4,1,1,"iv"));
    for(const x of [-30,-15,0,15,30])p.push(block(x,20,15,1,1,12,"iv"));
    for(const x of [-31,31])p.push(block(x,-7,15,1,5,6,"sky"));
    return p;
  }
  const silkTree=[limb(0,0,0,-3,0,23,4,"wood"),limb(-2,0,16,-20,4,27,2,"wood"),limb(-1,1,13,16,-9,32,2,"wood"),
    egg(-17,6,28,16,15,10,"moss"),egg(15,-9,34,19,14,11,"moss"),egg(5,9,31,17,15,9,"lime"),egg(-5,-6,38,21,16,11,"moss")];
  const tall=[limb(0,0,0,3,-2,47,2,"wood"),limb(2,0,20,-8,4,32,1,"wood"),egg(-6,4,33,10,9,12,"moss"),
    egg(6,-2,37,10,10,14,"moss"),egg(2,0,46,10,11,14,"moss"),egg(2,0,54,6,6,7,"lime")];
  const flowers=[egg(-8,-1,7,12,10,7,"moss"),egg(8,3,9,11,10,9,"lime"),
    egg(-11,0,13,4,4,3,"berry"),egg(5,9,14,5,4,4,"pink"),egg(11,1,17,5,4,4,"red"),egg(-5,-5,13,5,5,4,"apr")];
  const pillar=[block(0,0,4,24,16,4,"tea"),block(-3,1,10,21,15,3,"slate"),block(-7,3,15,17,13,2,"tea"),
    egg(17,11,7,12,6,6,"clay"),egg(-16,6,18,12,7,3,"moss")];
  const cookhouse=[block(0,0,10,19,15,10,"tan"),block(0,15,8,5,1,8,"wood"),
    ...Array.from({length:10},(_,i)=>block(0,0,21+i,23-i,19-i*1.8,1,"steel"))];
  function naturalRock(kind){
    const palette=[["slate","tea","ash"],["tea","slate","tan"],["ash","slate","tea"]][kind];
    return [egg(-9,-4,4,12,9,4,palette[0]),egg(5,3,6,15,11,6,palette[1]),egg(-1,6,11,9,8,5,"ink"),egg(10,-4,10,6,7,5,palette[2]),egg(-12,5,8,6,6,3,"moss")];
  }
  const place=(label,parts,positions)=>({label,parts,at:positions.map(([u,v,s,a=0])=>field([u,v,s,heading+a]))});
  registerRegionalField(withJapanFortEntrance({
    country:"africa",id:13,key:"guinea",place:"ギニア",name:"ダラバ高原、円い集会所と丘の庭園",
    site:"フータ・ジャロン高地、ダラバのシャルジュール地区",
    landmark:"草葺きの円形集会所、シリ邸の長いベランダと高原の森",
    description:"深い軒の下で人々が話し合ったダラバの集会所。赤土の坂道が二手に分かれ、丘の上のシリ邸と花の咲く庭を結ぶ。手前の岩棚の先には木々の谷が続く。",
    sources:[
      ["Guinéenews｜円形集会所の構造と歴史","https://guineenews.org/2024/10/28/dalaba-dans-les-meandres-du-monument-historique-et-culturel-appele-case-a-palabres-reportage/"],
      ["ダラバ市｜高原の庭園と邸宅","https://dalaba.org/tourisme/"],
      ["Petit Futé｜シャルジュール地区のシリ邸と集会所","https://www.petitfute.com/v53079-dalaba/c1173-visites-points-d-interet/c976-archeologie-artisanat-science-et-technique/c979-histoire-locale-culture/1798947-villa-sili-et-case-a-palabres.html"]
    ],
    terrain,fort:council(),fortScale:1.61,
    props:[
      place("丘のシリ邸",villa(),[[681,-326,1.72,78]]),
      place("庭の離れ",cookhouse,[[790,-311,1.04,78],[846,-286,.96,78],[1052,-42,1.21,108],[1161,-51,1.16,108],[74,447,1.23,82],[138,514,1.02,82]]),
      place("枝を広げる高木",silkTree,[[60,-299,1.07],[148,-258,1.14,31],[298,-295,1.19],[535,-365,1.01],[775,-441,1.34],[951,-337,1.27],
        [1030,-246,.92],[1107,-164,1.23],[1123,136,1.28],[1237,58,1.11],[1205,255,1.25],
        [-81,237,1.17],[23,352,1.18],[255,388,1.09,42],[391,443,1.24],[562,412,1.24,26],[735,376,1.04],[838,408,1.3],
        [980,377,1.12],[226,587,1.15,63],[357,658,1.29],[482,689,1.04],[670,585,1.13],[780,542,1.17],[308,819,1.4],[455,847,1.32],[602,786,1.31],[814,672,1.38]]),
      place("尾根の細い樹冠",tall,[[184,-306,1.2],[242,-273,1.02],[345,-349,1.22],[384,-369,1.07],[440,-403,1.24],[470,-378,1],
        [577,-475,1.05],[624,-456,1.08],[693,-434,1.15],[884,-440,1.24],[919,-482,1.31],[1050,-380,1.08],[1176,-315,1.3],[1205,-247,1],
        [87,370,.89],[318,398,.98],[457,409,1.15],[497,425,1.03],[812,496,1.15],[912,415,1.17],[1044,398,1.22],
        [37,570,1.18],[94,632,1.32],[275,640,1.14],[396,738,1.08],[539,717,1.11],[590,661,1.31],[707,698,1.34],[126,772,1.13],[247,807,1.1],[510,838,1.41],[657,771,1.16],[945,508,1.17]]),
      place("赤土から出た岩盤",pillar,[[341,-277,1.12],[448,-321,1.03,12],[1019,-125,1.03],[1123,269,1.06],
        [460,519,1.1],[546,546,1.14],[625,497,1.01,10],[931,587,1.3]]),
      place("庭園脇の自然岩",naturalRock(0),[[111,488,1.06,14]]),
      place("庭園脇の丸石",naturalRock(1),[[241,561,1.13,-9]]),
      place("庭園脇の苔むす岩",naturalRock(2),[[398,575,1.08,19]]),
      place("庭園の花木",flowers,[[91,-237,.82],[214,-224,1],[322,-218,.94],[405,-286,1.07],[552,-234,1.16],[620,-255,1],[696,-248,.91],[773,-247,1.03],
        [851,-226,1.12],[984,-208,.96],[1107,82,1],[1162,146,.95],[46,285,.96],[105,309,1.01],[187,336,1.14],[227,311,.9],[330,316,1.08],
        [409,338,1.12],[468,343,.95],[521,326,1.06],[605,344,1.12],[685,339,1.01],[787,319,1.09],[860,336,1.17],[945,302,.95]])
    ]
  },63));
})();
