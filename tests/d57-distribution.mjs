import assert from 'node:assert/strict';
import {readFile,access} from 'node:fs/promises';
const read=p=>readFile(new URL('../'+p,import.meta.url),'utf8');
const staticSource=await read('local/static.mjs');
const install=await read('local/windows/install.ps1');
const maintain=await read('local/windows/maintain.ps1');
const paths=staticSource.match(/const allowed=new Set\(\[(.*?)\]\)/s)[1].match(/'[^']+'/g).map(s=>s.slice(1,-1));
for(const path of paths){
 await access(new URL('../'+path,import.meta.url));
 const root=path.split('/')[0];
 assert.ok(install.includes("'"+root+"'"),path);
 assert.ok(maintain.includes("'"+root+"'"),path);
}
assert.ok(install.includes('ConvertFrom-SecureString'));
assert.ok(!install.includes('-AsPlainText'));
assert.ok(maintain.includes('managed-previous'));
assert.ok(!maintain.includes('Remove-Item -LiteralPath $private'));
console.log('PASS D57 static inventory and distribution contract');
