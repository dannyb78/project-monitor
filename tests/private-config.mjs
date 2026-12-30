import assert from 'node:assert/strict';
import {mkdtemp,mkdir,writeFile,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {readPrivateConfig} from '../local/config.mjs';
const root=await mkdtemp(join(tmpdir(),'pm-config-'));
try{
 const publicRoot=join(root,'public'),privateRoot=join(root,'private');await mkdir(publicRoot);await mkdir(privateRoot);
 const configPath=join(privateRoot,'config.json'),p={projectId:'synthetic',repository:'example/private',branch:'master',sources:['docs/a.md']},cfg={schemaVersion:1,projects:[p]};
 await writeFile(configPath,JSON.stringify(cfg));assert.deepEqual((await readPrivateConfig({publicRoot,configPath})).projects,[p]);
 for(const bad of [{...cfg,token:'synthetic'},{...cfg,projects:[p,p]},{...cfg,projects:[{...p,sources:['../secret']}]},{...cfg,projects:[{...p,token:'synthetic'}]}]){
  await writeFile(configPath,JSON.stringify(bad));await assert.rejects(readPrivateConfig({publicRoot,configPath}));
 }
 const inside=join(publicRoot,'config.json');await writeFile(inside,JSON.stringify(cfg));await assert.rejects(readPrivateConfig({publicRoot,configPath:inside}));
 console.log('PASS private config: external root, strict fields, no token, unique projects, safe paths');
}finally{await rm(root,{recursive:true,force:true})}
