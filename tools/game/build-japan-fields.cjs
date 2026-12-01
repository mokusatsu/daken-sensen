const assert = require("node:assert/strict");
const {createHash} = require("node:crypto");
const {readFileSync,writeFileSync} = require("node:fs");
const {join} = require("node:path");
const {runInNewContext} = require("node:vm");
const map = require("../stage-map/japan-assets.json");
const dir = join(__dirname,"../../game/regional-fields");

function buildJapanFieldIndex(write = writeFileSync) {
  const read = name => readFileSync(join(dir,name+".js"),"utf8").replaceAll("\r\n","\n");
  const entries=[], keys=new Set();
  for (const region of map.regions) for (const id of region.ids) {
    const file=String(id).padStart(2,"0"), source=read(file);
    let field;
    runInNewContext(source,{registerJapanField: model => { assert.ok(!field); field=model; },
      createOkinawaField(){}, createKagoshimaField(){}},{filename:file+".js"});
    assert.equal(field.id,id);
    assert.ok(/^[a-z]+$/.test(field.key) && !keys.has(field.key),file+" のキー");
    keys.add(field.key);
    for (const name of ["name","prefecture","site","landmark","description"]) assert.ok(field[name]?.trim(),file+" "+name);
    assert.ok(field.sources?.length && field.sources.every(([label,url])=>label && /^https?:\/\//.test(url)),file+" の取材資料");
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
    const digest=createHash("sha256").update(source);
    if (field.build) digest.update(read(field.key+"-terrain")).update(read(field.key+"-field"));
    const version=digest.digest("hex").slice(0,12);
    entries.push({id,key:field.key,prefecture:field.prefecture,name:field.name,region:region.name,version});
  }
  assert.equal(entries.length,47);
  write(join(dir,"index.js"),"const japanFieldIndex = "+JSON.stringify(entries,null,2)+";\n");
}
if(require.main===module) buildJapanFieldIndex();
module.exports={buildJapanFieldIndex};
