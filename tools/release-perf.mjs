// Instrument only an isolated production build. Never publish the probe.
import {build,preview} from 'vite';
import {chromium} from 'playwright';
import {mkdtemp,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {execFileSync} from 'node:child_process';
import assert from 'node:assert/strict';
import {initialProfile,guestKey} from '../src/game/career.js';
import {regions} from '../src/game/landscapes.js';
import {TILE_LIMIT} from '../src/game/terrain-window.js';

const outDir=await mkdtemp(join(tmpdir(),'vdo-perf-'));
let server,browser;
try{
 await build({logLevel:'error',build:{outDir},plugins:[{name:'release-probe',enforce:'pre',transform(code,id){
   if(id.endsWith('/src/simulator.jsx'))return code.replace('const tickStart=performance.now();',
     'window.probe={gl,scene,car:session.current,settings};const tickStart=performance.now();');
   if(id.endsWith('/src/dat-world.jsx'))return code.replace('const view = target.current;',`
     window.activeTiles=tiles.length;
     const view = target.current;`).replace('    return ground;\n  }, [route, left',`
     if(tile){
       window.loadedTiles=(window.loadedTiles||0)+1;
       const released=()=>{window.releasedTiles=(window.releasedTiles||0)+1;ground.removeEventListener('dispose',released)};
       ground.addEventListener('dispose',released);
     }
     return ground;
  }, [route, left`);
 }}]});
 server=await preview({build:{outDir},preview:{host:'127.0.0.1',port:5651,open:false}});
 browser=await chromium.launch({channel:'chrome'});
 const cdp=await browser.newBrowserCDPSession();
 const rss=async()=>{
   const ids=(await cdp.send('SystemInfo.getProcessInfo')).processInfo.map(x=>x.id);
   return Math.round(execFileSync('ps',['-o','rss=','-p',ids.join(',')]).toString().trim().split(/\s+/).reduce((s,v)=>s+Number(v),0)/1024);
 };
 console.log(browser.version());
 for(const [quality,weather,hour,sites] of [
   ['normal','clear',3,['nb','hl','hue','nb','mp','dn','sg','rg','nb']],
   ['low','rain',15,['sg','nb']],['high','snow',3,['mp','nb']]
 ]){
   const p=await browser.newPage({viewport:{width:1280,height:720}});
   const errors=[];
   p.on('pageerror',e=>{errors.push(e.message);console.error(e.message.slice(0,120))});
   await p.addInitScript(({key,profile,quality,weather,hour})=>{
     Date.now=()=>Date.UTC(2026,11,24,hour);
     localStorage.setItem(key,JSON.stringify(profile));
     localStorage.setItem('vdo:weather-mode',JSON.stringify(weather));
     localStorage.setItem('truong-lai-ao:settings',JSON.stringify({quality,autoGraphics:false,adaptive:false,christmas:false}));
   },{key:guestKey,profile:{...initialProfile(),vehicle:'xforce',owned:['xforce']},quality,weather,hour});
   await p.goto(server.resolvedUrls.local[0]);
   await p.waitForFunction(()=>window.probe&&window.activeTiles);
   await p.locator('.drive-loading').waitFor({state:'hidden'});
   const session=await p.context().newCDPSession(p);
   console.log(quality,weather,await p.evaluate(()=>{
     const ctx=probe.gl.getContext();
     return ctx.getParameter(ctx.getExtension('WEBGL_debug_renderer_info')?.UNMASKED_RENDERER_WEBGL??ctx.RENDERER);
   }));
   for(const id of sites){
     const {x,z,yaw}=regions.find(r=>r.id===id);
     const change=await p.evaluate(async({id,x,z,yaw})=>{
       const start=performance.now();
       Object.assign(probe.car,{x,z,yaw,speed:0});
       while(performance.now()-start<12000){
         await new Promise(requestAnimationFrame);
         if(probe.scene.getObjectByName('region-'+id))return Math.round(performance.now()-start);
       }
       throw Error('Missing region '+id);
     },{id,x,z,yaw});
     await p.waitForTimeout(2200);
     const metrics=await p.evaluate(async()=>{
       const frame=()=>new Promise(requestAnimationFrame);
       const times=[],start=performance.now();
       let t=start;
       while(t-start<3500){
         await frame();
         const now=performance.now();times.push(now-t);t=now;
       }
       const gpu=[],ctx=probe.gl.getContext(),ext=ctx.getExtension('EXT_disjoint_timer_query_webgl2');
       for(let i=0;ext&&i<10;i++){
         const q=ctx.createQuery();ctx.beginQuery(ext.TIME_ELAPSED_EXT,q);await frame();ctx.endQuery(ext.TIME_ELAPSED_EXT);
         for(let j=0;j<6&&!ctx.getQueryParameter(q,ctx.QUERY_RESULT_AVAILABLE);j++)await frame();
         if(ctx.getQueryParameter(q,ctx.QUERY_RESULT_AVAILABLE)&&!ctx.getParameter(ext.GPU_DISJOINT_EXT))gpu.push(ctx.getQueryParameter(q,ctx.QUERY_RESULT)/1e6);
         ctx.deleteQuery(q);
       }
       let groups=0;
       probe.scene.traverse(o=>{if(o.name.startsWith('region-'))groups++});
       return {fps:+(times.length*1000/(t-start)).toFixed(1),p95:+times.sort((a,b)=>a-b)[Math.ceil(times.length*.95)-1].toFixed(1),
         gpu:gpu.length?+gpu.sort((a,b)=>a-b)[Math.floor(gpu.length/2)].toFixed(2):null,
         groups,tiles:window.activeTiles,loaded:window.loadedTiles,released:window.releasedTiles,...probe.gl.info.memory};
     });
     const memory=await rss();
     await session.send('HeapProfiler.collectGarbage');
     const heap=Math.round((await session.send('Runtime.getHeapUsage')).usedSize/1048576);
     console.log(JSON.stringify({quality,weather,id,change,...metrics,rss:memory,heap}));
     assert.equal(metrics.groups,1);
     assert.ok(metrics.tiles<=TILE_LIMIT);
     assert.equal(metrics.loaded-metrics.released,metrics.tiles);
   }
   assert.deepEqual(errors,[]);
   await p.close();
 }
}finally{
 await browser?.close();await server?.close();await rm(outDir,{recursive:true,force:true});
}
