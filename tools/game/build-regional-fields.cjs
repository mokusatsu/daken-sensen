const assert = require("node:assert/strict");
const {createHash} = require("node:crypto");
const {readFileSync,writeFileSync} = require("node:fs");
const {join} = require("node:path");
const {createContext,runInContext} = require("node:vm");
const japanMap = require("../stage-map/japan-assets.json");
const usaMap = require("../stage-map/usa-assets.json");
const euMap = require("../stage-map/eu-assets.json");
const {camera,fieldLayout} = require("../../game/battle-art.js");
const dir = join(__dirname,"../../game/regional-fields");

function buildRegionalFieldIndex(write = writeFileSync) {
  const read = name => readFileSync(join(dir,name+".js"),"utf8").replaceAll("\r\n","\n");
  let field, revision, revisionKey;
  const register = model => { assert.ok(!field); field=model; };
  const context = createContext({battleArt:{camera,fieldLayout}, registerJapanField:register, registerRegionalField:register,
    registerJapanFieldRevision(key, revise) {
      assert.ok(!revision);
      revisionKey=key;
      revision=revise;
    }});
  function run(file) {
    const source=read(file);
    runInContext(source,context,{filename:file+".js"});
    return source;
  }
  const hash = (...sources) => createHash("sha256").update(sources.join("\n")).digest("hex").slice(0,12);
  run("field-terrain");
  run("landscape");
  const japan=[], keys=new Set();
  for (const region of japanMap.regions) for (const id of region.ids) {
    const file=String(id).padStart(2,"0");
    field=revision=null;
    const special = id===46 ? "kagoshima" : id===47 ? "okinawa" : null;
    const dependencies=special ? [run(special+"-terrain"),run(special+"-field")] : [];
    const source=run(file);
    assert.equal(field.id,id);
    assert.ok(/^[a-z]+$/.test(field.key) && !keys.has(field.key),file+" のキー");
    keys.add(field.key);
    checkMetadata(field,file);
    assert.ok(field.prefecture?.trim(),file+" の都道府県");
    if (!field.build) {
      const {forms=[],features=[],colors}=field.terrain;
      assert.ok(field.fort.length && field.props.length>=2,file+" の造形");
      assert.ok(["land","water"].includes(field.terrain.base) && features.length,file+" の地形図");
      assert.ok(Object.values(colors).every(hex=>/^#[0-9a-f]{6}$/i.test(hex)) && Object.keys({snow:0,sand:0,haze:0,...colors}).length*9<=255,file+" のパレット");
      for(const [shape,x,y,w,d,h,material] of forms)
        assert.ok(shape && [x,y,w,d,h].every(Number.isFinite) && (colors[material] || ["sand","snow"].includes(material)),file+" の地形断面");
      for(const feature of features) {
        assert.ok(["area","line","ridge"].includes(feature.shape) && Number.isFinite(feature.level),file+" の地形");
        assert.ok(feature.points.length>=(feature.shape==="area"?3:2) && feature.points.every(p=>p.length===2 && p.every(Number.isFinite)),file+" の地形座標");
        assert.ok(feature.shape==="area" || feature.width>0,file+" の線幅");
        assert.ok(colors[feature.material] || ["sand","snow"].includes(feature.material),file+" の地形色 "+feature.material);
      }
      for (const prop of field.props) {
        const {at=[],runs=[],motion}=prop;
        assert.ok(prop.label && prop.parts.length && (at.length || runs.length),file+" の景物");
        assert.ok(at.every(point=>[3,4].includes(point.length) && point.every(Number.isFinite) && point[2]>0),file+" の配置と向き");
        if(runs.length) {
          assert.ok(Number.isFinite(prop.span) && prop.span>0,file+" の部材長");
          assert.ok(runs.every(path=>path.length>=2 && path.every((p,i)=>p.length===2 && p.every(Number.isFinite) &&
            (!i || p[0]!==path[i-1][0] || p[1]!==path[i-1][1]))),file+" の連続配置");
        }
        if(motion?.type==="waterfall") {
          const paths=motion.paths ?? [motion.points];
          assert.ok(motion.width>0 && paths.length && paths.every(path=>path?.length>=2 &&
            path.every(p=>p.length===3 && p.every(Number.isFinite))), file+" の落水経路");
        } else if(motion) assert.ok(motion.type==="steam" && Number.isFinite(motion.height),file+" の環境演出");
      }
    }
    const {key,prefecture}=field;
    const revisedSource=run("japan-revisions/"+key);
    assert.ok(revisionKey===key && typeof revision==="function",file+" の戦場の修正");
    const approved=revision(field);
    assert.equal(approved.id,id,file+" の修正後の拠点番号");
    assert.equal(approved.key,key,file+" の修正後のキー");
    checkMetadata(approved,file);
    japan.push({country:"japan",id,key,prefecture,name:approved.name,landmark:approved.landmark,region:region.name,
      version:hash(source,...dependencies,revisedSource)});
  }
  function overseas(country, map) {
    const places=new Map(map.areas.map(area=>[area.id,area.name]));
    const entries=[];
    for (const region of map.regions) for (const id of region.ids) {
      const file=country+"/"+id;
      field=null;
      const source=run(file);
      assert.equal(field.country,country,file+" の戦区");
      assert.equal(field.id,id,file+" の拠点番号");
      checkMetadata(field,file);
      assert.ok(field.terrain && field.fort.length && (field.props?.length || typeof field.build==="function"),file+" の造形");
      assert.ok(places.has(id),file+" の地名");
      entries.push({country,id,place:field.place ?? places.get(id),name:field.name,landmark:field.landmark,version:hash(source)});
      places.delete(id);
    }
    assert.equal(places.size,0,country+" の戦場が不足しています");
    return entries;
  }
  const index = {japan,usa:overseas("usa",usaMap),eu:overseas("eu",euMap)};
  assert.equal(new Set(japan.map(entry=>entry.id)).size,47);
  assert.equal(index.usa.length,50);
  assert.equal(index.eu.length,45);
  const versions = Object.fromEntries(Object.entries(index).map(([country, entries]) => [country, hash(JSON.stringify(entries))]));
  addFortDescriptions(index);
  write(join(dir,"index.js"),"const regionalFieldIndex = "+JSON.stringify(index,null,2)+";\n"+
    "const regionalFieldVersions = "+JSON.stringify(versions)+";\n"+
    "const japanFieldIndex = regionalFieldIndex.japan;\n");
}

function addFortDescriptions(index) {
  const fields = new Map(Object.values(index).flat().map(entry => [entry.country+"/"+entry.id, entry]));
  const guide = readFileSync(join(__dirname,"fort-guide.md"),"utf8");
  for (const line of guide.split(/\r?\n/)) {
    const [,country,id,landmark,fortName,description,sources] = line.split("|").map(value => value.trim());
    if (!/^\d+$/.test(id)) continue;
    const key = country+"/"+id;
    const entry = fields.get(key);
    assert.ok(entry,key+" は本編未収録または案内文が重複しています");
    assert.equal(landmark,entry.landmark,key+" の建物名");
    assert.ok(description && sources?.includes("https://"),key+" の案内文と参考資料");
    if (fortName) entry.fortName = fortName;
    entry.fortDescription = description;
    fields.delete(key);
  }
  assert.equal(fields.size,0,"敵拠点の案内文がありません "+Array.from(fields.keys()).join(", "));
}

function checkMetadata(field, file) {
  for (const name of ["name","site","landmark","description"]) assert.ok(field[name]?.trim(),file+" "+name);
  assert.ok(field.sources?.length && field.sources.every(([label,url])=>label && /^https?:\/\//.test(url)),file+" の取材資料");
}

if(require.main===module) buildRegionalFieldIndex();
module.exports={buildRegionalFieldIndex};
