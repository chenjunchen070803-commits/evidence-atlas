export async function fingerprint(bytes) {
  const digest=await crypto.subtle.digest('SHA-256',bytes);
  return [...new Uint8Array(digest)].map(b=>b.toString(16).padStart(2,'0')).join('');
}
export function validateProject(p) {
  if (p?.version!==1 || typeof p.title!=='string' || !Array.isArray(p.claims) || !Array.isArray(p.artifacts) || !Array.isArray(p.links)) throw Error('无效的 Evidence Atlas 项目');
  const unique=(items)=>new Set(items.map(x=>x.id)).size===items.length;
  if (!unique(p.claims)||!unique(p.artifacts)) throw Error('项目包含重复 ID');
  if (new Set(p.artifacts.map(a=>a.name)).size!==p.artifacts.length) throw Error('项目包含重复文件名，请先重命名');
  for (const c of p.claims) if (!c || typeof c.id!=='string' || typeof c.text!=='string') throw Error('结论格式无效');
  for (const a of p.artifacts) if (!a || typeof a.id!=='string' || typeof a.name!=='string' || !/^[a-f0-9]{64}$/.test(a.sha256) || !Number.isSafeInteger(a.size) || a.size<0) throw Error('文件清单格式无效');
  const keys=new Set();
  for (const l of p.links) {
    if (!l || !p.claims.some(c=>c.id===l.claimId) || !p.artifacts.some(a=>a.id===l.artifactId) || !['supports','contradicts','context'].includes(l.relation) || typeof l.note!=='string') throw Error('证据关联无效或引用不存在');
    const key=JSON.stringify([l.claimId,l.artifactId,l.relation]); if(keys.has(key)) throw Error('存在重复关联'); keys.add(key);
  }
  return p;
}
export function audit(p) {
  validateProject(p);
  const claims=p.claims.map(c=>{
    const links=p.links.filter(l=>l.claimId===c.id), supports=links.filter(l=>l.relation==='supports').length, contradicts=links.filter(l=>l.relation==='contradicts').length;
    return {...c,supports,contradicts,status:contradicts?'contested':supports?'linked':'gap'};
  });
  return {claims, gaps:claims.filter(c=>c.status==='gap').length,contested:claims.filter(c=>c.status==='contested').length,
    unlinked:p.artifacts.filter(a=>!p.links.some(l=>l.artifactId===a.id)).length,
    coverage:claims.length?Math.round(claims.filter(c=>c.supports>0).length/claims.length*100):0};
}
export function compareManifest(before,after) {
  const changed=[], added=[], removed=[];
  for(const a of after.artifacts){const old=before.artifacts.find(b=>b.name===a.name); if(!old) added.push(a.name); else if(old.sha256!==a.sha256) changed.push(a.name);}
  for(const a of before.artifacts) if(!after.artifacts.some(b=>b.name===a.name)) removed.push(a.name);
  return {changed,added,removed};
}
export function markdown(p) {
  const report=audit(p), safe=s=>s.replace(/[\r\n]/g,' ').replace(/[\\`*_{}\[\]<>#|]/g,'\\$&');
  return `# ${safe(p.title)}\n\nEvidence coverage: ${report.coverage}% (links, not scientific verification).\n\n`+report.claims.map(c=>`## ${safe(c.text)}\n\nStatus: ${c.status}\n\n`+p.links.filter(l=>l.claimId===c.id).map(l=>{const a=p.artifacts.find(a=>a.id===l.artifactId);return `- ${l.relation}: ${safe(a.name)} — ${safe(l.note)}\n  SHA-256: ${a.sha256}`;}).join('\n')).join('\n\n');
}
