// Contract for snapshots and adapter outputs. No project-specific interpretation.
function validateSnapshot(d,p){
 if(!d||!/^[a-f0-9]{40}$/.test(d.sha)||!Number.isFinite(Date.parse(d.at))||!p.sources.every(s=>typeof d.docs?.[s.path]==='string'&&d.docs[s.path].trim())||!['issues','prs'].every(k=>Array.isArray(d[k])&&d[k].every(x=>Number.isSafeInteger(x.number)&&x.number>0&&typeof x.title==='string')))throw Error('Formato snapshot non valido');
 return d;
}
function validateModel(m){
 const id=/^[#A-Za-z0-9_.-]+$/;
 if(!(m.records instanceof Map)||!m.records.has(m.defaultSelection)||!m.groups[m.defaultGroup])throw Error('Modello adattatore non valido');
 for(const [k,v] of m.records){if(!id.test(k)||v.id!==k||typeof v.name!=='string'||typeof v.state!=='string'||!/^https:\/\/github\.com\/[A-Za-z0-9_./#-]+$/.test(v.url))throw Error('Record non valido: '+k)}
 for(const [parent,kids] of Object.entries(m.children)){if(!m.records.has(parent)||kids.some(x=>!m.records.has(x)))throw Error('Gerarchia non valida')}
 const visit=(x,seen=new Set())=>{if(seen.has(x))throw Error('Ciclo gerarchico');for(const kid of m.children[x]||[])visit(kid,new Set([...seen,x]))};for(const k of Object.keys(m.children))visit(k);
 for(const n of m.nodes)if(!m.records.has(n[0])||!Number.isFinite(n[5])||!Number.isFinite(n[6]))throw Error('Nodo non valido');
 for(const [g,ids] of Object.entries(m.groups))if(!id.test(g)||!ids.size||![...ids].every(x=>m.nodes.some(n=>n[0]===x)))throw Error('Gruppo grafo non valido');
 return m;
}
