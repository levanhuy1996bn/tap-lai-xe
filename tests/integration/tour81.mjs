import {testShot} from './media.mjs';
import {chromium} from 'playwright';
import {execFileSync} from 'node:child_process';
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {initialProfile} from '../../src/game/career.js';
const folder='docs/phase-81/';
for(const drive of [false,true]){
 const browser=await chromium.launch({channel:'chrome'});
 const cdp=await browser.newBrowserCDPSession();
 const page=await browser.newPage({viewport:{width:1366,height:880}});
 const results=[],errors=[];
 page.on('console',m=>{if(m.type()==='error')console.log(m.text().slice(0,850))});
 page.on('pageerror',e=>{console.error(e.message);errors.push(e.message)});
 page.setDefaultTimeout(36000);
 const click=name=>{console.log(name);return page.getByRole('button',{name,exact:typeof name==='string'}).first().click()};
 const shot=name=>testShot(page,{path:folder+name+'.jpg'});
 const read=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('vdo:career:guest:1')));
 const frames=()=>page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r(performance.now())))));
 try{
  await page.addInitScript(p=>{if(!localStorage.getItem('vdo:career:guest:1'))localStorage.setItem('vdo:career:guest:1',JSON.stringify(p))},{...initialProfile(),owned:drive?['xforce']:[],vehicle:drive?'xforce':null});
  await page.goto('http://localhost:5173/');
  await click('Điện thoại');await click('Xuyên Việt');
  await page.locator('.vnPlan input[type=checkbox]').first().check();
  if(!drive)await page.locator('.vnPlan input[type=checkbox]').last().check();
  for(let i=0;i<4;i++){
   const label=i?/Tiếp tục →/:drive?/Tự lái ·/:/Đường sắt ·/;
   await page.getByRole('button',{name:label}).first().evaluate(el=>{el.addEventListener('click',()=>window.start81=performance.now(),{once:true})});
   await click(label);
   await page.locator('[data-region="'+i+'"] canvas').waitFor();
   const ms=Math.round(await frames()-await page.evaluate(()=>window.start81));
   if(drive)await page.keyboard.down('w');
   await page.waitForTimeout(1500);
   const metrics=await page.evaluate(()=>new Promise(resolve=>{
    const a=[];let start,last;
    function step(t){
     if(last)a.push(t-last);last=t;start??=t;
     if(t-start<5000)return requestAnimationFrame(step);
     resolve({fps:+(a.length*1000/(t-start)).toFixed(1),p95:+a.sort((x,y)=>x-y)[Math.ceil(.95*a.length)-1].toFixed(1),heap:Math.round(performance.memory.usedJSHeapSize/1048576)});
    }
    requestAnimationFrame(step);
   }));
   const ids=(await cdp.send('SystemInfo.getProcessInfo')).processInfo.filter(x=>x.id>0).map(x=>x.id);
   const rss=Math.round(execFileSync('ps',['-o','rss=','-p',ids.join(',')],{encoding:'utf8'}).trim().split(/\s+/).reduce((s,x)=>s+Number(x),0)/1024);
   results.push({i,ms,...metrics,rss});console.log(drive,results.at(-1));
   await click(/Trạm nghỉ · Lưu/);await page.getByText('Đến bến',{exact:true}).waitFor();
   if(i===0&&!drive){await page.reload();await page.getByText('Đến bến',{exact:true}).waitFor()}
   if(drive){await page.keyboard.up('w');await page.keyboard.down('w')}
   await page.waitForTimeout(550);await shot((drive?'drive':'rail')+i);
   await click('Đến bến');await page.keyboard.up('w');
   if(i===3)break;
   if(!drive){
    for(const name of [['Dạo phố cổ','Bến thuyền ven núi'],['Ga ven biển','Đi bộ phố đèn lồng'],['Metro đến bến xe','Chợ nổi và miệt vườn']][i]){
     await click(name);await page.keyboard.down('w');await page.waitForTimeout(1100);
     await page.keyboard.up('w');await shot('visit'+i+(name.startsWith('Dạo')||name.startsWith('Ga')||name.startsWith('Metro')?'a':'b'));
     await click('Trở về bến');
    }
    if(i===0){await click('Chụp ảnh');await page.getByText('Đã lưu ảnh').waitFor()}
    if(i===1){
     await click('Dạo phố Hải Minh');await click('Khách sạn Hải Đăng');
     await click('Phòng 302 · Đã đặt');await page.waitForTimeout(500);await shot('hotel');
     await click('Ra phố');await click('Phố biển');await click('Đón khách lạc');
     await page.getByText('Đón khách lạc',{exact:true}).waitFor({state:'hidden'});await click('Quay lại hành trình');
    }
    await click(/Điểm danh/);await click('Thuyết minh');
    await click(/· 120$/);await click(/· 200$/);
   }
  }
  await click(/^Về nhà/);await page.locator('.inside-scene').first().waitFor();await page.waitForTimeout(900);await shot(drive?'homeCar':'homeRail');
  const p=await read();assert.equal(p.driver_life.lastTour.pay,drive?0:9000);
  assert.equal(Object.keys(p.driver_life.passport).length,3);assert.deepEqual(errors,[]);
  fs.writeFileSync(folder+(drive?'drive':'rail')+'.json',JSON.stringify({chrome:browser.version(),results},null,2));
 }catch(e){console.log((await page.locator('body').innerText()).slice(-500));await page.screenshot({path:'test-results/failed81.jpg'});throw e}
 finally{await browser.close()}
}
