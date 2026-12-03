"use strict";

(() => {
  const {heading,pitch}=battleArt.camera;
  const turn=heading*Math.PI/180, sin=Math.sin(turn), cos=Math.cos(turn);
  const gate=battleArt.fieldLayout?.forts[0] ?? 76;
  const base=31.5, fortScale=2.38, gateStep=2;
  const clamp=(value,min=0,max=1)=>Math.max(min,Math.min(max,value));
  const ease=value=>{const t=clamp(value);return t*t*(3-2*t);};
  const blend=(a,b,t)=>a+(b-a)*t;
  const times=(n,fn)=>Array.from({length:n},(_,i)=>fn(i));
  const toField=(s,d)=>[500-s*sin+d*cos,-s*cos-d*sin];
  const toScreen=([u,v])=>[-(u-500)*sin-v*cos,(u-500)*cos-v*sin];
  const studio=toScreen([gate,0]);
  const venueAngle=-32, venueYaw=venueAngle*Math.PI/180;
  const venueCos=Math.cos(venueYaw), venueSin=Math.sin(venueYaw);
  const venue=(x,y)=>[486+x*venueCos-y*venueSin,-23+x*venueSin+y*venueCos];
  const box=(x,y,z,w,d,h,pigment,corner=.06)=>`b ${x} ${y} ${z} ${w} ${d} ${h} ${corner} ${pigment}`;
  const rod=(x,y,z,a,b,c,r,pigment)=>`l ${x} ${y} ${z} ${a} ${b} ${c} ${r} ${pigment}`;
  const oval=(x,y,z,w,d,h,pigment)=>`e ${x} ${y} ${z} ${w} ${d} ${h} ${pigment}`;
  const taper=(x,y,z,h,w,t,d,pigment)=>`t ${x} ${y} ${z} ${h} ${w} ${t} ${d} ${pigment}`;

  const colors={
    sky:"#96b9cd", distant:"#5c7f76", ground:"#6f8357", shade:"#536c50", litter:"#887959",
    grass:"#879761", forest:"#4d664f", talus:"#b7ae9d", granite:"#a5a09a", gravel:"#a29b85", trail:"#b1a08b",
    paving:"#b9b3a3", slab:"#ccc4b4", joint:"#9e9b91", stone:"#858478", seat:"#ae7d6e",
  };
  const walkableMaterials=["ground","shade","litter","grass","forest","trail","paving","slab","joint"];
  const area=(material,points,rise=0,edge=4)=>({shape:"area",material,points,level:base+rise,edge});
  const line=(material,points,width,rise=0,edge=5)=>({shape:"line",material,points,width,level:base+rise,edge});
  const venueArea=(material,x1,y1,x2,y2,rise=0,edge=3)=>
    area(material,[[x1,y1],[x2,y1],[x2,y2],[x1,y2]].map(([x,y])=>venue(x,y)),rise,edge);
  const courtPath=[studio,[-290,-238],[-238,-210],[-197,-183],[-136,-154],[-56,-129],
    [29,-107],[104,-89],[196,-72],[288,-51],venue(-61,31),venue(-11,43)];
  const presidentialTrail=[studio,[-371,-304],[-393,-348],[-368,-382],[-316,-392],[-255,-377],[-193,-350],
    [-133,-318],[-69,-275],[1,-231],[72,-188],[132,-150],[198,-122],[267,-97],[326,-82],
    venue(-64,-87),venue(-52,-65),venue(-48,-26),venue(-56,17)];
  const natureTrail=[[-661,92],[-568,109],[-492,128],[-422,148],[-334,183],[-251,207],[-175,240],
    [-84,263],[19,290],[135,333],[220,353],[314,377],[398,401],[480,405],[566,423],[677,459]];
  const forecourt=[[-435,-327],[-370,-326],[-319,-301],[-271,-276],[-240,-233],[-243,-205],
    [-301,-222],[-374,-256],[-430,-286]];
  const terrain={base:"land",colors,walkableMaterials,features:[
    {...line("litter",natureTrail,22,0,10),followsGround:true},{...line("trail",natureTrail,9),followsGround:true},
    {...line("trail",presidentialTrail,13,0,8),followsGround:true},
    {...line("paving",presidentialTrail.slice(-8),8),followsGround:true},
    area("trail",forecourt,0,11),line("paving",courtPath,21,0,8),line("slab",courtPath,12,0,3),
    venueArea("trail",-60,-143,63,227,0,11),venueArea("paving",-54,-132,55,18),
    venueArea("paving",-38,13,38,226),venueArea("slab",-28,15,28,226),
    venueArea("paving",-57,201,54,230),venueArea("stone",-38,-137,34,-109),
    ...[-31,31].map(x=>line("joint",[venue(x,17),venue(x,226)],1.7,0,1.8)),
    ...times(14,i=>line("joint",[venue(-29,27+i*14),venue(29,27+i*14)],.85,0,1.35)),
  ]};

  // 正面の写真に合わせた花崗岩の稜線。間の谷も同じ岩盤の断面に含める。
  const crest=[[-310,340],[-235,298],[-172,259],[-115,244],[-66,215],[0,215],
    [34,203],[84,197],[122,187],[154,190],[181,179],[215,166],[246,168],[277,174],
    [320,190],[352,222],[369,272],[392,276],[417,248],[451,236],[493,226],[529,231],
    [565,237],[592,262],[609,300],[633,311],[670,307],[697,303],[726,314],[746,323],
    [755,268],[790,249],[831,240],[880,234],[913,216],[951,184],[986,162],[1000,145],
    [1070,134],[1130,159],[1190,195],[1263,209]];
  const rockStart=-153, rockEnd=589, rockTop=-241, rockBottom=-33, rockStep=2;
  const photoX=side=>(side+20)/.48;
  const photoY=q=>150+(q+219)/.433;
  const shoulderLimit=[[-180,361],[0,416],[150,478],[300,522],[520,538],[675,574],[735,507],[830,518],[945,574],[1180,540]];
  // 国立公園局の写真から、彫刻と花崗岩の明暗を断面の10段階の色に移す。
  const shadeRows=[
    "............................................................................................................................7",
    "...........................................................................................................................67",
    ".............................99............................................................................................44",
    "..........................999999999......................................................................................6301",
    ".........................999999999999.................................................................................6576325",
    "............678877776...999999999999999..............................................................................65555402",
    ".....68766577776544323699999999999999998............................................................................566553103",
    "4...7766667676655300029999999999988779988..........................................................................6565533704",
    "776567766775676542000799999999998866787897........................................................................65566677735",
    "654467555565565100007999832489998756688998........................................................................44667876540",
    "5531455666645610002782294111124577648989966...............8998998.................................................67787665520",
    "4444466665644300487720398111111257877898886.........896989996587898.......................................8999999887767666420",
    "44454766531120017644009985110101689999999996.......978699999994667998..............................89999799999999878677676650",
    "66665576666500086586049989634338999999799999......57776999999993677777..........................88788899899989888777676666640",
    "45454323100000675876279989999999988997975777......667999999999995457576.......................7787877888998987877898777677650",
    "335543320000274576675999999999999899979877762...87875799999999999705644......................76665655685588767798788776677662",
    "555554000016616556697334689999988899898642221599988899863399435799589996.....................76336557998777667665688866777753",
    "344442000466435445689611029999877899782001012599989897531299211136787445.....................54025899999999979977767777677774",
    "3224300056554355557789215999988886423011111114888998753212993023315731045....................63009999999966689987788888788765",
    "3244200265444366667479.38888998756223011111214799994433347996531113311176........89..........65599999999999999967888877766667",
    "345400056255446667837716878977767410022121111288785354799988699974752237358768989998889997...54899999999998898878876677776667",
    "6664000535643567477385888899986787731100111112665837999994212999999787993478887897755686688..55999999999978888877777776778777",
    "56430014455446665765787899987777876522111111115465499999912215999996999415678855667997343515104999974569878888888888887778777",
    "55311002554466645767589999986567765532111011123375799999901114999986996215468879999999831102606984112113556788888887777787677",
    "43000005554566554457589767654432333322110.22112286899999993115999978988424466689999989986330876352000001250277888877676776568",
    "2110001555555467555453122222322223332.0..222211178898999987228998776211114567779888989887774750035001000387778888888776788788",
    "00100065545677754234422122223212222176688422222279799997447765467631111111477599998777785456740099000046999777888888899988888",
    "01000455545567652014510000000000112798999862111268999999998767887732111111550399998867649987553599501799999776887788788887877",
    "05763645435767663025990000000000017979999399621457999999999999997731121111211286322122102358635999977998666666887778788777789",
    "67641304676667564666991000001268889999999899993347899999999999987331122222102222211139910102325999999984114456888777788888878",
    "55300246656666566678996059977968799999999999999957888999997766643121112222111010000039960001038889986894123336778877788888876",
    "55205756557654566799999999979768899999999999999998989955444321222121112222101411110069960000011122279657335445788888787755656",
    "44036544577776767798999999999999999999999999999999998773233221222221121111116999521499990010024731399997667654789987766654477",
    "43064435777766677759999999999999999999999999999999999988742111112111122111007999999999774210078851999766788897778997767766645",
    "00441464778888985379999999999999999999999999998999999999998510001011111121118888999883324999689853533236789999899998788778877",
    "22524425688888655999999999988999999999999999999999999899998830000000774111237777787831111788898762886699999999999999888876666",
    "14265238888987679999999999979999999999999999999999999988998864100235999976157778789999102856676875325998799988998898865556666",
    "23755688778889999999999999989988999999999999999999999999988776776899999999266866799766310795456882129998799999988787765664677",
    "52667788888999999999999999879999999999999999987889999988887875677889999999876876773223221332257884499997899999878787777764787",
    "52777787899999999999999999999899999999999977778877889977777776467887978999976877831175111211156776998687998877877887767776886",
    "58888758778999999999999999788999999999986777777778878877877776457788877899986888612334333212256749877788887978777898677767877",
    "78877798777787788779999999899999999998767777777777767777777776546788989899998777934788862221566777877578886988888874577677777",
    "76877887788888877776789999999999999876776677666778777778888877645677889988999967899999987312467796532288875888877877775876767",
    "76778988888876778776669999999999987777776767777777677667887887654678788978899865666544544432388998158977875998768765566666888",
    "57678777888877667776677899988887556787777777787877575566888888754678788877788978433544544.....9998999999966998687766666777766",
    "68988988888888878866678889899887776555666777777777676667888877863678778888778886986422244.....9989999999988999778764576754767",
    "99886788888988899888888888787776677666566777787777674677788888874577777889888999899999999.....9999999999989999787774866667877",
    "98899886788889999888888776776767676666566767777778676677777778774488788888888889898999987.....9999989999999999877768757776777",
    "88889889999989888887777667776866766565566777776887677787777778775467888767899987888888888.....9899989999999998678887577767777",
    "8899898898899999988887764777666676677667777777777767677888888878645678777876.......989999.....9999988899988887778767777887777",
    "8888888678887877877877766676777676777667777767777776567888888888654477578667.......777769.....9788.......86777777777877777877",
    "6789888788887676778877766766666667677766777777777777668888888888546788888788.......736766.....6789.......77778787777645577777",
    "9987777776667777778777777667667667777667777677787757777888888887634676776676.......845884.....6887.......88676778786665566667",
    "8877655663678877777777777667676667677765677677777766567888988777636566777667.......887988.....3788.......32167787776776667777",
    "7776578888888776778777776777777667777666666777778865678888888878536655576667.......415886.....3877.......12248877775676776777",
    "7777888999888888777767776776676666777676676677776557678887777778625545564456.......000011.....3777.......14257666666676766676",
  ];
  function profile(samples,x) {
    const next=samples.findIndex(point=>point[0]>x);
    if(next<=0) return samples[next<0?samples.length-1:0][1];
    const [a,ya]=samples[next-1], [b,yb]=samples[next];
    return blend(ya,yb,(x-a)/(b-a));
  }
  // 顔の向きと張り出し。額、鼻筋、眼窩、頬、髪とひげを同じ座標で測る。
  const reliefs=[
    {x:243,y:278,w:119,h:119,depth:45,turn:-.13,features:[
      [204,212,68,44,13],[181,271,33,37,24],[202,255,29,19,-12],[237,249,25,13,-14],
      [222,301,63,25,10],[174,331,26,10,8],[201,354,45,14,9],[164,302,31,9,-11],
      [296,291,55,21,8],[292,319,66,11,8],[300,262,37,27,-6],[234,413,106,77,21],
    ]},
    {x:482,y:325,w:109,h:102,depth:29,turn:.025,features:[
      [466,262,60,37,11],[474,328,18,36,25],[437,303,28,17,-13],[513,305,31,16,-14],
      [440,340,32,32,8],[525,337,33,27,7],[470,361,39,10,-8],[485,390,39,22,8],
      [536,266,34,15,8],[569,315,15,27,10],
    ]},
    {x:680,y:405,w:87,h:105,depth:15,turn:.038,features:[
      [668,341,58,24,12],[695,349,26,14,8],[687,403,18,35,23],
      [651,399,28,17,-10],[721,407,29,15,-10],[652,384,34,7,8],[720,391,32,7,8],
      [686,456,49,17,18],[685,473,34,8,-11],[690,495,37,12,8],
    ]},
    {x:824,y:390,w:86,h:113,depth:42,turn:-.14,features:[
      [799,307,47,35,13],[776,378,25,31,22],[804,355,27,16,-16],[831,389,32,28,7],
      [786,407,28,9,-11],[795,418,23,11,10],[813,458,49,24,16],[786,468,23,18,10],
      [847,309,30,24,9],[874,416,33,49,-8],[842,480,37,23,12],
    ]},
  ];

  function prepareCliff(ramp,noise,hash) {
    const columns=Math.floor((rockEnd-rockStart)/rockStep)+1;
    const rows=(rockBottom-rockTop)/rockStep+1;
    const depths=new Float32Array(columns*rows).fill(-Infinity), tones=new Uint8Array(depths.length);
    const dryRock=ramp(0x545956,0x696b63,0x7f7e76,0x949286,0xa9a398,0xb8b2a4,0xc9c3b5,
      0xd8d1c3,0xe6dfcc,0xf0e8d6);
    for(let col=0;col<columns;col++) {
      const side=rockStart+col*rockStep, x=photoX(side);
      const wing=ease((side-rockStart)/76)*ease((rockEnd-side)/112);
      const edge=profile(crest,x)+Math.sin(x*.084)*1.9+(1-wing)*64;
      const toe=blend(edge-6,profile(shoulderLimit,x),wing);
      for(let row=0;row<rows;row++) {
        const q=rockTop+row*rockStep, y=photoY(q);
        if(y<edge || y>toe) continue;
        const seam=(noise(side/8+q/13,side/38)-.5)*9+Math.sin(side*.17+q*.096)*2.9;
        const apron=12*ease((y-toe+51)/55);
        let depth=-285+.235*side+.60*(q+175)+seam+apron+45*ease((y-315)/205);
        depth-=68*ease((side-392)/120);
        let surface=0;
        for(const face of reliefs) {
          const dx=(x-face.x)/face.w, dy=(y-face.y)/face.h, radius=dx*dx+dy*dy;
          if(radius>=1) continue;
          const rim=ease((1-radius)*2.2);
          let rise=face.depth*Math.sqrt(1-radius)+(x-face.x)*face.turn;
          for(const [cx,cy,w,h,amount] of face.features) {
            const strength=1-((x-cx)/w)**2-((y-cy)/h)**2;
            if(strength>0) rise+=amount*strength*strength;
          }
          surface=Math.max(surface,rise*rim);
        }
        depth+=surface;
        const detail=x>=0 && x<1000 ? shadeRows[Math.floor((y-150)/8)]?.[Math.floor(x/8)] : null;
        const grain=hash(col,row), cracks=noise(side/10-q/17,q/7);
        const weathered=4.85+surface*.043+seam*.10+(cracks-.58)*2.2;
        const blendEdge=ease(x/38)*ease((1000-x)/43)*ease((toe-y)/47);
        let tone=detail && detail!=="."?blend(weathered,Number(detail),blendEdge):weathered;
        if(x>612 && x<750 && y>368 && y<414) {
          const lensX=x<686?650:721, lensY=x<686?390:397;
          const lens=((x-lensX)/30)**2+((y-lensY)/12)**2;
          tone+=1.3*ease(1-Math.abs(lens-1)/.45);
          tone+=2*ease(1-Math.abs(x-687)/19)*ease(1-Math.abs(y-386)/8);
        }
        const at=row*columns+col;
        depths[at]=depth;
        tones[at]=dryRock+clamp(Math.round(tone)+(grain>.978?1:grain<.028?-1:0),0,9);
      }
    }
    return {depths,tones,columns,rows};
  }

  function buildTerrain(renderer,camera,recipe) {
    const grid=createFieldTerrainGrid(), {cell,half,width,area,noise,hash,ramp}=grid;
    const court=base/cell, lights=[.64,.74,.83,.91,1,1.07,1.15];
    const names=Object.keys(colors), ids=Object.fromEntries(names.map((name,i)=>[name,i]));
    const shades=names.map(name=>{
      const rgb=parseInt(colors[name].slice(1),16), channels=[rgb>>>16,(rgb>>>8)&255,rgb&255];
      return ramp(...lights.map(light=>channels.reduce((packed,c)=>(packed<<8)|Math.min(255,Math.round(c*light)),0)));
    });
    const cliff=prepareCliff(ramp,noise,hash);
    const height=new Uint8Array(area), natural=new Uint8Array(area), material=new Uint8Array(area), top=new Uint8Array(area);
    const frontColumn=new Int16Array(area).fill(-1), projectedDepth=new Float32Array(area);
    const patches=indexTerrainFeatures(recipe.features);
    let highest=court;
    for(let row=0;row<width;row++) for(let col=0;col<width;col++) {
      const i=row*width+col, u=500+(row-half)*cell, v=(half-col)*cell;
      const s=-(u-500)*sin-v*cos, d=(u-500)*cos-v*sin;
      const wide=noise(s/145+6,d/124), small=noise(s/27,d/23-7);
      const north=ease((-v-205)/80), south=ease((v-235)/108);
      const bank=Math.max(north,south);
      const apronFront=-183+.145*s+19*Math.sin(s/78)+22*(wide-.5);
      const apronWidth=ease((s+240)/131)*ease((630-s)/156);
      const apron=north*apronWidth*ease((apronFront-d)/172)*(1-.68*ease((-d-316)/132));
      const hills=north*(4+12*wide+5*small)+south*(8+18*wide+9*small);
      const upperScree=-181+.265*s-15*Math.cos((s-90)/126)+15*(wide-.5);
      const fan=ease((-v-197)/44)*ease((s+20)/128)*ease((547-s)/155)*ease((upperScree-d)/51)*ease((d-upperScree+164)/103);
      const recedingRidge=1-.64*apronWidth*ease((-d-260)/148);
      const westernRidge=ease((30-u)/110)*ease((-s-409)/98)*ease((-d-83)/158);
      let rise=(hills+apron*(31+22*wide+12*small))*recedingRidge+fan*(9+14*small)+westernRidge*(13+18*wide+9*small);
      let name=wide>.62?"grass":wide<.36?"shade":"ground";
      if((bank>.48 || westernRidge>.32) && small>.40) name=wide>.66?"litter":"forest";
      if(apron>.24 && apron+small*.22>.41) name=apron+small*.31>.87?"granite":"talus";
      const chips=noise(s/8+d/37,d/11);
      if(fan>.19 && fan+chips*.26>.38) name=chips>.69?"granite":chips<.29?"gravel":"talus";
      const horizon=-414+23*Math.sin(s/79)+52*wide;
      if(d<horizon && (Math.abs(v)>195 || u<40 || u>960)) {
        rise-=clamp((horizon-d)*.80,0,160);
        name=rise<7?"sky":"distant";
      }
      let z=base+rise, paved=false;
      for(const patch of patches(s,d)) {
        const weight=patch.weight(s,d);
        if(weight<=0) continue;
        if(!patch.followsGround) z=blend(z,patch.level,weight);
        if(weight>.24 && (weight>.85 || small<.39+weight*.53)) name=patch.material;
        paved ||= weight>.4 && !patch.followsGround;
      }
      const native=Math.round(clamp(z,0,217)/cell);
      natural[i]=native;
      material[i]=ids[name];
      let topLevel=native;
      const speckle=(hash(row,col)-.5)*((name==="talus" || name==="gravel")?2.8:1.4);
      let topTone=shades[ids[name]]+(name==="sky"?4:clamp(Math.round(3.2+wide+small*.65+speckle),0,6));
      const cliffCol=Math.round((s-rockStart)/rockStep);
      const back=-498+.18*s;
      if(!paved && v<-208 && cliffCol>=0 && cliffCol<cliff.columns && d>back && d<-38 && d<-184+.41*s) {
        frontColumn[i]=cliffCol;
        projectedDepth[i]=d;
        const ceiling=Math.min(62,Math.ceil((base+pitch*d-rockTop)/cell));
        for(let level=ceiling;level>native;level--) {
          const color=rockColor(i,level);
          if(!color) continue;
          topLevel=level;
          topTone=color;
          break;
        }
      }
      height[i]=topLevel;
      top[i]=topTone;
      highest=Math.max(highest,topLevel);
    }
    function rockColor(i,z) {
      const d=projectedDepth[i], q=pitch*d-(z-court)*cell;
      const row=Math.round((q-rockTop)/rockStep);
      if(row<0 || row>=cliff.rows) return 0;
      const at=row*cliff.columns+frontColumn[i];
      const behind=cliff.depths[at]-d;
      return behind<0?0:cliff.tones[at];
    }
    for(let row=1;row<width-1;row++) for(let col=1;col<width-1;col++) {
      const i=row*width+col;
      if(height[i]!==natural[i] || material[i]===ids.sky) continue;
      const slope=(natural[i-1]-natural[i+1]+natural[i+width]-natural[i-width])*.36;
      const shade=shades[material[i]];
      top[i]=shade+clamp(top[i]-shade+Math.round(slope),0,6);
    }
    const result=bakeFieldTerrain(renderer,camera,grid,court,height,top,highest,(row,col,i,z)=>{
      if(z>natural[i]) return rockColor(i,z);
      const tone=material[i]===ids.sky?4:3+Math.round(hash(row>>1,col>>1)*1.2);
      if(height[i]>natural[i] && z>court+6) return shades[ids.granite]+tone;
      return shades[material[i]]+tone;
    });
    result.materialAt=(u,v)=>names[material[(Math.round((u-500)/cell)+half)*width+half-Math.round(v/cell)]];
    return result;
  }

  const studioRoof=times(10,i=>{
    const depth=11.9-i*1.26;
    return [box(0,-11.4,14.3+i*.74,29.4,depth,.55,i%3===2?"slate":"deep"),
      ...times(14,j=>box(-27+j*4.15+(i%2)*.7,-11.4,14.65+i*.74,1.09,depth,.43,"slate"))];
  }).flat();
  const studioFort=[
    box(0,-10.6,.25,28.1,10.6,.59,"tan"),box(0,-11.2,1.0,28.2,11.25,.61,"ash"),
    box(0,-22.4,7.3,28.0,.56,6.4,"moss"),box(28,-11.2,7.2,.61,11.1,6.31,"moss"),
    box(-28,-11.2,2.4,.64,11.1,1.82,"tan"),box(-28,-11,12.9,.61,11.1,1.16,"moss"),
    box(-28,-20.8,7.7,.59,2.1,5.43,"moss"),box(-28,-2.0,7.7,.59,2.13,5.43,"moss"),
    ...[-25,-18,-11,11,18,25].map(x=>box(x,-.84,2,3.15,.59,1.42,"moss")),
    box(0,-.89,12.6,28.14,.62,1.12,"moss"),
    ...[-28,-20.8,-13.8,-6.8,6.8,13.8,20.8,28].flatMap(x=>[
      rod(x,-.65,.5,x,-.65,13.66,.63,"wood"),box(x,-.56,.72,.85,.84,.64,"tan"),
    ]),
    ...[-24.4,-17.3,-10.3,10.3,17.3,24.4].flatMap(x=>[
      box(x,-.42,7.5,2.92,.48,4.37,"ash"),box(x,.07,7.47,2.47,.28,3.83,"deep"),
      ...[-1.28,1.28].map(gap=>box(x+gap,.26,7.47,.53,.43,3.9,"ash")),
      box(x,.26,5.57,2.52,.48,.51,"ash"),box(x,.23,9.82,2.53,.46,.53,"ash"),
    ]),
    ...[-17.8,-11,-4.2].map(y=>box(-28.36,y,7.7,.52,.65,4.75,"iv")),
    ...[3.05,11.53].map(z=>box(-28.35,-11,z,.49,7.21,.59,"iv")),
    rod(-28.6,-11,3.2,-28.6,-11,11.35,.58,"ash"),
    box(-20,-11,3.6,4.4,6.6,2.48,"wood"),box(-20,-11,6.4,4.98,6.6,.63,"tan"),
    box(-20,-10.7,8.1,2.6,4.85,1.81,"ash"),
    ...[-14.1,-11.3,-8.8,-6.4].map((y,i)=>oval(-21.2,y,9.5-i%3*.6,1.24,1.36,1.65,"iv")),
    ...[-4.7,4.7].map(x=>box(x,-.18,5.63,.62,.59,5.25,"iv")),
    ...[-3.75,3.75].map(x=>box(x,-1.65,4.85,.50,1.35,4.48,"ash")),
    box(0,-3.15,5.34,4.83,.52,4.97,"deep"),box(0,-.06,10.97,5.2,.64,1.14,"iv"),
    box(0,.56,11.2,4.55,.41,.66,"slate"),box(0,-.27,.29,5.3,.96,.38,"ash"),
    box(0,gateStep-1,.5,5.3,1.45,.5,"ash"),
    ...[-6.2,6.2].map(x=>box(x,-.21,7.98,.75,.68,.84,"gold")),
    ...[-4.6,4.6].flatMap(x=>[
      rod(x,-1.8,.4,x,-1.8,2.76,.49,"deep"),rod(x,1.1,.3,x,1.1,1.83,.46,"deep"),
      rod(x,-1.8,2.7,x,1.1,1.8,.48,"deep"),
    ]),
    ...studioRoof,
    ...[-22.75,.2].map(y=>box(0,y,14.22,29.25,.48,.58,"iv")),
    ...times(17,i=>rod(-27+i*3.35,-.52,13.77,-27+i*3.35,.84,14.12,.4,"wood")),
    box(13,-24.2,4.1,11.6,4.65,3.8,"moss"),
    ...times(4,i=>box(13,-25.6+i*.97,8.1+i*.59,12,3.1-i*.54,.51,"deep")),
    box(12.2,-19.3,14.2,2.58,2.35,13.4,"ash"),
    ...times(7,i=>box(12.2,-19.3,13.2+i*2.13,2.68,2.45,.48,i%2?"tan":"slate")),
    box(12.2,-19.3,27.4,2.7,2.47,.68,"ash"),
    ...[-20.4,-18.05].map(y=>box(12.2,y,28.46,2.3,1.01,.87,"slate")),
  ];

  const terrace=[
    box(0,0,1.1,34.4,11.3,1.25,"tan"),box(0,0,4.8,34,10.9,3.5,"tan"),
    box(0,0,9,34.7,11.45,1.1,"iv"),box(0,0,9.97,32.9,10,.62,"ash"),
    ...[-26,-18,-10,-2,6,14,22,30].flatMap(x=>[
      box(x,-11.15,5.1,3.18,.54,2.36,"steel"),box(x,-11.7,5.1,2.52,.25,1.76,"deep"),
      box(x,11.05,5.1,3.18,.55,2.15,"ash"),box(x,11.60,5.02,2.52,.31,1.48,"steel"),
    ]),
    ...[-1,1].flatMap(sign=>[
      box(sign*34.2,-1.4,4.47,.64,4.9,2.83,"slate"),
      box(sign*34.65,-2.3,4.24,.47,3.46,2.33,"steel"),
      ...times(8,i=>box(sign*(33.9-i*.80),-13.17-i*.66,.4+i*.58,.89,3.31,.59,"iv")),
      ...times(9,i=>box(sign*25,12.55+i*.93,8.86-i*.97,5.36,1,.96,"ash")),
    ]),
    ...times(16,i=>rod(-33+i*4.4,-10.25,10,-33+i*4.4,-10.25,12.9,.48,"slate")),
    rod(-33,-10.25,12.78,33,-10.25,12.78,.55,"ash"),rod(-33,-10.25,11.55,33,-10.25,11.55,.45,"steel"),
    rod(-33,-10.25,12.78,-33,10.1,12.78,.55,"ash"),rod(33,-10.25,12.78,33,10.1,12.78,.55,"ash"),
    ...[-25,-10,8,25].map(x=>box(x,-1,10.58,3.2,1.95,.53,"iv")),
    ...[-22,-7,8,23].map(x=>rod(x,-10,10.49,x,10,10.49,.45,"iv")),
    ...[-5,1,6].map(y=>rod(-30,y,10.49,30,y,10.49,.45,"ash")),
  ];
  const seating=[
    ...times(10,i=>{
      const y=15-i*3.24, z=5.8-i*.49, arch=1.45;
      return [-1,0,1].flatMap(section=>{
        const x=section*(21.2-i*.39), wide=section?8.4-i*.19:8.84;
        return [box(x,y+arch*section*section,z*.51,wide,1.39,Math.max(z*.51,.55),"tan"),
          box(x,y+arch*section*section,z+.28,wide-.36,1.06,.53,"clay"),
          rod(x-wide+.28,y+arch*section*section+.73,z+.24,x+wide-.28,y+arch*section*section+.73,z+.24,.46,"tea")];
      });
    }).flat(),
    ...[-1,1].flatMap(sign=>times(10,i=>box(sign*(10.55-i*.18),15-i*3.24,5.72-i*.49,1.36,1.48,.5,"ash"))),
    ...[-1,1].map(sign=>rod(sign*31.1,17,6.9,sign*27.7,-15,1.9,.68,"tan")),
  ];
  const stage=[
    box(0,0,.72,20,10.2,1.18,"tan"),box(0,0,1.97,21.1,10.75,.60,"iv"),
    box(0,-7,6.1,16.4,2.95,4.03,"tan"),box(0,-9,10.3,17.18,4.81,.68,"ash"),
    box(0,-3.75,6.4,12.2,.49,2.92,"steel"),box(0,-3.31,6.44,10.9,.44,2.48,"slate"),
    ...[-17.3,17.3].flatMap(x=>[box(x,-3.9,4.8,2.39,4.75,3.5,"tan"),box(x,-3.9,8.47,2.62,4.98,.55,"ash")]),
    ...times(4,i=>box(0,10.6+i*.77,1.68-i*.36,7.26,.81,.48,"ash")),
  ];

  const pole=[box(0,0,.55,1.7,1.9,.59,"ash"),box(0,0,1.64,1.39,1.54,.63,"tan"),
    box(0,.98,2.58,1.03,.57,.60,"slate"),rod(0,0,.8,0,0,16.7,.56,"steel"),oval(0,0,16.7,.77,.77,.8,"iv")];
  const flagDesigns=[
    ["red","sun","sky","az"],["red","iv","red","diamond"],["iv","iv","red","bear"],
    ["sky","iv","sky","wheel"],["iv","red","iv","bars"],["sky","sky","sky","sun"],
    ["gold","ink","red","checks"],["sky","sky","sea","wheel"],["gold","gold","gold","wheel"],
    ["sky","sky","sky","sun"],["sea","sea","sea","wheel"],["sky","iv","red","bars"],
  ];
  const flags=times(12,i=>[-1,1].map(side=>({
    at:venue(side*34.1,38+i*14.2),design:(i+5*(side>0))%flagDesigns.length,phase:i*.28+side*.17,
  }))).flat();
  function banner([top,middle,bottom,mark],phase) {
    return times(9,i=>{
      const t=i/8, wave=Math.sin(phase*Math.PI/3-t*3.4), droop=-t*(1.05+1.15*wave);
      const center=15.2+droop, fold=t*wave*.85;
      const emblem=i>=3 && i<=5;
      const centerPaint=mark==="diamond" && emblem?"iv":mark==="wheel" && emblem?"red":
        mark==="sun" && emblem?"gold":mark==="bear" && emblem?"tea":middle;
      const topPaint=mark==="az" && i%3===1?"gold":mark==="checks" && i>=4?"red":top;
      const bottomPaint=mark==="checks" && i<4?"ink":bottom;
      return [box(i,fold,center+1.38,.6,.53,.57,topPaint),
        box(i,fold,center,.60,.53,.97,centerPaint),box(i,fold,center-1.42,.60,.53,.57,bottomPaint)];
    }).flat();
  }

  function pine(seed) {
    const h=20+seed*1.4, lean=(seed-1.5)*.68;
    return [rod(0,0,0,lean,0,h,.82,"wood"),
      ...times(7,i=>{
        const z=h*(.32+i*.087), angle=seed*3+i*2.39996;
        const x=Math.cos(angle)*(5.3-i*.61), y=Math.sin(angle)*(5.1-i*.6);
        const crown=4.81-i*.52;
        return [rod(lean*z/h,0,z,x,y,z+1.25,.58,"wood"),
          taper(x*.61,y*.61,z+.66,3.9,crown,.5,.88,"moss"),
          oval(x,y,z+1.67,3.3-i*.28,2.99-i*.27,1.86,"moss")];
      }).flat(),taper(lean,0,h-7.1,8.8,3.05,.2,.92,"moss"),
    ];
  }
  const lowPine=[rod(0,0,0,0,0,7.7,.72,"wood"),oval(-2.2,0,5.8,4.5,2.66,2.8,"moss"),
    oval(2.9,1.16,7.1,3.98,2.52,2.57,"moss"),taper(0,-.7,7.2,6.6,3.5,.28,.89,"moss")];
  const granite=[oval(-.8,0,1.5,4.9,3.3,2.93,"ash"),oval(1.7,1.1,2,2.7,3.1,2.14,"slate"),
    oval(-2.2,.6,3.18,2.78,2.12,1.54,"iv")];
  const seat=[box(0,0,1.89,4.94,1.5,.52,"wood"),box(0,-1.46,3.6,4.9,.55,.89,"wood"),
    ...[-3.95,3.95].map(x=>box(x,0,.86,.62,1.04,.9,"tan"))];
  const trailSign=[rod(-2.8,0,0,-2.8,0,6.2,.56,"wood"),rod(2.8,0,0,2.8,0,6.2,.56,"wood"),
    box(0,0,6.2,3.76,.61,1.34,"tea"),box(0,.57,6.41,3.12,.41,.56,"tan")];
  const steps=times(6,i=>box(0,i*1.66,4.05-i*.63,4.52,1.62,Math.max(.55,4.1-i*.65),i%2?"ash":"tan"));
  const pineHills=[[-650,-224],[-617,-197],[-570,-215],[-529,-245],[-492,-226],[-459,-280],[-436,-307],
    [-620,-359],[-565,-344],[-519,-359],[-478,-326],[-434,-377],[-396,-411],[-356,-389],
    [-295,-404],[-243,-394],[-194,-382],[-139,-371],[-108,-358],[-55,-285],[-10,-289],[49,-246],
    [114,-233],[180,-214],[242,-204],[285,-190],[335,-165],[408,-180],[469,-191],[511,-163],
    [550,-189],[592,-180],[619,-138],[643,-103],[641,-56],[649,-16],[665,39],[633,84],
    [-580,82],[-514,126],[-438,158],[-383,207],[-323,238],[-256,255],[-177,288],[-105,307],[-26,340],
    [-611,224],[-520,260],[-465,288],[-381,324],[-302,365],[-225,399],[-164,452],[-95,496],
    [-4,537],[80,591],[166,646],[252,695],[328,741],[426,788],[496,851],[576,893]];
  const talusBands=[[-74,-256],[-26,-265],[27,-253],[77,-250],[127,-235],[180,-219],
    [234,-209],[274,-198],[319,-184],[367,-175],[429,-164],[476,-148]];
  const foothillPines=[[102,-224],[152,-188],[196,-158],[245,-139],[279,-113],[319,-89],
    [358,-78],[399,-73],[445,-83]];
  function cluster(centers,count,spread,seed) {
    return centers.flatMap(([s,d],group)=>times(count,index=>{
      const key=seed+group*49+index*13, angle=key*2.399963, r=spread*Math.sqrt((index+.5)/count);
      return [s+r*Math.cos(angle),d+r*Math.sin(angle),key];
    }));
  }

  registerRegionalField({
    country:"usa",id:46,key:"south-dakota",place:"サウスダコタ州",name:"ラシュモア山国立記念公園",
    site:"キーストーン南西、ラシュモア山国立記念公園",landmark:"彫刻家のアトリエ（Sculptor’s Studio）",
    description:"ブラックヒルズの花崗岩に4人の大統領の顔が彫られ、その下に岩屑の斜面とポンデローサマツの森が広がる。旗の道を抜けると、グランド・ビュー・テラスとその下の展示棟、円形劇場に着く。森を回るプレジデンシャル・トレイルは彫刻家のアトリエへ続く。戦場では見学路と施設間の距離を縮め、アトリエの位置と園路の向きを進軍路に合わせている。",
    sources:[
      ["米国国立公園局・見学施設と園路の案内図","https://www.nps.gov/media/photo/collection-item.htm?cid=305fb7af-a71b-469b-941e-a98b439c882f&id=3e1fef6a-a5aa-48c3-8fc6-62aa7fe79a7e"],
      ["米国国立公園局・アトリエ付近から見た花崗岩の彫刻","https://npgallery.nps.gov/AssetDetail/f4e0ced6-155d-4519-3e34-d86ac510e7e2"],
      ["米国国立公園局・プレジデンシャル・トレイルからの彫刻と松林","https://npgallery.nps.gov/AssetDetail/fabfaf93-1dd8-b71b-0b57-8519601d72ce"],
      ["米国国立公園局・旗の道","https://www.nps.gov/moru/learn/historyculture/avenue-of-flags.htm"],
      ["米国国立公園局・テラスと展示棟","https://www.nps.gov/places/grand-view-terrace.htm"],
      ["米国国立公園局・円形劇場","https://www.nps.gov/places/mount-rushmore-national-memorial-amphitheater.htm"],
      ["米国国立公園局・アトリエ内部の梁と石膏模型","https://www.nps.gov/places/sculptor-s-studio.htm"],
      ["米国国立公園局・アトリエの玄関、窓、丸太柱と屋根の記録","https://npshistory.com/publications/moru/nr-mount-rushmore-nmem-hd-add-bi.pdf#page=10"],
      ["施工者・アトリエ修復の現況写真","https://www.rangelconstructioncompany.com/projects/view/project/mt-rushmore-studio-and-residence/"],
      ["米国国立公園局・園路の舗装区間とアトリエに下りる階段","https://www.nps.gov/places/presidential-trail.htm"],
    ],
    terrain,fort:studioFort,fortScale,
    build(art,{renderer,model,sceneryFrame,stamp}) {
      const ground=buildTerrain(renderer,art.camera,terrain);
      const scenery=createFieldScenery(ground,sceneryFrame,colors.sky,art.camera.pitch);
      const place=(name,where,size,angle=venueAngle)=>scenery.place(name,...toField(...where),size,angle);
      model("fort",studioFort);
      for(const [name,parts,where,size] of [
        ["グランド・ビュー・テラスと展示棟",terrace,venue(0,2),1.77],
        ["円形劇場の段床と座席",seating,venue(0,-61),1.65],
        ["円形劇場の舞台",stage,venue(0,-113),1.38],
      ]) {
        model(name,parts);
        place(name,where,size);
      }
      model("州旗の支柱と台座",pole);
      for(const flag of flags) place("州旗の支柱と台座",flag.at,1.02);
      model("森の園路の腰掛け",seat);
      for(const [s,d,angle] of [[-401,-371,-19],[-301,-385,6],[163,-149,-9],[216,-128,-7],
        ...[-1,1].flatMap(sign=>[34,121,199,222].map(y=>[...venue(45*sign,y),venueAngle+90])),
        [-310,211,18],[-101,270,13],[191,449,20],[423,431,8]]) place("森の園路の腰掛け",[s,d],1.06,angle);
      model("園路の案内板",trailSign);
      for(const [s,d] of [[-399,-295],[-313,-378],[-139,-384],...[-136,17,220].map(y=>venue(47,y)),[-256,209],[321,390]])
        place("園路の案内板",[s,d],1.18,venueAngle);
      model("プレジデンシャル・トレイルの石段",steps);
      for(const [s,d,angle] of [[-395,-345,-43],[-342,-390,-85],[268,-108,-80],
        [...venue(-53,-76),venueAngle], [...venue(-55,-15),venueAngle]])
        place("プレジデンシャル・トレイルの石段",[s,d],1.18,angle);
      for(let i=0;i<4;i++) model("ポンデローサマツ"+i,pine(i));
      model("松の若木",lowPine);
      model("花崗岩の岩塊",granite);
      for(const [s,d,key] of cluster(pineHills,7,39,79)) {
        const [u,v]=toField(s,d);
        const groundKind=ground.materialAt(u,v);
        const young=key%4===0;
        const size=(young?.85:.91)+(key%71)*.0091;
        const elevation=ground.elevation(u,v);
        const silhouette=d*pitch-elevation-(young?14:27)*size;
        const belowFaces=s<155?-111:s<252?-88:-64;
        const west=u<23 && s<-410;
        if((!west && (Math.abs(v)<227 || (v>0 && v<221+(elevation+26*size)*1.78))) ||
          !["ground","shade","litter","grass","forest","distant","talus","granite"].includes(groundKind) ||
          elevation>52 || elevation<-9 || (s>44 && s<437 && v<0 && silhouette<belowFaces)) continue;
        place(young?"松の若木":"ポンデローサマツ"+key%4,[s,d],size,key%8*45);
      }
      for(const [s,d,key] of cluster(talusBands,14,35,41)) {
        const [u,v]=toField(s,d);
        const elevation=ground.elevation(u,v);
        if(v>-218 || !["talus","granite","gravel"].includes(ground.materialAt(u,v)) || elevation>39 ||
          (s>44 && s<437 && d*pitch-elevation<(s<155?-105:s<255?-83:-64))) continue;
        place("花崗岩の岩塊",[s,d],.27+(key%57)*.014,key%6*60);
      }
      for(const [s,d,key] of cluster(foothillPines,6,19,31)) {
        const [u,v]=toField(s,d);
        const kind=ground.materialAt(u,v), elevation=ground.elevation(u,v);
        const size=.52+(key%36)*.012;
        if(v>-207 || !["ground","shade","forest","grass","talus","gravel","litter"].includes(kind) ||
          d*pitch-elevation-14*size<(s<155?-112:s<248?-89:-62)) continue;
        place("松の若木",[s,d],size,key%8*45);
      }

      for(let i=0;i<flagDesigns.length;i++) for(let phase=0;phase<6;phase++)
        model(`flag/${i}/${phase}`,banner(flagDesigns[i],phase));
      let project;
      return {name:this.name,description:this.description,hasMotion:true,
        paint(ctx,scene,projectPoint) {
          project=projectPoint;
          scenery.paint(ctx,scene,projectPoint);
        },
        paintTerrain:scenery.paintTerrain,
        paintMotion(ctx,scene,seconds) {
          const size=scene.scale*1.02;
          for(const flag of flags) {
            const phase=seconds===null?0:Math.floor(((seconds*4.3+flag.phase)%6+6)%6);
            const where=toField(...flag.at), [x,y]=project(...where);
            const f=sceneryFrame(`flag/${flag.design}/${phase}`,-17,size);
            const step=size/f.resolution;
            ctx.drawImage(f.canvas,Math.round(x-f.x*step),Math.round(y-ground.elevation(...where)*scene.scale-f.y*step),
              Math.round(f.canvas.width*step),Math.round(f.canvas.height*step));
          }
        },
        drawEnemyFort(ctx,x,y,scale) {
          const setback=gateStep*fortScale*scale;
          stamp(ctx,"fort",x+setback*sin,y-setback*cos*pitch,scale*fortScale);
        },
      };
    },
  });
})();
