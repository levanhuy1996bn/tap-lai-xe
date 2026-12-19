// Local fixture only. Replay a deterministic path through the actual WebGL scene.
import {chromium} from 'playwright';
import {createServer} from 'vite';
import assert from 'node:assert/strict';
const quality=process.env.PASS_QUALITY??'low';
assert.ok(['low','normal','high'].includes(quality));
const minutes=Number(process.env.MINUTES??0);
assert.ok(Number.isFinite(minutes)&&minutes>=0&&minutes<=60);
const server=await createServer({plugins:[{
  name:'pass-fixture',enforce:'pre',transform(code,id){
    if(id.endsWith('/src/dat.js'))return code.replace("if(seed==='vdo3'&&world.firstSector===0)installHaiVan(world,datRoadWidth);","").replace("if(seed===passSeed && world.firstSector===0)","if(seed==='vdo3' && world.firstSector===0)");
    if(id.endsWith('/src/dat.jsx'))return code.replace('const session = useRef(car);',`$&
      if(route.pass)window.drive50=(at,dir=1,road=-1)=>{
        const path=road<0?route.pass.summit:route.pass.roads[road];
        const pt=datPoint(path,at);
        Object.assign(car,{x:pt.x,z:pt.z,yaw:-pt.angle-dir*Math.PI/2,speed:0});
      };`);
  }
}],server:{host:'127.0.0.1',port:5262,open:false,hmr:false}});
await server.listen();
let browser;
try{
  browser=await chromium.launch({channel:process.env.CHROME_CHANNEL||undefined,args:['--enable-precise-memory-info']});
  const page=await browser.newPage({viewport:{width:844,height:390},isMobile:true,hasTouch:true,deviceScaleFactor:2});
  const errors=[];
  page.on('pageerror',e=>{errors.push(e.message);console.log(e.message)});
  page.on('console',m=>{if(/Shader Error|VALIDATE_STATUS|WebGL: INVALID|feedback loop/i.test(m.text()))errors.push(m.text())});
  const cdp=await page.context().newCDPSession(page);
  await cdp.send('Emulation.setCPUThrottlingRate',{rate:2});
  await page.addInitScript(quality=>{
    localStorage.setItem('truong-lai-ao:settings',JSON.stringify({quality,autoGraphics:false,adaptive:false,batterySaver:quality==='low',saverFps:24}));
    window.draws=window.tris=0;
    window.gpu=[];
    let active=false,timer;
    function begin(gl){
      timer??=gl.getExtension('EXT_disjoint_timer_query_webgl2');
      if(!timer||gl.getQuery(timer.TIME_ELAPSED_EXT,gl.CURRENT_QUERY))return;
      const q=gl.createQuery();
      gl.beginQuery(timer.TIME_ELAPSED_EXT,q);
      active=true;
      queueMicrotask(()=>{
        gl.endQuery(timer.TIME_ELAPSED_EXT);
        active=false;
        function poll(){
          if(gl.isContextLost())return;
          if(!gl.getQueryParameter(q,gl.QUERY_RESULT_AVAILABLE))return requestAnimationFrame(poll);
          if(!gl.getParameter(timer.GPU_DISJOINT_EXT))gpu.push(gl.getQueryParameter(q,gl.QUERY_RESULT)/1e6);
          gl.deleteQuery(q);
        }
        requestAnimationFrame(poll);
      });
    }
    for(const name of ['drawArrays','drawElements','drawArraysInstanced','drawElementsInstanced']){
      const proto=WebGL2RenderingContext.prototype,orig=proto[name];
      proto[name]=function(...args){
        if(this.canvas.width>350){
          window.gl50=this;
          if(window.sampleGPU&&!active)begin(this);
          draws++;tris+=(name.includes('Arrays')?args[2]:args[1])*(name.includes('Instanced')?args.at(-1):1)/3;
        }
        return orig.apply(this,args);
      };
    }
  },quality);
  // Use the single-page journey with Đèo Mây installed only in this local fixture.
  const start=Date.now();
  await page.goto(server.resolvedUrls.local[0]);
  await page.waitForFunction(()=>window.drive50&&window.gl50);
  console.log('First draw ms',Date.now()-start,await page.evaluate(()=>{
    const gl=gl50,info=gl.getExtension('WEBGL_debug_renderer_info');
    return [info&&gl.getParameter(info.UNMASKED_RENDERER_WEBGL),!!gl.getExtension('EXT_disjoint_timer_query_webgl2')];
  }));
  async function report(label){
    await cdp.send('HeapProfiler.collectGarbage');
    const heap=await cdp.send('Runtime.getHeapUsage');
    const metrics=await page.evaluate(async()=>{
      const rows=[],start=performance.now();
      gpu.length=0;window.sampleGPU=true;
      while(rows.length<20&&performance.now()-start<9000){
        draws=tris=0;await new Promise(requestAnimationFrame);
        if(draws)rows.push([draws,Math.round(tris)]);
      }
      rows.sort((a,b)=>a[1]-b[1]);
      window.sampleGPU=false;
      gpu.sort((a,b)=>a-b);
      return {gpuMs:gpu.length?+gpu[Math.floor(gpu.length/2)].toFixed(2):null,median:rows[Math.floor(rows.length/2)],fps:+(rows.length*1000/(performance.now()-start)).toFixed(1),lost:gl50.isContextLost()};
    });
    console.log(label,JSON.stringify({...metrics,heapMiB:+(heap.usedSize/1048576).toFixed(2),buffersMiB:+(heap.backingStorageSize/1048576).toFixed(2)}));
    assert.ok(metrics.median&&!metrics.lost);
  }
  for(const [label,at,road] of [['spawn'],['bridge',310,0],['forest',135,2],['summit',1400,-1]]){
    if(at)await page.evaluate(([at,road])=>drive50(at,1,road),[at,road]);
    await page.waitForTimeout(2300);
    await report(label);
    if(process.env.PASS_SHOTS)await page.screenshot({path:'/tmp/'+process.env.PASS_SHOTS+'-'+label+'.png',clip:await page.locator('.dat-sim canvas').first().boundingBox()});
  }
  if(minutes){
    await page.evaluate(()=>{
      const start=performance.now();
      function drive(){
        const distance=(performance.now()-start)*.012%6000;
        drive50(100+Math.min(distance,6000-distance),distance<3000?1:-1);
        requestAnimationFrame(drive);
      }
      drive();
    });
    const start=Date.now();
    for(let i=1;i<=minutes;i++){
      await page.waitForTimeout(Math.max(0,start+i*60000-Date.now()));
      await report('min '+i);
    }
  }
  assert.deepEqual(errors,[]);
}finally{await browser?.close();await server.close()}
