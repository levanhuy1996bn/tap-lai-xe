// Only bind to loopback. Test the built site, then use fixture routes on Vite dev.
import {preview,createServer,loadEnv} from 'vite';
import {spawn} from 'node:child_process';
import {readFileSync,readdirSync} from 'node:fs';
import assert from 'node:assert/strict';

const host='127.0.0.1';
const {version}=JSON.parse(readFileSync('package.json','utf8'));
const env=loadEnv('production',process.cwd(),'');
const secrets=['TURNSTILE_SECRET_KEY','SUPABASE_SECRET_KEY'].map(key=>env[key]).filter(Boolean);
for(const file of readdirSync('dist',{recursive:true,withFileTypes:true})){
  if(!file.isFile()||!/(?:\.(?:js|html|css|json|map)|^\.env.*)$/.test(file.name))continue;
  assert.ok(!file.name.startsWith('.env'),'Unexpected env file in dist');
  const bytes=readFileSync(file.parentPath+'/'+file.name);
  assert.ok(!secrets.some(secret=>bytes.includes(secret)),'Server credential detected in dist');
}
async function run(server,name,env={},args=[]){
  const url=server.resolvedUrls.local[0];
  console.log('Checking',name,...args);
  const proc=spawn(process.execPath,['tests/integration/'+name+'.mjs',...args],{
    stdio:'inherit',env:{...process.env,VDO_URL:url,...env}
  });
  await new Promise((resolve,reject)=>{
    proc.once('error',reject);
    proc.once('exit',code=>code===0?resolve():reject(Error(name+' exited with '+code)));
  });
}
const site=await preview({preview:{host,port:4173,open:false}});
try{
  const res=await fetch(new URL('version.json',site.resolvedUrls.local[0]));
  const {build}=await res.json();
  assert.ok(build.startsWith(version+'.'),'Rebuild dist before the browser test');
  console.log('Build',build);
  await run(site,'beta-pages');
  await run(site,'save-recovery');
}finally{await site.close()}
const dev=await createServer({server:{host,port:5197,open:false}});
try{
  await dev.listen();
  await run(dev,'beta-mobile',{SAVER:'1'});
  await run(dev,'beta-mobile',{SAVER:'0'});
  await run(dev,'touch-stick');
  await run(dev,'beta-convoy');
  await run(dev,'beta-convoy',{},['--company']);
  await run(dev,'beta-convoy',{},['--site']);
}finally{await dev.close()}
