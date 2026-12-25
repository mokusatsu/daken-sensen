"use strict";

// 表示寸法を保ったまま、景物の1ドットを約1.8pxに合わせる。
function fieldSceneryResolution(projectedSize) {
  return Math.max(1/8, Math.min(1, Math.round(projectedSize / 1.8 * 8) / 8));
}

function createFieldTerrainGrid(half=330,cell=3.5) {
  const width = 2*half+1, area = width*width;
  const pixelColors = [0], tones = [[0,0,0,0,0,0,0]];
  function ramp(...swatches) {
    const start = pixelColors.length;
    // 材質ごとの色域を守り、段数の異なるパレットでも明度の変化率を合わせる。
    const light=swatches.map(rgb=>.213*(rgb>>16&255)+.715*(rgb>>8&255)+.072*(rgb&255));
    for (const value of light) {
      tones.push([.75,.85,.93,1,1.07,1.16,1.26].map(factor=>{
        const target=value*factor;
        let best=0;
        for(let i=1;i<light.length;i++)
          if(Math.abs(light[i]-target)<Math.abs(light[best]-target)) best=i;
        return start+best;
      }));
    }
    for (const rgb of swatches)
      pixelColors.push((0xff000000 | ((rgb & 255)<<16) | (rgb & 0xff00) | (rgb>>>16)) >>> 0);
    return start;
  }
  const clamp = (n,lo,hi) => Math.min(hi,Math.max(lo,n));
  function hash(x,y) {
    let n = Math.imul(x,374761393) + Math.imul(y,668265263);
    n = Math.imul(n ^ n>>>13,1274126177);
    return ((n ^ n>>>16) >>> 0)/4294967296;
  }
  function noise(x,y) {
    const a=Math.floor(x), b=Math.floor(y);
    let f=x-a, g=y-b;
    f=f*f*(3-2*f); g=g*g*(3-2*g);
    return (hash(a,b)*(1-f)+hash(a+1,b)*f)*(1-g) +
      (hash(a,b+1)*(1-f)+hash(a+1,b+1)*f)*g;
  }
  return {cell,half,width,area,pixelColors,tones,ramp,clamp,hash,noise};
}

// 断面の色だけを変え、素材判定や水面アニメーションに使う元の色番号は保つ。
function bakeFieldTerrain(renderer,camera,grid,court,height,top,highest,sideColor) {
  const {cell,half,width,area,pixelColors,tones}=grid;
  // 側面も天面と同じパレットを使うため、断面には天面と同じ幅の色番号を格納する。
  const count=highest+1, data=new top.constructor(area*count);
  const radii=new Float32Array(count).fill(-1);
  for (let row=0; row<width; row++) for (let col=0; col<width; col++) {
    const i=row*width+col, h=height[i];
    let color=top[i];
    if (color && row>=2 && col>=2 && row<width-2 && col<width-2) {
      const slope=(height[i+2]-height[i-2]-height[i+2*width]+height[i-2*width])/4;
      const step=Math.max(-3,Math.min(3,Math.round(slope)));
      if (step && tones[color]) color=tones[color][3+step];
    }
    const radius=(row-half)**2+(col-half)**2;
    for (let z=0; z<=h; z++) {
      data[z*area+i]=z===h ? color : sideColor(row,col,i,z);
      radii[z]=Math.max(radii[z],radius);
    }
  }
  for (let z=0; z<count; z++) radii[z]=Math.sqrt(radii[z])+1;
  const sprite={width,area,halfWidth:half,halfDepth:half,data,radii,count,pixelColors,...renderer.projection(radii)};
  const canvas=document.createElement("canvas");
  const depth=renderer.drawStack(canvas,sprite,camera.heading,{depth:true});
  const {frameHalf,floor}=sprite;
  const {pitch}=camera, sourceWidth=canvas.width;
  const courtDepth=court*cell*pitch, depthToLayer=1+pitch*pitch;
  let view;

  function sectionZ(index, sourceY, value) {
    // drawStack の深度式を逆算する。Float32 に丸めた同じ深度で元の行を確かめる。
    const y=sourceY-floor, layerOffset=value*pitch-y;
    const z=Math.round(layerOffset/depthToLayer);
    if (value===Math.fround((y+z)/pitch+pitch*z)) return z;
    // 輪郭が引き継いだ深度は、その輪郭の上下どちらかの行で記録されている。
    const above=Math.round((layerOffset+1)/depthToLayer);
    if (depth[index-sourceWidth]===value && value===Math.fround((y-1+above)/pitch+pitch*above)) return above;
    return Math.round((layerOffset-1)/depthToLayer);
  }

  function sourcePixels(length, offset, size, vertical) {
    // 座標だけを塗った帯を拡大し、Canvas が実際に選ぶ元画像の画素を調べる。
    const source=document.createElement("canvas");
    source.width=vertical ? 1 : canvas.width;
    source.height=vertical ? canvas.height : 1;
    const sourceCtx=source.getContext("2d");
    const labels=sourceCtx.createImageData(source.width,source.height);
    const colors=new Uint32Array(labels.data.buffer);
    for (let i=0; i<colors.length; i++) colors[i]=0xff000000|i;
    sourceCtx.putImageData(labels,0,0);

    const display=document.createElement("canvas");
    display.width=vertical ? 1 : length;
    display.height=vertical ? length : 1;
    const ctx=display.getContext("2d");
    ctx.imageSmoothingEnabled=false;
    ctx.drawImage(source,vertical ? 0 : offset,vertical ? offset : 0,
      vertical ? Math.max(1,size) : source.width*size,vertical ? source.height*size : Math.max(1,size));
    const pixels=new Int32Array(ctx.getImageData(0,0,display.width,display.height).data.buffer);
    const stride=vertical ? canvas.width : 1;
    for (let i=0; i<length; i++) pixels[i]=pixels[i] ? (pixels[i]&0xffffff)*stride : -1;
    return pixels;
  }

  function terrainView(scene) {
    const {width,height,scale,middle}=scene;
    if (view?.width===width && view.height===height && view.scale===scale && view.middle===middle) return view;
    const size=cell*scale;
    const x=Math.round(width/2-frameHalf*size), y=Math.round(middle-(floor-court)*size);
    const columns=sourcePixels(width,x,size,false);
    const rows=sourcePixels(height,y,size,true);
    view={width,height,scale,middle,size,x,y,columns,rows};
    return view;
  }

  return {
    cell,
    // 接地面では地形の画素を丸める際の半画素ぶんを許容する。
    contactTolerance:cell/(2*pitch),
    draw(ctx,scene) {
      const {x,y,size}=terrainView(scene);
      ctx.drawImage(canvas,x,y,canvas.width*size,canvas.height*size);
    },
    depthAt(scene,x,y,minElevation) {
      const {columns,rows}=terrainView(scene);
      const col=columns[x], row=rows[y];
      if (!(col>=0 && row>=0)) return -Infinity;
      const index=row+col, value=depth[index];
      if (minElevation!==undefined && (sectionZ(index,row/sourceWidth,value)-court)*cell<=minElevation) return -Infinity;
      return value*cell-courtDepth;
    },
    elevation(u,v) {
      const row=Math.round((u-500)/cell)+half, col=half-Math.round(v/cell);
      return (height[row*width+col]-court)*cell;
    },
  };
}
