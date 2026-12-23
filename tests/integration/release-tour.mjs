import {testShot} from './media.mjs';
import assert from 'node:assert/strict';
import {build,preview} from 'vite';
import {chromium} from 'playwright';
import {writeFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {cpus,totalmem} from 'node:os';
import {initialProfile} from '../../src/game/career.js';

const outDir='test-results/qa-724';
const mode=process.env.ANDROID_CDP?'android':process.env.COMPACT?'compact':'desktop';
const compact=mode==='compact';
const port=5636;
// Compile a separate local build. Expose coordinates for keyboard navigation
// and keep the mall open at noon, without changing the shipped game.
await build({logLevel:'error',build:{outDir},plugins:[{name:'tour-test',enforce:'pre',
  transform(code,id){
    if(id.endsWith('/src/dat.jsx'))return code.replace('const session = useRef(car);','const session = useRef(car);window.qaCar=car;');
    if(id.endsWith('/src/hai-minh.jsx'))return code.replace('const person=car.onFoot;',`const person=car.onFoot;
      if(window.qaCoast!==car){window.qaCoast=car;car.datStartedAt=5*3600000-car.datClock*90000}`);
  }
}]});
if(process.argv.includes('--build-only'))process.exit(0);
const server=await preview({build:{outDir},preview:{host:'127.0.0.1',port,strictPort:true,open:false}});
let browser,p,testOrigin;
const result={mode,errors:[],samples:[],started:new Date().toISOString()};
if(mode==='android')Object.assign(result,{model:process.env.ANDROID_MODEL,android:process.env.ANDROID_VERSION});
const save=()=>writeFileSync('test-results/tour-'+mode+'.json',JSON.stringify(result,null,2));
try{
  browser=process.env.ANDROID_CDP?await chromium.connectOverCDP(process.env.ANDROID_CDP):
    await chromium.launch({channel:process.env.CHROME_CHANNEL||'chrome'});
  p=process.env.ANDROID_CDP?await browser.contexts()[0].newPage():await browser.newPage(compact?
    {viewport:{width:390,height:844},hasTouch:true,isMobile:true}:{viewport:{width:1366,height:880}});
  if(!process.env.ANDROID_CDP)Object.assign(result,{cpu:cpus()[0]?.model,ramGB:Math.round(totalmem()/2**30)});
  result.browser=browser.version();
  p.setDefaultTimeout(45000);
  p.on('pageerror',e=>{result.errors.push(e.message);console.log(e.message.slice(0,140))});
  const key='vdo:career:guest:1';
  const state=()=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);
  const click=name=>p.getByRole('button',{name,exact:typeof name==='string'}).first().click();
  const transition=async(name,ready)=>{
    const start=performance.now();
    await click('Xuống xe');
    await ready.waitFor();
    await p.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done()))));
    result[name]=Math.round(performance.now()-start);
    console.log(name,result[name]);
  };
  const cdp=mode==='android'?null:await browser.newBrowserCDPSession();
  async function memory(){
    if(mode==='android'){
      const adb=process.env.ADB||'adb';
      const text=execFileSync(adb,['shell','dumpsys','meminfo','com.android.chrome'],{encoding:'utf8',timeout:8000});
      const match=text.match(/TOTAL PSS:\s*(\d+)/);
      return {chromePssMiB:match?Math.round(+match[1]/102.4)/10:null};
    }
    const {processInfo}=await cdp.send('SystemInfo.getProcessInfo');
    const ids=processInfo.filter(x=>x.id>0).map(x=>x.id);
    const text=execFileSync('ps',['-o','pid=,rss=','-p',ids.join(',')],{encoding:'utf8'});
    const rows=text.trim().split('\n').map(line=>line.trim().split(/\s+/).map(Number));
    const sum=items=>Math.round(items.reduce((total,[,kb])=>total+kb,0)/102.4)/10;
    return {chromeRssMiB:sum(rows),rendererRssMiB:sum(rows.filter(([id])=>processInfo.some(x=>x.id===id&&x.type==='renderer')))};
  }
  const sample=async label=>{
    await p.waitForTimeout(1500);
    const row=await p.evaluate(async label=>{
      const canvas=[...document.querySelectorAll('canvas')].sort((a,b)=>b.width*b.height-a.width*a.height)[0];
      const gl=canvas?.getContext('webgl2');
      if(!gl||gl.isContextLost())throw Error('No live WebGL canvas: '+label);
      const info=gl.getExtension('WEBGL_debug_renderer_info');
      const renderer=info?gl.getParameter(info.UNMASKED_RENDERER_WEBGL):'unknown';
      const times=[];
      await new Promise(resolve=>{
        function frame(t){
          times.push(t);
          if(t-times[0]>=5000)resolve();else requestAnimationFrame(frame);
        }
        requestAnimationFrame(frame);
      });
      const frames=times.slice(1).map((t,i)=>t-times[i]).sort((a,b)=>a-b);
      const round=n=>Math.round(n*10)/10;
      return {label,renderer,heapMiB:performance.memory?round(performance.memory.usedJSHeapSize/1048576):null,viewport:[innerWidth,innerHeight],buffer:[canvas.width,canvas.height],
        fps:round(frames.length*1000/(times.at(-1)-times[0])),p95ms:round(frames[Math.ceil(.95*frames.length)-1]),
        over50ms:frames.filter(n=>n>50).length,frames:frames.length};
    },label);
    try{Object.assign(row,await memory())}catch(e){console.log('Memory unavailable:',e.message.slice(0,100))}
    console.log(JSON.stringify(row));result.samples.push(row);save();
  };
  const url=server.resolvedUrls.local[0];
  await p.goto(url);
  assert.equal(await state(),null,'Use an empty test origin');
  await p.evaluate(([k,v])=>localStorage.setItem(k,JSON.stringify(v)),[key,{...initialProfile(),vehicle:null,owned:[]}]);
  testOrigin=new URL(url).origin;
  await p.goto(url+'nghe-nghiep/tiep-tuc');
  await p.waitForFunction(()=>window.qaCar?.pedestrian);
  await p.getByRole('button',{name:/Quầy vé · Khu nhà trọ/}).first().waitFor();
  await sample('Bắc Thành');
  await click(/Quầy vé · Khu nhà trọ/);
  await p.locator('select[aria-label="Điểm đến"]').selectOption('3');
  await click(/^Đặt vé/);await click('Lên xe khách');
  await p.locator('.trip-cabin').waitFor();
  await p.reload();
  await p.locator('.trip-cabin').waitFor();
  const t=(await state()).driver_life.ticket;
  assert.equal(t.fare,12000);
  const at=ms=>p.evaluate(ms=>{Date.now=()=>ms},ms);
  await at(t.departs+3000);
  await sample('Xe khách');
  await at(t.departs+11000);
  await click('Xuống tại Bến Gió');
  await p.getByRole('button',{name:/Lên lại xe/}).waitFor();
  await p.reload();
  await click('Lên lại xe · Tiếp tục');
  await p.waitForFunction(()=>JSON.parse(localStorage.getItem('vdo:career:guest:1')).driver_life.ticket.resumed);
  await at((await state()).driver_life.ticket.until+1);
  await transition('toCoastMs',p.getByRole('button',{name:'Khách sạn Hải Đăng',exact:true}));
  await click('Khách sạn Hải Đăng');await click(/^Thuê phòng/);
  await click('Vào phòng 302');await click('Ra phố');
  assert.equal((await state()).balance,4000);
  await p.reload();
  await click('Bến Ngọc Mall');await click('Mua sắm và giải trí');
  await click('Nhà sách');await click('Mua · Vịnh lúc bình minh');
  await p.getByRole('button',{name:/Trả hàng/}).first().waitFor();
  assert.equal((await state()).balance,2500);
  await click(/^Trả hàng/);await p.getByText(/Đã trả hàng/).waitFor();
  assert.equal((await state()).balance,4000);
  await click('Rời khu mua sắm');
  await click('Phố biển');
  await p.locator('.hm-city b').filter({hasText:'Phố biển'}).first().waitFor();
  await sample('Phố biển');
  await click('Cảng Hải Minh');await click('Vào cảng Hải Minh');
  await click('Toàn cảng');
  await sample('Cảng Hải Minh');
  await click('Ra phố');await click('Bến xe');await click('Quầy vé về đô thị');
  await click(/^Đặt vé/);await click('Lên xe khách');
  await p.locator('.trip-cabin').waitFor();
  await at((await state()).driver_life.ticket.until+1);
  await transition('toCityMs',p.getByRole('button',{name:/Quầy vé · Khu nhà trọ/}).first());
  await click(/Quầy vé · Khu nhà trọ/);await click('Kết thúc hành trình');
  await p.locator('.trip-form').waitFor({state:'hidden'});
  const done=await state();
  assert.equal(done.balance,4000);assert.equal(done.vehicle,null);
  assert.ok(!done.driver_life.ticket&&!done.driver_life.parking);
  async function walk(key,axis,target,sign){
    await p.keyboard.down(key);
    try{await p.waitForFunction(([a,x,d])=>d*(window.qaCar.onFoot[a]-x)>=0,[axis,target,sign],{timeout:12000})}
    finally{await p.keyboard.up(key)}
  }
  await walk('s','z',-108.35,1);await walk('a','x',386.95,-1);await walk('w','z',-111.6,-1);
  await p.getByRole('button',{name:'Cài đặt nhà'}).waitFor();
  await sample('Phòng trọ');
  await testShot(p,{path:'test-results/room-'+mode+'.png'});
  assert.deepEqual(result.errors,[]);
  result.balance=done.balance;result.completed=true;
  console.log('Home OK',mode);
}catch(e){
  result.failure=e.message.slice(0,270);
  if(p&&!p.isClosed()){
    console.log(await p.evaluate(()=>[document.body.innerText.slice(-430),window.qaCar?.onFoot?.x,window.qaCar?.onFoot?.z]).catch(()=>null));
    await p.screenshot({path:'test-results/failed-'+mode+'.png',timeout:5000}).catch(()=>{});
  }
  throw e;
}finally{
  save();
  if(mode==='android'){
    if(testOrigin&&p&&!p.isClosed()&&new URL(p.url()).origin===testOrigin)
      await p.evaluate(()=>localStorage.removeItem('vdo:career:guest:1')).catch(()=>{});
    await p?.close();
    await browser?.close();
  }else await browser?.close();
  await server.close();
}
