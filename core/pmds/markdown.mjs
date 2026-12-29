// Restricted PMDS Markdown grammar; no HTML rendering or network.
export function visibleLines(source) {
  let fence=null, comment=false;
  return String(source).replace(/^\uFEFF/,'').split(/\r?\n/).map((raw,i)=>{
    let line=raw;
    if(fence){const end=line.match(/^ {0,3}(`{3,}|~{3,})\s*$/);if(end&&end[1][0]===fence[0]&&end[1].length>=fence.length)fence=null;return {line:i+1,text:''}}
    let out='';
    while(line.length){if(comment){const j=line.indexOf('-->');if(j<0)break;comment=false;line=line.slice(j+3)}else{const j=line.indexOf('<!--');if(j<0){out+=line;break}out+=line.slice(0,j);line=line.slice(j+4);comment=true}}
    const start=out.match(/^ {0,3}(`{3,}|~{3,})/);if(start){fence=start[1];out=''}
    return {line:i+1,text:out};
  });
}
const heading=t=>t.match(/^ {0,3}(#{1,6})\s+(.+?)\s*#*\s*$/);
export const anchor=s=>s.trim().toLowerCase().replace(/[^\p{L}\p{N}\s_-]/gu,'').replace(/\s+/g,'-');
export function section(lines,name) {
  const matches=lines.map((l,i)=>({i,h:heading(l.text)})).filter(x=>x.h&&anchor(x.h[2])===anchor(name));
  if(matches.length!==1)return {count:matches.length,lines:[]};
  const {i,h}=matches[0];let end=i+1;
  while(end<lines.length){const next=heading(lines[end].text);if(next&&next[1].length<=h[1].length)break;end++}
  return {count:1,lines:lines.slice(i+1,end)};
}
export function cells(text) {
  let s=text.trim(), out=[], part='';
  if(!s.includes('|'))return null;
  if(s.startsWith('|'))s=s.slice(1);
  if(s.endsWith('|')&&!s.endsWith('\\|'))s=s.slice(0,-1);
  for(let i=0;i<s.length;i++){if(s[i]==='\\'&&s[i+1]==='|'){part+='|';i++}else if(s[i]==='|'){out.push(part.trim());part=''}else part+=s[i]}
  out.push(part.trim());return out;
}
export function tables(lines) {
  const result=[];
  for(let i=0;i+1<lines.length;i++){
    const header=cells(lines[i].text),sep=cells(lines[i+1].text);
    if(!header||!sep||header.length!==sep.length||!sep.every(x=>/^:?-{3,}:?$/.test(x)))continue;
    const body=[];let j=i+2;
    for(;j<lines.length;j++){const row=cells(lines[j].text);if(!row||!lines[j].text.trim())break;body.push({values:row,line:lines[j].line})}
    result.push({header,line:lines[i].line,body});i=j-1;
  }
  return result;
}
export function sheets(lines) {
  const result=[];
  for(let i=0;i<lines.length;i++){
    const h=heading(lines[i].text),m=h?.[2].match(/^([^\s]+)\s+[–—-]\s+(.+)$/);
    if(!m)continue;
    let j=i+1;while(j<lines.length&&!lines[j].text.trim())j++;
    const entries=[['ID',m[1]],['Titolo',m[2]]];
    for(;j<lines.length;j++){const f=lines[j].text.match(/^\s*[-*+]\s+(?:\*\*)?([^:]+?)(?:\*\*)?:\s*(?:\*\*)?(.*)$/);if(!f)break;entries.push([f[1].replace(/\*\*$/,''),f[2]])}
    if(entries.some(([k])=>/^(tipo|type)$/i.test(k.trim())))result.push({entries,line:lines[i].line});
  }
  return result;
}
