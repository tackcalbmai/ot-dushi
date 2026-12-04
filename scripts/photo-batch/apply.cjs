/* Apply a prepared photo batch to an existing catalog, without generating artwork. */
const assert = require('node:assert/strict');
function applyPhotoBatch(source, prepared) {
  const match=source.match(/window\.VISUALS=(\[[\s\S]*?\]);/);
  assert(match,'Catalog not found');
  const all=JSON.parse(match[1]), ids=new Set(), paths=new Set();
  let added=0,replaced=0;
  for(const entry of prepared.items) {
    const t=entry.card;
    assert(['add','replace'].includes(entry.action),'Invalid action');
    assert(/^photo-[a-z0-9-]+$/.test(t.id) && !ids.has(t.id),'Duplicate or invalid ID');
    assert(['greeting','design'].includes(t.section),'No generated memes');
    assert(t.rights==='original-image' && t.composition==='photo' && t.digitalOnly===false && Math.min(...t.nativeSize)>=1000,'Not a full-size photo');
    assert(t.asset.startsWith('/templates/photos/'+prepared.batch+'/') && t.asset.endsWith('.webp') && t.asset===t.thumb && !paths.has(t.asset),'Invalid or duplicate asset');
    assert(Array.isArray(t.photoTags) && t.photoTags.length && new Set(t.photoTags).size===t.photoTags.length && t.photoTags.every(k=>typeof k==='string'&&/^[a-z][a-z-]*$/.test(k)),'Missing visual photo tags');
    assert(t.ru && t.lv && t.variants?.length && t.variants.every(v=>v.ru?.top && v.lv?.top),'Missing localized copy');
    assert(t.categories.includes(t.category) && t.captionBox.length===4 && t.captionBox.every(n=>Number.isFinite(n)&&n>0&&n<=1),'Invalid metadata');
    assert(/^[a-f0-9]{40}$/.test(entry.sha),'Invalid image hash');
    const i=all.findIndex(v=>v.id===t.id);
    if(entry.action==='replace'){
      assert(i>=0 && all[i].section===t.section,'Invalid replacement');
      all[i]={...all[i],...t};replaced++;
    }else{
      assert(i<0,'Card already exists');all.unshift(t);added++;
    }
    ids.add(t.id);paths.add(t.asset);
  }
  assert(new Set(all.map(v=>v.id)).size===all.length && new Set(all.map(v=>v.asset)).size===all.length,'Catalog collision');
  const stats={unique:all.length,newPhotos:all.filter(v=>v.newPhoto).length,greetings:all.filter(v=>v.section==='greeting').length,invitations:all.filter(v=>v.section==='design').length,humor:0};
  const catalog=source.replace(match[0],()=> 'window.VISUALS='+JSON.stringify(all)+';').replace(/window\.ODPhotoCatalog=Object\.freeze\(\{[^}]+\}\);/,()=> 'window.ODPhotoCatalog=Object.freeze('+JSON.stringify(stats)+');');
  assert(catalog.includes('window.ODPhotoCatalog=Object.freeze('+JSON.stringify(stats)+');'),'Stats were not updated');
  return {catalog,stats,added,replaced};
}
module.exports={applyPhotoBatch};
if(require.main===module){const fs=require('node:fs');const [catalog,manifest,output]=process.argv.slice(2);if(!output)throw Error('Usage: node apply.cjs catalog.js prepared.json output.js');const r=applyPhotoBatch(fs.readFileSync(catalog,'utf8'),JSON.parse(fs.readFileSync(manifest,'utf8')));fs.writeFileSync(output,r.catalog);console.log(JSON.stringify({stats:r.stats,added:r.added,replaced:r.replaced}));}
