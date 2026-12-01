"use strict";

const get=id=>document.getElementById(id);
const picker=get("picker"), picture=get("picture");
for (const entry of japanFieldIndex) {
  let group=picker.lastElementChild;
  if (group?.label!==entry.region) {
    group=document.createElement("optgroup"); group.label=entry.region; picker.append(group);
  }
  group.append(new Option(entry.prefecture+"　"+entry.name,entry.key));
}
const scene={width:picture.width,height:picture.height,scale:1.12*.86,middle:238};
const angle=battleArt.camera.heading*Math.PI/180;
function project(u,v) {
  const run=u-500;
  return [scene.width/2+(-run*Math.sin(angle)-v*Math.cos(angle))*scene.scale,
    scene.middle+(run*Math.cos(angle)-v*Math.sin(angle))*battleArt.camera.pitch*scene.scale];
}
const [sx,sy,sw,sh,ox,oy,atlas]=battleArt.forts[1];
const ally=new Image();
ally.src=new URL(battleArt.atlases[atlas],new URL("../game/",document.baseURI)).href;
let generation=0;
let selectedField;
const reducedMotion=matchMedia("(prefers-reduced-motion: reduce)");
let motionTimer;
const layerToggle=get("terrain-only");
function fieldAddress(key) {
  const url=new URL(location.href);
  url.searchParams.set("field",key);
  if(layerToggle.checked) url.searchParams.set("view","terrain");
  else url.searchParams.delete("view");
  return url.href;
}
function drawField() {
  clearTimeout(motionTimer);
  if(!selectedField) return;
  const ctx=picture.getContext("2d"), bare=get("terrain-only").checked;
  ctx.imageSmoothingEnabled=false;
  if(bare) selectedField.paintTerrain(ctx,scene);
  else {
    selectedField.paint(ctx,scene,project);
    if(selectedField.hasMotion) {
      const moving=!reducedMotion.matches && !document.hidden;
      selectedField.paintMotion(ctx,scene,moving ? performance.now()/1000 : null);
      if(moving) motionTimer=setTimeout(drawField,1000/12);
    }
  }
  finishBattleBackdrop(ctx,picture.width,picture.height);
  if(bare) return;
  selectedField.drawEnemyFort(ctx,...project(76,0),scene.scale);
  const [ax,ay]=project(925,0), scale=1.65;
  ctx.drawImage(ally,sx,sy,sw,sh,Math.round(ax-ox*scale),Math.round(ay-oy*scale),Math.round(sw*scale),Math.round(sh*scale));
}
async function openField(key,push=false) {
  const index=Math.max(0,japanFieldIndex.findIndex(entry=>entry.key===key)), entry=japanFieldIndex[index];
  const ticket=++generation;
  picker.value=entry.key;
  get("prev").disabled=index===0; get("next").disabled=index===japanFieldIndex.length-1;
  get("where").textContent=entry.region+"　／　"+entry.prefecture;
  get("name").textContent=entry.name;
  get("play").href="battle-demo.html?field="+entry.key;
  if(push) history.pushState(null,"",fieldAddress(entry.key));
  picture.setAttribute("aria-busy","true");
  try {
    const [definition]=await Promise.all([loadJapanField(entry),ally.decode()]);
    if(ticket!==generation) return;
    selectedField=createRegionalField(battleArt,definition);
    drawField();
    picture.setAttribute("aria-label",definition.description);
    get("site").textContent=definition.site; get("landmark").textContent=definition.landmark;
    get("description").textContent=definition.description;
    get("sources").replaceChildren(...definition.sources.map(([label,url])=>{
      const li=document.createElement("li"), link=document.createElement("a");
      link.href=url; link.textContent=label; li.append(link); return li;
    }));
  } catch(error) {
    if(ticket!==generation) return;
    console.error(error); get("description").textContent="戦場を読み込めませんでした。ページを開き直してください。";
  } finally { if(ticket===generation) picture.setAttribute("aria-busy","false"); }
}
picker.addEventListener("change",()=>openField(picker.value,true));
layerToggle.addEventListener("change",()=>{
  history.replaceState(null,"",fieldAddress(picker.value));
  drawField();
});
reducedMotion.addEventListener("change",drawField);
document.addEventListener("visibilitychange",drawField);
get("prev").onclick=()=>openField(japanFieldIndex[picker.selectedIndex-1].key,true);
get("next").onclick=()=>openField(japanFieldIndex[picker.selectedIndex+1].key,true);
function openAddress() {
  const params=new URLSearchParams(location.search);
  layerToggle.checked=params.get("view")==="terrain";
  openField(params.get("field"));
}
window.addEventListener("popstate",openAddress);
openAddress();
