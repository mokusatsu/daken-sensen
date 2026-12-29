"use strict";

(() => {
  const {box,oval,rod}=fieldShapes;
  const heading=battleArt.camera.heading, fortScale=1.05;
  const {noise}=createFieldTerrainGrid();
  const water=new Set(["bay","bayLight","edgeWater"]);
  const colors={bay:"#3e788f",bayLight:"#548c9e",edgeWater:"#6c9da4",armor:"#776f66",
    armorLight:"#a39884",coping:"#beb3a3",brick:"#bd8771",brickJoint:"#9d7463",
    cream:"#d4c4aa",tile:"#b5a494",asphalt:"#8e928d",parkingLine:"#ded8c1",
    lawn:"#a1ad68",grass:"#92a05e",rough:"#7e9255",bed:"#617d4e",
    terrace:"#caae93",sand:"#c4af7e",stone:"#b3b5ab"};

  function shore(u){
    if(u<229)return -272-(u+120)*.205;
    if(u<568)return -344+(u-229)*.185;
    if(u<754)return -281.3-(u-568)*.34;
    return -344.5+(u-754)*.105;
  }
  const bayLawn=[[468,264],[497,234],[546,221],[595,236],[624,267],[645,294],
    [625,335],[598,342],[578,322],[553,329],[534,357],[512,352],[526,316],[489,312]];
  function inside(u,v,polygon){
    let crossed=false;
    for(let i=0,j=polygon.length-1;i<polygon.length;j=i++){
      const [ax,ay]=polygon[j],[bx,by]=polygon[i];
      if((ay>v)!==(by>v)&&u<(bx-ax)*(v-ay)/(by-ay)+ax)crossed=!crossed;
    }
    return crossed;
  }
  function distance(u,v,points){
    let nearest=Infinity;
    for(let i=1;i<points.length;i++){
      const [ax,ay]=points[i-1],[bx,by]=points[i],du=bx-ax,dv=by-ay;
      const t=Math.max(0,Math.min(1,((u-ax)*du+(v-ay)*dv)/(du*du+dv*dv)));
      nearest=Math.min(nearest,Math.hypot(u-ax-t*du,v-ay-t*dv));
    }
    return nearest;
  }
  const shorelineLinks=[
    {points:[[172,-237],[139,-163],[94,-68],[93,-15]],width:14},
    {points:[[710,-294],[699,-259],[663,-169],[686,-102],[687,-31]],width:17},
    {points:[[1007,-264],[1033,-179],[1092,-138],[1178,-36],[1178,66]],width:13}
  ];
  const gardenLinks=[
    {points:[[146,26],[184,151],[228,225],[235,359]],width:14},
    {points:[[228,224],[379,281],[454,276]],width:12},
    {points:[[652,279],[718,237],[784,172],[824,-9]],width:14},
    {points:[[717,237],[758,345],[824,364],[861,364]],width:12},
    {points:[[438,25],[421,111],[421,209],[453,240]],width:12},
    {points:[[824,-9],[873,86],[925,133],[947,198],[977,235]],width:11}
  ];
  const links=shorelineLinks.concat(gardenLinks);
  const serviceLink=[[372,-281],[377,-244]];
  const roundShelterLink=[[234,340],[274,337],[294,324]];
  const southeastLawn=[[679,331],[812,327],[927,300],[1024,371],[985,455],[801,451],[704,398]];
  const duneBoundary=u=>407+24*Math.sin((u+78)/101)+19*Math.sin(u/218);

  function sample(u,v){
    const edge=shore(u)+(noise(u/28,3)-.5)*7;
    const beach=v-edge,n=noise(u/87,v/89),fine=noise(u/17,v/19);
    if(beach< -17){
      const deep=noise(u/144+4,v/85);
      return {z:-14,material:beach> -43+(fine-.5)*12?"edgeWater":deep>.51?"bayLight":"bay"};
    }
    if(beach<2){
      const step=Math.floor((beach+17)/7);
      return {z:-10.5+step*3.5,material:fine>.44?"armor":"armorLight"};
    }
    if(beach<13)return {z:0,material:"coping"};
    if(beach<49){
      const row=Math.floor((beach+14)/8.75);
      return {z:0,material:(beach+14)%8.75<2.5||(u+1435+(row%2)*13)%27<3.2?"brickJoint":"brick"};
    }
    let z=0,material=n>.51?"grass":"lawn";
    const court=Math.hypot((u-49)/1.39,(v+16)/1.07);
    const main=v-(.00022*(u-505)**2-34);
    if(court<118){
      material=court>112?"brick":Math.abs((u-v+1500)%35)<3&&Math.abs(main)>17?"tile":"cream";
    }else if(Math.abs(main)<27){
      material=Math.abs(main)>22?"coping":(u+1500)%48<3?"tile":"cream";
    }
    for(const {points,width} of links){
      const offset=distance(u,v,points);
      if(offset<width)material=offset<width-3.5?"cream":"tile";
    }
    const bayCourt=Math.hypot((u-550)*.68,(v-283)*.97);
    if(bayCourt<103){
      if(inside(u,v,bayLawn))material="grass";
      else material=bayCourt>97?"coping":Math.abs(u+v+1000)%33<3?"brickJoint":"brick";
    }
    const aroundShelter=Math.hypot((u-325)*.74,(v-327)*.94);
    if(aroundShelter<50)material=aroundShelter>45?"coping":"terrace";
    if(distance(u,v,roundShelterLink)<11)material="terrace";
    if(Math.abs(u-378)<49&&v> -270&&v< -190)material="terrace";
    if(distance(u,v,serviceLink)<10)material="cream";
    if(inside(u,v,southeastLawn)&&material==="lawn")material="grass";
    if(Math.hypot((u-1025)/1.35,v-237)<56)material=fine>.49?"sand":"terrace";
    const parking=Math.max(Math.abs(u-1078)-112,Math.abs(v+199)-45);
    if(parking<0){
      material=parking> -4?"coping":"asphalt";
      if(Math.abs(v+199)>20&&(u+24)%24<3)material="parkingLine";
    }
    if(v>duneBoundary(u)){
      z=3.5*Math.min(6,Math.floor((v-duneBoundary(u)+18)/23));
      material=n>.63?"bed":n>.39?"rough":"grass";
    }
    return {z,material};
  }

  const terrain={base:"land",color:colors.lawn,floorColor:colors.cream,colors,sample,features:[],
    isWater:(u,v)=>water.has(sample(u,v).material),
    walkableMaterials:new Set(Object.keys(colors).filter(color=>!water.has(color))),
    build(renderer,camera){
      return bakeRegionalSurface(renderer,camera,this,407,21,[.73,.84,.93,1,1.08,1.16,1.23],water,"bay");
    }};

  const tower=[oval(0,-6,1.5,26,24,1.5,"ash"),oval(0,-6,4,22,21,2,"iv"),
    box(0,23,1,9,5,1,"steel"),box(0,16,11,8,2,9,"deep"),
    rod(-9,18,1,-9,18,18,1.4,"ash"),rod(9,18,1,9,18,18,1.4,"ash"),
    box(0,18,20,10,2,1.7,"iv"),box(0,20,19,5,1,1,"sea"),
    oval(0,-6,53,23,23,2,"iv"),oval(0,-6,56,22,22,1.6,"steel"),
    oval(0,-6,57,19,19,1.2,"ash"),oval(0,-6,70,16,16,2,"ash"),
    oval(0,-6,79,14,14,13,"steel"),oval(-4,-8,85,7,7,4.5,"iv"),
    rod(0,-6,91,0,-6,94,1.15,"ash")];
  for(let z=5;z<54;z++){
    const radius=z<13?18.5-(z-5)*.42:z<46?15:15+(z-46)*.74;
    if(z<18){
      tower.push(oval(0,-10,z,radius,radius-3,1.18,z%7===0?"ash":"iv"));
      tower.push(box(-12,3,z,3,11,1.15,"iv"),box(12,3,z,3,11,1.15,"iv"));
    }else tower.push(oval(0,-6,z,radius,radius,1.18,z%12===0?"ash":"iv"));
  }
  for(const [x,y,z] of [[-14,0,24],[9,6,31],[12,-18,38],[-9,-19,44],[-14,0,48]]){
    tower.push(oval(x,y,z,2.1,1.7,3.3,"deep"));
  }
  for(let i=0;i<24;i++){
    const a=i*Math.PI/12,b=(i+1)*Math.PI/12,c=Math.cos(a),s=Math.sin(a);
    tower.push(rod(22*c,-6+22*s,64,22*Math.cos(b),-6+22*Math.sin(b),64,.85,"steel"));
    if(i%2===0)tower.push(rod(21*c,-6+21*s,56,22*c,-6+22*s,64,.9,"iv"));
    if(i%4===0)tower.push(rod(14*c,-6+14*s,56,13*c,-6+13*s,71,1.35,"iv"));
  }

  const shelter=[oval(0,0,1.5,25,22,1.5,"ash"),oval(0,0,3.5,23,20,1.1,"tan"),
    oval(0,-1,25,27,24,2,"iv"),oval(0,-1,29,25,22,4,"iv"),oval(2,-2,33,20,18,2.3,"ash"),
    rod(-17,-11,4,-17,-11,25,1.4,"steel"),rod(19,-11,4,19,-11,25,1.4,"steel"),
    rod(-17,12,4,-17,12,25,1.4,"steel"),rod(19,12,4,19,12,25,1.4,"steel"),
    box(0,-12,7,14,3,1.4,"wood"),box(0,-15,10,14,1,2.6,"tea"),
    rod(-11,-12,3,-11,-12,7,1,"steel"),rod(11,-12,3,11,-12,7,1,"steel"),
    rod(-17,-11,20,19,-11,20,1,"ash"),box(0,19,1,12,4,1,"ash")];
  const amenities=[box(-7,-2,2,24,13,2,"ash"),box(-7,-2,11,23,12,9,"iv"),
    box(16,-5,3,11,16,3,"ash"),box(16,-5,11,10,15,8,"tan"),
    box(-7,-4,23,25,15,2,"slate"),box(-7,-7,25,22,10,1.4,"steel"),
    box(16,-7,22,12,15,1.3,"ash"),box(-17,11,11,6,1,8,"deep"),
    box(5,11,12,6,1,7,"sea"),box(16,11,13,3,1,5,"slate"),
    box(-8,15,20,20,6,1.3,"iv"),rod(-29,18,1,-29,18,20,1.5,"steel"),
    rod(11,18,1,11,18,20,1.5,"steel"),box(-9,-15,14,10,1,2,"steel"),
    box(27,-14,11,1,4,5,"slate"),rod(26,3,1,26,3,18,1,"ash")];
  const viewpoint=[box(0,0,2,32,13,2,"ash"),box(0,0,5,30,12,1,"tan"),
    rod(-31,-12,14,32,-12,14,1.6,"slate"),rod(-31,-12,9,32,-12,9,1.05,"steel"),
    rod(-31,-12,5,-31,-12,15,1.5,"slate"),rod(-12,-12,5,-12,-12,15,1.5,"slate"),
    rod(10,-12,5,10,-12,15,1.5,"slate"),rod(32,-12,5,32,-12,15,1.5,"slate"),
    rod(-32,-12,14,-32,8,14,1.5,"slate"),rod(32,-12,14,32,5,14,1.3,"slate"),
    box(14,-4,9,9,3,1.3,"wood"),box(-16,10,4,10,3,1,"iv")];
  const play=[rod(-27,11,0,-17,0,29,1.65,"red"),rod(-17,-13,0,-17,0,29,1.65,"red"),
    rod(7,10,0,-2,0,29,1.65,"gold"),rod(-2,-13,0,-2,0,29,1.65,"gold"),
    rod(-18,0,29,7,0,29,1.9,"tea"),rod(-14,0,29,-13,0,12,.8,"slate"),
    rod(-8,0,29,-9,0,12,.8,"slate"),box(-11,0,11,3.6,2.8,1,"sea"),
    rod(17,-9,2,17,0,17,1.6,"sea"),rod(26,-9,2,25,0,17,1.6,"sea"),
    box(21,1,17,5,5,1.3,"gold"),rod(17,5,16,18,20,1,1.2,"gold"),
    rod(26,5,16,27,20,1,1.2,"tea"),rod(22,3,17,22,20,1,3,"gold")];
  const palm=[rod(0,0,0,4,0,24,3.4,"wood"),rod(4,0,24,0,-4,47,2.9,"tea"),
    oval(1,-3,48,6,5,5,"moss"),
    rod(1,-3,47,-19,-11,54,2.2,"lime"),rod(-19,-11,54,-32,-16,41,1.4,"moss"),
    rod(1,-3,48,25,-5,49,2.2,"lime"),rod(25,-5,49,33,-8,37,1.35,"moss"),
    rod(1,-3,47,11,18,55,2.25,"lime"),rod(11,18,55,11,28,38,1.4,"moss"),
    rod(1,-3,48,-10,15,48,2.7,"moss"),rod(-10,15,48,-16,23,35,1.3,"lime"),
    rod(1,-3,48,5,-23,47,2.15,"moss"),rod(5,-23,47,11,-31,36,1.2,"lime"),
    rod(1,-3,49,-7,0,62,1.2,"lime")];
  const windPalm=[rod(0,0,0,-1,0,29,3,"wood"),rod(-1,0,29,-9,6,50,2.5,"tea"),
    oval(-9,6,50,5,5,5,"moss"),rod(-9,6,50,-22,12,57,2.2,"lime"),
    rod(-22,12,57,-38,15,45,1.65,"moss"),rod(-9,6,51,-10,-13,57,2.1,"lime"),
    rod(-10,-13,57,-14,-26,44,1.3,"moss"),rod(-9,6,50,10,12,57,2.1,"moss"),
    rod(10,12,57,28,14,47,1.3,"lime"),rod(-9,6,49,4,17,52,1.9,"moss"),
    rod(4,17,52,5,33,39,1.25,"moss"),rod(-10,7,53,-27,11,64,1.2,"lime")];
  const tidalCycad=[rod(0,0,0,1,0,12,5,"wood"),oval(0,0,13,5,5,4,"moss"),
    rod(0,0,14,-14,-7,18,2.5,"lime"),rod(-14,-7,18,-24,-11,9,1.55,"moss"),
    rod(0,0,14,15,-9,20,2.5,"lime"),rod(15,-9,20,25,-14,9,1.4,"moss"),
    rod(0,0,14,12,10,21,2.5,"lime"),rod(12,10,21,22,16,12,1.6,"moss"),
    rod(0,0,14,-10,13,19,2.5,"moss"),rod(-10,13,19,-19,20,8,1.7,"lime"),
    rod(0,0,15,2,1,26,1.7,"lime")];
  const splitCycad=[rod(-12,0,0,-11,1,14,4.4,"wood"),rod(10,-1,0,13,-1,10,4.3,"wood"),
    rod(-11,1,14,-26,-9,17,2.3,"moss"),rod(-26,-9,17,-34,-10,11,1.5,"lime"),
    rod(-11,1,14,-21,14,19,2.4,"lime"),rod(-21,14,19,-24,24,11,1.4,"moss"),
    rod(-11,1,15,-5,-4,24,2,"lime"),rod(-11,1,14,3,10,19,2.2,"moss"),
    rod(13,-1,10,28,7,13,2.4,"lime"),rod(28,7,13,34,10,8,1.55,"moss"),
    rod(13,-1,11,17,-14,18,2.4,"lime"),rod(13,-1,11,3,-6,16,2,"moss")];
  const broadShrubs=[oval(-20,5,9,18,14,8,"moss"),oval(1,-6,14,19,17,12,"lime"),
    oval(16,7,10,14,12,9,"moss"),oval(30,-6,5,10,8,5,"lime"),oval(-32,-8,4,9,8,4,"lime"),
    oval(-8,15,4,11,8,4,"moss")];
  const daisies=[oval(-22,0,6,16,11,6,"moss"),oval(0,3,8,14,12,7,"lime"),
    oval(18,-3,7,15,10,6,"moss"),oval(-18,1,12,4,4,2,"iv"),oval(6,5,15,3,3,2,"iv"),
    oval(-8,8,10,3,2,2,"pink"),oval(23,-4,12,4,4,2,"iv"),oval(8,-8,8,3,3,2,"pink"),
    oval(-30,2,8,3,3,2,"iv"),oval(17,6,9,2,3,2,"iv")];
  const roundedTree=[rod(0,0,0,0,0,34,3.6,"wood"),rod(0,0,20,-17,1,32,1.8,"wood"),
    rod(0,0,23,15,-4,39,1.8,"wood"),oval(-17,1,35,16,15,10,"moss"),
    oval(15,-4,39,16,15,11,"lime"),oval(-1,2,44,18,16,9,"moss"),
    oval(15,7,29,11,8,7,"moss")];
  const windTree=[rod(0,0,0,5,-4,28,4.2,"wood"),rod(5,-4,23,-19,3,33,2.2,"wood"),
    rod(5,-4,24,26,-4,37,2.1,"tea"),oval(27,-4,39,19,12,8,"moss"),
    oval(4,-2,45,20,15,10,"lime"),oval(-17,4,36,17,13,8,"moss"),
    oval(11,4,38,19,15,8,"moss"),oval(-19,5,40,10,9,6,"lime")];
  const grasses=[rod(-25,-4,0,-31,-6,14,1.15,"moss"),rod(-19,1,0,-21,4,22,1.2,"lime"),
    rod(-11,5,0,-7,7,14,1.1,"moss"),rod(3,-5,0,1,-8,20,1.15,"moss"),
    rod(7,3,0,13,4,24,1.2,"lime"),rod(21,0,0,28,-4,14,1.15,"moss"),
    oval(-21,4,23,2.1,1.8,3.2,"tan"),oval(13,4,25,2.1,1.9,3.1,"tan"),oval(22,-3,3,8,6,3,"ash")];
  const sign=[rod(-11,0,0,-11,0,20,1.2,"steel"),rod(13,0,0,13,0,20,1.2,"steel"),
    box(1,0,20,17,2,8,"ash"),box(1,2,20,14,1,5.5,"iv"),box(1,3,21,9,1,3,"sea"),
    box(1,-2,20,14,1,5.5,"wood"),box(3,3,17,7,1,1,"moss")];
  const bench=[box(0,0,8,16,4,1.4,"tea"),box(0,-4,12,16,1.4,3,"wood"),
    rod(-12,-2,0,-12,-2,11,1.2,"steel"),rod(12,-2,0,12,-2,11,1.2,"steel"),
    rod(-12,3,0,-12,3,8,1.2,"steel"),rod(12,3,0,12,3,8,1.2,"steel")];

  function tideMotion(ground){
    const waves=new WeakMap();
    return (ctx,view,time)=>{
      const mask=ground.waterMask(ctx,view),dot=fieldSeaPixel(view,mask),step=3.5*view.scale;
      if(!waves.has(view)){
        const cells=[];
        for(let y=0;y<view.height;y++){
          const py=(Math.round(y*step)+Math.min(view.height,Math.round((y+1)*step)))>>1;
          if(py>=view.height)break;
          for(let x=0;x*step<view.width;x++){
            const px=(Math.round(x*step)+Math.min(view.width,Math.round((x+1)*step)))>>1;
            if(!mask[py*view.width+px])continue;
            const a=px/view.scale,b=py/view.scale;
            cells.push([px,py,b*.075-a*.015+1.9*Math.sin(a*.011),a*.068+b*.045]);
          }
        }
        waves.set(view,cells);
      }
      ctx.save();
      for(const [x,y,across,along] of waves.get(view)){
        const crest=Math.cos(across-time*2.25+Math.sin(along*.17-time*.7)*.62);
        const broken=Math.sin(along+time*.92)+.55*Math.cos(across*.85+along*.41);
        if(crest>.91&&broken>-.08){ctx.fillStyle="rgba(205,242,226,.43)";dot(ctx,x,y);}
        else if(crest<-.76&&broken>-.55){ctx.fillStyle="rgba(39,97,129,.31)";dot(ctx,x,y);}
      }
      ctx.restore();
    };
  }

  registerRegionalField(withJapanFortEntrance({country:"chiba",id:47,key:"sodegaura",place:"袖ケ浦市",
    name:"袖ケ浦海浜公園と南袖の海辺",site:"袖ケ浦市南袖・袖ケ浦海浜公園",
    landmark:"白い円筒の上に銀色の球が載る、袖ケ浦海浜公園の展望塔",
    description:"レンガ敷きの散歩道が海に沿って続きます。園内には東京湾をかたどった広場や広い芝生広場があり、ピクニック広場では白い丸屋根の下で休めます。",
    fortDescription:"展望塔は高さ約25メートル。らせん階段をのぼると、東京湾を横切るアクアラインや海ほたるが見えます。",
    sources:[
      ["袖ケ浦市｜展望塔と園内案内図、海に沿う遊歩道と東京湾をかたどった広場","https://www.city.sodegaura.lg.jp/soshiki/toshi/kaihinkouen.html"],
      ["袖ケ浦市｜銀色の球を載せた白い展望塔と海浜公園の写真","https://www.city.sodegaura.lg.jp/uploaded/attachment/24262.pdf#page=1"],
      ["ちば観光ナビ｜南袖の海と広場、ソテツのある園内の写真","https://maruchiba.jp/photo/detail_3289.html"],
      ["千葉県｜園路、円形・芝生・ピクニック広場の施設資料","https://www.pref.chiba.lg.jp/kouwan/shiteikanri/2021/kouwanryokuti/documents/sodegaura.pdf#page=3"]],
    terrain,fort:tower,fortScale,
    build(art,{renderer,model,sceneryFrame}){
      const ground=terrain.build(renderer,art.camera),scene=createFieldScenery(ground,sceneryFrame,colors.bay,art.camera.pitch);
      const volume=renderer.sculpt(tower.join(";"),1,1,{radius:35,height:97});
      const sprite=document.createElement("canvas");
      renderer.drawStack(sprite,volume,heading);
      const layouts=[
        ["園路の便益施設",amenities,378,-221,1.08,heading-90],
        ["ピクニック広場の白い東屋",shelter,326,327,1.19,heading-90],
        ["海を見渡すデッキ",viewpoint,766,-283,1.08,heading+90],
        ["芝生のブランコとすべり台",play,1019,237,1.11,heading-90],
        ["潮風に伸びたフェニックス",palm,488,-242,1.24,heading+3],
        ["海へ傾くヤシ",windPalm,925,-234,1.24,heading-14],
        ["護岸のソテツ",tidalCycad,270,-246,1.24,heading+37],
        ["葉を広げる株立ちのソテツ",splitCycad,648,-255,1.11,heading+18],
        ["南袖の潅木",broadShrubs,423,366,1.2,heading+9],
        ["海浜の野菊が咲く植え込み",daisies,738,318,1.25,heading-24],
        ["芝生の木陰",roundedTree,167,369,1.31,heading-21],
        ["潮風で横に広がった木",windTree,654,431,1.28,heading+17],
        ["海岸に寄り添う草と石",grasses,874,-288,1.08,heading-4],
        ["園内の案内板",sign,199,-210,1.07,heading+90],
        ["芝生広場のベンチ",bench,826,374,1.02,heading-90]
      ];
      for(const [name,parts,u,v,size,angle] of layouts){model(name,parts);scene.place(name,u,v,size,angle);}
      return {...scene,terrain:ground,name:this.name,description:this.description,hasMotion:true,paintMotion:tideMotion(ground),
        drawEnemyFort(ctx,x,y,scale){
          const frame=ctx.fortCut?document.createElement("canvas"):sprite,size=scale*fortScale;
          if(ctx.fortCut){
            renderer.drawStack(frame,volume,heading,{removeBottom:Math.floor(volume.count*ctx.fortCut.progress)});
            ctx.fortCut.stamped=true;
          }
          ctx.drawImage(frame,Math.round(x-volume.frameHalf*size),Math.round(y-volume.floor*size),
            Math.round(frame.width*size),Math.round(frame.height*size));
        }};
    }
  },32*fortScale));
})();
